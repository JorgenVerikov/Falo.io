import {
  CONFIG,
  getXPRequiredForLevel,
  getTotalXPForLevel,
  resolveThemeFillAndStroke,
  resolveSolidColor,
  normalizeCustomColorConfig,
  getOuterArmorLayers
} from '../src/core/config.js';
import {
  getSkillPointsEarnedUpToLevel,
  getCurrentMilestone,
  getAvailableEvolutions
} from '../src/core/progression.js';
import { WeaponSystem } from '../src/entities/weapons.js';
import { syncUnitChassisAndStats } from '../src/entities/unitModifiers.js';
import { inferChassisRole, getDesiredStatMapForRole } from '../src/entities/allyTank.js';
import { WaveManager } from '../src/systems/waveManager.js';
import { AllyCommunicationSystem } from '../src/entities/allyComms.js';
import { ARES_ENTRANCE_TOTAL_DURATION_SEC, MIRAGE_ENTRANCE_TOTAL_DURATION_SEC } from '../src/core/audio.js';
import { getRiverSpeedMultiplier } from '../src/core/terrainRenderer.js';
import { stepRealTankDrive, applyRealTankDrag, stepLimitedCasemateAim } from '../src/core/tankPhysics.js';
import { computeAccountLevelState } from '../src/core/accountLevel.js';

const COLOR_HEX_RE = /^#[0-9a-f]{6}$/i;

export function sanitizeHexColor(hex, fallback = '#00b2e1') {
  if (typeof hex !== 'string') return fallback;
  const trimmed = hex.trim();
  if (COLOR_HEX_RE.test(trimmed)) return trimmed.toLowerCase();
  return fallback;
}

export function resolveColorPair(activeColor = 'default', customColor = '#00b2e1', customColorConfig = null, rawFillColor = null) {
  const safeHex = sanitizeHexColor(customColor, '#00b2e1');
  let safeConfig = (customColorConfig && typeof customColorConfig === 'object')
    ? normalizeCustomColorConfig(customColorConfig, safeHex)
    : null;
  if (!safeConfig && rawFillColor && typeof rawFillColor === 'object' && rawFillColor.isGradient && Array.isArray(rawFillColor.colors) && rawFillColor.colors.length >= 2) {
    safeConfig = normalizeCustomColorConfig({
      mode: 'gradient',
      color: rawFillColor.colors[0] || safeHex,
      gradientColors: rawFillColor.colors,
      animated: rawFillColor.animated !== false,
      customStroke: rawFillColor.hasCustomStroke ? rawFillColor.stroke : null
    }, safeHex);
  }
  if (activeColor === 'custom') {
    const input = safeConfig || safeHex;
    const { fillColor, strokeColor } = resolveThemeFillAndStroke('custom', input, '#00b2e1', '#0083a8');
    return {
      activeColor: 'custom',
      customColor: safeConfig ? safeConfig.color : safeHex,
      customColorConfig: safeConfig,
      fillColor,
      strokeColor
    };
  }
  const normalizedKey = (activeColor === 'cyan' || activeColor === 'classic') ? 'default' : activeColor;
  const theme = CONFIG.COLOR_THEMES?.[normalizedKey] || CONFIG.COLOR_THEMES?.default;
  if (theme) {
    const { fillColor, strokeColor } = resolveThemeFillAndStroke(normalizedKey, safeConfig || safeHex, '#00b2e1', '#0083a8');
    return {
      activeColor: normalizedKey in (CONFIG.COLOR_THEMES || {}) ? normalizedKey : 'default',
      customColor: safeHex,
      customColorConfig: safeConfig,
      fillColor,
      strokeColor
    };
  }
  return {
    activeColor: 'default',
    customColor: '#00b2e1',
    customColorConfig: null,
    fillColor: '#00b2e1',
    strokeColor: '#0083a8'
  };
}

export function sanitizeProfile(raw = {}) {
  const safeName = typeof raw.playerName === 'string'
    ? raw.playerName.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 20)
    : '';
  const playerName = safeName || 'Pilot';
  const safeUsername = typeof raw.profileUsername === 'string'
    ? raw.profileUsername.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 20)
    : '';
  const profileUsername = safeUsername;

  const colors = resolveColorPair(
    raw.activeColor || 'default',
    raw.customColor || '#00b2e1',
    raw.customColorConfig || null,
    raw.fillColor || null
  );

  const normalizeChassisAlias = (rawKey) => {
    if (typeof rawKey !== 'string') return '';
    const k = rawKey.trim().slice(0, 48);
    if (k === 'quadtank') return 'hexatank';
    if (k === 'overclock' || k === 'dualclock') return 'foreman';
    if (k === 'clockdriver') return 'foredriver';
    return k;
  };

  const validChassis = new Set(['basic']);
  if (Array.isArray(raw.unlockedChassis)) {
    for (let i = 0; i < raw.unlockedChassis.length; i++) {
      const k = normalizeChassisAlias(raw.unlockedChassis[i]);
      if (k && CONFIG.CHASSIS?.[k]) {
        validChassis.add(k);
      }
    }
  }

  const rawCrew = (raw.crewLevels && typeof raw.crewLevels === 'object') ? raw.crewLevels : {};
  const clampCrew = (v) => Math.max(0, Math.min(50, Math.floor(Number(v) || 0)));
  const crewLevels = {
    loader: clampCrew(rawCrew.loader),
    gunner: clampCrew(rawCrew.gunner),
    driver: clampCrew(rawCrew.driver),
    commander: clampCrew(rawCrew.commander)
  };

  const sanitizeOrderKey = (rawKey) => {
    const k = normalizeChassisAlias(rawKey);
    if (!k || k === 'basic' || k === 'random') return null;
    return (CONFIG.CHASSIS?.[k] && validChassis.has(k)) ? k : null;
  };

  const squadEvoSlots = [0, 1, 2].map((idx) => (
    sanitizeOrderKey(Array.isArray(raw.squadEvoSlots) ? raw.squadEvoSlots[idx] : null)
  ));

  const hiredAllies = Array.isArray(raw.hiredAllies)
    ? raw.hiredAllies.slice(0, 3).map((ally, idx) => {
        const allyName = typeof ally?.name === 'string'
          ? ally.name.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 18)
          : '';
        return {
          id: typeof ally?.id === 'string' ? ally.id.slice(0, 40) : `ally_${idx + 1}`,
          name: allyName || `Unit ${idx + 1}`,
          buildPref: typeof ally?.buildPref === 'string' ? ally.buildPref.slice(0, 32) : 'auto',
          colorIdx: Math.max(0, Math.min(5, Math.floor(Number(ally?.colorIdx ?? idx) || 0))),
          enabled: ally?.enabled !== false,
          evolutionOrder: sanitizeOrderKey(ally?.evolutionOrder) ?? squadEvoSlots[idx] ?? null
        };
      })
    : [];

  const safeBio = typeof raw.playerBio === 'string'
    ? raw.playerBio
        .replace(/\r\n?/g, '\n')
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .replace(/\n{3,}/g, '\n\n')
        .trim()
        .slice(0, 160)
    : '';

  let accountId = null;
  if (typeof raw.accountId === 'string') {
    const digits = raw.accountId.trim().replace(/^#/, '');
    if (/^\d{1,12}$/.test(digits)) {
      const n = Number(digits);
      if (Number.isSafeInteger(n) && n > 0) {
        accountId = String(n).padStart(8, '0');
      }
    }
  } else if (Number.isSafeInteger(raw.accountId) && raw.accountId > 0) {
    accountId = String(raw.accountId).padStart(8, '0');
  }

  let avatarUrl = null;
  if (typeof raw.avatarUrl === 'string') {
    const trimmedUrl = raw.avatarUrl.trim();
    if (trimmedUrl && trimmedUrl.length <= 512 && !/[\s\u0000-\u001F\u007F]/.test(trimmedUrl)) {
      try {
        const parsed = new URL(trimmedUrl);
        if (parsed.protocol === 'https:' && parsed.hostname) {
          avatarUrl = parsed.href;
        }
      } catch {}
    }
  }

  const rawActiveChassis = normalizeChassisAlias(raw.activeChassis);
  const activeChassis = (rawActiveChassis && CONFIG.CHASSIS?.[rawActiveChassis] && validChassis.has(rawActiveChassis))
    ? rawActiveChassis
    : 'basic';

  const rawShowcase = normalizeChassisAlias(raw.showcaseChassis);
  const showcaseChassis = (rawShowcase && CONFIG.CHASSIS?.[rawShowcase] && validChassis.has(rawShowcase))
    ? rawShowcase
    : activeChassis;

  const rawStats = (raw.stats && typeof raw.stats === 'object') ? raw.stats : {};
  const clampStat = (v, min = 0, max = 999999999) => Math.max(min, Math.min(max, Math.floor(Number(v) || 0)));
  const accountXp = clampStat(raw.accountXp ?? rawStats.accountXp ?? 0, 0, 9999999999);
  const derivedAccountLevel = computeAccountLevelState(accountXp).level;
  const declaredAccountLevel = clampStat(raw.accountLevel ?? rawStats.accountLevel ?? 1, 1, 999);
  const accountLevel = Math.max(derivedAccountLevel, declaredAccountLevel);
  const stats = {
    accountLevel,
    accountXp,
    highScore: clampStat(rawStats.highScore, 0, 9999999999),
    maxWave: clampStat(rawStats.maxWave, 1, 99999),
    enemiesDestroyed: clampStat(rawStats.enemiesDestroyed, 0, 999999999),
    bossesKilled: clampStat(rawStats.bossesKilled, 0, 99999999),
    shapesDestroyed: clampStat(rawStats.shapesDestroyed, 0, 999999999),
    totalPlayTimeSec: clampStat(rawStats.totalPlayTimeSec, 0, 999999999),
    unlockedChassisCount: Math.max(validChassis.size, clampStat(rawStats.unlockedChassisCount, 1, 9999)),
    unlockedColorsCount: clampStat(rawStats.unlockedColorsCount, 1, 9999),
    unlockedAchievementsCount: clampStat(rawStats.unlockedAchievementsCount, 0, 9999)
  };

  return {
    playerName,
    profileUsername,
    playerBio: safeBio,
    accountId,
    accountLevel,
    accountXp,
    avatarUrl,
    showcaseChassis,
    activeChassis,
    stats,
    isGuest: raw.isGuest === undefined ? true : Boolean(raw.isGuest),
    activeColor: colors.activeColor,
    customColor: colors.customColor,
    customColorConfig: colors.customColorConfig,
    fillColor: colors.fillColor,
    strokeColor: colors.strokeColor,
    unlockedChassis: Array.from(validChassis),
    crewLevels,
    squadEvoSlots,
    hiredAllies
  };
}

function roundNum(n, decimals = 1) {
  if (!Number.isFinite(n)) return 0;
  const f = decimals === 1 ? 10 : (decimals === 2 ? 100 : (decimals === 3 ? 1000 : 1));
  return Math.round(n * f) / f;
}

export class CoopPlayer {
  constructor(id, profile, isHost = false, world = null) {
    this.id = id;
    this.unitId = id;
    this.isHost = Boolean(isHost);
    this.isHuman = true;
    this.world = world;

    this.profile = sanitizeProfile(profile);
    this.isGuest = Boolean(this.profile.isGuest);
    this.name = this.profile.playerName;
    this.fillColor = this.profile.fillColor;
    this.strokeColor = this.profile.strokeColor;

    this.x = 0;
    this.y = 0;
    this.vx = 0;
    this.vy = 0;
    this.angle = 0;
    this.radius = CONFIG.PLAYER.radius || 25;
    this.accel = CONFIG.PLAYER.acceleration || 500;
    this.hp = CONFIG.PLAYER.baseMaxHp || 100;
    this.maxHp = CONFIG.PLAYER.baseMaxHp || 100;

    this.activeChassis = 'basic';
    this.level = 1;
    this.xp = 0;
    this.xpToNext = getXPRequiredForLevel(1);
    this.statPoints = 0;
    this.lastEvolvedMilestone = 0;
    this.ignoredMilestone = 0;
    this.stats = {
      maxHp: 0,
      regenRate: 0,
      bodyDamage: 0,
      shellSpeed: 0,
      shellPenetration: 0,
      shellDamage: 0,
      reloadSpeed: 0,
      moveSpeed: 0
    };

    this.iFrameTimer = 0;
    this.flashTimer = 0;
    this.flashCooldown = 0;
    this.dashTimer = 0;
    this.dashDuration = 0.45;
    this.timeSinceLastDamage = 999;
    this.outerArmorTime = 0;
    this.outerArmorAngle = 0;
    this.cloakAlpha = 1.0;
    this.sonarTimer = 0;
    this.lastAttacker = null;
    this.lastAttackerTimer = 0;

    this.isDying = false;
    this.deathTimer = 0;
    this.deathDuration = 0.36;
    this.deathScale = 1.0;
    this.deathAlpha = 1.0;
    this.dead = false;
    this.destroyed = false;

    this.isSpawning = true;
    this.spawnTimer = 0;
    this.spawnDuration = 0.48;
    this.spawnScale = 0.35;
    this.spawnAlpha = 0.25;

    this.isDowned = false;
    this.downedTimer = 0;
    this.reviveProgress = 0;
    this.isBeingRevived = false;
    this.activeReviveTargetName = '';
    this.activeReviveProgress = 0;

    this.isSpectating = false;
    this.spectateReason = null; // null | 'dead' | 'midwave'
    this.deathWave = 0;
    this.respawnAtWave = 0;

    this.kills = 0;
    this.godMode = false;
    this.chatText = null;
    this.chatTimer = 0;
    this.chatDuration = 3.6;
    this.lastChatAt = 0;
    this.receivedInputSeq = 0;
    this.processedInputSeq = 0;
    this.lastInputSeq = 0;
    this._pendingElimination = null;
    this.weaponSys = new WeaponSystem('basic');

    this.input = {
      moveX: 0,
      moveY: 0,
      aimWorldX: 160,
      aimWorldY: 0,
      isDown: false,
      isRightDown: false,
      wasRightDown: false,
      detonatePressedLatch: false,
      spaceDown: false,
      shiftDown: false,
      dashDown: false,
      dashPressedLatch: false,
      autoFire: false,
      autoSpin: false,
      overrideAuto: false,
      isMobile: false,
      mobileAimHasAimed: false,
      mobileAimAngle: 0,
      mobileAimMag: 0
    };

    this._modsDirty = true;
    this.syncModifiers();
  }

  applyProfile(profile) {
    this.profile = sanitizeProfile(profile);
    this.isGuest = Boolean(this.profile.isGuest);
    this.name = this.profile.playerName;
    this.fillColor = this.profile.fillColor;
    this.strokeColor = this.profile.strokeColor;
    if (this.weaponSys && Array.isArray(this.weaponSys.drones)) {
      for (let i = 0; i < this.weaponSys.drones.length; i++) {
        const d = this.weaponSys.drones[i];
        if (!d) continue;
        if (!d.customColor) d.color = this.fillColor;
        if (!d.customStrokeColor) d.strokeColor = this.strokeColor;
      }
    }
    this._modsDirty = true;
    this.syncModifiers();
  }

  syncModifiers() {
    this._modsDirty = false;
    return syncUnitChassisAndStats({
      unit: this,
      weaponSys: this.weaponSys,
      chassisKey: this.activeChassis,
      level: this.level,
      stats: this.stats,
      crewLevels: this.profile.crewLevels,
      godMode: Boolean(this.godMode)
    });
  }

  takeDamage(amount, chassisKey, attacker = null) {
    if (
      this.godMode ||
      this.isDying ||
      this.isDowned ||
      this.isSpectating ||
      this.dead ||
      this.destroyed ||
      this.dashTimer > 0 ||
      this.iFrameTimer > 0 ||
      (this.world && this.world.isGameOver)
    ) {
      return;
    }

    const chassisConfig = CONFIG.CHASSIS[chassisKey || this.activeChassis];
    const resistance = (chassisConfig && chassisConfig.damageResistance !== undefined)
      ? chassisConfig.damageResistance
      : 1.0;

    const finalDamage = amount * resistance;
    this.hp = Math.max(0, this.hp - finalDamage);
    this.iFrameTimer = CONFIG.PLAYER.iFrameDuration;
    this.timeSinceLastDamage = 0;
    if (finalDamage > 0 && this.flashCooldown <= 0) {
      this.flashTimer = 0.09;
      this.flashCooldown = 0.28;
    }
    if (attacker && !attacker.dead && !attacker.destroyed) {
      this.lastAttacker = attacker;
      this.lastAttackerTimer = 8.0;
    }

    if (chassisConfig && chassisConfig.stealth) {
      const bump = chassisConfig.stealth.damageRevealBump !== undefined ? chassisConfig.stealth.damageRevealBump : 0.55;
      this.sonarTimer = 0;
      this.cloakAlpha = Math.min(1.0, Math.max(this.cloakAlpha ?? 1.0, 0.25) + bump);
    }

    if (this.hp <= 0) {
      this.hp = 0;
      if (this.world) {
        this.world.handlePlayerZeroHp(this);
      }
    }
  }
}

export class CoopWorld {
  constructor({ hostProfile = {}, allowAI = true, gameMode = 'story', onGameOver = null } = {}) {
    this.allowAI = Boolean(allowAI);
    this.gameMode = gameMode === 'endless' ? 'endless' : 'story';
    this.hostProfile = sanitizeProfile(hostProfile);
    this.onGameOver = onGameOver;

    this.players = new Map();
    this.playersOrder = [];
    this.isGameOver = false;
    this.started = false;
    this.squadStance = 'AUTO';
    this.allyGodMode = false;
    this.tickSeq = 0;
    this.simTime = 0;
    this.terrainSeed = ((Math.floor(Math.random() * 0x7fffffff) ^ (Date.now() & 0x7fffffff)) >>> 0) || 1337;

    this._nextNetId = 1;
    this._pendingEvents = [];
    this._particleBurstCountThisTick = 0;
    this._humanEntriesScratch = [];
    this._waveUpdateOpts = {
      squadStance: this.squadStance,
      crewLevels: null,
      playerLevel: 1,
      allyGodMode: false,
      humanEntries: this._humanEntriesScratch,
      hostStorageData: this.hostProfile
    };

    this.waveMgr = new WaveManager();
    this.waveMgr.aresIntroMaxWaitSec = ARES_ENTRANCE_TOTAL_DURATION_SEC + 0.75;
    this.waveMgr.mirageIntroMaxWaitSec = MIRAGE_ENTRANCE_TOTAL_DURATION_SEC + 0.75;
    this.waveMgr.storage = {
      data: this.hostProfile,
      recordEnemyKill: () => null
    };

    this._hookWaveManager();
  }

  _hookWaveManager() {
    this.waveMgr.spawnShatterParticles = (x, y, color, count = 8) => {
      if (this._particleBurstCountThisTick < 28) {
        this._particleBurstCountThisTick++;
        const particleColor = (color && typeof color === 'object' && color.isGradient && Array.isArray(color.colors) && color.colors.length > 0)
          ? { isGradient: true, colors: color.colors }
          : resolveSolidColor(color, '#ffffff');
        this._pendingEvents.push({
          kind: 'particles',
          x: roundNum(x, 1),
          y: roundNum(y, 1),
          color: particleColor,
          count: Math.min(24, Math.max(2, Math.round(count || 8)))
        });
      }
    };

    this.waveMgr.onAresEntranceStart = (_archetype, profile = 'ares') => {
      this._pendingEvents.push({ kind: 'ares_intro', profile });
    };

    this.waveMgr.onAresEntranceCancelled = () => {
      this._pendingEvents.push({ kind: 'ares_intro_cancel' });
    };

    this.waveMgr.onPreWaveBriefingComplete = () => {
      this._pendingEvents.push({ kind: 'overwatch_intro_end' });
    };

    this.waveMgr.onStoryVictory = (clearedWave) => {
      this.triggerStoryVictory(clearedWave);
    };

    this.waveMgr.onBossSpawned = (boss) => {
      const fullName = boss?.config?.fullName || boss?.config?.name || 'Guardian of the Pentagons';
      const archetypeKey = boss?.archetypeKey || boss?.config?.key || null;
      this._pendingEvents.push({
        kind: 'boss_spawn',
        archetypeKey,
        fullName
      });
    };

    this.waveMgr.onBossDefeated = (boss, killerInfo) => {
      const fullName = boss?.config?.fullName || boss?.config?.name || 'Guardian of the Pentagons';
      const shortName = boss?.config?.name || 'Guardian';
      const archetypeKey = boss?.archetypeKey || boss?.config?.key || null;
      const killerName = killerInfo?.name || 'Squad';
      const killerId = killerInfo?.player?.id || null;
      this._pendingEvents.push({
        kind: 'boss_defeat',
        archetypeKey,
        fullName,
        shortName,
        killerName,
        killerId
      });
    };

    this.waveMgr.onAllyRespawned = (respawnedAllies) => {
      if (!respawnedAllies || respawnedAllies.length === 0) return;
      const names = respawnedAllies.map(a => String(a.name || 'Ally').toUpperCase()).join(', ');
      this._pendingEvents.push({
        kind: 'toast',
        targetId: null,
        text: `${names} REJOINED THE SQUAD!`
      });
    };

    this.waveMgr.onWaveStarted = (waveNumber) => {
      this._handleWaveStartedRespawns(waveNumber);
    };

    this.waveMgr.onWaveBreakStarted = (waveNumber) => {
      this._handleWaveBreakDeployments(waveNumber);
    };

    this.waveMgr.onHumanKilledShape = (killerEntry, shape, isInfect = false, isRam = false) => {
      const killerPlayer = killerEntry?.player || null;
      const killerId = killerPlayer?.id || null;
      const baseXp = Math.max(0, Number(shape?.xp) || 0);
      if (killerId) {
        const shapeMutation = (shape?.mutation && shape.mutation !== 'crasher') ? shape.mutation : null;
        const killerAlive = Boolean(killerPlayer && !killerPlayer.dead && !killerPlayer.destroyed && !killerPlayer.isDying && !killerPlayer.isDowned && !killerPlayer.isSpectating && killerPlayer.hp > 0);
        const ev = {
          kind: 'shape_kill',
          shapeType: shape?.type || 'square',
          shapeXp: baseXp,
          isRam: Boolean(isRam),
          killerId,
          killerAlive
        };
        if (shapeMutation) ev.shapeMutation = shapeMutation;
        if (shape?.isCrasher) ev.shapeCrasher = true;
        this._pendingEvents.push(ev);
      }
      if (baseXp <= 0) return;
      this.awardSharedXP(killerId, baseXp);
    };

    this.waveMgr.onHumanKilledEnemy = (killerEntry, enemy, isRam = false) => {
      const killerPlayer = killerEntry?.player || null;
      if (killerPlayer) killerPlayer.kills++;
      const baseXp = Math.max(0, Number(enemy?.xp) || 0);
      if (baseXp > 0) {
        this.awardSharedXP(killerPlayer?.id || null, baseXp);
      }
      if (enemy && !enemy.isBossMinion && !enemy.noGlossaryRecord && !enemy.config?.noGlossaryRecord) {
        const archetypeKey = enemy.archetypeKey || enemy.config?.key;
        if (archetypeKey) {
          const killerAlive = Boolean(killerPlayer && !killerPlayer.dead && !killerPlayer.destroyed && !killerPlayer.isDying && !killerPlayer.isDowned && !killerPlayer.isSpectating && killerPlayer.hp > 0);
          this._pendingEvents.push({
            kind: 'glossary_kill',
            archetypeKey,
            isBoss: Boolean(enemy.isBoss),
            isRam: Boolean(isRam),
            enemyXp: baseXp,
            killerId: killerPlayer?.id || null,
            killerAlive
          });
        }
      }
    };

    this.waveMgr.onAllyKilledShape = (ally, shape) => {
      const shapeType = shape?.type || 'square';
      const shapeVariant = shape?.config?.shapeVariant || CONFIG.SHAPES?.types?.[shapeType]?.shapeVariant;
      const shapeMutation = (shape?.mutation && shape.mutation !== 'crasher') ? shape.mutation : null;
      if (shapeVariant === 'alpha' || shapeVariant === 'omega' || shapeMutation) {
        const ev = {
          kind: 'shape_kill',
          shapeType,
          isRam: false,
          killerId: null
        };
        if (shapeMutation) ev.shapeMutation = shapeMutation;
        if (shape?.isCrasher) ev.shapeCrasher = true;
        this._pendingEvents.push(ev);
      }
      const baseXp = Math.max(0, Number(shape?.xp) || 0);
      if (baseXp <= 0) return;
      this.awardSharedXP(null, baseXp);
    };

    this.waveMgr.onAllyKilledEnemy = (ally, enemy) => {
      const baseXp = Math.max(0, Number(enemy?.xp) || 0);
      if (baseXp > 0) {
        this.awardSharedXP(null, baseXp);
      }
      if (enemy && !enemy.isBossMinion && !enemy.noGlossaryRecord && !enemy.config?.noGlossaryRecord) {
        const archetypeKey = enemy.archetypeKey || enemy.config?.key;
        if (archetypeKey) {
          this._pendingEvents.push({
            kind: 'glossary_kill',
            archetypeKey,
            isBoss: Boolean(enemy.isBoss),
            enemyXp: baseXp,
            killerId: null
          });
        }
      }
    };

    this.waveMgr.onHumanHealScore = (healerEntry, pts) => {
      const healer = healerEntry?.player || null;
      if (!healer || pts <= 0) return;
      this.waveMgr.score += pts;
      this._grantXPToPlayer(healer, pts, false);
    };

    this.waveMgr.onEnemyBurningDeath = (enemy, clipIndex, duration) => {
      if (!enemy) return;
      this._pendingEvents.push({
        kind: 'enemy_burn',
        x: Math.round(enemy.x),
        y: Math.round(enemy.y),
        clipIndex,
        duration: roundNum(duration, 2)
      });
    };
  }

  startMatch(initialMembers = []) {
    this.players.clear();
    this.playersOrder = [];
    this.isGameOver = false;
    this.started = true;
    this.squadStance = 'AUTO';
    this.allyGodMode = false;
    this.terrainSeed = ((Math.floor(Math.random() * 0x7fffffff) ^ (Date.now() & 0x7fffffff)) >>> 0) || 1337;
    this.waveMgr.clearAll();
    this.waveMgr.setGameMode(this.gameMode);
    this.waveMgr.score = 0;

    const total = initialMembers.length;
    for (let i = 0; i < total; i++) {
      const m = initialMembers[i];
      const p = new CoopPlayer(m.id, m.profile, Boolean(m.isHost), this);
      if (m.isHost) {
        this.hostProfile = p.profile;
        this.waveMgr.storage.data = this.hostProfile;
      }
      const angle = total > 1 ? (i * Math.PI * 2) / total : 0;
      const dist = total > 1 ? 85 : 0;
      p.x = Math.cos(angle) * dist;
      p.y = Math.sin(angle) * dist;
      p.isSpectating = false;
      p.spectateReason = null;
      p.isSpawning = true;
      p.spawnTimer = 0;
      p.spawnDuration = 0.48;
      p.spawnScale = 0.01;
      p.spawnAlpha = 0;
      this.players.set(p.id, p);
      this.playersOrder.push(p);
    }

    const hostPlayer = this.playersOrder.find(p => p.isHost) || this.playersOrder[0] || null;
    if (this.allowAI && hostPlayer && this.hostProfile.hiredAllies.some(a => a && a.enabled !== false)) {
      this.waveMgr.spawnAlliesForRun(hostPlayer, this.hostProfile, hostPlayer.level, hostPlayer.activeChassis, false);
      this.syncAlliesColorToHost();
    }

    if (this.gameMode === 'story') {
      const includeSquadBanter = (this.waveMgr.allies.length > 0) || (this.players.size > 1);
      this._includeSquadBanter = includeSquadBanter;
      this.waveMgr.beginPreWaveBriefing(includeSquadBanter ? 150.0 : 66.0);
      this._pendingEvents.push({ kind: 'overwatch_intro', includeSquadBanter });
    } else {
      this._includeSquadBanter = false;
      this.waveMgr.startWave(1);
    }
  }

  syncAlliesColorToHost() {
    const fill = this.hostProfile?.fillColor;
    const stroke = this.hostProfile?.strokeColor;
    if (!fill || !Array.isArray(this.waveMgr?.allies)) return;
    for (let i = 0; i < this.waveMgr.allies.length; i++) {
      const ally = this.waveMgr.allies[i];
      if (ally) {
        ally.setColorTheme(fill, stroke);
      }
    }
  }

  setHost(newHostId, newHostProfile = null) {
    for (let i = 0; i < this.playersOrder.length; i++) {
      const p = this.playersOrder[i];
      p.isHost = p.id === newHostId;
      if (p.isHost) {
        if (newHostProfile) p.applyProfile(newHostProfile);
        this.hostProfile = p.profile;
        this.waveMgr.storage.data = this.hostProfile;
      }
    }
    this.syncAlliesColorToHost();
  }

  addPlayerMidGame(id, profile, isHost = false) {
    if (this.isGameOver) return null;
    if (this.players.has(id)) return this.players.get(id);

    const p = new CoopPlayer(id, profile, isHost, this);
    if (this.allyGodMode && !p.isHost) {
      p.godMode = true;
    }
    const anchor = this._findSafeSpawnPoint();
    p.x = anchor.x;
    p.y = anchor.y;

    if (this.waveMgr.isBreak || this.waveMgr.isPreWaveBriefing) {
      p.isSpectating = false;
      p.spectateReason = null;
      p.isSpawning = true;
      p.spawnTimer = 0;
      p.spawnDuration = 0.48;
      p.spawnScale = 0.01;
      p.spawnAlpha = 0;
      p.iFrameTimer = 2.0;
      p.syncModifiers();
      this._pendingEvents.push({
        kind: 'toast',
        targetId: null,
        text: this.waveMgr.isPreWaveBriefing
          ? `${p.name.toUpperCase()} DEPLOYED INTO THE ARENA!`
          : `${p.name.toUpperCase()} DROPPED INTO INTERMISSION!`
      });
    } else {
      p.isSpectating = true;
      p.spectateReason = 'midwave';
      p.deathWave = 0;
      p.respawnAtWave = 0;
      p.isSpawning = false;
      this._pendingEvents.push({
        kind: 'toast',
        targetId: p.id,
        text: 'JOINED MID-WAVE — SPECTATING UNTIL INTERMISSION'
      });
      this._pendingEvents.push({
        kind: 'toast',
        targetId: null,
        text: `${p.name.toUpperCase()} JOINED AS SPECTATOR`
      });
    }

    this.players.set(id, p);
    this.playersOrder.push(p);
    return p;
  }

  removePlayer(id) {
    const p = this.players.get(id);
    if (!p) return;
    p.weaponSys.projectiles = [];
    p.weaponSys.drones = [];
    p.weaponSys.activeDroneCount = 0;
    this.players.delete(id);
    this.playersOrder = this.playersOrder.filter(item => item.id !== id);

    if (this.started && !this.isGameOver && this.playersOrder.length > 0) {
      this._checkSquadWipeAfterStateChange();
    }
  }

  _findSafeSpawnPoint() {
    const candidates = this.playersOrder.filter(p => !p.isSpectating && !p.isDying && !p.dead && !p.isDowned);
    const ref = candidates[0] || this.playersOrder.find(p => !p.isSpectating && !p.isDying && !p.dead) || { x: 0, y: 0 };
    const angle = Math.random() * Math.PI * 2;
    const dist = 70 + Math.random() * 55;
    return {
      x: ref.x + Math.cos(angle) * dist,
      y: ref.y + Math.sin(angle) * dist
    };
  }

  _deployPlayerIntoArena(p, hpRatio = 1.0, iFrames = 2.0) {
    const pos = this._findSafeSpawnPoint();
    p.x = pos.x;
    p.y = pos.y;
    p.vx = 0;
    p.vy = 0;
    p.isSpectating = false;
    p.spectateReason = null;
    p.isDowned = false;
    p.downedTimer = 0;
    p.reviveProgress = 0;
    p.isBeingRevived = false;
    p.isDying = false;
    p.dead = false;
    p.destroyed = false;
    p.isSpawning = true;
    p.spawnTimer = 0;
    p.spawnScale = 0.35;
    p.spawnAlpha = 0.25;
    p.iFrameTimer = iFrames;
    p.timeSinceLastDamage = 999;
    p.syncModifiers();
    p.hp = p.godMode ? Infinity : Math.max(1, Math.round(p.maxHp * hpRatio));
  }

  _handleWaveBreakDeployments(waveNumber) {
    const deployedNames = [];
    for (let i = 0; i < this.playersOrder.length; i++) {
      const p = this.playersOrder[i];
      if (p.isSpectating && p.spectateReason === 'midwave') {
        this._deployPlayerIntoArena(p, 1.0, 2.5);
        deployedNames.push(p.name.toUpperCase());
        this._pendingEvents.push({
          kind: 'toast',
          targetId: p.id,
          text: `INTERMISSION — DEPLOYED TO ARENA!`
        });
      }
    }
    if (deployedNames.length > 0) {
      this._pendingEvents.push({
        kind: 'toast',
        targetId: null,
        text: `${deployedNames.join(', ')} DEPLOYED!`
      });
    }
  }

  _handleWaveStartedRespawns(waveNumber) {
    const respawnedNames = [];
    for (let i = 0; i < this.playersOrder.length; i++) {
      const p = this.playersOrder[i];
      if (p.isSpectating && (p.spectateReason === 'dead' || p.spectateReason === 'midwave')) {
        if (p.spectateReason === 'midwave' || waveNumber >= (p.respawnAtWave || 0)) {
          this._deployPlayerIntoArena(p, 1.0, 2.5);
          respawnedNames.push(p.name.toUpperCase());
          this._pendingEvents.push({
            kind: 'toast',
            targetId: p.id,
            text: `WAVE ${waveNumber} — REDEPLOYED!`
          });
        }
      }
    }
    if (respawnedNames.length > 0) {
      this._pendingEvents.push({
        kind: 'toast',
        targetId: null,
        text: `${respawnedNames.join(', ')} REJOINED THE BATTLE!`
      });
    }
  }

  getStandingHumans() {
    const out = [];
    for (let i = 0; i < this.playersOrder.length; i++) {
      const p = this.playersOrder[i];
      if (!p.isSpectating && !p.isDying && !p.dead && !p.destroyed && !p.isDowned) {
        out.push(p);
      }
    }
    return out;
  }

  getStandingAllies() {
    const allies = this.waveMgr?.allies || [];
    const out = [];
    for (let i = 0; i < allies.length; i++) {
      const a = allies[i];
      if (a && !a.dead && !a.destroyed && !a.isDying && !a.isDowned) {
        out.push(a);
      }
    }
    return out;
  }

  getStandingFriendliesCount(excludePlayerId = null) {
    let count = 0;
    for (let i = 0; i < this.playersOrder.length; i++) {
      const p = this.playersOrder[i];
      if (excludePlayerId && p.id === excludePlayerId) continue;
      if (!p.isSpectating && !p.isDying && !p.dead && !p.destroyed && !p.isDowned) {
        count++;
      }
    }
    const allies = this.waveMgr?.allies || [];
    for (let i = 0; i < allies.length; i++) {
      const a = allies[i];
      if (a && !a.dead && !a.destroyed && !a.isDying && !a.isDowned) {
        count++;
      }
    }
    return count;
  }

  _hasAnyLivingOrDownedHuman(excludePlayerId = null) {
    for (let i = 0; i < this.playersOrder.length; i++) {
      const p = this.playersOrder[i];
      if (excludePlayerId && p.id === excludePlayerId) continue;
      if (!p.isSpectating && !p.isDying && !p.dead && !p.destroyed) {
        return true;
      }
    }
    return false;
  }

  handlePlayerZeroHp(player) {
    if (this.isGameOver || player.isDowned || player.isSpectating || player.isDying) return;
    const otherStandingFriendlies = this.getStandingFriendliesCount(player.id);
    if (otherStandingFriendlies > 0) {
      player.isDowned = true;
      player.downedTimer = CONFIG.ALLIES.bleedoutDuration || 15.0;
      player.reviveProgress = 0;
      player.isBeingRevived = false;
      player.cloakAlpha = 1.0;
      player.weaponSys.projectiles = [];
      player.weaponSys.drones = [];
      player.weaponSys.activeDroneCount = 0;
      this.waveMgr.spawnShatterParticles(player.x, player.y, player.fillColor, 12);
      if (this.waveMgr.allies?.length > 0) {
        AllyCommunicationSystem.onUnitDowned(player, this.waveMgr.allies, true);
      }
      this._pendingEvents.push({
        kind: 'toast',
        targetId: player.id,
        text: `DOWNED! WAIT FOR TEAMMATE OR ALLY TO REVIVE YOU (${Math.ceil(player.downedTimer)}s)`
      });
      this._pendingEvents.push({
        kind: 'toast',
        targetId: null,
        excludeId: player.id,
        text: `${player.name.toUpperCase()} IS DOWN!`
      });
    } else {
      this._eliminatePlayer(player, true);
    }
  }

  _eliminatePlayer(player, forceCheckWipe = true) {
    if (!player || player.isDying || player.isSpectating) return;
    player.hp = 0;
    player.isDowned = false;
    player.isBeingRevived = false;
    player.reviveProgress = 0;
    player.isDying = true;
    player.deathTimer = 0;
    player.deathDuration = 0.36;
    player.deathScale = 1.0;
    player.deathAlpha = 1.0;
    player.weaponSys.projectiles = [];
    player.weaponSys.drones = [];
    player.weaponSys.activeDroneCount = 0;
    this.waveMgr.spawnShatterParticles(player.x, player.y, player.fillColor, 18);

    const anotherActiveHumanExists = this._hasAnyLivingOrDownedHuman(player.id);
    const standingFriendlies = this.getStandingFriendliesCount(player.id);
    player._pendingElimination = {
      forceCheckWipe: Boolean(forceCheckWipe),
      anotherActiveHumanExists,
      standingFriendlies
    };
  }

  _finishPlayerElimination(player) {
    if (!player) return;
    const info = player._pendingElimination || {
      forceCheckWipe: true,
      anotherActiveHumanExists: this._hasAnyLivingOrDownedHuman(player.id),
      standingFriendlies: this.getStandingFriendliesCount(player.id)
    };
    player._pendingElimination = null;
    player.isDying = false;
    player.deathTimer = player.deathDuration;
    player.deathScale = 1.0;
    player.deathAlpha = 1.0;
    player.isSpectating = true;
    player.spectateReason = 'dead';
    player.deathWave = this.waveMgr.waveNumber || 1;
    player.respawnAtWave = player.deathWave + 2;

    const anotherActiveHumanExists = this._hasAnyLivingOrDownedHuman(player.id);
    const standingFriendlies = this.getStandingFriendliesCount(player.id);

    if (anotherActiveHumanExists && standingFriendlies > 0) {
      this._pendingEvents.push({
        kind: 'toast',
        targetId: player.id,
        text: `ELIMINATED — SPECTATING UNTIL WAVE ${player.respawnAtWave}`
      });
      this._pendingEvents.push({
        kind: 'toast',
        targetId: null,
        text: `${player.name.toUpperCase()} ELIMINATED (RESPAWNS WAVE ${player.respawnAtWave})`
      });
    } else if (info.forceCheckWipe) {
      this.triggerSquadWipe();
    }
  }

  _checkSquadWipeAfterStateChange() {
    if (this.isGameOver) return;
    if (this.playersOrder.length === 0) return;

    const fightingHumans = this.playersOrder.filter(p => !p.isSpectating && !p.isDying && !p.dead && !p.destroyed);
    if (fightingHumans.length === 0) {
      const anyMidwaveOnly = this.playersOrder.every(p => p.isSpectating && p.spectateReason === 'midwave');
      if (anyMidwaveOnly && this.waveMgr.isBreak) {
        this._handleWaveBreakDeployments(this.waveMgr.waveNumber);
        return;
      }
      this.triggerSquadWipe();
      return;
    }

    const standingHumans = this.getStandingHumans();
    const standingAllies = this.getStandingAllies();
    if (standingHumans.length === 0 && standingAllies.length === 0) {
      this.triggerSquadWipe();
    }
  }

  _buildGameOverSummary({ isVictory = false, finalWaveOverride = null } = {}) {
    const finalScore = Math.max(0, Math.floor(this.waveMgr.score || 0));
    const finalWaveCap = this.waveMgr.storyFinalWave || 90;
    const finalWave = finalWaveOverride ?? (this.waveMgr.waveNumber || 1);
    return {
      finalScore,
      finalWave,
      finalWaveCap,
      isVictory: Boolean(isVictory),
      gameMode: this.gameMode,
      players: this.playersOrder.map(p => {
        const commanderLvl = p.profile.crewLevels?.commander || 0;
        const commanderBonus = (CONFIG.CREW && CONFIG.CREW.commanderBonus !== undefined) ? CONFIG.CREW.commanderBonus : 0.10;
        const coinMultiplier = 1.0 + commanderLvl * commanderBonus;
        const ratio = (CONFIG.META && CONFIG.META.scoreToCoinRatio !== undefined) ? CONFIG.META.scoreToCoinRatio : 0.10;
        const coinsEarned = Math.max(0, Math.floor((finalScore * ratio) * coinMultiplier));
        return {
          id: p.id,
          name: p.name,
          level: p.level,
          chassis: p.activeChassis,
          kills: p.kills,
          coinsEarned
        };
      })
    };
  }

  triggerStoryVictory(clearedWave = null) {
    if (this.isGameOver) return;
    this.isGameOver = true;

    for (let i = 0; i < this.playersOrder.length; i++) {
      const p = this.playersOrder[i];
      p.vx = 0;
      p.vy = 0;
      p.weaponSys.projectiles = [];
      p.weaponSys.drones = [];
      p.weaponSys.activeDroneCount = 0;
    }

    const summary = this._buildGameOverSummary({
      isVictory: true,
      finalWaveOverride: clearedWave || this.waveMgr.storyFinalWave || 90
    });

    if (this.onGameOver) {
      this.onGameOver(summary);
    }
  }

  triggerSquadWipe() {
    if (this.isGameOver) return;
    this.isGameOver = true;

    for (let i = 0; i < this.playersOrder.length; i++) {
      const p = this.playersOrder[i];
      if (!p.isSpectating) {
        p.hp = 0;
        p.isDowned = false;
        p.isSpectating = true;
        p.spectateReason = 'dead';
        p.weaponSys.projectiles = [];
        p.weaponSys.drones = [];
        p.weaponSys.activeDroneCount = 0;
        this.waveMgr.spawnShatterParticles(p.x, p.y, p.fillColor, 18);
      }
    }

    if (this.waveMgr.allies) {
      for (let i = 0; i < this.waveMgr.allies.length; i++) {
        const a = this.waveMgr.allies[i];
        if (a && !a.dead && !a.destroyed && !a.isDying) {
          a.killPermanently(this.waveMgr);
        }
      }
    }

    const summary = this._buildGameOverSummary({ isVictory: false });

    if (this.onGameOver) {
      this.onGameOver(summary);
    }
  }

  awardSharedXP(killerPlayerId, baseXp) {
    if (!Number.isFinite(baseXp) || baseXp <= 0) return;
    this.waveMgr.score += baseXp;

    const recipients = [];
    for (let i = 0; i < this.playersOrder.length; i++) {
      const p = this.playersOrder[i];
      if (!p.isSpectating && !p.isDying && !p.dead && !p.destroyed) {
        recipients.push(p);
      }
    }
    if (recipients.length === 0) return;

    const teammateShareRatio = 0.35;
    const allyKillShareRatio = 0.50;

    if (killerPlayerId) {
      for (let i = 0; i < recipients.length; i++) {
        const p = recipients[i];
        if (p.id === killerPlayerId) {
          this._grantXPToPlayer(p, baseXp, false);
        } else {
          const share = Math.max(baseXp >= 2 ? 1 : 0, Math.round(baseXp * teammateShareRatio));
          if (share > 0) this._grantXPToPlayer(p, share, false);
        }
      }
    } else {
      const allyShare = Math.max(baseXp >= 2 ? 1 : 0, Math.round(baseXp * allyKillShareRatio));
      if (allyShare > 0) {
        for (let i = 0; i < recipients.length; i++) {
          this._grantXPToPlayer(recipients[i], allyShare, false);
        }
      }
    }
  }

  _grantXPToPlayer(player, amount, isDirect = false) {
    if (!player || player.level >= CONFIG.PLAYER.maxLevel) return;
    const commanderLvl = player.profile.crewLevels?.commander || 0;
    const xpBonus = isDirect ? 1.0 : (1.0 + commanderLvl * (CONFIG.CREW.commanderBonus || 0.10));

    player.xp += Math.round(amount * xpBonus);
    let leveledUp = false;

    while (player.xp >= player.xpToNext && player.level < CONFIG.PLAYER.maxLevel) {
      player.xp -= player.xpToNext;
      const oldPoints = getSkillPointsEarnedUpToLevel(player.level);
      player.level++;
      const newPoints = getSkillPointsEarnedUpToLevel(player.level);
      const maxTotalPoints = CONFIG.PLAYER.skillPointSchedule?.maxPoints ?? 45;
      const spent = Object.values(player.stats).reduce((sum, v) => sum + (Number(v) || 0), 0);
      const earned = Math.max(0, newPoints - oldPoints);
      player.statPoints = Math.max(0, Math.min(maxTotalPoints - spent, player.statPoints + earned));
      player.xpToNext = getXPRequiredForLevel(player.level);
      leveledUp = true;
    }

    if (leveledUp) {
      player.syncModifiers();
      this._syncAlliesProgression();
    }
  }

  _syncAlliesProgression() {
    let maxHumanLvl = 1;
    let anchorChassis = 'basic';
    for (let i = 0; i < this.playersOrder.length; i++) {
      const p = this.playersOrder[i];
      if (p.level > maxHumanLvl) maxHumanLvl = p.level;
      if (p.isHost) anchorChassis = p.activeChassis;
    }
    if (!this.allowAI || !this.waveMgr.allies || this.waveMgr.allies.length === 0) {
      return maxHumanLvl;
    }
    const unlocked = this.hostProfile.unlockedChassis || ['basic'];
    const crew = this.hostProfile.crewLevels || {};
    for (let i = 0; i < this.waveMgr.allies.length; i++) {
      const a = this.waveMgr.allies[i];
      if (!a || a.dead || a.destroyed) continue;
      const desiredLvl = Math.max(maxHumanLvl, a.adminMinLevel || 1);
      if (a.level !== desiredLvl || (this.allyGodMode && !a.godMode)) {
        a.syncLevelAndProgression(desiredLvl, unlocked, crew, Boolean(this.allyGodMode || a.godMode), anchorChassis, this.waveMgr.allies, this.waveMgr.waveNumber);
      }
    }
    return maxHumanLvl;
  }

  handlePlayerInput(playerId, rawInput = {}) {
    const p = this.players.get(playerId);
    if (!p || !rawInput || typeof rawInput !== 'object') return;
    const clampAxis = (v) => {
      const n = Number(v);
      return Number.isFinite(n) ? Math.max(-1, Math.min(1, n)) : 0;
    };
    const clampCoord = (v, fallback = 0) => {
      const n = Number(v);
      return Number.isFinite(n) ? Math.max(-100000, Math.min(100000, n)) : fallback;
    };

    p.input.moveX = clampAxis(rawInput.moveX);
    p.input.moveY = clampAxis(rawInput.moveY);
    const mag = Math.hypot(p.input.moveX, p.input.moveY);
    if (mag > 1) {
      p.input.moveX /= mag;
      p.input.moveY /= mag;
    }
    p.input.aimWorldX = clampCoord(rawInput.aimWorldX, p.x + 160);
    p.input.aimWorldY = clampCoord(rawInput.aimWorldY, p.y);
    const prevRightDown = p.input.isRightDown;
    p.input.isDown = Boolean(rawInput.isDown);
    p.input.isRightDown = Boolean(rawInput.isRightDown);
    if (!prevRightDown && p.input.isRightDown) {
      p.input.detonatePressedLatch = true;
    }
    p.input.spaceDown = Boolean(rawInput.spaceDown);
    p.input.shiftDown = Boolean(rawInput.shiftDown);
    p.input.dashDown = Boolean(rawInput.dashDown);
    if (rawInput.dashPressed) {
      p.input.dashPressedLatch = true;
    }
    p.input.autoFire = Boolean(rawInput.autoFire);
    p.input.autoSpin = Boolean(rawInput.autoSpin);
    p.input.overrideAuto = Boolean(rawInput.overrideAuto);
    p.input.isMobile = Boolean(rawInput.isMobile);
    p.input.mobileAimHasAimed = Boolean(rawInput.mobileAimHasAimed);
    p.input.mobileAimAngle = Number.isFinite(Number(rawInput.mobileAimAngle)) ? Number(rawInput.mobileAimAngle) : 0;
    p.input.mobileAimMag = clampAxis(rawInput.mobileAimMag);
    const seq = Number(rawInput.seq);
    if (Number.isFinite(seq) && seq > p.receivedInputSeq) {
      p.receivedInputSeq = Math.floor(seq);
    }
  }

  handleUpgradeStat(playerId, statKey) {
    const p = this.players.get(playerId);
    if (!p || this.isGameOver || p.isSpectating || p.isDying || p.dead) return false;
    if (typeof statKey !== 'string' || !(statKey in p.stats)) return false;

    const smasherCfg = CONFIG.PLAYER.smasherRules;
    const chassisCfg = CONFIG.CHASSIS[p.activeChassis] || {};
    const statRules = chassisCfg.statRules || null;
    const blockBullets = statRules ? Boolean(statRules.blockBulletStats) : (p.activeChassis === 'smasher');
    if (blockBullets && smasherCfg.blockedStats.includes(statKey)) return false;

    const maxStatCap = statRules?.maxStatLevel
      ? statRules.maxStatLevel
      : ((p.activeChassis === 'smasher' && smasherCfg.allowedStats.includes(statKey))
          ? smasherCfg.maxStatLevel
          : CONFIG.PLAYER.maxStatLevel);

    if (p.statPoints > 0 && p.stats[statKey] < maxStatCap) {
      p.statPoints--;
      p.stats[statKey]++;
      p.syncModifiers();
      return true;
    }
    return false;
  }

  handleSelectEvolution(playerId, chassisKey) {
    const p = this.players.get(playerId);
    if (!p || this.isGameOver || p.isSpectating || p.isDying || p.dead) return false;
    if (typeof chassisKey !== 'string' || !CONFIG.CHASSIS?.[chassisKey]) return false;

    const available = getAvailableEvolutions(p.level, p.activeChassis, p.profile.unlockedChassis);
    if (!available.includes(chassisKey)) return false;

    const chosenReq = CONFIG.CHASSIS[chassisKey]?.reqLevel || 0;
    p.lastEvolvedMilestone = getCurrentMilestone(chosenReq) || getCurrentMilestone(p.level);
    p.ignoredMilestone = 0;
    p.activeChassis = chassisKey;

    const chassisCfg = CONFIG.CHASSIS[chassisKey] || {};
    const smasherCfg = CONFIG.PLAYER.smasherRules;
    const blockBullets = chassisCfg.statRules ? Boolean(chassisCfg.statRules.blockBulletStats) : (chassisKey === 'smasher');
    if (blockBullets) {
      let refunded = 0;
      smasherCfg.blockedStats.forEach(k => {
        if (p.stats[k] > 0) {
          refunded += p.stats[k];
          p.stats[k] = 0;
        }
      });
      if (refunded > 0) p.statPoints += refunded;
    }

    p.weaponSys.loadChassisConfig(chassisKey);
    p.sonarTimer = 0;
    p.syncModifiers();
    return true;
  }

  handleIgnoreEvolution(playerId) {
    const p = this.players.get(playerId);
    if (!p || this.isGameOver) return false;
    p.ignoredMilestone = getCurrentMilestone(p.level);
    return true;
  }

  handleCycleStance(playerId) {
    const p = this.players.get(playerId);
    if (!p || this.isGameOver || !this.allowAI || !this.waveMgr.allies || this.waveMgr.allies.length === 0) return false;
    const order = ['AUTO', 'FOLLOW', 'AGGRESSIVE', 'FARM'];
    const idx = order.indexOf(this.squadStance);
    this.squadStance = order[(idx + 1) % order.length];
    AllyCommunicationSystem.onStanceChanged(this.squadStance, this.waveMgr.allies, p);
    this._pendingEvents.push({
      kind: 'toast',
      targetId: null,
      text: `SQUAD ORDER: ${this.squadStance} (${p.name.toUpperCase()})`
    });
    return true;
  }

  handleSetAllyEvolution(playerId, allyId, chassisKey) {
    const p = this.players.get(playerId);
    if (!p || this.isGameOver || !this.allowAI || !this.waveMgr.allies || this.waveMgr.allies.length === 0) return false;

    const unlocked = this.hostProfile?.unlockedChassis || ['basic'];
    const crew = this.hostProfile?.crewLevels || {};
    const anchorChassis = this._getAnchorChassis();
    const targetKey = (chassisKey === null || chassisKey === '' || chassisKey === 'random')
      ? null
      : String(chassisKey);

    if (targetKey !== null && !CONFIG.CHASSIS?.[targetKey]) {
      return false;
    }

    const allies = this.waveMgr.allies;
    const targets = (allyId === 'all')
      ? allies.filter(Boolean)
      : allies.filter(a => a && (String(a.unitId) === String(allyId) || String(a.id) === String(allyId)));
    if (targets.length === 0) return false;

    let anyApplied = false;
    let lastReason = null;
    for (let i = 0; i < targets.length; i++) {
      const ally = targets[i];
      const res = ally.setOrderedEvolution(
        targetKey,
        unlocked,
        crew,
        Boolean(this.allyGodMode || ally.godMode),
        anchorChassis,
        allies,
        this.waveMgr.waveNumber
      );
      if (res.ok) anyApplied = true;
      else lastReason = res.reason;
    }

    if (!anyApplied) {
      const errText = lastReason === 'locked'
        ? 'TANK LOCKED IN HOST ARMORY'
        : (lastReason === 'unreachable' ? 'UNREACHABLE FROM CURRENT CHASSIS' : 'INVALID EVOLUTION ORDER');
      this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: errText });
      return false;
    }

    const targetLabel = targetKey ? (CONFIG.CHASSIS[targetKey]?.name || targetKey).toUpperCase() : 'RANDOM';
    const whoLabel = targets.length === 1 ? String(targets[0].name || 'ALLY').toUpperCase() : 'SQUAD';
    this._pendingEvents.push({
      kind: 'toast',
      targetId: null,
      text: `${whoLabel} EVOLUTION FOCUS: ${targetLabel}`
    });
    return true;
  }

  handleSelfDestruct(playerId) {
    const p = this.players.get(playerId);
    if (!p || this.isGameOver || p.isSpectating || p.isDying || p.dead) return false;
    this._pendingEvents.push({
      kind: 'toast',
      targetId: null,
      text: `${p.name.toUpperCase()} SELF-DESTRUCTED`
    });
    this._eliminatePlayer(p, true);
    return true;
  }

  handlePlayerChat(playerId, rawText) {
    const p = this.players.get(playerId);
    if (!p || this.isGameOver) return false;
    if (typeof rawText !== 'string') return false;

    const cleaned = rawText
      .replace(/[\r\n\t]+/g, ' ')
      .replace(/[\u0000-\u001F\u007F]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 85);

    if (!cleaned) return false;

    const now = Date.now();
    if (now - (p.lastChatAt || 0) < 350) return false;
    p.lastChatAt = now;

    const senderColor = typeof p.fillColor === 'string'
      ? p.fillColor
      : (p.fillColor && Array.isArray(p.fillColor.colors) && p.fillColor.colors[0]) || '#38bdf8';
    const isSpectating = Boolean(p.isSpectating || p.dead || p.destroyed);

    this._pendingEvents.push({
      kind: 'chat',
      targetId: null,
      senderId: p.id,
      name: p.name || 'Player',
      color: senderColor,
      isHost: Boolean(p.isHost),
      isSpectating,
      text: cleaned,
      ts: now
    });

    if (isSpectating) {
      return true;
    }

    const duration = Math.min(6.0, Math.max(3.2, 2.6 + cleaned.length * 0.055));
    p.chatText = cleaned;
    p.chatDuration = duration;
    p.chatTimer = duration;
    return true;
  }

  _recomputePlayerStatPoints(p) {
    if (!p) return 0;
    const maxTotalPoints = CONFIG.PLAYER.skillPointSchedule?.maxPoints ?? 45;
    const totalEarned = getSkillPointsEarnedUpToLevel(p.level);
    const spent = Object.values(p.stats || {}).reduce((sum, v) => sum + (Number(v) || 0), 0);
    p.statPoints = Math.max(0, Math.min(maxTotalPoints, totalEarned) - spent);
    return p.statPoints;
  }

  _getChassisStatMeta(chassisKey) {
    const smasherCfg = CONFIG.PLAYER.smasherRules;
    const chassisCfg = CONFIG.CHASSIS[chassisKey] || {};
    const statRules = chassisCfg.statRules || null;
    const blockBullets = statRules ? Boolean(statRules.blockBulletStats) : (chassisKey === 'smasher');
    const maxCap = statRules?.maxStatLevel
      ? statRules.maxStatLevel
      : ((chassisKey === 'smasher') ? smasherCfg.maxStatLevel : CONFIG.PLAYER.maxStatLevel);
    return {
      blockBullets,
      maxCap,
      blockedStats: smasherCfg.blockedStats || []
    };
  }

  _resolveAdminPlayerTargets(requesterId, targetId) {
    const requester = this.players.get(requesterId);
    if (!targetId || targetId === 'self' || targetId === 'player:self') {
      return requester ? [requester] : [];
    }
    if (targetId === 'all' || targetId === 'player:all') {
      return this.playersOrder.filter(Boolean);
    }
    const raw = String(targetId);
    const cleanId = raw.startsWith('player:') ? raw.slice(7) : raw;
    const match = this.playersOrder.find(pl => pl && String(pl.id) === cleanId);
    return match ? [match] : [];
  }

  _resolveAdminTeammateTargets(requesterId, targetId) {
    const allies = Array.isArray(this.waveMgr.allies) ? this.waveMgr.allies.filter(Boolean) : [];
    const humanTeammates = this.playersOrder.filter(pl => pl && String(pl.id) !== String(requesterId));
    if (!targetId || targetId === 'all') {
      return { humans: humanTeammates.slice(), allies: allies.slice() };
    }
    const raw = String(targetId);
    if (raw.startsWith('player:')) {
      const cleanId = raw.slice(7);
      const match = this.playersOrder.find(pl => pl && String(pl.id) === cleanId);
      return { humans: match ? [match] : [], allies: [] };
    }
    const cleanAllyId = raw.startsWith('ally:') ? raw.slice(5) : raw;
    const allyMatch = allies.find(a => String(a.unitId) === cleanAllyId || String(a.id) === cleanAllyId);
    if (allyMatch) {
      return { humans: [], allies: [allyMatch] };
    }
    const humanMatch = this.playersOrder.find(pl => pl && String(pl.id) === raw);
    if (humanMatch) {
      return { humans: [humanMatch], allies: [] };
    }
    return { humans: [], allies: [] };
  }

  _emitAdminToast(requesterId, targets, singleText, batchText) {
    if (!Array.isArray(targets) || targets.length === 0) return;
    if (targets.length === 1) {
      const target = targets[0];
      if (String(target.id) === String(requesterId)) {
        this._pendingEvents.push({ kind: 'toast', targetId: requesterId, text: singleText });
      } else {
        const targetName = String(target.name || 'PLAYER').toUpperCase();
        this._pendingEvents.push({ kind: 'toast', targetId: requesterId, text: singleText.replace(/^ADMIN:\s*/, `ADMIN (${targetName}): `) });
        this._pendingEvents.push({ kind: 'toast', targetId: target.id, text: singleText });
      }
      return;
    }
    this._pendingEvents.push({ kind: 'toast', targetId: null, text: batchText || singleText });
  }

  _applyAdminLevelsToHuman(target, levelsToAdd) {
    const startLevel = target.level || 1;
    if (startLevel >= CONFIG.PLAYER.maxLevel) return 0;
    const targetLevel = Math.min(CONFIG.PLAYER.maxLevel, startLevel + levelsToAdd);
    this.waveMgr.score = Math.max(this.waveMgr.score || 0, getTotalXPForLevel(targetLevel));
    target.level = targetLevel;
    target.xp = 0;
    target.xpToNext = getXPRequiredForLevel(targetLevel);
    this._recomputePlayerStatPoints(target);
    target.syncModifiers();
    return targetLevel - startLevel;
  }

  _applyAdminMaxLevelToHuman(target) {
    const maxLvl = CONFIG.PLAYER.maxLevel;
    const maxScore = getTotalXPForLevel(maxLvl);
    if ((this.waveMgr.score || 0) < maxScore) {
      this.waveMgr.score = maxScore;
    }
    target.level = maxLvl;
    target.xp = 0;
    target.xpToNext = getXPRequiredForLevel(maxLvl);
    this._recomputePlayerStatPoints(target);
    target.syncModifiers();
  }

  _applyAdminChassisToHuman(target, chassisKey, statKeys) {
    target.activeChassis = chassisKey;
    const chosenReq = CONFIG.CHASSIS[chassisKey]?.reqLevel || 0;
    target.lastEvolvedMilestone = getCurrentMilestone(chosenReq) || 0;
    target.ignoredMilestone = 0;
    target.cloakAlpha = 1.0;
    target.isRechargingEnergy = false;
    target.isRechargingSecondaryEnergy = false;
    const meta = this._getChassisStatMeta(chassisKey);
    if (meta.blockBullets) {
      meta.blockedStats.forEach(k => {
        if (target.stats[k] > 0) target.stats[k] = 0;
      });
    }
    statKeys.forEach(k => {
      if ((target.stats[k] || 0) > meta.maxCap) {
        target.stats[k] = meta.maxCap;
      }
    });
    this._recomputePlayerStatPoints(target);
    target.weaponSys.loadChassisConfig(chassisKey);
    target.sonarTimer = 0;
    target.syncModifiers();
  }

  _applyAdminReviveToHuman(target) {
    const wasDownedOrDying = Boolean(target.isDowned || target.isDying || target.isSpectating);
    if (target.isSpectating) {
      this._deployPlayerIntoArena(target, 1.0, CONFIG.ALLIES?.iFrameAfterRevive || 2.0);
    } else {
      target.isDying = false;
      target.deathTimer = 0;
      target.deathScale = 1.0;
      target.deathAlpha = 1.0;
      target.isDowned = false;
      target.downedTimer = 0;
      target.reviveProgress = 0;
      target.isBeingRevived = false;
      target.syncModifiers();
      if (wasDownedOrDying) {
        target.iFrameTimer = CONFIG.ALLIES?.iFrameAfterRevive || 2.0;
      }
    }
    target.hp = target.godMode ? Infinity : target.maxHp;
    target.timeSinceLastDamage = CONFIG.PLAYER.regenDelay || 30.0;
    this.waveMgr.spawnShatterParticles(target.x, target.y, '#34d399', wasDownedOrDying ? 16 : 10);
    if (wasDownedOrDying && this.waveMgr.allies?.length > 0) {
      AllyCommunicationSystem.onUnitRevived(target, this.waveMgr.allies, true);
    }
    return wasDownedOrDying;
  }

  _applyAdminStatStepToHuman(target, statKey, statKeys, maxTotalPoints, delta, value) {
    const meta = this._getChassisStatMeta(target.activeChassis || 'basic');
    if (meta.blockBullets && meta.blockedStats.includes(statKey)) {
      target.stats[statKey] = 0;
      this._recomputePlayerStatPoints(target);
      target.syncModifiers();
      return;
    }
    const curVal = target.stats[statKey] || 0;
    const rawTarget = Number.isFinite(Number(delta))
      ? curVal + Math.round(Number(delta))
      : Math.round(Number(value) || 0);
    const otherSpent = statKeys.reduce(
      (sum, k) => sum + (k === statKey ? 0 : (target.stats[k] || 0)),
      0
    );
    const maxAllowed = Math.max(0, Math.min(meta.maxCap, maxTotalPoints - otherSpent));
    target.stats[statKey] = Math.max(0, Math.min(maxAllowed, rawTarget));
    this._recomputePlayerStatPoints(target);
    target.syncModifiers();
  }

  _applyAdminAllStatsToHuman(target, mode, statKeys, maxTotalPoints) {
    const meta = this._getChassisStatMeta(target.activeChassis || 'basic');
    statKeys.forEach((statKey) => {
      if (meta.blockBullets && meta.blockedStats.includes(statKey)) {
        target.stats[statKey] = 0;
      } else if (mode === 'zero') {
        target.stats[statKey] = 0;
      }
    });

    if (mode !== 'zero') {
      let currentSpent = statKeys.reduce((sum, k) => sum + (target.stats[k] || 0), 0);
      if (currentSpent > maxTotalPoints) {
        for (const k of statKeys) {
          if (currentSpent <= maxTotalPoints) break;
          const cur = target.stats[k] || 0;
          const trim = Math.min(cur, currentSpent - maxTotalPoints);
          target.stats[k] = cur - trim;
          currentSpent -= trim;
        }
      }

      let remaining = Math.max(0, maxTotalPoints - currentSpent);
      const role = inferChassisRole(target.activeChassis || 'basic');
      const { map: targetMap, priority } = getDesiredStatMapForRole(role);

      let safety = 0;
      while (remaining > 0 && safety < 120) {
        safety++;
        let invested = false;
        for (const statKey of priority) {
          if (remaining <= 0) break;
          if (meta.blockBullets && meta.blockedStats.includes(statKey)) continue;
          const desired = Math.min(meta.maxCap, targetMap[statKey] || 0);
          if ((target.stats[statKey] || 0) < desired) {
            target.stats[statKey] = (target.stats[statKey] || 0) + 1;
            remaining--;
            invested = true;
          }
        }
        if (!invested) break;
      }

      const fallbackOrder = meta.blockBullets
        ? ['bodyDamage', 'maxHp', 'moveSpeed', 'regenRate']
        : ['maxHp', 'bodyDamage', 'reloadSpeed', 'moveSpeed', 'shellPenetration', 'shellDamage', 'shellSpeed', 'regenRate'];

      while (remaining > 0) {
        let invested = false;
        for (const statKey of fallbackOrder) {
          if (remaining <= 0) break;
          if (meta.blockBullets && meta.blockedStats.includes(statKey)) continue;
          if ((target.stats[statKey] || 0) < meta.maxCap) {
            target.stats[statKey] = (target.stats[statKey] || 0) + 1;
            remaining--;
            invested = true;
          }
        }
        if (!invested) break;
      }
    }

    this._recomputePlayerStatPoints(target);
    target.syncModifiers();
  }

  _applyAdminGodModeToHuman(target, enabled) {
    target.godMode = Boolean(enabled);
    if (target.godMode) {
      if (target.isSpectating) {
        this._deployPlayerIntoArena(target, 1.0, 2.0);
      }
      target.isDowned = false;
      target.downedTimer = 0;
      target.reviveProgress = 0;
      target.isBeingRevived = false;
      target.isDying = false;
      target.maxHp = Infinity;
      target.hp = Infinity;
    } else {
      target.maxHp = 0;
      target.syncModifiers();
      target.hp = target.maxHp;
    }
  }

  _getMaxHumanLevel() {
    let maxLvl = 1;
    for (let i = 0; i < this.playersOrder.length; i++) {
      if ((this.playersOrder[i].level || 1) > maxLvl) {
        maxLvl = this.playersOrder[i].level || 1;
      }
    }
    return maxLvl;
  }

  _getAnchorChassis() {
    const host = this.playersOrder.find(x => x.isHost) || this.playersOrder[0];
    return host?.activeChassis || 'basic';
  }

  handleSkipOverwatch(playerId) {
    const p = this.players.get(playerId);
    if (!p || !p.isHost) return false;
    if (!this.waveMgr.isPreWaveBriefing) return false;
    return this.waveMgr.completePreWaveBriefing(true);
  }

  handleCompleteBriefing(playerId) {
    const p = this.players.get(playerId);
    if (!p || !p.isHost) return false;
    if (!this.waveMgr.isPreWaveBriefing) return false;
    return this.waveMgr.completePreWaveBriefing(false);
  }

  handleCompleteBossIntro(playerId, profile = null) {
    const p = this.players.get(playerId);
    if (!p || !p.isHost) return false;
    const intro = this.waveMgr.aresIntroState;
    if (!intro) return false;
    if (profile && intro.profile && String(profile) !== String(intro.profile)) return false;
    this.waveMgr.completeAresEntrance(false);
    return true;
  }

  handleAdminAction(playerId, msg = {}) {
    const p = this.players.get(playerId);
    if (!p || !msg || typeof msg !== 'object') return false;

    const action = msg.action;
    if (typeof action !== 'string') return false;

    const maxTotalPoints = CONFIG.PLAYER.skillPointSchedule?.maxPoints ?? 45;
    const statDefs = CONFIG.PLAYER.statDefinitions || [];
    const statKeys = statDefs.map(d => d.key);
    const unlocked = this.hostProfile?.unlockedChassis || ['basic'];
    const crew = this.hostProfile?.crewLevels || {};
    const spawnAnchor = !p.isSpectating
      ? p
      : (this.getStandingHumans()[0] || this.playersOrder[0] || { x: 0, y: 0, radius: 25 });

    switch (action) {
      case 'grant_levels': {
        const targets = this._resolveAdminPlayerTargets(playerId, msg.targetId);
        if (targets.length === 0) {
          this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: 'ADMIN: SELECTED PLAYER NOT FOUND' });
          return true;
        }
        const levelsToAdd = Math.max(1, Math.min(CONFIG.PLAYER.maxLevel, Math.floor(Number(msg.levelsToAdd) || 10)));
        if (targets.length === 1 && (targets[0].level || 1) >= CONFIG.PLAYER.maxLevel) {
          this._emitAdminToast(playerId, targets, `ADMIN: ALREADY AT MAX LEVEL ${CONFIG.PLAYER.maxLevel}`);
          return true;
        }
        let maxGained = 0;
        targets.forEach((target) => {
          const gained = this._applyAdminLevelsToHuman(target, levelsToAdd);
          if (gained > maxGained) maxGained = gained;
        });
        this._syncAlliesProgression();
        if (targets.length === 1) {
          const lvl = targets[0].level;
          this._emitAdminToast(playerId, targets, `ADMIN: +${maxGained} LEVELS GRANTED (NOW LVL ${lvl})`);
        } else {
          this._emitAdminToast(playerId, targets, '', `ADMIN: +${levelsToAdd} LEVELS GRANTED TO ALL PLAYERS`);
        }
        return true;
      }

      case 'grant_max_level': {
        const targets = this._resolveAdminPlayerTargets(playerId, msg.targetId);
        if (targets.length === 0) {
          this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: 'ADMIN: SELECTED PLAYER NOT FOUND' });
          return true;
        }
        const maxLvl = CONFIG.PLAYER.maxLevel;
        targets.forEach((target) => {
          this._applyAdminMaxLevelToHuman(target);
        });
        this._syncAlliesProgression();
        if (targets.length === 1) {
          this._emitAdminToast(playerId, targets, `ADMIN: MAX LEVEL ${maxLvl} GRANTED (${targets[0].statPoints} SKILL PTS)`);
        } else {
          this._emitAdminToast(playerId, targets, '', `ADMIN: MAX LEVEL ${maxLvl} GRANTED TO ALL PLAYERS`);
        }
        return true;
      }

      case 'set_chassis': {
        const chassisKey = typeof msg.chassisKey === 'string' ? msg.chassisKey : '';
        if (!chassisKey || !CONFIG.CHASSIS?.[chassisKey]) return false;
        const targets = this._resolveAdminPlayerTargets(playerId, msg.targetId);
        if (targets.length === 0) {
          this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: 'ADMIN: SELECTED PLAYER NOT FOUND' });
          return true;
        }
        targets.forEach((target) => {
          this._applyAdminChassisToHuman(target, chassisKey, statKeys);
        });
        const chassisName = (CONFIG.CHASSIS[chassisKey]?.name || chassisKey).toUpperCase();
        this._emitAdminToast(
          playerId,
          targets,
          `ADMIN: SWITCHED TO ${chassisName}`,
          `ADMIN: ALL PLAYERS SWITCHED TO ${chassisName}`
        );
        return true;
      }

      case 'revive_player': {
        if (this.isGameOver) return false;
        const targets = this._resolveAdminPlayerTargets(playerId, msg.targetId);
        if (targets.length === 0) {
          this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: 'ADMIN: SELECTED PLAYER NOT FOUND' });
          return true;
        }
        let anyRevived = false;
        targets.forEach((target) => {
          if (this._applyAdminReviveToHuman(target)) anyRevived = true;
        });
        this._emitAdminToast(
          playerId,
          targets,
          anyRevived ? 'ADMIN: PLAYER REVIVED & FULL HEALED' : 'ADMIN: PLAYER FULL HEALED',
          anyRevived ? 'ADMIN: ALL PLAYERS REVIVED & FULL HEALED' : 'ADMIN: ALL PLAYERS FULL HEALED'
        );
        return true;
      }

      case 'set_player_stat': {
        const statKey = typeof msg.statKey === 'string' ? msg.statKey : '';
        if (!statKeys.includes(statKey)) return false;
        const targets = this._resolveAdminPlayerTargets(playerId, msg.targetId);
        if (targets.length === 0) return false;
        targets.forEach((target) => {
          this._applyAdminStatStepToHuman(target, statKey, statKeys, maxTotalPoints, msg.delta, msg.value);
        });
        return true;
      }

      case 'set_all_player_stats': {
        const mode = msg.mode === 'zero' ? 'zero' : 'max';
        const targets = this._resolveAdminPlayerTargets(playerId, msg.targetId);
        if (targets.length === 0) {
          this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: 'ADMIN: SELECTED PLAYER NOT FOUND' });
          return true;
        }
        targets.forEach((target) => {
          this._applyAdminAllStatsToHuman(target, mode, statKeys, maxTotalPoints);
        });
        this._emitAdminToast(
          playerId,
          targets,
          mode === 'zero' ? 'ADMIN: PLAYER UPGRADES ZEROED' : `ADMIN: PLAYER UPGRADES FILLED TO ${maxTotalPoints} PTS`,
          mode === 'zero' ? 'ADMIN: ALL PLAYERS UPGRADES ZEROED' : `ADMIN: ALL PLAYERS UPGRADES FILLED TO ${maxTotalPoints} PTS`
        );
        return true;
      }

      case 'set_god_mode': {
        const enabled = Boolean(msg.enabled);
        const targets = this._resolveAdminPlayerTargets(playerId, msg.targetId);
        if (targets.length === 0) {
          this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: 'ADMIN: SELECTED PLAYER NOT FOUND' });
          return true;
        }
        targets.forEach((target) => {
          this._applyAdminGodModeToHuman(target, enabled);
        });
        this._emitAdminToast(
          playerId,
          targets,
          `ADMIN: GOD MODE ${enabled ? 'ENABLED' : 'DISABLED'}`,
          `ADMIN: GOD MODE ${enabled ? 'ENABLED' : 'DISABLED'} FOR ALL PLAYERS`
        );
        return true;
      }

      case 'ally_grant_levels': {
        const { humans, allies } = this._resolveAdminTeammateTargets(playerId, msg.targetId);
        const totalTargets = humans.length + allies.length;
        if (totalTargets === 0) {
          this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: 'ADMIN: NO ACTIVE TEAMMATES IN RUN' });
          return true;
        }
        const maxLvl = CONFIG.PLAYER.maxLevel;
        const levelsToAdd = Math.max(1, Math.min(maxLvl, Math.floor(Number(msg.levelsToAdd) || 10)));
        const singleTarget = totalTargets === 1 ? (humans[0] || allies[0]) : null;
        if (singleTarget && (singleTarget.level || 1) >= maxLvl) {
          const who = String(singleTarget.name || 'TEAMMATE').toUpperCase();
          this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: `ADMIN: ${who} ALREADY AT MAX LEVEL ${maxLvl}` });
          return true;
        }

        let singleGained = 0;
        let singleNewLvl = 1;
        humans.forEach((human) => {
          const gained = this._applyAdminLevelsToHuman(human, levelsToAdd);
          singleGained = gained;
          singleNewLvl = human.level;
          if (String(human.id) !== String(p.id)) {
            this._pendingEvents.push({
              kind: 'toast',
              targetId: human.id,
              text: `ADMIN: +${gained} LEVELS GRANTED (NOW LVL ${human.level})`
            });
          }
        });

        const anchorChassis = this._getAnchorChassis();
        allies.forEach((ally) => {
          const startLvl = ally.level || 1;
          const targetLvl = Math.min(maxLvl, startLvl + levelsToAdd);
          const nextLvl = ally.setAdminLevel(
            targetLvl,
            unlocked,
            crew,
            Boolean(this.allyGodMode || ally.godMode),
            anchorChassis,
            this.waveMgr.allies,
            this.waveMgr.waveNumber
          );
          singleGained = Math.max(0, nextLvl - startLvl);
          singleNewLvl = nextLvl;
        });

        if (humans.length > 0) {
          this._syncAlliesProgression();
        }

        if (totalTargets > 1) {
          this._pendingEvents.push({
            kind: 'toast',
            targetId: p.id,
            text: `ADMIN: +${levelsToAdd} LEVELS GRANTED TO ALL TEAMMATES`
          });
        } else {
          const who = String(singleTarget?.name || 'TEAMMATE').toUpperCase();
          this._pendingEvents.push({
            kind: 'toast',
            targetId: p.id,
            text: `ADMIN: ${who} +${singleGained} LEVELS (NOW LVL ${singleNewLvl})`
          });
        }
        return true;
      }

      case 'ally_grant_max_level': {
        const { humans, allies } = this._resolveAdminTeammateTargets(playerId, msg.targetId);
        const totalTargets = humans.length + allies.length;
        if (totalTargets === 0) {
          this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: 'ADMIN: NO ACTIVE TEAMMATES IN RUN' });
          return true;
        }
        const maxLvl = CONFIG.PLAYER.maxLevel;

        humans.forEach((human) => {
          this._applyAdminMaxLevelToHuman(human);
          if (String(human.id) !== String(p.id)) {
            this._pendingEvents.push({
              kind: 'toast',
              targetId: human.id,
              text: `ADMIN: MAX LEVEL ${maxLvl} GRANTED (${human.statPoints} SKILL PTS)`
            });
          }
        });

        const anchorChassis = this._getAnchorChassis();
        allies.forEach((ally) => {
          ally.setAdminLevel(
            maxLvl,
            unlocked,
            crew,
            Boolean(this.allyGodMode || ally.godMode),
            anchorChassis,
            this.waveMgr.allies,
            this.waveMgr.waveNumber
          );
        });

        if (humans.length > 0) {
          this._syncAlliesProgression();
        }

        const singleTarget = humans[0] || allies[0];
        const msgText = totalTargets > 1
          ? `ADMIN: MAX LEVEL ${maxLvl} GRANTED TO ALL TEAMMATES`
          : `ADMIN: ${String(singleTarget?.name || 'TEAMMATE').toUpperCase()} SET TO MAX LEVEL ${maxLvl}`;
        this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: msgText });
        return true;
      }

      case 'ally_set_chassis': {
        const chassisKey = typeof msg.chassisKey === 'string' ? msg.chassisKey : '';
        const { humans, allies } = this._resolveAdminTeammateTargets(playerId, msg.targetId);
        const totalTargets = humans.length + allies.length;
        if (totalTargets === 0) {
          this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: 'ADMIN: NO ACTIVE TEAMMATES IN RUN' });
          return true;
        }
        if (!CONFIG.CHASSIS?.[chassisKey]) return false;

        humans.forEach((human) => {
          this._applyAdminChassisToHuman(human, chassisKey, statKeys);
        });

        const anchorChassis = this._getAnchorChassis();
        allies.forEach((ally) => {
          ally.adminLockedChassis = chassisKey;
          if (!ally.dead && !ally.destroyed && !ally.isDying) {
            ally.setAdminChassis(
              chassisKey,
              unlocked,
              crew,
              Boolean(this.allyGodMode || ally.godMode),
              anchorChassis,
              this.waveMgr.allies,
              this.waveMgr.waveNumber
            );
          }
        });
        const chassisName = CONFIG.CHASSIS[chassisKey]?.name || chassisKey;
        const singleTarget = humans[0] || allies[0];
        const targetLabel = totalTargets > 1
          ? 'ALL TEAMMATES'
          : String(singleTarget?.name || 'TEAMMATE').toUpperCase();
        this._pendingEvents.push({
          kind: 'toast',
          targetId: p.id,
          text: `ADMIN: ${targetLabel} SWITCHED TO ${chassisName.toUpperCase()}`
        });
        humans.forEach((h) => {
          if (String(h.id) !== String(p.id)) {
            this._pendingEvents.push({
              kind: 'toast',
              targetId: h.id,
              text: `ADMIN: SWITCHED TO ${chassisName.toUpperCase()}`
            });
          }
        });
        return true;
      }

      case 'ally_randomize_chassis': {
        const { humans, allies } = this._resolveAdminTeammateTargets(playerId, msg.targetId);
        const totalTargets = humans.length + allies.length;
        if (totalTargets === 0) {
          this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: 'ADMIN: NO ACTIVE TEAMMATES IN RUN' });
          return true;
        }
        const chassisKeys = Object.keys(CONFIG.CHASSIS || {});
        if (chassisKeys.length === 0) return false;
        const anchorChassis = this._getAnchorChassis();
        let firstPickedKey = null;

        humans.forEach((human) => {
          const pool = chassisKeys.length > 1
            ? chassisKeys.filter(k => k !== human.activeChassis)
            : chassisKeys;
          const randomKey = pool[Math.floor(Math.random() * pool.length)] || chassisKeys[0];
          if (!firstPickedKey) firstPickedKey = randomKey;
          this._applyAdminChassisToHuman(human, randomKey, statKeys);
          if (String(human.id) !== String(p.id)) {
            const cName = (CONFIG.CHASSIS[randomKey]?.name || randomKey).toUpperCase();
            this._pendingEvents.push({
              kind: 'toast',
              targetId: human.id,
              text: `ADMIN: CHASSIS RANDOMIZED TO ${cName}`
            });
          }
        });

        allies.forEach((ally) => {
          const pool = chassisKeys.length > 1
            ? chassisKeys.filter(k => k !== ally.activeChassis)
            : chassisKeys;
          const randomKey = pool[Math.floor(Math.random() * pool.length)] || chassisKeys[0];
          if (!firstPickedKey) firstPickedKey = randomKey;
          if (ally.dead || ally.destroyed || ally.isDying) {
            ally.adminLockedChassis = randomKey;
          } else {
            ally.setAdminChassis(
              randomKey,
              unlocked,
              crew,
              Boolean(this.allyGodMode || ally.godMode),
              anchorChassis,
              this.waveMgr.allies,
              this.waveMgr.waveNumber
            );
          }
        });

        const singleTarget = humans[0] || allies[0];
        const msgText = totalTargets > 1
          ? 'ADMIN: RANDOMIZED CHASSIS FOR ALL TEAMMATES'
          : `ADMIN: ${String(singleTarget?.name || 'TEAMMATE').toUpperCase()} RANDOMIZED TO ${(CONFIG.CHASSIS[firstPickedKey]?.name || firstPickedKey).toUpperCase()}`;
        this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: msgText });
        return true;
      }

      case 'ally_revive': {
        const { humans, allies } = this._resolveAdminTeammateTargets(playerId, msg.targetId);
        const totalTargets = humans.length + allies.length;
        if (totalTargets === 0) {
          this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: 'ADMIN: NO ACTIVE TEAMMATES IN RUN' });
          return true;
        }
        if (!this.isGameOver) {
          humans.forEach((human) => {
            const wasDowned = this._applyAdminReviveToHuman(human);
            if (String(human.id) !== String(p.id)) {
              this._pendingEvents.push({
                kind: 'toast',
                targetId: human.id,
                text: wasDowned ? 'ADMIN: PLAYER REVIVED & FULL HEALED' : 'ADMIN: PLAYER FULL HEALED'
              });
            }
          });
        }

        const maxHumanLvl = this._getMaxHumanLevel();
        const anchorChassis = this._getAnchorChassis();
        allies.forEach((ally, idx) => {
          if (ally.dead || ally.destroyed || ally.isDying) {
            const angle = ((idx - (allies.length - 1) / 2) * 0.95) + Math.PI * 0.85;
            const ax = (spawnAnchor.x || 0) + Math.cos(angle) * 125;
            const ay = (spawnAnchor.y || 0) + Math.sin(angle) * 125;
            ally.godMode = Boolean(this.allyGodMode || ally.godMode);
            ally.respawn(
              ax,
              ay,
              this.waveMgr,
              unlocked,
              crew,
              maxHumanLvl,
              anchorChassis,
              this.waveMgr.allies
            );
            if (this.hostProfile?.fillColor) {
              ally.setColorTheme(this.hostProfile.fillColor, this.hostProfile.strokeColor);
            }
          } else if (ally.isDowned) {
            ally.revive(this.waveMgr, this.waveMgr.allies);
            ally.hp = ally.godMode ? Infinity : ally.maxHp;
          } else {
            ally.hp = ally.godMode ? Infinity : ally.maxHp;
            ally.isRetreatingToHeal = false;
          }
        });
        const singleTarget = humans[0] || allies[0];
        const label = totalTargets > 1
          ? 'ALL TEAMMATES REVIVED & HEALED'
          : `${String(singleTarget?.name || 'TEAMMATE').toUpperCase()} REVIVED & HEALED`;
        this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: `ADMIN: ${label}` });
        return true;
      }

      case 'ally_set_stat': {
        const statKey = typeof msg.statKey === 'string' ? msg.statKey : '';
        if (!statKeys.includes(statKey)) return false;
        const { humans, allies } = this._resolveAdminTeammateTargets(playerId, msg.targetId);
        if (humans.length + allies.length === 0) return false;
        humans.forEach((human) => {
          this._applyAdminStatStepToHuman(human, statKey, statKeys, maxTotalPoints, msg.delta, msg.value);
        });
        allies.forEach((ally) => {
          const cur = ally.stats?.[statKey] || 0;
          const nextVal = Number.isFinite(Number(msg.delta))
            ? cur + Math.round(Number(msg.delta))
            : Math.round(Number(msg.value) || 0);
          ally.setAdminStat(statKey, nextVal, crew, Boolean(this.allyGodMode || ally.godMode));
        });
        return true;
      }

      case 'ally_set_all_stats': {
        const mode = msg.mode === 'zero' ? 'zero' : 'max';
        const { humans, allies } = this._resolveAdminTeammateTargets(playerId, msg.targetId);
        const totalTargets = humans.length + allies.length;
        if (totalTargets === 0) {
          this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: 'ADMIN: NO ACTIVE TEAMMATES IN RUN' });
          return true;
        }
        humans.forEach((human) => {
          this._applyAdminAllStatsToHuman(human, mode, statKeys, maxTotalPoints);
          if (String(human.id) !== String(p.id)) {
            this._pendingEvents.push({
              kind: 'toast',
              targetId: human.id,
              text: mode === 'zero' ? 'ADMIN: PLAYER UPGRADES ZEROED' : `ADMIN: PLAYER UPGRADES FILLED TO ${maxTotalPoints} PTS`
            });
          }
        });
        allies.forEach((ally) => {
          ally.setAllAdminStats(mode, crew, Boolean(this.allyGodMode || ally.godMode));
        });
        const singleTarget = humans[0] || allies[0];
        const label = mode === 'zero'
          ? (totalTargets > 1 ? 'ALL TEAMMATES UPGRADES ZEROED' : `${String(singleTarget?.name || 'TEAMMATE').toUpperCase()} UPGRADES ZEROED`)
          : (totalTargets > 1 ? `ALL TEAMMATES FILLED TO ${maxTotalPoints} PTS` : `${String(singleTarget?.name || 'TEAMMATE').toUpperCase()} FILLED TO ${maxTotalPoints} PTS`);
        this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: `ADMIN: ${label}` });
        return true;
      }

      case 'set_ally_god_mode': {
        this.allyGodMode = Boolean(msg.enabled);
        this.waveMgr._lastExtraCtx = {
          ...(this.waveMgr._lastExtraCtx || {}),
          allyGodMode: this.allyGodMode
        };

        // Apply to all non-requester human teammates in the room (both logged-in and guest)
        this.playersOrder.forEach((teammate) => {
          if (!teammate || String(teammate.id) === String(p.id)) return;
          this._applyAdminGodModeToHuman(teammate, this.allyGodMode);
          this._pendingEvents.push({
            kind: 'toast',
            targetId: teammate.id,
            text: `ADMIN: TEAMMATE GOD MODE ${this.allyGodMode ? 'ENABLED' : 'DISABLED'}`
          });
        });

        if (Array.isArray(this.waveMgr.allies)) {
          const maxHumanLvl = this._getMaxHumanLevel();
          const anchorChassis = this._getAnchorChassis();
          this.waveMgr.allies.forEach((ally) => {
            if (!ally) return;
            ally.godMode = this.allyGodMode;
            if (this.allyGodMode) {
              if (!ally.dead && !ally.destroyed && !ally.isDying) {
                if (ally.isDowned) {
                  ally.isDowned = false;
                  ally.downedTimer = 0;
                  ally.reviveProgress = 0;
                  ally.isBeingRevived = false;
                  ally.currentTask = 'ESCORT';
                }
                ally.maxHp = Infinity;
                ally.hp = Infinity;
                ally.isRetreatingToHeal = false;
              }
            } else if (!ally.dead && !ally.destroyed && !ally.isDying) {
              ally.syncLevelAndProgression(
                maxHumanLvl,
                unlocked,
                crew,
                false,
                anchorChassis,
                this.waveMgr.allies,
                this.waveMgr.waveNumber
              );
            }
          });
        }
        this._pendingEvents.push({
          kind: 'toast',
          targetId: p.id,
          text: `ADMIN: TEAMMATE GOD MODE ${this.allyGodMode ? 'ENABLED' : 'DISABLED'}`
        });
        return true;
      }

      case 'set_wave': {
        const targetWave = Math.max(1, Math.min(999, Math.floor(Number(msg.waveNumber) || 1)));
        const wasBriefing = Boolean(this.waveMgr.isPreWaveBriefing);
        this.waveMgr.setWaveNumber(targetWave);
        if (wasBriefing) {
          this._pendingEvents.push({ kind: 'overwatch_intro_end' });
        }
        if (!msg.silent) {
          this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: `ADMIN: WAVE SET TO ${targetWave}` });
        }
        return true;
      }

      case 'toggle_pause': {
        this.waveMgr.isPaused = !this.waveMgr.isPaused;
        this._pendingEvents.push({
          kind: 'toast',
          targetId: p.id,
          text: `ADMIN: WAVE ${this.waveMgr.isPaused ? 'PAUSED' : 'RESUMED'}`
        });
        return true;
      }

      case 'spawn_shape': {
        const shapeType = typeof msg.shapeType === 'string' && CONFIG.SHAPES?.types?.[msg.shapeType]
          ? msg.shapeType
          : 'square';
        const count = Math.max(1, Math.min(50, Math.floor(Number(msg.count) || 1)));
        const validMuts = { shiny: true, legendary: true, rainbow: true, random: true };
        const mutation = (typeof msg.mutation === 'string' && validMuts[msg.mutation]) ? msg.mutation : null;
        const crasher = Boolean(msg.crasher);
        this.waveMgr.spawnShape(spawnAnchor, shapeType, count, true, { mutation, crasher });
        const shapeName = CONFIG.SHAPES.types[shapeType]?.name || shapeType.toUpperCase();
        const mutLabel = mutation && mutation !== 'random'
          ? (CONFIG.SHAPES.mutations?.[mutation]?.label || mutation).toUpperCase() + ' '
          : (mutation === 'random' ? 'RANDOM ' : '');
        const crasherLabel = crasher ? 'CRASHER ' : '';
        if (msg.showToast !== false) {
          this._pendingEvents.push({
            kind: 'toast',
            targetId: p.id,
            text: `ADMIN: SPAWNED ${count}x ${mutLabel}${crasherLabel}${shapeName.toUpperCase()}`
          });
        }
        return true;
      }

      case 'clear_shapes': {
        this.waveMgr.clearShapes();
        this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: 'ADMIN: ALL SHAPES CLEARED' });
        return true;
      }

      case 'spawn_enemy': {
        const enemyType = typeof msg.enemyType === 'string' && CONFIG.ENEMIES?.[msg.enemyType]
          ? msg.enemyType
          : 'chaser';
        const count = Math.max(1, Math.min(50, Math.floor(Number(msg.count) || 1)));
        const spawnedCount = this.waveMgr.spawnEnemy(spawnAnchor, enemyType, count) ?? count;
        if (msg.showToast !== false) {
          const enemyName = CONFIG.ENEMIES[enemyType]?.name || enemyType.toUpperCase();
          this._pendingEvents.push({
            kind: 'toast',
            targetId: p.id,
            text: `ADMIN: SPAWNED ${spawnedCount}x ${enemyName.toUpperCase()}`
          });
        }
        return true;
      }

      case 'clear_enemies': {
        this.waveMgr.clearEnemies();
        this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: 'ADMIN: ALL ENEMIES CLEARED' });
        return true;
      }

      case 'clear_all': {
        this.waveMgr.clearAll();
        this._pendingEvents.push({ kind: 'toast', targetId: p.id, text: 'ADMIN: ALL ENTITIES CLEARED' });
        return true;
      }

      default:
        return false;
    }
  }

  _updatePlayer(p, dt) {
    p.processedInputSeq = p.receivedInputSeq;
    p.lastInputSeq = p.processedInputSeq;
    if (p.chatTimer > 0) {
      p.chatTimer = Math.max(0, p.chatTimer - dt);
      if (p.chatTimer <= 0) {
        p.chatText = null;
      }
    }
    if (p.isSpectating || p.dead || p.destroyed) return;
    const chassisConfig = CONFIG.CHASSIS[p.activeChassis] || CONFIG.CHASSIS.basic;

    if (p.isDying) {
      p.deathTimer += dt;
      const progress = Math.min(1.0, p.deathTimer / Math.max(0.05, p.deathDuration || 0.36));
      const expandProgress = 1.0 - Math.pow(1.0 - progress, 2.4);
      p.deathScale = 1.0 + expandProgress * 0.9;
      p.deathAlpha = Math.max(0, Math.pow(1.0 - progress, 2.1));
      p.vx *= Math.max(0, 1 - 4.0 * dt);
      p.vy *= Math.max(0, 1 - 4.0 * dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.deathTimer >= (p.deathDuration || 0.36)) {
        this._finishPlayerElimination(p);
      }
      return;
    }

    if (p.isDowned) {
      p.vx *= Math.max(0, 1 - 6.0 * dt);
      p.vy *= Math.max(0, 1 - 6.0 * dt);
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.cloakAlpha = 1.0;
      p.input.wasRightDown = p.input.isRightDown;
      p.input.detonatePressedLatch = false;
      p.input.dashPressedLatch = false;
      return;
    }

    if (p._modsDirty) p.syncModifiers();

    if (p.iFrameTimer > 0) p.iFrameTimer = Math.max(0, p.iFrameTimer - dt);
    if (p.flashTimer > 0) p.flashTimer = Math.max(0, p.flashTimer - dt);
    if (p.flashCooldown > 0) p.flashCooldown = Math.max(0, p.flashCooldown - dt);
    if (p.dashTimer > 0) p.dashTimer = Math.max(0, p.dashTimer - dt);
    if (p.lastAttackerTimer > 0) {
      p.lastAttackerTimer = Math.max(0, p.lastAttackerTimer - dt);
      if (p.lastAttackerTimer <= 0 || !p.lastAttacker || p.lastAttacker.dead || p.lastAttacker.destroyed) {
        p.lastAttacker = null;
      }
    }

    p.timeSinceLastDamage += dt;
    if (p.godMode) {
      p.maxHp = Infinity;
      p.hp = Infinity;
    } else {
      const regenStat = p.stats.regenRate || 0;
      const pChassisCfg = CONFIG.CHASSIS[p.activeChassis] || {};
      const minRegenDelay = Math.max(0, Number(pChassisCfg.inCombatRegenDelay) || 0);
      const regenRate = (CONFIG.PLAYER.baseRegenRate + (regenStat * CONFIG.PLAYER.regenRatePerPoint)) * (pChassisCfg.regenMultiplier || 1.0);
      if (p.timeSinceLastDamage >= CONFIG.PLAYER.regenDelay || (regenStat > 0 && p.timeSinceLastDamage >= minRegenDelay)) {
        const activeRegen = (p.timeSinceLastDamage >= CONFIG.PLAYER.regenDelay)
          ? (regenRate * CONFIG.PLAYER.outOfCombatRegenMult)
          : regenRate;
        p.hp = Math.min(p.maxHp, p.hp + activeRegen * dt * (p.maxHp / CONFIG.PLAYER.baseMaxHp));
      }
      const selfHealPct = Math.max(0, Number(pChassisCfg.selfHealPercentPerSec) || 0);
      if (selfHealPct > 0 && !p.isDying && !p.isDowned && p.hp > 0 && p.hp < p.maxHp && Number.isFinite(p.maxHp)) {
        const healPowerBonus = 1 + (p.stats.shellDamage || 0) * 0.05;
        p.hp = Math.min(p.maxHp, p.hp + p.maxHp * selfHealPct * healPowerBonus * dt);
      }
    }

    const armorLayers = getOuterArmorLayers(chassisConfig);
    if (armorLayers.length > 0 || chassisConfig.orbitShield || chassisConfig.bodyEmblem?.spinSpeed) {
      p.outerArmorTime += dt;
      if (armorLayers.length > 0 && armorLayers[0].spinSpeed) {
        p.outerArmorAngle += armorLayers[0].spinSpeed * dt;
      }
    }

    if (p.isSpawning) {
      p.spawnTimer += dt;
      const sp = Math.min(1, p.spawnTimer / (p.spawnDuration || 0.48));
      const easeOut = 1 - Math.pow(1 - sp, 3);
      p.spawnScale = 0.35 + (1.0 - 0.35) * easeOut;
      p.spawnAlpha = 0.25 + (1.0 - 0.25) * easeOut;
      if (sp >= 1) {
        p.isSpawning = false;
        p.spawnScale = 1.0;
        p.spawnAlpha = 1.0;
      }
    }

    p.terrainSeed = this.terrainSeed;
    const inp = p.input;
    const riverSpeedMult = getRiverSpeedMultiplier(p.x, p.y, this.terrainSeed);
    const waterDragMult = riverSpeedMult < 1.0 ? (1.0 + (1.0 - riverSpeedMult) * 0.65) : 1.0;
    const accel = (p.accel || CONFIG.PLAYER.acceleration) * riverSpeedMult * waterDragMult;
    const realTankCfg = chassisConfig && chassisConfig.realTankPhysics ? chassisConfig.realTankPhysics : null;
    let realTankDrive = null;
    let weaponMoveDirX = inp.moveX || 0;
    let weaponMoveDirY = inp.moveY || 0;
    if (realTankCfg) {
      const moveStatMult = 1 + (p.stats.moveSpeed || 0) * CONFIG.PLAYER.statIncrements.moveSpeedMult;
      realTankDrive = stepRealTankDrive(p, dt, {
        realTankConfig: realTankCfg,
        baseDrag: CONFIG.PLAYER.drag,
        accel,
        riverSpeedMult,
        moveSpeedStatMult: moveStatMult,
        isMobile: Boolean(inp.isMobile),
        moveX: inp.moveX || 0,
        moveY: inp.moveY || 0
      });
      weaponMoveDirX = realTankDrive.dashDirX;
      weaponMoveDirY = realTankDrive.dashDirY;
    } else {
      p.vx += inp.moveX * accel * dt;
      p.vy += inp.moveY * accel * dt;
      p.hullAngle = p.angle;
      p.hullAngVel = 0;
    }

    const isMobileMode = inp.isMobile;
    const hasCameraScope = Boolean(chassisConfig && chassisConfig.cameraScope);
    const hasRightClickAimLock = Boolean(chassisConfig && chassisConfig.rightClickAimLock);
    const hasRightClickDetonate = p.weaponSys.hasRightClickDetonate;
    const hasSecondaryFire = p.weaponSys.hasSecondaryFire;
    const hasManualDroneSpawn = p.weaponSys.hasManualDroneSpawn;
    const hasSatelliteControl = Boolean(chassisConfig?.satelliteConfig);

    const isAimLocked = hasRightClickAimLock && inp.isRightDown;
    const detonatePressed = hasRightClickDetonate && (inp.detonatePressedLatch || (inp.isRightDown && !inp.wasRightDown));
    inp.detonatePressedLatch = false;
    inp.wasRightDown = inp.isRightDown;

    const limitTraverseDeg = chassisConfig?.realTankPhysics?.gunTraverseLimitDeg || 0;
    if (chassisConfig?.realTankPhysics?.fixedTurretToHull && !(limitTraverseDeg > 0)) {
      p.angle = Number.isFinite(p.hullAngle) ? p.hullAngle : p.angle;
    } else if (limitTraverseDeg > 0) {
      let targetAngle = null;
      if (isMobileMode) {
        if (inp.mobileAimHasAimed) targetAngle = inp.mobileAimAngle;
      } else {
        const dx = inp.aimWorldX - p.x;
        const dy = inp.aimWorldY - p.y;
        if (dx * dx + dy * dy > 0.0001) {
          targetAngle = Math.atan2(dy, dx);
        }
      }
      p.angle = stepLimitedCasemateAim(p.angle, p.hullAngle, targetAngle, dt, chassisConfig);
    } else if (inp.autoSpin) {
      const spinRate = (typeof chassisConfig.turnSpeed === 'number' && chassisConfig.turnSpeed > 0)
        ? Math.min(1.35, chassisConfig.turnSpeed)
        : 1.35;
      p.angle += spinRate * dt;
      if (p.angle > Math.PI) p.angle -= Math.PI * 2;
      else if (p.angle < -Math.PI) p.angle += Math.PI * 2;
    } else if (chassisConfig.alwaysAutoSpin) {
      p.angle += (chassisConfig.autoSpinSpeed || 0.55) * dt;
      if (p.angle > Math.PI) p.angle -= Math.PI * 2;
      else if (p.angle < -Math.PI) p.angle += Math.PI * 2;
    } else if (!isAimLocked) {
      let targetAngle = null;
      if (isMobileMode) {
        if (inp.mobileAimHasAimed) targetAngle = inp.mobileAimAngle;
      } else {
        const dx = inp.aimWorldX - p.x;
        const dy = inp.aimWorldY - p.y;
        if (dx * dx + dy * dy > 0.0001) {
          targetAngle = Math.atan2(dy, dx);
        }
      }
      if (targetAngle !== null) {
        if (typeof chassisConfig.turnSpeed === 'number' && chassisConfig.turnSpeed > 0) {
          const diff = Math.atan2(Math.sin(targetAngle - p.angle), Math.cos(targetAngle - p.angle));
          const maxStep = chassisConfig.turnSpeed * dt;
          p.angle = Math.abs(diff) <= maxStep
            ? targetAngle
            : Math.atan2(Math.sin(p.angle + Math.sign(diff) * maxStep), Math.cos(p.angle + Math.sign(diff) * maxStep));
        } else {
          p.angle = targetAngle;
        }
      }
    }

    const pointerFiring =
      (!isMobileMode && inp.isDown) ||
      (!hasRightClickAimLock && !hasRightClickDetonate && !hasSecondaryFire && !hasManualDroneSpawn && !hasSatelliteControl && (isMobileMode ? inp.isRightDown : (!hasCameraScope && inp.isRightDown)));
    const primarySharedFire = inp.spaceDown || inp.autoFire || (isMobileMode && inp.isDown);
    const secondaryAutoAllowed = chassisConfig?.secondaryAutoFire !== false;
    const secondarySpaceAllowed = chassisConfig?.secondarySpaceFire !== false;
    const secondarySharedFire = (secondarySpaceAllowed && inp.spaceDown) || (inp.autoFire && secondaryAutoAllowed);
    const isFiring = pointerFiring || primarySharedFire;
    const weaponFireInput = hasSecondaryFire
      ? {
          primary: (!isMobileMode && inp.isDown) || primarySharedFire,
          secondary: Boolean(inp.isRightDown) || secondarySharedFire
        }
      : isFiring;

    let droneMode = 'IDLE';
    let droneTargetX = inp.aimWorldX;
    let droneTargetY = inp.aimWorldY;
    if (isMobileMode) {
      const mobileDirAngle = inp.mobileAimHasAimed ? inp.mobileAimAngle : p.angle;
      if (inp.isRightDown) {
        droneMode = 'REPEL';
        const aimDist = 140 + (inp.mobileAimMag || 0.5) * 320;
        droneTargetX = p.x + Math.cos(mobileDirAngle) * aimDist;
        droneTargetY = p.y + Math.sin(mobileDirAngle) * aimDist;
      } else if (inp.isDown) {
        droneMode = 'ATTRACT';
        const aimDist = 140 + (inp.mobileAimMag || 0.5) * 320;
        droneTargetX = p.x + Math.cos(mobileDirAngle) * aimDist;
        droneTargetY = p.y + Math.sin(mobileDirAngle) * aimDist;
      } else if (inp.autoFire && inp.mobileAimHasAimed) {
        droneMode = 'ATTRACT';
        droneTargetX = p.x + Math.cos(inp.mobileAimAngle) * 300;
        droneTargetY = p.y + Math.sin(inp.mobileAimAngle) * 300;
      } else if (inp.overrideAuto && inp.mobileAimHasAimed) {
        droneTargetX = p.x + Math.cos(inp.mobileAimAngle) * 300;
        droneTargetY = p.y + Math.sin(inp.mobileAimAngle) * 300;
      }
    } else {
      const attractPressed = inp.isDown || inp.spaceDown;
      const repelPressed = inp.isRightDown || inp.shiftDown;
      if (attractPressed) droneMode = 'ATTRACT';
      else if (repelPressed) droneMode = 'REPEL';
      else if (inp.autoFire) droneMode = 'ATTRACT';
    }

    const manualPrimaryHeld = (!isMobileMode && (inp.isDown || inp.spaceDown)) || (isMobileMode && inp.isDown);
    const satelliteExpand = !isMobileMode && (inp.isDown || inp.spaceDown);
    const satelliteContract = isMobileMode ? Boolean(inp.isRightDown) : (inp.isRightDown || inp.shiftDown);
    let satelliteTargetRadius;
    if (isMobileMode && hasSatelliteControl && inp.isDown && !inp.isRightDown) {
      const satCfg = chassisConfig.satelliteConfig;
      const minSatR = satCfg.minOrbitRadius ?? 58;
      const maxSatR = satCfg.maxOrbitRadius ?? 390;
      const mag = Math.max(0, Math.min(1, inp.mobileAimMag || 0));
      satelliteTargetRadius = minSatR + (maxSatR - minSatR) * mag;
    }
    const dashPressed = Boolean(inp.dashPressedLatch || inp.dashDown);
    inp.dashPressedLatch = false;
    const recoilImpulse = p.weaponSys.update(
      dt,
      p,
      weaponFireInput,
      {
        mode: droneMode,
        targetX: droneTargetX,
        targetY: droneTargetY,
        spinReverse: Boolean(inp.isRightDown),
        waveInvert: Boolean(inp.isRightDown || (!isMobileMode && inp.shiftDown)),
        satelliteExpand,
        satelliteContract,
        satelliteTargetRadius,
        overrideAuto: Boolean(inp.overrideAuto),
        autoCycleCharge: Boolean(inp.autoFire && !manualPrimaryHeld),
        detonatePressed,
        dashPressed,
        moveDirX: weaponMoveDirX,
        moveDirY: weaponMoveDirY,
        friendlyUnits: this.waveMgr.allies.length > 0 ? this.playersOrder.concat(this.waveMgr.allies) : this.playersOrder
      },
      this.waveMgr.enemies,
      this.waveMgr.shapes
    );

    p.vx += recoilImpulse.x;
    p.vy += recoilImpulse.y;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (realTankCfg) {
      applyRealTankDrag(p, dt, {
        realTankConfig: realTankCfg,
        waterDragMult,
        throttle: realTankDrive ? realTankDrive.throttle : 0
      });
    } else {
      const effDrag = CONFIG.PLAYER.drag * (chassisConfig?.dragMultiplier || 1.0) * waterDragMult;
      p.vx -= p.vx * effDrag * dt;
      p.vy -= p.vy * effDrag * dt;
    }

    if (chassisConfig.stealth) {
      const sCfg = chassisConfig.stealth;
      const minAlpha = sCfg.minAlpha !== undefined ? sCfg.minAlpha : 0.06;
      const fadeInTime = Math.max(0.2, sCfg.fadeInTime || 2.0);
      const fadeOutTime = Math.max(0.1, sCfg.fadeOutTime || 0.4);
      const hasMoveInput = Math.abs(inp.moveX) > 0.01 || Math.abs(inp.moveY) > 0.01;
      const isMoving = Boolean(sCfg.requireStationary) && (hasMoveInput || Math.hypot(p.vx, p.vy) > 35);
      const autoFireBreaks = inp.autoFire && !p.weaponSys.isDroneClass;

      if (autoFireBreaks || isMoving) {
        p.sonarTimer = 0;
        p.cloakAlpha = Math.min(1.0, (p.cloakAlpha ?? 1.0) + ((1.0 - minAlpha) / fadeOutTime) * dt);
      } else if (p.weaponSys.firedThisFrame) {
        p.sonarTimer = 0;
        const bump = sCfg.shotRevealBump !== undefined ? sCfg.shotRevealBump : 0.55;
        p.cloakAlpha = Math.min(1.0, Math.max(p.cloakAlpha ?? 1.0, 0.35) + bump);
      } else if (p.weaponSys.summonedDroneThisFrame && sCfg.revealOnDroneSummon) {
        const revealAlpha = sCfg.summonRevealAlpha !== undefined ? sCfg.summonRevealAlpha : 0.85;
        p.cloakAlpha = Math.max(p.cloakAlpha ?? minAlpha, revealAlpha);
        p.sonarTimer = Math.max(0.15, sCfg.summonFadeTime || 0.45);
      } else if (p.sonarTimer > 0) {
        p.sonarTimer = Math.max(0, p.sonarTimer - dt);
        const summonFadeTime = Math.max(0.15, sCfg.summonFadeTime || 0.45);
        p.cloakAlpha = Math.max(minAlpha, (p.cloakAlpha ?? 1.0) - ((1.0 - minAlpha) / summonFadeTime) * dt);
      } else {
        p.cloakAlpha = Math.max(minAlpha, (p.cloakAlpha ?? 1.0) - ((1.0 - minAlpha) / fadeInTime) * dt);
      }
    } else {
      p.cloakAlpha = 1.0;
      p.sonarTimer = 0;
    }
  }

  _updateRevivesAndSpectate(dt) {
    const reviveRadius = CONFIG.ALLIES.reviveRadius || 105;
    const reviveRadiusSq = reviveRadius * reviveRadius;
    const reviveDuration = CONFIG.ALLIES.reviveDuration || 5.0;
    const decayRate = CONFIG.ALLIES.reviveDecayRate || 0.4;

    const allies = this.waveMgr.allies || [];
    const standingHumans = this.getStandingHumans();
    const standingAllies = this.getStandingAllies();

    for (let i = 0; i < this.playersOrder.length; i++) {
      this.playersOrder[i].activeReviveTargetName = '';
      this.playersOrder[i].activeReviveProgress = 0;
    }

    // Check squad wipe if zero standing friendlies remain anywhere (allow dying animation to finish cleanly)
    const anyDyingHuman = this.playersOrder.some(p => p.isDying);
    const anyActiveFightingHuman = this.playersOrder.some(p => !p.isSpectating && !p.isDying && !p.dead && !p.destroyed);
    if (!anyDyingHuman && (!anyActiveFightingHuman || (standingHumans.length === 0 && standingAllies.length === 0))) {
      const anyMidwaveOnly = this.playersOrder.every(p => p.isSpectating && p.spectateReason === 'midwave');
      if (!anyMidwaveOnly) {
        this.triggerSquadWipe();
        return;
      }
    }

    // Revive Downed Humans (by standing human teammate OR standing AI ally)
    for (let i = 0; i < this.playersOrder.length; i++) {
      const target = this.playersOrder[i];
      if (!target.isDowned || target.isSpectating || target.isDying || target.dead) continue;

      let helpingHuman = null;
      for (let h = 0; h < standingHumans.length; h++) {
        const helper = standingHumans[h];
        if (helper.id === target.id) continue;
        const dx = helper.x - target.x;
        const dy = helper.y - target.y;
        if (dx * dx + dy * dy <= reviveRadiusSq) {
          helpingHuman = helper;
          break;
        }
      }

      let allyHelping = false;
      if (!helpingHuman) {
        for (let a = 0; a < standingAllies.length; a++) {
          const ally = standingAllies[a];
          const dx = ally.x - target.x;
          const dy = ally.y - target.y;
          if (dx * dx + dy * dy <= reviveRadiusSq) {
            allyHelping = true;
            break;
          }
        }
      }

      if (helpingHuman || allyHelping) {
        target.isBeingRevived = true;
        target.reviveProgress = Math.min(reviveDuration, target.reviveProgress + dt);
        if (helpingHuman) {
          helpingHuman.activeReviveTargetName = target.name;
          helpingHuman.activeReviveProgress = Math.min(1, target.reviveProgress / reviveDuration);
        }
        if (target.reviveProgress >= reviveDuration) {
          target.isDowned = false;
          target.downedTimer = 0;
          target.reviveProgress = 0;
          target.isBeingRevived = false;
          target.hp = Math.max(1, Math.round(target.maxHp * (CONFIG.ALLIES.reviveHpRatio || 0.5)));
          target.iFrameTimer = CONFIG.ALLIES.iFrameAfterRevive || 2.0;
          target.timeSinceLastDamage = 0;
          this.waveMgr.spawnShatterParticles(target.x, target.y, '#34d399', 16);
          if (allies.length > 0) {
            AllyCommunicationSystem.onUnitRevived(target, allies, true);
          }
          this._pendingEvents.push({
            kind: 'toast',
            targetId: target.id,
            text: helpingHuman ? `REVIVED BY ${helpingHuman.name.toUpperCase()}!` : 'REVIVED BY SQUAD!'
          });
        }
      } else {
        target.isBeingRevived = false;
        target.reviveProgress = Math.max(0, target.reviveProgress - dt * decayRate);
      }

      if (target.isDowned && !target.isBeingRevived) {
        target.downedTimer = Math.max(0, target.downedTimer - dt);
        if (target.downedTimer <= 0) {
          this._eliminatePlayer(target, true);
          if (this.isGameOver) return;
        }
      }
    }

    // Revive Downed AI Allies (by any standing human OR standing AI ally)
    for (let i = 0; i < allies.length; i++) {
      const ally = allies[i];
      if (!ally || !ally.isDowned || ally.dead || ally.isDying || ally.destroyed) continue;

      let helpingHuman = null;
      for (let h = 0; h < standingHumans.length; h++) {
        const helper = standingHumans[h];
        const dx = helper.x - ally.x;
        const dy = helper.y - ally.y;
        if (dx * dx + dy * dy <= reviveRadiusSq) {
          helpingHuman = helper;
          break;
        }
      }

      let allyHelping = false;
      for (let j = 0; j < standingAllies.length; j++) {
        const helperAlly = standingAllies[j];
        if (helperAlly === ally) continue;
        const dx = helperAlly.x - ally.x;
        const dy = helperAlly.y - ally.y;
        if (dx * dx + dy * dy <= reviveRadiusSq) {
          allyHelping = true;
          break;
        }
      }

      if (helpingHuman || allyHelping) {
        ally.isBeingRevived = true;
        ally.reviveProgress = Math.min(reviveDuration, ally.reviveProgress + dt);
        if (helpingHuman) {
          helpingHuman.activeReviveTargetName = ally.name;
          helpingHuman.activeReviveProgress = Math.min(1, ally.reviveProgress / reviveDuration);
        }
        if (ally.reviveProgress >= reviveDuration) {
          ally.revive(this.waveMgr, allies);
          if (helpingHuman) {
            this._pendingEvents.push({
              kind: 'toast',
              targetId: helpingHuman.id,
              text: `REVIVED ${ally.name.toUpperCase()}!`
            });
          }
        }
      } else {
        ally.isBeingRevived = false;
        ally.reviveProgress = Math.max(0, ally.reviveProgress - dt * decayRate);
      }

      if (ally.isDowned && !ally.isBeingRevived) {
        ally.downedTimer = Math.max(0, ally.downedTimer - dt);
        if (ally.downedTimer <= 0) {
          ally.killPermanently(this.waveMgr);
        }
      }
    }
  }

  step(dt) {
    if (!this.started || this.isGameOver) return;
    const safeDt = Math.min(0.05, Math.max(0.001, dt || (1 / 30)));
    this.tickSeq++;
    this.simTime += safeDt;
    this._particleBurstCountThisTick = 0;

    for (let i = 0; i < this.playersOrder.length; i++) {
      this._updatePlayer(this.playersOrder[i], safeDt);
    }

    const humanEntries = this._humanEntriesScratch;
    humanEntries.length = 0;
    let anchor = null;
    for (let i = 0; i < this.playersOrder.length; i++) {
      const p = this.playersOrder[i];
      if (!anchor && !p.isSpectating && !p.dead && !p.destroyed) {
        anchor = p;
      }
      let entry = p._humanEntry;
      if (!entry) {
        entry = {
          id: p.id,
          name: p.name,
          unit: p,
          player: p,
          weaponSys: p.weaponSys,
          activeChassis: p.activeChassis,
          activeChassisKey: p.activeChassis,
          stats: p.stats,
          crewLevels: p.profile.crewLevels,
          isSpectating: Boolean(p.isSpectating)
        };
        p._humanEntry = entry;
      } else {
        entry.name = p.name;
        entry.weaponSys = p.weaponSys;
        entry.activeChassis = p.activeChassis;
        entry.activeChassisKey = p.activeChassis;
        entry.stats = p.stats;
        entry.crewLevels = p.profile.crewLevels;
        entry.isSpectating = Boolean(p.isSpectating);
      }
      humanEntries.push(entry);
    }

    if (!anchor) anchor = this.playersOrder[0] || null;
    if (!anchor) return;

    const maxHumanLevel = this._syncAlliesProgression();

    const waveOpts = this._waveUpdateOpts;
    waveOpts.squadStance = this.squadStance;
    waveOpts.crewLevels = anchor.profile.crewLevels;
    waveOpts.playerLevel = maxHumanLevel;
    waveOpts.allyGodMode = this.allyGodMode;
    waveOpts.humanEntries = humanEntries;
    waveOpts.hostStorageData = this.hostProfile;
    waveOpts.terrainSeed = this.terrainSeed;

    this.waveMgr.update(
      safeDt,
      anchor,
      anchor.weaponSys,
      anchor.activeChassis,
      anchor.stats,
      waveOpts
    );

    this._updateRevivesAndSpectate(safeDt);
  }

  drainEvents() {
    if (this._pendingEvents.length === 0) return [];
    const out = this._pendingEvents;
    this._pendingEvents = [];
    return out;
  }

  _netId(entity) {
    if (!entity) return 0;
    if (entity.unitId) return entity.unitId;
    if (!entity._netId) entity._netId = this._nextNetId++;
    return entity._netId;
  }

  _serializeWeaponHud(p) {
    const ws = p.weaponSys;
    const turrets = ws.turrets || [];
    const tStates = ws.turretStates || [];
    const turretSummaries = [];
    for (let i = 0; i < turrets.length; i++) {
      const t = turrets[i];
      if (!t.shootsBullet) continue;
      const st = tStates[t.index];
      turretSummaries.push({
        idx: t.index,
        type: t.type,
        auto: Boolean(t.isAutoTurret),
        trap: Boolean(t.isTrap),
        trig: t.fireTrigger || 'primary',
        maxRack: t.maxRack || 0,
        curRack: st ? (st.currentRack || 0) : (ws.currentRack || 0),
        reloading: st ? ((st.reloadTimer || 0) > 0) : ((ws.reloadTimer || 0) > 0),
        energy: st ? roundNum(st.energy || 0, 1) : roundNum(ws.energy || 0, 1),
        maxEnergy: t.maxEnergy || ws.maxEnergy || 100,
        chargeWeapon: Boolean(t.chargeWeapon),
        chargeRatio: st ? roundNum(st.chargeRatio || 0, 3) : roundNum(ws.chargeRatio || 0, 3),
        isCharging: Boolean(st ? st.isCharging : ws.isCharging),
        costPerShot: t.costPerShot ?? ws.chargeCostPerFullShot ?? 50,
        minChargeCostRatio: t.minChargeCostRatio ?? ws.minChargeCostRatio ?? 0.10
      });
    }

    return {
      chassisKey: ws.chassisKey,
      type: ws.type,
      isDroneClass: Boolean(ws.isDroneClass),
      isSatelliteClass: Boolean(ws.isSatelliteClass),
      isFactoryClass: Boolean(ws.isFactoryClass),
      unlimitedDrones: Boolean(ws.unlimitedDrones),
      infectSquares: Boolean(ws.infectSquares),
      infectShapeType: ws.infectShapeType || null,
      hasDashAbility: Boolean(ws.hasDashAbility),
      cooldownTimer: roundNum(ws.cooldownTimer || 0, 2),
      cooldownDurationSec: roundNum(ws.cooldownDurationSec || 1.67, 2),
      universalDashCharges: ws.universalDashCharges ?? (CONFIG.WEAPONS.universalDashMaxCharges || 2),
      universalDashMaxCharges: ws.universalDashMaxCharges || CONFIG.WEAPONS.universalDashMaxCharges || 2,
      universalDashCooldownTimer: roundNum(ws.universalDashCooldownTimer || 0, 2),
      universalDashCooldownDurationSec: roundNum(ws.universalDashCooldownDurationSec || CONFIG.WEAPONS.universalDashCooldownSec || 5.5, 2),
      heat: roundNum(ws.heat || 0, 1),
      isOverheated: Boolean(ws.isOverheated),
      activeDroneCount: ws.activeDroneCount || 0,
      activeSatelliteCount: ws.activeSatelliteCount || 0,
      activeNonSatelliteDroneCount: ws.activeNonSatelliteDroneCount || 0,
      maxDrones: ws.maxDrones || 0,
      maxSatellites: ws.maxSatellites || 0,
      maxRack: ws.maxRack || 0,
      currentRack: ws.currentRack || 0,
      reloadTimer: roundNum(ws.reloadTimer || 0, 2),
      energy: roundNum(ws.energy || 0, 1),
      maxEnergy: ws.maxEnergy || 100,
      hasChargeWeapon: Boolean(ws.hasChargeWeapon),
      chargeRatio: roundNum(ws.chargeRatio || 0, 3),
      isCharging: Boolean(ws.isCharging),
      chargeCostPerFullShot: ws.chargeCostPerFullShot || 50,
      minChargeCostRatio: ws.minChargeCostRatio ?? 0.10,
      turretsSummary: turretSummaries
    };
  }

  _serializeProjectile(proj, ownerId = null) {
    const out = {
      id: this._netId(proj),
      x: roundNum(proj.x, 1),
      y: roundNum(proj.y, 1),
      r: roundNum(proj.radius, 1),
      c: proj.color,
      sc: proj.strokeColor
    };
    const isCircleBullet = (!proj.shape || proj.shape === 'circle') && !proj.isTrap && !proj.sides && !proj.centerProp && !proj.autoTurret && !proj.isMissile;
    if (!isCircleBullet && Math.abs(proj.renderAngle || 0) >= 0.005) {
      out.ra = roundNum(proj.renderAngle || 0, 2);
    }
    if (proj.strokeWidth != null && Math.abs(proj.strokeWidth - 3) >= 0.05) {
      out.sw = roundNum(proj.strokeWidth, 1);
    }
    if (ownerId) out.oid = ownerId;
    if (Math.abs(proj.vx || 0) >= 1) out.vx = Math.round(proj.vx);
    if (Math.abs(proj.vy || 0) >= 1) out.vy = Math.round(proj.vy);
    if (proj.spinSpeed && Math.abs(proj.spinSpeed) >= 0.02) out.va = roundNum(proj.spinSpeed, 2);
    if (proj.shape && proj.shape !== 'circle') out.sh = proj.shape;
    if (proj.sides) out.sd = proj.sides;
    if (proj.isTrap) out.it = 1;
    if (proj.drawAboveTank) out.ov = 1;
    if (proj.innerRadiusRatio !== undefined && (proj.isTrap || proj.shape === 'trap' || proj.shape === 'star')) {
      out.ir = roundNum(proj.innerRadiusRatio, 2);
    }
    if (Array.isArray(proj.vertices) && proj.vertices.length >= 3) out.v = proj.vertices;
    if (proj.lineJoin && proj.lineJoin !== 'round') out.lj = proj.lineJoin;
    if (proj.isDying) {
      out.dy = 1;
      out.da = roundNum(Math.max(0, 1 - (proj.deathTimer / Math.max(0.01, proj.deathDuration))), 2);
    }
    if (proj.centerProp) {
      const cp = proj.centerProp;
      const basePropR = cp.baseRadius ?? (proj.baseMergeRadius * 0.38);
      const propR = basePropR * (1 + (proj.mergeLevel - 1) * (cp.levelGrowth ?? 0.085))
        * (proj.isDying ? (proj.radius / Math.max(1, proj.baseRadius)) : 1);
      out.cp = {
        r: roundNum(propR, 1),
        ao: cp.angleOffset || 0,
        sh: cp.shape || 'polygon',
        sd: cp.sides ?? 4,
        ir: cp.innerRadiusRatio,
        c: cp.fillColor || '#737373',
        sc: cp.strokeColor || '#505050',
        sw: roundNum((cp.strokeWidth ?? 2.6) * (1 + (proj.mergeLevel - 1) * (cp.strokeGrowth ?? 0.045)), 1),
        lj: cp.lineJoin || 'round'
      };
    }
    if (proj.autoTurret) {
      const t = proj.autoTurret;
      const tRadius = proj.baseRadius || proj.radius;
      const sizeMult = t.sizeMultiplier ?? 1.0;
      const backW = (t.width !== null ? t.width : tRadius * t.widthScale) * sizeMult;
      const frontW = (t.frontWidth !== null ? t.frontWidth : (t.width !== null ? t.width : tRadius * t.frontWidthScale)) * sizeMult;
      const baseLen = (t.length !== null ? t.length : tRadius * t.lengthScale) * sizeMult;
      const recoil = Math.min(tRadius * (t.maxRecoilRatio ?? 0.22), t.recoilOffset || 0);
      out.at = {
        a: roundNum(t.aimAngle ?? (proj.renderAngle + (t.angleOffset || 0)), 2),
        bw: roundNum(backW, 1),
        fw: roundNum(frontW, 1),
        len: roundNum(Math.max(tRadius * 0.45, baseLen - recoil), 1),
        bx: roundNum((t.xOffset !== null ? t.xOffset : tRadius * (t.xOffsetScale || 0)) * sizeMult, 1),
        by: roundNum((t.yOffset !== null ? t.yOffset : tRadius * (t.yOffsetScale || 0)) * sizeMult, 1),
        mr: t.hideMount ? 0 : roundNum((t.mountRadius !== null ? t.mountRadius : tRadius * (t.mountRadiusScale ?? 0.38)) * sizeMult, 1),
        c: t.fillColor || '#999999',
        sc: t.strokeColor || '#727272',
        sw: t.strokeWidth ?? 2.3
      };
    }
    if (proj.isMissile && proj.missileTurrets && proj.missileTurrets.length > 0) {
      const mts = proj.missileTurrets;
      const mtOut = new Array(mts.length);
      for (let i = 0; i < mts.length; i++) {
        const mt = mts[i];
        mtOut[i] = {
          w: mt.width,
          fw: mt.frontWidth,
          len: roundNum(Math.max(proj.radius + 2, proj.radius + mt.protrudeLength - (mt.recoilOffset || 0)), 1),
          ao: roundNum(mt.angleOffset || 0, 2),
          bx: mt.xOffset || 0,
          by: mt.yOffset || 0,
          c: mt.fillColor || '#999999',
          sc: mt.strokeColor || '#727272',
          sw: mt.strokeWidth || 3,
          lj: mt.lineJoin || 'round'
        };
      }
      out.mt = mtOut;
    }
    return out;
  }

  _serializeDrone(d, ownerId = null) {
    const sides = d.sides ?? 3;
    const shape = d.shape || (sides === 0 ? 'circle' : 'polygon');
    const out = {
      id: this._netId(d),
      x: roundNum(d.x, 1),
      y: roundNum(d.y, 1),
      a: roundNum(d.angle || 0, 2),
      r: roundNum(d.radius, 1),
      c: d.color,
      sc: d.strokeColor
    };
    if (Math.abs(d.aimAngle || 0) >= 0.005) out.aa = roundNum(d.aimAngle || 0, 2);
    if (d.strokeWidth != null && Math.abs(d.strokeWidth - 3) >= 0.05) out.sw = roundNum(d.strokeWidth, 1);
    if (shape !== (sides === 0 ? 'circle' : 'polygon')) out.sh = shape;
    if (sides !== 3) out.sd = sides;
    const defaultIr = sides === 3 ? 0.28 : (sides === 4 ? 0.36 : 0.45);
    if (d.innerRadiusRatio !== undefined && Math.abs(d.innerRadiusRatio - defaultIr) >= 0.01) {
      out.ir = roundNum(d.innerRadiusRatio, 2);
    }
    if (d.angleOffset) out.ao = roundNum(d.angleOffset, 2);
    if (Math.abs(d.spinAngle || 0) >= 0.005) out.sa = roundNum(d.spinAngle || 0, 2);
    if (d.cloakAlpha !== undefined && d.cloakAlpha < 0.99) out.ca = roundNum(d.cloakAlpha, 2);
    if (ownerId) out.oid = ownerId;
    if (d.isMinion) out.mn = 1;
    if (Math.abs(d.vx || 0) >= 1) out.vx = Math.round(d.vx);
    if (Math.abs(d.vy || 0) >= 1) out.vy = Math.round(d.vy);
    if (d.spinSpeed && Math.abs(d.spinSpeed) >= 0.02) out.va = roundNum(d.spinSpeed, 2);
    if (Array.isArray(d.vertices) && d.vertices.length >= 3) out.v = d.vertices;
    if (d.lineJoin && d.lineJoin !== 'round') out.lj = d.lineJoin;
    if (d.isDying) {
      out.dy = 1;
      out.da = roundNum(Math.max(0, 1 - (d.deathTimer / Math.max(0.01, d.deathDuration))), 2);
    }
    if (d.turrets && d.turrets.length > 0) {
      const dTurrets = d.turrets;
      const tsOut = new Array(dTurrets.length);
      for (let i = 0; i < dTurrets.length; i++) {
        const t = dTurrets[i];
        const sizeMult = t.sizeMultiplier ?? 1.0;
        const mountXOff = (t.mountXOffset !== null ? t.mountXOffset : d.radius * (t.mountXOffsetScale || 0)) * sizeMult;
        const mountYOff = (t.mountYOffset !== null ? t.mountYOffset : d.radius * (t.mountYOffsetScale || 0)) * sizeMult;
        const backW = (t.width !== null ? t.width : d.radius * t.widthScale) * sizeMult;
        const frontW = (t.frontWidth !== null ? t.frontWidth : (t.width !== null ? t.width : d.radius * t.frontWidthScale)) * sizeMult;
        const baseLen = (t.length !== null ? t.length : d.radius * t.lengthScale) * sizeMult;
        const recoil = Math.min(d.radius * (t.maxRecoilRatio ?? 0.32), t.recoilOffset || 0);
        tsOut[i] = {
          ia: t.isAutoTurret ? 1 : 0,
          hm: t.hideMount ? 1 : 0,
          ly: t.layer ?? (t.isAutoTurret ? 1 : -1),
          mx: roundNum(mountXOff, 1),
          my: roundNum(mountYOff, 1),
          bw: roundNum(backW, 1),
          fw: roundNum(frontW, 1),
          len: roundNum(Math.max(d.radius * (t.isAutoTurret ? 0.45 : 0.55), baseLen - recoil), 1),
          bx: roundNum((t.xOffset !== null ? t.xOffset : d.radius * (t.xOffsetScale || 0)) * sizeMult, 1),
          by: roundNum((t.yOffset !== null ? t.yOffset : d.radius * (t.yOffsetScale || 0)) * sizeMult, 1),
          da: roundNum(t.isAutoTurret ? (t.aimAngle ?? (d.angle + (t.angleOffset || 0))) : (d.aimAngle + (t.angleOffset || 0)), 2),
          mr: (t.isAutoTurret && !t.hideMount) ? roundNum((t.mountRadius !== null ? t.mountRadius : d.radius * (t.mountRadiusScale ?? 0.42)) * sizeMult, 1) : 0,
          c: t.fillColor || '#999999',
          sc: t.strokeColor || '#727272',
          sw: t.strokeWidth ?? 2.5
        };
      }
      out.ts = tsOut;
    }
    return out;
  }

  getSnapshot() {
    return this.buildSharedWorldSnapshot();
  }

  prepareSnapshotFrame() {
    return this.buildSharedWorldSnapshot();
  }

  buildClientSnapshotFromFrame(frame, playerId, viewHint = null, opts = {}) {
    if (!frame) return { snapshot: null, aoi: null };
    const p = this.players.get(playerId);
    const now = Date.now();
    const hintFresh = Boolean(
      viewHint &&
      Number.isFinite(viewHint.x) &&
      Number.isFinite(viewHint.y) &&
      (now - (viewHint.updatedAt || 0)) < 4500
    );

    let cx = 0;
    let cy = 0;
    if (hintFresh) {
      cx = viewHint.x;
      cy = viewHint.y;
    } else if (p && !p.isSpectating && Number.isFinite(p.x) && Number.isFinite(p.y)) {
      cx = p.x;
      cy = p.y;
    } else {
      for (let i = 0; i < this.playersOrder.length; i++) {
        const pl = this.playersOrder[i];
        if (pl && !pl.isSpectating && !pl.dead && !pl.destroyed) {
          cx = pl.x;
          cy = pl.y;
          break;
        }
      }
    }

    const isMobile = Boolean(opts.isMobile);
    const padX = isMobile ? 420 : 560;
    const padY = isMobile ? 380 : 520;
    const minHalfW = isMobile ? 1250 : 1550;
    const minHalfH = isMobile ? 950 : 1150;
    const halfW = Math.max(minHalfW, Math.min(2900, (hintFresh ? (viewHint.halfW || 1300) : 1450) + padX));
    const halfH = Math.max(minHalfH, Math.min(2300, (hintFresh ? (viewHint.halfH || 900) : 1050) + padY));

    const minX = cx - halfW;
    const maxX = cx + halfW;
    const minY = cy - halfH;
    const maxY = cy + halfH;

    const filterInAoi = (list, extraPad = 0) => {
      if (!Array.isArray(list) || list.length === 0) return [];
      const x0 = minX - extraPad;
      const x1 = maxX + extraPad;
      const y0 = minY - extraPad;
      const y1 = maxY + extraPad;
      const out = [];
      for (let i = 0; i < list.length; i++) {
        const item = list[i];
        if (!item) continue;
        if (item.x >= x0 && item.x <= x1 && item.y >= y0 && item.y <= y1) {
          out.push(item);
        }
      }
      return out;
    };

    const rawEnemies = frame.enemies || [];
    const enemies = [];
    const includeLastEnemies = Boolean(frame.le);
    const ex0 = minX - 240;
    const ex1 = maxX + 240;
    const ey0 = minY - 240;
    const ey1 = maxY + 240;
    for (let i = 0; i < rawEnemies.length; i++) {
      const e = rawEnemies[i];
      if (!e) continue;
      if (
        e.ib ||
        (includeLastEnemies && !e.ibm && !e.ibd && !e.dy) ||
        (e.x >= ex0 && e.x <= ex1 && e.y >= ey0 && e.y <= ey1)
      ) {
        enemies.push(e);
      }
    }

    const snapshot = {
      ...frame,
      shapes: filterInAoi(frame.shapes, 160),
      enemies,
      enemyBullets: filterInAoi(frame.enemyBullets, 120),
      projectiles: filterInAoi(frame.projectiles, 120),
      drones: filterInAoi(frame.drones, 140)
    };

    return {
      snapshot,
      aoi: { cx, cy, halfW, halfH }
    };
  }

  buildSharedWorldSnapshot() {
    const projectiles = [];
    const drones = [];

    const players = new Array(this.playersOrder.length);
    for (let pi = 0; pi < this.playersOrder.length; pi++) {
      const p = this.playersOrder[pi];
      if (!p.isSpectating && !p.dead && !p.destroyed) {
        const wsProj = p.weaponSys.projectiles;
        if (wsProj) {
          for (let i = 0; i < wsProj.length; i++) {
            if (!wsProj[i].destroyed) projectiles.push(this._serializeProjectile(wsProj[i], p.id));
          }
        }
        const wsDrones = p.weaponSys.drones;
        if (wsDrones) {
          for (let i = 0; i < wsDrones.length; i++) {
            if (!wsDrones[i].destroyed) drones.push(this._serializeDrone(wsDrones[i], p.id));
          }
        }
      }

      const rawTs = p.weaponSys.turretStates;
      const tsLen = rawTs ? rawTs.length : 0;
      let ts = null;
      if (tsLen > 0) {
        let hasNonDefaultTs = false;
        const tsArr = new Array(tsLen);
        for (let i = 0; i < tsLen; i++) {
          const st = rawTs[i];
          const rec = roundNum(st.recoilOffset || 0, 1);
          const wa = st.worldAngle != null ? roundNum(st.worldAngle, 2) : null;
          if (rec !== 0 || wa !== null) hasNonDefaultTs = true;
          tsArr[i] = [rec, wa];
        }
        if (hasNonDefaultTs) ts = tsArr;
      }

      const playerOut = {
        id: p.id,
        name: p.name,
        x: roundNum(p.x, 1),
        y: roundNum(p.y, 1),
        a: roundNum(p.angle, 3),
        r: roundNum(p.radius, 1),
        hp: Number.isFinite(p.hp) ? roundNum(p.hp, 1) : 999999,
        mhp: Number.isFinite(p.maxHp) ? Math.round(p.maxHp) : 999999,
        ch: p.activeChassis,
        lvl: p.level,
        stats: { ...p.stats },
        fc: p.fillColor,
        sc: p.strokeColor
      };
      if (p.isHost) playerOut.isHost = true;
      if (p.isGuest) playerOut.isGuest = 1;
      if (Math.abs(p.vx || 0) >= 0.5) playerOut.vx = roundNum(p.vx, 1);
      if (Math.abs(p.vy || 0) >= 0.5) playerOut.vy = roundNum(p.vy, 1);
      if (p.godMode) playerOut.gm = 1;
      if (p.statPoints) playerOut.statPoints = p.statPoints;
      if (p.profile?.activeColor && p.profile.activeColor !== 'default') playerOut.ac = p.profile.activeColor;
      if (p.outerArmorTime) playerOut.oat = roundNum(p.outerArmorTime, 2);
      if (p.outerArmorAngle) playerOut.oaa = roundNum(p.outerArmorAngle, 2);
      if (p.weaponSys?.heat > 0.05) playerOut.wh = roundNum(p.weaponSys.heat, 1);
      if (p.weaponSys?.isOverheated) playerOut.oh = 1;
      if (p.cloakAlpha != null && p.cloakAlpha < 0.99) playerOut.ca = roundNum(p.cloakAlpha, 2);
      if (p.iFrameTimer > 0) playerOut.ifm = 1;
      if (p.flashTimer > 0) playerOut.ft = roundNum(p.flashTimer, 2);
      if (p.dashTimer > 0) {
        playerOut.dt = roundNum(p.dashTimer, 2);
        playerOut.dd = roundNum(p.dashDuration || 0.45, 2);
      }
      if (p.isDowned) {
        playerOut.dn = 1;
        playerOut.dnt = roundNum(p.downedTimer, 1);
      }
      if (p.reviveProgress > 0) playerOut.rvp = roundNum(p.reviveProgress, 2);
      if (p.isBeingRevived) playerOut.rvb = 1;
      if (p.isSpawning) {
        playerOut.spw = 1;
        playerOut.sps = roundNum(p.spawnScale, 2);
        playerOut.spa = roundNum(p.spawnAlpha, 2);
      }
      if (p.isDying) {
        playerOut.dy = 1;
        playerOut.dya = roundNum(p.deathAlpha, 2);
        playerOut.dys = roundNum(p.deathScale, 2);
      }
      if (p.dead) playerOut.dead = 1;
      if (p.destroyed) playerOut.destroyed = 1;
      if (p.isSpectating) {
        playerOut.spec = 1;
        if (p.spectateReason) playerOut.specR = p.spectateReason;
      }
      if (p.respawnAtWave) playerOut.respW = p.respawnAtWave;
      if (p.chatTimer > 0 && p.chatText) {
        playerOut.ct = p.chatText;
        playerOut.ctm = roundNum(p.chatTimer, 2);
        playerOut.cd = roundNum(p.chatDuration || 3.6, 2);
      }
      if (ts) playerOut.ts = ts;
      if (p.profile?.activeColor === 'custom' && p.profile?.customColorConfig?.mode === 'gradient') {
        playerOut.ccc = p.profile.customColorConfig;
      }
      if (CONFIG.CHASSIS[p.activeChassis]?.realTankPhysics) {
        playerOut.ha = roundNum(Number.isFinite(p.hullAngle) ? p.hullAngle : p.angle, 3);
        playerOut.tl = roundNum(p.trackOffsetL || 0, 1);
        playerOut.tr = roundNum(p.trackOffsetR || 0, 1);
      }
      players[pi] = playerOut;
    }

    const rawAllies = this.waveMgr.allies || [];
    const allies = [];
    for (let ai = 0; ai < rawAllies.length; ai++) {
      const a = rawAllies[ai];
      if (!a || a.destroyed) continue;
      const aProj = a.weaponSys?.projectiles;
      if (aProj) {
        for (let i = 0; i < aProj.length; i++) {
          if (!aProj[i].destroyed) projectiles.push(this._serializeProjectile(aProj[i], a.unitId));
        }
      }
      const aDrones = a.weaponSys?.drones;
      if (aDrones) {
        for (let i = 0; i < aDrones.length; i++) {
          if (!aDrones[i].destroyed) drones.push(this._serializeDrone(aDrones[i], a.unitId));
        }
      }

      const rawTs = a.weaponSys?.turretStates;
      const tsLen = rawTs ? rawTs.length : 0;
      let ts = null;
      if (tsLen > 0) {
        let hasNonDefaultTs = false;
        const tsArr = new Array(tsLen);
        for (let i = 0; i < tsLen; i++) {
          const st = rawTs[i];
          const rec = roundNum(st.recoilOffset || 0, 1);
          const wa = st.worldAngle != null ? roundNum(st.worldAngle, 2) : null;
          if (rec !== 0 || wa !== null) hasNonDefaultTs = true;
          tsArr[i] = [rec, wa];
        }
        if (hasNonDefaultTs) ts = tsArr;
      }

      const out = {
        id: a.unitId,
        name: a.name,
        x: roundNum(a.x, 1),
        y: roundNum(a.y, 1),
        a: roundNum(a.angle, 2),
        r: roundNum(a.radius, 1),
        hp: Number.isFinite(a.hp) ? roundNum(a.hp, 1) : 999999,
        mhp: Number.isFinite(a.maxHp) ? Math.round(a.maxHp) : 999999,
        ch: a.activeChassis,
        lvl: a.level,
        fc: a.fillColor,
        sc: a.strokeColor,
        task: a.currentTask || 'IDLE',
        stats: { ...a.stats }
      };
      if (CONFIG.CHASSIS[a.activeChassis]?.realTankPhysics) {
        out.ha = roundNum(Number.isFinite(a.hullAngle) ? a.hullAngle : a.angle, 2);
        out.tl = roundNum(a.trackOffsetL || 0, 1);
        out.tr = roundNum(a.trackOffsetR || 0, 1);
      }
      if (a.godMode) out.gm = 1;
      if (a.outerArmorTime) out.oat = roundNum(a.outerArmorTime, 2);
      if (a.outerArmorAngle) out.oaa = roundNum(a.outerArmorAngle, 2);
      if (a.weaponSys?.heat > 0.05) out.wh = roundNum(a.weaponSys.heat, 1);
      if (a.weaponSys?.isOverheated) out.oh = 1;
      if (a.cloakAlpha != null && a.cloakAlpha < 0.99) out.ca = roundNum(a.cloakAlpha, 2);
      if (a.iFrameTimer > 0) out.ifm = 1;
      if (a.flashTimer > 0) out.ft = roundNum(a.flashTimer, 2);
      if (a.dashTimer > 0) {
        out.dt = roundNum(a.dashTimer, 2);
        out.dd = roundNum(a.dashDuration || 0.45, 2);
      }
      if (a.isDowned) {
        out.dn = 1;
        out.dnt = roundNum(a.downedTimer || 0, 1);
      }
      if (a.reviveProgress > 0) out.rvp = roundNum(a.reviveProgress, 2);
      if (a.isBeingRevived) out.rvb = 1;
      if (a.dead) out.dead = 1;
      if (a.isDying) {
        out.dy = 1;
        out.da = roundNum(Math.max(0, 1 - (a.deathTimer / Math.max(0.01, a.deathDuration))), 2);
      }
      if (a.respawnAtWave) out.respW = a.respawnAtWave;
      if (a.chatTimer > 0 && a.chatText) {
        out.ct = a.chatText;
        out.ctm = roundNum(a.chatTimer, 2);
        out.cd = roundNum(a.chatDuration || 2.1, 2);
      }
      if (a.moraleState && a.moraleState !== 'NORMAL') out.ms = a.moraleState;
      if (a.orderedEvolution) out.oe = a.orderedEvolution;
      if (ts) out.ts = ts;
      if (Math.abs(a.vx || 0) >= 1) out.vx = Math.round(a.vx);
      if (Math.abs(a.vy || 0) >= 1) out.vy = Math.round(a.vy);
      allies.push(out);
    }

    const rawShapes = this.waveMgr.shapes || [];
    const shapeTypes = CONFIG.SHAPES?.types;
    const shapes = [];
    for (let si = 0; si < rawShapes.length; si++) {
      const s = rawShapes[si];
      if (!s || s.destroyed) continue;
      const cfg = shapeTypes?.[s.type];
      const out = {
        id: this._netId(s),
        t: s.type,
        x: roundNum(s.x, 1),
        y: roundNum(s.y, 1),
        r: roundNum(s.radius, 1)
      };
      if (Math.abs(s.angle || 0) >= 0.005) out.a = roundNum(s.angle, 2);
      const cfgHp = cfg?.hp ?? 0;
      const hasCustomMaxHp = !cfg || Math.abs((s.maxHp || 0) - cfgHp) >= 0.1;
      if (hasCustomMaxHp) out.mhp = roundNum(s.maxHp, 1);
      if (s.hp < (s.maxHp || 0) - 0.05) out.hp = roundNum(s.hp, 1);
      if (s.flashTimer > 0) out.ft = roundNum(s.flashTimer, 2);
      if (s.isDying) {
        out.dy = 1;
        out.da = roundNum(Math.max(0, 1 - (s.deathTimer / Math.max(0.01, s.deathDuration))), 2);
      }
      if (s.mutation) out.mu = s.mutation;
      if (s.isCrasher) out.cr = 1;
      if (Math.abs(s.vx || 0) >= 0.5) out.vx = Math.round(s.vx);
      if (Math.abs(s.vy || 0) >= 0.5) out.vy = Math.round(s.vy);
      if (Math.abs(s.rotSpeed || 0) >= 0.02) out.va = roundNum(s.rotSpeed, 2);
      shapes.push(out);
    }

    const rawEnemies = this.waveMgr.enemies || [];
    const enemies = [];
    for (let ei = 0; ei < rawEnemies.length; ei++) {
      const e = rawEnemies[ei];
      if (!e || e.destroyed) continue;
      const eCfg = CONFIG.ENEMIES?.[e.archetypeKey];

      const rawRe = e.barrelRecoilOffsets;
      const reLen = rawRe ? rawRe.length : 0;
      let re = null;
      if (reLen > 0) {
        let hasRecoil = false;
        const reArr = new Array(reLen);
        for (let i = 0; i < reLen; i++) {
          const val = roundNum(rawRe[i] || 0, 1);
          if (val !== 0) hasRecoil = true;
          reArr[i] = val;
        }
        if (hasRecoil) re = reArr;
      }

      const rawTs = e.turretStates;
      const tsLen = rawTs ? rawTs.length : 0;
      let ts = null;
      if (tsLen > 0) {
        const tsArr = new Array(tsLen);
        for (let i = 0; i < tsLen; i++) {
          const st = rawTs[i];
          tsArr[i] = st.worldAngle != null ? roundNum(st.worldAngle, 2) : null;
        }
        ts = tsArr;
      }

      const out = {
        id: e.unitId,
        k: e.archetypeKey,
        x: roundNum(e.x, 1),
        y: roundNum(e.y, 1),
        a: roundNum(e.angle, 2),
        r: roundNum(e.radius, 1),
        hp: roundNum(e.hp, 1),
        mhp: Math.round(e.maxHp)
      };
      if (e.color && e.color !== eCfg?.color) out.c = e.color;
      if (e.stroke && e.stroke !== eCfg?.stroke) out.sc = e.stroke;
      if (e.outerArmorAngle) out.oaa = roundNum(e.outerArmorAngle, 2);
      if (e.outerArmorTime) out.oat = roundNum(e.outerArmorTime, 2);
      if (e.cloakAlpha != null && e.cloakAlpha < 0.99) out.ca = roundNum(e.cloakAlpha, 2);
      if (e.flashTimer > 0) out.ft = roundNum(e.flashTimer, 2);
      if (e.isDying) {
        out.dy = 1;
        out.da = roundNum(Math.max(0, 1 - (e.deathTimer / Math.max(0.01, e.deathDuration))), 2);
      }
      if (e.dashTimer > 0) {
        out.dt = roundNum(e.dashTimer, 2);
        out.dd = roundNum(e.dashDuration || 0.34, 2);
      }
      if (e.weaponHeat > 0.05) out.wh = roundNum(e.weaponHeat, 1);
      if (e.isOverheated) out.oh = 1;
      if (e.isReloadingMag) {
        out.rm = 1;
        out.rt = roundNum(e.magReloadTimer || 0, 2);
        out.rd = roundNum(e.magReloadDuration || 0, 2);
      }
      if (re) out.re = re;
      if (ts) out.ts = ts;
      if (e.isBoss) out.ib = 1;
      if (e.isBossMinion) out.ibm = 1;
      if (e.isBossDrone) out.ibd = 1;
      if (e.isBurningDeath) {
        out.brn = 1;
        out.bt = roundNum(e.deathTimer || 0, 2);
        out.bd = roundNum(e.deathDuration || 10.0, 2);
        out.bs = Math.round(e.burnSeed || 0);
      }
      if (Math.abs(e.vx || 0) >= 1) out.vx = Math.round(e.vx);
      if (Math.abs(e.vy || 0) >= 1) out.vy = Math.round(e.vy);
      if (e.shieldTurretStates && e.shieldTurretStates.length > 0) {
        const rawSts = e.shieldTurretStates;
        const sts = new Array(rawSts.length);
        for (let i = 0; i < rawSts.length; i++) {
          const st = rawSts[i];
          sts[i] = [
            roundNum(st.recoilOffset || 0, 1),
            st.worldAngle != null ? roundNum(st.worldAngle, 2) : null
          ];
        }
        out.sts = sts;
      }
      if (e.chatTimer > 0 && e.chatText) {
        out.ct = e.chatText;
        out.ctm = roundNum(e.chatTimer, 2);
        out.cd = roundNum(e.chatDuration || 2.2, 2);
        out.ms = e.moraleState || 'NORMAL';
        if (e.isRetreating) out.ret = 1;
        if (e.isLastStand) out.ls = 1;
      }
      enemies.push(out);
    }

    const rawEBullets = this.waveMgr.enemyBullets || [];
    const enemyBullets = [];
    for (let i = 0; i < rawEBullets.length; i++) {
      const b = rawEBullets[i];
      if (b && !b.destroyed) enemyBullets.push(this._serializeProjectile(b));
    }

    const remainingEnemies = this.waveMgr.getRemainingEnemyCount();
    const lastEnemyPointers = Boolean(
      !this.waveMgr.isBreak &&
      !this.waveMgr.isPreWaveBriefing &&
      !this.waveMgr.aresIntroState &&
      (this.waveMgr.graceTimer || 0) <= 0 &&
      (this.waveMgr.enemyQueue?.length || 0) === 0 &&
      (this.waveMgr.pendingBossQueue?.length || 0) === 0 &&
      remainingEnemies > 0 &&
      remainingEnemies <= 5
    );

    return {
      t: this.simTime,
      seq: this.tickSeq,
      wave: this.waveMgr.waveNumber,
      isPreWaveBriefing: Boolean(this.waveMgr.isPreWaveBriefing),
      briefingElapsed: this.waveMgr.isPreWaveBriefing ? roundNum(this.waveMgr.preWaveBriefingTimer || 0, 2) : 0,
      briefingIncludeSquad: Boolean(this._includeSquadBanter),
      bossIntro: this.waveMgr.aresIntroState
        ? {
            profile: this.waveMgr.aresIntroState.profile || 'ares',
            elapsed: roundNum(this.waveMgr.aresIntroState.elapsed || 0, 2)
          }
        : null,
      isBreak: this.waveMgr.isBreak,
      breakTimer: roundNum(this.waveMgr.breakTimer || 0, 1),
      graceTimer: roundNum(this.waveMgr.graceTimer || 0, 1),
      remainingEnemies,
      ...(lastEnemyPointers ? { le: 1 } : {}),
      score: Math.floor(this.waveMgr.score || 0),
      squadStance: this.squadStance,
      allowAI: this.allowAI,
      gameMode: this.gameMode,
      isPaused: Boolean(this.waveMgr.isPaused),
      allyGodMode: Boolean(this.allyGodMode),
      terrainSeed: this.terrainSeed,
      players,
      allies,
      shapes,
      enemies,
      enemyBullets,
      projectiles,
      drones
    };
  }

  buildSelfState(playerId) {
    const p = this.players.get(playerId);
    if (!p) return null;
    return {
      id: p.id,
      isHost: p.isHost,
      isGuest: Boolean(p.isGuest),
      name: p.name,
      level: p.level,
      xp: Math.round(p.xp),
      xpToNext: Math.round(p.xpToNext),
      statPoints: p.statPoints,
      stats: { ...p.stats },
      activeChassis: p.activeChassis,
      godMode: Boolean(p.godMode),
      lastEvolvedMilestone: p.lastEvolvedMilestone,
      ignoredMilestone: p.ignoredMilestone,
      isSpawning: Boolean(p.isSpawning),
      isDying: Boolean(p.isDying),
      isDowned: p.isDowned,
      downedTimer: roundNum(p.downedTimer || 0, 1),
      isBeingRevived: p.isBeingRevived,
      reviveProgress: roundNum(p.reviveProgress || 0, 2),
      activeReviveTargetName: p.activeReviveTargetName || '',
      activeReviveProgress: roundNum(p.activeReviveProgress || 0, 2),
      isSpectating: p.isSpectating,
      spectateReason: p.spectateReason,
      respawnAtWave: p.respawnAtWave || 0,
      activeColor: p.profile?.activeColor || 'default',
      customColorConfig: p.profile?.customColorConfig || null,
      fillColor: p.fillColor,
      strokeColor: p.strokeColor,
      kills: p.kills,
      ackSeq: p.processedInputSeq || 0,
      acc: roundNum(p.accel || CONFIG.PLAYER.acceleration, 1),
      availableEvolutions: p.isSpectating ? [] : getAvailableEvolutions(p.level, p.activeChassis, null),
      weaponHud: this._serializeWeaponHud(p)
    };
  }
}
