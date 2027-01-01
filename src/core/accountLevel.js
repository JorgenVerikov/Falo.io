/**
 * ACCOUNT LEVEL PROGRESSION & ARMORY UNLOCK GATING
 * Persistent account XP/level earned during active gameplay while alive,
 * plus level requirements for purchasing tanks and skins in the Armory.
 */

import { SHAPES_CONFIG } from '../config/shapes.config.js';

export const MAX_ACCOUNT_LEVEL = 999;
export const ACCOUNT_XP_DIVISOR = 2.5;

/**
 * Converts in-game entity XP (shape, enemy, or boss) into Account XP by dividing by 2.5.
 */
export function computeAccountXpFromEntityXp(rawXp = 0) {
  const safeXp = Number(rawXp);
  if (!Number.isFinite(safeXp) || safeXp <= 0) return 0;
  return Math.max(1, Math.round(safeXp / ACCOUNT_XP_DIVISOR));
}

/**
 * XP required to advance from `level` to `level + 1`.
 */
export function getAccountXpForNextLevel(level = 1) {
  const lvl = Math.max(1, Math.min(MAX_ACCOUNT_LEVEL, Math.floor(Number(level) || 1)));
  const raw = 100 + (lvl - 1) * 55 + Math.pow(lvl - 1, 1.24) * 10;
  return Math.max(100, Math.round(raw / 10) * 10);
}

/**
 * Derives account level, current XP inside that level, and next-level XP target
 * from a monotonic cumulative total XP value.
 */
export function computeAccountLevelState(rawTotalXp = 0) {
  let totalXp = Math.max(0, Math.floor(Number(rawTotalXp) || 0));
  if (!Number.isFinite(totalXp)) totalXp = 0;

  let level = 1;
  let remaining = totalXp;
  let nextLevelXp = getAccountXpForNextLevel(level);

  while (level < MAX_ACCOUNT_LEVEL && remaining >= nextLevelXp) {
    remaining -= nextLevelXp;
    level++;
    nextLevelXp = getAccountXpForNextLevel(level);
  }

  const isMaxLevel = level >= MAX_ACCOUNT_LEVEL;
  const progress = isMaxLevel ? 1 : Math.max(0, Math.min(1, remaining / Math.max(1, nextLevelXp)));

  return {
    level,
    currentXp: isMaxLevel ? nextLevelXp : remaining,
    nextLevelXp,
    totalXp,
    progress,
    isMaxLevel
  };
}

/**
 * Account XP awarded for destroying a shape/object while alive (shape XP / 2.5).
 */
export function getShapeAccountXp(shapeOrType = 'square', mutation = null, explicitXp = null) {
  const directXp = Number(explicitXp);
  if (Number.isFinite(directXp) && directXp > 0) {
    return computeAccountXpFromEntityXp(directXp);
  }

  if (typeof shapeOrType === 'object' && shapeOrType !== null) {
    const objXp = Number(shapeOrType.xp ?? shapeOrType.config?.xp ?? 0);
    if (Number.isFinite(objXp) && objXp > 0) {
      return computeAccountXpFromEntityXp(objXp);
    }
  }

  const type = String(
    (typeof shapeOrType === 'object' && shapeOrType !== null ? shapeOrType.type : shapeOrType) || 'square'
  ).toLowerCase();
  const shapeCfg = SHAPES_CONFIG?.types?.[type];
  if (shapeCfg && (shapeCfg.isTree || shapeCfg.isSolidWall || shapeCfg.isIndestructible || shapeCfg.xp === 0)) {
    return 0;
  }
  let baseXp = Number(shapeCfg?.xp || 0);
  if (!Number.isFinite(baseXp) || baseXp <= 0) {
    if (type === 'egg') baseXp = 1;
    else if (type === 'square') baseXp = 10;
    else if (type === 'triangle') baseXp = 25;
    else if (type.includes('omega')) baseXp = 26000;
    else if (type.includes('alpha')) baseXp = 3250;
    else if (type.includes('beta')) baseXp = 650;
    else if (type.includes('pentagon')) baseXp = 130;
    else baseXp = 10;
  }

  const mutKey = mutation || (typeof shapeOrType === 'object' && shapeOrType !== null ? shapeOrType.mutation : null);
  if (mutKey && mutKey !== 'crasher') {
    const mutMult = Number(SHAPES_CONFIG?.mutations?.[mutKey]?.xpMult || 1);
    if (Number.isFinite(mutMult) && mutMult > 1) {
      baseXp *= mutMult;
    }
  }

  return computeAccountXpFromEntityXp(baseXp);
}

/**
 * Account XP awarded for killing an enemy or boss while alive (enemy/boss XP / 2.5).
 */
export function getEnemyAccountXp(enemyOrXp = 0, isBoss = false) {
  const rawXp = typeof enemyOrXp === 'object' && enemyOrXp !== null
    ? Number(enemyOrXp.xp ?? enemyOrXp.config?.xp ?? 0)
    : Number(enemyOrXp || 0);
  if (!Number.isFinite(rawXp) || rawXp <= 0) {
    return computeAccountXpFromEntityXp(isBoss ? 25000 : 40);
  }
  return computeAccountXpFromEntityXp(rawXp);
}

/**
 * Required account level before a tank chassis can be purchased in the Armory.
 * Already-owned tanks remain usable regardless of level.
 */
export function getTankRequiredAccountLevel(tankKey, tierNum = 1, cost = 0, chassisCfg = null) {
  if (tankKey === 'basic' || (Number(cost) || 0) <= 0) return 1;
  const explicit = Number(chassisCfg?.reqAccountLevel);
  if (Number.isFinite(explicit) && explicit >= 1) {
    return Math.floor(explicit);
  }

  const tier = Math.max(1, Math.floor(Number(tierNum) || 1));

  if (tier <= 1) return 1;
  if (tier === 2) return 15;
  if (tier === 3) return 30;
  if (tier === 4) return 45;
  if (tier === 5) return 60;
  return 75;
}

/**
 * Required account level before a paint skin can be purchased in the Armory.
 * Already-owned skins remain equippable regardless of level.
 */
export function getSkinRequiredAccountLevel(themeKey, theme = null) {
  if (!themeKey || themeKey === 'default' || themeKey === 'cyan' || themeKey === 'classic') return 1;
  if (themeKey === 'custom' || themeKey === 'colorWheel') return 999;

  const explicit = Number(theme?.reqAccountLevel);
  if (Number.isFinite(explicit) && explicit >= 1) {
    return Math.floor(explicit);
  }

  const cost = Math.max(0, Number(theme?.cost) || 0);
  if (cost <= 0) return 1;

  const rarity = String(theme?.rarity || 'Common').toLowerCase();
  if (rarity === 'common') return cost >= 2400 ? 10 : 5;
  if (rarity === 'uncommon' || rarity === 'rare') return cost >= 5600 ? 25 : 20;
  if (rarity === 'epic') return cost >= 12000 ? 40 : 35;
  if (rarity === 'legendary') return cost >= 21000 ? 55 : 50;
  if (rarity === 'mythical') return cost >= 50000 ? 70 : 65;
  return 5;
}

/**
 * Optional unlock summary line for the Account Level-Up popup when crossing milestone levels.
 */
export function getAccountLevelUnlockSummary(oldLevel, newLevel) {
  const unlockedTags = [];
  const milestones = [
    { level: 5, label: 'Common Skins' },
    { level: 10, label: 'High-Grade Common Skins' },
    { level: 15, label: 'Tier 2 Tanks' },
    { level: 20, label: 'Rare Skins' },
    { level: 25, label: 'High-Grade Rare Skins' },
    { level: 30, label: 'Tier 3 Tanks' },
    { level: 35, label: 'Epic Skins' },
    { level: 40, label: 'Elite Epic Skins' },
    { level: 45, label: 'Tier 4 Tanks' },
    { level: 50, label: 'Legendary Skins' },
    { level: 55, label: 'Elite Legendary Skins' },
    { level: 60, label: 'Tier 5 Tanks' },
    { level: 65, label: 'Mythical Skins' },
    { level: 70, label: 'Apex Mythical Skins' },
    { level: 75, label: 'Tier 6 Tanks' },
    { level: 100, label: 'Tank Editor' }
  ];

  for (let i = 0; i < milestones.length; i++) {
    const m = milestones[i];
    if (m.level > oldLevel && m.level <= newLevel) {
      unlockedTags.push(m.label);
    }
  }

  if (unlockedTags.length === 0) return '';
  if (unlockedTags.length === 1) return `ARMORY UNLOCKED: ${unlockedTags[0]}`;
  return `ARMORY UNLOCKED: ${unlockedTags[unlockedTags.length - 1]} (+${unlockedTags.length - 1} MORE)`;
}
