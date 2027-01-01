import {
  CONFIG,
  computeStrokeColor,
  applyCanvasFill,
  applyCanvasStroke,
  getTankRenderParts,
  getDynamicTankRenderParts,
  getRotaryBarrelColors,
  getRotaryDrumSeamFractions,
  getOuterArmorLayers,
  getOrbitShieldNodes,
  resolveThemeFillAndStroke
} from './config.js';
import { getCustomPartWorldPose } from './customTanks.js';
import { tintHexColor } from '../entities/shapes.js';
import { AllyTank } from '../entities/allyTank.js';
import {
  getTerrainSeed,
  sampleCachedRainSurface,
  drawWorldRainPuddlesNoiseLayer
} from './terrainRenderer.js';
import {
  drawRealTankChassis,
  applyBodyShade,
  drawOtherworldBlankChassis,
  drawGustavChassis,
  drawVickersChassis,
  drawPanzer3Chassis,
  drawPz38tChassis,
  drawBt7Chassis,
  drawM3StuartChassis,
  drawCrusaderChassis,
  drawCromwellChassis,
  drawChurchillChassis,
  drawBlackPrinceChassis,
  drawHaGoChassis,
  drawChiHaChassis,
  drawChiNuChassis,
  drawChiRiChassis,
  drawShermanChassis,
  drawT34Chassis,
  drawKv1Chassis,
  drawPershingChassis,
  drawHerrscherChassis,
  drawT28Chassis,
  drawIs2Chassis,
  getCustomChassisModel,
  getCustomChassisMaxExtent
} from './realTankRenderer.js';

/**
 * Shared tank chassis renderer used identically by Singleplayer (player)
 * and Co-op (local player, remote human players, and AI allies).
 */
export function drawTankChassis(canvasMgr, unit, opts = {}) {
  if (!unit || (unit.dead && !unit.isDying) || unit.destroyed || unit.isSpectating) return;

  const chassisKey = unit.activeChassis || 'basic';
  const chassis = CONFIG.CHASSIS[chassisKey] || CONFIG.CHASSIS.basic;
  const x = unit.x;
  const y = unit.y;
  const angle = unit.angle || 0;

  const isDowned = Boolean(unit.isDowned);
  const isDying = Boolean(unit.isDying);
  const isSpawning = Boolean(unit.isSpawning);

  const cloakAlpha = isDowned ? 1.0 : (unit.cloakAlpha !== undefined ? unit.cloakAlpha : 1.0);
  const stateAlpha = isDying
    ? (unit.deathAlpha ?? 1.0)
    : (isDowned ? 0.62 : (isSpawning ? (unit.spawnAlpha ?? 1.0) : 1.0));
  const unitAlpha = Math.max(0, Math.min(1.0, stateAlpha * cloakAlpha));
  if (unitAlpha <= 0.002) return;

  const flashRatio = (!isDying && !isDowned && (unit.flashTimer || 0) > 0)
    ? Math.min(1, unit.flashTimer / 0.09)
    : 0;
  const bodyFlashTint = flashRatio * 0.22;
  const detailFlashTint = flashRatio * 0.14;

  const baseRadius = unit.radius || CONFIG.PLAYER.baseRadius || 25;
  const activeScale = isDying
    ? (unit.deathScale ?? 1.0)
    : (isSpawning ? (unit.spawnScale ?? 1.0) : 1.0);
  const radius = baseRadius * activeScale;
  const sizeScale = radius / (CONFIG.PLAYER.baseRadius || 25);
  const outerArmorTime = unit.outerArmorTime || 0;

  const turrets = chassis.turrets || [];
  const armorLayers = getOuterArmorLayers(chassis);
  const customModel = getCustomChassisModel(chassis);
  let maxReach = getCustomChassisMaxExtent(chassis, radius);
  for (let i = 0; i < armorLayers.length; i++) {
    const rMult = armorLayers[i].radiusMultiplier || 1.5;
    if (radius * rMult > maxReach) maxReach = radius * rMult;
  }
  if (chassis.orbitShield) {
    const s = chassis.orbitShield;
    const shieldReach = radius * ((s.ringRadiusMultiplier ?? 1.88) + (s.nodeRadiusMultiplier ?? 0.50));
    if (shieldReach > maxReach) maxReach = shieldReach;
  }
  if (Array.isArray(chassis.extraOrbitShields)) {
    for (let i = 0; i < chassis.extraOrbitShields.length; i++) {
      const s = chassis.extraOrbitShields[i];
      if (!s) continue;
      const shieldReach = radius * ((s.ringRadiusMultiplier ?? 1.88) + (s.nodeRadiusMultiplier ?? 0.50));
      if (shieldReach > maxReach) maxReach = shieldReach;
    }
  }
  if (Array.isArray(chassis.customParts) && chassis.customParts.length > 0) {
    for (let i = 0; i < chassis.customParts.length; i++) {
      const p = chassis.customParts[i];
      let pRad = p.radius || 15;
      if (Array.isArray(p.vertices) && p.vertices.length >= 3) {
        for (let vi = 0; vi < p.vertices.length; vi++) {
          const d = Math.hypot(Number(p.vertices[vi][0]) || 0, Number(p.vertices[vi][1]) || 0);
          if (d > pRad) pRad = d;
        }
      }
      const partReach = (Math.hypot(p.offsetX || 0, p.offsetY || 0) + pRad) * sizeScale;
      if (partReach > maxReach) maxReach = partReach;
    }
  }
  for (let i = 0; i < turrets.length; i++) {
    const t = turrets[i];
    const autoMountR = t.isAutoTurret ? (t.mountRadius || 11) : 0;
    const reach = (
      Math.hypot(t.pivotX || 0, t.pivotY || 0) +
      Math.abs(t.xOffset || 0) +
      Math.max((t.barrelXOffset || 0) + (t.length || 48), autoMountR) +
      Math.abs(t.yOffset || 0) +
      Math.abs(t.barrelYOffset || 0) +
      Math.max(t.width || 20, t.frontWidth || t.width || 20, autoMountR * 2) * 0.5
    ) * sizeScale;
    if (reach > maxReach) maxReach = reach;
  }

  // Viewport culling when camera bounds are active
  const bounds = canvasMgr._camBounds;
  if (bounds) {
    const pad = maxReach + 24;
    if (x + pad < bounds.minX || x - pad > bounds.maxX || y + pad < bounds.minY || y - pad > bounds.maxY) {
      return;
    }
  }

  let fillColor = unit.fillColor || CONFIG.PLAYER.fillColor;
  let strokeColor = unit.strokeColor || CONFIG.PLAYER.strokeColor;
  if (unit.activeColor === 'custom' && unit.customColorConfig?.mode === 'gradient') {
    const resolved = resolveThemeFillAndStroke('custom', unit.customColorConfig);
    if (resolved?.fillColor) fillColor = resolved.fillColor;
    if (resolved?.strokeColor) strokeColor = resolved.strokeColor;
  }
  if (chassis.customBodyColor) {
    fillColor = chassis.customBodyColor;
    strokeColor = chassis.customBodyStroke || computeStrokeColor(chassis.customBodyColor);
  }

  let ctx = canvasMgr.ctx;
  const useOffscreen = unitAlpha < 0.995 && typeof canvasMgr.beginOffscreenLayer === 'function';
  if (useOffscreen) {
    const halfExtent = Math.max(96, Math.ceil(maxReach + 18));
    canvasMgr.beginOffscreenLayer(x, y, halfExtent, 2);
    ctx = canvasMgr.ctx;
  } else {
    ctx.save();
    ctx.globalAlpha = unitAlpha;
  }

  const isBlankOtherworld = customModel === 'otherworld_blank';
  const isHistoricalModel = Boolean((customModel && !isBlankOtherworld) || (!customModel && chassis.realTankPhysics));

  const allOrbitShields = chassis.orbitShield || chassis.extraOrbitShields?.length
    ? [
        ...(chassis.orbitShield ? [chassis.orbitShield] : []),
        ...(Array.isArray(chassis.extraOrbitShields) ? chassis.extraOrbitShields : [])
      ]
    : null;
  const customPartsList = Array.isArray(chassis.customParts) ? chassis.customParts : [];
  const customPartStates = unit.customPartStates || null;
  const turretStates = unit.turretStates || null;

  const drawCustomPartWorld = (cp) => {
    const pState = customPartStates ? customPartStates[cp.id] : null;
    if (pState && pState.broken) return;
    const pose = getCustomPartWorldPose(unit, cp, outerArmorTime);
    const drawR = pose.radius * activeScale;
    const shadedBody = cp.sameColorAsBody ? applyBodyShade(fillColor, strokeColor, cp.bodyShade) : null;
    const rawFill = cp.sameColorAsBody ? shadedBody.fill : (cp.color || '#555555');
    const rawStroke = cp.sameColorAsBody ? shadedBody.stroke : (cp.stroke || computeStrokeColor(rawFill));
    const pFill = detailFlashTint > 0.005 && typeof rawFill === 'string' ? tintHexColor(rawFill, detailFlashTint) : rawFill;
    const pStroke = detailFlashTint > 0.005 && typeof rawStroke === 'string' ? tintHexColor(rawStroke, detailFlashTint * 0.85) : rawStroke;

    const hasVerts = Array.isArray(cp.vertices) && cp.vertices.length >= 3;
    const hasDetails = Array.isArray(cp.detailLines) && cp.detailLines.length > 0;
    const isBodyStrokePart = Boolean(!cp.sameColorAsBody && cp.useBodyStroke);
    const isSharedGrad = Boolean(
      (cp.sameColorAsBody && pFill && typeof pFill === 'object' && pFill.isGradient)
      || (isBodyStrokePart && ((fillColor && typeof fillColor === 'object' && fillColor.isGradient) || (strokeColor && typeof strokeColor === 'object' && strokeColor.isGradient)))
    );
    const partScale = radius / ((CONFIG.PLAYER.radius || CONFIG.PLAYER.baseRadius || 25) * (chassis.radiusMultiplier || 1));
    const hasExplicitSW = cp.strokeWidth !== undefined && cp.strokeWidth !== null && Number.isFinite(Number(cp.strokeWidth)) && Number(cp.strokeWidth) >= 0;
    const partStrokeW = hasExplicitSW
      ? (Number(cp.strokeWidth) > 0 ? Math.max(0.5, Number(cp.strokeWidth) * partScale) : 0)
      : CONFIG.PLAYER.strokeWidth;

    if (hasVerts || hasDetails || shadedBody?.overlayTint || isSharedGrad || hasExplicitSW || isBodyStrokePart) {
      ctx.save();
      ctx.translate(pose.x, pose.y);
      ctx.rotate(pose.angle);
      let maxD = drawR;
      if (hasVerts) {
        maxD = 0.8;
        for (let vi = 0; vi < cp.vertices.length; vi++) {
          const d = Math.hypot((Number(cp.vertices[vi][0]) || 0) * partScale, (Number(cp.vertices[vi][1]) || 0) * partScale);
          if (d > maxD) maxD = d;
        }
      }
      const tracePartPath = () => {
        ctx.beginPath();
        if (hasVerts) {
          for (let vi = 0; vi < cp.vertices.length; vi++) {
            const vx = (Number(cp.vertices[vi][0]) || 0) * partScale;
            const vy = (Number(cp.vertices[vi][1]) || 0) * partScale;
            if (vi === 0) ctx.moveTo(vx, vy);
            else ctx.lineTo(vx, vy);
          }
          ctx.closePath();
        } else {
          const sides = cp.sides || 0;
          if (sides === 0) {
            ctx.arc(0, 0, drawR, 0, Math.PI * 2);
          } else {
            const cpStarRatio = (sides === 3) ? 0.28 : ((sides === 4) ? 0.36 : 0.45);
            const innerR = cp.isStar ? drawR * cpStarRatio : 0;
            const step = (Math.PI * 2) / sides;
            for (let si = 0; si < sides; si++) {
              const a = si * step;
              const px = Math.cos(a) * drawR;
              const py = Math.sin(a) * drawR;
              if (si === 0) ctx.moveTo(px, py);
              else ctx.lineTo(px, py);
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
        const dx = x - pose.x;
        const dy = y - pose.y;
        const cInv = Math.cos(-pose.angle);
        const sInv = Math.sin(-pose.angle);
        gcx = dx * cInv - dy * sInv;
        gcy = dx * sInv + dy * cInv;
        gSpan = radius * 1.2;
      }
      if (cp.partType === 'aura') {
        ctx.globalAlpha *= Math.max(0.05, Math.min(0.85, Number(cp.aura?.opacity ?? 0.24)));
        ctx.fillStyle = applyCanvasFill(ctx, pFill, gcx, gcy, gSpan);
        ctx.fill();
        if (partStrokeW > 0) {
          ctx.strokeStyle = applyCanvasStroke(ctx, pFill, pStroke, gcx, gcy, gSpan);
          ctx.lineWidth = partStrokeW * 0.75;
          ctx.lineJoin = 'round';
          ctx.stroke();
        }
        ctx.restore();
        return;
      }
      const bodyStrokeResolved = (isBodyStrokePart || hasDetails)
        ? applyCanvasStroke(ctx, fillColor, strokeColor, gcx, gcy, isSharedGrad ? gSpan : radius * 1.2)
        : null;
      const resolvedFillStyle = isBodyStrokePart
        ? (detailFlashTint > 0.005 && typeof strokeColor === 'string' ? tintHexColor(strokeColor, detailFlashTint * 0.85) : bodyStrokeResolved)
        : applyCanvasFill(ctx, pFill, gcx, gcy, gSpan);
      ctx.fillStyle = resolvedFillStyle;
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
          ctx.lineWidth = Math.max(0.5, (Number(dl[5]) || 1) * partScale);
          ctx.beginPath();
          ctx.moveTo((Number(dl[0]) || 0) * partScale, (Number(dl[1]) || 0) * partScale);
          ctx.lineTo((Number(dl[2]) || 0) * partScale, (Number(dl[3]) || 0) * partScale);
          ctx.stroke();
        }
        ctx.restore();
        tracePartPath();
      }
      if (partStrokeW > 0) {
        ctx.strokeStyle = applyCanvasStroke(ctx, pFill, pStroke, gcx, gcy, gSpan);
        ctx.lineWidth = partStrokeW;
        ctx.lineJoin = 'round';
        ctx.stroke();
      }
      ctx.restore();
    } else {
      const cpStarRatio = (cp.sides === 3) ? 0.28 : ((cp.sides === 4) ? 0.36 : 0.45);
      if (cp.partType === 'aura') {
        ctx.save();
        ctx.globalAlpha *= Math.max(0.05, Math.min(0.85, Number(cp.aura?.opacity ?? 0.24)));
        canvasMgr.drawPolygon(
          pose.x,
          pose.y,
          drawR,
          cp.sides || 0,
          pose.angle,
          pFill,
          pStroke,
          partStrokeW * 0.75,
          cp.isStar ? drawR * cpStarRatio : 0,
          cp.isStar ? 'concaveStar' : null
        );
        ctx.restore();
        return;
      }

      canvasMgr.drawPolygon(
        pose.x,
        pose.y,
        drawR,
        cp.sides || 0,
        pose.angle,
        pFill,
        pStroke,
        partStrokeW,
        cp.isStar ? drawR * cpStarRatio : 0,
        cp.isStar ? 'concaveStar' : null
      );
    }

    if (
      cp.partType === 'hitbox' &&
      cp.hitbox?.hitsGoTo === 'part' &&
      cp.hitbox?.showHealthBar !== false &&
      pState &&
      pState.maxHp > 0 &&
      pState.hp < pState.maxHp
    ) {
      const ratio = Math.max(0, Math.min(1, pState.hp / pState.maxHp));
      const barW = Math.max(20, drawR * 1.6);
      const barH = 4;
      const bx = pose.x - barW * 0.5;
      const by = pose.y + drawR + 6;
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
      ctx.fillStyle = '#55e066';
      ctx.fillRect(bx, by, barW * ratio, barH);
      ctx.restore();
    }
  };

  const drawSingleTurret = (turret, index, rotaryYOffset = null, rotaryDepth = undefined) => {
    const tState = turretStates ? turretStates[index] : null;
    const recoil = tState ? (tState.recoilOffset || 0) : 0;
    const baseAimAngle = (turret.mountOnHull && Number.isFinite(unit.hullAngle)) ? unit.hullAngle : angle;

    const rawFill = turret.sameColorAsBody ? fillColor : (turret.fillColor || '#999999');
    const rawStroke = turret.sameColorAsBody ? strokeColor : (turret.strokeColor || '#727272');
    const shaded = (rotaryDepth !== undefined)
      ? getRotaryBarrelColors(rotaryDepth, rawFill, rawStroke)
      : { fill: rawFill, stroke: rawStroke };
    const baseFill = shaded.fill;
    const baseStroke = shaded.stroke;
    const barrelFill = detailFlashTint > 0.005 && typeof baseFill === 'string' ? tintHexColor(baseFill, detailFlashTint) : baseFill;
    const barrelStroke = detailFlashTint > 0.005 && typeof baseStroke === 'string' ? tintHexColor(baseStroke, detailFlashTint * 0.85) : baseStroke;
    const barrelStrokeW = turret.strokeWidth ?? 3.5;

    if (turret.isAutoTurret) {
      const mountAngle = baseAimAngle + turret.angleOffset;
      const xOff = (turret.xOffset || 0) * sizeScale;
      const yOff = (turret.yOffset || 0) * sizeScale;
      const mx = x + Math.cos(mountAngle) * xOff - Math.sin(mountAngle) * yOff;
      const my = y + Math.sin(mountAngle) * xOff + Math.cos(mountAngle) * yOff;
      const aimAngle = (tState && tState.worldAngle !== null && tState.worldAngle !== undefined)
        ? tState.worldAngle
        : mountAngle;
      const mountR = (turret.mountRadius || 11) * sizeScale;

      if ((turret.length || 0) > 0 && (turret.width || 0) > 0) {
        const hasBarrelXOff = (turret.barrelXOffset || 0) > 0;
        const barrelLen = hasBarrelXOff
          ? Math.max(4, turret.length * sizeScale)
          : Math.max(4, (turret.length - recoil) * sizeScale);
        const barrelXOff = (hasBarrelXOff ? Math.max(0, (turret.barrelXOffset || 0) - recoil) : (turret.barrelXOffset || 0)) * sizeScale;
        const barrelWidth = turret.width * sizeScale;
        const frontWidth = (turret.frontWidth || turret.width) * sizeScale;
        const barrelYOff = (rotaryYOffset !== null ? rotaryYOffset : (turret.barrelYOffset || 0)) * sizeScale;
        const barrelOptions = (turret.vertices || turret.lineJoin)
          ? { vertices: turret.vertices, lineJoin: turret.lineJoin, scale: sizeScale }
          : null;

        canvasMgr.drawTurretBarrel(
          mx, my, barrelWidth, barrelLen, aimAngle,
          barrelXOff, barrelYOff, frontWidth,
          barrelFill, barrelStroke, barrelStrokeW, barrelOptions
        );
      }
      if (!turret.hideMount) {
        const rawMountFill = turret.mountSameColorAsBody ? fillColor : (turret.mountFillColor || baseFill);
        const rawMountStroke = turret.mountSameColorAsBody ? strokeColor : (turret.mountStrokeColor || baseStroke);
        const mountFill = detailFlashTint > 0.005 && typeof rawMountFill === 'string' ? tintHexColor(rawMountFill, detailFlashTint) : rawMountFill;
        const mountStroke = detailFlashTint > 0.005 && typeof rawMountStroke === 'string' ? tintHexColor(rawMountStroke, detailFlashTint * 0.85) : rawMountStroke;
        canvasMgr.drawPolygon(mx, my, mountR, 0, 0, mountFill, mountStroke, CONFIG.PLAYER.strokeWidth);
      }
      return;
    }

    const hasXOffset = (turret.xOffset || 0) > 0;
    const barrelLen = hasXOffset
      ? Math.max(4, turret.length * sizeScale)
      : Math.max(4, (turret.length - recoil) * sizeScale);
    const barrelWidth = turret.width * sizeScale;
    const frontWidth = (turret.frontWidth || turret.width) * sizeScale;
    const xOff = (hasXOffset ? Math.max(0, (turret.xOffset || 0) - recoil) : (turret.xOffset || 0)) * sizeScale;
    const yOff = (rotaryYOffset !== null ? rotaryYOffset : (turret.yOffset || 0)) * sizeScale;

    let originX = x;
    let originY = y;
    if (turret.pivotX || turret.pivotY) {
      const px = (turret.pivotX || 0) * sizeScale;
      const py = (turret.pivotY || 0) * sizeScale;
      const cosA = Math.cos(baseAimAngle);
      const sinA = Math.sin(baseAimAngle);
      originX = x + px * cosA - py * sinA;
      originY = y + px * sinA + py * cosA;
    }

    const rotarySeams = (turret.rotaryDrum && chassis.rotaryBarrel)
      ? getRotaryDrumSeamFractions(chassis.rotaryBarrel, Number.isFinite(unit.rotaryPhase) ? unit.rotaryPhase : 0)
      : null;
    const barrelOptions = (turret.vertices || turret.lineJoin || rotarySeams)
      ? {
          ...(turret.vertices ? { vertices: turret.vertices, scale: sizeScale } : {}),
          ...(turret.lineJoin ? { lineJoin: turret.lineJoin } : {}),
          ...(rotarySeams ? { rotarySeams } : {})
        }
      : null;

    canvasMgr.drawTurretBarrel(
      originX, originY, barrelWidth, barrelLen, baseAimAngle + turret.angleOffset,
      xOff, yOff, frontWidth,
      barrelFill, barrelStroke, barrelStrokeW, barrelOptions
    );
  };

  const finishHistoricalModel = () => {
    if (chassis.isCustomTank) {
      const overItems = [];
      for (let i = 0; i < turrets.length; i++) {
        const t = turrets[i];
        if (!t || t.hidden || t.isModelNativeBarrel) continue;
        overItems.push({ kind: 'turret', layer: t.layer ?? 1, turret: t, index: i });
      }
      for (let i = 0; i < customPartsList.length; i++) {
        if ((customPartsList[i].layer ?? 1) > 0) {
          overItems.push({ kind: 'part', layer: customPartsList[i].layer ?? 1, cp: customPartsList[i] });
        }
      }
      overItems.sort((a, b) => (a.layer - b.layer) || (a.kind === b.kind ? 0 : (a.kind === 'turret' ? -1 : 1)));
      for (let i = 0; i < overItems.length; i++) {
        if (overItems[i].kind === 'turret') drawSingleTurret(overItems[i].turret, overItems[i].index);
        else drawCustomPartWorld(overItems[i].cp);
      }
      if (allOrbitShields) {
        for (let i = 0; i < allOrbitShields.length; i++) {
          const os = allOrbitShields[i];
          if (!os) continue;
          const shieldNodes = getOrbitShieldNodes({ orbitShield: os }, x, y, radius, outerArmorTime);
          const drawNodes = detailFlashTint > 0.005
            ? shieldNodes.map(n => ({
                ...n,
                color: tintHexColor(n.color || '#5c5c64', detailFlashTint),
                stroke: tintHexColor(n.stroke || '#343444', detailFlashTint * 0.85)
              }))
            : shieldNodes;
          canvasMgr.drawOrbitShieldNodes(drawNodes, CONFIG.PLAYER.strokeWidth * 0.9);
        }
      }
    }
    if (useOffscreen) {
      canvasMgr.endOffscreenLayer(unitAlpha);
    } else {
      ctx.restore();
    }
    if (opts.showOverlays) {
      drawTankOverlays(canvasMgr, unit, opts);
    }
  };

  if (isHistoricalModel && chassis.isCustomTank) {
    if (allOrbitShields) {
      for (let i = 0; i < allOrbitShields.length; i++) {
        const os = allOrbitShields[i];
        if (!os) continue;
        const shieldCfg = detailFlashTint > 0.005
          ? {
              ...os,
              ringColor: tintHexColor(os.ringColor || '#343444', detailFlashTint),
              ringStroke: tintHexColor(os.ringStroke || '#20202c', detailFlashTint * 0.8)
            }
          : os;
        canvasMgr.drawOrbitShieldRing(x, y, radius, shieldCfg);
      }
    }
    const underParts = customPartsList
      .filter(cp => (cp.layer ?? 1) <= 0)
      .sort((a, b) => (a.layer ?? 0) - (b.layer ?? 0));
    for (let i = 0; i < underParts.length; i++) {
      drawCustomPartWorld(underParts[i]);
    }
  }

  if (customModel === 'gustav') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const left0 = tStates && tStates[6] ? tStates[6] : null;
    const left1 = tStates && tStates[7] ? tStates[7] : null;
    const right0 = tStates && tStates[8] ? tStates[8] : null;
    const right1 = tStates && tStates[9] ? tStates[9] : null;
    const rearLeft0 = tStates && tStates[10] ? tStates[10] : null;
    const rearLeft1 = tStates && tStates[11] ? tStates[11] : null;
    const rearRight0 = tStates && tStates[12] ? tStates[12] : null;
    const rearRight1 = tStates && tStates[13] ? tStates[13] : null;
    const drawAngle = (chassis.realTankPhysics?.fixedTurretToHull && Number.isFinite(unit.hullAngle))
      ? unit.hullAngle
      : angle;
    drawGustavChassis(ctx, x, y, radius, drawAngle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      leftTurretAngle: left0 && Number.isFinite(left0.worldAngle) ? left0.worldAngle : (drawAngle - Math.PI * 0.5),
      leftRecoil0: left0 ? (left0.recoilOffset || 0) : 0,
      leftRecoil1: left1 ? (left1.recoilOffset || 0) : 0,
      rightTurretAngle: right0 && Number.isFinite(right0.worldAngle) ? right0.worldAngle : (drawAngle + Math.PI * 0.5),
      rightRecoil0: right0 ? (right0.recoilOffset || 0) : 0,
      rightRecoil1: right1 ? (right1.recoilOffset || 0) : 0,
      rearLeftTurretAngle: rearLeft0 && Number.isFinite(rearLeft0.worldAngle) ? rearLeft0.worldAngle : (drawAngle - Math.PI * 0.5),
      rearLeftRecoil0: rearLeft0 ? (rearLeft0.recoilOffset || 0) : 0,
      rearLeftRecoil1: rearLeft1 ? (rearLeft1.recoilOffset || 0) : 0,
      rearRightTurretAngle: rearRight0 && Number.isFinite(rearRight0.worldAngle) ? rearRight0.worldAngle : (drawAngle + Math.PI * 0.5),
      rearRightRecoil0: rearRight0 ? (rearRight0.recoilOffset || 0) : 0,
      rearRightRecoil1: rearRight1 ? (rearRight1.recoilOffset || 0) : 0,
      strokeWidth: Math.max(2.2, Math.min(3.8, radius * 0.056))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'vickers') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawVickersChassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      secondaryRecoil,
      coaxHeat: unit.weaponHeat ?? 0,
      coaxOverheated: Boolean(unit.isOverheated),
      strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'panzer3') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const bowState = tStates && tStates[2] ? tStates[2] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawPanzer3Chassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      secondaryRecoil,
      bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
      bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
      coaxHeat: unit.weaponHeat ?? 0,
      coaxOverheated: Boolean(unit.isOverheated),
      strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'sherman') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const bowState = tStates && tStates[2] ? tStates[2] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawShermanChassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      secondaryRecoil,
      bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
      bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
      coaxHeat: unit.weaponHeat ?? 0,
      coaxOverheated: Boolean(unit.isOverheated),
      strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 't34') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const bowState = tStates && tStates[2] ? tStates[2] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawT34Chassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      secondaryRecoil,
      bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
      bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
      coaxHeat: unit.weaponHeat ?? 0,
      coaxOverheated: Boolean(unit.isOverheated),
      strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'pz38t') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const bowState = tStates && tStates[2] ? tStates[2] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawPz38tChassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      secondaryRecoil,
      bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
      bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
      coaxHeat: unit.weaponHeat ?? 0,
      coaxOverheated: Boolean(unit.isOverheated),
      strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'bt7') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const rearState = tStates && tStates[2] ? tStates[2] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawBt7Chassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      secondaryRecoil,
      rearTurretAngle: rearState && Number.isFinite(rearState.worldAngle) ? rearState.worldAngle : (angle + Math.PI),
      rearRecoil: rearState ? (rearState.recoilOffset || 0) : 0,
      coaxHeat: unit.weaponHeat ?? 0,
      coaxOverheated: Boolean(unit.isOverheated),
      strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'm3stuart') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const bowState = tStates && tStates[2] ? tStates[2] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawM3StuartChassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      secondaryRecoil,
      bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
      bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
      coaxHeat: unit.weaponHeat ?? 0,
      coaxOverheated: Boolean(unit.isOverheated),
      strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'crusader') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawCrusaderChassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      secondaryRecoil,
      coaxHeat: unit.weaponHeat ?? 0,
      coaxOverheated: Boolean(unit.isOverheated),
      strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'cromwell') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const bowState = tStates && tStates[2] ? tStates[2] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawCromwellChassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      secondaryRecoil,
      bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
      bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
      coaxHeat: unit.weaponHeat ?? 0,
      coaxOverheated: Boolean(unit.isOverheated),
      strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'churchill') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const bowState = tStates && tStates[2] ? tStates[2] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawChurchillChassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      secondaryRecoil,
      bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
      bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
      coaxHeat: unit.weaponHeat ?? 0,
      coaxOverheated: Boolean(unit.isOverheated),
      strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'blackprince') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const bowState = tStates && tStates[2] ? tStates[2] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawBlackPrinceChassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      secondaryRecoil,
      bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
      bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
      coaxHeat: unit.weaponHeat ?? 0,
      coaxOverheated: Boolean(unit.isOverheated),
      strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'hago') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const bowState = tStates && tStates[1] ? tStates[1] : null;
    const rearState = tStates && tStates[2] ? tStates[2] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawHaGoChassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
      bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
      rearTurretAngle: rearState && Number.isFinite(rearState.worldAngle) ? rearState.worldAngle : (angle + Math.PI * 0.75),
      rearRecoil: rearState ? (rearState.recoilOffset || 0) : 0,
      strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.074))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'chiha') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const bowState = tStates && tStates[1] ? tStates[1] : null;
    const rearState = tStates && tStates[2] ? tStates[2] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawChiHaChassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
      bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
      rearTurretAngle: rearState && Number.isFinite(rearState.worldAngle) ? rearState.worldAngle : (angle + Math.PI),
      rearRecoil: rearState ? (rearState.recoilOffset || 0) : 0,
      strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.072))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'chinu') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const bowState = tStates && tStates[1] ? tStates[1] : null;
    const cupolaState = tStates && tStates[2] ? tStates[2] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawChiNuChassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
      bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
      cupolaAngle: cupolaState && Number.isFinite(cupolaState.worldAngle) ? cupolaState.worldAngle : angle,
      cupolaRecoil: cupolaState ? (cupolaState.recoilOffset || 0) : 0,
      strokeWidth: Math.max(2.0, Math.min(3.6, radius * 0.072))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'chiri') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const bowState = tStates && tStates[1] ? tStates[1] : null;
    const cupolaState = tStates && tStates[2] ? tStates[2] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawChiRiChassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
      bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
      cupolaAngle: cupolaState && Number.isFinite(cupolaState.worldAngle) ? cupolaState.worldAngle : angle,
      cupolaRecoil: cupolaState ? (cupolaState.recoilOffset || 0) : 0,
      strokeWidth: Math.max(2.0, Math.min(3.6, radius * 0.072))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'herrscher') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const cupolaState = tStates && tStates[2] ? tStates[2] : null;
    const bowState = tStates && tStates[3] ? tStates[3] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawHerrscherChassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      secondaryRecoil,
      cupolaAngle: cupolaState && Number.isFinite(cupolaState.worldAngle) ? cupolaState.worldAngle : angle,
      cupolaRecoil: cupolaState ? (cupolaState.recoilOffset || 0) : 0,
      bowCannonAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
      bowCannonRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
      coaxHeat: unit.weaponHeat ?? 0,
      coaxOverheated: Boolean(unit.isOverheated),
      strokeWidth: Math.max(2.0, Math.min(3.6, radius * 0.072))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'kv1') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const rearState = tStates && tStates[2] ? tStates[2] : null;
    const bowState = tStates && tStates[3] ? tStates[3] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawKv1Chassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      secondaryRecoil,
      rearTurretAngle: rearState && Number.isFinite(rearState.worldAngle) ? rearState.worldAngle : (angle + Math.PI),
      rearRecoil: rearState ? (rearState.recoilOffset || 0) : 0,
      bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
      bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
      coaxHeat: unit.weaponHeat ?? 0,
      coaxOverheated: Boolean(unit.isOverheated),
      strokeWidth: Math.max(2.0, Math.min(3.6, radius * 0.072))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'pershing') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const cupolaState = tStates && tStates[2] ? tStates[2] : null;
    const bowState = tStates && tStates[3] ? tStates[3] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawPershingChassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      secondaryRecoil,
      cupolaAngle: cupolaState && Number.isFinite(cupolaState.worldAngle) ? cupolaState.worldAngle : angle,
      cupolaRecoil: cupolaState ? (cupolaState.recoilOffset || 0) : 0,
      bowTurretAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
      bowRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
      coaxHeat: unit.weaponHeat ?? 0,
      coaxOverheated: Boolean(unit.isOverheated),
      strokeWidth: Math.max(2.0, Math.min(3.6, radius * 0.072))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 't28') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const cupolaState = tStates && tStates[2] ? tStates[2] : null;
    const drawAngle = (chassis.realTankPhysics?.fixedTurretToHull && Number.isFinite(unit.hullAngle))
      ? unit.hullAngle
      : angle;
    drawT28Chassis(ctx, x, y, radius, drawAngle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      gunAngle: angle,
      mainRecoil,
      secondaryRecoil,
      cupolaAngle: cupolaState && Number.isFinite(cupolaState.worldAngle) ? cupolaState.worldAngle : drawAngle,
      cupolaRecoil: cupolaState ? (cupolaState.recoilOffset || 0) : 0,
      coaxHeat: unit.weaponHeat ?? 0,
      coaxOverheated: Boolean(unit.isOverheated),
      strokeWidth: Math.max(2.0, Math.min(3.8, radius * 0.068))
    });
    finishHistoricalModel();
    return;
  }

  if (customModel === 'is2') {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const rearState = tStates && tStates[2] ? tStates[2] : null;
    const cupolaState = tStates && tStates[3] ? tStates[3] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawIs2Chassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      secondaryRecoil,
      rearTurretAngle: rearState && Number.isFinite(rearState.worldAngle) ? rearState.worldAngle : (angle + Math.PI),
      rearRecoil: rearState ? (rearState.recoilOffset || 0) : 0,
      cupolaAngle: cupolaState && Number.isFinite(cupolaState.worldAngle) ? cupolaState.worldAngle : angle,
      cupolaRecoil: cupolaState ? (cupolaState.recoilOffset || 0) : 0,
      coaxHeat: unit.weaponHeat ?? 0,
      coaxOverheated: Boolean(unit.isOverheated),
      strokeWidth: Math.max(2.0, Math.min(3.6, radius * 0.072))
    });
    finishHistoricalModel();
    return;
  }

  if (chassis.realTankPhysics && !isBlankOtherworld) {
    const tStates = unit.turretStates || null;
    const mainRecoil = tStates && tStates[0] ? (tStates[0].recoilOffset || 0) : 0;
    const secondaryRecoil = tStates && tStates[1] ? (tStates[1].recoilOffset || 0) : 0;
    const cupolaState = tStates && tStates[2] ? tStates[2] : null;
    const bowState = tStates && tStates[3] ? tStates[3] : null;
    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
    drawRealTankChassis(ctx, x, y, radius, hullAngle, angle, fillColor, strokeColor, {
      bodyFlashTint,
      detailFlashTint,
      trackOffsetL: unit.trackOffsetL || 0,
      trackOffsetR: unit.trackOffsetR || 0,
      mainRecoil,
      secondaryRecoil,
      cupolaAngle: cupolaState && Number.isFinite(cupolaState.worldAngle) ? cupolaState.worldAngle : angle,
      cupolaRecoil: cupolaState ? (cupolaState.recoilOffset || 0) : 0,
      bowCannonAngle: bowState && Number.isFinite(bowState.worldAngle) ? bowState.worldAngle : hullAngle,
      bowCannonRecoil: bowState ? (bowState.recoilOffset || 0) : 0,
      coaxHeat: unit.weaponHeat ?? 0,
      coaxOverheated: Boolean(unit.isOverheated),
      strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.072))
    });
    finishHistoricalModel();
    return;
  }

  if (allOrbitShields) {
    for (let i = 0; i < allOrbitShields.length; i++) {
      const os = allOrbitShields[i];
      if (!os) continue;
      const shieldCfg = detailFlashTint > 0.005
        ? {
            ...os,
            ringColor: tintHexColor(os.ringColor || '#343444', detailFlashTint),
            ringStroke: tintHexColor(os.ringStroke || '#20202c', detailFlashTint * 0.8)
          }
        : os;
      canvasMgr.drawOrbitShieldRing(x, y, radius, shieldCfg);
    }
  }

  for (let i = 0; i < armorLayers.length; i++) {
    const layer = armorLayers[i];
    const outerRadius = (baseRadius * (layer.radiusMultiplier || 1.55)) * activeScale;
    const innerRadius = layer.innerRadiusMultiplier
      ? (baseRadius * layer.innerRadiusMultiplier) * activeScale
      : 0;
    const layerAngle = (layer.initialAngle || 0) + outerArmorTime * (layer.spinSpeed || 0);
    const layerColor = layer.color || '#343444';
    const layerStroke = layer.stroke || '#20202c';
    canvasMgr.drawPolygon(
      x, y, outerRadius,
      layer.sides,
      layerAngle,
      detailFlashTint > 0.005 ? tintHexColor(layerColor, detailFlashTint) : layerColor,
      detailFlashTint > 0.005 ? tintHexColor(layerStroke, detailFlashTint * 0.85) : layerStroke,
      CONFIG.PLAYER.strokeWidth,
      innerRadius,
      layer.shape || null
    );
  }

  for (let i = 0; i < customPartsList.length; i++) {
    if ((customPartsList[i].layer ?? 1) <= 0) drawCustomPartWorld(customPartsList[i]);
  }

  const bodyFill = bodyFlashTint > 0.005 ? tintHexColor(fillColor, bodyFlashTint) : fillColor;
  const bodyStroke = bodyFlashTint > 0.005 ? tintHexColor(strokeColor, bodyFlashTint * 0.85) : strokeColor;
  const rotaryPhase = Number.isFinite(unit.rotaryPhase) ? unit.rotaryPhase : 0;
  const renderParts = chassis.rotaryBarrel
    ? getDynamicTankRenderParts(chassis, turrets, rotaryPhase)
    : getTankRenderParts(chassis, turrets);
  const overItems = [];
  for (let i = 0; i < renderParts.length; i++) {
    const part = renderParts[i];
    if (part.type === 'body') {
      if (isBlankOtherworld) {
        const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : angle;
        const rtp = chassis.realTankPhysics || {};
        drawOtherworldBlankChassis(ctx, x, y, radius, hullAngle, fillColor, strokeColor, {
          bodyFlashTint,
          detailFlashTint,
          trackOffsetL: unit.trackOffsetL || 0,
          trackOffsetR: unit.trackOffsetR || 0,
          hullLengthScale: rtp.hullLengthScale ?? 1.0,
          hullWidthScale: rtp.hullWidthScale ?? 1.0,
          hideBlankBasePlate: Boolean(rtp.hideBlankBasePlate),
          hideBlankTracks: Boolean(rtp.hideBlankTracks),
          strokeWidth: Math.max(2.0, Math.min(3.5, radius * 0.072))
        });
      } else {
        const bodyStarRatio = (chassis.sides === 3) ? 0.28 : ((chassis.sides === 4) ? 0.36 : 0.45);
        const bodyInnerR = (chassis.bodyIsStar && (chassis.sides || 0) >= 3) ? radius * bodyStarRatio : 0;
        canvasMgr.drawPolygon(
          x, y, radius,
          chassis.sides,
          angle + (chassis.bodyAngleOffset || 0),
          bodyFill,
          bodyStroke,
          CONFIG.PLAYER.strokeWidth,
          bodyInnerR
        );
        if (chassis.bodyEmblem) {
          const emblemCfg = detailFlashTint > 0.005
            ? {
                ...chassis.bodyEmblem,
                color: tintHexColor(chassis.bodyEmblem.color || '#ffffff', detailFlashTint),
                stroke: tintHexColor(chassis.bodyEmblem.stroke || '#727272', detailFlashTint * 0.85)
              }
            : chassis.bodyEmblem;
          canvasMgr.drawBodyEmblem(x, y, radius, angle, emblemCfg, CONFIG.PLAYER.strokeWidth * 0.9, outerArmorTime);
        }
      }
    } else if ((part.turret?.layer ?? 0) > 0) {
      overItems.push({ kind: 'turret', layer: part.turret.layer ?? 1, part });
    } else {
      drawSingleTurret(part.turret, part.index, part.rotaryYOffset ?? null, part.rotaryDepth);
    }
  }

  for (let i = 0; i < customPartsList.length; i++) {
    if ((customPartsList[i].layer ?? 1) > 0) {
      overItems.push({ kind: 'part', layer: customPartsList[i].layer ?? 1, cp: customPartsList[i] });
    }
  }
  overItems.sort((a, b) => (a.layer - b.layer) || (a.kind === b.kind ? 0 : (a.kind === 'turret' ? -1 : 1)));
  for (let i = 0; i < overItems.length; i++) {
    const item = overItems[i];
    if (item.kind === 'turret') {
      drawSingleTurret(item.part.turret, item.part.index, item.part.rotaryYOffset ?? null, item.part.rotaryDepth);
    } else {
      drawCustomPartWorld(item.cp);
    }
  }

  if (allOrbitShields) {
    for (let i = 0; i < allOrbitShields.length; i++) {
      const os = allOrbitShields[i];
      if (!os) continue;
      const shieldNodes = getOrbitShieldNodes({ orbitShield: os }, x, y, radius, outerArmorTime);
      const drawNodes = detailFlashTint > 0.005
        ? shieldNodes.map(n => ({
            ...n,
            color: tintHexColor(n.color || '#5c5c64', detailFlashTint),
            stroke: tintHexColor(n.stroke || '#343444', detailFlashTint * 0.85)
          }))
        : shieldNodes;
      canvasMgr.drawOrbitShieldNodes(drawNodes, CONFIG.PLAYER.strokeWidth * 0.9);
    }
  }

  if (useOffscreen) {
    canvasMgr.endOffscreenLayer(unitAlpha);
  } else {
    ctx.restore();
  }

  if (opts.showOverlays) {
    drawTankOverlays(canvasMgr, unit, opts);
  }
}

/**
 * Shared tank overlay renderer (dash charge arc, name, health bar, dash ring,
 * ally speech bubble, and debug hitbox) used identically by Singleplayer and Co-op.
 */
export function drawTankOverlays(canvasMgr, unit, opts = {}) {
  if (!unit || unit.dead || unit.destroyed || unit.isSpectating || unit.isDying) return;

  const isHuman = opts.isHuman !== false;
  const isSelf = Boolean(opts.isSelf);
  const debugMode = Boolean(opts.debugMode);
  const dashHud = opts.dashHud || null;

  const x = unit.x;
  const y = unit.y;
  const isDowned = Boolean(unit.isDowned);
  const isSpawning = Boolean(unit.isSpawning);
  const cloakAlpha = isDowned ? 1.0 : (unit.cloakAlpha !== undefined ? unit.cloakAlpha : 1.0);
  const spawnAlpha = isSpawning ? (unit.spawnAlpha ?? 1.0) : 1.0;
  const unitAlpha = Math.max(0, Math.min(1.0, (isDowned ? 0.62 : spawnAlpha) * cloakAlpha));
  if (unitAlpha <= 0.002) return;

  const baseRadius = unit.radius || CONFIG.PLAYER.baseRadius || 25;
  const activeScale = isSpawning ? (unit.spawnScale ?? 1.0) : 1.0;
  const radius = baseRadius * activeScale;
  const chassisKey = unit.activeChassis || 'basic';
  const chassis = CONFIG.CHASSIS[chassisKey] || CONFIG.CHASSIS.basic;
  const ctx = canvasMgr.ctx;

  // Universal dash charge arc (local human player only)
  if (isHuman && isSelf && !isDowned && dashHud) {
    const isSmasherDash = Boolean(dashHud.hasDashAbility) || chassisKey === 'smasher';
    if (!isSmasherDash) {
      ctx.save();
      ctx.globalAlpha = Math.max(0.35, cloakAlpha) * spawnAlpha;
      canvasMgr.drawDashChargeArc(
        x,
        y,
        radius,
        dashHud.universalDashCharges,
        dashHud.universalDashMaxCharges,
        dashHud.universalDashCooldownTimer,
        dashHud.universalDashCooldownDurationSec,
        (unit.dashTimer || 0) > 0
      );
      ctx.restore();
    }
  }

  // Active dash pulse ring
  if ((unit.dashTimer || 0) > 0) {
    const dashDur = unit.dashDuration || CONFIG.WEAPONS.smasherDashDuration || 0.45;
    const dashProgress = Math.max(0, Math.min(1, unit.dashTimer / dashDur));
    const ringRadius = radius * (1.15 + (1.0 - dashProgress) * 0.7);
    ctx.save();
    ctx.globalAlpha = dashProgress * 0.85;
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(x, y, ringRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  if (isHuman) {
    if (cloakAlpha > 0.12) {
      ctx.save();
      ctx.globalAlpha = cloakAlpha * spawnAlpha;
      const baseName = unit.name || 'Tank';
      const label = (!isSelf && unit.isHost) ? `${baseName} [HOST]` : baseName;
      canvasMgr.drawPlayerNameAbove(x, y, label, radius);
      if (!isDowned || isSelf) {
        canvasMgr.drawPlayerHealthBar(x, y, unit.hp, unit.maxHp, radius);
      }
      ctx.restore();
    }

    if (unit.chatText && (unit.chatTimer || 0) > 0) {
      drawPlayerChatBubble(ctx, unit, Math.max(0.85, cloakAlpha * spawnAlpha));
    }
  } else {
    ctx.save();
    ctx.globalAlpha = 1.0;
    const label = `${unit.name || 'Ally'} · ${chassis.name}`;
    canvasMgr.drawPlayerNameAbove(x, y, label, radius);
    if (!isDowned) {
      canvasMgr.drawPlayerHealthBar(x, y, unit.hp, unit.maxHp, radius);
    }
    ctx.restore();

    if (unit.chatText && (unit.chatTimer || 0) > 0) {
      AllyTank.prototype.drawSpeechBubble.call(unit, ctx, Math.max(0.8, cloakAlpha));
    }
  }

  if (debugMode) {
    canvasMgr.drawDebugCircle(x, y, radius, isHuman ? '#ff0055' : '#00ff88');
    if (isSelf && opts.mouseWorld) {
      canvasMgr.drawDebugCircle(opts.mouseWorld.x, opts.mouseWorld.y, 12, '#00ff88');
    }
  }
}

function wrapChatBubbleLines(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return [text];
  const words = text.split(' ');
  const lines = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else if (!current) {
      // Single long word without spaces: split cleanly
      let chunk = '';
      for (let c = 0; c < word.length; c++) {
        const nextChunk = chunk + word[c];
        if (ctx.measureText(nextChunk).width > maxWidth && chunk) {
          lines.push(chunk);
          chunk = word[c];
        } else {
          chunk = nextChunk;
        }
      }
      current = chunk;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
}

/**
 * White speech bubble above human players in multiplayer, matching
 * the shape, tail, shadow, typography, and pop-in/fade-out animation
 * of allied and enemy AI speech bubbles.
 */
export function drawPlayerChatBubble(ctx, unit, alphaScale = 1.0) {
  if (!unit || !unit.chatText || (unit.chatTimer || 0) <= 0) return;

  const totalDuration = unit.chatDuration || 3.6;
  const remaining = unit.chatTimer;
  const elapsed = Math.max(0, totalDuration - remaining);
  const fadeInDuration = 0.20;
  const fadeOutDuration = 0.40;

  let alpha = 1.0;
  let scale = 1.0;
  let yOffset = 0;

  if (elapsed < fadeInDuration) {
    const p = Math.max(0, Math.min(1.0, elapsed / fadeInDuration));
    alpha = p;
    scale = 0.55 + 0.45 * (1 - Math.pow(1 - p, 3));
    yOffset = (1 - p) * 10;
  } else if (remaining < fadeOutDuration) {
    const p = Math.max(0, remaining / fadeOutDuration);
    alpha = p;
    scale = 0.94 + 0.06 * p;
    yOffset = (1 - p) * -10;
  }

  if (alpha <= 0.005 || scale <= 0.005) return;

  ctx.save();
  ctx.font = "bold 16px 'Exo 2', sans-serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lines = wrapChatBubbleLines(ctx, unit.chatText, 320);
  let maxLineWidth = 0;
  for (let i = 0; i < lines.length; i++) {
    const w = ctx.measureText(lines[i]).width;
    if (w > maxLineWidth) maxLineWidth = w;
  }

  const lineHeight = 20;
  const bubbleWidth = Math.max(96, maxLineWidth + 32);
  const bubbleHeight = lines.length === 1 ? 32 : (lines.length * lineHeight + 14);
  const r = 10;
  const halfW = bubbleWidth / 2;
  const halfH = bubbleHeight / 2;

  const bubbleY = unit.y - unit.radius - 34 - halfH + yOffset;
  ctx.translate(unit.x, bubbleY);
  ctx.scale(scale, scale);
  ctx.globalAlpha = Math.max(0, Math.min(1.0, alpha * alphaScale));

  ctx.beginPath();
  ctx.moveTo(-halfW + r, -halfH);
  ctx.lineTo(halfW - r, -halfH);
  ctx.arcTo(halfW, -halfH, halfW, -halfH + r, r);
  ctx.lineTo(halfW, halfH - r);
  ctx.arcTo(halfW, halfH, halfW - r, halfH, r);
  ctx.lineTo(7, halfH);
  ctx.lineTo(0, halfH + 9);
  ctx.lineTo(-7, halfH);
  ctx.lineTo(-halfW + r, halfH);
  ctx.arcTo(-halfW, halfH, -halfW, halfH - r, r);
  ctx.lineTo(-halfW, -halfH + r);
  ctx.arcTo(-halfW, -halfH, -halfW + r, -halfH, r);
  ctx.closePath();

  ctx.shadowColor = 'rgba(0, 0, 0, 0.30)';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = -2;
  ctx.shadowOffsetY = 3;

  ctx.fillStyle = 'rgba(255, 255, 255, 0.97)';
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  ctx.lineWidth = 2.6;
  ctx.strokeStyle = '#1e293b';
  ctx.stroke();

  ctx.fillStyle = '#0f172a';
  const startY = -((lines.length - 1) * lineHeight) / 2 + 0.5;
  for (let i = 0; i < lines.length; i++) {
    ctx.fillText(lines[i], 0, startY + i * lineHeight);
  }

  ctx.restore();
}

/**
 * Shared downed/revive indicator ring used identically by Singleplayer and Co-op.
 */
export function drawUnitDownedRing(ctx, unit, label) {
  if (!unit || !unit.isDowned || unit.isDying || unit.dead || unit.destroyed) return;

  const reviveRadius = CONFIG.ALLIES.reviveRadius || 105;
  const reviveDuration = CONFIG.ALLIES.reviveDuration || 5.0;
  const bleedoutDuration = CONFIG.ALLIES.bleedoutDuration || 15.0;

  const bleedRatio = Math.max(0, Math.min(1, (unit.downedTimer || 0) / bleedoutDuration));
  const revRatio = Math.max(0, Math.min(1, (unit.reviveProgress || 0) / reviveDuration));
  const pulse = 0.72 + Math.sin(performance.now() * 0.008) * 0.28;

  ctx.save();
  ctx.beginPath();
  ctx.arc(unit.x, unit.y, reviveRadius, 0, Math.PI * 2);
  ctx.fillStyle = unit.isBeingRevived ? 'rgba(52, 211, 153, 0.10)' : 'rgba(239, 68, 68, 0.08)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = unit.isBeingRevived
    ? `rgba(52, 211, 153, ${0.85 * pulse})`
    : `rgba(248, 113, 113, ${0.75 * pulse})`;
  ctx.stroke();
  ctx.setLineDash([]);

  const arcR = (unit.radius || 25) + 12;
  ctx.beginPath();
  ctx.arc(unit.x, unit.y, arcR, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * bleedRatio);
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#ef4444';
  ctx.stroke();

  if (revRatio > 0.005) {
    ctx.beginPath();
    ctx.arc(unit.x, unit.y, arcR + 6, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * revRatio);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#34d399';
    ctx.stroke();
  }

  ctx.font = "900 12px 'Exo 2', sans-serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const statusText = unit.isBeingRevived
    ? `REVIVING ${Math.round(revRatio * 100)}%`
    : `${label} DOWNED ${Math.ceil(unit.downedTimer || 0)}s`;
  const textY = unit.y + (unit.radius || 25) + 26;
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.strokeText(statusText, unit.x, textY);
  ctx.fillStyle = unit.isBeingRevived ? '#6ee7b7' : '#fca5a5';
  ctx.fillText(statusText, unit.x, textY);
  ctx.restore();
}

/**
 * Shared mobile aim ray & target lock-on brackets used identically by Singleplayer and Co-op.
 */
export function drawMobileAimReticle(ctx, player, mobileControls, state) {
  if (!mobileControls || !mobileControls.isMobile || !mobileControls.inGameActive) return;
  if (!player || player.isDying || player.isDowned || player.isSpectating || state.isGameOver || state.inMenu) return;

  const aim = mobileControls.aimState;
  const target = aim.assistTarget;
  const showRay = Boolean((aim.active && aim.magnitude >= 0.14 && !state.autoSpin) || target);

  if (showRay) {
    const aimAng = Number.isFinite(player.angle) ? player.angle : aim.angle;
    const startDist = (player.radius || 25) + 14;
    let endDist = 340;
    if (target) {
      const targetDist = Math.hypot((target.leadX ?? target.x) - player.x, (target.leadY ?? target.y) - player.y);
      endDist = Math.max(startDist + 30, Math.min(720, targetDist));
    }

    const sx = player.x + Math.cos(aimAng) * startDist;
    const sy = player.y + Math.sin(aimAng) * startDist;
    const ex = player.x + Math.cos(aimAng) * endDist;
    const ey = player.y + Math.sin(aimAng) * endDist;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.setLineDash([10, 8]);
    ctx.lineWidth = aim.isFiring ? 2.6 : 2.2;
    ctx.strokeStyle = aim.isFiring
      ? 'rgba(241, 78, 84, 0.72)'
      : (target ? 'rgba(245, 158, 11, 0.68)' : 'rgba(0, 178, 225, 0.58)');
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.beginPath();
    ctx.arc(ex, ey, aim.isFiring ? 5 : 4, 0, Math.PI * 2);
    ctx.fillStyle = aim.isFiring
      ? 'rgba(241, 78, 84, 0.85)'
      : (target ? 'rgba(245, 158, 11, 0.85)' : 'rgba(0, 178, 225, 0.75)');
    ctx.fill();
    ctx.restore();
  }

  if (target) {
    const r = (target.radius || 24) + 11;
    const bracketLen = Math.max(8, Math.min(18, r * 0.36));
    const isLock = mobileControls.aimAssistMode === 'lock';
    const bracketColor = isLock ? '#f59e0b' : '#00b2e1';

    ctx.save();
    ctx.strokeStyle = bracketColor;
    ctx.lineWidth = 2.8;
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      const a0 = i * (Math.PI / 2) + Math.PI / 4;
      const cx = target.x;
      const cy = target.y;
      const x1 = cx + Math.cos(a0 - 0.22) * r;
      const y1 = cy + Math.sin(a0 - 0.22) * r;
      const xm = cx + Math.cos(a0) * (r + bracketLen * 0.22);
      const ym = cy + Math.sin(a0) * (r + bracketLen * 0.22);
      const x2 = cx + Math.cos(a0 + 0.22) * r;
      const y2 = cy + Math.sin(a0 + 0.22) * r;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(xm, ym);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    if (target.leadX !== undefined && Math.hypot(target.leadX - target.x, target.leadY - target.y) > 8) {
      ctx.beginPath();
      ctx.arc(target.leadX, target.leadY, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = bracketColor;
      ctx.fill();
    }
    ctx.restore();
  }
}

/**
 * Unified Singleplayer & Co-op arena rendering pipeline.
 * Runs the exact same Terrain/Grid -> Shadow Entity Pass -> Particles -> Bloom Post-Process
 * -> Overlay Pass -> Screen-Space Pointers sequence for every game mode.
 */
export function renderArenaScene(canvasMgr, camera, callbacks) {
  canvasMgr.clear();
  canvasMgr.drawGrid(camera, CONFIG.ARENA.gridSize);

  const waveAtmo = Math.max(0, Math.min(1, Number(callbacks.waveAtmosphere) || 0));
  const nowSec = Number.isFinite(callbacks.nowSec)
    ? callbacks.nowSec
    : (typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.001;
  const paused = Boolean(callbacks.paused);
  const puddleWetness = updateRainPuddleWetness(waveAtmo, nowSec, paused);
  const hasGroundDecals = typeof callbacks.drawGroundDecals === 'function';
  const hasPuddlePass = puddleWetness > 0.002 || waveAtmo > 0.14;

  if (hasPuddlePass || hasGroundDecals) {
    canvasMgr.beginCamera(camera);
    if (hasPuddlePass) {
      drawWorldRainPuddles(canvasMgr, waveAtmo, nowSec, {
        wetness: puddleWetness,
        terrainSeed: getTerrainSeed()
      });
    }
    if (hasGroundDecals) {
      callbacks.drawGroundDecals(canvasMgr);
    }
    canvasMgr.endCamera();
  }

  const useEntityPass = typeof canvasMgr.needsOffscreenEntityPass === 'function'
    ? canvasMgr.needsOffscreenEntityPass()
    : Boolean(canvasMgr.shadowsEnabled || canvasMgr.bloomEnabled);
  if (useEntityPass) {
    canvasMgr.beginShadowEntityPass(camera);
    callbacks.drawEntities(canvasMgr);
    canvasMgr.endShadowEntityPass(camera);
  } else {
    canvasMgr.beginCamera(camera);
    callbacks.drawEntities(canvasMgr);
    canvasMgr.endCamera();
  }

  if (typeof callbacks.drawParticles === 'function') {
    canvasMgr.beginCamera(camera);
    callbacks.drawParticles(canvasMgr);
    canvasMgr.endCamera();
  }

  if (typeof canvasMgr.drawCloudShadows === 'function') {
    canvasMgr.drawCloudShadows(camera, undefined, waveAtmo);
  }

  if (typeof canvasMgr.applyBloomPostProcess === 'function') {
    canvasMgr.applyBloomPostProcess(camera, waveAtmo);
  }

  if (typeof callbacks.drawCanopies === 'function') {
    canvasMgr.beginCamera(camera);
    callbacks.drawCanopies(canvasMgr);
    canvasMgr.endCamera();
  }

  if (typeof callbacks.drawBeforeElevated === 'function') {
    canvasMgr.beginCamera(camera);
    callbacks.drawBeforeElevated(canvasMgr);
    canvasMgr.endCamera();
  }

  if (typeof callbacks.drawElevatedEntities === 'function') {
    const shouldDrawElevated = typeof callbacks.hasElevatedEntities === 'function'
      ? Boolean(callbacks.hasElevatedEntities(canvasMgr))
      : true;
    if (shouldDrawElevated) {
      if (useEntityPass) {
        canvasMgr.beginShadowEntityPass(camera);
        callbacks.drawElevatedEntities(canvasMgr);
        canvasMgr.endShadowEntityPass(camera, { shadowScale: 1.75, skipBloomFlag: true });
      } else {
        canvasMgr.beginCamera(camera);
        callbacks.drawElevatedEntities(canvasMgr);
        canvasMgr.endCamera();
      }
    }
  }

  if (typeof callbacks.drawOverlays === 'function') {
    canvasMgr.beginCamera(camera);
    callbacks.drawOverlays(canvasMgr);
    canvasMgr.endCamera();
  }

  if (callbacks.waveAtmosphere > 0.005) {
    drawWaveAtmosphereOverlay(canvasMgr, callbacks.waveAtmosphere, {
      onThunderStrike: callbacks.onThunderStrike
    });
  }

  if (typeof callbacks.drawScreenSpace === 'function') {
    callbacks.drawScreenSpace(canvasMgr, camera);
  }
}

let _waveGrainTile = null;
let _rainSeeds = null;
let _stormState = {
  nextStrikeAtSec: 0,
  strikeStartSec: -999,
  strikeAngleX: 0.5,
  strikeAngleY: 0.12,
  strikeStrength: 1.0,
  hasSecondPulse: false
};

// Gradual rainwater puddle accumulation & reusable batch buffers (zero per-frame allocs).
const GROUND_TICK_CELL_SIZE = 136;
const MAX_BATCHED_TICKS = 160;
const _rainSurfaceOut = { riverWater: 0, riverFlowAngle: 0, puddleWater: 0 };
const _rainPuddleState = {
  wetness: 0,
  lastNowSec: 0,
  hasTimestamp: false
};
const _tickX = new Float32Array(MAX_BATCHED_TICKS);
const _tickY = new Float32Array(MAX_BATCHED_TICKS);
const _tickR = new Float32Array(MAX_BATCHED_TICKS);
const _tickInnerR = new Float32Array(MAX_BATCHED_TICKS);
const _tickAngle = new Float32Array(MAX_BATCHED_TICKS);
const _tickNorm = new Float32Array(MAX_BATCHED_TICKS);
const _tickKind = new Uint8Array(MAX_BATCHED_TICKS); // 0 = ground, 1 = puddle, 2 = river
const _tickBucket = new Uint8Array(MAX_BATCHED_TICKS); // 0 = fresh, 1 = mid, 2 = fading

export function resetRainPuddles() {
  _rainPuddleState.wetness = 0;
  _rainPuddleState.lastNowSec = 0;
  _rainPuddleState.hasTimestamp = false;
}

export function getRainPuddleWetness() {
  return _rainPuddleState.wetness;
}

function clamp01(v) {
  return v <= 0 ? 0 : (v >= 1 ? 1 : v);
}

function puddleHashInt(x, y, seed) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(seed | 0, 2246822519);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

function puddleHash01(seed, a, b) {
  return puddleHashInt(a, b, seed) / 4294967296;
}

export function updateRainPuddleWetness(waveAtmo, nowSec, paused = false) {
  const safeNow = Number.isFinite(nowSec) ? nowSec : 0;
  if (!_rainPuddleState.hasTimestamp) {
    _rainPuddleState.lastNowSec = safeNow;
    _rainPuddleState.hasTimestamp = true;
    return _rainPuddleState.wetness;
  }

  const rawDt = safeNow - _rainPuddleState.lastNowSec;
  _rainPuddleState.lastNowSec = safeNow;
  if (paused || rawDt <= 0) {
    return _rainPuddleState.wetness;
  }

  // Clamp dt so tab switches never cause puddles to pop in instantly.
  const dt = Math.min(0.1, rawDt);
  const atmo = clamp01(Number(waveAtmo) || 0);

  if (atmo > 0.14) {
    const rainIntensity = clamp01((atmo - 0.14) / 0.86);
    const fillRate = 0.004 + rainIntensity * 0.0095; // ~74s storm soak, ~3m light drizzle
    _rainPuddleState.wetness = Math.min(1, _rainPuddleState.wetness + fillRate * dt);
  } else {
    const dryRate = 0.008; // slow evaporation after rain stops
    _rainPuddleState.wetness = Math.max(0, _rainPuddleState.wetness - dryRate * dt);
  }

  return _rainPuddleState.wetness;
}

function drawWorldGroundAndRiverRainTicks(ctx, bounds, rainIntensity, wetness, nowSec, terrainSeed, themeName, isLight, isMobile, isLowMobile) {
  const minCX = Math.floor(bounds.minX / GROUND_TICK_CELL_SIZE);
  const maxCX = Math.floor(bounds.maxX / GROUND_TICK_CELL_SIZE);
  const minCY = Math.floor(bounds.minY / GROUND_TICK_CELL_SIZE);
  const maxCY = Math.floor(bounds.maxY / GROUND_TICK_CELL_SIZE);
  const slotsPerCell = isLowMobile ? 1 : (isMobile ? 1 : 2);
  const densityThreshold = (isLowMobile ? 0.34 : (isMobile ? 0.56 : 0.76)) * (0.40 + rainIntensity * 0.60);
  const baseRate = 0.85 + rainIntensity * 0.65;
  const rainFactor = 0.44 + rainIntensity * 0.56;
  const wetBoost = 0.80 + wetness * 0.30;

  let count = 0;
  for (let cy = minCY; cy <= maxCY && count < MAX_BATCHED_TICKS; cy++) {
    for (let cx = minCX; cx <= maxCX && count < MAX_BATCHED_TICKS; cx++) {
      for (let slot = 0; slot < slotsPerCell && count < MAX_BATCHED_TICKS; slot++) {
        const cellHash = puddleHashInt(cx, cy, terrainSeed ^ (slot === 0 ? 0x41a7e1 : 0x7f3b59));
        if ((cellHash & 1023) / 1024 > densityThreshold) continue;

        const phase = ((cellHash >>> 10) & 1023) / 1024;
        const speedMul = 0.76 + (((cellHash >>> 20) & 255) / 255) * 0.54;
        const t = nowSec * baseRate * speedMul + phase;
        const cycle = Math.floor(t);
        const age = t - cycle;
        // Early-out before any surface or trig work.
        if (age > 0.74) continue;

        const jx = puddleHash01(cellHash, cycle, 11);
        const jy = puddleHash01(cellHash, cycle, 23);
        const wx = (cx + 0.08 + jx * 0.84) * GROUND_TICK_CELL_SIZE;
        const wy = (cy + 0.08 + jy * 0.84) * GROUND_TICK_CELL_SIZE;
        const surf = sampleCachedRainSurface(wx, wy, wetness, themeName, terrainSeed, _rainSurfaceOut);

        let kind = 0;
        let norm = 0;
        let x = wx;
        let y = wy;
        let r = 0;
        let innerR = 0;

        if (surf.riverWater > 0.14) {
          kind = 2;
          norm = age / 0.74;
          const drift = norm * 6.5 * surf.riverWater;
          x = wx + Math.cos(surf.riverFlowAngle) * drift;
          y = wy + Math.sin(surf.riverFlowAngle) * drift;
          const maxR = 13.0 + jx * 4.5;
          r = 2.0 + norm * maxR;
          if (!isLowMobile && norm > 0.24 && norm < 0.90) {
            innerR = 1.6 + ((norm - 0.24) / 0.66) * maxR * 0.70;
          }
        } else if (surf.puddleWater > 0.14) {
          if (age > 0.72) continue;
          kind = 1;
          norm = age / 0.72;
          const maxR = 11.5 + jx * 4.5;
          r = 1.8 + norm * maxR;
          if (!isLowMobile && norm > 0.24 && norm < 0.90) {
            innerR = 1.4 + ((norm - 0.24) / 0.66) * maxR * 0.70;
          }
        } else {
          if (age > 0.52) continue;
          kind = 0;
          norm = age / 0.52;
          r = 2.4 + norm * (6.6 + wetness * 2.2);
        }

        _tickX[count] = x;
        _tickY[count] = y;
        _tickR[count] = r;
        _tickInnerR[count] = innerR;
        _tickAngle[count] = puddleHash01(cellHash, cycle, 37) * Math.PI * 2;
        _tickNorm[count] = norm;
        _tickKind[count] = kind;
        _tickBucket[count] = norm < 0.33 ? 0 : (norm < 0.67 ? 1 : 2);
        count++;
      }
    }
  }

  if (count === 0) return;

  ctx.lineCap = 'round';
  const bucketFade = [0.85, 0.50, 0.20];

  // 1. Batched outer circular rings (3 alpha buckets x 2 styles = max 6 stroke calls).
  for (let b = 0; b < 3; b++) {
    const fade = bucketFade[b] * rainFactor;
    // Water rings (puddles + river)
    ctx.strokeStyle = isLight
      ? `rgba(232, 246, 255, ${(fade * 0.66).toFixed(3)})`
      : `rgba(204, 230, 252, ${(fade * 0.62).toFixed(3)})`;
    ctx.lineWidth = b === 0 ? 1.65 : (b === 1 ? 1.3 : 1.0);
    ctx.beginPath();
    let any = false;
    for (let i = 0; i < count; i++) {
      if (_tickBucket[i] !== b || _tickKind[i] === 0) continue;
      const x = _tickX[i];
      const y = _tickY[i];
      const r = _tickR[i];
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
      any = true;
    }
    if (any) ctx.stroke();

    // Ground circular rings
    ctx.strokeStyle = isLight
      ? `rgba(38, 54, 70, ${(fade * wetBoost * 0.44).toFixed(3)})`
      : `rgba(202, 224, 244, ${(fade * wetBoost * 0.46).toFixed(3)})`;
    ctx.lineWidth = b === 0 ? 1.55 : (b === 1 ? 1.25 : 1.0);
    ctx.beginPath();
    any = false;
    for (let i = 0; i < count; i++) {
      if (_tickBucket[i] !== b || _tickKind[i] !== 0) continue;
      const x = _tickX[i];
      const y = _tickY[i];
      const r = _tickR[i];
      ctx.moveTo(x + r, y);
      ctx.arc(x, y, r, 0, Math.PI * 2);
      any = true;
    }
    if (any) ctx.stroke();
  }

  // 2. Batched trailing inner concentric circles on water (puddles + river).
  if (!isLowMobile) {
    ctx.strokeStyle = isLight
      ? `rgba(224, 242, 252, ${(0.36 * rainFactor).toFixed(3)})`
      : `rgba(186, 218, 244, ${(0.34 * rainFactor).toFixed(3)})`;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    let any = false;
    for (let i = 0; i < count; i++) {
      const ir = _tickInnerR[i];
      if (ir <= 0) continue;
      const x = _tickX[i];
      const y = _tickY[i];
      ctx.moveTo(x + ir, y);
      ctx.arc(x, y, ir, 0, Math.PI * 2);
      any = true;
    }
    if (any) ctx.stroke();
  }

  // 3. Batched pinpoint impact dots.
  ctx.fillStyle = isLight
    ? `rgba(238, 248, 255, ${(0.72 * rainFactor).toFixed(3)})`
    : `rgba(224, 242, 255, ${(0.72 * rainFactor).toFixed(3)})`;
  ctx.beginPath();
  let anyDot = false;
  for (let i = 0; i < count; i++) {
    const norm = _tickNorm[i];
    if (norm >= 0.18) continue;
    const x = _tickX[i];
    const y = _tickY[i];
    const dr = (_tickKind[i] === 0 ? 1.45 : 1.85) - norm * 3.0;
    if (dr <= 0.2) continue;
    ctx.moveTo(x + dr, y);
    ctx.arc(x, y, dr, 0, Math.PI * 2);
    anyDot = true;
  }
  if (anyDot) ctx.fill();

  // 4. Batched top-down radial splash burst ticks (4 short spokes per fresh impact).
  ctx.strokeStyle = isLight
    ? `rgba(232, 244, 255, ${(0.56 * rainFactor).toFixed(3)})`
    : `rgba(230, 242, 255, ${(0.60 * rainFactor).toFixed(3)})`;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  let anyTick = false;
  for (let i = 0; i < count; i++) {
    const norm = _tickNorm[i];
    if (norm >= 0.28 || (_tickKind[i] === 1 && isLowMobile)) continue;
    const x = _tickX[i];
    const y = _tickY[i];
    const baseA = _tickAngle[i];
    const inner = 1.6 + norm * 4.6;
    const outer = inner + 2.3 + (1 - norm) * 2.0;
    for (let k = 0; k < 4; k++) {
      const a = baseA + k * (Math.PI * 0.5);
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      ctx.moveTo(x + ca * inner, y + sa * inner);
      ctx.lineTo(x + ca * outer, y + sa * outer);
    }
    anyTick = true;
  }
  if (anyTick) ctx.stroke();

  if (isLight && anyTick) {
    ctx.strokeStyle = `rgba(36, 52, 68, ${(0.24 * rainFactor).toFixed(3)})`;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const norm = _tickNorm[i];
      if (norm >= 0.28 || _tickKind[i] !== 0) continue;
      const x = _tickX[i] + 0.5;
      const y = _tickY[i] + 0.5;
      const baseA = _tickAngle[i];
      const inner = 1.6 + norm * 4.6;
      const outer = inner + 2.1 + (1 - norm) * 1.8;
      for (let k = 0; k < 4; k++) {
        const a = baseA + k * (Math.PI * 0.5);
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        ctx.moveTo(x + ca * inner, y + sa * inner);
        ctx.lineTo(x + ca * outer, y + sa * outer);
      }
    }
    ctx.stroke();
  }
}

/**
 * Draws gradual Perlin-noise world-space rain puddles and batched circular top-down rain splashes/ripples.
 * Caller must invoke inside canvasMgr.beginCamera(camera) / endCamera().
 */
export function drawWorldRainPuddles(canvasMgr, waveAtmo, nowSec, options = null) {
  const ctx = canvasMgr?.ctx;
  const bounds = canvasMgr?._camBounds;
  if (!ctx || !bounds) return;

  const atmo = clamp01(Number(waveAtmo) || 0);
  const wetness = options?.wetness !== undefined
    ? clamp01(Number(options.wetness) || 0)
    : _rainPuddleState.wetness;
  const rainIntensity = atmo > 0.14 ? clamp01((atmo - 0.14) / 0.86) : 0;

  if (wetness <= 0.002 && rainIntensity <= 0.01) return;

  const themeName = canvasMgr?.theme === 'dark' ? 'dark' : 'light';
  const isLight = themeName === 'light';
  const isMobile = Boolean(canvasMgr?.isMobile);
  const isLowMobile = Boolean(isMobile && canvasMgr.mobileQualityTier >= 2);
  const terrainSeed = options?.terrainSeed !== undefined ? options.terrainSeed : getTerrainSeed();
  const stormP = atmo > 0.52 ? clamp01((atmo - 0.52) / 0.48) : 0;
  const flash = peekThunderFlash(nowSec, stormP);

  ctx.save();

  // Warm cached puddle+river chunks first so tick rendering uses O(1) lookups.
  drawWorldRainPuddlesNoiseLayer(
    ctx,
    themeName,
    bounds.minX,
    bounds.minY,
    bounds.maxX,
    bounds.maxY,
    wetness,
    terrainSeed,
    flash
  );

  // World-space top-down circular rain splashes & concentric ripples across ground, puddles, and rivers.
  if (rainIntensity > 0.01) {
    drawWorldGroundAndRiverRainTicks(ctx, bounds, rainIntensity, wetness, nowSec, terrainSeed, themeName, isLight, isMobile, isLowMobile);
  }

  ctx.restore();
}

function getRainSeeds() {
  if (_rainSeeds) return _rainSeeds;
  const count = 240;
  const seeds = [];
  let s = 0x2c1b3c6d;
  const rand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  for (let i = 0; i < count; i++) {
    const isNear = i % 4 === 0;
    seeds.push({
      x: rand(),
      y: rand(),
      speed: isNear ? (1.15 + rand() * 0.45) : (0.76 + rand() * 0.48),
      len: isNear ? (1.15 + rand() * 0.65) : (0.68 + rand() * 0.62),
      isNear
    });
  }
  _rainSeeds = seeds;
  return seeds;
}

function computeThunderPulse(elapsed, stormP) {
  if (elapsed < 0 || elapsed > 0.72) return 0;

  let pulse = 0;
  if (elapsed < 0.08) {
    pulse = Math.sin((elapsed / 0.08) * Math.PI * 0.5);
  } else if (elapsed < 0.24) {
    pulse = Math.max(0, 1 - (elapsed - 0.08) / 0.16) * 0.92;
  }
  if (_stormState.hasSecondPulse && elapsed >= 0.16 && elapsed < 0.56) {
    const t2 = elapsed - 0.16;
    const p2 = t2 < 0.06
      ? (t2 / 0.06) * 0.78
      : Math.max(0, 1 - (t2 - 0.06) / 0.34) * 0.78;
    pulse = Math.max(pulse, p2);
  }
  return Math.max(0, Math.min(1, pulse * _stormState.strikeStrength * (0.45 + stormP * 0.55)));
}

function peekThunderFlash(nowSec, stormP) {
  if (stormP <= 0.01) return 0;
  return computeThunderPulse(nowSec - _stormState.strikeStartSec, stormP);
}

function evaluateThunderFlash(nowSec, stormP, onThunderStrike) {
  if (stormP <= 0.01) {
    _stormState.nextStrikeAtSec = nowSec + 4.0;
    _stormState.strikeStartSec = -999;
    return 0;
  }

  if (_stormState.nextStrikeAtSec <= 0 || _stormState.nextStrikeAtSec < nowSec - 30) {
    _stormState.nextStrikeAtSec = nowSec + 2.5 + Math.random() * 3.5;
  }

  if (nowSec >= _stormState.nextStrikeAtSec) {
    _stormState.strikeStartSec = nowSec;
    _stormState.strikeAngleX = 0.12 + Math.random() * 0.76;
    _stormState.strikeAngleY = 0.0 + Math.random() * 0.24;
    _stormState.strikeStrength = 0.72 + Math.random() * 0.42;
    _stormState.hasSecondPulse = Math.random() < 0.68;
    const minGap = 7.2 - stormP * 3.0; // 7.2s -> 4.2s
    const maxGap = 13.5 - stormP * 5.0; // 13.5s -> 8.5s
    _stormState.nextStrikeAtSec = nowSec + minGap + Math.random() * (maxGap - minGap);
    if (typeof onThunderStrike === 'function') {
      onThunderStrike({
        strength: _stormState.strikeStrength,
        stormProgress: stormP,
        angleX: _stormState.strikeAngleX,
        angleY: _stormState.strikeAngleY,
        hasSecondPulse: _stormState.hasSecondPulse
      });
    }
  }

  return computeThunderPulse(nowSec - _stormState.strikeStartSec, stormP);
}

function getWaveGrainTile() {
  if (_waveGrainTile) return _waveGrainTile;
  if (typeof document === 'undefined') return null;
  const size = 192;
  const tile = document.createElement('canvas');
  tile.width = size;
  tile.height = size;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;
  const img = tctx.createImageData(size, size);
  const data = img.data;
  // Deterministic LCG with cool-neutral slate tones (no warm/sepia speckles)
  let seed = 0x5f3759df;
  const rand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  for (let i = 0; i < data.length; i += 4) {
    const v = rand();
    if (v > 0.88) {
      data[i] = 196;
      data[i + 1] = 204;
      data[i + 2] = 212;
      data[i + 3] = Math.round((v - 0.88) * 145);
    } else if (v < 0.14) {
      data[i] = 18;
      data[i + 1] = 22;
      data[i + 2] = 26;
      data[i + 3] = Math.round((0.14 - v) * 165);
    }
  }
  tctx.putImageData(img, 0, 0);
  _waveGrainTile = tile;
  return tile;
}

/**
 * Maps wave number to an overcast weather / desaturation factor in [0, 1].
 * Wave 1 is clear and vibrant (0.0); by wave 80+ the arena sits under heavy
 * overcast weather with muted, drained colors (1.0).
 */
export function getWaveAtmosphereProgress(waveNumber) {
  const w = Math.max(1, Number(waveNumber) || 1);
  const t = Math.max(0, Math.min(1, (w - 1) / 79));
  return Math.pow(t, 0.85);
}

/**
 * Composes GPU CSS filter string shifting the arena toward flat, overcast,
 * desaturated bad-weather colors while preserving any spawn/exit blur.
 */
export function buildWaveAtmosphereCssFilter(progress, blurPx = 0) {
  const p = Math.max(0, Math.min(1, Number(progress) || 0));
  const safeBlur = Math.max(0, Number(blurPx) || 0);
  const parts = [];
  if (p > 0.004) {
    const saturate = 1.0 - p * 0.68;   // 1.00 -> 0.32 (drained, muted color)
    const contrast = 1.0 - p * 0.08;   // 1.00 -> 0.92 (flat overcast light)
    const brightness = 1.0 - p * 0.16; // 1.00 -> 0.84 (heavy storm gloom)
    parts.push(
      `saturate(${saturate.toFixed(3)})`,
      `contrast(${contrast.toFixed(3)})`,
      `brightness(${brightness.toFixed(3)})`
    );
  }
  if (safeBlur > 0.08) {
    parts.push(`blur(${safeBlur.toFixed(2)}px)`);
  }
  return parts.join(' ');
}

/**
 * Draws an overcast bad-weather atmosphere (cool slate haze, drifting mist,
 * heavy two-layer theme-aware rain with splashes, thunderstorm flashes in late
 * waves, wide soft corner vignette, and light texture) in raw backing-canvas
 * coordinates so it always spans the full HiDPI viewport.
 */
export function drawWaveAtmosphereOverlay(canvasMgr, progress, options = null) {
  const onThunderStrike = options?.onThunderStrike || null;
  const p = Math.max(0, Math.min(1, Number(progress) || 0));
  const ctx = canvasMgr?.ctx;
  const canvas = ctx?.canvas || canvasMgr?.canvas;
  if (!ctx || !canvas || p <= 0.005) return;
  const w = canvas.width || 0;
  const h = canvas.height || 0;
  if (w <= 0 || h <= 0) return;

  const isLight = canvasMgr?.theme === 'light';
  const isMobile = Boolean(canvasMgr?.isMobile);
  const isLowMobile = Boolean(isMobile && canvasMgr.mobileQualityTier >= 2);
  const nowSec = (typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.001;
  const dpr = Math.max(1, Number(canvasMgr.dpr) || 1);

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);

  // 1. Cool flat overcast haze to lift warmth out of bright grass/dirt (no sepia)
  const veilAlpha = p * (isLight ? 0.16 : 0.12);
  if (veilAlpha > 0.004) {
    ctx.fillStyle = `rgba(98, 110, 120, ${veilAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }
  // Subtle storm-dimming slate wash so high waves feel heavier and weather-beaten
  const gloomAlpha = p * (isLight ? 0.16 : 0.18);
  if (gloomAlpha > 0.004) {
    ctx.fillStyle = `rgba(20, 27, 35, ${gloomAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }

  // 2. Slow drifting overcast mist patches
  if (!isLowMobile && p > 0.16) {
    const mistP = (p - 0.16) / 0.84;
    const baseMistAlpha = mistP * (isLight ? 0.095 : 0.085);
    const maxDim = Math.max(w, h);
    for (let i = 0; i < 3; i++) {
      const driftX = ((nowSec * (0.02 + i * 0.008) + i * 0.37) % 1.6) - 0.3;
      const driftY = 0.22 + i * 0.28 + Math.sin(nowSec * 0.16 + i * 2.1) * 0.06;
      const mx = driftX * w;
      const my = driftY * h;
      const mr = maxDim * (0.36 + i * 0.07);
      const mistGrad = ctx.createRadialGradient(mx, my, 0, mx, my, mr);
      mistGrad.addColorStop(0, `rgba(148, 160, 172, ${baseMistAlpha.toFixed(3)})`);
      mistGrad.addColorStop(1, 'rgba(148, 160, 172, 0)');
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, 0, w, h);
    }
  }

  // 3. Heavy two-layer wind-driven rain + ground splash ripples (visible in both light and dark modes)
  if (!isLowMobile && p > 0.14) {
    const rainP = Math.min(1, (p - 0.14) / 0.86);
    const seeds = getRainSeeds();
    const densityScale = isMobile ? 0.62 : 1.0;
    const activeDrops = Math.max(24, Math.round((0.18 + rainP * 0.82) * seeds.length * densityScale));

    // Gentle storm wind gusts shifting the diagonal slant
    const windGust = Math.sin(nowSec * 0.35) * 0.05 + Math.sin(nowSec * 0.91) * 0.02;
    const slantRatio = -0.24 - rainP * 0.12 + windGust; // Leftward diagonal storm slant
    const dxTravel = slantRatio * 0.52;
    const streakBaseFar = (17 + rainP * 18) * dpr;
    const streakBaseNear = (28 + rainP * 26) * dpr;
    const fallSpeed = 0.92 + rainP * 0.68;

    // Far/mid rain sheet
    const farAlpha = isLight
      ? (0.12 + rainP * 0.24)
      : (0.10 + rainP * 0.22);
    ctx.strokeStyle = isLight
      ? `rgba(54, 68, 84, ${farAlpha.toFixed(3)})`
      : `rgba(182, 204, 226, ${farAlpha.toFixed(3)})`;
    ctx.lineWidth = Math.max(1, dpr * 0.95);
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < activeDrops; i++) {
      const s = seeds[i];
      if (s.isNear) continue;
      const travel = nowSec * (fallSpeed * s.speed) + s.y;
      const ny = (travel % 1.18) - 0.09;
      const nx = (((s.x + travel * dxTravel) % 1.28) + 1.28) % 1.28 - 0.14;
      const px = nx * w;
      const py = ny * h;
      const len = streakBaseFar * s.len;
      ctx.moveTo(px, py);
      ctx.lineTo(px + len * slantRatio, py + len);
    }
    ctx.stroke();

    // Near-camera heavy streaks (thicker, brighter contrast in both themes)
    const nearAlpha = isLight
      ? (0.16 + rainP * 0.28)
      : (0.16 + rainP * 0.30);
    ctx.strokeStyle = isLight
      ? `rgba(218, 230, 240, ${(nearAlpha * 0.85).toFixed(3)})`
      : `rgba(222, 236, 250, ${nearAlpha.toFixed(3)})`;
    ctx.lineWidth = Math.max(1.2, dpr * 1.4);
    ctx.beginPath();
    for (let i = 0; i < activeDrops; i++) {
      const s = seeds[i];
      if (!s.isNear) continue;
      const travel = nowSec * (fallSpeed * s.speed) + s.y;
      const ny = (travel % 1.22) - 0.11;
      const nx = (((s.x + travel * dxTravel * 1.12) % 1.30) + 1.30) % 1.30 - 0.15;
      const px = nx * w;
      const py = ny * h;
      const len = streakBaseNear * s.len;
      ctx.moveTo(px, py);
      ctx.lineTo(px + len * slantRatio, py + len);
    }
    ctx.stroke();

    // Light-mode dark core pass on near streaks so drops pop sharply against bright ground too
    if (isLight) {
      ctx.strokeStyle = `rgba(48, 62, 78, ${(nearAlpha * 0.72).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.0, dpr * 1.1);
      ctx.beginPath();
      for (let i = 0; i < activeDrops; i++) {
        const s = seeds[i];
        if (!s.isNear) continue;
        const travel = nowSec * (fallSpeed * s.speed) + s.y;
        const ny = (travel % 1.22) - 0.11;
        const nx = (((s.x + travel * dxTravel * 1.12) % 1.30) + 1.30) % 1.30 - 0.15;
        const px = nx * w + dpr * 0.8;
        const py = ny * h;
        const len = streakBaseNear * s.len * 0.92;
        ctx.moveTo(px, py);
        ctx.lineTo(px + len * slantRatio, py + len);
      }
      ctx.stroke();
    }
  }

  // 4. Thunderstorm sheet lightning flashes in later waves (wave ~45+, strongest at 80+)
  const stormP = p > 0.52 ? Math.min(1, (p - 0.52) / 0.48) : 0;
  const flash = evaluateThunderFlash(nowSec, stormP, onThunderStrike);
  if (flash > 0.008) {
    const baseFlashAlpha = flash * (isLight ? 0.24 : 0.34);
    ctx.fillStyle = `rgba(216, 232, 248, ${baseFlashAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);

    // Soft directional thunderhead glow from the strike origin edge
    const gx = _stormState.strikeAngleX * w;
    const gy = _stormState.strikeAngleY * h;
    const gr = Math.hypot(w, h) * 0.68;
    const flashGrad = ctx.createRadialGradient(gx, gy, 0, gx, gy, gr);
    flashGrad.addColorStop(0, `rgba(235, 245, 255, ${(flash * (isLight ? 0.30 : 0.42)).toFixed(3)})`);
    flashGrad.addColorStop(1, 'rgba(210, 228, 248, 0)');
    ctx.fillStyle = flashGrad;
    ctx.fillRect(0, 0, w, h);
  }

  // 5. Wide, gentle overcast corner vignette (cool slate, never tight or boxy)
  const vigAlpha = p * (isLight ? 0.26 : 0.28);
  if (vigAlpha > 0.008) {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const innerR = Math.min(w, h) * 0.38;
    const outerR = Math.hypot(cx, cy) * 1.06;
    const grad = ctx.createRadialGradient(cx, cy, innerR, cx, cy, outerR);
    grad.addColorStop(0, 'rgba(14, 18, 22, 0)');
    grad.addColorStop(0.66, `rgba(14, 18, 22, ${(vigAlpha * 0.30).toFixed(3)})`);
    grad.addColorStop(1, `rgba(10, 14, 18, ${vigAlpha.toFixed(3)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  }

  // 6. Light worn atmosphere grain (subtle cool grit, skipped on lowest mobile tier)
  if (!isLowMobile && p > 0.12) {
    const grainTile = getWaveGrainTile();
    if (grainTile) {
      const grainAlpha = Math.min(0.16, Math.pow((p - 0.12) / 0.88, 0.9) * 0.14);
      const tick = Math.floor((nowSec * 1000) / 110);
      const scaledTileW = grainTile.width * dpr;
      const scaledTileH = grainTile.height * dpr;
      const ox = (tick * 53) % scaledTileW;
      const oy = (tick * 97) % scaledTileH;
      const pattern = ctx.createPattern(grainTile, 'repeat');
      if (pattern) {
        ctx.globalAlpha = grainAlpha;
        ctx.translate(-ox, -oy);
        ctx.scale(dpr, dpr);
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, (w + ox) / dpr, (h + oy) / dpr);
      }
    }
  }

  ctx.restore();
}
