import { CONFIG, GLOSSARY_MILESTONES, getEnemyMasteryReward, getEnemyMasteryBonuses, fillOrbitShieldNodes } from '../core/config.js';
import { getCustomPartWorldPose } from '../core/customTanks.js';
import { EnemyCommunicationSystem, AMMO_RACK_CHANCE } from '../entities/enemy.js';
import { AllyCommunicationSystem } from '../entities/allyComms.js';
import { Projectile, WEAPON_TYPE, createAmmoRackExplosionBullet } from '../entities/weapons.js';
import { SpatialHashGrid } from './spatialGrid.js';

function matchesInfectShape(shapeType, infectShapeType) {
  if (!shapeType || !infectShapeType) return false;
  const baseType = String(shapeType).replace(/^(?:beta|alpha|omega)_/, '');
  if (Array.isArray(infectShapeType)) {
    return infectShapeType.includes(shapeType) || infectShapeType.includes(baseType);
  }
  return shapeType === infectShapeType || baseType === infectShapeType;
}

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



const _shapeGrid = new SpatialHashGrid(200);
const _enemyGrid = new SpatialHashGrid(200);
const _enemyBulletGrid = new SpatialHashGrid(200);

function getProjectileShapeImpactPoint(shape, projectile, out = _impactOut) {
  const shapeRadius = shape.radius || 0;
  const offsetX = projectile.x - shape.x;
  const offsetY = projectile.y - shape.y;
  const velX = projectile.vx || 0;
  const velY = projectile.vy || 0;
  const speed = Math.hypot(velX, velY);

  // If a fast projectile already penetrated past the center, snap the spark back to its entry side.
  if (
    shapeRadius > 0 &&
    speed > 1 &&
    (offsetX * velX + offsetY * velY > 0) &&
    (offsetX * offsetX + offsetY * offsetY < shapeRadius * shapeRadius)
  ) {
    out.x = shape.x - (velX / speed) * shapeRadius;
    out.y = shape.y - (velY / speed) * shapeRadius;
    return out;
  }

  const dist = Math.hypot(offsetX, offsetY);
  if (dist > 0.0001 && shapeRadius > 0) {
    out.x = shape.x + (offsetX / dist) * shapeRadius;
    out.y = shape.y + (offsetY / dist) * shapeRadius;
  } else {
    out.x = projectile.x;
    out.y = projectile.y;
  }
  return out;
}

function getProjectileEnemyImpactPoint(enemy, projectile, collision, out = _impactOut) {
  const enemyRadius = enemy.radius || 0;
  const offsetX = projectile.x - enemy.x;
  const offsetY = projectile.y - enemy.y;
  const velX = projectile.vx || 0;
  const velY = projectile.vy || 0;
  const speed = Math.hypot(velX, velY);

  if (
    !isPolygonBoss(enemy) &&
    enemyRadius > 0 &&
    speed > 1 &&
    (offsetX * velX + offsetY * velY > 0) &&
    (offsetX * offsetX + offsetY * offsetY < enemyRadius * enemyRadius)
  ) {
    out.x = enemy.x - (velX / speed) * enemyRadius;
    out.y = enemy.y - (velY / speed) * enemyRadius;
    return out;
  }

  if (Number.isFinite(collision?.contactX) && Number.isFinite(collision?.contactY)) {
    out.x = collision.contactX;
    out.y = collision.contactY;
    return out;
  }

  const dist = Math.hypot(offsetX, offsetY);
  if (dist > 0.0001 && enemyRadius > 0) {
    out.x = enemy.x + (offsetX / dist) * enemyRadius;
    out.y = enemy.y + (offsetY / dist) * enemyRadius;
  } else {
    out.x = projectile.x;
    out.y = projectile.y;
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

function isBreakableTree(shape) {
  return Boolean(
    shape &&
    (shape.isTree || shape.config?.isTree) &&
    !(shape.isIndestructible || shape.config?.isIndestructible)
  );
}

function breakTreeOnContact(waveMgr, shape) {
  shape.takeDamage(Math.max((shape.hp || 0) + 10, 1000));
  if (shape.dead) {
    waveMgr.spawnShatterParticles(shape.x, shape.y, shape.color, CONFIG.VFX.shapeShatterCount);
    if (shape.config?.leafParticleColor) {
      waveMgr.spawnShatterParticles(shape.x, shape.y, shape.config.leafParticleColor, Math.max(8, CONFIG.VFX.shapeShatterCount));
    }
    return true;
  }
  return false;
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
 * Tests overlap between a circle and a rotated regular convex polygon.
 * On collision, writes the outward normal (nx, ny) pointing from the polygon toward the circle.
 */
function testCircleVsRegularPolygon(
  circleX,
  circleY,
  circleRadius,
  polyX,
  polyY,
  polyRadius,
  sides,
  polyAngle,
  out
) {
  const deltaX = circleX - polyX;
  const deltaY = circleY - polyY;
  const maxReach = circleRadius + polyRadius;

  if (Math.abs(deltaX) >= maxReach || Math.abs(deltaY) >= maxReach) {
    out.collided = false;
    return false;
  }
  if (deltaX * deltaX + deltaY * deltaY >= maxReach * maxReach) {
    out.collided = false;
    return false;
  }

  // Transform the circle center into the polygon's unrotated local space.
  const cosAngle = Math.cos(polyAngle);
  const sinAngle = Math.sin(polyAngle);
  const localX = deltaX * cosAngle + deltaY * sinAngle;
  const localY = -deltaX * sinAngle + deltaY * cosAngle;

  const angleStep = (Math.PI * 2) / sides;
  const cosStep = Math.cos(angleStep);
  const sinStep = Math.sin(angleStep);

  let vertAx = polyRadius;
  let vertAy = 0;
  let centerInsidePoly = true;
  let shallowestInsideDist = -Infinity;
  let shallowestNormalX = 1;
  let shallowestNormalY = 0;

  let closestDistSq = Infinity;
  let closestPointX = polyRadius;
  let closestPointY = 0;
  let closestDeltaX = 0;
  let closestDeltaY = 0;
  let closestEdgeNormalX = 1;
  let closestEdgeNormalY = 0;

  for (let i = 0; i < sides; i++) {
    let vertBx;
    let vertBy;
    if (i === sides - 1) {
      vertBx = polyRadius;
      vertBy = 0;
    } else {
      vertBx = vertAx * cosStep - vertAy * sinStep;
      vertBy = vertAx * sinStep + vertAy * cosStep;
    }

    const edgeX = vertBx - vertAx;
    const edgeY = vertBy - vertAy;
    const edgeLengthSq = edgeX * edgeX + edgeY * edgeY;
    const edgeLength = Math.sqrt(edgeLengthSq) || 1;
    const edgeNormalX = edgeY / edgeLength;
    const edgeNormalY = -edgeX / edgeLength;

    const signedEdgeDist = (localX - vertAx) * edgeNormalX + (localY - vertAy) * edgeNormalY;
    if (signedEdgeDist > 0) {
      centerInsidePoly = false;
    }
    if (signedEdgeDist > shallowestInsideDist) {
      shallowestInsideDist = signedEdgeDist;
      shallowestNormalX = edgeNormalX;
      shallowestNormalY = edgeNormalY;
    }

    let edgeFraction = edgeLengthSq > 0
      ? ((localX - vertAx) * edgeX + (localY - vertAy) * edgeY) / edgeLengthSq
      : 0;
    if (edgeFraction < 0) edgeFraction = 0;
    else if (edgeFraction > 1) edgeFraction = 1;

    const pointOnEdgeX = vertAx + edgeFraction * edgeX;
    const pointOnEdgeY = vertAy + edgeFraction * edgeY;
    const fromEdgeX = localX - pointOnEdgeX;
    const fromEdgeY = localY - pointOnEdgeY;
    const distSq = fromEdgeX * fromEdgeX + fromEdgeY * fromEdgeY;

    if (distSq < closestDistSq) {
      closestDistSq = distSq;
      closestPointX = pointOnEdgeX;
      closestPointY = pointOnEdgeY;
      closestDeltaX = fromEdgeX;
      closestDeltaY = fromEdgeY;
      closestEdgeNormalX = edgeNormalX;
      closestEdgeNormalY = edgeNormalY;
    }

    vertAx = vertBx;
    vertAy = vertBy;
  }

  let localNormalX;
  let localNormalY;
  let overlap;
  let contactLocalX;
  let contactLocalY;

  if (centerInsidePoly) {
    overlap = circleRadius - shallowestInsideDist;
    localNormalX = shallowestNormalX;
    localNormalY = shallowestNormalY;
    contactLocalX = localX - shallowestInsideDist * shallowestNormalX;
    contactLocalY = localY - shallowestInsideDist * shallowestNormalY;
  } else {
    if (closestDistSq >= circleRadius * circleRadius) {
      out.collided = false;
      return false;
    }
    const dist = Math.sqrt(closestDistSq);
    overlap = circleRadius - dist;
    if (dist > 0.000001) {
      localNormalX = closestDeltaX / dist;
      localNormalY = closestDeltaY / dist;
    } else {
      localNormalX = closestEdgeNormalX;
      localNormalY = closestEdgeNormalY;
    }
    contactLocalX = closestPointX;
    contactLocalY = closestPointY;
  }

  // Rotate the normal and contact point back into world space.
  out.collided = true;
  out.overlap = overlap;
  out.nx = localNormalX * cosAngle - localNormalY * sinAngle;
  out.ny = localNormalX * sinAngle + localNormalY * cosAngle;
  out.contactX = polyX + contactLocalX * cosAngle - contactLocalY * sinAngle;
  out.contactY = polyY + contactLocalX * sinAngle + contactLocalY * cosAngle;
  return true;
}

/**
 * Separating Axis Theorem (SAT) overlap test for two convex regular polygons.
 */
function testRegularPolygonVsPolygon(polyA, polyB, out) {
  const deltaX = polyB.x - polyA.x;
  const deltaY = polyB.y - polyA.y;
  const maxReach = (polyA.radius || 0) + (polyB.radius || 0);
  if (
    Math.abs(deltaX) >= maxReach ||
    Math.abs(deltaY) >= maxReach ||
    (deltaX * deltaX + deltaY * deltaY >= maxReach * maxReach)
  ) {
    out.collided = false;
    return false;
  }

  const countA = fillWorldPolygonVertices(polyA, _vertsA);
  const countB = fillWorldPolygonVertices(polyB, _vertsB);
  let smallestOverlap = Infinity;
  let bestNormalX = 1;
  let bestNormalY = 0;

  const testPolygonAxes = (vertices, vertexCount) => {
    for (let i = 0; i < vertexCount; i++) {
      const start = vertices[i];
      const end = vertices[(i + 1) % vertexCount];
      const edgeX = end.x - start.x;
      const edgeY = end.y - start.y;
      const edgeLength = Math.hypot(edgeX, edgeY);
      if (edgeLength < 0.000001) continue;

      const axisX = edgeY / edgeLength;
      const axisY = -edgeX / edgeLength;

      let minA = Infinity;
      let maxA = -Infinity;
      for (let k = 0; k < countA; k++) {
        const projection = _vertsA[k].x * axisX + _vertsA[k].y * axisY;
        if (projection < minA) minA = projection;
        if (projection > maxA) maxA = projection;
      }

      let minB = Infinity;
      let maxB = -Infinity;
      for (let k = 0; k < countB; k++) {
        const projection = _vertsB[k].x * axisX + _vertsB[k].y * axisY;
        if (projection < minB) minB = projection;
        if (projection > maxB) maxB = projection;
      }

      const axisOverlap = Math.min(maxA, maxB) - Math.max(minA, minB);
      if (axisOverlap <= 0) return false;
      if (axisOverlap < smallestOverlap) {
        smallestOverlap = axisOverlap;
        bestNormalX = axisX;
        bestNormalY = axisY;
      }
    }
    return true;
  };

  if (!testPolygonAxes(_vertsA, countA) || !testPolygonAxes(_vertsB, countB)) {
    out.collided = false;
    return false;
  }

  if (deltaX * bestNormalX + deltaY * bestNormalY < 0) {
    bestNormalX = -bestNormalX;
    bestNormalY = -bestNormalY;
  }

  out.collided = true;
  out.overlap = smallestOverlap;
  out.nx = bestNormalX;
  out.ny = bestNormalY;
  out.contactX = (polyA.x + polyB.x) * 0.5;
  out.contactY = (polyA.y + polyB.y) * 0.5;
  return true;
}

const _obbA = { cx: 0, cy: 0, cos: 1, sin: 0, halfL: 0, halfW: 0 };
const _obbB = { cx: 0, cy: 0, cos: 1, sin: 0, halfL: 0, halfW: 0 };

function fillOBB(entity, out) {
  const box = entity && entity._hullHitbox;
  if (!box) return false;
  const r = entity.radius || 25;
  const angle = Number.isFinite(entity.hullAngle) ? entity.hullAngle : (entity.angle || 0);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const ox = (box.offsetX || 0) * r;
  const oy = (box.offsetY || 0) * r;
  out.cx = entity.x + ox * cos - oy * sin;
  out.cy = entity.y + ox * sin + oy * cos;
  out.cos = cos;
  out.sin = sin;
  out.halfL = (box.halfLength || 1) * r;
  out.halfW = (box.halfWidth || 1) * r;
  return true;
}

function getBroadphaseRadius(entity) {
  const r = entity?.radius || 25;
  const box = entity?._hullHitbox;
  if (!box) return r;
  const reachX = Math.abs(box.offsetX || 0) + (box.halfLength || 1);
  const reachY = Math.abs(box.offsetY || 0) + (box.halfWidth || 1);
  return Math.hypot(reachX, reachY) * r;
}

// Tests circle (cx, cy, cr) vs oriented box; writes normal pointing FROM box TOWARD circle.
function testCircleVsOBB(cx, cy, cr, obb, out) {
  const rx = cx - obb.cx;
  const ry = cy - obb.cy;
  const lx = rx * obb.cos + ry * obb.sin;
  const ly = -rx * obb.sin + ry * obb.cos;

  const clx = Math.max(-obb.halfL, Math.min(obb.halfL, lx));
  const cly = Math.max(-obb.halfW, Math.min(obb.halfW, ly));
  const dx = lx - clx;
  const dy = ly - cly;
  const distSq = dx * dx + dy * dy;

  if (distSq >= cr * cr) {
    out.collided = false;
    return false;
  }

  let lnx, lny, overlap, lcx, lcy;
  if (distSq > 0.0001) {
    const dist = Math.sqrt(distSq);
    lnx = dx / dist;
    lny = dy / dist;
    overlap = cr - dist;
    lcx = clx;
    lcy = cly;
  } else {
    // Circle center is inside the box — push out to the nearest outer face
    const penL = obb.halfL - Math.abs(lx);
    const penW = obb.halfW - Math.abs(ly);
    if (penW <= penL) {
      lnx = 0;
      lny = ly >= 0 ? 1 : -1;
      overlap = penW + cr;
      lcx = lx;
      lcy = lny * obb.halfW;
    } else {
      lnx = lx >= 0 ? 1 : -1;
      lny = 0;
      overlap = penL + cr;
      lcx = lnx * obb.halfL;
      lcy = ly;
    }
  }

  out.collided = true;
  out.overlap = overlap;
  out.nx = lnx * obb.cos - lny * obb.sin;
  out.ny = lnx * obb.sin + lny * obb.cos;
  out.contactX = obb.cx + lcx * obb.cos - lcy * obb.sin;
  out.contactY = obb.cy + lcx * obb.sin + lcy * obb.cos;
  return true;
}

// 4-axis SAT test between two oriented boxes; writes normal pointing FROM a TOWARD b.
function testOBBVsOBB(a, b, out) {
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  const axesX = [a.cos, -a.sin, b.cos, -b.sin];
  const axesY = [a.sin, a.cos, b.sin, b.cos];

  let minOverlap = Infinity;
  let bestNx = 1;
  let bestNy = 0;

  for (let i = 0; i < 4; i++) {
    const ax = axesX[i];
    const ay = axesY[i];
    const projA = a.halfL * Math.abs(ax * a.cos + ay * a.sin) + a.halfW * Math.abs(-ax * a.sin + ay * a.cos);
    const projB = b.halfL * Math.abs(ax * b.cos + ay * b.sin) + b.halfW * Math.abs(-ax * b.sin + ay * b.cos);
    const dist = Math.abs(dx * ax + dy * ay);
    const overlap = projA + projB - dist;
    if (overlap <= 0) {
      out.collided = false;
      return false;
    }
    if (overlap < minOverlap) {
      minOverlap = overlap;
      const sign = (dx * ax + dy * ay) >= 0 ? 1 : -1;
      bestNx = ax * sign;
      bestNy = ay * sign;
    }
  }

  out.collided = true;
  out.overlap = minOverlap;
  out.nx = bestNx;
  out.ny = bestNy;
  out.contactX = (a.cx + b.cx) * 0.5;
  out.contactY = (a.cy + b.cy) * 0.5;
  return true;
}

function getPushRatios(entityA, entityB, multA = 1.0, multB = 1.0) {
  const wA = Math.max(0.1, entityA?._bodyWeight || 1.0) * multA;
  const wB = Math.max(0.1, entityB?._bodyWeight || 1.0) * multB;
  const total = wA + wB;
  return { pushA: wB / total, pushB: wA / total };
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
      if (killerInfo.isAlive !== false) {
        waveMgr.onPlayerAccountXp?.({
          kind: enemy.isBoss ? 'boss' : 'enemy',
          enemy,
          enemyXp: enemy.xp || enemy.config?.xp || 0,
          isBoss: Boolean(enemy.isBoss)
        });
      }
    } else if (enemy.isBoss) {
      waveMgr.onPlayerAccountXp?.({
        kind: 'boss',
        enemy,
        enemyXp: enemy.xp || enemy.config?.xp || 0,
        isBoss: true
      });
    }

    if (enemy.isBoss) {
      waveMgr.onBossDefeated?.(enemy, killerInfo);
    }
  }

  static notifyRareShapeDestroyed(waveMgr, shape, killerEntry = null, isAlly = false) {
    if (!shape || shape.rareToastRecorded) return;
    if (shape.isSolidWall || shape.config?.isSolidWall) return;
    const shapeCfg = shape.config || CONFIG.SHAPES?.types?.[shape.type];
    const mutation = (shape.mutation && shape.mutation !== 'crasher' && CONFIG.SHAPES?.mutations?.[shape.mutation]) ? shape.mutation : null;
    const isRareVariant = Boolean(shapeCfg && (shapeCfg.shapeVariant === 'alpha' || shapeCfg.shapeVariant === 'omega'));
    if (!mutation && !isRareVariant) return;
    shape.rareToastRecorded = true;
    waveMgr?.onRareShapeDestroyed?.(shape, killerEntry, Boolean(isAlly), mutation, Boolean(shape.isCrasher));
  }

  static recordShapeKill(waveMgr, shape, killerEntry = null, isRam = false) {
    if (!shape || shape.achievementKillRecorded) return;
    const isWall = Boolean(shape.isSolidWall || shape.config?.isSolidWall);
    if (isWall && !isBreakableTree(shape)) return;
    shape.achievementKillRecorded = true;
    const unlocked = waveMgr?.storage?.recordShapeKill?.(shape.type || 'square', Boolean(isRam), {
      mutation: (shape.mutation && shape.mutation !== 'crasher') ? shape.mutation : null,
      isCrasher: Boolean(shape.isCrasher || shape.mutation === 'crasher')
    });
    if (unlocked?.length) {
      waveMgr.onAchievementsUnlocked?.(unlocked);
    }
    if (isWall) return;
    const killerUnit = killerEntry?.unit || killerEntry?.player || null;
    const isAlive = killerUnit
      ? (!killerUnit.dead && !killerUnit.destroyed && !killerUnit.isDying && !killerUnit.isDowned && !killerUnit.isSpectating && killerUnit.hp > 0)
      : true;
    if (isAlive) {
      waveMgr?.onPlayerAccountXp?.({
        kind: 'shape',
        shape,
        shapeType: shape.type || 'square',
        shapeXp: shape.xp ?? shape.config?.xp ?? 0,
        mutation: (shape.mutation && shape.mutation !== 'crasher') ? shape.mutation : null
      });
    }
    this.notifyRareShapeDestroyed(waveMgr, shape, killerEntry, false);
  }

  /**
   * Tests overlap between entities a and b, using accurate regular polygon collision for polygon bosses
   * and oriented rectangular hull collision for heavy custom hulls (e.g., Reinhard).
   * On collision, writes normal (nx, ny) pointing FROM a TOWARD b, overlap depth, and contact point.
   */
  static testEntityCollision(a, b, out = _overlapOut) {
    const hasObbA = fillOBB(a, _obbA);
    const hasObbB = fillOBB(b, _obbB);
    if (hasObbA && hasObbB) {
      return testOBBVsOBB(_obbA, _obbB, out);
    }
    if (hasObbA) {
      return testCircleVsOBB(b.x, b.y, b.radius || 0, _obbA, out);
    }
    if (hasObbB) {
      const hit = testCircleVsOBB(a.x, a.y, a.radius || 0, _obbB, out);
      if (hit) {
        out.nx = -out.nx;
        out.ny = -out.ny;
      }
      return hit;
    }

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
          innerRadiusRatio: bullet.innerRadiusRatio ?? (bullet.sides === 3 ? 0.28 : (bullet.sides === 4 ? 0.36 : 0.45)),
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
        innerRadiusRatio: bullet.innerRadiusRatio ?? ((bullet.sides ?? 3) === 3 ? 0.28 : ((bullet.sides ?? 3) === 4 ? 0.36 : 0.45)),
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
    if (!unit || !unitCfg || (!unitCfg.orbitShield && !unitCfg.extraOrbitShields?.length) || !bullet || bullet.dead) return false;
    const isTrapProj = Boolean(bullet.isTrap || bullet.isSetTrap);
    if ((bullet.parryGraceTimer || 0) > 0 && bullet.lastParryOwner === unit) return false;
    const shields = [
      ...(unitCfg.orbitShield ? [unitCfg.orbitShield] : []),
      ...(Array.isArray(unitCfg.extraOrbitShields) ? unitCfg.extraOrbitShields : [])
    ];
    for (let sIdx = 0; sIdx < shields.length; sIdx++) {
      const shieldCfg = shields[sIdx];
      if (!shieldCfg) continue;
      const shieldNodes = fillOrbitShieldNodes({ orbitShield: shieldCfg }, unit.x, unit.y, unit.radius, unit.outerArmorTime || 0, _shieldNodesScratch);
      if (shieldNodes.length === 0) continue;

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

        // Boss orbit shields parry 100% by default; player/ally shields (Pion/Revolutioner) default to 1/5 chance.
        const defaultParryChance = unitCfg.isBoss ? 1 : 0.2;
        const parryChance = Math.max(0, Math.min(1, shieldCfg.parryChance ?? defaultParryChance));
        if (parryChance < 1) {
          if (bullet._failedOrbitShields && bullet._failedOrbitShields.has(unit)) {
            return false;
          }
          if (Math.random() >= parryChance) {
            if (!bullet._failedOrbitShields) {
              bullet._failedOrbitShields = new WeakSet();
            }
            bullet._failedOrbitShields.add(unit);
            return false;
          }
        }

        const spawnX = node.x + nx * (minDist + 1.5);
        const spawnY = node.y + ny * (minDist + 1.5);

        return this.parryEnemyBullet(waveMgr, unit, bullet, targetProjectiles, spawnX, spawnY, nx, ny, options);
      }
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
      const infectShapeType = cCfg
        ? ((Array.isArray(cCfg.necromancerInfectShapes) && cCfg.necromancerInfectShapes.length > 0)
            ? cCfg.necromancerInfectShapes
            : (cCfg.infectShapeType || (cCfg.infectSquares ? 'square' : null)))
        : null;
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
      if (h.unit) {
        h.unit._hullHitbox = cCfg.hullHitbox || null;
        h.unit._bodyWeight = cCfg.bodyWeight || 1.0;
      }
      if (isStanding) standingHumans.push(hp);
    }
    humanProps.length = humans.length;
    for (let i = 0; i < allies.length; i++) {
      const a = allies[i];
      if (!a) continue;
      const aCfg = CONFIG.CHASSIS[a.activeChassis] || CONFIG.CHASSIS.basic;
      a._hullHitbox = aCfg.hullHitbox || null;
      a._bodyWeight = aCfg.bodyWeight || 1.0;
    }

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
      if (!s || s.dead || s.isPassable || s.config?.isPassable) continue;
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

      const hBroadphase = getBroadphaseRadius(hUnit);
      const nearbyShapes = _shapeGrid.query(hUnit.x, hUnit.y, hBroadphase, _queryBufShapes);
      for (let i = 0; i < nearbyShapes.length; i++) {
        const shape = nearbyShapes[i];
        if (shape.dead || shape.isPassable || shape.config?.isPassable) continue;

        if (!this.testEntityCollision(hUnit, shape, _colOut)) continue;
        const { overlap, nx, ny } = _colOut;

        if (shape.isSolidWall || shape.config?.isSolidWall) {
          const hCfg = CONFIG.CHASSIS[hChassisKey] || CONFIG.CHASSIS.basic;
          if (hCfg?.breaksTreesOnContact && isBreakableTree(shape)) {
            if (breakTreeOnContact(waveMgr, shape)) {
              this.recordShapeKill(waveMgr, shape, hp.entry, true);
              waveMgr.onHumanKilledShape?.(hp.entry, shape, false, true);
            }
            continue;
          }
          hUnit.x -= nx * overlap;
          hUnit.y -= ny * overlap;
          const inwardVel = (hUnit.vx || 0) * nx + (hUnit.vy || 0) * ny;
          if (inwardVel > 0) {
            hUnit.vx -= nx * inwardVel;
            hUnit.vy -= ny * inwardVel;
          }
          continue;
        }

        const infectOnBody = hp.canNecromancerInfect &&
          matchesInfectShape(shape.type, hp.infectShapeType) &&
          hWeapon.getLivingNecromancerDroneCount() < (hWeapon.maxDrones || 22);

        if (infectOnBody) {
          if (shape.ramDamage > 0) {
            hUnit.takeDamage(shape.ramDamage, hChassisKey, shape);
          }
          const infected = hWeapon.spawnNecromancerDrone(hUnit, shape.x, shape.y, shape.angle, null, 0, shape.radius);
          shape.kill(Boolean(infected));
          if (!infected) {
            waveMgr.spawnShatterParticles(shape.x, shape.y, shape.color, CONFIG.VFX.shapeShatterCount);
          }
          this.recordShapeKill(waveMgr, shape, hp.entry, true);
          if (waveMgr.onHumanKilledShape) {
            waveMgr.onHumanKilledShape(hp.entry, shape, Boolean(infected), true);
          }
          continue;
        }

        const shapeWeight = shape.config.weight || 1.0;
        const hWeight = Math.max(1.0, hUnit._bodyWeight || 1.0);
        const baseRepulsion = pCol.shapeRepulsionBase + overlap * pCol.shapeRepulsionOverlapFactor;
        const hKbResist = Math.max(0, Math.min(0.9, hp.chassisConfig?.knockbackResistance || 0));
        const playerPushFactor = (pCol.shapePlayerPushFactor / (1.0 + (hp.bodyDmgStat * 0.1))) * (1.0 - hKbResist * 0.5) / Math.sqrt(hWeight);
        const heavyShoveMult = hWeight > 1 ? Math.min(2.2, 1.0 + (hWeight - 1) * 0.08) : 1.0;
        const shapePushFactor = ((1.0 - pCol.shapePlayerPushFactor) / shapeWeight) * heavyShoveMult;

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

      // 2. HUMAN vs ENEMIES
      const nearbyEnemies = _enemyGrid.query(hUnit.x, hUnit.y, hBroadphase, _queryBufEnemies);
      for (let i = 0; i < nearbyEnemies.length; i++) {
        const enemy = nearbyEnemies[i];
        if (enemy.dead) continue;

        if (!this.testEntityCollision(hUnit, enemy, _colOut)) continue;
        const { overlap, nx, ny, contactX, contactY } = _colOut;

        const enemyWeight = enemy.config.weight || 1.5;
        const hWeight = Math.max(1.0, hUnit._bodyWeight || 1.0);
        const heavyShoveMult = hWeight > 1 ? Math.min(2.2, 1.0 + (hWeight - 1) * 0.08) : 1.0;
        const enemyRepulsion = pCol.enemyRepulsionBase + overlap * pCol.enemyRepulsionOverlapFactor;
        const hKbResist = Math.max(0, Math.min(0.9, hp.chassisConfig?.knockbackResistance || 0));
        const isDashingSmasher = (hUnit.dashTimer || 0) > 0 && isSmasherDashUnit(hChassisKey, hp.chassisConfig);
        const dashKbMult = isDashingSmasher ? 0.35 : 1.0;
        const rawPlayerPush = enemy.isBoss ? Math.max(pCol.enemyPlayerPushFactor, 0.72) : pCol.enemyPlayerPushFactor;
        const enemyPlayerPush = rawPlayerPush * (1.0 - hKbResist) * dashKbMult;
        const enemyPushFactor = ((1.0 - pCol.enemyPlayerPushFactor) / enemyWeight) * heavyShoveMult;

        hUnit.vx -= nx * enemyRepulsion * enemyPlayerPush * dt;
        hUnit.vy -= ny * enemyRepulsion * enemyPlayerPush * dt;

        enemy.vx += nx * enemyRepulsion * enemyPushFactor * dt;
        enemy.vy += ny * enemyRepulsion * enemyPushFactor * dt;

        const skipDamageComms = (hUnit.dashTimer || 0) > 0 || (hUnit.iFrameTimer || 0) > 0 || Boolean(hUnit.godMode);
        hUnit.takeDamage(enemy.damage, hChassisKey, enemy);
        if (enemy.config && enemy.config.dieOnPlayerHit && (enemy.spawnIFrameTimer || 0) <= 0) {
          enemy.kill();
        } else {
          const masteryDmgMult = this.getEnemyDamageMultiplier(waveMgr, enemy);
          const dashRamMult = isDashingSmasher ? (enemy.isBoss ? 2.0 : 1.75) : 1.0;
          enemy.takeDamage(hp.ramDamage * dashRamMult * pCol.enemyRamDamageMultiplier * masteryDmgMult * dt);
        }
        if (!skipDamageComms) {
          EnemyCommunicationSystem.onPlayerDamaged(enemies, enemy, true);
          AllyCommunicationSystem.onPlayerDamaged(hUnit, allies, true);
        }

        if (Math.random() < 0.35) {
          const partX = isPolygonBoss(enemy) ? contactX : (enemy.x - nx * enemy.radius);
          const partY = isPolygonBoss(enemy) ? contactY : (enemy.y - ny * enemy.radius);
          waveMgr.spawnShatterParticles(partX, partY, enemy.color, 3);
        }

        if (enemy.dead) {
          this.recordEnemyKill(waveMgr, enemy, {
            isPlayer: true,
            isRam: true,
            isAlive: Boolean(hUnit && !hUnit.dead && !hUnit.destroyed && !hUnit.isDying && !hUnit.isDowned && !hUnit.isSpectating && hUnit.hp > 0),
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

      // 2a. CUSTOM BODY PARTS (Hitbox & Aura mechanics from Tank Editor)
      const customParts = hp.chassisConfig?.customParts;
      if (Array.isArray(customParts) && customParts.length > 0) {
        this._resolveHumanCustomParts(waveMgr, hp, enemyBullets, allies, dt);
      }
    }

    // 2b. STANDING HUMAN vs STANDING HUMAN SOFT SEPARATION (weight-aware) & CONTACT HEALING
    for (let i = 0; i < standingHumans.length; i++) {
      for (let j = i + 1; j < standingHumans.length; j++) {
        const hA = standingHumans[i];
        const hB = standingHumans[j];
        const { pushA, pushB } = getPushRatios(hA.unit, hB.unit);
        this.resolveCircleOverlap(hA.unit, hB.unit, pushA, pushB);
        if (hA.chassisConfig?.contactHealPerSec > 0) {
          this.applyContactHealing(waveMgr, hA.unit, hA.chassisConfig, hA.entry?.stats || hA.unit.stats, hB.unit, dt, hA.entry);
        }
        if (hB.chassisConfig?.contactHealPerSec > 0) {
          this.applyContactHealing(waveMgr, hB.unit, hB.chassisConfig, hB.entry?.stats || hB.unit.stats, hA.unit, dt, hB.entry);
        }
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
        if (shape.dead || shape.isPassable || shape.config?.isPassable) continue;
        if (
          enemy.isBoss &&
          !enemy.isDying &&
          isBreakableTree(shape)
        ) {
          if (this.testEntityCollision(enemy, shape, _colOut)) {
            breakTreeOnContact(waveMgr, shape);
          }
          continue;
        }
        if (shape.isSolidWall || shape.config?.isSolidWall) {
          const col = this.resolveCircleOverlap(enemy, shape, 1.0, 0.0);
          if (col.collided) {
            const inwardVel = (enemy.vx || 0) * col.nx + (enemy.vy || 0) * col.ny;
            if (inwardVel > 0) {
              enemy.vx -= col.nx * inwardVel;
              enemy.vy -= col.ny * inwardVel;
            }
          }
        } else if (enemy.isBoss) {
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
      if (!shapeA || shapeA.dead || shapeA.isPassable || shapeA.config?.isPassable) continue;
      const wallA = Boolean(shapeA.isSolidWall || shapeA.config?.isSolidWall);
      const weightA = shapeA.config.weight || 1.0;
      const idxA = shapeA._physIdx;
      const nearbyShapes = _shapeGrid.query(shapeA.x, shapeA.y, shapeA.radius || 25, _queryBufShapes);

      for (let j = 0; j < nearbyShapes.length; j++) {
        const shapeB = nearbyShapes[j];
        if (!shapeB || shapeB.dead || shapeB._physIdx <= idxA || shapeB.isPassable || shapeB.config?.isPassable) continue;
        const wallB = Boolean(shapeB.isSolidWall || shapeB.config?.isSolidWall);
        if (wallA && wallB) continue;

        const minDist = shapeA.radius + shapeB.radius;
        if (Math.abs(shapeB.x - shapeA.x) >= minDist || Math.abs(shapeB.y - shapeA.y) >= minDist) continue;

        let pushA, pushB;
        if (wallA) {
          pushA = 0.0;
          pushB = 1.0;
        } else if (wallB) {
          pushA = 1.0;
          pushB = 0.0;
        } else {
          const weightB = shapeB.config.weight || 1.0;
          const totalWeight = weightA + weightB;
          pushA = weightB / totalWeight;
          pushB = weightA / totalWeight;
        }

        const col = this.resolveCircleOverlap(shapeA, shapeB, pushA, pushB);
        if (col.collided) {
          const rvx = shapeB.vx - shapeA.vx;
          const rvy = shapeB.vy - shapeA.vy;
          const normalVel = rvx * col.nx + rvy * col.ny;

          if (normalVel < 0) {
            const restitution = 0.5;
            const impulse = -(1 + restitution) * normalVel / ((wallA || wallB) ? 1 : 2);
            if (!wallA) {
              shapeA.vx -= col.nx * impulse * pushA;
              shapeA.vy -= col.ny * impulse * pushA;
            }
            if (!wallB) {
              shapeB.vx += col.nx * impulse * pushB;
              shapeB.vy += col.ny * impulse * pushB;
            }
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
      if (!hp.weaponSys) continue;
      enemyBulletGridCount = this._resolveFriendlyProjectilesAndDrones(
        waveMgr,
        dt,
        hp.unit,
        hp.weaponSys,
        enemies,
        shapes,
        enemyBullets,
        primaryHuman,
        friendlyTargetAllies,
        allies,
        shapePenDrain,
        enemyPenDrain,
        bulletVsBodyDmgScale,
        bulletVsBulletDrain,
        bulletVsBulletDmgScale,
        repelStrength,
        ensureHealLists,
        rebuildEnemyBulletGrid,
        enemyBulletGridCount,
        hp.canNecromancerInfect,
        hp.infectShapeType,
        hp.entry,
        true
      );
    }

    // 7. ENEMY PROJECTILES vs HUMANS, ALLIES & SHAPES
    for (let i = 0; i < enemyBullets.length; i++) {
      const bullet = enemyBullets[i];
      if (bullet.dead) continue;
      if (bullet.isHealing) {
        this.applyHealingBulletContacts(waveMgr, bullet, enemies, null, 0, null, bullet.owner || null, null);
        continue;
      }
      if (bullet.damage <= 0) continue;

      if (bullet.isAmmoRackExplosion) {
        const hitSet = bullet._hitSet || (bullet._hitSet = new Set());
        const expR = bullet.radius || 20;
        const bx = bullet.x;
        const by = bullet.y;
        const src = bullet.explosionSource || null;

        // Damage standing humans
        for (let hIdx = 0; hIdx < standingHumans.length; hIdx++) {
          const hp = standingHumans[hIdx];
          const hu = hp.unit;
          if (!hu || hu === src || hitSet.has(hu)) continue;
          const dx = hu.x - bx;
          const dy = hu.y - by;
          const minDist = expR + (hu.radius || 25);
          if (dx * dx + dy * dy <= minDist * minDist) {
            hitSet.add(hu);
            hu.takeDamage(bullet.damage, hp.chassisKey, src);
            const d = Math.hypot(dx, dy) || 1;
            hu.vx = (hu.vx || 0) + (dx / d) * 260;
            hu.vy = (hu.vy || 0) + (dy / d) * 260;
            waveMgr.spawnShatterParticles(hu.x, hu.y, '#ff7b29', 6);
            AllyCommunicationSystem.onPlayerDamaged(hu, allies, false);
          }
        }

        // Damage standing allies
        for (let aIdx = 0; aIdx < allies.length; aIdx++) {
          const ally = allies[aIdx];
          if (!ally || ally === src || ally.dead || ally.destroyed || ally.isDying || ally.isDowned || hitSet.has(ally)) continue;
          const dx = ally.x - bx;
          const dy = ally.y - by;
          const minDist = expR + (ally.radius || 25);
          if (dx * dx + dy * dy <= minDist * minDist) {
            hitSet.add(ally);
            ally.takeDamage(bullet.damage, src, waveMgr, allies);
            const d = Math.hypot(dx, dy) || 1;
            ally.vx = (ally.vx || 0) + (dx / d) * 260;
            ally.vy = (ally.vy || 0) + (dy / d) * 260;
            waveMgr.spawnShatterParticles(ally.x, ally.y, '#ff7b29', 6);
          }
        }

        // Damage living enemies
        for (let eIdx = 0; eIdx < enemies.length; eIdx++) {
          const en = enemies[eIdx];
          if (!en || en === src || en.dead || en.destroyed || en.isDying || hitSet.has(en)) continue;
          const dx = en.x - bx;
          const dy = en.y - by;
          const minDist = expR + (en.radius || 24);
          if (dx * dx + dy * dy <= minDist * minDist) {
            hitSet.add(en);
            en.takeDamage(bullet.damage);
            const d = Math.hypot(dx, dy) || 1;
            en.vx = (en.vx || 0) + (dx / d) * 240;
            en.vy = (en.vy || 0) + (dy / d) * 240;
            waveMgr.spawnShatterParticles(en.x, en.y, '#ff7b29', 6);
            if (en.dead) {
              waveMgr.spawnShatterParticles(en.x, en.y, en.color, CONFIG.VFX.enemyShatterCount);
            }
          }
        }

        // Damage nearby shapes
        const expShapes = _shapeGrid.query(bx, by, expR, _queryBufShapes);
        for (let sIdx = 0; sIdx < expShapes.length; sIdx++) {
          const shape = expShapes[sIdx];
          if (!shape || shape.dead || shape.isPassable || shape.config?.isPassable || shape.isIndestructible || shape.config?.isIndestructible || hitSet.has(shape)) continue;
          const dx = shape.x - bx;
          const dy = shape.y - by;
          const minDist = expR + (shape.radius || 20);
          if (dx * dx + dy * dy <= minDist * minDist) {
            hitSet.add(shape);
            shape.takeDamage(bullet.damage);
            if (!shape.isSolidWall && !shape.config?.isSolidWall) {
              const d = Math.hypot(dx, dy) || 1;
              const weight = shape.config?.weight || 1.0;
              shape.vx = (shape.vx || 0) + ((dx / d) * 180) / weight;
              shape.vy = (shape.vy || 0) + ((dy / d) * 180) / weight;
            }
            waveMgr.spawnShatterParticles(shape.x, shape.y, shape.color, 3);
          }
        }
        continue;
      }

      let hitHuman = false;
      for (let hIdx = 0; hIdx < standingHumans.length; hIdx++) {
        const hp = standingHumans[hIdx];
        const hProjs = hp.weaponSys?.projectiles || [];
        if (this._resolveEnemyBulletVsUnit(
          waveMgr,
          dt,
          bullet,
          hp.unit,
          hProjs,
          hp.chassisKey,
          hp.chassisConfig,
          hp.ramDamage,
          enemies,
          allies,
          enemyPenDrain,
          bulletVsBodyDmgScale,
          repelStrength,
          true
        )) {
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
        if (this._resolveEnemyBulletVsUnit(
          waveMgr,
          dt,
          bullet,
          ally,
          allyProjectiles,
          ally.activeChassis,
          allyCfg,
          -1,
          enemies,
          allies,
          enemyPenDrain,
          bulletVsBodyDmgScale,
          repelStrength,
          false
        )) {
          hitAlly = true;
          break;
        }
      }
      if (hitAlly) continue;

      const nearbyShapesEB = _shapeGrid.query(bullet.x, bullet.y, bullet.radius || 10, _queryBufShapes);
      for (let j = 0; j < nearbyShapesEB.length; j++) {
        const shape = nearbyShapesEB[j];
        if (shape.dead || bullet.dead || shape.isPassable || shape.config?.isPassable) continue;

        const dx = bullet.x - shape.x;
        const dy = bullet.y - shape.y;
        const minDist = bullet.radius + shape.radius;
        if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) continue;

        if (dx * dx + dy * dy < minDist * minDist) {
          if (shape.isIndestructible || shape.config?.isIndestructible) {
            if (bullet.isTrap) {
              const dist = Math.hypot(dx, dy) || 0.001;
              const nx = dx / dist;
              const ny = dy / dist;
              const overlap = minDist - dist;
              bullet.x += nx * overlap;
              bullet.y += ny * overlap;
              const vn = (bullet.vx || 0) * nx + (bullet.vy || 0) * ny;
              if (vn < 0) {
                bullet.vx -= nx * vn;
                bullet.vy -= ny * vn;
              }
            } else {
              const impact = getProjectileShapeImpactPoint(shape, bullet);
              waveMgr.spawnShatterParticles(impact.x, impact.y, shape.color, 2);
              bullet.kill();
            }
            continue;
          }

          shape.takeDamage(bullet.damage);

          if (!(shape.config && shape.config.noBulletDrain)) {
            bullet.takePenetrationDamage(shapePenDrain);
            bullet.applyCenterRepulsion(shape.x, shape.y, dt, repelStrength);
          }

          const isSolidWall = Boolean(shape.isSolidWall || shape.config?.isSolidWall);

          if (Math.random() < 0.3) {
            const impact = getProjectileShapeImpactPoint(shape, bullet);
            waveMgr.spawnShatterParticles(impact.x, impact.y, shape.color, 2);
            if (shape.config?.leafParticleColor && Math.random() < 0.55) {
              waveMgr.spawnShatterParticles(impact.x, impact.y, shape.config.leafParticleColor, 1);
            }
          }

          if (!isSolidWall) {
            const shapeWeight = shape.config.weight || 1.0;
            const bSpeed = Math.hypot(bullet.vx, bullet.vy) || 1;
            shape.vx += ((bullet.vx / bSpeed) * 45) / shapeWeight;
            shape.vy += ((bullet.vy / bSpeed) * 45) / shapeWeight;
          }

          if (shape.dead) {
            waveMgr.spawnShatterParticles(shape.x, shape.y, shape.color, CONFIG.VFX.shapeShatterCount);
            if (shape.config?.leafParticleColor) {
              waveMgr.spawnShatterParticles(shape.x, shape.y, shape.config.leafParticleColor, Math.max(8, CONFIG.VFX.shapeShatterCount));
            }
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
        const allyBroadphase = getBroadphaseRadius(ally);
        const allyWeight = Math.max(1.0, ally._bodyWeight || 1.0);
        const allyHeavyShoveMult = allyWeight > 1 ? Math.min(2.2, 1.0 + (allyWeight - 1) * 0.08) : 1.0;

        // 8a. Standing Ally vs Shapes
        const nearbyShapes = _shapeGrid.query(ally.x, ally.y, allyBroadphase, _queryBufShapes);
        for (let i = 0; i < nearbyShapes.length; i++) {
          const shape = nearbyShapes[i];
          if (shape.dead || shape.isPassable || shape.config?.isPassable) continue;
          if (!this.testEntityCollision(ally, shape, _colOut)) continue;
          const { overlap, nx, ny } = _colOut;

          if (shape.isSolidWall || shape.config?.isSolidWall) {
            if (allyCfg?.breaksTreesOnContact && isBreakableTree(shape)) {
              if (breakTreeOnContact(waveMgr, shape)) {
                waveMgr.onAllyKilledShape?.(ally, shape, false);
              }
              continue;
            }
            ally.x -= nx * overlap;
            ally.y -= ny * overlap;
            const inwardVel = (ally.vx || 0) * nx + (ally.vy || 0) * ny;
            if (inwardVel > 0) {
              ally.vx -= nx * inwardVel;
              ally.vy -= ny * inwardVel;
            }
            continue;
          }

          if (allyCanInfect && shape.type === allyInfectShapeType && ally.weaponSys.getLivingNecromancerDroneCount() < (ally.weaponSys.maxDrones || 22)) {
            if (shape.ramDamage > 0) ally.takeDamage(shape.ramDamage, shape, waveMgr, allies);
            const infected = ally.weaponSys.spawnNecromancerDrone(ally, shape.x, shape.y, shape.angle, null, 0, shape.radius);
            shape.kill(Boolean(infected));
            if (!infected) {
              waveMgr.spawnShatterParticles(shape.x, shape.y, shape.color, CONFIG.VFX.shapeShatterCount);
            }
            this.notifyRareShapeDestroyed(waveMgr, shape, ally, true);
            waveMgr.onAllyKilledShape?.(ally, shape, Boolean(infected));
            continue;
          }

          const shapeWeight = shape.config.weight || 1.0;
          const baseRep = pCol.shapeRepulsionBase + overlap * pCol.shapeRepulsionOverlapFactor;
          const aKbResist = Math.max(0, Math.min(0.9, allyCfg?.knockbackResistance || 0));
          const aPush = (pCol.shapePlayerPushFactor / (1.0 + allyBodyDmgStat * 0.1)) * (1.0 - aKbResist * 0.5) / Math.sqrt(allyWeight);
          const sPush = ((1.0 - pCol.shapePlayerPushFactor) / shapeWeight) * allyHeavyShoveMult;

          ally.vx -= nx * baseRep * aPush * dt;
          ally.vy -= ny * baseRep * aPush * dt;
          shape.vx += nx * baseRep * sPush * dt;
          shape.vy += ny * baseRep * sPush * dt;

          shape.takeDamage(allyRamShape * pCol.shapeRamDamageMultiplier * dt);
          if (shape.ramDamage > 0) {
            ally.takeDamage(shape.ramDamage, shape, waveMgr, allies);
          }
          if (shape.dead) {
            this.notifyRareShapeDestroyed(waveMgr, shape, ally, true);
            if (waveMgr.onAllyKilledShape) {
              waveMgr.onAllyKilledShape(ally, shape, false);
            } else {
              waveMgr.score += shape.xp;
            }
            waveMgr.spawnShatterParticles(shape.x, shape.y, shape.color, CONFIG.VFX.shapeShatterCount);
          }
        }

        // 8b. Standing Ally vs Enemies
        const nearbyEnemies = _enemyGrid.query(ally.x, ally.y, allyBroadphase, _queryBufEnemies);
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
          const enemyPush = ((1.0 - pCol.enemyPlayerPushFactor) / enemyWeight) * allyHeavyShoveMult;

          ally.vx -= nx * enemyRep * allyPush * dt;
          ally.vy -= ny * enemyRep * allyPush * dt;
          enemy.vx += nx * enemyRep * enemyPush * dt;
          enemy.vy += ny * enemyRep * enemyPush * dt;

          ally.takeDamage(enemy.damage, enemy, waveMgr, allies);
          if (enemy.config && enemy.config.dieOnPlayerHit && (enemy.spawnIFrameTimer || 0) <= 0) {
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

        // 8c. Soft Separation with Standing Humans & Other Standing Allies (weight-aware) & Contact Healing
        for (let hIdx = 0; hIdx < standingHumans.length; hIdx++) {
          const hp = standingHumans[hIdx];
          const humanMult = ally.activeChassis === 'gustav'
            ? (12.0 * Math.max(1.0, ally._bodyWeight || 1.0))
            : 3.0;
          const { pushA, pushB } = getPushRatios(hp.unit, ally, humanMult, 1.0);
          this.resolveCircleOverlap(hp.unit, ally, pushA, pushB);
          if (hp.chassisConfig?.contactHealPerSec > 0) {
            this.applyContactHealing(waveMgr, hp.unit, hp.chassisConfig, hp.entry?.stats || hp.unit.stats, ally, dt, hp.entry);
          }
          if (allyCfg?.contactHealPerSec > 0) {
            this.applyContactHealing(waveMgr, ally, allyCfg, ally.stats, hp.unit, dt, null);
          }
        }
        for (let bIdx = aIdx + 1; bIdx < allies.length; bIdx++) {
          const allyB = allies[bIdx];
          if (allyB && !allyB.dead && !allyB.destroyed && !allyB.isDying && !allyB.isDowned) {
            const { pushA, pushB } = getPushRatios(ally, allyB);
            this.resolveCircleOverlap(ally, allyB, pushA, pushB);
            if (allyCfg?.contactHealPerSec > 0) {
              this.applyContactHealing(waveMgr, ally, allyCfg, ally.stats, allyB, dt, null);
            }
            const allyBCfg = CONFIG.CHASSIS[allyB.activeChassis] || CONFIG.CHASSIS.basic;
            if (allyBCfg?.contactHealPerSec > 0) {
              this.applyContactHealing(waveMgr, allyB, allyBCfg, allyB.stats, ally, dt, null);
            }
          }
        }
      }

      // 8d. Ally Projectiles & Drones vs Shapes, Enemies, Enemy Bullets
      if (ally.weaponSys) {
        const allyInfectShapeType = allyCfg.infectShapeType || (allyCfg.infectSquares ? 'square' : null);
        const allyCanInfect = Boolean(allyInfectShapeType && ally.weaponSys);
        enemyBulletGridCount = this._resolveFriendlyProjectilesAndDrones(
          waveMgr,
          dt,
          ally,
          ally.weaponSys,
          enemies,
          shapes,
          enemyBullets,
          primaryHuman,
          friendlyTargetAllies,
          allies,
          shapePenDrain,
          enemyPenDrain,
          bulletVsBodyDmgScale,
          bulletVsBulletDrain,
          bulletVsBulletDmgScale,
          repelStrength,
          ensureHealLists,
          rebuildEnemyBulletGrid,
          enemyBulletGridCount,
          allyCanInfect,
          allyInfectShapeType,
          null,
          false
        );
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

  static _resolveEnemyBulletVsUnit(waveMgr, dt, bullet, unit, unitProjs, chassisKey, chassisCfg, ramTankDamage, enemies, allies, enemyPenDrain, bulletVsBodyDmgScale, repelStrength, isHuman) {
    if ((chassisCfg?.orbitShield || chassisCfg?.extraOrbitShields?.length) && this.deflectProjectileWithOrbitShield(waveMgr, unit, chassisCfg, bullet, unitProjs)) {
      return true;
    }
    const dx = unit.x - bullet.x;
    const dy = unit.y - bullet.y;
    const minDist = getBroadphaseRadius(unit) + bullet.radius;
    if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) {
      return false;
    }
    if (!this.testEntityCollision(unit, bullet, _colOut)) {
      return false;
    }

    if ((unit.dashTimer || 0) > 0) {
      if (isSmasherDashUnit(chassisKey, chassisCfg)) {
        const dist = Math.hypot(dx, dy) || 0.001;
        const nx = -dx / dist;
        const ny = -dy / dist;
        if (bullet.isTrap || bullet.isSetTrap) {
          if (this.pushTrapWithUnitOrShield(waveMgr, unit, bullet, unitProjs, nx, ny, minDist, unit.x, unit.y, {
            pushSpeed: 240,
            convertToOwner: true
          })) {
            return true;
          }
        } else {
          const spawnX = unit.x + nx * (minDist + 1.5);
          const spawnY = unit.y + ny * (minDist + 1.5);
          this.parryEnemyBullet(waveMgr, unit, bullet, unitProjs, spawnX, spawnY, nx, ny);
          return true;
        }
      } else {
        // Non-Smasher universal dash grants clean damage immunity through incoming projectiles
        return false;
      }
    }

    const prevHp = unit.hp;
    const wasDowned = Boolean(unit.isDowned || unit.dead || unit.isDying);

    if (bullet.isTrap) {
      bullet.applyCenterRepulsion(unit.x, unit.y, dt, repelStrength + 10);
      if ((unit.iFrameTimer || 0) <= 0 && (unit.dashTimer || 0) <= 0) {
        const effRam = ramTankDamage >= 0
          ? ramTankDamage
          : (CONFIG.PLAYER.baseBodyDamageTanks + ((unit.stats?.bodyDamage || 0) * CONFIG.PLAYER.bodyDmgPerPointTank)) * (chassisCfg?.bodyDamageMultiplier || 1.0);
        bullet.takePenetrationDamage(enemyPenDrain + effRam * bulletVsBodyDmgScale);
        if (isHuman) {
          unit.takeDamage(bullet.damage, chassisKey, bullet.owner || null);
          EnemyCommunicationSystem.onPlayerDamaged(enemies, null, false);
          AllyCommunicationSystem.onPlayerDamaged(unit, allies, false);
        } else {
          unit.takeDamage(bullet.damage, bullet.owner || null, waveMgr, allies);
        }
        waveMgr.spawnShatterParticles(unit.x, unit.y, '#f14e54', CONFIG.VFX.playerDamageParticleCount);
      }
    } else {
      bullet.kill();
      if (isHuman) {
        unit.takeDamage(bullet.damage, chassisKey, bullet.owner || null);
        EnemyCommunicationSystem.onPlayerDamaged(enemies, null, false);
        AllyCommunicationSystem.onPlayerDamaged(unit, allies, false);
      } else {
        unit.takeDamage(bullet.damage, bullet.owner || null, waveMgr, allies);
      }
      waveMgr.spawnShatterParticles(unit.x, unit.y, '#f14e54', CONFIG.VFX.playerDamageParticleCount);
    }

    // 1 in 15 chance for ammo-rack explosion only when HP reaches 0 (normal death/down)
    if (
      prevHp > 0 &&
      !wasDowned &&
      (unit.hp <= 0 || unit.isDowned || unit.dead || unit.isDying) &&
      Math.random() < AMMO_RACK_CHANCE
    ) {
      const blastDamage = Math.max(45, Math.min(180, (unit.maxHp || 100) * 0.45));
      waveMgr.enemyBullets.push(createAmmoRackExplosionBullet(unit.x, unit.y, unit.radius || 25, blastDamage, unit));
      waveMgr.spawnShatterParticles(unit.x, unit.y, '#ff7b29', 16);
      waveMgr.spawnShatterParticles(unit.x, unit.y, '#3a3a3a', 10);
      waveMgr.onAmmoRackExplosion?.(unit);
    }
    return true;
  }

  static _resolveFriendlyProjectilesAndDrones(
    waveMgr,
    dt,
    ownerUnit,
    weaponSys,
    enemies,
    shapes,
    enemyBullets,
    primaryHuman,
    friendlyTargetAllies,
    allies,
    shapePenDrain,
    enemyPenDrain,
    bulletVsBodyDmgScale,
    bulletVsBulletDrain,
    bulletVsBulletDmgScale,
    repelStrength,
    ensureHealLists,
    rebuildEnemyBulletGrid,
    enemyBulletGridCount,
    canNecromancerInfect,
    infectShapeType,
    humanEntry,
    isHuman
  ) {
    const projs = weaponSys.projectiles || [];
    const drones = weaponSys.drones || [];
    const preCollisionProjLen = projs.length;
    const healScale = isHuman ? 1.0 : 0.42;
    const hitChance = isHuman ? 0.35 : 0.3;

    if (!isHuman && enemyBullets.length > 0 && enemyBulletGridCount !== enemyBullets.length) {
      rebuildEnemyBulletGrid();
      enemyBulletGridCount = enemyBullets.length;
    }

    for (let pass = 0; pass < 2; pass++) {
      const unitList = pass === 0 ? projs : drones;
      const listLen = pass === 0 ? preCollisionProjLen : unitList.length;
      for (let i = 0; i < listLen; i++) {
        const proj = unitList[i];
        if (proj.dead) continue;

        if (proj.isHealing) {
          ensureHealLists();
          this.applyHealingBulletContacts(waveMgr, proj, _healUnitsScratch, _healObjectsScratch, healScale, humanEntry, ownerUnit, _healObjectOwnersScratch);
          continue;
        }

        let bouncedThisFrame = false;

        const nearbyShapes = _shapeGrid.query(proj.x, proj.y, proj.radius || 10, _queryBufShapes);
        for (let j = 0; j < nearbyShapes.length; j++) {
          const shape = nearbyShapes[j];
          if (shape.dead || proj.dead || shape.isPassable || shape.config?.isPassable) continue;
          if (proj.isChainBounce && (proj._lastChainTarget === shape || (proj._chainHitSet && proj._chainHitSet.has(shape) && proj.chainTarget !== shape))) continue;

          const dx = proj.x - shape.x;
          const dy = proj.y - shape.y;
          const minDist = proj.radius + shape.radius;
          if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) continue;

          if (dx * dx + dy * dy < minDist * minDist) {
            if (shape.isIndestructible || shape.config?.isIndestructible) {
              if (pass === 1 || proj.isTrap) {
                const dist = Math.hypot(dx, dy) || 0.001;
                const nx = dx / dist;
                const ny = dy / dist;
                const overlap = minDist - dist;
                proj.x += nx * overlap;
                proj.y += ny * overlap;
                const vn = (proj.vx || 0) * nx + (proj.vy || 0) * ny;
                if (vn < 0) {
                  proj.vx -= nx * vn;
                  proj.vy -= ny * vn;
                }
                continue;
              }
              const impact = getProjectileShapeImpactPoint(shape, proj);
              waveMgr.spawnShatterParticles(impact.x, impact.y, shape.color, 2);
              proj.kill();
              break;
            }

            const isSolidWall = Boolean(shape.isSolidWall || shape.config?.isSolidWall);
            const isNecroInfectHit = !isSolidWall && canNecromancerInfect && (proj.isNecromancerDrone || proj.infectsShapes) && matchesInfectShape(shape.type, infectShapeType);
            const canBulletInfectConvert = Boolean(
              isNecroInfectHit &&
              proj.infectsShapes &&
              weaponSys.getLivingNecromancerDroneCount() < (weaponSys.maxDrones || 22)
            );
            shape.takeDamage(canBulletInfectConvert ? Math.max(proj.damage, shape.hp) : proj.damage);

            const noDrain = Boolean(shape.config && shape.config.noBulletDrain);
            const drain = noDrain ? 0 : (isNecroInfectHit ? 1.0 : shapePenDrain);
            if (proj.isChainBounce) {
              bouncedThisFrame = this.handleChainBounceImpact(waveMgr, proj, shape, proj.x, proj.y, enemies, shapes, drain);
            } else if (!noDrain) {
              proj.takePenetrationDamage(drain);
              proj.applyCenterRepulsion(shape.x, shape.y, dt, repelStrength);
            }

            if (!isSolidWall) {
              const shapeWeight = shape.config.weight || 1.0;
              const bSpeed = Math.hypot(proj.vx, proj.vy) || 1;
              const kbScale = proj.knockbackMult !== undefined ? proj.knockbackMult : 1.0;
              shape.vx += ((proj.vx / bSpeed) * 55 * kbScale) / shapeWeight;
              shape.vy += ((proj.vy / bSpeed) * 55 * kbScale) / shapeWeight;
            }

            let wasInfected = false;
            if (shape.dead) {
              if (!isSolidWall || isBreakableTree(shape)) {
                if (isHuman) this.recordShapeKill(waveMgr, shape, humanEntry);
                else if (!isSolidWall) this.notifyRareShapeDestroyed(waveMgr, shape, ownerUnit, true);
                wasInfected = Boolean(
                  !isSolidWall &&
                  isNecroInfectHit &&
                  weaponSys.spawnNecromancerDrone(ownerUnit, shape.x, shape.y, shape.angle, null, 0, shape.radius)
                );
                if (wasInfected) {
                  shape.kill(true);
                  if (isHuman) {
                    waveMgr.onHumanKilledShape?.(humanEntry, shape, true);
                  } else {
                    waveMgr.onAllyKilledShape?.(ownerUnit, shape, true);
                  }
                } else {
                  if (isHuman) {
                    if (waveMgr.onHumanKilledShape) waveMgr.onHumanKilledShape(humanEntry, shape, false);
                    else waveMgr.score += shape.xp;
                  } else {
                    if (waveMgr.onAllyKilledShape) waveMgr.onAllyKilledShape(ownerUnit, shape, false);
                    else waveMgr.score += shape.xp;
                  }
                }
              }
              if (!wasInfected) {
                waveMgr.spawnShatterParticles(shape.x, shape.y, shape.color, CONFIG.VFX.shapeShatterCount);
                if (shape.config?.leafParticleColor) {
                  waveMgr.spawnShatterParticles(shape.x, shape.y, shape.config.leafParticleColor, Math.max(8, CONFIG.VFX.shapeShatterCount));
                }
              }
            }

            if (!wasInfected && isHuman && Math.random() < 0.35) {
              const impact = getProjectileShapeImpactPoint(shape, proj);
              waveMgr.spawnShatterParticles(impact.x, impact.y, shape.color, CONFIG.VFX.impactParticleCount);
              if (shape.config?.leafParticleColor && Math.random() < 0.6) {
                waveMgr.spawnShatterParticles(impact.x, impact.y, shape.config.leafParticleColor, 1);
              }
            }

            if (bouncedThisFrame) break;
          }
        }

        if (proj.dead || bouncedThisFrame) continue;

        const nearbyEnemies = _enemyGrid.query(proj.x, proj.y, proj.radius || 10, _queryBufEnemies);
        for (let j = 0; j < nearbyEnemies.length; j++) {
          const enemy = nearbyEnemies[j];
          if (enemy.dead || proj.dead || (enemy.spawnIFrameTimer || 0) > 0) continue;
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
            _bossParryOptsScratch.player = primaryHuman;
            _bossParryOptsScratch.allies = friendlyTargetAllies;
            _bossParryOptsScratch.preserveSpeed = Boolean(enemy.config.parryPreserveSpeed);
            _bossParryOptsScratch.fillColor = enemy.color;
            _bossParryOptsScratch.strokeColor = enemy.stroke;
            this.parryEnemyBullet(waveMgr, enemy, proj, enemyBullets, spawnX, spawnY, nx, ny, _bossParryOptsScratch);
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

          if (Math.random() < hitChance) {
            const impact = getProjectileEnemyImpactPoint(enemy, proj, _colOut);
            waveMgr.spawnShatterParticles(impact.x, impact.y, enemy.color, CONFIG.VFX.impactParticleCount);
          }

          if (enemy.dead) {
            if (isHuman) {
              this.recordEnemyKill(waveMgr, enemy, {
                isPlayer: true,
                isAlive: Boolean(ownerUnit && !ownerUnit.dead && !ownerUnit.destroyed && !ownerUnit.isDying && !ownerUnit.isDowned && !ownerUnit.isSpectating && ownerUnit.hp > 0),
                playerId: humanEntry.id,
                name: humanEntry.name || ownerUnit.name || waveMgr.storage?.data?.playerName || 'Player'
              });
              if (waveMgr.onHumanKilledEnemy) waveMgr.onHumanKilledEnemy(humanEntry, enemy);
              else waveMgr.score += this.getEnemyXpAward(waveMgr, enemy);
              waveMgr.spawnShatterParticles(enemy.x, enemy.y, enemy.color, CONFIG.VFX.enemyShatterCount);
              AllyCommunicationSystem.onPlayerKilledEnemy(ownerUnit, enemy, allies);
            } else {
              this.recordEnemyKill(waveMgr, enemy, {
                isPlayer: false,
                name: ownerUnit.name || 'Ally'
              });
              if (waveMgr.onAllyKilledEnemy) waveMgr.onAllyKilledEnemy(ownerUnit, enemy);
              else waveMgr.score += this.getEnemyXpAward(waveMgr, enemy);
              waveMgr.spawnShatterParticles(enemy.x, enemy.y, enemy.color, CONFIG.VFX.enemyShatterCount);
              AllyCommunicationSystem.onEnemyKilled(ownerUnit, allies, primaryHuman, enemy);
            }
          }

          if (bouncedThisFrame) break;
        }
      }
    }

    if (enemyBullets.length > 0) {
      if (enemyBulletGridCount !== enemyBullets.length) {
        rebuildEnemyBulletGrid();
        enemyBulletGridCount = enemyBullets.length;
      }
      for (let pass = 0; pass < 2; pass++) {
        const unitList = pass === 0 ? projs : drones;
        const listLen = pass === 0 ? preCollisionProjLen : unitList.length;
        for (let i = 0; i < listLen; i++) {
          const friendlyProj = unitList[i];
          if (friendlyProj.dead || friendlyProj.isHealing) continue;

          const nearbyEB = _enemyBulletGrid.query(friendlyProj.x, friendlyProj.y, friendlyProj.radius || 10, _queryBufEnemyBullets);
          for (let j = 0; j < nearbyEB.length; j++) {
            const enemyProj = nearbyEB[j];
            if (enemyProj.dead || friendlyProj.dead || enemyProj.damage <= 0 || enemyProj.isAmmoRackExplosion) continue;

            const dx = friendlyProj.x - enemyProj.x;
            const dy = friendlyProj.y - enemyProj.y;
            const minDist = friendlyProj.radius + enemyProj.radius;
            if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) continue;

            if (dx * dx + dy * dy < minDist * minDist) {
              const friendlyDrain = bulletVsBulletDrain + (enemyProj.damage || 0) * bulletVsBulletDmgScale;
              const enemyDrain = bulletVsBulletDrain + (friendlyProj.damage || 0) * bulletVsBulletDmgScale;
              friendlyProj.takePenetrationDamage(friendlyDrain);
              enemyProj.takePenetrationDamage(enemyDrain);
              friendlyProj.applyCenterRepulsion(enemyProj.x, enemyProj.y, dt, 120);
              waveMgr.spawnShatterParticles(friendlyProj.x, friendlyProj.y, '#ffffff', 2);
            }
          }
        }
      }
    }

    for (let i = 0; i < preCollisionProjLen; i++) {
      const p = projs[i];
      if (p && p.dead && !p.hasDetonated && p.detonateConfig?.onDestroy) {
        p.detonate(projs, { allowDead: true });
      }
    }

    return enemyBulletGridCount;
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
        if (excludeOwnerUnit?.config?.isHealer && (unit.config?.isHealer || unit.archetypeKey === 'mender')) continue;
        if (!Number.isFinite(unit.maxHp) || unit.hp >= unit.maxHp - 0.01) continue;
        if (healedSet.has(unit)) continue;

        const dx = proj.x - unit.x;
        const dy = proj.y - unit.y;
        const minDist = proj.radius + (unit.radius || 25);
        if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) continue;
        if (dx * dx + dy * dy >= minDist * minDist) continue;

        healedSet.add(unit);
        const rawHeal = Math.max(2, (proj.damage || 7) * 1.6 + (proj.penetration || 2) * 1.8);
        const potentialHeal = excludeOwnerUnit?.config?.isHealer ? Math.min(16, rawHeal) : rawHeal;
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

  static applyContactHealing(waveMgr, healerUnit, healerCfg, healerStats, targetUnit, dt, healerEntry = null) {
    if (!healerUnit || !targetUnit || healerUnit === targetUnit || dt <= 0) return 0;
    if (healerUnit.dead || healerUnit.destroyed || healerUnit.isDying || healerUnit.isDowned) return 0;
    if (targetUnit.dead || targetUnit.destroyed || targetUnit.isDying || targetUnit.isDowned) return 0;
    if (!Number.isFinite(targetUnit.maxHp) || targetUnit.hp >= targetUnit.maxHp - 0.01) return 0;

    const baseR = healerUnit.radius || 25;
    const armorMult = healerCfg?.outerArmor?.radiusMultiplier ? Math.max(1.0, healerCfg.outerArmor.radiusMultiplier * 0.92) : 1.0;
    const contactR = baseR * armorMult + (targetUnit.radius || 25) + 8;
    const dx = healerUnit.x - targetUnit.x;
    const dy = healerUnit.y - targetUnit.y;
    if (Math.abs(dx) > contactR || Math.abs(dy) > contactR) return 0;
    if (dx * dx + dy * dy > contactR * contactR) return 0;

    const baseRate = Number(healerCfg.contactHealPerSec) || 22;
    const powerScale = Number(healerCfg.contactHealPowerScale) || 4.5;
    const pctScale = Number(healerCfg.contactHealPercentPerSec) || 0.06;
    const powerStat = Number(healerStats?.bodyDamage) || 0;
    const healPerSec = baseRate + powerStat * powerScale + targetUnit.maxHp * pctScale;
    const missingHp = targetUnit.maxHp - targetUnit.hp;
    const actualHealed = Math.min(missingHp, Math.max(0, healPerSec * dt));
    if (actualHealed <= 0) return 0;

    targetUnit.hp = Math.min(targetUnit.maxHp, targetUnit.hp + actualHealed);

    if (waveMgr) {
      healerUnit._contactHealScoreAcc = (healerUnit._contactHealScoreAcc || 0) + actualHealed * 1.2;
      if (healerUnit._contactHealScoreAcc >= 1) {
        const pts = Math.floor(healerUnit._contactHealScoreAcc);
        healerUnit._contactHealScoreAcc -= pts;
        if (healerEntry && waveMgr.onHumanHealScore) {
          waveMgr.onHumanHealScore(healerEntry, pts);
        } else if (healerEntry || healerUnit.isPlayer) {
          waveMgr.score += pts;
        }
      }

      const now = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
      if (!targetUnit._lastContactHealVfxMs || now - targetUnit._lastContactHealVfxMs >= 180) {
        targetUnit._lastContactHealVfxMs = now;
        if (typeof waveMgr.spawnShatterParticles === 'function') {
          waveMgr.spawnShatterParticles(targetUnit.x, targetUnit.y, '#4ade80', 3);
        }
      }
    }
    return actualHealed;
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

  static _resolveHumanCustomParts(waveMgr, hp, enemyBullets, allies, dt) {
    const hUnit = hp.unit;
    const hChassisKey = hp.chassisKey;
    const customParts = hp.chassisConfig?.customParts;
    if (!hUnit || !Array.isArray(customParts) || customParts.length === 0) return;

    const unitStats = hp.entry?.stats || hUnit.stats || {};
    const statMultFor = (statName) => {
      if (!statName || statName === 'none') return 1.0;
      return 1 + (Number(unitStats[statName]) || 0) * 0.14;
    };
    const partStates = hUnit.customPartStates || (hUnit.customPartStates = {});
    const spinTime = hUnit.outerArmorTime || 0;

    for (let pIdx = 0; pIdx < customParts.length; pIdx++) {
      const cp = customParts[pIdx];
      if (!cp || cp.partType === 'looks') continue;

      const pState = partStates[cp.id] || null;
      if (cp.partType === 'hitbox' && pState && pState.broken) continue;

      const pose = getCustomPartWorldPose(hUnit, cp, spinTime);
      const px = pose.x;
      const py = pose.y;
      const pr = pose.radius;

      if (cp.partType === 'aura') {
        const aura = cp.aura || {};
        const strength = Math.max(0, Number(aura.strength) || 18);
        const effect = aura.effect || 'damage';
        if (effect === 'heal') {
          const healAmt = strength * statMultFor(aura.stat || 'regenRate') * dt;
          if (healAmt > 0) {
            if (hUnit.hp > 0 && hUnit.hp < hUnit.maxHp) {
              hUnit.hp = Math.min(hUnit.maxHp, hUnit.hp + healAmt);
            }
            if (Array.isArray(allies)) {
              for (let aIdx = 0; aIdx < allies.length; aIdx++) {
                const ally = allies[aIdx];
                if (!ally || ally.dead || ally.destroyed || ally.isDying || ally.hp >= ally.maxHp) continue;
                const d = Math.hypot(ally.x - px, ally.y - py);
                if (d <= pr + (ally.radius || 25)) {
                  ally.hp = Math.min(ally.maxHp, ally.hp + healAmt);
                }
              }
            }
          }
        } else {
          const dmgAmt = strength * statMultFor(aura.stat || 'bodyDamage') * dt;
          if (dmgAmt > 0) {
            const nearEnemies = _enemyGrid.query(px, py, pr + 20, _queryBufEnemies);
            for (let eIdx = 0; eIdx < nearEnemies.length; eIdx++) {
              const enemy = nearEnemies[eIdx];
              if (!enemy || enemy.dead || (enemy.spawnIFrameTimer || 0) > 0) continue;
              const minD = pr + (enemy.radius || 25);
              const dx = enemy.x - px;
              const dy = enemy.y - py;
              if (dx * dx + dy * dy <= minD * minD) {
                const masteryMult = this.getEnemyDamageMultiplier(waveMgr, enemy);
                enemy.takeDamage(dmgAmt * masteryMult);
                if (enemy.dead) {
                  this.recordEnemyKill(waveMgr, enemy, {
                    isPlayer: true,
                    isRam: false,
                    isAlive: Boolean(hUnit && !hUnit.dead && !hUnit.isDying && !hUnit.isDowned && hUnit.hp > 0),
                    playerId: hp.entry.id,
                    name: hp.entry.name || hUnit.name || 'Player'
                  });
                  if (waveMgr.onHumanKilledEnemy) waveMgr.onHumanKilledEnemy(hp.entry, enemy, false);
                  else waveMgr.score += this.getEnemyXpAward(waveMgr, enemy);
                  waveMgr.spawnShatterParticles(enemy.x, enemy.y, enemy.color, CONFIG.VFX.enemyShatterCount);
                  AllyCommunicationSystem.onPlayerKilledEnemy(hUnit, enemy, allies);
                }
              }
            }
            const nearShapes = _shapeGrid.query(px, py, pr + 20, _queryBufShapes);
            for (let sIdx = 0; sIdx < nearShapes.length; sIdx++) {
              const shape = nearShapes[sIdx];
              if (!shape || shape.dead || ((shape.isSolidWall || shape.config?.isSolidWall) && !isBreakableTree(shape))) continue;
              const minD = pr + (shape.radius || 20);
              const dx = shape.x - px;
              const dy = shape.y - py;
              if (dx * dx + dy * dy <= minD * minD) {
                shape.takeDamage(dmgAmt);
                if (shape.dead) {
                  this.recordShapeKill(waveMgr, shape, hp.entry, false);
                  if (waveMgr.onHumanKilledShape) waveMgr.onHumanKilledShape(hp.entry, shape, false, false);
                  else waveMgr.score += shape.xp;
                  waveMgr.spawnShatterParticles(shape.x, shape.y, shape.color, CONFIG.VFX.shapeShatterCount);
                  if (shape.config?.leafParticleColor) {
                    waveMgr.spawnShatterParticles(shape.x, shape.y, shape.config.leafParticleColor, Math.max(8, CONFIG.VFX.shapeShatterCount));
                  }
                }
              }
            }
          }
        }
        continue;
      }

      if (cp.partType === 'hitbox') {
        const hb = cp.hitbox || {};
        const hitsGoTo = hb.hitsGoTo || 'tank';
        const dmgTakenScale = Math.max(0, (Number(hb.damageTakenPct ?? 100) / 100));
        const partDamageDps = Math.max(0, Number(hb.damage) || 20) * statMultFor(hb.damageStat) * 2.5;
        const partKb = Math.max(0, Number(hb.knockback ?? 1)) * 260;
        const applyIncomingToPart = (incomingDmg, attacker) => {
          if (incomingDmg <= 0) return;
          if (hitsGoTo === 'nowhere') return;
          if (hitsGoTo === 'tank') {
            hUnit.takeDamage(incomingDmg * dmgTakenScale, hChassisKey, attacker);
          } else if (hitsGoTo === 'part' && pState) {
            pState.hp = Math.max(0, pState.hp - incomingDmg * dmgTakenScale);
            pState.regenTimer = Math.max(pState.regenTimer || 0, Number(hb.regenAfter) || 4);
            if (pState.hp <= 0) {
              pState.broken = true;
              pState.regenTimer = Math.max(1, Number(hb.regenAfter) || 5);
              waveMgr.spawnShatterParticles(px, py, cp.color || '#999999', 6);
            }
          }
        };

        // Hitbox vs Shapes
        const nearShapes = _shapeGrid.query(px, py, pr + 20, _queryBufShapes);
        for (let sIdx = 0; sIdx < nearShapes.length; sIdx++) {
          const shape = nearShapes[sIdx];
          const isWall = Boolean(shape && (shape.isSolidWall || shape.config?.isSolidWall));
          if (!shape || shape.dead || (isWall && !isBreakableTree(shape))) continue;
          const minD = pr + (shape.radius || 20);
          const dx = shape.x - px;
          const dy = shape.y - py;
          const distSq = dx * dx + dy * dy;
          if (distSq > minD * minD) continue;
          if (!isWall) {
            const dist = Math.sqrt(distSq) || 1;
            const nx = dx / dist;
            const ny = dy / dist;
            const shapeWeight = shape.config?.weight || 1.0;
            shape.vx += (nx * partKb * dt) / shapeWeight;
            shape.vy += (ny * partKb * dt) / shapeWeight;
          }
          if (partDamageDps > 0) shape.takeDamage(partDamageDps * dt);
          if (shape.ramDamage > 0) applyIncomingToPart(shape.ramDamage * dt * 2.0, shape);
          if (shape.dead) {
            this.recordShapeKill(waveMgr, shape, hp.entry, true);
            if (waveMgr.onHumanKilledShape) waveMgr.onHumanKilledShape(hp.entry, shape, false, true);
            else waveMgr.score += shape.xp;
            waveMgr.spawnShatterParticles(shape.x, shape.y, shape.color, CONFIG.VFX.shapeShatterCount);
            if (shape.config?.leafParticleColor) {
              waveMgr.spawnShatterParticles(shape.x, shape.y, shape.config.leafParticleColor, Math.max(8, CONFIG.VFX.shapeShatterCount));
            }
          }
          if (pState && pState.broken) break;
        }
        if (pState && pState.broken) continue;

        // Hitbox vs Enemies
        const nearEnemies = _enemyGrid.query(px, py, pr + 20, _queryBufEnemies);
        for (let eIdx = 0; eIdx < nearEnemies.length; eIdx++) {
          const enemy = nearEnemies[eIdx];
          if (!enemy || enemy.dead || (enemy.spawnIFrameTimer || 0) > 0) continue;
          const minD = pr + (enemy.radius || 25);
          const dx = enemy.x - px;
          const dy = enemy.y - py;
          const distSq = dx * dx + dy * dy;
          if (distSq > minD * minD) continue;
          const dist = Math.sqrt(distSq) || 1;
          const nx = dx / dist;
          const ny = dy / dist;
          const enemyWeight = enemy.config?.weight || 1.5;
          enemy.vx += (nx * partKb * dt) / enemyWeight;
          enemy.vy += (ny * partKb * dt) / enemyWeight;
          if (partDamageDps > 0) {
            const masteryMult = this.getEnemyDamageMultiplier(waveMgr, enemy);
            enemy.takeDamage(partDamageDps * masteryMult * dt);
          }
          if (enemy.damage > 0) applyIncomingToPart(enemy.damage * dt * 2.0, enemy);
          if (enemy.dead) {
            this.recordEnemyKill(waveMgr, enemy, {
              isPlayer: true,
              isRam: true,
              isAlive: Boolean(hUnit && !hUnit.dead && !hUnit.isDying && !hUnit.isDowned && hUnit.hp > 0),
              playerId: hp.entry.id,
              name: hp.entry.name || hUnit.name || 'Player'
            });
            if (waveMgr.onHumanKilledEnemy) waveMgr.onHumanKilledEnemy(hp.entry, enemy, true);
            else waveMgr.score += this.getEnemyXpAward(waveMgr, enemy);
            waveMgr.spawnShatterParticles(enemy.x, enemy.y, enemy.color, CONFIG.VFX.enemyShatterCount);
            AllyCommunicationSystem.onPlayerKilledEnemy(hUnit, enemy, allies);
          }
          if (pState && pState.broken) break;
        }
        if (pState && pState.broken) continue;

        // Hitbox vs Enemy Projectiles (shielding / intercepting incoming fire)
        if (Array.isArray(enemyBullets) && enemyBullets.length > 0) {
          for (let bIdx = 0; bIdx < enemyBullets.length; bIdx++) {
            const b = enemyBullets[bIdx];
            if (!b || b.dead || b.damage <= 0) continue;
            const minD = pr + (b.radius || 8);
            const dx = b.x - px;
            const dy = b.y - py;
            if (dx * dx + dy * dy > minD * minD) continue;
            applyIncomingToPart(b.damage, b.owner || null);
            b.kill();
            waveMgr.spawnShatterParticles(b.x, b.y, b.fillColor || '#f14e54', 3);
            if (pState && pState.broken) break;
          }
        }
      }
    }
  }
}
