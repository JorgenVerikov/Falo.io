import { CONFIG, applyCanvasFill, applyCanvasStroke } from '../core/config.js';
import { WEAPON_TYPE, resolveRotaryBarrelState } from '../config/weapons.config.js';
import { getRiverSpeedMultiplier } from '../core/terrainRenderer.js';
import { resolveOtherworldTurretSpread } from '../core/muzzleFlashes.js';

export { WEAPON_TYPE };

const _wepEnemyQueryScratch = [];
const _wepShapeQueryScratch = [];
const _autoTargetOutScratch = {
  bestRel: null,
  bestWorld: null,
  bestTargetX: null,
  bestTargetY: null
};

function normalizeAngRad(a) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

function clampAngRad(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

const _autoLosQueryScratch = [];

function isAutoShotObstructed(ax, ay, bx, by, shapes, clearance = 4, ignoreShape = null) {
  if (!shapes || shapes.length === 0) return false;
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1) return false;
  const midX = (ax + bx) * 0.5;
  const midY = (ay + by) * 0.5;
  const queryR = Math.sqrt(lenSq) * 0.5 + 120;
  const list = (shapes._spatialGrid && shapes._spatialGridLen === shapes.length)
    ? shapes._spatialGrid.query(midX, midY, queryR, _autoLosQueryScratch, 48)
    : shapes;
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    if (!s || s === ignoreShape || s.dead || s.destroyed || s.isPassable || s.config?.isPassable) continue;
    if (!(s.isSolidWall || s.config?.isSolidWall)) continue;
    const sR = s.radius || 24;
    const tdx = bx - s.x;
    const tdy = by - s.y;
    if (tdx * tdx + tdy * tdy < (sR * 0.45) * (sR * 0.45)) continue;
    const t = Math.max(0, Math.min(1, ((s.x - ax) * dx + (s.y - ay) * dy) / lenSq));
    if (t <= 0.01 || t >= 0.99) continue;
    const cx = ax + dx * t;
    const cy = ay + dy * t;
    const blockR = sR + clearance;
    if ((s.x - cx) * (s.x - cx) + (s.y - cy) * (s.y - cy) < blockR * blockR) {
      return true;
    }
  }
  return false;
}

function findAutoTurretTarget(mx, my, mountAngle, isFullRot, fovHalf, range, rangeSq, enemies, shapes, penHits, pxPerFrame, rateFactor, projDiameter, isTrap, out, prioritizeShapeType = false, checkLineOfSight = false) {
  out.bestRel = null;
  out.bestWorld = null;
  out.bestTargetX = null;
  out.bestTargetY = null;
  const losClear = Math.max(3, Math.min(10, (projDiameter || 10) * 0.35));

  let bestDistSq = rangeSq;
  if (enemies && enemies.length > 0) {
    const eList = (enemies._spatialGrid && enemies._spatialGridLen === enemies.length)
      ? enemies._spatialGrid.query(mx, my, range, _wepEnemyQueryScratch, 40)
      : enemies;
    for (let j = 0; j < eList.length; j++) {
      const e = eList[j];
      if (!e || e.dead || e.isDying || e.destroyed) continue;
      if (e.cloakAlpha !== undefined && e.cloakAlpha < 0.28) continue;
      const dx = e.x - mx;
      const dy = e.y - my;
      const dSq = dx * dx + dy * dy;
      if (dSq > bestDistSq) continue;
      const worldA = Math.atan2(dy, dx);
      const rel = normalizeAngRad(worldA - mountAngle);
      if (isFullRot || Math.abs(rel) <= fovHalf) {
        if (checkLineOfSight && isAutoShotObstructed(mx, my, e.x, e.y, shapes, losClear, null)) continue;
        bestDistSq = dSq;
        out.bestRel = rel;
        out.bestWorld = worldA;
        out.bestTargetX = e.x;
        out.bestTargetY = e.y;
      }
    }
  }

  if (out.bestRel === null && shapes && shapes.length > 0) {
    const sList = (shapes._spatialGrid && shapes._spatialGridLen === shapes.length)
      ? shapes._spatialGrid.query(mx, my, range, _wepShapeQueryScratch, 40)
      : shapes;
    let bestShapeScore = -Infinity;
    for (let j = 0; j < sList.length; j++) {
      const s = sList[j];
      if (!s || s.dead || s.destroyed || s.isSolidWall || s.config?.ignoreAutoTarget) continue;
      const dx = s.x - mx;
      const dy = s.y - my;
      const dSq = dx * dx + dy * dy;
      if (dSq > rangeSq) continue;
      const worldA = Math.atan2(dy, dx);
      const rel = normalizeAngRad(worldA - mountAngle);
      if (isFullRot || Math.abs(rel) <= fovHalf) {
        if (checkLineOfSight && isAutoShotObstructed(mx, my, s.x, s.y, shapes, losClear, s)) continue;
        const overlapFrames = isTrap
          ? penHits
          : Math.max(1, Math.floor(((s.radius || 30) * 2 + projDiameter) / pxPerFrame));
        const effHits = Math.min(penHits, overlapFrames);
        const turretDps = rateFactor * effHits;
        const shapeScore = scoreWeaponShapeTarget(s, Math.sqrt(dSq), turretDps, prioritizeShapeType);
        if (shapeScore > bestShapeScore) {
          bestShapeScore = shapeScore;
          out.bestRel = rel;
          out.bestWorld = worldA;
          out.bestTargetX = s.x;
          out.bestTargetY = s.y;
        }
      }
    }
  }

  return out;
}

function findHealingAutoTarget(mx, my, mountAngle, isFullRot, fovHalf, range, rangeSq, friendlyUnits, ownerUnit, out) {
  out.bestRel = null;
  out.bestWorld = null;
  out.bestTargetX = null;
  out.bestTargetY = null;
  if (!friendlyUnits || friendlyUnits.length === 0) return out;

  let bestScore = -Infinity;
  for (let i = 0; i < friendlyUnits.length; i++) {
    const unit = friendlyUnits[i];
    if (!unit || unit === ownerUnit || unit.dead || unit.destroyed || unit.isDying || unit.isDowned) continue;
    if (!Number.isFinite(unit.maxHp) || unit.hp >= unit.maxHp - 0.01) continue;
    const dx = unit.x - mx;
    const dy = unit.y - my;
    const dSq = dx * dx + dy * dy;
    if (dSq > rangeSq) continue;
    const worldA = Math.atan2(dy, dx);
    const rel = normalizeAngRad(worldA - mountAngle);
    if (!isFullRot && Math.abs(rel) > fovHalf) continue;
    const missingRatio = (unit.maxHp - unit.hp) / Math.max(1, unit.maxHp);
    const score = missingRatio * 600 - Math.sqrt(dSq) * 0.4;
    if (score > bestScore) {
      bestScore = score;
      out.bestRel = rel;
      out.bestWorld = worldA;
      out.bestTargetX = unit.x;
      out.bestTargetY = unit.y;
    }
  }
  return out;
}

function scoreWeaponShapeTarget(shape, dist, estDps = 25, prioritizeShapeType = false) {
  const xp = shape.xp || 1;
  const hp = Math.max(1, shape.hp || 1);
  const maxHp = Math.max(hp, shape.maxHp || hp);
  const ttk = hp / Math.max(12, estDps);
  let score;
  if (shape.type === 'egg') {
    score = 12 - dist * 0.35;
  } else {
    const reward = Math.sqrt(xp) * 18 + Math.min(xp, 250) * 0.35;
    const quickKillFactor = 1.0 / (1.0 + Math.pow(ttk / 3.8, 3.0));
    const hpRatio = hp / maxHp;
    const finishBonus = (hpRatio < 0.45 && ttk < 4.5) ? ((1.0 - hpRatio) * 140) : 0;
    const slowPenalty = (ttk > 4.2) ? ((ttk - 4.2) * 55) : (ttk * 14);
    score = reward * quickKillFactor + finishBonus - slowPenalty - dist * 0.30;
  }
  const priorityType = typeof prioritizeShapeType === 'string'
    ? prioritizeShapeType
    : (prioritizeShapeType ? 'square' : null);
  if (priorityType && shape.type === priorityType) {
    score += 650;
  }
  return score;
}

export function traceShapePath(ctx, cx, cy, radius, angle = 0, opts = {}) {
  ctx.beginPath();
  if (Array.isArray(opts.vertices) && opts.vertices.length >= 3) {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    for (let i = 0; i < opts.vertices.length; i++) {
      const v = opts.vertices[i];
      const vx = (v.x ?? v[0] ?? 0) * radius;
      const vy = (v.y ?? v[1] ?? 0) * radius;
      const px = cx + (vx * cos - vy * sin);
      const py = cy + (vx * sin + vy * cos);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    return;
  }

  const sides = opts.sides !== undefined ? opts.sides : 0;
  let shape = opts.shape;
  if (!shape) {
    if (opts.isTrap) shape = 'trap';
    else if (sides > 0) shape = 'polygon';
    else shape = 'circle';
  }

  if (shape === 'circle') {
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    return;
  }

  if (shape === 'trap' || shape === 'star') {
    const points = Math.max(3, Math.round(sides > 0 ? sides : 3));
    const totalVerts = points * 2;
    const defaultStarRatio = points === 3 ? 0.28 : (points === 4 ? 0.36 : 0.45);
    const innerRatio = opts.innerRadiusRatio ?? defaultStarRatio;
    const innerR = radius * innerRatio;
    for (let i = 0; i < totalVerts; i++) {
      const r = (i % 2 === 0) ? radius : innerR;
      const a = angle + (i * Math.PI) / points;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    return;
  }

  const polySides = Math.max(3, Math.round(sides > 0 ? sides : 3));
  for (let i = 0; i < polySides; i++) {
    const a = angle + (i * 2 * Math.PI) / polySides;
    const px = cx + Math.cos(a) * radius;
    const py = cy + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function applyShapeLayer(target, layer) {
  if (!layer || typeof layer !== 'object') return;
  const hasExplicitShape = layer.shape !== undefined;
  const hasExplicitSides = layer.sides !== undefined;
  const prevShape = target.shape;

  Object.assign(target, layer);

  if (hasExplicitShape && hasExplicitSides) {
    if (layer.shape === 'circle' && layer.sides > 0) {
      target.shape = target.isTrap ? 'trap' : 'polygon';
    }
  } else if (hasExplicitShape && !hasExplicitSides) {
    if (layer.shape === 'circle') {
      target.sides = 0;
    } else if (layer.shape === 'polygon' && (target.sides === undefined || target.sides <= 0)) {
      target.sides = 3;
    }
  } else if (hasExplicitSides && !hasExplicitShape) {
    if (layer.sides <= 0) {
      target.shape = 'circle';
    } else if (!prevShape || prevShape === 'circle') {
      target.shape = target.isTrap ? 'trap' : 'polygon';
    }
  }
}

const BULLET_OPTS_NULL = Object.freeze({});
const SINGLE_BULLET_OPTS_CACHE = new WeakMap();
const PAIR_BULLET_OPTS_CACHE = new WeakMap();

function computeBulletOptionsUncached(source, extra = null) {
  const normalizeSingle = (obj) => {
    if (!obj || typeof obj !== 'object') return {};
    const out = {};
    const mergeNested = (nested) => {
      if (!nested || typeof nested !== 'object') return;
      const mapped = { ...nested };
      if (mapped.fillColor === undefined && mapped.color !== undefined) mapped.fillColor = mapped.color;
      if (mapped.strokeColor === undefined && mapped.stroke !== undefined) mapped.strokeColor = mapped.stroke;
      applyShapeLayer(out, mapped);
    };
    mergeNested(obj.bullet);
    mergeNested(obj.bulletOptions);
    const direct = {};
    const pick = (targetKey, ...candidates) => {
      for (let i = 0; i < candidates.length; i++) {
        if (candidates[i] !== undefined) {
          direct[targetKey] = candidates[i];
          return;
        }
      }
    };
    const isTurretObj = obj.length !== undefined || obj.shootsBullet !== undefined || obj.width !== undefined;
    pick('shape', obj.bulletShape, isTurretObj ? undefined : obj.shape);
    pick('sides', obj.bulletSides, isTurretObj ? undefined : obj.sides);
    pick('innerRadiusRatio', obj.bulletInnerRadius, isTurretObj ? undefined : obj.innerRadiusRatio);
    pick('angleOffset', obj.bulletAngleOffset, isTurretObj ? undefined : obj.angleOffset);
    pick('spinSpeed', obj.bulletSpinSpeed, obj.spinSpeed);
    pick('strokeWidth', obj.bulletStrokeWidth, isTurretObj ? undefined : obj.strokeWidth);
    pick('lineJoin', obj.bulletLineJoin, isTurretObj ? undefined : obj.lineJoin);
    pick('vertices', obj.bulletVertices, isTurretObj ? undefined : obj.vertices);
    pick('fillColor', obj.bulletColor, isTurretObj ? undefined : obj.fillColor);
    pick('strokeColor', obj.bulletStrokeColor, isTurretObj ? undefined : obj.strokeColor);
    pick('drag', obj.bulletDrag, obj.drag, obj.trapDrag);
    pick('stopSpeed', obj.bulletStopSpeed, obj.stopSpeed);
    pick('applyDrag', obj.bulletApplyDrag, obj.applyDrag);
    pick('deathDuration', obj.bulletDeathDuration, obj.deathDuration);
    pick('deathExpandScale', obj.bulletDeathExpandScale, obj.deathExpandScale);
    pick('isTrap', obj.isTrap);
    pick('centerProp', obj.bulletCenterProp, obj.centerProp);
    pick('canMergeTraps', obj.canMergeTraps);
    pick('maxMergeLevel', obj.maxTrapMergeLevel, obj.maxMergeLevel);
    pick('mergeRadiusGrowth', obj.trapMergeRadiusGrowth, obj.mergeRadiusGrowth);
    pick('mergeDamageGrowth', obj.trapMergeDamageGrowth, obj.mergeDamageGrowth);
    pick('isHoming', obj.isHoming, obj.homing);
    pick('homingRange', obj.homingRange);
    pick('homingTurnSpeed', obj.homingTurnSpeed);
    pick('homingDelay', obj.homingDelay);
    pick('infectsShapes', obj.infectsShapes);
    pick('isHealing', obj.isHealing);
    pick('customProjectile', obj.customProjectile);
    applyShapeLayer(out, direct);
    return out;
  };

  const merged = {};
  applyShapeLayer(merged, normalizeSingle(source));
  applyShapeLayer(merged, normalizeSingle(extra));

  for (const _k in merged) {
    return merged;
  }
  return null;
}

export function extractBulletOptions(source, extra = null) {
  if (!source && !extra) return null;

  const hasSourceObj = Boolean(source && typeof source === 'object');
  const hasExtraObj = Boolean(extra && typeof extra === 'object');

  if (hasSourceObj && !extra) {
    let cached = SINGLE_BULLET_OPTS_CACHE.get(source);
    if (cached === undefined) {
      cached = computeBulletOptionsUncached(source, null) || BULLET_OPTS_NULL;
      SINGLE_BULLET_OPTS_CACHE.set(source, cached);
    }
    return cached === BULLET_OPTS_NULL ? null : { ...cached };
  }

  if (!source && hasExtraObj) {
    let cached = SINGLE_BULLET_OPTS_CACHE.get(extra);
    if (cached === undefined) {
      cached = computeBulletOptionsUncached(extra, null) || BULLET_OPTS_NULL;
      SINGLE_BULLET_OPTS_CACHE.set(extra, cached);
    }
    return cached === BULLET_OPTS_NULL ? null : { ...cached };
  }

  if (hasSourceObj && hasExtraObj) {
    let subMap = PAIR_BULLET_OPTS_CACHE.get(source);
    if (!subMap) {
      subMap = new WeakMap();
      PAIR_BULLET_OPTS_CACHE.set(source, subMap);
    }
    let cached = subMap.get(extra);
    if (cached === undefined) {
      cached = computeBulletOptionsUncached(source, extra) || BULLET_OPTS_NULL;
      subMap.set(extra, cached);
    }
    return cached === BULLET_OPTS_NULL ? null : { ...cached };
  }

  return computeBulletOptionsUncached(source, extra);
}

export function extractDroneOptions(chassis = {}, turret = null, fallback = {}) {
  const cProf = chassis?.droneProfile || {};
  const cOpts = chassis?.droneOptions || {};
  const tOpts = turret?.droneOptions || turret?.weapon?.droneOptions || {};
  const tTurret = turret?.droneTurret || turret?.weapon?.droneTurret || null;
  const cTurret = chassis?.minionTurret || chassis?.droneTurret || cProf.turret || cOpts.turret || null;

  const merged = {};
  applyShapeLayer(merged, fallback);
  applyShapeLayer(merged, cProf);
  applyShapeLayer(merged, cOpts);
  applyShapeLayer(merged, tOpts);

  if (cTurret || tTurret || tOpts.turret) {
    merged.turret = {
      ...(cTurret || {}),
      ...(tOpts.turret || {}),
      ...(tTurret || {})
    };
  }

  return merged;
}

function normalizeDroneTurret(t = {}) {
  const widthScale = t.widthScale ?? 0.72;
  const isAutoTurret = Boolean(t.isAutoTurret);
  const b = (t.bullet && typeof t.bullet === 'object') ? t.bullet : null;
  const bOpts = extractBulletOptions(t);
  return {
    enabled: t.enabled !== false,
    isAutoTurret,
    uncontrolled: t.uncontrolled !== undefined ? Boolean(t.uncontrolled) : isAutoTurret,
    hideMount: t.hideMount !== undefined ? Boolean(t.hideMount) : !isAutoTurret,
    layer: t.layer ?? (isAutoTurret ? 1 : -1),
    mountRadiusScale: t.mountRadiusScale ?? 0.42,
    mountRadius: t.mountRadius ?? null,
    mountXOffsetScale: t.mountXOffsetScale ?? 0,
    mountYOffsetScale: t.mountYOffsetScale ?? 0,
    mountXOffset: t.mountXOffset ?? null,
    mountYOffset: t.mountYOffset ?? null,
    autoRange: t.autoRange ?? 460,
    autoFov: t.autoFov ?? 360,
    sizeMultiplier: t.sizeMultiplier ?? 1.0,
    widthScale,
    frontWidthScale: t.frontWidthScale ?? widthScale,
    lengthScale: t.lengthScale ?? 1.52,
    xOffsetScale: t.xOffsetScale ?? 0,
    yOffsetScale: t.yOffsetScale ?? 0,
    width: t.width ?? null,
    frontWidth: t.frontWidth ?? null,
    length: t.length ?? null,
    xOffset: t.xOffset ?? null,
    yOffset: t.yOffset ?? null,
    angleOffset: t.angleOffset ?? 0,
    recoilDistance: t.recoilDistance ?? (isAutoTurret ? 3 : 5),
    maxRecoilRatio: t.maxRecoilRatio ?? (isAutoTurret ? 0.22 : 0.32),
    recoilDecay: t.recoilDecay ?? null,
    shotKick: t.shotKick ?? (isAutoTurret ? 3 : 16),
    turnSpeed: t.turnSpeed ?? (isAutoTurret ? 9.5 : 10.5),
    fillColor: t.fillColor || '#999999',
    strokeColor: t.strokeColor || '#727272',
    sameColorAsBody: Boolean(t.sameColorAsBody),
    mountFillColor: t.mountFillColor || null,
    mountStrokeColor: t.mountStrokeColor || null,
    mountSameColorAsBody: Boolean(t.mountSameColorAsBody),
    verticesScale: Array.isArray(t.verticesScale) && t.verticesScale.length >= 3 ? t.verticesScale : null,
    strokeWidth: t.strokeWidth ?? 2.5,
    lineJoin: t.lineJoin || 'round',
    shootsBullet: t.shootsBullet !== false,
    tipLengthScale: t.tipLengthScale ?? null,
    // Individual per-turret bullet overrides on drones/minions
    damageMult: t.damage ?? b?.damage ?? 1.0,
    penetrationMult: t.penetration ?? b?.penetration ?? 1.0,
    bulletSpeedMult: t.bulletSpeed ?? b?.speed ?? 1.0,
    bulletSizeMult: t.bulletSize ?? b?.size ?? 1.0,
    reloadMult: t.reload ?? b?.reload ?? 1.0,
    bulletDamage: t.bulletDamage ?? null,
    bulletPenetration: t.bulletPenetration ?? null,
    shellSpeed: t.shellSpeed ?? null,
    bulletRadius: t.bulletRadius ?? t.shellRadius ?? b?.radius ?? null,
    lifetime: t.lifetime ?? t.bulletLifetime ?? b?.lifetime ?? null,
    bulletsPerShot: t.bulletsPerShot ?? b?.bulletsPerShot ?? 1,
    spread: t.spread ?? t.bulletSpread ?? b?.spread ?? 0,
    fireRateTicks: t.fireRateTicks ?? null,
    fireIntervalSec: t.fireIntervalSec ?? null,
    fireDelay: t.fireDelay ?? 0,
    initialShootDelay: t.initialShootDelay ?? null,
    isHealing: Boolean(t.isHealing || b?.isHealing || bOpts?.isHealing),
    bulletOptions: bOpts,
    autoGroup: t.autoGroup || null,
    aimAngle: null,
    _headAimAngle: null,
    autoShouldFire: false,
    shootTimer: 0,
    recoilOffset: 0
  };
}

function normalizeMissileTurret(t = {}, missileRadius = 12.5) {
  const b = (t.bullet && typeof t.bullet === 'object') ? t.bullet : null;
  const bOpts = extractBulletOptions(t);
  const scale = Math.max(0.85, (missileRadius || 12.5) / 12.5);
  const subBulletScale = Math.max(0.85, 0.55 + 0.45 * scale);
  const baseWidth = t.width ?? 10;
  const baseFrontWidth = t.frontWidth ?? baseWidth;
  return {
    width: baseWidth * scale,
    frontWidth: baseFrontWidth * scale,
    protrudeLength: (t.protrudeLength ?? 8) * scale,
    angleOffset: ((t.angleOffset ?? 0) * Math.PI) / 180,
    xOffset: (t.xOffset ?? 0) * scale,
    yOffset: (t.yOffset ?? 0) * scale,
    recoilDistance: (t.recoilDistance ?? 3) * scale,
    strokeWidth: Math.min(4.2, (t.strokeWidth ?? 3) * Math.sqrt(scale)),
    lineJoin: t.lineJoin || 'round',
    fillColor: t.turretFillColor || '#999999',
    strokeColor: t.turretStrokeColor || '#727272',
    damageMult: t.damage ?? b?.damage ?? 0.60,
    penetrationMult: t.penetration ?? b?.penetration ?? 0.40,
    bulletSpeedMult: t.bulletSpeed ?? b?.speed ?? 1.1,
    bulletRadius: (t.bulletRadius ?? b?.radius ?? 5.2) * subBulletScale,
    lifetime: t.lifetime ?? t.bulletLifetime ?? b?.lifetime ?? 1.25,
    fireRateTicks: t.fireRateTicks ?? 6,
    initialFireDelay: t.initialFireDelay ?? 0,
    spread: t.spread ?? b?.spread ?? 0,
    thrustSpeedStep: t.thrustSpeedStep ?? 0,
    bulletOptions: bOpts,
    delayTimer: t.initialFireDelay ?? 0,
    shootTimer: t.fireDelay ?? 0,
    recoilOffset: 0
  };
}

function drawCustomSubParts(ctx, parts, radius, baseAngle, elapsedTime, bodyColor, bodyStrokeColor, layerPredicate) {
  if (!Array.isArray(parts) || parts.length === 0) return;
  const cosA = Math.cos(baseAngle);
  const sinA = Math.sin(baseAngle);
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (!p || !layerPredicate(p.layer ?? 1)) continue;
    const pr = Math.max(2, radius * (p.radiusScale || 0.5));
    const ox = radius * (p.offsetXScale || 0);
    const oy = radius * (p.offsetYScale || 0);
    const px = ox * cosA - oy * sinA;
    const py = ox * sinA + oy * cosA;
    let rot = baseAngle + (p.angleOffset || 0);
    if (p.rotationMode === 'spin' && p.spinSpeed) {
      rot += ((p.spinSpeed * Math.PI) / 180) * elapsedTime;
    }
    const pFill = p.sameColorAsBody ? bodyColor : (p.color || '#555555');
    const pStroke = p.sameColorAsBody ? bodyStrokeColor : (p.stroke || '#3a3a3a');

    ctx.save();
    ctx.translate(px, py);
    const hasVerts = Array.isArray(p.verticesScale) && p.verticesScale.length >= 3;
    let gradR = pr;
    if (hasVerts) {
      ctx.rotate(rot);
      ctx.beginPath();
      let maxD = 2;
      for (let vi = 0; vi < p.verticesScale.length; vi++) {
        const vx = (Number(p.verticesScale[vi][0]) || 0) * radius;
        const vy = (Number(p.verticesScale[vi][1]) || 0) * radius;
        const d = Math.hypot(vx, vy);
        if (d > maxD) maxD = d;
        if (vi === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
      ctx.closePath();
      gradR = maxD;
    } else {
      traceShapePath(ctx, 0, 0, pr, rot, {
        shape: p.isStar ? 'star' : ((p.sides || 0) > 0 ? 'polygon' : 'circle'),
        sides: p.sides || 0,
        innerRadiusRatio: p.isStar ? ((p.sides === 3) ? 0.28 : ((p.sides === 4) ? 0.36 : 0.45)) : undefined
      });
    }
    if (p.partType === 'aura') {
      ctx.globalAlpha *= Math.max(0.05, Math.min(0.85, p.auraOpacity ?? 0.25));
      ctx.fillStyle = applyCanvasFill(ctx, pFill, 0, 0, gradR);
      ctx.fill();
      ctx.strokeStyle = applyCanvasStroke(ctx, pFill, pStroke, 0, 0, gradR);
      ctx.lineWidth = 2.0;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
    } else {
      ctx.fillStyle = applyCanvasFill(ctx, pFill, 0, 0, gradR);
      ctx.fill();
      ctx.lineWidth = 2.4;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = applyCanvasStroke(ctx, pFill, pStroke, 0, 0, gradR);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawCustomSubBarrelShape(ctx, sb, radius, originX, originY, worldAngle, bodyColor, bodyStrokeColor) {
  const len = Math.max(2, radius * (sb.lengthScale || 1.2) - (sb.recoilOffset || 0));
  const halfBack = (radius * (sb.widthBaseScale || 0.7)) * 0.5;
  const halfFront = (radius * (sb.widthTipScale || sb.widthBaseScale || 0.7)) * 0.5;
  const bFill = sb.sameColorAsBody ? bodyColor : (sb.fillColor || '#999999');
  const bStroke = sb.sameColorAsBody ? bodyStrokeColor : (sb.strokeColor || '#727272');

  ctx.save();
  ctx.translate(originX, originY);
  ctx.rotate(worldAngle);
  ctx.beginPath();
  if (Array.isArray(sb.verticesScale) && sb.verticesScale.length >= 3) {
    for (let v = 0; v < sb.verticesScale.length; v++) {
      const vx = sb.verticesScale[v][0] * radius;
      const vy = sb.verticesScale[v][1] * radius;
      if (v === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
  } else {
    ctx.moveTo(0, -halfBack);
    ctx.lineTo(len, -halfFront);
    ctx.lineTo(len, halfFront);
    ctx.lineTo(0, halfBack);
  }
  ctx.closePath();
  ctx.fillStyle = applyCanvasFill(ctx, bFill, len * 0.5, 0, Math.max(len * 0.5, halfBack));
  ctx.fill();
  ctx.lineWidth = 2.3;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = applyCanvasStroke(ctx, bFill, bStroke, len * 0.5, 0, Math.max(len * 0.5, halfBack));
  ctx.stroke();
  ctx.restore();
}

function spawnCustomSubBarrelShots(parentEntity, sb, worldBaseX, worldBaseY, barrelWorldAngle, projectilesOut) {
  if (!projectilesOut || projectilesOut.length >= 460) return;
  const depth = parentEntity.customProjDepth || 0;
  if (depth >= 2) return;

  const parentR = parentEntity.baseRadius || parentEntity.radius || 10;
  const st = sb.stats || {};
  const len = Math.max(2, parentR * (sb.lengthScale || 1.2));
  const spawnX = worldBaseX + Math.cos(barrelWorldAngle) * len;
  const spawnY = worldBaseY + Math.sin(barrelWorldAngle) * len;

  const childR = Math.max(3, parentR * (sb.widthBaseScale || 0.7) * 0.45 * (st.bulletSize ?? 1));
  const childDmg = Math.max(1.5, (parentEntity.damage || 7.0) * 0.55 * (st.damage ?? 1));
  const childPen = Math.max(1.0, (parentEntity.maxPenetration || parentEntity.penetration || 2.0) * 0.55 * (st.penetration ?? 1));
  const childSpd = Math.max(85, 290 * (st.bulletSpeed ?? 1));
  const childLife = Math.max(0.25, st.lifetime ?? 2.0);
  const count = Math.max(1, Math.min(8, Math.round(st.bulletsPerShot || 1)));
  const spreadRad = ((st.spread || 0) * Math.PI) / 180;

  const cs = sb.childSpec || null;
  const childFill = (cs && !cs.sameColorAsBody && cs.fillColor) ? cs.fillColor : parentEntity.color;
  const childStroke = (cs && !cs.sameColorAsBody && cs.strokeColor) ? cs.strokeColor : parentEntity.strokeColor;

  for (let k = 0; k < count; k++) {
    if (projectilesOut.length >= 460) break;
    const jitter = spreadRad > 0 ? (Math.random() - 0.5) * spreadRad : 0;
    const shotAngle = barrelWorldAngle + jitter;
    const opts = {
      customProjDepth: depth + 1
    };
    if (parentEntity.owner) opts.owner = parentEntity.owner;
    if (cs) {
      opts.shape = cs.shape;
      opts.sides = cs.sides;
      if (cs.innerRadiusRatio !== undefined) opts.innerRadiusRatio = cs.innerRadiusRatio;
      if (cs.hasCustomSpin) opts.spinSpeed = cs.spinSpeed;
      if (cs.isTrap) {
        opts.isTrap = true;
        opts.drag = cs.trapDrag ?? 4.5;
        opts.trapAngle = shotAngle;
      }
      if (cs.burst) {
        opts.detonation = { ...cs.burst, useCustomBurst: true };
      }
      if (cs.subParts?.length || cs.subBarrels?.length || cs.subTurrets?.length || cs.burst || cs.hasCustomSpin) {
        opts.customProjectile = cs;
      }
    }
    projectilesOut.push(
      new Projectile(
        spawnX,
        spawnY,
        Math.cos(shotAngle) * childSpd,
        Math.sin(shotAngle) * childSpd,
        childR,
        childLife,
        childDmg,
        childPen,
        childFill,
        childStroke,
        opts
      )
    );
  }

  // Apply thrust recoil if projectile/drone is still alive
  const recoilStrength = Number(st.recoil) || 0;
  if (recoilStrength > 0 && !parentEntity.dead) {
    const kick = recoilStrength * 42;
    parentEntity.vx -= Math.cos(barrelWorldAngle) * kick;
    parentEntity.vy -= Math.sin(barrelWorldAngle) * kick;
    const nextSpd = Math.hypot(parentEntity.vx, parentEntity.vy);
    const maxCap = Math.max(parentEntity.initialSpeed || 280, 620);
    if (nextSpd > maxCap) {
      parentEntity.vx = (parentEntity.vx / nextSpd) * maxCap;
      parentEntity.vy = (parentEntity.vy / nextSpd) * maxCap;
    }
    if (parentEntity.speed !== undefined) {
      parentEntity.speed = Math.min(maxCap, Math.hypot(parentEntity.vx, parentEntity.vy));
      parentEntity.currentAngle = Math.atan2(parentEntity.vy, parentEntity.vx);
      parentEntity.targetAngle = parentEntity.currentAngle;
    }
  }
}

export class Projectile {
  constructor(x, y, vx, vy, radius, lifetime, damage, penetration, color, strokeColor, options = {}) {
    const defaults = (CONFIG.WEAPONS && CONFIG.WEAPONS.defaultBulletOptions) || {};
    this.x = x;
    this.y = y;
    this.speed = Math.hypot(vx, vy);
    this.initialSpeed = this.speed;
    this.currentAngle = Math.atan2(vy, vx);
    this.targetAngle = this.currentAngle;
    this.turnSpeed = CONFIG.WEAPONS.turnSpeed;

    this.vx = vx;
    this.vy = vy;
    this.baseRadius = radius;
    this.radius = radius;
    this.lifetime = lifetime;
    this.initialLifetime = lifetime;
    this.damage = damage;
    this.penetration = penetration;
    this.maxPenetration = penetration;
    this.color = options.fillColor || options.color || color;
    this.strokeColor = options.strokeColor || strokeColor;
    this.owner = options.owner || null;
    this.knockbackMult = options.knockbackMult ?? 1.0;
    this.isTrap = Boolean(options.isTrap);
    this.isSetTrap = Boolean(options.isSetTrap);
    this.isBoomerang = Boolean(options.isBoomerang);
    this.isHealing = Boolean(options.isHealing);
    this.isAmmoRackExplosion = Boolean(options.isAmmoRackExplosion);
    if (this.isAmmoRackExplosion) {
      this.explosionStartRadius = options.explosionStartRadius ?? radius;
      this.explosionMaxRadius = options.explosionMaxRadius ?? Math.max(135, radius * 5.2);
      this.explosionExpandDuration = Math.max(0.08, options.explosionExpandDuration ?? 0.42);
      this.explosionAge = 0;
      this.explosionAlpha = 1.0;
      this.explosionSource = options.explosionSource || null;
      this._hitSet = new Set();
    }
    this.drawAboveTank = Boolean(options.drawAboveTank);
    this.infectsShapes = Boolean(options.infectsShapes);
    this.isHoming = Boolean(options.isHoming);
    this.homingRange = options.homingRange ?? 780;
    this.homingTurnSpeed = options.homingTurnSpeed ?? 6.2;
    this.homingDelay = options.homingDelay ?? 0.08;
    if (this.isHoming) {
      this.turnSpeed = this.homingTurnSpeed;
    }
    this.applyDrag = Boolean(options.applyDrag || (this.isTrap && !this.isSetTrap && !this.isBoomerang));
    this.drag = options.drag ?? (CONFIG.WEAPONS.trapDrag || 4.6);
    this.stopSpeed = options.stopSpeed ?? (CONFIG.WEAPONS.trapStopSpeed || 3.0);
    if (this.isBoomerang) {
      this.boomerangOriginX = options.boomerangOriginX ?? x;
      this.boomerangOriginY = options.boomerangOriginY ?? y;
      this.boomerangTargetDist = Math.max(40, options.boomerangTargetDist ?? 360);
      this.boomerangDirX = Math.cos(this.currentAngle);
      this.boomerangDirY = Math.sin(this.currentAngle);
      this.boomerangHoverDuration = Math.max(0.05, options.boomerangHoverDuration ?? 0.35);
      this.boomerangHoverTimer = this.boomerangHoverDuration;
      this.boomerangPhase = 'outbound';
      this.boomerangOutboundTime = 0;
      this.boomerangMaxOutboundTime = Math.max(0.35, (this.boomerangTargetDist / Math.max(60, this.initialSpeed)) * 1.85);
    }
    if (this.isSetTrap) {
      this.anchorX = options.anchorX ?? x;
      this.anchorY = options.anchorY ?? y;
      this.anchorActive = true;
      this.anchorSettled = false;
      this.clingTimer = options.setTrapClingDuration ?? 2.4;
      this.setTrapTurnRate = options.setTrapTurnRate ?? 0;
    }
    this.setTrapGroup = options.setTrapGroup || null;
    this.canMergeTraps = Boolean(options.canMergeTraps);
    this.mergeLevel = Math.max(1, options.mergeLevel ?? 1);
    this.maxMergeLevel = Math.max(1, options.maxMergeLevel ?? 10);
    this.mergeRadiusGrowth = options.mergeRadiusGrowth ?? 0.72;
    this.mergeDamageGrowth = options.mergeDamageGrowth ?? 0.28;
    this.baseMergeRadius = this.baseRadius;
    this.baseMergeDamage = this.damage;
    this.centerProp = options.centerProp ? { ...options.centerProp } : null;
    this.autoTurret = (options.autoTurret && options.autoTurret.enabled !== false)
      ? normalizeDroneTurret({ isAutoTurret: true, uncontrolled: true, ...options.autoTurret })
      : null;
    this.autoTurretStats = options.autoTurretStats || null;

    this.sides = (options.sides !== undefined) ? options.sides : (this.isTrap ? 3 : (defaults.sides ?? 0));
    this.shape = options.shape || (this.isTrap ? 'trap' : (this.sides > 0 ? 'polygon' : (defaults.shape || 'circle')));
    const defaultProjInnerRatio = this.sides === 3 ? 0.28 : (this.sides === 4 ? 0.36 : 0.45);
    this.innerRadiusRatio = options.innerRadiusRatio ?? (this.isTrap ? defaultProjInnerRatio : (defaults.innerRadiusRatio ?? defaultProjInnerRatio));
    this.vertices = Array.isArray(options.vertices) ? options.vertices : null;
    this.angleOffset = options.angleOffset ?? (defaults.angleOffset ?? 0);
    this.strokeWidth = options.strokeWidth ?? (defaults.strokeWidth ?? 3);
    this.baseMergeStrokeWidth = this.strokeWidth;
    this.lineJoin = options.lineJoin || (this.isTrap || this.shape === 'star' ? 'round' : (defaults.lineJoin || 'round'));

    const defaultSpin = this.isTrap
      ? ((Math.random() < 0.5 ? 1 : -1) * ((CONFIG.WEAPONS.trapSpinSpeed || 6.0) * (0.85 + Math.random() * 0.3)))
      : (defaults.spinSpeed ?? 0);
    const missileCfg = options.missile || null;
    this.isMissile = Boolean(missileCfg);
    this.missileStats = missileCfg?.stats || null;
    this.missileTurrets = (missileCfg && Array.isArray(missileCfg.turrets))
      ? missileCfg.turrets.map(t => normalizeMissileTurret(t, this.baseRadius))
      : [];
    const baseSpin = missileCfg?.spinSpeed ?? options.spinSpeed ?? defaultSpin;
    const spinDir = missileCfg?.spinDirection ?? 1;
    this.spinSpeed = baseSpin * spinDir;
    this.maxSpeed = missileCfg?.maxSpeed ?? (this.speed * (missileCfg?.maxSpeedMultiplier || 1.0));
    this.detonateConfig = missileCfg?.detonation || options.detonation || null;
    this.hasDetonated = false;
    if (missileCfg && this.missileTurrets.length > 0 && this.missileStats) {
      const delayDiv = this.missileStats.reloadFireRateMult || 1.0;
      const loaderMult = this.missileStats.loaderCrewMult || 1.0;
      this.missileTurrets.forEach(mt => {
        if (mt.delayTimer > 0) {
          mt.delayTimer = (mt.delayTimer / delayDiv) * loaderMult;
        }
      });
    }
    this.trapAngle = options.trapAngle ?? (this.currentAngle + this.angleOffset);
    this.renderAngle = this.trapAngle;
    this.customProjectile = options.customProjectile || null;
    this.customProjDepth = options.customProjDepth || 0;
    this.customElapsed = 0;
    this.customSubParts = [];
    this.customSubBarrels = [];
    this.customSubTurrets = [];

    if (this.customProjectile) {
      if (this.customProjectile.burst && !this.detonateConfig) {
        this.detonateConfig = { ...this.customProjectile.burst, useCustomBurst: true };
      }
      if (Array.isArray(this.customProjectile.subParts)) {
        this.customSubParts = this.customProjectile.subParts;
      }
      if (Array.isArray(this.customProjectile.subBarrels)) {
        this.customSubBarrels = this.customProjectile.subBarrels.map(sb => {
          const interval = Math.max(0.12, 0.55 * (sb.stats?.reload || 1));
          return {
            ...sb,
            timer: (sb.stats?.fireDelay || 0) * interval,
            recoilOffset: 0
          };
        });
      }
      if (Array.isArray(this.customProjectile.subTurrets)) {
        this.customSubTurrets = this.customProjectile.subTurrets.map(st => ({
          ...st,
          aimAngle: this.trapAngle + (st.angleOffset || 0),
          barrels: (st.barrels || []).map(b => {
            const interval = Math.max(0.12, 0.55 * (b.stats?.reload || 1));
            return {
              ...b,
              timer: 0.14 + (b.stats?.fireDelay || 0) * interval,
              recoilOffset: 0
            };
          })
        }));
      }
    }

    if (this.autoTurret) {
      this.autoTurret.aimAngle = this.renderAngle + (this.autoTurret.angleOffset || 0);
      this.autoTurret.shootTimer = this.autoTurret.initialShootDelay ?? (0.18 + Math.random() * 0.25);
    }

    const waveCfg = options.wave || null;
    this.isWaveBullet = Boolean(waveCfg && waveCfg.enabled !== false);
    if (this.isWaveBullet) {
      const fwdAngle = waveCfg.forwardAngle ?? this.currentAngle;
      this.waveFwdX = Math.cos(fwdAngle);
      this.waveFwdY = Math.sin(fwdAngle);
      this.wavePerpX = -this.waveFwdY;
      this.wavePerpY = this.waveFwdX;
      this.wavePolarity = waveCfg.polarity ?? 1;
      this.waveWavelength = Math.max(40, waveCfg.wavelength || 240);
      this.waveAmplitude = waveCfg.amplitude ?? 42;
      this.waveOmega = (Math.PI * 2 * this.speed) / this.waveWavelength;
      this.waveElapsed = 0;
    }

    this.isParried = Boolean(options.isParried);
    this.hasParryBoost = Boolean(options.hasParryBoost);
    this.parryCount = options.parryCount ?? 0;
    this.parryGraceTimer = options.parryGraceTimer ?? 0;
    this.lastParryOwner = options.lastParryOwner || null;

    const chainCfg = options.chainBounce || null;
    this.isChainBounce = Boolean(chainCfg && chainCfg.enabled !== false);
    if (this.isChainBounce) {
      this.chainUnlimitedBounces = Boolean(chainCfg.unlimitedBounces);
      this.maxChainBounces = this.chainUnlimitedBounces ? Infinity : Math.max(1, chainCfg.maxBounces ?? 4);
      this.chainBouncesRemaining = this.maxChainBounces;
      this.chainBounceRange = chainCfg.bounceRange ?? 460;
      this.chainSpeedBoost = chainCfg.speedBoost ?? 1.16;
      this.chainMinBounceSpeed = chainCfg.minBounceSpeed ?? 620;
      this.chainMaxSpeed = Math.max(this.chainMinBounceSpeed, this.speed * (chainCfg.maxSpeedMult ?? 1.9));
      this.chainDamageRetain = chainCfg.damageRetain ?? 0.94;
      this.chainMinDamage = this.damage * (chainCfg.minDamageRatio ?? 0.45);
      this.chainPenDrainMult = chainCfg.penDrainMult ?? 0.22;
      this.chainTarget = null;
      this._chainHasBounced = false;
      this._lastChainTarget = null;
      this._chainHitSet = new Set();
    }

    this.dead = false; // When true, ceases active collision
    this.isDying = false;
    this.deathTimer = 0;
    this.deathDuration = options.deathDuration ?? 0.20; // expand and fade
    this.deathExpandScale = options.deathExpandScale ?? 0.9;
    this.destroyed = false; // When true, completely removed
  }

  findNextChainTarget(originX, originY, enemies, shapes) {
    if (!this.isChainBounce) return null;
    const range = this.chainBounceRange || 460;
    const rangeSq = range * range;
    const hitSet = this._chainHitSet || (this._chainHitSet = new Set());
    const lastTarget = this._lastChainTarget || null;

    const scanNearest = (allowAlreadyHit) => {
      let bestDistSq = rangeSq;
      let bestTarget = null;

      if (enemies && enemies.length > 0) {
        for (let i = 0; i < enemies.length; i++) {
          const e = enemies[i];
          if (!e || e.dead || e.isDying || e.destroyed || e === lastTarget) continue;
          if (!allowAlreadyHit && hitSet.has(e)) continue;
          if (e.cloakAlpha !== undefined && e.cloakAlpha < 0.28) continue;
          const dx = e.x - originX;
          const dy = e.y - originY;
          const dSq = dx * dx + dy * dy;
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            bestTarget = e;
          }
        }
      }

      if (shapes && shapes.length > 0) {
        for (let i = 0; i < shapes.length; i++) {
          const s = shapes[i];
          if (!s || s.dead || s.destroyed || s === lastTarget || s.isSolidWall || s.config?.ignoreAutoTarget) continue;
          if (!allowAlreadyHit && hitSet.has(s)) continue;
          const dx = s.x - originX;
          const dy = s.y - originY;
          const dSq = dx * dx + dy * dy;
          if (dSq < bestDistSq) {
            bestDistSq = dSq;
            bestTarget = s;
          }
        }
      }

      return bestTarget;
    };

    return scanNearest(false) || scanNearest(true);
  }

  kill() {
    if (this.dead) return;
    this.dead = true;
    this.isDying = true;
    this.deathTimer = 0;
  }

  absorbTrap(other) {
    if (!other || other === this || this.dead || other.dead || this.destroyed || other.destroyed) return false;
    const combinedLevel = this.mergeLevel + other.mergeLevel;
    if (combinedLevel > this.maxMergeLevel) return false;

    const wA = this.mergeLevel;
    const wB = other.mergeLevel;
    const totalW = Math.max(1, wA + wB);

    if (this.isSetTrap && !this.anchorSettled && !other.anchorSettled) {
      this.x = (this.x * wA + other.x * wB) / totalW;
      this.y = (this.y * wA + other.y * wB) / totalW;
      this.vx = (this.vx * wA + other.vx * wB) / totalW;
      this.vy = (this.vy * wA + other.vy * wB) / totalW;
      this.anchorX = (this.anchorX * wA + other.anchorX * wB) / totalW;
      this.anchorY = (this.anchorY * wA + other.anchorY * wB) / totalW;
    }

    this.mergeLevel = combinedLevel;
    const sizeScale = Math.sqrt(1 + (this.mergeLevel - 1) * this.mergeRadiusGrowth);
    this.baseRadius = this.baseMergeRadius * sizeScale;
    this.radius = this.baseRadius;
    this.strokeWidth = this.baseMergeStrokeWidth * (1 + (this.mergeLevel - 1) * 0.035);
    this.damage = this.baseMergeDamage * (1 + (this.mergeLevel - 1) * this.mergeDamageGrowth);
    this.penetration += Math.max(0, other.penetration);
    this.maxPenetration += Math.max(0, other.maxPenetration);
    this.lifetime = this.initialLifetime;

    other.dead = true;
    other.isDying = false;
    other.destroyed = true;
    return true;
  }

  detonate(projectilesOut = null, { allowDead = false } = {}) {
    if ((!allowDead && this.dead) || this.hasDetonated || !this.detonateConfig) return false;
    this.hasDetonated = true;

    if (this.detonateConfig.useCustomBurst) {
      if (projectilesOut) {
        const baseR = this.baseRadius || this.radius || 10;
        const cosA = Math.cos(this.renderAngle);
        const sinA = Math.sin(this.renderAngle);
        for (let i = 0; i < this.customSubBarrels.length; i++) {
          const sb = this.customSubBarrels[i];
          if (!sb.shootsBullet || sb.fireOnBurst === false) continue;
          const ox = baseR * (sb.worldXScale || 0);
          const oy = baseR * (sb.worldYScale || 0);
          const bx = this.x + ox * cosA - oy * sinA;
          const by = this.y + ox * sinA + oy * cosA;
          const worldAng = this.renderAngle + (sb.angleOffset || 0);
          spawnCustomSubBarrelShots(this, sb, bx, by, worldAng, projectilesOut);
        }
        for (let i = 0; i < this.customSubTurrets.length; i++) {
          const st = this.customSubTurrets[i];
          const mx = this.x + (baseR * (st.offsetXScale || 0)) * cosA - (baseR * (st.offsetYScale || 0)) * sinA;
          const my = this.y + (baseR * (st.offsetXScale || 0)) * sinA + (baseR * (st.offsetYScale || 0)) * cosA;
          const tAim = st.aimAngle ?? (this.renderAngle + (st.angleOffset || 0));
          const tCos = Math.cos(tAim);
          const tSin = Math.sin(tAim);
          for (let j = 0; j < st.barrels.length; j++) {
            const b = st.barrels[j];
            if (!b.shootsBullet || b.fireOnBurst === false) continue;
            const bAng = tAim + (b.angleOffset || 0);
            const bx = mx + (baseR * (b.gapScale || 0)) * tCos - (baseR * (b.offsetScale || 0)) * tSin;
            const by = my + (baseR * (b.gapScale || 0)) * tSin + (baseR * (b.offsetScale || 0)) * tCos;
            spawnCustomSubBarrelShots(this, b, bx, by, bAng, projectilesOut);
          }
        }
      }
      if (!this.dead) {
        this.kill();
      }
      return true;
    }

    if (projectilesOut) {
      const cfg = this.detonateConfig;
      const dmgMult = cfg.damage ?? 0.60;
      const penMult = cfg.penetration ?? 0.60;
      const radius = cfg.bulletRadius ?? 6.0;
      const lifetime = cfg.lifetime ?? 1.5;
      const bulletOpts = extractBulletOptions(cfg);
      if (this.owner && (!bulletOpts || !bulletOpts.owner)) {
        if (bulletOpts) bulletOpts.owner = this.owner;
      }

      if (Array.isArray(cfg.anglesDeg) && cfg.anglesDeg.length > 0) {
        const baseAngle = this.currentAngle ?? this.renderAngle ?? 0;
        const childDmg = cfg.scaleFromParent
          ? this.damage * (cfg.damage ?? 0.50)
          : (this.missileStats ? this.missileStats.baseDamage : 7.0) * dmgMult;
        const childPen = cfg.scaleFromParent
          ? (this.maxPenetration || this.penetration || 2.0) * (cfg.penetration ?? 0.50)
          : (this.missileStats ? this.missileStats.basePenetration : 2.0) * penMult;
        const childSpd = cfg.scaleFromParent
          ? (this.initialSpeed || this.speed || 160) * (cfg.bulletSpeed ?? 0.95)
          : (this.missileStats ? this.missileStats.baseSpeed : 160) * (cfg.bulletSpeed ?? 0.95);
        const childRadius = cfg.scaleFromParent
          ? (this.baseRadius || this.radius || 7.0) * (cfg.bulletSize ?? 0.65)
          : radius;
        const childOpts = bulletOpts ? { ...bulletOpts } : (this.owner ? { owner: this.owner } : undefined);

        for (let k = 0; k < cfg.anglesDeg.length; k++) {
          const shotAngle = baseAngle + (cfg.anglesDeg[k] * Math.PI) / 180;
          projectilesOut.push(
            new Projectile(
              this.x,
              this.y,
              Math.cos(shotAngle) * childSpd,
              Math.sin(shotAngle) * childSpd,
              childRadius,
              lifetime,
              childDmg,
              childPen,
              this.color,
              this.strokeColor,
              childOpts ? { ...childOpts } : undefined
            )
          );
        }
      } else {
        const rings = cfg.rings || 4;
        const perRing = cfg.perRing || 6;
        const ringSpeeds = Array.isArray(cfg.ringSpeeds) && cfg.ringSpeeds.length > 0
          ? cfg.ringSpeeds
          : [0.2, 0.4, 0.6, 0.8];
        const ringAngleStep = cfg.ringAngleStep ?? (Math.PI / perRing);

        const stats = this.missileStats;
        const baseDmg = stats ? stats.baseDamage : 7.0;
        const basePen = stats ? stats.basePenetration : 2.0;
        const baseSpd = stats ? stats.baseSpeed : 160;
        const baseAngle = this.renderAngle ?? this.currentAngle ?? 0;

        const childOpts = bulletOpts ? { ...bulletOpts } : (this.owner ? { owner: this.owner } : undefined);

        for (let r = 0; r < rings; r++) {
          const spdMult = ringSpeeds[r] ?? ringSpeeds[ringSpeeds.length - 1] ?? 0.5;
          const ringSpd = baseSpd * spdMult;
          const ringOffset = (r % 2) * ringAngleStep;

          for (let k = 0; k < perRing; k++) {
            const shotAngle = baseAngle + ringOffset + (k * Math.PI * 2) / perRing;
            projectilesOut.push(
              new Projectile(
                this.x,
                this.y,
                Math.cos(shotAngle) * ringSpd,
                Math.sin(shotAngle) * ringSpd,
                radius,
                lifetime,
                baseDmg * dmgMult,
                basePen * penMult,
                this.color,
                this.strokeColor,
                childOpts ? { ...childOpts } : undefined
              )
            );
          }
        }
      }
    }

    if (!this.dead) {
      this.kill();
    }
    return true;
  }

  update(dt, projectilesOut = null, autoTargetContext = null) {
    if (this.isDying) {
      if (this.detonateConfig?.onDestroy && !this.hasDetonated && projectilesOut) {
        this.detonate(projectilesOut, { allowDead: true });
      }
      this.deathTimer += dt;
      const progress = Math.min(1.0, this.deathTimer / this.deathDuration);
      this.radius = this.baseRadius * (1.0 + progress * this.deathExpandScale);
      this.x += this.vx * dt * 0.25;
      this.y += this.vy * dt * 0.25;

      if (this.deathTimer >= this.deathDuration) {
        this.destroyed = true;
      }
      return;
    }

    if (this.isAmmoRackExplosion) {
      this.explosionAge += dt;
      const progress = Math.min(1.0, this.explosionAge / this.explosionExpandDuration);
      const expandEased = 1.0 - Math.pow(1.0 - progress, 3);
      this.radius = this.explosionStartRadius + (this.explosionMaxRadius - this.explosionStartRadius) * expandEased;
      this.explosionAlpha = progress < 0.22
        ? 1.0
        : Math.max(0, 1.0 - Math.pow((progress - 0.22) / 0.78, 1.3));
      this.lifetime = Math.max(0, this.explosionExpandDuration - this.explosionAge);
      if (this.explosionAge >= this.explosionExpandDuration) {
        this.dead = true;
        this.destroyed = true;
      }
      return;
    }

    if (this.parryGraceTimer > 0) {
      this.parryGraceTimer = Math.max(0, this.parryGraceTimer - dt);
    }

    if (this.isBoomerang) {
      if (this.boomerangPhase === 'outbound') {
        this.boomerangOutboundTime += dt;
        const projDist = (this.x - this.boomerangOriginX) * this.boomerangDirX + (this.y - this.boomerangOriginY) * this.boomerangDirY;
        const rem = Math.max(0, this.boomerangTargetDist - projDist);
        const decelDist = Math.min(this.boomerangTargetDist * 0.45, Math.max(85, this.initialSpeed * 0.42));
        if (rem <= 8 || this.boomerangOutboundTime >= this.boomerangMaxOutboundTime) {
          this.boomerangPhase = 'hover';
          this.boomerangHoverTimer = this.boomerangHoverDuration;
          this.vx *= 0.4;
          this.vy *= 0.4;
        } else {
          const spdFactor = (rem < decelDist) ? Math.max(0.10, rem / decelDist) : 1.0;
          const desiredSpd = this.initialSpeed * spdFactor;
          const desiredVx = this.boomerangDirX * desiredSpd;
          const desiredVy = this.boomerangDirY * desiredSpd;
          const blend = Math.min(1.0, 10.0 * dt);
          this.vx += (desiredVx - this.vx) * blend;
          this.vy += (desiredVy - this.vy) * blend;
        }
      } else if (this.boomerangPhase === 'hover') {
        const hoverDrag = Math.exp(-9.0 * dt);
        this.vx *= hoverDrag;
        this.vy *= hoverDrag;
        this.boomerangHoverTimer -= dt;
        if (this.boomerangHoverTimer <= 0) {
          this.boomerangPhase = 'return';
        }
      } else {
        const hasOwner = Boolean(this.owner && !this.owner.dead && !this.owner.destroyed);
        const tx = hasOwner ? this.owner.x : this.boomerangOriginX;
        const ty = hasOwner ? this.owner.y : this.boomerangOriginY;
        const dx = tx - this.x;
        const dy = ty - this.y;
        const dist = Math.hypot(dx, dy);
        let desiredVx = 0;
        let desiredVy = 0;
        if (dist > 10) {
          const returnMaxSpd = this.initialSpeed * 1.18;
          const easeSpd = dist < 80 ? (returnMaxSpd * Math.max(0.22, dist / 80)) : returnMaxSpd;
          desiredVx = (dx / dist) * easeSpd;
          desiredVy = (dy / dist) * easeSpd;
        } else if (hasOwner) {
          desiredVx = (this.owner.vx || 0) * 0.85 + dx * 6.0;
          desiredVy = (this.owner.vy || 0) * 0.85 + dy * 6.0;
        }
        const steer = Math.min(1.0, 5.2 * dt);
        this.vx += (desiredVx - this.vx) * steer;
        this.vy += (desiredVy - this.vy) * steer;
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (this.spinSpeed) {
        this.renderAngle += this.spinSpeed * dt;
        this.trapAngle = this.renderAngle;
      }
    } else if (this.isSetTrap) {
      if (this.anchorActive) {
        const adx = this.anchorX - this.x;
        const ady = this.anchorY - this.y;
        const distToAnchor = Math.hypot(adx, ady);
        if (!this.anchorSettled) {
          if (distToAnchor <= 5) {
            this.x = this.anchorX;
            this.y = this.anchorY;
            this.vx = 0;
            this.vy = 0;
            this.anchorSettled = true;
          } else {
            const desiredSpd = Math.min(this.speed, Math.max(24, distToAnchor * 7.5));
            if (this.setTrapTurnRate > 0) {
              const targetAngle = Math.atan2(ady, adx);
              const curSpd = Math.hypot(this.vx, this.vy);
              const curAngle = curSpd > 1e-4 ? Math.atan2(this.vy, this.vx) : targetAngle;
              const diff = Math.atan2(Math.sin(targetAngle - curAngle), Math.cos(targetAngle - curAngle));
              const proximityBoost = Math.max(0, (180 - distToAnchor) * 0.08);
              const maxTurn = (this.setTrapTurnRate + proximityBoost) * dt;
              const nextAngle = Math.abs(diff) <= maxTurn
                ? targetAngle
                : (curAngle + Math.sign(diff) * maxTurn);
              this.vx = Math.cos(nextAngle) * desiredSpd;
              this.vy = Math.sin(nextAngle) * desiredSpd;
            } else {
              this.vx = (adx / distToAnchor) * desiredSpd;
              this.vy = (ady / distToAnchor) * desiredSpd;
            }
            this.x += this.vx * dt;
            this.y += this.vy * dt;
            if (this.initialSpeed > 0 && this.spinSpeed) {
              this.renderAngle += this.spinSpeed * (desiredSpd / this.initialSpeed) * dt;
              this.trapAngle = this.renderAngle;
            }
          }
        } else {
          if (distToAnchor > 1.5) {
            const pull = Math.min(this.speed * 0.65, distToAnchor * 5.0);
            this.vx = (adx / distToAnchor) * pull;
            this.vy = (ady / distToAnchor) * pull;
            this.x += this.vx * dt;
            this.y += this.vy * dt;
          } else {
            this.vx = 0;
            this.vy = 0;
          }
        }
      } else {
        const dragFactor = Math.exp(-this.drag * dt);
        this.vx *= dragFactor;
        this.vy *= dragFactor;
        if (Math.hypot(this.vx, this.vy) < this.stopSpeed) {
          this.vx = 0;
          this.vy = 0;
        }
        this.x += this.vx * dt;
        this.y += this.vy * dt;
      }
    } else if (this.applyDrag) {
      const dragFactor = Math.exp(-this.drag * dt);
      this.vx *= dragFactor;
      this.vy *= dragFactor;

      const currentSpeed = Math.hypot(this.vx, this.vy);
      if (currentSpeed < this.stopSpeed) {
        this.vx = 0;
        this.vy = 0;
        if (this.customProjectile?.hasCustomSpin && this.spinSpeed) {
          this.renderAngle += this.spinSpeed * dt;
          this.trapAngle = this.renderAngle;
        }
      } else if (this.initialSpeed > 0 && this.spinSpeed) {
        const spinFactor = this.customProjectile?.hasCustomSpin ? 1.0 : (currentSpeed / this.initialSpeed);
        this.renderAngle += this.spinSpeed * spinFactor * dt;
        this.trapAngle = this.renderAngle;
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;
    } else if (this.isWaveBullet) {
      const prevSin = Math.sin(this.waveOmega * this.waveElapsed);
      this.waveElapsed += dt;
      const nextSin = Math.sin(this.waveOmega * this.waveElapsed);
      const dLat = this.wavePolarity * this.waveAmplitude * (nextSin - prevSin);
      const safeDt = Math.max(1e-5, dt);
      this.vx = this.waveFwdX * this.speed + (this.wavePerpX * dLat) / safeDt;
      this.vy = this.waveFwdY * this.speed + (this.wavePerpY * dLat) / safeDt;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.currentAngle = Math.atan2(this.vy, this.vx);
      if (this.spinSpeed) {
        this.renderAngle += this.spinSpeed * dt;
      } else {
        this.renderAngle = this.currentAngle + this.angleOffset;
      }
    } else {
      if (this.isChainBounce && !this.dead) {
        if (this.chainTarget && (this.chainTarget.dead || this.chainTarget.isDying || this.chainTarget.destroyed)) {
          this.chainTarget = null;
        }
        if (this._chainHasBounced && !this.chainTarget) {
          if (autoTargetContext) {
            this.chainTarget = this.findNextChainTarget(this.x, this.y, autoTargetContext.enemies, autoTargetContext.shapes);
          }
          if (!this.chainTarget) {
            this.kill();
            return;
          }
        }

        if (this.chainTarget) {
          const cdx = this.chainTarget.x - this.x;
          const cdy = this.chainTarget.y - this.y;
          const cDist = Math.hypot(cdx, cdy);
          if (cDist > 0.001) {
            this.currentAngle = Math.atan2(cdy, cdx);
            this.targetAngle = this.currentAngle;
            this.vx = (cdx / cDist) * this.speed;
            this.vy = (cdy / cDist) * this.speed;
          }
          const stepDist = this.speed * dt;
          const contactDist = this.radius + (this.chainTarget.radius || 16);
          if (cDist > 0.001 && stepDist >= Math.max(0, cDist - contactDist * 0.5)) {
            const clampedStep = Math.max(0, cDist - contactDist * 0.25);
            this.x += (cdx / cDist) * Math.min(stepDist, clampedStep);
            this.y += (cdy / cDist) * Math.min(stepDist, clampedStep);
          } else {
            this.x += this.vx * dt;
            this.y += this.vy * dt;
          }
          this.renderAngle = this.spinSpeed ? (this.renderAngle + this.spinSpeed * dt) : (this.currentAngle + this.angleOffset);
        } else {
          const angleDiff = Math.atan2(Math.sin(this.targetAngle - this.currentAngle), Math.cos(this.targetAngle - this.currentAngle));
          this.currentAngle += angleDiff * Math.min(1.0, this.turnSpeed * dt);
          this.vx = Math.cos(this.currentAngle) * this.speed;
          this.vy = Math.sin(this.currentAngle) * this.speed;
          this.x += this.vx * dt;
          this.y += this.vy * dt;
          this.renderAngle = this.spinSpeed ? (this.renderAngle + this.spinSpeed * dt) : (this.currentAngle + this.angleOffset);
        }
      } else {
        if (this.isHoming && !this.dead) {
          if (this.homingDelay > 0) {
            this.homingDelay -= dt;
          } else if (autoTargetContext) {
            const autoEnemies = autoTargetContext.enemies || [];
            const autoShapes = autoTargetContext.shapes || [];
            const range = this.homingRange || 780;
            const rangeSq = range * range;
            let bestDistSq = rangeSq;
            let targetEntity = null;

            const eList = (autoEnemies._spatialGrid && autoEnemies._spatialGridLen === autoEnemies.length)
              ? autoEnemies._spatialGrid.query(this.x, this.y, range, _wepEnemyQueryScratch, 40)
              : autoEnemies;
            for (let j = 0; j < eList.length; j++) {
              const e = eList[j];
              if (!e || e.dead || e.isDying || e.destroyed) continue;
              if (e.cloakAlpha !== undefined && e.cloakAlpha < 0.28) continue;
              const dx = e.x - this.x;
              const dy = e.y - this.y;
              const dSq = dx * dx + dy * dy;
              if (dSq < bestDistSq) {
                bestDistSq = dSq;
                targetEntity = e;
              }
            }

            if (!targetEntity && autoShapes.length > 0) {
              let bestShapeScore = -Infinity;
              const pxPerFrame = Math.max(2.5, this.speed / 60);
              const shapePenDrain = CONFIG.WEAPONS.shapePenetrationDrain || 3.0;
              const penHits = Math.max(1, Math.ceil((this.penetration || 1) / shapePenDrain));
              const sList = (autoShapes._spatialGrid && autoShapes._spatialGridLen === autoShapes.length)
                ? autoShapes._spatialGrid.query(this.x, this.y, range, _wepShapeQueryScratch, 40)
                : autoShapes;
              for (let j = 0; j < sList.length; j++) {
                const s = sList[j];
                if (!s || s.dead || s.destroyed || s.isSolidWall || s.config?.ignoreAutoTarget) continue;
                const dx = s.x - this.x;
                const dy = s.y - this.y;
                const dSq = dx * dx + dy * dy;
                if (dSq > rangeSq) continue;
                const overlapFrames = Math.max(1, Math.floor(((s.radius || 30) * 2 + this.radius * 2) / pxPerFrame));
                const effHits = Math.min(penHits, overlapFrames);
                const estDps = Math.max(8, (this.damage || 3) * effHits * 3);
                const shapeScore = scoreWeaponShapeTarget(s, Math.sqrt(dSq), estDps, false);
                if (shapeScore > bestShapeScore) {
                  bestShapeScore = shapeScore;
                  targetEntity = s;
                }
              }
            }

            if (targetEntity) {
              this.targetAngle = Math.atan2(targetEntity.y - this.y, targetEntity.x - this.x);
            }
          }
        }

        const angleDiff = Math.atan2(Math.sin(this.targetAngle - this.currentAngle), Math.cos(this.targetAngle - this.currentAngle));
        this.currentAngle += angleDiff * Math.min(1.0, this.turnSpeed * dt);

        this.vx = Math.cos(this.currentAngle) * this.speed;
        this.vy = Math.sin(this.currentAngle) * this.speed;

        this.x += this.vx * dt;
        this.y += this.vy * dt;

        if (this.spinSpeed) {
          this.renderAngle += this.spinSpeed * dt;
        } else {
          this.renderAngle = this.currentAngle + this.angleOffset;
        }
      }
    }

    if (this.isMissile && this.missileTurrets.length > 0 && !this.dead) {
      const stats = this.missileStats;
      const reloadRate = stats ? (stats.reloadFireRateMult || 1.0) : 1.0;
      const loaderMult = stats ? (stats.loaderCrewMult || 1.0) : 1.0;
      const baseDmg = stats ? stats.baseDamage : 7.0;
      const basePen = stats ? stats.basePenetration : 2.0;
      const baseSpd = stats ? stats.baseSpeed : 160;

      for (let i = 0; i < this.missileTurrets.length; i++) {
        const mt = this.missileTurrets[i];
        mt.recoilOffset = Math.max(0, mt.recoilOffset - dt * 28);

        if (mt.delayTimer > 0) {
          mt.delayTimer -= dt;
          continue;
        }

        mt.shootTimer -= dt;
        if (mt.shootTimer <= 0) {
          mt.shootTimer = Math.max(0.03, ((mt.fireRateTicks / 60) / reloadRate) * loaderMult);
          mt.recoilOffset = mt.recoilDistance;

          const barrelAngle = this.renderAngle + mt.angleOffset;
          const tipDist = this.radius + mt.protrudeLength + mt.xOffset;
          const perpAngle = barrelAngle + Math.PI / 2;
          const spawnX = this.x + Math.cos(barrelAngle) * tipDist + Math.cos(perpAngle) * mt.yOffset;
          const spawnY = this.y + Math.sin(barrelAngle) * tipDist + Math.sin(perpAngle) * mt.yOffset;

          if (projectilesOut) {
            const shotAngle = barrelAngle + (mt.spread ? (Math.random() - 0.5) * mt.spread : 0);
            const subSpeed = baseSpd * mt.bulletSpeedMult;
            const childOpts = mt.bulletOptions
              ? { ...mt.bulletOptions, ...(this.owner ? { owner: this.owner } : {}) }
              : (this.owner ? { owner: this.owner } : undefined);
            projectilesOut.push(
              new Projectile(
                spawnX,
                spawnY,
                Math.cos(shotAngle) * subSpeed,
                Math.sin(shotAngle) * subSpeed,
                mt.bulletRadius,
                mt.lifetime,
                baseDmg * mt.damageMult,
                basePen * mt.penetrationMult,
                this.color,
                this.strokeColor,
                childOpts
              )
            );
          }

          if (mt.thrustSpeedStep > 0) {
            const pushAngle = barrelAngle + Math.PI;
            const forwardFactor = Math.cos(pushAngle - this.currentAngle);
            if (forwardFactor > 0) {
              this.speed = Math.min(this.maxSpeed, this.speed + mt.thrustSpeedStep * forwardFactor);
            }
          }
        }
      }
    }

    if (this.autoTurret && !this.dead) {
      const t = this.autoTurret;
      const tRadius = this.baseRadius || this.radius;
      const sizeMult = t.sizeMultiplier ?? 1.0;
      t.recoilOffset = Math.max(0, (t.recoilOffset || 0) - dt * (t.recoilDecay ?? (CONFIG.WEAPONS.barrelRecoilDecay || 35)));
      if (t.shootTimer > 0) t.shootTimer = Math.max(0, t.shootTimer - dt);

      const mountAngle = normalizeAngRad(this.renderAngle + (t.angleOffset || 0));
      const fovDeg = t.autoFov ?? 360;
      const isFullRot = fovDeg >= 360;
      const fovHalf = isFullRot ? Math.PI : ((fovDeg * Math.PI) / 360);
      const range = (t.autoRange || 460) * sizeMult;
      const rangeSq = range * range;

      if (t.aimAngle === null || t.aimAngle === undefined) {
        t.aimAngle = mountAngle;
      } else if (!isFullRot) {
        const clampedPrev = clampAngRad(normalizeAngRad(t.aimAngle - mountAngle), -fovHalf, fovHalf);
        t.aimAngle = normalizeAngRad(mountAngle + clampedPrev);
      }

      const autoEnemies = autoTargetContext?.enemies || [];
      const autoShapes = autoTargetContext?.shapes || [];
      const autoFriendlies = autoTargetContext?.friendlyUnits || null;
      const autoOwner = autoTargetContext?.ownerUnit || this.owner || null;
      const isHealingAuto = Boolean(t.isHealing || t.bulletOptions?.isHealing);
      const tStats = this.autoTurretStats;
      const reloadRate = tStats ? (tStats.reloadFireRateMult || 1.0) : 1.0;
      const loaderMult = tStats ? (tStats.loaderCrewMult || 1.0) : 1.0;
      const baseDmg = tStats ? tStats.baseDamage : 7.0;
      const basePen = tStats ? tStats.basePenetration : 2.0;
      const baseSpd = tStats ? tStats.baseSpeed : 160;
      const tDmg = t.bulletDamage !== null ? t.bulletDamage : (baseDmg * (t.damageMult ?? 0.34));
      const tPen = t.bulletPenetration !== null ? t.bulletPenetration : (basePen * (t.penetrationMult ?? 0.40));
      const tSpeed = t.shellSpeed !== null ? t.shellSpeed : (baseSpd * (t.bulletSpeedMult ?? 0.90));
      const tRad = (t.bulletRadius !== null ? t.bulletRadius : 4.8) * (t.bulletSizeMult ?? 1.0);
      const tLife = t.lifetime !== null ? t.lifetime : 1.3;
      const minIntervalSec = CONFIG.WEAPONS.reloadScaling?.minFireIntervalSec ?? 0.10;
      const tInterval = t.fireIntervalSec ?? Math.max(minIntervalSec, (((t.fireRateTicks || 75) / 60) / reloadRate) * loaderMult);

      const shapePenDrain = CONFIG.WEAPONS.shapePenetrationDrain || 3.0;
      const penHits = Math.max(1, Math.ceil(tPen / shapePenDrain));
      const pxPerFrame = Math.max(2.5, tSpeed / 60);
      const rateFactor = (tDmg * Math.max(1, t.bulletsPerShot || 1)) / Math.max(0.18, tInterval);
      const { bestRel, bestWorld } = isHealingAuto
        ? findHealingAutoTarget(
          this.x,
          this.y,
          mountAngle,
          isFullRot,
          fovHalf,
          range,
          rangeSq,
          autoFriendlies,
          autoOwner,
          _autoTargetOutScratch
        )
        : findAutoTurretTarget(
          this.x,
          this.y,
          mountAngle,
          isFullRot,
          fovHalf,
          range,
          rangeSq,
          autoEnemies,
          autoShapes,
          penHits,
          pxPerFrame,
          rateFactor,
          tRad * 2,
          false,
          _autoTargetOutScratch
        );

      let desiredRel = 0;
      let desiredWorld = mountAngle;
      let autoFire = false;
      if (bestRel !== null) {
        desiredRel = isFullRot ? bestRel : clampAngRad(bestRel, -fovHalf, fovHalf);
        desiredWorld = isFullRot ? normalizeAngRad(bestWorld) : normalizeAngRad(mountAngle + desiredRel);
        autoFire = Math.abs(normalizeAngRad(desiredWorld - t.aimAngle)) < 0.38;
      }

      const maxStep = (t.turnSpeed ?? 9.5) * dt;
      if (isFullRot) {
        const diff = normalizeAngRad(desiredWorld - t.aimAngle);
        t.aimAngle = Math.abs(diff) <= maxStep ? desiredWorld : normalizeAngRad(t.aimAngle + Math.sign(diff) * maxStep);
      } else {
        const curRel = clampAngRad(normalizeAngRad(t.aimAngle - mountAngle), -fovHalf, fovHalf);
        const diff = desiredRel - curRel;
        const nextRel = Math.abs(diff) <= maxStep ? desiredRel : curRel + Math.sign(diff) * maxStep;
        t.aimAngle = normalizeAngRad(mountAngle + clampAngRad(nextRel, -fovHalf, fovHalf));
      }
      t.autoShouldFire = autoFire;

      if (autoFire && projectilesOut && t.shootsBullet && t.shootTimer <= 0) {
        t.shootTimer = tInterval;
        t.recoilOffset = t.recoilDistance ?? 3;
        const barrelAngle = t.aimAngle;
        const baseLen = (t.length !== null ? t.length : tRadius * t.lengthScale) * sizeMult;
        const baseDist = (t.xOffset !== null ? t.xOffset : tRadius * (t.xOffsetScale || 0)) * sizeMult;
        const frontDist = Math.max(baseDist, baseDist + baseLen - tRad);
        const perpOffset = (t.yOffset !== null ? t.yOffset : tRadius * (t.yOffsetScale || 0)) * sizeMult;
        const bx = this.x + Math.cos(barrelAngle) * frontDist - Math.sin(barrelAngle) * perpOffset;
        const by = this.y + Math.sin(barrelAngle) * frontDist + Math.cos(barrelAngle) * perpOffset;
        const shotCount = Math.max(1, t.bulletsPerShot || 1);
        const spread = t.spread || 0;
        for (let b = 0; b < shotCount; b++) {
          const shotAngle = barrelAngle + (spread ? (Math.random() - 0.5) * spread : 0);
          const childAutoOpts = t.bulletOptions
            ? { ...t.bulletOptions, ...(autoOwner ? { owner: autoOwner } : {}), ...(isHealingAuto ? { isHealing: true } : {}) }
            : ((autoOwner || isHealingAuto) ? { ...(autoOwner ? { owner: autoOwner } : {}), ...(isHealingAuto ? { isHealing: true } : {}) } : undefined);
          projectilesOut.push(
            new Projectile(
              bx,
              by,
              Math.cos(shotAngle) * tSpeed,
              Math.sin(shotAngle) * tSpeed,
              tRad,
              tLife,
              tDmg,
              tPen,
              this.color,
              this.strokeColor,
              childAutoOpts
            )
          );
        }
      }
    }

    this.customElapsed += dt;

    if (!this.dead && this.customSubBarrels.length > 0) {
      const baseR = this.baseRadius || this.radius || 10;
      const cosA = Math.cos(this.renderAngle);
      const sinA = Math.sin(this.renderAngle);
      for (let i = 0; i < this.customSubBarrels.length; i++) {
        const sb = this.customSubBarrels[i];
        sb.recoilOffset = Math.max(0, (sb.recoilOffset || 0) - dt * 26);
        if (!sb.shootsBullet || !sb.alwaysFire || !projectilesOut) continue;
        sb.timer -= dt;
        if (sb.timer <= 0) {
          sb.timer = Math.max(0.12, 0.55 * (sb.stats?.reload || 1));
          sb.recoilOffset = Math.min(baseR * 0.25, 3.5);
          const ox = baseR * (sb.worldXScale || 0);
          const oy = baseR * (sb.worldYScale || 0);
          const bx = this.x + ox * cosA - oy * sinA;
          const by = this.y + ox * sinA + oy * cosA;
          const worldAng = this.renderAngle + (sb.angleOffset || 0);
          spawnCustomSubBarrelShots(this, sb, bx, by, worldAng, projectilesOut);
        }
      }
    }

    if (!this.dead && this.customSubTurrets.length > 0) {
      const baseR = this.baseRadius || this.radius || 10;
      const cosA = Math.cos(this.renderAngle);
      const sinA = Math.sin(this.renderAngle);
      const enemies = autoTargetContext?.enemies || [];
      const shapes = autoTargetContext?.shapes || [];

      for (let i = 0; i < this.customSubTurrets.length; i++) {
        const st = this.customSubTurrets[i];
        const mx = this.x + (baseR * (st.offsetXScale || 0)) * cosA - (baseR * (st.offsetYScale || 0)) * sinA;
        const my = this.y + (baseR * (st.offsetXScale || 0)) * sinA + (baseR * (st.offsetYScale || 0)) * cosA;
        const mountAngle = this.renderAngle + (st.angleOffset || 0);
        const range = st.autoRange || 520;
        const rangeSq = range * range;
        const fovHalf = ((st.autoFov || 360) * Math.PI) / 360;
        const isFullRot = (st.autoFov || 360) >= 359;

        let target = null;
        let bestDistSq = rangeSq;
        const eList = (enemies._spatialGrid && enemies._spatialGridLen === enemies.length)
          ? enemies._spatialGrid.query(mx, my, range, _wepEnemyQueryScratch, 30)
          : enemies;
        for (let j = 0; j < eList.length; j++) {
          const e = eList[j];
          if (!e || e.dead || e.isDying || e.destroyed) continue;
          const dx = e.x - mx;
          const dy = e.y - my;
          const dSq = dx * dx + dy * dy;
          if (dSq >= bestDistSq) continue;
          if (!isFullRot) {
            const rel = Math.atan2(Math.sin(Math.atan2(dy, dx) - mountAngle), Math.cos(Math.atan2(dy, dx) - mountAngle));
            if (Math.abs(rel) > fovHalf) continue;
          }
          bestDistSq = dSq;
          target = e;
        }
        if (!target && shapes.length > 0) {
          const sList = (shapes._spatialGrid && shapes._spatialGridLen === shapes.length)
            ? shapes._spatialGrid.query(mx, my, range, _wepShapeQueryScratch, 30)
            : shapes;
          for (let j = 0; j < sList.length; j++) {
            const s = sList[j];
            if (!s || s.dead || s.destroyed || s.isSolidWall || s.config?.ignoreAutoTarget) continue;
            const dx = s.x - mx;
            const dy = s.y - my;
            const dSq = dx * dx + dy * dy;
            if (dSq >= bestDistSq) continue;
            if (!isFullRot) {
              const rel = Math.atan2(Math.sin(Math.atan2(dy, dx) - mountAngle), Math.cos(Math.atan2(dy, dx) - mountAngle));
              if (Math.abs(rel) > fovHalf) continue;
            }
            bestDistSq = dSq;
            target = s;
          }
        }

        let autoFire = false;
        if (target) {
          const desired = Math.atan2(target.y - my, target.x - mx);
          const diff = Math.atan2(Math.sin(desired - st.aimAngle), Math.cos(desired - st.aimAngle));
          const step = 9.5 * dt;
          st.aimAngle = Math.abs(diff) <= step ? desired : (st.aimAngle + Math.sign(diff) * step);
          autoFire = Math.abs(diff) < 0.42;
        } else if (st.uncontrolled) {
          st.aimAngle += 1.2 * dt;
        } else {
          st.aimAngle = mountAngle;
        }

        const tCos = Math.cos(st.aimAngle);
        const tSin = Math.sin(st.aimAngle);
        for (let j = 0; j < st.barrels.length; j++) {
          const b = st.barrels[j];
          b.recoilOffset = Math.max(0, (b.recoilOffset || 0) - dt * 26);
          if (b.timer > 0) b.timer -= dt;
          if ((autoFire || b.alwaysFire) && b.shootsBullet && projectilesOut && b.timer <= 0) {
            b.timer = Math.max(0.14, 0.55 * (b.stats?.reload || 1));
            b.recoilOffset = Math.min(baseR * 0.22, 3.0);
            const bAng = st.aimAngle + (b.angleOffset || 0);
            const bx = mx + (baseR * (b.gapScale || 0)) * tCos - (baseR * (b.offsetScale || 0)) * tSin;
            const by = my + (baseR * (b.gapScale || 0)) * tSin + (baseR * (b.offsetScale || 0)) * tCos;
            spawnCustomSubBarrelShots(this, b, bx, by, bAng, projectilesOut);
          }
        }
      }
    }

    this.lifetime -= dt;
    if (this.lifetime <= 0) {
      if (this.detonateConfig && this.detonateConfig.onExpire && !this.hasDetonated) {
        this.detonate(projectilesOut);
      } else {
        this.kill();
      }
    } else if (this.penetration <= 0) {
      if (this.detonateConfig?.onDestroy && !this.hasDetonated) {
        this.detonate(projectilesOut);
      } else {
        this.kill();
      }
    }
  }

  applyCenterRepulsion(objX, objY, dt, repelStrength = CONFIG.WEAPONS.repelStrength) {
    if (this.dead) return;
    const dx = this.x - objX;
    const dy = this.y - objY;
    let dist = Math.hypot(dx, dy);
    if (dist === 0) dist = 0.01;

    const nx = dx / dist;
    const ny = dy / dist;

    this.vx += nx * repelStrength * dt;
    this.vy += ny * repelStrength * dt;
    this.vx *= 0.96;
    this.vy *= 0.96;
  }

  takePenetrationDamage(amount) {
    if (this.dead || this.isAmmoRackExplosion) return;
    this.penetration -= amount;
    if (this.penetration <= 0) {
      this.kill();
    }
  }

  draw(ctx) {
    if (this.isAmmoRackExplosion) {
      const alpha = Math.max(0, Math.min(1, this.explosionAlpha ?? 1));
      if (alpha <= 0.005) return;
      const progress = Math.min(1.0, (this.explosionAge || 0) / Math.max(0.05, this.explosionExpandDuration || 0.42));
      ctx.save();
      ctx.globalAlpha = alpha;
      // Expanding outer blast body
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
      ctx.fillStyle = this.color || '#ff7b29';
      ctx.globalAlpha = alpha * 0.62;
      ctx.fill();
      ctx.globalAlpha = alpha;
      ctx.lineWidth = Math.max(2, (1.0 - progress * 0.72) * 8);
      ctx.strokeStyle = this.strokeColor || '#c93818';
      ctx.stroke();

      // Hot inner flash core that dissipates earlier
      if (progress < 0.65) {
        const coreRatio = 1.0 - (progress / 0.65);
        ctx.beginPath();
        ctx.arc(this.x, this.y, Math.max(2, this.radius * (0.58 - progress * 0.25)), 0, Math.PI * 2);
        ctx.fillStyle = '#fff3b0';
        ctx.globalAlpha = alpha * coreRatio * 0.9;
        ctx.fill();
      }
      ctx.restore();
      return;
    }

    ctx.save();
    if (this.isDying) {
      const alpha = Math.max(0, 1.0 - (this.deathTimer / this.deathDuration));
      ctx.globalAlpha = alpha;
    }

    if (this.isMissile && Array.isArray(this.missileTurrets) && this.missileTurrets.length > 0) {
      for (let i = 0; i < this.missileTurrets.length; i++) {
        const mt = this.missileTurrets[i];
        const barrelLen = Math.max(this.radius + 2, this.radius + mt.protrudeLength - (mt.recoilOffset || 0));
        const bx = mt.xOffset || 0;
        const by = mt.yOffset || 0;
        const halfBack = mt.width / 2;
        const halfFront = mt.frontWidth / 2;

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.renderAngle + mt.angleOffset);
        const mtFill = mt.fillColor || '#999999';
        ctx.fillStyle = applyCanvasFill(ctx, mtFill, 0, 0, this.radius);
        ctx.strokeStyle = applyCanvasStroke(ctx, mtFill, mt.strokeColor || '#727272', 0, 0, this.radius);
        ctx.lineWidth = mt.strokeWidth;
        ctx.lineJoin = mt.lineJoin;
        ctx.beginPath();
        ctx.moveTo(bx, by - halfBack);
        ctx.lineTo(bx + barrelLen, by - halfFront);
        ctx.lineTo(bx + barrelLen, by + halfFront);
        ctx.lineTo(bx, by + halfBack);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    const drawCustomLayers = (layerPred) => {
      const subParts = Array.isArray(this.customSubParts) ? this.customSubParts : null;
      const subBarrels = Array.isArray(this.customSubBarrels) ? this.customSubBarrels : null;
      const subTurrets = Array.isArray(this.customSubTurrets) ? this.customSubTurrets : null;
      if ((!subParts || !subParts.length) && (!subBarrels || !subBarrels.length) && (!subTurrets || !subTurrets.length)) return;
      const cosA = Math.cos(this.renderAngle);
      const sinA = Math.sin(this.renderAngle);
      if (subBarrels && subBarrels.length > 0) {
        for (let i = 0; i < subBarrels.length; i++) {
          const sb = subBarrels[i];
          if (!layerPred(sb.layer ?? -1)) continue;
          const ox = this.radius * (sb.worldXScale || 0);
          const oy = this.radius * (sb.worldYScale || 0);
          const bx = this.x + ox * cosA - oy * sinA;
          const by = this.y + ox * sinA + oy * cosA;
          drawCustomSubBarrelShape(ctx, sb, this.radius, bx, by, this.renderAngle + (sb.angleOffset || 0), this.color, this.strokeColor);
        }
      }
      if (subParts && subParts.length > 0) {
        ctx.save();
        ctx.translate(this.x, this.y);
        drawCustomSubParts(ctx, subParts, this.radius, this.renderAngle, this.customElapsed || 0, this.color, this.strokeColor, layerPred);
        ctx.restore();
      }
      if (subTurrets && subTurrets.length > 0) {
        for (let i = 0; i < subTurrets.length; i++) {
          const st = subTurrets[i];
          if (!layerPred(st.layer ?? 1)) continue;
          const mx = this.x + (this.radius * (st.offsetXScale || 0)) * cosA - (this.radius * (st.offsetYScale || 0)) * sinA;
          const my = this.y + (this.radius * (st.offsetXScale || 0)) * sinA + (this.radius * (st.offsetYScale || 0)) * cosA;
          const tAim = st.aimAngle ?? (this.renderAngle + (st.angleOffset || 0));
          const tCos = Math.cos(tAim);
          const tSin = Math.sin(tAim);
          const stBarrels = Array.isArray(st.barrels) ? st.barrels : [];
          for (let j = 0; j < stBarrels.length; j++) {
            const b = stBarrels[j];
            const bx = mx + (this.radius * (b.gapScale || 0)) * tCos - (this.radius * (b.offsetScale || 0)) * tSin;
            const by = my + (this.radius * (b.gapScale || 0)) * tSin + (this.radius * (b.offsetScale || 0)) * tCos;
            drawCustomSubBarrelShape(ctx, b, this.radius, bx, by, tAim + (b.angleOffset || 0), this.color, this.strokeColor);
          }
          const mountR = Math.max(3, this.radius * (st.mountRadiusScale || 0.45));
          const mFill = st.sameColorAsBody ? this.color : (st.fillColor || '#999999');
          const mStroke = st.sameColorAsBody ? this.strokeColor : (st.strokeColor || '#727272');
          ctx.save();
          ctx.beginPath();
          ctx.arc(mx, my, mountR, 0, Math.PI * 2);
          ctx.fillStyle = applyCanvasFill(ctx, mFill, mx, my, mountR);
          ctx.fill();
          ctx.lineWidth = 2.3;
          ctx.strokeStyle = applyCanvasStroke(ctx, mFill, mStroke, mx, my, mountR);
          ctx.stroke();
          ctx.restore();
        }
      }
    };

    drawCustomLayers(layer => layer <= 0);

    ctx.save();
    ctx.translate(this.x, this.y);
    traceShapePath(ctx, 0, 0, this.radius, this.renderAngle, {
      shape: this.shape,
      sides: this.sides,
      innerRadiusRatio: this.innerRadiusRatio,
      vertices: this.vertices,
      isTrap: this.isTrap
    });

    ctx.lineJoin = this.lineJoin;
    ctx.fillStyle = applyCanvasFill(ctx, this.color, 0, 0, this.radius);
    ctx.fill();
    ctx.lineWidth = this.strokeWidth;
    ctx.strokeStyle = applyCanvasStroke(ctx, this.color, this.strokeColor, 0, 0, this.radius);
    ctx.stroke();

    if (this.centerProp) {
      const cp = this.centerProp;
      const basePropR = cp.baseRadius ?? (this.baseMergeRadius * 0.38);
      const propR = basePropR * (1 + (this.mergeLevel - 1) * (cp.levelGrowth ?? 0.085))
        * (this.isDying ? (this.radius / Math.max(1, this.baseRadius)) : 1);
      traceShapePath(ctx, 0, 0, propR, this.renderAngle + (cp.angleOffset || 0), {
        shape: cp.shape || 'polygon',
        sides: cp.sides ?? 4,
        innerRadiusRatio: cp.innerRadiusRatio
      });
      ctx.lineJoin = cp.lineJoin || 'round';
      ctx.fillStyle = cp.fillColor || '#737373';
      ctx.fill();
      ctx.lineWidth = (cp.strokeWidth ?? 2.6) * (1 + (this.mergeLevel - 1) * (cp.strokeGrowth ?? 0.045));
      ctx.strokeStyle = cp.strokeColor || '#505050';
      ctx.stroke();
    }
    ctx.restore();

    drawCustomLayers(layer => layer > 0);

    if (this.autoTurret) {
      const t = this.autoTurret;
      const tRadius = this.baseRadius || this.radius;
      const sizeMult = t.sizeMultiplier ?? 1.0;
      const backW = (t.width !== null ? t.width : tRadius * t.widthScale) * sizeMult;
      const frontW = (t.frontWidth !== null ? t.frontWidth : (t.width !== null ? t.width : tRadius * t.frontWidthScale)) * sizeMult;
      const baseLen = (t.length !== null ? t.length : tRadius * t.lengthScale) * sizeMult;
      const recoil = Math.min(tRadius * (t.maxRecoilRatio ?? 0.22), t.recoilOffset || 0);
      const barrelLen = Math.max(tRadius * 0.45, baseLen - recoil);
      const bx = (t.xOffset !== null ? t.xOffset : tRadius * (t.xOffsetScale || 0)) * sizeMult;
      const by = (t.yOffset !== null ? t.yOffset : tRadius * (t.yOffsetScale || 0)) * sizeMult;
      const halfBack = backW / 2;
      const halfFront = frontW / 2;
      const drawAngle = t.aimAngle ?? (this.renderAngle + (t.angleOffset || 0));

      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(drawAngle);
      ctx.fillStyle = t.fillColor || '#999999';
      ctx.strokeStyle = t.strokeColor || '#727272';
      ctx.lineWidth = t.strokeWidth ?? 2.3;
      ctx.lineJoin = t.lineJoin || 'round';
      ctx.beginPath();
      ctx.moveTo(bx, by - halfBack);
      ctx.lineTo(bx + barrelLen, by - halfFront);
      ctx.lineTo(bx + barrelLen, by + halfFront);
      ctx.lineTo(bx, by + halfBack);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      if (!t.hideMount) {
        const mountR = (t.mountRadius !== null ? t.mountRadius : tRadius * (t.mountRadiusScale ?? 0.38)) * sizeMult;
        ctx.beginPath();
        ctx.arc(0, 0, mountR, 0, Math.PI * 2);
        ctx.fillStyle = t.fillColor || '#999999';
        ctx.fill();
        ctx.lineWidth = t.strokeWidth ?? 2.3;
        ctx.strokeStyle = t.strokeColor || '#727272';
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }
}

export function createAmmoRackExplosionBullet(x, y, sourceRadius = 25, damage = 65, sourceUnit = null) {
  const safeR = Math.max(18, Number(sourceRadius) || 25);
  const startR = Math.max(12, safeR * 0.55);
  const maxR = Math.max(140, safeR * 5.2);
  const duration = 0.44;
  return new Projectile(
    x,
    y,
    0,
    0,
    startR,
    duration,
    damage,
    Infinity,
    '#ff7b29',
    '#c93818',
    {
      isAmmoRackExplosion: true,
      explosionStartRadius: startR,
      explosionMaxRadius: maxR,
      explosionExpandDuration: duration,
      explosionSource: sourceUnit,
      shape: 'circle',
      sides: 0
    }
  );
}

export class Drone {
  constructor(x, y, vx, vy, radius, damage, health, maxSpeed, color, strokeColor, options = {}) {
    const defaults = (CONFIG.WEAPONS && CONFIG.WEAPONS.defaultDroneOptions) || {};
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.speedMultiplier = options.speedMultiplier ?? (defaults.speedMultiplier ?? 1.0);
    this.sizeMultiplier = options.sizeMultiplier ?? (defaults.sizeMultiplier ?? 1.0);
    this.speed = maxSpeed;
    this.angle = Math.atan2(vy, vx);
    this.baseRadius = radius;
    this.radius = radius;
    this.damage = damage;
    this.penetration = health;
    this.maxPenetration = health;
    this.customColor = options.fillColor || options.color || null;
    this.customStrokeColor = options.strokeColor || null;
    this.color = this.customColor || color;
    this.strokeColor = this.customStrokeColor || strokeColor;
    this.lifetime = (typeof options.lifetime === 'number' && options.lifetime < 9000) ? options.lifetime : null;
    this.isAutoDrone = Boolean(options.isAutoDrone);
    this.isSatellite = Boolean(options.isSatellite);
    this.satelliteGroupIndex = Number.isInteger(options.satelliteGroupIndex) ? options.satelliteGroupIndex : 0;
    this.isMinion = Boolean(options.isMinion);
    this.turretIndex = (options.turretIndex !== undefined) ? options.turretIndex : null;
    this.aimAngle = (options.aimAngle !== undefined) ? options.aimAngle : this.angle;
    this.shootTimer = options.initialShootDelay ?? (0.25 + Math.random() * 0.35);
    this.recoilOffset = 0;
    this.minionBulletStats = options.minionBulletStats || options.bulletStats || null;

    this.sides = (options.sides !== undefined)
      ? options.sides
      : (this.isMinion ? 0 : (defaults.sides ?? 3));
    this.shape = options.shape || (this.sides === 0 ? 'circle' : 'polygon');
    const defaultDroneInnerRatio = this.sides === 3 ? 0.28 : (this.sides === 4 ? 0.36 : 0.45);
    this.innerRadiusRatio = options.innerRadiusRatio ?? (this.shape === 'trap' ? defaultDroneInnerRatio : (defaults.innerRadiusRatio ?? defaultDroneInnerRatio));
    this.vertices = Array.isArray(options.vertices) ? options.vertices : null;
    this.angleOffset = options.angleOffset ?? (defaults.angleOffset ?? 0);
    this.spinSpeed = options.spinSpeed ?? (defaults.spinSpeed ?? 0);
    this.spinAngle = 0;
    this.strokeWidth = options.strokeWidth ?? (defaults.strokeWidth ?? 3);
    this.lineJoin = options.lineJoin || (defaults.lineJoin || 'round');
    this.isNecromancerDrone = Boolean(options.isNecromancerDrone);
    this.droneGroup = options.droneGroup || (this.isAutoDrone ? 'auto' : 'manual');

    // Adjustable physics & behavior parameters
    this.drag = options.drag ?? null;
    this.turnSpeed = options.turnSpeed ?? null;
    this.orbitSpeed = options.orbitSpeed ?? null;
    this.orbitRadiusOffset = options.orbitRadiusOffset ?? null;
    this.separationScale = options.separationScale ?? (this.isMinion ? 4.2 : null);
    this.separationForce = options.separationForce ?? (this.isMinion ? 340 : 130);
    this.speedCapMultiplier = options.speedCapMultiplier ?? 1.1;
    this.alignmentControlScale = options.alignmentControlScale ?? (this.isMinion ? 0.92 : null);
    this.guardRange = options.guardRange ?? null;
    this.leashRange = options.leashRange ?? null;
    this.behavior = options.behavior || null;
    this.passiveForwardDrift = Boolean(options.passiveForwardDrift || this.behavior?.passiveForwardDrift);
    this.holdPositionWhenIdle = Boolean(options.holdPositionWhenIdle || this.behavior?.holdPositionWhenIdle);
    this.stealth = (options.stealth || this.behavior?.stealth) ? { ...(options.stealth || this.behavior?.stealth) } : null;
    this.cloakAlpha = 1.0;
    this.lastDirectedAngle = options.aimAngle ?? this.angle;

    // Adjustable turret(s) for Factory minions or any armed drone
    const rawTurretList = Array.isArray(options.turrets)
      ? options.turrets
      : (options.turret ? [options.turret] : (this.isMinion ? [{}] : []));
    const baseFireInterval = this.minionBulletStats?.fireIntervalSec || 1.33;
    this.turrets = rawTurretList
      .filter(t => t && t.enabled !== false)
      .map(t => {
        const nt = normalizeDroneTurret(t);
        const tInterval = nt.fireIntervalSec ?? (nt.fireRateTicks ? (nt.fireRateTicks / 60) : (baseFireInterval * (nt.reloadMult ?? 1.0)));
        const baseDelay = nt.initialShootDelay ?? this.shootTimer;
        nt.shootTimer = baseDelay + (nt.fireDelay || 0) * tInterval;
        return nt;
      });
    this._autoGroupStates = this.turrets.some(t => t.autoGroup) ? new Map() : null;

    this.followsCursor = options.followsCursor !== false;
    this.rightClickRepels = options.rightClickRepels !== false;
    this.customParts = Array.isArray(options.customParts) ? options.customParts : [];
    this.customProjectile = options.customProjectile || null;
    this.customBurst = this.customProjectile?.burst || null;
    this.hasDetonated = false;
    this.customElapsed = 0;
    this.owner = options.owner || null;

    this.dead = false;
    this.isDying = false;
    this.deathTimer = 0;
    this.deathDuration = options.deathDuration ?? 0.22;
    this.deathExpandScale = options.deathExpandScale ?? 0.85;
    this.destroyed = false;
    this.spawnEjectTimer = (options.spawnEjectTimer !== undefined) ? options.spawnEjectTimer : 0.16;
  }

  detonateBurst(projectilesOut = null, { allowDead = false } = {}) {
    if ((!allowDead && this.dead) || this.hasDetonated || !this.customBurst) return false;
    this.hasDetonated = true;
    if (projectilesOut && this.customProjectile) {
      const baseR = this.baseRadius || this.radius || 10;
      const baseAng = this.aimAngle ?? this.angle ?? 0;
      const cosA = Math.cos(baseAng);
      const sinA = Math.sin(baseAng);
      const subBarrels = this.customProjectile.subBarrels || [];
      for (let i = 0; i < subBarrels.length; i++) {
        const sb = subBarrels[i];
        if (!sb.shootsBullet || sb.fireOnBurst === false) continue;
        const ox = baseR * (sb.worldXScale || 0);
        const oy = baseR * (sb.worldYScale || 0);
        const bx = this.x + ox * cosA - oy * sinA;
        const by = this.y + ox * sinA + oy * cosA;
        spawnCustomSubBarrelShots(this, sb, bx, by, baseAng + (sb.angleOffset || 0), projectilesOut);
      }
    }
    if (!this.dead) {
      this.kill();
    }
    return true;
  }

  kill() {
    if (this.dead) return;
    this.dead = true;
    this.isDying = true;
    this.deathTimer = 0;
  }

  takePenetrationDamage(amount) {
    if (this.dead) return;
    this.penetration -= amount;
    if (this.stealth) {
      const bump = this.stealth.damageRevealBump ?? 0.85;
      this.cloakAlpha = Math.min(1.0, Math.max(this.cloakAlpha ?? 1.0, 0.25) + bump);
    }
    if (this.penetration <= 0) {
      this.kill();
    }
  }

  applyCenterRepulsion(objX, objY, dt, repelStrength = CONFIG.WEAPONS.repelStrength) {
    if (this.dead) return;
    const dx = this.x - objX;
    const dy = this.y - objY;
    let dist = Math.hypot(dx, dy);
    if (dist === 0) dist = 0.01;

    const nx = dx / dist;
    const ny = dy / dist;

    this.vx += nx * repelStrength * dt;
    this.vy += ny * repelStrength * dt;
    this.vx *= 0.96;
    this.vy *= 0.96;
  }

  updateBehavior(dt, player, controlState, targetEntity, droneIndex, totalDrones, livingDrones, idleOrbitTime, projectilesOut = null, autoTargetContext = null) {
    if (this.isDying) {
      if (this.customBurst?.onDestroy && !this.hasDetonated && projectilesOut) {
        this.detonateBurst(projectilesOut, { allowDead: true });
      }
      this.deathTimer += dt;
      const progress = Math.min(1.0, this.deathTimer / this.deathDuration);
      this.radius = this.baseRadius * (1.0 + progress * this.deathExpandScale);
      this.x += this.vx * dt * 0.25;
      this.y += this.vy * dt * 0.25;
      if (this.deathTimer >= this.deathDuration) {
        this.destroyed = true;
      }
      return;
    }

    this.customElapsed += dt;

    if (this.lifetime !== null) {
      this.lifetime -= dt;
      if (this.lifetime <= 0) {
        if (this.customBurst?.onExpire && !this.hasDetonated && projectilesOut) {
          this.detonateBurst(projectilesOut);
        } else {
          this.kill();
        }
        return;
      }
    }

    if (this.spinSpeed) {
      this.spinAngle += this.spinSpeed * dt;
    }

    const baseDrag = this.drag ?? ((CONFIG.WEAPONS && CONFIG.WEAPONS.droneDrag !== undefined) ? CONFIG.WEAPONS.droneDrag : 7.5);
    const baseTurnSpeed = this.turnSpeed ?? ((CONFIG.WEAPONS && CONFIG.WEAPONS.droneTurnSpeed !== undefined) ? CONFIG.WEAPONS.droneTurnSpeed : 4.5);
    const orbitSpeed = this.orbitSpeed ?? ((CONFIG.WEAPONS && CONFIG.WEAPONS.droneOrbitSpeed !== undefined) ? CONFIG.WEAPONS.droneOrbitSpeed : 0.9);
    const hasTurrets = this.turrets && this.turrets.length > 0;

    if (hasTurrets) {
      const defaultDecay = CONFIG.WEAPONS.barrelRecoilDecay || 35;
      for (let i = 0; i < this.turrets.length; i++) {
        const t = this.turrets[i];
        t.recoilOffset = Math.max(0, t.recoilOffset - dt * (t.recoilDecay ?? defaultDecay));
        if (t.shootTimer > 0) t.shootTimer = Math.max(0, t.shootTimer - dt);
      }
      this.recoilOffset = this.turrets[0].recoilOffset;
      this.shootTimer = this.turrets[0].shootTimer;
    }

    if (this.spawnEjectTimer > 0) {
      this.spawnEjectTimer -= dt;
      const ejectDrag = Math.exp(-baseDrag * dt);
      this.vx *= ejectDrag;
      this.vy *= ejectDrag;
      this.x += this.vx * dt;
      this.y += this.vy * dt;
      if (hasTurrets) {
        this.aimAngle = this.angle;
        for (let i = 0; i < this.turrets.length; i++) {
          const t = this.turrets[i];
          t._headAimAngle = this.angle;
          t.aimAngle = this.angle + (t.angleOffset || 0);
          t.autoShouldFire = false;
        }
      }
      return;
    }

    if (this.isSatellite) {
      const satOrbitR = controlState?.satelliteOrbitRadius ?? 135;
      const satBaseAngle = controlState?.satelliteOrbitAngle ?? (idleOrbitTime * 2.15);
      const satAngularSpeed = controlState?.satelliteAngularSpeed ?? 2.15;
      const slotAngle = satBaseAngle + (droneIndex / Math.max(1, totalDrones)) * Math.PI * 2;
      const targetX = player.x + Math.cos(slotAngle) * satOrbitR;
      const targetY = player.y + Math.sin(slotAngle) * satOrbitR;

      const slotVx = (player.vx || 0) - Math.sin(slotAngle) * satOrbitR * satAngularSpeed;
      const slotVy = (player.vy || 0) + Math.cos(slotAngle) * satOrbitR * satAngularSpeed;
      const dx = targetX - this.x;
      const dy = targetY - this.y;
      const pullGain = 10.5;
      const satDesiredVx = slotVx + dx * pullGain;
      const satDesiredVy = slotVy + dy * pullGain;

      const blend = 1 - Math.exp(-12.0 * dt);
      this.vx += (satDesiredVx - this.vx) * blend;
      this.vy += (satDesiredVy - this.vy) * blend;

      const maxSatSpd = Math.max(480, satOrbitR * Math.abs(satAngularSpeed) * 1.45 + 320);
      const curSatSpd = Math.hypot(this.vx, this.vy);
      if (curSatSpd > maxSatSpd) {
        this.vx = (this.vx / curSatSpd) * maxSatSpd;
        this.vy = (this.vy / curSatSpd) * maxSatSpd;
      }

      this.x += this.vx * dt;
      this.y += this.vy * dt;
      this.angle = slotAngle + Math.PI / 2;

      if (this.penetration <= 0) {
        this.kill();
      }
      return;
    }

    const riverMult = this.isMinion ? getRiverSpeedMultiplier(this.x, this.y, player?.terrainSeed) : 1.0;
    const maxSpd = this.speed * riverMult;
    const rawMode = (this.isAutoDrone || !this.followsCursor) ? 'IDLE' : (controlState ? controlState.mode : 'IDLE');
    const mode = (rawMode === 'REPEL' && !this.rightClickRepels) ? 'IDLE' : rawMode;
    let desiredVx = 0;
    let desiredVy = 0;
    let activeDrag = baseDrag;
    let desiredAimAngle = this.aimAngle;
    let shouldShoot = false;
    const bCfg = this.behavior || {};

    if (this.isMinion) {
      if (mode === 'ATTRACT') {
        const dx = controlState.targetX - this.x;
        const dy = controlState.targetY - this.y;
        const dist = Math.hypot(dx, dy) || 0.001;
        desiredAimAngle = Math.atan2(dy, dx);
        shouldShoot = true;

        const orbitR = 144 + (droneIndex % 3) * 18;
        const rx = -dx / dist;
        const ry = -dy / dist;
        // Counter-clockwise screen-space tangent around cursor
        const tx = ry;
        const ty = -rx;

        if (dist > orbitR + 28) {
          const dirX = -rx * 0.94 + tx * 0.25;
          const dirY = -ry * 0.94 + ty * 0.25;
          const len = Math.hypot(dirX, dirY) || 1;
          desiredVx = (dirX / len) * maxSpd;
          desiredVy = (dirY / len) * maxSpd;
        } else if (dist < orbitR - 28) {
          const dirX = rx * 0.90 + tx * 0.35;
          const dirY = ry * 0.90 + ty * 0.35;
          const len = Math.hypot(dirX, dirY) || 1;
          desiredVx = (dirX / len) * maxSpd;
          desiredVy = (dirY / len) * maxSpd;
        } else {
          const radialErr = Math.max(-0.6, Math.min(0.6, -(dist - orbitR) / 36));
          const dirX = tx + rx * radialErr;
          const dirY = ty + ry * radialErr;
          const len = Math.hypot(dirX, dirY) || 1;
          desiredVx = (dirX / len) * maxSpd;
          desiredVy = (dirY / len) * maxSpd;
        }
      } else if (mode === 'REPEL') {
        const pDx = this.x - player.x;
        const pDy = this.y - player.y;
        const distFromPlayer = Math.hypot(pDx, pDy) || 0.001;
        const dx = this.x - controlState.targetX;
        const dy = this.y - controlState.targetY;
        const dist = Math.hypot(dx, dy) || 0.001;
        desiredAimAngle = Math.atan2(dy, dx);
        shouldShoot = true;

        if (distFromPlayer > 1350) {
          desiredVx = (-pDx / distFromPlayer) * maxSpd;
          desiredVy = (-pDy / distFromPlayer) * maxSpd;
        } else {
          const rx = dx / dist;
          const ry = dy / dist;
          if (dist < 75) {
            const moveSpd = dist > 12 ? maxSpd * 0.7 : 0;
            desiredVx = -rx * moveSpd;
            desiredVy = -ry * moveSpd;
          } else if (dist <= 230) {
            // Clockwise outward spiral around cursor
            const cwX = -ry;
            const cwY = rx;
            const dirX = cwX * 0.72 + rx * 0.69;
            const dirY = cwY * 0.72 + ry * 0.69;
            const len = Math.hypot(dirX, dirY) || 1;
            desiredVx = (dirX / len) * maxSpd;
            desiredVy = (dirY / len) * maxSpd;
          } else {
            desiredVx = rx * maxSpd;
            desiredVy = ry * maxSpd;
          }
        }
      } else {
        if (targetEntity) {
          const dx = targetEntity.x - this.x;
          const dy = targetEntity.y - this.y;
          const dist = Math.hypot(dx, dy) || 0.001;
          desiredAimAngle = Math.atan2(dy, dx);
          shouldShoot = true;

          const isShapeTarget = Boolean(targetEntity.type && !targetEntity.config?.isEnemy);
          const standoff = (targetEntity.radius || 25) + (isShapeTarget ? 72 : 108);
          const rx = -dx / dist;
          const ry = -dy / dist;
          const tx = ry;
          const ty = -rx;

          if (dist > standoff + 24) {
            const dirX = -rx * 0.92 + tx * 0.28;
            const dirY = -ry * 0.92 + ty * 0.28;
            const len = Math.hypot(dirX, dirY) || 1;
            desiredVx = (dirX / len) * maxSpd;
            desiredVy = (dirY / len) * maxSpd;
          } else if (dist < standoff - 24) {
            const dirX = rx * 0.88 + tx * 0.35;
            const dirY = ry * 0.88 + ty * 0.35;
            const len = Math.hypot(dirX, dirY) || 1;
            desiredVx = (dirX / len) * maxSpd;
            desiredVy = (dirY / len) * maxSpd;
          } else {
            const radialErr = Math.max(-0.5, Math.min(0.5, -(dist - standoff) / 32));
            const dirX = tx + rx * radialErr;
            const dirY = ty + ry * radialErr;
            const len = Math.hypot(dirX, dirY) || 1;
            desiredVx = (dirX / len) * maxSpd * 0.92;
            desiredVy = (dirY / len) * maxSpd * 0.92;
          }
        } else if (this.holdPositionWhenIdle) {
          desiredVx = 0;
          desiredVy = 0;
          desiredAimAngle = this.aimAngle;
        } else {
          const orbitRadius = (player.radius || 31) + (this.orbitRadiusOffset ?? 64);
          const slotAngle = idleOrbitTime * orbitSpeed + (droneIndex / Math.max(1, totalDrones)) * Math.PI * 2;
          const slotX = player.x + Math.cos(slotAngle) * orbitRadius;
          const slotY = player.y + Math.sin(slotAngle) * orbitRadius;
          const dx = slotX - this.x;
          const dy = slotY - this.y;
          const dist = Math.hypot(dx, dy);
          desiredAimAngle = Math.atan2(this.y - player.y, this.x - player.x);
          if (dist > 2) {
            const moveSpd = Math.min(maxSpd, dist * 5.0);
            desiredVx = (dx / dist) * moveSpd + (player.vx || 0) * 0.35;
            desiredVy = (dy / dist) * moveSpd + (player.vy || 0) * 0.35;
          } else {
            desiredVx = player.vx || 0;
            desiredVy = player.vy || 0;
            activeDrag = baseDrag * 1.25;
          }
        }
      }
    } else if (mode === 'ATTRACT') {
      const dx = controlState.targetX - this.x;
      const dy = controlState.targetY - this.y;
      const dist = Math.hypot(dx, dy);
      desiredAimAngle = Math.atan2(dy, dx);
      if (dist > 8) {
        this.lastDirectedAngle = desiredAimAngle;
      }
      shouldShoot = hasTurrets;
      const isAttacking = Boolean(controlState.attackTarget || controlState.isAttackingTarget);
      if (isAttacking) {
        if (dist > 2) {
          desiredVx = (dx / dist) * maxSpd;
          desiredVy = (dy / dist) * maxSpd;
        } else {
          desiredVx = Math.cos(this.angle) * maxSpd;
          desiredVy = Math.sin(this.angle) * maxSpd;
        }
      } else if (dist > 8) {
        const approachSpd = dist < 32 ? Math.min(maxSpd, dist * 6.5) : maxSpd;
        desiredVx = (dx / dist) * approachSpd;
        desiredVy = (dy / dist) * approachSpd;
      } else {
        desiredVx = 0;
        desiredVy = 0;
        activeDrag = baseDrag * 1.4;
      }
    } else if (mode === 'REPEL') {
      const pDx = this.x - player.x;
      const pDy = this.y - player.y;
      const distFromPlayer = Math.hypot(pDx, pDy);
      const maxRepelRange = bCfg.repelMaxRange ?? 1350;
      if (distFromPlayer > maxRepelRange) {
        desiredVx = (-pDx / distFromPlayer) * maxSpd;
        desiredVy = (-pDy / distFromPlayer) * maxSpd;
        desiredAimAngle = Math.atan2(desiredVy, desiredVx);
        this.lastDirectedAngle = desiredAimAngle;
        shouldShoot = false;
      } else {
        const dx = this.x - controlState.targetX;
        const dy = this.y - controlState.targetY;
        const dist = Math.hypot(dx, dy) || 1;
        desiredVx = (dx / dist) * maxSpd;
        desiredVy = (dy / dist) * maxSpd;
        desiredAimAngle = Math.atan2(dy, dx);
        this.lastDirectedAngle = desiredAimAngle;
        shouldShoot = hasTurrets;
      }
    } else {
      // IDLE: target nearby enemy or shape, otherwise orbit around player (or drift forward for Swarm Drones)
      if (targetEntity) {
        const dx = targetEntity.x - this.x;
        const dy = targetEntity.y - this.y;
        const dist = Math.hypot(dx, dy) || 1;
        desiredVx = (dx / dist) * maxSpd;
        desiredVy = (dy / dist) * maxSpd;
        desiredAimAngle = Math.atan2(dy, dx);
        this.lastDirectedAngle = desiredAimAngle;
        shouldShoot = hasTurrets;
      } else if (this.holdPositionWhenIdle) {
        desiredVx = 0;
        desiredVy = 0;
        desiredAimAngle = this.angle;
      } else if (this.passiveForwardDrift) {
        const driftAngle = this.lastDirectedAngle ?? this.angle;
        desiredVx = Math.cos(driftAngle) * maxSpd;
        desiredVy = Math.sin(driftAngle) * maxSpd;
        desiredAimAngle = driftAngle;
      } else {
        const orbitRadius = (player.radius || 25) + (this.orbitRadiusOffset ?? 58);
        const slotAngle = idleOrbitTime * orbitSpeed + (droneIndex / Math.max(1, totalDrones)) * Math.PI * 2;
        const slotX = player.x + Math.cos(slotAngle) * orbitRadius;
        const slotY = player.y + Math.sin(slotAngle) * orbitRadius;
        const dx = slotX - this.x;
        const dy = slotY - this.y;
        const dist = Math.hypot(dx, dy);
        desiredAimAngle = Math.atan2(this.y - player.y, this.x - player.x);
        if (dist > 2) {
          const moveSpd = Math.min(maxSpd, dist * 5.0);
          desiredVx = (dx / dist) * moveSpd + (player.vx || 0) * 0.35;
          desiredVy = (dy / dist) * moveSpd + (player.vy || 0) * 0.35;
        } else {
          desiredVx = player.vx || 0;
          desiredVy = player.vy || 0;
          activeDrag = baseDrag * 1.25;
        }
      }
    }

    // Soft drone-to-drone separation so drones spread into a clean swarm
    const sepScale = this.separationScale ?? (this.isMinion ? 4.2 : 2.5);
    const effSepForce = this.isMinion ? Math.max(this.separationForce, maxSpd * 1.55) : this.separationForce;
    let sepX = 0;
    let sepY = 0;
    let posNudgeX = 0;
    let posNudgeY = 0;
    for (let i = 0; i < livingDrones.length; i++) {
      const other = livingDrones[i];
      if (other === this || other.isSatellite) continue;
      if (this.isMinion && !other.isMinion && other.lifetime !== null) continue;
      const sepDist = this.isMinion
        ? Math.max(this.radius * sepScale, (this.radius + other.radius) * 2.15)
        : (this.radius * sepScale);
      const sx = this.x - other.x;
      const sy = this.y - other.y;
      const dSq = sx * sx + sy * sy;
      if (dSq > 0.001 && dSq < sepDist * sepDist) {
        const d = Math.sqrt(dSq);
        const nx = sx / d;
        const ny = sy / d;
        const push = (sepDist - d) / sepDist;
        const boost = this.isMinion ? Math.pow(push, 0.78) : push;
        sepX += nx * boost * effSepForce;
        sepY += ny * boost * effSepForce;
        if (this.isMinion) {
          const minClearDist = (this.radius + other.radius) * 1.45;
          if (d < minClearDist) {
            const overlap = minClearDist - d;
            posNudgeX += nx * overlap * 0.35;
            posNudgeY += ny * overlap * 0.35;
          }
        }
      }
    }

    // Turn-rate limited steering: drones rotate toward desired heading and thrust forward
    const effTurnSpeed = (mode === 'ATTRACT' || mode === 'REPEL') ? (baseTurnSpeed * 1.35) : baseTurnSpeed;
    const desiredSpd = Math.hypot(desiredVx, desiredVy);
    let thrustVx = 0;
    let thrustVy = 0;
    if (desiredSpd > 6) {
      const desiredAngle = Math.atan2(desiredVy, desiredVx);
      const rawDiff = Math.atan2(Math.sin(desiredAngle - this.angle), Math.cos(desiredAngle - this.angle));
      const maxTurn = effTurnSpeed * dt;
      const step = Math.abs(rawDiff) > maxTurn ? Math.sign(rawDiff) * maxTurn : rawDiff;
      this.angle += step;

      const remainingDiff = rawDiff - step;
      if (this.alignmentControlScale !== null) {
        thrustVx = desiredVx * this.alignmentControlScale;
        thrustVy = desiredVy * this.alignmentControlScale;
      } else {
        const alignmentScale = Math.max(0.55, 0.55 + 0.45 * Math.cos(remainingDiff));
        const thrustSpd = desiredSpd * alignmentScale;
        thrustVx = Math.cos(this.angle) * thrustSpd;
        thrustVy = Math.sin(this.angle) * thrustSpd;
      }
    }

    // Physical acceleration + exponential fluid drag
    const targetVx = thrustVx + sepX;
    const targetVy = thrustVy + sepY;
    this.vx += targetVx * activeDrag * dt;
    this.vy += targetVy * activeDrag * dt;

    const dragFactor = Math.exp(-activeDrag * dt);
    this.vx *= dragFactor;
    this.vy *= dragFactor;

    const curSpd = Math.hypot(this.vx, this.vy);
    const capSpd = maxSpd * this.speedCapMultiplier;
    if (curSpd > capSpd) {
      this.vx = (this.vx / curSpd) * capSpd;
      this.vy = (this.vy / curSpd) * capSpd;
    }

    this.x += this.vx * dt + posNudgeX;
    this.y += this.vy * dt + posNudgeY;

    if (this.stealth) {
      const minAlpha = this.stealth.minAlpha ?? 0.04;
      const fadeInTime = Math.max(0.1, this.stealth.fadeInTime ?? 2.0);
      const fadeOutTime = Math.max(0.05, this.stealth.fadeOutTime ?? 0.25);
      const speedThresh = this.stealth.speedThreshold ?? 14;
      const isMovingOrCommanded = curSpd > speedThresh || mode !== 'IDLE';
      if (isMovingOrCommanded) {
        this.cloakAlpha = Math.min(1.0, (this.cloakAlpha ?? 1.0) + ((1.0 - minAlpha) / fadeOutTime) * dt);
      } else {
        this.cloakAlpha = Math.max(minAlpha, (this.cloakAlpha ?? 1.0) - ((1.0 - minAlpha) / fadeInTime) * dt);
      }
    }

    if (hasTurrets) {
      const primaryTurret = this.turrets[0];
      const aimTurnRate = primaryTurret.turnSpeed ?? 10.5;
      const aimDiff = Math.atan2(Math.sin(desiredAimAngle - this.aimAngle), Math.cos(desiredAimAngle - this.aimAngle));
      const maxAimTurn = aimTurnRate * dt;
      const aimStep = Math.abs(aimDiff) > maxAimTurn ? Math.sign(aimDiff) * maxAimTurn : aimDiff;
      this.aimAngle += aimStep;

      const autoEnemies = autoTargetContext?.enemies || [];
      const autoShapes = autoTargetContext?.shapes || [];
      const autoFriendlies = autoTargetContext?.friendlyUnits || null;
      const autoOwner = autoTargetContext?.ownerUnit || this.owner || null;
      const isAutoOverride = Boolean(autoTargetContext?.isAutoOverride);
      const bStats = this.minionBulletStats;
      const baseInterval = bStats?.fireIntervalSec || 1.33;

      for (let tIdx = 0; tIdx < this.turrets.length; tIdx++) {
        const t = this.turrets[tIdx];
        const sizeMult = t.sizeMultiplier ?? 1.0;
        const mountXOff = (t.mountXOffset !== null ? t.mountXOffset : this.radius * (t.mountXOffsetScale || 0)) * sizeMult;
        const mountYOff = (t.mountYOffset !== null ? t.mountYOffset : this.radius * (t.mountYOffsetScale || 0)) * sizeMult;
        const mx = this.x + Math.cos(this.angle) * mountXOff - Math.sin(this.angle) * mountYOff;
        const my = this.y + Math.sin(this.angle) * mountXOff + Math.cos(this.angle) * mountYOff;

        let turretShouldShoot = shouldShoot;
        let barrelAngle = this.aimAngle + (t.angleOffset || 0);

        if (t.isAutoTurret) {
          const groupedState = (t.autoGroup && this._autoGroupStates)
            ? this._autoGroupStates.get(t.autoGroup)
            : null;
          if (groupedState && groupedState.leader !== t) {
            t.aimAngle = normalizeAngRad(groupedState.headAngle + (t.angleOffset || 0));
            t.autoShouldFire = groupedState.autoFire;
            turretShouldShoot = groupedState.autoFire;
            barrelAngle = t.aimAngle;
          } else {
            const mountAngle = t.autoGroup
              ? normalizeAngRad(this.angle)
              : normalizeAngRad(this.angle + (t.angleOffset || 0));
            const fovDeg = t.autoFov ?? 360;
            const isFullRot = fovDeg >= 360;
            const fovHalf = isFullRot ? Math.PI : ((fovDeg * Math.PI) / 360);
            const range = (t.autoRange || 460) * sizeMult;
            const rangeSq = range * range;
            let curHeadAim = t.autoGroup ? t._headAimAngle : t.aimAngle;

            if (curHeadAim === null || curHeadAim === undefined) {
              curHeadAim = mountAngle;
            } else if (!isFullRot) {
              const clampedPrev = clampAngRad(normalizeAngRad(curHeadAim - mountAngle), -fovHalf, fovHalf);
              curHeadAim = normalizeAngRad(mountAngle + clampedPrev);
            }

            let desiredRel = 0;
            let desiredWorld = mountAngle;
            let autoFire = false;
            let manualOverrideUsed = false;

            if (!t.uncontrolled && isAutoOverride && controlState && controlState.targetX !== undefined && controlState.targetY !== undefined) {
              manualOverrideUsed = true;
              const cAngle = Math.atan2(controlState.targetY - my, controlState.targetX - mx);
              const relC = normalizeAngRad(cAngle - mountAngle);
              desiredRel = isFullRot ? relC : clampAngRad(relC, -fovHalf, fovHalf);
              desiredWorld = normalizeAngRad(mountAngle + desiredRel);
              const inFov = isFullRot || Math.abs(relC) <= fovHalf + 0.14;
              autoFire = inFov && Math.abs(normalizeAngRad(desiredWorld - curHeadAim)) < 0.42;
            } else if (!t.uncontrolled && controlState && (controlState.mode === 'ATTRACT' || controlState.mode === 'REPEL')) {
              const cAngle = Math.atan2(controlState.targetY - my, controlState.targetX - mx);
              const relC = normalizeAngRad(cAngle - mountAngle);
              if (isFullRot || Math.abs(relC) <= fovHalf + 0.14) {
                manualOverrideUsed = true;
                desiredRel = controlState.mode === 'REPEL'
                  ? (isFullRot ? normalizeAngRad(relC + Math.PI) : ((relC >= 0) ? -fovHalf : fovHalf))
                  : (isFullRot ? relC : clampAngRad(relC, -fovHalf, fovHalf));
                desiredWorld = normalizeAngRad(mountAngle + desiredRel);
                autoFire = Math.abs(normalizeAngRad(desiredWorld - curHeadAim)) < 0.38;
              }
            }

            if (!manualOverrideUsed) {
              const shapePenDrain = CONFIG.WEAPONS.shapePenetrationDrain || 3.0;
              const tSpeed = t.shellSpeed !== null ? t.shellSpeed : ((bStats?.speed || 136) * (t.bulletSpeedMult ?? 1.0));
              const tRad = t.bulletRadius !== null ? (t.bulletRadius * (t.bulletSizeMult ?? 1.0)) : ((bStats?.radius || 4.5) * (t.bulletSizeMult ?? 1.0));
              const tDmg = t.bulletDamage !== null ? t.bulletDamage : ((bStats?.damage || 2.1) * (t.damageMult ?? 1.0));
              const tPen = t.bulletPenetration !== null ? t.bulletPenetration : ((bStats?.penetration || 0.7) * (t.penetrationMult ?? 1.0));
              const minIntervalSec = CONFIG.WEAPONS.reloadScaling?.minFireIntervalSec ?? 0.10;
              const tIntervalEst = t.fireIntervalSec ?? (t.fireRateTicks ? Math.max(minIntervalSec, t.fireRateTicks / 60) : Math.max(minIntervalSec, baseInterval * (t.reloadMult ?? 1.0)));
              const penHits = Math.max(1, Math.ceil(tPen / shapePenDrain));
              const pxPerFrame = Math.max(2.5, tSpeed / 60);
              const rateFactor = (tDmg * Math.max(1, t.bulletsPerShot || 1)) / Math.max(0.18, tIntervalEst);
              const isHealingDroneTurret = Boolean(t.isHealing || t.bulletOptions?.isHealing || bStats?.bulletOptions?.isHealing);
              const turretPrioritizeShape = (bStats?.bulletOptions?.infectsShapes && autoTargetContext?.prioritizeShapeType)
                ? autoTargetContext.prioritizeShapeType
                : false;
              const { bestRel, bestWorld } = isHealingDroneTurret
                ? findHealingAutoTarget(
                  mx,
                  my,
                  mountAngle,
                  isFullRot,
                  fovHalf,
                  range,
                  rangeSq,
                  autoFriendlies,
                  autoOwner,
                  _autoTargetOutScratch
                )
                : findAutoTurretTarget(
                  mx,
                  my,
                  mountAngle,
                  isFullRot,
                  fovHalf,
                  range,
                  rangeSq,
                  autoEnemies,
                  autoShapes,
                  penHits,
                  pxPerFrame,
                  rateFactor,
                  tRad * 2,
                  false,
                  _autoTargetOutScratch,
                  turretPrioritizeShape
                );

              if (bestRel !== null) {
                desiredRel = isFullRot ? bestRel : clampAngRad(bestRel, -fovHalf, fovHalf);
                desiredWorld = isFullRot ? normalizeAngRad(bestWorld) : normalizeAngRad(mountAngle + desiredRel);
                autoFire = Math.abs(normalizeAngRad(desiredWorld - curHeadAim)) < 0.38;
              } else {
                desiredRel = 0;
                desiredWorld = mountAngle;
                autoFire = false;
              }
            }

            const tTurnRate = t.turnSpeed ?? 9.5;
            const maxStep = tTurnRate * dt;
            if (isFullRot) {
              const diff = normalizeAngRad(desiredWorld - curHeadAim);
              curHeadAim = Math.abs(diff) <= maxStep ? desiredWorld : normalizeAngRad(curHeadAim + Math.sign(diff) * maxStep);
            } else {
              const curRel = clampAngRad(normalizeAngRad(curHeadAim - mountAngle), -fovHalf, fovHalf);
              const diff = desiredRel - curRel;
              const nextRel = Math.abs(diff) <= maxStep ? desiredRel : curRel + Math.sign(diff) * maxStep;
              curHeadAim = normalizeAngRad(mountAngle + clampAngRad(nextRel, -fovHalf, fovHalf));
            }
            if (t.autoGroup && this._autoGroupStates) {
              t._headAimAngle = curHeadAim;
              let entry = groupedState;
              if (!entry) {
                entry = { leader: t, headAngle: curHeadAim, autoFire };
                this._autoGroupStates.set(t.autoGroup, entry);
              } else {
                entry.headAngle = curHeadAim;
                entry.autoFire = autoFire;
              }
              t.aimAngle = normalizeAngRad(curHeadAim + (t.angleOffset || 0));
            } else {
              t.aimAngle = curHeadAim;
            }
            t.autoShouldFire = autoFire;
            turretShouldShoot = autoFire;
            barrelAngle = t.aimAngle;
          }
        } else {
          t.aimAngle = barrelAngle;
        }

        if (!turretShouldShoot || !projectilesOut || !bStats || !t.shootsBullet || t.shootTimer > 0) continue;

        const minIntervalSec = CONFIG.WEAPONS.reloadScaling?.minFireIntervalSec ?? 0.10;
        const tInterval = t.fireIntervalSec ?? (t.fireRateTicks ? Math.max(minIntervalSec, t.fireRateTicks / 60) : Math.max(minIntervalSec, baseInterval * (t.reloadMult ?? 1.0)));
        t.shootTimer = tInterval;
        t.recoilOffset = t.recoilDistance ?? (t.isAutoTurret ? 3 : 5);
        if (this.stealth && this.stealth.shotRevealBump) {
          this.cloakAlpha = Math.min(1.0, (this.cloakAlpha ?? 1.0) + this.stealth.shotRevealBump);
        }

        const bSpeed = t.shellSpeed !== null ? t.shellSpeed : (bStats.speed * (t.bulletSpeedMult ?? 1.0));
        const bRad = t.bulletRadius !== null ? (t.bulletRadius * (t.bulletSizeMult ?? 1.0)) : ((bStats.radius || 5.0) * (t.bulletSizeMult ?? 1.0));
        const bLife = t.lifetime !== null ? t.lifetime : (bStats.lifetime || 1.35);
        const bDmg = t.bulletDamage !== null ? t.bulletDamage : (bStats.damage * (t.damageMult ?? 1.0));
        const bPen = t.bulletPenetration !== null ? t.bulletPenetration : (bStats.penetration * (t.penetrationMult ?? 1.0));

        const baseLen = (t.length !== null ? t.length : this.radius * t.lengthScale) * sizeMult;
        const baseDist = (t.xOffset !== null ? t.xOffset : this.radius * (t.xOffsetScale || 0)) * sizeMult;
        const frontDist = Math.max(baseDist, baseDist + baseLen - bRad);
        const perpOffset = (t.yOffset !== null ? t.yOffset : this.radius * (t.yOffsetScale || 0)) * sizeMult;
        const originX = t.isAutoTurret ? mx : this.x;
        const originY = t.isAutoTurret ? my : this.y;
        const bx = originX + Math.cos(barrelAngle) * frontDist - Math.sin(barrelAngle) * perpOffset;
        const by = originY + Math.sin(barrelAngle) * frontDist + Math.cos(barrelAngle) * perpOffset;
        const shotCount = Math.max(1, t.bulletsPerShot || 1);
        const spread = t.spread || 0;
        const mergedBulletOpts = (bStats.bulletOptions || t.bulletOptions)
          ? extractBulletOptions(bStats.bulletOptions, t.bulletOptions)
          : undefined;

        for (let b = 0; b < shotCount; b++) {
          const shotAngle = barrelAngle + (spread ? (Math.random() - 0.5) * spread : 0);
          const bVx = Math.cos(shotAngle) * bSpeed;
          const bVy = Math.sin(shotAngle) * bSpeed;
          const projOpts = mergedBulletOpts ? { ...mergedBulletOpts } : {};
          if (t.isHealing || t.bulletOptions?.isHealing || bStats?.bulletOptions?.isHealing) {
            projOpts.isHealing = true;
          }
          if (autoOwner) {
            projOpts.owner = autoOwner;
          }
          if (projOpts.isTrap) {
            projOpts.trapAngle = shotAngle + (projOpts.angleOffset || 0);
          }
          projectilesOut.push(
            new Projectile(
              bx,
              by,
              bVx,
              bVy,
              bRad,
              bLife,
              bDmg,
              bPen,
              this.color,
              this.strokeColor,
              Object.keys(projOpts).length > 0 ? projOpts : undefined
            )
          );
        }

        const kick = t.shotKick ?? (t.isAutoTurret ? 3 : 16);
        if (kick) {
          this.vx -= Math.cos(barrelAngle) * kick;
          this.vy -= Math.sin(barrelAngle) * kick;
        }
      }
      this.recoilOffset = this.turrets[0].recoilOffset;
      this.shootTimer = this.turrets[0].shootTimer;
    }

    if (this.penetration <= 0) {
      if (this.customBurst?.onDestroy && !this.hasDetonated && projectilesOut) {
        this.detonateBurst(projectilesOut);
      } else {
        this.kill();
      }
    }
  }

  draw(ctx) {
    ctx.save();
    const deathAlpha = this.isDying ? Math.max(0, 1.0 - (this.deathTimer / this.deathDuration)) : 1.0;
    const cloakAlpha = (this.cloakAlpha !== undefined) ? this.cloakAlpha : 1.0;
    const drawAlpha = Math.max(0, Math.min(1.0, deathAlpha * cloakAlpha));
    if (drawAlpha <= 0.002) {
      ctx.restore();
      return;
    }
    if (drawAlpha < 1.0) {
      ctx.globalAlpha = drawAlpha;
    }
    ctx.translate(this.x, this.y);

    const drawDroneTurret = (t) => {
      const sizeMult = t.sizeMultiplier ?? 1.0;
      const mountXOff = (t.mountXOffset !== null ? t.mountXOffset : this.radius * (t.mountXOffsetScale || 0)) * sizeMult;
      const mountYOff = (t.mountYOffset !== null ? t.mountYOffset : this.radius * (t.mountYOffsetScale || 0)) * sizeMult;
      const cosA = Math.cos(this.angle);
      const sinA = Math.sin(this.angle);
      const mx = mountXOff * cosA - mountYOff * sinA;
      const my = mountXOff * sinA + mountYOff * cosA;

      const backW = (t.width !== null ? t.width : this.radius * t.widthScale) * sizeMult;
      const frontW = (t.frontWidth !== null ? t.frontWidth : (t.width !== null ? t.width : this.radius * t.frontWidthScale)) * sizeMult;
      const baseLen = (t.length !== null ? t.length : this.radius * t.lengthScale) * sizeMult;
      const recoil = Math.min(this.radius * (t.maxRecoilRatio ?? 0.32), t.recoilOffset || 0);
      const barrelLen = Math.max(this.radius * (t.isAutoTurret ? 0.45 : 0.55), baseLen - recoil);
      const bx = (t.xOffset !== null ? t.xOffset : this.radius * (t.xOffsetScale || 0)) * sizeMult;
      const by = (t.yOffset !== null ? t.yOffset : this.radius * (t.yOffsetScale || 0)) * sizeMult;
      const halfBack = backW / 2;
      const halfFront = frontW / 2;
      const drawAngle = t.isAutoTurret
        ? (t.aimAngle ?? (this.angle + (t.angleOffset || 0)))
        : (this.aimAngle + (t.angleOffset || 0));
      const bFill = t.sameColorAsBody ? this.color : (t.fillColor || '#999999');
      const bStroke = t.sameColorAsBody ? this.strokeColor : (t.strokeColor || '#727272');

      ctx.save();
      ctx.translate(mx, my);
      ctx.rotate(drawAngle);
      if (!t.isAutoTurret || (baseLen > 0.5 && backW > 0.5)) {
        ctx.fillStyle = applyCanvasFill(ctx, bFill, bx + barrelLen * 0.5, by, Math.max(barrelLen * 0.5, halfBack));
        ctx.strokeStyle = applyCanvasStroke(ctx, bFill, bStroke, bx + barrelLen * 0.5, by, Math.max(barrelLen * 0.5, halfBack));
        ctx.lineWidth = t.strokeWidth ?? 2.5;
        ctx.lineJoin = t.lineJoin || 'round';
        ctx.beginPath();
        if (Array.isArray(t.verticesScale) && t.verticesScale.length >= 3) {
          for (let v = 0; v < t.verticesScale.length; v++) {
            const vx = bx + t.verticesScale[v][0] * this.radius * sizeMult;
            const vy = by + t.verticesScale[v][1] * this.radius * sizeMult;
            if (v === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
        } else {
          ctx.moveTo(bx, by - halfBack);
          ctx.lineTo(bx + barrelLen, by - halfFront);
          ctx.lineTo(bx + barrelLen, by + halfFront);
          ctx.lineTo(bx, by + halfBack);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      if (t.isAutoTurret && !t.hideMount) {
        const mountR = (t.mountRadius !== null ? t.mountRadius : this.radius * (t.mountRadiusScale ?? 0.42)) * sizeMult;
        const mFill = t.mountSameColorAsBody ? this.color : (t.mountFillColor || bFill);
        const mStroke = t.mountSameColorAsBody ? this.strokeColor : (t.mountStrokeColor || bStroke);
        ctx.beginPath();
        ctx.arc(0, 0, mountR, 0, Math.PI * 2);
        ctx.fillStyle = applyCanvasFill(ctx, mFill, 0, 0, mountR);
        ctx.fill();
        ctx.lineWidth = t.strokeWidth ?? 2.5;
        ctx.strokeStyle = applyCanvasStroke(ctx, mFill, mStroke, 0, 0, mountR);
        ctx.stroke();
      }
      ctx.restore();
    };

    if (this.turrets && this.turrets.length > 0) {
      for (let i = 0; i < this.turrets.length; i++) {
        const t = this.turrets[i];
        const layer = t.layer ?? (t.isAutoTurret ? 1 : -1);
        if (layer < 0) drawDroneTurret(t);
      }
    }

    const partBaseAngle = this.angle + (this.spinAngle || 0);
    if (this.customParts && this.customParts.length > 0) {
      drawCustomSubParts(ctx, this.customParts, this.radius, partBaseAngle, this.customElapsed || 0, this.color, this.strokeColor, layer => layer <= 0);
    }

    const bodyAngle = (this.shape === 'circle' || this.sides === 0)
      ? 0
      : (this.angle + (this.angleOffset || 0) + (this.spinAngle || 0));

    traceShapePath(ctx, 0, 0, this.radius, bodyAngle, {
      shape: this.shape,
      sides: this.sides,
      innerRadiusRatio: this.innerRadiusRatio,
      vertices: this.vertices
    });

    ctx.fillStyle = applyCanvasFill(ctx, this.color, 0, 0, this.radius);
    ctx.fill();
    ctx.lineWidth = this.strokeWidth;
    ctx.strokeStyle = applyCanvasStroke(ctx, this.color, this.strokeColor, 0, 0, this.radius);
    ctx.lineJoin = this.lineJoin;
    ctx.stroke();

    if (this.customParts && this.customParts.length > 0) {
      drawCustomSubParts(ctx, this.customParts, this.radius, partBaseAngle, this.customElapsed || 0, this.color, this.strokeColor, layer => layer > 0);
    }

    if (this.turrets && this.turrets.length > 0) {
      for (let i = 0; i < this.turrets.length; i++) {
        const t = this.turrets[i];
        const layer = t.layer ?? (t.isAutoTurret ? 1 : -1);
        if (layer >= 0) drawDroneTurret(t);
      }
    }
    ctx.restore();
  }
}

export class WeaponSystem {
  constructor(chassisKey) {
    this.projectiles = [];
    this.drones = [];
    this.idleOrbitTime = 0;
    this.nextDroneSpawnerIdx = 0;
    this.activeDroneCount = 0;
    this.activeSatelliteCount = 0;
    this.activeNonSatelliteDroneCount = 0;
    this.activeNecroDroneCount = 0;
    this.maxDrones = 0;
    this.maxSatellites = 0;
    this.isDroneClass = false;
    this.isSatelliteClass = false;
    this.isFactoryClass = false;
    this.satelliteConfig = null;
    this.satelliteOrbitAngle = 0;
    this.satelliteOrbitRadius = 135;
    this.satelliteAngularSpeed = 2.15;
    this.minionBulletStats = null;
    this._livingDrones = [];
    this._setTraps = [];
    this._autoGroupResults = new Map();
    this._autoGroupMembers = new Map();
    this._droneGroupCounts = {};
    this._recoilScratch = { x: 0, y: 0 };
    this._droneAutoCtxScratch = { enemies: null, shapes: null, friendlyUnits: null, ownerUnit: null, isAutoOverride: false };
    this._projAutoCtxScratch = { enemies: null, shapes: null, friendlyUnits: null, ownerUnit: null };
    this._bundledFlagsScratch = new Uint8Array(64);
    this.universalDashMaxCharges = CONFIG.WEAPONS.universalDashMaxCharges || 2;
    this.universalDashCharges = this.universalDashMaxCharges;
    this.universalDashCooldownTimer = 0;
    this.universalDashCooldownDurationSec = CONFIG.WEAPONS.universalDashCooldownSec || 5.5;
    this.loadChassisConfig(chassisKey);
  }

  loadChassisConfig(key) {
    const prevKey = this.chassisKey;
    this.chassisKey = key;
    const chassis = CONFIG.CHASSIS[key];
    const defaultWeapon = chassis.weapon || {};
    this.isDroneClass = Boolean(chassis.isDroneClass);
    this.isSatelliteClass = Boolean(chassis.isSatelliteClass || chassis.satelliteConfig);
    this.isFactoryClass = Boolean(chassis.isFactoryClass);
    this.satelliteConfig = chassis.satelliteConfig ? { ...chassis.satelliteConfig } : null;
    this.maxSatellites = this.satelliteConfig ? (this.satelliteConfig.maxSatellites || chassis.maxSatellites || 6) : 0;
    if (prevKey !== key || !this.satelliteConfig) {
      this.satelliteOrbitRadius = this.satelliteConfig ? (this.satelliteConfig.defaultOrbitRadius ?? 135) : 135;
      this.satelliteAngularSpeed = this.satelliteConfig ? (this.satelliteConfig.orbitAngularSpeed ?? 2.15) : 2.15;
      if (this.satelliteConfig && Array.isArray(this.satelliteConfig.groups) && this.satelliteConfig.groups.length > 0) {
        const defaultR = this.satelliteConfig.defaultOrbitRadius ?? 135;
        const baseAngSpd = this.satelliteConfig.orbitAngularSpeed ?? 2.15;
        this.satelliteGroupStates = this.satelliteConfig.groups.map((grp, idx) => ({
          id: grp.id ?? idx,
          maxSatellites: grp.maxSatellites || Math.max(1, Math.floor(this.maxSatellites / this.satelliteConfig.groups.length)),
          orbitDirection: grp.orbitDirection ?? 1,
          invertRadialControl: Boolean(grp.invertRadialControl),
          angleOffset: grp.angleOffset ?? 0,
          orbitRadius: grp.defaultOrbitRadius ?? defaultR,
          orbitAngle: grp.initialAngle ?? 0,
          angularSpeed: baseAngSpd * (grp.orbitDirection ?? 1)
        }));
      } else {
        this.satelliteGroupStates = null;
      }
    }
    this.unlimitedDrones = Boolean(chassis.unlimitedDrones);
    this.manualDroneSpawn = Boolean(chassis.manualDroneSpawn);
    this.necromancerInfectShapes = (Array.isArray(chassis.necromancerInfectShapes) && chassis.necromancerInfectShapes.length > 0)
      ? chassis.necromancerInfectShapes
      : null;
    this.infectSquares = Boolean(chassis.infectSquares || chassis.infectShapeType || this.necromancerInfectShapes);
    this.infectShapeType = chassis.infectShapeType || (this.necromancerInfectShapes ? this.necromancerInfectShapes[0] : (chassis.infectSquares ? 'square' : null));
    this.sequentialDroneSpawn = Boolean(chassis.sequentialDroneSpawn);
    this.passiveDroneRespawn = Boolean(chassis.passiveDroneRespawn);
    this.alwaysAutoSpin = Boolean(chassis.alwaysAutoSpin);
    this.starterDroneCap = chassis.starterDroneCap || 0;
    this.maxDrones = (Array.isArray(chassis.maxDronesByReloadPoint) && chassis.maxDronesByReloadPoint.length > 0)
      ? chassis.maxDronesByReloadPoint[0]
      : (chassis.maxDrones || 0);
    const baseCfg = CONFIG.WEAPONS.basicBarrelBase || { damage: 7.0, penetration: 2.0, bulletSpeed: 160, fireRateTicks: 80 };
    const profile = chassis.droneProfile || { damage: 1.68, penetration: 1.45, bulletSpeed: 0.76, radius: 15 };
    this.necromancerStats = {
      damage: baseCfg.damage * (profile.damage ?? 1.68),
      penetration: baseCfg.penetration * (profile.penetration ?? 1.45),
      speed: baseCfg.bulletSpeed * (profile.bulletSpeed ?? 0.76),
      radius: profile.radius ?? 15
    };
    const mProfile = chassis.minionBulletProfile || chassis.droneBulletProfile || null;
    if (this.isFactoryClass || (this.isDroneClass && mProfile)) {
      const effProfile = mProfile || { damage: 0.40, penetration: 0.40, bulletSpeed: 0.80, fireRateTicks: 80, radius: 5.0, lifetime: 1.35 };
      const rCfg = CONFIG.WEAPONS.reloadScaling || {};
      this.minionBulletStats = {
        damage: baseCfg.damage * (effProfile.damage ?? 0.40),
        penetration: baseCfg.penetration * (effProfile.penetration ?? 0.40),
        speed: baseCfg.bulletSpeed * (effProfile.bulletSpeed ?? 0.80),
        fireIntervalSec: Math.max(rCfg.minFireIntervalSec ?? 0.10, (effProfile.fireRateTicks || baseCfg.fireRateTicks || 80) / 60),
        radius: effProfile.radius ?? 5.0,
        lifetime: effProfile.lifetime ?? 1.35,
        bulletOptions: extractBulletOptions(effProfile)
      };
    } else {
      this.minionBulletStats = null;
    }
    if (prevKey && prevKey !== key) {
      for (let i = 0; i < this.drones.length; i++) {
        const d = this.drones[i];
        if (d && !d.dead) d.kill();
      }
      this.activeDroneCount = 0;
      this.activeSatelliteCount = 0;
      this.activeNonSatelliteDroneCount = 0;
      this.activeNecroDroneCount = 0;
      this.nextDroneSpawnerIdx = 0;
    } else if (!this.isDroneClass) {
      this.drones = [];
      this.activeDroneCount = 0;
      this.activeSatelliteCount = 0;
      this.activeNonSatelliteDroneCount = 0;
      this.activeNecroDroneCount = 0;
      this.nextDroneSpawnerIdx = 0;
    } else if (this.drones.length > 0) {
      this.drones = this.drones.filter(d => !d.dead);
      let satCount = 0;
      let necroCount = 0;
      for (let i = 0; i < this.drones.length; i++) {
        if (this.drones[i].isSatellite) satCount++;
        else if (this.drones[i].isNecromancerDrone) necroCount++;
      }
      this.activeDroneCount = this.drones.length;
      this.activeSatelliteCount = satCount;
      this.activeNonSatelliteDroneCount = this.drones.length - satCount;
      this.activeNecroDroneCount = necroCount;
    }

    // Build independent turret definitions
    this.turrets = (chassis.turrets || []).map((t, idx) => {
      const hasExplicitWeapon = (t.weapon !== undefined && t.weapon !== null && t.weapon !== false);
      const shootsBullet = (t.shootsBullet === true) || (t.shootsBullet !== false && hasExplicitWeapon);

      const w = hasExplicitWeapon ? t.weapon : (shootsBullet ? defaultWeapon : {});
      const weaponType = w.type || 'READY_RACK';

      // Apply ready rack reload factor & player.config readyRack overrides
      const rCfg = CONFIG.WEAPONS.reloadScaling;
      const rrCfg = (CONFIG.PLAYER && CONFIG.PLAYER.readyRack) || {};
      const rackFactor = (weaponType === WEAPON_TYPE.READY_RACK) ? (rCfg.rackReloadFactor || 1.50) : 1.0;
      const reloadMult = (t.reload !== undefined) ? t.reload : 1.0;
      const globalRefillMult = (rrCfg.refillSpeedMultiplier !== undefined) ? rrCfg.refillSpeedMultiplier : 1.0;
      const chassisRefillMult = (chassis.readyRackRefillSpeed !== undefined) ? chassis.readyRackRefillSpeed : 1.0;
      const turretRefillSpeed = (w.refillSpeed !== undefined) ? w.refillSpeed : 1.0;
      const combinedRefillSpeed = Math.max(0.05, globalRefillMult * chassisRefillMult * turretRefillSpeed);

      let initialReloadSec;
      if (weaponType === WEAPON_TYPE.READY_RACK && w.refillSec !== undefined) {
        initialReloadSec = w.refillSec;
      } else if (weaponType === WEAPON_TYPE.READY_RACK && rrCfg.baseRefillSec !== undefined) {
        initialReloadSec = rrCfg.baseRefillSec * reloadMult;
      } else {
        initialReloadSec = ((w.baseReloadTicks || 120) / 60) * rackFactor;
      }
      if (weaponType === WEAPON_TYPE.READY_RACK) {
        initialReloadSec /= combinedRefillSpeed;
      }
      const minInitialReloadSec = (weaponType === WEAPON_TYPE.READY_RACK && w.minRefillSec !== undefined)
        ? w.minRefillSec
        : ((weaponType === WEAPON_TYPE.READY_RACK && rrCfg.minRefillSec !== undefined)
            ? rrCfg.minRefillSec
            : (rCfg.minReloadIntervalSec || 0.75));

      return {
        index: idx,
        width: t.width,
        length: t.length,
        frontWidth: t.frontWidth || t.width,
        angleOffset: t.angleOffset || 0,
        xOffset: t.xOffset || 0,
        yOffset: t.yOffset || 0,
        layer: t.layer,
        shootsBullet: shootsBullet,
        playsRecoil: t.playsRecoil === true || (t.playsRecoil !== false && shootsBullet),
        fireDelayTicks: t.fireDelayTicks || 0,
        barrelRecoilAmount: t.barrelRecoilAmount ?? w.barrelRecoilAmount,
        barrelRecoilDecay: t.barrelRecoilDecay ?? w.barrelRecoilDecay ?? chassis.barrelRecoilDecay,

        // Falo.io Tank Editor parameters & multipliers
        damageMult: (t.damage !== undefined) ? t.damage : 1.0,
        penetrationMult: (t.penetration !== undefined) ? t.penetration : 1.0,
        bulletSpeedMult: (t.bulletSpeed !== undefined) ? t.bulletSpeed : 1.0,
        bulletSizeMult: (t.bulletSize !== undefined) ? t.bulletSize : 1.0,
        reloadMult,
        spreadMult: (t.spread !== undefined) ? t.spread : 1.0,
        recoilMult: (t.recoil !== undefined) ? t.recoil : 1.0,
        knockbackMult: (t.knockback !== undefined) ? t.knockback : 1.0,
        launchSpeedMult: (t.launchSpeed !== undefined) ? t.launchSpeed : 1.0,
        bulletsPerShot: t.bulletsPerShot || 1,
        lifetime: t.lifetime || CONFIG.WEAPONS.defaultLifetime || 3.0,
        fireDelay: t.fireDelay || 0,
        isTrap: Boolean(w.isTrap || t.isTrap),
        isSetTrap: Boolean(w.isSetTrap || t.isSetTrap),
        isBoomerang: Boolean(w.isBoomerang || t.isBoomerang),
        boomerangMaxRange: w.boomerangMaxRange ?? t.boomerangMaxRange ?? 820,
        boomerangMaxReach: (w.boomerangMaxRange ?? t.boomerangMaxRange ?? 820) * 0.58,
        boomerangSpeedLifeDecay: w.boomerangSpeedLifeDecay ?? t.boomerangSpeedLifeDecay ?? 0,
        boomerangMinHoverSec: w.boomerangMinHoverSec ?? t.boomerangMinHoverSec ?? 0.16,
        boomerangMaxHoverSec: w.boomerangMaxHoverSec ?? t.boomerangMaxHoverSec ?? 0.95,
        isHealing: Boolean(w.isHealing ?? t.isHealing ?? chassis.isHealing),
        setTrapClingDuration: w.setTrapClingDuration ?? t.setTrapClingDuration ?? 2.4,
        setTrapMaxRange: w.setTrapMaxRange ?? t.setTrapMaxRange ?? 760,
        setTrapCursorAnchor: Boolean(w.setTrapCursorAnchor ?? t.setTrapCursorAnchor),
        setTrapTurnRate: w.setTrapTurnRate ?? t.setTrapTurnRate ?? 0,
        maxActiveSetTraps: w.maxActiveSetTraps ?? t.maxActiveSetTraps ?? 0,
        setTrapGroup: w.setTrapGroup ?? t.setTrapGroup ?? null,
        canMergeTraps: Boolean(w.canMergeTraps || t.canMergeTraps),
        maxTrapMergeLevel: w.maxTrapMergeLevel ?? t.maxTrapMergeLevel ?? 10,
        trapMergeRadiusGrowth: w.trapMergeRadiusGrowth ?? t.trapMergeRadiusGrowth ?? 0.72,
        trapMergeDamageGrowth: w.trapMergeDamageGrowth ?? t.trapMergeDamageGrowth ?? 0.28,
        bulletCenterProp: w.bulletCenterProp ?? t.bulletCenterProp ?? null,
        trapAutoTurret: w.trapAutoTurret ?? t.trapAutoTurret ?? null,
        trapAutoTurretStats: (w.trapAutoTurret || t.trapAutoTurret) ? {
          baseDamage: baseCfg.damage || 7.0,
          basePenetration: baseCfg.penetration || 2.0,
          baseSpeed: baseCfg.bulletSpeed || 160,
          reloadFireRateMult: 1.0,
          loaderCrewMult: 1.0
        } : null,
        trapDrag: w.trapDrag ?? t.trapDrag,
        isAutoTurret: Boolean(t.isAutoTurret || w.isAutoTurret),
        uncontrolled: Boolean(t.uncontrolled || w.uncontrolled),
        mountOnHull: Boolean(t.mountOnHull || w.mountOnHull),
        manualAutoAim: Boolean(t.manualAutoAim || w.manualAutoAim),
        isAutoDrone: Boolean(t.isAutoDrone || w.isAutoDrone),
        isSatellite: Boolean(t.isSatellite || w.isSatellite),
        isNecroSpawner: Boolean(t.isNecroSpawner || w.isNecroSpawner),
        hidden: Boolean(t.hidden || w.hidden),
        drawAboveTank: Boolean(t.drawAboveTank || w.drawAboveTank),
        manualDroneSpawn: Boolean(w.manualDroneSpawn ?? t.manualDroneSpawn ?? chassis.manualDroneSpawn),
        droneLifetimePenScale: w.droneLifetimePenScale ?? t.droneLifetimePenScale ?? 0,
        maxDronesForType: w.maxDronesForType ?? t.maxDronesForType ?? null,
        droneGroup: w.droneGroup ?? t.droneGroup ?? (Boolean(t.isAutoDrone || w.isAutoDrone) ? 'auto' : 'manual'),
        mountRadius: t.mountRadius || 11,
        barrelYOffset: t.barrelYOffset || 0,
        barrelXOffset: t.barrelXOffset || 0,
        hideMount: Boolean(t.hideMount || w.hideMount),
        autoGroup: t.autoGroup ?? w.autoGroup ?? null,
        lineJoin: t.lineJoin,
        vertices: t.vertices,
        fillColor: t.fillColor,
        strokeColor: t.strokeColor,
        strokeWidth: t.strokeWidth,
        rotaryIndex: t.rotaryIndex,
        rotaryDrum: Boolean(t.rotaryDrum),
        autoRange: w.autoRange ?? t.autoRange,
        autoFov: w.autoFov ?? t.autoFov,
        autoTurnSpeed: w.autoTurnSpeed ?? t.autoTurnSpeed,
        bulletOptions: extractBulletOptions(chassis.bulletProfile, extractBulletOptions(t, w)),
        droneOptions: t.droneOptions || w.droneOptions,
        droneTurret: t.droneTurret || w.droneTurret,
        fireTrigger: w.fireTrigger || t.fireTrigger || 'primary',
        alwaysFire: Boolean(t.alwaysFire || w.alwaysFire),
        pivotX: t.pivotX || 0,
        pivotY: t.pivotY || 0,
        sameColorAsBody: Boolean(t.sameColorAsBody),
        mountFillColor: t.mountFillColor || null,
        mountStrokeColor: t.mountStrokeColor || null,
        mountSameColorAsBody: Boolean(t.mountSameColorAsBody),
        pelletGroups: Array.isArray(w.pelletGroups || t.pelletGroups) ? (w.pelletGroups || t.pelletGroups) : null,
        bulletSpeedJitter: w.bulletSpeedJitter ?? t.bulletSpeedJitter ?? 0,
        waveProfile: t.waveProfile || w.waveProfile || null,
        detonationProfile: t.detonationProfile || w.detonationProfile || null,
        customProjectile: t.customProjectile || w.customProjectile || null,
        missileProfile: t.missileProfile || w.missileProfile || null,
        missileStats: (t.missileProfile || w.missileProfile) ? {
          baseDamage: baseCfg.damage || 7.0,
          basePenetration: baseCfg.penetration || 2.0,
          baseSpeed: baseCfg.bulletSpeed || 160,
          reloadFireRateMult: 1.0,
          loaderCrewMult: 1.0,
          maxSpeed: (baseCfg.bulletSpeed || 160) * ((t.missileProfile || w.missileProfile).maxSpeedMultiplier || 1.0)
        } : null,

        // Independent Weapon Parameters
        type: weaponType,
        baseReloadTicks: w.baseReloadTicks || 120,
        fireRateTicks: w.fireRateTicks || 80,
        shellSpeed: w.shellSpeed || 160,
        penetration: w.penetration || 2.0,
        damage: w.damage || 7.0,
        recoil: w.recoil || 0,
        shellRadius: Math.round(
          ((w.shellRadius !== undefined)
            ? w.shellRadius
            : ((t.bulletRadius !== undefined || w.bulletRadius !== undefined)
                ? (w.bulletRadius ?? t.bulletRadius) * (t.bulletSize !== undefined ? t.bulletSize : 1.0)
                : (((t.width || 20) / 20) * (CONFIG.WEAPONS.basicBarrelBase.bulletSize || 9) * (t.bulletSize !== undefined ? t.bulletSize : 1.0))))
          * (chassis.bulletSizeMultiplier !== undefined ? chassis.bulletSizeMultiplier : 1.0)
          * (CONFIG.WEAPONS.bulletSizeMultiplier !== undefined ? CONFIG.WEAPONS.bulletSizeMultiplier : 1.0)
          * 10
        ) / 10,
        spread: resolveOtherworldTurretSpread(this.chassisKey, idx, t, w.spread || 0),
        maxRack: w.maxRack || 3,
        refillSpeed: turretRefillSpeed,
        refillSec: w.refillSec,
        minRefillSec: w.minRefillSec,
        heatPerShot: w.heatPerShot || 6,
        coolRate: w.coolRate || 12,
        overheatLockoutTime: w.overheatLockoutTime || 2.2,
        maxEnergy: w.maxEnergy || 100,
        costPerShot: w.costPerShot || 25,
        rechargeRate: w.rechargeRate || 20,
        baseRechargeDelaySec: w.rechargeDelaySec ?? t.rechargeDelaySec ?? 0,
        rechargeDelaySec: w.rechargeDelaySec ?? t.rechargeDelaySec ?? 0,
        minRechargeDelaySec: w.minRechargeDelaySec ?? t.minRechargeDelaySec ?? 0,
        chargeWeapon: Boolean(w.chargeWeapon || t.chargeWeapon || chassis.chargeWeapon),
        baseChargeDurationSec: w.chargeDurationSec ?? t.chargeDurationSec ?? 1.7,
        chargeDurationSec: w.chargeDurationSec ?? t.chargeDurationSec ?? 1.7,
        minChargeDurationSec: w.minChargeDurationSec ?? t.minChargeDurationSec ?? 0.85,
        minChargeCostRatio: w.minChargeCostRatio ?? t.minChargeCostRatio ?? 0.10,
        chargeScale: (w.chargeScale || t.chargeScale) ? { ...(w.chargeScale || t.chargeScale) } : null,
        chainBounce: (w.chainBounce || t.chainBounce || chassis.chainBounce) ? { ...(w.chainBounce || t.chainBounce || chassis.chainBounce) } : null,
        fireIntervalSec: Math.max(rCfg.minFireIntervalSec ?? 0.10, (w.fireRateTicks || 80) / 60),
        reloadIntervalSec: Math.max(minInitialReloadSec, initialReloadSec)
      };
    });

    // Initialize state tracker for every turret
    this.turretStates = this.turrets.map(t => ({
      recoilOffset: 0,
      shotSeq: 0,
      lastShotX: 0,
      lastShotY: 0,
      lastShotAngle: 0,
      cooldownTimer: 0,
      fireDelayTimer: 0,
      pendingShot: false,

      // Ready Rack State
      currentRack: t.maxRack,
      reloadTimer: 0,

      // Thermal State
      heat: 0,
      isOverheated: false,
      overheatLockoutTimer: 0,

      // Energy State
      energy: t.maxEnergy,
      energyRechargeDelayTimer: 0,
      isRechargingEnergy: false,

      // Charge State
      chargeRatio: 0,
      isCharging: false,

      // Auto Turret State
      worldAngle: null,
      autoShouldFire: false,
      wasAutoFiring: false,
      autoAnchorX: null,
      autoAnchorY: null
    }));

    // Firing mode and state tracking
    this.firingMode = chassis.firingMode || 'simultaneous';
    this.rotaryCfg = chassis.rotaryBarrel || null;
    this.rotarySpin = 0;
    this.rotaryPhase = 0;
    this.wasRotaryReady = false;
    this.wasFiring = false;
    this.wasDroneFiring = false;
    this._autoGroupResults?.clear();
    this._autoGroupMembers?.clear();

    // Bind primary HUD readouts across each distinct weapon system on the tank
    const shootingTurrets = this.turrets.filter(t => t.shootsBullet);
    this._shootingTurrets = shootingTurrets;
    this._autoTurrets = shootingTurrets.filter(t => t.isAutoTurret);
    this._nonShootingGroupedAutoTurrets = this.turrets.filter(t => !t.shootsBullet && t.isAutoTurret && t.autoGroup);
    this._thermalTurrets = shootingTurrets.filter(t => t.type === WEAPON_TYPE.THERMAL);
    this._readyRackTurrets = shootingTurrets.filter(t => t.type === WEAPON_TYPE.READY_RACK);
    this._energyTurrets = shootingTurrets.filter(t => t.type === WEAPON_TYPE.ENERGY);
    this._droneTurrets = shootingTurrets.filter(t => t.type === WEAPON_TYPE.DRONE_SPAWNER);
    this._hasNonSatDroneSpawners = this._droneTurrets.some(t => !t.isSatellite);
    const explicitNecroSpawners = this.turrets.filter(t => t.isNecroSpawner && !t.isSatellite && !t.hidden);
    this._nonSatSpawnerBarrels = explicitNecroSpawners.length > 0
      ? explicitNecroSpawners
      : this.turrets.filter(t => !t.isSatellite && !t.hidden);
    this._primaryManualTurrets = shootingTurrets.filter(t => !t.isAutoTurret && t.type !== WEAPON_TYPE.DRONE_SPAWNER && t.fireTrigger !== 'secondary');
    this._secondaryManualTurrets = shootingTurrets.filter(t => !t.isAutoTurret && t.type !== WEAPON_TYPE.DRONE_SPAWNER && t.fireTrigger === 'secondary');
    this._hasDelayTurrets = shootingTurrets.some(t => (t.fireDelay || 0) > 0);
    this._hasAutoReadyRack = this._readyRackTurrets.some(t => t.isAutoTurret);
    this._hasManualDroneTurrets = this._droneTurrets.some(t => t.manualDroneSpawn);
    this._hasPairedShooterByIdx = this.turrets.map((turret) => {
      if (turret.shootsBullet) return true;
      for (let j = 0; j < shootingTurrets.length; j++) {
        const other = shootingTurrets[j];
        if (
          (!other.isAutoTurret && !turret.isAutoTurret && Math.abs((other.angleOffset || 0) - (turret.angleOffset || 0)) < 0.01) ||
          (turret.autoGroup && other.autoGroup === turret.autoGroup)
        ) {
          return true;
        }
      }
      return false;
    });
    this.hasRightClickDetonate = this.turrets.some(t => t.missileProfile?.detonation?.onRightClick);
    this.hasSecondaryFire = this.turrets.some(t => t.fireTrigger === 'secondary');
    this.hasManualDroneSpawn = Boolean(chassis.manualDroneSpawn || this.turrets.some(t => t.manualDroneSpawn));

    const pTurret = shootingTurrets[0] || null;
    const thermalTurret = this._thermalTurrets[0] || null;
    const energyTurret = this._energyTurrets[0] || null;
    const chargeTurret = shootingTurrets.find(t => t.chargeWeapon) || null;
    const readyRackTurret = this._readyRackTurrets[0] || null;
    const droneTurret = this._droneTurrets[0] || null;

    this.hasChargeWeapon = Boolean(chargeTurret);
    this.chargeRatio = 0;
    this.isCharging = false;
    this.chargeCostPerFullShot = chargeTurret ? (chargeTurret.costPerShot || 50) : 50;
    this.minChargeCostRatio = chargeTurret ? (chargeTurret.minChargeCostRatio ?? 0.10) : 0.10;

    if (pTurret) {
      this.type = pTurret.type;
      this.maxRack = readyRackTurret ? readyRackTurret.maxRack : pTurret.maxRack;
      this.currentRack = readyRackTurret ? readyRackTurret.maxRack : pTurret.maxRack;
      this.reloadTimer = 0;
      this.heat = 0;
      this.isOverheated = false;
      this.overheatLockoutTimer = 0;
      this.coolRate = (thermalTurret && thermalTurret.coolRate) || pTurret.coolRate || 16;
      this.overheatLockoutTime = (thermalTurret && thermalTurret.overheatLockoutTime) || pTurret.overheatLockoutTime || 2.0;
      this.energy = energyTurret ? energyTurret.maxEnergy : pTurret.maxEnergy;
      this.maxEnergy = energyTurret ? energyTurret.maxEnergy : pTurret.maxEnergy;
      this.costPerShot = energyTurret ? energyTurret.costPerShot : pTurret.costPerShot;
      this.rechargeRate = energyTurret ? energyTurret.rechargeRate : pTurret.rechargeRate;
      this.cooldownTimer = 0;
      this.fireIntervalSec = pTurret.fireIntervalSec;
      if (droneTurret || this.isDroneClass) {
        this.unlimitedDrones = Boolean(chassis.unlimitedDrones);
        this.maxDrones = chassis.maxDrones || (droneTurret && droneTurret.maxDrones) || 8;
      }
    } else if (chassis.weapon) {
      // Base ability / chassis-level weapon for turretless tanks (e.g. Smasher)
      this.type = chassis.weapon.type || WEAPON_TYPE.COOLDOWN;
      this.maxRack = 0;
      this.currentRack = 0;
      this.reloadTimer = 0;
      this.heat = 0;
      this.isOverheated = false;
      this.maxEnergy = chassis.weapon.maxEnergy || 0;
      this.energy = this.maxEnergy;
      this.costPerShot = chassis.weapon.costPerShot || 0;
      this.rechargeRate = chassis.weapon.rechargeRate || 0;

      const cooldownTicks = chassis.weapon.cooldownTicks || chassis.weapon.baseReloadTicks || 100;
      const baseCooldownSec = (chassis.weapon.cooldownSec !== undefined) ? chassis.weapon.cooldownSec : (cooldownTicks / 60);
      this.cooldownDurationSec = Math.max(0.4, baseCooldownSec);
      this.fireIntervalSec = this.cooldownDurationSec;
      this.cooldownTimer = 0;
    } else if (this.infectSquares || this.isDroneClass) {
      this.type = WEAPON_TYPE.DRONE_SPAWNER;
      this.maxRack = 0;
      this.currentRack = 0;
      this.reloadTimer = 0;
      this.heat = 0;
      this.isOverheated = false;
      this.energy = 0;
      this.maxEnergy = 0;
      this.costPerShot = 0;
      this.rechargeRate = 0;
      this.cooldownTimer = 0;
      this.maxDrones = chassis.maxDrones || 22;
    } else {
      this.type = WEAPON_TYPE.NONE;
      this.maxRack = 0;
      this.currentRack = 0;
      this.reloadTimer = 0;
      this.heat = 0;
      this.isOverheated = false;
      this.energy = 0;
      this.maxEnergy = 0;
      this.costPerShot = 0;
      this.rechargeRate = 0;
      this.cooldownTimer = 0;
    }

    this.hasDashAbility = Boolean(
      chassis.hasDashAbility ||
      key === 'smasher' ||
      (this.turrets.length === 0 && chassis.weapon && (chassis.weapon.type === WEAPON_TYPE.COOLDOWN || chassis.weapon.type === WEAPON_TYPE.ENERGY))
    );
    if (this.hasDashAbility) {
      const dashSec = chassis.dashCooldownSec ?? (chassis.weapon && chassis.weapon.cooldownSec);
      const cooldownTicks = (chassis.weapon && (chassis.weapon.cooldownTicks || chassis.weapon.baseReloadTicks)) || 100;
      const baseCooldownSec = (dashSec !== undefined) ? dashSec : (cooldownTicks / 60);
      this.cooldownDurationSec = Math.max(0.4, baseCooldownSec);
      if (!pTurret) {
        this.fireIntervalSec = this.cooldownDurationSec;
      }
      this.cooldownTimer = 0;
    }

    this.universalDashMaxCharges = CONFIG.WEAPONS.universalDashMaxCharges || 2;
    this.universalDashCooldownDurationSec = CONFIG.WEAPONS.universalDashCooldownSec || 5.5;
    if (!prevKey || key === 'basic') {
      this.universalDashCharges = this.universalDashMaxCharges;
      this.universalDashCooldownTimer = 0;
    } else {
      const currentCharges = Number.isFinite(this.universalDashCharges) ? this.universalDashCharges : this.universalDashMaxCharges;
      this.universalDashCharges = Math.max(0, Math.min(this.universalDashMaxCharges, currentCharges));
      this.universalDashCooldownTimer = this.universalDashCharges >= this.universalDashMaxCharges
        ? 0
        : Math.min(this.universalDashCooldownTimer || 0, this.universalDashCooldownDurationSec);
    }
  }

  update(dt, player, isFiring, controlState = null, enemies = [], shapes = []) {
    const totalRecoilImpulse = this._recoilScratch;
    totalRecoilImpulse.x = 0;
    totalRecoilImpulse.y = 0;
    this.idleOrbitTime += dt;
    this.firedThisFrame = false;
    this.summonedDroneThisFrame = false;
    this.spinReverse = Boolean(controlState && controlState.spinReverse);
    this.waveInvert = Boolean(controlState && controlState.waveInvert);
    this.controlMode = (controlState && controlState.mode) ? controlState.mode : 'IDLE';
    this.targetX = (controlState && controlState.targetX !== undefined) ? controlState.targetX : undefined;
    this.targetY = (controlState && controlState.targetY !== undefined) ? controlState.targetY : undefined;
    this.targetDist = (this.targetX !== undefined && this.targetY !== undefined)
      ? Math.hypot(this.targetX - player.x, this.targetY - player.y)
      : 320;

    const primaryFiring = (typeof isFiring === 'object' && isFiring !== null) ? Boolean(isFiring.primary) : Boolean(isFiring);
    const secondaryFiring = (typeof isFiring === 'object' && isFiring !== null) ? Boolean(isFiring.secondary) : Boolean(isFiring);
    const anyManualFiring = primaryFiring || secondaryFiring;
    const isTurretManualFiring = (t) => Boolean(t.alwaysFire) || (t.fireTrigger === 'secondary' ? secondaryFiring : primaryFiring);

    // 1. Decay barrel recoil offset for all turrets
    const allTurrets = this.turrets;
    const turretStates = this.turretStates;
    const defaultRecoilDecay = CONFIG.WEAPONS.barrelRecoilDecay;
    for (let i = 0; i < allTurrets.length; i++) {
      const turret = allTurrets[i];
      const state = turretStates[i];
      const decay = turret.barrelRecoilDecay ?? defaultRecoilDecay;
      state.recoilOffset = Math.max(0, state.recoilOffset - dt * decay);

      // Cooldown timer decay for independent turrets
      if (state.cooldownTimer > 0) state.cooldownTimer -= dt;

      // Visual-only recoil for non-shooting decorative turrets without a paired shooting barrel
      if (!turret.shootsBullet) {
        if (!this._hasPairedShooterByIdx[i] && turret.playsRecoil && anyManualFiring && state.cooldownTimer <= 0) {
          state.cooldownTimer = turret.fireIntervalSec || 0.3;
          state.recoilOffset = turret.barrelRecoilAmount ?? 10;
        }
        continue;
      }

      // 2. Update reload/cooling/energy timers for shooting turrets
      if (turret.type === WEAPON_TYPE.READY_RACK) {
        if (state.currentRack < turret.maxRack) {
          state.reloadTimer += dt;
          if (state.reloadTimer >= turret.reloadIntervalSec) {
            state.currentRack++;
            state.reloadTimer = 0;
          }
        } else {
          state.reloadTimer = 0;
        }
      } else if (turret.type === WEAPON_TYPE.ENERGY) {
        const turretFiring = turret.isAutoTurret ? state.autoShouldFire : isTurretManualFiring(turret);
        const blockingRecharge = turret.chargeWeapon ? state.isCharging : turretFiring;
        if (!blockingRecharge) {
          if (state.energyRechargeDelayTimer > 0) {
            state.energyRechargeDelayTimer = Math.max(0, state.energyRechargeDelayTimer - dt);
          } else {
            state.energy = Math.min(turret.maxEnergy, state.energy + turret.rechargeRate * dt);
          }
        }
      }
    }

    const shootingTurrets = this._shootingTurrets;
    const isAlternating = this.firingMode === 'alternating' || this._hasDelayTurrets;

    // 2a. Auto-Turret Aiming & Target Acquisition (independent per turret)
    const normalizeAngle = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const clampVal = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const autoSizeScale = (player && player.radius) ? (player.radius / CONFIG.PLAYER.radius) : 1.0;
    const isAutoOverride = Boolean(controlState && controlState.overrideAuto);
    const autoGroupResults = this._autoGroupResults;
    const autoGroupMembers = this._autoGroupMembers;
    if (autoGroupResults.size > 0) autoGroupResults.clear();
    if (autoGroupMembers.size > 0) autoGroupMembers.clear();
    this._autoTurrets.forEach(turret => {
      const state = this.turretStates[turret.index];
      if (turret.autoGroup) {
        let groupList = autoGroupMembers.get(turret.autoGroup);
        if (!groupList) {
          groupList = [];
          autoGroupMembers.set(turret.autoGroup, groupList);
        }
        groupList.push(turret);
        const shared = autoGroupResults.get(turret.autoGroup);
        if (shared) {
          state.worldAngle = normalizeAngle(shared.worldAngle + (turret.angleOffset || 0) - (shared.leaderAngleOffset || 0));
          let sharedFire = shared.autoShouldFire;
          if (turret.type === WEAPON_TYPE.ENERGY) {
            const cost = turret.costPerShot ?? 10;
            const maxE = turret.maxEnergy ?? 100;
            if (state.energy <= 0 || state.energy < cost) {
              state.isRechargingEnergy = true;
            } else if (state.energy >= maxE - 0.01) {
              state.isRechargingEnergy = false;
            }
            if (state.isRechargingEnergy) sharedFire = false;
          }
          state.autoShouldFire = sharedFire;
          return;
        }
      }
      const baseMountAngle = (turret.mountOnHull && Number.isFinite(player.hullAngle))
        ? player.hullAngle
        : player.angle;
      const mountAngle = normalizeAngle(baseMountAngle + (turret.angleOffset || 0));
      const mountXOff = (turret.xOffset || 0) * autoSizeScale;
      const mountYOff = (turret.yOffset || 0) * autoSizeScale;
      const mx = player.x + Math.cos(mountAngle) * mountXOff - Math.sin(mountAngle) * mountYOff;
      const my = player.y + Math.sin(mountAngle) * mountXOff + Math.cos(mountAngle) * mountYOff;
      const autoFovDeg = turret.autoFov ?? CONFIG.WEAPONS.autoTurretFov ?? 120;
      const isFullRotation = autoFovDeg >= 360;
      const fovHalf = isFullRotation ? Math.PI : ((autoFovDeg * Math.PI) / 360);
      const autoRange = turret.autoRange || CONFIG.WEAPONS.autoTurretRange || 760;
      const autoRangeSq = autoRange * autoRange;
      const turnSpeed = turret.autoTurnSpeed || CONFIG.WEAPONS.autoTurretTurnSpeed || 8.5;

      if (state.worldAngle === null || state.worldAngle === undefined) {
        state.worldAngle = mountAngle;
      } else if (!isFullRotation) {
        const clampedPrev = clampVal(normalizeAngle(state.worldAngle - mountAngle), -fovHalf, fovHalf);
        state.worldAngle = normalizeAngle(mountAngle + clampedPrev);
      }

      let desiredRelAngle = 0;
      let desiredWorldAngle = mountAngle;
      let shouldFire = false;
      let manualControlled = false;

      if (turret.manualAutoAim) {
        manualControlled = true;
        state.autoAnchorX = null;
        state.autoAnchorY = null;
        if (controlState && controlState.targetX !== undefined && controlState.targetY !== undefined) {
          const cursorAngle = Math.atan2(controlState.targetY - my, controlState.targetX - mx);
          const relCursor = normalizeAngle(cursorAngle - mountAngle);
          desiredRelAngle = isFullRotation ? relCursor : clampVal(relCursor, -fovHalf, fovHalf);
          desiredWorldAngle = normalizeAngle(mountAngle + desiredRelAngle);
        } else {
          desiredRelAngle = 0;
          desiredWorldAngle = mountAngle;
        }
        shouldFire = isTurretManualFiring(turret);
      } else if (isAutoOverride) {
        manualControlled = true;
        state.autoAnchorX = null;
        state.autoAnchorY = null;
        if (controlState && controlState.targetX !== undefined && controlState.targetY !== undefined) {
          const cursorAngle = Math.atan2(controlState.targetY - my, controlState.targetX - mx);
          const relCursor = normalizeAngle(cursorAngle - mountAngle);
          desiredRelAngle = isFullRotation ? relCursor : clampVal(relCursor, -fovHalf, fovHalf);
          desiredWorldAngle = normalizeAngle(mountAngle + desiredRelAngle);
          const inFov = isFullRotation || Math.abs(relCursor) <= fovHalf + 0.14;
          const aimErr = Math.abs(normalizeAngle(desiredWorldAngle - state.worldAngle));
          shouldFire = isTurretManualFiring(turret) && inFov && aimErr < 0.45;
        } else {
          desiredRelAngle = 0;
          desiredWorldAngle = mountAngle;
          shouldFire = false;
        }
      } else if (!turret.uncontrolled && controlState && (controlState.mode === 'ATTRACT' || controlState.mode === 'REPEL')) {
        const cursorAngle = Math.atan2(controlState.targetY - my, controlState.targetX - mx);
        const relCursor = normalizeAngle(cursorAngle - mountAngle);
        if (isFullRotation || Math.abs(relCursor) <= fovHalf + 0.14) {
          manualControlled = true;
          state.autoAnchorX = null;
          state.autoAnchorY = null;
          if (controlState.mode === 'ATTRACT') {
            desiredRelAngle = isFullRotation ? relCursor : clampVal(relCursor, -fovHalf, fovHalf);
            desiredWorldAngle = normalizeAngle(mountAngle + desiredRelAngle);
            const aimErr = Math.abs(normalizeAngle(desiredWorldAngle - state.worldAngle));
            shouldFire = aimErr < 0.35;
          } else {
            desiredRelAngle = (relCursor >= 0) ? -fovHalf : fovHalf;
            desiredWorldAngle = normalizeAngle(mountAngle + desiredRelAngle);
            const aimErr = Math.abs(normalizeAngle(desiredWorldAngle - state.worldAngle));
            shouldFire = aimErr < 0.35;
          }
        }
      }

      if (!manualControlled) {
        const shapePenDrain = CONFIG.WEAPONS.shapePenetrationDrain || 3.0;
        const penHits = Math.max(1, Math.ceil((turret.penetration || 2) / shapePenDrain));
        const pxPerFrame = Math.max(2.5, (turret.shellSpeed || 160) / 60);
        const rateFactor = ((turret.damage || 7) * (turret.bulletsPerShot || 1)) / Math.max(0.18, turret.fireIntervalSec || 0.5);
        const { bestRel, bestWorld, bestTargetX, bestTargetY } = findAutoTurretTarget(
          mx,
          my,
          mountAngle,
          isFullRotation,
          fovHalf,
          autoRange,
          autoRangeSq,
          enemies,
          shapes,
          penHits,
          pxPerFrame,
          rateFactor,
          (turret.shellRadius || 9) * 2,
          Boolean(turret.isTrap),
          _autoTargetOutScratch,
          false,
          Boolean(player?.isAlly)
        );

        if (bestRel !== null) {
          desiredRelAngle = isFullRotation ? bestRel : clampVal(bestRel, -fovHalf, fovHalf);
          desiredWorldAngle = isFullRotation ? normalizeAngle(bestWorld) : normalizeAngle(mountAngle + desiredRelAngle);
          const aimErr = Math.abs(normalizeAngle(desiredWorldAngle - state.worldAngle));
          shouldFire = aimErr < 0.35;
          state.autoAnchorX = bestTargetX;
          state.autoAnchorY = bestTargetY;
        } else {
          desiredRelAngle = 0;
          desiredWorldAngle = mountAngle;
          shouldFire = false;
          state.autoAnchorX = null;
          state.autoAnchorY = null;
        }
      }

      const maxStep = turnSpeed * dt;
      if (isFullRotation) {
        const diff = normalizeAngle(desiredWorldAngle - state.worldAngle);
        state.worldAngle = Math.abs(diff) <= maxStep
          ? desiredWorldAngle
          : normalizeAngle(state.worldAngle + Math.sign(diff) * maxStep);
      } else {
        const curRel = clampVal(normalizeAngle(state.worldAngle - mountAngle), -fovHalf, fovHalf);
        const diff = desiredRelAngle - curRel;
        const nextRel = Math.abs(diff) <= maxStep ? desiredRelAngle : curRel + Math.sign(diff) * maxStep;
        state.worldAngle = normalizeAngle(mountAngle + clampVal(nextRel, -fovHalf, fovHalf));
      }
      if (turret.type === WEAPON_TYPE.ENERGY) {
        const cost = turret.costPerShot ?? 10;
        const maxE = turret.maxEnergy ?? 100;
        if (state.energy <= 0 || state.energy < cost) {
          state.isRechargingEnergy = true;
        } else if (state.energy >= maxE - 0.01) {
          state.isRechargingEnergy = false;
        }
        if (state.isRechargingEnergy) {
          shouldFire = false;
        }
      }
      state.autoShouldFire = shouldFire;
      if (turret.autoGroup && !autoGroupResults.has(turret.autoGroup)) {
        autoGroupResults.set(turret.autoGroup, {
          worldAngle: state.worldAngle,
          leaderAngleOffset: turret.angleOffset || 0,
          autoShouldFire: shouldFire
        });
      }
    });

    const nonShootingGroupedAuto = this._nonShootingGroupedAutoTurrets;
    for (let i = 0; i < nonShootingGroupedAuto.length; i++) {
      const turret = nonShootingGroupedAuto[i];
      const shared = autoGroupResults.get(turret.autoGroup);
      if (shared) {
        this.turretStates[turret.index].worldAngle = shared.worldAngle;
      }
    }

    if (autoGroupMembers.size > 0) {
      autoGroupMembers.forEach((members) => {
        if (members.length <= 1) return;
        const leaderState = this.turretStates[members[0].index];
        const groupFiring = Boolean(leaderState.autoShouldFire);
        if (groupFiring && !leaderState.wasAutoFiring && (isAlternating || members.some(m => (m.fireDelay || 0) > 0))) {
          const allReady = members.every(m => this.turretStates[m.index].cooldownTimer <= 0);
          if (allReady) {
            for (let mIdx = 0; mIdx < members.length; mIdx++) {
              const m = members[mIdx];
              const delayFraction = (m.fireDelay !== undefined) ? m.fireDelay : (m.fireDelayTicks ? (m.fireDelayTicks / 60 / m.fireIntervalSec) : 0);
              this.turretStates[m.index].cooldownTimer = delayFraction * m.fireIntervalSec;
            }
          }
        }
        leaderState.wasAutoFiring = groupFiring;
      });
    }

    // 2b. Tank-wide Thermal Cooling & Lockout update
    const thermalTurrets = this._thermalTurrets;
    const primaryThermal = thermalTurrets[0] || null;
    if (primaryThermal) {
      const coolRate = primaryThermal.coolRate || this.coolRate || 16;
      const lockoutTime = primaryThermal.overheatLockoutTime || this.overheatLockoutTime || 2.0;
      let anyThermalFiring = false;
      for (let i = 0; i < thermalTurrets.length; i++) {
        const t = thermalTurrets[i];
        if (t.isAutoTurret ? this.turretStates[t.index].autoShouldFire : isTurretManualFiring(t)) {
          anyThermalFiring = true;
          break;
        }
      }

      if (this.isOverheated) {
        this.overheatLockoutTimer -= dt;
        this.heat = Math.max(0, (this.overheatLockoutTimer / lockoutTime) * 100);
        if (this.overheatLockoutTimer <= 0) {
          this.isOverheated = false;
          this.heat = 0;
        }
      } else if (!anyThermalFiring) {
        this.heat = Math.max(0, this.heat - coolRate * dt);
      }

      // Sync state to all thermal turrets
      for (let i = 0; i < thermalTurrets.length; i++) {
        const s = this.turretStates[thermalTurrets[i].index];
        s.heat = this.heat;
        s.isOverheated = this.isOverheated;
        s.overheatLockoutTimer = this.overheatLockoutTimer;
      }
    }

    // 2b. Rotary barrel wind-up & spin-down (Gatling Gun, rotary Nailgun)
    let rotaryReady = true;
    if (this.rotaryCfg) {
      const wantsSpin = this.rotaryCfg.autoTurretRotary
        ? (!this.isOverheated && shootingTurrets.some(t => t.isAutoTurret && typeof t.rotaryIndex === 'number' && this.turretStates[t.index]?.autoShouldFire))
        : (primaryFiring && !this.isOverheated);
      if (wantsSpin) {
        const spinUpTime = Math.max(0.1, this.rotaryCfg.spinUpTime ?? 0.85);
        this.rotarySpin = Math.min(1, this.rotarySpin + dt / spinUpTime);
      } else {
        const spinDownTime = Math.max(0.1, this.rotaryCfg.spinDownTime ?? 1.15);
        this.rotarySpin = Math.max(0, this.rotarySpin - dt / spinDownTime);
      }
      if (this.rotarySpin > 0) {
        const maxSpinSpeed = this.rotaryCfg.maxSpinSpeed ?? 16.0;
        const speedCurve = this.rotarySpin * (0.25 + 0.75 * this.rotarySpin);
        this.rotaryPhase = (this.rotaryPhase + maxSpinSpeed * speedCurve * dt) % (Math.PI * 2);
      }
      rotaryReady = this.rotarySpin >= (this.rotaryCfg.fireThreshold ?? 0.88);
    }

    // 3. Firing Execution
    // When beginning to fire from idle in alternating mode, offset delayed turrets by their fireDelay phase per trigger
    if (isAlternating) {
      const triggerEdge = this.rotaryCfg
        ? (rotaryReady && !this.wasRotaryReady)
        : (primaryFiring && !this.wasPrimaryFiring);
      if (triggerEdge) {
        const primaryTurrets = this._primaryManualTurrets;
        let allPrimaryReady = true;
        for (let i = 0; i < primaryTurrets.length; i++) {
          if (this.turretStates[primaryTurrets[i].index].cooldownTimer > 0) {
            allPrimaryReady = false;
            break;
          }
        }
        if (allPrimaryReady) {
          for (let i = 0; i < primaryTurrets.length; i++) {
            const turret = primaryTurrets[i];
            const delayFraction = (turret.fireDelay !== undefined) ? turret.fireDelay : (turret.fireDelayTicks ? (turret.fireDelayTicks / 60 / turret.fireIntervalSec) : 0);
            this.turretStates[turret.index].cooldownTimer = delayFraction * turret.fireIntervalSec;
          }
        }
      }
      if (secondaryFiring && !this.wasSecondaryFiring) {
        const secondaryTurrets = this._secondaryManualTurrets;
        let allSecondaryReady = true;
        for (let i = 0; i < secondaryTurrets.length; i++) {
          if (this.turretStates[secondaryTurrets[i].index].cooldownTimer > 0) {
            allSecondaryReady = false;
            break;
          }
        }
        if (allSecondaryReady) {
          for (let i = 0; i < secondaryTurrets.length; i++) {
            const turret = secondaryTurrets[i];
            const delayFraction = (turret.fireDelay !== undefined) ? turret.fireDelay : (turret.fireDelayTicks ? (turret.fireDelayTicks / 60 / turret.fireIntervalSec) : 0);
            this.turretStates[turret.index].cooldownTimer = delayFraction * turret.fireIntervalSec;
          }
        }
      }
    }
    this.wasPrimaryFiring = primaryFiring;
    this.wasSecondaryFiring = secondaryFiring;
    this.wasRotaryReady = rotaryReady;
    this.wasFiring = anyManualFiring;

    // Each turret fires as fast as its own firerate (no bottlenecking queue)
    const autoCycleCharge = Boolean(controlState && controlState.autoCycleCharge);
    shootingTurrets.forEach(turret => {
      const state = this.turretStates[turret.index];
      const isRotaryPrimary = Boolean(this.rotaryCfg && !this.rotaryCfg.autoTurretRotary && !turret.isAutoTurret && turret.fireTrigger !== 'secondary');
      const isRotaryAuto = Boolean(this.rotaryCfg?.autoTurretRotary && turret.isAutoTurret && typeof turret.rotaryIndex === 'number');
      const wantsToFire = turret.isAutoTurret
        ? (state.autoShouldFire && (!isRotaryAuto || rotaryReady))
        : (isTurretManualFiring(turret) && (!isRotaryPrimary || rotaryReady));

      if (turret.type === WEAPON_TYPE.ENERGY && turret.chargeWeapon) {
        const fullCost = turret.costPerShot || 50;
        const minCostFrac = turret.minChargeCostRatio ?? 0.10;
        const minCost = fullCost * minCostFrac;
        const maxChargeRatio = (state.energy < minCost)
          ? 0
          : Math.max(0, Math.min(1, ((state.energy / fullCost) - minCostFrac) / Math.max(0.001, 1 - minCostFrac)));

        if (state.isCharging && state.energy < minCost) {
          state.isCharging = false;
          state.chargeRatio = 0;
        }

        if (wantsToFire) {
          if (state.cooldownTimer <= 0) {
            if (!state.isCharging) {
              const requiredStartEnergy = autoCycleCharge ? Math.min(turret.maxEnergy, fullCost) : minCost;
              if (state.energy >= requiredStartEnergy) {
                state.isCharging = true;
                state.chargeRatio = 0;
              }
            }
            if (state.isCharging) {
              const chargeDur = Math.max(0.25, turret.chargeDurationSec || 1.7);
              state.chargeRatio = Math.min(maxChargeRatio, state.chargeRatio + (dt / chargeDur));
              if (autoCycleCharge && state.chargeRatio >= maxChargeRatio - 0.001 && state.energy >= minCost) {
                const releaseRatio = Math.max(0, Math.min(maxChargeRatio, state.chargeRatio));
                const shotCost = Math.min(state.energy, fullCost * (minCostFrac + (1 - minCostFrac) * releaseRatio));
                state.energy = Math.max(0, state.energy - shotCost);
                state.energyRechargeDelayTimer = turret.rechargeDelaySec || 0;
                state.cooldownTimer = turret.fireIntervalSec;
                this.firedThisFrame = true;
                const impulse = this.executeTurretShot(player, turret, state, releaseRatio);
                totalRecoilImpulse.x += impulse.x;
                totalRecoilImpulse.y += impulse.y;
                state.isCharging = false;
                state.chargeRatio = 0;
              }
            }
          }
        } else if (state.isCharging) {
          if (state.energy >= minCost) {
            const releaseRatio = Math.max(0, Math.min(maxChargeRatio, state.chargeRatio));
            const shotCost = Math.min(state.energy, fullCost * (minCostFrac + (1 - minCostFrac) * releaseRatio));
            state.energy = Math.max(0, state.energy - shotCost);
            state.energyRechargeDelayTimer = turret.rechargeDelaySec || 0;
            state.cooldownTimer = turret.fireIntervalSec;
            this.firedThisFrame = true;
            const impulse = this.executeTurretShot(player, turret, state, releaseRatio);
            totalRecoilImpulse.x += impulse.x;
            totalRecoilImpulse.y += impulse.y;
          }
          state.isCharging = false;
          state.chargeRatio = 0;
        }
        return;
      }

      if (wantsToFire && state.cooldownTimer <= 0) {
        let canFire = false;

        if (turret.type === WEAPON_TYPE.READY_RACK && state.currentRack > 0) {
          state.currentRack--;
          canFire = true;
        } else if (turret.type === WEAPON_TYPE.THERMAL && !this.isOverheated) {
          // Heat is accumulated whenever EACH individual turret fires
          this.heat = Math.min(100, this.heat + (turret.heatPerShot || 5.0));
          if (this.heat >= 100) {
            this.heat = 100;
            this.isOverheated = true;
            this.overheatLockoutTimer = turret.overheatLockoutTime || 2.0;
          }

          // Instantly sync to all thermal turrets so both are locked out if overheated
          for (let ti = 0; ti < thermalTurrets.length; ti++) {
            const s = this.turretStates[thermalTurrets[ti].index];
            s.heat = this.heat;
            s.isOverheated = this.isOverheated;
            s.overheatLockoutTimer = this.overheatLockoutTimer;
          }
          canFire = true;
        } else if (turret.type === WEAPON_TYPE.ENERGY && state.energy >= turret.costPerShot) {
          state.energy -= turret.costPerShot;
          state.energyRechargeDelayTimer = turret.rechargeDelaySec || 0;
          canFire = true;
        } else if (turret.type === WEAPON_TYPE.COOLDOWN) {
          canFire = true;
        }

        if (canFire) {
          state.cooldownTimer = turret.fireIntervalSec;
          this.firedThisFrame = true;
          const impulse = this.executeTurretShot(player, turret, state);
          totalRecoilImpulse.x += impulse.x;
          totalRecoilImpulse.y += impulse.y;
        }
      }
    });

    // 4. Sync aggregate HUD metrics across all weapon types present
    if (shootingTurrets.length > 0) {
      const hudTurret = shootingTurrets[0];
      const hudState = this.turretStates[hudTurret.index];
      if (hudState) {
        this.type = hudTurret.type;

        const readyRackTurrets = this._readyRackTurrets;
        if (readyRackTurrets.length > 0) {
          let repTurret = readyRackTurrets[0];
          let repState = this.turretStates[repTurret.index];
          if (this._hasAutoReadyRack) {
            for (let i = 0; i < readyRackTurrets.length; i++) {
              const t = readyRackTurrets[i];
              if (!t.isAutoTurret) continue;
              const s = this.turretStates[t.index];
              if (s.currentRack < repState.currentRack || (s.currentRack === repState.currentRack && s.reloadTimer > repState.reloadTimer)) {
                repTurret = t;
                repState = s;
              }
            }
          }
          this.maxRack = repTurret.maxRack;
          this.currentRack = repState.currentRack;
          this.reloadTimer = repState.reloadTimer;
        } else {
          this.maxRack = hudTurret.maxRack;
          this.currentRack = hudState.currentRack;
          this.reloadTimer = hudState.reloadTimer;
        }

        if (!primaryThermal) {
          if (isAlternating) {
            let maxHeat = 0;
            let anyOverheated = false;
            for (let i = 0; i < shootingTurrets.length; i++) {
              const s = this.turretStates[shootingTurrets[i].index];
              if (s.heat > maxHeat) maxHeat = s.heat;
              if (s.isOverheated) anyOverheated = true;
            }
            this.heat = maxHeat;
            this.isOverheated = anyOverheated;
          } else {
            this.heat = hudState.heat;
            this.isOverheated = hudState.isOverheated;
          }
        }

        const energyTurrets = this._energyTurrets;
        if (energyTurrets.length > 0) {
          let repEnergyTurret = energyTurrets[0];
          let repEnergyState = this.turretStates[repEnergyTurret.index];
          for (let i = 1; i < energyTurrets.length; i++) {
            const t = energyTurrets[i];
            const s = this.turretStates[t.index];
            if (s.energy < repEnergyState.energy) {
              repEnergyTurret = t;
              repEnergyState = s;
            }
          }
          this.energy = repEnergyState.energy;
          this.maxEnergy = repEnergyTurret.maxEnergy;

          let chargeTurret = null;
          for (let i = 0; i < energyTurrets.length; i++) {
            if (energyTurrets[i].chargeWeapon) {
              chargeTurret = energyTurrets[i];
              break;
            }
          }
          if (chargeTurret) {
            const cState = this.turretStates[chargeTurret.index];
            this.hasChargeWeapon = true;
            this.chargeRatio = cState ? (cState.chargeRatio || 0) : 0;
            this.isCharging = Boolean(cState && cState.isCharging);
            this.chargeCostPerFullShot = chargeTurret.costPerShot || 50;
            this.minChargeCostRatio = chargeTurret.minChargeCostRatio ?? 0.10;
          } else {
            this.hasChargeWeapon = false;
            this.chargeRatio = 0;
            this.isCharging = false;
          }
        } else {
          this.energy = hudState.energy;
          this.maxEnergy = hudTurret.maxEnergy;
          this.hasChargeWeapon = false;
          this.chargeRatio = 0;
          this.isCharging = false;
        }
      }
    }

    // Process Smasher kinetic dash OR Universal tank evasive dash
    const dashPressed = Boolean(controlState && controlState.dashPressed);
    const moveDirX = Number(controlState?.moveDirX) || 0;
    const moveDirY = Number(controlState?.moveDirY) || 0;
    const dashDirX = Number(controlState?.dashDirX) || moveDirX;
    const dashDirY = Number(controlState?.dashDirY) || moveDirY;
    const isSmasherDashChassis = Boolean(
      this.hasDashAbility ||
      this.chassisKey === 'smasher' ||
      (this.turrets.length === 0 && (this.type === WEAPON_TYPE.COOLDOWN || this.type === WEAPON_TYPE.ENERGY))
    );

    if (isSmasherDashChassis) {
      if (this.cooldownTimer > 0) {
        this.cooldownTimer -= dt;
        if (this.cooldownTimer < 0) this.cooldownTimer = 0;
      }

      const cooldownDuration = this.cooldownDurationSec || 1.67;

      if (((anyManualFiring && !this.isDroneClass) || dashPressed) && this.cooldownTimer <= 0 && (player.dashTimer || 0) <= 0) {
        // Trigger Smasher dash surge and enforce cooldown lockout
        this.cooldownTimer = cooldownDuration;
        const dashDur = CONFIG.WEAPONS.smasherDashDuration || 0.45;
        player.dashTimer = dashDur;
        player.dashDuration = dashDur;
        const surgeForce = CONFIG.WEAPONS.smasherDashForce || 450;
        let dashAngle = player.angle;
        if (dashPressed && !anyManualFiring && Math.hypot(dashDirX, dashDirY) > 0.05) {
          dashAngle = Math.atan2(dashDirY, dashDirX);
        } else if (this.alwaysAutoSpin && controlState && controlState.targetX !== undefined && controlState.targetY !== undefined) {
          const dx = controlState.targetX - player.x;
          const dy = controlState.targetY - player.y;
          if (dx * dx + dy * dy > 1) {
            dashAngle = Math.atan2(dy, dx);
          }
        }
        totalRecoilImpulse.x += Math.cos(dashAngle) * surgeForce;
        totalRecoilImpulse.y += Math.sin(dashAngle) * surgeForce;
      }
    } else {
      const maxCharges = Math.max(1, this.universalDashMaxCharges || CONFIG.WEAPONS.universalDashMaxCharges || 2);
      const universalCooldownDuration = Math.max(0.25, this.universalDashCooldownDurationSec || CONFIG.WEAPONS.universalDashCooldownSec || 5.5);
      if (!Number.isFinite(this.universalDashCharges)) {
        this.universalDashCharges = maxCharges;
      }

      if (this.universalDashCharges < maxCharges) {
        if ((this.universalDashCooldownTimer || 0) <= 0) {
          this.universalDashCooldownTimer = universalCooldownDuration;
        }
        this.universalDashCooldownTimer -= dt;
        while (this.universalDashCooldownTimer <= 0 && this.universalDashCharges < maxCharges) {
          this.universalDashCharges += 1;
          if (this.universalDashCharges < maxCharges) {
            this.universalDashCooldownTimer += universalCooldownDuration;
          } else {
            this.universalDashCooldownTimer = 0;
          }
        }
      } else {
        this.universalDashCooldownTimer = 0;
      }

      if (dashPressed && this.universalDashCharges > 0 && (player.dashTimer || 0) <= 0) {
        const wasFull = this.universalDashCharges >= maxCharges;
        this.universalDashCharges = Math.max(0, this.universalDashCharges - 1);
        if (wasFull || (this.universalDashCooldownTimer || 0) <= 0) {
          this.universalDashCooldownTimer = universalCooldownDuration;
        }
        const dashDur = CONFIG.WEAPONS.universalDashDuration || 0.30;
        player.dashTimer = dashDur;
        player.dashDuration = dashDur;
        const dashForce = CONFIG.WEAPONS.universalDashForce || 270;
        const dashAngle = Math.hypot(dashDirX, dashDirY) > 0.05
          ? Math.atan2(dashDirY, dashDirX)
          : (player.angle || 0);
        totalRecoilImpulse.x += Math.cos(dashAngle) * dashForce;
        totalRecoilImpulse.y += Math.sin(dashAngle) * dashForce;
      }
    }

    // Drone Spawner execution (auto-replenishes up to maxDrones, or fires manually when manualDroneSpawn is enabled)
    const droneTurrets = this._droneTurrets;
    if (droneTurrets.length > 0) {
      let anyManualDroneFiring = false;
      if (this._hasManualDroneTurrets) {
        for (let i = 0; i < droneTurrets.length; i++) {
          const dtTurret = droneTurrets[i];
          if (dtTurret.manualDroneSpawn && isTurretManualFiring(dtTurret)) {
            anyManualDroneFiring = true;
            break;
          }
        }
      }
      if (anyManualDroneFiring && !this.wasDroneFiring && isAlternating) {
        let allManualReady = true;
        for (let i = 0; i < droneTurrets.length; i++) {
          const dtTurret = droneTurrets[i];
          if (dtTurret.manualDroneSpawn && this.turretStates[dtTurret.index].cooldownTimer > 0) {
            allManualReady = false;
            break;
          }
        }
        if (allManualReady) {
          for (let i = 0; i < droneTurrets.length; i++) {
            const turret = droneTurrets[i];
            if (!turret.manualDroneSpawn) continue;
            const delayFraction = (turret.fireDelay !== undefined) ? turret.fireDelay : (turret.fireDelayTicks ? (turret.fireDelayTicks / 60 / turret.fireIntervalSec) : 0);
            this.turretStates[turret.index].cooldownTimer = delayFraction * turret.fireIntervalSec;
          }
        }
      }
      this.wasDroneFiring = anyManualDroneFiring;

      let livingCount = 0;
      let livingSatCount = 0;
      let livingNonSatCount = 0;
      for (let i = 0; i < this.drones.length; i++) {
        const d = this.drones[i];
        if (d.dead) continue;
        livingCount++;
        if (d.isSatellite) livingSatCount++;
        else livingNonSatCount++;
      }
      const cap = this.maxDrones || 8;
      const satCap = this.maxSatellites || this.maxDrones || 6;
      const hasIndependentSatPool = Boolean(this.infectSquares && this.satelliteConfig);
      const hasIndependentSwarmPool = Boolean(this.infectSquares && this._hasNonSatDroneSpawners);
      if (livingSatCount < satCap || hasIndependentSwarmPool || (hasIndependentSatPool ? livingNonSatCount < cap : livingCount < cap)) {
        const groupCounts = this._droneGroupCounts;
        for (const k in groupCounts) delete groupCounts[k];
        for (let i = 0; i < this.drones.length; i++) {
          const d = this.drones[i];
          if (d.dead) continue;
          const grp = d.droneGroup || (d.isAutoDrone ? 'auto' : 'manual');
          groupCounts[grp] = (groupCounts[grp] || 0) + 1;
        }
        const startIdx = this.nextDroneSpawnerIdx % droneTurrets.length;
        for (let k = 0; k < droneTurrets.length; k++) {
          const turret = droneTurrets[(startIdx + k) % droneTurrets.length];
          const isSat = Boolean(turret.isSatellite || turret.droneOptions?.isSatellite);
          const usesGroupCap = Boolean(hasIndependentSwarmPool && !isSat && turret.maxDronesForType !== null && turret.maxDronesForType !== undefined);
          if (isSat) {
            if (livingSatCount >= satCap) continue;
          } else if (!usesGroupCap && (hasIndependentSatPool ? livingNonSatCount >= cap : livingCount >= cap)) {
            continue;
          }
          if (turret.manualDroneSpawn && !isTurretManualFiring(turret)) continue;
          const grp = turret.droneGroup || (turret.isAutoDrone ? 'auto' : 'manual');
          if (turret.maxDronesForType !== null && turret.maxDronesForType !== undefined) {
            if ((groupCounts[grp] || 0) >= turret.maxDronesForType) continue;
          }
          const state = this.turretStates[turret.index];
          if (state.cooldownTimer <= 0) {
            state.cooldownTimer = turret.fireIntervalSec;
            this.spawnDroneFromTurret(player, turret, state);
            livingCount++;
            if (isSat) livingSatCount++;
            else livingNonSatCount++;
            groupCounts[grp] = (groupCounts[grp] || 0) + 1;
            this.nextDroneSpawnerIdx = (startIdx + k + 1) % droneTurrets.length;
          }
        }
      }
    } else {
      this.wasDroneFiring = false;
    }

    // Underseer / Necromancer / Maleficitor / Prophet spawner (starter drones + optional sequential passive respawn)
    const necroSpawners = this._nonSatSpawnerBarrels;
    if (this.infectSquares && (this.starterDroneCap > 0 || this.passiveDroneRespawn) && necroSpawners.length > 0) {
      let livingCount = this.getLivingNecromancerDroneCount();
      const maxCap = this.maxDrones || 22;
      const spawnCap = this.passiveDroneRespawn ? maxCap : Math.min(this.starterDroneCap || maxCap, maxCap);
      if (livingCount < spawnCap) {
        const sizeScale = (player && player.radius) ? (player.radius / CONFIG.PLAYER.radius) : 1.0;
        const startIdx = this.nextDroneSpawnerIdx % necroSpawners.length;
        for (let k = 0; k < necroSpawners.length; k++) {
          if (livingCount >= spawnCap) break;
          const turret = necroSpawners[(startIdx + k) % necroSpawners.length];
          const state = this.turretStates[turret.index];
          if (state.cooldownTimer <= 0) {
            const baseInterval = turret.fireIntervalSec || 1.25;
            const cooldownDuration = (this.starterDroneCap > 0 && livingCount < this.starterDroneCap)
              ? Math.min(baseInterval, 1.25)
              : baseInterval;
            if (this.sequentialDroneSpawn) {
              for (let sIdx = 0; sIdx < necroSpawners.length; sIdx++) {
                this.turretStates[necroSpawners[sIdx].index].cooldownTimer = cooldownDuration;
              }
            } else {
              state.cooldownTimer = cooldownDuration;
            }
            state.recoilOffset = 8;
            const barrelAngle = player.angle + (turret.angleOffset || 0);
            const perpAngle = barrelAngle + Math.PI / 2;
            const barrelTipLen = (turret.length || 34) * sizeScale;
            const yOff = (turret.yOffset || 0) * sizeScale;
            const spawnX = player.x + Math.cos(barrelAngle) * barrelTipLen + Math.cos(perpAngle) * yOff;
            const spawnY = player.y + Math.sin(barrelAngle) * barrelTipLen + Math.sin(perpAngle) * yOff;
            const ejectSpd = (this.necromancerStats?.speed || 121.6) * 0.9;
            if (this.spawnNecromancerDrone(player, spawnX, spawnY, barrelAngle, ejectSpd, 0.16)) {
              this.summonedDroneThisFrame = true;
              livingCount++;
            }
            this.nextDroneSpawnerIdx = (startIdx + k + 1) % necroSpawners.length;
            if (this.sequentialDroneSpawn) break;
          }
        }
      }
    }

    // Update orbiting satellite ring radius (LMB expands, RMB contracts with RMB dominance; supports opposing groups)
    if (this.satelliteConfig) {
      const satCfg = this.satelliteConfig;
      const satSizeScale = (player && player.radius) ? (player.radius / CONFIG.PLAYER.radius) : 1.0;
      const minR = (satCfg.minOrbitRadius ?? 58) * satSizeScale;
      const maxR = (satCfg.maxOrbitRadius ?? 390) * satSizeScale;
      const defaultR = (satCfg.defaultOrbitRadius ?? 135) * satSizeScale;
      const satTurret = this._droneTurrets.find(t => t.isSatellite) || this._droneTurrets[0] || null;
      const speedRatio = satTurret
        ? Math.max(0.75, Math.min(2.2, (satTurret.shellSpeed || 160) / 160))
        : 1.0;
      const radialSpeedScale = 0.78 + 0.22 * speedRatio;
      const expandRate = (satCfg.expandSpeed ?? 245) * satSizeScale * radialSpeedScale;
      const contractRate = (satCfg.contractSpeed ?? 245) * satSizeScale * radialSpeedScale;
      const baseAngularSpeed = (satCfg.orbitAngularSpeed ?? 2.15) * (0.70 + 0.30 * speedRatio);
      const hasTargetRadius = Boolean(
        controlState && typeof controlState.satelliteTargetRadius === 'number' && Number.isFinite(controlState.satelliteTargetRadius)
      );
      const clampedTarget = hasTargetRadius
        ? Math.max(minR, Math.min(maxR, controlState.satelliteTargetRadius * satSizeScale))
        : 0;
      const expandHeld = Boolean(controlState && controlState.satelliteExpand);
      const contractHeld = Boolean(controlState && controlState.satelliteContract);

      if (this.satelliteGroupStates && this.satelliteGroupStates.length > 0) {
        for (let g = 0; g < this.satelliteGroupStates.length; g++) {
          const gs = this.satelliteGroupStates[g];
          if (!Number.isFinite(gs.orbitRadius)) {
            gs.orbitRadius = defaultR;
          }
          if (hasTargetRadius) {
            const grpTarget = gs.invertRadialControl ? (minR + maxR - clampedTarget) : clampedTarget;
            const delta = grpTarget - gs.orbitRadius;
            const maxStep = (delta >= 0 ? expandRate : contractRate) * dt;
            gs.orbitRadius = Math.abs(delta) <= maxStep ? grpTarget : (gs.orbitRadius + Math.sign(delta) * maxStep);
          } else if (contractHeld) {
            gs.orbitRadius = gs.invertRadialControl
              ? Math.min(maxR, gs.orbitRadius + expandRate * dt)
              : Math.max(minR, gs.orbitRadius - contractRate * dt);
          } else if (expandHeld) {
            gs.orbitRadius = gs.invertRadialControl
              ? Math.max(minR, gs.orbitRadius - contractRate * dt)
              : Math.min(maxR, gs.orbitRadius + expandRate * dt);
          }
          gs.orbitRadius = Math.max(minR, Math.min(maxR, gs.orbitRadius));

          const radiusDamp = Math.pow(defaultR / Math.max(minR, gs.orbitRadius), 0.35);
          const dir = gs.orbitDirection ?? 1;
          gs.angularSpeed = baseAngularSpeed * Math.max(0.55, Math.min(1.45, radiusDamp)) * dir;
          gs.orbitAngle += gs.angularSpeed * dt;
          if (gs.orbitAngle > Math.PI * 2) gs.orbitAngle -= Math.PI * 2;
          else if (gs.orbitAngle < -Math.PI * 2) gs.orbitAngle += Math.PI * 2;
        }
        this.satelliteOrbitRadius = this.satelliteGroupStates[0].orbitRadius;
        this.satelliteOrbitAngle = this.satelliteGroupStates[0].orbitAngle;
        this.satelliteAngularSpeed = this.satelliteGroupStates[0].angularSpeed;
      } else {
        if (!Number.isFinite(this.satelliteOrbitRadius)) {
          this.satelliteOrbitRadius = defaultR;
        }

        if (hasTargetRadius) {
          const delta = clampedTarget - this.satelliteOrbitRadius;
          const maxStep = (delta >= 0 ? expandRate : contractRate) * dt;
          if (Math.abs(delta) <= maxStep) {
            this.satelliteOrbitRadius = clampedTarget;
          } else {
            this.satelliteOrbitRadius += Math.sign(delta) * maxStep;
          }
        } else if (contractHeld) {
          this.satelliteOrbitRadius = Math.max(minR, this.satelliteOrbitRadius - contractRate * dt);
        } else if (expandHeld) {
          this.satelliteOrbitRadius = Math.min(maxR, this.satelliteOrbitRadius + expandRate * dt);
        }
        this.satelliteOrbitRadius = Math.max(minR, Math.min(maxR, this.satelliteOrbitRadius));

        const radiusDamp = Math.pow(defaultR / Math.max(minR, this.satelliteOrbitRadius), 0.35);
        this.satelliteAngularSpeed = baseAngularSpeed * Math.max(0.55, Math.min(1.45, radiusDamp));
        this.satelliteOrbitAngle += this.satelliteAngularSpeed * dt;
        if (this.satelliteOrbitAngle > Math.PI * 2) {
          this.satelliteOrbitAngle -= Math.PI * 2;
        }
      }
    }

    // Update active drones (behavior, idle targeting, compaction)
    const livingDrones = this._livingDrones;
    livingDrones.length = 0;
    let hasArmedAutoDrones = false;
    let autoDroneCount = 0;
    let manualDroneCount = 0;
    let livingSatelliteCount = 0;
    let livingNecroCount = 0;
    for (let i = 0; i < this.drones.length; i++) {
      const d = this.drones[i];
      if (!d.dead) {
        livingDrones.push(d);
        if (d.isSatellite) livingSatelliteCount++;
        else {
          if (d.isAutoDrone) autoDroneCount++;
          else manualDroneCount++;
          if (d.isNecromancerDrone || !this._hasNonSatDroneSpawners) livingNecroCount++;
        }
        if (!hasArmedAutoDrones && d.turrets) {
          for (let ti = 0; ti < d.turrets.length; ti++) {
            if (d.turrets[ti].isAutoTurret) {
              hasArmedAutoDrones = true;
              break;
            }
          }
        }
      }
    }
    this.activeDroneCount = livingDrones.length;
    this.activeSatelliteCount = livingSatelliteCount;
    this.activeNonSatelliteDroneCount = livingDrones.length - livingSatelliteCount;
    this.activeNecroDroneCount = livingNecroCount;

    const isIdleMode = !controlState || controlState.mode === 'IDLE';
    const manualGuardRange = this.isFactoryClass ? 740 : 500;
    const autoGuardRange = 820;
    const manualLeashSq = this.isFactoryClass ? 880 * 880 : 640 * 640;
    const autoLeashSq = 920 * 920;

    let droneControlState = controlState;
    if (controlState && controlState.mode === 'ATTRACT' && livingDrones.length > 0) {
      let attractAttacking = Boolean(
        controlState.attackTarget &&
        !controlState.attackTarget.dead &&
        !controlState.attackTarget.destroyed
      );
      if (!attractAttacking) {
        const tx = controlState.targetX;
        const ty = controlState.targetY;
        for (let j = 0; j < enemies.length; j++) {
          const e = enemies[j];
          if (!e || e.dead || e.isDying || e.destroyed) continue;
          if (e.cloakAlpha !== undefined && e.cloakAlpha < 0.28) continue;
          const hitR = (e.radius || 25) + 24;
          const dx = tx - e.x;
          const dy = ty - e.y;
          if (dx * dx + dy * dy <= hitR * hitR) {
            attractAttacking = true;
            break;
          }
        }
        if (!attractAttacking) {
          for (let j = 0; j < shapes.length; j++) {
            const s = shapes[j];
            if (!s || s.dead || s.destroyed || s.isPassable || s.config?.isPassable || s.config?.ignoreAutoTarget) continue;
            const hitR = (s.radius || 20) + 24;
            const dx = tx - s.x;
            const dy = ty - s.y;
            if (dx * dx + dy * dy <= hitR * hitR) {
              attractAttacking = true;
              break;
            }
          }
        }
      }
      if (attractAttacking && !controlState.isAttackingTarget) {
        droneControlState = { ...controlState, isAttackingTarget: true };
      }
    }

    let droneAutoContext = null;
    const prioritizeSquares = (this.infectSquares && this.activeNonSatelliteDroneCount < (this.maxDrones || 22))
      ? (this.infectShapeType || 'square')
      : false;
    if (hasArmedAutoDrones) {
      droneAutoContext = this._droneAutoCtxScratch;
      droneAutoContext.enemies = enemies;
      droneAutoContext.shapes = shapes;
      droneAutoContext.friendlyUnits = controlState?.friendlyUnits || null;
      droneAutoContext.ownerUnit = player || null;
      droneAutoContext.isAutoOverride = isAutoOverride;
      droneAutoContext.prioritizeShapeType = prioritizeSquares;
    }

    let livingIdx = 0;
    let livingSatIdx = 0;
    let dWrite = 0;
    const shapePenDrain = CONFIG.WEAPONS.shapePenetrationDrain || 3.0;
    const satGroups = this.satelliteGroupStates;
    const satGroupTotals = satGroups ? new Array(satGroups.length).fill(0) : null;
    const satGroupSeen = satGroups ? new Array(satGroups.length).fill(0) : null;
    if (satGroups && livingSatelliteCount > 0) {
      for (let i = 0; i < livingDrones.length; i++) {
        const d = livingDrones[i];
        if (!d.isSatellite) continue;
        const gIdx = (d.satelliteGroupIndex >= 0 && d.satelliteGroupIndex < satGroups.length) ? d.satelliteGroupIndex : 0;
        satGroupTotals[gIdx]++;
      }
    }
    const satGroupControlStates = (satGroups && livingSatelliteCount > 0)
      ? satGroups.map(gs => ({
          satelliteOrbitRadius: gs.orbitRadius,
          satelliteOrbitAngle: gs.orbitAngle + (gs.angleOffset || 0),
          satelliteAngularSpeed: gs.angularSpeed
        }))
      : null;
    const satControlState = (!satGroups && livingSatelliteCount > 0)
      ? {
          satelliteOrbitRadius: this.satelliteOrbitRadius,
          satelliteOrbitAngle: this.satelliteOrbitAngle,
          satelliteAngularSpeed: this.satelliteAngularSpeed
        }
      : null;
    for (let i = 0; i < this.drones.length; i++) {
      const d = this.drones[i];
      if (!d.dead) {
        if (d.isSatellite) {
          if (satGroupControlStates) {
            const gIdx = (d.satelliteGroupIndex >= 0 && d.satelliteGroupIndex < satGroups.length) ? d.satelliteGroupIndex : 0;
            const slotIdx = satGroupSeen[gIdx]++;
            const slotTotal = Math.max(1, satGroupTotals[gIdx]);
            d.updateBehavior(dt, player, satGroupControlStates[gIdx], null, slotIdx, slotTotal, livingDrones, this.idleOrbitTime, this.projectiles, null);
          } else {
            d.updateBehavior(dt, player, satControlState, null, livingSatIdx, livingSatelliteCount, livingDrones, this.idleOrbitTime, this.projectiles, null);
            livingSatIdx++;
          }
          if (!d.destroyed) {
            this.drones[dWrite++] = d;
          }
          continue;
        }
        if ((d.isMinion || (d.turrets && d.turrets.length > 0)) && this.minionBulletStats) {
          d.minionBulletStats = this.minionBulletStats;
        }
        let targetEntity = null;
        const shouldAcquireAutoTarget = d.isAutoDrone ? !isAutoOverride : (isIdleMode && !isAutoOverride && !d.holdPositionWhenIdle);
        if (shouldAcquireAutoTarget) {
          const pDx = d.x - player.x;
          const pDy = d.y - player.y;
          const customLeashSq = d.leashRange !== null ? (d.leashRange * d.leashRange) : null;
          const leashSq = customLeashSq ?? (d.isAutoDrone ? autoLeashSq : manualLeashSq);
          const guardRange = d.guardRange !== null ? d.guardRange : (d.isAutoDrone ? autoGuardRange : manualGuardRange);
          const guardRangeSq = guardRange * guardRange;
          if (pDx * pDx + pDy * pDy <= leashSq) {
            if (
              this.isFactoryClass &&
              player.lastAttacker &&
              !player.lastAttacker.dead &&
              !player.lastAttacker.destroyed &&
              (player.lastAttacker.cloakAlpha === undefined || player.lastAttacker.cloakAlpha >= 0.25) &&
              (player.lastAttackerTimer || 0) > 0
            ) {
              const apDx = player.lastAttacker.x - player.x;
              const apDy = player.lastAttacker.y - player.y;
              if (apDx * apDx + apDy * apDy <= 920 * 920) {
                targetEntity = player.lastAttacker;
              }
            }
            let bestScore = Infinity;
            if (!targetEntity) {
              const eList = (enemies._spatialGrid && enemies._spatialGridLen === enemies.length)
                ? enemies._spatialGrid.query(player.x, player.y, guardRange, _wepEnemyQueryScratch, 40)
                : enemies;
              for (let j = 0; j < eList.length; j++) {
                const e = eList[j];
                if (e.dead || e.isDying || e.destroyed) continue;
                if (e.cloakAlpha !== undefined && e.cloakAlpha < 0.28) continue;
                const epDx = e.x - player.x;
                const epDy = e.y - player.y;
                if (epDx * epDx + epDy * epDy > guardRangeSq) continue;
                const dx = e.x - d.x;
                const dy = e.y - d.y;
                const ddSq = dx * dx + dy * dy;
                if (ddSq < bestScore) {
                  bestScore = ddSq;
                  targetEntity = e;
                }
              }
            }
            if (!targetEntity) {
              const groupCount = Math.max(1, d.isAutoDrone ? autoDroneCount : manualDroneCount);
              const dPenFactor = Math.min(5.5, Math.max(1.2, ((d.maxPenetration || d.penetration || 3) / shapePenDrain) * 0.65));
              const baseGroupDps = (groupCount * (d.damage || 7) * dPenFactor) / 0.85;
              const minionHasGun = Boolean((d.isMinion || (d.turrets && d.turrets.length > 0)) && d.minionBulletStats);
              const mB = minionHasGun ? d.minionBulletStats : null;
              const mPenHits = mB ? Math.max(1, Math.ceil((mB.penetration || 2) / shapePenDrain)) : 0;
              const mPxPerFrame = mB ? Math.max(2.5, (mB.speed || 128) / 60) : 2.5;
              const mRadius2 = mB ? ((mB.radius || 5) * 2) : 10;
              const mRateFactor = mB ? ((mB.damage || 3) / Math.max(0.25, mB.fireIntervalSec || 1.3)) : 0;
              let bestShapeScore = -Infinity;
              const sList = (shapes._spatialGrid && shapes._spatialGridLen === shapes.length)
                ? shapes._spatialGrid.query(player.x, player.y, guardRange, _wepShapeQueryScratch, 40)
                : shapes;
              for (let j = 0; j < sList.length; j++) {
                const s = sList[j];
                if (s.dead || s.destroyed || s.isSolidWall || s.config?.ignoreAutoTarget) continue;
                const spDx = s.x - player.x;
                const spDy = s.y - player.y;
                if (spDx * spDx + spDy * spDy > guardRangeSq) continue;
                let groupDps = baseGroupDps;
                if (mB) {
                  const mOverlap = Math.max(1, Math.floor(((s.radius || 30) * 2 + mRadius2) / mPxPerFrame));
                  groupDps += groupCount * mRateFactor * Math.min(mPenHits, mOverlap);
                }
                const dd = Math.hypot(s.x - d.x, s.y - d.y);
                const shapeScore = scoreWeaponShapeTarget(s, dd, groupDps, prioritizeSquares);
                if (shapeScore > bestShapeScore) {
                  bestShapeScore = shapeScore;
                  targetEntity = s;
                }
              }
            }
          }
        }
        d.updateBehavior(dt, player, droneControlState, targetEntity, livingIdx, livingDrones.length, livingDrones, this.idleOrbitTime, this.projectiles, droneAutoContext);
        livingIdx++;
      } else {
        d.updateBehavior(dt, player, droneControlState, null, 0, livingDrones.length, livingDrones, this.idleOrbitTime, this.projectiles, null);
      }
      if (!d.destroyed) {
        this.drones[dWrite++] = d;
      }
    }
    this.drones.length = dWrite;

    // Trigger remote detonation for active missiles & custom burst projectiles/drones (right-click)
    if (controlState && controlState.detonatePressed) {
      const preDetonateCount = this.projectiles.length;
      for (let i = 0; i < preDetonateCount; i++) {
        const p = this.projectiles[i];
        if (!p.dead && !p.hasDetonated && p.detonateConfig && p.detonateConfig.onRightClick) {
          p.detonate(this.projectiles);
        }
      }
      for (let i = 0; i < this.drones.length; i++) {
        const d = this.drones[i];
        if (!d.dead && !d.hasDetonated && d.customBurst && d.customBurst.onRightClick) {
          d.detonateBurst(this.projectiles);
        }
      }
    }

    // Update active projectiles (in-place compaction for O(N) performance)
    const initialProjCount = this.projectiles.length;
    const projAutoCtx = this._projAutoCtxScratch;
    projAutoCtx.enemies = enemies;
    projAutoCtx.shapes = shapes;
    projAutoCtx.friendlyUnits = controlState?.friendlyUnits || null;
    projAutoCtx.ownerUnit = player || null;
    const setTraps = this._setTraps;
    setTraps.length = 0;
    let pWrite = 0;
    for (let i = 0; i < initialProjCount; i++) {
      const p = this.projectiles[i];
      const needsAutoCtx = Boolean(p.autoTurret || p.isHoming || p.isChainBounce || (p.customSubTurrets && p.customSubTurrets.length > 0));
      p.update(dt, this.projectiles, needsAutoCtx ? projAutoCtx : null);
      if (!p.destroyed) {
        this.projectiles[pWrite++] = p;
        if (p.isSetTrap && !p.dead) {
          setTraps.push(p);
        }
      }
    }
    for (let i = initialProjCount; i < this.projectiles.length; i++) {
      const p = this.projectiles[i];
      if (!p.destroyed) {
        this.projectiles[pWrite++] = p;
        if (p.isSetTrap && !p.dead) {
          setTraps.push(p);
        }
      }
    }
    this.projectiles.length = pWrite;

    // Merge colliding Assemblents up to maxMergeLevel before bundle-cling repulsion
    if (setTraps.length > 1) {
      let mergedAny = false;
      for (let i = 0; i < setTraps.length; i++) {
        const a = setTraps[i];
        if (!a || a.dead || a.destroyed || !a.canMergeTraps) continue;
        for (let j = i + 1; j < setTraps.length; j++) {
          const b = setTraps[j];
          if (!b || b.dead || b.destroyed || !b.canMergeTraps) continue;
          if ((a.setTrapGroup || '__defaultSetTrap') !== (b.setTrapGroup || '__defaultSetTrap')) continue;
          if (a.mergeLevel + b.mergeLevel > a.maxMergeLevel) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const touchDist = (a.radius + b.radius) * 0.94;
          if (Math.abs(dx) >= touchDist || Math.abs(dy) >= touchDist) continue;
          if (dx * dx + dy * dy < touchDist * touchDist) {
            let survivor = a;
            let absorbed = b;
            if (b.mergeLevel > a.mergeLevel || (b.mergeLevel === a.mergeLevel && b.anchorSettled && !a.anchorSettled)) {
              survivor = b;
              absorbed = a;
            }
            if (survivor.absorbTrap(absorbed)) {
              mergedAny = true;
              if (survivor === b) break;
            }
          }
        }
      }
      if (mergedAny) {
        let compactIdx = 0;
        for (let i = 0; i < this.projectiles.length; i++) {
          const p = this.projectiles[i];
          if (p && !p.destroyed) {
            this.projectiles[compactIdx++] = p;
          }
        }
        this.projectiles.length = compactIdx;
      }

      if (this._bundledFlagsScratch.length < setTraps.length) {
        this._bundledFlagsScratch = new Uint8Array(Math.max(setTraps.length, this._bundledFlagsScratch.length * 2));
      }
      const bundledFlags = this._bundledFlagsScratch;
      bundledFlags.fill(0, 0, setTraps.length);
      for (let i = 0; i < setTraps.length; i++) {
        const a = setTraps[i];
        if (!a || a.dead || a.destroyed || !a.anchorSettled) continue;
        for (let j = i + 1; j < setTraps.length; j++) {
          const b = setTraps[j];
          if (!b || b.dead || b.destroyed || !b.anchorSettled) continue;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const minDist = (a.radius + b.radius) * 0.92;
          if (Math.abs(dx) >= minDist || Math.abs(dy) >= minDist) continue;
          const dSq = dx * dx + dy * dy;
          if (dSq < minDist * minDist) {
            bundledFlags[i] = 1;
            bundledFlags[j] = 1;
            if (!a.anchorActive && !b.anchorActive) {
              const dist = Math.sqrt(dSq);
              let nx, ny;
              if (dist > 0.01) {
                nx = dx / dist;
                ny = dy / dist;
              } else {
                const randA = (i * 2.39996 + j * 1.1) % (Math.PI * 2);
                nx = Math.cos(randA);
                ny = Math.sin(randA);
              }
              const overlap = minDist - dist;
              const push = (260 + overlap * 18) * dt;
              a.vx -= nx * push;
              a.vy -= ny * push;
              b.vx += nx * push;
              b.vy += ny * push;
            }
          }
        }
      }
      for (let i = 0; i < setTraps.length; i++) {
        if (bundledFlags[i]) {
          const st = setTraps[i];
          if (st && !st.dead && !st.destroyed && st.anchorActive) {
            st.clingTimer -= dt;
            if (st.clingTimer <= 0) {
              st.clingTimer = 0;
              st.anchorActive = false;
            }
          }
        }
      }
    }

    return totalRecoilImpulse;
  }

  spawnDroneFromTurret(player, turret, turretState) {
    const angle = player.angle;
    const sizeScale = (player && player.radius) ? (player.radius / CONFIG.PLAYER.radius) : 1.0;

    if (turret.playsRecoil) {
      const kick = turret.barrelRecoilAmount ?? 8;
      turretState.recoilOffset = kick;
      if (!turret.isAutoTurret) {
        this.turrets.forEach((other, idx) => {
          if (
            !other.shootsBullet &&
            !other.isAutoTurret &&
            other.playsRecoil &&
            Math.abs((other.angleOffset || 0) - (turret.angleOffset || 0)) < 0.01 &&
            Math.abs((other.yOffset || 0) - (turret.yOffset || 0)) < 0.01
          ) {
            this.turretStates[idx].recoilOffset = other.barrelRecoilAmount ?? kick;
          }
        });
      }
    }

    const chassis = CONFIG.CHASSIS[this.chassisKey] || {};
    const isSatTurret = Boolean(turret.isSatellite || turret.droneOptions?.isSatellite || chassis.satelliteConfig);
    let barrelAngle = (turret.isAutoTurret && turretState && Number.isFinite(turretState.worldAngle))
      ? turretState.worldAngle
      : (angle + turret.angleOffset);
    let spawnX;
    let spawnY;
    let satelliteGroupIndex = 0;
    let ejectAngle = barrelAngle;
    if (isSatTurret) {
      if (this.satelliteGroupStates && this.satelliteGroupStates.length > 0) {
        const grpCounts = new Array(this.satelliteGroupStates.length).fill(0);
        for (let i = 0; i < this.drones.length; i++) {
          const d = this.drones[i];
          if (!d.dead && d.isSatellite) {
            const gIdx = (d.satelliteGroupIndex >= 0 && d.satelliteGroupIndex < grpCounts.length) ? d.satelliteGroupIndex : 0;
            grpCounts[gIdx]++;
          }
        }
        let bestFill = Infinity;
        for (let g = 0; g < this.satelliteGroupStates.length; g++) {
          const capG = Math.max(1, this.satelliteGroupStates[g].maxSatellites || 1);
          const ratio = grpCounts[g] / capG;
          if (grpCounts[g] < capG && ratio < bestFill) {
            bestFill = ratio;
            satelliteGroupIndex = g;
          }
        }
        const gs = this.satelliteGroupStates[satelliteGroupIndex] || this.satelliteGroupStates[0];
        const capG = Math.max(1, gs.maxSatellites || 1);
        barrelAngle = gs.orbitAngle + (gs.angleOffset || 0) + (grpCounts[satelliteGroupIndex] / capG) * Math.PI * 2;
      } else {
        const livingSatCount = this.getLivingSatelliteCount();
        const satCap = Math.max(1, chassis.satelliteConfig?.maxSatellites || this.maxSatellites || this.maxDrones || 6);
        barrelAngle = this.satelliteOrbitAngle + (livingSatCount / satCap) * Math.PI * 2;
      }
      ejectAngle = barrelAngle;
      spawnX = player.x;
      spawnY = player.y;
    } else {
      const perpAngle = barrelAngle + Math.PI / 2;
      const barrelTipLen = ((turret.xOffset || 0) + turret.length) * sizeScale;
      const mouthWidth = (turret.frontWidth ?? turret.width ?? 20) * sizeScale;
      const lateralSpread = turret.spawnLateralSpread ?? (mouthWidth * 0.32);
      const lateralOffset = lateralSpread > 0 ? (Math.random() * 2 - 1) * lateralSpread : 0;
      const effectiveYOff = (turret.yOffset || 0) * sizeScale + lateralOffset;
      const angleSpread = turret.spawnSpread ?? 0.22;
      ejectAngle = barrelAngle + (angleSpread > 0 ? (Math.random() - 0.5) * angleSpread : 0);
      spawnX = player.x + Math.cos(barrelAngle) * barrelTipLen + Math.cos(perpAngle) * effectiveYOff;
      spawnY = player.y + Math.sin(barrelAngle) * barrelTipLen + Math.sin(perpAngle) * effectiveYOff;
    }

    const droneOpts = extractDroneOptions(chassis, turret, {
      sides: (this.isFactoryClass || isSatTurret) ? 0 : 3,
      shape: (this.isFactoryClass || isSatTurret) ? 'circle' : 'polygon',
      angleOffset: 0
    });

    const fill = player.fillColor || '#00b2e1';
    const stroke = player.strokeColor || '#0083a8';
    const droneRadius = (droneOpts.radius !== undefined && droneOpts.radius !== null)
      ? (droneOpts.radius * (sizeScale / (chassis.radiusMultiplier || 1.0)) * (droneOpts.sizeMultiplier ?? 1.0))
      : (turret.shellRadius * sizeScale * (droneOpts.sizeMultiplier ?? 1.0));
    const droneHardCap = (CONFIG.WEAPONS && CONFIG.WEAPONS.playerDroneHardCap !== undefined)
      ? CONFIG.WEAPONS.playerDroneHardCap
      : 520;
    const maxSpeed = Math.min(droneHardCap, turret.shellSpeed * (droneOpts.speedMultiplier ?? 1.0));
    const ejectSpeed = maxSpeed * (droneOpts.ejectSpeedMultiplier ?? (isSatTurret ? 1.15 : 0.9));
    const vx = Math.cos(ejectAngle) * ejectSpeed;
    const vy = Math.sin(ejectAngle) * ejectSpeed;

    const resolvedDroneLife = (droneOpts.droneStyle === 'swarm')
      ? (turret.lifetime || droneOpts.lifetime || 4.2)
      : (droneOpts.customProjectile?.burst?.onExpire
          ? (turret.lifetime || 4.5)
          : (droneOpts.droneStyle === 'standard' ? null : (droneOpts.lifetime ?? turret.lifetime)));

    this.drones.push(
      new Drone(
        spawnX,
        spawnY,
        vx,
        vy,
        droneRadius,
        turret.damage,
        turret.penetration,
        maxSpeed,
        fill,
        stroke,
        {
          ...droneOpts,
          owner: player,
          lifetime: resolvedDroneLife,
          isAutoDrone: turret.isAutoDrone,
          isSatellite: isSatTurret,
          satelliteGroupIndex,
          isNecromancerDrone: Boolean(droneOpts.isNecromancerDrone || turret.droneOptions?.isNecromancerDrone),
          droneGroup: turret.droneGroup,
          isMinion: droneOpts.isMinion !== undefined ? Boolean(droneOpts.isMinion) : this.isFactoryClass,
          turretIndex: turret.index,
          aimAngle: barrelAngle,
          minionBulletStats: this.minionBulletStats
        }
      )
    );
    this.summonedDroneThisFrame = true;
  }

  getLivingDroneCount() {
    let count = 0;
    for (let i = 0; i < this.drones.length; i++) {
      if (!this.drones[i].dead) count++;
    }
    return count;
  }

  getLivingSatelliteCount() {
    let count = 0;
    for (let i = 0; i < this.drones.length; i++) {
      if (!this.drones[i].dead && this.drones[i].isSatellite) count++;
    }
    return count;
  }

  getLivingNecromancerDroneCount() {
    let count = 0;
    for (let i = 0; i < this.drones.length; i++) {
      const d = this.drones[i];
      if (!d.dead && !d.isSatellite && (d.isNecromancerDrone || !this._hasNonSatDroneSpawners)) count++;
    }
    return count;
  }

  spawnNecromancerDrone(player, x, y, initialAngle = null, speedOverride = null, ejectTimer = 0, radiusOverride = null) {
    if (!this.infectSquares) return false;
    const cap = this.maxDrones || 22;
    if (this.getLivingNecromancerDroneCount() >= cap) return false;

    const chassis = CONFIG.CHASSIS[this.chassisKey] || CONFIG.CHASSIS.necromancer || {};
    const droneOpts = extractDroneOptions(chassis, null, {
      sides: 4,
      shape: 'polygon',
      angleOffset: Math.PI / 4
    });

    const sizeScale = (player && player.radius) ? (player.radius / CONFIG.PLAYER.radius) : 1.0;
    const nStats = this.necromancerStats || { damage: 11.76, penetration: 2.9, speed: 121.6, radius: 15 };
    const fill = player.fillColor || '#00b2e1';
    const stroke = player.strokeColor || '#0083a8';
    const droneRadius = (radiusOverride !== null && radiusOverride !== undefined)
      ? radiusOverride
      : (nStats.radius || 15) * (sizeScale / (chassis.radiusMultiplier || 1.25)) * (droneOpts.sizeMultiplier ?? 1.0);
    const dirAngle = (initialAngle !== null && initialAngle !== undefined)
      ? initialAngle
      : Math.atan2(y - player.y, x - player.x);
    const launchSpd = (speedOverride !== null && speedOverride !== undefined) ? speedOverride : 20;
    const vx = Math.cos(dirAngle) * launchSpd;
    const vy = Math.sin(dirAngle) * launchSpd;

    this.drones.push(
      new Drone(
        x,
        y,
        vx,
        vy,
        droneRadius,
        nStats.damage,
        nStats.penetration,
        Math.min((CONFIG.WEAPONS && CONFIG.WEAPONS.playerDroneHardCap !== undefined) ? CONFIG.WEAPONS.playerDroneHardCap : 520, nStats.speed * (droneOpts.speedMultiplier ?? 1.0)),
        fill,
        stroke,
        {
          ...droneOpts,
          isNecromancerDrone: true,
          minionBulletStats: this.minionBulletStats,
          spawnEjectTimer: ejectTimer
        }
      )
    );
    this.activeDroneCount = this.getLivingDroneCount();
    return true;
  }

  executeTurretShot(player, turret, turretState, chargeRatio = null) {
    const angle = player.angle;
    const sizeScale = (player && player.radius) ? (player.radius / CONFIG.PLAYER.radius) : 1.0;

    let dmgScale = 1.0;
    let penScale = 1.0;
    let spdScale = 1.0;
    let radScale = 1.0;
    let recoilScale = 1.0;
    let resolvedChargeRatio = null;
    if (turret.chargeWeapon && chargeRatio !== null && chargeRatio !== undefined) {
      const c = Math.max(0, Math.min(1, chargeRatio));
      resolvedChargeRatio = c;
      const cs = turret.chargeScale || {};
      const lerp = (lo, hi) => lo + (hi - lo) * c;
      dmgScale = lerp(cs.minDamageMult ?? 0.35, cs.maxDamageMult ?? 2.4);
      penScale = lerp(cs.minPenMult ?? 0.35, cs.maxPenMult ?? 2.2);
      spdScale = lerp(cs.minSpeedMult ?? 0.45, cs.maxSpeedMult ?? 1.55);
      radScale = lerp(cs.minSizeMult ?? 0.70, cs.maxSizeMult ?? 1.45);
      recoilScale = lerp(cs.minRecoilMult ?? 0.35, cs.maxRecoilMult ?? 1.40);
    }

    const hasRotaryDrumPeer = !turret.isAutoTurret && turret.rotaryIndex !== undefined;
    if (turret.playsRecoil || hasRotaryDrumPeer) {
      const kick = (turret.barrelRecoilAmount ?? 10) * recoilScale;
      if (turret.playsRecoil) {
        turretState.recoilOffset = kick;
      }
      if (!turret.isAutoTurret) {
        this.turrets.forEach((other, idx) => {
          if (
            !other.shootsBullet &&
            !other.isAutoTurret &&
            other.playsRecoil &&
            Math.abs((other.angleOffset || 0) - (turret.angleOffset || 0)) < 0.01 &&
            Math.abs((other.yOffset || 0) - (turret.yOffset || 0)) < 0.01 &&
            (other.rotaryDrum || (turret.playsRecoil && other.rotaryIndex === turret.rotaryIndex))
          ) {
            this.turretStates[idx].recoilOffset = (other.barrelRecoilAmount ?? kick);
          }
        });
      } else if (turret.autoGroup && turret.playsRecoil) {
        this.turrets.forEach((other, idx) => {
          if (!other.shootsBullet && other.playsRecoil && other.autoGroup === turret.autoGroup) {
            this.turretStates[idx].recoilOffset = (other.barrelRecoilAmount ?? kick);
          }
        });
      }
    }

    let impulse = { x: 0, y: 0 };

    const baseMountAngle = (turret.mountOnHull && Number.isFinite(player.hullAngle))
      ? player.hullAngle
      : angle;
    const mountAngle = baseMountAngle + turret.angleOffset;
    const fireAngle = (turret.isAutoTurret && turretState && turretState.worldAngle !== null && turretState.worldAngle !== undefined)
      ? turretState.worldAngle
      : mountAngle;

    if (turret.recoil > 0) {
      const recoilMultiplier = CONFIG.WEAPONS.recoilForceMultiplier || 1.35;
      const recoilAngle = fireAngle + Math.PI;
      impulse.x = Math.cos(recoilAngle) * turret.recoil * recoilScale * recoilMultiplier;
      impulse.y = Math.sin(recoilAngle) * turret.recoil * recoilScale * recoilMultiplier;
    }

    if (turret.shootsBullet) {
      const bulletFill = player.fillColor || '#00b2e1';
      const bulletStroke = player.strokeColor || '#0083a8';
      const bulletRadius = turret.shellRadius * sizeScale * radScale;
      const bulletLifetime = turret.lifetime || CONFIG.WEAPONS.defaultLifetime || 3.0;
      const bulletDamage = turret.damage * dmgScale;
      const bulletPenetration = turret.penetration * penScale;
      const bulletSpeed = turret.shellSpeed * spdScale;

      let spawnX;
      let spawnY;
      if (turret.isAutoTurret) {
        const mountXOff = (turret.xOffset || 0) * sizeScale;
        const mountYOff = (turret.yOffset || 0) * sizeScale;
        const mx = player.x + Math.cos(mountAngle) * mountXOff - Math.sin(mountAngle) * mountYOff;
        const my = player.y + Math.sin(mountAngle) * mountXOff + Math.cos(mountAngle) * mountYOff;
        const baseOff = (turret.barrelXOffset || 0) * sizeScale;
        const tipLen = baseOff + (turret.length || 0) * sizeScale;
        const frontLen = Math.max(baseOff, tipLen - bulletRadius);
        const perpAngle = fireAngle + Math.PI / 2;
        const rawBarrelYOff = (this.rotaryCfg && typeof turret.rotaryIndex === 'number')
          ? resolveRotaryBarrelState(this.rotaryCfg, turret.rotaryIndex, this.rotaryPhase).yOffset
          : (turret.barrelYOffset || 0);
        const barrelYOff = rawBarrelYOff * sizeScale;
        spawnX = mx + Math.cos(fireAngle) * frontLen + Math.cos(perpAngle) * barrelYOff;
        spawnY = my + Math.sin(fireAngle) * frontLen + Math.sin(perpAngle) * barrelYOff;
      } else {
        const perpAngle = fireAngle + Math.PI / 2;
        const rawYOff = (this.rotaryCfg && typeof turret.rotaryIndex === 'number')
          ? resolveRotaryBarrelState(this.rotaryCfg, turret.rotaryIndex, this.rotaryPhase).yOffset
          : turret.yOffset;
        const pivotXOff = CONFIG.CHASSIS?.[this.chassisKey]?.realTankPhysics?.gunPivotXOffset || 0;
        if (pivotXOff !== 0 && Number.isFinite(player.hullAngle)) {
          const pivotX = player.x + Math.cos(player.hullAngle) * (pivotXOff * sizeScale);
          const pivotY = player.y + Math.sin(player.hullAngle) * (pivotXOff * sizeScale);
          const tipFromPivot = ((turret.drawAboveTank ? ((turret.xOffset || 0) - pivotXOff) : 0) + (turret.length || 0)) * sizeScale;
          const frontFromPivot = Math.max(0, tipFromPivot - bulletRadius);
          spawnX = pivotX + Math.cos(fireAngle) * frontFromPivot + Math.cos(perpAngle) * (rawYOff * sizeScale);
          spawnY = pivotY + Math.sin(fireAngle) * frontFromPivot + Math.sin(perpAngle) * (rawYOff * sizeScale);
        } else {
          let originX = player.x;
          let originY = player.y;
          if (turret.pivotX || turret.pivotY) {
            const px = (turret.pivotX || 0) * sizeScale;
            const py = (turret.pivotY || 0) * sizeScale;
            const cosB = Math.cos(baseMountAngle);
            const sinB = Math.sin(baseMountAngle);
            originX = player.x + px * cosB - py * sinB;
            originY = player.y + px * sinB + py * cosB;
          }
          const tipLen = ((turret.xOffset || 0) + (turret.length || 0)) * sizeScale;
          const frontLen = Math.max(0, tipLen - bulletRadius);
          spawnX = originX + Math.cos(fireAngle) * frontLen + Math.cos(perpAngle) * (rawYOff * sizeScale);
          spawnY = originY + Math.sin(fireAngle) * frontLen + Math.sin(perpAngle) * (rawYOff * sizeScale);
        }
      }

      if (turretState) {
        turretState.shotSeq = (turretState.shotSeq || 0) + 1;
        turretState.lastShotX = spawnX;
        turretState.lastShotY = spawnY;
        turretState.lastShotAngle = fireAngle;
      }

      const buildBaseProjOpts = (shotAngle) => {
        const baseProjOpts = turret.bulletOptions ? { ...turret.bulletOptions } : {};
        if (player) {
          baseProjOpts.owner = player;
        }
        if (turret.knockbackMult !== undefined && turret.knockbackMult !== 1.0) {
          baseProjOpts.knockbackMult = turret.knockbackMult;
        }
        if (turret.chainBounce && turret.chainBounce.enabled !== false) {
          const cb = turret.chainBounce;
          const c = resolvedChargeRatio !== null ? resolvedChargeRatio : 1.0;
          const unlimited = Boolean(cb.unlimitedBounces);
          const minB = cb.minBounces ?? 2;
          const maxB = cb.maxBounces ?? 8;
          const minR = cb.minRange ?? 360;
          const maxR = cb.maxRange ?? 540;
          baseProjOpts.chainBounce = {
            enabled: true,
            unlimitedBounces: unlimited,
            maxBounces: unlimited ? Infinity : Math.max(1, Math.round(minB + (maxB - minB) * c)),
            bounceRange: (minR + (maxR - minR) * c) * sizeScale,
            speedBoost: cb.speedBoost ?? 1.16,
            minBounceSpeed: (cb.minBounceSpeed ?? 620) * (0.75 + 0.45 * c),
            maxSpeedMult: cb.maxSpeedMult ?? 1.9,
            damageRetain: cb.damageRetain ?? 0.94,
            minDamageRatio: cb.minDamageRatio ?? 0.45,
            penDrainMult: cb.penDrainMult ?? 0.22
          };
        }
        if (turret.isTrap) {
          baseProjOpts.isTrap = true;
          baseProjOpts.drag = turret.trapDrag ?? baseProjOpts.drag ?? CONFIG.WEAPONS.trapDrag;
          baseProjOpts.trapAngle = shotAngle + (baseProjOpts.angleOffset || 0);
        }
        if (turret.isBoomerang) {
          baseProjOpts.isBoomerang = true;
          baseProjOpts.boomerangOriginX = player.x;
          baseProjOpts.boomerangOriginY = player.y;
          const maxReach = (turret.boomerangMaxReach ?? turret.boomerangMaxRange ?? 780) * sizeScale;
          const minReach = 90 * sizeScale;
          const rawDist = (this.targetX !== undefined && this.targetY !== undefined)
            ? Math.hypot(this.targetX - player.x, this.targetY - player.y)
            : (maxReach * 0.55);
          const targetDist = Math.max(minReach, Math.min(maxReach, rawDist * 1.12));
          baseProjOpts.boomerangTargetDist = targetDist;
          const reachRatio = Math.max(0, Math.min(1, (targetDist - minReach) / Math.max(1, maxReach - minReach)));
          const minH = turret.boomerangMinHoverSec ?? 0.16;
          const maxH = turret.boomerangMaxHoverSec ?? 0.95;
          baseProjOpts.boomerangHoverDuration = minH + (1 - reachRatio) * (maxH - minH);
        }
        if (turret.isHealing) {
          baseProjOpts.isHealing = true;
        }
        if (turret.drawAboveTank || (turret.layer ?? 0) > 0) {
          baseProjOpts.drawAboveTank = true;
        }
        if (turret.isSetTrap) {
          baseProjOpts.isSetTrap = true;
          baseProjOpts.setTrapClingDuration = turret.setTrapClingDuration ?? 2.4;
          if (turret.setTrapTurnRate) {
            baseProjOpts.setTrapTurnRate = turret.setTrapTurnRate;
          }
          const maxRange = (turret.setTrapMaxRange ?? 760) * sizeScale;
          const hasAutoAnchor = turretState && turretState.autoAnchorX !== null && turretState.autoAnchorX !== undefined;
          const anchorSrcX = hasAutoAnchor ? turretState.autoAnchorX : ((this.controlMode !== 'REPEL') ? this.targetX : undefined);
          const anchorSrcY = hasAutoAnchor ? turretState.autoAnchorY : ((this.controlMode !== 'REPEL') ? this.targetY : undefined);
          if (turret.setTrapCursorAnchor && anchorSrcX !== undefined && anchorSrcY !== undefined) {
            const dxT = anchorSrcX - player.x;
            const dyT = anchorSrcY - player.y;
            const rawDist = Math.hypot(dxT, dyT);
            const placeDist = Math.max(18 * sizeScale, Math.min(maxRange, rawDist));
            const aimAngle = rawDist > 1e-4 ? Math.atan2(dyT, dxT) : shotAngle;
            baseProjOpts.anchorX = player.x + Math.cos(aimAngle) * placeDist;
            baseProjOpts.anchorY = player.y + Math.sin(aimAngle) * placeDist;
          } else {
            const rawDist = (this.targetX !== undefined && this.targetY !== undefined)
              ? Math.hypot(this.targetX - spawnX, this.targetY - spawnY)
              : 280;
            const placeDist = Math.max(18 * sizeScale, Math.min(maxRange, rawDist));
            baseProjOpts.anchorX = spawnX + Math.cos(shotAngle) * placeDist;
            baseProjOpts.anchorY = spawnY + Math.sin(shotAngle) * placeDist;
          }
          if (turret.setTrapGroup) {
            baseProjOpts.setTrapGroup = turret.setTrapGroup;
          }
          if (turret.canMergeTraps) {
            baseProjOpts.canMergeTraps = true;
            baseProjOpts.maxMergeLevel = turret.maxTrapMergeLevel ?? 10;
            baseProjOpts.mergeRadiusGrowth = turret.trapMergeRadiusGrowth ?? 0.72;
            baseProjOpts.mergeDamageGrowth = turret.trapMergeDamageGrowth ?? 0.28;
          }
          if (turret.bulletCenterProp) {
            baseProjOpts.centerProp = turret.bulletCenterProp;
          }
        }
        if (turret.trapAutoTurret) {
          baseProjOpts.autoTurret = turret.trapAutoTurret;
          baseProjOpts.autoTurretStats = turret.trapAutoTurretStats || null;
        }
        if (turret.detonationProfile) {
          baseProjOpts.detonation = turret.detonationProfile;
        }
        if (turret.customProjectile) {
          baseProjOpts.customProjectile = turret.customProjectile;
        }
        if (turret.missileProfile) {
          baseProjOpts.missile = {
            ...turret.missileProfile,
            stats: turret.missileStats || null,
            maxSpeed: turret.missileStats?.maxSpeed,
            spinDirection: this.spinReverse ? -1 : 1
          };
        }
        if (turret.waveProfile && turret.waveProfile.enabled !== false) {
          const wCfg = turret.waveProfile;
          const minW = wCfg.minWavelength ?? 110;
          const maxW = wCfg.maxWavelength ?? 660;
          const rawDist = (wCfg.fixedWavelength !== undefined)
            ? wCfg.fixedWavelength
            : (this.targetDist ?? 320) * (wCfg.wavelengthScale ?? 1.0);
          const wavelength = Math.max(minW, Math.min(maxW, rawDist));
          const minA = wCfg.minAmplitude ?? 20;
          const maxA = wCfg.maxAmplitude ?? 86;
          const amplitude = (wCfg.fixedAmplitude !== undefined)
            ? wCfg.fixedAmplitude
            : Math.max(minA, Math.min(maxA, wavelength * (wCfg.amplitudeRatio ?? 0.16)));
          const basePol = wCfg.defaultPolarity ?? 1;
          const allowInvert = wCfg.allowInvert !== false;
          baseProjOpts.wave = {
            enabled: true,
            forwardAngle: shotAngle,
            wavelength,
            amplitude,
            polarity: (allowInvert && this.waveInvert) ? -basePol : basePol
          };
        }
        return baseProjOpts;
      };

      if (Array.isArray(turret.pelletGroups) && turret.pelletGroups.length > 0) {
        const baseCfg = CONFIG.WEAPONS.basicBarrelBase || { bulletSize: 9, spread: 0.04 };
        const chassisCfg = CONFIG.CHASSIS[this.chassisKey] || {};
        const globalSizeMult = (CONFIG.WEAPONS.bulletSizeMultiplier !== undefined) ? CONFIG.WEAPONS.bulletSizeMultiplier : 1.0;
        const chassisSizeMult = (chassisCfg.bulletSizeMultiplier !== undefined) ? chassisCfg.bulletSizeMultiplier : 1.0;
        const baseSpeedUnit = (turret.shellSpeed / Math.max(0.01, turret.bulletSpeedMult || 1.0)) * spdScale;
        const baseRadUnit = (baseCfg.bulletSize || 9) * sizeScale * chassisSizeMult * globalSizeMult * radScale;
        const baseSpreadUnit = baseCfg.spread || 0.04;

        for (let g = 0; g < turret.pelletGroups.length; g++) {
          const grp = turret.pelletGroups[g];
          const grpCount = grp.bulletsPerShot || 1;
          const grpSpeed = baseSpeedUnit * (grp.bulletSpeed ?? turret.bulletSpeedMult ?? 1.0);
          const grpRadius = Math.round(baseRadUnit * (grp.bulletSize ?? turret.bulletSizeMult ?? 1.0) * 10) / 10;
          const grpSpread = baseSpreadUnit * (grp.spread ?? turret.spreadMult ?? 1.0);
          const grpLife = grp.lifetime ?? bulletLifetime;
          const grpDamage = bulletDamage * (grp.damage ?? 1.0);
          const grpPen = bulletPenetration * (grp.penetration ?? 1.0);
          const grpSpeedJitter = grp.bulletSpeedJitter ?? (turret.bulletSpeedJitter > 0 ? turret.bulletSpeedJitter : 0.24);

          for (let b = 0; b < grpCount; b++) {
            const shotAngle = fireAngle + (Math.random() - 0.5) * grpSpread;
            const pelletSpeed = grpSpeedJitter > 0
              ? grpSpeed * (1 + (Math.random() * 2 - 1) * grpSpeedJitter)
              : grpSpeed;
            const vx = Math.cos(shotAngle) * pelletSpeed;
            const vy = Math.sin(shotAngle) * pelletSpeed;
            const baseProjOpts = buildBaseProjOpts(shotAngle);

            this.projectiles.push(
              new Projectile(
                spawnX, spawnY,
                vx, vy,
                grpRadius,
                grpLife,
                grpDamage,
                grpPen,
                bulletFill,
                bulletStroke,
                Object.keys(baseProjOpts).length > 0 ? baseProjOpts : undefined
              )
            );
          }
        }
      } else {
        const count = turret.bulletsPerShot || 1;
        const speedJitter = turret.bulletSpeedJitter || 0;
        const maxSetTraps = (turret.isSetTrap && turret.maxActiveSetTraps > 0) ? turret.maxActiveSetTraps : 0;
        const trapGroupKey = turret.setTrapGroup || '__defaultSetTrap';
        for (let b = 0; b < count; b++) {
          if (maxSetTraps > 0) {
            let activeTrapCount = 0;
            for (let i = 0; i < this.projectiles.length; i++) {
              const p = this.projectiles[i];
              if (p && !p.dead && !p.destroyed && p.isSetTrap && (p.setTrapGroup || '__defaultSetTrap') === trapGroupKey) {
                activeTrapCount++;
              }
            }
            if (activeTrapCount >= maxSetTraps) {
              for (let i = 0; i < this.projectiles.length && activeTrapCount >= maxSetTraps; i++) {
                const p = this.projectiles[i];
                if (p && !p.dead && !p.destroyed && p.isSetTrap && (p.setTrapGroup || '__defaultSetTrap') === trapGroupKey) {
                  p.kill();
                  activeTrapCount--;
                }
              }
            }
          }
          const shotAngle = fireAngle + (Math.random() - 0.5) * turret.spread;
          const shotSpeed = speedJitter > 0
            ? bulletSpeed * (1 + (Math.random() * 2 - 1) * speedJitter)
            : bulletSpeed;
          const vx = Math.cos(shotAngle) * shotSpeed;
          const vy = Math.sin(shotAngle) * shotSpeed;
          const baseProjOpts = buildBaseProjOpts(shotAngle);

          this.projectiles.push(
            new Projectile(
              spawnX, spawnY,
              vx, vy,
              bulletRadius,
              bulletLifetime,
              bulletDamage,
              bulletPenetration,
              bulletFill,
              bulletStroke,
              Object.keys(baseProjOpts).length > 0 ? baseProjOpts : undefined
            )
          );
        }
      }
    }

    return impulse;
  }

  draw(ctx, bounds = null, layer = 'all') {
    const drawUnder = layer !== 'over';
    const drawOver = layer !== 'under';
    for (let i = 0; i < this.projectiles.length; i++) {
      const p = this.projectiles[i];
      if (p.drawAboveTank ? !drawOver : !drawUnder) continue;
      if (bounds) {
        const pad = (p.radius || 16) * 2.5 + 48;
        if (p.x + pad < bounds.minX || p.x - pad > bounds.maxX || p.y + pad < bounds.minY || p.y - pad > bounds.maxY) {
          continue;
        }
      }
      p.draw(ctx);
    }
    if (!drawUnder) return;
    for (let i = 0; i < this.drones.length; i++) {
      const d = this.drones[i];
      if (bounds) {
        const pad = (d.radius || 18) * 3.0 + 64;
        if (d.x + pad < bounds.minX || d.x - pad > bounds.maxX || d.y + pad < bounds.minY || d.y - pad > bounds.maxY) {
          continue;
        }
      }
      d.draw(ctx);
    }
  }
}