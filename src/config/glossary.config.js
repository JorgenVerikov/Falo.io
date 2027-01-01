/**
 * FALO SURVIVAL - ENEMY GLOSSARY RESEARCH & MASTERY REWARDS
 * Defines multi-tier enemy research milestones (Sighted, Identified, Mastered)
 * and the permanent combat/bounty perks unlocked at mastery.
 */

export const GLOSSARY_MILESTONES = {
  SIGHTED: 1,
  IDENTIFIED: 5
};

const DEFAULT_MASTERY_REWARD = {
  masteryKills: 50,
  damageBonus: 0.02,
  xpBonus: 0,
  perkSummary: '+2% Damage',
  perkLabel: '+2% Damage',
  perkDesc: 'Deals 2% extra damage against this enemy type.'
};

export const ENEMY_MASTERY_REWARDS = {
  chaser: {
    masteryKills: 100,
    damageBonus: 0,
    xpBonus: 0.05,
    perkSummary: '+5% Bounty XP',
    perkLabel: '+5% Bounty XP vs Drones',
    perkDesc: 'Grants 5% extra bounty XP when destroying Drones.'
  },
  spear: {
    masteryKills: 75,
    damageBonus: 0,
    xpBonus: 0.06,
    perkSummary: '+6% Bounty XP',
    perkLabel: '+6% Bounty XP vs Spears',
    perkDesc: 'Grants 6% extra bounty XP when destroying Spears.'
  },
  ranged: {
    masteryKills: 75,
    damageBonus: 0.03,
    xpBonus: 0,
    perkSummary: '+3% Damage',
    perkLabel: '+3% Damage vs Light Tanks',
    perkDesc: 'Deals 3% extra damage against Light Tanks.'
  },
  heavy: {
    masteryKills: 50,
    damageBonus: 0.03,
    xpBonus: 0,
    perkSummary: '+3% Damage',
    perkLabel: '+3% Damage vs Armored Hexes',
    perkDesc: 'Deals 3% extra damage against Armored Hexes.'
  },
  howitzer: {
    masteryKills: 50,
    damageBonus: 0,
    xpBonus: 0.06,
    perkSummary: '+6% Bounty XP',
    perkLabel: '+6% Bounty XP vs Howitzers',
    perkDesc: 'Grants 6% extra bounty XP when destroying Howitzers.'
  },
  watcher: {
    masteryKills: 50,
    damageBonus: 0.04,
    xpBonus: 0,
    perkSummary: '+4% Damage',
    perkLabel: '+4% Damage vs Watchers',
    perkDesc: 'Deals 4% extra damage against Watchers.'
  },
  suppressor: {
    masteryKills: 50,
    damageBonus: 0.03,
    xpBonus: 0,
    perkSummary: '+3% Damage',
    perkLabel: '+3% Damage vs Suppressors',
    perkDesc: 'Deals 3% extra damage against Suppressors.'
  },
  operative: {
    masteryKills: 100,
    damageBonus: 0,
    xpBonus: 0.06,
    perkSummary: '+6% Bounty XP',
    perkLabel: '+6% Bounty XP vs Operatives',
    perkDesc: 'Grants 6% extra bounty XP when destroying Operatives.'
  },
  phantom: {
    masteryKills: 50,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Phantoms',
    perkDesc: 'Deals 5% extra damage against Phantoms.'
  },
  auto_hex: {
    masteryKills: 50,
    damageBonus: 0.04,
    xpBonus: 0,
    perkSummary: '+4% Damage',
    perkLabel: '+4% Damage vs Auto Hexes',
    perkDesc: 'Deals 4% extra damage against Auto Hexes.'
  },
  sapper: {
    masteryKills: 50,
    damageBonus: 0.04,
    xpBonus: 0,
    perkSummary: '+4% Damage',
    perkLabel: '+4% Damage vs Sappers',
    perkDesc: 'Deals 4% extra damage against Sapper units.'
  },
  taskmaster: {
    masteryKills: 50,
    damageBonus: 0.04,
    xpBonus: 0,
    perkSummary: '+4% Damage',
    perkLabel: '+4% Damage vs Taskmasters',
    perkDesc: 'Deals 4% extra damage against Taskmasters.'
  },
  rusher: {
    masteryKills: 50,
    damageBonus: 0.04,
    xpBonus: 0,
    perkSummary: '+4% Damage',
    perkLabel: '+4% Damage vs Rushers',
    perkDesc: 'Deals 4% extra damage against Rushers.'
  },
  mender: {
    masteryKills: 45,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Menders',
    perkDesc: 'Deals 5% extra damage against Menders.'
  },
  lurker: {
    masteryKills: 40,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Lurkers',
    perkDesc: 'Deals 5% extra damage against Lurkers.'
  },
  hornet: {
    masteryKills: 45,
    damageBonus: 0.04,
    xpBonus: 0,
    perkSummary: '+4% Damage',
    perkLabel: '+4% Damage vs Hornets',
    perkDesc: 'Deals 4% extra damage against Hornets.'
  },
  basher: {
    masteryKills: 70,
    damageBonus: 0,
    xpBonus: 0.05,
    perkSummary: '+5% Bounty XP',
    perkLabel: '+5% Bounty XP vs Bashers',
    perkDesc: 'Grants 5% extra bounty XP when destroying Bashers.'
  },
  tri_blade: {
    masteryKills: 80,
    damageBonus: 0,
    xpBonus: 0.05,
    perkSummary: '+5% Bounty XP',
    perkLabel: '+5% Bounty XP vs Tri-Blades',
    perkDesc: 'Grants 5% extra bounty XP when destroying Tri-Blades.'
  },
  cluster: {
    masteryKills: 55,
    damageBonus: 0.04,
    xpBonus: 0,
    perkSummary: '+4% Damage',
    perkLabel: '+4% Damage vs Clusters',
    perkDesc: 'Deals 4% extra damage against Clusters.'
  },
  debris: {
    masteryKills: 90,
    damageBonus: 0.04,
    xpBonus: 0,
    perkSummary: '+4% Damage',
    perkLabel: '+4% Damage vs Debris',
    perkDesc: 'Deals 4% extra damage against Debris units.'
  },
  fragment: {
    masteryKills: 160,
    damageBonus: 0.04,
    xpBonus: 0,
    perkSummary: '+4% Damage',
    perkLabel: '+4% Damage vs Fragments',
    perkDesc: 'Deals 4% extra damage against Fragments.'
  },
  heavy_tank: {
    masteryKills: 55,
    damageBonus: 0.04,
    xpBonus: 0,
    perkSummary: '+4% Damage',
    perkLabel: '+4% Damage vs Heavy Tanks',
    perkDesc: 'Deals 4% extra damage against Heavy Tanks.'
  },
  flakker: {
    masteryKills: 50,
    damageBonus: 0.04,
    xpBonus: 0,
    perkSummary: '+4% Damage',
    perkLabel: '+4% Damage vs Flakkers',
    perkDesc: 'Deals 4% extra damage against Flakkers.'
  },
  demolisher: {
    masteryKills: 45,
    damageBonus: 0.04,
    xpBonus: 0,
    perkSummary: '+4% Damage',
    perkLabel: '+4% Damage vs Demolishers',
    perkDesc: 'Deals 4% extra damage against Demolishers.'
  },
  crossfire: {
    masteryKills: 45,
    damageBonus: 0.04,
    xpBonus: 0,
    perkSummary: '+4% Damage',
    perkLabel: '+4% Damage vs Crossfires',
    perkDesc: 'Deals 4% extra damage against Crossfires.'
  },
  bastion: {
    masteryKills: 40,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Bastions',
    perkDesc: 'Deals 5% extra damage against Bastions.'
  },
  guardian: {
    masteryKills: 10,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Guardians',
    perkDesc: 'Deals 5% extra damage against Guardian bosses.'
  },
  summoner: {
    masteryKills: 10,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Summoners',
    perkDesc: 'Deals 5% extra damage against Summoner bosses.'
  },
  sorcerer: {
    masteryKills: 10,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Sorcerers',
    perkDesc: 'Deals 5% extra damage against Sorcerer bosses.'
  },
  enchantress: {
    masteryKills: 10,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Enchantresses',
    perkDesc: 'Deals 5% extra damage against Enchantress bosses.'
  },
  exorcistor: {
    masteryKills: 10,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Exorcistors',
    perkDesc: 'Deals 5% extra damage against Exorcistor bosses.'
  },
  defender: {
    masteryKills: 10,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Defenders',
    perkDesc: 'Deals 5% extra damage against Defender bosses.'
  },
  fallen_booster: {
    masteryKills: 10,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Fallen Boosters',
    perkDesc: 'Deals 5% extra damage against Fallen Booster bosses.'
  },
  fallen_overlord: {
    masteryKills: 10,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Fallen Overlords',
    perkDesc: 'Deals 5% extra damage against Fallen Overlord bosses.'
  },
  hivemind: {
    masteryKills: 10,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Hiveminds',
    perkDesc: 'Deals 5% extra damage against Hivemind bosses.'
  },
  alpha: {
    masteryKills: 10,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Alphas',
    perkDesc: 'Deals 5% extra damage against Alpha bosses.'
  },
  beta: {
    masteryKills: 10,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Betas',
    perkDesc: 'Deals 5% extra damage against Beta bosses.'
  },
  mirage: {
    masteryKills: 10,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Mirages',
    perkDesc: 'Deals 5% extra damage against Mirage bosses.'
  },
  dreadnought: {
    masteryKills: 10,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Dreadnoughts',
    perkDesc: 'Deals 5% extra damage against Dreadnought bosses.'
  },
  ares: {
    masteryKills: 10,
    damageBonus: 0.05,
    xpBonus: 0,
    perkSummary: '+5% Damage',
    perkLabel: '+5% Damage vs Sovereign',
    perkDesc: 'Deals 5% extra damage against Sovereign bosses.'
  }
};

export function getEnemyMasteryReward(enemyKey) {
  return ENEMY_MASTERY_REWARDS[enemyKey] || DEFAULT_MASTERY_REWARD;
}

export function getEnemyResearchState(enemyKey, killCount = 0) {
  const kills = Math.max(0, Math.floor(Number(killCount) || 0));
  const reward = getEnemyMasteryReward(enemyKey);
  const sightedKills = GLOSSARY_MILESTONES.SIGHTED;
  const identifiedKills = GLOSSARY_MILESTONES.IDENTIFIED;
  const masteryKills = reward.masteryKills;

  const sighted = kills >= sightedKills;
  const identified = kills >= identifiedKills;
  const mastered = kills >= masteryKills;

  let stage = 'unknown';
  let tier = 0;
  let nextMilestone = sightedKills;
  let progressPct = 0;

  if (mastered) {
    stage = 'mastered';
    tier = 3;
    nextMilestone = null;
    progressPct = 100;
  } else if (identified) {
    stage = 'identified';
    tier = 2;
    nextMilestone = masteryKills;
    progressPct = Math.min(100, (kills / masteryKills) * 100);
  } else if (sighted) {
    stage = 'sighted';
    tier = 1;
    nextMilestone = identifiedKills;
    progressPct = Math.min(100, (kills / identifiedKills) * 100);
  }

  return {
    kills,
    stage,
    tier,
    sighted,
    identified,
    mastered,
    sightedKills,
    identifiedKills,
    masteryKills,
    nextMilestone,
    remainingToNext: nextMilestone != null ? Math.max(0, nextMilestone - kills) : 0,
    progressPct,
    reward
  };
}

export function getEnemyMasteryBonuses(enemyKillsMap, enemyKey) {
  const reward = getEnemyMasteryReward(enemyKey);
  const kills = enemyKillsMap && typeof enemyKillsMap === 'object'
    ? Math.max(0, Math.floor(Number(enemyKillsMap[enemyKey]) || 0))
    : 0;
  const mastered = kills >= reward.masteryKills;
  return {
    mastered,
    damageMult: mastered ? (1 + (reward.damageBonus || 0)) : 1,
    xpMult: mastered ? (1 + (reward.xpBonus || 0)) : 1,
    reward
  };
}
