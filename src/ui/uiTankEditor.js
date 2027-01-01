/**
 * FALO.IO — DIEP-STYLE TANK EDITOR WORKSHOP
 * Full interactive tank designer with canvas gizmos, custom barrel vertex point editing,
 * layer hierarchy & grouping, projectile library, body parts (looks/hitbox/aura),
 * stat cap bars, necromancy & invisibility settings, Personal Armory pack manager, and code export/import.
 */

import { CONFIG, computeStrokeColor, applyCanvasFill, applyCanvasStroke } from '../core/config.js';
import { WEAPON_TYPE } from '../config/weapons.config.js';
import {
  EDITOR_COLOR_SWATCHES,
  NECROMANCY_SHAPES,
  STAT_CAP_KEYS,
  TIER_LEVEL_MAP,
  CANNON_SYSTEM_TYPES,
  OTHERWORLD_MODEL_OPTIONS,
  FIREPOWER_LIMIT_PER_SEC,
  FIREPOWER_LIMIT_IN_AIR,
  PROJECTILE_EDITOR_RADIUS,
  getProjectileEffectiveShape,
  createBlankCustomTank,
  createDefaultProjectile,
  createDefaultBarrel,
  createDefaultBarrelCannon,
  createDefaultBarrelMechanics,
  createDefaultTankAbilities,
  createDefaultDroneRules,
  createDefaultOtherworldPhysics,
  createDefaultStandardTurretPart,
  convertDocToEditableOtherworldParts,
  createDefaultPart,
  createDefaultOrbitShield,
  createDefaultAutoTurretGroup,
  normalizeCustomTankDoc,
  resolveEditorLayerTransform,
  computeTankFirepower,
  decompileChassisToDoc,
  encodeTankShareCode,
  decodeTankShareCode,
  estimateCustomTanksBytes,
  sanitizeTankId,
  makeUniqueId
} from '../core/customTanks.js';
import { applyBodyShade } from '../core/realTankRenderer.js';
import { generateTankSvg, drawCustomModelInCanvas, drawPreviewBodyEmblem } from './uiPreviews.js';

const MAX_HISTORY = 50;
const MAX_STORAGE_KB = 900;
const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

function clamp(v, min, max) {
  const n = Number(v);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function roundTo(v, decimals = 2) {
  const f = Math.pow(10, decimals);
  return Math.round((Number(v) || 0) * f) / f;
}

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cloneDoc(doc) {
  return JSON.parse(JSON.stringify(doc));
}

function getBarrelLocalPolygon(barrel) {
  if (Array.isArray(barrel.customVertices) && barrel.customVertices.length >= 3) {
    return barrel.customVertices.map(([x, y]) => [Number(x) || 0, Number(y) || 0]);
  }
  const len = Math.max(4, Number(barrel.length) || 96);
  const halfBase = 20 * Math.max(0.08, Number(barrel.widthBase) || 1);
  const halfTip = 20 * Math.max(0.08, Number(barrel.widthTip) || 1);
  return [
    [0, -halfBase],
    [len, -halfTip],
    [len, halfTip],
    [0, halfBase]
  ];
}

function remapBarrelVertices(verts, oldLen, oldWb, oldWt, newLen, newWb, newWt) {
  if (!Array.isArray(verts) || verts.length < 3) return null;
  const oL = Math.max(4, Number(oldLen) || 96);
  const oWb = Math.max(0.08, Number(oldWb) || 1);
  const oWt = Math.max(0.08, Number(oldWt) || 1);
  const nL = Math.max(4, Number(newLen) || 96);
  const nWb = Math.max(0.08, Number(newWb) || 1);
  const nWt = Math.max(0.08, Number(newWt) || 1);

  if (verts.length === 4) {
    const oHb = 20 * oWb;
    const oHt = 20 * oWt;
    const std = [
      [0, -oHb],
      [oL, -oHt],
      [oL, oHt],
      [0, oHb]
    ];
    const isStd = std.every(([sx, sy], i) => {
      const vx = Number(verts[i]?.[0]) || 0;
      const vy = Number(verts[i]?.[1]) || 0;
      return Math.abs(vx - sx) <= 1.5 && Math.abs(vy - sy) <= 1.5;
    });
    if (isStd) return null;
  }

  const sx = nL / oL;
  return verts.map(([vx, vy]) => {
    const x = Number(vx) || 0;
    const y = Number(vy) || 0;
    const t = clamp(x / oL, 0, 1);
    const sy = (nWb / oWb) * (1 - t) + (nWt / oWt) * t;
    return [roundTo(x * sx, 1), roundTo(y * sy, 1)];
  });
}

function getStarInnerRadiusFactor(sides) {
  if (sides === 3) return 0.28;
  if (sides === 4) return 0.36;
  return 0.45;
}

function getPartLocalPolygon(part) {
  if (Array.isArray(part.customVertices) && part.customVertices.length >= 3) {
    return part.customVertices.map(([x, y]) => [Number(x) || 0, Number(y) || 0]);
  }
  const r = Math.max(6, Number(part.size) || 30);
  const sides = Math.round(Number(part.sides) || 0);
  const isStar = Boolean(part.isStar && sides >= 3);
  if (sides >= 3 && isStar) {
    const inner = r * getStarInnerRadiusFactor(sides);
    const pts = [];
    for (let i = 0; i < sides * 2; i++) {
      const a = (i * Math.PI) / sides;
      const rad = i % 2 === 0 ? r : inner;
      pts.push([roundTo(Math.cos(a) * rad, 1), roundTo(Math.sin(a) * rad, 1)]);
    }
    return pts;
  }
  const count = sides >= 3 ? sides : 8;
  const pts = [];
  for (let i = 0; i < count; i++) {
    const a = (i * Math.PI * 2) / count;
    pts.push([roundTo(Math.cos(a) * r, 1), roundTo(Math.sin(a) * r, 1)]);
  }
  return pts;
}

function remapPartVertices(verts, oldSize, newSize) {
  if (!Array.isArray(verts) || verts.length < 3) return null;
  const oS = Math.max(6, Number(oldSize) || 30);
  const nS = Math.max(6, Number(newSize) || 30);
  const scale = nS / oS;
  return verts.map(([vx, vy]) => [
    roundTo((Number(vx) || 0) * scale, 1),
    roundTo((Number(vy) || 0) * scale, 1)
  ]);
}

function getLayerLocalPolygon(layer) {
  if (!layer) return [];
  if (layer.kind === 'barrel') return getBarrelLocalPolygon(layer);
  if (layer.kind === 'part' && layer.partType !== 'orbit_shield') return getPartLocalPolygon(layer);
  return [];
}

function drawPolygonPath(ctx, cx, cy, radius, sides, rotation = 0, isStar = false) {
  ctx.beginPath();
  if (!sides || sides < 3) {
    ctx.arc(cx, cy, Math.max(1, radius), 0, Math.PI * 2);
    return;
  }
  if (isStar) {
    const inner = radius * getStarInnerRadiusFactor(sides);
    const pts = sides * 2;
    for (let i = 0; i < pts; i++) {
      const a = rotation + (i * Math.PI) / sides;
      const r = i % 2 === 0 ? radius : inner;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    return;
  }
  for (let i = 0; i < sides; i++) {
    const a = rotation + (i * Math.PI * 2) / sides;
    const px = cx + Math.cos(a) * radius;
    const py = cy + Math.sin(a) * radius;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

function pointInPolygon(px, py, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], yi = poly[i][1];
    const xj = poly[j][0], yj = poly[j][1];
    const intersect = ((yi > py) !== (yj > py)) &&
      (px < ((xj - xi) * (py - yi)) / ((yj - yi) || 1e-9) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

const MODIFIER_INFO_BY_LABEL = {
  // Tank Root
  'Name': 'Display name shown in the upgrade tree, armory, and match HUD.',
  'Tip / Description': 'Short summary shown when players inspect this tank.',
  'Base Tank ID': 'Unique key used to save, load, and link this tank in upgrade trees.',
  'Tier': 'Upgrade tier and level threshold where this tank becomes available.',
  // Movement & Durability
  'Firing mode': 'Controls whether barrels fire together, in sequence, or automatically from fire delay.',
  'Move speed': 'Scales top movement speed and acceleration compared to a standard tank.',
  'Field of view': 'Controls how far the camera zooms out so you can see enemies sooner.',
  'Shift scope': 'Lets players hold Shift to look farther in the direction of their cursor.',
  'Knockback': 'Scales how hard other tanks, bullets, or shapes push this tank back.',
  'Auto rotate': 'Spins the tank body continuously at a fixed angle per second.',
  'Base health': 'Multiplies maximum hull HP before stat points are added.',
  'Body damage': 'Scales collision damage dealt when ramming enemies or shapes.',
  'Damage resistance': 'Percentage of incoming damage reduced before it lowers HP.',
  'Regen multiplier': 'Scales how quickly natural health regeneration restores HP.',
  'Drag multiplier': 'Controls friction; lower values slide longer and higher values stop faster.',
  'Turn speed (0 = default)': 'Limits how fast the tank rotates toward the cursor. Set to 0 for instant aiming.',
  'Breaks trees on contact': 'Allows the tank to smash through solid trees when colliding with them.',
  // Abilities & Special Systems
  'Dash ability (Smasher)': 'Grants an active burst dash forward when triggered in battle.',
  'Dash cooldown': 'Seconds players must wait before dashing again.',
  'Healer class': 'Marks this tank as a healer and enables steady passive self-healing.',
  'Self-heal % / sec': 'Percent of maximum health restored automatically each second.',
  'Contact healer (Physician)': 'Heals nearby teammates on touch while keeping ally contact gentle.',
  'Contact heal / sec': 'Flat HP restored per second to allies touching this tank.',
  'Contact heal % / sec': 'Extra healing per second scaled to the touched ally max HP.',
  'Heal power scale': 'Multiplier controlling how strongly stat upgrades boost contact healing.',
  'Rotary / Gatling spin-up': 'Barrels must wind up before firing rapidly, like a gatling gun.',
  'Rotary barrel count': 'Number of visual barrels rotating around the gatling drum.',
  'Spin-up time': 'Seconds of holding fire needed to reach firing speed.',
  'Spin-down time': 'Seconds it takes for the rotary drum to coast back to a stop.',
  'Fire threshold': 'Spin ratio (0 to 1) required before shots start leaving the barrel.',
  'Max spin speed': 'Top angular speed of the rotary drum at full wind-up.',
  'Spread radius': 'Distance each rotating barrel sits off the central axis.',
  'Satellite ring class (Whirlwind)': 'Spawns drones into an adjustable ring that orbits around the tank.',
  'Max satellites': 'Maximum number of orbiting satellites active at one time.',
  'Min orbit radius': 'Closest distance players can pull the satellite ring inward.',
  'Default orbit radius': 'Starting distance of the orbiting satellite ring.',
  'Max orbit radius': 'Farthest distance players can push the satellite ring outward.',
  'Orbit angular speed': 'How fast satellites circle the tank; negative values reverse direction.',
  'Secondary auto-fire': 'Lets right-click or secondary barrels fire automatically when eligible.',
  'Spacebar fires secondary': 'Allows pressing Space to trigger secondary barrels alongside right-click.',
  'Right-click aim lock': 'Locks the turret direction while holding right-click for steady aiming.',
  // Drone & Spawner Rules
  'Unlimited drones': 'Removes the global drone cap so spawners keep producing drones.',
  'Manual drone spawn (hold fire)': 'Drones only spawn while the player holds the fire key.',
  'Sequential drone spawn': 'Spawners take turns creating drones one barrel at a time.',
  'Passive drone respawn': 'Replaces lost drones automatically over time without firing.',
  'Clear drones on upgrade': 'Removes existing drones when evolving into this tank.',
  'Starter drone cap': 'Maximum drones available before investing Reload points.',
  'Base max drones': 'Baseline drone limit used before barrel or stat scaling.',
  'Drones per reload pt': 'Extra max drones gained for each point spent in Reload.',
  // Invisibility
  'Invisible': 'Fades this tank out of sight so it can ambush enemies.',
  'Movement reveals': 'When on, moving breaks cloak. When off, you can move while staying hidden.',
  'Time to vanish': 'Seconds needed to fade completely from visible to cloaked.',
  'Reveal distance': 'How close an enemy must get to spot this tank while cloaked.',
  'Hits to reveal': 'Number of hits required to briefly expose the cloaked tank.',
  // Tank Body
  'Chassis type': 'Selects a standard geometric hull, editable Otherworld parts, or a preset historical hull.',
  'Show blank hull base plate': 'Draws the simple rectangular hull plate beneath your custom parts.',
  'Show animated tracks': 'Draws moving tank treads along the sides of the hull.',
  'Hull length': 'Scales the front-to-back length of the blank base hull and tracks.',
  'Hull width': 'Scales the side-to-side width of the blank base hull and tracks.',
  'Load editable parts from Otherworld tank': 'Imports a historical tank decomposed into editable hull, turret, and detail parts.',
  'Historical hull preset': 'Chooses which pre-built historical tank model to render.',
  'Body sides (circle)': 'Number of polygon sides for the body hull. Set to 0 for a circle.',
  'Body sides (polygon)': 'Number of polygon sides for the body hull. Set to 0 for a circle.',
  'Body sides (star)': 'Number of polygon sides for the body hull. Set to 0 for a circle.',
  'Drawn as a star': 'Indents polygon edges inward to create a pointed star shape.',
  'Angle': 'Rotation angle of this object in degrees.',
  'Body size': 'Base collision radius and visual size of the tank body.',
  'Team / equipped skin color': 'Uses the player team or active skin color instead of a fixed color.',
  'Same color as the body': 'Matches this layer fill to the tank body color automatically.',
  'Hull turn speed': 'How fast the tracked lower hull rotates when steering left or right.',
  'Turret traverse': 'Maximum speed at which the turret rotates to track your cursor.',
  'Reverse speed': 'Fraction of forward speed available when driving backward.',
  'Casemate (fixed gun arc)': 'Locks the gun to the hull with a limited forward aiming cone.',
  'Gun traverse limit': 'Degrees left and right a casemate gun can swing from center.',
  // Barrel Inspector
  'Use preset model barrel (hide custom shape)': 'Hides this custom barrel mesh and lets the preset historical model draw its own.',
  'Offset (Y Pos)': 'Shifts the barrel sideways perpendicular to its firing direction.',
  'Pivot (X / Y)': 'Point around which this layer rotates and scales.',
  'Length': 'How far the barrel extends from its base toward the muzzle.',
  'Width at base': 'Barrel thickness multiplier near the tank body.',
  'Width at tip': 'Barrel thickness multiplier at the muzzle opening.',
  'Gap (X Pos)': 'Shifts the barrel forward or backward along its firing axis.',
  'Fires': 'Chooses which projectile (or none) this barrel launches when firing.',
  'Satellite spawner (Whirlwind)': 'Makes this barrel spawn orbiting satellites instead of standard drones.',
  'Manual drone spawn': 'Spawns drones from this barrel only while holding fire.',
  'Max drones for barrel': 'Overrides the maximum drones this specific barrel can maintain.',
  // Cannon System
  'Cannon type': 'Chooses how this barrel handles ammo, heat, energy, or direct reload.',
  'Bullets in barrel (Max rack)': 'Number of shots stored in the ready rack before refilling.',
  'Rack refill speed': 'Multiplier controlling how fast ready-rack shots replenish.',
  'Fixed refill time (sec)': 'Uses an explicit refill duration in seconds instead of a speed multiplier.',
  'Refill time': 'Seconds required to refill one shot at baseline Reload.',
  'Min refill time (max reload)': 'Fastest refill time allowed with full Reload upgrades.',
  'Heat per shot': 'Heat added toward 100 each time this barrel fires.',
  'Cooling rate': 'Heat drained per second while the barrel cools down.',
  'Overheat lockout': 'Seconds the barrel stays jammed after hitting 100 heat.',
  'Max energy': 'Total capacitor energy available for firing.',
  'Energy per shot': 'Energy spent each time this barrel fires.',
  'Recharge rate': 'Energy regenerated per second after the recharge delay passes.',
  'Recharge delay': 'Wait time after firing before energy begins recharging.',
  'Hold-to-charge shot (Tesla)': 'Lets players hold fire to build a stronger, larger energy shot.',
  'Charge duration': 'Seconds of holding fire to reach maximum charge.',
  'Min charge cost ratio': 'Minimum fraction of energy spent even on a quick tap shot.',
  'Max charge damage': 'Damage multiplier at full charge.',
  'Max charge pen': 'Penetration multiplier at full charge.',
  'Max charge speed': 'Projectile speed multiplier at full charge.',
  'Max charge size': 'Projectile radius multiplier at full charge.',
  // Bullet Stats
  'Damage': 'Multiplier for HP damage dealt on impact.',
  'Penetration': 'How much durability projectiles have to pass through targets and shots.',
  'Bullet speed': 'Multiplier for how fast projectiles travel after leaving the barrel.',
  'Bullet size': 'Multiplier for projectile visual and collision radius.',
  'Reload': 'Multiplier for firing rate; higher values shoot more frequently.',
  'Spread': 'Random angular scatter applied to shots in degrees.',
  'Recoil': 'Pushback force applied to the tank when this barrel fires.',
  'Launch speed': 'Initial muzzle impulse speed before drag or acceleration settles in.',
  'Bullets per shot': 'Number of projectiles fired simultaneously in a single trigger pull.',
  'Lifetime': 'How long projectiles stay alive before expiring.',
  'Fire delay': 'Offset timing between 0 and 1 used to stagger shots across barrels.',
  'Fires while flying': 'Lets this projectile-mounted barrel shoot continuously in mid-air.',
  'Fires on burst (detonation)': 'Triggers this barrel when its parent projectile bursts.',
  'Always fire': 'Keeps this barrel firing automatically without holding the trigger.',
  'Fires on right click instead': 'Assigns this barrel to secondary fire (right-click or Space) instead of primary.',
  // Special Barrel Mechanics
  'Healing shots (Healer)': 'Turns shots into green healing rounds that repair allies instead of hurting them.',
  'Bullet speed jitter': 'Adds random speed variation between individual shots for a rougher spray.',
  'Hidden barrel (invisible spawner)': 'Hides the barrel drawing while keeping its firing position active.',
  'Draw above tank body': 'Renders this barrel on top of the hull instead of underneath it.',
  'Mount on hull': 'Fixes the barrel angle to the hull instead of rotating with the turret.',
  'Muzzle flash': 'Displays a flash, sparks, and gunsmoke puff at the muzzle when this barrel fires.',
  'Flash style': 'Selects the visual flash scale: heavy cannon, autocannon, or machine gun.',
  'Muzzle-brake side vents': 'Adds lateral flame jets from the muzzle brake sides on each shot.',
  'Wave / Sine motion (Desmos)': 'Makes bullets travel along a curving sine wave path.',
  'Min wavelength': 'Shortest wave cycle length at close aim distance.',
  'Max wavelength': 'Longest wave cycle length when aiming farther away.',
  'Amplitude ratio': 'How wide each wave curve swings relative to wavelength.',
  'Wave polarity': 'Sets whether the wave begins curving upward (+1) or downward (-1).',
  'Boomerang shot (Boomer)': 'Slows shots at a target point, hovers briefly, then pulls them back.',
  'Max range': 'Farthest distance out a boomerang shot can reach before returning.',
  'Min hover time': 'Shortest pause time at the turn-around point.',
  'Max hover time': 'Longest pause time at the turn-around point.',
  'Chain bounce (Tesla)': 'Ricochets shots automatically toward nearby enemies after each hit.',
  'Unlimited bounces': 'Allows shots to keep chaining as long as penetration remains.',
  'Chain range': 'Maximum distance to search for the next target to bounce to.',
  'Speed boost per bounce': 'Speed multiplier applied each time a shot redirects to a new target.',
  'Damage retain': 'Fraction of damage kept after each chain bounce.',
  'Pen drain mult': 'Controls how much penetration is consumed on each bounce.',
  'Set trap / Builder block': 'Fires solid blocks that travel to the cursor area and anchor in place.',
  'Cling duration': 'Seconds a trap stays anchored near its target location.',
  'Placement range': 'Maximum distance from the tank where set traps can stop.',
  'Cursor anchor': 'Places the trap at the cursor position instead of firing straight ahead.',
  'Merging traps (Assembler)': 'Allows matching traps that touch to combine into larger, stronger ones.',
  'Max merge level': 'Highest tier a merged trap can reach.',
  'Radius growth': 'Extra size added per merge level.',
  'Damage growth': 'Extra damage added per merge level.',
  'Rotary barrel index': 'Links this barrel to a specific slot order on a rotary gatling drum.',
  'Rotary drum visual': 'Draws this barrel as part of a spinning cylindrical drum.',
  // Body Part Inspector
  'Sides (0 = circle)': 'Number of polygon sides for this part. Set to 0 for a circle.',
  'Drawn as a star (trapper)': 'Indents edges inward to give this part a pointed star silhouette.',
  'Size': 'Visual radius and scale of this body part.',
  'Offset X': 'Shifts the part left or right relative to the tank center.',
  'Offset Y': 'Shifts the part up or down relative to the tank center.',
  'Rotation': 'Controls whether the part turns with aim, follows the hull, stays fixed, or spins.',
  'Spin speed': 'Rotation rate in degrees per second when Rotation is set to Spins.',
  'Armor shade': 'Lightens or darkens the part slightly relative to the body color.',
  'Type': 'Defines whether this part is decorative, a collision hitbox, an aura, or an orbit shield.',
  'Damage grows with': 'Stat upgrade that increases this hitbox collision damage.',
  'Hits go to': 'Chooses whether damage hitting this part hurts the tank, breaks the part, or is ignored.',
  'Damage taken': 'Percentage of incoming damage passed to the tank from this hitbox.',
  'Health': 'Durability of a destructible body part before it breaks.',
  'Health grows with': 'Stat upgrade that raises this part max HP.',
  'Regenerates after': 'Seconds without damage before a broken or hurt part starts healing.',
  'Regenerates faster with': 'Stat upgrade that shortens regeneration time.',
  'Health bar': 'Shows a small durability bar above this part when damaged.',
  'Aura effect': 'Chooses whether the aura damages enemies or heals nearby allies.',
  'Strength': 'Multiplier for aura damage or healing output.',
  'Grows with': 'Stat upgrade that boosts aura strength.',
  'Opacity': 'Transparency of the aura ring drawn around the tank.',
  'Show orbit ring': 'Draws the circular guide track connecting orbiting shield nodes.',
  'Shield count': 'Number of blocking shield nodes evenly spaced around the ring.',
  'Shield sides (0 = circle)': 'Polygon shape of each orbiting shield node. Set to 0 for a circle.',
  'Ring radius': 'Distance of the orbit ring from center as a multiple of body radius.',
  'Ring thickness': 'Visual line weight of the orbit ring track.',
  'Shield size': 'Radius of each shield node as a multiple of body radius.',
  'Orbit speed': 'How fast shields circle the tank; negative values reverse direction.',
  'Start angle': 'Initial angle offset of the first shield node in degrees.',
  'Parry chance': 'Chance to deflect incoming enemy bullets away on contact.',
  'Deflect pen drain': 'Penetration removed from enemy bullets when blocked by a shield.',
  'Ring color': 'Color used to draw the orbit ring track.',
  // Auto Turret Inspector
  'Base Angle': 'Default resting direction of this turret mount in degrees.',
  'Turret body size': 'Visual radius of the mounted turret cap.',
  'Targeting range': 'Maximum distance at which the turret acquires targets.',
  'Arc of fire (FOV)': 'Angular cone in front of Base Angle that the turret can scan and shoot.',
  'Uncontrolled (AI auto-aim)': 'Lets the turret automatically track and fire at nearby enemies.',
  'Manual aim override': 'Allows the player to steer this turret directly with the cursor.',
  'Hide mount circle': 'Hides the circular turret cap so only attached barrels are visible.',
  // Projectile Inspector
  'Based on': 'Selects core physics behavior: standard bullet, controllable drone, or slowing trap.',
  'Shape': 'Uses the default shape for this projectile kind or custom polygon settings.',
  'Drone style': 'Standard hovers and responds to orders; Swarm streams out and chases targets.',
  'Follows the cursor': 'Steers drones toward the player cursor during normal flight.',
  'Right click repels': 'Pushes drones away from the cursor while holding right-click.',
  'Keeps its distance (Factory)': 'Makes drones hold formation around the cursor instead of rushing straight onto it.',
  'Max drones per barrel': 'Maximum drones spawned by a single barrel firing this projectile.',
  'Trap brake drag': 'How quickly a trap slows down to a stop after launch.',
  'Spin': 'Continuous spin speed of the projectile while traveling.',
  'Right click sets it off': 'Allows right-click to detonate this projectile and fire its burst guns.',
  'Getting destroyed sets it off': 'Triggers burst guns when this projectile is destroyed by damage.',
  'Running out of time sets it off': 'Triggers burst guns automatically when projectile lifetime expires.'
};

function buildNecroShapeSvg(shape) {
  const layers = Math.max(1, shape.stackLayers || 1);
  const outerR = shape.large ? 14.5 : (shape.small ? 8.5 : 12);
  const cx = 18;
  const cy = 18;
  const scales = layers === 1
    ? [1]
    : layers === 2
      ? [1, 0.56]
      : layers === 3
        ? [1, 0.68, 0.38]
        : [1, 0.76, 0.52, 0.28];
  const els = [];
  for (let li = 0; li < scales.length; li++) {
    const r = outerR * scales[li];
    const sw = li === 0 ? 2.4 : 1.7;
    if (!shape.sides || shape.sides < 3) {
      els.push(`<circle cx="${cx}" cy="${cy}" r="${r.toFixed(1)}" fill="${shape.color}" stroke="${shape.stroke}" stroke-width="${sw}"/>`);
    } else {
      const pts = [];
      for (let i = 0; i < shape.sides; i++) {
        const a = (shape.angle || 0) + (i * Math.PI * 2) / shape.sides;
        pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
      }
      els.push(`<polygon points="${pts.join(' ')}" fill="${shape.color}" stroke="${shape.stroke}" stroke-width="${sw}" stroke-linejoin="round"/>`);
    }
  }
  return `<svg viewBox="0 0 36 36" width="26" height="26" aria-hidden="true">${els.join('')}</svg>`;
}

function buildProjectileBadgeSvg(proj, bodyColor) {
  const fill = proj.sameColorAsBody ? bodyColor : (proj.color || '#00b2e1');
  const stroke = computeStrokeColor(fill);
  const eff = getProjectileEffectiveShape(proj);
  const cx = 12, cy = 12, r = 8;
  if (!eff.sides || eff.sides < 3) {
    return `<svg viewBox="0 0 24 24" width="18" height="18"><circle cx="12" cy="12" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/></svg>`;
  }
  const pts = [];
  const rotOffset = eff.sides === 3 && !eff.isStar ? 0 : -Math.PI / 2;
  if (eff.isStar) {
    const innerRatio = getStarInnerRadiusFactor(eff.sides);
    for (let i = 0; i < eff.sides * 2; i++) {
      const a = rotOffset + (i * Math.PI) / eff.sides;
      const rr = i % 2 === 0 ? r : r * innerRatio;
      pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
    }
  } else {
    for (let i = 0; i < eff.sides; i++) {
      const a = rotOffset + (i * Math.PI * 2) / eff.sides;
      pts.push(`${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`);
    }
  }
  return `<svg viewBox="0 0 24 24" width="18" height="18"><polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/></svg>`;
}

export class TankEditorController {
  constructor(uiManager) {
    this.ui = uiManager;
    this.storage = uiManager.storage;
    this.container = document.getElementById('tank-editor-modal');

    this.isOpen = false;
    this.doc = null;
    this.editingProjectileId = null; // When non-null, canvas & layers edit this projectile
    this.selection = { type: 'tank', id: null }; // 'tank' | 'body' | 'layer' | 'projectile'
    this.selectedLayerIds = new Set();
    this.collapsedLayerGroupIds = new Set();
    this.lastSelectedLayerId = null;
    this.pointEditMode = false;
    this.cannonSystemOpen = true;
    this.bulletStatsOpen = true;
    this.barrelMechanicsOpen = false;
    this.tankAbilitiesOpen = false;
    this.droneRulesOpen = false;
    this.burstSectionOpen = true;
    this.droneBehaviourOpen = true;
    this.copiedProjectile = null;
    this.copiedLayer = null;
    this.copiedLayers = null;
    this.leftCollapsed = false;
    this.rightCollapsed = false;

    // Adjustment snapping settings (active by default when moving/sizing/rotating; hold Alt to bypass)
    this.snapEnabled = true;
    this.snapPos = 1;
    this.snapRot = 0.5;

    this.history = [];
    this.historyIndex = -1;

    // Viewport state (editor uses 2x game units: Basic body radius = 50, barrel length = 96, width = 40)
    this.zoom = 1.0;
    this.panX = 0;
    this.panY = 0;
    this.canvas = null;
    this.ctx = null;
    this.rafId = null;
    this.spinClock = 0;
    this.lastFrameTs = 0;

    // Interaction state
    this.dragState = null;
    this.hoverHandle = null;
    this.tooltip = null; // { x, y, text }
    this.spaceDown = false;
    this.layerDragId = null;
    this.contextMenuLayerId = null;

    // Sub-modals
    this.packModalOpen = false;
    this.packTab = 'armory'; // 'armory' | 'builtins' | 'import'
    this.packSearch = '';
    this.codeModalMode = null; // null | 'tank' | 'pack' | 'import'
    this.evoPickerField = null; // null | 'upgradesFrom' | 'upgradesInto'
    this.evoPickerSearch = '';
    this.evoPickerTier = 'all'; // 'all' | 'custom' | '1'..'6'

    this._saveTimer = null;
    this._saveBtnFeedbackTimer = null;
    this._closeTimer = null;
    this._saveStatusText = 'Saved';
    this._previewObserver = null;

    this._onKeyDown = this._handleKeyDown.bind(this);
    this._onKeyUp = this._handleKeyUp.bind(this);
    this._onResize = this._handleResize.bind(this);
    this._onDocClick = this._handleDocumentClick.bind(this);
    this._tipEl = null;
    this._activeTipAnchor = null;
    this._onTipOver = this._handleTipOver.bind(this);
    this._onTipOut = this._handleTipOut.bind(this);
    this._onTipClick = this._handleTipClick.bind(this);
    this._onTipScroll = this._hideTooltip.bind(this);
  }

  getTeamTheme() {
    if (this.ui && typeof this.ui.getActiveColorTheme === 'function') {
      const theme = this.ui.getActiveColorTheme();
      if (theme) {
        const fill = theme.fillColor ?? theme.body ?? '#00b2e1';
        const hex = theme.bodyHex || (typeof fill === 'string' ? fill : (Array.isArray(fill?.colors) && fill.colors[0] ? fill.colors[0] : '#00b2e1'));
        const css = theme.bodyCss || hex;
        const stroke = theme.strokeColor || theme.stroke || computeStrokeColor(hex);
        return { fill, stroke, hex, css };
      }
    }
    return { fill: '#00b2e1', stroke: '#0083a8', hex: '#00b2e1', css: '#00b2e1' };
  }

  getEffectiveBodyTheme() {
    if (!this.doc || this.doc.body.useTeamColor) {
      return this.getTeamTheme();
    }
    const hex = this.doc.body.color || '#00b2e1';
    return { fill: hex, stroke: computeStrokeColor(hex), hex, css: hex };
  }

  getEffectiveBodyColor() {
    return this.getEffectiveBodyTheme().hex;
  }

  _getActiveProjectile() {
    if (!this.editingProjectileId || !this.doc) return null;
    return (this.doc.projectiles || []).find(p => p.id === this.editingProjectileId) || null;
  }

  _getActiveLayers() {
    if (!this.doc) return [];
    const proj = this._getActiveProjectile();
    if (proj) {
      if (!Array.isArray(proj.layers) || proj.layers.length === 0) {
        proj.layers = [{ id: '__body__', kind: 'body', name: 'Body' }];
      }
      return proj.layers;
    }
    return this.doc.layers || [];
  }

  _getBarrelsFiringProjectile(projId) {
    if (!this.doc || !projId) return [];
    const names = [];
    for (const l of (this.doc.layers || [])) {
      if (l && l.kind === 'barrel' && l.fires === projId) {
        names.push(l.name || 'Barrel');
      }
    }
    for (const p of (this.doc.projectiles || [])) {
      if (!p || !Array.isArray(p.layers)) continue;
      for (const sl of p.layers) {
        if (sl && sl.kind === 'barrel' && sl.fires === projId) {
          names.push(`${p.name}: ${sl.name || 'Barrel'}`);
        }
      }
    }
    return names;
  }

  _enterProjectileEditor(projId) {
    if (!this.doc) return;
    const proj = (this.doc.projectiles || []).find(p => p.id === projId);
    if (!proj) return;
    if (!Array.isArray(proj.layers) || proj.layers.length === 0) {
      proj.layers = [{ id: '__body__', kind: 'body', name: 'Body' }];
    }
    this.editingProjectileId = proj.id;
    this.selection = { type: 'projectile', id: proj.id };
    this._clearLayerSelection();
    this.pointEditMode = false;
    this._renderAll();
  }

  _exitProjectileEditor() {
    this.editingProjectileId = null;
    this.selection = { type: 'tank', id: null };
    this._clearLayerSelection();
    this.pointEditMode = false;
    this._renderAll();
  }

  open(target = null) {
    if (!this.container) return;
    let docToLoad = null;
    const savedList = this.storage.getCustomTanks();

    if (typeof target === 'string' && target) {
      const strippedId = target.startsWith('custom_') ? target.slice('custom_'.length) : target;
      const found = savedList.find(t => t.id === target || t.id === strippedId);
      if (found) {
        docToLoad = cloneDoc(found);
      } else if (CONFIG.CHASSIS[target]) {
        docToLoad = decompileChassisToDoc(target, savedList.length + 1);
      }
    } else if (target && typeof target === 'object' && target.id) {
      docToLoad = normalizeCustomTankDoc(target, savedList.length + 1);
    }

    if (!docToLoad && savedList.length > 0) {
      docToLoad = cloneDoc(savedList[savedList.length - 1]);
    }

    this.doc = docToLoad ? normalizeCustomTankDoc(docToLoad, savedList.length + 1) : null;
    this.editingProjectileId = null;
    this.selection = { type: 'tank', id: null };
    this._clearLayerSelection();
    this._collapseAutoGroups();
    this.pointEditMode = false;
    this.packModalOpen = false;
    this.codeModalMode = null;
    this.evoPickerField = null;
    this.history = this.doc ? [cloneDoc(this.doc)] : [];
    this.historyIndex = this.doc ? 0 : -1;
    this.zoom = 1.0;
    this.panX = 0;
    this.panY = 0;

    if (this._closeTimer) {
      clearTimeout(this._closeTimer);
      this._closeTimer = null;
    }

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
    this.isOpen = true;
    this.container.classList.remove('hidden');
    if (reducedMotion) {
      this.container.classList.add('active');
    } else {
      this.container.classList.remove('active');
    }
    this._buildShell();
    this._renderAll();
    this._handleResize();
    this._renderCanvas();
    if (!reducedMotion) {
      void this.container.offsetWidth;
      this.container.classList.add('active');
    }

    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
    window.addEventListener('resize', this._onResize);
    document.addEventListener('click', this._onDocClick);
    this.container.addEventListener('pointerover', this._onTipOver);
    this.container.addEventListener('pointerout', this._onTipOut);
    this.container.addEventListener('focusin', this._onTipOver);
    this.container.addEventListener('focusout', this._onTipOut);
    this.container.addEventListener('click', this._onTipClick, true);
    this.container.addEventListener('scroll', this._onTipScroll, true);

    this.lastFrameTs = performance.now();
    this._startLoop();
    requestAnimationFrame(() => {
      if (this.isOpen) {
        this._handleResize();
        this._renderCanvas();
      }
    });
  }

  close({ immediate = false } = {}) {
    if (!this.isOpen && (!this.container || this.container.classList.contains('hidden'))) return;
    this._flushSave();
    this.isOpen = false;
    this._hideContextMenu();
    this._closeSubmodal();
    if (this._previewObserver) {
      this._previewObserver.disconnect();
      this._previewObserver = null;
    }
    if (this._saveBtnFeedbackTimer) {
      clearTimeout(this._saveBtnFeedbackTimer);
      this._saveBtnFeedbackTimer = null;
    }
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('click', this._onDocClick);
    this.container.removeEventListener('pointerover', this._onTipOver);
    this.container.removeEventListener('pointerout', this._onTipOut);
    this.container.removeEventListener('focusin', this._onTipOver);
    this.container.removeEventListener('focusout', this._onTipOut);
    this.container.removeEventListener('click', this._onTipClick, true);
    this.container.removeEventListener('scroll', this._onTipScroll, true);
    this._hideTooltip();

    if (this.ui && typeof this.ui.onCustomTanksUpdated === 'function') {
      this.ui.onCustomTanksUpdated();
    }
    if (this.ui && typeof this.ui.isGameActive === 'function' && !this.ui.isGameActive()) {
      this.ui.mainMenu?.onShow?.({ randomize: false });
    }

    if (this._closeTimer) {
      clearTimeout(this._closeTimer);
      this._closeTimer = null;
    }

    const reducedMotion = immediate || (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false);
    this.container.classList.remove('active');
    if (reducedMotion) {
      this.container.classList.add('hidden');
    } else {
      this._closeTimer = setTimeout(() => {
        this._closeTimer = null;
        if (!this.isOpen && this.container && !this.container.classList.contains('active')) {
          this.container.classList.add('hidden');
        }
      }, 390);
    }
  }

  _startLoop() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    const tick = (now) => {
      if (!this.isOpen) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastFrameTs) / 1000));
      this.lastFrameTs = now;
      this.spinClock += dt;
      this._renderCanvas();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  _commitChange({ recordHistory = true, rerenderInspector = false, rerenderLayers = false } = {}) {
    if (!this.doc) return;
    this.doc.updatedAt = Date.now();
    if (recordHistory) {
      const snap = cloneDoc(this.doc);
      if (this.historyIndex < this.history.length - 1) {
        this.history = this.history.slice(0, this.historyIndex + 1);
      }
      this.history.push(snap);
      if (this.history.length > MAX_HISTORY) {
        this.history.shift();
      }
      this.historyIndex = this.history.length - 1;
    }
    this._scheduleSave();
    this._updateTopBar();
    if (rerenderLayers) this._renderLeftPanel();
    if (rerenderInspector) this._renderRightPanel();
  }

  _scheduleSave() {
    this._saveStatusText = 'Saving...';
    if (this._saveTimer) clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => {
      this._flushSave();
    }, 240);
  }

  _flushSave() {
    if (this._saveTimer) {
      clearTimeout(this._saveTimer);
      this._saveTimer = null;
    }
    if (!this.doc) return { ok: false, error: 'No active tank' };
    const res = this.storage.saveCustomTank(this.doc);
    if (res.ok) {
      this._saveStatusText = 'Saved';
    } else {
      this._saveStatusText = res.error || 'Limit reached';
    }
    this._updateTopBar();
    if (this.ui && typeof this.ui.onCustomTanksUpdated === 'function') {
      this.ui.onCustomTanksUpdated();
    }
    return res;
  }

  undo() {
    if (this.historyIndex <= 0) return;
    this.historyIndex--;
    this.doc = cloneDoc(this.history[this.historyIndex]);
    this._validateSelection();
    this._scheduleSave();
    this._renderAll();
  }

  redo() {
    if (this.historyIndex >= this.history.length - 1) return;
    this.historyIndex++;
    this.doc = cloneDoc(this.history[this.historyIndex]);
    this._validateSelection();
    this._scheduleSave();
    this._renderAll();
  }

  _clearLayerSelection() {
    this.selectedLayerIds.clear();
    this.lastSelectedLayerId = null;
  }

  _setSingleLayerSelection(id) {
    if (!id) {
      this._clearLayerSelection();
      return;
    }
    this.selection = { type: 'layer', id };
    this.selectedLayerIds = new Set([id]);
    this.lastSelectedLayerId = id;
  }

  _collapseAutoGroups() {
    this.collapsedLayerGroupIds.clear();
    const layers = this.doc?.layers || [];
    const parentIds = new Set();
    for (const l of layers) {
      if (l && l.parentId && typeof l.id === 'string' && l.id.startsWith('ow_')) {
        parentIds.add(l.parentId);
      }
    }
    for (const pid of parentIds) this.collapsedLayerGroupIds.add(pid);
  }

  _expandAncestorsOfLayer(layerId) {
    if (!layerId) return;
    const layers = this._getActiveLayers();
    const byId = new Map(layers.map(l => [l.id, l]));
    let cur = byId.get(layerId);
    const seen = new Set();
    while (cur && cur.parentId && !seen.has(cur.id)) {
      seen.add(cur.id);
      this.collapsedLayerGroupIds.delete(cur.parentId);
      cur = byId.get(cur.parentId);
    }
  }

  _getOrderedVisibleLayerIds() {
    if (!this.doc) return [];
    const layers = this._getActiveLayers().filter(l => l && l.kind !== 'body');
    const byId = new Map(layers.map(l => [l.id, l]));
    const rootsAbove = layers.filter(l => !l.parentId && (Number(l.zOrder) || 0) > 0)
      .sort((a, b) => (Number(b.zOrder) || 0) - (Number(a.zOrder) || 0));
    const rootsBelow = layers.filter(l => !l.parentId && (Number(l.zOrder) || 0) <= 0)
      .sort((a, b) => (Number(b.zOrder) || 0) - (Number(a.zOrder) || 0));
    const orphans = layers.filter(l => l.parentId && !byId.has(l.parentId));
    const getChildren = (parentId) =>
      layers.filter(l => l.parentId === parentId).sort((a, b) => (Number(b.zOrder) || 0) - (Number(a.zOrder) || 0));

    const out = [];
    const visit = (layer, depth = 0) => {
      out.push(layer.id);
      if (depth >= 4 || this.collapsedLayerGroupIds.has(layer.id)) return;
      for (const ch of getChildren(layer.id)) visit(ch, depth + 1);
    };
    for (const r of rootsAbove) visit(r, 0);
    for (const r of rootsBelow) visit(r, 0);
    for (const o of orphans) visit(o, 0);
    return out;
  }

  _snapPos(val, baseVal = null, bypass = false) {
    if (bypass || !this.snapEnabled || !(this.snapPos > 0)) return roundTo(val, 2);
    const step = this.snapPos;
    if (baseVal !== null && Number.isFinite(baseVal)) {
      const snappedDelta = Math.round((val - baseVal) / step) * step;
      return roundTo(baseVal + snappedDelta, 3);
    }
    return roundTo(Math.round(val / step) * step, 3);
  }

  _snapRot(deg, baseDeg = null, bypass = false) {
    if (bypass || !this.snapEnabled || !(this.snapRot > 0)) return roundTo(deg, 2);
    const step = this.snapRot;
    if (baseDeg !== null && Number.isFinite(baseDeg)) {
      let diff = deg - baseDeg;
      while (diff > 180) diff -= 360;
      while (diff < -180) diff += 360;
      const snappedDiff = Math.round(diff / step) * step;
      return roundTo(baseDeg + snappedDiff, 3);
    }
    return roundTo(Math.round(deg / step) * step, 3);
  }

  _validateSelection() {
    if (!this.doc) return;
    if (this.editingProjectileId && !this.doc.projectiles.some(p => p.id === this.editingProjectileId)) {
      this.editingProjectileId = null;
    }
    const activeIds = new Set(this._getActiveLayers().filter(l => l && l.kind !== 'body').map(l => l.id));
    for (const id of Array.from(this.selectedLayerIds)) {
      if (!activeIds.has(id)) this.selectedLayerIds.delete(id);
    }
    if (this.lastSelectedLayerId && !activeIds.has(this.lastSelectedLayerId)) {
      this.lastSelectedLayerId = null;
    }
    if (this.selection.type === 'layer') {
      if (!activeIds.has(this.selection.id)) {
        const remaining = Array.from(this.selectedLayerIds);
        if (remaining.length > 0) {
          this.selection = { type: 'layer', id: remaining[remaining.length - 1] };
        } else {
          this.selection = this.editingProjectileId
            ? { type: 'projectile', id: this.editingProjectileId }
            : { type: 'tank', id: null };
          this.pointEditMode = false;
        }
      } else if (!this.selectedLayerIds.has(this.selection.id)) {
        this.selectedLayerIds.add(this.selection.id);
      }
    } else if (this.selection.type === 'projectile') {
      const exists = this.doc.projectiles.some(p => p.id === this.selection.id);
      if (!exists) {
        this.editingProjectileId = null;
        this.selection = { type: 'tank', id: null };
        this._clearLayerSelection();
      }
    }
  }

  selectItem(type, id = null, opts = {}) {
    if (type !== 'layer' || !id) {
      if (this.selection.type !== type || this.selection.id !== id) {
        this.pointEditMode = false;
      }
      if (type === 'projectile' && id) {
        this.editingProjectileId = id;
      } else if (type === 'tank' || type === 'body') {
        this.editingProjectileId = null;
      }
      this._clearLayerSelection();
      this.selection = { type, id };
      this._renderLeftPanel();
      this._renderRightPanel();
      this._updateTopBar();
      return;
    }

    const ctrl = Boolean(opts.ctrlKey || opts.metaKey);
    const shift = Boolean(opts.shiftKey);
    const fromList = Boolean(opts.fromList);

    if (shift && fromList && this.lastSelectedLayerId) {
      const ordered = this._getOrderedVisibleLayerIds();
      const idxA = ordered.indexOf(this.lastSelectedLayerId);
      const idxB = ordered.indexOf(id);
      if (idxA !== -1 && idxB !== -1) {
        if (!ctrl) this.selectedLayerIds.clear();
        const start = Math.min(idxA, idxB);
        const end = Math.max(idxA, idxB);
        for (let i = start; i <= end; i++) {
          this.selectedLayerIds.add(ordered[i]);
        }
        this.selection = { type: 'layer', id };
      } else {
        this.selectedLayerIds.add(id);
        this.lastSelectedLayerId = id;
        this.selection = { type: 'layer', id };
      }
    } else if (ctrl || shift) {
      if (this.selectedLayerIds.has(id)) {
        this.selectedLayerIds.delete(id);
        if (this.selectedLayerIds.size === 0) {
          this.lastSelectedLayerId = null;
          this.selection = this.editingProjectileId
            ? { type: 'projectile', id: this.editingProjectileId }
            : { type: 'tank', id: null };
        } else {
          const nextPrimary = Array.from(this.selectedLayerIds).pop();
          this.selection = { type: 'layer', id: nextPrimary };
        }
      } else {
        if (this.selection.type === 'layer' && this.selection.id && !this.selectedLayerIds.has(this.selection.id)) {
          this.selectedLayerIds.add(this.selection.id);
        }
        this.selectedLayerIds.add(id);
        this.lastSelectedLayerId = id;
        this.selection = { type: 'layer', id };
      }
    } else {
      if (this.selection.type !== 'layer' || this.selection.id !== id) {
        this.pointEditMode = false;
      }
      this._setSingleLayerSelection(id);
    }

    if (this.selectedLayerIds.size > 1) {
      this.pointEditMode = false;
    }

    this._expandAncestorsOfLayer(id);
    this._renderLeftPanel();
    this._renderRightPanel();
    this._updateTopBar();
  }

  _getSelectedLayer() {
    if (this.selection.type !== 'layer' || !this.doc) return null;
    return this._getActiveLayers().find(l => l.id === this.selection.id) || null;
  }

  _getSelectedLayers() {
    if (!this.doc || this.selection.type !== 'layer') return [];
    const active = this._getActiveLayers().filter(l => l && l.kind !== 'body');
    if (this.selectedLayerIds.size === 0 && this.selection.id) {
      const single = active.find(l => l.id === this.selection.id);
      return single ? [single] : [];
    }
    return active.filter(l => this.selectedLayerIds.has(l.id));
  }

  _getEffectiveTargetLayerIds(fallbackLayerId = null) {
    if (fallbackLayerId && this.selectedLayerIds.has(fallbackLayerId) && this.selectedLayerIds.size > 1) {
      return this._getSelectedLayers().map(l => l.id);
    }
    if (!fallbackLayerId && this.selectedLayerIds.size > 0) {
      return this._getSelectedLayers().map(l => l.id);
    }
    return fallbackLayerId ? [fallbackLayerId] : [];
  }

  _getSelectedProjectile() {
    if (!this.doc) return null;
    const pid = this.selection.type === 'projectile' ? this.selection.id : this.editingProjectileId;
    if (!pid) return null;
    return this.doc.projectiles.find(p => p.id === pid) || null;
  }

  // ==================== SHELL & TOP BAR ====================

  _buildShell() {
    this.container.innerHTML = `
      <div class="te-root">
        <header class="te-topbar">
          <div class="te-topbar-left">
            <span class="te-brand">TANK EDITOR</span>
            <button type="button" class="te-btn te-btn-pack" id="te-pack-btn" title="Personal Armory, Built-in Tanks & Share Codes">
              <span class="te-chev">&lsaquo;</span> Personal Armory
            </button>
            <button type="button" class="te-btn te-btn-crumb" id="te-crumb-btn" title="Return to Tank Properties">
              <span id="te-crumb-name">My Tank</span>
            </button>
          </div>
          <div class="te-topbar-center">
            <button type="button" class="te-icon-btn" id="te-undo-btn" title="Undo (Ctrl+Z)">&#8630;</button>
            <button type="button" class="te-icon-btn" id="te-redo-btn" title="Redo (Ctrl+Y)">&#8631;</button>
            <span class="te-sep"></span>
            <div class="te-snap-group" title="Adjustment snapping step for moving, sizing, and rotating (hold Alt while dragging to bypass)">
              <label class="te-snap-toggle">
                <input type="checkbox" id="te-snap-enabled" ${this.snapEnabled ? 'checked' : ''} />
                <span>Snap</span>
              </label>
              <label class="te-snap-field" title="Move / Size adjustment snap">
                <span>Move</span>
                <input type="number" id="te-snap-pos" class="te-snap-input" value="${this.snapPos}" min="0" max="50" step="any" />
              </label>
              <label class="te-snap-field" title="Rotation adjustment snap (degrees)">
                <span>Rot</span>
                <input type="number" id="te-snap-rot" class="te-snap-input" value="${this.snapRot}" min="0" max="90" step="any" />
                <span class="te-snap-unit">&deg;</span>
              </label>
            </div>
            <span class="te-sep"></span>
            <button type="button" class="te-icon-btn" id="te-zoom-out" title="Zoom Out">&minus;</button>
            <span class="te-zoom-readout" id="te-zoom-readout">100%</span>
            <button type="button" class="te-icon-btn" id="te-zoom-in" title="Zoom In">+</button>
            <button type="button" class="te-btn te-btn-sm" id="te-zoom-fit" title="Reset View">Fit</button>
          </div>
          <div class="te-topbar-right">
            <button type="button" class="te-btn te-btn-code" id="te-share-code-btn" title="Export or Import Tank Code">Code</button>
            <div class="te-storage-chip" id="te-storage-chip" title="Personal Armory local storage used">
              <span id="te-save-status">Saved</span>
              <span class="te-storage-kb" id="te-storage-kb">1 / 900 KB</span>
              <span class="te-storage-bar"><span id="te-storage-fill" class="te-storage-fill"></span></span>
            </div>
            <button type="button" class="te-btn te-btn-play" id="te-save-btn" title="Save Custom Tank to Personal Armory (Ctrl+S)">Save</button>
            <button type="button" class="te-btn te-btn-close" id="te-close-btn" title="Close Tank Editor">&times;</button>
          </div>
        </header>

        <div class="te-workspace">
          <aside class="te-sidebar te-sidebar-left" id="te-left-panel"></aside>
          <main class="te-viewport" id="te-viewport">
            <canvas class="te-canvas" id="te-canvas"></canvas>
            <div class="te-empty-workspace hidden" id="te-empty-workspace">
              <div class="te-empty-card">
                <div class="te-empty-title">No Custom Tank Open</div>
                <div class="te-empty-sub">Create a new tank from scratch, clone any built-in tank, or import a tank code.</div>
                <div class="te-empty-actions">
                  <button type="button" class="te-btn te-btn-play" id="te-empty-create-btn">+ Create New Tank</button>
                  <button type="button" class="te-btn" id="te-empty-clone-btn">Clone Built-In Tank</button>
                  <button type="button" class="te-btn te-btn-code" id="te-empty-import-btn">Import Code</button>
                </div>
              </div>
            </div>
            <div class="te-canvas-hint" id="te-canvas-hint">
              Drag handles to shape · Ctrl/Shift+Click to multi-select · Hold Alt to bypass snap · Right-click for menu
            </div>
            <div class="te-drag-tooltip hidden" id="te-drag-tooltip"></div>
          </main>
          <aside class="te-sidebar te-sidebar-right" id="te-right-panel"></aside>
        </div>

        <div class="te-context-menu hidden" id="te-context-menu"></div>
        <div class="te-submodal-backdrop hidden" id="te-submodal-backdrop"></div>
      </div>
    `;

    this.canvas = this.container.querySelector('#te-canvas');
    this.ctx = this.canvas.getContext('2d');

    this.container.querySelector('#te-pack-btn').addEventListener('click', () => this._openPackModal('armory'));
    this.container.querySelector('#te-crumb-btn').addEventListener('click', () => this._exitProjectileEditor());
    this.container.querySelector('#te-undo-btn').addEventListener('click', () => this.undo());
    this.container.querySelector('#te-redo-btn').addEventListener('click', () => this.redo());
    const snapToggle = this.container.querySelector('#te-snap-enabled');
    const snapPosInput = this.container.querySelector('#te-snap-pos');
    const snapRotInput = this.container.querySelector('#te-snap-rot');
    if (snapToggle) {
      snapToggle.addEventListener('change', () => {
        this.snapEnabled = Boolean(snapToggle.checked);
        const grp = this.container.querySelector('.te-snap-group');
        if (grp) grp.classList.toggle('is-off', !this.snapEnabled);
      });
    }
    if (snapPosInput) {
      const updateSnapPos = () => {
        const v = Number(snapPosInput.value);
        if (Number.isFinite(v) && v >= 0) this.snapPos = clamp(v, 0, 50);
      };
      snapPosInput.addEventListener('input', updateSnapPos);
      snapPosInput.addEventListener('change', () => {
        updateSnapPos();
        snapPosInput.value = this.snapPos;
        if (this.selectedLayerIds.size > 1) this._renderRightPanel();
      });
    }
    if (snapRotInput) {
      const updateSnapRot = () => {
        const v = Number(snapRotInput.value);
        if (Number.isFinite(v) && v >= 0) this.snapRot = clamp(v, 0, 90);
      };
      snapRotInput.addEventListener('input', updateSnapRot);
      snapRotInput.addEventListener('change', () => {
        updateSnapRot();
        snapRotInput.value = this.snapRot;
        if (this.selectedLayerIds.size > 1) this._renderRightPanel();
      });
    }
    this.container.querySelector('#te-zoom-out').addEventListener('click', () => this._setZoom(this.zoom / 1.2));
    this.container.querySelector('#te-zoom-in').addEventListener('click', () => this._setZoom(this.zoom * 1.2));
    this.container.querySelector('#te-zoom-fit').addEventListener('click', () => {
      this.zoom = 1.0;
      this.panX = 0;
      this.panY = 0;
      this._updateTopBar();
    });
    this.container.querySelector('#te-share-code-btn').addEventListener('click', () => this._openCodeModal(this.doc ? 'tank' : 'import'));
    this.container.querySelector('#te-save-btn').addEventListener('click', () => this._saveCurrentTank());
    this.container.querySelector('#te-close-btn').addEventListener('click', () => this.close());
    this.container.querySelector('#te-empty-create-btn').addEventListener('click', () => this._createNewTank());
    this.container.querySelector('#te-empty-clone-btn').addEventListener('click', () => this._openPackModal('builtins'));
    this.container.querySelector('#te-empty-import-btn').addEventListener('click', () => this._openCodeModal('import'));

    this._bindCanvasEvents();
  }

  _updateTopBar() {
    if (!this.isOpen) return;
    const crumb = this.container.querySelector('#te-crumb-name');
    const activeProj = this._getActiveProjectile();
    const emptyEl = this.container.querySelector('#te-empty-workspace');
    if (emptyEl) emptyEl.classList.toggle('hidden', Boolean(this.doc));

    if (crumb) {
      if (!this.doc) {
        crumb.textContent = 'No Tank Selected';
      } else {
        crumb.textContent = activeProj
          ? `${this.doc.name || 'My Tank'} › ${activeProj.name}`
          : (this.doc.name || 'My Tank');
      }
    }
    const hintEl = this.container.querySelector('#te-canvas-hint');
    if (hintEl) {
      hintEl.classList.toggle('hidden', !this.doc);
      if (this.doc) {
        const multiCount = this.selectedLayerIds.size;
        hintEl.textContent = multiCount > 1
          ? `${multiCount} objects selected · Drag handles to move/rotate together · Ctrl/Shift+Click to adjust · Right-click for actions`
          : (activeProj
            ? 'Shown at standard barrel size · Ctrl/Shift+Click to multi-select · Right-click for actions'
            : 'Drag handles to shape · Ctrl/Shift+Click to multi-select · Hold Alt to bypass snap · Right-click for menu');
      }
    }
    const undoBtn = this.container.querySelector('#te-undo-btn');
    const redoBtn = this.container.querySelector('#te-redo-btn');
    const saveBtn = this.container.querySelector('#te-save-btn');
    if (undoBtn) undoBtn.disabled = !this.doc || this.historyIndex <= 0;
    if (redoBtn) redoBtn.disabled = !this.doc || this.historyIndex >= this.history.length - 1;
    if (saveBtn) saveBtn.disabled = !this.doc;
    const zoomEl = this.container.querySelector('#te-zoom-readout');
    if (zoomEl) zoomEl.textContent = `${Math.round(this.zoom * 100)}%`;

    const bytes = estimateCustomTanksBytes(this.storage.getCustomTanks());
    const kb = Math.max(0, Math.ceil(bytes / 1024));
    const statusEl = this.container.querySelector('#te-save-status');
    const kbEl = this.container.querySelector('#te-storage-kb');
    const fillEl = this.container.querySelector('#te-storage-fill');
    if (statusEl) statusEl.textContent = this.doc ? this._saveStatusText : 'Empty';
    if (kbEl) kbEl.textContent = `${kb} / ${MAX_STORAGE_KB} KB`;
    if (fillEl) fillEl.style.width = `${Math.min(100, (kb / MAX_STORAGE_KB) * 100).toFixed(1)}%`;
  }

  _setZoom(nextZoom) {
    this.zoom = clamp(nextZoom, 0.35, 6.0);
    this._updateTopBar();
  }

  _resolveRegisteredKey(docId) {
    if (!docId) return 'basic';
    if (CONFIG.CHASSIS[docId]?.isCustomTank) return docId;
    if (CONFIG.CHASSIS[`custom_${docId}`]?.isCustomTank) return `custom_${docId}`;
    return docId;
  }

  _createNewTank() {
    const savedList = this.storage.getCustomTanks();
    const fresh = createBlankCustomTank(savedList.length + 1);
    fresh.packId = this.storage.getActiveCustomPackId?.() || 'default';
    this.storage.saveCustomTank(fresh);
    this.doc = cloneDoc(fresh);
    this.editingProjectileId = null;
    this.selection = { type: 'tank', id: null };
    this.pointEditMode = false;
    this.history = [cloneDoc(this.doc)];
    this.historyIndex = 0;
    this._closeSubmodal();
    this._renderAll();
    if (this.ui && typeof this.ui.onCustomTanksUpdated === 'function') {
      this.ui.onCustomTanksUpdated();
    }
  }

  _duplicateCurrentTank() {
    if (!this.doc) return;
    this._flushSave();
    const copy = cloneDoc(this.doc);
    copy.id = sanitizeTankId(`${this.doc.id}_copy_${Date.now().toString(36).slice(-3)}`);
    copy.name = `${this.doc.name || 'My Tank'} Copy`.slice(0, 36);
    copy.packId = this.doc.packId || this.storage.getActiveCustomPackId?.() || 'default';
    copy.updatedAt = Date.now();
    this.storage.saveCustomTank(copy);
    this.doc = cloneDoc(copy);
    this.editingProjectileId = null;
    this.selection = { type: 'tank', id: null };
    this.pointEditMode = false;
    this.history = [cloneDoc(this.doc)];
    this.historyIndex = 0;
    this._renderAll();
    if (this.ui && typeof this.ui.onCustomTanksUpdated === 'function') {
      this.ui.onCustomTanksUpdated();
    }
  }

  _deleteCurrentTank() {
    if (!this.doc) return;
    const targetId = this.doc.id;
    this.storage.deleteCustomTank(targetId);
    const remaining = this.storage.getCustomTanks();
    if (remaining.length > 0) {
      this.doc = cloneDoc(remaining[0]);
      this.history = [cloneDoc(this.doc)];
      this.historyIndex = 0;
    } else {
      this.doc = null;
      this.history = [];
      this.historyIndex = -1;
    }
    this.editingProjectileId = null;
    this.selection = { type: 'tank', id: null };
    this._collapseAutoGroups();
    this.pointEditMode = false;
    this._renderAll();
    if (this.ui && typeof this.ui.onCustomTanksUpdated === 'function') {
      this.ui.onCustomTanksUpdated();
    }
  }

  _saveCurrentTank() {
    if (!this.doc) return;
    const res = this._flushSave();
    const saveBtn = this.container?.querySelector('#te-save-btn');
    if (saveBtn) {
      saveBtn.textContent = res?.ok ? 'Saved!' : 'Save Failed';
      if (this._saveBtnFeedbackTimer) clearTimeout(this._saveBtnFeedbackTimer);
      this._saveBtnFeedbackTimer = setTimeout(() => {
        const btn = this.container?.querySelector('#te-save-btn');
        if (btn) btn.textContent = 'Save';
        this._saveBtnFeedbackTimer = null;
      }, 1300);
    }
    if (res?.ok && this.ui && typeof this.ui.showToast === 'function') {
      this.ui.showToast(`Saved "${this.doc?.name || 'Custom Tank'}" to Personal Armory`);
    }
  }

  _renderAll() {
    if (!this.doc || this.selection.type !== 'layer') {
      this._clearLayerSelection();
    } else {
      this._validateSelection();
    }
    this._updateTopBar();
    this._renderLeftPanel();
    this._renderRightPanel();
  }

  // ==================== LEFT PANEL: LAYERS & PROJECTILES ====================

  _animateCanvasResize(durationMs = 280) {
    const start = performance.now();
    const step = (now) => {
      if (!this.isOpen) return;
      this._renderCanvas();
      if (now - start < durationMs) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  }

  _toggleLeftPanel(collapsed) {
    this.leftCollapsed = Boolean(collapsed);
    const panel = this.container?.querySelector('#te-left-panel');
    if (panel) {
      panel.classList.remove('is-anim-open', 'is-anim-collapsed');
      // Force reflow so re-toggling replays the entrance animation cleanly
      void panel.offsetWidth;
      panel.classList.add(this.leftCollapsed ? 'is-anim-collapsed' : 'is-anim-open');
      if (this._leftAnimTimer) clearTimeout(this._leftAnimTimer);
      this._leftAnimTimer = setTimeout(() => {
        panel.classList.remove('is-anim-open', 'is-anim-collapsed');
        this._leftAnimTimer = null;
      }, 280);
    }
    this._renderLeftPanel();
    this._animateCanvasResize(260);
  }

  _toggleRightPanel(collapsed) {
    this.rightCollapsed = Boolean(collapsed);
    const panel = this.container?.querySelector('#te-right-panel');
    if (panel) {
      panel.classList.remove('is-anim-open', 'is-anim-collapsed');
      void panel.offsetWidth;
      panel.classList.add(this.rightCollapsed ? 'is-anim-collapsed' : 'is-anim-open');
      if (this._rightAnimTimer) clearTimeout(this._rightAnimTimer);
      this._rightAnimTimer = setTimeout(() => {
        panel.classList.remove('is-anim-open', 'is-anim-collapsed');
        this._rightAnimTimer = null;
      }, 280);
    }
    this._renderRightPanel();
    this._animateCanvasResize(260);
  }

  _renderLeftPanel() {
    const panel = this.container.querySelector('#te-left-panel');
    if (!panel) return;

    panel.classList.toggle('is-collapsed', this.leftCollapsed);
    if (this.leftCollapsed) {
      panel.innerHTML = `<button type="button" class="te-collapse-tab" id="te-expand-left" title="Show Layers">&rsaquo;</button>`;
      panel.querySelector('#te-expand-left').addEventListener('click', () => this._toggleLeftPanel(false));
      return;
    }

    if (!this.doc) {
      panel.innerHTML = `
        <div class="te-panel-header">
          <span class="te-panel-title">LAYERS</span>
          <button type="button" class="te-collapse-btn" id="te-collapse-left" title="Hide Layers">&lsaquo;</button>
        </div>
        <div class="te-empty-hint" style="padding:14px 10px;">No tank open. Create a new tank to start editing layers.</div>
      `;
      panel.querySelector('#te-collapse-left').addEventListener('click', () => this._toggleLeftPanel(true));
      return;
    }

    const prevLayerScroll = panel.querySelector('.te-layer-list')?.scrollTop || 0;
    const prevProjScroll = panel.querySelector('.te-proj-list')?.scrollTop || 0;
    const leftScrollKey = `${this.doc.id}|${this.editingProjectileId || ''}`;
    const shouldRestoreLeftScroll = this._lastLeftScrollKey === leftScrollKey;
    this._lastLeftScrollKey = leftScrollKey;

    const activeProj = this._getActiveProjectile();
    const bodyTheme = this.getEffectiveBodyTheme();
    const bodyColor = bodyTheme.hex;
    const rawLayers = this._getActiveLayers();
    const layers = rawLayers.filter(l => l && l.kind !== 'body');
    const byId = new Map(layers.map(l => [l.id, l]));

    // Separate layers into above body (zOrder > 0) and below body (zOrder <= 0), sorted top-to-bottom visually
    const rootsAbove = layers.filter(l => !l.parentId && (Number(l.zOrder) || 0) > 0)
      .sort((a, b) => (Number(b.zOrder) || 0) - (Number(a.zOrder) || 0));
    const rootsBelow = layers.filter(l => !l.parentId && (Number(l.zOrder) || 0) <= 0)
      .sort((a, b) => (Number(b.zOrder) || 0) - (Number(a.zOrder) || 0));

    const getChildren = (parentId) =>
      layers.filter(l => l.parentId === parentId).sort((a, b) => (Number(b.zOrder) || 0) - (Number(a.zOrder) || 0));

    const renderLayerRow = (layer, depth = 0) => {
      const isPrimary = this.selection.type === 'layer' && this.selection.id === layer.id;
      const selected = isPrimary || (this.selection.type === 'layer' && this.selectedLayerIds.has(layer.id));
      const kindTag = layer.kind === 'barrel' ? 'B' : (layer.kind === 'part' ? (layer.partType === 'orbit_shield' ? 'S' : 'P') : 'T');
      const kindCls = layer.kind === 'part' && layer.partType === 'orbit_shield' ? 'is-shield' : `is-${layer.kind}`;
      const swatchColor = layer.sameColorAsBody
        ? (activeProj ? (activeProj.sameColorAsBody ? bodyTheme.css : activeProj.color) : bodyTheme.css)
        : (layer.useBodyStroke && typeof bodyTheme.stroke === 'string' ? bodyTheme.stroke : (layer.color || '#999999'));
      const children = getChildren(layer.id);
      const hasChildren = children.length > 0 && depth < 4;
      const isCollapsed = hasChildren && this.collapsedLayerGroupIds.has(layer.id);
      let html = `
        <div class="te-layer-row ${selected ? 'is-selected' : ''} ${selected && !isPrimary ? 'is-multi-selected' : ''}"
             data-layer-id="${escHtml(layer.id)}"
             draggable="true"
             style="padding-left: ${10 + depth * 16}px">
          ${depth > 0 ? '<span class="te-layer-branch">└</span>' : ''}
          ${hasChildren
            ? `<button type="button" class="te-layer-toggle" data-toggle-group="${escHtml(layer.id)}" title="${isCollapsed ? 'Expand group' : 'Collapse group'}">${isCollapsed ? '▸' : '▾'}</button>`
            : ''}
          <span class="te-layer-kind ${kindCls}" style="background:${escHtml(swatchColor)}">${kindTag}</span>
          <span class="te-layer-name">${escHtml(layer.name || layer.kind)}</span>
          ${hasChildren ? `<span class="te-layer-count">${children.length}</span>` : ''}
          <button type="button" class="te-layer-more" data-more-id="${escHtml(layer.id)}" title="Layer Actions">&hellip;</button>
        </div>
      `;
      if (hasChildren && !isCollapsed) {
        for (const child of children) {
          html += renderLayerRow(child, depth + 1);
        }
      }
      return html;
    };

    const bodySelected = !activeProj && this.selection.type === 'body';
    const projRootSelected = Boolean(activeProj && this.selection.type === 'projectile' && this.selection.id === activeProj.id);
    const bodyRow = activeProj ? `
      <div class="te-layer-row te-layer-body te-proj-root-row ${projRootSelected ? 'is-selected' : ''}" data-layer-body="true">
        <span class="te-proj-icon">${buildProjectileBadgeSvg(activeProj, bodyColor)}</span>
        <span class="te-layer-name">${escHtml(activeProj.name)} body</span>
        <span class="te-layer-tag">${escHtml(activeProj.kind.toUpperCase())}</span>
      </div>
    ` : `
      <div class="te-layer-row te-layer-body ${bodySelected ? 'is-selected' : ''}" data-layer-body="true">
        <span class="te-layer-kind is-body" style="background:${escHtml(bodyTheme.css)}">O</span>
        <span class="te-layer-name">Tank body</span>
        <span class="te-layer-tag">BASE</span>
      </div>
    `;

    // Also include any orphaned layers whose parentId doesn't exist
    const orphans = layers.filter(l => l.parentId && !byId.has(l.parentId));

    const projUsage = new Map();
    for (const p of (this.doc.projectiles || [])) {
      projUsage.set(p.id, this._getBarrelsFiringProjectile(p.id).length);
    }

    const projRows = (this.doc.projectiles || []).map(p => {
      const sel = this.editingProjectileId === p.id;
      const count = projUsage.get(p.id) || 0;
      const subCount = (p.layers || []).filter(l => l && l.kind !== 'body').length;
      return `
        <div class="te-proj-row ${sel ? 'is-selected' : ''}" data-proj-id="${escHtml(p.id)}">
          <span class="te-proj-icon">${buildProjectileBadgeSvg(p, bodyColor)}</span>
          <span class="te-proj-name">${escHtml(p.name)}</span>
          <span class="te-proj-meta">${escHtml(p.kind)}${subCount ? ` · +${subCount}` : ''} · ${count}</span>
          <button type="button" class="te-proj-del-x" data-del-proj="${escHtml(p.id)}" title="Delete projectile">&times;</button>
        </div>
      `;
    }).join('');

    const activeProjFiredBy = activeProj ? this._getBarrelsFiringProjectile(activeProj.id) : [];

    panel.innerHTML = `
      <div class="te-panel-header">
        <span class="te-panel-title">${escHtml(activeProj ? activeProj.name.toUpperCase() : 'LAYERS')}</span>
        <button type="button" class="te-collapse-btn" id="te-collapse-left" title="Hide Layers">&lsaquo;</button>
      </div>
      <div class="te-add-row ${!activeProj ? 'te-add-row-layers' : ''}">
        <button type="button" class="te-add-btn" id="te-add-barrel">+ Barrel</button>
        <button type="button" class="te-add-btn" id="te-add-part">+ Part</button>
        <button type="button" class="te-add-btn" id="te-add-turret">+ Turret</button>
        ${!activeProj ? '<button type="button" class="te-add-btn" id="te-add-shield">+ Shield</button>' : ''}
      </div>
      ${activeProj ? `
        <div style="padding: 0 8px;">
          <button type="button" class="te-back-tank-btn" id="te-back-to-tank-ctx">&lsaquo; Back to ${escHtml(this.doc.name || 'My Tank')}</button>
        </div>
      ` : ''}
      <div class="te-layer-list" id="te-layer-list">
        ${rootsAbove.map(l => renderLayerRow(l, 0)).join('')}
        ${bodyRow}
        ${rootsBelow.map(l => renderLayerRow(l, 0)).join('')}
        ${orphans.map(l => renderLayerRow(l, 0)).join('')}
        ${activeProj && layers.length === 0 ? '<div class="te-empty-hint" style="padding:10px 8px;">Empty. Add a barrel, part or turret above.</div>' : ''}
      </div>
      ${activeProj ? `
        <div class="te-proj-usage">
          ${activeProjFiredBy.length ? `Fired by ${escHtml(activeProjFiredBy.join(', '))}.` : 'Not fired by any barrel yet.'}
        </div>
      ` : `
        <div class="te-layer-tip">Drag between rows to reorder · Drop onto a row to attach</div>
      `}

      <div class="te-proj-dock">
        <div class="te-panel-header te-sub-header">
          <span class="te-panel-title">PROJECTILES</span>
          ${this.copiedProjectile ? '<button type="button" class="te-btn te-btn-xs" id="te-paste-proj">Paste</button>' : ''}
        </div>
        <div class="te-proj-list">${projRows || '<div class="te-empty-hint">No projectiles yet</div>'}</div>
        <div class="te-add-row te-add-proj-row">
          <button type="button" class="te-add-btn" data-new-proj="bullet">+ Bullet</button>
          <button type="button" class="te-add-btn" data-new-proj="drone">+ Drone</button>
          <button type="button" class="te-add-btn" data-new-proj="trap">+ Trap</button>
        </div>
      </div>
    `;

    panel.querySelector('#te-collapse-left').addEventListener('click', () => this._toggleLeftPanel(true));

    const backToTankBtn = panel.querySelector('#te-back-to-tank-ctx');
    if (backToTankBtn) {
      backToTankBtn.addEventListener('click', () => this._exitProjectileEditor());
    }

    const pasteProjBtn = panel.querySelector('#te-paste-proj');
    if (pasteProjBtn && this.copiedProjectile) {
      pasteProjBtn.addEventListener('click', () => {
        const copy = cloneDoc(this.copiedProjectile);
        copy.id = makeUniqueId('proj');
        copy.name = `${copy.name} Copy`;
        this.doc.projectiles.push(copy);
        this._enterProjectileEditor(copy.id);
        this._commitChange({ rerenderLayers: true, rerenderInspector: true });
      });
    }

    panel.querySelector('#te-add-barrel').addEventListener('click', () => this._addLayer('barrel'));
    panel.querySelector('#te-add-part').addEventListener('click', () => this._addLayer('part'));
    panel.querySelector('#te-add-turret').addEventListener('click', () => this._addLayer('turret'));
    const addShieldBtn = panel.querySelector('#te-add-shield');
    if (addShieldBtn) addShieldBtn.addEventListener('click', () => this._addLayer('shield'));

    panel.querySelectorAll('[data-new-proj]').forEach(btn => {
      btn.addEventListener('click', () => {
        const kind = btn.getAttribute('data-new-proj');
        this._addProjectile(kind, true);
      });
    });

    const bodyRowEl = panel.querySelector('[data-layer-body]');
    if (bodyRowEl) {
      bodyRowEl.addEventListener('click', () => {
        if (activeProj) this.selectItem('projectile', activeProj.id);
        else this.selectItem('body');
      });
      bodyRowEl.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (activeProj) this.selectItem('projectile', activeProj.id);
        else this.selectItem('body');
        this._showBodyContextMenu(e.clientX, e.clientY);
      });
      bodyRowEl.addEventListener('dragover', (e) => {
        e.preventDefault();
        const rect = bodyRowEl.getBoundingClientRect();
        const isTop = (e.clientY - rect.top) < rect.height * 0.5;
        bodyRowEl.classList.toggle('drop-above', isTop);
        bodyRowEl.classList.toggle('drop-below', !isTop);
      });
      bodyRowEl.addEventListener('dragleave', () => {
        bodyRowEl.classList.remove('drop-above', 'drop-below');
      });
      bodyRowEl.addEventListener('drop', (e) => {
        e.preventDefault();
        const rect = bodyRowEl.getBoundingClientRect();
        const isTop = (e.clientY - rect.top) < rect.height * 0.5;
        bodyRowEl.classList.remove('drop-above', 'drop-below');
        if (this.layerDragId) {
          this._moveLayerRelativeToBody(this.layerDragId, isTop);
          this.layerDragId = null;
        }
      });
    }

    panel.querySelectorAll('[data-toggle-group]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const gid = btn.getAttribute('data-toggle-group');
        if (!gid) return;
        if (this.collapsedLayerGroupIds.has(gid)) this.collapsedLayerGroupIds.delete(gid);
        else this.collapsedLayerGroupIds.add(gid);
        this._renderLeftPanel();
      });
    });

    panel.querySelectorAll('[data-layer-id]').forEach(row => {
      const id = row.getAttribute('data-layer-id');
      row.addEventListener('click', (e) => {
        if (e.target.closest('.te-layer-more') || e.target.closest('.te-layer-toggle') || e.target.closest('.te-inline-rename')) return;
        this.selectItem('layer', id, {
          ctrlKey: e.ctrlKey,
          metaKey: e.metaKey,
          shiftKey: e.shiftKey,
          fromList: true
        });
      });
      row.addEventListener('dblclick', (e) => {
        if (e.target.closest('.te-layer-more') || e.target.closest('.te-layer-toggle')) return;
        e.preventDefault();
        this._startInlineRenameLayer(id);
      });
      row.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (!this.selectedLayerIds.has(id)) {
          this.selectItem('layer', id);
        }
        this._showLayerContextMenu(id, e.clientX, e.clientY);
      });
      row.addEventListener('dragstart', (e) => {
        this.layerDragId = id;
        row.classList.add('is-dragging');
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', id);
      });
      row.addEventListener('dragend', () => {
        row.classList.remove('is-dragging');
        panel.querySelectorAll('.drop-above,.drop-below,.drop-into').forEach(el => {
          el.classList.remove('drop-above', 'drop-below', 'drop-into');
        });
      });
      row.addEventListener('dragover', (e) => {
        if (!this.layerDragId || this.layerDragId === id) return;
        e.preventDefault();
        const rect = row.getBoundingClientRect();
        const rel = (e.clientY - rect.top) / rect.height;
        row.classList.remove('drop-above', 'drop-below', 'drop-into');
        if (rel < 0.28) row.classList.add('drop-above');
        else if (rel > 0.72) row.classList.add('drop-below');
        else row.classList.add('drop-into');
      });
      row.addEventListener('dragleave', () => {
        row.classList.remove('drop-above', 'drop-below', 'drop-into');
      });
      row.addEventListener('drop', (e) => {
        e.preventDefault();
        const dragId = this.layerDragId;
        this.layerDragId = null;
        const rect = row.getBoundingClientRect();
        const rel = (e.clientY - rect.top) / rect.height;
        row.classList.remove('drop-above', 'drop-below', 'drop-into');
        if (!dragId || dragId === id) return;
        if (rel < 0.28) this._reorderLayer(dragId, id, 'above');
        else if (rel > 0.72) this._reorderLayer(dragId, id, 'below');
        else this._attachLayerToParent(dragId, id);
      });
    });

    panel.querySelectorAll('[data-more-id]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const rect = btn.getBoundingClientRect();
        this._showLayerContextMenu(btn.getAttribute('data-more-id'), rect.right, rect.bottom);
      });
    });

    panel.querySelectorAll('[data-proj-id]').forEach(row => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('.te-proj-del-x')) return;
        this._enterProjectileEditor(row.getAttribute('data-proj-id'));
      });
    });

    panel.querySelectorAll('[data-del-proj]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this._deleteProjectile(btn.getAttribute('data-del-proj'));
      });
    });

    if (shouldRestoreLeftScroll) {
      const nextLayerList = panel.querySelector('.te-layer-list');
      if (nextLayerList && prevLayerScroll > 0) nextLayerList.scrollTop = prevLayerScroll;
      const nextProjList = panel.querySelector('.te-proj-list');
      if (nextProjList && prevProjScroll > 0) nextProjList.scrollTop = prevProjScroll;
    }
  }

  _addLayer(kind) {
    if (!this.doc) return;
    const layers = this._getActiveLayers();
    const activeProj = this._getActiveProjectile();
    const count = layers.filter(l => l.kind === kind).length + 1;
    // In projectile mode, pick another projectile if available so it doesn't self-recurse by default
    let defaultProj = this.doc.projectiles[0]?.id || 'none';
    if (activeProj) {
      const other = this.doc.projectiles.find(p => p.id !== activeProj.id);
      defaultProj = other ? other.id : defaultProj;
    }

    if (kind === 'turret') {
      const barrelCount = layers.filter(l => l.kind === 'barrel').length + 1;
      const zOrder = 2 + layers.filter(l => l.kind !== 'body' && (l.zOrder || 0) > 0).length;
      const { turret: turretMount, barrel: childBarrel } = createDefaultAutoTurretGroup(defaultProj, count, barrelCount, zOrder);
      if (activeProj) {
        turretMount.mountSize = 16;
        childBarrel.length = 42;
        childBarrel.widthBase = 0.55;
        childBarrel.widthTip = 0.55;
      }
      layers.push(turretMount, childBarrel);
      this._setSingleLayerSelection(turretMount.id);
      this.pointEditMode = false;
      this._commitChange({ rerenderLayers: true, rerenderInspector: true });
      return;
    }

    let item;
    if (kind === 'shield') {
      const shieldCount = layers.filter(l => l.kind === 'part' && l.partType === 'orbit_shield').length + 1;
      item = createDefaultOrbitShield(shieldCount, Number(this.doc.body.size) || 50);
      item.zOrder = 1 + layers.filter(l => l.kind !== 'body' && (l.zOrder || 0) > 0).length;
    } else if (kind === 'barrel') {
      item = createDefaultBarrel(defaultProj, count);
      item.zOrder = -1 - layers.filter(l => l.kind !== 'body' && (l.zOrder || 0) <= 0).length;
      if (activeProj) {
        item.length = 64;
        item.widthBase = 0.72;
        item.widthTip = 0.72;
      }
    } else {
      item = createDefaultPart(count);
      item.zOrder = 1 + layers.filter(l => l.kind !== 'body' && (l.zOrder || 0) > 0).length;
      if (activeProj) {
        item.size = 24;
      }
    }
    layers.push(item);
    this._setSingleLayerSelection(item.id);
    this.pointEditMode = false;
    this._commitChange({ rerenderLayers: true, rerenderInspector: true });
  }

  _addBarrelToTurret(turretId) {
    if (!this.doc) return;
    const layers = this._getActiveLayers();
    const turret = layers.find(l => l.id === turretId && l.kind === 'turret');
    if (!turret) return;
    const activeProj = this._getActiveProjectile();
    let defaultProj = this.doc.projectiles[0]?.id || 'none';
    if (activeProj) {
      const other = this.doc.projectiles.find(p => p.id !== activeProj.id);
      defaultProj = other ? other.id : defaultProj;
    }
    const existingChildren = layers.filter(l => l.parentId === turret.id && l.kind === 'barrel');
    const barrelIdx = layers.filter(l => l.kind === 'barrel').length + 1;
    const child = createDefaultBarrel(defaultProj, barrelIdx);
    child.parentId = turret.id;
    child.name = `Turret Barrel ${existingChildren.length + 1}`;
    child.length = activeProj ? 42 : 52;
    child.widthBase = activeProj ? 0.55 : 0.65;
    child.widthTip = activeProj ? 0.55 : 0.65;
    // Slight offset if adding a second barrel so users immediately see both barrels
    if (existingChildren.length === 1) {
      child.offset = 14;
      if (Math.abs(existingChildren[0].offset || 0) < 1) {
        existingChildren[0].offset = -14;
      }
    } else if (existingChildren.length >= 2) {
      child.angle = roundTo((existingChildren.length * 120) % 360 - 180, 1);
    }
    child.zOrder = turret.zOrder;
    child.stats.damage = 0.55;
    child.stats.penetration = 0.65;
    child.stats.bulletSize = 0.72;
    child.stats.reload = 1.15;
    child.stats.recoil = 0.15;
    child.stats.knockback = 0.6;
    child.stats.lifetime = 2.5;
    layers.push(child);
    this._setSingleLayerSelection(child.id);
    this.pointEditMode = false;
    this._commitChange({ rerenderLayers: true, rerenderInspector: true });
  }

  _addProjectile(kind = 'bullet', selectAfter = true) {
    if (!this.doc) return null;
    const count = this.doc.projectiles.filter(p => p.kind === kind).length + 1;
    const label = kind === 'drone' ? 'Drone' : (kind === 'trap' ? 'Trap' : 'Bullet');
    const proj = createDefaultProjectile(kind, count === 1 ? label : `${label} ${count}`);
    this.doc.projectiles.push(proj);
    if (selectAfter) {
      this.editingProjectileId = proj.id;
      this.selection = { type: 'projectile', id: proj.id };
    }
    this._commitChange({ rerenderLayers: true, rerenderInspector: true });
    return proj;
  }

  _deleteProjectile(projId) {
    if (!this.doc || !projId) return;
    this.doc.projectiles = this.doc.projectiles.filter(p => p.id !== projId);
    for (const l of (this.doc.layers || [])) {
      if (l.fires === projId) l.fires = 'none';
    }
    for (const p of (this.doc.projectiles || [])) {
      for (const sl of (p.layers || [])) {
        if (sl.fires === projId) sl.fires = 'none';
      }
    }
    if (this.editingProjectileId === projId || (this.selection.type === 'projectile' && this.selection.id === projId)) {
      this.editingProjectileId = null;
      this.selection = { type: 'tank', id: null };
    }
    this._commitChange({ rerenderLayers: true, rerenderInspector: true });
  }

  _isDescendant(candidateId, ancestorId) {
    const layers = this._getActiveLayers();
    const byId = new Map(layers.map(l => [l.id, l]));
    let cur = byId.get(candidateId);
    let guard = 0;
    while (cur && cur.parentId && guard < 12) {
      if (cur.parentId === ancestorId) return true;
      cur = byId.get(cur.parentId);
      guard++;
    }
    return false;
  }

  _attachLayerToParent(childId, parentId) {
    const layers = this._getActiveLayers();
    if (!childId || !parentId || childId === parentId) return;
    if (this._isDescendant(parentId, childId)) return; // Prevent cycle
    const child = layers.find(l => l.id === childId);
    const parent = layers.find(l => l.id === parentId);
    if (!child || !parent) return;
    if (child.kind === 'part') {
      const childTf = resolveEditorLayerTransform(child, layers);
      const parentTf = resolveEditorLayerTransform(parent, layers);
      const dx = childTf.worldX - parentTf.worldX;
      const dy = childTf.worldY - parentTf.worldY;
      const rad = -parentTf.worldAngleRad;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const relAngleDeg = this._wrapAngleDeg(childTf.angleDeg - parentTf.angleDeg);
      const relRad = -(relAngleDeg * Math.PI) / 180;
      const lxParent = dx * cos - dy * sin;
      const lyParent = dx * sin + dy * cos;
      const px = Number(child.pivotX) || 0;
      const py = Number(child.pivotY) || 0;
      const rx = lxParent - px;
      const ry = lyParent - py;
      child.angle = roundTo(relAngleDeg, 1);
      child.offsetX = roundTo(rx * Math.cos(relRad) - ry * Math.sin(relRad), 1);
      child.offsetY = roundTo(rx * Math.sin(relRad) + ry * Math.cos(relRad), 1);
    }
    child.parentId = parent.id;
    child.zOrder = (Number(parent.zOrder) || 0) > 0 ? Math.max(1, (Number(parent.zOrder) || 1) + 0.1) : Math.min(-0.1, (Number(parent.zOrder) || -1) - 0.1);
    this._normalizeZOrders();
    this._commitChange({ rerenderLayers: true, rerenderInspector: true });
  }

  _detachLayer(layerId) {
    const layers = this._getActiveLayers();
    const layer = layers.find(l => l.id === layerId);
    if (!layer || !layer.parentId) return;
    if (layer.kind === 'part') {
      const tf = resolveEditorLayerTransform(layer, layers);
      const angRad = -tf.worldAngleRad;
      const px = Number(layer.pivotX) || 0;
      const py = Number(layer.pivotY) || 0;
      const rx = tf.worldX - px;
      const ry = tf.worldY - py;
      layer.angle = roundTo(this._wrapAngleDeg(tf.angleDeg), 1);
      layer.offsetX = roundTo(rx * Math.cos(angRad) - ry * Math.sin(angRad), 1);
      layer.offsetY = roundTo(rx * Math.sin(angRad) + ry * Math.cos(angRad), 1);
    }
    layer.parentId = null;
    this._commitChange({ rerenderLayers: true, rerenderInspector: true });
  }

  _moveLayerRelativeToBody(layerId, aboveBody) {
    const layers = this._getActiveLayers();
    const layer = layers.find(l => l.id === layerId);
    if (!layer) return;
    layer.parentId = null;
    if (aboveBody) {
      const above = layers.filter(l => l.kind !== 'body' && (Number(l.zOrder) || 0) > 0);
      const minAbove = above.length ? Math.min(...above.map(l => Number(l.zOrder) || 1)) : 2;
      layer.zOrder = Math.max(0.5, minAbove - 0.5);
    } else {
      const below = layers.filter(l => l.kind !== 'body' && (Number(l.zOrder) || 0) <= 0);
      const maxBelow = below.length ? Math.max(...below.map(l => Number(l.zOrder) || -1)) : -2;
      layer.zOrder = Math.min(-0.5, maxBelow + 0.5);
    }
    // Keep child barrels of an auto turret in the same z-side as their turret mount
    if (layer.kind === 'turret') {
      for (const l of layers) {
        if (l.parentId === layer.id) l.zOrder = layer.zOrder;
      }
    }
    this._normalizeZOrders();
    this._commitChange({ rerenderLayers: true, rerenderInspector: true });
  }

  _reorderLayer(dragId, targetId, position) {
    const layers = this._getActiveLayers();
    const drag = layers.find(l => l.id === dragId);
    const target = layers.find(l => l.id === targetId);
    if (!drag || !target) return;
    if (target.parentId && this._isDescendant(target.parentId, drag.id)) return;
    drag.parentId = target.parentId || null;
    const tz = Number(target.zOrder) || 0;
    drag.zOrder = position === 'above' ? tz + 0.25 : tz - 0.25;
    if (tz > 0 && drag.zOrder <= 0) drag.zOrder = 0.25;
    if (tz <= 0 && drag.zOrder > 0) drag.zOrder = -0.25;
    this._normalizeZOrders();
    this._commitChange({ rerenderLayers: true, rerenderInspector: true });
  }

  _normalizeZOrders() {
    const layers = this._getActiveLayers();
    const above = layers.filter(l => l.kind !== 'body' && (Number(l.zOrder) || 0) > 0)
      .sort((a, b) => (Number(a.zOrder) || 0) - (Number(b.zOrder) || 0));
    above.forEach((l, i) => { l.zOrder = i + 1; });

    const below = layers.filter(l => l.kind !== 'body' && (Number(l.zOrder) || 0) <= 0)
      .sort((a, b) => (Number(b.zOrder) || 0) - (Number(a.zOrder) || 0));
    below.forEach((l, i) => { l.zOrder = -(i + 1); });
  }

  _duplicateLayers(layerIds) {
    const layers = this._getActiveLayers();
    const idSet = new Set(layerIds || []);
    const sources = layers.filter(l => idSet.has(l.id) && l.kind !== 'body' && !(l.parentId && idSet.has(l.parentId)));
    if (!sources.length) return;
    const createdIds = [];
    for (const src of sources) {
      const copy = cloneDoc(src);
      copy.id = makeUniqueId(src.kind);
      copy.name = `${src.name || src.kind} Copy`.slice(0, 32);
      copy.zOrder = (Number(src.zOrder) || 0) + ((Number(src.zOrder) || 0) > 0 ? 0.5 : -0.5);
      layers.push(copy);
      createdIds.push(copy.id);

      // If duplicating an Auto Turret group, also duplicate its attached child barrels
      if (src.kind === 'turret') {
        const children = layers.filter(l => l.parentId === src.id);
        for (const ch of children) {
          const chCopy = cloneDoc(ch);
          chCopy.id = makeUniqueId(ch.kind);
          chCopy.parentId = copy.id;
          chCopy.zOrder = copy.zOrder;
          layers.push(chCopy);
        }
      }
    }

    this._normalizeZOrders();
    this.selectedLayerIds = new Set(createdIds);
    this.lastSelectedLayerId = createdIds[createdIds.length - 1];
    this.selection = { type: 'layer', id: this.lastSelectedLayerId };
    this._commitChange({ rerenderLayers: true, rerenderInspector: true });
  }

  _deleteLayer(layerId) {
    this._deleteLayers([layerId]);
  }

  _deleteLayers(layerIds) {
    const layers = this._getActiveLayers();
    const toRemove = new Set(layerIds || []);
    if (!toRemove.size) return;

    // Expand turret removals to include their direct child barrels
    for (const l of layers) {
      if (toRemove.has(l.id) && l.kind === 'turret') {
        for (const ch of layers) {
          if (ch.parentId === l.id) toRemove.add(ch.id);
        }
      }
    }

    const removedMap = new Map();
    for (let i = layers.length - 1; i >= 0; i--) {
      if (toRemove.has(layers[i].id)) {
        removedMap.set(layers[i].id, layers[i]);
        layers.splice(i, 1);
      }
    }
    if (!removedMap.size) return;

    for (const l of layers) {
      if (l.parentId && removedMap.has(l.parentId)) {
        let p = removedMap.get(l.parentId)?.parentId || null;
        while (p && removedMap.has(p)) p = removedMap.get(p)?.parentId || null;
        l.parentId = p;
      }
    }

    for (const id of removedMap.keys()) this.selectedLayerIds.delete(id);
    if (this.selection.type === 'layer' && (!layers.some(l => l.id === this.selection.id) || removedMap.has(this.selection.id))) {
      const rem = Array.from(this.selectedLayerIds).filter(id => layers.some(l => l.id === id));
      if (rem.length > 0) {
        this.selection = { type: 'layer', id: rem[rem.length - 1] };
      } else {
        this._clearLayerSelection();
        this.selection = this.editingProjectileId
          ? { type: 'projectile', id: this.editingProjectileId }
          : { type: 'tank', id: null };
        this.pointEditMode = false;
      }
    }
    this._commitChange({ rerenderLayers: true, rerenderInspector: true });
  }

  _wrapAngleDeg(deg) {
    let a = ((Number(deg) || 0) + 180) % 360;
    if (a < 0) a += 360;
    return roundTo(a - 180, 3);
  }

  _copyLayers(layerIds) {
    const layers = this._getActiveLayers();
    const idSet = new Set(layerIds || []);
    const sources = layers.filter(l => idSet.has(l.id) && l.kind !== 'body' && !(l.parentId && idSet.has(l.parentId)));
    if (!sources.length) return;
    this.copiedLayers = sources.map(src => ({
      root: cloneDoc(src),
      children: src.kind === 'turret'
        ? layers.filter(l => l.parentId === src.id).map(c => cloneDoc(c))
        : []
    }));
    this.copiedLayer = this.copiedLayers[0] || null;
  }

  _pasteLayer() {
    const entries = (Array.isArray(this.copiedLayers) && this.copiedLayers.length > 0)
      ? this.copiedLayers
      : (this.copiedLayer?.root ? [this.copiedLayer] : []);
    if (!this.doc || !entries.length) return;
    const layers = this._getActiveLayers();
    const createdIds = [];

    for (const entry of entries) {
      if (!entry?.root) continue;
      const rootCopy = cloneDoc(entry.root);
      rootCopy.id = makeUniqueId(rootCopy.kind);
      rootCopy.name = `${rootCopy.name || rootCopy.kind} Copy`.slice(0, 32);
      if (rootCopy.parentId && !layers.some(l => l.id === rootCopy.parentId)) {
        rootCopy.parentId = null;
      }
      rootCopy.zOrder = (Number(rootCopy.zOrder) || 0) + ((Number(rootCopy.zOrder) || 0) > 0 ? 0.5 : -0.5);
      layers.push(rootCopy);
      createdIds.push(rootCopy.id);

      if (Array.isArray(entry.children) && entry.children.length > 0) {
        for (const ch of entry.children) {
          const chCopy = cloneDoc(ch);
          chCopy.id = makeUniqueId(chCopy.kind);
          chCopy.parentId = rootCopy.id;
          chCopy.zOrder = rootCopy.zOrder;
          layers.push(chCopy);
        }
      }
    }

    if (!createdIds.length) return;
    this._normalizeZOrders();
    this.selectedLayerIds = new Set(createdIds);
    this.lastSelectedLayerId = createdIds[createdIds.length - 1];
    this.selection = { type: 'layer', id: this.lastSelectedLayerId };
    this._commitChange({ rerenderLayers: true, rerenderInspector: true });
  }

  _applyFlipToLayer(layer, axis, layers) {
    if (!layer || layer.kind === 'body') return;
    const isH = axis === 'h';
    if (layer.kind === 'barrel') {
      layer.angle = this._wrapAngleDeg(isH ? (180 - (layer.angle || 0)) : -(layer.angle || 0));
      layer.offset = roundTo(-(Number(layer.offset) || 0), 1);
      if (isH) layer.pivotX = roundTo(-(Number(layer.pivotX) || 0), 1);
      else layer.pivotY = roundTo(-(Number(layer.pivotY) || 0), 1);
      if (Array.isArray(layer.customVertices) && layer.customVertices.length >= 3) {
        layer.customVertices = layer.customVertices.map(([vx, vy]) => [roundTo(vx, 1), roundTo(-vy, 1)]);
      }
    } else if (layer.kind === 'part' || layer.kind === 'turret') {
      layer.angle = this._wrapAngleDeg(isH ? (180 - (layer.angle || 0)) : -(layer.angle || 0));
      if (isH) {
        layer.offsetX = roundTo(-(Number(layer.offsetX) || 0), 1);
        layer.pivotX = roundTo(-(Number(layer.pivotX) || 0), 1);
      } else {
        layer.offsetY = roundTo(-(Number(layer.offsetY) || 0), 1);
        layer.pivotY = roundTo(-(Number(layer.pivotY) || 0), 1);
      }
      if (layer.kind === 'part' && Array.isArray(layer.customVertices) && layer.customVertices.length >= 3) {
        layer.customVertices = layer.customVertices.map(([vx, vy]) => [roundTo(vx, 1), roundTo(-vy, 1)]);
      }
      if (layer.kind === 'turret' && Array.isArray(layers)) {
        const children = layers.filter(c => c.parentId === layer.id);
        for (const ch of children) {
          ch.angle = this._wrapAngleDeg(-(ch.angle || 0));
          ch.offset = roundTo(-(Number(ch.offset) || 0), 1);
          if (Array.isArray(ch.customVertices) && ch.customVertices.length >= 3) {
            ch.customVertices = ch.customVertices.map(([vx, vy]) => [roundTo(vx, 1), roundTo(-vy, 1)]);
          }
        }
      }
    }
  }

  _flipLayers(layerIds, axis) {
    const layers = this._getActiveLayers();
    const idSet = new Set(layerIds || []);
    const targets = layers.filter(l => idSet.has(l.id) && l.kind !== 'body' && !(l.parentId && idSet.has(l.parentId)));
    if (!targets.length) return;
    for (const layer of targets) {
      if (layer.parentId) {
        layer.angle = this._wrapAngleDeg(-(layer.angle || 0));
        if (layer.kind === 'barrel') {
          layer.offset = roundTo(-(Number(layer.offset) || 0), 2);
          if (Array.isArray(layer.customVertices) && layer.customVertices.length >= 3) {
            layer.customVertices = layer.customVertices.map(([vx, vy]) => [roundTo(vx, 2), roundTo(-vy, 2)]);
          }
        } else {
          if (axis === 'h') layer.offsetX = roundTo(-(Number(layer.offsetX) || 0), 2);
          else layer.offsetY = roundTo(-(Number(layer.offsetY) || 0), 2);
          if (layer.kind === 'part' && Array.isArray(layer.customVertices) && layer.customVertices.length >= 3) {
            layer.customVertices = layer.customVertices.map(([vx, vy]) => [roundTo(vx, 2), roundTo(-vy, 2)]);
          }
        }
      } else {
        this._applyFlipToLayer(layer, axis, layers);
      }
    }
    this._commitChange({ rerenderInspector: true });
  }

  _flipAllLayers(axis) {
    if (!this.doc) return;
    const layers = this._getActiveLayers();
    const roots = layers.filter(l => l && l.kind !== 'body' && !l.parentId);
    for (const r of roots) {
      this._applyFlipToLayer(r, axis, layers);
    }
    if (!this._getActiveProjectile() && this.doc.body) {
      const curRot = Number(this.doc.body.rotation) || 0;
      const nextRot = this._wrapAngleDeg(axis === 'h' ? (180 - curRot) : -curRot);
      this.doc.body.rotation = nextRot;
      this.doc.body.angle = nextRot;
    }
    this._commitChange({ rerenderInspector: true });
  }

  _centerLayersPivot(layerIds) {
    const layers = this._getActiveLayers();
    const idSet = new Set(layerIds || []);
    let changed = false;
    for (const layer of layers) {
      if (idSet.has(layer.id) && layer.kind !== 'body') {
        layer.pivotX = 0;
        layer.pivotY = 0;
        changed = true;
      }
    }
    if (changed) this._commitChange({ rerenderInspector: true });
  }

  _moveLayersRelativeToBody(layerIds, aboveBody) {
    const layers = this._getActiveLayers();
    const idSet = new Set(layerIds || []);
    const targets = layers.filter(l => idSet.has(l.id) && l.kind !== 'body' && !(l.parentId && idSet.has(l.parentId)));
    if (!targets.length) return;
    for (const layer of targets) {
      layer.parentId = null;
      if (aboveBody) {
        const above = layers.filter(l => l.kind !== 'body' && (Number(l.zOrder) || 0) > 0);
        const minAbove = above.length ? Math.min(...above.map(l => Number(l.zOrder) || 1)) : 2;
        layer.zOrder = Math.max(0.5, minAbove - 0.5);
      } else {
        const below = layers.filter(l => l.kind !== 'body' && (Number(l.zOrder) || 0) <= 0);
        const maxBelow = below.length ? Math.max(...below.map(l => Number(l.zOrder) || -1)) : -2;
        layer.zOrder = Math.min(-0.5, maxBelow + 0.5);
      }
      if (layer.kind === 'turret') {
        for (const l of layers) {
          if (l.parentId === layer.id) l.zOrder = layer.zOrder;
        }
      }
    }
    this._normalizeZOrders();
    this._commitChange({ rerenderLayers: true, rerenderInspector: true });
  }

  _nudgeSelectedLayers(dx, dy, dAngle = 0) {
    const layers = this._getActiveLayers();
    const selected = this._getSelectedLayers();
    const idSet = new Set(selected.map(l => l.id));
    const topTargets = selected.filter(l => !(l.parentId && idSet.has(l.parentId)));
    if (!topTargets.length) return;
    for (const l of topTargets) {
      if (dAngle) {
        l.angle = this._wrapAngleDeg((Number(l.angle) || 0) + dAngle);
      }
      if (dx || dy) {
        if (l.kind === 'barrel') {
          const tf = resolveEditorLayerTransform(l, layers);
          const cos = Math.cos(tf.worldAngleRad);
          const sin = Math.sin(tf.worldAngleRad);
          const dGap = dx * cos + dy * sin;
          const dOff = -dx * sin + dy * cos;
          l.gap = clamp(roundTo((Number(l.gap) || 0) + dGap, 3), -150, 150);
          l.offset = clamp(roundTo((Number(l.offset) || 0) + dOff, 3), -150, 150);
        } else {
          l.offsetX = clamp(roundTo((Number(l.offsetX) || 0) + dx, 3), -150, 150);
          l.offsetY = clamp(roundTo((Number(l.offsetY) || 0) + dy, 3), -150, 150);
        }
      }
    }
    this._commitChange({ rerenderInspector: true });
  }

  _toggleLayerGroup(layerId) {
    const layers = this._getActiveLayers();
    const layer = layers.find(l => l.id === layerId && l.kind !== 'body');
    if (!layer) return;
    if (layer.parentId) {
      this._detachLayer(layerId);
      return;
    }
    const candidate = layers.find(l => l.kind === 'turret' && l.id !== layerId && !this._isDescendant(l.id, layerId))
      || layers.find(l => l.kind !== 'body' && l.id !== layerId && !this._isDescendant(l.id, layerId));
    if (candidate) {
      this._attachLayerToParent(layerId, candidate.id);
    }
  }

  _startInlineRenameLayer(layerId) {
    const panel = this.container?.querySelector('#te-left-panel');
    const layer = this._getActiveLayers().find(l => l.id === layerId);
    if (!panel || !layer) return;
    const row = panel.querySelector(`[data-layer-id="${CSS.escape(layerId)}"]`);
    const nameEl = row?.querySelector('.te-layer-name');
    if (!nameEl) return;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'te-inline-rename';
    input.value = layer.name || '';
    input.maxLength = 32;
    nameEl.replaceWith(input);
    input.focus();
    input.select();

    let finished = false;
    const finish = (commit) => {
      if (finished) return;
      finished = true;
      if (commit) {
        const nextName = input.value.trim().slice(0, 32);
        if (nextName && nextName !== layer.name) {
          layer.name = nextName;
          this._commitChange({ rerenderLayers: true, rerenderInspector: true });
          return;
        }
      }
      this._renderLeftPanel();
    };

    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        finish(true);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        finish(false);
      }
      e.stopPropagation();
    });
    input.addEventListener('blur', () => finish(true));
  }

  _positionContextMenu(menu, x, y) {
    menu.classList.remove('hidden');
    const rect = menu.getBoundingClientRect();
    const mw = Math.max(195, rect.width || 210);
    const mh = Math.max(120, rect.height || 260);
    const maxX = Math.max(8, window.innerWidth - mw - 8);
    const maxY = Math.max(8, window.innerHeight - mh - 8);
    menu.style.left = `${Math.max(8, Math.min(maxX, x))}px`;
    menu.style.top = `${Math.max(8, Math.min(maxY, y))}px`;
  }

  _showBodyContextMenu(x, y) {
    const menu = this.container?.querySelector('#te-context-menu');
    if (!menu || !this.doc) return;
    this.contextMenuLayerId = '__body__';
    const activeProj = this._getActiveProjectile();
    const isProj = Boolean(activeProj);

    menu.innerHTML = `
      <button type="button" class="te-ctx-item" data-act="add-barrel"><span>Add barrel</span></button>
      <button type="button" class="te-ctx-item" data-act="add-part"><span>Add part</span></button>
      <button type="button" class="te-ctx-item" data-act="add-turret"><span>Add auto turret</span></button>
      <div class="te-ctx-divider"></div>
      <button type="button" class="te-ctx-item" data-act="flip-h"><span>Flip horizontal</span><span class="te-ctx-kbd">Shift+H</span></button>
      <button type="button" class="te-ctx-item" data-act="flip-v"><span>Flip vertical</span><span class="te-ctx-kbd">Shift+V</span></button>
      <div class="te-ctx-divider"></div>
      <button type="button" class="te-ctx-item" data-act="${isProj ? 'dup-proj' : 'dup-tank'}"><span>${isProj ? 'Duplicate projectile' : 'Duplicate tank'}</span></button>
      <button type="button" class="te-ctx-item is-danger" data-act="${isProj ? 'del-proj' : 'del-tank'}"><span>${isProj ? 'Delete projectile' : 'Delete tank'}</span></button>
    `;

    this._positionContextMenu(menu, x, y);

    menu.querySelectorAll('[data-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        const act = btn.getAttribute('data-act');
        this._hideContextMenu();
        if (act === 'add-barrel') this._addLayer('barrel');
        else if (act === 'add-part') this._addLayer('part');
        else if (act === 'add-turret') this._addLayer('turret');
        else if (act === 'flip-h') this._flipAllLayers('h');
        else if (act === 'flip-v') this._flipAllLayers('v');
        else if (act === 'dup-tank') this._duplicateCurrentTank();
        else if (act === 'del-tank') this._deleteCurrentTank();
        else if (act === 'dup-proj' && activeProj) {
          const copy = cloneDoc(activeProj);
          copy.id = makeUniqueId('proj');
          copy.name = `${copy.name} Copy`.slice(0, 32);
          this.doc.projectiles.push(copy);
          this._enterProjectileEditor(copy.id);
          this._commitChange({ rerenderLayers: true, rerenderInspector: true });
        } else if (act === 'del-proj' && activeProj) {
          this._deleteProjectile(activeProj.id);
        }
      });
    });
  }

  _showLayerContextMenu(layerId, x, y) {
    const menu = this.container?.querySelector('#te-context-menu');
    const layers = this._getActiveLayers();
    const layer = layers.find(l => l.id === layerId);
    if (!menu || !layer) return;
    this.contextMenuLayerId = layerId;

    const targetIds = this._getEffectiveTargetLayerIds(layerId);
    const isMulti = targetIds.length > 1;
    const countSuffix = isMulti ? ` (${targetIds.length})` : '';
    const aboveBody = (Number(layer.zOrder) || 0) > 0;
    const validParents = layers.filter(l => l.kind !== 'body' && !targetIds.includes(l.id) && !this._isDescendant(l.id, layerId));
    const canGroup = !isMulti && (Boolean(layer.parentId) || validParents.length > 0);
    const hasPaste = Boolean((this.copiedLayers && this.copiedLayers.length > 0) || this.copiedLayer?.root);

    menu.innerHTML = `
      ${!isMulti && layer.kind === 'turret' ? `<button type="button" class="te-ctx-item" data-act="add-turret-barrel"><span>+ Add barrel to turret</span></button><div class="te-ctx-divider"></div>` : ''}
      ${!isMulti ? `<button type="button" class="te-ctx-item" data-act="rename"><span>Rename</span><span class="te-ctx-kbd">Double-click</span></button>` : `<div class="te-ctx-label">${targetIds.length} objects selected</div>`}
      <button type="button" class="te-ctx-item" data-act="dup"><span>Duplicate${countSuffix}</span><span class="te-ctx-kbd">Ctrl+D</span></button>
      <button type="button" class="te-ctx-item" data-act="copy"><span>Copy${countSuffix}</span><span class="te-ctx-kbd">Ctrl+C</span></button>
      <button type="button" class="te-ctx-item" data-act="paste" ${hasPaste ? '' : 'disabled'}><span>Paste</span><span class="te-ctx-kbd">Ctrl+V</span></button>
      <div class="te-ctx-divider"></div>
      ${!isMulti ? `<button type="button" class="te-ctx-item" data-act="group" ${canGroup ? '' : 'disabled'}><span>${layer.parentId ? 'Ungroup' : 'Group'}</span><span class="te-ctx-kbd">Ctrl+G</span></button>` : ''}
      <button type="button" class="te-ctx-item" data-act="flip-h"><span>Flip horizontal${countSuffix}</span><span class="te-ctx-kbd">Shift+H</span></button>
      <button type="button" class="te-ctx-item" data-act="flip-v"><span>Flip vertical${countSuffix}</span><span class="te-ctx-kbd">Shift+V</span></button>
      <button type="button" class="te-ctx-item" data-act="move-over" ${!isMulti && aboveBody ? 'disabled' : ''}><span>Move over body${countSuffix}</span></button>
      <button type="button" class="te-ctx-item" data-act="move-under" ${!isMulti && !aboveBody ? 'disabled' : ''}><span>Move under body${countSuffix}</span></button>
      <button type="button" class="te-ctx-item" data-act="center-pivot"><span>Centre pivot${countSuffix}</span></button>
      ${!isMulti && validParents.length ? `
        <div class="te-ctx-divider"></div>
        <div class="te-ctx-label">Attach to parent:</div>
        ${validParents.slice(0, 6).map(p => `<button type="button" class="te-ctx-item te-ctx-sub" data-attach="${escHtml(p.id)}"><span>${escHtml(p.name || p.kind)}</span></button>`).join('')}
      ` : ''}
      <div class="te-ctx-divider"></div>
      <button type="button" class="te-ctx-item is-danger" data-act="delete"><span>Delete${countSuffix}</span><span class="te-ctx-kbd">Del</span></button>
    `;

    this._positionContextMenu(menu, x, y);

    menu.querySelectorAll('[data-act]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (btn.disabled) return;
        const act = btn.getAttribute('data-act');
        this._hideContextMenu();
        if (act === 'add-turret-barrel') this._addBarrelToTurret(layerId);
        else if (act === 'rename') this._startInlineRenameLayer(layerId);
        else if (act === 'dup') this._duplicateLayers(targetIds);
        else if (act === 'copy') this._copyLayers(targetIds);
        else if (act === 'paste') this._pasteLayer();
        else if (act === 'group') this._toggleLayerGroup(layerId);
        else if (act === 'flip-h') this._flipLayers(targetIds, 'h');
        else if (act === 'flip-v') this._flipLayers(targetIds, 'v');
        else if (act === 'move-over') this._moveLayersRelativeToBody(targetIds, true);
        else if (act === 'move-under') this._moveLayersRelativeToBody(targetIds, false);
        else if (act === 'center-pivot') this._centerLayersPivot(targetIds);
        else if (act === 'delete') this._deleteLayers(targetIds);
      });
    });

    menu.querySelectorAll('[data-attach]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-attach');
        this._hideContextMenu();
        this._attachLayerToParent(layerId, pid);
      });
    });
  }

  _hideContextMenu() {
    const menu = this.container?.querySelector('#te-context-menu');
    if (menu) menu.classList.add('hidden');
    this.contextMenuLayerId = null;
  }

  // ==================== RIGHT PANEL: CONTEXTUAL INSPECTOR ====================

  _renderRightPanel() {
    const panel = this.container.querySelector('#te-right-panel');
    if (!panel) return;

    panel.classList.toggle('is-collapsed', this.rightCollapsed);
    if (this.rightCollapsed) {
      panel.innerHTML = `<button type="button" class="te-collapse-tab" id="te-expand-right" title="Show Inspector">&lsaquo;</button>`;
      panel.querySelector('#te-expand-right').addEventListener('click', () => this._toggleRightPanel(false));
      return;
    }

    if (!this.doc) {
      panel.innerHTML = `
        <div class="te-panel-header">
          <span class="te-panel-title">INSPECTOR</span>
          <button type="button" class="te-collapse-btn" id="te-collapse-right" title="Hide Inspector">&rsaquo;</button>
        </div>
        <div class="te-empty-hint" style="padding:14px 10px;">Select or create a tank to edit its properties.</div>
      `;
      panel.querySelector('#te-collapse-right').addEventListener('click', () => this._toggleRightPanel(true));
      return;
    }

    const prevScrollTop = panel.querySelector('.te-inspector-scroll')?.scrollTop || 0;
    const preSelLayers = this.selection.type === 'layer' ? this._getSelectedLayers() : [];
    const inspectorKey = `${this.doc.id}|${this.editingProjectileId || ''}|${this.selection.type}|${preSelLayers.length > 1 ? 'multi' : (this.selection.id || '')}`;
    const shouldRestoreScroll = this._lastInspectorKey === inspectorKey;
    const targetSwitched = Boolean(this._lastInspectorKey && this._lastInspectorKey !== inspectorKey);
    this._lastInspectorKey = inspectorKey;

    if (this.selection.type === 'body' && !this.editingProjectileId) {
      this._renderBodyInspector(panel);
    } else if (this.selection.type === 'projectile') {
      this._renderProjectileInspector(panel);
    } else if (this.selection.type === 'layer') {
      const selectedLayers = preSelLayers;
      if (selectedLayers.length > 1) {
        this._renderMultiSelectInspector(panel, selectedLayers);
      } else {
        const layer = this._getSelectedLayer();
        if (!layer) {
          if (this.editingProjectileId) {
            this.selection = { type: 'projectile', id: this.editingProjectileId };
            this._renderProjectileInspector(panel);
          } else {
            this.selection = { type: 'tank', id: null };
            this._renderTankRootInspector(panel);
          }
        } else if (layer.kind === 'barrel') {
          this._renderBarrelInspector(panel, layer);
        } else if (layer.kind === 'part') {
          this._renderPartInspector(panel, layer);
        } else {
          this._renderAutoTurretInspector(panel, layer);
        }
      }
    } else if (this.editingProjectileId) {
      this._renderProjectileInspector(panel);
    } else {
      this._renderTankRootInspector(panel);
    }

    const nextScroll = panel.querySelector('.te-inspector-scroll');
    if (shouldRestoreScroll && prevScrollTop > 0 && nextScroll) {
      nextScroll.scrollTop = prevScrollTop;
    } else if (targetSwitched && nextScroll) {
      nextScroll.classList.add('is-switching');
    }

    const collapseBtn = panel.querySelector('#te-collapse-right');
    if (collapseBtn) {
      collapseBtn.addEventListener('click', () => this._toggleRightPanel(true));
    }
  }

  _renderMultiSelectInspector(panel, selectedLayers) {
    const ids = selectedLayers.map(l => l.id);
    const posStep = this.snapPos > 0 ? this.snapPos : 1;
    const rotStep = this.snapRot > 0 ? this.snapRot : 0.5;
    const allSameAsBody = selectedLayers.every(l => Boolean(l.sameColorAsBody));
    const sampleColor = selectedLayers[0]?.color || '#999999';

    panel.innerHTML = `
      <div class="te-panel-header">
        <span class="te-panel-title">${selectedLayers.length} OBJECTS SELECTED</span>
        <button type="button" class="te-collapse-btn" id="te-collapse-right" title="Hide Inspector">&rsaquo;</button>
      </div>
      <div class="te-inspector-scroll">
        <section class="te-section">
          <div class="te-section-title">TRANSFORM (BY SNAP STEP)</div>
          <div class="te-multi-nudge-grid">
            <button type="button" class="te-btn te-btn-sm" data-nudge-x="-${posStep}" title="Move left by ${posStep}">&larr; -${posStep}</button>
            <button type="button" class="te-btn te-btn-sm" data-nudge-x="${posStep}" title="Move right by ${posStep}">+${posStep} &rarr;</button>
            <button type="button" class="te-btn te-btn-sm" data-nudge-y="-${posStep}" title="Move up by ${posStep}">&uarr; -${posStep}</button>
            <button type="button" class="te-btn te-btn-sm" data-nudge-y="${posStep}" title="Move down by ${posStep}">+${posStep} &darr;</button>
            <button type="button" class="te-btn te-btn-sm" data-nudge-rot="-${rotStep}" title="Rotate CCW by ${rotStep}°">&#8634; -${rotStep}&deg;</button>
            <button type="button" class="te-btn te-btn-sm" data-nudge-rot="${rotStep}" title="Rotate CW by ${rotStep}°">+${rotStep}&deg; &#8635;</button>
          </div>
          <div class="te-hint-note">Drag gizmos on canvas to move or rotate all ${selectedLayers.length} objects together.</div>
        </section>

        <section class="te-section">
          <div class="te-section-title">BATCH ACTIONS</div>
          <div class="te-btn-grid">
            <button type="button" class="te-btn te-btn-sm" id="te-multi-flip-h">Flip H</button>
            <button type="button" class="te-btn te-btn-sm" id="te-multi-flip-v">Flip V</button>
            <button type="button" class="te-btn te-btn-sm" id="te-multi-over">Over Body</button>
            <button type="button" class="te-btn te-btn-sm" id="te-multi-under">Under Body</button>
            <button type="button" class="te-btn te-btn-sm" id="te-multi-pivot">Centre Pivots</button>
            <button type="button" class="te-btn te-btn-sm" id="te-multi-dup">Duplicate All</button>
          </div>
          <button type="button" class="te-btn te-btn-danger te-full-btn" id="te-multi-del" style="margin-top:8px;">Delete ${selectedLayers.length} Objects</button>
        </section>

        <section class="te-section">
          <div class="te-section-title">COLOR (ALL SELECTED)</div>
          ${this._renderColorPickerBlock({
            prefix: 'te-multi',
            sameAsBody: allSameAsBody,
            color: sampleColor
          })}
        </section>

        <section class="te-section">
          <div class="te-section-title">SELECTION LIST</div>
          <div class="te-multi-list">
            ${selectedLayers.map(l => `
              <div class="te-multi-item">
                <button type="button" class="te-multi-focus" data-focus-id="${escHtml(l.id)}">${escHtml(l.name || l.kind)}</button>
                <button type="button" class="te-multi-remove" data-unselect-id="${escHtml(l.id)}" title="Remove from selection">&times;</button>
              </div>
            `).join('')}
          </div>
          <button type="button" class="te-btn te-btn-sm te-full-btn" id="te-multi-clear" style="margin-top:6px;">Clear Selection</button>
        </section>
      </div>
    `;

    panel.querySelectorAll('[data-nudge-x]').forEach(btn => {
      btn.addEventListener('click', () => this._nudgeSelectedLayers(Number(btn.getAttribute('data-nudge-x')) || 0, 0, 0));
    });
    panel.querySelectorAll('[data-nudge-y]').forEach(btn => {
      btn.addEventListener('click', () => this._nudgeSelectedLayers(0, Number(btn.getAttribute('data-nudge-y')) || 0, 0));
    });
    panel.querySelectorAll('[data-nudge-rot]').forEach(btn => {
      btn.addEventListener('click', () => this._nudgeSelectedLayers(0, 0, Number(btn.getAttribute('data-nudge-rot')) || 0));
    });

    panel.querySelector('#te-multi-flip-h').addEventListener('click', () => this._flipLayers(ids, 'h'));
    panel.querySelector('#te-multi-flip-v').addEventListener('click', () => this._flipLayers(ids, 'v'));
    panel.querySelector('#te-multi-over').addEventListener('click', () => this._moveLayersRelativeToBody(ids, true));
    panel.querySelector('#te-multi-under').addEventListener('click', () => this._moveLayersRelativeToBody(ids, false));
    panel.querySelector('#te-multi-pivot').addEventListener('click', () => this._centerLayersPivot(ids));
    panel.querySelector('#te-multi-dup').addEventListener('click', () => this._duplicateLayers(ids));
    panel.querySelector('#te-multi-del').addEventListener('click', () => this._deleteLayers(ids));
    panel.querySelector('#te-multi-clear').addEventListener('click', () => {
      if (this.editingProjectileId) this.selectItem('projectile', this.editingProjectileId);
      else this.selectItem('tank');
    });

    panel.querySelectorAll('[data-focus-id]').forEach(btn => {
      btn.addEventListener('click', () => this.selectItem('layer', btn.getAttribute('data-focus-id')));
    });
    panel.querySelectorAll('[data-unselect-id]').forEach(btn => {
      btn.addEventListener('click', () => this.selectItem('layer', btn.getAttribute('data-unselect-id'), { ctrlKey: true }));
    });

    this._bindColorPickerBlock(panel, 'te-multi', {
      getSame: () => selectedLayers.every(l => Boolean(l.sameColorAsBody)),
      setSame: (v) => { selectedLayers.forEach(l => { l.sameColorAsBody = v; }); },
      getColor: () => sampleColor,
      setColor: (c) => { selectedLayers.forEach(l => { l.color = c; }); }
    });
  }

  _renderInfoIcon(tip) {
    if (!tip) return '';
    return `<span class="te-info-i" tabindex="0" role="note" aria-label="${escHtml(tip)}" data-tip="${escHtml(tip)}">i</span>`;
  }

  _renderLabelWithInfo(label, tip = '', { forId = '', cls = 'te-label' } = {}) {
    const resolved = tip || MODIFIER_INFO_BY_LABEL[label] || '';
    const tag = forId
      ? `<label class="${cls}" for="${forId}">${escHtml(label)}</label>`
      : `<span class="${cls}">${escHtml(label)}</span>`;
    return resolved ? `<span class="te-label-with-info">${tag}${this._renderInfoIcon(resolved)}</span>` : tag;
  }

  _ensureTooltipEl() {
    if (this._tipEl && document.body.contains(this._tipEl)) return this._tipEl;
    let el = document.getElementById('te-mod-tooltip');
    if (!el) {
      el = document.createElement('div');
      el.id = 'te-mod-tooltip';
      el.className = 'hidden';
      document.body.appendChild(el);
    }
    this._tipEl = el;
    return el;
  }

  _showTooltipFor(anchor) {
    if (!anchor || !this.isOpen) return;
    const tip = anchor.getAttribute('data-tip');
    if (!tip) return;
    const el = this._ensureTooltipEl();
    el.textContent = tip;
    el.classList.toggle('is-light', document.body.classList.contains('theme-light'));
    el.classList.remove('hidden');
    this._activeTipAnchor = anchor;

    const r = anchor.getBoundingClientRect();
    const tw = el.offsetWidth || 220;
    const th = el.offsetHeight || 48;
    const margin = 8;
    let left = r.left - tw - 10;
    let top = r.top + (r.height - th) / 2;
    if (left < margin) {
      left = r.right + 10;
      if (left + tw > window.innerWidth - margin) {
        left = clamp(r.left + (r.width - tw) / 2, margin, window.innerWidth - tw - margin);
        top = r.top - th - 8;
        if (top < margin) top = r.bottom + 8;
      }
    }
    top = clamp(top, margin, Math.max(margin, window.innerHeight - th - margin));
    left = clamp(left, margin, Math.max(margin, window.innerWidth - tw - margin));
    el.style.left = `${Math.round(left)}px`;
    el.style.top = `${Math.round(top)}px`;
  }

  _hideTooltip() {
    this._activeTipAnchor = null;
    if (this._tipEl) this._tipEl.classList.add('hidden');
  }

  _handleTipOver(e) {
    const icon = e.target?.closest?.('.te-info-i');
    if (!icon || !this.container.contains(icon)) return;
    this._showTooltipFor(icon);
  }

  _handleTipOut(e) {
    const icon = e.target?.closest?.('.te-info-i');
    if (!icon) return;
    const rel = e.relatedTarget?.closest?.('.te-info-i');
    if (rel === icon) return;
    this._hideTooltip();
  }

  _handleTipClick(e) {
    const icon = e.target?.closest?.('.te-info-i');
    if (!icon || !this.container.contains(icon)) return;
    e.preventDefault();
    e.stopPropagation();
    if (this._activeTipAnchor === icon && this._tipEl && !this._tipEl.classList.contains('hidden')) {
      this._hideTooltip();
    } else {
      this._showTooltipFor(icon);
    }
  }

  _renderSliderRow({ id, label, value, min, max, step = 1, unit = '', decimals = 2, info = '' }) {
    const displayVal = roundTo(value, decimals);
    const tip = info || MODIFIER_INFO_BY_LABEL[label] || '';
    return `
      <div class="te-field te-slider-field">
        <div class="te-field-row">
          ${this._renderLabelWithInfo(label, tip, { forId: `${id}-num`, cls: 'te-label' })}
          <div class="te-num-wrap">
            <input type="number" id="${id}-num" class="te-num-input" value="${displayVal}" min="${min}" max="${max}" step="any" />
            ${unit ? `<span class="te-unit">${escHtml(unit)}</span>` : ''}
          </div>
        </div>
        <input type="range" id="${id}-rng" class="te-range" value="${clamp(value, min, max)}" min="${min}" max="${max}" step="${step}" />
      </div>
    `;
  }

  _bindSlider(panel, id, { min, max, decimals = 2, onChange, onLive = null }) {
    const numEl = panel.querySelector(`#${id}-num`);
    const rngEl = panel.querySelector(`#${id}-rng`);
    if (!numEl || !rngEl) return;

    const apply = (raw, commitHistory) => {
      const val = roundTo(clamp(raw, min, max), decimals);
      numEl.value = val;
      rngEl.value = val;
      onChange(val);
      if (onLive) onLive(val);
      this._commitChange({ recordHistory: commitHistory });
    };

    rngEl.addEventListener('input', () => apply(rngEl.value, false));
    rngEl.addEventListener('change', () => apply(rngEl.value, true));
    numEl.addEventListener('change', () => apply(numEl.value, true));
  }

  _renderColorPickerBlock({ prefix, sameAsBody, useTeamColor = false, teamLabel = 'Same color as the body', color }) {
    const activeHex = String(color || '#999999').toLowerCase();
    const swatches = EDITOR_COLOR_SWATCHES.map(hex => `
      <button type="button" class="te-swatch ${hex.toLowerCase() === activeHex && !sameAsBody ? 'is-active' : ''}"
              data-swatch="${prefix}" data-hex="${hex}" style="background:${hex}" title="${hex}"></button>
    `).join('');

    return `
      <div class="te-field">
        <label class="te-toggle-row">
          ${this._renderLabelWithInfo(teamLabel, '', { cls: '' })}
          <input type="checkbox" id="${prefix}-same-color" class="te-switch" ${(useTeamColor ? sameAsBody : sameAsBody) ? 'checked' : ''} />
        </label>
        <div class="te-color-body ${sameAsBody ? 'is-disabled' : ''}">
          <div class="te-swatch-grid">${swatches}</div>
          <div class="te-custom-color-row">
            <input type="color" id="${prefix}-color-picker" class="te-color-native" value="${escHtml(color || '#999999')}" />
            <input type="text" id="${prefix}-color-hex" class="te-text-input te-hex-input" value="${escHtml(color || '#999999')}" maxlength="7" />
          </div>
        </div>
      </div>
    `;
  }

  _bindColorPickerBlock(panel, prefix, { getSame, setSame, getColor, setColor, rerenderLayers = true }) {
    const cb = panel.querySelector(`#${prefix}-same-color`);
    const picker = panel.querySelector(`#${prefix}-color-picker`);
    const hexInput = panel.querySelector(`#${prefix}-color-hex`);

    if (cb) {
      cb.addEventListener('change', () => {
        setSame(cb.checked);
        this._commitChange({ rerenderLayers, rerenderInspector: true });
      });
    }
    panel.querySelectorAll(`[data-swatch="${prefix}"]`).forEach(btn => {
      btn.addEventListener('click', () => {
        const hex = btn.getAttribute('data-hex');
        setSame(false);
        setColor(hex);
        this._commitChange({ rerenderLayers, rerenderInspector: true });
      });
    });
    if (picker) {
      picker.addEventListener('input', () => {
        setSame(false);
        setColor(picker.value);
        if (hexInput) hexInput.value = picker.value;
        this._commitChange({ recordHistory: false, rerenderLayers });
      });
      picker.addEventListener('change', () => {
        setSame(false);
        setColor(picker.value);
        this._commitChange({ rerenderLayers, rerenderInspector: true });
      });
    }
    if (hexInput) {
      hexInput.addEventListener('change', () => {
        const raw = hexInput.value.trim();
        if (/^#[0-9a-fA-F]{6}$/.test(raw)) {
          setSame(false);
          setColor(raw);
          if (picker) picker.value = raw;
          this._commitChange({ rerenderLayers, rerenderInspector: true });
        } else {
          hexInput.value = getColor();
        }
      });
    }
  }

  // ---------- TANK ROOT INSPECTOR ----------

  _renderTankRootInspector(panel) {
    const doc = this.doc;
    const bodyColor = this.getEffectiveBodyColor();
    const renderChips = (list, field) => {
      if (!list.length) return '<span class="te-empty-chip">None</span>';
      return list.map(key => {
        const cfg = CONFIG.CHASSIS[key];
        const name = cfg?.name || key;
        const tierLabel = cfg ? `T${(cfg.tier ?? 0) + 1}` : '';
        return `<span class="te-chip">${escHtml(name)}${tierLabel ? ` <span class="te-chip-tier">${tierLabel}</span>` : ''} <button type="button" class="te-chip-x" data-remove-tree="${field}" data-key="${escHtml(key)}" title="Remove ${escHtml(name)}">&times;</button></span>`;
      }).join('');
    };

    const projUsage = new Map();
    for (const l of doc.layers) {
      if ((l.kind === 'barrel' || l.kind === 'turret') && l.fires && l.fires !== 'none' && l.fires !== 'raised_shapes') {
        projUsage.set(l.fires, (projUsage.get(l.fires) || 0) + 1);
      }
    }

    const necroMap = (doc.necromancy && typeof doc.necromancy === 'object') ? doc.necromancy : {};
    const necroCards = NECROMANCY_SHAPES.map(shape => {
      const on = Array.isArray(necroMap) ? necroMap.includes(shape.key) : Boolean(necroMap[shape.key]);
      return `
        <button type="button" class="te-necro-card ${on ? 'is-on' : ''}" data-necro="${shape.key}" title="${escHtml(shape.label)}">
          ${buildNecroShapeSvg(shape)}
          <span>${escHtml(shape.label)}</span>
        </button>
      `;
    }).join('');

    const statBars = STAT_CAP_KEYS.map(st => {
      const cap = clamp(doc.maxStatCaps?.[st.key] ?? 7, 0, 12);
      let segs = '';
      for (let i = 1; i <= 12; i++) {
        segs += `<button type="button" class="te-stat-seg ${i <= cap ? 'is-filled' : ''}" data-stat-key="${st.key}" data-stat-val="${i}" style="--seg-color:${st.color}" title="${st.label}: ${i}"></button>`;
      }
      return `
        <div class="te-stat-cap-row" style="--seg-color:${st.color}">
          <div class="te-stat-cap-track">
            <button type="button" class="te-stat-zero ${cap === 0 ? 'is-active' : ''}" data-stat-key="${st.key}" data-stat-val="0" title="Lock ${st.label} (0)"><span>0</span></button>
            <div class="te-stat-bar-main">
              <div class="te-stat-segs">${segs}</div>
              <div class="te-stat-bar-content">
                <span class="te-stat-bar-label">${escHtml(st.label)}</span>
                <span class="te-stat-cap-num">${cap}</span>
              </div>
            </div>
          </div>
        </div>
      `;
    }).join('');

    const fp = computeTankFirepower(doc);

    panel.innerHTML = `
      <div class="te-panel-header">
        <span class="te-panel-title">${escHtml((doc.name || 'MY TANK').toUpperCase())}</span>
        <button type="button" class="te-collapse-btn" id="te-collapse-right" title="Hide Inspector">&rsaquo;</button>
      </div>
      <div class="te-inspector-scroll">
        <section class="te-section">
          <div class="te-field">
            ${this._renderLabelWithInfo('Name', '', { forId: 'te-tank-name' })}
            <input type="text" id="te-tank-name" class="te-text-input" value="${escHtml(doc.name)}" maxlength="40" />
          </div>
          <div class="te-field">
            ${this._renderLabelWithInfo('Tip / Description', '', { forId: 'te-tank-desc' })}
            <textarea id="te-tank-desc" class="te-textarea" rows="3" maxlength="400" placeholder="Short tip or tank description...">${escHtml(doc.description || '')}</textarea>
          </div>
          <div class="te-field">
            ${this._renderLabelWithInfo('Base Tank ID', '', { forId: 'te-tank-id' })}
            <div class="te-id-row">
              <input type="text" id="te-tank-id" class="te-text-input" value="${escHtml(doc.id)}" maxlength="40" />
              <button type="button" class="te-btn te-btn-sm" id="te-copy-id-btn">COPY ID</button>
            </div>
          </div>
          <div class="te-field">
            ${this._renderLabelWithInfo('Tier', '', { forId: 'te-tank-tier' })}
            <select id="te-tank-tier" class="te-select">
              ${[1, 2, 3, 4, 5, 6].map(t => `<option value="${t}" ${doc.tier === t ? 'selected' : ''}>Tier ${t} (Level ${TIER_LEVEL_MAP[t]})</option>`).join('')}
            </select>
          </div>
        </section>

        <section class="te-section">
          <div class="te-section-title">TANK TREE</div>
          <div class="te-field">
            <label class="te-label">Evolves From</label>
            <div class="te-chip-list">${renderChips(doc.upgradesFrom || [], 'upgradesFrom')}</div>
            <button type="button" class="te-btn te-btn-sm te-tree-browse-btn" data-open-evo-picker="upgradesFrom">+ Browse Parent Tanks…</button>
          </div>
          <div class="te-field">
            <label class="te-label">Evolves Into</label>
            <div class="te-chip-list">${renderChips(doc.upgradesInto || [], 'upgradesInto')}</div>
            <button type="button" class="te-btn te-btn-sm te-tree-browse-btn" data-open-evo-picker="upgradesInto">+ Browse Evolution Targets…</button>
          </div>
        </section>

        <section class="te-section">
          <div class="te-section-title">PROJECTILES</div>
          <div class="te-proj-inline-list">
            ${(doc.projectiles || []).map(p => `
              <div class="te-proj-card">
                <span class="te-proj-icon">${buildProjectileBadgeSvg(p, bodyColor)}</span>
                <div class="te-proj-card-meta">
                  <div class="te-proj-card-name">${escHtml(p.name)}</div>
                  <div class="te-proj-card-sub">${escHtml(p.kind)} · ${projUsage.get(p.id) || 0} barrel(s)</div>
                </div>
                <button type="button" class="te-btn te-btn-sm" data-edit-proj="${escHtml(p.id)}">Edit &rsaquo;</button>
              </div>
            `).join('')}
          </div>
          <div class="te-add-row">
            <button type="button" class="te-add-btn" data-root-new-proj="bullet">+ Bullet</button>
            <button type="button" class="te-add-btn" data-root-new-proj="drone">+ Drone</button>
            <button type="button" class="te-add-btn" data-root-new-proj="trap">+ Trap</button>
          </div>
        </section>

        <section class="te-section">
          <div class="te-section-title">MOVEMENT &amp; DURABILITY</div>
          <div class="te-field">
            ${this._renderLabelWithInfo('Firing mode', '', { forId: 'te-firing-mode' })}
            <select id="te-firing-mode" class="te-select">
              <option value="auto" ${(doc.stats.firingMode || 'auto') === 'auto' ? 'selected' : ''}>Auto (from fire delay)</option>
              <option value="simultaneous" ${doc.stats.firingMode === 'simultaneous' ? 'selected' : ''}>Simultaneous</option>
              <option value="alternating" ${doc.stats.firingMode === 'alternating' ? 'selected' : ''}>Alternating</option>
            </select>
          </div>
          ${this._renderSliderRow({ id: 'te-move-speed', label: 'Move speed', value: doc.stats.moveSpeed, min: 0.2, max: 3, step: 0.05, unit: 'x' })}
          ${this._renderSliderRow({ id: 'te-fov', label: 'Field of view', value: doc.stats.fov, min: 0.5, max: 2.5, step: 0.05, unit: 'x' })}
          <div class="te-field">
            <label class="te-toggle-row">
              ${this._renderLabelWithInfo('Shift scope', '', { cls: '' })}
              <input type="checkbox" id="te-rc-scope" class="te-switch" ${doc.stats.rightClickScope ? 'checked' : ''} />
            </label>
          </div>
          ${this._renderSliderRow({ id: 'te-knockback', label: 'Knockback', value: doc.stats.knockback, min: 0, max: 4, step: 0.1, unit: 'x' })}
          ${this._renderSliderRow({ id: 'te-auto-rot', label: 'Auto rotate', value: doc.stats.autoRotate, min: -180, max: 180, step: 5, unit: '°/s', decimals: 0 })}
          ${this._renderSliderRow({ id: 'te-base-hp', label: 'Base health', value: doc.stats.baseHealth, min: 0.2, max: 5, step: 0.05, unit: 'x' })}
          ${this._renderSliderRow({ id: 'te-body-dmg', label: 'Body damage', value: doc.stats.bodyDamage, min: 0.1, max: 5, step: 0.05, unit: 'x' })}
          ${this._renderSliderRow({ id: 'te-dmg-res', label: 'Damage resistance', value: Math.round((doc.stats.damageResistance || 0) * 100), min: 0, max: 85, step: 1, unit: '%', decimals: 0 })}
          ${this._renderSliderRow({ id: 'te-regen-mult', label: 'Regen multiplier', value: doc.stats.regenMultiplier ?? 1, min: 0.1, max: 5, step: 0.1, unit: 'x' })}
          ${this._renderSliderRow({ id: 'te-drag-mult', label: 'Drag multiplier', value: doc.stats.dragMultiplier ?? 1, min: 0.05, max: 3, step: 0.05, unit: 'x' })}
          ${this._renderSliderRow({ id: 'te-turn-spd', label: 'Turn speed (0 = default)', value: doc.stats.turnSpeed ?? 0, min: 0, max: 20, step: 0.5 })}
          <div class="te-field">
            <label class="te-toggle-row">
              ${this._renderLabelWithInfo('Breaks trees on contact', '', { cls: '' })}
              <input type="checkbox" id="te-breaks-trees" class="te-switch" ${doc.stats.breaksTreesOnContact ? 'checked' : ''} />
            </label>
          </div>
          <div class="te-fp-summary ${fp.capped ? 'is-capped' : ''}">
            <span>Tank Firepower: ${fp.shotsPerSec} / ${FIREPOWER_LIMIT_PER_SEC} per sec · ${fp.inAir} / ${FIREPOWER_LIMIT_IN_AIR} in air</span>
          </div>
        </section>

        ${(() => {
          const ab = doc.abilities || (doc.abilities = createDefaultTankAbilities());
          const activeAbCount = [
            ab.hasDashAbility, ab.isHealing, ab.isContactHealer,
            ab.secondaryAutoFire === false, ab.secondarySpaceFire === false, ab.rightClickAimLock,
            ab.rotaryBarrel?.enabled, ab.satellite?.enabled
          ].filter(Boolean).length;
          return `
            <section class="te-section">
              <button type="button" class="te-accordion-btn" id="te-abilities-toggle">
                <span>ABILITIES &amp; SPECIAL SYSTEMS${activeAbCount ? ` (${activeAbCount})` : ''}</span>
                <span>${this.tankAbilitiesOpen ? '▾' : '▸'}</span>
              </button>
              ${this.tankAbilitiesOpen ? `
                <div class="te-accordion-body">
                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Dash ability (Smasher)', '', { cls: '' })}
                      <input type="checkbox" id="te-ab-dash" class="te-switch" ${ab.hasDashAbility ? 'checked' : ''} />
                    </label>
                  </div>
                  ${ab.hasDashAbility ? this._renderSliderRow({ id: 'te-ab-dash-cd', label: 'Dash cooldown', value: ab.dashCooldownSec ?? 4, min: 0.5, max: 20, step: 0.25, unit: 's' }) : ''}

                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Healer class', '', { cls: '' })}
                      <input type="checkbox" id="te-ab-heal" class="te-switch" ${ab.isHealing ? 'checked' : ''} />
                    </label>
                  </div>
                  ${ab.isHealing ? this._renderSliderRow({ id: 'te-ab-self-heal', label: 'Self-heal % / sec', value: roundTo((ab.selfHealPercentPerSec || 0) * 100, 1), min: 0, max: 25, step: 0.5, unit: '%', decimals: 1 }) : ''}

                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Contact healer (Physician)', '', { cls: '' })}
                      <input type="checkbox" id="te-ab-cheal" class="te-switch" ${ab.isContactHealer ? 'checked' : ''} />
                    </label>
                  </div>
                  ${ab.isContactHealer ? `
                    ${this._renderSliderRow({ id: 'te-ab-cheal-flat', label: 'Contact heal / sec', value: ab.contactHealPerSec ?? 22, min: 0, max: 200, step: 2, decimals: 0 })}
                    ${this._renderSliderRow({ id: 'te-ab-cheal-pct', label: 'Contact heal % / sec', value: roundTo((ab.contactHealPercentPerSec ?? 0.06) * 100, 1), min: 0, max: 25, step: 0.5, unit: '%', decimals: 1 })}
                    ${this._renderSliderRow({ id: 'te-ab-cheal-pow', label: 'Heal power scale', value: ab.contactHealPowerScale ?? 4.5, min: 0, max: 15, step: 0.25 })}
                  ` : ''}

                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Rotary / Gatling spin-up', '', { cls: '' })}
                      <input type="checkbox" id="te-ab-rotary" class="te-switch" ${ab.rotaryBarrel?.enabled ? 'checked' : ''} />
                    </label>
                  </div>
                  ${ab.rotaryBarrel?.enabled ? `
                    ${this._renderSliderRow({ id: 'te-ab-rot-cnt', label: 'Rotary barrel count', value: ab.rotaryBarrel.barrelCount ?? 4, min: 2, max: 12, step: 1, decimals: 0 })}
                    ${this._renderSliderRow({ id: 'te-ab-rot-up', label: 'Spin-up time', value: ab.rotaryBarrel.spinUpTime ?? 0.85, min: 0.1, max: 5, step: 0.05, unit: 's' })}
                    ${this._renderSliderRow({ id: 'te-ab-rot-dn', label: 'Spin-down time', value: ab.rotaryBarrel.spinDownTime ?? 1.15, min: 0.1, max: 5, step: 0.05, unit: 's' })}
                    ${this._renderSliderRow({ id: 'te-ab-rot-thr', label: 'Fire threshold', value: ab.rotaryBarrel.fireThreshold ?? 0.88, min: 0.1, max: 1, step: 0.02 })}
                    ${this._renderSliderRow({ id: 'te-ab-rot-spd', label: 'Max spin speed', value: ab.rotaryBarrel.maxSpinSpeed ?? 15, min: 1, max: 35, step: 1, decimals: 0 })}
                    ${this._renderSliderRow({ id: 'te-ab-rot-spr', label: 'Spread radius', value: ab.rotaryBarrel.spreadRadius ?? 6.8, min: 0, max: 30, step: 0.5 })}
                  ` : ''}

                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Satellite ring class (Whirlwind)', '', { cls: '' })}
                      <input type="checkbox" id="te-ab-sat" class="te-switch" ${ab.satellite?.enabled ? 'checked' : ''} />
                    </label>
                  </div>
                  ${ab.satellite?.enabled ? `
                    ${this._renderSliderRow({ id: 'te-ab-sat-max', label: 'Max satellites', value: ab.satellite.maxSatellites ?? 6, min: 1, max: 20, step: 1, decimals: 0 })}
                    ${this._renderSliderRow({ id: 'te-ab-sat-min', label: 'Min orbit radius', value: ab.satellite.minOrbitRadius ?? 58, min: 20, max: 350, step: 5, decimals: 0 })}
                    ${this._renderSliderRow({ id: 'te-ab-sat-def', label: 'Default orbit radius', value: ab.satellite.defaultOrbitRadius ?? 135, min: 30, max: 500, step: 5, decimals: 0 })}
                    ${this._renderSliderRow({ id: 'te-ab-sat-rmax', label: 'Max orbit radius', value: ab.satellite.maxOrbitRadius ?? 390, min: 50, max: 850, step: 10, decimals: 0 })}
                    ${this._renderSliderRow({ id: 'te-ab-sat-ang', label: 'Orbit angular speed', value: ab.satellite.orbitAngularSpeed ?? 2.15, min: -8, max: 8, step: 0.1 })}
                  ` : ''}

                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Secondary auto-fire', '', { cls: '' })}
                      <input type="checkbox" id="te-ab-sec-auto" class="te-switch" ${ab.secondaryAutoFire ? 'checked' : ''} />
                    </label>
                  </div>
                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Spacebar fires secondary', '', { cls: '' })}
                      <input type="checkbox" id="te-ab-sec-space" class="te-switch" ${ab.secondarySpaceFire ? 'checked' : ''} />
                    </label>
                  </div>
                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Right-click aim lock', '', { cls: '' })}
                      <input type="checkbox" id="te-ab-rc-lock" class="te-switch" ${ab.rightClickAimLock ? 'checked' : ''} />
                    </label>
                  </div>
                </div>
              ` : ''}
            </section>
          `;
        })()}

        ${(() => {
          const dr = doc.droneRules || (doc.droneRules = createDefaultDroneRules());
          const activeDrCount = [
            dr.unlimitedDrones, dr.manualDroneSpawn, dr.sequentialDroneSpawn,
            dr.passiveDroneRespawn, dr.clearDronesOnUpgrade,
            dr.starterDroneCap !== null, dr.dronesPerReloadPoint !== null, dr.baseMaxDrones !== null
          ].filter(Boolean).length;
          return `
            <section class="te-section">
              <button type="button" class="te-accordion-btn" id="te-drone-rules-toggle">
                <span>DRONE &amp; SPAWNER RULES${activeDrCount ? ` (${activeDrCount})` : ''}</span>
                <span>${this.droneRulesOpen ? '▾' : '▸'}</span>
              </button>
              ${this.droneRulesOpen ? `
                <div class="te-accordion-body">
                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Unlimited drones', '', { cls: '' })}
                      <input type="checkbox" id="te-dr-unlim" class="te-switch" ${dr.unlimitedDrones ? 'checked' : ''} />
                    </label>
                  </div>
                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Manual drone spawn (hold fire)', '', { cls: '' })}
                      <input type="checkbox" id="te-dr-manual" class="te-switch" ${dr.manualDroneSpawn ? 'checked' : ''} />
                    </label>
                  </div>
                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Sequential drone spawn', '', { cls: '' })}
                      <input type="checkbox" id="te-dr-seq" class="te-switch" ${dr.sequentialDroneSpawn ? 'checked' : ''} />
                    </label>
                  </div>
                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Passive drone respawn', '', { cls: '' })}
                      <input type="checkbox" id="te-dr-passive" class="te-switch" ${dr.passiveDroneRespawn ? 'checked' : ''} />
                    </label>
                  </div>
                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Clear drones on upgrade', '', { cls: '' })}
                      <input type="checkbox" id="te-dr-clear" class="te-switch" ${dr.clearDronesOnUpgrade ? 'checked' : ''} />
                    </label>
                  </div>
                  <div class="te-field">
                    <div class="te-field-row">
                      ${this._renderLabelWithInfo('Starter drone cap', '', { forId: 'te-dr-starter' })}
                      <input type="number" id="te-dr-starter" class="te-num-input" value="${dr.starterDroneCap ?? ''}" min="0" max="40" step="1" placeholder="auto" />
                    </div>
                  </div>
                  <div class="te-field">
                    <div class="te-field-row">
                      ${this._renderLabelWithInfo('Base max drones', '', { forId: 'te-dr-base' })}
                      <input type="number" id="te-dr-base" class="te-num-input" value="${dr.baseMaxDrones ?? ''}" min="0" max="40" step="1" placeholder="auto" />
                    </div>
                  </div>
                  <div class="te-field">
                    <div class="te-field-row">
                      ${this._renderLabelWithInfo('Drones per reload pt', '', { forId: 'te-dr-per-rel' })}
                      <input type="number" id="te-dr-per-rel" class="te-num-input" value="${dr.dronesPerReloadPoint ?? ''}" min="0" max="12" step="0.5" placeholder="auto" />
                    </div>
                  </div>
                </div>
              ` : ''}
            </section>
          `;
        })()}

        <section class="te-section">
          <div class="te-section-title">NECROMANCY</div>
          <div class="te-necro-grid">${necroCards}</div>
        </section>

        <section class="te-section">
          <div class="te-section-title">INVISIBILITY</div>
          <div class="te-field">
            <label class="te-toggle-row">
              ${this._renderLabelWithInfo('Invisible', '', { cls: '' })}
              <input type="checkbox" id="te-invis-toggle" class="te-switch" ${doc.invisibility.enabled ? 'checked' : ''} />
            </label>
          </div>
          ${doc.invisibility.enabled ? `
            <div class="te-field">
              <label class="te-toggle-row">
                ${this._renderLabelWithInfo('Movement reveals', '', { cls: '' })}
                <input type="checkbox" id="te-invis-move-reveals" class="te-switch" ${doc.invisibility.movementReveals !== false ? 'checked' : ''} />
              </label>
            </div>
            ${this._renderSliderRow({ id: 'te-invis-vanish', label: 'Time to vanish', value: doc.invisibility.timeToVanish, min: 0.2, max: 10, step: 0.1, unit: 's' })}
            ${this._renderSliderRow({ id: 'te-invis-dist', label: 'Reveal distance', value: doc.invisibility.revealDistance, min: 0, max: 600, step: 10, decimals: 0 })}
            ${this._renderSliderRow({ id: 'te-invis-hits', label: 'Hits to reveal', value: doc.invisibility.hitsToReveal, min: 1, max: 10, step: 1, decimals: 0 })}
          ` : ''}
        </section>

        <section class="te-section">
          <div class="te-section-head-row">
            <div class="te-section-title">STAT POINTS (MAX PER STAT)</div>
            <div class="te-mini-actions">
              <button type="button" class="te-btn te-btn-xs" id="te-stat-max-all">Max all</button>
              <button type="button" class="te-btn te-btn-xs" id="te-stat-lock-all">Lock all</button>
            </div>
          </div>
          <div class="te-stat-caps-list">${statBars}</div>
        </section>
      </div>
    `;

    // Bind Tank Root inputs
    const nameInput = panel.querySelector('#te-tank-name');
    nameInput.addEventListener('input', () => {
      doc.name = nameInput.value.slice(0, 40) || 'My Tank';
      this._commitChange({ recordHistory: false });
      const titleEl = panel.querySelector('.te-panel-title');
      if (titleEl) titleEl.textContent = doc.name.toUpperCase();
    });
    nameInput.addEventListener('change', () => this._commitChange());

    const descInput = panel.querySelector('#te-tank-desc');
    descInput.addEventListener('input', () => {
      doc.description = descInput.value.slice(0, 400);
      this._commitChange({ recordHistory: false });
    });
    descInput.addEventListener('change', () => this._commitChange());

    const idInput = panel.querySelector('#te-tank-id');
    idInput.addEventListener('change', () => {
      const oldId = doc.id;
      const nextId = sanitizeTankId(idInput.value, oldId);
      idInput.value = nextId;
      if (nextId !== oldId) {
        this.storage.deleteCustomTank(oldId);
        doc.id = nextId;
        this._commitChange();
      }
    });

    panel.querySelector('#te-copy-id-btn').addEventListener('click', (e) => {
      const text = this._resolveRegisteredKey(doc.id);
      navigator.clipboard?.writeText(text).catch(() => {});
      e.target.textContent = 'COPIED';
      setTimeout(() => { e.target.textContent = 'COPY ID'; }, 1100);
    });

    panel.querySelector('#te-tank-tier').addEventListener('change', (e) => {
      doc.tier = clamp(Number(e.target.value), 1, 6);
      this._commitChange();
    });

    panel.querySelectorAll('[data-open-evo-picker]').forEach(btn => {
      btn.addEventListener('click', () => {
        this._openEvoPicker(btn.getAttribute('data-open-evo-picker'));
      });
    });
    panel.querySelectorAll('[data-remove-tree]').forEach(btn => {
      btn.addEventListener('click', () => {
        const field = btn.getAttribute('data-remove-tree');
        const key = btn.getAttribute('data-key');
        doc[field] = (doc[field] || []).filter(k => k !== key);
        this._commitChange({ rerenderInspector: true });
      });
    });

    panel.querySelectorAll('[data-edit-proj]').forEach(btn => {
      btn.addEventListener('click', () => this._enterProjectileEditor(btn.getAttribute('data-edit-proj')));
    });
    panel.querySelectorAll('[data-root-new-proj]').forEach(btn => {
      btn.addEventListener('click', () => this._addProjectile(btn.getAttribute('data-root-new-proj'), true));
    });

    panel.querySelector('#te-firing-mode').addEventListener('change', (e) => {
      doc.stats.firingMode = e.target.value;
      this._commitChange();
    });
    this._bindSlider(panel, 'te-move-speed', { min: 0.2, max: 3, onChange: v => { doc.stats.moveSpeed = v; } });
    this._bindSlider(panel, 'te-fov', { min: 0.5, max: 2.5, onChange: v => { doc.stats.fov = v; } });
    this._bindSlider(panel, 'te-knockback', { min: 0, max: 4, onChange: v => { doc.stats.knockback = v; } });
    this._bindSlider(panel, 'te-auto-rot', { min: -180, max: 180, decimals: 0, onChange: v => { doc.stats.autoRotate = v; } });
    this._bindSlider(panel, 'te-base-hp', { min: 0.2, max: 5, onChange: v => { doc.stats.baseHealth = v; } });
    this._bindSlider(panel, 'te-body-dmg', { min: 0.1, max: 5, onChange: v => { doc.stats.bodyDamage = v; } });
    this._bindSlider(panel, 'te-dmg-res', { min: 0, max: 85, decimals: 0, onChange: v => { doc.stats.damageResistance = roundTo(v / 100, 3); } });
    this._bindSlider(panel, 'te-regen-mult', { min: 0.1, max: 5, onChange: v => { doc.stats.regenMultiplier = v; } });
    this._bindSlider(panel, 'te-drag-mult', { min: 0.05, max: 3, onChange: v => { doc.stats.dragMultiplier = v; } });
    this._bindSlider(panel, 'te-turn-spd', { min: 0, max: 20, decimals: 1, onChange: v => { doc.stats.turnSpeed = v > 0 ? v : null; } });

    panel.querySelector('#te-rc-scope').addEventListener('change', (e) => {
      doc.stats.rightClickScope = e.target.checked;
      this._commitChange();
    });
    panel.querySelector('#te-breaks-trees').addEventListener('change', (e) => {
      doc.stats.breaksTreesOnContact = e.target.checked;
      this._commitChange();
    });

    const ab = doc.abilities || (doc.abilities = createDefaultTankAbilities());
    panel.querySelector('#te-abilities-toggle').addEventListener('click', () => {
      this.tankAbilitiesOpen = !this.tankAbilitiesOpen;
      this._renderRightPanel();
    });
    if (this.tankAbilitiesOpen) {
      panel.querySelector('#te-ab-dash').addEventListener('change', e => { ab.hasDashAbility = e.target.checked; this._commitChange({ rerenderInspector: true }); });
      if (ab.hasDashAbility) this._bindSlider(panel, 'te-ab-dash-cd', { min: 0.5, max: 20, onChange: v => { ab.dashCooldownSec = v; } });
      panel.querySelector('#te-ab-heal').addEventListener('change', e => { ab.isHealing = e.target.checked; this._commitChange({ rerenderInspector: true }); });
      if (ab.isHealing) this._bindSlider(panel, 'te-ab-self-heal', { min: 0, max: 25, decimals: 1, onChange: v => { ab.selfHealPercentPerSec = roundTo(v / 100, 4); } });
      panel.querySelector('#te-ab-cheal').addEventListener('change', e => { ab.isContactHealer = e.target.checked; this._commitChange({ rerenderInspector: true }); });
      if (ab.isContactHealer) {
        this._bindSlider(panel, 'te-ab-cheal-flat', { min: 0, max: 200, decimals: 0, onChange: v => { ab.contactHealPerSec = v; } });
        this._bindSlider(panel, 'te-ab-cheal-pct', { min: 0, max: 25, decimals: 1, onChange: v => { ab.contactHealPercentPerSec = roundTo(v / 100, 4); } });
        this._bindSlider(panel, 'te-ab-cheal-pow', { min: 0, max: 15, onChange: v => { ab.contactHealPowerScale = v; } });
      }
      panel.querySelector('#te-ab-rotary').addEventListener('change', e => { ab.rotaryBarrel.enabled = e.target.checked; this._commitChange({ rerenderInspector: true }); });
      if (ab.rotaryBarrel?.enabled) {
        this._bindSlider(panel, 'te-ab-rot-cnt', { min: 2, max: 12, decimals: 0, onChange: v => { ab.rotaryBarrel.barrelCount = Math.round(v); } });
        this._bindSlider(panel, 'te-ab-rot-up', { min: 0.1, max: 5, onChange: v => { ab.rotaryBarrel.spinUpTime = v; } });
        this._bindSlider(panel, 'te-ab-rot-dn', { min: 0.1, max: 5, onChange: v => { ab.rotaryBarrel.spinDownTime = v; } });
        this._bindSlider(panel, 'te-ab-rot-thr', { min: 0.1, max: 1, onChange: v => { ab.rotaryBarrel.fireThreshold = v; } });
        this._bindSlider(panel, 'te-ab-rot-spd', { min: 1, max: 35, decimals: 0, onChange: v => { ab.rotaryBarrel.maxSpinSpeed = v; } });
        this._bindSlider(panel, 'te-ab-rot-spr', { min: 0, max: 30, decimals: 1, onChange: v => { ab.rotaryBarrel.spreadRadius = v; } });
      }
      panel.querySelector('#te-ab-sat').addEventListener('change', e => { ab.satellite.enabled = e.target.checked; this._commitChange({ rerenderInspector: true }); });
      if (ab.satellite?.enabled) {
        this._bindSlider(panel, 'te-ab-sat-max', { min: 1, max: 20, decimals: 0, onChange: v => { ab.satellite.maxSatellites = Math.round(v); } });
        this._bindSlider(panel, 'te-ab-sat-min', { min: 20, max: 350, decimals: 0, onChange: v => { ab.satellite.minOrbitRadius = v; } });
        this._bindSlider(panel, 'te-ab-sat-def', { min: 30, max: 500, decimals: 0, onChange: v => { ab.satellite.defaultOrbitRadius = v; } });
        this._bindSlider(panel, 'te-ab-sat-rmax', { min: 50, max: 850, decimals: 0, onChange: v => { ab.satellite.maxOrbitRadius = v; } });
        this._bindSlider(panel, 'te-ab-sat-ang', { min: -8, max: 8, onChange: v => { ab.satellite.orbitAngularSpeed = v; } });
      }
      panel.querySelector('#te-ab-sec-auto').addEventListener('change', e => { ab.secondaryAutoFire = e.target.checked; this._commitChange(); });
      panel.querySelector('#te-ab-sec-space').addEventListener('change', e => { ab.secondarySpaceFire = e.target.checked; this._commitChange(); });
      panel.querySelector('#te-ab-rc-lock').addEventListener('change', e => { ab.rightClickAimLock = e.target.checked; this._commitChange(); });
    }

    const dr = doc.droneRules || (doc.droneRules = createDefaultDroneRules());
    panel.querySelector('#te-drone-rules-toggle').addEventListener('click', () => {
      this.droneRulesOpen = !this.droneRulesOpen;
      this._renderRightPanel();
    });
    if (this.droneRulesOpen) {
      panel.querySelector('#te-dr-unlim').addEventListener('change', e => { dr.unlimitedDrones = e.target.checked; this._commitChange(); });
      panel.querySelector('#te-dr-manual').addEventListener('change', e => { dr.manualDroneSpawn = e.target.checked; this._commitChange(); });
      panel.querySelector('#te-dr-seq').addEventListener('change', e => { dr.sequentialDroneSpawn = e.target.checked; this._commitChange(); });
      panel.querySelector('#te-dr-passive').addEventListener('change', e => { dr.passiveDroneRespawn = e.target.checked; this._commitChange(); });
      panel.querySelector('#te-dr-clear').addEventListener('change', e => { dr.clearDronesOnUpgrade = e.target.checked; this._commitChange(); });
      const bindOptNum = (sel, key, min, max, isInt = true) => {
        const el = panel.querySelector(sel);
        if (!el) return;
        el.addEventListener('change', () => {
          const raw = el.value.trim();
          dr[key] = raw === '' ? null : (isInt ? Math.round(clamp(raw, min, max)) : roundTo(clamp(raw, min, max), 2));
          this._commitChange();
        });
      };
      bindOptNum('#te-dr-starter', 'starterDroneCap', 0, 40, true);
      bindOptNum('#te-dr-base', 'baseMaxDrones', 0, 40, true);
      bindOptNum('#te-dr-per-rel', 'dronesPerReloadPoint', 0, 12, false);
    }

    panel.querySelectorAll('[data-necro]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-necro');
        if (!doc.necromancy || typeof doc.necromancy !== 'object' || Array.isArray(doc.necromancy)) {
          const prev = Array.isArray(doc.necromancy) ? doc.necromancy : [];
          doc.necromancy = {};
          for (const s of NECROMANCY_SHAPES) doc.necromancy[s.key] = prev.includes(s.key);
        }
        doc.necromancy[key] = !doc.necromancy[key];
        this._commitChange({ rerenderInspector: true });
      });
    });

    panel.querySelector('#te-invis-toggle').addEventListener('change', (e) => {
      doc.invisibility.enabled = e.target.checked;
      this._commitChange({ rerenderInspector: true });
    });
    if (doc.invisibility.enabled) {
      panel.querySelector('#te-invis-move-reveals').addEventListener('change', (e) => {
        doc.invisibility.movementReveals = e.target.checked;
        this._commitChange();
      });
      this._bindSlider(panel, 'te-invis-vanish', { min: 0.2, max: 10, onChange: v => { doc.invisibility.timeToVanish = v; } });
      this._bindSlider(panel, 'te-invis-dist', { min: 0, max: 600, decimals: 0, onChange: v => { doc.invisibility.revealDistance = v; } });
      this._bindSlider(panel, 'te-invis-hits', { min: 1, max: 10, decimals: 0, onChange: v => { doc.invisibility.hitsToReveal = v; } });
    }

    panel.querySelectorAll('[data-stat-key]').forEach(btn => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-stat-key');
        const val = Number(btn.getAttribute('data-stat-val'));
        doc.maxStatCaps[key] = clamp(val, 0, 12);
        this._commitChange({ rerenderInspector: true });
      });
    });
    panel.querySelector('#te-stat-max-all').addEventListener('click', () => {
      for (const s of STAT_CAP_KEYS) doc.maxStatCaps[s.key] = 12;
      this._commitChange({ rerenderInspector: true });
    });
    panel.querySelector('#te-stat-lock-all').addEventListener('click', () => {
      for (const s of STAT_CAP_KEYS) doc.maxStatCaps[s.key] = 0;
      this._commitChange({ rerenderInspector: true });
    });
  }

  // ---------- TANK BODY INSPECTOR ----------

  _applyOtherworldBlankChassis() {
    const doc = this.doc;
    if (!doc) return;
    doc.customModel = 'otherworld_blank';
    if (!doc.realTankPhysics || typeof doc.realTankPhysics !== 'object') {
      doc.realTankPhysics = createDefaultOtherworldPhysics('otherworld_blank');
    } else {
      if (!Number.isFinite(Number(doc.realTankPhysics.hullLengthScale))) doc.realTankPhysics.hullLengthScale = 1.0;
      if (!Number.isFinite(Number(doc.realTankPhysics.hullWidthScale))) doc.realTankPhysics.hullWidthScale = 1.0;
    }

    const layers = Array.isArray(doc.layers) ? doc.layers : [];
    const existingBarrels = layers.filter(l => l && l.kind === 'barrel' && !l.parentId);
    for (const l of layers) {
      if (l && l.kind === 'barrel') {
        l.isModelNativeBarrel = false;
        if (!l.parentId && (Number(l.zOrder) || 0) <= 0) {
          l.zOrder = 1;
        }
      }
    }

    if (existingBarrels.length === 0) {
      const defProjId = doc.projectiles?.[0]?.id || 'none';
      const br = createDefaultBarrel(1, defProjId);
      br.zOrder = 1;
      br.length = Math.round(Math.max(54, (Number(doc.body.size) || 50) * 1.45));
      br.widthBase = 0.52;
      br.widthTip = 0.44;
      layers.push(br);
    }

    const hasTurretCap = layers.some(
      l => l && l.kind === 'part' && l.partType !== 'orbit_shield' && (Number(l.zOrder) || 0) > 0 && /turret/i.test(l.name || '')
    );
    if (!hasTurretCap) {
      const maxBarrelZ = layers
        .filter(l => l && l.kind === 'barrel' && !l.parentId)
        .reduce((acc, l) => Math.max(acc, Number(l.zOrder) || 1), 1);
      const turretPart = createDefaultStandardTurretPart(doc.body.size);
      turretPart.zOrder = maxBarrelZ + 1;
      layers.push(turretPart);
    }
  }

  _renderBodyInspector(panel) {
    const body = this.doc.body;
    const isBlankOtherworld = this.doc.customModel === 'otherworld_blank';
    const isHistoricalOtherworld = Boolean(
      (this.doc.customModel && this.doc.customModel !== 'otherworld_blank') ||
      (!this.doc.customModel && this.doc.realTankPhysics)
    );
    const chassisMode = isBlankOtherworld
      ? 'otherworld_blank'
      : (isHistoricalOtherworld ? 'otherworld_model' : 'standard');
    const isOtherworld = chassisMode !== 'standard';
    const rtp = isOtherworld
      ? (this.doc.realTankPhysics || (this.doc.realTankPhysics = createDefaultOtherworldPhysics(this.doc.customModel || 'otherworld_blank')))
      : null;
    const isPoly = (body.sides || 0) >= 3;
    const shapeHint = isPoly ? (body.isStar ? 'star' : 'polygon') : 'circle';
    panel.innerHTML = `
      <div class="te-panel-header">
        <button type="button" class="te-back-btn" id="te-back-tank">&lsaquo;</button>
        <span class="te-panel-title">TANK BODY</span>
        <button type="button" class="te-collapse-btn" id="te-collapse-right">&rsaquo;</button>
      </div>
      <div class="te-inspector-scroll">
        <section class="te-section">
          <div class="te-field">
            ${this._renderLabelWithInfo('Chassis type', '', { forId: 'te-body-chassis-type' })}
            <select id="te-body-chassis-type" class="te-select">
              <option value="standard" ${chassisMode === 'standard' ? 'selected' : ''}>Standard Body</option>
              <option value="otherworld_blank" ${chassisMode === 'otherworld_blank' ? 'selected' : ''}>Otherworld Chassis</option>
              <option value="otherworld_model" ${chassisMode === 'otherworld_model' ? 'selected' : ''}>Otherworld Model (Preset)</option>
            </select>
          </div>
          ${chassisMode === 'otherworld_blank' ? `
            <div class="te-section-note">${(rtp.hideBlankBasePlate && rtp.hideBlankTracks) ? 'Editable Otherworld parts mode. Select any hull, fender, track, or turret part to sculpt it with the Shape Point Editor.' : 'Blank tracked Otherworld hull with a standard editable turret. Select the turret or any part to sculpt it with the Shape Point Editor.'}</div>
            <div class="te-field">
              <label class="te-toggle-row">
                ${this._renderLabelWithInfo('Show blank hull base plate', '', { cls: '' })}
                <input type="checkbox" id="te-ow-show-base" class="te-switch" ${!rtp.hideBlankBasePlate ? 'checked' : ''} />
              </label>
            </div>
            <div class="te-field">
              <label class="te-toggle-row">
                ${this._renderLabelWithInfo('Show animated tracks', '', { cls: '' })}
                <input type="checkbox" id="te-ow-show-tracks" class="te-switch" ${!rtp.hideBlankTracks ? 'checked' : ''} />
              </label>
            </div>
            ${(!rtp.hideBlankBasePlate || !rtp.hideBlankTracks) ? `
              ${this._renderSliderRow({ id: 'te-ow-hlen', label: 'Hull length', value: rtp.hullLengthScale ?? 1.0, min: 0.65, max: 1.8, step: 0.05, unit: 'x' })}
              ${this._renderSliderRow({ id: 'te-ow-hwdt', label: 'Hull width', value: rtp.hullWidthScale ?? 1.0, min: 0.65, max: 1.8, step: 0.05, unit: 'x' })}
            ` : ''}
            <div class="te-field te-mt-6">
              ${this._renderLabelWithInfo('Load editable parts from Otherworld tank', '', { forId: 'te-ow-import-preset' })}
              <select id="te-ow-import-preset" class="te-select">
                ${OTHERWORLD_MODEL_OPTIONS.map(opt => `<option value="${escHtml(opt.key)}" ${(rtp.sourceModel || 'vickers') === opt.key ? 'selected' : ''}>${escHtml(opt.label)}</option>`).join('')}
              </select>
              <button type="button" class="te-btn te-btn-xs te-full-btn te-mt-6" id="te-ow-load-parts">Replace Hull with Editable Parts</button>
            </div>
          ` : ''}
          ${chassisMode === 'otherworld_model' ? `
            <div class="te-field">
              ${this._renderLabelWithInfo('Historical hull preset', '', { forId: 'te-ow-model' })}
              <select id="te-ow-model" class="te-select">
                ${OTHERWORLD_MODEL_OPTIONS.map(opt => `<option value="${escHtml(opt.key)}" ${(this.doc.customModel || 'tiger') === opt.key ? 'selected' : ''}>${escHtml(opt.label)}</option>`).join('')}
              </select>
            </div>
            <button type="button" class="te-btn te-btn-xs te-full-btn te-mt-6" id="te-ow-convert-blank">Convert to Editable Body Parts</button>
          ` : ''}
          ${!isOtherworld ? `
            ${this._renderSliderRow({ id: 'te-body-sides', label: `Body sides (${shapeHint})`, value: body.sides, min: 0, max: 16, step: 1, decimals: 0 })}
            ${isPoly ? `
              <div class="te-field">
                <label class="te-toggle-row">
                  ${this._renderLabelWithInfo('Drawn as a star', '', { cls: '' })}
                  <input type="checkbox" id="te-body-star" class="te-switch" ${body.isStar ? 'checked' : ''} />
                </label>
              </div>
            ` : ''}
          ` : ''}
          ${this._renderSliderRow({ id: 'te-body-rot', label: 'Angle', value: body.rotation, min: -180, max: 180, step: 1, unit: '°', decimals: 0 })}
          ${this._renderSliderRow({ id: 'te-body-size', label: 'Body size', value: body.size, min: 20, max: 150, step: 1, decimals: 0 })}
          ${this._renderColorPickerBlock({
            prefix: 'body',
            sameAsBody: body.useTeamColor,
            useTeamColor: true,
            teamLabel: 'Team / equipped skin color',
            color: body.color
          })}
          ${this.doc.bodyEmblem ? `
            <div class="te-field">
              <div class="te-field-row">
                <span class="te-label">Body emblem (${escHtml(this.doc.bodyEmblem.type || 'custom')})</span>
                <button type="button" class="te-btn te-btn-xs" id="te-body-clear-emblem">Clear</button>
              </div>
            </div>
          ` : ''}
        </section>
        ${isOtherworld && rtp ? `
          <section class="te-section">
            <div class="te-section-title">OTHERWORLD DRIVE PHYSICS</div>
            ${this._renderSliderRow({ id: 'te-ow-hturn', label: 'Hull turn speed', value: rtp.hullTurnSpeed ?? 1.85, min: 0.4, max: 6.0, step: 0.05, unit: ' rad/s' })}
            ${this._renderSliderRow({ id: 'te-ow-tturn', label: 'Turret traverse', value: rtp.turretTurnSpeed ?? 2.35, min: 0.2, max: 8.0, step: 0.05, unit: ' rad/s' })}
            ${this._renderSliderRow({ id: 'te-ow-rev', label: 'Reverse speed', value: rtp.reverseSpeedMult ?? 0.48, min: 0.1, max: 1.0, step: 0.02, unit: 'x' })}
            <div class="te-field">
              <label class="te-toggle-row">
                ${this._renderLabelWithInfo('Casemate (fixed gun arc)', '', { cls: '' })}
                <input type="checkbox" id="te-ow-fixed" class="te-switch" ${rtp.fixedTurretToHull ? 'checked' : ''} />
              </label>
            </div>
            ${rtp.fixedTurretToHull ? this._renderSliderRow({ id: 'te-ow-arc', label: 'Gun traverse limit', value: rtp.gunTraverseLimitDeg ?? 14, min: 0, max: 60, step: 1, unit: '°', decimals: 0 }) : ''}
          </section>
        ` : ''}
      </div>
    `;

    panel.querySelector('#te-back-tank').addEventListener('click', () => this.selectItem('tank'));

    const chassisSel = panel.querySelector('#te-body-chassis-type');
    chassisSel.addEventListener('change', (e) => {
      const next = e.target.value;
      if (next === 'standard') {
        this.doc.customModel = null;
        this.doc.realTankPhysics = null;
        for (const l of (this.doc.layers || [])) {
          if (l && l.kind === 'barrel') l.isModelNativeBarrel = false;
        }
      } else if (next === 'otherworld_blank') {
        this._applyOtherworldBlankChassis();
      } else if (next === 'otherworld_model') {
        if (!this.doc.customModel || this.doc.customModel === 'otherworld_blank') {
          this.doc.customModel = 'tiger';
        }
        if (!this.doc.realTankPhysics || typeof this.doc.realTankPhysics !== 'object') {
          this.doc.realTankPhysics = createDefaultOtherworldPhysics(this.doc.customModel);
        }
      }
      this._commitChange({ rerenderLayers: true, rerenderInspector: true });
    });

    const owModelSel = panel.querySelector('#te-ow-model');
    if (owModelSel) {
      owModelSel.addEventListener('change', (e) => {
        this.doc.customModel = e.target.value;
        this._commitChange({ rerenderInspector: true });
      });
    }
    const convertBtn = panel.querySelector('#te-ow-convert-blank');
    if (convertBtn) {
      convertBtn.addEventListener('click', () => {
        convertDocToEditableOtherworldParts(this.doc, this.doc.customModel);
        this._collapseAutoGroups();
        this._commitChange({ rerenderLayers: true, rerenderInspector: true });
      });
    }
    const loadPartsBtn = panel.querySelector('#te-ow-load-parts');
    if (loadPartsBtn) {
      loadPartsBtn.addEventListener('click', () => {
        const presetSel = panel.querySelector('#te-ow-import-preset');
        const targetKey = presetSel ? presetSel.value : (rtp?.sourceModel || 'vickers');
        convertDocToEditableOtherworldParts(this.doc, targetKey);
        this._collapseAutoGroups();
        this._commitChange({ rerenderLayers: true, rerenderInspector: true });
      });
    }

    if (chassisMode === 'otherworld_blank' && rtp) {
      const showBaseCb = panel.querySelector('#te-ow-show-base');
      if (showBaseCb) {
        showBaseCb.addEventListener('change', (e) => {
          rtp.hideBlankBasePlate = !e.target.checked;
          this._commitChange({ rerenderInspector: true });
        });
      }
      const showTracksCb = panel.querySelector('#te-ow-show-tracks');
      if (showTracksCb) {
        showTracksCb.addEventListener('change', (e) => {
          rtp.hideBlankTracks = !e.target.checked;
          this._commitChange({ rerenderInspector: true });
        });
      }
      if (!rtp.hideBlankBasePlate || !rtp.hideBlankTracks) {
        this._bindSlider(panel, 'te-ow-hlen', { min: 0.65, max: 1.8, onChange: v => { rtp.hullLengthScale = v; } });
        this._bindSlider(panel, 'te-ow-hwdt', { min: 0.65, max: 1.8, onChange: v => { rtp.hullWidthScale = v; } });
      }
    }
    if (isOtherworld && rtp) {
      this._bindSlider(panel, 'te-ow-hturn', { min: 0.4, max: 6.0, onChange: v => { rtp.hullTurnSpeed = v; } });
      this._bindSlider(panel, 'te-ow-tturn', { min: 0.2, max: 8.0, onChange: v => { rtp.turretTurnSpeed = v; } });
      this._bindSlider(panel, 'te-ow-rev', { min: 0.1, max: 1.0, onChange: v => { rtp.reverseSpeedMult = v; } });
      const fixedCb = panel.querySelector('#te-ow-fixed');
      if (fixedCb) {
        fixedCb.addEventListener('change', (e) => {
          rtp.fixedTurretToHull = e.target.checked;
          if (rtp.fixedTurretToHull && !Number.isFinite(Number(rtp.gunTraverseLimitDeg))) {
            rtp.gunTraverseLimitDeg = 14;
          }
          this._commitChange({ rerenderInspector: true });
        });
      }
      if (rtp.fixedTurretToHull) {
        this._bindSlider(panel, 'te-ow-arc', { min: 0, max: 60, decimals: 0, onChange: v => { rtp.gunTraverseLimitDeg = v; } });
      }
    }

    if (!isOtherworld) {
      this._bindSlider(panel, 'te-body-sides', {
        min: 0, max: 16, decimals: 0,
        onChange: (v) => {
          const prevPoly = (body.sides || 0) >= 3;
          body.sides = (v === 1 || v === 2) ? 3 : v;
          if (body.sides < 3) body.isStar = false;
          const nextPoly = (body.sides || 0) >= 3;
          if (prevPoly !== nextPoly) {
            this._renderRightPanel();
          }
        }
      });
      const starCb = panel.querySelector('#te-body-star');
      if (starCb) {
        starCb.addEventListener('change', (e) => {
          body.isStar = e.target.checked;
          this._commitChange({ rerenderInspector: true });
        });
      }
    }
    this._bindSlider(panel, 'te-body-size', { min: 20, max: 150, decimals: 0, onChange: v => { body.size = v; } });
    this._bindSlider(panel, 'te-body-rot', { min: -180, max: 180, decimals: 0, onChange: v => { body.rotation = v; body.angle = v; } });
    this._bindColorPickerBlock(panel, 'body', {
      getSame: () => body.useTeamColor,
      setSame: (v) => { body.useTeamColor = v; body.teamColor = v; },
      getColor: () => body.color,
      setColor: (c) => { body.color = c; }
    });
    const clearEmblemBtn = panel.querySelector('#te-body-clear-emblem');
    if (clearEmblemBtn) {
      clearEmblemBtn.addEventListener('click', () => {
        this.doc.bodyEmblem = null;
        this._commitChange({ rerenderInspector: true });
      });
    }
  }

  // ---------- BARREL INSPECTOR ----------

  _renderBarrelInspector(panel, barrel) {
    const doc = this.doc;
    const activeProj = this._getActiveProjectile();
    const layers = this._getActiveLayers();
    const parentTurret = barrel.parentId ? layers.find(l => l.id === barrel.parentId && l.kind === 'turret') : null;
    const fp = computeTankFirepower(doc);
    const spsPct = Math.min(100, (fp.shotsPerSec / FIREPOWER_LIMIT_PER_SEC) * 100);
    const airPct = Math.min(100, (fp.inAir / FIREPOWER_LIMIT_IN_AIR) * 100);
    const hasCustomPts = Array.isArray(barrel.customVertices) && barrel.customVertices.length >= 3;
    const isHistoricalModel = !activeProj && Boolean((doc.customModel && doc.customModel !== 'otherworld_blank') || (!doc.customModel && doc.realTankPhysics));
    const firesProjectile = barrel.fires && barrel.fires !== 'none' && barrel.fires !== 'raised_shapes';
    const selectableProjs = (doc.projectiles || []).filter(p => !activeProj || p.id !== activeProj.id);

    panel.innerHTML = `
      <div class="te-panel-header">
        <button type="button" class="te-back-btn" id="te-back-root">&lsaquo;</button>
        <span class="te-panel-title">${escHtml((barrel.name || 'BARREL').toUpperCase())}</span>
        <button type="button" class="te-collapse-btn" id="te-collapse-right">&rsaquo;</button>
      </div>
      <div class="te-inspector-scroll">
        ${parentTurret ? `
          <section class="te-section">
            <button type="button" class="te-back-tank-btn" id="te-jump-parent-turret" style="margin:0;">
              &lsaquo; Part of ${escHtml(parentTurret.name || 'Auto Turret')}
            </button>
          </section>
        ` : ''}
        <section class="te-section">
          <div class="te-field">
            ${this._renderLabelWithInfo('Name', '', { forId: 'te-br-name' })}
            <input type="text" id="te-br-name" class="te-text-input" value="${escHtml(barrel.name || '')}" maxlength="32" />
          </div>
          ${isHistoricalModel ? `
            <div class="te-field">
              <label class="te-toggle-row">
                ${this._renderLabelWithInfo('Use preset model barrel (hide custom shape)', '', { cls: '' })}
                <input type="checkbox" id="te-br-native-model" class="te-switch" ${barrel.isModelNativeBarrel ? 'checked' : ''} />
              </label>
            </div>
          ` : ''}
          ${this._renderSliderRow({ id: 'te-br-angle', label: 'Angle', value: barrel.angle, min: -180, max: 180, step: 1, unit: '°', decimals: 1 })}
          ${this._renderSliderRow({ id: 'te-br-offset', label: 'Offset (Y Pos)', value: barrel.offset, min: -150, max: 150, step: 1, decimals: 1 })}
          <div class="te-field">
            <div class="te-field-row">
              ${this._renderLabelWithInfo('Pivot (X / Y)', '', { cls: 'te-label' })}
              <button type="button" class="te-btn te-btn-xs" id="te-br-center-pivot">Centre pivot</button>
            </div>
            <div class="te-two-col">
              <input type="number" id="te-br-piv-x" class="te-num-input" value="${roundTo(barrel.pivotX, 1)}" step="1" title="Pivot X" />
              <input type="number" id="te-br-piv-y" class="te-num-input" value="${roundTo(barrel.pivotY, 1)}" step="1" title="Pivot Y" />
            </div>
          </div>
          ${this._renderSliderRow({ id: 'te-br-len', label: 'Length', value: barrel.length, min: 10, max: 260, step: 1, decimals: 1 })}
          ${this._renderSliderRow({ id: 'te-br-wb', label: 'Width at base', value: barrel.widthBase, min: 0.15, max: 4.5, step: 0.05, unit: 'x' })}
          ${this._renderSliderRow({ id: 'te-br-wt', label: 'Width at tip', value: barrel.widthTip, min: 0.15, max: 4.5, step: 0.05, unit: 'x' })}
          ${this._renderSliderRow({ id: 'te-br-gap', label: 'Gap (X Pos)', value: barrel.gap, min: -150, max: 150, step: 1, decimals: 1 })}

          <div class="te-point-editor-box">
            <div class="te-field-row">
              <span class="te-label">Barrel Shape Point Editor</span>
              <button type="button" class="te-btn te-btn-xs ${this.pointEditMode ? 'is-active' : ''}" id="te-br-point-mode">
                ${this.pointEditMode ? 'Done Editing Points' : 'Edit Points'}
              </button>
            </div>
            ${this.pointEditMode || hasCustomPts ? `
              <div class="te-point-hint">
                ${this.pointEditMode ? 'Drag vertex dots on canvas · Click + midpoints to add · Right-click a vertex to remove.' : 'Custom polygon shape active.'}
              </div>
              <button type="button" class="te-btn te-btn-xs te-full-btn" id="te-br-reset-pts">Reset to Standard Barrel</button>
            ` : ''}
          </div>
        </section>

        <section class="te-section">
          ${this._renderColorPickerBlock({
            prefix: 'barrel',
            sameAsBody: barrel.sameColorAsBody,
            teamLabel: 'Same color as the body',
            color: barrel.color
          })}
        </section>

        <section class="te-section">
          <div class="te-field">
            ${this._renderLabelWithInfo('Fires', '', { forId: 'te-br-fires' })}
            <div class="te-inline-add">
              <select id="te-br-fires" class="te-select">
                <option value="none" ${barrel.fires === 'none' ? 'selected' : ''}>Nothing (just for looks)</option>
                ${!activeProj && !parentTurret ? `<option value="raised_shapes" ${barrel.fires === 'raised_shapes' ? 'selected' : ''}>Raised shapes (necromancy)</option>` : ''}
                ${selectableProjs.map(p => `<option value="${escHtml(p.id)}" ${barrel.fires === p.id ? 'selected' : ''}>${escHtml(p.name)} (${escHtml(p.kind)})</option>`).join('')}
              </select>
              ${firesProjectile ? `<button type="button" class="te-btn te-btn-sm" id="te-br-edit-proj">Edit</button>` : ''}
            </div>
            <div class="te-add-row te-mt-6">
              <button type="button" class="te-add-btn" data-br-new-proj="bullet">+ Bullet</button>
              <button type="button" class="te-add-btn" data-br-new-proj="drone">+ Drone</button>
              <button type="button" class="te-add-btn" data-br-new-proj="trap">+ Trap</button>
            </div>
          </div>
        </section>

        ${!activeProj && barrel.fires !== 'none' ? (() => {
          const firedProj = (doc.projectiles || []).find(p => p.id === barrel.fires);
          const isDroneBarrel = barrel.fires === 'raised_shapes' || firedProj?.kind === 'drone';
          const cannon = barrel.cannon || (barrel.cannon = createDefaultBarrelCannon(3));
          const mech = barrel.mechanics || (barrel.mechanics = createDefaultBarrelMechanics());
          const cType = cannon.type || WEAPON_TYPE.READY_RACK;
          const cInfo = CANNON_SYSTEM_TYPES.find(t => t.key === cType) || CANNON_SYSTEM_TYPES[0];
          const hasFixedRefill = cannon.refillSec !== null && cannon.refillSec !== undefined;
          return `
            <section class="te-section">
              <button type="button" class="te-accordion-btn" id="te-br-cannon-toggle">
                <span>CANNON SYSTEM (${escHtml(isDroneBarrel ? 'DRONE SPAWNER' : cType.replace('_', ' '))})</span>
                <span>${this.cannonSystemOpen ? '▾' : '▸'}</span>
              </button>
              ${this.cannonSystemOpen ? `
                <div class="te-accordion-body">
                  ${isDroneBarrel ? `
                    <div class="te-section-note">Drone spawner barrel. Adjust drone count on the projectile or override per-barrel spawner rules below.</div>
                    <div class="te-field">
                      <label class="te-toggle-row">
                        ${this._renderLabelWithInfo('Satellite spawner (Whirlwind)', '', { cls: '' })}
                        <input type="checkbox" id="te-mc-sat" class="te-switch" ${mech.isSatellite ? 'checked' : ''} />
                      </label>
                    </div>
                    <div class="te-field">
                      <label class="te-toggle-row">
                        ${this._renderLabelWithInfo('Manual drone spawn', '', { cls: '' })}
                        <input type="checkbox" id="te-mc-mdrone" class="te-switch" ${mech.manualDroneSpawn ? 'checked' : ''} />
                      </label>
                    </div>
                    <div class="te-field">
                      <div class="te-field-row">
                        ${this._renderLabelWithInfo('Max drones for barrel', '', { forId: 'te-mc-maxdt' })}
                        <input type="number" id="te-mc-maxdt" class="te-num-input" value="${mech.maxDronesForType ?? ''}" min="1" max="40" step="1" placeholder="auto" />
                      </div>
                    </div>
                  ` : `
                    <div class="te-field">
                      ${this._renderLabelWithInfo('Cannon type', '', { forId: 'te-cn-type' })}
                      <select id="te-cn-type" class="te-select">
                        ${CANNON_SYSTEM_TYPES.map(t => `<option value="${escHtml(t.key)}" ${cType === t.key ? 'selected' : ''}>${escHtml(t.label)}</option>`).join('')}
                      </select>
                      <div class="te-section-note">${escHtml(cInfo.desc)}</div>
                    </div>

                    ${cType === WEAPON_TYPE.READY_RACK ? `
                      ${this._renderSliderRow({ id: 'te-cn-rack', label: 'Bullets in barrel (Max rack)', value: cannon.maxRack ?? 3, min: 1, max: 30, step: 1, decimals: 0 })}
                      ${this._renderSliderRow({ id: 'te-cn-refill', label: 'Rack refill speed', value: cannon.refillSpeed ?? 1.35, min: 0.2, max: 6, step: 0.05, unit: 'x' })}
                      <div class="te-field">
                        <label class="te-toggle-row">
                          ${this._renderLabelWithInfo('Fixed refill time (sec)', '', { cls: '' })}
                          <input type="checkbox" id="te-cn-fixed-refill" class="te-switch" ${hasFixedRefill ? 'checked' : ''} />
                        </label>
                      </div>
                      ${hasFixedRefill ? `
                        ${this._renderSliderRow({ id: 'te-cn-refill-sec', label: 'Refill time', value: cannon.refillSec ?? 2.0, min: 0.1, max: 15, step: 0.1, unit: 's' })}
                        ${this._renderSliderRow({ id: 'te-cn-min-refill', label: 'Min refill time (max reload)', value: cannon.minRefillSec ?? Math.max(0.1, roundTo((cannon.refillSec ?? 2.0) * 0.5, 2)), min: 0.05, max: 10, step: 0.05, unit: 's' })}
                      ` : ''}
                    ` : ''}

                    ${cType === WEAPON_TYPE.THERMAL ? `
                      ${this._renderSliderRow({ id: 'te-cn-heat', label: 'Heat per shot', value: cannon.heatPerShot ?? 5, min: 0.5, max: 50, step: 0.5 })}
                      ${this._renderSliderRow({ id: 'te-cn-cool', label: 'Cooling rate', value: cannon.coolRate ?? 16, min: 2, max: 80, step: 1, unit: '/s', decimals: 0 })}
                      ${this._renderSliderRow({ id: 'te-cn-lock', label: 'Overheat lockout', value: cannon.overheatLockoutTime ?? 2.0, min: 0.2, max: 8, step: 0.1, unit: 's' })}
                      <div class="te-section-note">Capacity: ~${Math.max(1, Math.floor(100 / Math.max(0.25, cannon.heatPerShot || 5)))} shots before overheat (100 heat max).</div>
                    ` : ''}

                    ${cType === WEAPON_TYPE.COOLDOWN ? `
                      <div class="te-section-note">Direct breech reload. Fires 1 shot per reload cycle with no ready rack or heat bar. Adjust Reload under Bullet Stats.</div>
                    ` : ''}

                    ${cType === WEAPON_TYPE.ENERGY ? `
                      ${this._renderSliderRow({ id: 'te-cn-emax', label: 'Max energy', value: cannon.maxEnergy ?? 100, min: 20, max: 300, step: 5, decimals: 0 })}
                      ${this._renderSliderRow({ id: 'te-cn-ecost', label: 'Energy per shot', value: cannon.costPerShot ?? 50, min: 1, max: 250, step: 1, decimals: 0 })}
                      ${this._renderSliderRow({ id: 'te-cn-erech', label: 'Recharge rate', value: cannon.rechargeRate ?? 7.5, min: 1, max: 80, step: 0.5, unit: '/s' })}
                      ${this._renderSliderRow({ id: 'te-cn-edelay', label: 'Recharge delay', value: cannon.rechargeDelaySec ?? 1.6, min: 0, max: 8, step: 0.1, unit: 's' })}
                      <div class="te-section-note">Capacity: ~${Math.max(1, Math.floor((cannon.maxEnergy || 100) / Math.max(1, cannon.costPerShot || 50)))} shots per full bar.</div>
                      <div class="te-field">
                        <label class="te-toggle-row">
                          ${this._renderLabelWithInfo('Hold-to-charge shot (Tesla)', '', { cls: '' })}
                          <input type="checkbox" id="te-cn-charge" class="te-switch" ${cannon.chargeWeapon ? 'checked' : ''} />
                        </label>
                      </div>
                      ${cannon.chargeWeapon ? `
                        ${this._renderSliderRow({ id: 'te-cn-cdur', label: 'Charge duration', value: cannon.chargeDurationSec ?? 2.35, min: 0.3, max: 6, step: 0.05, unit: 's' })}
                        ${this._renderSliderRow({ id: 'te-cn-cminc', label: 'Min charge cost ratio', value: cannon.minChargeCostRatio ?? 0.1, min: 0.05, max: 1, step: 0.05 })}
                        ${this._renderSliderRow({ id: 'te-cn-cdmg', label: 'Max charge damage', value: cannon.chargeScale?.maxDamageMult ?? 2.4, min: 0.5, max: 6, step: 0.1, unit: 'x' })}
                        ${this._renderSliderRow({ id: 'te-cn-cpen', label: 'Max charge pen', value: cannon.chargeScale?.maxPenMult ?? 2.2, min: 0.5, max: 6, step: 0.1, unit: 'x' })}
                        ${this._renderSliderRow({ id: 'te-cn-cspd', label: 'Max charge speed', value: cannon.chargeScale?.maxSpeedMult ?? 1.55, min: 0.5, max: 4, step: 0.05, unit: 'x' })}
                        ${this._renderSliderRow({ id: 'te-cn-csz', label: 'Max charge size', value: cannon.chargeScale?.maxSizeMult ?? 1.5, min: 0.5, max: 3, step: 0.05, unit: 'x' })}
                      ` : ''}
                    ` : ''}
                  `}
                </div>
              ` : ''}
            </section>
          `;
        })() : ''}

        <section class="te-section">
          <button type="button" class="te-accordion-btn" id="te-br-stats-toggle">
            <span>BULLET STATS (1x base)</span>
            <span>${this.bulletStatsOpen ? '▾' : '▸'}</span>
          </button>
          ${this.bulletStatsOpen ? `
            <div class="te-accordion-body">
              ${this._renderSliderRow({ id: 'te-bs-dmg', label: 'Damage', value: barrel.stats.damage, min: 0.1, max: 6, step: 0.05, unit: 'x' })}
              ${this._renderSliderRow({ id: 'te-bs-pen', label: 'Penetration', value: barrel.stats.penetration, min: 0.1, max: 6, step: 0.05, unit: 'x' })}
              ${this._renderSliderRow({ id: 'te-bs-spd', label: 'Bullet speed', value: barrel.stats.bulletSpeed, min: 0.2, max: 4, step: 0.05, unit: 'x' })}
              ${this._renderSliderRow({ id: 'te-bs-sz', label: 'Bullet size', value: barrel.stats.bulletSize, min: 0.2, max: 3, step: 0.05, unit: 'x' })}
              ${this._renderSliderRow({ id: 'te-bs-rel', label: 'Reload', value: barrel.stats.reload, min: 0.1, max: 5, step: 0.05, unit: 'x' })}
              ${this._renderSliderRow({ id: 'te-bs-spr', label: 'Spread', value: barrel.stats.spread, min: 0, max: 45, step: 0.5, unit: '°', decimals: 1 })}
              ${this._renderSliderRow({ id: 'te-bs-rec', label: 'Recoil', value: barrel.stats.recoil, min: 0, max: 5, step: 0.1, unit: 'x' })}
              ${this._renderSliderRow({ id: 'te-bs-kb', label: 'Knockback', value: barrel.stats.knockback, min: 0, max: 4, step: 0.1, unit: 'x' })}
              ${this._renderSliderRow({ id: 'te-bs-lspd', label: 'Launch speed', value: barrel.stats.launchSpeed, min: 0.2, max: 3, step: 0.05, unit: 'x' })}
              ${this._renderSliderRow({ id: 'te-bs-cnt', label: 'Bullets per shot', value: barrel.stats.bulletsPerShot, min: 1, max: 16, step: 1, decimals: 0 })}
              ${this._renderSliderRow({ id: 'te-bs-life', label: 'Lifetime', value: barrel.stats.lifetime, min: 0.2, max: 15, step: 0.1, unit: 'x' })}

              ${!activeProj ? `
                <div class="te-firepower-box ${fp.capped ? 'is-capped' : ''}" id="te-fp-box">
                  <div class="te-fp-head">
                    <span>Firepower Limiter</span>
                    <span id="te-fp-val">${fp.shotsPerSec} / ${FIREPOWER_LIMIT_PER_SEC} s · ${fp.inAir} / ${FIREPOWER_LIMIT_IN_AIR} air</span>
                  </div>
                  <div class="te-fp-bar"><div class="te-fp-fill" id="te-fp-fill" style="width:${Math.max(spsPct, airPct).toFixed(1)}%"></div></div>
                  <div class="te-fp-note">Affected by Reload, Bullets per shot, and Lifetime${fp.capped ? ' — Fire rate auto-scaled to cap' : ''}</div>
                </div>
              ` : ''}
            </div>
          ` : ''}
        </section>

        ${!activeProj ? (() => {
          const mech = barrel.mechanics || (barrel.mechanics = createDefaultBarrelMechanics());
          const activeMechCount = [
            mech.isHealing, mech.hidden, mech.drawAboveTank, mech.mountOnHull,
            mech.muzzleFlash?.enabled,
            (mech.bulletSpeedJitter || 0) > 0, mech.rotaryIndex !== null, mech.rotaryDrum,
            mech.wave?.enabled, mech.boomerang?.enabled, mech.chainBounce?.enabled,
            mech.setTrap?.enabled, mech.mergeTraps?.enabled,
            Boolean(mech.missileProfile), Boolean(mech.pelletGroups),
            Boolean(mech.bulletCenterProp)
          ].filter(Boolean).length;
          return `
            <section class="te-section">
              <button type="button" class="te-accordion-btn" id="te-br-mech-toggle">
                <span>SPECIAL BARREL MECHANICS${activeMechCount ? ` (${activeMechCount})` : ''}</span>
                <span>${this.barrelMechanicsOpen ? '▾' : '▸'}</span>
              </button>
              ${this.barrelMechanicsOpen ? `
                <div class="te-accordion-body">
                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Healing shots (Healer)', '', { cls: '' })}
                      <input type="checkbox" id="te-mc-heal" class="te-switch" ${mech.isHealing ? 'checked' : ''} />
                    </label>
                  </div>
                  ${this._renderSliderRow({ id: 'te-mc-jitter', label: 'Bullet speed jitter', value: mech.bulletSpeedJitter ?? 0, min: 0, max: 0.6, step: 0.02 })}
                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Hidden barrel (invisible spawner)', '', { cls: '' })}
                      <input type="checkbox" id="te-mc-hidden" class="te-switch" ${mech.hidden ? 'checked' : ''} />
                    </label>
                  </div>
                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Draw above tank body', '', { cls: '' })}
                      <input type="checkbox" id="te-mc-above" class="te-switch" ${mech.drawAboveTank ? 'checked' : ''} />
                    </label>
                  </div>
                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Mount on hull', '', { cls: '' })}
                      <input type="checkbox" id="te-mc-hull" class="te-switch" ${mech.mountOnHull ? 'checked' : ''} />
                    </label>
                  </div>

                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Muzzle flash', '', { cls: '' })}
                      <input type="checkbox" id="te-mc-mflash" class="te-switch" ${mech.muzzleFlash?.enabled ? 'checked' : ''} />
                    </label>
                  </div>
                  ${mech.muzzleFlash?.enabled ? `
                    <div class="te-field">
                      ${this._renderLabelWithInfo('Flash style', '', { forId: 'te-mc-mf-kind' })}
                      <select id="te-mc-mf-kind" class="te-select">
                        <option value="cannon" ${(mech.muzzleFlash.kind || 'cannon') === 'cannon' ? 'selected' : ''}>Heavy cannon</option>
                        <option value="bowCannon" ${mech.muzzleFlash.kind === 'bowCannon' ? 'selected' : ''}>Autocannon</option>
                        <option value="mg" ${mech.muzzleFlash.kind === 'mg' ? 'selected' : ''}>Machine gun</option>
                      </select>
                    </div>
                    <div class="te-field">
                      <label class="te-toggle-row">
                        ${this._renderLabelWithInfo('Muzzle-brake side vents', '', { cls: '' })}
                        <input type="checkbox" id="te-mc-mf-brake" class="te-switch" ${mech.muzzleFlash.muzzleBrake ? 'checked' : ''} />
                      </label>
                    </div>
                  ` : ''}

                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Wave / Sine motion (Desmos)', '', { cls: '' })}
                      <input type="checkbox" id="te-mc-wave" class="te-switch" ${mech.wave?.enabled ? 'checked' : ''} />
                    </label>
                  </div>
                  ${mech.wave?.enabled ? `
                    ${this._renderSliderRow({ id: 'te-mc-wv-min', label: 'Min wavelength', value: mech.wave.minWavelength ?? 110, min: 30, max: 800, step: 10, decimals: 0 })}
                    ${this._renderSliderRow({ id: 'te-mc-wv-max', label: 'Max wavelength', value: mech.wave.maxWavelength ?? 660, min: 60, max: 1500, step: 10, decimals: 0 })}
                    ${this._renderSliderRow({ id: 'te-mc-wv-amp', label: 'Amplitude ratio', value: mech.wave.amplitudeRatio ?? 0.16, min: 0.02, max: 0.6, step: 0.01 })}
                    <div class="te-field">
                      ${this._renderLabelWithInfo('Wave polarity', '', { forId: 'te-mc-wv-pol' })}
                      <select id="te-mc-wv-pol" class="te-select">
                        <option value="1" ${(mech.wave.defaultPolarity ?? 1) >= 0 ? 'selected' : ''}>Positive (+1)</option>
                        <option value="-1" ${(mech.wave.defaultPolarity ?? 1) < 0 ? 'selected' : ''}>Inverted (-1)</option>
                      </select>
                    </div>
                  ` : ''}

                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Boomerang shot (Boomer)', '', { cls: '' })}
                      <input type="checkbox" id="te-mc-boom" class="te-switch" ${mech.boomerang?.enabled ? 'checked' : ''} />
                    </label>
                  </div>
                  ${mech.boomerang?.enabled ? `
                    ${this._renderSliderRow({ id: 'te-mc-bm-rng', label: 'Max range', value: mech.boomerang.maxRange ?? 840, min: 150, max: 2000, step: 20, decimals: 0 })}
                    ${this._renderSliderRow({ id: 'te-mc-bm-minh', label: 'Min hover time', value: mech.boomerang.minHoverSec ?? 0.16, min: 0, max: 3, step: 0.04, unit: 's' })}
                    ${this._renderSliderRow({ id: 'te-mc-bm-maxh', label: 'Max hover time', value: mech.boomerang.maxHoverSec ?? 0.5, min: 0, max: 4, step: 0.05, unit: 's' })}
                  ` : ''}

                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Chain bounce (Tesla)', '', { cls: '' })}
                      <input type="checkbox" id="te-mc-chain" class="te-switch" ${mech.chainBounce?.enabled ? 'checked' : ''} />
                    </label>
                  </div>
                  ${mech.chainBounce?.enabled ? `
                    <div class="te-field">
                      <label class="te-toggle-row">
                        ${this._renderLabelWithInfo('Unlimited bounces', '', { cls: '' })}
                        <input type="checkbox" id="te-mc-cb-unlim" class="te-switch" ${mech.chainBounce.unlimitedBounces !== false ? 'checked' : ''} />
                      </label>
                    </div>
                    ${this._renderSliderRow({ id: 'te-mc-cb-maxr', label: 'Chain range', value: mech.chainBounce.maxRange ?? 540, min: 100, max: 1400, step: 20, decimals: 0 })}
                    ${this._renderSliderRow({ id: 'te-mc-cb-spd', label: 'Speed boost per bounce', value: mech.chainBounce.speedBoost ?? 1.16, min: 0.8, max: 2.5, step: 0.02, unit: 'x' })}
                    ${this._renderSliderRow({ id: 'te-mc-cb-dmg', label: 'Damage retain', value: mech.chainBounce.damageRetain ?? 0.94, min: 0.2, max: 1.2, step: 0.02, unit: 'x' })}
                    ${this._renderSliderRow({ id: 'te-mc-cb-pen', label: 'Pen drain mult', value: mech.chainBounce.penDrainMult ?? 0.22, min: 0.05, max: 2, step: 0.02, unit: 'x' })}
                  ` : ''}

                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Set trap / Builder block', '', { cls: '' })}
                      <input type="checkbox" id="te-mc-settrap" class="te-switch" ${mech.setTrap?.enabled ? 'checked' : ''} />
                    </label>
                  </div>
                  ${mech.setTrap?.enabled ? `
                    ${this._renderSliderRow({ id: 'te-mc-st-cling', label: 'Cling duration', value: mech.setTrap.clingDuration ?? 2.4, min: 0.2, max: 12, step: 0.1, unit: 's' })}
                    ${this._renderSliderRow({ id: 'te-mc-st-rng', label: 'Placement range', value: mech.setTrap.maxRange ?? 760, min: 120, max: 1600, step: 20, decimals: 0 })}
                    <div class="te-field">
                      <label class="te-toggle-row">
                        ${this._renderLabelWithInfo('Cursor anchor', '', { cls: '' })}
                        <input type="checkbox" id="te-mc-st-cur" class="te-switch" ${mech.setTrap.cursorAnchor ? 'checked' : ''} />
                      </label>
                    </div>
                  ` : ''}

                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Merging traps (Assembler)', '', { cls: '' })}
                      <input type="checkbox" id="te-mc-merge" class="te-switch" ${mech.mergeTraps?.enabled ? 'checked' : ''} />
                    </label>
                  </div>
                  ${mech.mergeTraps?.enabled ? `
                    ${this._renderSliderRow({ id: 'te-mc-mt-lvl', label: 'Max merge level', value: mech.mergeTraps.maxLevel ?? 10, min: 2, max: 25, step: 1, decimals: 0 })}
                    ${this._renderSliderRow({ id: 'te-mc-mt-rad', label: 'Radius growth', value: mech.mergeTraps.radiusGrowth ?? 0.72, min: 0.1, max: 2.5, step: 0.04 })}
                    ${this._renderSliderRow({ id: 'te-mc-mt-dmg', label: 'Damage growth', value: mech.mergeTraps.damageGrowth ?? 0.28, min: 0.05, max: 2, step: 0.04 })}
                  ` : ''}

                  <div class="te-field">
                    <div class="te-field-row">
                      ${this._renderLabelWithInfo('Rotary barrel index', '', { forId: 'te-mc-rotidx' })}
                      <input type="number" id="te-mc-rotidx" class="te-num-input" value="${mech.rotaryIndex ?? ''}" min="0" max="15" step="1" placeholder="none" />
                    </div>
                  </div>
                  <div class="te-field">
                    <label class="te-toggle-row">
                      ${this._renderLabelWithInfo('Rotary drum visual', '', { cls: '' })}
                      <input type="checkbox" id="te-mc-rotdrum" class="te-switch" ${mech.rotaryDrum ? 'checked' : ''} />
                    </label>
                  </div>

                  ${mech.missileProfile ? `
                    <div class="te-field">
                      <div class="te-field-row">
                        <span class="te-label">Missile thruster profile active</span>
                        <button type="button" class="te-btn te-btn-xs" id="te-mc-clear-missile">Clear</button>
                      </div>
                    </div>
                  ` : ''}
                  ${mech.pelletGroups ? `
                    <div class="te-field">
                      <div class="te-field-row">
                        <span class="te-label">Shotgun pellet groups (${mech.pelletGroups.length})</span>
                        <button type="button" class="te-btn te-btn-xs" id="te-mc-clear-pellets">Clear</button>
                      </div>
                    </div>
                  ` : ''}
                  ${mech.bulletCenterProp ? `
                    <div class="te-field">
                      <div class="te-field-row">
                        <span class="te-label">Bullet center prop active</span>
                        <button type="button" class="te-btn te-btn-xs" id="te-mc-clear-cprop">Clear</button>
                      </div>
                    </div>
                  ` : ''}
                </div>
              ` : ''}
            </section>
          `;
        })() : ''}

        <section class="te-section">
          ${this._renderSliderRow({ id: 'te-br-delay', label: 'Fire delay', value: barrel.stats?.fireDelay ?? 0, min: 0, max: 1, step: 0.05 })}
          ${activeProj ? `
            <div class="te-field">
              <label class="te-toggle-row">
                ${this._renderLabelWithInfo('Fires while flying', '', { cls: '' })}
                <input type="checkbox" id="te-br-always" class="te-switch" ${barrel.alwaysFire ? 'checked' : ''} />
              </label>
            </div>
            <div class="te-field">
              <label class="te-toggle-row">
                ${this._renderLabelWithInfo('Fires on burst (detonation)', '', { cls: '' })}
                <input type="checkbox" id="te-br-burst" class="te-switch" ${barrel.fireOnBurst !== false ? 'checked' : ''} />
              </label>
            </div>
          ` : `
            <div class="te-field">
              <label class="te-toggle-row">
                ${this._renderLabelWithInfo('Always fire', '', { cls: '' })}
                <input type="checkbox" id="te-br-always" class="te-switch" ${barrel.alwaysFire ? 'checked' : ''} />
              </label>
            </div>
            ${!parentTurret ? `
              <div class="te-field">
                <label class="te-toggle-row">
                  ${this._renderLabelWithInfo('Fires on right click instead', '', { cls: '' })}
                  <input type="checkbox" id="te-br-alt" class="te-switch" ${barrel.rightClickOnly ? 'checked' : ''} />
                </label>
              </div>
            ` : ''}
          `}
          <button type="button" class="te-btn te-btn-danger te-full-btn" id="te-br-delete">Delete barrel</button>
        </section>
      </div>
    `;

    panel.querySelector('#te-back-root').addEventListener('click', () => {
      if (activeProj) this.selectItem('projectile', activeProj.id);
      else this.selectItem('tank');
    });

    const jumpParentBtn = panel.querySelector('#te-jump-parent-turret');
    if (jumpParentBtn && parentTurret) {
      jumpParentBtn.addEventListener('click', () => this.selectItem('layer', parentTurret.id));
    }

    const nameEl = panel.querySelector('#te-br-name');
    nameEl.addEventListener('input', () => {
      barrel.name = nameEl.value.slice(0, 32);
      this._commitChange({ recordHistory: false, rerenderLayers: true });
    });
    nameEl.addEventListener('change', () => this._commitChange({ rerenderLayers: true }));

    const revealCustomBarrel = () => {
      if (barrel.isModelNativeBarrel) {
        barrel.isModelNativeBarrel = false;
        const cb = panel.querySelector('#te-br-native-model');
        if (cb) cb.checked = false;
      }
    };
    const nativeCb = panel.querySelector('#te-br-native-model');
    if (nativeCb) {
      nativeCb.addEventListener('change', (e) => {
        barrel.isModelNativeBarrel = e.target.checked;
        if (barrel.isModelNativeBarrel) this.pointEditMode = false;
        this._commitChange({ rerenderInspector: true });
      });
    }

    this._bindSlider(panel, 'te-br-angle', { min: -180, max: 180, decimals: 1, onChange: v => { barrel.angle = v; revealCustomBarrel(); } });
    this._bindSlider(panel, 'te-br-offset', { min: -150, max: 150, decimals: 1, onChange: v => { barrel.offset = v; revealCustomBarrel(); } });
    this._bindSlider(panel, 'te-br-len', { min: 10, max: 260, decimals: 1, onChange: v => {
      const prev = barrel.length;
      barrel.length = v;
      revealCustomBarrel();
      if (Array.isArray(barrel.customVertices) && barrel.customVertices.length >= 3) {
        barrel.customVertices = remapBarrelVertices(barrel.customVertices, prev, barrel.widthBase, barrel.widthTip, barrel.length, barrel.widthBase, barrel.widthTip);
      }
    } });
    this._bindSlider(panel, 'te-br-wb', { min: 0.15, max: 4.5, onChange: v => {
      const prev = barrel.widthBase;
      barrel.widthBase = v;
      revealCustomBarrel();
      if (Array.isArray(barrel.customVertices) && barrel.customVertices.length >= 3) {
        barrel.customVertices = remapBarrelVertices(barrel.customVertices, barrel.length, prev, barrel.widthTip, barrel.length, barrel.widthBase, barrel.widthTip);
      }
    } });
    this._bindSlider(panel, 'te-br-wt', { min: 0.15, max: 4.5, onChange: v => {
      const prev = barrel.widthTip;
      barrel.widthTip = v;
      revealCustomBarrel();
      if (Array.isArray(barrel.customVertices) && barrel.customVertices.length >= 3) {
        barrel.customVertices = remapBarrelVertices(barrel.customVertices, barrel.length, barrel.widthBase, prev, barrel.length, barrel.widthBase, barrel.widthTip);
      }
    } });
    this._bindSlider(panel, 'te-br-gap', { min: -150, max: 150, decimals: 1, onChange: v => { barrel.gap = v; revealCustomBarrel(); } });

    const pivX = panel.querySelector('#te-br-piv-x');
    const pivY = panel.querySelector('#te-br-piv-y');
    pivX.addEventListener('change', () => { barrel.pivotX = clamp(pivX.value, -150, 150); revealCustomBarrel(); this._commitChange(); });
    pivY.addEventListener('change', () => { barrel.pivotY = clamp(pivY.value, -150, 150); revealCustomBarrel(); this._commitChange(); });
    panel.querySelector('#te-br-center-pivot').addEventListener('click', () => {
      barrel.pivotX = 0;
      barrel.pivotY = 0;
      revealCustomBarrel();
      this._commitChange({ rerenderInspector: true });
    });

    panel.querySelector('#te-br-point-mode').addEventListener('click', () => {
      this.pointEditMode = !this.pointEditMode;
      if (this.pointEditMode) {
        revealCustomBarrel();
        if (!Array.isArray(barrel.customVertices) || barrel.customVertices.length < 3) {
          barrel.customVertices = getBarrelLocalPolygon(barrel);
          this._commitChange();
        }
      }
      this._renderRightPanel();
    });
    const resetPtsBtn = panel.querySelector('#te-br-reset-pts');
    if (resetPtsBtn) {
      resetPtsBtn.addEventListener('click', () => {
        barrel.customVertices = null;
        this.pointEditMode = false;
        this._commitChange({ rerenderInspector: true });
      });
    }

    this._bindColorPickerBlock(panel, 'barrel', {
      getSame: () => barrel.sameColorAsBody,
      setSame: v => { barrel.sameColorAsBody = v; revealCustomBarrel(); },
      getColor: () => barrel.color,
      setColor: c => { barrel.color = c; revealCustomBarrel(); }
    });

    panel.querySelector('#te-br-fires').addEventListener('change', (e) => {
      barrel.fires = e.target.value;
      this._commitChange({ rerenderLayers: true, rerenderInspector: true });
    });
    const editProjBtn = panel.querySelector('#te-br-edit-proj');
    if (editProjBtn) {
      editProjBtn.addEventListener('click', () => this._enterProjectileEditor(barrel.fires));
    }
    panel.querySelectorAll('[data-br-new-proj]').forEach(btn => {
      btn.addEventListener('click', () => {
        const created = this._addProjectile(btn.getAttribute('data-br-new-proj'), false);
        if (created) {
          barrel.fires = created.id;
          this._commitChange({ rerenderLayers: true, rerenderInspector: true });
        }
      });
    });

    const cannonToggleBtn = panel.querySelector('#te-br-cannon-toggle');
    if (cannonToggleBtn) {
      cannonToggleBtn.addEventListener('click', () => {
        this.cannonSystemOpen = !this.cannonSystemOpen;
        this._renderRightPanel();
      });
    }
    if (!activeProj && barrel.fires !== 'none' && this.cannonSystemOpen) {
      const cannon = barrel.cannon || (barrel.cannon = createDefaultBarrelCannon(3));
      const mech = barrel.mechanics || (barrel.mechanics = createDefaultBarrelMechanics());
      const cnTypeEl = panel.querySelector('#te-cn-type');
      if (cnTypeEl) {
        cnTypeEl.addEventListener('change', (e) => {
          cannon.type = e.target.value;
          this._commitChange({ rerenderInspector: true });
        });
      }
      if (cannon.type === WEAPON_TYPE.READY_RACK) {
        this._bindSlider(panel, 'te-cn-rack', { min: 1, max: 30, decimals: 0, onChange: v => { cannon.maxRack = Math.round(v); } });
        this._bindSlider(panel, 'te-cn-refill', { min: 0.2, max: 6, onChange: v => { cannon.refillSpeed = v; } });
        const fixedEl = panel.querySelector('#te-cn-fixed-refill');
        if (fixedEl) {
          fixedEl.addEventListener('change', (e) => {
            if (e.target.checked) {
              cannon.refillSec = cannon.refillSec ?? 2.0;
              cannon.minRefillSec = cannon.minRefillSec ?? 1.0;
            } else {
              cannon.refillSec = null;
              cannon.minRefillSec = null;
            }
            this._commitChange({ rerenderInspector: true });
          });
        }
        if (cannon.refillSec !== null && cannon.refillSec !== undefined) {
          this._bindSlider(panel, 'te-cn-refill-sec', { min: 0.1, max: 15, onChange: v => { cannon.refillSec = v; } });
          this._bindSlider(panel, 'te-cn-min-refill', { min: 0.05, max: 10, onChange: v => { cannon.minRefillSec = v; } });
        }
      } else if (cannon.type === WEAPON_TYPE.THERMAL) {
        this._bindSlider(panel, 'te-cn-heat', { min: 0.5, max: 50, onChange: v => { cannon.heatPerShot = v; } });
        this._bindSlider(panel, 'te-cn-cool', { min: 2, max: 80, decimals: 0, onChange: v => { cannon.coolRate = v; } });
        this._bindSlider(panel, 'te-cn-lock', { min: 0.2, max: 8, onChange: v => { cannon.overheatLockoutTime = v; } });
      } else if (cannon.type === WEAPON_TYPE.ENERGY) {
        this._bindSlider(panel, 'te-cn-emax', { min: 20, max: 300, decimals: 0, onChange: v => { cannon.maxEnergy = v; } });
        this._bindSlider(panel, 'te-cn-ecost', { min: 1, max: 250, decimals: 0, onChange: v => { cannon.costPerShot = v; } });
        this._bindSlider(panel, 'te-cn-erech', { min: 1, max: 80, onChange: v => { cannon.rechargeRate = v; } });
        this._bindSlider(panel, 'te-cn-edelay', { min: 0, max: 8, onChange: v => { cannon.rechargeDelaySec = v; } });
        const chgEl = panel.querySelector('#te-cn-charge');
        if (chgEl) {
          chgEl.addEventListener('change', (e) => {
            cannon.chargeWeapon = e.target.checked;
            this._commitChange({ rerenderInspector: true });
          });
        }
        if (cannon.chargeWeapon) {
          if (!cannon.chargeScale) cannon.chargeScale = createDefaultBarrelCannon(3).chargeScale;
          this._bindSlider(panel, 'te-cn-cdur', { min: 0.3, max: 6, onChange: v => { cannon.chargeDurationSec = v; } });
          this._bindSlider(panel, 'te-cn-cminc', { min: 0.05, max: 1, onChange: v => { cannon.minChargeCostRatio = v; } });
          this._bindSlider(panel, 'te-cn-cdmg', { min: 0.5, max: 6, onChange: v => { cannon.chargeScale.maxDamageMult = v; } });
          this._bindSlider(panel, 'te-cn-cpen', { min: 0.5, max: 6, onChange: v => { cannon.chargeScale.maxPenMult = v; } });
          this._bindSlider(panel, 'te-cn-cspd', { min: 0.5, max: 4, onChange: v => { cannon.chargeScale.maxSpeedMult = v; } });
          this._bindSlider(panel, 'te-cn-csz', { min: 0.5, max: 3, onChange: v => { cannon.chargeScale.maxSizeMult = v; } });
        }
      }
      const satEl = panel.querySelector('#te-mc-sat');
      if (satEl) satEl.addEventListener('change', e => { mech.isSatellite = e.target.checked; this._commitChange(); });
      const mdrEl = panel.querySelector('#te-mc-mdrone');
      if (mdrEl) mdrEl.addEventListener('change', e => { mech.manualDroneSpawn = e.target.checked; this._commitChange(); });
      const maxdtEl = panel.querySelector('#te-mc-maxdt');
      if (maxdtEl) {
        maxdtEl.addEventListener('change', () => {
          const raw = maxdtEl.value.trim();
          mech.maxDronesForType = raw === '' ? null : Math.round(clamp(raw, 1, 40));
          this._commitChange();
        });
      }
    }

    panel.querySelector('#te-br-stats-toggle').addEventListener('click', () => {
      this.bulletStatsOpen = !this.bulletStatsOpen;
      this._renderRightPanel();
    });

    const refreshFp = () => {
      const nextFp = computeTankFirepower(doc);
      const box = panel.querySelector('#te-fp-box');
      const val = panel.querySelector('#te-fp-val');
      const fill = panel.querySelector('#te-fp-fill');
      if (box) box.classList.toggle('is-capped', nextFp.capped);
      if (val) val.textContent = `${nextFp.shotsPerSec} / ${FIREPOWER_LIMIT_PER_SEC} s · ${nextFp.inAir} / ${FIREPOWER_LIMIT_IN_AIR} air`;
      if (fill) fill.style.width = `${Math.min(100, Math.max((nextFp.shotsPerSec / FIREPOWER_LIMIT_PER_SEC) * 100, (nextFp.inAir / FIREPOWER_LIMIT_IN_AIR) * 100)).toFixed(1)}%`;
    };

    if (this.bulletStatsOpen) {
      this._bindSlider(panel, 'te-bs-dmg', { min: 0.1, max: 6, onChange: v => { barrel.stats.damage = v; } });
      this._bindSlider(panel, 'te-bs-pen', { min: 0.1, max: 6, onChange: v => { barrel.stats.penetration = v; } });
      this._bindSlider(panel, 'te-bs-spd', { min: 0.2, max: 4, onChange: v => { barrel.stats.bulletSpeed = v; } });
      this._bindSlider(panel, 'te-bs-sz', { min: 0.2, max: 3, onChange: v => { barrel.stats.bulletSize = v; } });
      this._bindSlider(panel, 'te-bs-rel', { min: 0.1, max: 5, onChange: v => { barrel.stats.reload = v; }, onLive: refreshFp });
      this._bindSlider(panel, 'te-bs-spr', { min: 0, max: 45, decimals: 1, onChange: v => { barrel.stats.spread = v; } });
      this._bindSlider(panel, 'te-bs-rec', { min: 0, max: 5, onChange: v => { barrel.stats.recoil = v; } });
      this._bindSlider(panel, 'te-bs-kb', { min: 0, max: 4, onChange: v => { barrel.stats.knockback = v; } });
      this._bindSlider(panel, 'te-bs-lspd', { min: 0.2, max: 3, onChange: v => { barrel.stats.launchSpeed = v; } });
      this._bindSlider(panel, 'te-bs-cnt', { min: 1, max: 16, decimals: 0, onChange: v => { barrel.stats.bulletsPerShot = v; }, onLive: refreshFp });
      this._bindSlider(panel, 'te-bs-life', { min: 0.2, max: 15, onChange: v => { barrel.stats.lifetime = v; }, onLive: refreshFp });
    }

    const mechToggleBtn = panel.querySelector('#te-br-mech-toggle');
    if (mechToggleBtn) {
      mechToggleBtn.addEventListener('click', () => {
        this.barrelMechanicsOpen = !this.barrelMechanicsOpen;
        this._renderRightPanel();
      });
    }
    if (!activeProj && this.barrelMechanicsOpen) {
      const mech = barrel.mechanics || (barrel.mechanics = createDefaultBarrelMechanics());
      panel.querySelector('#te-mc-heal').addEventListener('change', e => { mech.isHealing = e.target.checked; this._commitChange(); });
      this._bindSlider(panel, 'te-mc-jitter', { min: 0, max: 0.6, onChange: v => { mech.bulletSpeedJitter = v; } });
      panel.querySelector('#te-mc-hidden').addEventListener('change', e => { mech.hidden = e.target.checked; this._commitChange(); });
      panel.querySelector('#te-mc-above').addEventListener('change', e => { mech.drawAboveTank = e.target.checked; this._commitChange(); });
      panel.querySelector('#te-mc-hull').addEventListener('change', e => { mech.mountOnHull = e.target.checked; this._commitChange(); });

      panel.querySelector('#te-mc-mflash').addEventListener('change', e => {
        if (!mech.muzzleFlash) mech.muzzleFlash = { enabled: false, kind: 'cannon', muzzleBrake: false };
        mech.muzzleFlash.enabled = e.target.checked;
        this._commitChange({ rerenderInspector: true });
      });
      if (mech.muzzleFlash?.enabled) {
        panel.querySelector('#te-mc-mf-kind').addEventListener('change', e => {
          mech.muzzleFlash.kind = ['cannon', 'bowCannon', 'mg'].includes(e.target.value) ? e.target.value : 'cannon';
          this._commitChange();
        });
        panel.querySelector('#te-mc-mf-brake').addEventListener('change', e => {
          mech.muzzleFlash.muzzleBrake = e.target.checked;
          this._commitChange();
        });
      }

      panel.querySelector('#te-mc-wave').addEventListener('change', e => { mech.wave.enabled = e.target.checked; this._commitChange({ rerenderInspector: true }); });
      if (mech.wave?.enabled) {
        this._bindSlider(panel, 'te-mc-wv-min', { min: 30, max: 800, decimals: 0, onChange: v => { mech.wave.minWavelength = v; } });
        this._bindSlider(panel, 'te-mc-wv-max', { min: 60, max: 1500, decimals: 0, onChange: v => { mech.wave.maxWavelength = v; } });
        this._bindSlider(panel, 'te-mc-wv-amp', { min: 0.02, max: 0.6, onChange: v => { mech.wave.amplitudeRatio = v; } });
        panel.querySelector('#te-mc-wv-pol').addEventListener('change', e => { mech.wave.defaultPolarity = Number(e.target.value) < 0 ? -1 : 1; this._commitChange(); });
      }

      panel.querySelector('#te-mc-boom').addEventListener('change', e => { mech.boomerang.enabled = e.target.checked; this._commitChange({ rerenderInspector: true }); });
      if (mech.boomerang?.enabled) {
        this._bindSlider(panel, 'te-mc-bm-rng', { min: 150, max: 2000, decimals: 0, onChange: v => { mech.boomerang.maxRange = v; } });
        this._bindSlider(panel, 'te-mc-bm-minh', { min: 0, max: 3, onChange: v => { mech.boomerang.minHoverSec = v; } });
        this._bindSlider(panel, 'te-mc-bm-maxh', { min: 0, max: 4, onChange: v => { mech.boomerang.maxHoverSec = v; } });
      }

      panel.querySelector('#te-mc-chain').addEventListener('change', e => { mech.chainBounce.enabled = e.target.checked; this._commitChange({ rerenderInspector: true }); });
      if (mech.chainBounce?.enabled) {
        panel.querySelector('#te-mc-cb-unlim').addEventListener('change', e => { mech.chainBounce.unlimitedBounces = e.target.checked; this._commitChange(); });
        this._bindSlider(panel, 'te-mc-cb-maxr', { min: 100, max: 1400, decimals: 0, onChange: v => { mech.chainBounce.maxRange = v; } });
        this._bindSlider(panel, 'te-mc-cb-spd', { min: 0.8, max: 2.5, onChange: v => { mech.chainBounce.speedBoost = v; } });
        this._bindSlider(panel, 'te-mc-cb-dmg', { min: 0.2, max: 1.2, onChange: v => { mech.chainBounce.damageRetain = v; } });
        this._bindSlider(panel, 'te-mc-cb-pen', { min: 0.05, max: 2, onChange: v => { mech.chainBounce.penDrainMult = v; } });
      }

      panel.querySelector('#te-mc-settrap').addEventListener('change', e => { mech.setTrap.enabled = e.target.checked; this._commitChange({ rerenderInspector: true }); });
      if (mech.setTrap?.enabled) {
        this._bindSlider(panel, 'te-mc-st-cling', { min: 0.2, max: 12, onChange: v => { mech.setTrap.clingDuration = v; } });
        this._bindSlider(panel, 'te-mc-st-rng', { min: 120, max: 1600, decimals: 0, onChange: v => { mech.setTrap.maxRange = v; } });
        panel.querySelector('#te-mc-st-cur').addEventListener('change', e => { mech.setTrap.cursorAnchor = e.target.checked; this._commitChange(); });
      }

      panel.querySelector('#te-mc-merge').addEventListener('change', e => { mech.mergeTraps.enabled = e.target.checked; this._commitChange({ rerenderInspector: true }); });
      if (mech.mergeTraps?.enabled) {
        this._bindSlider(panel, 'te-mc-mt-lvl', { min: 2, max: 25, decimals: 0, onChange: v => { mech.mergeTraps.maxLevel = Math.round(v); } });
        this._bindSlider(panel, 'te-mc-mt-rad', { min: 0.1, max: 2.5, onChange: v => { mech.mergeTraps.radiusGrowth = v; } });
        this._bindSlider(panel, 'te-mc-mt-dmg', { min: 0.05, max: 2, onChange: v => { mech.mergeTraps.damageGrowth = v; } });
      }

      const rotIdxEl = panel.querySelector('#te-mc-rotidx');
      rotIdxEl.addEventListener('change', () => {
        const raw = rotIdxEl.value.trim();
        mech.rotaryIndex = raw === '' ? null : Math.round(clamp(raw, 0, 15));
        this._commitChange();
      });
      panel.querySelector('#te-mc-rotdrum').addEventListener('change', e => { mech.rotaryDrum = e.target.checked; this._commitChange(); });

      const clrMissile = panel.querySelector('#te-mc-clear-missile');
      if (clrMissile) clrMissile.addEventListener('click', () => { mech.missileProfile = null; this._commitChange({ rerenderInspector: true }); });
      const clrPellets = panel.querySelector('#te-mc-clear-pellets');
      if (clrPellets) clrPellets.addEventListener('click', () => { mech.pelletGroups = null; this._commitChange({ rerenderInspector: true }); });
      const clrCprop = panel.querySelector('#te-mc-clear-cprop');
      if (clrCprop) clrCprop.addEventListener('click', () => { mech.bulletCenterProp = null; this._commitChange({ rerenderInspector: true }); });
    }

    this._bindSlider(panel, 'te-br-delay', { min: 0, max: 1, onChange: v => { barrel.stats.fireDelay = v; } });
    const alwaysEl = panel.querySelector('#te-br-always');
    if (alwaysEl) {
      alwaysEl.addEventListener('change', (e) => {
        barrel.alwaysFire = e.target.checked;
        this._commitChange();
      });
    }
    const burstEl = panel.querySelector('#te-br-burst');
    if (burstEl) {
      burstEl.addEventListener('change', (e) => {
        barrel.fireOnBurst = e.target.checked;
        this._commitChange();
      });
    }
    const altEl = panel.querySelector('#te-br-alt');
    if (altEl) {
      altEl.addEventListener('change', (e) => {
        barrel.rightClickOnly = e.target.checked;
        this._commitChange();
      });
    }
    panel.querySelector('#te-br-delete').addEventListener('click', () => this._deleteLayer(barrel.id));
  }

  // ---------- BODY PART INSPECTOR ----------

  _renderPartInspector(panel, part) {
    const activeProj = this._getActiveProjectile();
    const statOptions = [
      { key: 'none', label: 'Nothing (fixed)' },
      ...STAT_CAP_KEYS.map(s => ({ key: s.key, label: s.label }))
    ];
    const renderStatSelect = (id, label, selected) => `
      <div class="te-field">
        ${this._renderLabelWithInfo(label, '', { forId: id })}
        <select id="${id}" class="te-select">
          ${statOptions.map(o => `<option value="${o.key}" ${selected === o.key ? 'selected' : ''}>${escHtml(o.label)}</option>`).join('')}
        </select>
      </div>
    `;

    const hasCustomPts = part.partType !== 'orbit_shield' && Array.isArray(part.customVertices) && part.customVertices.length >= 3;
    const isOtherworld = !activeProj && Boolean(this.doc.customModel || this.doc.realTankPhysics);

    panel.innerHTML = `
      <div class="te-panel-header">
        <button type="button" class="te-back-btn" id="te-back-root">&lsaquo;</button>
        <span class="te-panel-title">${escHtml((part.name || 'BODY PART').toUpperCase())}</span>
        <button type="button" class="te-collapse-btn" id="te-collapse-right">&rsaquo;</button>
      </div>
      <div class="te-inspector-scroll">
        <section class="te-section">
          <div class="te-field">
            ${this._renderLabelWithInfo('Name', '', { forId: 'te-pt-name' })}
            <input type="text" id="te-pt-name" class="te-text-input" value="${escHtml(part.name || '')}" maxlength="32" />
          </div>
          ${this._renderSliderRow({ id: 'te-pt-sides', label: 'Sides (0 = circle)', value: part.sides, min: 0, max: 16, step: 1, decimals: 0 })}
          <div class="te-field">
            <label class="te-toggle-row">
              ${this._renderLabelWithInfo('Drawn as a star (trapper)', '', { cls: '' })}
              <input type="checkbox" id="te-pt-star" class="te-switch" ${part.isStar ? 'checked' : ''} />
            </label>
          </div>
          ${this._renderSliderRow({ id: 'te-pt-size', label: 'Size', value: part.size, min: 6, max: 200, step: 1, decimals: 0 })}
          ${this._renderSliderRow({ id: 'te-pt-angle', label: 'Angle', value: part.angle, min: -180, max: 180, step: 1, unit: '°', decimals: 1 })}
          <div class="te-field">
            <div class="te-field-row">
              ${this._renderLabelWithInfo('Pivot (X / Y)', '', { cls: 'te-label' })}
              <button type="button" class="te-btn te-btn-xs" id="te-pt-center-pivot">Centre pivot</button>
            </div>
            <div class="te-two-col">
              <input type="number" id="te-pt-piv-x" class="te-num-input" value="${roundTo(part.pivotX, 1)}" step="1" />
              <input type="number" id="te-pt-piv-y" class="te-num-input" value="${roundTo(part.pivotY, 1)}" step="1" />
            </div>
          </div>
          ${this._renderSliderRow({ id: 'te-pt-offx', label: 'Offset X', value: part.offsetX, min: -150, max: 150, step: 1, decimals: 1 })}
          ${this._renderSliderRow({ id: 'te-pt-offy', label: 'Offset Y', value: part.offsetY, min: -150, max: 150, step: 1, decimals: 1 })}

          ${part.partType !== 'orbit_shield' ? `
            <div class="te-point-editor-box">
              <div class="te-field-row">
                <span class="te-label">Part Shape Point Editor</span>
                <button type="button" class="te-btn te-btn-xs ${this.pointEditMode ? 'is-active' : ''}" id="te-pt-point-mode">
                  ${this.pointEditMode ? 'Done Editing Points' : 'Edit Points'}
                </button>
              </div>
              ${this.pointEditMode || hasCustomPts ? `
                <div class="te-point-hint">
                  ${this.pointEditMode ? 'Drag vertex dots on canvas · Click + midpoints to add · Right-click a vertex to remove.' : 'Custom polygon shape active.'}
                </div>
                <button type="button" class="te-btn te-btn-xs te-full-btn" id="te-pt-reset-pts">Reset to Standard Shape</button>
              ` : ''}
            </div>
          ` : ''}

          <div class="te-field">
            ${this._renderLabelWithInfo('Rotation', '', { forId: 'te-pt-rot-mode' })}
            <select id="te-pt-rot-mode" class="te-select">
              <option value="aim" ${part.rotationMode === 'aim' ? 'selected' : ''}>With the aim</option>
              ${isOtherworld || part.rotationMode === 'hull' ? `<option value="hull" ${part.rotationMode === 'hull' ? 'selected' : ''}>With the hull</option>` : ''}
              <option value="fixed" ${part.rotationMode === 'fixed' ? 'selected' : ''}>Fixed</option>
              <option value="spin" ${part.rotationMode === 'spin' ? 'selected' : ''}>Spins</option>
            </select>
          </div>
          ${part.rotationMode === 'spin' ? this._renderSliderRow({ id: 'te-pt-spin', label: 'Spin speed', value: part.spinSpeed, min: -360, max: 360, step: 5, unit: '°/s', decimals: 0 }) : ''}
        </section>

        <section class="te-section">
          ${this._renderColorPickerBlock({
            prefix: 'part',
            sameAsBody: part.sameColorAsBody,
            teamLabel: 'Same color as the body',
            color: part.useBodyStroke && typeof this.getEffectiveBodyTheme().stroke === 'string'
              ? this.getEffectiveBodyTheme().stroke
              : part.color
          })}
          ${part.useBodyStroke && !part.sameColorAsBody ? '<div class="te-field-hint" style="font-size:11px;opacity:0.75;margin-top:4px;">Uses the tank body outline color. Pick a color to override.</div>' : ''}
          ${part.sameColorAsBody ? this._renderSliderRow({ id: 'te-pt-shade', label: 'Armor shade', value: Math.round((Number(part.bodyShade) || 0) * 100), min: -35, max: 20, step: 1, unit: '%', decimals: 0 }) : ''}
        </section>

        <section class="te-section">
          <div class="te-field">
            ${this._renderLabelWithInfo('Type', '', { forId: 'te-pt-type' })}
            <select id="te-pt-type" class="te-select">
              <option value="looks" ${part.partType === 'looks' ? 'selected' : ''}>Looks only</option>
              ${!activeProj ? `
                <option value="hitbox" ${part.partType === 'hitbox' ? 'selected' : ''}>Hitbox</option>
                <option value="aura" ${part.partType === 'aura' ? 'selected' : ''}>Aura</option>
                <option value="orbit_shield" ${part.partType === 'orbit_shield' ? 'selected' : ''}>Orbit Shield &amp; Ring</option>
              ` : ''}
            </select>
          </div>

          ${!activeProj && part.partType === 'hitbox' ? `
            ${this._renderSliderRow({ id: 'te-hb-dmg', label: 'Damage', value: part.hitbox.damage, min: 0, max: 5, step: 0.1, unit: 'x' })}
            ${renderStatSelect('te-hb-dmg-stat', 'Damage grows with', part.hitbox.damageStat)}
            ${this._renderSliderRow({ id: 'te-hb-kb', label: 'Knockback', value: part.hitbox.knockback, min: 0, max: 4, step: 0.1, unit: 'x' })}
            <div class="te-field">
              ${this._renderLabelWithInfo('Hits go to', '', { forId: 'te-hb-hits' })}
              <select id="te-hb-hits" class="te-select">
                <option value="tank" ${part.hitbox.hitsGoTo === 'tank' ? 'selected' : ''}>The tank</option>
                <option value="part" ${part.hitbox.hitsGoTo === 'part' ? 'selected' : ''}>This part</option>
                <option value="nowhere" ${part.hitbox.hitsGoTo === 'nowhere' ? 'selected' : ''}>Nowhere</option>
              </select>
            </div>
            ${part.hitbox.hitsGoTo === 'tank' ? `
              ${this._renderSliderRow({ id: 'te-hb-taken', label: 'Damage taken', value: part.hitbox.damageTakenPct, min: 0, max: 200, step: 5, unit: '%', decimals: 0 })}
            ` : ''}
            ${part.hitbox.hitsGoTo === 'part' ? `
              ${this._renderSliderRow({ id: 'te-hb-hp', label: 'Health', value: part.hitbox.health, min: 10, max: 2000, step: 10, decimals: 0 })}
              ${renderStatSelect('te-hb-hp-stat', 'Health grows with', part.hitbox.healthStat)}
              ${this._renderSliderRow({ id: 'te-hb-reg-after', label: 'Regenerates after', value: part.hitbox.regenAfter, min: 1, max: 30, step: 0.5, unit: 's' })}
              ${renderStatSelect('te-hb-reg-stat', 'Regenerates faster with', part.hitbox.regenStat)}
              <div class="te-field">
                <label class="te-toggle-row">
                  ${this._renderLabelWithInfo('Health bar', '', { cls: '' })}
                  <input type="checkbox" id="te-hb-bar" class="te-switch" ${part.hitbox.showHealthBar ? 'checked' : ''} />
                </label>
              </div>
            ` : ''}
            ${part.hitbox.hitsGoTo === 'nowhere' ? `
              <div class="te-info-note">Indestructible hitbox: takes no damage and passes no damage to the tank while still dealing collision damage and knockback.</div>
            ` : ''}
          ` : ''}

          ${!activeProj && part.partType === 'aura' ? `
            <div class="te-field">
              ${this._renderLabelWithInfo('Aura effect', '', { forId: 'te-au-eff' })}
              <select id="te-au-eff" class="te-select">
                <option value="damage" ${part.aura.effect === 'damage' ? 'selected' : ''}>Damage enemies &amp; shapes</option>
                <option value="heal" ${part.aura.effect === 'heal' ? 'selected' : ''}>Heal tank &amp; allies</option>
              </select>
            </div>
            ${this._renderSliderRow({ id: 'te-au-str', label: 'Strength', value: part.aura.strength, min: 0.1, max: 5, step: 0.1, unit: 'x' })}
            ${renderStatSelect('te-au-stat', 'Grows with', part.aura.stat)}
            ${this._renderSliderRow({ id: 'te-au-op', label: 'Opacity', value: part.aura.opacity, min: 0.05, max: 0.85, step: 0.05 })}
          ` : ''}

          ${!activeProj && part.partType === 'orbit_shield' ? (() => {
            const os = part.orbitShield || (part.orbitShield = {});
            const ringCol = os.ringColor || '#343444';
            const spinDeg = roundTo(((os.spinSpeed ?? 0.65) * 180) / Math.PI, 1);
            const initDeg = roundTo(((os.initialAngle ?? (-Math.PI * 0.75)) * 180) / Math.PI, 1);
            return `
              <div class="te-section-note">Pion-style orbit track carrying spinning shield polygons that can parry incoming enemy bullets and push traps.</div>
              <div class="te-field">
                <label class="te-toggle-row">
                  ${this._renderLabelWithInfo('Show orbit ring', '', { cls: '' })}
                  <input type="checkbox" id="te-os-ring" class="te-switch" ${os.showRing !== false ? 'checked' : ''} />
                </label>
              </div>
              ${this._renderSliderRow({ id: 'te-os-count', label: 'Shield count', value: os.count ?? 2, min: 1, max: 12, step: 1, decimals: 0 })}
              ${this._renderSliderRow({ id: 'te-os-nsides', label: 'Shield sides (0 = circle)', value: os.nodeSides ?? 6, min: 0, max: 16, step: 1, decimals: 0 })}
              ${this._renderSliderRow({ id: 'te-os-rrad', label: 'Ring radius', value: os.ringRadiusMultiplier ?? 1.88, min: 0.8, max: 5.0, step: 0.02, unit: 'x' })}
              ${this._renderSliderRow({ id: 'te-os-rthk', label: 'Ring thickness', value: os.ringThicknessMultiplier ?? 0.22, min: 0.04, max: 1.0, step: 0.02, unit: 'x' })}
              ${this._renderSliderRow({ id: 'te-os-nrad', label: 'Shield size', value: os.nodeRadiusMultiplier ?? 0.50, min: 0.12, max: 1.6, step: 0.02, unit: 'x' })}
              ${this._renderSliderRow({ id: 'te-os-spin', label: 'Orbit speed', value: spinDeg, min: -360, max: 360, step: 5, unit: '°/s', decimals: 1 })}
              ${this._renderSliderRow({ id: 'te-os-angle', label: 'Start angle', value: initDeg, min: -180, max: 180, step: 5, unit: '°', decimals: 0 })}
              ${this._renderSliderRow({ id: 'te-os-parry', label: 'Parry chance', value: Math.round((os.parryChance ?? 0.2) * 100), min: 0, max: 100, step: 5, unit: '%', decimals: 0 })}
              ${this._renderSliderRow({ id: 'te-os-drain', label: 'Deflect pen drain', value: os.deflectPenetrationDrain ?? 1.0, min: 0, max: 10, step: 0.1 })}
              <div class="te-field">
                ${this._renderLabelWithInfo('Ring color', '', { forId: 'te-os-rcol' })}
                <div class="te-color-row">
                  <input type="color" id="te-os-rcol" class="te-color-input" value="${escHtml(ringCol)}" />
                  <input type="text" id="te-os-rcol-hex" class="te-text-input" value="${escHtml(ringCol)}" maxlength="7" />
                </div>
              </div>
            `;
          })() : ''}

          <button type="button" class="te-btn te-btn-danger te-full-btn te-mt-8" id="te-pt-delete">${part.partType === 'orbit_shield' ? 'Delete orbit shield' : 'Delete body part'}</button>
        </section>
      </div>
    `;

    panel.querySelector('#te-back-root').addEventListener('click', () => {
      if (activeProj) this.selectItem('projectile', activeProj.id);
      else this.selectItem('tank');
    });
    const nameEl = panel.querySelector('#te-pt-name');
    nameEl.addEventListener('input', () => {
      part.name = nameEl.value.slice(0, 32);
      this._commitChange({ recordHistory: false, rerenderLayers: true });
    });
    nameEl.addEventListener('change', () => this._commitChange({ rerenderLayers: true }));

    this._bindSlider(panel, 'te-pt-sides', { min: 0, max: 16, decimals: 0, onChange: v => {
      const next = (v === 1 || v === 2) ? 3 : v;
      part.sides = next;
      if (part.partType === 'orbit_shield' && part.orbitShield) part.orbitShield.nodeSides = next;
    } });
    panel.querySelector('#te-pt-star').addEventListener('change', (e) => { part.isStar = e.target.checked; this._commitChange(); });
    this._bindSlider(panel, 'te-pt-size', { min: 6, max: 200, decimals: 0, onChange: v => {
      const prev = part.size;
      part.size = v;
      if (part.partType !== 'orbit_shield' && Array.isArray(part.customVertices) && part.customVertices.length >= 3) {
        part.customVertices = remapPartVertices(part.customVertices, prev, v);
      }
      if (part.partType === 'orbit_shield' && part.orbitShield) {
        const bodyR = Math.max(20, Number(this.doc.body.size) || 50);
        part.orbitShield.ringRadiusMultiplier = roundTo(clamp(v / bodyR, 0.8, 5.0), 2);
      }
    } });
    this._bindSlider(panel, 'te-pt-angle', { min: -180, max: 180, decimals: 1, onChange: v => {
      part.angle = v;
      if (part.partType === 'orbit_shield' && part.orbitShield) part.orbitShield.initialAngle = roundTo(v * DEG2RAD, 4);
    } });
    this._bindSlider(panel, 'te-pt-offx', { min: -150, max: 150, decimals: 1, onChange: v => { part.offsetX = v; } });
    this._bindSlider(panel, 'te-pt-offy', { min: -150, max: 150, decimals: 1, onChange: v => { part.offsetY = v; } });

    panel.querySelector('#te-pt-piv-x').addEventListener('change', (e) => { part.pivotX = clamp(e.target.value, -150, 150); this._commitChange(); });
    panel.querySelector('#te-pt-piv-y').addEventListener('change', (e) => { part.pivotY = clamp(e.target.value, -150, 150); this._commitChange(); });
    panel.querySelector('#te-pt-center-pivot').addEventListener('click', () => { part.pivotX = 0; part.pivotY = 0; this._commitChange({ rerenderInspector: true }); });

    const ptPointModeBtn = panel.querySelector('#te-pt-point-mode');
    if (ptPointModeBtn) {
      ptPointModeBtn.addEventListener('click', () => {
        this.pointEditMode = !this.pointEditMode;
        if (this.pointEditMode && (!Array.isArray(part.customVertices) || part.customVertices.length < 3)) {
          part.customVertices = getPartLocalPolygon(part);
          this._commitChange();
        }
        this._renderRightPanel();
      });
    }
    const ptResetPtsBtn = panel.querySelector('#te-pt-reset-pts');
    if (ptResetPtsBtn) {
      ptResetPtsBtn.addEventListener('click', () => {
        part.customVertices = null;
        this.pointEditMode = false;
        this._commitChange({ rerenderInspector: true });
      });
    }

    panel.querySelector('#te-pt-rot-mode').addEventListener('change', (e) => { part.rotationMode = e.target.value; this._commitChange({ rerenderInspector: true }); });
    if (part.rotationMode === 'spin') {
      this._bindSlider(panel, 'te-pt-spin', { min: -360, max: 360, decimals: 0, onChange: v => {
        part.spinSpeed = v;
        if (part.partType === 'orbit_shield' && part.orbitShield) part.orbitShield.spinSpeed = roundTo(v * DEG2RAD, 3);
      } });
    }

    this._bindColorPickerBlock(panel, 'part', {
      getSame: () => part.sameColorAsBody,
      setSame: v => {
        part.sameColorAsBody = v;
        part.useBodyStroke = false;
      },
      getColor: () => part.color,
      setColor: c => {
        part.color = c;
        part.useBodyStroke = false;
        if (part.partType === 'orbit_shield' && part.orbitShield) {
          part.orbitShield.nodeColor = c;
          part.orbitShield.nodeStroke = computeStrokeColor(c);
        }
      }
    });
    if (part.sameColorAsBody) {
      this._bindSlider(panel, 'te-pt-shade', { min: -35, max: 20, decimals: 0, onChange: v => { part.bodyShade = roundTo(v / 100, 2); } });
    }

    panel.querySelector('#te-pt-type').addEventListener('change', (e) => {
      part.partType = e.target.value;
      if (part.partType === 'orbit_shield') {
        this.pointEditMode = false;
        part.customVertices = null;
        const bodyR = Math.max(20, Number(this.doc.body.size) || 50);
        if (!part.orbitShield || typeof part.orbitShield !== 'object') {
          part.orbitShield = createDefaultOrbitShield(1, bodyR).orbitShield;
        }
        part.sides = clamp(Math.round(Number(part.orbitShield.nodeSides ?? 6)), 0, 16);
        part.size = roundTo(clamp(bodyR * (part.orbitShield.ringRadiusMultiplier ?? 1.88), 24, 240), 1);
        part.rotationMode = 'spin';
        part.spinSpeed = roundTo(((part.orbitShield.spinSpeed ?? 0.65) * 180) / Math.PI, 1);
        part.angle = roundTo(((part.orbitShield.initialAngle ?? (-Math.PI * 0.75)) * 180) / Math.PI, 1);
        if (!part.color || part.color === '#555555') part.color = part.orbitShield.nodeColor || '#5c5c64';
        else {
          part.orbitShield.nodeColor = part.color;
          part.orbitShield.nodeStroke = computeStrokeColor(part.color);
        }
      }
      this._commitChange({ rerenderLayers: true, rerenderInspector: true });
    });

    if (!activeProj && part.partType === 'hitbox') {
      this._bindSlider(panel, 'te-hb-dmg', { min: 0, max: 5, onChange: v => { part.hitbox.damage = v; } });
      panel.querySelector('#te-hb-dmg-stat').addEventListener('change', e => { part.hitbox.damageStat = e.target.value; this._commitChange(); });
      this._bindSlider(panel, 'te-hb-kb', { min: 0, max: 4, onChange: v => { part.hitbox.knockback = v; } });
      panel.querySelector('#te-hb-hits').addEventListener('change', e => { part.hitbox.hitsGoTo = e.target.value; this._commitChange({ rerenderInspector: true }); });
      if (part.hitbox.hitsGoTo === 'tank') {
        this._bindSlider(panel, 'te-hb-taken', { min: 0, max: 200, decimals: 0, onChange: v => { part.hitbox.damageTakenPct = v; } });
      } else if (part.hitbox.hitsGoTo === 'part') {
        this._bindSlider(panel, 'te-hb-hp', { min: 10, max: 2000, decimals: 0, onChange: v => { part.hitbox.health = v; } });
        panel.querySelector('#te-hb-hp-stat').addEventListener('change', e => { part.hitbox.healthStat = e.target.value; this._commitChange(); });
        this._bindSlider(panel, 'te-hb-reg-after', { min: 1, max: 30, onChange: v => { part.hitbox.regenAfter = v; } });
        panel.querySelector('#te-hb-reg-stat').addEventListener('change', e => { part.hitbox.regenStat = e.target.value; this._commitChange(); });
        panel.querySelector('#te-hb-bar').addEventListener('change', e => { part.hitbox.showHealthBar = e.target.checked; this._commitChange(); });
      }
    } else if (!activeProj && part.partType === 'aura') {
      panel.querySelector('#te-au-eff').addEventListener('change', e => { part.aura.effect = e.target.value; this._commitChange(); });
      this._bindSlider(panel, 'te-au-str', { min: 0.1, max: 5, onChange: v => { part.aura.strength = v; } });
      panel.querySelector('#te-au-stat').addEventListener('change', e => { part.aura.stat = e.target.value; this._commitChange(); });
      this._bindSlider(panel, 'te-au-op', { min: 0.05, max: 0.85, onChange: v => { part.aura.opacity = v; } });
    } else if (!activeProj && part.partType === 'orbit_shield') {
      const os = part.orbitShield || (part.orbitShield = createDefaultOrbitShield(1, Number(this.doc.body.size) || 50).orbitShield);
      const bodyR = Math.max(20, Number(this.doc.body.size) || 50);
      panel.querySelector('#te-os-ring').addEventListener('change', e => { os.showRing = e.target.checked; this._commitChange(); });
      this._bindSlider(panel, 'te-os-count', { min: 1, max: 12, decimals: 0, onChange: v => { os.count = Math.round(v); } });
      this._bindSlider(panel, 'te-os-nsides', { min: 0, max: 16, decimals: 0, onChange: v => {
        const s = (v === 1 || v === 2) ? 3 : Math.round(v);
        os.nodeSides = s;
        part.sides = s;
      } });
      this._bindSlider(panel, 'te-os-rrad', { min: 0.8, max: 5.0, decimals: 2, onChange: v => {
        os.ringRadiusMultiplier = v;
        part.size = roundTo(clamp(bodyR * v, 24, 240), 1);
      } });
      this._bindSlider(panel, 'te-os-rthk', { min: 0.04, max: 1.0, decimals: 2, onChange: v => { os.ringThicknessMultiplier = v; } });
      this._bindSlider(panel, 'te-os-nrad', { min: 0.12, max: 1.6, decimals: 2, onChange: v => { os.nodeRadiusMultiplier = v; } });
      this._bindSlider(panel, 'te-os-spin', { min: -360, max: 360, decimals: 1, onChange: v => {
        part.spinSpeed = v;
        os.spinSpeed = roundTo(v * DEG2RAD, 3);
      } });
      this._bindSlider(panel, 'te-os-angle', { min: -180, max: 180, decimals: 0, onChange: v => {
        part.angle = v;
        os.initialAngle = roundTo(v * DEG2RAD, 4);
      } });
      this._bindSlider(panel, 'te-os-parry', { min: 0, max: 100, decimals: 0, onChange: v => { os.parryChance = roundTo(clamp(v / 100, 0, 1), 2); } });
      this._bindSlider(panel, 'te-os-drain', { min: 0, max: 10, decimals: 1, onChange: v => { os.deflectPenetrationDrain = v; } });
      const rCol = panel.querySelector('#te-os-rcol');
      const rHex = panel.querySelector('#te-os-rcol-hex');
      rCol.addEventListener('input', () => {
        os.ringColor = rCol.value;
        os.ringStroke = computeStrokeColor(rCol.value);
        rHex.value = rCol.value;
        this._commitChange({ recordHistory: false });
      });
      rCol.addEventListener('change', () => this._commitChange());
      rHex.addEventListener('change', () => {
        const val = rHex.value.trim();
        if (/^#[0-9a-f]{6}$/i.test(val)) {
          os.ringColor = val;
          os.ringStroke = computeStrokeColor(val);
          rCol.value = val;
          this._commitChange();
        } else {
          rHex.value = os.ringColor || '#343444';
        }
      });
    }

    panel.querySelector('#te-pt-delete').addEventListener('click', () => this._deleteLayer(part.id));
  }

  // ---------- AUTO TURRET GROUP INSPECTOR (Turret Body + Separate Child Barrels) ----------

  _renderAutoTurretInspector(panel, turret) {
    const activeProj = this._getActiveProjectile();
    const layers = this._getActiveLayers();
    const childBarrels = layers.filter(l => l.parentId === turret.id && l.kind === 'barrel');

    panel.innerHTML = `
      <div class="te-panel-header">
        <button type="button" class="te-back-btn" id="te-back-root">&lsaquo;</button>
        <span class="te-panel-title">${escHtml((turret.name || 'AUTO TURRET').toUpperCase())}</span>
        <button type="button" class="te-collapse-btn" id="te-collapse-right">&rsaquo;</button>
      </div>
      <div class="te-inspector-scroll">
        <section class="te-section">
          <div class="te-section-note">Auto Turret group: this mount aims independently and rotates all barrels attached to it.</div>
          <div class="te-field">
            ${this._renderLabelWithInfo('Name', '', { forId: 'te-at-name' })}
            <input type="text" id="te-at-name" class="te-text-input" value="${escHtml(turret.name || '')}" maxlength="32" />
          </div>
          ${this._renderSliderRow({ id: 'te-at-angle', label: 'Base Angle', value: turret.angle, min: -180, max: 180, step: 1, unit: '°', decimals: 1 })}
          <div class="te-field">
            <div class="te-field-row">
              ${this._renderLabelWithInfo('Pivot (X / Y)', '', { cls: 'te-label' })}
              <button type="button" class="te-btn te-btn-xs" id="te-at-center-pivot">Centre pivot</button>
            </div>
            <div class="te-two-col">
              <input type="number" id="te-at-piv-x" class="te-num-input" value="${roundTo(turret.pivotX || 0, 1)}" step="1" />
              <input type="number" id="te-at-piv-y" class="te-num-input" value="${roundTo(turret.pivotY || 0, 1)}" step="1" />
            </div>
          </div>
          ${this._renderSliderRow({ id: 'te-at-offx', label: 'Offset X', value: turret.offsetX, min: -120, max: 120, step: 1, decimals: 1 })}
          ${this._renderSliderRow({ id: 'te-at-offy', label: 'Offset Y', value: turret.offsetY, min: -120, max: 120, step: 1, decimals: 1 })}
          ${this._renderSliderRow({ id: 'te-at-msz', label: 'Turret body size', value: turret.mountSize, min: 10, max: 60, step: 1, decimals: 0 })}
          ${this._renderSliderRow({ id: 'te-at-rng', label: 'Targeting range', value: turret.autoRange ?? 640, min: 150, max: 1400, step: 25, decimals: 0 })}
          ${this._renderSliderRow({ id: 'te-at-fov', label: 'Arc of fire (FOV)', value: turret.autoFov ?? 360, min: 30, max: 360, step: 5, unit: '°', decimals: 0 })}
          ${this._renderSliderRow({ id: 'te-at-turn', label: 'Turn speed (0 = default)', value: turret.autoTurnSpeed ?? 0, min: 0, max: 25, step: 0.5 })}
          <div class="te-field">
            <label class="te-toggle-row">
              ${this._renderLabelWithInfo('Uncontrolled (AI auto-aim)', '', { cls: '' })}
              <input type="checkbox" id="te-at-unctrl" class="te-switch" ${turret.uncontrolled !== false ? 'checked' : ''} />
            </label>
          </div>
          <div class="te-field">
            <label class="te-toggle-row">
              ${this._renderLabelWithInfo('Mount on hull', '', { cls: '' })}
              <input type="checkbox" id="te-at-hull" class="te-switch" ${turret.mountOnHull ? 'checked' : ''} />
            </label>
          </div>
          <div class="te-field">
            <label class="te-toggle-row">
              ${this._renderLabelWithInfo('Manual aim override', '', { cls: '' })}
              <input type="checkbox" id="te-at-manual" class="te-switch" ${turret.manualAutoAim ? 'checked' : ''} />
            </label>
          </div>
          <div class="te-field">
            <label class="te-toggle-row">
              ${this._renderLabelWithInfo('Hide mount circle', '', { cls: '' })}
              <input type="checkbox" id="te-at-hidemnt" class="te-switch" ${turret.hideMount ? 'checked' : ''} />
            </label>
          </div>
        </section>

        <section class="te-section">
          ${this._renderColorPickerBlock({
            prefix: 'autoturret',
            sameAsBody: turret.sameColorAsBody,
            teamLabel: 'Same color as the body',
            color: turret.color
          })}
        </section>

        <section class="te-section">
          <div class="te-section-title">ATTACHED BARRELS (${childBarrels.length})</div>
          <div class="te-turret-child-list">
            ${childBarrels.length ? childBarrels.map(cb => `
              <button type="button" class="te-turret-child-btn" data-select-child="${escHtml(cb.id)}">
                <span>${escHtml(cb.name || 'Turret Barrel')}</span>
                <span>Edit &rsaquo;</span>
              </button>
            `).join('') : '<div class="te-section-note">No barrels attached yet. Add a barrel below or drag one onto this turret.</div>'}
          </div>
          <button type="button" class="te-btn te-btn-cyan te-full-btn" id="te-at-add-barrel">+ Add Barrel to Turret</button>
          <button type="button" class="te-btn te-btn-danger te-full-btn te-mt-8" id="te-at-delete">Delete auto turret group</button>
        </section>
      </div>
    `;

    panel.querySelector('#te-back-root').addEventListener('click', () => {
      if (activeProj) this.selectItem('projectile', activeProj.id);
      else this.selectItem('tank');
    });
    const nameEl = panel.querySelector('#te-at-name');
    nameEl.addEventListener('input', () => { turret.name = nameEl.value.slice(0, 32); this._commitChange({ recordHistory: false, rerenderLayers: true }); });
    nameEl.addEventListener('change', () => this._commitChange({ rerenderLayers: true }));

    this._bindSlider(panel, 'te-at-angle', { min: -180, max: 180, decimals: 1, onChange: v => { turret.angle = v; } });
    panel.querySelector('#te-at-piv-x').addEventListener('change', e => { turret.pivotX = clamp(e.target.value, -150, 150); this._commitChange(); });
    panel.querySelector('#te-at-piv-y').addEventListener('change', e => { turret.pivotY = clamp(e.target.value, -150, 150); this._commitChange(); });
    panel.querySelector('#te-at-center-pivot').addEventListener('click', () => { turret.pivotX = 0; turret.pivotY = 0; this._commitChange({ rerenderInspector: true }); });

    this._bindSlider(panel, 'te-at-offx', { min: -120, max: 120, decimals: 1, onChange: v => { turret.offsetX = v; } });
    this._bindSlider(panel, 'te-at-offy', { min: -120, max: 120, decimals: 1, onChange: v => { turret.offsetY = v; } });
    this._bindSlider(panel, 'te-at-msz', { min: 10, max: 60, decimals: 0, onChange: v => { turret.mountSize = v; } });
    this._bindSlider(panel, 'te-at-rng', { min: 150, max: 1400, decimals: 0, onChange: v => { turret.autoRange = v; } });
    this._bindSlider(panel, 'te-at-fov', { min: 30, max: 360, decimals: 0, onChange: v => { turret.autoFov = v; } });
    this._bindSlider(panel, 'te-at-turn', { min: 0, max: 25, decimals: 1, onChange: v => { turret.autoTurnSpeed = v > 0 ? v : null; } });
    panel.querySelector('#te-at-unctrl').addEventListener('change', e => { turret.uncontrolled = e.target.checked; this._commitChange(); });
    panel.querySelector('#te-at-hull').addEventListener('change', e => { turret.mountOnHull = e.target.checked; this._commitChange(); });
    panel.querySelector('#te-at-manual').addEventListener('change', e => { turret.manualAutoAim = e.target.checked; this._commitChange(); });
    panel.querySelector('#te-at-hidemnt').addEventListener('change', e => { turret.hideMount = e.target.checked; this._commitChange(); });

    this._bindColorPickerBlock(panel, 'autoturret', {
      getSame: () => turret.sameColorAsBody,
      setSame: v => { turret.sameColorAsBody = v; },
      getColor: () => turret.color,
      setColor: c => { turret.color = c; }
    });

    panel.querySelectorAll('[data-select-child]').forEach(btn => {
      btn.addEventListener('click', () => this.selectItem('layer', btn.getAttribute('data-select-child')));
    });
    panel.querySelector('#te-at-add-barrel').addEventListener('click', () => this._addBarrelToTurret(turret.id));
    panel.querySelector('#te-at-delete').addEventListener('click', () => this._deleteLayer(turret.id));
  }

  // ---------- PROJECTILE SUB-EDITOR INSPECTOR ----------

  _renderProjectileInspector(panel) {
    const proj = this._getSelectedProjectile();
    if (!proj) {
      this._exitProjectileEditor();
      return;
    }
    if (!proj.droneBehavior) {
      proj.droneBehavior = { followsCursor: !proj.isAutoDrone, rightClickRepels: true, keepsDistance: false };
    }
    if (!proj.burst) {
      proj.burst = { onRightClick: false, onDestroy: false, onExpire: false };
    }

    const shapeMode = proj.shapeMode === 'custom' ? 'custom' : 'default';
    const shapeHint = proj.kind === 'drone'
      ? 'A triangle, the stock drone.'
      : (proj.kind === 'trap' ? 'A spiky star, the stock trap.' : 'Round.');
    const droneStyle = proj.droneStyle === 'swarm' ? 'swarm' : 'standard';
    const droneStyleHint = droneStyle === 'swarm'
      ? 'Streams forward from the barrel and chases nearby targets before timing out.'
      : 'Hovers around you and comes back, bumps into its siblings.';
    const firedByList = this._getBarrelsFiringProjectile(proj.id);
    const firedByCount = firedByList.length;

    panel.innerHTML = `
      <div class="te-panel-header">
        <button type="button" class="te-back-btn" id="te-back-tank" title="Back to Tank">&lsaquo;</button>
        <span class="te-panel-title">${escHtml((proj.name || 'PROJECTILE').toUpperCase())}</span>
        <button type="button" class="te-collapse-btn" id="te-collapse-right">&rsaquo;</button>
      </div>
      <div class="te-inspector-scroll">
        <section class="te-section">
          <div class="te-field">
            ${this._renderLabelWithInfo('Name', '', { forId: 'te-pr-name' })}
            <input type="text" id="te-pr-name" class="te-text-input" value="${escHtml(proj.name)}" maxlength="32" />
          </div>
          <div class="te-field">
            ${this._renderLabelWithInfo('Based on', '', { forId: 'te-pr-kind' })}
            <select id="te-pr-kind" class="te-select">
              <option value="bullet" ${proj.kind === 'bullet' ? 'selected' : ''}>Bullet</option>
              <option value="drone" ${proj.kind === 'drone' ? 'selected' : ''}>Drone</option>
              <option value="trap" ${proj.kind === 'trap' ? 'selected' : ''}>Trap</option>
            </select>
          </div>
          <div class="te-field">
            ${this._renderLabelWithInfo('Shape', '', { forId: 'te-pr-shape-mode' })}
            <select id="te-pr-shape-mode" class="te-select">
              <option value="default" ${shapeMode === 'default' ? 'selected' : ''}>As usual for the kind</option>
              <option value="custom" ${shapeMode === 'custom' ? 'selected' : ''}>Its own</option>
            </select>
            ${shapeMode === 'default' ? `<div class="te-section-note">${shapeHint}</div>` : ''}
          </div>
          ${shapeMode === 'custom' ? `
            ${this._renderSliderRow({ id: 'te-pr-sides', label: 'Sides (0 = circle)', value: proj.sides, min: 0, max: 16, step: 1, decimals: 0 })}
            <label class="te-check-row">
              <input type="checkbox" id="te-pr-star" ${proj.isStar ? 'checked' : ''} />
              ${this._renderLabelWithInfo('Drawn as a star', '', { cls: '' })}
            </label>
          ` : ''}
        </section>

        ${proj.kind === 'drone' ? `
          <section class="te-section">
            <button type="button" class="te-accordion-btn" id="te-pr-drone-toggle">
              <span>DRONE BEHAVIOUR</span>
              <span>${this.droneBehaviourOpen ? '▾' : '▸'}</span>
            </button>
            ${this.droneBehaviourOpen ? `
              <div class="te-accordion-body">
                <div class="te-field">
                  ${this._renderLabelWithInfo('Drone style', '', { forId: 'te-pr-drone-style' })}
                  <select id="te-pr-drone-style" class="te-select">
                    <option value="standard" ${droneStyle === 'standard' ? 'selected' : ''}>Standard (Overlord)</option>
                    <option value="swarm" ${droneStyle === 'swarm' ? 'selected' : ''}>Swarm (Battleship)</option>
                  </select>
                  <div class="te-section-note">${droneStyleHint}</div>
                </div>
                <label class="te-check-row">
                  <input type="checkbox" id="te-pr-follows" ${proj.droneBehavior.followsCursor ? 'checked' : ''} />
                  ${this._renderLabelWithInfo('Follows the cursor', '', { cls: '' })}
                </label>
                <label class="te-check-row">
                  <input type="checkbox" id="te-pr-repels" ${proj.droneBehavior.rightClickRepels ? 'checked' : ''} />
                  ${this._renderLabelWithInfo('Right click repels', '', { cls: '' })}
                </label>
                <label class="te-check-row">
                  <input type="checkbox" id="te-pr-factory" ${proj.droneBehavior.keepsDistance ? 'checked' : ''} />
                  ${this._renderLabelWithInfo('Keeps its distance (Factory)', '', { cls: '' })}
                </label>
                ${this._renderSliderRow({ id: 'te-pr-maxd', label: 'Max drones per barrel', value: proj.maxDrones || 4, min: 1, max: 120, step: 1, decimals: 0 })}
              </div>
            ` : ''}
          </section>
        ` : ''}

        ${proj.kind === 'trap' ? `
          <section class="te-section">
            ${this._renderSliderRow({ id: 'te-pr-drag', label: 'Trap brake drag', value: proj.trapDrag || 4.5, min: 0.5, max: 12, step: 0.5 })}
          </section>
        ` : ''}

        <section class="te-section">
          ${this._renderColorPickerBlock({
            prefix: 'proj',
            sameAsBody: proj.sameColorAsBody,
            teamLabel: 'Same color as the body',
            color: proj.color
          })}
          ${this._renderSliderRow({ id: 'te-pr-spin', label: 'Spin', value: proj.spinSpeed || 0, min: -18, max: 18, step: 0.5, unit: '/tick', decimals: 1 })}
        </section>

        <section class="te-section">
          <button type="button" class="te-accordion-btn" id="te-pr-burst-toggle">
            <span>BURST</span>
            <span>${this.burstSectionOpen ? '▾' : '▸'}</span>
          </button>
          ${this.burstSectionOpen ? `
            <div class="te-accordion-body">
              <label class="te-check-row">
                <input type="checkbox" id="te-pr-burst-rc" ${proj.burst.onRightClick ? 'checked' : ''} />
                ${this._renderLabelWithInfo('Right click sets it off', '', { cls: '' })}
              </label>
              <label class="te-check-row">
                <input type="checkbox" id="te-pr-burst-dest" ${proj.burst.onDestroy ? 'checked' : ''} />
                ${this._renderLabelWithInfo('Getting destroyed sets it off', '', { cls: '' })}
              </label>
              <label class="te-check-row">
                <input type="checkbox" id="te-pr-burst-exp" ${proj.burst.onExpire ? 'checked' : ''} />
                ${this._renderLabelWithInfo('Running out of time sets it off', '', { cls: '' })}
              </label>
              <div class="te-section-note">When off, it just disappears. Enable a trigger to fire its burst guns.</div>
              <div class="te-section-note">Attach barrels, parts or auto turrets on the left. They move with the projectile, e.g. a rear thruster for a rocket or a gun on a drone for a Factory minion.</div>
              <div class="te-section-note">Fired by ${firedByCount} barrel${firedByCount === 1 ? '' : 's'}. Size, damage, lifetime and the rest are set on each barrel.</div>
            </div>
          ` : ''}

          <div class="te-two-col te-mt-8">
            <button type="button" class="te-btn te-btn-cyan" id="te-pr-copy">Copy</button>
            <button type="button" class="te-btn te-btn-cyan" id="te-pr-dup">Duplicate</button>
          </div>
          <button type="button" class="te-btn te-btn-danger te-full-btn te-mt-8" id="te-pr-del">Delete projectile</button>
        </section>
      </div>
    `;

    panel.querySelector('#te-back-tank').addEventListener('click', () => this._exitProjectileEditor());

    const nameEl = panel.querySelector('#te-pr-name');
    nameEl.addEventListener('input', () => {
      proj.name = nameEl.value.slice(0, 32) || 'Projectile';
      const titleEl = panel.querySelector('.te-panel-title');
      if (titleEl) titleEl.textContent = proj.name.toUpperCase();
      this._commitChange({ recordHistory: false, rerenderLayers: true });
    });
    nameEl.addEventListener('change', () => this._commitChange({ rerenderLayers: true }));

    panel.querySelector('#te-pr-kind').addEventListener('change', (e) => {
      proj.kind = e.target.value;
      if (proj.shapeMode !== 'custom') {
        if (proj.kind === 'drone') { proj.sides = 3; proj.isStar = false; }
        else if (proj.kind === 'trap') { proj.sides = 3; proj.isStar = true; }
        else { proj.sides = 0; proj.isStar = false; }
      }
      if (proj.kind === 'drone') proj.maxDrones = proj.maxDrones || 4;
      if (proj.kind === 'trap') proj.trapDrag = proj.trapDrag || 4.5;
      this._commitChange({ rerenderLayers: true, rerenderInspector: true });
    });

    panel.querySelector('#te-pr-shape-mode').addEventListener('change', (e) => {
      proj.shapeMode = e.target.value === 'custom' ? 'custom' : 'default';
      if (proj.shapeMode === 'custom') {
        const eff = getProjectileEffectiveShape(proj);
        proj.sides = eff.sides;
        proj.isStar = eff.isStar;
      }
      this._commitChange({ rerenderLayers: true, rerenderInspector: true });
    });

    if (shapeMode === 'custom') {
      this._bindSlider(panel, 'te-pr-sides', {
        min: 0, max: 16, decimals: 0,
        onChange: v => { proj.sides = (v === 1 || v === 2) ? 3 : v; }
      });
      panel.querySelector('#te-pr-star').addEventListener('change', e => {
        proj.isStar = e.target.checked;
        this._commitChange({ rerenderLayers: true, rerenderInspector: true });
      });
    }

    if (proj.kind === 'drone') {
      panel.querySelector('#te-pr-drone-toggle').addEventListener('click', () => {
        this.droneBehaviourOpen = !this.droneBehaviourOpen;
        this._renderRightPanel();
      });
      if (this.droneBehaviourOpen) {
        panel.querySelector('#te-pr-drone-style').addEventListener('change', e => {
          proj.droneStyle = e.target.value === 'swarm' ? 'swarm' : 'standard';
          this._commitChange({ rerenderInspector: true });
        });
        panel.querySelector('#te-pr-follows').addEventListener('change', e => {
          proj.droneBehavior.followsCursor = e.target.checked;
          proj.isAutoDrone = !e.target.checked;
          this._commitChange();
        });
        panel.querySelector('#te-pr-repels').addEventListener('change', e => {
          proj.droneBehavior.rightClickRepels = e.target.checked;
          this._commitChange();
        });
        panel.querySelector('#te-pr-factory').addEventListener('change', e => {
          proj.droneBehavior.keepsDistance = e.target.checked;
          this._commitChange();
        });
        this._bindSlider(panel, 'te-pr-maxd', { min: 1, max: 120, decimals: 0, onChange: v => { proj.maxDrones = v; } });
      }
    }

    if (proj.kind === 'trap') {
      this._bindSlider(panel, 'te-pr-drag', { min: 0.5, max: 12, onChange: v => { proj.trapDrag = v; } });
    }

    this._bindColorPickerBlock(panel, 'proj', {
      getSame: () => proj.sameColorAsBody,
      setSame: v => { proj.sameColorAsBody = v; },
      getColor: () => proj.color,
      setColor: c => { proj.color = c; }
    });

    this._bindSlider(panel, 'te-pr-spin', {
      min: -18, max: 18, decimals: 1,
      onChange: v => { proj.spinSpeed = v; }
    });

    panel.querySelector('#te-pr-burst-toggle').addEventListener('click', () => {
      this.burstSectionOpen = !this.burstSectionOpen;
      this._renderRightPanel();
    });
    if (this.burstSectionOpen) {
      panel.querySelector('#te-pr-burst-rc').addEventListener('change', e => { proj.burst.onRightClick = e.target.checked; this._commitChange(); });
      panel.querySelector('#te-pr-burst-dest').addEventListener('change', e => { proj.burst.onDestroy = e.target.checked; this._commitChange(); });
      panel.querySelector('#te-pr-burst-exp').addEventListener('change', e => { proj.burst.onExpire = e.target.checked; this._commitChange(); });
    }

    const copyBtn = panel.querySelector('#te-pr-copy');
    copyBtn.addEventListener('click', () => {
      this.copiedProjectile = cloneDoc(proj);
      copyBtn.textContent = 'Copied';
      this._renderLeftPanel();
      setTimeout(() => { if (copyBtn) copyBtn.textContent = 'Copy'; }, 900);
    });

    panel.querySelector('#te-pr-dup').addEventListener('click', () => {
      const copy = cloneDoc(proj);
      copy.id = makeUniqueId('proj');
      copy.name = `${proj.name} Copy`;
      this.doc.projectiles.push(copy);
      this.editingProjectileId = copy.id;
      this.selection = { type: 'projectile', id: copy.id };
      this._commitChange({ rerenderLayers: true, rerenderInspector: true });
    });

    panel.querySelector('#te-pr-del').addEventListener('click', () => {
      this._deleteProjectile(proj.id);
    });
  }

  // ==================== CANVAS RENDERING & GIZMOS ====================

  _handleResize() {
    if (!this.canvas || !this.isOpen) return;
    const vp = this.container.querySelector('#te-viewport');
    if (!vp) return;
    const vw = vp.clientWidth;
    const vh = vp.clientHeight;
    if (vw <= 0 || vh <= 0) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.max(1, Math.floor(vw * dpr));
    const targetH = Math.max(1, Math.floor(vh * dpr));
    if (this.canvas.width !== targetW || this.canvas.height !== targetH) {
      this.canvas.width = targetW;
      this.canvas.height = targetH;
      this.canvas.style.width = `${vw}px`;
      this.canvas.style.height = `${vh}px`;
      this._renderCanvas();
    }
  }

  _worldToScreen(wx, wy) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = this.canvas.width / dpr;
    const ch = this.canvas.height / dpr;
    return {
      x: cw / 2 + this.panX + wx * this.zoom,
      y: ch / 2 + this.panY + wy * this.zoom
    };
  }

  _screenToWorld(sx, sy) {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = this.canvas.width / dpr;
    const ch = this.canvas.height / dpr;
    return {
      x: (sx - cw / 2 - this.panX) / this.zoom,
      y: (sy - ch / 2 - this.panY) / this.zoom
    };
  }

  _renderCanvas() {
    if (!this.ctx || !this.canvas) return;
    const vp = this.container?.querySelector('#te-viewport');
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (vp) {
      const vw = vp.clientWidth;
      const vh = vp.clientHeight;
      const targetW = Math.max(1, Math.floor(vw * dpr));
      const targetH = Math.max(1, Math.floor(vh * dpr));
      if (vw > 0 && vh > 0 && (this.canvas.width !== targetW || this.canvas.height !== targetH)) {
        this.canvas.width = targetW;
        this.canvas.height = targetH;
        this.canvas.style.width = `${vw}px`;
        this.canvas.style.height = `${vh}px`;
      }
    }
    const ctx = this.ctx;
    const cw = this.canvas.width / dpr;
    const ch = this.canvas.height / dpr;
    if (cw <= 1 || ch <= 1) return;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 1. Tactical blueprint grid background following current Light / Dark theme mode
    const isLight = Boolean(document.body?.classList?.contains('theme-light'));
    ctx.fillStyle = isLight ? '#dfe5ee' : '#151922';
    ctx.fillRect(0, 0, cw, ch);

    const origin = this._worldToScreen(0, 0);
    const spotR = Math.max(cw, ch) * 0.62;
    const spotGrad = ctx.createRadialGradient(origin.x, origin.y, 18, origin.x, origin.y, spotR);
    if (isLight) {
      spotGrad.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
      spotGrad.addColorStop(0.45, 'rgba(255, 255, 255, 0.14)');
      spotGrad.addColorStop(1, 'rgba(100, 116, 139, 0.14)');
    } else {
      spotGrad.addColorStop(0, 'rgba(56, 189, 248, 0.095)');
      spotGrad.addColorStop(0.38, 'rgba(148, 163, 184, 0.035)');
      spotGrad.addColorStop(1, 'rgba(7, 9, 14, 0.34)');
    }
    ctx.fillStyle = spotGrad;
    ctx.fillRect(0, 0, cw, ch);

    const gridStep = 50 * this.zoom;
    const majorStep = gridStep * 4;
    const ox = ((cw / 2 + this.panX) % gridStep + gridStep) % gridStep;
    const oy = ((ch / 2 + this.panY) % gridStep + gridStep) % gridStep;
    const mox = ((cw / 2 + this.panX) % majorStep + majorStep) % majorStep;
    const moy = ((ch / 2 + this.panY) % majorStep + majorStep) % majorStep;

    ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.06)' : 'rgba(255, 255, 255, 0.045)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = ox; x < cw; x += gridStep) {
      ctx.moveTo(Math.round(x) + 0.5, 0);
      ctx.lineTo(Math.round(x) + 0.5, ch);
    }
    for (let y = oy; y < ch; y += gridStep) {
      ctx.moveTo(0, Math.round(y) + 0.5);
      ctx.lineTo(cw, Math.round(y) + 0.5);
    }
    ctx.stroke();

    ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.09)';
    ctx.beginPath();
    for (let x = mox; x < cw; x += majorStep) {
      ctx.moveTo(Math.round(x) + 0.5, 0);
      ctx.lineTo(Math.round(x) + 0.5, ch);
    }
    for (let y = moy; y < ch; y += majorStep) {
      ctx.moveTo(0, Math.round(y) + 0.5);
      ctx.lineTo(cw, Math.round(y) + 0.5);
    }
    ctx.stroke();

    // Crosshair axes at world (0,0)
    ctx.strokeStyle = isLight ? 'rgba(2, 132, 199, 0.34)' : 'rgba(56, 189, 248, 0.28)';
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    ctx.moveTo(Math.round(origin.x) + 0.5, 0);
    ctx.lineTo(Math.round(origin.x) + 0.5, ch);
    ctx.moveTo(0, Math.round(origin.y) + 0.5);
    ctx.lineTo(cw, Math.round(origin.y) + 0.5);
    ctx.stroke();

    ctx.strokeStyle = isLight ? 'rgba(2, 132, 199, 0.72)' : 'rgba(56, 189, 248, 0.6)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(origin.x - 10, origin.y);
    ctx.lineTo(origin.x + 10, origin.y);
    ctx.moveTo(origin.x, origin.y - 10);
    ctx.lineTo(origin.x, origin.y + 10);
    ctx.stroke();

    if (!this.doc) {
      ctx.restore();
      return;
    }

    // 2. Transform into world space (2x game units: Basic body radius = 50, barrel = 96x40)
    ctx.save();
    ctx.translate(cw / 2 + this.panX, ch / 2 + this.panY);
    ctx.scale(this.zoom, this.zoom);

    const bodyTheme = this.getEffectiveBodyTheme();
    const activeProj = this._getActiveProjectile();
    const isBlankOtherworld = !activeProj && this.doc.customModel === 'otherworld_blank';
    const hasCustomModel = !activeProj && Boolean(this.doc.customModel || this.doc.realTankPhysics);
    const layers = this._getActiveLayers().filter(l => l && l.kind !== 'body');
    const lineW = 7.0;

    // Group turret children with their parent turret so barrels always render underneath the turret cap
    const turretIds = new Set(layers.filter(l => l.kind === 'turret').map(l => l.id));
    const topLayers = layers.filter(l => !l.parentId || !turretIds.has(l.parentId));
    const behind = topLayers.filter(l => (Number(l.zOrder) || 0) <= 0).sort((a, b) => (Number(a.zOrder) || 0) - (Number(b.zOrder) || 0));
    const front = topLayers.filter(l => (Number(l.zOrder) || 0) > 0).sort((a, b) => (Number(a.zOrder) || 0) - (Number(b.zOrder) || 0));

    const drawLayerWithChildren = (l) => {
      if (hasCustomModel && !isBlankOtherworld && l.kind === 'barrel' && l.isModelNativeBarrel) return;
      if (l.kind === 'turret') {
        const children = layers
          .filter(c => c.parentId === l.id)
          .sort((a, b) => (Number(a.zOrder) || 0) - (Number(b.zOrder) || 0));
        const underCap = children.filter(c => c.kind === 'barrel' || (Number(c.zOrder) || 0) <= (Number(l.zOrder) || 0));
        const overCap = children.filter(c => c.kind !== 'barrel' && (Number(c.zOrder) || 0) > (Number(l.zOrder) || 0));
        for (const c of underCap) this._drawEditorLayer(ctx, c, bodyTheme, lineW, layers);
        this._drawEditorLayer(ctx, l, bodyTheme, lineW, layers);
        for (const c of overCap) this._drawEditorLayer(ctx, c, bodyTheme, lineW, layers);
      } else {
        this._drawEditorLayer(ctx, l, bodyTheme, lineW, layers);
      }
    };

    for (const l of behind) drawLayerWithChildren(l);

    // Draw root body (Tank body in Tank Mode, or Projectile body in Projectile Mode)
    ctx.save();
    if (activeProj) {
      const projRadius = PROJECTILE_EDITOR_RADIUS;
      const effShape = getProjectileEffectiveShape(activeProj);
      const projUseBody = Boolean(activeProj.sameColorAsBody);
      const pFill = projUseBody ? bodyTheme.fill : (activeProj.color || '#00b2e1');
      const pStroke = projUseBody ? bodyTheme.stroke : computeStrokeColor(activeProj.color || '#00b2e1');
      const projSpinRad = ((Number(activeProj.spinSpeed) || 0) * 60 * DEG2RAD) * this.spinClock;
      drawPolygonPath(ctx, 0, 0, projRadius, effShape.sides, projSpinRad, effShape.isStar);
      ctx.fillStyle = applyCanvasFill(ctx, pFill, 0, 0, projRadius);
      ctx.strokeStyle = applyCanvasStroke(ctx, pFill, pStroke, 0, 0, projRadius);
      ctx.lineWidth = lineW;
      ctx.lineJoin = 'round';
      ctx.fill();
      ctx.stroke();
    } else if (hasCustomModel) {
      const bodyRadius = Math.max(20, Number(this.doc.body.size) || 50);
      const autoSpinRad = ((Number(this.doc.stats.autoRotate) || 0) * DEG2RAD) * this.spinClock;
      const rotRad = (this.doc.body.rotation || 0) * DEG2RAD + autoSpinRad;
      const rtp = this.doc.realTankPhysics || {};
      const allBlankHidden = isBlankOtherworld && rtp.hideBlankBasePlate && rtp.hideBlankTracks;
      if (allBlankHidden) {
        if (this.selection.type === 'body') {
          ctx.beginPath();
          ctx.arc(0, 0, bodyRadius, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(0, 178, 225, 0.55)';
          ctx.lineWidth = 2.5;
          ctx.setLineDash([8, 6]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      } else {
        drawCustomModelInCanvas(
          ctx,
          this.doc,
          0,
          0,
          bodyRadius,
          rotRad,
          rotRad,
          bodyTheme.fill,
          bodyTheme.stroke,
          {
            strokeWidth: Math.max(2.6, Math.min(5.2, bodyRadius * 0.085)),
            centerVisual: this.doc.customModel === 'gustav'
          }
        );
      }
    } else {
      const bodyRadius = Math.max(20, Number(this.doc.body.size) || 50);
      const autoSpinRad = ((Number(this.doc.stats.autoRotate) || 0) * DEG2RAD) * this.spinClock;
      const bodyRotRad = (this.doc.body.rotation || 0) * DEG2RAD + autoSpinRad;
      const bodyIsStar = Boolean(this.doc.body.isStar && (this.doc.body.sides || 0) >= 3);
      drawPolygonPath(ctx, 0, 0, bodyRadius, this.doc.body.sides, bodyRotRad, bodyIsStar);
      ctx.fillStyle = applyCanvasFill(ctx, bodyTheme.fill, 0, 0, bodyRadius);
      ctx.strokeStyle = applyCanvasStroke(ctx, bodyTheme.fill, bodyTheme.stroke, 0, 0, bodyRadius);
      ctx.lineWidth = lineW;
      ctx.lineJoin = 'round';
      ctx.fill();
      ctx.stroke();
      if (this.doc.bodyEmblem) {
        drawPreviewBodyEmblem(ctx, 0, 0, bodyRadius, bodyRotRad, this.doc.bodyEmblem, lineW * 0.85, this.spinClock);
      }
    }
    ctx.restore();

    for (const l of front) drawLayerWithChildren(l);

    // Ghost projectile preview for selected barrel
    const selLayer = this._getSelectedLayer();
    if (selLayer && selLayer.kind === 'barrel') {
      this._drawGhostProjectile(ctx, selLayer, bodyTheme, layers);
    }

    ctx.restore();

    // 3. Draw on-canvas gizmos in screen space (crisp constant pixel weights!)
    this._drawActiveGizmos(ctx);

    ctx.restore();
  }

  _drawEditorLayer(ctx, layer, bodyTheme, lineW, layers = null) {
    const activeLayers = layers || this._getActiveLayers();
    const tf = resolveEditorLayerTransform(layer, activeLayers);
    const useBody = Boolean(layer.sameColorAsBody);
    const shadedBody = (useBody && layer.kind === 'part') ? applyBodyShade(bodyTheme.fill, bodyTheme.stroke, layer.bodyShade) : null;
    const rawFill = useBody ? (shadedBody ? shadedBody.fill : bodyTheme.fill) : (layer.color || '#999999');
    const rawStroke = useBody
      ? (shadedBody ? shadedBody.stroke : bodyTheme.stroke)
      : (layer.kind === 'part' && layer.strokeColor ? layer.strokeColor : computeStrokeColor(layer.color || '#999999'));

    ctx.save();
    if (layer.kind === 'barrel') {
      ctx.translate(tf.worldX, tf.worldY);
      ctx.rotate(tf.worldAngleRad);
      const poly = getBarrelLocalPolygon(layer);
      const len = Math.max(8, Number(layer.length) || 96);
      const halfSpan = Math.max(len * 0.5, 20 * (Number(layer.widthBase) || 1));
      const minHalfW = 20 * Math.min(Math.max(0.08, Number(layer.widthBase) || 1), Math.max(0.08, Number(layer.widthTip) || 1));
      const isHiddenBarrel = Boolean(layer.mechanics?.hidden);
      if (isHiddenBarrel) {
        ctx.globalAlpha = 0.28;
        ctx.setLineDash([8, 6]);
      }
      ctx.beginPath();
      poly.forEach(([x, y], idx) => {
        if (idx === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = applyCanvasFill(ctx, rawFill, len * 0.5, 0, halfSpan);
      ctx.strokeStyle = applyCanvasStroke(ctx, rawFill, rawStroke, len * 0.5, 0, halfSpan);
      ctx.lineWidth = (Number.isFinite(Number(layer.strokeWidth)) && Number(layer.strokeWidth) > 0)
        ? Number(layer.strokeWidth)
        : Math.min(lineW, Math.max(2.0, minHalfW * 0.52));
      ctx.lineJoin = 'round';
      ctx.fill();
      ctx.stroke();
    } else if (layer.kind === 'part') {
      if (layer.partType === 'orbit_shield') {
        const os = layer.orbitShield || {};
        const bodyR = Math.max(20, Number(this.doc.body.size) || 50);
        const ringR = bodyR * (os.ringRadiusMultiplier ?? 1.88);
        const ringThick = Math.max(3, bodyR * (os.ringThicknessMultiplier ?? 0.22));
        const nodeR = bodyR * (os.nodeRadiusMultiplier ?? 0.50);
        const count = Math.max(1, Math.round(Number(os.count) || 2));
        const sides = os.nodeSides ?? layer.sides ?? 6;
        const baseAng = (os.initialAngle ?? (-Math.PI * 0.75)) + this.spinClock * (os.spinSpeed ?? 0.65);
        const nodeFill = layer.sameColorAsBody ? bodyTheme.fill : (os.nodeColor || layer.color || '#5c5c64');
        const nodeStroke = layer.sameColorAsBody ? bodyTheme.stroke : (os.nodeStroke || computeStrokeColor(nodeFill));
        ctx.translate(tf.worldX, tf.worldY);
        if (os.showRing !== false) {
          ctx.beginPath();
          ctx.arc(0, 0, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = os.ringColor || '#343444';
          ctx.lineWidth = ringThick;
          ctx.stroke();
        }
        const step = (Math.PI * 2) / count;
        for (let i = 0; i < count; i++) {
          const oa = baseAng + i * step;
          const nx = Math.cos(oa) * ringR;
          const ny = Math.sin(oa) * ringR;
          drawPolygonPath(ctx, nx, ny, nodeR, sides, oa + (os.nodeAngleOffset || 0), Boolean(layer.isStar));
          ctx.fillStyle = applyCanvasFill(ctx, nodeFill, nx, ny, nodeR);
          ctx.strokeStyle = applyCanvasStroke(ctx, nodeFill, nodeStroke, nx, ny, nodeR);
          ctx.lineWidth = lineW * 0.9;
          ctx.lineJoin = 'round';
          ctx.fill();
          ctx.stroke();
        }
      } else {
        ctx.translate(tf.worldX, tf.worldY);
        const editingThisPart = this.pointEditMode && this.selection.type === 'layer' && this.selection.id === layer.id;
        let rot = tf.worldAngleRad;
        if (layer.rotationMode === 'spin' && !editingThisPart) {
          rot += (Number(layer.spinSpeed) || 0) * DEG2RAD * this.spinClock;
        }
        const hasVerts = Array.isArray(layer.customVertices) && layer.customVertices.length >= 3;
        const bodyR = Math.max(20, Number(this.doc.body.size) || 50);
        let gradR = Math.max(0.8, Number(layer.size) || 30);
        if (hasVerts) {
          ctx.rotate(rot);
          let maxD = 0.8;
          layer.customVertices.forEach(([vx, vy]) => {
            const d = Math.hypot(Number(vx) || 0, Number(vy) || 0);
            if (d > maxD) maxD = d;
          });
          gradR = maxD;
        }
        const tracePartPath = () => {
          if (hasVerts) {
            ctx.beginPath();
            layer.customVertices.forEach(([vx, vy], idx) => {
              const x = Number(vx) || 0;
              const y = Number(vy) || 0;
              if (idx === 0) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            });
            ctx.closePath();
          } else {
            drawPolygonPath(ctx, 0, 0, gradR, layer.sides, rot, Boolean(layer.isStar));
          }
        };
        tracePartPath();
        const isBodyStrokePart = Boolean(layer.kind === 'part' && !useBody && layer.useBodyStroke);
        const isSharedGrad = Boolean(
          (useBody && rawFill && typeof rawFill === 'object' && rawFill.isGradient)
          || (isBodyStrokePart && ((bodyTheme.fill && typeof bodyTheme.fill === 'object' && bodyTheme.fill.isGradient) || (bodyTheme.stroke && typeof bodyTheme.stroke === 'object' && bodyTheme.stroke.isGradient)))
        );
        let gcx = 0;
        let gcy = 0;
        let gSpan = gradR;
        if (isSharedGrad) {
          if (hasVerts) {
            const cInv = Math.cos(-rot);
            const sInv = Math.sin(-rot);
            gcx = (-tf.worldX) * cInv - (-tf.worldY) * sInv;
            gcy = (-tf.worldX) * sInv + (-tf.worldY) * cInv;
          } else {
            gcx = -tf.worldX;
            gcy = -tf.worldY;
          }
          gSpan = bodyR * 1.2;
        }
        const bodyStrokeResolved = applyCanvasStroke(ctx, bodyTheme.fill, bodyTheme.stroke, gcx, gcy, isSharedGrad ? gSpan : bodyR * 1.2);
        const fillStyle = isBodyStrokePart ? bodyStrokeResolved : applyCanvasFill(ctx, rawFill, gcx, gcy, gSpan);
        const strokeStyle = applyCanvasStroke(ctx, rawFill, rawStroke, gcx, gcy, gSpan);
        const hasExplicitSW = layer.strokeWidth !== undefined && layer.strokeWidth !== null && Number.isFinite(Number(layer.strokeWidth)) && Number(layer.strokeWidth) >= 0;
        const partLineW = hasExplicitSW ? Number(layer.strokeWidth) : lineW;
        if (layer.partType === 'aura') {
          ctx.globalAlpha = clamp(layer.aura?.opacity ?? 0.25, 0.05, 0.85);
          ctx.fillStyle = fillStyle;
          ctx.fill();
          if (partLineW > 0) {
            ctx.globalAlpha = Math.min(1, (layer.aura?.opacity ?? 0.25) + 0.25);
            ctx.strokeStyle = strokeStyle;
            ctx.lineWidth = partLineW * 0.65;
            ctx.setLineDash([10, 6]);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = fillStyle;
          ctx.fill();
          if (shadedBody?.overlayTint) {
            ctx.fillStyle = shadedBody.overlayTint;
            ctx.fill();
          }
          if (Array.isArray(layer.detailLines) && layer.detailLines.length > 0) {
            ctx.save();
            ctx.clip();
            if (!hasVerts) ctx.rotate(rot);
            ctx.lineCap = 'round';
            for (let di = 0; di < layer.detailLines.length; di++) {
              const dl = layer.detailLines[di];
              if (!dl || dl.length < 5) continue;
              ctx.strokeStyle = dl[4] === '__BODY_STROKE__' ? bodyStrokeResolved : dl[4];
              ctx.lineWidth = Math.max(0.6, Number(dl[5]) || 1.2);
              ctx.beginPath();
              ctx.moveTo(Number(dl[0]) || 0, Number(dl[1]) || 0);
              ctx.lineTo(Number(dl[2]) || 0, Number(dl[3]) || 0);
              ctx.stroke();
            }
            ctx.restore();
            // Canvas restore() does not restore the current path — retrace the outer boundary before stroking!
            tracePartPath();
          }
          if (partLineW > 0) {
            ctx.strokeStyle = strokeStyle;
            ctx.lineWidth = partLineW;
            ctx.lineJoin = 'round';
            ctx.stroke();
          }
        }
      }
    } else if (layer.kind === 'turret') {
      // Auto Turret is a Group: this layer draws ONLY the circular mount body.
      // Its child barrel(s) are separate editable layers with parentId === layer.id.
      ctx.translate(tf.worldX, tf.worldY);
      ctx.rotate(tf.worldAngleRad);
      const mountR = Math.max(8, Number(layer.mountSize) || 22);
      ctx.beginPath();
      ctx.arc(0, 0, mountR, 0, Math.PI * 2);
      ctx.fillStyle = applyCanvasFill(ctx, rawFill, 0, 0, mountR);
      ctx.strokeStyle = applyCanvasStroke(ctx, rawFill, rawStroke, 0, 0, mountR);
      ctx.lineWidth = lineW * 0.9;
      ctx.lineJoin = 'round';
      ctx.fill();
      ctx.stroke();

      // Show a subtle facing indicator tick when the turret mount itself is selected
      if (this.selection.type === 'layer' && this.selection.id === layer.id) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(mountR * 0.82, 0);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  _drawGhostProjectile(ctx, layer, bodyTheme, layers = null) {
    if (!layer || !layer.fires || layer.fires === 'none') return;
    const activeLayers = layers || this._getActiveLayers();
    const tf = resolveEditorLayerTransform(layer, activeLayers);
    let proj = this.doc.projectiles.find(p => p.id === layer.fires);
    let isNecro = false;
    if (!proj && layer.fires === 'raised_shapes') {
      isNecro = true;
      proj = { kind: 'drone', shapeMode: 'custom', sides: 4, isStar: false, sameColorAsBody: false, color: '#ffe869', layers: [] };
    }
    if (!proj) return;

    const len = Math.max(10, Number(layer.length) || 96);
    const baseHalfW = 20 * Math.max(0.15, Number(layer.widthBase) || 1);
    const bulletSizeMult = Math.max(0.2, Number(layer.stats?.bulletSize) || 1);
    const ghostR = Math.max(6, baseHalfW * 0.9 * bulletSizeMult);
    const effShape = getProjectileEffectiveShape(proj);

    const rawFill = proj.sameColorAsBody ? bodyTheme.fill : (proj.color || '#00b2e1');
    const rawStroke = proj.sameColorAsBody ? bodyTheme.stroke : computeStrokeColor(proj.color || '#00b2e1');

    ctx.save();
    ctx.translate(tf.worldX, tf.worldY);
    ctx.rotate(tf.worldAngleRad);
    ctx.translate(len + ghostR * 0.8 + 8, 0);
    ctx.globalAlpha = 0.48;

    const subLayers = Array.isArray(proj.layers) ? proj.layers : [];
    const scale = ghostR / PROJECTILE_EDITOR_RADIUS;
    const drawMiniSubs = (predicate) => {
      if (!subLayers.length) return;
      ctx.save();
      ctx.scale(scale, scale);
      for (const sl of subLayers) {
        if (!sl || !predicate(sl)) continue;
        this._drawEditorLayer(ctx, sl, bodyTheme, 5.5 / Math.max(0.35, scale), subLayers);
      }
      ctx.restore();
    };

    drawMiniSubs(sl => (Number(sl.zOrder) || 0) <= 0);
    drawPolygonPath(ctx, 0, 0, ghostR, effShape.sides, isNecro ? Math.PI / 4 : 0, effShape.isStar);
    ctx.fillStyle = applyCanvasFill(ctx, rawFill, 0, 0, ghostR);
    ctx.strokeStyle = applyCanvasStroke(ctx, rawFill, rawStroke, 0, 0, ghostR);
    ctx.lineWidth = 5.5;
    ctx.lineJoin = 'round';
    ctx.fill();
    ctx.stroke();
    drawMiniSubs(sl => (Number(sl.zOrder) || 0) > 0);

    ctx.restore();
  }

  _getActiveHandles() {
    const handles = [];
    if (!this.doc) return handles;

    const activeProj = this._getActiveProjectile();
    if (!activeProj && this.selection.type === 'body') {
      const r = Math.max(20, Number(this.doc.body.size) || 50);
      const center = this._worldToScreen(0, 0);
      const ringR = Math.max(48, r * this.zoom + 24);
      const rotRad = (Number(this.doc.body.rotation) || 0) * DEG2RAD;
      handles.push({
        id: 'body_rotate',
        kind: 'rotate',
        x: center.x + Math.cos(rotRad) * ringR,
        y: center.y + Math.sin(rotRad) * ringR,
        ringCenter: center,
        ringR
      });
      handles.push({
        id: 'body_size',
        kind: 'size',
        x: center.x + r * this.zoom,
        y: center.y + r * this.zoom
      });
      return handles;
    }

    const layer = this._getSelectedLayer();
    if (!layer) return handles;
    const activeLayers = this._getActiveLayers();
    const tf = resolveEditorLayerTransform(layer, activeLayers);

    if (layer.kind === 'barrel') {
      const cos = Math.cos(tf.worldAngleRad);
      const sin = Math.sin(tf.worldAngleRad);
      const toScreen = (lx, ly) => this._worldToScreen(
        tf.worldX + lx * cos - ly * sin,
        tf.worldY + lx * sin + ly * cos
      );

      if (this.pointEditMode) {
        const poly = getBarrelLocalPolygon(layer);
        for (let i = 0; i < poly.length; i++) {
          const p = toScreen(poly[i][0], poly[i][1]);
          handles.push({ id: `vtx_${i}`, kind: 'vertex', index: i, x: p.x, y: p.y });
          const next = poly[(i + 1) % poly.length];
          const mid = toScreen((poly[i][0] + next[0]) * 0.5, (poly[i][1] + next[1]) * 0.5);
          handles.push({ id: `mid_${i}`, kind: 'midpoint', index: i, x: mid.x, y: mid.y });
        }
        return handles;
      }

      const pivS = this._worldToScreen(tf.pivotWorldX, tf.pivotWorldY);
      const ringR = Math.max(46, 36 * this.zoom);
      const rotX = pivS.x + cos * ringR;
      const rotY = pivS.y + sin * ringR;

      // 6 Yellow wireframe resize handles
      const len = Math.max(10, Number(layer.length) || 96);
      const hb = 20 * Math.max(0.15, Number(layer.widthBase) || 1);
      const ht = 20 * Math.max(0.15, Number(layer.widthTip) || 1);

      const hBaseTop = toScreen(0, -hb);
      const hBaseBot = toScreen(0, hb);
      const hTipTop = toScreen(len, -ht);
      const hTipBot = toScreen(len, ht);
      const hTipLen = toScreen(len, 0);
      const hMidW = toScreen(len * 0.5, -(hb + ht) * 0.5);

      handles.push(
        { id: 'width_base_top', kind: 'resize', x: hBaseTop.x, y: hBaseTop.y },
        { id: 'width_base_bot', kind: 'resize', x: hBaseBot.x, y: hBaseBot.y },
        { id: 'width_tip_top', kind: 'resize', x: hTipTop.x, y: hTipTop.y },
        { id: 'width_tip_bot', kind: 'resize', x: hTipBot.x, y: hTipBot.y },
        { id: 'length', kind: 'resize', x: hTipLen.x, y: hTipLen.y },
        { id: 'width_both', kind: 'resize', x: hMidW.x, y: hMidW.y }
      );

      // Red X (Gap) arrow & Green Y (Offset) arrow from barrel base center
      const baseS = toScreen(0, 0);
      const arrowLen = 46;
      handles.push({
        id: 'gap_x',
        kind: 'axis_x',
        origin: baseS,
        x: baseS.x + cos * arrowLen,
        y: baseS.y + sin * arrowLen
      });
      handles.push({
        id: 'offset_y',
        kind: 'axis_y',
        origin: baseS,
        x: baseS.x - sin * arrowLen,
        y: baseS.y + cos * arrowLen
      });

      // Purple rotation ring handle + draggable pivot dot
      handles.push({
        id: 'rotate',
        kind: 'rotate',
        x: rotX,
        y: rotY,
        ringCenter: pivS,
        ringR
      });
      handles.push({
        id: 'pivot',
        kind: 'pivot',
        x: pivS.x,
        y: pivS.y
      });
    } else if (layer.kind === 'part' || layer.kind === 'turret') {
      const cos = Math.cos(tf.worldAngleRad);
      const sin = Math.sin(tf.worldAngleRad);
      if (layer.kind === 'part' && layer.partType !== 'orbit_shield' && this.pointEditMode) {
        const toScreen = (lx, ly) => this._worldToScreen(
          tf.worldX + lx * cos - ly * sin,
          tf.worldY + lx * sin + ly * cos
        );
        const poly = getPartLocalPolygon(layer);
        for (let i = 0; i < poly.length; i++) {
          const p = toScreen(poly[i][0], poly[i][1]);
          handles.push({ id: `vtx_${i}`, kind: 'vertex', index: i, x: p.x, y: p.y });
          const next = poly[(i + 1) % poly.length];
          const mid = toScreen((poly[i][0] + next[0]) * 0.5, (poly[i][1] + next[1]) * 0.5);
          handles.push({ id: `mid_${i}`, kind: 'midpoint', index: i, x: mid.x, y: mid.y });
        }
        return handles;
      }

      const pivS = this._worldToScreen(tf.pivotWorldX, tf.pivotWorldY);
      const posS = this._worldToScreen(tf.worldX, tf.worldY);
      const r = layer.kind === 'part'
        ? Math.max(6, Number(layer.size) || 30)
        : Math.max(8, Number(layer.mountSize) || 22);
      const ringR = Math.max(44, r * this.zoom + 20);

      handles.push({
        id: 'part_size',
        kind: 'size',
        x: posS.x + r * this.zoom,
        y: posS.y + r * this.zoom
      });
      handles.push({
        id: 'part_off_x',
        kind: 'axis_x',
        origin: posS,
        x: posS.x + 44,
        y: posS.y
      });
      handles.push({
        id: 'part_off_y',
        kind: 'axis_y',
        origin: posS,
        x: posS.x,
        y: posS.y + 44
      });
      handles.push({
        id: 'rotate',
        kind: 'rotate',
        x: pivS.x + cos * ringR,
        y: pivS.y + sin * ringR,
        ringCenter: pivS,
        ringR
      });
      handles.push({ id: 'pivot', kind: 'pivot', x: pivS.x, y: pivS.y });
    }

    return handles;
  }

  _drawActiveGizmos(ctx) {
    const isLight = Boolean(document.body?.classList?.contains('theme-light'));
    const wireStroke = isLight ? 'rgba(15, 23, 42, 0.78)' : 'rgba(255, 255, 255, 0.92)';
    const multiStroke = isLight ? '#0284c7' : '#38bdf8';
    const activeProj = this._getActiveProjectile();
    const activeLayers = this._getActiveLayers();

    if (activeProj && this.selection.type === 'projectile') {
      const r = PROJECTILE_EDITOR_RADIUS * this.zoom;
      const c = this._worldToScreen(0, 0);
      ctx.save();
      ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.58)' : 'rgba(255,255,255,0.65)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(c.x - r, c.y - r, r * 2, r * 2);
      ctx.restore();
      return;
    }

    const handles = this._getActiveHandles();
    if (!handles.length) return;

    // Draw bounding wireframe first
    if (!activeProj && this.selection.type === 'body') {
      const r = Math.max(20, Number(this.doc.body.size) || 50) * this.zoom;
      const c = this._worldToScreen(0, 0);
      ctx.save();
      ctx.strokeStyle = wireStroke;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(c.x - r, c.y - r, r * 2, r * 2);
      ctx.restore();
    } else {
      // Draw secondary multi-selected layer outlines first
      const selectedLayers = this._getSelectedLayers();
      for (const other of selectedLayers) {
        if (other.id === this.selection.id) continue;
        const otf = resolveEditorLayerTransform(other, activeLayers);
        if (other.kind === 'barrel') {
          const ocos = Math.cos(otf.worldAngleRad);
          const osin = Math.sin(otf.worldAngleRad);
          const opoly = getBarrelLocalPolygon(other).map(([lx, ly]) => this._worldToScreen(
            otf.worldX + lx * ocos - ly * osin,
            otf.worldY + lx * osin + ly * ocos
          ));
          ctx.save();
          ctx.strokeStyle = multiStroke;
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 3]);
          ctx.beginPath();
          opoly.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        } else if (other.kind === 'part' && other.partType !== 'orbit_shield' && Array.isArray(other.customVertices) && other.customVertices.length >= 3) {
          const ocos = Math.cos(otf.worldAngleRad);
          const osin = Math.sin(otf.worldAngleRad);
          const opoly = other.customVertices.map(([lx, ly]) => this._worldToScreen(
            otf.worldX + lx * ocos - ly * osin,
            otf.worldY + lx * osin + ly * ocos
          ));
          ctx.save();
          ctx.strokeStyle = multiStroke;
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 3]);
          ctx.beginPath();
          opoly.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        } else if (other.kind === 'part' || other.kind === 'turret') {
          const opos = this._worldToScreen(otf.worldX, otf.worldY);
          const or = (other.kind === 'part' ? (Number(other.size) || 30) : (Number(other.mountSize) || 22)) * this.zoom;
          ctx.save();
          ctx.strokeStyle = multiStroke;
          ctx.lineWidth = 1.8;
          ctx.setLineDash([5, 3]);
          ctx.strokeRect(opos.x - or, opos.y - or, or * 2, or * 2);
          ctx.restore();
        }
      }

      const layer = this._getSelectedLayer();
      if (layer && layer.kind === 'barrel') {
        const tf = resolveEditorLayerTransform(layer, activeLayers);
        const cos = Math.cos(tf.worldAngleRad);
        const sin = Math.sin(tf.worldAngleRad);
        const poly = getBarrelLocalPolygon(layer).map(([lx, ly]) => this._worldToScreen(
          tf.worldX + lx * cos - ly * sin,
          tf.worldY + lx * sin + ly * cos
        ));
        ctx.save();
        ctx.strokeStyle = this.pointEditMode
          ? (isLight ? '#0284c7' : '#00e5ff')
          : (isLight ? '#d97706' : '#ffe44d');
        ctx.lineWidth = 2;
        ctx.beginPath();
        poly.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      } else if (layer && layer.kind === 'part' && layer.partType !== 'orbit_shield' && (this.pointEditMode || (Array.isArray(layer.customVertices) && layer.customVertices.length >= 3))) {
        const tf = resolveEditorLayerTransform(layer, activeLayers);
        const cos = Math.cos(tf.worldAngleRad);
        const sin = Math.sin(tf.worldAngleRad);
        const poly = getPartLocalPolygon(layer).map(([lx, ly]) => this._worldToScreen(
          tf.worldX + lx * cos - ly * sin,
          tf.worldY + lx * sin + ly * cos
        ));
        ctx.save();
        ctx.strokeStyle = this.pointEditMode
          ? (isLight ? '#0284c7' : '#00e5ff')
          : (isLight ? '#d97706' : '#ffe44d');
        ctx.lineWidth = 2;
        ctx.beginPath();
        poly.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      } else if (layer && (layer.kind === 'part' || layer.kind === 'turret')) {
        const tf = resolveEditorLayerTransform(layer, activeLayers);
        const posS = this._worldToScreen(tf.worldX, tf.worldY);
        const r = (layer.kind === 'part' ? (Number(layer.size) || 30) : (Number(layer.mountSize) || 22)) * this.zoom;
        ctx.save();
        ctx.strokeStyle = wireStroke;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 4]);
        ctx.strokeRect(posS.x - r, posS.y - r, r * 2, r * 2);
        ctx.restore();
      }
    }

    // Draw rotation ring
    const rotH = handles.find(h => h.kind === 'rotate');
    if (rotH && rotH.ringCenter) {
      ctx.save();
      ctx.strokeStyle = '#9b59ff';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.arc(rotH.ringCenter.x, rotH.ringCenter.y, rotH.ringR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Draw axis arrows
    for (const h of handles) {
      if (h.kind === 'axis_x' || h.kind === 'axis_y') {
        const color = h.kind === 'axis_x' ? '#ef4444' : '#22c55e';
        const ang = Math.atan2(h.y - h.origin.y, h.x - h.origin.x);
        ctx.save();
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(h.origin.x, h.origin.y);
        ctx.lineTo(h.x, h.y);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(h.x + Math.cos(ang) * 7, h.y + Math.sin(ang) * 7);
        ctx.lineTo(h.x + Math.cos(ang + 2.4) * 9, h.y + Math.sin(ang + 2.4) * 9);
        ctx.lineTo(h.x + Math.cos(ang - 2.4) * 9, h.y + Math.sin(ang - 2.4) * 9);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Draw handles
    for (const h of handles) {
      if (h.kind === 'axis_x' || h.kind === 'axis_y') continue;
      const isHover = this.hoverHandle && this.hoverHandle.id === h.id;
      ctx.save();
      if (h.kind === 'rotate') {
        ctx.fillStyle = isHover ? '#d8b4fe' : '#a855f7';
        ctx.strokeStyle = '#2e1065';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(h.x, h.y, isHover ? 7.5 : 6.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (h.kind === 'pivot') {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = '#9b59ff';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(h.x, h.y, isHover ? 7 : 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#9b59ff';
        ctx.beginPath();
        ctx.arc(h.x, h.y, 2.4, 0, Math.PI * 2);
        ctx.fill();
      } else if (h.kind === 'resize' || h.kind === 'size') {
        const s = isHover ? 11 : 9;
        ctx.fillStyle = h.kind === 'size' ? '#ffffff' : '#ffe44d';
        ctx.strokeStyle = '#262626';
        ctx.lineWidth = 2;
        ctx.fillRect(h.x - s / 2, h.y - s / 2, s, s);
        ctx.strokeRect(h.x - s / 2, h.y - s / 2, s, s);
      } else if (h.kind === 'vertex') {
        ctx.fillStyle = isHover ? '#fde047' : '#22d3ee';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(h.x, h.y, isHover ? 7.5 : 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (h.kind === 'midpoint') {
        ctx.fillStyle = isHover ? '#22c55e' : 'rgba(255,255,255,0.85)';
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(h.x, h.y, isHover ? 6 : 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  _bindCanvasEvents() {
    const c = this.canvas;
    const getPos = (e) => {
      const rect = c.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const hitHandle = (sx, sy) => {
      const handles = this._getActiveHandles();
      for (let i = handles.length - 1; i >= 0; i--) {
        const h = handles[i];
        const hitR = h.kind === 'axis_x' || h.kind === 'axis_y' ? 14 : 11;
        if (Math.hypot(sx - h.x, sy - h.y) <= hitR) return h;
      }
      return null;
    };

    c.addEventListener('wheel', (e) => {
      e.preventDefault();
      const pos = getPos(e);
      const before = this._screenToWorld(pos.x, pos.y);
      const factor = e.deltaY < 0 ? 1.12 : (1 / 1.12);
      this.zoom = clamp(this.zoom * factor, 0.35, 6.0);
      const after = this._worldToScreen(before.x, before.y);
      this.panX += pos.x - after.x;
      this.panY += pos.y - after.y;
      this._updateTopBar();
    }, { passive: false });

    c.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (!this.doc) return;
      const pos = getPos(e);
      if (this.pointEditMode) {
        const h = hitHandle(pos.x, pos.y);
        const layer = this._getSelectedLayer();
        if (h && h.kind === 'vertex' && layer && Array.isArray(layer.customVertices) && layer.customVertices.length > 3) {
          layer.customVertices.splice(h.index, 1);
          this._commitChange({ rerenderInspector: true });
          return;
        }
      }
      const w = this._screenToWorld(pos.x, pos.y);
      const hitLayer = this._hitTestCanvasObject(w.x, w.y);
      const activeProj = this._getActiveProjectile();
      if (hitLayer && hitLayer !== 'body') {
        if (!this.selectedLayerIds.has(hitLayer.id)) {
          this.selectItem('layer', hitLayer.id);
        }
        this._showLayerContextMenu(hitLayer.id, e.clientX, e.clientY);
      } else {
        if (hitLayer === 'body') {
          if (activeProj) this.selectItem('projectile', activeProj.id);
          else this.selectItem('body');
        }
        this._showBodyContextMenu(e.clientX, e.clientY);
      }
    });

    c.addEventListener('pointerdown', (e) => {
      if (e.button === 2) return;
      this._hideContextMenu();
      const pos = getPos(e);
      c.setPointerCapture(e.pointerId);

      // Middle click or Space+drag pans viewport
      if (e.button === 1 || this.spaceDown) {
        this.dragState = { mode: 'pan', startX: pos.x, startY: pos.y, origPanX: this.panX, origPanY: this.panY };
        return;
      }

      // Check gizmo handle hit
      const h = hitHandle(pos.x, pos.y);
      if (h) {
        const layer = this._getSelectedLayer();
        if (h.kind === 'midpoint' && layer && this.pointEditMode) {
          const poly = getLayerLocalPolygon(layer);
          const maxVerts = layer.kind === 'part' ? 24 : 16;
          if (poly.length >= 3 && poly.length < maxVerts) {
            const a = poly[h.index];
            const b = poly[(h.index + 1) % poly.length];
            poly.splice(h.index + 1, 0, [roundTo((a[0] + b[0]) * 0.5, 1), roundTo((a[1] + b[1]) * 0.5, 1)]);
            layer.customVertices = poly;
            this.dragState = {
              mode: 'handle',
              handle: { ...h, kind: 'vertex', index: h.index + 1 },
              startScreen: pos,
              startWorld: this._screenToWorld(pos.x, pos.y),
              origDoc: cloneDoc(this.doc)
            };
            this._commitChange({ recordHistory: false });
          }
          return;
        }
        if (h.kind === 'vertex' && e.shiftKey && layer && Array.isArray(layer.customVertices) && layer.customVertices.length > 3) {
          layer.customVertices.splice(h.index, 1);
          this._commitChange({ rerenderInspector: true });
          return;
        }
        this.dragState = {
          mode: 'handle',
          handle: h,
          startScreen: pos,
          startWorld: this._screenToWorld(pos.x, pos.y),
          origDoc: cloneDoc(this.doc)
        };
        return;
      }

      // Hit-test layers & body on canvas
      const w = this._screenToWorld(pos.x, pos.y);
      const hitLayer = this._hitTestCanvasObject(w.x, w.y);
      const activeProj = this._getActiveProjectile();
      if (hitLayer === 'body') {
        if (activeProj) this.selectItem('projectile', activeProj.id);
        else this.selectItem('body');
      } else if (hitLayer) {
        this.selectItem('layer', hitLayer.id, {
          ctrlKey: e.ctrlKey,
          metaKey: e.metaKey,
          shiftKey: e.shiftKey,
          fromList: false
        });
      } else {
        // Dragging empty background pans canvas; simple click returns to root (tank or active projectile)
        this.dragState = { mode: 'pan_or_root', startX: pos.x, startY: pos.y, origPanX: this.panX, origPanY: this.panY, moved: false };
      }
    });

    c.addEventListener('pointermove', (e) => {
      const pos = getPos(e);
      if (!this.dragState) {
        this.hoverHandle = hitHandle(pos.x, pos.y);
        c.style.cursor = this.spaceDown ? 'grab' : (this.hoverHandle ? 'pointer' : 'default');
        return;
      }

      if (this.dragState.mode === 'pan' || this.dragState.mode === 'pan_or_root') {
        const dx = pos.x - this.dragState.startX;
        const dy = pos.y - this.dragState.startY;
        if (Math.hypot(dx, dy) > 4) this.dragState.moved = true;
        this.panX = this.dragState.origPanX + dx;
        this.panY = this.dragState.origPanY + dy;
        return;
      }

      if (this.dragState.mode === 'handle') {
        this._applyHandleDrag(pos, e.altKey);
      }
    });

    const endDrag = () => {
      if (!this.dragState) return;
      const mode = this.dragState.mode;
      const moved = this.dragState.moved;
      this.dragState = null;
      this._setTooltip(null);
      if (mode === 'pan_or_root' && !moved) {
        const activeProj = this._getActiveProjectile();
        if (activeProj) this.selectItem('projectile', activeProj.id);
        else this.selectItem('tank');
      } else if (mode === 'handle') {
        this._commitChange({ rerenderInspector: true });
      }
    };

    c.addEventListener('pointerup', endDrag);
    c.addEventListener('pointercancel', endDrag);
  }

  _hitTestCanvasObject(wx, wy) {
    if (!this.doc) return null;
    const activeProj = this._getActiveProjectile();
    const isBlankOtherworld = !activeProj && this.doc.customModel === 'otherworld_blank';
    const hasCustomModel = !activeProj && Boolean(this.doc.customModel || this.doc.realTankPhysics);
    const layers = this._getActiveLayers().filter(l => l && l.kind !== 'body');
    const turretIds = new Set(layers.filter(l => l.kind === 'turret').map(l => l.id));
    const topLayers = layers.filter(l => !l.parentId || !turretIds.has(l.parentId));
    const front = topLayers.filter(l => (Number(l.zOrder) || 0) > 0).sort((a, b) => (Number(b.zOrder) || 0) - (Number(a.zOrder) || 0));
    const behind = topLayers.filter(l => (Number(l.zOrder) || 0) <= 0).sort((a, b) => (Number(b.zOrder) || 0) - (Number(a.zOrder) || 0));

    const hitSingle = (l) => {
      if (hasCustomModel && !isBlankOtherworld && l.kind === 'barrel' && l.isModelNativeBarrel) return false;
      const tf = resolveEditorLayerTransform(l, layers);
      const dx = wx - tf.worldX;
      const dy = wy - tf.worldY;
      if (l.kind === 'barrel') {
        const cos = Math.cos(-tf.worldAngleRad);
        const sin = Math.sin(-tf.worldAngleRad);
        const lx = dx * cos - dy * sin;
        const ly = dx * sin + dy * cos;
        return pointInPolygon(lx, ly, getBarrelLocalPolygon(l));
      }
      if (l.kind === 'part' && l.partType !== 'orbit_shield' && Array.isArray(l.customVertices) && l.customVertices.length >= 3) {
        const cos = Math.cos(-tf.worldAngleRad);
        const sin = Math.sin(-tf.worldAngleRad);
        const lx = dx * cos - dy * sin;
        const ly = dx * sin + dy * cos;
        return pointInPolygon(lx, ly, l.customVertices);
      }
      const r = l.kind === 'part' ? (Number(l.size) || 30) : (Number(l.mountSize) || 22);
      return Math.hypot(dx, dy) <= Math.max(10, r);
    };

    const hitTopOrChildren = (l) => {
      if (l.kind === 'turret') {
        const children = layers
          .filter(c => c.parentId === l.id)
          .sort((a, b) => (Number(b.zOrder) || 0) - (Number(a.zOrder) || 0));
        const overCap = children.filter(c => c.kind !== 'barrel' && (Number(c.zOrder) || 0) > (Number(l.zOrder) || 0));
        const underCap = children.filter(c => c.kind === 'barrel' || (Number(c.zOrder) || 0) <= (Number(l.zOrder) || 0));
        for (const c of overCap) if (hitSingle(c)) return c;
        if (hitSingle(l)) return l;
        for (const c of underCap) if (hitSingle(c)) return c;
        return null;
      }
      return hitSingle(l) ? l : null;
    };

    for (const l of front) {
      const hit = hitTopOrChildren(l);
      if (hit) return hit;
    }
    const bodyR = activeProj ? PROJECTILE_EDITOR_RADIUS : Math.max(20, Number(this.doc.body.size) || 50);
    if (isBlankOtherworld) {
      const rtp = this.doc.realTankPhysics || {};
      if (!(rtp.hideBlankBasePlate && rtp.hideBlankTracks)) {
        const rotRad = -((Number(this.doc.body.rotation) || 0) * DEG2RAD);
        const bx = wx * Math.cos(rotRad) - wy * Math.sin(rotRad);
        const by = wx * Math.sin(rotRad) + wy * Math.cos(rotRad);
        const hx = bodyR * 1.18 * (Number(rtp.hullLengthScale) || 1);
        const hy = bodyR * 0.80 * (Number(rtp.hullWidthScale) || 1);
        if (Math.abs(bx) <= hx && Math.abs(by) <= hy) return 'body';
      }
    } else if (Math.hypot(wx, wy) <= bodyR) {
      return 'body';
    }
    for (const l of behind) {
      const hit = hitTopOrChildren(l);
      if (hit) return hit;
    }
    return null;
  }

  _applyHandleDrag(screenPos, altBypass = false) {
    const h = this.dragState.handle;
    const w = this._screenToWorld(screenPos.x, screenPos.y);
    const snapPos = (v, base = null) => this._snapPos(v, base, altBypass);
    const snapRot = (v, base = null) => this._snapRot(v, base, altBypass);
    const activeProj = this._getActiveProjectile();

    if (!activeProj && this.selection.type === 'body') {
      const origBody = this.dragState.origDoc.body || this.doc.body;
      if (h.id === 'body_rotate') {
        const deg = this._wrapAngleDeg(snapRot(Math.atan2(w.y, w.x) * RAD2DEG, Number(origBody.rotation) || 0));
        this.doc.body.rotation = deg;
        this.doc.body.angle = deg;
        this._setTooltip(screenPos, `Rotation: ${deg}°`);
      } else if (h.id === 'body_size') {
        const size = clamp(snapPos(Math.max(Math.abs(w.x), Math.abs(w.y)), Number(origBody.size) || 50), 20, 150);
        this.doc.body.size = size;
        this._setTooltip(screenPos, `Body size: ${size}`);
      }
      this._commitChange({ recordHistory: false });
      return;
    }

    const layer = this._getSelectedLayer();
    if (!layer) return;
    const activeLayers = this._getActiveLayers();
    const origLayers = activeProj
      ? ((this.dragState.origDoc.projectiles || []).find(p => p.id === activeProj.id)?.layers || [])
      : (this.dragState.origDoc.layers || []);
    const origLayer = origLayers.find(l => l.id === layer.id);
    if (!origLayer) return;

    const tf = resolveEditorLayerTransform(layer, activeLayers);
    const origTf = resolveEditorLayerTransform(origLayer, origLayers);
    const parentTf = layer.parentId
      ? resolveEditorLayerTransform(activeLayers.find(l => l.id === layer.parentId), activeLayers)
      : { worldX: 0, worldY: 0, worldAngleRad: 0 };

    const selectedLayers = this._getSelectedLayers();
    const isMulti = selectedLayers.length > 1;
    const selIdSet = new Set(selectedLayers.map(l => l.id));
    const otherTopLayers = isMulti
      ? selectedLayers.filter(l => l.id !== layer.id && !(l.parentId && selIdSet.has(l.parentId)))
      : [];

    const applyWorldDeltaToOthers = (dwx, dwy) => {
      if (!otherTopLayers.length) return;
      for (const other of otherTopLayers) {
        const origOther = origLayers.find(l => l.id === other.id);
        if (!origOther) continue;
        if (other.kind === 'barrel') {
          const oTf = resolveEditorLayerTransform(origOther, origLayers);
          const dGap = dwx * Math.cos(oTf.worldAngleRad) + dwy * Math.sin(oTf.worldAngleRad);
          const dOff = -dwx * Math.sin(oTf.worldAngleRad) + dwy * Math.cos(oTf.worldAngleRad);
          other.gap = clamp(roundTo((Number(origOther.gap) || 0) + dGap, 3), -150, 150);
          other.offset = clamp(roundTo((Number(origOther.offset) || 0) + dOff, 3), -150, 150);
        } else {
          const oParentTf = origOther.parentId
            ? resolveEditorLayerTransform(origLayers.find(l => l.id === origOther.parentId), origLayers)
            : { worldX: 0, worldY: 0, worldAngleRad: 0 };
          const pCos = Math.cos(-oParentTf.worldAngleRad);
          const pSin = Math.sin(-oParentTf.worldAngleRad);
          const lx = dwx * pCos - dwy * pSin;
          const ly = dwx * pSin + dwy * pCos;
          other.offsetX = clamp(roundTo((Number(origOther.offsetX) || 0) + lx, 3), -150, 150);
          other.offsetY = clamp(roundTo((Number(origOther.offsetY) || 0) + ly, 3), -150, 150);
        }
      }
    };

    const applyRotDeltaToOthers = (deltaDeg) => {
      if (!otherTopLayers.length) return;
      for (const other of otherTopLayers) {
        const origOther = origLayers.find(l => l.id === other.id);
        if (!origOther) continue;
        other.angle = this._wrapAngleDeg((Number(origOther.angle) || 0) + deltaDeg);
      }
    };

    const applyPivotDeltaToOthers = (dpx, dpy) => {
      if (!otherTopLayers.length) return;
      for (const other of otherTopLayers) {
        const origOther = origLayers.find(l => l.id === other.id);
        if (!origOther) continue;
        other.pivotX = clamp(roundTo((Number(origOther.pivotX) || 0) + dpx, 3), -150, 150);
        other.pivotY = clamp(roundTo((Number(origOther.pivotY) || 0) + dpy, 3), -150, 150);
      }
    };

    if (layer.kind === 'barrel') {
      const cos = Math.cos(-tf.worldAngleRad);
      const sin = Math.sin(-tf.worldAngleRad);
      const relX = (w.x - tf.worldX) * cos - (w.y - tf.worldY) * sin;
      const relY = (w.x - tf.worldX) * sin + (w.y - tf.worldY) * cos;

      if (h.kind === 'vertex') {
        const origPoly = getBarrelLocalPolygon(origLayer);
        const origPt = origPoly[h.index] || [0, 0];
        const poly = getBarrelLocalPolygon(layer);
        poly[h.index] = [snapPos(relX, origPt[0]), snapPos(relY, origPt[1])];
        layer.customVertices = poly;
        this._setTooltip(screenPos, `Point ${h.index + 1}: ${poly[h.index][0]}, ${poly[h.index][1]}`);
      } else if (h.id === 'rotate') {
        const worldAng = Math.atan2(w.y - tf.pivotWorldY, w.x - tf.pivotWorldX) * RAD2DEG;
        const origAng = Number(origLayer.angle) || 0;
        const rawLocalAng = worldAng - parentTf.worldAngleRad * RAD2DEG;
        const snappedAng = snapRot(rawLocalAng, origAng);
        layer.angle = this._wrapAngleDeg(snappedAng);
        const deltaDeg = snappedAng - origAng;
        applyRotDeltaToOthers(deltaDeg);
        this._setTooltip(screenPos, isMulti ? `Rotate (${selectedLayers.length}): ${deltaDeg >= 0 ? '+' : ''}${roundTo(deltaDeg, 2)}°` : `Angle: ${roundTo(layer.angle, 2)}°`);
      } else if (h.id === 'pivot') {
        const pCos = Math.cos(-parentTf.worldAngleRad);
        const pSin = Math.sin(-parentTf.worldAngleRad);
        const px = (w.x - parentTf.worldX) * pCos - (w.y - parentTf.worldY) * pSin;
        const py = (w.x - parentTf.worldX) * pSin + (w.y - parentTf.worldY) * pCos;
        const origPx = Number(origLayer.pivotX) || 0;
        const origPy = Number(origLayer.pivotY) || 0;
        layer.pivotX = clamp(snapPos(px, origPx), -150, 150);
        layer.pivotY = clamp(snapPos(py, origPy), -150, 150);
        applyPivotDeltaToOthers(layer.pivotX - origPx, layer.pivotY - origPy);
        this._setTooltip(screenPos, `Pivot: ${layer.pivotX}, ${layer.pivotY}`);
      } else if (h.id === 'length') {
        const origLen = Number(origLayer.length) || 96;
        const origWb = Number(origLayer.widthBase) || 1;
        const origWt = Number(origLayer.widthTip) || 1;
        layer.length = clamp(snapPos(relX, origLen), 10, 260);
        if (Array.isArray(origLayer.customVertices) && origLayer.customVertices.length >= 3) {
          layer.customVertices = remapBarrelVertices(origLayer.customVertices, origLen, origWb, origWt, layer.length, layer.widthBase, layer.widthTip);
        }
        const dLen = layer.length - origLen;
        if (isMulti) {
          for (const other of selectedLayers) {
            if (other.id === layer.id || other.kind !== 'barrel') continue;
            const origOther = origLayers.find(l => l.id === other.id);
            if (origOther) {
              const ooLen = Number(origOther.length) || 96;
              other.length = clamp(roundTo(ooLen + dLen, 3), 10, 260);
              if (Array.isArray(origOther.customVertices) && origOther.customVertices.length >= 3) {
                other.customVertices = remapBarrelVertices(origOther.customVertices, ooLen, origOther.widthBase, origOther.widthTip, other.length, other.widthBase, other.widthTip);
              }
            }
          }
        }
        this._setTooltip(screenPos, `Length: ${layer.length}`);
      } else if (h.id === 'width_base_top' || h.id === 'width_base_bot') {
        const origLen = Number(origLayer.length) || 96;
        const origWb = Number(origLayer.widthBase) || 1;
        const origWt = Number(origLayer.widthTip) || 1;
        const snappedHalf = snapPos(Math.abs(relY), origWb * 20);
        layer.widthBase = clamp(roundTo(snappedHalf / 20, 3), 0.15, 4.5);
        if (Array.isArray(origLayer.customVertices) && origLayer.customVertices.length >= 3) {
          layer.customVertices = remapBarrelVertices(origLayer.customVertices, origLen, origWb, origWt, layer.length, layer.widthBase, layer.widthTip);
        }
        const dWb = layer.widthBase - origWb;
        if (isMulti) {
          for (const other of selectedLayers) {
            if (other.id === layer.id || other.kind !== 'barrel') continue;
            const origOther = origLayers.find(l => l.id === other.id);
            if (origOther) {
              const ooWb = Number(origOther.widthBase) || 1;
              other.widthBase = clamp(roundTo(ooWb + dWb, 3), 0.15, 4.5);
              if (Array.isArray(origOther.customVertices) && origOther.customVertices.length >= 3) {
                other.customVertices = remapBarrelVertices(origOther.customVertices, origOther.length, ooWb, origOther.widthTip, other.length, other.widthBase, other.widthTip);
              }
            }
          }
        }
        this._setTooltip(screenPos, `Width base: ${layer.widthBase}x`);
      } else if (h.id === 'width_tip_top' || h.id === 'width_tip_bot') {
        const origLen = Number(origLayer.length) || 96;
        const origWb = Number(origLayer.widthBase) || 1;
        const origWt = Number(origLayer.widthTip) || 1;
        const snappedHalf = snapPos(Math.abs(relY), origWt * 20);
        layer.widthTip = clamp(roundTo(snappedHalf / 20, 3), 0.15, 4.5);
        if (Array.isArray(origLayer.customVertices) && origLayer.customVertices.length >= 3) {
          layer.customVertices = remapBarrelVertices(origLayer.customVertices, origLen, origWb, origWt, layer.length, layer.widthBase, layer.widthTip);
        }
        const dWt = layer.widthTip - origWt;
        if (isMulti) {
          for (const other of selectedLayers) {
            if (other.id === layer.id || other.kind !== 'barrel') continue;
            const origOther = origLayers.find(l => l.id === other.id);
            if (origOther) {
              const ooWt = Number(origOther.widthTip) || 1;
              other.widthTip = clamp(roundTo(ooWt + dWt, 3), 0.15, 4.5);
              if (Array.isArray(origOther.customVertices) && origOther.customVertices.length >= 3) {
                other.customVertices = remapBarrelVertices(origOther.customVertices, origOther.length, origOther.widthBase, ooWt, other.length, other.widthBase, other.widthTip);
              }
            }
          }
        }
        this._setTooltip(screenPos, `Width tip: ${layer.widthTip}x`);
      } else if (h.id === 'width_both') {
        const origLen = Number(origLayer.length) || 96;
        const origWb = Number(origLayer.widthBase) || 1;
        const origWt = Number(origLayer.widthTip) || 1;
        const snappedHalf = snapPos(Math.abs(relY), origWb * 20);
        const v = clamp(roundTo(snappedHalf / 20, 3), 0.15, 4.5);
        const dW = v - origWb;
        layer.widthBase = v;
        layer.widthTip = v;
        if (Array.isArray(origLayer.customVertices) && origLayer.customVertices.length >= 3) {
          layer.customVertices = remapBarrelVertices(origLayer.customVertices, origLen, origWb, origWt, layer.length, layer.widthBase, layer.widthTip);
        }
        if (isMulti) {
          for (const other of selectedLayers) {
            if (other.id === layer.id || other.kind !== 'barrel') continue;
            const origOther = origLayers.find(l => l.id === other.id);
            if (origOther) {
              const ooWb = Number(origOther.widthBase) || 1;
              const ooWt = Number(origOther.widthTip) || 1;
              other.widthBase = clamp(roundTo(ooWb + dW, 3), 0.15, 4.5);
              other.widthTip = clamp(roundTo(ooWt + dW, 3), 0.15, 4.5);
              if (Array.isArray(origOther.customVertices) && origOther.customVertices.length >= 3) {
                other.customVertices = remapBarrelVertices(origOther.customVertices, origOther.length, ooWb, ooWt, other.length, other.widthBase, other.widthTip);
              }
            }
          }
        }
        this._setTooltip(screenPos, `Width: ${v}x`);
      } else if (h.id === 'gap_x') {
        const deltaW = { x: w.x - this.dragState.startWorld.x, y: w.y - this.dragState.startWorld.y };
        const proj = deltaW.x * Math.cos(origTf.worldAngleRad) + deltaW.y * Math.sin(origTf.worldAngleRad);
        const origGap = Number(origLayer.gap) || 0;
        layer.gap = clamp(snapPos(origGap + proj, origGap), -150, 150);
        const dGap = layer.gap - origGap;
        applyWorldDeltaToOthers(dGap * Math.cos(origTf.worldAngleRad), dGap * Math.sin(origTf.worldAngleRad));
        this._setTooltip(screenPos, isMulti ? `Move (${selectedLayers.length}): ${dGap >= 0 ? '+' : ''}${roundTo(dGap, 2)}` : `Gap: ${layer.gap}`);
      } else if (h.id === 'offset_y') {
        const deltaW = { x: w.x - this.dragState.startWorld.x, y: w.y - this.dragState.startWorld.y };
        const proj = -deltaW.x * Math.sin(origTf.worldAngleRad) + deltaW.y * Math.cos(origTf.worldAngleRad);
        const origOff = Number(origLayer.offset) || 0;
        layer.offset = clamp(snapPos(origOff + proj, origOff), -150, 150);
        const dOff = layer.offset - origOff;
        applyWorldDeltaToOthers(-dOff * Math.sin(origTf.worldAngleRad), dOff * Math.cos(origTf.worldAngleRad));
        this._setTooltip(screenPos, isMulti ? `Move (${selectedLayers.length}): ${dOff >= 0 ? '+' : ''}${roundTo(dOff, 2)}` : `Offset: ${layer.offset}`);
      }
    } else if (layer.kind === 'part' || layer.kind === 'turret') {
      if (h.kind === 'vertex' && layer.kind === 'part' && layer.partType !== 'orbit_shield') {
        const cos = Math.cos(-tf.worldAngleRad);
        const sin = Math.sin(-tf.worldAngleRad);
        const relX = (w.x - tf.worldX) * cos - (w.y - tf.worldY) * sin;
        const relY = (w.x - tf.worldX) * sin + (w.y - tf.worldY) * cos;
        const origPoly = getPartLocalPolygon(origLayer);
        const origPt = origPoly[h.index] || [0, 0];
        const poly = getPartLocalPolygon(layer);
        poly[h.index] = [snapPos(relX, origPt[0]), snapPos(relY, origPt[1])];
        layer.customVertices = poly;
        this._setTooltip(screenPos, `Point ${h.index + 1}: ${poly[h.index][0]}, ${poly[h.index][1]}`);
      } else if (h.id === 'rotate') {
        const worldAng = Math.atan2(w.y - tf.pivotWorldY, w.x - tf.pivotWorldX) * RAD2DEG;
        const origAng = Number(origLayer.angle) || 0;
        const rawLocalAng = worldAng - parentTf.worldAngleRad * RAD2DEG;
        const snappedAng = snapRot(rawLocalAng, origAng);
        layer.angle = this._wrapAngleDeg(snappedAng);
        if (layer.kind === 'part' && layer.partType === 'orbit_shield' && layer.orbitShield) {
          layer.orbitShield.initialAngle = roundTo(layer.angle * DEG2RAD, 4);
        }
        const deltaDeg = snappedAng - origAng;
        applyRotDeltaToOthers(deltaDeg);
        this._setTooltip(screenPos, isMulti ? `Rotate (${selectedLayers.length}): ${deltaDeg >= 0 ? '+' : ''}${roundTo(deltaDeg, 2)}°` : `Angle: ${roundTo(layer.angle, 2)}°`);
      } else if (h.id === 'pivot') {
        const origPx = Number(origLayer.pivotX) || 0;
        const origPy = Number(origLayer.pivotY) || 0;
        layer.pivotX = clamp(snapPos(w.x - parentTf.worldX, origPx), -150, 150);
        layer.pivotY = clamp(snapPos(w.y - parentTf.worldY, origPy), -150, 150);
        applyPivotDeltaToOthers(layer.pivotX - origPx, layer.pivotY - origPy);
        this._setTooltip(screenPos, `Pivot: ${layer.pivotX}, ${layer.pivotY}`);
      } else if (h.id === 'part_size') {
        const dist = Math.max(Math.abs(w.x - tf.worldX), Math.abs(w.y - tf.worldY));
        if (layer.kind === 'part') {
          const origSz = Number(origLayer.size) || 30;
          layer.size = clamp(snapPos(dist, origSz), 6, 200);
          if (layer.partType !== 'orbit_shield' && Array.isArray(origLayer.customVertices) && origLayer.customVertices.length >= 3) {
            layer.customVertices = remapPartVertices(origLayer.customVertices, origSz, layer.size);
          }
          if (layer.partType === 'orbit_shield' && layer.orbitShield) {
            const bodyR = Math.max(20, Number(this.doc.body.size) || 50);
            layer.orbitShield.ringRadiusMultiplier = roundTo(clamp(layer.size / bodyR, 0.8, 5.0), 2);
          }
          const dSz = layer.size - origSz;
          if (isMulti) {
            for (const other of selectedLayers) {
              if (other.id === layer.id || other.kind !== 'part') continue;
              const origOther = origLayers.find(l => l.id === other.id);
              if (origOther) {
                const ooSz = Number(origOther.size) || 30;
                other.size = clamp(roundTo(ooSz + dSz, 3), 6, 200);
                if (other.partType !== 'orbit_shield' && Array.isArray(origOther.customVertices) && origOther.customVertices.length >= 3) {
                  other.customVertices = remapPartVertices(origOther.customVertices, ooSz, other.size);
                }
              }
            }
          }
          this._setTooltip(screenPos, layer.partType === 'orbit_shield' && layer.orbitShield ? `Ring radius: ${layer.orbitShield.ringRadiusMultiplier}x` : `Size: ${layer.size}`);
        } else {
          const origSz = Number(origLayer.mountSize) || 22;
          layer.mountSize = clamp(snapPos(dist, origSz), 10, 60);
          const dSz = layer.mountSize - origSz;
          if (isMulti) {
            for (const other of selectedLayers) {
              if (other.id === layer.id || other.kind !== 'turret') continue;
              const origOther = origLayers.find(l => l.id === other.id);
              if (origOther) other.mountSize = clamp(roundTo((Number(origOther.mountSize) || 22) + dSz, 3), 10, 60);
            }
          }
          this._setTooltip(screenPos, `Mount size: ${layer.mountSize}`);
        }
      } else if (h.id === 'part_off_x') {
        const dx = w.x - this.dragState.startWorld.x;
        const origOx = Number(origLayer.offsetX) || 0;
        layer.offsetX = clamp(snapPos(origOx + dx, origOx), -150, 150);
        const dOx = layer.offsetX - origOx;
        applyWorldDeltaToOthers(dOx, 0);
        this._setTooltip(screenPos, isMulti ? `Move X (${selectedLayers.length}): ${dOx >= 0 ? '+' : ''}${roundTo(dOx, 2)}` : `Offset X: ${layer.offsetX}`);
      } else if (h.id === 'part_off_y') {
        const dy = w.y - this.dragState.startWorld.y;
        const origOy = Number(origLayer.offsetY) || 0;
        layer.offsetY = clamp(snapPos(origOy + dy, origOy), -150, 150);
        const dOy = layer.offsetY - origOy;
        applyWorldDeltaToOthers(0, dOy);
        this._setTooltip(screenPos, isMulti ? `Move Y (${selectedLayers.length}): ${dOy >= 0 ? '+' : ''}${roundTo(dOy, 2)}` : `Offset Y: ${layer.offsetY}`);
      }
    }

    this._commitChange({ recordHistory: false });
  }

  _setTooltip(screenPos, text = null) {
    const el = this.container?.querySelector('#te-drag-tooltip');
    if (!el) return;
    if (!screenPos || !text) {
      el.classList.add('hidden');
      return;
    }
    el.textContent = text;
    el.style.left = `${screenPos.x + 16}px`;
    el.style.top = `${Math.max(10, screenPos.y - 28)}px`;
    el.classList.remove('hidden');
  }

  // ==================== PERSONAL ARMORY PACK & CODE MODAL ====================

  _openPackModal(tab = 'armory') {
    this._flushSave();
    this.packModalOpen = true;
    this.codeModalMode = null;
    this.evoPickerField = null;
    this.packTab = tab;
    this._renderSubmodal();
  }

  _openCodeModal(mode = 'tank') {
    this._flushSave();
    this.packModalOpen = false;
    this.evoPickerField = null;
    this.codeModalMode = mode;
    this._renderSubmodal();
  }

  _openEvoPicker(field = 'upgradesFrom') {
    if (!this.doc) return;
    this._flushSave();
    this.packModalOpen = false;
    this.codeModalMode = null;
    this.evoPickerField = field === 'upgradesInto' ? 'upgradesInto' : 'upgradesFrom';
    this.evoPickerSearch = '';
    const docTier = clamp(Number(this.doc.tier) || 1, 1, 6);
    if (this.evoPickerField === 'upgradesFrom') {
      this.evoPickerTier = docTier > 1 ? String(docTier - 1) : 'all';
    } else {
      this.evoPickerTier = docTier < 6 ? String(docTier + 1) : 'all';
    }
    this._renderSubmodal();
    const searchInput = this.container?.querySelector('#te-evo-search');
    if (searchInput) searchInput.focus();
  }

  _closeSubmodal() {
    this.packModalOpen = false;
    this.codeModalMode = null;
    this.evoPickerField = null;
    if (this._previewObserver) {
      this._previewObserver.disconnect();
      this._previewObserver = null;
    }
    const bd = this.container?.querySelector('#te-submodal-backdrop');
    if (bd) {
      bd.classList.add('hidden');
      bd.innerHTML = '';
    }
  }

  _renderSubmodal() {
    const bd = this.container?.querySelector('#te-submodal-backdrop');
    if (!bd) return;
    if (this._previewObserver) {
      this._previewObserver.disconnect();
      this._previewObserver = null;
    }
    if (!this.packModalOpen && !this.codeModalMode && !this.evoPickerField) {
      bd.classList.add('hidden');
      bd.innerHTML = '';
      return;
    }
    bd.classList.remove('hidden');

    if (this.evoPickerField && this.doc) {
      this.storage.syncCustomTanksRegistry?.();
      const field = this.evoPickerField;
      const isFrom = field === 'upgradesFrom';
      const selfRegKey = this._resolveRegisteredKey(this.doc.id);
      if (!Array.isArray(this.doc[field])) this.doc[field] = [];
      const selectedSet = new Set(this.doc[field]);
      const q = (this.evoPickerSearch || '').trim().toLowerCase();
      const tierFilter = this.evoPickerTier || 'all';

      const prevScroll = bd.querySelector('.te-modal-body')?.scrollTop || 0;
      const evoScrollKey = `${field}|${tierFilter}|${q}`;
      const shouldRestoreEvoScroll = this._lastEvoScrollKey === evoScrollKey;
      this._lastEvoScrollKey = evoScrollKey;

      const options = Object.entries(CONFIG.CHASSIS)
        .filter(([key, cfg]) => cfg && key !== selfRegKey)
        .filter(([key, cfg]) => {
          if (tierFilter === 'custom') return Boolean(cfg.isCustomTank);
          if (tierFilter !== 'all') return String((cfg.tier ?? 0) + 1) === tierFilter;
          return true;
        })
        .filter(([key, cfg]) => !q || (cfg.name || '').toLowerCase().includes(q) || key.toLowerCase().includes(q))
        .sort((a, b) => {
          const aSel = selectedSet.has(a[0]) ? 0 : 1;
          const bSel = selectedSet.has(b[0]) ? 0 : 1;
          if (aSel !== bSel) return aSel - bSel;
          return (a[1].tier ?? 0) - (b[1].tier ?? 0) || (a[1].name || '').localeCompare(b[1].name || '');
        });

      const tierBtns = [
        { id: 'all', label: 'All' },
        { id: '1', label: 'T1' },
        { id: '2', label: 'T2' },
        { id: '3', label: 'T3' },
        { id: '4', label: 'T4' },
        { id: '5', label: 'T5' },
        { id: '6', label: 'T6' },
        { id: 'custom', label: 'Custom' }
      ];

      bd.innerHTML = `
        <div class="te-modal-card te-evo-modal">
          <div class="te-modal-head">
            <span>${isFrom ? 'EVOLVES FROM — SELECT PARENTS' : 'EVOLVES INTO — SELECT TARGETS'} (${selectedSet.size})</span>
            <div class="te-modal-head-actions">
              <button type="button" class="te-btn te-btn-play" id="te-evo-done-btn">Done</button>
              <button type="button" class="te-btn te-btn-close" id="te-sub-close">&times;</button>
            </div>
          </div>
          <div class="te-modal-body">
            <div class="te-evo-toolbar">
              <input type="text" class="te-text-input te-search-input" id="te-evo-search" placeholder="Search tanks by name or ID..." value="${escHtml(this.evoPickerSearch)}" />
              <div class="te-evo-tier-bar">
                ${tierBtns.map(tb => `<button type="button" class="te-evo-tier-btn ${tierFilter === tb.id ? 'is-active' : ''}" data-evo-tier="${tb.id}">${tb.label}</button>`).join('')}
              </div>
            </div>
            ${options.length ? `
              <div class="te-tank-grid" id="te-evo-grid">
                ${options.map(([key, cfg]) => {
                  const picked = selectedSet.has(key);
                  return `
                    <div class="te-tank-tile te-evo-tile ${picked ? 'is-active' : ''}" data-toggle-evo="${escHtml(key)}">
                      ${picked ? `<span class="te-evo-badge">Selected</span>` : ''}
                      <div class="te-tank-tile-icon" data-preview-key="${escHtml(key)}"></div>
                      <div class="te-tank-tile-name">${escHtml(cfg.name || key)}</div>
                      <div class="te-tank-tile-meta">Tier ${(cfg.tier ?? 0) + 1}${cfg.isCustomTank ? ' · Custom' : ''}</div>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : `
              <div class="te-evo-empty">No matching tanks found. Try switching tier filter to All.</div>
            `}
          </div>
        </div>
      `;

      const teamTheme = this.getTeamTheme();
      const hydrateSlot = (slot) => {
        if (!slot || slot.dataset.previewLoaded === '1') return;
        slot.dataset.previewLoaded = '1';
        const key = slot.getAttribute('data-preview-key');
        try {
          slot.innerHTML = generateTankSvg(key, teamTheme.fill, teamTheme.stroke, 72);
        } catch (_) {}
      };
      const previewSlots = bd.querySelectorAll('[data-preview-key]');
      const scrollRoot = bd.querySelector('.te-modal-body');
      if (shouldRestoreEvoScroll && scrollRoot && prevScroll > 0) {
        scrollRoot.scrollTop = prevScroll;
      }
      if (typeof IntersectionObserver !== 'undefined' && scrollRoot && previewSlots.length > 24) {
        this._previewObserver = new IntersectionObserver((entries, obs) => {
          for (let i = 0; i < entries.length; i++) {
            if (entries[i].isIntersecting) {
              hydrateSlot(entries[i].target);
              obs.unobserve(entries[i].target);
            }
          }
        }, { root: scrollRoot, rootMargin: '320px 0px' });
        previewSlots.forEach(slot => this._previewObserver.observe(slot));
      } else {
        previewSlots.forEach(hydrateSlot);
      }

      bd.querySelector('#te-sub-close').addEventListener('click', () => this._closeSubmodal());
      bd.querySelector('#te-evo-done-btn').addEventListener('click', () => this._closeSubmodal());

      const searchEl = bd.querySelector('#te-evo-search');
      if (searchEl) {
        searchEl.addEventListener('input', () => {
          this.evoPickerSearch = searchEl.value;
          this._renderSubmodal();
          const refreshed = bd.querySelector('#te-evo-search');
          if (refreshed) {
            refreshed.focus();
            refreshed.setSelectionRange(refreshed.value.length, refreshed.value.length);
          }
        });
      }

      bd.querySelectorAll('[data-evo-tier]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.evoPickerTier = btn.getAttribute('data-evo-tier');
          this._renderSubmodal();
        });
      });

      bd.querySelectorAll('[data-toggle-evo]').forEach(tile => {
        tile.addEventListener('click', () => {
          const key = tile.getAttribute('data-toggle-evo');
          if (!Array.isArray(this.doc[field])) this.doc[field] = [];
          const idx = this.doc[field].indexOf(key);
          if (idx >= 0) {
            this.doc[field].splice(idx, 1);
          } else {
            this.doc[field].push(key);
          }
          this._commitChange({ rerenderInspector: true });
          this._renderSubmodal();
        });
      });
      return;
    }

    if (this.codeModalMode) {
      const packs = this.storage.getCustomTankPacks?.() || [{ id: 'default', name: 'My Custom Tanks' }];
      const activePackId = this.storage.getActiveCustomPackId?.() || 'default';
      const activePack = packs.find(p => p.id === activePackId) || packs[0];
      const packTanks = this.storage.getCustomTanksInPack
        ? this.storage.getCustomTanksInPack(activePackId)
        : this.storage.getCustomTanks();
      if (this.codeModalMode === 'tank' && !this.doc) {
        this.codeModalMode = 'import';
      }
      const exportStr = this.codeModalMode === 'pack'
        ? encodeTankShareCode(packTanks)
        : (this.codeModalMode === 'tank' && this.doc ? encodeTankShareCode(this.doc) : '');

      bd.innerHTML = `
        <div class="te-modal-card te-code-modal">
          <div class="te-modal-head">
            <span>TANK SHARE CODE</span>
            <button type="button" class="te-btn te-btn-close" id="te-sub-close">&times;</button>
          </div>
          <div class="te-modal-tabs">
            <button type="button" class="te-tab-btn ${this.codeModalMode === 'tank' ? 'is-active' : ''}" data-cm="tank">Export Current Tank</button>
            <button type="button" class="te-tab-btn ${this.codeModalMode === 'pack' ? 'is-active' : ''}" data-cm="pack">Export ${escHtml(activePack.name)} (${packTanks.length})</button>
            <button type="button" class="te-tab-btn ${this.codeModalMode === 'import' ? 'is-active' : ''}" data-cm="import">Import Code</button>
          </div>
          <div class="te-modal-body">
            ${this.codeModalMode !== 'import' ? `
              <p class="te-modal-desc">Copy this code and share it with other players so they can import ${this.codeModalMode === 'pack' ? `all tanks in "${escHtml(activePack.name)}"` : escHtml(this.doc.name)}.</p>
              <textarea class="te-code-area" id="te-export-textarea" readonly>${escHtml(exportStr)}</textarea>
              <div class="te-modal-footer">
                <button type="button" class="te-btn te-btn-play" id="te-copy-code-btn">Copy Share Code</button>
              </div>
            ` : `
              <p class="te-modal-desc">Paste a tank config snippet (like in player.tier*.config.js), JSON, or a legacy FALO1 code to import custom tanks into "${escHtml(activePack.name)}".</p>
              <textarea class="te-code-area" id="te-import-textarea" placeholder="my_tank: {\n  name: 'My Tank',\n  turrets: [\n    createBarrelTurret({ width: 20, length: 48, frontWidth: 20 })\n  ]\n}"></textarea>
              <div class="te-import-msg" id="te-import-msg"></div>
              <div class="te-modal-footer">
                <button type="button" class="te-btn te-btn-play" id="te-do-import-btn">Import into ${escHtml(activePack.name)}</button>
              </div>
            `}
          </div>
        </div>
      `;

      bd.querySelector('#te-sub-close').addEventListener('click', () => this._closeSubmodal());
      bd.querySelectorAll('[data-cm]').forEach(btn => {
        btn.addEventListener('click', () => {
          this.codeModalMode = btn.getAttribute('data-cm');
          this._renderSubmodal();
        });
      });

      const copyBtn = bd.querySelector('#te-copy-code-btn');
      if (copyBtn) {
        copyBtn.addEventListener('click', () => {
          const ta = bd.querySelector('#te-export-textarea');
          ta.select();
          navigator.clipboard?.writeText(ta.value).catch(() => {});
          copyBtn.textContent = 'Copied to Clipboard';
          setTimeout(() => { copyBtn.textContent = 'Copy Share Code'; }, 1400);
        });
      }

      const importBtn = bd.querySelector('#te-do-import-btn');
      if (importBtn) {
        importBtn.addEventListener('click', () => {
          const raw = bd.querySelector('#te-import-textarea').value;
          const msgEl = bd.querySelector('#te-import-msg');
          try {
            const docs = decodeTankShareCode(raw).map(d => ({ ...d, packId: activePackId }));
            const res = this.storage.saveCustomTanksBulk(docs);
            if (!res.ok) {
              msgEl.textContent = res.error;
              msgEl.className = 'te-import-msg is-err';
              return;
            }
            this.doc = cloneDoc(docs[0]);
            this.editingProjectileId = null;
            this.selection = { type: 'tank', id: null };
            this.history = [cloneDoc(this.doc)];
            this.historyIndex = 0;
            this._closeSubmodal();
            this._renderAll();
            if (this.ui && typeof this.ui.onCustomTanksUpdated === 'function') {
              this.ui.onCustomTanksUpdated();
            }
          } catch (err) {
            msgEl.textContent = err.message || 'Invalid tank code.';
            msgEl.className = 'te-import-msg is-err';
          }
        });
      }
      return;
    }

    // Personal Armory / Built-in Tank Cloner modal
    this.storage.syncCustomTanksRegistry?.();
    const packs = this.storage.getCustomTankPacks?.() || [{ id: 'default', name: 'My Custom Tanks' }];
    const activePackId = this.storage.getActiveCustomPackId?.() || 'default';
    const activePack = packs.find(p => p.id === activePackId) || packs[0];
    const allSaved = this.storage.getCustomTanks();
    const packTanks = this.storage.getCustomTanksInPack
      ? this.storage.getCustomTanksInPack(activePackId)
      : allSaved;

    const prevModalScroll = bd.querySelector('.te-modal-body')?.scrollTop || 0;
    const modalScrollKey = `${this.packTab}|${activePackId}|${this.packSearch}`;
    const shouldRestoreModalScroll = this._lastModalScrollKey === modalScrollKey;
    this._lastModalScrollKey = modalScrollKey;

    const q = this.packSearch.trim().toLowerCase();
    const builtIns = Object.entries(CONFIG.CHASSIS)
      .filter(([key, cfg]) => cfg && !cfg.isCustomTank)
      .filter(([key, cfg]) => !q || (cfg.name || '').toLowerCase().includes(q) || key.toLowerCase().includes(q))
      .sort((a, b) => (a[1].tier ?? 0) - (b[1].tier ?? 0) || (a[1].name || '').localeCompare(b[1].name || ''));

    bd.innerHTML = `
      <div class="te-modal-card te-pack-modal">
        <div class="te-modal-head">
          <span>PERSONAL ARMORY</span>
          <div class="te-modal-head-actions">
            <button type="button" class="te-btn te-btn-play" id="te-pack-new-btn">+ New Tank</button>
            <button type="button" class="te-btn" id="te-pack-import-btn">Import Code</button>
            <button type="button" class="te-btn" id="te-pack-export-btn">Export Pack</button>
            <button type="button" class="te-btn te-btn-close" id="te-sub-close">&times;</button>
          </div>
        </div>
        <div class="te-modal-tabs">
          ${packs.map(p => {
            const count = allSaved.filter(t => t && (t.packId || 'default') === p.id).length;
            const isActiveTab = this.packTab === 'armory' && p.id === activePackId;
            return `<button type="button" class="te-tab-btn ${isActiveTab ? 'is-active' : ''}" data-pack-id="${escHtml(p.id)}">${escHtml(p.name)} (${count})</button>`;
          }).join('')}
          <button type="button" class="te-tab-btn ${this.packTab === 'builtins' ? 'is-active' : ''}" data-pt="builtins">Edit Built-In Tank (${builtIns.length})</button>
          <button type="button" class="te-tab-btn te-tab-new-pack" id="te-new-pack-btn" title="Create a new tank pack">+ New Pack</button>
        </div>
        <div class="te-modal-body">
          ${this.packTab === 'armory' ? `
            <div class="te-pack-bar">
              <div class="te-pack-bar-left">
                <span class="te-pack-bar-label">Pack Name</span>
                <input type="text" class="te-text-input te-pack-rename-input" id="te-pack-rename-input" value="${escHtml(activePack.name)}" maxlength="32" placeholder="Pack name" />
              </div>
              <div class="te-pack-bar-right">
                <span class="te-pack-bar-count">${packTanks.length} ${packTanks.length === 1 ? 'tank' : 'tanks'}</span>
                ${activePack.id !== 'default' ? `<button type="button" class="te-btn te-btn-xs te-btn-danger" id="te-delete-pack-btn" title="Delete this pack and move its tanks to My Custom Tanks">Delete Pack</button>` : ''}
              </div>
            </div>
            ${packTanks.length ? `
              <div class="te-tank-grid" id="te-pack-grid">
                ${packTanks.map(t => `
                  <div class="te-tank-tile ${this.doc && t.id === this.doc.id ? 'is-active' : ''}" data-open-custom="${escHtml(t.id)}">
                    <div class="te-tank-tile-icon" data-preview-key="${escHtml(this._resolveRegisteredKey(t.id))}"></div>
                    <div class="te-tank-tile-name">${escHtml(t.name)}</div>
                    <div class="te-tank-tile-meta">Tier ${t.tier} · #${escHtml(t.id)}</div>
                    <div class="te-tank-tile-actions">
                      <button type="button" class="te-btn te-btn-xs" data-dup-custom="${escHtml(t.id)}">Duplicate</button>
                      <button type="button" class="te-btn te-btn-xs te-btn-danger" data-del-custom="${escHtml(t.id)}">Delete</button>
                    </div>
                    ${packs.length > 1 ? `
                      <select class="te-select te-tile-pack-select" data-move-tank="${escHtml(t.id)}" title="Move tank to another pack">
                        ${packs.map(p => `<option value="${escHtml(p.id)}" ${(t.packId || 'default') === p.id ? 'selected' : ''}>Pack: ${escHtml(p.name)}</option>`).join('')}
                      </select>
                    ` : ''}
                  </div>
                `).join('')}
              </div>
            ` : `
              <div class="te-armory-empty-box">
                <div class="te-empty-title">No Tanks in "${escHtml(activePack.name)}"</div>
                <div class="te-empty-sub">Create a new tank from scratch or clone a built-in tank into this pack.</div>
                <div class="te-empty-actions">
                  <button type="button" class="te-btn te-btn-play" id="te-armory-create-btn">+ Create New Tank</button>
                  <button type="button" class="te-btn" id="te-armory-clone-btn">Browse Built-In Tanks</button>
                </div>
              </div>
            `}
          ` : `
            <input type="text" class="te-text-input te-search-input" id="te-builtin-search" placeholder="Search built-in tanks (e.g. Triplet, Overlord, Trapper, Penta)..." value="${escHtml(this.packSearch)}" />
            <div class="te-tank-grid te-builtin-grid" id="te-builtin-grid">
              ${builtIns.map(([key, cfg]) => `
                <div class="te-tank-tile" data-clone-builtin="${escHtml(key)}">
                  <div class="te-tank-tile-icon" data-preview-key="${escHtml(key)}"></div>
                  <div class="te-tank-tile-name">${escHtml(cfg.name || key)}</div>
                  <div class="te-tank-tile-meta">Tier ${(cfg.tier ?? 0) + 1} · Clone to ${escHtml(activePack.name)}</div>
                </div>
              `).join('')}
            </div>
          `}
        </div>
      </div>
    `;

    // Render crisp Armory-style SVG previews lazily as tiles scroll into view (supports all 466+ tanks smoothly)
    const teamTheme = this.getTeamTheme();
    const hydrateSlot = (slot) => {
      if (!slot || slot.dataset.previewLoaded === '1') return;
      slot.dataset.previewLoaded = '1';
      const key = slot.getAttribute('data-preview-key');
      try {
        slot.innerHTML = generateTankSvg(key, teamTheme.fill, teamTheme.stroke, 76);
      } catch (_) {}
    };

    const previewSlots = bd.querySelectorAll('[data-preview-key]');
    const scrollRoot = bd.querySelector('.te-modal-body');
    if (shouldRestoreModalScroll && scrollRoot && prevModalScroll > 0) {
      scrollRoot.scrollTop = prevModalScroll;
    }
    if (typeof IntersectionObserver !== 'undefined' && scrollRoot && previewSlots.length > 24) {
      this._previewObserver = new IntersectionObserver((entries, obs) => {
        for (let i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            hydrateSlot(entries[i].target);
            obs.unobserve(entries[i].target);
          }
        }
      }, { root: scrollRoot, rootMargin: '320px 0px' });
      previewSlots.forEach(slot => this._previewObserver.observe(slot));
    } else {
      previewSlots.forEach(hydrateSlot);
    }

    bd.querySelector('#te-sub-close').addEventListener('click', () => this._closeSubmodal());
    bd.querySelector('#te-pack-new-btn').addEventListener('click', () => this._createNewTank());
    const armoryCreateBtn = bd.querySelector('#te-armory-create-btn');
    if (armoryCreateBtn) armoryCreateBtn.addEventListener('click', () => this._createNewTank());
    const armoryCloneBtn = bd.querySelector('#te-armory-clone-btn');
    if (armoryCloneBtn) {
      armoryCloneBtn.addEventListener('click', () => {
        this.packTab = 'builtins';
        this._renderSubmodal();
      });
    }
    bd.querySelector('#te-pack-import-btn').addEventListener('click', () => this._openCodeModal('import'));
    bd.querySelector('#te-pack-export-btn').addEventListener('click', () => this._openCodeModal('pack'));

    bd.querySelectorAll('[data-pack-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-pack-id');
        this.storage.setActiveCustomPackId?.(pid);
        this.packTab = 'armory';
        this._renderSubmodal();
      });
    });

    bd.querySelectorAll('[data-pt]').forEach(btn => {
      btn.addEventListener('click', () => {
        this.packTab = btn.getAttribute('data-pt');
        this._renderSubmodal();
      });
    });

    const newPackBtn = bd.querySelector('#te-new-pack-btn');
    if (newPackBtn) {
      newPackBtn.addEventListener('click', () => {
        if (typeof this.storage.createCustomTankPack === 'function') {
          this.storage.createCustomTankPack();
          this.packTab = 'armory';
          this._renderSubmodal();
          const renameInput = bd.querySelector('#te-pack-rename-input');
          if (renameInput) {
            renameInput.focus();
            renameInput.select();
          }
        }
      });
    }

    const packRenameInput = bd.querySelector('#te-pack-rename-input');
    if (packRenameInput) {
      const commitPackName = () => {
        const nextName = packRenameInput.value.trim();
        if (nextName && nextName !== activePack.name) {
          this.storage.renameCustomTankPack?.(activePack.id, nextName);
          this._renderSubmodal();
        } else {
          packRenameInput.value = activePack.name;
        }
      };
      packRenameInput.addEventListener('change', commitPackName);
      packRenameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          packRenameInput.blur();
        }
      });
    }

    const deletePackBtn = bd.querySelector('#te-delete-pack-btn');
    if (deletePackBtn) {
      deletePackBtn.addEventListener('click', () => {
        if (this.storage.deleteCustomTankPack?.(activePack.id)) {
          this.packTab = 'armory';
          this._renderSubmodal();
        }
      });
    }

    bd.querySelectorAll('[data-move-tank]').forEach(sel => {
      sel.addEventListener('click', (e) => e.stopPropagation());
      sel.addEventListener('change', (e) => {
        e.stopPropagation();
        const tankId = sel.getAttribute('data-move-tank');
        const targetPackId = sel.value;
        if (this.storage.moveCustomTankToPack?.(tankId, targetPackId)) {
          if (this.doc && this.doc.id === tankId) {
            this.doc.packId = targetPackId;
          }
          this._renderSubmodal();
        }
      });
    });

    const searchInput = bd.querySelector('#te-builtin-search');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        this.packSearch = searchInput.value;
        this._renderSubmodal();
        const refreshed = bd.querySelector('#te-builtin-search');
        if (refreshed) {
          refreshed.focus();
          refreshed.setSelectionRange(refreshed.value.length, refreshed.value.length);
        }
      });
    }

    bd.querySelectorAll('[data-open-custom]').forEach(tile => {
      tile.addEventListener('click', (e) => {
        if (e.target.closest('button') || e.target.closest('select')) return;
        const id = tile.getAttribute('data-open-custom');
        const found = this.storage.getCustomTanks().find(t => t.id === id);
        if (!found) return;
        this.doc = cloneDoc(found);
        this.editingProjectileId = null;
        this.selection = { type: 'tank', id: null };
        this.history = [cloneDoc(this.doc)];
        this.historyIndex = 0;
        this._closeSubmodal();
        this._renderAll();
      });
    });

    bd.querySelectorAll('[data-dup-custom]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-dup-custom');
        const found = this.storage.getCustomTanks().find(t => t.id === id);
        if (!found) return;
        const copy = cloneDoc(found);
        copy.id = sanitizeTankId(`${found.id}_copy_${Date.now().toString(36).slice(-3)}`);
        copy.name = `${found.name} Copy`;
        copy.packId = found.packId || activePackId;
        this.storage.saveCustomTank(copy);
        if (this.ui && typeof this.ui.onCustomTanksUpdated === 'function') {
          this.ui.onCustomTanksUpdated();
        }
        this._renderSubmodal();
      });
    });

    bd.querySelectorAll('[data-del-custom]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-del-custom');
        this.storage.deleteCustomTank(id);
        if (this.doc && this.doc.id === id) {
          const remaining = this.storage.getCustomTanks();
          if (remaining.length > 0) {
            this.doc = cloneDoc(remaining[0]);
            this.history = [cloneDoc(this.doc)];
            this.historyIndex = 0;
          } else {
            this.doc = null;
            this.history = [];
            this.historyIndex = -1;
          }
          this.editingProjectileId = null;
          this.selection = { type: 'tank', id: null };
          this.pointEditMode = false;
          this._renderAll();
        }
        if (this.ui && typeof this.ui.onCustomTanksUpdated === 'function') {
          this.ui.onCustomTanksUpdated();
        }
        this._renderSubmodal();
      });
    });

    bd.querySelectorAll('[data-clone-builtin]').forEach(tile => {
      tile.addEventListener('click', () => {
        const key = tile.getAttribute('data-clone-builtin');
        const cloned = decompileChassisToDoc(key, this.storage.getCustomTanks().length + 1);
        cloned.packId = activePackId;
        this.storage.saveCustomTank(cloned);
        this.doc = cloneDoc(cloned);
        this.editingProjectileId = null;
        this.selection = { type: 'tank', id: null };
        this.history = [cloneDoc(this.doc)];
        this.historyIndex = 0;
        this._closeSubmodal();
        this._renderAll();
        if (this.ui && typeof this.ui.onCustomTanksUpdated === 'function') {
          this.ui.onCustomTanksUpdated();
        }
      });
    });
  }

  // ==================== KEYBOARD & GLOBAL HANDLERS ====================

  _handleDocumentClick(e) {
    if (!this.isOpen) return;
    if (!e.target.closest('#te-context-menu') && !e.target.closest('.te-layer-more')) {
      this._hideContextMenu();
    }
    const bd = this.container?.querySelector('#te-submodal-backdrop');
    if (bd && e.target === bd) {
      this._closeSubmodal();
    }
  }

  _handleKeyDown(e) {
    if (!this.isOpen) return;
    const tag = (e.target?.tagName || '').toUpperCase();
    const isInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

    if (e.key === 'Escape') {
      if (this.packModalOpen || this.codeModalMode || this.evoPickerField) {
        this._closeSubmodal();
      } else if (this.pointEditMode) {
        this.pointEditMode = false;
        this._renderRightPanel();
      } else if (this.editingProjectileId) {
        this._exitProjectileEditor();
      } else {
        this.close();
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      this._saveCurrentTank();
      return;
    }

    if (isInput) return;

    if (e.code === 'Space') {
      this.spaceDown = true;
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
      e.preventDefault();
      if (e.shiftKey) this.redo();
      else this.undo();
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
      e.preventDefault();
      this.redo();
      return;
    }
    if (!this.doc) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
      e.preventDefault();
      const allIds = this._getOrderedVisibleLayerIds();
      if (allIds.length > 0) {
        this.selectedLayerIds = new Set(allIds);
        this.lastSelectedLayerId = allIds[allIds.length - 1];
        this.selection = { type: 'layer', id: this.lastSelectedLayerId };
        this.pointEditMode = false;
        this._renderLeftPanel();
        this._renderRightPanel();
        this._updateTopBar();
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd') {
      e.preventDefault();
      const selIds = this._getEffectiveTargetLayerIds();
      if (this.selection.type === 'layer' && selIds.length > 0) {
        this._duplicateLayers(selIds);
      } else if (!this.editingProjectileId) {
        this._duplicateCurrentTank();
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
      const selIds = this._getEffectiveTargetLayerIds();
      if (this.selection.type === 'layer' && selIds.length > 0) {
        e.preventDefault();
        this._copyLayers(selIds);
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
      if ((this.copiedLayers && this.copiedLayers.length > 0) || this.copiedLayer?.root) {
        e.preventDefault();
        this._pasteLayer();
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'g') {
      if (this.selection.type === 'layer' && this.selection.id && this.selectedLayerIds.size <= 1) {
        e.preventDefault();
        this._toggleLayerGroup(this.selection.id);
      }
      return;
    }
    if (e.shiftKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'h') {
      e.preventDefault();
      const selIds = this._getEffectiveTargetLayerIds();
      if (this.selection.type === 'layer' && selIds.length > 0) this._flipLayers(selIds, 'h');
      else this._flipAllLayers('h');
      return;
    }
    if (e.shiftKey && !e.ctrlKey && !e.metaKey && e.key.toLowerCase() === 'v') {
      e.preventDefault();
      const selIds = this._getEffectiveTargetLayerIds();
      if (this.selection.type === 'layer' && selIds.length > 0) this._flipLayers(selIds, 'v');
      else this._flipAllLayers('v');
      return;
    }
    if ((e.key === 'Delete' || e.key === 'Backspace') && this.selection.type === 'layer') {
      const selIds = this._getEffectiveTargetLayerIds();
      if (selIds.length > 0) {
        e.preventDefault();
        this._deleteLayers(selIds);
      }
    }
  }

  _handleKeyUp(e) {
    if (e.code === 'Space') {
      this.spaceDown = false;
    }
  }
}
