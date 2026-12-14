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
  },

  drifter: {
    name: 'Drifter',
    desc: 'Fighter Tier 5 evolution that replaces the front nose cannon with twin side-mounted broadside cannons paired with dual rear propulsion thrusters.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['fighter'],
    shopCost: 2000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.15,
    firingMode: 'alternating',
    turrets: [
      // Right Twin Broadside (+90 deg)
      createBarrelTurret(
        {
          width: 20,
          length: 42,
          frontWidth: 20,
          angleOffset: 90,
          xOffset: 0,
          yOffset: -13
        },
        {
          damage: 0.62,
          penetration: 0.95,
          bulletSpeed: 1.05,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1.0,
          recoil: 0.15,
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
          heatPerShot: 1.25,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 42,
          frontWidth: 20,
          angleOffset: 90,
          xOffset: 0,
          yOffset: 13
        },
        {
          damage: 0.62,
          penetration: 0.95,
          bulletSpeed: 1.05,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1.0,
          recoil: 0.15,
          knockback: 1.0,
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
          heatPerShot: 1.25,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      // Left Twin Broadside (-90 deg)
      createBarrelTurret(
        {
          width: 20,
          length: 42,
          frontWidth: 20,
          angleOffset: -90,
          xOffset: 0,
          yOffset: -13
        },
        {
          damage: 0.62,
          penetration: 0.95,
          bulletSpeed: 1.05,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1.0,
          recoil: 0.15,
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
          heatPerShot: 1.25,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 42,
          frontWidth: 20,
          angleOffset: -90,
          xOffset: 0,
          yOffset: 13
        },
        {
          damage: 0.62,
          penetration: 0.95,
          bulletSpeed: 1.05,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1.0,
          recoil: 0.15,
          knockback: 1.0,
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
          heatPerShot: 1.25,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      // Rear Thrusters (+150 / -150 deg)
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
          damage: 0.22,
          penetration: 0.22,
          bulletSpeed: 1.05,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1.0,
          recoil: 0.95,
          knockback: 0.4,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.6,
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
          damage: 0.22,
          penetration: 0.22,
          bulletSpeed: 1.05,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1.0,
          recoil: 0.95,
          knockback: 0.4,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.6,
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
      )
    ]
  },

  sidewinder: {
    name: 'Sidewinder',
    desc: 'Fighter Tier 5 evolution whose flanking side cannons are replaced by twin heavy Pounder cannons.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['fighter'],
    shopCost: 2000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.14,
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
          heatPerShot: 1.8,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      // Right Side Pounder Cannon (+90 deg)
      createBarrelTurret(
        {
          width: 29,
          length: 45,
          frontWidth: 29,
          angleOffset: 90,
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
          fireDelay: 0.25,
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
      ),
      // Left Side Pounder Cannon (-90 deg)
      createBarrelTurret(
        {
          width: 29,
          length: 45,
          frontWidth: 29,
          angleOffset: -90,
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
          fireDelay: 0.25,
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
      ),
      // Rear Thrusters (+150 / -150 deg)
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
          lifetime: 1.6,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 0.9,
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
          lifetime: 1.6,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 0.9,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  skyfinder: {
    name: 'Skyfinder',
    desc: 'Fighter Tier 5 evolution replacing both side cannons with autonomous flanking Auto Turrets for tracking targets on strafing passes.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['fighter'],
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
          heatPerShot: 1.8,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      // Right Side Auto Turret (+90 deg)
      createBarrelTurret(
        {
          width: 18,
          length: 28,
          frontWidth: 18,
          angleOffset: 90,
          xOffset: 25,
          yOffset: 0,
          isAutoTurret: true,
          mountRadius: 13
        },
        {
          damage: 0.72,
          penetration: 0.95,
          bulletSpeed: 1.15,
          bulletSize: 0.95,
          reload: 1.05,
          spread: 0.45,
          recoil: 0.12,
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
          heatPerShot: 1.4,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 190,
          autoRange: 760
        }
      ),
      // Left Side Auto Turret (-90 deg)
      createBarrelTurret(
        {
          width: 18,
          length: 28,
          frontWidth: 18,
          angleOffset: -90,
          xOffset: 25,
          yOffset: 0,
          isAutoTurret: true,
          mountRadius: 13
        },
        {
          damage: 0.72,
          penetration: 0.95,
          bulletSpeed: 1.15,
          bulletSize: 0.95,
          reload: 1.05,
          spread: 0.45,
          recoil: 0.12,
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
          heatPerShot: 1.4,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 190,
          autoRange: 760
        }
      ),
      // Rear Thrusters (+150 / -150 deg)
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
          lifetime: 1.6,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 0.9,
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
          lifetime: 1.6,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 0.9,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  interceptor: {
    name: 'Interceptor',
    desc: 'Booster Tier 5 evolution pairing twin alternating front cannons with Booster\'s four rear propulsion thrusters for high-speed pursuit firepower.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['booster'],
    shopCost: 2000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.15,
    firingMode: 'alternating',
    turrets: [
      // Front Twin Cannons (0 deg)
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
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1.0,
          recoil: 0.35,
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
          heatPerShot: 1.2,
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
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1.0,
          recoil: 0.35,
          knockback: 1.0,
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
          heatPerShot: 1.2,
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
          spread: 1.0,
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
          spread: 1.0,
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
          spread: 1.0,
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
          spread: 1.0,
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
      )
    ]
  },

  foredriver: {
    name: 'Foredriver',
    desc: 'Foreman and Overdrive Tier 5 evolution with two opposing enlarged spawners, Overdrive\'s centered Drive square emblem, and autonomous Sentry Auto Turrets mounted directly atop its 5 colossal super-drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['foreman', 'overdrive'],
    shopCost: 2000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.92,
    isDroneClass: true,
    maxDrones: 5,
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
        autoRange: 540,
        autoFov: 360,
        strokeWidth: 2.6
      }
    },
    minionBulletProfile: {
      shape: 'circle',
      sides: 0,
      angleOffset: 0,
      spinSpeed: 0,
      damage: 0.55,
      penetration: 0.65,
      bulletSpeed: 0.95,
      fireRateTicks: 65,
      radius: 6.5,
      lifetime: 1.5
    },
    turrets: [90, -90].map(angleOffset =>
      createBarrelTurret(
        {
          width: 42,
          length: 39,
          frontWidth: 56,
          angleOffset,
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
          maxDrones: 5
        }
      )
    )
  },

  duo: {
    name: 'Duo',
    desc: 'Single Tier 5 evolution pairing two parallel cannons sharing one wide trapezoid base that fire simultaneously.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['single', 'twin'],
    shopCost: 2000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [
      createBarrelTurret(
        {
          width: 18,
          length: 45,
          frontWidth: 18,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -11,
          barrelRecoilAmount: 6.5
        },
        {
          damage: 0.72,
          penetration: 1.08,
          bulletSpeed: 1.18,
          bulletSize: 0.95,
          reload: 0.78,
          spread: 0.45,
          recoil: 0.65,
          knockback: 0.95,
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
          maxRack: 4,
          refillSpeed: 1.65,
          minRefillSec: 0.45
        }
      ),
      createBarrelTurret(
        {
          width: 18,
          length: 45,
          frontWidth: 18,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 11,
          barrelRecoilAmount: 6.5
        },
        {
          damage: 0.72,
          penetration: 1.08,
          bulletSpeed: 1.18,
          bulletSize: 0.95,
          reload: 0.78,
          spread: 0.45,
          recoil: 0.65,
          knockback: 0.95,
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
          maxRack: 4,
          refillSpeed: 1.65,
          minRefillSec: 0.45
        }
      ),
      createBarrelTurret(
        {
          width: 50,
          length: 30,
          frontWidth: 40,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  benttriple: {
    name: 'Bent Triple',
    desc: 'Three Triple Shot barrel fans spaced 120 degrees apart firing nine bullets simultaneously with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['bentdouble', 'tripletwin'],
    shopCost: 2000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [0, 120, -120].flatMap(baseAngle => [
      createBarrelTurret(
        {
          width: 20,
          length: 44,
          frontWidth: 20,
          angleOffset: baseAngle - 25,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.60,
          penetration: 0.90,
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
          length: 44,
          frontWidth: 20,
          angleOffset: baseAngle + 25,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.60,
          penetration: 0.90,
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
          length: 50,
          frontWidth: 20,
          angleOffset: baseAngle,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.60,
          penetration: 0.90,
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
      )
    ])
  },

  doubletriplet: {
    name: 'Double Triplet',
    desc: 'Dual opposing Triplet assemblies mounted front and back, firing concentrated alternating streams in both directions with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['triplet'],
    shopCost: 2000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 180].flatMap(baseAngle => [
      createBarrelTurret(
        {
          width: 20,
          length: 44,
          frontWidth: 20,
          angleOffset: baseAngle,
          xOffset: 0,
          yOffset: -12
        },
        {
          damage: 0.62,
          penetration: 0.78,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 0.95,
          spread: 1.0,
          recoil: 0,
          knockback: 0.95,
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
          width: 20,
          length: 44,
          frontWidth: 20,
          angleOffset: baseAngle,
          xOffset: 0,
          yOffset: 12
        },
        {
          damage: 0.62,
          penetration: 0.78,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 0.95,
          spread: 1.0,
          recoil: 0,
          knockback: 0.95,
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
          width: 20,
          length: 50,
          frontWidth: 20,
          angleOffset: baseAngle,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.62,
          penetration: 0.78,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 0.95,
          spread: 1.0,
          recoil: 0,
          knockback: 0.95,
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
      )
    ])
  },

  condor: {
    name: 'Condor',
    desc: 'Eagle Tier 5 evolution upgrading the front right-click cannon to a heavy Destroyer bore while replacing the center rear thruster with a Pounder cannon flanked by two angled propulsion thrusters on left-click or Autofire (E).',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['eagle'],
    shopCost: 2000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.07,
    firingMode: 'alternating',
    secondaryAutoFire: false,
    turrets: [
      // Front Destroyer Cannon (Right-Click)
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
          bulletSpeed: 0.72,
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
          refillSpeed: 1.25,
          fireTrigger: 'secondary'
        }
      ),

      // Rear Left Angled Thruster (+155 deg, Left-Click / Autofire)
      createBarrelTurret(
        {
          width: 20,
          length: 37,
          frontWidth: 20,
          angleOffset: 155,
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
          recoil: 0.72,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.5,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 0.75,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          fireTrigger: 'primary'
        }
      ),

      // Rear Right Angled Thruster (-155 deg, Left-Click / Autofire)
      createBarrelTurret(
        {
          width: 20,
          length: 37,
          frontWidth: 20,
          angleOffset: -155,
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
          recoil: 0.72,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.5,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 0.75,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          fireTrigger: 'primary'
        }
      ),

      // Rear Center Pounder Propulsion Cannon (180 deg, Left-Click / Autofire)
      createBarrelTurret(
        {
          width: 29,
          length: 45,
          frontWidth: 29,
          angleOffset: 180,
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
          recoil: 2.4,
          knockback: 1.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.5,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.15,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          fireTrigger: 'primary'
        }
      )
    ]
  },

  autotripleflank: {
    name: 'Auto Triple Flank',
    searchAliases: ['auto triple twin', 'autotripletwin'],
    desc: 'Triple Flank crowned with a free-rotating top Auto Turret that tracks nearby threats automatically or obeys Override (R), while three 120-degree twin pairs fire alternating zero-recoil volleys.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['tripletwin', 'autotwinflank'],
    shopCost: 2000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[0, 120, -120].flatMap(baseAngle => [
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset: -13
          },
          {
            damage: 0.62,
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
            heatPerShot: 1.65,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        ),
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset: 13
          },
          {
            damage: 0.62,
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
            heatPerShot: 1.65,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ]),
      createBarrelTurret(
        {
          width: 15,
          length: 26,
          frontWidth: 15,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          isAutoTurret: true,
          uncontrolled: true,
          mountRadius: 11
        },
        {
          damage: 0.48,
          penetration: 0.85,
          bulletSpeed: 1.15,
          bulletSize: 0.80,
          reload: 0.88,
          spread: 0.5,
          recoil: 0.06,
          knockback: 0.78,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 820
        }
      )
    ]
  },

  auto7: {
    name: 'Auto 7',
    desc: 'Seven evenly spaced side-mounted automatic turrets around a continuously spinning hull that track nearby targets independently or steer manually on command.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['auto5'],
    shopCost: 2000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.12,
    alwaysAutoSpin: true,
    autoSpinSpeed: 0.55,
    turrets: Array.from({ length: 7 }, (_, idx) =>
      createBarrelTurret(
        {
          width: 13.5,
          length: 25,
          frontWidth: 13.5,
          angleOffset: (idx * 360) / 7,
          xOffset: 25,
          yOffset: 0,
          isAutoTurret: true,
          mountRadius: 9.5
        },
        {
          damage: 0.38,
          penetration: 0.50,
          bulletSpeed: 1.22,
          bulletSize: 0.95,
          reload: 0.88,
          spread: 0.5,
          recoil: 0.12,
          knockback: 0.78,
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
          heatPerShot: 1.15,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 165
        }
      )
    )
  },

  tyrant: {
    name: 'Tyrant',
    desc: 'Overlord and Overdrive Tier 5 evolution pairing four symmetrical Drone Spawners with a centered Drive square emblem so all 12 controllable drones mount autonomous Sentry Auto Turrets.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['overlord', 'overdrive'],
    shopCost: 2000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 12,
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
    turrets: [0, 90, 180, 270].map(angleOffset =>
      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 35,
          angleOffset,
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
          maxDrones: 12
        }
      )
    )
  },

  autooverlord: {
    name: 'Auto Overlord',
    desc: 'Overlord crowned with an uncontrolled, free-rotating top Auto Turret that sweeps nearby enemies and shapes while all four spawners maintain 12 controllable drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['overlord', 'autooverseer'],
    shopCost: 2000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 12,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    turrets: [
      ...[0, 90, 180, 270].map(angleOffset =>
        createBarrelTurret(
          {
            width: 20,
            length: 35,
            frontWidth: 35,
            angleOffset,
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
            maxDrones: 12
          }
        )
      ),
      createBarrelTurret(
        {
          width: 15,
          length: 26,
          frontWidth: 15,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          isAutoTurret: true,
          uncontrolled: true,
          mountRadius: 12
        },
        {
          damage: 0.38,
          penetration: 0.90,
          bulletSpeed: 1.2,
          bulletSize: 0.95,
          reload: 0.85,
          spread: 0.5,
          recoil: 0.06,
          knockback: 0.85,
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
          heatPerShot: 1.2,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 860
        }
      )
    ]
  },

  overczar: {
    name: 'Overczar',
    desc: 'Overlord Tier 5 evolution expanding the hull ring to six equidistant Drone Spawners that rapidly replenish up to 16 controllable drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['overlord'],
    shopCost: 2000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 16,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    turrets: [0, 60, 120, 180, 240, 300].map(angleOffset =>
      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 38,
          angleOffset,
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
          maxDrones: 16
        }
      )
    )
  },

  general: {
    name: 'General',
    desc: 'Overlord and Commander Tier 5 evolution combining Overlord\'s four cardinal Drone Spawners (up to 12 heavy drones) with four diagonal Swarm Spawners interleaved between them.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['overlord', 'commander'],
    shopCost: 2000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    unlimitedDrones: true,
    firingMode: 'alternating',
    maxDrones: 96,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    turrets: [
      ...[45, 135, 225, 315].map((angleOffset, idx) =>
        createBarrelTurret(
          {
            width: 21,
            length: 38,
            frontWidth: 13,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            isAutoDrone: false
          },
          {
            damage: 0.18,
            penetration: 0.85,
            bulletSpeed: 1.45,
            bulletSize: 0.62,
            reload: 0.51,
            spread: 0.24,
            recoil: 0,
            knockback: 0.5,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 1.5,
            fireDelay: idx / 4
          },
          {
            type: 'DRONE_SPAWNER',
            maxDrones: 96,
            maxDronesForType: 84,
            droneGroup: 'swarm',
            isAutoDrone: false,
            manualDroneSpawn: true,
            droneLifetimePenScale: 0.16,
            droneOptions: {
              passiveForwardDrift: true
            }
          }
        )
      ),
      ...[0, 90, 180, 270].map(angleOffset =>
        createBarrelTurret(
          {
            width: 20,
            length: 35,
            frontWidth: 35,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            isAutoDrone: false
          },
          {
            damage: 0.70,
            penetration: 2.0,
            bulletSpeed: 0.8,
            bulletSize: 1.2,
            reload: 2.7,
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
            maxDrones: 96,
            maxDronesForType: 12,
            droneGroup: 'heavy',
            isAutoDrone: false,
            manualDroneSpawn: false,
            droneOptions: {
              passiveForwardDrift: false
            }
          }
        )
      )
    ]
  },

  spectre: {
    name: 'Spectre',
    desc: 'Overlord and Banshee Tier 5 evolution interleaving five equidistant Drone Spawners (up to 12 controllable drones) with five perimeter Auto Turrets around a slowly spinning hull.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['overlord', 'banshee'],
    shopCost: 2000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.04,
    alwaysAutoSpin: true,
    autoSpinSpeed: 0.55,
    isDroneClass: true,
    maxDrones: 12,
    statLabelOverrides: {
      shellSpeed: 'Weapon Speed',
      shellPenetration: 'Weapon Penetration',
      shellDamage: 'Weapon Damage',
      reloadSpeed: 'Weapon Reload'
    },
    turrets: [
      ...[36, 108, 180, 252, 324].map(angleOffset =>
        createBarrelTurret(
          {
            width: 14,
            length: 25,
            frontWidth: 14,
            angleOffset,
            xOffset: 25,
            yOffset: 0,
            isAutoTurret: true,
            uncontrolled: true,
            mountRadius: 10
          },
          {
            damage: 0.42,
            penetration: 0.50,
            bulletSpeed: 1.2,
            bulletSize: 0.95,
            reload: 0.95,
            spread: 0.5,
            recoil: 0.10,
            knockback: 0.75,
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
            heatPerShot: 1.8,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            autoFov: 170
          }
        )
      ),
      ...[0, 72, 144, 216, 288].map(angleOffset =>
        createBarrelTurret(
          {
            width: 20,
            length: 35,
            frontWidth: 35,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            isAutoDrone: false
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
            maxDrones: 12,
            isAutoDrone: false
          }
        )
      )
    ]
  },

  headsman: {
    name: 'Headsman',
    desc: 'Overlord and Foreman Tier 5 evolution mounting four massively enlarged cardinal Drone Spawners that rapidly replenish up to 5 colossal, high-durability super-drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['overlord', 'foreman'],
    shopCost: 2000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.92,
    isDroneClass: true,
    maxDrones: 5,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    turrets: [0, 90, 180, 270].map(angleOffset =>
      createBarrelTurret(
        {
          width: 42,
          length: 39,
          frontWidth: 56,
          angleOffset,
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
          maxDrones: 5
        }
      )
    )
  },

  conveyor: {
    name: 'Conveyor',
    desc: 'Carrier Tier 5 evolution keeping the three-spawner Carrier front layout and adding two outer side-mounted Swarm Spawners angled slightly forward for continuous alternating five-lane streams.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['carrier'],
    shopCost: 2000,
    cameraZoom: 0.70,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    unlimitedDrones: true,
    manualDroneSpawn: true,
    firingMode: 'alternating',
    maxDrones: 110,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    droneOptions: {
      passiveForwardDrift: true
    },
    turrets: [
      { angleOffset: -58, yOffset: -9, fireDelay: 0.6 },
      { angleOffset: -28, yOffset: -4.5, fireDelay: 0.2 },
      { angleOffset: 0, yOffset: 0, fireDelay: 0 },
      { angleOffset: 28, yOffset: 4.5, fireDelay: 0.4 },
      { angleOffset: 58, yOffset: 9, fireDelay: 0.8 }
    ].map(({ angleOffset, yOffset, fireDelay }) =>
      createBarrelTurret(
        {
          width: 21,
          length: 38,
          frontWidth: 13,
          angleOffset,
          xOffset: 0,
          yOffset,
          isAutoDrone: false
        },
        {
          damage: 0.18,
          penetration: 0.85,
          bulletSpeed: 1.45,
          bulletSize: 0.62,
          reload: 0.63,
          spread: 0.26,
          recoil: 0,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.5,
          fireDelay
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 110,
          isAutoDrone: false,
          manualDroneSpawn: true,
          droneLifetimePenScale: 0.16
        }
      )
    )
  },

  warship: {
    name: 'Warship',
    desc: 'Battleship Tier 5 evolution doubling the hull to four paired mini-spawner arrays on every side, streaming eight rapid lanes of half-manual and half-auto-guided Swarm Drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['battleship'],
    shopCost: 2000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    unlimitedDrones: true,
    maxDrones: 72,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    turrets: [0, 90, 180, -90].flatMap(angleOffset =>
      [
        { yOffset: -10, isAutoDrone: false },
        { yOffset: 10, isAutoDrone: true }
      ].map(({ yOffset, isAutoDrone }) =>
        createBarrelTurret(
          {
            width: 24,
            length: 37,
            frontWidth: 14,
            angleOffset,
            xOffset: 0,
            yOffset,
            isAutoDrone
          },
          {
            damage: 0.15,
            penetration: 1.0,
            bulletSpeed: 1.2,
            bulletSize: 0.65,
            reload: 0.65,
            spread: 0.2,
            recoil: 0,
            knockback: 0.5,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 4.2,
            fireDelay: 0
          },
          {
            type: 'DRONE_SPAWNER',
            maxDrones: 72,
            isAutoDrone
          }
        )
      )
    )
  },

  kingpin: {
    name: 'Kingpin',
    desc: 'Overlord and Overtrapper Tier 5 evolution pairing a front Trap launcher with three Overlord Drone Spawners on the sides and rear maintaining up to 9 controllable drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['overlord', 'overtrapper'],
    shopCost: 2000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 9,
    statLabelOverrides: {
      shellSpeed: 'Weapon Speed',
      shellPenetration: 'Weapon Penetration',
      shellDamage: 'Weapon Damage',
      reloadSpeed: 'Weapon Reload'
    },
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
          reload: 0.72,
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
          damage: 1.45,
          penetration: 4.8,
          bulletSpeed: 2.2,
          bulletSize: 1.45,
          reload: 0.72,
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
      ),
      ...[90, 180, -90].map(angleOffset =>
        createBarrelTurret(
          {
            width: 20,
            length: 35,
            frontWidth: 35,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            isAutoDrone: false
          },
          {
            damage: 0.70,
            penetration: 2.0,
            bulletSpeed: 0.85,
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
            maxDrones: 9,
            isAutoDrone: false
          }
        )
      )
    ]
  },

  despot: {
    name: 'Despot',
    desc: 'Overlord and Overgunner Tier 5 evolution pairing front Half Gunner cannons with three Overlord Drone Spawners on the sides and rear maintaining up to 9 controllable drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['overlord', 'overgunner'],
    shopCost: 2000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 9,
    firingMode: 'alternating',
    statLabelOverrides: {
      shellSpeed: 'Weapon Speed',
      shellPenetration: 'Weapon Penetration',
      shellDamage: 'Weapon Damage',
      reloadSpeed: 'Weapon Reload'
    },
    turrets: [
      // Front Half Gunner cannons (drawn beneath rectangular base)
      createBarrelTurret(
        {
          width: 9,
          length: 44,
          frontWidth: 9,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -6.5,
          layer: -1
        },
        {
          damage: 0.58,
          penetration: 0.85,
          bulletSpeed: 1.28,
          bulletSize: 0.90,
          reload: 1.0,
          spread: 1.1,
          recoil: 0.15,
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
          heatPerShot: 2.1,
          coolRate: 16.5,
          overheatLockoutTime: 2.0
        }
      ),
      createBarrelTurret(
        {
          width: 9,
          length: 44,
          frontWidth: 9,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 6.5,
          layer: -1
        },
        {
          damage: 0.58,
          penetration: 0.85,
          bulletSpeed: 1.28,
          bulletSize: 0.90,
          reload: 1.0,
          spread: 1.1,
          recoil: 0.15,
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
          heatPerShot: 2.1,
          coolRate: 16.5,
          overheatLockoutTime: 2.0
        }
      ),
      // Half Gunner rectangular front base
      createBarrelTurret(
        {
          width: 28,
          length: 30,
          frontWidth: 28,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),
      ...[90, 180, -90].map(angleOffset =>
        createBarrelTurret(
          {
            width: 20,
            length: 35,
            frontWidth: 35,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            isAutoDrone: false
          },
          {
            damage: 0.70,
            penetration: 2.0,
            bulletSpeed: 0.85,
            bulletSize: 1.2,
            reload: 2.4,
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
            maxDrones: 9,
            isAutoDrone: false
          }
        )
      )
    ]
  },

  heat: {
    name: 'Heat',
    desc: 'Dual and Gunner Tier 5 evolution mounting four Gunner-arranged pairs of stacked Hunter-style barrels that fire alternating high-velocity two-round bursts with extended Sniper vision.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['dual', 'gunner'],
    shopCost: 2000,
    cameraZoom: 0.74,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { tipWidth: 8, tipLength: 35, sleeveWidth: 11, sleeveLength: 30, yOffset: -17, baseDelay: 0.25 },
        { tipWidth: 8, tipLength: 35, sleeveWidth: 11, sleeveLength: 30, yOffset: 17, baseDelay: 0.75 },
        { tipWidth: 8.5, tipLength: 42, sleeveWidth: 12, sleeveLength: 36, yOffset: -9, baseDelay: 0 },
        { tipWidth: 8.5, tipLength: 42, sleeveWidth: 12, sleeveLength: 36, yOffset: 9, baseDelay: 0.50 }
      ].flatMap(({ tipWidth, tipLength, sleeveWidth, sleeveLength, yOffset, baseDelay }) => [
        // Longer thin lead barrel (drawn beneath sleeve)
        createBarrelTurret(
          {
            width: tipWidth,
            length: tipLength,
            frontWidth: tipWidth,
            angleOffset: 0,
            xOffset: 0,
            yOffset,
            layer: -1
          },
          {
            damage: 0.42,
            penetration: 0.78,
            bulletSpeed: 1.42,
            bulletSize: 0.92,
            reload: 1.45,
            spread: 0.7,
            recoil: 0.10,
            knockback: 0.70,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.3,
            fireDelay: baseDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.6,
            coolRate: 17.5,
            overheatLockoutTime: 2.0
          }
        ),
        // Shorter wider follow-up sleeve barrel
        createBarrelTurret(
          {
            width: sleeveWidth,
            length: sleeveLength,
            frontWidth: sleeveWidth,
            angleOffset: 0,
            xOffset: 0,
            yOffset,
            layer: 0
          },
          {
            damage: 0.52,
            penetration: 0.92,
            bulletSpeed: 1.42,
            bulletSize: 0.95,
            reload: 1.45,
            spread: 0.35,
            recoil: 0.12,
            knockback: 0.80,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.3,
            fireDelay: baseDelay + 0.05,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.6,
            coolRate: 17.5,
            overheatLockoutTime: 2.0
          }
        )
      ])
    ]
  }
};



