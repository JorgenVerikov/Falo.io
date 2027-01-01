/**
 * FALO SURVIVAL - CONFIGURATION AGGREGATOR
 * Combines player, enemy, shape, environment, weapons, and game configurations.
 */

import {
  PLAYER_CONFIG,
  CHASSIS_CONFIG,
  EVOLUTION_CONFIG,
  getXPRequiredForLevel,
  FALO_LEVEL_SCORES,
  getTotalXPForLevel,
  SNIPER_LEAN_CHASSIS_SET,
  isSniperLeanChassis,
  BREECH_LOADER_CHASSIS_SET,
  BREECH_LOADER_TURRET_CHASSIS_SET,
  PLAYER_TANK_LORE,
  ensureTankLoreLoaded,
  isTankLoreLoaded
} from './player.config.js';
import { ENEMY_CONFIG, ENEMY_UPGRADE_CONFIG, getEnemyUpgradesForWave, getEnemyGrowthScale } from './enemy.config.js';
import {
  GLOSSARY_MILESTONES,
  ENEMY_MASTERY_REWARDS,
  getEnemyMasteryReward,
  getEnemyResearchState,
  getEnemyMasteryBonuses
} from './glossary.config.js';
import { SHAPES_CONFIG } from './shapes.config.js';
import { ARENA_CONFIG, CAMERA_CONFIG, WAVE_CONFIG, VFX_CONFIG } from './environment.config.js';
import { BASIC_BARREL_BASE, createBarrelTurret, WEAPONS_CONFIG, getTankRenderParts, resolveRotaryBarrelState, getDynamicTankRenderParts, getRotaryBarrelColors, getRotaryDrumSeamFractions, getOuterArmorLayers, fillOrbitShieldNodes, getOrbitShieldNodes } from './weapons.config.js';
import {
  CREW_CONFIG,
  META_CONFIG,
  COLOR_THEMES,
  computeStrokeColor,
  getThemeFill,
  resolveThemeFillAndStroke,
  resolveSolidColor,
  resolveCssFill,
  serializeFillKey,
  applyCanvasFill,
  applyCanvasStroke,
  isReducedMotionActive,
  getAnimatedSvgGradientStops,
  getStaticSvgGradientStops,
  normalizeHexColor,
  normalizeCustomColorConfig,
  getCustomColorInput,
  ALLY_CONFIG,
  ALLY_BUILDS
} from './game.config.js';
import {
  ACHIEVEMENTS_CONFIG,
  ACHIEVEMENT_BY_ID,
  getAchievementStatValue,
  getAchievementProgress,
  getAchievementCounts
} from './achievements.config.js';

export {
  PLAYER_CONFIG,
  CHASSIS_CONFIG,
  EVOLUTION_CONFIG,
  ENEMY_CONFIG,
  ENEMY_UPGRADE_CONFIG,
  getEnemyUpgradesForWave,
  getEnemyGrowthScale,
  GLOSSARY_MILESTONES,
  ENEMY_MASTERY_REWARDS,
  getEnemyMasteryReward,
  getEnemyResearchState,
  getEnemyMasteryBonuses,
  SHAPES_CONFIG,
  ARENA_CONFIG,
  CAMERA_CONFIG,
  WAVE_CONFIG,
  VFX_CONFIG,
  BASIC_BARREL_BASE,
  createBarrelTurret,
  getTankRenderParts,
  resolveRotaryBarrelState,
  getDynamicTankRenderParts,
  getRotaryBarrelColors,
  getRotaryDrumSeamFractions,
  getOuterArmorLayers,
  fillOrbitShieldNodes,
  getOrbitShieldNodes,
  WEAPONS_CONFIG,
  CREW_CONFIG,
  META_CONFIG,
  COLOR_THEMES,
  computeStrokeColor,
  getThemeFill,
  resolveThemeFillAndStroke,
  resolveSolidColor,
  resolveCssFill,
  serializeFillKey,
  applyCanvasFill,
  applyCanvasStroke,
  isReducedMotionActive,
  getAnimatedSvgGradientStops,
  getStaticSvgGradientStops,
  normalizeHexColor,
  normalizeCustomColorConfig,
  getCustomColorInput,
  ALLY_CONFIG,
  ALLY_BUILDS,
  ACHIEVEMENTS_CONFIG,
  ACHIEVEMENT_BY_ID,
  getAchievementStatValue,
  getAchievementProgress,
  getAchievementCounts,
  getXPRequiredForLevel,
  FALO_LEVEL_SCORES,
  getTotalXPForLevel,
  SNIPER_LEAN_CHASSIS_SET,
  isSniperLeanChassis,
  BREECH_LOADER_CHASSIS_SET,
  BREECH_LOADER_TURRET_CHASSIS_SET,
  PLAYER_TANK_LORE,
  ensureTankLoreLoaded,
  isTankLoreLoaded
};

export const CONFIG = {
  ARENA: ARENA_CONFIG,
  CAMERA: CAMERA_CONFIG,
  PLAYER: PLAYER_CONFIG,
  WEAPONS: WEAPONS_CONFIG,
  SHAPES: SHAPES_CONFIG,
  ENEMIES: ENEMY_CONFIG,
  ENEMY_UPGRADES: ENEMY_UPGRADE_CONFIG,
  GLOSSARY: {
    MILESTONES: GLOSSARY_MILESTONES,
    MASTERY_REWARDS: ENEMY_MASTERY_REWARDS
  },
  ACHIEVEMENTS: ACHIEVEMENTS_CONFIG,
  WAVE: WAVE_CONFIG,
  CREW: CREW_CONFIG,
  META: META_CONFIG,
  VFX: VFX_CONFIG,
  COLOR_THEMES: COLOR_THEMES,
  EVOLUTION: EVOLUTION_CONFIG,
  CHASSIS: CHASSIS_CONFIG,
  ALLIES: ALLY_CONFIG,
  ALLY_BUILDS: ALLY_BUILDS
};
