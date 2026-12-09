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

  dualclock: {
    name: 'Dualclock',
    desc: 'Overclock Tier 5 evolution adopting Overseer\'s dual side spawner layout to command two giant high-durability super-drones simultaneously.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['overclock'],
    shopCost: 2000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.92,
    isDroneClass: true,
    maxDrones: 2,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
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
          maxDrones: 2
        }
      )
    )
  },

  clockdriver: {
    name: 'Clockdriver',
    desc: 'Overclock Tier 5 evolution bearing Overdrive\'s centered Drive square emblem and mounting an autonomous Sentry Auto Turret directly atop its colossal super-drone.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['overclock'],
    shopCost: 2000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.92,
    isDroneClass: true,
    maxDrones: 1,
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
          reload: 4.2,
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
          maxDrones: 1
        }
      )
    ]
  },

  duo: {
    name: 'Duo',
    desc: 'Single Tier 5 evolution pairing two parallel cannons sharing one wide trapezoid base that fire simultaneously.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['single'],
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
  }
};
