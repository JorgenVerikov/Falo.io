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
    id: 'enemies_5000',
    order: 5,
    title: 'Are you not entertained?',
    description: 'Destroy 5000 enemies',
    statKey: 'enemiesDestroyed',
    target: 5000,
    category: 'enemies',
    badgeColor: '#ff9d5c',
    badgeBorder: '#a6541c'
  },
  {
    id: 'enemies_10000',
    order: 6,
    title: 'Over 9,000',
    description: 'Destroy 10000 enemies',
    statKey: 'enemiesDestroyed',
    target: 10000,
    category: 'enemies',
    badgeColor: '#3d98ff',
    badgeBorder: '#1554a6'
  },
  {
    id: 'enemies_25000',
    order: 7,
    title: 'I can do this all day',
    description: 'Destroy 25000 enemies',
    statKey: 'enemiesDestroyed',
    target: 25000,
    category: 'enemies',
    badgeColor: '#8b45ff',
    badgeBorder: '#4c1ba3'
  },
  {
    id: 'enemies_50000',
    order: 8,
    title: 'Rip and tear',
    description: 'Destroy 50000 enemies',
    statKey: 'enemiesDestroyed',
    target: 50000,
    category: 'enemies',
    badgeColor: '#ff3bff',
    badgeBorder: '#941494'
  },
  {
    id: 'enemies_100000',
    order: 9,
    title: 'MORE! MORE!',
    description: 'Destroy 100000 enemies',
    statKey: 'enemiesDestroyed',
    target: 100000,
    category: 'enemies',
    badgeColor: '#ff4747',
    badgeBorder: '#961515'
  },
  {
    id: 'enemies_250000',
    order: 10,
    title: 'I want every gun we have...',
    description: 'Destroy 250000 enemies',
    statKey: 'enemiesDestroyed',
    target: 250000,
    category: 'enemies',
    badgeColor: '#ffe948',
    badgeBorder: '#a38d0c'
  },
  {
    id: 'first_thing',
    order: 11,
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
    order: 12,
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
    order: 13,
    title: 'Destroy EVERYTHING',
    description: 'Destroy 10000 things',
    statKey: 'thingsDestroyed',
    target: 10000,
    category: 'general',
    badgeColor: '#ff3bff',
    badgeBorder: '#941494'
  },
  {
    id: 'things_50000',
    order: 14,
    title: 'Perfectly balanced',
    description: 'Destroy 50000 things',
    statKey: 'thingsDestroyed',
    target: 50000,
    category: 'general',
    badgeColor: '#40f5ff',
    badgeBorder: '#0d7e8a'
  },
  {
    id: 'things_100000',
    order: 15,
    title: 'Everything must go',
    description: 'Destroy 100000 things',
    statKey: 'thingsDestroyed',
    target: 100000,
    category: 'general',
    badgeColor: '#7eff45',
    badgeBorder: '#358f12'
  },
  {
    id: 'squares_10',
    order: 19,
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
    order: 20,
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
    order: 21,
    title: 'These squares gotta go',
    description: 'Destroy 10000 squares',
    statKey: 'squaresDestroyed',
    target: 10000,
    category: 'shapes',
    badgeColor: '#7eff45',
    badgeBorder: '#358f12'
  },
  {
    id: 'squares_50000',
    order: 22,
    title: 'Be there or be square',
    description: 'Destroy 50000 squares',
    statKey: 'squaresDestroyed',
    target: 50000,
    category: 'shapes'
  },
  {
    id: 'egg_hunter',
    order: 23,
    title: 'Green Eggs and Bam',
    description: 'Destroy 50 Eggs',
    statKey: 'eggsDestroyed',
    target: 50,
    category: 'shapes'
  },
  {
    id: 'eggs_250',
    order: 24,
    title: 'Can I offer you an egg?',
    description: 'Destroy 250 Eggs',
    statKey: 'eggsDestroyed',
    target: 250,
    category: 'shapes'
  },
  {
    id: 'triangles_500',
    order: 25,
    title: 'Illuminati unconfirmed',
    description: 'Destroy 500 triangles',
    statKey: 'trianglesDestroyed',
    target: 500,
    category: 'shapes'
  },
  {
    id: 'triangles_2500',
    order: 26,
    title: 'The Triforce is broken',
    description: 'Destroy 2500 triangles',
    statKey: 'trianglesDestroyed',
    target: 2500,
    category: 'shapes'
  },
  {
    id: 'pentagons_250',
    order: 27,
    title: 'Not the Pentagon!',
    description: 'Destroy 250 pentagons',
    statKey: 'pentagonsDestroyed',
    target: 250,
    category: 'shapes'
  },
  {
    id: 'pentagons_1000',
    order: 28,
    title: 'Pentagon breach',
    description: 'Destroy 1000 pentagons',
    statKey: 'pentagonsDestroyed',
    target: 1000,
    category: 'shapes'
  },
  {
    id: 'hexagons_50',
    order: 29,
    title: 'Hexagons are the bestagons',
    description: 'Destroy 50 hexagons',
    statKey: 'hexagonsDestroyed',
    target: 50,
    category: 'shapes'
  },
  {
    id: 'heptagons_25',
    order: 30,
    title: 'Seven sides of fury',
    description: 'Destroy 25 heptagons',
    statKey: 'heptagonsDestroyed',
    target: 25,
    category: 'shapes'
  },
  {
    id: 'octagons_10',
    order: 31,
    title: 'Stop right there!',
    description: 'Destroy 10 octagons',
    statKey: 'octagonsDestroyed',
    target: 10,
    category: 'shapes'
  },
  {
    id: 'alpha_shape_1',
    order: 32,
    title: 'Big Chungus spotted',
    description: 'Destroy an Alpha shape',
    statKey: 'alphaShapesDestroyed',
    target: 1,
    category: 'shapes'
  },
  {
    id: 'alpha_shape_25',
    order: 33,
    title: 'There is always a bigger fish',
    description: 'Destroy 25 Alpha shapes',
    statKey: 'alphaShapesDestroyed',
    target: 25,
    category: 'shapes'
  },
  {
    id: 'omega_shape_1',
    order: 34,
    title: 'Final boss of geometry',
    description: 'Destroy an Omega shape',
    statKey: 'omegaShapesDestroyed',
    target: 1,
    category: 'shapes'
  },
  {
    id: 'omega_shape_10',
    order: 35,
    title: 'Absolute unit',
    description: 'Destroy 10 Omega shapes',
    statKey: 'omegaShapesDestroyed',
    target: 10,
    category: 'shapes'
  },
  {
    id: 'props_25',
    order: 36,
    title: 'I was Groot',
    description: 'Destroy 25 trees',
    statKey: 'propsDestroyed',
    target: 25,
    category: 'shapes'
  },
  {
    id: 'crashers_100',
    order: 37,
    title: 'No biting',
    description: 'Destroy 100 Crashers',
    statKey: 'crashersDestroyed',
    target: 100,
    category: 'shapes'
  },
  {
    id: 'crashers_500',
    order: 38,
    title: "They're in the walls!",
    description: 'Destroy 500 Crashers',
    statKey: 'crashersDestroyed',
    target: 500,
    category: 'shapes'
  },
  {
    id: 'shiny_shape',
    order: 39,
    title: 'Full-odds shiny',
    description: 'Destroy a Shiny shape',
    statKey: 'shinyShapesDestroyed',
    target: 1,
    category: 'shapes'
  },
  {
    id: 'shiny_shape_5',
    order: 40,
    title: 'Shiny charm equipped',
    description: 'Destroy 5 Shiny shapes',
    statKey: 'shinyShapesDestroyed',
    target: 5,
    category: 'shapes'
  },
  {
    id: 'legendary_shape',
    order: 41,
    title: 'Never tell me the odds',
    description: 'Destroy a Legendary shape',
    statKey: 'legendaryShapesDestroyed',
    target: 1,
    category: 'shapes'
  },
  {
    id: 'rainbow_shape',
    order: 42,
    title: 'Taste the rainbow',
    description: 'Destroy a Legendary Rainbow shape',
    statKey: 'rainbowShapesDestroyed',
    target: 1,
    category: 'shapes'
  },
  {
    id: 'glossary_5',
    order: 43,
    title: 'Know thy enemy',
    description: 'Defeat 5 different enemy types',
    statKey: 'uniqueEnemiesKilled',
    target: 5,
    category: 'enemies'
  },
  {
    id: 'glossary_10',
    order: 44,
    title: 'Pokedex halfway',
    description: 'Defeat 10 different enemy types',
    statKey: 'uniqueEnemiesKilled',
    target: 10,
    category: 'enemies'
  },
  {
    id: 'glossary_15',
    order: 45,
    title: 'Field researcher',
    description: 'Defeat 15 different enemy types',
    statKey: 'uniqueEnemiesKilled',
    target: 15,
    category: 'enemies'
  },
  {
    id: 'boss_1',
    order: 46,
    title: 'That was tough',
    description: 'Kill a boss',
    statKey: 'bossesKilled',
    target: 1,
    category: 'bosses'
  },
  {
    id: 'boss_10',
    order: 47,
    title: 'Boss Hunter',
    description: 'Kill 10 bosses',
    statKey: 'bossesKilled',
    target: 10,
    category: 'bosses'
  },
  {
    id: 'boss_25',
    order: 48,
    title: 'Why do I hear boss music?',
    description: 'Kill 25 bosses',
    statKey: 'bossesKilled',
    target: 25,
    category: 'bosses'
  },
  {
    id: 'boss_50',
    order: 49,
    title: 'I am the one who knocks',
    description: 'Kill 50 bosses',
    statKey: 'bossesKilled',
    target: 50,
    category: 'bosses'
  },
  {
    id: 'boss_100',
    order: 50,
    title: 'You dare oppose me?',
    description: 'Kill 100 bosses',
    statKey: 'bossesKilled',
    target: 100,
    category: 'bosses'
  },
  {
    id: 'boss_250',
    order: 51,
    title: 'Another one',
    description: 'Kill 250 bosses',
    statKey: 'bossesKilled',
    target: 250,
    category: 'bosses'
  },
  {
    id: 'boss_500',
    order: 52,
    title: "This isn't even my final form",
    description: 'Kill 500 bosses',
    statKey: 'bossesKilled',
    target: 500,
    category: 'bosses'
  },
  {
    id: 'ares_defeated',
    order: 53,
    title: 'Even crowns fall',
    description: 'Defeat Sovereign',
    statKey: 'aresDefeated',
    target: 1,
    category: 'story'
  },
  {
    id: 'ares_5',
    order: 54,
    title: 'How many times old man?',
    description: 'Defeat Sovereign 5 times',
    statKey: 'aresDefeated',
    target: 5,
    category: 'story'
  },
  {
    id: 'story_complete',
    order: 55,
    title: '31st stood its ground',
    description: 'Complete Story Mode',
    statKey: 'storyCompletions',
    target: 1,
    category: 'story'
  },
  {
    id: 'story_3',
    order: 56,
    title: 'Groundhog Day',
    description: 'Complete Story Mode 3 times',
    statKey: 'storyCompletions',
    target: 3,
    category: 'story'
  },
  {
    id: 'wave_10',
    order: 57,
    title: 'Warming up',
    description: 'Reach wave 10',
    statKey: 'maxWave',
    target: 10,
    category: 'waves'
  },
  {
    id: 'wave_25',
    order: 58,
    title: 'Hold the door',
    description: 'Reach wave 25',
    statKey: 'maxWave',
    target: 25,
    category: 'waves'
  },
  {
    id: 'wave_50',
    order: 59,
    title: 'Halfway there',
    description: 'Reach wave 50',
    statKey: 'maxWave',
    target: 50,
    category: 'waves'
  },
  {
    id: 'wave_80',
    order: 60,
    title: 'The storm breaks',
    description: 'Reach wave 80',
    statKey: 'maxWave',
    target: 80,
    category: 'waves'
  },
  {
    id: 'wave_100',
    order: 61,
    title: 'To infinity and beyond',
    description: 'Reach wave 100',
    statKey: 'maxWave',
    target: 100,
    category: 'waves'
  },
  {
    id: 'wave_125',
    order: 62,
    title: "I didn't hear no bell",
    description: 'Reach wave 125',
    statKey: 'maxWave',
    target: 125,
    category: 'waves'
  },
  {
    id: 'wave_150',
    order: 63,
    title: 'Still standing',
    description: 'Reach wave 150',
    statKey: 'maxWave',
    target: 150,
    category: 'waves'
  },
  {
    id: 'waves_skipped_10',
    order: 64,
    title: 'Skip the cutscene',
    description: 'Skip 10 waves',
    statKey: 'wavesSkipped',
    target: 10,
    category: 'waves'
  },
  {
    id: 'waves_skipped_50',
    order: 65,
    title: 'King Crimson',
    description: 'Skip 50 waves',
    statKey: 'wavesSkipped',
    target: 50,
    category: 'waves'
  },
  {
    id: 'revive_1',
    order: 66,
    title: 'Heroes never die',
    description: 'Revive a downed ally',
    statKey: 'alliesRevived',
    target: 1,
    category: 'squad'
  },
  {
    id: 'revive_10',
    order: 67,
    title: 'What is dead may never die',
    description: 'Revive 10 downed allies',
    statKey: 'alliesRevived',
    target: 10,
    category: 'squad'
  },
  {
    id: 'revive_50',
    order: 68,
    title: 'On your left',
    description: 'Revive 50 downed allies',
    statKey: 'alliesRevived',
    target: 50,
    category: 'squad'
  },
  {
    id: 'revive_100',
    order: 69,
    title: 'Mercy main btw',
    description: 'Revive 100 downed allies',
    statKey: 'alliesRevived',
    target: 100,
    category: 'squad'
  },
  {
    id: 'ammo_rack_1',
    order: 70,
    title: 'Gone, reduced to atoms',
    description: 'Witness an enemy ammo rack detonation',
    statKey: 'ammoRacksWitnessed',
    target: 1,
    category: 'combat'
  },
  {
    id: 'ammo_rack_25',
    order: 71,
    title: "That's a lotta damage",
    description: 'Witness 25 ammo rack detonations',
    statKey: 'ammoRacksWitnessed',
    target: 25,
    category: 'combat'
  },
  {
    id: 'ammo_rack_100',
    order: 72,
    title: 'Kaboom? Yes, Rico, kaboom.',
    description: 'Witness 100 ammo rack detonations',
    statKey: 'ammoRacksWitnessed',
    target: 100,
    category: 'combat'
  },
  {
    id: 'runs_1',
    order: 73,
    title: 'And so it begins',
    description: 'Complete your first run',
    statKey: 'totalRuns',
    target: 1,
    category: 'combat'
  },
  {
    id: 'runs_25',
    order: 74,
    title: 'Back for seconds',
    description: 'Complete 25 runs',
    statKey: 'totalRuns',
    target: 25,
    category: 'combat'
  },
  {
    id: 'runs_100',
    order: 75,
    title: 'No life, just tanks',
    description: 'Complete 100 runs',
    statKey: 'totalRuns',
    target: 100,
    category: 'combat'
  },
  {
    id: 'deaths_1',
    order: 76,
    title: 'YOU DIED',
    description: 'Get destroyed once',
    statKey: 'totalDeaths',
    target: 1,
    category: 'combat'
  },
  {
    id: 'deaths_25',
    order: 77,
    title: "'Tis but a scratch",
    description: 'Get destroyed 25 times',
    statKey: 'totalDeaths',
    target: 25,
    category: 'combat'
  },
  {
    id: 'deaths_100',
    order: 78,
    title: 'Live. Die. Repeat.',
    description: 'Get destroyed 100 times',
    statKey: 'totalDeaths',
    target: 100,
    category: 'combat'
  },
  {
    id: 'score_1k',
    order: 79,
    title: "Eh, you're trying",
    description: 'Reach 1k points',
    statKey: 'maxPoints',
    target: 1000,
    category: 'score'
  },
  {
    id: 'score_10k',
    order: 80,
    title: 'Starting to git gud',
    description: 'Reach 10k points',
    statKey: 'maxPoints',
    target: 10000,
    category: 'score'
  },
  {
    id: 'score_100k',
    order: 81,
    title: "You aren't that bad at this",
    description: 'Reach 100k points',
    statKey: 'maxPoints',
    target: 100000,
    category: 'score'
  },
  {
    id: 'score_1m',
    order: 82,
    title: "Okay you're pretty good",
    description: 'Reach 1m points',
    statKey: 'maxPoints',
    target: 1000000,
    category: 'score'
  },
  {
    id: 'score_2_5m',
    order: 83,
    title: "Look at me, I'm the captain now",
    description: 'Reach 2.5m points',
    statKey: 'maxPoints',
    target: 2500000,
    category: 'score'
  },
  {
    id: 'score_5m',
    order: 84,
    title: 'One does not simply...',
    description: 'Reach 5m points',
    statKey: 'maxPoints',
    target: 5000000,
    category: 'score'
  },
  {
    id: 'score_10m',
    order: 85,
    title: "We're gonna need a bigger score",
    description: 'Reach 10m points',
    statKey: 'maxPoints',
    target: 10000000,
    category: 'score'
  },
  {
    id: 'score_50m',
    order: 86,
    title: 'Unlimited power',
    description: 'Reach 50m points',
    statKey: 'maxPoints',
    target: 50000000,
    category: 'score'
  },
  {
    id: 'score_100m',
    order: 87,
    title: 'Why are we still here?',
    description: 'Reach 100m points',
    statKey: 'maxPoints',
    target: 100000000,
    category: 'score'
  },
  {
    id: 'score_1b',
    order: 88,
    title: 'One BILLION points',
    description: 'Reach 1b points',
    statKey: 'maxPoints',
    target: 1000000000,
    category: 'score'
  },
  {
    id: 'lag_1000',
    order: 89,
    title: 'LAAAAAAAAAAAAG',
    description: 'Play with over 1000 ms of latency',
    statKey: 'maxLatencyMs',
    target: 1000,
    category: 'network'
  },
  {
    id: 'lag_2500',
    order: 90,
    title: "I'll be back... in 2.5s",
    description: 'Play with over 2500 ms of latency',
    statKey: 'maxLatencyMs',
    target: 2500,
    category: 'network'
  },
  {
    id: 'lag_5000',
    order: 91,
    title: 'ZA WARUDO!',
    description: 'Play with over 5000 ms of latency',
    statKey: 'maxLatencyMs',
    target: 5000,
    category: 'network'
  },
  {
    id: 'lag_8000',
    order: 92,
    title: "Dormammu, I've come to buffer",
    description: 'Play with over 8000 ms of latency',
    statKey: 'maxLatencyMs',
    target: 8000,
    category: 'network'
  },
  {
    id: 'lag_10000',
    order: 93,
    title: 'Is it possible to learn this ping?',
    description: 'Play with over 10000 ms of latency',
    statKey: 'maxLatencyMs',
    target: 10000,
    category: 'network'
  },
  {
    id: 'basic_lvl_45',
    order: 94,
    title: 'There are other classes?',
    description: 'Get to level 45 as a Basic Tank',
    statKey: 'basicMaxLevel',
    target: 45,
    category: 'progression'
  },
  {
    id: 'ram_1',
    order: 95,
    title: 'It hurts when I do this',
    description: 'Ram into something',
    statKey: 'ramThingsDestroyed',
    target: 1,
    category: 'ramming'
  },
  {
    id: 'ram_100',
    order: 96,
    title: 'Who needs bullets anyway',
    description: 'Ram into 100 things',
    statKey: 'ramThingsDestroyed',
    target: 100,
    category: 'ramming'
  },
  {
    id: 'ram_3000',
    order: 97,
    title: 'Look mom, no cannons!',
    description: 'Ram into 3000 things',
    statKey: 'ramThingsDestroyed',
    target: 3000,
    category: 'ramming'
  },
  {
    id: 'ram_10000',
    order: 98,
    title: 'Choo choo!',
    description: 'Ram into 10000 things',
    statKey: 'ramThingsDestroyed',
    target: 10000,
    category: 'ramming'
  },
  {
    id: 'max_move_speed',
    order: 99,
    title: '2fast4u',
    description: 'Upgrade Movement Speed to its maximum value',
    statKey: 'maxStatMoveSpeed',
    target: 7,
    category: 'upgrades',
    statThemeKey: 'moveSpeed'
  },
  {
    id: 'max_reload_speed',
    order: 100,
    title: 'Ratatatatatatatatata',
    description: 'Upgrade Reload to its maximum value',
    statKey: 'maxStatReloadSpeed',
    target: 7,
    category: 'upgrades',
    statThemeKey: 'reloadSpeed'
  },
  {
    id: 'max_bullet_damage',
    order: 101,
    title: 'More dangerous than it looks',
    description: 'Upgrade Bullet Damage to its maximum value',
    statKey: 'maxStatShellDamage',
    target: 7,
    category: 'upgrades',
    statThemeKey: 'shellDamage'
  },
  {
    id: 'max_bullet_penetration',
    order: 102,
    title: "There's no stopping it!",
    description: 'Upgrade Bullet Penetration to its maximum value',
    statKey: 'maxStatShellPenetration',
    target: 7,
    category: 'upgrades',
    statThemeKey: 'shellPenetration'
  },
  {
    id: 'max_bullet_speed',
    order: 103,
    title: 'Mach 4',
    description: 'Upgrade Bullet Speed to its maximum value',
    statKey: 'maxStatShellSpeed',
    target: 7,
    category: 'upgrades',
    statThemeKey: 'shellSpeed'
  },
  {
    id: 'max_body_damage',
    order: 104,
    title: "Don't touch me",
    description: 'Upgrade Body Damage to its maximum value',
    statKey: 'maxStatBodyDamage',
    target: 7,
    category: 'upgrades',
    statThemeKey: 'bodyDamage'
  },
  {
    id: 'max_health',
    order: 105,
    title: 'Indestructible',
    description: 'Upgrade Max Health to its maximum value',
    statKey: 'maxStatMaxHp',
    target: 7,
    category: 'upgrades',
    statThemeKey: 'maxHp'
  },
  {
    id: 'max_health_regen',
    order: 106,
    title: 'Self-repairing',
    description: 'Upgrade Health Regen to its maximum value',
    statKey: 'maxStatRegenRate',
    target: 7,
    category: 'upgrades',
    statThemeKey: 'regenRate'
  },
  {
    id: 'all_stats_maxed',
    order: 107,
    title: 'Jack of all barrels',
    description: 'Max out every upgrade stat at least once',
    statKey: 'allStatsMaxed',
    target: 8,
    category: 'upgrades'
  },
  {
    id: 'tanks_10',
    order: 108,
    title: 'Small garage',
    description: 'Unlock 10 tanks',
    statKey: 'unlockedTanksCount',
    target: 10,
    category: 'progression'
  },
  {
    id: 'tanks_25',
    order: 109,
    title: "Gotta collect 'em all",
    description: 'Unlock 25 tanks',
    statKey: 'unlockedTanksCount',
    target: 25,
    category: 'progression'
  },
  {
    id: 'tanks_50',
    order: 110,
    title: 'I need guns. Lots of guns.',
    description: 'Unlock 50 tanks',
    statKey: 'unlockedTanksCount',
    target: 50,
    category: 'progression'
  },
  {
    id: 'tanks_75',
    order: 111,
    title: "Hoarder's garage",
    description: 'Unlock 75 tanks',
    statKey: 'unlockedTanksCount',
    target: 75,
    category: 'progression'
  },
  {
    id: 'tanks_100',
    order: 112,
    title: "Tony Stark's basement",
    description: 'Unlock 100 tanks',
    statKey: 'unlockedTanksCount',
    target: 100,
    category: 'progression'
  },
  {
    id: 'colors_5',
    order: 113,
    title: 'Fresh coat of paint',
    description: 'Unlock 5 paint themes',
    statKey: 'unlockedColorsCount',
    target: 5,
    category: 'collection'
  },
  {
    id: 'colors_15',
    order: 114,
    title: 'Bob Ross approved',
    description: 'Unlock 15 paint themes',
    statKey: 'unlockedColorsCount',
    target: 15,
    category: 'collection'
  },
  {
    id: 'gacha_1',
    order: 115,
    title: "Let's go gambling!",
    description: 'Spin the Supply Crate once',
    statKey: 'gachaSpins',
    target: 1,
    category: 'collection'
  },
  {
    id: 'gacha_10',
    order: 116,
    title: 'Just one more spin',
    description: 'Spin the Supply Crate 10 times',
    statKey: 'gachaSpins',
    target: 10,
    category: 'collection'
  },
  {
    id: 'daily_1',
    order: 117,
    title: 'Early bird',
    description: 'Claim a Daily Reward',
    statKey: 'dailyRewardsClaimed',
    target: 1,
    category: 'collection'
  },
  {
    id: 'daily_7',
    order: 118,
    title: 'Creature of habit',
    description: 'Claim 7 Daily Rewards',
    statKey: 'dailyRewardsClaimed',
    target: 7,
    category: 'collection'
  },
  {
    id: 'daily_30',
    order: 119,
    title: 'Monthly subscription',
    description: 'Claim 30 Daily Rewards',
    statKey: 'dailyRewardsClaimed',
    target: 30,
    category: 'collection'
  },
  {
    id: 'coins_10000',
    order: 120,
    title: 'Here comes the money',
    description: 'Earn 10000 total coins',
    statKey: 'totalCoinsEarned',
    target: 10000,
    category: 'economy'
  },
  {
    id: 'coins_100000',
    order: 121,
    title: 'Scrooge McDuck',
    description: 'Earn 100000 total coins',
    statKey: 'totalCoinsEarned',
    target: 100000,
    category: 'economy'
  },
  {
    id: 'coins_1000000',
    order: 122,
    title: "I'm gonna be rich!",
    description: 'Earn 1000000 total coins',
    statKey: 'totalCoinsEarned',
    target: 1000000,
    category: 'economy'
  },
  {
    id: 'account_lvl_25',
    order: 123,
    title: 'Seasoned operator',
    description: 'Reach account level 25',
    statKey: 'accountLevel',
    target: 25,
    category: 'progression'
  },
  {
    id: 'account_lvl_50',
    order: 124,
    title: 'High ground achieved',
    description: 'Reach account level 50',
    statKey: 'accountLevel',
    target: 50,
    category: 'progression'
  },
  {
    id: 'account_lvl_100',
    order: 125,
    title: 'Built this in a cave',
    description: 'Reach account level 100',
    statKey: 'accountLevel',
    target: 100,
    category: 'progression'
  },
  {
    id: 'account_lvl_150',
    order: 126,
    title: 'Level cap? Never heard of it',
    description: 'Reach account level 150',
    statKey: 'accountLevel',
    target: 150,
    category: 'progression'
  },
  {
    id: 'playtime_1h',
    order: 127,
    title: 'Just one more turn',
    description: 'Spend 1 hour in battle',
    statKey: 'totalPlayTimeSec',
    target: 3600,
    category: 'time'
  },
  {
    id: 'playtime_5h',
    order: 128,
    title: "I'm somewhat of a driver myself",
    description: 'Spend 5 hours in battle',
    statKey: 'totalPlayTimeSec',
    target: 18000,
    category: 'time'
  },
  {
    id: 'playtime_24h',
    order: 129,
    title: 'Touch grass',
    description: 'Spend 24 hours in battle',
    statKey: 'totalPlayTimeSec',
    target: 86400,
    category: 'time'
  },
  {
    id: 'playtime_50h',
    order: 130,
    title: 'Two whole days',
    description: 'Spend 50 hours in battle',
    statKey: 'totalPlayTimeSec',
    target: 180000,
    category: 'time'
  },
  {
    id: 'playtime_100h',
    order: 131,
    title: 'Century club',
    description: 'Spend 100 hours in battle',
    statKey: 'totalPlayTimeSec',
    target: 360000,
    category: 'time'
  }
];

export const ACHIEVEMENTS_CONFIG = RAW_ACHIEVEMENTS_CONFIG.map((ach, index) => {
  const explicitTheme = ach.statThemeKey ? STAT_DEF_BY_KEY[ach.statThemeKey] : null;
  const theme = explicitTheme || (UPGRADE_BAR_THEMES.length > 0
    ? UPGRADE_BAR_THEMES[index % UPGRADE_BAR_THEMES.length]
    : null);
  return {
    ...ach,
    order: index + 1,
    barColor: theme?.color || ach.badgeColor || '#40f5ff',
    barGradient: theme?.gradient || ach.badgeColor || '#40f5ff'
  };
});

export const ACHIEVEMENT_BY_ID = Object.fromEntries(
  ACHIEVEMENTS_CONFIG.map((ach) => [ach.id, ach])
);

export function getAchievementStatValue(achievementStats = {}, statKey = '', saveData = null) {
  const num = (val) => Math.max(0, Math.floor(Number(val) || 0));
  const enemies = num(achievementStats?.enemiesDestroyed);
  const shapes = num(achievementStats?.shapesDestroyed);
  const squares = num(achievementStats?.squaresDestroyed);
  const bosses = num(achievementStats?.bossesKilled);
  const maxPoints = num(achievementStats?.maxPoints);
  const maxLatencyMs = num(achievementStats?.maxLatencyMs);
  const basicMaxLevel = num(achievementStats?.basicMaxLevel);
  const ramThingsDestroyed = num(achievementStats?.ramThingsDestroyed);

  if (statKey === 'enemiesDestroyed') return enemies;
  if (statKey === 'shapesDestroyed') return shapes;
  if (statKey === 'squaresDestroyed') return squares;
  if (statKey === 'eggsDestroyed') return num(achievementStats?.eggsDestroyed);
  if (statKey === 'trianglesDestroyed') return num(achievementStats?.trianglesDestroyed);
  if (statKey === 'pentagonsDestroyed') return num(achievementStats?.pentagonsDestroyed);
  if (statKey === 'hexagonsDestroyed') return num(achievementStats?.hexagonsDestroyed);
  if (statKey === 'heptagonsDestroyed') return num(achievementStats?.heptagonsDestroyed);
  if (statKey === 'octagonsDestroyed') return num(achievementStats?.octagonsDestroyed);
  if (statKey === 'alphaShapesDestroyed') return num(achievementStats?.alphaShapesDestroyed);
  if (statKey === 'omegaShapesDestroyed') return num(achievementStats?.omegaShapesDestroyed);
  if (statKey === 'propsDestroyed') return num(achievementStats?.propsDestroyed);
  if (statKey === 'crashersDestroyed') return num(achievementStats?.crashersDestroyed);
  if (statKey === 'shinyShapesDestroyed') return num(achievementStats?.shinyShapesDestroyed);
  if (statKey === 'legendaryShapesDestroyed') return num(achievementStats?.legendaryShapesDestroyed);
  if (statKey === 'rainbowShapesDestroyed') return num(achievementStats?.rainbowShapesDestroyed);
  if (statKey === 'uniqueEnemiesKilled') {
    const enemyKills = saveData?.enemyKills && typeof saveData.enemyKills === 'object' ? saveData.enemyKills : {};
    const liveCount = Object.values(enemyKills).filter((v) => num(v) > 0).length;
    return Math.max(num(achievementStats?.uniqueEnemiesKilled), liveCount);
  }
  if (statKey === 'thingsDestroyed') return enemies + shapes;
  if (statKey === 'bossesKilled') return bosses;
  if (statKey === 'aresDefeated') {
    const killedAres = saveData?.enemyKills?.ares > 0 ? 1 : 0;
    return Math.max(num(achievementStats?.aresDefeated), killedAres);
  }
  if (statKey === 'storyCompletions') return num(achievementStats?.storyCompletions);
  if (statKey === 'maxWave') return Math.max(num(achievementStats?.maxWave), num(saveData?.maxWave));
  if (statKey === 'wavesSkipped') return num(achievementStats?.wavesSkipped);
  if (statKey === 'alliesRevived') return num(achievementStats?.alliesRevived);
  if (statKey === 'ammoRacksWitnessed') return num(achievementStats?.ammoRacksWitnessed);
  if (statKey === 'totalRuns') return num(achievementStats?.totalRuns);
  if (statKey === 'totalDeaths') return num(achievementStats?.totalDeaths);
  if (statKey === 'totalPlayTimeSec') return num(achievementStats?.totalPlayTimeSec);
  if (statKey === 'unlockedTanksCount') {
    const liveCount = Array.isArray(saveData?.unlockedChassis) ? saveData.unlockedChassis.length : 0;
    return Math.max(num(achievementStats?.unlockedTanksCount), liveCount);
  }
  if (statKey === 'unlockedColorsCount') {
    const liveCount = Array.isArray(saveData?.unlockedColors) ? saveData.unlockedColors.length : 0;
    return Math.max(num(achievementStats?.unlockedColorsCount), liveCount);
  }
  if (statKey === 'gachaSpins') return num(achievementStats?.gachaSpins);
  if (statKey === 'dailyRewardsClaimed') {
    const liveClaims = num(saveData?.dailyRewards?.totalClaims);
    return Math.max(num(achievementStats?.dailyRewardsClaimed), liveClaims);
  }
  if (statKey === 'totalCoinsEarned') {
    return Math.max(num(achievementStats?.totalCoinsEarned), num(saveData?.coins));
  }
  if (statKey === 'accountLevel') {
    return Math.max(num(achievementStats?.accountLevel), num(saveData?.accountLevel));
  }
  if (statKey === 'allStatsMaxed') {
    let maxed = 0;
    for (let i = 0; i < ACHIEVEMENT_STAT_UPGRADE_DEFS.length; i++) {
      if (num(achievementStats?.[ACHIEVEMENT_STAT_UPGRADE_DEFS[i].achStatKey]) >= 7) {
        maxed++;
      }
    }
    return maxed;
  }
  if (statKey === 'maxPoints') return maxPoints;
  if (statKey === 'maxLatencyMs') return maxLatencyMs;
  if (statKey === 'basicMaxLevel') return basicMaxLevel;
  if (statKey === 'ramThingsDestroyed') return ramThingsDestroyed;
  if (statKey === 'maxStatMoveSpeed') return num(achievementStats?.maxStatMoveSpeed);
  if (statKey === 'maxStatReloadSpeed') return num(achievementStats?.maxStatReloadSpeed);
  if (statKey === 'maxStatShellDamage') return num(achievementStats?.maxStatShellDamage);
  if (statKey === 'maxStatShellPenetration') return num(achievementStats?.maxStatShellPenetration);
  if (statKey === 'maxStatShellSpeed') return num(achievementStats?.maxStatShellSpeed);
  if (statKey === 'maxStatBodyDamage') return num(achievementStats?.maxStatBodyDamage);
  if (statKey === 'maxStatMaxHp') return num(achievementStats?.maxStatMaxHp);
  if (statKey === 'maxStatRegenRate') return num(achievementStats?.maxStatRegenRate);
  return 0;
}

export function getAchievementProgress(achievement, saveData = {}) {
  const stats = saveData?.achievementStats || {};
  const unlockedSet = new Set(Array.isArray(saveData?.unlockedAchievements) ? saveData.unlockedAchievements : []);
  const target = Math.max(1, Number(achievement?.target) || 1);
  const current = getAchievementStatValue(stats, achievement?.statKey, saveData);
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
