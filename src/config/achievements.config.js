/**
 * FALO SURVIVAL - ACHIEVEMENTS CONFIGURATION
 * Milestone achievements, badge colors, and progress helpers.
 */

export const ACHIEVEMENTS_CONFIG = [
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
  }
];

export const ACHIEVEMENT_BY_ID = Object.fromEntries(
  ACHIEVEMENTS_CONFIG.map((ach) => [ach.id, ach])
);

export function getAchievementStatValue(achievementStats = {}, statKey = '') {
  const enemies = Math.max(0, Math.floor(Number(achievementStats?.enemiesDestroyed) || 0));
  const shapes = Math.max(0, Math.floor(Number(achievementStats?.shapesDestroyed) || 0));
  const squares = Math.max(0, Math.floor(Number(achievementStats?.squaresDestroyed) || 0));

  if (statKey === 'enemiesDestroyed') return enemies;
  if (statKey === 'shapesDestroyed') return shapes;
  if (statKey === 'squaresDestroyed') return squares;
  if (statKey === 'thingsDestroyed') return enemies + shapes;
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
