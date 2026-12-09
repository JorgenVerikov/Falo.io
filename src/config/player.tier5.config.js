/**
 * FALO SURVIVAL - PLAYER CHASSIS (TIER 5 · OVERDRIVE · LEVEL 60)
 */

import { createBarrelTurret } from './weapons.config.js';

export const TIER5_CHASSIS_CONFIG = {
  quadflank: {
    name: 'Quad Flank',
    desc: 'Four pairs of twin cannons spaced 90 degrees apart firing alternating left-right volleys in every cardinal direction with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['tripletwin', 'octotank', 'twinflank'],
    shopCost: 2000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      // Front twin pair (0 deg)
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
          damage: 0.62,
          penetration: 0.95,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1.0,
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
          heatPerShot: 1.35,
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
          damage: 0.62,
          penetration: 0.95,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1.0,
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
          heatPerShot: 1.35,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      // Right twin pair (90 deg)
      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 90,
          xOffset: 0,
          yOffset: -13
        },
        {
          damage: 0.62,
          penetration: 0.95,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1.0,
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
          heatPerShot: 1.35,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 90,
          xOffset: 0,
          yOffset: 13
        },
        {
          damage: 0.62,
          penetration: 0.95,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1.0,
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
          heatPerShot: 1.35,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      // Rear twin pair (180 deg)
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
          damage: 0.62,
          penetration: 0.95,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1.0,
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
          heatPerShot: 1.35,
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
          damage: 0.62,
          penetration: 0.95,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1.0,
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
          heatPerShot: 1.35,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      // Left twin pair (-90 deg)
      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: -90,
          xOffset: 0,
          yOffset: -13
        },
        {
          damage: 0.62,
          penetration: 0.95,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1.0,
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
          heatPerShot: 1.35,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: -90,
          xOffset: 0,
          yOffset: 13
        },
        {
          damage: 0.62,
          penetration: 0.95,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1.0,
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
          heatPerShot: 1.35,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  autobooster: {
    name: 'Auto Booster',
    desc: 'Booster crowned with an uncontrolled, free-rotating top Auto Turret that farms shapes and pressures nearby targets while retaining full quad-thruster propulsion.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['booster', 'autotriangle'],
    shopCost: 2000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.15,
    firingMode: 'alternating',
    turrets: [
      // Front Main Cannon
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
          spread: 1,
          recoil: 0.7,
          knockback: 1.0,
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
          heatPerShot: 1.8,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      // Rear Outer Thruster 1 (+135 deg)
      createBarrelTurret(
        {
          width: 20,
          length: 36,
          frontWidth: 20,
          angleOffset: 135,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.3,
          penetration: 0.25,
          bulletSpeed: 1.1,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1,
          recoil: 1.15,
          knockback: 0.2,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.5,
          fireDelay: 0.0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 0.85,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      // Rear Outer Thruster 2 (-135 deg)
      createBarrelTurret(
        {
          width: 20,
          length: 36,
          frontWidth: 20,
          angleOffset: -135,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.3,
          penetration: 0.25,
          bulletSpeed: 1.1,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1,
          recoil: 1.15,
          knockback: 0.2,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.5,
          fireDelay: 0.0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 0.85,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      // Rear Inner Thruster 1 (+150 deg)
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
          damage: 0.3,
          penetration: 0.25,
          bulletSpeed: 1.1,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1,
          recoil: 1.15,
          knockback: 0.2,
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
          heatPerShot: 0.85,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      // Rear Inner Thruster 2 (-150 deg)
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
          damage: 0.3,
          penetration: 0.25,
          bulletSpeed: 1.1,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1,
          recoil: 1.15,
          knockback: 0.2,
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
          heatPerShot: 0.85,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      // Top-mounted Uncontrolled Auto Turret
      createBarrelTurret(
        {
          width: 15,
          length: 27,
          frontWidth: 15,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          isAutoTurret: true,
          uncontrolled: true,
          mountRadius: 12
        },
        {
          damage: 0.50,
          penetration: 0.95,
          bulletSpeed: 1.25,
          bulletSize: 0.85,
          reload: 0.85,
          spread: 0.45,
          recoil: 0.06,
          knockback: 0.85,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.8,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 0.8,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 760
        }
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
