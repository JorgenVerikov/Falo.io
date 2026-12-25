import { CONFIG, computeStrokeColor, getThemeFill, getTankRenderParts, getDynamicTankRenderParts, getRotaryBarrelColors, getOuterArmorLayers } from '../core/config.js';
import { getResponsiveCanvasDpr } from '../core/mobileControls.js';
import { drawPreviewPolygon, drawPreviewBodyEmblem, drawPreviewOrbitShieldRing, drawPreviewOrbitShieldNodes, drawRotaryDrumSeams, getAllOrbitShields, drawPreviewCustomPart } from './uiPreviews.js';
import { drawRealTankChassis, drawGustavChassis, drawVickersChassis, drawPanzer3Chassis, drawPz38tChassis, drawBt7Chassis, drawM3StuartChassis, drawCrusaderChassis, drawCromwellChassis, drawChurchillChassis, drawBlackPrinceChassis, drawHaGoChassis, drawChiHaChassis, drawChiNuChassis, drawChiRiChassis, drawShermanChassis, drawT34Chassis, drawKv1Chassis, drawPershingChassis, drawHerrscherChassis, drawT28Chassis, drawIs2Chassis, getCustomChassisModel } from '../core/realTankRenderer.js';
import { pickHangarParkedFleet, renderMenuHangarBackground } from './uiMenuHangar.js';

export class MainMenuController {
  constructor(uiMgr) {
    this.ui = uiMgr;
    this.overlay = document.getElementById('main-menu-overlay');
    this.hangarCanvas = document.getElementById('menu-hangar-bg-canvas');
    this.scene = document.getElementById('main-menu-scene');
    this.rightPanel = document.getElementById('main-menu-right-panel');
    this.tankWrap = document.getElementById('main-menu-hero-tank-wrap');
    this.tankCanvas = document.getElementById('menu-hero-tank-canvas');
    this.authContainer = document.getElementById('auth-status-container');
    this.friendsBtn = document.getElementById('main-menu-friends-btn');
    this.fullscreenBtn = document.getElementById('main-menu-fullscreen-btn');
    this.legalLinks = document.getElementById('main-menu-legal-links');
    this.achievementsBtn = document.getElementById('main-menu-achievements-btn');
    this.dailyBtn = document.getElementById('main-menu-daily-btn');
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
    this.hangarFleet = [];
    this.hangarSeed = 3107;
    this._hangarLastKey = '';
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

    this.hangarFleet = pickHangarParkedFleet(this.randomChassisKey);
    this._hangarLastKey = '';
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
    const rect = this.tankWrap.getBoundingClientRect();
    const cssW = Math.max(260, Math.round(this.tankWrap.clientWidth || rect.width || 560));
    const cssH = Math.max(220, Math.round(this.tankWrap.clientHeight || rect.height || 560));
    const dpr = getResponsiveCanvasDpr(cssW, cssH);

    const nextW = Math.round(cssW * dpr);
    const nextH = Math.round(cssH * dpr);
    if (this.tankCanvas.width !== nextW || this.tankCanvas.height !== nextH) {
      this.tankCanvas.width = nextW;
      this.tankCanvas.height = nextH;
    }
    this.cssWidth = cssW;
    this.cssHeight = cssH;
    this.dpr = dpr;
    const cRect = this.tankCanvas.getBoundingClientRect();
    if (cRect.width > 0 && cRect.height > 0) {
      this._cachedCanvasRect = { left: cRect.left, top: cRect.top, width: cRect.width, height: cRect.height };
    }
    this.renderHangarBg(true);
  }

  renderHangarBg(force = false) {
    if (!this.hangarCanvas) return;
    const vw = Math.max(320, Math.round(window.innerWidth || 1280));
    const vh = Math.max(320, Math.round(window.innerHeight || 720));
    const isLight = Boolean(document.body?.classList?.contains('theme-light'));
    const dpr = getResponsiveCanvasDpr(vw, vh);
    const wrapW = this.cssWidth || this.tankWrap?.clientWidth || 560;
    const wrapH = this.cssHeight || this.tankWrap?.clientHeight || 560;
    const { chassis } = this.getTankVisualConfig();
    const layout = this.computeTankLayout(wrapW, wrapH, chassis);
    const bayCenterX = Math.round((this.tankWrap?.offsetLeft || 0) + layout.cx);
    const bayCenterY = Math.round((this.tankWrap?.offsetTop || 0) + layout.cy);
    const key = `${vw}x${vh}:${dpr}:${isLight ? 1 : 0}:${bayCenterX}x${bayCenterY}:${this.hangarFleet.join(',')}`;
    if (!force && key === this._hangarLastKey) return;
    this._hangarLastKey = key;
    renderMenuHangarBackground(this.hangarCanvas, {
      cssWidth: vw,
      cssHeight: vh,
      dpr,
      overscan: 24,
      isLight,
      bayCenterX,
      bayCenterY,
      parkedFleet: this.hangarFleet,
      seed: this.hangarSeed
    });
  }

  getTankVisualConfig() {
    const chassis = CONFIG.CHASSIS[this.randomChassisKey] || CONFIG.CHASSIS.basic;
    const theme = CONFIG.COLOR_THEMES[this.randomColorKey] || CONFIG.COLOR_THEMES.default;
    const fillColor = getThemeFill(theme);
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
    const orbitShields = getAllOrbitShields(chassis);
    for (let i = 0; i < orbitShields.length; i++) {
      const s = orbitShields[i];
      maxUnitExtent = Math.max(maxUnitExtent, bodyMult * ((s.ringRadiusMultiplier ?? 1.88) + (s.nodeRadiusMultiplier ?? 0.50)));
    }
    if (Array.isArray(chassis.customParts)) {
      for (let i = 0; i < chassis.customParts.length; i++) {
        const p = chassis.customParts[i];
        if (!p) continue;
        const reachUnit = ((Math.hypot(p.offsetX || 0, p.offsetY || 0) + (p.radius || 15)) / playerR) * bodyMult;
        maxUnitExtent = Math.max(maxUnitExtent, reachUnit);
      }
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

    const customModel = getCustomChassisModel(chassis);
    if (customModel === 'gustav') {
      const gRadius = Math.min(w, h) * 0.148;
      const sway = Math.sin(this.spinAngle * 1.4) * 0.45;
      drawGustavChassis(ctx, 0, 0, gRadius, this.tankAngle, fillColor, strokeColor, {
        centerVisual: true,
        trackOffsetL: this.spinAngle * 22,
        trackOffsetR: this.spinAngle * 22,
        leftTurretAngle: this.tankAngle - Math.PI * 0.5 + sway,
        rightTurretAngle: this.tankAngle + Math.PI * 0.5 - sway,
        rearLeftTurretAngle: this.tankAngle - Math.PI * 0.5 + sway,
        rearRightTurretAngle: this.tankAngle + Math.PI * 0.5 - sway,
        strokeWidth: Math.max(2.0, gRadius * 0.068)
      });
      ctx.restore();
      return;
    }

    if (customModel === 'panzer3') {
      const pRadius = Math.min(w, h) * 0.21;
      const hullPreviewAngle = Math.PI * 0.86;
      drawPanzer3Chassis(ctx, 0, 0, pRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, pRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'sherman') {
      const sRadius = Math.min(w, h) * 0.21;
      const hullPreviewAngle = Math.PI * 0.86;
      drawShermanChassis(ctx, 0, 0, sRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, sRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 't34') {
      const tRadius = Math.min(w, h) * 0.202;
      const hullPreviewAngle = Math.PI * 0.86;
      drawT34Chassis(ctx, 0, 0, tRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, tRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'kv1') {
      const kRadius = Math.min(w, h) * 0.205;
      const hullPreviewAngle = Math.PI * 0.86;
      drawKv1Chassis(ctx, 0, 0, kRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, kRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'pershing') {
      const pRadius = Math.min(w, h) * 0.195;
      const hullPreviewAngle = Math.PI * 0.86;
      drawPershingChassis(ctx, 0, 0, pRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, pRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'pz38t') {
      const pRadius = Math.min(w, h) * 0.215;
      const hullPreviewAngle = Math.PI * 0.86;
      drawPz38tChassis(ctx, 0, 0, pRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, pRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'bt7') {
      const bRadius = Math.min(w, h) * 0.21;
      const hullPreviewAngle = Math.PI * 0.86;
      drawBt7Chassis(ctx, 0, 0, bRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, bRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'm3stuart') {
      const sRadius = Math.min(w, h) * 0.215;
      const hullPreviewAngle = Math.PI * 0.86;
      drawM3StuartChassis(ctx, 0, 0, sRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, sRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'crusader') {
      const cRadius = Math.min(w, h) * 0.205;
      const hullPreviewAngle = Math.PI * 0.86;
      drawCrusaderChassis(ctx, 0, 0, cRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, cRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'cromwell') {
      const cRadius = Math.min(w, h) * 0.198;
      const hullPreviewAngle = Math.PI * 0.86;
      drawCromwellChassis(ctx, 0, 0, cRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, cRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'churchill') {
      const chRadius = Math.min(w, h) * 0.186;
      const hullPreviewAngle = Math.PI * 0.86;
      drawChurchillChassis(ctx, 0, 0, chRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, chRadius * 0.064),
        trackOffsetL: this.spinAngle * 20,
        trackOffsetR: this.spinAngle * 20
      });
      ctx.restore();
      return;
    }

    if (customModel === 'blackprince') {
      const bpRadius = Math.min(w, h) * 0.172;
      const hullPreviewAngle = Math.PI * 0.86;
      drawBlackPrinceChassis(ctx, 0, 0, bpRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, bpRadius * 0.064),
        trackOffsetL: this.spinAngle * 18,
        trackOffsetR: this.spinAngle * 18
      });
      ctx.restore();
      return;
    }

    if (customModel === 'hago') {
      const hRadius = Math.min(w, h) * 0.218;
      const hullPreviewAngle = Math.PI * 0.86;
      drawHaGoChassis(ctx, 0, 0, hRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, hRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'chiha') {
      const cRadius = Math.min(w, h) * 0.195;
      const hullPreviewAngle = Math.PI * 0.86;
      drawChiHaChassis(ctx, 0, 0, cRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, cRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'chinu') {
      const cRadius = Math.min(w, h) * 0.188;
      const hullPreviewAngle = Math.PI * 0.86;
      drawChiNuChassis(ctx, 0, 0, cRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, cRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'chiri') {
      const cRadius = Math.min(w, h) * 0.175;
      const hullPreviewAngle = Math.PI * 0.86;
      drawChiRiChassis(ctx, 0, 0, cRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, cRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'vickers') {
      const vRadius = Math.min(w, h) * 0.22;
      const hullPreviewAngle = Math.PI * 0.86;
      drawVickersChassis(ctx, 0, 0, vRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, vRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'herrscher') {
      const hRadius = Math.min(w, h) * 0.19;
      const hullPreviewAngle = Math.PI * 0.86;
      drawHerrscherChassis(ctx, 0, 0, hRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, hRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 't28') {
      const tRadius = Math.min(w, h) * 0.168;
      drawT28Chassis(ctx, 0, 0, tRadius, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, tRadius * 0.062),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (customModel === 'is2') {
      const iRadius = Math.min(w, h) * 0.185;
      const hullPreviewAngle = Math.PI * 0.86;
      drawIs2Chassis(ctx, 0, 0, iRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, iRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    if (chassis.realTankPhysics) {
      const rtRadius = Math.min(w, h) * 0.21;
      const hullPreviewAngle = Math.PI * 0.86;
      drawRealTankChassis(ctx, 0, 0, rtRadius, hullPreviewAngle, this.tankAngle, fillColor, strokeColor, {
        strokeWidth: Math.max(2.4, rtRadius * 0.064),
        trackOffsetL: this.spinAngle * 24,
        trackOffsetR: this.spinAngle * 24
      });
      ctx.restore();
      return;
    }

    const effBodyFill = chassis.customBodyColor || fillColor;
    const effBodyStroke = chassis.customBodyColor
      ? (chassis.customBodyStroke || computeStrokeColor(chassis.customBodyColor))
      : strokeColor;
    const heroOrbitShields = getAllOrbitShields(chassis);
    for (let i = 0; i < heroOrbitShields.length; i++) {
      drawPreviewOrbitShieldRing(ctx, radius, heroOrbitShields[i]);
    }

    const armorLayers = getOuterArmorLayers(chassis);
    for (let i = 0; i < armorLayers.length; i++) {
      const layer = armorLayers[i];
      const outerRadius = radius * (layer.radiusMultiplier || 1.55);
      const innerRadius = layer.innerRadiusMultiplier ? radius * layer.innerRadiusMultiplier : 0;
      const layerAngle = (layer.initialAngle || 0) + this.spinAngle * ((layer.spinSpeed ?? 2.2) / 4);
      drawPreviewPolygon(
        ctx, 0, 0, outerRadius,
        layer.sides ?? 6,
        layerAngle,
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
        drawPreviewCustomPart(ctx, customPartsList[i], scale, this.tankAngle, effBodyFill, effBodyStroke, strokeWidth * 0.85, { spinTime: this.spinAngle });
      }
    }

    const drawTurret = (turret, rotaryYOffset = null, rotaryDepth = undefined) => {
      ctx.save();
      ctx.rotate(this.tankAngle + (turret.angleOffset || 0));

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

      const rawFill = turret.sameColorAsBody ? effBodyFill : (turret.fillColor || '#999999');
      const rawStroke = turret.sameColorAsBody ? effBodyStroke : (turret.strokeColor || '#666666');
      const shaded = (rotaryDepth !== undefined)
        ? getRotaryBarrelColors(rotaryDepth, rawFill, rawStroke)
        : { fill: rawFill, stroke: rawStroke };
      const tFill = shaded.fill;
      const tStroke = shaded.stroke;
      const tStrokeW = turret.strokeWidth !== undefined ? strokeWidth * 0.9 * (turret.strokeWidth / 3.5) : strokeWidth * 0.9;

      ctx.fillStyle = tFill;
      ctx.strokeStyle = tStroke;
      ctx.lineWidth = tStrokeW;

      if (!turret.isAutoTurret || ((turret.length || 0) > 0 && (turret.width || 0) > 0)) {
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
          drawRotaryDrumSeams(ctx, bX, bY, tLen, halfBack, halfFront, chassis.rotaryBarrel, this.spinAngle * 3.5, tStroke, tStrokeW);
        }
        ctx.lineJoin = turret.lineJoin || 'round';
        ctx.stroke();
      }

      if (turret.isAutoTurret && !turret.hideMount) {
        const mountR = (turret.mountRadius || 11) * scale;
        const mFill = turret.mountSameColorAsBody ? effBodyFill : (turret.mountFillColor || tFill);
        const mStroke = turret.mountSameColorAsBody ? effBodyStroke : (turret.mountStrokeColor || tStroke);
        ctx.beginPath();
        ctx.arc(bx, tY, mountR, 0, Math.PI * 2);
        ctx.fillStyle = mFill;
        ctx.fill();
        ctx.lineWidth = tStrokeW * 0.94;
        ctx.strokeStyle = mStroke;
        ctx.stroke();
      }

      ctx.restore();
    };

    const previewParts = chassis.rotaryBarrel
      ? getDynamicTankRenderParts(chassis, null, this.spinAngle * 3.5)
      : getTankRenderParts(chassis);
    previewParts.forEach(part => {
      if (part.type === 'body') {
        const bodySides = chassis.sides || 0;
        const bodyStarRatio = (bodySides === 3) ? 0.28 : ((bodySides === 4) ? 0.36 : 0.45);
        const bodyInnerR = (chassis.bodyIsStar && bodySides >= 3) ? radius * bodyStarRatio : 0;
        drawPreviewPolygon(
          ctx, 0, 0, radius,
          bodySides,
          this.tankAngle + (chassis.bodyAngleOffset || 0),
          effBodyFill,
          effBodyStroke,
          strokeWidth,
          bodyInnerR
        );
        if (chassis.bodyEmblem) {
          drawPreviewBodyEmblem(ctx, 0, 0, radius, this.tankAngle, chassis.bodyEmblem, strokeWidth * 0.9, this.spinAngle);
        }
      } else {
        drawTurret(part.turret, part.rotaryYOffset ?? null, part.rotaryDepth);
      }
    });

    for (let i = 0; i < customPartsList.length; i++) {
      if ((customPartsList[i].layer ?? 1) > 0) {
        drawPreviewCustomPart(ctx, customPartsList[i], scale, this.tankAngle, effBodyFill, effBodyStroke, strokeWidth * 0.85, { spinTime: this.spinAngle });
      }
    }

    for (let i = 0; i < heroOrbitShields.length; i++) {
      const os = heroOrbitShields[i];
      const orbitOffset = this.spinAngle * ((os.spinSpeed ?? 0.65) / 2.2);
      drawPreviewOrbitShieldNodes(ctx, radius, orbitOffset, os, strokeWidth * 0.9);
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

    // Aim hero tank smoothly toward cursor using cached rect (avoids per-frame layout reflow)
    if (this.tankCanvas) {
      const rect = this._cachedCanvasRect || this.tankCanvas.getBoundingClientRect();
      if (!this._cachedCanvasRect && rect.width > 0) {
        this._cachedCanvasRect = { left: rect.left, top: rect.top, width: rect.width, height: rect.height };
      }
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
      const isPortraitNarrow = window.innerWidth <= 820 && window.innerHeight > 460;

      if (this.rightPanel) {
        if (isPortraitNarrow) {
          if (this.rightPanel.style.transform) this.rightPanel.style.transform = '';
        } else {
          const rpTx = -effNx * 7;
          const rpTy = -effNy * 5;
          const rpRy = -11 + effNx * 2.2;
          const rpRx = 0.6 - effNy * 1.8;
          const rpRz = -0.5 + effNx * 0.35;
          this.rightPanel.style.transform =
            `perspective(900px) translate3d(${rpTx.toFixed(2)}px, ${rpTy.toFixed(2)}px, 0) rotateY(${rpRy.toFixed(2)}deg) rotateX(${rpRx.toFixed(2)}deg) rotateZ(${rpRz.toFixed(2)}deg)`;
        }
      }

      if (this.authContainer) {
        this.authContainer.style.setProperty('--auth-tx', `${(-effNx * 5).toFixed(2)}px`);
        this.authContainer.style.setProperty('--auth-ty', `${(-effNy * 4).toFixed(2)}px`);
        this.authContainer.style.setProperty('--auth-rx', `${(5 - effNy * 1.5).toFixed(2)}deg`);
        this.authContainer.style.setProperty('--auth-ry', `${(14 + effNx * 2.0).toFixed(2)}deg`);
      }

      if (this.friendsBtn) {
        this.friendsBtn.style.setProperty('--friends-tx', `${(-effNx * 5).toFixed(2)}px`);
        this.friendsBtn.style.setProperty('--friends-ty', `${(-effNy * 4).toFixed(2)}px`);
        this.friendsBtn.style.setProperty('--friends-rx', `${(5 - effNy * 1.5).toFixed(2)}deg`);
        this.friendsBtn.style.setProperty('--friends-ry', `${(14 + effNx * 2.0).toFixed(2)}deg`);
      }

      if (this.fullscreenBtn) {
        this.fullscreenBtn.style.setProperty('--fs-tx', `${(-effNx * 5).toFixed(2)}px`);
        this.fullscreenBtn.style.setProperty('--fs-ty', `${(-effNy * 4).toFixed(2)}px`);
        this.fullscreenBtn.style.setProperty('--fs-rx', `${(-5 - effNy * 1.5).toFixed(2)}deg`);
        this.fullscreenBtn.style.setProperty('--fs-ry', `${(14 + effNx * 2.0).toFixed(2)}deg`);
      }

      if (this.legalLinks) {
        this.legalLinks.style.setProperty('--legal-tx', `${(-effNx * 5).toFixed(2)}px`);
        this.legalLinks.style.setProperty('--legal-ty', `${(-effNy * 4).toFixed(2)}px`);
        this.legalLinks.style.setProperty('--legal-rx', `${(5 - effNy * 1.5).toFixed(2)}deg`);
        this.legalLinks.style.setProperty('--legal-ry', `${(effNx * 2.0).toFixed(2)}deg`);
      }

      if (this.achievementsBtn) {
        this.achievementsBtn.style.setProperty('--ach-tx', `${(-effNx * 5).toFixed(2)}px`);
        this.achievementsBtn.style.setProperty('--ach-ty', `${(-effNy * 4).toFixed(2)}px`);
        this.achievementsBtn.style.setProperty('--ach-rx', `${(5 - effNy * 1.5).toFixed(2)}deg`);
        this.achievementsBtn.style.setProperty('--ach-ry', `${(-14 + effNx * 2.0).toFixed(2)}deg`);
      }

      if (this.dailyBtn) {
        this.dailyBtn.style.setProperty('--daily-tx', `${(-effNx * 5).toFixed(2)}px`);
        this.dailyBtn.style.setProperty('--daily-ty', `${(-effNy * 4).toFixed(2)}px`);
        this.dailyBtn.style.setProperty('--daily-rx', `${(-5 - effNy * 1.5).toFixed(2)}deg`);
        this.dailyBtn.style.setProperty('--daily-ry', `${(-14 + effNx * 2.0).toFixed(2)}deg`);
      }

      const camX = Math.max(-20, Math.min(20, Math.round(-effNx * 14 * 4) / 4));
      const camY = Math.max(-20, Math.min(20, Math.round(-effNy * 11 * 4) / 4));
      if (camX !== this._lastBgX || camY !== this._lastBgY) {
        this._lastBgX = camX;
        this._lastBgY = camY;
        const syncedTransform = `translate3d(${camX.toFixed(2)}px, ${camY.toFixed(2)}px, 0)`;
        if (this.tankWrap) {
          this.tankWrap.style.transform = syncedTransform;
        }
        if (this.hangarCanvas) {
          this.hangarCanvas.style.transform = syncedTransform;
        }
      }
    }

    this.renderHangarBg(false);
    this.drawHeroTank();
  }

  onShow({ randomize = true } = {}) {
    if (randomize) this.pickRandomTank();
    this._cachedCanvasRect = null;
    this.resizeCanvas();
    this.renderHangarBg(true);
    this.drawHeroTank();
    this.startLoop();
  }

  stopLoop() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  startLoop() {
    if (this.rafId) return;
    this.lastTime = performance.now();
    const tick = (now) => {
      if (!this.isVisible()) {
        this.rafId = null;
        return;
      }
      if (typeof document !== 'undefined' && document.hidden) {
        this.lastTime = now;
        this.rafId = requestAnimationFrame(tick);
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.update(dt);
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }
}
