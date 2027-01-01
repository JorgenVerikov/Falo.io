import { CONFIG } from '../core/config.js';
import { ResourceShape, EnemyUnit, Particle } from '../entities/enemy.js';
import { createAmmoRackExplosionBullet } from '../entities/weapons.js';
import { AllyTank } from '../entities/allyTank.js';
import { AllyCommunicationSystem } from '../entities/allyComms.js';
import { PhysicsSystem } from './physics.js';
import { SpatialHashGrid } from './spatialGrid.js';
import { sampleRiverField } from '../core/terrainRenderer.js';

export const STORY_FINAL_WAVE = 90;

let _cachedShapeTypesRef = null;
let _cachedShapeKeys = [];
let _cachedShapeWeights = [];
let _cachedShapeTotalWeight = 0;

function getShapeSpawnWeightMeta() {
  const types = CONFIG.SHAPES?.types;
  if (_cachedShapeTypesRef !== types) {
    _cachedShapeTypesRef = types;
    const keys = types ? Object.keys(types) : [];
    const weights = new Array(keys.length);
    let total = 0;
    for (let i = 0; i < keys.length; i++) {
      const w = (types[keys[i]] && types[keys[i]].spawnWeight) || 1.0;
      weights[i] = w;
      total += w;
    }
    _cachedShapeKeys = keys;
    _cachedShapeWeights = weights;
    _cachedShapeTotalWeight = total;
  }
  return { keys: _cachedShapeKeys, weights: _cachedShapeWeights, totalWeight: _cachedShapeTotalWeight };
}

export class WaveManager {
  constructor() {
    this.waveNumber = 1;
    this.isBreak = false;
    this.breakTimer = 0;
    this.graceTimer = 0;
    this.score = 0;
    this.isPaused = false;
    this.isMobile = false;
    this.mobileQualityTier = 0;
    this.storage = null;
    this.onEnemyGlossaryUnlock = null;
    this.onEnemyGlossaryMilestone = null;
    this.onEnemyGlossaryProgress = null;
    this.onAchievementsUnlocked = null;
    this.onBossSpawned = null;
    this.onBossDefeated = null;
    this.onAresEntranceStart = null;
    this.onAresEntranceCancelled = null;
    this.onAresEntranceTimeout = null;
    this.onAllyRespawned = null;
    this.onWaveStarted = null;
    this.onWaveBreakStarted = null;
    this.onWaveSkipped = null;
    this.onHumanKilledShape = null;
    this.onHumanKilledEnemy = null;
    this.onAllyKilledShape = null;
    this.onAllyKilledEnemy = null;
    this.onRareShapeDestroyed = null;
    this.onPlayerAccountXp = null;
    this.onEnemyBurningDeath = null;
    this.onAmmoRackExplosion = null;
    this.onStoryVictory = null;
    this._lastPlayer = null;
    this._lastChassisKey = 'basic';
    this._lastExtraCtx = {};

    this.gameMode = 'story';
    this.storyFinalWave = STORY_FINAL_WAVE;
    this.storyVictoryTriggered = false;

    this.enemyQueue = [];
    this.pendingBossQueue = [];
    this._carryoverFromSkip = false;
    this.waveElapsed = 0;
    this.isCurrentWaveBoss = false;
    this.waveSkipDelaySec = 30;
    this.autoSkipWave = false;
    this.aresIntroState = null;
    this.aresIntroMaxWaitSec = 34.0;
    this.mirageIntroMaxWaitSec = 8.0;
    this.isPreWaveBriefing = false;
    this.preWaveBriefingTimer = 0;
    this.preWaveBriefingMaxWaitSec = 64.0;
    this.onPreWaveBriefingComplete = null;
    this.spawnTimer = 0;

    this.shapes = [];
    this._shapesInitialized = false;
    this.enemies = [];
    this.allies = [];
    this.particles = [];
    this.enemyBullets = [];
    this.nextSquadId = 1;

    this._activeHumanEntriesScratch = [];
    this._activeHumanUnitsScratch = [];
    this._livingHumanUnitsScratch = [];
    this._playerProjScratch = [];
    this._enemyAllyListScratch = [];
    this._despawnAnglesScratch = [];
    this._localCountsScratch = [];
    this._exhaustedRefsScratch = [];
    this._refCandidatesScratch = [];
    this._shapeBossScratch = [];
    this._spawnShapeGrid = new SpatialHashGrid(180);
    this._spawnQueryScratch = [];
    this._aiShapeGrid = new SpatialHashGrid(220);
    this._aiEnemyGrid = new SpatialHashGrid(240);
    this._aiProjGrid = new SpatialHashGrid(200);
    this._heavyListScratch = [];
    this._advancingListScratch = [];
    this._coverTankListScratch = [];
    this._operativeListScratch = [];
    this._archetypeMap = new Map();
    this._archetypeArrayPool = [];
    this._activeTrapBulletsScratch = [];
    this._allyCtxScratch = {
      player: null,
      humanPlayers: null,
      allies: null,
      enemies: null,
      shapes: null,
      enemyBullets: null,
      waveMgr: this,
      squadStance: 'AUTO',
      crewLevels: null,
      allyGodMode: false
    };
    this._fallbackAnchor = { x: 0, y: 0, radius: 25 };

    // Do not load or start arena wave until run begins
  }

  refreshShapeGrid() {
    const shapes = this.shapes;
    const grid = this._aiShapeGrid;
    grid.beginFrame();
    for (let i = 0; i < shapes.length; i++) {
      const s = shapes[i];
      if (!s || s.dead || s.destroyed) continue;
      grid.insert(s, s.x, s.y, s.radius || 30, false);
    }
    shapes._spatialGrid = grid;
    shapes._spatialGridLen = shapes.length;
  }

  refreshEnemyGrid() {
    const enemies = this.enemies;
    const grid = this._aiEnemyGrid;
    grid.beginFrame();

    const heavyList = this._heavyListScratch;
    const advancingList = this._advancingListScratch;
    const coverTankList = this._coverTankListScratch;
    const operativeList = this._operativeListScratch;
    heavyList.length = 0;
    advancingList.length = 0;
    coverTankList.length = 0;
    operativeList.length = 0;

    let poolIdx = 0;
    for (const arr of this._archetypeMap.values()) {
      arr.length = 0;
      this._archetypeArrayPool[poolIdx++] = arr;
    }
    this._archetypeMap.clear();
    let poolCursor = 0;

    let livingCount = 0;
    let hasLivingHeavy = false;

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e || e.dead || e.destroyed) continue;

      livingCount++;
      const forceOversize = Boolean(e.isBoss || e.config?.orbitShield);
      grid.insert(e, e.x, e.y, e.radius || 25, forceOversize);

      const key = e.archetypeKey;
      let archList = this._archetypeMap.get(key);
      if (!archList) {
        archList = poolCursor < poolIdx ? this._archetypeArrayPool[poolCursor++] : [];
        archList.length = 0;
        this._archetypeMap.set(key, archList);
      }
      archList.push(e);

      const isHeavy = (key === 'heavy' || key === 'auto_hex');
      if (isHeavy) {
        hasLivingHeavy = true;
        heavyList.push(e);
      }
      if ((key === 'chaser' || key === 'spear' || key === 'basher' || key === 'tri_blade' || key === 'cluster' || key === 'debris' || key === 'fragment' || isHeavy) && !e.isRetreating) {
        advancingList.push(e);
      }
      if (key === 'operative') {
        operativeList.push(e);
      }
      if (
        !e.isRetreating &&
        (isHeavy || key === 'bastion' || key === 'demolisher' || key === 'heavy_tank' || key === 'howitzer' || key === 'ranged' || key === 'suppressor' || key === 'crossfire' || key === 'sapper')
      ) {
        coverTankList.push(e);
      }
    }

    enemies._spatialGrid = grid;
    enemies._spatialGridLen = enemies.length;
    enemies._metaLen = enemies.length;
    enemies._livingCount = livingCount;
    enemies._hasLivingHeavy = hasLivingHeavy;
    enemies._heavyList = heavyList;
    enemies._advancingList = advancingList;
    enemies._coverTankList = coverTankList;
    enemies._operativeList = operativeList;
    enemies._archetypeMap = this._archetypeMap;
  }

  refreshEnemyBulletTraps() {
    const enemyBullets = this.enemyBullets;
    const traps = this._activeTrapBulletsScratch;
    traps.length = 0;
    for (let i = 0; i < enemyBullets.length; i++) {
      const b = enemyBullets[i];
      if (b && !b.dead && b.isTrap) {
        traps.push(b);
      }
    }
    enemyBullets._activeTraps = traps;
    enemyBullets._activeTrapsLen = enemyBullets.length;
  }

  refreshProjGrid(playerProjectiles) {
    if (!playerProjectiles || playerProjectiles.length <= 16) {
      if (playerProjectiles) {
        playerProjectiles._spatialGrid = null;
        playerProjectiles._spatialGridLen = playerProjectiles.length;
      }
      return;
    }
    const grid = this._aiProjGrid;
    grid.beginFrame();
    for (let i = 0; i < playerProjectiles.length; i++) {
      const p = playerProjectiles[i];
      if (!p || p.dead || p.destroyed) continue;
      grid.insert(p, p.x, p.y, p.radius || 10, false);
    }
    playerProjectiles._spatialGrid = grid;
    playerProjectiles._spatialGridLen = playerProjectiles.length;
  }

  clearAll() {
    const hadAresIntro = Boolean(this.aresIntroState);
    this.aresIntroState = null;
    if (hadAresIntro) {
      this.onAresEntranceCancelled?.();
    }
    this.shapes = [];
    this._shapesInitialized = false;
    this.enemies = [];
    this.allies = [];
    this.particles = [];
    this.enemyBullets = [];
    this.enemyQueue = [];
    this.pendingBossQueue = [];
    this._carryoverFromSkip = false;
    this.waveElapsed = 0;
    this.isCurrentWaveBoss = false;
    this.graceTimer = 0;
    this.breakTimer = 0;
    this.spawnTimer = 0;
    this.isBreak = false;
    this.isPreWaveBriefing = false;
    this.preWaveBriefingTimer = 0;
    this.storyVictoryTriggered = false;
    this.score = 0;
  }

  setGameMode(mode = 'story') {
    this.gameMode = mode === 'endless' ? 'endless' : 'story';
    this.storyVictoryTriggered = false;
  }

  beginPreWaveBriefing(maxWaitSec = 64.0) {
    this.waveNumber = 1;
    this.isBreak = false;
    this.breakTimer = 0;
    this.graceTimer = 0;
    this.spawnTimer = 0;
    this.waveElapsed = 0;
    this.isCurrentWaveBoss = false;
    this.storyVictoryTriggered = false;
    this.enemyQueue = [];
    this.pendingBossQueue = [];
    this._carryoverFromSkip = false;
    this.isPreWaveBriefing = true;
    this.preWaveBriefingTimer = 0;
    this.preWaveBriefingMaxWaitSec = Math.max(1, Number(maxWaitSec) || 64.0);
  }

  completePreWaveBriefing(startWaveOne = true) {
    if (!this.isPreWaveBriefing) return false;
    this.isPreWaveBriefing = false;
    this.preWaveBriefingTimer = 0;
    if (startWaveOne) {
      this.startWave(1);
    }
    this.onPreWaveBriefingComplete?.();
    return true;
  }

  spawnAlliesForRun(player, storageData, initialLevel = 1, playerChassis = 'basic', allyGodMode = false) {
    this._lastPlayer = player || this._lastPlayer;
    this._lastChassisKey = playerChassis || 'basic';
    this._lastExtraCtx = {
      ...(this._lastExtraCtx || {}),
      playerLevel: initialLevel,
      crewLevels: storageData?.crewLevels || {},
      allyGodMode: Boolean(allyGodMode)
    };
    this.allies = [];
    const hired = Array.isArray(storageData?.hiredAllies) ? storageData.hiredAllies.slice(0, CONFIG.ALLIES?.maxAllies || 3) : [];
    if (hired.length === 0) return;

    const unlockedChassis = storageData?.unlockedChassis || ['basic'];
    const crewLevels = storageData?.crewLevels || {};
    const allyColor = {
      fill: storageData?.fillColor || player?.fillColor || '#00b2e1',
      stroke: storageData?.strokeColor || player?.strokeColor || '#0083a8'
    };

    const presetSlots = Array.isArray(storageData?.squadEvoSlots) ? storageData.squadEvoSlots : null;
    const activeEntries = [];
    for (let i = 0; i < hired.length; i++) {
      if (hired[i] && hired[i].enabled !== false) {
        activeEntries.push({ cfg: hired[i], slotIdx: i });
      }
    }
    if (activeEntries.length === 0) return;

    for (let k = 0; k < activeEntries.length; k++) {
      const { cfg: slotCfg, slotIdx } = activeEntries[k];
      const angle = ((k - (activeEntries.length - 1) / 2) * 0.95) + Math.PI * 0.85;
      const dist = 120;
      const ax = (player?.x || 0) + Math.cos(angle) * dist;
      const ay = (player?.y || 0) + Math.sin(angle) * dist;

      const ally = new AllyTank(slotCfg, slotIdx, ax, ay, unlockedChassis, allyColor, playerChassis);
      ally.godMode = Boolean(allyGodMode);
      const desiredOrder = slotCfg?.evolutionOrder ?? presetSlots?.[slotIdx] ?? null;
      if (desiredOrder) {
        ally.setOrderedEvolution(desiredOrder, unlockedChassis, crewLevels, Boolean(allyGodMode), playerChassis, this.allies, this.waveNumber);
      }
      ally.syncLevelAndProgression(initialLevel, unlockedChassis, crewLevels, Boolean(allyGodMode), playerChassis, this.allies, this.waveNumber);
      this.allies.push(ally);
    }

    AllyCommunicationSystem.onSpawned(this.allies, player);
  }

  clearShapes() {
    this.shapes = [];
    this._shapesInitialized = false;
  }

  clearEnemies() {
    const hadAresIntro = Boolean(this.aresIntroState);
    this.aresIntroState = null;
    if (hadAresIntro) {
      this.onAresEntranceCancelled?.();
    }
    this.enemies = [];
    this.enemyBullets = [];
    this.pendingBossQueue = [];
  }

  setWaveNumber(waveNum) {
    this.isPreWaveBriefing = false;
    this.preWaveBriefingTimer = 0;
    this.waveNumber = Math.max(1, waveNum);
    this.respawnEligibleAllies(this.waveNumber);
  }

  respawnEligibleAllies(waveNum = this.waveNumber) {
    if (!Array.isArray(this.allies) || this.allies.length === 0) return [];
    const entries = Array.isArray(this._lastExtraCtx?.humanEntries) ? this._lastExtraCtx.humanEntries : null;
    let player = this._lastPlayer;
    if (entries && entries.length > 0) {
      let fallbackAlive = null;
      let aliveStanding = null;
      for (let i = 0; i < entries.length; i++) {
        const e = entries[i];
        const u = e && e.unit;
        if (!u || e.isSpectating || u.dead || u.isDying) continue;
        if (!fallbackAlive) fallbackAlive = u;
        if (!u.isDowned) {
          aliveStanding = u;
          break;
        }
      }
      if (aliveStanding) player = aliveStanding;
      else if (fallbackAlive) player = fallbackAlive;
    }
    if (!player || player.dead || player.isDying || player.isSpectating) return [];

    const storageData = this._lastExtraCtx?.hostStorageData || this.storage?.data || {};
    const unlockedChassis = storageData.unlockedChassis || ['basic'];
    const crewLevels = this._lastExtraCtx?.crewLevels || storageData.crewLevels || {};
    const playerLevel = this._lastExtraCtx?.playerLevel || 1;
    const playerChassis = this._lastChassisKey || 'basic';
    const respawned = [];

    for (let i = 0; i < this.allies.length; i++) {
      const ally = this.allies[i];
      if (!ally) continue;
      if (!(ally.dead || ally.destroyed)) continue;
      if (ally.respawnAtWave == null || waveNum < ally.respawnAtWave) continue;

      const angle = ((i - (this.allies.length - 1) / 2) * 0.95) + Math.PI * 0.85;
      const dist = 125;
      const ax = (player.x || 0) + Math.cos(angle) * dist;
      const ay = (player.y || 0) + Math.sin(angle) * dist;
      const hostFill = storageData?.fillColor || (entries ? null : player?.fillColor);
      const hostStroke = storageData?.strokeColor || (entries ? null : player?.strokeColor);
      if (hostFill) {
        ally.setColorTheme(hostFill, hostStroke);
      }
      ally.godMode = Boolean(this._lastExtraCtx?.allyGodMode || ally.godMode);
      ally.respawn(ax, ay, this, unlockedChassis, crewLevels, playerLevel, playerChassis, this.allies);
      respawned.push(ally);
    }

    if (respawned.length > 0) {
      AllyCommunicationSystem.onUnitRevived(respawned[0], this.allies, false, player);
      this.onAllyRespawned?.(respawned, waveNum);
    }
    return respawned;
  }

  spawnEnemy(player, archetype = 'chaser', count = 1) {
    const cfg = CONFIG.ENEMIES[archetype];
    if (cfg && Array.isArray(cfg.squadSizes) && cfg.squadSizes.length > 0) {
      if (count === 1) {
        return this.spawnEnemySquad(player, archetype);
      }
      let remaining = count;
      let totalSpawned = 0;
      while (remaining > 0) {
        const chunk = Math.min(6, remaining);
        totalSpawned += this.spawnEnemySquad(player, archetype, chunk);
        remaining -= chunk;
      }
      return totalSpawned;
    }

    for (let i = 0; i < count; i++) {
      this.spawnSingleEnemy(player, archetype);
    }
    return count;
  }

  spawnShape(player, shapeType = 'square', count = 1, nearPlayer = true, mutationOpts = undefined) {
    const minR = CONFIG.SHAPES.minSpawnDist ?? 380;
    const maxR = Math.max(minR + 100, CONFIG.SHAPES.maxSpawnDist ?? 2800);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = nearPlayer
        ? (60 + Math.random() * 140)
        : Math.sqrt(minR * minR + Math.random() * (maxR * maxR - minR * minR));
      const x = (player ? player.x : 0) + Math.cos(angle) * dist;
      const y = (player ? player.y : 0) + Math.sin(angle) * dist;
      this.shapes.push(new ResourceShape(x, y, shapeType, mutationOpts));
    }
  }

  startWave(waveNum) {
    this.isPreWaveBriefing = false;
    this.preWaveBriefingTimer = 0;
    this.waveNumber = waveNum;
    this.isBreak = false;
    this.waveElapsed = 0;
    this.isCurrentWaveBoss = false;
    const keepCarryover = Boolean(this._carryoverFromSkip);
    this._carryoverFromSkip = false;
    if (!keepCarryover) {
      this.enemyQueue = [];
      this.pendingBossQueue = [];
      this.spawnTimer = 0;
    }
    this.respawnEligibleAllies(waveNum);

    const graceInterval = (CONFIG.WAVE && CONFIG.WAVE.graceInterval) ? CONFIG.WAVE.graceInterval : 5;
    const graceDuration = (CONFIG.WAVE && CONFIG.WAVE.graceDuration) ? CONFIG.WAVE.graceDuration : 20.0;
    const isGraceWave = (waveNum > 1) && (waveNum % graceInterval === 0);

    if (isGraceWave) {
      this.graceTimer = graceDuration;
    } else {
      this.graceTimer = 0;
    }

    const totalEnemies = this.getWaveTotalEnemies(this.waveNumber);

    // Dynamic enemy eligibility check reading directly from CONFIG.ENEMIES (excluding bosses)
    const availableArchetypes = Object.keys(CONFIG.ENEMIES).filter(key => {
      const cfg = CONFIG.ENEMIES[key];
      if (!cfg || cfg.isBoss) return false;
      if (cfg.spawnWeight !== undefined && cfg.spawnWeight <= 0) return false;
      const minW = cfg.minWave || 1;
      return this.waveNumber >= minW;
    });

    // Queue one random boss strictly designated for this exact wave
    const eligibleBosses = Object.keys(CONFIG.ENEMIES).filter(key => {
      const cfg = CONFIG.ENEMIES[key];
      if (!cfg || !cfg.isBoss) return false;
      const designatedWave = cfg.designatedWave ?? cfg.minWave ?? cfg.bossWaveInterval ?? 15;
      return this.waveNumber === designatedWave;
    });
    if (eligibleBosses.length > 0) {
      this.isCurrentWaveBoss = true;
      const chosenBoss = eligibleBosses[Math.floor(Math.random() * eligibleBosses.length)];
      this.pendingBossQueue.push(chosenBoss);
    } else if (this.gameMode === 'endless' && this.waveNumber > 80 && this.waveNumber % 15 === 0) {
      const allBosses = Object.keys(CONFIG.ENEMIES).filter(key => {
        const cfg = CONFIG.ENEMIES[key];
        return Boolean(cfg && cfg.isBoss);
      });
      if (allBosses.length > 0) {
        this.isCurrentWaveBoss = true;
        const chosenBoss = allBosses[Math.floor(Math.random() * allBosses.length)];
        this.pendingBossQueue.push(chosenBoss);
      }
    }

    // Dynamic weighted selection for enemies using spawnWeight (matching shape spawn structure)
    let totalSpawnWeight = 0;
    availableArchetypes.forEach(key => {
      const sw = (CONFIG.ENEMIES[key].spawnWeight !== undefined) ? CONFIG.ENEMIES[key].spawnWeight : 1.0;
      totalSpawnWeight += sw;
    });

    for (let i = 0; i < totalEnemies; i++) {
      let rand = Math.random() * totalSpawnWeight;
      let selected = availableArchetypes[0] || 'chaser';

      for (const key of availableArchetypes) {
        const sw = (CONFIG.ENEMIES[key].spawnWeight !== undefined) ? CONFIG.ENEMIES[key].spawnWeight : 1.0;
        if (rand < sw) {
          selected = key;
          break;
        }
        rand -= sw;
      }

      this.enemyQueue.push(selected);
    }
    this.onWaveStarted?.(this.waveNumber);
  }

  getWaveTotalEnemies(waveNum = this.waveNumber) {
    const cfg = CONFIG.WAVE || {};
    const w = Math.max(1, waveNum || 1);
    const base = cfg.baseEnemyCount ?? 4;
    const linear = cfg.enemiesPerWaveLinear ?? 2.2;
    const curveCoef = cfg.enemiesWaveCurveCoef ?? 0.45;
    const curveExp = cfg.enemiesWaveCurveExponent ?? 1.15;
    const maxEnemies = cfg.maxEnemyCount ?? 250;
    const rawTotal = Math.round(base + (w - 1) * linear + Math.pow(w - 1, curveExp) * curveCoef);
    return Math.min(maxEnemies, Math.max(1, rawTotal));
  }

  getMaxActiveEnemies(waveNum = this.waveNumber) {
    const cfg = CONFIG.WAVE || {};
    const w = Math.max(1, waveNum || 1);
    const mobileScale = this.isMobile
      ? (this.mobileQualityTier >= 2 ? 0.55 : (this.mobileQualityTier === 1 ? 0.70 : 0.85))
      : 1.0;
    const baseActive = Math.max(6, Math.round((cfg.baseMaxActiveEnemies ?? 14) * mobileScale));
    const perWave = (cfg.maxActivePerWave ?? 0.85) * mobileScale;
    const cap = Math.max(baseActive, Math.round((cfg.maxActiveCap ?? 45) * mobileScale));
    return Math.min(cap, Math.max(baseActive, Math.round(baseActive + (w - 1) * perWave)));
  }

  getSpawnInterval(waveNum = this.waveNumber) {
    const base = (CONFIG.WAVE && CONFIG.WAVE.spawnInterval !== undefined) ? CONFIG.WAVE.spawnInterval : 1.45;
    const minInterval = (CONFIG.WAVE && CONFIG.WAVE.minSpawnInterval !== undefined) ? CONFIG.WAVE.minSpawnInterval : 0.55;
    const decay = (CONFIG.WAVE && CONFIG.WAVE.spawnIntervalDecay !== undefined) ? CONFIG.WAVE.spawnIntervalDecay : 0.96;
    const w = Math.max(1, waveNum || 1);
    return Math.max(minInterval, base * Math.pow(decay, w - 1));
  }

  countActiveNonMinionEnemies() {
    let count = 0;
    const list = this.enemies;
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      if (!e.dead && !e.isBossMinion) count++;
    }
    return count;
  }

  hasActiveBoss() {
    if (this.pendingBossQueue.length > 0) return true;
    const list = this.enemies;
    for (let i = 0; i < list.length; i++) {
      const e = list[i];
      if (e && !e.dead && !e.destroyed && e.isBoss) return true;
    }
    return false;
  }

  canSkipWave() {
    if (this.storyVictoryTriggered) return false;
    if (this.isPreWaveBriefing || this.isBreak || this.aresIntroState) return false;
    if (this.graceTimer > 0) return false;
    if (this.isCurrentWaveBoss || this.hasActiveBoss()) return false;
    if (this.gameMode === 'story' && this.waveNumber >= this.storyFinalWave) return false;
    return this.waveElapsed >= (this.waveSkipDelaySec || 30);
  }

  _handleWaveCleared(primaryTarget) {
    if (this.storyVictoryTriggered) return;
    if (this.gameMode === 'story' && this.waveNumber >= this.storyFinalWave) {
      this.storyVictoryTriggered = true;
      this.waveElapsed = 0;
      this.isBreak = false;
      this.breakTimer = 0;
      AllyCommunicationSystem.onWaveCleared(this.waveNumber, this.allies, primaryTarget);
      this.onStoryVictory?.(this.waveNumber);
      return;
    }
    this.isBreak = true;
    this.breakTimer = CONFIG.WAVE.breakDuration;
    this.waveElapsed = 0;
    AllyCommunicationSystem.onWaveCleared(this.waveNumber, this.allies, primaryTarget);
    this.onWaveBreakStarted?.(this.waveNumber);
  }

  skipWave(player = null) {
    if (!this.canSkipWave()) return false;
    const skippedWave = this.waveNumber;
    this._carryoverFromSkip = true;
    this.waveElapsed = 0;
    this.isBreak = true;
    this.breakTimer = CONFIG.WAVE.breakDuration;
    if (this.getRemainingEnemyCount() === 0) {
      const notifyTarget = player || this._lastPlayer || null;
      AllyCommunicationSystem.onWaveCleared(skippedWave, this.allies, notifyTarget);
    }
    this.onWaveSkipped?.(skippedWave);
    this.onWaveBreakStarted?.(skippedWave);
    return true;
  }

  update(dt, player, playerWeapon, activeChassisKey, playerStats = {}, extraCtx = {}) {
    if (player) this._lastPlayer = player;
    if (activeChassisKey) this._lastChassisKey = activeChassisKey;
    if (extraCtx) {
      this._lastExtraCtx = extraCtx;
      if (extraCtx.terrainSeed !== undefined) this.terrainSeed = extraCtx.terrainSeed;
    }
    if (this.isPaused) return;

    const rawHumanEntries = Array.isArray(extraCtx?.humanEntries) && extraCtx.humanEntries.length > 0
      ? extraCtx.humanEntries
      : null;

    const activeHumanEntries = rawHumanEntries ? this._activeHumanEntriesScratch : null;
    const activeHumanUnits = this._activeHumanUnitsScratch;
    const livingHumanUnits = this._livingHumanUnitsScratch;
    if (activeHumanEntries) activeHumanEntries.length = 0;
    activeHumanUnits.length = 0;
    livingHumanUnits.length = 0;

    if (rawHumanEntries) {
      for (let i = 0; i < rawHumanEntries.length; i++) {
        const e = rawHumanEntries[i];
        const u = e && e.unit;
        if (!u || e.isSpectating || u.dead || u.destroyed || u.isDying) continue;
        u.activeChassis = e.activeChassis || u.activeChassis || 'basic';
        activeHumanEntries.push(e);
        activeHumanUnits.push(u);
        if (!u.isDowned) livingHumanUnits.push(u);
      }
    } else if (player) {
      player.activeChassis = activeChassisKey || player.activeChassis || 'basic';
      activeHumanUnits.push(player);
      if (!player.isDowned) livingHumanUnits.push(player);
    }

    const spawnRefUnits = livingHumanUnits.length > 0 ? livingHumanUnits : activeHumanUnits;
    const primaryTarget = livingHumanUnits[0] || activeHumanUnits[0] || player;

    let activeEnemyCount = this.countActiveNonMinionEnemies();
    const maxActiveOnField = this.getMaxActiveEnemies(this.waveNumber);

    if (this.aresIntroState) {
      if (!this.aresIntroState.anchor && primaryTarget) {
        this.aresIntroState.anchor = primaryTarget;
      }
      this.aresIntroState.elapsed += dt;
      if (this.aresIntroState.elapsed >= this.aresIntroState.maxWaitSec) {
        this.completeAresEntrance(true);
        activeEnemyCount = this.countActiveNonMinionEnemies();
      }
    }

    if (this.isPreWaveBriefing) {
      this.preWaveBriefingTimer += dt;
      if (this.preWaveBriefingTimer >= this.preWaveBriefingMaxWaitSec) {
        this.completePreWaveBriefing(true);
      }
    }

    if (!this.isPreWaveBriefing) {
      if (this.graceTimer > 0) {
        this.graceTimer -= dt;
      } else if (!this.aresIntroState) {
        if (!this.isBreak) {
          this.waveElapsed += dt;
          while (this.pendingBossQueue.length > 0) {
            const bossKey = this.pendingBossQueue.shift();
            const anchor = spawnRefUnits.length > 0
              ? spawnRefUnits[Math.floor(Math.random() * spawnRefUnits.length)]
              : (player || this._fallbackAnchor);
            this.spawnSingleEnemy(anchor, bossKey);
            if (this.aresIntroState) break;
          }
        }
        if (!this.aresIntroState && this.enemyQueue.length > 0) {
          const spawnInterval = this.getSpawnInterval();
          if (activeEnemyCount < maxActiveOnField) {
            this.spawnTimer += dt;
            if (this.spawnTimer >= spawnInterval) {
              this.spawnTimer = Math.min(spawnInterval * 0.5, this.spawnTimer - spawnInterval);
              const archetype = this.enemyQueue.shift();
              const cfg = CONFIG.ENEMIES[archetype];
              const anchor = spawnRefUnits.length > 0
                ? spawnRefUnits[Math.floor(Math.random() * spawnRefUnits.length)]
                : (player || this._fallbackAnchor);
              if (cfg && Array.isArray(cfg.squadSizes) && cfg.squadSizes.length > 0) {
                this.spawnEnemySquad(anchor, archetype);
              } else {
                this.spawnSingleEnemy(anchor, archetype);
              }
              activeEnemyCount = this.countActiveNonMinionEnemies();
            }
          } else {
            this.spawnTimer = Math.min(this.spawnTimer, spawnInterval);
          }
        }
      }

      if (!this.storyVictoryTriggered && !this.isBreak && !this.aresIntroState && this.graceTimer <= 0 && this.enemyQueue.length === 0 && this.pendingBossQueue.length === 0 && activeEnemyCount === 0) {
        this._handleWaveCleared(primaryTarget);
      } else if (this.autoSkipWave && this.canSkipWave()) {
        this.skipWave(primaryTarget);
      } else if (this.isBreak && !this.aresIntroState) {
        this.breakTimer -= dt;
        if (this.breakTimer <= 0) {
          this.startWave(this.waveNumber + 1);
        }
      }
    }

    this.maintainShapes(primaryTarget, spawnRefUnits);
    this.refreshShapeGrid();
    this.refreshEnemyGrid();

    const allyCtx = this._allyCtxScratch;
    allyCtx.player = primaryTarget;
    allyCtx.humanPlayers = activeHumanUnits;
    allyCtx.allies = this.allies;
    allyCtx.enemies = this.enemies;
    allyCtx.shapes = this.shapes;
    allyCtx.enemyBullets = this.enemyBullets;
    allyCtx.waveMgr = this;
    allyCtx.squadStance = extraCtx.squadStance || 'AUTO';
    allyCtx.crewLevels = extraCtx.crewLevels || {};
    allyCtx.allyGodMode = Boolean(extraCtx.allyGodMode);
    allyCtx.terrainSeed = this.terrainSeed;
    for (let i = 0; i < this.allies.length; i++) {
      this.allies[i].update(dt, allyCtx);
    }

    const playerProjectiles = this._playerProjScratch;
    playerProjectiles.length = 0;
    if (activeHumanEntries) {
      for (let i = 0; i < activeHumanEntries.length; i++) {
        const ws = activeHumanEntries[i].weaponSys;
        if (!ws) continue;
        if (ws.projectiles && ws.projectiles.length > 0) {
          for (let j = 0; j < ws.projectiles.length; j++) playerProjectiles.push(ws.projectiles[j]);
        }
        if (ws.drones && ws.drones.length > 0) {
          for (let j = 0; j < ws.drones.length; j++) playerProjectiles.push(ws.drones[j]);
        }
      }
    } else if (playerWeapon) {
      const rawProjectiles = playerWeapon.projectiles;
      if (rawProjectiles && rawProjectiles.length > 0) {
        for (let j = 0; j < rawProjectiles.length; j++) playerProjectiles.push(rawProjectiles[j]);
      }
      const rawDrones = playerWeapon.drones;
      if (rawDrones && rawDrones.length > 0) {
        for (let j = 0; j < rawDrones.length; j++) playerProjectiles.push(rawDrones[j]);
      }
    }
    for (let i = 0; i < this.allies.length; i++) {
      const a = this.allies[i];
      if (!a || a.dead || a.destroyed || !a.weaponSys) continue;
      const ap = a.weaponSys.projectiles;
      if (ap && ap.length > 0) {
        for (let j = 0; j < ap.length; j++) playerProjectiles.push(ap[j]);
      }
      const ad = a.weaponSys.drones;
      if (ad && ad.length > 0) {
        for (let j = 0; j < ad.length; j++) playerProjectiles.push(ad[j]);
      }
    }

    let crasherTargets = this._crasherTargetsScratch;
    if (!crasherTargets) {
      crasherTargets = [];
      this._crasherTargetsScratch = crasherTargets;
    }
    crasherTargets.length = 0;
    if (activeHumanEntries) {
      for (let i = 0; i < livingHumanUnits.length; i++) {
        crasherTargets.push(livingHumanUnits[i]);
      }
    } else if (primaryTarget) {
      crasherTargets.push(primaryTarget);
    }
    for (let i = 0; i < this.allies.length; i++) {
      const a = this.allies[i];
      if (a && !a.dead && !a.isDying && !a.destroyed) {
        crasherTargets.push(a);
      }
    }

    const shapesList = this.shapes;
    for (let i = 0; i < shapesList.length; i++) {
      shapesList[i].update(dt, this, crasherTargets);
    }

    const pendingAresIntro = this.aresIntroState
      ? 1 + (this.aresIntroState.extraSpawns ? this.aresIntroState.extraSpawns.length : 0)
      : 0;
    const totalRemainingEnemies = this.enemyQueue.length + this.pendingBossQueue.length + pendingAresIntro + activeEnemyCount;

    let enemyAllyList = this.allies;
    if (activeHumanEntries) {
      const eAllies = this._enemyAllyListScratch;
      eAllies.length = 0;
      for (let i = 0; i < livingHumanUnits.length; i++) {
        const u = livingHumanUnits[i];
        if (u !== primaryTarget) eAllies.push(u);
      }
      for (let i = 0; i < this.allies.length; i++) {
        eAllies.push(this.allies[i]);
      }
      enemyAllyList = eAllies;
    }

    const frameNowMs = performance.now();
    const pMoveSpeed = playerStats.moveSpeed || 0;
    const enemiesList = this.enemies;
    this.refreshShapeGrid();
    this.refreshEnemyGrid();
    this.refreshEnemyBulletTraps();
    this.refreshProjGrid(playerProjectiles);
    for (let i = 0; i < enemiesList.length; i++) {
      if (this.terrainSeed !== undefined) enemiesList[i].terrainSeed = this.terrainSeed;
      enemiesList[i].update(dt, primaryTarget, this.enemyBullets, pMoveSpeed, enemiesList, playerProjectiles, totalRemainingEnemies, shapesList, enemyAllyList, frameNowMs);
    }

    const enemyBulletCount = this.enemyBullets.length;
    for (let i = 0; i < enemyBulletCount; i++) {
      this.enemyBullets[i].update(dt, this.enemyBullets);
    }

    // Despawn retreating enemies only after they flee past viewport + configured threshold from all active players
    const baseRetreatThreshold = (CONFIG.WAVE && CONFIG.WAVE.retreatDespawnThreshold) ? CONFIG.WAVE.retreatDespawnThreshold : 2200;
    const retreatViewport = this.getViewportBoundsForSpawn(extraCtx);
    const dynamicRetreatThreshold = Math.max(
      baseRetreatThreshold,
      Math.hypot(retreatViewport.halfW, retreatViewport.halfH) + 220
    );
    const retreatThresholdSq = dynamicRetreatThreshold * dynamicRetreatThreshold;
    const retreatRefsLen = spawnRefUnits.length > 0 ? spawnRefUnits.length : (player ? 1 : 0);
    if (retreatRefsLen > 0) {
      for (let i = 0; i < enemiesList.length; i++) {
        const e = enemiesList[i];
        if (!e.dead && !e.destroyed && e.isRetreating && (e.spawnAge === undefined || e.spawnAge >= 2.0)) {
          let minDistSq = Infinity;
          if (spawnRefUnits.length > 0) {
            for (let rIdx = 0; rIdx < spawnRefUnits.length; rIdx++) {
              const ref = spawnRefUnits[rIdx];
              const edx = e.x - ref.x;
              const edy = e.y - ref.y;
              const dSq = edx * edx + edy * edy;
              if (dSq < minDistSq) minDistSq = dSq;
            }
          } else {
            const edx = e.x - player.x;
            const edy = e.y - player.y;
            minDistSq = edx * edx + edy * edy;
          }
          if (minDistSq >= retreatThresholdSq) {
            e.despawn();
          }
        }
      }
    }

    // High performance in-place compaction for particles
    let pWrite = 0;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      p.update(dt);
      if (p.lifetime > 0) {
        this.particles[pWrite++] = p;
      }
    }
    this.particles.length = pWrite;

    PhysicsSystem.resolvePhysicalCollisions(this, dt, player, playerWeapon, activeChassisKey, playerStats, rawHumanEntries);

    this.compactDestroyedEntities();
    this.refreshShapeGrid();
    this.refreshEnemyGrid();

    // Immediate check if wave cleared after despawns and collisions
    if (!this.storyVictoryTriggered && !this.isPreWaveBriefing && !this.isBreak && !this.aresIntroState && this.graceTimer <= 0 && this.enemyQueue.length === 0 && this.pendingBossQueue.length === 0 && this.countActiveNonMinionEnemies() === 0) {
      this._handleWaveCleared(primaryTarget);
    }
  }

  compactDestroyedEntities() {
    this.compactList(this.shapes);
    this.compactList(this.enemies);
    this.compactList(this.enemyBullets);
  }

  compactList(list) {
    let write = 0;
    for (let i = 0; i < list.length; i++) {
      if (!list[i].destroyed) {
        list[write++] = list[i];
      }
    }
    list.length = write;
  }

  // Fully Extensible Shape Spawner reading spawnWeight directly from CONFIG.SHAPES.types
  maintainShapes(player, refUnits = null) {
    const hasCustomRefs = Array.isArray(refUnits) && refUnits.length > 0;
    const refsLen = hasCustomRefs ? refUnits.length : 1;
    const singleRef = hasCustomRefs ? refUnits[0] : (player || this._fallbackAnchor);

    const despawnR = CONFIG.SHAPES.despawnRadius ?? 3400;
    const despawnRadiusSq = despawnR * despawnR;
    const despawnedForwardAngles = this._despawnAnglesScratch;
    despawnedForwardAngles.length = 0;

    let activeShapesCount = 0;
    const shapes = this.shapes;
    for (let i = 0; i < shapes.length; i++) {
      const shape = shapes[i];
      if (!shape) continue;
      if (!shape.isDying && !shape.destroyed) {
        let minDistSq = Infinity;
        let nearestDx = 0;
        let nearestDy = 0;
        if (refsLen === 1) {
          nearestDx = shape.x - singleRef.x;
          nearestDy = shape.y - singleRef.y;
          minDistSq = nearestDx * nearestDx + nearestDy * nearestDy;
        } else {
          for (let rIdx = 0; rIdx < refsLen; rIdx++) {
            const ref = refUnits[rIdx];
            const sdx = shape.x - ref.x;
            const sdy = shape.y - ref.y;
            const dSq = sdx * sdx + sdy * sdy;
            if (dSq < minDistSq) {
              minDistSq = dSq;
              nearestDx = sdx;
              nearestDy = sdy;
            }
          }
        }
        if (minDistSq > despawnRadiusSq) {
          shape.destroyed = true;
          despawnedForwardAngles.push(Math.atan2(-nearestDy, -nearestDx));
        } else if (!shape.dead) {
          activeShapesCount++;
        }
      } else if (!shape.dead && !shape.destroyed) {
        activeShapesCount++;
      }
    }

    const isInitialPopulate = !this._shapesInitialized;
    const minR = CONFIG.SHAPES.minSpawnDist ?? 380;
    const maxR = Math.max(minR + 100, CONFIG.SHAPES.maxSpawnDist ?? 2800);
    const baseMax = CONFIG.SHAPES.maxCount;
    let effectiveCoverage = 1.0;
    if (refsLen > 1) {
      const sepScale = maxR * 1.45;
      for (let i = 1; i < refsLen; i++) {
        const cur = refUnits[i];
        let nearestDistSq = Infinity;
        for (let j = 0; j < i; j++) {
          const prev = refUnits[j];
          const dx = cur.x - prev.x;
          const dy = cur.y - prev.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < nearestDistSq) nearestDistSq = dSq;
        }
        effectiveCoverage += Math.min(1.0, Math.sqrt(nearestDistSq) / sepScale);
      }
    }
    const mobileBudgetScale = (this.isMobile && refsLen === 1)
      ? (this.mobileQualityTier >= 2 ? 0.45 : (this.mobileQualityTier === 1 ? 0.58 : 0.72))
      : 1.0;
    const targetCount = Math.min(baseMax * 4, Math.round(baseMax * effectiveCoverage * mobileBudgetScale));

    if (activeShapesCount >= targetCount || shapes.length >= targetCount + 20) {
      this._shapesInitialized = true;
      return;
    }

    const { keys: shapeKeys, weights: shapeWeights, totalWeight: totalSpawnWeight } = getShapeSpawnWeightMeta();
    const outerFrontierMinR = Math.max(minR, maxR * 0.65);
    const minRSq = minR * minR;
    const maxRSq = maxR * maxR;
    const outerFrontierMinRSq = outerFrontierMinR * outerFrontierMinR;

    // Build visible viewport rectangles so newly spawned environment objects never pop in on screen
    const { halfW: viewHalfW, halfH: viewHalfH, viewport: activeViewport } = this.getViewportBoundsForSpawn(this._lastExtraCtx);
    const viewerCenters = [];
    const addViewerCenter = (vx, vy) => {
      if (!Number.isFinite(vx) || !Number.isFinite(vy)) return;
      for (let vi = 0; vi < viewerCenters.length; vi++) {
        const existing = viewerCenters[vi];
        if (Math.abs(existing.x - vx) < 4 && Math.abs(existing.y - vy) < 4) return;
      }
      viewerCenters.push({ x: vx, y: vy });
    };
    if (activeViewport && Number.isFinite(activeViewport.cameraX) && Number.isFinite(activeViewport.cameraY)) {
      addViewerCenter(activeViewport.cameraX, activeViewport.cameraY);
    }
    const humanEntries = Array.isArray(this._lastExtraCtx?.humanEntries) ? this._lastExtraCtx.humanEntries : null;
    if (humanEntries && humanEntries.length > 0) {
      for (let hi = 0; hi < humanEntries.length; hi++) {
        const entry = humanEntries[hi];
        const u = entry?.unit;
        if (u && !entry.isSpectating && !u.dead && !u.destroyed && !u.isDying) {
          addViewerCenter(u.x, u.y);
        }
      }
    }
    if (refsLen === 1) {
      addViewerCenter(singleRef.x, singleRef.y);
    } else {
      for (let rIdx = 0; rIdx < refsLen; rIdx++) {
        addViewerCenter(refUnits[rIdx].x, refUnits[rIdx].y);
      }
    }

    const isInsideAnyPlayerView = (px, py, pad) => {
      const boundW = viewHalfW + pad;
      const boundH = viewHalfH + pad;
      for (let vi = 0; vi < viewerCenters.length; vi++) {
        const vc = viewerCenters[vi];
        if (Math.abs(px - vc.x) <= boundW && Math.abs(py - vc.y) <= boundH) {
          return true;
        }
      }
      return false;
    };

    const isObstacleOnRiver = (px, py, clearanceR) => {
      const centerSample = sampleRiverField(px, py, this.terrainSeed);
      if (centerSample.water > 0.02 || centerSample.bank > 0.28) return true;
      if (clearanceR > 0) {
        const diag = clearanceR * 0.70710678;
        if (
          sampleRiverField(px + clearanceR, py, this.terrainSeed).water > 0.04 ||
          sampleRiverField(px - clearanceR, py, this.terrainSeed).water > 0.04 ||
          sampleRiverField(px, py + clearanceR, this.terrainSeed).water > 0.04 ||
          sampleRiverField(px, py - clearanceR, this.terrainSeed).water > 0.04 ||
          sampleRiverField(px + diag, py + diag, this.terrainSeed).water > 0.04 ||
          sampleRiverField(px - diag, py + diag, this.terrainSeed).water > 0.04 ||
          sampleRiverField(px + diag, py - diag, this.terrainSeed).water > 0.04 ||
          sampleRiverField(px - diag, py - diag, this.terrainSeed).water > 0.04
        ) {
          return true;
        }
      }
      return false;
    };

    const localCounts = this._localCountsScratch;
    const exhaustedRefs = this._exhaustedRefsScratch;
    localCounts.length = refsLen;
    exhaustedRefs.length = refsLen;
    for (let rIdx = 0; rIdx < refsLen; rIdx++) {
      localCounts[rIdx] = 0;
      exhaustedRefs[rIdx] = false;
    }

    if (refsLen > 1) {
      for (let i = 0; i < shapes.length; i++) {
        const s = shapes[i];
        if (!s || s.dead || s.destroyed) continue;
        for (let rIdx = 0; rIdx < refsLen; rIdx++) {
          const ref = refUnits[rIdx];
          const dx = s.x - ref.x;
          const dy = s.y - ref.y;
          if (dx * dx + dy * dy <= maxRSq) {
            localCounts[rIdx]++;
          }
        }
      }
    }

    const bosses = this._shapeBossScratch;
    bosses.length = 0;
    for (let i = 0; i < this.enemies.length; i++) {
      const enemy = this.enemies[i];
      if (enemy && !enemy.dead && !enemy.destroyed && enemy.isBoss) {
        bosses.push(enemy);
      }
    }

    const candidates = this._refCandidatesScratch;
    const pickLeastCrowdedRefIndex = () => {
      if (refsLen === 1) return exhaustedRefs[0] ? -1 : 0;
      let minCount = Infinity;
      candidates.length = 0;
      for (let rIdx = 0; rIdx < refsLen; rIdx++) {
        if (exhaustedRefs[rIdx]) continue;
        const c = localCounts[rIdx];
        if (c < minCount) {
          minCount = c;
          candidates.length = 0;
          candidates.push(rIdx);
        } else if (c === minCount) {
          candidates.push(rIdx);
        }
      }
      if (candidates.length === 0) return -1;
      return candidates[Math.floor(Math.random() * candidates.length)];
    };

    const spawnGrid = this._spawnShapeGrid;
    const spawnQuery = this._spawnQueryScratch;
    spawnGrid.beginFrame();
    let activeTreeCount = 0;
    let activeStoneCount = 0;
    let activeBushCount = 0;
    for (let sIdx = 0; sIdx < shapes.length; sIdx++) {
      const existing = shapes[sIdx];
      if (!existing || existing.dead || existing.destroyed) continue;
      if (existing.isTree || existing.config?.isTree) activeTreeCount++;
      else if (existing.isStone || existing.config?.isStone) activeStoneCount++;
      else if (existing.isBush || existing.config?.isBush) activeBushCount++;
      spawnGrid.insert(existing, existing.x, existing.y, existing.radius || 30, false);
    }
    const maxTreeCount = Math.max(48, Math.min(92, Math.floor(targetCount * 0.30)));
    const maxStoneCount = Math.max(12, Math.min(26, Math.floor(targetCount * 0.09)));
    const maxBushCount = Math.max(22, Math.min(48, Math.floor(targetCount * 0.16)));
    let failedTreeAttempts = 0;
    let failedStoneAttempts = 0;
    let failedBushAttempts = 0;

    while (activeShapesCount < targetCount && shapes.length < targetCount + 20) {
      const refIdx = pickLeastCrowdedRefIndex();
      if (refIdx < 0) break;
      const spawnRef = refsLen === 1 ? singleRef : refUnits[refIdx];

      let rand = Math.random() * totalSpawnWeight;
      let selectedType = shapeKeys[0] || 'square';
      for (let k = 0; k < shapeKeys.length; k++) {
        const w = shapeWeights[k];
        if (rand < w) {
          selectedType = shapeKeys[k];
          break;
        }
        rand -= w;
      }

      let typeCfg = CONFIG.SHAPES.types[selectedType] || {};
      if (
        (typeCfg.isTree && activeTreeCount >= maxTreeCount) ||
        (typeCfg.isStone && activeStoneCount >= maxStoneCount) ||
        (typeCfg.isBush && activeBushCount >= maxBushCount)
      ) {
        selectedType = 'square';
        typeCfg = CONFIG.SHAPES.types[selectedType] || {};
      }
      const isSpawningTree = Boolean(typeCfg.isTree);
      const isSpawningStone = Boolean(typeCfg.isStone);
      const isSpawningBush = Boolean(typeCfg.isBush);
      const isSpawningObstacle = isSpawningTree || isSpawningStone || isSpawningBush;
      const maxCfgRadius = typeCfg.radiusMax || typeCfg.radius || 44;
      const sameTypeSpacing = isSpawningTree
        ? (typeCfg.minTreeSpacing || 150)
        : (isSpawningBush ? (typeCfg.minBushSpacing || 120) : (typeCfg.minObstacleSpacing || 290));
      const sameTypeSpacingSq = sameTypeSpacing * sameTypeSpacing;
      const crossObstacleSpacing = isSpawningStone ? 205 : (isSpawningBush ? 115 : 145);
      const crossObstacleSpacingSq = crossObstacleSpacing * crossObstacleSpacing;
      const spawnRadiusPad = isSpawningObstacle ? maxCfgRadius + (isSpawningBush ? 18 : 34) : Math.max(30, maxCfgRadius + 10);
      const obstacleVisualPad = isSpawningObstacle
        ? (Math.max(typeCfg.canopyRadius || maxCfgRadius, maxCfgRadius) + 90)
        : 0;
      const obstacleRiverClearance = isSpawningTree
        ? (maxCfgRadius + 26)
        : (isSpawningStone ? (maxCfgRadius + 20) : (maxCfgRadius + 16));
      const requireOffscreenObstacle = isSpawningObstacle && !isInitialPopulate;
      const obstacleMinOffscreenR = requireOffscreenObstacle
        ? Math.min(despawnR - 260, Math.max(outerFrontierMinR, Math.min(viewHalfW, viewHalfH) + obstacleVisualPad))
        : minR;
      const obstacleMaxOffscreenR = requireOffscreenObstacle
        ? Math.min(despawnR - 140, Math.max(maxR, Math.hypot(viewHalfW + obstacleVisualPad, viewHalfH + obstacleVisualPad) + 220))
        : maxR;
      const obstacleMinRSq = obstacleMinOffscreenR * obstacleMinOffscreenR;
      const obstacleMaxRSq = Math.max(obstacleMinRSq + 10000, obstacleMaxOffscreenR * obstacleMaxOffscreenR);

      let x = 0;
      let y = 0;
      let validSpawn = false;
      let attempts = 0;
      const maxAttempts = isSpawningObstacle ? 18 : 10;
      const forwardHintAngle = despawnedForwardAngles.length > 0 ? despawnedForwardAngles.pop() : null;

      while (!validSpawn && attempts < maxAttempts) {
        attempts++;
        let angle;
        let dist;
        if (requireOffscreenObstacle) {
          angle = (forwardHintAngle !== null && attempts <= 6)
            ? (forwardHintAngle + (Math.random() - 0.5) * (Math.PI * 1.15))
            : (Math.random() * Math.PI * 2);
          dist = Math.sqrt(obstacleMinRSq + Math.random() * (obstacleMaxRSq - obstacleMinRSq));
        } else if (forwardHintAngle !== null) {
          angle = forwardHintAngle + (Math.random() - 0.5) * (Math.PI * 1.15);
          dist = Math.sqrt(outerFrontierMinRSq + Math.random() * (maxRSq - outerFrontierMinRSq));
        } else {
          angle = Math.random() * Math.PI * 2;
          dist = Math.sqrt(minRSq + Math.random() * (maxRSq - minRSq));
        }
        x = spawnRef.x + Math.cos(angle) * dist;
        y = spawnRef.y + Math.sin(angle) * dist;

        validSpawn = true;
        if (isSpawningObstacle && isObstacleOnRiver(x, y, obstacleRiverClearance)) {
          validSpawn = false;
        }
        if (validSpawn && requireOffscreenObstacle && isInsideAnyPlayerView(x, y, obstacleVisualPad)) {
          validSpawn = false;
        }
        if (validSpawn && isSpawningObstacle && refsLen > 1) {
          for (let rIdx = 0; rIdx < refsLen; rIdx++) {
            const ref = refUnits[rIdx];
            const rdx = ref.x - x;
            const rdy = ref.y - y;
            if (rdx * rdx + rdy * rdy < minRSq) {
              validSpawn = false;
              break;
            }
          }
        }
        if (validSpawn && isSpawningObstacle) {
          for (let sIdx = 0; sIdx < shapes.length; sIdx++) {
            const existing = shapes[sIdx];
            if (!existing || existing.dead || existing.destroyed) continue;
            const existingIsTree = Boolean(existing.isTree || existing.config?.isTree);
            const existingIsStone = Boolean(existing.isStone || existing.config?.isStone);
            const existingIsBush = Boolean(existing.isBush || existing.config?.isBush);
            if (!existingIsTree && !existingIsStone && !existingIsBush) continue;
            const isSameKind =
              (isSpawningTree && existingIsTree) ||
              (isSpawningStone && existingIsStone) ||
              (isSpawningBush && existingIsBush);
            const reqSpacing = isSameKind ? sameTypeSpacing : crossObstacleSpacing;
            const reqSpacingSq = isSameKind ? sameTypeSpacingSq : crossObstacleSpacingSq;
            const tdx = existing.x - x;
            if (tdx > reqSpacing || tdx < -reqSpacing) continue;
            const tdy = existing.y - y;
            if (tdy > reqSpacing || tdy < -reqSpacing) continue;
            if (tdx * tdx + tdy * tdy < reqSpacingSq) {
              validSpawn = false;
              break;
            }
          }
        }
        if (validSpawn) {
          spawnGrid.query(x, y, spawnRadiusPad + 2, spawnQuery, 24);
          for (let sIdx = 0; sIdx < spawnQuery.length; sIdx++) {
            const existing = spawnQuery[sIdx];
            if (existing.dead || existing.destroyed) continue;
            const r = existing.radius + spawnRadiusPad;
            const edx = existing.x - x;
            if (edx > r || edx < -r) continue;
            const edy = existing.y - y;
            if (edy > r || edy < -r) continue;
            if (edx * edx + edy * edy < r * r) {
              validSpawn = false;
              break;
            }
          }
        }
        if (validSpawn && bosses.length > 0) {
          const bossPad = isSpawningObstacle ? maxCfgRadius + 80 : 70;
          for (let bIdx = 0; bIdx < bosses.length; bIdx++) {
            const enemy = bosses[bIdx];
            const bdx = enemy.x - x;
            const bdy = enemy.y - y;
            const br = enemy.radius + bossPad;
            if (bdx * bdx + bdy * bdy < br * br) {
              validSpawn = false;
              break;
            }
          }
        }
      }

      if (!validSpawn) {
        if (isSpawningTree) {
          failedTreeAttempts++;
          if (failedTreeAttempts >= 14) {
            activeTreeCount = maxTreeCount;
          }
          continue;
        }
        if (isSpawningStone) {
          failedStoneAttempts++;
          if (failedStoneAttempts >= 14) {
            activeStoneCount = maxStoneCount;
          }
          continue;
        }
        if (isSpawningBush) {
          failedBushAttempts++;
          if (failedBushAttempts >= 14) {
            activeBushCount = maxBushCount;
          }
          continue;
        }
        exhaustedRefs[refIdx] = true;
        continue;
      }

      let addedCount = 0;
      if (isSpawningTree || isSpawningBush) {
        const remainingSlot = isSpawningTree ? (maxTreeCount - activeTreeCount) : (maxBushCount - activeBushCount);
        const defaultChance = isSpawningTree ? 0.55 : 0.45;
        const spawnAsGroup = (remainingSlot >= 2) && Math.random() < (typeCfg.groupSpawnChance ?? defaultChance);
        const tMin = typeCfg.groupSizeMin || 2;
        const tMax = typeCfg.groupSizeMax || (isSpawningTree ? 4 : 3);
        const desiredGroupCount = spawnAsGroup ? Math.floor(tMin + Math.random() * (tMax - tMin + 1)) : 1;

        for (
          let g = 0;
          g < desiredGroupCount &&
          activeShapesCount < targetCount &&
          (isSpawningTree ? activeTreeCount < maxTreeCount : activeBushCount < maxBushCount);
          g++
        ) {
          const newBotanical = new ResourceShape(x, y, selectedType);
          let tx = x;
          let ty = y;
          let placed = (g === 0);

          if (!placed) {
            const baseAngle = Math.random() * Math.PI * 2;
            for (let tTry = 0; tTry < 8; tTry++) {
              const candAngle = baseAngle + tTry * (Math.PI * 0.25) + (Math.random() - 0.5) * 0.35;
              const candDist = isSpawningBush ? (60 + Math.random() * 40) : (85 + Math.random() * 85);
              const candX = x + Math.cos(candAngle) * candDist;
              const candY = y + Math.sin(candAngle) * candDist;

              let ok = true;
              if (isObstacleOnRiver(candX, candY, obstacleRiverClearance)) {
                ok = false;
              }
              if (ok && requireOffscreenObstacle && isInsideAnyPlayerView(candX, candY, obstacleVisualPad)) {
                ok = false;
              }
              if (ok) {
                if (refsLen === 1) {
                  const rdx = singleRef.x - candX;
                  const rdy = singleRef.y - candY;
                  if (rdx * rdx + rdy * rdy < minRSq) {
                    ok = false;
                  }
                } else {
                  for (let rIdx = 0; rIdx < refsLen; rIdx++) {
                    const ref = refUnits[rIdx];
                    const rdx = ref.x - candX;
                    const rdy = ref.y - candY;
                    if (rdx * rdx + rdy * rdy < minRSq) {
                      ok = false;
                      break;
                    }
                  }
                }
              }
              if (ok) {
                spawnGrid.query(candX, candY, newBotanical.radius + 38, spawnQuery, 24);
                for (let sIdx = 0; sIdx < spawnQuery.length; sIdx++) {
                  const existing = spawnQuery[sIdx];
                  if (existing.dead || existing.destroyed) continue;
                  const gap = isSpawningBush
                    ? (existing.isBush ? 12 : 20)
                    : ((existing.isTree || existing.isStone || existing.isBush) ? 22 : 18);
                  const minSep = existing.radius + newBotanical.radius + gap;
                  const edx = existing.x - candX;
                  const edy = existing.y - candY;
                  if (edx * edx + edy * edy < minSep * minSep) {
                    ok = false;
                    break;
                  }
                }
              }
              if (ok && bosses.length > 0) {
                for (let bIdx = 0; bIdx < bosses.length; bIdx++) {
                  const enemy = bosses[bIdx];
                  const bdx = enemy.x - candX;
                  const bdy = enemy.y - candY;
                  const br = enemy.radius + newBotanical.radius + (isSpawningBush ? 60 : 80);
                  if (bdx * bdx + bdy * bdy < br * br) {
                    ok = false;
                    break;
                  }
                }
              }
              if (ok) {
                tx = candX;
                ty = candY;
                placed = true;
                break;
              }
            }
          }

          if (placed) {
            newBotanical.x = tx;
            newBotanical.y = ty;
            shapes.push(newBotanical);
            spawnGrid.insert(newBotanical, newBotanical.x, newBotanical.y, newBotanical.radius || 42, false);
            activeShapesCount++;
            if (isSpawningTree) activeTreeCount++;
            else activeBushCount++;
            addedCount++;
          }
        }
      } else if (typeCfg.groupSpawn || selectedType === 'egg') {
        let groupCount;
        if (Array.isArray(typeCfg.groupSizes) && typeCfg.groupSizes.length > 0) {
          groupCount = typeCfg.groupSizes[Math.floor(Math.random() * typeCfg.groupSizes.length)];
        } else {
          const gMin = typeCfg.groupSizeMin || 5;
          const gMax = typeCfg.groupSizeMax || 7;
          groupCount = Math.floor(gMin + Math.random() * (gMax - gMin + 1));
        }
        for (let g = 0; g < groupCount && activeShapesCount < targetCount; g++) {
          const spreadDist = (g === 0) ? 0 : (16 + Math.random() * 45);
          const spreadAngle = Math.random() * Math.PI * 2;
          const eggX = x + Math.cos(spreadAngle) * spreadDist;
          const eggY = y + Math.sin(spreadAngle) * spreadDist;
          let insideBoss = false;
          for (let bIdx = 0; bIdx < bosses.length; bIdx++) {
            const enemy = bosses[bIdx];
            const bdx = enemy.x - eggX;
            const bdy = enemy.y - eggY;
            const br = enemy.radius + 50;
            if (bdx * bdx + bdy * bdy < br * br) {
              insideBoss = true;
              break;
            }
          }
          if (!insideBoss) {
            const newShape = new ResourceShape(eggX, eggY, selectedType);
            shapes.push(newShape);
            spawnGrid.insert(newShape, newShape.x, newShape.y, newShape.radius || 30, false);
            activeShapesCount++;
            addedCount++;
          }
        }
      } else {
        const newShape = new ResourceShape(x, y, selectedType);
        shapes.push(newShape);
        spawnGrid.insert(newShape, newShape.x, newShape.y, newShape.radius || 30, false);
        activeShapesCount++;
        if (isSpawningStone) activeStoneCount++;
        addedCount = 1;
      }

      if (refsLen > 1 && addedCount > 0) {
        for (let rIdx = 0; rIdx < refsLen; rIdx++) {
          const ref = refUnits[rIdx];
          const dx = x - ref.x;
          const dy = y - ref.y;
          if (dx * dx + dy * dy <= maxRSq) {
            localCounts[rIdx] += addedCount;
          }
        }
      }
    }
    this._shapesInitialized = true;
  }

  spawnEnemySquad(player, archetype = 'operative', forcedSize = null) {
    const cfg = CONFIG.ENEMIES[archetype];
    const sizes = (cfg && Array.isArray(cfg.squadSizes) && cfg.squadSizes.length > 0)
      ? cfg.squadSizes
      : [4, 6];
    const squadSize = forcedSize || sizes[Math.floor(Math.random() * sizes.length)];

    const spacing = 64;
    const unitOuterRadius = this.estimateEnemyOuterRadius(cfg, 24);
    const squadRingSpread = squadSize > 1 ? spacing : 0;
    const pos = this.computeOffscreenSpawnPosition(
      player,
      squadRingSpread + unitOuterRadius,
      this._lastExtraCtx,
      { extraBuffer: 80, randomBand: 160 }
    );
    const anchorX = pos.x;
    const anchorY = pos.y;
    const anchorAngle = Math.atan2(
      anchorY - (player ? player.y : 0),
      anchorX - (player ? player.x : 0)
    );
    const squadId = this.nextSquadId++;

    for (let i = 0; i < squadSize; i++) {
      let ox = 0;
      let oy = 0;
      if (squadSize > 1) {
        const ringAngle = anchorAngle + (i * Math.PI * 2) / squadSize;
        const ringRadius = spacing * (0.75 + (i % 2) * 0.25);
        ox = Math.cos(ringAngle) * ringRadius;
        oy = Math.sin(ringAngle) * ringRadius;
      }
      this.spawnSingleEnemy(player, archetype, anchorX + ox, anchorY + oy, { squadId });
    }
    return squadSize;
  }

  estimateEnemyOuterRadius(cfg, extraPad = 24) {
    const baseStatRadius = CONFIG.PLAYER?.baseRadius || 25;
    const isBoss = Boolean(cfg?.isBoss);
    const waveGrowthEst = isBoss
      ? 1.0
      : (1.0 + Math.min(0.45, Math.max(0, (this.waveNumber || 1) - 1) * 0.015));
    const defaultMult = isBoss ? 6 : 1.0;
    const bodyRadius = baseStatRadius * (cfg?.radiusMultiplier ?? defaultMult) * waveGrowthEst;
    let outerRadius = bodyRadius;
    if (cfg?.orbitShield) {
      outerRadius = Math.max(
        outerRadius,
        bodyRadius * ((cfg.orbitShield.ringRadiusMultiplier ?? 1.88) + (cfg.orbitShield.nodeRadiusMultiplier ?? 0.50))
      );
    }
    if (cfg?.outerArmor) {
      const layers = Array.isArray(cfg.outerArmor) ? cfg.outerArmor : [cfg.outerArmor];
      for (let i = 0; i < layers.length; i++) {
        outerRadius = Math.max(
          outerRadius,
          bodyRadius * (layers[i]?.radiusMultiplier ?? 1.55)
        );
      }
    }
    return outerRadius + extraPad;
  }

  getViewportBoundsForSpawn(extraCtx = this._lastExtraCtx) {
    const viewport = extraCtx?.viewport || null;
    let halfW = 1320;
    let halfH = 760;
    if (viewport && viewport.width > 0 && viewport.height > 0) {
      const effZoom = Math.max(
        0.35,
        Math.min(viewport.zoom || 0.85, viewport.targetZoom || viewport.zoom || 0.85)
      );
      halfW = Math.max(460, (viewport.width * 0.5) / effZoom);
      halfH = Math.max(300, (viewport.height * 0.5) / effZoom);
    } else if (typeof window !== 'undefined' && window.innerWidth > 0 && window.innerHeight > 0) {
      const chassisZoom = CONFIG.PLAYER?.chassis?.[this._lastChassisKey]?.cameraZoom || CONFIG.CAMERA?.defaultZoom || 0.85;
      const effZoom = Math.max(0.42, Math.min(0.85, chassisZoom * 0.88));
      halfW = Math.max(460, (window.innerWidth * 0.5) / effZoom);
      halfH = Math.max(300, (window.innerHeight * 0.5) / effZoom);
    } else {
      const chassisCfgMap = CONFIG.PLAYER?.chassis || {};
      let minChassisZoom = chassisCfgMap[this._lastChassisKey]?.cameraZoom || CONFIG.CAMERA?.defaultZoom || 0.85;
      const humanEntries = Array.isArray(extraCtx?.humanEntries) ? extraCtx.humanEntries : null;
      if (humanEntries) {
        for (let i = 0; i < humanEntries.length; i++) {
          const entry = humanEntries[i];
          const cKey = entry?.activeChassis || entry?.unit?.activeChassis;
          const z = chassisCfgMap[cKey]?.cameraZoom;
          if (z && z < minChassisZoom) minChassisZoom = z;
        }
      }
      const estZoom = Math.max(0.55, Math.min(0.85, minChassisZoom * 0.88));
      halfW = Math.max(1220, Math.min(1820, Math.round(960 / estZoom)));
      halfH = Math.max(700, Math.min(1060, Math.round(540 / estZoom)));
    }
    return { halfW, halfH, viewport };
  }

  computeOffscreenSpawnPosition(anchor, outerRadius, extraCtx = this._lastExtraCtx, opts = {}) {
    const { halfW, halfH, viewport } = this.getViewportBoundsForSpawn(extraCtx);
    const extraOffscreenBuffer = opts.extraBuffer ?? 75;
    const randomBand = opts.randomBand ?? 180;
    const allyMinClearance = opts.allyMinClearance ?? (460 + outerRadius);

    const screenRefs = [];
    const seen = new Set();
    const addScreenRef = (ref) => {
      if (!ref || !Number.isFinite(ref.x) || !Number.isFinite(ref.y)) return;
      const key = `${Math.round(ref.x)}:${Math.round(ref.y)}`;
      if (seen.has(key)) return;
      seen.add(key);
      screenRefs.push(ref);
    };

    const humanEntries = Array.isArray(extraCtx?.humanEntries) ? extraCtx.humanEntries : null;
    if (humanEntries) {
      for (let i = 0; i < humanEntries.length; i++) {
        const entry = humanEntries[i];
        const u = entry?.unit;
        if (u && !entry.isSpectating && !u.dead && !u.destroyed && !u.isDying) {
          addScreenRef(u);
        }
      }
    }
    if (viewport && Number.isFinite(viewport.cameraX) && Number.isFinite(viewport.cameraY)) {
      addScreenRef({ x: viewport.cameraX, y: viewport.cameraY });
    }
    addScreenRef(anchor || this._lastPlayer || { x: 0, y: 0 });

    const allyRefs = [];
    for (let i = 0; i < this.allies.length; i++) {
      const a = this.allies[i];
      if (!a || a.dead || a.destroyed || a.isDying) continue;
      if (!Number.isFinite(a.x) || !Number.isFinite(a.y)) continue;
      allyRefs.push(a);
    }

    const centerRef = (viewport && Number.isFinite(viewport.cameraX) && Number.isFinite(viewport.cameraY))
      ? { x: viewport.cameraX, y: viewport.cameraY }
      : (anchor || screenRefs[0] || { x: 0, y: 0 });

    const reqHalfW = halfW + outerRadius + 32;
    const reqHalfH = halfH + outerRadius + 32;
    const clearW = halfW + outerRadius + extraOffscreenBuffer;
    const clearH = halfH + outerRadius + extraOffscreenBuffer;
    const clearDiag = Math.hypot(clearW, clearH);

    let bestOffscreenX = null;
    let bestOffscreenY = null;
    let bestOffscreenAllyDist = -Infinity;

    let bestFallbackX = centerRef.x + clearW;
    let bestFallbackY = centerRef.y;
    let bestFallbackEdgeClear = -Infinity;

    for (let attempt = 0; attempt < 28; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const cosA = Math.abs(Math.cos(angle));
      const sinA = Math.abs(Math.sin(angle));
      const edgeX = cosA > 0.01 ? (clearW / cosA) : clearDiag;
      const edgeY = sinA > 0.01 ? (clearH / sinA) : clearDiag;
      const minReqDist = Math.min(clearDiag, edgeX, edgeY);
      const expansion = attempt >= 20 ? 360 : (attempt >= 12 ? 160 : 0);
      const dist = minReqDist + expansion + Math.random() * randomBand;

      const cx = centerRef.x + Math.cos(angle) * dist;
      const cy = centerRef.y + Math.sin(angle) * dist;

      let minEdgeClear = Infinity;
      for (let rIdx = 0; rIdx < screenRefs.length; rIdx++) {
        const ref = screenRefs[rIdx];
        const adx = Math.abs(cx - ref.x);
        const ady = Math.abs(cy - ref.y);
        const edgeClear = Math.max(adx - reqHalfW, ady - reqHalfH);
        if (edgeClear < minEdgeClear) minEdgeClear = edgeClear;
      }

      let minAllyDist = Infinity;
      for (let aIdx = 0; aIdx < allyRefs.length; aIdx++) {
        const ally = allyRefs[aIdx];
        const dAlly = Math.hypot(cx - ally.x, cy - ally.y);
        if (dAlly < minAllyDist) minAllyDist = dAlly;
      }

      const isAllOffscreen = minEdgeClear >= 0;
      const isClearOfAllies = minAllyDist >= allyMinClearance;

      if (isAllOffscreen && isClearOfAllies) {
        return { x: cx, y: cy };
      }

      if (isAllOffscreen && minAllyDist > bestOffscreenAllyDist) {
        bestOffscreenAllyDist = minAllyDist;
        bestOffscreenX = cx;
        bestOffscreenY = cy;
      }

      if (minEdgeClear > bestFallbackEdgeClear) {
        bestFallbackEdgeClear = minEdgeClear;
        bestFallbackX = cx;
        bestFallbackY = cy;
      }
    }

    if (bestOffscreenX !== null) {
      return { x: bestOffscreenX, y: bestOffscreenY };
    }
    return { x: bestFallbackX, y: bestFallbackY };
  }

  computeBossSpawnPosition(anchor, cfg, extraCtx = this._lastExtraCtx) {
    const bossOuterRadius = this.estimateEnemyOuterRadius(cfg, 35);
    return this.computeOffscreenSpawnPosition(anchor, bossOuterRadius, extraCtx, {
      extraBuffer: 110,
      randomBand: 150,
      allyMinClearance: 540 + bossOuterRadius
    });
  }

  isAresArchetype(archetype) {
    if (!archetype) return false;
    if (archetype === 'ares') return true;
    const cfg = CONFIG.ENEMIES?.[archetype];
    return Boolean(cfg && (cfg.name === 'Sovereign' || cfg.fullName === 'Sovereign'));
  }

  isMirageArchetype(archetype) {
    if (!archetype) return false;
    if (archetype === 'mirage') return true;
    const cfg = CONFIG.ENEMIES?.[archetype];
    return Boolean(cfg && (cfg.key === 'mirage' || cfg.name === 'Mirage' || cfg.fullName === 'Mirage'));
  }

  hasLivingAres() {
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e || e.dead || e.destroyed || e.isDying) continue;
      if (
        e.archetypeKey === 'ares' ||
        e.config?.key === 'ares' ||
        e.config?.name === 'Sovereign' ||
        e.config?.fullName === 'Sovereign'
      ) {
        return true;
      }
    }
    return false;
  }

  hasLivingMirage() {
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e || e.dead || e.destroyed || e.isDying) continue;
      if (
        e.archetypeKey === 'mirage' ||
        e.config?.key === 'mirage' ||
        e.config?.name === 'Mirage' ||
        e.config?.fullName === 'Mirage'
      ) {
        return true;
      }
    }
    return false;
  }

  getBossIntroProfile(archetype) {
    if (this.gameMode === 'endless') return null;
    if (this.isAresArchetype(archetype) && !this.hasLivingAres()) return 'ares';
    if (this.isMirageArchetype(archetype) && !this.hasLivingMirage()) return 'mirage';
    return null;
  }

  completeAresEntrance(fromTimeout = false) {
    if (!this.aresIntroState) return null;
    const intro = this.aresIntroState;
    this.aresIntroState = null;
    const anchor = intro.anchor || this._lastPlayer;
    const primary = this.spawnSingleEnemy(
      anchor,
      intro.archetype,
      intro.xOverride,
      intro.yOverride,
      { ...intro.opts, skipAresIntro: true }
    );
    if (Array.isArray(intro.extraSpawns)) {
      for (let i = 0; i < intro.extraSpawns.length; i++) {
        const extra = intro.extraSpawns[i];
        this.spawnSingleEnemy(
          extra.anchor || anchor,
          extra.archetype,
          extra.xOverride,
          extra.yOverride,
          { ...extra.opts, skipAresIntro: true }
        );
      }
    }
    if (fromTimeout) {
      this.onAresEntranceTimeout?.();
    }
    return primary;
  }

  spawnSingleEnemy(player, archetype, xOverride = null, yOverride = null, opts = {}) {
    const introProfile = !opts.skipAresIntro ? this.getBossIntroProfile(archetype) : null;
    if (introProfile) {
      const anchor = player || this._lastPlayer || null;
      if (!this.aresIntroState) {
        const defaultWait = introProfile === 'mirage'
          ? (this.mirageIntroMaxWaitSec ?? 8.0)
          : (this.aresIntroMaxWaitSec ?? 34.0);
        this.aresIntroState = {
          archetype,
          profile: introProfile,
          anchor,
          xOverride,
          yOverride,
          opts: { ...opts, skipAresIntro: true },
          extraSpawns: [],
          elapsed: 0,
          maxWaitSec: opts.aresMaxWaitSec ?? defaultWait
        };
        this.onAresEntranceStart?.(archetype, introProfile);
      } else {
        this.aresIntroState.extraSpawns.push({
          archetype,
          anchor,
          xOverride,
          yOverride,
          opts: { ...opts, skipAresIntro: true }
        });
      }
      return null;
    }

    let x = xOverride;
    let y = yOverride;
    const cfg = CONFIG.ENEMIES[archetype];
    if (x === null || y === null) {
      if (cfg && cfg.isBoss) {
        const pos = this.computeBossSpawnPosition(player, cfg, this._lastExtraCtx);
        x = pos.x;
        y = pos.y;
      } else {
        const enemyOuterRadius = this.estimateEnemyOuterRadius(cfg, 26);
        const pos = this.computeOffscreenSpawnPosition(player, enemyOuterRadius, this._lastExtraCtx, {
          extraBuffer: 75,
          randomBand: 180
        });
        x = pos.x;
        y = pos.y;
      }
    }

    const enemy = new EnemyUnit(x, y, archetype, this.waveNumber, opts);
    enemy.onBurningDeath = (e, clipIndex, duration) => {
      this.onEnemyBurningDeath?.(e, clipIndex, duration);
    };
    enemy.onAmmoRackExplosion = (e, spawnBullet = false) => {
      if (spawnBullet && Array.isArray(this.enemyBullets)) {
        const blastDamage = Math.max(45, Math.min(160, (e.maxHp || 100) * 0.45));
        this.enemyBullets.push(createAmmoRackExplosionBullet(e.x, e.y, e.radius || 25, blastDamage, e));
      }
      this.spawnShatterParticles(e.x, e.y, '#ff7b29', 16);
      this.spawnShatterParticles(e.x, e.y, '#3a3a3a', 10);
      this.onAmmoRackExplosion?.(e);
    };
    enemy.onSplitDeath = (e, splitSpec) => {
      if (!splitSpec || !splitSpec.key || !(splitSpec.count > 0)) return;
      const childCfg = CONFIG.ENEMIES?.[splitSpec.key];
      if (!childCfg) return;
      const count = Math.max(1, Math.floor(splitSpec.count));
      const baseAngle = Number.isFinite(e.angle) ? e.angle : Math.random() * Math.PI * 2;
      const spreadOffset = Math.max(14, (e.radius || 22) * 0.65);
      const burstSpeed = splitSpec.burstSpeed ?? 185;
      for (let i = 0; i < count; i++) {
        const ang = baseAngle + (i * (Math.PI * 2)) / count + (Math.random() - 0.5) * 0.35;
        const cx = e.x + Math.cos(ang) * spreadOffset;
        const cy = e.y + Math.sin(ang) * spreadOffset;
        const child = this.spawnSingleEnemy(e.currentTarget || player, splitSpec.key, cx, cy, {
          skipAresIntro: true,
          squadId: e.squadId,
          spawnIFrames: splitSpec.spawnIFrames ?? 0.45
        });
        if (child) {
          child.angle = ang;
          child.vx += Math.cos(ang) * burstSpeed;
          child.vy += Math.sin(ang) * burstSpeed;
        }
      }
    };
    if (enemy.isBoss && player) {
      enemy.angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
    }
    this.enemies.push(enemy);
    if (enemy.isBoss) {
      this.onBossSpawned?.(enemy);
    }
    return enemy;
  }

  getRemainingEnemyCount() {
    const activeEnemies = this.countActiveNonMinionEnemies();
    const pendingAresIntro = this.aresIntroState
      ? 1 + (this.aresIntroState.extraSpawns ? this.aresIntroState.extraSpawns.length : 0)
      : 0;
    return this.enemyQueue.length + this.pendingBossQueue.length + pendingAresIntro + activeEnemies;
  }

  getActiveBosses() {
    const bosses = [];
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e && e.isBoss && !e.dead && !e.destroyed) {
        bosses.push(e);
      }
    }
    return bosses;
  }

  getLastEnemyPointers(maxRemaining = 5) {
    if (
      this.isBreak ||
      this.isPreWaveBriefing ||
      this.aresIntroState ||
      (this.graceTimer || 0) > 0 ||
      this.enemyQueue.length > 0 ||
      this.pendingBossQueue.length > 0
    ) {
      return [];
    }
    const remaining = this.countActiveNonMinionEnemies();
    if (remaining <= 0 || remaining > maxRemaining) return [];
    const out = [];
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e || e.dead || e.destroyed || e.isDying || e.isBoss || e.isBossMinion || e.isBossDrone) continue;
      if (e.hp !== undefined && e.hp <= 0) continue;
      out.push(e);
    }
    return out;
  }

  getActiveBoss() {
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e && e.isBoss && !e.dead && !e.destroyed) return e;
    }
    return null;
  }

  getMobileParticleBudget() {
    if (this.mobileQualityTier >= 2) return { max: 24, scale: 0.25 };
    if (this.mobileQualityTier === 1) return { max: 60, scale: 0.35 };
    return { max: 110, scale: 0.5 };
  }

  setMobileMode(isMobile) {
    this.isMobile = Boolean(isMobile);
    if (!this.isMobile) {
      this.mobileQualityTier = 0;
    } else {
      const { max } = this.getMobileParticleBudget();
      if (this.particles.length > max) {
        this.particles.splice(0, this.particles.length - max);
      }
    }
  }

  setMobileQualityTier(tier) {
    const nextTier = Math.max(0, Math.min(2, Math.round(Number(tier) || 0)));
    this.mobileQualityTier = nextTier;
    if (this.isMobile) {
      const { max } = this.getMobileParticleBudget();
      if (this.particles.length > max) {
        this.particles.splice(0, this.particles.length - max);
      }
    }
  }

  spawnShatterParticles(x, y, color, count = 8) {
    const rawCount = Math.max(0, Math.round(Number(count) || 0));
    if (rawCount <= 0) return;
    if (!this.isMobile) {
      for (let i = 0; i < rawCount; i++) {
        this.particles.push(new Particle(x, y, color));
      }
      return;
    }
    const { max: maxMobileParticles, scale } = this.getMobileParticleBudget();
    const roomLeft = maxMobileParticles - this.particles.length;
    if (roomLeft <= 0) return;
    const scaledCount = Math.min(roomLeft, Math.max(1, Math.round(rawCount * scale)));
    for (let i = 0; i < scaledCount; i++) {
      this.particles.push(new Particle(x, y, color));
    }
  }

  draw(canvasMgr, opts = {}) {
    const showOverlays = !opts.skipOverlays;
    const bounds = canvasMgr._camBounds;
    for (let i = 0; i < this.shapes.length; i++) {
      const s = this.shapes[i];
      if (bounds) {
        const pad = (s.radius || 30) + 32;
        if (s.x + pad < bounds.minX || s.x - pad > bounds.maxX || s.y + pad < bounds.minY || s.y - pad > bounds.maxY) {
          continue;
        }
      }
      s.draw(canvasMgr, showOverlays);
    }
    // Draw infantry under bushes so soldiers can take cover beneath foliage while tanks stay on top.
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e || e.config?.enemyClass !== 'Infantry') continue;
      if (bounds) {
        const pad = (e.radius || 40) * 3.5 + 180;
        if (e.x + pad < bounds.minX || e.x - pad > bounds.maxX || e.y + pad < bounds.minY || e.y - pad > bounds.maxY) {
          continue;
        }
      }
      e.draw(canvasMgr, showOverlays);
    }
    this.drawBushCanopies(canvasMgr);
    for (let i = 0; i < this.allies.length; i++) {
      const a = this.allies[i];
      if (opts.skipGustav && a && a.activeChassis === 'gustav') continue;
      if (bounds) {
        const pad = (a.radius || 30) * 3.5 + 140;
        if (a.x + pad < bounds.minX || a.x - pad > bounds.maxX || a.y + pad < bounds.minY || a.y - pad > bounds.maxY) {
          continue;
        }
      }
      a.draw(canvasMgr, showOverlays);
    }
    let hasOverEnemyBullets = false;
    for (let i = 0; i < this.enemyBullets.length; i++) {
      const b = this.enemyBullets[i];
      if (b.drawAboveTank) {
        hasOverEnemyBullets = true;
        continue;
      }
      if (bounds) {
        const pad = (b.radius || 14) * 2.2 + 48;
        if (b.x + pad < bounds.minX || b.x - pad > bounds.maxX || b.y + pad < bounds.minY || b.y - pad > bounds.maxY) {
          continue;
        }
      }
      b.draw(canvasMgr.ctx);
    }
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e || e.config?.enemyClass === 'Infantry') continue;
      if (bounds) {
        const pad = (e.radius || 40) * 3.5 + 180;
        if (e.x + pad < bounds.minX || e.x - pad > bounds.maxX || e.y + pad < bounds.minY || e.y - pad > bounds.maxY) {
          continue;
        }
      }
      e.draw(canvasMgr, showOverlays);
    }
    if (hasOverEnemyBullets) {
      for (let i = 0; i < this.enemyBullets.length; i++) {
        const b = this.enemyBullets[i];
        if (!b.drawAboveTank) continue;
        if (bounds) {
          const pad = (b.radius || 14) * 2.2 + 48;
          if (b.x + pad < bounds.minX || b.x - pad > bounds.maxX || b.y + pad < bounds.minY || b.y - pad > bounds.maxY) {
            continue;
          }
        }
        b.draw(canvasMgr.ctx);
      }
    }
    if (!opts.skipParticles) {
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        if (bounds) {
          const pad = (p.radius || 10) + 24;
          if (p.x + pad < bounds.minX || p.x - pad > bounds.maxX || p.y + pad < bounds.minY || p.y - pad > bounds.maxY) {
            continue;
          }
        }
        p.draw(canvasMgr.ctx);
      }
    }
  }

  hasVisibleGustavAllies(canvasMgr) {
    const bounds = canvasMgr?._camBounds;
    for (let i = 0; i < this.allies.length; i++) {
      const a = this.allies[i];
      if (!a || (a.dead && !a.isDying) || a.destroyed || a.activeChassis !== 'gustav') continue;
      if (!bounds) return true;
      const scale = a.isDying ? 1.9 : 1.0;
      const pad = (a.radius || 50) * 4.2 * scale + 220;
      if (a.x + pad >= bounds.minX && a.x - pad <= bounds.maxX && a.y + pad >= bounds.minY && a.y - pad <= bounds.maxY) {
        return true;
      }
    }
    return false;
  }

  drawGustavAllies(canvasMgr, opts = {}) {
    const showOverlays = Boolean(opts.showOverlays);
    const bounds = canvasMgr._camBounds;
    for (let i = 0; i < this.allies.length; i++) {
      const a = this.allies[i];
      if (!a || (a.dead && !a.isDying) || a.destroyed || a.activeChassis !== 'gustav') continue;
      if (bounds) {
        const scale = a.isDying ? 1.9 : 1.0;
        const pad = (a.radius || 50) * 4.2 * scale + 220;
        if (a.x + pad < bounds.minX || a.x - pad > bounds.maxX || a.y + pad < bounds.minY || a.y - pad > bounds.maxY) {
          continue;
        }
      }
      a.draw(canvasMgr, showOverlays);
    }
  }

  drawBushCanopies(canvasMgr) {
    const bounds = canvasMgr._camBounds;
    for (let i = 0; i < this.shapes.length; i++) {
      const s = this.shapes[i];
      if (!s || s.destroyed || (!s.isBush && !s.config?.isBush)) continue;
      if (bounds) {
        const pad = (s.radius || 30) + 32;
        if (s.x + pad < bounds.minX || s.x - pad > bounds.maxX || s.y + pad < bounds.minY || s.y - pad > bounds.maxY) {
          continue;
        }
      }
      s.drawCanopy(canvasMgr);
    }
  }

  drawTreeCanopies(canvasMgr) {
    const bounds = canvasMgr._camBounds;
    for (let i = 0; i < this.shapes.length; i++) {
      const s = this.shapes[i];
      if (!s || s.destroyed || (!s.isTree && !s.config?.isTree)) continue;
      if (bounds) {
        const pad = Math.max(s.radius || 42, s.canopyRadius || s.config?.canopyRadius || 125) + 48;
        if (s.x + pad < bounds.minX || s.x - pad > bounds.maxX || s.y + pad < bounds.minY || s.y - pad > bounds.maxY) {
          continue;
        }
      }
      s.drawCanopy(canvasMgr);
    }
  }

  drawParticles(canvasMgr) {
    const bounds = canvasMgr._camBounds;
    for (let i = 0; i < this.particles.length; i++) {
      const p = this.particles[i];
      if (bounds) {
        const pad = (p.radius || 10) + 24;
        if (p.x + pad < bounds.minX || p.x - pad > bounds.maxX || p.y + pad < bounds.minY || p.y - pad > bounds.maxY) {
          continue;
        }
      }
      p.draw(canvasMgr.ctx);
    }
  }

  drawOverlays(canvasMgr, opts = {}) {
    const bounds = canvasMgr._camBounds;
    if (!opts.skipParticles) {
      this.drawParticles(canvasMgr);
    }
    if (!opts.skipCanopies) {
      this.drawTreeCanopies(canvasMgr);
    }
    for (let i = 0; i < this.shapes.length; i++) {
      const s = this.shapes[i];
      if (s.isTree || s.config?.isTree || s.isBush || s.config?.isBush || s.isIndestructible || s.config?.isIndestructible) continue;
      if (bounds) {
        const pad = (s.radius || 30) + 32;
        if (s.x + pad < bounds.minX || s.x - pad > bounds.maxX || s.y + pad < bounds.minY || s.y - pad > bounds.maxY) {
          continue;
        }
      }
      s.drawOverlays(canvasMgr.ctx);
    }
    for (let i = 0; i < this.allies.length; i++) {
      const a = this.allies[i];
      if (bounds) {
        const pad = (a.radius || 30) * 3.5 + 220;
        if (a.x + pad < bounds.minX || a.x - pad > bounds.maxX || a.y + pad < bounds.minY || a.y - pad > bounds.maxY) {
          continue;
        }
      }
      a.drawOverlays(canvasMgr);
    }
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (bounds) {
        const pad = (e.radius || 40) * 3.5 + 240;
        if (e.x + pad < bounds.minX || e.x - pad > bounds.maxX || e.y + pad < bounds.minY || e.y - pad > bounds.maxY) {
          continue;
        }
      }
      e.drawOverlays(canvasMgr.ctx);
    }
  }
}
