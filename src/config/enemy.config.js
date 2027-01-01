/**
 * FALO SURVIVAL - ENEMY CONFIGURATION AGGREGATOR
 * Combines Normal, Specialized, and Infantry enemy classes, attaches dynamic
 * radius/acceleration scaling, and provides wave-based enemy upgrade progression.
 */

import { PLAYER_CONFIG } from './player.config.js';
import { NORMAL_ENEMIES_CONFIG } from './enemy.normal.config.js';
import { SPECIALIZED_ENEMIES_CONFIG } from './enemy.specialized.config.js';
import { INFANTRY_ENEMIES_CONFIG } from './enemy.infantry.config.js';
import { BOSS_ENEMIES_CONFIG } from './enemy.boss.config.js';

export { NORMAL_ENEMIES_CONFIG, SPECIALIZED_ENEMIES_CONFIG, INFANTRY_ENEMIES_CONFIG, BOSS_ENEMIES_CONFIG };

export const ENEMY_CONFIG = {
  ...NORMAL_ENEMIES_CONFIG,
  ...SPECIALIZED_ENEMIES_CONFIG,
  ...INFANTRY_ENEMIES_CONFIG,
  ...BOSS_ENEMIES_CONFIG
};

// Ensure all enemy archetypes inherit player's base radius and acceleration stats
Object.values(ENEMY_CONFIG).forEach(enemy => {
  Object.defineProperty(enemy, 'radius', {
    get() {
      const base = PLAYER_CONFIG ? (PLAYER_CONFIG.baseRadius || 25) : 25;
      const mult = (this.radiusMultiplier !== undefined && this.radiusMultiplier !== null) ? this.radiusMultiplier : 1.0;
      return base * mult;
    },
    set(v) {
      const base = PLAYER_CONFIG ? (PLAYER_CONFIG.baseRadius || 25) : 25;
      this.radiusMultiplier = v / base;
    },
    configurable: true,
    enumerable: true
  });

  Object.defineProperty(enemy, 'acceleration', {
    get() {
      const pAccel = PLAYER_CONFIG ? (PLAYER_CONFIG.acceleration || 500) : 500;
      const mult = (this.speedMultiplier !== undefined && this.speedMultiplier !== null) ? this.speedMultiplier : 1.0;
      return Math.round(pAccel * mult);
    },
    set(v) {
      const pAccel = PLAYER_CONFIG ? (PLAYER_CONFIG.acceleration || 500) : 500;
      this.speedMultiplier = v / pAccel;
    },
    configurable: true,
    enumerable: true
  });
});

export function getEnemyGrowthScale(archetypeKey, level = 1) {
  const enemyCfg = ENEMY_CONFIG[archetypeKey];
  if (!enemyCfg || enemyCfg.skipWaveStatScaling || enemyCfg.enemyClass === 'Infantry') {
    return 1.0;
  }
  const growthCfg = PLAYER_CONFIG?.growthScaling || {
    maxGrowthLevel: 45,
    growthExponent: 1.01
  };
  const maxGrowthLevel = growthCfg.maxGrowthLevel || 45;
  const growthExponent = growthCfg.growthExponent || 1.01;
  const growthLevel = Math.min(maxGrowthLevel, Math.max(1, Math.floor(level) || 1));
  const fullScale = Math.pow(growthExponent, growthLevel - 1);

  if (
    archetypeKey === 'chaser' ||
    archetypeKey === 'spear' ||
    archetypeKey === 'basher' ||
    archetypeKey === 'phantom' ||
    enemyCfg.isDrone ||
    archetypeKey === 'heavy' ||
    archetypeKey === 'auto_hex'
  ) {
    return 1.0 + (fullScale - 1.0) * 0.5;
  }
  return fullScale;
}

export const ENEMY_UPGRADE_CONFIG = {
  maxStatLevel: PLAYER_CONFIG?.maxStatLevel ?? 7,
  startWave: 2,
  pointsPerWave: 1.0,
  maxTotalPoints: PLAYER_CONFIG?.skillPointSchedule?.maxPoints ?? 45,

  increments: {
    maxHp: 0.18,
    regenRate: 0.45,
    bodyDamage: 0.25,
    moveSpeed: 0.075,
    bulletSpeed: 0.14,
    bulletDamage: 0.24,
    bulletPenetration: 0.28,
    reloadSpeed: 0.11
  },

  statDefinitions: [
    { key: 'maxHp', name: 'Health', label: 'HP', color: '#eb64d8' },
    { key: 'regenRate', name: 'Regen', label: 'REG', color: '#f0b58e' },
    { key: 'bodyDamage', name: 'Body Damage', label: 'BDMG', color: '#8f61f2' },
    { key: 'moveSpeed', name: 'Speed', label: 'SPD', color: '#4be3e3' },
    { key: 'bulletSpeed', name: 'Bullet Speed', label: 'BSPD', color: '#5b8fed' },
    { key: 'bulletDamage', name: 'Bullet Damage', label: 'BDMG', color: '#ea5454' },
    { key: 'bulletPenetration', name: 'Penetration', label: 'PEN', color: '#f5d450' },
    { key: 'reloadSpeed', name: 'Reload', label: 'RLD', color: '#88e33c' }
  ],

  archetypeBuildProfiles: {
    chaser: {
      maxStatLevel: 10,
      blockBulletStats: true,
      stats: { regenRate: 5, maxHp: 9, bodyDamage: 9, bulletSpeed: 0, bulletPenetration: 0, bulletDamage: 0, reloadSpeed: 0, moveSpeed: 10 },
      priority: ['moveSpeed', 'bodyDamage', 'maxHp', 'regenRate']
    },
    spear: {
      maxStatLevel: 10,
      blockBulletStats: true,
      stats: { regenRate: 5, maxHp: 9, bodyDamage: 10, bulletSpeed: 0, bulletPenetration: 0, bulletDamage: 0, reloadSpeed: 0, moveSpeed: 10 },
      priority: ['moveSpeed', 'bodyDamage', 'maxHp', 'regenRate']
    },
    ranged: {
      maxStatLevel: 7,
      stats: { regenRate: 0, maxHp: 4, bodyDamage: 0, bulletSpeed: 5, bulletPenetration: 7, bulletDamage: 7, reloadSpeed: 5, moveSpeed: 5 },
      priority: ['bulletPenetration', 'bulletDamage', 'bulletSpeed', 'reloadSpeed', 'moveSpeed', 'maxHp']
    },
    heavy: {
      maxStatLevel: 10,
      blockBulletStats: true,
      stats: { regenRate: 6, maxHp: 10, bodyDamage: 10, bulletSpeed: 0, bulletPenetration: 0, bulletDamage: 0, reloadSpeed: 0, moveSpeed: 7 },
      priority: ['maxHp', 'bodyDamage', 'moveSpeed', 'regenRate']
    },
    howitzer: {
      maxStatLevel: 7,
      stats: { regenRate: 1, maxHp: 5, bodyDamage: 0, bulletSpeed: 5, bulletPenetration: 7, bulletDamage: 7, reloadSpeed: 5, moveSpeed: 3 },
      priority: ['bulletDamage', 'bulletPenetration', 'reloadSpeed', 'bulletSpeed', 'maxHp', 'moveSpeed', 'regenRate']
    },
    watcher: {
      maxStatLevel: 7,
      stats: { regenRate: 0, maxHp: 2, bodyDamage: 0, bulletSpeed: 7, bulletPenetration: 7, bulletDamage: 7, reloadSpeed: 5, moveSpeed: 5 },
      priority: ['bulletSpeed', 'bulletDamage', 'bulletPenetration', 'reloadSpeed', 'moveSpeed', 'maxHp']
    },
    suppressor: {
      maxStatLevel: 7,
      stats: { regenRate: 0, maxHp: 4, bodyDamage: 0, bulletSpeed: 5, bulletPenetration: 6, bulletDamage: 6, reloadSpeed: 7, moveSpeed: 5 },
      priority: ['reloadSpeed', 'bulletPenetration', 'bulletDamage', 'bulletSpeed', 'moveSpeed', 'maxHp']
    },
    phantom: {
      maxStatLevel: 10,
      stats: { regenRate: 0, maxHp: 3, bodyDamage: 10, bulletSpeed: 2, bulletPenetration: 0, bulletDamage: 0, reloadSpeed: 8, moveSpeed: 10 },
      priority: ['moveSpeed', 'bodyDamage', 'reloadSpeed', 'maxHp', 'bulletSpeed']
    },
    auto_hex: {
      maxStatLevel: 8,
      stats: { regenRate: 3, maxHp: 8, bodyDamage: 7, bulletSpeed: 3, bulletPenetration: 3, bulletDamage: 4, reloadSpeed: 3, moveSpeed: 2 },
      priority: ['maxHp', 'bodyDamage', 'bulletDamage', 'bulletPenetration', 'reloadSpeed', 'bulletSpeed', 'regenRate', 'moveSpeed']
    },
    sapper: {
      maxStatLevel: 7,
      stats: { regenRate: 1, maxHp: 4, bodyDamage: 0, bulletSpeed: 4, bulletPenetration: 7, bulletDamage: 7, reloadSpeed: 6, moveSpeed: 4 },
      priority: ['bulletPenetration', 'bulletDamage', 'reloadSpeed', 'maxHp', 'bulletSpeed', 'moveSpeed', 'regenRate']
    },
    operative: {
      maxStatLevel: 7,
      stats: { regenRate: 0, maxHp: 3, bodyDamage: 0, bulletSpeed: 6, bulletPenetration: 5, bulletDamage: 6, reloadSpeed: 7, moveSpeed: 6 },
      priority: ['reloadSpeed', 'bulletSpeed', 'moveSpeed', 'bulletDamage', 'bulletPenetration', 'maxHp']
    },
    taskmaster: {
      maxStatLevel: 7,
      stats: { regenRate: 1, maxHp: 5, bodyDamage: 2, bulletSpeed: 4, bulletPenetration: 6, bulletDamage: 6, reloadSpeed: 6, moveSpeed: 4 },
      priority: ['reloadSpeed', 'bulletDamage', 'bulletPenetration', 'maxHp', 'bulletSpeed', 'moveSpeed', 'regenRate']
    },
    rusher: {
      maxStatLevel: 7,
      stats: { regenRate: 1, maxHp: 4, bodyDamage: 7, bulletSpeed: 4, bulletPenetration: 5, bulletDamage: 7, reloadSpeed: 7, moveSpeed: 4 },
      priority: ['bodyDamage', 'bulletDamage', 'reloadSpeed', 'bulletPenetration', 'moveSpeed', 'maxHp', 'bulletSpeed', 'regenRate']
    },
    mender: {
      maxStatLevel: 7,
      stats: { regenRate: 3, maxHp: 6, bodyDamage: 0, bulletSpeed: 0, bulletPenetration: 0, bulletDamage: 0, reloadSpeed: 5, moveSpeed: 5 },
      priority: ['maxHp', 'moveSpeed', 'reloadSpeed', 'regenRate']
    },
    lurker: {
      maxStatLevel: 10,
      blockBulletStats: true,
      stats: { regenRate: 4, maxHp: 9, bodyDamage: 10, bulletSpeed: 0, bulletPenetration: 0, bulletDamage: 0, reloadSpeed: 0, moveSpeed: 8 },
      priority: ['bodyDamage', 'maxHp', 'moveSpeed', 'regenRate']
    },
    hornet: {
      maxStatLevel: 7,
      stats: { regenRate: 1, maxHp: 4, bodyDamage: 2, bulletSpeed: 5, bulletPenetration: 5, bulletDamage: 5, reloadSpeed: 7, moveSpeed: 5 },
      priority: ['reloadSpeed', 'bulletSpeed', 'bulletDamage', 'bulletPenetration', 'moveSpeed', 'maxHp', 'regenRate']
    },
    basher: {
      maxStatLevel: 9,
      blockBulletStats: true,
      stats: { regenRate: 5, maxHp: 9, bodyDamage: 9, bulletSpeed: 0, bulletPenetration: 0, bulletDamage: 0, reloadSpeed: 0, moveSpeed: 8 },
      priority: ['maxHp', 'bodyDamage', 'moveSpeed', 'regenRate']
    },
    tri_blade: {
      maxStatLevel: 10,
      blockBulletStats: true,
      stats: { regenRate: 5, maxHp: 9, bodyDamage: 10, bulletSpeed: 0, bulletPenetration: 0, bulletDamage: 0, reloadSpeed: 0, moveSpeed: 10 },
      priority: ['bodyDamage', 'moveSpeed', 'maxHp', 'regenRate']
    },
    cluster: {
      maxStatLevel: 10,
      blockBulletStats: true,
      stats: { regenRate: 5, maxHp: 10, bodyDamage: 9, bulletSpeed: 0, bulletPenetration: 0, bulletDamage: 0, reloadSpeed: 0, moveSpeed: 9 },
      priority: ['maxHp', 'bodyDamage', 'moveSpeed', 'regenRate']
    },
    debris: {
      maxStatLevel: 10,
      blockBulletStats: true,
      stats: { regenRate: 4, maxHp: 8, bodyDamage: 9, bulletSpeed: 0, bulletPenetration: 0, bulletDamage: 0, reloadSpeed: 0, moveSpeed: 10 },
      priority: ['moveSpeed', 'bodyDamage', 'maxHp', 'regenRate']
    },
    fragment: {
      maxStatLevel: 10,
      blockBulletStats: true,
      stats: { regenRate: 2, maxHp: 6, bodyDamage: 10, bulletSpeed: 0, bulletPenetration: 0, bulletDamage: 0, reloadSpeed: 0, moveSpeed: 10 },
      priority: ['moveSpeed', 'bodyDamage', 'maxHp', 'regenRate']
    },
    heavy_tank: {
      maxStatLevel: 7,
      stats: { regenRate: 1, maxHp: 6, bodyDamage: 1, bulletSpeed: 4, bulletPenetration: 7, bulletDamage: 7, reloadSpeed: 4, moveSpeed: 3 },
      priority: ['bulletDamage', 'bulletPenetration', 'maxHp', 'reloadSpeed', 'bulletSpeed', 'moveSpeed', 'regenRate', 'bodyDamage']
    },
    flakker: {
      maxStatLevel: 7,
      stats: { regenRate: 0, maxHp: 4, bodyDamage: 1, bulletSpeed: 5, bulletPenetration: 6, bulletDamage: 7, reloadSpeed: 6, moveSpeed: 5 },
      priority: ['bulletDamage', 'reloadSpeed', 'bulletPenetration', 'bulletSpeed', 'moveSpeed', 'maxHp', 'bodyDamage']
    },
    demolisher: {
      maxStatLevel: 7,
      stats: { regenRate: 2, maxHp: 6, bodyDamage: 1, bulletSpeed: 5, bulletPenetration: 7, bulletDamage: 7, reloadSpeed: 5, moveSpeed: 2 },
      priority: ['bulletDamage', 'bulletPenetration', 'maxHp', 'reloadSpeed', 'bulletSpeed', 'regenRate', 'moveSpeed', 'bodyDamage']
    },
    crossfire: {
      maxStatLevel: 7,
      stats: { regenRate: 1, maxHp: 5, bodyDamage: 0, bulletSpeed: 5, bulletPenetration: 6, bulletDamage: 6, reloadSpeed: 7, moveSpeed: 4 },
      priority: ['reloadSpeed', 'bulletDamage', 'bulletPenetration', 'bulletSpeed', 'maxHp', 'moveSpeed', 'regenRate']
    },
    bastion: {
      maxStatLevel: 7,
      stats: { regenRate: 2, maxHp: 6, bodyDamage: 3, bulletSpeed: 5, bulletPenetration: 6, bulletDamage: 6, reloadSpeed: 5, moveSpeed: 3 },
      priority: ['maxHp', 'bulletDamage', 'bulletPenetration', 'reloadSpeed', 'bulletSpeed', 'bodyDamage', 'regenRate', 'moveSpeed']
    }
  },

  archetypeStatPriority: {
    chaser: ['moveSpeed', 'bodyDamage', 'maxHp', 'regenRate'],
    spear: ['moveSpeed', 'bodyDamage', 'maxHp', 'regenRate'],
    ranged: ['bulletPenetration', 'bulletDamage', 'bulletSpeed', 'reloadSpeed', 'moveSpeed', 'maxHp'],
    heavy: ['maxHp', 'bodyDamage', 'moveSpeed', 'regenRate'],
    howitzer: ['bulletDamage', 'bulletPenetration', 'reloadSpeed', 'bulletSpeed', 'maxHp', 'moveSpeed', 'regenRate'],
    watcher: ['bulletSpeed', 'bulletDamage', 'bulletPenetration', 'reloadSpeed', 'moveSpeed', 'maxHp'],
    suppressor: ['reloadSpeed', 'bulletPenetration', 'bulletDamage', 'bulletSpeed', 'moveSpeed', 'maxHp'],
    phantom: ['moveSpeed', 'bodyDamage', 'reloadSpeed', 'maxHp', 'bulletSpeed'],
    auto_hex: ['maxHp', 'bodyDamage', 'bulletDamage', 'bulletPenetration', 'reloadSpeed', 'bulletSpeed', 'regenRate', 'moveSpeed'],
    sapper: ['bulletPenetration', 'bulletDamage', 'reloadSpeed', 'maxHp', 'bulletSpeed', 'moveSpeed', 'regenRate'],
    operative: ['reloadSpeed', 'bulletSpeed', 'moveSpeed', 'bulletDamage', 'bulletPenetration', 'maxHp'],
    taskmaster: ['reloadSpeed', 'bulletDamage', 'bulletPenetration', 'maxHp', 'bulletSpeed', 'moveSpeed', 'regenRate'],
    rusher: ['bodyDamage', 'bulletDamage', 'reloadSpeed', 'bulletPenetration', 'moveSpeed', 'maxHp', 'bulletSpeed', 'regenRate'],
    mender: ['maxHp', 'moveSpeed', 'reloadSpeed', 'regenRate'],
    lurker: ['bodyDamage', 'maxHp', 'moveSpeed', 'regenRate'],
    hornet: ['reloadSpeed', 'bulletSpeed', 'bulletDamage', 'bulletPenetration', 'moveSpeed', 'maxHp', 'regenRate'],
    basher: ['maxHp', 'bodyDamage', 'moveSpeed', 'regenRate'],
    tri_blade: ['bodyDamage', 'moveSpeed', 'maxHp', 'regenRate'],
    cluster: ['maxHp', 'bodyDamage', 'moveSpeed', 'regenRate'],
    debris: ['moveSpeed', 'bodyDamage', 'maxHp', 'regenRate'],
    fragment: ['moveSpeed', 'bodyDamage', 'maxHp', 'regenRate'],
    heavy_tank: ['bulletDamage', 'bulletPenetration', 'maxHp', 'reloadSpeed', 'bulletSpeed', 'moveSpeed', 'regenRate', 'bodyDamage'],
    flakker: ['bulletDamage', 'reloadSpeed', 'bulletPenetration', 'bulletSpeed', 'moveSpeed', 'maxHp', 'bodyDamage'],
    demolisher: ['bulletDamage', 'bulletPenetration', 'maxHp', 'reloadSpeed', 'bulletSpeed', 'regenRate', 'moveSpeed', 'bodyDamage'],
    crossfire: ['reloadSpeed', 'bulletDamage', 'bulletPenetration', 'bulletSpeed', 'maxHp', 'moveSpeed', 'regenRate'],
    bastion: ['maxHp', 'bulletDamage', 'bulletPenetration', 'reloadSpeed', 'bulletSpeed', 'bodyDamage', 'regenRate', 'moveSpeed']
  }
};

const ENEMY_PHYSICAL_BLOCKED_STATS = new Set(['bulletSpeed', 'bulletPenetration', 'bulletDamage', 'reloadSpeed']);

export function getEnemyUpgradesForWave(archetypeKey, waveNumber = 1) {
  const cfg = ENEMY_UPGRADE_CONFIG;
  const wave = Math.max(1, parseInt(waveNumber, 10) || 1);

  const stats = {
    maxHp: 0,
    regenRate: 0,
    bodyDamage: 0,
    moveSpeed: 0,
    bulletSpeed: 0,
    bulletDamage: 0,
    bulletPenetration: 0,
    reloadSpeed: 0
  };

  if (wave < cfg.startWave) {
    return { totalPoints: 0, tier: 0, stats };
  }

  const rawPoints = Math.floor((wave - cfg.startWave + 1) * cfg.pointsPerWave);
  const totalPoints = Math.min(cfg.maxTotalPoints, Math.max(0, rawPoints));
  const profile = cfg.archetypeBuildProfiles?.[archetypeKey] || null;
  const maxStatCap = profile?.maxStatLevel ?? cfg.maxStatLevel;
  const blockBulletStats = Boolean(profile?.blockBulletStats);
  const targetMap = profile?.stats || null;
  const priorityList = profile?.priority || cfg.archetypeStatPriority[archetypeKey] || ['maxHp', 'bodyDamage', 'moveSpeed'];

  let allocated = 0;
  if (targetMap) {
    let safety = 0;
    while (allocated < totalPoints && safety < 120) {
      safety++;
      let progressed = false;
      for (const statKey of priorityList) {
        if (allocated >= totalPoints) break;
        if (blockBulletStats && ENEMY_PHYSICAL_BLOCKED_STATS.has(statKey)) continue;
        const desired = Math.min(maxStatCap, targetMap[statKey] || 0);
        if (stats[statKey] < desired) {
          stats[statKey]++;
          allocated++;
          progressed = true;
        }
      }
      if (!progressed) break;
    }
  }

  const fallbackOrder = blockBulletStats
    ? ['maxHp', 'bodyDamage', 'moveSpeed', 'regenRate']
    : priorityList;

  while (allocated < totalPoints) {
    let progressed = false;
    for (const statKey of fallbackOrder) {
      if (allocated >= totalPoints) break;
      if (blockBulletStats && ENEMY_PHYSICAL_BLOCKED_STATS.has(statKey)) continue;
      if (stats[statKey] < maxStatCap) {
        stats[statKey]++;
        allocated++;
        progressed = true;
      }
    }
    if (!progressed) break;
  }

  const maxAllocatedStat = Math.max(0, ...Object.values(stats));

  return {
    totalPoints: allocated,
    tier: maxAllocatedStat,
    stats
  };
}
