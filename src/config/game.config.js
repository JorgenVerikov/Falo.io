/**
 * FALO SURVIVAL - GAME & META PROGRESSION CONFIGURATION
 * Crew mechanics, economy / coin conversions, and tank color palettes.
 */

export const CREW_CONFIG = {
  baseUpgradeCost: 700,
  costMultiplier: 1.48,
  loaderBonus: 0.05,
  gunnerBonus: 0.05,
  driverBonus: 0.05,
  commanderBonus: 0.10
};

export const META_CONFIG = {
  scoreToCoinRatio: 0.10,
  colorWheelCost: 25000
};

/**
 * Calculates secondary (stroke) color by shifting channels down by 30 for colors above threshold (40)
 * so bright and pastel colors (like Pastel Dream and Neon Violet) stay vibrant and saturated instead of muted.
 */
export function computeStrokeColor(hex) {
  if (hex && typeof hex === 'object' && hex.isGradient) {
    if (hex.stroke) return hex.stroke;
    hex = Array.isArray(hex.colors) ? hex.colors[0] : null;
  }
  if (!hex || typeof hex !== 'string') return '#0083a8';
  let c = hex.replace('#', '');
  if (c.length === 3) {
    c = c.split('').map(x => x + x).join('');
  }
  if (c.length !== 6) return '#0083a8';

  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);

  const [sr, sg, sb] = rgbToStrokeRgb(r, g, b);
  return rgbToHex(sr, sg, sb);
}

export const COLOR_THEMES = {
  default: { name: 'Classic Cyan', color: '#00b2e1', stroke: '#0083a8', cost: 0, rarity: 'Common', desc: 'Standard-issue cyan primer applied across Gestaldian frontier patrols since the early border garrisons, prized for easy recognition in formation.' },
  crimson: { name: 'Crimson Red', color: '#cf5c5c', stroke: '#943d3d', cost: 2000, rarity: 'Common', desc: 'Matte red workshop primer mixed for Gestaldian sparring hulls and close-quarters trench sweepers at Copper Gate.' },
  lime: { name: 'Field Emerald', color: '#3b9c64', stroke: '#286e45', cost: 2000, rarity: 'Common', desc: 'Matte emerald enamel issued to forward salvage crews and field medics operating behind active artillery lanes.' },
  neon: { name: 'Telemetry Violet', color: '#b394d9', stroke: '#7b609e', cost: 2000, rarity: 'Common', desc: 'Muted violet telemetry lacquer formulated by High Spire opticians to help spotters track friendly hulls through dense smoke.' },
  amber: { name: 'Convoy Amber', color: '#d97f3e', stroke: '#965424', cost: 2000, rarity: 'Common', desc: 'Matte amber enamel mixed for Gestaldian convoy pathfinders marking safe supply lanes through dust storms.' },
  olive: { name: 'Trench Olive', color: '#768948', stroke: '#576535', cost: 2000, rarity: 'Common', desc: 'Muted olive-drab field coat favored by frontline artillery crews dug into grassy ridges and border earthworks.' },
  teal: { name: 'Abyssal Teal', color: '#227c7a', stroke: '#155250', cost: 2400, rarity: 'Common', desc: 'Waterproof dark-teal hull paint originally stocked for Gestaldian floodgate patrols and canal garrisons.' },
  sandstone: { name: 'Dune Khaki', color: '#d6c29f', stroke: '#99886b', cost: 2400, rarity: 'Common', desc: 'Matte sandstone camouflage applied to long-range scout units operating across the Red Ditch and Glass Flats.' },
  industrial_iron: { name: 'Industrial Iron', color: '#7c8288', stroke: '#52575c', cost: 2000, rarity: 'Common', desc: 'Unpainted cast-iron primer rolled at the Gestaldian Central Foundry for bulk defense hulls deployed straight off the line.' },
  desert_ochre: { name: 'Desert Ochre', color: '#b88b32', stroke: '#7d5d1e', cost: 2400, rarity: 'Common', desc: 'Dust-toned ochre pigment mixed for outer-perimeter patrols guarding dry supply roads south of Red Ditch.' },
  steel_blue: { name: 'Steel Blue', color: '#607d96', stroke: '#415669', cost: 2400, rarity: 'Common', desc: 'Weatherproof blue-gray lacquer brushed onto river-basin barges and bridgehead hulls to slow rust in damp fog.' },
  verdigris_copper: { name: 'Verdigris Copper', color: '#5f9e8f', stroke: '#3e6b60', cost: 2800, rarity: 'Common', desc: 'Oxidized copper-patina coat salvaged from reclaimed depot roofing and applied to stationary defense hulls near Copper Gate.' },

  gestald_blue: { name: 'Gestald Blue', color: '#2474d6', stroke: '#1b569e', cost: 4200, rarity: 'Rare', desc: 'Regulation cobalt blue worn by Gestaldian garrison regulars stationed along the inner defense line and citadel approaches.' },
  frost: { name: 'Glacier White', color: '#e8f1fa', stroke: '#8a9bb0', cost: 4800, rarity: 'Rare', desc: 'Frosted winter ceramic finish engineered for high-altitude ridge pickets to blend against snowdrifts and pale fog.' },
  mint: { name: 'Wintergreen Mint', color: '#6ee7b7', stroke: '#47ab84', cost: 4800, rarity: 'Rare', desc: 'Cool mint-green workshop primer tested by High Spire cooling engineers to reflect excess thermal radiation.' },
  bronze: { name: 'Foundry Bronze', color: '#b86f42', stroke: '#885231', cost: 5200, rarity: 'Rare', desc: "Heat-tempered bronze-oxide plating poured in Gestald's oldest heavy ironworks for reinforced siege hulls." },
  dark: { name: 'Stealth Obsidian', color: '#464b54', stroke: '#262930', cost: 5600, rarity: 'Rare', desc: 'Matte gunmetal-charcoal coating developed for Gestaldian night scouts and ambush crews holding ruined urban sectors.' },
  indigo: { name: 'Twilight Indigo', color: '#5558d9', stroke: '#3c3ea3', cost: 5600, rarity: 'Rare', desc: 'Deep indigo evening lacquer issued to night-shift perimeter guards stationed along the outer signal towers.' },
  cobalt_armor: { name: 'Cobalt Armor', color: '#172d6e', stroke: '#0f1d47', cost: 5600, rarity: 'Rare', desc: 'Heavy navy-cobalt plating laminated at Breakwater Wall for vanguard hulls tasked with holding breached causeways.' },
  rust_warden: { name: 'Rust Warden', color: '#9c432d', stroke: '#61271a', cost: 6200, rarity: 'Rare', desc: 'Baked iron-oxide plating seasoned through extended campaigns along the flooded trenches of Redoubt Four.' },
  citrine_shield: { name: 'Citrine Shield', color: '#d4c46a', stroke: '#8c803b', cost: 6200, rarity: 'Rare', desc: 'Mineral-tinted brass laminate milled at Iron Arch to reinforce forward shields against heavy Vastonian shellfire.' },
  emerald_bastion: { name: 'Emerald Bastion', color: '#1e6b4b', stroke: '#11422e', cost: 6800, rarity: 'Rare', desc: 'Thick pine-jade composite plating issued to fortress defense crews stationed around East Cistern and Harbor Trench.' },

  coral: { name: 'Electric Coral', color: '#ff745c', stroke: '#bd5644', cost: 9000, rarity: 'Epic', desc: 'Warm coral-vermilion alloy glaze worn by fast courier squadrons running dispatches across open border flats.' },
  vastonia_red: { name: 'Vastonia Red', color: '#A8152A', stroke: '#810E21', cost: 9800, rarity: 'Epic', desc: 'Crimson livery carried by a Vastonian group that decided to join Gestald and fight alongside the Gestald Forces.' },
  plum: { name: 'Imperial Plum', color: '#8b2671', stroke: '#671c54', cost: 10500, rarity: 'Epic', desc: 'Deep plum ceremonial coat reserved for veteran garrison commanders overseeing multi-sector bastion defenses.' },
  chartreuse: { name: 'Volt Acid', color: '#b4f028', stroke: '#85b21e', cost: 11000, rarity: 'Epic', desc: 'Experimental fluorescent yellow-green tracer paint coated onto capacitor test hulls from Vault Seven.' },
  plasma_azure: { name: 'Plasma Azure', color: '#38bdf8', stroke: '#0c4a6e', cost: 11800, rarity: 'Epic', desc: 'Charged sky-azure ceramic finish tested in Vault Four to vent capacitor heat across high-output coil hulls.' },
  amethyst_shroud: { name: 'Amethyst Shroud', color: '#9333ea', stroke: '#581c87', cost: 12500, rarity: 'Epic', desc: 'Deep ultraviolet alloy glaze engineered by High Spire opticians to scatter Vastonian Watcher telemetry locks.' },
  solar_flare: { name: 'Solar Flare', color: '#f97316', stroke: '#c2410c', cost: 13200, rarity: 'Epic', desc: 'High-output orange thermal coating adapted from foundry reactor shielding for frontline siege hulls at Iron Kiln.' },
  obsidian_gilded: { name: 'Obsidian Gilded', color: '#111827', stroke: '#b45309', cost: 14500, rarity: 'Epic', desc: 'Dark basalt composite armor trimmed with gold-leaf insignia for senior bastion officers at Citadel Gate.' },

  magenta: { name: 'Hyper Magenta', color: '#e82c98', stroke: '#ac2171', cost: 16500, rarity: 'Legendary', desc: 'Radiant magenta resonance finish calibrated after salvaged pentagonal field cores to mark elite vanguard units.' },
  closer: { name: 'Closer', color: '#ffe100', stroke: '#bda600', cost: 18500, rarity: 'Legendary', desc: "Arena's closed, go home. High-visibility yellow plating modeled after the autonomous sweepers sent to clear overrun sectors." },
  pastel: { name: 'Pastel Dream', color: '#f472b6', stroke: '#be4b87', cost: 18500, rarity: 'Legendary', desc: 'Soft rose-pink commemorative finish painted onto veteran escort hulls returning from long perimeter rotations.' },
  void_slate: { name: 'Void Slate', color: '#1e1b2e', stroke: '#55457d', cost: 19500, rarity: 'Legendary', desc: 'Low-reflectance midnight violet plating finished with a faint luminescent trim for visibility in dark corridors.' },
  neon_matrix: { name: 'Neon Matrix', color: '#22c55e', stroke: '#14532d', cost: 21000, rarity: 'Legendary', desc: 'Signal-laced emerald lattice developed at Signal Hub Four to keep squad markers legible under blackout interference.' },
  supernova_gold: { name: 'Supernova Gold', color: '#fbbf24', stroke: '#b45309', cost: 22500, rarity: 'Legendary', desc: 'Polished ceremonial aurum plating forged in the Central Foundry for distinguished Gestaldian defense commanders.' },
  cyber_syndicate: { name: 'Cyber Syndicate', color: '#f43f5e', stroke: '#881337', cost: 24000, rarity: 'Legendary', desc: 'Bright crimson-rose stealth casing issued to long-range recon wings operating behind Vastonian lines.' },

  astral_pulse: { name: 'Astral Pulse', rarity: 'Mythical', cost: 38000, isGradient: true, gradientColors: ['#38bdf8', '#818cf8', '#c084fc'], gradientStops: [0, 0.5, 1], stroke: '#4f46e5', desc: 'Experimental High Spire prism finish blending sky cyan, periwinkle, and soft violet telemetry bands across reinforced vanguard hulls.' },
  solar_nova: { name: 'Solar Nova', rarity: 'Mythical', cost: 45000, isGradient: true, gradientColors: ['#fcd34d', '#f97316', '#e11d48'], gradientStops: [0, 0.5, 1], stroke: '#be123c', desc: 'Multi-layered thermal glaze cured in Central Foundry blast kilns, shifting smoothly from sunlit gold through amber orange to crimson rose.' },
  neon_aurora: { name: 'Neon Aurora', rarity: 'Mythical', cost: 56000, isGradient: true, gradientColors: ['#34d399', '#22d3ee', '#3b82f6'], gradientStops: [0, 0.5, 1], stroke: '#0e7490', desc: 'Cold-climate luminescent coat formulated for northern ridge pickets, sweeping evenly from mint emerald through aqua cyan to cobalt blue.' },
  void_singularity: { name: 'Void Singularity', rarity: 'Mythical', cost: 75000, isGradient: true, gradientColors: ['#312e81', '#7c3aed', '#e879f9'], gradientStops: [0, 0.52, 1], stroke: '#4c1d95', desc: 'Prototype Vault Seven interference laminate shifting from deep midnight indigo through royal violet to a luminous orchid rim.' }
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

export function getThemeFill(theme) {
  if (!theme) return '#00b2e1';
  if (theme.isGradient && Array.isArray(theme.gradientColors) && theme.gradientColors.length > 0) {
    return {
      isGradient: true,
      colors: theme.gradientColors,
      stops: theme.gradientStops,
      stroke: theme.stroke,
      animated: theme.animated !== false
    };
  }
  return theme.color || '#00b2e1';
}

export function normalizeHexColor(hex, fallback = '#00b2e1') {
  if (typeof hex !== 'string') return fallback;
  let trimmed = hex.trim();
  if (!trimmed) return fallback;
  if (!trimmed.startsWith('#')) trimmed = `#${trimmed}`;
  if (/^#[0-9a-f]{3}$/i.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  if (/^#[0-9a-f]{6}$/i.test(trimmed)) {
    return trimmed.toLowerCase();
  }
  return fallback;
}

export const DEFAULT_CUSTOM_GRADIENT_COLORS = ['#38bdf8', '#818cf8', '#c084fc'];

export function normalizeCustomColorConfig(rawConfig, fallbackHex = '#00b2e1') {
  const safeFallback = normalizeHexColor(fallbackHex, '#00b2e1');
  if (typeof rawConfig === 'string') {
    return {
      mode: 'flat',
      color: normalizeHexColor(rawConfig, safeFallback),
      gradientColors: [...DEFAULT_CUSTOM_GRADIENT_COLORS],
      animated: true,
      customStroke: null
    };
  }
  const src = (rawConfig && typeof rawConfig === 'object') ? rawConfig : {};
  const mode = src.mode === 'gradient' ? 'gradient' : 'flat';
  const color = normalizeHexColor(src.color ?? src.customColor, safeFallback);
  const rawStops = Array.isArray(src.gradientColors)
    ? src.gradientColors
    : (Array.isArray(src.colors) ? src.colors : DEFAULT_CUSTOM_GRADIENT_COLORS);
  const validStops = rawStops
    .map(c => normalizeHexColor(c, ''))
    .filter(Boolean)
    .slice(0, 4);
  const gradientColors = validStops.length >= 2
    ? validStops
    : [...DEFAULT_CUSTOM_GRADIENT_COLORS];
  const rawStroke = src.customStroke ?? src.stroke ?? null;
  const customStroke = rawStroke ? normalizeHexColor(rawStroke, '') || null : null;

  return {
    mode,
    color,
    gradientColors,
    animated: src.animated !== false,
    customStroke
  };
}

export function getCustomColorInput(data) {
  if (!data || typeof data !== 'object') return '#00b2e1';
  const fallback = normalizeHexColor(data.customColor, '#00b2e1');
  if (data.customColorConfig && typeof data.customColorConfig === 'object') {
    return normalizeCustomColorConfig(data.customColorConfig, fallback);
  }
  return fallback;
}

export function resolveThemeFillAndStroke(activeColorKey = 'default', customColor = '#00b2e1', fallbackFill = '#00b2e1', fallbackStroke = '#0083a8') {
  if (activeColorKey === 'custom') {
    if (customColor && typeof customColor === 'object') {
      const cfg = normalizeCustomColorConfig(customColor, fallbackFill);
      if (cfg.mode === 'gradient' && cfg.gradientColors.length >= 2) {
        const cols = cfg.gradientColors;
        const stops = cols.map((_, i) => i / (cols.length - 1));
        const hasCustomStroke = Boolean(cfg.customStroke);
        const strokeColor = cfg.customStroke || computeStrokeColor(cols[0]);
        return {
          fillColor: {
            isGradient: true,
            colors: cols,
            stops,
            stroke: strokeColor,
            hasCustomStroke,
            animated: cfg.animated !== false
          },
          strokeColor
        };
      }
      const fill = cfg.color || fallbackFill;
      return {
        fillColor: fill,
        strokeColor: cfg.customStroke || computeStrokeColor(fill)
      };
    }
    const fill = customColor || fallbackFill;
    return {
      fillColor: fill,
      strokeColor: computeStrokeColor(fill)
    };
  }
  const normalizedKey = (activeColorKey === 'cyan' || activeColorKey === 'classic') ? 'default' : activeColorKey;
  const theme = COLOR_THEMES[normalizedKey];
  if (theme) {
    const fillColor = getThemeFill(theme);
    return {
      fillColor,
      strokeColor: theme.stroke || computeStrokeColor(fillColor)
    };
  }
  return {
    fillColor: fallbackFill,
    strokeColor: fallbackStroke
  };
}

export function resolveSolidColor(fill, fallback = '#00b2e1') {
  if (fill && typeof fill === 'object' && fill.isGradient) {
    return (Array.isArray(fill.colors) && fill.colors[0]) || fallback;
  }
  if (typeof fill === 'string' && fill.trim()) return fill;
  return fallback;
}

export function resolveCssFill(fill, fallback = '#00b2e1') {
  if (fill && typeof fill === 'object' && fill.isGradient) {
    const cols = Array.isArray(fill.colors) && fill.colors.length > 0 ? fill.colors : [fallback];
    if (cols.length === 1) return cols[0];
    const stops = Array.isArray(fill.stops) && fill.stops.length === cols.length
      ? fill.stops
      : cols.map((_, i) => i / (cols.length - 1));
    const parts = GRADIENT_WAVE_STOPS.map((u) => {
      const [r, g, b] = sampleStaticGradientRgb(cols, stops, u);
      return `${rgbToHex(r, g, b)} ${Math.round(u * 1000) / 10}%`;
    });
    return `linear-gradient(135deg, ${parts.join(', ')})`;
  }
  if (typeof fill === 'string' && fill.trim()) return fill;
  return fallback;
}

export function serializeFillKey(fill) {
  if (fill && typeof fill === 'object' && fill.isGradient) {
    const cols = Array.isArray(fill.colors) ? fill.colors.join(',') : '';
    const stops = Array.isArray(fill.stops) ? fill.stops.join(',') : '';
    const customStroke = fill.hasCustomStroke && fill.stroke ? `:s=${fill.stroke}` : '';
    const animFlag = fill.animated === false ? ':static' : '';
    return `grad:${cols}:${stops}${customStroke}${animFlag}`;
  }
  return String(fill || '');
}

const GRADIENT_ANIMATION_CYCLE_SEC = 9.0;
const GRADIENT_SWAY_SPEED = 0.42;
const GRADIENT_SWAY_ANGLE = 0.26;
const GRADIENT_WAVE_STOPS = [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
const hexRgbCache = new Map();
let reducedMotionMedia = null;
let cachedReducedMotion = false;

export function isReducedMotionActive() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  if (!reducedMotionMedia) {
    reducedMotionMedia = window.matchMedia('(prefers-reduced-motion: reduce)');
    cachedReducedMotion = Boolean(reducedMotionMedia.matches);
    const onChange = (e) => {
      cachedReducedMotion = Boolean(e.matches);
    };
    if (typeof reducedMotionMedia.addEventListener === 'function') {
      reducedMotionMedia.addEventListener('change', onChange);
    } else if (typeof reducedMotionMedia.addListener === 'function') {
      reducedMotionMedia.addListener(onChange);
    }
  }
  return cachedReducedMotion;
}

function parseHexRgb(hex) {
  if (typeof hex !== 'string') return [0, 178, 225, 0, Math.pow(178 / 255, 2.2), Math.pow(225 / 255, 2.2)];
  const cached = hexRgbCache.get(hex);
  if (cached) return cached;
  let c = hex.replace('#', '').trim();
  if (c.length === 3) {
    c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
  }
  if (c.length !== 6) {
    const fallback = [0, 178, 225, 0, Math.pow(178 / 255, 2.2), Math.pow(225 / 255, 2.2)];
    hexRgbCache.set(hex, fallback);
    return fallback;
  }
  const r = parseInt(c.substring(0, 2), 16) || 0;
  const g = parseInt(c.substring(2, 4), 16) || 0;
  const b = parseInt(c.substring(4, 6), 16) || 0;
  const rgba = [
    r,
    g,
    b,
    Math.pow(r / 255, 2.2),
    Math.pow(g / 255, 2.2),
    Math.pow(b / 255, 2.2)
  ];
  hexRgbCache.set(hex, rgba);
  return rgba;
}

function linearToSrgbByte(lin) {
  if (!Number.isFinite(lin)) return 0;
  const clamped = lin <= 0 ? 0 : (lin >= 1 ? 1 : lin);
  return Math.round(Math.pow(clamped, 1 / 2.2) * 255);
}

function evalCatmullRomChannel(p0, p1, p2, p3, f, clampToSegment = false) {
  const f2 = f * f;
  const f3 = f2 * f;
  let val = 0.5 * (
    (2 * p1) +
    (-p0 + p2) * f +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * f2 +
    (-p0 + 3 * p1 - 3 * p2 + p3) * f3
  );
  if (clampToSegment) {
    const lo = Math.min(p1, p2);
    const hi = Math.max(p1, p2);
    if (val < lo) val = lo;
    else if (val > hi) val = hi;
  }
  return val;
}

function rgbToStrokeRgb(r, g, b) {
  const maxChannel = Math.max(r, g, b);
  const normR = r * 0.74;
  const normG = g * 0.74;
  const normB = b * 0.74;
  if (maxChannel >= 52) {
    return [
      Math.round(normR),
      Math.round(normG),
      Math.round(normB)
    ];
  }
  const darkR = Math.min(255, r + 36);
  const darkG = Math.min(255, g + 36);
  const darkB = Math.min(255, b + 36);
  const t = Math.max(0, Math.min(1, (52 - maxChannel) / 52));
  const s = t * t * (3 - 2 * t);
  return [
    Math.round(normR + (darkR - normR) * s),
    Math.round(normG + (darkG - normG) * s),
    Math.round(normB + (darkB - normB) * s)
  ];
}

function rgbToHex(r, g, b) {
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

function samplePingPongRgb(cols, t) {
  const len = cols.length;
  if (len <= 1) {
    const c = parseHexRgb(cols[0]);
    return [c[0], c[1], c[2]];
  }
  const nSeg = len === 2 ? 2 : 2 * (len - 1);
  const norm = ((t % 1) + 1) % 1;
  const scaled = norm * nSeg;
  const idx = Math.floor(scaled) % nSeg;
  const f = scaled - Math.floor(scaled);
  const wrap = (i) => ((i % nSeg) + nSeg) % nSeg;
  const mapIdx = (i) => (i < len ? i : nSeg - i);

  const p0 = parseHexRgb(cols[mapIdx(wrap(idx - 1))]);
  const p1 = parseHexRgb(cols[mapIdx(idx)]);
  const p2 = parseHexRgb(cols[mapIdx(wrap(idx + 1))]);
  const p3 = parseHexRgb(cols[mapIdx(wrap(idx + 2))]);

  return [
    linearToSrgbByte(evalCatmullRomChannel(p0[3], p1[3], p2[3], p3[3], f, false)),
    linearToSrgbByte(evalCatmullRomChannel(p0[4], p1[4], p2[4], p3[4], f, false)),
    linearToSrgbByte(evalCatmullRomChannel(p0[5], p1[5], p2[5], p3[5], f, false))
  ];
}

function sampleStaticGradientRgb(cols, stops, u) {
  const len = cols.length;
  if (len <= 1) {
    const c = parseHexRgb(cols[0]);
    return [c[0], c[1], c[2]];
  }
  const normStops = Array.isArray(stops) && stops.length === len
    ? stops.map(s => Math.max(0, Math.min(1, Number(s) || 0)))
    : cols.map((_, i) => i / (len - 1));
  const clampedU = Math.max(0, Math.min(1, Number(u) || 0));
  if (clampedU <= normStops[0]) {
    const c = parseHexRgb(cols[0]);
    return [c[0], c[1], c[2]];
  }
  if (clampedU >= normStops[len - 1]) {
    const c = parseHexRgb(cols[len - 1]);
    return [c[0], c[1], c[2]];
  }
  let seg = 0;
  for (let i = 0; i < len - 1; i++) {
    if (clampedU >= normStops[i] && clampedU <= normStops[i + 1]) {
      seg = i;
      break;
    }
  }
  const s0 = normStops[seg];
  const s1 = normStops[seg + 1];
  const span = Math.max(1e-6, s1 - s0);
  const f = Math.max(0, Math.min(1, (clampedU - s0) / span));

  const p0 = parseHexRgb(cols[Math.max(0, seg - 1)]);
  const p1 = parseHexRgb(cols[seg]);
  const p2 = parseHexRgb(cols[seg + 1]);
  const p3 = parseHexRgb(cols[Math.min(len - 1, seg + 2)]);

  return [
    linearToSrgbByte(evalCatmullRomChannel(p0[3], p1[3], p2[3], p3[3], f, true)),
    linearToSrgbByte(evalCatmullRomChannel(p0[4], p1[4], p2[4], p3[4], f, true)),
    linearToSrgbByte(evalCatmullRomChannel(p0[5], p1[5], p2[5], p3[5], f, true))
  ];
}

function getGradientTimeSeconds() {
  if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
    return performance.now() * 0.001;
  }
  return Date.now() * 0.001;
}

export function getAnimatedSvgGradientStops(cols) {
  if (!Array.isArray(cols) || cols.length < 2) return null;
  const keyframeCount = 12;
  return GRADIENT_WAVE_STOPS.map((u) => {
    const fillFrames = [];
    const strokeFrames = [];
    for (let k = 0; k <= keyframeCount; k++) {
      const phase = k / keyframeCount;
      const [r, g, b] = samplePingPongRgb(cols, phase + u * 0.5);
      const [sr, sg, sb] = rgbToStrokeRgb(r, g, b);
      fillFrames.push(rgbToHex(r, g, b));
      strokeFrames.push(rgbToHex(sr, sg, sb));
    }
    return {
      offsetPct: Math.round(u * 1000) / 10,
      initialFill: fillFrames[0],
      initialStroke: strokeFrames[0],
      fillValues: fillFrames.join(';'),
      strokeValues: strokeFrames.join(';')
    };
  });
}

export function getStaticSvgGradientStops(cols, stops = null) {
  if (!Array.isArray(cols) || cols.length < 2) return null;
  return GRADIENT_WAVE_STOPS.map((u) => {
    const [r, g, b] = sampleStaticGradientRgb(cols, stops, u);
    const [sr, sg, sb] = rgbToStrokeRgb(r, g, b);
    return {
      offsetPct: Math.round(u * 1000) / 10,
      fillHex: rgbToHex(r, g, b),
      strokeHex: rgbToHex(sr, sg, sb)
    };
  });
}

const _staticGradStopCache = new WeakMap();
const _animGradStopCache = new WeakMap();

function getCachedStaticGradientColors(fill, cols, asStroke) {
  let entry = _staticGradStopCache.get(fill);
  if (!entry) {
    const stops = Array.isArray(fill.stops) && fill.stops.length === cols.length
      ? fill.stops
      : cols.map((_, i) => i / (cols.length - 1));
    const fillColors = new Array(GRADIENT_WAVE_STOPS.length);
    const strokeColors = new Array(GRADIENT_WAVE_STOPS.length);
    for (let i = 0; i < GRADIENT_WAVE_STOPS.length; i++) {
      const [cr, cg, cb] = sampleStaticGradientRgb(cols, stops, GRADIENT_WAVE_STOPS[i]);
      fillColors[i] = `rgb(${cr},${cg},${cb})`;
      const [sr, sg, sb] = rgbToStrokeRgb(cr, cg, cb);
      strokeColors[i] = `rgb(${sr},${sg},${sb})`;
    }
    entry = { fillColors, strokeColors };
    _staticGradStopCache.set(fill, entry);
  }
  return asStroke ? entry.strokeColors : entry.fillColors;
}

function getCachedAnimatedGradientFrame(fill, cols) {
  const nowSec = getGradientTimeSeconds();
  const tick = Math.floor(nowSec * 60);
  let entry = _animGradStopCache.get(fill);
  if (!entry || entry.tick !== tick) {
    const phase = (nowSec / GRADIENT_ANIMATION_CYCLE_SEC) % 1;
    const theta = Math.PI * 0.25 + Math.sin(nowSec * GRADIENT_SWAY_SPEED) * GRADIENT_SWAY_ANGLE;
    const fillColors = entry ? entry.fillColors : new Array(GRADIENT_WAVE_STOPS.length);
    const strokeColors = entry ? entry.strokeColors : new Array(GRADIENT_WAVE_STOPS.length);
    for (let i = 0; i < GRADIENT_WAVE_STOPS.length; i++) {
      const u = GRADIENT_WAVE_STOPS[i];
      const [cr, cg, cb] = samplePingPongRgb(cols, phase + u * 0.5);
      fillColors[i] = `rgb(${cr},${cg},${cb})`;
      const [sr, sg, sb] = rgbToStrokeRgb(cr, cg, cb);
      strokeColors[i] = `rgb(${sr},${sg},${sb})`;
    }
    entry = { tick, cosT: Math.cos(theta), sinT: Math.sin(theta), fillColors, strokeColors };
    _animGradStopCache.set(fill, entry);
  }
  return entry;
}

function createCanvasThemeGradient(ctx, fill, cx, cy, radius, asStroke = false) {
  const cols = Array.isArray(fill.colors) && fill.colors.length > 0 ? fill.colors : ['#00b2e1'];
  if (cols.length === 1) {
    return asStroke ? computeStrokeColor(cols[0]) : cols[0];
  }
  const r = Math.max(1, Number.isFinite(radius) ? radius : 20);
  const spanR = r * 1.12;
  const animated = fill.animated !== false && !isReducedMotionActive();
  if (!animated) {
    const d = spanR * Math.SQRT1_2;
    const grad = ctx.createLinearGradient(cx - d, cy - d, cx + d, cy + d);
    const stopColors = getCachedStaticGradientColors(fill, cols, asStroke);
    for (let i = 0; i < GRADIENT_WAVE_STOPS.length; i++) {
      grad.addColorStop(GRADIENT_WAVE_STOPS[i], stopColors[i]);
    }
    return grad;
  }

  const frame = getCachedAnimatedGradientFrame(fill, cols);
  const dx = spanR * frame.cosT;
  const dy = spanR * frame.sinT;
  const grad = ctx.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy);
  const stopColors = asStroke ? frame.strokeColors : frame.fillColors;

  for (let i = 0; i < GRADIENT_WAVE_STOPS.length; i++) {
    grad.addColorStop(GRADIENT_WAVE_STOPS[i], stopColors[i]);
  }
  return grad;
}

export function applyCanvasFill(ctx, fill, cx = 0, cy = 0, radius = 20) {
  if (fill && typeof fill === 'object' && fill.isGradient) {
    return createCanvasThemeGradient(ctx, fill, cx, cy, radius, false);
  }
  return fill;
}

export function applyCanvasStroke(ctx, fill, stroke, cx = 0, cy = 0, radius = 20) {
  if (fill && typeof fill === 'object' && fill.isGradient) {
    if (fill.hasCustomStroke && (stroke || fill.stroke)) {
      return stroke || fill.stroke;
    }
    const cols = Array.isArray(fill.colors) && fill.colors.length > 1 ? fill.colors : null;
    if (!cols) return stroke;
    return createCanvasThemeGradient(ctx, fill, cx, cy, radius, true);
  }
  return stroke;
}

export const ALLY_CONFIG = {
  maxAllies: 3,
  slotCosts: [8000, 20000, 45000],
  bleedoutDuration: 15.0,
  reviveDuration: 5.0,
  reviveRadius: 105,
  reviveDecayRate: 0.4,
  reviveHpRatio: 0.5,
  iFrameAfterRevive: 2.0,
  respawnWaveDelay: 3,
  callsigns: ['Marcus', 'Ivan', 'Ramiel'],
  roster: [
    {
      slot: 1,
      name: 'Marcus',
      rank: 'Staff Sergeant',
      cardDesc: 'A Staff Sergeant leading his own tank crew in the 31st Gestaldian Armored Team.',
      storyParagraphs: [
        'Marcus started his service in a Gestaldian supply depot, driving recovery tractors between muddy staging yards while older crews argued over cards inside the repair bays. When a local garrison ran short of trained gunners during an autumn rotation, he volunteered for tank school and spent the next three years learning every seat inside a combat hull.',
        'By the time the 31st Gestaldian Armored Team was formed out of scattered garrison companies, Marcus had earned his stripes as a Staff Sergeant and gathered three steady crewmates who had served alongside him on the eastern salt roads. His driver, loader, and radio operator had already worked two quiet tours together before they ever painted the 31st insignia onto their turret.',
        'What kept Marcus with the 31st Gestaldian Armored Team was simple loyalty to the people who shared his hull. Even after larger battalions offered him a desk posting at central command, he turned the transfer down so he could keep his crew together on the line, checking in on neighboring tanks whenever the team stopped for the night.'
      ]
    },
    {
      slot: 2,
      name: 'Ivan',
      rank: 'Master Sergeant',
      cardDesc: 'A Master Sergeant leading a veteran tank crew in the 31st Gestaldian Armored Team.',
      storyParagraphs: [
        'Ivan had already worn out three pairs of depot boots before most recruits in the 31st Gestaldian Armored Team ever sat inside a turret ring. For over a decade he worked as a gunnery instructor in the northern reserve camps, teaching young crews how to read map grids by flashlight and how to keep steady when static crowded the radio.',
        'When older instructors were asked to transfer out and steady the newly assembled 31st Gestaldian Armored Team, Ivan agreed on one condition: that he could bring along his own longtime tank crew as a Master Sergeant. They were quiet, older hands who needed few words over the intercom to know what the next ridge or road crossing called for.',
        'Off duty, Ivan spends his evenings sitting on the engine deck with a notebook of old field rosters and a tin mug of tea, keeping an eye out for the newer crews in the 31st. Nobody on the team remembers him raising his voice over the radio, yet whenever the column sets out at dawn, everyone checks to see where Ivan and his crew have pulled into line.'
      ]
    },
    {
      slot: 3,
      name: 'Ramiel',
      rank: 'Staff Sergeant',
      cardDesc: 'A Staff Sergeant leading his own tank crew in the 31st Gestaldian Armored Team.',
      storyParagraphs: [
        'Ramiel grew up in a busy riverside town where everyone knew their neighbors, so joining the service felt natural once a few of his friends signed up for armor training. He spent his first two years riding with scouting patrols and helping depot mechanics, picking up an easygoing habit of trading stories with every driver and workshop crew along the route.',
        'After earning promotion to Staff Sergeant, Ramiel took charge of his own tank and transferred into the 31st Gestaldian Armored Team. Even though he joined without an old squad from his previous posting, he settled in with the 31st during his first week, sharing dinners at the mess tent and comparing route notes with Marcus and Ivan.',
        'Whenever the 31st Gestaldian Armored Team sets up staging camp, Ramiel is usually the first one helping neighboring crews unload supply crates or walking over to lend an extra pair of hands. On patrols, he keeps steady conversation on the team radio and stays right in the middle of the formation.'
      ]
    }
  ],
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
    fallbackTargets: ['coordinator', 'leader', 'minister', 'managerdrive', 'automanager', 'controller', 'conductor', 'superintendent', 'inspector', 'manager', 'captain', 'productionist', 'baltimore', 'hangar', 'cruiserdrive', 'guster', 'brisker', 'dopeseer', 'mosey', 'issuer', 'junkie', 'overdose', 'doperdrive', 'autodoper', 'megaspawner', 'spawnerdrive', 'laborer', 'foundry', 'handler', 'foreman', 'factory', 'autofactory', 'banshee', 'pixie', 'overdoubletwin', 'overdoublegunner', 'overtrapguard', 'peashooter', 'coalesce', 'commander', 'carrier', 'autocruiser', 'autooverseer', 'overdrive', 'fortress', 'spawner', 'doper', 'overseer'],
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
    fallbackTargets: ['streamliner', 'autominigun', 'cropduster', 'zipper', 'widget', 'machgun', 'nailgun', 'machinegunner', 'battery', 'rimfire', 'volley', 'corvette', 'equalizer', 'heat', 'combo', 'auto4', 'autoauto3', 'mega3', 'crowbar', 'pinwheel', 'cyclone', 'triplegunner', 'hewngunner', 'autotwinflankgunner', 'bentdoublegunner', 'bentdoubleminigun', 'flexedgunner', 'flexedminigun', 'shredder', 'spambrid', 'junker', 'doubleflankgunner', 'doublenailgun', 'doublemachinegunner', 'doublebattery', 'doublerimfire', 'doublevolley', 'doublecorvette', 'overgunner', 'gunnertrapper', 'mortar', 'beekeeper', 'autoartillery', 'foctillery', 'force', 'discharger', 'blare', 'outrider', 'unity', 'gatlinggun', 'gunner'],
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
    fallbackTargets: ['heptashot', 'flexedhybrid', 'quintuplet', 'crackshot', 'autopentashot', 'pentuplex', 'dauber', 'smearer', 'autospreadshot', 'overshot', 'bentsynthesis', 'hatcher', 'benthybriddrive', 'bentcrossbreed', 'triprid', 'splithybrid', 'autobenthybrid', 'doubletriplet', 'benttriple', 'tripleflanktwin', 'hewntriple', 'cleft', 'skewndouble', 'autohewndouble', 'hewnflankdouble', 'megaautotwinflank', 'tripleautotwinflank', 'autobenttwinflank', 'autoflanktwinflank', 'bentflankdouble', 'pentadouble', 'doublespreadshot', 'splitdouble', 'hipwatch', 'scuffler', 'canvasser', 'tension', 'doubledual', 'threefold', 'flintlock', 'triplet', 'spreadshot', 'benthybrid', 'autotripleshot', 'autohexatank', 'mingler', 'combo', 'triplex', 'quadruplex', 'redistributor', 'atomizer', 'focal', 'foamer', 'shower', 'autosprayer', 'frother', 'jalopy', 'polluter', 'autodiesel', 'gadgetgun', 'sprayer', 'diesel', 'tripleshot'],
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
    fallbackTargets: ['stalker', 'predator', 'xhunter', 'autohunter', 'poacher', 'ordnance', 'megahunter', 'prober', 'scoper', 'butcher', 'reverberator', 'machgun', 'subverter', 'zipper', 'widget', 'deadeye', 'revolver', 'nimrod', 'fork', 'bushwhacker', 'executor', 'railgun', 'coilgun', 'sharpshooter', 'buttbuttin', 'autoassassin', 'hitman', 'sniper3', 'enforcer', 'courser', 'duo', 'mono', 'assistant', 'autosingle', 'single', 'doubledual', 'threefold', 'dual', 'doublemusket', 'flintlock', 'musket', 'crossbow', 'ballista', 'armsman', 'autorifle', 'ransacker', 'thunderclap', 'assassin'],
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
    fallbackTargets: ['decimator', 'harrier', 'toppler', 'orbitalstrike', 'deathstar', 'seriemas', 'supplant', 'pumper', 'ruination', 'bruiser', 'boomstick', 'autodestroyer', 'hurler', 'slinker', 'hybrid', 'queller', 'force', 'megahunter', 'subverter', 'conqueror', 'blower', 'constructor', 'firework', 'fieldgun', 'twister', 'beehive', 'pitcher', 'projector', 'heaver', 'autolauncher', 'launcherhurler', 'inception', 'rocketeer', 'destroyer'],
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
    fallbackTargets: ['pumper', 'pelletshot', 'sawedoff', 'shotgun'],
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
    fallbackTargets: ['megasmasher', 'landmine', 'autosmasher', 'bonker', 'banger', 'smasherdrifter', 'accelerator', 'oversmasher', 'pion', 'revolutioner', 'smasher'],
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
    fallbackTargets: ['gunnertrapper', 'equalizer', 'doubleequalizer', 'satellite', 'autotrapguard', 'peashooter', 'incarcerator', 'mechguard', 'tritrapguard', 'garrison', 'overtrapguard', 'custodian', 'tricker', 'tripen', 'trimech', 'prodigy', 'trimegatrapper', 'tripletwintrapper', 'hewntrapper', 'autotwintrapperflank', 'bentdoubletrapper', 'doubleflanktrapper', 'guardrail', 'sealer', 'setup', 'pentatrapper', 'fungus', 'bentcatcher', 'striker', 'automachinetrapper', 'autotwintrapper', 'megatwintrapper', 'machinemegatrapper', 'hutch', 'pen', 'mech', 'operator', 'interner', 'autopen', 'cobbler', 'automech', 'sawedoff', 'sty', 'technician', 'cog', 'expeller', 'coalesce', 'bulwark', 'bushwhacker', 'ransacker', 'outrider', 'butcher', 'executor', 'bomber', 'conqueror', 'constructor', 'autobuilder', 'engineer', 'forger', 'discharger', 'boomer', 'assembler', 'stall', 'fashioner', 'charger', 'blockade', 'chipmunk', 'fortress', 'septatrapper', 'architect', 'barricade', 'frother', 'dieseltrapper', 'scout', 'encircler', 'machinemech', 'trimachine', 'deviation', 'hexatrapper', 'tritrapper', 'overtrapper', 'trapper'],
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
    fallbackTargets: ['conductor', 'conjurer', 'pentaseer', 'underdrive', 'autounderseer', 'maleficitor', 'infestor', 'prodigy', 'overlord', 'battleship', 'underseer', 'overseer'],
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
    fallbackTargets: ['drifter', 'sidewinder', 'skyfinder', 'interceptor', 'autobooster', 'condor', 'avian', 'raven', 'shoebill', 'erne', 'booster', 'vulture', 'falcon', 'phoenix', 'eagle', 'defect', 'deficiency', 'bozo', 'cockatiel', 'integrator', 'quadangle', 'contestant', 'bomber', 'autotriangle', 'surfer', 'triangle', 'autotank'],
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

