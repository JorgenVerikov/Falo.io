/**
 * FALO SURVIVAL - GAME & META PROGRESSION CONFIGURATION
 * Crew mechanics, economy / coin conversions, and tank color palettes.
 */

export const CREW_CONFIG = {
  baseUpgradeCost: 100,
  costMultiplier: 1.25,
  loaderBonus: 0.05,
  gunnerBonus: 0.05,
  driverBonus: 0.05,
  commanderBonus: 0.10
};

export const META_CONFIG = {
  scoreToCoinRatio: 0.10,
  colorWheelCost: 5000
};

/**
 * Calculates secondary (stroke) color by shifting channels down by 30 for colors above threshold (40)
 * so bright and pastel colors (like Pastel Dream and Neon Violet) stay vibrant and saturated instead of muted.
 */
export function computeStrokeColor(hex) {
  if (!hex) return '#0083a8';
  let c = hex.replace('#', '');
  if (c.length === 3) {
    c = c.split('').map(x => x + x).join('');
  }
  if (c.length !== 6) return '#0083a8';

  let r = parseInt(c.substring(0, 2), 16);
  let g = parseInt(c.substring(2, 4), 16);
  let b = parseInt(c.substring(4, 6), 16);

  const maxChannel = Math.max(r, g, b);
  if (maxChannel < 40) {
    // If the color overall is near-black, brighten slightly so stroke is visible
    r = Math.min(255, r + 45);
    g = Math.min(255, g + 45);
    b = Math.min(255, b + 45);
  } else {
    // Authentic Falo.io formula: outline stroke is ~74% of fill brightness
    r = Math.round(r * 0.74);
    g = Math.round(g * 0.74);
    b = Math.round(b * 0.74);
  }

  const rStr = r.toString(16).padStart(2, '0');
  const gStr = g.toString(16).padStart(2, '0');
  const bStr = b.toString(16).padStart(2, '0');

  return `#${rStr}${gStr}${bStr}`;
}

export const COLOR_THEMES = {
  default: { name: 'Classic Cyan', color: '#00b2e1', stroke: '#0083a8', cost: 0, rarity: 'Common', desc: 'Standard-issue cyan primer applied across Gestaldian frontier patrols since the early border garrisons, prized for easy recognition in formation.' },
  crimson: { name: 'Crimson Red', color: '#f14e54', stroke: '#b3393e', cost: 500, rarity: 'Common', desc: 'Bright scarlet workshop coat originally mixed for Gestaldian sparring hulls and close-quarters trench sweepers.' },
  lime: { name: 'Emerald Green', color: '#00e16e', stroke: '#00a651', cost: 500, rarity: 'Common', desc: 'High-contrast emerald enamel used by forward salvage crews and field medics operating near active artillery lanes.' },
  neon: { name: 'Neon Violet', color: '#bf7ff5', stroke: '#8d5eb5', cost: 500, rarity: 'Common', desc: 'Fluorescent violet telemetry lacquer formulated by High Spire opticians to help spotters track friendly hulls through dense smoke.' },
  amber: { name: 'Solar Amber', color: '#ff8a24', stroke: '#bd661b', cost: 500, rarity: 'Common', desc: 'High-visibility orange enamel mixed for Gestaldian convoy pathfinders marking safe lanes through dust storms.' },
  olive: { name: 'Trench Olive', color: '#768948', stroke: '#576535', cost: 500, rarity: 'Common', desc: 'Muted olive-drab field coat favored by frontline artillery crews dug into grassy ridges and border earthworks.' },
  teal: { name: 'Abyssal Teal', color: '#14b8a6', stroke: '#0f887b', cost: 600, rarity: 'Common', desc: 'Waterproof marine-teal hull paint originally stocked for Gestaldian floodgate patrols and canal garrisons.' },
  sandstone: { name: 'Dune Khaki', color: '#d4a36a', stroke: '#9d794e', cost: 600, rarity: 'Common', desc: 'Matte sandstone camouflage applied to long-range scout units operating across the Red Ditch and Glass Flats.' },
  gestald_blue: { name: 'Gestald Blue', color: '#2474d6', stroke: '#1b569e', cost: 900, rarity: 'Rare', desc: 'Regulation cobalt blue worn by Gestaldian garrison regulars stationed along the inner defense line and citadel approaches.' },
  frost: { name: 'Glacier White', color: '#e8f1fa', stroke: '#8a9bb0', cost: 1000, rarity: 'Rare', desc: 'Frosted winter ceramic finish engineered for high-altitude ridge pickets to blend against snowdrifts and pale fog.' },
  mint: { name: 'Wintergreen Mint', color: '#6ee7b7', stroke: '#47ab84', cost: 1000, rarity: 'Rare', desc: 'Cool mint-green workshop primer tested by High Spire cooling engineers to reflect excess thermal radiation.' },
  bronze: { name: 'Foundry Bronze', color: '#b86f42', stroke: '#885231', cost: 1100, rarity: 'Rare', desc: "Heat-tempered bronze-oxide plating poured in Gestald's oldest heavy ironworks for reinforced siege hulls." },
  dark: { name: 'Stealth Obsidian', color: '#374151', stroke: '#1f2937', cost: 1200, rarity: 'Rare', desc: 'Matte charcoal-slate coating developed for Gestaldian night scouts and ambush crews holding ruined urban sectors.' },
  indigo: { name: 'Twilight Indigo', color: '#5e5ce6', stroke: '#4544aa', cost: 1200, rarity: 'Rare', desc: 'Deep indigo evening lacquer issued to night-shift perimeter guards stationed along the outer signal towers.' },
  coral: { name: 'Electric Coral', color: '#ff745c', stroke: '#bd5644', cost: 1500, rarity: 'Epic', desc: 'Warm coral-vermilion alloy glaze worn by fast courier squadrons running dispatches across open border flats.' },
  vastonia_red: { name: 'Vastonia Red', color: '#A8152A', stroke: '#810E21', cost: 1600, rarity: 'Epic', desc: 'Crimson livery carried by a Vastonian group that decided to join Gestald and fight alongside the Gestald Forces.' },
  plum: { name: 'Imperial Plum', color: '#8b2671', stroke: '#671c54', cost: 1700, rarity: 'Epic', desc: 'Deep plum ceremonial coat reserved for veteran garrison commanders overseeing multi-sector bastion defenses.' },
  chartreuse: { name: 'Volt Acid', color: '#b4f028', stroke: '#85b21e', cost: 1800, rarity: 'Epic', desc: 'Experimental fluorescent yellow-green tracer paint coated onto capacitor test hulls from Vault Seven.' },
  magenta: { name: 'Hyper Magenta', color: '#e82c98', stroke: '#ac2171', cost: 2200, rarity: 'Legendary', desc: 'Radiant magenta resonance finish calibrated after salvaged pentagonal field cores to mark elite vanguard units.' },
  closer: { name: 'Closer', color: '#ffe100', stroke: '#bda600', cost: 2500, rarity: 'Legendary', desc: "Arena's closed, go home. High-visibility yellow plating modeled after the autonomous sweepers sent to clear overrun sectors." },
  pastel: { name: 'Pastel Dream', color: '#f472b6', stroke: '#be4b87', cost: 2500, rarity: 'Legendary', desc: 'Soft rose-pink commemorative finish painted onto veteran escort hulls returning from long perimeter rotations.' },
  void_slate: { name: 'Void Slate', color: '#1e1b2e', stroke: '#55457d', cost: 2600, rarity: 'Legendary', desc: 'Low-reflectance midnight violet plating finished with a faint luminescent trim for visibility in dark corridors.' }
};

// Non-enumerable aliases for backward compatibility with existing guest save states
Object.defineProperty(COLOR_THEMES, 'cyan', {
  value: COLOR_THEMES.default,
  enumerable: false,
  writable: true,
  configurable: true
});
Object.defineProperty(COLOR_THEMES, 'classic', {
  value: COLOR_THEMES.default,
  enumerable: false,
  writable: true,
  configurable: true
});

export const ALLY_CONFIG = {
  maxAllies: 3,
  slotCosts: [600, 1200, 2000],
  bleedoutDuration: 15.0,
  reviveDuration: 5.0,
  reviveRadius: 105,
  reviveDecayRate: 0.4,
  reviveHpRatio: 0.5,
  iFrameAfterRevive: 2.0,
  respawnWaveDelay: 3,
  callsigns: ['Vanguard', 'Specter', 'Bulwark', 'Viper', 'Aegis', 'Striker'],
  slotColors: [
    { fill: '#38bdf8', stroke: '#0284c7' },
    { fill: '#2dd4bf', stroke: '#0d9488' },
    { fill: '#818cf8', stroke: '#4f46e5' }
  ]
};

// Canonical Diep.io stat builds mapped to [regenRate, maxHp, bodyDamage, shellSpeed, shellPenetration, shellDamage, reloadSpeed, moveSpeed]
export const ALLY_BUILDS = {
  auto: {
    key: 'auto',
    name: 'Auto-Adaptive',
    role: 'adaptive',
    buildCode: 'Dynamic',
    desc: 'Selects an unlocked tank build complementary to your squad.',
    targetPath: [],
    stats: [1, 2, 2, 6, 7, 7, 4, 4],
    statPriority: ['shellPenetration', 'shellDamage', 'shellSpeed', 'reloadSpeed', 'moveSpeed', 'maxHp', 'bodyDamage', 'regenRate']
  },
  rammer_booster: {
    key: 'rammer_booster',
    name: 'Rammer Booster',
    role: 'rammer',
    buildCode: '5/7/7/0/0/0/7/7',
    desc: 'High-speed body rammer using thruster recoil to intercept enemies.',
    targetPath: ['flank', 'triangle', 'booster'],
    fallbackTargets: ['fighter', 'triangle', 'spike', 'smasher'],
    stats: [5, 7, 7, 0, 0, 0, 7, 7],
    statPriority: ['moveSpeed', 'bodyDamage', 'maxHp', 'reloadSpeed', 'regenRate']
  },
  overlord_drone: {
    key: 'overlord_drone',
    name: 'Overlord Drone',
    role: 'drone',
    buildCode: '0/2/3/7/7/7/0/7',
    desc: 'Commands high-speed drones for offensive strikes and ally defense.',
    targetPath: ['director', 'overseer', 'overlord'],
    fallbackTargets: ['manager', 'overclock', 'factory', 'autofactory', 'banshee', 'commander', 'carrier', 'autocruiser', 'autooverseer', 'overdrive', 'fortress', 'spawner', 'overseer'],
    stats: [0, 2, 3, 7, 7, 7, 0, 7],
    statPriority: ['shellSpeed', 'shellPenetration', 'shellDamage', 'moveSpeed', 'bodyDamage', 'maxHp']
  },
  auto_gunner: {
    key: 'auto_gunner',
    name: 'Auto Gunner',
    role: 'bullet',
    buildCode: '0/0/0/5/7/7/7/7',
    desc: 'Rapid stream of penetrating bullets with an independent auto turret.',
    targetPath: ['machinegun', 'gunner', 'autogunner'],
    fallbackTargets: ['streamliner', 'cropduster', 'nailgun', 'machinegunner', 'auto4', 'mega3', 'cyclone', 'overgunner', 'gunnertrapper', 'mortar', 'beekeeper', 'gunner'],
    stats: [0, 0, 0, 5, 7, 7, 7, 7],
    statPriority: ['shellPenetration', 'shellDamage', 'reloadSpeed', 'shellSpeed', 'moveSpeed']
  },
  bullet_spammer: {
    key: 'bullet_spammer',
    name: 'Penta / Triplet',
    role: 'bullet',
    buildCode: '0/0/0/5/7/7/7/7',
    desc: 'Heavy frontal or wide-arc suppressive bullet wall build.',
    targetPath: ['twin', 'tripleshot', 'pentashot'],
    fallbackTargets: ['triplet', 'spreadshot', 'benthybrid', 'triplex', 'quadruplex', 'redistributor', 'atomizer', 'focal', 'sprayer', 'tripleshot'],
    stats: [0, 0, 0, 5, 7, 7, 7, 7],
    statPriority: ['shellPenetration', 'shellDamage', 'reloadSpeed', 'shellSpeed', 'moveSpeed']
  },
  sniper_ranger: {
    key: 'sniper_ranger',
    name: 'Ranger Sniper',
    role: 'sniper',
    buildCode: '0/0/0/7/7/7/5/7',
    desc: 'Long-range precision glass cannon with high bullet velocity.',
    targetPath: ['sniper', 'assassin', 'ranger'],
    fallbackTargets: ['stalker', 'predator', 'xhunter', 'poacher', 'ordnance', 'deadeye', 'revolver', 'nimrod', 'fork', 'bushwhacker', 'autoassassin', 'single', 'dual', 'musket', 'crossbow', 'armsman', 'assassin'],
    stats: [0, 0, 0, 7, 7, 7, 5, 7],
    statPriority: ['shellSpeed', 'shellPenetration', 'shellDamage', 'reloadSpeed', 'moveSpeed']
  },
  destroyer_heavy: {
    key: 'destroyer_heavy',
    name: 'Annihilator / Firework',
    role: 'ambush',
    buildCode: '0/2/3/7/7/7/7/0',
    desc: 'Massive high-damage heavy shells or airburst firework rockets.',
    targetPath: ['pounder', 'destroyer', 'annihilator'],
    fallbackTargets: ['hybrid', 'conqueror', 'constructor', 'firework', 'fieldgun', 'twister', 'beehive', 'rocketeer', 'destroyer'],
    stats: [0, 2, 3, 7, 7, 7, 7, 0],
    statPriority: ['shellPenetration', 'shellDamage', 'shellSpeed', 'reloadSpeed', 'bodyDamage', 'maxHp']
  },
  dual_shotgun: {
    key: 'dual_shotgun',
    name: 'Dual-Barrel Shotgun',
    role: 'skirmisher',
    buildCode: '0/2/2/6/6/6/5/6',
    desc: 'Close-to-mid range twin pellet burst skirmisher.',
    targetPath: ['pounder', 'shotgun', 'dualbarrel'],
    fallbackTargets: ['pelletshot', 'shotgun'],
    stats: [0, 2, 2, 6, 6, 6, 5, 6],
    statPriority: ['shellPenetration', 'shellDamage', 'reloadSpeed', 'shellSpeed', 'moveSpeed', 'maxHp', 'bodyDamage']
  },
  spike_rammer: {
    key: 'spike_rammer',
    name: 'Spike / Landmine',
    role: 'rammer',
    buildCode: '3/10/10/0/0/0/0/10',
    desc: 'Armored close-quarters Vanguard using Smasher surge dashes.',
    targetPath: ['smasher', 'spike'],
    fallbackTargets: ['landmine', 'autosmasher', 'pion', 'revolutioner', 'smasher'],
    stats: [3, 10, 10, 0, 0, 0, 0, 10],
    statPriority: ['bodyDamage', 'maxHp', 'moveSpeed', 'regenRate']
  },
  auto_trapper: {
    key: 'auto_trapper',
    name: 'Trapper Support',
    role: 'support',
    buildCode: '0/2/0/5/7/7/7/5',
    desc: 'Deploys defensive traps around the squad while laying down auto fire.',
    targetPath: ['trapper', 'autotrapper'],
    fallbackTargets: ['gunnertrapper', 'bulwark', 'bushwhacker', 'bomber', 'conqueror', 'constructor', 'autobuilder', 'engineer', 'boomer', 'assembler', 'fortress', 'septatrapper', 'architect', 'barricade', 'hexatrapper', 'tritrapper', 'overtrapper', 'trapper'],
    stats: [0, 2, 0, 5, 7, 7, 7, 5],
    statPriority: ['shellPenetration', 'shellDamage', 'reloadSpeed', 'shellSpeed', 'moveSpeed', 'maxHp']
  },
  necromancer_swarm: {
    key: 'necromancer_swarm',
    name: 'Necromancer Swarm',
    role: 'drone',
    buildCode: '0/0/0/7/7/7/6/6',
    desc: 'Prioritizes resource squares to build a massive protective drone fleet.',
    targetPath: ['director', 'underseer', 'necromancer'],
    fallbackTargets: ['maleficitor', 'infestor', 'overlord', 'battleship', 'underseer', 'overseer'],
    stats: [0, 0, 0, 7, 7, 7, 6, 6],
    statPriority: ['shellSpeed', 'shellPenetration', 'shellDamage', 'reloadSpeed', 'moveSpeed']
  },
  fighter_dragon: {
    key: 'fighter_dragon',
    name: 'Fighter Skirmisher',
    role: 'skirmisher',
    buildCode: '0/2/3/0/7/7/7/7',
    desc: 'High-agility strafing tri-angle fighter with strong side cannons.',
    targetPath: ['flank', 'triangle', 'fighter'],
    fallbackTargets: ['booster', 'vulture', 'falcon', 'phoenix', 'eagle', 'bomber', 'autotriangle', 'surfer', 'triangle', 'autotank'],
    stats: [0, 2, 3, 0, 7, 7, 7, 7],
    statPriority: ['shellPenetration', 'shellDamage', 'reloadSpeed', 'moveSpeed', 'bodyDamage', 'maxHp']
  },
  healer_support: {
    key: 'healer_support',
    name: 'Field Medic',
    role: 'healer',
    buildCode: '1/3/0/5/7/7/7/3',
    desc: 'Supportive Healer that escorts injured squadmates and restores allied tanks and drones.',
    targetPath: ['healer', 'paramedic'],
    fallbackTargets: ['paramedic', 'medic', 'ambulance', 'healer'],
    stats: [1, 3, 0, 5, 7, 7, 7, 3],
    statPriority: ['shellPenetration', 'shellDamage', 'reloadSpeed', 'shellSpeed', 'moveSpeed', 'maxHp', 'regenRate']
  }
};

