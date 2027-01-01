import { getSupabase, getUser, syncRealtimeAuth } from './auth.js';
import {
  isUserAdmin,
  isOwnerAccount,
  setVerifiedAdminGrant,
  clearVerifiedAdminGrant,
  getVerifiedAdminGrant
} from './adminWhitelist.js';
import {
  ACHIEVEMENTS_CONFIG,
  ACHIEVEMENT_BY_ID,
  ACHIEVEMENT_STAT_UPGRADE_DEFS,
  getAchievementStatValue,
  getMaxStatCapForChassis
} from '../config/achievements.config.js';
import { BOSS_ENEMIES_CONFIG } from '../config/enemy.boss.config.js';
import { ALLY_CONFIG, COLOR_THEMES, normalizeHexColor, normalizeCustomColorConfig } from '../config/game.config.js';
import { LEGAL_VERSION, writeStoredLegalConsent } from '../config/legal.config.js';
import {
  DAILY_REWARDS_SCHEDULE,
  normalizeDailyRewardsState,
  getDailyRewardsStatus,
  pickDailyRewardTank,
  pickDailyRewardSkin
} from '../config/dailyRewards.config.js';
import { GACHA_SPIN_COST, rollColorGachaReward } from '../config/gacha.config.js';
import { computeAccountLevelState } from './accountLevel.js';
import {
  normalizeCustomTankDoc,
  syncCustomTanksIntoRegistry,
  estimateCustomTanksBytes
} from './customTanks.js';
import { signSavePayload, verifySavePayload } from './devGuard.js';

const GUEST_STORAGE_KEY = 'FALO_GUEST_SAVE_DATA_V1';
const LEGACY_STORAGE_KEY = 'FALO_SURVIVAL_SAVE_DATA_V6';
const USER_CACHE_PREFIX = 'FALO_USER_CACHE_';
const USER_META_CACHE_PREFIX = 'FALO_USER_META_';

export const MAX_PLAYER_BIO_LENGTH = 160;
export const USERNAME_CHANGE_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;

export function formatCooldownDuration(ms) {
  const safeMs = Math.max(0, Math.ceil(Number(ms) || 0));
  if (safeMs <= 0) return 'now';
  const totalMinutes = Math.ceil(safeMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) {
    return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
  }
  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
  return `${Math.max(1, minutes)}m`;
}

export function formatAccountId(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value === 'string') {
    const digits = value.trim().replace(/^#/, '');
    if (/^\d{1,12}$/.test(digits)) {
      const n = Number(digits);
      if (Number.isSafeInteger(n) && n > 0) {
        return String(n).padStart(8, '0');
      }
    }
    return null;
  }
  const num = Number(value);
  if (!Number.isSafeInteger(num) || num <= 0) return null;
  return String(num).padStart(8, '0');
}

export function sanitizeAvatarUrl(raw) {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 512 || /[\s\u0000-\u001F\u007F]/.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' || !parsed.hostname) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

export function sanitizePlayerBio(raw) {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, MAX_PLAYER_BIO_LENGTH);
}

const REFRESH_RATE_PRESETS = [60, 90, 120, 144, 165, 240];
const MUSIC_VOLUME_PRESETS = [0, 0.25, 0.5, 0.75, 1.0];
const SFX_VOLUME_PRESETS = [0, 0.25, 0.5, 0.75, 1.0];
const MOBILE_FIRE_MODES = ['outer', 'button', 'release'];
const MOBILE_AIM_ASSISTS = ['off', 'soft', 'lock'];

function normalizeVolumePreset(value, presets = MUSIC_VOLUME_PRESETS) {
  if (value === undefined || value === null || value === '') return 0.75;
  const num = Number(value);
  if (!Number.isFinite(num)) return 0.75;
  const clamped = Math.max(0, Math.min(1, num));
  let closest = presets[0];
  let bestDiff = Math.abs(clamped - closest);
  for (let i = 1; i < presets.length; i++) {
    const diff = Math.abs(clamped - presets[i]);
    if (diff < bestDiff) {
      bestDiff = diff;
      closest = presets[i];
    }
  }
  return closest;
}

export function normalizeMusicVolume(value) {
  return normalizeVolumePreset(value, MUSIC_VOLUME_PRESETS);
}

export function normalizeSfxVolume(value) {
  return normalizeVolumePreset(value, SFX_VOLUME_PRESETS);
}

export function normalizeMobileFireMode(value) {
  return MOBILE_FIRE_MODES.includes(value) ? value : 'outer';
}

export function normalizeMobileAimAssist(value) {
  return MOBILE_AIM_ASSISTS.includes(value) ? value : 'off';
}

export function normalizeRefreshRate(value) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 240;
  const clamped = Math.max(60, Math.min(240, num));
  let closest = REFRESH_RATE_PRESETS[0];
  let bestDiff = Math.abs(clamped - closest);
  for (let i = 1; i < REFRESH_RATE_PRESETS.length; i++) {
    const diff = Math.abs(clamped - REFRESH_RATE_PRESETS[i]);
    if (diff < bestDiff) {
      bestDiff = diff;
      closest = REFRESH_RATE_PRESETS[i];
    }
  }
  return closest;
}

const DEFAULT_DATA = {
  playerName: 'Player',
  profileUsername: '',
  profileUsernameChangedAt: null,
  playerBio: '',
  profileShowcaseChassis: null,
  coins: 0,
  accountXp: 0,
  accountLevel: 1,
  highScore: 0,
  maxWave: 1,
  enemyKills: {},
  achievementStats: {
    enemiesDestroyed: 0,
    shapesDestroyed: 0,
    squaresDestroyed: 0,
    eggsDestroyed: 0,
    trianglesDestroyed: 0,
    pentagonsDestroyed: 0,
    hexagonsDestroyed: 0,
    heptagonsDestroyed: 0,
    octagonsDestroyed: 0,
    alphaShapesDestroyed: 0,
    omegaShapesDestroyed: 0,
    propsDestroyed: 0,
    crashersDestroyed: 0,
    shinyShapesDestroyed: 0,
    legendaryShapesDestroyed: 0,
    rainbowShapesDestroyed: 0,
    uniqueEnemiesKilled: 0,
    bossesKilled: 0,
    aresDefeated: 0,
    storyCompletions: 0,
    maxWave: 1,
    wavesSkipped: 0,
    alliesRevived: 0,
    ammoRacksWitnessed: 0,
    totalRuns: 0,
    totalDeaths: 0,
    unlockedTanksCount: 1,
    unlockedColorsCount: 1,
    gachaSpins: 0,
    dailyRewardsClaimed: 0,
    totalCoinsEarned: 0,
    accountLevel: 1,
    maxPoints: 0,
    maxLatencyMs: 0,
    basicMaxLevel: 0,
    ramThingsDestroyed: 0,
    maxStatMoveSpeed: 0,
    maxStatReloadSpeed: 0,
    maxStatShellDamage: 0,
    maxStatShellPenetration: 0,
    maxStatShellSpeed: 0,
    maxStatBodyDamage: 0,
    maxStatMaxHp: 0,
    maxStatRegenRate: 0,
    totalPlayTimeSec: 0
  },
  unlockedAchievements: [],
  unlockedChassis: ['basic'],
  activeChassis: 'basic',
  unlockedColors: ['default'],
  unlockedColorWheel: false,
  customColor: '#00b2e1',
  customColorConfig: {
    mode: 'flat',
    color: '#00b2e1',
    gradientColors: ['#38bdf8', '#818cf8', '#c084fc'],
    animated: true,
    customStroke: null
  },
  activeColor: 'default',
  settings: {
    theme: 'light',
    uiScale: 1.0,
    refreshRate: 240,
    shadows: true,
    bloom: true,
    autoSkipWave: false,
    musicVolume: 0.75,
    sfxVolume: 0.75,
    mobileFireMode: 'outer',
    mobileAimAssist: 'off',
    _explicitTheme: false,
    _explicitRefreshRate: false
  },
  crewLevels: {
    loader: 0,
    gunner: 0,
    driver: 0,
    commander: 0
  },
  hiredAllies: [],
  squadEvoSlots: [null, null, null],
  squadEvoPresets: [],
  activeSquadEvoPresetId: null,
  dailyRewards: {
    claimedDays: 0,
    lastClaimDate: null,
    totalClaims: 0,
    lastReward: null
  },
  customTanks: [],
  legalConsent: null
};

const MAX_CUSTOM_TANKS = 48;
const MAX_CUSTOM_TANKS_BYTES = 900 * 1024;

function normalizeCustomTanksList(rawList) {
  if (!Array.isArray(rawList)) return [];
  const byId = new Map();
  for (let i = 0; i < rawList.length && byId.size < MAX_CUSTOM_TANKS; i++) {
    const item = rawList[i];
    if (!item || typeof item !== 'object') continue;
    try {
      const normalized = normalizeCustomTankDoc(item, i + 1);
      const existing = byId.get(normalized.id);
      if (!existing || (normalized.updatedAt || 0) >= (existing.updatedAt || 0)) {
        byId.set(normalized.id, normalized);
      }
    } catch (_) {
      // Ignore malformed custom tank entry
    }
  }
  return Array.from(byId.values());
}

function mergeCustomTanksLists(primaryList, secondaryList) {
  const combined = [
    ...(Array.isArray(secondaryList) ? secondaryList : []),
    ...(Array.isArray(primaryList) ? primaryList : [])
  ];
  return normalizeCustomTanksList(combined);
}

const MAX_SQUAD_EVO_SLOTS = 3;
const MAX_SQUAD_EVO_PRESETS = 12;

function normalizeChassisOrderKey(key) {
  if (typeof key !== 'string') return null;
  let k = key.trim();
  if (!k || k === 'basic' || k === 'random') return null;
  if (k === 'quadtank') k = 'hexatank';
  else if (k === 'overclock' || k === 'dualclock') k = 'foreman';
  else if (k === 'clockdriver') k = 'foredriver';
  return k.slice(0, 48);
}

function normalizeSquadEvoSlotsArray(rawSlots, fallbackHiredAllies = null) {
  const result = [];
  for (let i = 0; i < MAX_SQUAD_EVO_SLOTS; i++) {
    const rawVal = Array.isArray(rawSlots) ? rawSlots[i] : undefined;
    const fallbackVal = Array.isArray(fallbackHiredAllies) ? fallbackHiredAllies[i]?.evolutionOrder : undefined;
    const chosen = rawVal !== undefined ? rawVal : fallbackVal;
    result.push(normalizeChassisOrderKey(chosen));
  }
  return result;
}

function normalizeSquadEvoPresetsList(rawPresets) {
  if (!Array.isArray(rawPresets)) return [];
  const seenIds = new Set();
  const list = [];
  for (let i = 0; i < rawPresets.length && list.length < MAX_SQUAD_EVO_PRESETS; i++) {
    const p = rawPresets[i];
    if (!p || typeof p !== 'object') continue;
    const rawId = typeof p.id === 'string' ? p.id.trim().slice(0, 64) : '';
    const id = rawId && !seenIds.has(rawId) ? rawId : `preset_${list.length + 1}`;
    if (seenIds.has(id)) continue;
    seenIds.add(id);
    const rawName = typeof p.name === 'string' ? p.name.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 28) : '';
    const name = rawName || `Preset ${list.length + 1}`;
    const slots = normalizeSquadEvoSlotsArray(p.slots, null);
    list.push({ id, name, slots });
  }
  return list;
}

function isNetworkFetchError(err) {
  if (!err) return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true;
  const msg = String(err.message || err.details || err).toLowerCase();
  return msg.includes('failed to fetch') || msg.includes('networkerror') || msg.includes('load failed') || msg.includes('network request failed');
}

function canonicalizeJson(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return '[' + value.map(canonicalizeJson).join(',') + ']';
  }
  const keys = Object.keys(value).sort();
  const pairs = [];
  for (let i = 0; i < keys.length; i++) {
    const k = keys[i];
    const v = value[k];
    if (v === undefined) continue;
    pairs.push(JSON.stringify(k) + ':' + canonicalizeJson(v));
  }
  return '{' + pairs.join(',') + '}';
}

const BACKGROUND_KILL_LOCAL_SAVE_MS = 2500;
const BACKGROUND_CLOUD_SYNC_MIN_INTERVAL_MS = 8000;
const BACKGROUND_CLOUD_SYNC_DEBOUNCE_MS = 1500;
const FOREGROUND_CLOUD_SYNC_DEBOUNCE_MS = 120;
const REALTIME_FALLBACK_POLL_MS = 4000;
const REALTIME_RETRY_BASE_MS = 1500;
const REALTIME_RETRY_MAX_MS = 15000;

export function getSaveProgressionScore(raw = {}) {
  const safe = raw && typeof raw === 'object' ? raw : {};
  const coins = Math.max(0, Math.floor(Number(safe.coins) || 0));
  const accountXp = Math.max(0, Math.floor(Number(safe.accountXp) || 0));
  const derivedLevel = computeAccountLevelState(accountXp).level;
  const declaredLevel = Math.max(1, Math.floor(Number(safe.accountLevel) || 1));
  const level = Math.max(derivedLevel, declaredLevel);
  const highScore = Math.max(0, Math.floor(Number(safe.highScore) || 0));
  const maxWave = Math.max(1, Math.floor(Number(safe.maxWave) || 1));
  const unlockedChassisCount = Array.isArray(safe.unlockedChassis) ? safe.unlockedChassis.length : 1;
  return {
    coins,
    accountXp,
    level,
    highScore,
    maxWave,
    unlockedChassisCount,
    composite: level * 10000 + coins
  };
}

export function hasMeaningfulProgress(raw = {}) {
  if (!raw || typeof raw !== 'object') return false;
  const score = getSaveProgressionScore(raw);
  if (score.coins > 0 || score.accountXp > 0 || score.level > 1 || score.highScore > 0 || score.maxWave > 1) {
    return true;
  }
  if (score.unlockedChassisCount > 1) return true;
  if (Array.isArray(raw.unlockedColors) && raw.unlockedColors.some(c => c && c !== 'default' && c !== 'cyan' && c !== 'classic')) {
    return true;
  }
  if (Array.isArray(raw.unlockedAchievements) && raw.unlockedAchievements.length > 0) return true;
  if (Array.isArray(raw.hiredAllies) && raw.hiredAllies.length > 0) return true;
  if (raw.crewLevels && typeof raw.crewLevels === 'object' && Object.values(raw.crewLevels).some(v => (Number(v) || 0) > 0)) {
    return true;
  }
  return false;
}

function _isPrimaryBetter(a, b) {
  const sa = getSaveProgressionScore(a);
  const sb = getSaveProgressionScore(b);
  if (sa.composite !== sb.composite) return sa.composite > sb.composite;
  if (sa.level !== sb.level) return sa.level > sb.level;
  if (sa.coins !== sb.coins) return sa.coins > sb.coins;
  if (sa.accountXp !== sb.accountXp) return sa.accountXp > sb.accountXp;
  if (sa.unlockedChassisCount !== sb.unlockedChassisCount) return sa.unlockedChassisCount > sb.unlockedChassisCount;
  if (sa.highScore !== sb.highScore) return sa.highScore > sb.highScore;
  if (sa.maxWave !== sb.maxWave) return sa.maxWave > sb.maxWave;
  return true;
}

function _mergeNumericRecordMax(baseObj, otherObj, integerMode = 'floor') {
  const out = {};
  const addFrom = (src) => {
    if (!src || typeof src !== 'object' || Array.isArray(src)) return;
    for (const [k, v] of Object.entries(src)) {
      if (typeof k !== 'string') continue;
      const num = Number(v);
      if (!Number.isFinite(num) || num < 0) continue;
      const clean = integerMode === 'floor' ? Math.floor(num) : num;
      out[k] = Math.max(out[k] ?? 0, clean);
    }
  };
  addFrom(baseObj);
  addFrom(otherObj);
  return out;
}

export function mergeSaveData(saveA = {}, saveB = {}) {
  const aValid = saveA && typeof saveA === 'object';
  const bValid = saveB && typeof saveB === 'object';
  if (!aValid && !bValid) return { ...DEFAULT_DATA };
  if (!aValid) return { ...DEFAULT_DATA, ...saveB };
  if (!bValid) return { ...DEFAULT_DATA, ...saveA };

  const primary = _isPrimaryBetter(saveA, saveB) ? saveA : saveB;
  const secondary = primary === saveA ? saveB : saveA;

  const primaryName = typeof primary.playerName === 'string' ? primary.playerName.trim() : '';
  const secondaryName = typeof secondary.playerName === 'string' ? secondary.playerName.trim() : '';
  const playerName = (primaryName && primaryName !== 'Player')
    ? primaryName
    : (secondaryName && secondaryName !== 'Player' ? secondaryName : (primaryName || 'Player'));

  const primaryUser = typeof primary.profileUsername === 'string' ? primary.profileUsername.trim() : '';
  const secondaryUser = typeof secondary.profileUsername === 'string' ? secondary.profileUsername.trim() : '';
  const useSecondaryUsername = !primaryUser && Boolean(secondaryUser);

  const primaryBio = typeof primary.playerBio === 'string' ? primary.playerBio.trim() : '';
  const secondaryBio = typeof secondary.playerBio === 'string' ? secondary.playerBio.trim() : '';

  const pClaims = Math.max(0, Math.floor(Number(primary.dailyRewards?.totalClaims) || 0));
  const sClaims = Math.max(0, Math.floor(Number(secondary.dailyRewards?.totalClaims) || 0));
  const dailyRewards = sClaims > pClaims ? secondary.dailyRewards : (primary.dailyRewards || secondary.dailyRewards);

  const hiredAllies = (Array.isArray(primary.hiredAllies) && primary.hiredAllies.length > 0)
    ? primary.hiredAllies
    : (Array.isArray(secondary.hiredAllies) ? secondary.hiredAllies : []);

  const primaryXp = Math.max(0, Math.floor(Number(primary.accountXp) || 0));
  const secondaryXp = Math.max(0, Math.floor(Number(secondary.accountXp) || 0));
  const mergedXp = Math.max(primaryXp, secondaryXp);
  const derivedState = computeAccountLevelState(mergedXp);

  return {
    ...DEFAULT_DATA,
    ...secondary,
    ...primary,
    playerName,
    profileUsername: useSecondaryUsername ? secondaryUser : primaryUser,
    profileUsernameChangedAt: useSecondaryUsername
      ? (secondary.profileUsernameChangedAt ?? null)
      : (primary.profileUsernameChangedAt ?? secondary.profileUsernameChangedAt ?? null),
    playerBio: primaryBio || secondaryBio || '',
    profileAvatarUrl: primary.profileAvatarUrl || secondary.profileAvatarUrl || null,
    coins: Math.max(
      Math.max(0, Math.floor(Number(primary.coins) || 0)),
      Math.max(0, Math.floor(Number(secondary.coins) || 0))
    ),
    accountXp: derivedState.totalXp,
    accountLevel: derivedState.level,
    highScore: Math.max(
      Math.max(0, Math.floor(Number(primary.highScore) || 0)),
      Math.max(0, Math.floor(Number(secondary.highScore) || 0))
    ),
    maxWave: Math.max(
      Math.max(1, Math.floor(Number(primary.maxWave) || 1)),
      Math.max(1, Math.floor(Number(secondary.maxWave) || 1))
    ),
    unlockedChassis: Array.from(new Set([
      'basic',
      ...(Array.isArray(primary.unlockedChassis) ? primary.unlockedChassis : []),
      ...(Array.isArray(secondary.unlockedChassis) ? secondary.unlockedChassis : [])
    ])),
    unlockedColors: Array.from(new Set([
      'default',
      ...(Array.isArray(primary.unlockedColors) ? primary.unlockedColors : []),
      ...(Array.isArray(secondary.unlockedColors) ? secondary.unlockedColors : [])
    ])),
    unlockedColorWheel: Boolean(primary.unlockedColorWheel || secondary.unlockedColorWheel),
    unlockedAchievements: Array.from(new Set([
      ...(Array.isArray(primary.unlockedAchievements) ? primary.unlockedAchievements : []),
      ...(Array.isArray(secondary.unlockedAchievements) ? secondary.unlockedAchievements : [])
    ])),
    crewLevels: {
      ...DEFAULT_DATA.crewLevels,
      ..._mergeNumericRecordMax(primary.crewLevels, secondary.crewLevels)
    },
    enemyKills: _mergeNumericRecordMax(primary.enemyKills, secondary.enemyKills),
    achievementStats: {
      ...DEFAULT_DATA.achievementStats,
      ..._mergeNumericRecordMax(primary.achievementStats, secondary.achievementStats)
    },
    hiredAllies,
    dailyRewards,
    customTanks: mergeCustomTanksLists(primary.customTanks, secondary.customTanks)
  };
}

export class StorageManager {
  constructor() {
    this.currentUser = null;
    this.accountNumber = null;
    this.accountDisplayId = null;
    this._cloudVerifiedAccountDisplayId = null;
    this.accountCreatedAt = null;
    this.serverUsernameChangedAt = null;
    this._lastConfirmedUsername = '';
    this._lastConfirmedUsernameChangedAt = null;
    this.data = this.loadGuestData();
    this.isSyncing = false;
    this.pendingCloudSync = false;
    this.syncDebounceTimer = null;
    this.enemyKillsSaveTimer = null;
    this.onDataChanged = null;
    this.onAdminAccessChanged = null;
    this.onAchievementsUnlocked = null;
    this._adminAccessPromise = null;

    this.localRevision = 0;
    this.lastSyncedRevision = 0;
    this.lastCloudSyncAt = 0;
    this._queuedCloudSync = false;
    this._queuedSyncBackground = true;
    this._pendingSyncIsBackground = false;
    this._hasLoggedCloudSync = false;
    this._activeSyncPromise = null;
    this._lastCloudPayloadJson = null;

    this._realtimeChannel = null;
    this._realtimeUserId = null;
    this._realtimeSubscribed = false;
    this._realtimeRetryTimer = null;
    this._realtimeRetryAttempt = 0;
    this._realtimeFallbackPollTimer = null;
    this._realtimeStopRequested = false;
    this._pendingPlayTimeSec = 0;
    this._unsavedPlayTimeSec = 0;

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      const handleResumeOrOnline = () => {
        if (!this.currentUser) return;
        if (this.pendingCloudSync) {
          this.syncToCloud(this.data, { quiet: true });
        } else {
          this.refreshCloudSaveIfClean({ minIntervalMs: 1000 });
        }
        if (!this._realtimeSubscribed) {
          this.startCloudRealtime();
        }
      };
      window.addEventListener('online', handleResumeOrOnline);
      window.addEventListener('focus', handleResumeOrOnline);
      if (typeof document !== 'undefined' && typeof document.addEventListener === 'function') {
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') {
            handleResumeOrOnline();
          } else if (document.visibilityState === 'hidden') {
            this.flushPendingLocalSave();
          }
        });
      }
      window.addEventListener('pagehide', () => {
        this.flushPendingLocalSave();
      });
    }
  }

  /**
   * Loads guest state from LocalStorage
   * Checks legacy save key if guest key does not yet exist for smooth migration
   */
  loadGuestData() {
    try {
      let raw = localStorage.getItem(GUEST_STORAGE_KEY);
      if (!raw) {
        raw = localStorage.getItem(LEGACY_STORAGE_KEY);
        if (raw) {
          localStorage.setItem(GUEST_STORAGE_KEY, raw);
          signSavePayload(GUEST_STORAGE_KEY, raw);
        }
      }
      if (!raw) return { ...DEFAULT_DATA };
      const status = verifySavePayload(GUEST_STORAGE_KEY, raw);
      if (status === 'tampered') {
        console.warn('[STORAGE] Guest save integrity mismatch; resetting to defaults.');
        const clean = { ...DEFAULT_DATA };
        this.saveGuestData(clean);
        return clean;
      }
      const parsed = JSON.parse(raw);
      if (status === 'unsigned') {
        signSavePayload(GUEST_STORAGE_KEY, raw);
      }
      return this.mergeWithDefaults(parsed);
    } catch (e) {
      console.warn('[STORAGE] Failed to load guest save data, fallback to defaults:', e);
      return { ...DEFAULT_DATA };
    }
  }

  /**
   * Saves guest data to LocalStorage
   */
  saveGuestData(data) {
    try {
      const serialized = JSON.stringify(data);
      localStorage.setItem(GUEST_STORAGE_KEY, serialized);
      signSavePayload(GUEST_STORAGE_KEY, serialized);
    } catch (e) {
      console.error('[STORAGE] Failed to save guest data:', e);
    }
  }

  mergeWithDefaults(data = {}) {
    const rawSettings = data.settings || {};
    const effectiveTheme = rawSettings._explicitTheme ? (rawSettings.theme || 'light') : 'light';
    const effectiveRefresh = rawSettings._explicitRefreshRate
      ? normalizeRefreshRate(rawSettings.refreshRate)
      : 240;
    const effectiveShadows = (typeof rawSettings.shadows === 'boolean') ? rawSettings.shadows : true;
    const effectiveBloom = (typeof rawSettings.bloom === 'boolean') ? rawSettings.bloom : true;
    const effectiveAutoSkipWave = Boolean(rawSettings.autoSkipWave);
    const effectiveMusicVolume = normalizeMusicVolume(rawSettings.musicVolume);
    const effectiveSfxVolume = normalizeSfxVolume(rawSettings.sfxVolume);
    const effectiveMobileFireMode = normalizeMobileFireMode(rawSettings.mobileFireMode);
    const effectiveMobileAimAssist = normalizeMobileAimAssist(rawSettings.mobileAimAssist);

    const rawUnlocked = data.unlockedColors || ['default'];
    const normalizedUnlocked = Array.from(new Set(
      rawUnlocked.map(c => (c === 'cyan' || c === 'classic') ? 'default' : c)
    ));
    if (!normalizedUnlocked.includes('default')) {
      normalizedUnlocked.unshift('default');
    }

    const rawActive = data.activeColor || 'default';
    const activeColor = (rawActive === 'cyan' || rawActive === 'classic') ? 'default' : rawActive;

    const normalizedEnemyKills = Object.fromEntries(
      Object.entries(data.enemyKills && typeof data.enemyKills === 'object' && !Array.isArray(data.enemyKills) ? data.enemyKills : {}).filter(([key, count]) =>
        typeof key === 'string' && Number.isFinite(Number(count)) && Number(count) > 0
      ).map(([key, count]) => [key, Math.floor(Number(count))])
    );
    const totalGlossaryKills = Object.values(normalizedEnemyKills).reduce((sum, n) => sum + n, 0);

    const legacyBossKills = Object.entries(normalizedEnemyKills).reduce(
      (sum, [key, count]) => sum + (BOSS_ENEMIES_CONFIG[key]?.isBoss ? count : 0),
      0
    );
    const legacyMaxPoints = Math.max(0, Math.floor(Number(data.highScore) || 0));

    const hasExplicitAchStats = Boolean(data.achievementStats && typeof data.achievementStats === 'object' && !Array.isArray(data.achievementStats));
    const rawAchStats = hasExplicitAchStats ? data.achievementStats : {};
    const rawUnlockedChassisLen = Array.isArray(data.unlockedChassis) ? data.unlockedChassis.length : 1;
    const rawUnlockedColorsLen = Array.isArray(data.unlockedColors) ? data.unlockedColors.length : 1;
    const rawUniqueEnemiesLen = Object.values(normalizedEnemyKills).filter((v) => Math.max(0, Math.floor(Number(v) || 0)) > 0).length;
    const rawDailyClaims = Math.max(0, Math.floor(Number(data.dailyRewards?.totalClaims) || 0));
    const rawCoins = Math.max(0, Math.floor(Number(data.coins) || 0));
    const derivedAccountState = computeAccountLevelState(Math.max(0, Math.floor(Number(data.accountXp) || 0)));
    const achievementStats = {
      enemiesDestroyed: hasExplicitAchStats
        ? Math.max(0, Math.floor(Number(rawAchStats.enemiesDestroyed) || 0))
        : totalGlossaryKills,
      shapesDestroyed: Math.max(0, Math.floor(Number(rawAchStats.shapesDestroyed) || 0)),
      squaresDestroyed: Math.max(0, Math.floor(Number(rawAchStats.squaresDestroyed) || 0)),
      eggsDestroyed: Math.max(0, Math.floor(Number(rawAchStats.eggsDestroyed) || 0)),
      trianglesDestroyed: Math.max(0, Math.floor(Number(rawAchStats.trianglesDestroyed) || 0)),
      pentagonsDestroyed: Math.max(0, Math.floor(Number(rawAchStats.pentagonsDestroyed) || 0)),
      hexagonsDestroyed: Math.max(0, Math.floor(Number(rawAchStats.hexagonsDestroyed) || 0)),
      heptagonsDestroyed: Math.max(0, Math.floor(Number(rawAchStats.heptagonsDestroyed) || 0)),
      octagonsDestroyed: Math.max(0, Math.floor(Number(rawAchStats.octagonsDestroyed) || 0)),
      alphaShapesDestroyed: Math.max(0, Math.floor(Number(rawAchStats.alphaShapesDestroyed) || 0)),
      omegaShapesDestroyed: Math.max(0, Math.floor(Number(rawAchStats.omegaShapesDestroyed) || 0)),
      propsDestroyed: Math.max(0, Math.floor(Number(rawAchStats.propsDestroyed) || 0)),
      crashersDestroyed: Math.max(0, Math.floor(Number(rawAchStats.crashersDestroyed) || 0)),
      shinyShapesDestroyed: Math.max(0, Math.floor(Number(rawAchStats.shinyShapesDestroyed) || 0)),
      legendaryShapesDestroyed: Math.max(0, Math.floor(Number(rawAchStats.legendaryShapesDestroyed) || 0)),
      rainbowShapesDestroyed: Math.max(0, Math.floor(Number(rawAchStats.rainbowShapesDestroyed) || 0)),
      uniqueEnemiesKilled: Math.max(
        Math.max(0, Math.floor(Number(rawAchStats.uniqueEnemiesKilled) || 0)),
        rawUniqueEnemiesLen
      ),
      bossesKilled: ('bossesKilled' in rawAchStats)
        ? Math.max(0, Math.floor(Number(rawAchStats.bossesKilled) || 0))
        : legacyBossKills,
      aresDefeated: Math.max(
        Math.max(0, Math.floor(Number(rawAchStats.aresDefeated) || 0)),
        (data.enemyKills?.ares > 0 ? 1 : 0)
      ),
      storyCompletions: Math.max(0, Math.floor(Number(rawAchStats.storyCompletions) || 0)),
      maxWave: Math.max(
        1,
        Math.floor(Number(rawAchStats.maxWave) || 1),
        Math.floor(Number(data.maxWave) || 1)
      ),
      wavesSkipped: Math.max(0, Math.floor(Number(rawAchStats.wavesSkipped) || 0)),
      alliesRevived: Math.max(0, Math.floor(Number(rawAchStats.alliesRevived) || 0)),
      ammoRacksWitnessed: Math.max(0, Math.floor(Number(rawAchStats.ammoRacksWitnessed) || 0)),
      totalRuns: Math.max(0, Math.floor(Number(rawAchStats.totalRuns) || 0)),
      totalDeaths: Math.max(0, Math.floor(Number(rawAchStats.totalDeaths) || 0)),
      unlockedTanksCount: Math.max(
        Math.max(1, Math.floor(Number(rawAchStats.unlockedTanksCount) || 1)),
        rawUnlockedChassisLen
      ),
      unlockedColorsCount: Math.max(
        Math.max(1, Math.floor(Number(rawAchStats.unlockedColorsCount) || 1)),
        rawUnlockedColorsLen
      ),
      gachaSpins: Math.max(0, Math.floor(Number(rawAchStats.gachaSpins) || 0)),
      dailyRewardsClaimed: Math.max(
        Math.max(0, Math.floor(Number(rawAchStats.dailyRewardsClaimed) || 0)),
        rawDailyClaims
      ),
      totalCoinsEarned: Math.max(
        Math.max(0, Math.floor(Number(rawAchStats.totalCoinsEarned) || 0)),
        rawCoins
      ),
      accountLevel: Math.max(
        Math.max(1, Math.floor(Number(rawAchStats.accountLevel) || 1)),
        derivedAccountState.level
      ),
      maxPoints: ('maxPoints' in rawAchStats)
        ? Math.max(legacyMaxPoints, Math.floor(Number(rawAchStats.maxPoints) || 0))
        : legacyMaxPoints,
      maxLatencyMs: Math.max(0, Math.floor(Number(rawAchStats.maxLatencyMs) || 0)),
      basicMaxLevel: Math.max(0, Math.floor(Number(rawAchStats.basicMaxLevel) || 0)),
      ramThingsDestroyed: Math.max(0, Math.floor(Number(rawAchStats.ramThingsDestroyed) || 0)),
      maxStatMoveSpeed: Math.max(0, Math.floor(Number(rawAchStats.maxStatMoveSpeed) || 0)),
      maxStatReloadSpeed: Math.max(0, Math.floor(Number(rawAchStats.maxStatReloadSpeed) || 0)),
      maxStatShellDamage: Math.max(0, Math.floor(Number(rawAchStats.maxStatShellDamage) || 0)),
      maxStatShellPenetration: Math.max(0, Math.floor(Number(rawAchStats.maxStatShellPenetration) || 0)),
      maxStatShellSpeed: Math.max(0, Math.floor(Number(rawAchStats.maxStatShellSpeed) || 0)),
      maxStatBodyDamage: Math.max(0, Math.floor(Number(rawAchStats.maxStatBodyDamage) || 0)),
      maxStatMaxHp: Math.max(0, Math.floor(Number(rawAchStats.maxStatMaxHp) || 0)),
      maxStatRegenRate: Math.max(0, Math.floor(Number(rawAchStats.maxStatRegenRate) || 0)),
      totalPlayTimeSec: Math.max(0, Math.floor(Number(rawAchStats.totalPlayTimeSec) || 0))
    };

    const rawUnlockedAch = Array.isArray(data.unlockedAchievements) ? data.unlockedAchievements : [];
    const unlockedAchSet = new Set(
      rawUnlockedAch.filter(id => typeof id === 'string' && Boolean(ACHIEVEMENT_BY_ID[id]))
    );
    for (let i = 0; i < ACHIEVEMENTS_CONFIG.length; i++) {
      const ach = ACHIEVEMENTS_CONFIG[i];
      if (!unlockedAchSet.has(ach.id) && getAchievementStatValue(achievementStats, ach.statKey, data) >= ach.target) {
        unlockedAchSet.add(ach.id);
      }
    }

    const safeAccountXp = Math.max(0, Math.floor(Number(data.accountXp) || 0));

    return {
      ...DEFAULT_DATA,
      ...data,
      accountXp: derivedAccountState.totalXp,
      accountLevel: derivedAccountState.level,
      settings: {
        ...DEFAULT_DATA.settings,
        ...rawSettings,
        theme: effectiveTheme,
        refreshRate: effectiveRefresh,
        shadows: effectiveShadows,
        bloom: effectiveBloom,
        autoSkipWave: effectiveAutoSkipWave,
        musicVolume: effectiveMusicVolume,
        sfxVolume: effectiveSfxVolume,
        mobileFireMode: effectiveMobileFireMode,
        mobileAimAssist: effectiveMobileAimAssist
      },
      playerName: (typeof data.playerName === 'string' && data.playerName.replace(/[\r\n\t]+/g, ' ').trim())
        ? data.playerName.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 20)
        : DEFAULT_DATA.playerName,
      profileUsername: (typeof data.profileUsername === 'string')
        ? data.profileUsername.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 20)
        : '',
      profileUsernameChangedAt: (() => {
        const ts = Number(data.profileUsernameChangedAt);
        return (Number.isFinite(ts) && ts > 0) ? Math.floor(ts) : null;
      })(),
      playerBio: sanitizePlayerBio(data.playerBio),
      profileAvatarUrl: sanitizeAvatarUrl(data.profileAvatarUrl || null),
      profileShowcaseChassis: (() => {
        const rawKey = typeof data.profileShowcaseChassis === 'string' ? data.profileShowcaseChassis.trim() : '';
        if (!rawKey) return null;
        if (rawKey === 'quadtank') return 'hexatank';
        if (rawKey === 'overclock' || rawKey === 'dualclock') return 'foreman';
        if (rawKey === 'clockdriver') return 'foredriver';
        return rawKey.slice(0, 48);
      })(),
      unlockedChassis: Array.from(new Set(['basic', ...(data.unlockedChassis || []).map(k => {
        if (k === 'quadtank') return 'hexatank';
        if (k === 'overclock' || k === 'dualclock') return 'foreman';
        if (k === 'clockdriver') return 'foredriver';
        return k;
      })])),
      activeChassis: (() => {
        const k = data.activeChassis;
        if (k === 'quadtank') return 'hexatank';
        if (k === 'overclock' || k === 'dualclock') return 'foreman';
        if (k === 'clockdriver') return 'foredriver';
        return k || 'basic';
      })(),
      unlockedColors: normalizedUnlocked,
      customColor: normalizeHexColor(data.customColor, '#00b2e1'),
      customColorConfig: normalizeCustomColorConfig(data.customColorConfig, normalizeHexColor(data.customColor, '#00b2e1')),
      activeColor,
      enemyKills: normalizedEnemyKills,
      achievementStats,
      unlockedAchievements: Array.from(unlockedAchSet),
      crewLevels: { ...DEFAULT_DATA.crewLevels, ...(data.crewLevels || {}) },
      ...(() => {
        const normalizedPresets = normalizeSquadEvoPresetsList(data.squadEvoPresets);
        const rawActiveId = typeof data.activeSquadEvoPresetId === 'string' ? data.activeSquadEvoPresetId.trim() : null;
        const activePreset = rawActiveId ? normalizedPresets.find(p => p.id === rawActiveId) : null;
        const activeSquadEvoPresetId = activePreset ? activePreset.id : null;
        const squadEvoSlots = Array.isArray(data.squadEvoSlots)
          ? normalizeSquadEvoSlotsArray(data.squadEvoSlots, data.hiredAllies)
          : (activePreset ? [...activePreset.slots] : normalizeSquadEvoSlotsArray(null, data.hiredAllies));
        const hiredAllies = Array.isArray(data.hiredAllies)
          ? data.hiredAllies.slice(0, 3).map((ally, idx) => ({
              id: ally?.id || `ally_${idx + 1}`,
              name: ALLY_CONFIG.roster?.[idx]?.name || ALLY_CONFIG.callsigns?.[idx] || `Ally ${idx + 1}`,
              buildPref: typeof ally?.buildPref === 'string' ? ally.buildPref : 'auto',
              colorIdx: idx % 3,
              enabled: ally?.enabled !== false,
              evolutionOrder: squadEvoSlots[idx] || null
            }))
          : [];
        return {
          hiredAllies,
          squadEvoSlots,
          squadEvoPresets: normalizedPresets,
          activeSquadEvoPresetId
        };
      })(),
      dailyRewards: normalizeDailyRewardsState(data.dailyRewards),
      customTanks: normalizeCustomTanksList(data.customTanks),
      legalConsent: (
        data.legalConsent &&
        typeof data.legalConsent === 'object' &&
        data.legalConsent.version === LEGAL_VERSION &&
        data.legalConsent.acceptedAt
      )
        ? {
            version: String(data.legalConsent.version),
            acceptedAt: String(data.legalConsent.acceptedAt)
          }
        : null
    };
  }

  _applyAccountMetaFromRow(row) {
    if (!row || typeof row !== 'object') return false;
    const rawNum = row.account_number ?? row.player_number ?? row.seq_id ?? null;
    const parsedNum = Number(rawNum);
    const validNum = Number.isSafeInteger(parsedNum) && parsedNum > 0 ? parsedNum : null;
    const formatted = formatAccountId(row.display_id ?? validNum);
    let changed = false;

    if (validNum !== null && this.accountNumber !== validNum) {
      this.accountNumber = validNum;
      changed = true;
    }
    if (formatted) {
      this._cloudVerifiedAccountDisplayId = formatted;
      if (this.accountDisplayId !== formatted) {
        this.accountDisplayId = formatted;
        changed = true;
      }
    }
    const createdAt = row.created_at || this.currentUser?.created_at || null;
    if (createdAt && this.accountCreatedAt !== createdAt) {
      this.accountCreatedAt = String(createdAt);
      changed = true;
    }
    if (row.username_changed_at) {
      const serverTs = Date.parse(String(row.username_changed_at));
      if (Number.isFinite(serverTs) && serverTs > 0) {
        const rounded = Math.floor(serverTs);
        if (this.serverUsernameChangedAt !== rounded) {
          this.serverUsernameChangedAt = rounded;
          changed = true;
        }
      }
    } else if (Object.prototype.hasOwnProperty.call(row, 'username_changed_at') && this.serverUsernameChangedAt !== null) {
      this.serverUsernameChangedAt = null;
      changed = true;
    }
    if (changed && this.currentUser?.id) {
      try {
        localStorage.setItem(
          USER_META_CACHE_PREFIX + this.currentUser.id,
          JSON.stringify({
            accountNumber: this.accountNumber,
            accountDisplayId: this.accountDisplayId,
            accountCreatedAt: this.accountCreatedAt,
            serverUsernameChangedAt: this.serverUsernameChangedAt
          })
        );
      } catch (_) {}
    }
    return changed;
  }

  /**
   * Fetches cloud save if authenticated, or loads guest data if not.
   * Keeps user account save separate from guest profile.
   */
  async loadSaveData(explicitUser = undefined) {
    this.currentUser = explicitUser !== undefined ? (explicitUser || null) : await getUser();

    if (!this.currentUser) {
      clearVerifiedAdminGrant();
      this._adminAccessPromise = null;
      this.stopCloudRealtime();
      this.accountNumber = null;
      this.accountDisplayId = null;
      this._cloudVerifiedAccountDisplayId = null;
      this.accountCreatedAt = null;
      this.serverUsernameChangedAt = null;
      this.data = this.loadGuestData();
      this.localRevision = 0;
      this.lastSyncedRevision = 0;
      this.lastCloudSyncAt = 0;
      this.pendingCloudSync = false;
      this._queuedCloudSync = false;
      this._lastCloudPayloadJson = null;
      console.log('[STORAGE] Guest mode active: Using guest LocalStorage.');
      if (this.onAdminAccessChanged) {
        this.onAdminAccessChanged({ isAdmin: false, isOwner: false });
      }
      if (this.onDataChanged) {
        this.onDataChanged(this.data, false);
      }
      return this.data;
    }

    this.accountNumber = null;
    this.accountDisplayId = null;
    this._cloudVerifiedAccountDisplayId = null;
    this.accountCreatedAt = this.currentUser.created_at || null;
    this.serverUsernameChangedAt = null;

    const client = getSupabase();
    let userSave = null;

    // Check local cache for this user
    try {
      const userCacheKey = USER_CACHE_PREFIX + this.currentUser.id;
      const cached = localStorage.getItem(userCacheKey);
      if (cached) {
        const cacheStatus = verifySavePayload(userCacheKey, cached);
        if (cacheStatus === 'tampered') {
          console.warn('[STORAGE] Cached user save integrity mismatch; discarding local cache.');
          localStorage.removeItem(userCacheKey);
        } else {
          userSave = JSON.parse(cached);
          if (cacheStatus === 'unsigned') {
            signSavePayload(userCacheKey, cached);
          }
        }
      }
      const cachedMeta = localStorage.getItem(USER_META_CACHE_PREFIX + this.currentUser.id);
      if (cachedMeta) {
        const parsedMeta = JSON.parse(cachedMeta);
        if (parsedMeta && typeof parsedMeta === 'object') {
          this.accountNumber = Number.isSafeInteger(parsedMeta.accountNumber) ? parsedMeta.accountNumber : null;
          this.accountDisplayId = formatAccountId(parsedMeta.accountDisplayId ?? this.accountNumber);
          if (parsedMeta.accountCreatedAt) this.accountCreatedAt = String(parsedMeta.accountCreatedAt);
          const sTs = Number(parsedMeta.serverUsernameChangedAt);
          this.serverUsernameChangedAt = (Number.isFinite(sTs) && sTs > 0) ? Math.floor(sTs) : null;
        }
      }
    } catch (e) {
      console.warn('[STORAGE] Failed to read user cache:', e);
    }

    if (client && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
      try {
        const TIMEOUT_SENTINEL = Symbol('cloud_load_timeout');
        let timeoutId = null;
        const cloudResult = await Promise.race([
          client
            .from('player_saves')
            .select('*')
            .eq('user_id', this.currentUser.id)
            .maybeSingle(),
          new Promise((resolve) => {
            timeoutId = setTimeout(() => resolve(TIMEOUT_SENTINEL), 5000);
          })
        ]).finally(() => {
          if (timeoutId !== null) clearTimeout(timeoutId);
        });

        if (cloudResult === TIMEOUT_SENTINEL) {
          console.warn('[STORAGE] Cloud save request timed out, using local cache.');
        } else {
          const { data: cloudRow, error } = cloudResult || {};
          if (error) {
            if (isNetworkFetchError(error)) {
              console.warn('[STORAGE] Cloud save unreachable, using local cache.');
            } else {
              console.error('[STORAGE] Error fetching cloud save:', error);
            }
          } else if (cloudRow && cloudRow.save_data) {
            const cachedSave = userSave;
            const cloudHasProgress = hasMeaningfulProgress(cloudRow.save_data);
            const cacheHasProgress = hasMeaningfulProgress(cachedSave);
            if (!cloudHasProgress && cacheHasProgress) {
              userSave = mergeSaveData(cloudRow.save_data, cachedSave);
              this._applyAccountMetaFromRow(cloudRow);
              this.localRevision++;
              this.syncToCloud(userSave, { force: true }).catch((syncErr) => {
                console.warn('[STORAGE] Recovery cloud sync failed:', syncErr);
              });
              console.log('[STORAGE] Preserved progressed local save over empty cloud save.');
            } else {
              userSave = cloudRow.save_data;
              this._applyAccountMetaFromRow(cloudRow);
              this._lastCloudPayloadJson = canonicalizeJson(cloudRow.save_data);
              this.lastCloudSyncAt = Date.now();
              console.log('[STORAGE] Cloud save loaded for authenticated user.');
            }
          } else {
            // Brand new user in cloud: create initial cloud save profile without blocking boot
            console.log('[STORAGE] First-time cloud login: Creating initial cloud profile...');
            const initialUserData = userSave ? this.mergeWithDefaults(userSave) : { ...DEFAULT_DATA };
            this.localRevision++;
            this.syncToCloud(initialUserData, { force: true }).catch((syncErr) => {
              console.warn('[STORAGE] Initial cloud profile sync failed:', syncErr);
            });
            userSave = initialUserData;
          }
        }
      } catch (err) {
        if (isNetworkFetchError(err)) {
          console.warn('[STORAGE] Cloud save unreachable, using local cache.');
        } else {
          console.error('[STORAGE] Cloud save synchronization exception:', err);
        }
      }
    }

    this.data = this.mergeWithDefaults(userSave || DEFAULT_DATA);
    this._lastConfirmedUsername = this.data.profileUsername || '';
    this._lastConfirmedUsernameChangedAt = this.data.profileUsernameChangedAt || null;
    if (this.data.legalConsent && this.data.legalConsent.version === LEGAL_VERSION && this.data.legalConsent.acceptedAt) {
      writeStoredLegalConsent(this.data.legalConsent.acceptedAt);
    }
    if (!this.isSyncing && !this.pendingCloudSync) {
      this.lastSyncedRevision = this.localRevision;
    }
    try {
      const userCacheKey = USER_CACHE_PREFIX + this.currentUser.id;
      const serialized = JSON.stringify(this.data);
      localStorage.setItem(userCacheKey, serialized);
      signSavePayload(userCacheKey, serialized);
    } catch (e) {
      console.error('[STORAGE] Failed to cache user save:', e);
    }

    console.log('[STORAGE] User save active.');
    this.startCloudRealtime();
    this.refreshAdminAccess({ force: true }).catch(() => {});
    if (this.onDataChanged) {
      this.onDataChanged(this.data, true);
    }
    return this.data;
  }

  async refreshAdminAccess({ force = false } = {}) {
    const user = this.currentUser;
    if (!user?.id) {
      clearVerifiedAdminGrant();
      this.onAdminAccessChanged?.({ isAdmin: false, isOwner: false });
      return { isAdmin: false, isOwner: false };
    }

    const userId = String(user.id).trim().toLowerCase();
    const existing = getVerifiedAdminGrant();
    if (!force && existing.checked && existing.userId === userId) {
      return { isAdmin: existing.isAdmin, isOwner: existing.isOwner };
    }
    if (this._adminAccessPromise && !force) {
      return this._adminAccessPromise;
    }

    const run = (async () => {
      const localOwner = isOwnerAccount(user, this._cloudVerifiedAccountDisplayId);
      let resolved = { isAdmin: localOwner, isOwner: localOwner };
      const client = getSupabase();

      if (client && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
        let checkedRemotely = false;
        try {
          const { data, error } = await client.rpc('check_my_admin_access');
          if (!error && data && typeof data === 'object') {
            checkedRemotely = true;
            resolved = {
              isAdmin: Boolean(data.is_admin || data.is_owner),
              isOwner: Boolean(data.is_owner)
            };
          }
        } catch (_) {
          // Fall back to server verification route below
        }

        if (!checkedRemotely) {
          try {
            const { data: sessData } = await client.auth.getSession();
            const token = sessData?.session?.access_token;
            if (token) {
              const resp = await fetch('/api/admin/supabase/access/me', {
                method: 'GET',
                credentials: 'same-origin',
                headers: { Authorization: `Bearer ${token}` }
              });
              if (resp.ok) {
                const json = await resp.json().catch(() => null);
                if (json?.ok) {
                  resolved = {
                    isAdmin: Boolean(json.isAdmin || json.isOwner),
                    isOwner: Boolean(json.isOwner)
                  };
                }
              }
            }
          } catch (_) {
            // Keep owner fallback if server is unreachable
          }
        }
      }

      if (this.currentUser && String(this.currentUser.id || '').trim().toLowerCase() === userId) {
        setVerifiedAdminGrant(userId, resolved);
        this.onAdminAccessChanged?.(resolved);
      }
      return resolved;
    })().finally(() => {
      this._adminAccessPromise = null;
    });

    this._adminAccessPromise = run;
    return run;
  }

  _startRealtimeFallbackPoll() {
    if (this._realtimeFallbackPollTimer || !this.currentUser) return;
    this._realtimeFallbackPollTimer = setInterval(() => {
      if (!this.currentUser || this._realtimeSubscribed) {
        this._stopRealtimeFallbackPoll();
        return;
      }
      this.refreshCloudSaveIfClean({ minIntervalMs: REALTIME_FALLBACK_POLL_MS - 500, source: 'realtime' });
    }, REALTIME_FALLBACK_POLL_MS);
  }

  _stopRealtimeFallbackPoll() {
    if (this._realtimeFallbackPollTimer) {
      clearInterval(this._realtimeFallbackPollTimer);
      this._realtimeFallbackPollTimer = null;
    }
  }

  _scheduleRealtimeReconnect(targetUserId) {
    if (this._realtimeStopRequested || !this.currentUser || this.currentUser.id !== targetUserId) return;
    if (this._realtimeRetryTimer) return;
    const delay = Math.min(
      REALTIME_RETRY_MAX_MS,
      REALTIME_RETRY_BASE_MS * Math.pow(2, this._realtimeRetryAttempt)
    );
    this._realtimeRetryAttempt = Math.min(this._realtimeRetryAttempt + 1, 6);
    this._realtimeRetryTimer = setTimeout(() => {
      this._realtimeRetryTimer = null;
      if (!this._realtimeStopRequested && this.currentUser && this.currentUser.id === targetUserId) {
        this.startCloudRealtime({ forceRestart: true });
      }
    }, delay);
  }

  async updateRealtimeAuth(accessToken = null) {
    await syncRealtimeAuth(accessToken);
    if (this.currentUser && !this._realtimeSubscribed) {
      this.startCloudRealtime();
    }
  }

  async startCloudRealtime({ forceRestart = false } = {}) {
    if (!this.currentUser) return false;
    const targetUserId = this.currentUser.id;
    const client = getSupabase();
    if (!client || typeof client.channel !== 'function') {
      this._startRealtimeFallbackPoll();
      return false;
    }

    if (
      !forceRestart &&
      this._realtimeChannel &&
      this._realtimeUserId === targetUserId
    ) {
      return true;
    }

    this.stopCloudRealtime();
    this._realtimeStopRequested = false;
    this._realtimeUserId = targetUserId;

    try {
      await syncRealtimeAuth();
    } catch (_) {}

    if (this._realtimeStopRequested || !this.currentUser || this.currentUser.id !== targetUserId) {
      return false;
    }

    const channelName = `player_saves:${targetUserId}`;
    const channel = client
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'player_saves',
          filter: `user_id=eq.${targetUserId}`
        },
        (payload) => {
          this._handleRealtimeSavePayload(payload, targetUserId);
        }
      )
      .subscribe((status, err) => {
        if (this._realtimeChannel !== channel) return;
        if (status === 'SUBSCRIBED') {
          this._realtimeSubscribed = true;
          this._realtimeRetryAttempt = 0;
          this._stopRealtimeFallbackPoll();
          console.log('[STORAGE] Cloud realtime sync active.');
          // Catch any update made while the WebSocket was connecting
          this.refreshCloudSaveIfClean({ minIntervalMs: 0, source: 'realtime' });
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          this._realtimeSubscribed = false;
          if (!this._realtimeStopRequested && this.currentUser?.id === targetUserId) {
            if (err) {
              console.warn('[STORAGE] Cloud realtime disconnected; using fallback sync:', err);
            }
            this._startRealtimeFallbackPoll();
            this._scheduleRealtimeReconnect(targetUserId);
          }
        }
      });

    this._realtimeChannel = channel;
    return true;
  }

  stopCloudRealtime() {
    this._realtimeStopRequested = true;
    this._realtimeSubscribed = false;
    this._realtimeRetryAttempt = 0;
    if (this._realtimeRetryTimer) {
      clearTimeout(this._realtimeRetryTimer);
      this._realtimeRetryTimer = null;
    }
    this._stopRealtimeFallbackPoll();
    const channel = this._realtimeChannel;
    this._realtimeChannel = null;
    this._realtimeUserId = null;
    if (channel) {
      const client = getSupabase();
      if (client && typeof client.removeChannel === 'function') {
        try {
          client.removeChannel(channel);
        } catch (_) {}
      }
    }
  }

  _applyRemoteSaveData(rawSaveData, { source = 'realtime', forceDefaults = false } = {}) {
    if (!this.currentUser) return false;
    if (!forceDefaults && (!rawSaveData || typeof rawSaveData !== 'object')) return false;

    const incomingCanonical = forceDefaults
      ? canonicalizeJson(DEFAULT_DATA)
      : canonicalizeJson(rawSaveData);

    if (incomingCanonical === this._lastCloudPayloadJson && source === 'realtime') {
      return false;
    }
    if (incomingCanonical === canonicalizeJson(this.data) && !forceDefaults) {
      this._lastCloudPayloadJson = incomingCanonical;
      this.lastCloudSyncAt = Date.now();
      return false;
    }

    if (this.enemyKillsSaveTimer) {
      clearTimeout(this.enemyKillsSaveTimer);
      this.enemyKillsSaveTimer = null;
    }

    this.data = this.mergeWithDefaults(forceDefaults ? DEFAULT_DATA : rawSaveData);
    this._lastConfirmedUsername = this.data.profileUsername || '';
    this._lastConfirmedUsernameChangedAt = this.data.profileUsernameChangedAt || null;
    if (this.data.legalConsent && this.data.legalConsent.version === LEGAL_VERSION && this.data.legalConsent.acceptedAt) {
      writeStoredLegalConsent(this.data.legalConsent.acceptedAt);
    }
    this._lastCloudPayloadJson = incomingCanonical;
    this.lastSyncedRevision = this.localRevision;
    this.lastCloudSyncAt = Date.now();
    this._writeLocalCache();

    if (this.onDataChanged) {
      this.onDataChanged(this.data, true, { source });
    }
    return true;
  }

  _handleRealtimeSavePayload(payload, targetUserId) {
    if (!this.currentUser || this.currentUser.id !== targetUserId) return;
    if (!payload) return;
    const metaChanged = payload.new ? this._applyAccountMetaFromRow(payload.new) : false;
    // Do not clobber an active local foreground write in flight
    if (this.isSyncing || this.syncDebounceTimer || this._queuedCloudSync || this.pendingCloudSync) {
      if (metaChanged && this.onDataChanged) {
        this.onDataChanged(this.data, true, { source: 'realtime' });
      }
      return;
    }
    if (payload.eventType === 'DELETE') {
      this._applyRemoteSaveData(null, { source: 'realtime', forceDefaults: true });
      return;
    }
    const rawSave = payload.new?.save_data;
    if (!rawSave || typeof rawSave !== 'object') {
      if (metaChanged && this.onDataChanged) {
        this.onDataChanged(this.data, true, { source: 'realtime' });
      }
      return;
    }
    const applied = this._applyRemoteSaveData(rawSave, { source: 'realtime' });
    if (!applied && metaChanged && this.onDataChanged) {
      this.onDataChanged(this.data, true, { source: 'realtime' });
    }
  }

  async refreshCloudSaveIfClean({ minIntervalMs = 4000, source = 'refresh' } = {}) {
    if (!this.currentUser) return false;
    if (this.isSyncing || this.pendingCloudSync || this.syncDebounceTimer || this.enemyKillsSaveTimer || this._queuedCloudSync) {
      return false;
    }
    if (this.localRevision !== this.lastSyncedRevision) {
      return false;
    }
    if (minIntervalMs > 0 && Date.now() - this.lastCloudSyncAt < minIntervalMs) {
      return false;
    }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return false;
    }
    const client = getSupabase();
    if (!client) return false;

    const targetUserId = this.currentUser.id;
    const startRev = this.localRevision;
    try {
      const { data: cloudRow, error } = await client
        .from('player_saves')
        .select('*')
        .eq('user_id', targetUserId)
        .maybeSingle();

      if (error || !cloudRow?.save_data) return false;
      if (!this.currentUser || this.currentUser.id !== targetUserId) return false;
      if (this.isSyncing || this.pendingCloudSync || this.syncDebounceTimer || this.enemyKillsSaveTimer || this._queuedCloudSync) {
        return false;
      }
      if (this.localRevision !== startRev) return false;

      const metaChanged = this._applyAccountMetaFromRow(cloudRow);
      const applied = this._applyRemoteSaveData(cloudRow.save_data, { source });
      if (!applied && metaChanged && this.onDataChanged) {
        this.onDataChanged(this.data, true, { source });
      }
      return applied || metaChanged;
    } catch {
      return false;
    }
  }

  flushPendingLocalSave() {
    const hadTimer = Boolean(this.enemyKillsSaveTimer);
    if (this.enemyKillsSaveTimer) {
      clearTimeout(this.enemyKillsSaveTimer);
      this.enemyKillsSaveTimer = null;
    }
    const hadUnsavedTime = this._unsavedPlayTimeSec > 0;
    if (!hadTimer && !hadUnsavedTime) return false;
    if (hadUnsavedTime) {
      this._unsavedPlayTimeSec = 0;
      this.localRevision++;
    }
    this._writeLocalCache();
    return true;
  }

  _writeLocalCache() {
    if (!this.currentUser) {
      this.saveGuestData(this.data);
      return;
    }
    try {
      const userCacheKey = USER_CACHE_PREFIX + this.currentUser.id;
      const serialized = JSON.stringify(this.data);
      localStorage.setItem(userCacheKey, serialized);
      signSavePayload(userCacheKey, serialized);
    } catch (e) {
      console.error('[STORAGE] Failed to write user cache:', e);
    }
  }

  _scheduleCloudSync({ background = false } = {}) {
    if (!this.currentUser) return;
    if (this.syncDebounceTimer && !background && this._pendingSyncIsBackground) {
      clearTimeout(this.syncDebounceTimer);
      this.syncDebounceTimer = null;
    } else if (this.syncDebounceTimer && !background) {
      clearTimeout(this.syncDebounceTimer);
      this.syncDebounceTimer = null;
    } else if (this.syncDebounceTimer && background) {
      // Existing timer already scheduled; keep it instead of resetting endlessly.
      return;
    }

    this._pendingSyncIsBackground = Boolean(background);
    let delayMs = FOREGROUND_CLOUD_SYNC_DEBOUNCE_MS;
    if (background) {
      const elapsed = Date.now() - this.lastCloudSyncAt;
      const cooldownRemaining = Math.max(0, BACKGROUND_CLOUD_SYNC_MIN_INTERVAL_MS - elapsed);
      delayMs = Math.max(BACKGROUND_CLOUD_SYNC_DEBOUNCE_MS, cooldownRemaining);
    }

    this.syncDebounceTimer = setTimeout(() => {
      const wasBackground = this._pendingSyncIsBackground;
      this.syncDebounceTimer = null;
      this._pendingSyncIsBackground = false;
      this.syncToCloud(this.data, { quiet: wasBackground });
    }, delayMs);
  }

  /**
   * Handles user logout:
   * Flushes any pending cloud sync, clears currentUser, and restores guest profile immediately.
   */
  async handleLogout() {
    const flushedKills = this.flushPendingLocalSave();
    if (this.enemyKillsSaveTimer) {
      clearTimeout(this.enemyKillsSaveTimer);
      this.enemyKillsSaveTimer = null;
    }
    const hadPendingDebounce = Boolean(this.syncDebounceTimer);
    if (this.syncDebounceTimer) {
      clearTimeout(this.syncDebounceTimer);
      this.syncDebounceTimer = null;
    }
    this._pendingSyncIsBackground = false;
    this._queuedCloudSync = false;

    if (this._activeSyncPromise) {
      try {
        await this._activeSyncPromise;
      } catch (_) {}
    }

    if (this.currentUser && (flushedKills || hadPendingDebounce || this.localRevision > this.lastSyncedRevision)) {
      await this.syncToCloud(this.data, { force: true });
    }

    this.stopCloudRealtime();
    this.currentUser = null;
    this.accountNumber = null;
    this.accountDisplayId = null;
    this.accountCreatedAt = null;
    this.serverUsernameChangedAt = null;
    this.localRevision = 0;
    this.lastSyncedRevision = 0;
    this.lastCloudSyncAt = 0;
    this.pendingCloudSync = false;
    this._hasLoggedCloudSync = false;
    this._lastCloudPayloadJson = null;
    this._pendingPlayTimeSec = 0;
    this._unsavedPlayTimeSec = 0;
    this.data = this.loadGuestData();
    console.log('[STORAGE] User signed out. Restored guest profile data.');

    if (this.onDataChanged) {
      this.onDataChanged(this.data, false);
    }
    return this.data;
  }

  /**
   * Saves data:
   * If in guest mode, writes exclusively to GUEST_STORAGE_KEY.
   * If logged in, writes to user cache and debounces/throttles cloud sync.
   */
  save({ background = false } = {}) {
    if (this.enemyKillsSaveTimer) {
      clearTimeout(this.enemyKillsSaveTimer);
      this.enemyKillsSaveTimer = null;
    }
    this._unsavedPlayTimeSec = 0;
    this.localRevision++;
    this._writeLocalCache();

    if (this.currentUser) {
      this._scheduleCloudSync({ background });
    }
  }

  async syncToCloud(payload = this.data, { force = false, quiet = false } = {}) {
    if (!this.currentUser) return;
    if (!force && this.localRevision === this.lastSyncedRevision && !this.pendingCloudSync) {
      return;
    }
    const client = getSupabase();
    if (!client) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      this.pendingCloudSync = true;
      return;
    }

    if (this.isSyncing) {
      if (force && this._activeSyncPromise) {
        try {
          await this._activeSyncPromise;
        } catch (_) {}
        if (!this.currentUser) return;
      } else {
        this._queuedCloudSync = true;
        this._queuedSyncBackground = this._queuedSyncBackground && quiet;
        return;
      }
    }

    if (this.isSyncing) {
      this._queuedCloudSync = true;
      this._queuedSyncBackground = this._queuedSyncBackground && quiet;
      return;
    }

    const syncRevision = this.localRevision;
    const targetUserId = this.currentUser.id;
    let syncPayload = payload || this.data;
    try {
      syncPayload = JSON.parse(JSON.stringify(syncPayload));
    } catch (_) {}
    if (syncPayload && typeof syncPayload === 'object') {
      const latestAvatar = this.getAvatarUrl();
      if (latestAvatar) {
        syncPayload.profileAvatarUrl = latestAvatar;
      }
    }
    const payloadCanonical = canonicalizeJson(syncPayload);

    const runSync = (async () => {
      let result = { ok: false, usernameTaken: false, error: null };
      try {
        this.isSyncing = true;
        this.pendingCloudSync = false;
        const { data: upsertedRow, error } = await client
          .from('player_saves')
          .upsert(
            {
              user_id: targetUserId,
              save_data: syncPayload
            },
            { onConflict: 'user_id' }
          )
          .select('*')
          .maybeSingle();

        if (error) {
          const isUniqueUsernameErr = error.code === '23505' && /username/i.test(`${error.message || ''} ${error.details || ''}`);
          if (isUniqueUsernameErr) {
            result = { ok: false, usernameTaken: true, error };
            const prevUsername = this._lastConfirmedUsername || '';
            const prevChangedAt = this._lastConfirmedUsernameChangedAt || null;
            this.data.profileUsername = prevUsername;
            this.data.profileUsernameChangedAt = prevChangedAt;
            this._writeLocalCache();
            console.warn('[STORAGE] Username already taken; reverted to last confirmed username.');
            if (this.onDataChanged) {
              this.onDataChanged(this.data, true, { source: 'username_conflict' });
            }
          } else if (isNetworkFetchError(error)) {
            this.pendingCloudSync = true;
            result = { ok: false, usernameTaken: false, error };
            console.warn('[STORAGE] Cloud sync skipped (network unreachable); saved locally.');
          } else {
            result = { ok: false, usernameTaken: false, error };
            console.error('[STORAGE] Cloud sync failed:', error);
          }
        } else {
          const metaChanged = upsertedRow ? this._applyAccountMetaFromRow(upsertedRow) : false;
          const savedU = typeof upsertedRow?.save_data?.profileUsername === 'string'
            ? upsertedRow.save_data.profileUsername.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 20)
            : (typeof syncPayload?.profileUsername === 'string' ? syncPayload.profileUsername.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 20) : '');
          this._lastConfirmedUsername = savedU;
          this._lastConfirmedUsernameChangedAt = upsertedRow?.save_data?.profileUsernameChangedAt ?? this.data.profileUsernameChangedAt ?? null;
          this.lastSyncedRevision = Math.max(this.lastSyncedRevision, syncRevision);
          this.lastCloudSyncAt = Date.now();
          this._lastCloudPayloadJson = payloadCanonical;
          result = { ok: true, usernameTaken: false, error: null };
          if (!quiet || !this._hasLoggedCloudSync) {
            this._hasLoggedCloudSync = true;
            console.log('[STORAGE] Cloud sync complete.');
          }
          if (metaChanged && this.onDataChanged) {
            this.onDataChanged(this.data, true, { source: 'meta' });
          }
        }
      } catch (err) {
        result = { ok: false, usernameTaken: false, error: err };
        if (isNetworkFetchError(err)) {
          this.pendingCloudSync = true;
          console.warn('[STORAGE] Cloud sync skipped (network unreachable); saved locally.');
        } else {
          console.error('[STORAGE] Cloud sync exception:', err);
        }
      } finally {
        this.isSyncing = false;
        if (this._activeSyncPromise === runSync) {
          this._activeSyncPromise = null;
        }
        if (this._queuedCloudSync) {
          const nextBg = this._queuedSyncBackground;
          this._queuedCloudSync = false;
          this._queuedSyncBackground = true;
          if (this.currentUser && this.localRevision > this.lastSyncedRevision && !this.pendingCloudSync) {
            this._scheduleCloudSync({ background: nextBg });
          }
        }
      }
      return result;
    })();

    this._activeSyncPromise = runSync;
    return runSync;
  }

  // --- Mutator Helpers ---

  getFormattedAccountId() {
    if (!this.currentUser) return null;
    return formatAccountId(this.accountDisplayId ?? this.accountNumber);
  }

  getProfileUsername() {
    return typeof this.data?.profileUsername === 'string'
      ? this.data.profileUsername.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 20)
      : '';
  }

  getAvatarUrl() {
    const user = this.currentUser;
    if (!user || typeof user !== 'object') return null;
    const meta = user.user_metadata || {};
    const idData = Array.isArray(user.identities) && user.identities[0]?.identity_data
      ? user.identities[0].identity_data
      : {};
    return sanitizeAvatarUrl(
      meta.avatar_url || meta.picture || idData.avatar_url || idData.picture || null
    );
  }

  async checkUsernameAvailability(candidate) {
    const cleaned = typeof candidate === 'string'
      ? candidate.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 20)
      : '';
    if (!cleaned) return { available: false, checked: true };
    const currentStored = this.getProfileUsername();
    if (currentStored && cleaned.toLowerCase() === currentStored.toLowerCase()) {
      return { available: true, checked: true };
    }
    if (!this.currentUser || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      return { available: true, checked: false };
    }
    const client = getSupabase();
    if (!client) {
      return { available: true, checked: false };
    }
    try {
      const { data, error } = await client.rpc('is_username_available', {
        candidate_username: cleaned
      });
      if (error) {
        // RPC not installed yet in Supabase (pre-migration) — fail open so client keeps working
        if (error.code === '42883' || error.code === 'PGRST202' || isNetworkFetchError(error)) {
          return { available: true, checked: false };
        }
        console.warn('[STORAGE] Username availability check failed:', error);
        return { available: true, checked: false };
      }
      return { available: data !== false, checked: true };
    } catch {
      return { available: true, checked: false };
    }
  }

  getUsernameCooldownInfo(now = Date.now()) {
    const localTs = Number(this.data?.profileUsernameChangedAt);
    const serverTs = Number(this.serverUsernameChangedAt);
    const validLocal = Number.isFinite(localTs) && localTs > 0 ? Math.floor(localTs) : 0;
    const validServer = Number.isFinite(serverTs) && serverTs > 0 ? Math.floor(serverTs) : 0;
    const lastChangedAt = Math.max(validLocal, validServer) || null;
    if (!lastChangedAt) {
      return { canChange: true, remainingMs: 0, nextChangeAt: null, lastChangedAt: null };
    }
    const nextChangeAt = lastChangedAt + USERNAME_CHANGE_COOLDOWN_MS;
    const remainingMs = Math.max(0, nextChangeAt - now);
    return {
      canChange: remainingMs <= 0,
      remainingMs,
      nextChangeAt: remainingMs > 0 ? nextChangeAt : null,
      lastChangedAt
    };
  }

  setPlayerName(name) {
    if (typeof name === 'string') {
      const cleaned = name.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 20);
      if (cleaned) {
        this.data.playerName = cleaned;
        this.save();
      }
    }
  }

  setProfileShowcaseChassis(chassisKey) {
    if (!chassisKey || typeof chassisKey !== 'string') {
      this.data.profileShowcaseChassis = null;
      this.save();
      return;
    }
    const clean = chassisKey.trim().slice(0, 48);
    const unlocked = Array.isArray(this.data.unlockedChassis) ? this.data.unlockedChassis : ['basic'];
    this.data.profileShowcaseChassis = unlocked.includes(clean) ? clean : (this.data.activeChassis || 'basic');
    this.save();
  }

  updatePlayerProfile({ profileUsername, playerBio, profileShowcaseChassis } = {}) {
    let changed = false;
    let usernameChanged = false;
    let usernameBlocked = false;
    let usernameRemainingMs = 0;

    if (typeof profileUsername === 'string') {
      const cleanedUsername = profileUsername.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 20);
      const currentStored = this.getProfileUsername();
      if (cleanedUsername && cleanedUsername !== currentStored) {
        const cd = this.getUsernameCooldownInfo();
        if (!cd.canChange) {
          usernameBlocked = true;
          usernameRemainingMs = cd.remainingMs;
        } else {
          this.data.profileUsername = cleanedUsername;
          this.data.profileUsernameChangedAt = Date.now();
          changed = true;
          usernameChanged = true;
        }
      }
    }
    if (typeof playerBio === 'string') {
      const cleanedBio = sanitizePlayerBio(playerBio);
      if (cleanedBio !== (this.data.playerBio || '')) {
        this.data.playerBio = cleanedBio;
        changed = true;
      }
    }
    if (profileShowcaseChassis !== undefined) {
      const unlocked = Array.isArray(this.data.unlockedChassis) ? this.data.unlockedChassis : ['basic'];
      const nextKey = (typeof profileShowcaseChassis === 'string' && unlocked.includes(profileShowcaseChassis.trim()))
        ? profileShowcaseChassis.trim()
        : null;
      if (nextKey !== (this.data.profileShowcaseChassis || null)) {
        this.data.profileShowcaseChassis = nextKey;
        changed = true;
      }
    }
    if (changed) {
      this.save();
    }
    return { changed, usernameChanged, usernameBlocked, usernameRemainingMs };
  }

  getProfileStats() {
    this._ensureAchievementData();
    const ach = this.data.achievementStats || {};
    const unlockedChassis = Array.isArray(this.data.unlockedChassis) ? this.data.unlockedChassis : ['basic'];
    const unlockedColors = Array.isArray(this.data.unlockedColors) ? this.data.unlockedColors : ['default'];
    const unlockedAchievements = Array.isArray(this.data.unlockedAchievements) ? this.data.unlockedAchievements : [];
    const levelState = this.getAccountLevelState();
    return {
      accountLevel: levelState.level,
      accountXp: levelState.totalXp,
      highScore: Math.max(0, Math.floor(Number(this.data.highScore) || 0)),
      maxWave: Math.max(1, Math.floor(Number(this.data.maxWave) || 1)),
      enemiesDestroyed: Math.max(0, Math.floor(Number(ach.enemiesDestroyed) || 0)),
      bossesKilled: Math.max(0, Math.floor(Number(ach.bossesKilled) || 0)),
      shapesDestroyed: Math.max(0, Math.floor(Number(ach.shapesDestroyed) || 0)),
      totalPlayTimeSec: Math.max(0, Math.floor(Number(ach.totalPlayTimeSec) || 0)),
      unlockedChassisCount: unlockedChassis.length,
      unlockedColorsCount: unlockedColors.length + (this.data.unlockedColorWheel ? 1 : 0),
      unlockedAchievementsCount: unlockedAchievements.length,
      totalAchievementsCount: ACHIEVEMENTS_CONFIG.length
    };
  }

  getAccountLevelState() {
    const state = computeAccountLevelState(this.data?.accountXp || 0);
    if (this.data && this.data.accountLevel !== state.level) {
      this.data.accountLevel = state.level;
    }
    return state;
  }

  getAccountLevel() {
    return this.getAccountLevelState().level;
  }

  addAccountXp(amount) {
    const cleanAdd = Math.max(0, Math.round(Number(amount) || 0));
    const before = this.getAccountLevelState();
    if (cleanAdd <= 0) {
      return {
        addedXp: 0,
        oldLevel: before.level,
        newLevel: before.level,
        leveledUp: false,
        state: before
      };
    }
    const nextTotalXp = Math.max(0, Math.floor(Number(this.data.accountXp) || 0)) + cleanAdd;
    const after = computeAccountLevelState(nextTotalXp);
    this.data.accountXp = after.totalXp;
    this.data.accountLevel = after.level;
    const leveledUp = after.level > before.level;
    this._ensureAchievementData();
    if (after.level > (this.data.achievementStats.accountLevel || 0)) {
      this.data.achievementStats.accountLevel = after.level;
    }
    const newlyUnlockedAchievements = leveledUp ? this._evaluateAchievements() : [];
    if (leveledUp || newlyUnlockedAchievements.length > 0) {
      this.save({ background: true });
    } else {
      this._scheduleBackgroundStatSave();
    }
    return {
      addedXp: cleanAdd,
      oldLevel: before.level,
      newLevel: after.level,
      leveledUp,
      newlyUnlockedAchievements,
      state: after
    };
  }

  setLegalConsent(record) {
    if (!record || typeof record !== 'object' || !record.version || !record.acceptedAt) return;
    this.data.legalConsent = {
      version: String(record.version),
      acceptedAt: String(record.acceptedAt)
    };
    this.save();
  }

  addCoins(amount) {
    const clean = Math.max(0, Math.floor(Number(amount) || 0));
    this.data.coins += clean;
    this._ensureAchievementData();
    if (clean > 0) {
      this.data.achievementStats.totalCoinsEarned = Math.max(
        this.data.coins,
        Math.floor(Number(this.data.achievementStats.totalCoinsEarned) || 0) + clean
      );
    }
    const newlyUnlocked = this._evaluateAchievements();
    this.save();
    if (newlyUnlocked.length > 0 && typeof this.onAchievementsUnlocked === 'function') {
      this.onAchievementsUnlocked(newlyUnlocked);
    }
    return newlyUnlocked;
  }

  recordRun(score, wave, options = {}) {
    const cleanScore = Math.max(0, Math.floor(Number(score) || 0));
    const cleanWave = Math.max(1, Math.floor(Number(wave) || 1));
    if (cleanScore > this.data.highScore) this.data.highScore = cleanScore;
    if (cleanWave > this.data.maxWave) this.data.maxWave = cleanWave;
    this._ensureAchievementData();
    this.data.achievementStats.totalRuns = (this.data.achievementStats.totalRuns || 0) + 1;
    if (!options?.isVictory) {
      this.data.achievementStats.totalDeaths = (this.data.achievementStats.totalDeaths || 0) + 1;
    }
    if (cleanScore > (this.data.achievementStats.maxPoints || 0)) {
      this.data.achievementStats.maxPoints = cleanScore;
    }
    if (cleanWave > (this.data.achievementStats.maxWave || 1)) {
      this.data.achievementStats.maxWave = cleanWave;
    }
    const newlyUnlocked = this._evaluateAchievements();
    this.save();
    return newlyUnlocked;
  }

  _scheduleBackgroundStatSave() {
    this.localRevision++;
    if (!this.enemyKillsSaveTimer) {
      const profileData = this.data;
      this.enemyKillsSaveTimer = setTimeout(() => {
        this.enemyKillsSaveTimer = null;
        if (this.data === profileData) {
          this.save({ background: true });
        }
      }, BACKGROUND_KILL_LOCAL_SAVE_MS);
    }
  }

  _ensureAchievementData() {
    if (!this.data.achievementStats || typeof this.data.achievementStats !== 'object' || Array.isArray(this.data.achievementStats)) {
      this.data.achievementStats = {
        ...DEFAULT_DATA.achievementStats
      };
    } else {
      const zeroFields = [
        'eggsDestroyed',
        'trianglesDestroyed',
        'pentagonsDestroyed',
        'hexagonsDestroyed',
        'heptagonsDestroyed',
        'octagonsDestroyed',
        'alphaShapesDestroyed',
        'omegaShapesDestroyed',
        'propsDestroyed',
        'crashersDestroyed',
        'shinyShapesDestroyed',
        'legendaryShapesDestroyed',
        'rainbowShapesDestroyed',
        'uniqueEnemiesKilled',
        'bossesKilled',
        'aresDefeated',
        'storyCompletions',
        'wavesSkipped',
        'alliesRevived',
        'ammoRacksWitnessed',
        'totalRuns',
        'totalDeaths',
        'gachaSpins',
        'dailyRewardsClaimed',
        'totalCoinsEarned',
        'maxPoints',
        'maxLatencyMs',
        'basicMaxLevel',
        'ramThingsDestroyed',
        'totalPlayTimeSec'
      ];
      for (let i = 0; i < zeroFields.length; i++) {
        const k = zeroFields[i];
        if (!Number.isFinite(Number(this.data.achievementStats[k]))) {
          this.data.achievementStats[k] = 0;
        }
      }
      if (!Number.isFinite(Number(this.data.achievementStats.maxWave))) {
        this.data.achievementStats.maxWave = Math.max(1, Math.floor(Number(this.data.maxWave) || 1));
      }
      if (!Number.isFinite(Number(this.data.achievementStats.unlockedTanksCount))) {
        this.data.achievementStats.unlockedTanksCount = Array.isArray(this.data.unlockedChassis) ? this.data.unlockedChassis.length : 1;
      }
      if (!Number.isFinite(Number(this.data.achievementStats.unlockedColorsCount))) {
        this.data.achievementStats.unlockedColorsCount = Array.isArray(this.data.unlockedColors) ? this.data.unlockedColors.length : 1;
      }
      if (!Number.isFinite(Number(this.data.achievementStats.accountLevel))) {
        this.data.achievementStats.accountLevel = Math.max(1, Math.floor(Number(this.data.accountLevel) || 1));
      }
      for (let i = 0; i < ACHIEVEMENT_STAT_UPGRADE_DEFS.length; i++) {
        const achStatKey = ACHIEVEMENT_STAT_UPGRADE_DEFS[i].achStatKey;
        if (!Number.isFinite(Number(this.data.achievementStats[achStatKey]))) {
          this.data.achievementStats[achStatKey] = 0;
        }
      }
    }
    if (!Array.isArray(this.data.unlockedAchievements)) {
      this.data.unlockedAchievements = [];
    }
  }

  recordPlayTime(deltaSec) {
    const dt = Number(deltaSec);
    if (!Number.isFinite(dt) || dt <= 0) return [];
    this._pendingPlayTimeSec += Math.min(dt, 1.0);
    if (this._pendingPlayTimeSec < 1) return [];
    const wholeSec = Math.floor(this._pendingPlayTimeSec);
    this._pendingPlayTimeSec -= wholeSec;
    this._ensureAchievementData();
    this.data.achievementStats.totalPlayTimeSec = Math.max(
      0,
      Math.floor(Number(this.data.achievementStats.totalPlayTimeSec) || 0) + wholeSec
    );
    const newlyUnlocked = this._evaluateAchievements();
    this._unsavedPlayTimeSec += wholeSec;
    if (newlyUnlocked.length > 0) {
      this._unsavedPlayTimeSec = 0;
      this.save({ background: true });
    } else if (this._unsavedPlayTimeSec >= 10) {
      this._unsavedPlayTimeSec = 0;
      this._scheduleBackgroundStatSave();
    }
    return newlyUnlocked;
  }

  flushPlayTime() {
    if (this._unsavedPlayTimeSec > 0) {
      this.save({ background: true });
    }
  }

  _evaluateAchievements() {
    this._ensureAchievementData();
    const unlockedSet = new Set(this.data.unlockedAchievements);
    const newlyUnlocked = [];
    for (let i = 0; i < ACHIEVEMENTS_CONFIG.length; i++) {
      const ach = ACHIEVEMENTS_CONFIG[i];
      if (unlockedSet.has(ach.id)) continue;
      if (getAchievementStatValue(this.data.achievementStats, ach.statKey, this.data) >= ach.target) {
        unlockedSet.add(ach.id);
        this.data.unlockedAchievements.push(ach.id);
        newlyUnlocked.push(ach);
      }
    }
    return newlyUnlocked;
  }

  recordEnemyKill(enemyKey) {
    if (typeof enemyKey !== 'string' || !enemyKey) return 0;
    if (!this.data.enemyKills || typeof this.data.enemyKills !== 'object' || Array.isArray(this.data.enemyKills)) {
      this.data.enemyKills = {};
    }
    const kills = (this.data.enemyKills[enemyKey] || 0) + 1;
    this.data.enemyKills[enemyKey] = kills;
    this._scheduleBackgroundStatSave();
    return kills;
  }

  recordAchievementEnemyKill(enemyKey = '', isBoss = false, isRam = false) {
    this._ensureAchievementData();
    this.data.achievementStats.enemiesDestroyed = (this.data.achievementStats.enemiesDestroyed || 0) + 1;
    if (this.data.enemyKills && typeof this.data.enemyKills === 'object') {
      const uniqueCount = Object.values(this.data.enemyKills).filter((v) => Number(v) > 0).length;
      if (uniqueCount > (this.data.achievementStats.uniqueEnemiesKilled || 0)) {
        this.data.achievementStats.uniqueEnemiesKilled = uniqueCount;
      }
    }
    if (isBoss || (typeof enemyKey === 'string' && Boolean(BOSS_ENEMIES_CONFIG[enemyKey]?.isBoss))) {
      this.data.achievementStats.bossesKilled = (this.data.achievementStats.bossesKilled || 0) + 1;
    }
    if (enemyKey === 'ares') {
      this.data.achievementStats.aresDefeated = Math.max(1, this.data.achievementStats.aresDefeated || 0);
    }
    if (isRam) {
      this.data.achievementStats.ramThingsDestroyed = (this.data.achievementStats.ramThingsDestroyed || 0) + 1;
    }
    const newlyUnlocked = this._evaluateAchievements();
    if (newlyUnlocked.length > 0) {
      this.save({ background: true });
    } else {
      this._scheduleBackgroundStatSave();
    }
    return newlyUnlocked;
  }

  recordShapeKill(shapeType = 'square', isRam = false, meta = null) {
    this._ensureAchievementData();
    const rawType = String(shapeType || 'square');
    this.data.achievementStats.shapesDestroyed = (this.data.achievementStats.shapesDestroyed || 0) + 1;
    if (rawType === 'square' || rawType.endsWith('_square')) {
      this.data.achievementStats.squaresDestroyed = (this.data.achievementStats.squaresDestroyed || 0) + 1;
    } else if (rawType === 'egg' || rawType.endsWith('_egg')) {
      this.data.achievementStats.eggsDestroyed = (this.data.achievementStats.eggsDestroyed || 0) + 1;
    } else if (rawType === 'triangle' || rawType.endsWith('_triangle')) {
      this.data.achievementStats.trianglesDestroyed = (this.data.achievementStats.trianglesDestroyed || 0) + 1;
    } else if (rawType === 'pentagon' || rawType.endsWith('_pentagon') || rawType === 'alphaPentagon' || rawType === 'omegaPentagon') {
      this.data.achievementStats.pentagonsDestroyed = (this.data.achievementStats.pentagonsDestroyed || 0) + 1;
    } else if (rawType === 'hexagon' || rawType.endsWith('_hexagon')) {
      this.data.achievementStats.hexagonsDestroyed = (this.data.achievementStats.hexagonsDestroyed || 0) + 1;
    } else if (rawType === 'heptagon' || rawType.endsWith('_heptagon')) {
      this.data.achievementStats.heptagonsDestroyed = (this.data.achievementStats.heptagonsDestroyed || 0) + 1;
    } else if (rawType === 'octagon' || rawType.endsWith('_octagon')) {
      this.data.achievementStats.octagonsDestroyed = (this.data.achievementStats.octagonsDestroyed || 0) + 1;
    } else if (rawType === 'oak_tree') {
      this.data.achievementStats.propsDestroyed = (this.data.achievementStats.propsDestroyed || 0) + 1;
    }
    if (rawType.startsWith('alpha_') || rawType === 'alphaPentagon') {
      this.data.achievementStats.alphaShapesDestroyed = (this.data.achievementStats.alphaShapesDestroyed || 0) + 1;
    } else if (rawType.startsWith('omega_') || rawType === 'omegaPentagon') {
      this.data.achievementStats.omegaShapesDestroyed = (this.data.achievementStats.omegaShapesDestroyed || 0) + 1;
    }
    if (meta?.isCrasher) {
      this.data.achievementStats.crashersDestroyed = (this.data.achievementStats.crashersDestroyed || 0) + 1;
    }
    if (meta?.mutation === 'shiny') {
      this.data.achievementStats.shinyShapesDestroyed = (this.data.achievementStats.shinyShapesDestroyed || 0) + 1;
    } else if (meta?.mutation === 'rainbow') {
      this.data.achievementStats.rainbowShapesDestroyed = (this.data.achievementStats.rainbowShapesDestroyed || 0) + 1;
      this.data.achievementStats.legendaryShapesDestroyed = (this.data.achievementStats.legendaryShapesDestroyed || 0) + 1;
    } else if (meta?.mutation === 'legendary') {
      this.data.achievementStats.legendaryShapesDestroyed = (this.data.achievementStats.legendaryShapesDestroyed || 0) + 1;
    }
    if (isRam) {
      this.data.achievementStats.ramThingsDestroyed = (this.data.achievementStats.ramThingsDestroyed || 0) + 1;
    }
    const newlyUnlocked = this._evaluateAchievements();
    if (newlyUnlocked.length > 0) {
      this.save({ background: true });
    } else {
      this._scheduleBackgroundStatSave();
    }
    return newlyUnlocked;
  }

  recordAchievementWave(waveNumber) {
    const cleanWave = Math.max(1, Math.floor(Number(waveNumber) || 1));
    this._ensureAchievementData();
    const prev = Math.max(1, Math.floor(Number(this.data.achievementStats.maxWave) || 1));
    if (cleanWave <= prev && cleanWave <= (this.data.maxWave || 1)) return [];
    if (cleanWave > (this.data.maxWave || 1)) this.data.maxWave = cleanWave;
    if (cleanWave > prev) this.data.achievementStats.maxWave = cleanWave;
    const newlyUnlocked = this._evaluateAchievements();
    if (newlyUnlocked.length > 0) {
      this.save({ background: true });
    } else {
      this._scheduleBackgroundStatSave();
    }
    return newlyUnlocked;
  }

  recordAchievementWaveSkipped() {
    this._ensureAchievementData();
    this.data.achievementStats.wavesSkipped = (this.data.achievementStats.wavesSkipped || 0) + 1;
    const newlyUnlocked = this._evaluateAchievements();
    if (newlyUnlocked.length > 0) {
      this.save({ background: true });
    } else {
      this._scheduleBackgroundStatSave();
    }
    return newlyUnlocked;
  }

  recordAchievementAresDefeat() {
    this._ensureAchievementData();
    this.data.achievementStats.aresDefeated = (this.data.achievementStats.aresDefeated || 0) + 1;
    const newlyUnlocked = this._evaluateAchievements();
    if (newlyUnlocked.length > 0) {
      this.save({ background: true });
    } else {
      this._scheduleBackgroundStatSave();
    }
    return newlyUnlocked;
  }

  recordAchievementStoryVictory() {
    this._ensureAchievementData();
    this.data.achievementStats.storyCompletions = (this.data.achievementStats.storyCompletions || 0) + 1;
    const newlyUnlocked = this._evaluateAchievements();
    if (newlyUnlocked.length > 0) {
      this.save({ background: true });
    } else {
      this._scheduleBackgroundStatSave();
    }
    return newlyUnlocked;
  }

  recordAchievementRevive() {
    this._ensureAchievementData();
    this.data.achievementStats.alliesRevived = (this.data.achievementStats.alliesRevived || 0) + 1;
    const newlyUnlocked = this._evaluateAchievements();
    if (newlyUnlocked.length > 0) {
      this.save({ background: true });
    } else {
      this._scheduleBackgroundStatSave();
    }
    return newlyUnlocked;
  }

  recordAchievementAmmoRack() {
    this._ensureAchievementData();
    this.data.achievementStats.ammoRacksWitnessed = (this.data.achievementStats.ammoRacksWitnessed || 0) + 1;
    const newlyUnlocked = this._evaluateAchievements();
    if (newlyUnlocked.length > 0) {
      this.save({ background: true });
    } else {
      this._scheduleBackgroundStatSave();
    }
    return newlyUnlocked;
  }

  recordAchievementBasicLevel(level, chassisKey = 'basic') {
    if (chassisKey !== 'basic') return [];
    const cleanLevel = Math.max(0, Math.floor(Number(level) || 0));
    this._ensureAchievementData();
    const prev = this.data.achievementStats.basicMaxLevel || 0;
    if (cleanLevel <= prev) return [];
    this.data.achievementStats.basicMaxLevel = cleanLevel;
    const newlyUnlocked = this._evaluateAchievements();
    if (newlyUnlocked.length > 0) {
      this.save({ background: true });
    } else {
      this._scheduleBackgroundStatSave();
    }
    return newlyUnlocked;
  }

  getTankEditorRequiredLevel() {
    return 100;
  }

  isTankEditorUnlocked() {
    return this.getAccountLevel() >= this.getTankEditorRequiredLevel();
  }

  recordAchievementScore(score) {
    const floored = Math.max(0, Math.floor(Number(score) || 0));
    this._ensureAchievementData();
    const prev = this.data.achievementStats.maxPoints || 0;
    if (floored <= prev) return [];
    this.data.achievementStats.maxPoints = floored;
    const newlyUnlocked = this._evaluateAchievements();
    if (newlyUnlocked.length > 0) {
      this._lastSavedAchScore = floored;
      this.save({ background: true });
    } else if (floored - (this._lastSavedAchScore || 0) >= 250) {
      this._lastSavedAchScore = floored;
      this._scheduleBackgroundStatSave();
    }
    return newlyUnlocked;
  }

  recordAchievementLatency(latencyMs) {
    const raw = Number(latencyMs);
    if (!Number.isFinite(raw) || raw <= 0) return [];
    const effective = raw > 1000 ? Math.round(raw) : Math.min(999, Math.floor(raw));
    this._ensureAchievementData();
    const prev = this.data.achievementStats.maxLatencyMs || 0;
    if (effective <= prev) return [];
    this.data.achievementStats.maxLatencyMs = effective;
    const newlyUnlocked = this._evaluateAchievements();
    if (newlyUnlocked.length > 0) {
      this._lastSavedAchLatency = effective;
      this.save({ background: true });
    } else if (effective - (this._lastSavedAchLatency || 0) >= 50) {
      this._lastSavedAchLatency = effective;
      this._scheduleBackgroundStatSave();
    }
    return newlyUnlocked;
  }

  recordAchievementMaxStats(statsObj = {}, chassisKey = 'basic') {
    if (!statsObj || typeof statsObj !== 'object') return [];
    this._ensureAchievementData();
    let changed = false;
    for (let i = 0; i < ACHIEVEMENT_STAT_UPGRADE_DEFS.length; i++) {
      const { statKey, achStatKey } = ACHIEVEMENT_STAT_UPGRADE_DEFS[i];
      const maxCap = getMaxStatCapForChassis(chassisKey, statKey);
      if (maxCap <= 0) continue;
      const curVal = Math.max(0, Math.floor(Number(statsObj[statKey]) || 0));
      if (curVal <= 0) continue;
      const scaled = curVal >= maxCap
        ? 7
        : Math.min(6, Math.floor((curVal / Math.max(1, maxCap)) * 7));
      const prev = Math.max(0, Math.floor(Number(this.data.achievementStats[achStatKey]) || 0));
      if (scaled > prev) {
        this.data.achievementStats[achStatKey] = scaled;
        changed = true;
      }
    }
    if (!changed) return [];
    const newlyUnlocked = this._evaluateAchievements();
    if (newlyUnlocked.length > 0) {
      this.save({ background: true });
    } else {
      this._scheduleBackgroundStatSave();
    }
    return newlyUnlocked;
  }

  getDailyRewardsStatus(now = new Date()) {
    this.data.dailyRewards = normalizeDailyRewardsState(this.data.dailyRewards);
    return getDailyRewardsStatus(this.data.dailyRewards, now);
  }

  claimDailyReward(now = new Date(), rng = Math.random) {
    this.data.dailyRewards = normalizeDailyRewardsState(this.data.dailyRewards);
    const status = getDailyRewardsStatus(this.data.dailyRewards, now);
    if (!status.canClaim || !status.nextClaimDay) {
      return { claimed: false, reason: 'already_claimed', status };
    }

    const dayNumber = status.nextClaimDay;
    const rewardDef = DAILY_REWARDS_SCHEDULE.find((item) => item.day === dayNumber);
    if (!rewardDef) {
      return { claimed: false, reason: 'invalid_day', status };
    }

    let granted = {
      day: dayNumber,
      date: status.todayKey,
      type: rewardDef.type,
      amount: 0,
      key: null,
      name: null,
      tier: null,
      rarity: null,
      fallbackCoins: 0
    };

    if (rewardDef.type === 'coins') {
      const coinAmount = Math.max(0, Math.floor(Number(rewardDef.amount) || 0));
      this.data.coins = Math.max(0, Math.floor(Number(this.data.coins) || 0)) + coinAmount;
      granted.amount = coinAmount;
    } else if (rewardDef.type === 'tank') {
      if (!Array.isArray(this.data.unlockedChassis)) {
        this.data.unlockedChassis = ['basic'];
      }
      const picked = pickDailyRewardTank(this.data.unlockedChassis, rng);
      if (picked && picked.key) {
        if (!this.data.unlockedChassis.includes(picked.key)) {
          this.data.unlockedChassis.push(picked.key);
        }
        granted.key = picked.key;
        granted.name = picked.name;
        granted.tier = picked.tier;
      } else {
        const fallback = Math.max(0, Math.floor(Number(rewardDef.fallbackCoins) || 5000));
        this.data.coins = Math.max(0, Math.floor(Number(this.data.coins) || 0)) + fallback;
        granted.fallbackCoins = fallback;
        granted.amount = fallback;
      }
    } else if (rewardDef.type === 'skin') {
      if (!Array.isArray(this.data.unlockedColors)) {
        this.data.unlockedColors = ['default'];
      }
      const picked = pickDailyRewardSkin(this.data.unlockedColors, rng);
      if (picked && picked.key) {
        if (!this.data.unlockedColors.includes(picked.key)) {
          this.data.unlockedColors.push(picked.key);
        }
        granted.key = picked.key;
        granted.name = picked.name;
        granted.rarity = picked.rarity;
      } else {
        const fallback = Math.max(0, Math.floor(Number(rewardDef.fallbackCoins) || 7500));
        this.data.coins = Math.max(0, Math.floor(Number(this.data.coins) || 0)) + fallback;
        granted.fallbackCoins = fallback;
        granted.amount = fallback;
      }
    }

    this.data.dailyRewards = {
      claimedDays: dayNumber,
      lastClaimDate: status.todayKey,
      totalClaims: (this.data.dailyRewards.totalClaims || 0) + 1,
      lastReward: granted
    };

    this._ensureAchievementData();
    this.data.achievementStats.dailyRewardsClaimed = Math.max(
      this.data.achievementStats.dailyRewardsClaimed || 0,
      this.data.dailyRewards.totalClaims
    );
    const coinsGranted = Math.max(0, Math.floor(Number(granted.amount) || 0));
    if (coinsGranted > 0) {
      this.data.achievementStats.totalCoinsEarned = Math.max(
        this.data.coins,
        Math.floor(Number(this.data.achievementStats.totalCoinsEarned) || 0) + coinsGranted
      );
    }
    if (Array.isArray(this.data.unlockedChassis)) {
      this.data.achievementStats.unlockedTanksCount = Math.max(
        this.data.achievementStats.unlockedTanksCount || 1,
        this.data.unlockedChassis.length
      );
    }
    if (Array.isArray(this.data.unlockedColors)) {
      this.data.achievementStats.unlockedColorsCount = Math.max(
        this.data.achievementStats.unlockedColorsCount || 1,
        this.data.unlockedColors.length
      );
    }
    const newlyUnlocked = this._evaluateAchievements();
    this.save();
    if (newlyUnlocked.length > 0 && typeof this.onAchievementsUnlocked === 'function') {
      this.onAchievementsUnlocked(newlyUnlocked);
    }

    return {
      claimed: true,
      reward: granted,
      status: getDailyRewardsStatus(this.data.dailyRewards, now),
      newlyUnlockedAchievements: newlyUnlocked
    };
  }

  unlockChassis(chassisKey, cost, reqAccountLevel = 1) {
    const requiredLevel = Math.max(1, Math.floor(Number(reqAccountLevel) || 1));
    if (this.getAccountLevel() < requiredLevel) return false;
    if (this.data.coins >= cost && !this.data.unlockedChassis.includes(chassisKey)) {
      this.data.coins -= cost;
      this.data.unlockedChassis.push(chassisKey);
      this.data.activeChassis = chassisKey;
      this._ensureAchievementData();
      this.data.achievementStats.unlockedTanksCount = Math.max(
        this.data.achievementStats.unlockedTanksCount || 1,
        this.data.unlockedChassis.length
      );
      const newlyUnlocked = this._evaluateAchievements();
      this.save();
      if (newlyUnlocked.length > 0 && typeof this.onAchievementsUnlocked === 'function') {
        this.onAchievementsUnlocked(newlyUnlocked);
      }
      return true;
    }
    return false;
  }

  setActiveChassis(chassisKey) {
    if (this.data.unlockedChassis.includes(chassisKey)) {
      this.data.activeChassis = chassisKey;
      this.save();
      return true;
    }
    return false;
  }

  setCustomColor(hexOrConfig) {
    if (!isUserAdmin(this.currentUser, this._cloudVerifiedAccountDisplayId)) return false;
    const normalizedCfg = normalizeCustomColorConfig(hexOrConfig, this.data.customColor || '#00b2e1');
    this.data.customColorConfig = normalizedCfg;
    this.data.customColor = normalizedCfg.mode === 'gradient'
      ? (normalizedCfg.gradientColors[0] || normalizedCfg.color)
      : normalizedCfg.color;
    this.data.unlockedColorWheel = true;
    this.data.activeColor = 'custom';
    this.save();
    return true;
  }

  unlockColor(colorKey, cost, reqAccountLevel = 1) {
    if (COLOR_THEMES[colorKey]?.rarity === 'Mythical') {
      return false;
    }
    const requiredLevel = Math.max(1, Math.floor(Number(reqAccountLevel) || 1));
    if (this.getAccountLevel() < requiredLevel) return false;
    if (this.data.coins >= cost && !this.data.unlockedColors.includes(colorKey)) {
      this.data.coins -= cost;
      this.data.unlockedColors.push(colorKey);
      this.data.activeColor = colorKey;
      this._ensureAchievementData();
      this.data.achievementStats.unlockedColorsCount = Math.max(
        this.data.achievementStats.unlockedColorsCount || 1,
        this.data.unlockedColors.length
      );
      const newlyUnlocked = this._evaluateAchievements();
      this.save();
      if (newlyUnlocked.length > 0 && typeof this.onAchievementsUnlocked === 'function') {
        this.onAchievementsUnlocked(newlyUnlocked);
      }
      return true;
    }
    return false;
  }

  spinColorGacha(rng = Math.random, cost = GACHA_SPIN_COST) {
    const spinCost = Math.max(0, Math.floor(Number(cost) || GACHA_SPIN_COST));
    if ((this.data.coins || 0) < spinCost) {
      return { ok: false, reason: 'insufficient_coins', cost: spinCost };
    }

    this.data.coins -= spinCost;
    const coinsAfterSpend = this.data.coins;

    const reward = rollColorGachaReward(
      this.data.unlockedChassis || ['basic'],
      this.data.unlockedColors || ['default'],
      rng
    );

    let coinsWon = 0;
    if (reward.type === 'coins') {
      coinsWon = Math.max(0, Math.floor(Number(reward.amount) || 0));
      this.data.coins += coinsWon;
    } else if (reward.type === 'tank' && reward.key) {
      if (!Array.isArray(this.data.unlockedChassis)) {
        this.data.unlockedChassis = ['basic'];
      }
      if (!this.data.unlockedChassis.includes(reward.key)) {
        this.data.unlockedChassis.push(reward.key);
      }
    } else if ((reward.type === 'skin' || reward.type === 'mythical') && reward.key) {
      if (!Array.isArray(this.data.unlockedColors)) {
        this.data.unlockedColors = ['default'];
      }
      if (!this.data.unlockedColors.includes(reward.key)) {
        this.data.unlockedColors.push(reward.key);
      }
    }

    this._ensureAchievementData();
    this.data.achievementStats.gachaSpins = (this.data.achievementStats.gachaSpins || 0) + 1;
    if (coinsWon > 0) {
      this.data.achievementStats.totalCoinsEarned = Math.max(
        this.data.coins,
        Math.floor(Number(this.data.achievementStats.totalCoinsEarned) || 0) + coinsWon
      );
    }
    if (Array.isArray(this.data.unlockedChassis)) {
      this.data.achievementStats.unlockedTanksCount = Math.max(
        this.data.achievementStats.unlockedTanksCount || 1,
        this.data.unlockedChassis.length
      );
    }
    if (Array.isArray(this.data.unlockedColors)) {
      this.data.achievementStats.unlockedColorsCount = Math.max(
        this.data.achievementStats.unlockedColorsCount || 1,
        this.data.unlockedColors.length
      );
    }
    const newlyUnlocked = this._evaluateAchievements();
    this.save();
    if (newlyUnlocked.length > 0 && typeof this.onAchievementsUnlocked === 'function') {
      this.onAchievementsUnlocked(newlyUnlocked);
    }

    return {
      ok: true,
      cost: spinCost,
      reward,
      coinsAfterSpend,
      coinsAfterReward: this.data.coins,
      newlyUnlockedAchievements: newlyUnlocked
    };
  }

  setActiveColor(colorKey) {
    if (colorKey === 'custom') {
      if (!isUserAdmin(this.currentUser, this._cloudVerifiedAccountDisplayId)) return false;
      this.data.unlockedColorWheel = true;
      this.data.activeColor = 'custom';
      this.save();
      return true;
    }
    if (this.data.unlockedColors.includes(colorKey)) {
      this.data.activeColor = colorKey;
      this.save();
      return true;
    }
    return false;
  }

  saveSettings(theme, uiScale, refreshRate, shadows, mobileFireMode, mobileAimAssist) {
    this.data.settings.theme = theme;
    this.data.settings.uiScale = uiScale;
    if (refreshRate !== undefined) {
      this.data.settings.refreshRate = normalizeRefreshRate(refreshRate);
      this.data.settings._explicitRefreshRate = true;
    } else {
      this.data.settings.refreshRate = normalizeRefreshRate(this.data.settings.refreshRate);
    }
    if (shadows !== undefined) {
      this.data.settings.shadows = Boolean(shadows);
    } else if (typeof this.data.settings.shadows !== 'boolean') {
      this.data.settings.shadows = true;
    }
    if (typeof this.data.settings.bloom !== 'boolean') {
      this.data.settings.bloom = true;
    }
    if (typeof this.data.settings.autoSkipWave !== 'boolean') {
      this.data.settings.autoSkipWave = false;
    }
    if (mobileFireMode !== undefined) {
      this.data.settings.mobileFireMode = normalizeMobileFireMode(mobileFireMode);
    } else {
      this.data.settings.mobileFireMode = normalizeMobileFireMode(this.data.settings.mobileFireMode);
    }
    if (mobileAimAssist !== undefined) {
      this.data.settings.mobileAimAssist = normalizeMobileAimAssist(mobileAimAssist);
    } else {
      this.data.settings.mobileAimAssist = normalizeMobileAimAssist(this.data.settings.mobileAimAssist);
    }
    this.data.settings.musicVolume = normalizeMusicVolume(this.data.settings.musicVolume);
    this.data.settings.sfxVolume = normalizeSfxVolume(this.data.settings.sfxVolume);
    this.data.settings._explicitTheme = true;
    this.save();
  }

  saveBloomSettings(bloom) {
    this.data.settings.bloom = Boolean(bloom);
    this.save();
  }

  saveAutoSkipWaveSettings(autoSkipWave) {
    this.data.settings.autoSkipWave = Boolean(autoSkipWave);
    this.save();
  }

  saveMusicSettings(musicVolume) {
    this.data.settings.musicVolume = normalizeMusicVolume(musicVolume);
    this.save();
  }

  saveSfxSettings(sfxVolume) {
    this.data.settings.sfxVolume = normalizeSfxVolume(sfxVolume);
    this.save();
  }

  saveMobileSettings(mobileFireMode, mobileAimAssist) {
    if (mobileFireMode !== undefined) {
      this.data.settings.mobileFireMode = normalizeMobileFireMode(mobileFireMode);
    }
    if (mobileAimAssist !== undefined) {
      this.data.settings.mobileAimAssist = normalizeMobileAimAssist(mobileAimAssist);
    }
    this.save();
  }

  upgradeCrew(crewKey, cost) {
    if (this.data.coins >= cost) {
      this.data.coins -= cost;
      this.data.crewLevels[crewKey] = (this.data.crewLevels[crewKey] || 0) + 1;
      this.save();
      return true;
    }
    return false;
  }

  hireAlly(cost, buildPref = 'auto') {
    if (!Array.isArray(this.data.hiredAllies)) this.data.hiredAllies = [];
    if (this.data.hiredAllies.length >= 3) return false;
    if (this.data.coins < cost) return false;

    const slotIdx = this.data.hiredAllies.length;
    const pickedName = ALLY_CONFIG.roster?.[slotIdx]?.name || ALLY_CONFIG.callsigns?.[slotIdx] || `Ally ${slotIdx + 1}`;
    const presetOrder = Array.isArray(this.data.squadEvoSlots) ? (this.data.squadEvoSlots[slotIdx] || null) : null;

    this.data.coins -= cost;
    this.data.hiredAllies.push({
      id: `ally_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      name: pickedName,
      buildPref: buildPref || 'auto',
      colorIdx: slotIdx % 3,
      enabled: true,
      evolutionOrder: presetOrder
    });
    this.save();
    return true;
  }

  setAllyEnabled(slotIndex, enabled) {
    if (!Array.isArray(this.data.hiredAllies)) return null;
    const ally = this.data.hiredAllies[slotIndex];
    if (!ally) return null;
    ally.enabled = Boolean(enabled);
    this.save();
    return ally.enabled;
  }

  toggleAllyEnabled(slotIndex) {
    if (!Array.isArray(this.data.hiredAllies)) return null;
    const ally = this.data.hiredAllies[slotIndex];
    if (!ally) return null;
    return this.setAllyEnabled(slotIndex, ally.enabled === false);
  }

  _syncHiredAlliesEvolutionOrders() {
    const slots = this.getSquadEvoSlots();
    if (!Array.isArray(this.data.hiredAllies)) return;
    for (let i = 0; i < this.data.hiredAllies.length; i++) {
      if (this.data.hiredAllies[i]) {
        this.data.hiredAllies[i].evolutionOrder = slots[i] || null;
      }
    }
  }

  getSquadEvoSlots() {
    if (!Array.isArray(this.data.squadEvoSlots) || this.data.squadEvoSlots.length !== MAX_SQUAD_EVO_SLOTS) {
      this.data.squadEvoSlots = normalizeSquadEvoSlotsArray(this.data.squadEvoSlots, this.data.hiredAllies);
    }
    return this.data.squadEvoSlots;
  }

  getSquadEvoPresets() {
    if (!Array.isArray(this.data.squadEvoPresets)) {
      this.data.squadEvoPresets = [];
    }
    return this.data.squadEvoPresets;
  }

  setSquadSlotEvolution(slotIndex, chassisKey = null) {
    if (slotIndex < 0 || slotIndex >= MAX_SQUAD_EVO_SLOTS) return false;
    const normalizedKey = normalizeChassisOrderKey(chassisKey);
    if (normalizedKey) {
      const unlocked = Array.isArray(this.data.unlockedChassis) ? this.data.unlockedChassis : ['basic'];
      if (!unlocked.includes(normalizedKey)) return false;
    }
    const slots = this.getSquadEvoSlots();
    slots[slotIndex] = normalizedKey;
    if (this.data.activeSquadEvoPresetId) {
      const activePreset = this.getSquadEvoPresets().find(p => p.id === this.data.activeSquadEvoPresetId);
      const matchesActive = activePreset
        && Array.isArray(activePreset.slots)
        && slots.every((val, i) => (val || null) === (activePreset.slots[i] || null));
      if (!matchesActive) {
        this.data.activeSquadEvoPresetId = null;
      }
    }
    this._syncHiredAlliesEvolutionOrders();
    this.save();
    return true;
  }

  resetSquadEvoSlots() {
    this.data.squadEvoSlots = [null, null, null];
    if (this.data.activeSquadEvoPresetId) {
      const activePreset = this.getSquadEvoPresets().find(p => p.id === this.data.activeSquadEvoPresetId);
      const matchesActive = activePreset
        && Array.isArray(activePreset.slots)
        && activePreset.slots.every((val) => !val);
      if (!matchesActive) {
        this.data.activeSquadEvoPresetId = null;
      }
    }
    this._syncHiredAlliesEvolutionOrders();
    this.save();
    return true;
  }

  createSquadEvoPreset(rawName = '', rawSlots = null) {
    const presets = this.getSquadEvoPresets();
    if (presets.length >= MAX_SQUAD_EVO_PRESETS) return null;
    const cleanName = typeof rawName === 'string'
      ? rawName.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 28)
      : '';
    const name = cleanName || `Preset ${presets.length + 1}`;
    const sourceSlots = Array.isArray(rawSlots)
      ? normalizeSquadEvoSlotsArray(rawSlots, null)
      : [...this.getSquadEvoSlots()];
    const id = `preset_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
    const preset = { id, name, slots: sourceSlots };
    presets.push(preset);
    this.data.activeSquadEvoPresetId = id;
    this.data.squadEvoSlots = [...sourceSlots];
    this._syncHiredAlliesEvolutionOrders();
    this.save();
    return preset;
  }

  applySquadEvoPreset(presetId) {
    if (!presetId) {
      this.data.activeSquadEvoPresetId = null;
      this.save();
      return true;
    }
    const preset = this.getSquadEvoPresets().find(p => p.id === presetId);
    if (!preset) return false;
    this.data.activeSquadEvoPresetId = preset.id;
    this.data.squadEvoSlots = normalizeSquadEvoSlotsArray(preset.slots, null);
    this._syncHiredAlliesEvolutionOrders();
    this.save();
    return true;
  }

  renameSquadEvoPreset(presetId, rawName) {
    const preset = this.getSquadEvoPresets().find(p => p.id === presetId);
    if (!preset) return false;
    const cleanName = typeof rawName === 'string'
      ? rawName.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 28)
      : '';
    if (!cleanName) return false;
    preset.name = cleanName;
    this.save();
    return true;
  }

  deleteSquadEvoPreset(presetId) {
    const presets = this.getSquadEvoPresets();
    const idx = presets.findIndex(p => p.id === presetId);
    if (idx === -1) return false;
    presets.splice(idx, 1);
    if (this.data.activeSquadEvoPresetId === presetId) {
      this.data.activeSquadEvoPresetId = null;
    }
    this.save();
    return true;
  }

  getCustomTanks() {
    if (!Array.isArray(this.data.customTanks)) {
      this.data.customTanks = [];
    }
    return this.data.customTanks;
  }

  getCustomTankPacks() {
    if (!Array.isArray(this.data.customTankPacks) || this.data.customTankPacks.length === 0) {
      this.data.customTankPacks = [{ id: 'default', name: 'My Custom Tanks', createdAt: Date.now() }];
    }
    if (!this.data.customTankPacks.some(p => p && p.id === 'default')) {
      this.data.customTankPacks.unshift({ id: 'default', name: 'My Custom Tanks', createdAt: Date.now() });
    }
    return this.data.customTankPacks;
  }

  getActiveCustomPackId() {
    const packs = this.getCustomTankPacks();
    const cur = this.data.activeCustomPackId;
    if (cur && packs.some(p => p.id === cur)) return cur;
    this.data.activeCustomPackId = 'default';
    return 'default';
  }

  setActiveCustomPackId(packId) {
    const packs = this.getCustomTankPacks();
    if (!packs.some(p => p.id === packId)) return false;
    this.data.activeCustomPackId = packId;
    this.save();
    return true;
  }

  createCustomTankPack(rawName = '') {
    const packs = this.getCustomTankPacks();
    const cleanName = String(rawName || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 32)
      || `Pack ${packs.length + 1}`;
    const pack = {
      id: `pack_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 5)}`,
      name: cleanName,
      createdAt: Date.now()
    };
    packs.push(pack);
    this.data.activeCustomPackId = pack.id;
    this.save();
    return pack;
  }

  renameCustomTankPack(packId, rawName) {
    const packs = this.getCustomTankPacks();
    const pack = packs.find(p => p.id === packId);
    if (!pack) return false;
    const clean = String(rawName || '').replace(/[\r\n\t]+/g, ' ').trim().slice(0, 32);
    if (!clean) return false;
    pack.name = clean;
    this.save();
    return true;
  }

  deleteCustomTankPack(packId) {
    if (!packId || packId === 'default') return false;
    const packs = this.getCustomTankPacks();
    const idx = packs.findIndex(p => p.id === packId);
    if (idx === -1) return false;
    packs.splice(idx, 1);
    const tanks = this.getCustomTanks();
    for (let i = 0; i < tanks.length; i++) {
      if (tanks[i] && tanks[i].packId === packId) {
        tanks[i].packId = 'default';
      }
    }
    if (this.data.activeCustomPackId === packId) {
      this.data.activeCustomPackId = 'default';
    }
    this.save();
    return true;
  }

  getCustomTanksInPack(packId = 'default') {
    const target = packId || 'default';
    return this.getCustomTanks().filter(t => t && (t.packId || 'default') === target);
  }

  moveCustomTankToPack(docId, targetPackId = 'default') {
    const packs = this.getCustomTankPacks();
    if (!packs.some(p => p.id === targetPackId)) return false;
    const tank = this.getCustomTanks().find(t => t && t.id === docId);
    if (!tank) return false;
    tank.packId = targetPackId;
    tank.updatedAt = Date.now();
    this.save();
    return true;
  }

  syncCustomTanksRegistry() {
    return syncCustomTanksIntoRegistry(this.getCustomTanks());
  }

  saveCustomTank(rawDoc) {
    const list = this.getCustomTanks();
    const normalized = normalizeCustomTankDoc(rawDoc, list.length + 1);
    normalized.updatedAt = Date.now();
    const nextList = [...list];
    const idx = nextList.findIndex(t => t && t.id === normalized.id);
    if (idx !== -1) {
      nextList[idx] = normalized;
    } else {
      if (nextList.length >= MAX_CUSTOM_TANKS) {
        return { ok: false, error: `Maximum of ${MAX_CUSTOM_TANKS} custom tanks reached.` };
      }
      nextList.push(normalized);
    }
    const bytes = estimateCustomTanksBytes(nextList);
    if (bytes > MAX_CUSTOM_TANKS_BYTES) {
      return { ok: false, error: 'Personal armory storage limit (900 KB) exceeded.' };
    }
    this.data.customTanks = nextList;
    const registry = syncCustomTanksIntoRegistry(nextList);
    const chassisKey = registry?.keyByDocId?.get(normalized.id) || normalized.id;
    if (!Array.isArray(this.data.unlockedChassis)) {
      this.data.unlockedChassis = ['basic'];
    }
    if (!this.data.unlockedChassis.includes(chassisKey)) {
      this.data.unlockedChassis.push(chassisKey);
    }
    this.save();
    return { ok: true, doc: normalized, chassisKey, bytes };
  }

  saveCustomTanksBulk(docs = []) {
    const list = [...this.getCustomTanks()];
    const addedKeys = [];
    for (let i = 0; i < docs.length; i++) {
      const normalized = normalizeCustomTankDoc(docs[i], list.length + 1);
      normalized.updatedAt = Date.now();
      const idx = list.findIndex(t => t && t.id === normalized.id);
      if (idx !== -1) {
        list[idx] = normalized;
      } else {
        if (list.length >= MAX_CUSTOM_TANKS) break;
        list.push(normalized);
      }
    }
    const bytes = estimateCustomTanksBytes(list);
    if (bytes > MAX_CUSTOM_TANKS_BYTES) {
      return { ok: false, error: 'Personal armory storage limit (900 KB) exceeded.' };
    }
    this.data.customTanks = list;
    const registry = syncCustomTanksIntoRegistry(list);
    if (!Array.isArray(this.data.unlockedChassis)) {
      this.data.unlockedChassis = ['basic'];
    }
    for (const d of list) {
      const key = registry?.keyByDocId?.get(d.id) || d.id;
      if (key && !this.data.unlockedChassis.includes(key)) {
        this.data.unlockedChassis.push(key);
        addedKeys.push(key);
      }
    }
    this.save();
    return { ok: true, count: docs.length, addedKeys, bytes };
  }

  deleteCustomTank(docId) {
    const list = this.getCustomTanks();
    const idx = list.findIndex(t => t && t.id === docId);
    if (idx === -1) return false;
    const removed = list[idx];
    list.splice(idx, 1);
    const removedKeys = new Set([removed.id, `custom_${removed.id}`]);
    if (removedKeys.has(this.data.activeChassis)) {
      this.data.activeChassis = 'basic';
    }
    if (Array.isArray(this.data.unlockedChassis)) {
      this.data.unlockedChassis = this.data.unlockedChassis.filter(k => !removedKeys.has(k));
    }
    syncCustomTanksIntoRegistry(list);
    this.save();
    return true;
  }

  /**
   * Admin modification of persistent user data (crew upgrades, coins, stats, unlocks)
   */
  updateUserData(updates = {}) {
    if (typeof updates.coins === 'number') {
      this.data.coins = Math.max(0, Math.floor(updates.coins));
    }
    if (typeof updates.highScore === 'number') {
      this.data.highScore = Math.max(0, Math.floor(updates.highScore));
    }
    if (typeof updates.maxWave === 'number') {
      this.data.maxWave = Math.max(1, Math.floor(updates.maxWave));
    }
    if (typeof updates.playerName === 'string' && updates.playerName.trim()) {
      this.data.playerName = updates.playerName.trim().slice(0, 20);
    }
    if (typeof updates.profileUsername === 'string' && updates.profileUsername.trim()) {
      this.data.profileUsername = updates.profileUsername.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 20);
    }
    if (updates.crewLevels && typeof updates.crewLevels === 'object') {
      this.data.crewLevels = {
        ...this.data.crewLevels,
        ...updates.crewLevels
      };
      // Ensure positive integers
      Object.keys(this.data.crewLevels).forEach(key => {
        this.data.crewLevels[key] = Math.max(0, Math.floor(this.data.crewLevels[key] || 0));
      });
    }
    if (Array.isArray(updates.unlockedChassis)) {
      this.data.unlockedChassis = Array.from(new Set(['basic', ...updates.unlockedChassis]));
    }
    if (Array.isArray(updates.unlockedColors)) {
      this.data.unlockedColors = Array.from(new Set(['default', 'cyan', ...updates.unlockedColors]));
    }
    if (typeof updates.unlockedColorWheel === 'boolean') {
      this.data.unlockedColorWheel = updates.unlockedColorWheel;
    }
    if (updates.activeChassis && this.data.unlockedChassis.includes(updates.activeChassis)) {
      this.data.activeChassis = updates.activeChassis;
    }
    if (updates.activeColor) {
      this.data.activeColor = updates.activeColor;
    }
    if (updates.customColorConfig && typeof updates.customColorConfig === 'object') {
      const normalizedCfg = normalizeCustomColorConfig(updates.customColorConfig, updates.customColor || this.data.customColor || '#00b2e1');
      this.data.customColorConfig = normalizedCfg;
      this.data.customColor = normalizedCfg.mode === 'gradient'
        ? (normalizedCfg.gradientColors[0] || normalizedCfg.color)
        : normalizedCfg.color;
    } else if (typeof updates.customColor === 'string') {
      const hex = normalizeHexColor(updates.customColor, this.data.customColor || '#00b2e1');
      this.data.customColor = hex;
      this.data.customColorConfig = normalizeCustomColorConfig(
        { ...(this.data.customColorConfig || {}), mode: 'flat', color: hex },
        hex
      );
    }
    if (Array.isArray(updates.hiredAllies)) {
      const slots = this.getSquadEvoSlots();
      this.data.hiredAllies = updates.hiredAllies.slice(0, 3).map((ally, idx) => ({
        id: ally?.id || `ally_${idx + 1}`,
        name: ALLY_CONFIG.roster?.[idx]?.name || ALLY_CONFIG.callsigns?.[idx] || `Ally ${idx + 1}`,
        buildPref: typeof ally?.buildPref === 'string' ? ally.buildPref : 'auto',
        colorIdx: idx % 3,
        enabled: ally?.enabled !== false,
        evolutionOrder: normalizeChassisOrderKey(ally?.evolutionOrder) ?? slots[idx] ?? null
      }));
    }

    this.save();
    return this.data;
  }
}
