import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import { darkenHex, lightenHex, resolveCustomSvgPaint, roundRectPath, createProportionalHullCtx, applyBlueprintProportionsToSvg, BLUEPRINT_PROPORTIONS } from './shared.js';

/**
 * Draws the Herrscher (King Tiger / Henschel turret) top-down in a clean, bold
 * Diep.io-meets-Otherworld geometric style with wide sloped hull, rear twin
 * circular intake fans, outer cooling grilles, close-set twin exhaust pipes,
 * swept angled turret, cast rounded mantlet, extended muzzle-braked cannon,
 * heat-managed coaxial MG, cupola auto turret, and bow hull auto cannon.
 */
export function drawHerrscherChassis(ctx, x, y, radius, hullAngle, turretAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const mainRecoilPx = (opts.mainRecoil || 0) * (r / 25);
  const secondaryRecoilPx = (opts.secondaryRecoil || 0) * (r / 25);
  const cupolaRecoilPx = (opts.cupolaRecoil || 0) * (r / 25);
  const bowCannonRecoilPx = (opts.bowCannonRecoil || 0) * (r / 25);
  const cupolaWorldAngle = Number.isFinite(opts.cupolaAngle) ? opts.cupolaAngle : (turretAngle || 0);
  const bowCannonWorldAngle = Number.isFinite(opts.bowCannonAngle) ? opts.bowCannonAngle : (hullAngle || 0);
  const coaxHeat = Math.max(0, Math.min(100, Number(opts.coaxHeat) || 0));
  const coaxOverheated = Boolean(opts.coaxOverheated);
  const strokeWidth = opts.strokeWidth ?? Math.max(1.6, Math.min(3.8, r * 0.078));
  const barrelStrokeW = Math.max(1.3, strokeWidth * 0.88);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = !isGradFill && typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';

  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  const gunFill = applyTint('#999999', detailFlash);
  const gunDarkFill = applyTint('#848484', detailFlash);
  const gunStroke = applyTint('#555555', detailFlash);
  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);
  const ventFill = applyTint('#464a50', detailFlash);

  const hullDeckFill = isGradFill ? fillColor : applyTint(baseFillHex, bodyFlash);
  const hullDarkFill = applyTint(darkenHex(baseFillHex, 0.16), bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.09), bodyFlash);
  const turretRoofFill = isGradFill ? fillColor : applyTint(lightenHex(baseFillHex, 0.055), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.25);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.25);

  const fillDarkPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.2)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullDarkFill;
      ctx.fill();
    }
  };

  const fillMidPlate = () => {
    if (isGradFill) {
      ctx.fillStyle = resolveFill(hullDeckFill);
      ctx.fill();
      ctx.fillStyle = 'rgba(18, 22, 26, 0.11)';
      ctx.fill();
    } else {
      ctx.fillStyle = hullMidFill;
      ctx.fill();
    }
  };

  const rawCtx = ctx;
  const { hx: bpHx, hy: bpHy, ts: bpTs } = BLUEPRINT_PROPORTIONS.herrscher;

  // =========================================================================
  // 1. WIDE SLOPED ARMORED HULL & TRACKS (hullAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpHx, bpHy, bpHy);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const hullRearX = -1.26 * r;
  const hullFrontX = 1.18 * r;
  const hullLen = hullFrontX - hullRearX;
  const hullHalfW = 0.84 * r;
  const trackRearX = -1.28 * r;
  const trackFrontX = 1.24 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 1.00 * r;
  const trackInnerY = 0.66 * r;
  const trackW = trackOuterY - trackInnerY;

  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    ctx.fillStyle = trackFill;
    ctx.strokeStyle = trackStroke;
    ctx.lineWidth = barrelStrokeW;
    roundRectPath(ctx, trackRearX, yTop, trackLen, trackW, r * 0.055);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    roundRectPath(ctx, trackRearX + r * 0.03, yTop + r * 0.03, trackLen - r * 0.06, trackW - r * 0.06, r * 0.03);
    ctx.clip();

    const spacing = Math.max(4.5, r * 0.165);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    ctx.strokeStyle = trackCleat;
    ctx.lineWidth = Math.max(1.2, r * 0.048);
    ctx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      ctx.moveTo(tx, yTop + r * 0.03);
      ctx.lineTo(tx, yTop + trackW - r * 0.03);
    }
    ctx.stroke();
    ctx.restore();
  };

  // Close-set twin rear exhaust pipes & armored guards (matching King Tiger blueprint)
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  for (const side of [-1, 1]) {
    const ey = side * 0.26 * r;
    roundRectPath(ctx, hullRearX - 0.16 * r, ey - 0.062 * r, 0.22 * r, 0.124 * r, r * 0.028);
    ctx.fill();
    ctx.stroke();
    roundRectPath(ctx, hullRearX - 0.075 * r, ey - 0.098 * r, 0.115 * r, 0.196 * r, r * 0.038);
    ctx.fill();
    ctx.stroke();
  }

  drawTrackStrip(-1, trackOffsetL);
  drawTrackStrip(1, trackOffsetR);

  // Heavy segmented side track skirts / fenders (Herrscher / King Tiger)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.86;
  const hFenderOuterY = 0.955 * r;
  const hFenderRearX = -1.25 * r;
  const hFenderFrontX = 1.21 * r;
  const hFenderW = hFenderOuterY - (hullHalfW - 0.04 * r);
  for (const side of [-1, 1]) {
    const fy = side < 0 ? -hFenderOuterY : (hullHalfW - 0.04 * r);
    roundRectPath(ctx, hFenderRearX, fy, hFenderFrontX - hFenderRearX, hFenderW, r * 0.055);
    fillMidPlate();
    ctx.stroke();

    // Heavy stepped front armored mudguard plate
    const fInY = side < 0 ? -(hullHalfW - 0.02 * r) : (hullHalfW - 0.02 * r);
    const fOutY = side < 0 ? -hFenderOuterY : hFenderOuterY;
    roundRectPath(ctx, 0.98 * r, side < 0 ? -0.95 * r : (hullHalfW - 0.02 * r), 0.22 * r, hFenderW - r * 0.02, r * 0.04);
    fillDarkPlate();
    ctx.stroke();

    // Segmented heavy side-skirt plate seams
    ctx.beginPath();
    for (const sx of [-0.96, -0.62, -0.26, 0.10, 0.46, 0.78]) {
      ctx.moveTo(sx * r, fOutY);
      ctx.lineTo(sx * r, fInY);
    }
    ctx.lineWidth = Math.max(0.8, barrelStrokeW * 0.56);
    ctx.stroke();

    // Heavy rear armored mudguard flap
    ctx.lineWidth = barrelStrokeW * 0.80;
    roundRectPath(ctx, -1.24 * r, side < 0 ? -0.95 * r : (hullHalfW - 0.02 * r), 0.18 * r, hFenderW - r * 0.02, r * 0.035);
    fillDarkPlate();
    ctx.stroke();

    // Side fender tow-cable & tool rail
    ctx.fillStyle = gunDarkFill;
    ctx.strokeStyle = gunStroke;
    ctx.lineWidth = barrelStrokeW * 0.62;
    roundRectPath(ctx, -0.58 * r, side < 0 ? -0.935 * r : 0.855 * r, 0.96 * r, 0.075 * r, r * 0.022);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    ctx.lineWidth = barrelStrokeW * 0.86;
  }

  // Bow hull auto cannon (front-right sloped glacis, rotates via bowCannonWorldAngle)
  const bowMgX = 1.12 * r;
  const bowMgY = 0.32 * r;
  const bowRelAngle = Math.atan2(
    Math.sin(bowCannonWorldAngle - (hullAngle || 0)),
    Math.cos(bowCannonWorldAngle - (hullAngle || 0))
  );
  const bowRecoilShift = Math.min(r * 0.11, Math.max(0, bowCannonRecoilPx));

  ctx.save();
  ctx.translate(bowMgX, bowMgY);
  ctx.rotate(bowRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.9;
  roundRectPath(ctx, -0.02 * r - bowRecoilShift, -0.055 * r, 0.35 * r, 0.11 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Main long heavy armored hull body
  ctx.fillStyle = resolveFill(hullDeckFill);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  roundRectPath(ctx, hullRearX, -hullHalfW, hullLen, hullHalfW * 2, r * 0.06);
  ctx.fill();
  ctx.stroke();

  // Sloped front glacis plate band (distinctive heavy wedge across nose)
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.92;
  roundRectPath(ctx, 0.80 * r, -hullHalfW + r * 0.035, 0.34 * r, hullHalfW * 2 - r * 0.07, r * 0.035);
  fillMidPlate();
  ctx.stroke();

  // Heavy lower nose bevel ridge & twin front tow shackles
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.66;
  for (const side of [-1, 1]) {
    roundRectPath(ctx, 1.13 * r, side * 0.54 * r - 0.042 * r, 0.10 * r, 0.084 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
  }
  // Port-corner armored headlight
  ctx.beginPath();
  ctx.arc(0.92 * r, -0.68 * r, 0.056 * r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Driver's armored visor slit ahead of the port hatch
  ctx.beginPath();
  ctx.moveTo(0.89 * r, -0.52 * r);
  ctx.lineTo(0.89 * r, -0.31 * r);
  ctx.strokeStyle = ventFill;
  ctx.lineWidth = Math.max(1.5, barrelStrokeW * 0.96);
  ctx.stroke();

  // Forward hull periscope mounts across the glacis brow
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.60;
  for (const py of [-0.42, -0.14, 0.10, 0.38]) {
    ctx.beginPath();
    ctx.arc(0.84 * r, py * r, 0.038 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Subtle side fender trim strips & fighting-compartment armor collar seam
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.65;
  ctx.beginPath();
  ctx.moveTo(hullRearX + 0.08 * r, -hullHalfW + 0.10 * r);
  ctx.lineTo(0.76 * r, -hullHalfW + 0.10 * r);
  ctx.moveTo(hullRearX + 0.08 * r, hullHalfW - 0.10 * r);
  ctx.lineTo(0.76 * r, hullHalfW - 0.10 * r);
  ctx.stroke();

  // Twin recessed forward crew hatches with split hinge seams
  ctx.lineWidth = barrelStrokeW * 0.82;
  for (const side of [-1, 1]) {
    const hy = side < 0 ? -0.56 * r : 0.30 * r;
    roundRectPath(ctx, 0.50 * r, hy, 0.25 * r, 0.26 * r, r * 0.05);
    fillDarkPlate();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0.625 * r, hy + 0.02 * r);
    ctx.lineTo(0.625 * r, hy + 0.24 * r);
    ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.82;
  }

  // Rear engine deck plate
  roundRectPath(ctx, hullRearX + 0.06 * r, -0.71 * r, 0.68 * r, 1.42 * r, r * 0.045);
  fillMidPlate();
  ctx.stroke();

  // Outer rear rectangular slatted cooling radiator grilles (4 slats)
  const grillX = hullRearX + 0.11 * r;
  const grillW = 0.22 * r;
  const grillH = 0.38 * r;
  ctx.fillStyle = ventFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.8;
  for (const side of [-1, 1]) {
    const gy = side < 0 ? -0.64 * r : 0.26 * r;
    roundRectPath(ctx, grillX, gy, grillW, grillH, r * 0.03);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (let i = 1; i <= 4; i++) {
      const ly = gy + (grillH * i) / 5;
      ctx.moveTo(grillX + r * 0.025, ly);
      ctx.lineTo(grillX + grillW - r * 0.025, ly);
    }
    ctx.lineWidth = Math.max(0.75, r * 0.022);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.8;
  }

  // Twin large circular engine intake fan grilles with cross-spoke guards
  for (const side of [-1, 1]) {
    const fy = side * 0.45 * r;
    const fx = -0.78 * r;
    ctx.beginPath();
    ctx.arc(fx, fy, 0.165 * r, 0, Math.PI * 2);
    ctx.fillStyle = ventFill;
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(fx - 0.14 * r, fy);
    ctx.lineTo(fx + 0.14 * r, fy);
    ctx.moveTo(fx, fy - 0.14 * r);
    ctx.lineTo(fx, fy + 0.14 * r);
    ctx.lineWidth = Math.max(0.75, r * 0.022);
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.76;
    ctx.beginPath();
    ctx.arc(fx, fy, 0.06 * r, 0, Math.PI * 2);
    ctx.fillStyle = trackCleat;
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = barrelStrokeW * 0.8;
  }

  // Central engine access hatch with center seam, vent caps & stern tow ring
  roundRectPath(ctx, hullRearX + 0.16 * r, -0.21 * r, 0.48 * r, 0.42 * r, r * 0.04);
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.78;
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(hullRearX + 0.40 * r, -0.20 * r);
  ctx.lineTo(hullRearX + 0.40 * r, 0.20 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
  ctx.stroke();
  ctx.lineWidth = barrelStrokeW * 0.72;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(hullRearX + 0.30 * r, side * 0.095 * r, 0.055 * r, 0, Math.PI * 2);
    ctx.fillStyle = ventFill;
    ctx.fill();
    ctx.strokeStyle = trackStroke;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(hullRearX + 0.10 * r, 0, 0.052 * r, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.strokeStyle = gunStroke;
  ctx.stroke();

  // Clean semicircular bow ball-mount cap on sloped front glacis
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.9;
  ctx.beginPath();
  ctx.arc(bowMgX, bowMgY, 0.10 * r, -Math.PI * 0.5, Math.PI * 0.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Subtle dark turret ring collar
  ctx.beginPath();
  ctx.arc(0, 0, 0.63 * r, 0, Math.PI * 2);
  ctx.fillStyle = ventFill;
  ctx.fill();
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.stroke();

  ctx.restore();
  ctx = rawCtx;

  // =========================================================================
  // 2. SWEPT HENSCHEL TURRET & EXTENDED HEAVY CANNON (turretAngle)
  // =========================================================================
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(turretAngle || 0);
  ctx = createProportionalHullCtx(rawCtx, bpTs, bpTs, bpTs);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // --- Extended Heavy Main Cannon (blueprint 88mm L/71 overhang) ---
  const recoilShift = Math.min(r * 0.38, Math.max(0, mainRecoilPx));
  const gunBaseX = 0.56 * r - recoilShift;

  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW;

  // Forward barrel tube
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.84 * r, -0.072 * r, 1.32 * r, 0.144 * r);
  ctx.fill();
  ctx.stroke();

  // Stepped mid barrel sleeve
  ctx.beginPath();
  ctx.rect(gunBaseX + 0.38 * r, -0.095 * r, 0.50 * r, 0.19 * r);
  ctx.fill();
  ctx.stroke();

  // Base recoil collar sleeve
  ctx.fillStyle = gunDarkFill;
  ctx.beginPath();
  ctx.rect(gunBaseX, -0.132 * r, 0.42 * r, 0.264 * r);
  ctx.fill();
  ctx.stroke();

  // Iconic double-baffle muzzle brake
  const mbX = gunBaseX + 2.10 * r;
  ctx.fillStyle = gunFill;
  roundRectPath(ctx, mbX, -0.125 * r, 0.32 * r, 0.25 * r, r * 0.045);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = gunStroke;
  ctx.fillRect(mbX + 0.132 * r, -0.095 * r, 0.056 * r, 0.19 * r);

  // --- Coaxial MG (right side / +Y, tip at 1.04r matching config) ---
  const coaxRecoil = Math.min(r * 0.13, Math.max(0, secondaryRecoilPx));
  const coaxX = 0.60 * r - coaxRecoil;
  const coaxY = 0.20 * r;
  let coaxBarrelFill = gunFill;
  if (coaxOverheated) {
    coaxBarrelFill = '#e04242';
  } else if (coaxHeat > 45) {
    const heatT = (coaxHeat - 45) / 55;
    const hr = Math.round(153 + (228 - 153) * heatT);
    const hg = Math.round(153 - (153 - 78) * heatT);
    const hb = Math.round(153 - (153 - 52) * heatT);
    coaxBarrelFill = `rgb(${hr}, ${hg}, ${hb})`;
  }
  ctx.fillStyle = coaxBarrelFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.85;
  ctx.beginPath();
  ctx.rect(coaxX, coaxY - 0.038 * r, 0.44 * r, 0.076 * r);
  ctx.fill();
  ctx.stroke();

  // External spare-track link strips bolted along the sloped rear turret cheeks
  ctx.fillStyle = trackFill;
  ctx.strokeStyle = trackStroke;
  ctx.lineWidth = barrelStrokeW * 0.66;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(-0.52 * r, side * 0.43 * r);
    ctx.rotate(side * -0.42);
    roundRectPath(ctx, -0.22 * r, -0.048 * r, 0.44 * r, 0.096 * r, r * 0.02);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    for (const lx of [-0.11, 0, 0.11]) {
      ctx.moveTo(lx * r, -0.044 * r);
      ctx.lineTo(lx * r, 0.044 * r);
    }
    ctx.stroke();
    ctx.restore();
  }

  // --- Swept Sloped Henschel Turret Body ---
  ctx.fillStyle = resolveFill(turretRoofFill);
  ctx.strokeStyle = resolveStroke(turretRoofFill, outlineStroke);
  ctx.lineWidth = strokeWidth;
  ctx.beginPath();
  ctx.moveTo(0.60 * r, -0.31 * r);
  ctx.lineTo(0.14 * r, -0.58 * r);
  ctx.lineTo(-0.22 * r, -0.55 * r);
  ctx.lineTo(-0.82 * r, -0.28 * r);
  ctx.lineTo(-0.82 * r, 0.28 * r);
  ctx.lineTo(-0.22 * r, 0.55 * r);
  ctx.lineTo(0.14 * r, 0.58 * r);
  ctx.lineTo(0.60 * r, 0.31 * r);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  if (isGradFill) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
  }

  // Inner sloped roof plateau defining the thick angled Henschel cheeks
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = barrelStrokeW * 0.72;
  ctx.beginPath();
  ctx.moveTo(0.46 * r, -0.21 * r);
  ctx.lineTo(0.06 * r, -0.38 * r);
  ctx.lineTo(-0.62 * r, -0.19 * r);
  ctx.lineTo(-0.62 * r, 0.19 * r);
  ctx.lineTo(0.06 * r, 0.38 * r);
  ctx.lineTo(0.46 * r, 0.21 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  // Rear bustle escape hatch seam & antenna mount
  ctx.beginPath();
  ctx.moveTo(-0.68 * r, -0.14 * r);
  ctx.lineTo(-0.68 * r, 0.14 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.56);
  ctx.stroke();

  // Right-side loader's hatch with split seam & central roof vent dome
  ctx.lineWidth = barrelStrokeW * 0.82;
  roundRectPath(ctx, -0.10 * r, 0.13 * r, 0.25 * r, 0.21 * r, r * 0.06);
  fillDarkPlate();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0.025 * r, 0.145 * r);
  ctx.lineTo(0.025 * r, 0.325 * r);
  ctx.lineWidth = Math.max(0.75, barrelStrokeW * 0.54);
  ctx.stroke();
  ctx.lineWidth = barrelStrokeW * 0.80;
  ctx.beginPath();
  ctx.arc(0.06 * r, -0.04 * r, 0.072 * r, 0, Math.PI * 2);
  fillDarkPlate();
  ctx.stroke();

  // Turret lifting lugs / roof periscope caps
  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.60;
  for (const [px, py] of [[0.24, -0.22], [0.24, 0.22], [-0.46, 0.0]]) {
    ctx.beginPath();
    ctx.arc(px * r, py * r, 0.040 * r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Cast rounded front Saukopf mantlet with bolt bosses & coaxial boot
  ctx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
  ctx.lineWidth = strokeWidth * 0.9;
  ctx.beginPath();
  ctx.moveTo(0.55 * r, -0.29 * r);
  ctx.quadraticCurveTo(0.80 * r, -0.18 * r, 0.80 * r, 0);
  ctx.quadraticCurveTo(0.80 * r, 0.18 * r, 0.55 * r, 0.29 * r);
  ctx.closePath();
  fillMidPlate();
  ctx.stroke();

  ctx.fillStyle = gunDarkFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.68;
  roundRectPath(ctx, 0.56 * r, 0.145 * r, 0.16 * r, 0.095 * r, r * 0.025);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = ventFill;
  ctx.fillRect(0.60 * r, -0.20 * r, 0.06 * r, 0.075 * r);

  // --- Commander's Cupola Auto Turret (-0.25r, -0.24r) ---
  const cupX = -0.25 * r;
  const cupY = -0.24 * r;
  const cupMountR = 0.145 * r;
  const cupRelAngle = Math.atan2(
    Math.sin(cupolaWorldAngle - (turretAngle || 0)),
    Math.cos(cupolaWorldAngle - (turretAngle || 0))
  );
  const cupRecoil = Math.min(r * 0.12, Math.max(0, cupolaRecoilPx));

  ctx.save();
  ctx.translate(cupX, cupY);
  ctx.rotate(cupRelAngle);
  ctx.fillStyle = gunFill;
  ctx.strokeStyle = gunStroke;
  ctx.lineWidth = barrelStrokeW * 0.88;
  ctx.beginPath();
  ctx.rect(cupMountR * 0.2 - cupRecoil, -0.065 * r, 0.31 * r, 0.13 * r);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, cupMountR, 0, Math.PI * 2);
  ctx.fillStyle = gunDarkFill;
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Generates a clean Diep.io-style inline SVG preview of the Herrscher (King Tiger)
 * for Shop/UI cards, matching the Otherworld orientation.
 */
export function buildHerrscherSvg(fillColor, strokeColor, size = 48, extra = null) {
  const { fill, stroke, hullDark, hullMid, turretRoof, gradDef, svgClass, svgStyle, spinOpen, spinClose } =
    resolveCustomSvgPaint(fillColor, strokeColor, extra);
  return applyBlueprintProportionsToSvg(`
    <svg${svgClass} width="${size}" height="${size}" viewBox="-74 -74 148 148" xmlns="http://www.w3.org/2000/svg" style="${svgStyle}">
      ${gradDef}
      ${spinOpen}
      <g transform="rotate(-90)">
        <rect x="-28.8" y="-19.8" width="56.4" height="7.6" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-28.8" y="12.2" width="56.4" height="7.6" rx="1.2" fill="#585c63" stroke="#383b40" stroke-width="2.0"/>
        <rect x="-31.8" y="-7.3" width="4.8" height="2.8" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <rect x="-31.8" y="4.5" width="4.8" height="2.8" rx="0.6" fill="#848484" stroke="#555555" stroke-width="1.3"/>
        <rect x="-28.6" y="-19.0" width="55.8" height="3.2" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="22.1" y="-18.9" width="4.8" height="2.9" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-28.4" y="-18.9" width="4.1" height="2.9" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-21.4" y1="-18.8" x2="-21.4" y2="-16.0" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="-13.6" y1="-18.8" x2="-13.6" y2="-16.0" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="-5.8" y1="-18.8" x2="-5.8" y2="-16.0" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="2.2" y1="-18.8" x2="2.2" y2="-16.0" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="10.2" y1="-18.8" x2="10.2" y2="-16.0" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="17.6" y1="-18.8" x2="17.6" y2="-16.0" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-12.8" y="-18.6" width="21.0" height="1.7" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-28.6" y="15.8" width="55.8" height="3.2" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.3"/>
        <rect x="22.1" y="16.0" width="4.8" height="2.9" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.1"/>
        <rect x="-28.4" y="16.0" width="4.1" height="2.9" rx="0.7" fill="${hullDark}" stroke="${stroke}" stroke-width="1.0"/>
        <line x1="-21.4" y1="16.0" x2="-21.4" y2="18.8" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="-13.6" y1="16.0" x2="-13.6" y2="18.8" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="-5.8" y1="16.0" x2="-5.8" y2="18.8" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="2.2" y1="16.0" x2="2.2" y2="18.8" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="10.2" y1="16.0" x2="10.2" y2="18.8" stroke="${stroke}" stroke-width="0.9"/>
        <line x1="17.6" y1="16.0" x2="17.6" y2="18.8" stroke="${stroke}" stroke-width="0.9"/>
        <rect x="-12.8" y="16.9" width="21.0" height="1.7" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.9"/>
        <rect x="-28.2" y="-16.8" width="54.8" height="33.6" rx="1.4" fill="${fill}" stroke="${stroke}" stroke-width="2.4"/>
        <rect x="18.2" y="-16.1" width="7.8" height="32.2" rx="0.9" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="25.6" y="-12.4" width="2.2" height="1.9" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.85"/>
        <rect x="25.6" y="10.5" width="2.2" height="1.9" rx="0.4" fill="#848484" stroke="#555555" stroke-width="0.85"/>
        <circle cx="20.6" cy="-14.2" r="1.3" fill="#848484" stroke="#555555" stroke-width="0.85"/>
        <line x1="20.2" y1="-10.8" x2="20.2" y2="-6.4" stroke="#464a50" stroke-width="1.4"/>
        <rect x="11.2" y="-11.2" width="5.6" height="5.2" rx="1.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
        <line x1="14.0" y1="-10.8" x2="14.0" y2="-6.4" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="11.2" y="6.0" width="5.6" height="5.2" rx="1.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.4"/>
        <line x1="14.0" y1="6.4" x2="14.0" y2="10.8" stroke="${stroke}" stroke-width="0.8"/>
        <rect x="-26.9" y="-14.2" width="15.2" height="28.4" rx="1.0" fill="${hullMid}" stroke="${stroke}" stroke-width="1.6"/>
        <rect x="-25.8" y="-12.8" width="4.8" height="7.6" rx="0.6" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <line x1="-25.3" y1="-11.0" x2="-21.5" y2="-11.0" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-25.3" y1="-9.0" x2="-21.5" y2="-9.0" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-25.3" y1="-7.0" x2="-21.5" y2="-7.0" stroke="#383b40" stroke-width="0.7"/>
        <rect x="-25.8" y="5.2" width="4.8" height="7.6" rx="0.6" fill="#464a50" stroke="#383b40" stroke-width="1.2"/>
        <line x1="-25.3" y1="7.0" x2="-21.5" y2="7.0" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-25.3" y1="9.0" x2="-21.5" y2="9.0" stroke="#383b40" stroke-width="0.7"/>
        <line x1="-25.3" y1="11.0" x2="-21.5" y2="11.0" stroke="#383b40" stroke-width="0.7"/>
        <circle cx="-17.6" cy="-9.0" r="3.6" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <line x1="-20.7" y1="-9.0" x2="-14.5" y2="-9.0" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-17.6" y1="-12.1" x2="-17.6" y2="-5.9" stroke="#383b40" stroke-width="0.8"/>
        <circle cx="-17.6" cy="9.0" r="3.6" fill="#464a50" stroke="#383b40" stroke-width="1.3"/>
        <line x1="-20.7" y1="9.0" x2="-14.5" y2="9.0" stroke="#383b40" stroke-width="0.8"/>
        <line x1="-17.6" y1="5.9" x2="-17.6" y2="12.1" stroke="#383b40" stroke-width="0.8"/>
        <rect x="-24.6" y="-4.2" width="10.8" height="8.4" rx="0.8" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
        <line x1="-19.2" y1="-3.9" x2="-19.2" y2="3.9" stroke="${stroke}" stroke-width="0.8"/>
        <circle cx="-26.0" cy="0" r="1.2" fill="#848484" stroke="#555555" stroke-width="0.85"/>
        <circle cx="0" cy="0" r="12.6" fill="#464a50" stroke="#383b40" stroke-width="1.6"/>
        <g transform="translate(24.6, 6.4)">
          <rect x="0.6" y="-1.3" width="7.2" height="2.6" rx="0.6" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <circle cx="0" cy="0" r="2.6" fill="#848484" stroke="#555555" stroke-width="1.4"/>
        </g>
        <g transform="rotate(0)">
          <rect x="28.5" y="-1.7" width="31.2" height="3.4" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="19.5" y="-2.2" width="10.5" height="4.4" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="12.0" y="-3.0" width="9.2" height="6.0" fill="#848484" stroke="#555555" stroke-width="1.8"/>
          <rect x="58.0" y="-2.9" width="7.4" height="5.8" rx="1.1" fill="#999999" stroke="#555555" stroke-width="1.8"/>
          <rect x="61.0" y="-2.2" width="1.4" height="4.4" fill="#555555"/>
          <rect x="13.2" y="3.4" width="9.8" height="1.7" fill="#999999" stroke="#555555" stroke-width="1.3"/>
          <rect x="-16.2" y="-10.6" width="9.6" height="2.2" rx="0.5" transform="rotate(-24 -11.4 -9.5)" fill="#585c63" stroke="#383b40" stroke-width="1.0"/>
          <rect x="-16.2" y="8.4" width="9.6" height="2.2" rx="0.5" transform="rotate(24 -11.4 9.5)" fill="#585c63" stroke="#383b40" stroke-width="1.0"/>
          <polygon points="13.2,-6.8 3.1,-12.8 -4.8,-12.1 -18.0,-6.2 -18.0,6.2 -4.8,12.1 3.1,12.8 13.2,6.8" fill="${turretRoof}" stroke="${stroke}" stroke-width="2.2"/>
          <polygon points="10.1,-4.6 1.3,-8.4 -13.6,-4.2 -13.6,4.2 1.3,8.4 10.1,4.6" fill="${hullMid}" stroke="${stroke}" stroke-width="1.05"/>
          <line x1="-15.0" y1="-3.0" x2="-15.0" y2="3.0" stroke="${stroke}" stroke-width="0.85"/>
          <rect x="-2.2" y="2.8" width="5.5" height="4.6" rx="1.0" fill="${hullDark}" stroke="${stroke}" stroke-width="1.3"/>
          <line x1="0.55" y1="3.1" x2="0.55" y2="7.1" stroke="${stroke}" stroke-width="0.8"/>
          <circle cx="1.3" cy="-0.9" r="1.6" fill="${hullDark}" stroke="${stroke}" stroke-width="1.05"/>
          <path d="M 12.1,-6.4 Q 17.6,-4.0 17.6,0 Q 17.6,4.0 12.1,6.4 Z" fill="${hullMid}" stroke="${stroke}" stroke-width="2.0"/>
          <rect x="12.5" y="3.2" width="3.5" height="2.1" rx="0.5" fill="#848484" stroke="#555555" stroke-width="0.95"/>
          <rect x="13.2" y="-4.4" width="1.3" height="1.7" fill="#464a50"/>
          <g transform="translate(-5.5, -5.3)">
            <rect x="0.8" y="-1.5" width="7.0" height="3.0" fill="#999999" stroke="#555555" stroke-width="1.4"/>
            <circle cx="0" cy="0" r="3.2" fill="#848484" stroke="#555555" stroke-width="1.5"/>
          </g>
        </g>
      </g>
      ${spinClose}
    </svg>
  `, 'herrscher');
}
