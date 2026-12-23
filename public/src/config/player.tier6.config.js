/**
 * FALO SURVIVAL - PLAYER CHASSIS (TIER 6 · TITAN · LEVEL 75)
 */

import { createBarrelTurret } from './weapons.config.js';

export const TIER6_CHASSIS_CONFIG = {
  tesla: {
    name: 'Tesla Surge',
    desc: 'High-energy arc capacitor chassis with pentagonal frame; hold fire to charge slow-building bolts that chain-bounce across nearby shapes and enemies until spent.',
    reqLevel: 75,
    tier: 5,
    upgradesFrom: ['basic'],
    shopCost: 75000,
    cameraZoom: 0.65,
    sides: 5,
    radiusMultiplier: 1.1,
    turrets: [
      createBarrelTurret(
        {
          width: 14,
          length: 52,
          frontWidth: 14,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 1.5,
          penetration: 2.5,
          bulletSpeed: 2,
          bulletSize: 0.7,
          reload: 0.25,
          spread: 0,
          recoil: 0.5,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'ENERGY',
          maxEnergy: 100,
          costPerShot: 50,
          rechargeRate: 7.5,
          rechargeDelaySec: 1.6,
          minRechargeDelaySec: 1.0,
          fireRateTicks: 14,
          chargeWeapon: true,
          chargeDurationSec: 2.35,
          minChargeDurationSec: 1.25,
          minChargeCostRatio: 0.10,
          chargeScale: {
            minDamageMult: 0.35,
            maxDamageMult: 2.4,
            minPenMult: 0.35,
            maxPenMult: 2.2,
            minSpeedMult: 0.45,
            maxSpeedMult: 1.55,
            minSizeMult: 0.42,
            maxSizeMult: 1.50,
            minRecoilMult: 0.35,
            maxRecoilMult: 1.40
          },
          chainBounce: {
            enabled: true,
            unlimitedBounces: true,
            minRange: 360,
            maxRange: 540,
            speedBoost: 1.16,
            minBounceSpeed: 620,
            maxSpeedMult: 1.9,
            damageRetain: 0.94,
            minDamageRatio: 0.45,
            penDrainMult: 0.22
          }
        }
      )
    ]
  },

  gustav: {
    name: 'Reinhard',
    desc: 'Heavy railway siege artillery evolving from Decimator; drives on twin steel railway bogies (W/S throttle, A/D carriage steering) with its colossal cannon fixed to the hull centerline, HE shrapnel detonation, Shift camera scoping, and four integrated flank auto twin turrets (alt-fire to shoot when overridden).',
    reqLevel: 75,
    tier: 5,
    upgradesFrom: ['decimator'],
    shopCost: 75000,
    cameraZoom: 0.58,
    cameraScope: {
      distanceMultiplier: 1.55,
      maxDistance: 1250
    },
    scopeShiftOnly: true,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    sides: 6,
    bodyAngleOffset: 0,
    customModel: 'gustav',
    radiusMultiplier: 5.0,
    speedMultiplier: 0.5,
    turnSpeed: 0.48,
    damageResistance: 0.5,
    knockbackResistance: 0.88,
    bodyWeight: 18,
    breaksTreesOnContact: true,
    hullHitbox: {
      offsetX: -0.05,
      offsetY: 0,
      halfLength: 2.09,
      halfWidth: 1.02
    },
    realTankPhysics: {
      model: 'gustav',
      fixedTurretToHull: true,
      hullTurnSpeed: 0.48,
      hullTurnAccel: 0.95,
      hullTurnDecel: 2.6,
      reverseSpeedMult: 0.68,
      forwardDrag: 3.0,
      lateralDrag: 15.0,
      brakeDrag: 7.2,
      neutralTurnMult: 1.0,
      mobileTurnSpeedMult: 1.15,
      treadGaugeFactor: 0.84
    },
    turrets: [
      // Rear breech block & ammunition hoist superstructure
      createBarrelTurret(
        {
          width: 26,
          length: 34,
          frontWidth: 24,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false,
          layer: -2
        },
        { reload: 1.65 }
      ),
      // Main 80cm siege cannon outer rifled barrel (drawn beneath jacket/cradle so it telescopes smoothly)
      createBarrelTurret(
        {
          width: 18,
          length: 40,
          frontWidth: 15,
          angleOffset: 0,
          xOffset: 44,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 16,
          barrelRecoilDecay: 36,
          layer: -2
        },
        {
          damage: 20,
          penetration: 2.8,
          bulletSpeed: 1.45,
          bulletSize: 1,
          reload: 7,
          spread: 0.04,
          recoil: 15,
          knockback: 2.8,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.5,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSpeed: 0.9,
          missileProfile: {
            spinSpeed: 0,
            maxSpeedMultiplier: 1.0,
            turrets: [],
            detonation: {
              onRightClick: false,
              onExpire: true,
              onDestroy: true,
              rings: 2,
              perRing: 10,
              ringSpeeds: [0.65, 1.05],
              damage: 0.5,
              penetration: 0.45,
              bulletRadius: 6.5,
              lifetime: 0.75,
              bulletShape: 'polygon',
              bulletSides: 3
            }
          }
        }
      ),
      // Mid-tube heavy barrel jacket (syncs recoil kick with the outer barrel)
      createBarrelTurret(
        {
          width: 24,
          length: 38,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 22,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 20,
          barrelRecoilDecay: 40,
          layer: -1
        },
        { reload: 1.65 }
      ),
      // Stationary trunnion elevation cradle
      createBarrelTurret(
        {
          width: 32,
          length: 30,
          frontWidth: 26,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false,
          layer: -1
        },
        { reload: 1.65 }
      ),
      // Twin flanking hydraulic recoil dampers
      createBarrelTurret(
        {
          width: 7,
          length: 34,
          frontWidth: 7,
          angleOffset: 0,
          xOffset: 6,
          yOffset: -14,
          shootsBullet: false,
          playsRecoil: false,
          layer: -1
        },
        { reload: 1.65 }
      ),
      createBarrelTurret(
        {
          width: 7,
          length: 34,
          frontWidth: 7,
          angleOffset: 0,
          xOffset: 6,
          yOffset: 14,
          shootsBullet: false,
          playsRecoil: false,
          layer: -1
        },
        { reload: 1.65 }
      ),
      // Four integrated flank autonomous twin defense turrets seated on the front and rear side girder decks
      ...[
        { yLocal: 11.0, groupOffset: 0 },   // Front pair: mountX = +0.44r, mountY = ±0.74r (indices 6..9)
        { yLocal: -31.0, groupOffset: 2 }   // Rear pair:  mountX = -1.24r, mountY = ±0.74r (indices 10..13)
      ].flatMap(({ yLocal, groupOffset }) =>
        [-90, 90].flatMap((angleOffset, sideIdx) =>
          [-2.1, 2.1].map((barrelYOffset, barrelIdx) =>
            createBarrelTurret(
              {
                width: 3.3,
                length: 8.5,
                frontWidth: 3.3,
                angleOffset,
                xOffset: 18.5,
                yOffset: sideIdx === 0 ? yLocal : -yLocal,
                barrelYOffset,
                isAutoTurret: true,
                uncontrolled: true,
                fireTrigger: 'secondary',
                hideMount: barrelIdx === 0,
                autoGroup: `gustav_side_${groupOffset + sideIdx}`,
                mountRadius: 4.4,
                layer: 1,
                drawAboveTank: true,
                playsRecoil: true,
                barrelRecoilAmount: 1.9,
                barrelRecoilDecay: 12
              },
              {
                damage: 0.48,
                penetration: 0.62,
                bulletSpeed: 1.18,
                bulletSize: 1.22,
                reload: 0.95,
                spread: 0.65,
                recoil: 0.04,
                knockback: 0.75,
                launchSpeed: 1,
                bulletsPerShot: 1,
                lifetime: 2.1,
                fireDelay: barrelIdx === 0 ? 0 : 0.5,
                bulletShape: 'circle',
                bulletAngleOffset: 0,
                bulletSpinSpeed: 0
              },
              {
                type: 'THERMAL',
                heatPerShot: 0.45,
                coolRate: 18,
                overheatLockoutTime: 2.0,
                autoFov: 220,
                autoRange: 620,
                autoTurnSpeed: 9.5
              }
            )
          )
        )
      )
    ]
  },

  herrscher: {
    name: 'Herrscher',
    desc: 'Heavy sloped breakthrough tank evolving from Eisenwolf; drives with a wide armored hull (W/S throttle, A/D hull steering) beneath a long swept turret carrying an extended single-breech heavy cannon (5.8s base reload), heat-managed right-click coaxial MG, 360-degree cupola auto turret, forward bow hull auto cannon, and Shift/Scope optics.',
    reqLevel: 75,
    tier: 5,
    upgradesFrom: ['tiger'],
    shopCost: 75000,
    cameraZoom: 0.58,
    cameraScope: {
      distanceMultiplier: 1.55,
      maxDistance: 1200
    },
    sides: 4,
    customModel: 'herrscher',
    radiusMultiplier: 1.64,
    speedMultiplier: 0.73,
    turnSpeed: 1.08,
    damageResistance: 0.42,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'herrscher',
      hullTurnSpeed: 1.24,
      hullTurnAccel: 2.8,
      hullTurnDecel: 5.8,
      reverseSpeedMult: 0.58,
      forwardDrag: 3.3,
      lateralDrag: 14.0,
      brakeDrag: 7.8,
      neutralTurnMult: 0.96,
      mobileTurnSpeedMult: 1.16,
      treadGaugeFactor: 0.85
    },
    turrets: [
      // Primary: Extended single-breech heavy main cannon (5.8s base reload; muzzle tip at (24 + 41.6) / 25 = 2.62r)
      createBarrelTurret(
        {
          width: 10.5,
          length: 41.6,
          frontWidth: 8.5,
          angleOffset: 0,
          xOffset: 24,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 11.5,
          barrelRecoilDecay: 24,
          layer: 0
        },
        {
          damage: 12.5,
          penetration: 4.2,
          bulletSpeed: 2.9,
          bulletSize: 0.88,
          reload: 0.5,
          spread: 0.012,
          recoil: 6.2,
          knockback: 2.8,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.2,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 5.8,
          minRefillSec: 2.4,
          refillSpeed: 1.0
        }
      ),
      // Secondary: Coaxial MG with thermal heat system (right-click / mobile alt-fire; muzzle tip at 0.92r, y = 0.18r)
      createBarrelTurret(
        {
          width: 4.5,
          length: 9.7,
          frontWidth: 4.0,
          angleOffset: 0,
          xOffset: 13.2,
          yOffset: 4.4,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.6,
          barrelRecoilDecay: 22,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.55,
          penetration: 0.72,
          bulletSpeed: 1.85,
          bulletSize: 0.64,
          reload: 0.145,
          spread: 0.13,
          recoil: 0.06,
          knockback: 0.28,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.85,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 3.2,
          coolRate: 24,
          overheatLockoutTime: 2.0
        }
      ),
      // Auto Turret: Commander's cupola pintle turret (360-degree traversal on turret roof at (-0.22r, -0.21r))
      createBarrelTurret(
        {
          width: 5.5,
          length: 7.3,
          frontWidth: 5.0,
          angleOffset: 0,
          xOffset: -5.5,
          yOffset: -5.3,
          isAutoTurret: true,
          uncontrolled: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.8,
          barrelRecoilDecay: 22,
          layer: 1,
          drawAboveTank: true
        },
        {
          damage: 0.46,
          penetration: 0.75,
          bulletSpeed: 1.65,
          bulletSize: 0.60,
          reload: 0.36,
          spread: 0.15,
          recoil: 0.03,
          knockback: 0.32,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.2,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 360,
          autoRange: 760,
          autoTurnSpeed: 9.8
        }
      ),
      // Auto Cannon: Bow hull ball-mount auto cannon (anchored to sloped front-right glacis at (1.39r, 0.26r))
      createBarrelTurret(
        {
          width: 6.5,
          length: 6.8,
          frontWidth: 5.5,
          angleOffset: 0,
          xOffset: 34.7,
          yOffset: 6.4,
          isAutoTurret: true,
          uncontrolled: true,
          mountOnHull: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 3.4,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 1.1,
          penetration: 1.3,
          bulletSpeed: 1.9,
          bulletSize: 0.74,
          reload: 0.64,
          spread: 0.075,
          recoil: 0.1,
          knockback: 0.78,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.4,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 84,
          autoRange: 800,
          autoTurnSpeed: 7.8
        }
      )
    ]
  },

  t28: {
    name: 'Ironclad',
    desc: 'Turretless quad-track super-heavy casemate evolving from Grizzly; drives its fixed hull cannon directly with W/S throttle and A/D hull steering, pairing thick frontal armor and a long muzzle-braked main cannon with a heat-managed coaxial MG, 360-degree top cupola pintle auto turret, and Shift/Scope optics.',
    reqLevel: 75,
    tier: 5,
    upgradesFrom: ['pershing'],
    shopCost: 75000,
    cameraZoom: 0.56,
    cameraScope: {
      distanceMultiplier: 1.60,
      maxDistance: 1250
    },
    sides: 4,
    customModel: 't28',
    radiusMultiplier: 1.82,
    speedMultiplier: 0.48,
    turnSpeed: 0.72,
    damageResistance: 0.58,
    knockbackResistance: 0.78,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 't28',
      fixedTurretToHull: true,
      gunTraverseLimitDeg: 20,
      gunTraverseSpeed: 0.46,
      gunPivotXOffset: 23.2,
      hullTurnSpeed: 0.78,
      hullTurnAccel: 1.9,
      hullTurnDecel: 4.8,
      reverseSpeedMult: 0.44,
      forwardDrag: 4.1,
      lateralDrag: 16.0,
      brakeDrag: 9.0,
      neutralTurnMult: 0.88,
      mobileTurnSpeedMult: 1.10,
      treadGaugeFactor: 0.98
    },
    turrets: [
      // Primary: Extended casemate super-heavy cannon (9.0s base reload; muzzle tip at (28.2 + 41.0) / 25 = 2.77r)
      createBarrelTurret(
        {
          width: 11.2,
          length: 41.0,
          frontWidth: 9.0,
          angleOffset: 0,
          xOffset: 28.2,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 12.0,
          barrelRecoilDecay: 24,
          layer: 0
        },
        {
          damage: 15.2,
          penetration: 5.0,
          bulletSpeed: 3.05,
          bulletSize: 0.94,
          reload: 0.5,
          spread: 0.008,
          recoil: 6.8,
          knockback: 3.3,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.35,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 9.0,
          minRefillSec: 4.0,
          refillSpeed: 1.0
        }
      ),
      // Secondary: Hull-front coaxial heavy MG with thermal heat system (right-click / mobile alt-fire)
      createBarrelTurret(
        {
          width: 4.8,
          length: 11.0,
          frontWidth: 4.2,
          angleOffset: 0,
          xOffset: 21.2,
          yOffset: -5.5,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.8,
          barrelRecoilDecay: 22,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.56,
          penetration: 0.74,
          bulletSpeed: 1.88,
          bulletSize: 0.64,
          reload: 0.145,
          spread: 0.125,
          recoil: 0.05,
          knockback: 0.30,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.9,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 3.1,
          coolRate: 24,
          overheatLockoutTime: 2.0
        }
      ),
      // Auto Turret: 360-degree top commander cupola pintle heavy MG (anchored at (-0.21r, +0.22r))
      createBarrelTurret(
        {
          width: 5.5,
          length: 8.3,
          frontWidth: 4.6,
          angleOffset: 0,
          xOffset: -5.2,
          yOffset: 5.5,
          isAutoTurret: true,
          uncontrolled: true,
          mountOnHull: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 3.0,
          barrelRecoilDecay: 22,
          layer: 1,
          drawAboveTank: true
        },
        {
          damage: 0.54,
          penetration: 0.80,
          bulletSpeed: 1.76,
          bulletSize: 0.60,
          reload: 0.33,
          spread: 0.13,
          recoil: 0.03,
          knockback: 0.36,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.25,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 360,
          autoRange: 800,
          autoTurnSpeed: 10.2
        }
      )
    ]
  },

  is2: {
    name: 'Kuznets',
    desc: 'Heavy breakthrough tank evolving from Bronya; pairs sloped cast armor and an elongated rounded turret with a long muzzle-braked single-breech heavy cannon, heat-managed coaxial MG, rear-turret defensive auto MG, 360-degree top cupola pintle auto turret, and Shift/Scope optics.',
    reqLevel: 75,
    tier: 5,
    upgradesFrom: ['kv1'],
    shopCost: 75000,
    cameraZoom: 0.58,
    cameraScope: {
      distanceMultiplier: 1.50,
      maxDistance: 1180
    },
    sides: 4,
    customModel: 'is2',
    radiusMultiplier: 1.62,
    speedMultiplier: 0.74,
    turnSpeed: 1.12,
    damageResistance: 0.44,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'is2',
      hullTurnSpeed: 1.28,
      hullTurnAccel: 2.9,
      hullTurnDecel: 5.9,
      reverseSpeedMult: 0.62,
      forwardDrag: 3.4,
      lateralDrag: 14.0,
      brakeDrag: 7.7,
      neutralTurnMult: 0.96,
      mobileTurnSpeedMult: 1.16,
      treadGaugeFactor: 0.84
    },
    turrets: [
      // Primary: Long heavy breakthrough cannon (6.2s base reload; muzzle tip at (24 + 42.7) / 25 = 2.67r)
      createBarrelTurret(
        {
          width: 11.0,
          length: 42.7,
          frontWidth: 8.8,
          angleOffset: 0,
          xOffset: 24,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 11.5,
          barrelRecoilDecay: 24,
          layer: 0
        },
        {
          damage: 13.8,
          penetration: 4.5,
          bulletSpeed: 2.78,
          bulletSize: 0.96,
          reload: 0.5,
          spread: 0.015,
          recoil: 6.6,
          knockback: 3.1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.15,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 6.2,
          minRefillSec: 2.7,
          refillSpeed: 1.0
        }
      ),
      // Secondary: Coaxial MG with thermal heat system (right-click / mobile alt-fire)
      createBarrelTurret(
        {
          width: 4.6,
          length: 8.9,
          frontWidth: 4.0,
          angleOffset: 0,
          xOffset: 12.8,
          yOffset: -4.4,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.6,
          barrelRecoilDecay: 22,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.54,
          penetration: 0.70,
          bulletSpeed: 1.82,
          bulletSize: 0.62,
          reload: 0.148,
          spread: 0.13,
          recoil: 0.06,
          knockback: 0.27,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.85,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 3.2,
          coolRate: 24,
          overheatLockoutTime: 2.0
        }
      ),
      // Auto MG: Rear-turret ball-mount defensive auto MG (angleOffset 180 flips +xOffset to turret rear bustle at (-0.70r, 0))
      createBarrelTurret(
        {
          width: 5.0,
          length: 6.4,
          frontWidth: 4.2,
          angleOffset: 180,
          xOffset: 17.4,
          yOffset: 0,
          isAutoTurret: true,
          uncontrolled: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.6,
          barrelRecoilDecay: 22,
          layer: 1,
          drawAboveTank: true
        },
        {
          damage: 0.48,
          penetration: 0.72,
          bulletSpeed: 1.66,
          bulletSize: 0.58,
          reload: 0.36,
          spread: 0.135,
          recoil: 0.03,
          knockback: 0.34,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.15,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 112,
          autoRange: 720,
          autoTurnSpeed: 8.8
        }
      ),
      // Auto Turret: 360-degree top commander cupola pintle heavy MG (anchored at (-0.27r, +0.15r))
      createBarrelTurret(
        {
          width: 5.4,
          length: 8.7,
          frontWidth: 4.5,
          angleOffset: 0,
          xOffset: -6.8,
          yOffset: 3.8,
          isAutoTurret: true,
          uncontrolled: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 3.0,
          barrelRecoilDecay: 22,
          layer: 1,
          drawAboveTank: true
        },
        {
          damage: 0.50,
          penetration: 0.76,
          bulletSpeed: 1.72,
          bulletSize: 0.58,
          reload: 0.35,
          spread: 0.13,
          recoil: 0.03,
          knockback: 0.34,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.2,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 360,
          autoRange: 760,
          autoTurnSpeed: 10.0
        }
      )
    ]
  },

  chiri: {
    name: 'Kuro',
    desc: 'A long-chassis medium-heavy tank evolved from the Taka with an oversized turret and assisted loading tray. It pairs a steadier, faster-cycling main cannon with a compact bow auto cannon, a full-circle cupola turret, and extended optics.',
    reqLevel: 75,
    tier: 5,
    upgradesFrom: ['chinu'],
    shopCost: 75000,
    cameraZoom: 0.58,
    cameraScope: {
      distanceMultiplier: 1.56,
      maxDistance: 1220
    },
    scopeShiftOnly: true,
    sides: 4,
    customModel: 'chiri',
    radiusMultiplier: 1.60,
    speedMultiplier: 0.78,
    turnSpeed: 1.24,
    damageResistance: 0.35,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'chiri',
      hullTurnSpeed: 1.46,
      hullTurnAccel: 3.3,
      hullTurnDecel: 6.2,
      reverseSpeedMult: 0.64,
      forwardDrag: 3.3,
      lateralDrag: 13.8,
      brakeDrag: 7.6,
      neutralTurnMult: 1.00,
      mobileTurnSpeedMult: 1.19,
      treadGaugeFactor: 0.79
    },
    turrets: [
      // Primary: High-velocity single-shot 75mm Type 5 cannon with assisted breech (4.9s base reload, 3.0s min; muzzle tip at (24 + 43) / 25 = 2.68r)
      createBarrelTurret(
        {
          width: 9.2,
          length: 43.0,
          frontWidth: 7.2,
          angleOffset: 0,
          xOffset: 24.0,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 10.8,
          barrelRecoilDecay: 24,
          layer: 0
        },
        {
          damage: 11.8,
          penetration: 4.1,
          bulletSpeed: 2.95,
          bulletSize: 0.84,
          reload: 0.5,
          spread: 0.011,
          recoil: 5.8,
          knockback: 2.6,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.25,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 4.9,
          minRefillSec: 3.0,
          refillSpeed: 1.0
        }
      ),
      // Auto Cannon: Front-left 37mm Type 1 secondary bow hull auto cannon (anchored at (0.90r, -0.22r), muzzle at 1.54r)
      createBarrelTurret(
        {
          width: 5.2,
          length: 16.0,
          frontWidth: 4.2,
          angleOffset: 0,
          xOffset: 22.5,
          yOffset: -5.5,
          isAutoTurret: true,
          uncontrolled: true,
          mountOnHull: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 4.0,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 1.35,
          penetration: 1.50,
          bulletSpeed: 2.02,
          bulletSize: 0.74,
          reload: 0.72,
          spread: 0.068,
          recoil: 0.12,
          knockback: 0.92,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.45,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 84,
          autoRange: 800,
          autoTurnSpeed: 7.8
        }
      ),
      // Auto Turret: 360-degree port commander's cupola pintle auto turret (anchored at (-0.06r, -0.22r))
      createBarrelTurret(
        {
          width: 5.0,
          length: 10.5,
          frontWidth: 4.4,
          angleOffset: 0,
          xOffset: -1.5,
          yOffset: -5.5,
          isAutoTurret: true,
          uncontrolled: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 3.0,
          barrelRecoilDecay: 22,
          layer: 1,
          drawAboveTank: true
        },
        {
          damage: 0.58,
          penetration: 0.82,
          bulletSpeed: 1.78,
          bulletSize: 0.62,
          reload: 0.33,
          spread: 0.135,
          recoil: 0.03,
          knockback: 0.36,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.25,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 360,
          autoRange: 780,
          autoTurnSpeed: 10.4
        }
      )
    ]
  },

  blackprince: {
    name: 'Galahad',
    desc: 'A much larger, heavier evolution of the Bulldog built around a widened hull and a broad angular turret. It moves and turns slowly, trading speed for heavy bullet resistance, a long muzzle-braked high-velocity main cannon with extended optics, a coaxial machine gun, and a front bow auto gun.',
    reqLevel: 75,
    tier: 5,
    upgradesFrom: ['churchill'],
    shopCost: 75000,
    customModel: 'blackprince',
    cameraZoom: 0.56,
    cameraScope: {
      distanceMultiplier: 1.58,
      maxDistance: 1240
    },
    sides: 4,
    bodyAngleOffset: 0,
    radiusMultiplier: 1.74,
    speedMultiplier: 0.56,
    turnSpeed: 0.90,
    damageResistance: 0.52,
    knockbackResistance: 0.62,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'blackprince',
      hullTurnSpeed: 1.02,
      hullTurnAccel: 2.35,
      hullTurnDecel: 5.4,
      reverseSpeedMult: 0.52,
      forwardDrag: 3.9,
      lateralDrag: 15.2,
      brakeDrag: 8.6,
      neutralTurnMult: 0.98,
      mobileTurnSpeedMult: 1.08,
      treadGaugeFactor: 0.90
    },
    turrets: [
      // Primary: Extended high-velocity main cannon with bulbous muzzle brake (muzzle tip at (20.05 + 38.0) / 25 = 2.322r)
      createBarrelTurret(
        {
          width: 9.8,
          length: 38.0,
          frontWidth: 7.8,
          angleOffset: 0,
          xOffset: 20.05,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 10.5,
          barrelRecoilDecay: 24,
          layer: 0
        },
        {
          damage: 13.6,
          penetration: 4.85,
          bulletSpeed: 3.02,
          bulletSize: 0.88,
          reload: 0.5,
          spread: 0.011,
          recoil: 4.8,
          knockback: 2.85,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.30,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 5.5,
          minRefillSec: 2.45,
          refillSpeed: 1.0
        }
      ),
      // Secondary: Coaxial machine gun with thermal heat system (port side; muzzle tip at (11.65 + 9.5) / 25 = 0.846r)
      createBarrelTurret(
        {
          width: 4.4,
          length: 9.5,
          frontWidth: 3.8,
          angleOffset: 0,
          xOffset: 11.65,
          yOffset: -4.05,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.5,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.58,
          penetration: 0.78,
          bulletSpeed: 1.88,
          bulletSize: 0.64,
          reload: 0.135,
          spread: 0.13,
          recoil: 0.04,
          knockback: 0.28,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.9,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 2.9,
          coolRate: 25.5,
          overheatLockoutTime: 1.9
        }
      ),
      // Auto Gun: Front-left bow hull ball-mount auto gun (scaled recessed glacis at (1.0912r, -0.2352r))
      createBarrelTurret(
        {
          width: 6.0,
          length: 5.8,
          frontWidth: 5.0,
          angleOffset: 0,
          xOffset: 27.28,
          yOffset: -5.88,
          isAutoTurret: true,
          uncontrolled: true,
          mountOnHull: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 3.0,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 1.15,
          penetration: 1.40,
          bulletSpeed: 1.92,
          bulletSize: 0.72,
          reload: 0.50,
          spread: 0.085,
          recoil: 0.08,
          knockback: 0.68,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.4,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 92,
          autoRange: 820,
          autoTurnSpeed: 7.4
        }
      )
    ]
  }
};

