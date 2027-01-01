import { CONFIG, ENEMY_UPGRADE_CONFIG, getEnemyUpgradesForWave, getEnemyGrowthScale } from '../core/config.js';
import { getTankRenderParts, getOrbitShieldNodes } from '../config/weapons.config.js';
import { Projectile, extractBulletOptions, WEAPON_TYPE, createAmmoRackExplosionBullet } from './weapons.js';
import { Particle, ResourceShape, tintHexColor } from './shapes.js';
import { ENEMY_CHAT_CALLOUTS, EnemyCommunicationSystem } from './enemyComms.js';
import { solveBallisticIntercept, getBulletEvasionVector, getShapeManeuverVector } from './enemyMath.js';
import { updateNormalEnemyBehavior } from './enemyNormalAI.js';
import { updateSpecializedEnemyBehavior } from './enemySpecializedAI.js';
import { updateInfantryEnemyBehavior } from './enemyInfantryAI.js';
import { updateBossBehavior, updateBossSpawner, updateBossWeapons, selectBossAdaptiveTarget, isSmasherClassUnit, BOSS_SMASHER_IGNORE_PENALTY } from './enemyBoss.js';
import { getRetreatChanceMultiplier } from './enemyRetreat.js';
import { getRiverSpeedMultiplier } from '../core/terrainRenderer.js';
import { drawInfantryUnit, createInfantryFootState, updateInfantryFootIK } from '../core/infantryRenderer.js';

export { Particle, ResourceShape, ENEMY_CHAT_CALLOUTS, EnemyCommunicationSystem };

let nextEnemyUnitId = 1;
let nextFallbackSquadId = 10000;
let lastBurningClipIndex = -1;

export const ENEMY_BURNING_DEATH_CHANCE = 0.1; // 1 in 10 chance
export const ENEMY_BURNING_CLIP_DURATIONS = [8.16, 5.57, 5.35, 5.69, 5.26, 5.02, 6.65, 6.26];
export const AMMO_RACK_CHANCE = 1 / 25; // 1 in 25 chance on death (HP reaches 0)
export const BURNING_EXPLOSION_CHANCE = 0.4; // Chance a burning wreck cooks off after the scream finishes (10% * 40% = 4% / 1 in 25 overall)

export function canEnemyBurnOnDeath(enemy) {
  if (!enemy) return false;
  if (enemy.isBoss || enemy.isBossDrone) return false;
  const cfg = enemy.config || CONFIG.ENEMIES?.[enemy.archetypeKey];
  if (!cfg) return false;
  if (cfg.isBoss || cfg.isDrone) return false;
  if (cfg.enemyClass === 'Infantry') return false;
  if (enemy.archetypeKey === 'chaser' || enemy.archetypeKey === 'spear' || enemy.archetypeKey === 'phantom' || enemy.archetypeKey === 'operative') {
    return false;
  }
  return true;
}

export function canEnemyAmmoRack(enemy) {
  if (!enemy || enemy.dead || enemy.isDying || enemy.destroyed || enemy.isAmmoRackExploded) return false;
  if (enemy.isBoss || enemy.isBossDrone) return false;
  const cfg = enemy.config || CONFIG.ENEMIES?.[enemy.archetypeKey];
  if (!cfg) return false;
  if (cfg.isBoss || cfg.isDrone || cfg.enemyClass === 'Infantry') return false;
  return true;
}

function pickBurningClipIndex() {
  const count = ENEMY_BURNING_CLIP_DURATIONS.length;
  if (count <= 1) return 0;
  let idx = Math.floor(Math.random() * count);
  if (idx === lastBurningClipIndex) {
    idx = (idx + 1 + Math.floor(Math.random() * (count - 1))) % count;
  }
  lastBurningClipIndex = idx;
  return idx;
}

function blendHexColors(hexA, hexB, t) {
  const ratio = Math.max(0, Math.min(1, Number(t) || 0));
  if (ratio <= 0.001) return hexA;
  const parse = (hex) => {
    if (typeof hex !== 'string') return null;
    const clean = hex.trim().replace(/^#/, '');
    if (clean.length === 3) {
      return [
        parseInt(clean[0] + clean[0], 16),
        parseInt(clean[1] + clean[1], 16),
        parseInt(clean[2] + clean[2], 16)
      ];
    }
    if (clean.length === 6) {
      return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16)
      ];
    }
    return null;
  };
  const a = parse(hexA);
  const b = parse(hexB);
  if (!a || !b || a.some(Number.isNaN) || b.some(Number.isNaN)) return hexA;
  const r = Math.round(a[0] + (b[0] - a[0]) * ratio);
  const g = Math.round(a[1] + (b[1] - a[1]) * ratio);
  const bl = Math.round(a[2] + (b[2] - a[2]) * ratio);
  return `rgb(${r}, ${g}, ${bl})`;
}

export function drawEnemyBurningEffect(ctx, x, y, radius, elapsed, duration, seed = 0, unitAlpha = 1.0) {
  if (!ctx || unitAlpha <= 0.01) return;
  const safeDur = Math.max(1.0, duration || 10.0);
  const t = Math.max(0, elapsed || 0);
  const fadeIn = Math.min(1.0, t / 0.45);
  const fadeOut = Math.max(0, Math.min(1.0, (safeDur - t) / 1.8));
  const intensity = fadeIn * fadeOut * unitAlpha;
  if (intensity <= 0.01) return;

  const r = Math.max(16, radius || 26);
  const phase = (seed || 0) * 0.73;

  ctx.save();

  // 1. Warm flickering firelight glow around the hull
  const glowPulse = 0.88 + 0.12 * Math.sin(t * 14.5 + phase) * Math.cos(t * 9.2 + phase * 0.5);
  const glowRadius = r * (1.75 + 0.18 * glowPulse);
  const glowGrad = ctx.createRadialGradient(x, y, r * 0.15, x, y, glowRadius);
  glowGrad.addColorStop(0, `rgba(255, 138, 36, ${(0.42 * intensity * glowPulse).toFixed(3)})`);
  glowGrad.addColorStop(0.55, `rgba(234, 68, 22, ${(0.22 * intensity * glowPulse).toFixed(3)})`);
  glowGrad.addColorStop(1, 'rgba(234, 68, 22, 0)');
  ctx.fillStyle = glowGrad;
  ctx.beginPath();
  ctx.arc(x, y, glowRadius, 0, Math.PI * 2);
  ctx.fill();

  // 2. Rising dark smoke puffs drifting upward
  const smokeCount = 5;
  for (let i = 0; i < smokeCount; i++) {
    const cycle = ((t * 0.72 + i / smokeCount + (seed % 17) * 0.07) % 1 + 1) % 1;
    const smokeAlpha = Math.sin(cycle * Math.PI) * 0.44 * intensity;
    if (smokeAlpha <= 0.01) continue;
    const driftX = Math.sin(cycle * 4.5 + i * 2.1 + phase) * (r * 0.34) + (i - 2) * (r * 0.09);
    const sx = x + driftX;
    const sy = y - r * (0.2 + cycle * 1.95);
    const sr = r * (0.28 + cycle * 0.58);
    ctx.fillStyle = `rgba(34, 30, 30, ${smokeAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Layered flickering flames emerging from the turret/hull
  const flameCount = 5;
  for (let i = 0; i < flameCount; i++) {
    const angleSpread = ((i - 2) / 2.2) * (r * 0.58);
    const baseX = x + angleSpread + Math.sin(t * 11 + i * 1.9 + phase) * (r * 0.08);
    const baseY = y + Math.cos(i * 2.3 + phase) * (r * 0.24);
    const flicker = 0.72 + 0.28 * Math.sin(t * (13.5 + i * 2.3) + phase + i * 1.7);
    const flameH = r * (0.85 + (i === 2 ? 0.32 : 0) + (i % 2) * 0.14) * flicker;
    const flameW = r * (0.34 + (i === 2 ? 0.1 : 0)) * (0.86 + 0.14 * flicker);
    const leanX = Math.sin(t * 9.5 + i * 1.4 + phase) * (r * 0.16);

    // Outer red-orange flame
    ctx.fillStyle = `rgba(239, 68, 32, ${(0.88 * intensity).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(baseX - flameW, baseY);
    ctx.quadraticCurveTo(baseX - flameW * 0.65, baseY - flameH * 0.58, baseX + leanX, baseY - flameH);
    ctx.quadraticCurveTo(baseX + flameW * 0.65, baseY - flameH * 0.58, baseX + flameW, baseY);
    ctx.arc(baseX, baseY, flameW * 0.62, 0, Math.PI, false);
    ctx.closePath();
    ctx.fill();

    // Mid amber flame
    const midH = flameH * 0.72;
    const midW = flameW * 0.64;
    ctx.fillStyle = `rgba(251, 146, 36, ${(0.92 * intensity).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(baseX - midW, baseY);
    ctx.quadraticCurveTo(baseX - midW * 0.55, baseY - midH * 0.55, baseX + leanX * 0.75, baseY - midH);
    ctx.quadraticCurveTo(baseX + midW * 0.55, baseY - midH * 0.55, baseX + midW, baseY);
    ctx.closePath();
    ctx.fill();

    // Inner hot yellow core
    const coreH = flameH * 0.44;
    const coreW = flameW * 0.34;
    ctx.fillStyle = `rgba(254, 240, 138, ${(0.95 * intensity).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(baseX - coreW, baseY);
    ctx.quadraticCurveTo(baseX - coreW * 0.4, baseY - coreH * 0.5, baseX + leanX * 0.45, baseY - coreH);
    ctx.quadraticCurveTo(baseX + coreW * 0.4, baseY - coreH * 0.5, baseX + coreW, baseY);
    ctx.closePath();
    ctx.fill();
  }

  // 4. Rising glowing embers
  const emberCount = 6;
  for (let i = 0; i < emberCount; i++) {
    const cycle = ((t * 1.15 + i * 0.17 + (seed % 13) * 0.09) % 1 + 1) % 1;
    const emberAlpha = (1.0 - cycle) * intensity;
    if (emberAlpha <= 0.05) continue;
    const ex = x + Math.sin(cycle * 7.5 + i * 2.6 + phase) * (r * 0.62);
    const ey = y - r * (0.25 + cycle * 2.15);
    const er = Math.max(1.3, r * 0.065 * (1.0 - cycle * 0.5));
    ctx.fillStyle = i % 2 === 0
      ? `rgba(254, 215, 102, ${emberAlpha.toFixed(3)})`
      : `rgba(251, 146, 60, ${emberAlpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(ex, ey, er, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// Shared preallocated scratch objects to eliminate per-enemy per-frame garbage allocations
const _aiCtx = {
  player: null,
  primaryTarget: null,
  alliesList: null,
  allEnemies: null,
  dx: 0,
  dy: 0,
  dist: 1,
  directAngle: 0,
  pVx: 0,
  pVy: 0,
  playerFacing: 0,
  angleToMe: 0,
  aimDiffWithPlayer: 0,
  isInPlayerFiringCone: false,
  isLowHealth: false,
  isPlayerWounded: false,
  isStranded: false,
  minAllyDist: 9999,
  squadRank: 0,
  totalSquadCount: 1,
  friendlyHeavy: null,
  closestHeavyDist: 550,
  friendlyCoverTrap: null,
  closestTrapDist: Infinity,
  closestAdvancingAlly: null,
  sepX: 0,
  sepY: 0,
  nowMs: 0,
  mySquadCount: 1,
  mySquadRank: 0,
  mySquadSumX: 0,
  mySquadSumY: 0,
  mergeTargetId: -1,
  mergeTargetX: 0,
  mergeTargetY: 0,
  mergeTargetDist: Infinity,
  bestCoverTank: null,
  bestCoverTankDist: Infinity
};

const _moveOut = {
  dirX: 0,
  dirY: 0,
  targetWaypointX: 0,
  targetWaypointY: 0
};

const _interceptScratch = { x: 0, y: 0 };
const _evadeTmpScratch = { x: 0, y: 0, timeToImpact: 0 };
const _bestEvadeScratch = { x: 0, y: 0, timeToImpact: 0 };
const _perceivedPlayerScratch = {
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  radius: 25,
  hp: 50,
  maxHp: 50,
  angle: 0,
  cloakAlpha: 0
};
const ZERO_SHAPE_MANEUVER = Object.freeze({ steerX: 0, steerY: 0, hasObstacle: false });
const _enemyQueryScratch = [];
const _projQueryScratch = [];

export class EnemyUnit {
  constructor(x, y, archetypeKey, waveNumber = 1, opts = {}) {
    this.unitId = nextEnemyUnitId++;
    this.squadId = (opts && opts.squadId !== undefined && opts.squadId !== null)
      ? opts.squadId
      : nextFallbackSquadId++;
    this.x = x;
    this.y = y;
    this.archetypeKey = archetypeKey;
    this.waveNumber = Math.max(1, parseInt(waveNumber, 10) || 1);
    this.config = CONFIG.ENEMIES[archetypeKey];
    this.isBoss = Boolean(this.config && this.config.isBoss);
    this.owner = opts?.owner || null;
    this.ownerId = this.owner ? this.owner.unitId : 0;
    this.isBossMinion = Boolean(opts?.isBossMinion);
    this.minionGroupKey = opts?.minionGroupKey || null;
    this.noGlossaryRecord = Boolean(opts?.noGlossaryRecord);
    this.neverRetreat = Boolean(opts?.neverRetreat || this.isBoss || this.config?.neverRetreat || this.config?.ai?.neverRetreat);
    this.isRanged = Boolean(this.config?.isRanged) || (archetypeKey === 'ranged' || archetypeKey === 'suppressor' || archetypeKey === 'howitzer' || archetypeKey === 'watcher' || archetypeKey === 'sapper' || archetypeKey === 'auto_hex' || archetypeKey === 'operative');
    this.isMeleeChaser = Boolean(this.config?.isMeleeChaser) || (archetypeKey === 'chaser' || archetypeKey === 'spear' || archetypeKey === 'basher' || archetypeKey === 'heavy' || archetypeKey === 'phantom' || archetypeKey === 'lurker');
    this.isHeavyArchetype = Boolean(this.config?.isHeavyArchetype) || (archetypeKey === 'heavy' || archetypeKey === 'auto_hex');
    const cTurrets = this.config?.turrets;
    let hasSpawnerTurret = false;
    let hasBossWeaponTurret = false;
    let hasAutoWeaponTurret = false;
    let hasAlternatingTurret = false;
    if (Array.isArray(cTurrets)) {
      for (let ti = 0; ti < cTurrets.length; ti++) {
        const t = cTurrets[ti];
        if (!t) continue;
        if (t.type === WEAPON_TYPE.DRONE_SPAWNER) hasSpawnerTurret = true;
        if (t.shootsBullet !== false && t.type !== WEAPON_TYPE.DRONE_SPAWNER) hasBossWeaponTurret = true;
        if (t.isAutoTurret && t.shootsBullet !== false) hasAutoWeaponTurret = true;
        if (!t.isAutoTurret && t.shootsBullet !== false && (t.fireDelay || 0) > 0) hasAlternatingTurret = true;
      }
    }
    this.hasSpawner = Boolean(this.config?.spawner || hasSpawnerTurret);
    this.hasBossWeaponTurrets = Boolean(hasBossWeaponTurret || this.config?.orbitShield?.turret);
    this.hasAutoWeaponTurrets = hasAutoWeaponTurret;
    this.hasAlternatingTurrets = (this.config?.firingMode === 'alternating') || hasAlternatingTurret;
    this.aggressiveAI = Boolean(opts?.aggressiveAI);
    this.ownedDrones = (this.isBoss || this.hasSpawner) ? [] : null;
    this.bossSpawnTimer = 0;
    this.bossInitialBurstDone = false;
    this.bossActiveTarget = null;
    this.bossPrevTarget = null;
    this.bossTargetHoldTimer = 0;
    this.bossTargetDuration = 0;
    this.bossWantTargetSwitch = false;
    this.bossTargetJustSwitched = false;
    this.strafeDirSmooth = 0;

    if (this.config && this.config.skipWaveStatScaling) {
      this.upgrades = {
        totalPoints: 0,
        tier: 0,
        stats: {
          maxHp: 0,
          regenRate: 0,
          bodyDamage: 0,
          moveSpeed: 0,
          bulletSpeed: 0,
          bulletDamage: 0,
          bulletPenetration: 0,
          reloadSpeed: 0
        }
      };
    } else {
      this.upgrades = getEnemyUpgradesForWave(archetypeKey, this.waveNumber);
    }
    this.upgradeTier = this.upgrades.tier || 0;
    const inc = ENEMY_UPGRADE_CONFIG.increments;

    this.sides = this.config.sides;
    this.level = this.waveNumber;
    this.growthScale = getEnemyGrowthScale(archetypeKey, this.level);

    const baseStatRadius = (CONFIG.PLAYER && CONFIG.PLAYER.baseRadius) ? CONFIG.PLAYER.baseRadius : 25;
    const mult = (this.config && this.config.radiusMultiplier !== undefined && this.config.radiusMultiplier !== null)
      ? this.config.radiusMultiplier
      : 1.0;
    this.baseRadius = baseStatRadius * mult;
    this.radius = this.baseRadius * this.growthScale;

    const hpMult = 1.0 + (this.upgrades.stats.maxHp * inc.maxHp);
    this.maxHp = Math.round(this.config.hp * hpMult);
    this.hp = this.maxHp;

    const dmgMult = 1.0 + (this.upgrades.stats.bodyDamage * inc.bodyDamage);
    this.damage = Math.round(this.config.damage * dmgMult * 10) / 10;

    this.regenRate = (this.config.regenPerSec ?? 0) + (this.upgrades.stats.regenRate * inc.regenRate);
    this.timeSinceLastDamage = 999;

    const speedMult = 1.0 + (this.upgrades.stats.moveSpeed * inc.moveSpeed);
    const pAccel = (CONFIG.PLAYER && CONFIG.PLAYER.acceleration) ? CONFIG.PLAYER.acceleration : 500;
    const baseMult = (this.config.speedMultiplier !== undefined && this.config.speedMultiplier !== null) ? this.config.speedMultiplier : 1.0;
    this.accel = Math.round(pAccel * baseMult * speedMult);
    this.speedMultiplier = baseMult * speedMult;
    this.boostForceMult = speedMult;

    this.xp = (opts?.xp !== undefined) ? opts.xp : this.config.xp;
    this.color = opts?.color || this.config.color;
    this.stroke = opts?.stroke || this.config.stroke;

    this.angle = 0;
    this.vx = 0;
    this.vy = 0;
    this.outerArmorAngle = Math.random() * Math.PI * 2;
    this.outerArmorTime = 0;
    this._hasHealTarget = false;
    this.dashTimer = 0;
    this.dashDuration = this.config.dashAbility?.duration ?? 0.34;
    this.dashCooldownTimer = this.config.dashAbility
      ? Math.min(1.6, (this.config.dashAbility.cooldown ?? 4.0) * 0.4)
      : 0;
    this.dead = false;
    this.isDying = false;
    this.deathTimer = 0;
    this.deathDuration = 0.35;
    this.isBurningDeath = false;
    this.burnClipIndex = -1;
    this.burnSeed = 0;
    this.onBurningDeath = null;
    this.onSplitDeath = null;
    this.spawnIFrameTimer = Math.max(0, Number(opts?.spawnIFrames) || 0);
    this.visualSpinSpeed = Number(this.config?.visualSpinSpeed) || 0;
    this.visualSpinDir = (Math.random() < 0.5) ? 1 : -1;
    this.visualAngle = this.visualSpinSpeed ? (Math.random() * Math.PI * 2) : this.angle;
    this.destroyed = false;
    this.flashTimer = 0;
    this.flashElapsed = 0;
    this.flashCooldown = 0;

    this.fireTimer = 0;
    this.boostTimer = 0;

    // AI Tactical Coordination & Movement
    this.orbitDir = (Math.random() < 0.5) ? 1 : -1;
    this.orbitTimer = 1.5 + Math.random() * 2.0;
    this.flankOffsetAngle = (Math.random() - 0.5) * (this.config.ai && this.config.ai.flankSpreadAngle ? this.config.ai.flankSpreadAngle : 1.2);
    this.dodgeCooldown = 0;
    this.isEvading = false;
    this.evadeTimer = 0;
    this.evadeCommitSide = 0;
    this.evadeThreatTimer = 0;
    this.isBoosting = false;
    this.boostDurationTimer = 0;
    this.smoothTargetVx = 0;
    this.smoothTargetVy = 0;
    this.smoothEvadeX = 0;
    this.smoothEvadeY = 0;
    this.evadeInfluence = 0;

    // Speech & Morale State
    this.chatText = null;
    this.chatTimer = 0;
    this.chatDuration = 2.2;
    this.chatCooldown = 2.5 + Math.random() * 3.5;
    this.allEnemiesRef = null;

    const isFearless = this.isBoss || this.neverRetreat;
    this.morale = isFearless ? 100 : 55;
    this.moraleState = isFearless ? 'HIGH' : 'NORMAL';
    this.moraleCommentCooldown = 2.0 + Math.random() * 3.0;
    this.cautiousOrbitDir = (Math.random() < 0.5) ? 1 : -1;
    this.cautiousOrbitTimer = 1.5 + Math.random() * 2.0;

    this.barrelRecoilOffsets = (this.config.turrets || []).map(() => 0);
    this.turretStates = (this.config.turrets || []).map((t) => ({
      worldAngle: this.angle + (t.angleOffset || 0),
      fireTimer: -(t.initialFireDelay || 0),
      shouldFire: false
    }));
    const shieldTurretCfg = this.config.orbitShield?.turret || null;
    if (shieldTurretCfg) {
      const sCount = Math.max(1, this.config.orbitShield.count || 4);
      const sInit = this.config.orbitShield.initialAngle ?? (-Math.PI * 0.75);
      this.shieldTurretStates = Array.from({ length: sCount }, (_, i) => ({
        worldAngle: sInit + (i * 2 * Math.PI) / sCount,
        fireTimer: -((shieldTurretCfg.initialFireDelay || 0) + (i * (shieldTurretCfg.staggerDelay || 0))),
        recoilOffset: 0,
        shouldFire: false
      }));
    } else {
      this.shieldTurretStates = null;
    }
    this._alternatingPhaseInit = false;
    this._wasAlternatingFiring = false;
    this._barricadePlaceDist = 220;

    this.isRetreating = false;
    this.isLastStand = false;
    this.despawned = false;
    this.spawnAge = 0;
    this.remainingWaveEnemies = 99;
    this.lastMoraleRetreatCheckRemaining = null;
    this.squadRetreatLastCheckedRemaining = null;

    // Aim lock, stealth & thermal systems
    this.aimError = Math.PI;
    const stealthCfg = this.config.stealth || null;
    this.cloakAlpha = stealthCfg ? (stealthCfg.idleAlpha ?? 0.24) : 1.0;
    this.stealthState = 'IDLE';
    this.stealthTimer = 0;
    this.stealthBumpAlpha = 0;

    this.weaponHeat = 0;
    this.isOverheated = false;
    this.timeSinceShot = 999;

    this.isPhantomCharging = false;

    // Infantry squad & magazine reload state
    this.squadRetreatCheckedSize = 99;
    const magCfg = this.config.weapon && this.config.weapon.magazine;
    this.magCapacity = magCfg ? (magCfg.capacity || 10) : 0;
    this.magAmmo = this.magCapacity;
    this.isReloadingMag = false;
    this.magReloadTimer = 0;
    this.magReloadDuration = magCfg ? (magCfg.reloadSec || 2.0) : 0;
    if (this.config.weapon && this.config.weapon.asyncJitter) {
      this.fireTimer = -Math.random() * 0.45;
    }
    this._infantryFootState = this.config.enemyClass === 'Infantry' ? createInfantryFootState() : null;
  }

  isRangedArchetype() {
    return (
      Boolean(this.config?.isRanged) ||
      this.archetypeKey === 'ranged' ||
      this.archetypeKey === 'howitzer' ||
      this.archetypeKey === 'watcher' ||
      this.archetypeKey === 'suppressor' ||
      this.archetypeKey === 'sapper' ||
      this.archetypeKey === 'operative'
    );
  }

  updateMagazine(dt) {
    if (!this.isReloadingMag) return;
    this.magReloadTimer -= dt;
    if (this.magReloadTimer <= 0) {
      this.isReloadingMag = false;
      this.magReloadTimer = 0;
      this.magAmmo = this.magCapacity;
      if (this.config.weapon && this.config.weapon.asyncJitter) {
        this.fireTimer = -Math.random() * 0.14;
      }
    }
  }

  updateThermal(dt) {
    const tCfg = this.config.weapon && this.config.weapon.thermal;
    if (!tCfg) return;

    this.timeSinceShot += dt;
    if (this.isOverheated) {
      const coolRate = tCfg.overheatCoolRate ?? 24.0;
      const resumeThresh = tCfg.resumeHeatThreshold ?? 0;
      this.weaponHeat = Math.max(resumeThresh, this.weaponHeat - coolRate * dt);
      if (this.weaponHeat <= resumeThresh) {
        this.weaponHeat = resumeThresh;
        this.isOverheated = false;
        EnemyCommunicationSystem.tryBroadcast(this, 'SUPPRESSING', false, 2.0);
      }
    } else if (this.timeSinceShot > 0.45) {
      const passiveCool = tCfg.passiveCoolRate ?? 6.0;
      this.weaponHeat = Math.max(0, this.weaponHeat - passiveCool * dt);
    }
  }

  triggerFireReveal(overrideAlpha = null) {
    const sCfg = this.config.stealth;
    if (!sCfg) return;
    const activeAlpha = overrideAlpha ?? (sCfg.activeAlpha ?? 1.0);
    if ((sCfg.fadeInDuration ?? 0.10) <= 0.02 || overrideAlpha !== null) {
      this.cloakAlpha = Math.max(this.cloakAlpha, activeAlpha);
      this.stealthState = 'VISIBLE';
      this.stealthTimer = 0;
    } else {
      this.cloakAlpha = Math.max(this.cloakAlpha, activeAlpha * 0.85);
      this.stealthState = 'REVEALING';
      this.stealthTimer = 0;
    }
  }

  triggerStealthBump(bumpAmount = 0.01) {
    const sCfg = this.config.stealth;
    if (!sCfg || !bumpAmount) return;
    this.stealthBumpAlpha = Math.min(1.0, (this.stealthBumpAlpha || 0) + bumpAmount);
    this.cloakAlpha = Math.min(1.0, Math.max(this.cloakAlpha ?? 0, 0) + bumpAmount);
  }

  updateStealth(dt, nearViewerDist = Infinity) {
    const sCfg = this.config.stealth;
    if (!sCfg) {
      this.cloakAlpha = 1.0;
      this.stealthBumpAlpha = 0;
      return;
    }

    const idleBase = sCfg.idleAlpha ?? 0.24;
    let idleAlpha = idleBase;
    if (sCfg.nearAlpha !== undefined && Number.isFinite(nearViewerDist)) {
      const nearD = sCfg.nearDistance ?? 460;
      const fadeBand = Math.max(1, sCfg.nearFadeBand ?? 110);
      if (nearViewerDist <= nearD) {
        idleAlpha = Math.max(idleBase, sCfg.nearAlpha);
      } else if (nearViewerDist < nearD + fadeBand) {
        const t = 1 - (nearViewerDist - nearD) / fadeBand;
        idleAlpha = idleBase + (Math.max(idleBase, sCfg.nearAlpha) - idleBase) * t;
      }
    }

    const activeAlpha = sCfg.activeAlpha ?? 1.0;
    const fadeInDur = Math.max(0.01, sCfg.fadeInDuration ?? 0.10);
    const holdDur = Math.max(0, sCfg.holdVisibleSec ?? 0.55);
    const fadeOutDur = Math.max(0.05, sCfg.fadeOutDuration ?? 1.15);

    if (this.stealthBumpAlpha > 0) {
      const bumpDecay = sCfg.bumpDecayPerSec ?? 0.04;
      this.stealthBumpAlpha = Math.max(0, this.stealthBumpAlpha - bumpDecay * dt);
    }

    if (this.isPhantomCharging) {
      if (this.stealthState !== 'REVEALING' && this.stealthState !== 'VISIBLE') {
        this.stealthState = 'REVEALING';
        this.stealthTimer = 0;
      }
    }

    let baseCloakAlpha = idleAlpha;
    if (this.stealthState === 'REVEALING') {
      this.stealthTimer += dt;
      const p = Math.min(1.0, this.stealthTimer / fadeInDur);
      baseCloakAlpha = Math.max(idleAlpha, idleAlpha + (activeAlpha - idleAlpha) * p);
      if (p >= 1.0) {
        baseCloakAlpha = activeAlpha;
        this.stealthState = 'VISIBLE';
        this.stealthTimer = 0;
      }
    } else if (this.stealthState === 'VISIBLE') {
      baseCloakAlpha = activeAlpha;
      if (!this.isPhantomCharging) {
        this.stealthTimer += dt;
        if (this.stealthTimer >= holdDur) {
          this.stealthState = 'FADING';
          this.stealthTimer = 0;
        }
      }
    } else if (this.stealthState === 'FADING') {
      this.stealthTimer += dt;
      const p = Math.min(1.0, this.stealthTimer / fadeOutDur);
      baseCloakAlpha = Math.max(idleAlpha, activeAlpha + (idleAlpha - activeAlpha) * p);
      if (p >= 1.0) {
        baseCloakAlpha = idleAlpha;
        this.stealthState = 'IDLE';
        this.stealthTimer = 0;
      }
    } else {
      baseCloakAlpha = idleAlpha;
    }

    this.cloakAlpha = Math.min(1.0, Math.max(idleAlpha, baseCloakAlpha + (this.stealthBumpAlpha || 0)));
  }

  decideDesperationState(remainingInWave = 99) {
    if (this.neverRetreat) return;
    if (this.isRetreating || this.isLastStand) return;
    if ((this.spawnAge ?? 99) < 2.8 && this.hp >= this.maxHp * 0.99) return;

    const retreatChanceMultiplier = getRetreatChanceMultiplier(remainingInWave);
    if (retreatChanceMultiplier <= 0) return;

    if (remainingInWave <= 2) {
      const retreatChance = (this.isHeavyArchetype ? 0.08
                          : (this.archetypeKey === 'chaser' || this.archetypeKey === 'spear') ? 0.20
                          : 0.25) * retreatChanceMultiplier;

      if (Math.random() < retreatChance) {
        this.isRetreating = true;
        this.isLastStand = false;
        EnemyCommunicationSystem.tryBroadcast(this, 'TERRIFIED', true, 2.2);
      } else {
        this.isLastStand = true;
        this.isRetreating = false;
        EnemyCommunicationSystem.tryBroadcast(this, 'LAST_STAND', true, 2.4);
      }
    } else if (this.morale < 15 && this.lastMoraleRetreatCheckRemaining !== remainingInWave) {
      this.lastMoraleRetreatCheckRemaining = remainingInWave;
      const retreatChance = this.isHeavyArchetype ? 0.03
                          : (this.archetypeKey === 'chaser' || this.archetypeKey === 'spear') ? 0.12
                          : 0.15;
      if (Math.random() < retreatChance * retreatChanceMultiplier) {
        this.isRetreating = true;
        this.isLastStand = false;
        EnemyCommunicationSystem.tryBroadcast(this, 'TERRIFIED', true, 2.2);
      }
    }
  }

  addMorale(delta) {
    if (this.neverRetreat) {
      this.morale = 100;
      this.moraleState = 'HIGH';
      return;
    }
    this.morale = Math.max(0, Math.min(100, this.morale + delta));
    if (this.morale >= 65) {
      this.moraleState = 'HIGH';
    } else if (this.morale < 10) {
      this.moraleState = 'TERRIFIED';
    } else if (this.morale < 25) {
      this.moraleState = 'LOW';
    } else {
      this.moraleState = 'NORMAL';
    }
  }

  speak(text, duration = 2.2) {
    if (!EnemyCommunicationSystem.canSpeak(this)) return;
    this.chatText = text;
    this.chatTimer = duration;
    this.chatDuration = duration;
    this.chatCooldown = 4.5 + Math.random() * 3.5;
  }

  despawn() {
    if (this.dead || this.destroyed) return;
    this.dead = true;
    this.destroyed = true;
    this.despawned = true;
    if ((this.isBoss || this.hasSpawner) && this.ownedDrones) {
      for (let i = 0; i < this.ownedDrones.length; i++) {
        this.ownedDrones[i]?.kill();
      }
    }
  }

  kill(opts = null) {
    if (this.dead) return;
    this.dead = true;
    this.isDying = true;
    this.deathTimer = 0;
    this.deathStartRadius = this.radius;

    const skipAmmoRack = Boolean(opts && opts.skipAmmoRack);
    const cfg = this.config || CONFIG.ENEMIES?.[this.archetypeKey];
    const eligibleForAmmoRack = Boolean(
      !this.isAmmoRackExploded &&
      !this.isBoss &&
      !this.isBossDrone &&
      cfg &&
      !cfg.isBoss &&
      !cfg.isDrone &&
      cfg.enemyClass !== 'Infantry'
    );
    const shouldAmmoRack = Boolean(opts && opts.ammoRack) || (
      !skipAmmoRack &&
      eligibleForAmmoRack &&
      Math.random() < AMMO_RACK_CHANCE
    );

    if (shouldAmmoRack) {
      this.isAmmoRackExploded = true;
      this.onAmmoRackExplosion?.(this, true);
    }

    const skipBurning = Boolean(opts && opts.skipBurning) || shouldAmmoRack;
    if (!skipBurning && canEnemyBurnOnDeath(this) && Math.random() < ENEMY_BURNING_DEATH_CHANCE) {
      const clipIndex = pickBurningClipIndex();
      const clipDur = ENEMY_BURNING_CLIP_DURATIONS[clipIndex] || 5.6;
      this.isBurningDeath = true;
      this.burnClipIndex = clipIndex;
      this.burnSeed = Math.floor(Math.random() * 10000);
      this.deathDuration = Math.max(9.5, clipDur + 4.0);
      if (Math.random() < BURNING_EXPLOSION_CHANCE) {
        this.willBurnExplode = true;
        this.burnExploded = false;
        this.burnExplosionDelay = clipDur + 1.5 + Math.random() * 2.0;
        this.deathDuration = Math.max(this.deathDuration, this.burnExplosionDelay + 1.8);
      }
      this.onBurningDeath?.(this, clipIndex, this.deathDuration);
    }

    if ((this.isBoss || this.hasSpawner) && this.ownedDrones) {
      for (let i = 0; i < this.ownedDrones.length; i++) {
        this.ownedDrones[i]?.kill();
      }
    }
    if (this.config?.splitOnDeath && !opts?.skipSplit) {
      this.onSplitDeath?.(this, this.config.splitOnDeath);
    }

    if (this.allEnemiesRef && !this.isBoss && !this.isBossDrone) {
      EnemyCommunicationSystem.onAllyDown(this, this.allEnemiesRef);
    }
  }

  update(dt, playerArg, enemyBullets, playerMoveSpeedStat = 0, allEnemies = [], playerProjectiles = [], remainingWaveEnemies = null, shapes = [], allies = [], frameNowMs = null) {
    this.spawnAge = (this.spawnAge || 0) + dt;
    if (this.spawnIFrameTimer > 0) {
      this.spawnIFrameTimer = Math.max(0, this.spawnIFrameTimer - dt);
    }
    if (this.visualSpinSpeed && !this.isDying) {
      this.visualAngle += this.visualSpinSpeed * this.visualSpinDir * dt;
    }
    this.allEnemiesRef = allEnemies;
    if (remainingWaveEnemies !== null && remainingWaveEnemies !== undefined) {
      this.remainingWaveEnemies = remainingWaveEnemies;
    } else {
      let aliveCount = 0;
      for (let i = 0; i < allEnemies.length; i++) {
        if (!allEnemies[i].dead) aliveCount++;
      }
      this.remainingWaveEnemies = aliveCount;
    }

    if (this.chatCooldown > 0) this.chatCooldown -= dt;
    if (this.chatTimer > 0) {
      this.chatTimer -= dt;
      if (this.chatTimer <= 0) {
        this.chatText = null;
        this.chatTimer = 0;
      }
    }

    if (this.flashTimer > 0) {
      this.flashTimer = Math.max(0, this.flashTimer - dt);
      this.flashElapsed += dt;
    }
    if (this.flashCooldown > 0) {
      this.flashCooldown = Math.max(0, this.flashCooldown - dt);
    }

    if (this.isDying) {
      this.deathTimer += dt;
      const progress = Math.min(1.0, this.deathTimer / this.deathDuration);
      const startRadius = this.deathStartRadius || (this.baseRadius * (this.growthScale || 1.0));
      if (this.isBurningDeath) {
        this.radius = startRadius;
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        const damp = Math.pow(0.06, dt);
        this.vx *= damp;
        this.vy *= damp;
        if (this.willBurnExplode && !this.burnExploded && this.deathTimer >= (this.burnExplosionDelay || 7.5)) {
          this.burnExploded = true;
          this.isAmmoRackExploded = true;
          if (Array.isArray(enemyBullets)) {
            const blastDamage = Math.max(45, Math.min(160, (this.maxHp || 100) * 0.45));
            enemyBullets.push(createAmmoRackExplosionBullet(this.x, this.y, this.radius || 25, blastDamage, this));
          }
          this.onAmmoRackExplosion?.(this);
          this.deathDuration = Math.min(this.deathDuration, this.deathTimer + 1.2);
        }
      } else {
        this.radius = startRadius * (1.0 + progress * 0.35);
        if (this.config.outerArmor) {
          this.outerArmorAngle += (this.config.outerArmor.spinSpeed || 1.0) * dt * 1.5;
        }
        if (this.config.orbitShield) {
          this.outerArmorTime = (this.outerArmorTime || 0) + dt * 0.7;
        }
        this.x += this.vx * dt;
        this.y += this.vy * dt;
        this.vx *= 0.94;
        this.vy *= 0.94;
      }
      if (this.deathTimer >= this.deathDuration) {
        this.destroyed = true;
      }
      return;
    }

    if (this.isBossMinion && (!this.owner || this.owner.dead || this.owner.destroyed)) {
      this.kill();
      return;
    }

    // Select target (adaptive target switching for Beta/Fallen Booster, closest otherwise)
    let player = playerArg;
    if ((this.isBoss || this.config.ai?.repositionLikeMirage) && this.config.ai?.adaptiveTargeting) {
      player = selectBossAdaptiveTarget(this, dt, playerArg, allies);
    } else if (allies && allies.length > 0) {
      let bestTarget = null;
      let bestScore = Infinity;

      const considerCandidate = (cand) => {
        if (!cand || cand.dead || cand.destroyed || cand.isDying || cand.isDowned) return;
        const dist = Math.hypot(cand.x - this.x, cand.y - this.y);
        const isCloaked = (cand.cloakAlpha !== undefined && cand.cloakAlpha < 0.25) && dist > (this.radius + (cand.radius || 25) + 32);
        const smasherPenalty = ((this.isBoss || this.isBossMinion) && isSmasherClassUnit(cand)) ? BOSS_SMASHER_IGNORE_PENALTY : 0;
        const score = dist + (isCloaked ? 450 : 0) + smasherPenalty;
        if (score < bestScore) {
          bestScore = score;
          bestTarget = cand;
        }
      };

      considerCandidate(playerArg);
      for (let i = 0; i < allies.length; i++) {
        considerCandidate(allies[i]);
      }
      if (bestTarget) {
        player = bestTarget;
      }
    }
    this.currentTarget = player || null;

    const nowMs = frameNowMs !== null ? frameNowMs : performance.now();
    let nearViewerDist = Infinity;
    if (this.config.stealth && this.config.stealth.nearAlpha !== undefined) {
      if (playerArg && !playerArg.dead && !playerArg.destroyed && !playerArg.isDowned) {
        nearViewerDist = Math.min(nearViewerDist, Math.hypot(playerArg.x - this.x, playerArg.y - this.y));
      }
      if (Array.isArray(allies)) {
        for (let i = 0; i < allies.length; i++) {
          const al = allies[i];
          if (!al || al.dead || al.destroyed || al.isDowned) continue;
          nearViewerDist = Math.min(nearViewerDist, Math.hypot(al.x - this.x, al.y - this.y));
        }
      }
    }
    this.updateStealth(dt, nearViewerDist);
    this.updateThermal(dt);
    this.updateMagazine(dt);

    this.timeSinceLastDamage += dt;
    if (this.regenRate > 0 && this.hp < this.maxHp && this.timeSinceLastDamage >= 3.0) {
      this.hp = Math.min(this.maxHp, this.hp + this.regenRate * dt);
    }
    if (this.config.selfHealPercentPerSec > 0 && this.hp < this.maxHp) {
      this.hp = Math.min(this.maxHp, this.hp + this.maxHp * this.config.selfHealPercentPerSec * dt);
    }

    if (this.dodgeCooldown > 0) this.dodgeCooldown -= dt;
    if (this.evadeTimer > 0) {
      this.evadeTimer -= dt;
      if (this.evadeTimer <= 0) this.isEvading = false;
    }

    const rawDx = player.x - this.x;
    const rawDy = player.y - this.y;
    const rawDist = Math.hypot(rawDx, rawDy) || 1;
    const playerCloaked = (player.cloakAlpha !== undefined && player.cloakAlpha < 0.25) && rawDist > (this.radius + (player.radius || 25) + 32);

    if (!playerCloaked) {
      this.lastKnownPlayerX = player.x;
      this.lastKnownPlayerY = player.y;
      this.hasReachedLastSeen = false;
      this.searchWaypointTimer = 0;
      this.searchWaypointX = null;
      this.searchWaypointY = null;
    } else if (this.lastKnownPlayerX === undefined) {
      // Freshly spawned enemies do not know exact coordinates of an already-invisible Stalker
      const guessAngle = Math.random() * Math.PI * 2;
      const guessDist = 300 + Math.random() * 220;
      this.lastKnownPlayerX = player.x + Math.cos(guessAngle) * guessDist;
      this.lastKnownPlayerY = player.y + Math.sin(guessAngle) * guessDist;
      this.hasReachedLastSeen = false;
      this.searchWaypointTimer = 0;
    }

    let searchTargetX = this.lastKnownPlayerX;
    let searchTargetY = this.lastKnownPlayerY;
    let distToLastSeen = 0;

    if (playerCloaked) {
      distToLastSeen = Math.hypot(this.lastKnownPlayerX - this.x, this.lastKnownPlayerY - this.y);
      const arrivalDist = this.isRangedArchetype() ? 220 : 80;
      if (distToLastSeen <= arrivalDist) {
        this.hasReachedLastSeen = true;
      }

      if (this.hasReachedLastSeen) {
        this.searchWaypointTimer = (this.searchWaypointTimer || 0) - dt;
        const wpDist = (this.searchWaypointX !== null && this.searchWaypointX !== undefined)
          ? Math.hypot(this.searchWaypointX - this.x, this.searchWaypointY - this.y)
          : 0;
        if (this.searchWaypointTimer <= 0 || this.searchWaypointX === null || this.searchWaypointX === undefined || wpDist < 48) {
          const sweepR = (this.isRangedArchetype() ? 130 : 90) + Math.random() * 140;
          const sweepA = Math.random() * Math.PI * 2;
          this.searchWaypointX = this.lastKnownPlayerX + Math.cos(sweepA) * sweepR;
          this.searchWaypointY = this.lastKnownPlayerY + Math.sin(sweepA) * sweepR;
          this.searchWaypointTimer = 1.2 + Math.random() * 1.1;
        }
        searchTargetX = this.searchWaypointX;
        searchTargetY = this.searchWaypointY;
      }
    }

    let perceivedPlayer = player;
    if (playerCloaked) {
      _perceivedPlayerScratch.x = searchTargetX;
      _perceivedPlayerScratch.y = searchTargetY;
      _perceivedPlayerScratch.vx = 0;
      _perceivedPlayerScratch.vy = 0;
      _perceivedPlayerScratch.radius = player.radius || 25;
      _perceivedPlayerScratch.hp = player.hp;
      _perceivedPlayerScratch.maxHp = player.maxHp;
      _perceivedPlayerScratch.angle = player.angle;
      _perceivedPlayerScratch.cloakAlpha = player.cloakAlpha;
      perceivedPlayer = _perceivedPlayerScratch;
    }

    const dx = perceivedPlayer.x - this.x;
    const dy = perceivedPlayer.y - this.y;
    const dist = Math.hypot(dx, dy) || 1;
    const directAngle = Math.atan2(dy, dx);
    const pVx = perceivedPlayer.vx || 0;
    const pVy = perceivedPlayer.vy || 0;

    // 1. Turret Aiming & Ballistic Lead Prediction (or Area Sweep when player is invisible)
    const isInfantryRetreatingStart = (
      this.config.enemyClass === 'Infantry' &&
      this.isRetreating &&
      !this.neverRetreat &&
      !this.config.ai?.neverRetreat &&
      !(this.isBossMinion && this.owner && !this.owner.dead && !this.owner.destroyed)
    );
    if (!isInfantryRetreatingStart && (this.isRanged || this.hasSpawner || this.archetypeKey === 'taskmaster') && (this.config.weapon || (this.config.turrets && this.config.turrets.length > 0))) {
      if (this.config.ai?.spinBodyRate) {
        this.angle += this.config.ai.spinBodyRate * dt;
        this.aimError = 0;
      } else {
        let targetAimAngle;
        if (playerCloaked) {
          this.searchSweepPhase = (this.searchSweepPhase || Math.random() * Math.PI * 2) + dt * 1.8;
          const probeX = this.lastKnownPlayerX + Math.cos(this.searchSweepPhase) * 145;
          const probeY = this.lastKnownPlayerY + Math.sin(this.searchSweepPhase * 0.85) * 145;
          targetAimAngle = Math.atan2(probeY - this.y, probeX - this.x);
        } else if (this.archetypeKey === 'sapper') {
          const protectAlly = (this._protectAlly && !this._protectAlly.dead && !this._protectAlly.destroyed)
            ? this._protectAlly
            : null;
          let baseAngle = directAngle;
          if (protectAlly && dist > 230) {
            const apX = perceivedPlayer.x - protectAlly.x;
            const apY = perceivedPlayer.y - protectAlly.y;
            const apDist = Math.hypot(apX, apY) || 1;
            const wallDist = Math.min(260, Math.max(160, apDist * 0.52));
            const wallX = protectAlly.x + (apX / apDist) * wallDist;
            const wallY = protectAlly.y + (apY / apDist) * wallDist;
            const toWallX = wallX - this.x;
            const toWallY = wallY - this.y;
            const toWallDist = Math.hypot(toWallX, toWallY);
            this._barricadePlaceDist = Math.max(95, Math.min(420, toWallDist));
            if (toWallDist > 18) {
              const candAngle = Math.atan2(toWallY, toWallX);
              if (Math.cos(candAngle - directAngle) > 0.35) {
                baseAngle = candAngle;
              }
            }
          } else {
            this._barricadePlaceDist = Math.max(75, Math.min(340, dist * 0.55));
          }
          const sweepAmp = (dist > 240) ? (this.config.ai?.barricadeSweepAmp ?? 0.44) : 0.18;
          const sweepOffset = Math.sin(nowMs * 0.0026 + this.unitId * 1.7) * sweepAmp;
          targetAimAngle = baseAngle + sweepOffset;
        } else {
          const inc = ENEMY_UPGRADE_CONFIG.increments;
          const bSpeedMult = 1.0 + (this.upgrades?.stats?.bulletSpeed ? this.upgrades.stats.bulletSpeed * inc.bulletSpeed : 0);
          const wCfgAim = this.config.weapon || this.config.turrets?.[0] || {};
          const aimBaseSpeed = wCfgAim.shellSpeed ?? wCfgAim.missileAimSpeed ?? (wCfgAim.missileProfile ? (wCfgAim.missileBaseSpeed || 195) * 0.95 : (wCfgAim.bulletSpeed || 180));
          const bSpeed = aimBaseSpeed * bSpeedMult;

          const smoothWindow = (this.config.ai && this.config.ai.aimSmoothingTime) ? this.config.ai.aimSmoothingTime : 0.12;
          const filterAlpha = Math.min(1.0, dt / smoothWindow);
          this.smoothTargetVx += (pVx - this.smoothTargetVx) * filterAlpha;
          this.smoothTargetVy += (pVy - this.smoothTargetVy) * filterAlpha;

          const intercept = solveBallisticIntercept(this.x, this.y, perceivedPlayer.x, perceivedPlayer.y, this.smoothTargetVx, this.smoothTargetVy, bSpeed, _interceptScratch);
          targetAimAngle = Math.atan2(intercept.y - this.y, intercept.x - this.x);
        }

        const angleDiff = Math.atan2(Math.sin(targetAimAngle - this.angle), Math.cos(targetAimAngle - this.angle));
        const turnRate = (this.config.ai && this.config.ai.turretTurnSpeed) ? this.config.ai.turretTurnSpeed : 8.5;
        this.angle += Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), turnRate * dt);
        this.aimError = Math.abs(Math.atan2(Math.sin(targetAimAngle - this.angle), Math.cos(targetAimAngle - this.angle)));
      }
    } else if (this.archetypeKey === 'heavy' || this.archetypeKey === 'auto_hex') {
      this.angle = directAngle;
    }

    const recoilTurrets = this.config.turrets || [];
    const spawnerRecoilDecay = this.config.spawner?.barrelRecoilDecay;
    for (let i = 0; i < this.barrelRecoilOffsets.length; i++) {
      const decay = recoilTurrets[i]?.barrelRecoilDecay ?? spawnerRecoilDecay ?? CONFIG.WEAPONS.barrelRecoilDecay;
      this.barrelRecoilOffsets[i] = Math.max(0, this.barrelRecoilOffsets[i] - dt * decay);
    }
    if (this.shieldTurretStates) {
      const sDecay = this.config.orbitShield?.turret?.barrelRecoilDecay ?? CONFIG.WEAPONS.barrelRecoilDecay;
      for (let i = 0; i < this.shieldTurretStates.length; i++) {
        this.shieldTurretStates[i].recoilOffset = Math.max(0, (this.shieldTurretStates[i].recoilOffset || 0) - dt * sDecay);
      }
    }
    if (this.config.outerArmor && !Array.isArray(this.config.outerArmor)) {
      this.outerArmorAngle += (this.config.outerArmor.spinSpeed || 1.0) * dt;
    }
    if (this.config.orbitShield || this.config.outerArmor) {
      this.outerArmorTime = (this.outerArmorTime || 0) + dt;
    }
    if ((this.dashTimer || 0) > 0) {
      this.dashTimer = Math.max(0, this.dashTimer - dt);
    }

    // 2. Ally Awareness & Flocking Separation (Zero-allocation pass)
    let sepX = 0;
    let sepY = 0;
    const desiredSep = (this.config.ai && this.config.ai.separationDistance) ? this.config.ai.separationDistance : 75;
    const desiredSepSq = desiredSep * desiredSep;

    let squadRank = 0;
    let totalSquadCount = 1;
    let friendlyHeavy = null;
    let closestHeavyDistSq = 550 * 550;
    let closestAdvancingAlly = null;
    let closestAdvancingAllyPlayerDistSq = Infinity;
    let minAllyDistSq = 9999 * 9999;
    let livingAlliesTotal = 0;
    let hasLivingHeavy = false;
    const isRanged = this.isRanged;
    const needsSuppressorAlly = (this.archetypeKey === 'suppressor');
    const hasWaveMeta = Boolean(allEnemies._metaLen === allEnemies.length && allEnemies._spatialGrid && allEnemies._spatialGridLen === allEnemies.length);

    if (hasWaveMeta) {
      livingAlliesTotal = Math.max(0, (allEnemies._livingCount || 0) - (!this.dead && !this.destroyed ? 1 : 0));
      const heavyList = allEnemies._heavyList;
      hasLivingHeavy = Boolean(allEnemies._hasLivingHeavy) && (!this.isHeavyArchetype || (heavyList && heavyList.length > 1));

      const searchRadius = Math.max(desiredSep, 425);
      const nearbyAllies = allEnemies._spatialGrid.query(this.x, this.y, searchRadius, _enemyQueryScratch, 40);
      for (let i = 0; i < nearbyAllies.length; i++) {
        const ally = nearbyAllies[i];
        if (ally === this || ally.dead || ally.destroyed) continue;
        const adx = this.x - ally.x;
        const ady = this.y - ally.y;
        const aDistSq = adx * adx + ady * ady;
        if (aDistSq < minAllyDistSq) minAllyDistSq = aDistSq;

        const effectiveSep = (!this.isBoss && !this.isBossDrone && ally.isBoss)
          ? Math.max(desiredSep, (ally.radius || 150) + (this.radius || 25) + 46)
          : desiredSep;
        const effectiveSepSq = (effectiveSep === desiredSep) ? desiredSepSq : (effectiveSep * effectiveSep);

        if (aDistSq < effectiveSepSq && aDistSq > 0.001 && (!this.isBoss || ally.isBoss)) {
          const aDist = Math.sqrt(aDistSq);
          const force = (effectiveSep - aDist) / effectiveSep;
          const radX = adx / aDist;
          const radY = ady / aDist;
          sepX += radX * force;
          sepY += radY * force;
          if (ally.isBoss && !this.isBoss && !this.isBossDrone) {
            const orbitSign = (this.unitId % 2 === 0) ? 1 : -1;
            sepX += (-radY * orbitSign) * force * 0.85;
            sepY += (radX * orbitSign) * force * 0.85;
          }
        }
      }

      if (minAllyDistSq === 9999 * 9999 && livingAlliesTotal > 0 && !this.isBoss) {
        for (let i = 0; i < allEnemies.length; i++) {
          const ally = allEnemies[i];
          if (ally === this || ally.dead || ally.destroyed) continue;
          const adx = this.x - ally.x;
          const ady = this.y - ally.y;
          const aDistSq = adx * adx + ady * ady;
          if (aDistSq < minAllyDistSq) minAllyDistSq = aDistSq;
        }
      }

      const sameArchList = allEnemies._archetypeMap?.get(this.archetypeKey);
      if (sameArchList) {
        for (let i = 0; i < sameArchList.length; i++) {
          const ally = sameArchList[i];
          if (ally === this || ally.dead || ally.destroyed) continue;
          totalSquadCount++;
          if (ally.unitId < this.unitId) squadRank++;
        }
      }

      if (needsSuppressorAlly) {
        const advList = allEnemies._advancingList;
        for (let i = 0; i < advList.length; i++) {
          const ally = advList[i];
          if (ally === this || ally.dead || ally.destroyed || ally.isRetreating) continue;
          const apx = player.x - ally.x;
          const apy = player.y - ally.y;
          const apDistSq = apx * apx + apy * apy;
          if (apDistSq < closestAdvancingAllyPlayerDistSq) {
            closestAdvancingAllyPlayerDistSq = apDistSq;
            closestAdvancingAlly = ally;
          }
        }
      }

      if (isRanged && heavyList) {
        for (let i = 0; i < heavyList.length; i++) {
          const ally = heavyList[i];
          if (ally === this || ally.dead || ally.destroyed) continue;
          const adx = this.x - ally.x;
          const ady = this.y - ally.y;
          const aDistSq = adx * adx + ady * ady;
          if (aDistSq < closestHeavyDistSq) {
            closestHeavyDistSq = aDistSq;
            friendlyHeavy = ally;
          }
        }
      }
    } else {
      for (let i = 0; i < allEnemies.length; i++) {
        const ally = allEnemies[i];
        if (ally === this || ally.dead || ally.destroyed) continue;

        livingAlliesTotal++;
        const isAllyHeavy = (ally.archetypeKey === 'heavy' || ally.archetypeKey === 'auto_hex');
        if (isAllyHeavy) hasLivingHeavy = true;

        const adx = this.x - ally.x;
        const ady = this.y - ally.y;
        const aDistSq = adx * adx + ady * ady;
        if (aDistSq < minAllyDistSq) minAllyDistSq = aDistSq;

        const effectiveSep = (!this.isBoss && !this.isBossDrone && ally.isBoss)
          ? Math.max(desiredSep, (ally.radius || 150) + (this.radius || 25) + 46)
          : desiredSep;
        const effectiveSepSq = (effectiveSep === desiredSep) ? desiredSepSq : (effectiveSep * effectiveSep);

        if (aDistSq < effectiveSepSq && aDistSq > 0.001 && (!this.isBoss || ally.isBoss)) {
          const aDist = Math.sqrt(aDistSq);
          const force = (effectiveSep - aDist) / effectiveSep;
          const radX = adx / aDist;
          const radY = ady / aDist;
          sepX += radX * force;
          sepY += radY * force;
          if (ally.isBoss && !this.isBoss && !this.isBossDrone) {
            const orbitSign = (this.unitId % 2 === 0) ? 1 : -1;
            sepX += (-radY * orbitSign) * force * 0.85;
            sepY += (radX * orbitSign) * force * 0.85;
          }
        }

        if (ally.archetypeKey === this.archetypeKey) {
          totalSquadCount++;
          if (ally.unitId < this.unitId) squadRank++;
        }

        if (needsSuppressorAlly && (ally.archetypeKey === 'chaser' || ally.archetypeKey === 'spear' || ally.archetypeKey === 'basher' || ally.config?.isMeleeChaser || isAllyHeavy) && !ally.isRetreating) {
          const apx = player.x - ally.x;
          const apy = player.y - ally.y;
          const apDistSq = apx * apx + apy * apy;
          if (apDistSq < closestAdvancingAllyPlayerDistSq) {
            closestAdvancingAllyPlayerDistSq = apDistSq;
            closestAdvancingAlly = ally;
          }
        }

        if (isRanged && isAllyHeavy && aDistSq < closestHeavyDistSq) {
          closestHeavyDistSq = aDistSq;
          friendlyHeavy = ally;
        }
      }
    }

    const minAllyDist = Math.sqrt(minAllyDistSq);
    const closestHeavyDist = Math.sqrt(closestHeavyDistSq);

    let friendlyCoverTrap = null;
    let closestTrapDistSq = 440 * 440;
    if (isRanged && this.archetypeKey !== 'sapper' && Array.isArray(enemyBullets) && enemyBullets.length > 0) {
      const toPlayerX = dx / dist;
      const toPlayerY = dy / dist;
      const trapList = (enemyBullets._activeTraps && enemyBullets._activeTrapsLen === enemyBullets.length)
        ? enemyBullets._activeTraps
        : enemyBullets;
      for (let i = 0; i < trapList.length; i++) {
        const b = trapList[i];
        if (!b || b.dead || !b.isTrap) continue;
        const tdx = b.x - this.x;
        const tdy = b.y - this.y;
        const tDistSq = tdx * tdx + tdy * tdy;
        if (tDistSq >= closestTrapDistSq || tDistSq < 1) continue;
        const tDist = Math.sqrt(tDistSq);
        // Prefer traps positioned in front of this unit toward the player
        const forwardDot = (tdx / tDist) * toPlayerX + (tdy / tDist) * toPlayerY;
        if (forwardDot > 0.35) {
          closestTrapDistSq = tDistSq;
          friendlyCoverTrap = b;
        }
      }
    }
    const closestTrapDist = friendlyCoverTrap ? Math.sqrt(closestTrapDistSq) : Infinity;

    // 3. Morale & Desperation Evaluation
    const playerMaxHp = player.maxHp || (CONFIG.PLAYER ? CONFIG.PLAYER.baseMaxHp : 50) || 50;
    const playerHpRatio = Math.max(0, player.hp / playerMaxHp);
    const isPlayerWounded = playerHpRatio < ((this.config.ai && this.config.ai.frenzyHpThreshold) || 0.38);
    const myHpRatio = Math.max(0, this.hp / this.maxHp);
    const isLowHealth = myHpRatio < 0.35;

    const playerFacing = (player.angle !== undefined) ? player.angle : Math.atan2(pVy, pVx);
    const angleToMe = Math.atan2(this.y - player.y, this.x - player.x);
    const aimDiffWithPlayer = Math.abs(Math.atan2(Math.sin(angleToMe - playerFacing), Math.cos(angleToMe - playerFacing)));
    const isInPlayerFiringCone = (aimDiffWithPlayer < 0.52 && dist < 480);
    const isStranded = (livingAlliesTotal > 0 && minAllyDist > 420);

    if (this.neverRetreat) {
      this.morale = 100;
      this.moraleState = 'HIGH';
      this.isRetreating = false;
      this.isLastStand = false;
      this.isEvading = false;
      if (!this.isBoss) {
        this.moraleCommentCooldown -= dt;
        if (this.moraleCommentCooldown <= 0) {
          this.moraleCommentCooldown = 2.5 + Math.random() * 3.5;
          EnemyCommunicationSystem.tryBroadcast(this, Math.random() < 0.65 ? 'TAUNT' : 'CHEER');
        }
      }
    } else {
      let moraleRate = 0;
      if (this.morale < 65) moraleRate += 0.8;
      if (livingAlliesTotal >= 5) moraleRate += 1.4;
      else if (livingAlliesTotal >= 3) moraleRate += 0.6;
      else if (livingAlliesTotal === 1) moraleRate -= 0.2;
      else if (livingAlliesTotal === 0) moraleRate -= 0.5;

      if (hasLivingHeavy) moraleRate += 0.6;
      else if (allEnemies.length > 2 && !this.isHeavyArchetype) moraleRate -= 0.15;

      if (friendlyHeavy && closestHeavyDist < 180 && (dist > closestHeavyDist)) moraleRate += 0.8;
      if (aimDiffWithPlayer > 1.8) moraleRate += 0.6;
      if (isStranded) moraleRate -= 0.5;
      if (isInPlayerFiringCone && dist < 175) moraleRate -= 0.6;
      if (isPlayerWounded) moraleRate += 1.2;
      if (isLowHealth) moraleRate -= 0.5;

      this.addMorale(moraleRate * dt);

      this.moraleCommentCooldown -= dt;
      if (this.moraleCommentCooldown <= 0) {
        this.moraleCommentCooldown = 2.5 + Math.random() * 3.5;
        if (this.isLastStand) {
          EnemyCommunicationSystem.tryBroadcast(this, 'LAST_STAND');
        } else if (this.isRetreating || this.moraleState === 'TERRIFIED') {
          EnemyCommunicationSystem.tryBroadcast(this, 'TERRIFIED');
        } else if (this.moraleState === 'HIGH') {
          EnemyCommunicationSystem.tryBroadcast(this, Math.random() < 0.65 ? 'TAUNT' : 'CHEER');
        } else if (this.moraleState === 'LOW') {
          EnemyCommunicationSystem.tryBroadcast(this, Math.random() < 0.60 ? 'ORDER_BACK_UP' : 'JEER');
        }
      }

      const remainingEnemiesTotal = this.remainingWaveEnemies;

      if (!this.isRetreating && !this.isLastStand) {
        const retreatStartCount = CONFIG.WAVE?.retreatStartCount ?? 10;
        if (remainingEnemiesTotal <= retreatStartCount || (this.moraleState === 'TERRIFIED' && this.morale < 15)) {
          this.decideDesperationState(remainingEnemiesTotal);
        }
      }
    }

    // 4. Populate shared AI context & dispatch to Enemy Class Behavior Module
    _aiCtx.player = perceivedPlayer;
    _aiCtx.primaryTarget = playerArg;
    _aiCtx.alliesList = allies;
    _aiCtx.allEnemies = allEnemies;
    _aiCtx.dx = dx;
    _aiCtx.dy = dy;
    _aiCtx.dist = dist;
    _aiCtx.directAngle = directAngle;
    _aiCtx.pVx = pVx;
    _aiCtx.pVy = pVy;
    _aiCtx.playerFacing = playerFacing;
    _aiCtx.angleToMe = angleToMe;
    _aiCtx.aimDiffWithPlayer = aimDiffWithPlayer;
    _aiCtx.isInPlayerFiringCone = isInPlayerFiringCone;
    _aiCtx.isLowHealth = isLowHealth;
    _aiCtx.isPlayerWounded = isPlayerWounded;
    _aiCtx.isStranded = isStranded;
    _aiCtx.minAllyDist = minAllyDist;
    _aiCtx.squadRank = squadRank;
    _aiCtx.totalSquadCount = totalSquadCount;
    _aiCtx.friendlyHeavy = friendlyHeavy;
    _aiCtx.closestHeavyDist = closestHeavyDist;
    _aiCtx.friendlyCoverTrap = friendlyCoverTrap;
    _aiCtx.closestTrapDist = closestTrapDist;
    _aiCtx.closestAdvancingAlly = closestAdvancingAlly;
    _aiCtx.sepX = sepX;
    _aiCtx.sepY = sepY;
    _aiCtx.nowMs = nowMs;
    _aiCtx.playerCloaked = playerCloaked;

    _moveOut.dirX = 0;
    _moveOut.dirY = 0;
    _moveOut.targetWaypointX = perceivedPlayer.x;
    _moveOut.targetWaypointY = perceivedPlayer.y;

    const enemyClass = this.config.enemyClass || 'Normal';
    if (enemyClass === 'Boss' || this.config.ai?.repositionLikeMirage) {
      updateBossBehavior(this, dt, _aiCtx, _moveOut);
    } else if (enemyClass === 'Infantry') {
      updateInfantryEnemyBehavior(this, dt, _aiCtx, _moveOut);
    } else if (enemyClass === 'Specialized') {
      updateSpecializedEnemyBehavior(this, dt, _aiCtx, _moveOut);
    } else {
      updateNormalEnemyBehavior(this, dt, _aiCtx, _moveOut);
    }

    let dirX = _moveOut.dirX;
    let dirY = _moveOut.dirY;
    const targetWaypointX = _moveOut.targetWaypointX;
    const targetWaypointY = _moveOut.targetWaypointY;

    // 5. Bullet Evasion
    let evadeX = 0;
    let evadeY = 0;
    let shouldEvade = false;

    if (this.evadeThreatTimer > 0) {
      this.evadeThreatTimer -= dt;
      if (this.evadeThreatTimer <= 0) this.evadeCommitSide = 0;
    }

    const canEvade = !this.neverRetreat;
    if (canEvade && this.config.ai && this.config.ai.evasion && playerProjectiles && playerProjectiles.length > 0) {
      const maxThreatDist = isRanged ? (this.config.ai.evasionDangerDist || 210) : 180;
      const canAttemptDodge = !isRanged || this.isEvading || (this.dodgeCooldown <= 0);

      if (canAttemptDodge) {
        let minTimeToImpact = Infinity;
        let hasBestEvade = false;
        const projList = (playerProjectiles._spatialGrid && playerProjectiles._spatialGridLen === playerProjectiles.length)
          ? playerProjectiles._spatialGrid.query(this.x, this.y, maxThreatDist + 60, _projQueryScratch, 40)
          : playerProjectiles;

        for (let i = 0; i < projList.length; i++) {
          const proj = projList[i];
          if (proj.dead || proj.destroyed) continue;
          const evade = getBulletEvasionVector(this.x, this.y, this.radius, proj, this.vx, this.vy, maxThreatDist, this.evadeCommitSide, _evadeTmpScratch);
          if (evade && evade.timeToImpact < minTimeToImpact) {
            minTimeToImpact = evade.timeToImpact;
            _bestEvadeScratch.x = evade.x;
            _bestEvadeScratch.y = evade.y;
            _bestEvadeScratch.timeToImpact = evade.timeToImpact;
            hasBestEvade = true;
          }
        }

        if (hasBestEvade) {
          const bestEvade = _bestEvadeScratch;
          if (isRanged) {
            if (this.isEvading) {
              shouldEvade = true;
              evadeX = bestEvade.x;
              evadeY = bestEvade.y;
            } else {
              const evadeChance = (this.config.ai.evasionChance !== undefined) ? this.config.ai.evasionChance : 0.68;
              if (Math.random() <= evadeChance) {
                shouldEvade = true;
                this.isEvading = true;
                this.evadeTimer = 0.28;
                this.dodgeCooldown = this.config.ai.evasionCooldown || 0.45;
                evadeX = bestEvade.x;
                evadeY = bestEvade.y;
                if (Math.random() < 0.12) {
                  EnemyCommunicationSystem.tryBroadcast(this, 'EVADING');
                }
              } else {
                this.dodgeCooldown = 0.35;
              }
            }
          } else {
            shouldEvade = true;
            evadeX = bestEvade.x;
            evadeY = bestEvade.y;
            if (this.evadeCommitSide === 0) {
              this.evadeCommitSide = (bestEvade.x >= 0) ? 1 : -1;
            }
            this.evadeThreatTimer = 0.35;

            const urgency = Math.max(0.6, Math.min(1.4, 1.0 - (bestEvade.timeToImpact / 0.85)));
            const blendSpeed = (this.config.ai && this.config.ai.evadeBlendRate) ? this.config.ai.evadeBlendRate : 4.5;
            const blendAlpha = Math.min(1.0, blendSpeed * dt);
            this.smoothEvadeX += (bestEvade.x * urgency - this.smoothEvadeX) * blendAlpha;
            this.smoothEvadeY += (bestEvade.y * urgency - this.smoothEvadeY) * blendAlpha;
            this.evadeInfluence += (1.0 - this.evadeInfluence) * blendAlpha;

            if (Math.random() < 0.08) {
              EnemyCommunicationSystem.tryBroadcast(this, 'EVADING');
            }
          }
        }
      }
    }

    if (!shouldEvade && this.isMeleeChaser) {
      const decayAlpha = Math.min(1.0, 3.5 * dt);
      this.smoothEvadeX += (0 - this.smoothEvadeX) * decayAlpha;
      this.smoothEvadeY += (0 - this.smoothEvadeY) * decayAlpha;
      this.evadeInfluence += (0 - this.evadeInfluence) * decayAlpha;
      if (this.evadeInfluence < 0.05) this.evadeCommitSide = 0;
    }

    // 6. Steering Blend & Shape Obstacle Avoidance
    if (this.config.ai && this.config.ai.forwardOnly) {
      dirX = Math.cos(this.angle);
      dirY = Math.sin(this.angle);
    } else if (this.isMeleeChaser) {
      const toWpX = targetWaypointX - this.x;
      const toWpY = targetWaypointY - this.y;
      const wpDist = Math.hypot(toWpX, toWpY) || 1;
      const chaseDirX = toWpX / wpDist;
      const chaseDirY = toWpY / wpDist;

      const evadeWeight = 1.25 * this.evadeInfluence;
      let targetHeadingX = chaseDirX + this.smoothEvadeX * evadeWeight;
      let targetHeadingY = chaseDirY + this.smoothEvadeY * evadeWeight;
      const headingMag = Math.hypot(targetHeadingX, targetHeadingY) || 1;
      targetHeadingX /= headingMag;
      targetHeadingY /= headingMag;

      const shapeManeuver = getShapeManeuverVector(this.x, this.y, this.radius, targetHeadingX, targetHeadingY, shapes, this.unitId);
      let blendedX = targetHeadingX + shapeManeuver.steerX;
      let blendedY = targetHeadingY + shapeManeuver.steerY;

      const forwardDot = blendedX * chaseDirX + blendedY * chaseDirY;
      if (forwardDot < 0.25) {
        blendedX += chaseDirX * (0.35 - forwardDot);
        blendedY += chaseDirY * (0.35 - forwardDot);
      }

      const desiredAngle = Math.atan2(blendedY, blendedX);
      const angleDiff = Math.atan2(Math.sin(desiredAngle - this.angle), Math.cos(desiredAngle - this.angle));
      const turnSpeed = (this.config.ai && this.config.ai.smoothTurnRate) ? this.config.ai.smoothTurnRate : 4.8;
      this.angle += Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), turnSpeed * dt);

      const sneakThrottle = (this.archetypeKey === 'lurker' && !this.isPhantomCharging)
        ? (this.config.ai?.sneakSpeedFactor ?? 0.62)
        : 1.0;
      dirX = Math.cos(this.angle) * sneakThrottle;
      dirY = Math.sin(this.angle) * sneakThrottle;
    } else {
      if (shouldEvade) {
        const kitingDist = this.config.ai?.kitingDistance || 350;
        if (dist < kitingDist) {
          dirX = evadeX * 0.70 + (-dx / dist) * 0.35;
          dirY = evadeY * 0.70 + (-dy / dist) * 0.35;
        } else {
          dirX = evadeX * 0.85 + (dx / dist) * 0.20;
          dirY = evadeY * 0.85 + (dy / dist) * 0.20;
        }
      }

      const sepWeight = (this.config.ai && this.config.ai.separationWeight !== undefined) ? this.config.ai.separationWeight : 1.0;
      const effSepWeight = (isRanged && dist < (this.config.ai?.kitingDistance || 350))
        ? (sepWeight * 0.35)
        : sepWeight;
      dirX += sepX * effSepWeight;
      dirY += sepY * effSepWeight;

      const rawMag = Math.hypot(dirX, dirY) || 1;
      const goalDirX = dirX / rawMag;
      const goalDirY = dirY / rawMag;

      const shapeManeuver = this.isBoss
        ? ZERO_SHAPE_MANEUVER
        : getShapeManeuverVector(this.x, this.y, this.radius, goalDirX, goalDirY, shapes, this.unitId);
      let blendedX = goalDirX + shapeManeuver.steerX;
      let blendedY = goalDirY + shapeManeuver.steerY;

      const forwardDot = blendedX * goalDirX + blendedY * goalDirY;
      if (forwardDot < 0.25) {
        blendedX += goalDirX * (0.35 - forwardDot);
        blendedY += goalDirY * (0.35 - forwardDot);
      }

      const finalMag = Math.hypot(blendedX, blendedY) || 1;
      dirX = blendedX / finalMag;
      dirY = blendedY / finalMag;
    }

    if (this.isBossMinion && this.owner && !this.owner.dead && !this.owner.destroyed) {
      const ownerR = this.owner.radius || 150;
      const minLeash = ownerR + (this.radius || 25) + 18;
      const maxLeash = ownerR * 2.20;
      const fromOx = this.x - this.owner.x;
      const fromOy = this.y - this.owner.y;
      const oDist = Math.hypot(fromOx, fromOy) || 1;
      const radOutX = fromOx / oDist;
      const radOutY = fromOy / oDist;

      if (oDist > maxLeash) {
        const excess = oDist - maxLeash;
        const outDot = dirX * radOutX + dirY * radOutY;
        if (outDot > 0) {
          dirX -= radOutX * outDot;
          dirY -= radOutY * outDot;
        }
        const pull = Math.min(2.8, 0.65 + excess / 50);
        dirX -= radOutX * pull;
        dirY -= radOutY * pull;
        const mag = Math.hypot(dirX, dirY) || 1;
        dirX /= mag;
        dirY /= mag;

        if (excess > 30) {
          const catchUp = Math.min(300, excess * 1.35);
          this.vx -= radOutX * catchUp * dt * 4.0;
          this.vy -= radOutY * catchUp * dt * 4.0;
        }
      } else if (oDist < minLeash) {
        const inDot = dirX * (-radOutX) + dirY * (-radOutY);
        if (inDot > 0) {
          dirX += radOutX * inDot;
          dirY += radOutY * inDot;
        }
        dirX += radOutX * 0.45;
        dirY += radOutY * 0.45;
        const mag = Math.hypot(dirX, dirY) || 1;
        dirX /= mag;
        dirY /= mag;
      }
    }

    const infantryFleeingNow = (
      enemyClass === 'Infantry' &&
      this.isRetreating &&
      !this.neverRetreat &&
      !this.config.ai?.neverRetreat &&
      !(this.isBossMinion && this.owner && !this.owner.dead && !this.owner.destroyed)
    );
    if (infantryFleeingNow) {
      const fleeMag = Math.hypot(dirX, dirY);
      if (fleeMag > 0.01) {
        const fleeAngle = Math.atan2(dirY, dirX);
        const fleeDiff = Math.atan2(Math.sin(fleeAngle - this.angle), Math.cos(fleeAngle - this.angle));
        const turnRate = Math.max(9.5, this.config.ai?.turretTurnSpeed || 9.5);
        this.angle += Math.sign(fleeDiff) * Math.min(Math.abs(fleeDiff), turnRate * dt);
        this.aimError = Math.abs(Math.atan2(Math.sin(fleeAngle - this.angle), Math.cos(fleeAngle - this.angle)));
      }
    }

    // 7. Integrate Physics (bosses and flying drones glide unhindered across rivers; ground tanks slow down)
    const isRiverExempt = Boolean(
      this.isBoss ||
      this.isBossDrone ||
      this.config?.isDrone ||
      this.archetypeKey === 'chaser' ||
      this.archetypeKey === 'spear' ||
      this.archetypeKey === 'phantom'
    );
    const riverSpeedMult = isRiverExempt ? 1.0 : getRiverSpeedMultiplier(this.x, this.y, this.terrainSeed);
    const waterDragMult = riverSpeedMult < 1.0 ? (1.0 + (1.0 - riverSpeedMult) * 0.65) : 1.0;
    const baseAccel = this.accel || ((CONFIG.PLAYER && CONFIG.PLAYER.acceleration) ? CONFIG.PLAYER.acceleration : 500);
    const accel = baseAccel * riverSpeedMult * waterDragMult;
    const drag = (this.config.drag || 4.0) * waterDragMult;

    this.vx += dirX * accel * dt;
    this.vy += dirY * accel * dt;

    const dragFactor = Math.exp(-drag * dt);
    this.vx *= dragFactor;
    this.vy *= dragFactor;

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    if (this._infantryFootState) {
      updateInfantryFootIK(this._infantryFootState, this.x, this.y, this.radius, this.angle, dt, this.vx, this.vy);
    }

    if (this.isBoss || this.hasSpawner || this.config.ai?.repositionLikeMirage) {
      if (this.hasSpawner) {
        updateBossSpawner(this, dt, allEnemies);
      }
      if (this.hasBossWeaponTurrets || this.hasSpawner) {
        updateBossWeapons(this, dt, playerArg, enemyBullets, allies, { autoOnly: Boolean(this.isRanged && this.config.weapon) });
      }
    } else if (this.hasAutoWeaponTurrets) {
      updateBossWeapons(this, dt, playerArg, enemyBullets, allies, { autoOnly: Boolean(this.isRanged && this.config.weapon) });
    }

    if (this.config.isHealer) {
      this.updateMenderAiming(dt, allEnemies, perceivedPlayer);
    }

    // 8. Weapon Discharge (fires normally at visible targets, or fires sweep probes into the nearest last-seen area when searching)
    const shouldFireProbe = !playerCloaked || this.hasReachedLastSeen || distToLastSeen < 480;
    const canFireMender = this.config.isHealer && this._hasHealTarget && this.aimError < 0.30;
    if (!infantryFleeingNow && ((shouldFireProbe && (isRanged || this.archetypeKey === 'phantom')) || canFireMender) && this.config.weapon) {
      this.updateWeaponFiring(dt, enemyBullets);
    } else {
      this._wasAlternatingFiring = false;
    }
  }

  updateMenderAiming(dt, allEnemies, perceivedPlayer) {
    const range = this.config.healRange || 560;
    const rangeSq = range * range;
    const idleRangeSq = 680 * 680;

    let injuredTarget = null;
    let lowestRatio = 0.999;
    let nearestAlly = null;
    let nearestAllyDistSq = idleRangeSq;

    if (Array.isArray(allEnemies)) {
      const candidates = (allEnemies._spatialGrid && allEnemies._spatialGridLen === allEnemies.length)
        ? allEnemies._spatialGrid.query(this.x, this.y, 680, _enemyQueryScratch, 40)
        : allEnemies;
      for (let i = 0; i < candidates.length; i++) {
        const ally = candidates[i];
        if (!ally || ally === this || ally.dead || ally.destroyed || ally.isDying || ally.isBossMinion) continue;
        if (ally.archetypeKey === 'mender' || ally.config?.isHealer) continue;
        const dx = ally.x - this.x;
        const dy = ally.y - this.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < nearestAllyDistSq) {
          nearestAllyDistSq = dSq;
          nearestAlly = ally;
        }
        if (dSq > rangeSq) continue;
        const ratio = (ally.hp || 0) / Math.max(1, ally.maxHp || 1);
        if (ratio < lowestRatio) {
          lowestRatio = ratio;
          injuredTarget = ally;
        }
      }
    }

    const aimTarget = injuredTarget || nearestAlly || perceivedPlayer;
    this._hasHealTarget = Boolean(injuredTarget);

    if (aimTarget) {
      const aimAngle = Math.atan2(aimTarget.y - this.y, aimTarget.x - this.x);
      const diff = Math.atan2(Math.sin(aimAngle - this.angle), Math.cos(aimAngle - this.angle));
      const turnRate = (this.config.ai?.turretTurnSpeed || 8.5) * dt;
      this.angle += Math.sign(diff) * Math.min(Math.abs(diff), turnRate);
      this.aimError = Math.abs(Math.atan2(Math.sin(aimAngle - this.angle), Math.cos(aimAngle - this.angle)));
    } else {
      this.aimError = Math.PI;
    }
  }

  fireTurretSlot(tIdx, turret, turrets, wCfg, fireRateMult, enemyBullets) {
    const inc = ENEMY_UPGRADE_CONFIG.increments;
    const sizeScale = this.radius / (CONFIG.PLAYER.baseRadius || 25);

    const bSpeedMult = 1.0 + (this.upgrades.stats.bulletSpeed * inc.bulletSpeed);
    const defaultBaseSpeed = (wCfg.bulletSpeed !== undefined) ? wCfg.bulletSpeed : 180;

    const penMult = 1.0 + (this.upgrades.stats.bulletPenetration * inc.bulletPenetration);
    const defaultBasePen = (wCfg.bulletPenetration !== undefined) ? wCfg.bulletPenetration : 2.0;

    const dmgMult = 1.0 + (this.upgrades.stats.bulletDamage * inc.bulletDamage);
    const defaultBaseDmg = (wCfg.bulletDamage !== undefined) ? wCfg.bulletDamage : 6.0;

    const baseBulletRad = (wCfg.bulletRadius !== undefined) ? wCfg.bulletRadius : 9;
    const defaultLifetime = (wCfg.bulletLifetime !== undefined) ? wCfg.bulletLifetime : 3.5;
    const defaultColor = wCfg.bulletColor || '#f14e54';
    const defaultStroke = wCfg.bulletStroke || '#b82a30';

    if (tIdx < this.barrelRecoilOffsets.length) {
      const recoilVal = (turret.barrelRecoilAmount !== undefined)
        ? turret.barrelRecoilAmount
        : ((wCfg.barrelRecoilAmount !== undefined) ? wCfg.barrelRecoilAmount : 10);
      this.barrelRecoilOffsets[tIdx] = recoilVal;
      if (((turret.xOffset || 0) > 0 || this.config.isHealer) && !turret.isAutoTurret) {
        for (let oIdx = 0; oIdx < turrets.length; oIdx++) {
          if (oIdx === tIdx) continue;
          const other = turrets[oIdx];
          if (other && !other.isAutoTurret && other.shootsBullet === false && other.playsRecoil !== false
            && Math.abs((other.angleOffset || 0) - (turret.angleOffset || 0)) < 0.001
            && Math.abs((other.yOffset || 0) - (turret.yOffset || 0)) < 0.001
            && oIdx < this.barrelRecoilOffsets.length) {
            this.barrelRecoilOffsets[oIdx] = recoilVal;
          }
        }
      }
    }

    const tb = (turret.bullet && typeof turret.bullet === 'object') ? turret.bullet : null;
    const tSpeed = (turret.shellSpeed !== undefined)
      ? turret.shellSpeed * bSpeedMult
      : (defaultBaseSpeed * (turret.bulletSpeed ?? tb?.speed ?? 1.0) * bSpeedMult);
    const tPen = ((turret.bulletPenetration !== undefined)
      ? turret.bulletPenetration
      : (defaultBasePen * (turret.penetration ?? tb?.penetration ?? 1.0))) * penMult;
    const tBaseDmg = (turret.bulletDamage !== undefined)
      ? turret.bulletDamage
      : (defaultBaseDmg * (turret.damage ?? tb?.damage ?? 1.0));
    const tDmg = (tBaseDmg === 0) ? 0 : (tBaseDmg * dmgMult);
    const tLifetime = turret.bulletLifetime ?? turret.lifetime ?? tb?.lifetime ?? defaultLifetime;
    const tColor = turret.bulletColor || tb?.color || tb?.fillColor || defaultColor;
    const tStroke = turret.bulletStroke || turret.bulletStrokeColor || tb?.stroke || tb?.strokeColor || defaultStroke;
    const tSpread = turret.bulletSpread ?? tb?.spread ?? ((wCfg.bulletSpread || 0) * (turret.spread ?? 1.0));
    const tSpeedJitter = turret.bulletSpeedJitter ?? wCfg.bulletSpeedJitter ?? 0;
    const tShots = Math.max(1, turret.bulletsPerShot ?? tb?.bulletsPerShot ?? wCfg.bulletsPerShot ?? 1);
    const tRecoil = turret.recoilForce ?? wCfg.recoilForce ?? 0;

    const cannonBaseWidth = (turret.width !== undefined) ? turret.width : 20;
    const turretSizeMult = (turret.bulletSize !== undefined) ? turret.bulletSize : (tb?.size ?? 1.0);
    const cfgSizeMult = (wCfg.bulletSize !== undefined) ? wCfg.bulletSize : 1.0;
    const globalSizeMult = (CONFIG.WEAPONS && CONFIG.WEAPONS.bulletSizeMultiplier !== undefined) ? CONFIG.WEAPONS.bulletSizeMultiplier : 1.0;
    const tBaseRad = (turret.bulletRadius !== undefined || tb?.radius !== undefined)
      ? (turret.bulletRadius ?? tb.radius)
      : (baseBulletRad * (cannonBaseWidth / 20));
    const bRad = (tBaseRad * turretSizeMult * cfgSizeMult * globalSizeMult) * sizeScale;

    const baseTurretAngle = this.angle + (turret.angleOffset || 0);
    const rawTipLen = ((turret.xOffset || 0) + (turret.length || 0)) * sizeScale;
    const tx = Math.max(0, rawTipLen - bRad);
    const ty = (turret.yOffset || 0) * sizeScale;
    const cosT = Math.cos(baseTurretAngle);
    const sinT = Math.sin(baseTurretAngle);
    const spawnX = this.x + cosT * tx - sinT * ty;
    const spawnY = this.y + sinT * tx + cosT * ty;

    const bulletOpts = extractBulletOptions(wCfg, turret) || {};
    const missileProfile = turret.missileProfile || wCfg.missileProfile || null;
    if (missileProfile) {
      const mBaseDmg = (wCfg.missileBaseDamage ?? defaultBaseDmg) * dmgMult;
      const mBasePen = (wCfg.missileBasePenetration ?? defaultBasePen) * penMult;
      const mBaseSpd = (wCfg.missileBaseSpeed ?? 195) * bSpeedMult;
      bulletOpts.missile = {
        ...missileProfile,
        stats: {
          baseDamage: mBaseDmg,
          basePenetration: mBasePen,
          baseSpeed: mBaseSpd,
          reloadFireRateMult: fireRateMult,
          loaderCrewMult: 1.0,
          maxSpeed: mBaseSpd * (missileProfile.maxSpeedMultiplier || 1.0)
        },
        maxSpeed: mBaseSpd * (missileProfile.maxSpeedMultiplier || 1.0),
        spinDirection: 1
      };
    }

    const isSetTrap = Boolean(turret.isSetTrap ?? wCfg.isSetTrap);

    if (Array.isArray(turret.pelletGroups) && turret.pelletGroups.length > 0) {
      for (let g = 0; g < turret.pelletGroups.length; g++) {
        const grp = turret.pelletGroups[g];
        const grpCount = Math.max(1, grp.bulletsPerShot ?? 1);
        const grpSpeed = tSpeed * (grp.bulletSpeed ?? 1.0);
        const grpRad = bRad * (grp.bulletSize ?? 1.0);
        const grpSpread = grp.spread !== undefined ? grp.spread : tSpread;
        const grpLife = grp.lifetime ?? tLifetime;
        const grpDmg = tDmg * (grp.damage ?? 1.0);
        const grpPen = tPen * (grp.penetration ?? 1.0);
        const grpSpeedJitter = grp.bulletSpeedJitter ?? tSpeedJitter;

        for (let b = 0; b < grpCount; b++) {
          const spreadOffset = grpSpread ? (Math.random() - 0.5) * grpSpread : 0;
          const shotAngle = baseTurretAngle + spreadOffset;
          const shotSpeed = grpSpeedJitter ? grpSpeed * (1 + (Math.random() - 0.5) * grpSpeedJitter) : grpSpeed;

          if (tRecoil) {
            this.vx -= Math.cos(shotAngle) * tRecoil;
            this.vy -= Math.sin(shotAngle) * tRecoil;
          }

          const bVx = Math.cos(shotAngle) * shotSpeed;
          const bVy = Math.sin(shotAngle) * shotSpeed;

          const projOpts = { ...bulletOpts, owner: this };
          if (turret.isHealing || wCfg.isHealing || this.config.isHealer) {
            projOpts.isHealing = true;
          }

          enemyBullets.push(
            new Projectile(
              spawnX, spawnY,
              bVx, bVy,
              grpRad, grpLife,
              grpDmg, grpPen,
              tColor, tStroke,
              projOpts
            )
          );
        }
      }
      return;
    }

    for (let b = 0; b < tShots; b++) {
      const spreadOffset = tSpread ? (Math.random() - 0.5) * tSpread : 0;
      const shotAngle = baseTurretAngle + spreadOffset;
      const shotSpeed = tSpeedJitter ? tSpeed * (1 + (Math.random() - 0.5) * tSpeedJitter) : tSpeed;

      if (tRecoil) {
        this.vx -= Math.cos(shotAngle) * tRecoil;
        this.vy -= Math.sin(shotAngle) * tRecoil;
      }

      const bVx = Math.cos(shotAngle) * shotSpeed;
      const bVy = Math.sin(shotAngle) * shotSpeed;

      const projOpts = { ...bulletOpts, owner: this };
      if (turret.isHealing || wCfg.isHealing || this.config.isHealer) {
        projOpts.isHealing = true;
      }
      if (projOpts.isTrap && projOpts.trapAngle === undefined) {
        projOpts.trapAngle = shotAngle + (projOpts.angleOffset || 0);
      }
      if (isSetTrap) {
        projOpts.isSetTrap = true;
        projOpts.setTrapClingDuration = turret.setTrapClingDuration ?? wCfg.setTrapClingDuration ?? 2.4;
        const placeDist = this._barricadePlaceDist ?? 220;
        projOpts.anchorX = this.x + Math.cos(shotAngle) * placeDist;
        projOpts.anchorY = this.y + Math.sin(shotAngle) * placeDist;
      }

      enemyBullets.push(
        new Projectile(
          spawnX, spawnY,
          bVx, bVy,
          bRad, tLifetime,
          tDmg, tPen,
          tColor, tStroke,
          projOpts
        )
      );
    }
  }

  updateWeaponFiring(dt, enemyBullets) {
    const wCfg = this.config.weapon;
    const inc = ENEMY_UPGRADE_CONFIG.increments;
    const fireRateMult = 1.0 + (this.upgrades.stats.reloadSpeed * inc.reloadSpeed);
    const baseFireRate = wCfg.fireRateSec || 1.9;
    const minRate = (wCfg.minFireRateSec !== undefined) ? wCfg.minFireRateSec : 0.65;
    const fireRateSec = Math.max(minRate, baseFireRate / fireRateMult);

    const needsLock = Boolean(this.config.ai && this.config.ai.requireAimLock);
    const hasAimLock = !needsLock || (this.aimError <= 0.035);
    const chargeGateOk = !wCfg.onlyFireWhenCharging || this.isPhantomCharging;
    const ammoOk = !this.isReloadingMag && (this.magCapacity <= 0 || this.magAmmo > 0);
    const canFireNow = !this.isOverheated && hasAimLock && chargeGateOk && ammoOk;

    const turrets = (this.config.turrets && this.config.turrets.length > 0)
      ? this.config.turrets
      : [{ length: 48, width: 20, angleOffset: 0, xOffset: 0, yOffset: 0, shootsBullet: true }];

    const isAlternating = this.hasAlternatingTurrets;

    if (isAlternating) {
      if (!Array.isArray(this.turretStates) || this.turretStates.length !== turrets.length) {
        this.turretStates = turrets.map((t) => ({
          worldAngle: this.angle + (t.angleOffset || 0),
          fireTimer: -(t.initialFireDelay || 0),
          shouldFire: false
        }));
      }

      if (!this._alternatingPhaseInit) {
        this._alternatingPhaseInit = true;
        for (let tIdx = 0; tIdx < turrets.length; tIdx++) {
          const turret = turrets[tIdx];
          if (!turret || turret.isAutoTurret || turret.shootsBullet === false) continue;
          const tRate = Math.max(minRate, (turret.fireRateSec ?? baseFireRate) / fireRateMult);
          this.turretStates[tIdx].fireTimer = (1 - (turret.fireDelay || 0)) * tRate;
        }
      }

      let allReady = true;
      for (let tIdx = 0; tIdx < turrets.length; tIdx++) {
        const turret = turrets[tIdx];
        if (!turret || turret.isAutoTurret || turret.shootsBullet === false) continue;
        const state = this.turretStates[tIdx];
        const tRate = Math.max(minRate, (turret.fireRateSec ?? baseFireRate) / fireRateMult);
        state.fireTimer += dt;
        if (!canFireNow && state.fireTimer > tRate) {
          state.fireTimer = tRate;
        }
        if (state.fireTimer < tRate) {
          allReady = false;
        }
      }

      if (!canFireNow) {
        this._wasAlternatingFiring = false;
        return;
      }

      if (!this._wasAlternatingFiring && allReady) {
        for (let tIdx = 0; tIdx < turrets.length; tIdx++) {
          const turret = turrets[tIdx];
          if (!turret || turret.isAutoTurret || turret.shootsBullet === false) continue;
          const tRate = Math.max(minRate, (turret.fireRateSec ?? baseFireRate) / fireRateMult);
          this.turretStates[tIdx].fireTimer = (1 - (turret.fireDelay || 0)) * tRate;
        }
      }
      this._wasAlternatingFiring = true;

      let firedAny = false;
      for (let tIdx = 0; tIdx < turrets.length; tIdx++) {
        const turret = turrets[tIdx];
        if (!turret || turret.isAutoTurret || turret.shootsBullet === false) continue;
        const state = this.turretStates[tIdx];
        const tRate = Math.max(minRate, (turret.fireRateSec ?? baseFireRate) / fireRateMult);
        if (state.fireTimer < tRate) continue;

        state.fireTimer -= tRate;
        firedAny = true;
        this.fireTurretSlot(tIdx, turret, turrets, wCfg, fireRateMult, enemyBullets);
      }

      if (firedAny) {
        this.timeSinceShot = 0;
        this.triggerFireReveal();
        if (this.magCapacity > 0) {
          this.magAmmo = Math.max(0, this.magAmmo - 1);
          if (this.magAmmo <= 0) {
            this.isReloadingMag = true;
            this.magReloadTimer = this.magReloadDuration;
            if (Math.random() < 0.45) {
              EnemyCommunicationSystem.tryBroadcast(this, 'SQUAD_RELOAD', false, 1.8);
            }
          }
        }
        if (wCfg.thermal) {
          const maxHeat = wCfg.thermal.maxHeat ?? 100;
          this.weaponHeat = Math.min(maxHeat, this.weaponHeat + (wCfg.thermal.heatPerShot ?? 6.5));
          if (this.weaponHeat >= maxHeat) {
            this.isOverheated = true;
            this.chatTimer = 0;
            EnemyCommunicationSystem.tryBroadcast(this, 'OVERHEATED', true, 2.6);
          }
        }
      }
      return;
    }

    this.fireTimer += dt;
    if (this.fireTimer < fireRateSec) return;

    if (!canFireNow) {
      this.fireTimer = fireRateSec;
      return;
    }

    this.fireTimer = wCfg.asyncJitter
      ? -((Math.random() * 2 - 1) * (fireRateSec * wCfg.asyncJitter))
      : 0;
    this.timeSinceShot = 0;
    this.triggerFireReveal();

    for (let tIdx = 0; tIdx < turrets.length; tIdx++) {
      const turret = turrets[tIdx];
      if (!turret || turret.shootsBullet === false || turret.isAutoTurret) continue;
      this.fireTurretSlot(tIdx, turret, turrets, wCfg, fireRateMult, enemyBullets);
    }

    if (this.magCapacity > 0) {
      this.magAmmo = Math.max(0, this.magAmmo - 1);
      if (this.magAmmo <= 0) {
        this.isReloadingMag = true;
        this.magReloadTimer = this.magReloadDuration;
        if (Math.random() < 0.45) {
          EnemyCommunicationSystem.tryBroadcast(this, 'SQUAD_RELOAD', false, 1.8);
        }
      }
    }

    if (wCfg.thermal) {
      const maxHeat = wCfg.thermal.maxHeat ?? 100;
      this.weaponHeat = Math.min(maxHeat, this.weaponHeat + (wCfg.thermal.heatPerShot ?? 6.5));
      if (this.weaponHeat >= maxHeat) {
        this.isOverheated = true;
        this.chatTimer = 0;
        EnemyCommunicationSystem.tryBroadcast(this, 'OVERHEATED', true, 2.6);
      }
    }
  }

  takeDamage(amount) {
    if (this.dead || (this.spawnIFrameTimer || 0) > 0) return;
    const resistance = this.config?.damageResistance ?? 0;
    const finalAmount = Math.max(0, amount * (1 - resistance));
    this.hp -= finalAmount;
    this.timeSinceLastDamage = 0;
    if (amount > 0 && this.flashCooldown <= 0) {
      this.flashElapsed = 0;
      this.flashTimer = 0.09;
      this.flashCooldown = 0.28;
    }
    this.addMorale(-0.5);
    if (this.hp <= 0) {
      this.kill();
    }
  }

  draw(canvasMgr, showOverlays = true) {
    const isBurning = Boolean(this.isDying && this.isBurningDeath);
    const deathAlpha = this.isDying
      ? (isBurning
          ? Math.max(0, Math.min(1.0, ((this.deathDuration || 10.0) - (this.deathTimer || 0)) / 1.8))
          : Math.max(0, 1.0 - (this.deathTimer / this.deathDuration)))
      : 1.0;
    const cloakAlpha = (this.cloakAlpha !== undefined) ? this.cloakAlpha : 1.0;
    const iframeAlpha = (this.spawnIFrameTimer > 0 && !this.isDying)
      ? (0.42 + 0.58 * (0.5 + 0.5 * Math.cos(this.spawnIFrameTimer * 32)))
      : 1.0;
    const unitAlpha = Math.max(0, Math.min(1.0, deathAlpha * cloakAlpha * iframeAlpha));

    if (unitAlpha <= 0.002) {
      return;
    }

    const burnCharRatio = isBurning ? Math.min(0.68, ((this.deathTimer || 0) / 1.45) * 0.68) : 0;
    const flashRatio = (!this.isDying && this.flashTimer > 0) ? Math.min(1, this.flashTimer / 0.09) : 0;
    const bodyFlashTint = flashRatio * 0.22;
    const detailFlashTint = flashRatio * 0.14;

    const useOffscreen = unitAlpha < 0.995 && typeof canvasMgr.beginOffscreenLayer === 'function';
    if (useOffscreen) {
      const halfExtent = Math.max(90, this.radius * 3.8);
      canvasMgr.beginOffscreenLayer(this.x, this.y, halfExtent, 2);
    } else {
      canvasMgr.ctx.save();
      canvasMgr.ctx.globalAlpha = unitAlpha;
    }

    const sizeScale = this.radius / (CONFIG.PLAYER.baseRadius || 25);

    if (this.config.orbitShield) {
      const shieldCfg = detailFlashTint > 0.005
        ? {
            ...this.config.orbitShield,
            ringColor: tintHexColor(this.config.orbitShield.ringColor || '#343444', detailFlashTint),
            ringStroke: tintHexColor(this.config.orbitShield.ringStroke || '#20202c', detailFlashTint * 0.8)
          }
        : this.config.orbitShield;
      canvasMgr.drawOrbitShieldRing(this.x, this.y, this.radius, shieldCfg);
    }

    if (this.config.outerArmor) {
      const armorLayers = Array.isArray(this.config.outerArmor)
        ? this.config.outerArmor
        : [this.config.outerArmor];
      const isMultiLayer = Array.isArray(this.config.outerArmor);
      for (let i = 0; i < armorLayers.length; i++) {
        const layer = armorLayers[i];
        if (!layer) continue;
        const armorFill = burnCharRatio > 0.005
          ? blendHexColors(layer.color, '#252120', burnCharRatio)
          : (detailFlashTint > 0.005 ? tintHexColor(layer.color, detailFlashTint) : layer.color);
        const armorStroke = burnCharRatio > 0.005
          ? blendHexColors(layer.stroke, '#161313', burnCharRatio)
          : (detailFlashTint > 0.005 ? tintHexColor(layer.stroke, detailFlashTint * 0.85) : layer.stroke);
        const layerAngle = isMultiLayer
          ? (layer.initialAngle || 0) + (this.outerArmorTime || 0) * (layer.spinSpeed || 0)
          : this.outerArmorAngle;
        canvasMgr.drawPolygon(
          this.x, this.y,
          this.radius * layer.radiusMultiplier,
          layer.sides,
          layerAngle,
          armorFill,
          armorStroke,
          3
        );
      }
    }

    let barrelFill = detailFlashTint > 0.005 ? tintHexColor('#999999', detailFlashTint) : '#999999';
    let barrelStroke = detailFlashTint > 0.005 ? tintHexColor('#727272', detailFlashTint * 0.85) : '#727272';
    const thermalCfg = this.config.weapon && this.config.weapon.thermal;
    if (thermalCfg && !isBurning) {
      const heatRatio = Math.max(0, Math.min(1.0, this.weaponHeat / (thermalCfg.maxHeat || 100)));
      if (this.isOverheated) {
        const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.015);
        barrelFill = pulse > 0.5 ? '#ef4444' : '#d9534f';
        barrelStroke = '#991b1b';
      } else if (heatRatio > 0.45) {
        const t = (heatRatio - 0.45) / 0.55;
        const r = Math.round(153 + (232 - 153) * t);
        const g = Math.round(153 + (90 - 153) * t);
        const b = Math.round(153 + (54 - 153) * t);
        barrelFill = `rgb(${r}, ${g}, ${b})`;
        barrelStroke = `rgb(${Math.round(r * 0.7)}, ${Math.round(g * 0.65)}, ${Math.round(b * 0.65)})`;
      }
    }
    if (burnCharRatio > 0.005) {
      barrelFill = blendHexColors('#999999', '#2b2625', burnCharRatio);
      barrelStroke = blendHexColors('#727272', '#171414', burnCharRatio);
    }

    const bodyFill = burnCharRatio > 0.005
      ? blendHexColors(this.color, '#2b2422', burnCharRatio)
      : (bodyFlashTint > 0.005 ? tintHexColor(this.color, bodyFlashTint) : this.color);
    const bodyStroke = burnCharRatio > 0.005
      ? blendHexColors(this.stroke, '#181414', burnCharRatio)
      : (bodyFlashTint > 0.005 ? tintHexColor(this.stroke, bodyFlashTint * 0.85) : this.stroke);

    if (this.config.enemyClass === 'Infantry') {
      const recoilPx = (this.barrelRecoilOffsets[0] || 0) * sizeScale;
      const gunFill = detailFlashTint > 0.005 ? tintHexColor('#1f232a', detailFlashTint) : '#1f232a';
      const gunStroke = detailFlashTint > 0.005 ? tintHexColor('#0f1116', detailFlashTint * 0.85) : '#0f1116';
      const handStroke = bodyFlashTint > 0.005 ? tintHexColor('#2a090e', bodyFlashTint * 0.85) : '#2a090e';
      drawInfantryUnit(canvasMgr.ctx, this.x, this.y, this.radius, this.angle, bodyFill, bodyStroke, {
        recoilPx,
        isReloading: this.isReloadingMag,
        gunFill,
        gunStroke,
        handStroke,
        footFill: bodyFill,
        footStroke: bodyStroke,
        footState: this._infantryFootState || null
      });
    } else {
    const renderParts = getTankRenderParts(this.config, this.config.turrets);

    for (let pIdx = 0; pIdx < renderParts.length; pIdx++) {
      const part = renderParts[pIdx];
      if (part.type === 'body') {
        const bodyDrawAngle = (this.visualSpinSpeed ? this.visualAngle : this.angle) + (this.config.bodyAngleOffset || 0);
        canvasMgr.drawPolygon(
          this.x,
          this.y,
          this.radius,
          this.sides,
          bodyDrawAngle,
          bodyFill,
          bodyStroke,
          3,
          0,
          this.config.bodyShape || null,
          this.config.bodyStretchX || 1,
          this.config.bodyStretchY || 1
        );
        if (this.config.bodyEmblem) {
          canvasMgr.drawBodyEmblem(
            this.x,
            this.y,
            this.radius,
            bodyDrawAngle,
            detailFlashTint > 0.005
              ? {
                  ...this.config.bodyEmblem,
                  color: tintHexColor(this.config.bodyEmblem.color || '#ffffff', detailFlashTint),
                  stroke: tintHexColor(this.config.bodyEmblem.stroke || '#727272', detailFlashTint * 0.85)
                }
              : this.config.bodyEmblem,
            3
          );
        }
        continue;
      }

      const idx = part.index;
      const turret = part.turret;
      const recoil = (this.barrelRecoilOffsets[idx] || 0) + (this.isReloadingMag ? 6 : 0);
      const barrelWidth = turret.width * sizeScale;
      const frontWidth = (turret.frontWidth || turret.width) * sizeScale;

      if (turret.isAutoTurret) {
        const mountAngle = this.angle + (turret.angleOffset || 0);
        const xOff = (turret.xOffset || 0) * sizeScale;
        const yOff = (turret.yOffset || 0) * sizeScale;
        const mx = this.x + Math.cos(mountAngle) * xOff - Math.sin(mountAngle) * yOff;
        const my = this.y + Math.sin(mountAngle) * xOff + Math.cos(mountAngle) * yOff;
        const tState = this.turretStates && this.turretStates[idx];
        const aimAngle = (tState && tState.worldAngle !== undefined && tState.worldAngle !== null)
          ? tState.worldAngle
          : mountAngle;
        const mountR = (turret.mountRadius || 4) * sizeScale;
        const barrelXOff = (turret.barrelXOffset || 0) * sizeScale;
        const hasBarrelXOff = (turret.barrelXOffset || 0) > 0;
        const barrelLen = hasBarrelXOff
          ? Math.max(4, turret.length * sizeScale)
          : Math.max(4, (turret.length - recoil) * sizeScale);
        const drawBarrelXOff = hasBarrelXOff ? Math.max(0, barrelXOff - recoil * sizeScale) : 0;
        const barrelYOff = (turret.barrelYOffset || 0) * sizeScale;

        const aFill = turret.fillColor
          ? (detailFlashTint > 0.005 ? tintHexColor(turret.fillColor, detailFlashTint) : turret.fillColor)
          : barrelFill;
        const aStroke = turret.strokeColor
          ? (detailFlashTint > 0.005 ? tintHexColor(turret.strokeColor, detailFlashTint * 0.85) : turret.strokeColor)
          : barrelStroke;

        canvasMgr.drawTurretBarrel(
          mx, my,
          barrelWidth, barrelLen,
          aimAngle,
          drawBarrelXOff, barrelYOff,
          frontWidth,
          aFill,
          aStroke,
          3.5
        );
        if (!turret.hideMount) {
          canvasMgr.drawPolygon(mx, my, mountR, 0, 0, aFill, aStroke, 3);
        }
      } else {
        const hasXOffset = (turret.xOffset || 0) > 0;
        const barrelLen = hasXOffset
          ? Math.max(4, turret.length * sizeScale)
          : Math.max(6, (turret.length - recoil) * sizeScale);
        const xOff = (hasXOffset ? Math.max(0, (turret.xOffset || 0) - recoil) : (turret.xOffset || 0)) * sizeScale;
        const yOff = (turret.yOffset || 0) * sizeScale;

        const baseTFill = turret.fillColor || '#999999';
        const baseTStroke = turret.strokeColor || '#727272';
        const tFill = turret.fillColor
          ? (detailFlashTint > 0.005 ? tintHexColor(baseTFill, detailFlashTint) : baseTFill)
          : barrelFill;
        const tStroke = turret.strokeColor
          ? (detailFlashTint > 0.005 ? tintHexColor(baseTStroke, detailFlashTint * 0.85) : baseTStroke)
          : barrelStroke;

        canvasMgr.drawTurretBarrel(
          this.x, this.y,
          barrelWidth, barrelLen,
          this.angle + (turret.angleOffset || 0),
          xOff,
          yOff,
          frontWidth,
          tFill,
          tStroke,
          3.5
        );
      }
    }
    }

    if (this.config.orbitShield) {
      const shieldNodes = getOrbitShieldNodes(this.config, this.x, this.y, this.radius, this.outerArmorTime || 0);
      const drawNodes = detailFlashTint > 0.005
        ? shieldNodes.map(n => ({
            ...n,
            color: tintHexColor(n.color || '#5c5c64', detailFlashTint),
            stroke: tintHexColor(n.stroke || '#343444', detailFlashTint * 0.85)
          }))
        : shieldNodes;
      canvasMgr.drawOrbitShieldNodes(drawNodes, 3.2);

      const sTurret = this.config.orbitShield.turret;
      if (sTurret) {
        const mountR = (sTurret.mountRadius || 5.5) * sizeScale;
        const sBaseLen = (sTurret.length || 12) * sizeScale;
        const sWidth = (sTurret.width || 5.5) * sizeScale;
        const sFront = (sTurret.frontWidth || sTurret.width || 5.5) * sizeScale;
        const sBaseFill = sTurret.fillColor || '#999999';
        const sBaseStroke = sTurret.strokeColor || '#727272';
        const sFill = detailFlashTint > 0.005 ? tintHexColor(sBaseFill, detailFlashTint) : sBaseFill;
        const sStroke = detailFlashTint > 0.005 ? tintHexColor(sBaseStroke, detailFlashTint * 0.85) : sBaseStroke;

        for (let i = 0; i < drawNodes.length; i++) {
          const node = drawNodes[i];
          const sState = this.shieldTurretStates && this.shieldTurretStates[i];
          const aimAngle = (sState && sState.worldAngle !== undefined && sState.worldAngle !== null)
            ? sState.worldAngle
            : node.orbitAngle;
          const sRecoil = (sState ? (sState.recoilOffset || 0) : 0) * sizeScale;
          const sLen = Math.max(4, sBaseLen - sRecoil);

          canvasMgr.drawTurretBarrel(
            node.x, node.y,
            sWidth, sLen,
            aimAngle,
            0, 0,
            sFront,
            sFill, sStroke,
            3.0
          );
          canvasMgr.drawPolygon(node.x, node.y, mountR, 0, 0, sFill, sStroke, 2.8);
        }
      }
    }

    if (useOffscreen) {
      canvasMgr.endOffscreenLayer(unitAlpha);
    } else {
      canvasMgr.ctx.restore();
    }

    if (isBurning) {
      drawEnemyBurningEffect(
        canvasMgr.ctx,
        this.x,
        this.y,
        this.radius,
        this.deathTimer,
        this.deathDuration,
        this.burnSeed || 0,
        unitAlpha
      );
    }

    if (showOverlays) {
      this.drawOverlays(canvasMgr.ctx);
    }
  }

  drawOverlays(ctx) {
    const cloakAlpha = (this.cloakAlpha !== undefined) ? this.cloakAlpha : 1.0;
    if (this.isDying || cloakAlpha <= 0.002) return;

    if ((this.dashTimer || 0) > 0) {
      const dur = Math.max(0.05, this.dashDuration || 0.34);
      const dashProgress = Math.max(0, Math.min(1, this.dashTimer / dur));
      const ringRadius = this.radius * (1.35 + (1.0 - dashProgress) * 0.65);
      ctx.save();
      ctx.globalAlpha = dashProgress * 0.78 * cloakAlpha;
      ctx.strokeStyle = this.color || '#843d3d';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, ringRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (this.isReloadingMag && this.magReloadDuration > 0) {
      this.drawReloadBar(ctx, cloakAlpha);
    }

    if (this.hp < this.maxHp) {
      this.drawHealthBar(ctx, cloakAlpha);
    }

    if (!this.isBoss && this.chatText && this.chatTimer > 0) {
      this.drawSpeechBubble(ctx, cloakAlpha);
    }
  }

  drawReloadBar(ctx, alphaScale = 1.0) {
    const width = this.radius * 2.0;
    const height = 3.5;
    const x = this.x - width / 2;
    const y = this.y + this.radius + 7;
    const progress = 1.0 - Math.max(0, Math.min(1.0, this.magReloadTimer / this.magReloadDuration));

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1.0, alphaScale * 0.9));
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(x, y, width * progress, height);
    ctx.restore();
  }

  drawSpeechBubble(ctx, alphaScale = 1.0) {
    if (!this.chatText || this.chatTimer <= 0) return;

    const totalDuration = this.chatDuration || 2.2;
    const remaining = this.chatTimer;
    const elapsed = totalDuration - remaining;
    const fadeInDuration = 0.22;
    const fadeOutDuration = 0.45;

    let alpha = 1.0;
    let scale = 1.0;
    let yOffset = 0;

    if (elapsed < fadeInDuration) {
      const p = Math.max(0, Math.min(1.0, elapsed / fadeInDuration));
      alpha = p;
      scale = 0.55 + 0.45 * (1 - Math.pow(1 - p, 3)) + 0.10 * Math.sin(p * Math.PI);
      yOffset = (1 - p) * 10;
    } else if (remaining < fadeOutDuration) {
      const p = Math.max(0, remaining / fadeOutDuration);
      alpha = p;
      scale = 0.94 + 0.06 * p;
      yOffset = (1 - p) * -10;
    }

    if (alpha <= 0.005 || scale <= 0.005) return;

    ctx.save();

    const bubbleX = this.x;
    let jitterX = 0;
    let jitterY = 0;
    if (this.moraleState === 'TERRIFIED' || this.isRetreating || this.isLastStand) {
      const now = performance.now();
      jitterX = Math.sin(now * 0.045) * 1.8;
      jitterY = Math.cos(now * 0.035) * 1.0;
    }
    const bubbleY = this.y - this.radius - 36 + yOffset;

    ctx.translate(bubbleX + jitterX, bubbleY + jitterY);
    ctx.scale(scale, scale);

    const unitDeathAlpha = this.isDying ? Math.max(0, 1.0 - (this.deathTimer / this.deathDuration)) : 1.0;
    ctx.globalAlpha = Math.max(0, Math.min(1.0, alpha * unitDeathAlpha * alphaScale));

    ctx.font = "bold 16px 'Exo 2', sans-serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const textWidth = ctx.measureText(this.chatText).width;
    const bubbleWidth = Math.max(100, textWidth + 40);
    const bubbleHeight = 32;
    const r = 10;

    const halfW = bubbleWidth / 2;
    const halfH = bubbleHeight / 2;

    ctx.beginPath();
    ctx.moveTo(-halfW + r, -halfH);
    ctx.lineTo(halfW - r, -halfH);
    ctx.arcTo(halfW, -halfH, halfW, -halfH + r, r);
    ctx.lineTo(halfW, halfH - r);
    ctx.arcTo(halfW, halfH, halfW - r, halfH, r);
    ctx.lineTo(7, halfH);
    ctx.lineTo(0, halfH + 9);
    ctx.lineTo(-7, halfH);
    ctx.lineTo(-halfW + r, halfH);
    ctx.arcTo(-halfW, halfH, -halfW, halfH - r, r);
    ctx.lineTo(-halfW, -halfH + r);
    ctx.arcTo(-halfW, -halfH, -halfW + r, -halfH, r);
    ctx.closePath();

    ctx.shadowColor = (this.moraleState === 'HIGH') ? 'rgba(34, 197, 94, 0.38)'
                    : (this.moraleState === 'TERRIFIED') ? 'rgba(239, 68, 68, 0.38)'
                    : (this.moraleState === 'LOW') ? 'rgba(245, 158, 11, 0.32)'
                    : 'rgba(0, 0, 0, 0.38)';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = -2;
    ctx.shadowOffsetY = 3;

    let bubbleBg = 'rgba(20, 22, 28, 0.94)';
    let bubbleStroke = this.stroke || '#f14e54';
    let bubblePip = this.color || '#f14e54';

    if (this.moraleState === 'HIGH') {
      bubbleBg = 'rgba(16, 28, 20, 0.96)';
      bubbleStroke = '#22c55e';
      bubblePip = '#eab308';
    } else if (this.moraleState === 'LOW') {
      bubbleBg = 'rgba(28, 24, 18, 0.96)';
      bubbleStroke = '#f59e0b';
      bubblePip = '#f59e0b';
    } else if (this.moraleState === 'TERRIFIED') {
      bubbleBg = 'rgba(34, 14, 18, 0.96)';
      bubbleStroke = '#ef4444';
      bubblePip = '#ef4444';
    }

    ctx.fillStyle = bubbleBg;
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;

    ctx.lineWidth = 2.6;
    ctx.strokeStyle = bubbleStroke;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-halfW + 15, 0, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = bubblePip;
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.fillText(this.chatText, 7, 0.5);

    ctx.restore();
  }

  drawHealthBar(ctx, alphaScale = 1.0) {
    const width = this.radius * 2.2;
    const height = 5;
    const x = this.x - width / 2;
    const y = this.y - this.radius - 12;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1.0, alphaScale));
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(x, y, width, height);

    const ratio = Math.max(0, this.hp / this.maxHp);
    ctx.fillStyle = '#f14e54';
    ctx.fillRect(x, y, width * ratio, height);
    ctx.restore();
  }
}
