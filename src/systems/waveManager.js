import { CONFIG } from '../core/config.js';
import { ResourceShape, EnemyUnit, Particle } from '../entities/enemy.js';
import { AllyTank } from '../entities/allyTank.js';
import { AllyCommunicationSystem } from '../entities/allyComms.js';
import { PhysicsSystem } from './physics.js';

export class WaveManager {
  constructor() {
    this.waveNumber = 1;
    this.isBreak = false;
    this.breakTimer = 0;
    this.graceTimer = 0;
    this.score = 0;
    this.isPaused = false;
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
    this.onHumanKilledShape = null;
    this.onHumanKilledEnemy = null;
    this.onAllyKilledShape = null;
    this.onAllyKilledEnemy = null;
    this._lastPlayer = null;
    this._lastChassisKey = 'basic';
    this._lastExtraCtx = {};

    this.enemyQueue = [];
    this.pendingBossQueue = [];
    this.aresIntroState = null;
    this.aresIntroMaxWaitSec = 34.0;
    this.spawnTimer = 0;

    this.shapes = [];
    this.enemies = [];
    this.allies = [];
    this.particles = [];
    this.enemyBullets = [];
    this.nextSquadId = 1;

    // Do not load or start arena wave until run begins
  }

  clearAll() {
    const hadAresIntro = Boolean(this.aresIntroState);
    this.aresIntroState = null;
    if (hadAresIntro) {
      this.onAresEntranceCancelled?.();
    }
    this.shapes = [];
    this.enemies = [];
    this.allies = [];
    this.particles = [];
    this.enemyBullets = [];
    this.enemyQueue = [];
    this.pendingBossQueue = [];
    this.graceTimer = 0;
    this.breakTimer = 0;
    this.spawnTimer = 0;
    this.isBreak = false;
    this.score = 0;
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
    const playerColor = {
      fill: player?.fillColor || '#00b2e1',
      stroke: player?.strokeColor || '#0083a8'
    };

    for (let i = 0; i < hired.length; i++) {
      const slotCfg = hired[i];
      const angle = ((i - (hired.length - 1) / 2) * 0.95) + Math.PI * 0.85;
      const dist = 120;
      const ax = (player?.x || 0) + Math.cos(angle) * dist;
      const ay = (player?.y || 0) + Math.sin(angle) * dist;

      const ally = new AllyTank(slotCfg, i, ax, ay, unlockedChassis, playerColor, playerChassis);
      ally.godMode = Boolean(allyGodMode);
      ally.syncLevelAndProgression(initialLevel, unlockedChassis, crewLevels, Boolean(allyGodMode), playerChassis, this.allies, this.waveNumber);
      this.allies.push(ally);
    }

    AllyCommunicationSystem.onSpawned(this.allies, player);
  }

  clearShapes() {
    this.shapes = [];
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
    this.waveNumber = Math.max(1, waveNum);
    this.respawnEligibleAllies(this.waveNumber);
  }

  respawnEligibleAllies(waveNum = this.waveNumber) {
    if (!Array.isArray(this.allies) || this.allies.length === 0) return [];
    const entries = Array.isArray(this._lastExtraCtx?.humanEntries) ? this._lastExtraCtx.humanEntries : null;
    let player = this._lastPlayer;
    if (entries && entries.length > 0) {
      const aliveEntry = entries.find(e => e && e.unit && !e.isSpectating && !e.unit.dead && !e.unit.isDying && !e.unit.isDowned)
        || entries.find(e => e && e.unit && !e.isSpectating && !e.unit.dead && !e.unit.isDying);
      if (aliveEntry) player = aliveEntry.unit;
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

  spawnShape(player, shapeType = 'square', count = 1, nearPlayer = true) {
    const minR = CONFIG.SHAPES.minSpawnDist ?? 380;
    const maxR = Math.max(minR + 100, CONFIG.SHAPES.maxSpawnDist ?? 2800);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = nearPlayer
        ? (60 + Math.random() * 140)
        : Math.sqrt(minR * minR + Math.random() * (maxR * maxR - minR * minR));
      const x = (player ? player.x : 0) + Math.cos(angle) * dist;
      const y = (player ? player.y : 0) + Math.sin(angle) * dist;
      this.shapes.push(new ResourceShape(x, y, shapeType));
    }
  }

  startWave(waveNum) {
    this.waveNumber = waveNum;
    this.isBreak = false;
    this.enemyQueue = [];
    this.pendingBossQueue = [];
    this.spawnTimer = 0;
    this.respawnEligibleAllies(waveNum);

    const graceInterval = (CONFIG.WAVE && CONFIG.WAVE.graceInterval) ? CONFIG.WAVE.graceInterval : 5;
    const graceDuration = (CONFIG.WAVE && CONFIG.WAVE.graceDuration) ? CONFIG.WAVE.graceDuration : 20.0;
    const isGraceWave = (waveNum === 1) || (waveNum % graceInterval === 0);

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

    // Queue one random boss from all bosses eligible on this milestone wave (every 15 waves by default)
    const eligibleBosses = Object.keys(CONFIG.ENEMIES).filter(key => {
      const cfg = CONFIG.ENEMIES[key];
      if (!cfg || !cfg.isBoss) return false;
      const interval = cfg.bossWaveInterval || 15;
      const minW = cfg.minWave || interval;
      return this.waveNumber >= minW && this.waveNumber % interval === 0;
    });
    if (eligibleBosses.length > 0) {
      const chosenBoss = eligibleBosses[Math.floor(Math.random() * eligibleBosses.length)];
      this.pendingBossQueue.push(chosenBoss);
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
    const baseActive = cfg.baseMaxActiveEnemies ?? 14;
    const perWave = cfg.maxActivePerWave ?? 0.85;
    const cap = cfg.maxActiveCap ?? 45;
    return Math.min(cap, Math.max(baseActive, Math.round(baseActive + (w - 1) * perWave)));
  }

  getSpawnInterval(waveNum = this.waveNumber) {
    const base = (CONFIG.WAVE && CONFIG.WAVE.spawnInterval !== undefined) ? CONFIG.WAVE.spawnInterval : 1.45;
    const minInterval = (CONFIG.WAVE && CONFIG.WAVE.minSpawnInterval !== undefined) ? CONFIG.WAVE.minSpawnInterval : 0.55;
    const decay = (CONFIG.WAVE && CONFIG.WAVE.spawnIntervalDecay !== undefined) ? CONFIG.WAVE.spawnIntervalDecay : 0.96;
    const w = Math.max(1, waveNum || 1);
    return Math.max(minInterval, base * Math.pow(decay, w - 1));
  }

  update(dt, player, playerWeapon, activeChassisKey, playerStats = {}, extraCtx = {}) {
    if (player) this._lastPlayer = player;
    if (activeChassisKey) this._lastChassisKey = activeChassisKey;
    if (extraCtx) this._lastExtraCtx = extraCtx;
    if (this.isPaused) return;

    const rawHumanEntries = Array.isArray(extraCtx?.humanEntries) && extraCtx.humanEntries.length > 0
      ? extraCtx.humanEntries
      : null;
    const activeHumanEntries = rawHumanEntries
      ? rawHumanEntries.filter(e => e && e.unit && !e.isSpectating && !e.unit.dead && !e.unit.destroyed && !e.unit.isDying)
      : null;
    const activeHumanUnits = activeHumanEntries
      ? activeHumanEntries.map(e => e.unit)
      : (player ? [player] : []);
    const livingHumanUnits = activeHumanUnits.filter(u => u && !u.isDowned);
    const spawnRefUnits = livingHumanUnits.length > 0 ? livingHumanUnits : activeHumanUnits;
    const pickSpawnAnchor = () => {
      if (spawnRefUnits.length > 0) {
        return spawnRefUnits[Math.floor(Math.random() * spawnRefUnits.length)];
      }
      return player || { x: 0, y: 0, radius: 25 };
    };
    const primaryTarget = livingHumanUnits[0] || activeHumanUnits[0] || player;

    let activeEnemies = this.enemies.filter(e => !e.dead && !e.isBossMinion);
    const maxActiveOnField = this.getMaxActiveEnemies(this.waveNumber);

    if (this.aresIntroState) {
      if (!this.aresIntroState.anchor && primaryTarget) {
        this.aresIntroState.anchor = primaryTarget;
      }
      this.aresIntroState.elapsed += dt;
      if (this.aresIntroState.elapsed >= this.aresIntroState.maxWaitSec) {
        this.completeAresEntrance(true);
        activeEnemies = this.enemies.filter(e => !e.dead && !e.isBossMinion);
      }
    }

    if (this.graceTimer > 0) {
      this.graceTimer -= dt;
    } else if (!this.isBreak && !this.aresIntroState) {
      while (this.pendingBossQueue.length > 0) {
        const bossKey = this.pendingBossQueue.shift();
        this.spawnSingleEnemy(pickSpawnAnchor(), bossKey);
        if (this.aresIntroState) break;
      }
      if (!this.aresIntroState && this.enemyQueue.length > 0) {
        const spawnInterval = this.getSpawnInterval();
        if (activeEnemies.length < maxActiveOnField) {
          this.spawnTimer += dt;
          if (this.spawnTimer >= spawnInterval) {
            this.spawnTimer = Math.min(spawnInterval * 0.5, this.spawnTimer - spawnInterval);
            const archetype = this.enemyQueue.shift();
            const cfg = CONFIG.ENEMIES[archetype];
            const anchor = pickSpawnAnchor();
            if (cfg && Array.isArray(cfg.squadSizes) && cfg.squadSizes.length > 0) {
              this.spawnEnemySquad(anchor, archetype);
            } else {
              this.spawnSingleEnemy(anchor, archetype);
            }
            activeEnemies = this.enemies.filter(e => !e.dead && !e.isBossMinion);
          }
        } else {
          this.spawnTimer = Math.min(this.spawnTimer, spawnInterval);
        }
      }
    }

    if (!this.isBreak && !this.aresIntroState && this.graceTimer <= 0 && this.enemyQueue.length === 0 && this.pendingBossQueue.length === 0 && activeEnemies.length === 0) {
      this.isBreak = true;
      this.breakTimer = CONFIG.WAVE.breakDuration;
      AllyCommunicationSystem.onWaveCleared(this.waveNumber, this.allies, primaryTarget);
      this.onWaveBreakStarted?.(this.waveNumber);
    } else if (this.isBreak && !this.aresIntroState) {
      this.breakTimer -= dt;
      if (this.breakTimer <= 0) {
        this.startWave(this.waveNumber + 1);
      }
    }

    this.maintainShapes(primaryTarget, spawnRefUnits);

    const allyCtx = {
      player: primaryTarget,
      humanPlayers: activeHumanUnits,
      allies: this.allies,
      enemies: this.enemies,
      shapes: this.shapes,
      enemyBullets: this.enemyBullets,
      waveMgr: this,
      squadStance: extraCtx.squadStance || 'AUTO',
      crewLevels: extraCtx.crewLevels || {},
      allyGodMode: Boolean(extraCtx.allyGodMode)
    };
    for (let i = 0; i < this.allies.length; i++) {
      this.allies[i].update(dt, allyCtx);
    }

    let playerProjectiles = [];
    if (activeHumanEntries) {
      for (let i = 0; i < activeHumanEntries.length; i++) {
        const ws = activeHumanEntries[i].weaponSys;
        if (!ws) continue;
        if (ws.projectiles?.length) playerProjectiles = playerProjectiles.concat(ws.projectiles);
        if (ws.drones?.length) playerProjectiles = playerProjectiles.concat(ws.drones);
      }
    } else {
      const rawProjectiles = (playerWeapon && playerWeapon.projectiles) ? playerWeapon.projectiles : [];
      const rawDrones = (playerWeapon && playerWeapon.drones) ? playerWeapon.drones : [];
      playerProjectiles = rawDrones.length > 0 ? rawProjectiles.concat(rawDrones) : rawProjectiles.slice();
    }
    for (let i = 0; i < this.allies.length; i++) {
      const a = this.allies[i];
      if (!a || a.dead || a.destroyed || !a.weaponSys) continue;
      if (a.weaponSys.projectiles?.length) playerProjectiles = playerProjectiles.concat(a.weaponSys.projectiles);
      if (a.weaponSys.drones?.length) playerProjectiles = playerProjectiles.concat(a.weaponSys.drones);
    }

    for (const s of this.shapes) s.update(dt, this);
    const totalRemainingEnemies = this.getRemainingEnemyCount();
    const enemyAllyList = activeHumanEntries
      ? livingHumanUnits.filter(u => u !== primaryTarget).concat(this.allies)
      : this.allies;
    for (const e of this.enemies) {
      e.update(dt, primaryTarget, this.enemyBullets, playerStats.moveSpeed || 0, this.enemies, playerProjectiles, totalRemainingEnemies, this.shapes, enemyAllyList);
    }
    const enemyBulletCount = this.enemyBullets.length;
    for (let i = 0; i < enemyBulletCount; i++) {
      this.enemyBullets[i].update(dt, this.enemyBullets);
    }

    // Despawn retreating enemies when they reach or exceed distance threshold from all active players so wave does not get stuck
    const retreatThreshold = (CONFIG.WAVE && CONFIG.WAVE.retreatDespawnThreshold) ? CONFIG.WAVE.retreatDespawnThreshold : 1200;
    const retreatThresholdSq = retreatThreshold * retreatThreshold;
    const retreatRefs = spawnRefUnits.length > 0 ? spawnRefUnits : (player ? [player] : []);
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e.dead && !e.destroyed && e.isRetreating) {
        let minDistSq = Infinity;
        for (let rIdx = 0; rIdx < retreatRefs.length; rIdx++) {
          const ref = retreatRefs[rIdx];
          const edx = e.x - ref.x;
          const edy = e.y - ref.y;
          const dSq = edx * edx + edy * edy;
          if (dSq < minDistSq) minDistSq = dSq;
        }
        if (minDistSq >= retreatThresholdSq) {
          e.despawn();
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

    // Immediate check if wave cleared after despawns and collisions
    if (!this.isBreak && !this.aresIntroState && this.graceTimer <= 0 && this.enemyQueue.length === 0 && this.pendingBossQueue.length === 0 && this.enemies.filter(e => !e.dead && !e.isBossMinion).length === 0) {
      this.isBreak = true;
      this.breakTimer = CONFIG.WAVE.breakDuration;
      AllyCommunicationSystem.onWaveCleared(this.waveNumber, this.allies, primaryTarget);
      this.onWaveBreakStarted?.(this.waveNumber);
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
    const refs = (Array.isArray(refUnits) && refUnits.length > 0)
      ? refUnits
      : (player ? [player] : [{ x: 0, y: 0 }]);
    const despawnR = CONFIG.SHAPES.despawnRadius ?? 3400;
    const despawnRadiusSq = despawnR * despawnR;
    const despawnedForwardAngles = [];
    for (const shape of this.shapes) {
      if (!shape.isDying && !shape.destroyed) {
        let minDistSq = Infinity;
        let nearestRef = refs[0];
        let nearestDx = 0;
        let nearestDy = 0;
        for (let rIdx = 0; rIdx < refs.length; rIdx++) {
          const ref = refs[rIdx];
          const sdx = shape.x - ref.x;
          const sdy = shape.y - ref.y;
          const dSq = sdx * sdx + sdy * sdy;
          if (dSq < minDistSq) {
            minDistSq = dSq;
            nearestRef = ref;
            nearestDx = sdx;
            nearestDy = sdy;
          }
        }
        if (minDistSq > despawnRadiusSq) {
          shape.destroyed = true;
          if (nearestRef) despawnedForwardAngles.push(Math.atan2(-nearestDy, -nearestDx));
        }
      }
    }

    const shapeKeys = Object.keys(CONFIG.SHAPES.types);
    let totalSpawnWeight = 0;
    shapeKeys.forEach(key => {
      totalSpawnWeight += (CONFIG.SHAPES.types[key].spawnWeight || 1.0);
    });

    const minR = CONFIG.SHAPES.minSpawnDist ?? 380;
    const maxR = Math.max(minR + 100, CONFIG.SHAPES.maxSpawnDist ?? 2800);
    const outerFrontierMinR = Math.max(minR, maxR * 0.65);

    const baseMax = CONFIG.SHAPES.maxCount;
    let effectiveCoverage = 1.0;
    if (refs.length > 1) {
      const sepScale = maxR * 1.45;
      for (let i = 1; i < refs.length; i++) {
        const cur = refs[i];
        let nearestDistSq = Infinity;
        for (let j = 0; j < i; j++) {
          const prev = refs[j];
          const dx = cur.x - prev.x;
          const dy = cur.y - prev.y;
          const dSq = dx * dx + dy * dy;
          if (dSq < nearestDistSq) nearestDistSq = dSq;
        }
        const contribution = Math.min(1.0, Math.sqrt(nearestDistSq) / sepScale);
        effectiveCoverage += contribution;
      }
    }
    const targetCount = Math.min(baseMax * 4, Math.round(baseMax * effectiveCoverage));

    let activeShapesCount = this.shapes.filter(s => !s.dead && !s.destroyed).length;

    const maxRSq = maxR * maxR;
    const localCounts = new Array(refs.length).fill(0);
    if (refs.length > 1 && activeShapesCount < targetCount) {
      for (let i = 0; i < this.shapes.length; i++) {
        const s = this.shapes[i];
        if (!s || s.dead || s.destroyed) continue;
        for (let rIdx = 0; rIdx < refs.length; rIdx++) {
          const ref = refs[rIdx];
          const dx = s.x - ref.x;
          const dy = s.y - ref.y;
          if (dx * dx + dy * dy <= maxRSq) {
            localCounts[rIdx]++;
          }
        }
      }
    }

    const exhaustedRefs = new Array(refs.length).fill(false);
    const pickLeastCrowdedRefIndex = () => {
      if (refs.length === 1) return exhaustedRefs[0] ? -1 : 0;
      let minCount = Infinity;
      const candidates = [];
      for (let rIdx = 0; rIdx < refs.length; rIdx++) {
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

    const isInsideBoss = (sx, sy) => {
      for (const enemy of this.enemies) {
        if (!enemy.dead && !enemy.destroyed && enemy.isBoss) {
          const bdx = enemy.x - sx;
          const bdy = enemy.y - sy;
          const br = enemy.radius + 50;
          if (bdx * bdx + bdy * bdy < br * br) return true;
        }
      }
      return false;
    };

    while (activeShapesCount < targetCount && this.shapes.length < targetCount + 20) {
      const refIdx = pickLeastCrowdedRefIndex();
      if (refIdx < 0) break;
      const spawnRef = refs[refIdx];

      let x = 0;
      let y = 0;
      let validSpawn = false;
      let attempts = 0;
      const forwardHintAngle = despawnedForwardAngles.length > 0 ? despawnedForwardAngles.pop() : null;

      while (!validSpawn && attempts < 10) {
        attempts++;
        let angle;
        let dist;
        if (forwardHintAngle !== null) {
          angle = forwardHintAngle + (Math.random() - 0.5) * (Math.PI * 1.15);
          dist = Math.sqrt(outerFrontierMinR * outerFrontierMinR + Math.random() * (maxR * maxR - outerFrontierMinR * outerFrontierMinR));
        } else {
          angle = Math.random() * Math.PI * 2;
          dist = Math.sqrt(minR * minR + Math.random() * (maxR * maxR - minR * minR));
        }
        x = spawnRef.x + Math.cos(angle) * dist;
        y = spawnRef.y + Math.sin(angle) * dist;

        validSpawn = true;
        for (const existing of this.shapes) {
          if (!existing.dead && !existing.destroyed) {
            const edx = existing.x - x;
            const edy = existing.y - y;
            const r = existing.radius + 30;
            if (edx * edx + edy * edy < r * r) {
              validSpawn = false;
              break;
            }
          }
        }
        if (validSpawn) {
          for (const enemy of this.enemies) {
            if (!enemy.dead && !enemy.destroyed && enemy.isBoss) {
              const bdx = enemy.x - x;
              const bdy = enemy.y - y;
              const br = enemy.radius + 70;
              if (bdx * bdx + bdy * bdy < br * br) {
                validSpawn = false;
                break;
              }
            }
          }
        }
      }

      if (!validSpawn) {
        exhaustedRefs[refIdx] = true;
        continue;
      }

      let rand = Math.random() * totalSpawnWeight;
      let selectedType = shapeKeys[0] || 'square';

      for (const key of shapeKeys) {
        const w = CONFIG.SHAPES.types[key].spawnWeight || 1.0;
        if (rand < w) {
          selectedType = key;
          break;
        }
        rand -= w;
      }

      const typeCfg = CONFIG.SHAPES.types[selectedType] || {};
      let addedCount = 0;
      if (typeCfg.groupSpawn || selectedType === 'egg') {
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
          if (!isInsideBoss(eggX, eggY)) {
            this.shapes.push(new ResourceShape(eggX, eggY, selectedType));
            activeShapesCount++;
            addedCount++;
          }
        }
      } else {
        this.shapes.push(new ResourceShape(x, y, selectedType));
        activeShapesCount++;
        addedCount = 1;
      }

      if (refs.length > 1 && addedCount > 0) {
        for (let rIdx = 0; rIdx < refs.length; rIdx++) {
          const ref = refs[rIdx];
          const dx = x - ref.x;
          const dy = y - ref.y;
          if (dx * dx + dy * dy <= maxRSq) {
            localCounts[rIdx] += addedCount;
          }
        }
      }
    }
  }

  spawnEnemySquad(player, archetype = 'operative', forcedSize = null) {
    const cfg = CONFIG.ENEMIES[archetype];
    const sizes = (cfg && Array.isArray(cfg.squadSizes) && cfg.squadSizes.length > 0)
      ? cfg.squadSizes
      : [4, 6];
    const squadSize = forcedSize || sizes[Math.floor(Math.random() * sizes.length)];

    const anchorAngle = Math.random() * Math.PI * 2;
    const anchorDist = 650 + Math.random() * 400;
    const anchorX = (player ? player.x : 0) + Math.cos(anchorAngle) * anchorDist;
    const anchorY = (player ? player.y : 0) + Math.sin(anchorAngle) * anchorDist;
    const squadId = this.nextSquadId++;

    const spacing = 64;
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

  computeBossSpawnPosition(anchor, cfg, extraCtx = this._lastExtraCtx) {
    const baseStatRadius = CONFIG.PLAYER?.baseRadius || 25;
    const bossBodyRadius = baseStatRadius * (cfg?.radiusMultiplier ?? 6);
    let bossOuterRadius = bossBodyRadius;
    if (cfg?.orbitShield) {
      bossOuterRadius = Math.max(
        bossOuterRadius,
        bossBodyRadius * ((cfg.orbitShield.ringRadiusMultiplier ?? 1.88) + (cfg.orbitShield.nodeRadiusMultiplier ?? 0.50))
      );
    }
    if (cfg?.outerArmor) {
      bossOuterRadius = Math.max(
        bossOuterRadius,
        bossBodyRadius * (cfg.outerArmor.radiusMultiplier ?? 1.55)
      );
    }
    bossOuterRadius += 35;

    const viewport = extraCtx?.viewport || null;
    let halfW = 1120;
    let halfH = 660;
    if (viewport && viewport.width > 0 && viewport.height > 0) {
      const effZoom = Math.max(0.42, Math.min(viewport.zoom || 0.85, viewport.targetZoom || viewport.zoom || 0.85));
      halfW = Math.max(560, (viewport.width * 0.5) / effZoom);
      halfH = Math.max(340, (viewport.height * 0.5) / effZoom);
    } else if (typeof window !== 'undefined' && window.innerWidth > 0 && window.innerHeight > 0) {
      const effZoom = 0.72;
      halfW = Math.max(560, (window.innerWidth * 0.5) / effZoom);
      halfH = Math.max(340, (window.innerHeight * 0.5) / effZoom);
    }

    const avoidRefs = [];
    const seen = new Set();
    const addRef = (ref) => {
      if (!ref || !Number.isFinite(ref.x) || !Number.isFinite(ref.y)) return;
      const key = `${Math.round(ref.x)}:${Math.round(ref.y)}`;
      if (seen.has(key)) return;
      seen.add(key);
      avoidRefs.push(ref);
    };

    const humanEntries = Array.isArray(extraCtx?.humanEntries) ? extraCtx.humanEntries : null;
    if (humanEntries) {
      for (let i = 0; i < humanEntries.length; i++) {
        const entry = humanEntries[i];
        const u = entry?.unit;
        if (u && !entry.isSpectating && !u.dead && !u.destroyed && !u.isDying) {
          addRef(u);
        }
      }
    }
    if (viewport && Number.isFinite(viewport.cameraX) && Number.isFinite(viewport.cameraY)) {
      addRef({ x: viewport.cameraX, y: viewport.cameraY });
    }
    addRef(anchor || this._lastPlayer || { x: 0, y: 0 });

    const centerRef = (viewport && Number.isFinite(viewport.cameraX) && Number.isFinite(viewport.cameraY))
      ? { x: viewport.cameraX, y: viewport.cameraY }
      : (anchor || avoidRefs[0] || { x: 0, y: 0 });

    const extraOffscreenBuffer = 110;
    const randomBand = 150;
    const clearW = halfW + bossOuterRadius + extraOffscreenBuffer;
    const clearH = halfH + bossOuterRadius + extraOffscreenBuffer;
    const clearDiag = Math.hypot(clearW, clearH);

    let bestX = centerRef.x;
    let bestY = centerRef.y;
    let bestScore = -Infinity;

    for (let attempt = 0; attempt < 20; attempt++) {
      const angle = Math.random() * Math.PI * 2;
      const cosA = Math.abs(Math.cos(angle));
      const sinA = Math.abs(Math.sin(angle));
      const edgeX = cosA > 0.01 ? (clearW / cosA) : clearDiag;
      const edgeY = sinA > 0.01 ? (clearH / sinA) : clearDiag;
      const minReqDist = Math.min(clearDiag, edgeX, edgeY);
      const expansion = attempt >= 12 ? 180 : 0;
      const dist = minReqDist + expansion + Math.random() * randomBand;

      const cx = centerRef.x + Math.cos(angle) * dist;
      const cy = centerRef.y + Math.sin(angle) * dist;

      let allOffscreen = true;
      let minClearance = Infinity;
      for (let rIdx = 0; rIdx < avoidRefs.length; rIdx++) {
        const ref = avoidRefs[rIdx];
        const adx = Math.abs(cx - ref.x);
        const ady = Math.abs(cy - ref.y);
        if (adx < halfW + bossOuterRadius + 60 && ady < halfH + bossOuterRadius + 60) {
          allOffscreen = false;
        }
        const d = Math.hypot(cx - ref.x, cy - ref.y);
        if (d < minClearance) minClearance = d;
      }

      if (allOffscreen) {
        return { x: cx, y: cy };
      }
      if (minClearance > bestScore) {
        bestScore = minClearance;
        bestX = cx;
        bestY = cy;
      }
    }

    return { x: bestX, y: bestY };
  }

  isAresArchetype(archetype) {
    if (!archetype) return false;
    if (archetype === 'dreadnought') return true;
    const cfg = CONFIG.ENEMIES?.[archetype];
    return Boolean(cfg && (cfg.name === 'Ares' || cfg.fullName === 'Ares'));
  }

  hasLivingAres() {
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (!e || e.dead || e.destroyed || e.isDying) continue;
      if (
        e.archetypeKey === 'dreadnought' ||
        e.config?.key === 'dreadnought' ||
        e.config?.name === 'Ares' ||
        e.config?.fullName === 'Ares'
      ) {
        return true;
      }
    }
    return false;
  }

  completeAresEntrance(fromTimeout = false) {
    if (!this.aresIntroState) return null;
    const intro = this.aresIntroState;
    this.aresIntroState = null;
    if (fromTimeout) {
      this.onAresEntranceTimeout?.();
    }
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
    return primary;
  }

  spawnSingleEnemy(player, archetype, xOverride = null, yOverride = null, opts = {}) {
    if (this.isAresArchetype(archetype) && !opts.skipAresIntro && !this.hasLivingAres()) {
      const anchor = player || this._lastPlayer || null;
      if (!this.aresIntroState) {
        this.aresIntroState = {
          archetype,
          anchor,
          xOverride,
          yOverride,
          opts: { ...opts, skipAresIntro: true },
          extraSpawns: [],
          elapsed: 0,
          maxWaitSec: opts.aresMaxWaitSec ?? this.aresIntroMaxWaitSec ?? 34.0
        };
        this.onAresEntranceStart?.(archetype);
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
        const angle = Math.random() * Math.PI * 2;
        const dist = 650 + Math.random() * 400;
        x = (player ? player.x : 0) + Math.cos(angle) * dist;
        y = (player ? player.y : 0) + Math.sin(angle) * dist;
      }
    }

    const enemy = new EnemyUnit(x, y, archetype, this.waveNumber, opts);
    if (enemy.isBoss && player) {
      enemy.angle = Math.atan2(player.y - enemy.y, player.x - enemy.x);
    }
    this.enemies.push(enemy);
    if (enemy.isBoss) {
      this.onBossSpawned?.(enemy);
    }
    return enemy;
  }

  getEnemyUpgradePoints() {
    const cfg = CONFIG.ENEMY_UPGRADES;
    if (!cfg || this.waveNumber < cfg.startWave) return 0;
    const rawPoints = Math.floor((this.waveNumber - cfg.startWave + 1) * cfg.pointsPerWave);
    return Math.min(cfg.maxTotalPoints, Math.max(0, rawPoints));
  }

  getRemainingEnemyCount() {
    const activeEnemies = this.enemies.filter(e => !e.dead && !e.isBossMinion).length;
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

  getActiveBoss() {
    for (let i = 0; i < this.enemies.length; i++) {
      const e = this.enemies[i];
      if (e && e.isBoss && !e.dead && !e.destroyed) return e;
    }
    return null;
  }

  spawnShatterParticles(x, y, color, count = 8) {
    for (let i = 0; i < count; i++) {
      this.particles.push(new Particle(x, y, color));
    }
  }

  draw(canvasMgr, opts = {}) {
    const showOverlays = !opts.skipOverlays;
    const bounds = canvasMgr._camBounds;
    for (const s of this.shapes) {
      if (bounds) {
        const pad = (s.radius || 30) + 32;
        if (s.x + pad < bounds.minX || s.x - pad > bounds.maxX || s.y + pad < bounds.minY || s.y - pad > bounds.maxY) {
          continue;
        }
      }
      s.draw(canvasMgr, showOverlays);
    }
    for (const a of this.allies) a.draw(canvasMgr, showOverlays);
    for (const e of this.enemies) e.draw(canvasMgr, showOverlays);
    for (const b of this.enemyBullets) b.draw(canvasMgr.ctx);
    if (!opts.skipParticles) {
      for (const p of this.particles) p.draw(canvasMgr.ctx);
    }
  }

  drawOverlays(canvasMgr) {
    for (const p of this.particles) p.draw(canvasMgr.ctx);
    const bounds = canvasMgr._camBounds;
    for (const s of this.shapes) {
      if (bounds) {
        const pad = (s.radius || 30) + 32;
        if (s.x + pad < bounds.minX || s.x - pad > bounds.maxX || s.y + pad < bounds.minY || s.y - pad > bounds.maxY) {
          continue;
        }
      }
      s.drawOverlays(canvasMgr.ctx);
    }
    for (const a of this.allies) a.drawOverlays(canvasMgr);
    for (const e of this.enemies) e.drawOverlays(canvasMgr.ctx);
  }
}
