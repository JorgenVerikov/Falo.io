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
    upgradesFrom: ['tripletwin', 'octotank', 'twinflank', 'doubleflanktwin'],
    shopCost: 28000,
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

  hewntriple: {
    name: 'Hewn Triple',
    desc: 'Triple Flank and Hewn Double Tier 5 evolution adding four angled thruster cannons tucked at ±75 and ±165 degrees beneath three 120-degree Twin manifolds for forward-surging three-way firepower.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['tripletwin', 'hewndouble'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      // Four angled thruster cannons tucked underneath the Twin manifolds (layer -1)
      ...[
        { angleOffset: 75, fireDelay: 0.5, recoil: 0.2 },
        { angleOffset: -75, fireDelay: 0.5, recoil: 0.2 },
        { angleOffset: 165, fireDelay: 0, recoil: 0.85 },
        { angleOffset: -165, fireDelay: 0, recoil: 0.85 }
      ].map(({ angleOffset, fireDelay, recoil }) =>
        createBarrelTurret(
          {
            width: 20,
            length: 46,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: -1
          },
          {
            damage: 0.62,
            penetration: 0.95,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 1.0,
            spread: 1,
            recoil,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3,
            fireDelay,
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
      ),
      // Three symmetrical Twin assemblies spaced 120 degrees apart (layer 0)
      ...[0, 120, -120].flatMap(baseAngle => [
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset: -13,
            layer: 0
          },
          {
            damage: 0.62,
            penetration: 0.95,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 1.0,
            spread: 1,
            recoil: 0.35,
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
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset: 13,
            layer: 0
          },
          {
            damage: 0.62,
            penetration: 0.95,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 1.0,
            spread: 1,
            recoil: 0.35,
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
      ])
    ]
  },

  triplegunner: {
    name: 'Triple Gunner',
    desc: 'Triple Flank and Double Gunner Tier 5 evolution mounting three radial four-barrel Gunner batteries spaced 120 degrees apart to pour rapid twelve-barrel high-velocity streams in three directions with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['tripletwin', 'doublegunner'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 120, -120].flatMap(baseAngle =>
      [
        { width: 11, length: 30, yOffset: -17, fireDelay: 0 },
        { width: 11, length: 30, yOffset: 17, fireDelay: 0.25 },
        { width: 12, length: 36, yOffset: -9, fireDelay: 0.5 },
        { width: 12, length: 36, yOffset: 9, fireDelay: 0.75 }
      ].map(({ width, length, yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width,
            length,
            frontWidth: width,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset
          },
          {
            damage: 0.48,
            penetration: 0.54,
            bulletSpeed: 1.12,
            bulletSize: 0.85,
            reload: 0.98,
            spread: 1.8,
            recoil: 0,
            knockback: 0.55,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay,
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
      )
    )
  },

  skewndouble: {
    name: 'Skewn Double',
    desc: 'Hewn Double Tier 5 evolution doubling the rear-angled thruster bank with a wider outer pair at ±125 degrees alongside the inner ±145 degree pair for intensified forward propulsion surge.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['hewndouble'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: 125, length: 46, layer: -2, fireDelay: 0.5, recoil: 0.82 },
        { angleOffset: -125, length: 46, layer: -2, fireDelay: 0, recoil: 0.82 },
        { angleOffset: 145, length: 48, layer: -1, fireDelay: 0, recoil: 0.88 },
        { angleOffset: -145, length: 48, layer: -1, fireDelay: 0.5, recoil: 0.88 }
      ].map(({ angleOffset, length, layer, fireDelay, recoil }) =>
        createBarrelTurret(
          {
            width: 20,
            length,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer
          },
          {
            damage: 0.62,
            penetration: 0.95,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 1.0,
            spread: 1,
            recoil,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3,
            fireDelay,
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
      ),
      ...[
        { angleOffset: 0, yOffset: 13, fireDelay: 0 },
        { angleOffset: 0, yOffset: -13, fireDelay: 0.5 },
        { angleOffset: 180, yOffset: 13, fireDelay: 0 },
        { angleOffset: 180, yOffset: -13, fireDelay: 0.5 }
      ].map(({ angleOffset, yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset,
            layer: 0
          },
          {
            damage: 0.62,
            penetration: 0.95,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 1.0,
            spread: 1,
            recoil: 0.38,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3,
            fireDelay,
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
      )
    ]
  },

  autohewndouble: {
    name: 'Auto-Hewn Twin Flank',
    searchAliases: ['auto hewn double', 'auto-hewn double', 'autohewndouble', 'auto hewn twin flank'],
    desc: 'Hewn Double crowned with a free-rotating top Auto Turret that tracks nearby threats automatically or obeys Override (R), while keeping rear-angled thruster barrels for forward momentum.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['hewndouble', 'autotwinflank'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: 140, fireDelay: 0, recoil: 0.92 },
        { angleOffset: -140, fireDelay: 0.5, recoil: 0.92 }
      ].map(({ angleOffset, fireDelay, recoil }) =>
        createBarrelTurret(
          {
            width: 20,
            length: 46,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: -1
          },
          {
            damage: 0.64,
            penetration: 0.96,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 1.0,
            spread: 1,
            recoil,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3,
            fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.5,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ),
      ...[
        { angleOffset: 0, yOffset: 13, fireDelay: 0 },
        { angleOffset: 0, yOffset: -13, fireDelay: 0.5 },
        { angleOffset: 180, yOffset: 13, fireDelay: 0 },
        { angleOffset: 180, yOffset: -13, fireDelay: 0.5 }
      ].map(({ angleOffset, yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset,
            layer: 0
          },
          {
            damage: 0.64,
            penetration: 0.96,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 1.0,
            spread: 1,
            recoil: 0.4,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3,
            fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.5,
            coolRate: 16,
            overheatLockoutTime: 2.0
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
          mountRadius: 11
        },
        {
          damage: 0.50,
          penetration: 0.88,
          bulletSpeed: 1.15,
          bulletSize: 0.80,
          reload: 0.88,
          spread: 0.5,
          recoil: 0.06,
          knockback: 0.78,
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
          heatPerShot: 2.2,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  cleft: {
    name: 'Cleft',
    desc: 'Hewn Double Tier 5 evolution mirroring angled ±40 degree thruster barrels onto the front Twin face alongside the rear ±140 degree pair, neutralizing net recoil into balanced eight-barrel opposing wedges.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['hewndouble', 'bentdouble'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: 40, fireDelay: 0 },
        { angleOffset: -40, fireDelay: 0.5 },
        { angleOffset: 140, fireDelay: 0.5 },
        { angleOffset: -140, fireDelay: 0 }
      ].map(({ angleOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length: 46,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: -1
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
            fireDelay,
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
      ),
      ...[
        { angleOffset: 0, yOffset: 13, fireDelay: 0 },
        { angleOffset: 0, yOffset: -13, fireDelay: 0.5 },
        { angleOffset: 180, yOffset: 13, fireDelay: 0 },
        { angleOffset: 180, yOffset: -13, fireDelay: 0.5 }
      ].map(({ angleOffset, yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset,
            layer: 0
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
            fireDelay,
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
      )
    ]
  },

  hewnflankdouble: {
    name: 'Hewn Flank Double',
    desc: 'Hewn Double and Double Flank Twin Tier 5 evolution adding opposing ±90 degree lateral flank cannons to guard both sides while rear-angled thrusters drive forward rushes.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['hewndouble', 'doubleflanktwin'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: 140, length: 46, fireDelay: 0, recoil: 0.9 },
        { angleOffset: -140, length: 46, fireDelay: 0.5, recoil: 0.9 },
        { angleOffset: 90, length: 45, fireDelay: 0.25, recoil: 0 },
        { angleOffset: -90, length: 45, fireDelay: 0.75, recoil: 0 }
      ].map(({ angleOffset, length, fireDelay, recoil }) =>
        createBarrelTurret(
          {
            width: 20,
            length,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: -1
          },
          {
            damage: 0.62,
            penetration: 0.95,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 1.0,
            spread: 1,
            recoil,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3,
            fireDelay,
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
      ),
      ...[
        { angleOffset: 0, yOffset: 13, fireDelay: 0 },
        { angleOffset: 0, yOffset: -13, fireDelay: 0.5 },
        { angleOffset: 180, yOffset: 13, fireDelay: 0 },
        { angleOffset: 180, yOffset: -13, fireDelay: 0.5 }
      ].map(({ angleOffset, yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset,
            layer: 0
          },
          {
            damage: 0.62,
            penetration: 0.95,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 1.0,
            spread: 1,
            recoil: 0.35,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3,
            fireDelay,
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
      )
    ]
  },

  hewngunner: {
    name: 'Hewn Gunner',
    desc: 'Hewn Double and Double Gunner Tier 5 evolution pairing opposing fore-and-aft four-barrel Gunner batteries with mirrored two-barrel rear-angled Gunner thruster wings for rapid twelve-barrel bullet streams and forward rush momentum.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['hewndouble', 'doublegunner'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: 145, width: 11, length: 30, yOffset: -17, fireDelay: 0 },
        { angleOffset: -145, width: 11, length: 30, yOffset: 17, fireDelay: 0.25 },
        { angleOffset: 145, width: 12, length: 36, yOffset: -9, fireDelay: 0.5 },
        { angleOffset: -145, width: 12, length: 36, yOffset: 9, fireDelay: 0.75 }
      ].map(({ angleOffset, width, length, yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width,
            length,
            frontWidth: width,
            angleOffset,
            xOffset: 0,
            yOffset,
            layer: -1
          },
          {
            damage: 0.48,
            penetration: 0.54,
            bulletSpeed: 1.12,
            bulletSize: 0.85,
            reload: 0.98,
            spread: 1.8,
            recoil: 0.46,
            knockback: 0.55,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay,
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
      ),
      ...[0, 180].flatMap(baseAngle =>
        [
          { width: 11, length: 30, yOffset: -17, fireDelay: 0 },
          { width: 11, length: 30, yOffset: 17, fireDelay: 0.25 },
          { width: 12, length: 36, yOffset: -9, fireDelay: 0.5 },
          { width: 12, length: 36, yOffset: 9, fireDelay: 0.75 }
        ].map(({ width, length, yOffset, fireDelay }) =>
          createBarrelTurret(
            {
              width,
              length,
              frontWidth: width,
              angleOffset: baseAngle,
              xOffset: 0,
              yOffset,
              layer: 0
            },
            {
              damage: 0.48,
              penetration: 0.54,
              bulletSpeed: 1.12,
              bulletSize: 0.85,
              reload: 0.98,
              spread: 1.8,
              recoil: 0.12,
              knockback: 0.55,
              launchSpeed: 1,
              bulletsPerShot: 1,
              lifetime: 3.0,
              fireDelay,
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
        )
      )
    ]
  },

  hewntrapper: {
    name: 'Hewn Trapper',
    searchAliases: ['warkwawarkrk', 'wark wa warkrk'],
    desc: 'Hewn Double and Twin Trapper Flank Tier 5 evolution converting every barrel into flared Trap launchers—pairing splayed front and rear Twin Trappers with two angled rear chutes that push the hull ahead while laying thick six-lane trap barriers.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['hewndouble', 'twintrapperflank'],
    shopCost: 28000,
    cameraZoom: 0.74,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: 140, yOffset: 0, fireDelay: 0, layer: -1, recoil: 0.75 },
        { angleOffset: -140, yOffset: 0, fireDelay: 0.5, layer: -1, recoil: 0.75 },
        { angleOffset: -2.5, yOffset: -13, fireDelay: 0, layer: 0, recoil: 0.15 },
        { angleOffset: 2.5, yOffset: 13, fireDelay: 0.5, layer: 0, recoil: 0.15 },
        { angleOffset: 177.5, yOffset: -13, fireDelay: 0, layer: 0, recoil: 0.15 },
        { angleOffset: -177.5, yOffset: 13, fireDelay: 0.5, layer: 0, recoil: 0.15 }
      ].flatMap(({ angleOffset, yOffset, fireDelay, layer, recoil }) => [
        createBarrelTurret(
          {
            width: 23,
            length: 30,
            frontWidth: 23,
            angleOffset,
            xOffset: 0,
            yOffset,
            layer,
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
            reload: 0.85,
            spread: 1,
            recoil: 0,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 16,
            fireDelay
          }
        ),
        createBarrelTurret(
          {
            width: 23,
            length: 13,
            frontWidth: 31,
            angleOffset,
            xOffset: 30,
            yOffset,
            layer,
            shootsBullet: true,
            playsRecoil: true,
            barrelRecoilAmount: 5,
            barrelRecoilDecay: 20
          },
          {
            damage: 1.05,
            penetration: 3.8,
            bulletSpeed: 2.15,
            bulletSize: 1.32,
            reload: 0.85,
            spread: 1.4,
            recoil,
            knockback: 1.15,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 16,
            fireDelay,
            bulletShape: 'trap',
            bulletSides: 3,
            bulletInnerRadius: 0.40,
            bulletAngleOffset: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 2.4,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            isTrap: true
          }
        )
      ])
    ]
  },

  striker: {
    name: 'Striker',
    desc: 'Hewn Double and Bulwark Tier 5 evolution pairing forward Twin cannons with two angled rear thruster barrels and a rear Twin Trapper array to punch ahead while leaving fortified trap lanes behind.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['hewndouble', 'bulwark'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: 140, fireDelay: 0 },
        { angleOffset: -140, fireDelay: 0.5 }
      ].map(({ angleOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length: 46,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: -1,
            barrelRecoilAmount: 9,
            barrelRecoilDecay: 20
          },
          {
            damage: 0.65,
            penetration: 0.96,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 1.0,
            spread: 1,
            recoil: 0.90,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3,
            fireDelay,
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
      ),
      ...[
        { yOffset: -13, fireDelay: 0 },
        { yOffset: 13, fireDelay: 0.5 }
      ].map(({ yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset: 0,
            xOffset: 0,
            yOffset,
            layer: 0,
            barrelRecoilAmount: 9,
            barrelRecoilDecay: 20
          },
          {
            damage: 0.65,
            penetration: 0.96,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 1.0,
            spread: 1,
            recoil: 0.35,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3,
            fireDelay,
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
      ),
      ...[
        { angleOffset: 177.5, yOffset: -13, fireDelay: 0 },
        { angleOffset: -177.5, yOffset: 13, fireDelay: 0.5 }
      ].flatMap(({ angleOffset, yOffset, fireDelay }) => [
        createBarrelTurret(
          {
            width: 23,
            length: 30,
            frontWidth: 23,
            angleOffset,
            xOffset: 0,
            yOffset,
            layer: 0,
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
            reload: 0.85,
            spread: 1,
            recoil: 0,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 18,
            fireDelay
          }
        ),
        createBarrelTurret(
          {
            width: 23,
            length: 13,
            frontWidth: 31,
            angleOffset,
            xOffset: 30,
            yOffset,
            layer: 0,
            shootsBullet: true,
            playsRecoil: true,
            barrelRecoilAmount: 5,
            barrelRecoilDecay: 20
          },
          {
            damage: 1.1,
            penetration: 3.8,
            bulletSpeed: 2.1,
            bulletSize: 1.3,
            reload: 0.85,
            spread: 1.4,
            recoil: 0.25,
            knockback: 1.15,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 18,
            fireDelay,
            bulletShape: 'trap',
            bulletSides: 3,
            bulletInnerRadius: 0.40,
            bulletAngleOffset: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 2.4,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            isTrap: true
          }
        )
      ])
    ]
  },

  megaautotwinflank: {
    name: 'Mega Auto-Twin Flank',
    searchAliases: ['mega auto double', 'mega auto-double', 'megaautodouble', 'mega auto twin flank'],
    desc: 'Auto Twin Flank Tier 5 evolution enlarging the free-rotating roof turret to heavy Basic-caliber ordnance for higher damage and penetration alongside opposing alternating Twin Flank barrels.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['autotwinflank'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: 0, yOffset: -13, fireDelay: 0 },
        { angleOffset: 180, yOffset: -13, fireDelay: 0 },
        { angleOffset: 0, yOffset: 13, fireDelay: 0.5 },
        { angleOffset: 180, yOffset: 13, fireDelay: 0.5 }
      ].map(({ angleOffset, yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset
          },
          {
            damage: 0.62,
            penetration: 0.94,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 1,
            spread: 1,
            recoil: 0,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3,
            fireDelay,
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
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 31,
          frontWidth: 20,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          isAutoTurret: true,
          uncontrolled: true,
          mountRadius: 14
        },
        {
          damage: 0.88,
          penetration: 0.98,
          bulletSpeed: 1.08,
          bulletSize: 1.0,
          reload: 1.18,
          spread: 0.5,
          recoil: 0.14,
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
          heatPerShot: 1.6,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 840
        }
      )
    ]
  },

  tripleautotwinflank: {
    name: 'Triple Auto-Twin Flank',
    searchAliases: ['triple auto double', 'triple auto-double', 'tripleautodouble', 'triple auto twin flank'],
    desc: 'Auto Twin Flank Tier 5 evolution replacing the single roof gun with a tight triangular cluster of three free-rotating Auto Turrets to track multiple flankers at once while paired fore-and-aft barrels maintain steady zero-recoil fire.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['autotwinflank'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: 0, yOffset: -13, fireDelay: 0 },
        { angleOffset: 180, yOffset: -13, fireDelay: 0 },
        { angleOffset: 0, yOffset: 13, fireDelay: 0.5 },
        { angleOffset: 180, yOffset: 13, fireDelay: 0.5 }
      ].map(({ angleOffset, yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset
          },
          {
            damage: 0.60,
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
            fireDelay,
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
      ),
      ...[0, 120, -120].map((angleOffset, idx) =>
        createBarrelTurret(
          {
            width: 15,
            length: 26,
            frontWidth: 15,
            angleOffset,
            xOffset: 13.5,
            yOffset: 0,
            layer: 1,
            isAutoTurret: true,
            uncontrolled: true,
            mountRadius: 11
          },
          {
            damage: 0.38,
            penetration: 0.72,
            bulletSpeed: 1.12,
            bulletSize: 0.78,
            reload: 0.94,
            spread: 0.5,
            recoil: 0.04,
            knockback: 0.68,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay: idx * 0.33,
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
            overheatLockoutTime: 2.0,
            autoFov: 360,
            autoRange: 800
          }
        )
      )
    ]
  },

  autobenttwinflank: {
    name: 'Auto-Bent Twin Flank',
    searchAliases: ['auto bent double', 'auto-bent double', 'autobentdouble', 'auto bent twin flank'],
    desc: 'Auto Twin Flank and Bent Double Tier 5 evolution pairing opposing front-and-rear Triple Shot fans with a free-rotating roof Auto Turret for simultaneous six-barrel spreads and automated flank defense.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['autotwinflank', 'bentdouble'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [
      ...[
        { angleOffset: -25, length: 44 },
        { angleOffset: 25, length: 44 },
        { angleOffset: 155, length: 44 },
        { angleOffset: -155, length: 44 },
        { angleOffset: 0, length: 50 },
        { angleOffset: 180, length: 50 }
      ].map(({ angleOffset, length }) =>
        createBarrelTurret(
          {
            width: 20,
            length,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0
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
            heatPerShot: 1.55,
            coolRate: 16,
            overheatLockoutTime: 2.0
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

  autoflanktwinflank: {
    name: 'Auto-Flank Twin Flank',
    searchAliases: ['auto double flank', 'auto-double flank', 'autodoubleflank', 'auto double flank twin', 'auto twin flank flank'],
    desc: 'Auto Twin Flank and Double Flank Twin Tier 5 evolution mounting opposing ±90 degree side cannons alongside fore-and-aft twin pairs and a free-rotating top Auto Turret for complete zero-recoil perimeter coverage.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['autotwinflank', 'doubleflanktwin'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: 0, yOffset: -13, fireDelay: 0 },
        { angleOffset: 180, yOffset: -13, fireDelay: 0 },
        { angleOffset: 0, yOffset: 13, fireDelay: 0.5 },
        { angleOffset: 180, yOffset: 13, fireDelay: 0.5 },
        { angleOffset: 90, yOffset: 0, fireDelay: 0.25 },
        { angleOffset: -90, yOffset: 0, fireDelay: 0.75 }
      ].map(({ angleOffset, yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset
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
            fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.55,
            coolRate: 16,
            overheatLockoutTime: 2.0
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

  autotwinflankgunner: {
    name: 'Auto-Twin Flank Gunner',
    searchAliases: ['auto double gunner', 'auto-double gunner', 'autodoublegunner', 'auto twin flank gunner'],
    desc: 'Auto Twin Flank and Double Gunner Tier 5 evolution topping opposing fore-and-aft four-barrel Gunner batteries with an independent top Auto Turret for dense zero-recoil streams and automatic flank harassment.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['autotwinflank', 'doublegunner'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[0, 180].flatMap(baseAngle =>
        [
          { width: 11, length: 30, yOffset: -17, fireDelay: 0 },
          { width: 11, length: 30, yOffset: 17, fireDelay: 0.25 },
          { width: 12, length: 36, yOffset: -9, fireDelay: 0.5 },
          { width: 12, length: 36, yOffset: 9, fireDelay: 0.75 }
        ].map(({ width, length, yOffset, fireDelay }) =>
          createBarrelTurret(
            {
              width,
              length,
              frontWidth: width,
              angleOffset: baseAngle,
              xOffset: 0,
              yOffset
            },
            {
              damage: 0.48,
              penetration: 0.54,
              bulletSpeed: 1.12,
              bulletSize: 0.85,
              reload: 0.96,
              spread: 1.8,
              recoil: 0,
              knockback: 0.55,
              launchSpeed: 1,
              bulletsPerShot: 1,
              lifetime: 3.0,
              fireDelay,
              bulletShape: 'circle',
              bulletSides: 0,
              bulletInnerRadius: 0.45,
              bulletAngleOffset: 0,
              bulletSpinSpeed: 0
            },
            {
              type: 'THERMAL',
              heatPerShot: 1.45,
              coolRate: 16,
              overheatLockoutTime: 2.0
            }
          )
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

  autotwintrapperflank: {
    name: 'Auto-Twin Trapper Flank',
    searchAliases: ['auto warkwark', 'auto-warkwark', 'autowarkwark', 'auto twin trapper flank'],
    desc: 'Auto Twin Flank and Twin Trapper Flank Tier 5 evolution pairing fore-and-aft splayed Twin Trapper launchers with a free-rotating roof Auto Turret to seal dual corridors with mines while returning automated fire.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['autotwinflank', 'twintrapperflank', 'autotwintrapper'],
    shopCost: 28000,
    cameraZoom: 0.74,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: -2.5, yOffset: -13, fireDelay: 0 },
        { angleOffset: 2.5, yOffset: 13, fireDelay: 0.5 },
        { angleOffset: 177.5, yOffset: -13, fireDelay: 0 },
        { angleOffset: -177.5, yOffset: 13, fireDelay: 0.5 }
      ].flatMap(({ angleOffset, yOffset, fireDelay }) => [
        createBarrelTurret(
          {
            width: 23,
            length: 30,
            frontWidth: 23,
            angleOffset,
            xOffset: 0,
            yOffset,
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
            reload: 0.86,
            spread: 1,
            recoil: 0,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 18,
            fireDelay
          }
        ),
        createBarrelTurret(
          {
            width: 23,
            length: 13,
            frontWidth: 31,
            angleOffset,
            xOffset: 30,
            yOffset,
            shootsBullet: true,
            playsRecoil: true,
            barrelRecoilAmount: 5,
            barrelRecoilDecay: 20
          },
          {
            damage: 1.08,
            penetration: 3.9,
            bulletSpeed: 2.1,
            bulletSize: 1.3,
            reload: 0.86,
            spread: 1.4,
            recoil: 0,
            knockback: 1.15,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 18,
            fireDelay,
            bulletShape: 'trap',
            bulletSides: 3,
            bulletInnerRadius: 0.40,
            bulletAngleOffset: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.6,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            isTrap: true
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

  bentflankdouble: {
    name: 'Bent Flank Double',
    searchAliases: ['bent flank double', 'bentflankdouble'],
    desc: 'Bent Double and Double Flank Twin Tier 5 evolution adding opposing ±90 degree side cannons to fore-and-aft Triple Shot fans for simultaneous eight-barrel crossfire with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['bentdouble', 'doubleflanktwin'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [
      ...[
        { angleOffset: -25, length: 44 },
        { angleOffset: 25, length: 44 },
        { angleOffset: 155, length: 44 },
        { angleOffset: -155, length: 44 },
        { angleOffset: 90, length: 48 },
        { angleOffset: -90, length: 48 },
        { angleOffset: 0, length: 50 },
        { angleOffset: 180, length: 50 }
      ].map(({ angleOffset, length }) =>
        createBarrelTurret(
          {
            width: 20,
            length,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: 0.60,
            penetration: 0.92,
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
            heatPerShot: 1.4,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      )
    ]
  },

  bentdoublegunner: {
    name: 'Bent Double Gunner',
    searchAliases: ['bent double gunner', 'bentdoublegunner'],
    desc: 'Bent Double and Bent Gunner Tier 5 evolution mounting opposing six-barrel Bent Gunner fans fore and aft to pour twelve staggered high-velocity streams in both directions with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['bentdouble', 'bentgunner', 'doublegunner'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 180].flatMap(baseAngle =>
      [
        { angleOffset: baseAngle - 25, yOffset: -19, width: 10, length: 24, fireDelay: 0.333 },
        { angleOffset: baseAngle + 25, yOffset: 19, width: 10, length: 24, fireDelay: 0.833 },
        { angleOffset: baseAngle - 25, yOffset: -9, width: 11, length: 33, fireDelay: 0.167 },
        { angleOffset: baseAngle + 25, yOffset: 9, width: 11, length: 33, fireDelay: 0.667 },
        { angleOffset: baseAngle, yOffset: -9, width: 12, length: 36, fireDelay: 0 },
        { angleOffset: baseAngle, yOffset: 9, width: 12, length: 36, fireDelay: 0.5 }
      ].map(({ angleOffset, yOffset, width, length, fireDelay }) =>
        createBarrelTurret(
          {
            width,
            length,
            frontWidth: width,
            angleOffset,
            xOffset: 0,
            yOffset
          },
          {
            damage: 0.40,
            penetration: 0.50,
            bulletSpeed: 1.14,
            bulletSize: 0.80,
            reload: 0.88,
            spread: 1.8,
            recoil: 0,
            knockback: 0.55,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay,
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
      )
    )
  },

  bentdoubletrapper: {
    name: 'Double Triple Trapper',
    searchAliases: ['double triple trapper', 'bent double trapper'],
    desc: 'Bent Double and Triple Trapper Tier 5 evolution pairing opposing three-chute splayed trap fans fore and aft to deploy simultaneous six-lane crescent barriers with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['bentdouble', 'waarrk', 'twintrapperflank'],
    shopCost: 28000,
    cameraZoom: 0.74,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [0, 180].flatMap(baseAngle =>
      [
        { angleOffset: baseAngle - 25, baseLength: 28, tipLength: 12, tipFrontWidth: 31 },
        { angleOffset: baseAngle + 25, baseLength: 28, tipLength: 12, tipFrontWidth: 31 },
        { angleOffset: baseAngle, baseLength: 34, tipLength: 13, tipFrontWidth: 32 }
      ].flatMap(({ angleOffset, baseLength, tipLength, tipFrontWidth }) => [
        createBarrelTurret(
          {
            width: 18,
            length: baseLength,
            frontWidth: 18,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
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
            reload: 0.80,
            spread: 1,
            recoil: 0,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 16,
            fireDelay: 0
          }
        ),
        createBarrelTurret(
          {
            width: 18,
            length: tipLength,
            frontWidth: tipFrontWidth,
            angleOffset,
            xOffset: baseLength,
            yOffset: 0,
            shootsBullet: true,
            playsRecoil: true,
            barrelRecoilAmount: 5,
            barrelRecoilDecay: 20
          },
          {
            damage: 0.98,
            penetration: 3.85,
            bulletSpeed: 2.1,
            bulletSize: 1.3,
            reload: 0.80,
            spread: 1.5,
            recoil: 0,
            knockback: 1.15,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 16,
            fireDelay: 0,
            bulletShape: 'trap',
            bulletSides: 3,
            bulletInnerRadius: 0.40,
            bulletAngleOffset: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.25,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            isTrap: true
          }
        )
      ])
    )
  },

  pentadouble: {
    name: 'Penta Double',
    searchAliases: ['penta double', 'pentadouble', 'double penta'],
    desc: 'Bent Double and Penta Shot Tier 5 evolution mounting opposing five-barrel tiered Penta fans front and back to sweep wide alternating curtains in both directions with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['bentdouble', 'pentashot'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 180].flatMap(baseAngle =>
      [
        { angleOffset: baseAngle - 45, length: 38, fireDelay: 0.667 },
        { angleOffset: baseAngle + 45, length: 38, fireDelay: 0.667 },
        { angleOffset: baseAngle - 22.5, length: 44, fireDelay: 0.333 },
        { angleOffset: baseAngle + 22.5, length: 44, fireDelay: 0.333 },
        { angleOffset: baseAngle, length: 50, fireDelay: 0 }
      ].map(({ angleOffset, length, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: 0.52,
            penetration: 1.0,
            bulletSpeed: 1,
            bulletSize: 1.05,
            reload: 0.90,
            spread: 1,
            recoil: 0,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3,
            fireDelay,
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
      )
    )
  },

  doublespreadshot: {
    name: 'Double Spreadshot',
    searchAliases: ['double spreadshot', 'double spread shot', 'doublespreadshot'],
    desc: 'Bent Double and Spread Shot Tier 5 evolution pairing opposing eleven-barrel staggered fans fore and aft to project twenty-two-barrel alternating waves across nearly every bearing with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['bentdouble', 'spreadshot'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 180].flatMap(baseAngle =>
      [
        { angleOffset: baseAngle - 75, width: 10, length: 32, fireDelay: 0.833, center: false },
        { angleOffset: baseAngle + 75, width: 10, length: 32, fireDelay: 0.833, center: false },
        { angleOffset: baseAngle - 60, width: 10, length: 35, fireDelay: 0.667, center: false },
        { angleOffset: baseAngle + 60, width: 10, length: 35, fireDelay: 0.667, center: false },
        { angleOffset: baseAngle - 45, width: 10, length: 38, fireDelay: 0.5, center: false },
        { angleOffset: baseAngle + 45, width: 10, length: 38, fireDelay: 0.5, center: false },
        { angleOffset: baseAngle - 30, width: 10, length: 41, fireDelay: 0.333, center: false },
        { angleOffset: baseAngle + 30, width: 10, length: 41, fireDelay: 0.333, center: false },
        { angleOffset: baseAngle - 15, width: 10, length: 44, fireDelay: 0.167, center: false },
        { angleOffset: baseAngle + 15, width: 10, length: 44, fireDelay: 0.167, center: false },
        { angleOffset: baseAngle, width: 20, length: 50, fireDelay: 0, center: true }
      ].map(({ angleOffset, width, length, fireDelay, center }) =>
        createBarrelTurret(
          {
            width,
            length,
            frontWidth: width,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: center ? 1.0 : 0.55,
            penetration: 1.0,
            bulletSpeed: 1,
            bulletSize: center ? 1 : 1.05,
            reload: 2.0,
            spread: 1,
            recoil: 0,
            knockback: center ? 1 : 0.8,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3,
            fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 0.78,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      )
    )
  },

  splitdouble: {
    name: 'Split Double',
    searchAliases: ['split double', 'splitdouble'],
    desc: 'Bent Double and Split Shot Tier 5 evolution mirroring five-barrel Split Shot fans front and back, tucking rapid narrow inner tubes between every main spread barrel with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['bentdouble', 'splitshot'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [0, 180].flatMap(baseAngle => [
      ...[-30, 30].map(offset =>
        createBarrelTurret(
          {
            width: 20,
            length: 44,
            frontWidth: 20,
            angleOffset: baseAngle + offset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: 0.65,
            penetration: 0.95,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 0.95,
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
      ),
      ...[-15, 15].map(offset =>
        createBarrelTurret(
          {
            width: 12,
            length: 47,
            frontWidth: 12,
            angleOffset: baseAngle + offset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: 0.38,
            penetration: 0.74,
            bulletSpeed: 1.12,
            bulletSize: 0.62,
            reload: 0.90,
            spread: 1.0,
            recoil: 0,
            knockback: 0.75,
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
            heatPerShot: 1.1,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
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
          damage: 0.65,
          penetration: 0.95,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 0.95,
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

  bentdoubleminigun: {
    name: 'Bent Double Minigun',
    searchAliases: ['bent double minigun', 'bentdoubleminigun'],
    desc: 'Bent Double and Bent Minigun Tier 5 evolution mounting opposing fore-and-aft stacked Minigun fans through Sniper optics to pour high-velocity sequential bursts in both directions with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['bentdouble', 'bentminigun'],
    shopCost: 28000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 180].flatMap(baseAngle =>
      [
        { angleOffset: baseAngle - 25, width: 20, lengths: [44, 38], delays: [0, 0.5] },
        { angleOffset: baseAngle + 25, width: 20, lengths: [44, 38], delays: [0, 0.5] },
        { angleOffset: baseAngle, width: 22, lengths: [54, 48, 42], delays: [0, 0.333, 0.667] }
      ].flatMap(({ angleOffset, width, lengths, delays }) =>
        lengths.map((length, idx) =>
          createBarrelTurret(
            {
              width,
              length,
              frontWidth: width,
              angleOffset,
              xOffset: 0,
              yOffset: 0
            },
            {
              damage: 0.35,
              penetration: 0.62,
              bulletSpeed: 1.24,
              bulletSize: 0.88,
              reload: 0.82,
              spread: 0.75,
              recoil: 0,
              knockback: 0.60,
              launchSpeed: 1,
              bulletsPerShot: 1,
              lifetime: 3.0,
              fireDelay: delays[idx],
              bulletShape: 'circle',
              bulletSides: 0,
              bulletInnerRadius: 0.45,
              bulletAngleOffset: 0,
              bulletSpinSpeed: 0
            },
            {
              type: 'THERMAL',
              heatPerShot: 0.58,
              coolRate: 16,
              overheatLockoutTime: 2.0
            }
          )
        )
      )
    )
  },

  doubleflankgunner: {
    name: 'Double Flank Gunner',
    searchAliases: ['double flank gunner', 'doubleflankgunner', 'flank twin flank gunner'],
    desc: 'Double Flank Twin and Double Gunner Tier 5 evolution pairing opposing fore-and-aft four-barrel Gunner batteries with Overgunner-style Half Gunner assemblies on both ±90 degree flanks for twelve-barrel alternating zero-recoil streams.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['doubleflanktwin', 'doublegunner'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      // Side Half Gunner twin narrow barrels (Overgunner style, drawn beneath side base and main Gunner arrays)
      ...[
        { angleOffset: 90, delays: [0.125, 0.625] },
        { angleOffset: -90, delays: [0.375, 0.875] }
      ].flatMap(({ angleOffset, delays }) => [
        ...[-6.5, 6.5].map((yOffset, idx) =>
          createBarrelTurret(
            {
              width: 9,
              length: 44,
              frontWidth: 9,
              angleOffset,
              xOffset: 0,
              yOffset,
              layer: -2
            },
            {
              damage: 0.52,
              penetration: 0.78,
              bulletSpeed: 1.25,
              bulletSize: 0.90,
              reload: 1.05,
              spread: 1.1,
              recoil: 0,
              knockback: 0.6,
              launchSpeed: 1,
              bulletsPerShot: 1,
              lifetime: 3.0,
              fireDelay: delays[idx],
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
        ),
        // Rectangular Half Gunner base collar (Overgunner style)
        createBarrelTurret({
          width: 26,
          length: 30,
          frontWidth: 26,
          angleOffset,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: false
        })
      ]),
      // Front and rear 4-barrel Gunner batteries (layer 0)
      ...[0, 180].flatMap(baseAngle =>
        [
          { width: 11, length: 30, yOffset: -17, fireDelay: 0 },
          { width: 11, length: 30, yOffset: 17, fireDelay: 0.25 },
          { width: 12, length: 36, yOffset: -9, fireDelay: 0.5 },
          { width: 12, length: 36, yOffset: 9, fireDelay: 0.75 }
        ].map(({ width, length, yOffset, fireDelay }) =>
          createBarrelTurret(
            {
              width,
              length,
              frontWidth: width,
              angleOffset: baseAngle,
              xOffset: 0,
              yOffset,
              layer: 0
            },
            {
              damage: 0.45,
              penetration: 0.50,
              bulletSpeed: 1.12,
              bulletSize: 0.85,
              reload: 0.95,
              spread: 1.8,
              recoil: 0,
              knockback: 0.55,
              launchSpeed: 1,
              bulletsPerShot: 1,
              lifetime: 3.0,
              fireDelay,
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
              overheatLockoutTime: 2.0
            }
          )
        )
      )
    ]
  },

  doubleflanktrapper: {
    name: 'Double Flank Trapper',
    searchAliases: ['warkwawawark', 'double flank trapper', 'double flank twin trapper', 'flank twin trapper'],
    desc: 'Double Flank Twin and Twin Trapper Flank Tier 5 evolution pairing splayed fore-and-aft Twin Trapper chutes with opposing ±90 degree side trap launchers to weave alternating six-way barriers with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['doubleflanktwin', 'twintrapperflank'],
    shopCost: 28000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      // Side single trap launchers at ±90 deg (layer -1)
      ...[
        { angleOffset: 90, yOffset: 0, fireDelay: 0.25, layer: -1 },
        { angleOffset: -90, yOffset: 0, fireDelay: 0.75, layer: -1 },
        // Front and rear splayed Twin Trapper pairs (layer 0)
        { angleOffset: -2.5, yOffset: -13, fireDelay: 0, layer: 0 },
        { angleOffset: 2.5, yOffset: 13, fireDelay: 0.5, layer: 0 },
        { angleOffset: 177.5, yOffset: -13, fireDelay: 0, layer: 0 },
        { angleOffset: -177.5, yOffset: 13, fireDelay: 0.5, layer: 0 }
      ].flatMap(({ angleOffset, yOffset, fireDelay, layer }) => [
        createBarrelTurret(
          {
            width: 23,
            length: 30,
            frontWidth: 23,
            angleOffset,
            xOffset: 0,
            yOffset,
            layer,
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
            reload: 0.88,
            spread: 1,
            recoil: 0,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 18,
            fireDelay
          }
        ),
        createBarrelTurret(
          {
            width: 23,
            length: 13,
            frontWidth: 31,
            angleOffset,
            xOffset: 30,
            yOffset,
            layer,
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
            reload: 0.88,
            spread: 1.4,
            recoil: 0,
            knockback: 1.15,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 18,
            fireDelay,
            bulletShape: 'trap',
            bulletSides: 3,
            bulletInnerRadius: 0.40,
            bulletAngleOffset: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.9,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            isTrap: true
          }
        )
      ])
    ]
  },

  hipwatch: {
    name: 'Hipwatch',
    searchAliases: ['hipwatch', 'hip watch', 'side auto double'],
    desc: 'Double Flank Twin Tier 5 evolution replacing both ±90 degree side cannons with rim-mounted Auto Turrets that independently track lateral flankers while opposing Twin pairs maintain steady zero-recoil fire.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['doubleflanktwin'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      // Front and rear Twin Flank barrels
      ...[
        { angleOffset: 0, yOffset: -13, fireDelay: 0 },
        { angleOffset: 180, yOffset: -13, fireDelay: 0 },
        { angleOffset: 0, yOffset: 13, fireDelay: 0.5 },
        { angleOffset: 180, yOffset: 13, fireDelay: 0.5 }
      ].map(({ angleOffset, yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset,
            layer: 0
          },
          {
            damage: 0.62,
            penetration: 0.94,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 1.0,
            spread: 1,
            recoil: 0,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3,
            fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.9,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ),
      // Two side rim-mounted Auto Turrets at ±90 deg
      ...[90, -90].map(angleOffset =>
        createBarrelTurret(
          {
            width: 15,
            length: 26,
            frontWidth: 15,
            angleOffset,
            xOffset: 25,
            yOffset: 0,
            isAutoTurret: true,
            mountRadius: 11,
            layer: 0
          },
          {
            damage: 0.60,
            penetration: 0.88,
            bulletSpeed: 1.2,
            bulletSize: 0.92,
            reload: 0.84,
            spread: 0.5,
            recoil: 0,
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
            heatPerShot: 1.45,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            autoFov: 150,
            autoRange: 760
          }
        )
      )
    ]
  },

  scuffler: {
    name: 'Scuffler',
    searchAliases: ['scuffler', 'double flank hybrid', 'flank drone double'],
    desc: 'Double Flank Twin Tier 5 evolution replacing both ±90 degree side cannons with autonomous Hybrid-style Drone Spawners that deploy up to 4 self-guiding flank drones while fore-and-aft Twin pairs keep zero-recoil fire rolling.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['doubleflanktwin'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 4,
    firingMode: 'alternating',
    statLabelOverrides: {
      shellSpeed: 'Weapon Speed',
      shellPenetration: 'Weapon Penetration',
      shellDamage: 'Weapon Damage',
      reloadSpeed: 'Weapon Reload'
    },
    turrets: [
      // Two side Drone Spawners replacing the ±90 deg side cannons (drawn beneath Twin barrels)
      ...[90, -90].map(angleOffset =>
        createBarrelTurret(
          {
            width: 20,
            length: 35,
            frontWidth: 35,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: -1,
            isAutoDrone: true
          },
          {
            damage: 0.55,
            penetration: 1.75,
            bulletSpeed: 0.95,
            bulletSize: 1.05,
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
            maxDrones: 4,
            isAutoDrone: true
          }
        )
      ),
      // Front and rear Twin Flank barrels
      ...[0, 180].flatMap(baseAngle => [
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset: -13,
            layer: 0
          },
          {
            damage: 0.62,
            penetration: 0.94,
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
            heatPerShot: 2.0,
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
            yOffset: 13,
            layer: 0
          },
          {
            damage: 0.62,
            penetration: 0.94,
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
            heatPerShot: 2.0,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ])
    ]
  },

  doubleequalizer: {
    name: 'Double Equalizer',
    searchAliases: ['double equalizer', 'doubleequalizer'],
    desc: 'Double Gunner and Equalizer Tier 5 evolution mounting opposing four-barrel miniature trapper batteries fore and aft to weave rapid eight-lane trap curtains in both directions with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['doublegunner', 'equalizer', 'twintrapperflank'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 180].flatMap(baseAngle =>
      [
        { width: 11, length: 26, yOffset: -17, layer: -1, fireDelay: 0.25 },
        { width: 11, length: 26, yOffset: 17, layer: -1, fireDelay: 0.75 },
        { width: 12, length: 32, yOffset: -9, layer: 0, fireDelay: 0 },
        { width: 12, length: 32, yOffset: 9, layer: 0, fireDelay: 0.5 }
      ].flatMap(({ width, length, yOffset, layer, fireDelay }) => [
        createBarrelTurret(
          {
            width,
            length,
            frontWidth: width,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset,
            layer,
            shootsBullet: false,
            playsRecoil: true,
            barrelRecoilAmount: 3.5,
            barrelRecoilDecay: 22
          },
          {
            damage: 1,
            penetration: 1,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 0.88,
            spread: 1,
            recoil: 0,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 14,
            fireDelay
          }
        ),
        createBarrelTurret(
          {
            width,
            length: 7,
            frontWidth: 19,
            angleOffset: baseAngle,
            xOffset: length,
            yOffset,
            layer,
            shootsBullet: true,
            playsRecoil: true,
            barrelRecoilAmount: 3.5,
            barrelRecoilDecay: 22
          },
          {
            damage: 0.62,
            penetration: 2.1,
            bulletSpeed: 2.2,
            bulletSize: 1.25,
            reload: 0.88,
            spread: 1.8,
            recoil: 0,
            knockback: 0.7,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 14,
            fireDelay,
            bulletShape: 'trap',
            bulletSides: 3,
            bulletInnerRadius: 0.40,
            bulletAngleOffset: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.35,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            isTrap: true
          }
        )
      ])
    )
  },

  satellite: {
    name: 'Satellite',
    searchAliases: ['satellite', 'double gunner trapper', 'doublegunnertrapper'],
    desc: 'Double Gunner and Gunner Trapper Tier 5 evolution mounting opposing flared Trapper chutes front and back with twin Half Gunner cannons built straight through each chute, firing alternating bullets and heavy traps simultaneously with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['doublegunner', 'gunnertrapper'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 180].flatMap(baseAngle => [
      // Trapper base shaft (layer 0 so Half Gunner barrels sit cleanly inside the chute)
      createBarrelTurret(
        {
          width: 26,
          length: 30,
          frontWidth: 26,
          angleOffset: baseAngle,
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
          reload: 1.1,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 22,
          fireDelay: 0
        }
      ),
      // Twin Half Gunner cannons running inside the Trapper chute and poking past the flared mouth (layer -1)
      ...[-6.5, 6.5].map((yOffset, idx) =>
        createBarrelTurret(
          {
            width: 9,
            length: 50,
            frontWidth: 9,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset,
            layer: -1
          },
          {
            damage: 0.50,
            penetration: 0.98,
            bulletSpeed: 1.30,
            bulletSize: 0.90,
            reload: 0.92,
            spread: 1.4,
            recoil: 0,
            knockback: 0.6,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay: idx === 0 ? 0 : 0.5,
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
      ),
      // Flared Trapper muzzle sitting over the embedded Half Gunner barrels (layer 0)
      createBarrelTurret(
        {
          width: 26,
          length: 14,
          frontWidth: 44,
          angleOffset: baseAngle,
          xOffset: 30,
          yOffset: 0,
          layer: 0,
          shootsBullet: true,
          playsRecoil: true
        },
        {
          damage: 1.35,
          penetration: 5.0,
          bulletSpeed: 2.2,
          bulletSize: 1.42,
          reload: 1.1,
          spread: 1.5,
          recoil: 0,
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
          maxRack: 4,
          refillSpeed: 0.90,
          isTrap: true
        }
      )
    ])
  },

  doublenailgun: {
    name: 'Double Nailgun',
    searchAliases: ['double nailgun', 'doublenailgun'],
    desc: 'Double Gunner and Nailgun Tier 5 evolution mounting opposing four-barrel rotary Nailgun assemblies fore and aft; hold fire to spin up both drums and launch ultra-fast nail streams in both directions with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['doublegunner', 'nailgun'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    rotaryBarrel: {
      barrelCount: 4,
      spinUpTime: 0.68,
      spinDownTime: 1.05,
      fireThreshold: 0.85,
      maxSpinSpeed: 18.5,
      spinningTurnSpeed: 2.8,
      spreadRadius: 4.8
    },
    turrets: [0, 180].flatMap(baseAngle => [
      ...[0, 1, 2, 3].map(idx =>
        createBarrelTurret(
          {
            width: 6,
            length: 52,
            frontWidth: 6,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset: 0,
            bulletRadius: 3.18,
            layer: -1,
            rotaryIndex: idx
          },
          {
            damage: 0.34,
            penetration: 0.38,
            bulletSpeed: 1.48,
            bulletSize: 0.85,
            reload: 0.56,
            spread: 0.9,
            recoil: 0,
            knockback: 0.42,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay: idx * 0.25,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.15,
            coolRate: 18,
            overheatLockoutTime: 2.0
          }
        )
      ),
      createBarrelTurret(
        {
          width: 42,
          length: 23,
          frontWidth: 20,
          angleOffset: baseAngle,
          xOffset: 10,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        },
        { recoil: 0 }
      ),
      createBarrelTurret(
        {
          width: 28,
          length: 6,
          frontWidth: 28,
          angleOffset: baseAngle,
          xOffset: 30,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        },
        { recoil: 0 }
      )
    ])
  },

  doublemachinegunner: {
    name: 'Double Machine Gunner',
    searchAliases: ['double machine gunner', 'doublemachinegunner'],
    desc: 'Double Gunner and Machine Gunner Tier 5 evolution mirroring five-barrel flared rapid-spray batteries front and back to blanket wide dual corridors in dense bullet storms with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['doublegunner', 'machinegunner'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 180].flatMap(baseAngle =>
      [
        { width: 14, frontWidth: 30, length: 28, yOffset: -13, fireDelay: 0.6 },
        { width: 14, frontWidth: 30, length: 28, yOffset: 13, fireDelay: 0.8 },
        { width: 12, frontWidth: 31, length: 35, yOffset: -6.5, fireDelay: 0.2 },
        { width: 12, frontWidth: 31, length: 35, yOffset: 6.5, fireDelay: 0.4 },
        { width: 12, frontWidth: 32, length: 42, yOffset: 0, fireDelay: 0 }
      ].map(({ width, frontWidth, length, yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width,
            length,
            frontWidth,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset,
            layer: 0
          },
          {
            damage: 0.34,
            penetration: 0.48,
            bulletSpeed: 1.1,
            bulletSize: 0.54,
            reload: 0.50,
            spread: 5.2,
            recoil: 0,
            knockback: 0.55,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay,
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
            overheatLockoutTime: 2.0
          }
        )
      )
    )
  },

  overdoublegunner: {
    name: 'Overdouble Gunner',
    searchAliases: ['overdouble gunner', 'overdoublegunner', 'over double gunner'],
    desc: 'Double Gunner and Overgunner Tier 5 evolution mounting opposing fore-and-aft Half Gunner assemblies alongside two ±90 degree side Drone Spawners maintaining up to 8 controllable drones with nullified gun recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['doublegunner', 'overgunner'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 8,
    firingMode: 'alternating',
    statLabelOverrides: {
      shellSpeed: 'Weapon Speed',
      shellPenetration: 'Weapon Penetration',
      shellDamage: 'Weapon Damage',
      reloadSpeed: 'Weapon Reload'
    },
    turrets: [
      // Two side Overseer Drone Spawners at ±90 deg (layer -2)
      ...[90, -90].map(angleOffset =>
        createBarrelTurret(
          {
            width: 20,
            length: 35,
            frontWidth: 37,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: -2,
            isAutoDrone: false
          },
          {
            damage: 0.68,
            penetration: 1.95,
            bulletSpeed: 0.85,
            bulletSize: 1.18,
            reload: 2.45,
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
            maxDrones: 8,
            isAutoDrone: false
          }
        )
      ),
      // Front and rear Overgunner Half Gunner assemblies (layer -1 barrels under layer 0 rectangular base)
      ...[0, 180].flatMap(baseAngle => [
        ...[-6.5, 6.5].map((yOffset, idx) =>
          createBarrelTurret(
            {
              width: 9,
              length: 44,
              frontWidth: 9,
              angleOffset: baseAngle,
              xOffset: 0,
              yOffset,
              layer: -1
            },
            {
              damage: 0.55,
              penetration: 0.80,
              bulletSpeed: 1.25,
              bulletSize: 0.90,
              reload: 1.1,
              spread: 1.1,
              recoil: 0,
              knockback: 0.6,
              launchSpeed: 1,
              bulletsPerShot: 1,
              lifetime: 3.0,
              fireDelay: idx === 0 ? 0 : 0.5,
              bulletShape: 'circle',
              bulletSides: 0,
              bulletInnerRadius: 0.45,
              bulletAngleOffset: 0,
              bulletSpinSpeed: 0
            },
            {
              type: 'THERMAL',
              heatPerShot: 1.85,
              coolRate: 16,
              overheatLockoutTime: 2.0
            }
          )
        ),
        createBarrelTurret(
          {
            width: 28,
            length: 30,
            frontWidth: 28,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset: 0,
            layer: 0,
            shootsBullet: false,
            playsRecoil: false
          },
          { recoil: 0 }
        )
      ])
    ]
  },

  doublebattery: {
    name: 'Double Battery',
    searchAliases: ['double battery', 'doublebattery'],
    desc: 'Double Gunner and Battery Tier 5 evolution mirroring five-barrel chevron Gunner arrays front and back to cycle cascading ten-barrel high-velocity streams in both directions with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['doublegunner', 'battery'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 180].flatMap(baseAngle =>
      [
        { width: 10, length: 30, yOffset: -18, fireDelay: 0.6 },
        { width: 10, length: 30, yOffset: 18, fireDelay: 0.8 },
        { width: 11, length: 35, yOffset: -9.5, fireDelay: 0.2 },
        { width: 11, length: 35, yOffset: 9.5, fireDelay: 0.4 },
        { width: 11, length: 40, yOffset: 0, fireDelay: 0 }
      ].map(({ width, length, yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width,
            length,
            frontWidth: width,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset,
            layer: 0
          },
          {
            damage: 0.48,
            penetration: 0.58,
            bulletSpeed: 1.18,
            bulletSize: 0.85,
            reload: 0.88,
            spread: 1.5,
            recoil: 0,
            knockback: 0.55,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay,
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
        )
      )
    )
  },

  doublerimfire: {
    name: 'Double Rimfire',
    searchAliases: ['double rimfire', 'doublerimfire'],
    desc: 'Double Gunner and Rimfire Tier 5 evolution mirroring extended-base Half Gunner mounts and outer Gunner barrels front and back for dense eight-barrel bidirectional suppression with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['doublegunner', 'rimfire'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 180].flatMap(baseAngle => [
      ...[-17, 17].map((yOffset, idx) =>
        createBarrelTurret(
          {
            width: 11,
            length: 30,
            frontWidth: 11,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset,
            layer: -1
          },
          {
            damage: 0.50,
            penetration: 0.65,
            bulletSpeed: 1.15,
            bulletSize: 0.85,
            reload: 0.90,
            spread: 1.6,
            recoil: 0,
            knockback: 0.6,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay: idx === 0 ? 0.25 : 0.75,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.45,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ),
      ...[-6.5, 6.5].map((yOffset, idx) =>
        createBarrelTurret(
          {
            width: 9,
            length: 46,
            frontWidth: 9,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset,
            layer: -1
          },
          {
            damage: 0.52,
            penetration: 0.95,
            bulletSpeed: 1.30,
            bulletSize: 0.90,
            reload: 0.90,
            spread: 1.2,
            recoil: 0,
            knockback: 0.6,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay: idx === 0 ? 0 : 0.5,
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
        )
      ),
      createBarrelTurret(
        {
          width: 28,
          length: 33,
          frontWidth: 28,
          angleOffset: baseAngle,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        },
        { recoil: 0 }
      )
    ])
  },

  doublevolley: {
    name: 'Double Volley',
    searchAliases: ['double volley', 'doublevolley'],
    desc: 'Double Gunner and Volley Tier 5 evolution mirroring widened four-barrel heavy Gunner batteries front and back to deliver steadier, larger-caliber alternating barrages in both directions with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['doublegunner', 'volley'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 180].flatMap(baseAngle =>
      [
        { width: 14, length: 30, yOffset: -16.5, fireDelay: 0 },
        { width: 14, length: 30, yOffset: 16.5, fireDelay: 0.25 },
        { width: 14, length: 37, yOffset: -8.5, fireDelay: 0.5 },
        { width: 14, length: 37, yOffset: 8.5, fireDelay: 0.75 }
      ].map(({ width, length, yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width,
            length,
            frontWidth: width,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset,
            layer: 0
          },
          {
            damage: 0.62,
            penetration: 0.70,
            bulletSpeed: 1.08,
            bulletSize: 0.90,
            reload: 0.98,
            spread: 1.6,
            recoil: 0,
            knockback: 0.75,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.1,
            fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.7,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      )
    )
  },

  doublecorvette: {
    name: 'Double Corvette',
    searchAliases: ['double corvette', 'doublecorvette'],
    desc: 'Double Gunner and Corvette Tier 5 evolution mirroring four-barrel Gunner arrays and paired diagonal Swarm Spawners fore and aft to launch bidirectional gunfire and four-way Swarm Drone clouds with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['doublegunner', 'corvette'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    unlimitedDrones: true,
    manualDroneSpawn: true,
    firingMode: 'alternating',
    maxDrones: 64,
    statLabelOverrides: {
      shellSpeed: 'Weapon Speed',
      shellPenetration: 'Weapon Penetration',
      shellDamage: 'Weapon Damage',
      reloadSpeed: 'Weapon Reload'
    },
    droneOptions: {
      passiveForwardDrift: true
    },
    turrets: [0, 180].flatMap(baseAngle => [
      // Angled Swarm Spawners bridging outer and inner Gunner cannons
      ...[
        { angleOffset: baseAngle - 38.66, yOffset: 6, fireDelay: 0 },
        { angleOffset: baseAngle + 38.66, yOffset: -6, fireDelay: 0.5 }
      ].map(({ angleOffset, yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width: 16,
            length: 37.5,
            frontWidth: 9.6,
            angleOffset,
            xOffset: 0,
            yOffset,
            layer: -1,
            barrelRecoilAmount: 3.5,
            isAutoDrone: false
          },
          {
            damage: 0.16,
            penetration: 0.80,
            bulletSpeed: 1.45,
            bulletSize: 0.60,
            reload: 0.62,
            spread: 0.24,
            recoil: 0,
            knockback: 0.45,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 1.5,
            fireDelay
          },
          {
            type: 'DRONE_SPAWNER',
            maxDrones: 64,
            isAutoDrone: false,
            manualDroneSpawn: true,
            droneLifetimePenScale: 0.16
          }
        )
      ),
      // Four compact Gunner cannons
      ...[
        { width: 11, length: 30, yOffset: -17, fireDelay: 0.25 },
        { width: 11, length: 30, yOffset: 17, fireDelay: 0.75 },
        { width: 12, length: 36, yOffset: -9, fireDelay: 0 },
        { width: 12, length: 36, yOffset: 9, fireDelay: 0.5 }
      ].map(({ width, length, yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width,
            length,
            frontWidth: width,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset,
            layer: 0
          },
          {
            damage: 0.44,
            penetration: 0.52,
            bulletSpeed: 1.12,
            bulletSize: 0.85,
            reload: 0.94,
            spread: 1.7,
            recoil: 0,
            knockback: 0.55,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.35,
            coolRate: 16.5,
            overheatLockoutTime: 2.0
          }
        )
      )
    ])
  },

  guardrail: {
    name: 'Guardrail',
    searchAliases: ['guardrail', 'guard rail', 'hutch flank', 'double hutch'],
    desc: 'Twin Trapper Flank and Hutch Tier 5 evolution mirroring dual parallel cannons seated inside twin trapper launchers fore and aft, firing alternating bullets and traps in both directions with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['twintrapperflank', 'hutch'],
    shopCost: 28000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 180].flatMap(baseAngle => [
      // Parallel inner cannons seated inside the twin trapper launchers (layer -1)
      ...[-14, 14].map((yOffset, idx) =>
        createBarrelTurret(
          {
            width: 15,
            length: 46,
            frontWidth: 15,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset,
            layer: -1
          },
          {
            damage: 0.58,
            penetration: 0.88,
            bulletSpeed: 1.05,
            bulletSize: 0.92,
            reload: 0.95,
            spread: 0.8,
            recoil: 0,
            knockback: 0.95,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay: idx === 0 ? 0 : 0.5,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.85,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ),
      // Dual trapper chutes framing each cannon pair (layer 0)
      ...[
        { yOffset: -14, fireDelay: 0.25 },
        { yOffset: 14, fireDelay: 0.75 }
      ].flatMap(({ yOffset, fireDelay }) => [
        createBarrelTurret(
          {
            width: 22,
            length: 27,
            frontWidth: 22,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset,
            layer: 0,
            shootsBullet: false,
            playsRecoil: true,
            barrelRecoilAmount: 4.5,
            barrelRecoilDecay: 20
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
            lifetime: 16,
            fireDelay
          }
        ),
        createBarrelTurret(
          {
            width: 22,
            length: 11,
            frontWidth: 29,
            angleOffset: baseAngle,
            xOffset: 27,
            yOffset,
            layer: 0,
            shootsBullet: true,
            playsRecoil: true,
            barrelRecoilAmount: 4.5,
            barrelRecoilDecay: 20
          },
          {
            damage: 0.92,
            penetration: 3.3,
            bulletSpeed: 2.05,
            bulletSize: 1.25,
            reload: 0.85,
            spread: 1.2,
            recoil: 0,
            knockback: 1.1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 16,
            fireDelay,
            bulletShape: 'trap',
            bulletSides: 3,
            bulletInnerRadius: 0.40,
            bulletAngleOffset: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.75,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            isTrap: true
          }
        )
      ])
    ])
  },

  sealer: {
    name: 'Sealer',
    searchAliases: ['sealer', 'cog flank', 'double cog'],
    desc: 'Twin Trapper Flank and Cog Tier 5 evolution mirroring splayed Mech-Trapper launchers fore and aft, deploying alternating 3-pointed traps crowned with autonomous Auto Turrets in both directions with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['twintrapperflank', 'cog'],
    shopCost: 28000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      { angleOffset: -2.5, yOffset: -13, fireDelay: 0 },
      { angleOffset: 2.5, yOffset: 13, fireDelay: 0.5 },
      { angleOffset: 177.5, yOffset: -13, fireDelay: 0 },
      { angleOffset: -177.5, yOffset: 13, fireDelay: 0.5 }
    ].flatMap(({ angleOffset, yOffset, fireDelay }) => [
      // Recessed inner neck visible inside the launcher groove
      createBarrelTurret(
        {
          width: 17,
          length: 32,
          frontWidth: 17,
          angleOffset,
          xOffset: 0,
          yOffset,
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
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 15,
          fireDelay
        }
      ),
      // Base collar emerging from chassis ahead of the groove
      createBarrelTurret(
        {
          width: 23,
          length: 25,
          frontWidth: 23,
          angleOffset,
          xOffset: 0,
          yOffset,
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
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 15,
          fireDelay
        }
      ),
      // Flared Mech-Trapper muzzle launching Auto-Turret traps
      createBarrelTurret(
        {
          width: 23,
          length: 13,
          frontWidth: 31,
          angleOffset,
          xOffset: 30,
          yOffset,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },
        {
          damage: 0.96,
          penetration: 3.4,
          bulletSpeed: 2.05,
          bulletSize: 1.35,
          reload: 0.92,
          spread: 1.4,
          recoil: 0,
          knockback: 1.15,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 15,
          fireDelay,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 2.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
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
            autoRange: 400,
            autoFov: 360,
            strokeWidth: 2.2,
            damage: 0.22,
            penetration: 0.30,
            bulletSpeed: 0.90,
            bulletRadius: 4.2,
            fireRateTicks: 85,
            lifetime: 1.2
          }
        }
      )
    ])
  },

  setup: {
    name: 'Setup',
    searchAliases: ['setup', 'expeller flank', 'double expeller'],
    desc: 'Twin Trapper Flank and Expeller Tier 5 evolution mirroring splayed Machine-Trapper flared launchers fore and aft to pour rapid, wide-scatter trap curtains in both directions with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['twintrapperflank', 'expeller'],
    shopCost: 28000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      { angleOffset: -2.5, yOffset: -13, fireDelay: 0 },
      { angleOffset: 2.5, yOffset: 13, fireDelay: 0.5 },
      { angleOffset: 177.5, yOffset: -13, fireDelay: 0 },
      { angleOffset: -177.5, yOffset: 13, fireDelay: 0.5 }
    ].flatMap(({ angleOffset, yOffset, fireDelay }) => [
      createBarrelTurret(
        {
          width: 22,
          length: 30,
          frontWidth: 26,
          angleOffset,
          xOffset: 0,
          yOffset,
          layer: 0,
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
          reload: 0.48,
          spread: 5.5,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 14,
          fireDelay
        }
      ),
      createBarrelTurret(
        {
          width: 26,
          length: 12,
          frontWidth: 37,
          angleOffset,
          xOffset: 30,
          yOffset,
          layer: 0,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },
        {
          damage: 0.85,
          penetration: 3.1,
          bulletSpeed: 2.3,
          bulletSize: 1.25,
          reload: 0.48,
          spread: 5.5,
          recoil: 0,
          knockback: 1.05,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 14,
          fireDelay,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 2.1,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          isTrap: true
        }
      )
    ])
  },

  heptashot: {
    name: 'Hepta Shot',
    desc: 'Penta Shot Tier 5 evolution expanding the tiered forward fan to seven cascading cannons across a 90-degree arc for dense alternating bullet curtains.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['pentashot'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      { angleOffset: -45, length: 34, fireDelay: 0.75 },
      { angleOffset: 45, length: 34, fireDelay: 0.75 },
      { angleOffset: -30, length: 40, fireDelay: 0.50 },
      { angleOffset: 30, length: 40, fireDelay: 0.50 },
      { angleOffset: -15, length: 46, fireDelay: 0.25 },
      { angleOffset: 15, length: 46, fireDelay: 0.25 },
      { angleOffset: 0, length: 52, fireDelay: 0 }
    ].map(({ angleOffset, length, fireDelay }) =>
      createBarrelTurret(
        {
          width: 20,
          length,
          frontWidth: 20,
          angleOffset,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.44,
          penetration: 0.96,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 0.88,
          spread: 1.2,
          recoil: 0.55,
          knockback: 0.95,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 1.1,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    )
  },

  flexedhybrid: {
    name: 'Flexed Hybrid',
    desc: 'Penta Shot and Bent Hybrid Tier 5 evolution keeping Penta Shot\'s five tiered forward cannons while mounting a rear autonomous spawner that maintains 2 self-guiding drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['pentashot', 'benthybrid'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: -45, length: 38, fireDelay: 0.667 },
        { angleOffset: 45, length: 38, fireDelay: 0.667 },
        { angleOffset: -22.5, length: 44, fireDelay: 0.333 },
        { angleOffset: 22.5, length: 44, fireDelay: 0.333 },
        { angleOffset: 0, length: 50, fireDelay: 0 }
      ].map(({ angleOffset, length, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: 0.50,
            penetration: 1.0,
            bulletSpeed: 1.0,
            bulletSize: 1.05,
            reload: 0.90,
            spread: 1.0,
            recoil: 0.72,
            knockback: 1.0,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.45,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 35,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.9,
          penetration: 1.5,
          bulletSpeed: 0.65,
          bulletSize: 1.4,
          reload: 0.35,
          spread: 5,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0,
          bulletShape: 'triangle',
          bulletSides: 3,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 2,
          isAutoDrone: true
        }
      )
    ]
  },

  quintuplet: {
    name: 'Quintuplet',
    desc: 'Penta Shot and Triplet Tier 5 evolution aligning all five stepped barrels straight forward in a Triplet-style manifold for concentrated alternating five-lane fire.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['pentashot', 'triplet'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      { yOffset: -12, length: 38, fireDelay: 0.667 },
      { yOffset: 12, length: 38, fireDelay: 0.667 },
      { yOffset: -8, length: 44, fireDelay: 0.333 },
      { yOffset: 8, length: 44, fireDelay: 0.333 },
      { yOffset: 0, length: 50, fireDelay: 0 }
    ].map(({ yOffset, length, fireDelay }) =>
      createBarrelTurret(
        {
          width: 19,
          length,
          frontWidth: 19,
          angleOffset: 0,
          xOffset: 0,
          yOffset
        },
        {
          damage: 0.45,
          penetration: 0.72,
          bulletSpeed: 1.0,
          bulletSize: 0.96,
          reload: 0.92,
          spread: 1.2,
          recoil: 0.16,
          knockback: 0.90,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay,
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
      )
    )
  },

  crackshot: {
    name: 'Crackshot',
    desc: 'Penta Shot and Split Shot Tier 5 evolution tucking four fast narrow Split Shot tubes between Penta Shot\'s five main tiered barrels to seal every gap across the 90-degree spread.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['pentashot', 'splitshot'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: -45, length: 38, fireDelay: 0.667, isInner: false },
        { angleOffset: 45, length: 38, fireDelay: 0.667, isInner: false },
        { angleOffset: -33.75, length: 41, fireDelay: 0.50, isInner: true },
        { angleOffset: 33.75, length: 41, fireDelay: 0.50, isInner: true },
        { angleOffset: -22.5, length: 44, fireDelay: 0.333, isInner: false },
        { angleOffset: 22.5, length: 44, fireDelay: 0.333, isInner: false },
        { angleOffset: -11.25, length: 47, fireDelay: 0.167, isInner: true },
        { angleOffset: 11.25, length: 47, fireDelay: 0.167, isInner: true },
        { angleOffset: 0, length: 50, fireDelay: 0, isInner: false }
      ].map(({ angleOffset, length, fireDelay, isInner }) =>
        createBarrelTurret(
          {
            width: isInner ? 12 : 20,
            length,
            frontWidth: isInner ? 12 : 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: isInner ? 0.34 : 0.48,
            penetration: isInner ? 0.72 : 0.96,
            bulletSpeed: isInner ? 1.12 : 1.0,
            bulletSize: isInner ? 0.62 : 1.0,
            reload: 0.88,
            spread: 1.0,
            recoil: isInner ? 0.18 : 0.52,
            knockback: isInner ? 0.60 : 0.95,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: isInner ? 0.90 : 1.35,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      )
    ]
  },

  autopentashot: {
    name: 'Auto-Penta Shot',
    desc: 'Penta Shot and Auto Triple Shot Tier 5 evolution crowning Penta Shot\'s five tiered cannons with an uncontrolled, free-rotating top Auto Turret for automated flank pressure.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['pentashot', 'autotripleshot'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: -45, length: 38, fireDelay: 0.667 },
        { angleOffset: 45, length: 38, fireDelay: 0.667 },
        { angleOffset: -22.5, length: 44, fireDelay: 0.333 },
        { angleOffset: 22.5, length: 44, fireDelay: 0.333 },
        { angleOffset: 0, length: 50, fireDelay: 0 }
      ].map(({ angleOffset, length, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: 0.50,
            penetration: 1.0,
            bulletSpeed: 1.0,
            bulletSize: 1.05,
            reload: 0.90,
            spread: 1.0,
            recoil: 0.72,
            knockback: 1.0,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.45,
            coolRate: 16,
            overheatLockoutTime: 2.0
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
          mountRadius: 11,
          layer: 1
        },
        {
          damage: 0.62,
          penetration: 0.82,
          bulletSpeed: 1.05,
          bulletSize: 0.82,
          reload: 0.85,
          spread: 1.5,
          recoil: 0.08,
          knockback: 0.80,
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
      )
    ]
  },

  flexedgunner: {
    name: 'Flexed Gunner',
    desc: 'Penta Shot and Bent Gunner Tier 5 evolution adding one outer angled Gunner barrel to each side of Bent Gunner\'s six-barrel fan for eight staggered high-velocity streams.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['pentashot', 'bentgunner'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      { angleOffset: -45, yOffset: -14, width: 10, length: 30, fireDelay: 0.75 },
      { angleOffset: 45, yOffset: 14, width: 10, length: 30, fireDelay: 0.875 },
      { angleOffset: -22.5, yOffset: -18, width: 10, length: 32, fireDelay: 0.50 },
      { angleOffset: 22.5, yOffset: 18, width: 10, length: 32, fireDelay: 0.625 },
      { angleOffset: -22.5, yOffset: -9, width: 11, length: 36, fireDelay: 0.25 },
      { angleOffset: 22.5, yOffset: 9, width: 11, length: 36, fireDelay: 0.375 },
      { angleOffset: 0, yOffset: -9, width: 12, length: 39, fireDelay: 0 },
      { angleOffset: 0, yOffset: 9, width: 12, length: 39, fireDelay: 0.125 }
    ].map(({ angleOffset, yOffset, width, length, fireDelay }) =>
      createBarrelTurret(
        {
          width,
          length,
          frontWidth: width,
          angleOffset,
          xOffset: 0,
          yOffset
        },
        {
          damage: 0.36,
          penetration: 0.48,
          bulletSpeed: 1.12,
          bulletSize: 0.80,
          reload: 0.88,
          spread: 1.8,
          recoil: 0.09,
          knockback: 0.52,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay,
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
    )
  },

  flexedminigun: {
    name: 'Flexed Minigun',
    desc: 'Penta Shot and Bent Minigun Tier 5 evolution pairing a triple-stacked center Minigun with dual-stacked ±22.5 and ±45 degree cannons for sweeping sequential bursts and Sniper optics.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['pentashot', 'bentminigun'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      { angleOffset: -45, width: 19, lengths: [38, 32], delays: [0.25, 0.75] },
      { angleOffset: 45, width: 19, lengths: [38, 32], delays: [0.25, 0.75] },
      { angleOffset: -22.5, width: 20, lengths: [46, 40], delays: [0, 0.5] },
      { angleOffset: 22.5, width: 20, lengths: [46, 40], delays: [0, 0.5] },
      { angleOffset: 0, width: 21, lengths: [54, 48, 42], delays: [0, 0.333, 0.667] }
    ].flatMap(({ angleOffset, width, lengths, delays }) =>
      lengths.map((length, idx) =>
        createBarrelTurret(
          {
            width,
            length,
            frontWidth: width,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: 0.31,
            penetration: 0.56,
            bulletSpeed: 1.24,
            bulletSize: 0.86,
            reload: 0.80,
            spread: 0.80,
            recoil: 0.09,
            knockback: 0.55,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay: delays[idx],
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 0.80,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      )
    )
  },

  deficiency: {
    name: 'Deficiency',
    desc: 'Penta Shot and Defect Tier 5 evolution pairing Penta Shot\'s five front cannons fired with right-click against three high-recoil rear Triple-Shot thrusters driven by left-click or Autofire (E).',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['pentashot', 'defect'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.07,
    firingMode: 'alternating',
    secondaryAutoFire: false,
    turrets: [
      ...[
        { angleOffset: -45, length: 38, fireDelay: 0.667 },
        { angleOffset: 45, length: 38, fireDelay: 0.667 },
        { angleOffset: -22.5, length: 44, fireDelay: 0.333 },
        { angleOffset: 22.5, length: 44, fireDelay: 0.333 },
        { angleOffset: 0, length: 50, fireDelay: 0 }
      ].map(({ angleOffset, length, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: 0.52,
            penetration: 0.96,
            bulletSpeed: 1.0,
            bulletSize: 1.0,
            reload: 0.90,
            spread: 1.0,
            recoil: 0.45,
            knockback: 0.95,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.45,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            fireTrigger: 'secondary'
          }
        )
      ),
      ...[
        { angleOffset: 155, length: 37, fireDelay: 0 },
        { angleOffset: -155, length: 37, fireDelay: 0 },
        { angleOffset: 180, length: 43, fireDelay: 0.5 }
      ].map(({ angleOffset, length, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: 0.22,
            penetration: 0.22,
            bulletSpeed: 1.0,
            bulletSize: 1.0,
            reload: 1.0,
            spread: 1.0,
            recoil: 0.62,
            knockback: 0.5,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 1.5,
            fireDelay,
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
        )
      )
    ]
  },

  pentatrapper: {
    name: 'Penta Trapper',
    searchAliases: ['penta trapper', 'pentatrapper'],
    desc: 'Penta Shot and Triple Trapper Tier 5 evolution mounting five tiered splayed trapper chutes across a 90-degree arc to project sweeping five-lane crescent trap curtains.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['pentashot', 'waarrk'],
    shopCost: 28000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      { angleOffset: -45, baseLength: 23, tipLength: 11, tipFrontWidth: 29, fireDelay: 0.667 },
      { angleOffset: 45, baseLength: 23, tipLength: 11, tipFrontWidth: 29, fireDelay: 0.667 },
      { angleOffset: -22.5, baseLength: 28, tipLength: 12, tipFrontWidth: 31, fireDelay: 0.333 },
      { angleOffset: 22.5, baseLength: 28, tipLength: 12, tipFrontWidth: 31, fireDelay: 0.333 },
      { angleOffset: 0, baseLength: 34, tipLength: 13, tipFrontWidth: 32, fireDelay: 0 }
    ].flatMap(({ angleOffset, baseLength, tipLength, tipFrontWidth, fireDelay }) => [
      createBarrelTurret(
        {
          width: 18,
          length: baseLength,
          frontWidth: 18,
          angleOffset,
          xOffset: 0,
          yOffset: 0,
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
          reload: 0.74,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 15,
          fireDelay
        }
      ),
      createBarrelTurret(
        {
          width: 18,
          length: tipLength,
          frontWidth: tipFrontWidth,
          angleOffset,
          xOffset: baseLength,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },
        {
          damage: 0.90,
          penetration: 3.4,
          bulletSpeed: 2.1,
          bulletSize: 1.25,
          reload: 0.74,
          spread: 1.5,
          recoil: 0.22,
          knockback: 1.10,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 15,
          fireDelay,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 2.1,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          isTrap: true
        }
      )
    ])
  },

  pentuplex: {
    name: 'Pentuplex',
    searchAliases: ['pentatuplex', 'pentuplex'],
    desc: 'Penta Shot and Triplet Tier 5 evolution pairing Triplet\'s three parallel forward cannons with two unstraightened outer wing barrels angled outward to blend focused forward punch with wide flank coverage.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['pentashot', 'triplet'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      { angleOffset: -36, yOffset: 0, length: 41, fireDelay: 0.667 },
      { angleOffset: 36, yOffset: 0, length: 41, fireDelay: 0.667 },
      { angleOffset: 0, yOffset: -12, length: 44, fireDelay: 0.333 },
      { angleOffset: 0, yOffset: 12, length: 44, fireDelay: 0.333 },
      { angleOffset: 0, yOffset: 0, length: 50, fireDelay: 0 }
    ].map(({ angleOffset, yOffset, length, fireDelay }) =>
      createBarrelTurret(
        {
          width: 20,
          length,
          frontWidth: 20,
          angleOffset,
          xOffset: 0,
          yOffset
        },
        {
          damage: 0.50,
          penetration: 0.84,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 0.92,
          spread: 1.0,
          recoil: 0.34,
          knockback: 0.95,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay,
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
    )
  },

  dauber: {
    name: 'Dauber',
    desc: 'Spread Shot Tier 5 evolution expanding the staggered forward fan to fifteen alternating barrels—seven small wing pairs flanking a large central cannon—for near-continuous wide-arc saturation.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['spreadshot'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      { angleOffset: -77, width: 9, length: 30, fireDelay: 0.875, center: false },
      { angleOffset: 77, width: 9, length: 30, fireDelay: 0.875, center: false },
      { angleOffset: -66, width: 9, length: 32.5, fireDelay: 0.75, center: false },
      { angleOffset: 66, width: 9, length: 32.5, fireDelay: 0.75, center: false },
      { angleOffset: -55, width: 9, length: 35, fireDelay: 0.625, center: false },
      { angleOffset: 55, width: 9, length: 35, fireDelay: 0.625, center: false },
      { angleOffset: -44, width: 9, length: 37.5, fireDelay: 0.50, center: false },
      { angleOffset: 44, width: 9, length: 37.5, fireDelay: 0.50, center: false },
      { angleOffset: -33, width: 9, length: 40, fireDelay: 0.375, center: false },
      { angleOffset: 33, width: 9, length: 40, fireDelay: 0.375, center: false },
      { angleOffset: -22, width: 9, length: 42.5, fireDelay: 0.25, center: false },
      { angleOffset: 22, width: 9, length: 42.5, fireDelay: 0.25, center: false },
      { angleOffset: -11, width: 9, length: 45, fireDelay: 0.125, center: false },
      { angleOffset: 11, width: 9, length: 45, fireDelay: 0.125, center: false },
      { angleOffset: 0, width: 20, length: 50, fireDelay: 0, center: true }
    ].map(({ angleOffset, width, length, fireDelay, center }) =>
      createBarrelTurret(
        {
          width,
          length,
          frontWidth: width,
          angleOffset,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: center ? 0.95 : 0.48,
          penetration: 0.96,
          bulletSpeed: 1.0,
          bulletSize: center ? 1.0 : 0.98,
          reload: 1.95,
          spread: 1.0,
          recoil: center ? 0.08 : 0.02,
          knockback: center ? 0.95 : 0.75,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: center ? 1.4 : 0.85,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    )
  },

  smearer: {
    name: 'Smearer',
    desc: 'Spread Shot and Bent Hybrid Tier 5 evolution keeping Spread Shot\'s eleven-barrel staggered fan in front while bolting an autonomous Hybrid Drone Spawner onto the stern to maintain 2 self-guiding drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['spreadshot', 'benthybrid'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: -75, width: 10, length: 32, fireDelay: 0.833, center: false },
        { angleOffset: 75, width: 10, length: 32, fireDelay: 0.833, center: false },
        { angleOffset: -60, width: 10, length: 35, fireDelay: 0.667, center: false },
        { angleOffset: 60, width: 10, length: 35, fireDelay: 0.667, center: false },
        { angleOffset: -45, width: 10, length: 38, fireDelay: 0.50, center: false },
        { angleOffset: 45, width: 10, length: 38, fireDelay: 0.50, center: false },
        { angleOffset: -30, width: 10, length: 41, fireDelay: 0.333, center: false },
        { angleOffset: 30, width: 10, length: 41, fireDelay: 0.333, center: false },
        { angleOffset: -15, width: 10, length: 44, fireDelay: 0.167, center: false },
        { angleOffset: 15, width: 10, length: 44, fireDelay: 0.167, center: false },
        { angleOffset: 0, width: 20, length: 50, fireDelay: 0, center: true }
      ].map(({ angleOffset, width, length, fireDelay, center }) =>
        createBarrelTurret(
          {
            width,
            length,
            frontWidth: width,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: center ? 1.0 : 0.55,
            penetration: 1.0,
            bulletSpeed: 1.0,
            bulletSize: center ? 1.0 : 1.05,
            reload: 2.0,
            spread: 1.0,
            recoil: center ? 0.08 : 0.03,
            knockback: center ? 1.0 : 0.8,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: center ? 1.5 : 1.05,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 35,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.9,
          penetration: 1.5,
          bulletSpeed: 0.65,
          bulletSize: 1.4,
          reload: 0.35,
          spread: 5,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0,
          bulletShape: 'triangle',
          bulletSides: 3,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 2,
          isAutoDrone: true
        }
      )
    ]
  },

  autospreadshot: {
    name: 'Auto-Spreadshot',
    desc: 'Spread Shot and Auto Triple Shot Tier 5 evolution crowning Spread Shot\'s eleven-barrel staggered fan with an uncontrolled, free-rotating top Auto Turret for independent rear and flank pressure.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['spreadshot', 'autotripleshot'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: -75, width: 10, length: 32, fireDelay: 0.833, center: false },
        { angleOffset: 75, width: 10, length: 32, fireDelay: 0.833, center: false },
        { angleOffset: -60, width: 10, length: 35, fireDelay: 0.667, center: false },
        { angleOffset: 60, width: 10, length: 35, fireDelay: 0.667, center: false },
        { angleOffset: -45, width: 10, length: 38, fireDelay: 0.50, center: false },
        { angleOffset: 45, width: 10, length: 38, fireDelay: 0.50, center: false },
        { angleOffset: -30, width: 10, length: 41, fireDelay: 0.333, center: false },
        { angleOffset: 30, width: 10, length: 41, fireDelay: 0.333, center: false },
        { angleOffset: -15, width: 10, length: 44, fireDelay: 0.167, center: false },
        { angleOffset: 15, width: 10, length: 44, fireDelay: 0.167, center: false },
        { angleOffset: 0, width: 20, length: 50, fireDelay: 0, center: true }
      ].map(({ angleOffset, width, length, fireDelay, center }) =>
        createBarrelTurret(
          {
            width,
            length,
            frontWidth: width,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: center ? 1.0 : 0.55,
            penetration: 1.0,
            bulletSpeed: 1.0,
            bulletSize: center ? 1.0 : 1.05,
            reload: 2.0,
            spread: 1.0,
            recoil: center ? 0.08 : 0.03,
            knockback: center ? 1.0 : 0.8,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: center ? 1.5 : 1.05,
            coolRate: 16,
            overheatLockoutTime: 2.0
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
          mountRadius: 11,
          layer: 1
        },
        {
          damage: 0.62,
          penetration: 0.82,
          bulletSpeed: 1.05,
          bulletSize: 0.82,
          reload: 0.85,
          spread: 1.5,
          recoil: 0.08,
          knockback: 0.80,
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
      )
    ]
  },

  shredder: {
    name: 'Shredder',
    desc: 'Spread Shot and Bent Minigun Tier 5 evolution stacking Spread Shot\'s eleven-barrel fan into sequential Minigun bursts—triple-stacked in the center and dual-stacked along every wing—backed by Sniper optics.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['spreadshot', 'bentminigun'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      { angleOffset: -75, width: 10, lengths: [32, 27], delays: [0.42, 0.92], center: false },
      { angleOffset: 75, width: 10, lengths: [32, 27], delays: [0.42, 0.92], center: false },
      { angleOffset: -60, width: 10, lengths: [35, 30], delays: [0.33, 0.83], center: false },
      { angleOffset: 60, width: 10, lengths: [35, 30], delays: [0.33, 0.83], center: false },
      { angleOffset: -45, width: 10, lengths: [38, 33], delays: [0.25, 0.75], center: false },
      { angleOffset: 45, width: 10, lengths: [38, 33], delays: [0.25, 0.75], center: false },
      { angleOffset: -30, width: 10, lengths: [41, 36], delays: [0.17, 0.67], center: false },
      { angleOffset: 30, width: 10, lengths: [41, 36], delays: [0.17, 0.67], center: false },
      { angleOffset: -15, width: 10, lengths: [44, 39], delays: [0.08, 0.58], center: false },
      { angleOffset: 15, width: 10, lengths: [44, 39], delays: [0.08, 0.58], center: false },
      { angleOffset: 0, width: 20, lengths: [54, 48, 42], delays: [0, 0.333, 0.667], center: true }
    ].flatMap(({ angleOffset, width, lengths, delays, center }) =>
      lengths.map((length, idx) =>
        createBarrelTurret(
          {
            width,
            length,
            frontWidth: width,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: center ? 0.38 : 0.24,
            penetration: center ? 0.68 : 0.54,
            bulletSpeed: 1.24,
            bulletSize: center ? 0.92 : 0.82,
            reload: 1.55,
            spread: 0.85,
            recoil: center ? 0.07 : 0.02,
            knockback: center ? 0.65 : 0.45,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay: delays[idx],
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: center ? 0.75 : 0.45,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      )
    )
  },

  bozo: {
    name: 'Bozo',
    desc: 'Spread Shot and Defect Tier 5 evolution pairing Spread Shot\'s eleven front cannons fired with right-click against three high-recoil rear Triple-Shot thrusters driven by left-click or Autofire (E).',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['spreadshot', 'defect'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.07,
    firingMode: 'alternating',
    secondaryAutoFire: false,
    turrets: [
      ...[
        { angleOffset: -75, width: 10, length: 32, fireDelay: 0.833, center: false },
        { angleOffset: 75, width: 10, length: 32, fireDelay: 0.833, center: false },
        { angleOffset: -60, width: 10, length: 35, fireDelay: 0.667, center: false },
        { angleOffset: 60, width: 10, length: 35, fireDelay: 0.667, center: false },
        { angleOffset: -45, width: 10, length: 38, fireDelay: 0.50, center: false },
        { angleOffset: 45, width: 10, length: 38, fireDelay: 0.50, center: false },
        { angleOffset: -30, width: 10, length: 41, fireDelay: 0.333, center: false },
        { angleOffset: 30, width: 10, length: 41, fireDelay: 0.333, center: false },
        { angleOffset: -15, width: 10, length: 44, fireDelay: 0.167, center: false },
        { angleOffset: 15, width: 10, length: 44, fireDelay: 0.167, center: false },
        { angleOffset: 0, width: 20, length: 50, fireDelay: 0, center: true }
      ].map(({ angleOffset, width, length, fireDelay, center }) =>
        createBarrelTurret(
          {
            width,
            length,
            frontWidth: width,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: center ? 0.96 : 0.52,
            penetration: 0.96,
            bulletSpeed: 1.0,
            bulletSize: center ? 1.0 : 1.02,
            reload: 2.0,
            spread: 1.0,
            recoil: center ? 0.08 : 0.03,
            knockback: center ? 0.95 : 0.8,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: center ? 1.45 : 1.0,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            fireTrigger: 'secondary'
          }
        )
      ),
      ...[
        { angleOffset: 155, length: 37, fireDelay: 0 },
        { angleOffset: -155, length: 37, fireDelay: 0 },
        { angleOffset: 180, length: 43, fireDelay: 0.5 }
      ].map(({ angleOffset, length, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: 0.22,
            penetration: 0.22,
            bulletSpeed: 1.0,
            bulletSize: 1.0,
            reload: 1.0,
            spread: 1.0,
            recoil: 0.62,
            knockback: 0.5,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 1.5,
            fireDelay,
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
        )
      )
    ]
  },

  fungus: {
    name: 'Fungus',
    desc: 'Spread Shot and Triple Trapper Tier 5 evolution rebuilding all eleven Spread Shot barrels into flared Trapper chutes—ten staggered mini-trap wings flanking a full-size central trap launcher.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['spreadshot', 'waarrk'],
    shopCost: 28000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      { angleOffset: -75, width: 10, baseLength: 21, tipLength: 9, tipFrontWidth: 18, fireDelay: 0.833, center: false },
      { angleOffset: 75, width: 10, baseLength: 21, tipLength: 9, tipFrontWidth: 18, fireDelay: 0.833, center: false },
      { angleOffset: -60, width: 10, baseLength: 24, tipLength: 9, tipFrontWidth: 18, fireDelay: 0.667, center: false },
      { angleOffset: 60, width: 10, baseLength: 24, tipLength: 9, tipFrontWidth: 18, fireDelay: 0.667, center: false },
      { angleOffset: -45, width: 10, baseLength: 27, tipLength: 9, tipFrontWidth: 18, fireDelay: 0.50, center: false },
      { angleOffset: 45, width: 10, baseLength: 27, tipLength: 9, tipFrontWidth: 18, fireDelay: 0.50, center: false },
      { angleOffset: -30, width: 10, baseLength: 30, tipLength: 9, tipFrontWidth: 18, fireDelay: 0.333, center: false },
      { angleOffset: 30, width: 10, baseLength: 30, tipLength: 9, tipFrontWidth: 18, fireDelay: 0.333, center: false },
      { angleOffset: -15, width: 10, baseLength: 33, tipLength: 9, tipFrontWidth: 18, fireDelay: 0.167, center: false },
      { angleOffset: 15, width: 10, baseLength: 33, tipLength: 9, tipFrontWidth: 18, fireDelay: 0.167, center: false },
      { angleOffset: 0, width: 18, baseLength: 36, tipLength: 13, tipFrontWidth: 32, fireDelay: 0, center: true }
    ].flatMap(({ angleOffset, width, baseLength, tipLength, tipFrontWidth, fireDelay, center }) => [
      createBarrelTurret(
        {
          width,
          length: baseLength,
          frontWidth: width,
          angleOffset,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: center ? 5 : 3.5,
          barrelRecoilDecay: 20
        },
        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1.55,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 14,
          fireDelay
        }
      ),
      createBarrelTurret(
        {
          width,
          length: tipLength,
          frontWidth: tipFrontWidth,
          angleOffset,
          xOffset: baseLength,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: center ? 5 : 3.5,
          barrelRecoilDecay: 20
        },
        {
          damage: center ? 0.92 : 0.44,
          penetration: center ? 3.5 : 1.75,
          bulletSpeed: center ? 2.1 : 2.25,
          bulletSize: center ? 1.25 : 0.82,
          reload: 1.55,
          spread: 1.5,
          recoil: center ? 0.08 : 0.02,
          knockback: center ? 1.1 : 0.65,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: center ? 15 : 12,
          fireDelay,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: center ? 2.0 : 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          isTrap: true
        }
      )
    ])
  },

  ballista: {
    name: 'Ballista',
    desc: 'Spread Shot and Crossbow Tier 5 evolution pairing Rifle\'s three fore-pointing precision barrels with Spread Shot\'s full ten-barrel spreading fan, firing high-velocity waves from center outward with Sniper optics.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['spreadshot', 'crossbow'],
    shopCost: 28000,
    cameraZoom: 0.72,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: -75, length: 30, fireDelay: 0.857 },
        { angleOffset: 75, length: 30, fireDelay: 0.857 },
        { angleOffset: -60, length: 34, fireDelay: 0.714 },
        { angleOffset: 60, length: 34, fireDelay: 0.714 },
        { angleOffset: -45, length: 38, fireDelay: 0.571 },
        { angleOffset: 45, length: 38, fireDelay: 0.571 },
        { angleOffset: -30, length: 42, fireDelay: 0.429 },
        { angleOffset: 30, length: 42, fireDelay: 0.429 },
        { angleOffset: -15, length: 46, fireDelay: 0.286 },
        { angleOffset: 15, length: 46, fireDelay: 0.286 }
      ].map(({ angleOffset, length, fireDelay }) =>
        createBarrelTurret(
          {
            width: 10,
            length,
            frontWidth: 10,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: 0.30,
            penetration: 0.96,
            bulletSpeed: 1.76,
            bulletSize: 0.88,
            reload: 1.85,
            spread: 0.45,
            recoil: 0.05,
            knockback: 0.55,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 2.9,
            fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'READY_RACK',
            maxRack: 3,
            refillSpeed: 2.0
          }
        )
      ),
      ...[-9, 9].map((yOffset) =>
        createBarrelTurret(
          {
            width: 10,
            length: 52,
            frontWidth: 10,
            angleOffset: 0,
            xOffset: 0,
            yOffset
          },
          {
            damage: 0.46,
            penetration: 1.28,
            bulletSpeed: 1.86,
            bulletSize: 1.12,
            reload: 1.85,
            spread: 0.3,
            recoil: 0.16,
            knockback: 0.72,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.1,
            fireDelay: 0.143,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'READY_RACK',
            maxRack: 3,
            refillSpeed: 2.0
          }
        )
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 60,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.85,
          penetration: 1.75,
          bulletSpeed: 1.95,
          bulletSize: 1.0,
          reload: 1.85,
          spread: 0.2,
          recoil: 0.85,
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
          refillSpeed: 2.0
        }
      )
    ]
  },

  overshot: {
    name: 'Overshot',
    desc: 'Bent Hybrid Tier 5 evolution pairing Triple Shot\'s three front cannons with two rear-flank autonomous Drone Spawners maintaining up to 4 self-guiding drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['benthybrid'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 4,
    firingMode: 'simultaneous',
    turrets: [
      ...[-25, 25, 0].map((angleOffset) =>
        createBarrelTurret(
          {
            width: 20,
            length: angleOffset === 0 ? 50 : 44,
            frontWidth: 20,
            angleOffset,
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
            recoil: 0.55,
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
            heatPerShot: 3.2,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ),
      ...[120, -120].map((angleOffset) =>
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
            damage: 0.9,
            penetration: 1.5,
            bulletSpeed: 0.65,
            bulletSize: 1.4,
            reload: 0.35,
            spread: 5,
            recoil: 0,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3,
            fireDelay: 0,
            bulletShape: 'triangle',
            bulletSides: 3,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'DRONE_SPAWNER',
            maxDrones: 4,
            isAutoDrone: true
          }
        )
      )
    ]
  },

  bentsynthesis: {
    name: 'Bent Synthesis',
    desc: 'Bent Hybrid Tier 5 evolution replacing the rear drone bay with dual inverted Swarm Spawners that continuously release autonomous Swarm Drones behind Triple Shot\'s three front cannons.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['benthybrid'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    unlimitedDrones: true,
    maxDrones: 24,
    firingMode: 'simultaneous',
    droneOptions: {
      passiveForwardDrift: true,
      guardRange: 920,
      leashRange: 1100
    },
    turrets: [
      ...[-25, 25, 0].map((angleOffset) =>
        createBarrelTurret(
          {
            width: 20,
            length: angleOffset === 0 ? 50 : 44,
            frontWidth: 20,
            angleOffset,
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
            recoil: 0.58,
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
            heatPerShot: 3.2,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ),
      ...[
        { yOffset: -9, fireDelay: 0 },
        { yOffset: 9, fireDelay: 0.5 }
      ].map(({ yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width: 18,
            length: 36,
            frontWidth: 11,
            angleOffset: 180,
            xOffset: 0,
            yOffset,
            isAutoDrone: true
          },
          {
            damage: 0.16,
            penetration: 0.95,
            bulletSpeed: 1.25,
            bulletSize: 0.65,
            reload: 0.68,
            spread: 0.25,
            recoil: 0,
            knockback: 0.5,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 4.0,
            fireDelay
          },
          {
            type: 'DRONE_SPAWNER',
            maxDrones: 24,
            isAutoDrone: true
          }
        )
      )
    ]
  },

  hatcher: {
    name: 'Hatcher',
    desc: 'Bent Hybrid Tier 5 evolution replacing the rear drone bay with a grooved Minion Tank Spawner that maintains up to 2 autonomous armed Minion tanks behind Triple Shot\'s three front cannons.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['benthybrid'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    isFactoryClass: true,
    maxDrones: 2,
    firingMode: 'simultaneous',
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
      ...[-25, 25, 0].map((angleOffset) =>
        createBarrelTurret(
          {
            width: 20,
            length: angleOffset === 0 ? 50 : 44,
            frontWidth: 20,
            angleOffset,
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
            recoil: 0.58,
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
            heatPerShot: 3.2,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ),
      // Recessed middle neck (Tank Spawner)
      createBarrelTurret(
        {
          width: 31,
          length: 41.5,
          frontWidth: 31,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          bulletRadius: 12.0,
          isAutoDrone: true
        },
        {
          damage: 0.55,
          penetration: 3.0,
          bulletSpeed: 0.66,
          bulletSize: 1.0,
          reload: 4.5,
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
          maxDrones: 2,
          isAutoDrone: true
        }
      ),
      // Wide base collar
      createBarrelTurret(
        {
          width: 38,
          length: 31.5,
          frontWidth: 38,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          layer: -1
        },
        { recoil: 0 }
      ),
      // Outer muzzle collar
      createBarrelTurret(
        {
          width: 38,
          length: 5,
          frontWidth: 38,
          angleOffset: 180,
          xOffset: 36.5,
          yOffset: 0,
          shootsBullet: false,
          layer: -1
        },
        { recoil: 0 }
      )
    ]
  },

  benthybriddrive: {
    name: 'Bent Hybriddrive',
    desc: 'Bent Hybrid Tier 5 evolution bearing a centered Drive square emblem so its 2 autonomous rear drones each mount an independent Sentry Auto Turret while retaining full Triple Shot cannons.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['benthybrid'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
    firingMode: 'simultaneous',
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
      ...[-25, 25, 0].map((angleOffset) =>
        createBarrelTurret(
          {
            width: 20,
            length: angleOffset === 0 ? 50 : 44,
            frontWidth: 20,
            angleOffset,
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
            recoil: 0.58,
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
            heatPerShot: 3.2,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 35,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.9,
          penetration: 1.8,
          bulletSpeed: 0.68,
          bulletSize: 1.4,
          reload: 0.35,
          spread: 5,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0,
          bulletShape: 'triangle',
          bulletSides: 3,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 2,
          isAutoDrone: true
        }
      )
    ]
  },

  bentcrossbreed: {
    name: 'Bent Crossbreed',
    desc: 'Bent Hybrid Tier 5 evolution replacing the rear drone chute with a massively enlarged Honcho spawner that maintains up to 2 giant, high-durability autonomous super-drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['benthybrid'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.96,
    isDroneClass: true,
    maxDrones: 2,
    firingMode: 'simultaneous',
    turrets: [
      ...[-25, 25, 0].map((angleOffset) =>
        createBarrelTurret(
          {
            width: 20,
            length: angleOffset === 0 ? 50 : 44,
            frontWidth: 20,
            angleOffset,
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
            recoil: 0.58,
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
            heatPerShot: 3.2,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ),
      createBarrelTurret(
        {
          width: 40,
          length: 38,
          frontWidth: 54,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          bulletRadius: 28
        },
        {
          damage: 3.2,
          penetration: 12.0,
          bulletSpeed: 0.54,
          bulletSize: 1.0,
          reload: 4.0,
          spread: 0,
          recoil: 0,
          knockback: 2.0,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 2,
          isAutoDrone: true
        }
      )
    ]
  },

  triprid: {
    name: 'Triprid',
    desc: 'Bent Hybrid and Triplet Tier 5 evolution pairing Triplet\'s three parallel forward cannons with a rear autonomous spawner maintaining 2 self-guiding drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['benthybrid', 'triplet'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
    firingMode: 'alternating',
    turrets: [
      ...[
        { yOffset: -12, length: 44, fireDelay: 0.5 },
        { yOffset: 12, length: 44, fireDelay: 0.5 },
        { yOffset: 0, length: 50, fireDelay: 0 }
      ].map(({ yOffset, length, fireDelay }) =>
        createBarrelTurret(
          {
            width: 20,
            length,
            frontWidth: 20,
            angleOffset: 0,
            xOffset: 0,
            yOffset
          },
          {
            damage: 0.60,
            penetration: 0.72,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 0.95,
            spread: 1,
            recoil: 0.24,
            knockback: 0.9,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3,
            fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 2.8,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 35,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.9,
          penetration: 1.5,
          bulletSpeed: 0.65,
          bulletSize: 1.4,
          reload: 0.35,
          spread: 5,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0,
          bulletShape: 'triangle',
          bulletSides: 3,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 2,
          isAutoDrone: true
        }
      )
    ]
  },

  splithybrid: {
    name: 'Split Hybrid',
    desc: 'Bent Hybrid and Split Shot Tier 5 evolution pairing Split Shot\'s five layered front barrels with a rear autonomous spawner maintaining 2 self-guiding drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['benthybrid', 'splitshot'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
    firingMode: 'simultaneous',
    turrets: [
      ...[
        { angleOffset: -30, length: 44, isInner: false },
        { angleOffset: 30, length: 44, isInner: false },
        { angleOffset: -15, length: 47, isInner: true },
        { angleOffset: 15, length: 47, isInner: true },
        { angleOffset: 0, length: 50, isInner: false }
      ].map(({ angleOffset, length, isInner }) =>
        createBarrelTurret(
          {
            width: isInner ? 12 : 20,
            length,
            frontWidth: isInner ? 12 : 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: isInner ? 0.36 : 0.66,
            penetration: isInner ? 0.72 : 0.96,
            bulletSpeed: isInner ? 1.12 : 1.0,
            bulletSize: isInner ? 0.62 : 1.0,
            reload: 0.92,
            spread: 1.0,
            recoil: isInner ? 0.22 : 0.50,
            knockback: isInner ? 0.62 : 0.95,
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
            heatPerShot: isInner ? 1.4 : 2.6,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 35,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.9,
          penetration: 1.5,
          bulletSpeed: 0.65,
          bulletSize: 1.4,
          reload: 0.35,
          spread: 5,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0,
          bulletShape: 'triangle',
          bulletSides: 3,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 2,
          isAutoDrone: true
        }
      )
    ]
  },

  autobenthybrid: {
    name: 'Auto-Bent Hybrid',
    desc: 'Bent Hybrid and Auto Triple Shot Tier 5 evolution topping Triple Shot\'s front cannons and rear autonomous Drone Spawner with an uncontrolled, free-rotating roof Auto Turret.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['benthybrid', 'autotripleshot'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
    firingMode: 'simultaneous',
    turrets: [
      ...[-25, 25, 0].map((angleOffset) =>
        createBarrelTurret(
          {
            width: 20,
            length: angleOffset === 0 ? 50 : 44,
            frontWidth: 20,
            angleOffset,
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
            recoil: 0.58,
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
            heatPerShot: 3.2,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 35,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.9,
          penetration: 1.5,
          bulletSpeed: 0.65,
          bulletSize: 1.4,
          reload: 0.35,
          spread: 5,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0,
          bulletShape: 'triangle',
          bulletSides: 3,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 2,
          isAutoDrone: true
        }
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
          mountRadius: 11,
          layer: 1
        },
        {
          damage: 0.62,
          penetration: 0.82,
          bulletSpeed: 1.05,
          bulletSize: 0.82,
          reload: 0.85,
          spread: 1.5,
          recoil: 0.08,
          knockback: 0.80,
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
      )
    ]
  },

  spambrid: {
    name: 'Spambrid',
    desc: 'Bent Hybrid and Bent Gunner Tier 5 evolution mounting Bent Gunner\'s six staggered front barrels ahead of a rear autonomous spawner maintaining 2 self-guiding drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['benthybrid', 'bentgunner'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: -25, yOffset: -19, width: 10, length: 24, fireDelay: 0.333 },
        { angleOffset: 25, yOffset: 19, width: 10, length: 24, fireDelay: 0.833 },
        { angleOffset: -25, yOffset: -9, width: 11, length: 33, fireDelay: 0.167 },
        { angleOffset: 25, yOffset: 9, width: 11, length: 33, fireDelay: 0.667 },
        { angleOffset: 0, yOffset: -9, width: 12, length: 36, fireDelay: 0 },
        { angleOffset: 0, yOffset: 9, width: 12, length: 36, fireDelay: 0.5 }
      ].map(({ angleOffset, yOffset, width, length, fireDelay }) =>
        createBarrelTurret(
          {
            width,
            length,
            frontWidth: width,
            angleOffset,
            xOffset: 0,
            yOffset
          },
          {
            damage: 0.38,
            penetration: 0.48,
            bulletSpeed: 1.12,
            bulletSize: 0.80,
            reload: 0.88,
            spread: 1.8,
            recoil: 0.10,
            knockback: 0.55,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay,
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
            overheatLockoutTime: 2.0
          }
        )
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 35,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.9,
          penetration: 1.5,
          bulletSpeed: 0.65,
          bulletSize: 1.4,
          reload: 0.35,
          spread: 5,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0,
          bulletShape: 'triangle',
          bulletSides: 3,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 2,
          isAutoDrone: true
        }
      )
    ]
  },

  junker: {
    name: 'Junker',
    desc: 'Bent Hybrid and Bent Minigun Tier 5 evolution pairing Bent Minigun\'s stacked sequential burst barrels and Sniper optics with a rear autonomous spawner maintaining 2 self-guiding drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['benthybrid', 'bentminigun'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: -25, width: 20, lengths: [44, 38], delays: [0, 0.5] },
        { angleOffset: 25, width: 20, lengths: [44, 38], delays: [0, 0.5] },
        { angleOffset: 0, width: 22, lengths: [54, 48, 42], delays: [0, 0.333, 0.667] }
      ].flatMap(({ angleOffset, width, lengths, delays }) =>
        lengths.map((length, idx) =>
          createBarrelTurret(
            {
              width,
              length,
              frontWidth: width,
              angleOffset,
              xOffset: 0,
              yOffset: 0
            },
            {
              damage: 0.34,
              penetration: 0.60,
              bulletSpeed: 1.24,
              bulletSize: 0.88,
              reload: 0.82,
              spread: 0.75,
              recoil: 0.11,
              knockback: 0.60,
              launchSpeed: 1,
              bulletsPerShot: 1,
              lifetime: 3.0,
              fireDelay: delays[idx],
              bulletShape: 'circle',
              bulletSides: 0,
              bulletInnerRadius: 0.45,
              bulletAngleOffset: 0,
              bulletSpinSpeed: 0
            },
            {
              type: 'THERMAL',
              heatPerShot: 0.90,
              coolRate: 16,
              overheatLockoutTime: 2.0
            }
          )
        )
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 35,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.9,
          penetration: 1.5,
          bulletSpeed: 0.65,
          bulletSize: 1.4,
          reload: 0.35,
          spread: 5,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0,
          bulletShape: 'triangle',
          bulletSides: 3,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 2,
          isAutoDrone: true
        }
      )
    ]
  },

  bentcatcher: {
    name: 'Bent Catcher',
    desc: 'Bent Hybrid and Triple Trapper Tier 5 evolution combining Triple Trapper\'s three splayed front chutes with a rear autonomous spawner maintaining 2 self-guiding drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['benthybrid', 'waarrk'],
    shopCost: 28000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
    firingMode: 'simultaneous',
    turrets: [
      ...[
        { angleOffset: -25, baseLength: 28, tipLength: 12, tipFrontWidth: 31 },
        { angleOffset: 25, baseLength: 28, tipLength: 12, tipFrontWidth: 31 },
        { angleOffset: 0, baseLength: 34, tipLength: 13, tipFrontWidth: 32 }
      ].flatMap(({ angleOffset, baseLength, tipLength, tipFrontWidth }) => [
        createBarrelTurret(
          {
            width: 18,
            length: baseLength,
            frontWidth: 18,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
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
            reload: 0.78,
            spread: 1,
            recoil: 0,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 15,
            fireDelay: 0
          }
        ),
        createBarrelTurret(
          {
            width: 18,
            length: tipLength,
            frontWidth: tipFrontWidth,
            angleOffset,
            xOffset: baseLength,
            yOffset: 0,
            shootsBullet: true,
            playsRecoil: true,
            barrelRecoilAmount: 5,
            barrelRecoilDecay: 20
          },
          {
            damage: 0.96,
            penetration: 3.8,
            bulletSpeed: 2.1,
            bulletSize: 1.3,
            reload: 0.78,
            spread: 1.5,
            recoil: 0.25,
            knockback: 1.15,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 15,
            fireDelay: 0,
            bulletShape: 'trap',
            bulletSides: 3,
            bulletInnerRadius: 0.40,
            bulletAngleOffset: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 2.1,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            isTrap: true
          }
        )
      ]),
      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 35,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.9,
          penetration: 1.5,
          bulletSpeed: 0.65,
          bulletSize: 1.4,
          reload: 0.35,
          spread: 5,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0,
          bulletShape: 'triangle',
          bulletSides: 3,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 2,
          isAutoDrone: true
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
    shopCost: 28000,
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
    desc: 'Pion Tier 5 evolution with four faster clockwise-spinning hexagonal shields that have a 1-in-5 chance to parry incoming bullets faster toward the nearest enemy, a mouse-steerable Twin Auto Turret, Kinetic Surge Dash, and a 12-point stat cap.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['pion'],
    shopCost: 28000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    bodyDamageMultiplier: 3.8,
    speedMultiplier: 1.25,
    damageResistance: 0.46,
    maxHpMultiplier: 1.24,
    regenMultiplier: 0.35,
    inCombatRegenDelay: 6.0,
    knockbackResistance: 0.48,
    hasDashAbility: true,
    dashCooldownSec: 4,
    firingMode: 'alternating',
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
      deflectPenetrationDrain: 1.1,
      parryChance: 0.2
    },
    turrets: [
      createBarrelTurret(
        {
          width: 8.8,
          length: 21.12,
          frontWidth: 8.8,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          barrelYOffset: -5.72,
          isAutoTurret: true,
          uncontrolled: false,
          hideMount: true,
          autoGroup: 'revolutioner_twin',
          mountRadius: 11
        },

        {
          damage: 0.44,
          penetration: 1.05,
          bulletSpeed: 1.25,
          bulletSize: 0.92,
          reload: 1.0,
          spread: 0.45,
          recoil: 0.06,
          knockback: 0.8,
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
          heatPerShot: 1.1,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 900
        }
      ),

      createBarrelTurret(
        {
          width: 8.8,
          length: 21.12,
          frontWidth: 8.8,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          barrelYOffset: 5.72,
          isAutoTurret: true,
          uncontrolled: false,
          hideMount: false,
          autoGroup: 'revolutioner_twin',
          mountRadius: 11
        },

        {
          damage: 0.44,
          penetration: 1.05,
          bulletSpeed: 1.25,
          bulletSize: 0.92,
          reload: 1.0,
          spread: 0.45,
          recoil: 0.06,
          knockback: 0.8,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.2,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.1,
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
    shopCost: 28000,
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
    shopCost: 28000,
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
    shopCost: 28000,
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
    shopCost: 28000,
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
    shopCost: 28000,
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
    shopCost: 28000,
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
    shopCost: 28000,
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
    upgradesFrom: ['triplet', 'bentdouble'],
    shopCost: 28000,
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
    desc: 'Eagle and Surfer Tier 5 evolution pairing a right-click front Pounder cannon and three normal rear propulsion thrusters (left-click or Autofire) with two side Swarm Spawners at 90 degrees.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['eagle', 'surfer'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.08,
    isDroneClass: true,
    unlimitedDrones: true,
    maxDrones: 24,
    firingMode: 'alternating',
    secondaryAutoFire: false,
    droneOptions: {
      passiveForwardDrift: true,
      guardRange: 940,
      leashRange: 1120
    },
    turrets: [
      // Left Side Swarm Spawner (+90 deg, Autonomous)
      createBarrelTurret(
        {
          width: 23,
          length: 34,
          frontWidth: 14,
          angleOffset: 90,
          xOffset: 0,
          yOffset: 0,
          isAutoDrone: true
        },

        {
          damage: 0.17,
          penetration: 1.0,
          bulletSpeed: 1.3,
          bulletSize: 0.65,
          reload: 0.60,
          spread: 0.25,
          recoil: 0,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 4.3,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 24,
          isAutoDrone: true
        }
      ),

      // Right Side Swarm Spawner (-90 deg, Autonomous)
      createBarrelTurret(
        {
          width: 23,
          length: 34,
          frontWidth: 14,
          angleOffset: -90,
          xOffset: 0,
          yOffset: 0,
          isAutoDrone: true
        },

        {
          damage: 0.17,
          penetration: 1.0,
          bulletSpeed: 1.3,
          bulletSize: 0.65,
          reload: 0.60,
          spread: 0.25,
          recoil: 0,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 4.3,
          fireDelay: 0.5
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 24,
          isAutoDrone: true
        }
      ),

      // Front Pounder Main Cannon (Right-Click)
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
          penetration: 1.55,
          bulletSpeed: 0.86,
          bulletSize: 1.0,
          reload: 1.28,
          spread: 0.28,
          recoil: 2.9,
          knockback: 1.55,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.6,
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
          refillSpeed: 1.35,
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

      // Rear Center Thruster (180 deg, Left-Click / Autofire)
      createBarrelTurret(
        {
          width: 20,
          length: 43,
          frontWidth: 20,
          angleOffset: 180,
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
          fireDelay: 0.5,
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
    shopCost: 28000,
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
    shopCost: 28000,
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
    shopCost: 28000,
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
          frontWidth: 37,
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
    shopCost: 28000,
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
            frontWidth: 37,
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
    shopCost: 28000,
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
          frontWidth: 37,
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
    shopCost: 28000,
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
            frontWidth: 37,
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
    shopCost: 28000,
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
            frontWidth: 37,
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
    shopCost: 28000,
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
    shopCost: 28000,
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
    shopCost: 28000,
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
    shopCost: 28000,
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
            frontWidth: 37,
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
    shopCost: 28000,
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
            frontWidth: 37,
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
    desc: 'Gunner Tier 5 evolution mounting four Gunner-arranged pairs of stacked Dual-style burst barrels that fire alternating high-velocity two-round bursts with extended vision.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['gunner'],
    shopCost: 28000,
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
  },

  tripleflanktwin: {
    name: 'Triple Flank Twin',
    desc: 'Hexa Tank and Triple Flank Tier 5 evolution adding three single cannons tucked between three twin pairs, cycling alternating three-way volleys with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['hexatank', 'tripletwin', 'doubleflanktwin'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      // Three single cannons tucked between the three Twin assemblies (layer -1)
      ...[60, 180, -60].map(angleOffset =>
        createBarrelTurret(
          {
            width: 20,
            length: 45,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: -1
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
            fireDelay: 0.333,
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
        )
      ),
      // Three Twin assemblies spaced 120 degrees apart (0, 120, -120)
      ...[0, 120, -120].flatMap(angleOffset => [
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: -13,
            layer: 0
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
            heatPerShot: 1.25,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        ),
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 13,
            layer: 0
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
            fireDelay: 0.667,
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
        )
      ])
    ]
  },

  canvasser: {
    name: 'Canvasser',
    desc: 'Hexa Tank Tier 5 evolution mounting six equidistant cannon-in-a-cannon assemblies that fire in alternating three-way volleys, launching the smaller inner shot slightly before the heavier outer shot.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['hexatank'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      { angles: [0, 120, -120], baseDelay: 0 },
      { angles: [60, 180, -60], baseDelay: 0.5 }
    ].flatMap(group =>
      group.angles.flatMap(angleOffset => [
        // Inner narrower protruding barrel (fires first, layer -1)
        createBarrelTurret(
          {
            width: 18,
            length: 46,
            frontWidth: 18,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: -1
          },
          {
            damage: 0.42,
            penetration: 0.85,
            bulletSpeed: 1.18,
            bulletSize: 0.72,
            reload: 1.35,
            spread: 0.8,
            recoil: 0,
            knockback: 0.75,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay: group.baseDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.1,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        ),
        // Outer wider collar cannon (follows closely behind, layer 0)
        createBarrelTurret(
          {
            width: 23,
            length: 42,
            frontWidth: 23,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: 0
          },
          {
            damage: 0.68,
            penetration: 1.0,
            bulletSpeed: 1.08,
            bulletSize: 1.0,
            reload: 1.35,
            spread: 1.0,
            recoil: 0,
            knockback: 1.0,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay: group.baseDelay + 0.08,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.3,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ])
    )
  },

  doubledual: {
    name: 'Double Dual',
    desc: 'Twin Flank and Dual Tier 5 evolution mounting opposing front and rear pairs of stacked Hunter-style barrels that alternate left and right high-velocity two-round bursts with nullified recoil and Sniper vision.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['twinflank', 'dual'],
    shopCost: 28000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 180].flatMap(baseAngle => [
      // Left stacked pair (yOffset: -13): inner barrel fires first, outer sleeve follows closely
      createBarrelTurret(
        {
          width: 15,
          length: 40,
          frontWidth: 15,
          angleOffset: baseAngle,
          xOffset: 0,
          yOffset: -13,
          layer: -1
        },
        {
          damage: 0.56,
          penetration: 1.35,
          bulletSpeed: 1.85,
          bulletSize: 1.0,
          reload: 2.533,
          spread: 0.5,
          recoil: 0,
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
          maxRack: 2,
          refillSpeed: 2.25
        }
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 36,
          frontWidth: 20,
          angleOffset: baseAngle,
          xOffset: 0,
          yOffset: -13,
          layer: 0
        },
        {
          damage: 0.66,
          penetration: 1.5,
          bulletSpeed: 1.85,
          bulletSize: 1.0,
          reload: 2.533,
          spread: 0,
          recoil: 0,
          knockback: 1.1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.3,
          fireDelay: 0.05,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 2,
          refillSpeed: 2.25
        }
      ),
      // Right stacked pair (yOffset: +13)
      createBarrelTurret(
        {
          width: 15,
          length: 40,
          frontWidth: 15,
          angleOffset: baseAngle,
          xOffset: 0,
          yOffset: 13,
          layer: -1
        },
        {
          damage: 0.56,
          penetration: 1.35,
          bulletSpeed: 1.85,
          bulletSize: 1.0,
          reload: 2.533,
          spread: 0.5,
          recoil: 0,
          knockback: 1.0,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.3,
          fireDelay: 0.50,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 2,
          refillSpeed: 2.25
        }
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 36,
          frontWidth: 20,
          angleOffset: baseAngle,
          xOffset: 0,
          yOffset: 13,
          layer: 0
        },
        {
          damage: 0.66,
          penetration: 1.5,
          bulletSpeed: 1.85,
          bulletSize: 1.0,
          reload: 2.533,
          spread: 0,
          recoil: 0,
          knockback: 1.1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.3,
          fireDelay: 0.55,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 2,
          refillSpeed: 2.25
        }
      )
    ])
  },

  doublemusket: {
    name: 'Double Musket',
    desc: 'Twin Flank and Musket Tier 5 evolution mounting opposing front and rear pairs of tightly packed Rifle barrels on wide rims, alternating high-velocity rounds in both directions with nullified recoil and Sniper vision.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['twinflank', 'musket'],
    shopCost: 28000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 180].flatMap(baseAngle => [
      // Wider rim bases (layer -1)
      createBarrelTurret(
        {
          width: 26,
          length: 39,
          frontWidth: 26,
          angleOffset: baseAngle,
          xOffset: 0,
          yOffset: -10,
          layer: -1,
          shootsBullet: false,
          playsRecoil: false
        }
      ),
      createBarrelTurret(
        {
          width: 26,
          length: 39,
          frontWidth: 26,
          angleOffset: baseAngle,
          xOffset: 0,
          yOffset: 10,
          layer: -1,
          shootsBullet: false,
          playsRecoil: false
        }
      ),
      // Narrower high-velocity Rifle barrels (layer 0)
      createBarrelTurret(
        {
          width: 18,
          length: 45,
          frontWidth: 18,
          angleOffset: baseAngle,
          xOffset: 0,
          yOffset: -10,
          layer: 0,
          barrelRecoilAmount: 5.5
        },
        {
          damage: 0.58,
          penetration: 1.45,
          bulletSpeed: 1.9,
          bulletSize: 1,
          reload: 1.05,
          spread: 0.25,
          recoil: 0,
          knockback: 0.95,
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
      ),
      createBarrelTurret(
        {
          width: 18,
          length: 45,
          frontWidth: 18,
          angleOffset: baseAngle,
          xOffset: 0,
          yOffset: 10,
          layer: 0,
          barrelRecoilAmount: 5.5
        },
        {
          damage: 0.58,
          penetration: 1.45,
          bulletSpeed: 1.9,
          bulletSize: 1,
          reload: 1.05,
          spread: 0.25,
          recoil: 0,
          knockback: 0.95,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.3,
          fireDelay: 0.5,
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
    ])
  },

  overdoubletwin: {
    name: 'Overdouble Twin',
    desc: 'Twin Flank and Overseer Tier 5 evolution pairing opposing front and rear Twin cannons with two side-mounted Drone Spawners maintaining up to 8 controllable drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['twinflank', 'overseer'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 8,
    firingMode: 'alternating',
    statLabelOverrides: {
      shellSpeed: 'Weapon Speed',
      shellPenetration: 'Weapon Penetration',
      shellDamage: 'Weapon Damage',
      reloadSpeed: 'Weapon Reload'
    },
    turrets: [
      // Two side Overseer Drone Spawners at ±90 deg (drawn behind Twin barrels)
      ...[90, -90].map(angleOffset =>
        createBarrelTurret(
          {
            width: 20,
            length: 35,
            frontWidth: 37,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: -1,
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
            maxDrones: 8,
            isAutoDrone: false
          }
        )
      ),
      // Front and rear Twin Flank cannons (layer 0)
      ...[0, 180].flatMap(baseAngle => [
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset: baseAngle,
            xOffset: 0,
            yOffset: -13,
            layer: 0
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
            heatPerShot: 2.3,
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
            yOffset: 13,
            layer: 0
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
            heatPerShot: 2.3,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ])
    ]
  },

  threefold: {
    name: 'Threefold',
    desc: 'Triple Shot and Dual Tier 5 evolution replacing all three fanned barrels with stacked Hunter-style burst pairs that fire simultaneous rapid two-round bursts with Sniper vision.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['tripleshot', 'dual'],
    shopCost: 28000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [
      // Inner lead barrels (drawn beneath outer sleeves)
      ...[
        { angleOffset: -25, length: 44 },
        { angleOffset: 25, length: 44 },
        { angleOffset: 0, length: 50 }
      ].map(({ angleOffset, length }) =>
        createBarrelTurret(
          {
            width: 15,
            length,
            frontWidth: 15,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: -1
          },
          {
            damage: 0.50,
            penetration: 1.35,
            bulletSpeed: 1.85,
            bulletSize: 1.0,
            reload: 2.533,
            spread: 0.5,
            recoil: 0.25,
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
            maxRack: 2,
            refillSpeed: 2.25
          }
        )
      ),
      // Outer follow-up sleeves (center drawn last on top of side sleeves)
      ...[
        { angleOffset: -25, length: 40 },
        { angleOffset: 25, length: 40 },
        { angleOffset: 0, length: 46 }
      ].map(({ angleOffset, length }) =>
        createBarrelTurret(
          {
            width: 20,
            length,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: 0
          },
          {
            damage: 0.60,
            penetration: 1.5,
            bulletSpeed: 1.85,
            bulletSize: 1.0,
            reload: 2.533,
            spread: 0,
            recoil: 0.25,
            knockback: 1.1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.3,
            fireDelay: 0.05,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'READY_RACK',
            maxRack: 2,
            refillSpeed: 2.25
          }
        )
      )
    ]
  },

  flintlock: {
    name: 'Flintlock',
    desc: 'Triple Shot and Musket Tier 5 evolution mounting three fanned Rifle barrels over wide Musket recoil collars, firing simultaneous high-velocity rounds with Sniper vision.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['tripleshot', 'musket'],
    shopCost: 28000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [
      // Wider Musket rim collars (layer -1)
      ...[
        { angleOffset: -25, length: 38 },
        { angleOffset: 25, length: 38 },
        { angleOffset: 0, length: 42 }
      ].map(({ angleOffset, length }) =>
        createBarrelTurret(
          {
            width: 26,
            length,
            frontWidth: 26,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: -1,
            shootsBullet: false,
            playsRecoil: false
          }
        )
      ),
      // Narrower high-velocity Rifle barrels (layer 0)
      ...[
        { angleOffset: -25, length: 44 },
        { angleOffset: 25, length: 44 },
        { angleOffset: 0, length: 50 }
      ].map(({ angleOffset, length }) =>
        createBarrelTurret(
          {
            width: 18,
            length,
            frontWidth: 18,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: 0,
            barrelRecoilAmount: 5.5
          },
          {
            damage: 0.58,
            penetration: 1.45,
            bulletSpeed: 1.9,
            bulletSize: 1,
            reload: 1.05,
            spread: 0.25,
            recoil: 0.50,
            knockback: 0.95,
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
      )
    ]
  },

  megatwintrapper: {
    name: 'Mega Twin Trapper',
    desc: 'Twin Trapper Tier 5 evolution mounting dual splayed Mega Trapper launchers backed by cosmetic rear stabilizer connectors, firing alternating oversized, high-durability Mega Traps.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['twintrapper'],
    shopCost: 28000,
    cameraZoom: 0.72,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: -6, connAngle: 174, yOffset: -15.5, connYOffset: 15.5, fireDelay: 0 },
        { angleOffset: 6, connAngle: -174, yOffset: 15.5, connYOffset: -15.5, fireDelay: 0.5 }
      ].flatMap(({ angleOffset, connAngle, yOffset, connYOffset, fireDelay }) => [
        // Cosmetic rear stabilizer connector behind each Mega Trapper chute
        createBarrelTurret(
          {
            width: 29,
            length: 15,
            frontWidth: 13,
            angleOffset: connAngle,
            xOffset: 0,
            yOffset: connYOffset,
            layer: -1,
            shootsBullet: false,
            playsRecoil: false
          }
        ),
        createBarrelTurret(
          {
            width: 27,
            length: 29,
            frontWidth: 27,
            angleOffset,
            xOffset: 0,
            yOffset,
            layer: 0,
            shootsBullet: false,
            playsRecoil: true,
            barrelRecoilAmount: 6,
            barrelRecoilDecay: 18
          },
          {
            damage: 1,
            penetration: 1,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 1.32,
            spread: 1,
            recoil: 0,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 15,
            fireDelay
          }
        ),
        createBarrelTurret(
          {
            width: 27,
            length: 14,
            frontWidth: 44,
            angleOffset,
            xOffset: 29,
            yOffset,
            layer: 0,
            shootsBullet: true,
            playsRecoil: true,
            barrelRecoilAmount: 6,
            barrelRecoilDecay: 18
          },
          {
            damage: 2.05,
            penetration: 5.8,
            bulletSpeed: 2.4,
            bulletSize: 1.48,
            reload: 1.32,
            spread: 1.4,
            recoil: 0.65,
            knockback: 1.0,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 15,
            fireDelay,
            bulletShape: 'trap',
            bulletSides: 3,
            bulletInnerRadius: 0.40,
            bulletAngleOffset: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 2.8,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            isTrap: true
          }
        )
      ])
    ]
  },

  executor: {
    name: 'Executor',
    desc: 'Bushwhacker and Assassin Tier 5 evolution pairing an Assassin-collared heavy sniper barrel with a reinforced rear trap launcher for fortified long-range ambushes.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['bushwhacker', 'assassin'],
    shopCost: 28000,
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
          layer: 0,
          barrelRecoilAmount: 7
        },
        {
          damage: 1.25,
          penetration: 2.15,
          bulletSpeed: 2.12,
          bulletSize: 0.95,
          reload: 1.65,
          spread: 0,
          recoil: 1.75,
          knockback: 1.3,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.6,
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
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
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
          reload: 0.72,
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
          damage: 1.6,
          penetration: 5.2,
          bulletSpeed: 2.3,
          bulletSize: 1.5,
          reload: 0.72,
          spread: 1.5,
          recoil: 0.45,
          knockback: 1.25,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 24,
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

  coilgun: {
    name: 'Coilgun',
    desc: 'Railgun and Assassin Tier 5 evolution extending the accelerator side rails and heavy center barrel above a reinforced trapezoidal base for extreme velocity and piercing power.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['railgun', 'assassin'],
    shopCost: 28000,
    cameraZoom: 0.64,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 5,
          length: 57,
          frontWidth: 5,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -9,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),
      createBarrelTurret(
        {
          width: 5,
          length: 57,
          frontWidth: 5,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 9,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),
      createBarrelTurret(
        {
          width: 13,
          length: 63,
          frontWidth: 13,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 7.5
        },
        {
          damage: 1.25,
          penetration: 2.55,
          bulletSpeed: 2.45,
          bulletSize: 0.80,
          reload: 1.85,
          spread: 0,
          recoil: 1.5,
          knockback: 1.35,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.7,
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
          width: 40,
          length: 17,
          frontWidth: 23,
          angleOffset: 0,
          xOffset: 10,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  sharpshooter: {
    name: 'Sharpshooter',
    desc: 'Single and Sniper Tier 5 evolution extending the collared cannon slightly past Single length to fire pinpoint Sniper rounds with faster fire rate, higher penetration, and extended vision.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['single', 'sniper'],
    shopCost: 28000,
    cameraZoom: 0.73,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 56,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          barrelRecoilAmount: 6.5
        },
        {
          damage: 1.05,
          penetration: 2.1,
          bulletSpeed: 2.05,
          bulletSize: 0.92,
          reload: 1.25,
          spread: 0,
          recoil: 1.4,
          knockback: 1.2,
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
          maxRack: 1,
          refillSpeed: 1.0
        }
      ),
      createBarrelTurret(
        {
          width: 48,
          length: 30,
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

  butcher: {
    name: 'Butcher',
    desc: 'Hunter and Bushwhacker Tier 5 evolution pairing Hunter\'s stacked dual burst cannons in front with a reinforced rear Trap launcher for long-range burst fire and defensive caltrops.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['hunter', 'bushwhacker', 'trapguard'],
    shopCost: 28000,
    cameraZoom: 0.70,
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
          yOffset: 0,
          barrelRecoilAmount: 7
        },
        {
          damage: 0.90,
          penetration: 1.85,
          bulletSpeed: 2.02,
          bulletSize: 0.90,
          reload: 2.35,
          spread: 0.6,
          recoil: 0.20,
          knockback: 1.15,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.4,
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
          yOffset: 0,
          barrelRecoilAmount: 7
        },
        {
          damage: 0.95,
          penetration: 1.95,
          bulletSpeed: 2.02,
          bulletSize: 1.0,
          reload: 2.35,
          spread: 0,
          recoil: 0.20,
          knockback: 1.25,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.4,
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
          reload: 0.72,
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
          damage: 1.6,
          penetration: 5.2,
          bulletSpeed: 2.3,
          bulletSize: 1.5,
          reload: 0.72,
          spread: 1.5,
          recoil: 0.45,
          knockback: 1.25,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 24,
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

  reverberator: {
    name: 'Reverberator',
    desc: 'Hunter and Railgun Tier 5 evolution pairing narrow twin-stacked accelerator barrels framed by side rails above a sloped base, firing high-speed, high-penetration compact bursts.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['hunter', 'railgun'],
    shopCost: 28000,
    cameraZoom: 0.66,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 5,
          length: 48,
          frontWidth: 5,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -9,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),
      createBarrelTurret(
        {
          width: 5,
          length: 48,
          frontWidth: 5,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 9,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),
      createBarrelTurret(
        {
          width: 12,
          length: 62,
          frontWidth: 12,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 7
        },
        {
          damage: 0.85,
          penetration: 2.25,
          bulletSpeed: 2.32,
          bulletSize: 0.72,
          reload: 2.35,
          spread: 0.3,
          recoil: 0.25,
          knockback: 1.15,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.6,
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
          width: 17,
          length: 55,
          frontWidth: 17,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 7
        },
        {
          damage: 0.95,
          penetration: 2.4,
          bulletSpeed: 2.32,
          bulletSize: 0.78,
          reload: 2.35,
          spread: 0,
          recoil: 0.30,
          knockback: 1.25,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.6,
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
      ),
      createBarrelTurret(
        {
          width: 40,
          length: 17,
          frontWidth: 23,
          angleOffset: 0,
          xOffset: 10,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  machgun: {
    name: 'Machgun',
    desc: 'Railgun and Minigun Tier 5 evolution stacking three compact Minigun barrels between Railgun accelerator side rails over a sloped breech base to stream rapid, high-speed, high-penetration compact rounds.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['railgun', 'minigun'],
    shopCost: 28000,
    cameraZoom: 0.68,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 5,
          length: 54,
          frontWidth: 5,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -9,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),
      createBarrelTurret(
        {
          width: 5,
          length: 54,
          frontWidth: 5,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 9,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),
      createBarrelTurret(
        {
          width: 14,
          length: 62,
          frontWidth: 14,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 5
        },
        {
          damage: 0.50,
          penetration: 1.20,
          bulletSpeed: 1.75,
          bulletSize: 0.68,
          reload: 0.76,
          spread: 0.25,
          recoil: 0.14,
          knockback: 0.75,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.4,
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
          width: 14,
          length: 57,
          frontWidth: 14,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 5
        },
        {
          damage: 0.50,
          penetration: 1.20,
          bulletSpeed: 1.75,
          bulletSize: 0.68,
          reload: 0.76,
          spread: 0.25,
          recoil: 0.14,
          knockback: 0.75,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.4,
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
          width: 14,
          length: 52,
          frontWidth: 14,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 5
        },
        {
          damage: 0.50,
          penetration: 1.20,
          bulletSpeed: 1.75,
          bulletSize: 0.68,
          reload: 0.76,
          spread: 0.25,
          recoil: 0.14,
          knockback: 0.75,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.4,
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
      ),
      createBarrelTurret(
        {
          width: 40,
          length: 17,
          frontWidth: 23,
          angleOffset: 0,
          xOffset: 10,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  avian: {
    name: 'Avian',
    desc: 'Tri-Angle and Single Tier 5 evolution pairing a collared rapid-cycling Single cannon fired on right-click against three rear propulsion thrusters fired by left-click or Autofire (E).',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['triangle', 'single', 'falcon'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.09,
    firingMode: 'alternating',
    secondaryAutoFire: false,
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 45,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          barrelRecoilAmount: 6.5
        },

        {
          damage: 0.96,
          penetration: 1.24,
          bulletSpeed: 1.18,
          bulletSize: 1.0,
          reload: 0.70,
          spread: 0.5,
          recoil: 1.0,
          knockback: 1.05,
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
          minRefillSec: 0.45,
          fireTrigger: 'secondary'
        }
      ),

      createBarrelTurret(
        {
          width: 48,
          length: 30,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),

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

      createBarrelTurret(
        {
          width: 20,
          length: 43,
          frontWidth: 20,
          angleOffset: 180,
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
          fireDelay: 0.5,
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
      )
    ]
  },

  raven: {
    name: 'Raven',
    desc: 'Tri-Angle and Railgun Tier 5 evolution pairing a high-velocity railed accelerator cannon fired on right-click against three rear propulsion thrusters fired by left-click or Autofire (E).',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['triangle', 'railgun', 'falcon'],
    shopCost: 28000,
    cameraZoom: 0.70,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.07,
    firingMode: 'alternating',
    secondaryAutoFire: false,
    turrets: [
      createBarrelTurret(
        {
          width: 5,
          length: 48,
          frontWidth: 5,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -9,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),

      createBarrelTurret(
        {
          width: 5,
          length: 48,
          frontWidth: 5,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 9,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),

      createBarrelTurret(
        {
          width: 13,
          length: 55,
          frontWidth: 13,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 7
        },

        {
          damage: 1.05,
          penetration: 2.2,
          bulletSpeed: 2.28,
          bulletSize: 0.74,
          reload: 1.70,
          spread: 0,
          recoil: 1.5,
          knockback: 1.25,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.6,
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
          refillSpeed: 1.05,
          fireTrigger: 'secondary'
        }
      ),

      createBarrelTurret(
        {
          width: 40,
          length: 17,
          frontWidth: 23,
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
          recoil: 0.68,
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
          heatPerShot: 0.8,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          fireTrigger: 'primary'
        }
      ),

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
          recoil: 0.68,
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
          heatPerShot: 0.8,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          fireTrigger: 'primary'
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 43,
          frontWidth: 20,
          angleOffset: 180,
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
          recoil: 0.68,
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
          heatPerShot: 0.8,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          fireTrigger: 'primary'
        }
      )
    ]
  },

  shoebill: {
    name: 'Shoebill',
    desc: 'Tri-Angle and Mega Trapper Tier 5 evolution pairing an enlarged front Mega Trap launcher fired on right-click against three rear propulsion thrusters fired by left-click or Autofire (E).',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['triangle', 'megatrapper', 'cockatiel'],
    shopCost: 28000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.08,
    firingMode: 'alternating',
    secondaryAutoFire: false,
    turrets: [
      createBarrelTurret(
        {
          width: 34,
          length: 30,
          frontWidth: 34,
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
          reload: 1.32,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 14,
          fireDelay: 0
        },

        {
          fireTrigger: 'secondary'
        }
      ),

      createBarrelTurret(
        {
          width: 34,
          length: 18,
          frontWidth: 58,
          angleOffset: 0,
          xOffset: 30,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true
        },

        {
          damage: 2.5,
          penetration: 6.8,
          bulletSpeed: 2.5,
          bulletSize: 1.55,
          reload: 1.32,
          spread: 1.2,
          recoil: 1.25,
          knockback: 0.9,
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
          type: 'READY_RACK',
          maxRack: 3,
          refillSpeed: 0.88,
          isTrap: true,
          fireTrigger: 'secondary'
        }
      ),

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

      createBarrelTurret(
        {
          width: 20,
          length: 43,
          frontWidth: 20,
          angleOffset: 180,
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
          fireDelay: 0.5,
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
      )
    ]
  },

  ransacker: {
    name: 'Ransacker',
    desc: 'Rifle and Bushwhacker Tier 5 evolution pairing a high-velocity front Rifle cannon with a rear defensive Trap launcher while keeping Sniper vision.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['rifle', 'bushwhacker', 'trapguard'],
    shopCost: 28000,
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
          damage: 0.92,
          penetration: 2.0,
          bulletSpeed: 2.05,
          bulletSize: 1,
          reload: 1.0,
          spread: 0.15,
          recoil: 1.0,
          knockback: 1.05,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.4,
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
          refillSpeed: 1.4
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
          damage: 1.5,
          penetration: 4.8,
          bulletSpeed: 2.25,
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
          refillSpeed: 1.05,
          isTrap: true
        }
      )
    ]
  },

  thunderclap: {
    name: 'Thunderclap',
    desc: 'Rifle and Railgun Tier 5 evolution flanking the long center barrel with twin pairs of accelerator side rails over a sloped breech base to fire ultra-high-velocity piercing rounds faster than Rifle.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['rifle', 'railgun'],
    shopCost: 28000,
    cameraZoom: 0.68,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 5,
          length: 49,
          frontWidth: 5,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -15,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),
      createBarrelTurret(
        {
          width: 5,
          length: 49,
          frontWidth: 5,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 15,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),
      createBarrelTurret(
        {
          width: 5,
          length: 49,
          frontWidth: 5,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -11,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),
      createBarrelTurret(
        {
          width: 5,
          length: 49,
          frontWidth: 5,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 11,
          layer: 0,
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
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 7
        },

        {
          damage: 0.96,
          penetration: 2.15,
          bulletSpeed: 2.48,
          bulletSize: 0.96,
          reload: 1.12,
          spread: 0.04,
          recoil: 1.25,
          knockback: 1.2,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.6,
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
          refillSpeed: 1.32
        }
      ),
      createBarrelTurret(
        {
          width: 44,
          length: 18,
          frontWidth: 22,
          angleOffset: 0,
          xOffset: 10,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  blare: {
    name: 'Blare',
    desc: 'Artillery and Shotgun Tier 5 evolution pairing a wide trapezoid-collared central Shotgun cannon firing a dense multi-pellet spread blast with two flanking angled rapid-fire Artillery cheek cannons.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['artillery', 'shotgun'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 12,
          length: 40,
          frontWidth: 12,
          angleOffset: -6,
          xOffset: 0,
          yOffset: -13.5,
          layer: -1,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },

        {
          damage: 0.48,
          penetration: 0.90,
          bulletSpeed: 1.08,
          bulletSize: 1.0,
          reload: 0.70,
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
          heatPerShot: 2.1,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 12,
          length: 40,
          frontWidth: 12,
          angleOffset: 6,
          xOffset: 0,
          yOffset: 13.5,
          layer: -1,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },

        {
          damage: 0.48,
          penetration: 0.90,
          bulletSpeed: 1.08,
          bulletSize: 1.0,
          reload: 0.70,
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
          heatPerShot: 2.1,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 31,
          length: 49,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 16
        },

        {
          damage: 0.56,
          penetration: 0.70,
          bulletSpeed: 1.12,
          bulletSize: 0.60,
          reload: 1.35,
          spread: 9.0,
          recoil: 1.5,
          knockback: 1.0,
          launchSpeed: 1,
          bulletsPerShot: 5,
          lifetime: 2.6,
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
          refillSpeed: 1.3,
          bulletSpeedJitter: 0.20
        }
      ),

      createBarrelTurret(
        {
          width: 31,
          length: 48,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 16
        },

        {
          damage: 0.50,
          penetration: 0.65,
          bulletSpeed: 0.94,
          bulletSize: 0.46,
          reload: 1.35,
          spread: 16.0,
          recoil: 1.2,
          knockback: 0.9,
          launchSpeed: 1,
          bulletsPerShot: 5,
          lifetime: 2.5,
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
          refillSpeed: 1.3,
          bulletSpeedJitter: 0.20
        }
      ),

      createBarrelTurret(
        {
          width: 46,
          length: 24,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 8,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  erne: {
    name: 'Erne',
    desc: 'Artillery and Tri-Angle Tier 5 evolution pairing a front Pounder cannon and twin angled rapid-fire cheek guns on right-click against three rear propulsion thrusters fired by left-click or Autofire (E).',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['artillery', 'triangle', 'eagle'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.08,
    firingMode: 'alternating',
    secondaryAutoFire: false,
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
          damage: 0.48,
          penetration: 0.90,
          bulletSpeed: 1.08,
          bulletSize: 1.0,
          reload: 0.70,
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
          heatPerShot: 2.1,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          fireTrigger: 'secondary'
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
          damage: 0.48,
          penetration: 0.90,
          bulletSpeed: 1.08,
          bulletSize: 1.0,
          reload: 0.70,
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
          heatPerShot: 2.1,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          fireTrigger: 'secondary'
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
          damage: 2.0,
          penetration: 1.6,
          bulletSpeed: 0.82,
          bulletSize: 1.0,
          reload: 1.4,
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
          refillSpeed: 1.28,
          fireTrigger: 'secondary'
        }
      ),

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

      createBarrelTurret(
        {
          width: 20,
          length: 43,
          frontWidth: 20,
          angleOffset: 180,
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
          fireDelay: 0.5,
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
      )
    ]
  },

  outrider: {
    name: 'Outrider',
    desc: 'Artillery and Trap Guard Tier 5 evolution pairing a front Pounder main cannon and twin angled rapid-fire cheek guns with a rear defensive Trap launcher.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['artillery', 'trapguard'],
    shopCost: 28000,
    cameraZoom: 0.78,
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
          damage: 0.48,
          penetration: 0.90,
          bulletSpeed: 1.08,
          bulletSize: 1.0,
          reload: 0.70,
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
          heatPerShot: 2.1,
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
          damage: 0.48,
          penetration: 0.90,
          bulletSpeed: 1.08,
          bulletSize: 1.0,
          reload: 0.70,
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
          heatPerShot: 2.1,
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
          damage: 2.0,
          penetration: 1.6,
          bulletSpeed: 0.82,
          bulletSize: 1.0,
          reload: 1.4,
          spread: 0.3,
          recoil: 2.0,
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
          refillSpeed: 1.28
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
          damage: 1.5,
          penetration: 4.8,
          bulletSpeed: 2.25,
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
          refillSpeed: 1.05,
          isTrap: true
        }
      )
    ]
  },

  unity: {
    name: 'Unity',
    desc: 'Artillery and Mingler Tier 5 evolution mounting six equidistant Pounder cannons around the hull with six smaller rapid Artillery cannons tucked between them, cycling alternating three-way volleys with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['artillery', 'mingler', 'hexatank'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angles: [30, 150, -90], fireDelay: 0.25 },
        { angles: [90, -150, -30], fireDelay: 0.75 }
      ].flatMap(group =>
        group.angles.map(angleOffset =>
          createBarrelTurret(
            {
              width: 12,
              length: 38,
              frontWidth: 12,
              angleOffset,
              xOffset: 0,
              yOffset: 0,
              layer: -1,
              barrelRecoilAmount: 5,
              barrelRecoilDecay: 20
            },

            {
              damage: 0.42,
              penetration: 0.82,
              bulletSpeed: 1.08,
              bulletSize: 0.85,
              reload: 0.85,
              spread: 1.8,
              recoil: 0,
              knockback: 0.7,
              launchSpeed: 1,
              bulletsPerShot: 1,
              lifetime: 2.9,
              fireDelay: group.fireDelay,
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
              overheatLockoutTime: 2.0
            }
          )
        )
      ),

      ...[0, 60, 120, 180, -120, -60].map((angleOffset, idx) =>
        createBarrelTurret(
          {
            width: 26,
            length: 44,
            frontWidth: 26,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: 0,
            barrelRecoilAmount: 8,
            barrelRecoilDecay: 16
          },

          {
            damage: 1.25,
            penetration: 1.35,
            bulletSpeed: 0.85,
            bulletSize: 0.96,
            reload: 1.45,
            spread: 0.4,
            recoil: 0,
            knockback: 1.2,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.3,
            fireDelay: (idx % 2) * 0.5,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },

          {
            type: 'THERMAL',
            heatPerShot: 2.1,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      )
    ]
  },

  machinemegatrapper: {
    name: 'Machine Mega Trapper',
    desc: 'Machine Trapper and Mega Trapper Tier 5 evolution scaling the flared spray chute to Mega caliber to scatter massive, highly durable Mega Traps rapidly across a wide cone.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['machinetrapper', 'megatrapper'],
    shopCost: 28000,
    cameraZoom: 0.74,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 28,
          length: 34,
          frontWidth: 40,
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
          reload: 0.78,
          spread: 5.5,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 14,
          fireDelay: 0
        }
      ),

      createBarrelTurret(
        {
          width: 40,
          length: 16,
          frontWidth: 64,
          angleOffset: 0,
          xOffset: 34,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true
        },

        {
          damage: 2.05,
          penetration: 5.8,
          bulletSpeed: 2.55,
          bulletSize: 1.50,
          reload: 0.78,
          spread: 5.5,
          recoil: 0.95,
          knockback: 0.95,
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
          heatPerShot: 4.0,
          coolRate: 16,
          overheatLockoutTime: 2.2,
          isTrap: true
        }
      )
    ]
  },

  gadgetgun: {
    name: 'Gadget Gun',
    desc: 'Machine Gun and Single Tier 5 evolution pairing a Single trapezoid breech collar with a flared Machine Gun muzzle, firing faster, harder-hitting, higher-penetration rapid scatter streams.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['machinegun', 'single'],
    shopCost: 28000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 46,
          length: 28,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),

      createBarrelTurret(
        {
          width: 24,
          length: 19,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 28,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 5.5
        },

        {
          damage: 0.84,
          penetration: 1.24,
          bulletSpeed: 1.18,
          bulletSize: 0.92,
          reload: 0.42,
          spread: 4.2,
          recoil: 0.65,
          knockback: 1.05,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.1,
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
          overheatLockoutTime: 2.1
        }
      )
    ]
  },

  garrison: {
    name: 'Garrison',
    desc: 'Trap Guard and Mega Trapper Tier 5 evolution pairing a reinforced front Basic cannon with an enlarged rear Mega Trapper launcher firing massive, highly durable Mega Traps.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['trapguard', 'megatrapper'],
    shopCost: 28000,
    cameraZoom: 0.76,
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
          damage: 1.15,
          penetration: 1.18,
          bulletSpeed: 1.12,
          bulletSize: 1.0,
          reload: 0.88,
          spread: 0.9,
          recoil: 0.95,
          knockback: 1.05,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.1,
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
          refillSpeed: 1.5
        }
      ),

      createBarrelTurret(
        {
          width: 34,
          length: 30,
          frontWidth: 34,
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
          reload: 1.3,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 15,
          fireDelay: 0
        }
      ),

      createBarrelTurret(
        {
          width: 34,
          length: 18,
          frontWidth: 58,
          angleOffset: 180,
          xOffset: 30,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true
        },

        {
          damage: 2.5,
          penetration: 6.8,
          bulletSpeed: 2.55,
          bulletSize: 1.55,
          reload: 1.3,
          spread: 1.2,
          recoil: 1.2,
          knockback: 0.95,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 15,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },

        {
          type: 'READY_RACK',
          maxRack: 3,
          refillSpeed: 0.9,
          isTrap: true
        }
      )
    ]
  },

  overtrapguard: {
    name: 'Overtrap Guard',
    desc: 'Trap Guard and Overseer Tier 5 evolution pairing a forward Basic cannon and rear Trap launcher with two side-mounted Overseer Drone Spawners maintaining up to 8 controllable drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['trapguard', 'overseer', 'overtrapper'],
    shopCost: 28000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 8,
    statLabelOverrides: {
      shellSpeed: 'Weapon Speed',
      shellPenetration: 'Weapon Penetration',
      shellDamage: 'Weapon Damage',
      reloadSpeed: 'Weapon Reload'
    },
    turrets: [
      ...[90, -90].map(angleOffset =>
        createBarrelTurret(
          {
            width: 20,
            length: 35,
            frontWidth: 37,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: -1,
            isAutoDrone: false
          },
          {
            damage: 0.72,
            penetration: 2.1,
            bulletSpeed: 0.88,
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
            maxDrones: 8,
            isAutoDrone: false
          }
        )
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0
        },

        {
          damage: 1.05,
          penetration: 1.1,
          bulletSpeed: 1.08,
          bulletSize: 1.0,
          reload: 0.92,
          spread: 1.0,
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
          type: 'READY_RACK',
          maxRack: 3,
          refillSpeed: 1.4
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
          layer: 0,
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
          layer: 0,
          shootsBullet: true,
          playsRecoil: true
        },

        {
          damage: 1.45,
          penetration: 4.8,
          bulletSpeed: 2.25,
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
          refillSpeed: 1.05,
          isTrap: true
        }
      )
    ]
  },

  custodian: {
    name: 'Custodian',
    desc: 'Trap Guard and Single Tier 5 evolution upgrading the forward barrel into a collared rapid-cycling Single cannon while keeping a reinforced rear Trap launcher.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['trapguard', 'single'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 45,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          barrelRecoilAmount: 6.5
        },

        {
          damage: 1.0,
          penetration: 1.28,
          bulletSpeed: 1.22,
          bulletSize: 1.0,
          reload: 0.66,
          spread: 0.45,
          recoil: 0.95,
          knockback: 1.08,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.1,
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
          refillSpeed: 1.75,
          minRefillSec: 0.42
        }
      ),

      createBarrelTurret(
        {
          width: 48,
          length: 30,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false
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
          reload: 0.70,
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
          damage: 1.55,
          penetration: 5.0,
          bulletSpeed: 2.3,
          bulletSize: 1.48,
          reload: 0.70,
          spread: 1.4,
          recoil: 0.45,
          knockback: 1.25,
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
          refillSpeed: 1.1,
          isTrap: true
        }
      )
    ]
  },

  trimegatrapper: {
    name: 'Tri-Mega Trapper',
    desc: 'Tri-Trapper and Mega Trapper Tier 5 evolution mounting three oversized Mega Trapper launchers spaced 120 degrees apart to project heavy, high-durability Mega Trap walls in every direction with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['tritrapper', 'megatrapper'],
    shopCost: 28000,
    cameraZoom: 0.74,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [0, 120, -120].flatMap(angleOffset => [
      createBarrelTurret(
        {
          width: 34,
          length: 30,
          frontWidth: 34,
          angleOffset,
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
          reload: 1.25,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 12,
          fireDelay: 0
        }
      ),

      createBarrelTurret(
        {
          width: 34,
          length: 18,
          frontWidth: 58,
          angleOffset,
          xOffset: 30,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true
        },

        {
          damage: 2.15,
          penetration: 6.2,
          bulletSpeed: 2.5,
          bulletSize: 1.52,
          reload: 1.25,
          spread: 1.2,
          recoil: 0,
          knockback: 0.95,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 12,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 3.1,
          coolRate: 16,
          overheatLockoutTime: 2.1,
          isTrap: true
        }
      )
    ])
  },

  tripletwintrapper: {
    name: 'Triple Twin Trapper',
    searchAliases: ['warkwarkwark', 'wark wark wark'],
    desc: 'Triple Flank, Tri-Trapper, and Twin Trapper Tier 5 evolution mounting three splayed Twin Trapper pairs spaced 120 degrees apart to weave alternating six-lane trap barriers with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['tripletwin', 'tritrapper', 'twintrapper', 'twintrapperflank'],
    shopCost: 28000,
    cameraZoom: 0.74,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 120, -120].flatMap(baseAngle => [
      { angleOffset: baseAngle - 2.5, yOffset: -13, fireDelay: 0 },
      { angleOffset: baseAngle + 2.5, yOffset: 13, fireDelay: 0.5 }
    ]).flatMap(({ angleOffset, yOffset, fireDelay }) => [
      createBarrelTurret(
        {
          width: 23,
          length: 30,
          frontWidth: 23,
          angleOffset,
          xOffset: 0,
          yOffset,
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
          reload: 0.85,
          spread: 1,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 14,
          fireDelay
        }
      ),
      createBarrelTurret(
        {
          width: 23,
          length: 13,
          frontWidth: 31,
          angleOffset,
          xOffset: 30,
          yOffset,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },
        {
          damage: 0.95,
          penetration: 3.8,
          bulletSpeed: 2.15,
          bulletSize: 1.32,
          reload: 0.85,
          spread: 1.4,
          recoil: 0,
          knockback: 1.15,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 14,
          fireDelay,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 1.5,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          isTrap: true
        }
      )
    ])
  },

  tension: {
    name: 'Tension',
    desc: 'Flank Guard and Single Tier 5 evolution mounting three collared, rapid-cycling Single cannons spaced 120 degrees apart for balanced omnidirectional firepower with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['flank', 'single'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.08,
    firingMode: 'simultaneous',
    turrets: [
      ...[0, 120, -120].map(angleOffset =>
        createBarrelTurret(
          {
            width: 20,
            length: 45,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            barrelRecoilAmount: 6.5
          },
          {
            damage: 0.96,
            penetration: 1.25,
            bulletSpeed: 1.20,
            bulletSize: 1.0,
            reload: 0.68,
            spread: 0.45,
            recoil: 0,
            knockback: 1.06,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.1,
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
            refillSpeed: 1.72,
            minRefillSec: 0.42
          }
        )
      ),
      ...[0, 120, -120].map(angleOffset =>
        createBarrelTurret(
          {
            width: 48,
            length: 30,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            shootsBullet: false,
            playsRecoil: false
          }
        )
      )
    ]
  },

  inspector: {
    name: 'Inspector',
    desc: 'Manager and Overseer Tier 5 evolution pairing two opposing compact stealth spawners with up to 10 controllable drones and faster replenishment; fades to invisibility after staying still for 2 seconds without breaking cloak when summoning.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['manager', 'overseer'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 10,
    stealth: {
      fadeInTime: 2.0,
      fadeOutTime: 0.35,
      minAlpha: 0.05,
      shotRevealBump: 0,
      damageRevealBump: 0.85,
      requireStationary: true,
      revealOnDroneSummon: false
    },
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    turrets: [90, -90].map(angleOffset =>
      createBarrelTurret(
        {
          width: 20,
          length: 30,
          frontWidth: 37,
          angleOffset,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.72,
          penetration: 2.1,
          bulletSpeed: 0.85,
          bulletSize: 1.2,
          reload: 1.6,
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
          maxDrones: 10
        }
      )
    )
  },

  conjurer: {
    name: 'Conjurer',
    desc: 'Necromancer and Cruiser Tier 5 evolution uniting a hexagonal hull with three Square-converting bays and three interleaved Cruiser chutes that stream rapid Swarm Drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['necromancer', 'cruiser'],
    shopCost: 28000,
    cameraZoom: 0.76,
    sides: 6,
    bodyAngleOffset: Math.PI / 6,
    radiusMultiplier: 1.15,
    isDroneClass: true,
    infectSquares: true,
    clearDronesOnUpgrade: true,
    sequentialDroneSpawn: true,
    starterDroneCap: 4,
    maxDronesByReloadPoint: [18, 21, 24, 26, 28, 30, 32, 34, 36, 38],
    dronesPerReloadPoint: 1,
    maxDrones: 18,
    droneProfile: {
      shape: 'polygon',
      sides: 4,
      angleOffset: Math.PI / 4,
      sizeMultiplier: 1.0,
      speedMultiplier: 1.0,
      damage: 1.60,
      penetration: 1.42,
      bulletSpeed: 0.78,
      radius: 15
    },
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage',
      reloadSpeed: 'Max Drone Count'
    },
    turrets: [
      ...[0, 120, -120].map(angleOffset =>
        createBarrelTurret(
          {
            width: 15,
            length: 33,
            frontWidth: 25,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            shootsBullet: false,
            playsRecoil: false,
            isNecroSpawner: true
          },
          {
            damage: 1.60,
            penetration: 1.42,
            bulletSpeed: 0.78,
            bulletSize: 1.2,
            reload: 1.65,
            spread: 0,
            recoil: 0,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 9999,
            fireDelay: 0
          }
        )
      ),
      ...[60, 180, -60].map((angleOffset, idx) =>
        createBarrelTurret(
          {
            width: 21,
            length: 30,
            frontWidth: 13,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            isAutoDrone: false
          },
          {
            damage: 0.18,
            penetration: 0.88,
            bulletSpeed: 1.45,
            bulletSize: 0.62,
            reload: 0.45,
            spread: 0.24,
            recoil: 0,
            knockback: 0.5,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 1.5,
            fireDelay: idx / 3
          },
          {
            type: 'DRONE_SPAWNER',
            maxDrones: 64,
            maxDronesForType: 36,
            droneGroup: 'swarm',
            isAutoDrone: false,
            manualDroneSpawn: true,
            droneLifetimePenScale: 0.16,
            droneOptions: {
              isNecromancerDrone: false,
              shape: 'polygon',
              sides: 3,
              angleOffset: 0,
              radius: null,
              passiveForwardDrift: true
            }
          }
        )
      )
    ]
  },

  superintendent: {
    name: 'Superintendent',
    desc: 'Manager and Cruiser Tier 5 evolution pairing twin slightly shorter parallel front Swarm Spawners with a 2-second stationary cloak that stays concealed while streaming rapid Swarm Drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['manager', 'cruiser'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    unlimitedDrones: true,
    manualDroneSpawn: true,
    maxDrones: 84,
    stealth: {
      fadeInTime: 2.0,
      fadeOutTime: 0.35,
      minAlpha: 0.05,
      shotRevealBump: 0,
      damageRevealBump: 0.85,
      requireStationary: true,
      revealOnDroneSummon: false
    },
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    droneOptions: {
      passiveForwardDrift: true
    },
    turrets: [-11, 11].map((yOffset, idx) =>
      createBarrelTurret(
        {
          width: 21,
          length: 33,
          frontWidth: 13,
          angleOffset: 0,
          xOffset: 0,
          yOffset,
          isAutoDrone: false
        },
        {
          damage: 0.21,
          penetration: 0.98,
          bulletSpeed: 1.50,
          bulletSize: 0.64,
          reload: 0.38,
          spread: 0.24,
          recoil: 0,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.65,
          fireDelay: idx * 0.5
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 84,
          isAutoDrone: false,
          manualDroneSpawn: true,
          droneLifetimePenScale: 0.16
        }
      )
    )
  },

  conductor: {
    name: 'Conductor',
    desc: 'Manager and Underseer Tier 5 evolution pairing two opposing stealth Square spawners with a 2-second stationary cloak that stays concealed while converting neutral Squares or deploying starter Square Drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['manager', 'underseer'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 4,
    bodyAngleOffset: Math.PI / 4,
    radiusMultiplier: 1.25,
    isDroneClass: true,
    infectSquares: true,
    clearDronesOnUpgrade: true,
    sequentialDroneSpawn: true,
    starterDroneCap: 4,
    maxDronesByReloadPoint: [22, 26, 29, 31, 34, 36, 38, 40, 42, 44],
    dronesPerReloadPoint: 1,
    maxDrones: 22,
    stealth: {
      fadeInTime: 2.0,
      fadeOutTime: 0.35,
      minAlpha: 0.05,
      shotRevealBump: 0,
      damageRevealBump: 0.85,
      requireStationary: true,
      revealOnDroneSummon: false
    },
    droneProfile: {
      shape: 'polygon',
      sides: 4,
      angleOffset: Math.PI / 4,
      sizeMultiplier: 1.0,
      speedMultiplier: 1.0,
      damage: 1.72,
      penetration: 1.55,
      bulletSpeed: 0.80,
      radius: 15
    },
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage',
      reloadSpeed: 'Max Drone Count'
    },
    turrets: [90, -90].map(angleOffset =>
      createBarrelTurret(
        {
          width: 18,
          length: 23.5,
          frontWidth: 29,
          angleOffset,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false
        },
        {
          damage: 1.72,
          penetration: 1.55,
          bulletSpeed: 0.80,
          bulletSize: 1.2,
          reload: 1.5,
          spread: 0,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        }
      )
    )
  },

  handler: {
    name: 'Handler',
    desc: 'Manager and Spawner Tier 5 evolution pairing a 2-second stationary cloak with an inward-tapered stealth shroud spawner; stays concealed while deploying up to 6 visible armed Minions.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['manager', 'spawner'],
    shopCost: 28000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.96,
    isDroneClass: true,
    isFactoryClass: true,
    maxDrones: 6,
    stealth: {
      fadeInTime: 2.0,
      fadeOutTime: 0.35,
      minAlpha: 0.05,
      shotRevealBump: 0,
      damageRevealBump: 0.85,
      requireStationary: true,
      revealOnDroneSummon: false
    },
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
      damage: 0.42,
      penetration: 0.42,
      bulletSpeed: 1.26,
      fireRateTicks: 72,
      radius: 6.2,
      lifetime: 1.42
    },
    turrets: [
      // Recessed middle neck (Minion Spawner)
      createBarrelTurret(
        {
          width: 31,
          length: 42.5,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          bulletRadius: 12.5
        },
        {
          damage: 0.74,
          penetration: 4.3,
          bulletSpeed: 0.72,
          bulletSize: 1.0,
          reload: 1.15,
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
      // Wide straight base collar clearing chassis circle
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
      // Wide-back inward-tapering muzzle shroud lip
      createBarrelTurret(
        {
          width: 48,
          length: 6,
          frontWidth: 36,
          angleOffset: 0,
          xOffset: 36.5,
          yOffset: 0,
          shootsBullet: false,
          layer: -1
        }
      )
    ]
  },

  controller: {
    name: 'Controller',
    desc: 'Manager and Doper Tier 5 evolution pairing a 2-second stationary cloak with a slightly longer needle-fitted spawner; stays concealed while launching up to 8 high-speed controllable drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['manager', 'doper'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.94,
    isDroneClass: true,
    maxDrones: 8,
    stealth: {
      fadeInTime: 2.0,
      fadeOutTime: 0.35,
      minAlpha: 0.05,
      shotRevealBump: 0,
      damageRevealBump: 0.85,
      requireStationary: true,
      revealOnDroneSummon: false
    },
    droneProfile: {
      shape: 'polygon',
      sides: 3,
      angleOffset: 0,
      sizeMultiplier: 1.0,
      speedMultiplier: 1.0,
      drag: 9.2,
      turnSpeed: 5.8
    },
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 38.5,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2
        },
        {
          damage: 0.72,
          penetration: 2.05,
          bulletSpeed: 1.24,
          bulletSize: 1.2,
          reload: 1.15,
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
          width: 24,
          length: 42.5,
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

  leader: {
    name: 'Leader',
    desc: 'Manager Tier 5 evolution with an extended front spawner, faster single-bay reload, and up to 12 controllable drones; fades to invisibility after staying still for 2 seconds without breaking cloak when summoning.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['manager'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 12,
    stealth: {
      fadeInTime: 2.0,
      fadeOutTime: 0.35,
      minAlpha: 0.05,
      shotRevealBump: 0,
      damageRevealBump: 0.85,
      requireStationary: true,
      revealOnDroneSummon: false
    },
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 38.5,
          frontWidth: 40,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.72,
          penetration: 2.05,
          bulletSpeed: 0.84,
          bulletSize: 1.2,
          reload: 0.90,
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
    ]
  },

  minister: {
    name: 'Minister',
    desc: 'Manager and Honcho Tier 5 evolution pairing a 2-second stationary cloak with a massively enlarged front spawner that stays concealed while deploying up to 4 giant, high-durability super-drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['manager', 'honcho'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.92,
    isDroneClass: true,
    maxDrones: 4,
    stealth: {
      fadeInTime: 2.0,
      fadeOutTime: 0.35,
      minAlpha: 0.05,
      shotRevealBump: 0,
      damageRevealBump: 0.85,
      requireStationary: true,
      revealOnDroneSummon: false
    },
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
          damage: 3.7,
          penetration: 14.5,
          bulletSpeed: 0.58,
          bulletSize: 1.0,
          reload: 3.2,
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
          maxDrones: 4
        }
      )
    ]
  },

  managerdrive: {
    name: 'Managerdrive',
    desc: 'Manager and Directordrive Tier 5 evolution pairing a 2-second stationary cloak and centered Drive square emblem with a stealth spawner whose 8 controllable drones each mount an uncontrolled Sentry Auto Turret.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['manager', 'directordrive'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.94,
    isDroneClass: true,
    maxDrones: 8,
    stealth: {
      fadeInTime: 2.0,
      fadeOutTime: 0.35,
      minAlpha: 0.05,
      shotRevealBump: 0,
      damageRevealBump: 0.85,
      requireStationary: true,
      revealOnDroneSummon: false
    },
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
        autoRange: 490,
        autoFov: 360,
        strokeWidth: 2.3
      }
    },
    minionBulletProfile: {
      shape: 'circle',
      sides: 0,
      angleOffset: 0,
      spinSpeed: 0,
      damage: 0.32,
      penetration: 0.38,
      bulletSpeed: 0.92,
      fireRateTicks: 76,
      radius: 4.5,
      lifetime: 1.3
    },
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 34,
          frontWidth: 37,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.70,
          penetration: 2.0,
          bulletSpeed: 0.84,
          bulletSize: 1.2,
          reload: 1.35,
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

  automanager: {
    name: 'Auto-Manager',
    desc: 'Manager Tier 5 evolution crowned with an uncontrolled, free-rotating top Auto Turret that clears nearby threats while the stealth bay stays cloaked deploying up to 8 controllable drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['manager'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 8,
    stealth: {
      fadeInTime: 2.0,
      fadeOutTime: 0.35,
      minAlpha: 0.05,
      shotRevealBump: 0.22,
      damageRevealBump: 0.85,
      requireStationary: true,
      revealOnDroneSummon: false
    },
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 32,
          frontWidth: 37,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.72,
          penetration: 2.05,
          bulletSpeed: 0.84,
          bulletSize: 1.2,
          reload: 1.15,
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
          damage: 0.40,
          penetration: 0.95,
          bulletSpeed: 1.22,
          bulletSize: 0.95,
          reload: 0.80,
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

  coordinator: {
    name: 'Coordinator',
    desc: 'Director and Single Tier 5 evolution pairing a Single trapezoid breech collar with a flared front drone spawner, launching up to 8 controllable drones with noticeably higher Drone Health and Drone Damage.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['director', 'single'],
    shopCost: 28000,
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
          width: 30,
          length: 7.5,
          frontWidth: 42,
          angleOffset: 0,
          xOffset: 30.5,
          yOffset: 0,
          layer: -2,
          barrelRecoilAmount: 3.5
        },
        {
          damage: 0.95,
          penetration: 2.85,
          bulletSpeed: 0.86,
          bulletSize: 1.25,
          reload: 1.45,
          spread: 0,
          recoil: 0,
          knockback: 1.15,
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
          width: 50,
          length: 31,
          frontWidth: 30,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  decimator: {
    name: 'Decimator',
    desc: 'Annihilator Tier 5 evolution mounting an ultra-wide bore supported by a flush beveled rear cradle, firing colossal shells with higher damage, penetration, and extreme recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['annihilator'],
    shopCost: 28000,
    cameraZoom: 0.74,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.94,
    turrets: [
      createBarrelTurret(
        {
          width: 60,
          length: 16,
          frontWidth: 24,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          shootsBullet: false,
          playsRecoil: false
        }
      ),
      createBarrelTurret(
        {
          width: 60,
          length: 50,
          frontWidth: 60,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 12
        },
        {
          damage: 3.95,
          penetration: 3.0,
          bulletSpeed: 0.68,
          bulletSize: 1.08,
          reload: 1.75,
          spread: 0.15,
          recoil: 7.5,
          knockback: 2.8,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 4.4,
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
          refillSpeed: 1.20
        }
      )
    ]
  },

  harrier: {
    name: 'Harrier',
    desc: 'Destroyer and Eagle Tier 5 evolution pairing a massive front Destroyer cannon fired with right-click against three high-recoil rear Triple-Shot propulsion thrusters fired by left-click or Autofire (E).',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['destroyer', 'eagle'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.05,
    firingMode: 'alternating',
    secondaryAutoFire: false,
    turrets: [
      createBarrelTurret(
        {
          width: 38,
          length: 47,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          barrelRecoilAmount: 12,
          barrelRecoilDecay: 14
        },
        {
          damage: 3.05,
          penetration: 2.1,
          bulletSpeed: 0.72,
          bulletSize: 1.05,
          reload: 1.55,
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
          damage: 0.22,
          penetration: 0.25,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 0.98,
          spread: 1.0,
          recoil: 0.78,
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
          damage: 0.22,
          penetration: 0.25,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 0.98,
          spread: 1.0,
          recoil: 0.78,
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
      createBarrelTurret(
        {
          width: 20,
          length: 43,
          frontWidth: 20,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.22,
          penetration: 0.25,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 0.98,
          spread: 1.0,
          recoil: 0.78,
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
          heatPerShot: 0.75,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          fireTrigger: 'primary'
        }
      )
    ]
  },

  toppler: {
    name: 'Toppler',
    desc: 'Subverter Tier 5 evolution nesting three tightly stepped full-width Destroyer barrels to fire a rapid sequential three-shell heavy barrage with thermal heat management and strong recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['subverter'],
    shopCost: 28000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      { length: 50, layer: -3, fireDelay: 0, recoilAmt: 11 },
      { length: 45, layer: -2, fireDelay: 0.333, recoilAmt: 11.5 },
      { length: 40, layer: -1, fireDelay: 0.667, recoilAmt: 12 }
    ].map(spec =>
      createBarrelTurret(
        {
          width: 42,
          length: spec.length,
          frontWidth: 42,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: spec.layer,
          barrelRecoilAmount: spec.recoilAmt,
          barrelRecoilDecay: 14
        },
        {
          damage: 1.55,
          penetration: 1.65,
          bulletSpeed: 0.78,
          bulletSize: 0.90,
          reload: 2.5,
          spread: 0.25,
          recoil: 2.0,
          knockback: 1.65,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 4.0,
          fireDelay: spec.fireDelay,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 4.0,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    )
  },

  orbitalstrike: {
    name: 'Orbital Strike',
    desc: 'Destroyer and Hexa Tank Tier 5 evolution mounting six full-size Destroyer cannons spaced 60 degrees apart in a Hexa Tank ring, firing alternating 3-way heavy salvos in every direction with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['deathstar', 'destroyer', 'hexatank'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.96,
    firingMode: 'alternating',
    turrets: [
      { angles: [60, 180, -60], fireDelay: 0.5 },
      { angles: [0, 120, -120], fireDelay: 0 }
    ].flatMap(group =>
      group.angles.map(angleOffset =>
        createBarrelTurret(
          {
            width: 38,
            length: 46,
            frontWidth: 38,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            barrelRecoilAmount: 10,
            barrelRecoilDecay: 14
          },
          {
            damage: 2.6,
            penetration: 1.9,
            bulletSpeed: 0.72,
            bulletSize: 1.05,
            reload: 1.75,
            spread: 0.2,
            recoil: 0,
            knockback: 1.9,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.9,
            fireDelay: group.fireDelay,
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
      )
    )
  },

  bruiser: {
    name: 'Bruiser',
    desc: 'Single and Pounder Tier 5 evolution pairing a flared Single trapezoid breech collar with a straight Pounder bore for faster reload, brisker shell velocity, and firmer heavy-shell punch.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['single', 'pounder'],
    shopCost: 28000,
    cameraZoom: 0.82,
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
          layer: -2,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 16
        },
        {
          damage: 2.45,
          penetration: 1.95,
          bulletSpeed: 0.98,
          bulletSize: 1.02,
          reload: 0.95,
          spread: 0.18,
          recoil: 2.9,
          knockback: 1.75,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.6,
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
          refillSpeed: 1.55
        }
      ),
      createBarrelTurret(
        {
          width: 44,
          length: 29,
          frontWidth: 29,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  boomstick: {
    name: 'Boomstick',
    desc: 'Destroyer and Single Tier 5 evolution pairing a reinforced Single trapezoid breech collar with an enlarged Destroyer bore for faster reload, brisker shell velocity, and higher heavy-shell damage and penetration.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['destroyer', 'single'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 36,
          length: 46.5,
          frontWidth: 36,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          barrelRecoilAmount: 11,
          barrelRecoilDecay: 14
        },
        {
          damage: 3.45,
          penetration: 2.55,
          bulletSpeed: 0.84,
          bulletSize: 1.12,
          reload: 1.18,
          spread: 0.12,
          recoil: 5.0,
          knockback: 2.25,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 4.1,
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
          refillSpeed: 1.50
        }
      ),
      createBarrelTurret(
        {
          width: 43,
          length: 28,
          frontWidth: 36,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  seriemas: {
    name: 'Seriemas',
    desc: 'Launcher and Eagle Tier 5 evolution pairing a front propelled-missile Launcher fired with right-click against three high-recoil rear Triple-Shot propulsion thrusters fired by left-click or Autofire (E).',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['launcher', 'eagle'],
    shopCost: 28000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.05,
    firingMode: 'alternating',
    secondaryAutoFire: false,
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
          barrelRecoilDecay: 16,
          fireTrigger: 'secondary'
        },
        {
          reload: 2.15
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
          damage: 1.35,
          penetration: 3.7,
          bulletSpeed: 0.39,
          bulletSize: 0.96,
          reload: 2.15,
          spread: 0.14,
          recoil: 1.65,
          knockback: 1.55,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 4.1,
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
          refillSpeed: 0.96,
          fireTrigger: 'secondary',
          missileProfile: {
            spinSpeed: 0,
            maxSpeedMultiplier: 1.72,
            turrets: [
              {
                width: 11,
                frontWidth: 11,
                protrudeLength: 8,
                angleOffset: 180,
                initialFireDelay: 0.18,
                fireRateTicks: 13,
                spread: 0.08,
                thrustSpeedStep: 23,
                damage: 0.6,
                penetration: 0.38,
                bulletSpeed: 0.78,
                bulletRadius: 5.2,
                lifetime: 0.85
              }
            ]
          }
        }
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 37,
          frontWidth: 20,
          angleOffset: 155,
          xOffset: 0,
          yOffset: 0,
          layer: -2
        },
        {
          damage: 0.22,
          penetration: 0.25,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 0.98,
          spread: 1.0,
          recoil: 0.78,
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
      createBarrelTurret(
        {
          width: 20,
          length: 37,
          frontWidth: 20,
          angleOffset: -155,
          xOffset: 0,
          yOffset: 0,
          layer: -2
        },
        {
          damage: 0.22,
          penetration: 0.25,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 0.98,
          spread: 1.0,
          recoil: 0.78,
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
      createBarrelTurret(
        {
          width: 20,
          length: 43,
          frontWidth: 20,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          layer: -2
        },
        {
          damage: 0.22,
          penetration: 0.25,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 0.98,
          spread: 1.0,
          recoil: 0.78,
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
          heatPerShot: 0.75,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          fireTrigger: 'primary'
        }
      )
    ]
  },

  supplant: {
    name: 'Supplant',
    desc: 'Launcher and Minigun Tier 5 evolution nesting three tightly stepped Launcher sleeves to fire a sequential three-missile propelled barrage.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['launcher', 'minigun'],
    shopCost: 28000,
    cameraZoom: 0.74,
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
          yOffset: 0,
          layer: -4,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          reload: 3.1
        }
      ),
      ...[
        { length: 49.5, layer: -3, fireDelay: 0, recoilAmt: 8.5 },
        { length: 46, layer: -2, fireDelay: 0.14, recoilAmt: 9.0 },
        { length: 42.5, layer: -1, fireDelay: 0.28, recoilAmt: 9.5 }
      ].map(spec =>
        createBarrelTurret(
          {
            width: 34,
            length: spec.length,
            frontWidth: 34,
            angleOffset: 0,
            xOffset: 0,
            yOffset: 0,
            layer: spec.layer,
            barrelRecoilAmount: spec.recoilAmt,
            barrelRecoilDecay: 15
          },
          {
            damage: 0.78,
            penetration: 2.35,
            bulletSpeed: 0.37,
            bulletSize: 0.88,
            reload: 3.1,
            spread: 0.2,
            recoil: 0.95,
            knockback: 1.25,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 4.0,
            fireDelay: spec.fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'READY_RACK',
            maxRack: 2,
            refillSpeed: 0.85,
            missileProfile: {
              spinSpeed: 0,
              maxSpeedMultiplier: 1.68,
              turrets: [
                {
                  width: 10,
                  frontWidth: 10,
                  protrudeLength: 7.5,
                  angleOffset: 180,
                  initialFireDelay: 0.18,
                  fireRateTicks: 14,
                  spread: 0.09,
                  thrustSpeedStep: 21,
                  damage: 0.42,
                  penetration: 0.28,
                  bulletSpeed: 0.75,
                  bulletRadius: 4.8,
                  lifetime: 0.82
                }
              ]
            }
          }
        )
      )
    ]
  },

  pumper: {
    name: 'Pumper',
    desc: 'Shotgun and Launcher Tier 5 evolution pairing a collared Shotgun sleeve and protruding Launcher nozzle that blasts a few pellets and small self-propelled bullets at the same time.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['shotgun', 'launcher'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [
      createBarrelTurret(
        {
          width: 21,
          length: 54,
          frontWidth: 21,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          barrelRecoilAmount: 8,
          barrelRecoilDecay: 16
        },
        {
          damage: 0.68,
          penetration: 1.25,
          bulletSpeed: 0.52,
          bulletSize: 0.65,
          reload: 1.48,
          spread: 10.5,
          recoil: 1.4,
          knockback: 0.9,
          launchSpeed: 1,
          bulletsPerShot: 4,
          lifetime: 2.7,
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
          refillSpeed: 1.3,
          bulletSpeedJitter: 0.24,
          missileProfile: {
            spinSpeed: 0,
            maxSpeedMultiplier: 1.72,
            turrets: [
              {
                width: 7.5,
                frontWidth: 7.5,
                protrudeLength: 5.5,
                angleOffset: 180,
                initialFireDelay: 0.12,
                fireRateTicks: 10,
                spread: 0.10,
                thrustSpeedStep: 20,
                damage: 0.30,
                penetration: 0.25,
                bulletSpeed: 0.72,
                bulletRadius: 3.6,
                lifetime: 0.65
              }
            ]
          }
        }
      ),
      createBarrelTurret(
        {
          width: 31,
          length: 48,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          damage: 0.55,
          penetration: 0.68,
          bulletSpeed: 1.02,
          bulletSize: 0.54,
          reload: 1.48,
          spread: 11.0,
          recoil: 1.6,
          knockback: 1.0,
          launchSpeed: 1,
          bulletsPerShot: 6,
          lifetime: 2.4,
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
          refillSpeed: 1.3,
          pelletGroups: [
            {
              bulletsPerShot: 3,
              bulletSpeed: 1.08,
              bulletSize: 0.58,
              spread: 8.5
            },
            {
              bulletsPerShot: 3,
              bulletSpeed: 0.94,
              bulletSize: 0.45,
              spread: 14.0
            }
          ]
        }
      ),
      createBarrelTurret(
        {
          width: 46,
          length: 24,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 8,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  ruination: {
    name: 'Ruination',
    desc: 'Launcher and Hexa Tank Tier 5 evolution mounting six full-size Launcher assemblies spaced 60 degrees apart in an alternating ring, firing 3-way propelled missile salvos with nullified recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['launcher', 'hexatank'],
    shopCost: 28000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.96,
    firingMode: 'alternating',
    turrets: [
      { angles: [60, 180, -60], fireDelay: 0.5, innerLayer: -4, outerLayer: -3 },
      { angles: [0, 120, -120], fireDelay: 0, innerLayer: -2, outerLayer: -1 }
    ].flatMap(group =>
      group.angles.flatMap(angleOffset => [
        createBarrelTurret(
          {
            width: 24,
            length: 47,
            frontWidth: 24,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: group.innerLayer,
            shootsBullet: false,
            playsRecoil: true,
            barrelRecoilAmount: 9,
            barrelRecoilDecay: 16
          },
          {
            reload: 2.65
          }
        ),
        createBarrelTurret(
          {
            width: 34,
            length: 42,
            frontWidth: 34,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: group.outerLayer,
            barrelRecoilAmount: 9,
            barrelRecoilDecay: 16
          },
          {
            damage: 1.0,
            penetration: 2.95,
            bulletSpeed: 0.35,
            bulletSize: 0.92,
            reload: 2.65,
            spread: 0.16,
            recoil: 0,
            knockback: 1.4,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.9,
            fireDelay: group.fireDelay,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'READY_RACK',
            maxRack: 2,
            refillSpeed: 0.85,
            missileProfile: {
              spinSpeed: 0,
              maxSpeedMultiplier: 1.62,
              turrets: [
                {
                  width: 11,
                  frontWidth: 11,
                  protrudeLength: 7.5,
                  angleOffset: 180,
                  initialFireDelay: 0.18,
                  fireRateTicks: 15,
                  spread: 0.08,
                  thrustSpeedStep: 20,
                  damage: 0.48,
                  penetration: 0.32,
                  bulletSpeed: 0.72,
                  bulletRadius: 5.0,
                  lifetime: 0.82
                }
              ]
            }
          }
        )
      ])
    )
  },

  blockade: {
    name: 'Blockade',
    desc: 'Builder and Barricade Tier 5 evolution stacking three flared Builder Set Trap launchers front-to-back to fire a rapid continuous stream of clinging concave octagonal blocks using the heat system.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['builder', 'barricade'],
    shopCost: 28000,
    cameraZoom: 0.74,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 29,
          length: 44,
          frontWidth: 29,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -4,
          shootsBullet: false,
          playsRecoil: false
        }
      ),
      ...[
        { xOffset: 44, length: 10, frontWidth: 38, layer: -3, fireDelay: 0 },
        { xOffset: 36, length: 10, frontWidth: 37, layer: -2, fireDelay: 0.333 },
        { xOffset: 28, length: 9, frontWidth: 36, layer: -1, fireDelay: 0.666 }
      ].map(spec =>
        createBarrelTurret(
          {
            width: 29,
            length: spec.length,
            frontWidth: spec.frontWidth,
            angleOffset: 0,
            xOffset: spec.xOffset,
            yOffset: 0,
            layer: spec.layer,
            shootsBullet: true,
            playsRecoil: true,
            barrelRecoilAmount: 6,
            barrelRecoilDecay: 20
          },
          {
            damage: 1.45,
            penetration: 6.0,
            bulletSpeed: 0.92,
            bulletSize: 1.15,
            reload: 1.05,
            spread: 0.4,
            recoil: 0.25,
            knockback: 1.25,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 26,
            fireDelay: spec.fireDelay,
            bulletShape: 'trap',
            bulletSides: 4,
            bulletInnerRadius: 0.58,
            bulletAngleOffset: Math.PI / 4
          },
          {
            type: 'THERMAL',
            heatPerShot: 2.0,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            isTrap: true,
            isSetTrap: true,
            setTrapClingDuration: 2.0,
            setTrapMaxRange: 760
          }
        )
      )
    ]
  },

  chipmunk: {
    name: 'Chipmunk',
    desc: 'Builder and Tri-Angle Tier 5 evolution pairing a front Builder Set Trap launcher fired with right-click against three high-recoil rear Triple-Shot propulsion thrusters fired by left-click or Autofire (E).',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['builder', 'triangle'],
    shopCost: 28000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.06,
    firingMode: 'alternating',
    secondaryAutoFire: false,
    turrets: [
      createBarrelTurret(
        {
          width: 29,
          length: 36,
          frontWidth: 29,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 18,
          fireTrigger: 'secondary'
        },
        {
          reload: 1.1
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
          layer: 0,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 18
        },
        {
          damage: 2.35,
          penetration: 9.0,
          bulletSpeed: 0.85,
          bulletSize: 1.25,
          reload: 1.1,
          spread: 0.3,
          recoil: 0.75,
          knockback: 1.4,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 32,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 4,
          bulletInnerRadius: 0.58,
          bulletAngleOffset: Math.PI / 4
        },
        {
          type: 'READY_RACK',
          maxRack: 4,
          refillSpeed: 1.05,
          fireTrigger: 'secondary',
          isTrap: true,
          isSetTrap: true,
          setTrapClingDuration: 2.4,
          setTrapMaxRange: 780
        }
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 37,
          frontWidth: 20,
          angleOffset: 155,
          xOffset: 0,
          yOffset: 0,
          layer: -2
        },
        {
          damage: 0.22,
          penetration: 0.25,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 0.98,
          spread: 1.0,
          recoil: 0.78,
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
      createBarrelTurret(
        {
          width: 20,
          length: 37,
          frontWidth: 20,
          angleOffset: -155,
          xOffset: 0,
          yOffset: 0,
          layer: -2
        },
        {
          damage: 0.22,
          penetration: 0.25,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 0.98,
          spread: 1.0,
          recoil: 0.78,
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
      createBarrelTurret(
        {
          width: 20,
          length: 43,
          frontWidth: 20,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          layer: -2
        },
        {
          damage: 0.22,
          penetration: 0.25,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 0.98,
          spread: 1.0,
          recoil: 0.78,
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
          heatPerShot: 0.75,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          fireTrigger: 'primary'
        }
      )
    ]
  },

  sty: {
    name: 'Sty',
    desc: 'Pen and Mega Trapper Tier 5 evolution pairing a massive flared Mega Trapper launcher with a wide protruding inner cannon that alternates heavy defensive traps and punchy forward bullets.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['pen', 'megatrapper'],
    shopCost: 28000,
    cameraZoom: 0.74,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 30,
          length: 59,
          frontWidth: 30,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          barrelRecoilAmount: 7,
          barrelRecoilDecay: 18
        },
        {
          damage: 0.52,
          penetration: 0.95,
          bulletSpeed: 1.15,
          bulletSize: 0.80,
          reload: 0.72,
          spread: 1.0,
          recoil: 0.25,
          knockback: 0.85,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.1,
          fireDelay: 0.5,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 1.7,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      createBarrelTurret(
        {
          width: 34,
          length: 30,
          frontWidth: 34,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: true
        },
        {
          reload: 1.35
        }
      ),
      createBarrelTurret(
        {
          width: 34,
          length: 18,
          frontWidth: 58,
          angleOffset: 0,
          xOffset: 30,
          yOffset: 0,
          layer: 0,
          shootsBullet: true,
          playsRecoil: true
        },
        {
          damage: 2.5,
          penetration: 6.8,
          bulletSpeed: 2.5,
          bulletSize: 1.55,
          reload: 1.35,
          spread: 1.2,
          recoil: 1.1,
          knockback: 1.0,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 16,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 3,
          refillSpeed: 0.9,
          isTrap: true
        }
      )
    ]
  },

  technician: {
    name: 'Technician',
    desc: 'Mech and Mega Trapper Tier 5 evolution pairing a wide indented launcher with massive, durable 3-pointed Mega Traps crowned with autonomous Auto Turrets.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['mech', 'megatrapper'],
    shopCost: 28000,
    cameraZoom: 0.74,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 24,
          length: 37,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 6,
          barrelRecoilDecay: 18
        },
        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1.38,
          spread: 1.2,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 16,
          fireDelay: 0
        }
      ),
      createBarrelTurret(
        {
          width: 34,
          length: 30,
          frontWidth: 34,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 6,
          barrelRecoilDecay: 18
        },
        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1.38,
          spread: 1.2,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 16,
          fireDelay: 0
        }
      ),
      createBarrelTurret(
        {
          width: 34,
          length: 18,
          frontWidth: 58,
          angleOffset: 0,
          xOffset: 35,
          yOffset: 0,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 6,
          barrelRecoilDecay: 18
        },
        {
          damage: 2.25,
          penetration: 6.0,
          bulletSpeed: 2.45,
          bulletSize: 1.55,
          reload: 1.38,
          spread: 1.2,
          recoil: 1.15,
          knockback: 0.95,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 16,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 3,
          refillSpeed: 0.88,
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
            recoilDistance: 2.8,
            maxRecoilRatio: 0.22,
            shotKick: 0,
            turnSpeed: 9.5,
            autoRange: 440,
            autoFov: 360,
            strokeWidth: 2.3,
            damage: 0.25,
            penetration: 0.34,
            bulletSpeed: 0.94,
            bulletRadius: 4.8,
            fireRateTicks: 82,
            lifetime: 1.25
          }
        }
      )
    ]
  },

  tiger: {
    name: 'Eisenwolf',
    desc: 'Heavy tracked breakthrough tank evolving from Stahlfuchs; drives with an independent armored hull (W/S throttle, A/D hull steering) beneath a rotating turret with a single-breech heavy cannon (6s base reload), heat-managed right-click coaxial MG, 360-degree cupola auto turret, forward bow hull auto cannon, and Shift/Scope optics.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['panzer3'],
    shopCost: 28000,
    cameraZoom: 0.64,
    cameraScope: {
      distanceMultiplier: 1.45,
      maxDistance: 1050
    },
    sides: 4,
    radiusMultiplier: 1.48,
    speedMultiplier: 0.78,
    turnSpeed: 1.2,
    damageResistance: 0.35,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'tiger',
      hullTurnSpeed: 1.4,
      hullTurnAccel: 3.2,
      hullTurnDecel: 6.2,
      reverseSpeedMult: 0.62,
      forwardDrag: 3.4,
      lateralDrag: 13.5,
      brakeDrag: 7.5,
      neutralTurnMult: 1.0,
      mobileTurnSpeedMult: 1.18,
      treadGaugeFactor: 0.82
    },
    turrets: [
      // Primary: Single-breech heavy main cannon (6.0s base reload; muzzle tip at (22 + 34.3) / 25 = 2.25r)
      createBarrelTurret(
        {
          width: 10,
          length: 34.3,
          frontWidth: 8,
          angleOffset: 0,
          xOffset: 22,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 26,
          layer: 0
        },
        {
          damage: 9.5,
          penetration: 3.6,
          bulletSpeed: 2.6,
          bulletSize: 0.8,
          reload: 0.5,
          spread: 0.015,
          recoil: 5.5,
          knockback: 2.4,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.9,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 6.0,
          minRefillSec: 2.6,
          refillSpeed: 1.0
        }
      ),
      // Secondary: Coaxial MG with thermal heat system (right-click / mobile alt-fire; muzzle tip at 0.81r, y = 0.19r)
      createBarrelTurret(
        {
          width: 4.5,
          length: 8.8,
          frontWidth: 4.0,
          angleOffset: 0,
          xOffset: 11.4,
          yOffset: 4.8,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.6,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.48,
          penetration: 0.65,
          bulletSpeed: 1.75,
          bulletSize: 0.62,
          reload: 0.16,
          spread: 0.14,
          recoil: 0.06,
          knockback: 0.25,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.75,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 3.6,
          coolRate: 22,
          overheatLockoutTime: 2.2
        }
      ),
      // Auto Turret: Commander's cupola pintle turret (360-degree traversal on turret roof at (-0.18r, -0.24r))
      createBarrelTurret(
        {
          width: 5.5,
          length: 6.8,
          frontWidth: 5.0,
          angleOffset: 0,
          xOffset: -4.4,
          yOffset: -5.9,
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
          damage: 0.38,
          penetration: 0.65,
          bulletSpeed: 1.55,
          bulletSize: 0.58,
          reload: 0.42,
          spread: 0.16,
          recoil: 0.03,
          knockback: 0.3,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.1,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 360,
          autoRange: 720,
          autoTurnSpeed: 9.5
        }
      ),
      // Auto Cannon: Bow hull ball-mount auto cannon (anchored to hull glacis at (1.19r, 0.22r), forward firing arc)
      createBarrelTurret(
        {
          width: 6.5,
          length: 6.4,
          frontWidth: 5.5,
          angleOffset: 0,
          xOffset: 29.8,
          yOffset: 5.6,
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
          damage: 0.95,
          penetration: 1.15,
          bulletSpeed: 1.8,
          bulletSize: 0.72,
          reload: 0.72,
          spread: 0.08,
          recoil: 0.1,
          knockback: 0.7,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.3,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 84,
          autoRange: 760,
          autoTurnSpeed: 7.5
        }
      )
    ]
  },

  kv1: {
    name: 'Bronya',
    desc: 'Heavy breakthrough tank evolving from Volk; pairs thick slab-sided armor and an angular welded turret with a sturdy single-breech main cannon, heat-managed coaxial MG, rear-turret ball-mount auto MG, front-left bow hull auto gun, and Shift/Scope optics.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['t34'],
    shopCost: 28000,
    customModel: 'kv1',
    cameraZoom: 0.64,
    cameraScope: {
      distanceMultiplier: 1.45,
      maxDistance: 1050
    },
    sides: 4,
    radiusMultiplier: 1.50,
    speedMultiplier: 0.74,
    turnSpeed: 1.15,
    damageResistance: 0.41,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'kv1',
      hullTurnSpeed: 1.32,
      hullTurnAccel: 3.0,
      hullTurnDecel: 6.0,
      reverseSpeedMult: 0.60,
      forwardDrag: 3.5,
      lateralDrag: 13.8,
      brakeDrag: 7.6,
      neutralTurnMult: 0.96,
      mobileTurnSpeedMult: 1.16,
      treadGaugeFactor: 0.82
    },
    turrets: [
      // Primary: Single-breech heavy brawler cannon (5.5s base reload; muzzle tip at (18.9 + 20.6) / 25 = 1.58r)
      createBarrelTurret(
        {
          width: 10,
          length: 20.6,
          frontWidth: 8.4,
          angleOffset: 0,
          xOffset: 18.9,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 9.5,
          barrelRecoilDecay: 25,
          layer: 0
        },
        {
          damage: 8.8,
          penetration: 3.4,
          bulletSpeed: 2.45,
          bulletSize: 0.8,
          reload: 0.5,
          spread: 0.018,
          recoil: 5.2,
          knockback: 2.3,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.8,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 5.5,
          minRefillSec: 2.4,
          refillSpeed: 1.0
        }
      ),
      // Secondary: Coaxial MG with thermal heat system (right-click / mobile alt-fire)
      createBarrelTurret(
        {
          width: 4.5,
          length: 8.6,
          frontWidth: 4.0,
          angleOffset: 0,
          xOffset: 11.2,
          yOffset: -4.3,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.5,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.46,
          penetration: 0.64,
          bulletSpeed: 1.74,
          bulletSize: 0.60,
          reload: 0.16,
          spread: 0.14,
          recoil: 0.05,
          knockback: 0.24,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.75,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 3.5,
          coolRate: 22.5,
          overheatLockoutTime: 2.15
        }
      ),
      // Auto MG: Rear-turret ball-mount defensive auto MG (angleOffset 180 flips +xOffset to turret rear bustle at (-0.67r, 0))
      createBarrelTurret(
        {
          width: 5.0,
          length: 6.5,
          frontWidth: 4.2,
          angleOffset: 180,
          xOffset: 16.8,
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
          damage: 0.44,
          penetration: 0.68,
          bulletSpeed: 1.62,
          bulletSize: 0.56,
          reload: 0.38,
          spread: 0.14,
          recoil: 0.03,
          knockback: 0.32,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.1,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 112,
          autoRange: 680,
          autoTurnSpeed: 8.5
        }
      ),
      // Auto Gun: Front-left bow hull ball-mount auto gun (anchored to hull glacis at (1.24r, -0.26r))
      createBarrelTurret(
        {
          width: 6.0,
          length: 6.0,
          frontWidth: 5.2,
          angleOffset: 0,
          xOffset: 30.9,
          yOffset: -6.4,
          isAutoTurret: true,
          uncontrolled: true,
          mountOnHull: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 3.2,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.90,
          penetration: 1.10,
          bulletSpeed: 1.78,
          bulletSize: 0.70,
          reload: 0.68,
          spread: 0.08,
          recoil: 0.09,
          knockback: 0.68,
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
          autoFov: 84,
          autoRange: 740,
          autoTurnSpeed: 7.5
        }
      )
    ]
  },

  pershing: {
    name: 'Grizzly',
    desc: 'Heavy tracked assault tank evolving from Mustang; pairs a sculpted cast turret and long muzzle-braked single-breech main cannon with a heat-managed coaxial MG, 360-degree top roof pintle auto turret, front-right bow hull auto gun, and Shift/Scope optics.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['sherman'],
    shopCost: 28000,
    customModel: 'pershing',
    cameraZoom: 0.64,
    cameraScope: {
      distanceMultiplier: 1.45,
      maxDistance: 1050
    },
    sides: 4,
    radiusMultiplier: 1.46,
    speedMultiplier: 0.82,
    turnSpeed: 1.38,
    damageResistance: 0.34,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'pershing',
      hullTurnSpeed: 1.52,
      hullTurnAccel: 3.5,
      hullTurnDecel: 6.4,
      reverseSpeedMult: 0.65,
      forwardDrag: 3.3,
      lateralDrag: 13.4,
      brakeDrag: 7.5,
      neutralTurnMult: 1.04,
      mobileTurnSpeedMult: 1.2,
      treadGaugeFactor: 0.80
    },
    turrets: [
      // Primary: Long high-velocity single-breech heavy cannon (6.15s base reload; muzzle tip at (22 + 37.4) / 25 = 2.38r)
      createBarrelTurret(
        {
          width: 9.8,
          length: 37.4,
          frontWidth: 7.8,
          angleOffset: 0,
          xOffset: 22,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 10.5,
          barrelRecoilDecay: 26,
          layer: 0
        },
        {
          damage: 9.8,
          penetration: 3.8,
          bulletSpeed: 2.75,
          bulletSize: 0.78,
          reload: 0.5,
          spread: 0.012,
          recoil: 5.6,
          knockback: 2.45,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.05,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 6.15,
          minRefillSec: 2.65,
          refillSpeed: 1.0
        }
      ),
      // Secondary: Coaxial MG with thermal heat system (right-click / mobile alt-fire)
      createBarrelTurret(
        {
          width: 4.5,
          length: 8.8,
          frontWidth: 4.0,
          angleOffset: 0,
          xOffset: 12.3,
          yOffset: 4.4,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.5,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.48,
          penetration: 0.66,
          bulletSpeed: 1.78,
          bulletSize: 0.60,
          reload: 0.15,
          spread: 0.13,
          recoil: 0.06,
          knockback: 0.25,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.78,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 3.5,
          coolRate: 23,
          overheatLockoutTime: 2.1
        }
      ),
      // Auto Turret: 360-degree top roof pintle heavy machine gun (anchored to turret roof at (-0.39r, -0.05r))
      createBarrelTurret(
        {
          width: 5.4,
          length: 9.2,
          frontWidth: 4.4,
          angleOffset: 0,
          xOffset: -9.7,
          yOffset: -1.3,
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
          damage: 0.52,
          penetration: 0.78,
          bulletSpeed: 1.72,
          bulletSize: 0.58,
          reload: 0.34,
          spread: 0.13,
          recoil: 0.04,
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
          autoTurnSpeed: 10.5
        }
      ),
      // Auto Gun: Front-right bow hull ball-mount auto gun (anchored to hull glacis at (1.14r, 0.30r))
      createBarrelTurret(
        {
          width: 6.0,
          length: 6.3,
          frontWidth: 5.2,
          angleOffset: 0,
          xOffset: 28.5,
          yOffset: 7.4,
          isAutoTurret: true,
          uncontrolled: true,
          mountOnHull: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 3.2,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.88,
          penetration: 1.08,
          bulletSpeed: 1.80,
          bulletSize: 0.68,
          reload: 0.70,
          spread: 0.08,
          recoil: 0.09,
          knockback: 0.64,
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
          autoFov: 84,
          autoRange: 750,
          autoTurnSpeed: 7.6
        }
      )
    ]
  },

  chinu: {
    name: 'Taka',
    desc: 'A sleek, long-barreled medium tank developed from the Shishi to answer heavier armor at a distance. Its wide hexagonal turret carries a brisk, hard-hitting main cannon with extended optics, supported by a bow auto cannon and a full-circle cupola turret.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['chiha'],
    shopCost: 28000,
    customModel: 'chinu',
    cameraZoom: 0.64,
    cameraScope: {
      distanceMultiplier: 1.48,
      maxDistance: 1080
    },
    scopeShiftOnly: true,
    sides: 4,
    bodyAngleOffset: 0,
    radiusMultiplier: 1.42,
    speedMultiplier: 0.85,
    turnSpeed: 1.48,
    damageResistance: 0.28,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'chinu',
      hullTurnSpeed: 1.72,
      hullTurnAccel: 3.8,
      hullTurnDecel: 6.8,
      reverseSpeedMult: 0.68,
      forwardDrag: 3.3,
      lateralDrag: 13.6,
      brakeDrag: 7.5,
      neutralTurnMult: 1.04,
      mobileTurnSpeedMult: 1.21,
      treadGaugeFactor: 0.78
    },
    turrets: [
      // Primary: High-velocity 75mm Type 3 tank cannon (4.85s base reload; muzzle tip at (20 + 39) / 25 = 2.36r)
      createBarrelTurret(
        {
          width: 8.6,
          length: 39,
          frontWidth: 6.8,
          angleOffset: 0,
          xOffset: 20,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 9.8,
          barrelRecoilDecay: 25,
          layer: 0
        },
        {
          damage: 8.6,
          penetration: 3.7,
          bulletSpeed: 2.78,
          bulletSize: 0.76,
          reload: 0.48,
          spread: 0.013,
          recoil: 5.0,
          knockback: 2.25,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.05,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 4.85,
          minRefillSec: 2.15,
          refillSpeed: 1.0
        }
      ),
      // Auto Cannon: Port-front bow hull ball-mount auto cannon (anchored to hull glacis at (0.84r, -0.22r))
      createBarrelTurret(
        {
          width: 6.0,
          length: 7.2,
          frontWidth: 5.0,
          angleOffset: 0,
          xOffset: 21.0,
          yOffset: -5.5,
          isAutoTurret: true,
          uncontrolled: true,
          mountOnHull: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 3.0,
          barrelRecoilDecay: 21,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.96,
          penetration: 1.16,
          bulletSpeed: 1.84,
          bulletSize: 0.70,
          reload: 0.64,
          spread: 0.08,
          recoil: 0.08,
          knockback: 0.66,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.28,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 84,
          autoRange: 760,
          autoTurnSpeed: 7.9
        }
      ),
      // Auto Turret: 360-degree commander's cupola pintle auto turret (anchored to turret roof at (+0.02r, +0.20r))
      createBarrelTurret(
        {
          width: 5.4,
          length: 9.8,
          frontWidth: 4.5,
          angleOffset: 0,
          xOffset: 0.5,
          yOffset: 5.0,
          isAutoTurret: true,
          uncontrolled: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.9,
          barrelRecoilDecay: 22,
          layer: 1,
          drawAboveTank: true
        },
        {
          damage: 0.56,
          penetration: 0.80,
          bulletSpeed: 1.74,
          bulletSize: 0.60,
          reload: 0.34,
          spread: 0.13,
          recoil: 0.035,
          knockback: 0.36,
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
          autoTurnSpeed: 10.2
        }
      )
    ]
  },

  churchill: {
    name: 'Bulldog',
    desc: 'A heavy infantry tank built for steady advances across broken ground and fortified lanes. It moves and rotates more slowly than lighter cruisers, trading speed for heavy damage resistance, long horned tracks, a dependable main cannon with extended optics, a coaxial machine gun, and a front bow auto gun.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['cromwell'],
    shopCost: 28000,
    customModel: 'churchill',
    cameraZoom: 0.64,
    cameraScope: {
      distanceMultiplier: 1.45,
      maxDistance: 1050
    },
    sides: 4,
    bodyAngleOffset: 0,
    radiusMultiplier: 1.54,
    speedMultiplier: 0.66,
    turnSpeed: 1.02,
    damageResistance: 0.46,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'churchill',
      hullTurnSpeed: 1.16,
      hullTurnAccel: 2.65,
      hullTurnDecel: 5.8,
      reverseSpeedMult: 0.56,
      forwardDrag: 3.7,
      lateralDrag: 14.4,
      brakeDrag: 8.2,
      neutralTurnMult: 1.02,
      mobileTurnSpeedMult: 1.12,
      treadGaugeFactor: 0.84
    },
    turrets: [
      // Primary: Heavy single-breech main cannon (muzzle tip at (15.85 + 25.0) / 25 = 1.634r)
      createBarrelTurret(
        {
          width: 9.2,
          length: 25.0,
          frontWidth: 7.8,
          angleOffset: 0,
          xOffset: 15.85,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 8.8,
          barrelRecoilDecay: 24,
          layer: 0
        },
        {
          damage: 8.5,
          penetration: 3.45,
          bulletSpeed: 2.48,
          bulletSize: 0.78,
          reload: 0.5,
          spread: 0.017,
          recoil: 4.4,
          knockback: 2.35,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.85,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 5.0,
          minRefillSec: 2.2,
          refillSpeed: 1.0
        }
      ),
      // Secondary: Coaxial machine gun with thermal heat system (port side; muzzle tip at (10.35 + 9.0) / 25 = 0.774r)
      createBarrelTurret(
        {
          width: 4.2,
          length: 9.0,
          frontWidth: 3.7,
          angleOffset: 0,
          xOffset: 10.35,
          yOffset: -2.90,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.3,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.50,
          penetration: 0.70,
          bulletSpeed: 1.76,
          bulletSize: 0.60,
          reload: 0.145,
          spread: 0.135,
          recoil: 0.04,
          knockback: 0.25,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.78,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 3.1,
          coolRate: 24.5,
          overheatLockoutTime: 2.0
        }
      ),
      // Auto Gun: Front-left bow hull ball-mount auto gun (scaled recessed glacis at (1.116r, -0.195r))
      createBarrelTurret(
        {
          width: 5.6,
          length: 5.4,
          frontWidth: 4.8,
          angleOffset: 0,
          xOffset: 27.9,
          yOffset: -4.88,
          isAutoTurret: true,
          uncontrolled: true,
          mountOnHull: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.8,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.92,
          penetration: 1.15,
          bulletSpeed: 1.76,
          bulletSize: 0.66,
          reload: 0.56,
          spread: 0.095,
          recoil: 0.075,
          knockback: 0.58,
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
          autoFov: 90,
          autoRange: 760,
          autoTurnSpeed: 7.4
        }
      )
    ]
  },

  tricker: {
    name: 'Tricker',
    desc: 'Single Tier 5 evolution fitting a flared trap nozzle onto Single\'s reinforced trapezoid breech collar to launch faster, harder-hitting defensive traps from a braced forward mount.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['single'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 34,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 4.5
        },

        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 0.68,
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
          length: 13,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 34,
          yOffset: 0,
          layer: -2,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 4.5
        },

        {
          damage: 1.55,
          penetration: 5.0,
          bulletSpeed: 2.35,
          bulletSize: 1.48,
          reload: 0.68,
          spread: 1.25,
          recoil: 0.45,
          knockback: 1.25,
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
          refillSpeed: 1.15,
          isTrap: true
        }
      ),

      createBarrelTurret(
        {
          width: 48,
          length: 30,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  mono: {
    name: 'Mono',
    desc: 'Single Tier 5 evolution extending the trapezoid breech collar into a stepped double base around a longer barrel for noticeably stronger damage, deeper penetration, faster shell speed, and quicker cycling.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['single'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 50,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -3,
          barrelRecoilAmount: 6.5
        },

        {
          damage: 1.08,
          penetration: 1.38,
          bulletSpeed: 1.28,
          bulletSize: 1.02,
          reload: 0.62,
          spread: 0.35,
          recoil: 0.98,
          knockback: 1.12,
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
          maxRack: 4,
          refillSpeed: 1.85,
          minRefillSec: 0.38
        }
      ),

      createBarrelTurret(
        {
          width: 34,
          length: 30,
          frontWidth: 34,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          shootsBullet: false,
          playsRecoil: false
        }
      ),

      createBarrelTurret(
        {
          width: 34,
          length: 11,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 30,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  assistant: {
    name: 'Assistant',
    desc: 'Single Tier 5 evolution pairing a collared rapid-cycling Single cannon in front with a Hybrid-style rear drone spawner that maintains 2 autonomous, uncontrollable escort drones.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['single'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 45,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          barrelRecoilAmount: 6.5
        },

        {
          damage: 0.98,
          penetration: 1.26,
          bulletSpeed: 1.20,
          bulletSize: 1.0,
          reload: 0.68,
          spread: 0.45,
          recoil: 0.95,
          knockback: 1.06,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.1,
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
          refillSpeed: 1.72,
          minRefillSec: 0.42
        }
      ),

      createBarrelTurret(
        {
          width: 48,
          length: 30,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: false
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 35,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          layer: -1
        },

        {
          damage: 0.50,
          penetration: 1.7,
          bulletSpeed: 1.0,
          bulletSize: 1.05,
          reload: 3.2,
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
          maxDrones: 2,
          isAutoDrone: true
        }
      )
    ]
  },

  autosingle: {
    name: 'Auto-Single',
    desc: 'Single Tier 5 evolution crowned with an uncontrolled, free-rotating top Auto Turret that clears nearby threats and farms shapes while keeping a collared rapid-cycling Single cannon.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['single'],
    shopCost: 28000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 45,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          barrelRecoilAmount: 6.5
        },

        {
          damage: 0.98,
          penetration: 1.26,
          bulletSpeed: 1.20,
          bulletSize: 1.0,
          reload: 0.68,
          spread: 0.45,
          recoil: 0.95,
          knockback: 1.06,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.1,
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
          refillSpeed: 1.72,
          minRefillSec: 0.42
        }
      ),

      createBarrelTurret(
        {
          width: 48,
          length: 30,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: false
        }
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
          mountRadius: 11
        },

        {
          damage: 0.78,
          penetration: 1.15,
          bulletSpeed: 1.3,
          bulletSize: 1.0,
          reload: 0.78,
          spread: 0.45,
          recoil: 0.08,
          knockback: 0.9,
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
          heatPerShot: 2.3,
          coolRate: 17,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 780
        }
      )
    ]
  },

  pelletshot: {
    name: 'Pellet Shot',
    desc: 'Collared Shotgun with an extra flared inner cannon firing a dense 30-pellet high-speed cluster with extended Sniper vision.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['shotgun'],
    shopCost: 28000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [
      createBarrelTurret(
        {
          width: 18,
          length: 23,
          frontWidth: 29,
          angleOffset: 0,
          xOffset: 34,
          yOffset: 0,
          layer: -1,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 16
        },

        {
          damage: 0.75,
          penetration: 0.28,
          bulletSpeed: 1.02,
          bulletSize: 0.66,
          reload: 1.28,
          spread: 8.0,
          recoil: 1.0,
          knockback: 1.0,
          launchSpeed: 1,
          bulletsPerShot: 10,
          lifetime: 1.9,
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
          refillSpeed: 1.38,
          bulletSpeedJitter: 0.25
        }
      ),

      createBarrelTurret(
        {
          width: 31,
          length: 48,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 16
        },

        {
          damage: 0.75,
          penetration: 0.28,
          bulletSpeed: 1.12,
          bulletSize: 0.55,
          reload: 1.28,
          spread: 13.0,
          recoil: 2.0,
          knockback: 1.0,
          launchSpeed: 1,
          bulletsPerShot: 20,
          lifetime: 1.9,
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
          refillSpeed: 1.38,
          pelletGroups: [
            {
              bulletsPerShot: 10,
              bulletSpeed: 1.12,
              bulletSize: 0.55,
              spread: 13.0
            },

            {
              bulletsPerShot: 10,
              bulletSpeed: 1.22,
              bulletSize: 0.42,
              spread: 18.0
            }
          ]
        }
      ),

      createBarrelTurret(
        {
          width: 46,
          length: 24,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 8,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  dualbarrel: {
    name: 'Dual-Barrel',
    desc: 'Twin-Shotgun hybrid with a shorter collared housing and two independent cannons peeking out, each holding 1 breech-loaded shell of 12 pellets (left-click fires left, right-click fires right).',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['shotgun'],
    shopCost: 28000,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [
      createBarrelTurret(
        {
          width: 13,
          length: 49,
          frontWidth: 13,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -7.5,
          layer: -1,
          barrelRecoilAmount: 8,
          barrelRecoilDecay: 16
        },

        {
          damage: 0.64,
          penetration: 0.78,
          bulletSpeed: 1.04,
          bulletSize: 0.58,
          reload: 1.42,
          spread: 13.0,
          recoil: 2.2,
          knockback: 1.0,
          launchSpeed: 1,
          bulletsPerShot: 12,
          lifetime: 2.5,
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
          refillSpeed: 1.22,
          fireTrigger: 'primary',
          pelletGroups: [
            {
              bulletsPerShot: 4,
              bulletSpeed: 1.12,
              bulletSize: 0.58,
              spread: 8.0
            },

            {
              bulletsPerShot: 4,
              bulletSpeed: 1.02,
              bulletSize: 0.58,
              spread: 13.0
            },

            {
              bulletsPerShot: 4,
              bulletSpeed: 0.92,
              bulletSize: 0.45,
              spread: 18.0
            }
          ]
        }
      ),

      createBarrelTurret(
        {
          width: 13,
          length: 49,
          frontWidth: 13,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 7.5,
          layer: -1,
          barrelRecoilAmount: 8,
          barrelRecoilDecay: 16
        },

        {
          damage: 0.64,
          penetration: 0.78,
          bulletSpeed: 1.04,
          bulletSize: 0.58,
          reload: 1.42,
          spread: 13.0,
          recoil: 2.2,
          knockback: 1.0,
          launchSpeed: 1,
          bulletsPerShot: 12,
          lifetime: 2.5,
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
          refillSpeed: 1.22,
          fireTrigger: 'secondary',
          pelletGroups: [
            {
              bulletsPerShot: 4,
              bulletSpeed: 1.12,
              bulletSize: 0.58,
              spread: 8.0
            },

            {
              bulletsPerShot: 4,
              bulletSpeed: 1.02,
              bulletSize: 0.58,
              spread: 13.0
            },

            {
              bulletsPerShot: 4,
              bulletSpeed: 0.92,
              bulletSize: 0.45,
              spread: 18.0
            }
          ]
        }
      ),

      createBarrelTurret(
        {
          width: 31,
          length: 40,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        },

        {
          reload: 1.42
        }
      ),

      createBarrelTurret(
        {
          width: 46,
          length: 24,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 8,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  sawedoff: {
    name: 'Sawed Off',
    desc: 'Shotgun and Trapper Tier 5 evolution pairing a collared Shotgun breech with a flared Trapper collar and straight muzzle band to fire a wide 12-trap staggered spread blast from a two-shell Ready-Rack with strong recoil.',
    reqLevel: 60,
    tier: 4,
    upgradesFrom: ['shotgun', 'trapper'],
    shopCost: 28000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [
      createBarrelTurret(
        {
          width: 35,
          length: 9,
          frontWidth: 35,
          angleOffset: 0,
          xOffset: 41,
          yOffset: 0,
          layer: -2,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 7,
          barrelRecoilDecay: 18
        },
        {
          damage: 0.75,
          penetration: 2.45,
          bulletSpeed: 2.08,
          bulletSize: 0.85,
          reload: 1.38,
          spread: 24.0,
          recoil: 2.0,
          knockback: 0.9,
          launchSpeed: 1,
          bulletsPerShot: 12,
          lifetime: 13,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 2,
          refillSpeed: 1.32,
          isTrap: true,
          trapDrag: 2.2,
          pelletGroups: [
            {
              bulletsPerShot: 4,
              bulletSpeed: 2.38,
              bulletSize: 0.98,
              spread: 15.0
            },
            {
              bulletsPerShot: 4,
              bulletSpeed: 2.08,
              bulletSize: 0.85,
              spread: 24.0
            },
            {
              bulletsPerShot: 4,
              bulletSpeed: 1.78,
              bulletSize: 0.72,
              spread: 33.0
            }
          ]
        }
      ),
      createBarrelTurret(
        {
          width: 31,
          length: 9,
          frontWidth: 41,
          angleOffset: 0,
          xOffset: 32,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 7,
          barrelRecoilDecay: 18
        },
        {
          reload: 1.38
        }
      ),
      createBarrelTurret(
        {
          width: 46,
          length: 24,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 8,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  }
};

