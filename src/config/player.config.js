/**
 * FALO SURVIVAL - PLAYER & CHASSIS CONFIGURATION
 * Player baseline stats, growth curve, stat definitions, collision physics,
 * evolution chassis definitions, and level/XP progression formulas.
 */

export const PLAYER_CONFIG = {
  baseMaxHp: 50,
  hpPerLevel: 2,
  hpPerStatPoint: 20,
  radius: 25,
  baseRadius: 25,
  acceleration: 500,
  drag: 4.0,
  strokeWidth: 3.5,
  iFrameDuration: 0.3,

  baseBodyDamageShapes: 30,
  baseBodyDamageTanks: 45,
  baseBodyDamageBullets: 10,
  bodyDmgPerPointShape: 12,
  bodyDmgPerPointTank: 18,
  bodyDmgPerPointBullet: 3,

  regenDelay: 30.0,
  baseRegenRate: 0.03,
  regenRatePerPoint: 0.45,
  outOfCombatRegenMult: 4.0,

  maxLevel: 150,
  xpCapLevel: 45,
  baseXpToNext: 4,
  xpGrowthExponent: 1.18,
  maxStatLevel: 7,

  skillPointSchedule: {
    maxPoints: 45,
    linearCapLevel: 28,
    milestoneLevels: [30, 33, 36, 39, 42, 45, 48, 51, 54, 57, 60, 63, 66, 69, 72, 75, 78, 81]
  },

  growthScaling: {
    maxGrowthLevel: 45,
    baseDiameter: 50,
    gridUnitSize: 25,
    growthExponent: 1.01,
    cameraZoomIncreasePerLevel: 0.0035
  },

  smasherRules: {
    maxStatLevel: 10,
    allowedStats: ['maxHp', 'regenRate', 'bodyDamage', 'moveSpeed'],
    blockedStats: ['shellSpeed', 'shellPenetration', 'shellDamage', 'reloadSpeed']
  },

  collision: {
    shapeRepulsionBase: 1800,
    shapeRepulsionOverlapFactor: 120,
    shapePlayerPushFactor: 0.25,
    shapeRamDamageMultiplier: 2.0,
    enemyRepulsionBase: 2200,
    enemyRepulsionOverlapFactor: 150,
    enemyPlayerPushFactor: 0.30,
    enemyRamDamageMultiplier: 2.0
  },

  statIncrements: {
    maxHp: 20,
    regenRate: 0.45,
    bodyDamageMult: 1.0,
    shellSpeedMult: 0.18,
    shellPenMult: 1.5,
    shellDmgMult: 3.0,
    reloadTicks: 1,
    moveSpeedMult: 0.07
  },

  readyRack: {
    refillSpeedMultiplier: 1.0, // Global Ready-Rack bullet refill speed (>1.0 = faster refill, <1.0 = slower)
    baseRefillSec: 3.0,         // Base seconds to refill 1 shell (scaled by turret reload multiplier)
    minRefillSec: 0.75          // Minimum seconds per shell refill even at max Reload upgrades
  },

  statDefinitions: [
    { key: 'regenRate', keyNum: '1', label: 'Health Regen', name: 'Health Regen', color: '#f0b58e', gradient: 'linear-gradient(90deg, #e07b42 0%, #ffc499 100%)', physical: true },
    { key: 'maxHp', keyNum: '2', label: 'Max Health', name: 'Max Health', color: '#eb64d8', gradient: 'linear-gradient(90deg, #d136b8 0%, #ff8cf2 100%)', physical: true },
    { key: 'bodyDamage', keyNum: '3', label: 'Body Damage', name: 'Body Damage', color: '#8f61f2', gradient: 'linear-gradient(90deg, #6d38e0 0%, #b594ff 100%)', physical: true },
    { key: 'shellSpeed', keyNum: '4', label: 'Bullet Speed', name: 'Bullet Speed', color: '#5b8fed', gradient: 'linear-gradient(90deg, #2d66d6 0%, #7cb3ff 100%)', physical: false },
    { key: 'shellPenetration', keyNum: '5', label: 'Bullet Penetration', name: 'Bullet Penetration', color: '#f5d450', gradient: 'linear-gradient(90deg, #f59e0b 0%, #ffe869 100%)', physical: false },
    { key: 'shellDamage', keyNum: '6', label: 'Bullet Damage', name: 'Bullet Damage', color: '#ea5454', gradient: 'linear-gradient(90deg, #d62d36 0%, #ff7a7a 100%)', physical: false },
    { key: 'reloadSpeed', keyNum: '7', label: 'Reload', name: 'Reload', color: '#88e33c', gradient: 'linear-gradient(90deg, #4bbd15 0%, #a8f759 100%)', physical: false, description: 'Upgrades cyclic firerate and shell reload speed (reload is tuned slower to prevent spam)' },
    { key: 'moveSpeed', keyNum: '8', label: 'Movement Speed', name: 'Movement Speed', color: '#4be3e3', gradient: 'linear-gradient(90deg, #00a8d6 0%, #6cf5f5 100%)', physical: true }
  ]
};

export const EVOLUTION_CONFIG = {
  milestones: [15, 30, 45, 60, 75]
};

import { TIER1_CHASSIS_CONFIG } from './player.tier1.config.js';
import { TIER2_CHASSIS_CONFIG } from './player.tier2.config.js';
import { TIER3_CHASSIS_CONFIG } from './player.tier3.config.js';
import { TIER4_CHASSIS_CONFIG } from './player.tier4.config.js';
import { TIER5_CHASSIS_CONFIG } from './player.tier5.config.js';
import { TIER6_CHASSIS_CONFIG } from './player.tier6.config.js';
import { buildCombinedChassisMap } from './player.combiner.js';
import { HYBRID_TANK_SPECS } from './player.hybrid.config.js';
export {
  TIER1_CHASSIS_CONFIG,
  TIER2_CHASSIS_CONFIG,
  TIER3_CHASSIS_CONFIG,
  TIER4_CHASSIS_CONFIG,
  TIER5_CHASSIS_CONFIG,
  TIER6_CHASSIS_CONFIG
};

export const PLAYER_TANK_LORE = {};

const BASE_CHASSIS_CONFIG = {
  ...TIER1_CHASSIS_CONFIG,
  ...TIER2_CHASSIS_CONFIG,
  ...TIER3_CHASSIS_CONFIG,
  ...TIER4_CHASSIS_CONFIG,
  ...TIER5_CHASSIS_CONFIG,
  ...TIER6_CHASSIS_CONFIG
};

export const HYBRID_CHASSIS_CONFIG = buildCombinedChassisMap(BASE_CHASSIS_CONFIG, HYBRID_TANK_SPECS);

const RAW_CHASSIS_CONFIG = { ...BASE_CHASSIS_CONFIG };
for (const [k, cfg] of Object.entries(HYBRID_CHASSIS_CONFIG)) {
  if (!RAW_CHASSIS_CONFIG[k]) {
    RAW_CHASSIS_CONFIG[k] = cfg;
  }
}

function buildTankDossier(rawDesc, loreText) {
  const mechanics = (rawDesc || '').trim();
  const lore = (loreText || '').trim();
  if (!lore) {
    return {
      dossier: {
        creation: '',
        howItWorks: mechanics,
        fieldUse: ''
      },
      shortDesc: mechanics,
      desc: mechanics
    };
  }

  const paragraphs = lore.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  let creation = '';
  let howItWorks = '';
  let fieldUse = '';

  if (paragraphs.length >= 3) {
    creation = paragraphs[0];
    howItWorks = paragraphs[1];
    fieldUse = paragraphs.slice(2).join(' ');
  } else {
    const sentences = lore.split(/(?<=[.!?])\s+/).filter(Boolean);
    creation = sentences[0] || '';
    howItWorks = mechanics || sentences[1] || '';
    fieldUse = sentences.length >= 3
      ? sentences.slice(2).join(' ')
      : (sentences[1] || '');
  }

  const parts = [creation, howItWorks, fieldUse].filter(Boolean);

  return {
    dossier: { creation, howItWorks, fieldUse },
    shortDesc: mechanics || howItWorks || creation,
    desc: parts.join(' ')
  };
}

export const CHASSIS_CONFIG = Object.fromEntries(
  Object.entries(RAW_CHASSIS_CONFIG).map(([key, chassis]) => {
    const mechanics = (chassis.desc || '').trim();
    return [
      key,
      {
        ...chassis,
        shortDesc: mechanics,
        dossier: {
          creation: '',
          howItWorks: mechanics,
          fieldUse: ''
        },
        desc: mechanics
      }
    ];
  })
);

let _tankLoreLoaded = false;
let _tankLorePromise = null;

export function isTankLoreLoaded() {
  return _tankLoreLoaded;
}

export function ensureTankLoreLoaded() {
  if (_tankLoreLoaded) return Promise.resolve(PLAYER_TANK_LORE);
  if (_tankLorePromise) return _tankLorePromise;
  _tankLorePromise = import('./player.lore.config.js')
    .then((mod) => {
      const loreMap = mod?.PLAYER_TANK_LORE || {};
      Object.assign(PLAYER_TANK_LORE, loreMap);
      for (const [key, rawChassis] of Object.entries(RAW_CHASSIS_CONFIG)) {
        const target = CHASSIS_CONFIG[key];
        if (!target) continue;
        const built = buildTankDossier(rawChassis.desc, loreMap[key]);
        target.shortDesc = built.shortDesc;
        target.dossier = built.dossier;
        target.desc = built.desc;
      }
      _tankLoreLoaded = true;
      return PLAYER_TANK_LORE;
    })
    .catch((err) => {
      _tankLorePromise = null;
      console.warn('[LORE] Failed to load tank dossiers:', err);
      return PLAYER_TANK_LORE;
    });
  return _tankLorePromise;
}

// Official Falo.io leveling formula:
// At level n (from 1 to 44), the score increment required to reach level n + 1 increases as:
// increment(n) = (40 / 9) * (1.06 ^ (n - 1)) * min(31, n)
export function getXPRequiredForLevel(level) {
  if (level < 1) return 4;
  const n = Math.min(44, Math.floor(level));
  return Math.round((40 / 9) * Math.pow(1.06, n - 1) * Math.min(31, n));
}

// Generate cumulative scores required to reach levels 1..45 directly from the progression formula
export const FALO_LEVEL_SCORES = (() => {
  const scores = [0];
  let total = 0;
  for (let lvl = 1; lvl < 45; lvl++) {
    total += getXPRequiredForLevel(lvl);
    scores.push(total);
  }
  return scores;
})();

export function getTotalXPForLevel(targetLevel) {
  if (targetLevel <= 1) return 0;
  if (targetLevel <= 45) {
    return FALO_LEVEL_SCORES[targetLevel - 1];
  }
  const maxScore = FALO_LEVEL_SCORES[44];
  return maxScore + (targetLevel - 45) * getXPRequiredForLevel(44);
}

export const SNIPER_LEAN_CHASSIS_SET = new Set([
  'sniper', 'assassin', 'autoassassin', 'hitman', 'deadeye', 'ranger', 'stalker',
  'hunter', 'autohunter', 'xhunter', 'poacher', 'ordnance', 'nimrod', 'rifle', 'autorifle',
  'crossbow', 'armsman', 'revolver', 'marksman', 'fork', 'bushwhacker',
  'minigun', 'autominigun', 'bentminigun', 'streamliner', 'cropduster', 'vulture'
]);

export function isSniperLeanChassis(chassisKey, chassisConfig) {
  return Boolean(chassisConfig?.cameraScope) || SNIPER_LEAN_CHASSIS_SET.has(chassisKey);
}

export const BREECH_LOADER_CHASSIS_SET = new Set([
  'sniper', 'marksman', 'rifle', 'autorifle', 'crossbow', 'armsman', 'revolver',
  'nimrod', 'fork', 'bushwhacker', 'assassin', 'autoassassin', 'hitman', 'deadeye',
  'hunter', 'autohunter', 'xhunter', 'poacher', 'ordnance', 'predator', 'gustav', 'tiger', 'herrscher', 'vickers', 'pz38t', 'panzer3', 'bt7', 'm3stuart', 'crusader', 'cromwell', 'churchill', 'blackprince', 'hago', 'chiha', 'chinu', 'chiri', 'sherman', 't34', 'kv1', 'pershing', 't28', 'is2'
]);

export const BREECH_LOADER_TURRET_CHASSIS_SET = new Set([
  ...BREECH_LOADER_CHASSIS_SET,
  'ranger', 'stalker', 'falcon', 'vulture'
]);

