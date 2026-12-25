import { applyCanvasFill, applyCanvasStroke } from '../config.js';
import { tintHexColor } from '../../entities/shapes.js';
import {
  darkenHex,
  resolveCustomSvgPaint,
  roundRectPath,
  createProportionalHullCtx,
  BLUEPRINT_PROPORTIONS
} from './shared.js';

/**
 * Draws a blank Otherworld tracked chassis: clean geometric hull base + twin
 * animated outer steel tracks (no hardcoded turret or barrels), so the player
 * can place and sculpt their own turret, barrels, armor parts, and optics.
 */
export function drawOtherworldBlankChassis(ctx, x, y, radius, hullAngle, fillColor, strokeColor, opts = {}) {
  const r = Math.max(8, radius || 25);
  const bodyFlash = opts.bodyFlashTint || 0;
  const detailFlash = opts.detailFlashTint || 0;
  const trackOffsetL = opts.trackOffsetL || 0;
  const trackOffsetR = opts.trackOffsetR || 0;
  const strokeWidth = opts.strokeWidth ?? Math.max(1.8, Math.min(3.8, r * 0.078));
  const trackStrokeW = Math.max(1.3, strokeWidth * 0.86);

  const isGradFill = Boolean(fillColor && typeof fillColor === 'object' && fillColor.isGradient);
  const baseFillHex = !isGradFill && typeof fillColor === 'string' ? fillColor : '#00b2e1';
  const baseStrokeHex = typeof strokeColor === 'string' ? strokeColor : '#0083a8';
  const applyTint = (hex, amt) => (amt > 0.005 ? tintHexColor(hex, amt) : hex);

  const trackFill = applyTint('#585c63', detailFlash);
  const trackCleat = applyTint('#767b84', detailFlash);
  const trackStroke = applyTint('#383b40', detailFlash);

  const hullDeckFill = isGradFill ? fillColor : applyTint(baseFillHex, bodyFlash);
  const hullMidFill = applyTint(darkenHex(baseFillHex, 0.09), bodyFlash);
  const outlineStroke = applyTint(baseStrokeHex, bodyFlash * 0.85);

  const resolveFill = (fillSpec) => applyCanvasFill(ctx, fillSpec, 0, 0, r * 1.25);
  const resolveStroke = (fillSpec, fallbackStroke) => applyCanvasStroke(ctx, fillSpec, fallbackStroke, 0, 0, r * 1.25);

  const baseProp = BLUEPRINT_PROPORTIONS.otherworld_blank || { hx: 1.18, hy: 0.80 };
  const hx = baseProp.hx * Math.max(0.65, Math.min(1.8, Number(opts.hullLengthScale) || 1));
  const hy = baseProp.hy * Math.max(0.65, Math.min(1.8, Number(opts.hullWidthScale) || 1));

  const rawCtx = ctx;
  rawCtx.save();
  rawCtx.translate(x, y);
  rawCtx.rotate(hullAngle || 0);
  const pCtx = createProportionalHullCtx(rawCtx, hx, hy, Math.min(hx, hy));
  pCtx.lineJoin = 'round';
  pCtx.lineCap = 'round';

  const hullRearX = -1.16 * r;
  const hullFrontX = 1.16 * r;
  const hullLen = hullFrontX - hullRearX;
  const hullHalfW = 0.72 * r;

  const trackRearX = -1.24 * r;
  const trackFrontX = 1.24 * r;
  const trackLen = trackFrontX - trackRearX;
  const trackOuterY = 0.94 * r;
  const trackInnerY = 0.62 * r;
  const trackW = trackOuterY - trackInnerY;

  const drawTrackStrip = (sideSign, phasePx) => {
    const yTop = sideSign < 0 ? -trackOuterY : trackInnerY;
    pCtx.fillStyle = trackFill;
    pCtx.strokeStyle = trackStroke;
    pCtx.lineWidth = trackStrokeW;
    roundRectPath(pCtx, trackRearX, yTop, trackLen, trackW, r * 0.06);
    pCtx.fill();
    pCtx.stroke();

    pCtx.save();
    roundRectPath(pCtx, trackRearX + r * 0.03, yTop + r * 0.03, trackLen - r * 0.06, trackW - r * 0.06, r * 0.03);
    pCtx.clip();

    const spacing = Math.max(4.5, r * 0.165);
    const mod = ((phasePx % spacing) + spacing) % spacing;
    pCtx.strokeStyle = trackCleat;
    pCtx.lineWidth = Math.max(1.2, r * 0.048);
    pCtx.beginPath();
    for (let tx = trackRearX - spacing + mod; tx <= trackFrontX + spacing; tx += spacing) {
      pCtx.moveTo(tx, yTop + r * 0.03);
      pCtx.lineTo(tx, yTop + trackW - r * 0.03);
    }
    pCtx.stroke();
    pCtx.restore();
  };

  const hideBase = Boolean(opts.hideBlankBasePlate);
  const hideTracks = Boolean(opts.hideBlankTracks);
  if (hideBase && hideTracks) {
    rawCtx.restore();
    return;
  }

  // Twin animated steel tracks
  if (!hideTracks) {
    drawTrackStrip(-1, trackOffsetL);
    drawTrackStrip(1, trackOffsetR);
  }

  if (!hideBase) {
    // Clean blank hull base plate
    pCtx.fillStyle = resolveFill(hullDeckFill);
    pCtx.strokeStyle = resolveStroke(hullDeckFill, outlineStroke);
    pCtx.lineWidth = strokeWidth;
    roundRectPath(pCtx, hullRearX, -hullHalfW, hullLen, hullHalfW * 2, r * 0.075);
    pCtx.fill();
    pCtx.stroke();

    // Subtle front glacis bevel strip so forward facing is immediately clear
    pCtx.lineWidth = Math.max(1.1, trackStrokeW * 0.78);
    roundRectPath(pCtx, 0.86 * r, -hullHalfW + r * 0.045, 0.25 * r, hullHalfW * 2 - r * 0.09, r * 0.04);
    if (isGradFill) {
      pCtx.fillStyle = resolveFill(hullDeckFill);
      pCtx.fill();
      pCtx.fillStyle = 'rgba(18, 22, 26, 0.11)';
      pCtx.fill();
    } else {
      pCtx.fillStyle = hullMidFill;
      pCtx.fill();
    }
    pCtx.stroke();
  }

  rawCtx.restore();
}

/**
 * Builds an SVG snippet for the blank Otherworld hull + tracks (centered at cx, cy, scaled by radius).
 * Used when generating preview icons/cards for custom tanks with `otherworld_blank` chassis.
 */
export function buildOtherworldBlankHullSvgMarkup(cx, cy, radius, fillColor, strokeColor, strokeW = 2.6, opts = null) {
  const hideBase = Boolean(opts?.hideBlankBasePlate);
  const hideTracks = Boolean(opts?.hideBlankTracks);
  if (hideBase && hideTracks) return '';
  const paint = resolveCustomSvgPaint(fillColor, strokeColor, opts);
  const r = Math.max(4, radius || 20);
  const baseProp = BLUEPRINT_PROPORTIONS.otherworld_blank || { hx: 1.18, hy: 0.80 };
  const hx = baseProp.hx * Math.max(0.65, Math.min(1.8, Number(opts?.hullLengthScale) || 1));
  const hy = baseProp.hy * Math.max(0.65, Math.min(1.8, Number(opts?.hullWidthScale) || 1));
  const rotDeg = Number(opts?.rotDeg) || 0;

  const sx = (v) => (v * r * hx).toFixed(2);
  const sy = (v) => (v * r * hy).toFixed(2);
  const trX = (-1.24 * r * hx).toFixed(2);
  const trW = (2.48 * r * hx).toFixed(2);
  const trH = (0.32 * r * hy).toFixed(2);
  const trTopY = (-0.94 * r * hy).toFixed(2);
  const trBotY = (0.62 * r * hy).toFixed(2);
  const trRx = (r * 0.055 * Math.min(hx, hy)).toFixed(2);

  const hullX = (-1.16 * r * hx).toFixed(2);
  const hullY = (-0.72 * r * hy).toFixed(2);
  const hullW = (2.32 * r * hx).toFixed(2);
  const hullH = (1.44 * r * hy).toFixed(2);
  const hullRx = (r * 0.075 * Math.min(hx, hy)).toFixed(2);

  const glX = (0.86 * r * hx).toFixed(2);
  const glY = (-0.675 * r * hy).toFixed(2);
  const glW = (0.25 * r * hx).toFixed(2);
  const glH = (1.35 * r * hy).toFixed(2);
  const glRx = (r * 0.04 * Math.min(hx, hy)).toFixed(2);

  const cleats = [];
  if (!hideTracks) {
    for (let tx = -1.12; tx <= 1.12; tx += 0.22) {
      const xPos = sx(tx);
      cleats.push(`<line x1="${xPos}" y1="${sy(-0.91)}" x2="${xPos}" y2="${sy(-0.65)}" stroke="#767b84" stroke-width="${Math.max(0.9, strokeW * 0.42).toFixed(2)}"/>`);
      cleats.push(`<line x1="${xPos}" y1="${sy(0.65)}" x2="${xPos}" y2="${sy(0.91)}" stroke="#767b84" stroke-width="${Math.max(0.9, strokeW * 0.42).toFixed(2)}"/>`);
    }
  }

  return `<g transform="translate(${cx.toFixed(2)}, ${cy.toFixed(2)}) rotate(${rotDeg.toFixed(1)})">`
    + (!hideTracks
      ? `<rect x="${trX}" y="${trTopY}" width="${trW}" height="${trH}" rx="${trRx}" fill="#585c63" stroke="#383b40" stroke-width="${(strokeW * 0.85).toFixed(2)}"/>`
        + `<rect x="${trX}" y="${trBotY}" width="${trW}" height="${trH}" rx="${trRx}" fill="#585c63" stroke="#383b40" stroke-width="${(strokeW * 0.85).toFixed(2)}"/>`
        + cleats.join('')
      : '')
    + (!hideBase
      ? `<rect x="${hullX}" y="${hullY}" width="${hullW}" height="${hullH}" rx="${hullRx}" fill="${paint.fill}" stroke="${paint.stroke}" stroke-width="${strokeW.toFixed(2)}"/>`
        + `<rect x="${glX}" y="${glY}" width="${glW}" height="${glH}" rx="${glRx}" fill="${paint.hullMid}" stroke="${paint.stroke}" stroke-width="${(strokeW * 0.68).toFixed(2)}"/>`
      : '')
    + `</g>`;
}
