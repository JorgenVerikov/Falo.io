/**
 * FALO SURVIVAL - COLOR THEME GACHA (CS2-STYLE SUPPLY CRATE)
 * Mythical skins are exclusively obtainable through spins.
 * Spin rewards include Coins, Random Tanks, Common-Legendary Skins, and Mythical Skins.
 * When no locked tanks or Common-Legendary skins remain, those rolls award Coins instead.
 */

import {
  TIER2_CHASSIS_CONFIG,
  TIER3_CHASSIS_CONFIG,
  TIER4_CHASSIS_CONFIG,
  CHASSIS_CONFIG
} from './player.config.js';
import { COLOR_THEMES, getThemeFill, computeStrokeColor } from './game.config.js';

export const GACHA_SPIN_COST = 5000;
export const GACHA_REEL_LENGTH = 58;
export const GACHA_WINNER_INDEX = 46;

export const GACHA_CATEGORY_WEIGHTS = [
  { category: 'coins', weight: 0.4099, label: 'Coins', oddsText: '40.99%' },
  { category: 'skin', weight: 0.33, label: 'Skin (Common–Legendary)', oddsText: '33%' },
  { category: 'tank', weight: 0.26, label: 'Random Tank', oddsText: '26%' },
  { category: 'mythical', weight: 0.0001, label: 'Mythical Skin', oddsText: '0.01%' }
];

const COIN_PRIZE_TIERS = [
  { amount: 2000, weight: 0.36, rarity: 'Common', label: '2,000 COINS' },
  { amount: 3500, weight: 0.28, rarity: 'Common', label: '3,500 COINS' },
  { amount: 5500, weight: 0.20, rarity: 'Rare', label: '5,500 COINS' },
  { amount: 8500, weight: 0.11, rarity: 'Epic', label: '8,500 COINS' },
  { amount: 15000, weight: 0.05, rarity: 'Legendary', label: '15,000 COINS' }
];

const TANK_TIER_BUCKETS = [
  { tier: 2, weight: 0.42, rarity: 'Rare', config: TIER2_CHASSIS_CONFIG },
  { tier: 3, weight: 0.36, rarity: 'Epic', config: TIER3_CHASSIS_CONFIG },
  { tier: 4, weight: 0.22, rarity: 'Legendary', config: TIER4_CHASSIS_CONFIG }
];

const SKIN_RARITY_BUCKETS = [
  { rarity: 'Common', weight: 0.42 },
  { rarity: 'Rare', weight: 0.30 },
  { rarity: 'Epic', weight: 0.19 },
  { rarity: 'Legendary', weight: 0.09 }
];

export const GACHA_FALLBACK_COINS = {
  tank: 6000,
  skin: 6500,
  mythical: 25000
};

function pickWeighted(items, rng = Math.random) {
  if (!items || items.length === 0) return null;
  const total = items.reduce((sum, item) => sum + (Number(item.weight) || 0), 0);
  if (total <= 0) return items[0];
  let roll = rng() * total;
  for (let i = 0; i < items.length; i++) {
    roll -= (Number(items[i].weight) || 0);
    if (roll <= 0) return items[i];
  }
  return items[items.length - 1];
}

function pickRandomFromArray(arr, rng = Math.random) {
  if (!arr || arr.length === 0) return null;
  const idx = Math.min(arr.length - 1, Math.floor(rng() * arr.length));
  return arr[idx];
}

export function getMythicalSkinsList() {
  return Object.entries(COLOR_THEMES)
    .filter(([key, theme]) => key !== 'default' && key !== 'cyan' && key !== 'classic' && theme?.rarity === 'Mythical')
    .map(([key, theme]) => {
      const fill = getThemeFill(theme);
      return {
        key,
        name: theme.name || key,
        color: fill,
        stroke: theme.stroke || computeStrokeColor(typeof fill === 'string' ? fill : '#38bdf8'),
        isGradient: Boolean(theme.isGradient),
        gradientColors: theme.gradientColors || null,
        gradientStops: theme.gradientStops || null,
        rarity: 'Mythical',
        desc: theme.desc || 'Exclusive Mythical tank finish obtained through Color Crate spins.'
      };
    });
}

function getEligibleVisibleTanks() {
  const result = [];
  for (let i = 0; i < TANK_TIER_BUCKETS.length; i++) {
    const bucket = TANK_TIER_BUCKETS[i];
    const keys = Object.keys(bucket.config || {});
    for (let j = 0; j < keys.length; j++) {
      const key = keys[j];
      const cfg = CHASSIS_CONFIG[key];
      if (cfg && !cfg.hidden && !cfg.shopHidden) {
        result.push({
          key,
          name: cfg.name || key,
          tier: bucket.tier,
          rarity: bucket.rarity
        });
      }
    }
  }
  return result;
}

function getEligibleStandardSkins() {
  const allowed = new Set(SKIN_RARITY_BUCKETS.map(b => b.rarity));
  return Object.entries(COLOR_THEMES)
    .filter(([key, theme]) => {
      if (key === 'default' || key === 'cyan' || key === 'classic') return false;
      return allowed.has(theme?.rarity || 'Common');
    })
    .map(([key, theme]) => ({
      key,
      name: theme.name || key,
      rarity: theme.rarity || 'Common'
    }));
}

/**
 * Rolls one gacha spin outcome.
 * - Mythical skins are exclusively obtainable here.
 * - If no locked tanks or Common-Legendary skins remain, those rolls convert to Coins.
 * - If all Mythical skins are already owned, a Mythical hit awards a 25,000 Coin jackpot.
 */
export function rollColorGachaReward(unlockedChassis = [], unlockedColors = [], rng = Math.random) {
  const ownedTanks = new Set(Array.isArray(unlockedChassis) ? unlockedChassis : ['basic']);
  const ownedColors = new Set(Array.isArray(unlockedColors) ? unlockedColors : ['default']);

  const pickedCat = pickWeighted(GACHA_CATEGORY_WEIGHTS, rng)?.category || 'coins';

  if (pickedCat === 'mythical') {
    const allMythicals = getMythicalSkinsList();
    const lockedMythicals = allMythicals.filter(s => !ownedColors.has(s.key));
    if (lockedMythicals.length > 0) {
      const chosen = pickRandomFromArray(lockedMythicals, rng);
      return {
        type: 'mythical',
        displayType: 'mythical',
        key: chosen.key,
        name: chosen.name,
        rarity: 'Mythical',
        amount: 0,
        isFallbackCoins: false
      };
    }
    const dupMythical = pickRandomFromArray(allMythicals, rng);
    return {
      type: 'coins',
      displayType: 'mythical',
      key: dupMythical?.key || null,
      name: dupMythical?.name || 'Mythical Skin',
      rarity: 'Mythical',
      amount: GACHA_FALLBACK_COINS.mythical,
      isFallbackCoins: true,
      fallbackReason: dupMythical
        ? `Already owned ${dupMythical.name}`
        : 'All Mythical skins unlocked'
    };
  }

  if (pickedCat === 'tank') {
    const lockedBuckets = [];
    const allBuckets = [];
    for (let i = 0; i < TANK_TIER_BUCKETS.length; i++) {
      const bucket = TANK_TIER_BUCKETS[i];
      const visibleKeys = Object.keys(bucket.config || {}).filter(key => {
        const cfg = CHASSIS_CONFIG[key];
        return Boolean(cfg && !cfg.hidden && !cfg.shopHidden);
      });
      if (visibleKeys.length > 0) {
        allBuckets.push({
          tier: bucket.tier,
          rarity: bucket.rarity,
          weight: bucket.weight,
          keys: visibleKeys
        });
      }
      const lockedKeys = visibleKeys.filter(key => !ownedTanks.has(key));
      if (lockedKeys.length > 0) {
        lockedBuckets.push({
          tier: bucket.tier,
          rarity: bucket.rarity,
          weight: bucket.weight,
          keys: lockedKeys
        });
      }
    }

    if (lockedBuckets.length > 0) {
      const chosenBucket = pickWeighted(lockedBuckets, rng);
      const key = pickRandomFromArray(chosenBucket.keys, rng);
      const cfg = CHASSIS_CONFIG[key] || {};
      return {
        type: 'tank',
        displayType: 'tank',
        key,
        name: cfg.name || key,
        tier: chosenBucket.tier,
        rarity: chosenBucket.rarity,
        amount: 0,
        isFallbackCoins: false
      };
    }

    const dupBucket = pickWeighted(allBuckets, rng);
    const dupKey = dupBucket ? pickRandomFromArray(dupBucket.keys, rng) : null;
    const dupCfg = dupKey ? (CHASSIS_CONFIG[dupKey] || {}) : null;
    const dupName = dupCfg?.name || dupKey || 'Random Tank';
    return {
      type: 'coins',
      displayType: dupKey ? 'tank' : 'coins',
      key: dupKey,
      name: dupName,
      tier: dupBucket?.tier || 2,
      rarity: dupBucket?.rarity || 'Rare',
      amount: GACHA_FALLBACK_COINS.tank,
      isFallbackCoins: true,
      fallbackReason: dupKey ? `Already owned ${dupName}` : 'All tanks unlocked'
    };
  }

  if (pickedCat === 'skin') {
    const lockedBuckets = [];
    const allBuckets = [];
    for (let i = 0; i < SKIN_RARITY_BUCKETS.length; i++) {
      const bucket = SKIN_RARITY_BUCKETS[i];
      const bucketKeys = Object.entries(COLOR_THEMES)
        .filter(([key, theme]) => {
          if (key === 'default' || key === 'cyan' || key === 'classic') return false;
          return (theme?.rarity || 'Common') === bucket.rarity;
        })
        .map(([key]) => key);
      if (bucketKeys.length > 0) {
        allBuckets.push({
          rarity: bucket.rarity,
          weight: bucket.weight,
          keys: bucketKeys
        });
      }
      const lockedKeys = bucketKeys.filter(key => !ownedColors.has(key));
      if (lockedKeys.length > 0) {
        lockedBuckets.push({
          rarity: bucket.rarity,
          weight: bucket.weight,
          keys: lockedKeys
        });
      }
    }

    if (lockedBuckets.length > 0) {
      const chosenBucket = pickWeighted(lockedBuckets, rng);
      const key = pickRandomFromArray(chosenBucket.keys, rng);
      const theme = COLOR_THEMES[key] || {};
      return {
        type: 'skin',
        displayType: 'skin',
        key,
        name: theme.name || key,
        rarity: theme.rarity || chosenBucket.rarity,
        amount: 0,
        isFallbackCoins: false
      };
    }

    const dupBucket = pickWeighted(allBuckets, rng);
    const dupKey = dupBucket ? pickRandomFromArray(dupBucket.keys, rng) : null;
    const dupTheme = dupKey ? (COLOR_THEMES[dupKey] || {}) : null;
    const dupName = dupTheme?.name || dupKey || 'Color Skin';
    return {
      type: 'coins',
      displayType: dupKey ? 'skin' : 'coins',
      key: dupKey,
      name: dupName,
      rarity: dupTheme?.rarity || dupBucket?.rarity || 'Rare',
      amount: GACHA_FALLBACK_COINS.skin,
      isFallbackCoins: true,
      fallbackReason: dupKey ? `Already owned ${dupName}` : 'All standard skins unlocked'
    };
  }

  const coinPrize = pickWeighted(COIN_PRIZE_TIERS, rng) || COIN_PRIZE_TIERS[0];
  return {
    type: 'coins',
    displayType: 'coins',
    key: null,
    name: coinPrize.label,
    rarity: coinPrize.rarity,
    amount: coinPrize.amount,
    isFallbackCoins: false
  };
}

/**
 * Generates a visual filler tile for the CS2-style roulette strip.
 * Strictly cosmetic — never alters the pre-rolled winning item at GACHA_WINNER_INDEX.
 */
function buildFillerTile(allTanks, allSkins, rng = Math.random) {
  const r = rng();
  if (r < 0.045) {
    return {
      type: 'mythical',
      displayType: 'mythical',
      key: null,
      name: 'MYTHICAL SKIN',
      rarity: 'Mythical',
      amount: 0,
      isMysterySpecial: true
    };
  }
  if (r < 0.42) {
    const coinPrize = pickWeighted(COIN_PRIZE_TIERS, rng) || COIN_PRIZE_TIERS[0];
    return {
      type: 'coins',
      displayType: 'coins',
      key: null,
      name: coinPrize.label,
      rarity: coinPrize.rarity,
      amount: coinPrize.amount
    };
  }
  if (r < 0.70 && allTanks.length > 0) {
    const tank = pickRandomFromArray(allTanks, rng);
    return {
      type: 'tank',
      displayType: 'tank',
      key: tank.key,
      name: tank.name,
      tier: tank.tier,
      rarity: tank.rarity,
      amount: 0
    };
  }
  if (allSkins.length > 0) {
    const skin = pickRandomFromArray(allSkins, rng);
    return {
      type: 'skin',
      displayType: 'skin',
      key: skin.key,
      name: skin.name,
      rarity: skin.rarity,
      amount: 0
    };
  }
  const fallback = COIN_PRIZE_TIERS[0];
  return {
    type: 'coins',
    displayType: 'coins',
    key: null,
    name: fallback.label,
    rarity: fallback.rarity,
    amount: fallback.amount
  };
}

/**
 * Builds the 58-tile horizontal CS2 reel strip with the rolled winner placed at GACHA_WINNER_INDEX.
 * On the strip itself, Mythical tiles render as the iconic CS2 gold Special Item tile until reveal.
 */
export function buildGachaReelStrip(winningReward, rng = Math.random) {
  const allTanks = getEligibleVisibleTanks();
  const allSkins = getEligibleStandardSkins();
  const strip = [];
  const effectiveWinnerType = winningReward?.displayType || winningReward?.type;

  for (let i = 0; i < GACHA_REEL_LENGTH; i++) {
    if (i === GACHA_WINNER_INDEX) {
      strip.push({
        ...winningReward,
        isWinner: true,
        isMysterySpecial: effectiveWinnerType === 'mythical'
      });
    } else {
      strip.push(buildFillerTile(allTanks, allSkins, rng));
    }
  }

  return strip;
}
