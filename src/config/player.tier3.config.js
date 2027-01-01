/**
 * FALO SURVIVAL - PLAYER CHASSIS (TIER 3 · ADVANCED · LEVEL 30)
 */

import { createBarrelTurret } from './weapons.config.js';

export const TIER3_CHASSIS_CONFIG = {
  smasher: {
    name: 'Smasher',
    desc: 'Removes external cannons in favor of a spinning hexagonal armor frame with higher health, body damage, and speed stat caps, plus a Kinetic Surge Dash for ramming.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['basic'],
    shopCost: 4500,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    bodyDamageMultiplier: 3.5,
    speedMultiplier: 1.25,
    damageResistance: 0.42,
    maxHpMultiplier: 1.14,
    regenMultiplier: 0.45,
    inCombatRegenDelay: 4.5,
    knockbackResistance: 0.38,
    statRules: {
      maxStatLevel: 10,
      blockBulletStats: true
    },
    outerArmor: {
      sides: 6,
      radiusMultiplier: 1.55,
      color: '#343444',
      stroke: '#20202c',
      spinSpeed: 2.2
    },
    turrets: [],
    weapon: {
      type: 'COOLDOWN',
      baseReloadTicks: 50,
      cooldownSec: 4
    }
  },

  tripleshot: {
    name: 'Triple Shot',
    desc: 'Three front-spread cannons covering a focused arc with strong recoil.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['twin'],
    shopCost: 4500,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 44,
          frontWidth: 20,
          angleOffset: -25,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.70,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0.6,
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
          type: 'THERMAL',
          heatPerShot: 3.4,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 44,
          frontWidth: 20,
          angleOffset: 25,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.70,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0.6,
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
          type: 'THERMAL',
          heatPerShot: 3.4,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 50,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.70,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0.6,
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
          type: 'THERMAL',
          heatPerShot: 3.4,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  hexatank: {
    name: 'Hexa Tank',
    desc: 'Six equidistant cannons firing alternating 3-way volleys with nullified recoil.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['flank', 'twin'],
    shopCost: 4500,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.70,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0,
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
          type: 'THERMAL',
          heatPerShot: 1.67,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 120,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.70,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0,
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
          type: 'THERMAL',
          heatPerShot: 1.67,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: -120,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.70,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0,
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
          type: 'THERMAL',
          heatPerShot: 1.67,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 60,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.70,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.67,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.70,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.67,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: -60,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.70,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.67,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  twinflank: {
    name: 'Twin Flank',
    desc: 'Dual front and rear cannons providing balanced coverage with nullified recoil.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['twin', 'flank'],
    shopCost: 4500,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -13
        },

        {
          damage: 0.60,
          penetration: 0.90,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0,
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
          type: 'THERMAL',
          heatPerShot: 2.5,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 180,
          xOffset: 0,
          yOffset: -13
        },

        {
          damage: 0.60,
          penetration: 0.90,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0,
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
          type: 'THERMAL',
          heatPerShot: 2.5,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 13
        },

        {
          damage: 0.60,
          penetration: 0.90,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.5,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 13
        },

        {
          damage: 0.60,
          penetration: 0.90,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.5,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  assassin: {
    name: 'Assassin',
    desc: 'Extended long-barrel sniper with wider field of view and higher velocity at reduced reload.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['sniper'],
    shopCost: 4500,
    cameraZoom: 0.68,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 63,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          barrelRecoilAmount: 7
        },

        {
          damage: 1.0,
          penetration: 1.85,
          bulletSpeed: 2.0,
          bulletSize: 0.9,
          reload: 2.0,
          spread: 0,
          recoil: 1.8,
          knockback: 1.25,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.5,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSpeed: 1.0
        }
      ),

      createBarrelTurret(
        {
          width: 42,
          length: 32,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  overseer: {
    name: 'Overseer',
    desc: 'Dual side spawners deploy up to 8 controllable drones that attack or repel on command.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['director'],
    shopCost: 4500,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 8,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 37,
          angleOffset: 90,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.70,
          penetration: 2.0,
          bulletSpeed: 0.8,
          bulletSize: 1.2,
          reload: 2.5,
          spread: 0,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 8
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 37,
          angleOffset: -90,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.70,
          penetration: 2.0,
          bulletSpeed: 0.8,
          bulletSize: 1.2,
          reload: 2.5,
          spread: 0,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 8
        }
      )
    ]
  },

  hunter: {
    name: 'Hunter',
    desc: 'Stacked dual-barrel sniper firing a small then large bullet in rapid burst.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['sniper'],
    shopCost: 4500,
    cameraZoom: 0.72,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 58,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.75,
          penetration: 1.5,
          bulletSpeed: 1.78,
          bulletSize: 0.9,
          reload: 2.533,
          spread: 0.8,
          recoil: 0.15,
          knockback: 1.1,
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
          type: 'READY_RACK',
          maxRack: 1,
          refillSpeed: 1.25
        }
      ),

      createBarrelTurret(
        {
          width: 28,
          length: 48,
          frontWidth: 28,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.75,
          penetration: 1.5,
          bulletSpeed: 1.78,
          bulletSize: 1,
          reload: 2.533,
          spread: 0,
          recoil: 0.15,
          knockback: 1.2,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.2,
          fireDelay: 0.05,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSpeed: 1.25
        }
      )
    ]
  },

  tritrapper: {
    name: 'Tri-Trapper',
    desc: 'Three 120-degree trap launchers with faster reload and nullified recoil, trading trap lifespan and damage for dense defensive walls.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['trapper', 'flank'],
    shopCost: 4500,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 30,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true
        },

        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 0.55,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 10,
          fireDelay: 0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 14,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 30,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true
        },

        {
          damage: 0.96,
          penetration: 4.5,
          bulletSpeed: 2.2,
          bulletSize: 1.45,
          reload: 0.55,
          spread: 1.5,
          recoil: 0,
          knockback: 1.2,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 10,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.85,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          isTrap: true
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 30,
          frontWidth: 20,
          angleOffset: 120,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true
        },

        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 0.55,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 10,
          fireDelay: 0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 14,
          frontWidth: 38,
          angleOffset: 120,
          xOffset: 30,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true
        },

        {
          damage: 0.96,
          penetration: 4.5,
          bulletSpeed: 2.2,
          bulletSize: 1.45,
          reload: 0.55,
          spread: 1.5,
          recoil: 0,
          knockback: 1.2,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 10,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.85,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          isTrap: true
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 30,
          frontWidth: 20,
          angleOffset: -120,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true
        },

        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 0.55,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 10,
          fireDelay: 0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 14,
          frontWidth: 38,
          angleOffset: -120,
          xOffset: 30,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true
        },

        {
          damage: 0.96,
          penetration: 4.5,
          bulletSpeed: 2.2,
          bulletSize: 1.45,
          reload: 0.55,
          spread: 1.5,
          recoil: 0,
          knockback: 1.2,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 10,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.85,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          isTrap: true
        }
      )
    ]
  },

  destroyer: {
    name: 'Destroyer',
    desc: 'Massive heavy cannon firing giant high-damage, high-recoil shells; 2-ammo Ready-Rack.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['pounder'],
    shopCost: 4500,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 38,
          length: 46,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          barrelRecoilAmount: 12,
          barrelRecoilDecay: 14
        },

        {
          damage: 3.0,
          penetration: 2.0,
          bulletSpeed: 0.7,
          bulletSize: 1.05,
          reload: 1.5,
          spread: 0.2,
          recoil: 4.5,
          knockback: 2.0,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 4.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'READY_RACK',
          maxRack: 2,
          refillSpeed: 1.25
        }
      )
    ]
  },

  gunner: {
    name: 'Gunner',
    desc: 'Four frontal miniguns rapidly firing streams of small, fast bullets with low recoil.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['twin', 'machinegun'],
    shopCost: 4500,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 11,
          length: 30,
          frontWidth: 11,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -17
        },

        {
          damage: 0.5,
          penetration: 0.5,
          bulletSpeed: 1.1,
          bulletSize: 0.85,
          reload: 0.9,
          spread: 1.8,
          recoil: 0.12,
          knockback: 0.6,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.0,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 11,
          length: 30,
          frontWidth: 11,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 17
        },

        {
          damage: 0.5,
          penetration: 0.5,
          bulletSpeed: 1.1,
          bulletSize: 0.85,
          reload: 0.9,
          spread: 1.8,
          recoil: 0.12,
          knockback: 0.6,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.25,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.0,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 12,
          length: 36,
          frontWidth: 12,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -9
        },

        {
          damage: 0.5,
          penetration: 0.5,
          bulletSpeed: 1.1,
          bulletSize: 0.85,
          reload: 0.9,
          spread: 1.8,
          recoil: 0.12,
          knockback: 0.6,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.0,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 12,
          length: 36,
          frontWidth: 12,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 9
        },

        {
          damage: 0.5,
          penetration: 0.5,
          bulletSpeed: 1.1,
          bulletSize: 0.85,
          reload: 0.9,
          spread: 1.8,
          recoil: 0.12,
          knockback: 0.6,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.75,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.0,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  triangle: {
    name: 'Tri-Angle',
    desc: 'Front main cannon paired with two angled rear propulsion thrusters for forward recoil boost.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['flank'],
    shopCost: 4500,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.12,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 1.0,
          penetration: 1.0,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1.0,
          recoil: 0.7,
          knockback: 1.0,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.0,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 42,
          frontWidth: 20,
          angleOffset: 150,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.2,
          penetration: 0.2,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1.0,
          recoil: 1.1,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.5,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 42,
          frontWidth: 20,
          angleOffset: -150,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.2,
          penetration: 0.2,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1.0,
          recoil: 1.1,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.5,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  auto3: {
    name: 'Auto 3',
    desc: 'Three side-mounted automatic turrets that track nearby targets and steer manually on command.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['flank'],
    shopCost: 4500,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.12,
    alwaysAutoSpin: true,
    autoSpinSpeed: 0.55,
    turrets: [
      createBarrelTurret(
        {
          width: 15,
          length: 26,
          frontWidth: 15,
          angleOffset: 0,
          xOffset: 25,
          yOffset: 0,
          isAutoTurret: true,
          mountRadius: 11
        },

        {
          damage: 0.5,
          penetration: 0.5,
          bulletSpeed: 1.2,
          bulletSize: 1.0,
          reload: 0.9,
          spread: 0.5,
          recoil: 0.15,
          knockback: 0.8,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.5,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 15,
          length: 26,
          frontWidth: 15,
          angleOffset: 120,
          xOffset: 25,
          yOffset: 0,
          isAutoTurret: true,
          mountRadius: 11
        },

        {
          damage: 0.5,
          penetration: 0.5,
          bulletSpeed: 1.2,
          bulletSize: 1.0,
          reload: 0.9,
          spread: 0.5,
          recoil: 0.15,
          knockback: 0.8,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.5,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 15,
          length: 26,
          frontWidth: 15,
          angleOffset: -120,
          xOffset: 25,
          yOffset: 0,
          isAutoTurret: true,
          mountRadius: 11
        },

        {
          damage: 0.5,
          penetration: 0.5,
          bulletSpeed: 1.2,
          bulletSize: 1.0,
          reload: 0.9,
          spread: 0.5,
          recoil: 0.15,
          knockback: 0.8,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.5,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  helix: {
    name: 'Helix',
    desc: 'Dual Desmos cannons firing opposing sinusoidal bullet streams that weave together in a double-helix pattern with light recoil; right-click (Alt-Fire) flips the wave.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['twin', 'desmos'],
    shopCost: 4500,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [
      createBarrelTurret(
        {
          width: 24,
          length: 46,
          frontWidth: 18,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 12,
          layer: -1,
          bulletRadius: 9
        },

        {
          damage: 0.65,
          penetration: 0.90,
          bulletSpeed: 1.0,
          bulletSize: 0.65,
          reload: 1.0,
          spread: 0,
          recoil: 0.15,
          knockback: 1.0,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.2,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0,
          waveProfile: {
            enabled: true,
            fixedWavelength: 210,
            fixedAmplitude: 28,
            defaultPolarity: -1,
            allowInvert: true
          }
        },

        {
          type: 'READY_RACK',
          maxRack: 3,
          refillSpeed: 1.35
        }
      ),

      createBarrelTurret(
        {
          width: 24,
          length: 46,
          frontWidth: 18,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -12,
          layer: -1,
          bulletRadius: 9
        },

        {
          damage: 0.65,
          penetration: 0.90,
          bulletSpeed: 1.0,
          bulletSize: 0.65,
          reload: 1.0,
          spread: 0,
          recoil: 0.15,
          knockback: 1.0,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.2,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0,
          waveProfile: {
            enabled: true,
            fixedWavelength: 210,
            fixedAmplitude: 28,
            defaultPolarity: 1,
            allowInvert: true
          }
        },

        {
          type: 'READY_RACK',
          maxRack: 3,
          refillSpeed: 1.35
        }
      ),

      createBarrelTurret(
        {
          width: 24,
          length: 41,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 12,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false,
          vertices: [
            [0, 12],
            [41, 12],
            [22, 0]
          ]
        }
      ),

      createBarrelTurret(
        {
          width: 24,
          length: 41,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -12,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false,
          vertices: [
            [0, -12],
            [41, -12],
            [22, 0]
          ]
        }
      ),

      createBarrelTurret(
        {
          width: 24,
          length: 39,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false,
          vertices: [
            [0, 12],
            [22, 12],
            [39, 2.5],
            [39, -2.5],
            [22, -12],
            [0, -12]
          ]
        }
      )
    ]
  },

  minigun: {
    name: 'Minigun',
    desc: 'Three equal-width stacked cannons firing in front-to-back sequence with Machine Gun fire-rate, high accuracy, and Sniper vision.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['sniper', 'machinegun'],
    shopCost: 4500,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 24,
          length: 54,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.44,
          penetration: 0.65,
          bulletSpeed: 1.25,
          bulletSize: 1,
          reload: 0.78,
          spread: 0.6,
          recoil: 0.12,
          knockback: 0.65,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.0,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 24,
          length: 48,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.44,
          penetration: 0.65,
          bulletSpeed: 1.25,
          bulletSize: 1,
          reload: 0.78,
          spread: 0.6,
          recoil: 0.12,
          knockback: 0.65,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.333,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.0,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 24,
          length: 42,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.44,
          penetration: 0.65,
          bulletSpeed: 1.25,
          bulletSize: 1,
          reload: 0.78,
          spread: 0.6,
          recoil: 0.12,
          knockback: 0.65,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.667,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.0,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  rifle: {
    name: 'Rifle',
    desc: 'Narrowed Sniper cannon on a wider base firing smaller, faster, high-penetration rounds at a Basic-like rate with Sniper vision.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['sniper'],
    shopCost: 4500,
    cameraZoom: 0.72,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 28,
          length: 48,
          frontWidth: 28,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),

      createBarrelTurret(
        {
          width: 18,
          length: 58,
          frontWidth: 18,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.85,
          penetration: 1.7,
          bulletSpeed: 1.85,
          bulletSize: 1,
          reload: 1.05,
          spread: 0.2,
          recoil: 1.0,
          knockback: 1.0,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.3,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'READY_RACK',
          maxRack: 3,
          refillSpeed: 1.35
        }
      )
    ]
  },

  marksman: {
    name: 'Marksman',
    desc: 'Toothed Sniper cannon trading most of its bullet damage for massive penetration to punch straight through dense bullet walls.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['sniper'],
    shopCost: 4500,
    cameraZoom: 0.72,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 8,
          length: 16,
          frontWidth: 28,
          angleOffset: 0,
          xOffset: 20,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true
        }
      ),

      createBarrelTurret(
        {
          width: 8,
          length: 16,
          frontWidth: 28,
          angleOffset: 0,
          xOffset: 29,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true
        }
      ),

      createBarrelTurret(
        {
          width: 8,
          length: 16,
          frontWidth: 28,
          angleOffset: 0,
          xOffset: 38,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 58,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.45,
          penetration: 3.4,
          bulletSpeed: 1.8,
          bulletSize: 0.9,
          reload: 1.45,
          spread: 0,
          recoil: 1.5,
          knockback: 1.2,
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
          type: 'READY_RACK',
          maxRack: 1,
          refillSpeed: 1.0
        }
      )
    ]
  },

  artillery: {
    name: 'Artillery',
    desc: 'Shorter Pounder main cannon flanked by two angled rapid-fire side cannons that alternate shots at roughly twice the main barrel fire rate.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['pounder', 'machinegun'],
    shopCost: 4500,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 12,
          length: 37,
          frontWidth: 12,
          angleOffset: -5,
          xOffset: 0,
          yOffset: -12,
          layer: -1,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },

        {
          damage: 0.45,
          penetration: 0.85,
          bulletSpeed: 1.05,
          bulletSize: 1.0,
          reload: 0.72,
          spread: 2.2,
          recoil: 0.25,
          knockback: 0.75,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.2,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 12,
          length: 37,
          frontWidth: 12,
          angleOffset: 5,
          xOffset: 0,
          yOffset: 12,
          layer: -1,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },

        {
          damage: 0.45,
          penetration: 0.85,
          bulletSpeed: 1.05,
          bulletSize: 1.0,
          reload: 0.72,
          spread: 2.2,
          recoil: 0.25,
          knockback: 0.75,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.2,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 29,
          length: 43,
          frontWidth: 29,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 16
        },

        {
          damage: 1.9,
          penetration: 1.5,
          bulletSpeed: 0.80,
          bulletSize: 1.0,
          reload: 1.45,
          spread: 0.3,
          recoil: 2.2,
          knockback: 1.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.5,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'READY_RACK',
          maxRack: 2,
          refillSpeed: 1.25
        }
      )
    ]
  },

  sprayer: {
    name: 'Sprayer',
    desc: 'Machine Gun evolution adding an accurate center cylindrical cannon that fires light Gunner rounds on every second main blast.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['machinegun'],
    shopCost: 4500,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 56,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.10,
          penetration: 0.60,
          bulletSpeed: 1.1,
          bulletSize: 0.55,
          reload: 0.80,
          spread: 1.2,
          recoil: 0.20,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.8,
          coolRate: 16,
          overheatLockoutTime: 2.3
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 36,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.70,
          penetration: 1.0,
          bulletSpeed: 1.0,
          bulletSize: 0.85,
          reload: 0.40,
          spread: 4.4,
          recoil: 0.85,
          knockback: 1.0,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 3.4,
          coolRate: 16,
          overheatLockoutTime: 2.3
        }
      )
    ]
  },

  diesel: {
    name: 'Diesel',
    desc: 'Machine Gun evolution with a longer, wider flared cannon firing larger rounds at a higher fire rate in exchange for wider, more inaccurate spread.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['machinegun'],
    shopCost: 4500,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 22,
          length: 54,
          frontWidth: 50,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.76,
          penetration: 1.08,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 0.22,
          spread: 11.5,
          recoil: 0.85,
          knockback: 1.08,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.95,
          coolRate: 16,
          overheatLockoutTime: 2.3
        }
      )
    ]
  },

  trapguard: {
    name: 'Trap Guard',
    desc: 'Replaces Flank Guard rear cannons with a rear Trap launcher while keeping a front Basic cannon; both weapons fire at standard Basic and Trapper paces.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['flank', 'trapper'],
    shopCost: 4500,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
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
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'READY_RACK',
          maxRack: 3,
          refillSpeed: 1.35
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 30,
          frontWidth: 20,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true
        },

        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 0.75,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 22,
          fireDelay: 0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 14,
          frontWidth: 38,
          angleOffset: 180,
          xOffset: 30,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true
        },

        {
          damage: 1.4,
          penetration: 4.5,
          bulletSpeed: 2.2,
          bulletSize: 1.45,
          reload: 0.75,
          spread: 1.5,
          recoil: 0.45,
          knockback: 1.2,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 22,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },

        {
          type: 'READY_RACK',
          maxRack: 5,
          refillSpeed: 1.0,
          isTrap: true
        }
      )
    ]
  },

  cruiser: {
    name: 'Cruiser',
    desc: 'Dual forward inverted spawners firing fast, short-lived Swarm Drones on command (lifespan scales with Drone Health) that surge forward along their last directed heading when passive.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['director'],
    shopCost: 4500,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    unlimitedDrones: true,
    manualDroneSpawn: true,
    firingMode: 'alternating',
    maxDrones: 72,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    droneOptions: {
      passiveForwardDrift: true
    },
    turrets: [
      createBarrelTurret(
        {
          width: 21,
          length: 38,
          frontWidth: 13,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -11,
          isAutoDrone: false
        },

        {
          damage: 0.18,
          penetration: 0.85,
          bulletSpeed: 1.45,
          bulletSize: 0.62,
          reload: 0.45,
          spread: 0.24,
          recoil: 0,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.5,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 72,
          isAutoDrone: false,
          manualDroneSpawn: true,
          droneLifetimePenScale: 0.16
        }
      ),

      createBarrelTurret(
        {
          width: 21,
          length: 38,
          frontWidth: 13,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 11,
          isAutoDrone: false
        },

        {
          damage: 0.18,
          penetration: 0.85,
          bulletSpeed: 1.45,
          bulletSize: 0.62,
          reload: 0.45,
          spread: 0.24,
          recoil: 0,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.5,
          fireDelay: 0.5
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 72,
          isAutoDrone: false,
          manualDroneSpawn: true,
          droneLifetimePenScale: 0.16
        }
      )
    ]
  },

  underseer: {
    name: 'Underseer',
    desc: 'Square chassis with two side spawners that deploys up to 4 starter Square Drones and converts neutral Squares into controllable drones.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['director'],
    shopCost: 4500,
    cameraZoom: 0.80,
    sides: 4,
    bodyAngleOffset: Math.PI / 4,
    radiusMultiplier: 1.25,
    isDroneClass: true,
    infectSquares: true,
    starterDroneCap: 4,
    baseMaxDrones: 14,
    dronesPerReloadPoint: 2,
    maxDrones: 14,
    droneProfile: {
      shape: 'polygon',
      sides: 4,
      angleOffset: Math.PI / 4,
      sizeMultiplier: 1.0,
      speedMultiplier: 1.0,
      damage: 1.68,
      penetration: 1.45,
      bulletSpeed: 0.76,
      radius: 15
    },
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage',
      reloadSpeed: 'Drone Count'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 22,
          length: 28,
          frontWidth: 35,
          angleOffset: 90,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false
        },

        {
          damage: 1.68,
          penetration: 1.45,
          bulletSpeed: 0.76,
          bulletSize: 1.2,
          reload: 1.0,
          spread: 0,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        }
      ),

      createBarrelTurret(
        {
          width: 22,
          length: 28,
          frontWidth: 35,
          angleOffset: -90,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false
        },

        {
          damage: 1.68,
          penetration: 1.45,
          bulletSpeed: 0.76,
          bulletSize: 1.2,
          reload: 1.0,
          spread: 0,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        }
      )
    ]
  },

  builder: {
    name: 'Builder',
    desc: 'Pounder and Trapper evolution firing resilient concave octagonal Set Traps (Blocks) that anchor to the fired cursor position; tightly bundled blocks cling briefly before expelling outward.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['trapper', 'pounder'],
    shopCost: 4500,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 29,
          length: 36,
          frontWidth: 29,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 18
        },

        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1.15,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 24,
          fireDelay: 0
        }
      ),

      createBarrelTurret(
        {
          width: 29,
          length: 9,
          frontWidth: 37,
          angleOffset: 0,
          xOffset: 36,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 18
        },

        {
          damage: 2.15,
          penetration: 8.5,
          bulletSpeed: 0.8,
          bulletSize: 1.25,
          reload: 1.15,
          spread: 0.35,
          recoil: 0.65,
          knockback: 1.35,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 30,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 4,
          bulletInnerRadius: 0.58,
          bulletAngleOffset: Math.PI / 4
        },

        {
          type: 'READY_RACK',
          maxRack: 4,
          refillSpeed: 0.95,
          isTrap: true,
          isSetTrap: true,
          setTrapClingDuration: 2.4,
          setTrapMaxRange: 760
        }
      )
    ]
  },

  launcher: {
    name: 'Launcher',
    desc: 'Pounder evolution firing propelled Missiles armed with a single rear cannon whose recoil accelerates the missile forward along its path.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['pounder'],
    shopCost: 4500,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 24,
          length: 47,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },

        {
          reload: 2.2
        }
      ),

      createBarrelTurret(
        {
          width: 34,
          length: 42,
          frontWidth: 34,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },

        {
          damage: 1.15,
          penetration: 3.4,
          bulletSpeed: 0.36,
          bulletSize: 0.95,
          reload: 2.2,
          spread: 0.15,
          recoil: 1.5,
          knockback: 1.45,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 4.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'READY_RACK',
          maxRack: 2,
          refillSpeed: 0.9,
          missileProfile: {
            spinSpeed: 0,
            maxSpeedMultiplier: 1.65,
            turrets: [
              {
                width: 11,
                frontWidth: 11,
                protrudeLength: 8,
                angleOffset: 180,
                initialFireDelay: 0.18,
                fireRateTicks: 14,
                spread: 0.08,
                thrustSpeedStep: 22,
                damage: 0.55,
                penetration: 0.35,
                bulletSpeed: 0.75,
                bulletRadius: 5.2,
                lifetime: 0.85
              }
            ]
          }
        }
      )
    ]
  },

  healer: {
    name: 'Healer',
    desc: 'Basic evolution with a dual-stage cannon firing non-lethal healing rounds that restore friendly tanks, bullets, drones, and traps with strong recoil, plus steady passive self-healing.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['basic'],
    shopCost: 4500,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    isHealing: true,
    selfHealPercentPerSec: 0.025,
    statLabelOverrides: {
      shellDamage: 'Heal Power',
      shellPenetration: 'Heal Endurance'
    },
    bodyEmblem: {
      type: 'cross',
      color: '#f14e54',
      stroke: '#8f3134',
      sizeRatio: 0.62,
      armWidthRatio: 0.36,
      angleOffset: 0
    },
    turrets: [
      createBarrelTurret(
        {
          width: 14,
          length: 45,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 16
        },

        {
          damage: 1.0,
          penetration: 1.5,
          bulletSpeed: 1.15,
          bulletSize: 1.22,
          reload: 1.533,
          spread: 0.35,
          recoil: 2.6,
          knockback: 0.25,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSpeed: 1.0,
          isHealing: true
        }
      ),

      createBarrelTurret(
        {
          width: 26,
          length: 40,
          frontWidth: 26,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 16
        },

        {
          reload: 1.533
        }
      )
    ]
  },

  spawner: {
    name: 'Spawner',
    desc: 'Director evolution replacing its Drone Spawner with a grooved Minion Spawner that deploys up to 4 Basic-like Minions at roughly half the Director spawn rate.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['director'],
    shopCost: 4500,
    cameraZoom: 0.79,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.96,
    isDroneClass: true,
    isFactoryClass: true,
    maxDrones: 4,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    droneProfile: {
      shape: 'circle',
      sides: 0,
      angleOffset: 0,
      sizeMultiplier: 1.0,
      speedMultiplier: 1.4,
      turret: {
        sizeMultiplier: 1.0,
        widthScale: 0.82,
        frontWidthScale: 0.82,
        lengthScale: 1.75,
        angleOffset: 0,
        turnSpeed: 10.5
      }
    },
    minionBulletProfile: {
      shape: 'circle',
      sides: 0,
      angleOffset: 0,
      spinSpeed: 0,
      damage: 0.34,
      penetration: 0.34,
      bulletSpeed: 1.18,
      fireRateTicks: 80,
      radius: 5.8,
      lifetime: 1.30
    },
    turrets: [
      // Recessed middle neck (Minion Spawner)
      createBarrelTurret(
        {
          width: 31,
          length: 41.5,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          bulletRadius: 12.0
        },

        {
          damage: 0.55,
          penetration: 3.0,
          bulletSpeed: 0.66,
          bulletSize: 1.0,
          reload: 5.0,
          spread: 0,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 4
        }
      ),
      // Wide base collar emerging cleanly past chassis circle
      createBarrelTurret(
        {
          width: 38,
          length: 31.5,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          layer: -1
        }
      ),
      // Thin outer muzzle collar at the tip
      createBarrelTurret(
        {
          width: 38,
          length: 5,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 36.5,
          yOffset: 0,
          shootsBullet: false,
          layer: -1
        }
      )
    ]
  },

  twintrapper: {
    name: 'Twin Trapper',
    desc: 'Twin forward-mounted trap launchers slightly splayed outward like Bulwark\'s rear array, firing alternating streams of traps to build wide frontal walls quickly.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['trapper', 'twin'],
    shopCost: 4500,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 23,
          length: 30,
          frontWidth: 23,
          angleOffset: -2.5,
          xOffset: 0,
          yOffset: -13,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },
        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 0.75,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 18,
          fireDelay: 0
        }
      ),
      createBarrelTurret(
        {
          width: 23,
          length: 13,
          frontWidth: 31,
          angleOffset: -2.5,
          xOffset: 30,
          yOffset: -13,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },
        {
          damage: 1.05,
          penetration: 3.8,
          bulletSpeed: 2.1,
          bulletSize: 1.3,
          reload: 0.75,
          spread: 1.4,
          recoil: 0.28,
          knockback: 1.15,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 18,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 2.6,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          isTrap: true
        }
      ),
      createBarrelTurret(
        {
          width: 23,
          length: 30,
          frontWidth: 23,
          angleOffset: 2.5,
          xOffset: 0,
          yOffset: 13,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },
        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 0.75,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 18,
          fireDelay: 0.5
        }
      ),
      createBarrelTurret(
        {
          width: 23,
          length: 13,
          frontWidth: 31,
          angleOffset: 2.5,
          xOffset: 30,
          yOffset: 13,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },
        {
          damage: 1.05,
          penetration: 3.8,
          bulletSpeed: 2.1,
          bulletSize: 1.3,
          reload: 0.75,
          spread: 1.4,
          recoil: 0.28,
          knockback: 1.15,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 18,
          fireDelay: 0.5,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 2.6,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          isTrap: true
        }
      )
    ]
  },

  machinetrapper: {
    name: 'Machine Trapper',
    desc: 'Flared Machine Gun barrel tipped with a wide Trapper nozzle that sprays a rapid, wide-angle scatter of compact traps to blanket contested approaches.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['trapper', 'machinegun'],
    shopCost: 4500,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      // Flared Machine Gun main barrel base
      createBarrelTurret(
        {
          width: 20,
          length: 34,
          frontWidth: 30,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true
        },
        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 0.42,
          spread: 6.0,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 14,
          fireDelay: 0
        }
      ),
      // Trapper nozzle attached to the flared front edge
      createBarrelTurret(
        {
          width: 30,
          length: 13,
          frontWidth: 46,
          angleOffset: 0,
          xOffset: 34,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true
        },
        {
          damage: 0.95,
          penetration: 3.4,
          bulletSpeed: 2.35,
          bulletSize: 1.25,
          reload: 0.42,
          spread: 6.0,
          recoil: 0.40,
          knockback: 1.05,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 14,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 3.8,
          coolRate: 16,
          overheatLockoutTime: 2.2,
          isTrap: true
        }
      )
    ]
  },

  tornado: {
    name: 'Tornado',
    desc: 'Whirlwind Tier 3 evolution replacing its center hexagon with a larger spinning square that deploys 4 larger, heavier orbiting satellites. Hold Left Click to expand their orbit farther out and Right Click to pull them closer.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['whirlwind'],
    shopCost: 4500,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    isSatelliteClass: true,
    maxDrones: 4,
    bodyEmblem: {
      type: 'polygon',
      sides: 4,
      sizeRatio: 0.68,
      angleOffset: 0,
      color: '#999999',
      stroke: '#666666',
      spinSpeed: 1.65
    },
    satelliteConfig: {
      maxSatellites: 4,
      minOrbitRadius: 64,
      defaultOrbitRadius: 140,
      maxOrbitRadius: 400,
      expandSpeed: 245,
      contractSpeed: 245,
      orbitAngularSpeed: 2.05,
      spawnEjectTimer: 0.08
    },
    statLabelOverrides: {
      shellSpeed: 'Satellite Speed',
      shellPenetration: 'Satellite Health',
      shellDamage: 'Satellite Damage'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 26,
          length: 0,
          frontWidth: 26,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          hidden: true,
          playsRecoil: false,
          isSatellite: true
        },

        {
          damage: 1.32,
          penetration: 2.25,
          bulletSpeed: 1.0,
          bulletSize: 1.24,
          reload: 1.05,
          spread: 0,
          recoil: 0,
          knockback: 1.15,
          launchSpeed: 1.0,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 4,
          isSatellite: true,
          droneOptions: {
            shape: 'circle',
            sides: 0,
            isSatellite: true,
            spawnEjectTimer: 0.08
          }
        }
      )
    ]
  },

  hurricane: {
    name: 'Hurricane',
    desc: 'Whirlwind Tier 3 evolution replacing its center hexagon with a spinning octagon that deploys 8 slightly smaller orbiting satellites for denser coverage. Hold Left Click to expand their orbit farther out and Right Click to pull them closer.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['whirlwind'],
    shopCost: 4500,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    isSatelliteClass: true,
    maxDrones: 8,
    bodyEmblem: {
      type: 'polygon',
      sides: 8,
      sizeRatio: 0.48,
      angleOffset: 22.5,
      color: '#999999',
      stroke: '#666666',
      spinSpeed: 1.75
    },
    satelliteConfig: {
      maxSatellites: 8,
      minOrbitRadius: 58,
      defaultOrbitRadius: 140,
      maxOrbitRadius: 400,
      expandSpeed: 250,
      contractSpeed: 250,
      orbitAngularSpeed: 2.25,
      spawnEjectTimer: 0.08
    },
    statLabelOverrides: {
      shellSpeed: 'Satellite Speed',
      shellPenetration: 'Satellite Health',
      shellDamage: 'Satellite Damage'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 0,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          hidden: true,
          playsRecoil: false,
          isSatellite: true
        },

        {
          damage: 0.72,
          penetration: 1.25,
          bulletSpeed: 1.02,
          bulletSize: 1.02,
          reload: 0.80,
          spread: 0,
          recoil: 0,
          knockback: 0.92,
          launchSpeed: 1.0,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 8,
          isSatellite: true,
          droneOptions: {
            shape: 'circle',
            sides: 0,
            isSatellite: true,
            spawnEjectTimer: 0.08
          }
        }
      )
    ]
  },

  hexawhirl: {
    name: 'Hexa Whirl',
    desc: 'Whirlwind and Hexa Tank hybrid pairing six equidistant alternating cannons with a spinning center square that maintains 3 orbiting satellites. Hold Left Click to fire cannons and expand orbit, or hold Right Click to retract satellites while cannons continue firing.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['whirlwind'],
    shopCost: 4500,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    isDroneClass: true,
    isSatelliteClass: true,
    maxDrones: 3,
    bodyEmblem: {
      type: 'polygon',
      sides: 4,
      sizeRatio: 0.46,
      angleOffset: 0,
      color: '#999999',
      stroke: '#666666',
      spinSpeed: 1.65
    },
    satelliteConfig: {
      maxSatellites: 3,
      minOrbitRadius: 58,
      defaultOrbitRadius: 135,
      maxOrbitRadius: 390,
      expandSpeed: 245,
      contractSpeed: 245,
      orbitAngularSpeed: 2.15,
      spawnEjectTimer: 0.08
    },
    statLabelOverrides: {
      shellSpeed: 'Shot / Sat Speed',
      shellPenetration: 'Shot / Sat Health',
      shellDamage: 'Shot / Sat Damage'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.56,
          penetration: 0.92,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0,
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
          type: 'THERMAL',
          heatPerShot: 1.67,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 120,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.56,
          penetration: 0.92,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0,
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
          type: 'THERMAL',
          heatPerShot: 1.67,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: -120,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.56,
          penetration: 0.92,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0,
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
          type: 'THERMAL',
          heatPerShot: 1.67,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 60,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.56,
          penetration: 0.92,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.67,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.56,
          penetration: 0.92,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.67,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: -60,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.56,
          penetration: 0.92,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.67,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 22,
          length: 0,
          frontWidth: 22,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          hidden: true,
          playsRecoil: false,
          isSatellite: true
        },

        {
          damage: 0.85,
          penetration: 1.45,
          bulletSpeed: 1.0,
          bulletSize: 1.08,
          reload: 1.0,
          spread: 0,
          recoil: 0,
          knockback: 1.0,
          launchSpeed: 1.0,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 3,
          isSatellite: true,
          droneOptions: {
            shape: 'circle',
            sides: 0,
            isSatellite: true,
            spawnEjectTimer: 0.08
          }
        }
      )
    ]
  },

  munition: {
    name: 'Munition',
    desc: 'Whirlwind and Artillery hybrid combining a heavy Pounder cannon flanked by two angled rapid-fire side barrels with 4 orbiting satellites. Right Click pulls satellites closer while cannons keep firing normally when Left Click is held.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['whirlwind'],
    shopCost: 4500,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    isDroneClass: true,
    isSatelliteClass: true,
    maxDrones: 4,
    bodyEmblem: {
      type: 'polygon',
      sides: 4,
      sizeRatio: 0.46,
      angleOffset: 0,
      color: '#999999',
      stroke: '#666666',
      spinSpeed: 1.65
    },
    satelliteConfig: {
      maxSatellites: 4,
      minOrbitRadius: 58,
      defaultOrbitRadius: 138,
      maxOrbitRadius: 390,
      expandSpeed: 245,
      contractSpeed: 245,
      orbitAngularSpeed: 2.15,
      spawnEjectTimer: 0.08
    },
    statLabelOverrides: {
      shellSpeed: 'Shot / Sat Speed',
      shellPenetration: 'Shot / Sat Health',
      shellDamage: 'Shot / Sat Damage'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 12,
          length: 37,
          frontWidth: 12,
          angleOffset: -5,
          xOffset: 0,
          yOffset: -12,
          layer: -1,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },

        {
          damage: 0.40,
          penetration: 0.78,
          bulletSpeed: 1.05,
          bulletSize: 1.0,
          reload: 0.76,
          spread: 2.2,
          recoil: 0.22,
          knockback: 0.75,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.2,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 12,
          length: 37,
          frontWidth: 12,
          angleOffset: 5,
          xOffset: 0,
          yOffset: 12,
          layer: -1,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },

        {
          damage: 0.40,
          penetration: 0.78,
          bulletSpeed: 1.05,
          bulletSize: 1.0,
          reload: 0.76,
          spread: 2.2,
          recoil: 0.22,
          knockback: 0.75,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.2,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 29,
          length: 43,
          frontWidth: 29,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 16
        },

        {
          damage: 1.55,
          penetration: 1.35,
          bulletSpeed: 0.80,
          bulletSize: 1.0,
          reload: 1.55,
          spread: 0.3,
          recoil: 1.85,
          knockback: 1.45,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.5,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'READY_RACK',
          maxRack: 2,
          refillSpeed: 1.25
        }
      ),

      createBarrelTurret(
        {
          width: 21,
          length: 0,
          frontWidth: 21,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          hidden: true,
          playsRecoil: false,
          isSatellite: true
        },

        {
          damage: 0.80,
          penetration: 1.35,
          bulletSpeed: 1.0,
          bulletSize: 1.06,
          reload: 1.0,
          spread: 0,
          recoil: 0,
          knockback: 0.95,
          launchSpeed: 1.0,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 4,
          isSatellite: true,
          droneOptions: {
            shape: 'circle',
            sides: 0,
            isSatellite: true,
            spawnEjectTimer: 0.08
          }
        }
      )
    ]
  },

  whirl3: {
    name: 'Whirl-3',
    searchAliases: ['auto 3 whirl', 'auto3whirl', 'auto whirl'],
    desc: 'Auto 3 Whirl evolution mounting three side automatic turrets around an auto-spinning hull alongside 4 orbiting satellites. Hold Left Click to steer turrets and expand satellites, or hold Right Click to pull satellites inward.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['whirlwind'],
    shopCost: 4500,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.08,
    alwaysAutoSpin: true,
    autoSpinSpeed: 0.55,
    isDroneClass: true,
    isSatelliteClass: true,
    maxDrones: 4,
    bodyEmblem: {
      type: 'polygon',
      sides: 4,
      sizeRatio: 0.46,
      angleOffset: 0,
      color: '#999999',
      stroke: '#666666',
      spinSpeed: 1.65
    },
    satelliteConfig: {
      maxSatellites: 4,
      minOrbitRadius: 58,
      defaultOrbitRadius: 135,
      maxOrbitRadius: 390,
      expandSpeed: 245,
      contractSpeed: 245,
      orbitAngularSpeed: 2.15,
      spawnEjectTimer: 0.08
    },
    statLabelOverrides: {
      shellSpeed: 'Shot / Sat Speed',
      shellPenetration: 'Shot / Sat Health',
      shellDamage: 'Shot / Sat Damage'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 15,
          length: 26,
          frontWidth: 15,
          angleOffset: 0,
          xOffset: 25,
          yOffset: 0,
          isAutoTurret: true,
          mountRadius: 11
        },

        {
          damage: 0.50,
          penetration: 0.50,
          bulletSpeed: 1.2,
          bulletSize: 1.0,
          reload: 0.9,
          spread: 0.5,
          recoil: 0.15,
          knockback: 0.8,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.5,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 15,
          length: 26,
          frontWidth: 15,
          angleOffset: 120,
          xOffset: 25,
          yOffset: 0,
          isAutoTurret: true,
          mountRadius: 11
        },

        {
          damage: 0.50,
          penetration: 0.50,
          bulletSpeed: 1.2,
          bulletSize: 1.0,
          reload: 0.9,
          spread: 0.5,
          recoil: 0.15,
          knockback: 0.8,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.5,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 15,
          length: 26,
          frontWidth: 15,
          angleOffset: -120,
          xOffset: 25,
          yOffset: 0,
          isAutoTurret: true,
          mountRadius: 11
        },

        {
          damage: 0.50,
          penetration: 0.50,
          bulletSpeed: 1.2,
          bulletSize: 1.0,
          reload: 0.9,
          spread: 0.5,
          recoil: 0.15,
          knockback: 0.8,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 2.5,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 22,
          length: 0,
          frontWidth: 22,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          hidden: true,
          playsRecoil: false,
          isSatellite: true
        },

        {
          damage: 0.85,
          penetration: 1.45,
          bulletSpeed: 1.0,
          bulletSize: 1.08,
          reload: 1.0,
          spread: 0,
          recoil: 0,
          knockback: 1.0,
          launchSpeed: 1.0,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 4,
          isSatellite: true,
          droneOptions: {
            shape: 'circle',
            sides: 0,
            isSatellite: true,
            spawnEjectTimer: 0.08
          }
        }
      )
    ]
  },

  whirlguard: {
    name: 'Whirl Guard',
    desc: 'Whirlwind and Trap Guard hybrid pairing a forward Basic cannon and a rear Trap launcher with 4 orbiting satellites. Hold Right Click to pull satellites inward while weapons keep firing on Left Click.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['whirlwind'],
    shopCost: 4500,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    isSatelliteClass: true,
    maxDrones: 4,
    bodyEmblem: {
      type: 'polygon',
      sides: 4,
      sizeRatio: 0.46,
      angleOffset: 0,
      color: '#999999',
      stroke: '#666666',
      spinSpeed: 1.65
    },
    satelliteConfig: {
      maxSatellites: 4,
      minOrbitRadius: 58,
      defaultOrbitRadius: 135,
      maxOrbitRadius: 390,
      expandSpeed: 245,
      contractSpeed: 245,
      orbitAngularSpeed: 2.15,
      spawnEjectTimer: 0.08
    },
    statLabelOverrides: {
      shellSpeed: 'Shot / Sat Speed',
      shellPenetration: 'Shot / Sat Health',
      shellDamage: 'Shot / Sat Damage'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.88,
          penetration: 0.92,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0.85,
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
          type: 'READY_RACK',
          maxRack: 3,
          refillSpeed: 1.35
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 30,
          frontWidth: 20,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true
        },

        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 0.82,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 22,
          fireDelay: 0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 14,
          frontWidth: 38,
          angleOffset: 180,
          xOffset: 30,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true
        },

        {
          damage: 1.25,
          penetration: 4.0,
          bulletSpeed: 2.2,
          bulletSize: 1.4,
          reload: 0.82,
          spread: 1.5,
          recoil: 0.4,
          knockback: 1.15,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 22,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },

        {
          type: 'READY_RACK',
          maxRack: 5,
          refillSpeed: 1.0,
          isTrap: true
        }
      ),

      createBarrelTurret(
        {
          width: 22,
          length: 0,
          frontWidth: 22,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          hidden: true,
          playsRecoil: false,
          isSatellite: true
        },

        {
          damage: 0.85,
          penetration: 1.45,
          bulletSpeed: 1.0,
          bulletSize: 1.08,
          reload: 1.0,
          spread: 0,
          recoil: 0,
          knockback: 1.0,
          launchSpeed: 1.0,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 4,
          isSatellite: true,
          droneOptions: {
            shape: 'circle',
            sides: 0,
            isSatellite: true,
            spawnEjectTimer: 0.08
          }
        }
      )
    ]
  },

  prophet: {
    name: 'Prophet',
    desc: 'Square Necromancer-Whirlwind hybrid maintaining 4 orbiting Square Satellites alongside controllable Square Drones. Both the Square Satellites and Square Drones convert neutral Squares they destroy into Necromancer Drones.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['whirlwind'],
    shopCost: 4500,
    cameraZoom: 0.78,
    sides: 4,
    bodyAngleOffset: Math.PI / 4,
    radiusMultiplier: 1.25,
    isDroneClass: true,
    isSatelliteClass: true,
    infectSquares: true,
    starterDroneCap: 4,
    baseMaxDrones: 12,
    dronesPerReloadPoint: 2,
    maxDrones: 12,
    bodyEmblem: {
      type: 'polygon',
      sides: 4,
      sizeRatio: 0.42,
      angleOffset: 0,
      color: '#999999',
      stroke: '#666666',
      spinSpeed: 1.65
    },
    satelliteConfig: {
      maxSatellites: 4,
      minOrbitRadius: 64,
      defaultOrbitRadius: 145,
      maxOrbitRadius: 400,
      expandSpeed: 245,
      contractSpeed: 245,
      orbitAngularSpeed: 2.05,
      spawnEjectTimer: 0.08
    },
    droneProfile: {
      shape: 'polygon',
      sides: 4,
      angleOffset: Math.PI / 4,
      sizeMultiplier: 1.0,
      speedMultiplier: 1.0,
      damage: 1.55,
      penetration: 1.35,
      bulletSpeed: 0.76,
      radius: 15
    },
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage',
      reloadSpeed: 'Drone Count'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 22,
          length: 28,
          frontWidth: 35,
          angleOffset: 90,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false
        },

        {
          damage: 1.55,
          penetration: 1.35,
          bulletSpeed: 0.76,
          bulletSize: 1.2,
          reload: 1.0,
          spread: 0,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        }
      ),

      createBarrelTurret(
        {
          width: 22,
          length: 28,
          frontWidth: 35,
          angleOffset: -90,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false
        },

        {
          damage: 1.55,
          penetration: 1.35,
          bulletSpeed: 0.76,
          bulletSize: 1.2,
          reload: 1.0,
          spread: 0,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        }
      ),

      createBarrelTurret(
        {
          width: 22,
          length: 0,
          frontWidth: 22,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          hidden: true,
          playsRecoil: false,
          isSatellite: true
        },

        {
          damage: 0.95,
          penetration: 1.65,
          bulletSpeed: 1.0,
          bulletSize: 1.05,
          reload: 1.0,
          spread: 0,
          recoil: 0,
          knockback: 1.0,
          launchSpeed: 1.0,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 4,
          isSatellite: true,
          droneOptions: {
            shape: 'polygon',
            sides: 4,
            angleOffset: Math.PI / 4,
            radius: 11.5,
            isSatellite: true,
            isNecromancerDrone: true,
            spawnEjectTimer: 0.08
          }
        }
      )
    ]
  },

  vortex: {
    name: 'Vortex',
    desc: 'Whirlwind and Launcher hybrid pairing a stepped missile cannon firing thruster-propelled Missiles with 4 orbiting satellites. Hold Right Click to retract satellites while launching missiles on Left Click.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['whirlwind'],
    shopCost: 4500,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    isSatelliteClass: true,
    maxDrones: 4,
    bodyEmblem: {
      type: 'polygon',
      sides: 4,
      sizeRatio: 0.46,
      angleOffset: 0,
      color: '#999999',
      stroke: '#666666',
      spinSpeed: 1.65
    },
    satelliteConfig: {
      maxSatellites: 4,
      minOrbitRadius: 58,
      defaultOrbitRadius: 138,
      maxOrbitRadius: 390,
      expandSpeed: 245,
      contractSpeed: 245,
      orbitAngularSpeed: 2.15,
      spawnEjectTimer: 0.08
    },
    statLabelOverrides: {
      shellSpeed: 'Shot / Sat Speed',
      shellPenetration: 'Shot / Sat Health',
      shellDamage: 'Shot / Sat Damage'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 24,
          length: 47,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },

        {
          reload: 2.35
        }
      ),

      createBarrelTurret(
        {
          width: 34,
          length: 42,
          frontWidth: 34,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },

        {
          damage: 0.98,
          penetration: 2.9,
          bulletSpeed: 0.36,
          bulletSize: 0.95,
          reload: 2.35,
          spread: 0.15,
          recoil: 1.3,
          knockback: 1.4,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 4.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'READY_RACK',
          maxRack: 2,
          refillSpeed: 0.9,
          missileProfile: {
            spinSpeed: 0,
            maxSpeedMultiplier: 1.65,
            turrets: [
              {
                width: 11,
                frontWidth: 11,
                protrudeLength: 8,
                angleOffset: 180,
                initialFireDelay: 0.18,
                fireRateTicks: 14,
                spread: 0.08,
                thrustSpeedStep: 22,
                damage: 0.48,
                penetration: 0.32,
                bulletSpeed: 0.75,
                bulletRadius: 5.2,
                lifetime: 0.85
              }
            ]
          }
        }
      ),

      createBarrelTurret(
        {
          width: 21,
          length: 0,
          frontWidth: 21,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          hidden: true,
          playsRecoil: false,
          isSatellite: true
        },

        {
          damage: 0.80,
          penetration: 1.35,
          bulletSpeed: 1.0,
          bulletSize: 1.06,
          reload: 1.0,
          spread: 0,
          recoil: 0,
          knockback: 0.95,
          launchSpeed: 1.0,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 4,
          isSatellite: true,
          droneOptions: {
            shape: 'circle',
            sides: 0,
            isSatellite: true,
            spawnEjectTimer: 0.08
          }
        }
      )
    ]
  },

  honcho: {
    name: 'Honcho',
    desc: 'Director evolution replacing the standard chute with a single massively enlarged front spawner that deploys up to 3 giant, high-durability super-drones with slower speed and spawn rate.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['director'],
    shopCost: 4500,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.92,
    isDroneClass: true,
    maxDrones: 3,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 42,
          length: 39,
          frontWidth: 56,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          bulletRadius: 30
        },

        {
          damage: 3.6,
          penetration: 14.0,
          bulletSpeed: 0.54,
          bulletSize: 1.0,
          reload: 4.0,
          spread: 0,
          recoil: 0,
          knockback: 2.2,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 3
        }
      )
    ]
  },

  directordrive: {
    name: 'Directordrive',
    desc: 'Director evolution bearing a centered Drive square emblem whose 6 controllable drones each mount an uncontrolled Auto Turret firing Sentry-like rounds at nearby threats.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['director'],
    shopCost: 4500,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.92,
    isDroneClass: true,
    maxDrones: 6,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    bodyEmblem: {
      type: 'polygon',
      sides: 4,
      sizeRatio: 0.60,
      angleOffset: 45,
      color: '#999999',
      stroke: '#727272'
    },
    droneProfile: {
      shape: 'polygon',
      sides: 3,
      angleOffset: 0,
      sizeMultiplier: 1.0,
      speedMultiplier: 1.0,
      turret: {
        isAutoTurret: true,
        uncontrolled: true,
        hideMount: false,
        layer: 1,
        mountRadiusScale: 0.42,
        widthScale: 0.48,
        frontWidthScale: 0.48,
        lengthScale: 0.96,
        angleOffset: 0,
        recoilDistance: 3,
        maxRecoilRatio: 0.22,
        shotKick: 3,
        turnSpeed: 9.5,
        autoRange: 460,
        autoFov: 360,
        strokeWidth: 2.3
      }
    },
    minionBulletProfile: {
      shape: 'circle',
      sides: 0,
      angleOffset: 0,
      spinSpeed: 0,
      damage: 0.30,
      penetration: 0.35,
      bulletSpeed: 0.85,
      fireRateTicks: 85,
      radius: 4.5,
      lifetime: 1.25
    },
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 37,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.65,
          penetration: 1.75,
          bulletSpeed: 0.75,
          bulletSize: 1.2,
          reload: 3.0,
          spread: 0,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 6
        }
      )
    ]
  },

  doper: {
    name: 'Doper',
    desc: 'Director evolution fitting a tapered center accelerator needle down its front spawner to launch up to 6 noticeably faster controllable drones.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['director'],
    shopCost: 4500,
    cameraZoom: 0.81,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.93,
    isDroneClass: true,
    maxDrones: 6,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 37,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2
        },
        {
          damage: 0.62,
          penetration: 1.65,
          bulletSpeed: 1.08,
          bulletSize: 1.2,
          reload: 2.8,
          spread: 0,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 6
        }
      ),
      createBarrelTurret(
        {
          width: 24,
          length: 39,
          frontWidth: 7,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true,
          layer: -1
        }
      )
    ]
  },

  gatlinggun: {
    name: 'Gatling Gun',
    desc: 'Machine Gun evolution with four rotating barrels on a trapezoidal base; hold fire to wind up the barrels before unleashing a rapid stream while turning slower.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['machinegun'],
    shopCost: 4500,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    rotaryBarrel: {
      barrelCount: 4,
      spinUpTime: 0.85,
      spinDownTime: 1.15,
      fireThreshold: 0.88,
      maxSpinSpeed: 15.0,
      spinningTurnSpeed: 2.35,
      spreadRadius: 6.8
    },
    turrets: [
      createBarrelTurret(
        {
          width: 9,
          length: 52,
          frontWidth: 9,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          rotaryIndex: 0
        },
        {
          damage: 0.40,
          penetration: 0.62,
          bulletSpeed: 1.2,
          bulletSize: 1.0,
          reload: 0.72,
          spread: 2.3,
          recoil: 0.08,
          knockback: 0.55,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 1.5,
          coolRate: 18,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 9,
          length: 52,
          frontWidth: 9,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          rotaryIndex: 1
        },
        {
          damage: 0.40,
          penetration: 0.62,
          bulletSpeed: 1.2,
          bulletSize: 1.0,
          reload: 0.72,
          spread: 2.3,
          recoil: 0.08,
          knockback: 0.55,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.25,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 1.5,
          coolRate: 18,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 9,
          length: 52,
          frontWidth: 9,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          rotaryIndex: 2
        },
        {
          damage: 0.40,
          penetration: 0.62,
          bulletSpeed: 1.2,
          bulletSize: 1.0,
          reload: 0.72,
          spread: 2.3,
          recoil: 0.08,
          knockback: 0.55,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 1.5,
          coolRate: 18,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 9,
          length: 52,
          frontWidth: 9,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          rotaryIndex: 3
        },
        {
          damage: 0.40,
          penetration: 0.62,
          bulletSpeed: 1.2,
          bulletSize: 1.0,
          reload: 0.72,
          spread: 2.3,
          recoil: 0.08,
          knockback: 0.55,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.75,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 1.5,
          coolRate: 18,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 46,
          length: 23,
          frontWidth: 26,
          angleOffset: 0,
          xOffset: 10,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),
      createBarrelTurret(
        {
          width: 34,
          length: 6,
          frontWidth: 34,
          angleOffset: 0,
          xOffset: 30,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  pz38t: {
    name: 'Luchs',
    desc: 'Compact tracked tank evolving from Jackal; pairs narrow outer steel treads and a transverse rear muffler with a rounded-front turret, centered main cannon, heat-managed coaxial MG on right-click or alt-fire, and a forward-left bow hull auto cannon.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['vickers'],
    shopCost: 4500,
    cameraZoom: 0.77,
    sides: 4,
    bodyAngleOffset: 0,
    customModel: 'pz38t',
    radiusMultiplier: 1.24,
    speedMultiplier: 0.87,
    turnSpeed: 1.52,
    damageResistance: 0.16,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'pz38t',
      hullTurnSpeed: 1.75,
      hullTurnAccel: 3.8,
      hullTurnDecel: 6.8,
      reverseSpeedMult: 0.67,
      forwardDrag: 3.55,
      lateralDrag: 13.5,
      brakeDrag: 7.5,
      neutralTurnMult: 1.0,
      mobileTurnSpeedMult: 1.19,
      treadGaugeFactor: 0.82
    },
    turrets: [
      // Primary: Centered main cannon (muzzle tip at (14.8 + 21.7) / 25 = 1.46r)
      createBarrelTurret(
        {
          width: 5.8,
          length: 21.7,
          frontWidth: 4.8,
          angleOffset: 0,
          xOffset: 14.8,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 7.5,
          barrelRecoilDecay: 24,
          layer: 0
        },
        {
          damage: 2.15,
          penetration: 1.5,
          bulletSpeed: 1.95,
          bulletSize: 0.65,
          reload: 0.5,
          spread: 0.028,
          recoil: 2.5,
          knockback: 1.35,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.4,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 3.3,
          minRefillSec: 1.65,
          refillSpeed: 1.0
        }
      ),
      // Secondary: Coaxial MG beside the main cannon (right side; muzzle tip at (9.0 + 8.2) / 25 = 0.69r)
      createBarrelTurret(
        {
          width: 3.5,
          length: 8.2,
          frontWidth: 3.1,
          angleOffset: 0,
          xOffset: 9.0,
          yOffset: 2.8,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.2,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.24,
          penetration: 0.46,
          bulletSpeed: 1.54,
          bulletSize: 0.46,
          reload: 0.17,
          spread: 0.155,
          recoil: 0.045,
          knockback: 0.19,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.55,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 3.9,
          coolRate: 23.5,
          overheatLockoutTime: 2.05
        }
      ),
      // Auto Cannon: Bow hull ball-mount auto cannon (front-left glacis at (1.12r, -0.20r))
      createBarrelTurret(
        {
          width: 4.5,
          length: 4.7,
          frontWidth: 4.0,
          angleOffset: 0,
          xOffset: 27.9,
          yOffset: -4.9,
          isAutoTurret: true,
          uncontrolled: true,
          mountOnHull: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.3,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.38,
          penetration: 0.62,
          bulletSpeed: 1.54,
          bulletSize: 0.52,
          reload: 0.86,
          spread: 0.12,
          recoil: 0.055,
          knockback: 0.32,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.95,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 76,
          autoRange: 560,
          autoTurnSpeed: 6.8
        }
      )
    ]
  },

  bt7: {
    name: 'Strela',
    desc: 'High-speed light tracked glass cannon evolving from Jackal; combines a tapered wedge bow and fast Christie treads with a punchy main cannon, heat-managed coaxial MG on right-click or alt-fire, and a rear turret auto MG for kiting.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['vickers'],
    shopCost: 4500,
    cameraZoom: 0.75,
    sides: 4,
    bodyAngleOffset: 0,
    customModel: 'bt7',
    radiusMultiplier: 1.20,
    speedMultiplier: 1.04,
    turnSpeed: 1.65,
    damageResistance: 0.04,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'bt7',
      hullTurnSpeed: 2.05,
      hullTurnAccel: 4.5,
      hullTurnDecel: 7.4,
      reverseSpeedMult: 0.74,
      forwardDrag: 3.35,
      lateralDrag: 13.0,
      brakeDrag: 7.4,
      neutralTurnMult: 1.02,
      mobileTurnSpeedMult: 1.20,
      treadGaugeFactor: 0.80
    },
    turrets: [
      // Primary: High-velocity 45mm cannon (muzzle tip at (14.8 + 23.0) / 25 = 1.51r)
      createBarrelTurret(
        {
          width: 6.0,
          length: 23.0,
          frontWidth: 5.0,
          angleOffset: 0,
          xOffset: 14.8,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 8.2,
          barrelRecoilDecay: 24,
          layer: 0
        },
        {
          damage: 2.55,
          penetration: 1.65,
          bulletSpeed: 2.15,
          bulletSize: 0.66,
          reload: 0.45,
          spread: 0.024,
          recoil: 2.8,
          knockback: 1.45,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.5,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 3.1,
          minRefillSec: 1.55,
          refillSpeed: 1.0
        }
      ),
      // Secondary: Coaxial DT MG beside the 45mm gun (right side; muzzle tip at (9.0 + 8.2) / 25 = 0.69r)
      createBarrelTurret(
        {
          width: 3.4,
          length: 8.2,
          frontWidth: 3.0,
          angleOffset: 0,
          xOffset: 9.0,
          yOffset: 2.7,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.2,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.22,
          penetration: 0.44,
          bulletSpeed: 1.58,
          bulletSize: 0.45,
          reload: 0.16,
          spread: 0.15,
          recoil: 0.04,
          knockback: 0.18,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.55,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 3.7,
          coolRate: 24.5,
          overheatLockoutTime: 1.95
        }
      ),
      // Auto MG: Rear turret ball-mount DT defense MG (angleOffset 180 flips +xOffset to turret rear at (-0.41r, 0))
      createBarrelTurret(
        {
          width: 4.0,
          length: 5.1,
          frontWidth: 3.5,
          angleOffset: 180,
          xOffset: 10.3,
          yOffset: 0,
          isAutoTurret: true,
          uncontrolled: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.0,
          barrelRecoilDecay: 22,
          layer: 1,
          drawAboveTank: true
        },
        {
          damage: 0.30,
          penetration: 0.52,
          bulletSpeed: 1.56,
          bulletSize: 0.48,
          reload: 0.58,
          spread: 0.14,
          recoil: 0.03,
          knockback: 0.22,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.85,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 120,
          autoRange: 540,
          autoTurnSpeed: 7.5
        }
      )
    ]
  },

  m3stuart: {
    name: 'Kestrel',
    desc: 'Nimble light tracked flanker evolving from Jackal; pairs a compact riveted hull and agile treads with a rapid-firing main cannon, heat-managed coaxial MG on right-click or alt-fire, and a front-right bow hull auto MG.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['vickers'],
    shopCost: 4500,
    cameraZoom: 0.77,
    sides: 4,
    bodyAngleOffset: 0,
    customModel: 'm3stuart',
    radiusMultiplier: 1.18,
    speedMultiplier: 0.96,
    turnSpeed: 1.78,
    damageResistance: 0.11,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'm3stuart',
      hullTurnSpeed: 2.18,
      hullTurnAccel: 4.8,
      hullTurnDecel: 7.8,
      reverseSpeedMult: 0.72,
      forwardDrag: 3.5,
      lateralDrag: 13.8,
      brakeDrag: 7.8,
      neutralTurnMult: 1.04,
      mobileTurnSpeedMult: 1.22,
      treadGaugeFactor: 0.81
    },
    turrets: [
      // Primary: Rapid-firing 37mm cannon (muzzle tip at (14.1 + 20.8) / 25 = 1.40r)
      createBarrelTurret(
        {
          width: 5.4,
          length: 20.8,
          frontWidth: 4.5,
          angleOffset: 0,
          xOffset: 14.1,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 6.8,
          barrelRecoilDecay: 26,
          layer: 0
        },
        {
          damage: 1.68,
          penetration: 1.34,
          bulletSpeed: 2.08,
          bulletSize: 0.58,
          reload: 0.35,
          spread: 0.030,
          recoil: 1.85,
          knockback: 1.12,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.3,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 2.25,
          minRefillSec: 1.12,
          refillSpeed: 1.0
        }
      ),
      // Secondary: Coaxial .30 cal MG beside the 37mm gun (right side; muzzle tip at (8.7 + 7.9) / 25 = 0.66r)
      createBarrelTurret(
        {
          width: 3.3,
          length: 7.9,
          frontWidth: 2.9,
          angleOffset: 0,
          xOffset: 8.7,
          yOffset: 2.7,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.1,
          barrelRecoilDecay: 22,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.23,
          penetration: 0.46,
          bulletSpeed: 1.56,
          bulletSize: 0.44,
          reload: 0.145,
          spread: 0.15,
          recoil: 0.04,
          knockback: 0.18,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.55,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 3.5,
          coolRate: 25.0,
          overheatLockoutTime: 1.9
        }
      ),
      // Auto MG: Front-right bow hull ball-mount .30 cal MG (anchored to hull glacis at (1.02r, +0.20r))
      createBarrelTurret(
        {
          width: 4.2,
          length: 4.7,
          frontWidth: 3.7,
          angleOffset: 0,
          xOffset: 25.6,
          yOffset: 5.1,
          isAutoTurret: true,
          uncontrolled: true,
          mountOnHull: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.1,
          barrelRecoilDecay: 22,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.34,
          penetration: 0.56,
          bulletSpeed: 1.55,
          bulletSize: 0.48,
          reload: 0.72,
          spread: 0.12,
          recoil: 0.045,
          knockback: 0.26,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.9,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 78,
          autoRange: 560,
          autoTurnSpeed: 7.4
        }
      )
    ]
  },

  crusader: {
    name: 'Whippet',
    desc: 'A fast cruiser tank from the coastal workshops, built around a low hull and a wide diamond-faceted turret. It carries a long, fast-shooting main cannon paired with a steady coaxial machine gun for close defense on open roads.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['vickers'],
    shopCost: 4500,
    cameraZoom: 0.72,
    sides: 4,
    bodyAngleOffset: 0,
    customModel: 'crusader',
    radiusMultiplier: 1.21,
    speedMultiplier: 1.05,
    turnSpeed: 1.74,
    damageResistance: 0.08,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'crusader',
      hullTurnSpeed: 2.12,
      hullTurnAccel: 4.7,
      hullTurnDecel: 7.7,
      reverseSpeedMult: 0.76,
      forwardDrag: 3.30,
      lateralDrag: 13.4,
      brakeDrag: 7.6,
      neutralTurnMult: 1.04,
      mobileTurnSpeedMult: 1.22,
      treadGaugeFactor: 0.80
    },
    turrets: [
      // Primary: Long high-velocity 6-pdr (57mm) cannon (muzzle tip at (15.16 + 26.0) / 25 = 1.6464r)
      createBarrelTurret(
        {
          width: 5.5,
          length: 26.0,
          frontWidth: 4.7,
          angleOffset: 0,
          xOffset: 15.16,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 8.6,
          barrelRecoilDecay: 24,
          layer: 0
        },
        {
          damage: 2.95,
          penetration: 1.92,
          bulletSpeed: 2.38,
          bulletSize: 0.68,
          reload: 0.48,
          spread: 0.018,
          recoil: 2.9,
          knockback: 1.55,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.75,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 3.05,
          minRefillSec: 1.50,
          refillSpeed: 1.0
        }
      ),
      // Secondary: Coaxial Besa MG beside the 6-pdr (right side; muzzle tip at (9.06 + 9.0) / 25 = 0.7224r)
      createBarrelTurret(
        {
          width: 3.3,
          length: 9.0,
          frontWidth: 2.9,
          angleOffset: 0,
          xOffset: 9.06,
          yOffset: 2.42,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.2,
          barrelRecoilDecay: 21,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.25,
          penetration: 0.48,
          bulletSpeed: 1.62,
          bulletSize: 0.46,
          reload: 0.135,
          spread: 0.14,
          recoil: 0.04,
          knockback: 0.20,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.6,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 3.4,
          coolRate: 25.5,
          overheatLockoutTime: 1.85
        }
      )
    ]
  },

  hago: {
    name: 'Itachi',
    desc: 'A compact tracked scout built for narrow bridges and muddy lanes. It pairs nimble treads and a light turret with a brisk main cannon and two automatic machine guns covering both the bow ahead and the rear flank.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['vickers'],
    shopCost: 4500,
    cameraZoom: 0.77,
    sides: 4,
    bodyAngleOffset: 0,
    customModel: 'hago',
    radiusMultiplier: 1.14,
    speedMultiplier: 0.98,
    turnSpeed: 1.86,
    damageResistance: 0.08,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'hago',
      hullTurnSpeed: 2.26,
      hullTurnAccel: 5.0,
      hullTurnDecel: 8.0,
      reverseSpeedMult: 0.74,
      forwardDrag: 3.45,
      lateralDrag: 14.2,
      brakeDrag: 8.0,
      neutralTurnMult: 1.06,
      mobileTurnSpeedMult: 1.24,
      treadGaugeFactor: 0.78
    },
    turrets: [
      // Primary: 37mm Type 94/98 tank gun (muzzle tip at (13.3 + 19.8) / 25 = 1.32r)
      createBarrelTurret(
        {
          width: 5.4,
          length: 19.8,
          frontWidth: 4.5,
          angleOffset: 0,
          xOffset: 13.3,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 6.8,
          barrelRecoilDecay: 25,
          layer: 0
        },
        {
          damage: 1.92,
          penetration: 1.40,
          bulletSpeed: 1.98,
          bulletSize: 0.60,
          reload: 0.38,
          spread: 0.028,
          recoil: 2.0,
          knockback: 1.20,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.35,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 2.38,
          minRefillSec: 1.18,
          refillSpeed: 1.0
        }
      ),
      // Auto MG 1: Port-front bow hull ball-mount Type 97 MG (anchored to hull glacis at (1.02r, -0.19r))
      createBarrelTurret(
        {
          width: 4.0,
          length: 4.6,
          frontWidth: 3.5,
          angleOffset: 0,
          xOffset: 25.4,
          yOffset: -4.75,
          isAutoTurret: true,
          uncontrolled: true,
          mountOnHull: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.0,
          barrelRecoilDecay: 22,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.34,
          penetration: 0.56,
          bulletSpeed: 1.56,
          bulletSize: 0.47,
          reload: 0.62,
          spread: 0.12,
          recoil: 0.04,
          knockback: 0.24,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.85,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 80,
          autoRange: 560,
          autoTurnSpeed: 7.6
        }
      ),
      // Auto MG 2: Iconic starboard-rear (+135 deg) turret ball-mount Type 97 MG (anchored at (-0.27r, +0.27r))
      createBarrelTurret(
        {
          width: 4.0,
          length: 5.2,
          frontWidth: 3.5,
          angleOffset: 135,
          xOffset: 9.6,
          yOffset: 0,
          isAutoTurret: true,
          uncontrolled: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.0,
          barrelRecoilDecay: 22,
          layer: 1,
          drawAboveTank: true
        },
        {
          damage: 0.33,
          penetration: 0.54,
          bulletSpeed: 1.56,
          bulletSize: 0.47,
          reload: 0.60,
          spread: 0.13,
          recoil: 0.035,
          knockback: 0.24,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.85,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 120,
          autoRange: 540,
          autoTurnSpeed: 7.8
        }
      )
    ]
  },

  pen: {
    name: 'Pen',
    desc: 'Trapper evolution seating a protruding Sprayer-like cylindrical cannon inside its flared trap launcher, alternating rapid support bullets with defensive traps.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['trapper'],
    shopCost: 4500,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 53,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          barrelRecoilAmount: 5.5,
          barrelRecoilDecay: 20
        },
        {
          damage: 0.34,
          penetration: 0.72,
          bulletSpeed: 1.12,
          bulletSize: 0.65,
          reload: 0.78,
          spread: 1.1,
          recoil: 0.18,
          knockback: 0.65,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.5,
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
          overheatLockoutTime: 2.0
        }
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 30,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: true
        },
        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 0.85,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 20,
          fireDelay: 0
        }
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 14,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 30,
          yOffset: 0,
          layer: 0,
          shootsBullet: true,
          playsRecoil: true
        },
        {
          damage: 1.35,
          penetration: 4.3,
          bulletSpeed: 2.15,
          bulletSize: 1.4,
          reload: 0.85,
          spread: 1.4,
          recoil: 0.4,
          knockback: 1.15,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 20,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 5,
          refillSpeed: 1.0,
          isTrap: true
        }
      )
    ]
  },

  mech: {
    name: 'Mech',
    desc: 'Trapper evolution using a bisected launcher with a recessed neck indent to deploy 3-pointed traps crowned with autonomous Auto Turrets that track and fire on nearby threats.',
    reqLevel: 30,
    tier: 2,
    upgradesFrom: ['trapper'],
    shopCost: 4500,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 37,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },
        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 0.92,
          spread: 1.4,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 18,
          fireDelay: 0
        }
      ),
      createBarrelTurret(
        {
          width: 28,
          length: 30,
          frontWidth: 28,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },
        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 0.92,
          spread: 1.4,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 18,
          fireDelay: 0
        }
      ),
      createBarrelTurret(
        {
          width: 28,
          length: 14,
          frontWidth: 42,
          angleOffset: 0,
          xOffset: 35,
          yOffset: 0,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },
        {
          damage: 1.15,
          penetration: 3.7,
          bulletSpeed: 2.1,
          bulletSize: 1.4,
          reload: 0.92,
          spread: 1.4,
          recoil: 0.4,
          knockback: 1.1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 18,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 5,
          refillSpeed: 0.98,
          isTrap: true,
          trapAutoTurret: {
            isAutoTurret: true,
            uncontrolled: true,
            hideMount: false,
            layer: 1,
            mountRadiusScale: 0.36,
            widthScale: 0.42,
            frontWidthScale: 0.42,
            lengthScale: 0.88,
            angleOffset: 0,
            recoilDistance: 2.6,
            maxRecoilRatio: 0.22,
            shotKick: 0,
            turnSpeed: 9.5,
            autoRange: 380,
            autoFov: 360,
            strokeWidth: 2.2,
            damage: 0.19,
            penetration: 0.26,
            bulletSpeed: 0.88,
            bulletRadius: 4.0,
            fireRateTicks: 92,
            lifetime: 1.15
          }
        }
      )
    ]
  }
};
