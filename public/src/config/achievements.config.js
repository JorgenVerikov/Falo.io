/**
 * FALO SURVIVAL - ACHIEVEMENTS CONFIGURATION
 * Milestone achievements, badge colors, and progress helpers.
 */

import { PLAYER_CONFIG, CHASSIS_CONFIG } from './player.config.js';

const UPGRADE_BAR_THEMES = [...(PLAYER_CONFIG?.statDefinitions || [])].reverse();
const STAT_DEF_BY_KEY = Object.fromEntries(
  (PLAYER_CONFIG?.statDefinitions || []).map((def) => [def.key, def])
);

export const ACHIEVEMENT_STAT_UPGRADE_DEFS = [
  { statKey: 'moveSpeed', achStatKey: 'maxStatMoveSpeed' },
  { statKey: 'reloadSpeed', achStatKey: 'maxStatReloadSpeed' },
  { statKey: 'shellDamage', achStatKey: 'maxStatShellDamage' },
  { statKey: 'shellPenetration', achStatKey: 'maxStatShellPenetration' },
  { statKey: 'shellSpeed', achStatKey: 'maxStatShellSpeed' },
  { statKey: 'bodyDamage', achStatKey: 'maxStatBodyDamage' },
  { statKey: 'maxHp', achStatKey: 'maxStatMaxHp' },
  { statKey: 'regenRate', achStatKey: 'maxStatRegenRate' }
];

export function getMaxStatCapForChassis(chassisKey = 'basic', statKey = '') {
  const smasherCfg = PLAYER_CONFIG?.smasherRules || { maxStatLevel: 10, allowedStats: [], blockedStats: [] };
  const chassisCfg = CHASSIS_CONFIG?.[chassisKey] || {};
  const statRules = chassisCfg.statRules || null;
  const blockBullets = statRules ? Boolean(statRules.blockBulletStats) : (chassisKey === 'smasher');
  if (blockBullets && smasherCfg.blockedStats?.includes(statKey)) {
    return 0;
  }
  if (statRules?.maxStatLevel) {
    return statRules.maxStatLevel;
  }
  if (chassisKey === 'smasher' && smasherCfg.allowedStats?.includes(statKey)) {
    return smasherCfg.maxStatLevel;
  }
  return PLAYER_CONFIG?.maxStatLevel || 7;
}

const RAW_ACHIEVEMENTS_CONFIG = [
  {
    id: 'first_enemy',
    order: 1,
    title: 'A moment to cherish forever',
    description: 'Destroy your first enemy',
    statKey: 'enemiesDestroyed',
    target: 1,
    category: 'enemies',
    badgeColor: '#40f5ff',
    badgeBorder: '#0d7e8a'
  },
  {
    id: 'enemies_10',
    order: 2,
    title: 'Git gud',
    description: 'Destroy 10 enemies',
    statKey: 'enemiesDestroyed',
    target: 10,
    category: 'enemies',
    badgeColor: '#7eff45',
    badgeBorder: '#358f12'
  },
  {
    id: 'enemies_100',
    order: 3,
    title: 'Gitting gud',
    description: 'Destroy 100 enemies',
    statKey: 'enemiesDestroyed',
    target: 100,
    category: 'enemies',
    badgeColor: '#ff4747',
    badgeBorder: '#961515'
  },
  {
    id: 'enemies_1000',
    order: 4,
    title: 'Got gud',
    description: 'Destroy 1000 enemies',
    statKey: 'enemiesDestroyed',
    target: 1000,
    category: 'enemies',
    badgeColor: '#ffe948',
    badgeBorder: '#a38d0c'
  },
  {
    id: 'first_thing',
    order: 5,
    title: 'Starting out',
    description: 'Destroy something',
    statKey: 'thingsDestroyed',
    target: 1,
    category: 'general',
    badgeColor: '#3d98ff',
    badgeBorder: '#1554a6'
  },
  {
    id: 'things_500',
    order: 6,
    title: 'Getting good',
    description: 'Destroy 500 things',
    statKey: 'thingsDestroyed',
    target: 500,
    category: 'general',
    badgeColor: '#8b45ff',
    badgeBorder: '#4c1ba3'
  },
  {
    id: 'things_10000',
    order: 7,
    title: 'Destroy EVERYTHING',
    description: 'Destroy 10000 things',
    statKey: 'thingsDestroyed',
    target: 10000,
    category: 'general',
    badgeColor: '#ff3bff',
    badgeBorder: '#941494'
  },
  {
    id: 'squares_10',
    order: 8,
    title: 'Gotta start somewhere',
    description: 'Destroy 10 squares',
    statKey: 'squaresDestroyed',
    target: 10,
    category: 'shapes',
    badgeColor: '#ff9d5c',
    badgeBorder: '#a6541c'
  },
  {
    id: 'squares_500',
    order: 9,
    title: 'Square hater',
    description: 'Destroy 500 squares',
    statKey: 'squaresDestroyed',
    target: 500,
    category: 'shapes',
    badgeColor: '#40f5ff',
    badgeBorder: '#0d7e8a'
  },
  {
    id: 'squares_10000',
    order: 10,
    title: 'These squares gotta go',
    description: 'Destroy 10000 squares',
    statKey: 'squaresDestroyed',
    target: 10000,
    category: 'shapes',
    badgeColor: '#7eff45',
    badgeBorder: '#358f12'
  },
  {
    id: 'boss_1',
    order: 11,
    title: 'That was tough',
    description: 'Kill a boss',
    statKey: 'bossesKilled',
    target: 1,
    category: 'bosses'
  },
  {
    id: 'boss_10',
    order: 12,
    title: 'Boss Hunter',
    description: 'Kill 10 bosses',
    statKey: 'bossesKilled',
    target: 10,
    category: 'bosses'
  },
  {
    id: 'score_1k',
    order: 13,
    title: "Eh, you're trying",
    description: 'Reach 1k points',
    statKey: 'maxPoints',
    target: 1000,
    category: 'score'
  },
  {
    id: 'score_10k',
    order: 14,
    title: 'Starting to git gud',
    description: 'Reach 10k points',
    statKey: 'maxPoints',
    target: 10000,
    category: 'score'
  },
  {
    id: 'score_100k',
    order: 15,
    title: "You aren't that bad at this",
    description: 'Reach 100k points',
    statKey: 'maxPoints',
    target: 100000,
    category: 'score'
  },
  {
    id: 'score_1m',
    order: 16,
    title: "Okay you're pretty good",
    description: 'Reach 1m points',
    statKey: 'maxPoints',
    target: 1000000,
    category: 'score'
  },
  {
    id: 'lag_1000',
    order: 17,
    title: 'LAAAAAAAAAAAAG',
    description: 'Play with over 1000 ms of latency',
    statKey: 'maxLatencyMs',
    target: 1000,
    category: 'network'
  },
  {
    id: 'basic_lvl_45',
    order: 18,
    title: 'There are other classes?',
    description: 'Get to level 45 as a Basic Tank',
    statKey: 'basicMaxLevel',
    target: 45,
    category: 'progression'
  },
  {
    id: 'ram_1',
    order: 19,
    title: 'It hurts when I do this',
    description: 'Ram into something',
    statKey: 'ramThingsDestroyed',
    target: 1,
    category: 'ramming'
  },
  {
    id: 'ram_100',
    order: 20,
    title: 'Who needs bullets anyway',
    description: 'Ram into 100 things',
    statKey: 'ramThingsDestroyed',
    target: 100,
    category: 'ramming'
  },
  {
    id: 'ram_3000',
    order: 21,
    title: 'Look mom, no cannons!',
    description: 'Ram into 3000 things',
    statKey: 'ramThingsDestroyed',
    target: 3000,
    category: 'ramming'
  },
  {
    id: 'max_move_speed',
    order: 22,
    title: '2fast4u',
    description: 'Upgrade Movement Speed to its maximum value',
    statKey: 'maxStatMoveSpeed',
    target: 7,
    category: 'upgrades',
    statThemeKey: 'moveSpeed'
  },
  {
    id: 'max_reload_speed',
    order: 23,
    title: 'Ratatatatatatatatata',
    description: 'Upgrade Reload to its maximum value',
    statKey: 'maxStatReloadSpeed',
    target: 7,
    category: 'upgrades',
    statThemeKey: 'reloadSpeed'
  },
  {
    id: 'max_bullet_damage',
    order: 24,
    title: 'More dangerous than it looks',
    description: 'Upgrade Bullet Damage to its maximum value',
    statKey: 'maxStatShellDamage',
    target: 7,
    category: 'upgrades',
    statThemeKey: 'shellDamage'
  },
  {
    id: 'max_bullet_penetration',
    order: 25,
    title: "There's no stopping it!",
    description: 'Upgrade Bullet Penetration to its maximum value',
    statKey: 'maxStatShellPenetration',
    target: 7,
    category: 'upgrades',
    statThemeKey: 'shellPenetration'
  },
  {
    id: 'max_bullet_speed',
    order: 26,
    title: 'Mach 4',
    description: 'Upgrade Bullet Speed to its maximum value',
    statKey: 'maxStatShellSpeed',
    target: 7,
    category: 'upgrades',
    statThemeKey: 'shellSpeed'
  },
  {
    id: 'max_body_damage',
    order: 27,
    title: "Don't touch me",
    description: 'Upgrade Body Damage to its maximum value',
    statKey: 'maxStatBodyDamage',
    target: 7,
    category: 'upgrades',
    statThemeKey: 'bodyDamage'
  },
  {
    id: 'max_health',
    order: 28,
    title: 'Indestructible',
    description: 'Upgrade Max Health to its maximum value',
    statKey: 'maxStatMaxHp',
    target: 7,
    category: 'upgrades',
    statThemeKey: 'maxHp'
  },
  {
    id: 'max_health_regen',
    order: 29,
    title: 'Self-repairing',
    description: 'Upgrade Health Regen to its maximum value',
    statKey: 'maxStatRegenRate',
    target: 7,
    category: 'upgrades',
    statThemeKey: 'regenRate'
  }
];

export const ACHIEVEMENTS_CONFIG = RAW_ACHIEVEMENTS_CONFIG.map((ach, index) => {
  const explicitTheme = ach.statThemeKey ? STAT_DEF_BY_KEY[ach.statThemeKey] : null;
  const theme = explicitTheme || (UPGRADE_BAR_THEMES.length > 0
    ? UPGRADE_BAR_THEMES[index % UPGRADE_BAR_THEMES.length]
    : null);
  return {
    ...ach,
    barColor: theme?.color || ach.badgeColor || '#40f5ff',
    barGradient: theme?.gradient || ach.badgeColor || '#40f5ff'
  };
});

export const ACHIEVEMENT_BY_ID = Object.fromEntries(
  ACHIEVEMENTS_CONFIG.map((ach) => [ach.id, ach])
);

export function getAchievementStatValue(achievementStats = {}, statKey = '') {
  const enemies = Math.max(0, Math.floor(Number(achievementStats?.enemiesDestroyed) || 0));
  const shapes = Math.max(0, Math.floor(Number(achievementStats?.shapesDestroyed) || 0));
  const squares = Math.max(0, Math.floor(Number(achievementStats?.squaresDestroyed) || 0));
  const bosses = Math.max(0, Math.floor(Number(achievementStats?.bossesKilled) || 0));
  const maxPoints = Math.max(0, Math.floor(Number(achievementStats?.maxPoints) || 0));
  const maxLatencyMs = Math.max(0, Math.floor(Number(achievementStats?.maxLatencyMs) || 0));
  const basicMaxLevel = Math.max(0, Math.floor(Number(achievementStats?.basicMaxLevel) || 0));
  const ramThingsDestroyed = Math.max(0, Math.floor(Number(achievementStats?.ramThingsDestroyed) || 0));

  if (statKey === 'enemiesDestroyed') return enemies;
  if (statKey === 'shapesDestroyed') return shapes;
  if (statKey === 'squaresDestroyed') return squares;
  if (statKey === 'thingsDestroyed') return enemies + shapes;
  if (statKey === 'bossesKilled') return bosses;
  if (statKey === 'maxPoints') return maxPoints;
  if (statKey === 'maxLatencyMs') return maxLatencyMs;
  if (statKey === 'basicMaxLevel') return basicMaxLevel;
  if (statKey === 'ramThingsDestroyed') return ramThingsDestroyed;
  if (statKey === 'maxStatMoveSpeed') return Math.max(0, Math.floor(Number(achievementStats?.maxStatMoveSpeed) || 0));
  if (statKey === 'maxStatReloadSpeed') return Math.max(0, Math.floor(Number(achievementStats?.maxStatReloadSpeed) || 0));
  if (statKey === 'maxStatShellDamage') return Math.max(0, Math.floor(Number(achievementStats?.maxStatShellDamage) || 0));
  if (statKey === 'maxStatShellPenetration') return Math.max(0, Math.floor(Number(achievementStats?.maxStatShellPenetration) || 0));
  if (statKey === 'maxStatShellSpeed') return Math.max(0, Math.floor(Number(achievementStats?.maxStatShellSpeed) || 0));
  if (statKey === 'maxStatBodyDamage') return Math.max(0, Math.floor(Number(achievementStats?.maxStatBodyDamage) || 0));
  if (statKey === 'maxStatMaxHp') return Math.max(0, Math.floor(Number(achievementStats?.maxStatMaxHp) || 0));
  if (statKey === 'maxStatRegenRate') return Math.max(0, Math.floor(Number(achievementStats?.maxStatRegenRate) || 0));
  return 0;
}

export function getAchievementProgress(achievement, saveData = {}) {
  const stats = saveData?.achievementStats || {};
  const unlockedSet = new Set(Array.isArray(saveData?.unlockedAchievements) ? saveData.unlockedAchievements : []);
  const target = Math.max(1, Number(achievement?.target) || 1);
  const current = getAchievementStatValue(stats, achievement?.statKey);
  const unlocked = unlockedSet.has(achievement?.id) || current >= target;
  const clamped = unlocked ? target : Math.min(target, current);
  const pct = Math.min(100, Math.round((clamped / target) * 1000) / 10);

  return {
    current: clamped,
    rawValue: current,
    target,
    pct,
    unlocked
  };
}

export function getAchievementCounts(saveData = {}) {
  const totalCount = ACHIEVEMENTS_CONFIG.length;
  let unlockedCount = 0;
  for (let i = 0; i < ACHIEVEMENTS_CONFIG.length; i++) {
    if (getAchievementProgress(ACHIEVEMENTS_CONFIG[i], saveData).unlocked) {
      unlockedCount++;
    }
  }
  return { unlockedCount, totalCount };
}
