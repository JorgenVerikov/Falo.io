import { CONFIG } from '../core/config.js';
import { WEAPON_TYPE, extractBulletOptions } from './weapons.js';
import { resolveOtherworldTurretSpread } from '../core/muzzleFlashes.js';

const FALLBACK_BARREL_BASE = {
  damage: 7.0,
  penetration: 2.0,
  bulletSpeed: 160,
  bulletSize: 9,
  baseReloadTicks: 120,
  fireRateTicks: 80,
  spread: 0.04,
  recoil: 45,
  lifetime: 3.0
};

/**
 * Updates a tank's physical size, max health, current health ratio, and movement multipliers
 * based on its level, chassis, stat points, and crew levels.
 */
function updateUnitSizeAndHealth(unit, chassisConfig, level, stats, crewLevels, godMode) {
  const statIncrements = CONFIG.PLAYER.statIncrements;
  const growthConfig = CONFIG.PLAYER.growthScaling;
  const clampedGrowthLevel = Math.min(growthConfig.maxGrowthLevel, Math.max(1, level));
  const baseDiameter = growthConfig.baseDiameter || 50;
  const growthExponent = growthConfig.growthExponent || 1.01;
  const scaledDiameter = baseDiameter * Math.pow(growthExponent, clampedGrowthLevel - 1);

  unit.radius = (scaledDiameter / 2) * (chassisConfig.radiusMultiplier || 1.0);

  const previousMaxHp = unit.maxHp;
  const maxHpPoints = stats.maxHp || 0;
  const hpFromLevel = (level - 1) * CONFIG.PLAYER.hpPerLevel;
  const hpFromStatPoints = maxHpPoints * CONFIG.PLAYER.hpPerStatPoint;
  const nextMaxHp = Math.round(
    (CONFIG.PLAYER.baseMaxHp + hpFromLevel + hpFromStatPoints) * (chassisConfig.maxHpMultiplier || 1.0)
  );

  if (godMode) {
    unit.maxHp = Infinity;
    unit.hp = Infinity;
  } else {
    if (previousMaxHp && Number.isFinite(previousMaxHp) && previousMaxHp > 0 && nextMaxHp > 0) {
      if (unit.hp >= previousMaxHp - 0.01) {
        unit.hp = nextMaxHp;
      } else if (!unit.isDowned) {
        const currentHealthRatio = Math.max(0, unit.hp / previousMaxHp);
        unit.hp = Math.min(nextMaxHp, currentHealthRatio * nextMaxHp);
      }
    } else {
      unit.hp = nextMaxHp;
    }
    unit.maxHp = nextMaxHp;
  }

  const moveSpeedMultiplier = 1.0
    + ((crewLevels.driver || 0) * CONFIG.CREW.driverBonus)
    + ((stats.moveSpeed || 0) * statIncrements.moveSpeedMult);

  unit.accel = CONFIG.PLAYER.acceleration * moveSpeedMultiplier * (chassisConfig.speedMultiplier || 1.0);
  unit.dragMult = chassisConfig.dragMultiplier || 1.0;
  unit.regenMult = chassisConfig.regenMultiplier || 1.0;
}

/**
 * Recomputes damage, penetration, shell speed, size, reload timing, thermal cooling,
 * and energy recharge values for a single turret.
 */
function updateSingleTurretStats(turret, turretConfig, chassisConfig, modifiers) {
  const {
    chassisKey,
    turretIndex,
    barrelBase,
    reloadConfig,
    statIncrements,
    reloadPoints,
    damagePoints,
    penetrationPoints,
    speedPoints,
    loaderCrewMultiplier,
    gunnerCrewLevel,
    gunnerCrewMultiplier
  } = modifiers;

  const weaponDef = turretConfig.weapon || chassisConfig.weapon || {};

  const damageScale = turretConfig.damage !== undefined ? turretConfig.damage : 1.0;
  const penetrationScale = turretConfig.penetration !== undefined ? turretConfig.penetration : 1.0;
  const speedScale = turretConfig.bulletSpeed !== undefined ? turretConfig.bulletSpeed : 1.0;
  const sizeScale = turretConfig.bulletSize !== undefined ? turretConfig.bulletSize : 1.0;
  const reloadScale = turretConfig.reload !== undefined ? turretConfig.reload : 1.0;
  const spreadScale = turretConfig.spread !== undefined ? turretConfig.spread : 1.0;
  const recoilScale = turretConfig.recoil !== undefined ? turretConfig.recoil : 1.0;
  const launchScale = turretConfig.launchSpeed !== undefined ? turretConfig.launchSpeed : 1.0;

  turret.damageMult = damageScale;
  turret.penetrationMult = penetrationScale;
  turret.bulletSpeedMult = speedScale;
  turret.bulletSizeMult = sizeScale;
  turret.reloadMult = reloadScale;
  turret.spreadMult = spreadScale;
  turret.recoilMult = recoilScale;
  turret.launchSpeedMult = launchScale;
  turret.bulletsPerShot = weaponDef.bulletsPerShot ?? turretConfig.bulletsPerShot ?? 1;

  // Projectile lifetime (drones scale with penetration; boomerangs adjust with shell speed)
  const baseLifetime = weaponDef.lifetime ?? turretConfig.lifetime ?? barrelBase.lifetime ?? 3.0;
  const droneLifetimePenScale = weaponDef.droneLifetimePenScale ?? turretConfig.droneLifetimePenScale ?? 0;
  const boomerangLifeDecay = turret.isBoomerang
    ? (turret.boomerangSpeedLifeDecay ?? weaponDef.boomerangSpeedLifeDecay ?? 0)
    : 0;
  const speedStatRatio = Math.max(0, Math.min(1, speedPoints / 7));

  if (droneLifetimePenScale > 0) {
    turret.lifetime = baseLifetime * (1 + penetrationPoints * droneLifetimePenScale);
  } else if (boomerangLifeDecay > 0) {
    turret.lifetime = baseLifetime * Math.max(0.35, 1 - boomerangLifeDecay * speedStatRatio);
  } else {
    turret.lifetime = baseLifetime;
  }

  if (turret.isBoomerang) {
    const baseMaxRange = turret.boomerangMaxRange ?? weaponDef.boomerangMaxRange ?? 820;
    turret.boomerangMaxReach = baseMaxRange * (0.58 + 0.42 * speedStatRatio);
  }

  // Fire rate interval
  const baseFireRateTicks = weaponDef.fireRateTicks !== undefined
    ? weaponDef.fireRateTicks
    : Math.round(barrelBase.fireRateTicks * reloadScale);
  const reloadFireRateMult = 1.0 + (reloadPoints * (reloadConfig.fireRateScalePerPoint || 0.08));
  const baseFireIntervalSec = baseFireRateTicks / 60;
  turret.fireIntervalSec = Math.max(
    reloadConfig.minFireIntervalSec ?? 0.10,
    (baseFireIntervalSec / reloadFireRateMult) * loaderCrewMultiplier
  );

  if (!turret.shootsBullet) return;

  // Core projectile ballistics
  const rawDamage = (barrelBase.damage + (damagePoints * statIncrements.shellDmgMult)) * damageScale;
  turret.damage = rawDamage * gunnerCrewMultiplier;

  const rawPenetration = (barrelBase.penetration + (penetrationPoints * statIncrements.shellPenMult)) * penetrationScale;
  turret.penetration = rawPenetration * gunnerCrewMultiplier;

  const isDroneSpawner = turret.type === WEAPON_TYPE.DRONE_SPAWNER;
  const speedCrewBonus = isDroneSpawner
    ? Math.min(1.35, 1.0 + (gunnerCrewLevel * 0.015))
    : gunnerCrewMultiplier;
  const droneSpeedMult = CONFIG.WEAPONS?.playerDroneSpeedMultiplier ?? 1.2;
  const droneMaxSpeed = CONFIG.WEAPONS?.playerDroneMaxSpeed ?? 500;
  const rawShellSpeed = barrelBase.bulletSpeed * (1.0 + (speedPoints * statIncrements.shellSpeedMult)) * speedScale * launchScale;

  turret.shellSpeed = isDroneSpawner
    ? Math.min(droneMaxSpeed, rawShellSpeed * speedCrewBonus * droneSpeedMult)
    : (rawShellSpeed * speedCrewBonus);

  // Shell radius
  const barrelWidth = turretConfig.width ?? turret.width ?? 20;
  const customBulletRadius = weaponDef.bulletRadius
    ?? turretConfig.bulletRadius
    ?? turretConfig.bullet?.radius
    ?? turretConfig.bulletOptions?.radius;
  const baseBulletRadius = customBulletRadius !== undefined
    ? customBulletRadius
    : ((barrelWidth / 20) * (barrelBase.bulletSize || 9));
  const globalSizeMult = CONFIG.WEAPONS?.bulletSizeMultiplier ?? 1.0;
  const chassisSizeMult = chassisConfig.bulletSizeMultiplier ?? 1.0;

  if (weaponDef.shellRadius !== undefined && weaponDef.bulletRadius === undefined && turretConfig.bulletRadius === undefined) {
    turret.shellRadius = Math.round(weaponDef.shellRadius * chassisSizeMult * globalSizeMult * 10) / 10;
  } else {
    turret.shellRadius = Math.round(baseBulletRadius * sizeScale * chassisSizeMult * globalSizeMult * 10) / 10;
  }

  turret.recoil = (barrelBase.recoil || 45) * recoilScale;
  turret.spread = resolveOtherworldTurretSpread(
    chassisKey,
    turretIndex,
    turretConfig,
    (barrelBase.spread || 0.04) * spreadScale
  );

  // Ready-rack / magazine reload timing
  const isReadyRack = turret.type === WEAPON_TYPE.READY_RACK;
  const readyRackConfig = CONFIG.PLAYER?.readyRack || {};
  const rackReloadFactor = isReadyRack ? (reloadConfig.rackReloadFactor || 1.50) : 1.0;
  const baseReloadTicks = weaponDef.baseReloadTicks !== undefined
    ? weaponDef.baseReloadTicks
    : Math.round(barrelBase.baseReloadTicks * reloadScale);

  const combinedRefillSpeed = Math.max(
    0.05,
    (readyRackConfig.refillSpeedMultiplier ?? 1.0)
      * (chassisConfig.readyRackRefillSpeed ?? 1.0)
      * (weaponDef.refillSpeed ?? 1.0)
  );

  let baseReloadSec;
  if (isReadyRack && weaponDef.refillSec !== undefined) {
    baseReloadSec = weaponDef.refillSec;
  } else if (isReadyRack && readyRackConfig.baseRefillSec !== undefined) {
    baseReloadSec = readyRackConfig.baseRefillSec * reloadScale;
  } else {
    baseReloadSec = (baseReloadTicks / 60) * rackReloadFactor;
  }
  if (isReadyRack) {
    baseReloadSec /= combinedRefillSpeed;
  }

  const minReloadSec = (isReadyRack && weaponDef.minRefillSec !== undefined)
    ? weaponDef.minRefillSec
    : ((isReadyRack && readyRackConfig.minRefillSec !== undefined)
      ? readyRackConfig.minRefillSec
      : (reloadConfig.minReloadIntervalSec || 0.75));
  const reloadSpeedScale = 1.0 + (reloadPoints * (reloadConfig.reloadSpeedScalePerPoint || 0.06));
  turret.reloadIntervalSec = Math.max(minReloadSec, (baseReloadSec / reloadSpeedScale) * loaderCrewMultiplier);

  // Thermal, energy, and charge weapon rates
  turret.coolRate = (weaponDef.coolRate || 22)
    * (1.0 + (reloadPoints * (reloadConfig.thermalCoolRateStatScaling || 0.12)))
    / loaderCrewMultiplier;
  turret.heatPerShot = (weaponDef.heatPerShot || 6)
    / (1.0 + (reloadPoints * (reloadConfig.thermalHeatReductionStatScaling || 0.05)));
  turret.rechargeRate = (weaponDef.rechargeRate || 20)
    * (1.0 + (reloadPoints * (reloadConfig.energyRechargeStatScaling || 0.10)))
    / loaderCrewMultiplier;

  const baseRechargeDelay = turret.baseRechargeDelaySec ?? weaponDef.rechargeDelaySec ?? 0;
  if (baseRechargeDelay > 0) {
    const minRechargeDelay = turret.minRechargeDelaySec ?? weaponDef.minRechargeDelaySec ?? (baseRechargeDelay * 0.55);
    const delayScale = 1.0 + (reloadPoints * (reloadConfig.energyRechargeStatScaling || 0.10) * 0.5);
    turret.rechargeDelaySec = Math.max(minRechargeDelay, (baseRechargeDelay / delayScale) * loaderCrewMultiplier);
  } else {
    turret.rechargeDelaySec = 0;
  }

  if (turret.chargeWeapon) {
    const baseChargeSec = turret.baseChargeDurationSec ?? weaponDef.chargeDurationSec ?? 1.7;
    const minChargeSec = weaponDef.minChargeDurationSec ?? Math.max(0.7, baseChargeSec * 0.5);
    const chargeSpeedScale = 1.0 + (reloadPoints * (reloadConfig.energyRechargeStatScaling || 0.10) * 0.7);
    turret.chargeDurationSec = Math.max(minChargeSec, (baseChargeSec / chargeSpeedScale) * loaderCrewMultiplier);
  }

  // Sub-weapon stat blocks for missiles and armed traps
  const sharedBaseDamage = (barrelBase.damage + (damagePoints * statIncrements.shellDmgMult)) * gunnerCrewMultiplier;
  const sharedBasePenetration = (barrelBase.penetration + (penetrationPoints * statIncrements.shellPenMult)) * gunnerCrewMultiplier;
  const sharedBaseSpeed = barrelBase.bulletSpeed * (1.0 + (speedPoints * statIncrements.shellSpeedMult)) * gunnerCrewMultiplier;

  if (turret.missileProfile) {
    turret.missileStats = {
      baseDamage: sharedBaseDamage,
      basePenetration: sharedBasePenetration,
      baseSpeed: sharedBaseSpeed,
      reloadFireRateMult,
      loaderCrewMult: loaderCrewMultiplier,
      maxSpeed: sharedBaseSpeed * (turret.missileProfile.maxSpeedMultiplier || 1.0)
    };
  }

  if (turret.trapAutoTurret) {
    turret.trapAutoTurretStats = {
      baseDamage: sharedBaseDamage,
      basePenetration: sharedBasePenetration,
      baseSpeed: sharedBaseSpeed,
      reloadFireRateMult,
      loaderCrewMult: loaderCrewMultiplier
    };
  }
}

/**
 * Syncs stats and team colors onto any drones or factory minions currently active in the world.
 */
function updateLiveDrones(unit, weaponSys) {
  if (!weaponSys.drones || weaponSys.drones.length === 0) return;

  const useNecroStats = Boolean(weaponSys.infectSquares && weaponSys.necromancerStats);
  const useTurretStats = Boolean(weaponSys.isFactoryClass || weaponSys.isSatelliteClass || weaponSys.turrets.length > 0);
  if (!useNecroStats && !useTurretStats) return;

  const necroStats = weaponSys.necromancerStats;
  const fallbackDroneTurret = weaponSys.turrets.find(t => t.type === WEAPON_TYPE.DRONE_SPAWNER) || weaponSys.turrets[0];
  const droneHardSpeedCap = CONFIG.WEAPONS?.playerDroneHardCap ?? 520;

  for (let i = 0; i < weaponSys.drones.length; i++) {
    const drone = weaponSys.drones[i];
    const isNecroDrone = useNecroStats && !drone.isSatellite && (drone.isNecromancerDrone || !weaponSys._hasNonSatDroneSpawners);

    if (isNecroDrone) {
      drone.speed = Math.min(droneHardSpeedCap, necroStats.speed * (drone.speedMultiplier ?? 1.0));
      drone.damage = necroStats.damage;
      if (necroStats.penetration > drone.maxPenetration) {
        drone.penetration += (necroStats.penetration - drone.maxPenetration);
        drone.maxPenetration = necroStats.penetration;
      }
      if (weaponSys.minionBulletStats) {
        drone.minionBulletStats = weaponSys.minionBulletStats;
      }
    } else if (useTurretStats) {
      const sourceTurret = (drone.turretIndex !== null && drone.turretIndex !== undefined && weaponSys.turrets[drone.turretIndex])
        ? weaponSys.turrets[drone.turretIndex]
        : fallbackDroneTurret;

      if (sourceTurret) {
        drone.speed = Math.min(droneHardSpeedCap, sourceTurret.shellSpeed * (drone.speedMultiplier ?? 1.0));
        drone.damage = sourceTurret.damage;
        if (sourceTurret.penetration > drone.maxPenetration) {
          drone.penetration += (sourceTurret.penetration - drone.maxPenetration);
          drone.maxPenetration = sourceTurret.penetration;
        }
      }
      if ((drone.isMinion || !weaponSys.isFactoryClass || (drone.turrets && drone.turrets.length > 0)) && weaponSys.minionBulletStats) {
        drone.minionBulletStats = weaponSys.minionBulletStats;
      }
    }

    drone.color = drone.customColor || unit.fillColor;
    drone.strokeColor = drone.customStrokeColor || unit.strokeColor;
  }
}

/**
 * Shared modifier calculation for both player and allied AI tanks.
 * Synchronizes tank radius, maxHp, movement acceleration, turret ballistics,
 * ready-rack timing, thermal/energy profiles, and active drone/minion scaling.
 */
export function syncUnitChassisAndStats({
  unit,
  weaponSys,
  chassisKey,
  level = 1,
  stats = {},
  crewLevels = {},
  godMode = false
}) {
  const chassisConfig = CONFIG.CHASSIS[chassisKey] || CONFIG.CHASSIS.basic;
  const safeCrewLevels = crewLevels || {};

  updateUnitSizeAndHealth(unit, chassisConfig, level, stats, safeCrewLevels, godMode);
  if (!weaponSys) return chassisConfig;

  const statIncrements = CONFIG.PLAYER.statIncrements;
  const reloadConfig = CONFIG.WEAPONS.reloadScaling;
  const barrelBase = CONFIG.WEAPONS.basicBarrelBase || FALLBACK_BARREL_BASE;

  const reloadPoints = stats.reloadSpeed || 0;
  const damagePoints = stats.shellDamage || 0;
  const penetrationPoints = stats.shellPenetration || 0;
  const speedPoints = stats.shellSpeed || 0;

  const loaderCrewLevel = safeCrewLevels.loader || 0;
  const loaderCrewMultiplier = Math.max(0.2, 1.0 - (loaderCrewLevel * CONFIG.CREW.loaderBonus));
  const gunnerCrewLevel = safeCrewLevels.gunner || 0;
  const gunnerCrewMultiplier = 1.0 + (gunnerCrewLevel * CONFIG.CREW.gunnerBonus);

  const modifiers = {
    barrelBase,
    reloadConfig,
    statIncrements,
    reloadPoints,
    damagePoints,
    penetrationPoints,
    speedPoints,
    loaderCrewMultiplier,
    gunnerCrewLevel,
    gunnerCrewMultiplier
  };

  // Update every turret on the chassis
  const chassisTurrets = chassisConfig.turrets || [];
  for (let i = 0; i < weaponSys.turrets.length; i++) {
    updateSingleTurretStats(weaponSys.turrets[i], chassisTurrets[i] || {}, chassisConfig, {
      ...modifiers,
      chassisKey,
      turretIndex: i
    });
  }

  // Dash / ability cooldowns
  const hasPureAbilityWeapon = weaponSys.turrets.length === 0
    && (weaponSys.type === WEAPON_TYPE.COOLDOWN || weaponSys.type === WEAPON_TYPE.ENERGY);
  if (weaponSys.hasDashAbility || hasPureAbilityWeapon) {
    const chassisWeapon = chassisConfig.weapon || {};
    const explicitCooldownSec = chassisConfig.dashCooldownSec ?? chassisWeapon.cooldownSec;
    const cooldownTicks = chassisWeapon.cooldownTicks || chassisWeapon.baseReloadTicks || 100;
    const baseCooldownSec = explicitCooldownSec !== undefined ? explicitCooldownSec : (cooldownTicks / 60);
    weaponSys.cooldownDurationSec = Math.max(0.4, baseCooldownSec * loaderCrewMultiplier);
    if (weaponSys.turrets.length === 0) {
      weaponSys.fireIntervalSec = weaponSys.cooldownDurationSec;
    }
  }
  weaponSys.universalDashCooldownDurationSec = Math.max(
    1.2,
    (CONFIG.WEAPONS.universalDashCooldownSec || 5.5) * loaderCrewMultiplier
  );

  // Max drone count scaling
  if (Array.isArray(chassisConfig.maxDronesByReloadPoint) && chassisConfig.maxDronesByReloadPoint.length > 0) {
    const droneCapTable = chassisConfig.maxDronesByReloadPoint;
    const reloadIndex = Math.max(0, Math.floor(reloadPoints));
    if (reloadIndex < droneCapTable.length) {
      weaponSys.maxDrones = droneCapTable[reloadIndex];
    } else {
      const extraPerPoint = chassisConfig.dronesPerReloadPoint || 1;
      weaponSys.maxDrones = droneCapTable[droneCapTable.length - 1] + (reloadIndex - (droneCapTable.length - 1)) * extraPerPoint;
    }
  } else if (chassisConfig.baseMaxDrones !== undefined) {
    const extraPerPoint = chassisConfig.dronesPerReloadPoint || 0;
    weaponSys.maxDrones = chassisConfig.baseMaxDrones + (reloadPoints * extraPerPoint);
  }

  // Necromancer infected-shape drone stats
  if (weaponSys.infectSquares) {
    const droneProfile = chassisConfig.droneProfile || { damage: 1.68, penetration: 1.45, bulletSpeed: 0.76, radius: 15 };
    const droneSpeedCrewMult = Math.min(1.35, 1.0 + (gunnerCrewLevel * 0.015));
    const droneSpeedMult = CONFIG.WEAPONS?.playerDroneSpeedMultiplier ?? 1.2;
    const droneMaxSpeed = CONFIG.WEAPONS?.playerDroneMaxSpeed ?? 500;

    weaponSys.necromancerStats = {
      damage: (barrelBase.damage + (damagePoints * statIncrements.shellDmgMult)) * (droneProfile.damage ?? 1.68) * gunnerCrewMultiplier,
      penetration: (barrelBase.penetration + (penetrationPoints * statIncrements.shellPenMult)) * (droneProfile.penetration ?? 1.45) * gunnerCrewMultiplier,
      speed: Math.min(
        droneMaxSpeed,
        barrelBase.bulletSpeed * (1.0 + (speedPoints * statIncrements.shellSpeedMult)) * (droneProfile.bulletSpeed ?? 0.76) * droneSpeedCrewMult * droneSpeedMult
      ),
      radius: droneProfile.radius ?? 15
    };
  }

  // Factory minion / armed-drone bullet stats
  const minionProfile = chassisConfig.minionBulletProfile || chassisConfig.droneBulletProfile || null;
  if (weaponSys.isFactoryClass || (weaponSys.isDroneClass && minionProfile)) {
    const effectiveProfile = minionProfile || {
      damage: 0.40,
      penetration: 0.40,
      bulletSpeed: 0.80,
      fireRateTicks: 80,
      radius: 5.0,
      lifetime: 1.35
    };
    const baseFireRateTicks = effectiveProfile.fireRateTicks || barrelBase.fireRateTicks || 80;
    const reloadFireRateMult = 1.0 + (reloadPoints * (reloadConfig.fireRateScalePerPoint || 0.08));
    const minionFireIntervalSec = Math.max(
      reloadConfig.minFireIntervalSec ?? 0.10,
      ((baseFireRateTicks / 60) / reloadFireRateMult) * loaderCrewMultiplier
    );
    const tankSizeScale = (unit && unit.radius) ? (unit.radius / CONFIG.PLAYER.radius) : 1.0;
    const minionSizeRatio = tankSizeScale / (chassisConfig.radiusMultiplier || 1.25);

    weaponSys.minionBulletStats = {
      damage: (barrelBase.damage + (damagePoints * statIncrements.shellDmgMult)) * (effectiveProfile.damage ?? 0.40) * gunnerCrewMultiplier,
      penetration: (barrelBase.penetration + (penetrationPoints * statIncrements.shellPenMult)) * (effectiveProfile.penetration ?? 0.40) * gunnerCrewMultiplier,
      speed: barrelBase.bulletSpeed * (1.0 + (speedPoints * statIncrements.shellSpeedMult)) * (effectiveProfile.bulletSpeed ?? 0.80) * gunnerCrewMultiplier,
      fireIntervalSec: minionFireIntervalSec,
      radius: (effectiveProfile.radius ?? 5.0) * minionSizeRatio,
      lifetime: effectiveProfile.lifetime ?? 1.35,
      bulletOptions: extractBulletOptions(effectiveProfile)
    };
  }

  updateLiveDrones(unit, weaponSys);
  return chassisConfig;
}
