import { CONFIG, computeStrokeColor, resolveThemeFillAndStroke, getCustomColorInput, serializeFillKey, getTankRenderParts, getDynamicTankRenderParts, getRotaryBarrelColors, getOuterArmorLayers, ensureTankLoreLoaded, isTankLoreLoaded } from '../core/config.js';
import { getResponsiveCanvasDpr } from '../core/mobileControls.js';
import { generateTankPreviewDataUrl, drawPreviewPolygon, drawPreviewBodyEmblem, drawPreviewOrbitShieldRing, drawPreviewOrbitShieldNodes, drawRotaryDrumSeams, getAllOrbitShields, drawPreviewCustomPart } from './uiPreviews.js';
import { drawRealTankChassis, drawGustavChassis, drawVickersChassis, drawPanzer3Chassis, drawPz38tChassis, drawBt7Chassis, drawM3StuartChassis, drawCrusaderChassis, drawCromwellChassis, drawChurchillChassis, drawBlackPrinceChassis, drawHaGoChassis, drawChiHaChassis, drawChiNuChassis, drawChiRiChassis, drawShermanChassis, drawT34Chassis, drawKv1Chassis, drawPershingChassis, drawHerrscherChassis, drawT28Chassis, drawIs2Chassis, getCustomChassisModel } from '../core/realTankRenderer.js';

const CARD_WIDTH_STD = 204;
const CARD_HEIGHT_STD = 44;
const CARD_WIDTH_PROM = 214;
const CARD_HEIGHT_PROM = 50;

const ROW_PITCH = 50;
const COL_STEP = 256;
const WING_LEFT_GUTTER = 66;
const WING_RIGHT_PAD = 26;
const COLUMN_GUTTER = 68;
const OUTER_MARGIN_X = 48;
const TOP_ORIGIN_Y = 76;
const WING_TOP_Y = 198;
const SWIMLANE_HEADER_H = 38;
const SWIMLANE_TOP_PAD = 14;
const SWIMLANE_BOTTOM_PAD = 14;
const SWIMLANE_GAP = 20;

const TIER_META = [
  { tier: 2, label: 'TIER 2 · LVL 15' },
  { tier: 3, label: 'TIER 3 · LVL 30' },
  { tier: 4, label: 'TIER 4 · LVL 45' },
  { tier: 5, label: 'TIER 5 · LVL 60' },
  { tier: 6, label: 'TIER 6 · LVL 75' }
];

export const CLADES = {
  origin: { key: 'origin', label: 'Origin & Specials', short: 'Specials', color: '#00b2e1', bright: '#38bdf8' },
  twin: { key: 'twin', label: 'Twin', short: 'Twin', color: '#f59e0b', bright: '#fbbf24' },
  flank: { key: 'flank', label: 'Flank Guard', short: 'Flank', color: '#22c55e', bright: '#4ade80' },
  director: { key: 'director', label: 'Director', short: 'Director', color: '#a855f7', bright: '#c084fc' },
  trapper: { key: 'trapper', label: 'Trapper', short: 'Trapper', color: '#fb923c', bright: '#fdba74' },
  desmos: { key: 'desmos', label: 'Desmos', short: 'Desmos', color: '#f472b6', bright: '#f9a8d4' },
  sniper: { key: 'sniper', label: 'Sniper', short: 'Sniper', color: '#3b82f6', bright: '#60a5fa' },
  single: { key: 'single', label: 'Single', short: 'Single', color: '#14b8a6', bright: '#2dd4bf' },
  machinegun: { key: 'machinegun', label: 'Machine Gun & Gunner', short: 'Gunner', color: '#84cc16', bright: '#a3e635' },
  pounder: { key: 'pounder', label: 'Pounder', short: 'Pounder', color: '#ef4444', bright: '#f87171' },
  smasher: { key: 'smasher', label: 'Smasher', short: 'Smasher', color: '#94a3b8', bright: '#cbd5e1' },
  whirlwind: { key: 'whirlwind', label: 'Whirlwind', short: 'Whirlwind', color: '#06b6d4', bright: '#22d3ee' },
  otherworld: { key: 'otherworld', label: 'Otherworld', short: 'Otherworld', color: '#7d9468', bright: '#a3ba8c' }
};

const BASE_EVOLUTION_ORDER = [
  'twin',
  'flank',
  'director',
  'trapper',
  'desmos',
  'sniper',
  'single',
  'machinegun',
  'pounder',
  'smasher',
  'whirlwind',
  'otherworld',
  'origin'
];

const BASE_EVOLUTION_SUMMARIES = {
  twin: 'Dual barrels, spreads & multi-flank fire',
  flank: 'Rear cannons, high speed & 360° coverage',
  director: 'Guided drones, swarms & minion spawners',
  trapper: 'Defensive traps, mines & area control',
  desmos: 'Curved wave bullets that bend around cover',
  sniper: 'Long-range precision, stealth & railguns',
  single: 'Heavy focused single-barrel frames',
  machinegun: 'Rapid suppression, sprayers & gunners',
  pounder: 'Heavy shells, destroyers & artillery',
  smasher: 'Armored ramming hulls for direct impact',
  whirlwind: 'Orbiting satellites & melee rings',
  otherworld: 'Historic armored tanks across five lines',
  origin: 'Medic support, auto-turrets & specials'
};

const TIER_FILTER_META = [
  { tier: 'all', label: 'All Tiers', accent: '#00b2e1' },
  { tier: 1, label: 'Tier 1', accent: '#22d3ee' },
  { tier: 2, label: 'Tier 2', accent: '#34d399' },
  { tier: 3, label: 'Tier 3', accent: '#60a5fa' },
  { tier: 4, label: 'Tier 4', accent: '#c084fc' },
  { tier: 5, label: 'Tier 5', accent: '#fbbf24' },
  { tier: 6, label: 'Tier 6', accent: '#fb7185' }
];

const ALL_BRANCH_COLUMNS = [
  ['twin', 'flank', 'desmos', 'single'],
  ['director', 'whirlwind', 'otherworld', 'smasher'],
  ['sniper', 'trapper'],
  ['machinegun', 'pounder', 'origin']
];

// Curated [key, clade, primaryParent] assignments in display order for balanced left-to-right subtrees
export const TREE_ASSIGNMENTS = [
  ['basic', 'origin', null],

  // Twin clade (Left Wing)
  ['twin', 'twin', 'basic'],
  ['tripleshot', 'twin', 'twin'],
  ['triplet', 'twin', 'tripleshot'],
  ['doubletriplet', 'twin', 'triplet'],
  ['fissure', 'twin', 'triplet'],
  ['autotriplet', 'twin', 'triplet'],
  ['minilet', 'twin', 'triplet'],
  ['nitwit', 'twin', 'triplet'],
  ['warklet', 'twin', 'triplet'],
  ['lasher', 'twin', 'triplet'],
  ['pentashot', 'twin', 'tripleshot'],
  ['heptashot', 'twin', 'pentashot'],
  ['flexedhybrid', 'twin', 'pentashot'],
  ['quintuplet', 'twin', 'pentashot'],
  ['crackshot', 'twin', 'pentashot'],
  ['autopentashot', 'twin', 'pentashot'],
  ['flexedgunner', 'twin', 'pentashot'],
  ['flexedminigun', 'twin', 'pentashot'],
  ['deficiency', 'twin', 'pentashot'],
  ['pentatrapper', 'twin', 'pentashot'],
  ['pentuplex', 'twin', 'pentashot'],
  ['spreadshot', 'twin', 'tripleshot'],
  ['dauber', 'twin', 'spreadshot'],
  ['smearer', 'twin', 'spreadshot'],
  ['autospreadshot', 'twin', 'spreadshot'],
  ['shredder', 'twin', 'spreadshot'],
  ['bozo', 'twin', 'spreadshot'],
  ['fungus', 'twin', 'spreadshot'],
  ['ballista', 'twin', 'spreadshot'],
  ['benthybrid', 'twin', 'tripleshot'],
  ['overshot', 'twin', 'benthybrid'],
  ['bentsynthesis', 'twin', 'benthybrid'],
  ['hatcher', 'twin', 'benthybrid'],
  ['benthybriddrive', 'twin', 'benthybrid'],
  ['bentcrossbreed', 'twin', 'benthybrid'],
  ['triprid', 'twin', 'benthybrid'],
  ['splithybrid', 'twin', 'benthybrid'],
  ['autobenthybrid', 'twin', 'benthybrid'],
  ['spambrid', 'twin', 'benthybrid'],
  ['junker', 'twin', 'benthybrid'],
  ['bentcatcher', 'twin', 'benthybrid'],
  ['autotripleshot', 'twin', 'tripleshot'],
  ['megaautotripleshot', 'twin', 'autotripleshot'],
  ['tripleautotripleshot', 'twin', 'autotripleshot'],
  ['autobentdouble', 'twin', 'autotripleshot'],
  ['autobentgunner', 'twin', 'autotripleshot'],
  ['autobentminigun', 'twin', 'autotripleshot'],
  ['autodefect', 'twin', 'autotripleshot'],
  ['autowaarrk', 'twin', 'autotripleshot'],
  ['splitshot', 'twin', 'tripleshot'],
  ['slitshot', 'twin', 'splitshot'],
  ['autosplitshot', 'twin', 'splitshot'],
  ['hackshot', 'twin', 'splitshot'],
  ['dork', 'twin', 'splitshot'],
  ['splintershot', 'twin', 'splitshot'],
  ['krod', 'twin', 'splitshot'],
  ['bentdouble', 'twin', 'tripleshot'],
  ['benttriple', 'twin', 'bentdouble'],
  ['bentflankdouble', 'twin', 'bentdouble'],
  ['bentdoublegunner', 'twin', 'bentdouble'],
  ['bentdoubletrapper', 'twin', 'bentdouble'],
  ['pentadouble', 'twin', 'bentdouble'],
  ['doublespreadshot', 'twin', 'bentdouble'],
  ['splitdouble', 'twin', 'bentdouble'],
  ['bentdoubleminigun', 'twin', 'bentdouble'],
  ['threefold', 'twin', 'tripleshot'],
  ['flintlock', 'twin', 'tripleshot'],
  ['twinflank', 'twin', 'twin'],
  ['tripletwin', 'twin', 'twinflank'],
  ['quadflank', 'twin', 'tripletwin'],
  ['hewntriple', 'twin', 'tripletwin'],
  ['autotripleflank', 'twin', 'tripletwin'],
  ['triplegunner', 'twin', 'tripletwin'],
  ['doubleflanktwin', 'twin', 'twinflank'],
  ['doubleflankgunner', 'twin', 'doubleflanktwin'],
  ['doubleflanktrapper', 'twin', 'doubleflanktwin'],
  ['hipwatch', 'twin', 'doubleflanktwin'],
  ['scuffler', 'twin', 'doubleflanktwin'],
  ['hewndouble', 'twin', 'twinflank'],
  ['skewndouble', 'twin', 'hewndouble'],
  ['autohewndouble', 'twin', 'hewndouble'],
  ['cleft', 'twin', 'hewndouble'],
  ['hewnflankdouble', 'twin', 'hewndouble'],
  ['hewngunner', 'twin', 'hewndouble'],
  ['hewntrapper', 'twin', 'hewndouble'],
  ['striker', 'twin', 'hewndouble'],
  ['autotwinflank', 'twin', 'twinflank'],
  ['megaautotwinflank', 'twin', 'autotwinflank'],
  ['tripleautotwinflank', 'twin', 'autotwinflank'],
  ['autobenttwinflank', 'twin', 'autotwinflank'],
  ['autoflanktwinflank', 'twin', 'autotwinflank'],
  ['autotwinflankgunner', 'twin', 'autotwinflank'],
  ['autotwintrapperflank', 'twin', 'autotwinflank'],
  ['doubledual', 'twin', 'twinflank'],
  ['doublemusket', 'twin', 'twinflank'],
  ['overdoubletwin', 'twin', 'twinflank'],

  // Flank Guard clade (Left Wing)
  ['flank', 'flank', 'basic'],
  ['auto3', 'flank', 'flank'],
  ['mega3', 'flank', 'auto3'],
  ['auto4', 'flank', 'auto3'],
  ['autoauto3', 'flank', 'auto3'],
  ['crowbar', 'flank', 'auto3'],
  ['pinwheel', 'flank', 'auto3'],
  ['pixie', 'flank', 'auto3'],
  ['triangle', 'flank', 'flank'],
  ['booster', 'flank', 'triangle'],
  ['autobooster', 'flank', 'booster'],
  ['interceptor', 'flank', 'booster'],
  ['fighter', 'flank', 'triangle'],
  ['drifter', 'flank', 'fighter'],
  ['sidewinder', 'flank', 'fighter'],
  ['skyfinder', 'flank', 'fighter'],
  ['vulture', 'flank', 'triangle'],
  ['autotriangle', 'flank', 'triangle'],
  ['surfer', 'flank', 'triangle'],
  ['phoenix', 'flank', 'triangle'],
  ['eagle', 'flank', 'triangle'],
  ['condor', 'flank', 'eagle'],
  ['defect', 'flank', 'triangle'],
  ['fault', 'flank', 'defect'],
  ['mangle', 'flank', 'defect'],
  ['loon', 'flank', 'defect'],
  ['lapse', 'flank', 'defect'],
  ['klutz', 'flank', 'defect'],
  ['struggler', 'flank', 'defect'],
  ['cockatiel', 'flank', 'triangle'],
  ['integrator', 'flank', 'triangle'],
  ['quadangle', 'flank', 'triangle'],
  ['contestant', 'flank', 'triangle'],
  ['raven', 'flank', 'triangle'],
  ['shoebill', 'flank', 'triangle'],
  ['trapguard', 'flank', 'flank'],
  ['bomber', 'flank', 'trapguard'],
  ['autotrapguard', 'flank', 'trapguard'],
  ['bushwhacker', 'flank', 'trapguard'],
  ['executor', 'flank', 'bushwhacker'],
  ['bulwark', 'flank', 'trapguard'],
  ['gunnertrapper', 'flank', 'trapguard'],
  ['peashooter', 'flank', 'trapguard'],
  ['incarcerator', 'flank', 'trapguard'],
  ['mechguard', 'flank', 'trapguard'],
  ['tritrapguard', 'flank', 'trapguard'],
  ['garrison', 'flank', 'trapguard'],
  ['overtrapguard', 'flank', 'trapguard'],
  ['hexatank', 'flank', 'flank'],
  ['octotank', 'flank', 'hexatank'],
  ['auto5', 'flank', 'hexatank'],
  ['auto7', 'flank', 'auto5'],
  ['autohexatank', 'flank', 'hexatank'],
  ['mingler', 'flank', 'hexatank'],
  ['combo', 'flank', 'hexatank'],
  ['cyclone', 'flank', 'hexatank'],
  ['tripleflanktwin', 'flank', 'hexatank'],
  ['canvasser', 'flank', 'hexatank'],
  ['tension', 'flank', 'flank'],

  // Director clade (Left Wing)
  ['director', 'director', 'basic'],
  ['cruiser', 'director', 'director'],
  ['battleship', 'director', 'cruiser'],
  ['warship', 'director', 'battleship'],
  ['carrier', 'director', 'cruiser'],
  ['conveyor', 'director', 'carrier'],
  ['autocruiser', 'director', 'cruiser'],
  ['commander', 'director', 'cruiser'],
  ['general', 'director', 'commander'],
  ['underseer', 'director', 'director'],
  ['necromancer', 'director', 'underseer'],
  ['conjurer', 'director', 'necromancer'],
  ['maleficitor', 'director', 'underseer'],
  ['autounderseer', 'director', 'underseer'],
  ['underdrive', 'director', 'underseer'],
  ['infestor', 'director', 'underseer'],
  ['pentaseer', 'director', 'underseer'],
  ['manager', 'director', 'director'],
  ['leader', 'director', 'manager'],
  ['inspector', 'director', 'manager'],
  ['superintendent', 'director', 'manager'],
  ['conductor', 'director', 'manager'],
  ['handler', 'director', 'manager'],
  ['minister', 'director', 'manager'],
  ['managerdrive', 'director', 'manager'],
  ['automanager', 'director', 'manager'],
  ['controller', 'director', 'manager'],
  ['honcho', 'director', 'director'],
  ['foreman', 'director', 'honcho'],
  ['headsman', 'director', 'foreman'],
  ['directordrive', 'director', 'director'],
  ['guster', 'director', 'directordrive'],
  ['overdrive', 'director', 'directordrive'],
  ['tyrant', 'director', 'overdrive'],
  ['foredriver', 'director', 'overdrive'],
  ['doper', 'director', 'director'],
  ['brisker', 'director', 'doper'],
  ['dopeseer', 'director', 'doper'],
  ['mosey', 'director', 'doper'],
  ['issuer', 'director', 'doper'],
  ['junkie', 'director', 'doper'],
  ['overdose', 'director', 'doper'],
  ['doperdrive', 'director', 'doper'],
  ['autodoper', 'director', 'doper'],
  ['spawner', 'director', 'director'],
  ['factory', 'director', 'spawner'],
  ['autofactory', 'director', 'spawner'],
  ['megaspawner', 'director', 'spawner'],
  ['spawnerdrive', 'director', 'spawner'],
  ['captain', 'director', 'spawner'],
  ['hangar', 'director', 'spawner'],
  ['laborer', 'director', 'spawner'],
  ['foundry', 'director', 'spawner'],
  ['productionist', 'director', 'cruiser'],
  ['baltimore', 'director', 'cruiser'],
  ['cruiserdrive', 'director', 'cruiser'],
  ['overseer', 'director', 'director'],
  ['overlord', 'director', 'overseer'],
  ['autooverlord', 'director', 'overlord'],
  ['overczar', 'director', 'overlord'],
  ['autooverseer', 'director', 'overseer'],
  ['banshee', 'director', 'overseer'],
  ['spectre', 'director', 'banshee'],
  ['overtrapper', 'director', 'overseer'],
  ['kingpin', 'director', 'overtrapper'],
  ['overgunner', 'director', 'overseer'],
  ['despot', 'director', 'overgunner'],
  ['coordinator', 'director', 'director'],

  // Trapper clade (Left Wing)
  ['trapper', 'trapper', 'basic'],
  ['tritrapper', 'trapper', 'trapper'],
  ['hexatrapper', 'trapper', 'tritrapper'],
  ['fortress', 'trapper', 'tritrapper'],
  ['septatrapper', 'trapper', 'tritrapper'],
  ['tripen', 'trapper', 'tritrapper'],
  ['trimech', 'trapper', 'tritrapper'],
  ['prodigy', 'trapper', 'tritrapper'],
  ['trimegatrapper', 'trapper', 'tritrapper'],
  ['tripletwintrapper', 'trapper', 'tritrapper'],
  ['twintrapper', 'trapper', 'trapper'],
  ['twintrapperflank', 'trapper', 'twintrapper'],
  ['guardrail', 'trapper', 'twintrapperflank'],
  ['sealer', 'trapper', 'twintrapperflank'],
  ['setup', 'trapper', 'twintrapperflank'],
  ['waarrk', 'trapper', 'twintrapper'],
  ['brig', 'trapper', 'waarrk'],
  ['yard', 'trapper', 'waarrk'],
  ['spitter', 'trapper', 'waarrk'],
  ['bentbulwark', 'trapper', 'waarrk'],
  ['pen', 'trapper', 'trapper'],
  ['hutch', 'trapper', 'pen'],
  ['operator', 'trapper', 'pen'],
  ['interner', 'trapper', 'pen'],
  ['autopen', 'trapper', 'pen'],
  ['sty', 'trapper', 'pen'],
  ['mech', 'trapper', 'trapper'],
  ['cobbler', 'trapper', 'mech'],
  ['automech', 'trapper', 'mech'],
  ['technician', 'trapper', 'mech'],
  ['cog', 'trapper', 'twintrapper'],
  ['expeller', 'trapper', 'twintrapper'],
  ['coalesce', 'trapper', 'twintrapper'],
  ['autotwintrapper', 'trapper', 'twintrapper'],
  ['megatwintrapper', 'trapper', 'twintrapper'],
  ['autotrapper', 'trapper', 'trapper'],
  ['megatrapper', 'trapper', 'trapper'],
  ['builder', 'trapper', 'trapper'],
  ['autobuilder', 'trapper', 'builder'],
  ['architect', 'trapper', 'builder'],
  ['constructor', 'trapper', 'builder'],
  ['boomer', 'trapper', 'builder'],
  ['assembler', 'trapper', 'builder'],
  ['engineer', 'trapper', 'builder'],
  ['stall', 'trapper', 'builder'],
  ['fashioner', 'trapper', 'builder'],
  ['charger', 'trapper', 'builder'],
  ['blockade', 'trapper', 'builder'],
  ['chipmunk', 'trapper', 'builder'],
  ['machinetrapper', 'trapper', 'trapper'],
  ['automachinetrapper', 'trapper', 'machinetrapper'],
  ['scout', 'trapper', 'machinetrapper'],
  ['encircler', 'trapper', 'machinetrapper'],
  ['machinemech', 'trapper', 'machinetrapper'],
  ['trimachine', 'trapper', 'machinetrapper'],
  ['deviation', 'trapper', 'machinetrapper'],
  ['machinemegatrapper', 'trapper', 'machinetrapper'],

  // Desmos clade (Left Wing)
  ['desmos', 'desmos', 'basic'],
  ['helix', 'desmos', 'desmos'],
  ['triplex', 'desmos', 'helix'],
  ['quadruplex', 'desmos', 'helix'],

  // Whirlwind clade (Right Wing)
  ['whirlwind', 'whirlwind', 'basic'],
  ['tornado', 'whirlwind', 'whirlwind'],
  ['megatornado', 'whirlwind', 'tornado'],
  ['tempest', 'whirlwind', 'tornado'],
  ['thunderbolt', 'whirlwind', 'tornado'],
  ['hurricane', 'whirlwind', 'whirlwind'],
  ['typhoon', 'whirlwind', 'hurricane'],
  ['blizzard', 'whirlwind', 'hurricane'],
  ['hexawhirl', 'whirlwind', 'whirlwind'],
  ['munition', 'whirlwind', 'whirlwind'],
  ['whirl3', 'whirlwind', 'whirlwind'],
  ['whirlguard', 'whirlwind', 'whirlwind'],
  ['prophet', 'whirlwind', 'whirlwind'],
  ['vortex', 'whirlwind', 'whirlwind'],

  // Sniper clade (Right Wing)
  ['sniper', 'sniper', 'basic'],
  ['minigun', 'sniper', 'sniper'],
  ['barricade', 'sniper', 'minigun'],
  ['cropduster', 'sniper', 'minigun'],
  ['streamliner', 'sniper', 'minigun'],
  ['autominigun', 'sniper', 'minigun'],
  ['bentminigun', 'sniper', 'minigun'],
  ['besra', 'sniper', 'bentminigun'],
  ['bentbarricade', 'sniper', 'bentminigun'],
  ['bentstreamliner', 'sniper', 'bentminigun'],
  ['bentsubverter', 'sniper', 'bentminigun'],
  ['sizzler', 'sniper', 'bentminigun'],
  ['bentwidget', 'sniper', 'bentminigun'],
  ['subverter', 'sniper', 'minigun'],
  ['toppler', 'sniper', 'subverter'],
  ['zipper', 'sniper', 'minigun'],
  ['widget', 'sniper', 'minigun'],
  ['hunter', 'sniper', 'sniper'],
  ['predator', 'sniper', 'hunter'],
  ['autohunter', 'sniper', 'hunter'],
  ['xhunter', 'sniper', 'hunter'],
  ['poacher', 'sniper', 'hunter'],
  ['nimrod', 'sniper', 'hunter'],
  ['dual', 'sniper', 'hunter'],
  ['megahunter', 'sniper', 'hunter'],
  ['prober', 'sniper', 'hunter'],
  ['scoper', 'sniper', 'hunter'],
  ['butcher', 'sniper', 'hunter'],
  ['reverberator', 'sniper', 'hunter'],
  ['assassin', 'sniper', 'sniper'],
  ['falcon', 'sniper', 'assassin'],
  ['ranger', 'sniper', 'assassin'],
  ['hitman', 'sniper', 'assassin'],
  ['autoassassin', 'sniper', 'assassin'],
  ['stalker', 'sniper', 'assassin'],
  ['sniper3', 'sniper', 'assassin'],
  ['enforcer', 'sniper', 'rifle'],
  ['courser', 'sniper', 'assassin'],
  ['railgun', 'sniper', 'sniper'],
  ['coilgun', 'sniper', 'railgun'],
  ['machgun', 'sniper', 'railgun'],
  ['rifle', 'sniper', 'sniper'],
  ['autorifle', 'sniper', 'rifle'],
  ['armsman', 'sniper', 'rifle'],
  ['musket', 'sniper', 'rifle'],
  ['crossbow', 'sniper', 'rifle'],
  ['ransacker', 'sniper', 'rifle'],
  ['thunderclap', 'sniper', 'rifle'],
  ['marksman', 'sniper', 'sniper'],
  ['fork', 'sniper', 'marksman'],
  ['deadeye', 'sniper', 'marksman'],
  ['revolver', 'sniper', 'marksman'],

  // Single clade (Right Wing · Level 45 Basic evolution)
  ['single', 'single', 'basic'],
  ['tricker', 'single', 'single'],
  ['mono', 'single', 'single'],
  ['avian', 'single', 'single'],
  ['custodian', 'single', 'single'],
  ['assistant', 'single', 'single'],
  ['autosingle', 'single', 'single'],
  ['duo', 'single', 'single'],
  ['sharpshooter', 'single', 'single'],
  ['bruiser', 'single', 'single'],

  // Machine Gun & Gunner clade (Right Wing)
  ['machinegun', 'machinegun', 'basic'],
  ['artillery', 'machinegun', 'machinegun'],
  ['ordnance', 'machinegun', 'artillery'],
  ['mortar', 'machinegun', 'artillery'],
  ['beekeeper', 'machinegun', 'artillery'],
  ['autoartillery', 'machinegun', 'artillery'],
  ['queller', 'machinegun', 'artillery'],
  ['forger', 'machinegun', 'artillery'],
  ['force', 'machinegun', 'artillery'],
  ['foctillery', 'machinegun', 'artillery'],
  ['discharger', 'machinegun', 'artillery'],
  ['blare', 'machinegun', 'artillery'],
  ['erne', 'machinegun', 'artillery'],
  ['outrider', 'machinegun', 'artillery'],
  ['unity', 'machinegun', 'artillery'],
  ['sprayer', 'machinegun', 'machinegun'],
  ['diesel', 'machinegun', 'machinegun'],
  ['gatlinggun', 'machinegun', 'machinegun'],
  ['gatlingminigun', 'machinegun', 'gatlinggun'],
  ['gatlingdestroyer', 'machinegun', 'gatlinggun'],
  ['gatlingmachine', 'machinegun', 'gatlinggun'],
  ['gatlingtrapper', 'machinegun', 'gatlinggun'],
  ['gadgetgun', 'machinegun', 'machinegun'],
  ['redistributor', 'machinegun', 'sprayer'],
  ['atomizer', 'machinegun', 'sprayer'],
  ['focal', 'machinegun', 'sprayer'],
  ['frother', 'machinegun', 'sprayer'],
  ['foamer', 'machinegun', 'sprayer'],
  ['shower', 'machinegun', 'sprayer'],
  ['autosprayer', 'machinegun', 'sprayer'],
  ['jalopy', 'machinegun', 'diesel'],
  ['dieseltrapper', 'machinegun', 'diesel'],
  ['polluter', 'machinegun', 'diesel'],
  ['autodiesel', 'machinegun', 'diesel'],
  ['gunner', 'machinegun', 'machinegun'],
  ['doublegunner', 'machinegun', 'gunner'],
  ['doubleequalizer', 'machinegun', 'doublegunner'],
  ['satellite', 'machinegun', 'doublegunner'],
  ['doublenailgun', 'machinegun', 'doublegunner'],
  ['doublemachinegunner', 'machinegun', 'doublegunner'],
  ['overdoublegunner', 'machinegun', 'doublegunner'],
  ['doublebattery', 'machinegun', 'doublegunner'],
  ['doublerimfire', 'machinegun', 'doublegunner'],
  ['doublevolley', 'machinegun', 'doublegunner'],
  ['doublecorvette', 'machinegun', 'doublegunner'],
  ['bentgunner', 'machinegun', 'gunner'],
  ['donkey', 'machinegun', 'bentgunner'],
  ['dagger', 'machinegun', 'bentgunner'],
  ['thumbtack', 'machinegun', 'bentgunner'],
  ['bentvolley', 'machinegun', 'bentgunner'],
  ['bentcorvette', 'machinegun', 'bentgunner'],
  ['bentbattery', 'machinegun', 'bentgunner'],
  ['autogunner', 'machinegun', 'gunner'],
  ['megaautogunner', 'machinegun', 'autogunner'],
  ['autoequalizer', 'machinegun', 'autogunner'],
  ['tripleautogunner', 'machinegun', 'autogunner'],
  ['autonailgun', 'machinegun', 'autogunner'],
  ['autoauto4', 'machinegun', 'autogunner'],
  ['automachinegunner', 'machinegun', 'autogunner'],
  ['autogunnertrapper', 'machinegun', 'autogunner'],
  ['autocyclone', 'machinegun', 'autogunner'],
  ['autoovergunner', 'machinegun', 'autogunner'],
  ['autobattery', 'machinegun', 'autogunner'],
  ['autobuttbuttin', 'machinegun', 'autogunner'],
  ['autoblower', 'machinegun', 'autogunner'],
  ['autorimfire', 'machinegun', 'autogunner'],
  ['autovolley', 'machinegun', 'autogunner'],
  ['autodoublegunner', 'machinegun', 'autogunner'],
  ['autocorvette', 'machinegun', 'autogunner'],
  ['machinegunner', 'machinegun', 'gunner'],
  ['nailgun', 'machinegun', 'gunner'],
  ['vulcan', 'machinegun', 'nailgun'],
  ['overnailer', 'machinegun', 'nailgun'],
  ['tacker', 'machinegun', 'nailgun'],
  ['stapler', 'machinegun', 'nailgun'],
  ['pincer', 'machinegun', 'nailgun'],
  ['riveter', 'machinegun', 'nailgun'],
  ['pinner', 'machinegun', 'nailgun'],
  ['fang', 'machinegun', 'nailgun'],
  ['licker', 'machinegun', 'nailgun'],
  ['nailgunkestrel', 'machinegun', 'nailgun'],
  ['bracer', 'machinegun', 'nailgun'],
  ['binder', 'machinegun', 'nailgun'],
  ['hammer', 'machinegun', 'nailgun'],
  ['battery', 'machinegun', 'gunner'],
  ['buttbuttin', 'machinegun', 'gunner'],
  ['blower', 'machinegun', 'gunner'],
  ['rimfire', 'machinegun', 'gunner'],
  ['volley', 'machinegun', 'gunner'],
  ['corvette', 'machinegun', 'gunner'],
  ['equalizer', 'machinegun', 'gunner'],
  ['heat', 'machinegun', 'gunner'],

  // Pounder clade (Right Wing)
  ['pounder', 'pounder', 'basic'],
  ['launcher', 'pounder', 'pounder'],
  ['fieldgun', 'pounder', 'launcher'],
  ['beehive', 'pounder', 'launcher'],
  ['twister', 'pounder', 'launcher'],
  ['rocketeer', 'pounder', 'launcher'],
  ['glider', 'pounder', 'launcher'],
  ['firework', 'pounder', 'launcher'],
  ['skimmer', 'pounder', 'launcher'],
  ['pitcher', 'pounder', 'launcher'],
  ['projector', 'pounder', 'launcher'],
  ['heaver', 'pounder', 'launcher'],
  ['autolauncher', 'pounder', 'launcher'],
  ['launcherhurler', 'pounder', 'launcher'],
  ['inception', 'pounder', 'launcher'],
  ['seriemas', 'pounder', 'launcher'],
  ['supplant', 'pounder', 'launcher'],
  ['ruination', 'pounder', 'launcher'],
  ['destroyer', 'pounder', 'pounder'],
  ['hybrid', 'pounder', 'destroyer'],
  ['conqueror', 'pounder', 'destroyer'],
  ['annihilator', 'pounder', 'destroyer'],
  ['decimator', 'pounder', 'annihilator'],
  ['gustav', 'pounder', 'decimator'],
  ['autodestroyer', 'pounder', 'destroyer'],
  ['hurler', 'pounder', 'destroyer'],
  ['slinker', 'pounder', 'destroyer'],
  ['harrier', 'pounder', 'destroyer'],
  ['deathstar', 'pounder', 'pounder'],
  ['orbitalstrike', 'pounder', 'deathstar'],
  ['boomstick', 'pounder', 'destroyer'],
  ['shotgun', 'pounder', 'pounder'],
  ['pelletshot', 'pounder', 'shotgun'],
  ['dualbarrel', 'pounder', 'shotgun'],
  ['sawedoff', 'pounder', 'shotgun'],
  ['pumper', 'pounder', 'shotgun'],

  // Otherworld clade (Right Wing)
  ['vickers', 'otherworld', 'basic'],
  ['pz38t', 'otherworld', 'vickers'],
  ['panzer3', 'otherworld', 'pz38t'],
  ['tiger', 'otherworld', 'panzer3'],
  ['herrscher', 'otherworld', 'tiger'],
  ['bt7', 'otherworld', 'vickers'],
  ['t34', 'otherworld', 'bt7'],
  ['kv1', 'otherworld', 't34'],
  ['is2', 'otherworld', 'kv1'],
  ['m3stuart', 'otherworld', 'vickers'],
  ['sherman', 'otherworld', 'm3stuart'],
  ['pershing', 'otherworld', 'sherman'],
  ['t28', 'otherworld', 'pershing'],
  ['hago', 'otherworld', 'vickers'],
  ['chiha', 'otherworld', 'hago'],
  ['chinu', 'otherworld', 'chiha'],
  ['chiri', 'otherworld', 'chinu'],
  ['crusader', 'otherworld', 'vickers'],
  ['cromwell', 'otherworld', 'crusader'],
  ['churchill', 'otherworld', 'cromwell'],
  ['blackprince', 'otherworld', 'churchill'],

  // Smasher clade (Right Wing)
  ['smasher', 'smasher', 'basic'],
  ['megasmasher', 'smasher', 'smasher'],
  ['landmine', 'smasher', 'smasher'],
  ['autosmasher', 'smasher', 'smasher'],
  ['spike', 'smasher', 'smasher'],
  ['bonker', 'smasher', 'smasher'],
  ['banger', 'smasher', 'smasher'],
  ['smasherdrifter', 'smasher', 'smasher'],
  ['accelerator', 'smasher', 'smasher'],
  ['oversmasher', 'smasher', 'smasher'],
  ['pion', 'smasher', 'smasher'],
  ['revolutioner', 'smasher', 'pion'],

  // Specials / Origin clade (Right Wing branches from basic)
  ['healer', 'origin', 'basic'],
  ['medic', 'origin', 'healer'],
  ['ambulance', 'origin', 'healer'],
  ['paramedic', 'origin', 'healer'],
  ['scientist', 'origin', 'healer'],
  ['nurse', 'origin', 'healer'],
  ['trihealer', 'origin', 'healer'],
  ['analyzer', 'origin', 'healer'],
  ['psychiatrist', 'origin', 'healer'],
  ['soother', 'origin', 'healer'],
  ['renovator', 'origin', 'healer'],
  ['physician', 'origin', 'healer'],
  ['autotank', 'origin', 'basic'],
  ['tesla', 'origin', 'basic']
];

function getDisplayTier(chassis) {
  if (typeof chassis.tier === 'number') {
    return Math.min(6, Math.max(1, chassis.tier + 1));
  }
  if ((chassis.reqLevel || 1) >= 75) return 6;
  if ((chassis.reqLevel || 1) >= 60) return 5;
  if ((chassis.reqLevel || 1) >= 45) return 4;
  if ((chassis.reqLevel || 1) >= 30) return 3;
  if ((chassis.reqLevel || 1) >= 15) return 2;
  return 1;
}

function getCardMetrics(tier) {
  if (tier === 1 || tier >= 5) {
    return { w: CARD_WIDTH_PROM, h: CARD_HEIGHT_PROM };
  }
  return { w: CARD_WIDTH_STD, h: CARD_HEIGHT_STD };
}

function createOrthogonalBusPath(fromPos, toPos, wingGeom) {
  const x1 = fromPos.x + fromPos.cardW / 2;
  const y1 = fromPos.y;
  const x2 = toPos.x - toPos.cardW / 2;
  const y2 = toPos.y;
  const pad = 18;

  // Root (Basic Tank) branching out via clean overhead horizontal bus to all 4 column spines
  if (fromPos.tier === 1 && wingGeom && !wingGeom.isolated) {
    const startX = fromPos.x;
    const startY = fromPos.y + fromPos.cardH / 2;
    const spineX = wingGeom.spineX;
    const busY = startY + 24;
    const dx = spineX - startX;
    const sx = dx >= 0 ? 1 : -1;
    const dy1 = busY - startY;
    const dy2 = y2 - busY;
    const sy2 = dy2 >= 0 ? 1 : -1;

    if (Math.abs(dx) < 2) {
      const rSpine = Math.min(12, Math.abs(x2 - spineX) * 0.45, Math.abs(y2 - startY) * 0.45);
      return {
        d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} L ${spineX.toFixed(1)} ${(y2 - sy2 * rSpine).toFixed(1)} Q ${spineX.toFixed(1)} ${y2.toFixed(1)} ${(spineX + rSpine).toFixed(1)} ${y2.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
        minX: Math.min(startX, spineX, x2) - pad,
        maxX: Math.max(startX, spineX, x2) + pad,
        minY: Math.min(startY, y2) - pad,
        maxY: Math.max(startY, y2) + pad
      };
    }

    const r1 = Math.min(12, Math.abs(dx) * 0.4, Math.abs(dy1) * 0.48);
    const r2 = Math.min(12, Math.abs(dx) * 0.4, Math.abs(dy2) * 0.45);
    const r3 = Math.min(12, Math.abs(x2 - spineX) * 0.45, Math.abs(dy2) * 0.45);

    return {
      d: `M ${startX.toFixed(1)} ${startY.toFixed(1)} L ${startX.toFixed(1)} ${(busY - r1).toFixed(1)} Q ${startX.toFixed(1)} ${busY.toFixed(1)} ${(startX + sx * r1).toFixed(1)} ${busY.toFixed(1)} L ${(spineX - sx * r2).toFixed(1)} ${busY.toFixed(1)} Q ${spineX.toFixed(1)} ${busY.toFixed(1)} ${spineX.toFixed(1)} ${(busY + sy2 * r2).toFixed(1)} L ${spineX.toFixed(1)} ${(y2 - sy2 * r3).toFixed(1)} Q ${spineX.toFixed(1)} ${y2.toFixed(1)} ${(spineX + r3).toFixed(1)} ${y2.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
      minX: Math.min(startX, spineX, x2) - pad,
      maxX: Math.max(startX, spineX, x2) + pad,
      minY: Math.min(startY, busY, y2) - pad,
      maxY: Math.max(startY, busY, y2) + pad
    };
  }

  const dy = y2 - y1;
  if (Math.abs(dy) < 1) {
    return {
      d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
      minX: Math.min(x1, x2) - pad,
      maxX: Math.max(x1, x2) + pad,
      minY: Math.min(y1, y2) - pad,
      maxY: Math.max(y1, y2) + pad
    };
  }

  // Find the next populated column left edge after fromPos.tier for clean gutter bus alignment
  let nextColLeft = x2;
  if (wingGeom?.colLefts) {
    for (let t = fromPos.tier + 1; t <= 6; t++) {
      if (wingGeom.colLefts[t] !== undefined) {
        nextColLeft = Math.min(nextColLeft, wingGeom.colLefts[t]);
        break;
      }
    }
  }
  const busX = x1 + Math.min(30, Math.max(16, (nextColLeft - x1) * 0.42));
  const sy = dy > 0 ? 1 : -1;
  const r = Math.min(10, Math.abs(busX - x1) * 0.55, Math.abs(dy) * 0.45, Math.abs(x2 - busX) * 0.55);

  return {
    d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${(busX - r).toFixed(1)} ${y1.toFixed(1)} Q ${busX.toFixed(1)} ${y1.toFixed(1)} ${busX.toFixed(1)} ${(y1 + sy * r).toFixed(1)} L ${busX.toFixed(1)} ${(y2 - sy * r).toFixed(1)} Q ${busX.toFixed(1)} ${y2.toFixed(1)} ${(busX + r).toFixed(1)} ${y2.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`,
    minX: Math.min(x1, busX, x2) - pad,
    maxX: Math.max(x1, busX, x2) + pad,
    minY: Math.min(y1, y2) - pad,
    maxY: Math.max(y1, y2) + pad
  };
}

function createHybridArcPath(fromPos, toPos) {
  const sameWing = fromPos.wing === toPos.wing;
  const x1 = fromPos.x + fromPos.cardW / 2;
  const y1 = fromPos.y;
  const x2 = toPos.x - toPos.cardW / 2;
  const y2 = toPos.y;
  const pad = 18;

  const dy = y2 - y1;

  if (!sameWing) {
    // Graceful S-curve across column dividers
    const goingRight = toPos.x >= fromPos.x;
    const exitX = goingRight ? (fromPos.x + fromPos.cardW / 2) : (fromPos.x - fromPos.cardW / 2);
    const enterX = goingRight ? (toPos.x - toPos.cardW / 2) : (toPos.x + toPos.cardW / 2);
    const dir1 = goingRight ? 1 : -1;
    const dir2 = goingRight ? -1 : 1;
    const span = Math.max(110, Math.min(340, Math.hypot(enterX - exitX, dy) * 0.3));
    const c1x = exitX + dir1 * span;
    const c1y = y1;
    const c2x = enterX + dir2 * span;
    const c2y = y2;
    const angle = Math.atan2(y2 - c2y, enterX - c2x);
    return {
      d: `M ${exitX.toFixed(1)} ${y1.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${enterX.toFixed(1)} ${y2.toFixed(1)}`,
      endX: enterX,
      endY: y2,
      endAngle: Number.isFinite(angle) ? angle : (goingRight ? 0 : Math.PI),
      minX: Math.min(exitX, c1x, c2x, enterX) - pad,
      maxX: Math.max(exitX, c1x, c2x, enterX) + pad,
      minY: Math.min(y1, c1y, c2y, y2) - pad,
      maxY: Math.max(y1, c1y, c2y, y2) + pad
    };
  }

  // Same wing: sweep smoothly in gutter or bow outward
  const bow = Math.max(48, Math.min(130, Math.abs(dy) * 0.24 + 42));
  const c1x = x1 + bow;
  const c1y = y1 + dy * 0.18;
  const c2x = x2 - bow;
  const c2y = y2 - dy * 0.18;
  return {
    d: `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`,
    endX: x2,
    endY: y2,
    endAngle: Math.atan2(y2 - c2y, x2 - c2x),
    minX: Math.min(x1, c1x, c2x, x2) - pad,
    maxX: Math.max(x1, c1x, c2x, x2) + pad,
    minY: Math.min(y1, c1y, c2y, y2) - pad,
    maxY: Math.max(y1, c1y, c2y, y2) + pad
  };
}

function buildTreeLayout(activeClade = 'all', collapsedNodes = null) {
  const assignMap = new Map();
  const orderIndex = new Map();
  const allNodeClades = Object.create(null);
  const primaryParentMap = Object.create(null);

  TREE_ASSIGNMENTS.forEach(([key, clade, primaryParent], idx) => {
    if (!CONFIG.CHASSIS[key]) return;
    assignMap.set(key, { key, clade, primaryParent });
    orderIndex.set(key, idx);
    allNodeClades[key] = clade;
    primaryParentMap[key] = primaryParent || null;
  });

  // Automatic fallback for any future chassis added to CONFIG.CHASSIS
  let fallbackIdx = TREE_ASSIGNMENTS.length;
  Object.keys(CONFIG.CHASSIS).forEach(key => {
    if (assignMap.has(key)) return;
    const cfg = CONFIG.CHASSIS[key];
    const firstParent = Array.isArray(cfg.upgradesFrom) ? cfg.upgradesFrom.find(p => assignMap.has(p)) : null;
    const inferredClade = firstParent && firstParent !== 'basic'
      ? assignMap.get(firstParent).clade
      : 'origin';
    const primaryParent = firstParent || (key === 'basic' ? null : 'basic');
    assignMap.set(key, {
      key,
      clade: inferredClade,
      primaryParent
    });
    orderIndex.set(key, fallbackIdx++);
    allNodeClades[key] = inferredClade;
    primaryParentMap[key] = primaryParent;
  });

  // Global parent/child maps across all tanks (so preview drawer, breadcrumbs & search stay complete even when isolated/collapsed)
  const allParentsMap = Object.create(null);
  const allChildrenMap = Object.create(null);
  Object.keys(CONFIG.CHASSIS).forEach(childKey => {
    const cfg = CONFIG.CHASSIS[childKey];
    const parents = Array.isArray(cfg.upgradesFrom) ? cfg.upgradesFrom.filter(p => Boolean(CONFIG.CHASSIS[p])) : [];
    allParentsMap[childKey] = parents;
    parents.forEach(p => {
      (allChildrenMap[p] ||= []).push(childKey);
    });
  });

  // Group nodes into clades and compute clade counts + sub-branch jump directory
  const cladeNodes = Object.create(null);
  const cladeCounts = Object.create(null);
  const cladeSubBranches = Object.create(null);
  Object.keys(CLADES).forEach(c => {
    cladeNodes[c] = [];
    cladeCounts[c] = 0;
    cladeSubBranches[c] = [];
  });
  assignMap.forEach((entry) => {
    if (entry.key === 'basic') return;
    (cladeNodes[entry.clade] ||= []).push(entry);
  });

  Object.keys(cladeNodes).forEach(cladeKey => {
    const sorted = cladeNodes[cladeKey]
      .slice()
      .sort((a, b) => (orderIndex.get(a.key) ?? 0) - (orderIndex.get(b.key) ?? 0));
    cladeNodes[cladeKey] = sorted;
    cladeCounts[cladeKey] = sorted.length;

    const entrySet = new Set(sorted.map(e => e.key));
    const intraKids = Object.create(null);
    sorted.forEach(e => { intraKids[e.key] = []; });
    const roots = [];
    sorted.forEach(e => {
      if (e.primaryParent && entrySet.has(e.primaryParent)) {
        intraKids[e.primaryParent].push(e.key);
      } else {
        roots.push(e.key);
      }
    });

    const countSubtree = (k) => {
      const kids = intraKids[k] || [];
      let total = 1;
      for (let i = 0; i < kids.length; i++) total += countSubtree(kids[i]);
      return total;
    };

    const subCandidates = roots.length === 1 && (intraKids[roots[0]]?.length || 0) >= 2
      ? intraKids[roots[0]]
      : (roots.length >= 2 ? roots : []);

    cladeSubBranches[cladeKey] = subCandidates
      .map(k => ({
        key: k,
        name: CONFIG.CHASSIS[k]?.name || k,
        count: countSubtree(k)
      }))
      .filter(item => item.count >= 2);
  });

  const positions = Object.create(null);
  const swimlanes = [];
  const topColHeaders = [];
  const collapsibleKeys = [];
  const isIsolated = activeClade !== 'all' && Boolean(CLADES[activeClade]);

  let wings;
  let rootX;
  let leftBottomY = 0;
  let rightBottomY = 0;
  let worldWidth;
  let worldHeight;

  const layoutSingleCladeEntries = (entries, cladeKey, wingGeom, laneStartY, wingTag) => {
    const entrySet = new Set(entries.map(e => e.key));
    const intraChildren = Object.create(null);
    entries.forEach(e => { intraChildren[e.key] = []; });

    const roots = [];
    entries.forEach(e => {
      if (e.primaryParent && entrySet.has(e.primaryParent)) {
        intraChildren[e.primaryParent].push(e.key);
      } else {
        roots.push(e.key);
      }
    });

    const descCountMap = Object.create(null);
    const computeDesc = (key) => {
      const kids = intraChildren[key] || [];
      let total = 0;
      for (let i = 0; i < kids.length; i++) {
        total += 1 + computeDesc(kids[i]);
      }
      descCountMap[key] = total;
      return total;
    };
    roots.forEach(r => computeDesc(r));

    let leafCursorY = laneStartY + SWIMLANE_HEADER_H + SWIMLANE_TOP_PAD + ROW_PITCH / 2;
    let totalLeaves = 0;

    const placeNode = (key) => {
      const cfg = CONFIG.CHASSIS[key];
      const entry = assignMap.get(key);
      const tier = getDisplayTier(cfg);
      const m = getCardMetrics(tier);
      const kids = intraChildren[key] || [];
      const totalDescendants = descCountMap[key] || 0;
      const isSoleIsolatedRoot = isIsolated && roots.length === 1 && roots[0] === key;
      const collapsible = totalDescendants >= 2 && !isSoleIsolatedRoot;
      const isCollapsed = Boolean(collapsible && collapsedNodes && collapsedNodes.has(key));

      if (collapsible) {
        collapsibleKeys.push(key);
      }

      let y;
      if (kids.length === 0 || isCollapsed) {
        y = leafCursorY;
        leafCursorY += ROW_PITCH;
        totalLeaves++;
      } else {
        const childYs = kids.map(k => placeNode(k));
        y = (childYs[0] + childYs[childYs.length - 1]) / 2;
      }

      const x = wingGeom.colCenters[tier] ?? wingGeom.colCenters[wingGeom.fallbackTier || 4];
      positions[key] = {
        key,
        x,
        y,
        tier,
        cardW: m.w,
        cardH: m.h,
        clade: cladeKey,
        wing: wingTag,
        primaryParent: entry?.primaryParent || null,
        collapsible,
        isCollapsed,
        totalDescendants,
        hiddenDescendants: isCollapsed ? totalDescendants : 0
      };
      return y;
    };

    const rootYs = roots.map(r => placeNode(r));

    const contentH = Math.max(ROW_PITCH, totalLeaves * ROW_PITCH);
    const laneH = SWIMLANE_HEADER_H + SWIMLANE_TOP_PAD + contentH + SWIMLANE_BOTTOM_PAD;
    const cladeInfo = CLADES[cladeKey] || CLADES.origin;

    const laneObj = {
      clade: cladeKey,
      wing: wingTag,
      label: cladeInfo.label,
      color: cladeInfo.color,
      bright: cladeInfo.bright,
      count: entries.length,
      x: wingGeom.x,
      y: laneStartY,
      w: wingGeom.width,
      h: laneH,
      headerH: SWIMLANE_HEADER_H
    };
    swimlanes.push(laneObj);
    return { laneObj, rootYs };
  };

  if (isIsolated) {
    // Focused branch view: Basic Tank on left + ONLY the tiers actually present in this branch
    const entries = cladeNodes[activeClade] || [];
    const tierSet = new Set();
    entries.forEach(e => {
      const cfg = CONFIG.CHASSIS[e.key];
      if (cfg) {
        const t = getDisplayTier(cfg);
        if (t >= 2 && t <= 6) tierSet.add(t);
      }
    });
    const presentTiers = tierSet.size > 0
      ? Array.from(tierSet).sort((a, b) => a - b)
      : [2, 3, 4, 5, 6];

    const basicMetrics = getCardMetrics(1);
    const basicX = OUTER_MARGIN_X + basicMetrics.w / 2;
    const laneX = basicX + basicMetrics.w / 2 + 64;
    const laneTopY = 76;

    const colCenters = { 1: basicX };
    const colLefts = { 1: basicX - basicMetrics.w / 2 };

    presentTiers.forEach((tier, idx) => {
      const m = getCardMetrics(tier);
      const cx = laneX + 30 + m.w / 2 + idx * COL_STEP;
      colCenters[tier] = cx;
      colLefts[tier] = cx - m.w / 2;
    });

    const lastTier = presentTiers[presentTiers.length - 1];
    const maxColRight = colCenters[lastTier] + getCardMetrics(lastTier).w / 2;
    const laneWidth = Math.max(360, (maxColRight - laneX) + 34);

    const isolatedWingGeom = {
      wing: 'isolated',
      isolated: true,
      x: laneX,
      width: laneWidth,
      right: laneX + laneWidth,
      colCenters,
      colLefts,
      tiers: presentTiers,
      fallbackTier: presentTiers[0]
    };

    const { laneObj, rootYs } = layoutSingleCladeEntries(entries, activeClade, isolatedWingGeom, laneTopY, 'isolated');

    // Center Basic Tank vertically on the clade's root entries (straight balanced feed)
    const basicY = rootYs.length > 0
      ? (rootYs[0] + rootYs[rootYs.length - 1]) / 2
      : (laneObj.y + laneObj.headerH + (laneObj.h - laneObj.headerH) / 2);

    if (CONFIG.CHASSIS.basic) {
      positions.basic = {
        key: 'basic',
        x: basicX,
        y: basicY,
        tier: 1,
        cardW: basicMetrics.w,
        cardH: basicMetrics.h,
        clade: 'origin',
        wing: 'isolated',
        primaryParent: null,
        collapsible: false,
        isCollapsed: false,
        totalDescendants: 0,
        hiddenDescendants: 0
      };
    }

    // Column headers above Tier 1 & present Tier columns
    topColHeaders.push({
      x: basicX,
      y: laneTopY - 34,
      tier: 1,
      label: 'TIER 1 · LVL 1',
      isOrigin: true
    });
    presentTiers.forEach(tier => {
      const meta = TIER_META.find(m => m.tier === tier);
      if (meta) {
        topColHeaders.push({
          x: colCenters[tier],
          y: laneTopY - 34,
          tier,
          label: meta.label,
          isOrigin: false
        });
      }
    });

    wings = {
      isolated: isolatedWingGeom,
      guideTopY: laneTopY - 16,
      guideBottomY: laneObj.y + laneObj.h + 8
    };
    rootX = basicX;
    worldWidth = Math.max(laneX + laneWidth + OUTER_MARGIN_X, 760);
    worldHeight = Math.max(laneObj.y + laneObj.h, basicY + basicMetrics.h / 2) + 48;
  } else {
    // Full 4-Column Balanced Swimlane Overview
    const makeWingGeom = (wingName, startX, colIndex) => {
      const colCenters = {};
      const colLefts = {};
      for (let t = 2; t <= 6; t++) {
        const m = getCardMetrics(t);
        const centerX = startX + WING_LEFT_GUTTER + m.w / 2 + (t - 2) * COL_STEP;
        colCenters[t] = centerX;
        colLefts[t] = centerX - m.w / 2;
      }
      const maxColRight = colCenters[6] + getCardMetrics(6).w / 2;
      const width = (maxColRight - startX) + WING_RIGHT_PAD;
      return {
        wing: wingName,
        colIndex,
        isolated: false,
        x: startX,
        width,
        right: startX + width,
        spineX: startX + 24,
        colCenters,
        colLefts,
        tiers: [2, 3, 4, 5, 6],
        bottomY: WING_TOP_Y
      };
    };

    const columnWings = [];
    const wingsByName = Object.create(null);
    let cursorX = OUTER_MARGIN_X;

    ALL_BRANCH_COLUMNS.forEach((_, idx) => {
      const wingName = `col-${idx}`;
      const geom = makeWingGeom(wingName, cursorX, idx);
      columnWings.push(geom);
      wingsByName[wingName] = geom;
      cursorX = geom.right + COLUMN_GUTTER;
    });

    const lastWing = columnWings[columnWings.length - 1];
    worldWidth = lastWing.right + OUTER_MARGIN_X;
    rootX = (columnWings[0].x + lastWing.right) / 2;

    if (CONFIG.CHASSIS.basic) {
      const m = getCardMetrics(1);
      positions.basic = {
        key: 'basic',
        x: rootX,
        y: TOP_ORIGIN_Y,
        tier: 1,
        cardW: m.w,
        cardH: m.h,
        clade: 'origin',
        wing: 'center',
        primaryParent: null,
        collapsible: false,
        isCollapsed: false,
        totalDescendants: 0,
        hiddenDescendants: 0
      };
    }

    const layoutWingClades = (wingGeom, cladeOrder) => {
      let curY = WING_TOP_Y;
      cladeOrder.forEach(cladeKey => {
        const entries = cladeNodes[cladeKey] || [];
        if (entries.length === 0) return;
        const { laneObj } = layoutSingleCladeEntries(entries, cladeKey, wingGeom, curY, wingGeom.wing);
        curY = laneObj.y + laneObj.h + SWIMLANE_GAP;
      });
      wingGeom.bottomY = curY;
      return curY;
    };

    let shortestWing = columnWings[0];
    let tallestBottomY = WING_TOP_Y;

    ALL_BRANCH_COLUMNS.forEach((cladeOrder, idx) => {
      const wg = columnWings[idx];
      const botY = layoutWingClades(wg, cladeOrder);
      if (botY > tallestBottomY) tallestBottomY = botY;
      if (botY < shortestWing.bottomY) shortestWing = wg;
    });

    leftBottomY = columnWings[0]?.bottomY || tallestBottomY;
    rightBottomY = columnWings[columnWings.length - 1]?.bottomY || tallestBottomY;

    columnWings.forEach(wingGeom => {
      TIER_META.forEach(({ tier, label }) => {
        topColHeaders.push({
          x: wingGeom.colCenters[tier],
          y: WING_TOP_Y - 36,
          tier,
          label,
          isOrigin: false
        });
      });
    });

    topColHeaders.push({
      x: rootX,
      y: TOP_ORIGIN_Y - 46,
      tier: 1,
      label: 'TIER 1 · STARTER CHASSIS',
      isOrigin: true
    });

    worldHeight = tallestBottomY + 64;
    wings = {
      columns: columnWings,
      byName: wingsByName,
      colWidth: columnWings[0]?.width || 1330
    };
  }

  // Collect visible edges & maps strictly for rendered nodes
  const edges = [];
  const childrenMap = Object.create(null);
  const parentsMap = Object.create(null);

  Object.keys(positions).forEach(childKey => {
    const cfg = CONFIG.CHASSIS[childKey];
    const parents = Array.isArray(cfg.upgradesFrom) ? cfg.upgradesFrom.filter(p => Boolean(positions[p])) : [];
    parentsMap[childKey] = parents;

    const childPos = positions[childKey];
    const primaryParent = (childPos.primaryParent && parents.includes(childPos.primaryParent))
      ? childPos.primaryParent
      : (parents[0] || null);

    parents.forEach(parentKey => {
      if (!positions[parentKey]) return;
      (childrenMap[parentKey] ||= []).push(childKey);
      const isPrimary = parentKey === primaryParent;
      const cladeKey = isPrimary ? childPos.clade : (positions[parentKey]?.clade || childPos.clade);
      edges.push({
        from: parentKey,
        to: childKey,
        isPrimary,
        clade: cladeKey,
        color: CLADES[cladeKey]?.color || '#00b2e1',
        bright: CLADES[cladeKey]?.bright || '#38bdf8'
      });
    });
  });

  // Build ordered node reading lists per tier/column for keyboard navigation
  const wingRank = { center: 0, isolated: 0, 'col-0': 1, 'col-1': 2, 'col-2': 3, 'col-3': 4 };
  const orderedKeys = Object.keys(positions).sort((a, b) => {
    const pa = positions[a];
    const pb = positions[b];
    if (pa.wing !== pb.wing) {
      return (wingRank[pa.wing] ?? 9) - (wingRank[pb.wing] ?? 9);
    }
    if (pa.y !== pb.y) return pa.y - pb.y;
    return pa.x - pb.x;
  });

  return {
    positions,
    edges,
    childrenMap,
    parentsMap,
    allParentsMap,
    allChildrenMap,
    allNodeClades,
    primaryParentMap,
    cladeCounts,
    cladeSubBranches,
    collapsibleKeys,
    swimlanes,
    wings,
    rootX,
    topColHeaders,
    leftBottomY,
    rightBottomY,
    orderedKeys,
    isIsolated,
    worldWidth,
    worldHeight
  };
}

export class EvolutionTreeController {
  constructor(uiMgr) {
    this.ui = uiMgr;
    this.modal = document.getElementById('evolution-tree-modal');
    this.body = document.getElementById('evo-body');
    this.headerHint = document.getElementById('evo-header-hint');
    this.headerLeft = this.modal?.querySelector('.falo-shop-header-left') || null;
    this.headerRight = this.modal?.querySelector('.falo-shop-header-right') || null;
    this.workspaceBar = document.getElementById('evo-workspace-bar');
    this.sidebar = document.getElementById('evo-sidebar');
    this.sidebarToggleBtn = document.getElementById('evo-sidebar-toggle-btn');
    this.backHubBtn = document.getElementById('evo-back-hub-btn');
    this.modeExplorerBtn = document.getElementById('evo-mode-explorer-btn');
    this.modeMapBtn = document.getElementById('evo-mode-map-btn');
    this.explorerView = document.getElementById('evo-explorer-view');
    this.zoomControls = document.getElementById('evo-zoom-controls');
    this.jumpHomeBtn = document.getElementById('evo-jump-home-btn');
    this.collapseAllBtn = document.getElementById('evo-collapse-all-btn');
    this.breadcrumbEl = document.getElementById('evo-breadcrumb');
    this.minimapWrap = document.getElementById('evo-minimap-wrap');
    this.minimapCanvas = document.getElementById('evo-minimap-canvas');
    this.minimapCtx = this.minimapCanvas ? this.minimapCanvas.getContext('2d') : null;
    this.minimapToggleBtn = document.getElementById('evo-minimap-toggle-btn');
    this.viewport = document.getElementById('evo-tree-viewport');
    this.treeCanvas = document.getElementById('evo-tree-canvas');
    this.treeCtx = this.treeCanvas ? this.treeCanvas.getContext('2d') : null;
    this.stage = document.getElementById('evo-tree-stage');
    this.nodesLayer = document.getElementById('evo-tree-nodes');
    this.zoomLabel = document.getElementById('evo-zoom-label');
    this.cladeBar = document.getElementById('evo-clade-bar');
    this.tierBar = document.getElementById('evo-tier-bar');
    this.searchInput = document.getElementById('evo-search-input');
    this.searchResults = document.getElementById('evo-search-results');
    this.hybridToggleBtn = document.getElementById('evo-hybrid-toggle-btn');

    // Preview window elements
    this.previewPane = document.getElementById('evo-preview-pane');
    this.previewBackdrop = document.getElementById('evo-preview-backdrop');
    this.previewCloseBtn = document.getElementById('evo-preview-close-btn');
    this.previewStage = document.getElementById('evo-preview-stage');
    this.previewCanvas = document.getElementById('evo-preview-canvas');
    this.previewInfo = document.getElementById('evo-preview-info');
    this.previewScroll = document.getElementById('evo-preview-scroll');
    this.previewName = document.getElementById('evo-preview-name');
    this.previewMeta = document.getElementById('evo-preview-meta');
    this.previewTier = document.getElementById('evo-preview-tier');
    this.previewLevel = document.getElementById('evo-preview-level');
    this.previewFrom = document.getElementById('evo-preview-from');
    this.previewInto = document.getElementById('evo-preview-into');
    this.previewDesc = document.getElementById('evo-preview-desc');
    this.ctx = this.previewCanvas ? this.previewCanvas.getContext('2d') : null;

    this.zoom = 1;
    this.minZoom = 0.14;
    this.maxZoom = 2.4;
    this.panX = 0;
    this.panY = 0;
    this.selectedKey = null;
    this.hoveredKey = null;
    this.hoverEnterTimer = null;
    this.hoverLeaveTimer = null;
    this.viewMode = 'explorer';
    this.activeClade = 'all';
    this.activeTier = 'all';
    this.showAllHybrids = false;
    this.collapsedNodes = new Set();
    this.minimapHidden = false;
    this.minimapDragging = false;
    this.minimapTransform = null;
    this.currentTankKey = null;
    this.showcasePreviewCache = new Map();
    this._panelTransitionTimer = null;
    this._panelTransitionToken = 0;
    this._explorerScrollRafId = null;
    this._animatedShowcaseCanvases = [];
    this._animatedShowcaseGrid = null;

    this.positions = Object.create(null);
    this.edges = [];
    this.childrenMap = Object.create(null);
    this.parentsMap = Object.create(null);
    this.allParentsMap = Object.create(null);
    this.allChildrenMap = Object.create(null);
    this.allNodeClades = Object.create(null);
    this.primaryParentMap = Object.create(null);
    this.cladeCounts = Object.create(null);
    this.cladeSubBranches = Object.create(null);
    this.collapsibleKeys = [];
    this.swimlanes = [];
    this.wings = null;
    this.rootX = 0;
    this.isIsolated = false;
    this.orderedKeys = [];

    this.worldWidth = 3000;
    this.worldHeight = 3600;

    this.activePointers = new Map();
    this.isDragging = false;
    this.dragMovedDist = 0;
    this.downNodeKey = null;
    this.lastPanPointer = null;
    this.lastPinchDist = null;
    this.lastPinchMid = null;
    this.nodeElements = new Map();
    this.mountedNodeKeys = new Set();
    this.edgeElements = [];
    this.spotlightActive = false;
    this.spotlightState = {
      active: false,
      focusKey: null,
      selectedKey: null,
      activeTierNum: null,
      ancestors: null,
      descendants: null,
      activeNodes: null
    };
    this.treeCssWidth = 0;
    this.treeCssHeight = 0;
    this.treeDpr = 1;
    this.cladeFilterButtons = new Map();
    this.tierFilterButtons = new Map();
    this.tierHeaderElements = [];
    this.tierHeaderMeta = [];
    this.swimlaneHeaderMeta = [];
    this.activeFillColor = '#00b2e1';
    this.activeStrokeColor = '#0083a8';
    this.renderedTreeSignature = null;
    this.viewportRect = null;
    this.transformRafId = null;
    this.cameraAnim = null;
    this.lastZoomText = '';
    this.lastZoomBand = '';

    // Preview live animation & parallax state
    this.modalOpen = false;
    this.rafId = null;
    this.lastTime = performance.now();
    this.swayTime = 0;
    this.targetNx = 0;
    this.targetNy = 0;
    this.curNx = 0;
    this.curNy = 0;
    this.hasPointer = false;
    this.mouseX = window.innerWidth * 0.35;
    this.mouseY = window.innerHeight * 0.5;
    this.tankAngle = 2.35;
    this.spinAngle = 0;
    this.cssWidth = 360;
    this.cssHeight = 260;
    this.dpr = 1;
    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;

    this.bindControls();
  }

  bindControls() {
    document.getElementById('main-menu-evolution-btn')?.addEventListener('click', () => {
      this.open();
    });

    document.getElementById('close-evolution-tree-btn')?.addEventListener('click', () => {
      this.close();
    });

    document.getElementById('evo-zoom-in-btn')?.addEventListener('click', () => {
      this.cameraAnim = null;
      this.zoomAtViewportCenter(1.22);
    });

    document.getElementById('evo-zoom-out-btn')?.addEventListener('click', () => {
      this.cameraAnim = null;
      this.zoomAtViewportCenter(1 / 1.22);
    });

    document.getElementById('evo-readable-view-btn')?.addEventListener('click', () => {
      this.cameraAnim = null;
      if (this.selectedKey && this.positions[this.selectedKey]) {
        this.centerOnNode(this.selectedKey, true);
      } else {
        this.fitReadableView(true);
      }
    });

    document.getElementById('evo-reset-view-btn')?.addEventListener('click', () => {
      this.cameraAnim = null;
      this.selectTank(null);
      if (this.activeTier !== 'all') {
        this.fitToTier(this.activeTier, true);
      } else {
        this.fitToViewport(true);
      }
    });

    this.backHubBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.openBaseEvolutionsHub();
    });

    this.modeExplorerBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.setViewMode('explorer');
    });

    this.modeMapBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.setViewMode('map');
    });

    this.collapseAllBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.toggleCollapseAll();
    });

    this.breadcrumbEl?.addEventListener('click', (e) => {
      const btn = e.target.closest?.('.evo-crumb-btn');
      const key = btn?.dataset?.chassis;
      if (key && CONFIG.CHASSIS[key]) {
        this.jumpToChassisKeepingContext(key);
      }
    });

    this.hybridToggleBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.showAllHybrids = !this.showAllHybrids;
      this.syncHybridToggleButton();
      this.drawTreeCanvas();
    });

    this.previewCloseBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.selectTank(null);
    });

    if (this.previewPane) {
      this.previewPane.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
      });
      this.previewPane.addEventListener('wheel', (e) => {
        e.stopPropagation();
      }, { passive: true });
    }

    const bindSpecJump = (containerEl) => {
      if (!containerEl) return;
      containerEl.addEventListener('click', (e) => {
        const btn = e.target.closest?.('.evo-from-link-btn');
        const targetKey = btn?.dataset?.chassis;
        if (targetKey && CONFIG.CHASSIS[targetKey]) {
          this.jumpToChassisKeepingContext(targetKey);
        }
      });
    };
    bindSpecJump(this.previewFrom);
    bindSpecJump(this.previewInto);

    this.bindSearchControls();
    this.bindKeyboardNavigation();
    this.bindMinimapControls();

    if (this.modal) {
      this.modal.addEventListener('pointermove', (e) => {
        if (!this.modalOpen) return;
        this.hasPointer = true;
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
        const rect = this.modal.getBoundingClientRect();
        const w = rect.width || window.innerWidth || 1;
        const h = rect.height || window.innerHeight || 1;
        this.targetNx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / w - 0.5) * 2));
        this.targetNy = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / h - 0.5) * 2));
      }, { passive: true });

      this.modal.addEventListener('mouseleave', () => {
        this.targetNx = 0;
        this.targetNy = 0;
      });
    }

    window.addEventListener('resize', () => {
      if (this.modalOpen) {
        this.syncSlantGeometry();
        this.clampCamera();
        this.updateVisibleDom();
        this.drawTreeCanvas();
        this.drawMinimap();
        if (this.selectedKey) {
          this.resizeCanvas();
          this.drawPreviewTank();
        }
      }
    });

    if (!this.viewport) return;

    this.viewport.addEventListener('wheel', (e) => {
      if (e.target.closest?.('.evo-bottom-dock, .evo-minimap-wrap')) return;
      e.preventDefault();
      this.cameraAnim = null;

      const rect = this.viewport.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.14 : 1 / 1.14;
      this.zoomAtPoint(factor, cx, cy);
    }, { passive: false });

    this.viewport.addEventListener('dblclick', (e) => {
      if (e.target.closest?.('.evo-bottom-dock, .evo-minimap-wrap, .evo-node-collapse-btn, .evo-swimlane-header, .evo-tier-col-header, .evo-origin-header')) return;
      const nodeEl = e.target.closest?.('.evo-tree-node');
      if (nodeEl?.dataset?.chassis) {
        this.selectTank(nodeEl.dataset.chassis, { forceSelect: true, centerNode: true, zoomToReadable: true });
        return;
      }
      const rect = this.viewport.getBoundingClientRect();
      const targetFactor = this.zoom < 0.72 ? (0.9 / Math.max(0.14, this.zoom)) : 1.28;
      this.zoomAtPoint(targetFactor, e.clientX - rect.left, e.clientY - rect.top);
    });

    this.viewport.addEventListener('pointerdown', (e) => {
      if (e.target.closest?.('.evo-bottom-dock, .evo-minimap-wrap, .evo-node-collapse-btn')) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      this.cameraAnim = null;
      this.closeSearchResults();
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.activePointers.size === 1) {
        this.isDragging = true;
        this.dragMovedDist = 0;
        const clickedNode = e.target.closest?.('.evo-tree-node');
        this.downNodeKey = clickedNode?.dataset?.chassis || null;
        this.lastPanPointer = { x: e.clientX, y: e.clientY };
        this.viewportRect = this.viewport.getBoundingClientRect();
        this.viewport.classList.add('is-dragging');
      } else if (this.activePointers.size === 2) {
        this.isDragging = false;
        this.downNodeKey = null;
        this.viewportRect = this.viewport.getBoundingClientRect();
        const pts = Array.from(this.activePointers.values());
        this.lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        this.lastPinchMid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      }

      if (this.viewport.setPointerCapture) {
        try {
          this.viewport.setPointerCapture(e.pointerId);
        } catch {
          // Ignore synthetic pointer capture failures
        }
      }
    });

    this.viewport.addEventListener('pointermove', (e) => {
      if (!this.activePointers.has(e.pointerId)) return;
      this.activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (this.activePointers.size === 1 && this.isDragging && this.lastPanPointer) {
        const dx = e.clientX - this.lastPanPointer.x;
        const dy = e.clientY - this.lastPanPointer.y;
        this.dragMovedDist += Math.hypot(dx, dy);
        this.panX += dx;
        this.panY += dy;
        this.clampCamera();
        this.lastPanPointer = { x: e.clientX, y: e.clientY };
        if (this.dragMovedDist > 6) {
          this.cancelHoverTimers();
          if (this.hoveredKey) {
            this.setHoveredNode(null);
          }
        }
        this.scheduleTransform();
      } else if (this.activePointers.size === 2) {
        const pts = Array.from(this.activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const mid = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };

        if (this.lastPinchMid) {
          this.panX += mid.x - this.lastPinchMid.x;
          this.panY += mid.y - this.lastPinchMid.y;
        }
        if (this.lastPinchDist && this.lastPinchDist > 0) {
          const rect = this.viewportRect || this.viewport.getBoundingClientRect();
          const factor = dist / this.lastPinchDist;
          this.zoomAtPoint(factor, mid.x - rect.left, mid.y - rect.top, true);
        }
        this.clampCamera();
        this.dragMovedDist = 999;
        this.lastPinchDist = dist;
        this.lastPinchMid = mid;
        this.scheduleTransform();
      }
    });

    const handlePointerEnd = (e) => {
      if (!this.activePointers.has(e.pointerId)) return;
      const wasTap = e.type === 'pointerup' && this.activePointers.size === 1 && this.dragMovedDist <= 6;
      const tapNodeKey = this.downNodeKey;
      this.activePointers.delete(e.pointerId);

      if (this.activePointers.size < 2) {
        this.lastPinchDist = null;
        this.lastPinchMid = null;
      }

      if (this.activePointers.size === 1) {
        const remaining = Array.from(this.activePointers.values())[0];
        this.isDragging = true;
        this.lastPanPointer = { x: remaining.x, y: remaining.y };
      } else if (this.activePointers.size === 0) {
        this.isDragging = false;
        this.lastPanPointer = null;
        this.downNodeKey = null;
        this.viewport.classList.remove('is-dragging');
      }

      if (wasTap) {
        this.selectTank(tapNodeKey);
      }
    };

    this.viewport.addEventListener('pointerup', handlePointerEnd);
    this.viewport.addEventListener('pointercancel', handlePointerEnd);
  }

  bindKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      if (!this.isOpen()) return;
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') return;

      if (e.key === 'Home') {
        e.preventDefault();
        this.jumpToTank('basic');
        return;
      }

      if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
      if (this.orderedKeys.length === 0) return;

      e.preventDefault();
      const focusedChassis = document.activeElement?.closest?.('.evo-tree-node')?.dataset?.chassis || null;
      const curKey = this.selectedKey || focusedChassis || 'basic';
      const curPos = this.positions[curKey] || this.positions.basic;
      if (!curPos) return;

      let nextKey = null;

      if (e.key === 'ArrowLeft') {
        const primary = curPos.primaryParent;
        const parents = this.parentsMap[curKey] || [];
        nextKey = (primary && this.positions[primary]) ? primary : (parents[0] || null);
      } else if (e.key === 'ArrowRight') {
        const kids = (this.childrenMap[curKey] || []).slice().sort((a, b) => {
          const aPri = this.positions[a]?.primaryParent === curKey ? 0 : 1;
          const bPri = this.positions[b]?.primaryParent === curKey ? 0 : 1;
          if (aPri !== bPri) return aPri - bPri;
          return (this.positions[a]?.y ?? 0) - (this.positions[b]?.y ?? 0);
        });
        nextKey = kids[0] || null;
      } else {
        const dir = e.key === 'ArrowDown' ? 1 : -1;
        // Prefer stepping vertically in the same wing & tier, falling back across the full ordered list
        const sameColumn = this.orderedKeys.filter(k => {
          const p = this.positions[k];
          return p && p.wing === curPos.wing && p.tier === curPos.tier;
        });
        const idxInCol = sameColumn.indexOf(curKey);
        if (idxInCol !== -1 && idxInCol + dir >= 0 && idxInCol + dir < sameColumn.length) {
          nextKey = sameColumn[idxInCol + dir];
        } else {
          const idxGlobal = this.orderedKeys.indexOf(curKey);
          const wrapped = (idxGlobal + dir + this.orderedKeys.length) % this.orderedKeys.length;
          nextKey = this.orderedKeys[wrapped];
        }
      }

      if (nextKey && this.positions[nextKey]) {
        this.selectTank(nextKey, { forceSelect: true, centerNode: this.zoom < 0.55, zoomToReadable: this.zoom < 0.55 });
        this.ensureNodeMounted(nextKey)?.focus({ preventScroll: true });
      }
    });
  }

  bindSearchControls() {
    if (!this.searchInput || !this.searchResults) return;

    this.searchInput.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.searchResults.addEventListener('pointerdown', (e) => e.stopPropagation());

    const renderMatches = (query) => {
      const q = query.trim().toLowerCase();
      if (!q) {
        this.searchResults.innerHTML = '';
        this.searchResults.classList.add('hidden');
        return;
      }

      const matches = Object.entries(CONFIG.CHASSIS)
        .filter(([key, cfg]) => {
          const name = (cfg.name || key).toLowerCase();
          if (name.includes(q) || key.toLowerCase().includes(q)) return true;
          return Array.isArray(cfg.searchAliases) && cfg.searchAliases.some(alias => String(alias).toLowerCase().includes(q));
        })
        .sort((a, b) => {
          const aStarts = (a[1].name || a[0]).toLowerCase().startsWith(q) ? 0 : 1;
          const bStarts = (b[1].name || b[0]).toLowerCase().startsWith(q) ? 0 : 1;
          if (aStarts !== bStarts) return aStarts - bStarts;
          if (this.activeTier !== 'all') {
            const aTierMatch = getDisplayTier(a[1]) === this.activeTier ? 0 : 1;
            const bTierMatch = getDisplayTier(b[1]) === this.activeTier ? 0 : 1;
            if (aTierMatch !== bTierMatch) return aTierMatch - bTierMatch;
          }
          return (a[1].reqLevel || 1) - (b[1].reqLevel || 1);
        })
        .slice(0, 8);

      if (matches.length === 0) {
        this.searchResults.innerHTML = '<div class="evo-search-empty">No matching tank</div>';
        this.searchResults.classList.remove('hidden');
        return;
      }

      this.searchResults.innerHTML = matches.map(([key, cfg]) => {
        const cladeKey = this.allNodeClades[key] || this.positions[key]?.clade || 'origin';
        const cladeColor = CLADES[cladeKey]?.color || '#00b2e1';
        const tierNum = getDisplayTier(cfg);
        return `
          <button type="button" class="evo-search-item" data-chassis="${key}" role="option">
            <span class="evo-search-swatch" style="background:${cladeColor}"></span>
            <span class="evo-search-item-name">${cfg.name || key}</span>
            <span class="evo-search-item-meta">T${tierNum} · Lvl ${cfg.reqLevel || 1}</span>
          </button>
        `;
      }).join('');
      this.searchResults.classList.remove('hidden');
    };

    this.searchInput.addEventListener('input', () => {
      renderMatches(this.searchInput.value);
    });

    this.searchInput.addEventListener('focus', () => {
      if (this.searchInput.value.trim()) {
        renderMatches(this.searchInput.value);
      }
    });

    this.searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const first = this.searchResults.querySelector('.evo-search-item');
        const key = first?.dataset?.chassis;
        if (key) {
          e.preventDefault();
          this.jumpToTank(key);
        }
      } else if (e.key === 'Escape') {
        this.searchInput.value = '';
        this.closeSearchResults();
        this.searchInput.blur();
      }
    });

    this.searchResults.addEventListener('click', (e) => {
      const btn = e.target.closest?.('.evo-search-item');
      const key = btn?.dataset?.chassis;
      if (key) {
        this.jumpToTank(key);
      }
    });

    document.addEventListener('pointerdown', (e) => {
      if (!this.modalOpen) return;
      if (!e.target.closest?.('.evo-search-wrap')) {
        this.closeSearchResults();
      }
    });
  }

  closeSearchResults() {
    if (this.searchResults) {
      this.searchResults.classList.add('hidden');
    }
  }

  expandAncestorsFor(key) {
    let changed = false;
    let cur = key;
    const seen = new Set();
    while (cur && !seen.has(cur)) {
      seen.add(cur);
      const p = this.primaryParentMap?.[cur] || this.allParentsMap?.[cur]?.[0] || null;
      if (p && this.collapsedNodes.has(p)) {
        this.collapsedNodes.delete(p);
        changed = true;
      }
      cur = p;
    }
    return changed;
  }

  isShowingExplorerOverlay() {
    return this.viewMode === 'explorer' && this.activeClade === 'all';
  }

  revealBranchTreeCanvas({ focusKey = null, animate = false, selectFocus = false } = {}) {
    const applyCamera = () => {
      if (this.viewport) {
        this.viewportRect = this.viewport.getBoundingClientRect();
      }
      this.syncSlantGeometry();
      if (selectFocus && focusKey && CONFIG.CHASSIS[focusKey]) {
        this.selectTank(focusKey, { forceSelect: true, centerNode: true, zoomToReadable: true });
        this.ensureNodeMounted(focusKey)?.focus({ preventScroll: true });
        return;
      }
      if (focusKey && this.positions[focusKey]) {
        this.centerOnNode(focusKey, true);
      } else if (this.activeTier !== 'all') {
        this.fitToTier(this.activeTier, animate);
      } else {
        this.fitReadableView(animate);
      }
      this.updateVisibleDom();
      this.drawTreeCanvas();
      this.drawMinimap();
    };
    requestAnimationFrame(applyCamera);
  }

  clearPanelTransitionClasses() {
    [this.explorerView, this.viewport].forEach(el => {
      el?.classList.remove('is-panel-leaving', 'is-panel-entering');
    });
  }

  transitionPanel(outEl, applySwitch, getInEl) {
    const token = ++this._panelTransitionToken;
    clearTimeout(this._panelTransitionTimer);
    this._panelTransitionTimer = null;

    const prefersReduced = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !outEl) {
      this.clearPanelTransitionClasses();
      applySwitch();
      return;
    }

    this.clearPanelTransitionClasses();
    outEl.classList.add('is-panel-leaving');

    this._panelTransitionTimer = setTimeout(() => {
      if (token !== this._panelTransitionToken) return;
      this._panelTransitionTimer = null;
      outEl.classList.remove('is-panel-leaving');

      applySwitch();

      const inEl = typeof getInEl === 'function' ? getInEl() : getInEl;
      if (!inEl) return;

      inEl.classList.add('is-panel-entering');
      void inEl.offsetWidth;
      requestAnimationFrame(() => {
        if (token !== this._panelTransitionToken) return;
        inEl.classList.remove('is-panel-entering');
      });
    }, 170);
  }

  openBaseEvolutionsHub() {
    const wasOverlay = this.isShowingExplorerOverlay();
    const outEl = wasOverlay ? this.explorerView : this.viewport;
    if (wasOverlay && this.activeTier === 'all' && this.activeClade === 'all') {
      this.selectedKey = null;
      this.hoveredKey = null;
      this.updatePreviewWindow(false);
      this.syncExplorerSelection();
      return;
    }

    this.transitionPanel(outEl, () => {
      this.viewMode = 'explorer';
      this.activeClade = 'all';
      this.activeTier = 'all';
      this.selectedKey = null;
      this.hoveredKey = null;
      this.syncCladeButtons();
      this.syncTierButtons();
      this.syncViewModeUI();
      this.renderTree({ deferVisibleUpdate: true });
      this.updatePreviewWindow(false);
      this.renderExplorer();
    }, () => this.explorerView);
  }

  jumpToChassisKeepingContext(key) {
    if (!CONFIG.CHASSIS[key]) return;
    const targetTier = getDisplayTier(CONFIG.CHASSIS[key]);
    if (this.activeTier !== 'all' && targetTier !== this.activeTier) {
      this.activeTier = 'all';
      this.syncTierButtons();
    }

    if (key === 'basic' && this.isShowingExplorerOverlay()) {
      this.selectTank('basic', { forceSelect: true, fromExplorer: true });
      this.syncExplorerSelection();
      return;
    }

    const wasOverlay = this.isShowingExplorerOverlay();
    const targetClade = key === 'basic'
      ? (this.activeClade !== 'all' ? this.activeClade : 'all')
      : (this.allNodeClades[key] || 'origin');

    if (wasOverlay && key !== 'basic') {
      this.transitionPanel(this.explorerView, () => {
        this.activeClade = targetClade;
        this.syncCladeButtons();
        this.expandAncestorsFor(key);
        this.syncViewModeUI();
        this.renderTree({ deferVisibleUpdate: true });
        this.revealBranchTreeCanvas({ focusKey: key, animate: false, selectFocus: true });
      }, () => this.viewport);
      return;
    }

    const expanded = this.expandAncestorsFor(key);
    if (this.activeClade !== 'all' && !this.positions[key] && this.allNodeClades[key] !== this.activeClade) {
      this.transitionPanel(this.viewport, () => {
        this.activeClade = targetClade;
        this.syncCladeButtons();
        this.syncViewModeUI();
        this.renderTree({ deferVisibleUpdate: true });
        this.revealBranchTreeCanvas({ focusKey: key, animate: false, selectFocus: true });
      }, () => this.viewport);
      return;
    }

    if (expanded || !this.positions[key]) {
      this.renderTree();
    }
    this.selectTank(key, { forceSelect: true, centerNode: true, zoomToReadable: true });
    this.ensureNodeMounted(key)?.focus({ preventScroll: true });
  }

  jumpToTank(key) {
    if (!CONFIG.CHASSIS[key]) return;
    this.closeSearchResults();
    if (this.searchInput) {
      this.searchInput.value = key === 'basic' ? '' : (CONFIG.CHASSIS[key].name || key);
    }
    this.jumpToChassisKeepingContext(key);
  }

  setViewMode(mode) {
    const nextMode = mode === 'map' ? 'map' : 'explorer';
    if (nextMode === 'explorer') {
      this.openBaseEvolutionsHub();
      return;
    }

    if (this.viewMode === 'map' && this.activeClade === 'all') return;
    const outEl = this.isShowingExplorerOverlay() ? this.explorerView : this.viewport;

    this.transitionPanel(outEl, () => {
      this.viewMode = 'map';
      if (this.activeClade !== 'all') {
        this.activeClade = 'all';
        this.syncCladeButtons();
      }
      this.syncViewModeUI();
      this.renderTree({ deferVisibleUpdate: true });
      this.revealBranchTreeCanvas({ focusKey: this.selectedKey, animate: false });
    }, () => this.viewport);
  }

  syncViewModeUI() {
    const showingOverlay = this.isShowingExplorerOverlay();
    const isExplorerMode = this.viewMode === 'explorer';
    this.body?.classList.toggle('is-explorer-overlay', showingOverlay);
    this.body?.classList.toggle('is-tree-canvas', !showingOverlay);
    this.modal?.classList.toggle('is-explorer-overlay', showingOverlay);

    if (this.backHubBtn) {
      this.backHubBtn.classList.toggle('hidden', this.activeClade === 'all');
    }
    if (this.modeExplorerBtn) {
      this.modeExplorerBtn.classList.toggle('is-active', isExplorerMode);
      this.modeExplorerBtn.setAttribute('aria-selected', isExplorerMode ? 'true' : 'false');
    }
    if (this.modeMapBtn) {
      this.modeMapBtn.classList.toggle('is-active', !isExplorerMode);
      this.modeMapBtn.setAttribute('aria-selected', !isExplorerMode ? 'true' : 'false');
    }
    if (this.headerHint) {
      if (showingOverlay) {
        this.headerHint.textContent = 'Choose one of the 14 evolutions to view its connected tech tree · Or switch to Full Map';
      } else if (this.activeClade !== 'all') {
        const cladeLabel = CLADES[this.activeClade]?.label || this.activeClade;
        this.headerHint.textContent = `${cladeLabel} tech tree · Click any tank to highlight its lineage · Click All Evolutions to switch branch`;
      } else {
        this.headerHint.textContent = 'Drag to pan · Scroll to zoom · Click −/+ on hubs to collapse sub-branches';
      }
    }
  }

  getCladeRootKeys(cladeKey) {
    const roots = [];
    TREE_ASSIGNMENTS.forEach(([key, cl, primaryParent]) => {
      if (cl !== cladeKey || key === 'basic' || !CONFIG.CHASSIS[key]) return;
      if (!primaryParent || primaryParent === 'basic' || this.allNodeClades[primaryParent] !== cladeKey) {
        roots.push(key);
      }
    });
    return roots;
  }

  createExplorerTankCard(key, {
    isSelected = false,
    showParentTag = false,
    showTraceBtn = false,
    onClick = null,
    onTrace = null
  } = {}) {
    const cfg = CONFIG.CHASSIS[key];
    if (!cfg) return null;
    const tier = getDisplayTier(cfg);
    const cladeKey = this.allNodeClades[key] || 'origin';
    const cladeInfo = CLADES[cladeKey] || CLADES.origin;
    const allParents = this.allParentsMap?.[key] || [];
    const isHybrid = allParents.length > 1;
    const isCurrent = Boolean(this.currentTankKey && key === this.currentTankKey);

    const card = document.createElement('button');
    card.type = 'button';
    card.className = `evo-exp-card tier-${tier}${isSelected ? ' is-selected' : ''}${isCurrent ? ' is-current-tank' : ''}`;
    card.dataset.chassis = key;
    card.style.setProperty('--evo-clade-color', cladeInfo.color);
    card.style.setProperty('--evo-clade-bright', cladeInfo.bright);

    const iconSrc = generateTankPreviewDataUrl(key, this.activeFillColor, this.activeStrokeColor, 64);
    const metaParts = [`Lvl ${cfg.reqLevel || 1}`];
    if (showParentTag && allParents.length > 0) {
      const pName = CONFIG.CHASSIS[allParents[0]]?.name || allParents[0];
      metaParts.push(`From ${pName}`);
    }
    if (isCurrent) metaParts.push('Active');
    else if (isHybrid) metaParts.push('Hybrid');

    const rightHtml = showTraceBtn
      ? `<span class="evo-exp-trace-tag" data-trace-key="${key}" title="Open this tank in its branch tech tree">In Tree ›</span>`
      : '';

    card.innerHTML = `
      <span class="evo-exp-medallion">
        <img class="evo-exp-tank-img" src="${iconSrc}" alt="" width="54" height="54" decoding="async" draggable="false" />
      </span>
      <span class="evo-exp-info">
        <span class="evo-exp-name">${cfg.name || key}</span>
        <span class="evo-exp-meta">${metaParts.join(' · ')}</span>
      </span>
      ${rightHtml}
    `;

    card.addEventListener('click', (e) => {
      const traceHit = e.target.closest?.('.evo-exp-trace-tag');
      if (traceHit && onTrace) {
        e.stopPropagation();
        onTrace(key);
        return;
      }
      if (onClick) onClick(key);
    });

    return card;
  }

  syncExplorerSelection() {
    if (!this.explorerView) return;
    this.explorerView.querySelectorAll('.evo-exp-card').forEach(card => {
      const key = card.dataset.chassis;
      card.classList.toggle('is-selected', Boolean(this.selectedKey && key === this.selectedKey));
    });
  }

  stopExplorerScrollAnim() {
    if (this._explorerScrollRafId) {
      cancelAnimationFrame(this._explorerScrollRafId);
      this._explorerScrollRafId = null;
    }
  }

  bindSmoothWheelScroll(eventTarget, scrollEl, axis = 'x') {
    const isX = axis === 'x';
    const prop = isX ? 'scrollLeft' : 'scrollTop';
    const getMax = () => isX
      ? Math.max(0, scrollEl.scrollWidth - scrollEl.clientWidth)
      : Math.max(0, scrollEl.scrollHeight - scrollEl.clientHeight);
    const reduced = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let current = scrollEl[prop];
    let target = current;
    let lastApplied = current;
    let lastTime = 0;
    let selfRaf = null;

    const stop = () => {
      if (selfRaf) {
        cancelAnimationFrame(selfRaf);
        if (this._explorerScrollRafId === selfRaf) this._explorerScrollRafId = null;
        selfRaf = null;
      }
    };

    const tick = (now) => {
      if (!scrollEl.isConnected) {
        stop();
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const maxScroll = getMax();
      if (target > maxScroll) target = maxScroll;
      if (target < 0) target = 0;

      // Exponential damping curve matching Armory smooth interpolation
      const lerp = 1 - Math.exp(-11 * dt);
      current += (target - current) * lerp;

      if (Math.abs(target - current) <= 0.4) {
        current = target;
        lastApplied = current;
        scrollEl[prop] = current;
        stop();
        return;
      }

      lastApplied = current;
      scrollEl[prop] = current;
      selfRaf = requestAnimationFrame(tick);
      this._explorerScrollRafId = selfRaf;
    };

    const start = () => {
      if (selfRaf) return;
      lastTime = performance.now();
      selfRaf = requestAnimationFrame(tick);
      this._explorerScrollRafId = selfRaf;
    };

    scrollEl.addEventListener('scroll', () => {
      if (Math.abs(scrollEl[prop] - lastApplied) > 2) {
        stop();
        current = scrollEl[prop];
        target = current;
        lastApplied = current;
      }
    }, { passive: true });

    eventTarget.addEventListener('wheel', (e) => {
      const maxScroll = getMax();
      if (maxScroll <= 0) return;

      const absY = Math.abs(e.deltaY);
      const absX = Math.abs(e.deltaX);
      if (absY === 0 && absX === 0) return;

      let rawDelta = 0;
      if (isX) {
        if (absY >= absX) {
          rawDelta = e.deltaY;
        } else {
          rawDelta = e.deltaX;
        }
      } else {
        if (absY < absX) return;
        rawDelta = e.deltaY;
      }

      if (rawDelta === 0) return;
      e.preventDefault();

      const unitScale = e.deltaMode === 1
        ? 40
        : (e.deltaMode === 2 ? Math.max(320, (isX ? scrollEl.clientWidth : scrollEl.clientHeight) * 0.72) : 1.15);
      const delta = rawDelta * unitScale;

      if (reduced) {
        stop();
        const next = Math.max(0, Math.min(maxScroll, scrollEl[prop] + delta));
        current = target = lastApplied = next;
        scrollEl[prop] = next;
        return;
      }

      if (!selfRaf) {
        current = scrollEl[prop];
        target = current;
        lastApplied = current;
      }
      target = Math.max(0, Math.min(maxScroll, target + delta));
      start();
    }, { passive: false });
  }

  renderExplorer() {
    if (!this.explorerView || !this.isShowingExplorerOverlay()) return;

    this.stopExplorerScrollAnim();
    this._animatedShowcaseCanvases = [];
    this._animatedShowcaseGrid = null;
    this.explorerView.innerHTML = '';

    // Case 1: Active Tier Filter while on Explorer hub -> Clean Tier Gallery with direct jump to each branch's tech tree
    if (this.activeTier !== 'all') {
      const tierNum = Number(this.activeTier);
      const tierMeta = TIER_FILTER_META.find(t => t.tier === tierNum);
      const cladeOrder = ['origin', ...BASE_EVOLUTION_ORDER.filter(k => k !== 'origin')];

      const groups = [];
      let totalMatches = 0;
      cladeOrder.forEach(cladeKey => {
        const keys = [];
        TREE_ASSIGNMENTS.forEach(([k, cl]) => {
          if (cl !== cladeKey || !CONFIG.CHASSIS[k]) return;
          if (getDisplayTier(CONFIG.CHASSIS[k]) === tierNum) {
            keys.push(k);
          }
        });
        if (keys.length > 0) {
          groups.push({ cladeKey, keys });
          totalMatches += keys.length;
        }
      });

      const wrap = document.createElement('div');
      wrap.className = 'evo-exp-scroll';

      const header = document.createElement('div');
      header.className = 'evo-exp-section-bar';
      header.innerHTML = `
        <div class="evo-exp-section-title-group">
          <span class="evo-exp-dot" style="background:${tierMeta?.accent || '#00b2e1'}"></span>
          <span class="evo-exp-section-title">Tier ${tierNum} Tanks</span>
          <span class="evo-exp-section-sub">${totalMatches} tanks · Click In Tree to inspect full lineage</span>
        </div>
        <button type="button" class="evo-exp-chip-btn" data-action="clear-tier">← All 14 Evolutions</button>
      `;
      header.querySelector('[data-action="clear-tier"]')?.addEventListener('click', () => {
        this.setTierFilter('all', false);
      });
      wrap.appendChild(header);

      groups.forEach(({ cladeKey, keys }) => {
        const info = CLADES[cladeKey] || CLADES.origin;
        const sec = document.createElement('section');
        sec.className = 'evo-exp-group';
        sec.style.setProperty('--evo-clade-color', info.color);

        const secHead = document.createElement('div');
        secHead.className = 'evo-exp-group-head';
        secHead.innerHTML = `
          <span class="evo-exp-dot" style="background:${info.color}"></span>
          <span class="evo-exp-group-title">${info.label}</span>
          <span class="evo-exp-group-count">${keys.length}</span>
          <button type="button" class="evo-exp-group-link" data-open-branch="${cladeKey}">Open ${info.short} Tree ›</button>
        `;
        secHead.querySelector('[data-open-branch]')?.addEventListener('click', () => {
          this.activeTier = 'all';
          this.syncTierButtons();
          this.setCladeFilter(cladeKey, false);
        });
        sec.appendChild(secHead);

        const grid = document.createElement('div');
        grid.className = 'evo-exp-grid';
        keys.forEach(k => {
          const card = this.createExplorerTankCard(k, {
            isSelected: k === this.selectedKey,
            showParentTag: true,
            showTraceBtn: true,
            onClick: (clickedKey) => {
              this.selectTank(clickedKey, { forceSelect: true, fromExplorer: true });
              this.syncExplorerSelection();
            },
            onTrace: (traceKey) => {
              this.activeTier = 'all';
              this.syncTierButtons();
              this.jumpToChassisKeepingContext(traceKey);
            }
          });
          if (card) grid.appendChild(card);
        });
        sec.appendChild(grid);
        wrap.appendChild(sec);
      });

      this.explorerView.appendChild(wrap);
      this.bindSmoothWheelScroll(wrap, wrap, 'y');
      return;
    }

    // Case 2: Base Evolutions Showcase -> 14 Main-Menu-Styled Slanted Cards (Basic Tank + 13 Branches)
    const wrap = document.createElement('div');
    wrap.className = 'evo-exp-scroll evo-base-scroll';

    const baseGrid = document.createElement('div');
    baseGrid.className = 'evo-base-grid';
    baseGrid.setAttribute('aria-label', '14 evolutions carousel');

    const baseTrack = document.createElement('div');
    baseTrack.className = 'evo-base-track';
    baseGrid.appendChild(baseTrack);

    // Forward vertical or horizontal wheel input smoothly into the horizontal carousel
    this.bindSmoothWheelScroll(wrap, baseGrid, 'x');

    const { fillColor: activeFill, strokeColor: activeStroke } = this.getActiveColors();
    const isAnimatedGradient = Boolean(
      activeFill
      && typeof activeFill === 'object'
      && activeFill.isGradient
      && Array.isArray(activeFill.colors)
      && activeFill.colors.length > 1
      && activeFill.animated !== false
      && !(typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
    );
    if (isAnimatedGradient) {
      this._animatedShowcaseGrid = baseGrid;
    }

    const createShowcaseCard = ({
      dataKey,
      label,
      unlockLvl,
      metaLabel,
      summary,
      leadKey,
      color,
      bright,
      ariaLabel,
      onClick
    }) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'evo-base-card';
      card.dataset.clade = dataKey;
      card.style.setProperty('--evo-clade-color', color);
      card.style.setProperty('--evo-clade-bright', bright);
      card.setAttribute('aria-label', ariaLabel);

      const mediaHtml = isAnimatedGradient
        ? '<canvas class="evo-base-card-tank-img" width="460" height="460" aria-hidden="true"></canvas>'
        : `<img class="evo-base-card-tank-img" src="${this.renderShowcaseTankDataUrl(leadKey)}" alt="" width="460" height="460" decoding="async" draggable="false" />`;

      card.innerHTML = `
        <span class="evo-base-card-frame" aria-hidden="true"></span>
        <span class="evo-base-card-tank-clip" aria-hidden="true">
          <span class="evo-base-card-tank-stage">
            ${mediaHtml}
          </span>
        </span>
        <span class="evo-base-card-fg-cut">
          <svg class="evo-base-card-diag-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
            <polygon class="evo-base-card-tri" points="0,0 100,100 0,100" />
            <line class="evo-base-card-split-line" x1="0" y1="0" x2="100" y2="100" vector-effect="non-scaling-stroke" />
          </svg>
          <span class="evo-base-card-info">
            <span class="evo-base-card-kicker">${unlockLvl} · ${metaLabel}</span>
            <span class="evo-base-card-title">${label}</span>
            <span class="evo-base-card-desc">${summary}</span>
          </span>
        </span>
      `;

      if (isAnimatedGradient) {
        const canvas = card.querySelector('canvas.evo-base-card-tank-img');
        const ctx = canvas ? canvas.getContext('2d') : null;
        if (canvas && ctx) {
          this.drawShowcaseTankToCtx(ctx, 460, 1, leadKey, activeFill, activeStroke);
          this._animatedShowcaseCanvases.push({ card, canvas, ctx, chassisKey: leadKey });
        }
      }

      card.addEventListener('click', onClick);
      return card;
    };

    if (CONFIG.CHASSIS.basic) {
      baseTrack.appendChild(createShowcaseCard({
        dataKey: 'basic',
        label: 'Basic Tank',
        unlockLvl: 'Lvl 1',
        metaLabel: 'Starter',
        summary: 'Standard single-cannon chassis that evolves into all main branches.',
        leadKey: 'basic',
        color: '#00b2e1',
        bright: '#38bdf8',
        ariaLabel: 'Basic Tank starter chassis, Level 1',
        onClick: () => {
          this.selectTank('basic', { forceSelect: true, fromExplorer: true });
        }
      }));
    }

    BASE_EVOLUTION_ORDER.forEach(cladeKey => {
      const info = CLADES[cladeKey];
      if (!info) return;
      const roots = this.getCladeRootKeys(cladeKey);
      const leadKey = roots[0] || 'basic';
      const leadCfg = CONFIG.CHASSIS[leadKey] || CONFIG.CHASSIS.basic;
      const count = this.cladeCounts?.[cladeKey] ?? 0;
      const unlockLvl = cladeKey === 'origin'
        ? 'Lvl 30–75'
        : (leadCfg?.reqLevel > 1 ? `Lvl ${leadCfg.reqLevel}` : 'Special');
      const summary = BASE_EVOLUTION_SUMMARIES[cladeKey] || '';

      baseTrack.appendChild(createShowcaseCard({
        dataKey: cladeKey,
        label: info.label,
        unlockLvl,
        metaLabel: `${count} tanks`,
        summary,
        leadKey,
        color: info.color,
        bright: info.bright,
        ariaLabel: `${info.label} evolution tree, ${unlockLvl}, ${count} tanks`,
        onClick: () => {
          this.setCladeFilter(cladeKey, false);
        }
      }));
    });

    wrap.appendChild(baseGrid);
    this.explorerView.appendChild(wrap);
  }

  drawShowcaseTankToCtx(ctx, cssSize, dpr, chassisKey, bodyFill, strokeColor) {
    const chassis = CONFIG.CHASSIS[chassisKey] || CONFIG.CHASSIS.basic;
    if (!chassis || !ctx) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssSize, cssSize);
    ctx.translate(cssSize / 2, cssSize / 2);

    const customModel = getCustomChassisModel(chassis);
    if (customModel === 'vickers') {
      const vRadius = 86;
      drawVickersChassis(ctx, 0, 0, vRadius, 0, 0, bodyFill, strokeColor, {
        strokeWidth: Math.max(2.4, vRadius * 0.056)
      });
      ctx.restore();
      return;
    }

    const playerR = CONFIG.PLAYER?.radius || 25;
    const radius = 78;
    const scale = radius / playerR;
    const strokeWidth = Math.max(3.2, radius * 0.084);

    const effBodyFill = chassis.customBodyColor || bodyFill;
    const effBodyStroke = chassis.customBodyColor
      ? (chassis.customBodyStroke || computeStrokeColor(chassis.customBodyColor))
      : strokeColor;
    const showcaseOrbitShields = getAllOrbitShields(chassis);
    for (let i = 0; i < showcaseOrbitShields.length; i++) {
      drawPreviewOrbitShieldRing(ctx, radius, showcaseOrbitShields[i]);
    }

    const armorLayers = getOuterArmorLayers(chassis);
    for (let i = 0; i < armorLayers.length; i++) {
      const layer = armorLayers[i];
      const outerRadius = radius * (layer.radiusMultiplier || 1.55);
      const innerRadius = layer.innerRadiusMultiplier ? radius * layer.innerRadiusMultiplier : 0;
      drawPreviewPolygon(
        ctx, 0, 0, outerRadius,
        layer.sides ?? 6,
        layer.initialAngle || 0,
        layer.color || '#343444',
        layer.stroke || '#20202c',
        strokeWidth,
        innerRadius,
        layer.shape || null
      );
    }

    const customPartsList = Array.isArray(chassis.customParts) ? chassis.customParts : [];
    for (let i = 0; i < customPartsList.length; i++) {
      if ((customPartsList[i].layer ?? 1) <= 0) {
        drawPreviewCustomPart(ctx, customPartsList[i], scale, 0, effBodyFill, effBodyStroke, strokeWidth * 0.85, { spinTime: 0 });
      }
    }

    const drawTurret = (turret, rotaryYOffset = null, rotaryDepth = undefined) => {
      ctx.save();
      ctx.rotate(turret.angleOffset || 0);

      const bx = (turret.xOffset || 0) * scale;
      const bX = ((turret.xOffset || 0) + (turret.barrelXOffset || 0)) * scale;
      const backWidth = (turret.width || 20) * scale;
      const frontWidth = (turret.frontWidth || turret.width || 20) * scale;
      const halfBack = backWidth / 2;
      const halfFront = frontWidth / 2;
      const tLen = (turret.length || 48) * scale;
      const baseY = rotaryYOffset !== null ? rotaryYOffset : (turret.yOffset || 0);
      const tY = baseY * scale;
      const bY = (baseY + (turret.barrelYOffset || 0)) * scale;

      const rawFill = turret.sameColorAsBody ? effBodyFill : (turret.fillColor || '#999999');
      const rawStroke = turret.sameColorAsBody ? effBodyStroke : (turret.strokeColor || '#555555');
      const shaded = (rotaryDepth !== undefined)
        ? getRotaryBarrelColors(rotaryDepth, rawFill, rawStroke)
        : { fill: rawFill, stroke: rawStroke };
      const tFill = shaded.fill;
      const tStroke = shaded.stroke;
      const tStrokeW = turret.strokeWidth !== undefined
        ? strokeWidth * 0.9 * (turret.strokeWidth / 3.5)
        : strokeWidth * 0.9;

      ctx.fillStyle = tFill;
      ctx.strokeStyle = tStroke;
      ctx.lineWidth = tStrokeW;

      if (!turret.isAutoTurret || ((turret.length || 0) > 0 && (turret.width || 0) > 0)) {
        ctx.beginPath();
        if (Array.isArray(turret.vertices) && turret.vertices.length >= 3) {
          for (let i = 0; i < turret.vertices.length; i++) {
            const vx = bX + (turret.vertices[i][0] ?? turret.vertices[i].x ?? 0) * scale;
            const vy = bY + (turret.vertices[i][1] ?? turret.vertices[i].y ?? 0) * scale;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
        } else {
          ctx.moveTo(bX, bY - halfBack);
          ctx.lineTo(bX + tLen, bY - halfFront);
          ctx.lineTo(bX + tLen, bY + halfFront);
          ctx.lineTo(bX, bY + halfBack);
        }
        ctx.closePath();

        ctx.fill();
        if (turret.rotaryDrum && chassis.rotaryBarrel && !Array.isArray(turret.vertices)) {
          drawRotaryDrumSeams(ctx, bX, bY, tLen, halfBack, halfFront, chassis.rotaryBarrel, 0, tStroke, tStrokeW);
        }
        ctx.lineJoin = turret.lineJoin || 'round';
        ctx.stroke();
      }

      if (turret.isAutoTurret && !turret.hideMount) {
        const mountR = (turret.mountRadius || 11) * scale;
        const mFill = turret.mountSameColorAsBody ? effBodyFill : (turret.mountFillColor || tFill);
        const mStroke = turret.mountSameColorAsBody ? effBodyStroke : (turret.mountStrokeColor || tStroke);
        ctx.beginPath();
        ctx.arc(bx, tY, mountR, 0, Math.PI * 2);
        ctx.fillStyle = mFill;
        ctx.fill();
        ctx.lineWidth = tStrokeW * 0.94;
        ctx.strokeStyle = mStroke;
        ctx.stroke();
      }

      ctx.restore();
    };

    const parts = chassis.rotaryBarrel
      ? getDynamicTankRenderParts(chassis, null, 0.45)
      : getTankRenderParts(chassis);
    parts.forEach(part => {
      if (part.type === 'body') {
        const bodySides = chassis.sides || 0;
        const bodyStarRatio = (bodySides === 3) ? 0.28 : ((bodySides === 4) ? 0.36 : 0.45);
        const bodyInnerR = (chassis.bodyIsStar && bodySides >= 3) ? radius * bodyStarRatio : 0;
        drawPreviewPolygon(
          ctx, 0, 0, radius,
          bodySides,
          chassis.bodyAngleOffset || 0,
          effBodyFill,
          effBodyStroke,
          strokeWidth,
          bodyInnerR
        );
        if (chassis.bodyEmblem) {
          drawPreviewBodyEmblem(ctx, 0, 0, radius, 0, chassis.bodyEmblem, strokeWidth * 0.9, 0);
        }
      } else {
        drawTurret(part.turret, part.rotaryYOffset ?? null, part.rotaryDepth);
      }
    });

    for (let i = 0; i < customPartsList.length; i++) {
      if ((customPartsList[i].layer ?? 1) > 0) {
        drawPreviewCustomPart(ctx, customPartsList[i], scale, 0, effBodyFill, effBodyStroke, strokeWidth * 0.85, { spinTime: 0 });
      }
    }

    for (let i = 0; i < showcaseOrbitShields.length; i++) {
      drawPreviewOrbitShieldNodes(ctx, radius, 0, showcaseOrbitShields[i], strokeWidth * 0.9);
    }

    ctx.restore();
  }

  renderShowcaseTankDataUrl(chassisKey) {
    const chassis = CONFIG.CHASSIS[chassisKey] || CONFIG.CHASSIS.basic;
    if (!chassis) return '';

    const { fillColor, strokeColor } = this.getActiveColors();
    const staticBodyFill = (fillColor && typeof fillColor === 'object' && fillColor.isGradient)
      ? { ...fillColor, animated: false }
      : fillColor;
    const cacheKey = `${chassisKey}|${serializeFillKey(staticBodyFill)}|${strokeColor}`;
    const cached = this.showcasePreviewCache.get(cacheKey);
    if (cached) return cached;

    const cssSize = 460;
    const dpr = 2;
    if (!this._showcaseCanvas) {
      this._showcaseCanvas = document.createElement('canvas');
      this._showcaseCanvas.width = cssSize * dpr;
      this._showcaseCanvas.height = cssSize * dpr;
      this._showcaseCtx = this._showcaseCanvas.getContext('2d');
    }
    const ctx = this._showcaseCtx;
    if (!ctx) return '';

    this.drawShowcaseTankToCtx(ctx, cssSize, dpr, chassisKey, staticBodyFill, strokeColor);

    const url = this._showcaseCanvas.toDataURL('image/png');
    if (this.showcasePreviewCache.size >= 48) {
      const oldest = this.showcasePreviewCache.keys().next().value;
      if (oldest !== undefined) this.showcasePreviewCache.delete(oldest);
    }
    this.showcasePreviewCache.set(cacheKey, url);
    return url;
  }

  syncHybridToggleButton() {
    if (!this.hybridToggleBtn) return;
    this.hybridToggleBtn.classList.toggle('is-active', this.showAllHybrids);
    this.hybridToggleBtn.setAttribute('aria-pressed', this.showAllHybrids ? 'true' : 'false');
    this.hybridToggleBtn.textContent = this.showAllHybrids ? 'HYBRIDS: ON' : 'HYBRIDS: OFF';
  }

  syncHomeJumpButton() {
    if (!this.jumpHomeBtn) return;
    if (this.currentTankKey && this.currentTankKey !== 'basic' && CONFIG.CHASSIS[this.currentTankKey]) {
      const name = CONFIG.CHASSIS[this.currentTankKey].name || this.currentTankKey;
      this.jumpHomeBtn.textContent = name;
      this.jumpHomeBtn.title = `Jump to your current tank (${name})`;
      this.jumpHomeBtn.classList.add('is-active-tank');
    } else {
      this.jumpHomeBtn.textContent = 'Basic Tank';
      this.jumpHomeBtn.title = 'Jump to Basic Tank (Home)';
      this.jumpHomeBtn.classList.remove('is-active-tank');
    }
  }

  toggleNodeCollapse(key) {
    if (!key || !this.positions[key]?.collapsible) return;
    const prevPos = this.positions[key];
    const anchorScreenX = prevPos.x * this.zoom + this.panX;
    const anchorScreenY = prevPos.y * this.zoom + this.panY;

    if (this.collapsedNodes.has(key)) {
      this.collapsedNodes.delete(key);
    } else {
      this.collapsedNodes.add(key);
    }
    this.hoveredKey = null;
    this.renderTree({ deferVisibleUpdate: true });

    const nextPos = this.positions[key];
    if (nextPos) {
      this.panX = anchorScreenX - nextPos.x * this.zoom;
      this.panY = anchorScreenY - nextPos.y * this.zoom;
    }
    this.clampCamera();
    this.applyTransform();
  }

  toggleCollapseAll() {
    if (!this.collapsibleKeys || this.collapsibleKeys.length === 0) return;
    const anyCollapsed = this.collapsibleKeys.some(k => this.collapsedNodes.has(k));
    if (anyCollapsed) {
      this.collapsibleKeys.forEach(k => this.collapsedNodes.delete(k));
    } else {
      // Collapse top-level sub-branches (Tier 2 in All Branches, Tier 3 or direct children of clade root in isolated view)
      const toCollapse = this.collapsibleKeys.filter(k => {
        const p = this.positions[k];
        if (!p) return false;
        return this.isIsolated ? (p.tier === 3 || p.tier === 2) : (p.tier === 2 || p.tier === 3);
      });
      (toCollapse.length > 0 ? toCollapse : this.collapsibleKeys).forEach(k => this.collapsedNodes.add(k));
    }
    this.hoveredKey = null;
    this.renderTree({ deferVisibleUpdate: true });
    this.fitReadableView(true);
  }

  syncCollapseAllButton() {
    if (!this.collapseAllBtn) return;
    const hasCollapsible = Array.isArray(this.collapsibleKeys) && this.collapsibleKeys.length > 0;
    this.collapseAllBtn.disabled = !hasCollapsible;
    this.collapseAllBtn.classList.toggle('is-empty', !hasCollapsible);
    const anyCollapsed = hasCollapsible && this.collapsibleKeys.some(k => this.collapsedNodes.has(k));
    this.collapseAllBtn.textContent = anyCollapsed ? 'Expand All' : 'Collapse';
    this.collapseAllBtn.classList.toggle('is-active', anyCollapsed);
    this.collapseAllBtn.title = anyCollapsed
      ? 'Expand all collapsed sub-branches'
      : 'Collapse sub-branches for compact overview';
  }

  updateBreadcrumb() {
    if (!this.breadcrumbEl) return;
    const targetKey = this.selectedKey || this.hoveredKey;
    if (targetKey && CONFIG.CHASSIS[targetKey]) {
      const chain = [];
      const seen = new Set();
      let cur = targetKey;
      while (cur && CONFIG.CHASSIS[cur] && !seen.has(cur)) {
        seen.add(cur);
        chain.unshift(cur);
        const nextParent = this.primaryParentMap?.[cur] || this.allParentsMap?.[cur]?.[0] || null;
        if (!nextParent && cur !== 'basic' && CONFIG.CHASSIS.basic) {
          chain.unshift('basic');
          break;
        }
        cur = nextParent;
      }

      this.breadcrumbEl.innerHTML = chain.map((k, idx) => {
        const isLast = idx === chain.length - 1;
        const name = CONFIG.CHASSIS[k]?.name || k;
        const sep = idx > 0 ? '<span class="evo-crumb-sep" aria-hidden="true">/</span>' : '';
        return `${sep}<button type="button" class="evo-crumb-btn${isLast ? ' is-current' : ''}" data-chassis="${k}">${name}</button>`;
      }).join('');
      return;
    }

    const totalVisible = Object.keys(this.positions || {}).length;
    const cladeLabel = this.activeClade === 'all'
      ? 'All Branches'
      : (CLADES[this.activeClade]?.label || this.activeClade);
    const tierNote = this.activeTier === 'all' ? '' : ` · Tier ${this.activeTier}`;
    this.breadcrumbEl.innerHTML = `<span class="evo-crumb-summary">${cladeLabel}${tierNote} · ${totalVisible} tanks</span>`;
  }

  bindMinimapControls() {
    if (this.minimapToggleBtn && this.minimapWrap) {
      this.minimapToggleBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.minimapHidden = !this.minimapHidden;
        this.minimapWrap.classList.toggle('is-collapsed', this.minimapHidden);
        this.minimapToggleBtn.textContent = this.minimapHidden ? 'Show' : 'Hide';
        this.minimapToggleBtn.setAttribute('aria-expanded', this.minimapHidden ? 'false' : 'true');
        if (!this.minimapHidden) {
          this.drawMinimap();
        }
      });
    }

    if (!this.minimapCanvas) return;

    const scrubToEvent = (e) => {
      if (!this.minimapTransform || !this.viewport) return;
      const rect = this.minimapCanvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const { scale, offsetX, offsetY } = this.minimapTransform;
      if (!scale) return;
      const worldX = (mx - offsetX) / scale;
      const worldY = (my - offsetY) / scale;
      const vw = this.viewport.clientWidth || window.innerWidth || 1;
      const vh = this.viewport.clientHeight || window.innerHeight || 1;
      this.cameraAnim = null;
      this.panX = vw * 0.5 - worldX * this.zoom;
      this.panY = vh * 0.5 - worldY * this.zoom;
      this.clampCamera();
      this.applyTransform();
    };

    this.minimapCanvas.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this.minimapDragging = true;
      if (this.minimapCanvas.setPointerCapture) {
        try {
          this.minimapCanvas.setPointerCapture(e.pointerId);
        } catch {
          // Ignore
        }
      }
      scrubToEvent(e);
    });

    this.minimapCanvas.addEventListener('pointermove', (e) => {
      if (!this.minimapDragging) return;
      e.stopPropagation();
      scrubToEvent(e);
    });

    const endScrub = (e) => {
      if (!this.minimapDragging) return;
      e.stopPropagation();
      this.minimapDragging = false;
    };
    this.minimapCanvas.addEventListener('pointerup', endScrub);
    this.minimapCanvas.addEventListener('pointercancel', endScrub);
  }

  drawMinimap() {
    if (!this.minimapCtx || !this.minimapCanvas || this.minimapHidden || !this.modalOpen || !this.viewport) return;
    const cssW = this.minimapCanvas.clientWidth || 184;
    const cssH = this.minimapCanvas.clientHeight || 140;
    if (cssW < 20 || cssH < 20) return;

    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(cssW * dpr);
    const targetH = Math.round(cssH * dpr);
    if (this.minimapCanvas.width !== targetW || this.minimapCanvas.height !== targetH) {
      this.minimapCanvas.width = targetW;
      this.minimapCanvas.height = targetH;
    }

    const ctx = this.minimapCtx;
    const isLight = document.body.classList.contains('theme-light');
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cssW, cssH);

    const pad = 6;
    const ww = Math.max(1, this.worldWidth);
    const wh = Math.max(1, this.worldHeight);
    const scale = Math.min((cssW - pad * 2) / ww, (cssH - pad * 2) / wh);
    const offsetX = (cssW - ww * scale) * 0.5;
    const offsetY = (cssH - wh * scale) * 0.5;
    this.minimapTransform = { scale, offsetX, offsetY };

    // Swimlane blocks
    for (let i = 0; i < this.swimlanes.length; i++) {
      const lane = this.swimlanes[i];
      const lx = offsetX + lane.x * scale;
      const ly = offsetY + lane.y * scale;
      const lw = Math.max(2, lane.w * scale);
      const lh = Math.max(2, lane.h * scale);
      ctx.fillStyle = isLight ? 'rgba(15, 23, 42, 0.08)' : 'rgba(255, 255, 255, 0.06)';
      ctx.fillRect(lx, ly, lw, lh);
      ctx.fillStyle = lane.color;
      ctx.globalAlpha = 0.72;
      ctx.fillRect(lx, ly, Math.max(2.5, 4 * scale + 1.5), lh);
      ctx.globalAlpha = 1.0;
    }

    // Node dots
    const st = this.spotlightState;
    for (let i = 0; i < this.orderedKeys.length; i++) {
      const key = this.orderedKeys[i];
      const pos = this.positions[key];
      if (!pos) continue;
      const nx = offsetX + pos.x * scale;
      const ny = offsetY + pos.y * scale;
      const isSelected = key === this.selectedKey || key === this.currentTankKey;
      const isActive = st.active && st.activeNodes?.has(key);
      const cladeColor = CLADES[pos.clade]?.bright || '#38bdf8';
      ctx.fillStyle = isSelected ? '#ffffff' : cladeColor;
      ctx.globalAlpha = st.active ? (isActive ? 1 : 0.24) : 0.82;
      const r = isSelected ? 2.4 : (pos.tier === 1 ? 2.1 : 1.15);
      ctx.fillRect(nx - r, ny - r * 0.7, r * 2, r * 1.4);
    }
    ctx.globalAlpha = 1.0;

    // Live Viewport Frame
    const vw = Math.max(1, this.viewport.clientWidth || window.innerWidth || 1);
    const vh = Math.max(1, this.viewport.clientHeight || window.innerHeight || 1);
    const invZ = 1 / Math.max(0.05, this.zoom);
    const vx1 = offsetX + (-this.panX * invZ) * scale;
    const vy1 = offsetY + (-this.panY * invZ) * scale;
    const vx2 = offsetX + ((vw - this.panX) * invZ) * scale;
    const vy2 = offsetY + ((vh - this.panY) * invZ) * scale;
    const rx = Math.max(1, Math.min(cssW - 3, vx1));
    const ry = Math.max(1, Math.min(cssH - 3, vy1));
    const rw = Math.max(8, Math.min(cssW - rx - 1, vx2 - rx));
    const rh = Math.max(8, Math.min(cssH - ry - 1, vy2 - ry));

    ctx.fillStyle = isLight ? 'rgba(2, 132, 199, 0.16)' : 'rgba(56, 189, 248, 0.18)';
    ctx.fillRect(rx, ry, rw, rh);
    ctx.strokeStyle = isLight ? '#0284c7' : '#38bdf8';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(rx, ry, rw, rh);

    ctx.restore();
  }

  getActiveColors() {
    const activeColorKey = this.ui?.storage?.data?.activeColor || 'default';
    return resolveThemeFillAndStroke(
      activeColorKey,
      getCustomColorInput(this.ui?.storage?.data),
      '#00b2e1',
      '#0083a8'
    );
  }

  syncSlantGeometry() {
    if (!this.body) return;
    const bodyH = Math.max(200, this.body.clientHeight || window.innerHeight || 720);
    const slantDeg = 3.5;
    const slantPx = +(bodyH * Math.tan((slantDeg * Math.PI) / 180)).toFixed(2);
    this.body.style.setProperty('--shop-slant', `${slantPx}px`);
    this.body.style.setProperty('--shop-slant-deg', `${slantDeg}deg`);
  }

  renderCladeBar() {
    if (!this.cladeBar) return;
    const order = ['all', 'twin', 'flank', 'director', 'trapper', 'desmos', 'sniper', 'single', 'machinegun', 'pounder', 'smasher', 'whirlwind', 'otherworld', 'origin'];
    const totalCount = Object.keys(CONFIG.CHASSIS).length;
    this.cladeBar.innerHTML = '';
    this.cladeFilterButtons.clear();

    order.forEach(cladeKey => {
      const group = document.createElement('div');
      group.className = 'evo-branch-group';
      group.dataset.clade = cladeKey;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'evo-branch-btn';
      btn.dataset.clade = cladeKey;
      btn.setAttribute('role', 'tab');

      const count = cladeKey === 'all' ? totalCount : (this.cladeCounts?.[cladeKey] ?? 0);
      if (cladeKey === 'all') {
        btn.style.setProperty('--clade-accent', '#00b2e1');
        btn.innerHTML = `
          <span class="evo-branch-swatch"></span>
          <span class="evo-branch-label">All Evolutions</span>
          <span class="evo-branch-count">${count}</span>
        `;
      } else {
        const info = CLADES[cladeKey];
        btn.style.setProperty('--clade-accent', info?.color || '#00b2e1');
        btn.innerHTML = `
          <span class="evo-branch-swatch"></span>
          <span class="evo-branch-label">${info?.label || cladeKey}</span>
          <span class="evo-branch-count">${count}</span>
        `;
      }

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.setCladeFilter(cladeKey, true);
      });

      group.appendChild(btn);
      this.cladeFilterButtons.set(cladeKey, btn);

      // Sub-branch quick jump links directly under the active branch
      const subBranches = cladeKey !== 'all' ? (this.cladeSubBranches?.[cladeKey] || []) : [];
      if (subBranches.length >= 2) {
        const subList = document.createElement('div');
        subList.className = 'evo-subbranch-list';
        subBranches.forEach(sub => {
          const subBtn = document.createElement('button');
          subBtn.type = 'button';
          subBtn.className = 'evo-subbranch-btn';
          subBtn.dataset.chassis = sub.key;
          subBtn.innerHTML = `
            <span class="evo-subbranch-name">${sub.name}</span>
            <span class="evo-subbranch-count">${sub.count}</span>
          `;
          subBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            this.jumpToSubBranch(cladeKey, sub.key);
          });
          subList.appendChild(subBtn);
        });
        group.appendChild(subList);
      }

      this.cladeBar.appendChild(group);
    });

    this.syncCladeButtons();
  }

  jumpToSubBranch(cladeKey, subKey) {
    const wasOverlay = this.isShowingExplorerOverlay();
    if (this.activeClade !== cladeKey) {
      this.activeClade = cladeKey;
      this.syncCladeButtons();
    }
    if (this.activeTier !== 'all') {
      this.activeTier = 'all';
      this.syncTierButtons();
    }
    this.expandAncestorsFor(subKey);
    if (this.collapsedNodes.has(subKey)) {
      this.collapsedNodes.delete(subKey);
    }
    this.syncViewModeUI();
    this.renderTree({ deferVisibleUpdate: wasOverlay });
    if (wasOverlay) {
      this.revealBranchTreeCanvas({ focusKey: subKey, animate: false, selectFocus: true });
      return;
    }
    this.selectTank(subKey, { forceSelect: true, centerNode: true, zoomToReadable: true });
    this.ensureNodeMounted(subKey)?.focus({ preventScroll: true });
  }

  syncCladeButtons() {
    this.cladeFilterButtons.forEach((btn, key) => {
      const active = key === this.activeClade;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      const group = btn.closest('.evo-branch-group');
      if (group) {
        group.classList.toggle('is-expanded', active && key !== 'all');
      }
    });
  }

  renderTierBar() {
    if (!this.tierBar) return;
    this.tierBar.innerHTML = '';
    this.tierFilterButtons.clear();

    TIER_FILTER_META.forEach(({ tier, label, accent }) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `evo-tier-btn${tier === 'all' ? ' is-all' : ` tier-${tier}`}`;
      btn.dataset.tier = String(tier);
      btn.setAttribute('role', 'tab');
      btn.style.setProperty('--tier-accent', accent);
      const shortLabel = tier === 'all' ? 'All' : `T${tier}`;
      btn.title = label;
      btn.innerHTML = `
        <span class="evo-tier-btn-label">${shortLabel}</span>
        <span class="evo-tier-btn-count" data-tier-count="${tier}">0</span>
      `;
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const nextTier = (tier !== 'all' && this.activeTier === tier) ? 'all' : tier;
        this.setTierFilter(nextTier, true);
      });
      this.tierBar.appendChild(btn);
      this.tierFilterButtons.set(tier, btn);
    });

    this.syncTierButtons();
  }

  getTierCounts() {
    const counts = { all: 0, 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 };
    Object.values(this.positions || {}).forEach(pos => {
      if (!pos) return;
      counts.all += 1;
      if (pos.tier >= 1 && pos.tier <= 6) {
        counts[pos.tier] += 1;
      }
    });
    return counts;
  }

  syncTierButtons() {
    const counts = this.getTierCounts();
    if (this.activeTier !== 'all' && counts[this.activeTier] === 0 && counts.all > 0) {
      this.activeTier = 'all';
    }
    this.tierFilterButtons.forEach((btn, tierKey) => {
      const active = tierKey === this.activeTier;
      const count = counts[tierKey] ?? 0;
      const isEmpty = tierKey !== 'all' && count === 0 && counts.all > 0;
      btn.classList.toggle('is-active', active);
      btn.classList.toggle('is-empty', isEmpty);
      btn.disabled = isEmpty;
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
      const countEl = btn.querySelector('.evo-tier-btn-count');
      if (countEl) {
        countEl.textContent = String(count);
      }
    });
  }

  setTierFilter(tierValue, animateCamera = false) {
    const parsed = tierValue === 'all' ? 'all' : Number(tierValue);
    const nextTier = (parsed === 'all' || (Number.isInteger(parsed) && parsed >= 1 && parsed <= 6)) ? parsed : 'all';
    const counts = this.getTierCounts();
    if (nextTier !== 'all' && counts.all > 0 && counts[nextTier] === 0) return;

    const changed = nextTier !== this.activeTier;
    const apply = () => {
      this.activeTier = nextTier;
      if (this.selectedKey && this.activeTier !== 'all') {
        const selTier = this.positions[this.selectedKey]?.tier;
        if (selTier !== this.activeTier) {
          this.selectedKey = null;
          this.updatePreviewWindow(false);
        }
      }
      this.hoveredKey = null;
      this.syncTierButtons();
      this.applySpotlight();
      this.updateBreadcrumb();

      if (this.isShowingExplorerOverlay()) {
        this.renderExplorer();
        return;
      }

      if (animateCamera) {
        if (this.activeTier === 'all') {
          this.fitReadableView(true);
        } else {
          this.fitToTier(this.activeTier, true);
        }
      }
    };

    if (changed && this.isShowingExplorerOverlay()) {
      this.transitionPanel(this.explorerView, apply, () => this.explorerView);
      return;
    }
    apply();
  }

  setCladeFilter(cladeKey, animateCamera = false) {
    const nextClade = CLADES[cladeKey] ? cladeKey : 'all';
    const wasOverlay = this.isShowingExplorerOverlay();
    const changed = nextClade !== this.activeClade;
    const outEl = wasOverlay ? this.explorerView : this.viewport;

    const apply = () => {
      this.activeClade = nextClade;
      this.syncCladeButtons();
      if (changed) {
        this.selectedKey = null;
        this.hoveredKey = null;
        this.updatePreviewWindow(false);
        this.renderTree({ deferVisibleUpdate: true });
      } else {
        this.syncTierButtons();
        this.applySpotlight();
        this.updateBreadcrumb();
      }

      this.syncViewModeUI();

      if (this.isShowingExplorerOverlay()) {
        this.renderExplorer();
        return;
      }

      if (wasOverlay || changed || animateCamera) {
        this.revealBranchTreeCanvas({ animate: !wasOverlay && animateCamera });
      }
    };

    if (wasOverlay || changed) {
      this.transitionPanel(outEl, apply, () => (this.isShowingExplorerOverlay() ? this.explorerView : this.viewport));
      return;
    }
    apply();
  }

  getLineageSets(chassisKey) {
    const ancestors = new Set();
    const descendants = new Set();
    const activeNodes = new Set();
    if (!chassisKey || !this.positions[chassisKey]) {
      return { ancestors, descendants, activeNodes };
    }

    activeNodes.add(chassisKey);

    const upQueue = [chassisKey];
    while (upQueue.length > 0) {
      const cur = upQueue.shift();
      const parents = this.parentsMap[cur] || [];
      parents.forEach(p => {
        if (!ancestors.has(p)) {
          ancestors.add(p);
          activeNodes.add(p);
          upQueue.push(p);
        }
      });
    }

    const downQueue = [chassisKey];
    while (downQueue.length > 0) {
      const cur = downQueue.shift();
      const children = this.childrenMap[cur] || [];
      children.forEach(c => {
        if (!descendants.has(c)) {
          descendants.add(c);
          activeNodes.add(c);
          downQueue.push(c);
        }
      });
    }

    return { ancestors, descendants, activeNodes };
  }

  cancelHoverTimers() {
    if (this.hoverEnterTimer) {
      clearTimeout(this.hoverEnterTimer);
      this.hoverEnterTimer = null;
    }
    if (this.hoverLeaveTimer) {
      clearTimeout(this.hoverLeaveTimer);
      this.hoverLeaveTimer = null;
    }
  }

  scheduleHoverEnter(chassisKey) {
    if (this.hoverLeaveTimer) {
      clearTimeout(this.hoverLeaveTimer);
      this.hoverLeaveTimer = null;
    }
    if (this.hoveredKey === chassisKey) {
      if (this.hoverEnterTimer) {
        clearTimeout(this.hoverEnterTimer);
        this.hoverEnterTimer = null;
      }
      return;
    }
    if (this.hoverEnterTimer) {
      clearTimeout(this.hoverEnterTimer);
      this.hoverEnterTimer = null;
    }
    const delayMs = this.hoveredKey ? 24 : 55;
    this.hoverEnterTimer = setTimeout(() => {
      this.hoverEnterTimer = null;
      if (!this.isDragging && this.modalOpen) {
        this.setHoveredNode(chassisKey);
      }
    }, delayMs);
  }

  scheduleHoverLeave(chassisKey) {
    if (this.hoverEnterTimer) {
      clearTimeout(this.hoverEnterTimer);
      this.hoverEnterTimer = null;
    }
    if (this.hoveredKey !== chassisKey) return;
    if (this.hoverLeaveTimer) {
      clearTimeout(this.hoverLeaveTimer);
    }
    this.hoverLeaveTimer = setTimeout(() => {
      this.hoverLeaveTimer = null;
      if (this.hoveredKey === chassisKey) {
        this.setHoveredNode(null);
      }
    }, 70);
  }

  setHoveredNode(chassisKey) {
    const next = (chassisKey && this.positions[chassisKey]) ? chassisKey : null;
    if (this.hoveredKey === next) return;
    this.hoveredKey = next;
    this.applySpotlight();
    this.updateBreadcrumb();
  }

  getVisibleWorldBounds(screenPad = 180) {
    const vw = Math.max(1, this.viewport?.clientWidth || window.innerWidth || 1);
    const vh = Math.max(1, this.viewport?.clientHeight || window.innerHeight || 1);
    const invZoom = 1 / Math.max(0.05, this.zoom);
    const padWorld = screenPad * invZoom;
    return {
      minX: -this.panX * invZoom - padWorld,
      maxX: (vw - this.panX) * invZoom + padWorld,
      minY: -this.panY * invZoom - padWorld,
      maxY: (vh - this.panY) * invZoom + padWorld
    };
  }

  syncNodeSpotlightClasses(key, nodeEl) {
    if (!nodeEl) return;
    const st = this.spotlightState;
    const isTierMatch = st.activeTierNum !== null && this.positions[key]?.tier === st.activeTierNum;
    nodeEl.classList.toggle('is-tier-match', isTierMatch);
    nodeEl.classList.toggle('is-current-tank', Boolean(this.currentTankKey && key === this.currentTankKey));

    if (st.active) {
      const isFocus = key === st.focusKey;
      const isSelected = key === st.selectedKey;
      const isAncestor = Boolean(st.ancestors && st.ancestors.has(key));
      const isDescendant = Boolean(st.descendants && st.descendants.has(key));
      const isActive = Boolean(st.activeNodes && st.activeNodes.has(key));
      nodeEl.classList.toggle('is-spotlight-active', isActive);
      nodeEl.classList.toggle('is-spotlight-focus', isFocus);
      nodeEl.classList.toggle('selected', isSelected);
      nodeEl.classList.toggle('is-parent-highlight', isAncestor);
      nodeEl.classList.toggle('is-child-highlight', isDescendant);
      nodeEl.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    } else {
      nodeEl.classList.remove('is-spotlight-active', 'is-spotlight-focus', 'selected', 'is-parent-highlight', 'is-child-highlight');
      nodeEl.setAttribute('aria-pressed', 'false');
    }
  }

  getOrCreateNodeElement(key) {
    const existing = this.nodeElements.get(key);
    if (existing) return existing;

    const cfg = CONFIG.CHASSIS[key];
    const pos = this.positions[key];
    if (!cfg || !pos) return null;

    const cladeInfo = CLADES[pos.clade] || CLADES.origin;
    const iconSize = pos.tier === 1 || pos.tier >= 5 ? 38 : 34;
    const parentKeys = this.allParentsMap[key] || this.parentsMap[key] || [];
    const isHybrid = parentKeys.length > 1;
    const isCurrent = Boolean(this.currentTankKey && key === this.currentTankKey);
    const lvlText = cfg.reqLevel <= 1 ? 'Lvl 1' : `Lvl ${cfg.reqLevel}`;

    const parentNames = parentKeys.map(pk => CONFIG.CHASSIS[pk]?.name || pk).join(' or ');
    const ariaDesc = parentKeys.length > 0
      ? `${cfg.name}, Tier ${pos.tier}, ${lvlText}, evolves from ${parentNames}`
      : `${cfg.name}, Tier ${pos.tier}, ${lvlText}, starter chassis`;

    const node = document.createElement('button');
    node.type = 'button';
    node.className = `evo-tree-node evo-node-card tier-${pos.tier}${isHybrid ? ' is-hybrid' : ''}${pos.isCollapsed ? ' is-collapsed-branch' : ''}${isCurrent ? ' is-current-tank' : ''}`;
    node.dataset.chassis = key;
    node.dataset.clade = pos.clade;
    node.setAttribute('aria-label', ariaDesc);
    node.setAttribute('aria-pressed', 'false');
    node.style.left = `${pos.x}px`;
    node.style.top = `${pos.y}px`;
    node.style.width = `${pos.cardW}px`;
    node.style.height = `${pos.cardH}px`;
    node.style.setProperty('--evo-clade-color', cladeInfo.color);
    node.style.setProperty('--evo-clade-bright', cladeInfo.bright);

    const iconSrc = generateTankPreviewDataUrl(key, this.activeFillColor, this.activeStrokeColor, iconSize);
    const subParts = [lvlText];
    if (isCurrent) subParts.push('Active');
    else if (isHybrid) subParts.push('Hybrid');
    const subText = subParts.join(' · ');

    node.innerHTML = `
      <span class="evo-node-medallion">
        <img class="evo-node-tank-img" src="${iconSrc}" alt="" width="${iconSize}" height="${iconSize}" decoding="async" draggable="false" />
      </span>
      <span class="evo-node-text">
        <span class="evo-node-name">${cfg.name}</span>
        <span class="evo-node-sub">${subText}</span>
      </span>
    `;

    if (pos.collapsible) {
      const collapseBtn = document.createElement('span');
      collapseBtn.className = `evo-node-collapse-btn${pos.isCollapsed ? ' is-collapsed' : ''}`;
      collapseBtn.setAttribute('role', 'button');
      collapseBtn.setAttribute('tabindex', '0');
      collapseBtn.title = pos.isCollapsed
        ? `Expand ${pos.hiddenDescendants} upgrades under ${cfg.name}`
        : `Collapse ${pos.totalDescendants} upgrades under ${cfg.name}`;
      collapseBtn.textContent = pos.isCollapsed ? `+${pos.hiddenDescendants}` : '−';
      collapseBtn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
      });
      collapseBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleNodeCollapse(key);
      });
      collapseBtn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          e.stopPropagation();
          this.toggleNodeCollapse(key);
        }
      });
      node.appendChild(collapseBtn);
    }

    node.addEventListener('pointerenter', () => {
      if (!this.isDragging) {
        this.scheduleHoverEnter(key);
      }
    });
    node.addEventListener('pointerleave', () => {
      this.scheduleHoverLeave(key);
    });
    node.addEventListener('focus', () => {
      if (this.modalOpen && !this.selectedKey) {
        this.setHoveredNode(key);
      }
    });
    node.addEventListener('blur', () => {
      if (this.hoveredKey === key) {
        this.setHoveredNode(null);
      }
    });
    // Handle keyboard activation (Enter/Space on <button>); mouse taps are handled by viewport pointerup
    node.addEventListener('click', (e) => {
      if (e.detail === 0) {
        e.stopPropagation();
        this.selectTank(key, { forceSelect: true });
      }
    });

    this.nodeElements.set(key, node);
    return node;
  }

  ensureNodeMounted(key) {
    if (!key || !this.nodesLayer || !this.positions[key]) return null;
    const node = this.getOrCreateNodeElement(key);
    if (!node) return null;
    this.syncNodeSpotlightClasses(key, node);
    if (!this.mountedNodeKeys.has(key)) {
      this.nodesLayer.appendChild(node);
      this.mountedNodeKeys.add(key);
    }
    return node;
  }

  cullAllDom() {
    if (!this.nodesLayer) return;
    this.nodesLayer.textContent = '';
    this.mountedNodeKeys.clear();
    for (let i = 0; i < this.tierHeaderMeta.length; i++) {
      this.tierHeaderMeta[i].mounted = false;
    }
    for (let i = 0; i < this.swimlaneHeaderMeta.length; i++) {
      this.swimlaneHeaderMeta[i].mounted = false;
    }
  }

  updateVisibleDom() {
    if (!this.modalOpen || !this.nodesLayer || !this.viewport) return;
    if (!this.orderedKeys || this.orderedKeys.length === 0) return;

    const bounds = this.getVisibleWorldBounds(220);
    const focusedKey = document.activeElement?.closest?.('.evo-tree-node')?.dataset?.chassis || null;
    const toMountFrag = document.createDocumentFragment();
    let hasMounts = false;

    // 1. Cull / mount tank node cards
    for (let i = 0; i < this.orderedKeys.length; i++) {
      const key = this.orderedKeys[i];
      const pos = this.positions[key];
      if (!pos) continue;

      const isPinned = key === this.selectedKey || key === this.hoveredKey || key === focusedKey;
      const halfW = pos.cardW * 0.5;
      const halfH = pos.cardH * 0.5;
      const isVisible = isPinned || (
        pos.x + halfW >= bounds.minX &&
        pos.x - halfW <= bounds.maxX &&
        pos.y + halfH >= bounds.minY &&
        pos.y - halfH <= bounds.maxY
      );

      const isMounted = this.mountedNodeKeys.has(key);
      if (isVisible && !isMounted) {
        const node = this.getOrCreateNodeElement(key);
        if (node) {
          this.syncNodeSpotlightClasses(key, node);
          toMountFrag.appendChild(node);
          this.mountedNodeKeys.add(key);
          hasMounts = true;
        }
      } else if (!isVisible && isMounted) {
        const node = this.nodeElements.get(key);
        if (node) node.remove();
        this.mountedNodeKeys.delete(key);
      }
    }

    // 2. Cull / mount tier column headers
    for (let i = 0; i < this.tierHeaderMeta.length; i++) {
      const meta = this.tierHeaderMeta[i];
      const isVisible = (
        meta.maxX >= bounds.minX &&
        meta.minX <= bounds.maxX &&
        meta.maxY >= bounds.minY &&
        meta.minY <= bounds.maxY
      );
      if (isVisible && !meta.mounted) {
        toMountFrag.appendChild(meta.el);
        meta.mounted = true;
        hasMounts = true;
      } else if (!isVisible && meta.mounted) {
        meta.el.remove();
        meta.mounted = false;
      }
    }

    // 3. Cull / mount swimlane headers
    for (let i = 0; i < this.swimlaneHeaderMeta.length; i++) {
      const meta = this.swimlaneHeaderMeta[i];
      const isVisible = (
        meta.maxX >= bounds.minX &&
        meta.minX <= bounds.maxX &&
        meta.maxY >= bounds.minY &&
        meta.minY <= bounds.maxY
      );
      if (isVisible && !meta.mounted) {
        toMountFrag.appendChild(meta.el);
        meta.mounted = true;
        hasMounts = true;
      } else if (!isVisible && meta.mounted) {
        meta.el.remove();
        meta.mounted = false;
      }
    }

    if (hasMounts) {
      this.nodesLayer.appendChild(toMountFrag);
    }
  }

  applySpotlight() {
    if (!this.stage) return;
    const focusKey = this.hoveredKey || this.selectedKey;
    const activeTierNum = this.activeTier === 'all' ? null : Number(this.activeTier);

    this.stage.classList.toggle('has-tier-filter', activeTierNum !== null);
    this.tierHeaderElements.forEach((hdrEl) => {
      const hdrTier = Number(hdrEl.dataset.tier);
      const isMatch = activeTierNum !== null && hdrTier === activeTierNum;
      hdrEl.classList.toggle('is-tier-active', isMatch);
      hdrEl.classList.toggle('is-tier-dimmed', activeTierNum !== null && !isMatch);
      hdrEl.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });

    if (focusKey && this.positions[focusKey]) {
      const { ancestors, descendants, activeNodes } = this.getLineageSets(focusKey);
      this.spotlightActive = true;
      this.spotlightState = {
        active: true,
        focusKey,
        selectedKey: this.selectedKey,
        activeTierNum,
        ancestors,
        descendants,
        activeNodes
      };
      this.stage.classList.add('has-spotlight');

      this.mountedNodeKeys.forEach((key) => {
        this.syncNodeSpotlightClasses(key, this.nodeElements.get(key));
      });

      this.edgeElements.forEach((edge) => {
        const onAncestorEdge = (edge.from === focusKey || ancestors.has(edge.from)) && (edge.to === focusKey || ancestors.has(edge.to));
        const onDescendantEdge = (edge.from === focusKey || descendants.has(edge.from)) && descendants.has(edge.to);
        edge.highlighted = onAncestorEdge || onDescendantEdge;
      });
      this.drawTreeCanvas();
      return;
    }

    this.spotlightActive = false;
    this.spotlightState = {
      active: false,
      focusKey: null,
      selectedKey: null,
      activeTierNum,
      ancestors: null,
      descendants: null,
      activeNodes: null
    };
    this.stage.classList.remove('has-spotlight');
    this.mountedNodeKeys.forEach((key) => {
      this.syncNodeSpotlightClasses(key, this.nodeElements.get(key));
    });
    this.edgeElements.forEach((edge) => {
      edge.highlighted = false;
    });
    this.drawTreeCanvas();
  }

  drawTreeCanvas() {
    if (!this.treeCtx || !this.treeCanvas || !this.viewport) return;

    const vw = Math.max(1, Math.round(this.viewport.clientWidth || window.innerWidth || 1));
    const vh = Math.max(1, Math.round(this.viewport.clientHeight || window.innerHeight || 1));
    const dpr = getResponsiveCanvasDpr(vw, vh);
    const targetW = Math.round(vw * dpr);
    const targetH = Math.round(vh * dpr);

    if (this.treeCanvas.width !== targetW || this.treeCanvas.height !== targetH) {
      this.treeCanvas.width = targetW;
      this.treeCanvas.height = targetH;
      this.treeCssWidth = vw;
      this.treeCssHeight = vh;
      this.treeDpr = dpr;
    }

    const ctx = this.treeCtx;
    const isLight = document.body.classList.contains('theme-light');
    const hasSpotlight = this.spotlightActive;
    const focusKey = this.hoveredKey || this.selectedKey;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);

    ctx.translate(this.panX, this.panY);
    ctx.scale(this.zoom, this.zoom);

    const drawRoundRect = (x, y, w, h, r) => {
      const rad = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rad, y);
      ctx.lineTo(x + w - rad, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
      ctx.lineTo(x + w, y + h - rad);
      ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
      ctx.lineTo(x + rad, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
      ctx.lineTo(x, y + rad);
      ctx.quadraticCurveTo(x, y, x + rad, y);
      ctx.closePath();
    };

    const viewBounds = this.getVisibleWorldBounds(120);
    const { minX: viewMinX, maxX: viewMaxX, minY: viewMinY, maxY: viewMaxY } = viewBounds;

    // 1. Vertical Tier Column Guides
    const activeTierNum = this.activeTier === 'all' ? null : Number(this.activeTier);
    const activeTierAccent = activeTierNum !== null
      ? (TIER_FILTER_META.find(m => m.tier === activeTierNum)?.accent || '#00b2e1')
      : null;

    if (this.wings) {
      const wingsList = this.wings.isolated
        ? [{ geom: this.wings.isolated, topY: this.wings.guideTopY, bottomY: this.wings.guideBottomY, tiers: this.wings.isolated.tiers }]
        : (this.wings.columns || []).map(geom => ({
            geom,
            topY: WING_TOP_Y - 26,
            bottomY: geom.bottomY - SWIMLANE_GAP + 14,
            tiers: geom.tiers
          }));

      ctx.save();
      wingsList.forEach(({ geom, topY, bottomY, tiers }) => {
        if (bottomY < viewMinY || topY > viewMaxY) return;
        const drawTopY = Math.max(topY, viewMinY);
        const drawBotY = Math.min(bottomY, viewMaxY);
        tiers.forEach(t => {
          const cx = geom.colCenters[t];
          if (!Number.isFinite(cx) || cx < viewMinX || cx > viewMaxX) return;
          const isActiveCol = activeTierNum !== null && t === activeTierNum;
          ctx.setLineDash(isActiveCol ? [10, 6] : [7, 8]);
          ctx.lineWidth = isActiveCol ? 2.8 : 1.6;
          ctx.strokeStyle = isActiveCol
            ? activeTierAccent
            : (isLight ? 'rgba(15, 23, 42, 0.11)' : 'rgba(148, 163, 184, 0.12)');
          ctx.globalAlpha = isActiveCol ? 0.65 : (activeTierNum !== null ? 0.45 : 1.0);
          ctx.beginPath();
          ctx.moveTo(cx, drawTopY);
          ctx.lineTo(cx, drawBotY);
          ctx.stroke();
        });
      });
      ctx.restore();
    }

    // 2. Clade Swimlane Panels
    for (let i = 0; i < this.swimlanes.length; i++) {
      const lane = this.swimlanes[i];
      if (
        lane.x + lane.w < viewMinX ||
        lane.x > viewMaxX ||
        lane.y + lane.h < viewMinY ||
        lane.y > viewMaxY
      ) {
        continue;
      }

      const isFocusedLane = this.isIsolated || (!focusKey && this.activeClade === lane.clade);
      const dimLane = false;

      ctx.save();
      ctx.globalAlpha = dimLane ? 0.35 : 1.0;
      drawRoundRect(lane.x, lane.y, lane.w, lane.h, 12);
      ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.56)' : 'rgba(24, 28, 36, 0.62)';
      ctx.fill();

      ctx.lineWidth = isFocusedLane ? 2.4 : 1.5;
      ctx.strokeStyle = isFocusedLane
        ? lane.color
        : (isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(148, 163, 184, 0.18)');
      ctx.stroke();

      // Swimlane Header Band
      ctx.save();
      drawRoundRect(lane.x, lane.y, lane.w, lane.headerH, 12);
      ctx.clip();
      ctx.fillStyle = isLight ? 'rgba(226, 232, 240, 0.68)' : 'rgba(32, 37, 48, 0.78)';
      ctx.fillRect(lane.x, lane.y, lane.w, lane.headerH);
      ctx.fillStyle = lane.color;
      ctx.globalAlpha = dimLane ? 0.35 : 0.14;
      ctx.fillRect(lane.x, lane.y, lane.w, lane.headerH);
      ctx.restore();

      // Bottom hairline under swimlane header
      ctx.beginPath();
      ctx.moveTo(lane.x + 1, lane.y + lane.headerH);
      ctx.lineTo(lane.x + lane.w - 1, lane.y + lane.headerH);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.1)' : 'rgba(148, 163, 184, 0.14)';
      ctx.stroke();

      ctx.restore();
    }

    // 3. Orthogonal Primary Lineage Bus + Hybrid Cross-Links
    const casingWidths = { 2: 9.2, 3: 7.4, 4: 6.4, 5: 7.4, 6: 8.0 };
    const casingHiWidths = { 2: 12, 3: 10, 4: 9, 5: 10, 6: 10.6 };
    const primaryWidths = { 2: 4.8, 3: 3.6, 4: 3.0, 5: 3.6, 6: 4.0 };
    const primaryHiWidths = { 2: 7.0, 3: 5.6, 4: 4.8, 5: 5.6, 6: 6.0 };

    const normalCasingColor = isLight ? 'rgba(241, 245, 249, 0.88)' : '#141820';
    const highlightCasingColor = isLight ? 'rgba(255, 255, 255, 0.98)' : '#090b10';

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawArrowhead = (x, y, angle, color, size = 7.5) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-size * 1.35, -size * 0.65);
      ctx.lineTo(-size * 1.05, 0);
      ctx.lineTo(-size * 1.35, size * 0.65);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
    };

    const hasTierDimming = !hasSpotlight && activeTierNum !== null;

    const drawEdgePass = (onlyHighlighted) => {
      for (let i = 0; i < this.edgeElements.length; i++) {
        const edge = this.edgeElements[i];
        const isHi = Boolean(hasSpotlight && edge.highlighted);
        if (onlyHighlighted !== isHi) continue;

        if (
          edge.maxX < viewMinX ||
          edge.minX > viewMaxX ||
          edge.maxY < viewMinY ||
          edge.minY > viewMaxY
        ) {
          continue;
        }

        const touchesActiveTier = hasTierDimming && (
          this.positions[edge.from]?.tier === activeTierNum ||
          this.positions[edge.to]?.tier === activeTierNum
        );

        if (!edge.isPrimary) {
          // Hide secondary hybrid lines at rest unless toggle is ON or edge is highlighted by spotlight
          if (!this.showAllHybrids && !isHi) continue;

          ctx.globalAlpha = isHi
            ? 0.96
            : (hasSpotlight
              ? 0.1
              : (hasTierDimming ? (touchesActiveTier ? 0.38 : 0.08) : (isLight ? 0.5 : 0.42)));
          ctx.setLineDash(isHi ? [9, 5] : [6, 6]);
          ctx.lineWidth = isHi ? 3.2 : 2.0;
          ctx.strokeStyle = isHi ? edge.bright : edge.color;
          ctx.stroke(edge.path2d);
          ctx.setLineDash([]);

          if (isHi && Number.isFinite(edge.endX) && Number.isFinite(edge.endY)) {
            drawArrowhead(edge.endX, edge.endY, edge.endAngle, edge.bright, 7.5);
          }
          continue;
        }

        ctx.setLineDash([]);
        const baseCasingAlpha = hasSpotlight
          ? 0.14
          : (hasTierDimming ? (touchesActiveTier ? 0.48 : 0.14) : 1.0);
        const baseStrokeAlpha = hasSpotlight
          ? 0.14
          : (hasTierDimming ? (touchesActiveTier ? 0.45 : 0.12) : 0.92);
        ctx.globalAlpha = isHi ? 1.0 : baseCasingAlpha;
        ctx.lineWidth = (isHi ? casingHiWidths[edge.tier] : casingWidths[edge.tier]) || 7;
        ctx.strokeStyle = isHi ? highlightCasingColor : normalCasingColor;
        ctx.stroke(edge.path2d);

        ctx.globalAlpha = isHi ? 1.0 : baseStrokeAlpha;
        ctx.lineWidth = (isHi ? primaryHiWidths[edge.tier] : primaryWidths[edge.tier]) || 3.4;
        ctx.strokeStyle = isHi ? edge.bright : edge.color;
        ctx.stroke(edge.path2d);
      }
    };

    drawEdgePass(false);
    if (hasSpotlight) {
      drawEdgePass(true);
    }

    ctx.restore();
  }

  renderTree({ deferVisibleUpdate = false } = {}) {
    if (!this.stage || !this.nodesLayer) return;

    const { fillColor, strokeColor } = this.getActiveColors();
    this.activeFillColor = fillColor;
    this.activeStrokeColor = strokeColor;
    const chassisCount = Object.keys(CONFIG.CHASSIS).length;
    const collapseSig = Array.from(this.collapsedNodes).sort().join(',');
    const signature = `${serializeFillKey(fillColor)}|${strokeColor}|${chassisCount}|${this.activeClade}|${collapseSig}|${this.currentTankKey || ''}`;

    if (this.tierBar && this.tierFilterButtons.size === 0) {
      this.renderTierBar();
    }
    this.syncHybridToggleButton();

    if (this.renderedTreeSignature === signature && this.orderedKeys.length > 0) {
      if (this.cladeBar && this.cladeFilterButtons.size === 0) {
        this.renderCladeBar();
      }
      this.syncTierButtons();
      this.syncCollapseAllButton();
      this.applySpotlight();
      this.updateBreadcrumb();
      if (!deferVisibleUpdate) {
        this.updateVisibleDom();
        this.drawMinimap();
      }
      return;
    }

    const layout = buildTreeLayout(this.activeClade, this.collapsedNodes);
    this.positions = layout.positions;
    this.edges = layout.edges;
    this.childrenMap = layout.childrenMap;
    this.parentsMap = layout.parentsMap;
    this.allParentsMap = layout.allParentsMap;
    this.allChildrenMap = layout.allChildrenMap;
    this.allNodeClades = layout.allNodeClades;
    this.primaryParentMap = layout.primaryParentMap;
    this.cladeCounts = layout.cladeCounts;
    this.cladeSubBranches = layout.cladeSubBranches;
    this.collapsibleKeys = layout.collapsibleKeys;
    this.swimlanes = layout.swimlanes;
    this.wings = layout.wings;
    this.rootX = layout.rootX;
    this.isIsolated = layout.isIsolated;
    this.leftBottomY = layout.leftBottomY;
    this.rightBottomY = layout.rightBottomY;
    this.orderedKeys = layout.orderedKeys;
    this.worldWidth = layout.worldWidth;
    this.worldHeight = layout.worldHeight;

    if (this.cladeBar && this.cladeFilterButtons.size === 0) {
      this.renderCladeBar();
    }

    this.stage.style.width = `${this.worldWidth}px`;
    this.stage.style.height = `${this.worldHeight}px`;

    this.nodesLayer.textContent = '';
    this.nodeElements.clear();
    this.mountedNodeKeys.clear();
    this.edgeElements = [];
    this.tierHeaderElements = [];
    this.tierHeaderMeta = [];
    this.swimlaneHeaderMeta = [];

    // 1. Tier Column Headers & Origin Banner (mounted lazily only when in viewport)
    layout.topColHeaders.forEach(({ x, y, tier, label, isOrigin }) => {
      const colTag = document.createElement('button');
      colTag.type = 'button';
      colTag.className = isOrigin ? 'evo-origin-header' : `evo-tier-col-header tier-${tier}`;
      colTag.dataset.tier = String(tier);
      colTag.setAttribute('aria-pressed', 'false');
      colTag.title = `Filter Tier ${tier} tanks`;
      colTag.style.left = `${x}px`;
      colTag.style.top = `${y}px`;
      colTag.textContent = label;
      colTag.addEventListener('pointerdown', (e) => e.stopPropagation());
      colTag.addEventListener('click', (e) => {
        e.stopPropagation();
        this.setTierFilter(this.activeTier === tier ? 'all' : tier, true);
      });
      this.tierHeaderElements.push(colTag);
      this.tierHeaderMeta.push({
        el: colTag,
        minX: x - 120,
        maxX: x + 120,
        minY: y - 28,
        maxY: y + 28,
        mounted: false
      });
    });

    // 2. Swimlane Header Titles & Counts (mounted lazily only when in viewport)
    this.swimlanes.forEach(lane => {
      const hdr = document.createElement('button');
      hdr.type = 'button';
      hdr.className = 'evo-swimlane-header';
      const hx = lane.x + 16;
      const hy = lane.y + lane.headerH / 2;
      hdr.style.left = `${hx}px`;
      hdr.style.top = `${hy}px`;
      hdr.style.setProperty('--evo-clade-color', lane.color);
      const backLabel = this.isIsolated ? ' · All Branches' : ' · Focus Branch';
      hdr.innerHTML = `
        <span class="evo-swimlane-swatch" style="background:${lane.color}"></span>
        <span class="evo-swimlane-title">${lane.label}</span>
        <span class="evo-swimlane-count">${lane.count} Tanks${backLabel}</span>
      `;
      hdr.addEventListener('pointerdown', (e) => e.stopPropagation());
      hdr.addEventListener('click', (e) => {
        e.stopPropagation();
        this.setCladeFilter(this.activeClade === lane.clade ? 'all' : lane.clade, true);
      });
      this.swimlaneHeaderMeta.push({
        el: hdr,
        minX: lane.x,
        maxX: lane.x + Math.min(lane.w, 420),
        minY: lane.y,
        maxY: lane.y + lane.headerH,
        mounted: false
      });
    });

    // 3. Cache Path2D Branch Curves with precomputed world AABBs (Secondary underneath Primary)
    const orderedEdges = [
      ...this.edges.filter(e => !e.isPrimary),
      ...this.edges.filter(e => e.isPrimary)
    ];

    orderedEdges.forEach(edge => {
      const fromPos = this.positions[edge.from];
      const toPos = this.positions[edge.to];
      if (!fromPos || !toPos) return;

      if (edge.isPrimary) {
        const wingGeom = this.wings.isolated
          ? this.wings.isolated
          : (this.wings.byName?.[toPos.wing] || this.wings.columns?.[0]);
        const bus = createOrthogonalBusPath(fromPos, toPos, wingGeom);
        this.edgeElements.push({
          from: edge.from,
          to: edge.to,
          clade: edge.clade,
          tier: toPos.tier,
          color: edge.color,
          bright: edge.bright,
          isPrimary: true,
          path2d: new Path2D(bus.d),
          minX: bus.minX,
          maxX: bus.maxX,
          minY: bus.minY,
          maxY: bus.maxY,
          highlighted: false
        });
      } else {
        const arc = createHybridArcPath(fromPos, toPos);
        this.edgeElements.push({
          from: edge.from,
          to: edge.to,
          clade: edge.clade,
          tier: toPos.tier,
          color: edge.color,
          bright: edge.bright,
          isPrimary: false,
          path2d: new Path2D(arc.d),
          endX: arc.endX,
          endY: arc.endY,
          endAngle: arc.endAngle,
          minX: arc.minX,
          maxX: arc.maxX,
          minY: arc.minY,
          maxY: arc.maxY,
          highlighted: false
        });
      }
    });

    this.renderedTreeSignature = signature;

    this.syncCladeButtons();
    this.syncTierButtons();
    this.syncCollapseAllButton();
    this.applySpotlight();
    this.updateBreadcrumb();
    if (!deferVisibleUpdate) {
      this.updateVisibleDom();
      this.drawMinimap();
    }
    this.updatePreviewWindow(false);
  }

  selectTank(chassisKey, { forceSelect = false, centerNode = false, zoomToReadable = false, fromExplorer = false } = {}) {
    const prevKey = this.selectedKey;
    if (!chassisKey) {
      this.selectedKey = null;
    } else if (chassisKey === this.selectedKey && !forceSelect) {
      this.selectedKey = null;
    } else if (CONFIG.CHASSIS[chassisKey]) {
      this.selectedKey = chassisKey;
    } else {
      this.selectedKey = null;
    }

    this.applySpotlight();
    this.updateBreadcrumb();
    const showingOverlay = this.isShowingExplorerOverlay();
    if (showingOverlay) {
      if (!fromExplorer) {
        this.syncExplorerSelection();
      }
    } else {
      this.updateVisibleDom();
      this.drawMinimap();
    }
    this.updatePreviewWindow(prevKey !== this.selectedKey);

    if (this.selectedKey && !showingOverlay) {
      if (centerNode) {
        this.centerOnNode(this.selectedKey, zoomToReadable);
      } else {
        this.ensureSelectedNodeVisible(this.selectedKey);
      }
    }
  }

  centerOnNode(chassisKey, zoomToReadable = false) {
    const pos = this.positions?.[chassisKey];
    if (!pos || !this.viewport) return;

    const vw = this.viewport.clientWidth || window.innerWidth;
    const vh = this.viewport.clientHeight || window.innerHeight;
    const targetZoom = zoomToReadable ? Math.max(this.zoom, 0.92) : this.zoom;

    let safeCenterX = vw / 2;
    let safeCenterY = vh / 2;
    if (window.innerWidth > 820 && this.previewPane) {
      const paneWidth = this.previewPane.offsetWidth || Math.min(430, Math.max(320, vw * 0.34));
      safeCenterX = (vw - paneWidth) / 2;
    } else if (this.previewPane) {
      const paneHeight = this.previewPane.offsetHeight || 160;
      safeCenterY = (vh + paneHeight) / 2;
    }

    const targetPanX = safeCenterX - pos.x * targetZoom;
    const targetPanY = safeCenterY - pos.y * targetZoom;
    this.animateCamera(targetPanX, targetPanY, targetZoom);
  }

  animateCamera(targetPanX, targetPanY, targetZoom, durationMs = 240) {
    if (this.reducedMotion) {
      this.panX = targetPanX;
      this.panY = targetPanY;
      this.zoom = targetZoom;
      this.applyTransform();
      return;
    }
    this.cameraAnim = {
      startTime: performance.now(),
      duration: durationMs,
      fromPanX: this.panX,
      fromPanY: this.panY,
      fromZoom: this.zoom,
      toPanX: targetPanX,
      toPanY: targetPanY,
      toZoom: targetZoom
    };
  }

  updatePreviewWindow(isNewSelection = false) {
    if (!this.previewPane) return;

    if (!this.selectedKey || !CONFIG.CHASSIS[this.selectedKey]) {
      this.previewPane.classList.remove('is-open');
      this.previewPane.setAttribute('aria-hidden', 'true');
      return;
    }

    const cfg = CONFIG.CHASSIS[this.selectedKey];
    const displayTier = getDisplayTier(cfg);
    const reqLevel = cfg.reqLevel || 1;
    const parentKeys = (this.allParentsMap[this.selectedKey] || this.parentsMap[this.selectedKey] || []).filter(k => CONFIG.CHASSIS[k]);
    const childKeys = (this.allChildrenMap[this.selectedKey] || this.childrenMap[this.selectedKey] || []).filter(k => CONFIG.CHASSIS[k]);

    if (this.previewName) {
      this.previewName.textContent = cfg.name || this.selectedKey;
    }

    if (this.previewMeta) {
      const tierMeta = `Tier ${displayTier} · Level ${reqLevel}`;
      this.previewMeta.textContent = parentKeys.length > 0
        ? `${tierMeta} · Evolves from ${parentKeys.map(k => CONFIG.CHASSIS[k].name).join(' / ')}`
        : `${tierMeta} · Starter Chassis`;
    }

    if (this.previewTier) {
      this.previewTier.textContent = `Tier ${displayTier}`;
    }

    if (this.previewLevel) {
      this.previewLevel.textContent = `Level ${reqLevel}`;
    }

    if (this.previewFrom) {
      if (parentKeys.length > 0) {
        this.previewFrom.innerHTML = parentKeys.map(parentKey => {
          const parentName = CONFIG.CHASSIS[parentKey]?.name || parentKey;
          return `<button type="button" class="evo-from-link-btn" data-chassis="${parentKey}" title="Inspect ${parentName}">${parentName}</button>`;
        }).join('');
      } else {
        this.previewFrom.innerHTML = '<span class="evo-from-base">Starter Chassis (Base)</span>';
      }
    }

    if (this.previewInto) {
      if (childKeys.length > 0) {
        this.previewInto.innerHTML = childKeys.map(childKey => {
          const childName = CONFIG.CHASSIS[childKey]?.name || childKey;
          return `<button type="button" class="evo-from-link-btn is-child" data-chassis="${childKey}" title="Inspect ${childName}">${childName}</button>`;
        }).join('');
      } else {
        this.previewInto.innerHTML = '<span class="evo-from-base">Apex / Final Evolution</span>';
      }
    }

    if (this.previewDesc) {
      const dossier = cfg.dossier;
      if (dossier && (dossier.creation || dossier.howItWorks || dossier.fieldUse)) {
        this.previewDesc.textContent = '';
        const paragraphs = [
          dossier.creation,
          dossier.howItWorks,
          dossier.fieldUse
        ].filter(Boolean);
        paragraphs.forEach((text) => {
          const block = document.createElement('span');
          block.className = 'tank-dossier-block';
          block.textContent = text;
          this.previewDesc.appendChild(block);
        });
      } else {
        this.previewDesc.textContent = cfg.desc || 'Combat tank chassis.';
      }
      if (!isTankLoreLoaded()) {
        const keyAtRequest = this.selectedKey;
        ensureTankLoreLoaded().then(() => {
          if (this.modalOpen && this.selectedKey === keyAtRequest) {
            this.updatePreviewWindow(false);
          }
        });
      }
    }
    if (isNewSelection && this.previewScroll) {
      this.previewScroll.scrollTop = 0;
    }

    this.previewPane.classList.add('is-open');
    this.previewPane.setAttribute('aria-hidden', 'false');

    this.syncSlantGeometry();
    this.resizeCanvas();
    this.drawPreviewTank();

    if (isNewSelection && !this.reducedMotion && this.previewStage) {
      this.previewStage.classList.remove('is-switching');
      void this.previewStage.offsetWidth;
      this.previewStage.classList.add('is-switching');
    }
  }

  ensureSelectedNodeVisible(chassisKey) {
    const pos = this.positions?.[chassisKey];
    if (!pos || !this.viewport || !this.previewPane) return;

    const vw = this.viewport.clientWidth || window.innerWidth;
    const vh = this.viewport.clientHeight || window.innerHeight;
    const screenX = pos.x * this.zoom + this.panX;
    const screenY = pos.y * this.zoom + this.panY;
    const halfW = (pos.cardW / 2) * this.zoom + 24;
    const halfH = (pos.cardH / 2) * this.zoom + 24;

    let nextPanX = this.panX;
    let nextPanY = this.panY;
    let changed = false;

    if (window.innerWidth > 820) {
      const paneWidth = this.previewPane.offsetWidth || Math.min(430, Math.max(320, vw * 0.34));
      const safeRight = vw - paneWidth - halfW;
      if (screenX > safeRight) {
        nextPanX -= (screenX - safeRight);
        changed = true;
      } else if (screenX < halfW) {
        nextPanX += (halfW - screenX);
        changed = true;
      }
      if (screenY < halfH + 64) {
        nextPanY += (halfH + 64 - screenY);
        changed = true;
      } else if (screenY > vh - halfH) {
        nextPanY -= (screenY - (vh - halfH));
        changed = true;
      }
    } else {
      const paneHeight = this.previewPane.offsetHeight || 160;
      const safeTop = paneHeight + halfH;
      if (screenY < safeTop) {
        nextPanY += (safeTop - screenY);
        changed = true;
      } else if (screenY > vh - halfH) {
        nextPanY -= (screenY - (vh - halfH));
        changed = true;
      }
      if (screenX < halfW) {
        nextPanX += (halfW - screenX);
        changed = true;
      } else if (screenX > vw - halfW) {
        nextPanX -= (screenX - (vw - halfW));
        changed = true;
      }
    }

    if (changed) {
      this.animateCamera(nextPanX, nextPanY, this.zoom, 220);
    }
  }

  resizeCanvas() {
    if (!this.previewCanvas || !this.previewStage) return;
    const canvasRect = this.previewCanvas.getBoundingClientRect();
    const cssW = Math.max(80, Math.round(this.previewCanvas.clientWidth || canvasRect.width || this.previewStage.clientWidth || 300));
    const cssH = Math.max(80, Math.round(this.previewCanvas.clientHeight || canvasRect.height || this.previewStage.clientHeight || 220));
    const dpr = getResponsiveCanvasDpr(cssW, cssH);

    if (
      this.previewCanvas.width !== Math.round(cssW * dpr) ||
      this.previewCanvas.height !== Math.round(cssH * dpr)
    ) {
      this.previewCanvas.width = Math.round(cssW * dpr);
      this.previewCanvas.height = Math.round(cssH * dpr);
    }

    this.cssWidth = cssW;
    this.cssHeight = cssH;
    this.dpr = dpr;
  }

  computeTankLayout(w, h, chassis) {
    const cx = w * 0.52;
    const cy = h * 0.5;
    const playerR = CONFIG.PLAYER.radius || 25;
    const bodyMult = chassis.radiusMultiplier || 1.0;
    let maxUnitExtent = bodyMult;

    const armorLayers = getOuterArmorLayers(chassis);
    for (let i = 0; i < armorLayers.length; i++) {
      maxUnitExtent = Math.max(maxUnitExtent, bodyMult * (armorLayers[i].radiusMultiplier || 1.4));
    }
    const orbitShields = getAllOrbitShields(chassis);
    for (let i = 0; i < orbitShields.length; i++) {
      const s = orbitShields[i];
      maxUnitExtent = Math.max(maxUnitExtent, bodyMult * ((s.ringRadiusMultiplier ?? 1.88) + (s.nodeRadiusMultiplier ?? 0.50)));
    }
    if (Array.isArray(chassis.customParts)) {
      for (let i = 0; i < chassis.customParts.length; i++) {
        const p = chassis.customParts[i];
        if (!p) continue;
        const reachUnit = ((Math.hypot(p.offsetX || 0, p.offsetY || 0) + (p.radius || 15)) / playerR) * bodyMult;
        maxUnitExtent = Math.max(maxUnitExtent, reachUnit);
      }
    }

    if (chassis.turrets && chassis.turrets.length > 0) {
      chassis.turrets.forEach(turret => {
        const bxUnit = ((turret.xOffset || 0) / playerR) * bodyMult;
        const mountRUnit = turret.isAutoTurret ? (((turret.mountRadius || 11) / playerR) * bodyMult) : 0;
        const lenUnit = Math.max((((turret.barrelXOffset || 0) + (turret.length || 48)) / playerR) * bodyMult, mountRUnit);
        const yUnit = (Math.abs((turret.yOffset || 0) + (turret.barrelYOffset || 0)) / playerR) * bodyMult;
        const halfWidthUnit = (Math.max(turret.width || 20, turret.frontWidth || turret.width || 20, turret.isAutoTurret ? (turret.mountRadius || 11) * 2 : 0) / (2 * playerR)) * bodyMult;
        const reach = Math.hypot(bxUnit + lenUnit, yUnit + halfWidthUnit);
        maxUnitExtent = Math.max(maxUnitExtent, reach);
      });
    }

    const pad = Math.min(w, h) * 0.1;
    const safeRadius = Math.max(30, Math.min(cx - pad, w - cx - pad, cy - pad, h - cy - pad));
    const maxBase = Math.min(w, h) * 0.25;
    const baseRadius = Math.max(20, Math.min(safeRadius / (maxUnitExtent + 0.14), maxBase));

    return { cx, cy, baseRadius, playerR };
  }

  drawPreviewTank() {
    if (!this.ctx || !this.previewCanvas || !this.selectedKey) return;
    const chassis = CONFIG.CHASSIS[this.selectedKey];
    if (!chassis) return;

    const ctx = this.ctx;
    const dpr = this.dpr || 1;
    const w = this.cssWidth || 320;
    const h = this.cssHeight || 240;
    const { fillColor, strokeColor } = this.getActiveColors();

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const { cx, cy, baseRadius, playerR } = this.computeTankLayout(w, h, chassis);
    const bodyMult = chassis.radiusMultiplier || 1.0;
    const radius = baseRadius * bodyMult;
    const scale = (baseRadius / playerR) * bodyMult;
    const strokeWidth = Math.max(3.2, Math.round(radius * 0.088));

    ctx.translate(cx, cy);

    const customModel = getCustomChassisModel(chassis);
    if (customModel === 'gustav') {
      const gRadius = Math.min(w, h) * 0.148;
      const sway = Math.sin(this.spinAngle * 1.4) * 0.45;
      drawGustavChassis(ctx, 0, 0, gRadius, this.tankAngle, fillColor, strokeColor, {
        centerVisual: true,
        trackOffsetL: this.spinAngle * 20,
        trackOffsetR: this.spinAngle * 20,
        leftTurretAngle: this.tankAngle - Math.PI * 0.5 + sway,
        rightTurretAngle: this.tankAngle + Math.PI * 0.5 - sway,
        rearLeftTurretAngle: this.tankAngle - Math.PI * 0.5 + sway,
        rearRightTurretAngle: this.tankAngle + Math.PI * 0.5 - sway,
        strokeWidth: Math.max(1.8, gRadius * 0.068)
      });
      ctx.restore();
      return;
    }

    if (customModel === 'panzer3') {
      const pRadius = Math.min(w, h) * 0.21;
      const hullPreviewAngle = Math.PI * 0.84;
      drawPanzer3Chassis(ctx, 0, 0, pRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, pRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (customModel === 'sherman') {
      const sRadius = Math.min(w, h) * 0.21;
      const hullPreviewAngle = Math.PI * 0.84;
      drawShermanChassis(ctx, 0, 0, sRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, sRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (customModel === 't34') {
      const tRadius = Math.min(w, h) * 0.202;
      const hullPreviewAngle = Math.PI * 0.84;
      drawT34Chassis(ctx, 0, 0, tRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, tRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (customModel === 'kv1') {
      const kRadius = Math.min(w, h) * 0.205;
      const hullPreviewAngle = Math.PI * 0.84;
      drawKv1Chassis(ctx, 0, 0, kRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, kRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (customModel === 'pershing') {
      const pRadius = Math.min(w, h) * 0.195;
      const hullPreviewAngle = Math.PI * 0.84;
      drawPershingChassis(ctx, 0, 0, pRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, pRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (customModel === 'pz38t') {
      const pRadius = Math.min(w, h) * 0.215;
      const hullPreviewAngle = Math.PI * 0.84;
      drawPz38tChassis(ctx, 0, 0, pRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, pRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (customModel === 'bt7') {
      const bRadius = Math.min(w, h) * 0.21;
      const hullPreviewAngle = Math.PI * 0.84;
      drawBt7Chassis(ctx, 0, 0, bRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, bRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (customModel === 'm3stuart') {
      const sRadius = Math.min(w, h) * 0.215;
      const hullPreviewAngle = Math.PI * 0.84;
      drawM3StuartChassis(ctx, 0, 0, sRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, sRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (customModel === 'crusader') {
      const cRadius = Math.min(w, h) * 0.205;
      const hullPreviewAngle = Math.PI * 0.84;
      drawCrusaderChassis(ctx, 0, 0, cRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, cRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (customModel === 'cromwell') {
      const cRadius = Math.min(w, h) * 0.198;
      const hullPreviewAngle = Math.PI * 0.84;
      drawCromwellChassis(ctx, 0, 0, cRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, cRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (customModel === 'churchill') {
      const chRadius = Math.min(w, h) * 0.186;
      const hullPreviewAngle = Math.PI * 0.84;
      drawChurchillChassis(ctx, 0, 0, chRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, chRadius * 0.065),
        trackOffsetL: this.spinAngle * 18,
        trackOffsetR: this.spinAngle * 18
      });
      ctx.restore();
      return;
    }

    if (customModel === 'blackprince') {
      const bpRadius = Math.min(w, h) * 0.172;
      const hullPreviewAngle = Math.PI * 0.84;
      drawBlackPrinceChassis(ctx, 0, 0, bpRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, bpRadius * 0.065),
        trackOffsetL: this.spinAngle * 16,
        trackOffsetR: this.spinAngle * 16
      });
      ctx.restore();
      return;
    }

    if (customModel === 'hago') {
      const hRadius = Math.min(w, h) * 0.218;
      const hullPreviewAngle = Math.PI * 0.84;
      drawHaGoChassis(ctx, 0, 0, hRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, hRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (customModel === 'chiha') {
      const cRadius = Math.min(w, h) * 0.195;
      const hullPreviewAngle = Math.PI * 0.84;
      drawChiHaChassis(ctx, 0, 0, cRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, cRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (customModel === 'chinu') {
      const cRadius = Math.min(w, h) * 0.188;
      const hullPreviewAngle = Math.PI * 0.84;
      drawChiNuChassis(ctx, 0, 0, cRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, cRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (customModel === 'chiri') {
      const cRadius = Math.min(w, h) * 0.175;
      const hullPreviewAngle = Math.PI * 0.84;
      drawChiRiChassis(ctx, 0, 0, cRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, cRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (customModel === 'vickers') {
      const vRadius = Math.min(w, h) * 0.22;
      const hullPreviewAngle = Math.PI * 0.84;
      drawVickersChassis(ctx, 0, 0, vRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, vRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (customModel === 'herrscher') {
      const hRadius = Math.min(w, h) * 0.19;
      const hullPreviewAngle = Math.PI * 0.84;
      drawHerrscherChassis(ctx, 0, 0, hRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, hRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (customModel === 't28') {
      const tRadius = Math.min(w, h) * 0.17;
      drawT28Chassis(ctx, 0, 0, tRadius, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, tRadius * 0.064),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (customModel === 'is2') {
      const iRadius = Math.min(w, h) * 0.185;
      const hullPreviewAngle = Math.PI * 0.84;
      drawIs2Chassis(ctx, 0, 0, iRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, iRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    if (chassis.realTankPhysics) {
      const rtRadius = Math.min(w, h) * 0.21;
      const hullPreviewAngle = Math.PI * 0.84;
      drawRealTankChassis(ctx, 0, 0, rtRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.0, rtRadius * 0.065),
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22
      });
      ctx.restore();
      return;
    }

    const effBodyFill = chassis.customBodyColor || fillColor;
    const effBodyStroke = chassis.customBodyColor
      ? (chassis.customBodyStroke || computeStrokeColor(chassis.customBodyColor))
      : strokeColor;
    const evoOrbitShields = getAllOrbitShields(chassis);
    for (let i = 0; i < evoOrbitShields.length; i++) {
      drawPreviewOrbitShieldRing(ctx, radius, evoOrbitShields[i]);
    }

    const armorLayers = getOuterArmorLayers(chassis);
    for (let i = 0; i < armorLayers.length; i++) {
      const layer = armorLayers[i];
      const outerRadius = radius * (layer.radiusMultiplier || 1.55);
      const innerRadius = layer.innerRadiusMultiplier ? radius * layer.innerRadiusMultiplier : 0;
      const layerAngle = (layer.initialAngle || 0) + this.spinAngle * ((layer.spinSpeed ?? 2.2) / 4);
      drawPreviewPolygon(
        ctx, 0, 0, outerRadius,
        layer.sides ?? 6,
        layerAngle,
        layer.color || '#343444',
        layer.stroke || '#20202c',
        strokeWidth,
        innerRadius,
        layer.shape || null
      );
    }

    const customPartsList = Array.isArray(chassis.customParts) ? chassis.customParts : [];
    for (let i = 0; i < customPartsList.length; i++) {
      if ((customPartsList[i].layer ?? 1) <= 0) {
        drawPreviewCustomPart(ctx, customPartsList[i], scale, this.tankAngle, effBodyFill, effBodyStroke, strokeWidth * 0.85, { spinTime: this.spinAngle });
      }
    }

    const drawTurret = (turret, rotaryYOffset = null, rotaryDepth = undefined) => {
      ctx.save();
      ctx.rotate(this.tankAngle + (turret.angleOffset || 0));

      const bx = (turret.xOffset || 0) * scale;
      const bX = ((turret.xOffset || 0) + (turret.barrelXOffset || 0)) * scale;
      const backWidth = turret.width * scale;
      const frontWidth = (turret.frontWidth || turret.width) * scale;
      const halfBack = backWidth / 2;
      const halfFront = frontWidth / 2;
      const tLen = turret.length * scale;
      const baseY = rotaryYOffset !== null ? rotaryYOffset : (turret.yOffset || 0);
      const tY = baseY * scale;
      const bY = (baseY + (turret.barrelYOffset || 0)) * scale;

      const rawFill = turret.sameColorAsBody ? effBodyFill : (turret.fillColor || '#999999');
      const rawStroke = turret.sameColorAsBody ? effBodyStroke : (turret.strokeColor || '#666666');
      const shaded = (rotaryDepth !== undefined)
        ? getRotaryBarrelColors(rotaryDepth, rawFill, rawStroke)
        : { fill: rawFill, stroke: rawStroke };
      const tFill = shaded.fill;
      const tStroke = shaded.stroke;
      const tStrokeW = turret.strokeWidth !== undefined ? strokeWidth * 0.9 * (turret.strokeWidth / 3.5) : strokeWidth * 0.9;

      ctx.fillStyle = tFill;
      ctx.strokeStyle = tStroke;
      ctx.lineWidth = tStrokeW;

      if (!turret.isAutoTurret || ((turret.length || 0) > 0 && (turret.width || 0) > 0)) {
        ctx.beginPath();
        if (Array.isArray(turret.vertices) && turret.vertices.length >= 3) {
          for (let i = 0; i < turret.vertices.length; i++) {
            const vx = bX + (turret.vertices[i][0] ?? turret.vertices[i].x ?? 0) * scale;
            const vy = bY + (turret.vertices[i][1] ?? turret.vertices[i].y ?? 0) * scale;
            if (i === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
        } else {
          ctx.moveTo(bX, bY - halfBack);
          ctx.lineTo(bX + tLen, bY - halfFront);
          ctx.lineTo(bX + tLen, bY + halfFront);
          ctx.lineTo(bX, bY + halfBack);
        }
        ctx.closePath();

        ctx.fill();
        if (turret.rotaryDrum && chassis.rotaryBarrel && !Array.isArray(turret.vertices)) {
          drawRotaryDrumSeams(ctx, bX, bY, tLen, halfBack, halfFront, chassis.rotaryBarrel, this.spinAngle * 3.5, tStroke, tStrokeW);
        }
        ctx.lineJoin = turret.lineJoin || 'round';
        ctx.stroke();
      }

      if (turret.isAutoTurret && !turret.hideMount) {
        const mountR = (turret.mountRadius || 11) * scale;
        const mFill = turret.mountSameColorAsBody ? effBodyFill : (turret.mountFillColor || tFill);
        const mStroke = turret.mountSameColorAsBody ? effBodyStroke : (turret.mountStrokeColor || tStroke);
        ctx.beginPath();
        ctx.arc(bx, tY, mountR, 0, Math.PI * 2);
        ctx.fillStyle = mFill;
        ctx.fill();
        ctx.lineWidth = tStrokeW * 0.94;
        ctx.strokeStyle = mStroke;
        ctx.stroke();
      }

      ctx.restore();
    };

    const previewParts = chassis.rotaryBarrel
      ? getDynamicTankRenderParts(chassis, null, this.spinAngle * 3.5)
      : getTankRenderParts(chassis);
    previewParts.forEach(part => {
      if (part.type === 'body') {
        const bodySides = chassis.sides || 0;
        const bodyStarRatio = (bodySides === 3) ? 0.28 : ((bodySides === 4) ? 0.36 : 0.45);
        const bodyInnerR = (chassis.bodyIsStar && bodySides >= 3) ? radius * bodyStarRatio : 0;
        drawPreviewPolygon(
          ctx, 0, 0, radius,
          bodySides,
          this.tankAngle + (chassis.bodyAngleOffset || 0),
          effBodyFill,
          effBodyStroke,
          strokeWidth,
          bodyInnerR
        );
        if (chassis.bodyEmblem) {
          drawPreviewBodyEmblem(ctx, 0, 0, radius, this.tankAngle, chassis.bodyEmblem, strokeWidth * 0.9, this.spinAngle);
        }
      } else {
        drawTurret(part.turret, part.rotaryYOffset ?? null, part.rotaryDepth);
      }
    });

    for (let i = 0; i < customPartsList.length; i++) {
      if ((customPartsList[i].layer ?? 1) > 0) {
        drawPreviewCustomPart(ctx, customPartsList[i], scale, this.tankAngle, effBodyFill, effBodyStroke, strokeWidth * 0.85, { spinTime: this.spinAngle });
      }
    }

    for (let i = 0; i < evoOrbitShields.length; i++) {
      const os = evoOrbitShields[i];
      const orbitOffset = this.spinAngle * ((os.spinSpeed ?? 0.65) / 2.2);
      drawPreviewOrbitShieldNodes(ctx, radius, orbitOffset, os, strokeWidth * 0.9);
    }

    ctx.restore();
  }

  updateLoop(dt) {
    if (!this.modalOpen) return;

    if (this.cameraAnim) {
      const a = this.cameraAnim;
      const t = Math.min(1, (performance.now() - a.startTime) / a.duration);
      const ease = 1 - Math.pow(1 - t, 3);
      this.panX = a.fromPanX + (a.toPanX - a.fromPanX) * ease;
      this.panY = a.fromPanY + (a.toPanY - a.fromPanY) * ease;
      this.zoom = a.fromZoom + (a.toZoom - a.fromZoom) * ease;
      this.applyTransform();
      if (t >= 1) this.cameraAnim = null;
    }

    this.swayTime += dt;
    this.spinAngle += dt * 0.9;

    const lerp = 1 - Math.exp(-10 * dt);
    this.curNx += (this.targetNx - this.curNx) * lerp;
    this.curNy += (this.targetNy - this.curNy) * lerp;

    const swayCfg = CONFIG.CAMERA?.menuSway || {};

    if (!this.reducedMotion) {
      const swayNx = Math.sin(this.swayTime * (swayCfg.speedX ?? 0.72)) * (swayCfg.amplitudeX ?? 0.28);
      const swayNy = Math.cos(this.swayTime * (swayCfg.speedY ?? 0.56)) * (swayCfg.amplitudeY ?? 0.22);
      const effNx = this.curNx + swayNx;
      const effNy = this.curNy + swayNy;

      const showingOverlay = this.isShowingExplorerOverlay();
      const isCompact = window.innerWidth <= 900;
      const allowParallax = !isCompact;

      if (this.headerLeft) {
        this.headerLeft.style.transform = allowParallax
          ? `translate3d(${(-effNx * 4).toFixed(2)}px, ${(-effNy * 3).toFixed(2)}px, 0)`
          : '';
      }
      if (this.headerRight) {
        this.headerRight.style.transform = allowParallax
          ? `translate3d(${(-effNx * 4).toFixed(2)}px, ${(-effNy * 3).toFixed(2)}px, 0)`
          : '';
      }
      if (this.workspaceBar) {
        if (allowParallax) {
          this.workspaceBar.style.setProperty('--evo-bar-x', `${(-effNx * 4.5).toFixed(2)}px`);
          this.workspaceBar.style.setProperty('--evo-bar-y', `${(-effNy * 2.5).toFixed(2)}px`);
        } else {
          this.workspaceBar.style.removeProperty('--evo-bar-x');
          this.workspaceBar.style.removeProperty('--evo-bar-y');
        }
      }
      if (this.previewInfo) {
        this.previewInfo.style.transform = isCompact
          ? ''
          : `perspective(920px) translate3d(${(-effNx * 6).toFixed(2)}px, ${(-effNy * 4.5).toFixed(2)}px, 0) rotateY(${(-5 + effNx * 1.8).toFixed(2)}deg) rotateX(${(1 - effNy * 1.4).toFixed(2)}deg)`;
      }

      if (allowParallax && showingOverlay && this.explorerView) {
        this.explorerView.style.setProperty('--evo-px', `${(effNx * 9).toFixed(2)}px`);
        this.explorerView.style.setProperty('--evo-py', `${(effNy * 6.5).toFixed(2)}px`);
        this.explorerView.style.setProperty('--evo-bg-x', `${(-effNx * 28).toFixed(1)}px`);
        this.explorerView.style.setProperty('--evo-bg-y', `${(-effNy * 20).toFixed(1)}px`);
      } else if (this.explorerView) {
        this.explorerView.style.removeProperty('--evo-px');
        this.explorerView.style.removeProperty('--evo-py');
        this.explorerView.style.removeProperty('--evo-bg-x');
        this.explorerView.style.removeProperty('--evo-bg-y');
      }

      if (allowParallax && !showingOverlay && this.viewport) {
        this.viewport.style.setProperty('--evo-bg-x', `${(-effNx * 26).toFixed(1)}px`);
        this.viewport.style.setProperty('--evo-bg-y', `${(-effNy * 18).toFixed(1)}px`);
        if (!this.isDragging) {
          this.viewport.style.setProperty('--evo-tree-tx', `${(-effNx * 7.5).toFixed(2)}px`);
          this.viewport.style.setProperty('--evo-tree-ty', `${(-effNy * 5).toFixed(2)}px`);
        }
      } else if (this.viewport) {
        this.viewport.style.removeProperty('--evo-bg-x');
        this.viewport.style.removeProperty('--evo-bg-y');
        this.viewport.style.removeProperty('--evo-tree-tx');
        this.viewport.style.removeProperty('--evo-tree-ty');
      }

      if (this.selectedKey) {
        if (this.previewStage) {
          const tx = -effNx * 5;
          const ty = effNy * 4 + Math.sin(this.swayTime * (swayCfg.bobSpeed ?? 1.15)) * (swayCfg.bobAmplitude ?? 6.0);
          this.previewStage.style.transform =
            `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
        }

        const bgTarget = this.previewBackdrop || this.previewPane;
        if (bgTarget) {
          const bgX = -effNx * 16;
          const bgY = -effNy * 14;
          bgTarget.style.backgroundPosition = `${bgX.toFixed(1)}px ${bgY.toFixed(1)}px, ${bgX.toFixed(1)}px ${bgY.toFixed(1)}px`;
        }
      }
    } else {
      this.clearParallax();
    }

    if (this.selectedKey) {
      const canvasW = Math.round(this.previewCanvas?.clientWidth || 0);
      const canvasH = Math.round(this.previewCanvas?.clientHeight || 0);
      if ((canvasW > 0 && canvasW !== this.cssWidth) || (canvasH > 0 && canvasH !== this.cssHeight)) {
        this.resizeCanvas();
      }
      if (this.previewCanvas) {
        const rect = this.previewCanvas.getBoundingClientRect();
        const cx = rect.left + rect.width * 0.52;
        const cy = rect.top + rect.height * 0.5;
        const idleAngle = 2.35 + Math.sin(this.swayTime * (swayCfg.idleAimSpeed ?? 0.75)) * (swayCfg.idleAimAmplitude ?? 0.18);
        const targetAngle = this.hasPointer
          ? Math.atan2(this.mouseY - cy, this.mouseX - cx)
          : idleAngle;
        const diff = Math.atan2(Math.sin(targetAngle - this.tankAngle), Math.cos(targetAngle - this.tankAngle));
        this.tankAngle += diff * (1 - Math.exp(-11 * dt));
      }
      this.drawPreviewTank();
    }

    if (
      this._animatedShowcaseCanvases.length > 0
      && this.isShowingExplorerOverlay()
      && this.activeTier === 'all'
      && this._animatedShowcaseGrid?.isConnected
    ) {
      const { fillColor, strokeColor } = this.getActiveColors();
      const gridRect = this._animatedShowcaseGrid.getBoundingClientRect();
      const pad = 260;
      for (let i = 0; i < this._animatedShowcaseCanvases.length; i++) {
        const entry = this._animatedShowcaseCanvases[i];
        const r = entry.card.getBoundingClientRect();
        if (r.right < gridRect.left - pad || r.left > gridRect.right + pad) continue;
        this.drawShowcaseTankToCtx(entry.ctx, 460, 1, entry.chassisKey, fillColor, strokeColor);
      }
    }
  }

  startLoop() {
    if (this.rafId) return;
    this.lastTime = performance.now();
    const tick = (now) => {
      if (!this.modalOpen) {
        this.rafId = null;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.updateLoop(dt);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  clearParallax() {
    if (this.workspaceBar) {
      this.workspaceBar.style.removeProperty('--evo-bar-x');
      this.workspaceBar.style.removeProperty('--evo-bar-y');
    }
    if (this.explorerView) {
      this.explorerView.style.removeProperty('--evo-px');
      this.explorerView.style.removeProperty('--evo-py');
      this.explorerView.style.removeProperty('--evo-bg-x');
      this.explorerView.style.removeProperty('--evo-bg-y');
    }
    if (this.viewport) {
      this.viewport.style.removeProperty('--evo-bg-x');
      this.viewport.style.removeProperty('--evo-bg-y');
      this.viewport.style.removeProperty('--evo-tree-tx');
      this.viewport.style.removeProperty('--evo-tree-ty');
    }
  }

  stopLoop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.cameraAnim = null;
    this.clearParallax();
    if (this.headerLeft) this.headerLeft.style.transform = '';
    if (this.headerRight) this.headerRight.style.transform = '';
    if (this.previewStage) this.previewStage.style.transform = '';
    if (this.previewInfo) this.previewInfo.style.transform = '';
  }

  clampCamera() {
    if (!this.viewport) return;
    const vw = this.viewport.clientWidth || window.innerWidth || 1;
    const vh = this.viewport.clientHeight || window.innerHeight || 1;
    const contentW = this.worldWidth * this.zoom;
    const contentH = this.worldHeight * this.zoom;
    const marginX = Math.max(120, vw * 0.22);
    const marginY = Math.max(120, vh * 0.22);

    if (contentW + marginX * 2 <= vw) {
      const center = (vw - contentW) / 2;
      this.panX = Math.max(center - 160, Math.min(center + 160, this.panX));
    } else {
      const minPanX = vw - contentW - marginX;
      const maxPanX = marginX;
      this.panX = Math.max(minPanX, Math.min(maxPanX, this.panX));
    }

    if (contentH + marginY * 2 <= vh) {
      const center = (vh - contentH) / 2;
      this.panY = Math.max(center - 160, Math.min(center + 160, this.panY));
    } else {
      const minPanY = vh - contentH - marginY;
      const maxPanY = marginY;
      this.panY = Math.max(minPanY, Math.min(maxPanY, this.panY));
    }
  }

  zoomAtViewportCenter(factor) {
    if (!this.viewport) return;
    const rect = this.viewport.getBoundingClientRect();
    this.zoomAtPoint(factor, rect.width / 2, rect.height / 2);
  }

  zoomAtPoint(factor, viewX, viewY, deferApply = false) {
    const nextZoom = Math.min(this.maxZoom, Math.max(this.minZoom, this.zoom * factor));
    if (Math.abs(nextZoom - this.zoom) < 0.0001) return;

    const worldX = (viewX - this.panX) / this.zoom;
    const worldY = (viewY - this.panY) / this.zoom;

    this.zoom = nextZoom;
    this.panX = viewX - worldX * this.zoom;
    this.panY = viewY - worldY * this.zoom;
    this.clampCamera();
    if (!deferApply) this.applyTransform();
  }

  fitReadableView(animate = false) {
    if (!this.viewport) return;
    const vw = this.viewport.clientWidth || window.innerWidth;
    const vh = this.viewport.clientHeight || window.innerHeight;
    const padX = 32;
    const padTop = 26;
    const padBottom = 28;

    let targetZoom;
    let targetPanX;
    let targetPanY;

    if (this.isIsolated) {
      const scaleX = (vw - padX * 2) / this.worldWidth;
      const scaleY = (vh - padTop - padBottom) / this.worldHeight;
      const fullFit = Math.min(scaleX, scaleY);
      if (fullFit >= 0.62) {
        targetZoom = Math.min(1.0, fullFit);
        targetPanX = (vw - this.worldWidth * targetZoom) / 2;
        targetPanY = padTop + Math.max(0, (vh - padTop - padBottom - this.worldHeight * targetZoom) / 2);
      } else {
        targetZoom = Math.min(0.96, Math.max(0.68, scaleX));
        targetPanX = (vw - this.worldWidth * targetZoom) / 2;
        targetPanY = padTop;
      }
    } else {
      // All Branches (4-column overview): open at readable scale centered on Basic Tank & top columns
      const colW = this.wings?.colWidth || 1330;
      const scaleTarget = (vw - padX * 2) / Math.max(920, colW * 1.18);
      targetZoom = Math.min(0.84, Math.max(0.64, scaleTarget));
      const focusX = Number.isFinite(this.rootX) && this.rootX > 0 ? this.rootX : this.worldWidth * 0.5;
      targetPanX = vw * 0.5 - focusX * targetZoom;
      targetPanY = 20;
    }

    if (animate) {
      this.animateCamera(targetPanX, targetPanY, targetZoom);
    } else {
      this.zoom = targetZoom;
      this.panX = targetPanX;
      this.panY = targetPanY;
      this.clampCamera();
      this.applyTransform();
    }
  }

  fitToViewport(animate = false) {
    if (!this.viewport) return;
    const vw = this.viewport.clientWidth || window.innerWidth;
    const vh = this.viewport.clientHeight || window.innerHeight;

    const padX = 32;
    const padTop = 24;
    const padBottom = 26;
    const scaleX = (vw - padX * 2) / this.worldWidth;
    const scaleY = (vh - padTop - padBottom) / this.worldHeight;
    const targetZoom = Math.min(1.0, Math.max(this.minZoom, Math.min(scaleX, scaleY)));
    const targetPanX = (vw - this.worldWidth * targetZoom) / 2;
    const targetPanY = padTop + Math.max(0, (vh - padTop - padBottom - this.worldHeight * targetZoom) / 2);

    if (animate) {
      this.animateCamera(targetPanX, targetPanY, targetZoom);
    } else {
      this.zoom = targetZoom;
      this.panX = targetPanX;
      this.panY = targetPanY;
      this.applyTransform();
    }
  }

  fitToTier(tierNum, animate = true) {
    if (!this.viewport) return;
    const matching = Object.values(this.positions || {}).filter(pos => pos && pos.tier === tierNum);
    if (matching.length === 0) {
      this.fitReadableView(animate);
      return;
    }

    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    matching.forEach(pos => {
      const hw = (pos.cardW || 168) / 2;
      const hh = (pos.cardH || 50) / 2;
      minX = Math.min(minX, pos.x - hw);
      maxX = Math.max(maxX, pos.x + hw);
      minY = Math.min(minY, pos.y - hh);
      maxY = Math.max(maxY, pos.y + hh);
    });

    const vw = this.viewport.clientWidth || window.innerWidth;
    const vh = this.viewport.clientHeight || window.innerHeight;
    const padX = 56;
    const padTop = 36;
    const padBottom = 36;
    const boxW = Math.max(260, maxX - minX);
    const boxH = Math.max(160, maxY - minY);
    const scaleX = (vw - padX * 2) / boxW;
    const scaleY = (vh - padTop - padBottom) / boxH;
    const fullFit = Math.min(scaleX, scaleY);
    const targetZoom = fullFit >= 0.52
      ? Math.min(1.02, fullFit)
      : Math.min(0.86, Math.max(0.62, scaleX));
    const centerX = (minX + maxX) / 2;
    const targetPanX = vw / 2 - centerX * targetZoom;
    const targetPanY = fullFit >= 0.52
      ? (padTop + (vh - padTop - padBottom) / 2 - ((minY + maxY) / 2) * targetZoom)
      : (padTop - minY * targetZoom + 12);

    if (animate) {
      this.animateCamera(targetPanX, targetPanY, targetZoom);
    } else {
      this.zoom = targetZoom;
      this.panX = targetPanX;
      this.panY = targetPanY;
      this.clampCamera();
      this.applyTransform();
    }
  }

  scheduleTransform() {
    if (this.transformRafId !== null) return;
    this.transformRafId = requestAnimationFrame(() => {
      this.transformRafId = null;
      this.applyTransform();
    });
  }

  applyTransform() {
    if (this.stage) {
      this.stage.style.transform = `translate3d(${this.panX.toFixed(2)}px, ${this.panY.toFixed(2)}px, 0) scale(${this.zoom.toFixed(4)})`;
      const nextBand = this.zoom < 0.34 ? 'far' : (this.zoom < 0.56 ? 'mid' : 'near');
      if (nextBand !== this.lastZoomBand) {
        this.lastZoomBand = nextBand;
        this.stage.classList.toggle('is-zoom-far', nextBand === 'far');
        this.stage.classList.toggle('is-zoom-mid', nextBand === 'mid');
      }
    }
    this.updateVisibleDom();
    this.drawTreeCanvas();
    this.drawMinimap();
    if (this.zoomLabel) {
      const pctText = `${Math.round(this.zoom * 100)}%`;
      if (pctText !== this.lastZoomText) {
        this.lastZoomText = pctText;
        this.zoomLabel.textContent = pctText;
      }
    }
  }

  isOpen() {
    return Boolean(
      this.modal &&
      this.modal.classList.contains('active') &&
      !this.modal.classList.contains('hidden')
    );
  }

  toggle(inGame = false) {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open(inGame);
    }
  }

  open(inGame = false) {
    if (!this.modal) return;
    this.cancelHoverTimers();
    this.modal.classList.toggle('ingame-translucent', Boolean(inGame));
    const activeChassis = inGame ? (this.ui?.activeChassis || null) : null;
    this.currentTankKey = (activeChassis && CONFIG.CHASSIS[activeChassis]) ? activeChassis : null;
    this.selectedKey = null;
    this.hoveredKey = null;
    this.activeTier = 'all';
    if (this.searchInput) this.searchInput.value = '';
    this.closeSearchResults();
    this.hasPointer = false;
    this.targetNx = 0;
    this.targetNy = 0;
    this.modalOpen = true;
    ensureTankLoreLoaded().then(() => {
      if (this.modalOpen && this.selectedKey) {
        this.updatePreviewWindow(false);
      }
    });

    // If opened mid-run on an evolved tank, focus straight into its branch for instant navigation
    let initialClade = 'all';
    if (this.currentTankKey && this.currentTankKey !== 'basic') {
      const found = TREE_ASSIGNMENTS.find(([k]) => k === this.currentTankKey);
      if (found && CLADES[found[1]]) {
        initialClade = found[1];
      }
    }
    this.activeClade = initialClade;
    if (this.currentTankKey) {
      this.expandAncestorsFor(this.currentTankKey);
    }

    this.syncViewModeUI();
    this.syncHomeJumpButton();
    this.renderTree({ deferVisibleUpdate: true });
    this.syncCladeButtons();
    this.syncTierButtons();
    this.ui.openModal(this.modal);
    this.syncSlantGeometry();

    if (this.isShowingExplorerOverlay()) {
      this.renderExplorer();
    } else {
      const applyInitialCamera = () => {
        if (this.viewport) {
          this.viewportRect = this.viewport.getBoundingClientRect();
        }
        this.syncSlantGeometry();
        if (this.currentTankKey && this.currentTankKey !== 'basic' && this.positions[this.currentTankKey]) {
          const pos = this.positions[this.currentTankKey];
          const vw = this.viewport?.clientWidth || window.innerWidth;
          const vh = this.viewport?.clientHeight || window.innerHeight;
          this.zoom = 0.92;
          this.panX = vw * 0.5 - pos.x * this.zoom;
          this.panY = vh * 0.5 - pos.y * this.zoom;
          this.clampCamera();
          this.applyTransform();
        } else {
          this.fitReadableView(false);
        }
      };

      applyInitialCamera();
      requestAnimationFrame(applyInitialCamera);
    }
    this.startLoop();
  }

  close() {
    if (!this.modal) return;
    this.cancelHoverTimers();
    this.stopExplorerScrollAnim();
    this._animatedShowcaseCanvases = [];
    this._animatedShowcaseGrid = null;
    this.modalOpen = false;
    this.selectedKey = null;
    this.hoveredKey = null;
    this.closeSearchResults();
    this.previewPane?.classList.remove('is-open');
    this.previewPane?.setAttribute('aria-hidden', 'true');
    this.stopLoop();
    if (!this.ui?.isGameActive?.()) {
      this.ui?.mainMenu?.onShow();
    }
    this.ui.closeModal(this.modal, () => {
      this.modal?.classList.remove('ingame-translucent');
      if (!this.modalOpen) {
        this.cullAllDom();
      }
    });
  }
}
