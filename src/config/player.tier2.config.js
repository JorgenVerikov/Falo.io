/**
 * FALO SURVIVAL - PLAYER CHASSIS (TIER 2 · EVOLUTION · LEVEL 15)
 */

import { createBarrelTurret } from './weapons.config.js';

export const TIER2_CHASSIS_CONFIG = {
  twin: {
    name: 'Twin',
    desc: 'Mounts two parallel front cannons that alternate shots rapidly, doubling forward bullet volume at slightly lower per-shot damage.',
    reqLevel: 15,
    tier: 1,
    upgradesFrom: ['basic'],
    shopCost: 1500,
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
          damage: 0.65,
          penetration: 0.90,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0.25,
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
          heatPerShot: 5.0,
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
          damage: 0.65,
          penetration: 0.90,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0.25,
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
          heatPerShot: 5.0,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  sniper: {
    name: 'Sniper',
    desc: 'Uses an elongated high-velocity cannon with extended field of view and tight accuracy to hit distant targets at a slower reload pace.',
    reqLevel: 15,
    tier: 1,
    upgradesFrom: ['basic'],
    shopCost: 1500,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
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
          damage: 1.0,
          penetration: 1.5,
          bulletSpeed: 1.75,
          bulletSize: 0.9,
          reload: 1.533,
          spread: 0,
          recoil: 1.5,
          knockback: 1.2,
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
          maxRack: 1,
          refillSpeed: 1.0
        }
      )
    ]
  },

  director: {
    name: 'Director',
    desc: 'Single shorter front spawner deploying up to 6 controllable drones with higher durability, slower reload, reduced movement speed, and slightly wider vision.',
    reqLevel: 15,
    tier: 1,
    upgradesFrom: ['basic'],
    shopCost: 1500,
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

  flank: {
    name: 'Flank Guard',
    desc: 'Three evenly spaced cannons firing in a 120-degree triangle for balanced omnidirectional defense.',
    reqLevel: 15,
    tier: 1,
    upgradesFrom: ['basic'],
    shopCost: 1500,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.12,
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 45,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 1.0,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0.8,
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
          maxRack: 4,
          refillSpeed: 1.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 45,
          frontWidth: 20,
          angleOffset: 120,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 1.0,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0.8,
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
          maxRack: 4,
          refillSpeed: 1.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 45,
          frontWidth: 20,
          angleOffset: -120,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 1.0,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0.8,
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
          maxRack: 4,
          refillSpeed: 1.0
        }
      )
    ]
  },

  machinegun: {
    name: 'Machine Gun',
    desc: 'Fires a rapid, wide-angle spread of bullets from a flared muzzle, trading pinpoint accuracy for high fire rate and noticeable recoil.',
    reqLevel: 15,
    tier: 1,
    upgradesFrom: ['basic'],
    shopCost: 1500,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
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
          bulletSpeed: 1,
          bulletSize: 0.85,
          reload: 0.50,
          spread: 5.5,
          recoil: 0.65,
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
          heatPerShot: 4.5,
          coolRate: 15,
          overheatLockoutTime: 2.5
        }
      )
    ]
  },

  pounder: {
    name: 'Pounder',
    desc: 'Wide heavy cannon firing larger, high-damage, high-penetration shells with reduced bullet speed, stronger recoil, and slower reload.',
    reqLevel: 15,
    tier: 1,
    upgradesFrom: ['basic'],
    shopCost: 1500,
    cameraZoom: 0.83,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 29,
          length: 45,
          frontWidth: 29,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 16
        },

        {
          damage: 2.0,
          penetration: 1.5,
          bulletSpeed: 0.82,
          bulletSize: 1.0,
          reload: 1.25,
          spread: 0.3,
          recoil: 2.5,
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
          refillSpeed: 1.3
        }
      )
    ]
  },

  desmos: {
    name: 'Desmos',
    desc: 'Socketed cannon firing pinpoint bullets along a sinusoidal wave trajectory whose wavelength scales with target distance; right-click (Alt-Fire) flips the wave.',
    reqLevel: 15,
    tier: 1,
    upgradesFrom: ['basic'],
    shopCost: 1500,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 28,
          length: 45,
          frontWidth: 21,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          bulletRadius: 9
        },

        {
          damage: 1.0,
          penetration: 1.0,
          bulletSpeed: 1.0,
          bulletSize: 0.65,
          reload: 1.0,
          spread: 0,
          recoil: 0.5,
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
            minWavelength: 110,
            maxWavelength: 660,
            wavelengthScale: 1.0,
            amplitudeRatio: 0.16,
            minAmplitude: 20,
            maxAmplitude: 86,
            defaultPolarity: 1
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
          width: 26,
          length: 41,
          frontWidth: 26,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false,
          vertices: [
            [16, -13],
            [41, -13],
            [23.5, -0.4]
          ]
        }
      ),

      createBarrelTurret(
        {
          width: 26,
          length: 41,
          frontWidth: 26,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false,
          vertices: [
            [16, 13],
            [41, 13],
            [23.5, 0.4]
          ]
        }
      )
    ]
  },

  trapper: {
    name: 'Trapper',
    desc: 'Launches high-penetration traps that stop in place to form a protective wall; 5-ammo Ready-Rack.',
    reqLevel: 15,
    tier: 1,
    upgradesFrom: ['basic'],
    shopCost: 1500,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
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
          angleOffset: 0,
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

  whirlwind: {
    name: 'Whirlwind',
    desc: 'Circular hull with a spinning center hexagon that deploys 6 orbiting satellites. Hold Left Click to expand their orbit farther out and Right Click to pull them closer (Right Click takes priority if both are held); satellites pass through walls and friendly entities.',
    reqLevel: 15,
    tier: 1,
    upgradesFrom: ['basic'],
    shopCost: 1500,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    isSatelliteClass: true,
    maxDrones: 6,
    bodyEmblem: {
      type: 'polygon',
      sides: 6,
      sizeRatio: 0.48,
      angleOffset: 15,
      color: '#999999',
      stroke: '#666666',
      spinSpeed: 1.65
    },
    satelliteConfig: {
      maxSatellites: 6,
      minOrbitRadius: 58,
      defaultOrbitRadius: 135,
      maxOrbitRadius: 390,
      expandSpeed: 245,
      contractSpeed: 245,
      orbitAngularSpeed: 2.15,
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
          maxDrones: 6,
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

  vickers: {
    name: 'Jackal',
    desc: 'A light tracked tank evolving from Basic Tank with a riveted hull, independent hull steering (W/S throttle, A/D pivot), a rotating turret with rear bustle, an offset main cannon, and a heat-managed coaxial MG on right-click or alt-fire.',
    reqLevel: 15,
    tier: 1,
    upgradesFrom: ['basic'],
    shopCost: 1500,
    cameraZoom: 0.80,
    sides: 4,
    bodyAngleOffset: 0,
    customModel: 'vickers',
    radiusMultiplier: 1.18,
    speedMultiplier: 0.86,
    turnSpeed: 1.55,
    damageResistance: 0.08,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'vickers',
      hullTurnSpeed: 1.85,
      hullTurnAccel: 4.0,
      hullTurnDecel: 7.0,
      reverseSpeedMult: 0.68,
      forwardDrag: 3.6,
      lateralDrag: 13.5,
      brakeDrag: 7.5,
      neutralTurnMult: 1.0,
      mobileTurnSpeedMult: 1.2,
      treadGaugeFactor: 0.82
    },
    turrets: [
      // Primary: Offset main cannon (right side of turret; muzzle tip at (13.4 + 21.8) / 25 = 1.41r)
      createBarrelTurret(
        {
          width: 6.2,
          length: 21.8,
          frontWidth: 5.0,
          angleOffset: 0,
          xOffset: 13.4,
          yOffset: 3.2,
          playsRecoil: true,
          barrelRecoilAmount: 7,
          barrelRecoilDecay: 24,
          layer: 0
        },
        {
          damage: 1.3,
          penetration: 0.9,
          bulletSpeed: 1.55,
          bulletSize: 0.6,
          reload: 0.5,
          spread: 0.04,
          recoil: 2.0,
          knockback: 1.0,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.1,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 2.8,
          minRefillSec: 1.5,
          refillSpeed: 1.0
        }
      ),
      // Secondary: Coaxial Vickers MG (left side of turret; muzzle tip at (11.8 + 10.1) / 25 = 0.88r)
      createBarrelTurret(
        {
          width: 3.6,
          length: 10.1,
          frontWidth: 3.4,
          angleOffset: 0,
          xOffset: 11.8,
          yOffset: -2.7,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.2,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.14,
          penetration: 0.30,
          bulletSpeed: 1.35,
          bulletSize: 0.4,
          reload: 0.20,
          spread: 0.18,
          recoil: 0.03,
          knockback: 0.15,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.4,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 4.2,
          coolRate: 24,
          overheatLockoutTime: 2.0
        }
      )
    ]
  }
};
