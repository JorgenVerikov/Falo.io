import {
  CONFIG,
  getTankRenderParts,
  getOuterArmorLayers,
  fillOrbitShieldNodes,
  applyCanvasFill,
  applyCanvasStroke,
  resolveSolidColor
} from '../core/config.js';
import { traceShapePath } from '../entities/weapons.js';
import { tintHexColor, drawOakTreeTrunk, drawOakTreeCanopy, drawStone } from '../entities/shapes.js';

const _shieldNodesScratch = [];
let _frameNowMs = 0;

function drawSerializedProjectile(ctx, p) {
  ctx.save();
  if (p.dy) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.da ?? 1));
  }

  if (Array.isArray(p.mt) && p.mt.length > 0) {
    for (let i = 0; i < p.mt.length; i++) {
      const mt = p.mt[i];
      const halfBack = (mt.w || 10) / 2;
      const halfFront = (mt.fw ?? mt.w ?? 10) / 2;
      const bx = mt.bx || 0;
      const by = mt.by || 0;
      const len = mt.len || p.r + 4;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.ra || 0) + (mt.ao || 0));
      const mtFill = mt.c || p.c;
      ctx.fillStyle = applyCanvasFill(ctx, mtFill, 0, 0, p.r);
      ctx.strokeStyle = applyCanvasStroke(ctx, mtFill, mt.sc || p.sc, 0, 0, p.r);
      ctx.lineWidth = mt.sw || 3;
      ctx.lineJoin = mt.lj || 'round';
      ctx.beginPath();
      ctx.moveTo(bx, by - halfBack);
      ctx.lineTo(bx + len, by - halfFront);
      ctx.lineTo(bx + len, by + halfFront);
      ctx.lineTo(bx, by + halfBack);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.save();
  ctx.translate(p.x, p.y);
  traceShapePath(ctx, 0, 0, p.r, p.ra || 0, {
    shape: p.sh || (p.it ? 'trap' : (p.sd > 0 ? 'polygon' : 'circle')),
    sides: p.sd ?? (p.it ? 3 : 0),
    innerRadiusRatio: p.ir ?? (p.it ? 0.40 : 0.45),
    vertices: p.v || null,
    isTrap: Boolean(p.it)
  });

  ctx.lineJoin = p.lj || 'round';
  ctx.fillStyle = applyCanvasFill(ctx, p.c, 0, 0, p.r);
  ctx.fill();
  ctx.lineWidth = p.sw ?? 3;
  ctx.strokeStyle = applyCanvasStroke(ctx, p.c, p.sc, 0, 0, p.r);
  ctx.stroke();

  if (p.cp) {
    const cp = p.cp;
    traceShapePath(ctx, 0, 0, cp.r, (p.ra || 0) + (cp.ao || 0), {
      shape: cp.sh || 'polygon',
      sides: cp.sd ?? 4,
      innerRadiusRatio: cp.ir
    });
    ctx.lineJoin = cp.lj || 'round';
    ctx.fillStyle = cp.c || '#737373';
    ctx.fill();
    ctx.lineWidth = cp.sw ?? 2.6;
    ctx.strokeStyle = cp.sc || '#505050';
    ctx.stroke();
  }
  ctx.restore();

  if (p.at) {
    const t = p.at;
    const halfBack = (t.bw || 6) / 2;
    const halfFront = (t.fw ?? t.bw ?? 6) / 2;
    const bx = t.bx || 0;
    const by = t.by || 0;
    const len = t.len || p.r;

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(t.a || 0);
    ctx.fillStyle = t.c || '#999999';
    ctx.strokeStyle = t.sc || '#727272';
    ctx.lineWidth = t.sw ?? 2.3;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, by - halfBack);
    ctx.lineTo(bx + len, by - halfFront);
    ctx.lineTo(bx + len, by + halfFront);
    ctx.lineTo(bx, by + halfBack);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (t.mr > 0) {
      ctx.beginPath();
      ctx.arc(0, 0, t.mr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawSerializedDrone(ctx, d) {
  const deathAlpha = d.dy ? Math.max(0, Math.min(1, d.da ?? 1)) : 1.0;
  const cloakAlpha = d.ca !== undefined ? d.ca : 1.0;
  const drawAlpha = Math.max(0, Math.min(1.0, deathAlpha * cloakAlpha));
  if (drawAlpha <= 0.002) return;

  ctx.save();
  if (drawAlpha < 1.0) ctx.globalAlpha = drawAlpha;
  ctx.translate(d.x, d.y);

  const cosA = Math.cos(d.a || 0);
  const sinA = Math.sin(d.a || 0);

  const drawDroneTurret = (t) => {
    const mx = (t.mx || 0) * cosA - (t.my || 0) * sinA;
    const my = (t.mx || 0) * sinA + (t.my || 0) * cosA;
    const halfBack = (t.bw || 6) / 2;
    const halfFront = (t.fw ?? t.bw ?? 6) / 2;
    const bx = t.bx || 0;
    const by = t.by || 0;
    const len = t.len || d.r;

    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(t.da || 0);
    ctx.fillStyle = t.c || '#999999';
    ctx.strokeStyle = t.sc || '#727272';
    ctx.lineWidth = t.sw ?? 2.5;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(bx, by - halfBack);
    ctx.lineTo(bx + len, by - halfFront);
    ctx.lineTo(bx + len, by + halfFront);
    ctx.lineTo(bx, by + halfBack);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    if (t.ia && !t.hm && t.mr > 0) {
      ctx.beginPath();
      ctx.arc(0, 0, t.mr, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  };

  if (Array.isArray(d.ts)) {
    for (let i = 0; i < d.ts.length; i++) {
      if (d.ts[i].ly < 0) drawDroneTurret(d.ts[i]);
    }
  }

  const bodyAngle = (d.sh === 'circle' || d.sd === 0)
    ? 0
    : ((d.a || 0) + (d.ao || 0) + (d.sa || 0));

  traceShapePath(ctx, 0, 0, d.r, bodyAngle, {
    shape: d.sh || (d.sd === 0 ? 'circle' : 'polygon'),
    sides: d.sd ?? 3,
    innerRadiusRatio: d.ir ?? 0.45,
    vertices: d.v || null
  });
  ctx.fillStyle = applyCanvasFill(ctx, d.c, 0, 0, d.r);
  ctx.fill();
  ctx.lineWidth = d.sw ?? 3;
  ctx.strokeStyle = applyCanvasStroke(ctx, d.c, d.sc, 0, 0, d.r);
  ctx.lineJoin = d.lj || 'round';
  ctx.stroke();

  if (Array.isArray(d.ts)) {
    for (let i = 0; i < d.ts.length; i++) {
      if (d.ts[i].ly >= 0) drawDroneTurret(d.ts[i]);
    }
  }

  ctx.restore();
}

function drawSerializedShape(canvasMgr, s, showEntities, showOverlays) {
  const cfg = CONFIG.SHAPES?.types?.[s.t] || {
    sides: 4,
    color: '#ffe869',
    stroke: '#c9b344',
    strokeWidth: 3.5
  };

  if (cfg.isTree) {
    if (showEntities) {
      const alpha = s.dy ? Math.max(0, Math.min(1, s.da ?? 1)) : 1;
      const flashStrength = (!s.dy && s.ft > 0) ? Math.min(1, s.ft / 0.12) : 0;
      drawOakTreeTrunk(canvasMgr.ctx, s.x, s.y, s.r, s.a || 0, cfg, { alpha, flashStrength });
    }
    return;
  }

  if (cfg.isStone) {
    if (showEntities) {
      const alpha = s.dy ? Math.max(0, Math.min(1, s.da ?? 1)) : 1;
      drawStone(canvasMgr.ctx, s.x, s.y, s.r, s.a || 0, cfg, { alpha, theme: canvasMgr.theme });
    }
    return;
  }

  if (showEntities) {
    const ctx = canvasMgr.ctx;
    ctx.save();
    if (s.dy) {
      ctx.globalAlpha = Math.max(0, Math.min(1, s.da ?? 1));
    }
    const flashStrength = (!s.dy && s.ft > 0) ? Math.min(1, s.ft / 0.12) : 0;
    const fill = flashStrength > 0.005 ? tintHexColor(cfg.color, flashStrength * 0.22) : cfg.color;
    const stroke = flashStrength > 0.005 ? tintHexColor(cfg.stroke, flashStrength * 0.18) : cfg.stroke;
    canvasMgr.drawPolygon(s.x, s.y, s.r, cfg.sides ?? 4, s.a || 0, fill, stroke, cfg.strokeWidth || 3.5);
    ctx.restore();
  }

  if (showOverlays && !s.dy && s.hp < s.mhp) {
    const ctx = canvasMgr.ctx;
    const width = s.r * 2;
    const height = 4;
    const x = s.x - width / 2;
    const y = s.y - s.r - 8;
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = '#85e364';
    ctx.fillRect(x, y, width * Math.max(0, Math.min(1, s.hp / Math.max(1, s.mhp))), height);
    ctx.restore();
  }
}

function drawSerializedTreeCanopy(canvasMgr, s) {
  const cfg = CONFIG.SHAPES?.types?.[s.t];
  if (!cfg || !cfg.isTree) return;
  const alpha = s.dy ? Math.max(0, Math.min(1, s.da ?? 1)) : 1;
  const flashStrength = (!s.dy && s.ft > 0) ? Math.min(1, s.ft / 0.12) : 0;
  drawOakTreeCanopy(canvasMgr.ctx, s.x, s.y, s.r, s.a || 0, cfg, {
    alpha,
    flashStrength,
    theme: canvasMgr.theme,
    showHealthBar: true,
    isDying: Boolean(s.dy),
    hp: s.hp,
    maxHp: s.mhp
  });
}

function drawSpeechBubbleRaw(ctx, unit, alphaScale, isAllyStyle = false) {
  if (!unit.ct || (unit.ctm || 0) <= 0) return;

  const totalDuration = unit.cd || (isAllyStyle ? 2.1 : 2.2);
  const remaining = unit.ctm;
  const elapsed = totalDuration - remaining;
  const fadeInDuration = isAllyStyle ? 0.20 : 0.22;
  const fadeOutDuration = isAllyStyle ? 0.40 : 0.45;

  let alpha = 1.0;
  let scale = 1.0;
  let yOffset = 0;

  if (elapsed < fadeInDuration) {
    const p = Math.max(0, Math.min(1.0, elapsed / fadeInDuration));
    alpha = p;
    scale = 0.55 + 0.45 * (1 - Math.pow(1 - p, 3)) + (isAllyStyle ? 0 : 0.10 * Math.sin(p * Math.PI));
    yOffset = (1 - p) * 10;
  } else if (remaining < fadeOutDuration) {
    const p = Math.max(0, remaining / fadeOutDuration);
    alpha = p;
    scale = 0.94 + 0.06 * p;
    yOffset = (1 - p) * -10;
  }

  if (alpha <= 0.005 || scale <= 0.005) return;

  ctx.save();
  let jitterX = 0;
  let jitterY = 0;
  if (!isAllyStyle && (unit.ms === 'TERRIFIED' || unit.ret || unit.ls)) {
    const now = _frameNowMs || performance.now();
    jitterX = Math.sin(now * 0.045) * 1.8;
    jitterY = Math.cos(now * 0.035) * 1.0;
  }
  const baseDrop = isAllyStyle ? 42 : 36;
  const bubbleY = unit.y - unit.r - baseDrop + yOffset;
  ctx.translate(unit.x + jitterX, bubbleY + jitterY);
  ctx.scale(scale, scale);

  const unitDeathAlpha = unit.dy ? Math.max(0, unit.da ?? 1) : 1.0;
  ctx.globalAlpha = Math.max(0, Math.min(1.0, alpha * unitDeathAlpha * alphaScale));

  ctx.font = "bold 16px 'Exo 2', sans-serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const textWidth = ctx.measureText(unit.ct).width;
  const bubbleWidth = Math.max(isAllyStyle ? 104 : 100, textWidth + 40);
  const bubbleHeight = 32;
  const r = 10;
  const halfW = bubbleWidth / 2;
  const halfH = bubbleHeight / 2;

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

  ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = -2;
  ctx.shadowOffsetY = 3;

  let bubbleBg = isAllyStyle ? 'rgba(16, 26, 38, 0.94)' : 'rgba(20, 22, 28, 0.94)';
  let bubbleStroke = resolveSolidColor(isAllyStyle ? unit.fc : unit.sc, '#f14e54');
  let bubblePip = resolveSolidColor(isAllyStyle ? unit.fc : unit.c, '#f14e54');

  if (isAllyStyle && unit.dn) {
    bubbleBg = 'rgba(42, 16, 20, 0.96)';
    bubbleStroke = '#ef4444';
    bubblePip = '#ef4444';
  } else if (unit.ms === 'HIGH') {
    if (!isAllyStyle) bubbleBg = 'rgba(16, 28, 20, 0.96)';
    bubbleStroke = '#22c55e';
    bubblePip = isAllyStyle ? '#22c55e' : '#eab308';
  } else if (unit.ms === 'LOW' || (isAllyStyle && unit.ms === 'TERRIFIED')) {
    if (!isAllyStyle) bubbleBg = 'rgba(28, 24, 18, 0.96)';
    bubbleStroke = '#f59e0b';
    bubblePip = '#f59e0b';
  } else if (!isAllyStyle && unit.ms === 'TERRIFIED') {
    bubbleBg = 'rgba(34, 14, 18, 0.96)';
    bubbleStroke = '#ef4444';
    bubblePip = '#ef4444';
  }

  ctx.fillStyle = bubbleBg;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;

  ctx.lineWidth = 2.6;
  ctx.strokeStyle = bubbleStroke;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(-halfW + 15, 0, 4.5, 0, Math.PI * 2);
  ctx.fillStyle = bubblePip;
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.fillText(unit.ct, 7, 0.5);
  ctx.restore();
}

function drawSerializedEnemy(canvasMgr, e, showEntities, showOverlays, debugMode) {
  const cfg = CONFIG.ENEMIES?.[e.k];
  if (!cfg) return;

  const deathAlpha = e.dy ? Math.max(0, Math.min(1, e.da ?? 1)) : 1.0;
  const cloakAlpha = e.ca !== undefined ? e.ca : 1.0;
  const unitAlpha = Math.max(0, Math.min(1.0, deathAlpha * cloakAlpha));
  if (unitAlpha <= 0.002) return;

  if (showEntities) {
    const flashRatio = (!e.dy && e.ft > 0) ? Math.min(1, e.ft / 0.09) : 0;
    const bodyFlashTint = flashRatio * 0.22;
    const detailFlashTint = flashRatio * 0.14;

    const useOffscreen = unitAlpha < 0.995 && typeof canvasMgr.beginOffscreenLayer === 'function';
    if (useOffscreen) {
      const halfExtent = Math.max(90, e.r * 3.8);
      canvasMgr.beginOffscreenLayer(e.x, e.y, halfExtent, 2);
    } else {
      canvasMgr.ctx.save();
      canvasMgr.ctx.globalAlpha = unitAlpha;
    }

    const sizeScale = e.r / (CONFIG.PLAYER.baseRadius || 25);

    if (cfg.orbitShield) {
      const shieldCfg = detailFlashTint > 0.005
        ? {
            ...cfg.orbitShield,
            ringColor: tintHexColor(cfg.orbitShield.ringColor || '#343444', detailFlashTint),
            ringStroke: tintHexColor(cfg.orbitShield.ringStroke || '#20202c', detailFlashTint * 0.8)
          }
        : cfg.orbitShield;
      canvasMgr.drawOrbitShieldRing(e.x, e.y, e.r, shieldCfg);
    }

    if (cfg.outerArmor) {
      canvasMgr.drawPolygon(
        e.x, e.y,
        e.r * cfg.outerArmor.radiusMultiplier,
        cfg.outerArmor.sides,
        e.oaa || 0,
        detailFlashTint > 0.005 ? tintHexColor(cfg.outerArmor.color, detailFlashTint) : cfg.outerArmor.color,
        detailFlashTint > 0.005 ? tintHexColor(cfg.outerArmor.stroke, detailFlashTint * 0.85) : cfg.outerArmor.stroke,
        3
      );
    }

    let barrelFill = detailFlashTint > 0.005 ? tintHexColor('#999999', detailFlashTint) : '#999999';
    let barrelStroke = detailFlashTint > 0.005 ? tintHexColor('#727272', detailFlashTint * 0.85) : '#727272';
    const thermalCfg = cfg.weapon && cfg.weapon.thermal;
    if (thermalCfg) {
      const heatRatio = Math.max(0, Math.min(1.0, (e.wh || 0) / (thermalCfg.maxHeat || 100)));
      if (e.oh) {
        const pulse = 0.5 + 0.5 * Math.sin((_frameNowMs || performance.now()) * 0.015);
        barrelFill = pulse > 0.5 ? '#ef4444' : '#d9534f';
        barrelStroke = '#991b1b';
      } else if (heatRatio > 0.45) {
        const t = (heatRatio - 0.45) / 0.55;
        const r = Math.round(153 + (232 - 153) * t);
        const g = Math.round(153 + (90 - 153) * t);
        const b = Math.round(153 + (54 - 153) * t);
        barrelFill = `rgb(${r}, ${g}, ${b})`;
        barrelStroke = `rgb(${Math.round(r * 0.7)}, ${Math.round(g * 0.65)}, ${Math.round(b * 0.65)})`;
      }
    }

    const baseFill = e.c || cfg.color || '#f14e54';
    const baseStroke = e.sc || cfg.stroke || '#b43b3f';
    const bodyFill = bodyFlashTint > 0.005 ? tintHexColor(baseFill, bodyFlashTint) : baseFill;
    const bodyStroke = bodyFlashTint > 0.005 ? tintHexColor(baseStroke, bodyFlashTint * 0.85) : baseStroke;
    const renderParts = getTankRenderParts(cfg, cfg.turrets);

    for (let pIdx = 0; pIdx < renderParts.length; pIdx++) {
      const part = renderParts[pIdx];
      if (part.type === 'body') {
        canvasMgr.drawPolygon(
          e.x, e.y, e.r,
          cfg.sides ?? 0,
          (e.a || 0) + (cfg.bodyAngleOffset || 0),
          bodyFill, bodyStroke, 3
        );
        if (cfg.bodyEmblem) {
          canvasMgr.drawBodyEmblem(
            e.x, e.y, e.r,
            (e.a || 0) + (cfg.bodyAngleOffset || 0),
            detailFlashTint > 0.005
              ? {
                  ...cfg.bodyEmblem,
                  color: tintHexColor(cfg.bodyEmblem.color || '#ffffff', detailFlashTint),
                  stroke: tintHexColor(cfg.bodyEmblem.stroke || '#727272', detailFlashTint * 0.85)
                }
              : cfg.bodyEmblem,
            3,
            e.oat || 0
          );
        }
        continue;
      }

      const idx = part.index;
      const turret = part.turret;
      const recoil = ((e.re && e.re[idx]) || 0) + (e.rm ? 6 : 0);
      const barrelWidth = turret.width * sizeScale;
      const frontWidth = (turret.frontWidth || turret.width) * sizeScale;

      if (turret.isAutoTurret) {
        const mountAngle = (e.a || 0) + (turret.angleOffset || 0);
        const xOff = (turret.xOffset || 0) * sizeScale;
        const yOff = (turret.yOffset || 0) * sizeScale;
        const mx = e.x + Math.cos(mountAngle) * xOff - Math.sin(mountAngle) * yOff;
        const my = e.y + Math.sin(mountAngle) * xOff + Math.cos(mountAngle) * yOff;
        const aimAngle = (e.ts && e.ts[idx] != null) ? e.ts[idx] : mountAngle;
        const mountR = (turret.mountRadius || 4) * sizeScale;
        const barrelXOff = (turret.barrelXOffset || 0) * sizeScale;
        const hasBarrelXOff = (turret.barrelXOffset || 0) > 0;
        const barrelLen = hasBarrelXOff
          ? Math.max(4, turret.length * sizeScale)
          : Math.max(4, (turret.length - recoil) * sizeScale);
        const drawBarrelXOff = hasBarrelXOff ? Math.max(0, barrelXOff - recoil * sizeScale) : 0;
        const barrelYOff = (turret.barrelYOffset || 0) * sizeScale;

        const aFill = turret.fillColor
          ? (detailFlashTint > 0.005 ? tintHexColor(turret.fillColor, detailFlashTint) : turret.fillColor)
          : barrelFill;
        const aStroke = turret.strokeColor
          ? (detailFlashTint > 0.005 ? tintHexColor(turret.strokeColor, detailFlashTint * 0.85) : turret.strokeColor)
          : barrelStroke;

        canvasMgr.drawTurretBarrel(mx, my, barrelWidth, barrelLen, aimAngle, drawBarrelXOff, barrelYOff, frontWidth, aFill, aStroke, 3.5);
        if (!turret.hideMount) {
          canvasMgr.drawPolygon(mx, my, mountR, 0, 0, aFill, aStroke, 3);
        }
      } else {
        const hasXOffset = (turret.xOffset || 0) > 0;
        const barrelLen = hasXOffset
          ? Math.max(4, turret.length * sizeScale)
          : Math.max(6, (turret.length - recoil) * sizeScale);
        const xOff = (hasXOffset ? Math.max(0, (turret.xOffset || 0) - recoil) : (turret.xOffset || 0)) * sizeScale;
        const yOff = (turret.yOffset || 0) * sizeScale;
        const tFill = turret.fillColor
          ? (detailFlashTint > 0.005 ? tintHexColor(turret.fillColor, detailFlashTint) : turret.fillColor)
          : barrelFill;
        const tStroke = turret.strokeColor
          ? (detailFlashTint > 0.005 ? tintHexColor(turret.strokeColor, detailFlashTint * 0.85) : turret.strokeColor)
          : barrelStroke;

        canvasMgr.drawTurretBarrel(e.x, e.y, barrelWidth, barrelLen, (e.a || 0) + (turret.angleOffset || 0), xOff, yOff, frontWidth, tFill, tStroke, 3.5);
      }
    }

    if (cfg.orbitShield) {
      const shieldNodes = fillOrbitShieldNodes(cfg, e.x, e.y, e.r, e.oat || 0, _shieldNodesScratch);
      if (detailFlashTint > 0.005) {
        const flashedColor = tintHexColor(cfg.orbitShield.nodeColor || '#5c5c64', detailFlashTint);
        const flashedStroke = tintHexColor(cfg.orbitShield.nodeStroke || '#343444', detailFlashTint * 0.85);
        for (let i = 0; i < shieldNodes.length; i++) {
          shieldNodes[i].color = flashedColor;
          shieldNodes[i].stroke = flashedStroke;
        }
      }
      canvasMgr.drawOrbitShieldNodes(shieldNodes, 3.2);

      const sTurret = cfg.orbitShield.turret;
      if (sTurret) {
        const mountR = (sTurret.mountRadius || 5.5) * sizeScale;
        const sBaseLen = (sTurret.length || 12) * sizeScale;
        const sWidth = (sTurret.width || 5.5) * sizeScale;
        const sFront = (sTurret.frontWidth || sTurret.width || 5.5) * sizeScale;
        const sFill = detailFlashTint > 0.005 ? tintHexColor(sTurret.fillColor || '#999999', detailFlashTint) : (sTurret.fillColor || '#999999');
        const sStroke = detailFlashTint > 0.005 ? tintHexColor(sTurret.strokeColor || '#727272', detailFlashTint * 0.85) : (sTurret.strokeColor || '#727272');

        for (let i = 0; i < shieldNodes.length; i++) {
          const node = shieldNodes[i];
          const pair = e.sts && e.sts[i];
          const aimAngle = (pair && pair[1] != null) ? pair[1] : node.orbitAngle;
          const sRecoil = ((pair && pair[0]) || 0) * sizeScale;
          const sLen = Math.max(4, sBaseLen - sRecoil);

          canvasMgr.drawTurretBarrel(node.x, node.y, sWidth, sLen, aimAngle, 0, 0, sFront, sFill, sStroke, 3.0);
          canvasMgr.drawPolygon(node.x, node.y, mountR, 0, 0, sFill, sStroke, 2.8);
        }
      }
    }

    if (useOffscreen) {
      canvasMgr.endOffscreenLayer(unitAlpha);
    } else {
      canvasMgr.ctx.restore();
    }
  }

  if (showOverlays && !e.dy && cloakAlpha > 0.002) {
    const ctx = canvasMgr.ctx;
    if ((e.dt || 0) > 0) {
      const dur = Math.max(0.05, e.dd || 0.34);
      const dashProgress = Math.max(0, Math.min(1, e.dt / dur));
      const ringRadius = e.r * (1.35 + (1.0 - dashProgress) * 0.65);
      ctx.save();
      ctx.globalAlpha = dashProgress * 0.78 * cloakAlpha;
      ctx.strokeStyle = e.c || '#843d3d';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(e.x, e.y, ringRadius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if (e.rm && (e.rd || 0) > 0) {
      const width = e.r * 2.0;
      const height = 3.5;
      const x = e.x - width / 2;
      const y = e.y + e.r + 7;
      const progress = 1.0 - Math.max(0, Math.min(1.0, (e.rt || 0) / e.rd));
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1.0, cloakAlpha * 0.9));
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fillRect(x, y, width, height);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(x, y, width * progress, height);
      ctx.restore();
    }

    if (e.hp < e.mhp) {
      const width = e.r * 2.2;
      const height = 5;
      const x = e.x - width / 2;
      const y = e.y - e.r - 12;
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1.0, cloakAlpha));
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(x, y, width, height);
      ctx.fillStyle = '#f14e54';
      ctx.fillRect(x, y, width * Math.max(0, e.hp / Math.max(1, e.mhp)), height);
      ctx.restore();
    }

    if (e.ct && (e.ctm || 0) > 0) {
      drawSpeechBubbleRaw(ctx, e, cloakAlpha, false);
    }

    if (debugMode && e.ib && !e.dy) {
      if ((cfg.sides || 0) >= 3) {
        canvasMgr.drawDebugPolygon(e.x, e.y, e.r, cfg.sides, (e.a || 0) + (cfg.bodyAngleOffset || 0), '#ff0055');
      } else {
        canvasMgr.drawDebugCircle(e.x, e.y, e.r, '#ff0055');
      }
    }
  }
}

function drawSerializedTank(canvasMgr, unit, opts = {}) {
  const isHuman = Boolean(opts.isHuman);
  const isSelf = Boolean(opts.isSelf);
  const showEntities = Boolean(opts.showEntities);
  const showOverlays = Boolean(opts.showOverlays);
  const debugMode = Boolean(opts.debugMode);
  const selfWeaponHud = opts.selfWeaponHud || null;

  if (isHuman && unit.spec) return;
  if (!isHuman && unit.dead && !unit.dy) return;

  const chassis = CONFIG.CHASSIS[unit.ch] || CONFIG.CHASSIS.basic;
  const x = unit.x;
  const y = unit.y;
  const angle = unit.a || 0;

  const cloakAlpha = unit.dn ? 1.0 : (unit.ca !== undefined ? unit.ca : 1.0);
  const deathAlpha = unit.dy ? (isHuman ? (unit.dya ?? 1) : (unit.da ?? 1)) : 1.0;
  const stateAlpha = unit.dy
    ? deathAlpha
    : (unit.dn ? 0.62 : (unit.spw ? (unit.spa ?? 1) : 1.0));

  const unitAlpha = Math.max(0, Math.min(1.0, stateAlpha * cloakAlpha));
  if (unit.dy && deathAlpha <= 0.002) return;

  const flashRatio = (!unit.dy && !unit.dn && (unit.ft || 0) > 0)
    ? Math.min(1, unit.ft / 0.09)
    : 0;
  const bodyFlashTint = flashRatio * 0.22;
  const detailFlashTint = flashRatio * 0.14;

  const activeScale = unit.dy
    ? (isHuman ? (unit.dys ?? 1) : 1.0)
    : (unit.spw ? (unit.sps ?? 1) : 1.0);
  const radius = unit.r * activeScale;
  const sizeScale = radius / (CONFIG.PLAYER.baseRadius || 25);

  if (showEntities && unitAlpha > 0.002) {
    const turrets = chassis.turrets || [];
    const armorLayers = getOuterArmorLayers(chassis);
    let maxReach = radius * 1.5;
    for (let i = 0; i < armorLayers.length; i++) {
      maxReach = Math.max(maxReach, radius * (armorLayers[i].radiusMultiplier || 1.5));
    }
    if (chassis.orbitShield) {
      const s = chassis.orbitShield;
      maxReach = Math.max(maxReach, radius * ((s.ringRadiusMultiplier ?? 1.88) + (s.nodeRadiusMultiplier ?? 0.50)));
    }
    for (let i = 0; i < turrets.length; i++) {
      const t = turrets[i];
      const autoMountR = t.isAutoTurret ? (t.mountRadius || 11) : 0;
      const reach = ((Math.abs(t.xOffset || 0) + Math.max((t.barrelXOffset || 0) + (t.length || 48), autoMountR) + Math.abs(t.yOffset || 0) + Math.abs(t.barrelYOffset || 0) + Math.max(t.width || 20, t.frontWidth || t.width || 20, autoMountR * 2) * 0.5) * sizeScale);
      if (reach > maxReach) maxReach = reach;
    }

    const ctx = canvasMgr.ctx;
    const useOffscreen = unitAlpha < 0.995 && typeof canvasMgr.beginOffscreenLayer === 'function';
    if (useOffscreen) {
      canvasMgr.beginOffscreenLayer(x, y, Math.max(96, Math.ceil(maxReach + 18)), 2);
    } else {
      ctx.save();
      ctx.globalAlpha = unitAlpha;
    }

    if (chassis.orbitShield) {
      const shieldCfg = detailFlashTint > 0.005
        ? {
            ...chassis.orbitShield,
            ringColor: tintHexColor(chassis.orbitShield.ringColor || '#343444', detailFlashTint),
            ringStroke: tintHexColor(chassis.orbitShield.ringStroke || '#20202c', detailFlashTint * 0.8)
          }
        : chassis.orbitShield;
      canvasMgr.drawOrbitShieldRing(x, y, radius, shieldCfg);
    }

    for (let i = 0; i < armorLayers.length; i++) {
      const layer = armorLayers[i];
      const outerRadius = (unit.r * (layer.radiusMultiplier || 1.55)) * activeScale;
      const innerRadius = layer.innerRadiusMultiplier
        ? (unit.r * layer.innerRadiusMultiplier) * activeScale
        : 0;
      const layerAngle = (layer.initialAngle || 0) + (unit.oat || 0) * (layer.spinSpeed || 0);
      const layerColor = layer.color || '#343444';
      const layerStroke = layer.stroke || '#20202c';
      canvasMgr.drawPolygon(
        x, y, outerRadius,
        layer.sides, layerAngle,
        detailFlashTint > 0.005 ? tintHexColor(layerColor, detailFlashTint) : layerColor,
        detailFlashTint > 0.005 ? tintHexColor(layerStroke, detailFlashTint * 0.85) : layerStroke,
        CONFIG.PLAYER.strokeWidth, innerRadius
      );
    }

    const tStates = unit.ts || [];
    const drawSingleTurret = (turret, index) => {
      const pair = tStates[index];
      const recoil = pair ? (pair[0] || 0) : 0;
      const baseFill = turret.fillColor || '#999999';
      const baseStroke = turret.strokeColor || '#727272';
      const barrelFill = detailFlashTint > 0.005 ? tintHexColor(baseFill, detailFlashTint) : baseFill;
      const barrelStroke = detailFlashTint > 0.005 ? tintHexColor(baseStroke, detailFlashTint * 0.85) : baseStroke;
      const barrelStrokeW = turret.strokeWidth ?? 3.5;

      if (turret.isAutoTurret) {
        const mountAngle = angle + turret.angleOffset;
        const xOff = (turret.xOffset || 0) * sizeScale;
        const yOff = (turret.yOffset || 0) * sizeScale;
        const mx = x + Math.cos(mountAngle) * xOff - Math.sin(mountAngle) * yOff;
        const my = y + Math.sin(mountAngle) * xOff + Math.cos(mountAngle) * yOff;
        const aimAngle = (pair && pair[1] != null) ? pair[1] : mountAngle;
        const hasBarrelXOff = (turret.barrelXOffset || 0) > 0;
        const barrelLen = hasBarrelXOff
          ? Math.max(4, turret.length * sizeScale)
          : Math.max(4, (turret.length - recoil) * sizeScale);
        const barrelXOff = (hasBarrelXOff ? Math.max(0, (turret.barrelXOffset || 0) - recoil) : (turret.barrelXOffset || 0)) * sizeScale;
        const barrelWidth = turret.width * sizeScale;
        const frontWidth = (turret.frontWidth || turret.width) * sizeScale;
        const mountR = (turret.mountRadius || 11) * sizeScale;
        const barrelYOff = (turret.barrelYOffset || 0) * sizeScale;
        const barrelOptions = (turret.vertices || turret.lineJoin)
          ? { vertices: turret.vertices, lineJoin: turret.lineJoin, scale: sizeScale }
          : null;

        canvasMgr.drawTurretBarrel(mx, my, barrelWidth, barrelLen, aimAngle, barrelXOff, barrelYOff, frontWidth, barrelFill, barrelStroke, barrelStrokeW, barrelOptions);
        if (!turret.hideMount) {
          canvasMgr.drawPolygon(mx, my, mountR, 0, 0, barrelFill, barrelStroke, CONFIG.PLAYER.strokeWidth);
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
      const yOff = (turret.yOffset || 0) * sizeScale;
      const barrelOptions = (turret.vertices || turret.lineJoin)
        ? { vertices: turret.vertices, lineJoin: turret.lineJoin, scale: sizeScale }
        : null;

      canvasMgr.drawTurretBarrel(x, y, barrelWidth, barrelLen, angle + turret.angleOffset, xOff, yOff, frontWidth, barrelFill, barrelStroke, barrelStrokeW, barrelOptions);
    };

    const baseFill = unit.fc || '#00b2e1';
    const baseStroke = unit.sc || '#0083a8';
    const bodyFill = bodyFlashTint > 0.005 ? tintHexColor(baseFill, bodyFlashTint) : baseFill;
    const bodyStroke = bodyFlashTint > 0.005 ? tintHexColor(baseStroke, bodyFlashTint * 0.85) : baseStroke;
    const renderParts = getTankRenderParts(chassis, turrets);
    for (let i = 0; i < renderParts.length; i++) {
      const part = renderParts[i];
      if (part.type === 'body') {
        canvasMgr.drawPolygon(
          x, y, radius,
          chassis.sides ?? 0,
          angle + (chassis.bodyAngleOffset || 0),
          bodyFill,
          bodyStroke,
          CONFIG.PLAYER.strokeWidth
        );
        if (chassis.bodyEmblem) {
          const emblemCfg = detailFlashTint > 0.005
            ? {
                ...chassis.bodyEmblem,
                color: tintHexColor(chassis.bodyEmblem.color || '#ffffff', detailFlashTint),
                stroke: tintHexColor(chassis.bodyEmblem.stroke || '#727272', detailFlashTint * 0.85)
              }
            : chassis.bodyEmblem;
          canvasMgr.drawBodyEmblem(x, y, radius, angle, emblemCfg, CONFIG.PLAYER.strokeWidth * 0.9, unit.oat || 0);
        }
      } else {
        drawSingleTurret(part.turret, part.index);
      }
    }

    if (chassis.orbitShield) {
      const shieldNodes = fillOrbitShieldNodes(chassis, x, y, radius, unit.oat || 0, _shieldNodesScratch);
      const drawNodes = detailFlashTint > 0.005
        ? shieldNodes.map(n => ({
            ...n,
            color: tintHexColor(n.color || '#5c5c64', detailFlashTint),
            stroke: tintHexColor(n.stroke || '#343444', detailFlashTint * 0.85)
          }))
        : shieldNodes;
      canvasMgr.drawOrbitShieldNodes(drawNodes, CONFIG.PLAYER.strokeWidth * 0.9);
    }

    if (useOffscreen) {
      canvasMgr.endOffscreenLayer(unitAlpha);
    } else {
      ctx.restore();
    }
  }

  if (showOverlays && !unit.dy) {
    const ctx = canvasMgr.ctx;
    if ((unit.dt || 0) > 0) {
      const dashDur = unit.dd || CONFIG.WEAPONS.smasherDashDuration || 0.45;
      const dashProgress = Math.max(0, Math.min(1, unit.dt / dashDur));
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
      if (isSelf && !unit.dn && selfWeaponHud) {
        const isSmasherDash = Boolean(selfWeaponHud.hasDashAbility) || unit.ch === 'smasher';
        if (!isSmasherDash) {
          ctx.save();
          ctx.globalAlpha = Math.max(0.35, cloakAlpha) * stateAlpha;
          canvasMgr.drawDashChargeArc(
            x,
            y,
            radius,
            selfWeaponHud.universalDashCharges,
            selfWeaponHud.universalDashMaxCharges,
            selfWeaponHud.universalDashCooldownTimer,
            selfWeaponHud.universalDashCooldownDurationSec,
            (unit.dt || 0) > 0
          );
          ctx.restore();
        }
      }

      if (cloakAlpha > 0.12 && unitAlpha > 0.002) {
        ctx.save();
        ctx.globalAlpha = cloakAlpha;
        const label = unit.isHost ? `${unit.name} [HOST]` : unit.name;
        canvasMgr.drawPlayerNameAbove(x, y, label, radius);
        if (!unit.dn) {
          canvasMgr.drawPlayerHealthBar(x, y, unit.hp, unit.mhp, radius);
        }
        ctx.restore();
      }
      if (debugMode && isSelf) {
        canvasMgr.drawDebugCircle(x, y, radius, '#ff0055');
      }
    } else {
      ctx.save();
      ctx.globalAlpha = 1.0;
      canvasMgr.drawPlayerNameAbove(x, y, `${unit.name} · ${chassis.name}`, radius);
      if (!unit.dn) {
        canvasMgr.drawPlayerHealthBar(x, y, unit.hp, unit.mhp, radius);
      }
      ctx.restore();
      if (unit.ct && (unit.ctm || 0) > 0) {
        drawSpeechBubbleRaw(ctx, unit, Math.max(0.8, cloakAlpha), true);
      }
    }
  }
}

function drawDownedReviveRing(ctx, unit, label) {
  if (!unit || !unit.dn || unit.dy || unit.dead || unit.spec) return;
  const reviveRadius = CONFIG.ALLIES.reviveRadius || 105;
  const reviveDuration = CONFIG.ALLIES.reviveDuration || 5.0;
  const bleedoutDuration = CONFIG.ALLIES.bleedoutDuration || 15.0;

  const bleedRatio = Math.max(0, Math.min(1, (unit.dnt || 0) / bleedoutDuration));
  const revRatio = Math.max(0, Math.min(1, (unit.rvp || 0) / reviveDuration));
  const pulse = 0.72 + Math.sin((_frameNowMs || performance.now()) * 0.008) * 0.28;

  ctx.save();
  ctx.beginPath();
  ctx.arc(unit.x, unit.y, reviveRadius, 0, Math.PI * 2);
  ctx.fillStyle = unit.rvb ? 'rgba(52, 211, 153, 0.10)' : 'rgba(239, 68, 68, 0.08)';
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = unit.rvb
    ? `rgba(52, 211, 153, ${0.85 * pulse})`
    : `rgba(248, 113, 113, ${0.75 * pulse})`;
  ctx.stroke();
  ctx.setLineDash([]);

  const arcR = (unit.r || 25) + 12;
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
  const statusText = unit.rvb
    ? `REVIVING ${Math.round(revRatio * 100)}%`
    : `${label} DOWNED ${Math.ceil(unit.dnt || 0)}s`;
  const textY = unit.y + (unit.r || 25) + 26;
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.strokeText(statusText, unit.x, textY);
  ctx.fillStyle = unit.rvb ? '#6ee7b7' : '#fca5a5';
  ctx.fillText(statusText, unit.x, textY);
  ctx.restore();
}

export function renderCoopWorld(
  canvasMgr,
  snap,
  particles,
  selfId,
  debugMode = false,
  showEntities = true,
  showOverlays = true,
  selfWeaponHud = null
) {
  if (!snap) return;
  _frameNowMs = performance.now();
  const ctx = canvasMgr.ctx;
  const bounds = canvasMgr._camBounds;

  if (showEntities) {
    const shapes = snap.shapes || [];
    for (let i = 0; i < shapes.length; i++) {
      const s = shapes[i];
      if (bounds) {
        const margin = (s.r || 40) + 18;
        if (s.x + margin < bounds.minX || s.x - margin > bounds.maxX || s.y + margin < bounds.minY || s.y - margin > bounds.maxY) {
          continue;
        }
      }
      drawSerializedShape(canvasMgr, s, true, false);
    }

    const bullets = snap.enemyBullets || [];
    for (let i = 0; i < bullets.length; i++) {
      drawSerializedProjectile(ctx, bullets[i]);
    }

    const projectiles = snap.projectiles || [];
    for (let i = 0; i < projectiles.length; i++) {
      drawSerializedProjectile(ctx, projectiles[i]);
    }

    const drones = snap.drones || [];
    for (let i = 0; i < drones.length; i++) {
      drawSerializedDrone(ctx, drones[i]);
    }

    const enemies = snap.enemies || [];
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (bounds) {
        const margin = (e.r || 40) * 2.4 + 40;
        if (e.x + margin < bounds.minX || e.x - margin > bounds.maxX || e.y + margin < bounds.minY || e.y - margin > bounds.maxY) {
          continue;
        }
      }
      drawSerializedEnemy(canvasMgr, e, true, false, debugMode);
    }

    const allies = snap.allies || [];
    for (let i = 0; i < allies.length; i++) {
      drawSerializedTank(canvasMgr, allies[i], {
        isHuman: false,
        isSelf: false,
        showEntities: true,
        showOverlays: false,
        debugMode
      });
    }

    const players = snap.players || [];
    for (let i = 0; i < players.length; i++) {
      const isSelfPlayer = players[i].id === selfId;
      drawSerializedTank(canvasMgr, players[i], {
        isHuman: true,
        isSelf: isSelfPlayer,
        showEntities: true,
        showOverlays: false,
        debugMode,
        selfWeaponHud: isSelfPlayer ? selfWeaponHud : null
      });
    }
  }

  if (showOverlays) {
    if (Array.isArray(particles)) {
      for (let i = 0; i < particles.length; i++) {
        particles[i].draw(ctx);
      }
    }

    const shapes = snap.shapes || [];
    for (let i = 0; i < shapes.length; i++) {
      const s = shapes[i];
      const cfg = CONFIG.SHAPES?.types?.[s.t];
      if (!cfg || !cfg.isTree) continue;
      if (bounds) {
        const baseR = cfg.radius || 42;
        const scale = baseR > 0 ? ((s.r || baseR) / baseR) : 1;
        const margin = Math.max(s.r || baseR, (cfg.canopyRadius || 125) * scale) + 48;
        if (s.x + margin < bounds.minX || s.x - margin > bounds.maxX || s.y + margin < bounds.minY || s.y - margin > bounds.maxY) {
          continue;
        }
      }
      drawSerializedTreeCanopy(canvasMgr, s);
    }

    for (let i = 0; i < shapes.length; i++) {
      const s = shapes[i];
      if (s.dy || s.hp >= s.mhp) continue;
      const cfg = CONFIG.SHAPES?.types?.[s.t];
      if (cfg && (cfg.isTree || cfg.isIndestructible)) continue;
      if (bounds) {
        const margin = (s.r || 40) + 18;
        if (s.x + margin < bounds.minX || s.x - margin > bounds.maxX || s.y + margin < bounds.minY || s.y - margin > bounds.maxY) {
          continue;
        }
      }
      drawSerializedShape(canvasMgr, s, false, true);
    }

    const enemies = snap.enemies || [];
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (bounds) {
        const margin = (e.r || 40) * 2.4 + 40;
        if (e.x + margin < bounds.minX || e.x - margin > bounds.maxX || e.y + margin < bounds.minY || e.y - margin > bounds.maxY) {
          continue;
        }
      }
      drawSerializedEnemy(canvasMgr, e, false, true, debugMode);
    }

    const allies = snap.allies || [];
    for (let i = 0; i < allies.length; i++) {
      drawSerializedTank(canvasMgr, allies[i], {
        isHuman: false,
        isSelf: false,
        showEntities: false,
        showOverlays: true,
        debugMode
      });
    }

    const players = snap.players || [];
    for (let i = 0; i < players.length; i++) {
      const isSelfPlayer = players[i].id === selfId;
      drawSerializedTank(canvasMgr, players[i], {
        isHuman: true,
        isSelf: isSelfPlayer,
        showEntities: false,
        showOverlays: true,
        debugMode,
        selfWeaponHud: isSelfPlayer ? selfWeaponHud : null
      });
    }

    for (let i = 0; i < players.length; i++) {
      const p = players[i];
      if (p.dn) {
        drawDownedReviveRing(ctx, p, p.id === selfId ? 'YOU' : p.name.toUpperCase());
      }
    }

    for (let i = 0; i < allies.length; i++) {
      const a = allies[i];
      if (a.dn) {
        drawDownedReviveRing(ctx, a, a.name.toUpperCase());
      }
    }
  }
}

export function getSpectatableTargets(snap, selfId) {
  if (!snap || !Array.isArray(snap.players)) return [];
  const standing = [];
  const downed = [];

  for (let i = 0; i < snap.players.length; i++) {
    const p = snap.players[i];
    if (!p || p.id === selfId || p.spec || p.dy) continue;
    const entry = {
      id: p.id,
      name: p.name,
      x: p.x,
      y: p.y,
      hp: p.hp,
      maxHp: p.mhp,
      activeChassis: p.ch,
      isDowned: Boolean(p.dn),
      isHost: Boolean(p.isHost)
    };
    if (p.dn) downed.push(entry);
    else standing.push(entry);
  }

  return standing.length > 0 ? standing : downed;
}

export function getActiveBossViews(snap) {
  if (!snap || !Array.isArray(snap.enemies)) return [];
  const out = [];
  for (let i = 0; i < snap.enemies.length; i++) {
    const e = snap.enemies[i];
    if (!e || !e.ib || e.dy || e.hp <= 0) continue;
    out.push({
      unitId: e.id,
      archetypeKey: e.k,
      config: CONFIG.ENEMIES?.[e.k] || { name: 'Boss' },
      hp: e.hp,
      maxHp: e.mhp,
      x: e.x,
      y: e.y,
      radius: e.r || 150,
      color: e.c,
      stroke: e.sc
    });
  }
  return out;
}

export function drawOffscreenTeammatePointers(canvasMgr, camera, snap, selfId) {
  if (!canvasMgr || !canvasMgr.ctx || !snap) return;
  const w = canvasMgr.width;
  const h = canvasMgr.height;
  if (!w || !h) return;

  const targets = [];
  const players = Array.isArray(snap.players) ? snap.players : [];
  for (let i = 0; i < players.length; i++) {
    const p = players[i];
    if (!p || p.id === selfId || p.spec || p.dy) continue;
    targets.push({
      name: p.isHost ? `${p.name || 'Pilot'} [HOST]` : (p.name || 'Pilot'),
      x: p.x,
      y: p.y,
      r: p.r || 25,
      fc: p.fc || '#00b2e1',
      sc: p.sc || '#0083a8',
      dn: Boolean(p.dn),
      rvb: Boolean(p.rvb),
      dnt: p.dnt || 0
    });
  }

  const allies = Array.isArray(snap.allies) ? snap.allies : [];
  for (let i = 0; i < allies.length; i++) {
    const a = allies[i];
    if (!a || a.dead || a.destroyed || a.dy || a.isDying) continue;
    if (!Number.isFinite(a.x) || !Number.isFinite(a.y)) continue;
    const isDowned = Boolean(a.dn || a.isDowned);
    if (!isDowned && a.hp !== undefined && a.hp <= 0) continue;
    const rawName = String(a.name || 'Ally').slice(0, 12);
    targets.push({
      name: `${rawName} [AI]`,
      x: a.x,
      y: a.y,
      r: a.r || a.radius || 25,
      fc: a.fc || a.fillColor || '#00b2e1',
      sc: a.sc || a.strokeColor || '#0083a8',
      dn: isDowned,
      rvb: Boolean(a.rvb || a.isBeingRevived),
      dnt: a.dnt ?? a.downedTimer ?? 0
    });
  }

  if (targets.length === 0) return;

  const ctx = canvasMgr.ctx;
  const dpr = canvasMgr.dpr || 1;
  const zoom = camera?.zoom || 0.85;
  const camX = camera?.x || 0;
  const camY = camera?.y || 0;
  const halfW = w * 0.5;
  const halfH = h * 0.5;
  const padX = Math.min(40, w * 0.12);
  const padY = Math.min(40, h * 0.12);
  const placedLabels = [];
  const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.01);

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.font = "900 12px 'Exo 2', sans-serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < targets.length; i++) {
    const t = targets[i];
    const sx = (t.x - camX) * zoom + halfW;
    const sy = (t.y - camY) * zoom + halfH;
    const sr = t.r * zoom;

    if (
      sx >= -sr * 0.25 &&
      sx <= w + sr * 0.25 &&
      sy >= -sr * 0.25 &&
      sy <= h + sr * 0.25
    ) {
      continue;
    }

    const dx = sx - halfW;
    const dy = sy - halfH;
    const screenDist = Math.hypot(dx, dy);
    if (screenDist < 1) continue;

    const ux = dx / screenDist;
    const uy = dy / screenDist;
    const angle = Math.atan2(uy, ux);

    const tx = Math.abs(ux) > 1e-6 ? ((ux > 0 ? (w - padX - halfW) : (padX - halfW)) / ux) : Infinity;
    const ty = Math.abs(uy) > 1e-6 ? ((uy > 0 ? (h - padY - halfH) : (padY - halfH)) / uy) : Infinity;
    const clampScale = Math.min(tx, ty);
    const px = halfW + ux * clampScale;
    const py = halfH + uy * clampScale;

    let fillColor = t.fc;
    let strokeColor = t.sc || '#0e1116';
    if (t.dn) {
      if (t.rvb) {
        fillColor = '#34d399';
        strokeColor = '#065f46';
      } else {
        fillColor = pulse > 0.5 ? '#ef4444' : '#f87171';
        strokeColor = '#7f1d1d';
      }
    }

    // Directional chevron arrow
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(angle);

    ctx.beginPath();
    ctx.moveTo(13, 0);
    ctx.lineTo(-9, -9.5);
    ctx.lineTo(-5, 0);
    ctx.lineTo(-9, 9.5);
    ctx.closePath();

    ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = -2;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = applyCanvasFill(ctx, fillColor, 0, 0, 12);
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.lineWidth = 2.6;
    ctx.strokeStyle = applyCanvasStroke(ctx, fillColor, strokeColor, 0, 0, 12);
    ctx.lineJoin = 'round';
    ctx.stroke();
    ctx.restore();

    const worldDist = Math.hypot(t.x - camX, t.y - camY);
    const distM = Math.max(1, Math.round(worldDist / 50));
    const baseName = String(t.name || 'Pilot').slice(0, 16);
    const labelText = t.dn
      ? (t.rvb ? `${baseName} · REV` : `${baseName} · DOWN ${Math.ceil(t.dnt)}s`)
      : `${baseName} · ${distM}m`;

    const textW = ctx.measureText(labelText).width;
    const halfLabelW = textW * 0.5 + 6;
    let lx = Math.max(halfLabelW + 8, Math.min(w - halfLabelW - 8, px - ux * 28));
    let ly = Math.max(20, Math.min(h - 20, py - uy * 24));

    for (let attempt = 0; attempt < 4; attempt++) {
      let overlaps = false;
      for (let j = 0; j < placedLabels.length; j++) {
        const box = placedLabels[j];
        if (Math.abs(lx - box.x) < (halfLabelW + box.hw) && Math.abs(ly - box.y) < 16) {
          overlaps = true;
          break;
        }
      }
      if (!overlaps) break;
      ly = ly > halfH ? Math.max(20, ly - 18) : Math.min(h - 20, ly + 18);
    }
    placedLabels.push({ x: lx, y: ly, hw: halfLabelW });

    ctx.lineWidth = 3.6;
    ctx.strokeStyle = 'rgba(12, 16, 24, 0.92)';
    ctx.lineJoin = 'round';
    ctx.strokeText(labelText, lx, ly);
    ctx.fillStyle = t.dn ? (t.rvb ? '#6ee7b7' : '#fca5a5') : '#ffffff';
    ctx.fillText(labelText, lx, ly);
  }

  ctx.restore();
}

export function drawOffscreenBossPointers(canvasMgr, camera, bosses = []) {
  if (!canvasMgr || !canvasMgr.ctx || !Array.isArray(bosses) || bosses.length === 0) return;
  const w = canvasMgr.width;
  const h = canvasMgr.height;
  if (!w || !h) return;

  const ctx = canvasMgr.ctx;
  const dpr = canvasMgr.dpr || 1;
  const zoom = camera?.zoom || 0.85;
  const camX = camera?.x || 0;
  const camY = camera?.y || 0;
  const halfW = w * 0.5;
  const halfH = h * 0.5;
  const padX = Math.min(48, w * 0.12);
  const padY = Math.min(48, h * 0.12);
  const placedLabels = [];
  const pulse = 0.5 + 0.5 * Math.sin(performance.now() * 0.007);

  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.font = "900 12px 'Exo 2', sans-serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < bosses.length; i++) {
    const b = bosses[i];
    if (!b || b.dead || b.destroyed || b.isDying || (b.hp !== undefined && b.hp <= 0)) continue;
    if (!Number.isFinite(b.x) || !Number.isFinite(b.y)) continue;
    const cfg = b.config || CONFIG.ENEMIES?.[b.archetypeKey] || {};
    const bossKey = String(b.archetypeKey || b.k || cfg.key || '').toLowerCase();
    const rawBossName = String(cfg.name || b.name || '').toLowerCase();
    if (cfg.hideBossPointer || bossKey === 'mirage' || rawBossName === 'mirage') continue;

    const sx = (b.x - camX) * zoom + halfW;
    const sy = (b.y - camY) * zoom + halfH;
    const sr = (b.radius || b.r || 150) * zoom;

    // Only show arrow when boss goes off screen
    if (
      sx >= -sr * 0.35 &&
      sx <= w + sr * 0.35 &&
      sy >= -sr * 0.35 &&
      sy <= h + sr * 0.35
    ) {
      continue;
    }

    const dx = sx - halfW;
    const dy = sy - halfH;
    const screenDist = Math.hypot(dx, dy);
    if (screenDist < 1) continue;

    const ux = dx / screenDist;
    const uy = dy / screenDist;
    const angle = Math.atan2(uy, ux);

    const tx = Math.abs(ux) > 1e-6 ? ((ux > 0 ? (w - padX - halfW) : (padX - halfW)) / ux) : Infinity;
    const ty = Math.abs(uy) > 1e-6 ? ((uy > 0 ? (h - padY - halfH) : (padY - halfH)) / uy) : Infinity;
    const clampScale = Math.min(tx, ty);
    const px = halfW + ux * clampScale;
    const py = halfH + uy * clampScale;

    const fillColor = b.color || cfg.color || '#f14e54';
    const strokeColor = b.stroke || cfg.stroke || '#7f1d1d';
    const bossName = String(cfg.name || b.name || 'Boss').toUpperCase().slice(0, 18);

    // Directional boss chevron arrow
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(angle);
    const arrowScale = 1 + pulse * 0.08;
    ctx.scale(arrowScale, arrowScale);

    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-11, -12.5);
    ctx.lineTo(-5.5, 0);
    ctx.lineTo(-11, 12.5);
    ctx.closePath();

    ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = -2;
    ctx.shadowOffsetY = 3;
    ctx.fillStyle = fillColor;
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    ctx.lineWidth = 3.0;
    ctx.strokeStyle = strokeColor;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Crisp outer dark rim for high contrast on both light/dark themes
    ctx.lineWidth = 1.25;
    ctx.strokeStyle = 'rgba(12, 16, 24, 0.88)';
    ctx.stroke();
    ctx.restore();

    const worldDist = Math.hypot(b.x - camX, b.y - camY);
    const distM = Math.max(1, Math.round(worldDist / 50));
    const labelText = `${bossName} · ${distM}m`;

    const textW = ctx.measureText(labelText).width;
    const halfLabelW = textW * 0.5 + 8;
    let lx = Math.max(halfLabelW + 8, Math.min(w - halfLabelW - 8, px - ux * 34));
    let ly = Math.max(22, Math.min(h - 22, py - uy * 28));

    for (let attempt = 0; attempt < 4; attempt++) {
      let overlaps = false;
      for (let j = 0; j < placedLabels.length; j++) {
        const box = placedLabels[j];
        if (Math.abs(lx - box.x) < (halfLabelW + box.hw) && Math.abs(ly - box.y) < 18) {
          overlaps = true;
          break;
        }
      }
      if (!overlaps) break;
      ly = ly > halfH ? Math.max(22, ly - 18) : Math.min(h - 22, ly + 18);
    }
    placedLabels.push({ x: lx, y: ly, hw: halfLabelW });

    ctx.lineWidth = 3.8;
    ctx.strokeStyle = 'rgba(12, 16, 24, 0.94)';
    ctx.lineJoin = 'round';
    ctx.strokeText(labelText, lx, ly);
    ctx.fillStyle = '#fde68a';
    ctx.fillText(labelText, lx, ly);
  }

  ctx.restore();
}
