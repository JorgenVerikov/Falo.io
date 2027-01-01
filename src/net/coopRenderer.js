import {
  CONFIG,
  applyCanvasFill,
  applyCanvasStroke
} from '../core/config.js';
import { Projectile, Drone } from '../entities/weapons.js';
import { ResourceShape } from '../entities/shapes.js';
import { EnemyUnit } from '../entities/enemy.js';
import {
  drawTankChassis,
  drawTankOverlays,
  drawUnitDownedRing
} from '../core/worldRenderer.js';
import {
  createInfantryFootState,
  updateInfantryFootIK
} from '../core/infantryRenderer.js';

const _infantryFootStates = new Map();
let _infantryPruneTick = 0;

// Reusable Singleplayer-prototype scratch adapters (zero per-entity GC, 100% Singleplayer draw parity)
const _shapeAdapter = Object.create(ResourceShape.prototype);
const _enemyAdapter = Object.create(EnemyUnit.prototype);
const _projAdapter = Object.create(Projectile.prototype);
_projAdapter.missileTurrets = [];
_projAdapter.customSubParts = [];
_projAdapter.customSubBarrels = [];
_projAdapter.customSubTurrets = [];
_projAdapter.customElapsed = 0;
const _droneAdapter = Object.create(Drone.prototype);
_droneAdapter.turrets = null;
_droneAdapter.customParts = null;
_droneAdapter.customElapsed = 0;
const _tankAdapter = {
  x: 0,
  y: 0,
  angle: 0,
  hullAngle: 0,
  trackOffsetL: 0,
  trackOffsetR: 0,
  radius: 25,
  hp: 100,
  maxHp: 100,
  name: '',
  isHost: false,
  activeChassis: 'basic',
  fillColor: '#00b2e1',
  strokeColor: '#0083a8',
  activeColor: 'default',
  customColorConfig: null,
  outerArmorTime: 0,
  outerArmorAngle: 0,
  weaponHeat: 0,
  isOverheated: false,
  cloakAlpha: 1,
  iFrameTimer: 0,
  flashTimer: 0,
  dashTimer: 0,
  dashDuration: 0.45,
  isDowned: false,
  downedTimer: 0,
  reviveProgress: 0,
  isBeingRevived: false,
  isSpawning: false,
  spawnScale: 1,
  spawnAlpha: 1,
  isDying: false,
  deathScale: 1,
  deathAlpha: 1,
  dead: false,
  destroyed: false,
  isSpectating: false,
  chatText: '',
  chatTimer: 0,
  chatDuration: 2.1,
  moraleState: 'NORMAL',
  turretStates: []
};

const _turretStatesScratch = [];
const _enemyTurretStatesScratch = [];
const _enemyShieldStatesScratch = [];
const _missileTurretsScratch = [];
const _droneTurretsScratch = [];
const _centerPropScratch = {};
const _autoTurretScratch = {};

function _isOutsideBounds(bounds, x, y, pad) {
  if (!bounds) return false;
  return x + pad < bounds.minX || x - pad > bounds.maxX || y + pad < bounds.minY || y - pad > bounds.maxY;
}

/**
 * Maps compact co-op shape snapshot fields onto the reusable ResourceShape adapter:
 *   t: type, mu: mutation, cr: isCrasher, a: angle, r: radius,
 *   hp/mhp: health/maxHealth, ft: flashTimer, dy/da: dying flag & fade alpha.
 */
function _hydrateShapeAdapter(shapeSnap) {
  const shapeConfig = CONFIG.SHAPES.types?.[shapeSnap.t] || CONFIG.SHAPES.types?.square || {};
  _shapeAdapter.type = shapeSnap.t;
  _shapeAdapter.config = shapeConfig;
  _shapeAdapter.isTree = Boolean(shapeConfig.isTree || shapeSnap.t === 'oak_tree');
  _shapeAdapter.isStone = Boolean(shapeConfig.isStone || shapeSnap.t === 'stone');
  _shapeAdapter.isBush = Boolean(shapeConfig.isBush || shapeSnap.t === 'bush');
  _shapeAdapter.isPassable = Boolean(shapeConfig.isPassable);
  _shapeAdapter.isSolidWall = Boolean(shapeConfig.isSolidWall);
  _shapeAdapter.isIndestructible = Boolean(shapeConfig.isIndestructible);
  _shapeAdapter.sides = shapeConfig.sides ?? 0;
  _shapeAdapter.mutation = shapeSnap.mu || null;
  _shapeAdapter.isCrasher = Boolean(shapeSnap.cr);
  _shapeAdapter.rainbowPhase = ((Number(shapeSnap.id) || 0) * 1.37) % (Math.PI * 2);
  _shapeAdapter.color = shapeConfig.color || '#ffe869';
  _shapeAdapter.stroke = shapeConfig.stroke || '#caba4d';
  _shapeAdapter.destroyed = false;
  _shapeAdapter.x = shapeSnap.x;
  _shapeAdapter.y = shapeSnap.y;
  _shapeAdapter.angle = shapeSnap.a || 0;
  _shapeAdapter.radius = shapeSnap.r || shapeConfig.radius;
  const maxHp = shapeSnap.mhp ?? shapeConfig.hp ?? 1;
  _shapeAdapter.maxHp = maxHp;
  _shapeAdapter.hp = shapeSnap.hp ?? maxHp;
  _shapeAdapter.flashTimer = shapeSnap.ft || 0;
  _shapeAdapter.isDying = Boolean(shapeSnap.dy);
  _shapeAdapter.deathDuration = 1.0;
  _shapeAdapter.deathTimer = shapeSnap.dy ? Math.max(0, Math.min(1, 1 - (shapeSnap.da ?? 1))) : 0;
  return _shapeAdapter;
}

/**
 * Maps compact co-op projectile snapshot fields onto the reusable Projectile adapter:
 *   r: radius, ra: renderAngle, sh: shape, sd: sides, ir: innerRadiusRatio, v: vertices,
 *   it: isTrap, lj: lineJoin, c/sc/sw: fill/stroke/strokeWidth, dy/da: dying state,
 *   csp/csb/cst/ce: custom sub-parts/barrels/turrets/elapsed,
 *   mt: missileTurrets, cp: centerProp, at: autoTurret.
 */
function _hydrateProjectileAdapter(projSnap) {
  const radius = projSnap.r || 8;
  _projAdapter.x = projSnap.x;
  _projAdapter.y = projSnap.y;
  _projAdapter.radius = radius;
  _projAdapter.baseRadius = radius;
  _projAdapter.baseMergeRadius = radius;
  _projAdapter.mergeLevel = 1;
  _projAdapter.renderAngle = projSnap.ra || 0;
  _projAdapter.shape = projSnap.sh || (projSnap.it ? 'trap' : (projSnap.sd > 0 ? 'polygon' : 'circle'));
  _projAdapter.sides = projSnap.sd ?? (projSnap.it ? 3 : 0);
  _projAdapter.innerRadiusRatio = projSnap.ir ?? (_projAdapter.sides === 3 ? 0.28 : (_projAdapter.sides === 4 ? 0.36 : 0.45));
  _projAdapter.vertices = projSnap.v || null;
  _projAdapter.isTrap = Boolean(projSnap.it);
  _projAdapter.lineJoin = projSnap.lj || 'round';
  _projAdapter.color = projSnap.c || '#00b2e1';
  _projAdapter.strokeColor = projSnap.sc || '#0083a8';
  _projAdapter.strokeWidth = projSnap.sw ?? 3;
  _projAdapter.isDying = Boolean(projSnap.dy);
  _projAdapter.deathDuration = 1.0;
  _projAdapter.deathTimer = projSnap.dy ? Math.max(0, Math.min(1, 1 - (projSnap.da ?? 1))) : 0;
  _projAdapter.customSubParts = Array.isArray(projSnap.csp) ? projSnap.csp : [];
  _projAdapter.customSubBarrels = Array.isArray(projSnap.csb) ? projSnap.csb : [];
  _projAdapter.customSubTurrets = Array.isArray(projSnap.cst) ? projSnap.cst : [];
  _projAdapter.customElapsed = projSnap.ce || 0;

  if (Array.isArray(projSnap.mt) && projSnap.mt.length > 0) {
    _projAdapter.isMissile = true;
    _missileTurretsScratch.length = projSnap.mt.length;
    for (let i = 0; i < projSnap.mt.length; i++) {
      const missileTurret = projSnap.mt[i];
      let slot = _missileTurretsScratch[i];
      if (!slot) {
        slot = {};
        _missileTurretsScratch[i] = slot;
      }
      slot.width = missileTurret.w || 10;
      slot.frontWidth = missileTurret.fw ?? missileTurret.w ?? 10;
      slot.protrudeLength = (missileTurret.len || (radius + 4)) - radius;
      slot.recoilOffset = 0;
      slot.angleOffset = missileTurret.ao || 0;
      slot.xOffset = missileTurret.bx || 0;
      slot.yOffset = missileTurret.by || 0;
      slot.fillColor = missileTurret.c || '#999999';
      slot.strokeColor = missileTurret.sc || '#727272';
      slot.strokeWidth = missileTurret.sw || 3;
      slot.lineJoin = missileTurret.lj || 'round';
    }
    _projAdapter.missileTurrets = _missileTurretsScratch;
  } else {
    _projAdapter.isMissile = false;
    _projAdapter.missileTurrets = [];
  }

  if (projSnap.cp) {
    const centerProp = projSnap.cp;
    _centerPropScratch.baseRadius = centerProp.r;
    _centerPropScratch.angleOffset = centerProp.ao || 0;
    _centerPropScratch.shape = centerProp.sh || 'polygon';
    _centerPropScratch.sides = centerProp.sd ?? 4;
    _centerPropScratch.innerRadiusRatio = centerProp.ir;
    _centerPropScratch.lineJoin = centerProp.lj || 'round';
    _centerPropScratch.fillColor = centerProp.c || '#737373';
    _centerPropScratch.strokeColor = centerProp.sc || '#505050';
    _centerPropScratch.strokeWidth = centerProp.sw ?? 2.6;
    _centerPropScratch.levelGrowth = 0;
    _centerPropScratch.strokeGrowth = 0;
    _projAdapter.centerProp = _centerPropScratch;
  } else {
    _projAdapter.centerProp = null;
  }

  if (projSnap.at) {
    const autoTurret = projSnap.at;
    _autoTurretScratch.sizeMultiplier = 1.0;
    _autoTurretScratch.width = autoTurret.bw ?? 6;
    _autoTurretScratch.frontWidth = autoTurret.fw ?? autoTurret.bw ?? 6;
    _autoTurretScratch.length = autoTurret.len ?? radius;
    _autoTurretScratch.recoilOffset = 0;
    _autoTurretScratch.xOffset = autoTurret.bx || 0;
    _autoTurretScratch.yOffset = autoTurret.by || 0;
    _autoTurretScratch.aimAngle = autoTurret.a || 0;
    _autoTurretScratch.angleOffset = 0;
    _autoTurretScratch.hideMount = !(autoTurret.mr > 0);
    _autoTurretScratch.mountRadius = autoTurret.mr || 0;
    _autoTurretScratch.fillColor = autoTurret.c || '#999999';
    _autoTurretScratch.strokeColor = autoTurret.sc || '#727272';
    _autoTurretScratch.strokeWidth = autoTurret.sw ?? 2.3;
    _autoTurretScratch.lineJoin = 'round';
    _projAdapter.autoTurret = _autoTurretScratch;
  } else {
    _projAdapter.autoTurret = null;
  }

  return _projAdapter;
}

function _hydrateDroneAdapter(d) {
  const r = d.r || 12;
  _droneAdapter.x = d.x;
  _droneAdapter.y = d.y;
  _droneAdapter.angle = d.a || 0;
  _droneAdapter.aimAngle = d.aa || 0;
  _droneAdapter.angleOffset = d.ao || 0;
  _droneAdapter.spinAngle = d.sa || 0;
  _droneAdapter.radius = r;
  _droneAdapter.color = d.c || '#00b2e1';
  _droneAdapter.strokeColor = d.sc || '#0083a8';
  _droneAdapter.strokeWidth = d.sw ?? 3;
  _droneAdapter.shape = d.sh || (d.sd === 0 ? 'circle' : 'polygon');
  _droneAdapter.sides = d.sd ?? 3;
  _droneAdapter.innerRadiusRatio = d.ir ?? (_droneAdapter.sides === 3 ? 0.28 : (_droneAdapter.sides === 4 ? 0.36 : 0.45));
  _droneAdapter.vertices = d.v || null;
  _droneAdapter.lineJoin = d.lj || 'round';
  _droneAdapter.cloakAlpha = d.ca ?? 1.0;
  _droneAdapter.isDying = Boolean(d.dy);
  _droneAdapter.deathDuration = 1.0;
  _droneAdapter.deathTimer = d.dy ? Math.max(0, Math.min(1, 1 - (d.da ?? 1))) : 0;
  _droneAdapter.customParts = Array.isArray(d.cp) ? d.cp : null;
  _droneAdapter.customElapsed = d.ce || 0;

  if (Array.isArray(d.ts) && d.ts.length > 0) {
    _droneTurretsScratch.length = d.ts.length;
    for (let i = 0; i < d.ts.length; i++) {
      const t = d.ts[i];
      let slot = _droneTurretsScratch[i];
      if (!slot) {
        slot = {};
        _droneTurretsScratch[i] = slot;
      }
      const isAuto = Boolean(t.ia);
      slot.isAutoTurret = isAuto;
      slot.hideMount = Boolean(t.hm);
      slot.layer = t.ly ?? (isAuto ? 1 : -1);
      slot.sizeMultiplier = 1.0;
      slot.mountXOffset = t.mx || 0;
      slot.mountYOffset = t.my || 0;
      slot.width = t.bw || 6;
      slot.frontWidth = t.fw ?? t.bw ?? 6;
      slot.length = t.len || r;
      slot.recoilOffset = 0;
      slot.xOffset = t.bx || 0;
      slot.yOffset = t.by || 0;
      slot.aimAngle = isAuto ? (t.da ?? (d.a || 0)) : null;
      slot.angleOffset = isAuto ? 0 : ((t.da ?? (d.aa || 0)) - (d.aa || 0));
      slot.mountRadius = t.mr || 0;
      slot.fillColor = t.c || '#999999';
      slot.strokeColor = t.sc || '#727272';
      slot.strokeWidth = t.sw ?? 2.5;
      slot.lineJoin = 'round';
    }
    _droneAdapter.turrets = _droneTurretsScratch;
  } else {
    _droneAdapter.turrets = null;
  }

  return _droneAdapter;
}

function _hydrateEnemyAdapter(e) {
  const cfg = CONFIG.ENEMIES[e.k] || CONFIG.ENEMIES.chaser;
  _enemyAdapter.x = e.x;
  _enemyAdapter.y = e.y;
  _enemyAdapter.angle = e.a || 0;
  _enemyAdapter.radius = e.r || cfg.radius;
  _enemyAdapter.archetypeKey = e.k;
  _enemyAdapter.config = cfg;
  _enemyAdapter.sides = cfg.sides ?? 0;
  _enemyAdapter.color = e.c || cfg.color;
  _enemyAdapter.stroke = e.sc || cfg.stroke;
  _enemyAdapter.isBoss = Boolean(e.ib || cfg.isBoss);
  _enemyAdapter.isDying = Boolean(e.dy);
  _enemyAdapter.isBurningDeath = Boolean(e.brn);
  _enemyAdapter.burnSeed = e.bs || 0;
  if (e.brn) {
    _enemyAdapter.deathDuration = Math.max(1.0, e.bd || 10.0);
    _enemyAdapter.deathTimer = Math.max(0, e.bt || 0);
  } else {
    _enemyAdapter.deathDuration = 1.0;
    _enemyAdapter.deathTimer = e.dy ? Math.max(0, Math.min(1, 1 - (e.da ?? 1))) : 0;
  }
  _enemyAdapter.cloakAlpha = e.ca ?? 1.0;
  _enemyAdapter.flashTimer = e.ft || 0;
  _enemyAdapter.outerArmorAngle = e.oaa || 0;
  _enemyAdapter.outerArmorTime = e.oat || 0;
  _enemyAdapter.weaponHeat = e.wh || 0;
  _enemyAdapter.isOverheated = Boolean(e.oh);
  _enemyAdapter.isReloadingMag = Boolean(e.rm);
  _enemyAdapter.magReloadTimer = e.rt || 0;
  _enemyAdapter.magReloadDuration = e.rd || 0;
  _enemyAdapter.barrelRecoilOffsets = Array.isArray(e.re) ? e.re : [];
  _enemyAdapter.dashTimer = e.dt || 0;
  _enemyAdapter.dashDuration = e.dd || 0.34;
  _enemyAdapter.hp = e.hp;
  _enemyAdapter.maxHp = e.mhp || 1;
  _enemyAdapter.chatText = e.ct || '';
  _enemyAdapter.chatTimer = e.ctm || 0;
  _enemyAdapter.chatDuration = e.cd || 2.2;
  _enemyAdapter.moraleState = e.ms || 'NORMAL';
  _enemyAdapter.isRetreating = Boolean(e.ret);
  _enemyAdapter.isLastStand = Boolean(e.ls);

  if (cfg.enemyClass === 'Infantry') {
    const key = e.id ?? e.k;
    let fState = _infantryFootStates.get(key);
    if (!fState) {
      fState = createInfantryFootState();
      _infantryFootStates.set(key, fState);
    }
    const nowMs = performance.now();
    const dt = fState.lastTimeMs > 0 ? Math.min(0.1, Math.max(0.001, (nowMs - fState.lastTimeMs) / 1000)) : 1 / 60;
    fState.lastTimeMs = nowMs;
    updateInfantryFootIK(fState, _enemyAdapter.x, _enemyAdapter.y, _enemyAdapter.radius, _enemyAdapter.angle, dt);
    _enemyAdapter._infantryFootState = fState;
  } else {
    _enemyAdapter._infantryFootState = null;
  }

  const rawTs = e.ts;
  if (Array.isArray(rawTs) && rawTs.length > 0) {
    _enemyTurretStatesScratch.length = rawTs.length;
    for (let i = 0; i < rawTs.length; i++) {
      let slot = _enemyTurretStatesScratch[i];
      if (!slot) {
        slot = { worldAngle: null };
        _enemyTurretStatesScratch[i] = slot;
      }
      slot.worldAngle = rawTs[i];
    }
    _enemyAdapter.turretStates = _enemyTurretStatesScratch;
  } else {
    _enemyAdapter.turretStates = null;
  }

  const rawSts = e.sts;
  if (Array.isArray(rawSts) && rawSts.length > 0) {
    _enemyShieldStatesScratch.length = rawSts.length;
    for (let i = 0; i < rawSts.length; i++) {
      let slot = _enemyShieldStatesScratch[i];
      if (!slot) {
        slot = { recoilOffset: 0, worldAngle: null };
        _enemyShieldStatesScratch[i] = slot;
      }
      const pair = rawSts[i];
      slot.recoilOffset = Array.isArray(pair) ? (pair[0] || 0) : 0;
      slot.worldAngle = Array.isArray(pair) ? pair[1] : null;
    }
    _enemyAdapter.shieldTurretStates = _enemyShieldStatesScratch;
  } else {
    _enemyAdapter.shieldTurretStates = null;
  }

  return _enemyAdapter;
}

function _hydrateTankAdapter(u, isHuman) {
  _tankAdapter.x = u.x;
  _tankAdapter.y = u.y;
  _tankAdapter.angle = u.a || 0;
  _tankAdapter.hullAngle = u.ha !== undefined ? u.ha : (u.a || 0);
  _tankAdapter.trackOffsetL = u.tl || 0;
  _tankAdapter.trackOffsetR = u.tr || 0;
  _tankAdapter.radius = u.r || 25;
  _tankAdapter.hp = u.hp;
  _tankAdapter.maxHp = u.mhp || 100;
  _tankAdapter.name = u.name || (isHuman ? 'Pilot' : 'Ally');
  _tankAdapter.isHost = Boolean(u.isHost);
  _tankAdapter.activeChassis = u.ch || 'basic';
  _tankAdapter.fillColor = u.fc || '#00b2e1';
  _tankAdapter.strokeColor = u.sc || '#0083a8';
  _tankAdapter.activeColor = u.ac || 'default';
  _tankAdapter.customColorConfig = u.ccc || null;
  _tankAdapter.outerArmorTime = u.oat || 0;
  _tankAdapter.outerArmorAngle = u.oaa || 0;
  _tankAdapter.weaponHeat = u.wh || 0;
  _tankAdapter.isOverheated = Boolean(u.oh);
  _tankAdapter.cloakAlpha = u.ca ?? 1.0;
  _tankAdapter.iFrameTimer = u.ifm ? 1 : 0;
  _tankAdapter.flashTimer = u.ft || 0;
  _tankAdapter.dashTimer = u.dt || 0;
  _tankAdapter.dashDuration = u.dd || 0.45;
  _tankAdapter.isDowned = Boolean(u.dn);
  _tankAdapter.downedTimer = u.dnt || 0;
  _tankAdapter.reviveProgress = u.rvp || 0;
  _tankAdapter.isBeingRevived = Boolean(u.rvb);
  _tankAdapter.isSpawning = Boolean(u.spw);
  _tankAdapter.spawnScale = u.sps ?? 1.0;
  _tankAdapter.spawnAlpha = u.spa ?? 1.0;
  _tankAdapter.isDying = Boolean(u.dy);
  const _allyDeathP = u.dy ? Math.max(0, Math.min(1.0, 1.0 - (u.da ?? 1.0))) : 0;
  _tankAdapter.deathScale = isHuman
    ? (u.dys ?? 1.0)
    : (u.dy ? (1.0 + (1.0 - Math.pow(1.0 - _allyDeathP, 2.4)) * 0.9) : 1.0);
  _tankAdapter.deathAlpha = isHuman
    ? (u.dya ?? 1.0)
    : (u.dy ? Math.max(0, Math.pow(1.0 - _allyDeathP, 2.1)) : 1.0);
  _tankAdapter.dead = Boolean(u.dead);
  _tankAdapter.destroyed = Boolean(u.destroyed);
  _tankAdapter.isSpectating = Boolean(u.spec);
  _tankAdapter.chatText = u.ct || '';
  _tankAdapter.chatTimer = u.ctm || 0;
  _tankAdapter.chatDuration = u.cd || 2.1;
  _tankAdapter.moraleState = u.ms || 'NORMAL';

  const rawTs = u.ts;
  if (Array.isArray(rawTs) && rawTs.length > 0) {
    _turretStatesScratch.length = rawTs.length;
    for (let i = 0; i < rawTs.length; i++) {
      let slot = _turretStatesScratch[i];
      if (!slot) {
        slot = { recoilOffset: 0, worldAngle: null };
        _turretStatesScratch[i] = slot;
      }
      const pair = rawTs[i];
      slot.recoilOffset = Array.isArray(pair) ? (pair[0] || 0) : 0;
      slot.worldAngle = Array.isArray(pair) ? pair[1] : null;
    }
    _tankAdapter.turretStates = _turretStatesScratch;
  } else {
    _tankAdapter.turretStates = null;
  }

  return _tankAdapter;
}

/**
 * Renders the Co-op entity pass using Singleplayer's exact draw order & prototype methods:
 * Shapes -> Allies -> Enemies -> Enemy Bullets -> Friendly Projectiles & Drones -> Human Players.
 */
export function renderCoopEntities(canvasMgr, snap, opts = {}) {
  if (!snap) return;
  const ctx = canvasMgr.ctx;
  const bounds = canvasMgr._camBounds;
  const skipGustav = Boolean(opts.skipGustav);

  // 1. Shapes (including oak tree trunks & stones; bushes draw right above infantry)
  const shapes = snap.shapes || [];
  for (let i = 0; i < shapes.length; i++) {
    const s = shapes[i];
    if (s.t === 'bush') continue;
    const pad = (s.r || 24) * (s.t === 'oak_tree' ? 3.2 : 1.8) + 20;
    if (_isOutsideBounds(bounds, s.x, s.y, pad)) continue;
    _hydrateShapeAdapter(s).draw(canvasMgr, false);
  }

  // 2. Infantry (drawn under bushes so soldiers can take cover beneath foliage)
  const enemies = snap.enemies || [];
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (!e || CONFIG.ENEMIES[e.k]?.enemyClass !== 'Infantry') continue;
    const pad = (e.r || 30) * 3.0 + 40;
    if (_isOutsideBounds(bounds, e.x, e.y, pad)) continue;
    _hydrateEnemyAdapter(e).draw(canvasMgr, false);
  }

  // 3. Bush Canopies (above infantry, below all tanks & bullets)
  for (let i = 0; i < shapes.length; i++) {
    const s = shapes[i];
    if (s.t !== 'bush') continue;
    const pad = (s.r || 30) + 32;
    if (_isOutsideBounds(bounds, s.x, s.y, pad)) continue;
    _hydrateShapeAdapter(s).drawCanopy(canvasMgr);
  }

  // 4. AI Allies
  const allies = snap.allies || [];
  for (let i = 0; i < allies.length; i++) {
    const a = allies[i];
    if (!a || (a.dead && !a.dy) || a.destroyed) continue;
    if (skipGustav && a.ch === 'gustav') continue;
    if (_isOutsideBounds(bounds, a.x, a.y, (a.r || 25) * 4.5 + 140)) continue;
    drawTankChassis(canvasMgr, _hydrateTankAdapter(a, false), { showOverlays: false });
  }

  // 5. Enemy Bullets (under-tank shots emerge from cannon bases; top-turret shots draw after enemies)
  const enemyBullets = snap.enemyBullets || [];
  let hasOverEnemyBullets = false;
  for (let i = 0; i < enemyBullets.length; i++) {
    const b = enemyBullets[i];
    if (b.ov) {
      hasOverEnemyBullets = true;
      continue;
    }
    if (_isOutsideBounds(bounds, b.x, b.y, (b.r || 10) * 2.5 + 20)) continue;
    _hydrateProjectileAdapter(b).draw(ctx);
  }

  // 6. Enemy Tanks & Bosses
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (!e || CONFIG.ENEMIES[e.k]?.enemyClass === 'Infantry') continue;
    const pad = (e.r || 30) * 3.0 + 40;
    if (_isOutsideBounds(bounds, e.x, e.y, pad)) continue;
    _hydrateEnemyAdapter(e).draw(canvasMgr, false);
  }
  if (hasOverEnemyBullets) {
    for (let i = 0; i < enemyBullets.length; i++) {
      const b = enemyBullets[i];
      if (!b.ov) continue;
      if (_isOutsideBounds(bounds, b.x, b.y, (b.r || 10) * 2.5 + 20)) continue;
      _hydrateProjectileAdapter(b).draw(ctx);
    }
  }
  if (_infantryFootStates.size > 0 && (++_infantryPruneTick % 120) === 0) {
    const cutoff = performance.now() - 3000;
    for (const [k, st] of _infantryFootStates) {
      if (st.lastTimeMs < cutoff) _infantryFootStates.delete(k);
    }
  }

  // 5. Friendly Projectiles & Drones
  const projectiles = snap.projectiles || [];
  let hasOverProjectiles = false;
  for (let i = 0; i < projectiles.length; i++) {
    const p = projectiles[i];
    if (p.ov) {
      hasOverProjectiles = true;
      continue;
    }
    if (_isOutsideBounds(bounds, p.x, p.y, (p.r || 10) * 2.5 + 20)) continue;
    _hydrateProjectileAdapter(p).draw(ctx);
  }

  const drones = snap.drones || [];
  for (let i = 0; i < drones.length; i++) {
    const d = drones[i];
    if (_isOutsideBounds(bounds, d.x, d.y, (d.r || 14) * 2.5 + 20)) continue;
    _hydrateDroneAdapter(d).draw(ctx);
  }

  // 6. Human Players
  const players = snap.players || [];
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (!p || p.spec || (p.dead && !p.dy) || p.destroyed) continue;
    if (skipGustav && p.ch === 'gustav') continue;
    if (_isOutsideBounds(bounds, p.x, p.y, (p.r || 25) * 4.5 + 140)) continue;
    drawTankChassis(canvasMgr, _hydrateTankAdapter(p, true), { showOverlays: false });
  }

  // 7. Above-tank Friendly Projectiles (e.g. Gustav deck-mounted auto twin turrets)
  if (hasOverProjectiles && !skipGustav) {
    for (let i = 0; i < projectiles.length; i++) {
      const p = projectiles[i];
      if (!p.ov) continue;
      if (_isOutsideBounds(bounds, p.x, p.y, (p.r || 10) * 2.5 + 20)) continue;
      _hydrateProjectileAdapter(p).draw(ctx);
    }
  }
}

export function hasVisibleCoopGustav(canvasMgr, snap) {
  if (!snap) return false;
  const bounds = canvasMgr?._camBounds;
  const inBounds = (u) => {
    if (!u || (u.dead && !u.dy) || u.destroyed || u.spec || u.ch !== 'gustav') return false;
    if (!bounds) return true;
    const scale = u.dy ? 1.9 : 1.0;
    const pad = (u.r || 50) * 4.2 * scale + 220;
    return u.x + pad >= bounds.minX && u.x - pad <= bounds.maxX && u.y + pad >= bounds.minY && u.y - pad <= bounds.maxY;
  };
  const allies = snap.allies || [];
  for (let i = 0; i < allies.length; i++) {
    if (inBounds(allies[i])) return true;
  }
  const players = snap.players || [];
  for (let i = 0; i < players.length; i++) {
    if (inBounds(players[i])) return true;
  }
  const projectiles = snap.projectiles || [];
  for (let i = 0; i < projectiles.length; i++) {
    const p = projectiles[i];
    if (p && p.ov && !_isOutsideBounds(bounds, p.x, p.y, (p.r || 10) * 2.5 + 20)) return true;
  }
  return false;
}

export function renderCoopCanopies(canvasMgr, snap) {
  if (!snap) return;
  const bounds = canvasMgr._camBounds;
  const shapes = snap.shapes || [];
  for (let i = 0; i < shapes.length; i++) {
    const s = shapes[i];
    if (s.t !== 'oak_tree') continue;
    const pad = (s.r || 24) * 3.2 + 20;
    if (_isOutsideBounds(bounds, s.x, s.y, pad)) continue;
    _hydrateShapeAdapter(s).drawCanopy(canvasMgr);
  }
}

export function renderCoopElevatedEntities(canvasMgr, snap) {
  if (!snap) return;
  const ctx = canvasMgr.ctx;
  const bounds = canvasMgr._camBounds;
  const allies = snap.allies || [];
  for (let i = 0; i < allies.length; i++) {
    const a = allies[i];
    if (!a || (a.dead && !a.dy) || a.destroyed || a.ch !== 'gustav') continue;
    const pad = (a.r || 50) * 4.2 * (a.dy ? 1.9 : 1.0) + 220;
    if (_isOutsideBounds(bounds, a.x, a.y, pad)) continue;
    drawTankChassis(canvasMgr, _hydrateTankAdapter(a, false), { showOverlays: false });
  }
  const players = snap.players || [];
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (!p || p.spec || (p.dead && !p.dy) || p.destroyed || p.ch !== 'gustav') continue;
    const pad = (p.r || 50) * 4.2 * (p.dy ? 1.9 : 1.0) + 220;
    if (_isOutsideBounds(bounds, p.x, p.y, pad)) continue;
    drawTankChassis(canvasMgr, _hydrateTankAdapter(p, true), { showOverlays: false });
  }
  const projectiles = snap.projectiles || [];
  for (let i = 0; i < projectiles.length; i++) {
    const p = projectiles[i];
    if (!p || !p.ov) continue;
    if (_isOutsideBounds(bounds, p.x, p.y, (p.r || 10) * 2.5 + 20)) continue;
    _hydrateProjectileAdapter(p).draw(ctx);
  }
}

export function renderCoopParticles(canvasMgr, particles) {
  if (!particles || particles.length === 0) return;
  const ctx = canvasMgr.ctx;
  const bounds = canvasMgr._camBounds;
  for (let i = 0; i < particles.length; i++) {
    const pt = particles[i];
    if (!pt) continue;
    const life = pt.lifetime ?? pt.life ?? 0;
    const maxLife = Math.max(0.01, pt.maxLifetime ?? pt.maxLife ?? 1);
    const radius = pt.radius ?? pt.size ?? 4;
    if (life <= 0) continue;
    if (_isOutsideBounds(bounds, pt.x, pt.y, radius + 16)) continue;
    if (typeof pt.draw === 'function') {
      pt.draw(ctx);
    } else {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, life / maxLife));
      ctx.fillStyle = pt.color || '#ffffff';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

/**
 * Renders the Co-op overlay pass using Singleplayer's exact overlay order:
 * Particles -> Oak Tree Canopies -> Shape HP Bars -> Ally Overlays -> Enemy Overlays
 * -> Human Player Overlays -> Boss Debug Hitboxes -> Downed/Revive Rings.
 */
export function renderCoopOverlays(canvasMgr, snap, particles, selfId, opts = {}) {
  if (!snap) return;
  const ctx = canvasMgr.ctx;
  const bounds = canvasMgr._camBounds;
  const debugMode = Boolean(opts.debugMode);
  const selfWeaponHud = opts.selfWeaponHud || null;
  const mouseWorld = opts.mouseWorld || null;

  // 1. Particles (optional when rendered earlier before bloom pass)
  if (!opts.skipParticles) {
    renderCoopParticles(canvasMgr, particles);
  }

  // 2. Bush & Oak Tree Canopies (dense bushes, then semi-transparent tree leaves above tanks/bullets)
  const shapes = snap.shapes || [];
  if (!opts.skipCanopies) {
    renderCoopCanopies(canvasMgr, snap);
  }

  // 3. Regular Shape Overlays (HP bars — skip full-HP/dying shapes before hydrating)
  const shapeTypes = CONFIG.SHAPES?.types;
  for (let i = 0; i < shapes.length; i++) {
    const s = shapes[i];
    if (s.dy || s.hp == null || s.t === 'oak_tree' || s.t === 'stone' || s.t === 'bush') continue;
    const maxHp = s.mhp ?? shapeTypes?.[s.t]?.hp ?? 1;
    if (s.hp >= maxHp - 0.01) continue;
    if (_isOutsideBounds(bounds, s.x, s.y, (s.r || 24) * 1.8 + 20)) continue;
    _hydrateShapeAdapter(s).drawOverlays(ctx);
  }

  // 4. AI Ally Overlays (name, HP bar, dash ring, speech bubble)
  const allies = snap.allies || [];
  for (let i = 0; i < allies.length; i++) {
    const a = allies[i];
    if (!a || a.dead || a.destroyed) continue;
    if (_isOutsideBounds(bounds, a.x, a.y, (a.r || 25) * 4.5 + 160)) continue;
    drawTankOverlays(canvasMgr, _hydrateTankAdapter(a, false), {
      isHuman: false,
      isSelf: false,
      debugMode
    });
  }

  // 5. Enemy & Boss Overlays (dash ring, reload bar, HP bar, speech bubble)
  const enemies = snap.enemies || [];
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    const pad = (e.r || 30) * 3.0 + 40;
    if (_isOutsideBounds(bounds, e.x, e.y, pad)) continue;
    const enemyView = _hydrateEnemyAdapter(e);
    enemyView.drawOverlays(ctx);
    if (debugMode && enemyView.isBoss && !enemyView.isDying) {
      if ((enemyView.sides || 0) >= 3) {
        canvasMgr.drawDebugPolygon(
          enemyView.x,
          enemyView.y,
          enemyView.radius,
          enemyView.sides,
          (enemyView.angle || 0) + (enemyView.config?.bodyAngleOffset || 0),
          '#ff0055'
        );
      } else {
        canvasMgr.drawDebugCircle(enemyView.x, enemyView.y, enemyView.radius, '#ff0055');
      }
    }
  }

  // 6. Human Player Overlays (dash arc for self, name, HP bar, dash ring, debug hitboxes)
  const players = snap.players || [];
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (!p || p.spec || p.dead || p.destroyed) continue;
    const isSelf = p.id === selfId;
    if (!isSelf && _isOutsideBounds(bounds, p.x, p.y, (p.r || 25) * 4.5 + 160)) continue;
    drawTankOverlays(canvasMgr, _hydrateTankAdapter(p, true), {
      isHuman: true,
      isSelf,
      debugMode,
      dashHud: isSelf ? selfWeaponHud : null,
      mouseWorld: isSelf ? mouseWorld : null
    });
  }

  // 7. Downed / Revive Indicator Rings (players & allies)
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (p && p.dn && !p.spec && !p.dy && !p.dead) {
      const label = p.id === selfId ? 'YOU' : String(p.name || 'PILOT').toUpperCase();
      drawUnitDownedRing(ctx, _hydrateTankAdapter(p, true), label);
    }
  }
  for (let i = 0; i < allies.length; i++) {
    const a = allies[i];
    if (a && a.dn && !a.dy && !a.dead) {
      drawUnitDownedRing(ctx, _hydrateTankAdapter(a, false), String(a.name || 'ALLY').toUpperCase());
    }
  }
}

export function getSpectatableTargets(snap, selfId) {
  if (!snap || !Array.isArray(snap.players)) return [];
  const standing = [];
  const downed = [];

  for (let i = 0; i < snap.players.length; i++) {
    const p = snap.players[i];
    if (!p || p.id === selfId || p.spec || p.dy) continue;
    const entry = {
      id: p.id,
      name: p.name,
      x: p.x,
      y: p.y,
      hp: p.hp,
      maxHp: p.mhp,
      activeChassis: p.ch,
      isDowned: Boolean(p.dn),
      isHost: Boolean(p.isHost)
    };
    if (p.dn) downed.push(entry);
    else standing.push(entry);
  }

  return standing.length > 0 ? standing : downed;
}

export function getActiveBossViews(snap) {
  if (!snap || !Array.isArray(snap.enemies)) return [];
  const out = [];
  for (let i = 0; i < snap.enemies.length; i++) {
    const e = snap.enemies[i];
    if (!e || !e.ib || e.dy || e.hp <= 0) continue;
    out.push({
      unitId: e.id,
      archetypeKey: e.k,
      config: CONFIG.ENEMIES?.[e.k] || { name: 'Boss' },
      hp: e.hp,
      maxHp: e.mhp,
      x: e.x,
      y: e.y,
      radius: e.r || 150,
      color: e.c,
      stroke: e.sc
    });
  }
  return out;
}

export function getLastEnemyViews(snap) {
  if (!snap || !snap.le || snap.isBreak || snap.isPreWaveBriefing || !Array.isArray(snap.enemies)) return [];
  const out = [];
  for (let i = 0; i < snap.enemies.length; i++) {
    const e = snap.enemies[i];
    if (!e || e.ib || e.ibm || e.ibd || e.dy || (e.hp !== undefined && e.hp <= 0)) continue;
    out.push({
      unitId: e.id,
      archetypeKey: e.k,
      config: CONFIG.ENEMIES?.[e.k] || { name: 'Enemy' },
      hp: e.hp,
      maxHp: e.mhp,
      x: e.x,
      y: e.y,
      radius: e.r || 28,
      color: e.c,
      stroke: e.sc
    });
  }
  return out;
}

export function drawOffscreenTeammatePointers(canvasMgr, camera, snap, selfId) {
  if (!canvasMgr || !canvasMgr.ctx || !snap) return;
  const w = canvasMgr.width;
  const h = canvasMgr.height;
  if (!w || !h) return;

  const targets = [];
  const players = Array.isArray(snap.players) ? snap.players : [];
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (!p || p.id === selfId || p.spec || p.dy) continue;
    targets.push({
      name: p.isHost ? `${p.name || 'Pilot'} [HOST]` : (p.name || 'Pilot'),
      x: p.x,
      y: p.y,
      r: p.r || 25,
      fc: p.fc || '#00b2e1',
      sc: p.sc || '#0083a8',
      dn: Boolean(p.dn),
      rvb: Boolean(p.rvb),
      dnt: p.dnt || 0
    });
  }

  const allies = Array.isArray(snap.allies) ? snap.allies : [];
  for (let i = 0; i < allies.length; i++) {
    const a = allies[i];
    if (!a || a.dead || a.destroyed || a.dy || a.isDying) continue;
    if (!Number.isFinite(a.x) || !Number.isFinite(a.y)) continue;
    const isDowned = Boolean(a.dn || a.isDowned);
    if (!isDowned && a.hp !== undefined && a.hp <= 0) continue;
    const rawName = String(a.name || 'Ally').slice(0, 12);
    targets.push({
      name: `${rawName} [AI]`,
      x: a.x,
      y: a.y,
      r: a.r || a.radius || 25,
      fc: a.fc || a.fillColor || '#00b2e1',
      sc: a.sc || a.strokeColor || '#0083a8',
      dn: isDowned,
      rvb: Boolean(a.rvb || a.isBeingRevived),
      dnt: a.dnt ?? a.downedTimer ?? 0
    });
  }

  if (targets.length === 0) return;

  const ctx = canvasMgr.ctx;
  const dpr = canvasMgr.dpr || 1;
  const zoom = camera?.zoom || 0.85;
  const camX = camera?.x || 0;
  const camY = camera?.y || 0;
  const halfW = w * 0.5;
  const halfH = h * 0.5;
  const padX = Math.min(40, w * 0.12);
  const padY = Math.min(40, h * 0.12);
  const placedLabels = [];
  const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.01);

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.font = "900 12px 'Exo 2', sans-serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < targets.length; i++) {
    const t = targets[i];
    const sx = (t.x - camX) * zoom + halfW;
    const sy = (t.y - camY) * zoom + halfH;
    const sr = t.r * zoom;

    if (
      sx >= -sr * 0.25 &&
      sx <= w + sr * 0.25 &&
      sy >= -sr * 0.25 &&
      sy <= h + sr * 0.25
    ) {
      continue;
    }

    const dx = sx - halfW;
    const dy = sy - halfH;
    const screenDist = Math.hypot(dx, dy);
    if (screenDist < 1) continue;

    const ux = dx / screenDist;
    const uy = dy / screenDist;
    const angle = Math.atan2(uy, ux);

    const tx = Math.abs(ux) > 1e-6 ? ((ux > 0 ? (w - padX - halfW) : (padX - halfW)) / ux) : Infinity;
    const ty = Math.abs(uy) > 1e-6 ? ((uy > 0 ? (h - padY - halfH) : (padY - halfH)) / uy) : Infinity;
    const clampScale = Math.min(tx, ty);
    const px = halfW + ux * clampScale;
    const py = halfH + uy * clampScale;

    let fillColor = t.fc;
    let strokeColor = t.sc || '#0e1116';
    if (t.dn) {
      if (t.rvb) {
        fillColor = '#34d399';
        strokeColor = '#065f46';
      } else {
        fillColor = pulse > 0.5 ? '#ef4444' : '#f87171';
        strokeColor = '#7f1d1d';
      }
    }

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(angle);

    ctx.beginPath();
    ctx.moveTo(13, 0);
    ctx.lineTo(-9, -9.5);
    ctx.lineTo(-5, 0);
    ctx.lineTo(-9, 9.5);
    ctx.closePath();

    ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = -2;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = applyCanvasFill(ctx, fillColor, 0, 0, 12);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = applyCanvasStroke(ctx, fillColor, strokeColor, 0, 0, 12);
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    const worldDist = Math.hypot(t.x - camX, t.y - camY);
    const distM = Math.max(1, Math.round(worldDist / 50));
    const baseName = String(t.name || 'Pilot').slice(0, 16);
    const labelText = t.dn
      ? (t.rvb ? `${baseName} · REV` : `${baseName} · DOWN ${Math.ceil(t.dnt)}s`)
      : `${baseName} · ${distM}m`;

    const textW = ctx.measureText(labelText).width;
    const halfLabelW = textW * 0.5 + 6;
    let lx = Math.max(halfLabelW + 8, Math.min(w - halfLabelW - 8, px - ux * 28));
    let ly = Math.max(20, Math.min(h - 20, py - uy * 24));

    for (let attempt = 0; attempt < 4; attempt++) {
      let overlaps = false;
      for (let j = 0; j < placedLabels.length; j++) {
        const box = placedLabels[j];
        if (Math.abs(lx - box.x) < (halfLabelW + box.hw) && Math.abs(ly - box.y) < 16) {
          overlaps = true;
          break;
        }
      }
      if (!overlaps) break;
      ly = ly > halfH ? Math.max(20, ly - 18) : Math.min(h - 20, ly + 18);
    }
    placedLabels.push({ x: lx, y: ly, hw: halfLabelW });

    ctx.lineWidth = 3.6;
    ctx.strokeStyle = 'rgba(12, 16, 24, 0.92)';
    ctx.lineJoin = 'round';
    ctx.strokeText(labelText, lx, ly);
    ctx.fillStyle = t.dn ? (t.rvb ? '#6ee7b7' : '#fca5a5') : '#ffffff';
    ctx.fillText(labelText, lx, ly);
  }

  ctx.restore();
}

export function drawOffscreenBossPointers(canvasMgr, camera, bosses = []) {
  if (!canvasMgr || !canvasMgr.ctx || !Array.isArray(bosses) || bosses.length === 0) return;
  const w = canvasMgr.width;
  const h = canvasMgr.height;
  if (!w || !h) return;

  const ctx = canvasMgr.ctx;
  const dpr = canvasMgr.dpr || 1;
  const zoom = camera?.zoom || 0.85;
  const camX = camera?.x || 0;
  const camY = camera?.y || 0;
  const halfW = w * 0.5;
  const halfH = h * 0.5;
  const padX = Math.min(48, w * 0.12);
  const padY = Math.min(48, h * 0.12);
  const placedLabels = [];
  const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.007);

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.font = "900 12px 'Exo 2', sans-serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < bosses.length; i++) {
    const b = bosses[i];
    if (!b || b.dead || b.destroyed || b.isDying || (b.hp !== undefined && b.hp <= 0)) continue;
    if (!Number.isFinite(b.x) || !Number.isFinite(b.y)) continue;
    const cfg = b.config || CONFIG.ENEMIES?.[b.archetypeKey] || {};
    const bossKey = String(b.archetypeKey || b.k || cfg.key || '').toLowerCase();
    const rawBossName = String(cfg.name || b.name || '').toLowerCase();
    if (cfg.hideBossPointer || bossKey === 'mirage' || rawBossName === 'mirage') continue;

    const sx = (b.x - camX) * zoom + halfW;
    const sy = (b.y - camY) * zoom + halfH;
    const sr = (b.radius || b.r || 150) * zoom;

    if (
      sx >= -sr * 0.35 &&
      sx <= w + sr * 0.35 &&
      sy >= -sr * 0.35 &&
      sy <= h + sr * 0.35
    ) {
      continue;
    }

    const dx = sx - halfW;
    const dy = sy - halfH;
    const screenDist = Math.hypot(dx, dy);
    if (screenDist < 1) continue;

    const ux = dx / screenDist;
    const uy = dy / screenDist;
    const angle = Math.atan2(uy, ux);

    const tx = Math.abs(ux) > 1e-6 ? ((ux > 0 ? (w - padX - halfW) : (padX - halfW)) / ux) : Infinity;
    const ty = Math.abs(uy) > 1e-6 ? ((uy > 0 ? (h - padY - halfH) : (padY - halfH)) / uy) : Infinity;
    const clampScale = Math.min(tx, ty);
    const px = halfW + ux * clampScale;
    const py = halfH + uy * clampScale;

    const fillColor = b.color || cfg.color || '#f14e54';
    const strokeColor = b.stroke || cfg.stroke || '#7f1d1d';
    const bossName = String(cfg.name || b.name || 'Boss').toUpperCase().slice(0, 18);

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(angle);
    const arrowScale = 1 + pulse * 0.08;
    ctx.scale(arrowScale, arrowScale);

    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-11, -12.5);
    ctx.lineTo(-5.5, 0);
    ctx.lineTo(-11, 12.5);
    ctx.closePath();

    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = -2;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = fillColor;
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.lineWidth = 3.0;
    ctx.strokeStyle = strokeColor;
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.lineWidth = 1.25;
    ctx.strokeStyle = 'rgba(12, 16, 24, 0.88)';
    ctx.stroke();
    ctx.restore();

    const worldDist = Math.hypot(b.x - camX, b.y - camY);
    const distM = Math.max(1, Math.round(worldDist / 50));
    const labelText = `${bossName} · ${distM}m`;

    const textW = ctx.measureText(labelText).width;
    const halfLabelW = textW * 0.5 + 8;
    let lx = Math.max(halfLabelW + 8, Math.min(w - halfLabelW - 8, px - ux * 34));
    let ly = Math.max(22, Math.min(h - 22, py - uy * 28));

    for (let attempt = 0; attempt < 4; attempt++) {
      let overlaps = false;
      for (let j = 0; j < placedLabels.length; j++) {
        const box = placedLabels[j];
        if (Math.abs(lx - box.x) < (halfLabelW + box.hw) && Math.abs(ly - box.y) < 18) {
          overlaps = true;
          break;
        }
      }
      if (!overlaps) break;
      ly = ly > halfH ? Math.max(22, ly - 18) : Math.min(h - 22, ly + 18);
    }
    placedLabels.push({ x: lx, y: ly, hw: halfLabelW });

    ctx.lineWidth = 3.8;
    ctx.strokeStyle = 'rgba(12, 16, 24, 0.94)';
    ctx.lineJoin = 'round';
    ctx.strokeText(labelText, lx, ly);
    ctx.fillStyle = '#fde68a';
    ctx.fillText(labelText, lx, ly);
  }

  ctx.restore();
}

export function drawOffscreenLastEnemyPointers(canvasMgr, camera, enemies = []) {
  if (!canvasMgr || !canvasMgr.ctx || !Array.isArray(enemies) || enemies.length === 0) return;
  const w = canvasMgr.width;
  const h = canvasMgr.height;
  if (!w || !h) return;

  const ctx = canvasMgr.ctx;
  const dpr = canvasMgr.dpr || 1;
  const zoom = camera?.zoom || 0.85;
  const camX = camera?.x || 0;
  const camY = camera?.y || 0;
  const halfW = w * 0.5;
  const halfH = h * 0.5;
  const padX = Math.min(44, w * 0.11);
  const padY = Math.min(44, h * 0.11);
  const placedLabels = [];
  const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.008);

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.font = "900 11px 'Exo 2', sans-serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i];
    if (!e || e.dead || e.destroyed || e.isDying || e.dy || e.isBoss || e.ib || e.isBossMinion || e.ibm || e.isBossDrone || e.ibd) continue;
    if (e.hp !== undefined && e.hp <= 0) continue;
    if (!Number.isFinite(e.x) || !Number.isFinite(e.y)) continue;

    const sx = (e.x - camX) * zoom + halfW;
    const sy = (e.y - camY) * zoom + halfH;
    const sr = (e.radius || e.r || 28) * zoom;

    if (
      sx >= -sr * 0.5 &&
      sx <= w + sr * 0.5 &&
      sy >= -sr * 0.5 &&
      sy <= h + sr * 0.5
    ) {
      continue;
    }

    const dx = sx - halfW;
    const dy = sy - halfH;
    const screenDist = Math.hypot(dx, dy);
    if (screenDist < 1) continue;

    const ux = dx / screenDist;
    const uy = dy / screenDist;
    const angle = Math.atan2(uy, ux);

    const tx = Math.abs(ux) > 1e-6 ? ((ux > 0 ? (w - padX - halfW) : (padX - halfW)) / ux) : Infinity;
    const ty = Math.abs(uy) > 1e-6 ? ((uy > 0 ? (h - padY - halfH) : (padY - halfH)) / uy) : Infinity;
    const clampScale = Math.min(tx, ty);
    const px = halfW + ux * clampScale;
    const py = halfH + uy * clampScale;

    const cfg = e.config || CONFIG.ENEMIES?.[e.archetypeKey || e.k] || {};
    const fillColor = e.color || e.c || cfg.color || '#f14e54';
    const strokeColor = e.stroke || e.sc || cfg.stroke || '#991b1b';
    const enemyName = String(cfg.name || e.name || 'Enemy').toUpperCase().slice(0, 14);

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(angle);
    const arrowScale = 1 + pulse * 0.06;
    ctx.scale(arrowScale, arrowScale);

    ctx.beginPath();
    ctx.moveTo(14.5, 0);
    ctx.lineTo(-9, -9.5);
    ctx.lineTo(-4.5, 0);
    ctx.lineTo(-9, 9.5);
    ctx.closePath();

    ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = -1.5;
    ctx.shadowOffsetY = 2.5;
    ctx.fillStyle = fillColor;
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = strokeColor;
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.lineWidth = 1.15;
    ctx.strokeStyle = 'rgba(12, 16, 24, 0.88)';
    ctx.stroke();
    ctx.restore();

    const worldDist = Math.hypot(e.x - camX, e.y - camY);
    const distM = Math.max(1, Math.round(worldDist / 50));
    const labelText = `${enemyName} · ${distM}m`;

    const textW = ctx.measureText(labelText).width;
    const halfLabelW = textW * 0.5 + 7;
    let lx = Math.max(halfLabelW + 8, Math.min(w - halfLabelW - 8, px - ux * 30));
    let ly = Math.max(20, Math.min(h - 20, py - uy * 24));

    for (let attempt = 0; attempt < 4; attempt++) {
      let overlaps = false;
      for (let j = 0; j < placedLabels.length; j++) {
        const box = placedLabels[j];
        if (Math.abs(lx - box.x) < (halfLabelW + box.hw) && Math.abs(ly - box.y) < 16) {
          overlaps = true;
          break;
        }
      }
      if (!overlaps) break;
      ly = ly > halfH ? Math.max(20, ly - 16) : Math.min(h - 20, ly + 16);
    }
    placedLabels.push({ x: lx, y: ly, hw: halfLabelW });

    ctx.lineWidth = 3.5;
    ctx.strokeStyle = 'rgba(12, 16, 24, 0.94)';
    ctx.lineJoin = 'round';
    ctx.strokeText(labelText, lx, ly);
    ctx.fillStyle = '#fecaca';
    ctx.fillText(labelText, lx, ly);
  }

  ctx.restore();
}
