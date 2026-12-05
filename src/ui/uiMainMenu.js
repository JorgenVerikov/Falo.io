import { CONFIG, computeStrokeColor, getTankRenderParts, getOuterArmorLayers } from '../core/config.js';
import { drawPreviewPolygon, drawPreviewBodyEmblem, drawPreviewOrbitShieldRing, drawPreviewOrbitShieldNodes } from './uiPreviews.js';

export class MainMenuController {
  constructor(uiMgr) {
    this.ui = uiMgr;
    this.overlay = document.getElementById('main-menu-overlay');
    this.scene = document.getElementById('main-menu-scene');
    this.rightPanel = document.getElementById('main-menu-right-panel');
    this.tankWrap = document.getElementById('main-menu-hero-tank-wrap');
    this.tankCanvas = document.getElementById('menu-hero-tank-canvas');
    this.authContainer = document.getElementById('auth-status-container');
    this.fullscreenBtn = document.getElementById('main-menu-fullscreen-btn');
    this.ctx = this.tankCanvas ? this.tankCanvas.getContext('2d') : null;

    this.targetNx = 0;
    this.targetNy = 0;
    this.curNx = 0;
    this.curNy = 0;

    this.mouseX = window.innerWidth * 0.6;
    this.mouseY = window.innerHeight * 0.5;
    this.hasMouseMoved = false;

    this.tankAngle = 0;
    this.spinAngle = 0;
    this.swayTime = 0;
    this.rafId = null;
    this.lastTime = performance.now();

    this.randomChassisKey = 'basic';
    this.randomColorKey = 'default';
    this.pickRandomTank();

    this.reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;

    this.bindEvents();
    this.resizeCanvas();
    this.startLoop();
  }

  pickRandomTank() {
    const chassisKeys = Object.keys(CONFIG.CHASSIS || {});
    if (chassisKeys.length > 0) {
      let nextKey = chassisKeys[Math.floor(Math.random() * chassisKeys.length)];
      if (chassisKeys.length > 1 && nextKey === this.randomChassisKey) {
        nextKey = chassisKeys[(chassisKeys.indexOf(nextKey) + 1 + Math.floor(Math.random() * (chassisKeys.length - 1))) % chassisKeys.length];
      }
      this.randomChassisKey = nextKey;
    }

    const colorKeys = Object.keys(CONFIG.COLOR_THEMES || {});
    if (colorKeys.length > 0) {
      this.randomColorKey = colorKeys[Math.floor(Math.random() * colorKeys.length)];
    }
  }

  updatePointerTarget(clientX, clientY) {
    if (!this.isVisible()) return;
    this.hasMouseMoved = true;
    this.mouseX = clientX;
    this.mouseY = clientY;
    const w = window.innerWidth || 1;
    const h = window.innerHeight || 1;
    this.targetNx = Math.max(-1, Math.min(1, (clientX / w - 0.5) * 2));
    this.targetNy = Math.max(-1, Math.min(1, (clientY / h - 0.5) * 2));
  }

  bindEvents() {
    window.addEventListener('pointermove', (e) => {
      this.updatePointerTarget(e.clientX, e.clientY);
    }, { passive: true });

    window.addEventListener('pointerdown', (e) => {
      this.updatePointerTarget(e.clientX, e.clientY);
    }, { passive: true });

    window.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches.length > 0) {
        this.updatePointerTarget(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    window.addEventListener('touchmove', (e) => {
      if (e.touches && e.touches.length > 0) {
        this.updatePointerTarget(e.touches[0].clientX, e.touches[0].clientY);
      }
    }, { passive: true });

    const resetTouchTilt = (e) => {
      if (!e || e.pointerType === 'touch' || e.type === 'touchend' || e.type === 'touchcancel') {
        this.targetNx = 0;
        this.targetNy = 0;
      }
    };

    window.addEventListener('pointerup', resetTouchTilt, { passive: true });
    window.addEventListener('pointercancel', resetTouchTilt, { passive: true });
    window.addEventListener('touchend', resetTouchTilt, { passive: true });
    window.addEventListener('touchcancel', resetTouchTilt, { passive: true });

    document.addEventListener('mouseleave', () => {
      this.targetNx = 0;
      this.targetNy = 0;
    });

    window.addEventListener('resize', () => {
      this.resizeCanvas();
    });
  }

  isVisible() {
    return Boolean(this.overlay && !this.overlay.classList.contains('hidden'));
  }

  resizeCanvas() {
    if (!this.tankCanvas || !this.tankWrap) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = this.tankWrap.getBoundingClientRect();
    const cssW = Math.max(260, Math.round(this.tankWrap.clientWidth || rect.width || 560));
    const cssH = Math.max(220, Math.round(this.tankWrap.clientHeight || rect.height || 560));

    this.tankCanvas.width = Math.round(cssW * dpr);
    this.tankCanvas.height = Math.round(cssH * dpr);
    this.cssWidth = cssW;
    this.cssHeight = cssH;
    this.dpr = dpr;
  }

  getTankVisualConfig() {
    const chassis = CONFIG.CHASSIS[this.randomChassisKey] || CONFIG.CHASSIS.basic;
    const theme = CONFIG.COLOR_THEMES[this.randomColorKey] || CONFIG.COLOR_THEMES.default;
    const fillColor = theme?.color || '#00b2e1';
    const strokeColor = theme?.stroke || computeStrokeColor(fillColor);

    return { chassis, fillColor, strokeColor };
  }

  computeTankLayout(w, h, chassis) {
    const isPortraitNarrow = window.innerWidth <= 820 && window.innerHeight > 460;
    const cx = isPortraitNarrow ? w * 0.5 : w * 0.45;
    const cy = isPortraitNarrow ? h * 0.52 : h * 0.48;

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

    const topPad = 24;
    const sidePad = 24;
    const bottomPad = isPortraitNarrow ? 16 : 86;
    const safeRadius = Math.max(
      48,
      Math.min(cx - sidePad, w - cx - sidePad, cy - topPad, h - cy - bottomPad)
    );

    const maxBase = isPortraitNarrow ? Math.min(w, h) * 0.24 : Math.min(w, h) * 0.2;
    const baseRadius = Math.max(28, Math.min(safeRadius / (maxUnitExtent + 0.18), maxBase));

    return { cx, cy, baseRadius, playerR };
  }

  drawHeroTank() {
    if (!this.ctx || !this.tankCanvas) return;
    const ctx = this.ctx;
    const dpr = this.dpr || 1;
    const w = this.cssWidth || 560;
    const h = this.cssHeight || 560;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    const { chassis, fillColor, strokeColor } = this.getTankVisualConfig();
    const { cx, cy, baseRadius, playerR } = this.computeTankLayout(w, h, chassis);
    const bodyMult = chassis.radiusMultiplier || 1.0;
    const radius = baseRadius * bodyMult;
    const scale = (baseRadius / playerR) * bodyMult;
    const strokeWidth = Math.max(3.5, Math.round(radius * 0.085));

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

  update(dt) {
    if (!this.isVisible()) return;

    if (!this.cssWidth || !this.cssHeight) {
      this.resizeCanvas();
    }

    const lerp = 1 - Math.exp(-10 * dt);
    this.curNx += (this.targetNx - this.curNx) * lerp;
    this.curNy += (this.targetNy - this.curNy) * lerp;
    this.spinAngle += dt * 0.8;

    const { chassis } = this.getTankVisualConfig();

    // Aim hero tank smoothly toward cursor
    if (this.tankCanvas) {
      const rect = this.tankCanvas.getBoundingClientRect();
      const { cx, cy } = this.computeTankLayout(rect.width || 560, rect.height || 560, chassis);
      const centerX = rect.left + cx;
      const centerY = rect.top + cy;
      const targetAngle = this.hasMouseMoved
        ? Math.atan2(this.mouseY - centerY, this.mouseX - centerX)
        : 0;
      const diff = Math.atan2(Math.sin(targetAngle - this.tankAngle), Math.cos(targetAngle - this.tankAngle));
      this.tankAngle += diff * (1 - Math.exp(-12 * dt));
    }

    this.swayTime += dt;

    if (!this.reducedMotion) {
      const swayCfg = CONFIG.CAMERA?.menuSway || {};
      const swayNx = Math.sin(this.swayTime * (swayCfg.speedX ?? 0.72)) * (swayCfg.amplitudeX ?? 0.28);
      const swayNy = Math.cos(this.swayTime * (swayCfg.speedY ?? 0.56)) * (swayCfg.amplitudeY ?? 0.22);
      const effNx = this.curNx + swayNx;
      const effNy = this.curNy + swayNy;
      const isDesktop = window.innerWidth > 820;
      const isPortraitNarrow = window.innerWidth <= 820 && window.innerHeight > 460;
      const isCompactLandscape = window.innerHeight <= 460;

      if (this.rightPanel) {
        if (isPortraitNarrow) {
          const panelRy = -effNx * 2.5;
          const panelRx = 8 + effNy * 2.5;
          const panelRz = -effNx * 0.6;
          const panelTx = -effNx * 14;
          const panelTy = -effNy * 9;
          const panelTz = effNy * 12;
          this.rightPanel.style.transform =
            `perspective(880px) translate3d(${panelTx.toFixed(2)}px, ${panelTy.toFixed(2)}px, ${panelTz.toFixed(2)}px) rotateY(${panelRy.toFixed(2)}deg) rotateX(${panelRx.toFixed(2)}deg) rotateZ(${panelRz.toFixed(2)}deg)`;
        } else {
          const baseRy = isCompactLandscape ? -9.5 : -11.0;
          const rightProximity = Math.max(0, Math.min(1, (effNx + 0.15) / 1.15));
          const easedProximity = rightProximity * rightProximity * (3 - 2 * rightProximity);
          const panelRy = baseRy - effNx * 2.6;
          const panelRx = 0.6 + effNy * 3.4;
          const panelRz = -0.5 - effNx * 1.15 + effNy * 0.45;
          const panelTx = -effNx * 28;
          const panelTy = -effNy * 17;
          const panelTz = effNx * 22 + easedProximity * 18;
          this.rightPanel.style.transform =
            `perspective(900px) translate3d(${panelTx.toFixed(2)}px, ${panelTy.toFixed(2)}px, ${panelTz.toFixed(2)}px) rotateY(${panelRy.toFixed(2)}deg) rotateX(${panelRx.toFixed(2)}deg) rotateZ(${panelRz.toFixed(2)}deg)`;
        }
      }

      if (this.tankWrap) {
        const tankTx = -effNx * 22;
        const tankTy = -effNy * 14 + Math.sin(this.swayTime * (swayCfg.bobSpeed ?? 1.15)) * (swayCfg.bobAmplitude ?? 6.0);
        const tankTz = isPortraitNarrow ? 0 : (-effNx * 10);
        const tankRy = isPortraitNarrow ? (-effNx * 2.0) : (3.5 - effNx * 2.5);
        const tankRx = effNy * 2.8;
        const tankRz = -effNx * 0.7;
        this.tankWrap.style.transform =
          `perspective(900px) translate3d(${tankTx.toFixed(2)}px, ${tankTy.toFixed(2)}px, ${tankTz.toFixed(2)}px) rotateY(${tankRy.toFixed(2)}deg) rotateX(${tankRx.toFixed(2)}deg) rotateZ(${tankRz.toFixed(2)}deg)`;
      }

      if (this.authContainer) {
        if (isDesktop) {
          const authTx = -effNx * 12;
          const authTy = -effNy * 8;
          const authTz = -effNx * 12;
          const authRy = 12.5 - effNx * 2.6;
          const authRx = 5 + effNy * 2.6;
          this.authContainer.style.setProperty('--auth-tx', `${authTx.toFixed(2)}px`);
          this.authContainer.style.setProperty('--auth-ty', `${authTy.toFixed(2)}px`);
          this.authContainer.style.setProperty('--auth-tz', `${authTz.toFixed(2)}px`);
          this.authContainer.style.setProperty('--auth-rx', `${authRx.toFixed(2)}deg`);
          this.authContainer.style.setProperty('--auth-ry', `${authRy.toFixed(2)}deg`);
        } else {
          this.authContainer.style.setProperty('--auth-tx', '0px');
          this.authContainer.style.setProperty('--auth-ty', '0px');
          this.authContainer.style.setProperty('--auth-tz', '0px');
          this.authContainer.style.setProperty('--auth-rx', '0deg');
          this.authContainer.style.setProperty('--auth-ry', '0deg');
        }
      }

      if (this.fullscreenBtn) {
        if (isDesktop) {
          const fsTx = -effNx * 11;
          const fsTy = -effNy * 8;
          const fsTz = -effNx * 12;
          const fsRy = 12.5 - effNx * 2.6;
          const fsRx = -5 + effNy * 2.6;
          this.fullscreenBtn.style.setProperty('--fs-tx', `${fsTx.toFixed(2)}px`);
          this.fullscreenBtn.style.setProperty('--fs-ty', `${fsTy.toFixed(2)}px`);
          this.fullscreenBtn.style.setProperty('--fs-tz', `${fsTz.toFixed(2)}px`);
          this.fullscreenBtn.style.setProperty('--fs-rx', `${fsRx.toFixed(2)}deg`);
          this.fullscreenBtn.style.setProperty('--fs-ry', `${fsRy.toFixed(2)}deg`);
        } else {
          this.fullscreenBtn.style.setProperty('--fs-tx', '0px');
          this.fullscreenBtn.style.setProperty('--fs-ty', '0px');
          this.fullscreenBtn.style.setProperty('--fs-tz', '0px');
          this.fullscreenBtn.style.setProperty('--fs-rx', '0deg');
          this.fullscreenBtn.style.setProperty('--fs-ry', '0deg');
        }
      }

      if (this.overlay) {
        const bgX = -effNx * 14;
        const bgY = -effNy * 11;
        const glowX = -effNx * 7;
        const glowY = -effNy * 5;
        this.overlay.style.backgroundPosition = `${glowX.toFixed(1)}px ${glowY.toFixed(1)}px, ${bgX.toFixed(1)}px ${bgY.toFixed(1)}px, ${bgX.toFixed(1)}px ${bgY.toFixed(1)}px`;
      }
    }

    this.drawHeroTank();
  }

  onShow({ randomize = true } = {}) {
    if (randomize) this.pickRandomTank();
    this.resizeCanvas();
    this.drawHeroTank();
  }

  startLoop() {
    const tick = (now) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.update(dt);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }
}
