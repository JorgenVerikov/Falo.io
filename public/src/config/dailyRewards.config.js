/**
 * FALO SURVIVAL - DAILY REWARDS CONFIGURATION
 * 7-day login reward cycle resetting at 12:00 AM local time.
 * Day 4 awards a locked tank from Tier 2 to Tier 4.
 * Day 7 awards a locked skin from Common to Epic.
 * All other days award coins.
 */

import {
  TIER2_CHASSIS_CONFIG,
  TIER3_CHASSIS_CONFIG,
  TIER4_CHASSIS_CONFIG,
  CHASSIS_CONFIG
} from './player.config.js';
import { COLOR_THEMES } from './game.config.js';

export const DAILY_REWARDS_CYCLE_LENGTH = 7;

export const DAILY_REWARDS_SCHEDULE = [
  {
    day: 1,
    type: 'coins',
    amount: 500,
    title: '500 COINS',
    subtitle: 'Daily Supply Grant'
  },
  {
    day: 2,
    type: 'coins',
    amount: 1000,
    title: '1,000 COINS',
    subtitle: 'Daily Supply Grant'
  },
  {
    day: 3,
    type: 'coins',
    amount: 1500,
    title: '1,500 COINS',
    subtitle: 'Daily Supply Grant'
  },
  {
    day: 4,
    type: 'tank',
    minTier: 2,
    maxTier: 4,
    fallbackCoins: 5000,
    title: 'NEW TANK',
    subtitle: 'Tier 2 – Tier 4'
  },
  {
    day: 5,
    type: 'coins',
    amount: 2000,
    title: '2,000 COINS',
    subtitle: 'Daily Supply Grant'
  },
  {
    day: 6,
    type: 'coins',
    amount: 3000,
    title: '3,000 COINS',
    subtitle: 'Daily Supply Grant'
  },
  {
    day: 7,
    type: 'skin',
    rarities: ['Common', 'Rare', 'Epic'],
    fallbackCoins: 7500,
    title: 'NEW SKIN',
    subtitle: 'Common – Epic'
  }
];

const TANK_TIER_BUCKETS = [
  { tier: 2, weight: 0.35, config: TIER2_CHASSIS_CONFIG },
  { tier: 3, weight: 0.40, config: TIER3_CHASSIS_CONFIG },
  { tier: 4, weight: 0.25, config: TIER4_CHASSIS_CONFIG }
];

const SKIN_RARITY_BUCKETS = [
  { rarity: 'Common', weight: 0.45 },
  { rarity: 'Rare', weight: 0.35 },
  { rarity: 'Epic', weight: 0.20 }
];

/**
 * Returns local calendar date key in YYYY-MM-DD format so resets happen cleanly at 12:00 AM local time.
 */
export function getLocalDateKey(date = new Date()) {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function isValidDateKey(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

/**
 * Returns milliseconds remaining until the next local 12:00 AM (midnight).
 */
export function getMsUntilLocalMidnight(now = new Date()) {
  const d = now instanceof Date ? now : new Date(now);
  const nextMidnight = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1, 0, 0, 0, 0);
  return Math.max(0, nextMidnight.getTime() - d.getTime());
}

/**
 * Formats milliseconds into HH:MM:SS for the midnight reset countdown.
 */
export function formatResetCountdown(ms) {
  const totalSec = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
  const hours = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

/**
 * Normalizes persisted dailyRewards state.
 */
export function normalizeDailyRewardsState(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      claimedDays: 0,
      lastClaimDate: null,
      totalClaims: 0,
      lastReward: null
    };
  }

  const claimedDays = Math.max(0, Math.min(DAILY_REWARDS_CYCLE_LENGTH, Math.floor(Number(raw.claimedDays) || 0)));
  const lastClaimDate = isValidDateKey(raw.lastClaimDate) ? raw.lastClaimDate : null;
  const totalClaims = Math.max(0, Math.floor(Number(raw.totalClaims) || 0));

  let lastReward = null;
  if (raw.lastReward && typeof raw.lastReward === 'object' && !Array.isArray(raw.lastReward)) {
    const lr = raw.lastReward;
    const type = ['coins', 'tank', 'skin'].includes(lr.type) ? lr.type : null;
    if (type) {
      lastReward = {
        day: Math.max(1, Math.min(DAILY_REWARDS_CYCLE_LENGTH, Math.floor(Number(lr.day) || 1))),
        date: isValidDateKey(lr.date) ? lr.date : lastClaimDate,
        type,
        amount: Math.max(0, Math.floor(Number(lr.amount) || 0)),
        key: typeof lr.key === 'string' ? lr.key : null,
        name: typeof lr.name === 'string' ? lr.name : null,
        tier: Number.isFinite(Number(lr.tier)) ? Math.floor(Number(lr.tier)) : null,
        rarity: typeof lr.rarity === 'string' ? lr.rarity : null,
        fallbackCoins: Math.max(0, Math.floor(Number(lr.fallbackCoins) || 0))
      };
    }
  }

  return {
    claimedDays,
    lastClaimDate,
    totalClaims,
    lastReward
  };
}

/**
 * Computes current daily reward availability and per-day status for rendering.
 */
export function getDailyRewardsStatus(rawState, now = new Date()) {
  const state = normalizeDailyRewardsState(rawState);
  const todayKey = getLocalDateKey(now);
  const claimedToday = state.lastClaimDate === todayKey;
  const canClaim = !claimedToday;

  // When all 7 days were completed on a previous date, roll over to a new cycle on Day 1.
  const effectiveClaimedInCycle = (canClaim && state.claimedDays >= DAILY_REWARDS_CYCLE_LENGTH)
    ? 0
    : state.claimedDays;

  const nextClaimDay = canClaim
    ? Math.min(DAILY_REWARDS_CYCLE_LENGTH, effectiveClaimedInCycle + 1)
    : null;

  const msUntilReset = getMsUntilLocalMidnight(now);

  const days = DAILY_REWARDS_SCHEDULE.map((def) => {
    let status = 'locked';
    if (def.day <= effectiveClaimedInCycle) {
      status = 'claimed';
    } else if (canClaim && def.day === nextClaimDay) {
      status = 'claimable';
    }
    const isLastClaimedMatch = Boolean(
      state.lastReward &&
      state.lastReward.day === def.day &&
      def.day <= effectiveClaimedInCycle
    );
    return {
      ...def,
      status,
      claimedDetails: isLastClaimedMatch ? state.lastReward : null
    };
  });

  return {
    todayKey,
    claimedToday,
    canClaim,
    claimedDays: effectiveClaimedInCycle,
    nextClaimDay,
    totalClaims: state.totalClaims,
    lastClaimDate: state.lastClaimDate,
    lastReward: state.lastReward,
    msUntilReset,
    resetCountdown: formatResetCountdown(msUntilReset),
    days
  };
}

/**
 * Picks a random locked tank from Tier 2 to Tier 4 (weighted across available tiers).
 * Returns null if all Tier 2-4 tanks are already unlocked.
 */
export function pickDailyRewardTank(unlockedChassis = [], rng = Math.random) {
  const owned = new Set(Array.isArray(unlockedChassis) ? unlockedChassis : ['basic']);
  const availableBuckets = [];

  for (let i = 0; i < TANK_TIER_BUCKETS.length; i++) {
    const bucket = TANK_TIER_BUCKETS[i];
    const lockedKeys = Object.keys(bucket.config || {}).filter((key) => {
      if (owned.has(key)) return false;
      const cfg = CHASSIS_CONFIG[key];
      return Boolean(cfg && !cfg.hidden && !cfg.shopHidden);
    });
    if (lockedKeys.length > 0) {
      availableBuckets.push({
        tier: bucket.tier,
        weight: bucket.weight,
        keys: lockedKeys
      });
    }
  }

  if (availableBuckets.length === 0) return null;

  const totalWeight = availableBuckets.reduce((sum, b) => sum + b.weight, 0);
  let roll = rng() * totalWeight;
  let chosenBucket = availableBuckets[availableBuckets.length - 1];
  for (let i = 0; i < availableBuckets.length; i++) {
    roll -= availableBuckets[i].weight;
    if (roll <= 0) {
      chosenBucket = availableBuckets[i];
      break;
    }
  }

  const pickIdx = Math.min(chosenBucket.keys.length - 1, Math.floor(rng() * chosenBucket.keys.length));
  const key = chosenBucket.keys[pickIdx];
  const cfg = CHASSIS_CONFIG[key] || {};
  return {
    key,
    name: cfg.name || key,
    tier: chosenBucket.tier
  };
}

/**
 * Picks a random locked skin from Common to Epic (excluding default).
 * Returns null if all Common-Epic skins are already unlocked.
 */
export function pickDailyRewardSkin(unlockedColors = [], rng = Math.random) {
  const owned = new Set(Array.isArray(unlockedColors) ? unlockedColors : ['default']);
  const availableBuckets = [];

  for (let i = 0; i < SKIN_RARITY_BUCKETS.length; i++) {
    const bucket = SKIN_RARITY_BUCKETS[i];
    const lockedKeys = Object.entries(COLOR_THEMES)
      .filter(([key, theme]) => {
        if (key === 'default' || owned.has(key)) return false;
        return (theme?.rarity || 'Common') === bucket.rarity;
      })
      .map(([key]) => key);

    if (lockedKeys.length > 0) {
      availableBuckets.push({
        rarity: bucket.rarity,
        weight: bucket.weight,
        keys: lockedKeys
      });
    }
  }

  if (availableBuckets.length === 0) return null;

  const totalWeight = availableBuckets.reduce((sum, b) => sum + b.weight, 0);
  let roll = rng() * totalWeight;
  let chosenBucket = availableBuckets[availableBuckets.length - 1];
  for (let i = 0; i < availableBuckets.length; i++) {
    roll -= availableBuckets[i].weight;
    if (roll <= 0) {
      chosenBucket = availableBuckets[i];
      break;
    }
  }

  const pickIdx = Math.min(chosenBucket.keys.length - 1, Math.floor(rng() * chosenBucket.keys.length));
  const key = chosenBucket.keys[pickIdx];
  const theme = COLOR_THEMES[key] || {};
  return {
    key,
    name: theme.name || key,
    rarity: theme.rarity || chosenBucket.rarity
  };
}

/**
 * Picks a random visible Tier 2-4 tank strictly for visual preview showcase on modal open.
 * Does not affect the actual random reward rolled when Day 4 is claimed.
 */
export function pickRandomDailyPreviewTank(rng = Math.random, excludeKey = null) {
  const pool = [];
  for (let i = 0; i < TANK_TIER_BUCKETS.length; i++) {
    const bucket = TANK_TIER_BUCKETS[i];
    const keys = Object.keys(bucket.config || {});
    for (let j = 0; j < keys.length; j++) {
      const key = keys[j];
      const cfg = CHASSIS_CONFIG[key];
      if (cfg && !cfg.hidden && !cfg.shopHidden) {
        pool.push({ key, name: cfg.name || key, tier: bucket.tier });
      }
    }
  }
  if (pool.length === 0) return { key: 'twin', name: 'Twin', tier: 2 };
  const filtered = (excludeKey && pool.length > 1)
    ? pool.filter((item) => item.key !== excludeKey)
    : pool;
  const pickIdx = Math.min(filtered.length - 1, Math.floor(rng() * filtered.length));
  return filtered[pickIdx];
}

/**
 * Picks a random Common-Epic skin (excluding default) strictly for visual preview showcase on modal open.
 * Does not affect the actual random reward rolled when Day 7 is claimed.
 */
export function pickRandomDailyPreviewSkin(rng = Math.random, excludeKey = null) {
  const allowedRarities = new Set(SKIN_RARITY_BUCKETS.map((b) => b.rarity));
  const pool = Object.entries(COLOR_THEMES)
    .filter(([key, theme]) => key !== 'default' && allowedRarities.has(theme?.rarity || 'Common'))
    .map(([key, theme]) => ({
      key,
      name: theme?.name || key,
      rarity: theme?.rarity || 'Common'
    }));

  if (pool.length === 0) return { key: 'gestald_blue', name: 'Gestald Blue', rarity: 'Rare' };
  const filtered = (excludeKey && pool.length > 1)
    ? pool.filter((item) => item.key !== excludeKey)
    : pool;
  const pickIdx = Math.min(filtered.length - 1, Math.floor(rng() * filtered.length));
  return filtered[pickIdx];
}

