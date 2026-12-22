import { CONFIG } from '../core/config.js';
import { WEAPON_TYPE, extractBulletOptions } from './weapons.js';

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
  const inc = CONFIG.PLAYER.statIncrements;
  const crew = crewLevels || {};

  const growthCfg = CONFIG.PLAYER.growthScaling;
  const growthLevel = Math.min(growthCfg.maxGrowthLevel, Math.max(1, level));
  const baseDiameter = growthCfg.baseDiameter || 50;
  const growthExponent = growthCfg.growthExponent || 1.01;
  const tankDiameter = baseDiameter * Math.pow(growthExponent, growthLevel - 1);
  unit.radius = (tankDiameter / 2) * (chassisConfig.radiusMultiplier || 1.0);

  const previousMaxHp = unit.maxHp;
  const maxHpStat = stats.maxHp || 0;
  const hpFromLevel = (level - 1) * CONFIG.PLAYER.hpPerLevel;
  const hpFromStat = maxHpStat * CONFIG.PLAYER.hpPerStatPoint;
  const calculatedMaxHp = Math.round((CONFIG.PLAYER.baseMaxHp + hpFromLevel + hpFromStat) * (chassisConfig.maxHpMultiplier || 1.0));

  if (godMode) {
    unit.maxHp = Infinity;
    unit.hp = Infinity;
  } else {
    if (previousMaxHp && Number.isFinite(previousMaxHp) && previousMaxHp > 0 && calculatedMaxHp > 0) {
      if (unit.hp >= previousMaxHp - 0.01) {
        unit.hp = calculatedMaxHp;
      } else if (!unit.isDowned) {
        const healthRatio = Math.max(0, unit.hp / previousMaxHp);
        unit.hp = Math.min(calculatedMaxHp, healthRatio * calculatedMaxHp);
      }
    } else {
      unit.hp = calculatedMaxHp;
    }
    unit.maxHp = calculatedMaxHp;
  }

  const driverMult = 1.0 + ((crew.driver || 0) * CONFIG.CREW.driverBonus) + ((stats.moveSpeed || 0) * inc.moveSpeedMult);
  unit.accel = CONFIG.PLAYER.acceleration * driverMult * (chassisConfig.speedMultiplier || 1.0);
  unit.dragMult = chassisConfig.dragMultiplier || 1.0;
  unit.regenMult = chassisConfig.regenMultiplier || 1.0;

  if (!weaponSys) return chassisConfig;

  const reloadStat = stats.reloadSpeed || 0;
  const loaderCrewLvl = crew.loader || 0;
  const loaderCrewMult = Math.max(0.2, 1.0 - (loaderCrewLvl * CONFIG.CREW.loaderBonus));

  const gunnerCrewLvl = crew.gunner || 0;
  const gunnerCrewMult = 1.0 + (gunnerCrewLvl * CONFIG.CREW.gunnerBonus);

  const dmgStat = stats.shellDamage || 0;
  const penStat = stats.shellPenetration || 0;
  const speedStat = stats.shellSpeed || 0;

  const rCfg = CONFIG.WEAPONS.reloadScaling;
  const baseCfg = CONFIG.WEAPONS.basicBarrelBase || {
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

  const chassisTurrets = chassisConfig.turrets || [];
  const turretCount = weaponSys.turrets.length;
  for (let index = 0; index < turretCount; index++) {
    const turret = weaponSys.turrets[index];
    const turretConfig = chassisTurrets[index] || {};
    const baseW = turretConfig.weapon || chassisConfig.weapon || {};

    const mDamage = (turretConfig.damage !== undefined) ? turretConfig.damage : 1.0;
    const mPen = (turretConfig.penetration !== undefined) ? turretConfig.penetration : 1.0;
    const mSpeed = (turretConfig.bulletSpeed !== undefined) ? turretConfig.bulletSpeed : 1.0;
    const mSize = (turretConfig.bulletSize !== undefined) ? turretConfig.bulletSize : 1.0;
    const mReload = (turretConfig.reload !== undefined) ? turretConfig.reload : 1.0;
    const mSpread = (turretConfig.spread !== undefined) ? turretConfig.spread : 1.0;
    const mRecoil = (turretConfig.recoil !== undefined) ? turretConfig.recoil : 1.0;
    const mLaunch = (turretConfig.launchSpeed !== undefined) ? turretConfig.launchSpeed : 1.0;

    turret.damageMult = mDamage;
    turret.penetrationMult = mPen;
    turret.bulletSpeedMult = mSpeed;
    turret.bulletSizeMult = mSize;
    turret.reloadMult = mReload;
    turret.spreadMult = mSpread;
    turret.recoilMult = mRecoil;
    turret.launchSpeedMult = mLaunch;
    turret.bulletsPerShot = baseW.bulletsPerShot ?? turretConfig.bulletsPerShot ?? 1;
    const baseLifetime = baseW.lifetime ?? turretConfig.lifetime ?? baseCfg.lifetime ?? 3.0;
    const lifePenScale = baseW.droneLifetimePenScale ?? turretConfig.droneLifetimePenScale ?? 0;
    const boomerLifeDecay = turret.isBoomerang ? (turret.boomerangSpeedLifeDecay ?? baseW.boomerangSpeedLifeDecay ?? 0) : 0;
    const speedRatio = Math.max(0, Math.min(1, speedStat / 7));
    if (lifePenScale > 0) {
      turret.lifetime = baseLifetime * (1 + penStat * lifePenScale);
    } else if (boomerLifeDecay > 0) {
      turret.lifetime = baseLifetime * Math.max(0.35, 1 - boomerLifeDecay * speedRatio);
    } else {
      turret.lifetime = baseLifetime;
    }
    if (turret.isBoomerang) {
      const baseMaxRange = turret.boomerangMaxRange ?? baseW.boomerangMaxRange ?? 820;
      turret.boomerangMaxReach = baseMaxRange * (0.58 + 0.42 * speedRatio);
    }

    const baseFireRateTicks = (baseW.fireRateTicks !== undefined) ? baseW.fireRateTicks : Math.round(baseCfg.fireRateTicks * mReload);
    const reloadFireRateMult = 1.0 + (reloadStat * (rCfg.fireRateScalePerPoint || 0.08));
    const baseFireSec = baseFireRateTicks / 60;
    turret.fireIntervalSec = Math.max(rCfg.minFireIntervalSec || 0.20, (baseFireSec / reloadFireRateMult) * loaderCrewMult);

    if (!turret.shootsBullet) continue;

    const baseDmgVal = (baseCfg.damage + (dmgStat * inc.shellDmgMult)) * mDamage;
    turret.damage = baseDmgVal * gunnerCrewMult;

    const basePenVal = (baseCfg.penetration + (penStat * inc.shellPenMult)) * mPen;
    turret.penetration = basePenVal * gunnerCrewMult;

    const isDroneTurret = turret.type === WEAPON_TYPE.DRONE_SPAWNER;
    const speedCrewMult = isDroneTurret
      ? Math.min(1.35, 1.0 + (gunnerCrewLvl * 0.015))
      : gunnerCrewMult;
    const playerDroneSpdMult = (CONFIG.WEAPONS && CONFIG.WEAPONS.playerDroneSpeedMultiplier !== undefined)
      ? CONFIG.WEAPONS.playerDroneSpeedMultiplier
      : 1.2;
    const playerDroneMaxSpd = (CONFIG.WEAPONS && CONFIG.WEAPONS.playerDroneMaxSpeed !== undefined)
      ? CONFIG.WEAPONS.playerDroneMaxSpeed
      : 500;
    const baseSpeedVal = baseCfg.bulletSpeed * (1.0 + (speedStat * inc.shellSpeedMult)) * mSpeed * mLaunch;
    turret.shellSpeed = isDroneTurret
      ? Math.min(playerDroneMaxSpd, baseSpeedVal * speedCrewMult * playerDroneSpdMult)
      : (baseSpeedVal * speedCrewMult);

    const cannonBaseWidth = (turretConfig.width !== undefined) ? turretConfig.width : (turret.width !== undefined ? turret.width : 20);
    const customRadius = baseW.bulletRadius ?? turretConfig.bulletRadius ?? turretConfig.bullet?.radius ?? turretConfig.bulletOptions?.radius;
    const baseBulletRadius = (customRadius !== undefined) ? customRadius : ((cannonBaseWidth / 20) * (baseCfg.bulletSize || 9));
    const globalBulletSizeMult = (CONFIG.WEAPONS && CONFIG.WEAPONS.bulletSizeMultiplier !== undefined) ? CONFIG.WEAPONS.bulletSizeMultiplier : 1.0;
    const chassisBulletSizeMult = (chassisConfig.bulletSizeMultiplier !== undefined) ? chassisConfig.bulletSizeMultiplier : 1.0;
    turret.shellRadius = (baseW.shellRadius !== undefined && baseW.bulletRadius === undefined && turretConfig.bulletRadius === undefined)
      ? Math.round(baseW.shellRadius * chassisBulletSizeMult * globalBulletSizeMult * 10) / 10
      : Math.round(baseBulletRadius * mSize * chassisBulletSizeMult * globalBulletSizeMult * 10) / 10;

    turret.recoil = (baseCfg.recoil || 45) * mRecoil;
    turret.spread = (baseCfg.spread || 0.04) * mSpread;

    const rackFactor = (turret.type === WEAPON_TYPE.READY_RACK) ? (rCfg.rackReloadFactor || 1.50) : 1.0;
    const baseReloadTicks = (baseW.baseReloadTicks !== undefined) ? baseW.baseReloadTicks : Math.round(baseCfg.baseReloadTicks * mReload);
    const rrCfg = (CONFIG.PLAYER && CONFIG.PLAYER.readyRack) || {};
    const globalRefillMult = (rrCfg.refillSpeedMultiplier !== undefined) ? rrCfg.refillSpeedMultiplier : 1.0;
    const chassisRefillMult = (chassisConfig.readyRackRefillSpeed !== undefined) ? chassisConfig.readyRackRefillSpeed : 1.0;
    const turretRefillSpeed = (baseW.refillSpeed !== undefined) ? baseW.refillSpeed : 1.0;
    const combinedRefillSpeed = Math.max(0.05, globalRefillMult * chassisRefillMult * turretRefillSpeed);

    let baseReloadSec;
    if (turret.type === WEAPON_TYPE.READY_RACK && baseW.refillSec !== undefined) {
      baseReloadSec = baseW.refillSec;
    } else if (turret.type === WEAPON_TYPE.READY_RACK && rrCfg.baseRefillSec !== undefined) {
      baseReloadSec = rrCfg.baseRefillSec * mReload;
    } else {
      baseReloadSec = (baseReloadTicks / 60) * rackFactor;
    }
    if (turret.type === WEAPON_TYPE.READY_RACK) {
      baseReloadSec /= combinedRefillSpeed;
    }

    const minReloadSec = (turret.type === WEAPON_TYPE.READY_RACK && baseW.minRefillSec !== undefined)
      ? baseW.minRefillSec
      : ((turret.type === WEAPON_TYPE.READY_RACK && rrCfg.minRefillSec !== undefined)
          ? rrCfg.minRefillSec
          : (rCfg.minReloadIntervalSec || 0.75));
    const reloadSpeedMult = 1.0 + (reloadStat * (rCfg.reloadSpeedScalePerPoint || 0.06));
    turret.reloadIntervalSec = Math.max(minReloadSec, (baseReloadSec / reloadSpeedMult) * loaderCrewMult);

    turret.coolRate = (baseW.coolRate || 22) * (1.0 + (reloadStat * (rCfg.thermalCoolRateStatScaling || 0.12))) / loaderCrewMult;
    turret.heatPerShot = (baseW.heatPerShot || 6) / (1.0 + (reloadStat * (rCfg.thermalHeatReductionStatScaling || 0.05)));
    turret.rechargeRate = (baseW.rechargeRate || 20) * (1.0 + (reloadStat * (rCfg.energyRechargeStatScaling || 0.10))) / loaderCrewMult;
    const baseDelaySec = turret.baseRechargeDelaySec ?? baseW.rechargeDelaySec ?? 0;
    if (baseDelaySec > 0) {
      const minDelaySec = turret.minRechargeDelaySec ?? baseW.minRechargeDelaySec ?? (baseDelaySec * 0.55);
      const delaySpeedScale = 1.0 + (reloadStat * (rCfg.energyRechargeStatScaling || 0.10) * 0.5);
      turret.rechargeDelaySec = Math.max(minDelaySec, (baseDelaySec / delaySpeedScale) * loaderCrewMult);
    } else {
      turret.rechargeDelaySec = 0;
    }
    if (turret.chargeWeapon) {
      const baseChargeDur = turret.baseChargeDurationSec ?? baseW.chargeDurationSec ?? 1.7;
      const minChargeDur = baseW.minChargeDurationSec ?? Math.max(0.7, baseChargeDur * 0.5);
      const chargeSpeedScale = 1.0 + (reloadStat * (rCfg.energyRechargeStatScaling || 0.10) * 0.7);
      turret.chargeDurationSec = Math.max(minChargeDur, (baseChargeDur / chargeSpeedScale) * loaderCrewMult);
    }

    if (turret.missileProfile) {
      const mDmgBase = (baseCfg.damage + (dmgStat * inc.shellDmgMult)) * gunnerCrewMult;
      const mPenBase = (baseCfg.penetration + (penStat * inc.shellPenMult)) * gunnerCrewMult;
      const mSpdBase = baseCfg.bulletSpeed * (1.0 + (speedStat * inc.shellSpeedMult)) * gunnerCrewMult;
      turret.missileStats = {
        baseDamage: mDmgBase,
        basePenetration: mPenBase,
        baseSpeed: mSpdBase,
        reloadFireRateMult,
        loaderCrewMult,
        maxSpeed: mSpdBase * (turret.missileProfile.maxSpeedMultiplier || 1.0)
      };
    }

    if (turret.trapAutoTurret) {
      const tDmgBase = (baseCfg.damage + (dmgStat * inc.shellDmgMult)) * gunnerCrewMult;
      const tPenBase = (baseCfg.penetration + (penStat * inc.shellPenMult)) * gunnerCrewMult;
      const tSpdBase = baseCfg.bulletSpeed * (1.0 + (speedStat * inc.shellSpeedMult)) * gunnerCrewMult;
      turret.trapAutoTurretStats = {
        baseDamage: tDmgBase,
        basePenetration: tPenBase,
        baseSpeed: tSpdBase,
        reloadFireRateMult,
        loaderCrewMult
      };
    }
  }

  if (weaponSys.hasDashAbility || (weaponSys.turrets.length === 0 && (weaponSys.type === WEAPON_TYPE.COOLDOWN || weaponSys.type === WEAPON_TYPE.ENERGY))) {
    const baseW = chassisConfig.weapon || {};
    const dashSec = chassisConfig.dashCooldownSec ?? baseW.cooldownSec;
    const cooldownTicks = baseW.cooldownTicks || baseW.baseReloadTicks || 100;
    const baseCooldownSec = (dashSec !== undefined) ? dashSec : (cooldownTicks / 60);
    weaponSys.cooldownDurationSec = Math.max(0.4, baseCooldownSec * loaderCrewMult);
    if (weaponSys.turrets.length === 0) {
      weaponSys.fireIntervalSec = weaponSys.cooldownDurationSec;
    }
  }
  weaponSys.universalDashCooldownDurationSec = Math.max(1.2, (CONFIG.WEAPONS.universalDashCooldownSec || 5.5) * loaderCrewMult);

  if (Array.isArray(chassisConfig.maxDronesByReloadPoint) && chassisConfig.maxDronesByReloadPoint.length > 0) {
    const tbl = chassisConfig.maxDronesByReloadPoint;
    const idx = Math.max(0, Math.floor(reloadStat));
    if (idx < tbl.length) {
      weaponSys.maxDrones = tbl[idx];
    } else {
      const perReload = chassisConfig.dronesPerReloadPoint || 1;
      weaponSys.maxDrones = tbl[tbl.length - 1] + (idx - (tbl.length - 1)) * perReload;
    }
  } else if (chassisConfig.baseMaxDrones !== undefined) {
    const perReload = chassisConfig.dronesPerReloadPoint || 0;
    weaponSys.maxDrones = chassisConfig.baseMaxDrones + (reloadStat * perReload);
  }

  if (weaponSys.infectSquares) {
    const profile = chassisConfig.droneProfile || { damage: 1.68, penetration: 1.45, bulletSpeed: 0.76, radius: 15 };
    const nDmg = (baseCfg.damage + (dmgStat * inc.shellDmgMult)) * (profile.damage ?? 1.68) * gunnerCrewMult;
    const nPen = (baseCfg.penetration + (penStat * inc.shellPenMult)) * (profile.penetration ?? 1.45) * gunnerCrewMult;
    const droneSpeedCrewMult = Math.min(1.35, 1.0 + (gunnerCrewLvl * 0.015));
    const playerDroneSpdMult = (CONFIG.WEAPONS && CONFIG.WEAPONS.playerDroneSpeedMultiplier !== undefined)
      ? CONFIG.WEAPONS.playerDroneSpeedMultiplier
      : 1.2;
    const playerDroneMaxSpd = (CONFIG.WEAPONS && CONFIG.WEAPONS.playerDroneMaxSpeed !== undefined)
      ? CONFIG.WEAPONS.playerDroneMaxSpeed
      : 500;
    const nSpd = Math.min(playerDroneMaxSpd, baseCfg.bulletSpeed * (1.0 + (speedStat * inc.shellSpeedMult)) * (profile.bulletSpeed ?? 0.76) * droneSpeedCrewMult * playerDroneSpdMult);
    weaponSys.necromancerStats = {
      damage: nDmg,
      penetration: nPen,
      speed: nSpd,
      radius: profile.radius ?? 15
    };
  }

  const mProfile = chassisConfig.minionBulletProfile || chassisConfig.droneBulletProfile || null;
  if (weaponSys.isFactoryClass || (weaponSys.isDroneClass && mProfile)) {
    const effProfile = mProfile || {
      damage: 0.40,
      penetration: 0.40,
      bulletSpeed: 0.80,
      fireRateTicks: 80,
      radius: 5.0,
      lifetime: 1.35
    };
    const mDmg = (baseCfg.damage + (dmgStat * inc.shellDmgMult)) * (effProfile.damage ?? 0.40) * gunnerCrewMult;
    const mPen = (baseCfg.penetration + (penStat * inc.shellPenMult)) * (effProfile.penetration ?? 0.40) * gunnerCrewMult;
    const mSpd = baseCfg.bulletSpeed * (1.0 + (speedStat * inc.shellSpeedMult)) * (effProfile.bulletSpeed ?? 0.80) * gunnerCrewMult;
    const baseFireRateTicks = effProfile.fireRateTicks || baseCfg.fireRateTicks || 80;
    const reloadFireRateMult = 1.0 + (reloadStat * (rCfg.fireRateScalePerPoint || 0.08));
    const baseFireSec = baseFireRateTicks / 60;
    const mFireIntervalSec = Math.max(rCfg.minFireIntervalSec || 0.20, (baseFireSec / reloadFireRateMult) * loaderCrewMult);
    const sizeScale = (unit && unit.radius) ? (unit.radius / CONFIG.PLAYER.radius) : 1.0;
    const minionSizeRatio = sizeScale / (chassisConfig.radiusMultiplier || 1.25);
    weaponSys.minionBulletStats = {
      damage: mDmg,
      penetration: mPen,
      speed: mSpd,
      fireIntervalSec: mFireIntervalSec,
      radius: (effProfile.radius ?? 5.0) * minionSizeRatio,
      lifetime: effProfile.lifetime ?? 1.35,
      bulletOptions: extractBulletOptions(effProfile)
    };
  }

  if (weaponSys.drones && weaponSys.drones.length > 0) {
    const useNecroStats = Boolean(weaponSys.infectSquares && weaponSys.necromancerStats);
    const useTurretStats = Boolean(weaponSys.isFactoryClass || weaponSys.isSatelliteClass || weaponSys.turrets.length > 0);
    if (useNecroStats || useTurretStats) {
      const nStats = weaponSys.necromancerStats;
      const fallbackTurret = weaponSys.turrets.find(t => t.type === WEAPON_TYPE.DRONE_SPAWNER) || weaponSys.turrets[0];
      const playerDroneHardCap = (CONFIG.WEAPONS && CONFIG.WEAPONS.playerDroneHardCap !== undefined)
        ? CONFIG.WEAPONS.playerDroneHardCap
        : 520;
      for (let i = 0; i < weaponSys.drones.length; i++) {
        const d = weaponSys.drones[i];
        if (useNecroStats && !d.isSatellite && (d.isNecromancerDrone || !weaponSys._hasNonSatDroneSpawners)) {
          d.speed = Math.min(playerDroneHardCap, nStats.speed * (d.speedMultiplier ?? 1.0));
          d.damage = nStats.damage;
          if (nStats.penetration > d.maxPenetration) {
            d.penetration += (nStats.penetration - d.maxPenetration);
            d.maxPenetration = nStats.penetration;
          }
          if (weaponSys.minionBulletStats) {
            d.minionBulletStats = weaponSys.minionBulletStats;
          }
        } else if (useTurretStats) {
          const droneTurret = (d.turretIndex !== null && d.turretIndex !== undefined && weaponSys.turrets[d.turretIndex])
            ? weaponSys.turrets[d.turretIndex]
            : fallbackTurret;
          if (droneTurret) {
            d.speed = Math.min(playerDroneHardCap, droneTurret.shellSpeed * (d.speedMultiplier ?? 1.0));
            d.damage = droneTurret.damage;
            if (droneTurret.penetration > d.maxPenetration) {
              d.penetration += (droneTurret.penetration - d.maxPenetration);
              d.maxPenetration = droneTurret.penetration;
            }
          }
          if ((d.isMinion || !weaponSys.isFactoryClass || (d.turrets && d.turrets.length > 0)) && weaponSys.minionBulletStats) {
            d.minionBulletStats = weaponSys.minionBulletStats;
          }
        }
        d.color = d.customColor || unit.fillColor;
        d.strokeColor = d.customStrokeColor || unit.strokeColor;
      }
    }
  }

  return chassisConfig;
}
