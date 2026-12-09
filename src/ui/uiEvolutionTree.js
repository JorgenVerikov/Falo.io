import { CONFIG, computeStrokeColor, resolveThemeFillAndStroke, getCustomColorInput, serializeFillKey, getTankRenderParts, getOuterArmorLayers } from '../core/config.js';
import { generateTankPreviewDataUrl, drawPreviewPolygon, drawPreviewBodyEmblem, drawPreviewOrbitShieldRing, drawPreviewOrbitShieldNodes } from './uiPreviews.js';

const WORLD_WIDTH = 5720;
const WORLD_HEIGHT = 5720;
const ROOT_X = 2860;
const ROOT_Y = 2860;

const TIER_NODE_RADIUS = {
  1: 52,
  2: 41,
  3: 37,
  4: 33,
  5: 42,
  6: 46
};

const TIER_ZONES = [
  { tier: 1, innerR: 0, outerR: 220, label: 'TIER 1 · LVL 1', tagAngles: [90] },
  { tier: 2, innerR: 220, outerR: 520, label: 'TIER 2 · LVL 15', tagAngles: [163.5, -18.5] },
  { tier: 3, innerR: 520, outerR: 1040, label: 'TIER 3 · LVL 30', tagAngles: [-18.5, 163.5] },
  { tier: 4, innerR: 1040, outerR: 1860, label: 'TIER 4 · LVL 45', tagAngles: [-147.5, 21.5] },
  { tier: 5, innerR: 1860, outerR: 2260, label: 'TIER 5 · LVL 60', tagAngles: [-147.5, 21.5, 163.5] },
  { tier: 6, innerR: 2260, outerR: 2660, label: 'TIER 6 · LVL 75', tagAngles: [-147.5, 21.5, 163.5] }
];

const CLADES = {
  origin: { key: 'origin', label: 'Origin & Specials', short: 'Specials', color: '#00b2e1', bright: '#38bdf8' },
  smasher: { key: 'smasher', label: 'Smasher', short: 'Smasher', color: '#94a3b8', bright: '#cbd5e1' },
  desmos: { key: 'desmos', label: 'Desmos', short: 'Desmos', color: '#f472b6', bright: '#f9a8d4' },
  twin: { key: 'twin', label: 'Twin', short: 'Twin', color: '#f59e0b', bright: '#fbbf24' },
  flank: { key: 'flank', label: 'Flank Guard', short: 'Flank', color: '#22c55e', bright: '#4ade80' },
  director: { key: 'director', label: 'Director', short: 'Director', color: '#a855f7', bright: '#c084fc' },
  trapper: { key: 'trapper', label: 'Trapper', short: 'Trapper', color: '#fb923c', bright: '#fdba74' },
  pounder: { key: 'pounder', label: 'Pounder', short: 'Pounder', color: '#ef4444', bright: '#f87171' },
  machinegun: { key: 'machinegun', label: 'Machine Gun & Gunner', short: 'Gunner', color: '#84cc16', bright: '#a3e635' },
  sniper: { key: 'sniper', label: 'Sniper', short: 'Sniper', color: '#3b82f6', bright: '#60a5fa' }
};

// [key, clade, primaryParent, angleDeg, radiusFromRoot] — expanded 360-degree radial cladogram
const RADIAL_SLOTS = [
  ['basic', 'origin', null, -90, 0],

  // 1. Smasher wing (-194 .. -180)
  ['smasher', 'smasher', 'basic', -187, 760],
  ['landmine', 'smasher', 'smasher', -194, 1340],
  ['autosmasher', 'smasher', 'smasher', -189.5, 1660],
  ['spike', 'smasher', 'smasher', -184.5, 1340],
  ['pion', 'smasher', 'smasher', -180, 1660],
  ['revolutioner', 'smasher', 'pion', -180, 2050],

  // 2. Specials wing (-175 .. -165)
  ['healer', 'origin', 'basic', -173, 760],
  ['medic', 'origin', 'healer', -175.5, 1340],
  ['ambulance', 'origin', 'healer', -173, 1600],
  ['paramedic', 'origin', 'healer', -170.5, 1340],
  ['autotank', 'origin', 'basic', -166, 1360],
  ['tesla', 'origin', 'basic', -170, 2460],

  // 3. Desmos (-160 .. -150)
  ['desmos', 'desmos', 'basic', -155, 370],
  ['helix', 'desmos', 'desmos', -155, 760],
  ['triplex', 'desmos', 'helix', -159.5, 1340],
  ['quadruplex', 'desmos', 'helix', -150.5, 1620],

  // 4. Twin (-145 .. -111)
  ['twin', 'twin', 'basic', -128, 370],
  ['tripleshot', 'twin', 'twin', -140, 725],
  ['benthybrid', 'twin', 'tripleshot', -145, 1700],
  ['triplet', 'twin', 'tripleshot', -141.5, 1230],
  ['pentashot', 'twin', 'tripleshot', -138, 1485],
  ['spreadshot', 'twin', 'tripleshot', -134.5, 1230],
  ['bentdouble', 'twin', 'tripleshot', -131, 1700],
  ['twinflank', 'twin', 'twin', -127, 865],
  ['hewndouble', 'twin', 'twinflank', -127.5, 1485],
  ['tripletwin', 'twin', 'twinflank', -124, 1230],
  ['autotwinflank', 'twin', 'twinflank', -120.5, 1700],
  ['hexatank', 'twin', 'twin', -114, 725],
  ['octotank', 'twin', 'hexatank', -117, 1485],
  ['auto5', 'twin', 'hexatank', -114, 1230],
  ['cyclone', 'twin', 'hexatank', -111, 1700],
  ['quadflank', 'twin', 'tripletwin', -121, 2050],

  // 5. Flank Guard (-107 .. -67)
  ['flank', 'flank', 'basic', -88, 370],
  ['auto3', 'flank', 'flank', -104, 845],
  ['mega3', 'flank', 'auto3', -106.5, 1340],
  ['auto4', 'flank', 'auto3', -103.5, 1680],
  ['triangle', 'flank', 'flank', -88, 720],
  ['booster', 'flank', 'triangle', -100, 1485],
  ['vulture', 'flank', 'triangle', -97, 1230],
  ['autotriangle', 'flank', 'triangle', -94, 1700],
  ['surfer', 'flank', 'triangle', -90.5, 1485],
  ['phoenix', 'flank', 'triangle', -87, 1230],
  ['fighter', 'flank', 'triangle', -83.5, 1700],
  ['eagle', 'flank', 'triangle', -80, 1485],
  ['autobooster', 'flank', 'booster', -97, 2050],
  ['trapguard', 'flank', 'flank', -74, 845],
  ['bomber', 'flank', 'trapguard', -76.5, 1230],
  ['bushwhacker', 'flank', 'trapguard', -73, 1485],
  ['bulwark', 'flank', 'trapguard', -69.5, 1700],
  ['gunnertrapper', 'trapper', 'trapguard', -67, 1420],

  // 6. Director (-65 .. -21)
  ['director', 'director', 'basic', -43, 370],
  ['cruiser', 'director', 'director', -59, 720],
  ['underseer', 'director', 'director', -48, 865],
  ['spawner', 'director', 'director', -37, 720],
  ['overseer', 'director', 'director', -26, 865],
  ['battleship', 'director', 'cruiser', -64.5, 1230],
  ['carrier', 'director', 'cruiser', -61.5, 1700],
  ['autocruiser', 'director', 'cruiser', -58, 1485],
  ['commander', 'director', 'cruiser', -55, 1230],
  ['necromancer', 'director', 'underseer', -52, 1700],
  ['maleficitor', 'director', 'underseer', -48, 1510],
  ['infestor', 'director', 'underseer', -49.5, 1270],
  ['manager', 'director', 'director', -43.5, 1230],
  ['overclock', 'director', 'director', -41.5, 1700],
  ['factory', 'director', 'spawner', -38, 1230],
  ['autofactory', 'director', 'spawner', -35, 1485],
  ['overlord', 'director', 'overseer', -32.5, 1700],
  ['autooverseer', 'director', 'overseer', -29.5, 1230],
  ['overdrive', 'director', 'overseer', -26.5, 1485],
  ['banshee', 'director', 'overseer', -23.5, 1700],
  ['overtrapper', 'director', 'overseer', -20.5, 1230],

  // 7. Trapper (-16 .. +19)
  ['trapper', 'trapper', 'basic', 1.5, 370],
  ['tritrapper', 'trapper', 'trapper', -11, 725],
  ['twintrapper', 'trapper', 'trapper', -3, 865],
  ['builder', 'trapper', 'trapper', 6, 725],
  ['machinetrapper', 'trapper', 'trapper', 15, 865],
  ['hexatrapper', 'trapper', 'tritrapper', -16, 1485],
  ['fortress', 'trapper', 'tritrapper', -12.5, 1700],
  ['autotrapper', 'trapper', 'trapper', -9.5, 1230],
  ['megatrapper', 'trapper', 'trapper', -4.5, 1485],
  ['septatrapper', 'trapper', 'tritrapper', -1, 1700],
  ['autobuilder', 'trapper', 'builder', 3, 1230],
  ['architect', 'trapper', 'builder', 6.5, 1520],
  ['constructor', 'trapper', 'builder', 9.5, 1230],
  ['boomer', 'trapper', 'builder', 13, 1520],
  ['assembler', 'trapper', 'builder', 16, 1700],
  ['engineer', 'trapper', 'builder', 19, 1230],

  // 8. Pounder (+24 .. +60)
  ['pounder', 'pounder', 'basic', 41.5, 370],
  ['launcher', 'pounder', 'pounder', 30, 725],
  ['destroyer', 'pounder', 'pounder', 46, 860],
  ['shotgun', 'pounder', 'pounder', 56.5, 725],
  ['fieldgun', 'pounder', 'launcher', 23.5, 1485],
  ['beehive', 'pounder', 'launcher', 26.5, 1700],
  ['twister', 'pounder', 'launcher', 29.5, 1230],
  ['rocketeer', 'pounder', 'launcher', 33, 1485],
  ['glider', 'pounder', 'launcher', 36, 1700],
  ['firework', 'pounder', 'launcher', 39, 1230],
  ['skimmer', 'pounder', 'launcher', 41.5, 1680],
  ['hybrid', 'pounder', 'destroyer', 45, 1450],
  ['conqueror', 'pounder', 'destroyer', 48.5, 1230],
  ['annihilator', 'pounder', 'destroyer', 52, 1500],
  ['gustav', 'pounder', 'annihilator', 52, 2460],
  ['pelletshot', 'pounder', 'shotgun', 56, 1230],
  ['dualbarrel', 'pounder', 'shotgun', 59.5, 1700],

  // 9. Machine Gun & Gunner (+64 .. +96)
  ['machinegun', 'machinegun', 'basic', 80, 370],
  ['artillery', 'machinegun', 'machinegun', 69, 855],
  ['sprayer', 'machinegun', 'machinegun', 80, 720],
  ['gunner', 'machinegun', 'machinegun', 91, 855],
  ['ordnance', 'machinegun', 'artillery', 64, 1230],
  ['mortar', 'machinegun', 'artillery', 67, 1700],
  ['beekeeper', 'machinegun', 'artillery', 70.5, 1485],
  ['redistributor', 'machinegun', 'sprayer', 73.5, 1230],
  ['atomizer', 'machinegun', 'sprayer', 77, 1700],
  ['focal', 'machinegun', 'sprayer', 80, 1485],
  ['overgunner', 'machinegun', 'gunner', 83.5, 1230],
  ['autogunner', 'machinegun', 'gunner', 87.5, 1520],
  ['machinegunner', 'machinegun', 'gunner', 91.5, 1230],
  ['nailgun', 'machinegun', 'gunner', 95.5, 1680],

  // 10. Sniper (+101 .. +161)
  ['sniper', 'sniper', 'basic', 131, 370],
  ['minigun', 'sniper', 'sniper', 107, 720],
  ['hunter', 'sniper', 'sniper', 119, 865],
  ['assassin', 'sniper', 'sniper', 132, 720],
  ['rifle', 'sniper', 'sniper', 145, 865],
  ['marksman', 'sniper', 'sniper', 156, 720],
  ['barricade', 'sniper', 'minigun', 101.5, 1230],
  ['cropduster', 'sniper', 'minigun', 105, 1485],
  ['streamliner', 'sniper', 'minigun', 108.5, 1700],
  ['predator', 'sniper', 'hunter', 112, 1230],
  ['xhunter', 'sniper', 'hunter', 115, 1485],
  ['poacher', 'sniper', 'hunter', 118, 1700],
  ['nimrod', 'sniper', 'hunter', 121.5, 1230],
  ['dual', 'sniper', 'hunter', 124.5, 1485],
  ['falcon', 'sniper', 'assassin', 128, 1700],
  ['ranger', 'sniper', 'assassin', 131.5, 1230],
  ['single', 'sniper', 'assassin', 134.5, 1485],
  ['autoassassin', 'sniper', 'assassin', 137.5, 1700],
  ['stalker', 'sniper', 'assassin', 141, 1230],
  ['armsman', 'sniper', 'rifle', 144.5, 1485],
  ['musket', 'sniper', 'rifle', 148, 1700],
  ['crossbow', 'sniper', 'rifle', 151.5, 1230],
  ['fork', 'sniper', 'marksman', 155, 1485],
  ['deadeye', 'sniper', 'marksman', 158, 1700],
  ['revolver', 'sniper', 'marksman', 161, 1230]
];

const CLADE_TRUNK_LABELS = [
  { clade: 'smasher', text: 'Smasher', angleDeg: -187, radius: 565 },
  { clade: 'origin', text: 'Specials', angleDeg: -170, radius: 565 },
  { clade: 'desmos', text: 'Desmos', angleDeg: -155, radius: 565 },
  { clade: 'twin', text: 'Twin', angleDeg: -128, radius: 565 },
  { clade: 'flank', text: 'Flank', angleDeg: -88, radius: 565 },
  { clade: 'director', text: 'Director', angleDeg: -43, radius: 565 },
  { clade: 'trapper', text: 'Trapper', angleDeg: 1.5, radius: 565 },
  { clade: 'pounder', text: 'Pounder', angleDeg: 41.5, radius: 565 },
  { clade: 'machinegun', text: 'Machine Gun', angleDeg: 80, radius: 565 },
  { clade: 'sniper', text: 'Sniper', angleDeg: 131, radius: 565 }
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

function getNodeRadius(tier) {
  return TIER_NODE_RADIUS[tier] || 35;
}

function buildTreeLayout() {
  const positions = Object.create(null);
  const placed = new Set();

  RADIAL_SLOTS.forEach(([key, clade, primaryParent, angleDeg, radius]) => {
    const cfg = CONFIG.CHASSIS[key];
    if (!cfg) return;
    const tier = getDisplayTier(cfg);
    const rad = (angleDeg * Math.PI) / 180;
    const x = ROOT_X + Math.cos(rad) * radius;
    const y = ROOT_Y + Math.sin(rad) * radius;
    positions[key] = {
      x,
      y,
      tier,
      nodeRadius: getNodeRadius(tier),
      clade,
      primaryParent,
      angleDeg,
      radius
    };
    placed.add(key);
  });

  // Fallback placement for any future chassis added to CONFIG.CHASSIS
  let extraIdx = 0;
  Object.keys(CONFIG.CHASSIS).forEach(key => {
    if (placed.has(key)) return;
    const cfg = CONFIG.CHASSIS[key];
    const tier = getDisplayTier(cfg);
    const angleDeg = 35 + extraIdx * 7;
    const radius = tier >= 6 ? 2460 : tier === 5 ? 2050 : tier === 4 ? 1485 : tier === 3 ? 780 : 370;
    const rad = (angleDeg * Math.PI) / 180;
    positions[key] = {
      x: ROOT_X + Math.cos(rad) * radius,
      y: ROOT_Y + Math.sin(rad) * radius,
      tier,
      nodeRadius: getNodeRadius(tier),
      clade: 'origin',
      primaryParent: cfg.upgradesFrom?.[0] || null,
      angleDeg,
      radius
    };
    placed.add(key);
    extraIdx++;
  });

  const edges = [];
  const childrenMap = Object.create(null);
  const parentsMap = Object.create(null);

  Object.keys(CONFIG.CHASSIS).forEach(childKey => {
    const cfg = CONFIG.CHASSIS[childKey];
    const parents = Array.isArray(cfg.upgradesFrom) ? cfg.upgradesFrom.filter(p => Boolean(positions[p])) : [];
    parentsMap[childKey] = parents;

    const childPos = positions[childKey];
    if (!childPos) return;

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

  return {
    positions,
    edges,
    childrenMap,
    parentsMap,
    worldWidth: WORLD_WIDTH,
    worldHeight: WORLD_HEIGHT
  };
}

function createRadialBranchPath(fromPos, toPos, isPrimary) {
  const x1 = fromPos.x;
  const y1 = fromPos.y;
  const x2 = toPos.x;
  const y2 = toPos.y;

  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return `M ${x1} ${y1} L ${x2} ${y2}`;

  const u1x = fromPos.radius > 1 ? Math.cos((fromPos.angleDeg * Math.PI) / 180) : dx / dist;
  const u1y = fromPos.radius > 1 ? Math.sin((fromPos.angleDeg * Math.PI) / 180) : dy / dist;
  const u2x = toPos.radius > 1 ? Math.cos((toPos.angleDeg * Math.PI) / 180) : dx / dist;
  const u2y = toPos.radius > 1 ? Math.sin((toPos.angleDeg * Math.PI) / 180) : dy / dist;

  let rawDiff = toPos.angleDeg - fromPos.angleDeg;
  while (rawDiff > 180) rawDiff -= 360;
  while (rawDiff < -180) rawDiff += 360;
  const angDiff = Math.abs(rawDiff);

  if (!isPrimary && angDiff > 24) {
    // Route cross-clade hybrid connections gently around the shortest angular arc
    const midAngleRad = ((fromPos.angleDeg + rawDiff * 0.5) * Math.PI) / 180;
    const avgR = (fromPos.radius + toPos.radius) * 0.5;
    const ctrlR = Math.max(220, avgR * 0.86);
    const cx = ROOT_X + Math.cos(midAngleRad) * ctrlR;
    const cy = ROOT_Y + Math.sin(midAngleRad) * ctrlR;
    return `M ${x1.toFixed(1)} ${y1.toFixed(1)} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  }

  const tension = isPrimary ? 0.44 : 0.36;
  const c1x = x1 + u1x * dist * tension;
  const c1y = y1 + u1y * dist * tension;
  const c2x = x2 - u2x * dist * tension;
  const c2y = y2 - u2y * dist * tension;

  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export class EvolutionTreeController {
  constructor(uiMgr) {
    this.ui = uiMgr;
    this.modal = document.getElementById('evolution-tree-modal');
    this.body = document.getElementById('evo-body');
    this.headerLeft = this.modal?.querySelector('.falo-shop-header-left') || null;
    this.headerRight = this.modal?.querySelector('.falo-shop-header-right') || null;
    this.viewport = document.getElementById('evo-tree-viewport');
    this.treeCanvas = document.getElementById('evo-tree-canvas');
    this.treeCtx = this.treeCanvas ? this.treeCanvas.getContext('2d') : null;
    this.stage = document.getElementById('evo-tree-stage');
    this.nodesLayer = document.getElementById('evo-tree-nodes');
    this.zoomLabel = document.getElementById('evo-zoom-label');
    this.cladeBar = document.getElementById('evo-clade-bar');
    this.searchInput = document.getElementById('evo-search-input');
    this.searchResults = document.getElementById('evo-search-results');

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
    this.minZoom = 0.10;
    this.maxZoom = 2.6;
    this.panX = 0;
    this.panY = 0;
    this.selectedKey = null;
    this.hoveredKey = null;
    this.hoverEnterTimer = null;
    this.hoverLeaveTimer = null;
    this.activeClade = 'all';
    this.positions = Object.create(null);
    this.edges = [];
    this.childrenMap = Object.create(null);
    this.parentsMap = Object.create(null);

    this.worldWidth = WORLD_WIDTH;
    this.worldHeight = WORLD_HEIGHT;

    this.activePointers = new Map();
    this.isDragging = false;
    this.dragMovedDist = 0;
    this.downNodeKey = null;
    this.lastPanPointer = null;
    this.lastPinchDist = null;
    this.lastPinchMid = null;
    this.nodeElements = new Map();
    this.edgeElements = [];
    this.spotlightActive = false;
    this.treeCssWidth = 0;
    this.treeCssHeight = 0;
    this.treeDpr = 1;
    this.cladeFilterButtons = new Map();
    this.renderedTreeSignature = null;
    this.viewportRect = null;
    this.transformRafId = null;
    this.cameraAnim = null;
    this.lastZoomText = '';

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

    document.getElementById('evo-reset-view-btn')?.addEventListener('click', () => {
      this.cameraAnim = null;
      this.setCladeFilter('all', false);
      this.selectTank(null);
      this.fitToViewport(true);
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
          this.selectTank(targetKey, { forceSelect: true, centerNode: true });
        }
      });
    };
    bindSpecJump(this.previewFrom);
    bindSpecJump(this.previewInto);

    this.bindSearchControls();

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
        this.drawTreeCanvas();
        if (this.selectedKey) {
          this.resizeCanvas();
          this.drawPreviewTank();
        }
      }
    });

    if (!this.viewport) return;

    this.viewport.addEventListener('wheel', (e) => {
      e.preventDefault();
      this.cameraAnim = null;
      const rect = this.viewport.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
      this.zoomAtPoint(factor, cx, cy);
    }, { passive: false });

    this.viewport.addEventListener('pointerdown', (e) => {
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
          // Ignore capture failures on synthetic/non-active pointers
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
          return name.includes(q) || key.toLowerCase().includes(q);
        })
        .sort((a, b) => {
          const aStarts = (a[1].name || a[0]).toLowerCase().startsWith(q) ? 0 : 1;
          const bStarts = (b[1].name || b[0]).toLowerCase().startsWith(q) ? 0 : 1;
          if (aStarts !== bStarts) return aStarts - bStarts;
          return (a[1].reqLevel || 1) - (b[1].reqLevel || 1);
        })
        .slice(0, 8);

      if (matches.length === 0) {
        this.searchResults.innerHTML = '<div class="evo-search-empty">No matching tank</div>';
        this.searchResults.classList.remove('hidden');
        return;
      }

      this.searchResults.innerHTML = matches.map(([key, cfg]) => {
        const pos = this.positions[key];
        const cladeColor = CLADES[pos?.clade || 'origin']?.color || '#00b2e1';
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

  jumpToTank(key) {
    if (!CONFIG.CHASSIS[key]) return;
    this.setCladeFilter('all', false);
    this.closeSearchResults();
    if (this.searchInput) {
      this.searchInput.value = CONFIG.CHASSIS[key].name || key;
    }
    this.selectTank(key, { forceSelect: true, centerNode: true, zoomToReadable: true });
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
    const order = ['all', 'twin', 'flank', 'director', 'trapper', 'pounder', 'machinegun', 'sniper', 'desmos', 'smasher', 'origin'];
    this.cladeBar.innerHTML = '';
    this.cladeFilterButtons.clear();

    order.forEach(cladeKey => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'evo-clade-btn';
      btn.dataset.clade = cladeKey;
      btn.setAttribute('role', 'tab');

      if (cladeKey === 'all') {
        btn.textContent = 'All Branches';
        btn.style.setProperty('--clade-accent', '#00b2e1');
      } else {
        const info = CLADES[cladeKey];
        btn.textContent = info?.short || cladeKey;
        btn.style.setProperty('--clade-accent', info?.color || '#00b2e1');
      }

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.setCladeFilter(cladeKey, true);
      });

      this.cladeBar.appendChild(btn);
      this.cladeFilterButtons.set(cladeKey, btn);
    });

    this.syncCladeButtons();
  }

  syncCladeButtons() {
    this.cladeFilterButtons.forEach((btn, key) => {
      const active = key === this.activeClade;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', active ? 'true' : 'false');
    });
  }

  setCladeFilter(cladeKey, animateCamera = false) {
    this.activeClade = CLADES[cladeKey] ? cladeKey : 'all';
    this.syncCladeButtons();
    if (this.activeClade !== 'all') {
      this.selectedKey = null;
      this.hoveredKey = null;
      this.updatePreviewWindow(false);
    }
    this.applySpotlight();

    if (animateCamera) {
      if (this.activeClade === 'all') {
        this.fitToViewport(true);
      } else {
        this.focusClade(this.activeClade);
      }
    }
  }

  focusClade(cladeKey) {
    const cladeNodes = Object.entries(this.positions)
      .filter(([, pos]) => pos.clade === cladeKey)
      .map(([, pos]) => pos);
    if (cladeNodes.length === 0 || !this.viewport) return;

    const rootPos = this.positions.basic;
    if (rootPos) cladeNodes.push(rootPos);

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
    cladeNodes.forEach(p => {
      minX = Math.min(minX, p.x - 95);
      maxX = Math.max(maxX, p.x + 95);
      minY = Math.min(minY, p.y - 95);
      maxY = Math.max(maxY, p.y + 115);
    });

    const vw = this.viewport.clientWidth || window.innerWidth;
    const vh = this.viewport.clientHeight || window.innerHeight;
    const padX = 80;
    const padTop = 96;
    const padBottom = 60;
    const boxW = Math.max(240, maxX - minX);
    const boxH = Math.max(240, maxY - minY);
    const targetZoom = Math.min(1.05, Math.max(this.minZoom, Math.min((vw - padX * 2) / boxW, (vh - padTop - padBottom) / boxH)));
    const centerX = (minX + maxX) / 2;
    const centerY = (minY + maxY) / 2;
    const targetPanX = vw / 2 - centerX * targetZoom;
    const targetPanY = (vh + padTop - padBottom) / 2 - centerY * targetZoom;
    this.animateCamera(targetPanX, targetPanY, targetZoom);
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
    // If spotlight hover is already active on another node, switch smoothly with minimal delay;
    // when idle, require brief 55ms dwell so sweeping the cursor rapidly across nodes never flickers.
    const delayMs = this.hoveredKey ? 28 : 55;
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
    }, 75);
  }

  setHoveredNode(chassisKey) {
    const next = (chassisKey && this.positions[chassisKey]) ? chassisKey : null;
    if (this.hoveredKey === next) return;
    this.hoveredKey = next;
    this.applySpotlight();
  }

  applySpotlight() {
    if (!this.stage) return;
    const focusKey = this.hoveredKey || this.selectedKey;

    if (focusKey && this.positions[focusKey]) {
      const { ancestors, descendants, activeNodes } = this.getLineageSets(focusKey);
      this.spotlightActive = true;
      this.stage.classList.add('has-spotlight');

      this.nodeElements.forEach((nodeEl, key) => {
        const isFocus = key === focusKey;
        const isSelected = key === this.selectedKey;
        const isAncestor = ancestors.has(key);
        const isDescendant = descendants.has(key);
        const isActive = activeNodes.has(key);
        nodeEl.classList.toggle('is-spotlight-active', isActive);
        nodeEl.classList.toggle('is-spotlight-focus', isFocus);
        nodeEl.classList.toggle('selected', isSelected);
        nodeEl.classList.toggle('is-parent-highlight', isAncestor);
        nodeEl.classList.toggle('is-child-highlight', isDescendant);
      });

      this.edgeElements.forEach((edge) => {
        const onAncestorEdge = (edge.from === focusKey || ancestors.has(edge.from)) && (edge.to === focusKey || ancestors.has(edge.to));
        const onDescendantEdge = (edge.from === focusKey || descendants.has(edge.from)) && descendants.has(edge.to);
        edge.highlighted = onAncestorEdge || onDescendantEdge;
      });
      this.drawTreeCanvas();
      return;
    }

    if (this.activeClade !== 'all') {
      this.spotlightActive = true;
      this.stage.classList.add('has-spotlight');
      const cladeActiveNodes = new Set(['basic']);
      Object.entries(this.positions).forEach(([key, pos]) => {
        if (pos.clade === this.activeClade) {
          cladeActiveNodes.add(key);
          (this.parentsMap[key] || []).forEach(p => cladeActiveNodes.add(p));
        }
      });

      this.nodeElements.forEach((nodeEl, key) => {
        const isActive = cladeActiveNodes.has(key);
        nodeEl.classList.toggle('is-spotlight-active', isActive);
        nodeEl.classList.remove('is-spotlight-focus', 'selected', 'is-parent-highlight', 'is-child-highlight');
      });

      this.edgeElements.forEach((edge) => {
        edge.highlighted = edge.clade === this.activeClade || (this.positions[edge.to]?.clade === this.activeClade && edge.from === 'basic');
      });
      this.drawTreeCanvas();
      return;
    }

    this.spotlightActive = false;
    this.stage.classList.remove('has-spotlight');
    this.nodeElements.forEach(nodeEl => {
      nodeEl.classList.remove('is-spotlight-active', 'is-spotlight-focus', 'selected', 'is-parent-highlight', 'is-child-highlight');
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
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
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

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, vw, vh);

    ctx.translate(this.panX, this.panY);
    ctx.scale(this.zoom, this.zoom);

    // 1. Separated Concentric Tier Background Zones
    const zoneFills = isLight
      ? {
          1: 'rgba(125, 211, 252, 0.36)',
          2: 'rgba(110, 231, 183, 0.32)',
          3: 'rgba(147, 197, 253, 0.36)',
          4: 'rgba(216, 180, 254, 0.36)',
          5: 'rgba(252, 211, 77, 0.36)',
          6: 'rgba(251, 113, 133, 0.34)'
        }
      : {
          1: 'rgba(14, 116, 144, 0.28)',
          2: 'rgba(16, 185, 129, 0.13)',
          3: 'rgba(59, 130, 246, 0.14)',
          4: 'rgba(168, 85, 247, 0.13)',
          5: 'rgba(245, 158, 11, 0.15)',
          6: 'rgba(244, 63, 94, 0.14)'
        };

    const borderStrokes = isLight
      ? {
          1: 'rgba(2, 132, 199, 0.42)',
          2: 'rgba(5, 150, 105, 0.38)',
          3: 'rgba(37, 99, 235, 0.38)',
          4: 'rgba(124, 58, 237, 0.38)',
          5: 'rgba(217, 119, 6, 0.42)',
          6: 'rgba(225, 29, 72, 0.44)'
        }
      : {
          1: 'rgba(34, 211, 238, 0.48)',
          2: 'rgba(52, 211, 153, 0.44)',
          3: 'rgba(96, 165, 250, 0.44)',
          4: 'rgba(192, 132, 252, 0.44)',
          5: 'rgba(251, 191, 36, 0.48)',
          6: 'rgba(251, 113, 133, 0.50)'
        };

    for (let i = 0; i < TIER_ZONES.length; i++) {
      const zone = TIER_ZONES[i];
      ctx.beginPath();
      ctx.arc(ROOT_X, ROOT_Y, zone.outerR, 0, Math.PI * 2, false);
      if (zone.innerR > 0) {
        ctx.arc(ROOT_X, ROOT_Y, zone.innerR, 0, Math.PI * 2, true);
      }
      ctx.fillStyle = zoneFills[zone.tier] || zoneFills[2];
      ctx.fill('evenodd');
    }

    // 2. Dashed Tier Border Circles
    ctx.lineWidth = 2.4;
    ctx.setLineDash([9, 11]);
    for (let i = 0; i < TIER_ZONES.length; i++) {
      const zone = TIER_ZONES[i];
      ctx.beginPath();
      ctx.arc(ROOT_X, ROOT_Y, zone.outerR, 0, Math.PI * 2);
      ctx.strokeStyle = borderStrokes[zone.tier] || borderStrokes[2];
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // 3. Branch Edges (Casing + Clade Lines)
    const casingWidths = { 2: 11, 3: 8.5, 4: 6.8, 5: 7.4, 6: 7.8 };
    const casingHighlightWidths = { 2: 14, 3: 11.5, 4: 9.5, 5: 10.5, 6: 11.0 };
    const primaryWidths = { 2: 6.4, 3: 4.8, 4: 3.4, 5: 3.8, 6: 4.1 };
    const primaryHighlightWidths = { 2: 8.5, 3: 6.8, 4: 5.2, 5: 5.8, 6: 6.2 };
    const normalCasingColor = isLight ? 'rgba(255, 255, 255, 0.72)' : '#13161b';
    const highlightCasingColor = isLight ? 'rgba(255, 255, 255, 0.96)' : '#0b0d11';
    const hasSpotlight = this.spotlightActive;

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const drawEdgePass = (onlyHighlighted) => {
      for (let i = 0; i < this.edgeElements.length; i++) {
        const edge = this.edgeElements[i];
        const isHi = Boolean(hasSpotlight && edge.highlighted);
        if (onlyHighlighted !== isHi) continue;

        if (!edge.isPrimary) {
          ctx.globalAlpha = isHi ? 1.0 : (hasSpotlight ? 0.12 : (isLight ? 0.56 : 0.44));
          ctx.setLineDash(isHi ? [] : [8, 6]);
          ctx.lineWidth = isHi ? 4.2 : 2.4;
          ctx.strokeStyle = isHi ? edge.bright : edge.color;
          ctx.stroke(edge.path2d);
          continue;
        }

        ctx.setLineDash([]);
        ctx.globalAlpha = isHi ? 1.0 : (hasSpotlight ? 0.12 : 1.0);
        ctx.lineWidth = (isHi ? casingHighlightWidths[edge.tier] : casingWidths[edge.tier]) || 8.5;
        ctx.strokeStyle = isHi ? highlightCasingColor : normalCasingColor;
        ctx.stroke(edge.path2d);

        ctx.globalAlpha = isHi ? 1.0 : (hasSpotlight ? 0.12 : 0.92);
        ctx.lineWidth = (isHi ? primaryHighlightWidths[edge.tier] : primaryWidths[edge.tier]) || 4.8;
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

  renderTree() {
    if (!this.stage || !this.nodesLayer) return;

    const { fillColor, strokeColor } = this.getActiveColors();
    const chassisCount = Object.keys(CONFIG.CHASSIS).length;
    const signature = `${serializeFillKey(fillColor)}|${strokeColor}|${chassisCount}`;

    if (this.cladeBar && this.cladeFilterButtons.size === 0) {
      this.renderCladeBar();
    }

    if (this.renderedTreeSignature === signature && this.nodeElements.size > 0) {
      this.applySpotlight();
      return;
    }

    const { positions, edges, childrenMap, parentsMap, worldWidth, worldHeight } = buildTreeLayout();
    this.positions = positions;
    this.edges = edges;
    this.childrenMap = childrenMap;
    this.parentsMap = parentsMap;
    this.worldWidth = worldWidth;
    this.worldHeight = worldHeight;

    this.stage.style.width = `${worldWidth}px`;
    this.stage.style.height = `${worldHeight}px`;

    this.nodesLayer.innerHTML = '';
    this.nodeElements.clear();
    this.edgeElements = [];

    const nodesFrag = document.createDocumentFragment();

    // 1. Tier Boundary Text Labels
    TIER_ZONES.forEach(zone => {
      zone.tagAngles.forEach(deg => {
        const rad = (deg * Math.PI) / 180;
        const lx = ROOT_X + Math.cos(rad) * zone.outerR;
        const ly = ROOT_Y + Math.sin(rad) * zone.outerR;
        const tag = document.createElement('div');
        tag.className = `evo-tier-arc-tag tier-${zone.tier}`;
        tag.style.left = `${lx}px`;
        tag.style.top = `${ly}px`;
        tag.textContent = zone.label;
        nodesFrag.appendChild(tag);
      });
    });

    // 2. Clade Trunk Labels along the primary stems
    CLADE_TRUNK_LABELS.forEach(item => {
      const info = CLADES[item.clade];
      if (!info) return;
      const rad = (item.angleDeg * Math.PI) / 180;
      const lx = ROOT_X + Math.cos(rad) * item.radius;
      const ly = ROOT_Y + Math.sin(rad) * item.radius;
      const badge = document.createElement('div');
      badge.className = 'evo-clade-trunk-label';
      badge.style.left = `${lx}px`;
      badge.style.top = `${ly}px`;
      badge.style.setProperty('--evo-clade-color', info.color);
      badge.textContent = item.text;
      nodesFrag.appendChild(badge);
    });

    // 3. Cache Path2D Branch Curves (Secondary underneath Primary)
    const orderedEdges = [
      ...edges.filter(e => !e.isPrimary),
      ...edges.filter(e => e.isPrimary)
    ];

    orderedEdges.forEach(edge => {
      const fromPos = positions[edge.from];
      const toPos = positions[edge.to];
      if (!fromPos || !toPos) return;

      const d = createRadialBranchPath(fromPos, toPos, edge.isPrimary);
      this.edgeElements.push({
        from: edge.from,
        to: edge.to,
        clade: edge.clade,
        tier: toPos.tier,
        color: edge.color,
        bright: edge.bright,
        isPrimary: edge.isPrimary,
        path2d: new Path2D(d),
        highlighted: false
      });
    });

    // 4. Poster Taxonomic Legend on Bottom-Left of Stage (like UsefulCharts poster key)
    const keyEl = document.createElement('div');
    keyEl.className = 'evo-poster-legend';
    keyEl.innerHTML = `
      <div class="evo-poster-legend-title">Tank Tiers &amp; Branches</div>
      <div class="evo-poster-legend-ranks">
        <div class="evo-legend-rank"><span class="evo-legend-dot r-t1"></span><span>Tier 1 · Lvl 1</span></div>
        <div class="evo-legend-rank"><span class="evo-legend-dot r-t2"></span><span>Tier 2 · Lvl 15</span></div>
        <div class="evo-legend-rank"><span class="evo-legend-dot r-t3"></span><span>Tier 3 · Lvl 30</span></div>
        <div class="evo-legend-rank"><span class="evo-legend-dot r-t4"></span><span>Tier 4 · Lvl 45</span></div>
        <div class="evo-legend-rank"><span class="evo-legend-dot r-t5"></span><span>Tier 5 · Lvl 60</span></div>
        <div class="evo-legend-rank"><span class="evo-legend-dot r-t6"></span><span>Tier 6 · Lvl 75</span></div>
      </div>
      <div class="evo-poster-legend-lines">
        <div class="evo-legend-line-item"><span class="evo-legend-line solid"></span><span>Primary Lineage</span></div>
        <div class="evo-legend-line-item"><span class="evo-legend-line dashed"></span><span>Hybrid Cross-Upgrade</span></div>
      </div>
    `;
    nodesFrag.appendChild(keyEl);

    // 5. Render Circular Tank Medallions with Always-Visible Labels
    Object.keys(positions).forEach(key => {
      const cfg = CONFIG.CHASSIS[key];
      const pos = positions[key];
      if (!cfg) return;

      const cladeInfo = CLADES[pos.clade] || CLADES.origin;
      const diameter = pos.nodeRadius * 2;
      const iconSize = Math.round(diameter * 0.86);

      const node = document.createElement('div');
      node.className = `evo-tree-node tier-${pos.tier}`;
      node.dataset.chassis = key;
      node.dataset.clade = pos.clade;
      node.style.left = `${pos.x}px`;
      node.style.top = `${pos.y}px`;
      node.style.setProperty('--evo-clade-color', cladeInfo.color);
      node.style.setProperty('--evo-clade-bright', cladeInfo.bright);
      node.style.setProperty('--evo-node-size', `${diameter}px`);

      const iconSrc = generateTankPreviewDataUrl(key, fillColor, strokeColor, iconSize);
      const lvlLabel = cfg.reqLevel <= 1 ? 'Lvl 1' : `Lvl ${cfg.reqLevel}`;

      node.innerHTML = `
        <div class="evo-node-circle">
          <img class="evo-node-tank-img" src="${iconSrc}" alt="${cfg.name}" width="${iconSize}" height="${iconSize}" decoding="async" draggable="false" />
        </div>
        <div class="evo-node-label">
          <span class="evo-node-name">${cfg.name}</span>
          <span class="evo-node-lvl">${lvlLabel}</span>
        </div>
      `;

      node.addEventListener('pointerenter', () => {
        if (!this.isDragging) {
          this.scheduleHoverEnter(key);
        }
      });
      node.addEventListener('pointerleave', () => {
        this.scheduleHoverLeave(key);
      });

      nodesFrag.appendChild(node);
      this.nodeElements.set(key, node);
    });

    this.nodesLayer.appendChild(nodesFrag);
    this.renderedTreeSignature = signature;

    this.applySpotlight();
    this.updatePreviewWindow(false);
  }

  selectTank(chassisKey, { forceSelect = false, centerNode = false, zoomToReadable = false } = {}) {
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
    this.updatePreviewWindow(prevKey !== this.selectedKey);

    if (this.selectedKey) {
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
    const targetZoom = zoomToReadable ? Math.max(this.zoom, 0.88) : this.zoom;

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

  animateCamera(targetPanX, targetPanY, targetZoom, durationMs = 260) {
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
    const parentKeys = (this.parentsMap[this.selectedKey] || []).filter(k => CONFIG.CHASSIS[k]);
    const childKeys = (this.childrenMap[this.selectedKey] || []).filter(k => CONFIG.CHASSIS[k]);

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
      this.previewDesc.textContent = cfg.desc || 'Combat tank chassis.';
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
    const margin = Math.max(70, (pos.nodeRadius || 40) * this.zoom + 28);

    let nextPanX = this.panX;
    let nextPanY = this.panY;
    let changed = false;

    if (window.innerWidth > 820) {
      const paneWidth = this.previewPane.offsetWidth || Math.min(430, Math.max(320, vw * 0.34));
      const safeRight = vw - paneWidth - margin;
      if (screenX > safeRight) {
        nextPanX -= (screenX - safeRight);
        changed = true;
      } else if (screenX < margin) {
        nextPanX += (margin - screenX);
        changed = true;
      }
      if (screenY < margin + 40) {
        nextPanY += (margin + 40 - screenY);
        changed = true;
      } else if (screenY > vh - margin) {
        nextPanY -= (screenY - (vh - margin));
        changed = true;
      }
    } else {
      const paneHeight = this.previewPane.offsetHeight || 160;
      const safeTop = paneHeight + margin;
      if (screenY < safeTop) {
        nextPanY += (safeTop - screenY);
        changed = true;
      } else if (screenY > vh - margin) {
        nextPanY -= (screenY - (vh - margin));
        changed = true;
      }
      if (screenX < margin) {
        nextPanX += (margin - screenX);
        changed = true;
      } else if (screenX > vw - margin) {
        nextPanX -= (screenX - (vw - margin));
        changed = true;
      }
    }

    if (changed) {
      this.animateCamera(nextPanX, nextPanY, this.zoom, 220);
    }
  }

  resizeCanvas() {
    if (!this.previewCanvas || !this.previewStage) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const canvasRect = this.previewCanvas.getBoundingClientRect();
    const cssW = Math.max(80, Math.round(this.previewCanvas.clientWidth || canvasRect.width || this.previewStage.clientWidth || 300));
    const cssH = Math.max(80, Math.round(this.previewCanvas.clientHeight || canvasRect.height || this.previewStage.clientHeight || 220));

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
    if (chassis.orbitShield) {
      const s = chassis.orbitShield;
      maxUnitExtent = Math.max(maxUnitExtent, bodyMult * ((s.ringRadiusMultiplier ?? 1.88) + (s.nodeRadiusMultiplier ?? 0.50)));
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

    if (chassis.orbitShield) {
      drawPreviewOrbitShieldRing(ctx, radius, chassis.orbitShield);
    }

    const armorLayers = getOuterArmorLayers(chassis);
    for (let i = 0; i < armorLayers.length; i++) {
      const layer = armorLayers[i];
      const outerRadius = radius * (layer.radiusMultiplier || 1.55);
      const innerRadius = layer.innerRadiusMultiplier ? radius * layer.innerRadiusMultiplier : 0;
      const layerAngle = (layer.initialAngle || 0) + this.spinAngle * ((layer.spinSpeed ?? 2.2) / 4);
      drawPreviewPolygon(
        ctx, 0, 0, outerRadius,
        layer.sides || 6,
        layerAngle,
        layer.color || '#343444',
        layer.stroke || '#20202c',
        strokeWidth,
        innerRadius
      );
    }

    const drawTurret = (turret) => {
      ctx.save();
      ctx.rotate(this.tankAngle + (turret.angleOffset || 0));

      const bx = (turret.xOffset || 0) * scale;
      const bX = ((turret.xOffset || 0) + (turret.barrelXOffset || 0)) * scale;
      const backWidth = turret.width * scale;
      const frontWidth = (turret.frontWidth || turret.width) * scale;
      const halfBack = backWidth / 2;
      const halfFront = frontWidth / 2;
      const tLen = turret.length * scale;
      const tY = (turret.yOffset || 0) * scale;
      const bY = ((turret.yOffset || 0) + (turret.barrelYOffset || 0)) * scale;

      const tFill = turret.fillColor || '#999999';
      const tStroke = turret.strokeColor || '#666666';
      const tStrokeW = turret.strokeWidth !== undefined ? strokeWidth * 0.9 * (turret.strokeWidth / 3.5) : strokeWidth * 0.9;

      ctx.fillStyle = tFill;
      ctx.strokeStyle = tStroke;
      ctx.lineWidth = tStrokeW;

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
      ctx.lineJoin = turret.lineJoin || 'round';
      ctx.stroke();

      if (turret.isAutoTurret && !turret.hideMount) {
        const mountR = (turret.mountRadius || 11) * scale;
        ctx.beginPath();
        ctx.arc(bx, tY, mountR, 0, Math.PI * 2);
        ctx.fillStyle = tFill;
        ctx.fill();
        ctx.lineWidth = tStrokeW * 0.94;
        ctx.strokeStyle = tStroke;
        ctx.stroke();
      }

      ctx.restore();
    };

    getTankRenderParts(chassis).forEach(part => {
      if (part.type === 'body') {
        drawPreviewPolygon(
          ctx, 0, 0, radius,
          chassis.sides || 0,
          this.tankAngle + (chassis.bodyAngleOffset || 0),
          fillColor,
          strokeColor,
          strokeWidth
        );
        if (chassis.bodyEmblem) {
          drawPreviewBodyEmblem(ctx, 0, 0, radius, this.tankAngle, chassis.bodyEmblem, strokeWidth * 0.9);
        }
      } else {
        drawTurret(part.turret);
      }
    });

    if (chassis.orbitShield) {
      const orbitOffset = this.spinAngle * ((chassis.orbitShield.spinSpeed ?? 0.65) / 2.2);
      drawPreviewOrbitShieldNodes(ctx, radius, orbitOffset, chassis.orbitShield, strokeWidth * 0.9);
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

      const isCompact = window.innerWidth <= 820;
      if (this.headerLeft) {
        this.headerLeft.style.transform = isCompact
          ? ''
          : `translate3d(${(-effNx * 4).toFixed(2)}px, ${(-effNy * 3).toFixed(2)}px, 0)`;
      }
      if (this.headerRight) {
        this.headerRight.style.transform = isCompact
          ? ''
          : `translate3d(${(-effNx * 4).toFixed(2)}px, ${(-effNy * 3).toFixed(2)}px, 0)`;
      }
      if (this.previewInfo) {
        this.previewInfo.style.transform = isCompact
          ? ''
          : `perspective(920px) translate3d(${(-effNx * 6).toFixed(2)}px, ${(-effNy * 4.5).toFixed(2)}px, 0) rotateY(${(-5 + effNx * 1.8).toFixed(2)}deg) rotateX(${(1 - effNy * 1.4).toFixed(2)}deg)`;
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

  stopLoop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.cameraAnim = null;
    if (this.headerLeft) this.headerLeft.style.transform = '';
    if (this.headerRight) this.headerRight.style.transform = '';
    if (this.previewStage) this.previewStage.style.transform = '';
    if (this.previewInfo) this.previewInfo.style.transform = '';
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
    if (!deferApply) this.applyTransform();
  }

  fitToViewport(animate = false) {
    if (!this.viewport) return;
    const vw = this.viewport.clientWidth || window.innerWidth;
    const vh = this.viewport.clientHeight || window.innerHeight;

    const padX = 48;
    const padTop = 76;
    const padBottom = 34;
    const scaleX = (vw - padX * 2) / this.worldWidth;
    const scaleY = (vh - padTop - padBottom) / this.worldHeight;
    const targetZoom = Math.min(1.0, Math.max(this.minZoom, Math.min(scaleX, scaleY)));
    const targetPanX = (vw - this.worldWidth * targetZoom) / 2;
    const targetPanY = padTop + (vh - padTop - padBottom - this.worldHeight * targetZoom) / 2;

    if (animate) {
      this.animateCamera(targetPanX, targetPanY, targetZoom);
    } else {
      this.zoom = targetZoom;
      this.panX = targetPanX;
      this.panY = targetPanY;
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
    }
    this.drawTreeCanvas();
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
    this.selectedKey = null;
    this.hoveredKey = null;
    this.activeClade = 'all';
    if (this.searchInput) this.searchInput.value = '';
    this.closeSearchResults();
    this.hasPointer = false;
    this.targetNx = 0;
    this.targetNy = 0;
    this.modalOpen = true;
    this.renderTree();
    this.syncCladeButtons();
    this.ui.openModal(this.modal);
    this.syncSlantGeometry();
    this.fitToViewport(false);
    this.startLoop();
    requestAnimationFrame(() => {
      if (this.viewport) {
        this.viewportRect = this.viewport.getBoundingClientRect();
      }
      this.syncSlantGeometry();
      this.fitToViewport(false);
    });
  }

  close() {
    if (!this.modal) return;
    this.cancelHoverTimers();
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
    });
  }
}
