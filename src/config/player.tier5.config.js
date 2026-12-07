/**
 * FALO SURVIVAL - PLAYER CHASSIS (TIER 5 · OVERDRIVE · LEVEL 60)
 */

import { createBarrelTurret } from './weapons.config.js';

export const TIER5_CHASSIS_CONFIG = {
  tesla: {
    name: 'Tesla Surge',
    desc: 'High-energy arc capacitor chassis with pentagonal frame; hold fire to charge slow-building bolts that chain-bounce across nearby shapes and enemies until spent.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['basic'],
    shopCost: 2000,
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
    name: 'Gustav',
    desc: 'Heavy railway siege artillery evolving from Annihilator; fires colossal 80cm armor-piercing shells that detonate into HE shrapnel with wide siege vision and right-click/Shift camera scoping.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['annihilator'],
    shopCost: 2000,
    cameraZoom: 0.62,
    cameraScope: {
      distanceMultiplier: 1.55,
      maxDistance: 1250
    },
    sides: 6,
    bodyAngleOffset: 0,
    radiusMultiplier: 2.5,
    speedMultiplier: 0.5,
    turnSpeed: 0.75,
    damageResistance: 0.5,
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
          length: 44,
          frontWidth: 15,
          angleOffset: 0,
          xOffset: 52,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 20,
          barrelRecoilDecay: 40,
          layer: -2
        },
        {
          damage: 50,
          penetration: 5,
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
              damage: 0.75,
              penetration: 0.65,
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
      )
    ]
  },

  revolutioner: {
    name: 'Revolutioner',
    desc: 'Pion Tier 5 evolution with four faster clockwise-spinning hexagonal shields that parry incoming projectiles faster toward the nearest enemy, a mouse-steerable top Auto Cannon, Kinetic Surge Dash, and a 12-point stat cap.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['pion'],
    shopCost: 2000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    bodyDamageMultiplier: 3.8,
    speedMultiplier: 1.25,
    damageResistance: 0.25,
    maxHpMultiplier: 1.65,
    knockbackResistance: 0.60,
    hasDashAbility: true,
    dashCooldownSec: 4,
    statRules: {
      maxStatLevel: 12,
      blockBulletStats: false
    },
    outerArmor: {
      sides: 6,
      radiusMultiplier: 1.55,
      color: '#343444',
      stroke: '#20202c',
      spinSpeed: 2.2
    },
    orbitShield: {
      count: 4,
      ringRadiusMultiplier: 1.88,
      ringThicknessMultiplier: 0.22,
      ringColor: '#343444',
      ringStroke: '#20202c',
      nodeSides: 6,
      nodeRadiusMultiplier: 0.50,
      nodeColor: '#5c5c64',
      nodeStroke: '#343444',
      spinSpeed: 1.05,
      initialAngle: -Math.PI * 0.75,
      deflectPenetrationDrain: 1.8
    },
    turrets: [
      createBarrelTurret(
        {
          width: 16,
          length: 28,
          frontWidth: 16,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          isAutoTurret: true,
          uncontrolled: false,
          mountRadius: 12
        },

        {
          damage: 0.55,
          penetration: 1.15,
          bulletSpeed: 1.25,
          bulletSize: 1.0,
          reload: 1.05,
          spread: 0.4,
          recoil: 0.08,
          knockback: 0.85,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.2,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.6,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 900
        }
      )
    ]
  }
};
