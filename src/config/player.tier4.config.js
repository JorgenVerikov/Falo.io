/**
 * FALO SURVIVAL - PLAYER CHASSIS (TIER 4 · APEX · LEVEL 45)
 */

import { createBarrelTurret } from './weapons.config.js';

export const TIER4_CHASSIS_CONFIG = {
  autotank: {
    name: 'Auto Tank',
    desc: 'Basic Tank fitted with an auxiliary uncontrolled Auto Turret mounted on top for secondary defense (requires staying Basic Tank until Level 45).',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['basic'],
    shopCost: 11000,
    cameraZoom: 0.85,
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
          damage: 0.30,
          penetration: 1.0,
          bulletSpeed: 1.2,
          bulletSize: 1.0,
          reload: 0.85,
          spread: 0.5,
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
          heatPerShot: 1.2,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 860
        }
      )
    ]
  },

  landmine: {
    name: 'Landmine',
    desc: 'Stealth rammer with two counter-rotating hexagonal shells that fades to invisibility after standing still without taking damage for 13 seconds.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['smasher'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    bodyDamageMultiplier: 3.5,
    speedMultiplier: 1.25,
    damageResistance: 0.42,
    maxHpMultiplier: 1.20,
    regenMultiplier: 0.45,
    inCombatRegenDelay: 4.5,
    knockbackResistance: 0.42,
    statRules: {
      maxStatLevel: 10,
      blockBulletStats: true
    },
    stealth: {
      fadeInTime: 13.0,
      fadeOutTime: 0.4,
      minAlpha: 0.06,
      damageRevealBump: 0.55,
      requireStationary: true
    },
    outerArmor: [
      {
        sides: 6,
        radiusMultiplier: 1.55,
        color: '#343444',
        stroke: '#20202c',
        spinSpeed: 2.2,
        initialAngle: 0
      },
      {
        sides: 6,
        radiusMultiplier: 1.55,
        color: '#343444',
        stroke: '#20202c',
        spinSpeed: -1.1,
        initialAngle: Math.PI / 6
      }
    ],
    turrets: [],
    weapon: {
      type: 'COOLDOWN',
      baseReloadTicks: 50,
      cooldownSec: 4
    }
  },

  autosmasher: {
    name: 'Auto Smasher',
    desc: 'Smasher mounted with a mouse-steerable Twin Auto Turret, Kinetic Surge Dash, and a 10-point upgrade cap across all 8 stats.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['smasher'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    bodyDamageMultiplier: 3.5,
    speedMultiplier: 1.25,
    damageResistance: 0.44,
    maxHpMultiplier: 1.20,
    regenMultiplier: 0.42,
    inCombatRegenDelay: 4.5,
    knockbackResistance: 0.42,
    alwaysAutoSpin: true,
    autoSpinSpeed: 0.45,
    hasDashAbility: true,
    dashCooldownSec: 4,
    firingMode: 'alternating',
    statRules: {
      maxStatLevel: 10,
      blockBulletStats: false
    },
    outerArmor: {
      sides: 6,
      radiusMultiplier: 1.55,
      color: '#343444',
      stroke: '#20202c',
      spinSpeed: 2.2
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
          autoGroup: 'autosmasher_twin',
          mountRadius: 11
        },

        {
          damage: 0.36,
          penetration: 0.85,
          bulletSpeed: 1.2,
          bulletSize: 0.90,
          reload: 1.0,
          spread: 0.55,
          recoil: 0.06,
          knockback: 0.75,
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
          autoRange: 860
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
          autoGroup: 'autosmasher_twin',
          mountRadius: 11
        },

        {
          damage: 0.36,
          penetration: 0.85,
          bulletSpeed: 1.2,
          bulletSize: 0.90,
          reload: 1.0,
          spread: 0.55,
          recoil: 0.06,
          knockback: 0.75,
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
          autoRange: 860
        }
      )
    ]
  },

  spike: {
    name: 'Spike',
    desc: 'Heavy rammer surrounded by 12 fast-spinning spikes dealing amplified body damage to overpower rival rammers.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['smasher'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    bodyDamageMultiplier: 4.5,
    speedMultiplier: 1.28,
    damageResistance: 0.42,
    maxHpMultiplier: 1.24,
    regenMultiplier: 0.45,
    inCombatRegenDelay: 4.5,
    knockbackResistance: 0.45,
    statRules: {
      maxStatLevel: 10,
      blockBulletStats: true
    },
    outerArmor: {
      sides: 12,
      radiusMultiplier: 1.55,
      innerRadiusMultiplier: 1.12,
      color: '#343444',
      stroke: '#20202c',
      spinSpeed: 5.5
    },
    turrets: [],
    weapon: {
      type: 'COOLDOWN',
      baseReloadTicks: 50,
      cooldownSec: 4
    }
  },

  pion: {
    name: 'Pion',
    desc: 'Smasher evolution encircled by a slow clockwise-spinning ring bearing two hexagonal shields that have a 1-in-5 chance to parry incoming bullets faster toward the nearest enemy, with an upgrade cap of 12.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['smasher'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    bodyDamageMultiplier: 3.5,
    speedMultiplier: 1.25,
    damageResistance: 0.42,
    maxHpMultiplier: 1.22,
    regenMultiplier: 0.40,
    inCombatRegenDelay: 6.0,
    knockbackResistance: 0.45,
    statRules: {
      maxStatLevel: 12,
      blockBulletStats: true
    },
    outerArmor: {
      sides: 6,
      radiusMultiplier: 1.55,
      color: '#343444',
      stroke: '#20202c',
      spinSpeed: 2.2
    },
    orbitShield: {
      count: 2,
      ringRadiusMultiplier: 1.88,
      ringThicknessMultiplier: 0.22,
      ringColor: '#343444',
      ringStroke: '#20202c',
      nodeSides: 6,
      nodeRadiusMultiplier: 0.50,
      nodeColor: '#5c5c64',
      nodeStroke: '#343444',
      spinSpeed: 0.65,
      initialAngle: -Math.PI * 0.75,
      deflectPenetrationDrain: 1.0,
      parryChance: 0.2
    },
    turrets: [],
    weapon: {
      type: 'COOLDOWN',
      baseReloadTicks: 50,
      cooldownSec: 4
    }
  },

  megasmasher: {
    name: 'Mega-Smasher',
    desc: 'Reinforced Smasher with a thickened hexagonal armor shell and modest gains across health regeneration, max health, body damage, and speed.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['smasher'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    regenMultiplier: 0.55,
    inCombatRegenDelay: 4.5,
    bodyDamageMultiplier: 3.95,
    speedMultiplier: 1.34,
    damageResistance: 0.36,
    maxHpMultiplier: 1.28,
    knockbackResistance: 0.46,
    statRules: {
      maxStatLevel: 10,
      blockBulletStats: true
    },
    outerArmor: {
      sides: 6,
      radiusMultiplier: 1.70,
      color: '#343444',
      stroke: '#20202c',
      spinSpeed: 2.0
    },
    turrets: [],
    weapon: {
      type: 'COOLDOWN',
      baseReloadTicks: 50,
      cooldownSec: 4
    }
  },

  bonker: {
    name: 'Bonker',
    desc: 'Compact Smasher evolution with a slightly smaller hull and tight hexagonal shell for slipping between incoming fire.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['smasher'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 0.86,
    bodyDamageMultiplier: 3.6,
    speedMultiplier: 1.38,
    damageResistance: 0.48,
    maxHpMultiplier: 1.14,
    regenMultiplier: 0.45,
    inCombatRegenDelay: 4.5,
    knockbackResistance: 0.34,
    statRules: {
      maxStatLevel: 10,
      blockBulletStats: true
    },
    outerArmor: {
      sides: 6,
      radiusMultiplier: 1.28,
      color: '#343444',
      stroke: '#20202c',
      spinSpeed: 2.4
    },
    turrets: [],
    weapon: {
      type: 'COOLDOWN',
      baseReloadTicks: 50,
      cooldownSec: 4
    }
  },

  banger: {
    name: 'Banger',
    desc: 'Oversized Smasher evolution with a slightly larger hull and an eight-point concave armor shell built for heavy collisions.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['smasher'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.14,
    bodyDamageMultiplier: 4.1,
    speedMultiplier: 1.14,
    damageResistance: 0.38,
    maxHpMultiplier: 1.30,
    regenMultiplier: 0.45,
    inCombatRegenDelay: 4.5,
    knockbackResistance: 0.52,
    statRules: {
      maxStatLevel: 10,
      blockBulletStats: true
    },
    outerArmor: {
      sides: 8,
      shape: 'concaveStar',
      radiusMultiplier: 1.56,
      innerRadiusMultiplier: 1.24,
      color: '#343444',
      stroke: '#20202c',
      spinSpeed: 2.6
    },
    turrets: [],
    weapon: {
      type: 'COOLDOWN',
      baseReloadTicks: 50,
      cooldownSec: 4
    }
  },

  smasherdrifter: {
    name: 'Drifter',
    desc: 'Diamond-shelled Smasher with slower initial acceleration but low drag and high top speed, gliding through turns like a drift car.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['smasher'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    bodyDamageMultiplier: 3.6,
    speedMultiplier: 0.40,
    dragMultiplier: 0.22,
    damageResistance: 0.44,
    maxHpMultiplier: 1.18,
    regenMultiplier: 0.45,
    inCombatRegenDelay: 4.5,
    knockbackResistance: 0.38,
    statRules: {
      maxStatLevel: 10,
      blockBulletStats: true
    },
    outerArmor: {
      sides: 4,
      radiusMultiplier: 1.62,
      color: '#343444',
      stroke: '#20202c',
      spinSpeed: 2.4
    },
    turrets: [],
    weapon: {
      type: 'COOLDOWN',
      baseReloadTicks: 50,
      cooldownSec: 4
    }
  },

  accelerator: {
    name: 'Accelerator',
    desc: 'Offroad-tire-shelled Smasher tuned for rapid acceleration from a standstill with moderate steady-state top speed.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['smasher'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    bodyDamageMultiplier: 3.65,
    speedMultiplier: 2.35,
    dragMultiplier: 1.95,
    damageResistance: 0.42,
    maxHpMultiplier: 1.20,
    regenMultiplier: 0.45,
    inCombatRegenDelay: 4.5,
    knockbackResistance: 0.44,
    statRules: {
      maxStatLevel: 10,
      blockBulletStats: true
    },
    outerArmor: [
      {
        sides: 10,
        shape: 'tire',
        radiusMultiplier: 1.48,
        innerRadiusMultiplier: 1.36,
        color: '#343444',
        stroke: '#20202c',
        spinSpeed: 2.8
      },
      {
        sides: 0,
        radiusMultiplier: 1.16,
        color: '#2c2c38',
        stroke: '#20202c',
        spinSpeed: 0
      }
    ],
    turrets: [],
    weapon: {
      type: 'COOLDOWN',
      baseReloadTicks: 50,
      cooldownSec: 4
    }
  },

  oversmasher: {
    name: 'Oversmasher',
    desc: 'Smasher crowned with a centered Overseer Auto-Spawner turret deploying up to 6 controllable drones alongside Kinetic Surge Dash and a 10-point upgrade cap across all 8 stats.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['smasher', 'overseer'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    bodyDamageMultiplier: 3.5,
    speedMultiplier: 1.25,
    damageResistance: 0.44,
    maxHpMultiplier: 1.20,
    regenMultiplier: 0.42,
    inCombatRegenDelay: 4.5,
    knockbackResistance: 0.42,
    alwaysAutoSpin: true,
    autoSpinSpeed: 0.45,
    hasDashAbility: true,
    dashCooldownSec: 4,
    isDroneClass: true,
    maxDrones: 6,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    statRules: {
      maxStatLevel: 10,
      blockBulletStats: false
    },
    outerArmor: {
      sides: 6,
      radiusMultiplier: 1.55,
      color: '#343444',
      stroke: '#20202c',
      spinSpeed: 2.2
    },
    turrets: [0, 180].map((angleOffset, idx) =>
      createBarrelTurret(
        {
          width: 9,
          length: 16,
          frontWidth: 16,
          angleOffset,
          xOffset: 0,
          yOffset: 0,
          isAutoTurret: true,
          uncontrolled: false,
          hideMount: idx === 0,
          autoGroup: 'oversmasher_spawner',
          mountRadius: 11
        },

        {
          damage: 0.65,
          penetration: 1.85,
          bulletSpeed: 0.85,
          bulletSize: 0.95,
          reload: 2.3,
          spread: 0,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: idx * 0.5
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 6,
          autoFov: 360,
          autoRange: 860
        }
      )
    )
  },

  triplet: {
    name: 'Triplet',
    desc: 'Three parallel front cannons firing a concentrated high-speed bullet stream.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['tripleshot'],
    shopCost: 11000,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 44,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -12
        },

        {
          damage: 0.60,
          penetration: 0.70,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 0.95,
          spread: 1,
          recoil: 0.25,
          knockback: 0.9,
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
          heatPerShot: 3.2,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 44,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 12
        },

        {
          damage: 0.60,
          penetration: 0.70,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 0.95,
          spread: 1,
          recoil: 0.25,
          knockback: 0.9,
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
          heatPerShot: 3.2,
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
          damage: 0.60,
          penetration: 0.70,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 0.95,
          spread: 1,
          recoil: 0.25,
          knockback: 0.9,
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
    ]
  },

  pentashot: {
    name: 'Penta Shot',
    desc: 'Five tiered front-arc cannons firing an alternating, wide-angle barrage from center to wing with very high recoil.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['tripleshot'],
    shopCost: 11000,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 38,
          frontWidth: 20,
          angleOffset: -45,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.50,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1.05,
          reload: 0.90,
          spread: 1,
          recoil: 0.75,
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
          heatPerShot: 2.0,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 38,
          frontWidth: 20,
          angleOffset: 45,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.50,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1.05,
          reload: 0.90,
          spread: 1,
          recoil: 0.75,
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
          heatPerShot: 2.0,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 44,
          frontWidth: 20,
          angleOffset: -22.5,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.50,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1.05,
          reload: 0.90,
          spread: 1,
          recoil: 0.75,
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
          heatPerShot: 2.0,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 44,
          frontWidth: 20,
          angleOffset: 22.5,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.50,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1.05,
          reload: 0.90,
          spread: 1,
          recoil: 0.75,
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
          heatPerShot: 2.0,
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
          damage: 0.50,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1.05,
          reload: 0.90,
          spread: 1,
          recoil: 0.75,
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
      )
    ]
  },

  spreadshot: {
    name: 'Spread Shot',
    desc: 'Eleven-barrel fan firing an alternating wide-angle wave from center to edge with high penetration and near-zero recoil.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['tripleshot'],
    shopCost: 11000,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 10,
          length: 32,
          frontWidth: 10,
          angleOffset: -75,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.55,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1.05,
          reload: 2.0,
          spread: 1,
          recoil: 0.03,
          knockback: 0.8,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0.833,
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
      ),

      createBarrelTurret(
        {
          width: 10,
          length: 32,
          frontWidth: 10,
          angleOffset: 75,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.55,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1.05,
          reload: 2.0,
          spread: 1,
          recoil: 0.03,
          knockback: 0.8,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0.833,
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
      ),

      createBarrelTurret(
        {
          width: 10,
          length: 35,
          frontWidth: 10,
          angleOffset: -60,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.55,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1.05,
          reload: 2.0,
          spread: 1,
          recoil: 0.03,
          knockback: 0.8,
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
          heatPerShot: 1.4,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 10,
          length: 35,
          frontWidth: 10,
          angleOffset: 60,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.55,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1.05,
          reload: 2.0,
          spread: 1,
          recoil: 0.03,
          knockback: 0.8,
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
          heatPerShot: 1.4,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 10,
          length: 38,
          frontWidth: 10,
          angleOffset: -45,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.55,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1.05,
          reload: 2.0,
          spread: 1,
          recoil: 0.03,
          knockback: 0.8,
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
          heatPerShot: 1.4,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 10,
          length: 38,
          frontWidth: 10,
          angleOffset: 45,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.55,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1.05,
          reload: 2.0,
          spread: 1,
          recoil: 0.03,
          knockback: 0.8,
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
          heatPerShot: 1.4,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 10,
          length: 41,
          frontWidth: 10,
          angleOffset: -30,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.55,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1.05,
          reload: 2.0,
          spread: 1,
          recoil: 0.03,
          knockback: 0.8,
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
          heatPerShot: 1.4,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 10,
          length: 41,
          frontWidth: 10,
          angleOffset: 30,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.55,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1.05,
          reload: 2.0,
          spread: 1,
          recoil: 0.03,
          knockback: 0.8,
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
          heatPerShot: 1.4,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 10,
          length: 44,
          frontWidth: 10,
          angleOffset: -15,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.55,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1.05,
          reload: 2.0,
          spread: 1,
          recoil: 0.03,
          knockback: 0.8,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0.167,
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
      ),

      createBarrelTurret(
        {
          width: 10,
          length: 44,
          frontWidth: 10,
          angleOffset: 15,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.55,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1.05,
          reload: 2.0,
          spread: 1,
          recoil: 0.03,
          knockback: 0.8,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3,
          fireDelay: 0.167,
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
          damage: 1.0,
          penetration: 1.0,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 2.0,
          spread: 1,
          recoil: 0.03,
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
    ]
  },

  benthybrid: {
    name: 'Bent Hybrid',
    desc: 'Triple Shot evolution adding a rear spawner that maintains 2 autonomous, uncontrollable drones while keeping all Triple Shot cannon stats intact.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['tripleshot'],
    shopCost: 11000,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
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
          damage: 0.45,
          penetration: 1.5,
          bulletSpeed: 0.95,
          bulletSize: 1.0,
          reload: 3.6,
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

  octotank: {
    name: 'Octo Tank',
    desc: 'Eight equidistant cannons firing alternating 4-way cross volleys with nullified recoil.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hexatank'],
    shopCost: 11000,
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
          damage: 0.65,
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
          angleOffset: 90,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.65,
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
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.65,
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
          angleOffset: -90,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.65,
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
          angleOffset: 45,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.65,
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
          angleOffset: 135,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.65,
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
          angleOffset: -135,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.65,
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
          angleOffset: -45,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.65,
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
          heatPerShot: 1.25,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  auto5: {
    name: 'Auto 5',
    desc: 'Five evenly spaced automatic turrets that track targets independently or steer manually.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hexatank', 'auto3'],
    shopCost: 11000,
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
          damage: 0.40,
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
          heatPerShot: 1.5,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 170
        }
      ),

      createBarrelTurret(
        {
          width: 15,
          length: 26,
          frontWidth: 15,
          angleOffset: 72,
          xOffset: 25,
          yOffset: 0,
          isAutoTurret: true,
          mountRadius: 11
        },

        {
          damage: 0.40,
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
          heatPerShot: 1.5,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 170
        }
      ),

      createBarrelTurret(
        {
          width: 15,
          length: 26,
          frontWidth: 15,
          angleOffset: 144,
          xOffset: 25,
          yOffset: 0,
          isAutoTurret: true,
          mountRadius: 11
        },

        {
          damage: 0.40,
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
          heatPerShot: 1.5,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 170
        }
      ),

      createBarrelTurret(
        {
          width: 15,
          length: 26,
          frontWidth: 15,
          angleOffset: -144,
          xOffset: 25,
          yOffset: 0,
          isAutoTurret: true,
          mountRadius: 11
        },

        {
          damage: 0.40,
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
          heatPerShot: 1.5,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 170
        }
      ),

      createBarrelTurret(
        {
          width: 15,
          length: 26,
          frontWidth: 15,
          angleOffset: -72,
          xOffset: 25,
          yOffset: 0,
          isAutoTurret: true,
          mountRadius: 11
        },

        {
          damage: 0.40,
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
          heatPerShot: 1.5,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 170
        }
      )
    ]
  },

  mega3: {
    name: 'Mega-3',
    desc: 'Three enlarged Auto Turrets closer in caliber to the Basic Tank cannon, dealing higher bullet damage and penetration at reduced bullet speed and reload while rotating over 90 degrees to either side.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['auto3'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.12,
    alwaysAutoSpin: true,
    autoSpinSpeed: 0.55,
    turrets: [0, 120, -120].map(angleOffset =>
      createBarrelTurret(
        {
          width: 20,
          length: 31,
          frontWidth: 20,
          angleOffset,
          xOffset: 25,
          yOffset: 0,
          isAutoTurret: true,
          mountRadius: 14
        },

        {
          damage: 0.85,
          penetration: 0.95,
          bulletSpeed: 1.05,
          bulletSize: 1.0,
          reload: 1.25,
          spread: 0.5,
          recoil: 0.22,
          knockback: 1.0,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.6,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 3.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 200
        }
      )
    )
  },

  banshee: {
    name: 'Banshee',
    desc: 'Three uncontrollable side Auto Turrets interleaved every 60 degrees with three Drone Spawners that deploy up to 6 controllable drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['auto3', 'overseer'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.05,
    alwaysAutoSpin: true,
    autoSpinSpeed: 0.55,
    isDroneClass: true,
    maxDrones: 6,
    statLabelOverrides: {
      shellSpeed: 'Weapon Speed',
      shellPenetration: 'Weapon Penetration',
      shellDamage: 'Weapon Damage',
      reloadSpeed: 'Weapon Reload'
    },
    turrets: [
      ...[0, 120, -120].map(angleOffset =>
        createBarrelTurret(
          {
            width: 15,
            length: 26,
            frontWidth: 15,
            angleOffset,
            xOffset: 25,
            yOffset: 0,
            isAutoTurret: true,
            uncontrolled: true,
            mountRadius: 11
          },

          {
            damage: 0.45,
            penetration: 0.50,
            bulletSpeed: 1.2,
            bulletSize: 1.0,
            reload: 0.95,
            spread: 0.5,
            recoil: 0.12,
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
            heatPerShot: 2.0,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            autoFov: 170
          }
        )
      ),
      ...[60, 180, -60].map(angleOffset =>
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
            maxDrones: 6,
            isAutoDrone: false
          }
        )
      )
    ]
  },

  crowbar: {
    name: 'Crowbar',
    desc: 'Extends a long reinforced arm from a Single trapezoid base mounting three sequential 360-degree Auto Turrets along its length to reach around cover and sweep flanks.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['auto3'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.04,
    turrets: [
      createBarrelTurret(
        {
          width: 22,
          length: 94,
          frontWidth: 22,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        },

        {
          damage: 0,
          penetration: 0,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 0,
          recoil: 0,
          knockback: 0,
          launchSpeed: 1,
          bulletsPerShot: 0,
          lifetime: 1,
          fireDelay: 0
        }
      ),
      createBarrelTurret(
        {
          width: 48,
          length: 32,
          frontWidth: 22,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        },

        {
          damage: 0,
          penetration: 0,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 0,
          recoil: 0,
          knockback: 0,
          launchSpeed: 1,
          bulletsPerShot: 0,
          lifetime: 1,
          fireDelay: 0
        }
      ),
      ...[44, 66, 88].map(xOffset =>
        createBarrelTurret(
          {
            width: 11,
            length: 21,
            frontWidth: 11,
            angleOffset: 0,
            xOffset,
            yOffset: 0,
            layer: 1,
            isAutoTurret: true,
            mountRadius: 9
          },

          {
            damage: 0.48,
            penetration: 0.65,
            bulletSpeed: 1.2,
            bulletSize: 0.88,
            reload: 0.82,
            spread: 0.5,
            recoil: 0.08,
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
            autoFov: 360,
            autoRange: 760
          }
        )
      )
    ]
  },

  pinwheel: {
    name: 'Pinwheel',
    desc: 'Auto 3 and Trap Guard hybrid pairing a forward Basic cannon and rear Trap launcher with two uncontrolled rim-mounted side Auto Turrets that cover both flanks.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['auto3', 'trapguard'],
    shopCost: 11000,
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
      ),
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
            uncontrolled: true,
            mountRadius: 11
          },

          {
            damage: 0.45,
            penetration: 0.50,
            bulletSpeed: 1.2,
            bulletSize: 1.0,
            reload: 0.95,
            spread: 0.5,
            recoil: 0.12,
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
            heatPerShot: 2.0,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            autoFov: 170
          }
        )
      )
    ]
  },

  pixie: {
    name: 'Pixie',
    desc: 'Auto 3 and Cruiser hybrid interleaving three uncontrollable rim-mounted Auto Turrets every 60 degrees with three inverted Swarm Spawners firing rapid short-lived Swarm Drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['auto3', 'cruiser'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.05,
    alwaysAutoSpin: true,
    autoSpinSpeed: 0.55,
    isDroneClass: true,
    unlimitedDrones: true,
    manualDroneSpawn: true,
    firingMode: 'alternating',
    maxDrones: 72,
    statLabelOverrides: {
      shellSpeed: 'Weapon Speed',
      shellPenetration: 'Weapon Penetration',
      shellDamage: 'Weapon Damage',
      reloadSpeed: 'Weapon Reload'
    },
    droneOptions: {
      passiveForwardDrift: true
    },
    turrets: [
      ...[0, 120, -120].map(angleOffset =>
        createBarrelTurret(
          {
            width: 15,
            length: 26,
            frontWidth: 15,
            angleOffset,
            xOffset: 25,
            yOffset: 0,
            isAutoTurret: true,
            uncontrolled: true,
            mountRadius: 11
          },

          {
            damage: 0.45,
            penetration: 0.50,
            bulletSpeed: 1.2,
            bulletSize: 1.0,
            reload: 0.95,
            spread: 0.5,
            recoil: 0.12,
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
            heatPerShot: 2.0,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            autoFov: 170
          }
        )
      ),
      ...[60, 180, -60].map((angleOffset, idx) =>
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
            reload: 0.49,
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
            maxDrones: 72,
            isAutoDrone: false,
            manualDroneSpawn: true,
            droneLifetimePenScale: 0.16
          }
        )
      )
    ]
  },

  tripletwin: {
    name: 'Triple Flank',
    desc: 'Three pairs of twin cannons spaced 120 degrees apart firing alternating left-right volleys simultaneously with nullified recoil.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['twinflank', 'flank'],
    shopCost: 11000,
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
          angleOffset: 120,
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
          angleOffset: 120,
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
          angleOffset: -120,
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
          angleOffset: -120,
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
          heatPerShot: 1.65,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  hewndouble: {
    name: 'Hewn Double',
    desc: 'Twin Flank evolution adding two rear cannons angled at ±25 degrees for forward recoil thrust; fires Front Right + Rear Angled Right + Rear Left, alternating with the opposite trio.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['twinflank'],
    shopCost: 11000,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      // Phase 0: Front Right (0 deg, yOffset +13)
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
          recoil: 0.4,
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

      // Phase 1: Front Left (0 deg, yOffset -13)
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
          recoil: 0.4,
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
      ),

      // Phase 0: Rear Left (180 deg, yOffset +13 -> tank left side)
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
          recoil: 0.4,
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

      // Phase 1: Rear Right (180 deg, yOffset -13 -> tank right side)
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
          recoil: 0.4,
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
      ),

      // Phase 0: Rear Angled Right (155 deg, underneath Twin Flank barrels)
      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 155,
          xOffset: 0,
          yOffset: 0,
          layer: -1
        },

        {
          damage: 0.60,
          penetration: 0.90,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0.9,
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

      // Phase 1: Rear Angled Left (-155 deg, underneath Twin Flank barrels)
      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: -155,
          xOffset: 0,
          yOffset: 0,
          layer: -1
        },

        {
          damage: 0.60,
          penetration: 0.90,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
          spread: 1,
          recoil: 0.9,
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
    ]
  },

  autotwinflank: {
    name: 'Auto Twin Flank',
    desc: 'Twin Flank armed with a free-rotating top Auto Turret that targets nearby enemies automatically or obeys Override (R).',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['twinflank'],
    shopCost: 11000,
    cameraZoom: 0.80,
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
          heatPerShot: 2.2,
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
          heatPerShot: 2.2,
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
          heatPerShot: 2.2,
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
          heatPerShot: 2.2,
          coolRate: 16,
          overheatLockoutTime: 2.0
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
          damage: 0.45,
          penetration: 0.80,
          bulletSpeed: 1.1,
          bulletSize: 0.78,
          reload: 0.90,
          spread: 0.5,
          recoil: 0.06,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 800
        }
      )
    ]
  },

  bentdouble: {
    name: 'Bent Double',
    desc: 'Double-ended Triple Shot with three front and three rear cannons angled at ±25 degrees, firing all six simultaneously with nullified recoil.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['twinflank', 'tripleshot'],
    shopCost: 11000,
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
          heatPerShot: 1.65,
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
          heatPerShot: 1.65,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 44,
          frontWidth: 20,
          angleOffset: 155,
          xOffset: 0,
          yOffset: 0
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
          heatPerShot: 1.65,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 44,
          frontWidth: 20,
          angleOffset: -155,
          xOffset: 0,
          yOffset: 0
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
          heatPerShot: 1.65,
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
          heatPerShot: 1.65,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 50,
          frontWidth: 20,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0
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
          heatPerShot: 1.65,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  battleship: {
    name: 'Battleship',
    desc: 'Four rapid mini-spawners streaming short-lived drones: half manual and half auto-guided.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['twinflank', 'overseer', 'cruiser'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    unlimitedDrones: true,
    maxDrones: 48,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 24,
          length: 37,
          frontWidth: 14,
          angleOffset: 90,
          xOffset: 0,
          yOffset: -10,
          isAutoDrone: false
        },

        {
          damage: 0.15,
          penetration: 1.0,
          bulletSpeed: 1.2,
          bulletSize: 0.65,
          reload: 0.52,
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
          maxDrones: 48,
          isAutoDrone: false
        }
      ),

      createBarrelTurret(
        {
          width: 24,
          length: 37,
          frontWidth: 14,
          angleOffset: 90,
          xOffset: 0,
          yOffset: 10,
          isAutoDrone: true
        },

        {
          damage: 0.15,
          penetration: 1.0,
          bulletSpeed: 1.2,
          bulletSize: 0.65,
          reload: 0.52,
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
          maxDrones: 48,
          isAutoDrone: true
        }
      ),

      createBarrelTurret(
        {
          width: 24,
          length: 37,
          frontWidth: 14,
          angleOffset: -90,
          xOffset: 0,
          yOffset: -10,
          isAutoDrone: true
        },

        {
          damage: 0.15,
          penetration: 1.0,
          bulletSpeed: 1.2,
          bulletSize: 0.65,
          reload: 0.52,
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
          maxDrones: 48,
          isAutoDrone: true
        }
      ),

      createBarrelTurret(
        {
          width: 24,
          length: 37,
          frontWidth: 14,
          angleOffset: -90,
          xOffset: 0,
          yOffset: 10,
          isAutoDrone: false
        },

        {
          damage: 0.15,
          penetration: 1.0,
          bulletSpeed: 1.2,
          bulletSize: 0.65,
          reload: 0.52,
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
          maxDrones: 48,
          isAutoDrone: false
        }
      )
    ]
  },

  ranger: {
    name: 'Ranger',
    desc: 'Extended Assassin rifle with a reinforced trapezoid base and the widest field of view.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['assassin'],
    shopCost: 11000,
    cameraZoom: 0.58,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 75,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 1.0,
          penetration: 2.25,
          bulletSpeed: 2.25,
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
        },

        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 2.0,
          spread: 0,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.5,
          fireDelay: 0
        }
      )
    ]
  },

  stalker: {
    name: 'Stalker',
    desc: 'Long tapered stealth sniper that fades to invisibility even while moving; firing or taking damage reveals it.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['assassin'],
    shopCost: 11000,
    cameraZoom: 0.68,
    sides: 0,
    radiusMultiplier: 1.0,
    stealth: {
      fadeInTime: 2.0,
      fadeOutTime: 0.4,
      minAlpha: 0.06,
      shotRevealBump: 0.55,
      damageRevealBump: 0.55
    },
    turrets: [
      createBarrelTurret(
        {
          width: 36,
          length: 68,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.90,
          penetration: 2.1,
          bulletSpeed: 2.15,
          bulletSize: 0.45,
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
      )
    ]
  },

  falcon: {
    name: 'Falcon',
    desc: 'Pairs a shortened Ranger cannon fired with right-click against three overlapping rear Triple-Shot thrusters fired by left-click or Autofire (E), alternating the two outer thrusters before the center barrel with Sniper vision.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['assassin', 'triangle'],
    shopCost: 11000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.06,
    firingMode: 'alternating',
    secondaryAutoFire: false,
    turrets: [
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
          damage: 1.0,
          penetration: 1.9,
          bulletSpeed: 2.05,
          bulletSize: 0.9,
          reload: 1.8,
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
          refillSpeed: 1.1,
          fireTrigger: 'secondary'
        }
      ),

      createBarrelTurret(
        {
          width: 42,
          length: 35,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false
        },

        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1.8,
          spread: 0,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.5,
          fireDelay: 0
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
          recoil: 0.55,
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
          heatPerShot: 0.85,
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
          recoil: 0.55,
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
          heatPerShot: 0.85,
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
          recoil: 0.55,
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
          heatPerShot: 0.85,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          fireTrigger: 'primary'
        }
      )
    ]
  },

  autoassassin: {
    name: 'Auto Assassin',
    desc: 'Assassin equipped with an uncontrolled, free-rotating top Auto Turret for farming shapes and fending off rammers while keeping full Assassin velocity and wide vision.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['assassin'],
    shopCost: 11000,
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
          damage: 0.35,
          penetration: 0.85,
          bulletSpeed: 1.15,
          bulletSize: 0.85,
          reload: 0.90,
          spread: 0.5,
          recoil: 0.06,
          knockback: 0.9,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 760
        }
      )
    ]
  },

  single: {
    name: 'Single',
    desc: 'Basic Tank evolution fitting a reinforced overlapping trapezoid breech collar around a shorter cannon for significantly faster reload and stronger, faster bullets than Basic (requires staying Basic Tank until Level 45).',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['basic'],
    shopCost: 11000,
    cameraZoom: 0.85,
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
          damage: 0.92,
          penetration: 1.18,
          bulletSpeed: 1.15,
          bulletSize: 1.0,
          reload: 0.72,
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
          minRefillSec: 0.45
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

  deadeye: {
    name: 'Deadeye',
    desc: 'Combines Assassin velocity and wide vision with Marksman barrel teeth, trading bullet damage for extreme penetration to pierce dense bullet walls.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['assassin', 'marksman'],
    shopCost: 11000,
    cameraZoom: 0.68,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 8,
          length: 16,
          frontWidth: 28,
          angleOffset: 0,
          xOffset: 25,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 7
        }
      ),

      createBarrelTurret(
        {
          width: 8,
          length: 16,
          frontWidth: 28,
          angleOffset: 0,
          xOffset: 36,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 7
        }
      ),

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
          damage: 0.55,
          penetration: 4.1,
          bulletSpeed: 2.15,
          bulletSize: 0.9,
          reload: 1.9,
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

  xhunter: {
    name: 'X-Hunter',
    desc: 'Keeps Hunter stacked dual cannons and burst stats beneath an overlapping Assassin-style trapezoid base while extending right-click or Shift camera scoping beyond Predator range.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hunter'],
    shopCost: 11000,
    cameraZoom: 0.72,
    cameraScope: {
      distanceMultiplier: 1.55,
      maxDistance: 1225
    },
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
          damage: 0.75,
          penetration: 1.65,
          bulletSpeed: 1.92,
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
          yOffset: 0,
          barrelRecoilAmount: 7
        },

        {
          damage: 0.75,
          penetration: 1.65,
          bulletSpeed: 1.92,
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
      ),

      createBarrelTurret(
        {
          width: 48,
          length: 32,
          frontWidth: 28,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  poacher: {
    name: 'Poacher',
    desc: 'Retains Hunter stacked dual cannons and scoping vision while mounting a Hybrid-style rear spawner that maintains 3 autonomous, uncontrollable drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hunter'],
    shopCost: 11000,
    cameraZoom: 0.72,
    cameraScope: {
      distanceMultiplier: 1.35,
      maxDistance: 950
    },
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 3,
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
          penetration: 1.65,
          bulletSpeed: 1.92,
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
          penetration: 1.65,
          bulletSpeed: 1.92,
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
          damage: 0.45,
          penetration: 1.5,
          bulletSpeed: 0.95,
          bulletSize: 1.0,
          reload: 3.6,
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
          maxDrones: 3,
          isAutoDrone: true
        }
      )
    ]
  },

  ordnance: {
    name: 'Ordnance',
    desc: 'Combines Hunter stacked dual cannons with two angled Artillery side cannons; fires the Hunter burst first before the alternating side cannons while retaining Hunter vision and right-click or Shift camera scoping.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hunter', 'artillery'],
    shopCost: 11000,
    cameraZoom: 0.72,
    cameraScope: {
      distanceMultiplier: 1.35,
      maxDistance: 950
    },
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 12,
          length: 39,
          frontWidth: 12,
          angleOffset: -7,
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
          fireDelay: 0.28,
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
          length: 39,
          frontWidth: 12,
          angleOffset: 7,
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
          fireDelay: 0.78,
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
          length: 58,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0
        },

        {
          damage: 0.75,
          penetration: 1.65,
          bulletSpeed: 1.92,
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
          yOffset: 0,
          layer: 0
        },

        {
          damage: 0.75,
          penetration: 1.65,
          bulletSpeed: 1.92,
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

  mortar: {
    name: 'Mortar',
    desc: 'Artillery evolution adding a second, farther-angled pair of rapid-fire side cannons behind the main Pounder cannon for dense bullet coverage.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['artillery'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 12,
          length: 33,
          frontWidth: 12,
          angleOffset: -10,
          xOffset: 0,
          yOffset: -16,
          layer: -2,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },

        {
          damage: 0.45,
          penetration: 0.85,
          bulletSpeed: 1.05,
          bulletSize: 1.0,
          reload: 0.72,
          spread: 2.4,
          recoil: 0.16,
          knockback: 0.75,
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
          heatPerShot: 1.4,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 12,
          length: 33,
          frontWidth: 12,
          angleOffset: 10,
          xOffset: 0,
          yOffset: 16,
          layer: -2,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },

        {
          damage: 0.45,
          penetration: 0.85,
          bulletSpeed: 1.05,
          bulletSize: 1.0,
          reload: 0.72,
          spread: 2.4,
          recoil: 0.16,
          knockback: 0.75,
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
          heatPerShot: 1.4,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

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
          recoil: 0.20,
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
          heatPerShot: 1.4,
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
          recoil: 0.20,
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
          heatPerShot: 1.4,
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

  beekeeper: {
    name: 'Beekeeper',
    desc: 'Replaces Artillery\'s side cannons with two angled short spawners launching fast, short-lived square Bee drones that automatically home onto nearby targets while retaining the front Pounder cannon.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['artillery'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    unlimitedDrones: true,
    manualDroneSpawn: true,
    firingMode: 'alternating',
    maxDrones: 36,
    droneOptions: {
      sides: 4,
      shape: 'polygon',
      angleOffset: Math.PI / 4,
      passiveForwardDrift: true,
      guardRange: 920,
      leashRange: 1100
    },
    turrets: [
      createBarrelTurret(
        {
          width: 14,
          length: 35,
          frontWidth: 21,
          angleOffset: -11.25,
          xOffset: 0,
          yOffset: -9,
          layer: -1,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20,
          isAutoDrone: true
        },

        {
          damage: 0.18,
          penetration: 0.90,
          bulletSpeed: 1.45,
          bulletSize: 0.90,
          reload: 0.58,
          spread: 0.22,
          recoil: 0,
          knockback: 0.4,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.2,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 36,
          isAutoDrone: true,
          manualDroneSpawn: true,
          droneLifetimePenScale: 0.14
        }
      ),

      createBarrelTurret(
        {
          width: 14,
          length: 35,
          frontWidth: 21,
          angleOffset: 11.25,
          xOffset: 0,
          yOffset: 9,
          layer: -1,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20,
          isAutoDrone: true
        },

        {
          damage: 0.18,
          penetration: 0.90,
          bulletSpeed: 1.45,
          bulletSize: 0.90,
          reload: 0.58,
          spread: 0.22,
          recoil: 0,
          knockback: 0.4,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.2,
          fireDelay: 0.5
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 36,
          isAutoDrone: true,
          manualDroneSpawn: true,
          droneLifetimePenScale: 0.14
        }
      ),

      createBarrelTurret(
        {
          width: 34,
          length: 43,
          frontWidth: 34,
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

  predator: {
    name: 'Predator',
    desc: 'Triple stacked sniper cannons firing a three-round escalating burst; hold right-click or Shift to lock and focus vision farther out.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hunter'],
    shopCost: 11000,
    cameraZoom: 0.70,
    cameraScope: {
      distanceMultiplier: 1.45,
      maxDistance: 1100
    },
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 64,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.80,
          penetration: 1.7,
          bulletSpeed: 1.98,
          bulletSize: 0.9,
          reload: 2.85,
          spread: 0.4,
          recoil: 0.15,
          knockback: 1.1,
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
          refillSpeed: 1.20
        }
      ),

      createBarrelTurret(
        {
          width: 28,
          length: 54,
          frontWidth: 28,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.85,
          penetration: 1.8,
          bulletSpeed: 1.98,
          bulletSize: 0.95,
          reload: 2.85,
          spread: 0.2,
          recoil: 0.15,
          knockback: 1.2,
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
          refillSpeed: 1.20
        }
      ),

      createBarrelTurret(
        {
          width: 36,
          length: 44,
          frontWidth: 36,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.90,
          penetration: 1.9,
          bulletSpeed: 1.98,
          bulletSize: 1,
          reload: 2.85,
          spread: 0,
          recoil: 0.15,
          knockback: 1.3,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.4,
          fireDelay: 0.10,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSpeed: 1.20
        }
      )
    ]
  },

  dual: {
    name: 'Dual',
    desc: 'Twin-arranged pairs of Hunter-style stacked barrels alternating left and right volleys at Hunter fire rate with Sniper vision; each pair fires a smaller high-velocity round followed closely by a full-sized round.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['twin', 'hunter'],
    shopCost: 11000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 15,
          length: 40,
          frontWidth: 15,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -13
        },

        {
          damage: 0.60,
          penetration: 1.35,
          bulletSpeed: 1.85,
          bulletSize: 1.0,
          reload: 2.533,
          spread: 0.5,
          recoil: 0.15,
          knockback: 1.05,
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
          angleOffset: 0,
          xOffset: 0,
          yOffset: -13
        },

        {
          damage: 0.70,
          penetration: 1.5,
          bulletSpeed: 1.85,
          bulletSize: 1.0,
          reload: 2.533,
          spread: 0,
          recoil: 0.15,
          knockback: 1.15,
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

      createBarrelTurret(
        {
          width: 15,
          length: 40,
          frontWidth: 15,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 13
        },

        {
          damage: 0.60,
          penetration: 1.35,
          bulletSpeed: 1.85,
          bulletSize: 1.0,
          reload: 2.533,
          spread: 0.5,
          recoil: 0.15,
          knockback: 1.05,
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
          angleOffset: 0,
          xOffset: 0,
          yOffset: 13
        },

        {
          damage: 0.70,
          penetration: 1.5,
          bulletSpeed: 1.85,
          bulletSize: 1.0,
          reload: 2.533,
          spread: 0,
          recoil: 0.15,
          knockback: 1.15,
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
    ]
  },

  musket: {
    name: 'Musket',
    desc: 'Converts Twin cannons into tightly packed, shortened Rifle barrels mounted on a thin wider rim; alternates left and right smaller high-velocity rounds at slightly slower than Basic pace with Sniper vision.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['twin', 'rifle'],
    shopCost: 11000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 26,
          length: 39,
          frontWidth: 26,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -10,
          shootsBullet: false,
          playsRecoil: false
        }
      ),

      createBarrelTurret(
        {
          width: 26,
          length: 39,
          frontWidth: 26,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 10,
          shootsBullet: false,
          playsRecoil: false
        }
      ),

      createBarrelTurret(
        {
          width: 18,
          length: 45,
          frontWidth: 18,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -10,
          barrelRecoilAmount: 5.5
        },

        {
          damage: 0.60,
          penetration: 1.45,
          bulletSpeed: 1.9,
          bulletSize: 1,
          reload: 1.05,
          spread: 0.25,
          recoil: 0.45,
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
          angleOffset: 0,
          xOffset: 0,
          yOffset: 10,
          barrelRecoilAmount: 5.5
        },

        {
          damage: 0.60,
          penetration: 1.45,
          bulletSpeed: 1.9,
          bulletSize: 1,
          reload: 1.05,
          spread: 0.25,
          recoil: 0.45,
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
    ]
  },

  crossbow: {
    name: 'Crossbow',
    desc: 'Retains all three Rifle cannons with firing fore-pointing barrels plus four small spreading cannons; fires in a Spreadshot-style wave from the slower Rifle main cannon outward to the sides with Sniper vision.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['rifle'],
    shopCost: 11000,
    cameraZoom: 0.72,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 10,
          length: 34,
          frontWidth: 10,
          angleOffset: -34,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.34,
          penetration: 1.05,
          bulletSpeed: 1.78,
          bulletSize: 0.9,
          reload: 1.85,
          spread: 0.45,
          recoil: 0.1,
          knockback: 0.6,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.9,
          fireDelay: 0.75,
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
      ),

      createBarrelTurret(
        {
          width: 10,
          length: 34,
          frontWidth: 10,
          angleOffset: 34,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.34,
          penetration: 1.05,
          bulletSpeed: 1.78,
          bulletSize: 0.9,
          reload: 1.85,
          spread: 0.45,
          recoil: 0.1,
          knockback: 0.6,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.9,
          fireDelay: 0.75,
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
      ),

      createBarrelTurret(
        {
          width: 10,
          length: 42,
          frontWidth: 10,
          angleOffset: -19,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.34,
          penetration: 1.05,
          bulletSpeed: 1.78,
          bulletSize: 0.9,
          reload: 1.85,
          spread: 0.45,
          recoil: 0.1,
          knockback: 0.6,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.9,
          fireDelay: 0.50,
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
      ),

      createBarrelTurret(
        {
          width: 10,
          length: 42,
          frontWidth: 10,
          angleOffset: 19,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.34,
          penetration: 1.05,
          bulletSpeed: 1.78,
          bulletSize: 0.9,
          reload: 1.85,
          spread: 0.45,
          recoil: 0.1,
          knockback: 0.6,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.9,
          fireDelay: 0.50,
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
      ),

      createBarrelTurret(
        {
          width: 10,
          length: 50,
          frontWidth: 10,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -9
        },

        {
          damage: 0.48,
          penetration: 1.3,
          bulletSpeed: 1.86,
          bulletSize: 1.15,
          reload: 1.85,
          spread: 0.3,
          recoil: 0.2,
          knockback: 0.75,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.1,
          fireDelay: 0.25,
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
      ),

      createBarrelTurret(
        {
          width: 10,
          length: 50,
          frontWidth: 10,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 9
        },

        {
          damage: 0.48,
          penetration: 1.3,
          bulletSpeed: 1.86,
          bulletSize: 1.15,
          reload: 1.85,
          spread: 0.3,
          recoil: 0.2,
          knockback: 0.75,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.1,
          fireDelay: 0.25,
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
          damage: 0.85,
          penetration: 1.75,
          bulletSpeed: 1.95,
          bulletSize: 1,
          reload: 1.85,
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
          refillSpeed: 2.0
        }
      )
    ]
  },

  armsman: {
    name: 'Armsman',
    desc: 'Rifle evolution that retains all Rifle cannon stats and Sniper vision while adding a Hybrid-style rear spawner that maintains 2 autonomous, uncontrollable drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['rifle'],
    shopCost: 11000,
    cameraZoom: 0.72,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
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
          penetration: 1.75,
          bulletSpeed: 1.9,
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
          damage: 0.45,
          penetration: 1.5,
          bulletSpeed: 0.95,
          bulletSize: 1.0,
          reload: 3.6,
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

  revolver: {
    name: 'Revolver',
    desc: 'Combines Rifle and Marksman, adding two pairs of Marksman teeth to Rifle\'s wider base barrel while keeping Rifle fire rate, speed, and Sniper vision with high-health, low-damage piercing rounds.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['rifle', 'marksman'],
    shopCost: 11000,
    cameraZoom: 0.72,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 12,
          length: 16,
          frontWidth: 36,
          angleOffset: 0,
          xOffset: 19,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),

      createBarrelTurret(
        {
          width: 12,
          length: 16,
          frontWidth: 36,
          angleOffset: 0,
          xOffset: 29,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false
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
          damage: 0.45,
          penetration: 3.8,
          bulletSpeed: 2.0,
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

  nimrod: {
    name: 'Nimrod',
    desc: 'Combines Hunter and Marksman, adding two pairs of Marksman teeth to Hunter\'s larger barrel while keeping Hunter\'s dual burst, bullet speed, Sniper vision, and right-click or Shift camera scoping with low-damage, high-health piercing rounds.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hunter', 'marksman'],
    shopCost: 11000,
    cameraZoom: 0.72,
    cameraScope: {
      distanceMultiplier: 1.35,
      maxDistance: 950
    },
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
          damage: 0.42,
          penetration: 3.6,
          bulletSpeed: 1.88,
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
          width: 12,
          length: 16,
          frontWidth: 36,
          angleOffset: 0,
          xOffset: 19,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true
        }
      ),

      createBarrelTurret(
        {
          width: 12,
          length: 16,
          frontWidth: 36,
          angleOffset: 0,
          xOffset: 29,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true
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
          damage: 0.42,
          penetration: 3.6,
          bulletSpeed: 1.88,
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

  fork: {
    name: 'Fork',
    desc: 'Marksman evolution with a longer four-toothed barrel firing higher-damage, slightly lower-health rounds that split into three weaker bullets when destroyed or expired.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['marksman'],
    shopCost: 11000,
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
          xOffset: 17,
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
          xOffset: 26,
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
          xOffset: 35,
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
          xOffset: 44,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 64,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.62,
          penetration: 2.75,
          bulletSpeed: 1.85,
          bulletSize: 0.9,
          reload: 1.45,
          spread: 0,
          recoil: 1.5,
          knockback: 1.2,
          launchSpeed: 1,
          bulletsPerShot: 1,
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
          maxRack: 1,
          refillSpeed: 1.0,
          detonationProfile: {
            onDestroy: true,
            onExpire: true,
            scaleFromParent: true,
            anglesDeg: [-16, 0, 16],
            damage: 0.50,
            penetration: 0.50,
            bulletSpeed: 0.95,
            bulletSize: 0.65,
            lifetime: 1.0
          }
        }
      )
    ]
  },

  streamliner: {
    name: 'Streamliner',
    desc: 'Five equal-width overlapping barrels firing rapid small bullets in sequence like a continuous stream.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hunter', 'gunner', 'minigun'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 24,
          length: 58,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.36,
          penetration: 0.50,
          bulletSpeed: 1.25,
          bulletSize: 0.85,
          reload: 0.65,
          spread: 0.5,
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
          heatPerShot: 1.35,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 24,
          length: 52,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.36,
          penetration: 0.50,
          bulletSpeed: 1.25,
          bulletSize: 0.85,
          reload: 0.65,
          spread: 0.5,
          recoil: 0.08,
          knockback: 0.55,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.2,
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
          width: 24,
          length: 46,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.36,
          penetration: 0.50,
          bulletSpeed: 1.25,
          bulletSize: 0.85,
          reload: 0.65,
          spread: 0.5,
          recoil: 0.08,
          knockback: 0.55,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.4,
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
          width: 24,
          length: 40,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.36,
          penetration: 0.50,
          bulletSpeed: 1.25,
          bulletSize: 0.85,
          reload: 0.65,
          spread: 0.5,
          recoil: 0.08,
          knockback: 0.55,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.6,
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
          width: 24,
          length: 34,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.36,
          penetration: 0.50,
          bulletSpeed: 1.25,
          bulletSize: 0.85,
          reload: 0.65,
          spread: 0.5,
          recoil: 0.08,
          knockback: 0.55,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.8,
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

  cropduster: {
    name: 'Crop Duster',
    desc: 'Minigun evolution that retains all three stacked cannons and Sniper vision while adding a rear spawner that maintains 2 autonomous, uncontrollable drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['minigun'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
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
          damage: 0.45,
          penetration: 1.5,
          bulletSpeed: 0.95,
          bulletSize: 1.0,
          reload: 3.6,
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

  barricade: {
    name: 'Barricade',
    desc: 'Stacks three Trapper launchers in front-to-back sequence to fire a rapid continuous stream of low-drag, long-range traps with lower contact damage.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['minigun', 'trapper', 'machinetrapper'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 45,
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
          length: 10,
          frontWidth: 30,
          angleOffset: 0,
          xOffset: 45,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 22
        },

        {
          damage: 0.72,
          penetration: 3.0,
          bulletSpeed: 2.0,
          bulletSize: 1.30,
          reload: 0.78,
          spread: 1.2,
          recoil: 0.12,
          knockback: 1.0,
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
          heatPerShot: 2.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          isTrap: true,
          trapDrag: 2
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 10,
          frontWidth: 29,
          angleOffset: 0,
          xOffset: 37,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 22
        },

        {
          damage: 0.72,
          penetration: 3.0,
          bulletSpeed: 2.0,
          bulletSize: 1.30,
          reload: 0.78,
          spread: 1.2,
          recoil: 0.12,
          knockback: 1.0,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 12,
          fireDelay: 0.333,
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
          trapDrag: 2
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 9,
          frontWidth: 27,
          angleOffset: 0,
          xOffset: 29,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 22
        },

        {
          damage: 0.72,
          penetration: 3.0,
          bulletSpeed: 2.0,
          bulletSize: 1.30,
          reload: 0.78,
          spread: 1.2,
          recoil: 0.12,
          knockback: 1.0,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 12,
          fireDelay: 0.667,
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
          trapDrag: 2
        }
      )
    ]
  },

  vulture: {
    name: 'Vulture',
    desc: 'Pairs three rapid, short-range stacked front Minigun cannons on a widened Stalker-style base fired with right-click against three rear Falcon thrusters fired by left-click or Autofire (E).',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['minigun', 'triangle'],
    shopCost: 11000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.08,
    firingMode: 'alternating',
    secondaryAutoFire: false,
    turrets: [
      createBarrelTurret(
        {
          width: 38,
          length: 54,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.44,
          penetration: 0.65,
          bulletSpeed: 1.30,
          bulletSize: 0.55,
          reload: 0.66,
          spread: 0.65,
          recoil: 0.12,
          knockback: 0.65,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.05,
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
          coolRate: 16,
          overheatLockoutTime: 2.0,
          fireTrigger: 'secondary'
        }
      ),

      createBarrelTurret(
        {
          width: 38,
          length: 48,
          frontWidth: 22,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.44,
          penetration: 0.65,
          bulletSpeed: 1.30,
          bulletSize: 0.55,
          reload: 0.66,
          spread: 0.65,
          recoil: 0.12,
          knockback: 0.65,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.05,
          fireDelay: 0.333,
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
          overheatLockoutTime: 2.0,
          fireTrigger: 'secondary'
        }
      ),

      createBarrelTurret(
        {
          width: 38,
          length: 42,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.44,
          penetration: 0.65,
          bulletSpeed: 1.30,
          bulletSize: 0.55,
          reload: 0.66,
          spread: 0.65,
          recoil: 0.12,
          knockback: 0.65,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.05,
          fireDelay: 0.667,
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
          overheatLockoutTime: 2.0,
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
          recoil: 0.55,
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
          heatPerShot: 0.65,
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
          recoil: 0.55,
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
          heatPerShot: 0.65,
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
          recoil: 0.55,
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
          heatPerShot: 0.65,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          fireTrigger: 'primary'
        }
      )
    ]
  },

  overlord: {
    name: 'Overlord',
    desc: 'Four equally spaced spawners deploy up to 12 controllable drones at double the Overseer rate.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['overseer'],
    shopCost: 11000,
    cameraZoom: 0.80,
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
      ),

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
          maxDrones: 12
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 37,
          angleOffset: 180,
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
          maxDrones: 12
        }
      )
    ]
  },

  necromancer: {
    name: 'Necromancer',
    desc: 'Underseer evolution adding front and rear spawners on all four square sides with an increased Square Drone limit; spawns one drone at a time in counterclockwise order (right, front, left, back) and clears prior Underseer drones on upgrade.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['underseer'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 4,
    bodyAngleOffset: Math.PI / 4,
    radiusMultiplier: 1.25,
    isDroneClass: true,
    infectSquares: true,
    clearDronesOnUpgrade: true,
    sequentialDroneSpawn: true,
    starterDroneCap: 4,
    maxDronesByReloadPoint: [21, 25, 28, 30, 33, 35, 36, 38, 40, 41],
    dronesPerReloadPoint: 1,
    maxDrones: 21,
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
      reloadSpeed: 'Max Drone Count'
    },
    turrets: [90, 0, -90, 180].map(angleOffset =>
      createBarrelTurret(
        {
          width: 22,
          length: 28,
          frontWidth: 35,
          angleOffset,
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
          reload: 1.6,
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

  maleficitor: {
    name: 'Maleficitor',
    desc: 'Underseer evolution focusing into a single front spawner with a higher Square Drone limit; both the tank (even while moving, revealing briefly when spawning a drone or taking damage) and its stationary idle drones turn invisible.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['underseer'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 4,
    bodyAngleOffset: Math.PI / 4,
    radiusMultiplier: 1.25,
    isDroneClass: true,
    infectSquares: true,
    clearDronesOnUpgrade: true,
    sequentialDroneSpawn: true,
    starterDroneCap: 4,
    maxDronesByReloadPoint: [17, 20, 23, 25, 27, 29, 30, 32, 33, 34],
    dronesPerReloadPoint: 1,
    maxDrones: 17,
    stealth: {
      fadeInTime: 1.5,
      fadeOutTime: 0.25,
      minAlpha: 0.04,
      shotRevealBump: 0,
      damageRevealBump: 1.0,
      requireStationary: false,
      revealOnDroneSummon: true,
      summonRevealAlpha: 1.0,
      summonFadeTime: 0.50
    },
    droneProfile: {
      shape: 'polygon',
      sides: 4,
      angleOffset: Math.PI / 4,
      sizeMultiplier: 1.0,
      speedMultiplier: 1.0,
      damage: 1.68,
      penetration: 1.45,
      bulletSpeed: 0.76,
      radius: 15,
      holdPositionWhenIdle: true,
      stealth: {
        fadeInTime: 2.0,
        fadeOutTime: 0.25,
        minAlpha: 0.04,
        speedThreshold: 14,
        damageRevealBump: 0.85
      }
    },
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage',
      reloadSpeed: 'Max Drone Count'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 22,
          length: 28,
          frontWidth: 35,
          angleOffset: 0,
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
          reload: 3.225,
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

  autounderseer: {
    name: 'Auto-Underseer',
    desc: 'Underseer crowned with an uncontrolled, free-rotating top Auto Turret that farms shapes and wards off nearby flankers while keeping twin Square-converting side spawners.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['underseer'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 4,
    bodyAngleOffset: Math.PI / 4,
    radiusMultiplier: 1.25,
    isDroneClass: true,
    infectSquares: true,
    sequentialDroneSpawn: true,
    starterDroneCap: 4,
    maxDronesByReloadPoint: [16, 19, 21, 23, 25, 27, 29, 31, 32, 34],
    dronesPerReloadPoint: 1,
    maxDrones: 16,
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
      shellSpeed: 'Weapon Speed',
      shellPenetration: 'Weapon Health',
      shellDamage: 'Weapon Damage',
      reloadSpeed: 'Reload / Max Drones'
    },
    turrets: [
      ...[90, -90].map(angleOffset =>
        createBarrelTurret(
          {
            width: 22,
            length: 28,
            frontWidth: 35,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            shootsBullet: false,
            playsRecoil: false,
            isNecroSpawner: true
          },

          {
            damage: 1.68,
            penetration: 1.45,
            bulletSpeed: 0.76,
            bulletSize: 1.2,
            reload: 1.6,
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
      createBarrelTurret(
        {
          width: 13,
          length: 22,
          frontWidth: 13,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          isAutoTurret: true,
          uncontrolled: true,
          mountRadius: 10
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

  underdrive: {
    name: 'Underdrive',
    desc: 'Underseer and Directordrive evolution bearing a centered Drive square emblem whose summoned and infected Square Drones each mount an uncontrolled Sentry Auto Turret whose bullets also infect Squares.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['underseer', 'directordrive'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 4,
    bodyAngleOffset: Math.PI / 4,
    radiusMultiplier: 1.25,
    isDroneClass: true,
    infectSquares: true,
    clearDronesOnUpgrade: true,
    sequentialDroneSpawn: true,
    starterDroneCap: 4,
    maxDronesByReloadPoint: [16, 18, 20, 22, 24, 26, 27, 29, 30, 32],
    dronesPerReloadPoint: 1,
    maxDrones: 16,
    bodyEmblem: {
      type: 'polygon',
      sides: 4,
      sizeRatio: 0.48,
      angleOffset: 45,
      color: '#999999',
      stroke: '#727272'
    },
    droneProfile: {
      shape: 'polygon',
      sides: 4,
      angleOffset: Math.PI / 4,
      sizeMultiplier: 1.0,
      speedMultiplier: 1.0,
      damage: 1.55,
      penetration: 1.4,
      bulletSpeed: 0.76,
      radius: 15,
      turret: {
        isAutoTurret: true,
        uncontrolled: true,
        hideMount: false,
        layer: 1,
        mountRadiusScale: 0.38,
        widthScale: 0.44,
        frontWidthScale: 0.44,
        lengthScale: 0.88,
        angleOffset: 0,
        recoilDistance: 3,
        maxRecoilRatio: 0.22,
        shotKick: 3,
        turnSpeed: 9.5,
        autoRange: 440,
        autoFov: 360,
        strokeWidth: 2.2
      }
    },
    minionBulletProfile: {
      shape: 'circle',
      sides: 0,
      angleOffset: 0,
      spinSpeed: 0,
      damage: 0.24,
      penetration: 0.30,
      bulletSpeed: 0.85,
      fireRateTicks: 92,
      radius: 4.2,
      lifetime: 1.2,
      infectsShapes: true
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
          width: 22,
          length: 28,
          frontWidth: 35,
          angleOffset,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false
        },

        {
          damage: 1.55,
          penetration: 1.4,
          bulletSpeed: 0.76,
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
    )
  },

  infestor: {
    name: 'Infestor',
    desc: 'Underseer evolution with a circular body and four Battleship-style flared side spawners; converts neutral Eggs into Egg Drones and slowly produces them passively (max Egg Drone capacity scales from 30 to 60 with Reload).',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['underseer'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    infectSquares: true,
    infectShapeType: 'egg',
    clearDronesOnUpgrade: true,
    sequentialDroneSpawn: true,
    passiveDroneRespawn: true,
    starterDroneCap: 6,
    maxDronesByReloadPoint: [30, 35, 40, 44, 48, 52, 56, 60],
    dronesPerReloadPoint: 4,
    maxDrones: 30,
    droneProfile: {
      shape: 'circle',
      sides: 0,
      sizeMultiplier: 1.0,
      speedMultiplier: 1.0,
      damage: 0.95,
      penetration: 0.70,
      bulletSpeed: 0.92,
      radius: 7.5,
      strokeWidth: 2.5
    },
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage',
      reloadSpeed: 'Max Drone Count'
    },
    turrets: [
      { angleOffset: 90, yOffset: -11 },
      { angleOffset: -90, yOffset: -11 },
      { angleOffset: 90, yOffset: 11 },
      { angleOffset: -90, yOffset: 11 }
    ].map(({ angleOffset, yOffset }) =>
      createBarrelTurret(
        {
          width: 14,
          length: 37,
          frontWidth: 22,
          angleOffset,
          xOffset: 0,
          yOffset,
          shootsBullet: false,
          playsRecoil: false
        },

        {
          damage: 0.95,
          penetration: 0.70,
          bulletSpeed: 0.92,
          bulletSize: 0.85,
          reload: 1.45,
          spread: 0,
          recoil: 0,
          knockback: 0.6,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        }
      )
    )
  },

  pentaseer: {
    name: 'Pentaseer',
    desc: 'Underseer evolution with a five-sided Pentagon hull and two front-angled flared spawners; deploys starter Pentagon Drones and converts neutral Pentagons into heavy controllable drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['underseer'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 5,
    bodyAngleOffset: 0,
    radiusMultiplier: 1.25,
    isDroneClass: true,
    infectSquares: true,
    infectShapeType: 'pentagon',
    clearDronesOnUpgrade: true,
    sequentialDroneSpawn: true,
    starterDroneCap: 3,
    maxDronesByReloadPoint: [10, 12, 13, 15, 16, 17, 18, 19, 20, 22],
    dronesPerReloadPoint: 1,
    maxDrones: 10,
    droneProfile: {
      shape: 'polygon',
      sides: 5,
      angleOffset: 0,
      sizeMultiplier: 1.0,
      speedMultiplier: 1.0,
      damage: 2.2,
      penetration: 2.45,
      bulletSpeed: 0.68,
      radius: 18
    },
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage',
      reloadSpeed: 'Max Drone Count'
    },
    turrets: [-36, 36].map(angleOffset =>
      createBarrelTurret(
        {
          width: 22,
          length: 31,
          frontWidth: 35,
          angleOffset,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: false
        },

        {
          damage: 2.2,
          penetration: 2.45,
          bulletSpeed: 0.68,
          bulletSize: 1.25,
          reload: 1.85,
          spread: 0,
          recoil: 0,
          knockback: 1.15,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        }
      )
    )
  },

  manager: {
    name: 'Manager',
    desc: 'Director evolution with a slightly longer front spawner, faster reload, Overlord-range vision, and up to 8 controllable drones; fades to invisibility after staying still for 2 seconds without breaking cloak when summoning (requires staying Director until Level 45).',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['director'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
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
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 30,
          frontWidth: 37,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.70,
          penetration: 2.0,
          bulletSpeed: 0.8,
          bulletSize: 1.2,
          reload: 1.25,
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

  foreman: {
    name: 'Foreman',
    desc: 'Honcho evolution adding a second massively enlarged opposing spawner to command up to 5 giant, high-durability super-drones with reduced speed and slower spawn rate.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['honcho'],
    shopCost: 11000,
    cameraZoom: 0.80,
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

  overtrapper: {
    name: 'Overtrapper',
    desc: 'Front trap launcher paired with two rear spawners maintaining 2 controllable and 2 auto-guided drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['overseer', 'trapper'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 4,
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
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 37,
          angleOffset: 120,
          xOffset: 0,
          yOffset: 0,
          isAutoDrone: false
        },

        {
          damage: 0.70,
          penetration: 2.0,
          bulletSpeed: 0.9,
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
          maxDrones: 4,
          maxDronesForType: 2,
          isAutoDrone: false
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 37,
          angleOffset: -120,
          xOffset: 0,
          yOffset: 0,
          isAutoDrone: true
        },

        {
          damage: 0.70,
          penetration: 2.0,
          bulletSpeed: 0.9,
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
          maxDrones: 4,
          maxDronesForType: 2,
          isAutoDrone: true
        }
      )
    ]
  },

  autooverseer: {
    name: 'Auto Overseer',
    desc: 'Overseer crowned with an uncontrolled, free-rotating top Auto Turret that farms polygons and shoots nearby enemies while keeping full Overseer drone stats and 8-drone capacity.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['overseer'],
    shopCost: 11000,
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
      ...[90, -90].map(angleOffset =>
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
            maxDrones: 8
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

  overdrive: {
    name: 'Overdrive',
    desc: 'Overseer chassis bearing a centered Drive square emblem whose 8 controllable drones each mount an uncontrolled Auto Turret firing weak Sentry-like rounds at nearby enemies and shapes.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['overseer', 'directordrive'],
    shopCost: 11000,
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
    turrets: [90, -90].map(angleOffset =>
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
          maxDrones: 8
        }
      )
    )
  },

  commander: {
    name: 'Commander',
    desc: 'Overseer and Cruiser hybrid alternating three Drone Spawners (up to 6 large drones, spawning simultaneously with slightly slower reload than Overseer) and three rapid Swarm Spawners, all controlled together by your cursor.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['overseer', 'cruiser'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    unlimitedDrones: true,
    firingMode: 'alternating',
    maxDrones: 78,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    turrets: [
      ...[60, 180, -60].map(angleOffset =>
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
            reload: 3.1,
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
            maxDrones: 78,
            maxDronesForType: 6,
            droneGroup: 'heavy',
            isAutoDrone: false,
            manualDroneSpawn: false,
            droneOptions: {
              passiveForwardDrift: false
            }
          }
        )
      ),
      ...[0, 120, -120].map((angleOffset, idx) =>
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
            reload: 0.49,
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
            maxDrones: 78,
            maxDronesForType: 72,
            droneGroup: 'swarm',
            isAutoDrone: false,
            manualDroneSpawn: true,
            droneLifetimePenScale: 0.16,
            droneOptions: {
              passiveForwardDrift: true
            }
          }
        )
      )
    ]
  },

  carrier: {
    name: 'Carrier',
    desc: 'Cruiser evolution adding a center front Swarm Spawner while shifting the outer pair slightly sideways and angling them ±28 degrees forward; alternates all three spawners with slightly wider vision.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['cruiser'],
    shopCost: 11000,
    cameraZoom: 0.72,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    unlimitedDrones: true,
    manualDroneSpawn: true,
    firingMode: 'alternating',
    maxDrones: 78,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    droneOptions: {
      passiveForwardDrift: true
    },
    turrets: [
      ...[
        { angleOffset: -28, yOffset: -4.5, fireDelay: 1 / 3 },
        { angleOffset: 0, yOffset: 0, fireDelay: 0 },
        { angleOffset: 28, yOffset: 4.5, fireDelay: 2 / 3 }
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
            reload: 0.56,
            spread: 0.24,
            recoil: 0,
            knockback: 0.5,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 1.5,
            fireDelay
          },

          {
            type: 'DRONE_SPAWNER',
            maxDrones: 78,
            isAutoDrone: false,
            manualDroneSpawn: true,
            droneLifetimePenScale: 0.16
          }
        )
      )
    ]
  },

  autocruiser: {
    name: 'Auto Cruiser',
    desc: 'Cruiser equipped with an uncontrolled, free-rotating top Auto Turret that farms shapes and shoots nearby enemies while keeping full Cruiser Swarm Spawner stats.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['cruiser'],
    shopCost: 11000,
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

  factory: {
    name: 'Factory',
    desc: 'Circular chassis with a grooved front spawner deploying up to 6 armed Minions.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['spawner'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    isFactoryClass: true,
    maxDrones: 6,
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
      damage: 0.40,
      penetration: 0.40,
      bulletSpeed: 1.22,
      fireRateTicks: 80,
      radius: 6.2,
      lifetime: 1.35
    },
    turrets: [
      // Recessed middle neck (spawner tip reaches outer muzzle cap)
      createBarrelTurret(
        {
          width: 31,
          length: 44.5,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          bulletRadius: 12.8
        },

        {
          damage: 0.70,
          penetration: 4.0,
          bulletSpeed: 0.70,
          bulletSize: 1.0,
          reload: 1.25,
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
      // Thick outer muzzle collar (unique to Factory)
      createBarrelTurret(
        {
          width: 38,
          length: 8.5,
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

  autofactory: {
    name: 'Auto Factory',
    desc: 'Factory crowned with an uncontrolled, free-rotating top Auto Turret that farms shapes and fends off nearby enemies while keeping full Minion stats and 6-Minion capacity.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['spawner'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    isFactoryClass: true,
    maxDrones: 6,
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
      damage: 0.40,
      penetration: 0.40,
      bulletSpeed: 1.22,
      fireRateTicks: 80,
      radius: 6.2,
      lifetime: 1.35
    },
    turrets: [
      createBarrelTurret(
        {
          width: 31,
          length: 41.5,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          bulletRadius: 12.8
        },

        {
          damage: 0.70,
          penetration: 4.0,
          bulletSpeed: 0.70,
          bulletSize: 1.0,
          reload: 1.25,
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

  gunnertrapper: {
    name: 'Gunner Trapper',
    desc: 'Front high-penetration Half Gunner cannons paired with a reinforced rear trap launcher.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['trapguard', 'gunner'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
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
          damage: 0.50,
          penetration: 1.0,
          bulletSpeed: 1.30,
          bulletSize: 0.90,
          reload: 0.90,
          spread: 1.4,
          recoil: 0.10,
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
          heatPerShot: 3.0,
          coolRate: 16,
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
          damage: 0.50,
          penetration: 1.0,
          bulletSpeed: 1.30,
          bulletSize: 0.90,
          reload: 0.90,
          spread: 1.4,
          recoil: 0.10,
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
          heatPerShot: 3.0,
          coolRate: 16,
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

      createBarrelTurret(
        {
          width: 24,
          length: 30,
          frontWidth: 24,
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

      createBarrelTurret(
        {
          width: 24,
          length: 15,
          frontWidth: 44,
          angleOffset: 180,
          xOffset: 30,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true
        },

        {
          damage: 1.4,
          penetration: 5.4,
          bulletSpeed: 2.2,
          bulletSize: 1.45,
          reload: 1.1,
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
          maxRack: 4,
          refillSpeed: 0.90,
          isTrap: true
        }
      )
    ]
  },

  bulwark: {
    name: 'Bulwark',
    desc: 'Pairs Twin front cannons firing bullets forward at Basic pace with two spaced rear Launchers firing Set Traps backward at Trapper pace; weapons in each pair alternate firing, and the cannons produce stronger recoil than the launchers.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['twin', 'trapguard', 'twintrapper'],
    shopCost: 11000,
    cameraZoom: 0.78,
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
          yOffset: -13,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 20
        },

        {
          damage: 0.65,
          penetration: 0.90,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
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
          heatPerShot: 3.0,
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
          yOffset: 13,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 20
        },

        {
          damage: 0.65,
          penetration: 0.90,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1,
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
          heatPerShot: 3.0,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 23,
          length: 30,
          frontWidth: 23,
          angleOffset: 177.5,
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
          lifetime: 22,
          fireDelay: 0
        }
      ),

      createBarrelTurret(
        {
          width: 23,
          length: 13,
          frontWidth: 31,
          angleOffset: 177.5,
          xOffset: 30,
          yOffset: -13,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },

        {
          damage: 1.25,
          penetration: 3.8,
          bulletSpeed: 1.4,
          bulletSize: 1.15,
          reload: 0.75,
          spread: 1.2,
          recoil: 0.12,
          knockback: 1.2,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 22,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 4,
          bulletInnerRadius: 0.58,
          bulletAngleOffset: Math.PI / 4
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.5,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          isTrap: true,
          isSetTrap: true,
          setTrapClingDuration: 2.4,
          setTrapMaxRange: 165
        }
      ),

      createBarrelTurret(
        {
          width: 23,
          length: 30,
          frontWidth: 23,
          angleOffset: -177.5,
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
          lifetime: 22,
          fireDelay: 0.5
        }
      ),

      createBarrelTurret(
        {
          width: 23,
          length: 13,
          frontWidth: 31,
          angleOffset: -177.5,
          xOffset: 30,
          yOffset: 13,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },

        {
          damage: 1.25,
          penetration: 3.8,
          bulletSpeed: 1.4,
          bulletSize: 1.15,
          reload: 0.75,
          spread: 1.2,
          recoil: 0.12,
          knockback: 1.2,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 22,
          fireDelay: 0.5,
          bulletShape: 'trap',
          bulletSides: 4,
          bulletInnerRadius: 0.58,
          bulletAngleOffset: Math.PI / 4
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.5,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          isTrap: true,
          isSetTrap: true,
          setTrapClingDuration: 2.4,
          setTrapMaxRange: 165
        }
      )
    ]
  },

  conqueror: {
    name: 'Conqueror',
    desc: 'Combines Builder and Destroyer with a front Set Trap launcher matching Builder fire rate and a rear Destroyer cannon firing roughly 25% slower while keeping Destroyer field of view.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['destroyer', 'builder', 'trapguard'],
    shopCost: 11000,
    cameraZoom: 0.80,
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
      ),

      createBarrelTurret(
        {
          width: 38,
          length: 46,
          frontWidth: 38,
          angleOffset: 180,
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
          reload: 1.95,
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
          refillSpeed: 0.85
        }
      )
    ]
  },

  bushwhacker: {
    name: 'Bushwhacker',
    desc: 'Combines Sniper\'s long front cannon and wide vision with Trap Guard\'s rear Trap launcher, firing Sniper rounds forward while deploying defensive Traps backward (upgrades from Trap Guard or from Sniper at Level 45).',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['sniper', 'trapguard'],
    shopCost: 11000,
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
          penetration: 1.7,
          bulletSpeed: 1.88,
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

  autogunner: {
    name: 'Auto Gunner',
    desc: 'Gunner armed with an uncontrolled, free-rotating top Auto Turret featuring extended FOV and high-penetration rounds.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['gunner'],
    shopCost: 11000,
    cameraZoom: 0.78,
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
          penetration: 0.45,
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
          penetration: 0.45,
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
          penetration: 0.45,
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
          penetration: 0.45,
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
          damage: 0.30,
          penetration: 1.0,
          bulletSpeed: 1.2,
          bulletSize: 1.0,
          reload: 0.75,
          spread: 0.5,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 860
        }
      )
    ]
  },

  auto4: {
    name: 'Auto 4',
    desc: 'Four equidistant twin-barreled Auto Turrets that spin slowly while targeting enemies and shapes ahead of each mount; press R for Override or E for cursor focus.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['auto3'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.12,
    alwaysAutoSpin: true,
    autoSpinSpeed: 0.45,
    firingMode: 'alternating',
    turrets: [0, 90, 180, -90].flatMap((angleOffset, idx) => [
      createBarrelTurret(
        {
          width: 10,
          length: 26,
          frontWidth: 10,
          angleOffset,
          xOffset: 13.5,
          yOffset: 0,
          barrelYOffset: -5.2,
          isAutoTurret: true,
          hideMount: true,
          autoGroup: `auto4_${idx}`,
          mountRadius: 17
        },

        {
          damage: 0.36,
          penetration: 0.52,
          bulletSpeed: 1.2,
          bulletSize: 0.90,
          reload: 1.0,
          spread: 0.6,
          recoil: 0.08,
          knockback: 0.7,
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
          autoFov: 170
        }
      ),

      createBarrelTurret(
        {
          width: 10,
          length: 26,
          frontWidth: 10,
          angleOffset,
          xOffset: 13.5,
          yOffset: 0,
          barrelYOffset: 5.2,
          isAutoTurret: true,
          hideMount: false,
          autoGroup: `auto4_${idx}`,
          mountRadius: 17
        },

        {
          damage: 0.36,
          penetration: 0.52,
          bulletSpeed: 1.2,
          bulletSize: 0.90,
          reload: 1.0,
          spread: 0.6,
          recoil: 0.08,
          knockback: 0.7,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 170
        }
      )
    ])
  },

  machinegunner: {
    name: 'Machine Gunner',
    desc: 'Replaces all Gunner barrels with five staggered Machine Gun cannons firing Gunner-sized bullets in front-near-far sequence with Machine Gun fire rate and wide spread.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['gunner', 'diesel'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      // Draw order: far pair underneath -> near pair -> center cannon on top
      createBarrelTurret(
        {
          width: 14,
          length: 28,
          frontWidth: 30,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -13,
          bulletRadius: 9
        },

        {
          damage: 0.34,
          penetration: 0.48,
          bulletSpeed: 1.1,
          bulletSize: 0.54,
          reload: 0.50,
          spread: 5.2,
          recoil: 0.14,
          knockback: 0.55,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.6,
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

      createBarrelTurret(
        {
          width: 14,
          length: 28,
          frontWidth: 30,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 13,
          bulletRadius: 9
        },

        {
          damage: 0.34,
          penetration: 0.48,
          bulletSpeed: 1.1,
          bulletSize: 0.54,
          reload: 0.50,
          spread: 5.2,
          recoil: 0.14,
          knockback: 0.55,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.8,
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

      createBarrelTurret(
        {
          width: 12,
          length: 35,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -6.5,
          bulletRadius: 9
        },

        {
          damage: 0.34,
          penetration: 0.48,
          bulletSpeed: 1.1,
          bulletSize: 0.54,
          reload: 0.50,
          spread: 5.2,
          recoil: 0.14,
          knockback: 0.55,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.2,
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

      createBarrelTurret(
        {
          width: 12,
          length: 35,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 6.5,
          bulletRadius: 9
        },

        {
          damage: 0.34,
          penetration: 0.48,
          bulletSpeed: 1.1,
          bulletSize: 0.54,
          reload: 0.50,
          spread: 5.2,
          recoil: 0.14,
          knockback: 0.55,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.4,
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

      createBarrelTurret(
        {
          width: 12,
          length: 42,
          frontWidth: 32,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          bulletRadius: 9
        },

        {
          damage: 0.34,
          penetration: 0.48,
          bulletSpeed: 1.1,
          bulletSize: 0.54,
          reload: 0.50,
          spread: 5.2,
          recoil: 0.14,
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
          heatPerShot: 1.1,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  cyclone: {
    name: 'Cyclone',
    desc: 'Twelve thin Gunner-sized cannons arranged every 30 degrees firing in four alternating 120-degree triplets (front, back, left, right) at Basic fire rate and accuracy with nullified recoil.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hexatank', 'gunner'],
    shopCost: 11000,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      { angles: [0, 120, -120], fireDelay: 0 },
      { angles: [180, -60, 60], fireDelay: 0.25 },
      { angles: [-90, 30, 150], fireDelay: 0.5 },
      { angles: [90, -150, -30], fireDelay: 0.75 }
    ].flatMap(group =>
      group.angles.map(angleOffset =>
        createBarrelTurret(
          {
            width: 12,
            length: 37,
            frontWidth: 12,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },

          {
            damage: 0.48,
            penetration: 0.65,
            bulletSpeed: 1.05,
            bulletSize: 0.90,
            reload: 1.0,
            spread: 1.0,
            recoil: 0,
            knockback: 0.6,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay: group.fireDelay,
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

  overgunner: {
    name: 'Overgunner',
    desc: 'Mounts front Half Gunner cannons on a rectangular base while two rear spawners deploy 6 controllable drones that orbit, ram targets, follow Autofire (E), or hold position with Override (R).',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['overseer', 'gunner'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 6,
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
          damage: 0.55,
          penetration: 0.80,
          bulletSpeed: 1.25,
          bulletSize: 0.90,
          reload: 1.1,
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
          heatPerShot: 2.2,
          coolRate: 16,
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
          damage: 0.55,
          penetration: 0.80,
          bulletSpeed: 1.25,
          bulletSize: 0.90,
          reload: 1.1,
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
          heatPerShot: 2.2,
          coolRate: 16,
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

      // Two rear drone spawners spaced 120 degrees apart
      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 37,
          angleOffset: 120,
          xOffset: 0,
          yOffset: 0,
          isAutoDrone: false
        },

        {
          damage: 0.65,
          penetration: 1.85,
          bulletSpeed: 0.85,
          bulletSize: 1.15,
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
          maxDrones: 6,
          isAutoDrone: false
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 37,
          angleOffset: -120,
          xOffset: 0,
          yOffset: 0,
          isAutoDrone: false
        },

        {
          damage: 0.65,
          penetration: 1.85,
          bulletSpeed: 0.85,
          bulletSize: 1.15,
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
          maxDrones: 6,
          isAutoDrone: false
        }
      )
    ]
  },

  nailgun: {
    name: 'Nailgun',
    desc: 'Four extremely thin rotating cannons on a trapezoidal base; hold fire to spin up the barrels before firing ultra-fast tiny nails with widened vision while turning slower.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['gunner', 'minigun', 'gatlinggun'],
    shopCost: 11000,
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
    turrets: [
      createBarrelTurret(
        {
          width: 6,
          length: 52,
          frontWidth: 6,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          bulletRadius: 3.18,
          layer: -1,
          rotaryIndex: 0
        },

        {
          damage: 0.34,
          penetration: 0.38,
          bulletSpeed: 1.48,
          bulletSize: 0.85,
          reload: 0.56,
          spread: 0.9,
          recoil: 0.08,
          knockback: 0.42,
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
          coolRate: 18,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 6,
          length: 52,
          frontWidth: 6,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          bulletRadius: 3.18,
          layer: -1,
          rotaryIndex: 1
        },

        {
          damage: 0.34,
          penetration: 0.38,
          bulletSpeed: 1.48,
          bulletSize: 0.85,
          reload: 0.56,
          spread: 0.9,
          recoil: 0.08,
          knockback: 0.42,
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
          heatPerShot: 1.6,
          coolRate: 18,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 6,
          length: 52,
          frontWidth: 6,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          bulletRadius: 3.18,
          layer: -1,
          rotaryIndex: 2
        },

        {
          damage: 0.34,
          penetration: 0.38,
          bulletSpeed: 1.48,
          bulletSize: 0.85,
          reload: 0.56,
          spread: 0.9,
          recoil: 0.08,
          knockback: 0.42,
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
          coolRate: 18,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 6,
          length: 52,
          frontWidth: 6,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          bulletRadius: 3.18,
          layer: -1,
          rotaryIndex: 3
        },

        {
          damage: 0.34,
          penetration: 0.38,
          bulletSpeed: 1.48,
          bulletSize: 0.85,
          reload: 0.56,
          spread: 0.9,
          recoil: 0.08,
          knockback: 0.42,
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
          heatPerShot: 1.6,
          coolRate: 18,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 42,
          length: 23,
          frontWidth: 20,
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
          width: 28,
          length: 6,
          frontWidth: 28,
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

  gatlingminigun: {
    name: 'Minigun',
    desc: 'Gatling Gun evolution with six slightly longer rotating cannons on the same trapezoidal base; hold fire to wind up the bundle before pouring out a tighter, rapid stream while turning slower.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['gatlinggun'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    rotaryBarrel: {
      barrelCount: 6,
      spinUpTime: 0.90,
      spinDownTime: 1.25,
      fireThreshold: 0.88,
      maxSpinSpeed: 16.5,
      spinningTurnSpeed: 2.15,
      spreadRadius: 8.5
    },
    turrets: [
      ...[0, 1, 2, 3, 4, 5].map((idx) =>
        createBarrelTurret(
          {
            width: 9,
            length: 58,
            frontWidth: 9,
            angleOffset: 0,
            xOffset: 0,
            yOffset: 0,
            layer: -1,
            rotaryIndex: idx
          },
          {
            damage: 0.36,
            penetration: 0.58,
            bulletSpeed: 1.28,
            bulletSize: 1.0,
            reload: 0.72,
            spread: 1.8,
            recoil: 0.06,
            knockback: 0.50,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.0,
            fireDelay: idx / 6,
            bulletShape: 'circle',
            bulletSides: 0,
            bulletInnerRadius: 0.45,
            bulletAngleOffset: 0,
            bulletSpinSpeed: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.15,
            coolRate: 20,
            overheatLockoutTime: 2.0
          }
        )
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

  gatlingdestroyer: {
    name: 'Gatling Destroyer',
    desc: 'Gatling Gun and Destroyer evolution bundling four wide, heavy rotating cannons inside the same trapezoidal base; winds up slowly before cycling punchy shells with stronger recoil and slower turret rotation.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['gatlinggun', 'destroyer'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    rotaryBarrel: {
      barrelCount: 4,
      spinUpTime: 1.15,
      spinDownTime: 1.45,
      fireThreshold: 0.90,
      maxSpinSpeed: 10.5,
      spinningTurnSpeed: 1.9,
      spreadRadius: 6.0
    },
    turrets: [
      ...[0, 1, 2, 3].map((idx) =>
        createBarrelTurret(
          {
            width: 20,
            length: 55,
            frontWidth: 20,
            angleOffset: 0,
            xOffset: 0,
            yOffset: 0,
            layer: -1,
            rotaryIndex: idx,
            barrelRecoilAmount: 6,
            barrelRecoilDecay: 16
          },
          {
            damage: 1.15,
            penetration: 1.15,
            bulletSpeed: 0.95,
            bulletSize: 1.1,
            reload: 1.55,
            spread: 1.2,
            recoil: 0.85,
            knockback: 1.2,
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
            heatPerShot: 5.0,
            coolRate: 16,
            overheatLockoutTime: 2.4
          }
        )
      ),
      createBarrelTurret(
        {
          width: 46,
          length: 23,
          frontWidth: 30,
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
          width: 36,
          length: 6,
          frontWidth: 36,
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

  gatlingmachine: {
    name: 'Gatling Machine',
    desc: 'Gatling Gun evolution mounting four flared Machine Gun barrels on the same trapezoidal base; winds up to unleash a fast, wide-angle scatter stream while turning slower.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['gatlinggun'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    rotaryBarrel: {
      barrelCount: 4,
      spinUpTime: 0.78,
      spinDownTime: 1.10,
      fireThreshold: 0.86,
      maxSpinSpeed: 16.0,
      spinningTurnSpeed: 2.45,
      spreadRadius: 4.4
    },
    turrets: [
      ...[0, 1, 2, 3].map((idx) =>
        createBarrelTurret(
          {
            width: 10,
            length: 55,
            frontWidth: 18,
            angleOffset: 0,
            xOffset: 0,
            yOffset: 0,
            layer: -1,
            rotaryIndex: idx,
            barrelRecoilAmount: 4,
            barrelRecoilDecay: 20
          },
          {
            damage: 0.44,
            penetration: 0.65,
            bulletSpeed: 1.16,
            bulletSize: 1.05,
            reload: 0.54,
            spread: 4.8,
            recoil: 0.14,
            knockback: 0.65,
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
            heatPerShot: 1.4,
            coolRate: 19,
            overheatLockoutTime: 2.1
          }
        )
      ),
      createBarrelTurret(
        {
          width: 38,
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
          width: 30,
          length: 6,
          frontWidth: 30,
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

  gatlingtrapper: {
    name: 'Gatling Trapper',
    desc: 'Gatling Gun and Trapper evolution pairing four rotating launchers with flared trap nozzles on the same trapezoidal base; winds up before streaming compact traps forward while turning slower.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['gatlinggun', 'trapper'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    rotaryBarrel: {
      barrelCount: 4,
      spinUpTime: 0.82,
      spinDownTime: 1.15,
      fireThreshold: 0.86,
      maxSpinSpeed: 13.5,
      spinningTurnSpeed: 2.4,
      spreadRadius: 7.2
    },
    turrets: [
      ...[0, 1, 2, 3].map((idx) =>
        createBarrelTurret(
          {
            width: 12,
            length: 45,
            frontWidth: 12,
            angleOffset: 0,
            xOffset: 0,
            yOffset: 0,
            layer: -1,
            rotaryIndex: idx,
            shootsBullet: false,
            playsRecoil: true,
            barrelRecoilAmount: 4,
            barrelRecoilDecay: 20
          }
        )
      ),
      ...[0, 1, 2, 3].map((idx) =>
        createBarrelTurret(
          {
            width: 12,
            length: 11,
            frontWidth: 22,
            angleOffset: 0,
            xOffset: 45,
            yOffset: 0,
            layer: -1,
            rotaryIndex: idx,
            shootsBullet: true,
            playsRecoil: true,
            barrelRecoilAmount: 4,
            barrelRecoilDecay: 20
          },
          {
            damage: 0.58,
            penetration: 2.2,
            bulletSpeed: 2.25,
            bulletSize: 2.15,
            reload: 0.72,
            spread: 2.6,
            recoil: 0.08,
            knockback: 0.75,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 14,
            fireDelay: idx * 0.25,
            bulletShape: 'trap',
            bulletSides: 3,
            bulletInnerRadius: 0.40,
            bulletAngleOffset: 0
          },
          {
            type: 'THERMAL',
            heatPerShot: 1.8,
            coolRate: 18,
            overheatLockoutTime: 2.0,
            isTrap: true
          }
        )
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

  megatrapper: {
    name: 'Mega Trapper',
    desc: 'Enlarged heavy launcher firing massive, highly durable Mega Traps with stronger recoil at a slower rate and shorter lifespan.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['trapper'],
    shopCost: 11000,
    cameraZoom: 0.74,
    sides: 0,
    radiusMultiplier: 1.0,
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
          reload: 1.35,
          spread: 1,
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
          damage: 2.4,
          penetration: 6.5,
          bulletSpeed: 2.5,
          bulletSize: 1.55,
          reload: 1.35,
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
          refillSpeed: 0.85,
          isTrap: true
        }
      )
    ]
  },

  autotrapper: {
    name: 'Auto Trapper',
    desc: 'Standard front trap launcher crowned with an uncontrolled, free-rotating top Auto Turret.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['trapper'],
    shopCost: 11000,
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
          damage: 0.70,
          penetration: 1.0,
          bulletSpeed: 1.25,
          bulletSize: 1.0,
          reload: 0.85,
          spread: 0.5,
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
          heatPerShot: 2.5,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 780
        }
      )
    ]
  },

  hexatrapper: {
    name: 'Hexa Trapper',
    desc: 'Six trap launchers arranged every 60 degrees firing alternating 120-degree triplets (front then back) with Trapper fire rate and accuracy, crowned by a top Auto Turret that pauses auto-fire under Override (R).',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hexatank', 'tritrapper'],
    shopCost: 11000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angles: [0, 120, -120], fireDelay: 0 },
        { angles: [180, -60, 60], fireDelay: 0.5 }
      ].flatMap(group =>
        group.angles.flatMap(angleOffset => [
          createBarrelTurret(
            {
              width: 20,
              length: 30,
              frontWidth: 20,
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
              angleOffset,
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
              recoil: 0,
              knockback: 1.2,
              launchSpeed: 1,
              bulletsPerShot: 1,
              lifetime: 22,
              fireDelay: group.fireDelay,
              bulletShape: 'trap',
              bulletSides: 3,
              bulletInnerRadius: 0.40,
              bulletAngleOffset: 0
            },

            {
              type: 'THERMAL',
              heatPerShot: 1.15,
              coolRate: 16,
              overheatLockoutTime: 2.0,
              isTrap: true
            }
          )
        ])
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
          damage: 0.65,
          penetration: 0.90,
          bulletSpeed: 1.15,
          bulletSize: 1.0,
          reload: 1.35,
          spread: 1.0,
          recoil: 0.05,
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
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 780
        }
      )
    ]
  },

  fortress: {
    name: 'Fortress',
    desc: 'Alternates three Trapper launchers and three inverted Cruiser swarm spawners every 60 degrees, deploying defensive trap walls alongside rapid Swarm Drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['tritrapper', 'cruiser'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    unlimitedDrones: true,
    manualDroneSpawn: true,
    firingMode: 'alternating',
    maxDrones: 72,
    statLabelOverrides: {
      shellSpeed: 'Weapon Speed',
      shellPenetration: 'Weapon Penetration',
      shellDamage: 'Weapon Damage',
      reloadSpeed: 'Weapon Reload'
    },
    droneOptions: {
      passiveForwardDrift: true
    },
    turrets: [
      ...[0, 120, -120].flatMap(angleOffset => [
        createBarrelTurret(
          {
            width: 20,
            length: 30,
            frontWidth: 20,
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
            reload: 0.65,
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
            angleOffset,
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
            reload: 0.65,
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
            heatPerShot: 2.15,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            isTrap: true
          }
        )
      ]),
      ...[60, 180, -60].map((angleOffset, idx) =>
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
            reload: 0.49,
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
            maxDrones: 72,
            isAutoDrone: false,
            manualDroneSpawn: true,
            droneLifetimePenScale: 0.16
          }
        )
      )
    ]
  },

  septatrapper: {
    name: 'Septa-Trapper',
    desc: 'Seven evenly spaced trap launchers firing sequentially around the ring by skipping every adjacent launcher, with reduced trap speed, slower individual reload, and halved trap lifespan.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['tritrapper'],
    shopCost: 11000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: Array.from({ length: 7 }, (_, i) => {
      const angleOffset = (i * 360) / 7;
      const fireDelay = ((4 * i) % 7) / 7;
      return [
        createBarrelTurret(
          {
            width: 18,
            length: 30,
            frontWidth: 18,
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
            reload: 0.95,
            spread: 1,
            recoil: 0,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 5,
            fireDelay: 0
          }
        ),

        createBarrelTurret(
          {
            width: 18,
            length: 13,
            frontWidth: 34,
            angleOffset,
            xOffset: 30,
            yOffset: 0,
            shootsBullet: true,
            playsRecoil: true
          },

          {
            damage: 0.90,
            penetration: 4.2,
            bulletSpeed: 1.75,
            bulletSize: 1.35,
            reload: 0.95,
            spread: 1.2,
            recoil: 0,
            knockback: 1.1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 5,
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
      ];
    }).flat()
  },

  architect: {
    name: 'Architect',
    desc: 'Builder, Tri-Trapper, and Auto 3 evolution mounting three smaller rotating Block Launchers on semi-circular bases with involuntary Auto Spin; automatically targets and deploys 18-second Blocks at nearby enemies and shapes, and lets you steer them manually with Override (R) or cursor fire.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['builder', 'tritrapper', 'auto3'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    alwaysAutoSpin: true,
    autoSpinSpeed: 0.55,
    turrets: [0, 120, -120].flatMap((angleOffset, idx) => [
      createBarrelTurret(
        {
          width: 21,
          length: 22,
          frontWidth: 21,
          angleOffset,
          xOffset: 25,
          yOffset: 0,
          barrelXOffset: 0,
          shootsBullet: false,
          playsRecoil: true,
          isAutoTurret: true,
          hideMount: true,
          mountRadius: 13.5,
          autoGroup: `architect_${idx}`,
          barrelRecoilAmount: 6,
          barrelRecoilDecay: 16
        },

        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1.0,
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
          width: 21,
          length: 6,
          frontWidth: 27,
          angleOffset,
          xOffset: 25,
          yOffset: 0,
          barrelXOffset: 22,
          shootsBullet: true,
          playsRecoil: true,
          isAutoTurret: true,
          mountRadius: 13.5,
          autoGroup: `architect_${idx}`,
          barrelRecoilAmount: 6,
          barrelRecoilDecay: 16
        },

        {
          damage: 1.35,
          penetration: 5.2,
          bulletSpeed: 0.9,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 0.35,
          recoil: 0.25,
          knockback: 1.15,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 18,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 4,
          bulletInnerRadius: 0.58,
          bulletAngleOffset: Math.PI / 4
        },

        {
          type: 'THERMAL',
          heatPerShot: 3.3,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          isTrap: true,
          isSetTrap: true,
          setTrapClingDuration: 2.4,
          setTrapMaxRange: 760,
          setTrapCursorAnchor: true,
          setTrapTurnRate: 8.5,
          autoFov: 184,
          autoTurnSpeed: 12.0
        }
      )
    ])
  },

  constructor: {
    name: 'Constructor',
    desc: 'Destroyer and Builder evolution mounting a massive front Launcher that fires oversized, Destroyer-grade four-pointed Set Traps (Blocks) that anchor to your cursor position.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['builder', 'destroyer'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 38,
          length: 37,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 16
        },

        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 1.45,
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
          width: 38,
          length: 9,
          frontWidth: 48,
          angleOffset: 0,
          xOffset: 37,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 16
        },

        {
          damage: 3.5,
          penetration: 10.5,
          bulletSpeed: 0.9,
          bulletSize: 1.45,
          reload: 1.45,
          spread: 0.25,
          recoil: 1.6,
          knockback: 1.75,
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
          maxRack: 3,
          refillSpeed: 0.9,
          isTrap: true,
          isSetTrap: true,
          setTrapClingDuration: 2.4,
          setTrapMaxRange: 760
        }
      )
    ]
  },

  autobuilder: {
    name: 'Auto Builder',
    desc: 'Builder crowned with an uncontrolled, free-rotating top Auto Turret while keeping full Builder Block Launcher stats.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['builder'],
    shopCost: 11000,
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
          damage: 0.70,
          penetration: 1.0,
          bulletSpeed: 1.25,
          bulletSize: 1.0,
          reload: 0.85,
          spread: 0.5,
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
          heatPerShot: 2.5,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 780
        }
      )
    ]
  },

  engineer: {
    name: 'Engineer',
    desc: 'Builder evolution with a bisected Factory-style flared Launcher that deploys up to 6 armed Pillbox Set Traps crowned with autonomous Auto Turrets.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['builder', 'mech'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      // Recessed middle neck visible inside the launcher groove
      createBarrelTurret(
        {
          width: 28,
          length: 43,
          frontWidth: 28,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 18
        },

        {
          reload: 1.30
        }
      ),

      // Wide base collar emerging from chassis circle
      createBarrelTurret(
        {
          width: 34,
          length: 29,
          frontWidth: 34,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 18
        },

        {
          reload: 1.30
        }
      ),

      // Outer wide collar ring ahead of the bisecting groove
      createBarrelTurret(
        {
          width: 34,
          length: 6.5,
          frontWidth: 34,
          angleOffset: 0,
          xOffset: 34,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 18
        },

        {
          reload: 1.30
        }
      ),

      // Flared Builder-style muzzle lip firing armed Pillboxes
      createBarrelTurret(
        {
          width: 34,
          length: 8.5,
          frontWidth: 43,
          angleOffset: 0,
          xOffset: 40.5,
          yOffset: 0,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 18,
          bulletRadius: 13.2
        },

        {
          damage: 1.95,
          penetration: 8.0,
          bulletSpeed: 0.80,
          bulletSize: 1.25,
          reload: 1.30,
          spread: 0.30,
          recoil: 0.65,
          knockback: 1.35,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 26,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 4,
          bulletInnerRadius: 0.58,
          bulletAngleOffset: Math.PI / 4
        },

        {
          type: 'READY_RACK',
          maxRack: 4,
          refillSpeed: 0.90,
          isTrap: true,
          isSetTrap: true,
          setTrapClingDuration: 2.4,
          setTrapMaxRange: 760,
          maxActiveSetTraps: 6,
          setTrapGroup: 'engineer_pillbox',
          trapAutoTurret: {
            isAutoTurret: true,
            uncontrolled: true,
            hideMount: false,
            layer: 1,
            mountRadiusScale: 0.38,
            widthScale: 0.44,
            frontWidthScale: 0.44,
            lengthScale: 0.92,
            angleOffset: 0,
            recoilDistance: 3,
            maxRecoilRatio: 0.22,
            shotKick: 0,
            turnSpeed: 9.5,
            autoRange: 460,
            autoFov: 360,
            strokeWidth: 2.3,
            damage: 0.34,
            penetration: 0.40,
            bulletSpeed: 0.90,
            bulletRadius: 4.8,
            fireRateTicks: 75,
            lifetime: 1.3
          }
        }
      )
    ]
  },

  boomer: {
    name: 'Boomer',
    desc: 'Builder evolution with a tapered, Single-style flared Launcher firing concave pentagonal Boomerang traps that fly out, hover near your cursor distance, rebound, and gravitate back to you; hold right-click to lock Launcher direction.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['builder'],
    shopCost: 11000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    rightClickAimLock: true,
    turrets: [
      // Tapered Single-style trapezoid base emerging from chassis circle
      createBarrelTurret(
        {
          width: 44,
          length: 32,
          frontWidth: 27,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 18
        },

        {
          reload: 0.56
        }
      ),

      // Straight rectangular extension
      createBarrelTurret(
        {
          width: 27,
          length: 8,
          frontWidth: 27,
          angleOffset: 0,
          xOffset: 32,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 18
        },

        {
          reload: 0.56
        }
      ),

      // Flared Trapper-style muzzle firing returning pentagonal Boomerangs
      createBarrelTurret(
        {
          width: 27,
          length: 8.5,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 40,
          yOffset: 0,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 18,
          bulletRadius: 11.2
        },

        {
          damage: 1.7,
          penetration: 6.4,
          bulletSpeed: 1.25,
          bulletSize: 1.0,
          reload: 0.56,
          spread: 0.25,
          recoil: 0.55,
          knockback: 1.25,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 5.2,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 5,
          bulletInnerRadius: 0.74,
          bulletAngleOffset: 0
        },

        {
          type: 'READY_RACK',
          maxRack: 5,
          refillSpeed: 2.1,
          minRefillSec: 0.46,
          isTrap: true,
          isBoomerang: true,
          boomerangMaxRange: 840,
          boomerangSpeedLifeDecay: 0.28,
          boomerangMinHoverSec: 0.16,
          boomerangMaxHoverSec: 0.5
        }
      )
    ]
  },

  assembler: {
    name: 'Assembler',
    desc: 'Builder evolution with a square-badged Launcher firing Set Traps (Assemblents) that merge together on contact up to Level 10, resetting their lifespan while growing in size, health, and body damage.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['builder'],
    shopCost: 11000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      // Rectangular Launcher neck extending out past chassis circle
      createBarrelTurret(
        {
          width: 32,
          length: 40,
          frontWidth: 32,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 18
        },

        {
          reload: 0.92
        }
      ),

      // Flared Builder-style muzzle firing merging Assemblent blocks
      createBarrelTurret(
        {
          width: 32,
          length: 8.5,
          frontWidth: 41,
          angleOffset: 0,
          xOffset: 40,
          yOffset: 0,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 18,
          bulletRadius: 11.4
        },

        {
          damage: 1.45,
          penetration: 5.0,
          bulletSpeed: 0.85,
          bulletSize: 1.25,
          reload: 0.92,
          spread: 0.30,
          recoil: 0.65,
          knockback: 1.35,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 26,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 4,
          bulletInnerRadius: 0.58,
          bulletAngleOffset: Math.PI / 4
        },

        {
          type: 'READY_RACK',
          maxRack: 5,
          refillSpeed: 1.15,
          isTrap: true,
          isSetTrap: true,
          setTrapClingDuration: 2.2,
          setTrapMaxRange: 760,
          canMergeTraps: true,
          maxTrapMergeLevel: 10,
          trapMergeRadiusGrowth: 0.72,
          trapMergeDamageGrowth: 0.28,
          bulletCenterProp: {
            shape: 'polygon',
            sides: 4,
            fillColor: '#737373',
            strokeColor: '#505050',
            baseRadius: 5.4,
            levelGrowth: 0.085,
            strokeWidth: 2.6,
            strokeGrowth: 0.045
          }
        }
      ),

      // Distinctive darker grey straight square prop mounted on the center of the Launcher
      createBarrelTurret(
        {
          width: 9.6,
          length: 9.6,
          frontWidth: 9.6,
          angleOffset: 0,
          xOffset: 32.5,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 18,
          fillColor: '#6d6d6d',
          strokeColor: '#4c4c4c',
          strokeWidth: 3.4,
          lineJoin: 'round',
          vertices: [[-4.8, -4.8], [4.8, -4.8], [4.8, 4.8], [-4.8, 4.8]]
        },

        {
          reload: 0.92
        }
      )
    ]
  },

  hybrid: {
    name: 'Hybrid',
    desc: 'Destroyer heavy cannon paired with a rear spawner that maintains 2 autonomous, uncontrollable drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['destroyer'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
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
          damage: 0.45,
          penetration: 1.5,
          bulletSpeed: 0.95,
          bulletSize: 1.0,
          reload: 3.6,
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

  annihilator: {
    name: 'Annihilator',
    desc: 'Enlarged full-width cannon firing colossal, high-penetration shells with extreme recoil at Destroyer reload.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['destroyer'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 48,
          length: 46,
          frontWidth: 48,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          barrelRecoilAmount: 14,
          barrelRecoilDecay: 12
        },

        {
          damage: 3.25,
          penetration: 2.4,
          bulletSpeed: 0.7,
          bulletSize: 1.1,
          reload: 1.5,
          spread: 0.2,
          recoil: 6.2,
          knockback: 2.4,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 4.2,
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

  skimmer: {
    name: 'Skimmer',
    desc: 'Deployer launcher firing slower spinning missiles with dual side cannons that create a bullet vortex; hold right-click to reverse spin.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['launcher'],
    shopCost: 11000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 30,
          length: 45,
          frontWidth: 36,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 1.0,
          penetration: 4.0,
          bulletSpeed: 0.55,
          bulletSize: 1.4,
          reload: 1.5,
          spread: 0.15,
          recoil: 0.65,
          knockback: 1.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 5.0,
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
          missileProfile: {
            spinSpeed: 6.8,
            maxSpeedMultiplier: 1.0,
            turrets: [
              {
                width: 10,
                frontWidth: 10,
                protrudeLength: 8,
                angleOffset: 90,
                fireRateTicks: 16,
                damage: 0.60,
                penetration: 0.40,
                bulletSpeed: 1.1,
                bulletRadius: 5.2,
                lifetime: 1.2
              },

              {
                width: 10,
                frontWidth: 10,
                protrudeLength: 8,
                angleOffset: -90,
                fireRateTicks: 16,
                damage: 0.60,
                penetration: 0.40,
                bulletSpeed: 1.1,
                bulletRadius: 5.2,
                lifetime: 1.2
              }
            ]
          }
        }
      ),

      createBarrelTurret(
        {
          width: 42,
          length: 40,
          frontWidth: 42,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true
        },

        {
          reload: 1.5
        }
      )
    ]
  },

  rocketeer: {
    name: 'Rocketeer',
    desc: 'Modified Launcher firing ultra-high-penetration missiles propelled forward by a rear Machine Gun thruster.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['launcher'],
    shopCost: 11000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 38,
          length: 42,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true
        },

        {
          reload: 1.5
        }
      ),

      createBarrelTurret(
        {
          width: 24,
          length: 6,
          frontWidth: 30,
          angleOffset: 0,
          xOffset: 42,
          yOffset: 0
        },

        {
          damage: 1.0,
          penetration: 5.0,
          bulletSpeed: 0.3,
          bulletSize: 1.15,
          reload: 1.5,
          spread: 0.12,
          recoil: 0.65,
          knockback: 1.6,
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
          missileProfile: {
            spinSpeed: 0,
            maxSpeedMultiplier: 1.5,
            turrets: [
              {
                width: 11,
                frontWidth: 19,
                protrudeLength: 9,
                angleOffset: 180,
                initialFireDelay: 0.28,
                fireRateTicks: 4,
                spread: 0.35,
                thrustSpeedStep: 28,
                damage: 0.60,
                penetration: 0.30,
                bulletSpeed: 1.5,
                bulletRadius: 5.0,
                lifetime: 0.85
              }
            ]
          }
        }
      )
    ]
  },

  glider: {
    name: 'Glider',
    desc: 'Launcher firing slower missiles propelled by two rear side thrusters angled 35 degrees apart.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['launcher'],
    shopCost: 11000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 22,
          length: 44,
          frontWidth: 18,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 1.0,
          penetration: 3.0,
          bulletSpeed: 0.3,
          bulletSize: 1.45,
          reload: 1.5,
          spread: 0.12,
          recoil: 0.45,
          knockback: 1.4,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.8,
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
          missileProfile: {
            spinSpeed: 0,
            maxSpeedMultiplier: 1.4,
            turrets: [
              {
                width: 8,
                frontWidth: 8,
                protrudeLength: 7,
                angleOffset: 162.5,
                fireRateTicks: 11,
                thrustSpeedStep: 14,
                damage: 0.60,
                penetration: 0.60,
                bulletSpeed: 0.5,
                bulletRadius: 5.0,
                lifetime: 0.95
              },

              {
                width: 8,
                frontWidth: 8,
                protrudeLength: 7,
                angleOffset: -162.5,
                fireRateTicks: 11,
                thrustSpeedStep: 14,
                damage: 0.60,
                penetration: 0.60,
                bulletSpeed: 0.5,
                bulletRadius: 5.0,
                lifetime: 0.95
              }
            ]
          }
        }
      ),

      createBarrelTurret(
        {
          width: 44,
          length: 39,
          frontWidth: 30,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true
        },

        {
          reload: 1.5
        }
      )
    ]
  },

  firework: {
    name: 'Firework',
    desc: 'Launcher firing a propelled hexagon missile that detonates into 16 fragments in an all-directional circle on right-click, expiry, or destruction.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['launcher'],
    shopCost: 11000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 44,
          length: 30,
          frontWidth: 28,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true
        },

        {
          reload: 1.5
        }
      ),

      createBarrelTurret(
        {
          width: 28,
          length: 8,
          frontWidth: 32,
          angleOffset: 0,
          xOffset: 30,
          yOffset: 0,
          shootsBullet: false,
          playsRecoil: true
        },

        {
          reload: 1.5
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 10,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 34,
          yOffset: 0,
          layer: -1
        },

        {
          damage: 0.70,
          penetration: 4.0,
          bulletSpeed: 0.25,
          bulletSize: 1.55,
          reload: 1.5,
          spread: 0.10,
          recoil: 0.65,
          knockback: 1.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 4.5,
          fireDelay: 0,
          bulletShape: 'polygon',
          bulletSides: 6,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },

        {
          type: 'READY_RACK',
          maxRack: 2,
          refillSpeed: 1.25,
          missileProfile: {
            spinSpeed: 0,
            maxSpeedMultiplier: 1.3,
            turrets: [
              {
                width: 10,
                frontWidth: 10,
                protrudeLength: 8,
                angleOffset: 180,
                fireRateTicks: 8,
                thrustSpeedStep: 18,
                damage: 0.60,
                penetration: 0.30,
                bulletSpeed: 0.5,
                bulletRadius: 5.0,
                lifetime: 0.45
              }
            ],
            detonation: {
              onRightClick: true,
              onExpire: true,
              onDestroy: true,
              rings: 1,
              perRing: 16,
              ringSpeeds: [0.8],
              damage: 0.60,
              penetration: 0.60,
              bulletRadius: 6.0,
              lifetime: 1.5
            }
          }
        }
      )
    ]
  },

  fieldgun: {
    name: 'Field Gun',
    desc: 'Combines Launcher and Artillery, pairing Launcher\'s propelled missile cannon with two 11.25-degree angled Artillery side cannons that fire alternating rapid support shots.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['launcher', 'artillery'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 12,
          length: 39,
          frontWidth: 12,
          angleOffset: -11.25,
          xOffset: 0,
          yOffset: -12,
          layer: -2,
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
          fireDelay: 0.25,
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
          length: 39,
          frontWidth: 12,
          angleOffset: 11.25,
          xOffset: 0,
          yOffset: 12,
          layer: -2,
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
          fireDelay: 0.75,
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

  twister: {
    name: 'Twister',
    desc: 'Launcher evolution firing Flank-Guard-style dual-cannon Missiles that spin clockwise to unleash spiraling bullet streams; hold right-click to spin counter-clockwise.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['launcher'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 28,
          length: 45.5,
          frontWidth: 28,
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
          reload: 1.85
        }
      ),

      createBarrelTurret(
        {
          width: 50,
          length: 41.5,
          frontWidth: 36,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16,
          bulletRadius: 14.8
        },

        {
          damage: 1.10,
          penetration: 3.8,
          bulletSpeed: 0.58,
          bulletSize: 1.0,
          reload: 1.85,
          spread: 0.12,
          recoil: 1.25,
          knockback: 1.4,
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
          refillSpeed: 1.05,
          missileProfile: {
            spinSpeed: 6.8,
            maxSpeedMultiplier: 1.0,
            turrets: [
              {
                width: 11,
                frontWidth: 11,
                protrudeLength: 8.5,
                angleOffset: 0,
                initialFireDelay: 0.10,
                fireRateTicks: 15,
                spread: 0.06,
                damage: 0.55,
                penetration: 0.42,
                bulletSpeed: 0.95,
                bulletRadius: 5.4,
                lifetime: 1.1
              },

              {
                width: 11,
                frontWidth: 11,
                protrudeLength: 8.5,
                angleOffset: 180,
                initialFireDelay: 0.10,
                fireRateTicks: 15,
                spread: 0.06,
                damage: 0.55,
                penetration: 0.42,
                bulletSpeed: 0.95,
                bulletRadius: 5.4,
                lifetime: 1.1
              }
            ]
          }
        }
      )
    ]
  },

  beehive: {
    name: 'Beehive',
    desc: 'Launcher evolution firing slow Hives with five equidistant spawners that deploy about 11 fast, square Hive Drones to swarm visible enemies and shapes, with reduced Hive penetration and lower recoil.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['launcher'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 45,
          length: 39,
          frontWidth: 37.5,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 8,
          barrelRecoilDecay: 16
        },

        {
          reload: 1.9
        }
      ),

      createBarrelTurret(
        {
          width: 34,
          length: 43,
          frontWidth: 34,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          playsRecoil: true,
          barrelRecoilAmount: 8,
          barrelRecoilDecay: 16,
          bulletRadius: 15.0
        },

        {
          damage: 1.05,
          penetration: 2.35,
          bulletSpeed: 0.34,
          bulletSize: 1.0,
          reload: 1.9,
          spread: 0.12,
          recoil: 0.90,
          knockback: 1.2,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.55,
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
          refillSpeed: 1.0,
          missileProfile: {
            spinSpeed: 2.1,
            maxSpeedMultiplier: 1.0,
            turrets: [0, 1, 2, 3, 4].map(i => ({
              width: 7.5,
              frontWidth: 12.5,
              protrudeLength: 6.8,
              angleOffset: i * 72,
              turretFillColor: '#999999',
              turretStrokeColor: '#727272',
              strokeWidth: 2.4,
              initialFireDelay: 0.12 + i * 0.32,
              fireRateTicks: 96,
              spread: 0.16,
              damage: 0.24,
              penetration: 0.48,
              bulletSpeed: 1.55,
              bulletRadius: 5.4,
              lifetime: 2.1,
              shape: 'polygon',
              sides: 4,
              bulletAngleOffset: Math.PI / 4,
              bulletStrokeWidth: 2.4,
              isHoming: true,
              homingRange: 820,
              homingTurnSpeed: 6.4,
              homingDelay: 0.06
            }))
          }
        }
      )
    ]
  },

  pitcher: {
    name: 'Pitcher',
    desc: 'Launcher evolution firing propelled Missiles driven by twin parallel rear Twin-style thrusters for quicker acceleration and denser trailing rocket fire.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['launcher'],
    shopCost: 11000,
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
          layer: -2,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          reload: 2.0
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
          layer: -1,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16,
          bulletRadius: 14.2
        },
        {
          damage: 1.25,
          penetration: 3.7,
          bulletSpeed: 0.36,
          bulletSize: 1.0,
          reload: 2.0,
          spread: 0.14,
          recoil: 1.55,
          knockback: 1.5,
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
          refillSpeed: 0.98,
          missileProfile: {
            spinSpeed: 0,
            maxSpeedMultiplier: 1.85,
            turrets: [
              {
                width: 7.5,
                frontWidth: 7.5,
                protrudeLength: 8.5,
                angleOffset: 180,
                xOffset: 0,
                yOffset: -4.8,
                turretFillColor: '#999999',
                turretStrokeColor: '#727272',
                strokeWidth: 2.5,
                initialFireDelay: 0.16,
                fireDelay: 0,
                fireRateTicks: 13,
                spread: 0.08,
                thrustSpeedStep: 18,
                damage: 0.48,
                penetration: 0.34,
                bulletSpeed: 0.80,
                bulletRadius: 4.8,
                lifetime: 0.88
              },
              {
                width: 7.5,
                frontWidth: 7.5,
                protrudeLength: 8.5,
                angleOffset: 180,
                xOffset: 0,
                yOffset: 4.8,
                turretFillColor: '#999999',
                turretStrokeColor: '#727272',
                strokeWidth: 2.5,
                initialFireDelay: 0.16,
                fireDelay: 0.10,
                fireRateTicks: 13,
                spread: 0.08,
                thrustSpeedStep: 18,
                damage: 0.48,
                penetration: 0.34,
                bulletSpeed: 0.80,
                bulletRadius: 4.8,
                lifetime: 0.88
              }
            ]
          }
        }
      ),

      createBarrelTurret(
        {
          width: 15,
          length: 34,
          frontWidth: 15,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -9.5,
          layer: 0,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          reload: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 15,
          length: 34,
          frontWidth: 15,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 9.5,
          layer: 0,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          reload: 2.0
        }
      )
    ]
  },

  projector: {
    name: 'Projector',
    desc: 'Launcher evolution firing non-spinning Missiles armed with twin opposing front and rear cannons that stream steady axial fire forward and backward along their path.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['launcher'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 44,
          length: 5,
          frontWidth: 48,
          angleOffset: 0,
          xOffset: 38,
          yOffset: 0,
          layer: -3,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          reload: 1.9
        }
      ),

      createBarrelTurret(
        {
          width: 44,
          length: 38,
          frontWidth: 44,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          reload: 1.9
        }
      ),

      createBarrelTurret(
        {
          width: 32,
          length: 5,
          frontWidth: 36,
          angleOffset: 0,
          xOffset: 43,
          yOffset: 0,
          layer: -1,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16,
          bulletRadius: 14.5
        },
        {
          damage: 1.18,
          penetration: 3.9,
          bulletSpeed: 0.56,
          bulletSize: 1.0,
          reload: 1.9,
          spread: 0.12,
          recoil: 1.3,
          knockback: 1.45,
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
          refillSpeed: 1.02,
          missileProfile: {
            spinSpeed: 0,
            maxSpeedMultiplier: 1.0,
            turrets: [
              {
                width: 11,
                frontWidth: 11,
                protrudeLength: 7.5,
                angleOffset: 0,
                turretFillColor: '#999999',
                turretStrokeColor: '#727272',
                strokeWidth: 2.6,
                initialFireDelay: 0.28,
                fireRateTicks: 54,
                spread: 0.05,
                damage: 0.58,
                penetration: 0.44,
                bulletSpeed: 1.0,
                bulletRadius: 5.4,
                lifetime: 1.15
              },
              {
                width: 11,
                frontWidth: 11,
                protrudeLength: 7.5,
                angleOffset: 180,
                turretFillColor: '#999999',
                turretStrokeColor: '#727272',
                strokeWidth: 2.6,
                initialFireDelay: 0.28,
                fireRateTicks: 54,
                spread: 0.05,
                damage: 0.58,
                penetration: 0.44,
                bulletSpeed: 1.0,
                bulletRadius: 5.4,
                lifetime: 1.15
              }
            ]
          }
        }
      ),

      createBarrelTurret(
        {
          width: 32,
          length: 43,
          frontWidth: 32,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          reload: 1.9
        }
      )
    ]
  },

  heaver: {
    name: 'Heaver',
    desc: 'Launcher evolution pairing a front propelled-missile cannon with a rear Hybrid-style drone bay that maintains 2 autonomous, uncontrollable escort drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['launcher'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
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
          reload: 1.95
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
          damage: 1.25,
          penetration: 3.6,
          bulletSpeed: 0.38,
          bulletSize: 0.96,
          reload: 1.95,
          spread: 0.14,
          recoil: 1.5,
          knockback: 1.5,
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
          refillSpeed: 0.98,
          missileProfile: {
            spinSpeed: 0,
            maxSpeedMultiplier: 1.7,
            turrets: [
              {
                width: 11,
                frontWidth: 11,
                protrudeLength: 8,
                angleOffset: 180,
                turretFillColor: '#999999',
                turretStrokeColor: '#727272',
                strokeWidth: 2.6,
                initialFireDelay: 0.18,
                fireRateTicks: 14,
                spread: 0.08,
                thrustSpeedStep: 23,
                damage: 0.58,
                penetration: 0.38,
                bulletSpeed: 0.78,
                bulletRadius: 5.2,
                lifetime: 0.88
              }
            ]
          }
        }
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
          damage: 0.45,
          penetration: 1.5,
          bulletSpeed: 0.95,
          bulletSize: 1.0,
          reload: 3.6,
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

  autolauncher: {
    name: 'Auto-Launcher',
    desc: 'Launcher crowned with an uncontrolled, free-rotating top Auto Turret that clears nearby shapes and flankers while firing propelled front missiles.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['launcher'],
    shopCost: 11000,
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
          reload: 1.95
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
          damage: 1.25,
          penetration: 3.6,
          bulletSpeed: 0.38,
          bulletSize: 0.96,
          reload: 1.95,
          spread: 0.14,
          recoil: 1.5,
          knockback: 1.5,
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
          refillSpeed: 0.98,
          missileProfile: {
            spinSpeed: 0,
            maxSpeedMultiplier: 1.7,
            turrets: [
              {
                width: 11,
                frontWidth: 11,
                protrudeLength: 8,
                angleOffset: 180,
                turretFillColor: '#999999',
                turretStrokeColor: '#727272',
                strokeWidth: 2.6,
                initialFireDelay: 0.18,
                fireRateTicks: 14,
                spread: 0.08,
                thrustSpeedStep: 23,
                damage: 0.58,
                penetration: 0.38,
                bulletSpeed: 0.78,
                bulletRadius: 5.2,
                lifetime: 0.88
              }
            ]
          }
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
          damage: 0.36,
          penetration: 0.88,
          bulletSpeed: 1.18,
          bulletSize: 0.90,
          reload: 0.88,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 780
        }
      )
    ]
  },

  launcherhurler: {
    name: 'Hurler',
    desc: 'Destroyer-scale Launcher with a widened heavy missile sleeve firing oversized, high-penetration propelled warheads with stronger impact and heavier recoil.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['launcher'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 32,
          length: 49,
          frontWidth: 32,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 12,
          barrelRecoilDecay: 14
        },
        {
          reload: 2.55
        }
      ),

      createBarrelTurret(
        {
          width: 44,
          length: 44,
          frontWidth: 44,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 12,
          barrelRecoilDecay: 14,
          bulletRadius: 18.5
        },
        {
          damage: 2.35,
          penetration: 5.2,
          bulletSpeed: 0.34,
          bulletSize: 1.05,
          reload: 2.55,
          spread: 0.14,
          recoil: 3.6,
          knockback: 2.2,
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
          refillSpeed: 0.85,
          missileProfile: {
            spinSpeed: 0,
            maxSpeedMultiplier: 1.65,
            turrets: [
              {
                width: 11,
                frontWidth: 11,
                protrudeLength: 8,
                angleOffset: 180,
                turretFillColor: '#999999',
                turretStrokeColor: '#727272',
                strokeWidth: 2.8,
                initialFireDelay: 0.22,
                fireRateTicks: 16,
                spread: 0.08,
                thrustSpeedStep: 20,
                damage: 0.72,
                penetration: 0.48,
                bulletSpeed: 0.78,
                bulletRadius: 5.5,
                lifetime: 0.90
              }
            ]
          }
        }
      )
    ]
  },

  inception: {
    name: 'Inception',
    desc: 'Launcher evolution firing propelled missiles mounted with an independent 360-degree top Auto Turret that tracks and fires at nearby targets mid-flight.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['launcher'],
    shopCost: 11000,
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
          layer: -2,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          reload: 2.1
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
          layer: -1,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16,
          bulletRadius: 14.5
        },
        {
          damage: 1.15,
          penetration: 3.6,
          bulletSpeed: 0.36,
          bulletSize: 1.0,
          reload: 2.1,
          spread: 0.14,
          recoil: 1.5,
          knockback: 1.45,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 4.5,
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
          refillSpeed: 0.95,
          missileProfile: {
            spinSpeed: 0,
            maxSpeedMultiplier: 1.55,
            turrets: [
              {
                width: 11,
                frontWidth: 11,
                protrudeLength: 8,
                angleOffset: 180,
                turretFillColor: '#999999',
                turretStrokeColor: '#727272',
                strokeWidth: 2.6,
                initialFireDelay: 0.18,
                fireRateTicks: 15,
                spread: 0.08,
                thrustSpeedStep: 20,
                damage: 0.45,
                penetration: 0.32,
                bulletSpeed: 0.75,
                bulletRadius: 4.8,
                lifetime: 0.85
              }
            ]
          },
          trapAutoTurret: {
            isAutoTurret: true,
            uncontrolled: true,
            hideMount: false,
            layer: 1,
            mountRadiusScale: 0.56,
            widthScale: 0.50,
            frontWidthScale: 0.50,
            lengthScale: 1.15,
            angleOffset: 0,
            recoilDistance: 3,
            maxRecoilRatio: 0.22,
            shotKick: 0,
            turnSpeed: 10.5,
            autoRange: 520,
            autoFov: 360,
            strokeWidth: 2.5,
            damage: 0.42,
            penetration: 0.48,
            bulletSpeed: 1.05,
            bulletRadius: 5.0,
            fireRateTicks: 34,
            lifetime: 1.35,
            initialShootDelay: 0.15
          }
        }
      ),

      createBarrelTurret(
        {
          width: 22,
          length: 14,
          frontWidth: 22,
          angleOffset: 0,
          xOffset: 24,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          reload: 2.1
        }
      )
    ]
  },

  shotgun: {
    name: 'Shotgun',
    desc: 'Collared wide barrel firing a 12-pellet spread blast with strong recoil.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['pounder'],
    shopCost: 11000,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [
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
          damage: 0.58,
          penetration: 0.72,
          bulletSpeed: 1.02,
          bulletSize: 0.58,
          reload: 1.32,
          spread: 13.0,
          recoil: 3.0,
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
          maxRack: 2,
          refillSpeed: 1.32,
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

  triplex: {
    name: 'Triplex',
    desc: 'Combines Triple Shot and Helix with three 45-degree cannons: the front barrel fires standard Basic rounds while the two side Desmos barrels alternate firing sine-wave bullets; right-click (Alt-Fire) flips the wave.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['helix', 'tripleshot'],
    shopCost: 11000,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 24,
          length: 44,
          frontWidth: 18,
          angleOffset: -45,
          xOffset: 0,
          yOffset: 0,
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
          fireDelay: 0.5,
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
          length: 44,
          frontWidth: 18,
          angleOffset: 45,
          xOffset: 0,
          yOffset: 0,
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
          fireDelay: 0.5,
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
          length: 44,
          frontWidth: 18,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          bulletRadius: 9
        },

        {
          damage: 0.80,
          penetration: 1.0,
          bulletSpeed: 1.0,
          bulletSize: 0.65,
          reload: 1.0,
          spread: 0.5,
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
          width: 28,
          length: 38,
          frontWidth: 28,
          angleOffset: -45,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false,
          vertices: [
            [14, -14.0],
            [38, -14.0],
            [22.5, -0.4]
          ]
        }
      ),

      createBarrelTurret(
        {
          width: 28,
          length: 38,
          frontWidth: 28,
          angleOffset: 45,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false,
          vertices: [
            [14, 14.0],
            [38, 14.0],
            [22.5, 0.4]
          ]
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 36,
          frontWidth: 20,
          angleOffset: -22.5,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false,
          vertices: [
            [10, -8.61],
            [20.79, -8.61],
            [36, -4.5],
            [36, 4.5],
            [20.79, 8.61],
            [10, 8.61]
          ]
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 36,
          frontWidth: 20,
          angleOffset: 22.5,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false,
          vertices: [
            [10, -8.61],
            [20.79, -8.61],
            [36, -4.5],
            [36, 4.5],
            [20.79, 8.61],
            [10, 8.61]
          ]
        }
      )
    ]
  },

  quadruplex: {
    name: 'Quadruplex',
    desc: 'Four Desmos cannons spaced 90 degrees apart firing simultaneously at Pounder pace with 3-ammo Ready-Rack and zero recoil, launching sinusoidal bullets in all four cardinal directions; right-click (Alt-Fire) flips the wave.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['helix', 'flank'],
    shopCost: 11000,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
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
          damage: 0.65,
          penetration: 0.90,
          bulletSpeed: 1.0,
          bulletSize: 0.65,
          reload: 1.25,
          spread: 0,
          recoil: 0,
          knockback: 0.9,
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
          width: 28,
          length: 45,
          frontWidth: 21,
          angleOffset: -90,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          bulletRadius: 9
        },

        {
          damage: 0.65,
          penetration: 0.90,
          bulletSpeed: 1.0,
          bulletSize: 0.65,
          reload: 1.25,
          spread: 0,
          recoil: 0,
          knockback: 0.9,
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
          width: 28,
          length: 45,
          frontWidth: 21,
          angleOffset: 90,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          bulletRadius: 9
        },

        {
          damage: 0.65,
          penetration: 0.90,
          bulletSpeed: 1.0,
          bulletSize: 0.65,
          reload: 1.25,
          spread: 0,
          recoil: 0,
          knockback: 0.9,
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
          width: 28,
          length: 45,
          frontWidth: 21,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          bulletRadius: 9
        },

        {
          damage: 0.65,
          penetration: 0.90,
          bulletSpeed: 1.0,
          bulletSize: 0.65,
          reload: 1.25,
          spread: 0,
          recoil: 0,
          knockback: 0.9,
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
      ),

      createBarrelTurret(
        {
          width: 26,
          length: 41,
          frontWidth: 26,
          angleOffset: -90,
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
          angleOffset: -90,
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
      ),

      createBarrelTurret(
        {
          width: 26,
          length: 41,
          frontWidth: 26,
          angleOffset: 90,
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
          angleOffset: 90,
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
      ),

      createBarrelTurret(
        {
          width: 26,
          length: 41,
          frontWidth: 26,
          angleOffset: 180,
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
          angleOffset: 180,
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

  booster: {
    name: 'Booster',
    desc: 'High-speed Tri-Angle upgrade with four rear propulsion barrels arranged in paired clusters for maximum recoil thrust.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['triangle'],
    shopCost: 11000,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.15,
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
          heatPerShot: 1.8,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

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
          knockback: 0.5,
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
          knockback: 0.5,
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
          damage: 0.3,
          penetration: 0.25,
          bulletSpeed: 1.1,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1.0,
          recoil: 1.15,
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
          heatPerShot: 0.85,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  fighter: {
    name: 'Fighter',
    desc: 'Agile Tri-Angle evolution with two flanking side cannons for broadside offense and defense.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['triangle'],
    shopCost: 11000,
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
          heatPerShot: 1.8,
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
          yOffset: 0
        },

        {
          damage: 0.6,
          penetration: 1.0,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 1.15,
          spread: 1.0,
          recoil: 0.4,
          knockback: 1.0,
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
          heatPerShot: 1.1,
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
          yOffset: 0
        },

        {
          damage: 0.6,
          penetration: 1.0,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 1.15,
          spread: 1.0,
          recoil: 0.4,
          knockback: 1.0,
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
          heatPerShot: 1.1,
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

  redistributor: {
    name: 'Redistributor',
    desc: 'Sprayer evolution stacking a third thinner cylindrical barrel underneath the existing two, firing progressively smaller bullets in tighter Streamliner-like focus at a faster combined rate.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['sprayer'],
    shopCost: 11000,
    cameraZoom: 0.79,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 62,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          bulletRadius: 9
        },

        {
          damage: 0.16,
          penetration: 0.55,
          bulletSpeed: 1.22,
          bulletSize: 0.45,
          reload: 0.42,
          spread: 1.4,
          recoil: 0.12,
          knockback: 0.45,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.72,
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
          overheatLockoutTime: 2.2
        }
      ),

      createBarrelTurret(
        {
          width: 27,
          length: 55,
          frontWidth: 27,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          bulletRadius: 9
        },

        {
          damage: 0.28,
          penetration: 0.75,
          bulletSpeed: 1.14,
          bulletSize: 0.62,
          reload: 0.49,
          spread: 2.2,
          recoil: 0.20,
          knockback: 0.6,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.28,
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
          overheatLockoutTime: 2.2
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 34,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.52,
          penetration: 0.95,
          bulletSpeed: 1.06,
          bulletSize: 0.85,
          reload: 0.57,
          spread: 3.4,
          recoil: 0.48,
          knockback: 0.9,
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
          coolRate: 16,
          overheatLockoutTime: 2.2
        }
      )
    ]
  },

  phoenix: {
    name: 'Phoenix',
    desc: 'Pairs a slightly toned-down front Sprayer cannon fired with right-click against three rear Triple-Shot thrusters fired by left-click or Autofire (E) for agile strafing and dodging.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['sprayer', 'triangle'],
    shopCost: 11000,
    cameraZoom: 0.79,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.07,
    firingMode: 'alternating',
    secondaryAutoFire: false,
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
          damage: 0.08,
          penetration: 0.55,
          bulletSpeed: 1.1,
          bulletSize: 0.55,
          reload: 0.78,
          spread: 3.2,
          recoil: 0.16,
          knockback: 0.45,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.34,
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
          overheatLockoutTime: 2.2,
          fireTrigger: 'secondary'
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 34,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.56,
          penetration: 0.90,
          bulletSpeed: 1.0,
          bulletSize: 0.85,
          reload: 0.46,
          spread: 6.8,
          recoil: 0.72,
          knockback: 0.9,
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
          heatPerShot: 2.8,
          coolRate: 16,
          overheatLockoutTime: 2.2,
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
          recoil: 0.55,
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
          recoil: 0.55,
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
          recoil: 0.55,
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

  atomizer: {
    name: 'Atomizer',
    desc: 'Sprayer evolution converting its inner barrel into a second flared Machine Gun cannon, firing normal and small bullets faster across a volatile wide-angle spray.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['sprayer'],
    shopCost: 11000,
    cameraZoom: 0.81,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 14,
          length: 57,
          frontWidth: 26,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          bulletRadius: 9
        },

        {
          damage: 0.20,
          penetration: 0.58,
          bulletSpeed: 1.05,
          bulletSize: 0.55,
          reload: 0.35,
          spread: 25.0,
          recoil: 0.16,
          knockback: 0.45,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.38,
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
          overheatLockoutTime: 2.2
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 34,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.52,
          penetration: 0.88,
          bulletSpeed: 0.98,
          bulletSize: 0.85,
          reload: 0.26,
          spread: 16.5,
          recoil: 0.55,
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
          heatPerShot: 1.7,
          coolRate: 16,
          overheatLockoutTime: 2.2
        }
      )
    ]
  },

  focal: {
    name: 'Focal',
    desc: 'Sprayer evolution that lengthens and narrows both barrels, tightening spread into a Sprayer-Streamliner hybrid with higher per-hit bullet damage.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['sprayer'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 22,
          length: 60,
          frontWidth: 22,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          bulletRadius: 9
        },

        {
          damage: 0.24,
          penetration: 0.75,
          bulletSpeed: 1.18,
          bulletSize: 0.55,
          reload: 0.74,
          spread: 1.6,
          recoil: 0.20,
          knockback: 0.55,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.33,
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
          overheatLockoutTime: 2.2
        }
      ),

      createBarrelTurret(
        {
          width: 19,
          length: 52,
          frontWidth: 30,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          bulletRadius: 9
        },

        {
          damage: 0.86,
          penetration: 1.15,
          bulletSpeed: 1.08,
          bulletSize: 0.85,
          reload: 0.43,
          spread: 3.2,
          recoil: 0.85,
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
          type: 'THERMAL',
          heatPerShot: 3.4,
          coolRate: 16,
          overheatLockoutTime: 2.2
        }
      )
    ]
  },

  frother: {
    name: 'Frother',
    desc: 'Sprayer and Machine Trapper evolution mounting a narrower extended inner Trapper launcher inside Machine Trapper\'s wide flared barrel, firing alternating streams of standard and compact forward traps.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['sprayer', 'machinetrapper'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 18,
          length: 43,
          frontWidth: 18,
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
          reload: 0.62,
          spread: 4.2,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 11,
          fireDelay: 0.31
        }
      ),

      createBarrelTurret(
        {
          width: 18,
          length: 12,
          frontWidth: 32,
          angleOffset: 0,
          xOffset: 43,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true
        },

        {
          damage: 0.48,
          penetration: 2.0,
          bulletSpeed: 2.65,
          bulletSize: 0.88,
          reload: 0.62,
          spread: 4.2,
          recoil: 0.16,
          knockback: 0.75,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 11,
          fireDelay: 0.31,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },

        {
          type: 'THERMAL',
          heatPerShot: 1.9,
          coolRate: 16,
          overheatLockoutTime: 2.2,
          isTrap: true
        }
      ),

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
          reload: 0.41,
          spread: 9.0,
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
          damage: 0.92,
          penetration: 3.3,
          bulletSpeed: 2.35,
          bulletSize: 1.22,
          reload: 0.41,
          spread: 9.0,
          recoil: 0.38,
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
          heatPerShot: 3.2,
          coolRate: 16,
          overheatLockoutTime: 2.2,
          isTrap: true
        }
      )
    ]
  },

  foamer: {
    name: 'Foamer',
    desc: 'Sprayer and Diesel evolution combining Diesel\'s longer, wider high-cadence cone with a widened inner Sprayer barrel to pour out rapid rounds at a higher fire rate with wider spread.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['sprayer', 'diesel'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 22,
          length: 63,
          frontWidth: 22,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.16,
          penetration: 0.72,
          bulletSpeed: 1.12,
          bulletSize: 0.68,
          reload: 0.51,
          spread: 6.8,
          recoil: 0.22,
          knockback: 0.55,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.33,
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
          overheatLockoutTime: 2.3
        }
      ),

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
          damage: 0.82,
          penetration: 1.15,
          bulletSpeed: 1.0,
          bulletSize: 1.05,
          reload: 0.28,
          spread: 15.5,
          recoil: 0.95,
          knockback: 1.15,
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
          heatPerShot: 2.3,
          coolRate: 16,
          overheatLockoutTime: 2.3
        }
      )
    ]
  },

  shower: {
    name: 'Shower',
    desc: 'Sprayer evolution retaining Sprayer\'s dual-stage rapid front cannons while adding a Hybrid-style rear spawner that maintains 2 autonomous, uncontrollable drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['sprayer'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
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
          reload: 0.73,
          spread: 3.0,
          recoil: 0.20,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.31,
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
          frontWidth: 34,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.70,
          penetration: 1.0,
          bulletSpeed: 1.0,
          bulletSize: 0.85,
          reload: 0.39,
          spread: 6.8,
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
          damage: 0.45,
          penetration: 1.5,
          bulletSpeed: 0.95,
          bulletSize: 1.0,
          reload: 3.6,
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

  autosprayer: {
    name: 'Auto-Sprayer',
    desc: 'Sprayer crowned with an uncontrolled, free-rotating top Auto Turret for tracking nearby enemies and shapes while maintaining full dual-barrel spray suppression.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['sprayer'],
    shopCost: 11000,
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
          reload: 0.73,
          spread: 3.0,
          recoil: 0.20,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.0,
          fireDelay: 0.31,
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
          frontWidth: 34,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.70,
          penetration: 1.0,
          bulletSpeed: 1.0,
          bulletSize: 0.85,
          reload: 0.39,
          spread: 6.8,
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
          damage: 0.55,
          penetration: 0.95,
          bulletSpeed: 1.2,
          bulletSize: 0.90,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 780
        }
      )
    ]
  },

  jalopy: {
    name: 'Jalopy',
    desc: 'Diesel evolution with a scaled-up, wider flared cannon that trades accuracy for an even faster fire rate and heavier rapid rounds across a broad scatter arc.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['diesel'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 24,
          length: 59,
          frontWidth: 55,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.80,
          penetration: 1.12,
          bulletSpeed: 1.0,
          bulletSize: 1.08,
          reload: 0.16,
          spread: 16.5,
          recoil: 0.95,
          knockback: 1.15,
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
          heatPerShot: 1.55,
          coolRate: 16,
          overheatLockoutTime: 2.3
        }
      )
    ]
  },

  dieseltrapper: {
    name: 'Diesel Trapper',
    desc: 'Diesel and Machine Trapper evolution scaling the flared trap launcher up onto a wider Diesel barrel to spray larger traps faster across a broader scatter cone.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['diesel', 'machinetrapper'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 22,
          length: 40,
          frontWidth: 42,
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
          reload: 0.34,
          spread: 10.5,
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
          width: 42,
          length: 14,
          frontWidth: 64,
          angleOffset: 0,
          xOffset: 40,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true
        },

        {
          damage: 1.0,
          penetration: 3.6,
          bulletSpeed: 2.35,
          bulletSize: 1.32,
          reload: 0.34,
          spread: 10.5,
          recoil: 0.45,
          knockback: 1.1,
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
          heatPerShot: 3.0,
          coolRate: 16,
          overheatLockoutTime: 2.2,
          isTrap: true
        }
      )
    ]
  },

  polluter: {
    name: 'Polluter',
    desc: 'Diesel evolution keeping Diesel\'s wide, rapid high-spread front cannon while mounting a Hybrid-style rear spawner that maintains 2 autonomous, uncontrollable drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['diesel'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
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
          reload: 0.31,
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
          heatPerShot: 2.7,
          coolRate: 16,
          overheatLockoutTime: 2.3
        }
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
          damage: 0.45,
          penetration: 1.5,
          bulletSpeed: 0.95,
          bulletSize: 1.0,
          reload: 3.6,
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

  autodiesel: {
    name: 'Auto-Diesel',
    desc: 'Diesel crowned with an uncontrolled, free-rotating top Auto Turret for tracking nearby enemies and shapes while sustaining wide-spread frontal fire.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['diesel'],
    shopCost: 11000,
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
          reload: 0.31,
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
          heatPerShot: 2.7,
          coolRate: 16,
          overheatLockoutTime: 2.3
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
          damage: 0.55,
          penetration: 0.95,
          bulletSpeed: 1.2,
          bulletSize: 0.90,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 780
        }
      )
    ]
  },

  bomber: {
    name: 'Bomber',
    desc: 'Combines Tri-Angle and Trap Guard by adding a rear Trap launcher between widened ±135-degree thruster cannons, letting you lay defensive traps during high-speed escapes.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['triangle', 'trapguard'],
    shopCost: 11000,
    cameraZoom: 0.82,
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
          angleOffset: 135,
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
          recoil: 1.2,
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
          angleOffset: -135,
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
          recoil: 1.2,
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
          recoil: 0.55,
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

  autotriangle: {
    name: 'Auto Tri-Angle',
    desc: 'Tri-Angle crowned with an uncontrolled, free-rotating top Auto Turret that farms shapes and chips slower rivals while keeping full Tri-Angle thruster stats.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['triangle'],
    shopCost: 11000,
    cameraZoom: 0.82,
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
      ),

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
          damage: 0.45,
          penetration: 0.90,
          bulletSpeed: 1.2,
          bulletSize: 0.85,
          reload: 0.85,
          spread: 0.5,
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
          autoRange: 720
        }
      )
    ]
  },

  surfer: {
    name: 'Surfer',
    desc: 'Tri-Angle evolution mounting two side Swarm Spawners at 90 degrees that continuously deploy autonomous Battleship-sized Swarm Drones to pressure foes while circling.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['triangle'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.12,
    isDroneClass: true,
    unlimitedDrones: true,
    maxDrones: 24,
    firingMode: 'alternating',
    droneOptions: {
      passiveForwardDrift: true,
      guardRange: 920,
      leashRange: 1100
    },
    turrets: [
      createBarrelTurret(
        {
          width: 24,
          length: 36,
          frontWidth: 14,
          angleOffset: 90,
          xOffset: 0,
          yOffset: 0,
          isAutoDrone: true
        },

        {
          damage: 0.16,
          penetration: 0.95,
          bulletSpeed: 1.25,
          bulletSize: 0.65,
          reload: 0.64,
          spread: 0.25,
          recoil: 0,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 4.2,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 24,
          isAutoDrone: true
        }
      ),

      createBarrelTurret(
        {
          width: 24,
          length: 36,
          frontWidth: 14,
          angleOffset: -90,
          xOffset: 0,
          yOffset: 0,
          isAutoDrone: true
        },

        {
          damage: 0.16,
          penetration: 0.95,
          bulletSpeed: 1.25,
          bulletSize: 0.65,
          reload: 0.64,
          spread: 0.25,
          recoil: 0,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 4.2,
          fireDelay: 0.5
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 24,
          isAutoDrone: true
        }
      ),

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
          heatPerShot: 0.9,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  eagle: {
    name: 'Eagle',
    desc: 'Pairs a heavy front Pounder cannon fired with right-click against three high-recoil rear Triple-Shot thrusters fired by left-click or Autofire (E).',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['triangle', 'pounder'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.07,
    firingMode: 'alternating',
    secondaryAutoFire: false,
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
          damage: 1.85,
          penetration: 1.45,
          bulletSpeed: 0.84,
          bulletSize: 1.0,
          reload: 1.35,
          spread: 0.3,
          recoil: 2.9,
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

  cockatiel: {
    name: 'Cockatiel',
    desc: 'Pairs a front Trapper launcher housing a smaller inner cannon fired with right-click against three high-recoil rear thrusters fired by left-click or Autofire (E).',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['pen', 'triangle'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.09,
    firingMode: 'alternating',
    secondaryAutoFire: false,
    turrets: [
      createBarrelTurret(
        {
          width: 18,
          length: 50,
          frontWidth: 18,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.38,
          penetration: 0.85,
          bulletSpeed: 1.15,
          bulletSize: 0.78,
          reload: 0.75,
          spread: 1.0,
          recoil: 0.25,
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
          heatPerShot: 1.4,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          fireTrigger: 'secondary'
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
          shootsBullet: false,
          playsRecoil: true
        },

        {
          damage: 1,
          penetration: 1,
          bulletSpeed: 1,
          bulletSize: 1,
          reload: 0.75,
          spread: 1.5,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 18,
          fireDelay: 0
        },

        {
          fireTrigger: 'secondary'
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
          damage: 1.30,
          penetration: 4.2,
          bulletSpeed: 2.2,
          bulletSize: 1.40,
          reload: 0.75,
          spread: 1.5,
          recoil: 0.45,
          knockback: 1.2,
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
          overheatLockoutTime: 2.1,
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

  integrator: {
    name: 'Integrator',
    desc: 'Tri-Angle evolution mounting a Hybrid-style rear drone spawner between widened ±135-degree thruster cannons, maintaining 2 autonomous, uncontrollable drones while keeping full forward thrust.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['triangle'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.12,
    isDroneClass: true,
    maxDrones: 2,
    firingMode: 'alternating',
    turrets: [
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
          damage: 0.45,
          penetration: 1.5,
          bulletSpeed: 0.95,
          bulletSize: 1.0,
          reload: 3.6,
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
          angleOffset: 135,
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
          recoil: 1.2,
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
          angleOffset: -135,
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
          recoil: 1.2,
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

  quadangle: {
    name: 'Quad-Angle',
    desc: 'Tri-Angle and Auto 3 evolution replacing the nose cannon with two rim-mounted front Auto Turrets at ±45 degrees backed by twin rear propulsion thrusters for agile hands-free forward tracking.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['triangle', 'auto3'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.12,
    turrets: [
      createBarrelTurret(
        {
          width: 15,
          length: 26,
          frontWidth: 15,
          angleOffset: -45,
          xOffset: 25,
          yOffset: 0,
          isAutoTurret: true,
          mountRadius: 11
        },

        {
          damage: 0.65,
          penetration: 0.95,
          bulletSpeed: 1.2,
          bulletSize: 0.95,
          reload: 0.80,
          spread: 0.5,
          recoil: 0.12,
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
          heatPerShot: 1.6,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 150,
          autoRange: 760
        }
      ),

      createBarrelTurret(
        {
          width: 15,
          length: 26,
          frontWidth: 15,
          angleOffset: 45,
          xOffset: 25,
          yOffset: 0,
          isAutoTurret: true,
          mountRadius: 11
        },

        {
          damage: 0.65,
          penetration: 0.95,
          bulletSpeed: 1.2,
          bulletSize: 0.95,
          reload: 0.80,
          spread: 0.5,
          recoil: 0.12,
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
          heatPerShot: 1.6,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 150,
          autoRange: 760
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 42,
          frontWidth: 20,
          angleOffset: 135,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.25,
          penetration: 0.25,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1.0,
          recoil: 1.25,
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
          angleOffset: -135,
          xOffset: 0,
          yOffset: 0
        },

        {
          damage: 0.25,
          penetration: 0.25,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 1.0,
          spread: 1.0,
          recoil: 1.25,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  contestant: {
    name: 'Contestant',
    desc: 'Tri-Angle evolution pairing Tri-Angle\'s front cannon and angled rear thrusters with two flanking Trapper launchers at ±90 degrees to lay side trap lines during high-speed strafes.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['triangle'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.12,
    firingMode: 'alternating',
    turrets: [
      ...[90, -90].flatMap((angleOffset) => [
        createBarrelTurret(
          {
            width: 20,
            length: 30,
            frontWidth: 20,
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
            reload: 0.90,
            spread: 1.5,
            recoil: 0,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 14,
            fireDelay: 0.5
          }
        ),

        createBarrelTurret(
          {
            width: 20,
            length: 14,
            frontWidth: 38,
            angleOffset,
            xOffset: 30,
            yOffset: 0,
            shootsBullet: true,
            playsRecoil: true
          },

          {
            damage: 1.05,
            penetration: 3.6,
            bulletSpeed: 2.15,
            bulletSize: 1.30,
            reload: 0.90,
            spread: 1.5,
            recoil: 0,
            knockback: 1.0,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 14,
            fireDelay: 0.5,
            bulletShape: 'trap',
            bulletSides: 3,
            bulletInnerRadius: 0.40,
            bulletAngleOffset: 0
          },

          {
            type: 'THERMAL',
            heatPerShot: 1.6,
            coolRate: 16,
            overheatLockoutTime: 2.1,
            isTrap: true
          }
        )
      ]),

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
          recoil: 1.2,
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
          recoil: 1.2,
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

  medic: {
    name: 'Medic',
    desc: 'Healer evolution extending the dual-stage healing cannon for high-velocity, pinpoint repair rounds, wide Sniper vision, and strong passive self-healing.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['healer'],
    shopCost: 11000,
    cameraZoom: 0.74,
    sides: 0,
    radiusMultiplier: 1.0,
    isHealing: true,
    selfHealPercentPerSec: 0.04,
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
          length: 58,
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
          damage: 1.15,
          penetration: 1.65,
          bulletSpeed: 1.45,
          bulletSize: 1.16,
          reload: 1.533,
          spread: 0.04,
          recoil: 2.2,
          knockback: 0.25,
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
          refillSpeed: 1.0,
          isHealing: true
        }
      ),

      createBarrelTurret(
        {
          width: 26,
          length: 53,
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

  ambulance: {
    name: 'Ambulance',
    desc: 'Healer evolution pairing a front dual-stage healing cannon with two rear propulsion thrusters for rapid battlefield triage and passive self-healing.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['healer'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.12,
    firingMode: 'alternating',
    isHealing: true,
    selfHealPercentPerSec: 0.035,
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
          damage: 1.05,
          penetration: 1.55,
          bulletSpeed: 1.18,
          bulletSize: 1.22,
          reload: 1.45,
          spread: 0.30,
          recoil: 0.8,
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
          refillSpeed: 1.05,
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
          reload: 1.45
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
          recoil: 1.15,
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
          overheatLockoutTime: 2.0,
          isHealing: false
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
          recoil: 1.15,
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
          overheatLockoutTime: 2.0,
          isHealing: false
        }
      )
    ]
  },

  paramedic: {
    name: 'Paramedic',
    desc: 'Healer evolution adding two angled dual-stage healing cannons to mend wider friendly formations simultaneously, with passive self-healing.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['healer'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    isHealing: true,
    selfHealPercentPerSec: 0.035,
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
          length: 44,
          frontWidth: 21,
          angleOffset: -25,
          xOffset: 0,
          yOffset: 0,
          layer: -3,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 16
        },

        {
          damage: 0.72,
          penetration: 1.25,
          bulletSpeed: 1.15,
          bulletSize: 1.2,
          reload: 1.533,
          spread: 0.35,
          recoil: 1.05,
          knockback: 0.2,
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
          width: 23,
          length: 39,
          frontWidth: 23,
          angleOffset: -25,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 16
        },

        {
          reload: 1.533
        }
      ),

      createBarrelTurret(
        {
          width: 14,
          length: 44,
          frontWidth: 21,
          angleOffset: 25,
          xOffset: 0,
          yOffset: 0,
          layer: -3,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 16
        },

        {
          damage: 0.72,
          penetration: 1.25,
          bulletSpeed: 1.15,
          bulletSize: 1.2,
          reload: 1.533,
          spread: 0.35,
          recoil: 1.05,
          knockback: 0.2,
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
          width: 23,
          length: 39,
          frontWidth: 23,
          angleOffset: 25,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 16
        },

        {
          reload: 1.533
        }
      ),

      createBarrelTurret(
        {
          width: 14,
          length: 45,
          frontWidth: 22,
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
          damage: 0.72,
          penetration: 1.25,
          bulletSpeed: 1.15,
          bulletSize: 1.19,
          reload: 1.533,
          spread: 0.35,
          recoil: 1.05,
          knockback: 0.2,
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
          width: 24,
          length: 40,
          frontWidth: 24,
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

  scientist: {
    name: 'Scientist',
    desc: 'Healer evolution using a Mech-style bisected trap launcher to deploy sturdy defensive traps crowned with autonomous turrets that fire healing rounds at injured allies, with passive self-healing.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['healer'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isHealing: true,
    selfHealPercentPerSec: 0.035,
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
          damage: 1.05,
          penetration: 3.4,
          bulletSpeed: 2.0,
          bulletSize: 1.4,
          reload: 0.96,
          spread: 1.2,
          recoil: 0.4,
          knockback: 1.0,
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
          isHealing: false,
          trapAutoTurret: {
            isAutoTurret: true,
            uncontrolled: true,
            isHealing: true,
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
            autoRange: 440,
            autoFov: 360,
            strokeWidth: 2.2,
            damage: 0.42,
            penetration: 0.65,
            bulletSpeed: 1.05,
            bulletRadius: 5.2,
            fireRateTicks: 76,
            lifetime: 1.6,
            bulletOptions: {
              isHealing: true
            }
          }
        }
      )
    ]
  },

  analyzer: {
    name: 'Analyzer',
    desc: 'Healer evolution pairing a wide Pounder barrel with the standard small healing nozzle to fire oversized, high-endurance healing rounds that restore heavy damage in a single pass, with passive self-healing.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['healer'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isHealing: true,
    selfHealPercentPerSec: 0.035,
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
          damage: 2.0,
          penetration: 2.1,
          bulletSpeed: 0.92,
          bulletSize: 1.55,
          reload: 1.75,
          spread: 0.18,
          recoil: 2.8,
          knockback: 0.3,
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
          refillSpeed: 0.95,
          isHealing: true
        }
      ),
      createBarrelTurret(
        {
          width: 29,
          length: 40,
          frontWidth: 29,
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
          reload: 1.75
        }
      )
    ]
  },

  nurse: {
    name: 'Nurse',
    desc: 'Healer evolution pairing two side-by-side dual-stage healing cannons in an alternating Twin layout to deliver steady back-to-back repair shots, with passive self-healing.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['healer'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    isHealing: true,
    selfHealPercentPerSec: 0.035,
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
          width: 11,
          length: 53,
          frontWidth: 18,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -13,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          damage: 0.78,
          penetration: 1.25,
          bulletSpeed: 1.15,
          bulletSize: 1.05,
          reload: 1.15,
          spread: 0.25,
          recoil: 1.4,
          knockback: 0.2,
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
          maxRack: 2,
          refillSpeed: 1.25,
          isHealing: true
        }
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -13,
          layer: 0,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          reload: 1.15
        }
      ),
      createBarrelTurret(
        {
          width: 11,
          length: 53,
          frontWidth: 18,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 13,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          damage: 0.78,
          penetration: 1.25,
          bulletSpeed: 1.15,
          bulletSize: 1.05,
          reload: 1.15,
          spread: 0.25,
          recoil: 1.4,
          knockback: 0.2,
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
          type: 'READY_RACK',
          maxRack: 2,
          refillSpeed: 1.25,
          isHealing: true
        }
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 13,
          layer: 0,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          reload: 1.15
        }
      )
    ]
  },

  trihealer: {
    name: 'Tri-Healer',
    desc: 'Healer evolution mounting three dual-stage healing cannons spaced 120 degrees apart to mend surrounding allies simultaneously from every flank, with passive self-healing.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['healer'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    isHealing: true,
    selfHealPercentPerSec: 0.035,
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
          width: 12,
          length: 45,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          damage: 0.75,
          penetration: 1.25,
          bulletSpeed: 1.15,
          bulletSize: 1.12,
          reload: 1.45,
          spread: 0.22,
          recoil: 0.4,
          knockback: 0.2,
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
          width: 22,
          length: 40,
          frontWidth: 22,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          reload: 1.45
        }
      ),
      createBarrelTurret(
        {
          width: 12,
          length: 45,
          frontWidth: 20,
          angleOffset: 120,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          damage: 0.75,
          penetration: 1.25,
          bulletSpeed: 1.15,
          bulletSize: 1.12,
          reload: 1.45,
          spread: 0.22,
          recoil: 0.4,
          knockback: 0.2,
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
          width: 22,
          length: 40,
          frontWidth: 22,
          angleOffset: 120,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          reload: 1.45
        }
      ),
      createBarrelTurret(
        {
          width: 12,
          length: 45,
          frontWidth: 20,
          angleOffset: -120,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          damage: 0.75,
          penetration: 1.25,
          bulletSpeed: 1.15,
          bulletSize: 1.12,
          reload: 1.45,
          spread: 0.22,
          recoil: 0.4,
          knockback: 0.2,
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
          width: 22,
          length: 40,
          frontWidth: 22,
          angleOffset: -120,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 16
        },
        {
          reload: 1.45
        }
      )
    ]
  },

  psychiatrist: {
    name: 'Psychiatrist',
    desc: 'Healer evolution pairing a flared Machine Gun sleeve with a fitted healing nozzle to spray rapid, wide-spread healing rounds at high fire rate using a thermal barrel, with passive self-healing.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['healer'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    isHealing: true,
    selfHealPercentPerSec: 0.035,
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
          width: 16,
          length: 53,
          frontWidth: 30,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 8,
          barrelRecoilDecay: 18
        },
        {
          damage: 0.62,
          penetration: 1.05,
          bulletSpeed: 1.05,
          bulletSize: 0.9,
          reload: 0.52,
          spread: 4.5,
          recoil: 0.65,
          knockback: 0.2,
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
          heatPerShot: 4.5,
          coolRate: 15,
          overheatLockoutTime: 2.5,
          isHealing: true
        }
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 36,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 8,
          barrelRecoilDecay: 18
        },
        {
          reload: 0.52
        }
      )
    ]
  },

  soother: {
    name: 'Soother',
    desc: 'Healer evolution combining a Director spawner with Directordrive auto-turrets so its 6 controllable drones track nearby injured allies and fire healing rounds, with passive self-healing.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['healer'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.94,
    isHealing: true,
    isDroneClass: true,
    maxDrones: 6,
    selfHealPercentPerSec: 0.035,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Heal Power'
    },
    bodyEmblem: {
      type: 'cross',
      color: '#f14e54',
      stroke: '#8f3134',
      sizeRatio: 0.62,
      armWidthRatio: 0.36,
      angleOffset: 0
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
        isHealing: true,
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
      damage: 0.42,
      penetration: 0.55,
      bulletSpeed: 0.95,
      fireRateTicks: 76,
      radius: 5.0,
      lifetime: 1.45,
      isHealing: true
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
          maxDrones: 6,
          isHealing: false
        }
      )
    ]
  },

  renovator: {
    name: 'Renovator',
    desc: 'Healer evolution fitting a Single-style overlapping trapezoid breech collar around the dual-stage healing cannon for quicker reloads and brisk, steady repair shots, with passive self-healing.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['healer'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    isHealing: true,
    selfHealPercentPerSec: 0.038,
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
          length: 50,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 8,
          barrelRecoilDecay: 18
        },
        {
          damage: 1.12,
          penetration: 1.72,
          bulletSpeed: 1.28,
          bulletSize: 1.18,
          reload: 1.05,
          spread: 0.16,
          recoil: 1.85,
          knockback: 0.25,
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
          maxRack: 2,
          refillSpeed: 1.35,
          minRefillSec: 0.5,
          isHealing: true
        }
      ),
      createBarrelTurret(
        {
          width: 26,
          length: 45,
          frontWidth: 26,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 8,
          barrelRecoilDecay: 18
        },
        {
          reload: 1.05
        }
      ),
      createBarrelTurret(
        {
          width: 48,
          length: 30,
          frontWidth: 26,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  physician: {
    name: 'Physician',
    desc: 'Healer evolution removing cannons in favor of a spinning jagged repair ring that continuously mends injured allies on direct contact, paired with Smasher durability, speed, Kinetic Surge Dash, and strong passive self-healing.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['healer'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    isHealing: true,
    isContactHealer: true,
    contactHealPerSec: 22,
    contactHealPowerScale: 4.5,
    contactHealPercentPerSec: 0.06,
    selfHealPercentPerSec: 0.045,
    bodyDamageMultiplier: 1.8,
    speedMultiplier: 1.28,
    damageResistance: 0.36,
    maxHpMultiplier: 1.20,
    regenMultiplier: 0.60,
    inCombatRegenDelay: 4.5,
    knockbackResistance: 0.38,
    statRules: {
      maxStatLevel: 10,
      blockBulletStats: true
    },
    statLabelOverrides: {
      bodyDamage: 'Contact Heal'
    },
    bodyEmblem: {
      type: 'cross',
      color: '#f14e54',
      stroke: '#8f3134',
      sizeRatio: 0.62,
      armWidthRatio: 0.36,
      angleOffset: 0
    },
    outerArmor: {
      sides: 20,
      radiusMultiplier: 1.36,
      innerRadiusMultiplier: 1.14,
      color: '#343444',
      stroke: '#20202c',
      spinSpeed: 2.4
    },
    turrets: [],
    weapon: {
      type: 'COOLDOWN',
      baseReloadTicks: 50,
      cooldownSec: 4
    }
  },

  hitman: {
    name: 'Hitman',
    desc: 'Assassin evolution retaining full Assassin cannon velocity and wide vision while mounting a Hybrid-style rear spawner that maintains 2 autonomous, uncontrollable drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['assassin'],
    shopCost: 11000,
    cameraZoom: 0.68,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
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
          damage: 0.45,
          penetration: 1.5,
          bulletSpeed: 0.95,
          bulletSize: 1.0,
          reload: 3.6,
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

  autoauto3: {
    name: 'Auto Auto 3',
    desc: 'Auto 3 crowned with a fourth uncontrolled, free-rotating center top Auto Turret above its three rotating flank auto turrets while maintaining Auto-Spin and higher mobility.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['auto3'],
    shopCost: 11000,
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
          damage: 0.5,
          penetration: 0.85,
          bulletSpeed: 1.2,
          bulletSize: 0.9,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 780
        }
      )
    ]
  },

  autotripleshot: {
    name: 'Auto Triple Shot',
    desc: 'Triple Shot crowned with an uncontrolled, free-rotating top Auto Turret that clears shapes and covers flanks while preserving full 3-way front spread firepower.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['tripleshot'],
    shopCost: 11000,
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
          damage: 0.45,
          penetration: 0.85,
          bulletSpeed: 1.15,
          bulletSize: 0.85,
          reload: 0.90,
          spread: 0.5,
          recoil: 0.06,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 780
        }
      )
    ]
  },

  autotrapguard: {
    name: 'Auto Trap Guard',
    desc: 'Trap Guard crowned with an uncontrolled, free-rotating top Auto Turret while keeping its forward Basic cannon and rear defensive Trap launcher.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['trapguard'],
    shopCost: 11000,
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
          penetration: 0.90,
          bulletSpeed: 1.2,
          bulletSize: 0.90,
          reload: 0.88,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 780
        }
      )
    ]
  },

  autohunter: {
    name: 'Auto Hunter',
    desc: 'Hunter equipped with an uncontrolled, free-rotating top Auto Turret for farming shapes and watching flanks while retaining Hunter stacked dual-burst cannons.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hunter'],
    shopCost: 11000,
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
          penetration: 1.65,
          bulletSpeed: 1.92,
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
          penetration: 1.65,
          bulletSpeed: 1.92,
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
          damage: 0.40,
          penetration: 0.85,
          bulletSpeed: 1.15,
          bulletSize: 0.85,
          reload: 0.90,
          spread: 0.5,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 760
        }
      )
    ]
  },

  autorifle: {
    name: 'Auto Rifle',
    desc: 'Rifle equipped with an uncontrolled, free-rotating top Auto Turret for clearing nearby threats while preserving Rifle precision, velocity, and Sniper vision.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['rifle'],
    shopCost: 11000,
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
          penetration: 1.75,
          bulletSpeed: 1.9,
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
          damage: 0.40,
          penetration: 0.85,
          bulletSpeed: 1.15,
          bulletSize: 0.85,
          reload: 0.90,
          spread: 0.5,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 760
        }
      )
    ]
  },

  autominigun: {
    name: 'Auto Minigun',
    desc: 'Minigun crowned with an uncontrolled, free-rotating top Auto Turret that sweeps flanks while keeping three stacked rapid-fire barrels and Sniper vision.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['minigun'],
    shopCost: 11000,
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
          damage: 0.40,
          penetration: 0.85,
          bulletSpeed: 1.15,
          bulletSize: 0.85,
          reload: 0.90,
          spread: 0.5,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 760
        }
      )
    ]
  },

  automachinetrapper: {
    name: 'Auto Machine Trapper',
    desc: 'Machine Trapper crowned with an uncontrolled, free-rotating top Auto Turret to pick off threats and farm shapes while blanketing approaches in rapid scattered traps.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['machinetrapper'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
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
          damage: 0.55,
          penetration: 0.95,
          bulletSpeed: 1.2,
          bulletSize: 0.90,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 780
        }
      )
    ]
  },

  scout: {
    name: 'Scout',
    desc: 'Machine Trapper and Trap Guard evolution pairing a flared front Machine Gun cannon with a rear Machine Trapper launcher to suppress ahead while scattering traps behind.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['machinetrapper', 'trapguard'],
    shopCost: 11000,
    cameraZoom: 0.78,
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
          bulletSpeed: 1.0,
          bulletSize: 0.85,
          reload: 0.50,
          spread: 5.5,
          recoil: 0.75,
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
          heatPerShot: 3.2,
          coolRate: 16,
          overheatLockoutTime: 2.2
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 34,
          frontWidth: 30,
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

      createBarrelTurret(
        {
          width: 30,
          length: 13,
          frontWidth: 46,
          angleOffset: 180,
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
          recoil: 0.35,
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
          heatPerShot: 3.2,
          coolRate: 16,
          overheatLockoutTime: 2.2,
          isTrap: true
        }
      )
    ]
  },

  encircler: {
    name: 'Encircler',
    desc: 'Machine Trapper evolution combining Machine Trapper\'s wide flared trap launcher with Sprayer\'s straight inner rapid cannon to alternate scattered traps and light forward rounds.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['pen', 'machinetrapper'],
    shopCost: 11000,
    cameraZoom: 0.76,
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
          damage: 0.14,
          penetration: 0.65,
          bulletSpeed: 1.12,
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
          overheatLockoutTime: 2.2
        }
      ),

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

  machinemech: {
    name: 'Machine Mech',
    desc: 'Machine Trapper evolution deploying rapid, wide-scattered 3-pointed traps crowned with autonomous Auto Turrets that track and fire on nearby threats.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['mech', 'machinetrapper'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 18,
          length: 36,
          frontWidth: 24,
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
          reload: 0.56,
          spread: 6.0,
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
          width: 22,
          length: 28,
          frontWidth: 30,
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
          reload: 0.56,
          spread: 6.0,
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
          width: 30,
          length: 13,
          frontWidth: 46,
          angleOffset: 0,
          xOffset: 34,
          yOffset: 0,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },

        {
          damage: 0.90,
          penetration: 3.1,
          bulletSpeed: 2.20,
          bulletSize: 1.32,
          reload: 0.56,
          spread: 6.0,
          recoil: 0.36,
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
          heatPerShot: 3.4,
          coolRate: 16,
          overheatLockoutTime: 2.1,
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
            damage: 0.20,
            penetration: 0.28,
            bulletSpeed: 0.90,
            bulletRadius: 4.0,
            fireRateTicks: 90,
            lifetime: 1.15
          }
        }
      )
    ]
  },

  trimachine: {
    name: 'Tri-Machine',
    desc: 'Machine Trapper and Tri-Trapper evolution mounting three flared Machine Trapper launchers every 120 degrees to rapidly blanket all directions in scattered traps with nullified recoil.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['machinetrapper', 'tritrapper'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [0, 120, 240].flatMap((angleOffset) => [
      createBarrelTurret(
        {
          width: 20,
          length: 32,
          frontWidth: 28,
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
          reload: 0.48,
          spread: 6.0,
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
          width: 28,
          length: 13,
          frontWidth: 44,
          angleOffset,
          xOffset: 32,
          yOffset: 0,
          shootsBullet: true,
          playsRecoil: true
        },

        {
          damage: 0.78,
          penetration: 2.9,
          bulletSpeed: 2.25,
          bulletSize: 1.20,
          reload: 0.48,
          spread: 6.0,
          recoil: 0,
          knockback: 1.0,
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
          heatPerShot: 1.6,
          coolRate: 16,
          overheatLockoutTime: 2.2,
          isTrap: true
        }
      )
    ])
  },

  deviation: {
    name: 'Deviation',
    desc: 'Machine Trapper evolution retaining its wide flared rapid trap launcher in front while mounting a Hybrid-style rear spawner that maintains 2 autonomous, uncontrollable drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['machinetrapper'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
    turrets: [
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
          damage: 0.45,
          penetration: 1.5,
          bulletSpeed: 0.95,
          bulletSize: 1.0,
          reload: 3.6,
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

  autohexatank: {
    name: 'Auto Hexa Tank',
    desc: 'Hexa Tank crowned with an uncontrolled, free-rotating top Auto Turret that reinforces its alternating 6-way crossfire ring with independent target tracking.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hexatank'],
    shopCost: 11000,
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
          damage: 0.45,
          penetration: 0.85,
          bulletSpeed: 1.15,
          bulletSize: 0.85,
          reload: 0.90,
          spread: 0.5,
          recoil: 0.06,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 780
        }
      )
    ]
  },

  autoartillery: {
    name: 'Auto Artillery',
    desc: 'Artillery crowned with an uncontrolled, free-rotating top Auto Turret that covers blind angles and farms shapes while keeping its main Pounder cannon and rapid flanking guns.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['artillery'],
    shopCost: 11000,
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
          damage: 0.45,
          penetration: 0.85,
          bulletSpeed: 1.15,
          bulletSize: 0.85,
          reload: 0.90,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 780
        }
      )
    ]
  },

  megatornado: {
    name: 'Mega Tornado',
    desc: 'Tornado Tier 4 evolution bearing a spinning diamond core that maintains two slightly larger, high-impact orbiting satellites. Hold Left Click to expand their orbit farther out and Right Click to pull them closer.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['tornado'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    isSatelliteClass: true,
    maxDrones: 2,
    bodyEmblem: {
      type: 'diamond',
      sizeRatio: 0.84,
      widthRatio: 0.40,
      angleOffset: 45,
      color: '#999999',
      stroke: '#666666',
      spinSpeed: 1.65
    },
    satelliteConfig: {
      maxSatellites: 2,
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
          width: 28,
          length: 0,
          frontWidth: 28,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          hidden: true,
          playsRecoil: false,
          isSatellite: true
        },

        {
          damage: 2.35,
          penetration: 4.5,
          bulletSpeed: 1.0,
          bulletSize: 1.38,
          reload: 1.25,
          spread: 0,
          recoil: 0,
          knockback: 1.45,
          launchSpeed: 1.0,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 2,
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

  tempest: {
    name: 'Tempest',
    desc: 'Dual-ring Tornado Tier 4 evolution uniting 3 clockwise satellites with 3 opposing counter-clockwise satellites under dual clockwise-spinning triangles; Left Click expands the clockwise ring while pulling the counter-clockwise ring inward, and Right Click reverses both.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['tornado'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    isSatelliteClass: true,
    maxDrones: 6,
    bodyEmblem: {
      type: 'layers',
      color: '#999999',
      stroke: '#666666',
      spinSpeed: 1.65,
      layers: [
        {
          type: 'polygon',
          sides: 3,
          sizeRatio: 0.72,
          angleOffset: 0,
          spinSpeed: 1.65
        },
        {
          type: 'polygon',
          sides: 3,
          sizeRatio: 0.36,
          angleOffset: 60,
          spinSpeed: 0.25
        }
      ]
    },
    satelliteConfig: {
      maxSatellites: 6,
      minOrbitRadius: 64,
      defaultOrbitRadius: 140,
      maxOrbitRadius: 400,
      expandSpeed: 245,
      contractSpeed: 245,
      orbitAngularSpeed: 2.05,
      spawnEjectTimer: 0.08,
      groups: [
        {
          id: 0,
          maxSatellites: 3,
          orbitDirection: 1,
          invertRadialControl: false,
          angleOffset: 0
        },
        {
          id: 1,
          maxSatellites: 3,
          orbitDirection: -1,
          invertRadialControl: true,
          angleOffset: Math.PI / 3
        }
      ]
    },
    statLabelOverrides: {
      shellSpeed: 'Satellite Speed',
      shellPenetration: 'Satellite Health',
      shellDamage: 'Satellite Damage'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 24,
          length: 0,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          hidden: true,
          playsRecoil: false,
          isSatellite: true
        },

        {
          damage: 1.15,
          penetration: 2.0,
          bulletSpeed: 1.0,
          bulletSize: 1.15,
          reload: 0.75,
          spread: 0,
          recoil: 0,
          knockback: 1.05,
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

  thunderbolt: {
    name: 'Thunderbolt',
    desc: 'High-RPM Tornado Tier 4 evolution whose 4 Tornado satellites orbit significantly faster within a tighter maximum range. Hold Left Click to expand their orbit farther out and Right Click to pull them closer.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['tornado'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    isSatelliteClass: true,
    maxDrones: 4,
    bodyEmblem: {
      type: 'polygon',
      sides: 4,
      sizeRatio: 0.72,
      angleOffset: 0,
      color: '#999999',
      stroke: '#666666',
      spinSpeed: 2.80
    },
    satelliteConfig: {
      maxSatellites: 4,
      minOrbitRadius: 56,
      defaultOrbitRadius: 118,
      maxOrbitRadius: 265,
      expandSpeed: 260,
      contractSpeed: 260,
      orbitAngularSpeed: 3.15,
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
          damage: 1.45,
          penetration: 2.55,
          bulletSpeed: 1.2,
          bulletSize: 1.24,
          reload: 0.92,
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

  typhoon: {
    name: 'Typhoon',
    desc: 'Hurricane Tier 4 evolution featuring a spinning decagon core that deploys 10 fast-orbiting satellites for maximum perimeter saturation. Hold Left Click to expand their orbit farther out and Right Click to pull them closer.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hurricane'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    isSatelliteClass: true,
    maxDrones: 10,
    bodyEmblem: {
      type: 'polygon',
      sides: 10,
      sizeRatio: 0.45,
      angleOffset: 18,
      color: '#999999',
      stroke: '#666666',
      spinSpeed: 1.85
    },
    satelliteConfig: {
      maxSatellites: 10,
      minOrbitRadius: 58,
      defaultOrbitRadius: 140,
      maxOrbitRadius: 400,
      expandSpeed: 255,
      contractSpeed: 255,
      orbitAngularSpeed: 2.35,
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
          width: 19,
          length: 0,
          frontWidth: 19,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          hidden: true,
          playsRecoil: false,
          isSatellite: true
        },

        {
          damage: 0.68,
          penetration: 1.15,
          bulletSpeed: 1.06,
          bulletSize: 0.96,
          reload: 0.65,
          spread: 0,
          recoil: 0,
          knockback: 0.88,
          launchSpeed: 1.0,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 10,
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

  blizzard: {
    name: 'Blizzard',
    desc: 'Dual-ring Hurricane Tier 4 evolution uniting 5 clockwise satellites with 5 opposing counter-clockwise satellites beneath dual clockwise-spinning pentagons; Left Click expands the clockwise ring while pulling the counter-clockwise ring inward, and Right Click reverses both.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hurricane'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    isSatelliteClass: true,
    maxDrones: 10,
    bodyEmblem: {
      type: 'layers',
      color: '#999999',
      stroke: '#666666',
      spinSpeed: 1.75,
      layers: [
        {
          type: 'polygon',
          sides: 5,
          sizeRatio: 0.64,
          angleOffset: 0,
          spinSpeed: 1.75
        },
        {
          type: 'polygon',
          sides: 5,
          sizeRatio: 0.50,
          angleOffset: 36,
          spinSpeed: 0.25
        }
      ]
    },
    satelliteConfig: {
      maxSatellites: 10,
      minOrbitRadius: 58,
      defaultOrbitRadius: 140,
      maxOrbitRadius: 400,
      expandSpeed: 250,
      contractSpeed: 250,
      orbitAngularSpeed: 2.25,
      spawnEjectTimer: 0.08,
      groups: [
        {
          id: 0,
          maxSatellites: 5,
          orbitDirection: 1,
          invertRadialControl: false,
          angleOffset: 0
        },
        {
          id: 1,
          maxSatellites: 5,
          orbitDirection: -1,
          invertRadialControl: true,
          angleOffset: Math.PI / 5
        }
      ]
    },
    statLabelOverrides: {
      shellSpeed: 'Satellite Speed',
      shellPenetration: 'Satellite Health',
      shellDamage: 'Satellite Damage'
    },
    turrets: [
      createBarrelTurret(
        {
          width: 18,
          length: 0,
          frontWidth: 18,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          hidden: true,
          playsRecoil: false,
          isSatellite: true
        },

        {
          damage: 0.65,
          penetration: 1.10,
          bulletSpeed: 1.04,
          bulletSize: 0.94,
          reload: 0.65,
          spread: 0,
          recoil: 0,
          knockback: 0.85,
          launchSpeed: 1.0,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },

        {
          type: 'DRONE_SPAWNER',
          maxDrones: 10,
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

  doubleflanktwin: {
    name: 'Double Flank Twin',
    desc: 'Twin Flank evolution adding opposing side cannons at ±90 degrees to seal lateral blind spots with alternating six-way fire and nullified recoil.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['twinflank'],
    shopCost: 11000,
    cameraZoom: 0.85,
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
      )
    ]
  },

  doublegunner: {
    name: 'Double Gunner',
    desc: 'Gunner and Twin Flank evolution mounting four-barrel Gunner batteries on both front and rear faces firing alternating high-velocity streams in both directions with nullified recoil.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['gunner', 'twinflank'],
    shopCost: 11000,
    cameraZoom: 0.84,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 180].flatMap(baseAngle =>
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
            damage: 0.45,
            penetration: 0.48,
            bulletSpeed: 1.1,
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
            heatPerShot: 1.6,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      )
    )
  },

  twintrapperflank: {
    name: 'Twin Trapper Flank',
    desc: 'Twin Trapper and Twin Flank evolution pairing splayed twin trap launchers on both front and rear faces to lay alternating bidirectional trap walls with nullified recoil.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['twintrapper', 'twinflank'],
    shopCost: 11000,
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
          damage: 1.05,
          penetration: 3.8,
          bulletSpeed: 2.1,
          bulletSize: 1.3,
          reload: 0.85,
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
          heatPerShot: 1.65,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          isTrap: true
        }
      )
    ])
  },

  splitshot: {
    name: 'Split Shot',
    desc: 'Triple Shot evolution adding two smaller rapid cannons tucked between the three main angled barrels to fill gaps across the forward spread arc.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['tripleshot'],
    shopCost: 11000,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [
      ...[-30, 30].map((angleOffset) =>
        createBarrelTurret(
          {
            width: 20,
            length: 44,
            frontWidth: 20,
            angleOffset,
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
            recoil: 0.48,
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
            heatPerShot: 2.2,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ),
      ...[-15, 15].map((angleOffset) =>
        createBarrelTurret(
          {
            width: 12,
            length: 47,
            frontWidth: 12,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: 0.36,
            penetration: 0.72,
            bulletSpeed: 1.12,
            bulletSize: 0.62,
            reload: 0.90,
            spread: 1.0,
            recoil: 0.25,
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
            heatPerShot: 1.8,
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
          angleOffset: 0,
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
          recoil: 0.48,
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
          heatPerShot: 2.2,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  bentgunner: {
    name: 'Bent Gunner',
    desc: 'Gunner and Triple Shot evolution mounting six staggered Gunner barrels across the center and angled ±25-degree branches for sweeping high-velocity suppression.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['gunner', 'tripleshot'],
    shopCost: 11000,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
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
    )
  },

  bentminigun: {
    name: 'Bent Minigun',
    desc: 'Minigun and Triple Shot evolution pairing a triple-stacked front Minigun with dual-stacked ±25-degree side cannons for sequential high-velocity bursts and Sniper vision.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['minigun', 'tripleshot'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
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
    )
  },

  defect: {
    name: 'Defect',
    desc: 'Pairs Triple Shot\'s three front cannons fired with right-click against three high-recoil rear Triple-Shot thrusters fired by left-click or Autofire (E).',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['triangle', 'tripleshot'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.07,
    firingMode: 'alternating',
    secondaryAutoFire: false,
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
            damage: 0.65,
            penetration: 0.95,
            bulletSpeed: 1.0,
            bulletSize: 1.0,
            reload: 1.0,
            spread: 1.0,
            recoil: 0.45,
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
            damage: 0.2,
            penetration: 0.2,
            bulletSpeed: 1.0,
            bulletSize: 1.0,
            reload: 1.0,
            spread: 1.0,
            recoil: 0.60,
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

  waarrk: {
    name: 'Triple Trapper',
    desc: 'Twin Trapper and Triple Shot evolution mounting three splayed front trap launchers to project a wide triple-fan trap barrier simultaneously.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['twintrapper', 'tripleshot'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [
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
          heatPerShot: 1.8,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          isTrap: true
        }
      )
    ])
  },

  battery: {
    name: 'Battery',
    desc: 'Gunner evolution mounting five staggered parallel miniguns in a chevron array that fire cascading high-velocity streams.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['gunner'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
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
          angleOffset: 0,
          xOffset: 0,
          yOffset
        },
        {
          damage: 0.48,
          penetration: 0.58,
          bulletSpeed: 1.18,
          bulletSize: 0.85,
          reload: 0.88,
          spread: 1.5,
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
          heatPerShot: 1.7,
          coolRate: 17,
          overheatLockoutTime: 2.0
        }
      )
    )
  },

  buttbuttin: {
    name: 'Buttbuttin',
    desc: 'Pairs Assassin\'s long front rifle and extended field of view with rear Half Gunner cannons for rear suppression and forward recoil boost.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['gunner', 'assassin'],
    shopCost: 11000,
    cameraZoom: 0.68,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      // Front Assassin rifle + tapered collar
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
          damage: 1.05,
          penetration: 1.9,
          bulletSpeed: 2.05,
          bulletSize: 0.9,
          reload: 2.0,
          spread: 0,
          recoil: 1.8,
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
      ),

      // Rear Half Gunner cannons (drawn beneath rectangular base)
      createBarrelTurret(
        {
          width: 9,
          length: 44,
          frontWidth: 9,
          angleOffset: 180,
          xOffset: 0,
          yOffset: -6.5,
          layer: -1
        },
        {
          damage: 0.48,
          penetration: 0.90,
          bulletSpeed: 1.25,
          bulletSize: 0.90,
          reload: 0.92,
          spread: 1.4,
          recoil: 0.25,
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
          heatPerShot: 2.8,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      createBarrelTurret(
        {
          width: 9,
          length: 44,
          frontWidth: 9,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 6.5,
          layer: -1
        },
        {
          damage: 0.48,
          penetration: 0.90,
          bulletSpeed: 1.25,
          bulletSize: 0.90,
          reload: 0.92,
          spread: 1.4,
          recoil: 0.25,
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
          heatPerShot: 2.8,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      // Half Gunner rectangular rear base
      createBarrelTurret(
        {
          width: 28,
          length: 30,
          frontWidth: 28,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  blower: {
    name: 'Blower',
    desc: 'Combines Destroyer\'s heavy front cannon with rear Half Gunner cannons for rear cover fire and forward thrust.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['gunner', 'destroyer'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      // Front Destroyer heavy cannon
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
          refillSpeed: 1.25
        }
      ),

      // Rear Half Gunner cannons (drawn beneath rectangular base)
      createBarrelTurret(
        {
          width: 9,
          length: 44,
          frontWidth: 9,
          angleOffset: 180,
          xOffset: 0,
          yOffset: -6.5,
          layer: -1
        },
        {
          damage: 0.50,
          penetration: 0.95,
          bulletSpeed: 1.25,
          bulletSize: 0.90,
          reload: 0.90,
          spread: 1.4,
          recoil: 0.30,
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
          heatPerShot: 2.8,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      createBarrelTurret(
        {
          width: 9,
          length: 44,
          frontWidth: 9,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 6.5,
          layer: -1
        },
        {
          damage: 0.50,
          penetration: 0.95,
          bulletSpeed: 1.25,
          bulletSize: 0.90,
          reload: 0.90,
          spread: 1.4,
          recoil: 0.30,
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
          heatPerShot: 2.8,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      // Half Gunner rectangular rear base
      createBarrelTurret(
        {
          width: 28,
          length: 30,
          frontWidth: 28,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  rimfire: {
    name: 'Rimfire',
    desc: 'Combines an extended-base Half Gunner cannon mount with Gunner\'s outer side barrels for dense four-barrel frontal suppression.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['gunner'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      // Outer Gunner side guns (drawn beneath rectangular base)
      createBarrelTurret(
        {
          width: 11,
          length: 30,
          frontWidth: 11,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -17,
          layer: -1
        },
        {
          damage: 0.50,
          penetration: 0.65,
          bulletSpeed: 1.15,
          bulletSize: 0.85,
          reload: 0.90,
          spread: 1.6,
          recoil: 0.10,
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
          coolRate: 17,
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
          yOffset: 17,
          layer: -1
        },
        {
          damage: 0.50,
          penetration: 0.65,
          bulletSpeed: 1.15,
          bulletSize: 0.85,
          reload: 0.90,
          spread: 1.6,
          recoil: 0.10,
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
          coolRate: 17,
          overheatLockoutTime: 2.0
        }
      ),

      // Inner Half Gunner front cannons (drawn beneath rectangular base)
      createBarrelTurret(
        {
          width: 9,
          length: 46,
          frontWidth: 9,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -6.5,
          layer: -1
        },
        {
          damage: 0.52,
          penetration: 0.95,
          bulletSpeed: 1.30,
          bulletSize: 0.90,
          reload: 0.90,
          spread: 1.2,
          recoil: 0.10,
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
          heatPerShot: 2.2,
          coolRate: 17,
          overheatLockoutTime: 2.0
        }
      ),
      createBarrelTurret(
        {
          width: 9,
          length: 46,
          frontWidth: 9,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 6.5,
          layer: -1
        },
        {
          damage: 0.52,
          penetration: 0.95,
          bulletSpeed: 1.30,
          bulletSize: 0.90,
          reload: 0.90,
          spread: 1.2,
          recoil: 0.10,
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
          heatPerShot: 2.2,
          coolRate: 17,
          overheatLockoutTime: 2.0
        }
      ),

      // Half Gunner rectangular front base (compact, extending past side barrels)
      createBarrelTurret(
        {
          width: 28,
          length: 33,
          frontWidth: 28,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  volley: {
    name: 'Volley',
    desc: 'Widened four-barrel Gunner evolution firing slightly bigger, heavier-hitting bullets in a steady alternating barrage.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['gunner'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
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
          angleOffset: 0,
          xOffset: 0,
          yOffset
        },
        {
          damage: 0.62,
          penetration: 0.70,
          bulletSpeed: 1.08,
          bulletSize: 0.90,
          reload: 0.98,
          spread: 1.6,
          recoil: 0.16,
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
          heatPerShot: 2.3,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    )
  },

  corvette: {
    name: 'Corvette',
    desc: 'Gunner and Cruiser evolution combining four compact Gunner cannons with two angled Swarm Spawners bridging the outer side barrels to the inner guns, launching Swarm Drones diagonally outward alongside rapid gunfire.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['gunner', 'cruiser'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    unlimitedDrones: true,
    manualDroneSpawn: true,
    firingMode: 'alternating',
    maxDrones: 48,
    statLabelOverrides: {
      shellSpeed: 'Weapon Speed',
      shellPenetration: 'Weapon Penetration',
      shellDamage: 'Weapon Damage',
      reloadSpeed: 'Weapon Reload'
    },
    droneOptions: {
      passiveForwardDrift: true
    },
    turrets: [
      // Angled Swarm Spawners whose front mouths form the diagonal bridges between outer and inner Gunner cannons
      createBarrelTurret(
        {
          width: 16,
          length: 37.5,
          frontWidth: 9.6,
          angleOffset: -38.66,
          xOffset: 0,
          yOffset: 6,
          layer: -1,
          barrelRecoilAmount: 3.5,
          isAutoDrone: false
        },
        {
          damage: 0.16,
          penetration: 0.80,
          bulletSpeed: 1.45,
          bulletSize: 0.60,
          reload: 0.60,
          spread: 0.24,
          recoil: 0,
          knockback: 0.45,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.5,
          fireDelay: 0
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 48,
          isAutoDrone: false,
          manualDroneSpawn: true,
          droneLifetimePenScale: 0.16
        }
      ),
      createBarrelTurret(
        {
          width: 16,
          length: 37.5,
          frontWidth: 9.6,
          angleOffset: 38.66,
          xOffset: 0,
          yOffset: -6,
          layer: -1,
          barrelRecoilAmount: 3.5,
          isAutoDrone: false
        },
        {
          damage: 0.16,
          penetration: 0.80,
          bulletSpeed: 1.45,
          bulletSize: 0.60,
          reload: 0.60,
          spread: 0.24,
          recoil: 0,
          knockback: 0.45,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.5,
          fireDelay: 0.5
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 48,
          isAutoDrone: false,
          manualDroneSpawn: true,
          droneLifetimePenScale: 0.16
        }
      ),

      // Four compact Gunner cannons (outer side pair + inner main pair)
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
            angleOffset: 0,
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
            heatPerShot: 1.8,
            coolRate: 16.5,
            overheatLockoutTime: 2.0
          }
        )
      )
    ]
  },

  equalizer: {
    name: 'Equalizer',
    desc: 'Gunner and Trapper evolution replacing all four Gunner barrels with compact staggered Trapper launchers that ripple dense clusters of mini-traps forward.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['gunner', 'machinetrapper', 'twintrapper'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { width: 11, baseLength: 26, tipLength: 7, frontWidth: 19, yOffset: -17, layer: -1, fireDelay: 0.25 },
        { width: 11, baseLength: 26, tipLength: 7, frontWidth: 19, yOffset: 17, layer: -1, fireDelay: 0.75 },
        { width: 12, baseLength: 32, tipLength: 7, frontWidth: 19, yOffset: -9, layer: 0, fireDelay: 0 },
        { width: 12, baseLength: 32, tipLength: 7, frontWidth: 19, yOffset: 9, layer: 0, fireDelay: 0.5 }
      ].flatMap(({ width, baseLength, tipLength, frontWidth, yOffset, layer, fireDelay }) => [
        createBarrelTurret(
          {
            width,
            length: baseLength,
            frontWidth: width,
            angleOffset: 0,
            xOffset: 0,
            yOffset,
            layer,
            shootsBullet: false,
            playsRecoil: true,
            barrelRecoilAmount: 4,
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
            lifetime: 14,
            fireDelay
          }
        ),
        createBarrelTurret(
          {
            width,
            length: tipLength,
            frontWidth,
            angleOffset: 0,
            xOffset: baseLength,
            yOffset,
            layer,
            shootsBullet: true,
            playsRecoil: true,
            barrelRecoilAmount: 4,
            barrelRecoilDecay: 20
          },
          {
            damage: 0.62,
            penetration: 2.1,
            bulletSpeed: 2.2,
            bulletSize: 1.25,
            reload: 0.88,
            spread: 1.8,
            recoil: 0.08,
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
            heatPerShot: 1.9,
            coolRate: 16.5,
            overheatLockoutTime: 2.0,
            isTrap: true
          }
        )
      ])
    ]
  },

  mingler: {
    name: 'Mingler',
    desc: 'Hexa Tank evolution adding six smaller normal cannons tucked between its six main barrels, cycling alternating three-way volleys around the ring.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hexatank'],
    shopCost: 11000,
    cameraZoom: 0.85,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      // Six smaller normal cannons tucked between the Hexa Tank barrels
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
              layer: -1
            },
            {
              damage: 0.34,
              penetration: 0.68,
              bulletSpeed: 1.12,
              bulletSize: 0.72,
              reload: 1.0,
              spread: 1.0,
              recoil: 0,
              knockback: 0.65,
              launchSpeed: 1,
              bulletsPerShot: 1,
              lifetime: 2.8,
              fireDelay: group.fireDelay,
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
      ),
      // Alternating Hexa Tank cannons: phase 0 [0, 120, -120], phase 1 [60, 180, -60]
      ...[0, 60, 120, 180, -120, -60].map((angleOffset, idx) =>
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: 0
          },
          {
            damage: 0.62,
            penetration: 0.95,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 1,
            spread: 1,
            recoil: 0,
            knockback: 1,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3,
            fireDelay: idx % 2 === 0 ? 0 : 0.5,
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
      )
    ]
  },

  combo: {
    name: 'Combo',
    desc: 'Hexa Tank and Auto 3 hybrid interleaving three Hexa cannons with three side-mounted Auto 3 turrets every 60 degrees for simultaneous volleys and independent multi-target fire.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hexatank', 'auto3'],
    shopCost: 11000,
    cameraZoom: 0.84,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'simultaneous',
    turrets: [
      ...[0, 120, -120].map(angleOffset =>
        createBarrelTurret(
          {
            width: 20,
            length: 48,
            frontWidth: 20,
            angleOffset,
            xOffset: 0,
            yOffset: 0
          },
          {
            damage: 0.72,
            penetration: 1.0,
            bulletSpeed: 1,
            bulletSize: 1,
            reload: 0.96,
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
        )
      ),
      ...[60, 180, -60].map(angleOffset =>
        createBarrelTurret(
          {
            width: 15,
            length: 26,
            frontWidth: 15,
            angleOffset,
            xOffset: 25,
            yOffset: 0,
            isAutoTurret: true,
            uncontrolled: true,
            mountRadius: 11
          },
          {
            damage: 0.45,
            penetration: 0.55,
            bulletSpeed: 1.2,
            bulletSize: 1.0,
            reload: 0.90,
            spread: 0.5,
            recoil: 0.12,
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
            heatPerShot: 2.2,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            autoFov: 170
          }
        )
      )
    ]
  },

  hutch: {
    name: 'Hutch',
    desc: 'Twin Trapper and Twin evolution seating twin parallel front cannons inside dual trapper launchers, firing alternating bullets and traps forward.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['pen', 'twintrapper', 'twin'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      // Inner cannons extending past the trapper muzzles (layer -1)
      ...[
        { yOffset: -14, fireDelay: 0 },
        { yOffset: 14, fireDelay: 0.5 }
      ].map(({ yOffset, fireDelay }) =>
        createBarrelTurret(
          {
            width: 15,
            length: 46,
            frontWidth: 15,
            angleOffset: 0,
            xOffset: 0,
            yOffset,
            layer: -1,
            barrelRecoilAmount: 5.5,
            barrelRecoilDecay: 20
          },
          {
            damage: 0.58,
            penetration: 0.88,
            bulletSpeed: 1.05,
            bulletSize: 0.92,
            reload: 0.95,
            spread: 0.8,
            recoil: 0.20,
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
            heatPerShot: 2.4,
            coolRate: 16,
            overheatLockoutTime: 2.0
          }
        )
      ),
      // Outer Twin Trapper launchers wrapping each cannon (layer 0)
      ...[
        { yOffset: -14, fireDelay: 0.25 },
        { yOffset: 14, fireDelay: 0.75 }
      ].flatMap(({ yOffset, fireDelay }) => [
        createBarrelTurret(
          {
            width: 22,
            length: 27,
            frontWidth: 22,
            angleOffset: 0,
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
            lifetime: 16,
            fireDelay
          }
        ),
        createBarrelTurret(
          {
            width: 22,
            length: 11,
            frontWidth: 29,
            angleOffset: 0,
            xOffset: 27,
            yOffset,
            layer: 0,
            shootsBullet: true,
            playsRecoil: true,
            barrelRecoilAmount: 5,
            barrelRecoilDecay: 20
          },
          {
            damage: 0.92,
            penetration: 3.3,
            bulletSpeed: 2.05,
            bulletSize: 1.25,
            reload: 0.85,
            spread: 1.2,
            recoil: 0.24,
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
            heatPerShot: 2.3,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            isTrap: true
          }
        )
      ])
    ]
  },

  cog: {
    name: 'Cog',
    desc: 'Twin Trapper evolution deploying alternating 3-pointed traps crowned with autonomous Auto Turrets that track and fire on nearby threats.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['twintrapper', 'mech'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      { angleOffset: -2.5, yOffset: -13, fireDelay: 0 },
      { angleOffset: 2.5, yOffset: 13, fireDelay: 0.5 }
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
          recoil: 0.26,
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
          heatPerShot: 2.6,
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

  expeller: {
    name: 'Expeller',
    desc: 'Twin Trapper and Machine Trapper evolution pairing twin splayed Machine Gun flared launchers that alternate rapid, wide-scatter trap streams.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['twintrapper', 'machinetrapper'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      { angleOffset: -2.5, yOffset: -13, fireDelay: 0 },
      { angleOffset: 2.5, yOffset: 13, fireDelay: 0.5 }
    ].flatMap(({ angleOffset, yOffset, fireDelay }) => [
      createBarrelTurret(
        {
          width: 22,
          length: 30,
          frontWidth: 26,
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
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },
        {
          damage: 0.85,
          penetration: 3.1,
          bulletSpeed: 2.30,
          bulletSize: 1.25,
          reload: 0.48,
          spread: 5.5,
          recoil: 0.25,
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
          heatPerShot: 2.8,
          coolRate: 16,
          overheatLockoutTime: 2.2,
          isTrap: true
        }
      )
    ])
  },

  coalesce: {
    name: 'Coalesce',
    desc: 'Twin Trapper and Director evolution pairing twin front trap launchers with a rear Hybrid spawner that maintains 2 autonomous drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['twintrapper', 'director'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: -2.5, yOffset: -13, fireDelay: 0 },
        { angleOffset: 2.5, yOffset: 13, fireDelay: 0.5 }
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
            reload: 0.78,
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
            damage: 1.02,
            penetration: 3.7,
            bulletSpeed: 2.1,
            bulletSize: 1.3,
            reload: 0.78,
            spread: 1.4,
            recoil: 0.28,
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
            heatPerShot: 2.5,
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
          frontWidth: 37,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.45,
          penetration: 1.5,
          bulletSpeed: 0.95,
          bulletSize: 1.0,
          reload: 3.6,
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

  autotwintrapper: {
    name: 'Auto Twin Trapper',
    desc: 'Twin Trapper crowned with an uncontrolled, free-rotating top Auto Turret for tracking nearby enemies and shapes while deploying dual trap lanes.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['twintrapper'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: -2.5, yOffset: -13, fireDelay: 0 },
        { angleOffset: 2.5, yOffset: 13, fireDelay: 0.5 }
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
            reload: 0.78,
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
            damage: 1.02,
            penetration: 3.7,
            bulletSpeed: 2.1,
            bulletSize: 1.3,
            reload: 0.78,
            spread: 1.4,
            recoil: 0.28,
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
            heatPerShot: 2.5,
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
          damage: 0.65,
          penetration: 0.95,
          bulletSpeed: 1.25,
          bulletSize: 1.0,
          reload: 0.85,
          spread: 0.5,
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
          heatPerShot: 2.5,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 780
        }
      )
    ]
  },

  sniper3: {
    name: 'Sniper-3',
    desc: 'Assassin and Auto 3 evolution mounting three elongated Sniper-grade Auto Turrets around a swift spinning hull with extended Assassin vision.',
    searchAliases: ['sniper 3', 'sniper3'],
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['assassin', 'auto3'],
    shopCost: 11000,
    cameraZoom: 0.70,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 1.06,
    alwaysAutoSpin: true,
    autoSpinSpeed: 0.55,
    turrets: [0, 120, -120].map(angleOffset =>
      createBarrelTurret(
        {
          width: 15,
          length: 34,
          frontWidth: 15,
          angleOffset,
          xOffset: 25,
          yOffset: 0,
          isAutoTurret: true,
          mountRadius: 12
        },
        {
          damage: 0.72,
          penetration: 0.95,
          bulletSpeed: 1.5,
          bulletSize: 0.92,
          reload: 1.35,
          spread: 0.15,
          recoil: 0.25,
          knockback: 1.0,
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
          heatPerShot: 2.8,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 190,
          autoRange: 920
        }
      )
    )
  },

  enforcer: {
    name: 'Enforcer',
    desc: 'Heavy-caliber Rifle and Assassin evolution sheathing the long rifle inside a wide recoil shroud to fire high-impact, high-penetration precision shells with extended vision.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['rifle', 'assassin'],
    shopCost: 11000,
    cameraZoom: 0.66,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 31,
          length: 53,
          frontWidth: 31,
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
          length: 62,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 7
        },
        {
          damage: 1.35,
          penetration: 2.2,
          bulletSpeed: 2.05,
          bulletSize: 1.12,
          reload: 2.35,
          spread: 0,
          recoil: 2.2,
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
      )
    ]
  },

  courser: {
    name: 'Courser',
    desc: 'Assassin and Hunter evolution mounting stacked dual-burst sniper barrels above a widened Assassin collar, firing rapid two-round high-velocity bursts with Assassin vision.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['assassin', 'hunter'],
    shopCost: 11000,
    cameraZoom: 0.68,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 24,
          length: 61,
          frontWidth: 24,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 6.5
        },
        {
          damage: 0.78,
          penetration: 1.85,
          bulletSpeed: 2.05,
          bulletSize: 0.90,
          reload: 2.35,
          spread: 0.4,
          recoil: 0.75,
          knockback: 1.15,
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
          refillSpeed: 1.25
        }
      ),
      createBarrelTurret(
        {
          width: 30,
          length: 53,
          frontWidth: 30,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 6.5
        },
        {
          damage: 0.88,
          penetration: 1.95,
          bulletSpeed: 2.05,
          bulletSize: 1.0,
          reload: 2.35,
          spread: 0,
          recoil: 0.85,
          knockback: 1.25,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.5,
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
          width: 48,
          length: 30,
          frontWidth: 30,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      )
    ]
  },

  railgun: {
    name: 'Railgun',
    desc: 'Sniper evolution mounting a thin high-velocity center barrel framed by dark magnetic side rails over a Nailgun-style sloped base for piercing long-range shots.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['sniper'],
    shopCost: 11000,
    cameraZoom: 0.70,
    sides: 0,
    radiusMultiplier: 1.0,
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
          damage: 0.95,
          penetration: 2.05,
          bulletSpeed: 2.25,
          bulletSize: 0.72,
          reload: 1.75,
          spread: 0,
          recoil: 1.4,
          knockback: 1.2,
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

  queller: {
    name: 'Queller',
    desc: 'Destroyer and Artillery evolution pairing Destroyer\'s massive heavy cannon with two angled rapid-fire Artillery side cannons.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['artillery', 'destroyer'],
    shopCost: 11000,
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
          yOffset: -16.5,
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
          yOffset: 16.5,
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
          width: 38,
          length: 46,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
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

  forger: {
    name: 'Forger',
    desc: 'Builder and Artillery evolution pairing a front Set Trap Block launcher with two angled rapid-fire Artillery side cannons.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['artillery', 'builder'],
    shopCost: 11000,
    cameraZoom: 0.75,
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
          length: 36,
          frontWidth: 29,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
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
          layer: 0,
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

  force: {
    name: 'Force',
    desc: 'Artillery and Hybrid evolution pairing Artillery\'s front Pounder and flanking cannons with a rear spawner maintaining 2 autonomous drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['artillery'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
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
          damage: 0.45,
          penetration: 1.5,
          bulletSpeed: 0.95,
          bulletSize: 1.0,
          reload: 3.6,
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

  foctillery: {
    name: 'Foctillery',
    desc: 'Artillery evolution straightening both side cannons parallel to the main Pounder barrel for tighter, focused forward suppression.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['artillery'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 12,
          length: 37,
          frontWidth: 12,
          angleOffset: 0,
          xOffset: 0,
          yOffset: -12.5,
          layer: -1,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },
        {
          damage: 0.50,
          penetration: 0.92,
          bulletSpeed: 1.15,
          bulletSize: 1.0,
          reload: 0.72,
          spread: 0.6,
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
          angleOffset: 0,
          xOffset: 0,
          yOffset: 12.5,
          layer: -1,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },
        {
          damage: 0.50,
          penetration: 0.92,
          bulletSpeed: 1.15,
          bulletSize: 1.0,
          reload: 0.72,
          spread: 0.6,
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
          damage: 2.0,
          penetration: 1.6,
          bulletSpeed: 0.88,
          bulletSize: 1.0,
          reload: 1.45,
          spread: 0.15,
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

  discharger: {
    name: 'Discharger',
    desc: 'Artillery evolution replacing both angled side cannons with flared Trapper launchers that alternate defensive traps alongside the front Pounder cannon.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['artillery', 'machinetrapper'],
    shopCost: 11000,
    cameraZoom: 0.82,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      ...[
        { angleOffset: -5, yOffset: -12, fireDelay: 0 },
        { angleOffset: 5, yOffset: 12, fireDelay: 0.5 }
      ].flatMap(({ angleOffset, yOffset, fireDelay }) => [
        createBarrelTurret(
          {
            width: 12,
            length: 30,
            frontWidth: 12,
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
            reload: 0.90,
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
            width: 12,
            length: 9,
            frontWidth: 21,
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
            damage: 0.85,
            penetration: 3.0,
            bulletSpeed: 2.1,
            bulletSize: 1.32,
            reload: 0.90,
            spread: 1.8,
            recoil: 0.25,
            knockback: 0.95,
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
            heatPerShot: 2.2,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            isTrap: true
          }
        )
      ]),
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

  megahunter: {
    name: 'Mega Hunter',
    desc: 'Destroyer and Hunter evolution stacking two massive heavy-bore cannons to unleash a devastating two-shell heavy burst.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hunter', 'destroyer'],
    shopCost: 11000,
    cameraZoom: 0.74,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 30,
          length: 54,
          frontWidth: 30,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 15
        },
        {
          damage: 1.5,
          penetration: 1.5,
          bulletSpeed: 0.85,
          bulletSize: 0.90,
          reload: 2.2,
          spread: 0.6,
          recoil: 1.8,
          knockback: 1.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.8,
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
          refillSpeed: 1.2
        }
      ),
      createBarrelTurret(
        {
          width: 38,
          length: 46,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 11,
          barrelRecoilDecay: 14
        },
        {
          damage: 2.0,
          penetration: 1.75,
          bulletSpeed: 0.85,
          bulletSize: 1.05,
          reload: 2.2,
          spread: 0.15,
          recoil: 2.4,
          knockback: 1.8,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.8,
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
          refillSpeed: 1.2
        }
      )
    ]
  },

  prober: {
    name: 'Prober',
    desc: 'Rifle and Hunter evolution nesting dual stacked Rifle-grade barrels inside a wide Rifle shroud for brisk two-round high-velocity bursts with Hunter vision.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hunter', 'rifle'],
    shopCost: 11000,
    cameraZoom: 0.72,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 28,
          length: 45,
          frontWidth: 28,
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
          width: 15,
          length: 58,
          frontWidth: 15,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 5.5
        },
        {
          damage: 0.65,
          penetration: 1.8,
          bulletSpeed: 2.0,
          bulletSize: 0.85,
          reload: 1.45,
          spread: 0.4,
          recoil: 0.45,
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
          refillSpeed: 1.35
        }
      ),
      createBarrelTurret(
        {
          width: 21,
          length: 53,
          frontWidth: 21,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 5.5
        },
        {
          damage: 0.72,
          penetration: 1.9,
          bulletSpeed: 2.0,
          bulletSize: 0.95,
          reload: 1.45,
          spread: 0.1,
          recoil: 0.50,
          knockback: 1.05,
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
          refillSpeed: 1.35
        }
      )
    ]
  },

  scoper: {
    name: 'Scoper',
    desc: 'Hunter evolution replacing the inner firing tube with a non-firing stepped optical scope housing for extended right-click or Shift camera scoping alongside heavy single-shot sniper fire.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hunter'],
    shopCost: 11000,
    cameraZoom: 0.68,
    cameraScope: {
      distanceMultiplier: 1.55,
      maxDistance: 1250
    },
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
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: false
        }
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 52,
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
          width: 28,
          length: 48,
          frontWidth: 28,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          barrelRecoilAmount: 7
        },
        {
          damage: 1.35,
          penetration: 2.2,
          bulletSpeed: 2.18,
          bulletSize: 1.0,
          reload: 1.75,
          spread: 0,
          recoil: 1.6,
          knockback: 1.35,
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
      )
    ]
  },

  subverter: {
    name: 'Subverter',
    desc: 'Destroyer and Minigun evolution stacking three massive Destroyer-bore cannons in front-to-back sequence to fire alternating heavy armor-piercing shells with Sniper vision.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['minigun', 'destroyer', 'pounder'],
    shopCost: 11000,
    cameraZoom: 0.74,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 38,
          length: 52,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 15
        },
        {
          damage: 1.65,
          penetration: 1.55,
          bulletSpeed: 0.80,
          bulletSize: 0.95,
          reload: 2.55,
          spread: 0.4,
          recoil: 1.8,
          knockback: 1.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.8,
          fireDelay: 0,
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
      ),
      createBarrelTurret(
        {
          width: 38,
          length: 47,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 15
        },
        {
          damage: 1.65,
          penetration: 1.55,
          bulletSpeed: 0.80,
          bulletSize: 0.95,
          reload: 2.55,
          spread: 0.4,
          recoil: 1.8,
          knockback: 1.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.8,
          fireDelay: 0.333,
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
      ),
      createBarrelTurret(
        {
          width: 38,
          length: 42,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 15
        },
        {
          damage: 1.65,
          penetration: 1.55,
          bulletSpeed: 0.80,
          bulletSize: 0.95,
          reload: 2.55,
          spread: 0.4,
          recoil: 1.8,
          knockback: 1.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 3.8,
          fireDelay: 0.667,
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
    ]
  },

  zipper: {
    name: 'Zipper',
    desc: 'Minigun and Cruiser evolution retaining Minigun\'s three stacked rapid-fire front cannons and Sniper vision while adding two angled front-flanking Swarm Spawners that deploy autonomous Swarm Drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['minigun', 'cruiser'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    unlimitedDrones: true,
    maxDrones: 24,
    firingMode: 'alternating',
    droneOptions: {
      passiveForwardDrift: true,
      guardRange: 920,
      leashRange: 1100
    },
    turrets: [
      createBarrelTurret(
        {
          width: 22,
          length: 37,
          frontWidth: 13,
          angleOffset: -22,
          xOffset: 0,
          yOffset: -6,
          layer: -1,
          isAutoDrone: true
        },
        {
          damage: 0.16,
          penetration: 0.95,
          bulletSpeed: 1.25,
          bulletSize: 0.65,
          reload: 0.64,
          spread: 0.25,
          recoil: 0,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 4.2,
          fireDelay: 0
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 24,
          isAutoDrone: true
        }
      ),
      createBarrelTurret(
        {
          width: 22,
          length: 37,
          frontWidth: 13,
          angleOffset: 22,
          xOffset: 0,
          yOffset: 6,
          layer: -1,
          isAutoDrone: true
        },
        {
          damage: 0.16,
          penetration: 0.95,
          bulletSpeed: 1.25,
          bulletSize: 0.65,
          reload: 0.64,
          spread: 0.25,
          recoil: 0,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 4.2,
          fireDelay: 0.5
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 24,
          isAutoDrone: true
        }
      ),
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

  widget: {
    name: 'Widget',
    desc: 'Minigun and Diesel evolution stacking three flared Machine Gun cannons in front-to-back sequence to pour out a rapid scatter stream with Sniper vision.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['minigun', 'diesel'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 51,
          frontWidth: 35,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.48,
          penetration: 0.78,
          bulletSpeed: 1.15,
          bulletSize: 0.85,
          reload: 0.72,
          spread: 4.2,
          recoil: 0.18,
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
          heatPerShot: 1.85,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 46,
          frontWidth: 33.5,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.48,
          penetration: 0.78,
          bulletSpeed: 1.15,
          bulletSize: 0.85,
          reload: 0.72,
          spread: 4.2,
          recoil: 0.18,
          knockback: 0.80,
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
          heatPerShot: 1.85,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),
      createBarrelTurret(
        {
          width: 20,
          length: 41,
          frontWidth: 32,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0
        },
        {
          damage: 0.48,
          penetration: 0.78,
          bulletSpeed: 1.15,
          bulletSize: 0.85,
          reload: 0.72,
          spread: 4.2,
          recoil: 0.18,
          knockback: 0.80,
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
          heatPerShot: 1.85,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      )
    ]
  },

  peashooter: {
    name: 'Peashooter',
    desc: 'Trap Guard and Cruiser evolution mounting an inverted Swarm Spawner directly atop the front Basic cannon to stream Swarm Drones forward while firing bullets ahead and dropping defensive traps behind.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['trapguard', 'cruiser'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    unlimitedDrones: true,
    manualDroneSpawn: true,
    maxDrones: 48,
    statLabelOverrides: {
      shellSpeed: 'Weapon Speed',
      shellPenetration: 'Weapon Penetration',
      shellDamage: 'Weapon Damage',
      reloadSpeed: 'Weapon Reload'
    },
    droneOptions: {
      passiveForwardDrift: true
    },
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 48,
          frontWidth: 20,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1
        },

        {
          damage: 0.95,
          penetration: 1.0,
          bulletSpeed: 1.0,
          bulletSize: 1.0,
          reload: 1.0,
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
          refillSpeed: 1.35
        }
      ),

      createBarrelTurret(
        {
          width: 19,
          length: 34,
          frontWidth: 12,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          isAutoDrone: false
        },

        {
          damage: 0.18,
          penetration: 0.85,
          bulletSpeed: 1.45,
          bulletSize: 0.62,
          reload: 0.48,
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
          maxDrones: 48,
          isAutoDrone: false,
          manualDroneSpawn: true,
          droneLifetimePenScale: 0.16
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

  incarcerator: {
    name: 'Incarcerator',
    desc: 'Trap Guard evolution seating a compact inner cannon inside the rear Trap launcher to fire rear harassing rounds alongside defensive traps while keeping a front Basic cannon.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['pen', 'trapguard', 'trapper'],
    shopCost: 11000,
    cameraZoom: 0.78,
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
          yOffset: 0,
          layer: 0
        },

        {
          damage: 1.05,
          penetration: 1.05,
          bulletSpeed: 1.05,
          bulletSize: 1.0,
          reload: 0.96,
          spread: 1.0,
          recoil: 0.9,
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
          refillSpeed: 1.35
        }
      ),

      createBarrelTurret(
        {
          width: 18,
          length: 50,
          frontWidth: 18,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          layer: -1
        },

        {
          damage: 0.45,
          penetration: 0.85,
          bulletSpeed: 1.15,
          bulletSize: 0.72,
          reload: 0.75,
          spread: 1.2,
          recoil: 0.25,
          knockback: 0.7,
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
          overheatLockoutTime: 2.0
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

  mechguard: {
    name: 'Mech Guard',
    desc: 'Trap Guard evolution upgrading the rear launcher to deploy 3-pointed Mech Traps crowned with autonomous Auto Turrets that track and fire on nearby threats.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['mech', 'trapguard', 'trapper'],
    shopCost: 11000,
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
          yOffset: 0,
          layer: 0
        },

        {
          damage: 1.05,
          penetration: 1.05,
          bulletSpeed: 1.05,
          bulletSize: 1.0,
          reload: 0.96,
          spread: 1.0,
          recoil: 0.95,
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
          refillSpeed: 1.35
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 36,
          frontWidth: 20,
          angleOffset: 180,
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
          reload: 0.85,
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
          width: 28,
          length: 30,
          frontWidth: 28,
          angleOffset: 180,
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
          reload: 0.85,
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
          width: 20,
          length: 14,
          frontWidth: 40,
          angleOffset: 180,
          xOffset: 35,
          yOffset: 0,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },

        {
          damage: 1.25,
          penetration: 4.0,
          bulletSpeed: 2.15,
          bulletSize: 1.45,
          reload: 0.85,
          spread: 1.4,
          recoil: 0.42,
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
          heatPerShot: 2.8,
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
    ]
  },

  tritrapguard: {
    name: 'Tri-Trap Guard',
    desc: 'Trap Guard and Tri-Trapper evolution pairing a forward Basic cannon with three Trapper launchers mounted to the left, right, and rear for broad defensive coverage.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['trapguard', 'tritrapper'],
    shopCost: 11000,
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
          damage: 1.05,
          penetration: 1.05,
          bulletSpeed: 1.05,
          bulletSize: 1.0,
          reload: 0.96,
          spread: 1.0,
          recoil: 0.65,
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
          refillSpeed: 1.35
        }
      ),

      ...[90, -90, 180].flatMap(angleOffset => [
        createBarrelTurret(
          {
            width: 20,
            length: 30,
            frontWidth: 20,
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
            reload: 0.82,
            spread: 1,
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
            width: 20,
            length: 14,
            frontWidth: 38,
            angleOffset,
            xOffset: 30,
            yOffset: 0,
            shootsBullet: true,
            playsRecoil: true
          },

          {
            damage: 1.15,
            penetration: 4.5,
            bulletSpeed: 2.2,
            bulletSize: 1.45,
            reload: 0.82,
            spread: 1.5,
            recoil: angleOffset === 180 ? 0.35 : 0,
            knockback: 1.2,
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
            heatPerShot: 2.3,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            isTrap: true
          }
        )
      ])
    ]
  },

  tripen: {
    name: 'Tri-Pen',
    desc: 'Tri-Trapper evolution seating a straight inner cannon inside each of its three 120-degree trap launchers, alternating three-way bullet volleys with dense defensive traps and nullified recoil.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['pen', 'tritrapper'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [0, 120, -120].flatMap(angleOffset => [
      createBarrelTurret(
        {
          width: 18,
          length: 50,
          frontWidth: 18,
          angleOffset,
          xOffset: 0,
          yOffset: 0,
          layer: -1
        },

        {
          damage: 0.48,
          penetration: 0.88,
          bulletSpeed: 1.15,
          bulletSize: 0.76,
          reload: 0.72,
          spread: 1.2,
          recoil: 0,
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
          heatPerShot: 1.4,
          coolRate: 16,
          overheatLockoutTime: 2.0
        }
      ),

      createBarrelTurret(
        {
          width: 20,
          length: 30,
          frontWidth: 20,
          angleOffset,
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
          reload: 0.65,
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
          angleOffset,
          xOffset: 30,
          yOffset: 0,
          layer: 0,
          shootsBullet: true,
          playsRecoil: true
        },

        {
          damage: 0.96,
          penetration: 4.5,
          bulletSpeed: 2.2,
          bulletSize: 1.45,
          reload: 0.65,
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
          heatPerShot: 2.15,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          isTrap: true
        }
      )
    ])
  },

  trimech: {
    name: 'Tri-Mech',
    desc: 'Tri-Trapper evolution upgrading all three 120-degree launchers to Mech Trappers that deploy 3-pointed traps crowned with autonomous Auto Turrets and nullified recoil.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['mech', 'tritrapper'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [0, 120, -120].flatMap(angleOffset => [
      createBarrelTurret(
        {
          width: 20,
          length: 36,
          frontWidth: 20,
          angleOffset,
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
          reload: 0.80,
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
          width: 28,
          length: 30,
          frontWidth: 28,
          angleOffset,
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
          reload: 0.80,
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
          width: 20,
          length: 14,
          frontWidth: 40,
          angleOffset,
          xOffset: 35,
          yOffset: 0,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 5,
          barrelRecoilDecay: 20
        },

        {
          damage: 0.90,
          penetration: 3.4,
          bulletSpeed: 2.1,
          bulletSize: 1.38,
          reload: 0.80,
          spread: 1.4,
          recoil: 0,
          knockback: 1.15,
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
          heatPerShot: 2.2,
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
            damage: 0.20,
            penetration: 0.28,
            bulletSpeed: 0.90,
            bulletRadius: 4.2,
            fireRateTicks: 90,
            lifetime: 1.2
          }
        }
      )
    ])
  },

  prodigy: {
    name: 'Prodigy',
    desc: 'Tri-Trapper and Underseer hexagonal evolution alternating three Trapper launchers with three Necromancer Square Drone Spawners that deploy starter Square Drones and convert neutral Squares into controllable drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['tritrapper', 'underseer'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 6,
    bodyAngleOffset: Math.PI / 6,
    radiusMultiplier: 1.12,
    isDroneClass: true,
    infectSquares: true,
    sequentialDroneSpawn: true,
    starterDroneCap: 3,
    maxDronesByReloadPoint: [15, 18, 20, 22, 24, 25, 26, 28, 29, 30],
    dronesPerReloadPoint: 1,
    maxDrones: 15,
    droneProfile: {
      shape: 'polygon',
      sides: 4,
      angleOffset: Math.PI / 4,
      sizeMultiplier: 1.0,
      speedMultiplier: 1.0,
      damage: 1.55,
      penetration: 1.4,
      bulletSpeed: 0.78,
      radius: 15
    },
    statLabelOverrides: {
      shellSpeed: 'Weapon Speed',
      shellPenetration: 'Weapon Penetration',
      shellDamage: 'Weapon Damage',
      reloadSpeed: 'Reload / Max Drones'
    },
    turrets: [
      ...[0, 120, -120].flatMap(angleOffset => [
        createBarrelTurret(
          {
            width: 18,
            length: 30,
            frontWidth: 18,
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
            reload: 0.72,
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
            width: 18,
            length: 13,
            frontWidth: 34,
            angleOffset,
            xOffset: 30,
            yOffset: 0,
            shootsBullet: true,
            playsRecoil: true
          },

          {
            damage: 0.96,
            penetration: 4.4,
            bulletSpeed: 2.2,
            bulletSize: 1.4,
            reload: 0.72,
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
            heatPerShot: 2.1,
            coolRate: 16,
            overheatLockoutTime: 2.0,
            isTrap: true
          }
        )
      ]),
      ...[60, 180, -60].map(angleOffset =>
        createBarrelTurret(
          {
            width: 18,
            length: 33,
            frontWidth: 28,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            shootsBullet: false,
            playsRecoil: false,
            isNecroSpawner: true
          },

          {
            damage: 1.55,
            penetration: 1.4,
            bulletSpeed: 0.78,
            bulletSize: 1.2,
            reload: 1.8,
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
    ]
  },

  captain: {
    name: 'Captain',
    desc: 'Overseer and Spawner hybrid mounting two opposing grooved Minion Spawners that deploy and command up to 6 armed Minions from both flanks.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['overseer', 'spawner'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.96,
    isDroneClass: true,
    isFactoryClass: true,
    maxDrones: 6,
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
      damage: 0.36,
      penetration: 0.36,
      bulletSpeed: 1.20,
      fireRateTicks: 80,
      radius: 5.8,
      lifetime: 1.35
    },
    turrets: [90, -90].flatMap(angleOffset => [
      // Recessed middle neck (Minion Spawner)
      createBarrelTurret(
        {
          width: 31,
          length: 41.5,
          frontWidth: 31,
          angleOffset,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          bulletRadius: 12.0
        },
        {
          damage: 0.60,
          penetration: 3.4,
          bulletSpeed: 0.68,
          bulletSize: 1.0,
          reload: 2.2,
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
      // Wide base collar emerging cleanly past chassis circle
      createBarrelTurret(
        {
          width: 38,
          length: 31.5,
          frontWidth: 38,
          angleOffset,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          layer: -1
        }
      ),
      // Thin outer muzzle collar
      createBarrelTurret(
        {
          width: 38,
          length: 5,
          frontWidth: 38,
          angleOffset,
          xOffset: 36.5,
          yOffset: 0,
          shootsBullet: false,
          layer: -1
        }
      )
    ])
  },

  productionist: {
    name: 'Productionist',
    desc: 'Cruiser and Spawner hybrid mounting two small side-by-side grooved Minion Spawners on the front that deploy and command up to 8 smaller, agile armed Minions.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['cruiser', 'spawner'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.96,
    isDroneClass: true,
    isFactoryClass: true,
    maxDrones: 8,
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
        turnSpeed: 11.5
      }
    },
    minionBulletProfile: {
      shape: 'circle',
      sides: 0,
      angleOffset: 0,
      spinSpeed: 0,
      damage: 0.25,
      penetration: 0.26,
      bulletSpeed: 1.28,
      fireRateTicks: 75,
      radius: 4.5,
      lifetime: 1.25
    },
    turrets: [
      // Twin recessed inner necks (Small Minion Spawners)
      ...[-11.5, 11.5].map((yOffset, idx) =>
        createBarrelTurret(
          {
            width: 18,
            length: 41,
            frontWidth: 18,
            angleOffset: 0,
            xOffset: 0,
            yOffset,
            layer: -2,
            bulletRadius: 9.2
          },
          {
            damage: 0.36,
            penetration: 1.9,
            bulletSpeed: 0.74,
            bulletSize: 1.0,
            reload: 2.8,
            spread: 0.12,
            recoil: 0,
            knockback: 0.85,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 9999,
            fireDelay: idx * 0.5
          },
          {
            type: 'DRONE_SPAWNER',
            maxDrones: 8
          }
        )
      ),
      // Twin side-by-side base collars clearing chassis circle cleanly
      ...[-11.5, 11.5].map(yOffset =>
        createBarrelTurret(
          {
            width: 23,
            length: 31,
            frontWidth: 23,
            angleOffset: 0,
            xOffset: 0,
            yOffset,
            shootsBullet: false,
            layer: -1
          }
        )
      ),
      // Twin thin outer muzzle collars flush with wide base edges
      ...[-11.5, 11.5].map(yOffset =>
        createBarrelTurret(
          {
            width: 23,
            length: 5,
            frontWidth: 23,
            angleOffset: 0,
            xOffset: 36,
            yOffset,
            shootsBullet: false,
            layer: -1
          }
        )
      )
    ]
  },

  baltimore: {
    name: 'Baltimore',
    desc: 'Cruiser evolution widening both parallel front Swarm Spawners into heavier chutes that launch larger, tougher, harder-hitting Swarm Drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['cruiser'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.98,
    isDroneClass: true,
    unlimitedDrones: true,
    manualDroneSpawn: true,
    maxDrones: 56,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    droneOptions: {
      passiveForwardDrift: true
    },
    turrets: [-11.2, 11.2].map((yOffset, idx) =>
      createBarrelTurret(
        {
          width: 22,
          length: 39,
          frontWidth: 18,
          angleOffset: 0,
          xOffset: 0,
          yOffset,
          isAutoDrone: false
        },
        {
          damage: 0.28,
          penetration: 1.25,
          bulletSpeed: 1.32,
          bulletSize: 0.84,
          reload: 0.56,
          spread: 0.22,
          recoil: 0,
          knockback: 0.7,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.75,
          fireDelay: idx * 0.5
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 56,
          isAutoDrone: false,
          manualDroneSpawn: true,
          droneLifetimePenScale: 0.18
        }
      )
    )
  },

  hangar: {
    name: 'Hangar',
    desc: 'Spawner and Cruiser hybrid pairing a central grooved Minion Spawner maintaining up to 4 armed Minions with two flanking Swarm Spawners streaming rapid Swarm Drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['spawner', 'cruiser'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.96,
    isDroneClass: true,
    isFactoryClass: true,
    unlimitedDrones: true,
    maxDrones: 40,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    minionBulletProfile: {
      shape: 'circle',
      sides: 0,
      angleOffset: 0,
      spinSpeed: 0,
      damage: 0.34,
      penetration: 0.34,
      bulletSpeed: 1.20,
      fireRateTicks: 80,
      radius: 5.6,
      lifetime: 1.35
    },
    turrets: [
      // Flanking left and right Swarm Spawners aligned flush with central base collar
      ...[-15.5, 15.5].map((yOffset, idx) =>
        createBarrelTurret(
          {
            width: 17,
            length: 31,
            frontWidth: 11,
            angleOffset: 0,
            xOffset: 0,
            yOffset,
            layer: -3,
            isAutoDrone: false
          },
          {
            damage: 0.17,
            penetration: 0.82,
            bulletSpeed: 1.44,
            bulletSize: 0.60,
            reload: 0.52,
            spread: 0.24,
            recoil: 0,
            knockback: 0.5,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 1.45,
            fireDelay: idx * 0.5
          },
          {
            type: 'DRONE_SPAWNER',
            maxDrones: 40,
            maxDronesForType: 36,
            droneGroup: 'swarm',
            isAutoDrone: false,
            manualDroneSpawn: true,
            droneLifetimePenScale: 0.16,
            droneOptions: {
              isMinion: false,
              shape: 'polygon',
              sides: 3,
              passiveForwardDrift: true
            }
          }
        )
      ),
      // Central recessed inner neck (Minion Spawner)
      createBarrelTurret(
        {
          width: 25,
          length: 41.5,
          frontWidth: 25,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          bulletRadius: 11.8
        },
        {
          damage: 0.55,
          penetration: 3.0,
          bulletSpeed: 0.67,
          bulletSize: 1.0,
          reload: 3.6,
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
          maxDrones: 40,
          maxDronesForType: 4,
          droneGroup: 'minion',
          manualDroneSpawn: false,
          droneOptions: {
            isMinion: true,
            shape: 'circle',
            sides: 0,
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
          }
        }
      ),
      // Central base collar
      createBarrelTurret(
        {
          width: 32,
          length: 31.5,
          frontWidth: 32,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          layer: -1
        }
      ),
      // Central thin outer muzzle collar
      createBarrelTurret(
        {
          width: 32,
          length: 5,
          frontWidth: 32,
          angleOffset: 0,
          xOffset: 36.5,
          yOffset: 0,
          shootsBullet: false,
          layer: -1
        }
      )
    ]
  },

  cruiserdrive: {
    name: 'Cruiserdrive',
    desc: 'Cruiser and Directordrive hybrid bearing a centered forward-pointing triangle emblem whose twin front Swarm Spawners stream rapid Swarm Drones topped with miniature autonomous Sentry Auto Turrets.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['cruiser', 'directordrive'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    unlimitedDrones: true,
    manualDroneSpawn: true,
    maxDrones: 54,
    bodyEmblem: {
      type: 'polygon',
      sides: 3,
      sizeRatio: 0.65,
      angleOffset: 0,
      color: '#999999',
      stroke: '#727272'
    },
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    droneProfile: {
      shape: 'polygon',
      sides: 3,
      angleOffset: 0,
      sizeMultiplier: 1.0,
      speedMultiplier: 1.0,
      passiveForwardDrift: true,
      turret: {
        isAutoTurret: true,
        uncontrolled: true,
        hideMount: false,
        layer: 1,
        mountRadiusScale: 0.44,
        widthScale: 0.50,
        frontWidthScale: 0.50,
        lengthScale: 1.0,
        angleOffset: 0,
        recoilDistance: 2.5,
        maxRecoilRatio: 0.22,
        shotKick: 2.5,
        turnSpeed: 10.0,
        autoRange: 380,
        autoFov: 360,
        strokeWidth: 2.0
      }
    },
    minionBulletProfile: {
      shape: 'circle',
      sides: 0,
      angleOffset: 0,
      spinSpeed: 0,
      damage: 0.15,
      penetration: 0.24,
      bulletSpeed: 1.25,
      fireRateTicks: 70,
      radius: 3.4,
      lifetime: 1.05
    },
    turrets: [-11, 11].map((yOffset, idx) =>
      createBarrelTurret(
        {
          width: 21,
          length: 38,
          frontWidth: 13,
          angleOffset: 0,
          xOffset: 0,
          yOffset,
          isAutoDrone: false
        },
        {
          damage: 0.17,
          penetration: 0.85,
          bulletSpeed: 1.40,
          bulletSize: 0.72,
          reload: 0.50,
          spread: 0.24,
          recoil: 0,
          knockback: 0.5,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.85,
          fireDelay: idx * 0.5
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 54,
          isAutoDrone: false,
          manualDroneSpawn: true,
          droneLifetimePenScale: 0.16
        }
      )
    )
  },

  megaspawner: {
    name: 'Mega Spawner',
    desc: 'Spawner evolution with an enlarged heavy grooved bay deploying up to 4 tougher Minions armed with Pounder cannons firing large, high-impact shells.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['spawner'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.94,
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
      speedMultiplier: 1.28,
      turret: {
        sizeMultiplier: 1.0,
        widthScale: 1.14,
        frontWidthScale: 1.14,
        lengthScale: 1.82,
        angleOffset: 0,
        recoilDistance: 7,
        maxRecoilRatio: 0.36,
        shotKick: 22,
        turnSpeed: 9.5
      }
    },
    minionBulletProfile: {
      shape: 'circle',
      sides: 0,
      angleOffset: 0,
      spinSpeed: 0,
      damage: 0.80,
      penetration: 0.72,
      bulletSpeed: 0.96,
      fireRateTicks: 108,
      radius: 9.2,
      lifetime: 1.65
    },
    turrets: [
      createBarrelTurret(
        {
          width: 37,
          length: 42,
          frontWidth: 37,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          bulletRadius: 15.5
        },
        {
          damage: 0.88,
          penetration: 4.8,
          bulletSpeed: 0.65,
          bulletSize: 1.0,
          reload: 1.65,
          spread: 0,
          recoil: 0,
          knockback: 1.2,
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
      createBarrelTurret(
        {
          width: 45,
          length: 32,
          frontWidth: 45,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          layer: -1
        }
      ),
      createBarrelTurret(
        {
          width: 45,
          length: 5,
          frontWidth: 45,
          angleOffset: 0,
          xOffset: 37,
          yOffset: 0,
          shootsBullet: false,
          layer: -1
        }
      )
    ]
  },

  spawnerdrive: {
    name: 'Spawnerdrive',
    desc: 'Spawner and Directordrive evolution bearing a centered Drive square emblem whose 5 controllable armed Minions each mount an additional uncontrolled Sentry Auto Turret.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['spawner', 'directordrive'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.95,
    isDroneClass: true,
    isFactoryClass: true,
    maxDrones: 5,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    bodyEmblem: {
      type: 'polygon',
      sides: 4,
      sizeRatio: 0.56,
      angleOffset: 45,
      color: '#999999',
      stroke: '#727272'
    },
    droneProfile: {
      shape: 'circle',
      sides: 0,
      angleOffset: 0,
      sizeMultiplier: 1.0,
      speedMultiplier: 1.36,
      turrets: [
        {
          sizeMultiplier: 1.0,
          widthScale: 0.82,
          frontWidthScale: 0.82,
          lengthScale: 1.75,
          angleOffset: 0,
          turnSpeed: 10.5,
          layer: -1
        },
        {
          isAutoTurret: true,
          uncontrolled: true,
          hideMount: false,
          layer: 1,
          mountRadiusScale: 0.42,
          widthScale: 0.48,
          frontWidthScale: 0.48,
          lengthScale: 1.05,
          angleOffset: 0,
          recoilDistance: 3,
          maxRecoilRatio: 0.22,
          shotKick: 3,
          turnSpeed: 9.5,
          autoRange: 460,
          autoFov: 360,
          strokeWidth: 2.3,
          damage: 0.62,
          penetration: 0.70,
          bulletSpeed: 0.85,
          bulletSize: 0.72,
          reload: 1.1
        }
      ]
    },
    minionBulletProfile: {
      shape: 'circle',
      sides: 0,
      angleOffset: 0,
      spinSpeed: 0,
      damage: 0.36,
      penetration: 0.36,
      bulletSpeed: 1.20,
      fireRateTicks: 80,
      radius: 5.8,
      lifetime: 1.35
    },
    turrets: [
      createBarrelTurret(
        {
          width: 31,
          length: 41.5,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          bulletRadius: 12.6
        },
        {
          damage: 0.65,
          penetration: 3.6,
          bulletSpeed: 0.70,
          bulletSize: 1.0,
          reload: 1.45,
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
          maxDrones: 5
        }
      ),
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

  laborer: {
    name: 'Laborer',
    desc: 'Spawner evolution with a flared stealth-tuned fabrication bay deploying up to 6 armed Minions that hold position when idle and fade to invisibility while stationary.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['spawner'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.96,
    isDroneClass: true,
    isFactoryClass: true,
    maxDrones: 6,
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
      holdPositionWhenIdle: true,
      stealth: {
        fadeInTime: 2.0,
        fadeOutTime: 0.25,
        minAlpha: 0.04,
        speedThreshold: 14,
        damageRevealBump: 0.85,
        shotRevealBump: 0.55
      },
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
      damage: 0.38,
      penetration: 0.38,
      bulletSpeed: 1.22,
      fireRateTicks: 80,
      radius: 6.0,
      lifetime: 1.35
    },
    turrets: [
      createBarrelTurret(
        {
          width: 22,
          length: 41,
          frontWidth: 34,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          bulletRadius: 12.5
        },
        {
          damage: 0.65,
          penetration: 3.8,
          bulletSpeed: 0.70,
          bulletSize: 1.0,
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
          maxDrones: 6
        }
      ),
      createBarrelTurret(
        {
          width: 45,
          length: 31,
          frontWidth: 30,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          layer: -1
        }
      ),
      createBarrelTurret(
        {
          width: 30,
          length: 5,
          frontWidth: 35,
          angleOffset: 0,
          xOffset: 31,
          yOffset: 0,
          shootsBullet: false,
          layer: -1
        }
      ),
      createBarrelTurret(
        {
          width: 37,
          length: 5,
          frontWidth: 37,
          angleOffset: 0,
          xOffset: 36,
          yOffset: 0,
          shootsBullet: false,
          layer: -1
        }
      )
    ]
  },

  foundry: {
    name: 'Foundry',
    desc: 'Spawner evolution forging up to 6 heavy-plated Minions with increased Drone Health, stronger bullet damage, and higher bullet penetration in exchange for slower spawner and cannon reload.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['spawner'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.94,
    isDroneClass: true,
    isFactoryClass: true,
    maxDrones: 6,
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
      speedMultiplier: 1.32,
      turret: {
        sizeMultiplier: 1.0,
        widthScale: 0.90,
        frontWidthScale: 0.90,
        lengthScale: 1.80,
        angleOffset: 0,
        turnSpeed: 10.0
      }
    },
    minionBulletProfile: {
      shape: 'circle',
      sides: 0,
      angleOffset: 0,
      spinSpeed: 0,
      damage: 0.56,
      penetration: 0.56,
      bulletSpeed: 1.18,
      fireRateTicks: 112,
      radius: 6.8,
      lifetime: 1.45
    },
    turrets: [
      createBarrelTurret(
        {
          width: 33,
          length: 44,
          frontWidth: 33,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          bulletRadius: 13.5
        },
        {
          damage: 0.85,
          penetration: 5.4,
          bulletSpeed: 0.68,
          bulletSize: 1.0,
          reload: 2.15,
          spread: 0,
          recoil: 0,
          knockback: 1.1,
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
          width: 40,
          length: 34,
          frontWidth: 40,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          layer: -1
        }
      ),
      createBarrelTurret(
        {
          width: 40,
          length: 5,
          frontWidth: 40,
          angleOffset: 0,
          xOffset: 39,
          yOffset: 0,
          shootsBullet: false,
          layer: -1
        }
      )
    ]
  },

  guster: {
    name: 'Guster',
    desc: 'Directordrive evolution replacing its drones\' standard Auto Turrets with twin-chute Overseer Auto Turrets that aim toward nearby targets and launch homing Swarm Drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['directordrive'],
    shopCost: 11000,
    cameraZoom: 0.80,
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
      color: '#999999',
      stroke: '#727272',
      layers: [
        {
          type: 'trapezoid',
          angleOffset: 90,
          xOffsetRatio: 0.34,
          lengthRatio: 0.25,
          widthRatio: 0.44,
          frontWidthRatio: 0.28
        },
        {
          type: 'trapezoid',
          angleOffset: -90,
          xOffsetRatio: 0.34,
          lengthRatio: 0.25,
          widthRatio: 0.44,
          frontWidthRatio: 0.28
        },
        {
          type: 'polygon',
          sides: 4,
          sizeRatio: 0.58,
          angleOffset: 45
        }
      ]
    },
    droneProfile: {
      shape: 'polygon',
      sides: 3,
      angleOffset: 0,
      sizeMultiplier: 1.0,
      speedMultiplier: 1.0,
      turrets: [0, Math.PI].map((angleOffset, idx) => ({
        isAutoTurret: true,
        uncontrolled: true,
        autoGroup: 'overseerTurret',
        hideMount: idx === 0,
        layer: 1,
        mountRadiusScale: 0.42,
        widthScale: 0.66,
        frontWidthScale: 0.46,
        lengthScale: 0.92,
        angleOffset,
        recoilDistance: 2.5,
        maxRecoilRatio: 0.20,
        shotKick: 1.5,
        turnSpeed: 9.5,
        autoRange: 480,
        autoFov: 360,
        strokeWidth: 2.2,
        spread: 0.22,
        fireDelay: idx * 0.5
      }))
    },
    minionBulletProfile: {
      shape: 'polygon',
      sides: 3,
      angleOffset: 0,
      spinSpeed: 0,
      damage: 0.22,
      penetration: 0.30,
      bulletSpeed: 1.18,
      fireRateTicks: 105,
      radius: 4.8,
      lifetime: 1.65,
      isHoming: true,
      homingRange: 520,
      homingTurnSpeed: 6.8,
      homingDelay: 0.05,
      strokeWidth: 2.2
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
          damage: 0.70,
          penetration: 1.95,
          bulletSpeed: 0.78,
          bulletSize: 1.2,
          reload: 2.65,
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

  brisker: {
    name: 'Brisker',
    desc: 'Doper evolution tuning the center accelerator needle for maximum propulsion, launching up to 6 ultra-fast, low-inertia drones with sharper steering and quicker replenishment.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['doper'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.94,
    isDroneClass: true,
    maxDrones: 6,
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage'
    },
    droneProfile: {
      shape: 'polygon',
      sides: 3,
      angleOffset: 0,
      sizeMultiplier: 1.0,
      speedMultiplier: 1.0,
      drag: 11.5,
      turnSpeed: 7.4
    },
    turrets: [
      createBarrelTurret(
        {
          width: 20,
          length: 36,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2
        },
        {
          damage: 0.66,
          penetration: 1.75,
          bulletSpeed: 1.35,
          bulletSize: 1.2,
          reload: 2.2,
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
          width: 20,
          length: 43,
          frontWidth: 5,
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

  dopeseer: {
    name: 'Dopeseer',
    desc: 'Doper and Overseer evolution pairing two opposing needle-fitted spawners to deploy and command up to 8 high-speed controllable drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['doper', 'overseer'],
    shopCost: 11000,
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
      ...[90, -90].map(angleOffset =>
        createBarrelTurret(
          {
            width: 20,
            length: 35,
            frontWidth: 37,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: -2
          },
          {
            damage: 0.66,
            penetration: 1.85,
            bulletSpeed: 1.12,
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
            maxDrones: 8
          }
        )
      ),
      ...[90, -90].map(angleOffset =>
        createBarrelTurret(
          {
            width: 24,
            length: 39,
            frontWidth: 7,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            shootsBullet: false,
            playsRecoil: true,
            layer: -1
          }
        )
      )
    ]
  },

  mosey: {
    name: 'Mosey',
    desc: 'Doper and Cruiser evolution fitting a tapered accelerator needle down each of its twin parallel front Swarm Spawners to stream much faster Swarm Drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['doper', 'cruiser'],
    shopCost: 11000,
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
      ...[-11, 11].map((yOffset, idx) =>
        createBarrelTurret(
          {
            width: 21,
            length: 38,
            frontWidth: 13,
            angleOffset: 0,
            xOffset: 0,
            yOffset,
            isAutoDrone: false,
            layer: -2
          },
          {
            damage: 0.17,
            penetration: 0.80,
            bulletSpeed: 1.88,
            bulletSize: 0.62,
            reload: 0.44,
            spread: 0.22,
            recoil: 0,
            knockback: 0.5,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 1.45,
            fireDelay: idx * 0.5
          },
          {
            type: 'DRONE_SPAWNER',
            maxDrones: 72,
            isAutoDrone: false,
            manualDroneSpawn: true,
            droneLifetimePenScale: 0.16
          }
        )
      ),
      ...[-11, 11].map(yOffset =>
        createBarrelTurret(
          {
            width: 12,
            length: 41,
            frontWidth: 6.5,
            angleOffset: 0,
            xOffset: 0,
            yOffset,
            shootsBullet: false,
            playsRecoil: true,
            layer: -1
          }
        )
      )
    ]
  },

  issuer: {
    name: 'Issuer',
    desc: 'Doper and Spawner evolution fitting Doper\'s center accelerator needle onto a grooved Minion bay to deploy up to 6 faster, more agile armed Minions.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['doper', 'spawner'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    speedMultiplier: 0.96,
    isDroneClass: true,
    isFactoryClass: true,
    maxDrones: 6,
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
      speedMultiplier: 1.58,
      turret: {
        sizeMultiplier: 1.0,
        widthScale: 0.82,
        frontWidthScale: 0.82,
        lengthScale: 1.75,
        angleOffset: 0,
        turnSpeed: 11.5
      }
    },
    minionBulletProfile: {
      shape: 'circle',
      sides: 0,
      angleOffset: 0,
      spinSpeed: 0,
      damage: 0.36,
      penetration: 0.36,
      bulletSpeed: 1.32,
      fireRateTicks: 78,
      radius: 5.8,
      lifetime: 1.35
    },
    turrets: [
      createBarrelTurret(
        {
          width: 31,
          length: 41.5,
          frontWidth: 31,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -3,
          bulletRadius: 12.2
        },
        {
          damage: 0.62,
          penetration: 3.5,
          bulletSpeed: 0.94,
          bulletSize: 1.0,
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
          maxDrones: 6
        }
      ),
      createBarrelTurret(
        {
          width: 38,
          length: 31.5,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          shootsBullet: false,
          layer: -2
        }
      ),
      createBarrelTurret(
        {
          width: 38,
          length: 5,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 36.5,
          yOffset: 0,
          shootsBullet: false,
          layer: -2
        }
      ),
      createBarrelTurret(
        {
          width: 22,
          length: 44.5,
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

  junkie: {
    name: 'Junkie',
    desc: 'Doper and Honcho evolution fitting an enlarged accelerator needle down its oversized front bay to launch up to 3 noticeably faster giant super-drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['doper', 'honcho'],
    shopCost: 11000,
    cameraZoom: 0.78,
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
          layer: -2,
          bulletRadius: 30
        },
        {
          damage: 3.5,
          penetration: 13.0,
          bulletSpeed: 0.82,
          bulletSize: 1.0,
          reload: 3.6,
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
      ),
      createBarrelTurret(
        {
          width: 32,
          length: 43,
          frontWidth: 10,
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

  overdose: {
    name: 'Overdose',
    desc: 'Doper and Underseer evolution mounting two opposing needle-fitted Square spawners on a square hull; deploys up to 4 starter Square Drones and converts neutral Squares into much faster controllable drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['doper', 'underseer'],
    shopCost: 11000,
    cameraZoom: 0.79,
    sides: 4,
    bodyAngleOffset: Math.PI / 4,
    radiusMultiplier: 1.25,
    isDroneClass: true,
    infectSquares: true,
    starterDroneCap: 4,
    maxDronesByReloadPoint: [20, 23, 25, 27, 29, 31, 33, 35, 37, 39],
    dronesPerReloadPoint: 1,
    maxDrones: 20,
    droneProfile: {
      shape: 'polygon',
      sides: 4,
      angleOffset: Math.PI / 4,
      sizeMultiplier: 1.0,
      speedMultiplier: 1.0,
      damage: 1.62,
      penetration: 1.40,
      bulletSpeed: 1.06,
      radius: 15
    },
    statLabelOverrides: {
      shellSpeed: 'Drone Speed',
      shellPenetration: 'Drone Health',
      shellDamage: 'Drone Damage',
      reloadSpeed: 'Drone Count'
    },
    turrets: [
      ...[90, -90].map(angleOffset =>
        createBarrelTurret(
          {
            width: 22,
            length: 28,
            frontWidth: 35,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            shootsBullet: false,
            playsRecoil: false,
            isNecroSpawner: true,
            layer: -2
          },
          {
            damage: 1.62,
            penetration: 1.40,
            bulletSpeed: 1.06,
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
      ),
      ...[90, -90].map(angleOffset =>
        createBarrelTurret(
          {
            width: 22,
            length: 31.5,
            frontWidth: 7,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            shootsBullet: false,
            playsRecoil: false,
            layer: -1
          }
        )
      )
    ]
  },

  doperdrive: {
    name: 'Doperdrive',
    desc: 'Doper and Directordrive evolution bearing a centered Drive square emblem and needle-fitted spawner whose 6 faster controllable drones each mount an uncontrolled Sentry Auto Turret.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['doper', 'directordrive'],
    shopCost: 11000,
    cameraZoom: 0.80,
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
      bulletSpeed: 0.90,
      fireRateTicks: 82,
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
          yOffset: 0,
          layer: -2
        },
        {
          damage: 0.65,
          penetration: 1.80,
          bulletSpeed: 1.10,
          bulletSize: 1.2,
          reload: 2.65,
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

  autodoper: {
    name: 'Auto-Doper',
    desc: 'Doper crowned with an uncontrolled, free-rotating top Auto Turret that clears nearby shapes and pressures flankers while commanding up to 6 high-speed controllable drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['doper'],
    shopCost: 11000,
    cameraZoom: 0.80,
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
          damage: 0.66,
          penetration: 1.85,
          bulletSpeed: 1.10,
          bulletSize: 1.2,
          reload: 2.6,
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

  autodestroyer: {
    name: 'Auto-Destroyer',
    desc: 'Destroyer crowned with an uncontrolled, free-rotating top Auto Turret that clears nearby shapes and pressures flankers while keeping full Destroyer heavy-shell power.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['destroyer'],
    shopCost: 11000,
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
          damage: 0.36,
          penetration: 0.88,
          bulletSpeed: 1.18,
          bulletSize: 0.90,
          reload: 0.88,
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
          heatPerShot: 1.0,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 780
        }
      )
    ]
  },

  hurler: {
    name: 'Hurler',
    desc: 'Destroyer evolution stacking a protruding heavy bore inside a wide Destroyer sleeve to fire a punishing two-shell heavy burst with strong combined recoil.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['destroyer'],
    shopCost: 11000,
    cameraZoom: 0.78,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 30,
          length: 50,
          frontWidth: 30,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          barrelRecoilAmount: 10,
          barrelRecoilDecay: 14
        },
        {
          damage: 1.75,
          penetration: 1.65,
          bulletSpeed: 0.72,
          bulletSize: 0.88,
          reload: 2.1,
          spread: 0.35,
          recoil: 2.1,
          knockback: 1.65,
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
          refillSpeed: 1.15
        }
      ),
      createBarrelTurret(
        {
          width: 40,
          length: 44,
          frontWidth: 40,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          barrelRecoilAmount: 13,
          barrelRecoilDecay: 13
        },
        {
          damage: 2.55,
          penetration: 2.15,
          bulletSpeed: 0.68,
          bulletSize: 1.08,
          reload: 2.1,
          spread: 0.15,
          recoil: 3.4,
          knockback: 2.2,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 4.0,
          fireDelay: 0.06,
          bulletShape: 'circle',
          bulletSides: 0,
          bulletInnerRadius: 0.45,
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 2,
          refillSpeed: 1.15
        }
      )
    ]
  },

  slinker: {
    name: 'Slinker',
    desc: 'Tapered stealth Destroyer that fades to invisibility even while moving like Stalker, revealing itself when loosing a heavy Destroyer shell or taking damage.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['destroyer'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    stealth: {
      fadeInTime: 2.2,
      fadeOutTime: 0.4,
      minAlpha: 0.06,
      shotRevealBump: 0.75,
      damageRevealBump: 0.65
    },
    turrets: [
      createBarrelTurret(
        {
          width: 48,
          length: 47,
          frontWidth: 34,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          barrelRecoilAmount: 12,
          barrelRecoilDecay: 14
        },
        {
          damage: 3.1,
          penetration: 2.15,
          bulletSpeed: 0.76,
          bulletSize: 0.80,
          reload: 1.65,
          spread: 0.18,
          recoil: 4.5,
          knockback: 2.1,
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
          refillSpeed: 1.20
        }
      )
    ]
  },

  stall: {
    name: 'Stall',
    desc: 'Builder evolution pairing a flared Builder Set Trap nozzle with a protruding inner block barrel to fire a quick stacked two-block burst.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['pen', 'builder'],
    shopCost: 11000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      createBarrelTurret(
        {
          width: 27,
          length: 46.5,
          frontWidth: 27,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          barrelRecoilAmount: 8.5,
          barrelRecoilDecay: 18,
          bulletRadius: 10.4
        },
        {
          damage: 1.45,
          penetration: 5.2,
          bulletSpeed: 0.86,
          bulletSize: 1.05,
          reload: 1.45,
          spread: 0.35,
          recoil: 0.40,
          knockback: 1.2,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 26,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 4,
          bulletInnerRadius: 0.58,
          bulletAngleOffset: Math.PI / 4
        },
        {
          type: 'READY_RACK',
          maxRack: 3,
          refillSpeed: 1.0,
          isTrap: true,
          isSetTrap: true,
          setTrapClingDuration: 2.2,
          setTrapMaxRange: 750
        }
      ),
      createBarrelTurret(
        {
          width: 28,
          length: 33,
          frontWidth: 28,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 8.5,
          barrelRecoilDecay: 18
        },
        {
          reload: 1.45
        }
      ),
      createBarrelTurret(
        {
          width: 28,
          length: 8,
          frontWidth: 38,
          angleOffset: 0,
          xOffset: 33,
          yOffset: 0,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 8.5,
          barrelRecoilDecay: 18
        },
        {
          damage: 1.85,
          penetration: 7.0,
          bulletSpeed: 0.80,
          bulletSize: 1.2,
          reload: 1.45,
          spread: 0.30,
          recoil: 0.55,
          knockback: 1.3,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 28,
          fireDelay: 0.12,
          bulletShape: 'trap',
          bulletSides: 4,
          bulletInnerRadius: 0.58,
          bulletAngleOffset: Math.PI / 4
        },
        {
          type: 'READY_RACK',
          maxRack: 3,
          refillSpeed: 1.0,
          isTrap: true,
          isSetTrap: true,
          setTrapClingDuration: 2.2,
          setTrapMaxRange: 750
        }
      )
    ]
  },

  fashioner: {
    name: 'Fashioner',
    desc: 'Builder evolution pairing a full front Set Trap (Block) launcher with a rear Hybrid-style spawner maintaining 2 autonomous, uncontrollable drones.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['builder'],
    shopCost: 11000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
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
          reload: 1.15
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
          damage: 0.45,
          penetration: 1.5,
          bulletSpeed: 0.95,
          bulletSize: 1.0,
          reload: 3.6,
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

  charger: {
    name: 'Charger',
    desc: 'Builder evolution firing pentagon-core Square Set Traps that burst into a short-range ring of 6 slightly smaller traps whenever they despawn or are destroyed.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['builder'],
    shopCost: 11000,
    cameraZoom: 0.75,
    sides: 0,
    radiusMultiplier: 1.0,
    turrets: [
      createBarrelTurret(
        {
          width: 29,
          length: 35,
          frontWidth: 29,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -2,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 18
        },
        {
          reload: 1.35
        }
      ),
      createBarrelTurret(
        {
          width: 29,
          length: 10,
          frontWidth: 39,
          angleOffset: 0,
          xOffset: 35,
          yOffset: 0,
          layer: -2,
          shootsBullet: true,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 18,
          bulletRadius: 12.6
        },
        {
          damage: 2.1,
          penetration: 7.5,
          bulletSpeed: 0.80,
          bulletSize: 1.25,
          reload: 1.35,
          spread: 0.30,
          recoil: 0.70,
          knockback: 1.35,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 22,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 4,
          bulletInnerRadius: 0.58,
          bulletAngleOffset: Math.PI / 4
        },
        {
          type: 'READY_RACK',
          maxRack: 4,
          refillSpeed: 0.92,
          isTrap: true,
          isSetTrap: true,
          setTrapClingDuration: 2.2,
          setTrapMaxRange: 760,
          bulletCenterProp: {
            shape: 'polygon',
            sides: 5,
            fillColor: '#999999',
            strokeColor: '#727272',
            baseRadius: 6.2,
            strokeWidth: 2.8
          },
          detonationProfile: {
            onExpire: true,
            onDestroy: true,
            scaleFromParent: true,
            anglesDeg: [0, 60, 120, 180, 240, 300],
            damage: 0.65,
            penetration: 0.62,
            bulletSpeed: 2.4,
            bulletSize: 0.74,
            lifetime: 10,
            isTrap: true,
            bulletShape: 'trap',
            bulletSides: 3,
            bulletInnerRadius: 0.42,
            drag: 4.5
          }
        }
      ),
      createBarrelTurret(
        {
          width: 24,
          length: 10,
          frontWidth: 6,
          angleOffset: 0,
          xOffset: 35,
          yOffset: 0,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true,
          barrelRecoilAmount: 9,
          barrelRecoilDecay: 18
        },
        {
          reload: 1.35
        }
      )
    ]
  },

  panzer3: {
    name: 'Stahlfuchs',
    desc: 'Tracked medium tank evolving from Luchs; drives with independent hull steering (W/S throttle, A/D pivot) beneath a chamfered central turret, rear cupola, spaced front mantlet, long centered main cannon, heat-managed coaxial MG on right-click or alt-fire, forward bow hull auto cannon, and extended Shift/Scope optics.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['pz38t'],
    shopCost: 11000,
    cameraZoom: 0.71,
    cameraScope: {
      distanceMultiplier: 1.25,
      maxDistance: 880
    },
    sides: 4,
    bodyAngleOffset: 0,
    customModel: 'panzer3',
    radiusMultiplier: 1.38,
    speedMultiplier: 0.83,
    turnSpeed: 1.36,
    damageResistance: 0.27,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'panzer3',
      hullTurnSpeed: 1.58,
      hullTurnAccel: 3.45,
      hullTurnDecel: 6.4,
      reverseSpeedMult: 0.65,
      forwardDrag: 3.45,
      lateralDrag: 13.5,
      brakeDrag: 7.5,
      neutralTurnMult: 1.0,
      mobileTurnSpeedMult: 1.18,
      treadGaugeFactor: 0.82
    },
    turrets: [
      // Primary: Long centered main cannon (muzzle tip at (18 + 30) / 25 = 1.92r)
      createBarrelTurret(
        {
          width: 7.0,
          length: 30,
          frontWidth: 5.4,
          angleOffset: 0,
          xOffset: 18,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 8.5,
          barrelRecoilDecay: 25,
          layer: 0
        },
        {
          damage: 4.4,
          penetration: 2.4,
          bulletSpeed: 2.28,
          bulletSize: 0.72,
          reload: 0.5,
          spread: 0.02,
          recoil: 3.8,
          knockback: 1.8,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.7,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 4.2,
          minRefillSec: 2.0,
          refillSpeed: 1.0
        }
      ),
      // Secondary: Coaxial MG beside the main cannon (right side; muzzle tip at (10.1 + 9.2) / 25 = 0.77r)
      createBarrelTurret(
        {
          width: 3.9,
          length: 9.2,
          frontWidth: 3.4,
          angleOffset: 0,
          xOffset: 10.1,
          yOffset: 3.1,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.3,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.40,
          penetration: 0.65,
          bulletSpeed: 1.66,
          bulletSize: 0.54,
          reload: 0.16,
          spread: 0.145,
          recoil: 0.055,
          knockback: 0.22,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.66,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 3.7,
          coolRate: 22.5,
          overheatLockoutTime: 2.15
        }
      ),
      // Auto Cannon: Bow hull ball-mount auto cannon (forward glacis at (1.12r, 0.29r))
      createBarrelTurret(
        {
          width: 5.3,
          length: 5.7,
          frontWidth: 4.6,
          angleOffset: 0,
          xOffset: 27.9,
          yOffset: 7.2,
          isAutoTurret: true,
          uncontrolled: true,
          mountOnHull: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.6,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.68,
          penetration: 0.98,
          bulletSpeed: 1.66,
          bulletSize: 0.60,
          reload: 0.78,
          spread: 0.105,
          recoil: 0.075,
          knockback: 0.42,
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
          autoFov: 80,
          autoRange: 640,
          autoTurnSpeed: 7.4
        }
      )
    ]
  },

  sherman: {
    name: 'Mustang',
    desc: 'Balanced medium tracked tank evolving from Kestrel; combines a cast rounded turret, reliable sloped armor, quick-cycling main cannon, heat-managed coaxial MG on right-click or alt-fire, front-right bow hull auto MG, and extended Shift/Scope optics.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['m3stuart'],
    shopCost: 11000,
    cameraZoom: 0.72,
    cameraScope: {
      distanceMultiplier: 1.22,
      maxDistance: 860
    },
    sides: 4,
    bodyAngleOffset: 0,
    customModel: 'sherman',
    radiusMultiplier: 1.38,
    speedMultiplier: 0.85,
    turnSpeed: 1.54,
    damageResistance: 0.25,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'sherman',
      hullTurnSpeed: 1.76,
      hullTurnAccel: 3.85,
      hullTurnDecel: 6.9,
      reverseSpeedMult: 0.68,
      forwardDrag: 3.4,
      lateralDrag: 13.5,
      brakeDrag: 7.5,
      neutralTurnMult: 1.0,
      mobileTurnSpeedMult: 1.20,
      treadGaugeFactor: 0.82
    },
    turrets: [
      // Primary: Quick-cycling balanced medium cannon (muzzle tip at (16.0 + 23.5) / 25 = 1.58r)
      createBarrelTurret(
        {
          width: 7.0,
          length: 23.5,
          frontWidth: 5.6,
          angleOffset: 0,
          xOffset: 16.0,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 8.2,
          barrelRecoilDecay: 25,
          layer: 0
        },
        {
          damage: 3.95,
          penetration: 2.25,
          bulletSpeed: 2.18,
          bulletSize: 0.72,
          reload: 0.46,
          spread: 0.022,
          recoil: 3.4,
          knockback: 1.7,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.6,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 3.65,
          minRefillSec: 1.75,
          refillSpeed: 1.0
        }
      ),
      // Secondary: Coaxial MG beside the main cannon (right side; muzzle tip at (9.2 + 8.4) / 25 = 0.70r)
      createBarrelTurret(
        {
          width: 3.8,
          length: 8.4,
          frontWidth: 3.3,
          angleOffset: 0,
          xOffset: 9.2,
          yOffset: 2.9,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.2,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.42,
          penetration: 0.66,
          bulletSpeed: 1.66,
          bulletSize: 0.54,
          reload: 0.155,
          spread: 0.14,
          recoil: 0.05,
          knockback: 0.22,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.66,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 3.5,
          coolRate: 23.5,
          overheatLockoutTime: 2.05
        }
      ),
      // Auto MG: Front-right bow hull ball-mount auto MG (forward glacis at (1.20r, 0.28r))
      createBarrelTurret(
        {
          width: 5.0,
          length: 5.0,
          frontWidth: 4.3,
          angleOffset: 0,
          xOffset: 29.9,
          yOffset: 6.9,
          isAutoTurret: true,
          uncontrolled: true,
          mountOnHull: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.4,
          barrelRecoilDecay: 21,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.64,
          penetration: 0.94,
          bulletSpeed: 1.65,
          bulletSize: 0.58,
          reload: 0.72,
          spread: 0.11,
          recoil: 0.07,
          knockback: 0.40,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.05,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 80,
          autoRange: 640,
          autoTurnSpeed: 7.8
        }
      )
    ]
  },

  t34: {
    name: 'Volk',
    desc: 'Fast sloped-armor medium tracked tank evolving from Strela; features an angled hull with side fuel drums, teardrop cast turret, long high-velocity main cannon, heat-managed coaxial MG on right-click or alt-fire, front-right bow hull auto MG, and extended Shift/Scope optics.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['bt7'],
    shopCost: 11000,
    cameraZoom: 0.70,
    cameraScope: {
      distanceMultiplier: 1.25,
      maxDistance: 890
    },
    sides: 4,
    bodyAngleOffset: 0,
    customModel: 't34',
    radiusMultiplier: 1.40,
    speedMultiplier: 0.91,
    turnSpeed: 1.38,
    damageResistance: 0.28,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 't34',
      hullTurnSpeed: 1.68,
      hullTurnAccel: 3.7,
      hullTurnDecel: 6.7,
      reverseSpeedMult: 0.70,
      forwardDrag: 3.35,
      lateralDrag: 13.2,
      brakeDrag: 7.4,
      neutralTurnMult: 1.0,
      mobileTurnSpeedMult: 1.20,
      treadGaugeFactor: 0.82
    },
    turrets: [
      // Primary: Long high-velocity medium cannon (muzzle tip at (19 + 37) / 25 = 2.24r)
      createBarrelTurret(
        {
          width: 7.2,
          length: 37,
          frontWidth: 5.5,
          angleOffset: 0,
          xOffset: 19,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 8.8,
          barrelRecoilDecay: 24,
          layer: 0
        },
        {
          damage: 4.75,
          penetration: 2.55,
          bulletSpeed: 2.34,
          bulletSize: 0.75,
          reload: 0.52,
          spread: 0.02,
          recoil: 4.0,
          knockback: 1.9,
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
          refillSec: 4.35,
          minRefillSec: 2.1,
          refillSpeed: 1.0
        }
      ),
      // Secondary: Coaxial MG beside the main cannon (right side; muzzle tip at (10.3 + 9.0) / 25 = 0.77r)
      createBarrelTurret(
        {
          width: 3.9,
          length: 9.0,
          frontWidth: 3.4,
          angleOffset: 0,
          xOffset: 10.3,
          yOffset: 3.0,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.3,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.40,
          penetration: 0.65,
          bulletSpeed: 1.66,
          bulletSize: 0.54,
          reload: 0.16,
          spread: 0.145,
          recoil: 0.055,
          knockback: 0.22,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.66,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 3.7,
          coolRate: 22.5,
          overheatLockoutTime: 2.15
        }
      ),
      // Auto MG: Front-right bow hull ball-mount auto MG (sloped glacis at (1.16r, 0.27r))
      createBarrelTurret(
        {
          width: 5.2,
          length: 5.4,
          frontWidth: 4.5,
          angleOffset: 0,
          xOffset: 28.9,
          yOffset: 6.8,
          isAutoTurret: true,
          uncontrolled: true,
          mountOnHull: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.5,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.66,
          penetration: 0.96,
          bulletSpeed: 1.66,
          bulletSize: 0.59,
          reload: 0.76,
          spread: 0.105,
          recoil: 0.075,
          knockback: 0.42,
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
          autoFov: 80,
          autoRange: 640,
          autoTurnSpeed: 7.5
        }
      )
    ]
  },

  chiha: {
    name: 'Shishi',
    desc: 'A slender medium tank lengthened from the Itachi line to reach further across open valleys. It carries a long, quick-cycling main cannon with extended optics, backed by automatic machine guns in the front bow and rear turret bustle.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['hago'],
    shopCost: 11000,
    cameraZoom: 0.71,
    cameraScope: {
      distanceMultiplier: 1.26,
      maxDistance: 900
    },
    scopeShiftOnly: true,
    sides: 4,
    bodyAngleOffset: 0,
    customModel: 'chiha',
    radiusMultiplier: 1.32,
    speedMultiplier: 0.89,
    turnSpeed: 1.62,
    damageResistance: 0.19,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'chiha',
      hullTurnSpeed: 1.92,
      hullTurnAccel: 4.15,
      hullTurnDecel: 7.2,
      reverseSpeedMult: 0.71,
      forwardDrag: 3.35,
      lateralDrag: 13.8,
      brakeDrag: 7.6,
      neutralTurnMult: 1.03,
      mobileTurnSpeedMult: 1.22,
      treadGaugeFactor: 0.78
    },
    turrets: [
      // Primary: High-velocity 47mm Type 1 anti-tank cannon (muzzle tip at (17 + 39) / 25 = 2.24r)
      createBarrelTurret(
        {
          width: 5.8,
          length: 39,
          frontWidth: 4.6,
          angleOffset: 0,
          xOffset: 17,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 8.4,
          barrelRecoilDecay: 25,
          layer: 0
        },
        {
          damage: 3.65,
          penetration: 2.48,
          bulletSpeed: 2.42,
          bulletSize: 0.68,
          reload: 0.44,
          spread: 0.018,
          recoil: 3.1,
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
          refillSec: 3.25,
          minRefillSec: 1.56,
          refillSpeed: 1.0
        }
      ),
      // Auto MG 1: Port-front bow hull ball-mount Type 97 MG (anchored at (0.96r, -0.24r))
      createBarrelTurret(
        {
          width: 4.8,
          length: 6.6,
          frontWidth: 4.1,
          angleOffset: 0,
          xOffset: 24.0,
          yOffset: -6.0,
          isAutoTurret: true,
          uncontrolled: true,
          mountOnHull: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.3,
          barrelRecoilDecay: 21,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.62,
          penetration: 0.92,
          bulletSpeed: 1.66,
          bulletSize: 0.56,
          reload: 0.62,
          spread: 0.11,
          recoil: 0.06,
          knockback: 0.36,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.05,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 80,
          autoRange: 640,
          autoTurnSpeed: 7.9
        }
      ),
      // Auto MG 2: Straight-rear port-bustle turret ball-mount Type 97 MG (anchored at (-0.58r, -0.12r))
      createBarrelTurret(
        {
          width: 4.8,
          length: 6.6,
          frontWidth: 4.1,
          angleOffset: 180,
          xOffset: 14.5,
          yOffset: 3.0,
          isAutoTurret: true,
          uncontrolled: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.3,
          barrelRecoilDecay: 21,
          layer: 1,
          drawAboveTank: true
        },
        {
          damage: 0.60,
          penetration: 0.90,
          bulletSpeed: 1.66,
          bulletSize: 0.56,
          reload: 0.60,
          spread: 0.115,
          recoil: 0.055,
          knockback: 0.35,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.05,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 125,
          autoRange: 620,
          autoTurnSpeed: 8.0
        }
      )
    ]
  },

  cromwell: {
    name: 'Cavalier',
    desc: 'A fast, boxy medium cruiser evolved from the Whippet to carry heavier armor and a stronger main gun without losing speed. It pairs a quick-cycling turret cannon with a steady coaxial machine gun, a bow auto machine gun, and extended optics.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['crusader'],
    shopCost: 11000,
    cameraZoom: 0.70,
    cameraScope: {
      distanceMultiplier: 1.24,
      maxDistance: 880
    },
    sides: 4,
    bodyAngleOffset: 0,
    customModel: 'cromwell',
    radiusMultiplier: 1.37,
    speedMultiplier: 0.96,
    turnSpeed: 1.62,
    damageResistance: 0.21,
    secondaryAutoFire: false,
    secondarySpaceFire: false,
    realTankPhysics: {
      model: 'cromwell',
      hullTurnSpeed: 1.88,
      hullTurnAccel: 4.15,
      hullTurnDecel: 7.2,
      reverseSpeedMult: 0.64,
      forwardDrag: 3.25,
      lateralDrag: 13.6,
      brakeDrag: 7.6,
      neutralTurnMult: 1.02,
      mobileTurnSpeedMult: 1.22,
      treadGaugeFactor: 0.82
    },
    turrets: [
      // Primary: Quick-cycling 75mm QF cannon (muzzle tip at (15.925 + 27.0) / 25 = 1.717r)
      createBarrelTurret(
        {
          width: 6.4,
          length: 27.0,
          frontWidth: 5.5,
          angleOffset: 0,
          xOffset: 15.925,
          yOffset: 0,
          playsRecoil: true,
          barrelRecoilAmount: 8.6,
          barrelRecoilDecay: 24,
          layer: 0
        },
        {
          damage: 4.15,
          penetration: 2.38,
          bulletSpeed: 2.26,
          bulletSize: 0.73,
          reload: 0.45,
          spread: 0.020,
          recoil: 3.3,
          knockback: 1.68,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.68,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 1,
          refillSec: 3.55,
          minRefillSec: 1.72,
          refillSpeed: 1.0
        }
      ),
      // Secondary: Coaxial Besa MG beside the 75mm gun (left side; muzzle tip at (9.70 + 9.0) / 25 = 0.748r)
      createBarrelTurret(
        {
          width: 3.7,
          length: 9.0,
          frontWidth: 3.2,
          angleOffset: 0,
          xOffset: 9.70,
          yOffset: -2.44,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.2,
          barrelRecoilDecay: 20,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.41,
          penetration: 0.65,
          bulletSpeed: 1.68,
          bulletSize: 0.54,
          reload: 0.145,
          spread: 0.14,
          recoil: 0.05,
          knockback: 0.22,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 1.66,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'THERMAL',
          heatPerShot: 3.4,
          coolRate: 24.0,
          overheatLockoutTime: 2.0
        }
      ),
      // Auto MG: Port-front bow hull ball-mount Besa auto MG (scaled glacis at (1.1284r, -0.2133r))
      createBarrelTurret(
        {
          width: 4.8,
          length: 5.0,
          frontWidth: 4.2,
          angleOffset: 0,
          xOffset: 28.21,
          yOffset: -5.33,
          isAutoTurret: true,
          uncontrolled: true,
          mountOnHull: true,
          fireTrigger: 'secondary',
          playsRecoil: true,
          barrelRecoilAmount: 2.3,
          barrelRecoilDecay: 21,
          layer: 0,
          drawAboveTank: true
        },
        {
          damage: 0.62,
          penetration: 0.92,
          bulletSpeed: 1.65,
          bulletSize: 0.57,
          reload: 0.68,
          spread: 0.115,
          recoil: 0.065,
          knockback: 0.38,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 2.0,
          fireDelay: 0,
          bulletShape: 'circle',
          bulletAngleOffset: 0,
          bulletSpinSpeed: 0
        },
        {
          type: 'COOLDOWN',
          autoFov: 80,
          autoRange: 640,
          autoTurnSpeed: 7.8
        }
      )
    ]
  },

  deathstar: {
    name: 'Death Star',
    desc: 'Pounder and Hexa Tank Tier 4 evolution mounting six full-size Pounder cannons spaced 60 degrees apart in a Hexa Tank ring, firing alternating 3-way heavy salvos in every direction with nullified recoil.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['pounder', 'hexatank'],
    shopCost: 11000,
    cameraZoom: 0.80,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    turrets: [
      { angles: [60, 180, -60], fireDelay: 0.5 },
      { angles: [0, 120, -120], fireDelay: 0 }
    ].flatMap(group =>
      group.angles.map(angleOffset =>
        createBarrelTurret(
          {
            width: 29,
            length: 45,
            frontWidth: 29,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            barrelRecoilAmount: 10,
            barrelRecoilDecay: 16
          },
          {
            damage: 1.85,
            penetration: 1.45,
            bulletSpeed: 0.82,
            bulletSize: 1.0,
            reload: 1.35,
            spread: 0.3,
            recoil: 0,
            knockback: 1.5,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 3.5,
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

  operator: {
    name: 'Operator',
    desc: 'Pen and Mech evolution pairing a protruding Sprayer-style inner cannon with an indented Mech trapper launcher that alternates forward support rounds and 3-pointed traps crowned with autonomous Auto Turrets.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['pen', 'mech'],
    shopCost: 11000,
    cameraZoom: 0.76,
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
          layer: -2,
          barrelRecoilAmount: 5.5,
          barrelRecoilDecay: 20
        },
        {
          damage: 0.36,
          penetration: 0.76,
          bulletSpeed: 1.14,
          bulletSize: 0.66,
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
          reload: 0.9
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
          damage: 1.2,
          penetration: 3.85,
          bulletSpeed: 2.15,
          bulletSize: 1.38,
          reload: 0.9,
          spread: 1.4,
          recoil: 0.36,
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
          refillSpeed: 1.0,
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
            damage: 0.21,
            penetration: 0.28,
            bulletSpeed: 0.90,
            bulletRadius: 4.2,
            fireRateTicks: 88,
            lifetime: 1.18
          }
        }
      )
    ]
  },

  interner: {
    name: 'Interner',
    desc: 'Pen evolution adding a rear Hybrid-style spawner that maintains 2 autonomous, uncontrollable escort drones while the front Pen alternates traps and light inner-cannon fire.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['pen'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    firingMode: 'alternating',
    isDroneClass: true,
    maxDrones: 2,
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
          damage: 0.36,
          penetration: 0.76,
          bulletSpeed: 1.14,
          bulletSize: 0.66,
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
          reload: 0.82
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
          damage: 1.4,
          penetration: 4.5,
          bulletSpeed: 2.18,
          bulletSize: 1.42,
          reload: 0.82,
          spread: 1.4,
          recoil: 0.4,
          knockback: 1.18,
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
          damage: 0.45,
          penetration: 1.5,
          bulletSpeed: 0.95,
          bulletSize: 1.0,
          reload: 3.6,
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

  autopen: {
    name: 'Auto-Pen',
    desc: 'Pen evolution crowned with an uncontrolled, free-rotating top Auto Turret that clears flankers and shapes while the front Pen alternates traps and light forward rounds.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['pen'],
    shopCost: 11000,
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
          damage: 0.36,
          penetration: 0.76,
          bulletSpeed: 1.14,
          bulletSize: 0.66,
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
          reload: 0.82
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
          damage: 1.4,
          penetration: 4.5,
          bulletSpeed: 2.18,
          bulletSize: 1.42,
          reload: 0.82,
          spread: 1.4,
          recoil: 0.4,
          knockback: 1.18,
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
          damage: 0.70,
          penetration: 1.0,
          bulletSpeed: 1.25,
          bulletSize: 1.0,
          reload: 0.85,
          spread: 0.5,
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
          heatPerShot: 2.5,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 780
        }
      )
    ]
  },

  cobbler: {
    name: 'Cobbler',
    desc: 'Mech and Directordrive evolution bearing a centered Drive square emblem and rear Hybrid spawner that maintains 2 autonomous Directordrive-style Auto Turret escort drones while launching 3-pointed traps crowned with autonomous Auto Turrets.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['mech', 'directordrive'],
    shopCost: 11000,
    cameraZoom: 0.76,
    sides: 0,
    radiusMultiplier: 1.0,
    isDroneClass: true,
    maxDrones: 2,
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
          reload: 0.9,
          spread: 1.4,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 19,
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
          reload: 0.9,
          spread: 1.4,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 19,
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
          damage: 1.25,
          penetration: 4.1,
          bulletSpeed: 2.15,
          bulletSize: 1.42,
          reload: 0.9,
          spread: 1.4,
          recoil: 0.4,
          knockback: 1.15,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 19,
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
            damage: 0.21,
            penetration: 0.28,
            bulletSpeed: 0.90,
            bulletRadius: 4.2,
            fireRateTicks: 88,
            lifetime: 1.18
          }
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
          damage: 0.55,
          penetration: 1.75,
          bulletSpeed: 0.95,
          bulletSize: 1.0,
          reload: 3.4,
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

  automech: {
    name: 'Auto-Mech',
    desc: 'Mech evolution crowned with an uncontrolled, free-rotating top Auto Turret while its indented front launcher deploys 3-pointed traps topped with autonomous Auto Turrets.',
    reqLevel: 45,
    tier: 3,
    upgradesFrom: ['mech'],
    shopCost: 11000,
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
          reload: 0.84,
          spread: 1.4,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 19,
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
          reload: 0.84,
          spread: 1.4,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 19,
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
          damage: 1.25,
          penetration: 4.1,
          bulletSpeed: 2.15,
          bulletSize: 1.42,
          reload: 0.84,
          spread: 1.4,
          recoil: 0.4,
          knockback: 1.15,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 19,
          fireDelay: 0,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.40,
          bulletAngleOffset: 0
        },
        {
          type: 'READY_RACK',
          maxRack: 5,
          refillSpeed: 1.02,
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
            damage: 0.21,
            penetration: 0.28,
            bulletSpeed: 0.90,
            bulletRadius: 4.2,
            fireRateTicks: 88,
            lifetime: 1.18
          }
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
          damage: 0.70,
          penetration: 1.0,
          bulletSpeed: 1.25,
          bulletSize: 1.0,
          reload: 0.85,
          spread: 0.5,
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
          heatPerShot: 2.5,
          coolRate: 16,
          overheatLockoutTime: 2.0,
          autoFov: 360,
          autoRange: 780
        }
      )
    ]
  }
};
