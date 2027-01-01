import { CONFIG, applyCanvasFill, applyCanvasStroke } from './config.js';
import {
  drawWorldTerrain,
  drawWorldFlowerBloom,
  drawWorldCloudShadows,
  setTerrainMobileMode,
  setTerrainQualityTier
} from './terrainRenderer.js';
import { detectIsMobileDevice, detectLowEndMobileDevice, getResponsiveCanvasDpr } from './mobileControls.js';

export class CanvasManager {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d', { alpha: false });
    this.isMobile = detectIsMobileDevice();
    this.mobileQualityTier = (this.isMobile && detectLowEndMobileDevice()) ? 1 : 0; // 0 = high mobile, 1 = balanced mobile, 2 = max-FPS mobile
    setTerrainMobileMode(this.isMobile);
    setTerrainQualityTier(this.mobileQualityTier);
    this.dpr = getResponsiveCanvasDpr(window.innerWidth, window.innerHeight, this.isMobile);
    
    this.width = 0;
    this.height = 0;
    this.theme = 'light';
    this.shadowsEnabled = true;
    this.bloomEnabled = true;
    this._dashArcVisAlpha = 0;
    this._dashArcHoldTimer = 0;
    this._dashArcLastTimeMs = 0;

    this.resize();
    window.addEventListener('resize', () => this.resize());
    window.addEventListener('orientationchange', () => {
      setTimeout(() => this.resize(), 100);
    });
    window.addEventListener('falo:devicemodechange', (e) => {
      if (e?.detail && typeof e.detail.isMobile === 'boolean') {
        this.setMobileMode(e.detail.isMobile);
      }
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', () => this.resize());
    }
  }

  setMobileMode(isMobile) {
    const next = Boolean(isMobile);
    if (this.isMobile === next) return;
    this.isMobile = next;
    this.mobileQualityTier = (next && detectLowEndMobileDevice()) ? 1 : 0;
    setTerrainMobileMode(next);
    setTerrainQualityTier(this.mobileQualityTier);
    if (this.mobileQualityTier >= 1) {
      this.releaseBloomBuffers();
    }
    this.resize();
  }

  setMobileQualityTier(tier) {
    const clamped = this.isMobile ? Math.max(0, Math.min(2, Number(tier) | 0)) : 0;
    if (this.mobileQualityTier === clamped) return;
    this.mobileQualityTier = clamped;
    setTerrainQualityTier(clamped);
    if (clamped >= 1) {
      this.releaseBloomBuffers();
    }
    if (clamped >= 2) {
      this.releaseShadowBuffers();
    }
    this.resize();
  }

  needsOffscreenEntityPass() {
    if (this.isMobile && this.mobileQualityTier >= 2) return false;
    const bloomActive = this.bloomEnabled && (!this.isMobile || this.mobileQualityTier === 0);
    return Boolean(this.shadowsEnabled || bloomActive);
  }

  setTheme(themeName) {
    this.theme = themeName;
  }

  setShadowsEnabled(enabled) {
    this.shadowsEnabled = Boolean(enabled);
    if (!this.shadowsEnabled) {
      this.releaseShadowBuffers();
    }
  }

  setBloomEnabled(enabled) {
    this.bloomEnabled = Boolean(enabled);
    if (!this.bloomEnabled) {
      this.releaseBloomBuffers();
    }
  }

  releaseShadowBuffers() {
    if (this._entityCanvas) {
      this._entityCanvas.width = 1;
      this._entityCanvas.height = 1;
    }
    if (this._shadowSrcCanvas) {
      this._shadowSrcCanvas.width = 1;
      this._shadowSrcCanvas.height = 1;
    }
    if (this._shadowBlurCanvas) {
      this._shadowBlurCanvas.width = 1;
      this._shadowBlurCanvas.height = 1;
    }
  }

  releaseBloomBuffers() {
    if (this._bloomSrcCanvas) {
      this._bloomSrcCanvas.width = 1;
      this._bloomSrcCanvas.height = 1;
    }
    if (this._bloomBlurCanvas) {
      this._bloomBlurCanvas.width = 1;
      this._bloomBlurCanvas.height = 1;
    }
    if (this._bloomWideCanvas) {
      this._bloomWideCanvas.width = 1;
      this._bloomWideCanvas.height = 1;
    }
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    let nextDpr = getResponsiveCanvasDpr(this.width, this.height, this.isMobile);
    if (this.isMobile && this.mobileQualityTier > 0) {
      const tierScale = this.mobileQualityTier >= 2 ? 0.72 : 0.85;
      nextDpr = Math.max(this.mobileQualityTier >= 2 ? 0.62 : 0.70, Math.round(nextDpr * tierScale * 100) / 100);
    }
    this.dpr = nextDpr;

    const nextW = Math.max(1, Math.floor(this.width * this.dpr));
    const nextH = Math.max(1, Math.floor(this.height * this.dpr));
    if (this.canvas.width !== nextW || this.canvas.height !== nextH) {
      this.canvas.width = nextW;
      this.canvas.height = nextH;
    }

    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
  }

  clear() {
    this._hasEntityBufferThisFrame = false;
    this.ctx.save();
    this.ctx.setTransform(1, 0, 0, 1, 0, 0);
    this.ctx.fillStyle = (this.theme === 'light') ? CONFIG.ARENA.lightBg : CONFIG.ARENA.darkBg;
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.restore();
  }

  drawGrid(camera, gridSize = (CONFIG.ARENA && CONFIG.ARENA.gridSize) || 25) {
    const ctx = this.ctx;
    const zoom = camera.zoom || 0.85;
    const halfW = (this.width / 2) / zoom + 60;
    const halfH = (this.height / 2) / zoom + 60;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.translate(
      (this.width / 2) * this.dpr,
      (this.height / 2) * this.dpr
    );
    ctx.scale(zoom * this.dpr, zoom * this.dpr);
    ctx.translate(-camera.x, -camera.y);
    drawWorldTerrain(
      ctx,
      this.theme,
      camera.x - halfW,
      camera.y - halfH,
      camera.x + halfW,
      camera.y + halfH
    );
    ctx.restore();

    ctx.save();

    ctx.strokeStyle = (this.theme === 'light') ? CONFIG.ARENA.lightGrid : CONFIG.ARENA.darkGrid;
    ctx.lineWidth = 1 * this.dpr;

    const startX = ((-camera.x * camera.zoom + this.width / 2) % (gridSize * camera.zoom)) * this.dpr;
    const startY = ((-camera.y * camera.zoom + this.height / 2) % (gridSize * camera.zoom)) * this.dpr;

    const scaledStep = gridSize * camera.zoom * this.dpr;

    ctx.beginPath();
    for (let x = startX; x < this.canvas.width; x += scaledStep) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, this.canvas.height);
    }

    for (let y = startY; y < this.canvas.height; y += scaledStep) {
      ctx.moveTo(0, y);
      ctx.lineTo(this.canvas.width, y);
    }
    ctx.stroke();

    ctx.restore();
  }

  beginCamera(camera) {
    const zoom = camera.zoom || 0.85;
    const halfW = (this.width / 2) / zoom + 160;
    const halfH = (this.height / 2) / zoom + 160;
    this._camBounds = {
      minX: camera.x - halfW,
      maxX: camera.x + halfW,
      minY: camera.y - halfH,
      maxY: camera.y + halfH
    };
    this.ctx.save();
    this.ctx.translate(
      (this.width / 2) * this.dpr,
      (this.height / 2) * this.dpr
    );
    this.ctx.scale(camera.zoom * this.dpr, camera.zoom * this.dpr);
    this.ctx.translate(-camera.x, -camera.y);
  }

  endCamera() {
    this.ctx.restore();
    this._camBounds = null;
  }

  beginShadowEntityPass(camera) {
    if (!this._entityCanvas) {
      this._entityCanvas = document.createElement('canvas');
      this._entityCtx = this._entityCanvas.getContext('2d');
    }
    const w = Math.max(1, this.canvas.width);
    const h = Math.max(1, this.canvas.height);
    if (this._entityCanvas.width !== w || this._entityCanvas.height !== h) {
      this._entityCanvas.width = w;
      this._entityCanvas.height = h;
    }

    const ectx = this._entityCtx;
    ectx.setTransform(1, 0, 0, 1, 0, 0);
    ectx.clearRect(0, 0, w, h);

    this._shadowSavedCtx = this.ctx;
    this.ctx = ectx;
    this.beginCamera(camera);
  }

  endShadowEntityPass(camera, opts = {}) {
    if (!this._shadowSavedCtx || !this._entityCanvas) return;
    this.endCamera();
    this.ctx = this._shadowSavedCtx;
    this._shadowSavedCtx = null;
    if (!opts.skipBloomFlag) {
      this._hasEntityBufferThisFrame = true;
    }

    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    if (!this.shadowsEnabled) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(this._entityCanvas, 0, 0);
      ctx.restore();
      return;
    }

    const zoom = (camera && camera.zoom) ? camera.zoom : 0.85;
    const s = Math.max(0.35, zoom * this.dpr);
    const shadowScale = Number.isFinite(opts.shadowScale) && opts.shadowScale > 0 ? opts.shadowScale : 1.0;
    const cartoonyX = -5.5 * s * shadowScale;
    const cartoonyY = 6.5 * s * shadowScale;
    const blurY = 7.5 * s * shadowScale;
    const blurR = Math.min(30, 14 * s * Math.min(1.45, shadowScale));

    // Mobile fast path: reuse a single downscaled solid silhouette canvas for both soft & offset
    // shadows instead of running a Gaussian blur filter and full-res ctx.shadowColor pass every frame.
    if (this.isMobile) {
      const ds = this.mobileQualityTier >= 1 ? 0.20 : 0.30;
      const sw = Math.max(1, Math.ceil(w * ds));
      const sh = Math.max(1, Math.ceil(h * ds));
      if (!this._shadowSrcCanvas) {
        this._shadowSrcCanvas = document.createElement('canvas');
        this._shadowSrcCtx = this._shadowSrcCanvas.getContext('2d');
      }
      if (this._shadowSrcCanvas.width !== sw || this._shadowSrcCanvas.height !== sh) {
        this._shadowSrcCanvas.width = sw;
        this._shadowSrcCanvas.height = sh;
      }
      const sctx = this._shadowSrcCtx;
      sctx.setTransform(1, 0, 0, 1, 0, 0);
      sctx.globalCompositeOperation = 'copy';
      sctx.drawImage(this._entityCanvas, 0, 0, sw, sh);
      sctx.globalCompositeOperation = 'source-in';
      sctx.fillStyle = '#000000';
      sctx.fillRect(0, 0, sw, sh);
      sctx.globalCompositeOperation = 'source-over';

      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = true;
      if (this.mobileQualityTier === 0) {
        ctx.globalAlpha = 0.20;
        ctx.drawImage(this._shadowSrcCanvas, 0, blurY, w, h);
      }
      ctx.globalAlpha = this.mobileQualityTier >= 1 ? 0.38 : 0.34;
      ctx.drawImage(this._shadowSrcCanvas, cartoonyX, cartoonyY, w, h);
      ctx.globalAlpha = 1;
      ctx.drawImage(this._entityCanvas, 0, 0);
      ctx.restore();
      return;
    }

    // 1. Desktop: Soft ambient drop-shadow computed on a 1/4-scale buffer
    const ds = 0.25;
    const sw = Math.max(1, Math.ceil(w * ds));
    const sh = Math.max(1, Math.ceil(h * ds));
    if (!this._shadowSrcCanvas) {
      this._shadowSrcCanvas = document.createElement('canvas');
      this._shadowSrcCtx = this._shadowSrcCanvas.getContext('2d');
    }
    if (this._shadowSrcCanvas.width !== sw || this._shadowSrcCanvas.height !== sh) {
      this._shadowSrcCanvas.width = sw;
      this._shadowSrcCanvas.height = sh;
    }
    const sctx = this._shadowSrcCtx;
    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.globalCompositeOperation = 'copy';
    sctx.drawImage(this._entityCanvas, 0, 0, sw, sh);
    sctx.globalCompositeOperation = 'source-in';
    sctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    sctx.fillRect(0, 0, sw, sh);
    sctx.globalCompositeOperation = 'source-over';

    if (!this._shadowBlurCanvas) {
      this._shadowBlurCanvas = document.createElement('canvas');
      this._shadowBlurCtx = this._shadowBlurCanvas.getContext('2d');
    }
    if (this._shadowBlurCanvas.width !== sw || this._shadowBlurCanvas.height !== sh) {
      this._shadowBlurCanvas.width = sw;
      this._shadowBlurCanvas.height = sh;
    }
    const bctx = this._shadowBlurCtx;
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    bctx.clearRect(0, 0, sw, sh);
    const scaledBlur = Math.max(1.2, blurR * ds);
    if (typeof bctx.filter === 'string') {
      bctx.filter = `blur(${scaledBlur.toFixed(1)}px)`;
      bctx.drawImage(this._shadowSrcCanvas, 0, 0);
      bctx.filter = 'none';
    } else {
      bctx.shadowColor = 'rgba(0, 0, 0, 0.28)';
      bctx.shadowBlur = scaledBlur;
      bctx.shadowOffsetX = 0;
      bctx.shadowOffsetY = 0;
      bctx.drawImage(this._shadowSrcCanvas, 0, 0);
      bctx.shadowColor = 'transparent';
      bctx.shadowBlur = 0;
    }

    // 2. Composite soft ambient shadow, then crisp zero-blur cartoony shadow + full-res entities
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this._shadowBlurCanvas, 0, blurY, w, h);

    ctx.shadowColor = 'rgba(0, 0, 0, 0.42)';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = cartoonyX;
    ctx.shadowOffsetY = cartoonyY;
    ctx.drawImage(this._entityCanvas, 0, 0);
    ctx.restore();
  }

  drawCloudShadows(camera, timeSec, overcast = 0) {
    if (!this.shadowsEnabled || !camera) return;
    const zoom = camera.zoom || 0.85;
    const halfW = (this.width / 2) / zoom + 160;
    const halfH = (this.height / 2) / zoom + 160;
    this.beginCamera(camera);
    drawWorldCloudShadows(
      this.ctx,
      this.theme,
      camera.x - halfW,
      camera.y - halfH,
      camera.x + halfW,
      camera.y + halfH,
      timeSec,
      overcast
    );
    this.endCamera();
  }

  applyBloomPostProcess(camera, overcast = 0) {
    const oc = Math.max(0, Math.min(1, Number(overcast) || 0));
    const hasEntities = Boolean(this._hasEntityBufferThisFrame && this._entityCanvas);
    this._hasEntityBufferThisFrame = false;
    if (!this.bloomEnabled) return;
    if (this.isMobile && this.mobileQualityTier >= 1) return;
    const w = this.canvas.width;
    const h = this.canvas.height;
    if (w < 2 || h < 2) return;

    if (!this._bloomSrcCanvas) {
      this._bloomSrcCanvas = document.createElement('canvas');
      this._bloomSrcCtx = this._bloomSrcCanvas.getContext('2d', { alpha: false });
    }
    const sctx = this._bloomSrcCtx;
    if (!sctx || typeof sctx.filter !== 'string') return;

    const ds = this.isMobile ? 0.20 : 0.5;
    const sw = Math.max(2, Math.ceil(w * ds));
    const sh = Math.max(2, Math.ceil(h * ds));
    if (this._bloomSrcCanvas.width !== sw || this._bloomSrcCanvas.height !== sh) {
      this._bloomSrcCanvas.width = sw;
      this._bloomSrcCanvas.height = sh;
    }

    const isDark = this.theme === 'dark';
    const terrainBrightFilter = isDark
      ? 'brightness(0.44) contrast(5.2) brightness(1.38) saturate(1.08)'
      : 'brightness(0.49) contrast(5.8) brightness(1.76) saturate(1.16)';
    const entityBrightFilter = isDark
      ? 'brightness(0.44) contrast(3.8) brightness(1.48) saturate(1.12)'
      : 'brightness(0.54) contrast(3.5) brightness(1.88) saturate(1.22)';

    const entityOnlyMobileBloom = this.isMobile && this.mobileQualityTier >= 1 && hasEntities;

    sctx.setTransform(1, 0, 0, 1, 0, 0);
    sctx.imageSmoothingEnabled = true;
    sctx.globalCompositeOperation = 'source-over';
    sctx.fillStyle = '#000000';
    sctx.fillRect(0, 0, sw, sh);

    if (!entityOnlyMobileBloom) {
      sctx.filter = terrainBrightFilter;
      sctx.drawImage(this.canvas, 0, 0, sw, sh);
      sctx.filter = 'none';

      // Flower bright-pass: feeds pure petal colors directly into the post-process bloom
      // buffer so flowers stay crisp and emit a soft true-colored bloom aura only when bloom is on.
      if (camera) {
        const zoom = camera.zoom || 0.85;
        const halfW = (this.width / 2) / zoom + 80;
        const halfH = (this.height / 2) / zoom + 80;
        const rx = sw / w;
        const ry = sh / h;
        sctx.save();
        sctx.setTransform(1, 0, 0, 1, 0, 0);
        sctx.translate(this.width * 0.5 * this.dpr * rx, this.height * 0.5 * this.dpr * ry);
        sctx.scale(zoom * this.dpr * rx, zoom * this.dpr * ry);
        sctx.translate(-camera.x, -camera.y);
        sctx.globalCompositeOperation = 'lighten';
        sctx.globalAlpha = (isDark ? 0.26 : 0.60) * (1 - oc * 0.78);
        drawWorldFlowerBloom(
          sctx,
          this.theme,
          camera.x - halfW,
          camera.y - halfH,
          camera.x + halfW,
          camera.y + halfH
        );
        sctx.restore();
      }
    }

    // Entity bright-pass: captures bright tanks, shapes, and projectiles in true color
    // without letting ground grass/dirt bloom or turning dark hulls/barrels glowing.
    if (hasEntities) {
      sctx.globalCompositeOperation = entityOnlyMobileBloom ? 'source-over' : 'lighten';
      sctx.filter = entityBrightFilter;
      sctx.drawImage(this._entityCanvas, 0, 0, sw, sh);
      sctx.filter = 'none';
      sctx.globalCompositeOperation = 'source-over';
    }

    if (!this._bloomBlurCanvas) {
      this._bloomBlurCanvas = document.createElement('canvas');
      this._bloomBlurCtx = this._bloomBlurCanvas.getContext('2d', { alpha: false });
    }
    if (this._bloomBlurCanvas.width !== sw || this._bloomBlurCanvas.height !== sh) {
      this._bloomBlurCanvas.width = sw;
      this._bloomBlurCanvas.height = sh;
    }

    const zoom = (camera && camera.zoom) ? camera.zoom : 0.85;
    const s = Math.max(0.45, zoom * this.dpr);
    const blurScale = ds / 0.5;
    const innerBlur = Math.max(2.6, Math.min(13.5, 7.6 * s * blurScale * (this.isMobile ? 1.25 : 1.0)));

    const bctx = this._bloomBlurCtx;
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    bctx.imageSmoothingEnabled = true;
    bctx.fillStyle = '#000000';
    bctx.fillRect(0, 0, sw, sh);
    bctx.filter = `blur(${innerBlur.toFixed(1)}px)`;
    bctx.drawImage(this._bloomSrcCanvas, 0, 0);
    bctx.filter = 'none';

    const ctx = this.ctx;
    if (this.isMobile) {
      // Single-pass bloom composite on mobile cuts blur filters & full-viewport additive fills in half
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = (isDark ? 0.30 : 0.48) * (1 - oc * 0.55);
      ctx.drawImage(this._bloomBlurCanvas, 0, 0, w, h);
      ctx.restore();
      return;
    }

    const ww = Math.max(2, Math.ceil(sw * 0.5));
    const wh = Math.max(2, Math.ceil(sh * 0.5));
    if (!this._bloomWideCanvas) {
      this._bloomWideCanvas = document.createElement('canvas');
      this._bloomWideCtx = this._bloomWideCanvas.getContext('2d', { alpha: false });
    }
    if (this._bloomWideCanvas.width !== ww || this._bloomWideCanvas.height !== wh) {
      this._bloomWideCanvas.width = ww;
      this._bloomWideCanvas.height = wh;
    }
    const wctx = this._bloomWideCtx;
    const wideBlur = Math.max(6.4, Math.min(26.0, innerBlur * 1.85));
    wctx.setTransform(1, 0, 0, 1, 0, 0);
    wctx.imageSmoothingEnabled = true;
    wctx.fillStyle = '#000000';
    wctx.fillRect(0, 0, ww, wh);
    wctx.filter = `blur(${wideBlur.toFixed(1)}px)`;
    wctx.drawImage(this._bloomBlurCanvas, 0, 0, ww, wh);
    wctx.filter = 'none';

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.globalCompositeOperation = 'lighter';
    const bloomWeatherScale = 1 - oc * 0.55;
    ctx.globalAlpha = (isDark ? 0.22 : 0.36) * bloomWeatherScale;
    ctx.drawImage(this._bloomBlurCanvas, 0, 0, w, h);
    ctx.globalAlpha = (isDark ? 0.17 : 0.33) * bloomWeatherScale;
    ctx.drawImage(this._bloomWideCanvas, 0, 0, w, h);
    ctx.restore();
  }

  drawPolygon(x, y, radius, sides, angle = 0, fillColor = '#00e5ff', strokeColor = '#00a8bc', strokeWidth = 4, innerRadius = 0, shapeStyle = null, stretchX = 1, stretchY = 1) {
    const ctx = this.ctx;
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
      const totalPts = sides * 2;
      for (let i = 0; i < totalPts; i++) {
        const a = rot + (i * Math.PI) / sides;
        const r = (i % 2 === 0) ? radius : innerRadius;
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

  drawBodyEmblem(x, y, radius, angle = 0, emblem = null, strokeWidth = 3.2, spinTime = 0, parentColors = null) {
    if (!emblem) return;
    const baseFill = parentColors?.color ?? emblem.color ?? '#999999';
    const baseStroke = parentColors?.stroke ?? emblem.stroke ?? '#727272';
    if (Array.isArray(emblem.layers)) {
      const inherited = { color: baseFill, stroke: baseStroke };
      for (let i = 0; i < emblem.layers.length; i++) {
        this.drawBodyEmblem(x, y, radius, angle, emblem.layers[i], strokeWidth, spinTime, inherited);
      }
      return;
    }
    const emblemAngleRad = ((emblem.angleOffset || 0) * Math.PI) / 180;
    const resolvedAngle = emblem.spinSpeed
      ? (emblemAngleRad + spinTime * emblem.spinSpeed)
      : (angle + emblemAngleRad);
    if (emblem.type === 'barrel' || emblem.type === 'trapezoid') {
      const ctx = this.ctx;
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
      const ctx = this.ctx;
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
      this.drawPolygon(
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
    const ctx = this.ctx;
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

    ctx.fillStyle = emblem.color || '#f14e54';
    ctx.fill();
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = emblem.stroke || '#8f3134';
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.restore();
  }

  drawOrbitShieldRing(x, y, radius, shield = null) {
    if (!shield || shield.showRing === false) return;
    const ctx = this.ctx;
    const ringRadius = radius * (shield.ringRadiusMultiplier ?? 1.88);
    const ringThickness = Math.max(2, radius * (shield.ringThicknessMultiplier ?? 0.22));

    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, ringRadius, 0, Math.PI * 2);
    ctx.strokeStyle = shield.ringColor || '#343444';
    ctx.lineWidth = ringThickness;
    ctx.stroke();
    ctx.restore();
  }

  drawOrbitShieldNodes(nodes = [], strokeWidth = 3.2) {
    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];
      this.drawPolygon(
        n.x, n.y, n.radius,
        n.sides ?? 6,
        n.angle || 0,
        n.color || '#5c5c64',
        n.stroke || '#343444',
        strokeWidth
      );
    }
  }

  drawTurretBarrel(x, y, width, length, angle, offsetX = 0, offsetY = 0, frontWidth = width, fillColor = '#999999', strokeColor = '#727272', strokeWidth = 3.5, options = null) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);

    ctx.fillStyle = fillColor;
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth;

    const bx = offsetX;
    const verts = options && Array.isArray(options.vertices) && options.vertices.length >= 3 ? options.vertices : null;
    const scale = (options && typeof options.scale === 'number') ? options.scale : 1;

    ctx.beginPath();
    if (verts) {
      for (let i = 0; i < verts.length; i++) {
        const vx = bx + (verts[i][0] ?? verts[i].x ?? 0) * scale;
        const vy = offsetY + (verts[i][1] ?? verts[i].y ?? 0) * scale;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
    } else {
      const halfBack = width / 2;
      const halfFront = frontWidth / 2;
      ctx.moveTo(bx, offsetY - halfBack);
      ctx.lineTo(bx + length, offsetY - halfFront);
      ctx.lineTo(bx + length, offsetY + halfFront);
      ctx.lineTo(bx, offsetY + halfBack);
    }
    ctx.closePath();

    ctx.fill();
    if (options && Array.isArray(options.rotarySeams) && options.rotarySeams.length > 0 && !verts) {
      const halfBack = width / 2;
      const halfFront = frontWidth / 2;
      ctx.save();
      ctx.clip();
      ctx.lineWidth = Math.max(1.2, strokeWidth * 0.85);
      ctx.lineCap = 'butt';
      ctx.beginPath();
      for (let i = 0; i < options.rotarySeams.length; i++) {
        const u = options.rotarySeams[i];
        ctx.moveTo(bx, offsetY + u * halfBack);
        ctx.lineTo(bx + length, offsetY + u * halfFront);
      }
      ctx.stroke();
      ctx.restore();
    }
    ctx.lineJoin = (options && options.lineJoin) ? options.lineJoin : 'round';
    ctx.beginPath();
    if (verts) {
      for (let i = 0; i < verts.length; i++) {
        const vx = bx + (verts[i][0] ?? verts[i].x ?? 0) * scale;
        const vy = offsetY + (verts[i][1] ?? verts[i].y ?? 0) * scale;
        if (i === 0) ctx.moveTo(vx, vy);
        else ctx.lineTo(vx, vy);
      }
    } else {
      const halfBack = width / 2;
      const halfFront = frontWidth / 2;
      ctx.moveTo(bx, offsetY - halfBack);
      ctx.lineTo(bx + length, offsetY - halfFront);
      ctx.lineTo(bx + length, offsetY + halfFront);
      ctx.lineTo(bx, offsetY + halfBack);
    }
    ctx.closePath();
    ctx.stroke();

    ctx.restore();
  }

  // Draw text with Falo-style crisp dark stroke outline
  drawStrokedText(text, x, y, fontSize = 16, fillColor = '#ffffff', strokeColor = '#000000', strokeWidth = 3.5, align = 'center') {
    const ctx = this.ctx;
    ctx.save();
    ctx.font = `900 ${fontSize}px 'Exo 2', sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = strokeColor;
    ctx.lineJoin = 'round';
    ctx.strokeText(text, x, y);
    ctx.fillStyle = fillColor;
    ctx.fillText(text, x, y);
    ctx.restore();
  }

  // Draw Player Name above tank
  drawPlayerNameAbove(x, y, name, radius) {
    this.drawStrokedText(name || 'Tank', x, y - radius - 18, 16, '#ffffff', '#000000', 3.8, 'center');
  }

  // Draw Health Bar under tank (ONLY shown when player is damaged)
  drawPlayerHealthBar(x, y, hp, maxHp, radius) {
    if (hp >= maxHp - 0.01) return; // Hide when HP is full!

    const ctx = this.ctx;
    const width = radius * 2.4;
    const height = 5;
    const barX = x - width / 2;
    const barY = y + radius + 12;

    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(barX, barY, width, height);

    const ratio = Math.max(0, hp / maxHp);
    ctx.fillStyle = '#85e364'; // Green health fill
    ctx.fillRect(barX, barY, width * ratio, height);
    ctx.restore();
  }

  // Draw Genshin-style curved blue dash charge bar on the left side of the tank (fades out when full)
  drawDashChargeArc(x, y, radius, charges, maxCharges, cooldownTimer, cooldownMax, isDashing = false) {
    const segCount = Math.max(1, Math.round(maxCharges || 2));
    const safeCharges = Math.max(0, Math.min(segCount, Number.isFinite(charges) ? charges : segCount));
    const shouldShow = Boolean(isDashing) || safeCharges < segCount;

    const nowMs = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();
    const gapMs = this._dashArcLastTimeMs > 0 ? (nowMs - this._dashArcLastTimeMs) : 0;
    if (gapMs > 250) {
      this._dashArcVisAlpha = 0;
      this._dashArcHoldTimer = 0;
    }
    const dt = this._dashArcLastTimeMs > 0 ? Math.min(0.08, Math.max(0.001, gapMs / 1000)) : 0.016;
    this._dashArcLastTimeMs = nowMs;

    if (shouldShow) {
      this._dashArcHoldTimer = 0.20;
      this._dashArcVisAlpha = Math.min(1, this._dashArcVisAlpha + dt / 0.12);
    } else {
      if (this._dashArcVisAlpha <= 0.002) {
        this._dashArcVisAlpha = 0;
        this._dashArcHoldTimer = 0;
        return;
      }
      if (this._dashArcHoldTimer > 0) {
        this._dashArcHoldTimer = Math.max(0, this._dashArcHoldTimer - dt);
      } else {
        this._dashArcVisAlpha = Math.max(0, this._dashArcVisAlpha - dt / 0.38);
      }
    }

    const tAlpha = this._dashArcVisAlpha;
    const easedAlpha = tAlpha * tAlpha * (3 - 2 * tAlpha);
    if (easedAlpha <= 0.004) return;

    const cdMax = Math.max(0.1, Number(cooldownMax) || 5.5);
    const cdRem = safeCharges >= segCount ? 0 : Math.max(0, Math.min(cdMax, Number(cooldownTimer) || 0));
    const rechargeFrac = safeCharges >= segCount ? 0 : (1 - cdRem / cdMax);
    const totalFill = Math.max(0, Math.min(segCount, safeCharges + rechargeFrac));

    const ctx = this.ctx;
    const isLight = this.theme === 'light';
    const arcRadius = radius + Math.max(12, radius * 0.42);
    const barWidth = Math.max(4.6, Math.min(6.0, radius * 0.20));
    const totalStart = Math.PI * 0.56;
    const totalEnd = Math.PI * 1.44;
    const totalSpan = totalEnd - totalStart;

    const visualGapPx = Math.max(11.5, barWidth * 2.2);
    const gapAngle = segCount > 1 ? (visualGapPx / arcRadius) : 0;
    const segSpan = (totalSpan - gapAngle * (segCount - 1)) / segCount;

    ctx.save();
    ctx.globalAlpha = (ctx.globalAlpha ?? 1) * easedAlpha;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const trackColor = isLight ? 'rgba(15, 23, 42, 0.28)' : 'rgba(15, 23, 42, 0.62)';

    for (let i = 0; i < segCount; i++) {
      const segStart = totalStart + i * (segSpan + gapAngle);
      const segEnd = segStart + segSpan;
      const segFill = Math.max(0, Math.min(1, totalFill - i));

      // Flat empty track
      ctx.beginPath();
      ctx.arc(x, y, arcRadius, segStart, segEnd, false);
      ctx.strokeStyle = trackColor;
      ctx.lineWidth = barWidth;
      ctx.stroke();

      // Flat blue charge fill sweeping bottom-to-top
      if (segFill > 0.008) {
        const fillEnd = segStart + (segEnd - segStart) * segFill;
        const isReadySeg = segFill >= 0.999;

        // Thin contrast outline (black in light mode, white in dark mode)
        ctx.beginPath();
        ctx.arc(x, y, arcRadius, segStart, fillEnd, false);
        ctx.strokeStyle = isLight ? 'rgba(15, 23, 42, 0.75)' : 'rgba(255, 255, 255, 0.75)';
        ctx.lineWidth = barWidth + 2.0;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y, arcRadius, segStart, fillEnd, false);
        ctx.strokeStyle = isReadySeg ? '#38bdf8' : 'rgba(56, 189, 248, 0.75)';
        ctx.lineWidth = barWidth;
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  drawDebugCircle(x, y, radius, color = '#ff0055') {
    const ctx = this.ctx;
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  drawDebugPolygon(x, y, radius, sides, angle = 0, color = '#ff0055') {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.beginPath();
    if (sides === 0) {
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
    } else {
      for (let i = 0; i < sides; i++) {
        const a = (i * 2 * Math.PI) / sides;
        const px = radius * Math.cos(a);
        const py = radius * Math.sin(a);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  beginOffscreenLayer(centerX, centerY, halfExtent = 90, pixelScale = 2) {
    if (!this._layerCanvas) {
      this._layerCanvas = document.createElement('canvas');
      this._layerCtx = this._layerCanvas.getContext('2d');
    }
    const baseScale = this.isMobile
      ? Math.min(pixelScale, this.mobileQualityTier >= 2 ? 0.85 : (this.mobileQualityTier >= 1 ? 1.0 : 1.15))
      : pixelScale;
    const maxDim = this.isMobile ? 1024 : 2048;
    const effectiveScale = Math.min(baseScale, maxDim / Math.max(1, halfExtent * 2));
    const size = Math.max(64, Math.min(maxDim, Math.ceil(halfExtent * 2 * effectiveScale)));
    if (this._layerCanvas.width !== size || this._layerCanvas.height !== size) {
      this._layerCanvas.width = size;
      this._layerCanvas.height = size;
    }

    const lctx = this._layerCtx;
    lctx.setTransform(1, 0, 0, 1, 0, 0);
    lctx.clearRect(0, 0, size, size);
    lctx.save();
    lctx.translate(size / 2, size / 2);
    lctx.scale(effectiveScale, effectiveScale);
    lctx.translate(-centerX, -centerY);

    this._savedCtx = this.ctx;
    this.ctx = lctx;
    this._layerMeta = { centerX, centerY, pixelScale: effectiveScale, size };
  }

  endOffscreenLayer(alpha = 1.0) {
    if (!this._savedCtx || !this._layerMeta) return;
    this._layerCtx.restore();
    this.ctx = this._savedCtx;
    this._savedCtx = null;

    const { centerX, centerY, pixelScale, size } = this._layerMeta;
    const worldSize = size / pixelScale;
    this.ctx.save();
    this.ctx.globalAlpha = Math.max(0, Math.min(1.0, alpha));
    this.ctx.drawImage(
      this._layerCanvas,
      centerX - worldSize / 2,
      centerY - worldSize / 2,
      worldSize,
      worldSize
    );
    this.ctx.restore();
    this._layerMeta = null;
  }
}