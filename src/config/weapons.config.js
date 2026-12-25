/**
 * FALO SURVIVAL - WEAPONS & TURRET CONFIGURATION
 * Barrel geometries, projectile parameters, recoil impulses, and reload scaling.
 */

export const WEAPON_TYPE = {
  READY_RACK: 'READY_RACK',
  THERMAL: 'THERMAL',
  ENERGY: 'ENERGY',
  COOLDOWN: 'COOLDOWN',
  DRONE_SPAWNER: 'DRONE_SPAWNER',
  NONE: 'NONE'
};

// Base barrel configuration for Basic Tank (Falo.io baseline reference)
export const BASIC_BARREL_BASE = {
  damage: 7.0,          // Falo.io Base Bullet Damage (7.0, increases by +3 per stat point)
  penetration: 2.0,     // Falo.io Base Bullet Penetration (2.0, increases by +1.5 per stat point)
  bulletSpeed: 160,     // Base shell speed
  bulletSize: 9,        // Base shell radius
  baseReloadTicks: 120, // Base reload ticks (from Basic Tank)
  fireRateTicks: 80,    // Base cyclic firerate ticks (from Basic Tank)
  spread: 0.04,         // Base bullet spread (radians)
  recoil: 45,           // Base recoil impulse
  knockback: 1.0,       // Base knockback multiplier
  launchSpeed: 1.0,     // Base launch speed multiplier
  bulletsPerShot: 1,    // Bullets fired per shot
  lifetime: 3.0,        // Bullet lifetime in seconds (3s from Falo tank editor)
  fireDelay: 0          // Fire delay offset (phase offset 0..1)
};

/**
 * Creates a turret configuration adhering to Falo.io Tank Editor barrel parameters.
 * Supports standard Tank Editor barrel geometry and multipliers:
 * [width, length, frontWidth, angleOffset, xOffset, yOffset] + multipliers.
 * Every tank shares the same base stats as the basic tank, adjusted via multipliers.
 *
 * @param {Object} geom - Barrel geometry { width, length, frontWidth, angleOffset (degrees), xOffset, yOffset, shootsBullet, playsRecoil }
 * @param {Object} [multipliers={}] - Multipliers and projectile/drone overrides (damage, penetration, bulletSpeed, bulletSize, reload, spread, recoil, knockback, launchSpeed, bulletsPerShot, lifetime, fireDelay, bulletShape, bulletSides, bulletInnerRadius, bulletAngleOffset, bulletSpinSpeed, bulletStrokeWidth, bulletLineJoin, bulletVertices, bulletOptions, droneOptions)
 * @param {Object} [weaponExtra={}] - Weapon system extras (type, maxRack, heatPerShot, coolRate, overheatLockoutTime, maxEnergy, costPerShot, rechargeRate, bulletOptions, droneOptions, droneTurret)
 * @returns {Object} Complete turret & weapon configuration
 */
export function createBarrelTurret(geom = {}, multipliers = {}, weaponExtra = {}) {
  // Extract and normalize geometry (angleOffset is specified in degrees in config)
  const width = geom.width ?? 20;
  const length = geom.length ?? 48;
  const frontWidth = geom.frontWidth ?? width;
  const angleOffset = ((geom.angleOffset ?? 0) * Math.PI) / 180;
  const xOffset = geom.xOffset ?? 0;
  const yOffset = geom.yOffset ?? 0;
  const shootsBullet = geom.shootsBullet !== false;
  const playsRecoil = geom.playsRecoil !== false;
  const vertices = Array.isArray(geom.vertices) ? geom.vertices : (Array.isArray(weaponExtra.vertices) ? weaponExtra.vertices : (Array.isArray(multipliers.vertices) ? multipliers.vertices : undefined));
  const lineJoin = geom.lineJoin ?? weaponExtra.lineJoin ?? multipliers.lineJoin;
  const fillColor = geom.fillColor ?? weaponExtra.fillColor ?? multipliers.fillColor;
  const strokeColor = geom.strokeColor ?? weaponExtra.strokeColor ?? multipliers.strokeColor;
  const strokeWidth = geom.strokeWidth ?? weaponExtra.strokeWidth ?? multipliers.strokeWidth;

  const mergedBullet = (geom.bullet || geom.bulletOptions || multipliers.bullet || multipliers.bulletOptions || weaponExtra.bullet || weaponExtra.bulletOptions)
    ? {
        ...(geom.bullet || {}),
        ...(geom.bulletOptions || {}),
        ...(multipliers.bullet || {}),
        ...(multipliers.bulletOptions || {}),
        ...(weaponExtra.bullet || {}),
        ...(weaponExtra.bulletOptions || {})
      }
    : undefined;

  // Extract and normalize multipliers (fallback to 1.0 or baseline)
  const damage = multipliers.damage ?? mergedBullet?.damage ?? 1.0;
  const penetration = multipliers.penetration ?? mergedBullet?.penetration ?? 1.0;
  const bulletSpeed = multipliers.bulletSpeed ?? mergedBullet?.speed ?? 1.0;
  const bulletSize = multipliers.bulletSize ?? mergedBullet?.size ?? 1.0;
  const reload = multipliers.reload ?? mergedBullet?.reload ?? 1.0;
  const spread = multipliers.spread ?? mergedBullet?.spread ?? 1.0;
  const recoil = multipliers.recoil ?? 1.0;
  const knockback = multipliers.knockback ?? 1.0;
  const launchSpeed = multipliers.launchSpeed ?? 1.0;
  const bulletsPerShot = weaponExtra.bulletsPerShot ?? multipliers.bulletsPerShot ?? mergedBullet?.bulletsPerShot ?? 1;
  const lifetime = weaponExtra.lifetime ?? multipliers.lifetime ?? mergedBullet?.lifetime ?? BASIC_BARREL_BASE.lifetime;
  const fireDelay = weaponExtra.fireDelay ?? multipliers.fireDelay ?? 0;

  const isTrap = Boolean(weaponExtra.isTrap ?? multipliers.isTrap ?? mergedBullet?.isTrap);
  const isHealing = Boolean(weaponExtra.isHealing ?? multipliers.isHealing ?? geom.isHealing ?? mergedBullet?.isHealing);
  const trapDrag = weaponExtra.trapDrag ?? multipliers.trapDrag;
  const isAutoTurret = Boolean(geom.isAutoTurret ?? weaponExtra.isAutoTurret ?? multipliers.isAutoTurret);
  const uncontrolled = Boolean(geom.uncontrolled ?? weaponExtra.uncontrolled ?? multipliers.uncontrolled);
  const mountOnHull = Boolean(geom.mountOnHull ?? weaponExtra.mountOnHull ?? multipliers.mountOnHull);
  const isAutoDrone = Boolean(geom.isAutoDrone ?? weaponExtra.isAutoDrone ?? multipliers.isAutoDrone);
  const mountRadius = geom.mountRadius ?? 11;
  const layer = geom.layer ?? weaponExtra.layer ?? multipliers.layer ?? (isAutoTurret && xOffset === 0 && yOffset === 0 ? 1 : 0);
  const autoRange = weaponExtra.autoRange ?? multipliers.autoRange ?? geom.autoRange;
  const autoFov = weaponExtra.autoFov ?? multipliers.autoFov ?? geom.autoFov;
  const autoTurnSpeed = weaponExtra.autoTurnSpeed ?? multipliers.autoTurnSpeed ?? geom.autoTurnSpeed;
  const barrelRecoilAmount = weaponExtra.barrelRecoilAmount ?? multipliers.barrelRecoilAmount ?? geom.barrelRecoilAmount;
  const barrelRecoilDecay = weaponExtra.barrelRecoilDecay ?? multipliers.barrelRecoilDecay ?? geom.barrelRecoilDecay;
  const barrelYOffset = geom.barrelYOffset ?? weaponExtra.barrelYOffset ?? multipliers.barrelYOffset ?? 0;
  const barrelXOffset = geom.barrelXOffset ?? weaponExtra.barrelXOffset ?? multipliers.barrelXOffset ?? 0;
  const hideMount = Boolean(geom.hideMount ?? weaponExtra.hideMount ?? multipliers.hideMount);
  const hidden = Boolean(geom.hidden ?? weaponExtra.hidden ?? multipliers.hidden);
  const drawAboveTank = Boolean(geom.drawAboveTank ?? weaponExtra.drawAboveTank ?? multipliers.drawAboveTank);
  const isSatellite = Boolean(geom.isSatellite ?? weaponExtra.isSatellite ?? multipliers.isSatellite);
  const isNecroSpawner = Boolean(geom.isNecroSpawner ?? weaponExtra.isNecroSpawner ?? multipliers.isNecroSpawner);
  const rotaryIndex = geom.rotaryIndex ?? weaponExtra.rotaryIndex ?? multipliers.rotaryIndex;
  const rotaryDrum = Boolean(geom.rotaryDrum ?? weaponExtra.rotaryDrum ?? multipliers.rotaryDrum);
  const muzzleFlash = geom.muzzleFlash ?? weaponExtra.muzzleFlash ?? multipliers.muzzleFlash;
  const autoGroup = geom.autoGroup ?? weaponExtra.autoGroup ?? multipliers.autoGroup;
  const manualAutoAim = Boolean(geom.manualAutoAim ?? weaponExtra.manualAutoAim ?? multipliers.manualAutoAim);
  const setTrapCursorAnchor = Boolean(weaponExtra.setTrapCursorAnchor ?? multipliers.setTrapCursorAnchor ?? geom.setTrapCursorAnchor);
  const setTrapTurnRate = weaponExtra.setTrapTurnRate ?? multipliers.setTrapTurnRate ?? geom.setTrapTurnRate;
  const maxActiveSetTraps = weaponExtra.maxActiveSetTraps ?? multipliers.maxActiveSetTraps ?? geom.maxActiveSetTraps;
  const setTrapGroup = weaponExtra.setTrapGroup ?? multipliers.setTrapGroup ?? geom.setTrapGroup;
  const trapAutoTurret = weaponExtra.trapAutoTurret ?? multipliers.trapAutoTurret ?? geom.trapAutoTurret;
  const canMergeTraps = Boolean(weaponExtra.canMergeTraps ?? multipliers.canMergeTraps ?? geom.canMergeTraps);
  const maxTrapMergeLevel = weaponExtra.maxTrapMergeLevel ?? multipliers.maxTrapMergeLevel ?? geom.maxTrapMergeLevel;
  const trapMergeRadiusGrowth = weaponExtra.trapMergeRadiusGrowth ?? multipliers.trapMergeRadiusGrowth ?? geom.trapMergeRadiusGrowth;
  const trapMergeDamageGrowth = weaponExtra.trapMergeDamageGrowth ?? multipliers.trapMergeDamageGrowth ?? geom.trapMergeDamageGrowth;
  const bulletCenterProp = weaponExtra.bulletCenterProp ?? multipliers.bulletCenterProp ?? geom.bulletCenterProp;
  const isBoomerang = Boolean(weaponExtra.isBoomerang ?? multipliers.isBoomerang ?? geom.isBoomerang);
  const boomerangMaxRange = weaponExtra.boomerangMaxRange ?? multipliers.boomerangMaxRange ?? geom.boomerangMaxRange;
  const boomerangSpeedLifeDecay = weaponExtra.boomerangSpeedLifeDecay ?? multipliers.boomerangSpeedLifeDecay ?? geom.boomerangSpeedLifeDecay;
  const boomerangMinHoverSec = weaponExtra.boomerangMinHoverSec ?? multipliers.boomerangMinHoverSec ?? geom.boomerangMinHoverSec;
  const boomerangMaxHoverSec = weaponExtra.boomerangMaxHoverSec ?? multipliers.boomerangMaxHoverSec ?? geom.boomerangMaxHoverSec;

  const bulletShape = weaponExtra.bulletShape ?? multipliers.bulletShape ?? geom.bulletShape;
  const bulletSides = weaponExtra.bulletSides ?? multipliers.bulletSides ?? geom.bulletSides;
  const bulletInnerRadius = weaponExtra.bulletInnerRadius ?? multipliers.bulletInnerRadius ?? geom.bulletInnerRadius;
  const bulletAngleOffset = weaponExtra.bulletAngleOffset ?? multipliers.bulletAngleOffset ?? geom.bulletAngleOffset;
  const bulletSpinSpeed = weaponExtra.bulletSpinSpeed ?? multipliers.bulletSpinSpeed ?? geom.bulletSpinSpeed;
  const bulletStrokeWidth = weaponExtra.bulletStrokeWidth ?? multipliers.bulletStrokeWidth ?? geom.bulletStrokeWidth;
  const bulletLineJoin = weaponExtra.bulletLineJoin ?? multipliers.bulletLineJoin ?? geom.bulletLineJoin;
  const bulletVertices = weaponExtra.bulletVertices ?? multipliers.bulletVertices ?? geom.bulletVertices;
  const bulletColor = weaponExtra.bulletColor ?? multipliers.bulletColor ?? geom.bulletColor;
  const bulletStrokeColor = weaponExtra.bulletStrokeColor ?? multipliers.bulletStrokeColor ?? geom.bulletStrokeColor;
  const bulletDrag = weaponExtra.bulletDrag ?? multipliers.bulletDrag ?? geom.bulletDrag;
  const bulletStopSpeed = weaponExtra.bulletStopSpeed ?? multipliers.bulletStopSpeed ?? geom.bulletStopSpeed;
  const bulletApplyDrag = weaponExtra.bulletApplyDrag ?? multipliers.bulletApplyDrag ?? geom.bulletApplyDrag;
  const bulletDeathDuration = weaponExtra.bulletDeathDuration ?? multipliers.bulletDeathDuration ?? geom.bulletDeathDuration;
  const bulletDeathExpandScale = weaponExtra.bulletDeathExpandScale ?? multipliers.bulletDeathExpandScale ?? geom.bulletDeathExpandScale;
  const bulletRadius = weaponExtra.bulletRadius ?? multipliers.bulletRadius ?? geom.bulletRadius ?? mergedBullet?.radius;
  const bulletOptions = mergedBullet;
  const droneOptions = (multipliers.droneOptions || weaponExtra.droneOptions || weaponExtra.droneProfile)
    ? { ...(multipliers.droneOptions || {}), ...(weaponExtra.droneProfile || {}), ...(weaponExtra.droneOptions || {}) }
    : undefined;
  const droneTurret = weaponExtra.droneTurret ?? multipliers.droneTurret;
  const droneGroup = weaponExtra.droneGroup ?? multipliers.droneGroup ?? geom.droneGroup;
  const missileProfile = weaponExtra.missileProfile ?? multipliers.missileProfile ?? geom.missileProfile ?? weaponExtra.missile ?? multipliers.missile;
  const waveProfile = weaponExtra.waveProfile ?? multipliers.waveProfile ?? geom.waveProfile ?? weaponExtra.wave ?? multipliers.wave;
  const fireTrigger = weaponExtra.fireTrigger ?? multipliers.fireTrigger ?? geom.fireTrigger;
  const pelletGroups = weaponExtra.pelletGroups ?? multipliers.pelletGroups ?? geom.pelletGroups;

  // Calculate shell radius based on explicit override or cannon base width and bulletSize multiplier
  const baseBulletRadius = (width / 20) * (BASIC_BARREL_BASE.bulletSize || 9);
  const computedShellRadius = Math.round(baseBulletRadius * bulletSize * 10) / 10;
  const shellRadius = weaponExtra.shellRadius ?? ((bulletRadius !== undefined) ? Math.round(bulletRadius * bulletSize * 10) / 10 : computedShellRadius);

  const weaponType = weaponExtra.type || 'READY_RACK';

  const optionalProjectileFields = {
    ...(bulletRadius !== undefined ? { bulletRadius } : {}),
    ...(bulletShape !== undefined ? { bulletShape } : {}),
    ...(bulletSides !== undefined ? { bulletSides } : {}),
    ...(bulletInnerRadius !== undefined ? { bulletInnerRadius } : {}),
    ...(bulletAngleOffset !== undefined ? { bulletAngleOffset } : {}),
    ...(bulletSpinSpeed !== undefined ? { bulletSpinSpeed } : {}),
    ...(bulletStrokeWidth !== undefined ? { bulletStrokeWidth } : {}),
    ...(bulletLineJoin !== undefined ? { bulletLineJoin } : {}),
    ...(bulletVertices !== undefined ? { bulletVertices } : {}),
    ...(bulletColor !== undefined ? { bulletColor } : {}),
    ...(bulletStrokeColor !== undefined ? { bulletStrokeColor } : {}),
    ...(bulletDrag !== undefined ? { bulletDrag } : {}),
    ...(bulletStopSpeed !== undefined ? { bulletStopSpeed } : {}),
    ...(bulletApplyDrag !== undefined ? { bulletApplyDrag } : {}),
    ...(bulletDeathDuration !== undefined ? { bulletDeathDuration } : {}),
    ...(bulletDeathExpandScale !== undefined ? { bulletDeathExpandScale } : {}),
    ...(bulletOptions !== undefined ? { bulletOptions } : {}),
    ...(droneOptions !== undefined ? { droneOptions } : {}),
    ...(droneTurret !== undefined ? { droneTurret } : {}),
    ...(droneGroup !== undefined ? { droneGroup } : {}),
    ...(missileProfile !== undefined ? { missileProfile } : {}),
    ...(waveProfile !== undefined ? { waveProfile } : {}),
    ...(fireTrigger !== undefined ? { fireTrigger } : {}),
    ...(pelletGroups !== undefined ? { pelletGroups } : {}),
    ...(maxActiveSetTraps !== undefined ? { maxActiveSetTraps } : {}),
    ...(setTrapGroup !== undefined ? { setTrapGroup } : {}),
    ...(trapAutoTurret !== undefined ? { trapAutoTurret } : {}),
    ...(canMergeTraps ? { canMergeTraps } : {}),
    ...(maxTrapMergeLevel !== undefined ? { maxTrapMergeLevel } : {}),
    ...(trapMergeRadiusGrowth !== undefined ? { trapMergeRadiusGrowth } : {}),
    ...(trapMergeDamageGrowth !== undefined ? { trapMergeDamageGrowth } : {}),
    ...(bulletCenterProp !== undefined ? { bulletCenterProp } : {}),
    ...(isBoomerang ? { isBoomerang } : {}),
    ...(boomerangMaxRange !== undefined ? { boomerangMaxRange } : {}),
    ...(boomerangSpeedLifeDecay !== undefined ? { boomerangSpeedLifeDecay } : {}),
    ...(boomerangMinHoverSec !== undefined ? { boomerangMinHoverSec } : {}),
    ...(boomerangMaxHoverSec !== undefined ? { boomerangMaxHoverSec } : {})
  };

  // Construct calibrated weapon payload if turret discharges projectiles
  const weapon = shootsBullet ? {
    type: weaponType,
    damage: Math.round(BASIC_BARREL_BASE.damage * damage * 100) / 100,
    penetration: Math.round(BASIC_BARREL_BASE.penetration * penetration * 100) / 100,
    shellSpeed: Math.round(BASIC_BARREL_BASE.bulletSpeed * bulletSpeed * launchSpeed),
    shellRadius,
    baseReloadTicks: Math.round(BASIC_BARREL_BASE.baseReloadTicks * reload),
    fireRateTicks: Math.round(BASIC_BARREL_BASE.fireRateTicks * reload),
    spread: Math.round(BASIC_BARREL_BASE.spread * spread * 1000) / 1000,
    recoil: Math.round(BASIC_BARREL_BASE.recoil * recoil * 10) / 10,
    bulletsPerShot,
    lifetime,
    isTrap,
    isHealing,
    isAutoTurret,
    uncontrolled,
    ...(mountOnHull ? { mountOnHull } : {}),
    ...(drawAboveTank ? { drawAboveTank } : {}),
    isAutoDrone,
    ...(isSatellite ? { isSatellite } : {}),
    ...(isNecroSpawner ? { isNecroSpawner } : {}),
    ...(trapDrag !== undefined ? { trapDrag } : {}),
    ...(autoRange !== undefined ? { autoRange } : {}),
    ...(autoFov !== undefined ? { autoFov } : {}),
    ...(autoTurnSpeed !== undefined ? { autoTurnSpeed } : {}),
    ...(barrelRecoilAmount !== undefined ? { barrelRecoilAmount } : {}),
    ...(barrelRecoilDecay !== undefined ? { barrelRecoilDecay } : {}),
    ...optionalProjectileFields,
    ...weaponExtra
  } : null;

  return {
    width,
    length,
    frontWidth,
    angleOffset,
    xOffset,
    yOffset,
    shootsBullet,
    playsRecoil,
    fireDelayTicks: Math.round(fireDelay * 60),
    isAutoTurret,
    uncontrolled,
    ...(mountOnHull ? { mountOnHull } : {}),
    isAutoDrone,
    mountRadius,
    layer,
    ...(barrelYOffset ? { barrelYOffset } : {}),
    ...(barrelXOffset ? { barrelXOffset } : {}),
    ...(hideMount ? { hideMount } : {}),
    ...(hidden ? { hidden } : {}),
    ...(drawAboveTank ? { drawAboveTank } : {}),
    ...(isSatellite ? { isSatellite } : {}),
    ...(isNecroSpawner ? { isNecroSpawner } : {}),
    ...(rotaryIndex !== undefined ? { rotaryIndex } : {}),
    ...(rotaryDrum ? { rotaryDrum } : {}),
    ...(muzzleFlash !== undefined ? { muzzleFlash } : {}),
    ...(autoGroup !== undefined ? { autoGroup } : {}),
    ...(manualAutoAim ? { manualAutoAim } : {}),
    ...(setTrapCursorAnchor ? { setTrapCursorAnchor } : {}),
    ...(setTrapTurnRate !== undefined ? { setTrapTurnRate } : {}),
    ...(vertices !== undefined ? { vertices } : {}),
    ...(lineJoin !== undefined ? { lineJoin } : {}),
    ...(fillColor !== undefined ? { fillColor } : {}),
    ...(strokeColor !== undefined ? { strokeColor } : {}),
    ...(strokeWidth !== undefined ? { strokeWidth } : {}),

    // Falo.io Tank Editor barrel configuration (all turrets have these matching the editor)
    damage,
    penetration,
    bulletSpeed,
    bulletSize,
    shellRadius,
    reload,
    spread,
    recoil,
    knockback,
    launchSpeed,
    bulletsPerShot,
    lifetime,
    fireDelay,
    isTrap,
    isHealing,
    ...(trapDrag !== undefined ? { trapDrag } : {}),
    ...(autoRange !== undefined ? { autoRange } : {}),
    ...(autoFov !== undefined ? { autoFov } : {}),
    ...(autoTurnSpeed !== undefined ? { autoTurnSpeed } : {}),
    ...(barrelRecoilAmount !== undefined ? { barrelRecoilAmount } : {}),
    ...(barrelRecoilDecay !== undefined ? { barrelRecoilDecay } : {}),
    ...optionalProjectileFields,

    weapon
  };
}

export const WEAPONS_CONFIG = {
  defaultLifetime: 3.0,
  basicBarrelBase: BASIC_BARREL_BASE,
  turnSpeed: 6.0,
  trapDrag: 4.6,
  trapStopSpeed: 3.0,
  trapSpinSpeed: 6.0,
  autoTurretRange: 760,
  autoTurretFov: 120,
  autoTurretTurnSpeed: 8.5,
  droneDrag: 7.5,
  droneTurnSpeed: 4.5,
  droneOrbitSpeed: 0.9,
  playerDroneSpeedMultiplier: 1.2,
  playerDroneMaxSpeed: 500,
  playerDroneHardCap: 520,
  repelStrength: 160,
  penDrainMultiplier: 1.0,
  shapePenetrationDrain: 4.5,
  enemyPenetrationDrain: 4.5,
  damageMultiplier: 1.0,
  bulletSizeMultiplier: 1.0,
  bulletVsBulletDrain: 3.0,
  bulletVsBulletDamageScale: 0.15,
  bulletVsBodyDamageScale: 0.15,
  healTankPenetrationCost: 2.0,
  healObjectPenetrationCost: 1.2,
  barrelRecoilDecay: 24,
  recoilForceMultiplier: 1.35,
  smasherDashDuration: 0.45,
  smasherDashForce: 450,
  universalDashDuration: 0.30,
  universalDashForce: 270,
  universalDashCooldownSec: 5.5,
  universalDashMaxCharges: 2,
  defaultBulletOptions: {
    shape: 'circle',
    sides: 0,
    innerRadiusRatio: 0.45,
    angleOffset: 0,
    spinSpeed: 0,
    strokeWidth: 3,
    lineJoin: 'round'
  },
  defaultDroneOptions: {
    shape: 'polygon',
    sides: 3,
    innerRadiusRatio: 0.45,
    angleOffset: 0,
    spinSpeed: 0,
    strokeWidth: 3,
    lineJoin: 'round',
    sizeMultiplier: 1.0,
    speedMultiplier: 1.0
  },

  reloadScaling: {
    fireRateScalePerPoint: 0.08,
    minFireRateTicks: 12,
    minFireIntervalSec: 0.20,

    reloadSpeedScalePerPoint: 0.06,
    minReloadTicks: 35,
    minReloadIntervalSec: 0.75,
    rackReloadFactor: 1.50,

    thermalCoolRateStatScaling: 0.12,
    thermalHeatReductionStatScaling: 0.05,

    energyRechargeStatScaling: 0.10
  }
};

const EMPTY_FROZEN_LIST = Object.freeze([]);
const TANK_RENDER_PARTS_CACHE = new WeakMap();
const OUTER_ARMOR_LAYERS_CACHE = new WeakMap();

/**
 * Resolves sorted draw order for a tank's turrets and body using explicit numeric layers.
 * Defaults: normal turrets = 0, centered auto turrets = 1, tank body = 0.
 * On matching layers, turrets render underneath the body while preserving turrets[] order.
 */
export function getTankRenderParts(chassis = {}, turretsOverride = null) {
  const canUseChassisCache = Boolean(
    chassis &&
    typeof chassis === 'object' &&
    (!turretsOverride || turretsOverride === chassis.turrets)
  );
  if (canUseChassisCache) {
    const cached = TANK_RENDER_PARTS_CACHE.get(chassis);
    if (cached) return cached;
  }

  const turrets = Array.isArray(turretsOverride) ? turretsOverride : (chassis?.turrets || []);
  const bodyLayerRaw = chassis?.bodyLayer ?? chassis?.layer;
  const bodyLayer = (typeof bodyLayerRaw === 'number' && Number.isFinite(bodyLayerRaw)) ? bodyLayerRaw : 0;

  const parts = [{ type: 'body', layer: bodyLayer, order: 1, index: -1 }];

  for (let i = 0; i < turrets.length; i++) {
    const t = turrets[i];
    if (t?.hidden) continue;
    const isCenteredAuto = Boolean(t?.isAutoTurret && (t.xOffset || 0) === 0 && (t.yOffset || 0) === 0);
    const tLayer = (typeof t?.layer === 'number' && Number.isFinite(t.layer))
      ? t.layer
      : (isCenteredAuto ? 1 : 0);
    parts.push({ type: 'turret', layer: tLayer, order: 0, index: i, turret: t });
  }

  parts.sort((a, b) => {
    if (a.layer !== b.layer) return a.layer - b.layer;
    if (a.order !== b.order) return a.order - b.order;
    return a.index - b.index;
  });

  if (canUseChassisCache) {
    TANK_RENDER_PARTS_CACHE.set(chassis, parts);
  }
  return parts;
}

/**
 * Computes the animated vertical offset and depth factor for a rotary barrel slot.
 * Barrels orbit perpendicular to the barrel line to create a top-down minigun illusion.
 */
export function resolveRotaryBarrelState(rotaryCfg, rotaryIndex, rotaryPhase = 0) {
  const count = Math.max(1, rotaryCfg?.barrelCount || 4);
  const spreadRadius = rotaryCfg?.spreadRadius ?? 10.5;
  const phase = rotaryPhase + (rotaryIndex * Math.PI * 2) / count;
  const yOffset = Math.sin(phase) * spreadRadius;
  const depth = Math.cos(phase); // -1 = underside/back, +1 = topside/front
  return { phase, yOffset, depth };
}

/**
 * Resolves turret draw order for a tank, dynamically depth-sorting rotary barrels
 * by their current rotation phase while preserving layer and housing order.
 */
export function getDynamicTankRenderParts(chassis, turretsOverride = null, rotaryPhase = 0) {
  const parts = getTankRenderParts(chassis, turretsOverride);
  const rotaryCfg = chassis?.rotaryBarrel;
  if (!rotaryCfg || !Number.isFinite(rotaryPhase)) return parts;

  const list = parts.map(p => {
    if (p.type === 'turret' && typeof p.turret?.rotaryIndex === 'number') {
      const rState = resolveRotaryBarrelState(rotaryCfg, p.turret.rotaryIndex, rotaryPhase);
      return { ...p, rotaryYOffset: rState.yOffset, rotaryDepth: rState.depth };
    }
    return p;
  });

  list.sort((a, b) => {
    if (a.layer !== b.layer) return a.layer - b.layer;
    if (a.order !== b.order) return a.order - b.order;
    const aRot = a.rotaryDepth !== undefined;
    const bRot = b.rotaryDepth !== undefined;
    if (aRot && bRot && a.rotaryDepth !== b.rotaryDepth) {
      return a.rotaryDepth - b.rotaryDepth;
    }
    return a.index - b.index;
  });
  return list;
}

/**
 * Slightly darkens back-side rotary barrels and brightens front-side barrels for top-down depth.
 */
export function getRotaryBarrelColors(depth, baseFill = '#999999', baseStroke = '#727272') {
  if (!Number.isFinite(depth)) return { fill: baseFill, stroke: baseStroke };
  const shiftHex = (hex, delta) => {
    if (typeof hex !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(hex)) return hex;
    const clampByte = (v) => Math.max(0, Math.min(255, Math.round(v)));
    const r = clampByte(parseInt(hex.slice(1, 3), 16) + delta);
    const g = clampByte(parseInt(hex.slice(3, 5), 16) + delta);
    const b = clampByte(parseInt(hex.slice(5, 7), 16) + delta);
    return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
  };
  const delta = depth * 18;
  return {
    fill: shiftHex(baseFill, delta),
    stroke: shiftHex(baseStroke, delta * 0.7)
  };
}

/**
 * Returns normalized lateral seam fractions in (-1, 1) across the front hemisphere
 * of a seamless cylindrical rotary drum so dividers glide smoothly from edge to edge
 * with no overlap snapping or Z-order popping.
 */
export function getRotaryDrumSeamFractions(rotaryCfg, rotaryPhase = 0) {
  const count = Math.max(2, rotaryCfg?.barrelCount || 4);
  const seams = [];
  const step = (Math.PI * 2) / count;
  const twoPi = Math.PI * 2;
  for (let i = 0; i < count; i++) {
    let a = ((rotaryPhase + i * step) % twoPi + twoPi) % twoPi;
    if (a > Math.PI) a -= twoPi;
    if (Math.cos(a) >= 0) {
      const u = Math.sin(a);
      if (Math.abs(u) < 0.96) seams.push(u);
    }
  }
  return seams;
}


/**
 * Normalizes chassis.outerArmor (single object or array of armor shells) into an array.
 */
export function getOuterArmorLayers(chassis = {}) {
  if (!chassis || !chassis.outerArmor) return EMPTY_FROZEN_LIST;
  if (typeof chassis === 'object') {
    const cached = OUTER_ARMOR_LAYERS_CACHE.get(chassis);
    if (cached) return cached;
    const resolved = Array.isArray(chassis.outerArmor) ? chassis.outerArmor : [chassis.outerArmor];
    OUTER_ARMOR_LAYERS_CACHE.set(chassis, resolved);
    return resolved;
  }
  return Array.isArray(chassis.outerArmor) ? chassis.outerArmor : [chassis.outerArmor];
}

/**
 * Populates a reusable output array with world-space positions and angles for orbiting shield nodes.
 */
export function fillOrbitShieldNodes(chassis = {}, cx = 0, cy = 0, bodyRadius = 25, timeSec = 0, out = []) {
  const shield = chassis?.orbitShield;
  if (!shield) {
    out.length = 0;
    return out;
  }

  const count = Math.max(1, shield.count || 2);
  const ringRadius = bodyRadius * (shield.ringRadiusMultiplier ?? 1.88);
  const nodeRadius = bodyRadius * (shield.nodeRadiusMultiplier ?? 0.50);
  const baseAngle = (shield.initialAngle ?? (-Math.PI * 0.75)) + timeSec * (shield.spinSpeed ?? 0.65);
  const sides = shield.nodeSides ?? 6;
  const angleOffset = shield.nodeAngleOffset || 0;
  const color = shield.nodeColor || '#5c5c64';
  const stroke = shield.nodeStroke || '#343444';
  const stepAngle = (2 * Math.PI) / count;

  for (let i = 0; i < count; i++) {
    const orbitAngle = baseAngle + i * stepAngle;
    const nx = cx + Math.cos(orbitAngle) * ringRadius;
    const ny = cy + Math.sin(orbitAngle) * ringRadius;
    let node = out[i];
    if (!node) {
      node = {
        x: nx,
        y: ny,
        radius: nodeRadius,
        angle: orbitAngle + angleOffset,
        orbitAngle,
        sides,
        color,
        stroke
      };
      out[i] = node;
    } else {
      node.x = nx;
      node.y = ny;
      node.radius = nodeRadius;
      node.angle = orbitAngle + angleOffset;
      node.orbitAngle = orbitAngle;
      node.sides = sides;
      node.color = color;
      node.stroke = stroke;
    }
  }
  out.length = count;
  return out;
}

/**
 * Computes world-space positions and angles for orbiting shield nodes (e.g. Pion's clockwise hexagon ring).
 */
export function getOrbitShieldNodes(chassis = {}, cx = 0, cy = 0, bodyRadius = 25, timeSec = 0) {
  return fillOrbitShieldNodes(chassis, cx, cy, bodyRadius, timeSec, []);
}
