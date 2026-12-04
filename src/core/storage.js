import { getSupabase, getUser } from './auth.js';

const GUEST_STORAGE_KEY = 'FALO_GUEST_SAVE_DATA_V1';
const LEGACY_STORAGE_KEY = 'FALO_SURVIVAL_SAVE_DATA_V6';
const USER_CACHE_PREFIX = 'FALO_USER_CACHE_';

const REFRESH_RATE_PRESETS = [60, 90, 120, 144, 165, 240];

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
  coins: 0,
  highScore: 0,
  maxWave: 1,
  enemyKills: {},
  unlockedChassis: ['basic'],
  activeChassis: 'basic',
  unlockedColors: ['default'],
  unlockedColorWheel: false,
  customColor: '#00b2e1',
  activeColor: 'default',
  settings: {
    theme: 'light',
    uiScale: 1.0,
    refreshRate: 240,
    shadows: true,
    _explicitTheme: false,
    _explicitRefreshRate: false
  },
  crewLevels: {
    loader: 0,
    gunner: 0,
    driver: 0,
    commander: 0
  },
  hiredAllies: []
};

function isNetworkFetchError(err) {
  if (!err) return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return true;
  const msg = String(err.message || err.details || err).toLowerCase();
  return msg.includes('failed to fetch') || msg.includes('networkerror') || msg.includes('load failed') || msg.includes('network request failed');
}

export class StorageManager {
  constructor() {
    this.currentUser = null;
    this.data = this.loadGuestData();
    this.isSyncing = false;
    this.pendingCloudSync = false;
    this.syncDebounceTimer = null;
    this.onDataChanged = null;

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('online', () => {
        if (this.currentUser && this.pendingCloudSync) {
          this.syncToCloud(this.data);
        }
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
        }
      }
      if (!raw) return { ...DEFAULT_DATA };
      const parsed = JSON.parse(raw);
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
      localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(data));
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

    const rawUnlocked = data.unlockedColors || ['default'];
    const normalizedUnlocked = Array.from(new Set(
      rawUnlocked.map(c => (c === 'cyan' || c === 'classic') ? 'default' : c)
    ));
    if (!normalizedUnlocked.includes('default')) {
      normalizedUnlocked.unshift('default');
    }

    const rawActive = data.activeColor || 'default';
    const activeColor = (rawActive === 'cyan' || rawActive === 'classic') ? 'default' : rawActive;

    return {
      ...DEFAULT_DATA,
      ...data,
      settings: {
        ...DEFAULT_DATA.settings,
        ...rawSettings,
        theme: effectiveTheme,
        refreshRate: effectiveRefresh,
        shadows: effectiveShadows
      },
      unlockedChassis: Array.from(new Set(['basic', ...(data.unlockedChassis || []).map(k => k === 'quadtank' ? 'hexatank' : k)])),
      activeChassis: (data.activeChassis === 'quadtank' ? 'hexatank' : data.activeChassis) || 'basic',
      unlockedColors: normalizedUnlocked,
      activeColor,
      enemyKills: Object.fromEntries(
        Object.entries(data.enemyKills && typeof data.enemyKills === 'object' && !Array.isArray(data.enemyKills) ? data.enemyKills : {}).filter(([key, count]) =>
          typeof key === 'string' && Number.isFinite(Number(count)) && Number(count) > 0
        ).map(([key, count]) => [key, Math.floor(Number(count))])
      ),
      crewLevels: { ...DEFAULT_DATA.crewLevels, ...(data.crewLevels || {}) },
      hiredAllies: Array.isArray(data.hiredAllies)
        ? data.hiredAllies.slice(0, 3).map((ally, idx) => ({
            id: ally?.id || `ally_${idx + 1}`,
            name: (typeof ally?.name === 'string' && ally.name.trim()) ? ally.name.trim().slice(0, 18) : `Unit ${idx + 1}`,
            buildPref: typeof ally?.buildPref === 'string' ? ally.buildPref : 'auto',
            colorIdx: typeof ally?.colorIdx === 'number' ? ally.colorIdx : idx
          }))
        : []
    };
  }

  /**
   * Fetches cloud save if authenticated, or loads guest data if not.
   * Keeps user account save separate from guest profile.
   */
  async loadSaveData() {
    this.currentUser = await getUser();

    if (!this.currentUser) {
      this.data = this.loadGuestData();
      console.log('[STORAGE] Guest mode active: Using guest LocalStorage.');
      if (this.onDataChanged) {
        this.onDataChanged(this.data, false);
      }
      return this.data;
    }

    const client = getSupabase();
    let userSave = null;

    // Check local cache for this user
    try {
      const cached = localStorage.getItem(USER_CACHE_PREFIX + this.currentUser.id);
      if (cached) {
        userSave = JSON.parse(cached);
      }
    } catch (e) {
      console.warn('[STORAGE] Failed to read user cache:', e);
    }

    if (client && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
      try {
        const { data: cloudRow, error } = await client
          .from('player_saves')
          .select('save_data')
          .eq('user_id', this.currentUser.id)
          .maybeSingle();

        if (error) {
          if (isNetworkFetchError(error)) {
            console.warn('[STORAGE] Cloud save unreachable, using local cache.');
          } else {
            console.error('[STORAGE] Error fetching cloud save:', error);
          }
        } else if (cloudRow && cloudRow.save_data) {
          userSave = cloudRow.save_data;
          console.log('[STORAGE] Cloud save loaded for authenticated user.');
        } else {
          // Brand new user in cloud: create initial cloud save profile
          console.log('[STORAGE] First-time cloud login: Creating initial cloud profile...');
          const initialUserData = userSave ? this.mergeWithDefaults(userSave) : { ...DEFAULT_DATA };
          await this.syncToCloud(initialUserData);
          userSave = initialUserData;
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
    try {
      localStorage.setItem(USER_CACHE_PREFIX + this.currentUser.id, JSON.stringify(this.data));
    } catch (e) {
      console.error('[STORAGE] Failed to cache user save:', e);
    }

    console.log('[STORAGE] User save active.');
    if (this.onDataChanged) {
      this.onDataChanged(this.data, true);
    }
    return this.data;
  }

  /**
   * Handles user logout:
   * Flushes any pending cloud sync, clears currentUser, and restores guest profile immediately.
   */
  async handleLogout() {
    if (this.enemyKillsSaveTimer) {
      clearTimeout(this.enemyKillsSaveTimer);
      this.enemyKillsSaveTimer = null;
      this.save();
    }
    if (this.currentUser && this.syncDebounceTimer) {
      clearTimeout(this.syncDebounceTimer);
      this.syncDebounceTimer = null;
      await this.syncToCloud(this.data);
    }

    this.currentUser = null;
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
   * If logged in, writes to user cache and debounces cloud sync.
   */
  save() {
    if (!this.currentUser) {
      this.saveGuestData(this.data);
    } else {
      try {
        localStorage.setItem(USER_CACHE_PREFIX + this.currentUser.id, JSON.stringify(this.data));
      } catch (e) {
        console.error('[STORAGE] Failed to write user cache:', e);
      }

      clearTimeout(this.syncDebounceTimer);
      this.syncDebounceTimer = setTimeout(() => {
        this.syncToCloud(this.data);
      }, 500);
    }
  }

  async syncToCloud(payload) {
    if (!this.currentUser) return;
    const client = getSupabase();
    if (!client) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      this.pendingCloudSync = true;
      return;
    }

    try {
      this.isSyncing = true;
      this.pendingCloudSync = false;
      const { error } = await client
        .from('player_saves')
        .upsert(
          {
            user_id: this.currentUser.id,
            save_data: payload
          },
          { onConflict: 'user_id' }
        );

      if (error) {
        if (isNetworkFetchError(error)) {
          this.pendingCloudSync = true;
          console.warn('[STORAGE] Cloud sync skipped (network unreachable); saved locally.');
        } else {
          console.error('[STORAGE] Cloud sync failed:', error);
        }
      } else {
        console.log('[STORAGE] Cloud sync complete.');
      }
    } catch (err) {
      if (isNetworkFetchError(err)) {
        this.pendingCloudSync = true;
        console.warn('[STORAGE] Cloud sync skipped (network unreachable); saved locally.');
      } else {
        console.error('[STORAGE] Cloud sync exception:', err);
      }
    } finally {
      this.isSyncing = false;
    }
  }

  // --- Mutator Helpers ---

  setPlayerName(name) {
    if (name && name.trim()) {
      this.data.playerName = name.trim().slice(0, 20);
      this.save();
    }
  }

  addCoins(amount) {
    this.data.coins += Math.max(0, amount);
    this.save();
  }

  recordRun(score, wave) {
    if (score > this.data.highScore) this.data.highScore = score;
    if (wave > this.data.maxWave) this.data.maxWave = wave;
    this.save();
  }

  recordEnemyKill(enemyKey) {
    if (typeof enemyKey !== 'string' || !enemyKey) return 0;
    this.data.enemyKills = this.data.enemyKills && typeof this.data.enemyKills === 'object'
      ? { ...this.data.enemyKills }
      : {};
    const kills = (this.data.enemyKills[enemyKey] || 0) + 1;
    this.data.enemyKills[enemyKey] = kills;
    clearTimeout(this.enemyKillsSaveTimer);
    const profileData = this.data;
    this.enemyKillsSaveTimer = setTimeout(() => {
      this.enemyKillsSaveTimer = null;
      if (this.data === profileData) this.save();
    }, 1000);
    return kills;
  }

  unlockChassis(chassisKey, cost) {
    if (this.data.coins >= cost && !this.data.unlockedChassis.includes(chassisKey)) {
      this.data.coins -= cost;
      this.data.unlockedChassis.push(chassisKey);
      this.data.activeChassis = chassisKey;
      this.save();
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

  unlockColorWheel(cost = 500) {
    if (this.data.coins >= cost && !this.data.unlockedColorWheel) {
      this.data.coins -= cost;
      this.data.unlockedColorWheel = true;
      this.data.activeColor = 'custom';
      this.save();
      return true;
    }
    return false;
  }

  setCustomColor(hexColor) {
    this.data.customColor = hexColor;
    this.data.unlockedColorWheel = true;
    this.data.activeColor = 'custom';
    this.save();
  }

  unlockColor(colorKey, cost) {
    if (this.data.coins >= cost && !this.data.unlockedColors.includes(colorKey)) {
      this.data.coins -= cost;
      this.data.unlockedColors.push(colorKey);
      this.data.activeColor = colorKey;
      this.save();
      return true;
    }
    return false;
  }

  setActiveColor(colorKey) {
    if (colorKey === 'custom') {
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

  saveSettings(theme, uiScale, refreshRate, shadows) {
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
    this.data.settings._explicitTheme = true;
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

  hireAlly(cost, buildPref = 'auto', callsign = null) {
    if (!Array.isArray(this.data.hiredAllies)) this.data.hiredAllies = [];
    if (this.data.hiredAllies.length >= 3) return false;
    if (this.data.coins < cost) return false;

    const usedNames = new Set(this.data.hiredAllies.map(a => a.name));
    const pool = ['Vanguard', 'Specter', 'Bulwark', 'Viper', 'Aegis', 'Striker'];
    const pickedName = callsign || pool.find(n => !usedNames.has(n)) || `Ally ${this.data.hiredAllies.length + 1}`;
    const usedColorIdxs = new Set(this.data.hiredAllies.map(a => a.colorIdx));
    let colorIdx = 0;
    while (usedColorIdxs.has(colorIdx) && colorIdx < 3) colorIdx++;

    this.data.coins -= cost;
    this.data.hiredAllies.push({
      id: `ally_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
      name: pickedName,
      buildPref: buildPref || 'auto',
      colorIdx: colorIdx % 3
    });
    this.save();
    return true;
  }

  dismissAlly(slotIndex) {
    if (!Array.isArray(this.data.hiredAllies)) return false;
    if (slotIndex < 0 || slotIndex >= this.data.hiredAllies.length) return false;
    this.data.hiredAllies.splice(slotIndex, 1);
    this.save();
    return true;
  }

  renameAlly(slotIndex, newName) {
    if (!Array.isArray(this.data.hiredAllies)) return null;
    const ally = this.data.hiredAllies[slotIndex];
    if (!ally) return null;
    const cleaned = typeof newName === 'string'
      ? newName.replace(/\s+/g, ' ').trim().slice(0, 18)
      : '';
    if (!cleaned) return null;
    if (ally.name !== cleaned) {
      ally.name = cleaned;
      this.save();
    }
    return cleaned;
  }

  setAllyBuildPreference(slotIndex, buildPref) {
    if (!Array.isArray(this.data.hiredAllies)) return false;
    const ally = this.data.hiredAllies[slotIndex];
    if (!ally) return false;
    ally.buildPref = buildPref || 'auto';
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
    if (Array.isArray(updates.hiredAllies)) {
      this.data.hiredAllies = updates.hiredAllies.slice(0, 3);
    }

    this.save();
    return this.data;
  }
}
