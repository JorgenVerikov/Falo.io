import { CONFIG, ENEMY_UPGRADE_CONFIG } from '../core/config.js';
import { WEAPON_TYPE, fillOrbitShieldNodes } from '../config/weapons.config.js';
import { Projectile, extractBulletOptions } from './weapons.js';
import { getShapeManeuverVector, solveBallisticIntercept } from './enemyMath.js';
import { tintHexColor } from './shapes.js';

let nextBossDroneId = 1;
const _candidatesScratch = [];
const _targetCandsScratch = [];
const _shieldNodesScratch = [];
const _interceptScratch = { x: 0, y: 0 };

const SMASHER_CLASS_KEYS = new Set([
  'smasher',
  'megasmasher',
  'landmine',
  'autosmasher',
  'spike',
  'bonker',
  'banger',
  'smasherdrifter',
  'accelerator',
  'oversmasher',
  'pion',
  'revolutioner'
]);

export const BOSS_SMASHER_IGNORE_PENALTY = 25000;

export function isSmasherClassUnit(unit) {
  if (!unit) return false;
  const chassisKey = unit.activeChassis || unit.chassisKey || unit.ch || null;
  if (!chassisKey) return false;
  if (SMASHER_CLASS_KEYS.has(chassisKey)) return true;
  const cfg = CONFIG.CHASSIS && CONFIG.CHASSIS[chassisKey];
  if (!cfg) return false;
  const rules = cfg.statRules;
  return Boolean(rules && rules.maxStatLevel >= 10 && (cfg.hasDashAbility || (rules.blockBulletStats && !cfg.isDroneClass)));
}

/**
 * Adaptive target selection for dynamic pursuer bosses (Beta, Fallen Booster).
 * Evaluates all living non-downed enemies around the boss, tracks hold/variety timers,
 * and switches targets opportunistically or during flank repositions.
 */
export function selectBossAdaptiveTarget(unit, dt, playerArg, allies = []) {
  const cands = _targetCandsScratch;
  cands.length = 0;

  const addCandidate = (cand) => {
    if (!cand || cand.dead || cand.destroyed || cand.isDying || cand.isDowned) return;
    if (cands.indexOf(cand) !== -1) return;
    cands.push(cand);
  };

  addCandidate(playerArg);
  if (Array.isArray(allies)) {
    for (let i = 0; i < allies.length; i++) {
      addCandidate(allies[i]);
    }
  }

  if (cands.length === 0) {
    unit.bossActiveTarget = playerArg || null;
    return playerArg;
  }

  if (cands.length === 1) {
    const onlyTarget = cands[0];
    if (unit.bossActiveTarget && unit.bossActiveTarget !== onlyTarget) {
      unit.bossPrevTarget = unit.bossActiveTarget;
      unit.bossTargetJustSwitched = true;
      unit.bossTargetDuration = 0;
    }
    unit.bossActiveTarget = onlyTarget;
    unit.bossWantTargetSwitch = false;
    return onlyTarget;
  }

  unit.bossTargetDuration = (unit.bossTargetDuration || 0) + dt;
  unit.bossTargetHoldTimer = Math.max(0, (unit.bossTargetHoldTimer || 0) - dt);

  const curTarget = unit.bossActiveTarget;
  let curValid = false;
  let curDist = Infinity;
  let curCloaked = false;
  let curIsSmasher = false;
  let hasNonSmasher = false;
  let minOtherVisibleDist = Infinity;

  for (let i = 0; i < cands.length; i++) {
    const cand = cands[i];
    if (!isSmasherClassUnit(cand)) {
      hasNonSmasher = true;
    }
  }

  for (let i = 0; i < cands.length; i++) {
    const cand = cands[i];
    const d = Math.hypot(cand.x - unit.x, cand.y - unit.y);
    const isCloaked = (cand.cloakAlpha !== undefined && cand.cloakAlpha < 0.25)
      && d > (unit.radius + (cand.radius || 25) + 32);
    const isSmasher = isSmasherClassUnit(cand);

    if (!isCloaked && cand !== curTarget && (!hasNonSmasher || !isSmasher)) {
      if (d < minOtherVisibleDist) minOtherVisibleDist = d;
    }

    if (cand === curTarget) {
      curValid = true;
      curDist = d;
      curCloaked = isCloaked;
      curIsSmasher = isSmasher;
    }
  }

  const wantSwitch = Boolean(unit.bossWantTargetSwitch);
  unit.bossWantTargetSwitch = false;

  const timerExpired = unit.bossTargetHoldTimer <= 0;
  const cloakedWithVisibleOther = curCloaked && Number.isFinite(minOtherVisibleDist);
  const smasherWithNonSmasherOther = curIsSmasher && hasNonSmasher;
  const ambushedByCloser = curValid && Number.isFinite(minOtherVisibleDist) && (minOtherVisibleDist < curDist * 0.58 - 70);
  const currentFled = curValid && curDist > 760 && Number.isFinite(minOtherVisibleDist) && (minOtherVisibleDist < curDist * 0.72);

  if (curValid && !wantSwitch && !timerExpired && !cloakedWithVisibleOther && !smasherWithNonSmasherOther && !ambushedByCloser && !currentFled) {
    return curTarget;
  }

  const varietyBiasActive = (wantSwitch || timerExpired)
    && Number.isFinite(minOtherVisibleDist)
    && (minOtherVisibleDist < Math.max(920, curDist * 1.45));

  let bestTarget = cands[0];
  let bestScore = Infinity;
  const cosU = Math.cos(unit.angle || 0);
  const sinU = Math.sin(unit.angle || 0);

  for (let i = 0; i < cands.length; i++) {
    const cand = cands[i];
    const dx = cand.x - unit.x;
    const dy = cand.y - unit.y;
    const d = Math.hypot(dx, dy) || 1;
    const isCloaked = (cand.cloakAlpha !== undefined && cand.cloakAlpha < 0.25)
      && d > (unit.radius + (cand.radius || 25) + 32);

    let score = d;
    if (isCloaked) {
      score += 1200;
    }
    if (isSmasherClassUnit(cand)) {
      score += BOSS_SMASHER_IGNORE_PENALTY;
    }

    const maxHp = cand.maxHp || 50;
    const hpRatio = Math.max(0, Math.min(1, (cand.hp ?? maxHp) / maxHp));
    score -= (1 - hpRatio) * 140;

    // Slight preference for enemies ahead/flanking rather than dead behind
    const align = (dx / d) * cosU + (dy / d) * sinU;
    score -= align * 95;

    if (varietyBiasActive && cand === curTarget) {
      score += 260 + Math.min(240, (unit.bossTargetDuration || 0) * 55);
    } else if (cands.length >= 3 && cand === unit.bossPrevTarget && varietyBiasActive) {
      score += 85;
    }

    if (score < bestScore) {
      bestScore = score;
      bestTarget = cand;
    }
  }

  if (bestTarget !== curTarget) {
    unit.bossPrevTarget = curTarget || null;
    unit.bossActiveTarget = bestTarget;
    unit.bossTargetDuration = 0;
    unit.bossTargetHoldTimer = 1.6 + Math.random() * 1.2;
    unit.bossTargetJustSwitched = true;
  } else if (timerExpired) {
    unit.bossTargetHoldTimer = 1.1 + Math.random() * 0.7;
  }

  return bestTarget;
}

/**
 * Controlled Pink Drone spawned by the Guardian of the Pentagons.
 * Matches standard enemy Drone size while orbiting its parent boss or chasing nearby threats.
 */
export class BossDrone {
  constructor(x, y, vx, vy, owner, spawnerCfg = {}) {
    this.unitId = nextBossDroneId++;
    this.owner = owner;
    this.ownerId = owner ? owner.unitId : 0;
    this.isBossMinion = true;
    this.isBossDrone = true;
    this.archetypeKey = spawnerCfg.droneKey || (owner?.archetypeKey ? `${owner.archetypeKey}_drone` : 'boss_drone');
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.angle = Math.atan2(vy, vx);

    const baseStatRadius = (CONFIG.PLAYER && CONFIG.PLAYER.baseRadius) ? CONFIG.PLAYER.baseRadius : 25;
    const radiusMult = spawnerCfg.droneRadiusMultiplier ?? 0.7;
    this.baseRadius = baseStatRadius * radiusMult;
    this.radius = this.baseRadius;

    this.maxHp = spawnerCfg.droneHp ?? 25;
    this.hp = this.maxHp;
    this.damage = spawnerCfg.droneDamage ?? 4.5;
    this.xp = spawnerCfg.droneXp ?? 0;

    const pAccel = (CONFIG.PLAYER && CONFIG.PLAYER.acceleration) ? CONFIG.PLAYER.acceleration : 500;
    const speedMult = spawnerCfg.droneSpeedMultiplier ?? 1.5;
    this.accel = Math.round(pAccel * speedMult);
    this.drag = spawnerCfg.droneDrag ?? 3.5;

    this.sides = spawnerCfg.droneSides ?? 3;
    this.bodyAngleOffset = spawnerCfg.droneAngleOffset ?? (this.sides === 4 ? Math.PI / 4 : 0);
    this.color = spawnerCfg.droneColor || spawnerCfg.color || '#f177dd';
    this.stroke = spawnerCfg.droneStroke || spawnerCfg.stroke || '#b459a5';
    this.config = {
      name: spawnerCfg.droneName || (owner?.config?.name ? `${owner.config.name} Drone` : 'Boss Drone'),
      weight: 1.1,
      noGlossaryRecord: true,
      neverRetreat: true
    };

    this.lifetime = spawnerCfg.droneLifetime ?? 10.0;
    this.age = 0;
    this.ejectTimer = 0.22;
    this.aggroRange = spawnerCfg.droneAggroRange ?? 950;
    this.orbitRadius = (spawnerCfg.droneOrbitRadius ?? 155) + (Math.random() - 0.5) * 45;
    this.orbitDir = Math.random() < 0.5 ? 1 : -1;
    this.orbitSeed = Math.random() * Math.PI * 2;

    this.dead = false;
    this.isDying = false;
    this.deathTimer = 0;
    this.deathDuration = 0.22;
    this.destroyed = false;
    this.cloakAlpha = 1.0;
    this.flashTimer = 0;
    this.flashElapsed = 0;
    this.flashCooldown = 0;
  }

  takeDamage(amount) {
    if (this.dead) return;
    this.hp -= amount;
    if (amount > 0 && this.flashCooldown <= 0) {
      this.flashElapsed = 0;
      this.flashTimer = 0.09;
      this.flashCooldown = 0.28;
    }
    if (this.hp <= 0) {
      this.kill();
    }
  }

  kill() {
    if (this.dead) return;
    this.dead = true;
    this.isDying = true;
    this.deathTimer = 0;
  }

  despawn() {
    if (this.dead || this.destroyed) return;
    this.dead = true;
    this.destroyed = true;
  }

  update(dt, playerArg, _enemyBullets, _playerMoveSpeedStat = 0, allEnemies = [], _playerProjectiles = [], _remaining = null, shapes = [], allies = []) {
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
      this.radius = this.baseRadius * (1.0 + progress * 0.28);
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.vx *= 0.9;
      this.vy *= 0.9;
      if (this.deathTimer >= this.deathDuration) {
        this.destroyed = true;
      }
      return;
    }

    if (!this.owner || this.owner.dead || this.owner.destroyed) {
      this.kill();
      return;
    }

    this.age += dt;
    if (this.age >= this.lifetime) {
      this.kill();
      return;
    }

    if (this.ejectTimer > 0) {
      this.ejectTimer = Math.max(0, this.ejectTimer - dt);
    }

    // Find closest standing target (player or non-downed ally) within aggro range
    let target = null;
    let bestScore = Infinity;
    const maxAggro = this.aggroRange;

    const considerTarget = (cand) => {
      if (!cand || cand.dead || cand.destroyed || cand.isDying || cand.isDowned) return;
      const d = Math.hypot(cand.x - this.x, cand.y - this.y);
      const dOwner = Math.hypot(cand.x - this.owner.x, cand.y - this.owner.y);
      if (d > maxAggro && dOwner > maxAggro) return;
      const isCloaked = (cand.cloakAlpha !== undefined && cand.cloakAlpha < 0.25) && d > (this.radius + (cand.radius || 25) + 32);
      if (isCloaked) return;
      const score = d + (isSmasherClassUnit(cand) ? BOSS_SMASHER_IGNORE_PENALTY : 0);
      if (score < bestScore) {
        bestScore = score;
        target = cand;
      }
    };

    considerTarget(playerArg);
    if (allies && allies.length > 0) {
      for (let i = 0; i < allies.length; i++) {
        considerTarget(allies[i]);
      }
    }

    let goalDirX = Math.cos(this.angle);
    let goalDirY = Math.sin(this.angle);

    if (this.ejectTimer <= 0) {
      if (target) {
        const tx = target.x + (target.vx || 0) * 0.14;
        const ty = target.y + (target.vy || 0) * 0.14;
        const dx = tx - this.x;
        const dy = ty - this.y;
        const d = Math.hypot(dx, dy) || 1;
        goalDirX = dx / d;
        goalDirY = dy / d;
      } else {
        // Idle state: circle cleanly around the Guardian
        const ox = this.x - this.owner.x;
        const oy = this.y - this.owner.y;
        const oDist = Math.hypot(ox, oy) || 1;
        const radialErr = Math.max(-1, Math.min(1, (this.orbitRadius - oDist) / 90));
        const rx = ox / oDist;
        const ry = oy / oDist;
        const tx = -ry * this.orbitDir;
        const ty = rx * this.orbitDir;
        goalDirX = tx + rx * radialErr * 0.85;
        goalDirY = ty + ry * radialErr * 0.85;
        const mag = Math.hypot(goalDirX, goalDirY) || 1;
        goalDirX /= mag;
        goalDirY /= mag;
      }

      // Gentle sibling separation so drones form a crisp swarm instead of stacking
      let sepX = 0;
      let sepY = 0;
      const sepDist = 42;
      const sepDistSq = sepDist * sepDist;
      for (let i = 0; i < allEnemies.length; i++) {
        const other = allEnemies[i];
        if (other === this || !other.isBossMinion || other.dead || other.destroyed) continue;
        const sdx = this.x - other.x;
        if (sdx >= sepDist || sdx <= -sepDist) continue;
        const sdy = this.y - other.y;
        if (sdy >= sepDist || sdy <= -sepDist) continue;
        const dSq = sdx * sdx + sdy * sdy;
        if (dSq > 0.001 && dSq < sepDistSq) {
          const d = Math.sqrt(dSq);
          const f = (sepDist - d) / sepDist;
          sepX += (sdx / d) * f;
          sepY += (sdy / d) * f;
        }
      }

      goalDirX += sepX * 0.9;
      goalDirY += sepY * 0.9;

      const shapeSteer = getShapeManeuverVector(this.x, this.y, this.radius, goalDirX, goalDirY, shapes, this.unitId);
      goalDirX += shapeSteer.steerX * 0.65;
      goalDirY += shapeSteer.steerY * 0.65;

      const gMag = Math.hypot(goalDirX, goalDirY) || 1;
      goalDirX /= gMag;
      goalDirY /= gMag;

      const desiredAngle = Math.atan2(goalDirY, goalDirX);
      const angleDiff = Math.atan2(Math.sin(desiredAngle - this.angle), Math.cos(desiredAngle - this.angle));
      this.angle += Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), 7.5 * dt);

      const driveX = Math.cos(this.angle);
      const driveY = Math.sin(this.angle);
      this.vx += driveX * this.accel * dt;
      this.vy += driveY * this.accel * dt;
    }

    const dragFactor = Math.exp(-this.drag * dt);
    this.vx *= dragFactor;
    this.vy *= dragFactor;

    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  draw(canvasMgr, showOverlays = true) {
    const deathAlpha = this.isDying ? Math.max(0, 1.0 - (this.deathTimer / this.deathDuration)) : 1.0;
    if (deathAlpha <= 0.005) return;

    const ctx = canvasMgr.ctx;
    const flashRatio = (!this.isDying && this.flashTimer > 0) ? Math.min(1, this.flashTimer / 0.09) : 0;
    const fillColor = flashRatio > 0.005 ? tintHexColor(this.color, flashRatio * 0.22) : this.color;
    const strokeColor = flashRatio > 0.005 ? tintHexColor(this.stroke, flashRatio * 0.18) : this.stroke;
    ctx.save();
    ctx.globalAlpha = deathAlpha;
    canvasMgr.drawPolygon(
      this.x,
      this.y,
      this.radius,
      this.sides,
      this.angle + (this.bodyAngleOffset || 0),
      fillColor,
      strokeColor,
      2.5
    );
    ctx.restore();

    if (showOverlays) {
      this.drawOverlays(ctx);
    }
  }

  drawOverlays(ctx) {
    if (!this.isDying && this.hp < this.maxHp) {
      const width = this.radius * 2.0;
      const height = 4;
      const bx = this.x - width / 2;
      const by = this.y - this.radius - 10;
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.55)';
      ctx.fillRect(bx, by, width, height);
      ctx.fillStyle = this.color || '#f177dd';
      ctx.fillRect(bx, by, width * Math.max(0, this.hp / this.maxHp), height);
      ctx.restore();
    }
  }
}

function pickMirageRepositionPoint(unit, ctx, ai) {
  const fromPlayerAngle = Math.atan2(unit.y - ctx.player.y, unit.x - ctx.player.x);
  unit.orbitDir = (Math.random() < 0.5 ? 1 : -1) * (unit.orbitDir ? -1 : 1) || (Math.random() < 0.5 ? 1 : -1);
  const panicDist = ai.panicRepositionDist ?? 410;
  const minR = ai.repositionMinDist ?? 650;
  const maxR = ai.repositionMaxDist ?? 860;
  const targetR = minR + Math.random() * Math.max(40, maxR - minR);

  // Swing to a fresh lateral/retreating flank angle without cutting straight through the player
  const angleSpread = (ctx.dist < panicDist)
    ? unit.orbitDir * (Math.PI * (0.16 + Math.random() * 0.28))
    : unit.orbitDir * (Math.PI * (0.32 + Math.random() * 0.30));

  const destAngle = fromPlayerAngle + angleSpread;
  unit.mirageRepositionX = ctx.player.x + Math.cos(destAngle) * targetR;
  unit.mirageRepositionY = ctx.player.y + Math.sin(destAngle) * targetR;
}

function updateMirageBehavior(unit, dt, ctx, out, ai) {
  const prefMinDist = ai.preferredMinDist ?? 560;
  const prefMaxDist = ai.preferredMaxDist ?? 860;
  const idealDist = ai.idealDistance ?? 720;
  const panicDist = ai.panicRepositionDist ?? 410;

  if (!unit.mirageState) {
    unit.mirageState = 'HUNT_AIM';
    unit.mirageStateTimer = 0;
    unit.mirageThrusterShotsInRepo = 0;
  }

  // Track sniper firing -> immediately enter REPOSITION phase
  if (unit.mirageShotJustFired) {
    unit.mirageShotJustFired = false;
    unit.mirageState = 'REPOSITION';
    unit.mirageStateTimer = 0;
    unit.mirageThrusterShotsInRepo = 0;
    pickMirageRepositionPoint(unit, ctx, ai);
  }

  if (unit.mirageThrusterJustFired) {
    unit.mirageThrusterJustFired = false;
    if (unit.mirageState === 'REPOSITION') {
      unit.mirageThrusterShotsInRepo = (unit.mirageThrusterShotsInRepo || 0) + 1;
    }
  }

  // If player gets too close during long sniper reload or Mirage is way out of range, reposition via thruster
  if (unit.mirageState === 'HUNT_AIM') {
    const sniperIdx = (unit.config.turrets || []).findIndex(t => t && t.bossSlot === 'mirage_sniper');
    const sniperState = sniperIdx >= 0 && unit.turretStates ? unit.turretStates[sniperIdx] : null;
    const sniperRate = sniperIdx >= 0 ? (unit.config.turrets[sniperIdx].fireRateSec ?? 4.8) : 4.8;
    const sniperRemaining = sniperState ? Math.max(0, sniperRate - (sniperState.fireTimer || 0)) : sniperRate;

    if ((ctx.dist < panicDist && sniperRemaining > 0.45) || ctx.dist > 1250) {
      unit.mirageState = 'REPOSITION';
      unit.mirageStateTimer = 0;
      unit.mirageThrusterShotsInRepo = 0;
      pickMirageRepositionPoint(unit, ctx, ai);
    }
  }

  unit.mirageStateTimer += dt;

  if (unit.mirageState === 'REPOSITION') {
    if (unit.mirageRepositionX === undefined || unit.mirageRepositionY === undefined) {
      pickMirageRepositionPoint(unit, ctx, ai);
    }

    const toDestX = unit.mirageRepositionX - unit.x;
    const toDestY = unit.mirageRepositionY - unit.y;
    const toDestDist = Math.hypot(toDestX, toDestY) || 1;
    let desiredHeading = Math.atan2(toDestY, toDestX);

    // If closer than safe sniper distance and heading cuts toward the player, deflect tangentially away
    if (ctx.dist < prefMinDist) {
      const awayAngle = Math.atan2(unit.y - ctx.player.y, unit.x - ctx.player.x);
      const diffFromAway = Math.atan2(Math.sin(desiredHeading - awayAngle), Math.cos(desiredHeading - awayAngle));
      if (Math.abs(diffFromAway) > Math.PI * 0.48) {
        desiredHeading = awayAngle + Math.sign(diffFromAway || 1) * (Math.PI * 0.36);
      }
    }

    const angleDiff = Math.atan2(Math.sin(desiredHeading - unit.angle), Math.cos(desiredHeading - unit.angle));
    const repoTurnRate = ai.repositionTurnRate ?? 6.2;
    unit.angle += Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), repoTurnRate * dt);
    const headingErr = Math.abs(Math.atan2(Math.sin(desiredHeading - unit.angle), Math.cos(desiredHeading - unit.angle)));

    unit.mirageShouldFireSniper = false;
    unit.mirageShouldFireThruster = (headingErr < 0.48) && (toDestDist > 120 || ctx.dist < prefMinDist);

    out.dirX = toDestX / toDestDist;
    out.dirY = toDestY / toDestDist;
    out.targetWaypointX = unit.mirageRepositionX;
    out.targetWaypointY = unit.mirageRepositionY;

    const isClearDist = ctx.dist >= prefMinDist;
    const arrivedClear = toDestDist < 175 && isClearDist;
    const burstClear = (unit.mirageThrusterShotsInRepo >= 2) && (unit.mirageStateTimer >= 1.1) && (ctx.dist >= idealDist * 0.88);
    const timedOut = (unit.mirageStateTimer >= 2.5 && ctx.dist >= 480) || unit.mirageStateTimer >= 3.5;

    if (arrivedClear || burstClear || timedOut) {
      unit.mirageState = 'HUNT_AIM';
      unit.mirageStateTimer = 0;
      unit.mirageShouldFireThruster = false;
    }
    return;
  }

  // HUNT_AIM: Cloak, hold fair distance, lead-aim front Stalker barrel, fire when aligned
  unit.mirageShouldFireThruster = false;

  let aimAngle = ctx.directAngle;
  if (ai.leadBulletSpeed && !ctx.playerCloaked) {
    const intercept = solveBallisticIntercept(
      unit.x,
      unit.y,
      ctx.player.x,
      ctx.player.y,
      ctx.pVx || 0,
      ctx.pVy || 0,
      ai.leadBulletSpeed
    );
    aimAngle = Math.atan2(intercept.y - unit.y, intercept.x - unit.x);
  }
  const angleDiff = Math.atan2(Math.sin(aimAngle - unit.angle), Math.cos(aimAngle - unit.angle));
  const turnRate = ai.turnRate ?? 3.4;
  unit.angle += Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), turnRate * dt);
  const aimErr = Math.abs(Math.atan2(Math.sin(aimAngle - unit.angle), Math.cos(aimAngle - unit.angle)));

  unit.orbitTimer = (unit.orbitTimer ?? 3.0) - dt;
  if (unit.orbitTimer <= 0) {
    unit.orbitDir = (unit.orbitDir || 1) * -1;
    unit.orbitTimer = 2.6 + Math.random() * 1.8;
  }

  const dirX = Math.cos(ctx.directAngle);
  const dirY = Math.sin(ctx.directAngle);
  const orbitSign = unit.orbitDir || 1;
  const tangX = -dirY * orbitSign;
  const tangY = dirX * orbitSign;

  let moveX;
  let moveY;
  if (ctx.dist < prefMinDist) {
    moveX = -dirX * 0.76 + tangX * 0.65;
    moveY = -dirY * 0.76 + tangY * 0.65;
  } else if (ctx.dist > prefMaxDist) {
    moveX = dirX * 0.72 + tangX * 0.69;
    moveY = dirY * 0.72 + tangY * 0.69;
  } else {
    const radialErr = Math.max(-1, Math.min(1, (ctx.dist - idealDist) / 140));
    moveX = tangX * 0.90 + dirX * radialErr * 0.44;
    moveY = tangY * 0.90 + dirY * radialErr * 0.44;
  }
  const mag = Math.hypot(moveX, moveY) || 1;
  out.dirX = moveX / mag;
  out.dirY = moveY / mag;
  out.targetWaypointX = ctx.player.x;
  out.targetWaypointY = ctx.player.y;

  unit.mirageShouldFireSniper = !ctx.playerCloaked && ctx.dist <= 1350 && aimErr <= 0.055;
}

function updateDreadnoughtBehavior(unit, dt, ctx, out, ai) {
  let targetAngle = ctx.directAngle;
  if (ai.leadBulletSpeed && !ctx.playerCloaked) {
    const intercept = solveBallisticIntercept(
      unit.x,
      unit.y,
      ctx.player.x,
      ctx.player.y,
      ctx.pVx || 0,
      ctx.pVy || 0,
      ai.leadBulletSpeed
    );
    targetAngle = Math.atan2(intercept.y - unit.y, intercept.x - unit.x);
  }
  const angleDiff = Math.atan2(Math.sin(targetAngle - unit.angle), Math.cos(targetAngle - unit.angle));
  const turnRate = ai.turnRate ?? 2.3;
  unit.angle += Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), turnRate * dt);

  unit.orbitTimer = (unit.orbitTimer ?? 2.0) - dt;
  if (unit.orbitTimer <= 0) {
    unit.orbitDir = (unit.orbitDir || 1) * -1;
    unit.orbitTimer = 2.0 + Math.random() * 1.5;
  }

  const dashCfg = unit.config.dashAbility;
  if (dashCfg) {
    unit.dashCooldownTimer = Math.max(0, (unit.dashCooldownTimer ?? 0) - dt);
    if (unit.dashCooldownTimer <= 0 && (unit.dashTimer || 0) <= 0) {
      const minAtk = dashCfg.minAttackDist ?? 175;
      const maxAtk = dashCfg.maxAttackDist ?? 440;
      const repoMin = dashCfg.repositionMinDist ?? 460;
      const force = dashCfg.force ?? 470;
      const dur = dashCfg.duration ?? 0.34;
      let dashAngle = null;

      if (!ctx.playerCloaked && ctx.dist >= minAtk && ctx.dist <= maxAtk) {
        // Attack lunge: close into smasher/shield range or intercept target
        const intercept = solveBallisticIntercept(
          unit.x,
          unit.y,
          ctx.player.x,
          ctx.player.y,
          ctx.pVx || 0,
          ctx.pVy || 0,
          Math.max(260, force * 0.75)
        );
        const attackAngle = Math.atan2(intercept.y - unit.y, intercept.x - unit.x);
        const flankChoice = Math.random() < 0.35;
        dashAngle = flankChoice
          ? attackAngle + (unit.orbitDir || 1) * (Math.PI * 0.24)
          : attackAngle;
      } else if (ctx.dist > repoMin || ctx.dist < minAtk) {
        // Maneuver / reposition dash: close gap diagonally or flank around target
        const sign = unit.orbitDir || 1;
        const offset = ctx.dist > repoMin ? (sign * 0.42) : (sign * 1.05);
        dashAngle = ctx.directAngle + offset;
        unit.orbitDir = -sign;
      }

      if (dashAngle !== null) {
        unit.dashDuration = dur;
        unit.dashTimer = dur;
        unit.dashCooldownTimer = dashCfg.cooldown ?? 4.0;
        unit.vx += Math.cos(dashAngle) * force;
        unit.vy += Math.sin(dashAngle) * force;
      }
    }
  }

  const pref = ai.preferredRange ?? 250;
  const buffer = ai.strafeBuffer ?? 45;
  const minRange = ai.minRange ?? Math.max(150, (unit.radius || 150) + 30);
  const dirX = Math.cos(ctx.directAngle);
  const dirY = Math.sin(ctx.directAngle);
  const orbitSign = unit.orbitDir || 1;
  const tangX = -dirY * orbitSign;
  const tangY = dirX * orbitSign;

  let moveX;
  let moveY;
  if (ctx.dist > pref + 90) {
    moveX = dirX;
    moveY = dirY;
  } else if (ctx.dist > pref + buffer) {
    moveX = dirX * 0.90 + tangX * 0.44;
    moveY = dirY * 0.90 + tangY * 0.44;
  } else if (ctx.dist < minRange) {
    moveX = tangX * 0.94 + dirX * 0.34;
    moveY = tangY * 0.94 + dirY * 0.34;
  } else {
    moveX = tangX * 0.72 + dirX * 0.69;
    moveY = tangY * 0.72 + dirY * 0.69;
  }

  const mag = Math.hypot(moveX, moveY) || 1;
  out.dirX = moveX / mag;
  out.dirY = moveY / mag;
  out.targetWaypointX = ctx.player.x;
  out.targetWaypointY = ctx.player.y;
}

function updateAresBehavior(unit, dt, ctx, out, ai) {
  let targetAngle = ctx.directAngle;
  if (ai.leadBulletSpeed && !ctx.playerCloaked) {
    const intercept = solveBallisticIntercept(
      unit.x,
      unit.y,
      ctx.player.x,
      ctx.player.y,
      ctx.pVx || 0,
      ctx.pVy || 0,
      ai.leadBulletSpeed
    );
    targetAngle = Math.atan2(intercept.y - unit.y, intercept.x - unit.x);
  }
  const angleDiff = Math.atan2(Math.sin(targetAngle - unit.angle), Math.cos(targetAngle - unit.angle));
  const turnRate = ai.turnRate ?? 2.15;
  unit.angle += Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), turnRate * dt);

  unit.orbitTimer = (unit.orbitTimer ?? 2.4) - dt;
  if (unit.orbitTimer <= 0) {
    unit.orbitDir = (unit.orbitDir || 1) * -1;
    unit.orbitTimer = 2.4 + Math.random() * 1.6;
  }

  const pref = ai.preferredRange ?? 185;
  const buffer = ai.strafeBuffer ?? 35;
  const minRange = ai.minRange ?? Math.max(145, (unit.radius || 160) + 15);
  const dirX = Math.cos(ctx.directAngle);
  const dirY = Math.sin(ctx.directAngle);
  const orbitSign = unit.orbitDir || 1;
  const tangX = -dirY * orbitSign;
  const tangY = dirX * orbitSign;

  let moveX;
  let moveY;
  if (ctx.dist > pref + 75) {
    moveX = dirX;
    moveY = dirY;
  } else if (ctx.dist > pref + buffer) {
    moveX = dirX * 0.94 + tangX * 0.34;
    moveY = dirY * 0.94 + tangY * 0.34;
  } else if (ctx.dist < minRange) {
    // Relentless frontline pressure: maintain forward push even at point-blank range
    moveX = dirX * 0.62 + tangX * 0.78;
    moveY = dirY * 0.62 + tangY * 0.78;
  } else {
    moveX = dirX * 0.86 + tangX * 0.51;
    moveY = dirY * 0.86 + tangY * 0.51;
  }

  const mag = Math.hypot(moveX, moveY) || 1;
  out.dirX = moveX / mag;
  out.dirY = moveY / mag;
  out.targetWaypointX = ctx.player.x;
  out.targetWaypointY = ctx.player.y;
}

function pickBoosterRepositionPoint(unit, ctx, ai) {
  const fromTargetAngle = Math.atan2(unit.y - ctx.player.y, unit.x - ctx.player.x);
  if (!unit.orbitDir || Math.random() < 0.8) {
    unit.orbitDir = unit.orbitDir ? -unit.orbitDir : (Math.random() < 0.5 ? 1 : -1);
  }

  const panicDist = ai.panicRepositionDist ?? 240;
  const safePassDist = ai.safePassDist ?? 270;
  const minR = ai.repositionMinDist ?? 380;
  const maxR = ai.repositionMaxDist ?? 580;
  const targetR = minR + Math.random() * Math.max(40, maxR - minR);

  let spreadBase;
  if (ai.hitAndRun && ctx.dist < safePassDist) {
    spreadBase = Math.PI * (0.14 + Math.random() * 0.28);
  } else if (ctx.dist < panicDist) {
    spreadBase = Math.PI * (0.22 + Math.random() * 0.28);
  } else {
    spreadBase = Math.PI * (0.36 + Math.random() * 0.28);
  }

  let chosenDir = unit.orbitDir;
  let bestAng = fromTargetAngle + chosenDir * spreadBase;

  // When surrounded by multiple enemies, prefer flanking/disengaging into an open arc
  const allies = ctx.alliesList;
  const hasMultipleTargets = (Array.isArray(allies) && allies.length > 0) || (ctx.primaryTarget && ctx.primaryTarget !== ctx.player);
  if (hasMultipleTargets) {
    const hazardRadius = ai.hitAndRun ? 320 : 210;
    let bestFlankScore = -Infinity;
    for (let s = 0; s < 2; s++) {
      const sign = s === 0 ? unit.orbitDir : -unit.orbitDir;
      const candAng = fromTargetAngle + sign * spreadBase;
      const wx = ctx.player.x + Math.cos(candAng) * targetR;
      const wy = ctx.player.y + Math.sin(candAng) * targetR;

      let flankScore = (sign === unit.orbitDir) ? 40 : 0;
      const checkOther = (cand) => {
        if (!cand || cand === ctx.player || cand.dead || cand.destroyed || cand.isDying || cand.isDowned) return;
        const dw = Math.hypot(cand.x - wx, cand.y - wy);
        if (dw < hazardRadius) {
          flankScore -= (hazardRadius - dw) * (ai.hitAndRun ? 1.8 : 1.4);
        } else if (dw < 580 && !ai.hitAndRun) {
          flankScore += 65;
        }
      };
      checkOther(ctx.primaryTarget);
      if (Array.isArray(allies)) {
        for (let i = 0; i < allies.length; i++) {
          checkOther(allies[i]);
        }
      }
      if (flankScore > bestFlankScore) {
        bestFlankScore = flankScore;
        chosenDir = sign;
        bestAng = candAng;
      }
    }
    unit.orbitDir = chosenDir;
  }

  unit.boosterRepositionX = ctx.player.x + Math.cos(bestAng) * targetR;
  unit.boosterRepositionY = ctx.player.y + Math.sin(bestAng) * targetR;
}

function updateBoosterBehavior(unit, dt, ctx, out, ai) {
  if (!unit.boosterState) {
    unit.boosterState = 'CHASE';
    unit.boosterStateTimer = 0;
    const minI = ai.repositionIntervalMin ?? 2.2;
    const maxI = ai.repositionIntervalMax ?? 3.5;
    unit.boosterNextRepoTime = minI + Math.random() * Math.max(0.2, maxI - minI);
    unit.boosterPivotTimer = 0;
  }

  unit.boosterStateTimer += dt;
  if (unit.boosterPivotTimer > 0) {
    unit.boosterPivotTimer = Math.max(0, unit.boosterPivotTimer - dt);
  }

  let aimAngle = ctx.directAngle;
  if (ai.leadBulletSpeed && !ctx.playerCloaked) {
    const intercept = solveBallisticIntercept(
      unit.x,
      unit.y,
      ctx.player.x,
      ctx.player.y,
      ctx.pVx || 0,
      ctx.pVy || 0,
      ai.leadBulletSpeed,
      _interceptScratch
    );
    aimAngle = Math.atan2(intercept.y - unit.y, intercept.x - unit.x);
  }

  const panicDist = ai.panicRepositionDist ?? 240;
  const safePassDist = ai.safePassDist ?? 270;
  const repoTurnRate = ai.repositionTurnRate ?? 5.6;
  const minRepoTime = ai.minRepositionTime ?? 0;

  if (unit.bossTargetJustSwitched) {
    unit.bossTargetJustSwitched = false;
    const switchErr = Math.abs(Math.atan2(Math.sin(aimAngle - unit.angle), Math.cos(aimAngle - unit.angle)));
    unit.boosterPivotTimer = switchErr > 0.55 ? 0.65 : 0.25;
    if (unit.boosterState === 'REPOSITION') {
      const mustFinishRun = ai.hitAndRun && (unit.boosterStateTimer < minRepoTime || ctx.dist < safePassDist);
      if (!mustFinishRun && (ctx.dist > safePassDist + 140 || switchErr < 0.7)) {
        unit.boosterState = 'CHASE';
        unit.boosterStateTimer = 0;
        const minI = ai.repositionIntervalMin ?? 2.2;
        const maxI = ai.repositionIntervalMax ?? 3.5;
        unit.boosterNextRepoTime = minI + Math.random() * Math.max(0.2, maxI - minI);
      } else {
        pickBoosterRepositionPoint(unit, ctx, ai);
      }
    }
  }

  if (unit.boosterState === 'CHASE') {
    const forwardDot = Math.cos(ctx.directAngle - unit.angle);
    const overshootDist = ai.overshootDist ?? 420;
    const maxJukeDist = ai.maxJukeDist ?? 800;

    const tooClosePass = (ctx.dist < panicDist) && (unit.boosterStateTimer > (ai.hitAndRun ? 0.35 : 0.45));
    const overshotTarget = (forwardDot < (ai.hitAndRun ? 0.20 : 0.05)) && (ctx.dist < overshootDist) && (unit.boosterStateTimer > 0.45);
    const periodicJuke = (unit.boosterStateTimer >= (unit.boosterNextRepoTime ?? 2.6)) && (ctx.dist <= maxJukeDist);

    if (tooClosePass || overshotTarget || periodicJuke) {
      unit.boosterState = 'REPOSITION';
      unit.boosterStateTimer = 0;
      unit.bossWantTargetSwitch = true;
      pickBoosterRepositionPoint(unit, ctx, ai);
    }
  }

  if (unit.boosterState === 'REPOSITION') {
    if (unit.boosterRepositionX === undefined || unit.boosterRepositionY === undefined) {
      pickBoosterRepositionPoint(unit, ctx, ai);
    }

    const toDestX = unit.boosterRepositionX - unit.x;
    const toDestY = unit.boosterRepositionY - unit.y;
    const toDestDist = Math.hypot(toDestX, toDestY) || 1;
    let desiredHeading = Math.atan2(toDestY, toDestX);

    if (ctx.dist < safePassDist) {
      const awayAngle = Math.atan2(unit.y - ctx.player.y, unit.x - ctx.player.x);
      const diffFromAway = Math.atan2(Math.sin(desiredHeading - awayAngle), Math.cos(desiredHeading - awayAngle));
      if (Math.abs(diffFromAway) > Math.PI * 0.46) {
        desiredHeading = awayAngle + Math.sign(diffFromAway || 1) * (Math.PI * 0.34);
      }
    }

    const angleDiff = Math.atan2(Math.sin(desiredHeading - unit.angle), Math.cos(desiredHeading - unit.angle));
    unit.angle += Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), repoTurnRate * dt);

    out.dirX = toDestX / toDestDist;
    out.dirY = toDestY / toDestDist;
    out.targetWaypointX = unit.boosterRepositionX;
    out.targetWaypointY = unit.boosterRepositionY;

    const minTimeOk = unit.boosterStateTimer >= minRepoTime;
    const arrivedClear = minTimeOk && toDestDist < 165 && ctx.dist >= safePassDist;
    const repoDur = ai.repositionDuration ?? 1.15;
    const timedOut = minTimeOk && ((unit.boosterStateTimer >= repoDur && ctx.dist >= panicDist) || unit.boosterStateTimer >= (repoDur + 0.65));
    const targetFledFar = ctx.dist > (ai.maxChaseAbortRepoDist ?? 840) && unit.boosterStateTimer > 0.35;

    if (arrivedClear || timedOut || targetFledFar) {
      unit.boosterState = 'CHASE';
      unit.boosterStateTimer = 0;
      const minI = ai.repositionIntervalMin ?? 2.2;
      const maxI = ai.repositionIntervalMax ?? 3.5;
      unit.boosterNextRepoTime = minI + Math.random() * Math.max(0.2, maxI - minI);
      unit.boosterPivotTimer = ai.hitAndRun ? 0.65 : 0.55;
      unit.bossWantTargetSwitch = true;
    }
    return;
  }

  // CHASE: Pivot toward intercept vector and pursue aggressively
  const angleDiff = Math.atan2(Math.sin(aimAngle - unit.angle), Math.cos(aimAngle - unit.angle));
  const baseTurn = ai.turnRate ?? 2.7;
  const effTurn = (unit.boosterPivotTimer > 0)
    ? repoTurnRate
    : (Math.abs(angleDiff) > 1.05 ? Math.max(baseTurn, 4.2) : baseTurn);
  unit.angle += Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), effTurn * dt);

  if (Math.abs(angleDiff) > 0.55) {
    const moveX = Math.cos(unit.angle) * 0.45 + Math.cos(aimAngle) * 0.55;
    const moveY = Math.sin(unit.angle) * 0.45 + Math.sin(aimAngle) * 0.55;
    const mag = Math.hypot(moveX, moveY) || 1;
    out.dirX = moveX / mag;
    out.dirY = moveY / mag;
  } else {
    out.dirX = Math.cos(unit.angle);
    out.dirY = Math.sin(unit.angle);
  }
  out.targetWaypointX = ctx.player.x;
  out.targetWaypointY = ctx.player.y;
}

function applySlowBossStrafe(unit, dt, ctx, out, ai) {
  if (unit.strafeDirSmooth === undefined) {
    unit.strafeDirSmooth = 0;
  }

  const switchMin = ai.strafeSwitchIntervalMin ?? 4.5;
  const switchMax = ai.strafeSwitchIntervalMax ?? 7.0;
  unit.orbitTimer = (unit.orbitTimer ?? switchMin) - dt;
  if (unit.orbitTimer <= 0) {
    unit.orbitDir = (unit.orbitDir || 1) * -1;
    unit.orbitTimer = switchMin + Math.random() * Math.max(0.5, switchMax - switchMin);
  }

  const pref = ai.preferredRange ?? 330;
  const startRange = ai.strafeStartRange ?? (pref + 300);
  const minRange = ai.minRange ?? Math.max(150, (unit.radius || 150) + 25);

  let desiredStrafeMag;
  let radialWeight;
  if (ctx.dist >= startRange) {
    desiredStrafeMag = 0;
    radialWeight = 1.0;
  } else if (ctx.dist > pref) {
    const t = Math.max(0, Math.min(1, 1 - (ctx.dist - pref) / Math.max(1, startRange - pref)));
    desiredStrafeMag = 0.35 + t * 0.60;
    radialWeight = 0.95 - t * 0.45;
  } else if (ctx.dist >= minRange) {
    desiredStrafeMag = 0.95;
    radialWeight = 0.42;
  } else {
    // Never backpedal: hold forward pressure while curving laterally
    desiredStrafeMag = 0.98;
    radialWeight = 0.25;
  }

  const desiredStrafeSigned = (unit.orbitDir || 1) * desiredStrafeMag;
  const rate = ai.strafeTransitionRate ?? 0.32;
  const step = rate * dt;
  if (unit.strafeDirSmooth < desiredStrafeSigned) {
    unit.strafeDirSmooth = Math.min(desiredStrafeSigned, unit.strafeDirSmooth + step);
  } else {
    unit.strafeDirSmooth = Math.max(desiredStrafeSigned, unit.strafeDirSmooth - step);
  }

  const dirX = Math.cos(ctx.directAngle);
  const dirY = Math.sin(ctx.directAngle);
  const tangX = -dirY;
  const tangY = dirX;

  const moveX = dirX * radialWeight + tangX * unit.strafeDirSmooth;
  const moveY = dirY * radialWeight + tangY * unit.strafeDirSmooth;
  const mag = Math.hypot(moveX, moveY) || 1;
  out.dirX = moveX / mag;
  out.dirY = moveY / mag;
  out.targetWaypointX = ctx.player.x;
  out.targetWaypointY = ctx.player.y;
}

/**
 * Updates Boss movement & steering. Bosses are always aggressive and never retreat.
 */
export function updateBossBehavior(unit, dt, ctx, out) {
  const ai = unit.config.ai || {};
  unit.isRetreating = false;
  unit.isLastStand = false;
  unit.isEvading = false;

  if (ai.role === 'boss_mirage') {
    updateMirageBehavior(unit, dt, ctx, out, ai);
    return;
  }

  if (ai.role === 'boss_ares') {
    updateAresBehavior(unit, dt, ctx, out, ai);
    return;
  }

  if (ai.role === 'boss_dreadnought') {
    updateDreadnoughtBehavior(unit, dt, ctx, out, ai);
    return;
  }

  if (ai.repositionLikeMirage) {
    updateBoosterBehavior(unit, dt, ctx, out, ai);
    return;
  }

  if (ai.autoSpinSpeed) {
    unit.angle += ai.autoSpinSpeed * dt;
    if (ai.strafeTransitionRate) {
      applySlowBossStrafe(unit, dt, ctx, out, ai);
      return;
    }

    const pref = ai.preferredRange ?? 270;
    const dirX = Math.cos(ctx.directAngle);
    const dirY = Math.sin(ctx.directAngle);
    const orbitSign = unit.orbitDir || 1;
    const tangX = -dirY * orbitSign;
    const tangY = dirX * orbitSign;

    let moveX;
    let moveY;
    if (ctx.dist > pref + 90) {
      moveX = dirX;
      moveY = dirY;
    } else if (ctx.dist > pref + 25) {
      moveX = dirX * 0.92 + tangX * 0.39;
      moveY = dirY * 0.92 + tangY * 0.39;
    } else if (ctx.dist < pref - 65) {
      // Never backpedal: keep forward pressure while pressing laterally around the target
      moveX = tangX * 0.95 + dirX * 0.31;
      moveY = tangY * 0.95 + dirY * 0.31;
    } else {
      moveX = tangX * 0.74 + dirX * 0.67;
      moveY = tangY * 0.74 + dirY * 0.67;
    }

    const mag = Math.hypot(moveX, moveY) || 1;
    out.dirX = moveX / mag;
    out.dirY = moveY / mag;
    out.targetWaypointX = ctx.player.x;
    out.targetWaypointY = ctx.player.y;
    return;
  }

  let targetAngle = ctx.directAngle;
  if (ai.leadBulletSpeed) {
    const intercept = solveBallisticIntercept(
      unit.x,
      unit.y,
      ctx.player.x,
      ctx.player.y,
      ctx.pVx || 0,
      ctx.pVy || 0,
      ai.leadBulletSpeed
    );
    targetAngle = Math.atan2(intercept.y - unit.y, intercept.x - unit.x);
  }
  const angleDiff = Math.atan2(Math.sin(targetAngle - unit.angle), Math.cos(targetAngle - unit.angle));
  const turnRate = ai.turnRate ?? 1.85;
  unit.angle += Math.sign(angleDiff) * Math.min(Math.abs(angleDiff), turnRate * dt);

  if (ai.strafe) {
    if (ai.strafeTransitionRate) {
      applySlowBossStrafe(unit, dt, ctx, out, ai);
      return;
    }
    unit.orbitTimer = (unit.orbitTimer ?? 2.0) - dt;
    if (unit.orbitTimer <= 0) {
      unit.orbitDir = (unit.orbitDir || 1) * -1;
      unit.orbitTimer = 2.0 + Math.random() * 1.6;
    }

    const pref = ai.preferredRange ?? 230;
    const buffer = ai.strafeBuffer ?? 40;
    const minRange = ai.minRange ?? Math.max(120, (unit.radius || 150) + 25);
    const dirX = Math.cos(ctx.directAngle);
    const dirY = Math.sin(ctx.directAngle);
    const orbitSign = unit.orbitDir || 1;
    const tangX = -dirY * orbitSign;
    const tangY = dirX * orbitSign;

    let moveX;
    let moveY;
    if (ctx.dist > pref + 90) {
      moveX = dirX;
      moveY = dirY;
    } else if (ctx.dist > pref + buffer) {
      moveX = dirX * 0.94 + tangX * 0.34;
      moveY = dirY * 0.94 + tangY * 0.34;
    } else if (ctx.dist < minRange) {
      // Never backpedal: keep aggressive lateral + forward pressure at point-blank range
      moveX = tangX * 0.95 + dirX * 0.31;
      moveY = tangY * 0.95 + dirY * 0.31;
    } else {
      moveX = tangX * 0.70 + dirX * 0.71;
      moveY = tangY * 0.70 + dirY * 0.71;
    }

    const mag = Math.hypot(moveX, moveY) || 1;
    out.dirX = moveX / mag;
    out.dirY = moveY / mag;
    out.targetWaypointX = ctx.player.x;
    out.targetWaypointY = ctx.player.y;
    return;
  }

  // Move strictly forward along current heading without retreating
  out.dirX = Math.cos(unit.angle);
  out.dirY = Math.sin(unit.angle);

  out.targetWaypointX = ctx.player.x;
  out.targetWaypointY = ctx.player.y;
}

/**
 * Updates independent boss turrets (including trap launchers and corner-mounted auto turrets).
 */
export function updateBossWeapons(unit, dt, playerArg, enemyBullets = [], allies = [], options = null) {
  if (!unit || unit.dead || unit.isDying || unit.destroyed) return;
  const turrets = unit.config?.turrets || [];
  const shieldTurret = unit.config?.orbitShield?.turret || null;
  if (turrets.length === 0 && !shieldTurret) return;

  if (!Array.isArray(unit.turretStates) || unit.turretStates.length !== turrets.length) {
    unit.turretStates = turrets.map((t) => ({
      worldAngle: unit.angle + (t.angleOffset || 0),
      fireTimer: -(t.initialFireDelay || 0),
      shouldFire: false,
      wasFiring: false
    }));
  }

  const baseRadius = (CONFIG.PLAYER && CONFIG.PLAYER.baseRadius) ? CONFIG.PLAYER.baseRadius : 25;
  const sizeScale = unit.radius / baseRadius;
  const wCfg = unit.config.weapon || {};
  const globalSizeMult = (CONFIG.WEAPONS && CONFIG.WEAPONS.bulletSizeMultiplier !== undefined)
    ? CONFIG.WEAPONS.bulletSizeMultiplier
    : 1.0;

  const upgStats = (!unit.isBoss && unit.upgrades && unit.upgrades.stats) ? unit.upgrades.stats : null;
  const inc = ENEMY_UPGRADE_CONFIG.increments;
  const bSpeedMult = upgStats ? (1.0 + (upgStats.bulletSpeed || 0) * inc.bulletSpeed) : 1.0;
  const bDmgMult = upgStats ? (1.0 + (upgStats.bulletDamage || 0) * inc.bulletDamage) : 1.0;
  const bPenMult = upgStats ? (1.0 + (upgStats.bulletPenetration || 0) * inc.bulletPenetration) : 1.0;
  const reloadMult = upgStats ? (1.0 + (upgStats.reloadSpeed || 0) * inc.reloadSpeed) : 1.0;

  // Gather all standing non-cloaked candidates for independent auto turrets
  const candidates = _candidatesScratch;
  candidates.length = 0;
  const considerCand = (cand) => {
    if (!cand || cand.dead || cand.destroyed || cand.isDying || cand.isDowned) return;
    const distFromBoss = Math.hypot(cand.x - unit.x, cand.y - unit.y);
    const isCloaked = (cand.cloakAlpha !== undefined && cand.cloakAlpha < 0.25)
      && distFromBoss > (unit.radius + (cand.radius || 25) + 32);
    if (!isCloaked) {
      candidates.push(cand);
    }
  };
  considerCand(playerArg);
  if (Array.isArray(allies)) {
    for (let i = 0; i < allies.length; i++) {
      considerCand(allies[i]);
    }
  }

  for (let tIdx = 0; tIdx < turrets.length; tIdx++) {
    const t = turrets[tIdx];
    if (!t || (options?.autoOnly && !t.isAutoTurret)) continue;
    const state = unit.turretStates[tIdx];
    const mountAngle = unit.angle + (t.angleOffset || 0);
    const isSpawner = t.type === WEAPON_TYPE.DRONE_SPAWNER;
    if (t.shootsBullet === false && !(isSpawner && t.isAutoTurret)) {
      if (t.isAutoTurret && t.autoSpinSpeed) {
        state.spinOffset = (state.spinOffset || 0) + t.autoSpinSpeed * dt;
        state.worldAngle = mountAngle + state.spinOffset;
      } else {
        state.worldAngle = mountAngle;
      }
      continue;
    }

    const xOff = (t.xOffset || 0) * sizeScale;
    const yOff = (t.yOffset || 0) * sizeScale;
    const cosM = Math.cos(mountAngle);
    const sinM = Math.sin(mountAngle);
    const mx = unit.x + cosM * xOff - sinM * yOff;
    const my = unit.y + sinM * xOff + cosM * yOff;

    const bSpeed = (t.bulletSpeed ?? wCfg.bulletSpeed ?? 220) * bSpeedMult;

    if (t.isAutoTurret && t.autoSpinSpeed) {
      state.spinOffset = (state.spinOffset || 0) + t.autoSpinSpeed * dt;
      state.worldAngle = mountAngle + state.spinOffset;
      const autoRange = t.autoRange ?? 1050;
      const autoRangeSq = autoRange * autoRange;
      let anyInRange = Boolean(t.alwaysFire);
      if (!anyInRange) {
        for (let cIdx = 0; cIdx < candidates.length; cIdx++) {
          const cand = candidates[cIdx];
          const cdx = cand.x - mx;
          const cdy = cand.y - my;
          if (cdx * cdx + cdy * cdy <= autoRangeSq) {
            anyInRange = true;
            break;
          }
        }
      }
      state.shouldFire = anyInRange;
    } else if (t.isAutoTurret) {
      const autoRange = t.autoRange ?? 980;
      const fovHalf = (((t.autoFov ?? 200) * Math.PI) / 180) * 0.5;
      const turnSpeed = t.autoTurnSpeed ?? t.turnSpeed ?? 6.5;

      let bestTarget = null;
      let bestScore = Infinity;
      for (let cIdx = 0; cIdx < candidates.length; cIdx++) {
        const cand = candidates[cIdx];
        const d = Math.hypot(cand.x - mx, cand.y - my);
        if (d > autoRange) continue;
        const directA = Math.atan2(cand.y - my, cand.x - mx);
        const relA = Math.atan2(Math.sin(directA - mountAngle), Math.cos(directA - mountAngle));
        if (Math.abs(relA) > fovHalf) continue;
        const score = d + (isSmasherClassUnit(cand) ? BOSS_SMASHER_IGNORE_PENALTY : 0);
        if (score < bestScore) {
          bestScore = score;
          bestTarget = cand;
        }
      }

      if (bestTarget) {
        const desiredAngle = Math.atan2(bestTarget.y - my, bestTarget.x - mx);
        const diff = Math.atan2(Math.sin(desiredAngle - state.worldAngle), Math.cos(desiredAngle - state.worldAngle));
        state.worldAngle += Math.sign(diff) * Math.min(Math.abs(diff), turnSpeed * dt);
        const aimErr = Math.abs(Math.atan2(Math.sin(desiredAngle - state.worldAngle), Math.cos(desiredAngle - state.worldAngle)));
        state.shouldFire = aimErr < 0.35;
      } else {
        const diff = Math.atan2(Math.sin(mountAngle - state.worldAngle), Math.cos(mountAngle - state.worldAngle));
        state.worldAngle += Math.sign(diff) * Math.min(Math.abs(diff), turnSpeed * 0.65 * dt);
        state.shouldFire = false;
      }
    } else {
      state.worldAngle = mountAngle;
      if (t.bossSlot === 'mirage_sniper') {
        state.shouldFire = Boolean(unit.mirageShouldFireSniper);
      } else if (t.bossSlot === 'mirage_thruster') {
        state.shouldFire = Boolean(unit.mirageShouldFireThruster);
      } else {
        state.shouldFire = true;
      }
    }

    const baseFireRateSec = t.fireRateSec ?? wCfg.fireRateSec ?? 0.7;
    const minRate = (t.minFireRateSec ?? wCfg.minFireRateSec ?? 0);
    const fireRateSec = Math.max(minRate, baseFireRateSec / reloadMult);
    state.fireTimer += dt;
    if (!state.shouldFire && state.fireTimer > fireRateSec) {
      state.fireTimer = fireRateSec;
    }
    const m = state._mount || (state._mount = {});
    m.mountAngle = mountAngle;
    m.xOff = xOff;
    m.yOff = yOff;
    m.cosM = cosM;
    m.sinM = sinM;
    m.mx = mx;
    m.my = my;
    m.bSpeed = bSpeed;
    m.fireRateSec = fireRateSec;
  }

  // Offset alternating barrels (fireDelay > 0) when transitioning from idle/ready into firing
  for (let tIdx = 0; tIdx < turrets.length; tIdx++) {
    const t = turrets[tIdx];
    const state = unit.turretStates[tIdx];
    if (!t || (options?.autoOnly && !t.isAutoTurret) || !state?._mount || !t.fireDelay || state.wasFiring || !state.shouldFire) continue;
    const { fireRateSec } = state._mount;
    if (state.fireTimer < fireRateSec) continue;

    let allGroupReady = true;
    for (let oIdx = 0; oIdx < turrets.length; oIdx++) {
      const other = turrets[oIdx];
      if (!other || other.type === WEAPON_TYPE.DRONE_SPAWNER || other.shootsBullet === false) continue;
      if (Boolean(other.isAutoTurret) !== Boolean(t.isAutoTurret)) continue;
      if (Math.abs((other.angleOffset || 0) - (t.angleOffset || 0)) >= 0.001) continue;
      const oState = unit.turretStates[oIdx];
      const oRate = oState?._mount?.fireRateSec ?? other.fireRateSec ?? wCfg.fireRateSec ?? 0.7;
      if (!oState || oState.fireTimer < oRate) {
        allGroupReady = false;
        break;
      }
    }

    if (allGroupReady) {
      state.fireTimer = (1 - t.fireDelay) * fireRateSec;
    }
  }

  for (let tIdx = 0; tIdx < turrets.length; tIdx++) {
    const t = turrets[tIdx];
    if (!t || (options?.autoOnly && !t.isAutoTurret) || t.type === WEAPON_TYPE.DRONE_SPAWNER || t.shootsBullet === false) continue;

    const state = unit.turretStates[tIdx];
    const { mountAngle, xOff, yOff, cosM, sinM, mx, my, bSpeed, fireRateSec } = state._mount;
    state.wasFiring = state.shouldFire;

    if (!state.shouldFire || state.fireTimer < fireRateSec) continue;

    state.fireTimer -= fireRateSec;

    if (t.revealAlpha !== undefined && typeof unit.triggerFireReveal === 'function') {
      unit.triggerFireReveal(t.revealAlpha);
    } else if (t.revealBump && typeof unit.triggerStealthBump === 'function') {
      unit.triggerStealthBump(t.revealBump);
    } else if (unit.config?.stealth && typeof unit.triggerFireReveal === 'function') {
      unit.triggerFireReveal();
    }

    if (t.triggerReposition) {
      unit.mirageShotJustFired = true;
    }
    if (t.bossSlot === 'mirage_thruster') {
      unit.mirageThrusterJustFired = true;
    }

    if (t.playsRecoil !== false && unit.barrelRecoilOffsets && tIdx < unit.barrelRecoilOffsets.length) {
      const recoilVal = t.barrelRecoilAmount ?? 1.4;
      unit.barrelRecoilOffsets[tIdx] = recoilVal;
      if ((t.xOffset || 0) > 0 && !t.isAutoTurret) {
        for (let oIdx = 0; oIdx < turrets.length; oIdx++) {
          if (oIdx === tIdx) continue;
          const other = turrets[oIdx];
          if (other && !other.isAutoTurret && other.shootsBullet === false && other.playsRecoil !== false
            && Math.abs((other.angleOffset || 0) - (t.angleOffset || 0)) < 0.001) {
            unit.barrelRecoilOffsets[oIdx] = recoilVal;
          }
        }
      } else if ((t.barrelXOffset || 0) > 0 && t.isAutoTurret) {
        for (let oIdx = 0; oIdx < turrets.length; oIdx++) {
          if (oIdx === tIdx) continue;
          const other = turrets[oIdx];
          if (other && other.isAutoTurret && other.shootsBullet === false && other.playsRecoil !== false
            && Math.abs((other.angleOffset || 0) - (t.angleOffset || 0)) < 0.001) {
            unit.barrelRecoilOffsets[oIdx] = recoilVal;
          }
        }
      }
    }

    const baseShotAngle = t.isAutoTurret ? state.worldAngle : mountAngle;
    const tSpread = t.bulletSpread ?? wCfg.bulletSpread ?? 0;
    const tShots = Math.max(1, t.bulletsPerShot ?? wCfg.bulletsPerShot ?? 1);
    const tDmg = (t.bulletDamage ?? wCfg.bulletDamage ?? 6.0) * bDmgMult;
    const tPen = (t.bulletPenetration ?? wCfg.bulletPenetration ?? 2.0) * bPenMult;
    const tLifetime = t.bulletLifetime ?? wCfg.bulletLifetime ?? 3.5;
    const tColor = t.bulletColor || wCfg.bulletColor || '#f14e54';
    const tStroke = t.bulletStroke || wCfg.bulletStroke || '#b82a30';
    const tRecoil = t.recoilForce ?? wCfg.recoilForce ?? 0;

    const baseWidth = t.width !== undefined ? t.width : 20;
    const turretSizeMult = t.bulletSize ?? 1.0;
    const tBaseRad = t.bulletRadius !== undefined
      ? t.bulletRadius
      : ((wCfg.bulletRadius ?? 0.9) * (baseWidth / 20));
    const bRad = tBaseRad * turretSizeMult * globalSizeMult * sizeScale;

    const tipLen = t.isAutoTurret
      ? Math.max((t.barrelXOffset || 0) * sizeScale, ((t.barrelXOffset || 0) + (t.length || 0)) * sizeScale - bRad)
      : Math.max(-xOff, (t.length || 0) * sizeScale - bRad);
    const bulletOpts = extractBulletOptions(wCfg, t);

    for (let b = 0; b < tShots; b++) {
      const spreadOffset = tSpread ? (Math.random() - 0.5) * tSpread : 0;
      const shotAngle = baseShotAngle + spreadOffset;

      const barrelYOff = (t.barrelYOffset || 0) * sizeScale;
      const spawnX = t.isAutoTurret
        ? mx + Math.cos(shotAngle) * tipLen - Math.sin(shotAngle) * barrelYOff
        : unit.x + cosM * (xOff + tipLen) - sinM * yOff;
      const spawnY = t.isAutoTurret
        ? my + Math.sin(shotAngle) * tipLen + Math.cos(shotAngle) * barrelYOff
        : unit.y + sinM * (xOff + tipLen) + cosM * yOff;

      if (tRecoil) {
        unit.vx -= Math.cos(shotAngle) * tRecoil;
        unit.vy -= Math.sin(shotAngle) * tRecoil;
      }

      const opts = { ...(bulletOpts || {}), owner: unit };
      if (t.drawAboveTank || (t.layer ?? 0) > 0) {
        opts.drawAboveTank = true;
      }
      if (opts.isTrap) {
        opts.trapAngle = shotAngle + (opts.angleOffset || 0);
      }

      enemyBullets.push(
        new Projectile(
          spawnX,
          spawnY,
          Math.cos(shotAngle) * bSpeed,
          Math.sin(shotAngle) * bSpeed,
          bRad,
          tLifetime,
          tDmg,
          tPen,
          tColor,
          tStroke,
          opts
        )
      );
    }
  }

  if (shieldTurret && unit.config?.orbitShield) {
    const shieldNodes = fillOrbitShieldNodes(unit.config, unit.x, unit.y, unit.radius, unit.outerArmorTime || 0, _shieldNodesScratch);
    if (!Array.isArray(unit.shieldTurretStates) || unit.shieldTurretStates.length !== shieldNodes.length) {
      unit.shieldTurretStates = shieldNodes.map((node, i) => ({
        worldAngle: node.orbitAngle,
        fireTimer: -((shieldTurret.initialFireDelay || 0) + i * (shieldTurret.staggerDelay || 0)),
        recoilOffset: 0,
        shouldFire: false
      }));
    }

    const sRange = shieldTurret.autoRange ?? 980;
    const sTurnSpeed = shieldTurret.autoTurnSpeed ?? 7.0;
    const sSpeed = (shieldTurret.bulletSpeed ?? 310) * bSpeedMult;
    const sRate = Math.max(shieldTurret.minFireRateSec ?? 0, (shieldTurret.fireRateSec ?? 0.95) / reloadMult);
    const sDmg = (shieldTurret.bulletDamage ?? 22) * bDmgMult;
    const sPen = (shieldTurret.bulletPenetration ?? 45) * bPenMult;
    const sLifetime = shieldTurret.bulletLifetime ?? 3.0;
    const sSpread = shieldTurret.bulletSpread ?? 0.04;
    const sColor = shieldTurret.bulletColor || '#f14e54';
    const sStroke = shieldTurret.bulletStroke || '#b82a30';
    const sWidth = shieldTurret.width !== undefined ? shieldTurret.width : 5.5;
    const sBaseRad = shieldTurret.bulletRadius !== undefined
      ? shieldTurret.bulletRadius
      : (0.9 * (sWidth / 20));
    const sRad = sBaseRad * (shieldTurret.bulletSize ?? 1.0) * globalSizeMult * sizeScale;
    const sTipLen = Math.max(0, (shieldTurret.length || 12.5) * sizeScale - sRad);
    const sOpts = { ...(extractBulletOptions(wCfg, shieldTurret) || {}), owner: unit, drawAboveTank: true };

    for (let i = 0; i < shieldNodes.length; i++) {
      const node = shieldNodes[i];
      const sState = unit.shieldTurretStates[i];

      let bestTarget = null;
      let bestScore = Infinity;
      for (let cIdx = 0; cIdx < candidates.length; cIdx++) {
        const cand = candidates[cIdx];
        const d = Math.hypot(cand.x - node.x, cand.y - node.y);
        if (d > sRange) continue;
        const score = d + (isSmasherClassUnit(cand) ? BOSS_SMASHER_IGNORE_PENALTY : 0);
        if (score < bestScore) {
          bestScore = score;
          bestTarget = cand;
        }
      }

      if (bestTarget) {
        const intercept = solveBallisticIntercept(
          node.x,
          node.y,
          bestTarget.x,
          bestTarget.y,
          bestTarget.vx || 0,
          bestTarget.vy || 0,
          sSpeed,
          _interceptScratch
        );
        const desiredAngle = Math.atan2(intercept.y - node.y, intercept.x - node.x);
        const diff = Math.atan2(Math.sin(desiredAngle - sState.worldAngle), Math.cos(desiredAngle - sState.worldAngle));
        sState.worldAngle += Math.sign(diff) * Math.min(Math.abs(diff), sTurnSpeed * dt);
        const aimErr = Math.abs(Math.atan2(Math.sin(desiredAngle - sState.worldAngle), Math.cos(desiredAngle - sState.worldAngle)));
        sState.shouldFire = aimErr < 0.35;
      } else {
        const diff = Math.atan2(Math.sin(node.orbitAngle - sState.worldAngle), Math.cos(node.orbitAngle - sState.worldAngle));
        sState.worldAngle += Math.sign(diff) * Math.min(Math.abs(diff), sTurnSpeed * 0.65 * dt);
        sState.shouldFire = false;
      }

      sState.fireTimer += dt;
      if (!sState.shouldFire && sState.fireTimer > sRate) {
        sState.fireTimer = sRate;
      }
      if (!sState.shouldFire || sState.fireTimer < sRate) continue;

      sState.fireTimer -= sRate;
      sState.recoilOffset = shieldTurret.barrelRecoilAmount ?? 1.5;

      const shotAngle = sState.worldAngle + (sSpread ? (Math.random() - 0.5) * sSpread : 0);
      const sx = node.x + Math.cos(shotAngle) * sTipLen;
      const sy = node.y + Math.sin(shotAngle) * sTipLen;

      enemyBullets.push(
        new Projectile(
          sx,
          sy,
          Math.cos(shotAngle) * sSpeed,
          Math.sin(shotAngle) * sSpeed,
          sRad,
          sLifetime,
          sDmg,
          sPen,
          sColor,
          sStroke,
          sOpts
        )
      );
    }
  }
}

/**
 * Spawns pink controlled BossDrones from the Guardian's rear spawner and applies recoil.
 */
export function updateBossSpawner(unit, dt, allEnemies = []) {
  if (!unit || unit.dead || unit.isDying || unit.destroyed) return;

  let spawnerEntries = unit._cachedSpawnerEntries;
  if (!spawnerEntries) {
    const turrets = unit.config?.turrets || [];
    const legacySpawner = unit.config?.spawner || null;
    spawnerEntries = [];

    for (let idx = 0; idx < turrets.length; idx++) {
      const t = turrets[idx];
      if (t && t.type === WEAPON_TYPE.DRONE_SPAWNER) {
        spawnerEntries.push({
          turretIdx: idx,
          turret: t,
          cfg: { ...(legacySpawner || {}), ...(t.spawner || {}), ...t }
        });
      }
    }

    if (spawnerEntries.length === 0 && legacySpawner) {
      const fallbackTurret = turrets[0] || { angleOffset: Math.PI, length: 16, xOffset: 0, yOffset: 0 };
      spawnerEntries.push({
        turretIdx: 0,
        turret: fallbackTurret,
        cfg: { ...fallbackTurret, ...legacySpawner }
      });
    }
    unit._cachedSpawnerEntries = spawnerEntries;
  }

  if (spawnerEntries.length === 0) return;

  if (!Array.isArray(unit.ownedDrones)) {
    unit.ownedDrones = [];
  }

  // Prune dead/destroyed drones from owner list
  let write = 0;
  for (let i = 0; i < unit.ownedDrones.length; i++) {
    const d = unit.ownedDrones[i];
    if (d && !d.dead && !d.destroyed) {
      unit.ownedDrones[write++] = d;
    }
  }
  unit.ownedDrones.length = write;

  const baseRadius = (CONFIG.PLAYER && CONFIG.PLAYER.baseRadius) ? CONFIG.PLAYER.baseRadius : 25;
  const sizeScale = unit.radius / baseRadius;

  const spawnFromEntry = (entry, recoilMult = 1.0) => {
    const { turretIdx, turret, cfg } = entry;
    const maxDrones = cfg.maxDrones ?? 22;
    if (unit.ownedDrones.length >= maxDrones) return false;
    const typeKey = cfg.droneKey || cfg.spawnArchetype || (unit.archetypeKey ? `${unit.archetypeKey}_drone` : 'boss_drone');
    if (cfg.maxDronesForType != null) {
      let typeCount = 0;
      for (let i = 0; i < unit.ownedDrones.length; i++) {
        const d = unit.ownedDrones[i];
        if ((d.minionGroupKey || d.archetypeKey) === typeKey) typeCount++;
      }
      if (typeCount >= cfg.maxDronesForType) return false;
    }

    const turretState = unit.turretStates && unit.turretStates[turretIdx];
    const baseSpawnerAngle = unit.angle + (turret.angleOffset ?? Math.PI);
    const spawnerAngle = (turret.isAutoTurret && turretState && turretState.worldAngle !== null && turretState.worldAngle !== undefined)
      ? turretState.worldAngle
      : baseSpawnerAngle;
    const spreadRange = cfg.spawnSpread ?? 0.34;
    const spread = (Math.random() - 0.5) * spreadRange;
    const ejectAngle = spawnerAngle + spread;
    const xOff = (turret.xOffset || 0) * sizeScale;
    const yOff = (turret.yOffset || 0) * sizeScale;
    const mouthLen = (turret.length || 16) * sizeScale + 4;
    const mouthWidth = (turret.frontWidth ?? turret.width ?? 20) * sizeScale;
    const defaultLateral = cfg.spawnArchetype
      ? mouthWidth * 0.22
      : Math.max(0, mouthWidth * 0.42 - baseRadius * (cfg.droneRadiusMultiplier ?? 0.7) * 0.25);
    const lateralSpread = cfg.spawnLateralSpread ?? defaultLateral;
    const lateralOffset = lateralSpread > 0 ? (Math.random() * 2 - 1) * lateralSpread : 0;
    const effectiveYOff = yOff + lateralOffset;
    const sx = unit.x + Math.cos(spawnerAngle) * (xOff + mouthLen) - Math.sin(spawnerAngle) * effectiveYOff;
    const sy = unit.y + Math.sin(spawnerAngle) * (xOff + mouthLen) + Math.cos(spawnerAngle) * effectiveYOff;

    const launchSpeed = 210 + Math.random() * 45;
    const dvx = Math.cos(ejectAngle) * launchSpeed;
    const dvy = Math.sin(ejectAngle) * launchSpeed;

    let spawnedUnit;
    if (cfg.spawnArchetype) {
      if (!unit.bossMinionSquadId) {
        unit.bossMinionSquadId = 900000 + (unit.unitId || 1);
      }
      const spawnOpts = {
        ...(cfg.spawnOpts || {}),
        owner: unit,
        isBossMinion: true,
        minionGroupKey: typeKey,
        squadId: unit.bossMinionSquadId
      };
      spawnedUnit = new unit.constructor(sx, sy, cfg.spawnArchetype, unit.waveNumber || 1, spawnOpts);
      if (typeof unit.onBurningDeath === 'function') {
        spawnedUnit.onBurningDeath = unit.onBurningDeath;
      }
      spawnedUnit.angle = ejectAngle;
      spawnedUnit.vx = dvx;
      spawnedUnit.vy = dvy;
    } else {
      spawnedUnit = new BossDrone(sx, sy, dvx, dvy, unit, cfg);
    }
    unit.ownedDrones.push(spawnedUnit);
    if (Array.isArray(allEnemies)) {
      allEnemies.push(spawnedUnit);
    }

    if (turret.playsRecoil !== false && unit.barrelRecoilOffsets && turretIdx < unit.barrelRecoilOffsets.length) {
      unit.barrelRecoilOffsets[turretIdx] = cfg.barrelRecoilAmount ?? turret.barrelRecoilAmount ?? 3.0;
    }

    // Spawner fires backward (angle + PI), so recoil pushes the Guardian strictly forward along unit.angle
    const recoilForce = (cfg.recoilForce ?? 0) * recoilMult;
    if (recoilForce !== 0) {
      unit.vx += Math.cos(unit.angle) * recoilForce;
      unit.vy += Math.sin(unit.angle) * recoilForce;
    }
    return true;
  };

  if (!unit.bossInitialBurstDone) {
    unit.bossInitialBurstDone = true;
    for (let e = 0; e < spawnerEntries.length; e++) {
      const entry = spawnerEntries[e];
      const burst = entry.cfg.initialBurst ?? 4;
      const burstRecoilScale = burst > 0 ? (1 / burst) : 1;
      for (let i = 0; i < burst; i++) {
        spawnFromEntry(entry, burstRecoilScale);
      }
    }
  }

  if (!Array.isArray(unit.bossSpawnTimers)) {
    unit.bossSpawnTimers = spawnerEntries.map(() => unit.bossSpawnTimer || 0);
  }

  for (let e = 0; e < spawnerEntries.length; e++) {
    const entry = spawnerEntries[e];
    const interval = entry.cfg.spawnInterval ?? 0.26;
    const spawnCount = Math.max(1, entry.cfg.spawnCount ?? 1);
    const recoilScale = 1 / spawnCount;
    unit.bossSpawnTimers[e] = (unit.bossSpawnTimers[e] || 0) + dt;
    while (unit.bossSpawnTimers[e] >= interval) {
      unit.bossSpawnTimers[e] -= interval;
      let spawnedAny = false;
      for (let s = 0; s < spawnCount; s++) {
        if (!spawnFromEntry(entry, recoilScale)) {
          break;
        }
        spawnedAny = true;
      }
      if (!spawnedAny) {
        unit.bossSpawnTimers[e] = 0;
        break;
      }
    }
  }
  unit.bossSpawnTimer = unit.bossSpawnTimers[0] || 0;
}
