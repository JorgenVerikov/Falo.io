/**
 * FALO.IO — CUSTOM TANK EDITOR SCHEMA, COMPILER, DECOMPILER & CODE EXPORT
 * Manages personal armory custom tanks, compiles them into live CONFIG.CHASSIS entries,
 * decompiles built-in tanks for editing, and encodes/decodes shareable tank codes.
 */

import { CONFIG, computeStrokeColor, createBarrelTurret } from './config.js';
import { getCustomChassisModel } from './realTanks/shared.js';
import { decomposeOtherworldModelToParts } from './realTanks/decomposeToParts.js';
import { WEAPON_TYPE } from '../config/weapons.config.js';

export const EDITOR_COLOR_SWATCHES = [
  '#ffffff', '#d4d4d8', '#b4b4bc', '#999999', '#555555', '#333333',
  '#f14e54', '#b91c1c', '#fb7185', '#f59e0b', '#a16207', '#ffe869',
  '#88e33c', '#22c55e', '#34d399', '#15803d', '#38bdf8', '#0d9488',
  '#00b2e1', '#4f46e5', '#818cf8', '#a855f7', '#6b21a8', '#ec4899'
];

export const NECROMANCY_SHAPES = [
  { key: 'egg', label: 'Egg', sides: 0, color: '#d4d4d8', stroke: '#a1a1aa', stackLayers: 1, small: true },
  { key: 'square', label: 'Square', sides: 4, color: '#ffe869', stroke: '#caba4d', angle: Math.PI / 4, stackLayers: 1 },
  { key: 'triangle', label: 'Triangle', sides: 3, color: '#fc7677', stroke: '#cc5e5e', angle: 0, stackLayers: 1 },
  { key: 'pentagon', label: 'Pentagon', sides: 5, color: '#768dfc', stroke: '#5e71cc', angle: -Math.PI / 2, stackLayers: 1 },
  { key: 'hexagon', label: 'Hexagon', sides: 6, color: '#35c5db', stroke: '#2894a4', angle: 0, stackLayers: 1 },
  { key: 'heptagon', label: 'Heptagon', sides: 7, color: '#DE78AE', stroke: '#D24795', angle: -Math.PI / 2, stackLayers: 1 },
  { key: 'octagon', label: 'Octagon', sides: 8, color: '#87A1E3', stroke: '#466DD3', angle: Math.PI / 8, stackLayers: 1 }
];

export const STAT_CAP_KEYS = [
  { key: 'regenRate', label: 'Health Regen', color: '#f0b58e' },
  { key: 'maxHp', label: 'Max Health', color: '#eb64d8' },
  { key: 'bodyDamage', label: 'Body Damage', color: '#8f61f2' },
  { key: 'shellSpeed', label: 'Bullet Speed', color: '#5b8fed' },
  { key: 'shellPenetration', label: 'Bullet Penetration', color: '#f5d450' },
  { key: 'shellDamage', label: 'Bullet Damage', color: '#ea5454' },
  { key: 'reloadSpeed', label: 'Reload', color: '#88e33c' },
  { key: 'moveSpeed', label: 'Movement Speed', color: '#4be3e3' }
];

export const TIER_LEVEL_MAP = {
  1: 1,
  2: 15,
  3: 30,
  4: 45,
  5: 60,
  6: 75
};

// Editor uses 50 = base body diameter (radius 25), and barrel length ~96 = game length 48 (2x scale)
export const EDITOR_TO_GAME_SCALE = 0.5;
export const GAME_TO_EDITOR_SCALE = 2.0;

export const FIREPOWER_LIMIT_PER_SEC = 120;
export const FIREPOWER_LIMIT_IN_AIR = 250;

const _builtInUpgradesFromSnapshot = new Map();
const _registeredCustomKeys = new Set();

function clamp(v, min, max) {
  const n = Number(v);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function roundNum(v, decimals = 2) {
  const f = Math.pow(10, decimals);
  return Math.round((Number(v) || 0) * f) / f;
}

export function sanitizeTankId(raw, fallback = 'custom_tank') {
  const cleaned = String(raw || '')
    .trim()
    .replace(/^#+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40);
  if (!cleaned) return fallback;
  return cleaned;
}

export function makeUniqueId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

export const PROJECTILE_EDITOR_RADIUS = 44;

export function getProjectileEffectiveShape(proj) {
  if (!proj) return { sides: 0, isStar: false };
  const mode = proj.shapeMode === 'custom' ? 'custom' : 'default';
  if (mode === 'custom') {
    const sides = clamp(Math.round(Number(proj.sides) || 0), 0, 16);
    return { sides: (sides === 1 || sides === 2) ? 3 : sides, isStar: Boolean(proj.isStar) && sides >= 3 };
  }
  if (proj.kind === 'drone') return { sides: 3, isStar: false };
  if (proj.kind === 'trap') return { sides: 3, isStar: true };
  return { sides: 0, isStar: false };
}

export function createDefaultProjectile(kind = 'bullet', name = null) {
  const safeKind = ['bullet', 'drone', 'trap'].includes(kind) ? kind : 'bullet';
  const defaultName = name || (safeKind === 'drone' ? 'Drone' : safeKind === 'trap' ? 'Trap' : 'Bullet');
  return {
    id: makeUniqueId('proj'),
    name: defaultName,
    kind: safeKind,
    shapeMode: 'default', // 'default' ('As usual for the kind') | 'custom' ('Its own')
    sides: safeKind === 'drone' ? 3 : (safeKind === 'trap' ? 3 : 0),
    isStar: safeKind === 'trap',
    sameColorAsBody: true,
    color: '#00b2e1',
    spinSpeed: 0, // degrees per tick (at 60 ticks/sec)
    droneStyle: 'standard', // 'standard' (Overlord) | 'swarm' (Battleship)
    droneBehavior: {
      followsCursor: true,
      rightClickRepels: true,
      keepsDistance: false // Factory minion behavior
    },
    maxDrones: safeKind === 'drone' ? 4 : 4,
    isAutoDrone: false,
    trapDrag: safeKind === 'trap' ? 4.5 : 4.5,
    burst: {
      onRightClick: false,
      onDestroy: false,
      onExpire: false
    },
    layers: [
      { id: '__body__', kind: 'body', name: 'Body' }
    ]
  };
}

export const CANNON_SYSTEM_TYPES = [
  { key: WEAPON_TYPE.READY_RACK, label: 'Ready Rack (Magazine)', desc: 'Stores rounds in the barrel and refills them over time.' },
  { key: WEAPON_TYPE.THERMAL, label: 'Thermal (Heat / Overheat)', desc: 'Builds heat per shot; locks out briefly if overheated.' },
  { key: WEAPON_TYPE.COOLDOWN, label: 'Breech (Direct Cooldown)', desc: 'Single-shot breech reload with no magazine or heat bar.' },
  { key: WEAPON_TYPE.ENERGY, label: 'Energy / Charge', desc: 'Draws from an energy pool and supports hold-to-charge shots.' }
];

export const OTHERWORLD_MODEL_OPTIONS = [
  { key: 'vickers', label: 'Vickers 6-Ton' },
  { key: 'pz38t', label: 'Pz.38(t)' },
  { key: 'panzer3', label: 'Panzer III' },
  { key: 'tiger', label: 'Tiger I' },
  { key: 'herrscher', label: 'Herrscher' },
  { key: 'bt7', label: 'BT-7' },
  { key: 't34', label: 'T-34' },
  { key: 'kv1', label: 'KV-1' },
  { key: 'is2', label: 'IS-2' },
  { key: 'm3stuart', label: 'M3 Stuart' },
  { key: 'sherman', label: 'M4 Sherman' },
  { key: 'pershing', label: 'M26 Pershing' },
  { key: 't28', label: 'T28 Super Heavy' },
  { key: 'hago', label: 'Type 95 Ha-Go' },
  { key: 'chiha', label: 'Type 97 Chi-Ha' },
  { key: 'chinu', label: 'Type 3 Chi-Nu' },
  { key: 'chiri', label: 'Type 5 Chi-Ri' },
  { key: 'crusader', label: 'Crusader' },
  { key: 'cromwell', label: 'Cromwell' },
  { key: 'churchill', label: 'Churchill' },
  { key: 'blackprince', label: 'Black Prince' },
  { key: 'gustav', label: 'Schwerer Gustav' }
];

export function createDefaultOtherworldPhysics(model = 'otherworld_blank') {
  return {
    model,
    hullTurnSpeed: 2.35,
    hullTurnAccel: 3.8,
    hullTurnDecel: 6.4,
    turretTurnSpeed: 3.2,
    forwardAccelMult: 1.0,
    reverseSpeedMult: 0.56,
    lateralGrip: 8.5,
    forwardDrag: 2.7,
    neutralTurnMult: 1.12,
    fixedTurretToHull: false,
    gunTraverseLimitDeg: 0,
    hullLengthScale: 1.0,
    hullWidthScale: 1.0,
    hideBlankBasePlate: false,
    hideBlankTracks: false
  };
}

export function createDefaultStandardTurretPart(bodySize = 50) {
  const part = createDefaultPart(1);
  part.id = makeUniqueId('turretcap');
  part.name = 'Standard Turret';
  part.sides = 0;
  part.isStar = false;
  part.size = roundNum(clamp(bodySize * 0.62, 16, 120), 1);
  part.angle = 0;
  part.offsetX = 0;
  part.offsetY = 0;
  part.rotationMode = 'aim';
  part.sameColorAsBody = true;
  part.bodyShade = 0;
  part.color = '#00b2e1';
  part.partType = 'looks';
  part.zOrder = 2;
  return part;
}

/**
 * Translates a historical Otherworld tank model (or the doc's current model)
 * into real, editable body-part layers with Shape Point Editor vertices and
 * reveals all barrels cleanly between the hull and turret layers.
 */
export function convertDocToEditableOtherworldParts(doc, modelKey = null, { replaceExistingDecomposed = true } = {}) {
  if (!doc || typeof doc !== 'object') return false;
  const resolvedModel = (modelKey && modelKey !== 'otherworld_blank')
    ? modelKey
    : ((doc.customModel && doc.customModel !== 'otherworld_blank')
        ? doc.customModel
        : (doc.realTankPhysics?.sourceModel || doc.realTankPhysics?.model || 'tiger'));
  const targetModel = resolvedModel === 'otherworld_blank' ? 'tiger' : resolvedModel;
  const bodySize = Math.max(20, Number(doc.body?.size) || 50);
  const decomposed = decomposeOtherworldModelToParts(targetModel, bodySize);
  if (!decomposed) return false;

  const existingLayers = Array.isArray(doc.layers) ? doc.layers : [];
  const keptNonBody = existingLayers.filter(l => {
    if (!l || l.kind === 'body') return false;
    if (replaceExistingDecomposed && l.kind === 'part' && typeof l.id === 'string' && l.id.startsWith('ow_')) {
      return false;
    }
    return true;
  });

  const bodyLayer = existingLayers.find(l => l && l.kind === 'body') || { id: '__body__', kind: 'body', name: 'Tank body' };
  const otherParts = keptNonBody.filter(l => l.kind === 'part');
  const barrelsAndTurrets = keptNonBody.filter(l => l.kind !== 'part');

  // Reveal all barrels and place top-level barrels cleanly between hull parts (< 0) and turret parts (>= 10)
  let bOrder = 1;
  const topEditableBarrels = [];
  for (const l of barrelsAndTurrets) {
    if (l.kind === 'barrel') {
      l.isModelNativeBarrel = false;
      if (!l.parentId) {
        l.zOrder = bOrder++;
        topEditableBarrels.push(l);
      }
    } else if (l.kind === 'turret') {
      l.zOrder = Math.max(10 + decomposed.turretParts.length + 1, Number(l.zOrder) || 12);
    }
  }

  // Snap top-level editable barrel geometry (never touching combat stats) to exact 1:1 blueprint specs
  const specIndexToBarrel = new Map();
  if (targetModel !== 'gustav' && Array.isArray(decomposed.barrelSpecs) && decomposed.barrelSpecs.length > 0 && topEditableBarrels.length > 0) {
    const sortedBarrels = [...topEditableBarrels].sort((a, b) => (Number(b.length) || 0) - (Number(a.length) || 0));
    const pairCount = Math.min(sortedBarrels.length, decomposed.barrelSpecs.length);
    for (let i = 0; i < pairCount; i++) {
      const b = sortedBarrels[i];
      const spec = decomposed.barrelSpecs[i];
      if (!spec) continue;
      specIndexToBarrel.set(i, b);
      const wb = roundNum(clamp((Number(spec.width) || 20) / 40, 0.08, 4), 2);
      b.gap = roundNum(Number(spec.gap) || 0, 1);
      b.offset = roundNum(Number(spec.offset) || 0, 1);
      b.length = roundNum(Math.max(8, Number(spec.length) || 40), 1);
      b.widthBase = wb;
      b.widthTip = wb;
      b.angle = 0;
      b.customVertices = null;
      if (Number.isFinite(Number(spec.strokeWidth)) && Number(spec.strokeWidth) > 0) {
        b.strokeWidth = roundNum(clamp(Number(spec.strokeWidth), 0.5, 12), 2);
      }
    }
  }

  // Keep any user-added custom parts (like orbit shields or extra armor) on top
  const extraPartsBehind = otherParts.filter(p => (Number(p.zOrder) || 0) <= 0);
  const extraPartsFront = otherParts.filter(p => (Number(p.zOrder) || 0) > 0);
  const nextTurretZStart = Math.max(10, bOrder + 1);
  const zShift = Math.max(0, nextTurretZStart - 10);
  const hullRootId = decomposed.hullParts.find(p => !p.parentId)?.id || null;
  const turretRootId = decomposed.turretParts.find(p => !p.parentId && p._barrelSpecIndex === undefined)?.id || null;
  const barrelAttachCounts = new Map();
  const barrelSubCounts = new Map();
  const barrelDetailCounts = new Map();
  const resolvedZById = new Map();
  let maxUpperZ = nextTurretZStart;

  const turretPartsAdjusted = decomposed.turretParts.map((rawPart) => {
    const p = { ...rawPart };
    const specIdx = p._barrelSpecIndex;
    const drawnBeforeTurretRoot = Boolean(p._drawnBeforeTurretRoot);
    const barrelSubParentId = p._barrelSubParentId || null;
    const barrelChildOfId = p._barrelChildOfId || null;
    delete p._barrelSpecIndex;
    delete p._drawnBeforeTurretRoot;
    delete p._barrelSubParentId;
    delete p._barrelChildOfId;

    if (specIdx !== undefined && specIdx !== null) {
      const matchedBarrel = specIndexToBarrel.get(specIdx) || null;
      if (matchedBarrel) {
        if (!barrelSubParentId) {
          p.parentId = matchedBarrel.id;
          p.offsetX = roundNum((Number(p.offsetX) || 0) - (Number(matchedBarrel.gap) || 0), 1);
          p.offsetY = roundNum((Number(p.offsetY) || 0) - (Number(matchedBarrel.offset) || 0), 1);
        }
        if (drawnBeforeTurretRoot) {
          if (barrelSubParentId) {
            const baseZ = resolvedZById.get(barrelSubParentId) ?? ((Number(matchedBarrel.zOrder) || 1) + 0.05);
            const subIdx = (barrelSubCounts.get(barrelSubParentId) || 0) + 1;
            barrelSubCounts.set(barrelSubParentId, subIdx);
            p.zOrder = Number((baseZ + 0.002 * subIdx).toFixed(4));
          } else {
            const bCount = (barrelAttachCounts.get(matchedBarrel.id) || 0) + 1;
            barrelAttachCounts.set(matchedBarrel.id, bCount);
            p.zOrder = Number(((Number(matchedBarrel.zOrder) || 1) + 0.02 * bCount).toFixed(4));
          }
        } else {
          p.zOrder = Number(((Number(p.zOrder) || 10) + zShift).toFixed(4));
        }
      } else {
        // Fallback if barrel was removed before re-converting: attach cleanly to Turret or Hull Body
        if (!barrelSubParentId) {
          const fallbackRoot = turretRootId
            ? decomposed.turretParts.find(x => x.id === turretRootId)
            : decomposed.hullParts.find(x => x.id === hullRootId);
          if (fallbackRoot) {
            p.parentId = fallbackRoot.id;
            p.offsetX = roundNum((Number(p.offsetX) || 0) - (Number(fallbackRoot.offsetX) || 0), 1);
            p.offsetY = roundNum((Number(p.offsetY) || 0) - (Number(fallbackRoot.offsetY) || 0), 1);
          }
        }
        p.zOrder = Number(((Number(p.zOrder) || 10) + zShift).toFixed(4));
      }
      resolvedZById.set(p.id, p.zOrder);
      if (p.zOrder > maxUpperZ) maxUpperZ = p.zOrder;
      return p;
    }

    if (barrelChildOfId && resolvedZById.has(barrelChildOfId)) {
      const parentZ = resolvedZById.get(barrelChildOfId);
      const di = (barrelDetailCounts.get(barrelChildOfId) || 0) + 1;
      barrelDetailCounts.set(barrelChildOfId, di);
      p.zOrder = Number((parentZ + 0.001 * di).toFixed(4));
      resolvedZById.set(p.id, p.zOrder);
      if (p.zOrder > maxUpperZ) maxUpperZ = p.zOrder;
      return p;
    }

    p.zOrder = Number(((Number(p.zOrder) || 10) + zShift).toFixed(4));
    resolvedZById.set(p.id, p.zOrder);
    if (p.zOrder > maxUpperZ) maxUpperZ = p.zOrder;
    return p;
  });

  for (const l of barrelsAndTurrets) {
    if (l.kind === 'turret') {
      l.zOrder = Math.max(Math.ceil(maxUpperZ) + 2, Number(l.zOrder) || 12);
    }
  }

  doc.customModel = 'otherworld_blank';
  const prevRtp = (doc.realTankPhysics && typeof doc.realTankPhysics === 'object')
    ? doc.realTankPhysics
    : createDefaultOtherworldPhysics(targetModel);
  doc.realTankPhysics = {
    ...prevRtp,
    model: 'otherworld_blank',
    sourceModel: targetModel,
    hideBlankBasePlate: true,
    hideBlankTracks: true,
    hullLengthScale: Number.isFinite(Number(prevRtp.hullLengthScale)) ? Number(prevRtp.hullLengthScale) : 1.0,
    hullWidthScale: Number.isFinite(Number(prevRtp.hullWidthScale)) ? Number(prevRtp.hullWidthScale) : 1.0,
    fixedTurretToHull: prevRtp.fixedTurretToHull !== undefined ? Boolean(prevRtp.fixedTurretToHull) : decomposed.isFixedCasemate
  };

  doc.layers = [
    ...decomposed.hullParts,
    ...extraPartsBehind,
    bodyLayer,
    ...barrelsAndTurrets,
    ...turretPartsAdjusted,
    ...extraPartsFront
  ];
  return true;
}

function deepCloneObj(val) {
  if (!val || typeof val !== 'object') return null;
  try {
    return JSON.parse(JSON.stringify(val));
  } catch {
    return null;
  }
}

export function createDefaultBarrelCannon(maxRack = 3) {
  return {
    type: WEAPON_TYPE.READY_RACK, // READY_RACK | THERMAL | COOLDOWN | ENERGY
    // Ready Rack
    maxRack,
    refillSpeed: 1.35,
    refillSec: null,
    minRefillSec: null,
    // Thermal / Heat
    heatPerShot: 5,
    coolRate: 16,
    overheatLockoutTime: 2.0,
    // Energy / Charge
    maxEnergy: 100,
    costPerShot: 50,
    rechargeRate: 7.5,
    rechargeDelaySec: 1.6,
    minRechargeDelaySec: null,
    chargeWeapon: false,
    chargeDurationSec: 2.35,
    minChargeDurationSec: null,
    minChargeCostRatio: 0.1,
    chargeScale: {
      minDamageMult: 0.35,
      maxDamageMult: 2.4,
      minPenMult: 0.35,
      maxPenMult: 2.2,
      minSpeedMult: 0.45,
      maxSpeedMult: 1.55,
      minSizeMult: 0.42,
      maxSizeMult: 1.5,
      minRecoilMult: 0.35,
      maxRecoilMult: 1.4
    }
  };
}

export function createDefaultBarrelMechanics() {
  return {
    isHealing: false,
    hidden: false,
    drawAboveTank: false,
    mountOnHull: false,
    bulletSpeedJitter: 0,
    barrelRecoilAmount: null,
    barrelRecoilDecay: null,
    rotaryIndex: null,
    rotaryDrum: false,
    muzzleFlash: {
      enabled: false,
      kind: 'cannon',
      muzzleBrake: false
    },
    isSatellite: false,
    manualDroneSpawn: false,
    droneLifetimePenScale: null,
    maxDronesForType: null,
    droneGroup: null,
    wave: {
      enabled: false,
      minWavelength: 110,
      maxWavelength: 660,
      wavelengthScale: 1,
      amplitudeRatio: 0.16,
      minAmplitude: 20,
      maxAmplitude: 86,
      defaultPolarity: 1
    },
    boomerang: {
      enabled: false,
      maxRange: 840,
      minHoverSec: 0.16,
      maxHoverSec: 0.5,
      speedLifeDecay: 0.28
    },
    chainBounce: {
      enabled: false,
      unlimitedBounces: true,
      minRange: 360,
      maxRange: 540,
      speedBoost: 1.16,
      minBounceSpeed: 620,
      maxSpeedMult: 1.9,
      damageRetain: 0.94,
      minDamageRatio: 0.45,
      penDrainMult: 0.22
    },
    setTrap: {
      enabled: false,
      clingDuration: 2.4,
      maxRange: 760,
      cursorAnchor: false,
      turnRate: null,
      maxActive: null,
      group: null
    },
    mergeTraps: {
      enabled: false,
      maxLevel: 10,
      radiusGrowth: 0.72,
      damageGrowth: 0.28
    },
    trapAutoTurret: {
      enabled: false,
      autoRange: 380,
      autoFov: 360,
      turnSpeed: 9.5,
      damage: 0.19,
      penetration: 0.26,
      bulletSpeed: 0.88,
      bulletRadius: 4,
      fireRateTicks: 92,
      lifetime: 1.15,
      widthScale: 0.42,
      frontWidthScale: 0.42,
      lengthScale: 0.88,
      mountRadiusScale: 0.36,
      hideMount: false,
      layer: 1,
      recoilDistance: 2.6,
      maxRecoilRatio: 0.22,
      shotKick: 0,
      strokeWidth: 2.2
    },
    splitShot: {
      enabled: false,
      onDestroy: true,
      onExpire: true,
      onRightClick: false,
      scaleFromParent: true,
      anglesDeg: [-16, 0, 16],
      damage: 0.5,
      penetration: 0.5,
      bulletSpeed: 0.95,
      bulletSize: 0.65,
      lifetime: 1.0
    },
    missileProfile: null,
    pelletGroups: null,
    bulletCenterProp: null,
    bulletRadiusOverride: null,
    bulletAngleOffset: null,
    lineJoin: null,
    strokeWidth: null,
    extraDroneOptions: null
  };
}

function normalizeBarrelCannon(raw, fallbackReload = 1) {
  const autoRack = Math.max(1, Math.min(30, Math.round(3 / Math.max(0.4, Number(fallbackReload) || 1))));
  const def = createDefaultBarrelCannon(autoRack);
  if (!raw || typeof raw !== 'object') return def;
  const validTypes = [WEAPON_TYPE.READY_RACK, WEAPON_TYPE.THERMAL, WEAPON_TYPE.COOLDOWN, WEAPON_TYPE.ENERGY];
  const type = validTypes.includes(raw.type) ? raw.type : WEAPON_TYPE.READY_RACK;
  const cs = (raw.chargeScale && typeof raw.chargeScale === 'object') ? raw.chargeScale : {};
  return {
    type,
    maxRack: clamp(Math.round(Number(raw.maxRack ?? def.maxRack)), 1, 30),
    refillSpeed: roundNum(clamp(raw.refillSpeed ?? def.refillSpeed, 0.1, 10), 2),
    refillSec: (raw.refillSec !== null && raw.refillSec !== undefined && raw.refillSec !== '')
      ? roundNum(clamp(raw.refillSec, 0.05, 20), 2)
      : null,
    minRefillSec: (raw.minRefillSec !== null && raw.minRefillSec !== undefined && raw.minRefillSec !== '')
      ? roundNum(clamp(raw.minRefillSec, 0.05, 15), 2)
      : null,
    heatPerShot: roundNum(clamp(raw.heatPerShot ?? def.heatPerShot, 0.25, 100), 2),
    coolRate: roundNum(clamp(raw.coolRate ?? def.coolRate, 1, 120), 2),
    overheatLockoutTime: roundNum(clamp(raw.overheatLockoutTime ?? def.overheatLockoutTime, 0.2, 12), 2),
    maxEnergy: roundNum(clamp(raw.maxEnergy ?? def.maxEnergy, 10, 500), 0),
    costPerShot: roundNum(clamp(raw.costPerShot ?? def.costPerShot, 1, 500), 1),
    rechargeRate: roundNum(clamp(raw.rechargeRate ?? def.rechargeRate, 0.5, 120), 2),
    rechargeDelaySec: roundNum(clamp(raw.rechargeDelaySec ?? def.rechargeDelaySec, 0, 12), 2),
    minRechargeDelaySec: (raw.minRechargeDelaySec !== null && raw.minRechargeDelaySec !== undefined && raw.minRechargeDelaySec !== '')
      ? roundNum(clamp(raw.minRechargeDelaySec, 0, 10), 2)
      : null,
    chargeWeapon: Boolean(raw.chargeWeapon),
    chargeDurationSec: roundNum(clamp(raw.chargeDurationSec ?? def.chargeDurationSec, 0.2, 10), 2),
    minChargeDurationSec: (raw.minChargeDurationSec !== null && raw.minChargeDurationSec !== undefined && raw.minChargeDurationSec !== '')
      ? roundNum(clamp(raw.minChargeDurationSec, 0.1, 8), 2)
      : null,
    minChargeCostRatio: roundNum(clamp(raw.minChargeCostRatio ?? def.minChargeCostRatio, 0.05, 1), 2),
    chargeScale: {
      minDamageMult: roundNum(clamp(cs.minDamageMult ?? def.chargeScale.minDamageMult, 0.1, 5), 2),
      maxDamageMult: roundNum(clamp(cs.maxDamageMult ?? def.chargeScale.maxDamageMult, 0.2, 10), 2),
      minPenMult: roundNum(clamp(cs.minPenMult ?? def.chargeScale.minPenMult, 0.1, 5), 2),
      maxPenMult: roundNum(clamp(cs.maxPenMult ?? def.chargeScale.maxPenMult, 0.2, 10), 2),
      minSpeedMult: roundNum(clamp(cs.minSpeedMult ?? def.chargeScale.minSpeedMult, 0.1, 5), 2),
      maxSpeedMult: roundNum(clamp(cs.maxSpeedMult ?? def.chargeScale.maxSpeedMult, 0.2, 6), 2),
      minSizeMult: roundNum(clamp(cs.minSizeMult ?? def.chargeScale.minSizeMult, 0.1, 4), 2),
      maxSizeMult: roundNum(clamp(cs.maxSizeMult ?? def.chargeScale.maxSizeMult, 0.2, 5), 2),
      minRecoilMult: roundNum(clamp(cs.minRecoilMult ?? def.chargeScale.minRecoilMult, 0, 5), 2),
      maxRecoilMult: roundNum(clamp(cs.maxRecoilMult ?? def.chargeScale.maxRecoilMult, 0, 6), 2)
    }
  };
}

function normalizeBarrelMechanics(raw) {
  const def = createDefaultBarrelMechanics();
  if (!raw || typeof raw !== 'object') return def;
  const wv = raw.wave || {};
  const bm = raw.boomerang || {};
  const cb = raw.chainBounce || {};
  const st = raw.setTrap || {};
  const mt = raw.mergeTraps || {};
  const tat = raw.trapAutoTurret || {};
  const sp = raw.splitShot || {};
  const anglesDeg = Array.isArray(sp.anglesDeg) && sp.anglesDeg.length > 0
    ? sp.anglesDeg.slice(0, 12).map(a => roundNum(clamp(a, -180, 180), 1))
    : def.splitShot.anglesDeg;
  return {
    isHealing: Boolean(raw.isHealing),
    hidden: Boolean(raw.hidden),
    drawAboveTank: Boolean(raw.drawAboveTank),
    mountOnHull: Boolean(raw.mountOnHull),
    bulletSpeedJitter: roundNum(clamp(raw.bulletSpeedJitter ?? 0, 0, 1), 3),
    barrelRecoilAmount: (raw.barrelRecoilAmount !== null && raw.barrelRecoilAmount !== undefined && raw.barrelRecoilAmount !== '')
      ? roundNum(clamp(raw.barrelRecoilAmount, 0, 40), 2)
      : null,
    barrelRecoilDecay: (raw.barrelRecoilDecay !== null && raw.barrelRecoilDecay !== undefined && raw.barrelRecoilDecay !== '')
      ? roundNum(clamp(raw.barrelRecoilDecay, 1, 100), 2)
      : null,
    rotaryIndex: (raw.rotaryIndex !== null && raw.rotaryIndex !== undefined && raw.rotaryIndex !== '')
      ? clamp(Math.round(Number(raw.rotaryIndex)), 0, 16)
      : null,
    rotaryDrum: Boolean(raw.rotaryDrum),
    muzzleFlash: {
      enabled: Boolean(raw.muzzleFlash?.enabled),
      kind: ['cannon', 'bowCannon', 'mg'].includes(raw.muzzleFlash?.kind) ? raw.muzzleFlash.kind : 'cannon',
      muzzleBrake: Boolean(raw.muzzleFlash?.muzzleBrake)
    },
    isSatellite: Boolean(raw.isSatellite),
    manualDroneSpawn: Boolean(raw.manualDroneSpawn),
    droneLifetimePenScale: (raw.droneLifetimePenScale !== null && raw.droneLifetimePenScale !== undefined && raw.droneLifetimePenScale !== '')
      ? roundNum(clamp(raw.droneLifetimePenScale, 0, 10), 2)
      : null,
    maxDronesForType: (raw.maxDronesForType !== null && raw.maxDronesForType !== undefined && raw.maxDronesForType !== '')
      ? clamp(Math.round(Number(raw.maxDronesForType)), 1, 40)
      : null,
    droneGroup: typeof raw.droneGroup === 'string' && raw.droneGroup.trim() ? raw.droneGroup.trim().slice(0, 32) : null,
    wave: {
      enabled: Boolean(wv.enabled),
      minWavelength: roundNum(clamp(wv.minWavelength ?? def.wave.minWavelength, 20, 1200), 0),
      maxWavelength: roundNum(clamp(wv.maxWavelength ?? def.wave.maxWavelength, 40, 2000), 0),
      wavelengthScale: roundNum(clamp(wv.wavelengthScale ?? def.wave.wavelengthScale, 0.2, 4), 2),
      amplitudeRatio: roundNum(clamp(wv.amplitudeRatio ?? def.wave.amplitudeRatio, 0.02, 1), 3),
      minAmplitude: roundNum(clamp(wv.minAmplitude ?? def.wave.minAmplitude, 2, 300), 0),
      maxAmplitude: roundNum(clamp(wv.maxAmplitude ?? def.wave.maxAmplitude, 5, 500), 0),
      defaultPolarity: Number(wv.defaultPolarity) < 0 ? -1 : 1
    },
    boomerang: {
      enabled: Boolean(bm.enabled),
      maxRange: roundNum(clamp(bm.maxRange ?? def.boomerang.maxRange, 100, 2400), 0),
      minHoverSec: roundNum(clamp(bm.minHoverSec ?? def.boomerang.minHoverSec, 0, 5), 2),
      maxHoverSec: roundNum(clamp(bm.maxHoverSec ?? def.boomerang.maxHoverSec, 0, 6), 2),
      speedLifeDecay: roundNum(clamp(bm.speedLifeDecay ?? def.boomerang.speedLifeDecay, 0, 2), 2)
    },
    chainBounce: {
      enabled: Boolean(cb.enabled),
      unlimitedBounces: cb.unlimitedBounces !== false,
      minRange: roundNum(clamp(cb.minRange ?? def.chainBounce.minRange, 50, 1400), 0),
      maxRange: roundNum(clamp(cb.maxRange ?? def.chainBounce.maxRange, 80, 2000), 0),
      speedBoost: roundNum(clamp(cb.speedBoost ?? def.chainBounce.speedBoost, 0.5, 3), 2),
      minBounceSpeed: roundNum(clamp(cb.minBounceSpeed ?? def.chainBounce.minBounceSpeed, 80, 1600), 0),
      maxSpeedMult: roundNum(clamp(cb.maxSpeedMult ?? def.chainBounce.maxSpeedMult, 1, 5), 2),
      damageRetain: roundNum(clamp(cb.damageRetain ?? def.chainBounce.damageRetain, 0.1, 1.5), 2),
      minDamageRatio: roundNum(clamp(cb.minDamageRatio ?? def.chainBounce.minDamageRatio, 0.05, 1), 2),
      penDrainMult: roundNum(clamp(cb.penDrainMult ?? def.chainBounce.penDrainMult, 0.02, 3), 2)
    },
    setTrap: {
      enabled: Boolean(st.enabled),
      clingDuration: roundNum(clamp(st.clingDuration ?? def.setTrap.clingDuration, 0.1, 15), 2),
      maxRange: roundNum(clamp(st.maxRange ?? def.setTrap.maxRange, 80, 2000), 0),
      cursorAnchor: Boolean(st.cursorAnchor),
      turnRate: (st.turnRate !== null && st.turnRate !== undefined && st.turnRate !== '')
        ? roundNum(clamp(st.turnRate, 0.1, 30), 2)
        : null,
      maxActive: (st.maxActive !== null && st.maxActive !== undefined && st.maxActive !== '')
        ? clamp(Math.round(Number(st.maxActive)), 1, 40)
        : null,
      group: typeof st.group === 'string' && st.group.trim() ? st.group.trim().slice(0, 32) : null
    },
    mergeTraps: {
      enabled: Boolean(mt.enabled),
      maxLevel: clamp(Math.round(Number(mt.maxLevel ?? def.mergeTraps.maxLevel)), 2, 30),
      radiusGrowth: roundNum(clamp(mt.radiusGrowth ?? def.mergeTraps.radiusGrowth, 0.05, 3), 2),
      damageGrowth: roundNum(clamp(mt.damageGrowth ?? def.mergeTraps.damageGrowth, 0.05, 3), 2)
    },
    trapAutoTurret: {
      enabled: Boolean(tat.enabled),
      autoRange: roundNum(clamp(tat.autoRange ?? def.trapAutoTurret.autoRange, 100, 1200), 0),
      autoFov: roundNum(clamp(tat.autoFov ?? def.trapAutoTurret.autoFov, 20, 360), 0),
      turnSpeed: roundNum(clamp(tat.turnSpeed ?? def.trapAutoTurret.turnSpeed, 1, 25), 1),
      damage: roundNum(clamp(tat.damage ?? def.trapAutoTurret.damage, 0.05, 5), 2),
      penetration: roundNum(clamp(tat.penetration ?? def.trapAutoTurret.penetration, 0.05, 5), 2),
      bulletSpeed: roundNum(clamp(tat.bulletSpeed ?? def.trapAutoTurret.bulletSpeed, 0.2, 4), 2),
      bulletRadius: roundNum(clamp(tat.bulletRadius ?? def.trapAutoTurret.bulletRadius, 1.5, 20), 1),
      fireRateTicks: clamp(Math.round(Number(tat.fireRateTicks ?? def.trapAutoTurret.fireRateTicks)), 8, 300),
      lifetime: roundNum(clamp(tat.lifetime ?? def.trapAutoTurret.lifetime, 0.2, 6), 2),
      widthScale: roundNum(clamp(tat.widthScale ?? def.trapAutoTurret.widthScale, 0.15, 2), 2),
      frontWidthScale: roundNum(clamp(tat.frontWidthScale ?? tat.widthScale ?? def.trapAutoTurret.frontWidthScale, 0.15, 2), 2),
      lengthScale: roundNum(clamp(tat.lengthScale ?? def.trapAutoTurret.lengthScale, 0.2, 3), 2),
      mountRadiusScale: roundNum(clamp(tat.mountRadiusScale ?? def.trapAutoTurret.mountRadiusScale, 0.15, 1.2), 2),
      hideMount: Boolean(tat.hideMount),
      layer: clamp(Math.round(Number(tat.layer ?? 1)), -5, 5),
      recoilDistance: roundNum(clamp(tat.recoilDistance ?? def.trapAutoTurret.recoilDistance, 0, 15), 2),
      maxRecoilRatio: roundNum(clamp(tat.maxRecoilRatio ?? def.trapAutoTurret.maxRecoilRatio, 0, 1), 2),
      shotKick: roundNum(clamp(tat.shotKick ?? def.trapAutoTurret.shotKick, 0, 30), 2),
      strokeWidth: roundNum(clamp(tat.strokeWidth ?? def.trapAutoTurret.strokeWidth, 1, 6), 2)
    },
    splitShot: {
      enabled: Boolean(sp.enabled),
      onDestroy: sp.onDestroy !== false,
      onExpire: sp.onExpire !== false,
      onRightClick: Boolean(sp.onRightClick),
      scaleFromParent: sp.scaleFromParent !== false,
      anglesDeg,
      damage: roundNum(clamp(sp.damage ?? def.splitShot.damage, 0.05, 5), 2),
      penetration: roundNum(clamp(sp.penetration ?? def.splitShot.penetration, 0.05, 5), 2),
      bulletSpeed: roundNum(clamp(sp.bulletSpeed ?? def.splitShot.bulletSpeed, 0.2, 4), 2),
      bulletSize: roundNum(clamp(sp.bulletSize ?? def.splitShot.bulletSize, 0.2, 3), 2),
      lifetime: roundNum(clamp(sp.lifetime ?? def.splitShot.lifetime, 0.2, 6), 2)
    },
    missileProfile: (raw.missileProfile && typeof raw.missileProfile === 'object') ? deepCloneObj(raw.missileProfile) : null,
    pelletGroups: Array.isArray(raw.pelletGroups) && raw.pelletGroups.length > 0 ? deepCloneObj(raw.pelletGroups) : null,
    bulletCenterProp: (raw.bulletCenterProp && typeof raw.bulletCenterProp === 'object') ? deepCloneObj(raw.bulletCenterProp) : null,
    bulletRadiusOverride: (raw.bulletRadiusOverride !== null && raw.bulletRadiusOverride !== undefined && raw.bulletRadiusOverride !== '')
      ? roundNum(clamp(raw.bulletRadiusOverride, 1, 80), 2)
      : null,
    bulletAngleOffset: (raw.bulletAngleOffset !== null && raw.bulletAngleOffset !== undefined && raw.bulletAngleOffset !== '')
      ? roundNum(clamp(raw.bulletAngleOffset, -Math.PI * 2, Math.PI * 2), 4)
      : null,
    lineJoin: ['miter', 'round', 'bevel'].includes(raw.lineJoin) ? raw.lineJoin : null,
    strokeWidth: (raw.strokeWidth !== null && raw.strokeWidth !== undefined && raw.strokeWidth !== '')
      ? roundNum(clamp(raw.strokeWidth, 0.5, 16), 2)
      : null,
    extraDroneOptions: (raw.extraDroneOptions && typeof raw.extraDroneOptions === 'object') ? deepCloneObj(raw.extraDroneOptions) : null
  };
}

export function createDefaultTankAbilities() {
  return {
    hasDashAbility: false,
    dashCooldownSec: 4.0,
    isHealing: false,
    selfHealPercentPerSec: 0,
    isContactHealer: false,
    contactHealPerSec: 22,
    contactHealPercentPerSec: 0.06,
    contactHealPowerScale: 4.5,
    secondaryAutoFire: true,
    secondarySpaceFire: true,
    scopeShiftOnly: false,
    rightClickAimLock: false,
    rotaryBarrel: {
      enabled: false,
      barrelCount: 4,
      spinUpTime: 0.85,
      spinDownTime: 1.15,
      fireThreshold: 0.88,
      maxSpinSpeed: 15,
      spinningTurnSpeed: 2.35,
      spreadRadius: 6.8
    },
    satellite: {
      enabled: false,
      maxSatellites: 6,
      minOrbitRadius: 58,
      defaultOrbitRadius: 135,
      maxOrbitRadius: 390,
      expandSpeed: 245,
      contractSpeed: 245,
      orbitAngularSpeed: 2.15,
      spawnEjectTimer: 0.08,
      groups: null
    }
  };
}

export function createDefaultDroneRules() {
  return {
    unlimitedDrones: false,
    manualDroneSpawn: false,
    starterDroneCap: null,
    dronesPerReloadPoint: null,
    maxDronesByReloadPoint: null,
    sequentialDroneSpawn: false,
    passiveDroneRespawn: false,
    baseMaxDrones: null,
    clearDronesOnUpgrade: false,
    droneProfile: null,
    minionBulletProfile: null,
    chassisDroneOptions: null
  };
}

function normalizeTankAbilities(raw) {
  const def = createDefaultTankAbilities();
  if (!raw || typeof raw !== 'object') return def;
  const rb = raw.rotaryBarrel || {};
  const sat = raw.satellite || {};
  return {
    hasDashAbility: Boolean(raw.hasDashAbility),
    dashCooldownSec: roundNum(clamp(raw.dashCooldownSec ?? def.dashCooldownSec, 0.5, 25), 2),
    isHealing: Boolean(raw.isHealing),
    selfHealPercentPerSec: roundNum(clamp(raw.selfHealPercentPerSec ?? 0, 0, 0.35), 4),
    isContactHealer: Boolean(raw.isContactHealer),
    contactHealPerSec: roundNum(clamp(raw.contactHealPerSec ?? def.contactHealPerSec, 0, 250), 1),
    contactHealPercentPerSec: roundNum(clamp(raw.contactHealPercentPerSec ?? def.contactHealPercentPerSec, 0, 0.35), 4),
    contactHealPowerScale: roundNum(clamp(raw.contactHealPowerScale ?? def.contactHealPowerScale, 0, 20), 2),
    secondaryAutoFire: raw.secondaryAutoFire !== false,
    secondarySpaceFire: raw.secondarySpaceFire !== false,
    scopeShiftOnly: Boolean(raw.scopeShiftOnly),
    rightClickAimLock: Boolean(raw.rightClickAimLock),
    rotaryBarrel: {
      enabled: Boolean(rb.enabled),
      barrelCount: clamp(Math.round(Number(rb.barrelCount ?? def.rotaryBarrel.barrelCount)), 2, 12),
      spinUpTime: roundNum(clamp(rb.spinUpTime ?? def.rotaryBarrel.spinUpTime, 0.1, 6), 2),
      spinDownTime: roundNum(clamp(rb.spinDownTime ?? def.rotaryBarrel.spinDownTime, 0.1, 6), 2),
      fireThreshold: roundNum(clamp(rb.fireThreshold ?? def.rotaryBarrel.fireThreshold, 0.1, 1), 2),
      maxSpinSpeed: roundNum(clamp(rb.maxSpinSpeed ?? def.rotaryBarrel.maxSpinSpeed, 1, 40), 1),
      spinningTurnSpeed: roundNum(clamp(rb.spinningTurnSpeed ?? def.rotaryBarrel.spinningTurnSpeed, 0.2, 15), 2),
      spreadRadius: roundNum(clamp(rb.spreadRadius ?? def.rotaryBarrel.spreadRadius, 0, 40), 2)
    },
    satellite: {
      enabled: Boolean(sat.enabled),
      maxSatellites: clamp(Math.round(Number(sat.maxSatellites ?? def.satellite.maxSatellites)), 1, 24),
      minOrbitRadius: roundNum(clamp(sat.minOrbitRadius ?? def.satellite.minOrbitRadius, 20, 400), 0),
      defaultOrbitRadius: roundNum(clamp(sat.defaultOrbitRadius ?? def.satellite.defaultOrbitRadius, 30, 600), 0),
      maxOrbitRadius: roundNum(clamp(sat.maxOrbitRadius ?? def.satellite.maxOrbitRadius, 50, 900), 0),
      expandSpeed: roundNum(clamp(sat.expandSpeed ?? def.satellite.expandSpeed, 20, 800), 0),
      contractSpeed: roundNum(clamp(sat.contractSpeed ?? def.satellite.contractSpeed, 20, 800), 0),
      orbitAngularSpeed: roundNum(clamp(sat.orbitAngularSpeed ?? def.satellite.orbitAngularSpeed, -10, 10), 2),
      spawnEjectTimer: roundNum(clamp(sat.spawnEjectTimer ?? def.satellite.spawnEjectTimer, 0, 2), 2),
      groups: Array.isArray(sat.groups) ? deepCloneObj(sat.groups) : null
    }
  };
}

function normalizeDroneRules(raw) {
  const def = createDefaultDroneRules();
  if (!raw || typeof raw !== 'object') return def;
  return {
    unlimitedDrones: Boolean(raw.unlimitedDrones),
    manualDroneSpawn: Boolean(raw.manualDroneSpawn),
    starterDroneCap: (raw.starterDroneCap !== null && raw.starterDroneCap !== undefined && raw.starterDroneCap !== '')
      ? clamp(Math.round(Number(raw.starterDroneCap)), 0, 40)
      : null,
    dronesPerReloadPoint: (raw.dronesPerReloadPoint !== null && raw.dronesPerReloadPoint !== undefined && raw.dronesPerReloadPoint !== '')
      ? roundNum(clamp(raw.dronesPerReloadPoint, 0, 12), 2)
      : null,
    maxDronesByReloadPoint: Array.isArray(raw.maxDronesByReloadPoint) ? raw.maxDronesByReloadPoint.map(n => Math.max(0, Math.round(Number(n) || 0))) : null,
    sequentialDroneSpawn: Boolean(raw.sequentialDroneSpawn),
    passiveDroneRespawn: Boolean(raw.passiveDroneRespawn),
    baseMaxDrones: (raw.baseMaxDrones !== null && raw.baseMaxDrones !== undefined && raw.baseMaxDrones !== '')
      ? clamp(Math.round(Number(raw.baseMaxDrones)), 0, 40)
      : null,
    clearDronesOnUpgrade: Boolean(raw.clearDronesOnUpgrade),
    droneProfile: (raw.droneProfile && typeof raw.droneProfile === 'object') ? deepCloneObj(raw.droneProfile) : null,
    minionBulletProfile: (raw.minionBulletProfile && typeof raw.minionBulletProfile === 'object') ? deepCloneObj(raw.minionBulletProfile) : null,
    chassisDroneOptions: (raw.chassisDroneOptions && typeof raw.chassisDroneOptions === 'object') ? deepCloneObj(raw.chassisDroneOptions) : null
  };
}

export function createDefaultBarrel(projectileId = null, index = 1) {
  return {
    id: makeUniqueId('barrel'),
    kind: 'barrel',
    name: `Barrel ${index}`,
    parentId: null,
    angle: 0,
    offset: 0,
    pivotX: 0,
    pivotY: 0,
    length: 96,
    widthBase: 1.0,
    widthTip: 1.0,
    gap: 0,
    customVertices: null, // Optional array of [x, y] in editor units when custom point editing is enabled
    sameColorAsBody: false,
    color: '#999999',
    fires: projectileId || 'none', // projectileId | 'none' | 'raised_shapes'
    cannon: createDefaultBarrelCannon(3),
    mechanics: createDefaultBarrelMechanics(),
    stats: {
      damage: 1,
      penetration: 1,
      bulletSpeed: 1,
      bulletSize: 1,
      reload: 1,
      spread: 1,
      recoil: 1,
      knockback: 1,
      launchSpeed: 1,
      bulletsPerShot: 1,
      lifetime: 3,
      fireDelay: 0
    },
    alwaysFire: false,
    rightClickOnly: false,
    fireOnBurst: true
  };
}

export function createDefaultPart(index = 1) {
  return {
    id: makeUniqueId('part'),
    kind: 'part',
    name: `Body part ${index}`,
    parentId: null,
    sides: 3,
    isStar: false,
    size: 30,
    angle: 0,
    pivotX: 0,
    pivotY: 0,
    offsetX: 0,
    offsetY: 0,
    customVertices: null, // Optional array of [x, y] in editor units when custom point editing is enabled
    rotationMode: 'aim', // 'aim' | 'hull' | 'fixed' | 'spin'
    spinSpeed: 90,
    sameColorAsBody: false,
    bodyShade: 0,
    color: '#555555',
    partType: 'looks', // 'looks' | 'hitbox' | 'aura'
    hitbox: {
      damage: 1,
      damageStat: 'bodyDamage',
      knockback: 1,
      hitsGoTo: 'tank', // 'tank' | 'part' | 'nowhere'
      damageTakenPct: 100,
      health: 50,
      healthStat: 'maxHp',
      regenAfter: 10,
      regenStat: 'none',
      showHealthBar: true
    },
    aura: {
      effect: 'damage', // 'damage' | 'heal'
      strength: 1,
      stat: 'bodyDamage',
      opacity: 0.25
    },
    orbitShield: {
      count: 2,
      showRing: true,
      ringRadiusMultiplier: 1.88,
      ringThicknessMultiplier: 0.22,
      ringColor: '#343444',
      ringStroke: '#20202c',
      nodeSides: 6,
      nodeRadiusMultiplier: 0.50,
      nodeColor: '#5c5c64',
      nodeStroke: '#343444',
      nodeAngleOffset: 0,
      spinSpeed: 0.65,
      initialAngle: -Math.PI * 0.75,
      deflectPenetrationDrain: 1.0,
      parryChance: 0.2
    }
  };
}

export function createDefaultOrbitShield(index = 1, bodySize = 50) {
  const part = createDefaultPart(index);
  part.id = makeUniqueId('shield');
  part.name = index > 1 ? `Orbit Shield ${index}` : 'Orbit Shield';
  part.partType = 'orbit_shield';
  part.sides = 6;
  part.size = roundNum(clamp(bodySize * 1.88, 24, 240), 1);
  part.rotationMode = 'spin';
  part.spinSpeed = roundNum((0.65 * 180) / Math.PI, 1);
  part.angle = roundNum((-Math.PI * 0.75 * 180) / Math.PI, 1);
  part.color = '#5c5c64';
  part.sameColorAsBody = false;
  return part;
}

export function createDefaultAutoTurret(projectileId = null, index = 1) {
  return {
    id: makeUniqueId('turret'),
    kind: 'turret',
    isGroup: true,
    name: `Auto Turret ${index}`,
    parentId: null,
    angle: 0,
    pivotX: 0,
    pivotY: 0,
    offsetX: 0,
    offsetY: 0,
    mountSize: 22,
    sameColorAsBody: false,
    color: '#999999',
    uncontrolled: true,
    autoRange: 640,
    autoFov: 360,
    autoTurnSpeed: null,
    mountOnHull: false,
    manualAutoAim: false,
    hideMount: false
  };
}

export function createDefaultAutoTurretGroup(projectileId = null, turretIndex = 1, barrelIndex = 1, zOrder = 2) {
  const turret = createDefaultAutoTurret(projectileId, turretIndex);
  turret.zOrder = zOrder;
  const barrel = createDefaultBarrel(projectileId, barrelIndex);
  barrel.name = `Turret Barrel ${barrelIndex}`;
  barrel.parentId = turret.id;
  barrel.length = 52;
  barrel.widthBase = 0.65;
  barrel.widthTip = 0.65;
  barrel.gap = 0;
  barrel.offset = 0;
  barrel.zOrder = zOrder - 0.1;
  barrel.stats = {
    ...barrel.stats,
    damage: 0.55,
    penetration: 0.65,
    bulletSpeed: 1.0,
    bulletSize: 0.72,
    reload: 1.15,
    spread: 1.0,
    recoil: 0.15,
    knockback: 0.6,
    launchSpeed: 1.0,
    bulletsPerShot: 1,
    lifetime: 2.5,
    fireDelay: 0
  };
  return { turret, barrel };
}

export function createBlankCustomTank(sequenceNumber = 1) {
  const defaultProj = createDefaultProjectile('bullet', 'Bullet');
  const defaultBarrel = createDefaultBarrel(defaultProj.id, 1);
  return {
    version: 1,
    id: `custom_c${sequenceNumber}_${Math.random().toString(36).slice(2, 5)}`,
    tankCodeId: `#C${sequenceNumber}`,
    name: sequenceNumber === 1 ? 'My Tank' : `My Tank ${sequenceNumber}`,
    description: '',
    tier: 1,
    reqLevel: 1,
    upgradesFrom: [],
    upgradesInto: [],
    basedOn: null,
    updatedAt: Date.now(),
    body: {
      sides: 0,
      isStar: false,
      size: 50,
      rotation: 0,
      angle: 0,
      useTeamColor: true,
      teamColor: true,
      color: '#00b2e1'
    },
    stats: {
      moveSpeed: 1,
      fov: 1,
      rightClickScope: false,
      knockback: 1,
      autoRotate: 0,
      baseHealth: 1,
      bodyDamage: 1,
      firingMode: 'auto',
      damageResistance: 0,
      regenMultiplier: 1,
      inCombatRegenDelay: null,
      dragMultiplier: 1,
      turnSpeed: null,
      bodyWeight: null,
      breaksTreesOnContact: false
    },
    abilities: createDefaultTankAbilities(),
    droneRules: createDefaultDroneRules(),
    bodyEmblem: null,
    statLabelOverrides: null,
    chassisWeapon: null,
    hullHitbox: null,
    cameraScopeConfig: null,
    alwaysAutoSpin: false,
    autoSpinSpeed: null,
    necromancy: Object.fromEntries(NECROMANCY_SHAPES.map(s => [s.key, false])),
    invisibility: {
      enabled: false,
      movementReveals: true,
      timeToVanish: 1.3,
      revealDistance: 0,
      hitsToReveal: 7
    },
    maxStatCaps: {
      regenRate: 7,
      maxHp: 7,
      bodyDamage: 7,
      shellSpeed: 7,
      shellPenetration: 7,
      shellDamage: 7,
      reloadSpeed: 7,
      moveSpeed: 7
    },
    projectiles: [defaultProj],
    // Ordered back-to-front draw stack; includes the pinned 'body' sentinel item!
    layers: [
      { ...defaultBarrel, zOrder: -1 },
      { id: '__body__', kind: 'body', name: 'Tank body' }
    ]
  };
}

function normalizeLayerList(rawLayers, projIdSet, defaultProjId, { bodyName = 'Tank body', maxLayers = 48, isProjectileContext = false } = {}) {
  const layers = [];
  const legacyTurretBarrels = [];
  let hasBody = false;
  let barrelNum = 0;
  let partNum = 0;
  let turretNum = 0;

  const list = Array.isArray(rawLayers) ? rawLayers : [];
  for (let i = 0; i < list.length && layers.length < maxLayers; i++) {
    const item = list[i];
    if (!item || typeof item !== 'object') continue;
    if (item.kind === 'body' || item.id === '__body__') {
      if (!hasBody) {
        layers.push({ id: '__body__', kind: 'body', name: bodyName });
        hasBody = true;
      }
      continue;
    }
    if (item.kind === 'barrel') {
      barrelNum++;
      const def = createDefaultBarrel(defaultProjId, barrelNum);
      const st = item.stats || {};
      const fires = (item.fires === 'none' || (!isProjectileContext && item.fires === 'raised_shapes') || projIdSet.has(item.fires))
        ? item.fires
        : (defaultProjId || 'none');
      const verts = Array.isArray(item.customVertices) && item.customVertices.length >= 3
        ? item.customVertices.slice(0, 16).map(pt => [roundNum(clamp(pt[0], -400, 400), 1), roundNum(clamp(pt[1], -400, 400), 1)])
        : null;
      const normStats = {
        damage: roundNum(clamp(st.damage ?? 1, 0.05, 10), 2),
        penetration: roundNum(clamp(st.penetration ?? 1, 0.05, 10), 2),
        bulletSpeed: roundNum(clamp(st.bulletSpeed ?? 1, 0.1, 6), 2),
        bulletSize: roundNum(clamp(st.bulletSize ?? 1, 0.2, 5), 2),
        reload: roundNum(clamp(st.reload ?? 1, 0.1, 8), 2),
        spread: roundNum(clamp(st.spread ?? 1, 0, 45), 2),
        recoil: roundNum(clamp(st.recoil ?? 1, 0, 10), 2),
        knockback: roundNum(clamp(st.knockback ?? 1, 0, 8), 2),
        launchSpeed: roundNum(clamp(st.launchSpeed ?? 1, 0.2, 5), 2),
        bulletsPerShot: clamp(Math.round(Number(st.bulletsPerShot ?? 1)), 1, 16),
        lifetime: roundNum(clamp(st.lifetime ?? 3, 0.2, 30), 2),
        fireDelay: roundNum(clamp(st.fireDelay ?? item.fireDelay ?? 0, 0, 1), 2)
      };
      layers.push({
        ...def,
        id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : def.id,
        kind: 'barrel',
        name: String(item.name || def.name).slice(0, 32),
        parentId: typeof item.parentId === 'string' && item.parentId.trim() ? item.parentId.trim() : null,
        zOrder: (item.zOrder !== null && item.zOrder !== undefined && Number.isFinite(Number(item.zOrder))) ? Number(item.zOrder) : (hasBody ? barrelNum : -barrelNum),
        angle: roundNum(clamp(item.angle ?? 0, -360, 360), 1),
        offset: roundNum(clamp(item.offset ?? 0, -400, 400), 1),
        pivotX: roundNum(clamp(item.pivotX ?? 0, -400, 400), 1),
        pivotY: roundNum(clamp(item.pivotY ?? 0, -400, 400), 1),
        length: roundNum(clamp(item.length ?? 96, 8, 520), 1),
        widthBase: roundNum(clamp(item.widthBase ?? 1, 0.08, 8), 2),
        widthTip: roundNum(clamp(item.widthTip ?? 1, 0.08, 8), 2),
        gap: roundNum(clamp(item.gap ?? 0, -400, 450), 1),
        ...(Number.isFinite(Number(item.strokeWidth)) && Number(item.strokeWidth) > 0
          ? { strokeWidth: roundNum(clamp(Number(item.strokeWidth), 0.5, 12), 2) }
          : {}),
        customVertices: verts,
        sameColorAsBody: Boolean(item.sameColorAsBody),
        color: typeof item.color === 'string' && /^#[0-9a-f]{6}$/i.test(item.color) ? item.color : '#999999',
        fires,
        cannon: normalizeBarrelCannon(item.cannon, normStats.reload),
        mechanics: normalizeBarrelMechanics(item.mechanics),
        stats: normStats,
        alwaysFire: Boolean(item.alwaysFire),
        rightClickOnly: Boolean(item.rightClickOnly ?? item.altFire),
        fireOnBurst: item.fireOnBurst !== false,
        isModelNativeBarrel: Boolean(item.isModelNativeBarrel)
      });
      continue;
    }
    if (item.kind === 'part') {
      partNum++;
      const def = createDefaultPart(partNum);
      const hb = item.hitbox || {};
      const au = item.aura || {};
      const os = item.orbitShield || {};
      const osRingCol = typeof os.ringColor === 'string' && /^#[0-9a-f]{6}$/i.test(os.ringColor) ? os.ringColor : '#343444';
      const osNodeCol = typeof os.nodeColor === 'string' && /^#[0-9a-f]{6}$/i.test(os.nodeColor) ? os.nodeColor : '#5c5c64';
      const partVerts = Array.isArray(item.customVertices) && item.customVertices.length >= 3
        ? item.customVertices.slice(0, 24).map(pt => [roundNum(clamp(pt[0], -400, 400), 1), roundNum(clamp(pt[1], -400, 400), 1)])
        : null;
      const partDetailLines = Array.isArray(item.detailLines) && item.detailLines.length > 0
        ? item.detailLines.slice(0, 64)
            .filter(dl => Array.isArray(dl) && dl.length >= 5)
            .map(dl => [
              roundNum(clamp(Number(dl[0]) || 0, -400, 400), 1),
              roundNum(clamp(Number(dl[1]) || 0, -400, 400), 1),
              roundNum(clamp(Number(dl[2]) || 0, -400, 400), 1),
              roundNum(clamp(Number(dl[3]) || 0, -400, 400), 1),
              typeof dl[4] === 'string' && dl[4].trim() ? dl[4].trim() : '#333333',
              roundNum(clamp(Number(dl[5]) || 1.5, 0.3, 10), 2)
            ])
        : null;
      layers.push({
        ...def,
        id: typeof item.id === 'string' && item.id.trim() ? item.id.trim() : def.id,
        kind: 'part',
        name: String(item.name || def.name).slice(0, 32),
        parentId: typeof item.parentId === 'string' && item.parentId.trim() ? item.parentId.trim() : null,
        zOrder: (item.zOrder !== null && item.zOrder !== undefined && Number.isFinite(Number(item.zOrder))) ? Number(item.zOrder) : (hasBody ? partNum : -partNum),
        sides: clamp(Math.round(Number(item.sides ?? 3)), 0, 16),
        isStar: Boolean(item.isStar),
        size: roundNum(clamp(item.size ?? 30, 0.8, 240), 1),
        angle: roundNum(clamp(item.angle ?? 0, -360, 360), 1),
        pivotX: roundNum(clamp(item.pivotX ?? 0, -600, 600), 1),
        pivotY: roundNum(clamp(item.pivotY ?? 0, -600, 600), 1),
        offsetX: roundNum(clamp(item.offsetX ?? 0, -600, 600), 1),
        offsetY: roundNum(clamp(item.offsetY ?? 0, -600, 600), 1),
        customVertices: partVerts,
        rotationMode: ['aim', 'hull', 'fixed', 'spin'].includes(item.rotationMode) ? item.rotationMode : 'aim',
        spinSpeed: roundNum(clamp(item.spinSpeed ?? 90, -360, 360), 1),
        sameColorAsBody: Boolean(item.sameColorAsBody),
        bodyShade: roundNum(clamp(Number(item.bodyShade) || 0, -0.4, 0.4), 2),
        color: typeof item.color === 'string' && /^#[0-9a-f]{6}$/i.test(item.color) ? item.color : '#555555',
        ...(item.useBodyStroke ? { useBodyStroke: true } : {}),
        strokeColor: typeof item.strokeColor === 'string' && /^#[0-9a-f]{6}$/i.test(item.strokeColor) ? item.strokeColor : null,
        ...(item.strokeWidth !== undefined && item.strokeWidth !== null && Number.isFinite(Number(item.strokeWidth)) && Number(item.strokeWidth) >= 0
          ? { strokeWidth: roundNum(clamp(Number(item.strokeWidth), 0, 12), 2) }
          : {}),
        ...(partDetailLines && partDetailLines.length > 0 ? { detailLines: partDetailLines } : {}),
        partType: ['looks', 'hitbox', 'aura', 'orbit_shield'].includes(item.partType) ? item.partType : 'looks',
        hitbox: {
          damage: roundNum(clamp(hb.damage ?? 1, 0, 10), 2),
          damageStat: STAT_CAP_KEYS.some(s => s.key === hb.damageStat) ? hb.damageStat : 'bodyDamage',
          knockback: roundNum(clamp(hb.knockback ?? 1, 0, 8), 2),
          hitsGoTo: ['tank', 'part', 'nowhere'].includes(hb.hitsGoTo) ? hb.hitsGoTo : 'tank',
          damageTakenPct: roundNum(clamp(hb.damageTakenPct ?? 100, 0, 300), 0),
          health: roundNum(clamp(hb.health ?? 50, 5, 5000), 0),
          healthStat: (hb.healthStat === 'none' || STAT_CAP_KEYS.some(s => s.key === hb.healthStat)) ? hb.healthStat : 'maxHp',
          regenAfter: roundNum(clamp(hb.regenAfter ?? 10, 0.5, 120), 1),
          regenStat: (hb.regenStat === 'none' || STAT_CAP_KEYS.some(s => s.key === hb.regenStat)) ? hb.regenStat : 'none',
          showHealthBar: hb.showHealthBar !== false
        },
        aura: {
          effect: ['damage', 'heal'].includes(au.effect) ? au.effect : 'damage',
          strength: roundNum(clamp(au.strength ?? 1, 0.1, 10), 2),
          stat: STAT_CAP_KEYS.some(s => s.key === au.stat) ? au.stat : 'bodyDamage',
          opacity: roundNum(clamp(au.opacity ?? 0.25, 0.05, 0.75), 2)
        },
        orbitShield: {
          count: clamp(Math.round(Number(os.count ?? 2)), 1, 12),
          showRing: os.showRing !== false,
          ringRadiusMultiplier: roundNum(clamp(os.ringRadiusMultiplier ?? 1.88, 0.8, 5.0), 2),
          ringThicknessMultiplier: roundNum(clamp(os.ringThicknessMultiplier ?? 0.22, 0.04, 1.0), 2),
          ringColor: osRingCol,
          ringStroke: typeof os.ringStroke === 'string' && /^#[0-9a-f]{6}$/i.test(os.ringStroke) ? os.ringStroke : computeStrokeColor(osRingCol),
          nodeSides: clamp(Math.round(Number(os.nodeSides ?? 6)), 0, 16),
          nodeRadiusMultiplier: roundNum(clamp(os.nodeRadiusMultiplier ?? 0.50, 0.12, 1.6), 2),
          nodeColor: osNodeCol,
          nodeStroke: typeof os.nodeStroke === 'string' && /^#[0-9a-f]{6}$/i.test(os.nodeStroke) ? os.nodeStroke : computeStrokeColor(osNodeCol),
          nodeAngleOffset: roundNum(clamp(os.nodeAngleOffset ?? 0, -Math.PI * 2, Math.PI * 2), 4),
          spinSpeed: roundNum(clamp(os.spinSpeed ?? 0.65, -8, 8), 3),
          initialAngle: roundNum(clamp(os.initialAngle ?? (-Math.PI * 0.75), -Math.PI * 2, Math.PI * 2), 4),
          deflectPenetrationDrain: roundNum(clamp(os.deflectPenetrationDrain ?? 1.0, 0, 10), 2),
          parryChance: roundNum(clamp(os.parryChance ?? 0.2, 0, 1), 2)
        }
      });
      continue;
    }
    if (item.kind === 'turret') {
      turretNum++;
      const def = createDefaultAutoTurret(defaultProjId, turretNum);
      const tId = typeof item.id === 'string' && item.id.trim() ? item.id.trim() : def.id;
      const tZOrder = (item.zOrder !== null && item.zOrder !== undefined && Number.isFinite(Number(item.zOrder))) ? Number(item.zOrder) : (hasBody ? 10 + turretNum : -turretNum);
      const turretNode = {
        ...def,
        id: tId,
        kind: 'turret',
        isGroup: true,
        name: String(item.name || def.name).slice(0, 32),
        parentId: typeof item.parentId === 'string' && item.parentId.trim() ? item.parentId.trim() : null,
        zOrder: tZOrder,
        angle: roundNum(clamp(item.angle ?? 0, -360, 360), 1),
        pivotX: roundNum(clamp(item.pivotX ?? 0, -600, 600), 1),
        pivotY: roundNum(clamp(item.pivotY ?? 0, -600, 600), 1),
        offsetX: roundNum(clamp(item.offsetX ?? 0, -600, 600), 1),
        offsetY: roundNum(clamp(item.offsetY ?? 0, -600, 600), 1),
        mountSize: roundNum(clamp(item.mountSize ?? 22, 6, 120), 1),
        sameColorAsBody: Boolean(item.sameColorAsBody),
        color: typeof item.color === 'string' && /^#[0-9a-f]{6}$/i.test(item.color) ? item.color : '#999999',
        uncontrolled: item.uncontrolled !== false,
        autoRange: roundNum(clamp(item.autoRange ?? item.range ?? 640, 150, 1400), 0),
        autoFov: roundNum(clamp(item.autoFov ?? 360, 20, 360), 0),
        autoTurnSpeed: (item.autoTurnSpeed !== null && item.autoTurnSpeed !== undefined && item.autoTurnSpeed !== '')
          ? roundNum(clamp(item.autoTurnSpeed, 1, 30), 1)
          : null,
        mountOnHull: Boolean(item.mountOnHull),
        manualAutoAim: Boolean(item.manualAutoAim),
        hideMount: Boolean(item.hideMount)
      };
      layers.push(turretNode);

      // Migrate legacy single-object auto-turret (with embedded length/fires/stats and no isGroup flag) into a separate child barrel
      const isLegacyMonolith = !item.isGroup && (item.length !== undefined || item.fires !== undefined || item.stats !== undefined);
      if (isLegacyMonolith) {
        legacyTurretBarrels.push({ turret: turretNode, legacy: item });
      }
    }
  }

  // Attach migrated child barrels for any legacy auto-turrets that don't already have children
  for (let i = 0; i < legacyTurretBarrels.length; i++) {
    const { turret, legacy } = legacyTurretBarrels[i];
    const hasChild = layers.some(l => l.parentId === turret.id);
    if (hasChild) continue;
    barrelNum++;
    const bDef = createDefaultBarrel(defaultProjId, barrelNum);
    const st = legacy.stats || {};
    const fires = (legacy.fires === 'none' || projIdSet.has(legacy.fires)) ? legacy.fires : (defaultProjId || 'none');
    layers.push({
      ...bDef,
      id: makeUniqueId('barrel'),
      name: `${turret.name} Barrel`,
      parentId: turret.id,
      zOrder: (Number(turret.zOrder) || 1) - 0.1,
      angle: 0,
      offset: 0,
      gap: 0,
      length: roundNum(clamp(legacy.length ?? 52, 8, 260), 1),
      widthBase: roundNum(clamp(legacy.widthBase ?? 0.65, 0.15, 4), 2),
      widthTip: roundNum(clamp(legacy.widthTip ?? 0.65, 0.15, 4), 2),
      sameColorAsBody: Boolean(legacy.sameColorAsBody),
      color: turret.color,
      fires,
      stats: {
        damage: roundNum(clamp(st.damage ?? 0.55, 0.05, 10), 2),
        penetration: roundNum(clamp(st.penetration ?? 0.65, 0.05, 10), 2),
        bulletSpeed: roundNum(clamp(st.bulletSpeed ?? 1, 0.1, 6), 2),
        bulletSize: roundNum(clamp(st.bulletSize ?? 0.72, 0.2, 5), 2),
        reload: roundNum(clamp(st.reload ?? 1.15, 0.1, 8), 2),
        spread: roundNum(clamp(st.spread ?? 1, 0, 45), 2),
        recoil: roundNum(clamp(st.recoil ?? 0.15, 0, 10), 2),
        knockback: roundNum(clamp(st.knockback ?? 0.6, 0, 8), 2),
        launchSpeed: roundNum(clamp(st.launchSpeed ?? 1, 0.2, 5), 2),
        bulletsPerShot: clamp(Math.round(Number(st.bulletsPerShot ?? 1)), 1, 8),
        lifetime: roundNum(clamp(st.lifetime ?? 2.5, 0.2, 20), 2),
        fireDelay: roundNum(clamp(st.fireDelay ?? 0, 0, 1), 2)
      }
    });
  }

  if (!hasBody) {
    layers.push({ id: '__body__', kind: 'body', name: bodyName });
  }

  // Clean dangling parent references and prevent cycles
  const validLayerIds = new Set(layers.filter(l => l.kind !== 'body').map(l => l.id));
  for (let i = 0; i < layers.length; i++) {
    const l = layers[i];
    if (l.kind === 'body') continue;
    if (l.parentId && (!validLayerIds.has(l.parentId) || l.parentId === l.id)) {
      l.parentId = null;
    }
  }
  return layers;
}

export function normalizeCustomTankDoc(raw, fallbackIndex = 1) {
  const base = createBlankCustomTank(fallbackIndex);
  if (!raw || typeof raw !== 'object') return base;

  const id = sanitizeTankId(raw.id || raw.tankCodeId, base.id);
  const tier = Math.max(1, Math.min(6, Math.round(Number(raw.tier) || 1)));
  const reqLevel = Number.isFinite(Number(raw.reqLevel))
    ? Math.max(1, Math.min(150, Math.round(Number(raw.reqLevel))))
    : (TIER_LEVEL_MAP[tier] || 1);

  const rawProjs = Array.isArray(raw.projectiles) ? raw.projectiles : [];
  const projectiles = rawProjs
    .filter(p => p && typeof p === 'object')
    .slice(0, 32)
    .map((p, idx) => {
      const safeKind = ['bullet', 'drone', 'trap'].includes(p.kind) ? p.kind : 'bullet';
      const def = createDefaultProjectile(safeKind, p.name || `Projectile ${idx + 1}`);
      const defaultSides = safeKind === 'drone' ? 3 : (safeKind === 'trap' ? 3 : 0);
      const defaultStar = safeKind === 'trap';
      const parsedSides = clamp(Math.round(Number(p.sides ?? def.sides)), 0, 16);
      const parsedStar = Boolean(p.isStar);
      const inferredMode = (p.shapeMode === 'default' || p.shapeMode === 'custom')
        ? p.shapeMode
        : ((parsedSides !== defaultSides || parsedStar !== defaultStar) ? 'custom' : 'default');
      const rawBeh = p.droneBehavior || {};
      const droneStyle = (p.droneStyle === 'swarm' || p.droneStyle === 'standard')
        ? p.droneStyle
        : 'standard';
      const followsCursor = rawBeh.followsCursor !== undefined
        ? Boolean(rawBeh.followsCursor)
        : !Boolean(p.isAutoDrone);
      const rightClickRepels = rawBeh.rightClickRepels !== undefined
        ? Boolean(rawBeh.rightClickRepels)
        : true;
      const keepsDistance = Boolean(rawBeh.keepsDistance);
      const rawBurst = p.burst || {};

      return {
        ...def,
        id: typeof p.id === 'string' && p.id.trim() ? p.id.trim() : def.id,
        name: String(p.name || def.name).slice(0, 32),
        kind: safeKind,
        shapeMode: inferredMode,
        sides: parsedSides,
        isStar: parsedStar,
        sameColorAsBody: p.sameColorAsBody !== false,
        color: typeof p.color === 'string' && /^#[0-9a-f]{6}$/i.test(p.color) ? p.color : def.color,
        spinSpeed: roundNum(clamp(p.spinSpeed ?? 0, -25, 25), 2),
        droneStyle,
        droneBehavior: {
          followsCursor,
          rightClickRepels,
          keepsDistance
        },
        maxDrones: clamp(Math.round(Number(p.maxDrones ?? def.maxDrones)), 1, 120),
        isAutoDrone: !followsCursor,
        trapDrag: clamp(Number(p.trapDrag ?? def.trapDrag), 0.5, 12),
        burst: {
          onRightClick: Boolean(rawBurst.onRightClick),
          onDestroy: Boolean(rawBurst.onDestroy),
          onExpire: Boolean(rawBurst.onExpire)
        },
        layers: Array.isArray(p.layers) ? p.layers : [{ id: '__body__', kind: 'body', name: 'Body' }]
      };
    });

  if (projectiles.length === 0) {
    projectiles.push(createDefaultProjectile('bullet', 'Bullet'));
  }
  const projIdSet = new Set(projectiles.map(p => p.id));

  // Normalize sub-layers inside each projectile (barrels, parts, auto turrets attached to projectiles!)
  for (let i = 0; i < projectiles.length; i++) {
    const pr = projectiles[i];
    pr.layers = normalizeLayerList(pr.layers, projIdSet, projectiles[0].id, {
      bodyName: 'Body',
      maxLayers: 24,
      isProjectileContext: true
    });
  }

  const layers = normalizeLayerList(Array.isArray(raw.layers) ? raw.layers : base.layers, projIdSet, projectiles[0].id, {
    bodyName: 'Tank body',
    maxLayers: 256,
    isProjectileContext: false
  });

  const rawBody = raw.body || {};
  const rawStats = raw.stats || {};
  const rawNecro = raw.necromancy || {};
  const rawInvis = raw.invisibility || {};
  const rawCaps = raw.maxStatCaps || {};

  const maxStatCaps = {};
  STAT_CAP_KEYS.forEach(({ key }) => {
    maxStatCaps[key] = clamp(Math.round(Number(rawCaps[key] ?? 7)), 0, 12);
  });

  const necromancy = {};
  const necroIsArr = Array.isArray(rawNecro);
  NECROMANCY_SHAPES.forEach(({ key }) => {
    if (necroIsArr) {
      necromancy[key] = rawNecro.some(k => String(k).replace(/^(?:beta|alpha|omega)_/, '') === key);
    } else {
      necromancy[key] = Boolean(
        rawNecro[key] ||
        rawNecro[`beta_${key}`] ||
        rawNecro[`alpha_${key}`] ||
        rawNecro[`omega_${key}`]
      );
    }
  });

  const upgradesFrom = Array.isArray(raw.upgradesFrom)
    ? Array.from(new Set(raw.upgradesFrom.map(k => String(k).trim()).filter(k => k && k !== id))).slice(0, 12)
    : [];
  const upgradesInto = Array.isArray(raw.upgradesInto)
    ? Array.from(new Set(raw.upgradesInto.map(k => String(k).trim()).filter(k => k && k !== id))).slice(0, 12)
    : [];

  const bodyRot = roundNum(clamp(rawBody.rotation ?? rawBody.angle ?? 0, -360, 360), 1);
  const bodyUseTeam = rawBody.useTeamColor !== undefined
    ? Boolean(rawBody.useTeamColor)
    : (rawBody.teamColor !== false);
  const rawBaseHp = Number(rawStats.baseHealth);
  const normBaseHp = Number.isFinite(rawBaseHp)
    ? (rawBaseHp > 8 ? rawBaseHp / 50 : rawBaseHp)
    : 1;
  const rawBodyDmg = Number(rawStats.bodyDamage);
  const normBodyDmg = Number.isFinite(rawBodyDmg)
    ? (rawBodyDmg > 8 ? rawBodyDmg / 5 : rawBodyDmg)
    : 1;

  const customModel = typeof raw.customModel === 'string' && raw.customModel.trim()
    ? raw.customModel.trim().slice(0, 32)
    : null;
  const realTankPhysics = (raw.realTankPhysics && typeof raw.realTankPhysics === 'object' && !Array.isArray(raw.realTankPhysics))
    ? JSON.parse(JSON.stringify(raw.realTankPhysics))
    : null;

  return {
    version: 1,
    id,
    packId: typeof raw.packId === 'string' && raw.packId.trim() ? raw.packId.trim().slice(0, 48) : 'default',
    tankCodeId: String(raw.tankCodeId || `#${id.toUpperCase().slice(0, 10)}`).slice(0, 24),
    name: String(raw.name || base.name).replace(/[\r\n\t]+/g, ' ').trim().slice(0, 36) || base.name,
    description: String(raw.description || '').slice(0, 320),
    tier,
    reqLevel,
    upgradesFrom,
    upgradesInto,
    basedOn: typeof raw.basedOn === 'string' ? raw.basedOn.trim().slice(0, 48) : null,
    customModel,
    realTankPhysics,
    updatedAt: Number(raw.updatedAt) || Date.now(),
    body: {
      sides: clamp(Math.round(Number(rawBody.sides ?? 0)), 0, 16),
      isStar: Boolean(rawBody.isStar),
      size: roundNum(clamp(rawBody.size ?? 50, 20, 150), 1),
      rotation: bodyRot,
      angle: bodyRot,
      useTeamColor: bodyUseTeam,
      teamColor: bodyUseTeam,
      color: typeof rawBody.color === 'string' && /^#[0-9a-f]{6}$/i.test(rawBody.color) ? rawBody.color : '#00b2e1'
    },
    stats: {
      moveSpeed: roundNum(clamp(rawStats.moveSpeed ?? 1, 0.2, 3), 2),
      fov: roundNum(clamp(rawStats.fov ?? 1, 0.5, 2.5), 2),
      rightClickScope: Boolean(rawStats.rightClickScope),
      knockback: roundNum(clamp(rawStats.knockback ?? 1, 0, 4), 2),
      autoRotate: roundNum(clamp(rawStats.autoRotate ?? 0, -180, 180), 0),
      baseHealth: roundNum(clamp(normBaseHp, 0.2, 5), 2),
      bodyDamage: roundNum(clamp(normBodyDmg, 0.1, 5), 2),
      firingMode: ['auto', 'simultaneous', 'alternating'].includes(rawStats.firingMode) ? rawStats.firingMode : 'auto',
      damageResistance: roundNum(clamp(rawStats.damageResistance ?? 0, 0, 0.85), 3),
      regenMultiplier: roundNum(clamp(rawStats.regenMultiplier ?? 1, 0.1, 6), 2),
      inCombatRegenDelay: (rawStats.inCombatRegenDelay !== null && rawStats.inCombatRegenDelay !== undefined && rawStats.inCombatRegenDelay !== '')
        ? roundNum(clamp(rawStats.inCombatRegenDelay, 0, 25), 2)
        : null,
      dragMultiplier: roundNum(clamp(rawStats.dragMultiplier ?? 1, 0.05, 4), 2),
      turnSpeed: (rawStats.turnSpeed !== null && rawStats.turnSpeed !== undefined && rawStats.turnSpeed !== '')
        ? roundNum(clamp(rawStats.turnSpeed, 0.5, 30), 2)
        : null,
      bodyWeight: (rawStats.bodyWeight !== null && rawStats.bodyWeight !== undefined && rawStats.bodyWeight !== '')
        ? roundNum(clamp(rawStats.bodyWeight, 0.2, 15), 2)
        : null,
      breaksTreesOnContact: Boolean(rawStats.breaksTreesOnContact)
    },
    abilities: normalizeTankAbilities(raw.abilities),
    droneRules: normalizeDroneRules(raw.droneRules),
    bodyEmblem: (raw.bodyEmblem && typeof raw.bodyEmblem === 'object') ? deepCloneObj(raw.bodyEmblem) : null,
    statLabelOverrides: (raw.statLabelOverrides && typeof raw.statLabelOverrides === 'object') ? deepCloneObj(raw.statLabelOverrides) : null,
    chassisWeapon: (raw.chassisWeapon && typeof raw.chassisWeapon === 'object') ? deepCloneObj(raw.chassisWeapon) : null,
    hullHitbox: (raw.hullHitbox && typeof raw.hullHitbox === 'object') ? deepCloneObj(raw.hullHitbox) : null,
    cameraScopeConfig: (raw.cameraScopeConfig && typeof raw.cameraScopeConfig === 'object') ? deepCloneObj(raw.cameraScopeConfig) : null,
    alwaysAutoSpin: Boolean(raw.alwaysAutoSpin),
    autoSpinSpeed: (raw.autoSpinSpeed !== null && raw.autoSpinSpeed !== undefined && raw.autoSpinSpeed !== '')
      ? roundNum(clamp(raw.autoSpinSpeed, -10, 10), 3)
      : null,
    necromancy,
    invisibility: {
      enabled: Boolean(rawInvis.enabled),
      movementReveals: rawInvis.movementReveals !== false,
      timeToVanish: roundNum(clamp(rawInvis.timeToVanish ?? 1.3, 0.2, 10), 2),
      revealDistance: roundNum(clamp(rawInvis.revealDistance ?? 0, 0, 600), 0),
      hitsToReveal: clamp(Math.round(Number(rawInvis.hitsToReveal ?? 7)), 1, 30)
    },
    maxStatCaps,
    projectiles,
    layers
  };
}

/**
 * Resolves a layer's world-space transform (in tank-local editor coordinates)
 * taking into account any parent attachment chain (group/attach hierarchy).
 */
export function resolveEditorLayerTransform(layer, allLayers) {
  if (!layer) {
    return { x: 0, y: 0, angleDeg: 0, worldX: 0, worldY: 0, worldAngleRad: 0, pivotWorldX: 0, pivotWorldY: 0 };
  }
  const byId = new Map();
  for (let i = 0; i < (allLayers || []).length; i++) {
    byId.set(allLayers[i].id, allLayers[i]);
  }
  const chain = [];
  const seen = new Set();
  let cur = layer;
  while (cur && !seen.has(cur.id)) {
    seen.add(cur.id);
    chain.push(cur);
    cur = cur.parentId ? byId.get(cur.parentId) : null;
  }
  chain.reverse();

  let wx = 0;
  let wy = 0;
  let pivX = 0;
  let pivY = 0;
  let wAngleDeg = 0;

  for (let i = 0; i < chain.length; i++) {
    const node = chain[i];
    const rad = (wAngleDeg * Math.PI) / 180;
    const cos = Math.cos(rad);
    const sin = Math.sin(rad);
    if (node.kind === 'barrel') {
      const px = Number(node.pivotX) || 0;
      const py = Number(node.pivotY) || 0;
      wx += px * cos - py * sin;
      wy += px * sin + py * cos;
      pivX = wx;
      pivY = wy;
      wAngleDeg += Number(node.angle) || 0;
      const localRad = (wAngleDeg * Math.PI) / 180;
      const lCos = Math.cos(localRad);
      const lSin = Math.sin(localRad);
      const gx = Number(node.gap) || 0;
      const oy = Number(node.offset) || 0;
      wx += gx * lCos - oy * lSin;
      wy += gx * lSin + oy * lCos;
    } else if (node.kind === 'part' || node.kind === 'turret') {
      const px = Number(node.pivotX) || 0;
      const py = Number(node.pivotY) || 0;
      wx += px * cos - py * sin;
      wy += px * sin + py * cos;
      pivX = wx;
      pivY = wy;
      wAngleDeg += Number(node.angle) || 0;
      const localRad = (wAngleDeg * Math.PI) / 180;
      const lCos = Math.cos(localRad);
      const lSin = Math.sin(localRad);
      const ox = Number(node.offsetX) || 0;
      const oy = Number(node.offsetY) || 0;
      wx += ox * lCos - oy * lSin;
      wy += ox * lSin + oy * lCos;
    }
  }

  return {
    x: wx,
    y: wy,
    angleDeg: wAngleDeg,
    worldX: wx,
    worldY: wy,
    worldAngleRad: (wAngleDeg * Math.PI) / 180,
    pivotWorldX: pivX,
    pivotWorldY: pivY
  };
}

/**
 * Calculates total firepower load (bullets/sec and concurrent bullets in air)
 * across all firing barrels so the editor can show and enforce the limiter.
 */
export function computeTankFirepower(doc) {
  if (!doc || !Array.isArray(doc.layers)) {
    return { perSec: 0, shotsPerSec: 0, inAir: 0, rateScale: 1.0, overloaded: false, capped: false };
  }
  let perSec = 0;
  let inAir = 0;
  const projMap = new Map((doc.projectiles || []).map(p => [p.id, p]));

  for (let i = 0; i < doc.layers.length; i++) {
    const l = doc.layers[i];
    if (l.kind !== 'barrel') continue;
    if (!l.fires || l.fires === 'none') continue;
    const proj = projMap.get(l.fires);
    if (proj && proj.kind === 'drone') {
      inAir += Math.min(12, proj.maxDrones || 4);
      perSec += 0.5;
      continue;
    }
    const st = l.stats || {};
    const reloadMult = Math.max(0.1, Number(st.reload) || 1);
    const bps = Math.max(1, Math.round(Number(st.bulletsPerShot) || 1));
    const life = Math.max(0.2, Number(st.lifetime) || 3);
    const shotsPerSec = (3.0 / reloadMult) * bps;
    perSec += shotsPerSec;
    inAir += shotsPerSec * life;
  }

  const ratioSec = perSec > FIREPOWER_LIMIT_PER_SEC ? FIREPOWER_LIMIT_PER_SEC / perSec : 1.0;
  const ratioAir = inAir > FIREPOWER_LIMIT_IN_AIR ? FIREPOWER_LIMIT_IN_AIR / inAir : 1.0;
  const rateScale = Math.min(1.0, ratioSec, ratioAir);
  const roundedPerSec = roundNum(perSec, 1);
  const overloaded = rateScale < 0.999;

  return {
    perSec: roundedPerSec,
    shotsPerSec: roundedPerSec,
    inAir: roundNum(inAir, 1),
    rateScale,
    overloaded,
    capped: overloaded
  };
}

/**
 * Compiles a custom projectile definition (including its attached sub-barrels, sub-parts,
 * sub-turrets, spin, drone behavior, and burst triggers) into a runtime descriptor.
 */
export function compileProjectileRuntimeSpec(proj, projMap, depth = 0) {
  if (!proj) return null;
  const effShape = getProjectileEffectiveShape(proj);
  const projLayers = Array.isArray(proj.layers) ? proj.layers : [];
  const bodyIdx = projLayers.findIndex(l => l.kind === 'body');
  const scaleRef = PROJECTILE_EDITOR_RADIUS; // 44 editor units = 1.0x projectile radius

  const subParts = [];
  const subBarrels = [];
  const subTurrets = [];

  const turretChildMap = new Map();
  for (let i = 0; i < projLayers.length; i++) {
    const l = projLayers[i];
    if (l.kind === 'barrel' && l.parentId) {
      const parent = projLayers.find(p => p.id === l.parentId);
      if (parent && parent.kind === 'turret') {
        if (!turretChildMap.has(parent.id)) turretChildMap.set(parent.id, []);
        turretChildMap.get(parent.id).push(l);
      }
    }
  }

  const buildSubBarrelSpec = (b, parentTurret = null) => {
    const tf = parentTurret
      ? {
          worldX: Number(b.gap) || 0,
          worldY: Number(b.offset) || 0,
          angleDeg: Number(b.angle) || 0
        }
      : resolveEditorLayerTransform(b, projLayers);
    const st = b.stats || {};
    const targetProj = (b.fires && b.fires !== 'none' && b.fires !== 'raised_shapes') ? projMap.get(b.fires) : null;
    const childSpec = (targetProj && depth < 2) ? compileProjectileRuntimeSpec(targetProj, projMap, depth + 1) : null;
    const fill = b.sameColorAsBody ? null : (b.color || '#999999');
    const stroke = fill ? computeStrokeColor(fill) : null;
    const bIdx = projLayers.indexOf(b);
    const fallbackOrder = bIdx >= 0 && bodyIdx >= 0 ? (bIdx < bodyIdx ? -(bodyIdx - bIdx) : (bIdx - bodyIdx)) : -1;
    const drawOrder = (b.zOrder !== null && b.zOrder !== undefined && Number.isFinite(Number(b.zOrder))) ? Number(b.zOrder) : fallbackOrder;
    return {
      id: b.id,
      layer: drawOrder,
      lengthScale: roundNum((b.length || 96) / scaleRef, 3),
      widthBaseScale: roundNum((40 * (b.widthBase || 1)) / scaleRef, 3),
      widthTipScale: roundNum((40 * (b.widthTip || 1)) / scaleRef, 3),
      gapScale: roundNum((b.gap || 0) / scaleRef, 3),
      offsetScale: roundNum((b.offset || 0) / scaleRef, 3),
      worldXScale: roundNum((tf.worldX || 0) / scaleRef, 3),
      worldYScale: roundNum((tf.worldY || 0) / scaleRef, 3),
      angleOffset: roundNum(((tf.angleDeg || 0) * Math.PI) / 180, 4),
      verticesScale: Array.isArray(b.customVertices) && b.customVertices.length >= 3
        ? b.customVertices.map(([vx, vy]) => [roundNum(vx / scaleRef, 3), roundNum(vy / scaleRef, 3)])
        : null,
      sameColorAsBody: Boolean(b.sameColorAsBody),
      fillColor: fill,
      strokeColor: stroke,
      shootsBullet: Boolean(b.fires && b.fires !== 'none'),
      alwaysFire: Boolean(b.alwaysFire),
      fireOnBurst: b.fireOnBurst !== false,
      stats: { ...st },
      childSpec
    };
  };

  for (let i = 0; i < projLayers.length; i++) {
    const l = projLayers[i];
    if (l.kind === 'body') continue;
    const fallbackOrder = bodyIdx >= 0 ? (i < bodyIdx ? -(bodyIdx - i) : (i - bodyIdx)) : 1;
    const drawOrder = (l.zOrder !== null && l.zOrder !== undefined && Number.isFinite(Number(l.zOrder))) ? Number(l.zOrder) : fallbackOrder;

    if (l.kind === 'part') {
      const tf = resolveEditorLayerTransform(l, projLayers);
      const fill = l.sameColorAsBody ? null : (l.color || '#555555');
      subParts.push({
        id: l.id,
        layer: drawOrder,
        sides: l.sides ?? 3,
        isStar: Boolean(l.isStar),
        radiusScale: roundNum((l.size || 30) / scaleRef, 3),
        offsetXScale: roundNum((tf.worldX || 0) / scaleRef, 3),
        offsetYScale: roundNum((tf.worldY || 0) / scaleRef, 3),
        angleOffset: roundNum(((tf.angleDeg || 0) * Math.PI) / 180, 4),
        verticesScale: Array.isArray(l.customVertices) && l.customVertices.length >= 3
          ? l.customVertices.map(([vx, vy]) => [roundNum(vx / scaleRef, 3), roundNum(vy / scaleRef, 3)])
          : null,
        rotationMode: l.rotationMode || 'aim',
        spinSpeed: Number(l.spinSpeed) || 0,
        sameColorAsBody: Boolean(l.sameColorAsBody),
        color: fill,
        stroke: fill ? computeStrokeColor(fill) : null,
        partType: l.partType || 'looks',
        auraOpacity: l.aura?.opacity ?? 0.25
      });
    } else if (l.kind === 'barrel') {
      const parent = l.parentId ? projLayers.find(p => p.id === l.parentId) : null;
      if (parent && parent.kind === 'turret') continue; // Compiled under its turret group
      subBarrels.push(buildSubBarrelSpec(l, null));
    } else if (l.kind === 'turret') {
      const tf = resolveEditorLayerTransform(l, projLayers);
      const fill = l.sameColorAsBody ? null : (l.color || '#999999');
      const childBarrels = (turretChildMap.get(l.id) || []).map(cb => buildSubBarrelSpec(cb, l));
      subTurrets.push({
        id: l.id,
        layer: drawOrder,
        mountRadiusScale: roundNum((l.mountSize || 22) / scaleRef, 3),
        offsetXScale: roundNum((tf.worldX || 0) / scaleRef, 3),
        offsetYScale: roundNum((tf.worldY || 0) / scaleRef, 3),
        angleOffset: roundNum(((tf.angleDeg || 0) * Math.PI) / 180, 4),
        uncontrolled: l.uncontrolled !== false,
        autoRange: l.autoRange || 520,
        autoFov: l.autoFov || 360,
        sameColorAsBody: Boolean(l.sameColorAsBody),
        fillColor: fill,
        strokeColor: fill ? computeStrokeColor(fill) : null,
        barrels: childBarrels
      });
    }
  }

  // Convert spinSpeed from deg/tick (at 60 ticks/sec) to rad/sec
  const spinRadPerSec = roundNum(((Number(proj.spinSpeed) || 0) * Math.PI / 180) * 60, 4);
  const burst = proj.burst || { onRightClick: false, onDestroy: false, onExpire: false };
  const hasAnyBurst = Boolean(burst.onRightClick || burst.onDestroy || burst.onExpire);
  const beh = proj.droneBehavior || { followsCursor: true, rightClickRepels: true, keepsDistance: false };

  return {
    id: proj.id,
    name: proj.name,
    kind: proj.kind,
    shape: effShape.isStar ? 'star' : (effShape.sides > 0 ? 'polygon' : 'circle'),
    sides: effShape.sides,
    innerRadiusRatio: effShape.isStar ? (effShape.sides === 3 ? 0.28 : (effShape.sides === 4 ? 0.36 : 0.45)) : undefined,
    sameColorAsBody: proj.sameColorAsBody !== false,
    fillColor: proj.sameColorAsBody !== false ? null : (proj.color || '#00b2e1'),
    strokeColor: proj.sameColorAsBody !== false ? null : computeStrokeColor(proj.color || '#00b2e1'),
    spinSpeed: spinRadPerSec,
    hasCustomSpin: Number(proj.spinSpeed) !== 0,
    isTrap: proj.kind === 'trap',
    trapDrag: proj.trapDrag ?? 4.5,
    droneStyle: proj.droneStyle || 'standard',
    droneBehavior: {
      followsCursor: beh.followsCursor !== false,
      rightClickRepels: beh.rightClickRepels !== false,
      keepsDistance: Boolean(beh.keepsDistance)
    },
    maxDrones: proj.maxDrones || 4,
    burst: hasAnyBurst ? {
      onRightClick: Boolean(burst.onRightClick),
      onDestroy: Boolean(burst.onDestroy),
      onExpire: Boolean(burst.onExpire)
    } : null,
    subParts,
    subBarrels,
    subTurrets,
    depth
  };
}

function applyCannonToWeaponExtra(weaponExtra, rawCannon, isDrone, fallbackReload = 1) {
  if (isDrone) {
    weaponExtra.type = WEAPON_TYPE.DRONE_SPAWNER;
    return;
  }
  const c = normalizeBarrelCannon(rawCannon, fallbackReload);
  weaponExtra.type = c.type;
  if (c.type === WEAPON_TYPE.READY_RACK) {
    weaponExtra.maxRack = c.maxRack;
    weaponExtra.refillSpeed = c.refillSpeed;
    if (c.refillSec !== null) weaponExtra.refillSec = c.refillSec;
    if (c.minRefillSec !== null) weaponExtra.minRefillSec = c.minRefillSec;
  } else if (c.type === WEAPON_TYPE.THERMAL) {
    weaponExtra.heatPerShot = c.heatPerShot;
    weaponExtra.coolRate = c.coolRate;
    weaponExtra.overheatLockoutTime = c.overheatLockoutTime;
  } else if (c.type === WEAPON_TYPE.ENERGY) {
    weaponExtra.maxEnergy = c.maxEnergy;
    weaponExtra.costPerShot = c.costPerShot;
    weaponExtra.rechargeRate = c.rechargeRate;
    weaponExtra.rechargeDelaySec = c.rechargeDelaySec;
    if (c.minRechargeDelaySec !== null) weaponExtra.minRechargeDelaySec = c.minRechargeDelaySec;
    if (c.chargeWeapon) {
      weaponExtra.chargeWeapon = true;
      weaponExtra.chargeDurationSec = c.chargeDurationSec;
      if (c.minChargeDurationSec !== null) weaponExtra.minChargeDurationSec = c.minChargeDurationSec;
      weaponExtra.minChargeCostRatio = c.minChargeCostRatio;
      weaponExtra.chargeScale = { ...c.chargeScale };
    }
  }
  // COOLDOWN (Breech) uses baseReloadTicks / fireRateTicks directly without rack/heat/energy fields
}

function applyMechanicsToGeomAndExtra(geom, weaponExtra, rawMech) {
  const m = normalizeBarrelMechanics(rawMech);
  if (m.isHealing) weaponExtra.isHealing = true;
  if (m.hidden) geom.hidden = true;
  if (m.drawAboveTank) {
    geom.drawAboveTank = true;
    weaponExtra.drawAboveTank = true;
  }
  if (m.mountOnHull) {
    geom.mountOnHull = true;
    weaponExtra.mountOnHull = true;
  }
  if (m.bulletSpeedJitter > 0) weaponExtra.bulletSpeedJitter = m.bulletSpeedJitter;
  if (m.barrelRecoilAmount !== null) weaponExtra.barrelRecoilAmount = m.barrelRecoilAmount;
  if (m.barrelRecoilDecay !== null) weaponExtra.barrelRecoilDecay = m.barrelRecoilDecay;
  if (m.rotaryIndex !== null) geom.rotaryIndex = m.rotaryIndex;
  if (m.rotaryDrum) geom.rotaryDrum = true;
  if (m.muzzleFlash?.enabled) {
    geom.muzzleFlash = {
      enabled: true,
      kind: ['cannon', 'bowCannon', 'mg'].includes(m.muzzleFlash.kind) ? m.muzzleFlash.kind : 'cannon',
      muzzleBrake: Boolean(m.muzzleFlash.muzzleBrake)
    };
  }
  if (m.isSatellite) {
    geom.isSatellite = true;
    weaponExtra.isSatellite = true;
  }
  if (m.manualDroneSpawn) weaponExtra.manualDroneSpawn = true;
  if (m.droneLifetimePenScale !== null) weaponExtra.droneLifetimePenScale = m.droneLifetimePenScale;
  if (m.maxDronesForType !== null) weaponExtra.maxDronesForType = m.maxDronesForType;
  if (m.droneGroup) {
    geom.droneGroup = m.droneGroup;
    weaponExtra.droneGroup = m.droneGroup;
  }
  if (m.wave?.enabled) {
    weaponExtra.waveProfile = {
      enabled: true,
      minWavelength: m.wave.minWavelength,
      maxWavelength: m.wave.maxWavelength,
      wavelengthScale: m.wave.wavelengthScale,
      amplitudeRatio: m.wave.amplitudeRatio,
      minAmplitude: m.wave.minAmplitude,
      maxAmplitude: m.wave.maxAmplitude,
      defaultPolarity: m.wave.defaultPolarity
    };
  }
  if (m.boomerang?.enabled) {
    weaponExtra.isBoomerang = true;
    weaponExtra.boomerangMaxRange = m.boomerang.maxRange;
    weaponExtra.boomerangMinHoverSec = m.boomerang.minHoverSec;
    weaponExtra.boomerangMaxHoverSec = m.boomerang.maxHoverSec;
    weaponExtra.boomerangSpeedLifeDecay = m.boomerang.speedLifeDecay;
  }
  if (m.chainBounce?.enabled) {
    weaponExtra.chainBounce = {
      enabled: true,
      unlimitedBounces: m.chainBounce.unlimitedBounces,
      minRange: m.chainBounce.minRange,
      maxRange: m.chainBounce.maxRange,
      speedBoost: m.chainBounce.speedBoost,
      minBounceSpeed: m.chainBounce.minBounceSpeed,
      maxSpeedMult: m.chainBounce.maxSpeedMult,
      damageRetain: m.chainBounce.damageRetain,
      minDamageRatio: m.chainBounce.minDamageRatio,
      penDrainMult: m.chainBounce.penDrainMult
    };
  }
  if (m.setTrap?.enabled) {
    weaponExtra.isSetTrap = true;
    weaponExtra.setTrapClingDuration = m.setTrap.clingDuration;
    weaponExtra.setTrapMaxRange = m.setTrap.maxRange;
    if (m.setTrap.cursorAnchor) weaponExtra.setTrapCursorAnchor = true;
    if (m.setTrap.turnRate !== null) weaponExtra.setTrapTurnRate = m.setTrap.turnRate;
    if (m.setTrap.maxActive !== null) weaponExtra.maxActiveSetTraps = m.setTrap.maxActive;
    if (m.setTrap.group) weaponExtra.setTrapGroup = m.setTrap.group;
  }
  if (m.mergeTraps?.enabled) {
    weaponExtra.canMergeTraps = true;
    weaponExtra.maxTrapMergeLevel = m.mergeTraps.maxLevel;
    weaponExtra.trapMergeRadiusGrowth = m.mergeTraps.radiusGrowth;
    weaponExtra.trapMergeDamageGrowth = m.mergeTraps.damageGrowth;
  }
  if (m.trapAutoTurret?.enabled) {
    weaponExtra.trapAutoTurret = {
      isAutoTurret: true,
      uncontrolled: true,
      hideMount: Boolean(m.trapAutoTurret.hideMount),
      layer: m.trapAutoTurret.layer,
      mountRadiusScale: m.trapAutoTurret.mountRadiusScale,
      widthScale: m.trapAutoTurret.widthScale,
      frontWidthScale: m.trapAutoTurret.frontWidthScale,
      lengthScale: m.trapAutoTurret.lengthScale,
      angleOffset: 0,
      recoilDistance: m.trapAutoTurret.recoilDistance,
      maxRecoilRatio: m.trapAutoTurret.maxRecoilRatio,
      shotKick: m.trapAutoTurret.shotKick,
      turnSpeed: m.trapAutoTurret.turnSpeed,
      autoRange: m.trapAutoTurret.autoRange,
      autoFov: m.trapAutoTurret.autoFov,
      strokeWidth: m.trapAutoTurret.strokeWidth,
      damage: m.trapAutoTurret.damage,
      penetration: m.trapAutoTurret.penetration,
      bulletSpeed: m.trapAutoTurret.bulletSpeed,
      bulletRadius: m.trapAutoTurret.bulletRadius,
      fireRateTicks: m.trapAutoTurret.fireRateTicks,
      lifetime: m.trapAutoTurret.lifetime
    };
  }
  if (m.splitShot?.enabled) {
    weaponExtra.detonationProfile = {
      onDestroy: Boolean(m.splitShot.onDestroy),
      onExpire: Boolean(m.splitShot.onExpire),
      onRightClick: Boolean(m.splitShot.onRightClick),
      scaleFromParent: Boolean(m.splitShot.scaleFromParent),
      anglesDeg: [...m.splitShot.anglesDeg],
      damage: m.splitShot.damage,
      penetration: m.splitShot.penetration,
      bulletSpeed: m.splitShot.bulletSpeed,
      bulletSize: m.splitShot.bulletSize,
      lifetime: m.splitShot.lifetime
    };
  }
  if (m.missileProfile) weaponExtra.missileProfile = deepCloneObj(m.missileProfile);
  if (m.pelletGroups) weaponExtra.pelletGroups = deepCloneObj(m.pelletGroups);
  if (m.bulletCenterProp) weaponExtra.bulletCenterProp = deepCloneObj(m.bulletCenterProp);
  if (m.bulletRadiusOverride !== null) weaponExtra.bulletRadius = m.bulletRadiusOverride;
  if (m.bulletAngleOffset !== null) weaponExtra.bulletAngleOffset = m.bulletAngleOffset;
  if (m.lineJoin) geom.lineJoin = m.lineJoin;
  if (m.strokeWidth !== null) geom.strokeWidth = m.strokeWidth;
  if (m.extraDroneOptions && weaponExtra.droneOptions) {
    weaponExtra.droneOptions = { ...deepCloneObj(m.extraDroneOptions), ...weaponExtra.droneOptions };
  }
}

function extractCannonFromTurret(t) {
  const w = t?.weapon || {};
  const fallbackReload = t?.reload ?? 1;
  const raw = {};
  if ([WEAPON_TYPE.READY_RACK, WEAPON_TYPE.THERMAL, WEAPON_TYPE.COOLDOWN, WEAPON_TYPE.ENERGY].includes(w.type)) {
    raw.type = w.type;
  } else {
    raw.type = WEAPON_TYPE.READY_RACK;
  }
  if (w.maxRack !== undefined) raw.maxRack = w.maxRack;
  if (w.refillSpeed !== undefined) raw.refillSpeed = w.refillSpeed;
  if (w.refillSec !== undefined) raw.refillSec = w.refillSec;
  if (w.minRefillSec !== undefined) raw.minRefillSec = w.minRefillSec;
  if (w.heatPerShot !== undefined) raw.heatPerShot = w.heatPerShot;
  if (w.coolRate !== undefined) raw.coolRate = w.coolRate;
  if (w.overheatLockoutTime !== undefined) raw.overheatLockoutTime = w.overheatLockoutTime;
  if (w.maxEnergy !== undefined) raw.maxEnergy = w.maxEnergy;
  if (w.costPerShot !== undefined) raw.costPerShot = w.costPerShot;
  if (w.rechargeRate !== undefined) raw.rechargeRate = w.rechargeRate;
  if (w.rechargeDelaySec !== undefined) raw.rechargeDelaySec = w.rechargeDelaySec;
  if (w.minRechargeDelaySec !== undefined) raw.minRechargeDelaySec = w.minRechargeDelaySec;
  if (w.chargeWeapon !== undefined) raw.chargeWeapon = Boolean(w.chargeWeapon);
  if (w.chargeDurationSec !== undefined) raw.chargeDurationSec = w.chargeDurationSec;
  if (w.minChargeDurationSec !== undefined) raw.minChargeDurationSec = w.minChargeDurationSec;
  if (w.minChargeCostRatio !== undefined) raw.minChargeCostRatio = w.minChargeCostRatio;
  if (w.chargeScale && typeof w.chargeScale === 'object') raw.chargeScale = deepCloneObj(w.chargeScale);
  return normalizeBarrelCannon(raw, fallbackReload);
}

function extractMechanicsFromTurret(t) {
  const w = t?.weapon || {};
  const raw = {
    isHealing: Boolean(t?.isHealing || w.isHealing),
    hidden: Boolean(t?.hidden || w.hidden),
    drawAboveTank: Boolean(t?.drawAboveTank || w.drawAboveTank),
    mountOnHull: Boolean(t?.mountOnHull || w.mountOnHull),
    bulletSpeedJitter: w.bulletSpeedJitter ?? t?.bulletSpeedJitter ?? 0,
    barrelRecoilAmount: t?.barrelRecoilAmount ?? w.barrelRecoilAmount ?? null,
    barrelRecoilDecay: t?.barrelRecoilDecay ?? w.barrelRecoilDecay ?? null,
    rotaryIndex: t?.rotaryIndex ?? w.rotaryIndex ?? null,
    rotaryDrum: Boolean(t?.rotaryDrum || w.rotaryDrum),
    ...(t?.muzzleFlash || w.muzzleFlash ? { muzzleFlash: deepCloneObj(t?.muzzleFlash || w.muzzleFlash) } : {}),
    isSatellite: Boolean(t?.isSatellite || w.isSatellite),
    manualDroneSpawn: Boolean(w.manualDroneSpawn || t?.manualDroneSpawn),
    droneLifetimePenScale: w.droneLifetimePenScale ?? t?.droneLifetimePenScale ?? null,
    maxDronesForType: w.maxDronesForType ?? t?.maxDronesForType ?? null,
    droneGroup: t?.droneGroup ?? w.droneGroup ?? null
  };
  const wp = t?.waveProfile || w.waveProfile;
  if (wp && typeof wp === 'object' && wp.enabled !== false) {
    raw.wave = { ...wp, enabled: true };
  }
  if (t?.isBoomerang || w.isBoomerang) {
    raw.boomerang = {
      enabled: true,
      maxRange: t?.boomerangMaxRange ?? w.boomerangMaxRange,
      minHoverSec: t?.boomerangMinHoverSec ?? w.boomerangMinHoverSec,
      maxHoverSec: t?.boomerangMaxHoverSec ?? w.boomerangMaxHoverSec,
      speedLifeDecay: t?.boomerangSpeedLifeDecay ?? w.boomerangSpeedLifeDecay
    };
  }
  const cb = w.chainBounce || t?.chainBounce;
  if (cb && typeof cb === 'object' && cb.enabled !== false) {
    raw.chainBounce = { ...cb, enabled: true };
  }
  if (w.isSetTrap || t?.isSetTrap) {
    raw.setTrap = {
      enabled: true,
      clingDuration: w.setTrapClingDuration ?? t?.setTrapClingDuration,
      maxRange: w.setTrapMaxRange ?? t?.setTrapMaxRange,
      cursorAnchor: Boolean(w.setTrapCursorAnchor || t?.setTrapCursorAnchor),
      turnRate: w.setTrapTurnRate ?? t?.setTrapTurnRate ?? null,
      maxActive: w.maxActiveSetTraps ?? t?.maxActiveSetTraps ?? null,
      group: w.setTrapGroup ?? t?.setTrapGroup ?? null
    };
  }
  if (w.canMergeTraps || t?.canMergeTraps) {
    raw.mergeTraps = {
      enabled: true,
      maxLevel: w.maxTrapMergeLevel ?? t?.maxTrapMergeLevel,
      radiusGrowth: w.trapMergeRadiusGrowth ?? t?.trapMergeRadiusGrowth,
      damageGrowth: w.trapMergeDamageGrowth ?? t?.trapMergeDamageGrowth
    };
  }
  const tat = t?.trapAutoTurret || w.trapAutoTurret;
  if (tat && typeof tat === 'object') {
    raw.trapAutoTurret = { ...tat, enabled: true };
  }
  const det = t?.detonationProfile || w.detonationProfile;
  if (det && typeof det === 'object' && !det.useCustomBurst && Array.isArray(det.anglesDeg) && det.anglesDeg.length > 0) {
    raw.splitShot = {
      enabled: true,
      onDestroy: det.onDestroy !== false,
      onExpire: det.onExpire !== false,
      onRightClick: Boolean(det.onRightClick),
      scaleFromParent: det.scaleFromParent !== false,
      anglesDeg: det.anglesDeg,
      damage: det.damage,
      penetration: det.penetration,
      bulletSpeed: det.bulletSpeed,
      bulletSize: det.bulletSize,
      lifetime: det.lifetime
    };
  }
  const mp = t?.missileProfile || w.missileProfile;
  if (mp && typeof mp === 'object') raw.missileProfile = deepCloneObj(mp);
  const pg = t?.pelletGroups || w.pelletGroups;
  if (Array.isArray(pg) && pg.length > 0) raw.pelletGroups = deepCloneObj(pg);
  const bcp = t?.bulletCenterProp || w.bulletCenterProp;
  if (bcp && typeof bcp === 'object') raw.bulletCenterProp = deepCloneObj(bcp);
  if (t?.bulletRadius !== undefined || w.bulletRadius !== undefined) {
    raw.bulletRadiusOverride = t?.bulletRadius ?? w.bulletRadius;
  }
  if (t?.bulletAngleOffset !== undefined || w.bulletAngleOffset !== undefined) {
    const bao = t?.bulletAngleOffset ?? w.bulletAngleOffset;
    if (Number(bao) !== 0) raw.bulletAngleOffset = bao;
  }
  if (t?.lineJoin) raw.lineJoin = t.lineJoin;
  if (t?.strokeWidth !== undefined) raw.strokeWidth = t.strokeWidth;
  const dOpts = w.droneOptions || t?.droneOptions;
  if (dOpts && typeof dOpts === 'object') {
    const extra = {};
    for (const k of ['sizeMultiplier', 'speedMultiplier', 'damageMultiplier', 'hpMultiplier', 'penetrationMultiplier', 'lifetime', 'acceleration', 'maxSpeed', 'drag', 'orbitRadius', 'turret', 'isMinion', 'passiveForwardDrift', 'isSatellite', 'spawnEjectTimer']) {
      if (dOpts[k] !== undefined) extra[k] = deepCloneObj(dOpts[k]) ?? dOpts[k];
    }
    if (Object.keys(extra).length > 0) raw.extraDroneOptions = extra;
  }
  return normalizeBarrelMechanics(raw);
}

/**
 * Compiles a normalized CustomTankDoc into a live game CONFIG.CHASSIS entry.
 */
export function compileCustomTankToChassis(rawDoc) {
  const doc = normalizeCustomTankDoc(rawDoc);
  const projMap = new Map(doc.projectiles.map(p => [p.id, p]));
  const firepower = computeTankFirepower(doc);
  const firepowerReloadPenalty = firepower.rateScale < 1 ? (1 / Math.max(0.12, firepower.rateScale)) : 1.0;

  const bodyIndex = doc.layers.findIndex(l => l.kind === 'body');
  const radiusMultiplier = roundNum((doc.body.size || 50) / 50, 3);
  const safeRadiusMult = Math.max(0.1, radiusMultiplier);
  // Runtime renderers & weapons scale turrets by (radius / 25) = radiusMultiplier * levelScale,
  // while customParts & editor coordinates are in actual (r = 25 * radiusMultiplier) units.
  const editorToTurretScale = EDITOR_TO_GAME_SCALE / safeRadiusMult;
  const turrets = [];
  const customParts = [];
  const orbitShields = [];
  let maxDronesTotal = 0;
  let hasAutoDrones = false;
  let hasManualDrones = false;
  let hasNecroBarrel = false;
  let hasFactoryMinion = false;
  let hasDelay = false;

  // Map auto-turret mount IDs -> their attached child barrels
  const turretById = new Map();
  const turretChildren = new Map();
  for (let i = 0; i < doc.layers.length; i++) {
    const l = doc.layers[i];
    if (l.kind === 'turret') {
      turretById.set(l.id, l);
      turretChildren.set(l.id, []);
    }
  }
  for (let i = 0; i < doc.layers.length; i++) {
    const l = doc.layers[i];
    if (l.kind === 'barrel' && l.parentId && turretChildren.has(l.parentId)) {
      turretChildren.get(l.parentId).push(l);
    }
  }

  const applyProjectileSpecToWeaponExtra = (weaponExtra, proj, isNecro, isDrone, isTrap) => {
    if (!proj) return;
    const spec = compileProjectileRuntimeSpec(proj, projMap, 0);
    if (!spec) return;
    weaponExtra.bulletSides = spec.sides;
    weaponExtra.bulletShape = spec.shape;
    if (spec.innerRadiusRatio !== undefined) {
      weaponExtra.bulletInnerRadius = spec.innerRadiusRatio;
    }
    if (spec.hasCustomSpin) {
      weaponExtra.bulletSpinSpeed = spec.spinSpeed;
    }
    if (!spec.sameColorAsBody && spec.fillColor) {
      weaponExtra.bulletColor = spec.fillColor;
      weaponExtra.bulletStrokeColor = spec.strokeColor;
    }
    if (spec.subParts.length > 0 || spec.subBarrels.length > 0 || spec.subTurrets.length > 0 || spec.burst || spec.hasCustomSpin) {
      weaponExtra.customProjectile = spec;
    }
    if (spec.burst) {
      weaponExtra.detonationProfile = {
        onRightClick: spec.burst.onRightClick,
        onDestroy: spec.burst.onDestroy,
        onExpire: spec.burst.onExpire,
        useCustomBurst: true
      };
    }
    if (isDrone) {
      const beh = spec.droneBehavior;
      const isSwarm = spec.droneStyle === 'swarm';
      const isMinion = Boolean(beh.keepsDistance);
      if (isMinion) hasFactoryMinion = true;
      const isAuto = !beh.followsCursor;
      const droneCap = isNecro ? 20 : (proj.maxDrones || 4);
      maxDronesTotal += droneCap;
      if (isAuto) hasAutoDrones = true;
      else hasManualDrones = true;

      // Convert projectile sub-barrels & sub-turrets into Drone turrets so armed drones & Factory minions work natively!
      const droneTurrets = [];
      for (let bi = 0; bi < spec.subBarrels.length; bi++) {
        const sb = spec.subBarrels[bi];
        const bSt = sb.stats || {};
        droneTurrets.push({
          enabled: true,
          isAutoTurret: false,
          hideMount: true,
          layer: sb.layer,
          lengthScale: sb.lengthScale,
          widthScale: sb.widthBaseScale,
          frontWidthScale: sb.widthTipScale,
          xOffsetScale: sb.worldXScale,
          yOffsetScale: sb.worldYScale,
          angleOffset: sb.angleOffset,
          verticesScale: sb.verticesScale,
          sameColorAsBody: sb.sameColorAsBody,
          fillColor: sb.fillColor || '#999999',
          strokeColor: sb.strokeColor || '#727272',
          shootsBullet: sb.shootsBullet && (sb.alwaysFire || !spec.burst),
          damage: bSt.damage ?? 0.55,
          penetration: bSt.penetration ?? 0.55,
          bulletSpeed: bSt.bulletSpeed ?? 1.0,
          bulletSize: bSt.bulletSize ?? 1.0,
          reload: bSt.reload ?? 1.2,
          spread: ((bSt.spread ?? 1) * Math.PI) / 180,
          bulletsPerShot: bSt.bulletsPerShot ?? 1,
          lifetime: bSt.lifetime ?? 1.8,
          fireDelay: bSt.fireDelay ?? 0,
          bulletOptions: sb.childSpec ? {
            shape: sb.childSpec.shape,
            sides: sb.childSpec.sides,
            innerRadiusRatio: sb.childSpec.innerRadiusRatio,
            fillColor: sb.childSpec.fillColor || undefined,
            strokeColor: sb.childSpec.strokeColor || undefined,
            spinSpeed: sb.childSpec.hasCustomSpin ? sb.childSpec.spinSpeed : undefined,
            isTrap: sb.childSpec.isTrap,
            drag: sb.childSpec.isTrap ? sb.childSpec.trapDrag : undefined,
            customProjectile: sb.childSpec
          } : undefined
        });
      }
      for (let ti = 0; ti < spec.subTurrets.length; ti++) {
        const st = spec.subTurrets[ti];
        const groupKey = `dt_${st.id}`;
        const tBarrels = st.barrels.length > 0 ? st.barrels : [null];
        for (let cbi = 0; cbi < tBarrels.length; cbi++) {
          const cb = tBarrels[cbi];
          const bSt = cb?.stats || {};
          droneTurrets.push({
            enabled: true,
            isAutoTurret: true,
            uncontrolled: st.uncontrolled,
            autoGroup: groupKey,
            hideMount: cbi < tBarrels.length - 1,
            layer: st.layer,
            mountRadiusScale: st.mountRadiusScale,
            mountXOffsetScale: st.offsetXScale,
            mountYOffsetScale: st.offsetYScale,
            mountFillColor: st.sameColorAsBody ? null : (st.fillColor || '#999999'),
            mountStrokeColor: st.sameColorAsBody ? null : (st.strokeColor || '#727272'),
            mountSameColorAsBody: st.sameColorAsBody,
            autoRange: st.autoRange || 520,
            autoFov: st.autoFov || 360,
            lengthScale: cb ? cb.lengthScale : 0,
            widthScale: cb ? cb.widthBaseScale : 0,
            frontWidthScale: cb ? cb.widthTipScale : 0,
            xOffsetScale: cb ? cb.gapScale : 0,
            yOffsetScale: cb ? cb.offsetScale : 0,
            angleOffset: cb ? cb.angleOffset : st.angleOffset,
            verticesScale: cb ? cb.verticesScale : null,
            sameColorAsBody: cb ? cb.sameColorAsBody : st.sameColorAsBody,
            fillColor: cb ? (cb.fillColor || '#999999') : (st.fillColor || '#999999'),
            strokeColor: cb ? (cb.strokeColor || '#727272') : (st.strokeColor || '#727272'),
            shootsBullet: cb ? cb.shootsBullet : false,
            damage: bSt.damage ?? 0.45,
            penetration: bSt.penetration ?? 0.5,
            bulletSpeed: bSt.bulletSpeed ?? 1.0,
            bulletSize: bSt.bulletSize ?? 0.85,
            reload: bSt.reload ?? 1.15,
            spread: ((bSt.spread ?? 1) * Math.PI) / 180,
            bulletsPerShot: bSt.bulletsPerShot ?? 1,
            lifetime: bSt.lifetime ?? 1.6,
            fireDelay: bSt.fireDelay ?? 0,
            bulletOptions: cb?.childSpec ? {
              shape: cb.childSpec.shape,
              sides: cb.childSpec.sides,
              innerRadiusRatio: cb.childSpec.innerRadiusRatio,
              fillColor: cb.childSpec.fillColor || undefined,
              strokeColor: cb.childSpec.strokeColor || undefined,
              spinSpeed: cb.childSpec.hasCustomSpin ? cb.childSpec.spinSpeed : undefined,
              isTrap: cb.childSpec.isTrap,
              drag: cb.childSpec.isTrap ? cb.childSpec.trapDrag : undefined,
              customProjectile: cb.childSpec
            } : undefined
          });
        }
      }

      weaponExtra.isAutoDrone = isAuto;
      weaponExtra.maxDrones = droneCap;
      weaponExtra.droneOptions = {
        isAutoDrone: isAuto,
        isNecromancerDrone: isNecro,
        isMinion,
        droneStyle: spec.droneStyle,
        passiveForwardDrift: isSwarm,
        followsCursor: beh.followsCursor,
        rightClickRepels: beh.rightClickRepels,
        keepsDistance: isMinion,
        sides: spec.sides,
        shape: spec.shape,
        innerRadiusRatio: spec.innerRadiusRatio,
        fillColor: spec.fillColor || undefined,
        strokeColor: spec.strokeColor || undefined,
        spinSpeed: spec.hasCustomSpin ? spec.spinSpeed : 0,
        lifetime: isSwarm ? 4.2 : undefined,
        turrets: droneTurrets,
        customParts: spec.subParts,
        customProjectile: spec
      };
    }
  };

  const layerById = new Map();
  for (let i = 0; i < doc.layers.length; i++) {
    if (doc.layers[i] && doc.layers[i].id) layerById.set(doc.layers[i].id, doc.layers[i]);
  }
  const barrelLayerMeta = new Map();

  for (let i = 0; i < doc.layers.length; i++) {
    const l = doc.layers[i];
    if (l.kind === 'body') continue;

    // Skip barrels whose parent is an Auto Turret (they are compiled as part of the Auto Turret group!)
    if (l.kind === 'barrel' && l.parentId && turretById.has(l.parentId)) {
      continue;
    }

    const fallbackOrder = i < bodyIndex ? -(bodyIndex - i) : (i - bodyIndex);
    const drawOrder = (l.zOrder !== null && l.zOrder !== undefined && Number.isFinite(Number(l.zOrder))) ? Number(l.zOrder) : fallbackOrder;
    const tf = resolveEditorLayerTransform(l, doc.layers);

    if (l.kind === 'barrel') {
      const proj = projMap.get(l.fires) || null;
      const isNone = !l.fires || l.fires === 'none';
      const isNecro = l.fires === 'raised_shapes';
      if (isNecro) hasNecroBarrel = true;

      const isDrone = Boolean((proj && proj.kind === 'drone') || isNecro);
      const isTrap = Boolean(proj && proj.kind === 'trap');
      const st = l.stats || {};
      if ((st.fireDelay || 0) > 0) hasDelay = true;

      const baseWidthGame = roundNum((20 * (l.widthBase || 1)) / safeRadiusMult, 2);
      const tipWidthGame = roundNum((20 * (l.widthTip || 1)) / safeRadiusMult, 2);
      const lengthGame = roundNum((l.length || 96) * editorToTurretScale, 2);
      const gapGame = roundNum((l.gap || 0) * editorToTurretScale, 2);
      const offsetGame = roundNum((l.offset || 0) * editorToTurretScale, 2);
      const pivotXGame = roundNum(tf.pivotWorldX * editorToTurretScale, 2);
      const pivotYGame = roundNum(tf.pivotWorldY * editorToTurretScale, 2);

      let verticesGame = undefined;
      if (Array.isArray(l.customVertices) && l.customVertices.length >= 3) {
        verticesGame = l.customVertices.map(([vx, vy]) => [
          roundNum(vx * editorToTurretScale, 2),
          roundNum(vy * editorToTurretScale, 2)
        ]);
      }

      const effReload = roundNum((st.reload || 1) * firepowerReloadPenalty, 3);
      const barrelFill = l.sameColorAsBody ? null : (l.color || '#999999');
      const barrelStroke = barrelFill ? computeStrokeColor(barrelFill) : null;

      const weaponExtra = {
        type: isDrone ? WEAPON_TYPE.DRONE_SPAWNER : WEAPON_TYPE.READY_RACK,
        isTrap,
        trapDrag: isTrap ? (proj?.trapDrag ?? 4.5) : undefined,
        isAutoDrone: isDrone ? Boolean(proj && proj.droneBehavior?.followsCursor === false) : false,
        isNecroSpawner: isNecro,
        layer: drawOrder,
        fireTrigger: l.rightClickOnly ? 'secondary' : 'primary',
        alwaysFire: Boolean(l.alwaysFire),
        bulletsPerShot: st.bulletsPerShot || 1,
        lifetime: st.lifetime || 3,
        fireDelay: st.fireDelay || 0
      };
      applyCannonToWeaponExtra(weaponExtra, l.cannon, isDrone, st.reload || 1);

      if (isNecro && !proj) {
        maxDronesTotal += 20;
        hasManualDrones = true;
        weaponExtra.droneOptions = {
          isAutoDrone: false,
          isNecromancerDrone: true,
          sides: 4
        };
      } else {
        applyProjectileSpecToWeaponExtra(weaponExtra, proj, isNecro, isDrone, isTrap);
      }

      const geomObj = {
        width: baseWidthGame,
        frontWidth: tipWidthGame,
        length: lengthGame,
        angleOffset: tf.angleDeg,
        xOffset: gapGame,
        yOffset: offsetGame,
        shootsBullet: !isNone,
        playsRecoil: !isNone,
        vertices: verticesGame,
        fillColor: barrelFill || undefined,
        strokeColor: barrelStroke || undefined,
        ...(Number.isFinite(Number(l.strokeWidth)) && Number(l.strokeWidth) > 0
          ? { strokeWidth: roundNum(clamp(Number(l.strokeWidth), 0.5, 12) * EDITOR_TO_GAME_SCALE, 2) }
          : {}),
        layer: drawOrder
      };
      applyMechanicsToGeomAndExtra(geomObj, weaponExtra, l.mechanics);

      const turret = createBarrelTurret(
        geomObj,
        {
          damage: st.damage ?? 1,
          penetration: st.penetration ?? 1,
          bulletSpeed: st.bulletSpeed ?? 1,
          bulletSize: st.bulletSize ?? 1,
          reload: effReload,
          spread: st.spread ?? 1,
          recoil: st.recoil ?? 1,
          knockback: st.knockback ?? 1,
          launchSpeed: st.launchSpeed ?? 1,
          bulletsPerShot: st.bulletsPerShot ?? 1,
          lifetime: st.lifetime ?? 3,
          fireDelay: st.fireDelay ?? 0
        },
        weaponExtra
      );

      turret.sameColorAsBody = Boolean(l.sameColorAsBody);
      turret.alwaysFire = Boolean(l.alwaysFire);
      turret.pivotX = pivotXGame;
      turret.pivotY = pivotYGame;
      turret.customLayerId = l.id;
      if (l.isModelNativeBarrel && doc.customModel && doc.customModel !== 'otherworld_blank') {
        turret.isModelNativeBarrel = true;
      }
      const barrelTurretIdx = turrets.length;
      turrets.push(turret);
      barrelLayerMeta.set(l.id, {
        index: barrelTurretIdx,
        angleRad: roundNum(((tf.angleDeg || 0) * Math.PI) / 180, 4),
        hasXOffset: gapGame > 0,
        xOffset: gapGame,
      });
      continue;
    }

    if (l.kind === 'turret') {
      // Auto Turret Group: mount body + 0, 1, or many separate child barrel layers sharing `autoGroup`
      const mountTxGame = roundNum(tf.worldX * editorToTurretScale, 2);
      const mountTyGame = roundNum(tf.worldY * editorToTurretScale, 2);
      const mountRGame = roundNum((l.mountSize || 22) * editorToTurretScale, 2);
      const mountFill = l.sameColorAsBody ? null : (l.color || '#999999');
      const mountStroke = mountFill ? computeStrokeColor(mountFill) : null;
      const children = turretChildren.get(l.id) || [];

      if (children.length === 0) {
        // Standalone turret mount body with no barrels attached yet
        const tAngRad = ((tf.angleDeg || 0) * Math.PI) / 180;
        const xOffRot = roundNum(mountTxGame * Math.cos(-tAngRad) - mountTyGame * Math.sin(-tAngRad), 2);
        const yOffRot = roundNum(mountTxGame * Math.sin(-tAngRad) + mountTyGame * Math.cos(-tAngRad), 2);
        const mountOnly = createBarrelTurret(
          {
            width: 0,
            frontWidth: 0,
            length: 0,
            angleOffset: tf.angleDeg,
            xOffset: xOffRot,
            yOffset: yOffRot,
            isAutoTurret: true,
            uncontrolled: l.uncontrolled !== false,
            mountRadius: mountRGame,
            autoRange: l.autoRange || 640,
            autoFov: l.autoFov || 360,
            autoGroup: l.id,
            shootsBullet: false,
            playsRecoil: false,
            fillColor: mountFill || undefined,
            strokeColor: mountStroke || undefined,
            layer: drawOrder
          },
          {},
          { type: WEAPON_TYPE.READY_RACK, maxRack: 1, layer: drawOrder }
        );
        mountOnly.sameColorAsBody = Boolean(l.sameColorAsBody);
        mountOnly.mountSameColorAsBody = Boolean(l.sameColorAsBody);
        mountOnly.mountFillColor = mountFill || undefined;
        mountOnly.mountStrokeColor = mountStroke || undefined;
        mountOnly.customLayerId = l.id;
        turrets.push(mountOnly);
        continue;
      }

      for (let ci = 0; ci < children.length; ci++) {
        const cb = children[ci];
        const proj = projMap.get(cb.fires) || null;
        const isNone = !cb.fires || cb.fires === 'none';
        const isNecro = cb.fires === 'raised_shapes';
        const isDrone = Boolean((proj && proj.kind === 'drone') || isNecro);
        const isTrap = Boolean(proj && proj.kind === 'trap');
        const st = cb.stats || {};
        if ((st.fireDelay || 0) > 0) hasDelay = true;

        const childAngleDeg = (tf.angleDeg || 0) + (cb.angle || 0);
        const childAngleRad = (childAngleDeg * Math.PI) / 180;
        // Rotate tank-local mount center by -childAngleRad so worldRenderer & weapons.js place mount at exact (mountTxGame, mountTyGame)
        const xOffRot = roundNum(mountTxGame * Math.cos(-childAngleRad) - mountTyGame * Math.sin(-childAngleRad), 2);
        const yOffRot = roundNum(mountTxGame * Math.sin(-childAngleRad) + mountTyGame * Math.cos(-childAngleRad), 2);

        const effReload = roundNum((st.reload || 1.15) * firepowerReloadPenalty, 3);
        const bFill = cb.sameColorAsBody ? null : (cb.color || '#999999');
        const bStroke = bFill ? computeStrokeColor(bFill) : null;
        let verticesGame = undefined;
        if (Array.isArray(cb.customVertices) && cb.customVertices.length >= 3) {
          verticesGame = cb.customVertices.map(([vx, vy]) => [
            roundNum(vx * editorToTurretScale, 2),
            roundNum(vy * editorToTurretScale, 2)
          ]);
        }

        const weaponExtra = {
          type: isDrone ? WEAPON_TYPE.DRONE_SPAWNER : WEAPON_TYPE.READY_RACK,
          isTrap,
          trapDrag: isTrap ? (proj?.trapDrag ?? 4.5) : undefined,
          isNecroSpawner: isNecro,
          autoGroup: l.id,
          layer: drawOrder,
          fireTrigger: cb.rightClickOnly ? 'secondary' : 'primary',
          alwaysFire: Boolean(cb.alwaysFire),
          bulletsPerShot: st.bulletsPerShot || 1,
          lifetime: st.lifetime || 2.5,
          fireDelay: st.fireDelay || 0
        };
        applyCannonToWeaponExtra(weaponExtra, cb.cannon, isDrone, st.reload || 1.15);
        applyProjectileSpecToWeaponExtra(weaponExtra, proj, isNecro, isDrone, isTrap);

        const atGeom = {
          width: roundNum((20 * (cb.widthBase || 0.65)) / safeRadiusMult, 2),
          frontWidth: roundNum((20 * (cb.widthTip || 0.65)) / safeRadiusMult, 2),
          length: roundNum((cb.length || 52) * editorToTurretScale, 2),
          angleOffset: childAngleDeg,
          xOffset: xOffRot,
          yOffset: yOffRot,
          barrelXOffset: roundNum((cb.gap || 0) * editorToTurretScale, 2),
          barrelYOffset: roundNum((cb.offset || 0) * editorToTurretScale, 2),
          isAutoTurret: true,
          uncontrolled: l.uncontrolled !== false,
          mountRadius: mountRGame,
          hideMount: l.hideMount ? true : (ci < children.length - 1), // Draw mount circle once on top of all child barrels
          autoRange: l.autoRange || 640,
          autoFov: l.autoFov || 360,
          ...(l.autoTurnSpeed !== null && l.autoTurnSpeed !== undefined ? { autoTurnSpeed: l.autoTurnSpeed } : {}),
          ...(l.mountOnHull ? { mountOnHull: true } : {}),
          ...(l.manualAutoAim ? { manualAutoAim: true } : {}),
          autoGroup: l.id,
          shootsBullet: !isNone,
          playsRecoil: !isNone,
          vertices: verticesGame,
          fillColor: bFill || undefined,
          strokeColor: bStroke || undefined,
          layer: drawOrder
        };
        applyMechanicsToGeomAndExtra(atGeom, weaponExtra, cb.mechanics);

        const atBarrel = createBarrelTurret(
          atGeom,
          {
            damage: st.damage ?? 0.55,
            penetration: st.penetration ?? 0.65,
            bulletSpeed: st.bulletSpeed ?? 1.0,
            bulletSize: st.bulletSize ?? 0.72,
            reload: effReload,
            spread: st.spread ?? 1.0,
            recoil: st.recoil ?? 0.15,
            knockback: st.knockback ?? 0.6,
            launchSpeed: st.launchSpeed ?? 1.0,
            bulletsPerShot: st.bulletsPerShot ?? 1,
            lifetime: st.lifetime ?? 2.5,
            fireDelay: st.fireDelay ?? 0
          },
          weaponExtra
        );
        atBarrel.sameColorAsBody = Boolean(cb.sameColorAsBody);
        atBarrel.mountSameColorAsBody = Boolean(l.sameColorAsBody);
        atBarrel.mountFillColor = mountFill || undefined;
        atBarrel.mountStrokeColor = mountStroke || undefined;
        atBarrel.customLayerId = cb.id;
        atBarrel.customTurretGroupId = l.id;
        turrets.push(atBarrel);
      }
      continue;
    }

    if (l.kind === 'part') {
      if (l.partType === 'orbit_shield') {
        const os = l.orbitShield || {};
        const ringColor = os.ringColor || '#343444';
        const nodeColor = l.sameColorAsBody ? (doc.body.color || '#00b2e1') : (os.nodeColor || l.color || '#5c5c64');
        orbitShields.push({
          count: Math.max(1, Math.round(Number(os.count) || 2)),
          showRing: os.showRing !== false,
          ringRadiusMultiplier: roundNum(clamp(os.ringRadiusMultiplier ?? 1.88, 0.8, 5.0), 2),
          ringThicknessMultiplier: roundNum(clamp(os.ringThicknessMultiplier ?? 0.22, 0.04, 1.0), 2),
          ringColor,
          ringStroke: os.ringStroke || computeStrokeColor(ringColor),
          nodeSides: clamp(Math.round(Number(os.nodeSides ?? l.sides ?? 6)), 0, 16),
          nodeRadiusMultiplier: roundNum(clamp(os.nodeRadiusMultiplier ?? 0.50, 0.12, 1.6), 2),
          nodeColor,
          nodeStroke: l.sameColorAsBody ? computeStrokeColor(nodeColor) : (os.nodeStroke || computeStrokeColor(nodeColor)),
          nodeAngleOffset: roundNum(Number(os.nodeAngleOffset) || 0, 4),
          spinSpeed: roundNum(Number(os.spinSpeed ?? 0.65), 3),
          initialAngle: roundNum(Number(os.initialAngle ?? (-Math.PI * 0.75)), 4),
          deflectPenetrationDrain: roundNum(clamp(os.deflectPenetrationDrain ?? 1.0, 0, 10), 2),
          parryChance: roundNum(clamp(os.parryChance ?? 0.2, 0, 1), 2)
        });
        continue;
      }
      const partFill = l.sameColorAsBody ? null : (l.color || '#555555');
      const partStroke = partFill ? (l.strokeColor || computeStrokeColor(partFill)) : null;
      const partStrokeW = (l.strokeWidth !== undefined && l.strokeWidth !== null && Number.isFinite(Number(l.strokeWidth)) && Number(l.strokeWidth) >= 0)
        ? roundNum(clamp(Number(l.strokeWidth), 0, 12) * EDITOR_TO_GAME_SCALE, 2)
        : undefined;
      const partDetailLinesGame = Array.isArray(l.detailLines) && l.detailLines.length > 0
        ? l.detailLines.slice(0, 64).map(dl => [
            roundNum((Number(dl[0]) || 0) * EDITOR_TO_GAME_SCALE, 2),
            roundNum((Number(dl[1]) || 0) * EDITOR_TO_GAME_SCALE, 2),
            roundNum((Number(dl[2]) || 0) * EDITOR_TO_GAME_SCALE, 2),
            roundNum((Number(dl[3]) || 0) * EDITOR_TO_GAME_SCALE, 2),
            dl[4] || '#333333',
            roundNum(clamp((Number(dl[5]) || 1.5) * EDITOR_TO_GAME_SCALE, 0.25, 8), 2)
          ])
        : undefined;
      let partVerticesGame = undefined;
      let effectiveRadiusGame = roundNum((l.size || 30) * EDITOR_TO_GAME_SCALE, 2);
      if (Array.isArray(l.customVertices) && l.customVertices.length >= 3) {
        partVerticesGame = l.customVertices.map(([vx, vy]) => [
          roundNum(vx * EDITOR_TO_GAME_SCALE, 2),
          roundNum(vy * EDITOR_TO_GAME_SCALE, 2)
        ]);
        let maxR = effectiveRadiusGame;
        for (let vi = 0; vi < partVerticesGame.length; vi++) {
          const vr = Math.hypot(partVerticesGame[vi][0], partVerticesGame[vi][1]);
          if (vr > maxR) maxR = vr;
        }
        effectiveRadiusGame = roundNum(maxR, 2);
      }
      customParts.push({
        id: l.id,
        name: l.name,
        layer: drawOrder,
        ...(l.parentId ? {
          parentId: l.parentId,
          localOffsetX: roundNum((Number(l.offsetX) || 0) * EDITOR_TO_GAME_SCALE, 2),
          localOffsetY: roundNum((Number(l.offsetY) || 0) * EDITOR_TO_GAME_SCALE, 2),
          localAngle: roundNum(((Number(l.angle) || 0) * Math.PI) / 180, 4),
        } : {}),
        sides: l.sides ?? 3,
        isStar: Boolean(l.isStar),
        radius: effectiveRadiusGame,
        ...(partVerticesGame ? { vertices: partVerticesGame } : {}),
        angleOffset: ((tf.angleDeg || 0) * Math.PI) / 180,
        offsetX: roundNum(tf.x * EDITOR_TO_GAME_SCALE, 2),
        offsetY: roundNum(tf.y * EDITOR_TO_GAME_SCALE, 2),
        pivotX: roundNum((l.pivotX || 0) * EDITOR_TO_GAME_SCALE, 2),
        pivotY: roundNum((l.pivotY || 0) * EDITOR_TO_GAME_SCALE, 2),
        rotationMode: l.rotationMode || 'aim',
        spinSpeed: Number(l.spinSpeed) || 0,
        sameColorAsBody: Boolean(l.sameColorAsBody),
        ...(Number(l.bodyShade) ? { bodyShade: roundNum(clamp(Number(l.bodyShade), -0.4, 0.4), 2) } : {}),
        color: partFill,
        ...(l.useBodyStroke ? { useBodyStroke: true } : {}),
        stroke: partStroke,
        ...(partStrokeW !== undefined ? { strokeWidth: partStrokeW } : {}),
        ...(partDetailLinesGame ? { detailLines: partDetailLinesGame } : {}),
        partType: l.partType || 'looks',
        hitbox: { ...l.hitbox },
        aura: { ...l.aura }
      });
    }
  }

  // Link barrel-mounted custom parts (muzzle brakes, sleeves, recoil collars) to their parent barrel's recoil state
  if (barrelLayerMeta.size > 0 && customParts.length > 0) {
    for (let i = 0; i < customParts.length; i++) {
      const cp = customParts[i];
      if (!cp.parentId || (cp.layer ?? 1) >= 10) continue;
      let curId = cp.parentId;
      let guard = 0;
      while (curId && guard < 8) {
        guard++;
        const meta = barrelLayerMeta.get(curId);
        if (meta) {
          cp.parentBarrelIndex = meta.index;
          cp.parentBarrelAngle = meta.angleRad;
          cp.parentBarrelHasXOffset = meta.hasXOffset;
          cp.parentBarrelXOffset = meta.xOffset;
          break;
        }
        const parentLayer = layerById.get(curId);
        curId = parentLayer ? parentLayer.parentId : null;
      }
    }
  }

  const necroShapes = Object.entries(doc.necromancy || {})
    .filter(([, enabled]) => Boolean(enabled))
    .map(([shapeKey]) => shapeKey);

  const defaultCamZoom = 0.85;
  const fovMult = Math.max(0.5, Number(doc.stats.fov) || 1);
  const cameraZoom = roundNum(defaultCamZoom / fovMult, 3);
  const maxHpMultiplier = roundNum(doc.stats.baseHealth || 1, 3);
  const bodyDamageMultiplier = roundNum(doc.stats.bodyDamage ?? 1, 3);
  const kbMult = Number(doc.stats.knockback ?? 1);
  const knockbackResistance = roundNum(clamp(1 - kbMult, 0, 0.9), 2);

  const allCaps = Object.values(doc.maxStatCaps || {});
  const maxAnyCap = allCaps.length ? Math.max(...allCaps) : 7;
  const blockBulletStats = (doc.maxStatCaps.shellSpeed === 0 && doc.maxStatCaps.shellPenetration === 0 && doc.maxStatCaps.shellDamage === 0 && doc.maxStatCaps.reloadSpeed === 0);

  const descText = typeof doc.description === 'string' ? doc.description.trim() : '';

  const bodyRotDeg = Number(doc.body.rotation ?? doc.body.angle) || 0;
  const bodyUseTeam = doc.body.useTeamColor !== undefined ? Boolean(doc.body.useTeamColor) : (doc.body.teamColor !== false);

  const ab = doc.abilities || createDefaultTankAbilities();
  const dr = doc.droneRules || createDefaultDroneRules();
  const resolvedFiringMode = doc.stats.firingMode === 'simultaneous' || doc.stats.firingMode === 'alternating'
    ? doc.stats.firingMode
    : (hasDelay ? 'alternating' : 'simultaneous');
  const resolvedCameraScope = doc.stats.rightClickScope
    ? (doc.cameraScopeConfig ? deepCloneObj(doc.cameraScopeConfig) : { distanceMultiplier: 1.45, maxDistance: 980 })
    : undefined;

  const compiled = {
    name: doc.name,
    isCustomTank: true,
    customTankId: doc.id,
    tankCodeId: doc.tankCodeId,
    customTankDoc: doc,
    tier: Math.max(0, doc.tier - 1),
    reqLevel: doc.reqLevel,
    shopCost: 0,
    upgradesFrom: [...doc.upgradesFrom],
    upgradesInto: [...doc.upgradesInto],
    desc: descText,
    shortDesc: descText,
    dossier: null,
    sides: doc.body.sides || 0,
    ...(doc.body.isStar && (doc.body.sides || 0) >= 3 ? { bodyIsStar: true } : {}),
    bodyAngleOffset: (bodyRotDeg * Math.PI) / 180,
    radiusMultiplier,
    ...(doc.customModel ? { customModel: doc.customModel } : {}),
    ...(doc.realTankPhysics ? { realTankPhysics: deepCloneObj(doc.realTankPhysics) } : {}),
    ...(doc.bodyEmblem ? { bodyEmblem: deepCloneObj(doc.bodyEmblem) } : {}),
    ...(doc.statLabelOverrides ? { statLabelOverrides: deepCloneObj(doc.statLabelOverrides) } : {}),
    ...(doc.chassisWeapon ? { weapon: deepCloneObj(doc.chassisWeapon) } : {}),
    ...(doc.hullHitbox ? { hullHitbox: deepCloneObj(doc.hullHitbox) } : {}),
    customBodyColor: bodyUseTeam ? null : doc.body.color,
    customBodyStroke: bodyUseTeam ? null : computeStrokeColor(doc.body.color),
    speedMultiplier: doc.stats.moveSpeed || 1,
    cameraZoom,
    ...(resolvedCameraScope ? { cameraScope: resolvedCameraScope } : {}),
    maxHpMultiplier,
    bodyDamageMultiplier,
    knockbackMultiplier: kbMult,
    knockbackResistance,
    autoRotateSpeed: doc.stats.autoRotate || 0,
    ...(doc.alwaysAutoSpin ? { alwaysAutoSpin: true } : {}),
    ...(doc.autoSpinSpeed !== null && doc.autoSpinSpeed !== undefined ? { autoSpinSpeed: doc.autoSpinSpeed } : {}),
    ...((doc.stats.damageResistance || 0) > 0 ? { damageResistance: doc.stats.damageResistance } : {}),
    ...(doc.stats.regenMultiplier !== undefined && doc.stats.regenMultiplier !== 1 ? { regenMultiplier: doc.stats.regenMultiplier } : {}),
    ...(doc.stats.inCombatRegenDelay !== null && doc.stats.inCombatRegenDelay !== undefined ? { inCombatRegenDelay: doc.stats.inCombatRegenDelay } : {}),
    ...(doc.stats.dragMultiplier !== undefined && doc.stats.dragMultiplier !== 1 ? { dragMultiplier: doc.stats.dragMultiplier } : {}),
    ...(doc.stats.turnSpeed !== null && doc.stats.turnSpeed !== undefined ? { turnSpeed: doc.stats.turnSpeed } : {}),
    ...(doc.stats.bodyWeight !== null && doc.stats.bodyWeight !== undefined ? { bodyWeight: doc.stats.bodyWeight } : {}),
    ...(doc.stats.breaksTreesOnContact ? { breaksTreesOnContact: true } : {}),
    ...(ab.hasDashAbility ? { hasDashAbility: true, dashCooldownSec: ab.dashCooldownSec || 4 } : {}),
    ...(ab.isHealing ? { isHealing: true } : {}),
    ...((ab.selfHealPercentPerSec || 0) > 0 ? { selfHealPercentPerSec: ab.selfHealPercentPerSec } : {}),
    ...(ab.isContactHealer ? {
      isContactHealer: true,
      contactHealPerSec: ab.contactHealPerSec,
      contactHealPercentPerSec: ab.contactHealPercentPerSec,
      contactHealPowerScale: ab.contactHealPowerScale
    } : {}),
    ...(ab.secondaryAutoFire === false ? { secondaryAutoFire: false } : {}),
    ...(ab.secondarySpaceFire === false ? { secondarySpaceFire: false } : {}),
    ...(ab.scopeShiftOnly ? { scopeShiftOnly: true } : {}),
    ...(ab.rightClickAimLock ? { rightClickAimLock: true } : {}),
    ...(ab.rotaryBarrel?.enabled ? {
      rotaryBarrel: {
        barrelCount: ab.rotaryBarrel.barrelCount,
        spinUpTime: ab.rotaryBarrel.spinUpTime,
        spinDownTime: ab.rotaryBarrel.spinDownTime,
        fireThreshold: ab.rotaryBarrel.fireThreshold,
        maxSpinSpeed: ab.rotaryBarrel.maxSpinSpeed,
        spinningTurnSpeed: ab.rotaryBarrel.spinningTurnSpeed,
        spreadRadius: ab.rotaryBarrel.spreadRadius
      }
    } : {}),
    ...(ab.satellite?.enabled ? {
      isSatelliteClass: true,
      satelliteConfig: {
        maxSatellites: ab.satellite.maxSatellites,
        minOrbitRadius: ab.satellite.minOrbitRadius,
        defaultOrbitRadius: ab.satellite.defaultOrbitRadius,
        maxOrbitRadius: ab.satellite.maxOrbitRadius,
        expandSpeed: ab.satellite.expandSpeed,
        contractSpeed: ab.satellite.contractSpeed,
        orbitAngularSpeed: ab.satellite.orbitAngularSpeed,
        spawnEjectTimer: ab.satellite.spawnEjectTimer,
        ...(Array.isArray(ab.satellite.groups) ? { groups: deepCloneObj(ab.satellite.groups) } : {})
      }
    } : {}),
    firingMode: resolvedFiringMode,
    turrets,
    customParts,
    ...(orbitShields.length > 0 ? { orbitShield: orbitShields[0] } : {}),
    ...(orbitShields.length > 1 ? { extraOrbitShields: orbitShields.slice(1) } : {}),
    statRules: {
      maxStatLevel: maxAnyCap,
      maxStatCaps: { ...doc.maxStatCaps },
      blockBulletStats
    },
    ...(doc.invisibility?.enabled ? {
      stealth: {
        minAlpha: 0.04,
        fadeInTime: doc.invisibility.timeToVanish || 1.3,
        fadeOutTime: 0.35,
        requireStationary: doc.invisibility.movementReveals !== false,
        revealDistance: doc.invisibility.revealDistance || 0,
        hitsToReveal: doc.invisibility.hitsToReveal || 7,
        shotRevealBump: 0.55
      }
    } : {}),
    ...(maxDronesTotal > 0 ? {
      isDroneClass: true,
      isFactoryClass: hasFactoryMinion,
      maxDrones: Math.min(120, maxDronesTotal),
      droneAI: hasAutoDrones && !hasManualDrones ? 'auto' : undefined
    } : {}),
    ...(dr.unlimitedDrones ? { unlimitedDrones: true } : {}),
    ...(dr.manualDroneSpawn ? { manualDroneSpawn: true } : {}),
    ...(dr.starterDroneCap !== null ? { starterDroneCap: dr.starterDroneCap } : {}),
    ...(dr.dronesPerReloadPoint !== null ? { dronesPerReloadPoint: dr.dronesPerReloadPoint } : {}),
    ...(Array.isArray(dr.maxDronesByReloadPoint) ? { maxDronesByReloadPoint: [...dr.maxDronesByReloadPoint] } : {}),
    ...(dr.sequentialDroneSpawn ? { sequentialDroneSpawn: true } : {}),
    ...(dr.passiveDroneRespawn ? { passiveDroneRespawn: true } : {}),
    ...(dr.baseMaxDrones !== null ? { baseMaxDrones: dr.baseMaxDrones } : {}),
    ...(dr.clearDronesOnUpgrade ? { clearDronesOnUpgrade: true } : {}),
    ...(dr.droneProfile ? { droneProfile: deepCloneObj(dr.droneProfile) } : {}),
    ...(dr.minionBulletProfile ? { minionBulletProfile: deepCloneObj(dr.minionBulletProfile) } : {}),
    ...(dr.chassisDroneOptions ? { droneOptions: deepCloneObj(dr.chassisDroneOptions) } : {}),
    ...(necroShapes.length > 0 ? {
      isDroneClass: true,
      necromancerInfectShapes: necroShapes,
      infectShapeType: necroShapes[0],
      infectSquares: necroShapes.includes('square'),
      maxDrones: Math.max(maxDronesTotal, hasNecroBarrel ? 22 : 16)
    } : {})
  };

  return compiled;
}

/**
 * Decompiles any existing built-in or custom CONFIG.CHASSIS entry into an editable CustomTankDoc.
/**
 * Decompiles any chassis config object (built-in, custom, or imported config snippet)
 * into an editable CustomTankDoc.
 */
export function decompileChassisConfigToDoc(chassisKey, cfg, sequenceNumber = 1, { preserveIdentity = false, keepPresetModel = false } = {}) {
  if (!cfg || typeof cfg !== 'object') return createBlankCustomTank(sequenceNumber);

  // If already a custom tank with stored doc, deep clone it
  if (cfg.isCustomTank && cfg.customTankDoc) {
    const cloned = JSON.parse(JSON.stringify(cfg.customTankDoc));
    cloned.updatedAt = Date.now();
    return normalizeCustomTankDoc(cloned, sequenceNumber);
  }

  const base = createBlankCustomTank(sequenceNumber);
  const safeKey = sanitizeTankId(chassisKey || cfg.name || base.id, base.id);
  const tier = typeof cfg.tier === 'number'
    ? Math.max(1, Math.min(6, cfg.tier + 1))
    : (cfg.reqLevel >= 75 ? 6 : cfg.reqLevel >= 60 ? 5 : cfg.reqLevel >= 45 ? 4 : cfg.reqLevel >= 30 ? 3 : cfg.reqLevel >= 15 ? 2 : 1);

  if (preserveIdentity) {
    base.id = safeKey;
    base.tankCodeId = cfg.tankCodeId || `#${safeKey.toUpperCase().slice(0, 10)}`;
    base.name = String(cfg.name || safeKey).slice(0, 36);
  } else {
    base.id = sanitizeTankId(`${safeKey}_custom_${sequenceNumber}`, base.id);
    base.tankCodeId = `#${safeKey.toUpperCase().slice(0, 8)}_${sequenceNumber}`;
    base.name = `${cfg.name || safeKey} Custom`;
  }
  base.description = (cfg.shortDesc || cfg.desc || '').slice(0, 320);
  base.tier = tier;
  base.reqLevel = cfg.reqLevel || TIER_LEVEL_MAP[tier] || 1;
  base.upgradesFrom = Array.isArray(cfg.upgradesFrom) ? [...cfg.upgradesFrom] : [];
  if (Array.isArray(cfg.upgradesInto)) {
    base.upgradesInto = [...cfg.upgradesInto];
  } else {
    base.upgradesInto = Object.keys(CONFIG.CHASSIS || {}).filter(k => {
      const c = CONFIG.CHASSIS[k];
      return c && !c.isCustomTank && Array.isArray(c.upgradesFrom) && c.upgradesFrom.includes(chassisKey);
    }).slice(0, 8);
  }
  base.basedOn = preserveIdentity ? (cfg.basedOn || null) : chassisKey;
  const resolvedCustomModel = getCustomChassisModel(cfg);
  base.customModel = resolvedCustomModel || null;
  base.realTankPhysics = (cfg.realTankPhysics && typeof cfg.realTankPhysics === 'object')
    ? JSON.parse(JSON.stringify(cfg.realTankPhysics))
    : null;

  const bodyRotDeg = roundNum(((cfg.bodyAngleOffset || 0) * 180) / Math.PI, 1);
  base.body = {
    sides: cfg.sides || 0,
    isStar: Boolean(cfg.bodyIsStar),
    size: roundNum(clamp((cfg.radiusMultiplier || 1) * 50, 20, 150), 1),
    rotation: bodyRotDeg,
    angle: bodyRotDeg,
    useTeamColor: !cfg.customBodyColor,
    teamColor: !cfg.customBodyColor,
    color: cfg.customBodyColor || '#00b2e1'
  };

  const kbVal = Number.isFinite(Number(cfg.knockbackMultiplier))
    ? Number(cfg.knockbackMultiplier)
    : (1 - (cfg.knockbackResistance || 0));

  base.stats = {
    moveSpeed: roundNum(cfg.speedMultiplier || 1, 2),
    fov: roundNum(0.85 / (cfg.cameraZoom || 0.85), 2),
    rightClickScope: Boolean(cfg.cameraScope),
    knockback: roundNum(kbVal, 2),
    autoRotate: roundNum(cfg.autoRotateSpeed || (cfg.alwaysAutoSpin ? 32 : 0), 0),
    baseHealth: roundNum(cfg.maxHpMultiplier || 1, 2),
    bodyDamage: roundNum(cfg.bodyDamageMultiplier || 1, 2),
    firingMode: ['simultaneous', 'alternating'].includes(cfg.firingMode) ? cfg.firingMode : 'auto',
    damageResistance: roundNum(cfg.damageResistance || 0, 3),
    regenMultiplier: roundNum(cfg.regenMultiplier ?? 1, 2),
    inCombatRegenDelay: cfg.inCombatRegenDelay !== undefined ? roundNum(cfg.inCombatRegenDelay, 2) : null,
    dragMultiplier: roundNum(cfg.dragMultiplier ?? 1, 2),
    turnSpeed: cfg.turnSpeed !== undefined ? roundNum(cfg.turnSpeed, 2) : null,
    bodyWeight: cfg.bodyWeight !== undefined ? roundNum(cfg.bodyWeight, 2) : null,
    breaksTreesOnContact: Boolean(cfg.breaksTreesOnContact)
  };

  base.abilities = normalizeTankAbilities({
    hasDashAbility: Boolean(cfg.hasDashAbility),
    dashCooldownSec: cfg.dashCooldownSec,
    isHealing: Boolean(cfg.isHealing),
    selfHealPercentPerSec: cfg.selfHealPercentPerSec,
    isContactHealer: Boolean(cfg.isContactHealer),
    contactHealPerSec: cfg.contactHealPerSec,
    contactHealPercentPerSec: cfg.contactHealPercentPerSec,
    contactHealPowerScale: cfg.contactHealPowerScale,
    secondaryAutoFire: cfg.secondaryAutoFire !== false,
    secondarySpaceFire: cfg.secondarySpaceFire !== false,
    scopeShiftOnly: Boolean(cfg.scopeShiftOnly),
    rightClickAimLock: Boolean(cfg.rightClickAimLock),
    rotaryBarrel: cfg.rotaryBarrel ? { ...cfg.rotaryBarrel, enabled: true } : undefined,
    satellite: (cfg.isSatelliteClass || cfg.satelliteConfig) ? { ...(cfg.satelliteConfig || {}), enabled: true } : undefined
  });

  base.droneRules = normalizeDroneRules({
    unlimitedDrones: Boolean(cfg.unlimitedDrones),
    manualDroneSpawn: Boolean(cfg.manualDroneSpawn),
    starterDroneCap: cfg.starterDroneCap ?? null,
    dronesPerReloadPoint: cfg.dronesPerReloadPoint ?? null,
    maxDronesByReloadPoint: cfg.maxDronesByReloadPoint ?? null,
    sequentialDroneSpawn: Boolean(cfg.sequentialDroneSpawn),
    passiveDroneRespawn: Boolean(cfg.passiveDroneRespawn),
    baseMaxDrones: cfg.baseMaxDrones ?? null,
    clearDronesOnUpgrade: Boolean(cfg.clearDronesOnUpgrade),
    droneProfile: cfg.droneProfile || null,
    minionBulletProfile: cfg.minionBulletProfile || null,
    chassisDroneOptions: cfg.droneOptions || null
  });

  base.bodyEmblem = cfg.bodyEmblem ? deepCloneObj(cfg.bodyEmblem) : null;
  base.statLabelOverrides = cfg.statLabelOverrides ? deepCloneObj(cfg.statLabelOverrides) : null;
  base.chassisWeapon = cfg.weapon ? deepCloneObj(cfg.weapon) : null;
  base.hullHitbox = cfg.hullHitbox ? deepCloneObj(cfg.hullHitbox) : null;
  base.cameraScopeConfig = (cfg.cameraScope && typeof cfg.cameraScope === 'object') ? deepCloneObj(cfg.cameraScope) : null;
  base.alwaysAutoSpin = Boolean(cfg.alwaysAutoSpin);
  base.autoSpinSpeed = cfg.autoSpinSpeed !== undefined ? roundNum(cfg.autoSpinSpeed, 3) : null;

  if (cfg.stealth) {
    base.invisibility = {
      enabled: true,
      movementReveals: cfg.stealth.requireStationary !== false,
      timeToVanish: roundNum(cfg.stealth.fadeInTime || 1.3, 2),
      revealDistance: roundNum(cfg.stealth.revealDistance || 0, 0),
      hitsToReveal: Math.round(cfg.stealth.hitsToReveal || 7)
    };
  }

  if (Array.isArray(cfg.necromancerInfectShapes)) {
    cfg.necromancerInfectShapes.forEach(shapeKey => {
      const baseShape = String(shapeKey || '').replace(/^(?:beta|alpha|omega)_/, '');
      if (baseShape in base.necromancy) base.necromancy[baseShape] = true;
    });
  } else if (cfg.infectSquares || cfg.infectShapeType) {
    const t = String(cfg.infectShapeType || 'square').replace(/^(?:beta|alpha|omega)_/, '');
    if (t in base.necromancy) base.necromancy[t] = true;
  }

  if (cfg.statRules?.maxStatCaps && typeof cfg.statRules.maxStatCaps === 'object') {
    STAT_CAP_KEYS.forEach(({ key }) => {
      const capVal = cfg.statRules.maxStatCaps[key];
      if (Number.isFinite(Number(capVal))) {
        base.maxStatCaps[key] = clamp(Math.round(Number(capVal)), 0, 12);
      }
    });
  } else if (cfg.statRules?.maxStatLevel) {
    STAT_CAP_KEYS.forEach(({ key }) => {
      const blocked = cfg.statRules.blockBulletStats && ['shellSpeed', 'shellPenetration', 'shellDamage', 'reloadSpeed'].includes(key);
      base.maxStatCaps[key] = blocked ? 0 : Math.min(12, cfg.statRules.maxStatLevel);
    });
  }

  // Reconstruct shared projectiles & layers from turrets, customParts, and armor layers
  const projectiles = [];
  const projKeyMap = new Map();
  const importedProjById = new Map();

  // If the imported config contains explicit customProjectiles specs, restore them first
  if (Array.isArray(cfg.customProjectiles) && cfg.customProjectiles.length > 0) {
    cfg.customProjectiles.forEach((rawP, idx) => {
      if (!rawP || typeof rawP !== 'object') return;
      const baseProj = createDefaultProjectile(rawP.kind || 'bullet', rawP.name || `Projectile ${idx + 1}`);
      const merged = {
        ...baseProj,
        ...rawP,
        id: rawP.id || baseProj.id,
        droneBehavior: { ...baseProj.droneBehavior, ...(rawP.droneBehavior || {}) },
        burst: { ...baseProj.burst, ...(rawP.burst || {}) },
        layers: Array.isArray(rawP.layers) ? rawP.layers : baseProj.layers
      };
      projectiles.push(merged);
      importedProjById.set(merged.id, merged.id);
    });
  }

  const getOrCreateProj = (t) => {
    const w = t.weapon || {};
    const isNecro = Boolean(t.isNecroSpawner || w.isNecroSpawner);
    if (isNecro) return 'raised_shapes';
    if (t.shootsBullet === false) return 'none';

    const explicitProjId = t.customProjectileId || w.customProjectileId;
    if (explicitProjId && importedProjById.has(explicitProjId)) {
      return importedProjById.get(explicitProjId);
    }

    const isDrone = w.type === WEAPON_TYPE.DRONE_SPAWNER;
    const isTrap = Boolean(t.isTrap || w.isTrap);
    const kind = isDrone ? 'drone' : (isTrap ? 'trap' : 'bullet');
    const dOpts = w.droneOptions || {};
    const defaultSides = kind === 'bullet' ? 0 : 3;
    const defaultStar = kind === 'trap';
    const sides = t.bulletSides ?? w.bulletSides ?? dOpts.sides ?? defaultSides;
    const isStar = (t.bulletShape === 'concaveStar' || w.bulletShape === 'concaveStar' || dOpts.shape === 'concaveStar')
      ? true
      : (isTrap && t.bulletShape === undefined && w.bulletShape === undefined);
    const shapeMode = (sides !== defaultSides || isStar !== defaultStar) ? 'custom' : 'default';
    const isAutoDrone = Boolean(t.isAutoDrone || w.isAutoDrone || dOpts.isAutoDrone);
    const droneStyle = (dOpts.droneStyle === 'swarm' || dOpts.passiveForwardDrift) ? 'swarm' : 'standard';
    const followsCursor = dOpts.followsCursor !== undefined ? Boolean(dOpts.followsCursor) : !isAutoDrone;
    const rightClickRepels = dOpts.rightClickRepels !== undefined ? Boolean(dOpts.rightClickRepels) : true;
    const keepsDistance = Boolean(dOpts.keepsDistance || dOpts.isMinion || cfg.isFactoryClass);
    const spinRadSec = Number(t.bulletSpinSpeed ?? w.bulletSpinSpeed ?? dOpts.spinSpeed ?? 0) || 0;
    const spinDegTick = roundNum((spinRadSec * 180) / (Math.PI * 60), 2);
    const det = t.detonationProfile || w.detonationProfile || null;
    const bColor = t.bulletColor || w.bulletColor || dOpts.fillColor || '';
    const sig = `${kind}|${shapeMode}|${sides}|${isStar ? 1 : 0}|${droneStyle}|${followsCursor ? 1 : 0}|${rightClickRepels ? 1 : 0}|${keepsDistance ? 1 : 0}|${spinDegTick}|${det ? JSON.stringify(det) : ''}|${bColor}`;

    if (projKeyMap.has(sig)) return projKeyMap.get(sig);
    const label = kind === 'drone' ? (droneStyle === 'swarm' ? 'Swarm' : (isAutoDrone ? 'Auto Drone' : 'Drone')) : kind === 'trap' ? 'Trap' : 'Bullet';
    const idxSuffix = projectiles.filter(p => p.kind === kind).length;
    const proj = createDefaultProjectile(kind, idxSuffix > 0 ? `${label} ${idxSuffix + 1}` : label);
    proj.shapeMode = shapeMode;
    proj.sides = sides;
    proj.isStar = isStar;
    proj.spinSpeed = spinDegTick;
    proj.isAutoDrone = isAutoDrone;
    proj.droneStyle = droneStyle;
    proj.droneBehavior = {
      followsCursor,
      rightClickRepels,
      keepsDistance
    };
    if (det && typeof det === 'object' && (det.useCustomBurst || !Array.isArray(det.anglesDeg) || det.anglesDeg.length === 0)) {
      proj.burst = {
        onRightClick: Boolean(det.onRightClick),
        onDestroy: Boolean(det.onDestroy),
        onExpire: Boolean(det.onExpire)
      };
    }
    if (isTrap && Number.isFinite(Number(t.trapDrag ?? w.trapDrag))) {
      proj.trapDrag = Number(t.trapDrag ?? w.trapDrag);
    }
    if (isDrone) {
      const droneBarrelCount = Math.max(1, (cfg.turrets || []).filter(tt => tt.weapon?.type === WEAPON_TYPE.DRONE_SPAWNER).length);
      const rawTotal = cfg.maxDrones || w.maxDrones || 8;
      proj.maxDrones = Math.max(1, Math.min(120, Math.round(rawTotal / droneBarrelCount)));
    }
    if (bColor) {
      proj.sameColorAsBody = false;
      proj.color = bColor;
    }
    projectiles.push(proj);
    projKeyMap.set(sig, proj.id);
    return proj.id;
  };

  const underBody = [];
  const aboveBody = [];
  const turrets = Array.isArray(cfg.turrets) ? cfg.turrets : [];

  // Restore explicit customParts if present
  if (Array.isArray(cfg.customParts)) {
    cfg.customParts.forEach((cp, idx) => {
      const part = createDefaultPart(idx + 1);
      if (typeof cp.id === 'string' && cp.id.trim()) part.id = cp.id.trim();
      part.name = cp.name || `Body part ${idx + 1}`;
      part.sides = cp.sides ?? 3;
      part.isStar = Boolean(cp.isStar);
      part.size = roundNum((cp.radius || 15) * GAME_TO_EDITOR_SCALE, 1);
      if (typeof cp.parentId === 'string' && cp.parentId.trim()) {
        part.parentId = cp.parentId.trim();
        part.angle = Number.isFinite(Number(cp.localAngle))
          ? roundNum((Number(cp.localAngle) * 180) / Math.PI, 1)
          : roundNum(((cp.angleOffset || 0) * 180) / Math.PI, 1);
        part.offsetX = Number.isFinite(Number(cp.localOffsetX))
          ? roundNum(Number(cp.localOffsetX) * GAME_TO_EDITOR_SCALE, 1)
          : roundNum((cp.offsetX || 0) * GAME_TO_EDITOR_SCALE, 1);
        part.offsetY = Number.isFinite(Number(cp.localOffsetY))
          ? roundNum(Number(cp.localOffsetY) * GAME_TO_EDITOR_SCALE, 1)
          : roundNum((cp.offsetY || 0) * GAME_TO_EDITOR_SCALE, 1);
      } else {
        part.angle = roundNum(((cp.angleOffset || 0) * 180) / Math.PI, 1);
        part.offsetX = roundNum((cp.offsetX || 0) * GAME_TO_EDITOR_SCALE, 1);
        part.offsetY = roundNum((cp.offsetY || 0) * GAME_TO_EDITOR_SCALE, 1);
      }
      part.pivotX = roundNum((cp.pivotX || 0) * GAME_TO_EDITOR_SCALE, 1);
      part.pivotY = roundNum((cp.pivotY || 0) * GAME_TO_EDITOR_SCALE, 1);
      part.rotationMode = cp.rotationMode || 'aim';
      part.spinSpeed = roundNum(cp.spinSpeed ?? 90, 1);
      part.sameColorAsBody = Boolean(cp.sameColorAsBody);
      part.bodyShade = roundNum(clamp(Number(cp.bodyShade) || 0, -0.4, 0.4), 2);
      part.color = cp.color || '#555555';
      if (cp.useBodyStroke) part.useBodyStroke = true;
      part.strokeColor = (!cp.sameColorAsBody && typeof cp.stroke === 'string' && /^#[0-9a-f]{6}$/i.test(cp.stroke)) ? cp.stroke : null;
      if (cp.strokeWidth !== undefined && cp.strokeWidth !== null && Number.isFinite(Number(cp.strokeWidth)) && Number(cp.strokeWidth) >= 0) {
        part.strokeWidth = roundNum(clamp(Number(cp.strokeWidth) * GAME_TO_EDITOR_SCALE, 0, 12), 2);
      }
      if (Array.isArray(cp.detailLines) && cp.detailLines.length > 0) {
        part.detailLines = cp.detailLines.slice(0, 64).map(dl => [
          roundNum((Number(dl[0]) || 0) * GAME_TO_EDITOR_SCALE, 1),
          roundNum((Number(dl[1]) || 0) * GAME_TO_EDITOR_SCALE, 1),
          roundNum((Number(dl[2]) || 0) * GAME_TO_EDITOR_SCALE, 1),
          roundNum((Number(dl[3]) || 0) * GAME_TO_EDITOR_SCALE, 1),
          dl[4] || '#333333',
          roundNum(clamp((Number(dl[5]) || 0.75) * GAME_TO_EDITOR_SCALE, 0.3, 10), 2)
        ]);
      }
      part.partType = cp.partType || 'looks';
      if (Array.isArray(cp.vertices) && cp.vertices.length >= 3) {
        part.customVertices = cp.vertices.map(v => [
          roundNum((v[0] ?? v.x ?? 0) * GAME_TO_EDITOR_SCALE, 1),
          roundNum((v[1] ?? v.y ?? 0) * GAME_TO_EDITOR_SCALE, 1)
        ]);
      }
      if (cp.hitbox && typeof cp.hitbox === 'object') part.hitbox = { ...part.hitbox, ...cp.hitbox };
      if (cp.aura && typeof cp.aura === 'object') part.aura = { ...part.aura, ...cp.aura };
      const layerOrder = cp.layer ?? 1;
      part.zOrder = layerOrder;
      if (layerOrder > 0) aboveBody.push(part);
      else underBody.push(part);
    });
  }

  // Convert outer armor layers into Body Parts underneath the body
  const armorLayers = Array.isArray(cfg.outerArmorLayers)
    ? cfg.outerArmorLayers
    : (Array.isArray(cfg.outerArmor) ? cfg.outerArmor : (cfg.outerArmor ? [cfg.outerArmor] : []));
  armorLayers.forEach((al, idx) => {
    if (!al || typeof al !== 'object') return;
    const part = createDefaultPart(idx + 1);
    part.name = `Armor ${idx + 1}`;
    part.sides = al.sides ?? 6;
    part.isStar = al.shape === 'concaveStar' || Boolean(al.innerRadiusMultiplier);
    part.size = roundNum((al.radiusMultiplier || 1.4) * base.body.size, 1);
    part.angle = roundNum(((al.initialAngle || 0) * 180) / Math.PI, 1);
    part.offsetX = 0;
    part.offsetY = 0;
    part.pivotX = 0;
    part.pivotY = 0;
    part.rotationMode = al.spinSpeed ? 'spin' : 'aim';
    part.spinSpeed = roundNum(((al.spinSpeed || 0) * 180) / Math.PI, 0);
    part.color = al.color || '#343444';
    part.partType = 'looks';
    underBody.push(part);
  });

  // Restore Pion-style orbitShield (and any extraOrbitShields) into editable Orbit Shield layers
  const allOrbitShields = [
    ...(cfg.orbitShield ? [cfg.orbitShield] : []),
    ...(Array.isArray(cfg.extraOrbitShields) ? cfg.extraOrbitShields : [])
  ];
  allOrbitShields.forEach((os, idx) => {
    if (!os || typeof os !== 'object') return;
    const shieldPart = createDefaultOrbitShield(idx + 1, base.body.size);
    const ringRadiusMult = roundNum(clamp(os.ringRadiusMultiplier ?? 1.88, 0.8, 5.0), 2);
    const ringCol = os.ringColor || '#343444';
    const nodeCol = os.nodeColor || '#5c5c64';
    shieldPart.sides = clamp(Math.round(Number(os.nodeSides ?? 6)), 0, 16);
    shieldPart.size = roundNum(clamp(ringRadiusMult * base.body.size, 24, 240), 1);
    shieldPart.color = nodeCol;
    shieldPart.sameColorAsBody = false;
    shieldPart.rotationMode = 'spin';
    shieldPart.spinSpeed = roundNum(((os.spinSpeed ?? 0.65) * 180) / Math.PI, 1);
    shieldPart.angle = roundNum(((os.initialAngle ?? (-Math.PI * 0.75)) * 180) / Math.PI, 1);
    shieldPart.zOrder = 1 + idx;
    shieldPart.orbitShield = {
      count: clamp(Math.round(Number(os.count ?? 2)), 1, 12),
      showRing: os.showRing !== false,
      ringRadiusMultiplier: ringRadiusMult,
      ringThicknessMultiplier: roundNum(clamp(os.ringThicknessMultiplier ?? 0.22, 0.04, 1.0), 2),
      ringColor: ringCol,
      ringStroke: os.ringStroke || computeStrokeColor(ringCol),
      nodeSides: clamp(Math.round(Number(os.nodeSides ?? 6)), 0, 16),
      nodeRadiusMultiplier: roundNum(clamp(os.nodeRadiusMultiplier ?? 0.50, 0.12, 1.6), 2),
      nodeColor: nodeCol,
      nodeStroke: os.nodeStroke || computeStrokeColor(nodeCol),
      nodeAngleOffset: roundNum(Number(os.nodeAngleOffset) || 0, 4),
      spinSpeed: roundNum(Number(os.spinSpeed ?? 0.65), 3),
      initialAngle: roundNum(Number(os.initialAngle ?? (-Math.PI * 0.75)), 4),
      deflectPenetrationDrain: roundNum(clamp(os.deflectPenetrationDrain ?? 1.0, 0, 10), 2),
      parryChance: roundNum(clamp(os.parryChance ?? 0.2, 0, 1), 2)
    };
    aboveBody.push(shieldPart);
  });

  let bIdx = 0;
  let tIdx = 0;
  const autoGroupMap = new Map();
  const effectiveRadiusMult = Math.max(0.1, (base.body.size || 50) / 50);
  const turretToEditorScale = GAME_TO_EDITOR_SCALE * effectiveRadiusMult;

  turrets.forEach((t) => {
    const w = t.weapon || {};
    const projRef = getOrCreateProj(t);
    const layerOrder = t.layer ?? w.layer ?? 0;

    if (t.isAutoTurret) {
      const angRad = t.angleOffset || 0;
      const angDeg = roundNum((angRad * 180) / Math.PI, 1);
      // Recover tank-local mount center by rotating (xOffset, yOffset) by +angleOffset
      const rawX = t.xOffset || 0;
      const rawY = t.yOffset || 0;
      const mountTx = rawX * Math.cos(angRad) - rawY * Math.sin(angRad);
      const mountTy = rawX * Math.sin(angRad) + rawY * Math.cos(angRad);

      const groupKey = t.autoGroup || w.autoGroup || null;
      let atGroup = groupKey ? autoGroupMap.get(groupKey) : null;
      if (!atGroup) {
        tIdx++;
        atGroup = createDefaultAutoTurret(null, tIdx);
        atGroup.angle = angDeg;
        atGroup.offsetX = roundNum(mountTx * turretToEditorScale, 1);
        atGroup.offsetY = roundNum(mountTy * turretToEditorScale, 1);
        atGroup.mountSize = roundNum((t.mountRadius || 11) * turretToEditorScale, 1);
        atGroup.sameColorAsBody = Boolean(t.mountSameColorAsBody ?? t.sameColorAsBody);
        atGroup.color = t.mountFillColor || t.fillColor || '#999999';
        atGroup.uncontrolled = t.uncontrolled !== false;
        atGroup.autoRange = t.autoRange || 640;
        atGroup.autoFov = t.autoFov || 360;
        atGroup.autoTurnSpeed = t.autoTurnSpeed ?? w.autoTurnSpeed ?? null;
        atGroup.mountOnHull = Boolean(t.mountOnHull || w.mountOnHull);
        atGroup.manualAutoAim = Boolean(t.manualAutoAim || w.manualAutoAim);
        atGroup.hideMount = Boolean(t.hideMount && !groupKey);
        atGroup.zOrder = layerOrder > 0 ? layerOrder : 1;
        if (groupKey) autoGroupMap.set(groupKey, atGroup);
        if (atGroup.zOrder > 0) aboveBody.push(atGroup);
        else underBody.push(atGroup);
      } else {
        // Update mount color & auto-targeting parameters if a subsequent barrel in the group defines them
        if (!t.hideMount) {
          if (t.mountFillColor) atGroup.color = t.mountFillColor;
          if (t.mountSameColorAsBody !== undefined) atGroup.sameColorAsBody = Boolean(t.mountSameColorAsBody);
        }
        if (t.autoRange !== undefined && atGroup.autoRange === 640) atGroup.autoRange = t.autoRange;
        if (t.autoFov !== undefined && atGroup.autoFov === 360) atGroup.autoFov = t.autoFov;
        if ((t.autoTurnSpeed ?? w.autoTurnSpeed) !== undefined && atGroup.autoTurnSpeed === null) {
          atGroup.autoTurnSpeed = t.autoTurnSpeed ?? w.autoTurnSpeed;
        }
        if (t.mountOnHull || w.mountOnHull) atGroup.mountOnHull = true;
        if (t.manualAutoAim || w.manualAutoAim) atGroup.manualAutoAim = true;
      }

      // Attach separate child barrel if this entry defines a barrel
      if ((t.length || 0) > 0 && (t.width || 0) > 0) {
        bIdx++;
        const childB = createDefaultBarrel(projRef === 'raised_shapes' ? 'none' : projRef, bIdx);
        childB.parentId = atGroup.id;
        childB.name = `Turret Barrel ${bIdx}`;
        childB.angle = roundNum(angDeg - (atGroup.angle || 0), 1);
        childB.gap = roundNum((t.barrelXOffset || 0) * turretToEditorScale, 1);
        childB.offset = roundNum((t.barrelYOffset || 0) * turretToEditorScale, 1);
        childB.length = roundNum((t.length || 26) * turretToEditorScale, 1);
        childB.widthBase = roundNum(((t.width || 13) * effectiveRadiusMult) / 20, 2);
        childB.widthTip = roundNum(((t.frontWidth || t.width || 13) * effectiveRadiusMult) / 20, 2);
        childB.sameColorAsBody = Boolean(t.sameColorAsBody);
        childB.color = t.fillColor || '#999999';
        childB.rightClickOnly = (t.fireTrigger || w.fireTrigger) === 'secondary';
        childB.alwaysFire = Boolean(t.alwaysFire || w.alwaysFire);
        childB.cannon = extractCannonFromTurret(t);
        childB.mechanics = extractMechanicsFromTurret(t);
        childB.zOrder = atGroup.zOrder;
        if (Array.isArray(t.vertices) && t.vertices.length >= 3) {
          childB.customVertices = t.vertices.map(v => [
            roundNum((v[0] ?? v.x ?? 0) * turretToEditorScale, 1),
            roundNum((v[1] ?? v.y ?? 0) * turretToEditorScale, 1)
          ]);
        }
        childB.stats = {
          damage: roundNum(t.damage ?? 0.55, 2),
          penetration: roundNum(t.penetration ?? 0.65, 2),
          bulletSpeed: roundNum(t.bulletSpeed ?? 1, 2),
          bulletSize: roundNum(t.bulletSize ?? 0.72, 2),
          reload: roundNum(t.reload ?? 1.15, 2),
          spread: roundNum(t.spread ?? 1, 2),
          recoil: roundNum(t.recoil ?? 0.15, 2),
          knockback: roundNum(t.knockback ?? 0.6, 2),
          launchSpeed: roundNum(t.launchSpeed ?? 1, 2),
          bulletsPerShot: t.bulletsPerShot ?? w.bulletsPerShot ?? 1,
          lifetime: roundNum(t.lifetime ?? w.lifetime ?? 2.5, 2),
          fireDelay: roundNum(t.fireDelay ?? w.fireDelay ?? 0, 2)
        };
        if (atGroup.zOrder > 0) aboveBody.push(childB);
        else underBody.push(childB);
      }
    } else {
      bIdx++;
      const b = createDefaultBarrel(projRef, bIdx);
      if (typeof t.customLayerId === 'string' && t.customLayerId.trim()) {
        b.id = t.customLayerId.trim();
      }
      b.angle = roundNum(((t.angleOffset || 0) * 180) / Math.PI, 1);
      b.offset = roundNum((t.yOffset || 0) * turretToEditorScale, 1);
      b.gap = roundNum((t.xOffset || 0) * turretToEditorScale, 1);
      b.pivotX = roundNum((t.pivotX || 0) * turretToEditorScale, 1);
      b.pivotY = roundNum((t.pivotY || 0) * turretToEditorScale, 1);
      b.length = roundNum((t.length || 48) * turretToEditorScale, 1);
      b.widthBase = roundNum(((t.width || 20) * effectiveRadiusMult) / 20, 2);
      b.widthTip = roundNum(((t.frontWidth || t.width || 20) * effectiveRadiusMult) / 20, 2);
      b.sameColorAsBody = Boolean(t.sameColorAsBody);
      b.color = t.fillColor || '#999999';
      if (Number.isFinite(Number(t.strokeWidth)) && Number(t.strokeWidth) > 0) {
        b.strokeWidth = roundNum(clamp(Number(t.strokeWidth) * GAME_TO_EDITOR_SCALE, 0.5, 12), 2);
      }
      b.rightClickOnly = (t.fireTrigger || w.fireTrigger) === 'secondary';
      b.alwaysFire = Boolean(t.alwaysFire || w.alwaysFire);
      const isHistoricalOtherworld = Boolean((resolvedCustomModel && resolvedCustomModel !== 'otherworld_blank') || (cfg.realTankPhysics && resolvedCustomModel !== 'otherworld_blank'));
      b.isModelNativeBarrel = t.isModelNativeBarrel !== undefined ? Boolean(t.isModelNativeBarrel) : isHistoricalOtherworld;
      b.cannon = extractCannonFromTurret(t);
      b.mechanics = extractMechanicsFromTurret(t);
      b.zOrder = layerOrder;
      if (Array.isArray(t.vertices) && t.vertices.length >= 3) {
        b.customVertices = t.vertices.map(v => [
          roundNum((v[0] ?? v.x ?? 0) * turretToEditorScale, 1),
          roundNum((v[1] ?? v.y ?? 0) * turretToEditorScale, 1)
        ]);
      }
      b.stats = {
        damage: roundNum(t.damage ?? 1, 2),
        penetration: roundNum(t.penetration ?? 1, 2),
        bulletSpeed: roundNum(t.bulletSpeed ?? 1, 2),
        bulletSize: roundNum(t.bulletSize ?? 1, 2),
        reload: roundNum(t.reload ?? 1, 2),
        spread: roundNum(t.spread ?? 1, 2),
        recoil: roundNum(t.recoil ?? 1, 2),
        knockback: roundNum(t.knockback ?? 1, 2),
        launchSpeed: roundNum(t.launchSpeed ?? 1, 2),
        bulletsPerShot: t.bulletsPerShot ?? w.bulletsPerShot ?? 1,
        lifetime: roundNum(t.lifetime ?? w.lifetime ?? 3, 2),
        fireDelay: roundNum(t.fireDelay ?? w.fireDelay ?? 0, 2)
      };
      if (layerOrder > 0) aboveBody.push(b);
      else underBody.push(b);
    }
  });

  if (projectiles.length === 0) {
    projectiles.push(createDefaultProjectile('bullet', 'Bullet'));
  }

  base.projectiles = projectiles;
  base.layers = [
    ...underBody,
    { id: '__body__', kind: 'body', name: 'Tank body' },
    ...aboveBody
  ];

  // Translate historical Otherworld tanks into editable body-part geometry so
  // users can sculpt every hull plate, fender, turret, hatch, and vent directly.
  if (!keepPresetModel && resolvedCustomModel && resolvedCustomModel !== 'otherworld_blank') {
    convertDocToEditableOtherworldParts(base, resolvedCustomModel, { replaceExistingDecomposed: false });
  }

  return normalizeCustomTankDoc(base, sequenceNumber);
}

/**
 * Decompiles any existing built-in or custom CONFIG.CHASSIS entry into an editable CustomTankDoc.
 */
export function decompileChassisToDoc(chassisKey, sequenceNumber = 1) {
  const cfg = CONFIG.CHASSIS?.[chassisKey];
  if (!cfg) return createBlankCustomTank(sequenceNumber);
  return decompileChassisConfigToDoc(chassisKey, cfg, sequenceNumber, { preserveIdentity: false });
}

/**
 * Registers all user custom tanks into CONFIG.CHASSIS and wires their
 * upgradesFrom / upgradesInto links cleanly without corrupting built-in tanks.
 */
export function syncCustomTanksIntoRegistry(customTanks = []) {
  const keyByDocId = new Map();
  if (!CONFIG || !CONFIG.CHASSIS) return { keyByDocId, registeredKeys: [] };

  // 1. Restore any built-in chassis whose upgradesFrom was previously patched by a custom tank
  for (const [key, origUpgradesFrom] of _builtInUpgradesFromSnapshot.entries()) {
    if (CONFIG.CHASSIS[key] && !CONFIG.CHASSIS[key].isCustomTank) {
      CONFIG.CHASSIS[key].upgradesFrom = origUpgradesFrom ? [...origUpgradesFrom] : undefined;
    }
  }
  _builtInUpgradesFromSnapshot.clear();

  // 2. Remove previously registered custom chassis
  for (const oldKey of _registeredCustomKeys) {
    if (CONFIG.CHASSIS[oldKey]?.isCustomTank) {
      delete CONFIG.CHASSIS[oldKey];
    }
  }
  _registeredCustomKeys.clear();

  // 3. Compile and insert all current custom tanks
  const list = Array.isArray(customTanks) ? customTanks : [];
  const compiledList = [];
  for (let i = 0; i < list.length; i++) {
    const doc = normalizeCustomTankDoc(list[i], i + 1);
    // Avoid overwriting built-in tanks directly; suffix if collision
    let regKey = doc.id;
    if (CONFIG.CHASSIS[regKey] && !CONFIG.CHASSIS[regKey].isCustomTank) {
      regKey = `custom_${regKey}`;
    }
    const chassis = compileCustomTankToChassis({ ...doc, id: regKey });
    CONFIG.CHASSIS[regKey] = chassis;
    _registeredCustomKeys.add(regKey);
    keyByDocId.set(doc.id, regKey);
    compiledList.push({ key: regKey, chassis, doc });
  }

  // 4. Wire upgradesInto links onto target chassis (both built-in and custom)
  for (let i = 0; i < compiledList.length; i++) {
    const { key, doc } = compiledList[i];
    if (!Array.isArray(doc.upgradesInto) || doc.upgradesInto.length === 0) continue;
    for (let j = 0; j < doc.upgradesInto.length; j++) {
      const targetKey = doc.upgradesInto[j];
      const target = CONFIG.CHASSIS[targetKey];
      if (!target || targetKey === key) continue;
      if (!target.isCustomTank && !_builtInUpgradesFromSnapshot.has(targetKey)) {
        _builtInUpgradesFromSnapshot.set(
          targetKey,
          Array.isArray(target.upgradesFrom) ? [...target.upgradesFrom] : null
        );
      }
      if (!Array.isArray(target.upgradesFrom)) {
        target.upgradesFrom = [key];
      } else if (!target.upgradesFrom.includes(key)) {
        target.upgradesFrom.push(key);
      }
    }
  }

  return {
    keyByDocId,
    registeredKeys: Array.from(_registeredCustomKeys)
  };
}

// ==================== TANK CONFIG CODE FORMATTER & SAFE PARSER ====================

function formatJsString(str) {
  return `'${String(str ?? '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r?\n/g, '\\n')}'`;
}

function formatJsKey(key) {
  return /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) ? key : formatJsString(key);
}

function formatJsValue(val, indent = '') {
  if (val === null) return 'null';
  if (val === undefined) return 'undefined';
  if (typeof val === 'number') return Number.isFinite(val) ? String(val) : '0';
  if (typeof val === 'boolean') return val ? 'true' : 'false';
  if (typeof val === 'string') return formatJsString(val);
  if (Array.isArray(val)) {
    if (val.length === 0) return '[]';
    const allPrimitive = val.every(item =>
      item === null || ['number', 'boolean', 'string'].includes(typeof item) ||
      (Array.isArray(item) && item.length <= 3 && item.every(n => typeof n === 'number'))
    );
    if (allPrimitive && val.length <= 12) {
      return `[${val.map(item => formatJsValue(item, indent)).join(', ')}]`;
    }
    const next = indent + '  ';
    return `[\n${val.map(item => `${next}${formatJsValue(item, next)}`).join(',\n')}\n${indent}]`;
  }
  if (typeof val === 'object') {
    const entries = Object.entries(val).filter(([, v]) => v !== undefined);
    if (entries.length === 0) return '{}';
    const next = indent + '  ';
    return `{\n${entries.map(([k, v]) => `${next}${formatJsKey(k)}: ${formatJsValue(v, next)}`).join(',\n')}\n${indent}}`;
  }
  return 'null';
}

function formatTankDocAsConfigEntry(rawDoc, baseIndent = '') {
  const doc = normalizeCustomTankDoc(rawDoc, 1);
  const compiled = compileCustomTankToChassis(doc);
  const projMap = new Map(doc.projectiles.map(p => [p.id, p]));
  const bodyIndex = doc.layers.findIndex(l => l.kind === 'body');
  const ind = baseIndent + '  ';
  const lines = [];

  const pushProp = (key, val) => {
    lines.push(`${ind}${formatJsKey(key)}: ${formatJsValue(val, ind)}`);
  };

  pushProp('name', doc.name);
  pushProp('desc', compiled.desc);
  pushProp('reqLevel', doc.reqLevel);
  pushProp('tier', Math.max(0, doc.tier - 1));
  pushProp('upgradesFrom', doc.upgradesFrom);
  if (doc.upgradesInto.length > 0) pushProp('upgradesInto', doc.upgradesInto);
  pushProp('shopCost', 0);
  pushProp('cameraZoom', compiled.cameraZoom);
  pushProp('sides', doc.body.sides || 0);
  if (compiled.bodyIsStar) pushProp('bodyIsStar', true);
  pushProp('radiusMultiplier', compiled.radiusMultiplier);
  if (compiled.customModel) pushProp('customModel', compiled.customModel);
  if (compiled.realTankPhysics) pushProp('realTankPhysics', compiled.realTankPhysics);

  if (compiled.bodyAngleOffset) pushProp('bodyAngleOffset', roundNum(compiled.bodyAngleOffset, 4));
  if (compiled.customBodyColor) pushProp('customBodyColor', compiled.customBodyColor);
  if (compiled.bodyEmblem) pushProp('bodyEmblem', compiled.bodyEmblem);
  if (compiled.statLabelOverrides) pushProp('statLabelOverrides', compiled.statLabelOverrides);
  if (compiled.weapon) pushProp('weapon', compiled.weapon);
  if (compiled.hullHitbox) pushProp('hullHitbox', compiled.hullHitbox);
  if (compiled.speedMultiplier !== 1) pushProp('speedMultiplier', compiled.speedMultiplier);
  if (compiled.cameraScope) pushProp('cameraScope', compiled.cameraScope);
  if (compiled.maxHpMultiplier !== 1) pushProp('maxHpMultiplier', compiled.maxHpMultiplier);
  if (compiled.bodyDamageMultiplier !== 1) pushProp('bodyDamageMultiplier', compiled.bodyDamageMultiplier);
  if (compiled.knockbackMultiplier !== 1) pushProp('knockbackMultiplier', compiled.knockbackMultiplier);
  if (compiled.autoRotateSpeed) pushProp('autoRotateSpeed', compiled.autoRotateSpeed);
  if (compiled.alwaysAutoSpin) pushProp('alwaysAutoSpin', true);
  if (compiled.autoSpinSpeed !== undefined) pushProp('autoSpinSpeed', compiled.autoSpinSpeed);
  if (compiled.firingMode) pushProp('firingMode', compiled.firingMode);
  if (compiled.damageResistance) pushProp('damageResistance', compiled.damageResistance);
  if (compiled.regenMultiplier !== undefined) pushProp('regenMultiplier', compiled.regenMultiplier);
  if (compiled.inCombatRegenDelay !== undefined) pushProp('inCombatRegenDelay', compiled.inCombatRegenDelay);
  if (compiled.dragMultiplier !== undefined) pushProp('dragMultiplier', compiled.dragMultiplier);
  if (compiled.turnSpeed !== undefined) pushProp('turnSpeed', compiled.turnSpeed);
  if (compiled.bodyWeight !== undefined) pushProp('bodyWeight', compiled.bodyWeight);
  if (compiled.breaksTreesOnContact) pushProp('breaksTreesOnContact', true);
  if (compiled.hasDashAbility) {
    pushProp('hasDashAbility', true);
    pushProp('dashCooldownSec', compiled.dashCooldownSec);
  }
  if (compiled.isHealing) pushProp('isHealing', true);
  if (compiled.selfHealPercentPerSec) pushProp('selfHealPercentPerSec', compiled.selfHealPercentPerSec);
  if (compiled.isContactHealer) {
    pushProp('isContactHealer', true);
    pushProp('contactHealPerSec', compiled.contactHealPerSec);
    pushProp('contactHealPercentPerSec', compiled.contactHealPercentPerSec);
    pushProp('contactHealPowerScale', compiled.contactHealPowerScale);
  }
  if (compiled.secondaryAutoFire === false) pushProp('secondaryAutoFire', false);
  if (compiled.secondarySpaceFire === false) pushProp('secondarySpaceFire', false);
  if (compiled.scopeShiftOnly) pushProp('scopeShiftOnly', true);
  if (compiled.rightClickAimLock) pushProp('rightClickAimLock', true);
  if (compiled.rotaryBarrel) pushProp('rotaryBarrel', compiled.rotaryBarrel);
  if (compiled.isSatelliteClass) {
    pushProp('isSatelliteClass', true);
    pushProp('satelliteConfig', compiled.satelliteConfig);
  }
  if (compiled.stealth) pushProp('stealth', compiled.stealth);
  if (compiled.maxDrones) pushProp('maxDrones', compiled.maxDrones);
  if (compiled.isFactoryClass) pushProp('isFactoryClass', true);
  if (compiled.unlimitedDrones) pushProp('unlimitedDrones', true);
  if (compiled.manualDroneSpawn) pushProp('manualDroneSpawn', true);
  if (compiled.starterDroneCap !== undefined) pushProp('starterDroneCap', compiled.starterDroneCap);
  if (compiled.dronesPerReloadPoint !== undefined) pushProp('dronesPerReloadPoint', compiled.dronesPerReloadPoint);
  if (compiled.maxDronesByReloadPoint) pushProp('maxDronesByReloadPoint', compiled.maxDronesByReloadPoint);
  if (compiled.sequentialDroneSpawn) pushProp('sequentialDroneSpawn', true);
  if (compiled.passiveDroneRespawn) pushProp('passiveDroneRespawn', true);
  if (compiled.baseMaxDrones !== undefined) pushProp('baseMaxDrones', compiled.baseMaxDrones);
  if (compiled.clearDronesOnUpgrade) pushProp('clearDronesOnUpgrade', true);
  if (compiled.droneProfile) pushProp('droneProfile', compiled.droneProfile);
  if (compiled.minionBulletProfile) pushProp('minionBulletProfile', compiled.minionBulletProfile);
  if (compiled.droneOptions) pushProp('droneOptions', compiled.droneOptions);
  if (compiled.necromancerInfectShapes?.length) {
    pushProp('necromancerInfectShapes', compiled.necromancerInfectShapes);
  }
  const hasCustomCaps = STAT_CAP_KEYS.some(({ key }) => (doc.maxStatCaps?.[key] ?? 7) !== 7);
  if (hasCustomCaps) {
    pushProp('statRules', compiled.statRules);
  }
  if (compiled.customParts?.length) {
    pushProp('customParts', compiled.customParts);
  }
  if (compiled.orbitShield) {
    pushProp('orbitShield', compiled.orbitShield);
  }
  if (compiled.extraOrbitShields?.length) {
    pushProp('extraOrbitShields', compiled.extraOrbitShields);
  }

  // Include customProjectiles block when any projectile has sub-layers, burst, custom spin, or custom drone behavior
  const needsCustomProjBlock = doc.projectiles.some(p =>
    (Array.isArray(p.layers) && p.layers.some(sl => sl && sl.kind !== 'body')) ||
    Boolean(p.burst?.onRightClick || p.burst?.onDestroy || p.burst?.onExpire) ||
    Math.abs(Number(p.spinSpeed) || 0) > 0.001 ||
    p.shapeMode === 'custom' ||
    (p.kind === 'drone' && (p.droneStyle === 'swarm' || p.droneBehavior?.keepsDistance || p.droneBehavior?.followsCursor === false || p.droneBehavior?.rightClickRepels === false))
  );
  if (needsCustomProjBlock) {
    pushProp('customProjectiles', doc.projectiles);
  }

  // Group child barrels attached to Auto Turret mounts
  const turretById = new Map();
  const turretChildren = new Map();
  for (let i = 0; i < doc.layers.length; i++) {
    const l = doc.layers[i];
    if (l.kind === 'turret') {
      turretById.set(l.id, l);
      turretChildren.set(l.id, []);
    }
  }
  for (let i = 0; i < doc.layers.length; i++) {
    const l = doc.layers[i];
    if (l.kind === 'barrel' && l.parentId && turretById.has(l.parentId)) {
      turretChildren.get(l.parentId).push(l);
    }
  }

  // Format turrets as createBarrelTurret(geom, multipliers, weaponExtra) calls
  const turretBlocks = [];
  const tInd = ind + '  ';
  const argInd = tInd + '  ';

  const pushBarrelCall = (geom, multipliers, weaponExtra) => {
    turretBlocks.push(
      `${tInd}createBarrelTurret(\n` +
      `${argInd}${formatJsValue(geom, argInd)},\n` +
      `${argInd}${formatJsValue(multipliers, argInd)},\n` +
      `${argInd}${formatJsValue(weaponExtra, argInd)}\n` +
      `${tInd})`
    );
  };

  const buildMultipliersAndExtra = (l, proj, isNecro, isDrone, isTrap, extraBase = {}) => {
    const st = l.stats || {};
    const effShape = proj ? getProjectileEffectiveShape(proj) : { sides: 0, isStar: false };
    const spinRadSec = proj ? roundNum(((Number(proj.spinSpeed) || 0) * Math.PI * 60) / 180, 3) : 0;
    const multipliers = {
      damage: st.damage ?? 1,
      penetration: st.penetration ?? 1,
      bulletSpeed: st.bulletSpeed ?? 1,
      bulletSize: st.bulletSize ?? 1,
      reload: st.reload ?? 1,
      spread: st.spread ?? 1,
      recoil: st.recoil ?? 1,
      knockback: st.knockback ?? 1,
      launchSpeed: st.launchSpeed ?? 1,
      bulletsPerShot: st.bulletsPerShot ?? 1,
      lifetime: st.lifetime ?? 3,
      fireDelay: st.fireDelay ?? 0,
      bulletShape: effShape.isStar ? 'concaveStar' : 'circle',
      bulletSides: effShape.sides ?? 0,
      bulletInnerRadius: effShape.isStar ? (effShape.sides === 3 ? 0.28 : (effShape.sides === 4 ? 0.36 : 0.45)) : 0.45,
      bulletAngleOffset: 0,
      bulletSpinSpeed: spinRadSec
    };

    const weaponExtra = {
      ...extraBase
    };
    applyCannonToWeaponExtra(weaponExtra, l.cannon, isDrone, st.reload || 1);
    if (needsCustomProjBlock && proj) {
      weaponExtra.customProjectileId = proj.id;
    }
    if (isTrap) {
      weaponExtra.isTrap = true;
      weaponExtra.trapDrag = proj?.trapDrag ?? 4.5;
    }
    if (isDrone) {
      const beh = proj?.droneBehavior || {};
      weaponExtra.maxDrones = isNecro ? 20 : (proj?.maxDrones || 4);
      if (beh.followsCursor === false) weaponExtra.isAutoDrone = true;
      if (isNecro) weaponExtra.isNecroSpawner = true;
      if (proj) {
        weaponExtra.droneOptions = {
          droneStyle: proj.droneStyle || 'standard',
          passiveForwardDrift: proj.droneStyle === 'swarm',
          followsCursor: beh.followsCursor !== false,
          rightClickRepels: beh.rightClickRepels !== false,
          keepsDistance: Boolean(beh.keepsDistance),
          isMinion: Boolean(beh.keepsDistance),
          sides: effShape.sides,
          shape: effShape.isStar ? 'concaveStar' : (effShape.sides >= 3 ? 'polygon' : 'circle')
        };
      }
    }
    if (proj && (proj.burst?.onRightClick || proj.burst?.onDestroy || proj.burst?.onExpire)) {
      weaponExtra.detonationProfile = {
        onRightClick: Boolean(proj.burst.onRightClick),
        onDestroy: Boolean(proj.burst.onDestroy),
        onExpire: Boolean(proj.burst.onExpire)
      };
    }
    if (proj && !proj.sameColorAsBody && proj.color) {
      weaponExtra.bulletColor = proj.color;
    }
    if (l.alwaysFire) weaponExtra.alwaysFire = true;
    if (l.rightClickOnly) weaponExtra.fireTrigger = 'secondary';
    return { multipliers, weaponExtra };
  };

  const safeRadiusMult = Math.max(0.1, compiled.radiusMultiplier || 1);
  const editorToTurretScale = EDITOR_TO_GAME_SCALE / safeRadiusMult;

  for (let i = 0; i < doc.layers.length; i++) {
    const l = doc.layers[i];
    if (l.kind !== 'barrel' && l.kind !== 'turret') continue;
    if (l.kind === 'barrel' && l.parentId && turretById.has(l.parentId)) continue;

    const fallbackOrder = i < bodyIndex ? -(bodyIndex - i) : (i - bodyIndex);
    const drawOrder = (l.zOrder !== null && l.zOrder !== undefined && Number.isFinite(Number(l.zOrder))) ? Number(l.zOrder) : fallbackOrder;
    const tf = resolveEditorLayerTransform(l, doc.layers);

    if (l.kind === 'turret') {
      const mountTxGame = roundNum(tf.worldX * editorToTurretScale, 2);
      const mountTyGame = roundNum(tf.worldY * editorToTurretScale, 2);
      const mountRGame = roundNum((l.mountSize || 22) * editorToTurretScale, 2);
      const children = turretChildren.get(l.id) || [];

      if (children.length === 0) {
        const tAngRad = ((tf.angleDeg || 0) * Math.PI) / 180;
        const xOffRot = roundNum(mountTxGame * Math.cos(-tAngRad) - mountTyGame * Math.sin(-tAngRad), 2);
        const yOffRot = roundNum(mountTxGame * Math.sin(-tAngRad) + mountTyGame * Math.cos(-tAngRad), 2);
        const geom = {
          width: 0,
          length: 0,
          frontWidth: 0,
          angleOffset: roundNum(tf.angleDeg, 1),
          xOffset: xOffRot,
          yOffset: yOffRot,
          isAutoTurret: true,
          uncontrolled: l.uncontrolled !== false,
          mountRadius: mountRGame,
          autoRange: l.autoRange || 640,
          autoFov: l.autoFov || 360,
          autoGroup: l.id,
          shootsBullet: false,
          playsRecoil: false
        };
        if (l.sameColorAsBody) geom.mountSameColorAsBody = true;
        else if (l.color && l.color.toLowerCase() !== '#999999') geom.mountFillColor = l.color;
        if (drawOrder > 0) geom.layer = drawOrder;
        pushBarrelCall(geom, {}, { type: 'READY_RACK', maxRack: 1, autoGroup: l.id });
        continue;
      }

      for (let ci = 0; ci < children.length; ci++) {
        const cb = children[ci];
        const proj = projMap.get(cb.fires) || null;
        const isNone = !cb.fires || cb.fires === 'none';
        const isNecro = cb.fires === 'raised_shapes';
        const isDrone = Boolean((proj && proj.kind === 'drone') || isNecro);
        const isTrap = Boolean(proj && proj.kind === 'trap');

        const childAngleDeg = roundNum((tf.angleDeg || 0) + (cb.angle || 0), 1);
        const childAngleRad = (childAngleDeg * Math.PI) / 180;
        const xOffRot = roundNum(mountTxGame * Math.cos(-childAngleRad) - mountTyGame * Math.sin(-childAngleRad), 2);
        const yOffRot = roundNum(mountTxGame * Math.sin(-childAngleRad) + mountTyGame * Math.cos(-childAngleRad), 2);

        const geom = {
          width: roundNum((20 * (cb.widthBase || 0.65)) / safeRadiusMult, 2),
          length: roundNum((cb.length || 52) * editorToTurretScale, 2),
          frontWidth: roundNum((20 * (cb.widthTip || 0.65)) / safeRadiusMult, 2),
          angleOffset: childAngleDeg,
          xOffset: xOffRot,
          yOffset: yOffRot,
          barrelXOffset: roundNum((cb.gap || 0) * editorToTurretScale, 2),
          barrelYOffset: roundNum((cb.offset || 0) * editorToTurretScale, 2),
          isAutoTurret: true,
          uncontrolled: l.uncontrolled !== false,
          mountRadius: mountRGame,
          hideMount: ci < children.length - 1,
          autoRange: l.autoRange || 640,
          autoFov: l.autoFov || 360,
          autoGroup: l.id
        };
        if (Array.isArray(cb.customVertices) && cb.customVertices.length >= 3) {
          geom.vertices = cb.customVertices.map(([vx, vy]) => [
            roundNum(vx * editorToTurretScale, 2),
            roundNum(vy * editorToTurretScale, 2)
          ]);
        }
        if (isNone) {
          geom.shootsBullet = false;
          geom.playsRecoil = false;
        }
        if (l.autoTurnSpeed !== null && l.autoTurnSpeed !== undefined) geom.autoTurnSpeed = l.autoTurnSpeed;
        if (l.mountOnHull) geom.mountOnHull = true;
        if (l.manualAutoAim) geom.manualAutoAim = true;
        if (l.hideMount) geom.hideMount = true;
        if (cb.sameColorAsBody) geom.sameColorAsBody = true;
        else if (cb.color && cb.color.toLowerCase() !== '#999999') geom.fillColor = cb.color;
        if (l.sameColorAsBody) geom.mountSameColorAsBody = true;
        else if (l.color && l.color.toLowerCase() !== '#999999') geom.mountFillColor = l.color;
        if (drawOrder > 0) geom.layer = drawOrder;

        const { multipliers, weaponExtra } = buildMultipliersAndExtra(cb, proj, isNecro, isDrone, isTrap, { autoGroup: l.id });
        applyMechanicsToGeomAndExtra(geom, weaponExtra, cb.mechanics);
        pushBarrelCall(geom, multipliers, weaponExtra);
      }
      continue;
    }

    const proj = projMap.get(l.fires) || null;
    const isNone = !l.fires || l.fires === 'none';
    const isNecro = l.fires === 'raised_shapes';
    const isDrone = Boolean((proj && proj.kind === 'drone') || isNecro);
    const isTrap = Boolean(proj && proj.kind === 'trap');

    const geom = {
      width: roundNum((20 * (l.widthBase || 1)) / safeRadiusMult, 2),
      length: roundNum((l.length || 96) * editorToTurretScale, 2),
      frontWidth: roundNum((20 * (l.widthTip || 1)) / safeRadiusMult, 2),
      angleOffset: roundNum(tf.angleDeg, 1),
      xOffset: roundNum((l.gap || 0) * editorToTurretScale, 2),
      yOffset: roundNum((l.offset || 0) * editorToTurretScale, 2)
    };
    const px = roundNum(tf.pivotWorldX * editorToTurretScale, 2);
    const py = roundNum(tf.pivotWorldY * editorToTurretScale, 2);
    if (px !== 0) geom.pivotX = px;
    if (py !== 0) geom.pivotY = py;
    if (Array.isArray(l.customVertices) && l.customVertices.length >= 3) {
      geom.vertices = l.customVertices.map(([vx, vy]) => [
        roundNum(vx * editorToTurretScale, 2),
        roundNum(vy * editorToTurretScale, 2)
      ]);
    }
    if (isNone) {
      geom.shootsBullet = false;
      geom.playsRecoil = false;
    }
    if (l.sameColorAsBody) {
      geom.sameColorAsBody = true;
    } else if (l.color && l.color.toLowerCase() !== '#999999') {
      geom.fillColor = l.color;
    }
    if (drawOrder > 0) geom.layer = drawOrder;
    if (Number.isFinite(Number(l.strokeWidth)) && Number(l.strokeWidth) > 0) {
      geom.strokeWidth = roundNum(clamp(Number(l.strokeWidth), 0.5, 12) * EDITOR_TO_GAME_SCALE, 2);
    }
    if (doc.customModel && doc.customModel !== 'otherworld_blank' && !l.isModelNativeBarrel) {
      geom.isModelNativeBarrel = false;
    }

    const { multipliers, weaponExtra } = buildMultipliersAndExtra(l, proj, isNecro, isDrone, isTrap);
    applyMechanicsToGeomAndExtra(geom, weaponExtra, l.mechanics);
    pushBarrelCall(geom, multipliers, weaponExtra);
  }

  lines.push(`${ind}turrets: [\n${turretBlocks.join(',\n')}\n${ind}]`);
  const key = formatJsKey(sanitizeTankId(doc.id, 'custom_tank'));
  return `${baseIndent}${key}: {\n${lines.join(',\n')}\n${baseIndent}}`;
}

/**
 * Encodes a CustomTankDoc (or array of docs) into readable Falo tank config code
 * matching src/config/player.tier*.config.js.
 */
export function encodeTankShareCode(docOrList) {
  if (Array.isArray(docOrList)) {
    const entries = docOrList.map(d => formatTankDocAsConfigEntry(d, '  '));
    return `export const CUSTOM_CHASSIS_CONFIG = {\n${entries.join(',\n\n')}\n};`;
  }
  return formatTankDocAsConfigEntry(docOrList, '');
}

/**
 * Safe recursive-descent parser for tank config JS snippets (no eval / Function).
 * Supports export const wrappers, single/double quotes, comments, trailing commas,
 * Math.PI arithmetic, WEAPON_TYPE constants, and createBarrelTurret(...) calls.
 */
function parseTankConfigSource(source) {
  let src = String(source || '').trim();
  // Strip optional leading `export const NAME =` / `const NAME =`
  src = src.replace(/^(?:export\s+)?(?:const|let|var)\s+[A-Za-z_$][A-Za-z0-9_$]*\s*=\s*/, '').replace(/;\s*$/, '').trim();

  // If it starts with `tankKey: { ... }` (single config entry), wrap in `{ ... }`
  if (/^(?:[A-Za-z_$][A-Za-z0-9_$]*|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*")\s*:\s*\{/.test(src)) {
    src = `{\n${src}\n}`;
  }

  let pos = 0;
  const len = src.length;

  const skipWS = () => {
    while (pos < len) {
      const ch = src[pos];
      if (ch === ' ' || ch === '\t' || ch === '\r' || ch === '\n') {
        pos++;
      } else if (ch === '/' && src[pos + 1] === '/') {
        pos += 2;
        while (pos < len && src[pos] !== '\n') pos++;
      } else if (ch === '/' && src[pos + 1] === '*') {
        pos += 2;
        while (pos < len && !(src[pos] === '*' && src[pos + 1] === '/')) pos++;
        pos += 2;
      } else {
        break;
      }
    }
  };

  const parseString = () => {
    const quote = src[pos++];
    let out = '';
    while (pos < len) {
      const ch = src[pos++];
      if (ch === quote) return out;
      if (ch === '\\' && pos < len) {
        const esc = src[pos++];
        if (esc === 'n') out += '\n';
        else if (esc === 'r') out += '\r';
        else if (esc === 't') out += '\t';
        else if (esc === 'u' && pos + 4 <= len) {
          out += String.fromCharCode(parseInt(src.slice(pos, pos + 4), 16));
          pos += 4;
        } else out += esc;
      } else {
        out += ch;
      }
    }
    throw new Error('Unterminated string literal in tank config.');
  };

  const parseIdent = () => {
    const start = pos;
    while (pos < len && /[A-Za-z0-9_$]/.test(src[pos])) pos++;
    return src.slice(start, pos);
  };

  const parseNumber = () => {
    const start = pos;
    if (src[pos] === '-' || src[pos] === '+') pos++;
    while (pos < len && /[0-9.]/.test(src[pos])) pos++;
    if (src[pos] === 'e' || src[pos] === 'E') {
      pos++;
      if (src[pos] === '-' || src[pos] === '+') pos++;
      while (pos < len && /[0-9]/.test(src[pos])) pos++;
    }
    const num = Number(src.slice(start, pos));
    if (!Number.isFinite(num)) throw new Error(`Invalid number near index ${start}.`);
    return num;
  };

  const parsePrimary = () => {
    skipWS();
    if (pos >= len) throw new Error('Unexpected end of tank config.');
    const ch = src[pos];
    if (ch === '{') return parseObject();
    if (ch === '[') return parseArray();
    if (ch === '\'' || ch === '"' || ch === '`') return parseString();
    if (ch === '(') {
      pos++;
      const val = parseExpr();
      skipWS();
      if (src[pos] !== ')') throw new Error('Missing closing parenthesis.');
      pos++;
      return val;
    }
    if (ch === '-' || ch === '+' || (ch >= '0' && ch <= '9')) {
      if ((ch === '-' || ch === '+') && !/[0-9.]/.test(src[pos + 1] || '')) {
        pos++;
        const v = parsePrimary();
        return ch === '-' ? -Number(v) : Number(v);
      }
      return parseNumber();
    }
    if (/[A-Za-z_$]/.test(ch)) {
      let ident = parseIdent();
      while (src[pos] === '.') {
        pos++;
        ident += '.' + parseIdent();
      }
      skipWS();
      if (src[pos] === '(') {
        pos++;
        const args = [];
        skipWS();
        while (pos < len && src[pos] !== ')') {
          args.push(parseExpr());
          skipWS();
          if (src[pos] === ',') {
            pos++;
            skipWS();
          } else {
            break;
          }
        }
        if (src[pos] !== ')') throw new Error(`Missing ')' in call to ${ident}.`);
        pos++;
        if (ident === 'createBarrelTurret') {
          const geom = args[0] || {};
          const mults = args[1] || {};
          const extra = args[2] || {};
          const t = createBarrelTurret(geom, mults, extra);
          if (geom.pivotX !== undefined) t.pivotX = geom.pivotX;
          if (geom.pivotY !== undefined) t.pivotY = geom.pivotY;
          if (geom.sameColorAsBody !== undefined) t.sameColorAsBody = Boolean(geom.sameColorAsBody);
          if (geom.mountSameColorAsBody !== undefined) t.mountSameColorAsBody = Boolean(geom.mountSameColorAsBody);
          if (geom.mountFillColor !== undefined) t.mountFillColor = geom.mountFillColor;
          if (geom.autoFov !== undefined) t.autoFov = geom.autoFov;
          if (geom.barrelXOffset !== undefined) t.barrelXOffset = geom.barrelXOffset;
          if (geom.barrelYOffset !== undefined) t.barrelYOffset = geom.barrelYOffset;
          if (geom.autoGroup !== undefined) t.autoGroup = geom.autoGroup;
          if (geom.hideMount !== undefined) t.hideMount = Boolean(geom.hideMount);
          if (geom.isModelNativeBarrel !== undefined) t.isModelNativeBarrel = Boolean(geom.isModelNativeBarrel);
          if (geom.strokeWidth !== undefined) t.strokeWidth = geom.strokeWidth;
          if (extra.alwaysFire !== undefined) t.alwaysFire = Boolean(extra.alwaysFire);
          if (extra.fireTrigger !== undefined) t.fireTrigger = extra.fireTrigger;
          if (extra.bulletColor !== undefined) t.bulletColor = extra.bulletColor;
          if (extra.customProjectileId !== undefined) t.customProjectileId = extra.customProjectileId;
          if (extra.detonationProfile !== undefined) t.detonationProfile = extra.detonationProfile;
          return t;
        }
        throw new Error(`Unsupported function call "${ident}" in tank config.`);
      }
      if (ident === 'true') return true;
      if (ident === 'false') return false;
      if (ident === 'null') return null;
      if (ident === 'undefined') return undefined;
      if (ident === 'Math.PI') return Math.PI;
      if (ident.startsWith('WEAPON_TYPE.')) {
        const key = ident.slice('WEAPON_TYPE.'.length);
        return WEAPON_TYPE[key] || key;
      }
      throw new Error(`Unknown identifier "${ident}" in tank config.`);
    }
    throw new Error(`Unexpected character "${ch}" at position ${pos}.`);
  };

  const parseMulDiv = () => {
    let left = parsePrimary();
    while (true) {
      skipWS();
      const op = src[pos];
      if (op === '*' || op === '/') {
        pos++;
        const right = parsePrimary();
        left = op === '*' ? (Number(left) * Number(right)) : (Number(left) / Number(right));
      } else {
        break;
      }
    }
    return left;
  };

  const parseExpr = () => {
    let left = parseMulDiv();
    while (true) {
      skipWS();
      const op = src[pos];
      if ((op === '+' || op === '-') && typeof left === 'number') {
        pos++;
        const right = parseMulDiv();
        left = op === '+' ? (left + Number(right)) : (left - Number(right));
      } else {
        break;
      }
    }
    return left;
  };

  const parseArray = () => {
    pos++; // skip '['
    const arr = [];
    skipWS();
    while (pos < len && src[pos] !== ']') {
      arr.push(parseExpr());
      skipWS();
      if (src[pos] === ',') {
        pos++;
        skipWS();
      } else {
        break;
      }
    }
    if (src[pos] !== ']') throw new Error('Missing closing "]" in array.');
    pos++;
    return arr;
  };

  const parseObject = () => {
    pos++; // skip '{'
    const obj = {};
    skipWS();
    while (pos < len && src[pos] !== '}') {
      let key;
      if (src[pos] === '\'' || src[pos] === '"') {
        key = parseString();
      } else if (/[A-Za-z0-9_$]/.test(src[pos])) {
        key = parseIdent();
      } else {
        throw new Error(`Expected property name near position ${pos}.`);
      }
      skipWS();
      if (src[pos] !== ':') throw new Error(`Expected ":" after property "${key}".`);
      pos++;
      obj[key] = parseExpr();
      skipWS();
      if (src[pos] === ',') {
        pos++;
        skipWS();
      } else {
        break;
      }
    }
    if (src[pos] !== '}') throw new Error('Missing closing "}" in object.');
    pos++;
    return obj;
  };

  return parseExpr();
}

function isChassisConfigLike(obj) {
  return Boolean(obj && typeof obj === 'object' && !Array.isArray(obj) && (Array.isArray(obj.turrets) || (typeof obj.name === 'string' && ('radiusMultiplier' in obj || 'sides' in obj || 'cameraZoom' in obj || 'reqLevel' in obj))));
}

/**
 * Decodes a tank config snippet (matching player.tier*.config.js), JSON, or legacy `FALO1:...`
 * share code into a normalized CustomTankDoc array.
 */
export function decodeTankShareCode(rawCode) {
  const trimmed = String(rawCode || '').trim();
  if (!trimmed) throw new Error('Code is empty.');

  let parsed = null;
  if (trimmed.startsWith('FALO1:')) {
    const b64 = trimmed.slice(6).replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (b64.length % 4)) % 4;
    const binary = atob(b64 + '='.repeat(padLen));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    parsed = JSON.parse(json);
  } else {
    try {
      parsed = JSON.parse(trimmed);
    } catch {
      parsed = parseTankConfigSource(trimmed);
    }
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid tank code format.');
  }

  if (parsed.type === 'pack' && Array.isArray(parsed.tanks)) {
    return parsed.tanks.map((t, i) => normalizeCustomTankDoc(t, i + 1));
  }
  if (parsed.type === 'tank' && parsed.tank) {
    return [normalizeCustomTankDoc(parsed.tank, 1)];
  }
  if (parsed.layers && parsed.body) {
    return [normalizeCustomTankDoc(parsed, 1)];
  }
  if (isChassisConfigLike(parsed)) {
    return [decompileChassisConfigToDoc(parsed.id || parsed.name || 'imported_tank', parsed, 1, { preserveIdentity: true })];
  }
  // Map of { tankKey: { name, turrets, ... }, ... } (single entry or full tier config export)
  const configEntries = Object.entries(parsed).filter(([, val]) => isChassisConfigLike(val));
  if (configEntries.length > 0) {
    return configEntries.map(([key, cfg], idx) =>
      decompileChassisConfigToDoc(key, cfg, idx + 1, { preserveIdentity: true })
    );
  }
  throw new Error('Unrecognized tank config payload.');
}

export function estimateCustomTanksBytes(customTanks = []) {
  try {
    return new Blob([JSON.stringify(customTanks || [])]).size;
  } catch {
    return JSON.stringify(customTanks || []).length;
  }
}

/**
 * Returns the world-space center (x, y) and rotation (rad) of a custom part on a tank unit.
 */
export function getCustomPartWorldPose(unit, part, spinTime = 0) {
  const unitAngle = unit.angle || 0;
  const baseR = CONFIG.PLAYER.radius || 25;
  const radiusMult = CONFIG.CHASSIS[unit.activeChassis || 'basic']?.radiusMultiplier || 1;
  const sizeScale = (unit.radius || baseR) / (baseR * radiusMult);

  let ox = (part.offsetX || 0) * sizeScale;
  let oy = (part.offsetY || 0) * sizeScale;

  // Apply parent barrel recoil slide for barrel-mounted hardware (muzzle brakes, recoil collars, barrel sleeves)
  if (Number.isInteger(part.parentBarrelIndex) && unit.turretStates && unit.turretStates[part.parentBarrelIndex]) {
    const recoil = Math.max(0, Number(unit.turretStates[part.parentBarrelIndex].recoilOffset) || 0);
    if (recoil > 0.001) {
      const shift = (part.parentBarrelHasXOffset && Number.isFinite(part.parentBarrelXOffset))
        ? Math.min(Math.max(0, part.parentBarrelXOffset), recoil)
        : recoil;
      const bAng = Number(part.parentBarrelAngle) || 0;
      const recoilScale = radiusMult * sizeScale;
      ox -= Math.cos(bAng) * shift * recoilScale;
      oy -= Math.sin(bAng) * shift * recoilScale;
    }
  }

  let wx, wy, worldAngle;
  if (part.rotationMode === 'fixed') {
    wx = unit.x + ox;
    wy = unit.y + oy;
    worldAngle = part.angleOffset || 0;
  } else if (part.rotationMode === 'hull') {
    const hAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : unitAngle;
    const cos = Math.cos(hAngle);
    const sin = Math.sin(hAngle);
    wx = unit.x + ox * cos - oy * sin;
    wy = unit.y + ox * sin + oy * cos;
    worldAngle = hAngle + (part.angleOffset || 0);
  } else if (part.rotationMode === 'spin') {
    const spin = spinTime * (((part.spinSpeed ?? 90) * Math.PI) / 180);
    const cos = Math.cos(spin);
    const sin = Math.sin(spin);
    wx = unit.x + ox * cos - oy * sin;
    wy = unit.y + ox * sin + oy * cos;
    worldAngle = (part.angleOffset || 0) + spin;
  } else {
    // 'aim' — rotates with the tank aim
    const cos = Math.cos(unitAngle);
    const sin = Math.sin(unitAngle);
    wx = unit.x + ox * cos - oy * sin;
    wy = unit.y + ox * sin + oy * cos;
    worldAngle = unitAngle + (part.angleOffset || 0);
  }

  const radius = Math.max(0.8, (part.radius || 15) * sizeScale);
  return { x: wx, y: wy, angle: worldAngle, radius, sizeScale };
}
