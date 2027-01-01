import { CONFIG, computeStrokeColor, getTankRenderParts, getDynamicTankRenderParts, getRotaryBarrelColors, getRotaryDrumSeamFractions, getOuterArmorLayers, getOrbitShieldNodes, applyCanvasFill, applyCanvasStroke, serializeFillKey, isReducedMotionActive, getAnimatedSvgGradientStops, getStaticSvgGradientStops } from '../core/config.js';
import { buildInfantrySvg } from '../core/infantryRenderer.js';
import {
  drawRealTankChassis,
  buildRealTankSvg,
  applyBodyShade,
  drawOtherworldBlankChassis,
  buildOtherworldBlankHullSvgMarkup,
  drawGustavChassis,
  buildGustavSvg,
  drawVickersChassis,
  buildVickersSvg,
  drawPanzer3Chassis,
  buildPanzer3Svg,
  drawPz38tChassis,
  buildPz38tSvg,
  drawBt7Chassis,
  buildBt7Svg,
  drawM3StuartChassis,
  buildM3StuartSvg,
  drawCrusaderChassis,
  buildCrusaderSvg,
  drawCromwellChassis,
  buildCromwellSvg,
  drawChurchillChassis,
  buildChurchillSvg,
  drawBlackPrinceChassis,
  buildBlackPrinceSvg,
  drawHaGoChassis,
  buildHaGoSvg,
  drawChiHaChassis,
  buildChiHaSvg,
  drawChiNuChassis,
  buildChiNuSvg,
  drawChiRiChassis,
  buildChiRiSvg,
  drawShermanChassis,
  buildShermanSvg,
  drawT34Chassis,
  buildT34Svg,
  drawKv1Chassis,
  buildKv1Svg,
  drawPershingChassis,
  buildPershingSvg,
  drawHerrscherChassis,
  buildHerrscherSvg,
  drawT28Chassis,
  buildT28Svg,
  drawIs2Chassis,
  buildIs2Svg,
  getCustomChassisModel
} from '../core/realTankRenderer.js';

let nextTankSvgGradId = 1;

export function drawRotaryDrumSeams(ctx, bX, bY, length, halfBack, halfFront, rotaryCfg, rotaryPhase, strokeColor, strokeWidth) {
  const seams = getRotaryDrumSeamFractions(rotaryCfg, rotaryPhase);
  if (!seams.length) return;
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = strokeColor;
  ctx.lineWidth = Math.max(1.0, strokeWidth * 0.85);
  ctx.lineCap = 'butt';
  ctx.beginPath();
  for (let i = 0; i < seams.length; i++) {
    const u = seams[i];
    ctx.moveTo(bX, bY + u * halfBack);
    ctx.lineTo(bX + length, bY + u * halfFront);
  }
  ctx.stroke();
  ctx.restore();

  // Re-trace barrel trapezoid so the caller's ctx.stroke() draws the outer edge outlines
  ctx.beginPath();
  ctx.moveTo(bX, bY - halfBack);
  ctx.lineTo(bX + length, bY - halfFront);
  ctx.lineTo(bX + length, bY + halfFront);
  ctx.lineTo(bX, bY + halfBack);
  ctx.closePath();
}

export function drawPreviewPolygon(ctx, x, y, radius, sides, angle, fillColor, strokeColor, strokeWidth = 3, innerRadius = 0, shapeStyle = null, stretchX = 1, stretchY = 1) {
  ctx.save();
  ctx.translate(x, y);
  const rot = angle || 0;
  const isStretched = (stretchX !== 1 || stretchY !== 1);
  const sx = isStretched ? stretchX : 1;
  const sy = isStretched ? stretchY : 1;
  const cosR = isStretched ? Math.cos(rot) : 1;
  const sinR = isStretched ? Math.sin(rot) : 0;
  ctx.beginPath();

  if (sides === 0) {
    if (isStretched) {
      ctx.ellipse(0, 0, radius * sx, radius * sy, rot, 0, Math.PI * 2);
    } else {
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
    }
  } else if (shapeStyle === 'concaveStar' && innerRadius > 0) {
    const step = (2 * Math.PI) / sides;
    const cRad = 2 * innerRadius - radius * Math.cos(step * 0.5);
    for (let i = 0; i < sides; i++) {
      const a0 = rot + i * step;
      const aMid = a0 + step * 0.5;
      const a1 = rot + ((i + 1) % sides) * step;
      if (i === 0) ctx.moveTo(radius * Math.cos(a0), radius * Math.sin(a0));
      ctx.quadraticCurveTo(cRad * Math.cos(aMid), cRad * Math.sin(aMid), radius * Math.cos(a1), radius * Math.sin(a1));
    }
    ctx.closePath();
  } else if ((shapeStyle === 'tire' || shapeStyle === 'lobed') && innerRadius > 0) {
    const step = (2 * Math.PI) / sides;
    const rShoulder = radius * 0.992;
    const rCrown = radius * 1.008;
    const rValley = innerRadius * 0.995;
    for (let i = 0; i < sides; i++) {
      const aMid = rot + i * step;
      const aBaseL = aMid - 0.34 * step;
      const aTopL = aMid - 0.24 * step;
      const aTopR = aMid + 0.24 * step;
      const aBaseR = aMid + 0.34 * step;
      const aValley = aMid + 0.50 * step;
      const aBaseNext = aMid + 0.66 * step;
      if (i === 0) ctx.moveTo(innerRadius * Math.cos(aBaseL), innerRadius * Math.sin(aBaseL));
      ctx.lineTo(rShoulder * Math.cos(aTopL), rShoulder * Math.sin(aTopL));
      ctx.quadraticCurveTo(rCrown * Math.cos(aMid), rCrown * Math.sin(aMid), rShoulder * Math.cos(aTopR), rShoulder * Math.sin(aTopR));
      ctx.lineTo(innerRadius * Math.cos(aBaseR), innerRadius * Math.sin(aBaseR));
      ctx.quadraticCurveTo(rValley * Math.cos(aValley), rValley * Math.sin(aValley), innerRadius * Math.cos(aBaseNext), innerRadius * Math.sin(aBaseNext));
    }
    ctx.closePath();
  } else if (shapeStyle === 'tri_blade') {
    const bladeTipR = radius;
    const bladeCornerR = radius * 0.84;
    const bladeCornerOffset = 0.53;
    const bladeNotchR = radius * 0.495;
    const step = (2 * Math.PI) / 3;
    for (let i = 0; i < 3; i++) {
      const midA = rot + i * step;
      const aL = midA - bladeCornerOffset;
      const aR = midA + bladeCornerOffset;
      const aV = midA + step * 0.5;
      const pLx = bladeCornerR * Math.cos(aL);
      const pLy = bladeCornerR * Math.sin(aL);
      const pTx = bladeTipR * Math.cos(midA);
      const pTy = bladeTipR * Math.sin(midA);
      const pRx = bladeCornerR * Math.cos(aR);
      const pRy = bladeCornerR * Math.sin(aR);
      const pVx = bladeNotchR * Math.cos(aV);
      const pVy = bladeNotchR * Math.sin(aV);
      if (i === 0) ctx.moveTo(pLx, pLy);
      else ctx.lineTo(pLx, pLy);
      ctx.lineTo(pTx, pTy);
      ctx.lineTo(pRx, pRy);
      ctx.lineTo(pVx, pVy);
    }
    ctx.closePath();
  } else if (shapeStyle === 'crusher') {
    const cA = Math.cos(rot);
    const sA = Math.sin(rot);
    const pts = [
      [0.92, 0],
      [0.56, -0.74],
      [-0.38, -0.88],
      [-0.10, -0.34],
      [-0.98, 0],
      [-0.10, 0.34],
      [-0.38, 0.88],
      [0.56, 0.74]
    ];
    for (let i = 0; i < pts.length; i++) {
      const lx = pts[i][0] * radius * sx;
      const ly = pts[i][1] * radius * sy;
      const px = lx * cA - ly * sA;
      const py = lx * sA + ly * cA;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (shapeStyle === 'semi_crusher') {
    const cA = Math.cos(rot);
    const sA = Math.sin(rot);
    const pts = [
      [0.98, 0],
      [0.294, 0.903],
      [-0.745, 0.605],
      [-0.24, 0],
      [-0.745, -0.605],
      [0.294, -0.903]
    ];
    for (let i = 0; i < pts.length; i++) {
      const lx = pts[i][0] * radius * sx;
      const ly = pts[i][1] * radius * sy;
      const px = lx * cA - ly * sA;
      const py = lx * sA + ly * cA;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (innerRadius > 0) {
    const totalPoints = sides * 2;
    const step = (2 * Math.PI) / totalPoints;
    for (let i = 0; i < totalPoints; i++) {
      const a = rot + i * step;
      const r = i % 2 === 0 ? radius : innerRadius;
      const px = r * Math.cos(a);
      const py = r * Math.sin(a);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else {
    for (let i = 0; i < sides; i++) {
      let px, py;
      if (isStretched) {
        const localA = (i * 2 * Math.PI) / sides;
        const lx = radius * Math.cos(localA) * sx;
        const ly = radius * Math.sin(localA) * sy;
        px = lx * cosR - ly * sinR;
        py = lx * sinR + ly * cosR;
      } else {
        const a = rot + (i * 2 * Math.PI) / sides;
        px = radius * Math.cos(a);
        py = radius * Math.sin(a);
      }
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }

  ctx.fillStyle = applyCanvasFill(ctx, fillColor, 0, 0, radius);
  ctx.fill();
  ctx.lineWidth = strokeWidth;
  ctx.strokeStyle = applyCanvasStroke(ctx, fillColor, strokeColor, 0, 0, radius);
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.restore();
}

export function drawPreviewBodyEmblem(ctx, x, y, radius, angle, emblem, strokeWidth = 2.8, spinTime = 0, parentColors = null) {
  if (!emblem) return;
  const baseFill = parentColors?.color ?? emblem.color ?? '#999999';
  const baseStroke = parentColors?.stroke ?? emblem.stroke ?? '#727272';
  if (Array.isArray(emblem.layers)) {
    const inherited = { color: baseFill, stroke: baseStroke };
    for (let i = 0; i < emblem.layers.length; i++) {
      drawPreviewBodyEmblem(ctx, x, y, radius, angle, emblem.layers[i], strokeWidth, spinTime, inherited);
    }
    return;
  }
  const emblemAngleRad = ((emblem.angleOffset || 0) * Math.PI) / 180;
  const resolvedAngle = emblem.spinSpeed
    ? (emblemAngleRad + spinTime * emblem.spinSpeed)
    : (angle + emblemAngleRad);
  if (emblem.type === 'barrel' || emblem.type === 'trapezoid') {
    const xOff = radius * (emblem.xOffsetRatio ?? 0);
    const yOff = radius * (emblem.yOffsetRatio ?? 0);
    const len = radius * (emblem.lengthRatio ?? 0.58);
    const halfBack = (radius * (emblem.widthRatio ?? 0.36)) / 2;
    const halfFront = (radius * (emblem.frontWidthRatio ?? emblem.widthRatio ?? 0.24)) / 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(resolvedAngle);
    ctx.beginPath();
    ctx.moveTo(xOff, yOff - halfBack);
    ctx.lineTo(xOff + len, yOff - halfFront);
    ctx.lineTo(xOff + len, yOff + halfFront);
    ctx.lineTo(xOff, yOff + halfBack);
    ctx.closePath();
    ctx.fillStyle = baseFill;
    ctx.fill();
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = baseStroke;
    ctx.lineJoin = emblem.lineJoin || 'round';
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (emblem.type === 'diamond') {
    const major = radius * (emblem.sizeRatio ?? 0.82);
    const minor = radius * (emblem.widthRatio ?? 0.40);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(resolvedAngle);
    ctx.beginPath();
    ctx.moveTo(major, 0);
    ctx.lineTo(0, minor);
    ctx.lineTo(-major, 0);
    ctx.lineTo(0, -minor);
    ctx.closePath();
    ctx.fillStyle = baseFill;
    ctx.fill();
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = baseStroke;
    ctx.lineJoin = emblem.lineJoin || 'round';
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (emblem.type === 'polygon' || emblem.type === 'square') {
    const outer = radius * (emblem.sizeRatio ?? 0.60);
    const sides = emblem.type === 'square' ? 4 : Math.max(3, Math.round(emblem.sides ?? 4));
    const inner = emblem.innerRadiusRatio ? outer * emblem.innerRadiusRatio : 0;
    drawPreviewPolygon(
      ctx,
      x,
      y,
      outer,
      sides,
      resolvedAngle,
      baseFill,
      baseStroke,
      strokeWidth,
      inner
    );
    return;
  }
  if (emblem.type !== 'cross') return;
  const outer = radius * (emblem.sizeRatio ?? 0.62);
  const halfArm = outer * (emblem.armWidthRatio ?? 0.36);

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(resolvedAngle);

  ctx.beginPath();
  ctx.moveTo(outer, -halfArm);
  ctx.lineTo(outer, halfArm);
  ctx.lineTo(halfArm, halfArm);
  ctx.lineTo(halfArm, outer);
  ctx.lineTo(-halfArm, outer);
  ctx.lineTo(-halfArm, halfArm);
  ctx.lineTo(-outer, halfArm);
  ctx.lineTo(-outer, -halfArm);
  ctx.lineTo(-halfArm, -halfArm);
  ctx.lineTo(-halfArm, -outer);
  ctx.lineTo(halfArm, -outer);
  ctx.lineTo(halfArm, -halfArm);
  ctx.closePath();

  ctx.fillStyle = parentColors?.color ?? emblem.color ?? '#f14e54';
  ctx.fill();
  ctx.lineWidth = strokeWidth;
  ctx.strokeStyle = parentColors?.stroke ?? emblem.stroke ?? '#8f3134';
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.restore();
}

function buildBodyEmblemSvg(emb, center, bodyRadius, baseAngle, embStrokeW, parentColors = null) {
  if (!emb) return '';
  if (Array.isArray(emb.layers)) {
    const inherited = {
      color: parentColors?.color ?? emb.color,
      stroke: parentColors?.stroke ?? emb.stroke
    };
    return emb.layers.map(layer => buildBodyEmblemSvg(layer, center, bodyRadius, baseAngle, embStrokeW, inherited)).join('');
  }
  const embAngle = baseAngle + (emb.angleOffset || 0);
  if (emb.type === 'barrel' || emb.type === 'trapezoid') {
    const xOff = bodyRadius * (emb.xOffsetRatio ?? 0);
    const yOff = bodyRadius * (emb.yOffsetRatio ?? 0);
    const len = bodyRadius * (emb.lengthRatio ?? 0.58);
    const halfBack = (bodyRadius * (emb.widthRatio ?? 0.36)) / 2;
    const halfFront = (bodyRadius * (emb.frontWidthRatio ?? emb.widthRatio ?? 0.24)) / 2;
    const pts = [
      `${xOff},${yOff - halfBack}`,
      `${xOff + len},${yOff - halfFront}`,
      `${xOff + len},${yOff + halfFront}`,
      `${xOff},${yOff + halfBack}`
    ].join(' ');
    const fill = parentColors?.color ?? emb.color ?? '#999999';
    const stroke = parentColors?.stroke ?? emb.stroke ?? '#727272';
    return `<g transform="translate(${center}, ${center}) rotate(${embAngle})"><polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${embStrokeW}" stroke-linejoin="${emb.lineJoin || 'round'}"/></g>`;
  }
  if (emb.type === 'cross') {
    const outer = bodyRadius * (emb.sizeRatio ?? 0.62);
    const halfArm = outer * (emb.armWidthRatio ?? 0.36);
    const crossPts = [
      `${outer},${-halfArm}`,
      `${outer},${halfArm}`,
      `${halfArm},${halfArm}`,
      `${halfArm},${outer}`,
      `${-halfArm},${outer}`,
      `${-halfArm},${halfArm}`,
      `${-outer},${halfArm}`,
      `${-outer},${-halfArm}`,
      `${-halfArm},${-halfArm}`,
      `${-halfArm},${-outer}`,
      `${halfArm},${-outer}`,
      `${halfArm},${-halfArm}`
    ].join(' ');
    const fill = parentColors?.color ?? emb.color ?? '#f14e54';
    const stroke = parentColors?.stroke ?? emb.stroke ?? '#8f3134';
    return `<g transform="translate(${center}, ${center}) rotate(${embAngle})"><polygon points="${crossPts}" fill="${fill}" stroke="${stroke}" stroke-width="${embStrokeW}" stroke-linejoin="round"/></g>`;
  }
  if (emb.type === 'diamond') {
    const major = bodyRadius * (emb.sizeRatio ?? 0.82);
    const minor = bodyRadius * (emb.widthRatio ?? 0.40);
    const pts = [`${major},0`, `0,${minor}`, `${-major},0`, `0,${-minor}`].join(' ');
    const fill = parentColors?.color ?? emb.color ?? '#999999';
    const stroke = parentColors?.stroke ?? emb.stroke ?? '#727272';
    return `<g transform="translate(${center}, ${center}) rotate(${embAngle})"><polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${embStrokeW}" stroke-linejoin="${emb.lineJoin || 'round'}"/></g>`;
  }
  if (emb.type === 'polygon' || emb.type === 'square') {
    const outer = bodyRadius * (emb.sizeRatio ?? 0.60);
    const embSides = emb.type === 'square' ? 4 : Math.max(3, Math.round(emb.sides ?? 4));
    const inner = emb.innerRadiusRatio ? outer * emb.innerRadiusRatio : 0;
    const pts = [];
    if (inner > 0) {
      const totalPoints = embSides * 2;
      const step = (2 * Math.PI) / totalPoints;
      for (let i = 0; i < totalPoints; i++) {
        const a = i * step;
        const r = i % 2 === 0 ? outer : inner;
        pts.push(`${r * Math.cos(a)},${r * Math.sin(a)}`);
      }
    } else {
      for (let i = 0; i < embSides; i++) {
        const a = (i * 2 * Math.PI) / embSides;
        pts.push(`${outer * Math.cos(a)},${outer * Math.sin(a)}`);
      }
    }
    const fill = parentColors?.color ?? emb.color ?? '#999999';
    const stroke = parentColors?.stroke ?? emb.stroke ?? '#727272';
    return `<g transform="translate(${center}, ${center}) rotate(${embAngle})"><polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${embStrokeW}" stroke-linejoin="${emb.lineJoin || 'round'}"/></g>`;
  }
  return '';
}

export function getAllOrbitShields(chassis) {
  if (!chassis) return [];
  const list = [];
  if (chassis.orbitShield) list.push(chassis.orbitShield);
  if (Array.isArray(chassis.extraOrbitShields)) {
    for (let i = 0; i < chassis.extraOrbitShields.length; i++) {
      if (chassis.extraOrbitShields[i]) list.push(chassis.extraOrbitShields[i]);
    }
  }
  return list;
}

export function drawPreviewCustomPart(ctx, cp, scale, spinAngle, effBodyFill, effBodyStroke, strokeWidth = 2.6, options = null) {
  if (!cp) return;
  const ox = (cp.offsetX || 0) * scale;
  const oy = (cp.offsetY || 0) * scale;
  const pr = Math.max(0.8, (cp.radius || 15) * scale);
  const rotateWithTank = options?.rotateWithTank !== false;
  const baseAng = rotateWithTank ? spinAngle : 0;
  const spinTime = options?.spinTime !== undefined ? options.spinTime : spinAngle;
  const rot = cp.rotationMode === 'fixed'
    ? (cp.angleOffset || 0)
    : (cp.rotationMode === 'spin'
        ? (cp.angleOffset || 0) + spinTime * (((cp.spinSpeed ?? 90) * Math.PI) / 180)
        : baseAng + (cp.angleOffset || 0));
  const orbitAng = cp.rotationMode === 'fixed'
    ? 0
    : (cp.rotationMode === 'hull'
        ? (options?.hullAngle ?? baseAng)
        : (cp.rotationMode === 'spin' ? spinTime * (((cp.spinSpeed ?? 90) * Math.PI) / 180) : baseAng));
  const cos = Math.cos(orbitAng);
  const sin = Math.sin(orbitAng);
  const px = ox * cos - oy * sin;
  const py = ox * sin + oy * cos;
  const shadedBody = cp.sameColorAsBody ? applyBodyShade(effBodyFill, effBodyStroke, cp.bodyShade) : null;
  const pFill = cp.sameColorAsBody ? shadedBody.fill : (cp.color || '#555555');
  const pStroke = cp.sameColorAsBody ? shadedBody.stroke : (cp.stroke || computeStrokeColor(pFill));
  ctx.save();
  if (cp.partType === 'aura') {
    ctx.globalAlpha *= Math.max(0.05, Math.min(0.85, Number(cp.aura?.opacity ?? 0.24)));
  }
  const hasVerts = Array.isArray(cp.vertices) && cp.vertices.length >= 3;
  const hasDetails = Array.isArray(cp.detailLines) && cp.detailLines.length > 0;
  const isBodyStrokePart = Boolean(!cp.sameColorAsBody && cp.useBodyStroke);
  const isSharedGrad = Boolean(
    (cp.sameColorAsBody && pFill && typeof pFill === 'object' && pFill.isGradient)
    || (isBodyStrokePart && ((effBodyFill && typeof effBodyFill === 'object' && effBodyFill.isGradient) || (effBodyStroke && typeof effBodyStroke === 'object' && effBodyStroke.isGradient)))
  );
  const hasExplicitSW = cp.strokeWidth !== undefined && cp.strokeWidth !== null && Number.isFinite(Number(cp.strokeWidth)) && Number(cp.strokeWidth) >= 0;
  const partStrokeW = hasExplicitSW
    ? (Number(cp.strokeWidth) > 0 ? Math.max(0.45, Number(cp.strokeWidth) * scale) : 0)
    : strokeWidth;
  const finalRot = cp.rotationMode === 'hull' ? ((options?.hullAngle ?? baseAng) + (cp.angleOffset || 0)) : rot;

  if (hasVerts || hasDetails || shadedBody?.overlayTint || isSharedGrad || hasExplicitSW || isBodyStrokePart) {
    ctx.translate(px, py);
    ctx.rotate(finalRot);
    let maxD = pr;
    if (hasVerts) {
      maxD = 0.8;
      for (let i = 0; i < cp.vertices.length; i++) {
        const d = Math.hypot((Number(cp.vertices[i][0]) || 0) * scale, (Number(cp.vertices[i][1]) || 0) * scale);
        if (d > maxD) maxD = d;
      }
    }
    const tracePartPath = () => {
      ctx.beginPath();
      if (hasVerts) {
        for (let i = 0; i < cp.vertices.length; i++) {
          const vx = (Number(cp.vertices[i][0]) || 0) * scale;
          const vy = (Number(cp.vertices[i][1]) || 0) * scale;
          if (i === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
        ctx.closePath();
      } else {
        const sides = cp.sides || 0;
        if (sides === 0) {
          ctx.arc(0, 0, pr, 0, Math.PI * 2);
        } else {
          const cpStarRatio = (sides === 3) ? 0.28 : ((sides === 4) ? 0.36 : 0.45);
          const innerR = cp.isStar ? pr * cpStarRatio : 0;
          const step = (Math.PI * 2) / sides;
          for (let si = 0; si < sides; si++) {
            const a = si * step;
            const x = Math.cos(a) * pr;
            const y = Math.sin(a) * pr;
            if (si === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
            if (innerR > 0) {
              const am = a + step * 0.5;
              ctx.lineTo(Math.cos(am) * innerR, Math.sin(am) * innerR);
            }
          }
          ctx.closePath();
        }
      }
    };
    tracePartPath();
    let gcx = 0;
    let gcy = 0;
    let gSpan = maxD;
    if (isSharedGrad) {
      const cInv = Math.cos(-finalRot);
      const sInv = Math.sin(-finalRot);
      gcx = (-px) * cInv - (-py) * sInv;
      gcy = (-px) * sInv + (-py) * cInv;
      gSpan = Math.max(18, Number(options?.bodyRadius) || pr) * 1.2;
    }
    const bodyStrokeResolved = (isBodyStrokePart || hasDetails)
      ? applyCanvasStroke(ctx, effBodyFill, effBodyStroke, gcx, gcy, isSharedGrad ? gSpan : Math.max(18, Number(options?.bodyRadius) || pr) * 1.2)
      : null;
    ctx.fillStyle = isBodyStrokePart ? bodyStrokeResolved : applyCanvasFill(ctx, pFill, gcx, gcy, gSpan);
    ctx.fill();
    if (shadedBody?.overlayTint) {
      ctx.fillStyle = shadedBody.overlayTint;
      ctx.fill();
    }
    if (hasDetails) {
      ctx.save();
      ctx.clip();
      ctx.lineCap = 'round';
      for (let di = 0; di < cp.detailLines.length; di++) {
        const dl = cp.detailLines[di];
        if (!dl || dl.length < 5) continue;
        ctx.strokeStyle = dl[4] === '__BODY_STROKE__' ? bodyStrokeResolved : dl[4];
        ctx.lineWidth = Math.max(0.45, (Number(dl[5]) || 1) * scale);
        ctx.beginPath();
        ctx.moveTo((Number(dl[0]) || 0) * scale, (Number(dl[1]) || 0) * scale);
        ctx.lineTo((Number(dl[2]) || 0) * scale, (Number(dl[3]) || 0) * scale);
        ctx.stroke();
      }
      ctx.restore();
      tracePartPath();
    }
    if (partStrokeW > 0) {
      ctx.lineWidth = partStrokeW;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = applyCanvasStroke(ctx, pFill, pStroke, gcx, gcy, gSpan);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  const cpStarRatio = (cp.sides === 3) ? 0.28 : ((cp.sides === 4) ? 0.36 : 0.45);
  drawPreviewPolygon(
    ctx,
    px,
    py,
    pr,
    cp.sides || 0,
    finalRot,
    pFill,
    pStroke,
    partStrokeW,
    cp.isStar ? pr * cpStarRatio : 0,
    cp.isStar ? 'concaveStar' : null
  );
  ctx.restore();
}

function buildCustomPartSvgMarkup(cp, center, scale, effFill, effStroke, strokeW, baseAngleRad = 0) {
  if (!cp) return '';
  const cosB = Math.cos(baseAngleRad);
  const sinB = Math.sin(baseAngleRad);
  const ox = (cp.offsetX || 0) * scale;
  const oy = (cp.offsetY || 0) * scale;
  const px = center + ox * cosB - oy * sinB;
  const py = center + ox * sinB + oy * cosB;
  const pr = Math.max(0.8, (cp.radius || 15) * scale);
  const rot = baseAngleRad + (cp.angleOffset || 0);
  const sides = cp.sides || 0;
  const shadedBody = cp.sameColorAsBody ? applyBodyShade(effFill, effStroke, cp.bodyShade) : null;
  const isBodyStrokePart = Boolean(!cp.sameColorAsBody && cp.useBodyStroke);
  const pFill = isBodyStrokePart ? effStroke : (cp.sameColorAsBody ? shadedBody.fill : (cp.color || '#555555'));
  const pStroke = cp.sameColorAsBody ? shadedBody.stroke : (cp.stroke || computeStrokeColor(pFill));
  const hasExplicitSW = cp.strokeWidth !== undefined && cp.strokeWidth !== null && Number.isFinite(Number(cp.strokeWidth)) && Number(cp.strokeWidth) >= 0;
  const partStrokeNum = hasExplicitSW ? (Number(cp.strokeWidth) > 0 ? Math.max(0.45, Number(cp.strokeWidth) * scale) : 0) : Number(strokeW);
  const partStrokeW = partStrokeNum > 0 ? partStrokeNum.toFixed(2) : '0';
  const opacityAttr = cp.partType === 'aura'
    ? ` opacity="${Math.max(0.05, Math.min(0.85, Number(cp.aura?.opacity ?? 0.24))).toFixed(2)}"`
    : '';
  const cosR = Math.cos(rot);
  const sinR = Math.sin(rot);
  const detailSvg = Array.isArray(cp.detailLines) && cp.detailLines.length > 0
    ? cp.detailLines.map(dl => {
        if (!dl || dl.length < 5) return '';
        const x1l = (Number(dl[0]) || 0) * scale;
        const y1l = (Number(dl[1]) || 0) * scale;
        const x2l = (Number(dl[2]) || 0) * scale;
        const y2l = (Number(dl[3]) || 0) * scale;
        const x1 = (px + x1l * cosR - y1l * sinR).toFixed(2);
        const y1 = (py + x1l * sinR + y1l * cosR).toFixed(2);
        const x2 = (px + x2l * cosR - y2l * sinR).toFixed(2);
        const y2 = (py + x2l * sinR + y2l * cosR).toFixed(2);
        const col = dl[4] === '__BODY_STROKE__' ? effStroke : dl[4];
        const lw = Math.max(0.45, (Number(dl[5]) || 1) * scale).toFixed(2);
        return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${lw}" stroke-linecap="round"/>`;
      }).join('')
    : '';

  if (Array.isArray(cp.vertices) && cp.vertices.length >= 3) {
    const pts = cp.vertices.map(([vx, vy]) => {
      const lx = (Number(vx) || 0) * scale;
      const ly = (Number(vy) || 0) * scale;
      const rx = px + lx * cosR - ly * sinR;
      const ry = py + lx * sinR + ly * cosR;
      return `${rx.toFixed(2)},${ry.toFixed(2)}`;
    });
    const ptStr = pts.join(' ');
    if (detailSvg) {
      const outline = partStrokeNum > 0 ? `<polygon points="${ptStr}" fill="none" stroke="${pStroke}" stroke-width="${partStrokeW}" stroke-linejoin="round"/>` : '';
      return `<g${opacityAttr}><polygon points="${ptStr}" fill="${pFill}" stroke="none"/>${detailSvg}${outline}</g>`;
    }
    if (partStrokeNum <= 0) {
      return `<polygon points="${ptStr}" fill="${pFill}" stroke="none"${opacityAttr}/>`;
    }
    return `<polygon points="${ptStr}" fill="${pFill}" stroke="${pStroke}" stroke-width="${partStrokeW}" stroke-linejoin="round"${opacityAttr}/>`;
  }

  const cpStarRatio = (sides === 3) ? 0.28 : ((sides === 4) ? 0.36 : 0.45);
  const innerR = (cp.isStar && sides >= 3) ? pr * cpStarRatio : 0;

  if (sides === 0) {
    if (detailSvg) {
      const outline = partStrokeNum > 0 ? `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="${pr.toFixed(2)}" fill="none" stroke="${pStroke}" stroke-width="${partStrokeW}"/>` : '';
      return `<g${opacityAttr}><circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="${pr.toFixed(2)}" fill="${pFill}" stroke="none"/>${detailSvg}${outline}</g>`;
    }
    if (partStrokeNum <= 0) {
      return `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="${pr.toFixed(2)}" fill="${pFill}" stroke="none"${opacityAttr}/>`;
    }
    return `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="${pr.toFixed(2)}" fill="${pFill}" stroke="${pStroke}" stroke-width="${partStrokeW}"${opacityAttr}/>`;
  }
  if (cp.isStar && innerR > 0) {
    const step = (2 * Math.PI) / sides;
    const cRad = 2 * innerR - pr * Math.cos(step * 0.5);
    const segs = [];
    for (let i = 0; i < sides; i++) {
      const a0 = rot + i * step;
      const aMid = a0 + step * 0.5;
      const a1 = rot + ((i + 1) % sides) * step;
      if (i === 0) segs.push(`M ${(px + pr * Math.cos(a0)).toFixed(2)} ${(py + pr * Math.sin(a0)).toFixed(2)}`);
      segs.push(`Q ${(px + cRad * Math.cos(aMid)).toFixed(2)} ${(py + cRad * Math.sin(aMid)).toFixed(2)} ${(px + pr * Math.cos(a1)).toFixed(2)} ${(py + pr * Math.sin(a1)).toFixed(2)}`);
    }
    return `<path d="${segs.join(' ')} Z" fill="${pFill}" stroke="${pStroke}" stroke-width="${strokeW}" stroke-linejoin="round"${opacityAttr}/>`;
  }
  const pts = [];
  for (let i = 0; i < sides; i++) {
    const a = rot + (i * 2 * Math.PI) / sides;
    pts.push(`${(px + pr * Math.cos(a)).toFixed(2)},${(py + pr * Math.sin(a)).toFixed(2)}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${pFill}" stroke="${pStroke}" stroke-width="${strokeW}" stroke-linejoin="round"${opacityAttr}/>`;
}

export function drawPreviewOrbitShieldRing(ctx, bodyRadius, shield) {
  if (!shield || shield.showRing === false) return;
  const ringRadius = bodyRadius * (shield.ringRadiusMultiplier ?? 1.88);
  const ringThickness = Math.max(2, bodyRadius * (shield.ringThicknessMultiplier ?? 0.22));
  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, ringRadius, 0, Math.PI * 2);
  ctx.strokeStyle = shield.ringColor || '#343444';
  ctx.lineWidth = ringThickness;
  ctx.stroke();
  ctx.restore();
}

export function drawPreviewOrbitShieldNodes(ctx, bodyRadius, orbitAngleOffset, shield, strokeWidth = 2.8) {
  if (!shield) return;
  const nodes = getOrbitShieldNodes(
    { orbitShield: { ...shield, initialAngle: (shield.initialAngle ?? -Math.PI * 0.75) + orbitAngleOffset } },
    0,
    0,
    bodyRadius,
    0
  );
  for (let i = 0; i < nodes.length; i++) {
    const n = nodes[i];
    drawPreviewPolygon(
      ctx, n.x, n.y, n.radius,
      n.sides ?? 6,
      n.angle || 0,
      n.color || '#5c5c64',
      n.stroke || '#343444',
      strokeWidth
    );
  }
}

export function drawCustomModelInCanvas(ctx, chassis, cx, cy, radius, hullAngle, turretAngle, fillColor = '#00b2e1', strokeColor = '#0083a8', opts = null) {
  const customModel = getCustomChassisModel(chassis);
  if (!customModel && !chassis?.realTankPhysics) return false;

  const drawOpts = {
    strokeWidth: Math.max(1.5, Math.min(4.2, (radius || 25) * 0.082)),
    ...(opts || {})
  };

  ctx.save();
  if (customModel === 'otherworld_blank') {
    const rtp = chassis?.realTankPhysics || {};
    drawOtherworldBlankChassis(ctx, cx, cy, radius, hullAngle, fillColor, strokeColor, {
      hullLengthScale: rtp.hullLengthScale ?? 1.0,
      hullWidthScale: rtp.hullWidthScale ?? 1.0,
      hideBlankBasePlate: Boolean(rtp.hideBlankBasePlate),
      hideBlankTracks: Boolean(rtp.hideBlankTracks),
      ...drawOpts
    });
  } else if (customModel === 'gustav') {
    drawGustavChassis(ctx, cx, cy, radius, hullAngle, fillColor, strokeColor, { centerVisual: true, ...drawOpts });
  } else if (customModel === 'panzer3') {
    drawPanzer3Chassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 'sherman') {
    drawShermanChassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 't34') {
    drawT34Chassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 'kv1') {
    drawKv1Chassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 'pershing') {
    drawPershingChassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 't28') {
    drawT28Chassis(ctx, cx, cy, radius, hullAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 'is2') {
    drawIs2Chassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 'pz38t') {
    drawPz38tChassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 'bt7') {
    drawBt7Chassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 'm3stuart') {
    drawM3StuartChassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 'crusader') {
    drawCrusaderChassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 'cromwell') {
    drawCromwellChassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 'churchill') {
    drawChurchillChassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 'blackprince') {
    drawBlackPrinceChassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 'hago') {
    drawHaGoChassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 'chiha') {
    drawChiHaChassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 'chinu') {
    drawChiNuChassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 'chiri') {
    drawChiRiChassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 'vickers') {
    drawVickersChassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else if (customModel === 'herrscher') {
    drawHerrscherChassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  } else {
    drawRealTankChassis(ctx, cx, cy, radius, hullAngle, turretAngle, fillColor, strokeColor, drawOpts);
  }
  ctx.restore();
  return true;
}

export function drawTankPreview(ctx, chassisKey, spinAngle, playerFillColor = '#00b2e1', playerStrokeColor = '#0083a8', options = null) {
  const chassis = CONFIG.CHASSIS[chassisKey];
  if (!chassis) return;

  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  ctx.clearRect(0, 0, width, height);

  const customModel = getCustomChassisModel(chassis);
  if (customModel === 'gustav') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const gRadius = Math.max(5.5, halfBox / 2.92);
    ctx.save();
    drawGustavChassis(
      ctx,
      width * 0.5,
      height * 0.5,
      gRadius,
      spinAngle,
      playerFillColor,
      playerStrokeColor,
      {
        centerVisual: true,
        strokeWidth: Math.max(1.15, Math.min(2.2, gRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'panzer3') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const pRadius = Math.max(8, halfBox / 2.25);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawPanzer3Chassis(
      ctx,
      width * 0.5,
      height * 0.5,
      pRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, pRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'sherman') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const sRadius = Math.max(8, halfBox / 2.28);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawShermanChassis(
      ctx,
      width * 0.5,
      height * 0.5,
      sRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, sRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 't34') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const tRadius = Math.max(8, halfBox / 2.38);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawT34Chassis(
      ctx,
      width * 0.5,
      height * 0.5,
      tRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, tRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'kv1') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const kRadius = Math.max(8, halfBox / 2.34);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawKv1Chassis(
      ctx,
      width * 0.5,
      height * 0.5,
      kRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, kRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'pershing') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const pRadius = Math.max(8, halfBox / 2.48);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawPershingChassis(
      ctx,
      width * 0.5,
      height * 0.5,
      pRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, pRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 't28') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const tRadius = Math.max(8, halfBox / 2.68);
    const hullPreviewAngle = spinAngle + Math.PI;
    ctx.save();
    drawT28Chassis(
      ctx,
      width * 0.5,
      height * 0.5,
      tRadius,
      hullPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, tRadius * 0.082))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'is2') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const iRadius = Math.max(8, halfBox / 2.60);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawIs2Chassis(
      ctx,
      width * 0.5,
      height * 0.5,
      iRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, iRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'pz38t') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const pRadius = Math.max(8, halfBox / 2.2);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawPz38tChassis(
      ctx,
      width * 0.5,
      height * 0.5,
      pRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, pRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'bt7') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const bRadius = Math.max(8, halfBox / 2.24);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawBt7Chassis(
      ctx,
      width * 0.5,
      height * 0.5,
      bRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, bRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'm3stuart') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const sRadius = Math.max(8, halfBox / 2.18);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawM3StuartChassis(
      ctx,
      width * 0.5,
      height * 0.5,
      sRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, sRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'crusader') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const cRadius = Math.max(8, halfBox / 2.34);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawCrusaderChassis(
      ctx,
      width * 0.5,
      height * 0.5,
      cRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, cRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'cromwell') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const cRadius = Math.max(8, halfBox / 2.42);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawCromwellChassis(
      ctx,
      width * 0.5,
      height * 0.5,
      cRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, cRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'churchill') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const chRadius = Math.max(8, halfBox / 2.58);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawChurchillChassis(
      ctx,
      width * 0.5,
      height * 0.5,
      chRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, chRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'blackprince') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const bpRadius = Math.max(8, halfBox / 2.86);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawBlackPrinceChassis(
      ctx,
      width * 0.5,
      height * 0.5,
      bpRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, bpRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'hago') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const hRadius = Math.max(8, halfBox / 2.12);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawHaGoChassis(
      ctx,
      width * 0.5,
      height * 0.5,
      hRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, hRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'chiha') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const cRadius = Math.max(8, halfBox / 2.48);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawChiHaChassis(
      ctx,
      width * 0.5,
      height * 0.5,
      cRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, cRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'chinu') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const cRadius = Math.max(8, halfBox / 2.58);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawChiNuChassis(
      ctx,
      width * 0.5,
      height * 0.5,
      cRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, cRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'chiri') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const cRadius = Math.max(8, halfBox / 2.86);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawChiRiChassis(
      ctx,
      width * 0.5,
      height * 0.5,
      cRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, cRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'vickers') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const vRadius = Math.max(8, halfBox / 2.15);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawVickersChassis(
      ctx,
      width * 0.5,
      height * 0.5,
      vRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, vRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (customModel === 'herrscher') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const hRadius = Math.max(8, halfBox / 2.52);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawHerrscherChassis(
      ctx,
      width * 0.5,
      height * 0.5,
      hRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, hRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  if (chassis.realTankPhysics && customModel !== 'otherworld_blank') {
    const halfBox = Math.min(width, height) * 0.5 - 3;
    const rtRadius = Math.max(8, halfBox / 2.25);
    const hullPreviewAngle = Math.PI * 0.65 + spinAngle * 0.45;
    const turretPreviewAngle = (options && options.aimDirect) ? spinAngle : (spinAngle + Math.PI);
    ctx.save();
    drawRealTankChassis(
      ctx,
      width * 0.5,
      height * 0.5,
      rtRadius,
      hullPreviewAngle,
      turretPreviewAngle,
      playerFillColor,
      playerStrokeColor,
      {
        strokeWidth: Math.max(1.25, Math.min(2.4, rtRadius * 0.085))
      }
    );
    ctx.restore();
    return;
  }

  const isBlankOtherworld = customModel === 'otherworld_blank';
  const previewScale = 18 / (CONFIG.PLAYER.radius || 25);
  const bodyMult = chassis.radiusMultiplier || 1.0;
  const radius = 18 * bodyMult;
  const turretScale = previewScale * bodyMult;
  const armorLayers = getOuterArmorLayers(chassis);
  let maxUnitExtent = radius;
  if (isBlankOtherworld) {
    const rtp = chassis.realTankPhysics || {};
    const hL = Math.max(0.65, Number(rtp.hullLengthScale) || 1);
    const hW = Math.max(0.65, Number(rtp.hullWidthScale) || 1);
    maxUnitExtent = Math.max(maxUnitExtent, radius * Math.hypot(1.18 * hL, 0.80 * hW));
  }
  for (let i = 0; i < armorLayers.length; i++) {
    maxUnitExtent = Math.max(maxUnitExtent, radius * (armorLayers[i].radiusMultiplier || 1.55));
  }
  const previewOrbitShields = getAllOrbitShields(chassis);
  for (let i = 0; i < previewOrbitShields.length; i++) {
    const s = previewOrbitShields[i];
    maxUnitExtent = Math.max(maxUnitExtent, radius * ((s.ringRadiusMultiplier ?? 1.88) + (s.nodeRadiusMultiplier ?? 0.50)));
  }
  if (Array.isArray(chassis.customParts) && chassis.customParts.length > 0) {
    for (let i = 0; i < chassis.customParts.length; i++) {
      const p = chassis.customParts[i];
      const px = (p.offsetX || 0) * previewScale;
      const py = (p.offsetY || 0) * previewScale;
      let pr = (p.radius || 15) * previewScale;
      if (Array.isArray(p.vertices) && p.vertices.length >= 3) {
        for (let vi = 0; vi < p.vertices.length; vi++) {
          const d = Math.hypot((Number(p.vertices[vi][0]) || 0) * previewScale, (Number(p.vertices[vi][1]) || 0) * previewScale);
          if (d > pr) pr = d;
        }
      }
      maxUnitExtent = Math.max(maxUnitExtent, Math.hypot(px, py) + pr);
    }
  }
  if (chassis.turrets && chassis.turrets.length > 0) {
    for (let i = 0; i < chassis.turrets.length; i++) {
      const t = chassis.turrets[i];
      const pivX = (t.pivotX || 0) * turretScale;
      const pivY = (t.pivotY || 0) * turretScale;
      const bx = (t.xOffset || 0) * turretScale;
      const mountR = t.isAutoTurret ? (t.mountRadius || 11) : 0;
      const tLen = Math.max((t.barrelXOffset || 0) + (t.length || 48), mountR) * turretScale;
      const tY = Math.abs((t.yOffset || 0) + (t.barrelYOffset || 0)) * turretScale;
      const halfW = Math.max(t.width || 20, t.frontWidth || t.width || 20, mountR * 2) * 0.5 * turretScale;
      maxUnitExtent = Math.max(maxUnitExtent, Math.hypot(pivX, pivY) + Math.hypot(bx + tLen, tY + halfW));
    }
  }
  const halfBox = Math.min(width, height) * 0.5 - 4;
  const hasFillRatio = options && Number.isFinite(options.fillRatio) && options.fillRatio > 0;
  const fitScale = hasFillRatio
    ? (halfBox * options.fillRatio) / Math.max(1, maxUnitExtent)
    : ((maxUnitExtent * 0.75 > halfBox) ? (halfBox / maxUnitExtent) : 0.75);

  const effBodyFill = chassis.customBodyColor || playerFillColor;
  const effBodyStroke = chassis.customBodyStroke || (chassis.customBodyColor ? computeStrokeColor(chassis.customBodyColor) : playerStrokeColor);

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.scale(fitScale, fitScale);

  for (let i = 0; i < previewOrbitShields.length; i++) {
    drawPreviewOrbitShieldRing(ctx, radius, previewOrbitShields[i]);
  }

  for (let i = 0; i < armorLayers.length; i++) {
    const layer = armorLayers[i];
    const outerRadius = radius * (layer.radiusMultiplier || 1.55);
    const innerRadius = layer.innerRadiusMultiplier ? radius * layer.innerRadiusMultiplier : 0;
    const layerAngle = (layer.initialAngle || 0) + spinAngle + spinAngle * ((layer.spinSpeed ?? 2.2) / 4);
    drawPreviewPolygon(
      ctx, 0, 0, outerRadius,
      layer.sides ?? 6,
      layerAngle,
      layer.color || '#343444',
      layer.stroke || '#20202c',
      3,
      innerRadius,
      layer.shape || null
    );
  }

  const blankHullAngle = isBlankOtherworld ? (Math.PI * 0.65 + spinAngle * 0.45) : spinAngle;
  const drawCustomPartPreview = (cp) => {
    drawPreviewCustomPart(ctx, cp, previewScale, spinAngle, effBodyFill, effBodyStroke, 2.6, {
      spinTime: spinAngle,
      hullAngle: blankHullAngle,
      bodyRadius: radius
    });
  };

  const customPartsList = Array.isArray(chassis.customParts) ? chassis.customParts : [];
  const underPreviewParts = customPartsList
    .filter(cp => (cp.layer ?? 1) <= 0)
    .sort((a, b) => (a.layer ?? 0) - (b.layer ?? 0));
  for (let i = 0; i < underPreviewParts.length; i++) {
    drawCustomPartPreview(underPreviewParts[i]);
  }

  const sides = chassis.sides || 0;
  const drawTurret = (turret, rotaryYOffset = null, rotaryDepth = undefined) => {
    ctx.save();
    ctx.rotate(spinAngle);
    if (turret.pivotX || turret.pivotY) {
      ctx.translate((turret.pivotX || 0) * turretScale, (turret.pivotY || 0) * turretScale);
    }
    ctx.rotate(turret.angleOffset || 0);

    const bx = (turret.xOffset || 0) * turretScale;
    const bX = ((turret.xOffset || 0) + (turret.barrelXOffset || 0)) * turretScale;
    const backWidth = turret.width * turretScale;
    const frontWidth = (turret.frontWidth || turret.width) * turretScale;
    const halfBack = backWidth / 2;
    const halfFront = frontWidth / 2;
    const tLen = turret.length * turretScale;
    const baseY = rotaryYOffset !== null ? rotaryYOffset : (turret.yOffset || 0);
    const tY = baseY * turretScale;
    const bY = (baseY + (turret.barrelYOffset || 0)) * turretScale;

    const rawFill = turret.sameColorAsBody ? effBodyFill : (turret.fillColor || '#999999');
    const rawStroke = turret.sameColorAsBody ? effBodyStroke : (turret.strokeColor || '#727272');
    const shaded = (rotaryDepth !== undefined)
      ? getRotaryBarrelColors(rotaryDepth, rawFill, rawStroke)
      : { fill: rawFill, stroke: rawStroke };
    const tFill = shaded.fill;
    const tStroke = shaded.stroke;
    const tStrokeW = turret.strokeWidth !== undefined ? Math.max(1.2, turret.strokeWidth * previewScale) : 2.5;
    ctx.fillStyle = applyCanvasFill(ctx, tFill, bX + tLen * 0.5, bY, Math.max(tLen, backWidth) * 0.5);
    ctx.strokeStyle = applyCanvasStroke(ctx, tFill, tStroke, bX + tLen * 0.5, bY, Math.max(tLen, backWidth) * 0.5);
    ctx.lineWidth = tStrokeW;

    if (!turret.isAutoTurret || ((turret.length || 0) > 0 && (turret.width || 0) > 0)) {
      ctx.beginPath();
      if (Array.isArray(turret.vertices) && turret.vertices.length >= 3) {
        for (let i = 0; i < turret.vertices.length; i++) {
          const vx = bX + (turret.vertices[i][0] ?? turret.vertices[i].x ?? 0) * turretScale;
          const vy = bY + (turret.vertices[i][1] ?? turret.vertices[i].y ?? 0) * turretScale;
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
        drawRotaryDrumSeams(ctx, bX, bY, tLen, halfBack, halfFront, chassis.rotaryBarrel, spinAngle * 3.5, tStroke, tStrokeW);
      }
      ctx.lineJoin = turret.lineJoin || 'round';
      ctx.stroke();
    }

    if (turret.isAutoTurret && !turret.hideMount) {
      const mountR = (turret.mountRadius || 11) * turretScale;
      const mFill = turret.mountSameColorAsBody ? effBodyFill : (turret.mountFillColor || tFill);
      const mStroke = turret.mountSameColorAsBody ? effBodyStroke : (turret.mountStrokeColor || tStroke);
      ctx.beginPath();
      ctx.arc(bx, tY, mountR, 0, Math.PI * 2);
      ctx.fillStyle = applyCanvasFill(ctx, mFill, bx, tY, mountR);
      ctx.fill();
      ctx.lineWidth = tStrokeW;
      ctx.strokeStyle = applyCanvasStroke(ctx, mFill, mStroke, bx, tY, mountR);
      ctx.stroke();
    }

    ctx.restore();
  };

  const previewParts = chassis.rotaryBarrel
    ? getDynamicTankRenderParts(chassis, null, spinAngle * 3.5)
    : getTankRenderParts(chassis);
  const overItems = [];
  previewParts.forEach(part => {
    if (part.type === 'body') {
      if (isBlankOtherworld) {
        const rtp = chassis.realTankPhysics || {};
        drawOtherworldBlankChassis(ctx, 0, 0, radius, blankHullAngle, effBodyFill, effBodyStroke, {
          hullLengthScale: rtp.hullLengthScale ?? 1.0,
          hullWidthScale: rtp.hullWidthScale ?? 1.0,
          hideBlankBasePlate: Boolean(rtp.hideBlankBasePlate),
          hideBlankTracks: Boolean(rtp.hideBlankTracks),
          strokeWidth: Math.max(1.5, Math.min(2.8, radius * 0.11))
        });
      } else {
        const bodyStarRatio = (sides === 3) ? 0.28 : ((sides === 4) ? 0.36 : 0.45);
        const bodyInnerR = (chassis.bodyIsStar && sides >= 3) ? radius * bodyStarRatio : 0;
        drawPreviewPolygon(ctx, 0, 0, radius, sides, spinAngle + (chassis.bodyAngleOffset || 0), effBodyFill, effBodyStroke, 3.5, bodyInnerR);
        if (chassis.bodyEmblem) {
          drawPreviewBodyEmblem(ctx, 0, 0, radius, spinAngle, chassis.bodyEmblem, 3.0, spinAngle);
        }
      }
    } else if ((part.turret?.layer ?? 0) > 0) {
      overItems.push({ kind: 'turret', layer: part.turret.layer ?? 1, part });
    } else {
      drawTurret(part.turret, part.rotaryYOffset ?? null, part.rotaryDepth);
    }
  });

  for (let i = 0; i < customPartsList.length; i++) {
    if ((customPartsList[i].layer ?? 1) > 0) {
      overItems.push({ kind: 'part', layer: customPartsList[i].layer ?? 1, cp: customPartsList[i] });
    }
  }
  overItems.sort((a, b) => (a.layer - b.layer) || (a.kind === b.kind ? 0 : (a.kind === 'turret' ? -1 : 1)));
  for (let i = 0; i < overItems.length; i++) {
    const item = overItems[i];
    if (item.kind === 'turret') drawTurret(item.part.turret, item.part.rotaryYOffset ?? null, item.part.rotaryDepth);
    else drawCustomPartPreview(item.cp);
  }

  for (let i = 0; i < previewOrbitShields.length; i++) {
    const os = previewOrbitShields[i];
    const nodeOffset = spinAngle * ((os.spinSpeed ?? 0.65) / 2.2);
    drawPreviewOrbitShieldNodes(ctx, radius, nodeOffset, os, 2.8);
  }

  ctx.restore();
}

const tankPreviewUrlCache = new Map();
const MAX_TANK_PREVIEW_CACHE = 450;
let _sharedPreviewCanvas = null;
let _sharedPreviewCtx = null;

export function generateTankPreviewDataUrl(chassisKey, color = '#00b2e1', stroke = null, size = 84) {
  const cfg = CONFIG.CHASSIS[chassisKey] || CONFIG.CHASSIS.basic;

  let strokeColor = stroke;
  if (!strokeColor) {
    if (color && typeof color === 'object' && color.isGradient) {
      strokeColor = color.stroke || computeStrokeColor(color);
    } else {
      const lower = typeof color === 'string' ? color.toLowerCase() : '';
      const foundTheme = Object.values(CONFIG.COLOR_THEMES).find(t => t.color && t.color.toLowerCase() === lower);
      strokeColor = (foundTheme && foundTheme.stroke) ? foundTheme.stroke : computeStrokeColor(color);
    }
  }

  const customVer = cfg.customTankDoc?.updatedAt || '';
  const cacheKey = `${chassisKey}|${customVer}|${serializeFillKey(color)}|${strokeColor}|${size}`;
  const cached = tankPreviewUrlCache.get(cacheKey);
  if (cached) return cached;

  const dpr = 2;
  const pixelSize = Math.round(size * dpr);
  const center = pixelSize / 2;
  if (!_sharedPreviewCanvas) {
    _sharedPreviewCanvas = document.createElement('canvas');
    _sharedPreviewCtx = _sharedPreviewCanvas.getContext('2d');
  }
  const canvas = _sharedPreviewCanvas;
  const ctx = _sharedPreviewCtx;
  if (!ctx) return '';
  if (canvas.width !== pixelSize || canvas.height !== pixelSize) {
    canvas.width = pixelSize;
    canvas.height = pixelSize;
  } else {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, pixelSize, pixelSize);
  }

  const baseScale = (76 / 100) * 0.85 * dpr;
  const bodyMult = cfg.radiusMultiplier || 1.0;
  const bodyRadius = 20 * bodyMult * baseScale;
  const turretScale = 0.80 * baseScale * bodyMult;
  const armorLayers = getOuterArmorLayers(cfg);
  let armorRadius = 0;
  for (let i = 0; i < armorLayers.length; i++) {
    armorRadius = Math.max(armorRadius, bodyRadius * (armorLayers[i].radiusMultiplier || 1.6));
  }

  let maxTurretExtent = 0;
  if (cfg.turrets && cfg.turrets.length > 0) {
    for (let i = 0; i < cfg.turrets.length; i++) {
      const t = cfg.turrets[i];
      if (t?.hidden) continue;
      const xOff = (t.xOffset || 0) * turretScale;
      const mountR = t.isAutoTurret ? (t.mountRadius || 11) : 0;
      const tLen = Math.max((t.barrelXOffset || 0) + (t.length || 48), mountR) * turretScale;
      const yOff = Math.abs((t.yOffset || 0) + (t.barrelYOffset || 0)) * turretScale;
      const halfW = Math.max(t.width || 20, t.frontWidth || t.width || 20, mountR * 2) * 0.5 * turretScale;
      const extent = Math.hypot(xOff + tLen, yOff + halfW);
      if (extent > maxTurretExtent) maxTurretExtent = extent;
    }
  }

  const staticBodyFill = (color && typeof color === 'object' && color.isGradient)
    ? { ...color, animated: false }
    : color;

  const customModel = getCustomChassisModel(cfg);
  if (customModel === 'gustav') {
    const gRadius = center * 0.315;
    ctx.save();
    ctx.translate(center, center);
    drawGustavChassis(ctx, 0, 0, gRadius, -Math.PI * 0.34, staticBodyFill, strokeColor, {
      centerVisual: true,
      strokeWidth: Math.max(1.3, 1.9 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'panzer3') {
    const pRadius = center * 0.42;
    ctx.save();
    ctx.translate(center, center);
    drawPanzer3Chassis(ctx, 0, 0, pRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'sherman') {
    const sRadius = center * 0.415;
    ctx.save();
    ctx.translate(center, center);
    drawShermanChassis(ctx, 0, 0, sRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 't34') {
    const tRadius = center * 0.405;
    ctx.save();
    ctx.translate(center, center);
    drawT34Chassis(ctx, 0, 0, tRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'kv1') {
    const kRadius = center * 0.408;
    ctx.save();
    ctx.translate(center, center);
    drawKv1Chassis(ctx, 0, 0, kRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'pershing') {
    const pRadius = center * 0.395;
    ctx.save();
    ctx.translate(center, center);
    drawPershingChassis(ctx, 0, 0, pRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 't28') {
    const tRadius = center * 0.365;
    ctx.save();
    ctx.translate(center, center);
    drawT28Chassis(ctx, 0, 0, tRadius, -Math.PI * 0.34, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'is2') {
    const iRadius = center * 0.375;
    ctx.save();
    ctx.translate(center, center);
    drawIs2Chassis(ctx, 0, 0, iRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'pz38t') {
    const pRadius = center * 0.43;
    ctx.save();
    ctx.translate(center, center);
    drawPz38tChassis(ctx, 0, 0, pRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'bt7') {
    const bRadius = center * 0.42;
    ctx.save();
    ctx.translate(center, center);
    drawBt7Chassis(ctx, 0, 0, bRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'm3stuart') {
    const sRadius = center * 0.43;
    ctx.save();
    ctx.translate(center, center);
    drawM3StuartChassis(ctx, 0, 0, sRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'crusader') {
    const cRadius = center * 0.405;
    ctx.save();
    ctx.translate(center, center);
    drawCrusaderChassis(ctx, 0, 0, cRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'cromwell') {
    const cRadius = center * 0.395;
    ctx.save();
    ctx.translate(center, center);
    drawCromwellChassis(ctx, 0, 0, cRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'churchill') {
    const chRadius = center * 0.375;
    ctx.save();
    ctx.translate(center, center);
    drawChurchillChassis(ctx, 0, 0, chRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'blackprince') {
    const bpRadius = center * 0.345;
    ctx.save();
    ctx.translate(center, center);
    drawBlackPrinceChassis(ctx, 0, 0, bpRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'hago') {
    const hRadius = center * 0.44;
    ctx.save();
    ctx.translate(center, center);
    drawHaGoChassis(ctx, 0, 0, hRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'chiha') {
    const cRadius = center * 0.39;
    ctx.save();
    ctx.translate(center, center);
    drawChiHaChassis(ctx, 0, 0, cRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'chinu') {
    const cRadius = center * 0.375;
    ctx.save();
    ctx.translate(center, center);
    drawChiNuChassis(ctx, 0, 0, cRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'chiri') {
    const cRadius = center * 0.35;
    ctx.save();
    ctx.translate(center, center);
    drawChiRiChassis(ctx, 0, 0, cRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'vickers') {
    const vRadius = center * 0.44;
    ctx.save();
    ctx.translate(center, center);
    drawVickersChassis(ctx, 0, 0, vRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (customModel === 'herrscher') {
    const hRadius = center * 0.37;
    ctx.save();
    ctx.translate(center, center);
    drawHerrscherChassis(ctx, 0, 0, hRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  if (cfg.realTankPhysics && customModel !== 'otherworld_blank') {
    const rtRadius = center * 0.42;
    ctx.save();
    ctx.translate(center, center);
    drawRealTankChassis(ctx, 0, 0, rtRadius, Math.PI * 0.38, Math.PI * 0.56, staticBodyFill, strokeColor, {
      strokeWidth: Math.max(1.5, 2.2 * dpr)
    });
    ctx.restore();
    const dataUrl = canvas.toDataURL('image/png');
    if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
      const oldestKey = tankPreviewUrlCache.keys().next().value;
      if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
    }
    tankPreviewUrlCache.set(cacheKey, dataUrl);
    return dataUrl;
  }

  const isBlankOtherworldStatic = customModel === 'otherworld_blank';
  const staticOrbitShields = getAllOrbitShields(cfg);
  let maxShieldExtent = 0;
  for (let i = 0; i < staticOrbitShields.length; i++) {
    const s = staticOrbitShields[i];
    maxShieldExtent = Math.max(maxShieldExtent, bodyRadius * ((s.ringRadiusMultiplier ?? 1.88) + (s.nodeRadiusMultiplier ?? 0.50)));
  }
  let blankHullExtent = 0;
  if (isBlankOtherworldStatic) {
    const rtp = cfg.realTankPhysics || {};
    blankHullExtent = bodyRadius * Math.hypot(1.18 * (Number(rtp.hullLengthScale) || 1), 0.80 * (Number(rtp.hullWidthScale) || 1));
  }
  const maxExtent = Math.max(
    bodyRadius,
    blankHullExtent,
    armorRadius,
    maxTurretExtent,
    maxShieldExtent
  ) + 5 * dpr;
  const fitScale = maxExtent > (center - 2) ? (center - 2) / maxExtent : 1;

  ctx.save();
  ctx.translate(center, center);
  ctx.scale(fitScale, fitScale);
  ctx.rotate(-Math.PI / 2);

  for (let i = 0; i < staticOrbitShields.length; i++) {
    drawPreviewOrbitShieldRing(ctx, bodyRadius, staticOrbitShields[i]);
  }

  for (let i = 0; i < armorLayers.length; i++) {
    const layer = armorLayers[i];
    const sides = layer.sides ?? 6;
    const r = bodyRadius * (layer.radiusMultiplier || 1.6);
    const innerR = layer.innerRadiusMultiplier ? bodyRadius * layer.innerRadiusMultiplier : 0;
    drawPreviewPolygon(
      ctx,
      0,
      0,
      r,
      sides,
      layer.initialAngle || 0,
      layer.color || '#343444',
      layer.stroke || '#20202c',
      3.5 * dpr,
      innerR,
      layer.shape || null
    );
  }

  const drawPreviewTurret = (t, rotaryYOffset = null, rotaryDepth = undefined) => {
    const angle = t.angleOffset || 0;
    const tLen = (t.length || 48) * turretScale;
    const tWidth = (t.width || 20) * turretScale;
    const tFront = (t.frontWidth || t.width || 20) * turretScale;
    const xOff = (t.xOffset || 0) * turretScale;
    const bX = ((t.xOffset || 0) + (t.barrelXOffset || 0)) * turretScale;
    const baseY = rotaryYOffset !== null ? rotaryYOffset : (t.yOffset || 0);
    const yOff = baseY * turretScale;
    const bY = (baseY + (t.barrelYOffset || 0)) * turretScale;

    const effStaticFill = cfg.customBodyColor || staticBodyFill;
    const effStaticStroke = cfg.customBodyStroke || (cfg.customBodyColor ? computeStrokeColor(cfg.customBodyColor) : strokeColor);

    const rawFill = t.sameColorAsBody ? effStaticFill : (t.fillColor || '#999999');
    const rawStroke = t.sameColorAsBody ? effStaticStroke : (t.strokeColor || '#555555');
    const shaded = (rotaryDepth !== undefined)
      ? getRotaryBarrelColors(rotaryDepth, rawFill, rawStroke)
      : { fill: rawFill, stroke: rawStroke };
    const tFill = shaded.fill;
    const tStroke = shaded.stroke;
    const tStrokeW = (t.strokeWidth !== undefined ? 2.5 * (t.strokeWidth / 3.5) : 2.5) * dpr;

    ctx.save();
    if (t.pivotX || t.pivotY) {
      ctx.translate((t.pivotX || 0) * turretScale, (t.pivotY || 0) * turretScale);
    }
    ctx.rotate(angle);
    ctx.fillStyle = applyCanvasFill(ctx, tFill, bX + tLen * 0.5, bY, Math.max(tLen, tWidth) * 0.5);
    ctx.strokeStyle = applyCanvasStroke(ctx, tFill, tStroke, bX + tLen * 0.5, bY, Math.max(tLen, tWidth) * 0.5);
    ctx.lineWidth = tStrokeW;
    ctx.lineJoin = t.lineJoin || 'round';

    if (!t.isAutoTurret || ((t.length || 0) > 0 && (t.width || 0) > 0)) {
      ctx.beginPath();
      if (Array.isArray(t.vertices) && t.vertices.length >= 3) {
        for (let i = 0; i < t.vertices.length; i++) {
          const vx = bX + (t.vertices[i][0] ?? t.vertices[i].x ?? 0) * turretScale;
          const vy = bY + (t.vertices[i][1] ?? t.vertices[i].y ?? 0) * turretScale;
          if (i === 0) ctx.moveTo(vx, vy);
          else ctx.lineTo(vx, vy);
        }
      } else {
        ctx.moveTo(bX, bY - tWidth / 2);
        ctx.lineTo(bX + tLen, bY - tFront / 2);
        ctx.lineTo(bX + tLen, bY + tFront / 2);
        ctx.lineTo(bX, bY + tWidth / 2);
      }
      ctx.closePath();
      ctx.fill();
      if (t.rotaryDrum && cfg.rotaryBarrel && !Array.isArray(t.vertices)) {
        drawRotaryDrumSeams(ctx, bX, bY, tLen, tWidth / 2, tFront / 2, cfg.rotaryBarrel, 0, tStroke, tStrokeW);
      }
      ctx.stroke();
    }

    if (t.isAutoTurret && !t.hideMount) {
      const mountR = (t.mountRadius || 11) * turretScale;
      const mFill = t.mountSameColorAsBody ? (cfg.customBodyColor || staticBodyFill) : (t.mountFillColor || tFill);
      const mStroke = t.mountSameColorAsBody ? (cfg.customBodyStroke || strokeColor) : (t.mountStrokeColor || tStroke);
      ctx.beginPath();
      ctx.arc(xOff, yOff, mountR, 0, Math.PI * 2);
      ctx.fillStyle = applyCanvasFill(ctx, mFill, xOff, yOff, mountR);
      ctx.fill();
      ctx.lineWidth = tStrokeW;
      ctx.strokeStyle = applyCanvasStroke(ctx, mFill, mStroke, xOff, yOff, mountR);
      ctx.stroke();
    }
    ctx.restore();
  };

  const effStaticBodyFill = cfg.customBodyColor || staticBodyFill;
  const effStaticBodyStroke = cfg.customBodyStroke || (cfg.customBodyColor ? computeStrokeColor(cfg.customBodyColor) : strokeColor);
  const drawStaticCustomPart = (cp) => {
    drawPreviewCustomPart(ctx, cp, turretScale, 0, effStaticBodyFill, effStaticBodyStroke, 2.6 * dpr, {
      spinTime: 0,
      hullAngle: 0,
      bodyRadius
    });
  };

  const staticCustomParts = Array.isArray(cfg.customParts) ? cfg.customParts : [];
  for (let i = 0; i < staticCustomParts.length; i++) {
    if ((staticCustomParts[i].layer ?? 1) <= 0) drawStaticCustomPart(staticCustomParts[i]);
  }

  const staticParts = cfg.rotaryBarrel
    ? getDynamicTankRenderParts(cfg, null, 0.45)
    : getTankRenderParts(cfg);
  const staticOverItems = [];
  staticParts.forEach(part => {
    if (part.type === 'body') {
      if (isBlankOtherworldStatic) {
        const rtp = cfg.realTankPhysics || {};
        drawOtherworldBlankChassis(ctx, 0, 0, bodyRadius, 0, effStaticBodyFill, effStaticBodyStroke, {
          hullLengthScale: rtp.hullLengthScale ?? 1.0,
          hullWidthScale: rtp.hullWidthScale ?? 1.0,
          hideBlankBasePlate: Boolean(rtp.hideBlankBasePlate),
          hideBlankTracks: Boolean(rtp.hideBlankTracks),
          strokeWidth: Math.max(1.6, 2.4 * dpr)
        });
      } else {
        const staticStarRatio = (cfg.sides === 3) ? 0.28 : ((cfg.sides === 4) ? 0.36 : 0.45);
        const staticBodyInnerR = (cfg.bodyIsStar && (cfg.sides || 0) >= 3) ? bodyRadius * staticStarRatio : 0;
        drawPreviewPolygon(
          ctx,
          0,
          0,
          bodyRadius,
          cfg.sides || 0,
          cfg.bodyAngleOffset || 0,
          effStaticBodyFill,
          effStaticBodyStroke,
          3 * dpr,
          staticBodyInnerR
        );
        if (cfg.bodyEmblem) {
          drawPreviewBodyEmblem(ctx, 0, 0, bodyRadius, 0, cfg.bodyEmblem, 2.6 * dpr);
        }
      }
    } else if ((part.turret?.layer ?? 0) > 0) {
      staticOverItems.push({ kind: 'turret', layer: part.turret.layer ?? 1, part });
    } else {
      drawPreviewTurret(part.turret, part.rotaryYOffset ?? null, part.rotaryDepth);
    }
  });

  for (let i = 0; i < staticCustomParts.length; i++) {
    if ((staticCustomParts[i].layer ?? 1) > 0) {
      staticOverItems.push({ kind: 'part', layer: staticCustomParts[i].layer ?? 1, cp: staticCustomParts[i] });
    }
  }
  staticOverItems.sort((a, b) => (a.layer - b.layer) || (a.kind === b.kind ? 0 : (a.kind === 'turret' ? -1 : 1)));
  for (let i = 0; i < staticOverItems.length; i++) {
    const item = staticOverItems[i];
    if (item.kind === 'turret') drawPreviewTurret(item.part.turret, item.part.rotaryYOffset ?? null, item.part.rotaryDepth);
    else drawStaticCustomPart(item.cp);
  }

  for (let i = 0; i < staticOrbitShields.length; i++) {
    drawPreviewOrbitShieldNodes(ctx, bodyRadius, Math.PI / 2, staticOrbitShields[i], 2.8 * dpr);
  }

  ctx.restore();

  const dataUrl = canvas.toDataURL('image/png');
  if (tankPreviewUrlCache.size >= MAX_TANK_PREVIEW_CACHE) {
    const oldestKey = tankPreviewUrlCache.keys().next().value;
    if (oldestKey !== undefined) tankPreviewUrlCache.delete(oldestKey);
  }
  tankPreviewUrlCache.set(cacheKey, dataUrl);
  return dataUrl;
}

function shadeHexForSvg(hex, delta) {
  if (typeof hex !== 'string' || !hex.startsWith('#') || hex.length !== 7) return hex;
  const num = parseInt(hex.slice(1), 16);
  if (!Number.isFinite(num)) return hex;
  const ch = (v) => {
    const out = delta < 0
      ? Math.round(v * (1 + delta))
      : Math.round(v + (255 - v) * delta);
    return Math.max(0, Math.min(255, out));
  };
  const r = ch((num >> 16) & 255);
  const g = ch((num >> 8) & 255);
  const b = ch(num & 255);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}

function buildCustomModelSvgExtra(color, stroke, gradSpan = 36, turretLighten = 0.06) {
  const isGrad = Boolean(color && typeof color === 'object' && color.isGradient && Array.isArray(color.colors) && color.colors.length > 0);
  const animateSpin = !isReducedMotionActive();
  if (!isGrad) {
    return {
      animateSpin,
      withShadow: true,
      turretLighten
    };
  }

  const uid = nextTankSvgGradId++;
  const cols = color.colors;
  const stops = Array.isArray(color.stops) && color.stops.length === cols.length
    ? color.stops
    : cols.map((_, i) => i / Math.max(1, cols.length - 1));
  const resolvedStroke = stroke || color.stroke || computeStrokeColor(cols[0]);
  const useCustomSolidStroke = Boolean(color.hasCustomStroke && resolvedStroke);
  const shouldAnimateGrad = cols.length > 1 && color.animated !== false && animateSpin;
  const animatedStops = shouldAnimateGrad ? getAnimatedSvgGradientStops(cols) : null;

  const diag = gradSpan * Math.SQRT1_2;
  const gx1 = (-diag).toFixed(2);
  const gy1 = (-diag).toFixed(2);
  const gx2 = (diag).toFixed(2);
  const gy2 = (diag).toFixed(2);

  let axisAnim = '';
  if (animatedStops) {
    const swayAngles = [0, 0.18, 0.26, 0.18, 0, -0.18, -0.26, -0.18, 0];
    const x1Vals = [];
    const y1Vals = [];
    const x2Vals = [];
    const y2Vals = [];
    for (let k = 0; k < swayAngles.length; k++) {
      const theta = Math.PI * 0.25 + swayAngles[k];
      const dx = gradSpan * Math.cos(theta);
      const dy = gradSpan * Math.sin(theta);
      x1Vals.push((-dx).toFixed(2));
      y1Vals.push((-dy).toFixed(2));
      x2Vals.push((dx).toFixed(2));
      y2Vals.push((dy).toFixed(2));
    }
    axisAnim = [
      `<animate attributeName="x1" values="${x1Vals.join(';')}" dur="14.96s" repeatCount="indefinite"/>`,
      `<animate attributeName="y1" values="${y1Vals.join(';')}" dur="14.96s" repeatCount="indefinite"/>`,
      `<animate attributeName="x2" values="${x2Vals.join(';')}" dur="14.96s" repeatCount="indefinite"/>`,
      `<animate attributeName="y2" values="${y2Vals.join(';')}" dur="14.96s" repeatCount="indefinite"/>`
    ].join('');
  }

  const staticStops = animatedStops ? null : getStaticSvgGradientStops(cols, stops);
  const makeGradTag = (id, shadeDelta = 0, useStroke = false) => {
    let stopsMarkup = '';
    if (animatedStops) {
      stopsMarkup = animatedStops.map(s => {
        if (useStroke) {
          return `<stop offset="${s.offsetPct}%" stop-color="${s.initialStroke}"><animate attributeName="stop-color" values="${s.strokeValues}" dur="9s" repeatCount="indefinite"/></stop>`;
        }
        const initial = shadeDelta === 0 ? s.initialFill : shadeHexForSvg(s.initialFill, shadeDelta);
        const values = shadeDelta === 0
          ? s.fillValues
          : s.fillValues.split(';').map(h => shadeHexForSvg(h, shadeDelta)).join(';');
        return `<stop offset="${s.offsetPct}%" stop-color="${initial}"><animate attributeName="stop-color" values="${values}" dur="9s" repeatCount="indefinite"/></stop>`;
      }).join('');
    } else if (staticStops) {
      stopsMarkup = staticStops.map(s => {
        const hex = useStroke
          ? s.strokeHex
          : (shadeDelta === 0 ? s.fillHex : shadeHexForSvg(s.fillHex, shadeDelta));
        return `<stop offset="${s.offsetPct}%" stop-color="${hex}"/>`;
      }).join('');
    } else {
      stopsMarkup = cols.map((c, i) => {
        const hex = useStroke
          ? computeStrokeColor(c)
          : (shadeDelta === 0 ? c : shadeHexForSvg(c, shadeDelta));
        return `<stop offset="${Math.round((Number(stops[i]) || 0) * 100)}%" stop-color="${hex}"/>`;
      }).join('');
    }
    return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${gx1}" y1="${gy1}" x2="${gx2}" y2="${gy2}">${axisAnim}${stopsMarkup}</linearGradient>`;
  };

  const baseId = `tankGrad_${uid}`;
  const midId = `tankGradMid_${uid}`;
  const darkId = `tankGradDark_${uid}`;
  const lightId = `tankGradLight_${uid}`;
  const roofId = `tankGradRoof_${uid}`;
  const strokeId = `tankGradStroke_${uid}`;

  const includeStrokeGrad = cols.length > 1 && !useCustomSolidStroke;
  const defsList = [
    makeGradTag(baseId, 0, false),
    makeGradTag(midId, -0.09, false),
    makeGradTag(darkId, -0.16, false),
    makeGradTag(lightId, 0.14, false),
    makeGradTag(roofId, turretLighten, false)
  ];
  if (includeStrokeGrad) {
    defsList.push(makeGradTag(strokeId, 0, true));
  }

  return {
    gradDef: `<defs>${defsList.join('')}</defs>`,
    fillAttr: `url(#${baseId})`,
    hullMidAttr: `url(#${midId})`,
    hullDarkAttr: `url(#${darkId})`,
    hullLightAttr: `url(#${lightId})`,
    turretRoofAttr: `url(#${roofId})`,
    strokeAttr: includeStrokeGrad ? `url(#${strokeId})` : resolvedStroke,
    turretLighten,
    animateSpin,
    withShadow: true
  };
}

export function generateTankSvg(chassisKey, color = '#00b2e1', stroke = null, size = 110) {
  const cfg = CONFIG.CHASSIS[chassisKey] || CONFIG.CHASSIS.basic;
  const customModel = getCustomChassisModel(cfg);
  const isBlankOtherworldSvg = customModel === 'otherworld_blank';
  if (customModel && !isBlankOtherworldSvg) {
    const resolvedFill = (color && typeof color === 'object' && color.isGradient && Array.isArray(color.colors) && color.colors[0])
      ? color.colors[0]
      : (typeof color === 'string' ? color : '#00b2e1');
    const resolvedStroke = stroke || computeStrokeColor(resolvedFill);
    const spanByModel = {
      gustav: 38,
      herrscher: 40,
      tiger: 38,
      vickers: 35,
      panzer3: 36,
      pz38t: 35,
      bt7: 36,
      m3stuart: 35,
      crusader: 36,
      cromwell: 37,
      churchill: 38,
      blackprince: 40,
      hago: 35,
      chiha: 35,
      chinu: 37,
      chiri: 40,
      sherman: 36,
      t34: 37,
      kv1: 37,
      pershing: 38,
      t28: 40,
      is2: 40
    };
    const roofLighten = (customModel === 'pz38t' || customModel === 'herrscher' || customModel === 'bt7' || customModel === 'm3stuart' || customModel === 'crusader' || customModel === 'cromwell' || customModel === 'churchill' || customModel === 'blackprince' || customModel === 'hago' || customModel === 'chiha' || customModel === 'chinu' || customModel === 'chiri' || customModel === 'sherman' || customModel === 't34' || customModel === 'kv1' || customModel === 'pershing' || customModel === 't28' || customModel === 'is2') ? 0.06 : 0.05;
    const extra = buildCustomModelSvgExtra(color, resolvedStroke, spanByModel[customModel] || 36, roofLighten);
    if (customModel === 'gustav') {
      return buildGustavSvg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'panzer3') {
      return buildPanzer3Svg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'sherman') {
      return buildShermanSvg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 't34') {
      return buildT34Svg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'kv1') {
      return buildKv1Svg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'pershing') {
      return buildPershingSvg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 't28') {
      return buildT28Svg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'is2') {
      return buildIs2Svg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'pz38t') {
      return buildPz38tSvg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'bt7') {
      return buildBt7Svg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'm3stuart') {
      return buildM3StuartSvg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'crusader') {
      return buildCrusaderSvg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'cromwell') {
      return buildCromwellSvg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'churchill') {
      return buildChurchillSvg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'blackprince') {
      return buildBlackPrinceSvg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'hago') {
      return buildHaGoSvg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'chiha') {
      return buildChiHaSvg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'chinu') {
      return buildChiNuSvg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'chiri') {
      return buildChiRiSvg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'vickers') {
      return buildVickersSvg(resolvedFill, resolvedStroke, size, extra);
    }
    if (customModel === 'herrscher') {
      return buildHerrscherSvg(resolvedFill, resolvedStroke, size, extra);
    }
    return buildRealTankSvg(resolvedFill, resolvedStroke, size, extra);
  }
  const center = size / 2;
  const baseScale = (size / 100) * 0.85;
  const bodyMult = cfg.radiusMultiplier || 1.0;
  const rawBodyRadius = 20 * bodyMult * baseScale;
  const rawTurretScale = 0.80 * baseScale * bodyMult;
  const armorLayers = getOuterArmorLayers(cfg);
  let maxExtent = rawBodyRadius;
  if (isBlankOtherworldSvg) {
    const rtp = cfg.realTankPhysics || {};
    maxExtent = Math.max(maxExtent, rawBodyRadius * Math.hypot(1.18 * (Number(rtp.hullLengthScale) || 1), 0.80 * (Number(rtp.hullWidthScale) || 1)));
  }
  for (let i = 0; i < armorLayers.length; i++) {
    maxExtent = Math.max(maxExtent, rawBodyRadius * (armorLayers[i].radiusMultiplier || 1.6));
  }
  const svgOrbitShields = getAllOrbitShields(cfg);
  for (let i = 0; i < svgOrbitShields.length; i++) {
    const s = svgOrbitShields[i];
    maxExtent = Math.max(maxExtent, rawBodyRadius * ((s.ringRadiusMultiplier ?? 1.88) + (s.nodeRadiusMultiplier ?? 0.50)));
  }
  if (Array.isArray(cfg.customParts) && cfg.customParts.length > 0) {
    for (let i = 0; i < cfg.customParts.length; i++) {
      const p = cfg.customParts[i];
      const partScale = rawTurretScale / bodyMult;
      const px = (p.offsetX || 0) * partScale;
      const py = (p.offsetY || 0) * partScale;
      let pr = (p.radius || 15) * partScale;
      if (Array.isArray(p.vertices) && p.vertices.length >= 3) {
        for (let vi = 0; vi < p.vertices.length; vi++) {
          const d = Math.hypot((Number(p.vertices[vi][0]) || 0) * partScale, (Number(p.vertices[vi][1]) || 0) * partScale);
          if (d > pr) pr = d;
        }
      }
      maxExtent = Math.max(maxExtent, Math.hypot(px, py) + pr);
    }
  }
  if (cfg.turrets && cfg.turrets.length > 0) {
    for (let i = 0; i < cfg.turrets.length; i++) {
      const t = cfg.turrets[i];
      if (t?.hidden) continue;
      const xOff = (t.xOffset || 0) * rawTurretScale;
      const mountR = t.isAutoTurret ? (t.mountRadius || 11) : 0;
      const tLen = Math.max((t.barrelXOffset || 0) + (t.length || 48), mountR) * rawTurretScale;
      const yOff = Math.abs((t.yOffset || 0) + (t.barrelYOffset || 0)) * rawTurretScale;
      const halfW = Math.max(t.width || 20, t.frontWidth || t.width || 20, mountR * 2) * 0.5 * rawTurretScale;
      maxExtent = Math.max(maxExtent, Math.hypot(xOff + tLen, yOff + halfW));
    }
  }
  const maxAllowed = Math.max(16, center - 4);
  const fitScale = (maxExtent + 2 > maxAllowed) ? (maxAllowed / (maxExtent + 2)) : 1.0;
  const scale = baseScale * fitScale;
  const bodyRadius = 20 * bodyMult * scale;
  const turretScale = 0.80 * scale * bodyMult;
  const svgStroke = Math.max(1.4, Math.round(3 * fitScale * 10) / 10);
  const turretStroke = Math.max(1.2, Math.round(2.5 * fitScale * 10) / 10);
  const baseAngle = -90;

  const isGrad = Boolean(color && typeof color === 'object' && color.isGradient && Array.isArray(color.colors) && color.colors.length > 0);
  let fillColorAttr = color || '#00b2e1';
  let strokeColor = stroke;
  let strokeColorAttr = stroke;
  let gradDef = '';
  if (isGrad) {
    const uid = nextTankSvgGradId++;
    const gradId = `tankGrad_${uid}`;
    const strokeGradId = `tankGradStroke_${uid}`;
    const cols = color.colors;
    const stops = Array.isArray(color.stops) && color.stops.length === cols.length
      ? color.stops
      : cols.map((_, i) => i / Math.max(1, cols.length - 1));
    fillColorAttr = `url(#${gradId})`;
    if (!strokeColor && color.stroke) strokeColor = color.stroke;
    const useCustomSolidStroke = Boolean(color.hasCustomStroke && strokeColor);
    const shouldAnimateGrad = cols.length > 1 && color.animated !== false && !isReducedMotionActive();
    const animatedStops = shouldAnimateGrad ? getAnimatedSvgGradientStops(cols) : null;
    const gradSpan = Math.max(4, bodyRadius * 1.12);
    const diag = gradSpan * Math.SQRT1_2;
    const gx1 = (center - diag).toFixed(2);
    const gy1 = (center - diag).toFixed(2);
    const gx2 = (center + diag).toFixed(2);
    const gy2 = (center + diag).toFixed(2);
    if (animatedStops) {
      const swayAngles = [0, 0.18, 0.26, 0.18, 0, -0.18, -0.26, -0.18, 0];
      const x1Vals = [];
      const y1Vals = [];
      const x2Vals = [];
      const y2Vals = [];
      for (let k = 0; k < swayAngles.length; k++) {
        const theta = Math.PI * 0.25 + swayAngles[k];
        const dx = gradSpan * Math.cos(theta);
        const dy = gradSpan * Math.sin(theta);
        x1Vals.push((center - dx).toFixed(2));
        y1Vals.push((center - dy).toFixed(2));
        x2Vals.push((center + dx).toFixed(2));
        y2Vals.push((center + dy).toFixed(2));
      }
      const axisAnim = [
        `<animate attributeName="x1" values="${x1Vals.join(';')}" dur="14.96s" repeatCount="indefinite"/>`,
        `<animate attributeName="y1" values="${y1Vals.join(';')}" dur="14.96s" repeatCount="indefinite"/>`,
        `<animate attributeName="x2" values="${x2Vals.join(';')}" dur="14.96s" repeatCount="indefinite"/>`,
        `<animate attributeName="y2" values="${y2Vals.join(';')}" dur="14.96s" repeatCount="indefinite"/>`
      ].join('');
      const fillStopsMarkup = animatedStops.map(s =>
        `<stop offset="${s.offsetPct}%" stop-color="${s.initialFill}"><animate attributeName="stop-color" values="${s.fillValues}" dur="9s" repeatCount="indefinite"/></stop>`
      ).join('');
      if (useCustomSolidStroke) {
        strokeColorAttr = strokeColor;
        gradDef = `<defs><linearGradient id="${gradId}" gradientUnits="userSpaceOnUse" x1="${gx1}" y1="${gy1}" x2="${gx2}" y2="${gy2}">${axisAnim}${fillStopsMarkup}</linearGradient></defs>`;
      } else {
        const strokeStopsMarkup = animatedStops.map(s =>
          `<stop offset="${s.offsetPct}%" stop-color="${s.initialStroke}"><animate attributeName="stop-color" values="${s.strokeValues}" dur="9s" repeatCount="indefinite"/></stop>`
        ).join('');
        strokeColorAttr = `url(#${strokeGradId})`;
        gradDef = `<defs><linearGradient id="${gradId}" gradientUnits="userSpaceOnUse" x1="${gx1}" y1="${gy1}" x2="${gx2}" y2="${gy2}">${axisAnim}${fillStopsMarkup}</linearGradient><linearGradient id="${strokeGradId}" gradientUnits="userSpaceOnUse" x1="${gx1}" y1="${gy1}" x2="${gx2}" y2="${gy2}">${axisAnim}${strokeStopsMarkup}</linearGradient></defs>`;
      }
    } else {
      const staticStops = getStaticSvgGradientStops(cols, stops);
      const fillStopsMarkup = staticStops
        ? staticStops.map(s => `<stop offset="${s.offsetPct}%" stop-color="${s.fillHex}"/>`).join('')
        : cols.map((c, i) => `<stop offset="${Math.round((Number(stops[i]) || 0) * 100)}%" stop-color="${c}"/>`).join('');
      if (cols.length > 1 && !useCustomSolidStroke) {
        const strokeStopsMarkup = staticStops
          ? staticStops.map(s => `<stop offset="${s.offsetPct}%" stop-color="${s.strokeHex}"/>`).join('')
          : cols.map((c, i) => `<stop offset="${Math.round((Number(stops[i]) || 0) * 100)}%" stop-color="${computeStrokeColor(c)}"/>`).join('');
        strokeColorAttr = `url(#${strokeGradId})`;
        gradDef = `<defs><linearGradient id="${gradId}" gradientUnits="userSpaceOnUse" x1="${gx1}" y1="${gy1}" x2="${gx2}" y2="${gy2}">${fillStopsMarkup}</linearGradient><linearGradient id="${strokeGradId}" gradientUnits="userSpaceOnUse" x1="${gx1}" y1="${gy1}" x2="${gx2}" y2="${gy2}">${strokeStopsMarkup}</linearGradient></defs>`;
      } else {
        if (useCustomSolidStroke) strokeColorAttr = strokeColor;
        gradDef = `<defs><linearGradient id="${gradId}" gradientUnits="userSpaceOnUse" x1="${gx1}" y1="${gy1}" x2="${gx2}" y2="${gy2}">${fillStopsMarkup}</linearGradient></defs>`;
      }
    }
  }
  if (!strokeColor) {
    const lower = typeof color === 'string' ? color.toLowerCase() : '';
    const foundTheme = Object.values(CONFIG.COLOR_THEMES).find(t => t.color && t.color.toLowerCase() === lower);
    strokeColor = (foundTheme && foundTheme.stroke) ? foundTheme.stroke : computeStrokeColor(color);
  }
  if (!strokeColorAttr) {
    strokeColorAttr = strokeColor;
  }
  const armorSvg = armorLayers.map(layer => {
    const sides = layer.sides ?? 6;
    const r = bodyRadius * (layer.radiusMultiplier || 1.6);
    const innerR = layer.innerRadiusMultiplier ? bodyRadius * layer.innerRadiusMultiplier : 0;
    const initA = layer.initialAngle || 0;
    const fill = layer.color || '#343444';
    const stk = layer.stroke || '#20202c';
    let poly;
    if (sides === 0) {
      poly = `<circle cx="${center}" cy="${center}" r="${r}" fill="${fill}" stroke="${stk}" stroke-width="${svgStroke}"/>`;
    } else if (layer.shape === 'concaveStar' && innerR > 0) {
      const step = (2 * Math.PI) / sides;
      const cRad = 2 * innerR - r * Math.cos(step * 0.5);
      const segs = [];
      for (let i = 0; i < sides; i++) {
        const a0 = initA + i * step;
        const aMid = a0 + step * 0.5;
        const a1 = initA + ((i + 1) % sides) * step;
        if (i === 0) segs.push(`M ${(center + r * Math.cos(a0)).toFixed(2)} ${(center + r * Math.sin(a0)).toFixed(2)}`);
        segs.push(`Q ${(center + cRad * Math.cos(aMid)).toFixed(2)} ${(center + cRad * Math.sin(aMid)).toFixed(2)} ${(center + r * Math.cos(a1)).toFixed(2)} ${(center + r * Math.sin(a1)).toFixed(2)}`);
      }
      poly = `<path d="${segs.join(' ')} Z" fill="${fill}" stroke="${stk}" stroke-width="${svgStroke}" stroke-linejoin="round"/>`;
    } else if ((layer.shape === 'tire' || layer.shape === 'lobed') && innerR > 0) {
      const step = (2 * Math.PI) / sides;
      const rShoulder = r * 0.992;
      const rCrown = r * 1.008;
      const rValley = innerR * 0.995;
      const segs = [];
      for (let i = 0; i < sides; i++) {
        const aMid = initA + i * step;
        const aBaseL = aMid - 0.34 * step;
        const aTopL = aMid - 0.24 * step;
        const aTopR = aMid + 0.24 * step;
        const aBaseR = aMid + 0.34 * step;
        const aValley = aMid + 0.50 * step;
        const aBaseNext = aMid + 0.66 * step;
        if (i === 0) segs.push(`M ${(center + innerR * Math.cos(aBaseL)).toFixed(2)} ${(center + innerR * Math.sin(aBaseL)).toFixed(2)}`);
        segs.push(`L ${(center + rShoulder * Math.cos(aTopL)).toFixed(2)} ${(center + rShoulder * Math.sin(aTopL)).toFixed(2)}`);
        segs.push(`Q ${(center + rCrown * Math.cos(aMid)).toFixed(2)} ${(center + rCrown * Math.sin(aMid)).toFixed(2)} ${(center + rShoulder * Math.cos(aTopR)).toFixed(2)} ${(center + rShoulder * Math.sin(aTopR)).toFixed(2)}`);
        segs.push(`L ${(center + innerR * Math.cos(aBaseR)).toFixed(2)} ${(center + innerR * Math.sin(aBaseR)).toFixed(2)}`);
        segs.push(`Q ${(center + rValley * Math.cos(aValley)).toFixed(2)} ${(center + rValley * Math.sin(aValley)).toFixed(2)} ${(center + innerR * Math.cos(aBaseNext)).toFixed(2)} ${(center + innerR * Math.sin(aBaseNext)).toFixed(2)}`);
      }
      poly = `<path d="${segs.join(' ')} Z" fill="${fill}" stroke="${stk}" stroke-width="${svgStroke}" stroke-linejoin="round"/>`;
    } else {
      const pts = [];
      if (innerR > 0) {
        const totalPoints = sides * 2;
        const step = (2 * Math.PI) / totalPoints;
        for (let i = 0; i < totalPoints; i++) {
          const a = initA + i * step;
          const rad = i % 2 === 0 ? r : innerR;
          pts.push(`${center + rad * Math.cos(a)},${center + rad * Math.sin(a)}`);
        }
      } else {
        for (let i = 0; i < sides; i++) {
          const a = initA + (i * 2 * Math.PI) / sides;
          pts.push(`${center + r * Math.cos(a)},${center + r * Math.sin(a)}`);
        }
      }
      poly = `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stk}" stroke-width="${svgStroke}" stroke-linejoin="round"/>`;
    }
    if (layer.spinSpeed && layer.spinSpeed < 0) {
      return `<g><animateTransform attributeName="transform" type="rotate" from="0 ${center} ${center}" to="-540 ${center} ${center}" dur="14s" repeatCount="indefinite"/>${poly}</g>`;
    }
    return poly;
  }).join('');

  let bodySvg = '';
  if (isBlankOtherworldSvg) {
    const rtp = cfg.realTankPhysics || {};
    bodySvg = buildOtherworldBlankHullSvgMarkup(center, center, bodyRadius, fillColorAttr, strokeColorAttr, svgStroke, {
      hullLengthScale: rtp.hullLengthScale ?? 1.0,
      hullWidthScale: rtp.hullWidthScale ?? 1.0,
      hideBlankBasePlate: Boolean(rtp.hideBlankBasePlate),
      hideBlankTracks: Boolean(rtp.hideBlankTracks),
      hullAngleDeg: baseAngle
    });
  } else if (cfg.sides && cfg.sides >= 3 && cfg.bodyIsStar) {
    const pts = [];
    const svgStarRatio = (cfg.sides === 3) ? 0.28 : ((cfg.sides === 4) ? 0.36 : 0.45);
    const innerR = bodyRadius * svgStarRatio;
    const totalPts = cfg.sides * 2;
    for (let i = 0; i < totalPts; i++) {
      const a = (baseAngle * (Math.PI / 180)) + (cfg.bodyAngleOffset || 0) + ((i * Math.PI) / cfg.sides);
      const rr = i % 2 === 0 ? bodyRadius : innerR;
      pts.push(`${center + rr * Math.cos(a)},${center + rr * Math.sin(a)}`);
    }
    bodySvg = `<polygon points="${pts.join(' ')}" fill="${fillColorAttr}" stroke="${strokeColorAttr}" stroke-width="${svgStroke}" stroke-linejoin="round"/>`;
  } else if (cfg.sides && cfg.sides > 0) {
    const pts = [];
    for (let i = 0; i < cfg.sides; i++) {
      const a = (baseAngle * (Math.PI / 180)) + (cfg.bodyAngleOffset || 0) + ((i * 2 * Math.PI) / cfg.sides);
      pts.push(`${center + bodyRadius * Math.cos(a)},${center + bodyRadius * Math.sin(a)}`);
    }
    bodySvg = `<polygon points="${pts.join(' ')}" fill="${fillColorAttr}" stroke="${strokeColorAttr}" stroke-width="${svgStroke}" stroke-linejoin="round"/>`;
  } else {
    bodySvg = `<circle cx="${center}" cy="${center}" r="${bodyRadius}" fill="${fillColorAttr}" stroke="${strokeColorAttr}" stroke-width="${svgStroke}"/>`;
  }

  if (cfg.bodyEmblem && !isBlankOtherworldSvg) {
    bodySvg += buildBodyEmblemSvg(cfg.bodyEmblem, center, bodyRadius, baseAngle, Math.max(1.2, svgStroke * 0.85));
  }

  const svgParts = cfg.rotaryBarrel
    ? getDynamicTankRenderParts(cfg, null, 0.45)
    : getTankRenderParts(cfg);
  const orderedSvg = svgParts.map(part => {
    if (part.type === 'body') return bodySvg;
    const t = part.turret;
    const angle = baseAngle + (((t.angleOffset || 0) * 180) / Math.PI);
    const tLen = (t.length || 48) * turretScale;
    const tWidth = (t.width || 20) * turretScale;
    const tFront = (t.frontWidth || t.width || 20) * turretScale;
    const xOff = (t.xOffset || 0) * turretScale;
    const bX = ((t.xOffset || 0) + (t.barrelXOffset || 0)) * turretScale;
    const baseY = part.rotaryYOffset !== undefined ? part.rotaryYOffset : (t.yOffset || 0);
    const yOff = baseY * turretScale;
    const bY = (baseY + (t.barrelYOffset || 0)) * turretScale;

    const polyPts = Array.isArray(t.vertices) && t.vertices.length >= 3
      ? t.vertices.map(v => `${bX + (v[0] ?? v.x ?? 0) * turretScale},${bY + (v[1] ?? v.y ?? 0) * turretScale}`).join(' ')
      : [
          `${bX},${bY - tWidth / 2}`,
          `${bX + tLen},${bY - tFront / 2}`,
          `${bX + tLen},${bY + tFront / 2}`,
          `${bX},${bY + tWidth / 2}`
        ].join(' ');
    const rawTFill = t.sameColorAsBody ? fillColorAttr : (t.fillColor || '#999999');
    const rawTStroke = t.sameColorAsBody ? strokeColorAttr : (t.strokeColor || '#555555');
    const shaded = (part.rotaryDepth !== undefined)
      ? getRotaryBarrelColors(part.rotaryDepth, rawTFill, rawTStroke)
      : { fill: rawTFill, stroke: rawTStroke };
    const tFill = shaded.fill;
    const tStroke = shaded.stroke;
    const tStrokeW = t.strokeWidth !== undefined ? Math.max(1.2, Math.round(t.strokeWidth * turretScale * 10) / 10) : turretStroke;
    const hasBarrel = !t.isAutoTurret || ((t.length || 0) > 0 && (t.width || 0) > 0);
    const mFill = t.mountSameColorAsBody ? fillColorAttr : (t.mountFillColor || tFill);
    const mStroke = t.mountSameColorAsBody ? strokeColorAttr : (t.mountStrokeColor || tStroke);
    const mountSvg = (t.isAutoTurret && !t.hideMount)
      ? `<circle cx="${xOff}" cy="${yOff}" r="${(t.mountRadius || 11) * turretScale}" fill="${mFill}" stroke="${mStroke}" stroke-width="${tStrokeW}"/>`
      : '';
    const seamsSvg = (hasBarrel && t.rotaryDrum && cfg.rotaryBarrel && !Array.isArray(t.vertices))
      ? getRotaryDrumSeamFractions(cfg.rotaryBarrel, 0)
          .map(u => `<line x1="${bX}" y1="${bY + u * (tWidth / 2)}" x2="${bX + tLen}" y2="${bY + u * (tFront / 2)}" stroke="${tStroke}" stroke-width="${Math.max(1.0, tStrokeW * 0.85)}" stroke-linecap="butt"/>`)
          .join('')
      : '';
    const borderSvg = seamsSvg
      ? `<polygon points="${polyPts}" fill="none" stroke="${tStroke}" stroke-width="${tStrokeW}" stroke-linejoin="${t.lineJoin || 'round'}"/>`
      : '';
    const barrelPolySvg = hasBarrel
      ? `<polygon points="${polyPts}" fill="${tFill}" stroke="${tStroke}" stroke-width="${tStrokeW}" stroke-linejoin="${t.lineJoin || 'round'}"/>`
      : '';
    return `<g transform="translate(${center}, ${center}) rotate(${angle})">
      ${barrelPolySvg}
      ${seamsSvg}
      ${borderSvg}
      ${mountSvg}
    </g>`;
  }).join('');

  const svgCustomParts = Array.isArray(cfg.customParts) ? cfg.customParts : [];
  const customPartScale = turretScale / bodyMult;
  const baseAngleRad = (baseAngle * Math.PI) / 180;
  const customPartsUnderSvg = svgCustomParts
    .filter(cp => (cp.layer ?? 1) <= 0)
    .map(cp => buildCustomPartSvgMarkup(cp, center, customPartScale, fillColorAttr, strokeColorAttr, svgStroke, baseAngleRad))
    .join('');
  const customPartsOverSvg = svgCustomParts
    .filter(cp => (cp.layer ?? 1) > 0)
    .map(cp => buildCustomPartSvgMarkup(cp, center, customPartScale, fillColorAttr, strokeColorAttr, svgStroke, baseAngleRad))
    .join('');

  let orbitRingSvg = '';
  let orbitNodesSvg = '';
  if (svgOrbitShields.length > 0) {
    orbitRingSvg = svgOrbitShields.map(shield => {
      if (shield.showRing === false) return '';
      const ringR = bodyRadius * (shield.ringRadiusMultiplier ?? 1.88);
      const ringThickness = Math.max(1.8, bodyRadius * (shield.ringThicknessMultiplier ?? 0.22));
      return `<circle cx="${center}" cy="${center}" r="${ringR}" fill="none" stroke="${shield.ringColor || '#343444'}" stroke-width="${ringThickness}"/>`;
    }).join('');

    orbitNodesSvg = svgOrbitShields.map(shield => {
      const nodes = getOrbitShieldNodes({ orbitShield: shield }, center, center, bodyRadius, 0);
      const nodePolys = nodes.map(n => {
        const nSides = n.sides ?? 6;
        if (nSides === 0) {
          return `<circle cx="${n.x}" cy="${n.y}" r="${n.radius}" fill="${n.color || '#5c5c64'}" stroke="${n.stroke || '#343444'}" stroke-width="${Math.max(1.2, svgStroke * 0.9)}"/>`;
        }
        const nPts = [];
        for (let i = 0; i < nSides; i++) {
          const a = (n.angle || 0) + (i * 2 * Math.PI) / nSides;
          nPts.push(`${n.x + n.radius * Math.cos(a)},${n.y + n.radius * Math.sin(a)}`);
        }
        return `<polygon points="${nPts.join(' ')}" fill="${n.color || '#5c5c64'}" stroke="${n.stroke || '#343444'}" stroke-width="${Math.max(1.2, svgStroke * 0.9)}" stroke-linejoin="round"/>`;
      }).join('');
      const orbitDurSec = (22 * (0.65 / Math.max(0.15, Math.abs(shield.spinSpeed ?? 0.65)))).toFixed(1);
      return `<g>
        <animateTransform attributeName="transform" type="rotate" from="0 ${center} ${center}" to="360 ${center} ${center}" dur="${orbitDurSec}s" repeatCount="indefinite"/>
        ${nodePolys}
      </g>`;
    }).join('');
  }

  return `<svg class="falo-preview-tank-spin" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="filter: drop-shadow(0px 3px 5px rgba(0,0,0,0.3)); display: block; margin: auto; overflow: visible;">
    ${gradDef}
    ${orbitRingSvg}
    <g class="falo-tank-spin-slow">
      <animateTransform
        attributeName="transform"
        type="rotate"
        from="0 ${center} ${center}"
        to="360 ${center} ${center}"
        dur="14s"
        repeatCount="indefinite"
      />
      ${armorSvg}
      ${customPartsUnderSvg ? `<g transform="translate(${center}, ${center}) rotate(${baseAngle}) translate(${-center}, ${-center})">${customPartsUnderSvg}</g>` : ''}
      ${orderedSvg}
      ${customPartsOverSvg ? `<g transform="translate(${center}, ${center}) rotate(${baseAngle}) translate(${-center}, ${-center})">${customPartsOverSvg}</g>` : ''}
    </g>
    ${orbitNodesSvg}
  </svg>`;
}

export function generateShapeSvg(shapeKey, size = 72, options = {}) {
  const cfg = (CONFIG.SHAPES?.types && CONFIG.SHAPES.types[shapeKey]) || {
    name: 'Square',
    sides: 4,
    color: '#ffe869',
    stroke: '#caba4d'
  };
  const center = size / 2;
  const mutKey = options?.mutation && options.mutation !== 'random' ? options.mutation : null;
  const mutCfg = mutKey ? CONFIG.SHAPES?.mutations?.[mutKey] : null;
  const isCrasher = Boolean(options?.crasher);
  const crasherCfg = isCrasher ? CONFIG.SHAPES?.mutations?.crasher : null;
  const isRainbow = Boolean(mutCfg?.isRainbow);

  let color = cfg.color || '#ffe869';
  let stroke = cfg.stroke || '#caba4d';
  if (mutCfg) {
    if (isRainbow) {
      color = '#ff6b6b';
      stroke = crasherCfg ? (crasherCfg.stackedStroke || '#e35cc9') : '#b83c3c';
    } else {
      color = mutCfg.color || color;
      stroke = crasherCfg ? (crasherCfg.stackedStroke || '#e35cc9') : (mutCfg.stroke || stroke);
    }
  } else if (crasherCfg) {
    color = crasherCfg.color || '#f177dd';
    stroke = crasherCfg.stroke || '#b359a3';
  }

  const rainbowFillAnim = isRainbow
    ? `<animate attributeName="fill" values="#ff6b6b;#ffd93d;#6bcb77;#4d96ff;#c77dff;#ff6b6b" dur="4s" repeatCount="indefinite"/>`
    : '';
  const rainbowStrokeAnim = (isRainbow && !crasherCfg)
    ? `<animate attributeName="stroke" values="#b83c3c;#b59220;#3c8a47;#285ca8;#8145b0;#b83c3c" dur="4s" repeatCount="indefinite"/>`
    : '';

  const sides = cfg.sides !== undefined ? cfg.sides : 4;

  const stackLayers = Math.max(1, cfg.stackLayers || 1);
  let radius = 22;
  if (shapeKey === 'egg' || sides === 0) {
    radius = stackLayers >= 4 ? 25 : (stackLayers === 3 ? 21 : (stackLayers === 2 ? 17 : 13));
  } else if (sides === 3) radius = 25;
  else if (sides === 4) radius = 23;
  else if (sides >= 5) radius = 24;

  let shapeSvg = '';
  if (sides === 0 || shapeKey === 'egg') {
    const eggScales = stackLayers >= 4 ? [1.0, 0.55, 0.34, 0.18]
      : (stackLayers === 3 ? [1.0, 0.65, 0.34]
      : (stackLayers === 2 ? [1.0, 0.52] : [1.0]));
    shapeSvg = eggScales.map((sc, i) => {
      const sw = i === 0 ? 3 : 2.3;
      return `<circle cx="${center}" cy="${center}" r="${(radius * sc).toFixed(2)}" fill="${color}" stroke="${stroke}" stroke-width="${sw}">${rainbowFillAnim}${rainbowStrokeAnim}</circle>`;
    }).join('');
  } else {
    const baseAngle = -Math.PI / 2;
    const stepScale = Math.cos(Math.PI / sides);
    const stepAngle = Math.PI / sides;
    const parts = [];
    for (let layerIdx = 0; layerIdx < stackLayers; layerIdx++) {
      const lr = radius * Math.pow(stepScale, layerIdx);
      const lAngle = baseAngle + (layerIdx % 2 === 1 ? stepAngle : 0);
      const pts = [];
      for (let i = 0; i < sides; i++) {
        const a = lAngle + (i * 2 * Math.PI) / sides;
        pts.push(`${(center + lr * Math.cos(a)).toFixed(2)},${(center + lr * Math.sin(a)).toFixed(2)}`);
      }
      const sw = layerIdx === 0 ? 3 : 2.4;
      parts.push(`<polygon points="${pts.join(' ')}" fill="${color}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round">${rainbowFillAnim}${rainbowStrokeAnim}</polygon>`);
    }
    shapeSvg = parts.join('');
  }

  return `<svg class="falo-preview-shape-spin" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="filter: drop-shadow(0px 2.5px 4px rgba(0,0,0,0.22)); display: block; margin: auto; overflow: visible;">
    <g>
      <animateTransform
        attributeName="transform"
        type="rotate"
        from="0 ${center} ${center}"
        to="360 ${center} ${center}"
        dur="14s"
        repeatCount="indefinite"
      />
      ${shapeSvg}
    </g>
  </svg>`;
}

export function generateEnemySvg(enemyKey, size = 72, options = {}) {
  const { silhouette = false } = options;
  const cfg = (CONFIG.ENEMIES && CONFIG.ENEMIES[enemyKey]) || {
    name: 'Drone',
    sides: 3,
    color: '#f14e54',
    stroke: '#b82a30'
  };
  if (cfg.enemyClass === 'Infantry') {
    return buildInfantrySvg(cfg, size, options);
  }
  const center = size / 2;
  const sizeScale = cfg.radiusMultiplier || 1.0;
  const baseRadiusWorld = 25 * sizeScale;

  const stretchX = cfg.bodyStretchX || 1;
  const stretchY = cfg.bodyStretchY || 1;
  const maxStretch = Math.max(stretchX, stretchY, 1);
  const bodyExtent = Math.max(25, baseRadiusWorld * maxStretch);
  const enemyArmorLayers = getOuterArmorLayers(cfg);
  let armorExtent = 0;
  for (let i = 0; i < enemyArmorLayers.length; i++) {
    armorExtent = Math.max(armorExtent, baseRadiusWorld * (enemyArmorLayers[i].radiusMultiplier || 1.4));
  }
  const enemyOrbitShields = getAllOrbitShields(cfg);
  for (let i = 0; i < enemyOrbitShields.length; i++) {
    const s = enemyOrbitShields[i];
    const shieldExtent = baseRadiusWorld * ((s.ringRadiusMultiplier ?? 1.88) + (s.nodeRadiusMultiplier ?? 0.50));
    armorExtent = Math.max(armorExtent, shieldExtent);
  }
  let turretExtent = 0;
  if (cfg.turrets && cfg.turrets.length > 0) {
    cfg.turrets.forEach(t => {
      const mountR = t.isAutoTurret ? (t.mountRadius || 4) : 0;
      const reach = (Math.abs(t.xOffset || 0) + Math.max(t.length || 48, mountR)) * sizeScale;
      const halfW = (Math.abs(t.yOffset || 0) + Math.abs(t.barrelYOffset || 0) + Math.max((t.width || 20) / 2, (t.frontWidth || t.width || 20) / 2, mountR)) * sizeScale;
      turretExtent = Math.max(turretExtent, Math.hypot(reach, halfW * 0.5));
    });
  }

  const bodyScale = (size * 0.25) / bodyExtent;
  const armorScale = armorExtent > 0 ? (size * (enemyOrbitShields.length > 0 ? 0.36 : 0.30)) / armorExtent : Infinity;
  const turretScale = turretExtent > 0 ? (size * 0.36) / turretExtent : Infinity;
  const scale = Math.min(bodyScale, armorScale, turretScale);
  const bodyRadius = baseRadiusWorld * scale;
  const color = silhouette ? '#252a34' : (cfg.color || '#f14e54');
  const stroke = silhouette ? '#10141b' : (cfg.stroke || '#b82a30');
  const armorFill = silhouette ? '#181c24' : (enemyArmorLayers[0]?.color || '#2b1e24');
  const armorStroke = silhouette ? '#0d1016' : (enemyArmorLayers[0]?.stroke || '#150a0e');
  const turretFill = silhouette ? '#1d222b' : '#999999';
  const turretStroke = silhouette ? '#0e1118' : '#555555';

  const armorSvg = enemyArmorLayers.map(layer => {
    const sides = layer.sides ?? 6;
    const r = bodyRadius * (layer.radiusMultiplier || 1.4);
    const innerR = layer.innerRadiusMultiplier ? bodyRadius * layer.innerRadiusMultiplier : 0;
    const initA = layer.initialAngle || 0;
    const fill = silhouette ? '#181c24' : (layer.color || armorFill);
    const stk = silhouette ? '#0d1016' : (layer.stroke || armorStroke);
    let poly;
    if (sides === 0) {
      poly = `<circle cx="${center}" cy="${center}" r="${r}" fill="${fill}" stroke="${stk}" stroke-width="3"/>`;
    } else if (layer.shape === 'concaveStar' && innerR > 0) {
      const step = (2 * Math.PI) / sides;
      const cRad = 2 * innerR - r * Math.cos(step * 0.5);
      const segs = [];
      for (let i = 0; i < sides; i++) {
        const a0 = initA + i * step;
        const aMid = a0 + step * 0.5;
        const a1 = initA + ((i + 1) % sides) * step;
        if (i === 0) segs.push(`M ${(center + r * Math.cos(a0)).toFixed(2)} ${(center + r * Math.sin(a0)).toFixed(2)}`);
        segs.push(`Q ${(center + cRad * Math.cos(aMid)).toFixed(2)} ${(center + cRad * Math.sin(aMid)).toFixed(2)} ${(center + r * Math.cos(a1)).toFixed(2)} ${(center + r * Math.sin(a1)).toFixed(2)}`);
      }
      poly = `<path d="${segs.join(' ')} Z" fill="${fill}" stroke="${stk}" stroke-width="3" stroke-linejoin="round"/>`;
    } else if ((layer.shape === 'tire' || layer.shape === 'lobed') && innerR > 0) {
      const step = (2 * Math.PI) / sides;
      const rShoulder = r * 0.992;
      const rCrown = r * 1.008;
      const rValley = innerR * 0.995;
      const segs = [];
      for (let i = 0; i < sides; i++) {
        const aMid = initA + i * step;
        const aBaseL = aMid - 0.34 * step;
        const aTopL = aMid - 0.24 * step;
        const aTopR = aMid + 0.24 * step;
        const aBaseR = aMid + 0.34 * step;
        const aValley = aMid + 0.50 * step;
        const aBaseNext = aMid + 0.66 * step;
        if (i === 0) segs.push(`M ${(center + innerR * Math.cos(aBaseL)).toFixed(2)} ${(center + innerR * Math.sin(aBaseL)).toFixed(2)}`);
        segs.push(`L ${(center + rShoulder * Math.cos(aTopL)).toFixed(2)} ${(center + rShoulder * Math.sin(aTopL)).toFixed(2)}`);
        segs.push(`Q ${(center + rCrown * Math.cos(aMid)).toFixed(2)} ${(center + rCrown * Math.sin(aMid)).toFixed(2)} ${(center + rShoulder * Math.cos(aTopR)).toFixed(2)} ${(center + rShoulder * Math.sin(aTopR)).toFixed(2)}`);
        segs.push(`L ${(center + innerR * Math.cos(aBaseR)).toFixed(2)} ${(center + innerR * Math.sin(aBaseR)).toFixed(2)}`);
        segs.push(`Q ${(center + rValley * Math.cos(aValley)).toFixed(2)} ${(center + rValley * Math.sin(aValley)).toFixed(2)} ${(center + innerR * Math.cos(aBaseNext)).toFixed(2)} ${(center + innerR * Math.sin(aBaseNext)).toFixed(2)}`);
      }
      poly = `<path d="${segs.join(' ')} Z" fill="${fill}" stroke="${stk}" stroke-width="3" stroke-linejoin="round"/>`;
    } else {
      const pts = [];
      if (innerR > 0) {
        const totalPoints = sides * 2;
        const step = (2 * Math.PI) / totalPoints;
        for (let i = 0; i < totalPoints; i++) {
          const a = initA + i * step;
          const rad = i % 2 === 0 ? r : innerR;
          pts.push(`${center + rad * Math.cos(a)},${center + rad * Math.sin(a)}`);
        }
      } else {
        for (let i = 0; i < sides; i++) {
          const a = initA + (i * 2 * Math.PI) / sides;
          pts.push(`${center + r * Math.cos(a)},${center + r * Math.sin(a)}`);
        }
      }
      poly = `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stk}" stroke-width="3" stroke-linejoin="round"/>`;
    }
    if (layer.spinSpeed && layer.spinSpeed < 0) {
      return `<g><animateTransform attributeName="transform" type="rotate" from="0 ${center} ${center}" to="-540 ${center} ${center}" dur="14s" repeatCount="indefinite"/>${poly}</g>`;
    }
    return poly;
  }).join('');

  let bodySvg = '';
  if (cfg.bodyShape === 'tri_blade') {
    const pts = [];
    const baseAngle = -Math.PI / 2 + (cfg.bodyAngleOffset || 0);
    const bladeTipR = bodyRadius;
    const bladeCornerR = bodyRadius * 0.84;
    const bladeCornerOffset = 0.53;
    const bladeNotchR = bodyRadius * 0.495;
    const step = (2 * Math.PI) / 3;
    for (let i = 0; i < 3; i++) {
      const midA = baseAngle + i * step;
      const coords = [
        [bladeCornerR * Math.cos(midA - bladeCornerOffset), bladeCornerR * Math.sin(midA - bladeCornerOffset)],
        [bladeTipR * Math.cos(midA), bladeTipR * Math.sin(midA)],
        [bladeCornerR * Math.cos(midA + bladeCornerOffset), bladeCornerR * Math.sin(midA + bladeCornerOffset)],
        [bladeNotchR * Math.cos(midA + step * 0.5), bladeNotchR * Math.sin(midA + step * 0.5)]
      ];
      for (let k = 0; k < coords.length; k++) {
        pts.push(`${(center + coords[k][0]).toFixed(2)},${(center + coords[k][1]).toFixed(2)}`);
      }
    }
    bodySvg = `<polygon points="${pts.join(' ')}" fill="${color}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>`;
  } else if (cfg.bodyShape === 'crusher' || cfg.bodyShape === 'semi_crusher') {
    const pts = [];
    const baseAngle = -Math.PI / 2 + (cfg.bodyAngleOffset || 0);
    const cosB = Math.cos(baseAngle);
    const sinB = Math.sin(baseAngle);
    const rawPts = cfg.bodyShape === 'crusher'
      ? [
          [0.92, 0],
          [0.56, -0.74],
          [-0.38, -0.88],
          [-0.10, -0.34],
          [-0.98, 0],
          [-0.10, 0.34],
          [-0.38, 0.88],
          [0.56, 0.74]
        ]
      : [
          [0.98, 0],
          [0.294, 0.903],
          [-0.745, 0.605],
          [-0.24, 0],
          [-0.745, -0.605],
          [0.294, -0.903]
        ];
    for (let i = 0; i < rawPts.length; i++) {
      const lx = rawPts[i][0] * bodyRadius * stretchX;
      const ly = rawPts[i][1] * bodyRadius * stretchY;
      const px = center + (lx * cosB - ly * sinB);
      const py = center + (lx * sinB + ly * cosB);
      pts.push(`${px.toFixed(2)},${py.toFixed(2)}`);
    }
    bodySvg = `<polygon points="${pts.join(' ')}" fill="${color}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>`;
  } else if (cfg.sides && cfg.sides > 0) {
    const pts = [];
    const baseAngle = -Math.PI / 2 + (cfg.bodyAngleOffset || 0);
    const cosB = Math.cos(baseAngle);
    const sinB = Math.sin(baseAngle);
    for (let i = 0; i < cfg.sides; i++) {
      const localA = (i * 2 * Math.PI) / cfg.sides;
      const lx = bodyRadius * Math.cos(localA) * stretchX;
      const ly = bodyRadius * Math.sin(localA) * stretchY;
      const px = center + (lx * cosB - ly * sinB);
      const py = center + (lx * sinB + ly * cosB);
      pts.push(`${px.toFixed(2)},${py.toFixed(2)}`);
    }
    bodySvg = `<polygon points="${pts.join(' ')}" fill="${color}" stroke="${stroke}" stroke-width="3" stroke-linejoin="round"/>`;
  } else if (stretchX !== 1 || stretchY !== 1) {
    bodySvg = `<ellipse cx="${center}" cy="${center}" rx="${(bodyRadius * stretchY).toFixed(2)}" ry="${(bodyRadius * stretchX).toFixed(2)}" fill="${color}" stroke="${stroke}" stroke-width="3"/>`;
  } else {
    bodySvg = `<circle cx="${center}" cy="${center}" r="${bodyRadius}" fill="${color}" stroke="${stroke}" stroke-width="3"/>`;
  }

  const baseAngle = -90;

  if (cfg.bodyEmblem && !silhouette) {
    bodySvg += buildBodyEmblemSvg(cfg.bodyEmblem, center, bodyRadius, baseAngle, 2.5);
  }

  const orderedSvg = getTankRenderParts(cfg, cfg.turrets).map(part => {
    if (part.type === 'body') return bodySvg;
    const t = part.turret;
    const angle = baseAngle + (((t.angleOffset || 0) * 180) / Math.PI);
    const tLen = (t.length || 48) * sizeScale * scale;
    const tWidth = (t.width || 20) * sizeScale * scale;
    const tFront = (t.frontWidth || t.width || 20) * sizeScale * scale;
    const xOff = (t.xOffset || 0) * sizeScale * scale;
    const yOff = (t.yOffset || 0) * sizeScale * scale;
    const barrelXOff = (t.barrelXOffset || 0) * sizeScale * scale;
    const bX = t.isAutoTurret ? (xOff + barrelXOff) : xOff;
    const barrelYOff = yOff + (t.barrelYOffset || 0) * sizeScale * scale;
    const tFill = silhouette ? turretFill : (t.fillColor || turretFill);
    const tStroke = silhouette ? turretStroke : (t.strokeColor || turretStroke);

    const polyPts = [
      `${bX},${barrelYOff - tWidth / 2}`,
      `${bX + tLen},${barrelYOff - tFront / 2}`,
      `${bX + tLen},${barrelYOff + tFront / 2}`,
      `${bX},${barrelYOff + tWidth / 2}`
    ].join(' ');

    const hasBarrel = !t.isAutoTurret || ((t.length || 0) > 0 && (t.width || 0) > 0);
    const mFill = silhouette ? turretFill : (t.mountSameColorAsBody ? color : (t.mountFillColor || tFill));
    const mStroke = silhouette ? turretStroke : (t.mountSameColorAsBody ? stroke : (t.mountStrokeColor || tStroke));
    const mountSvg = (t.isAutoTurret && !t.hideMount)
      ? `<circle cx="${xOff}" cy="${yOff}" r="${(t.mountRadius || 4) * sizeScale * scale}" fill="${mFill}" stroke="${mStroke}" stroke-width="2.4"/>`
      : '';
    const barrelPolySvg = hasBarrel
      ? `<polygon points="${polyPts}" fill="${tFill}" stroke="${tStroke}" stroke-width="2.4" stroke-linejoin="${t.lineJoin || 'round'}"/>`
      : '';

    return `<g transform="translate(${center}, ${center}) rotate(${angle})">
      ${barrelPolySvg}
      ${mountSvg}
    </g>`;
  }).join('');

  let orbitRingSvg = '';
  let orbitNodesSvg = '';
  if (enemyOrbitShields.length > 0) {
    orbitRingSvg = enemyOrbitShields.map(shield => {
      if (shield.showRing === false) return '';
      const ringR = bodyRadius * (shield.ringRadiusMultiplier ?? 1.88);
      const ringThickness = Math.max(1.8, bodyRadius * (shield.ringThicknessMultiplier ?? 0.22));
      const ringColor = silhouette ? '#181c24' : (shield.ringColor || '#343444');
      return `<circle cx="${center}" cy="${center}" r="${ringR}" fill="none" stroke="${ringColor}" stroke-width="${ringThickness}"/>`;
    }).join('');

    orbitNodesSvg = enemyOrbitShields.map(shield => {
      const nodes = getOrbitShieldNodes({ orbitShield: shield }, center, center, bodyRadius, 0);
      const nodePolys = nodes.map(n => {
        const nSides = n.sides ?? 6;
        const nFill = silhouette ? '#1f242e' : (n.color || '#5c5c64');
        const nStroke = silhouette ? '#0d1016' : (n.stroke || '#343444');
        let nodeSvg;
        if (nSides === 0) {
          nodeSvg = `<circle cx="${n.x}" cy="${n.y}" r="${n.radius}" fill="${nFill}" stroke="${nStroke}" stroke-width="2.2"/>`;
        } else {
          const nPts = [];
          for (let i = 0; i < nSides; i++) {
            const a = (n.angle || 0) + (i * 2 * Math.PI) / nSides;
            nPts.push(`${n.x + n.radius * Math.cos(a)},${n.y + n.radius * Math.sin(a)}`);
          }
          nodeSvg = `<polygon points="${nPts.join(' ')}" fill="${nFill}" stroke="${nStroke}" stroke-width="2.2" stroke-linejoin="round"/>`;
        }
        if (shield.turret) {
          const st = shield.turret;
          const stAngleDeg = ((n.orbitAngle || 0) * 180) / Math.PI;
          const stLen = (st.length || 12) * sizeScale * scale;
          const stW = (st.width || 5.5) * sizeScale * scale;
          const stF = (st.frontWidth || st.width || 5.5) * sizeScale * scale;
          const stMountR = (st.mountRadius || 5.5) * sizeScale * scale;
          const stFill = silhouette ? turretFill : (st.fillColor || turretFill);
          const stStroke = silhouette ? turretStroke : (st.strokeColor || turretStroke);
          const stPts = `0,${-stW / 2} ${stLen},${-stF / 2} ${stLen},${stF / 2} 0,${stW / 2}`;
          nodeSvg += `<g transform="translate(${n.x}, ${n.y}) rotate(${stAngleDeg})">
            <polygon points="${stPts}" fill="${stFill}" stroke="${stStroke}" stroke-width="1.8" stroke-linejoin="round"/>
            <circle cx="0" cy="0" r="${stMountR}" fill="${stFill}" stroke="${stStroke}" stroke-width="1.8"/>
          </g>`;
        }
        return nodeSvg;
      }).join('');
      const orbitDurSec = (22 * (0.65 / Math.max(0.15, Math.abs(shield.spinSpeed ?? 0.65)))).toFixed(1);
      return `<g>
        <animateTransform attributeName="transform" type="rotate" from="0 ${center} ${center}" to="360 ${center} ${center}" dur="${orbitDurSec}s" repeatCount="indefinite"/>
        ${nodePolys}
      </g>`;
    }).join('');
  }

  return `<svg class="falo-preview-enemy-spin" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="filter: drop-shadow(0px 2.5px 4px rgba(0,0,0,0.22)); display: block; margin: auto; overflow: visible;">
    ${orbitRingSvg}
    <g>
      <animateTransform
        attributeName="transform"
        type="rotate"
        from="0 ${center} ${center}"
        to="360 ${center} ${center}"
        dur="14s"
        repeatCount="indefinite"
      />
      ${armorSvg}
      ${orderedSvg}
    </g>
    ${orbitNodesSvg}
  </svg>`;
}

export function generateCrewSvg(crewKey, size = 110) {
  const center = size / 2;
  const scale = size / 100;
  let graphic = '';
  if (crewKey === 'commander') {
    graphic = `
      <circle cx="${center}" cy="${center}" r="${32 * scale}" fill="#f59e0b" stroke="#b45309" stroke-width="3"/>
      <polygon points="${center},${center - 20 * scale} ${center + 6 * scale},${center - 6 * scale} ${center + 21 * scale},${center - 5 * scale} ${center + 10 * scale},${center + 5 * scale} ${center + 14 * scale},${center + 20 * scale} ${center},${center + 11 * scale} ${center - 14 * scale},${center + 20 * scale} ${center - 10 * scale},${center + 5 * scale} ${center - 21 * scale},${center - 5 * scale} ${center - 6 * scale},${center - 6 * scale}" fill="#fef3c7" stroke="#d97706" stroke-width="2"/>
    `;
  } else if (crewKey === 'gunner') {
    graphic = `
      <circle cx="${center}" cy="${center}" r="${32 * scale}" fill="#a855f7" stroke="#7e22ce" stroke-width="3"/>
      <circle cx="${center}" cy="${center}" r="${18 * scale}" fill="none" stroke="#f3e8ff" stroke-width="2.5" stroke-dasharray="6,4"/>
      <circle cx="${center}" cy="${center}" r="${6 * scale}" fill="#ef4444" stroke="#b91c1c" stroke-width="2"/>
      <line x1="${center}" y1="${center - 24 * scale}" x2="${center}" y2="${center + 24 * scale}" stroke="#f3e8ff" stroke-width="2.5"/>
      <line x1="${center - 24 * scale}" y1="${center}" x2="${center + 24 * scale}" y2="${center}" stroke="#f3e8ff" stroke-width="2.5"/>
    `;
  } else if (crewKey === 'driver') {
    graphic = `
      <circle cx="${center}" cy="${center}" r="${32 * scale}" fill="#3b82f6" stroke="#1d4ed8" stroke-width="3"/>
      <polygon points="${center - 14 * scale},${center + 14 * scale} ${center},${center - 4 * scale} ${center + 14 * scale},${center + 14 * scale} ${center + 8 * scale},${center + 18 * scale} ${center},${center + 8 * scale} ${center - 8 * scale},${center + 18 * scale}" fill="#dbeafe" stroke="#1e40af" stroke-width="2"/>
      <polygon points="${center - 14 * scale},${center} ${center},${center - 18 * scale} ${center + 14 * scale},${center} ${center + 8 * scale},${center + 4 * scale} ${center},${center - 6 * scale} ${center - 8 * scale},${center + 4 * scale}" fill="#ffffff" stroke="#1e40af" stroke-width="2"/>
    `;
  } else {
    graphic = `
      <circle cx="${center}" cy="${center}" r="${32 * scale}" fill="#10b981" stroke="#047857" stroke-width="3"/>
      <rect x="${center - 14 * scale}" y="${center - 18 * scale}" width="${7 * scale}" height="${36 * scale}" rx="${3 * scale}" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>
      <rect x="${center - 3.5 * scale}" y="${center - 18 * scale}" width="${7 * scale}" height="${36 * scale}" rx="${3 * scale}" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>
      <rect x="${center + 7 * scale}" y="${center - 18 * scale}" width="${7 * scale}" height="${36 * scale}" rx="${3 * scale}" fill="#fef08a" stroke="#ca8a04" stroke-width="2"/>
    `;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" style="filter: drop-shadow(0px 4px 6px rgba(0,0,0,0.3)); display: block; margin: auto;">${graphic}</svg>`;
}
