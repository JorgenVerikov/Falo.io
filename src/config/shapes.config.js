/**
 * FALO SURVIVAL - SHAPES CONFIGURATION
 * Destructible polygonal resource shapes in the arena providing XP and score.
 */

export const SHAPES_CONFIG = {
  maxCount: 240,
  minSpawnDist: 380,
  maxSpawnDist: 2800,
  despawnRadius: 3400,
  // Floating drift & rotation speed configurations
  minFloatSpeed: 30,      // Minimum initial floating drift velocity
  maxFloatSpeed: 42,     // Maximum initial floating drift velocity
  rotSpeedRange: 2,    // Rotation speed range: spins between -(rotSpeedRange/2) and +(rotSpeedRange/2) rad/sec
  floatDamping: 0.95,    // Damping factor per frame for drift inertia
  types: {
    egg: {
      name: 'Egg',
      sides: 0,              // Small round circle
      radius: 6,             // Tiny size (made smaller; squares are 30)
      hp: 1,                 // 1-hit shape, extremely weak
      xp: 1,                 // Gives minimal XP
      ramDamage: 0,          // Does not damage player when rammed
      noBulletDrain: true,   // Bullets hit and pierce through without destroying themselves
      weight: 0.5,           // Very light physical mass
      spawnWeight: 0.35,     // Less frequent spawn rate
      color: '#d4d4d8',      // Grey body
      stroke: '#a1a1aa',     // Darker grey outline
      minFloatSpeed: 55,     // Floats around fast
      maxFloatSpeed: 90,
      rotSpeedRange: 2.5,
      floatDamping: 0.985,   // Floats smoothly with high inertia
      groupSpawn: true,      // Spawns in clustered groups
      groupSizes: [5, 7],    // Groups of 5 or 7
      groupSizeMin: 5,
      groupSizeMax: 7,
      evolveInto: 'square',  // Evolves into a square after a long time
      evolutionTimeMin: 45,  // Long maturation duration (45 to 65 seconds)
      evolutionTimeMax: 65
    },
    square: {
      name: 'Square',
      sides: 4,
      radius: 30,
      hp: 10,
      xp: 10,
      ramDamage: 8,
      weight: 2.5,
      spawnWeight: 0.65,
      color: '#ffe869',
      stroke: '#caba4d'
    },
    triangle: {
      name: 'Triangle',
      sides: 3,
      radius: 30,
      hp: 25,
      xp: 25,
      ramDamage: 12,
      weight: 5.0,
      spawnWeight: 0.25,
      color: '#fc7677',
      stroke: '#cc5e5e'
    },
    pentagon: {
      name: 'Pentagon',
      sides: 5,
      radius: 38,
      hp: 130,
      xp: 130,
      ramDamage: 20,
      weight: 9.0,
      spawnWeight: 0.10,
      color: '#768dfc',
      stroke: '#5e71cc'
    },
    alpha_pentagon: {
      name: 'Alpha Pentagon',
      sides: 5,
      radius: 100,
      hp: 3000,
      xp: 3000,
      ramDamage: 40,
      weight: 30.0,
      spawnWeight: 0.01,
      color: '#768dfc',
      stroke: '#5e71cc'
    },
    hexagon: {
      name: 'Hexagon',
      sides: 6,
      radius: 45,
      hp: 1500,
      xp: 1500,
      ramDamage: 25,
      weight: 15.0,
      spawnWeight: 0.005,
      color: '#35c5db',
      stroke: '#2894a4'
    },
    heptagon: {
      name: 'Heptagon',
      sides: 7,
      radius: 65,
      hp: 4000,
      xp: 4000,
      ramDamage: 30,
      weight: 18.0,
      spawnWeight: 0.0025,
      color: '#DE78AE',
      stroke: '#D24795'
    },
    octagon: {
      name: 'Octagon',
      sides: 8,
      radius: 70,
      hp: 5000,
      xp: 5000,
      ramDamage: 40,
      weight: 22.0,
      spawnWeight: 0.0015,
      color: '#87A1E3',
      stroke: '#466DD3'
    },
    oak_tree: {
      name: 'Oak Tree',
      isTree: true,
      isSolidWall: true,
      ignoreAutoTarget: true,
      sides: 0,
      radius: 42,
      radiusMin: 30,
      radiusMax: 54,
      canopyRadius: 122,
      hp: 450,
      xp: 0,
      ramDamage: 0,
      weight: 9999,
      spawnWeight: 0.16,
      minTreeSpacing: 220,
      groupSpawnChance: 0.55,
      groupSizeMin: 2,
      groupSizeMax: 4,
      color: '#8b5e3c',
      stroke: '#583820',
      innerColor: '#764e31',
      leafColors: ['#2c6d3d', '#3d874b', '#529f58'],
      leafStrokes: ['#1c4928', '#255a30', '#316d37'],
      darkLeafColors: ['#235a32', '#31703e', '#41864a'],
      darkLeafStrokes: ['#163b20', '#1d4826', '#27592d'],
      leafParticleColor: '#489352',
      strokeWidth: 4.2,
      minFloatSpeed: 0,
      maxFloatSpeed: 0,
      rotSpeedRange: 0,
      floatDamping: 0
    },
    stone: {
      name: 'Stone',
      isStone: true,
      isSolidWall: true,
      isIndestructible: true,
      ignoreAutoTarget: true,
      sides: 0,
      radius: 72,
      radiusMin: 58,
      radiusMax: 92,
      hp: 999999,
      xp: 0,
      ramDamage: 0,
      weight: 9999,
      spawnWeight: 0.085,
      minObstacleSpacing: 290,
      color: '#999999',
      stroke: '#666666',
      darkColor: '#767676',
      darkStroke: '#484848',
      strokeWidth: 4.5,
      minFloatSpeed: 0,
      maxFloatSpeed: 0,
      rotSpeedRange: 0,
      floatDamping: 0
    },
    bush: {
      name: 'Bush',
      isBush: true,
      isPassable: true,
      isSolidWall: false,
      isIndestructible: true,
      ignoreAutoTarget: true,
      sides: 0,
      radius: 66,
      radiusMin: 54,
      radiusMax: 84,
      hp: 999999,
      xp: 0,
      ramDamage: 0,
      weight: 9999,
      spawnWeight: 0.15,
      minBushSpacing: 195,
      groupSpawnChance: 0.45,
      groupSizeMin: 2,
      groupSizeMax: 3,
      color: '#2e753d',
      stroke: '#1b4725',
      leafColors: ['#225d30', '#2e773e', '#40914e'],
      leafStrokes: ['#143b1e', '#1b4a26', '#265c30'],
      darkLeafColors: ['#1b4b26', '#255f31', '#32763e'],
      darkLeafStrokes: ['#0f2d16', '#153a1d', '#1d4925'],
      berryColors: ['#ef4444', '#f59e0b', '#e879f9'],
      darkBerryColors: ['#b91c1c', '#b45309', '#a21caf'],
      strokeWidth: 3.4,
      minFloatSpeed: 0,
      maxFloatSpeed: 0,
      rotSpeedRange: 0,
      floatDamping: 0
    }
  }
};
