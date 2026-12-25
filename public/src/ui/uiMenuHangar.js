import {
  CONFIG,
  getTankRenderParts,
  getDynamicTankRenderParts,
  getRotaryBarrelColors,
  getOuterArmorLayers
} from '../core/config.js';
import {
  drawPreviewPolygon,
  drawPreviewBodyEmblem,
  drawPreviewOrbitShieldRing,
  drawPreviewOrbitShieldNodes,
  drawRotaryDrumSeams,
  getAllOrbitShields,
  drawPreviewCustomPart
} from './uiPreviews.js';

function createRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Clean Gestaldian garrison tank silhouettes for the full-scale top-right bay
const GESTALDIAN_PARKED_POOL = [
  'basic', 'pounder', 'destroyer', 'single', 'sniper',
  'twin', 'machinegun', 'annihilator', 'hybrid', 'rifle',
  'assassin', 'flankguard', 'hunter', 'gunner'
];

// Muted Gestaldian Blue (weathered depot finish of gestald_blue #2474d6)
const MUTED_GESTALDIAN_PAINT = {
  fill: '#2b5578',
  stroke: '#19354d',
  barrelFill: '#7d828a',
  barrelStroke: '#41464e'
};

function getWW2HangarPalette(isLight) {
  // Weathered dark 1940s concrete floor in both modes; subtly lifted in light UI mode for crisp tile separation
  const baseRgb = isLight ? [53, 56, 61] : [36, 39, 44];
  const baseHex = isLight ? '#35383d' : '#24272c';

  return {
    concreteBase: baseHex,
    concreteSlabRgb: baseRgb,
    tarSeam: isLight ? 'rgba(14, 15, 18, 0.68)' : 'rgba(7, 8, 10, 0.78)',
    jointLight: isLight ? 'rgba(255, 250, 238, 0.055)' : 'rgba(255, 250, 238, 0.035)',
    crackStroke: isLight ? 'rgba(15, 16, 19, 0.48)' : 'rgba(8, 9, 12, 0.56)',
    rustStain: isLight ? 'rgba(116, 68, 38, 0.16)' : 'rgba(104, 58, 30, 0.18)',
    dustPatch: isLight ? 'rgba(156, 146, 126, 0.085)' : 'rgba(138, 128, 108, 0.055)',
    // Faded 1940s wartime ochre & chalk-white bay markings (not neon)
    paintOchre: isLight ? 'rgba(196, 152, 58, 0.46)' : 'rgba(186, 142, 50, 0.38)',
    paintOchreStrong: isLight ? 'rgba(202, 156, 56, 0.66)' : 'rgba(192, 146, 48, 0.56)',
    paintChalk: isLight ? 'rgba(218, 214, 200, 0.30)' : 'rgba(204, 200, 186, 0.22)',
    paintHazardDark: 'rgba(20, 21, 24, 0.76)',
    stencilText: isLight ? 'rgba(214, 208, 192, 0.24)' : 'rgba(196, 190, 174, 0.19)',
    stencilOchre: isLight ? 'rgba(198, 154, 60, 0.36)' : 'rgba(188, 144, 52, 0.28)',
    // Heavy cast-iron & timber-planked WW2 service bay
    pitShadow: isLight ? '#1d1f24' : '#14161a',
    ironPlate: isLight ? '#3f434a' : '#2d3138',
    ironPlateDark: isLight ? '#2a2d33' : '#1e2127',
    ironRivet: isLight ? '#5a5f68' : '#434852',
    timberBase: isLight ? '#534538' : '#3e3329',
    timberDark: isLight ? '#3c3127' : '#2b231b',
    timberGrain: 'rgba(18, 13, 9, 0.36)',
    steelDark: '#1b1e23',
    steelMid: '#434852',
    steelLight: '#6b717c',
    grateBg: '#14161a',
    grateBar: '#454a52',
    // Heavy steel-grouser WW2 track marks
    trackBase: isLight ? 'rgba(16, 16, 18, 0.26)' : 'rgba(8, 9, 11, 0.30)',
    trackCleat: isLight ? 'rgba(10, 11, 13, 0.42)' : 'rgba(5, 6, 8, 0.48)',
    trackMudEdge: isLight ? 'rgba(92, 78, 58, 0.13)' : 'rgba(74, 62, 46, 0.14)',
    trackSmear: isLight ? 'rgba(16, 17, 20, 0.16)' : 'rgba(8, 9, 12, 0.18)',
    // Motor oil spills & grease
    oilHalo: 'rgba(10, 11, 14, 0.32)',
    oilCore: 'rgba(8, 9, 12, 0.78)',
    oilSheenA: 'rgba(56, 118, 132, 0.22)',
    oilSheenB: 'rgba(164, 118, 52, 0.18)',
    oilHighlight: 'rgba(210, 218, 224, 0.22)',
    shadowColor: 'rgba(0, 0, 0, 0.50)',
    // Warm dusty WW2 factory skylight shafts & steel roof-truss shadows
    skylightPane: isLight ? 'rgba(235, 226, 204, 0.068)' : 'rgba(220, 212, 192, 0.052)',
    trussShadow: isLight ? 'rgba(8, 9, 12, 0.16)' : 'rgba(0, 0, 0, 0.22)',
    vignetteEdge: isLight ? 'rgba(8, 9, 12, 0.40)' : 'rgba(0, 0, 0, 0.48)',
    // Vintage 1940s workshop props
    toolboxOuter: '#2c2f35',
    toolboxOuterStroke: '#181a1e',
    toolboxTray: '#6c2827',
    toolboxTrayInner: '#531d1d',
    toolboxRim: '#883836',
    brassClasp: '#a88c4c',
    toolMetal: '#9aa0a8',
    toolMetalHighlight: '#c0c6ce',
    toolMetalStroke: '#33373e',
    toolHandle: '#3d4149',
    toolWood: '#8b6844',
    ragFill: '#8d877a',
    ragStroke: '#524e45',
    lampBody: '#2b2e34',
    lampStroke: '#16181c',
    lampGlass: '#dfb442',
    lampGlow: 'rgba(238, 192, 74, 0.17)',
    crateWood: '#635c46',
    crateWoodDark: '#474232',
    crateStroke: '#2b281e',
    crateStrap: '#393d44',
    shellBrass: '#c4a24d',
    jerrycanFill: '#4e5943',
    jerrycanStroke: '#2b3224',
    drumColors: [
      { fill: '#6e3631', stroke: '#3c1b18' },
      { fill: '#4b5743', stroke: '#293024' },
      { fill: '#3f5364', stroke: '#232f39' }
    ]
  };
}

function buildConcreteGrainPattern(ctx, isLight) {
  const size = 160;
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;

  const rng = createRng(isLight ? 1943 : 1944);
  for (let i = 0; i < 720; i++) {
    const x = rng() * size;
    const y = rng() * size;
    const r = 0.8 + rng() * 2.1;
    const bright = rng() > 0.56;
    tctx.fillStyle = bright
      ? (isLight ? 'rgba(242,236,222,0.045)' : 'rgba(240,234,220,0.032)')
      : (isLight ? 'rgba(0,0,0,0.13)' : 'rgba(0,0,0,0.17)');
    tctx.fillRect(x, y, r, r);
  }
  return ctx.createPattern(tile, 'repeat');
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function drawWW2ConcreteFloor(ctx, w, h, pal, isLight, rng) {
  ctx.fillStyle = pal.concreteBase;
  ctx.fillRect(0, 0, w, h);

  const slabW = 224;
  const slabH = 224;
  const cols = Math.ceil(w / slabW) + 1;
  const rows = Math.ceil(h / slabH) + 1;
  const [br, bg, bb] = pal.concreteSlabRgb;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const delta = Math.round((rng() - 0.5) * 10);
      const warm = Math.round((rng() - 0.45) * 3);
      const x = c * slabW;
      const y = r * slabH;
      ctx.fillStyle = `rgb(${br + delta + warm}, ${bg + delta}, ${bb + delta - warm})`;
      ctx.fillRect(x, y, slabW, slabH);

      // Subtle dusty / weathered concrete blotch on select slabs
      if (rng() > 0.55) {
        const px = x + 36 + rng() * (slabW - 72);
        const py = y + 36 + rng() * (slabH - 72);
        const pr = 42 + rng() * 58;
        const g = ctx.createRadialGradient(px, py, 6, px, py, pr);
        g.addColorStop(0, rng() > 0.35 ? pal.dustPatch : pal.rustStain);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Classic 1940s bitumen tar-filled concrete expansion joints
  ctx.lineWidth = 3;
  ctx.strokeStyle = pal.tarSeam;
  ctx.beginPath();
  for (let c = 1; c < cols; c++) {
    const x = c * slabW + 0.5;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let r = 1; r < rows; r++) {
    const y = r * slabH + 0.5;
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  // Faint chipped-concrete edge highlight alongside tar seams
  ctx.lineWidth = 1;
  ctx.strokeStyle = pal.jointLight;
  ctx.beginPath();
  for (let c = 1; c < cols; c++) {
    const x = c * slabW + 3;
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let r = 1; r < rows; r++) {
    const y = r * slabH + 3;
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  // Heavy-armor concrete cracks branching out from slab joints
  ctx.strokeStyle = pal.crackStroke;
  ctx.lineWidth = 1.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    let cx = Math.floor(1 + rng() * Math.max(1, cols - 2)) * slabW;
    let cy = Math.floor(1 + rng() * Math.max(1, rows - 2)) * slabH;
    let ang = rng() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    const segs = 4 + Math.floor(rng() * 5);
    for (let s = 0; s < segs; s++) {
      ang += (rng() - 0.5) * 0.9;
      const step = 14 + rng() * 26;
      cx += Math.cos(ang) * step;
      cy += Math.sin(ang) * step;
      ctx.lineTo(cx, cy);
    }
    ctx.stroke();
  }

  // Coarse concrete mineral grit
  const pattern = buildConcreteGrainPattern(ctx, isLight);
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, w, h);
  }
}

function drawHazardBar(ctx, x, y, width, height, angle, pal, stripeW = 18) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.beginPath();
  ctx.rect(-width / 2, -height / 2, width, height);
  ctx.clip();

  ctx.fillStyle = pal.paintOchreStrong;
  ctx.fillRect(-width / 2, -height / 2, width, height);

  ctx.fillStyle = pal.paintHazardDark;
  const diagSpan = width + height * 2;
  for (let sx = -diagSpan; sx < diagSpan; sx += stripeW * 2) {
    ctx.beginPath();
    ctx.moveTo(sx, -height / 2 - 2);
    ctx.lineTo(sx + stripeW, -height / 2 - 2);
    ctx.lineTo(sx + stripeW - height, height / 2 + 2);
    ctx.lineTo(sx - height, height / 2 + 2);
    ctx.closePath();
    ctx.fill();
  }

  ctx.strokeStyle = pal.tarSeam;
  ctx.lineWidth = 1.6;
  ctx.strokeRect(-width / 2, -height / 2, width, height);
  ctx.restore();
}

function drawDrainageGrate(ctx, x, y, width, height, angle, pal) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Subtle rust halo around cast-iron floor drain
  const rustG = ctx.createRadialGradient(0, 0, height * 0.4, 0, 0, width * 0.65);
  rustG.addColorStop(0, pal.rustStain);
  rustG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rustG;
  ctx.fillRect(-width * 0.75, -height * 1.4, width * 1.5, height * 2.8);

  ctx.fillStyle = pal.grateBg;
  ctx.strokeStyle = pal.steelDark;
  ctx.lineWidth = 3.5;
  ctx.fillRect(-width / 2, -height / 2, width, height);
  ctx.strokeRect(-width / 2, -height / 2, width, height);

  ctx.fillStyle = pal.grateBar;
  const slots = Math.max(6, Math.floor(width / 15));
  const step = width / slots;
  for (let i = 1; i < slots; i++) {
    const bx = -width / 2 + i * step;
    ctx.fillRect(bx - 2.6, -height / 2 + 3, 5.2, height - 6);
  }
  // Center cross-bar
  ctx.fillRect(-width / 2 + 3, -2, width - 6, 4);
  ctx.restore();
}

// WW2 Armored Depot Service Bay (riveted cast-iron repair pad + planked center inspection pit + faded stencils)
function drawWW2HangarMarkings(ctx, w, h, serviceBay, topRightBay, pal, isPortraitNarrow) {
  if (!isPortraitNarrow) {
    // Heavy WW2 sliding hangar blast-door steel tracks embedded in concrete along far-left edge
    const railX = 36;
    ctx.fillStyle = pal.pitShadow;
    ctx.fillRect(railX - 10, 0, 22, h);
    ctx.fillStyle = pal.steelMid;
    ctx.fillRect(railX - 6, 0, 4, h);
    ctx.fillRect(railX + 3, 0, 4, h);
    // Riveted cross-ties along door track
    ctx.fillStyle = pal.ironPlateDark;
    for (let y = 18; y < h; y += 36) {
      ctx.fillRect(railX - 10, y, 22, 4);
    }
    drawHazardBar(ctx, railX + 20, serviceBay.y, Math.min(h * 0.44, 340), 17, Math.PI / 2, pal, 22);

    // Faded wartime chalk-white & ochre rollout lane leading from Bay 01 to the hangar doors
    ctx.save();
    ctx.strokeStyle = pal.paintOchre;
    ctx.lineWidth = 4;
    ctx.setLineDash([28, 20]);
    ctx.beginPath();
    ctx.moveTo(railX + 36, serviceBay.y);
    ctx.lineTo(serviceBay.x - serviceBay.r - 24, serviceBay.y);
    ctx.moveTo(serviceBay.x + serviceBay.r + 24, serviceBay.y);
    ctx.lineTo(w - 28, serviceBay.y);
    ctx.stroke();

    const laneHalf = Math.max(138, serviceBay.r * 0.98);
    ctx.setLineDash([]);
    ctx.lineWidth = 3.2;
    ctx.strokeStyle = pal.paintChalk;
    ctx.beginPath();
    ctx.moveTo(railX + 34, serviceBay.y - laneHalf);
    ctx.lineTo(w - 24, serviceBay.y - laneHalf);
    ctx.moveTo(railX + 34, serviceBay.y + laneHalf);
    ctx.lineTo(w - 24, serviceBay.y + laneHalf);
    ctx.stroke();

    // Worn wartime stencil text along the upper lane line
    ctx.font = '800 13px "Exo 2", "Segoe UI", sans-serif';
    ctx.fillStyle = pal.stencilText;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    ctx.fillText('KEEP LANE CLEAR  ·  HEAVY ARMOR', serviceBay.x + serviceBay.r + 36, serviceBay.y - laneHalf - 8);

    // Directional rollout chevrons pointing toward the left hangar door
    ctx.strokeStyle = pal.stencilOchre;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const chevStartX = Math.max(railX + 64, serviceBay.x - serviceBay.r - 92);
    if (chevStartX < serviceBay.x - serviceBay.r - 24) {
      for (let i = 0; i < 2; i++) {
        const cx = chevStartX + i * 30;
        ctx.beginPath();
        ctx.moveTo(cx + 16, serviceBay.y - 22);
        ctx.lineTo(cx, serviceBay.y);
        ctx.lineTo(cx + 16, serviceBay.y + 22);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // Full-scale WW2 Bay 02 markings for the Top-Right Parked Tank
  if (topRightBay) {
    ctx.save();
    ctx.translate(topRightBay.x, topRightBay.y);
    const halfW = topRightBay.bayHalfW;
    const bayFrontY = topRightBay.bayFrontY;

    // Faded chalk & ochre double-corner bay lines
    ctx.strokeStyle = pal.paintOchre;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-halfW, -topRightBay.bayBackY);
    ctx.lineTo(-halfW, bayFrontY);
    ctx.lineTo(-halfW + 38, bayFrontY);
    ctx.moveTo(halfW, -topRightBay.bayBackY);
    ctx.lineTo(halfW, bayFrontY);
    ctx.lineTo(halfW - 38, bayFrontY);
    ctx.stroke();

    ctx.font = '800 15px "Exo 2", "Segoe UI", sans-serif';
    ctx.fillStyle = pal.stencilText;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'bottom';
    ctx.fillText('BAY 02 · RESERVE', -halfW - 14, bayFrontY - 4);
    ctx.restore();
  }

  // Central WW2 Armored Service Pad & Timber-Planked Inspection Pit (BAY 01) beneath the Hero Tank
  ctx.save();
  ctx.translate(serviceBay.x, serviceBay.y);

  // Outer faded painted wartime bay box corners around the cast-iron turntable pit
  const boxHalf = serviceBay.r + 24;
  const cornerLen = 42;
  ctx.strokeStyle = pal.paintChalk;
  ctx.lineWidth = 3.5;
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(sx * boxHalf, sy * (boxHalf - cornerLen));
      ctx.lineTo(sx * boxHalf, sy * boxHalf);
      ctx.lineTo(sx * (boxHalf - cornerLen), sy * boxHalf);
      ctx.stroke();
    }
  }

  // Outer cast-iron recessed turntable curb
  ctx.beginPath();
  ctx.arc(0, 0, serviceBay.r + 8, 0, Math.PI * 2);
  ctx.fillStyle = pal.pitShadow;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = pal.tarSeam;
  ctx.stroke();

  // Heavy riveted steel-plate repair deck
  ctx.beginPath();
  ctx.arc(0, 0, serviceBay.r, 0, Math.PI * 2);
  ctx.fillStyle = pal.ironPlate;
  ctx.fill();

  // Clip interior details to the turntable deck
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, serviceBay.r - 2, 0, Math.PI * 2);
  ctx.clip();

  // Radial welded steel deck plates
  ctx.strokeStyle = pal.tarSeam;
  ctx.lineWidth = 2.2;
  const spokes = 8;
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * serviceBay.r, Math.sin(a) * serviceBay.r);
    ctx.stroke();
  }

  // Recessed rectangular WW2 timber-planked under-hull inspection pit running across the center!
  const pitW = serviceBay.r * 1.44;
  const pitH = serviceBay.r * 0.62;
  ctx.fillStyle = pal.pitShadow;
  ctx.fillRect(-pitW / 2 - 5, -pitH / 2 - 5, pitW + 10, pitH + 10);

  // Heavy bolted steel pit curbing rails
  ctx.fillStyle = pal.ironPlateDark;
  ctx.fillRect(-pitW / 2 - 4, -pitH / 2 - 4, pitW + 8, pitH + 8);

  // Oil-stained heavy oak inspection pit planks with iron lift rings
  const plankCount = 9;
  const plankW = pitW / plankCount;
  for (let p = 0; p < plankCount; p++) {
    const px = -pitW / 2 + p * plankW;
    ctx.fillStyle = p % 2 === 0 ? pal.timberBase : pal.timberDark;
    ctx.fillRect(px + 1, -pitH / 2 + 2, plankW - 2, pitH - 4);
    ctx.strokeStyle = pal.timberGrain;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(px + plankW * 0.35, -pitH / 2 + 4);
    ctx.lineTo(px + plankW * 0.35, pitH / 2 - 4);
    ctx.moveTo(px + plankW * 0.72, -pitH / 2 + 4);
    ctx.lineTo(px + plankW * 0.72, pitH / 2 - 4);
    ctx.stroke();

    // Iron lift ring inset at alternating planks
    if (p === 1 || p === plankCount - 2) {
      ctx.strokeStyle = pal.ironRivet;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px + plankW * 0.5, 0, 5.5, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Worn circular track scuff marks around the steel outer ring
  ctx.beginPath();
  ctx.arc(0, 0, serviceBay.r * 0.76, 0, Math.PI * 2);
  ctx.strokeStyle = pal.trackSmear;
  ctx.lineWidth = 24;
  ctx.stroke();

  ctx.restore();

  // Heavy forged steel rivets around the turntable collar
  const rivetCount = 24;
  ctx.fillStyle = pal.ironRivet;
  for (let i = 0; i < rivetCount; i++) {
    const a = (i / rivetCount) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * (serviceBay.r - 10), Math.sin(a) * (serviceBay.r - 10), 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Worn painted ochre wheel-stop strips top & bottom
  drawHazardBar(ctx, 0, -serviceBay.r - 14, 96, 11, 0, pal, 14);
  drawHazardBar(ctx, 0, serviceBay.r + 14, 96, 11, 0, pal, 14);

  // WW2 military floor stencil beside Bay 01
  ctx.font = '800 15px "Exo 2", "Segoe UI", sans-serif';
  ctx.fillStyle = pal.stencilText;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('BAY 01  ·  31ST ARMD REPAIR', serviceBay.r + 32, -serviceBay.r * 0.44);

  ctx.restore();
}

function evalCubic(p0, p1, p2, p3, t) {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;
  return {
    x: mt2 * mt * p0.x + 3 * mt2 * t * p1.x + 3 * mt * t2 * p2.x + t2 * t * p3.x,
    y: mt2 * mt * p0.y + 3 * mt2 * t * p1.y + 3 * mt * t2 * p2.y + t2 * t * p3.y
  };
}

function drawFullScaleTankTracks(ctx, p0, p1, p2, p3, opts, pal, rng) {
  const gauge = opts.gauge ?? 168;
  const treadW = opts.treadW ?? 38;
  const cleatLen = opts.cleatLen ?? 8.5;
  const cleatSpacing = opts.cleatSpacing ?? 21;
  const opacity = opts.opacity ?? 0.85;

  const sampleCount = 32;
  let approxLen = 0;
  let prev = p0;
  for (let i = 1; i <= sampleCount; i++) {
    const pt = evalCubic(p0, p1, p2, p3, i / sampleCount);
    approxLen += Math.hypot(pt.x - prev.x, pt.y - prev.y);
    prev = pt;
  }
  const steps = Math.max(8, Math.ceil(approxLen / cleatSpacing));

  ctx.save();
  ctx.globalAlpha = opacity;

  // Faint dried-mud / grit edge smeared off steel tank tracks
  const drawRibbon = (side, color, width) => {
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const pt = evalCubic(p0, p1, p2, p3, t);
      const ptNext = evalCubic(p0, p1, p2, p3, Math.min(1, t + 0.015));
      const ptPrev = evalCubic(p0, p1, p2, p3, Math.max(0, t - 0.015));
      const ang = Math.atan2(ptNext.y - ptPrev.y, ptNext.x - ptPrev.x);
      const nx = -Math.sin(ang) * (gauge * 0.5) * side;
      const ny = Math.cos(ang) * (gauge * 0.5) * side;
      if (i === 0) ctx.moveTo(pt.x + nx, pt.y + ny);
      else ctx.lineTo(pt.x + nx, pt.y + ny);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineCap = 'butt';
    ctx.stroke();
  };
  drawRibbon(-1, pal.trackMudEdge, treadW * 1.24);
  drawRibbon(1, pal.trackMudEdge, treadW * 1.24);
  drawRibbon(-1, pal.trackBase, treadW);
  drawRibbon(1, pal.trackBase, treadW);

  // Heavy stamped WW2 steel-grouser track cleats
  ctx.fillStyle = pal.trackCleat;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const edgeFade = Math.min(1, t * 6, (1 - t) * 6);
    if (edgeFade <= 0.08) continue;
    const pt = evalCubic(p0, p1, p2, p3, t);
    const ptNext = evalCubic(p0, p1, p2, p3, Math.min(1, t + 0.015));
    const ptPrev = evalCubic(p0, p1, p2, p3, Math.max(0, t - 0.015));
    const ang = Math.atan2(ptNext.y - ptPrev.y, ptNext.x - ptPrev.x);
    const nx = -Math.sin(ang) * (gauge * 0.5);
    const ny = Math.cos(ang) * (gauge * 0.5);
    const jitter = 0.76 + rng() * 0.28;

    ctx.globalAlpha = opacity * edgeFade * jitter;
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(pt.x + nx * side, pt.y + ny * side);
      ctx.rotate(ang);
      const padH = treadW * 0.41;
      ctx.fillRect(-cleatLen * 0.5, -treadW * 0.48, cleatLen, padH);
      ctx.fillRect(-cleatLen * 0.5, treadW * 0.48 - padH, cleatLen, padH);
      ctx.restore();
    }
  }

  ctx.restore();
}

function buildOrganicBlobPath(ctx, cx, cy, rx, ry, angle, pointsCount, rng) {
  const pts = [];
  for (let i = 0; i < pointsCount; i++) {
    const a = (i / pointsCount) * Math.PI * 2;
    const radialVar = 0.72 + rng() * 0.48;
    const lx = Math.cos(a) * rx * radialVar;
    const ly = Math.sin(a) * ry * radialVar;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    pts.push({
      x: cx + lx * cosA - ly * sinA,
      y: cy + lx * sinA + ly * cosA
    });
  }

  ctx.beginPath();
  for (let i = 0; i < pts.length; i++) {
    const curr = pts[i];
    const next = pts[(i + 1) % pts.length];
    const midX = (curr.x + next.x) * 0.5;
    const midY = (curr.y + next.y) * 0.5;
    if (i === 0) {
      const prev = pts[pts.length - 1];
      ctx.moveTo((prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
    }
    ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
  }
  ctx.closePath();
}

function drawOilSpill(ctx, x, y, rx, ry, angle, pal, rng) {
  ctx.save();

  const haloSeed = createRng(Math.floor(rng() * 1e9));
  buildOrganicBlobPath(ctx, x, y, rx * 1.25, ry * 1.24, angle, 13, haloSeed);
  ctx.fillStyle = pal.oilHalo;
  ctx.fill();

  const coreSeed = createRng(Math.floor(rng() * 1e9));
  buildOrganicBlobPath(ctx, x, y, rx, ry, angle, 13, coreSeed);
  ctx.save();
  ctx.clip();

  ctx.fillStyle = pal.oilCore;
  ctx.fillRect(x - rx * 1.6, y - ry * 1.6, rx * 3.2, ry * 3.2);

  const grad = ctx.createLinearGradient(x - rx, y - ry, x + rx, y + ry);
  grad.addColorStop(0.08, 'rgba(0,0,0,0)');
  grad.addColorStop(0.38, pal.oilSheenA);
  grad.addColorStop(0.68, pal.oilSheenB);
  grad.addColorStop(0.96, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(x - rx * 1.6, y - ry * 1.6, rx * 3.2, ry * 3.2);

  ctx.strokeStyle = pal.oilHighlight;
  ctx.lineWidth = Math.max(2.2, Math.min(rx, ry) * 0.1);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.ellipse(x - rx * 0.18, y - ry * 0.16, rx * 0.44, ry * 0.34, angle, Math.PI * 1.05, Math.PI * 1.66);
  ctx.stroke();

  ctx.restore();

  const drops = 4 + Math.floor(rng() * 4);
  ctx.fillStyle = pal.oilCore;
  for (let i = 0; i < drops; i++) {
    const a = rng() * Math.PI * 2;
    const dist = Math.max(rx, ry) * (1.06 + rng() * 0.62);
    const dr = 2.6 + rng() * 5.2;
    ctx.beginPath();
    ctx.arc(x + Math.cos(a) * dist, y + Math.sin(a) * dist, dr, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

// Large 1940s riveted steel maroon workshop Tool Box just above the Hero Tank
function drawWW2HeavyToolBox(ctx, x, y, width, height, angle, pal) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  const hw = width / 2;
  const hh = height / 2;
  const border = Math.max(12, Math.round(height * 0.11));

  // Grounded drop shadow
  ctx.save();
  ctx.shadowColor = pal.shadowColor;
  ctx.shadowBlur = 16;
  ctx.shadowOffsetX = -7;
  ctx.shadowOffsetY = 9;
  drawRoundedRectPath(ctx, -hw, -hh, width, height, 11);
  ctx.fillStyle = pal.toolboxOuter;
  ctx.fill();
  ctx.restore();

  // Heavy riveted steel outer frame
  drawRoundedRectPath(ctx, -hw, -hh, width, height, 11);
  ctx.fillStyle = pal.toolboxOuter;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = pal.toolboxOuterStroke;
  ctx.stroke();

  // Weathered maroon-enamel recessed tray
  drawRoundedRectPath(ctx, -hw + border, -hh + border, width - border * 2, height - border * 2, 5);
  ctx.fillStyle = pal.toolboxTray;
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = pal.toolboxRim;
  ctx.stroke();

  // Inner recessed mat floor
  drawRoundedRectPath(ctx, -hw + border + 7, -hh + border + 7, width - (border + 7) * 2, height - (border + 7) * 2, 3);
  ctx.fillStyle = pal.toolboxTrayInner;
  ctx.fill();

  // Corner iron reinforcement gussets & rivets
  ctx.fillStyle = pal.ironRivet;
  const rx = hw - border * 0.5;
  const ry = hh - border * 0.5;
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(sx * rx, sy * ry, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Two vintage brass chest latch clasps along the front edge
  ctx.fillStyle = pal.brassClasp;
  ctx.strokeStyle = pal.toolboxOuterStroke;
  ctx.lineWidth = 2;
  for (const sx of [-1, 1]) {
    drawRoundedRectPath(ctx, sx * (width * 0.24) - 10, hh - 5, 20, 10, 2);
    ctx.fill();
    ctx.stroke();
  }

  // Iron front carry handle
  const handleW = width * 0.26;
  ctx.fillStyle = pal.steelLight;
  drawRoundedRectPath(ctx, -handleW / 2, hh - 3, handleW, 9, 3);
  ctx.fill();
  ctx.stroke();

  const toolScale = width / 260;

  // 1. Left: Forged heavy screwdriver / prybar
  ctx.save();
  ctx.translate(-width * 0.25, height * 0.04);
  ctx.rotate(-0.42);
  ctx.scale(toolScale, toolScale);
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.fillRect(-5, -24, 10, 56);
  ctx.fillStyle = pal.toolMetal;
  ctx.strokeStyle = pal.toolMetalStroke;
  ctx.lineWidth = 2.4;
  ctx.fillRect(-3.2, -2, 6.4, 34);
  ctx.strokeRect(-3.2, -2, 6.4, 34);
  ctx.fillStyle = pal.toolWood;
  drawRoundedRectPath(ctx, -6, -28, 12, 27, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 2. Center: Forged open-end armor spanner wrench
  ctx.save();
  ctx.translate(-width * 0.04, height * 0.02);
  ctx.rotate(0.05);
  ctx.scale(toolScale, toolScale);
  ctx.fillStyle = pal.toolMetal;
  ctx.strokeStyle = pal.toolMetalStroke;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-13, -30);
  ctx.lineTo(-13, -12);
  ctx.lineTo(-5, -6);
  ctx.lineTo(-5, 30);
  ctx.lineTo(5, 30);
  ctx.lineTo(5, -6);
  ctx.lineTo(13, -12);
  ctx.lineTo(13, -30);
  ctx.lineTo(6.5, -30);
  ctx.lineTo(6.5, -17);
  ctx.lineTo(-6.5, -17);
  ctx.lineTo(-6.5, -30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = pal.toolMetalHighlight;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(0, 24);
  ctx.stroke();
  ctx.restore();

  // 3. Right: Heavy WW2 wooden-handle machinist hammer
  ctx.save();
  ctx.translate(width * 0.21, height * 0.08);
  ctx.rotate(-0.14);
  ctx.scale(toolScale, toolScale);
  ctx.fillStyle = pal.toolWood;
  ctx.strokeStyle = pal.toolMetalStroke;
  ctx.lineWidth = 2.6;
  drawRoundedRectPath(ctx, -44, -5, 62, 10, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = pal.toolMetal;
  drawRoundedRectPath(ctx, 10, -21, 20, 42, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = pal.toolMetalHighlight;
  ctx.fillRect(14, -17, 5, 34);
  ctx.restore();

  // Small oil-stained cotton shop rag tucked on the bottom-left corner of the tray
  ctx.save();
  ctx.translate(-width * 0.36, height * 0.24);
  ctx.rotate(-0.2);
  ctx.scale(toolScale, toolScale);
  ctx.fillStyle = pal.ragFill;
  ctx.strokeStyle = pal.ragStroke;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-14, -10);
  ctx.quadraticCurveTo(4, -14, 15, -4);
  ctx.quadraticCurveTo(18, 10, 2, 13);
  ctx.quadraticCurveTo(-15, 12, -14, -10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

// Vintage 1940s caged military inspection floodlamp / floor fixture
function drawWW2Worklamp(ctx, x, y, scale, pal) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const glow = ctx.createRadialGradient(0, 14, 4, 0, 26, 76);
  glow.addColorStop(0, pal.lampGlow);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 26, 76, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.shadowColor;
  drawRoundedRectPath(ctx, -28 - 4, -22 + 6, 56, 44, 10);
  ctx.fill();

  drawRoundedRectPath(ctx, -28, -22, 56, 44, 10);
  ctx.fillStyle = pal.lampBody;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = pal.lampStroke;
  ctx.stroke();

  // Warm tungsten lens with protective wire cage bars
  drawRoundedRectPath(ctx, -14, -12, 28, 22, 5);
  ctx.fillStyle = pal.lampGlass;
  ctx.fill();
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = pal.lampStroke;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(24, 26, 30, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-14, -1);
  ctx.lineTo(14, -1);
  ctx.moveTo(0, -12);
  ctx.lineTo(0, 10);
  ctx.stroke();

  ctx.restore();
}

// Full-scale WW2 wooden tank-shell ammunition crate (one with slats + brass shells peeking)
function drawWW2AmmoCrate(ctx, x, y, width, height, angle, pal, showShells = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  const hw = width / 2;
  const hh = height / 2;

  ctx.fillStyle = pal.shadowColor;
  ctx.fillRect(-hw - 6, -hh + 8, width, height);

  // Slatted military crate box
  ctx.fillStyle = pal.crateWood;
  ctx.strokeStyle = pal.crateStroke;
  ctx.lineWidth = 3.5;
  ctx.fillRect(-hw, -hh, width, height);
  ctx.strokeRect(-hw, -hh, width, height);

  // Horizontal wooden plank seams
  ctx.strokeStyle = pal.crateWoodDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-hw + 4, -hh * 0.34);
  ctx.lineTo(hw - 4, -hh * 0.34);
  ctx.moveTo(-hw + 4, hh * 0.34);
  ctx.lineTo(hw - 4, hh * 0.34);
  ctx.stroke();

  // Iron reinforcing end-battens & corner straps
  ctx.fillStyle = pal.crateStrap;
  ctx.fillRect(-hw + 8, -hh + 2, 7, height - 4);
  ctx.fillRect(hw - 15, -hh + 2, 7, height - 4);

  if (showShells) {
    // Open inspection recess showing 3 brass tank shell rounds racked neatly inside
    const rx = -hw + 20;
    const ry = -hh + 10;
    const rw = width - 40;
    const rh = height - 20;
    ctx.fillStyle = pal.pitShadow;
    ctx.fillRect(rx, ry, rw, rh);

    const rows = 3;
    const stepY = rh / rows;
    for (let i = 0; i < rows; i++) {
      const sy = ry + (i + 0.5) * stepY;
      // Brass casing
      ctx.fillStyle = pal.shellBrass;
      ctx.fillRect(rx + 4, sy - 4.2, rw * 0.62, 8.4);
      // Dark armor-piercing warhead nose
      ctx.fillStyle = pal.ironPlateDark;
      ctx.beginPath();
      ctx.moveTo(rx + 4 + rw * 0.62, sy - 4.2);
      ctx.lineTo(rx + rw - 5, sy);
      ctx.lineTo(rx + 4 + rw * 0.62, sy + 4.2);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // Faded wartime ordnance stencil stripe
    ctx.fillStyle = pal.paintOchre;
    ctx.fillRect(-hw + 20, -4, width - 40, 8);
  }

  ctx.restore();
}

// Full-scale WW2 55-gallon fuel drums + iconic olive-drab steel Jerrycans along the far-left wall
function drawWW2FuelDepotCluster(ctx, x, y, scale, angle, pal) {
  const r = 24 * scale;
  const drums = [
    { dx: -r * 0.95, dy: -r * 0.72, c: 0 },
    { dx: r * 1.12, dy: -r * 0.45, c: 1 }
  ];

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  for (let i = 0; i < drums.length; i++) {
    const o = drums[i];
    ctx.fillStyle = pal.shadowColor;
    ctx.beginPath();
    ctx.arc(o.dx - 5, o.dy + 7, r + 1, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < drums.length; i++) {
    const o = drums[i];
    const col = pal.drumColors[o.c % pal.drumColors.length];
    ctx.beginPath();
    ctx.arc(o.dx, o.dy, r, 0, Math.PI * 2);
    ctx.fillStyle = col.fill;
    ctx.fill();
    ctx.lineWidth = Math.max(3, r * 0.16);
    ctx.strokeStyle = col.stroke;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(o.dx, o.dy, r * 0.72, 0, Math.PI * 2);
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.stroke();

    ctx.fillStyle = col.stroke;
    ctx.beginPath();
    ctx.arc(o.dx + r * 0.3, o.dy - r * 0.24, r * 0.15, 0, Math.PI * 2);
    ctx.arc(o.dx - r * 0.32, o.dy + r * 0.22, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Pair of unmistakable top-down WW2 steel Jerrycans beside the drums
  const drawJerrycan = (jx, jy, jAng) => {
    const jw = 24 * scale;
    const jh = 14 * scale;
    ctx.save();
    ctx.translate(jx, jy);
    ctx.rotate(jAng);
    ctx.fillStyle = pal.shadowColor;
    drawRoundedRectPath(ctx, -jw / 2 - 3, -jh / 2 + 5, jw, jh, 3);
    ctx.fill();

    drawRoundedRectPath(ctx, -jw / 2, -jh / 2, jw, jh, 3);
    ctx.fillStyle = pal.jerrycanFill;
    ctx.fill();
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = pal.jerrycanStroke;
    ctx.stroke();

    // Triple top carry-bar handle ridges + spout cap
    ctx.strokeStyle = pal.jerrycanStroke;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-jw * 0.34, -jh * 0.22);
    ctx.lineTo(jw * 0.22, -jh * 0.22);
    ctx.moveTo(-jw * 0.34, 0);
    ctx.lineTo(jw * 0.22, 0);
    ctx.moveTo(-jw * 0.34, jh * 0.22);
    ctx.lineTo(jw * 0.22, jh * 0.22);
    ctx.stroke();
    ctx.fillStyle = pal.steelDark;
    ctx.beginPath();
    ctx.arc(jw * 0.34, -jh * 0.14, 2.6 * scale, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawJerrycan(-r * 0.1, r * 1.15, 0.24);
  drawJerrycan(r * 1.05, r * 1.05, -0.35);

  ctx.restore();
}

// Stack of forged WW2 spare steel tank track links lying near the repair bay
function drawSpareTrackLinks(ctx, x, y, scale, angle, pal) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  const count = 4;
  const linkW = 42;
  const linkH = 12;
  const gap = 3;
  const totalH = count * (linkH + gap);

  ctx.fillStyle = pal.shadowColor;
  ctx.fillRect(-linkW / 2 - 4, -totalH / 2 + 6, linkW, totalH);

  for (let i = 0; i < count; i++) {
    const ly = -totalH / 2 + i * (linkH + gap);
    ctx.fillStyle = pal.ironPlate;
    ctx.strokeStyle = pal.steelDark;
    ctx.lineWidth = 2.4;
    ctx.fillRect(-linkW / 2, ly, linkW, linkH);
    ctx.strokeRect(-linkW / 2, ly, linkW, linkH);

    // Track pin lugs & center guide horn
    ctx.fillStyle = pal.ironRivet;
    ctx.fillRect(-3.5, ly + 2, 7, linkH - 4);
    ctx.fillRect(-linkW / 2 + 4, ly + 3, 5, linkH - 6);
    ctx.fillRect(linkW / 2 - 9, ly + 3, 5, linkH - 6);
  }

  ctx.restore();
}

function drawBollard(ctx, x, y, r, pal) {
  ctx.save();
  ctx.fillStyle = pal.shadowColor;
  ctx.beginPath();
  ctx.arc(x - 3, y + 4, r + 1, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = pal.paintOchreStrong;
  ctx.strokeStyle = pal.steelDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// Draws a full-scale parked tank in muted Gestaldian blue (matching Hero Tank scale & outline weight)
function drawFullScaleParkedTank(ctx, chassisKey, x, y, baseRadius, turretAngle, pal) {
  const chassis = CONFIG.CHASSIS[chassisKey] || CONFIG.CHASSIS.basic;
  const playerR = CONFIG.PLAYER.radius || 25;
  const bodyMult = chassis.radiusMultiplier || 1.0;
  const radius = baseRadius * bodyMult;
  const scale = (baseRadius / playerR) * bodyMult;
  const strokeWidth = Math.max(6, Math.round(radius * 0.09));

  const fillColor = MUTED_GESTALDIAN_PAINT.fill;
  const strokeColor = MUTED_GESTALDIAN_PAINT.stroke;

  ctx.save();
  ctx.translate(x, y);

  ctx.shadowColor = pal.shadowColor;
  ctx.shadowBlur = 18;
  ctx.shadowOffsetX = -8;
  ctx.shadowOffsetY = 10;

  const orbitShields = getAllOrbitShields(chassis);
  for (let i = 0; i < orbitShields.length; i++) {
    drawPreviewOrbitShieldRing(ctx, radius, orbitShields[i]);
  }

  const armorLayers = getOuterArmorLayers(chassis);
  for (let i = 0; i < armorLayers.length; i++) {
    const layer = armorLayers[i];
    const outerRadius = radius * (layer.radiusMultiplier || 1.55);
    const innerRadius = layer.innerRadiusMultiplier ? radius * layer.innerRadiusMultiplier : 0;
    drawPreviewPolygon(
      ctx, 0, 0, outerRadius,
      layer.sides ?? 6,
      (layer.initialAngle || 0) + turretAngle * 0.5,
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
      drawPreviewCustomPart(ctx, customPartsList[i], scale, turretAngle, fillColor, strokeColor, strokeWidth * 0.85, { spinTime: 0 });
    }
  }

  const drawTurret = (turret, rotaryYOffset = null, rotaryDepth = undefined) => {
    ctx.save();
    ctx.rotate(turretAngle + (turret.angleOffset || 0));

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

    const rawFill = turret.fillColor || MUTED_GESTALDIAN_PAINT.barrelFill;
    const rawStroke = turret.strokeColor || MUTED_GESTALDIAN_PAINT.barrelStroke;
    const shaded = (rotaryDepth !== undefined)
      ? getRotaryBarrelColors(rotaryDepth, rawFill, rawStroke)
      : { fill: rawFill, stroke: rawStroke };
    const tStrokeW = turret.strokeWidth !== undefined
      ? strokeWidth * 0.92 * (turret.strokeWidth / 3.5)
      : strokeWidth * 0.92;

    ctx.fillStyle = shaded.fill;
    ctx.strokeStyle = shaded.stroke;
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
    if (turret.rotaryDrum && chassis.rotaryBarrel && !Array.isArray(turret.vertices)) {
      drawRotaryDrumSeams(ctx, bX, bY, tLen, halfBack, halfFront, chassis.rotaryBarrel, 0.35, shaded.stroke, tStrokeW);
    }
    ctx.lineJoin = turret.lineJoin || 'round';
    ctx.stroke();

    if (turret.isAutoTurret && !turret.hideMount) {
      const mountR = (turret.mountRadius || 11) * scale;
      ctx.beginPath();
      ctx.arc(bx, tY, mountR, 0, Math.PI * 2);
      ctx.fillStyle = shaded.fill;
      ctx.fill();
      ctx.lineWidth = tStrokeW * 0.94;
      ctx.strokeStyle = shaded.stroke;
      ctx.stroke();
    }

    ctx.restore();
  };

  const parts = chassis.rotaryBarrel
    ? getDynamicTankRenderParts(chassis, null, 0.35)
    : getTankRenderParts(chassis);
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (part.type === 'body') {
      drawPreviewPolygon(
        ctx, 0, 0, radius,
        chassis.sides || 0,
        turretAngle + (chassis.bodyAngleOffset || 0),
        fillColor,
        strokeColor,
        strokeWidth
      );
      if (chassis.bodyEmblem) {
        drawPreviewBodyEmblem(ctx, 0, 0, radius, turretAngle, chassis.bodyEmblem, strokeWidth * 0.9, 0);
      }
    } else {
      drawTurret(part.turret, part.rotaryYOffset ?? null, part.rotaryDepth);
    }
  }

  for (let i = 0; i < customPartsList.length; i++) {
    if ((customPartsList[i].layer ?? 1) > 0) {
      drawPreviewCustomPart(ctx, customPartsList[i], scale, turretAngle, fillColor, strokeColor, strokeWidth * 0.85, { spinTime: 0 });
    }
  }

  for (let i = 0; i < orbitShields.length; i++) {
    drawPreviewOrbitShieldNodes(ctx, radius, 0.5, orbitShields[i], strokeWidth * 0.9);
  }

  ctx.restore();
}

// Authentic WW2 hangar floor lighting: multi-pane sawtooth factory skylight washes & overhead steel roof-truss shadows
function drawWW2FloorSkylightsAndTrussShadows(ctx, fullW, fullH, pal) {
  // Warm dusty multi-pane industrial skylight patches angled across the hangar floor
  ctx.save();
  ctx.translate(fullW * 0.30, fullH * 0.48);
  ctx.rotate(-0.26);

  const paneW = 112;
  const paneH = 164;
  const mullion = 14;
  const drawSkylightBank = (bankX) => {
    ctx.fillStyle = pal.skylightPane;
    for (let r = -3; r <= 3; r++) {
      const py = r * (paneH + mullion);
      ctx.fillRect(bankX, py, paneW, paneH);
      ctx.fillRect(bankX + paneW + mullion, py, paneW, paneH);
    }
  };
  drawSkylightBank(-140);
  drawSkylightBank(360);
  ctx.restore();

  // Subtle cast shadow of an overhead WW2 riveted steel roof truss & gantry crane beam
  ctx.save();
  ctx.strokeStyle = pal.trussShadow;
  ctx.fillStyle = pal.trussShadow;
  const trussY1 = fullH * 0.24;
  const trussY2 = fullH * 0.77;
  for (const ty of [trussY1, trussY2]) {
    ctx.fillRect(0, ty - 11, fullW, 22);
    // Faint lattice diagonal cross-bracing shadow along the girder
    ctx.lineWidth = 4;
    ctx.beginPath();
    for (let x = -40; x < fullW + 40; x += 68) {
      ctx.moveTo(x, ty - 11);
      ctx.lineTo(x + 34, ty + 11);
      ctx.lineTo(x + 68, ty - 11);
    }
    ctx.stroke();
  }
  ctx.restore();
}

// Soft hangar ceiling vignette focusing attention on Bay 01 & the UI column
function drawWW2Vignette(ctx, fullW, fullH, serviceBay, pal) {
  const vig = ctx.createRadialGradient(
    serviceBay.x + fullW * 0.14,
    fullH * 0.5,
    Math.min(fullW, fullH) * 0.28,
    fullW * 0.5,
    fullH * 0.5,
    Math.hypot(fullW, fullH) * 0.60
  );
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, pal.vignetteEdge);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, fullW, fullH);
}

export function pickHangarParkedFleet(excludeChassisKey = null) {
  const validPool = GESTALDIAN_PARKED_POOL.filter(k => Boolean(CONFIG.CHASSIS?.[k]) && k !== excludeChassisKey);
  const pool = validPool.length > 0 ? validPool : ['basic'];
  const chosen = pool[Math.floor(Math.random() * pool.length)];
  return [chosen];
}

export function renderMenuHangarBackground(canvas, {
  cssWidth,
  cssHeight,
  dpr = 1,
  overscan = 24,
  isLight = false,
  bayCenterX = null,
  bayCenterY = null,
  parkedFleet = null,
  seed = 1943
} = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const vw = Math.max(320, Math.round(cssWidth || window.innerWidth || 1280));
  const vh = Math.max(320, Math.round(cssHeight || window.innerHeight || 720));
  const fullW = vw + overscan * 2;
  const fullH = vh + overscan * 2;
  const pixelW = Math.round(fullW * dpr);
  const pixelH = Math.round(fullH * dpr);

  if (canvas.width !== pixelW || canvas.height !== pixelH) {
    canvas.width = pixelW;
    canvas.height = pixelH;
  }

  const pal = getWW2HangarPalette(isLight);
  const rng = createRng(seed);
  const isPortraitNarrow = vw <= 820 && vh > 460;
  const isCompactLandscape = vh <= 460;

  // Match Hero Tank center & real-world scale
  const heroWrapW = isPortraitNarrow
    ? vw
    : Math.min(vw * (isCompactLandscape ? 0.44 : 0.54), 820);
  const heroWrapH = isPortraitNarrow ? vh * 0.36 : vh;
  const bayX = overscan + (Number.isFinite(bayCenterX) ? bayCenterX : (heroWrapW * (isPortraitNarrow ? 0.5 : 0.45)));
  const bayY = overscan + (Number.isFinite(bayCenterY) ? bayCenterY : (heroWrapH * (isPortraitNarrow ? 0.52 : 0.48)));
  const heroRefR = isPortraitNarrow
    ? Math.max(46, Math.min(vw, heroWrapH) * 0.23)
    : Math.max(88, Math.min(heroWrapW, vh) * 0.195);
  const serviceBay = { x: bayX, y: bayY, r: Math.round(heroRefR * 1.48) };

  // Full-scale Top-Right Parked Tank bay (partially cropped at the top edge, cannon pointing down)
  const parkedRadius = Math.round(heroRefR * 0.96);
  const topRightBay = isPortraitNarrow
    ? null
    : {
        x: overscan + vw * 0.835,
        y: overscan + Math.max(24, vh * 0.068),
        radius: parkedRadius,
        bayHalfW: Math.round(parkedRadius * 1.38),
        bayFrontY: Math.round(parkedRadius * 2.15),
        bayBackY: Math.round(parkedRadius * 1.4),
        angle: Math.PI * 0.5
      };

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  // Layer 1: Dark 1940s Concrete Slabs, Bitumen Tar Seams, Rust/Dust Stains & Cracks
  drawWW2ConcreteFloor(ctx, fullW, fullH, pal, isLight, rng);

  // Layer 2: WW2 Blast Door Rails, Faded Stencil Lanes, Riveted Bay 01 Service Pit & Bay 02
  drawWW2HangarMarkings(ctx, fullW, fullH, serviceBay, topRightBay, pal, isPortraitNarrow);

  // Layer 3: Full-Scale Heavy Steel-Grouser Tank Track Marks
  const fullGauge = Math.round(heroRefR * 1.36);
  const fullTreadW = Math.round(heroRefR * 0.31);
  const fullCleatSpacing = Math.max(16, Math.round(heroRefR * 0.17));
  const fullCleatLen = Math.max(6, Math.round(heroRefR * 0.068));

  if (!isPortraitNarrow) {
    // 3a. Rollout tracks through Bay 01 from the left hangar door
    drawFullScaleTankTracks(
      ctx,
      { x: overscan + 10, y: serviceBay.y + 8 },
      { x: serviceBay.x - serviceBay.r * 0.75, y: serviceBay.y + 12 },
      { x: serviceBay.x + serviceBay.r * 0.95, y: serviceBay.y - 6 },
      { x: overscan + vw * 0.76, y: serviceBay.y + 14 },
      { gauge: fullGauge, treadW: fullTreadW, cleatLen: fullCleatLen, cleatSpacing: fullCleatSpacing, opacity: 0.80 },
      pal,
      rng
    );

    // 3b. Entry track marks curving smoothly out from beneath the Top-Right Parked Tank
    if (topRightBay) {
      drawFullScaleTankTracks(
        ctx,
        { x: topRightBay.x, y: topRightBay.y - 20 },
        { x: topRightBay.x - 14, y: topRightBay.y + parkedRadius * 2.0 },
        { x: overscan + vw * 0.70, y: overscan + vh * 0.44 },
        { x: overscan + vw * 0.50, y: serviceBay.y + 18 },
        { gauge: Math.round(parkedRadius * 1.34), treadW: Math.round(parkedRadius * 0.3), cleatLen: fullCleatLen, cleatSpacing: fullCleatSpacing, opacity: 0.70 },
        pal,
        rng
      );
    }

    // 3c. Older worn cross-hangar tracks across the lower floor
    drawFullScaleTankTracks(
      ctx,
      { x: overscan + vw * 0.04, y: overscan + vh * 0.92 },
      { x: overscan + vw * 0.22, y: overscan + vh * 0.84 },
      { x: overscan + vw * 0.44, y: overscan + vh * 0.78 },
      { x: overscan + vw * 0.68, y: overscan + vh * 0.94 },
      { gauge: Math.round(fullGauge * 0.92), treadW: Math.round(fullTreadW * 0.9), cleatLen: fullCleatLen, cleatSpacing: fullCleatSpacing, opacity: 0.50 },
      pal,
      rng
    );
  } else {
    drawFullScaleTankTracks(
      ctx,
      { x: overscan + vw * 0.14, y: overscan + vh * 0.02 },
      { x: serviceBay.x - 24, y: serviceBay.y - 10 },
      { x: serviceBay.x + 18, y: serviceBay.y + 70 },
      { x: overscan + vw * 0.72, y: overscan + vh * 0.95 },
      { gauge: Math.round(heroRefR * 1.35), treadW: Math.round(heroRefR * 0.30), cleatLen: 6, cleatSpacing: 15, opacity: 0.64 },
      pal,
      rng
    );
  }

  // Layer 4: Full-Scale Motor Oil Spills & Grease Patches
  if (!isPortraitNarrow) {
    drawOilSpill(ctx, serviceBay.x - serviceBay.r * 0.08, serviceBay.y + serviceBay.r + 48, heroRefR * 0.44, heroRefR * 0.30, -0.28, pal, rng);
    drawOilSpill(ctx, serviceBay.x - serviceBay.r * 0.68, serviceBay.y - serviceBay.r * 0.86, heroRefR * 0.34, heroRefR * 0.24, 0.48, pal, rng);
    drawOilSpill(ctx, overscan + vw * 0.54, overscan + vh * 0.28, heroRefR * 0.22, heroRefR * 0.16, -0.5, pal, rng);
  } else {
    drawOilSpill(ctx, overscan + vw * 0.18, overscan + vh * 0.34, 34, 24, 0.35, pal, rng);
    drawOilSpill(ctx, overscan + vw * 0.82, overscan + vh * 0.36, 28, 20, -0.4, pal, rng);
  }

  // Layer 4b: Floor-level WW2 Skylight Washes & Overhead Steel Roof-Truss Shadows (beneath props & tanks)
  drawWW2FloorSkylightsAndTrussShadows(ctx, fullW, fullH, pal);

  // Layer 5: Authentic 1940s WW2 Workshop Props (1:1 Scale)
  if (!isPortraitNarrow) {
    const propScale = Math.max(0.75, Math.min(1.12, heroRefR / 128));

    // 5a. Large riveted maroon steel Tool Box just above the Hero Tank
    const tbW = Math.round(heroRefR * 2.15);
    const tbH = Math.round(heroRefR * 1.10);
    const tbX = Math.min(overscan + vw * 0.36, serviceBay.x + serviceBay.r * 0.34);
    const tbY = overscan + Math.round(tbH * 0.36);
    drawWW2HeavyToolBox(ctx, tbX, tbY, tbW, tbH, 0.02, pal);

    // 5b. Spare forged steel tank track links lying just beside the toolbox
    drawSpareTrackLinks(ctx, tbX + tbW * 0.5 + 42 * propScale, overscan + 54 * propScale, propScale, 0.18, pal);

    // 5c. Vintage caged yellow military worklamp / floor fixture between toolbox and Bay 02
    drawWW2Worklamp(ctx, overscan + vw * 0.655, overscan + 16 * propScale, propScale, pal);

    // 5d. Cast-iron floor drainage trench grate near bottom-left bay edge
    drawDrainageGrate(ctx, overscan + Math.max(108, vw * 0.095), overscan + vh * 0.80, Math.round(heroRefR * 1.05), Math.round(heroRefR * 0.28), -0.38, pal);

    // 5e. WW2 wooden tank-shell ammunition crate tucked in the lower-center-left apron (clear of legal bar & auth widget)
    drawWW2AmmoCrate(ctx, serviceBay.x + serviceBay.r * 0.72, overscan + vh * 0.88, Math.round(heroRefR * 0.86), Math.round(heroRefR * 0.44), -0.09, pal, true);

    // 5f. WW2 steel fuel drums & olive-drab Jerrycans along the far-left wall
    drawWW2FuelDepotCluster(ctx, overscan + 26, overscan + vh * 0.29, propScale, 0.32, pal);

    // 5g. Bolted iron bollards framing the blast-door lane
    const laneHalf = Math.max(138, serviceBay.r * 0.98);
    drawBollard(ctx, 66, serviceBay.y - laneHalf - 16, 10, pal);
    drawBollard(ctx, 66, serviceBay.y + laneHalf + 16, 10, pal);
  }

  // Layer 6: Full-Scale Top-Right Parked Tank in Muted Gestaldian Blue
  if (topRightBay) {
    const fleet = Array.isArray(parkedFleet) && parkedFleet.length > 0
      ? parkedFleet
      : pickHangarParkedFleet();
    const chassisKey = fleet[0] || 'basic';
    drawFullScaleParkedTank(
      ctx,
      chassisKey,
      topRightBay.x,
      topRightBay.y,
      topRightBay.radius,
      topRightBay.angle,
      pal
    );
  }

  // Layer 7: Soft Hangar Edge Vignette
  drawWW2Vignette(ctx, fullW, fullH, serviceBay, pal);

  ctx.restore();
}
