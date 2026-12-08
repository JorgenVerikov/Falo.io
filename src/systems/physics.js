import { CONFIG, GLOSSARY_MILESTONES, getEnemyMasteryReward, getEnemyMasteryBonuses, fillOrbitShieldNodes } from '../core/config.js';
import { EnemyCommunicationSystem } from '../entities/enemy.js';
import { AllyCommunicationSystem } from '../entities/allyComms.js';
import { Projectile, WEAPON_TYPE } from '../entities/weapons.js';

const _overlapOut = { collided: false, overlap: 0, nx: 0, ny: 0, contactX: 0, contactY: 0 };
const _colOut = { collided: false, overlap: 0, nx: 0, ny: 0, contactX: 0, contactY: 0 };
const _impactOut = { x: 0, y: 0 };
const _vertsA = Array.from({ length: 16 }, () => ({ x: 0, y: 0 }));
const _vertsB = Array.from({ length: 16 }, () => ({ x: 0, y: 0 }));
const _shieldNodesScratch = [];
const _bossParryOptsScratch = {
  targetMode: 'friendly',
  player: null,
  allies: null,
  preserveSpeed: false,
  fillColor: null,
  strokeColor: null
};
const _singleHumanArr = [null];
const _singleHumanEntry = {
  id: 'local',
  name: 'Player',
  unit: null,
  weaponSys: null,
  activeChassis: 'basic',
  stats: null
};
const _humansScratch = [];
const _humanPropsScratch = [];
const _standingHumansScratch = [];
const _friendlyTargetAlliesScratch = [];
const _healUnitsScratch = [];
const _healObjectsScratch = [];
const _healObjectOwnersScratch = [];
const _queryBufShapes = [];
const _queryBufEnemies = [];
const _queryBufEnemyBullets = [];
const _bossEnemiesScratch = [];

const SPATIAL_KEY_OFFSET = 32768;
const SPATIAL_KEY_STRIDE = 65536;
const SPATIAL_COORD_CLAMP = 32760;

class SpatialHashGrid {
  constructor(cellSize = 200) {
    this.cellSize = cellSize;
    this.invCellSize = 1 / cellSize;
    this.oversizeThreshold = cellSize * 0.6;
    this.buckets = new Map();
    this.oversize = [];
    this.frameStamp = 1;
    this.maxItemRadius = 0;
  }

  beginFrame() {
    this.frameStamp++;
    if (this.frameStamp > 0x7fffffff) {
      this.buckets.clear();
      this.frameStamp = 1;
    }
    this.oversize.length = 0;
    this.maxItemRadius = 0;
  }

  insert(item, x, y, radius = 20, forceOversize = false) {
    const r = radius > 0 ? radius : 0;
    if (forceOversize || r > this.oversizeThreshold) {
      this.oversize.push(item);
      return;
    }
    if (r > this.maxItemRadius) this.maxItemRadius = r;
    const inv = this.invCellSize;
    let cx = Math.floor(x * inv);
    let cy = Math.floor(y * inv);
    if (cx < -SPATIAL_COORD_CLAMP) cx = -SPATIAL_COORD_CLAMP;
    else if (cx > SPATIAL_COORD_CLAMP) cx = SPATIAL_COORD_CLAMP;
    if (cy < -SPATIAL_COORD_CLAMP) cy = -SPATIAL_COORD_CLAMP;
    else if (cy > SPATIAL_COORD_CLAMP) cy = SPATIAL_COORD_CLAMP;

    const key = (cx + SPATIAL_KEY_OFFSET) * SPATIAL_KEY_STRIDE + (cy + SPATIAL_KEY_OFFSET);
    let bucket = this.buckets.get(key);
    if (!bucket) {
      bucket = [];
      bucket._stamp = this.frameStamp;
      this.buckets.set(key, bucket);
    } else if (bucket._stamp !== this.frameStamp) {
      bucket.length = 0;
      bucket._stamp = this.frameStamp;
    }
    bucket.push(item);
  }

  query(x, y, radius, out, padding = 24) {
    out.length = 0;
    const oversize = this.oversize;
    for (let i = 0; i < oversize.length; i++) {
      out.push(oversize[i]);
    }
    const reach = (radius > 0 ? radius : 0) + this.maxItemRadius + padding;
    const inv = this.invCellSize;
    let minCx = Math.floor((x - reach) * inv);
    let maxCx = Math.floor((x + reach) * inv);
    let minCy = Math.floor((y - reach) * inv);
    let maxCy = Math.floor((y + reach) * inv);
    if (minCx < -SPATIAL_COORD_CLAMP) minCx = -SPATIAL_COORD_CLAMP;
    if (maxCx > SPATIAL_COORD_CLAMP) maxCx = SPATIAL_COORD_CLAMP;
    if (minCy < -SPATIAL_COORD_CLAMP) minCy = -SPATIAL_COORD_CLAMP;
    if (maxCy > SPATIAL_COORD_CLAMP) maxCy = SPATIAL_COORD_CLAMP;

    const buckets = this.buckets;
    const stamp = this.frameStamp;
    for (let cy = minCy; cy <= maxCy; cy++) {
      const rowBase = (cy + SPATIAL_KEY_OFFSET) * SPATIAL_KEY_STRIDE;
      for (let cx = minCx; cx <= maxCx; cx++) {
        const bucket = buckets.get(rowBase + cx + SPATIAL_KEY_OFFSET);
        if (bucket && bucket._stamp === stamp) {
          for (let i = 0; i < bucket.length; i++) {
            out.push(bucket[i]);
          }
        }
      }
    }
    return out;
  }
}

const _shapeGrid = new SpatialHashGrid(200);
const _enemyGrid = new SpatialHashGrid(200);
const _enemyBulletGrid = new SpatialHashGrid(200);

function getProjectileShapeImpactPoint(shape, proj, out = _impactOut) {
  const r = shape.radius || 0;
  const dx = proj.x - shape.x;
  const dy = proj.y - shape.y;
  const vx = proj.vx || 0;
  const vy = proj.vy || 0;
  const vMag = Math.hypot(vx, vy);
  if (r > 0 && vMag > 1 && (dx * vx + dy * vy > 0) && (dx * dx + dy * dy < r * r)) {
    out.x = shape.x - (vx / vMag) * r;
    out.y = shape.y - (vy / vMag) * r;
    return out;
  }
  const dist = Math.hypot(dx, dy);
  if (dist > 0.0001 && r > 0) {
    out.x = shape.x + (dx / dist) * r;
    out.y = shape.y + (dy / dist) * r;
  } else {
    out.x = proj.x;
    out.y = proj.y;
  }
  return out;
}

function getProjectileEnemyImpactPoint(enemy, proj, col, out = _impactOut) {
  const r = enemy.radius || 0;
  const dx = proj.x - enemy.x;
  const dy = proj.y - enemy.y;
  const vx = proj.vx || 0;
  const vy = proj.vy || 0;
  const vMag = Math.hypot(vx, vy);
  if (!isPolygonBoss(enemy) && r > 0 && vMag > 1 && (dx * vx + dy * vy > 0) && (dx * dx + dy * dy < r * r)) {
    out.x = enemy.x - (vx / vMag) * r;
    out.y = enemy.y - (vy / vMag) * r;
    return out;
  }
  if (Number.isFinite(col?.contactX) && Number.isFinite(col?.contactY)) {
    out.x = col.contactX;
    out.y = col.contactY;
    return out;
  }
  const dist = Math.hypot(dx, dy);
  if (dist > 0.0001 && r > 0) {
    out.x = enemy.x + (dx / dist) * r;
    out.y = enemy.y + (dy / dist) * r;
  } else {
    out.x = proj.x;
    out.y = proj.y;
  }
  return out;
}

function isPolygonBoss(entity) {
  return Boolean(
    entity &&
    entity.isBoss &&
    (entity.sides || 0) >= 3 &&
    !(entity.config && entity.config.innerRadius > 0)
  );
}

function getBossPolygonAngle(boss) {
  return (boss.angle || 0) + (boss.bodyAngleOffset ?? boss.config?.bodyAngleOffset ?? 0);
}

function isSmasherDashUnit(chassisKey, chassisCfg) {
  if (!chassisCfg) return false;
  if (chassisCfg.hasDashAbility || chassisKey === 'smasher') return true;
  const turrets = chassisCfg.turrets || [];
  const wType = chassisCfg.weapon?.type;
  return turrets.length === 0 && (wType === WEAPON_TYPE.COOLDOWN || wType === WEAPON_TYPE.ENERGY);
}

function fillWorldPolygonVertices(boss, outVerts) {
  const sides = Math.min(outVerts.length, boss.sides || 0);
  const angle = getBossPolygonAngle(boss);
  const r = boss.radius || 0;
  const step = (Math.PI * 2) / sides;
  let cosA = Math.cos(angle);
  let sinA = Math.sin(angle);
  const cosS = Math.cos(step);
  const sinS = Math.sin(step);
  for (let i = 0; i < sides; i++) {
    outVerts[i].x = boss.x + r * cosA;
    outVerts[i].y = boss.y + r * sinA;
    const nextCos = cosA * cosS - sinA * sinS;
    const nextSin = cosA * sinS + sinA * cosS;
    cosA = nextCos;
    sinA = nextSin;
  }
  return sides;
}

/**
 * Tests overlap between a circle (cx, cy, cr) and a rotated regular convex polygon
 * centered at (px, py) with circumradius pr, `sides` vertices, and rotation `polyAngle`.
 * On collision, writes outward normal (nx, ny) pointing FROM polygon TOWARD circle.
 */
function testCircleVsRegularPolygon(cx, cy, cr, px, py, pr, sides, polyAngle, out) {
  const dx = cx - px;
  const dy = cy - py;
  const maxDist = cr + pr;

  if (Math.abs(dx) >= maxDist || Math.abs(dy) >= maxDist) {
    out.collided = false;
    return false;
  }
  if (dx * dx + dy * dy >= maxDist * maxDist) {
    out.collided = false;
    return false;
  }

  const cosA = Math.cos(polyAngle);
  const sinA = Math.sin(polyAngle);
  const lx = dx * cosA + dy * sinA;
  const ly = -dx * sinA + dy * cosA;

  const step = (Math.PI * 2) / sides;
  const cosS = Math.cos(step);
  const sinS = Math.sin(step);

  let ax = pr;
  let ay = 0;
  let inside = true;
  let maxSignedDist = -Infinity;
  let deepestNx = 1;
  let deepestNy = 0;
  let minDistSq = Infinity;
  let bestQx = pr;
  let bestQy = 0;
  let bestVx = 0;
  let bestVy = 0;
  let bestEnx = 1;
  let bestEny = 0;

  for (let i = 0; i < sides; i++) {
    let bx, by;
    if (i === sides - 1) {
      bx = pr;
      by = 0;
    } else {
      bx = ax * cosS - ay * sinS;
      by = ax * sinS + ay * cosS;
    }

    const ex = bx - ax;
    const ey = by - ay;
    const edgeLenSq = ex * ex + ey * ey;
    const edgeLen = Math.sqrt(edgeLenSq) || 1;
    const enx = ey / edgeLen;
    const eny = -ex / edgeLen;

    const signedDist = (lx - ax) * enx + (ly - ay) * eny;
    if (signedDist > 0) {
      inside = false;
    }
    if (signedDist > maxSignedDist) {
      maxSignedDist = signedDist;
      deepestNx = enx;
      deepestNy = eny;
    }

    let t = edgeLenSq > 0 ? ((lx - ax) * ex + (ly - ay) * ey) / edgeLenSq : 0;
    if (t < 0) t = 0;
    else if (t > 1) t = 1;

    const qx = ax + t * ex;
    const qy = ay + t * ey;
    const vx = lx - qx;
    const vy = ly - qy;
    const dSq = vx * vx + vy * vy;

    if (dSq < minDistSq) {
      minDistSq = dSq;
      bestQx = qx;
      bestQy = qy;
      bestVx = vx;
      bestVy = vy;
      bestEnx = enx;
      bestEny = eny;
    }

    ax = bx;
    ay = by;
  }

  let lnx, lny, overlap, cLocalX, cLocalY;
  if (inside) {
    overlap = cr - maxSignedDist;
    lnx = deepestNx;
    lny = deepestNy;
    cLocalX = lx - maxSignedDist * deepestNx;
    cLocalY = ly - maxSignedDist * deepestNy;
  } else {
    if (minDistSq >= cr * cr) {
      out.collided = false;
      return false;
    }
    const dist = Math.sqrt(minDistSq);
    overlap = cr - dist;
    if (dist > 0.000001) {
      lnx = bestVx / dist;
      lny = bestVy / dist;
    } else {
      lnx = bestEnx;
      lny = bestEny;
    }
    cLocalX = bestQx;
    cLocalY = bestQy;
  }

  out.collided = true;
  out.overlap = overlap;
  out.nx = lnx * cosA - lny * sinA;
  out.ny = lnx * sinA + lny * cosA;
  out.contactX = px + cLocalX * cosA - cLocalY * sinA;
  out.contactY = py + cLocalX * sinA + cLocalY * cosA;
  return true;
}

function testRegularPolygonVsPolygon(polyA, polyB, out) {
  const dx = polyB.x - polyA.x;
  const dy = polyB.y - polyA.y;
  const maxDist = (polyA.radius || 0) + (polyB.radius || 0);
  if (Math.abs(dx) >= maxDist || Math.abs(dy) >= maxDist || (dx * dx + dy * dy >= maxDist * maxDist)) {
    out.collided = false;
    return false;
  }

  const countA = fillWorldPolygonVertices(polyA, _vertsA);
  const countB = fillWorldPolygonVertices(polyB, _vertsB);
  let minOverlap = Infinity;
  let bestNx = 1;
  let bestNy = 0;

  const checkAxes = (verts, count) => {
    for (let i = 0; i < count; i++) {
      const p1 = verts[i];
      const p2 = verts[(i + 1) % count];
      const ex = p2.x - p1.x;
      const ey = p2.y - p1.y;
      const len = Math.hypot(ex, ey);
      if (len < 0.000001) continue;
      const ax = ey / len;
      const ay = -ex / len;

      let minA = Infinity;
      let maxA = -Infinity;
      for (let k = 0; k < countA; k++) {
        const proj = _vertsA[k].x * ax + _vertsA[k].y * ay;
        if (proj < minA) minA = proj;
        if (proj > maxA) maxA = proj;
      }

      let minB = Infinity;
      let maxB = -Infinity;
      for (let k = 0; k < countB; k++) {
        const proj = _vertsB[k].x * ax + _vertsB[k].y * ay;
        if (proj < minB) minB = proj;
        if (proj > maxB) maxB = proj;
      }

      const overlap = Math.min(maxA, maxB) - Math.max(minA, minB);
      if (overlap <= 0) return false;
      if (overlap < minOverlap) {
        minOverlap = overlap;
        bestNx = ax;
        bestNy = ay;
      }
    }
    return true;
  };

  if (!checkAxes(_vertsA, countA) || !checkAxes(_vertsB, countB)) {
    out.collided = false;
    return false;
  }

  if (dx * bestNx + dy * bestNy < 0) {
    bestNx = -bestNx;
    bestNy = -bestNy;
  }

  out.collided = true;
  out.overlap = minOverlap;
  out.nx = bestNx;
  out.ny = bestNy;
  out.contactX = (polyA.x + polyB.x) * 0.5;
  out.contactY = (polyA.y + polyB.y) * 0.5;
  return true;
}

export class PhysicsSystem {
  static getEnemyDamageMultiplier(waveMgr, enemy) {
    const enemyKills = waveMgr?.storage?.data?.enemyKills;
    if (!enemyKills) return 1;
    const enemyKey = enemy?.archetypeKey || enemy?.config?.key;
    if (!enemyKey) return 1;
    return getEnemyMasteryBonuses(enemyKills, enemyKey).damageMult;
  }

  static getEnemyXpAward(waveMgr, enemy) {
    const baseXp = enemy?.xp || 0;
    const enemyKey = enemy?.archetypeKey || enemy?.config?.key;
    if (!enemyKey || baseXp <= 0) return baseXp;
    const enemyKills = waveMgr?.storage?.data?.enemyKills;
    return Math.round(baseXp * getEnemyMasteryBonuses(enemyKills, enemyKey).xpMult);
  }

  static recordEnemyKill(waveMgr, enemy, killerInfo = null) {
    if (!enemy || enemy.glossaryKillRecorded || enemy.isBossMinion || enemy.noGlossaryRecord || enemy.config?.noGlossaryRecord) return;
    enemy.glossaryKillRecorded = true;
    const enemyKey = enemy.archetypeKey || enemy.config?.key;
    const kills = waveMgr.storage?.recordEnemyKill?.(enemyKey);
    if (kills != null) waveMgr.onEnemyGlossaryProgress?.(enemyKey, kills);

    const enemyName = enemy.config?.name || enemyKey;
    const reward = getEnemyMasteryReward(enemyKey);
    if (kills === GLOSSARY_MILESTONES.SIGHTED) {
      waveMgr.onEnemyGlossaryMilestone?.({ stage: 'sighted', enemyKey, enemyName, kills, reward });
    } else if (kills === GLOSSARY_MILESTONES.IDENTIFIED) {
      waveMgr.onEnemyGlossaryMilestone?.({ stage: 'identified', enemyKey, enemyName, kills, reward });
      waveMgr.onEnemyGlossaryUnlock?.(enemyKey, enemyName);
    } else if (kills === reward.masteryKills) {
      waveMgr.onEnemyGlossaryMilestone?.({ stage: 'mastered', enemyKey, enemyName, kills, reward });
    }

    if (killerInfo?.isPlayer) {
      const unlocked = waveMgr.storage?.recordAchievementEnemyKill?.(enemyKey, Boolean(enemy.isBoss), Boolean(killerInfo.isRam));
      if (unlocked?.length) waveMgr.onAchievementsUnlocked?.(unlocked);
    }

    if (enemy.isBoss) {
      waveMgr.onBossDefeated?.(enemy, killerInfo);
    }
  }

  static recordShapeKill(waveMgr, shape, killerEntry = null, isRam = false) {
    if (!shape || shape.achievementKillRecorded) return;
    shape.achievementKillRecorded = true;
    const unlocked = waveMgr?.storage?.recordShapeKill?.(shape.type || 'square', Boolean(isRam));
    if (unlocked?.length) {
      waveMgr.onAchievementsUnlocked?.(unlocked);
    }
  }

  /**
   * Tests overlap between entities a and b, using accurate regular polygon collision for polygon bosses.
   * On collision, writes normal (nx, ny) pointing FROM a TOWARD b, overlap depth, and contact point.
   */
  static testEntityCollision(a, b, out = _overlapOut) {
    const polyA = isPolygonBoss(a);
    const polyB = isPolygonBoss(b);

    if (polyA && polyB) {
      return testRegularPolygonVsPolygon(a, b, out);
    }
    if (polyA) {
      return testCircleVsRegularPolygon(
        b.x, b.y, b.radius,
        a.x, a.y, a.radius, a.sides, getBossPolygonAngle(a),
        out
      );
    }
    if (polyB) {
      const hit = testCircleVsRegularPolygon(
        a.x, a.y, a.radius,
        b.x, b.y, b.radius, b.sides, getBossPolygonAngle(b),
        out
      );
      if (hit) {
        out.nx = -out.nx;
        out.ny = -out.ny;
      }
      return hit;
    }

    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const minDist = a.radius + b.radius;

    if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) {
      out.collided = false;
      return false;
    }

    const distSq = dx * dx + dy * dy;
    if (distSq < minDist * minDist) {
      let nx, ny, dist;
      if (distSq < 0.0001) {
        const fallbackAngle = (a.angle || 0) + Math.PI * 0.5;
        nx = Math.cos(fallbackAngle);
        ny = Math.sin(fallbackAngle);
        dist = 0;
      } else {
        dist = Math.sqrt(distSq);
        nx = dx / dist;
        ny = dy / dist;
      }
      out.collided = true;
      out.overlap = minDist - dist;
      out.nx = nx;
      out.ny = ny;
      out.contactX = a.x + nx * a.radius;
      out.contactY = a.y + ny * a.radius;
      return true;
    }

    out.collided = false;
    return false;
  }

  static resolveCircleOverlap(a, b, pushRatioA = 0.5, pushRatioB = 0.5) {
    if (this.testEntityCollision(a, b, _overlapOut)) {
      a.x -= _overlapOut.nx * _overlapOut.overlap * pushRatioA;
      a.y -= _overlapOut.ny * _overlapOut.overlap * pushRatioA;
      b.x += _overlapOut.nx * _overlapOut.overlap * pushRatioB;
      b.y += _overlapOut.ny * _overlapOut.overlap * pushRatioB;
    }
    return _overlapOut;
  }

  static findNearestLivingEnemy(enemies, x, y) {
    if (!Array.isArray(enemies) || enemies.length === 0) return null;
    let nearest = null;
    let bestDistSq = Infinity;
    for (let i = 0; i < enemies.length; i++) {
      const enemy = enemies[i];
      if (!enemy || enemy.dead || enemy.destroyed || enemy.isDying) continue;
      const dx = enemy.x - x;
      const dy = enemy.y - y;
      const distSq = dx * dx + dy * dy;
      if (distSq < bestDistSq) {
        bestDistSq = distSq;
        nearest = enemy;
      }
    }
    return nearest;
  }

  static findNearestLivingFriendly(player, allies, x, y) {
    let nearest = null;
    let bestDistSq = Infinity;
    const checkCand = (cand) => {
      if (!cand || cand.dead || cand.destroyed || cand.isDying || cand.isDowned) return;
      if (cand.cloakAlpha !== undefined && cand.cloakAlpha < 0.25) return;
      const dx = cand.x - x;
      const dy = cand.y - y;
      const distSq = dx * dx + dy * dy;
      if (distSq < bestDistSq) {
        bestDistSq = distSq;
        nearest = cand;
      }
    };
    checkCand(player);
    if (Array.isArray(allies)) {
      for (let i = 0; i < allies.length; i++) {
        checkCand(allies[i]);
      }
    }
    return nearest;
  }

  static parryEnemyBullet(waveMgr, unit, bullet, targetProjectiles, spawnX, spawnY, fallbackNx, fallbackNy, options = {}) {
    if (!bullet || bullet.dead || bullet.isTrap || bullet.isSetTrap) return false;
    if ((bullet.parryGraceTimer || 0) > 0 && bullet.lastParryOwner === unit) return false;

    const nextParryCount = (bullet.parryCount || 0) + 1;
    const maxParries = 3;
    const fillColor = options.fillColor || unit?.fillColor || unit?.color || '#00b2e1';
    const strokeColor = options.strokeColor || unit?.strokeColor || unit?.stroke || '#0083a8';

    // Cap repeated shield/dash ping-ponging so trapped bullets play their shatter pop animation instead of vanishing
    if (nextParryCount > maxParries) {
      bullet.hasDetonated = true;
      bullet.vx *= 0.25;
      bullet.vy *= 0.25;
      bullet.kill();
      waveMgr?.spawnShatterParticles?.(spawnX, spawnY, fillColor, 4);
      return true;
    }

    const targetUnit = options.targetMode === 'friendly'
      ? this.findNearestLivingFriendly(options.player, options.allies, spawnX, spawnY)
      : this.findNearestLivingEnemy(waveMgr?.enemies || [], spawnX, spawnY);

    let dirX;
    let dirY;
    let targetDist = 600;
    if (targetUnit) {
      const tdx = targetUnit.x - spawnX;
      const tdy = targetUnit.y - spawnY;
      const dist = Math.hypot(tdx, tdy);
      if (dist > 0.001) {
        dirX = tdx / dist;
        dirY = tdy / dist;
        targetDist = dist;
      }
    }

    if (dirX === undefined || dirY === undefined) {
      const nLen = Math.hypot(fallbackNx || 0, fallbackNy || 0);
      if (nLen > 0.001) {
        dirX = fallbackNx / nLen;
        dirY = fallbackNy / nLen;
      } else {
        const fallbackAngle = unit?.angle || 0;
        dirX = Math.cos(fallbackAngle);
        dirY = Math.sin(fallbackAngle);
      }
    }

    const origSpeed = Math.max(bullet.speed || 0, Math.hypot(bullet.vx || 0, bullet.vy || 0));
    const preserveSpeed = Boolean(options.preserveSpeed);
    const isFirstParry = !bullet.isParried && (bullet.parryCount || 0) === 0;
    const canApplyBoost = !preserveSpeed && !bullet.hasParryBoost;
    const maxParryBoostedSpeed = 760;

    let parrySpeed;
    if (!canApplyBoost) {
      parrySpeed = Math.max(80, origSpeed);
    } else if (origSpeed >= maxParryBoostedSpeed) {
      parrySpeed = origSpeed;
    } else {
      parrySpeed = Math.min(maxParryBoostedSpeed, Math.max(320, origSpeed * 1.75));
    }

    const radius = bullet.baseRadius || bullet.radius || 7;
    const minTravelTime = (targetDist / parrySpeed) + 0.85;
    const lifetime = isFirstParry
      ? Math.max(bullet.lifetime || 0, Math.min(4.0, Math.max(2.0, minTravelTime)))
      : Math.min(2.2, Math.max(0.6, bullet.lifetime || 1.2));
    const damage = canApplyBoost
      ? Math.max(8, (bullet.damage || 10) * 1.35)
      : Math.max(4, bullet.damage || 10);
    const penetration = canApplyBoost
      ? Math.max(2.5, (bullet.penetration || 1.5) * 1.25)
      : Math.max(1.5, bullet.penetration || 1.5);

    if (Array.isArray(targetProjectiles)) {
      const parried = new Projectile(
        spawnX,
        spawnY,
        dirX * parrySpeed,
        dirY * parrySpeed,
        radius,
        lifetime,
        damage,
        penetration,
        fillColor,
        strokeColor,
        {
          owner: unit || null,
          isParried: true,
          hasParryBoost: Boolean(bullet.hasParryBoost || canApplyBoost),
          parryCount: nextParryCount,
          parryGraceTimer: 0.14,
          lastParryOwner: unit || null,
          isTrap: false,
          isSetTrap: false,
          isHealing: false,
          applyDrag: false,
          shape: bullet.shape || (bullet.sides > 0 ? 'polygon' : 'circle'),
          sides: bullet.sides ?? 0,
          innerRadiusRatio: bullet.innerRadiusRatio ?? 0.45,
          vertices: Array.isArray(bullet.vertices) ? bullet.vertices : null,
          angleOffset: bullet.angleOffset ?? 0,
          spinSpeed: bullet.spinSpeed ?? 0,
          strokeWidth: bullet.strokeWidth ?? 3,
          lineJoin: bullet.lineJoin || 'round',
          deathDuration: bullet.deathDuration ?? 0.20,
          deathExpandScale: bullet.deathExpandScale ?? 0.9
        }
      );
      parried.isParried = true;
      targetProjectiles.push(parried);
    }

    bullet.hasDetonated = true;
    bullet.dead = true;
    bullet.isDying = false;
    bullet.destroyed = true;

    waveMgr?.spawnShatterParticles?.(spawnX, spawnY, fillColor, 4);
    return true;
  }

  static pushTrapWithUnitOrShield(waveMgr, unit, bullet, targetProjectiles, nx, ny, minDist, originX, originY, options = {}) {
    if (!bullet || bullet.dead) return false;
    if ((bullet.parryGraceTimer || 0) > 0 && bullet.lastParryOwner === unit) return false;

    const spawnX = originX + nx * (minDist + 1.5);
    const spawnY = originY + ny * (minDist + 1.5);

    let vx = bullet.vx || 0;
    let vy = bullet.vy || 0;
    const vn = vx * nx + vy * ny;
    if (vn < 0) {
      vx -= 1.6 * vn * nx;
      vy -= 1.6 * vn * ny;
    }
    const pushSpeed = options.pushSpeed ?? 165;
    vx += nx * pushSpeed;
    vy += ny * pushSpeed;

    const convertToOwner = Boolean(options.convertToOwner) && Array.isArray(targetProjectiles);
    if (!convertToOwner) {
      bullet.x = spawnX;
      bullet.y = spawnY;
      bullet.vx = vx;
      bullet.vy = vy;
      bullet.parryGraceTimer = 0.14;
      bullet.lastParryOwner = unit || null;
      return true;
    }

    const fillColor = options.fillColor || unit?.fillColor || unit?.color || '#00b2e1';
    const strokeColor = options.strokeColor || unit?.strokeColor || unit?.stroke || '#0083a8';
    const radius = bullet.baseRadius || bullet.radius || 7;
    const lifetime = Math.min(8.0, Math.max(2.5, bullet.lifetime || 2.5));
    const damage = Math.max(4, bullet.damage || 10);
    const penetration = Math.max(1.5, bullet.penetration || 1.5);

    const pushedTrap = new Projectile(
      spawnX,
      spawnY,
      vx,
      vy,
      radius,
      lifetime,
      damage,
      penetration,
      fillColor,
      strokeColor,
      {
        owner: unit || null,
        isParried: false,
        parryGraceTimer: 0.16,
        lastParryOwner: unit || null,
        isTrap: true,
        isSetTrap: false,
        isHealing: false,
        applyDrag: true,
        drag: bullet.drag ?? (CONFIG.WEAPONS.trapDrag || 4.6),
        stopSpeed: bullet.stopSpeed ?? (CONFIG.WEAPONS.trapStopSpeed || 3.0),
        shape: bullet.shape || 'trap',
        sides: bullet.sides ?? 3,
        innerRadiusRatio: bullet.innerRadiusRatio ?? 0.40,
        vertices: Array.isArray(bullet.vertices) ? bullet.vertices : null,
        angleOffset: bullet.angleOffset ?? 0,
        trapAngle: bullet.trapAngle ?? bullet.renderAngle ?? 0,
        spinSpeed: bullet.spinSpeed,
        strokeWidth: bullet.strokeWidth ?? 3,
        lineJoin: bullet.lineJoin || 'round',
        deathDuration: bullet.deathDuration ?? 0.20,
        deathExpandScale: bullet.deathExpandScale ?? 0.9
      }
    );
    pushedTrap.maxPenetration = Math.max(pushedTrap.maxPenetration, bullet.maxPenetration ?? penetration);
    if (bullet.renderAngle !== undefined) {
      pushedTrap.renderAngle = bullet.renderAngle;
    }
    targetProjectiles.push(pushedTrap);

    bullet.hasDetonated = true;
    bullet.dead = true;
    bullet.isDying = false;
    bullet.destroyed = true;

    waveMgr?.spawnShatterParticles?.(spawnX, spawnY, fillColor, 3);
    return true;
  }

  static deflectProjectileWithOrbitShield(waveMgr, unit, unitCfg, bullet, targetProjectiles, options = {}) {
    if (!unit || !unitCfg || !unitCfg.orbitShield || !bullet || bullet.dead) return false;
    const isTrapProj = Boolean(bullet.isTrap || bullet.isSetTrap);
    if ((bullet.parryGraceTimer || 0) > 0 && bullet.lastParryOwner === unit) return false;
    const shieldNodes = fillOrbitShieldNodes(unitCfg, unit.x, unit.y, unit.radius, unit.outerArmorTime || 0, _shieldNodesScratch);
    if (shieldNodes.length === 0) return false;

    for (let i = 0; i < shieldNodes.length; i++) {
      const node = shieldNodes[i];
      const dx = bullet.x - node.x;
      const dy = bullet.y - node.y;
      const minDist = node.radius + (bullet.radius || 0);
      if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) continue;

      const distSq = dx * dx + dy * dy;
      if (distSq >= minDist * minDist) continue;

      const dist = Math.sqrt(distSq) || 0.001;
      const nx = dx / dist;
      const ny = dy / dist;

      // Traps cannot be parried; push them away cleanly. Enemy traps pushed by friendly shields convert to that unit's trap.
      if (isTrapProj) {
        const convertToOwner = options.targetMode !== 'friendly' && Array.isArray(targetProjectiles);
        return this.pushTrapWithUnitOrShield(waveMgr, unit, bullet, targetProjectiles, nx, ny, minDist, node.x, node.y, {
          ...options,
          pushSpeed: 165,
          convertToOwner
        });
      }

      const spawnX = node.x + nx * (minDist + 1.5);
      const spawnY = node.y + ny * (minDist + 1.5);

      return this.parryEnemyBullet(waveMgr, unit, bullet, targetProjectiles, spawnX, spawnY, nx, ny, options);
    }

    return false;
  }

  static resolvePhysicalCollisions(waveMgr, dt, player, playerWeapon, activeChassisKey, playerStats = {}, humanEntries = null) {
    const pCol = CONFIG.PLAYER.collision;
    const shapes = waveMgr.shapes;
    const enemies = waveMgr.enemies;
    const allies = waveMgr.allies || [];
    const enemyBullets = waveMgr.enemyBullets;
    const preCollisionEnemyBulletLen = enemyBullets.length;
    const shapePenDrain = CONFIG.WEAPONS.shapePenetrationDrain || 2.0;
    const enemyPenDrain = CONFIG.WEAPONS.enemyPenetrationDrain ?? 4.5;
    const bulletVsBulletDrain = CONFIG.WEAPONS.bulletVsBulletDrain ?? 3.0;
    const bulletVsBulletDmgScale = CONFIG.WEAPONS.bulletVsBulletDamageScale ?? 0.15;
    const bulletVsBodyDmgScale = CONFIG.WEAPONS.bulletVsBodyDamageScale ?? 0.15;
    const repelStrength = CONFIG.WEAPONS.repelStrength;

    const humans = _humansScratch;
    humans.length = 0;
    if (Array.isArray(humanEntries)) {
      for (let i = 0; i < humanEntries.length; i++) {
        const h = humanEntries[i];
        if (h && h.unit && !h.isSpectating && !h.unit.dead && !h.unit.destroyed && !h.unit.isDying) {
          humans.push(h);
        }
      }
    } else {
      _singleHumanEntry.name = player?.name || waveMgr.storage?.data?.playerName || 'Player';
      _singleHumanEntry.unit = player;
      _singleHumanEntry.weaponSys = playerWeapon;
      _singleHumanEntry.activeChassis = activeChassisKey || 'basic';
      _singleHumanEntry.stats = playerStats || {};
      humans.push(_singleHumanEntry);
    }

    const humanProps = _humanPropsScratch;
    const standingHumans = _standingHumansScratch;
    standingHumans.length = 0;
    for (let i = 0; i < humans.length; i++) {
      const h = humans[i];
      const cKey = h.activeChassis || 'basic';
      const cCfg = CONFIG.CHASSIS[cKey] || CONFIG.CHASSIS.basic;
      const bodyDmgStat = h.stats?.bodyDamage || 0;
      const ramDmgShape = CONFIG.PLAYER.baseBodyDamageShapes + (bodyDmgStat * CONFIG.PLAYER.bodyDmgPerPointShape);
      const ramDmgTank = CONFIG.PLAYER.baseBodyDamageTanks + (bodyDmgStat * CONFIG.PLAYER.bodyDmgPerPointTank);
      const ramDamage = ramDmgTank * (cCfg.bodyDamageMultiplier || 1.0);
      const infectShapeType = cCfg ? (cCfg.infectShapeType || (cCfg.infectSquares ? 'square' : null)) : null;
      const isStanding = Boolean(h.unit && !h.unit.isDowned && !h.unit.isDying && !h.unit.dead && !h.unit.destroyed);
      let hp = humanProps[i];
      if (!hp) {
        hp = {};
        humanProps[i] = hp;
      }
      hp.entry = h;
      hp.unit = h.unit;
      hp.weaponSys = h.weaponSys;
      hp.chassisKey = cKey;
      hp.chassisConfig = cCfg;
      hp.bodyDmgStat = bodyDmgStat;
      hp.ramDmgShape = ramDmgShape;
      hp.ramDamage = ramDamage;
      hp.infectShapeType = infectShapeType;
      hp.canNecromancerInfect = Boolean(infectShapeType && h.weaponSys);
      hp.isStanding = isStanding;
      if (isStanding) standingHumans.push(hp);
    }
    humanProps.length = humans.length;

    const primaryHuman = standingHumans[0]?.unit || humanProps[0]?.unit || player;
    const friendlyTargetAllies = _friendlyTargetAlliesScratch;
    friendlyTargetAllies.length = 0;
    if (standingHumans.length > 1) {
      for (let i = 1; i < standingHumans.length; i++) {
        friendlyTargetAllies.push(standingHumans[i].unit);
      }
    }
    for (let i = 0; i < allies.length; i++) {
      friendlyTargetAllies.push(allies[i]);
    }

    // Build spatial broadphase indices for shapes and enemies (bosses/orbitShield kept in oversize for exactness)
    _shapeGrid.beginFrame();
    for (let i = 0; i < shapes.length; i++) {
      const s = shapes[i];
      if (!s || s.dead) continue;
      s._physIdx = i;
      _shapeGrid.insert(s, s.x, s.y, s.radius || 25, false);
    }

    _enemyGrid.beginFrame();
    const bossEnemies = _bossEnemiesScratch;
    bossEnemies.length = 0;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (!e || e.dead) continue;
      e._physIdx = i;
      if (e.isBoss || e.config?.orbitShield) {
        const sCfg = e.config?.orbitShield;
        const shieldPad = sCfg ? ((sCfg.ringRadiusMultiplier ?? 1.88) + (sCfg.nodeRadiusMultiplier ?? 0.50)) : 1.0;
        if (e.isBoss) bossEnemies.push(e);
        _enemyGrid.insert(e, e.x, e.y, (e.radius || 30) * Math.max(1.0, shieldPad), true);
      } else {
        _enemyGrid.insert(e, e.x, e.y, e.radius || 25, false);
      }
    }

    // 1. HUMANS vs RESOURCE SHAPES & 2. HUMANS vs ENEMIES
    for (let hIdx = 0; hIdx < standingHumans.length; hIdx++) {
      const hp = standingHumans[hIdx];
      const hUnit = hp.unit;
      const hWeapon = hp.weaponSys;
      const hChassisKey = hp.chassisKey;

      const nearbyShapes = _shapeGrid.query(hUnit.x, hUnit.y, hUnit.radius, _queryBufShapes);
      for (let i = 0; i < nearbyShapes.length; i++) {
        const shape = nearbyShapes[i];
        if (shape.dead) continue;

        const dx = shape.x - hUnit.x;
        const dy = shape.y - hUnit.y;
        const minDist = hUnit.radius + shape.radius;
        if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) continue;

        const distSq = dx * dx + dy * dy;
        if (distSq < minDist * minDist) {
          const dist = Math.sqrt(distSq) || 0.001;
          const overlap = minDist - dist;
          const nx = dx / dist;
          const ny = dy / dist;

          const infectOnBody = hp.canNecromancerInfect &&
            shape.type === hp.infectShapeType &&
            hWeapon.getLivingDroneCount() < (hWeapon.maxDrones || 22);

          if (infectOnBody) {
            if (shape.ramDamage > 0) {
              hUnit.takeDamage(shape.ramDamage, hChassisKey, shape);
            }
            shape.kill();
            hWeapon.spawnNecromancerDrone(hUnit, shape.x, shape.y, shape.angle);
            waveMgr.spawnShatterParticles(shape.x, shape.y, hUnit.fillColor || shape.color, 5);
            this.recordShapeKill(waveMgr, shape, hp.entry, true);
            if (waveMgr.onHumanKilledShape) {
              waveMgr.onHumanKilledShape(hp.entry, shape, true, true);
            }
            continue;
          }

          const shapeWeight = shape.config.weight || 1.0;
          const baseRepulsion = pCol.shapeRepulsionBase + overlap * pCol.shapeRepulsionOverlapFactor;
          const hKbResist = Math.max(0, Math.min(0.9, hp.chassisConfig?.knockbackResistance || 0));
          const playerPushFactor = (pCol.shapePlayerPushFactor / (1.0 + (hp.bodyDmgStat * 0.1))) * (1.0 - hKbResist * 0.5);
          const shapePushFactor = (1.0 - pCol.shapePlayerPushFactor) / shapeWeight;

          hUnit.vx -= nx * baseRepulsion * playerPushFactor * dt;
          hUnit.vy -= ny * baseRepulsion * playerPushFactor * dt;

          shape.vx += nx * baseRepulsion * shapePushFactor * dt;
          shape.vy += ny * baseRepulsion * shapePushFactor * dt;

          shape.takeDamage(hp.ramDmgShape * pCol.shapeRamDamageMultiplier * dt);
          if (shape.ramDamage > 0) {
            hUnit.takeDamage(shape.ramDamage, hChassisKey, shape);
          }

          if (Math.random() < 0.3) {
            waveMgr.spawnShatterParticles(shape.x - nx * shape.radius, shape.y - ny * shape.radius, shape.color, 2);
          }

          if (shape.dead) {
            this.recordShapeKill(waveMgr, shape, hp.entry, true);
            if (waveMgr.onHumanKilledShape) {
              waveMgr.onHumanKilledShape(hp.entry, shape, false, true);
            } else {
              waveMgr.score += shape.xp;
            }
            waveMgr.spawnShatterParticles(shape.x, shape.y, shape.color, CONFIG.VFX.shapeShatterCount);
          }
        }
      }

      // 2. HUMAN vs ENEMIES
      const nearbyEnemies = _enemyGrid.query(hUnit.x, hUnit.y, hUnit.radius, _queryBufEnemies);
      for (let i = 0; i < nearbyEnemies.length; i++) {
        const enemy = nearbyEnemies[i];
        if (enemy.dead) continue;

        if (!this.testEntityCollision(hUnit, enemy, _colOut)) continue;
        const { overlap, nx, ny, contactX, contactY } = _colOut;

        const enemyWeight = enemy.config.weight || 1.5;
        const enemyRepulsion = pCol.enemyRepulsionBase + overlap * pCol.enemyRepulsionOverlapFactor;
        const hKbResist = Math.max(0, Math.min(0.9, hp.chassisConfig?.knockbackResistance || 0));
        const isDashingSmasher = (hUnit.dashTimer || 0) > 0 && isSmasherDashUnit(hChassisKey, hp.chassisConfig);
        const dashKbMult = isDashingSmasher ? 0.35 : 1.0;
        const rawPlayerPush = enemy.isBoss ? Math.max(pCol.enemyPlayerPushFactor, 0.72) : pCol.enemyPlayerPushFactor;
        const enemyPlayerPush = rawPlayerPush * (1.0 - hKbResist) * dashKbMult;
        const enemyPushFactor = (1.0 - pCol.enemyPlayerPushFactor) / enemyWeight;

        hUnit.vx -= nx * enemyRepulsion * enemyPlayerPush * dt;
        hUnit.vy -= ny * enemyRepulsion * enemyPlayerPush * dt;

        enemy.vx += nx * enemyRepulsion * enemyPushFactor * dt;
        enemy.vy += ny * enemyRepulsion * enemyPushFactor * dt;

        hUnit.takeDamage(enemy.damage, hChassisKey, enemy);
        if (enemy.config && enemy.config.dieOnPlayerHit) {
          enemy.kill();
        } else {
          const masteryDmgMult = this.getEnemyDamageMultiplier(waveMgr, enemy);
          const dashRamMult = isDashingSmasher ? (enemy.isBoss ? 2.0 : 1.75) : 1.0;
          enemy.takeDamage(hp.ramDamage * dashRamMult * pCol.enemyRamDamageMultiplier * masteryDmgMult * dt);
        }
        EnemyCommunicationSystem.onPlayerDamaged(enemies, enemy, true);
        AllyCommunicationSystem.onPlayerDamaged(hUnit, allies, true);

        if (Math.random() < 0.35) {
          const partX = isPolygonBoss(enemy) ? contactX : (enemy.x - nx * enemy.radius);
          const partY = isPolygonBoss(enemy) ? contactY : (enemy.y - ny * enemy.radius);
          waveMgr.spawnShatterParticles(partX, partY, enemy.color, 3);
        }

        if (enemy.dead) {
          this.recordEnemyKill(waveMgr, enemy, {
            isPlayer: true,
            isRam: true,
            playerId: hp.entry.id,
            name: hp.entry.name || hUnit.name || waveMgr.storage?.data?.playerName || 'Player'
          });
          if (waveMgr.onHumanKilledEnemy) {
            waveMgr.onHumanKilledEnemy(hp.entry, enemy, true);
          } else {
            waveMgr.score += this.getEnemyXpAward(waveMgr, enemy);
          }
          waveMgr.spawnShatterParticles(enemy.x, enemy.y, enemy.color, CONFIG.VFX.enemyShatterCount);
          AllyCommunicationSystem.onPlayerKilledEnemy(hUnit, enemy, allies);
        }
      }
    }

    // 2b. STANDING HUMAN vs STANDING HUMAN SOFT SEPARATION
    for (let i = 0; i < standingHumans.length; i++) {
      for (let j = i + 1; j < standingHumans.length; j++) {
        this.resolveCircleOverlap(standingHumans[i].unit, standingHumans[j].unit, 0.5, 0.5);
      }
    }

    // 3. ENEMY vs ENEMY (Broadphase via _enemyGrid; oversize/bosses also included in query)
    for (let i = 0; i < enemies.length; i++) {
      const enemyA = enemies[i];
      if (!enemyA || enemyA.dead) continue;
      const weightA = enemyA.config?.weight || 1.0;
      const idxA = enemyA._physIdx;
      const nearbyEnemies = _enemyGrid.query(enemyA.x, enemyA.y, enemyA.radius || 25, _queryBufEnemies);
      for (let j = 0; j < nearbyEnemies.length; j++) {
        const enemyB = nearbyEnemies[j];
        if (!enemyB || enemyB.dead || enemyB._physIdx <= idxA) continue;
        // Boss-owned drones emerge from inside/behind their owner's spawner and must not push or snap the boss
        if ((enemyA.isBossDrone && enemyA.owner === enemyB) || (enemyB.isBossDrone && enemyB.owner === enemyA)) {
          continue;
        }
        const weightB = enemyB.config?.weight || 1.0;
        let pushA, pushB;
        if (enemyA.isBoss && !enemyB.isBoss) {
          pushA = 0.0;
          pushB = 1.0;
        } else if (enemyB.isBoss && !enemyA.isBoss) {
          pushA = 1.0;
          pushB = 0.0;
        } else {
          const totalWeight = weightA + weightB;
          pushA = weightB / totalWeight;
          pushB = weightA / totalWeight;
        }
        const col = this.resolveCircleOverlap(enemyA, enemyB, pushA, pushB);
        if (col.collided && (enemyA.isBoss !== enemyB.isBoss)) {
          const boss = enemyA.isBoss ? enemyA : enemyB;
          const other = enemyA.isBoss ? enemyB : enemyA;
          const outNx = enemyA.isBoss ? col.nx : -col.nx;
          const outNy = enemyA.isBoss ? col.ny : -col.ny;
          const rvx = (other.vx || 0) - (boss.vx || 0);
          const rvy = (other.vy || 0) - (boss.vy || 0);
          const vn = rvx * outNx + rvy * outNy;
          if (vn < 0) {
            other.vx -= outNx * vn;
            other.vy -= outNy * vn;
          }
        }
      }
    }

    // 4. ENEMY vs SHAPES
    for (let i = 0; i < enemies.length; i++) {
      const enemy = enemies[i];
      if (!enemy || enemy.dead) continue;
      const nearbyShapes = _shapeGrid.query(enemy.x, enemy.y, enemy.radius || 25, _queryBufShapes);
      for (let j = 0; j < nearbyShapes.length; j++) {
        const shape = nearbyShapes[j];
        if (shape.dead) continue;
        if (enemy.isBoss) {
          const col = this.resolveCircleOverlap(enemy, shape, 0.0, 1.0);
          if (col.collided) {
            const shapeWeight = Math.max(0.8, shape.config?.weight || 1.0);
            const bossForwardSpeed = Math.max(0, (enemy.vx || 0) * col.nx + (enemy.vy || 0) * col.ny);
            const minOutwardSpeed = bossForwardSpeed + 110 / Math.sqrt(shapeWeight);
            const curOutwardSpeed = (shape.vx || 0) * col.nx + (shape.vy || 0) * col.ny;
            if (curOutwardSpeed < minOutwardSpeed) {
              const deltaSpeed = minOutwardSpeed - curOutwardSpeed;
              shape.vx += col.nx * deltaSpeed;
              shape.vy += col.ny * deltaSpeed;
            }
          }
        } else if (shape.type === 'egg') {
          this.resolveCircleOverlap(enemy, shape, 0.0, 1.0);
        } else {
          this.resolveCircleOverlap(enemy, shape, 0.6, 0.4);
        }
      }
    }

    // 4b. SHAPE vs SHAPE
    for (let i = 0; i < shapes.length; i++) {
      const shapeA = shapes[i];
      if (!shapeA || shapeA.dead) continue;
      const weightA = shapeA.config.weight || 1.0;
      const idxA = shapeA._physIdx;
      const nearbyShapes = _shapeGrid.query(shapeA.x, shapeA.y, shapeA.radius || 25, _queryBufShapes);

      for (let j = 0; j < nearbyShapes.length; j++) {
        const shapeB = nearbyShapes[j];
        if (!shapeB || shapeB.dead || shapeB._physIdx <= idxA) continue;

        const minDist = shapeA.radius + shapeB.radius;
        if (Math.abs(shapeB.x - shapeA.x) >= minDist || Math.abs(shapeB.y - shapeA.y) >= minDist) continue;

        const weightB = shapeB.config.weight || 1.0;
        const totalWeight = weightA + weightB;
        const pushA = weightB / totalWeight;
        const pushB = weightA / totalWeight;

        const col = this.resolveCircleOverlap(shapeA, shapeB, pushA, pushB);
        if (col.collided) {
          const rvx = shapeB.vx - shapeA.vx;
          const rvy = shapeB.vy - shapeA.vy;
          const normalVel = rvx * col.nx + rvy * col.ny;

          if (normalVel < 0) {
            const restitution = 0.5;
            const impulse = -(1 + restitution) * normalVel / 2;
            shapeA.vx -= col.nx * impulse * pushA;
            shapeA.vy -= col.ny * impulse * pushA;
            shapeB.vx += col.nx * impulse * pushB;
            shapeB.vy += col.ny * impulse * pushB;
          }
        }
      }
    }

    // Lazily populate shared healing contact lists once per frame when needed
    let healListsReady = false;
    const ensureHealLists = () => {
      if (healListsReady) return;
      healListsReady = true;
      _healUnitsScratch.length = 0;
      _healObjectsScratch.length = 0;
      _healObjectOwnersScratch.length = 0;
      for (let k = 0; k < humanProps.length; k++) {
        const hpItem = humanProps[k];
        if (hpItem.isStanding) {
          _healUnitsScratch.push(hpItem.unit);
        }
        const op = hpItem.weaponSys?.projectiles;
        const od = hpItem.weaponSys?.drones;
        if (op && op.length > 0) {
          for (let m = 0; m < op.length; m++) {
            _healObjectsScratch.push(op[m]);
            _healObjectOwnersScratch.push(hpItem.unit);
          }
        }
        if (od && od.length > 0) {
          for (let m = 0; m < od.length; m++) {
            _healObjectsScratch.push(od[m]);
            _healObjectOwnersScratch.push(hpItem.unit);
          }
        }
      }
      for (let aIdx = 0; aIdx < allies.length; aIdx++) {
        const allyItem = allies[aIdx];
        if (!allyItem || allyItem.dead || allyItem.destroyed || allyItem.isDying) continue;
        if (!allyItem.isDowned) {
          _healUnitsScratch.push(allyItem);
        }
        const ap = allyItem.weaponSys?.projectiles;
        const ad = allyItem.weaponSys?.drones;
        if (ap && ap.length > 0) {
          for (let m = 0; m < ap.length; m++) {
            _healObjectsScratch.push(ap[m]);
            _healObjectOwnersScratch.push(allyItem);
          }
        }
        if (ad && ad.length > 0) {
          for (let m = 0; m < ad.length; m++) {
            _healObjectsScratch.push(ad[m]);
            _healObjectOwnersScratch.push(allyItem);
          }
        }
      }
    };

    // Build enemy bullet spatial index before Section 6 (rebuilt/appended? Boss parry pushes new bullets into enemyBullets; handle both!)
    const rebuildEnemyBulletGrid = () => {
      _enemyBulletGrid.beginFrame();
      for (let j = 0; j < enemyBullets.length; j++) {
        const eb = enemyBullets[j];
        if (!eb || eb.dead || eb.damage <= 0) continue;
        _enemyBulletGrid.insert(eb, eb.x, eb.y, eb.radius || 10, false);
      }
    };
    let enemyBulletGridCount = -1;

    // 5 & 6. HUMANS PROJECTILES & DRONES vs SHAPES, ENEMIES, FRIENDLY HEALING & ENEMY BULLETS
    for (let hIdx = 0; hIdx < humanProps.length; hIdx++) {
      const hp = humanProps[hIdx];
      const hUnit = hp.unit;
      const hWeapon = hp.weaponSys;
      if (!hWeapon) continue;

      const hProjectiles = hWeapon.projectiles || [];
      const hDrones = hWeapon.drones || [];
      const preCollisionProjLen = hProjectiles.length;

      for (let pass = 0; pass < 2; pass++) {
        const unitList = pass === 0 ? hProjectiles : hDrones;
        const listLen = pass === 0 ? preCollisionProjLen : unitList.length;
        for (let i = 0; i < listLen; i++) {
          const proj = unitList[i];
          if (proj.dead) continue;

          if (proj.isHealing) {
            ensureHealLists();
            this.applyHealingBulletContacts(waveMgr, proj, _healUnitsScratch, _healObjectsScratch, 1.0, hp.entry, hUnit, _healObjectOwnersScratch);
            continue;
          }

          let bouncedThisFrame = false;

          const nearbyShapes = _shapeGrid.query(proj.x, proj.y, proj.radius || 10, _queryBufShapes);
          for (let j = 0; j < nearbyShapes.length; j++) {
            const shape = nearbyShapes[j];
            if (shape.dead || proj.dead) continue;
            if (proj.isChainBounce && (proj._lastChainTarget === shape || (proj._chainHitSet && proj._chainHitSet.has(shape) && proj.chainTarget !== shape))) continue;

            const dx = proj.x - shape.x;
            const dy = proj.y - shape.y;
            const minDist = proj.radius + shape.radius;
            if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) continue;

            if (dx * dx + dy * dy < minDist * minDist) {
              const isNecroInfectHit = hp.canNecromancerInfect && proj.isNecromancerDrone && shape.type === hp.infectShapeType;
              shape.takeDamage(proj.damage);

              const noDrain = Boolean(shape.config && shape.config.noBulletDrain);
              const drain = noDrain ? 0 : (isNecroInfectHit ? 1.0 : shapePenDrain);
              if (proj.isChainBounce) {
                bouncedThisFrame = this.handleChainBounceImpact(waveMgr, proj, shape, proj.x, proj.y, enemies, shapes, drain);
              } else if (!noDrain) {
                proj.takePenetrationDamage(drain);
                proj.applyCenterRepulsion(shape.x, shape.y, dt, repelStrength);
              }

              if (Math.random() < 0.35) {
                const impact = getProjectileShapeImpactPoint(shape, proj);
                waveMgr.spawnShatterParticles(impact.x, impact.y, shape.color, CONFIG.VFX.impactParticleCount);
              }

              const shapeWeight = shape.config.weight || 1.0;
              const bSpeed = Math.hypot(proj.vx, proj.vy) || 1;
              shape.vx += ((proj.vx / bSpeed) * 55) / shapeWeight;
              shape.vy += ((proj.vy / bSpeed) * 55) / shapeWeight;

              if (shape.dead) {
                this.recordShapeKill(waveMgr, shape, hp.entry);
                const infected = isNecroInfectHit &&
                  hWeapon.spawnNecromancerDrone(hUnit, shape.x, shape.y, shape.angle);
                if (infected) {
                  waveMgr.spawnShatterParticles(shape.x, shape.y, hUnit.fillColor || shape.color, 5);
                  if (waveMgr.onHumanKilledShape) {
                    waveMgr.onHumanKilledShape(hp.entry, shape, true);
                  }
                } else {
                  if (waveMgr.onHumanKilledShape) {
                    waveMgr.onHumanKilledShape(hp.entry, shape, false);
                  } else {
                    waveMgr.score += shape.xp;
                  }
                  waveMgr.spawnShatterParticles(shape.x, shape.y, shape.color, CONFIG.VFX.shapeShatterCount);
                }
              }

              if (bouncedThisFrame) break;
            }
          }

          if (proj.dead || bouncedThisFrame) continue;

          const nearbyEnemies = _enemyGrid.query(proj.x, proj.y, proj.radius || 10, _queryBufEnemies);
          for (let j = 0; j < nearbyEnemies.length; j++) {
            const enemy = nearbyEnemies[j];
            if (enemy.dead || proj.dead) continue;
            if (proj.isChainBounce && (proj._lastChainTarget === enemy || (proj._chainHitSet && proj._chainHitSet.has(enemy) && proj.chainTarget !== enemy))) continue;

            const isProjectileInst = proj instanceof Projectile;
            const canBossParryProj = isProjectileInst && proj.damage > 0 && !proj.isTrap && !proj.isSetTrap;
            if (isProjectileInst && proj.damage > 0 && enemy.config?.orbitShield) {
              const sCfg = enemy.config.orbitShield;
              const maxShieldReach = (enemy.radius || 25) * ((sCfg.ringRadiusMultiplier ?? 1.88) + (sCfg.nodeRadiusMultiplier ?? 0.50)) + (proj.radius || 0);
              if (Math.abs(proj.x - enemy.x) < maxShieldReach && Math.abs(proj.y - enemy.y) < maxShieldReach) {
                _bossParryOptsScratch.player = primaryHuman;
                _bossParryOptsScratch.allies = friendlyTargetAllies;
                _bossParryOptsScratch.preserveSpeed = Boolean(enemy.config.parryPreserveSpeed);
                _bossParryOptsScratch.fillColor = enemy.color;
                _bossParryOptsScratch.strokeColor = enemy.stroke;
                if (this.deflectProjectileWithOrbitShield(waveMgr, enemy, enemy.config, proj, enemyBullets, _bossParryOptsScratch)) {
                  break;
                }
              }
            }

            if (!this.testEntityCollision(enemy, proj, _colOut)) continue;

            if (canBossParryProj && (enemy.dashTimer || 0) > 0 && enemy.config?.canDashParry) {
              const nx = _colOut.nx || 1;
              const ny = _colOut.ny || 0;
              const spawnX = enemy.x + nx * (enemy.radius + (proj.radius || 0) + 1.5);
              const spawnY = enemy.y + ny * (enemy.radius + (proj.radius || 0) + 1.5);
              this.parryEnemyBullet(waveMgr, enemy, proj, enemyBullets, spawnX, spawnY, nx, ny, {
                targetMode: 'friendly',
                player: primaryHuman,
                allies: friendlyTargetAllies,
                preserveSpeed: Boolean(enemy.config.parryPreserveSpeed),
                fillColor: enemy.color,
                strokeColor: enemy.stroke
              });
              break;
            }

            const masteryDmgMult = this.getEnemyDamageMultiplier(waveMgr, enemy);
            enemy.takeDamage(proj.damage * masteryDmgMult);
            const enemyHitDrain = enemyPenDrain + (enemy.damage || 0) * bulletVsBodyDmgScale;
            if (proj.isChainBounce) {
              bouncedThisFrame = this.handleChainBounceImpact(waveMgr, proj, enemy, proj.x, proj.y, enemies, shapes, enemyHitDrain);
            } else {
              proj.takePenetrationDamage(enemyHitDrain);
              if (isPolygonBoss(enemy)) {
                proj.applyCenterRepulsion(proj.x - _colOut.nx, proj.y - _colOut.ny, dt, repelStrength + 10);
              } else {
                proj.applyCenterRepulsion(enemy.x, enemy.y, dt, repelStrength + 10);
              }
            }

            if (Math.random() < 0.35) {
              const impact = getProjectileEnemyImpactPoint(enemy, proj, _colOut);
              waveMgr.spawnShatterParticles(impact.x, impact.y, enemy.color, CONFIG.VFX.impactParticleCount);
            }

            if (enemy.dead) {
              this.recordEnemyKill(waveMgr, enemy, {
                isPlayer: true,
                playerId: hp.entry.id,
                name: hp.entry.name || hUnit.name || waveMgr.storage?.data?.playerName || 'Player'
              });
              if (waveMgr.onHumanKilledEnemy) {
                waveMgr.onHumanKilledEnemy(hp.entry, enemy);
              } else {
                waveMgr.score += this.getEnemyXpAward(waveMgr, enemy);
              }
              waveMgr.spawnShatterParticles(enemy.x, enemy.y, enemy.color, CONFIG.VFX.enemyShatterCount);
              AllyCommunicationSystem.onPlayerKilledEnemy(hUnit, enemy, allies);
            }

            if (bouncedThisFrame) break;
          }
        }
      }

      // 6. HUMAN BULLETS & DRONES vs ENEMY BULLETS
      if (enemyBullets.length > 0) {
        if (enemyBulletGridCount !== enemyBullets.length) {
          rebuildEnemyBulletGrid();
          enemyBulletGridCount = enemyBullets.length;
        }
        for (let pass = 0; pass < 2; pass++) {
          const unitList = pass === 0 ? hProjectiles : hDrones;
          const listLen = pass === 0 ? preCollisionProjLen : unitList.length;
          for (let i = 0; i < listLen; i++) {
            const playerProj = unitList[i];
            if (playerProj.dead || playerProj.isHealing) continue;

            const nearbyEB = _enemyBulletGrid.query(playerProj.x, playerProj.y, playerProj.radius || 10, _queryBufEnemyBullets);
            for (let j = 0; j < nearbyEB.length; j++) {
              const enemyProj = nearbyEB[j];
              if (enemyProj.dead || playerProj.dead || enemyProj.damage <= 0) continue;

              const dx = playerProj.x - enemyProj.x;
              const dy = playerProj.y - enemyProj.y;
              const minDist = playerProj.radius + enemyProj.radius;
              if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) continue;

              if (dx * dx + dy * dy < minDist * minDist) {
                const playerDrain = bulletVsBulletDrain + (enemyProj.damage || 0) * bulletVsBulletDmgScale;
                const enemyDrain = bulletVsBulletDrain + (playerProj.damage || 0) * bulletVsBulletDmgScale;
                playerProj.takePenetrationDamage(playerDrain);
                enemyProj.takePenetrationDamage(enemyDrain);
                playerProj.applyCenterRepulsion(enemyProj.x, enemyProj.y, dt, 120);
                waveMgr.spawnShatterParticles(playerProj.x, playerProj.y, '#ffffff', 2);
              }
            }
          }
        }
      }

      // Trigger detonation for missiles destroyed during collisions (e.g., Firework)
      for (let i = 0; i < preCollisionProjLen; i++) {
        const p = hProjectiles[i];
        if (p && p.dead && !p.hasDetonated && p.detonateConfig?.onDestroy) {
          p.detonate(hProjectiles, { allowDead: true });
        }
      }
    }

    // 7. ENEMY PROJECTILES vs HUMANS, ALLIES & SHAPES
    for (let i = 0; i < enemyBullets.length; i++) {
      const bullet = enemyBullets[i];
      if (bullet.dead || bullet.damage <= 0) continue;

      let hitHuman = false;
      for (let hIdx = 0; hIdx < standingHumans.length; hIdx++) {
        const hp = standingHumans[hIdx];
        const hUnit = hp.unit;
        const hWeapon = hp.weaponSys;
        const hProjs = hWeapon?.projectiles || [];
        const hChassisKey = hp.chassisKey;
        const hChassisCfg = hp.chassisConfig;

        if (hChassisCfg?.orbitShield && this.deflectProjectileWithOrbitShield(waveMgr, hUnit, hChassisCfg, bullet, hProjs)) {
          hitHuman = true;
          break;
        }
        const pdx = hUnit.x - bullet.x;
        const pdy = hUnit.y - bullet.y;
        const pMinDist = hUnit.radius + bullet.radius;

        if (Math.abs(pdx) < pMinDist && Math.abs(pdy) < pMinDist && (pdx * pdx + pdy * pdy < pMinDist * pMinDist)) {
          if ((hUnit.dashTimer || 0) > 0 && isSmasherDashUnit(hChassisKey, hChassisCfg)) {
            const dist = Math.hypot(pdx, pdy) || 0.001;
            const nx = -pdx / dist;
            const ny = -pdy / dist;
            if (bullet.isTrap || bullet.isSetTrap) {
              if (this.pushTrapWithUnitOrShield(waveMgr, hUnit, bullet, hProjs, nx, ny, pMinDist, hUnit.x, hUnit.y, {
                pushSpeed: 240,
                convertToOwner: true
              })) {
                hitHuman = true;
                break;
              }
            } else {
              const spawnX = hUnit.x + nx * (pMinDist + 1.5);
              const spawnY = hUnit.y + ny * (pMinDist + 1.5);
              this.parryEnemyBullet(waveMgr, hUnit, bullet, hProjs, spawnX, spawnY, nx, ny);
              hitHuman = true;
              break;
            }
          }
          if (bullet.isTrap) {
            bullet.applyCenterRepulsion(hUnit.x, hUnit.y, dt, repelStrength + 10);
            if ((hUnit.iFrameTimer || 0) <= 0 && (hUnit.dashTimer || 0) <= 0) {
              bullet.takePenetrationDamage(enemyPenDrain + hp.ramDamage * bulletVsBodyDmgScale);
              hUnit.takeDamage(bullet.damage, hChassisKey, bullet.owner || null);
              EnemyCommunicationSystem.onPlayerDamaged(enemies, null, false);
              AllyCommunicationSystem.onPlayerDamaged(hUnit, allies, false);
              waveMgr.spawnShatterParticles(hUnit.x, hUnit.y, '#f14e54', CONFIG.VFX.playerDamageParticleCount);
            }
          } else {
            bullet.kill();
            hUnit.takeDamage(bullet.damage, hChassisKey, bullet.owner || null);
            EnemyCommunicationSystem.onPlayerDamaged(enemies, null, false);
            AllyCommunicationSystem.onPlayerDamaged(hUnit, allies, false);
            waveMgr.spawnShatterParticles(hUnit.x, hUnit.y, '#f14e54', CONFIG.VFX.playerDamageParticleCount);
          }
          hitHuman = true;
          break;
        }
      }
      if (hitHuman) continue;

      let hitAlly = false;
      for (let aIdx = 0; aIdx < allies.length; aIdx++) {
        const ally = allies[aIdx];
        if (!ally || ally.dead || ally.destroyed || ally.isDying || ally.isDowned) continue;
        const allyCfg = CONFIG.CHASSIS[ally.activeChassis];
        const allyProjectiles = ally.weaponSys?.projectiles || primaryHuman?.weaponSys?.projectiles || playerWeapon?.projectiles || [];
        if (allyCfg?.orbitShield && this.deflectProjectileWithOrbitShield(waveMgr, ally, allyCfg, bullet, allyProjectiles)) {
          hitAlly = true;
          break;
        }
        const adx = ally.x - bullet.x;
        const ady = ally.y - bullet.y;
        const aMinDist = ally.radius + bullet.radius;
        if (Math.abs(adx) < aMinDist && Math.abs(ady) < aMinDist && (adx * adx + ady * ady < aMinDist * aMinDist)) {
          if ((ally.dashTimer || 0) > 0 && isSmasherDashUnit(ally.activeChassis, allyCfg)) {
            const dist = Math.hypot(adx, ady) || 0.001;
            const nx = -adx / dist;
            const ny = -ady / dist;
            if (bullet.isTrap || bullet.isSetTrap) {
              if (this.pushTrapWithUnitOrShield(waveMgr, ally, bullet, allyProjectiles, nx, ny, aMinDist, ally.x, ally.y, {
                pushSpeed: 240,
                convertToOwner: true
              })) {
                hitAlly = true;
                break;
              }
            } else {
              const spawnX = ally.x + nx * (aMinDist + 1.5);
              const spawnY = ally.y + ny * (aMinDist + 1.5);
              this.parryEnemyBullet(waveMgr, ally, bullet, allyProjectiles, spawnX, spawnY, nx, ny);
              hitAlly = true;
              break;
            }
          }
          if (bullet.isTrap) {
            bullet.applyCenterRepulsion(ally.x, ally.y, dt, repelStrength + 10);
            if ((ally.iFrameTimer || 0) <= 0 && (ally.dashTimer || 0) <= 0) {
              const allyBodyDmgStat = ally.stats?.bodyDamage || 0;
              const allyRamTank = (CONFIG.PLAYER.baseBodyDamageTanks + (allyBodyDmgStat * CONFIG.PLAYER.bodyDmgPerPointTank)) * (allyCfg?.bodyDamageMultiplier || 1.0);
              bullet.takePenetrationDamage(enemyPenDrain + allyRamTank * bulletVsBodyDmgScale);
              ally.takeDamage(bullet.damage, bullet.owner || null, waveMgr, allies);
              waveMgr.spawnShatterParticles(ally.x, ally.y, '#f14e54', CONFIG.VFX.playerDamageParticleCount);
            }
          } else {
            bullet.kill();
            ally.takeDamage(bullet.damage, bullet.owner || null, waveMgr, allies);
            waveMgr.spawnShatterParticles(ally.x, ally.y, '#f14e54', CONFIG.VFX.playerDamageParticleCount);
          }
          hitAlly = true;
          break;
        }
      }
      if (hitAlly) continue;

      const nearbyShapesEB = _shapeGrid.query(bullet.x, bullet.y, bullet.radius || 10, _queryBufShapes);
      for (let j = 0; j < nearbyShapesEB.length; j++) {
        const shape = nearbyShapesEB[j];
        if (shape.dead || bullet.dead) continue;

        const dx = bullet.x - shape.x;
        const dy = bullet.y - shape.y;
        const minDist = bullet.radius + shape.radius;
        if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) continue;

        if (dx * dx + dy * dy < minDist * minDist) {
          shape.takeDamage(bullet.damage);

          if (!(shape.config && shape.config.noBulletDrain)) {
            bullet.takePenetrationDamage(shapePenDrain);
            bullet.applyCenterRepulsion(shape.x, shape.y, dt, repelStrength);
          }

          if (Math.random() < 0.3) {
            const impact = getProjectileShapeImpactPoint(shape, bullet);
            waveMgr.spawnShatterParticles(impact.x, impact.y, shape.color, 2);
          }

          const shapeWeight = shape.config.weight || 1.0;
          const bSpeed = Math.hypot(bullet.vx, bullet.vy) || 1;
          shape.vx += ((bullet.vx / bSpeed) * 45) / shapeWeight;
          shape.vy += ((bullet.vy / bSpeed) * 45) / shapeWeight;

          if (shape.dead) {
            waveMgr.spawnShatterParticles(shape.x, shape.y, shape.color, CONFIG.VFX.shapeShatterCount);
          }
        }
      }
    }

    // 8. ALLIED TANKS & ALLY PROJECTILES / DRONES
    for (let aIdx = 0; aIdx < allies.length; aIdx++) {
      const ally = allies[aIdx];
      if (!ally || ally.dead || ally.destroyed || ally.isDying) continue;

      const allyCfg = CONFIG.CHASSIS[ally.activeChassis] || CONFIG.CHASSIS.basic;
      const allyBodyDmgStat = ally.stats?.bodyDamage || 0;
      const allyRamShape = CONFIG.PLAYER.baseBodyDamageShapes + (allyBodyDmgStat * CONFIG.PLAYER.bodyDmgPerPointShape);
      const allyRamTank = (CONFIG.PLAYER.baseBodyDamageTanks + (allyBodyDmgStat * CONFIG.PLAYER.bodyDmgPerPointTank)) * (allyCfg.bodyDamageMultiplier || 1.0);
      const allyInfectShapeType = allyCfg.infectShapeType || (allyCfg.infectSquares ? 'square' : null);
      const allyCanInfect = Boolean(allyInfectShapeType && ally.weaponSys);

      if (!ally.isDowned) {
        // 8a. Standing Ally vs Shapes
        const nearbyShapes = _shapeGrid.query(ally.x, ally.y, ally.radius || 25, _queryBufShapes);
        for (let i = 0; i < nearbyShapes.length; i++) {
          const shape = nearbyShapes[i];
          if (shape.dead) continue;
          const dx = shape.x - ally.x;
          const dy = shape.y - ally.y;
          const minDist = ally.radius + shape.radius;
          if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) continue;
          const distSq = dx * dx + dy * dy;
          if (distSq < minDist * minDist) {
            const dist = Math.sqrt(distSq) || 0.001;
            const overlap = minDist - dist;
            const nx = dx / dist;
            const ny = dy / dist;

            if (allyCanInfect && shape.type === allyInfectShapeType && ally.weaponSys.getLivingDroneCount() < (ally.weaponSys.maxDrones || 22)) {
              if (shape.ramDamage > 0) ally.takeDamage(shape.ramDamage, shape, waveMgr, allies);
              shape.kill();
              ally.weaponSys.spawnNecromancerDrone(ally, shape.x, shape.y, shape.angle);
              waveMgr.spawnShatterParticles(shape.x, shape.y, ally.fillColor, 5);
              continue;
            }

            const shapeWeight = shape.config.weight || 1.0;
            const baseRep = pCol.shapeRepulsionBase + overlap * pCol.shapeRepulsionOverlapFactor;
            const aKbResist = Math.max(0, Math.min(0.9, allyCfg?.knockbackResistance || 0));
            const aPush = (pCol.shapePlayerPushFactor / (1.0 + allyBodyDmgStat * 0.1)) * (1.0 - aKbResist * 0.5);
            const sPush = (1.0 - pCol.shapePlayerPushFactor) / shapeWeight;

            ally.vx -= nx * baseRep * aPush * dt;
            ally.vy -= ny * baseRep * aPush * dt;
            shape.vx += nx * baseRep * sPush * dt;
            shape.vy += ny * baseRep * sPush * dt;

            shape.takeDamage(allyRamShape * pCol.shapeRamDamageMultiplier * dt);
            if (shape.ramDamage > 0) {
              ally.takeDamage(shape.ramDamage, shape, waveMgr, allies);
            }
            if (shape.dead) {
              if (waveMgr.onAllyKilledShape) {
                waveMgr.onAllyKilledShape(ally, shape, false);
              } else {
                waveMgr.score += shape.xp;
              }
              waveMgr.spawnShatterParticles(shape.x, shape.y, shape.color, CONFIG.VFX.shapeShatterCount);
            }
          }
        }

        // 8b. Standing Ally vs Enemies
        const nearbyEnemies = _enemyGrid.query(ally.x, ally.y, ally.radius || 25, _queryBufEnemies);
        for (let i = 0; i < nearbyEnemies.length; i++) {
          const enemy = nearbyEnemies[i];
          if (enemy.dead) continue;

          if (!this.testEntityCollision(ally, enemy, _colOut)) continue;
          const { overlap, nx, ny } = _colOut;

          const enemyWeight = enemy.config.weight || 1.5;
          const enemyRep = pCol.enemyRepulsionBase + overlap * pCol.enemyRepulsionOverlapFactor;
          const allyKbResist = Math.max(0, Math.min(0.9, allyCfg?.knockbackResistance || 0));
          const isDashingSmasher = (ally.dashTimer || 0) > 0 && isSmasherDashUnit(ally.activeChassis, allyCfg);
          const dashKbMult = isDashingSmasher ? 0.35 : 1.0;
          const rawAllyPush = enemy.isBoss ? Math.max(pCol.enemyPlayerPushFactor, 0.72) : pCol.enemyPlayerPushFactor;
          const allyPush = rawAllyPush * (1.0 - allyKbResist) * dashKbMult;
          const enemyPush = (1.0 - pCol.enemyPlayerPushFactor) / enemyWeight;

          ally.vx -= nx * enemyRep * allyPush * dt;
          ally.vy -= ny * enemyRep * allyPush * dt;
          enemy.vx += nx * enemyRep * enemyPush * dt;
          enemy.vy += ny * enemyRep * enemyPush * dt;

          ally.takeDamage(enemy.damage, enemy, waveMgr, allies);
          if (enemy.config && enemy.config.dieOnPlayerHit) {
            enemy.kill();
          } else {
            const masteryDmgMult = this.getEnemyDamageMultiplier(waveMgr, enemy);
            const dashRamMult = isDashingSmasher ? (enemy.isBoss ? 2.0 : 1.75) : 1.0;
            enemy.takeDamage(allyRamTank * dashRamMult * pCol.enemyRamDamageMultiplier * masteryDmgMult * dt);
          }
          if (enemy.dead) {
            this.recordEnemyKill(waveMgr, enemy, {
              isPlayer: false,
              name: ally.name || 'Ally'
            });
            if (waveMgr.onAllyKilledEnemy) {
              waveMgr.onAllyKilledEnemy(ally, enemy);
            } else {
              waveMgr.score += this.getEnemyXpAward(waveMgr, enemy);
            }
            waveMgr.spawnShatterParticles(enemy.x, enemy.y, enemy.color, CONFIG.VFX.enemyShatterCount);
            AllyCommunicationSystem.onEnemyKilled(ally, allies, primaryHuman, enemy);
          }
        }

        // 8c. Soft Separation with Standing Humans & Other Standing Allies
        for (let hIdx = 0; hIdx < standingHumans.length; hIdx++) {
          this.resolveCircleOverlap(standingHumans[hIdx].unit, ally, 0.25, 0.75);
        }
        for (let bIdx = aIdx + 1; bIdx < allies.length; bIdx++) {
          const allyB = allies[bIdx];
          if (allyB && !allyB.dead && !allyB.destroyed && !allyB.isDying && !allyB.isDowned) {
            this.resolveCircleOverlap(ally, allyB, 0.5, 0.5);
          }
        }
      }

      // 8d. Ally Projectiles & Drones vs Shapes, Enemies, Enemy Bullets
      const aProjs = ally.weaponSys?.projectiles || [];
      const aDrones = ally.weaponSys?.drones || [];
      const aPreLen = aProjs.length;
      if (enemyBullets.length > 0 && enemyBulletGridCount !== enemyBullets.length) {
        rebuildEnemyBulletGrid();
        enemyBulletGridCount = enemyBullets.length;
      }

      for (let pass = 0; pass < 2; pass++) {
        const unitList = pass === 0 ? aProjs : aDrones;
        const listLen = pass === 0 ? aPreLen : unitList.length;
        for (let i = 0; i < listLen; i++) {
          const proj = unitList[i];
          if (proj.dead) continue;

          if (proj.isHealing) {
            ensureHealLists();
            this.applyHealingBulletContacts(waveMgr, proj, _healUnitsScratch, _healObjectsScratch, 0.42, null, ally, _healObjectOwnersScratch);
            continue;
          }

          let allyBouncedThisFrame = false;

          const nearbyShapes = _shapeGrid.query(proj.x, proj.y, proj.radius || 10, _queryBufShapes);
          for (let j = 0; j < nearbyShapes.length; j++) {
            const shape = nearbyShapes[j];
            if (shape.dead || proj.dead) continue;
            if (proj.isChainBounce && (proj._lastChainTarget === shape || (proj._chainHitSet && proj._chainHitSet.has(shape) && proj.chainTarget !== shape))) continue;
            const dx = proj.x - shape.x;
            const dy = proj.y - shape.y;
            const minDist = proj.radius + shape.radius;
            if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) continue;
            if (dx * dx + dy * dy < minDist * minDist) {
              const isNecroHit = allyCanInfect && proj.isNecromancerDrone && shape.type === allyInfectShapeType;
              shape.takeDamage(proj.damage);
              const noDrain = Boolean(shape.config && shape.config.noBulletDrain);
              const aShapeDrain = noDrain ? 0 : (isNecroHit ? 1.0 : shapePenDrain);
              if (proj.isChainBounce) {
                allyBouncedThisFrame = this.handleChainBounceImpact(waveMgr, proj, shape, proj.x, proj.y, enemies, shapes, aShapeDrain);
              } else if (!noDrain) {
                proj.takePenetrationDamage(aShapeDrain);
                proj.applyCenterRepulsion(shape.x, shape.y, dt, repelStrength);
              }
              const shapeWeight = shape.config.weight || 1.0;
              const bSpeed = Math.hypot(proj.vx, proj.vy) || 1;
              shape.vx += ((proj.vx / bSpeed) * 55) / shapeWeight;
              shape.vy += ((proj.vy / bSpeed) * 55) / shapeWeight;

              if (shape.dead) {
                const infected = isNecroHit && ally.weaponSys.spawnNecromancerDrone(ally, shape.x, shape.y, shape.angle);
                if (infected) {
                  waveMgr.spawnShatterParticles(shape.x, shape.y, ally.fillColor || shape.color, 5);
                  if (waveMgr.onAllyKilledShape) {
                    waveMgr.onAllyKilledShape(ally, shape, true);
                  }
                } else {
                  if (waveMgr.onAllyKilledShape) {
                    waveMgr.onAllyKilledShape(ally, shape, false);
                  } else {
                    waveMgr.score += shape.xp;
                  }
                  waveMgr.spawnShatterParticles(shape.x, shape.y, shape.color, CONFIG.VFX.shapeShatterCount);
                }
              }

              if (allyBouncedThisFrame) break;
            }
          }

          if (proj.dead || allyBouncedThisFrame) continue;

          const nearbyEnemies = _enemyGrid.query(proj.x, proj.y, proj.radius || 10, _queryBufEnemies);
          for (let j = 0; j < nearbyEnemies.length; j++) {
            const enemy = nearbyEnemies[j];
            if (enemy.dead || proj.dead) continue;
            if (proj.isChainBounce && (proj._lastChainTarget === enemy || (proj._chainHitSet && proj._chainHitSet.has(enemy) && proj.chainTarget !== enemy))) continue;

            const isProjectileInst = proj instanceof Projectile;
            const canBossParryProj = isProjectileInst && proj.damage > 0 && !proj.isTrap && !proj.isSetTrap;
            if (isProjectileInst && proj.damage > 0 && enemy.config?.orbitShield) {
              const sCfg = enemy.config.orbitShield;
              const maxShieldReach = (enemy.radius || 25) * ((sCfg.ringRadiusMultiplier ?? 1.88) + (sCfg.nodeRadiusMultiplier ?? 0.50)) + (proj.radius || 0);
              if (Math.abs(proj.x - enemy.x) < maxShieldReach && Math.abs(proj.y - enemy.y) < maxShieldReach) {
                _bossParryOptsScratch.player = primaryHuman;
                _bossParryOptsScratch.allies = friendlyTargetAllies;
                _bossParryOptsScratch.preserveSpeed = Boolean(enemy.config.parryPreserveSpeed);
                _bossParryOptsScratch.fillColor = enemy.color;
                _bossParryOptsScratch.strokeColor = enemy.stroke;
                if (this.deflectProjectileWithOrbitShield(waveMgr, enemy, enemy.config, proj, enemyBullets, _bossParryOptsScratch)) {
                  break;
                }
              }
            }

            if (!this.testEntityCollision(enemy, proj, _colOut)) continue;

            if (canBossParryProj && (enemy.dashTimer || 0) > 0 && enemy.config?.canDashParry) {
              const nx = _colOut.nx || 1;
              const ny = _colOut.ny || 0;
              const spawnX = enemy.x + nx * (enemy.radius + (proj.radius || 0) + 1.5);
              const spawnY = enemy.y + ny * (enemy.radius + (proj.radius || 0) + 1.5);
              this.parryEnemyBullet(waveMgr, enemy, proj, enemyBullets, spawnX, spawnY, nx, ny, {
                targetMode: 'friendly',
                player: primaryHuman,
                allies: friendlyTargetAllies,
                preserveSpeed: Boolean(enemy.config.parryPreserveSpeed),
                fillColor: enemy.color,
                strokeColor: enemy.stroke
              });
              break;
            }

            const masteryDmgMult = this.getEnemyDamageMultiplier(waveMgr, enemy);
            enemy.takeDamage(proj.damage * masteryDmgMult);
            const aEnemyDrain = enemyPenDrain + (enemy.damage || 0) * bulletVsBodyDmgScale;
            if (proj.isChainBounce) {
              allyBouncedThisFrame = this.handleChainBounceImpact(waveMgr, proj, enemy, proj.x, proj.y, enemies, shapes, aEnemyDrain);
            } else {
              proj.takePenetrationDamage(aEnemyDrain);
              if (isPolygonBoss(enemy)) {
                proj.applyCenterRepulsion(proj.x - _colOut.nx, proj.y - _colOut.ny, dt, repelStrength + 10);
              } else {
                proj.applyCenterRepulsion(enemy.x, enemy.y, dt, repelStrength + 10);
              }
            }
            if (Math.random() < 0.3) {
              const impact = getProjectileEnemyImpactPoint(enemy, proj, _colOut);
              waveMgr.spawnShatterParticles(impact.x, impact.y, enemy.color, CONFIG.VFX.impactParticleCount);
            }
            if (enemy.dead) {
              this.recordEnemyKill(waveMgr, enemy, {
                isPlayer: false,
                name: ally.name || 'Ally'
              });
              if (waveMgr.onAllyKilledEnemy) {
                waveMgr.onAllyKilledEnemy(ally, enemy);
              } else {
                waveMgr.score += this.getEnemyXpAward(waveMgr, enemy);
              }
              waveMgr.spawnShatterParticles(enemy.x, enemy.y, enemy.color, CONFIG.VFX.enemyShatterCount);
              AllyCommunicationSystem.onEnemyKilled(ally, allies, primaryHuman, enemy);
            }

            if (allyBouncedThisFrame) break;
          }

          if (proj.dead) continue;

          if (enemyBullets.length > 0) {
            const nearbyEB = _enemyBulletGrid.query(proj.x, proj.y, proj.radius || 10, _queryBufEnemyBullets);
            for (let j = 0; j < nearbyEB.length; j++) {
              const enemyProj = nearbyEB[j];
              if (enemyProj.dead || proj.dead || enemyProj.damage <= 0) continue;
              const dx = proj.x - enemyProj.x;
              const dy = proj.y - enemyProj.y;
              const minDist = proj.radius + enemyProj.radius;
              if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) continue;
              if (dx * dx + dy * dy < minDist * minDist) {
                const allyDrain = bulletVsBulletDrain + (enemyProj.damage || 0) * bulletVsBulletDmgScale;
                const enemyDrain = bulletVsBulletDrain + (proj.damage || 0) * bulletVsBulletDmgScale;
                proj.takePenetrationDamage(allyDrain);
                enemyProj.takePenetrationDamage(enemyDrain);
                proj.applyCenterRepulsion(enemyProj.x, enemyProj.y, dt, 120);
                waveMgr.spawnShatterParticles(proj.x, proj.y, '#ffffff', 2);
              }
            }
          }
        }
      }

      for (let i = 0; i < aPreLen; i++) {
        const p = aProjs[i];
        if (p && p.dead && !p.hasDetonated && p.detonateConfig?.onDestroy) {
          p.detonate(aProjs, { allowDead: true });
        }
      }
    }

    // Trigger detonation for enemy missiles destroyed during collisions (e.g., Howitzer Firework)
    for (let i = 0; i < preCollisionEnemyBulletLen; i++) {
      const ep = enemyBullets[i];
      if (ep && ep.dead && !ep.hasDetonated && ep.detonateConfig?.onDestroy) {
        ep.detonate(enemyBullets, { allowDead: true });
      }
    }
  }

  static applyHealingBulletContacts(waveMgr, proj, targetUnits, targetObjects, scoreScale = 1.0, healerEntry = null, excludeOwnerUnit = null, objectOwners = null) {
    if (!proj || proj.dead) return;
    const healedSet = proj._healedEntities || (proj._healedEntities = new Set());
    const wCfg = CONFIG.WEAPONS || {};
    const healTankPenCost = wCfg.healTankPenetrationCost ?? 2.0;
    const healObjPenCost = wCfg.healObjectPenetrationCost ?? 1.2;

    if (targetUnits && targetUnits.length > 0) {
      for (let i = 0; i < targetUnits.length; i++) {
        const unit = targetUnits[i];
        if (!unit || unit === excludeOwnerUnit || unit.dead || unit.destroyed || unit.isDying || unit.isDowned || proj.dead) continue;
        if (!Number.isFinite(unit.maxHp) || unit.hp >= unit.maxHp - 0.01) continue;
        if (healedSet.has(unit)) continue;

        const dx = proj.x - unit.x;
        const dy = proj.y - unit.y;
        const minDist = proj.radius + (unit.radius || 25);
        if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) continue;
        if (dx * dx + dy * dy >= minDist * minDist) continue;

        healedSet.add(unit);
        const potentialHeal = Math.max(2, (proj.damage || 7) * 1.6 + (proj.penetration || 2) * 1.8);
        const missingHp = unit.maxHp - unit.hp;
        const actualHealed = Math.min(missingHp, potentialHeal);
        unit.hp = Math.min(unit.maxHp, unit.hp + actualHealed);

        const costRatio = Math.max(0.25, Math.min(1.0, actualHealed / potentialHeal));
        proj.takePenetrationDamage(healTankPenCost * costRatio);

        if (scoreScale > 0 && actualHealed > 0) {
          const pts = Math.max(1, Math.round(actualHealed * 1.2 * scoreScale));
          if (healerEntry && waveMgr.onHumanHealScore) {
            waveMgr.onHumanHealScore(healerEntry, pts);
          } else {
            waveMgr.score += pts;
          }
        }
        waveMgr.spawnShatterParticles(unit.x, unit.y, '#4ade80', 4);
      }
    }

    if (targetObjects && targetObjects.length > 0 && !proj.dead) {
      for (let i = 0; i < targetObjects.length; i++) {
        const obj = targetObjects[i];
        if (!obj || (excludeOwnerUnit && objectOwners && objectOwners[i] === excludeOwnerUnit) || obj.dead || proj.dead || obj.isHealing) continue;
        if (!Number.isFinite(obj.maxPenetration) || obj.penetration >= obj.maxPenetration - 0.01) continue;
        if (healedSet.has(obj)) continue;

        const dx = proj.x - obj.x;
        const dy = proj.y - obj.y;
        const minDist = proj.radius + (obj.radius || 9);
        if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) continue;
        if (dx * dx + dy * dy >= minDist * minDist) continue;

        healedSet.add(obj);
        const potentialPenHeal = Math.max(0.5, (proj.damage || 7) * 0.35 + (proj.penetration || 2) * 0.45);
        const missingPen = obj.maxPenetration - obj.penetration;
        const actualPenHeal = Math.min(missingPen, potentialPenHeal);
        obj.penetration = Math.min(obj.maxPenetration, obj.penetration + actualPenHeal);

        const costRatio = Math.max(0.25, Math.min(1.0, actualPenHeal / potentialPenHeal));
        proj.takePenetrationDamage(healObjPenCost * costRatio);

        if (scoreScale > 0 && actualPenHeal > 0) {
          const pts = Math.max(1, Math.round(actualPenHeal * 3.0 * scoreScale));
          if (healerEntry && waveMgr.onHumanHealScore) {
            waveMgr.onHumanHealScore(healerEntry, pts);
          } else {
            waveMgr.score += pts;
          }
        }
        waveMgr.spawnShatterParticles(obj.x, obj.y, '#4ade80', 2);
      }
    }
  }

  static findNextChainTarget(proj, originX, originY, enemies, shapes) {
    if (proj && typeof proj.findNextChainTarget === 'function') {
      return proj.findNextChainTarget(originX, originY, enemies, shapes);
    }
    return null;
  }

  static handleChainBounceImpact(waveMgr, proj, target, impactX, impactY, enemies, shapes, fallbackDrain) {
    if (!proj || proj.dead) return false;
    const hitSet = proj._chainHitSet || (proj._chainHitSet = new Set());
    hitSet.add(target);
    proj._chainHasBounced = true;
    proj._lastChainTarget = target;
    if (proj.chainTarget === target) {
      proj.chainTarget = null;
    }

    if (fallbackDrain > 0) {
      const bounceDrain = fallbackDrain * (proj.chainPenDrainMult ?? 0.22);
      proj.takePenetrationDamage(bounceDrain);
    }
    if (proj.dead) {
      return false;
    }

    const canKeepBouncing = proj.chainUnlimitedBounces || proj.chainBouncesRemaining > 0;
    if (canKeepBouncing) {
      const nextTarget = this.findNextChainTarget(proj, impactX, impactY, enemies, shapes);
      if (nextTarget) {
        if (!proj.chainUnlimitedBounces) {
          proj.chainBouncesRemaining -= 1;
        }
        proj.chainTarget = nextTarget;

        const minBounceSpd = proj.chainMinBounceSpeed || 620;
        const maxChainSpd = proj.chainMaxSpeed || Math.max(1150, (proj.initialSpeed || proj.speed || 300) * 1.9);
        const nextSpeed = Math.min(maxChainSpd, Math.max(minBounceSpd, (proj.speed || 300) * (proj.chainSpeedBoost || 1.16)));
        proj.speed = nextSpeed;
        proj.damage = Math.max(proj.chainMinDamage || 1, proj.damage * (proj.chainDamageRetain || 0.94));
        proj.lifetime = Math.max(proj.lifetime, 1.35);

        const dx = nextTarget.x - proj.x;
        const dy = nextTarget.y - proj.y;
        const dist = Math.hypot(dx, dy) || 1;
        proj.currentAngle = Math.atan2(dy, dx);
        proj.targetAngle = proj.currentAngle;
        proj.vx = (dx / dist) * nextSpeed;
        proj.vy = (dy / dist) * nextSpeed;
        return true;
      }
    }

    proj.chainTarget = null;
    proj.kill();
    return false;
  }
}
