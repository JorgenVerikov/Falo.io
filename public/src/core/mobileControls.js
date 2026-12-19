import { solveBallisticIntercept } from '../entities/enemyMath.js';

/**
 * Mobile Device Detection, Twin-Stick Touch Controls, Fire Modes & Aim Assist
 * Provides Movement Joystick, Aiming Joystick (Outer-Edge / Fire-Button / Release modes),
 * Mobile Aim Assist, Auto-Fire / Auto-Spin / Override toggles, and Self-Destruct confirmation.
 */

const VALID_FIRE_MODES = ['outer', 'button', 'release'];
const VALID_ASSIST_MODES = ['off', 'soft', 'lock'];

export function detectIsMobileDevice() {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const uaMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet/i.test(ua);
  const iPadDesktopMode = /Macintosh/i.test(ua) && (navigator.maxTouchPoints > 1);
  const hasTouch = (navigator.maxTouchPoints > 0) || ('ontouchstart' in window);
  const coarsePointer = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
  const anyCoarse = Boolean(window.matchMedia && window.matchMedia('(any-pointer: coarse)').matches);

  if (coarsePointer || uaMobile || iPadDesktopMode) return true;
  if (hasTouch && anyCoarse && window.innerWidth <= 1024) return true;
  return false;
}

export function detectLowEndMobileDevice() {
  if (typeof navigator === 'undefined') return false;
  const cores = Number(navigator.hardwareConcurrency);
  const mem = Number(navigator.deviceMemory);
  if (Number.isFinite(mem) && mem > 0 && mem <= 3) return true;
  if (Number.isFinite(cores) && cores > 0 && cores <= 4) return true;
  return false;
}

export function getResponsiveCanvasDpr(
  cssWidth = 0,
  cssHeight = 0,
  isMobile = detectIsMobileDevice(),
  { maxDesktopDpr = 2, maxMobileDpr = 1.25, minMobileDpr = 0.72, maxMobilePixels = null } = {}
) {
  const rawDpr = (typeof window !== 'undefined' && Number.isFinite(window.devicePixelRatio))
    ? Math.max(1, window.devicePixelRatio)
    : 1;
  if (!isMobile) {
    return Math.min(rawDpr, maxDesktopDpr);
  }
  const effectiveMaxPixels = maxMobilePixels !== null
    ? maxMobilePixels
    : (detectLowEndMobileDevice() ? 640000 : 820000);
  let mobileDpr = rawDpr >= 1.75
    ? maxMobileDpr
    : Math.max(0.85, Math.min(maxMobileDpr, rawDpr * 0.85));
  const area = Math.max(1, (Number(cssWidth) || 0) * (Number(cssHeight) || 0));
  if (effectiveMaxPixels > 0 && area > 1) {
    const budgetCap = Math.sqrt(effectiveMaxPixels / area);
    mobileDpr = Math.min(mobileDpr, budgetCap);
  }
  mobileDpr = Math.max(minMobileDpr, Math.min(maxMobileDpr, mobileDpr));
  return Math.round(mobileDpr * 100) / 100;
}

function normalizeAngle(a) {
  return Math.atan2(Math.sin(a), Math.cos(a));
}

function shortestAngleDiff(fromAngle, toAngle) {
  return Math.atan2(Math.sin(toAngle - fromAngle), Math.cos(toAngle - fromAngle));
}

const NON_TARGET_PROP_TYPES = new Set(['oak_tree', 'bush', 'stone', 'rock']);

function isNonTargetProp(entity, shapeType) {
  if (!entity) return false;
  if (
    entity.isTree || entity.isBush || entity.isStone || entity.isRock ||
    entity.isIndestructible || entity.isSolidWall
  ) {
    return true;
  }
  const cfg = entity.config;
  if (
    cfg && (
      cfg.isTree || cfg.isBush || cfg.isStone || cfg.isRock ||
      cfg.isIndestructible || cfg.isSolidWall
    )
  ) {
    return true;
  }
  return NON_TARGET_PROP_TYPES.has(shapeType);
}

function extractTargetMeta(entity, isEnemy) {
  if (!entity) return null;
  if (entity.dead || entity.destroyed || entity.isDying || entity.dy) return null;
  const shapeType = entity.type ?? entity.t ?? '';
  if (!isEnemy && isNonTargetProp(entity, shapeType)) return null;
  const x = Number(entity.x);
  const y = Number(entity.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  const radius = Number(entity.radius ?? entity.r ?? (isEnemy ? 24 : 20)) || 20;
  const vx = Number(entity.vx) || 0;
  const vy = Number(entity.vy) || 0;
  const cloak = entity.cloakAlpha !== undefined ? entity.cloakAlpha : (entity.ca !== undefined ? entity.ca : 1.0);
  const isBoss = Boolean(entity.isBoss || entity.ib);
  return {
    id: entity.unitId ?? entity.id ?? null,
    x,
    y,
    vx,
    vy,
    radius,
    cloak,
    shapeType,
    isBoss,
    isEnemy
  };
}

/**
 * Computes mobile aim assist angle and locked target preview metadata.
 * Works seamlessly with both Singleplayer entities and serialized Co-op world snapshots.
 */
export function computeMobileAimAssist({
  shooterX = 0,
  shooterY = 0,
  rawAngle = 0,
  hasAimed = false,
  isActive = false,
  mode = 'off',
  bulletSpeed = 240,
  enemies = [],
  shapes = [],
  preferredTargetId = null
} = {}) {
  const safeRawAngle = normalizeAngle(rawAngle || 0);
  const safeMode = VALID_ASSIST_MODES.includes(mode) ? mode : 'off';

  if (safeMode === 'off') {
    return { angle: safeRawAngle, target: null, assisted: false };
  }

  if (safeMode === 'soft' && !hasAimed && !isActive) {
    return { angle: safeRawAngle, target: null, assisted: false };
  }

  const maxEnemyRange = safeMode === 'lock' ? 1280 : 1180;
  const maxShapeRange = safeMode === 'lock' ? 880 : 820;
  const enemyList = Array.isArray(enemies) ? enemies : [];
  const shapeList = Array.isArray(shapes) ? shapes : [];

  const enemyCandidates = [];
  for (let i = 0; i < enemyList.length; i++) {
    const meta = extractTargetMeta(enemyList[i], true);
    if (!meta) continue;
    const dx = meta.x - shooterX;
    const dy = meta.y - shooterY;
    const dist = Math.hypot(dx, dy);
    if (dist > maxEnemyRange || dist < 1) continue;
    if (meta.cloak < 0.28 && dist > 110) continue;
    const directAngle = Math.atan2(dy, dx);
    const diff = Math.abs(shortestAngleDiff(safeRawAngle, directAngle));
    enemyCandidates.push({ ...meta, dist, directAngle, diff });
  }

  const shapeCandidates = [];
  for (let i = 0; i < shapeList.length; i++) {
    const meta = extractTargetMeta(shapeList[i], false);
    if (!meta) continue;
    const dx = meta.x - shooterX;
    const dy = meta.y - shooterY;
    const dist = Math.hypot(dx, dy);
    if (dist > maxShapeRange || dist < 1) continue;
    if (meta.shapeType === 'egg' && dist > 260) continue;
    const directAngle = Math.atan2(dy, dx);
    const diff = Math.abs(shortestAngleDiff(safeRawAngle, directAngle));
    shapeCandidates.push({ ...meta, dist, directAngle, diff });
  }

  let chosen = null;
  let coneLimit = 0;

  if (safeMode === 'soft') {
    const enemyCone = 0.68; // ~39 deg half-cone — enemies always take priority over shapes
    const shapeCone = 0.28; // ~16 deg half-cone

    let bestScore = Infinity;
    for (let i = 0; i < enemyCandidates.length; i++) {
      const c = enemyCandidates[i];
      const bonusStick = (preferredTargetId != null && c.id === preferredTargetId) ? 0.08 : 0;
      if (c.diff > enemyCone + bonusStick) continue;
      const distPenalty = (c.dist / maxEnemyRange) * 0.26;
      const bossBonus = c.isBoss ? -0.04 : 0;
      const score = c.diff + distPenalty - bonusStick * 0.5 + bossBonus;
      if (score < bestScore) {
        bestScore = score;
        chosen = c;
        coneLimit = enemyCone;
      }
    }

    if (!chosen) {
      for (let i = 0; i < shapeCandidates.length; i++) {
        const c = shapeCandidates[i];
        const bonusStick = (preferredTargetId != null && c.id === preferredTargetId) ? 0.05 : 0;
        if (c.diff > shapeCone + bonusStick) continue;
        const distPenalty = (c.dist / maxShapeRange) * 0.18;
        const score = c.diff + distPenalty - bonusStick * 0.5;
        if (score < bestScore) {
          bestScore = score;
          chosen = c;
          coneLimit = shapeCone;
        }
      }
    }
  } else {
    // 'lock': smart auto-target lock — respects stick direction when actively aiming,
    // otherwise locks onto the nearest threat automatically.
    if (isActive && hasAimed) {
      const dirEnemyCone = 0.85; // ~49 deg directional pick
      let bestDirScore = Infinity;
      for (let i = 0; i < enemyCandidates.length; i++) {
        const c = enemyCandidates[i];
        const bonusStick = (preferredTargetId != null && c.id === preferredTargetId) ? 0.1 : 0;
        if (c.diff > dirEnemyCone + bonusStick) continue;
        const score = c.diff * 0.72 + (c.dist / maxEnemyRange) * 0.45 - bonusStick * 0.4;
        if (score < bestDirScore) {
          bestDirScore = score;
          chosen = c;
        }
      }
    }

    if (!chosen && enemyCandidates.length > 0) {
      let bestDistScore = Infinity;
      for (let i = 0; i < enemyCandidates.length; i++) {
        const c = enemyCandidates[i];
        const stickDiscount = (preferredTargetId != null && c.id === preferredTargetId) ? 0.86 : 1.0;
        const score = c.dist * stickDiscount;
        if (score < bestDistScore) {
          bestDistScore = score;
          chosen = c;
        }
      }
    }

    if (!chosen && shapeCandidates.length > 0) {
      const dirShapeCone = (isActive && hasAimed) ? 0.62 : Math.PI;
      let bestShapeScore = Infinity;
      for (let i = 0; i < shapeCandidates.length; i++) {
        const c = shapeCandidates[i];
        if (c.diff > dirShapeCone) continue;
        const score = (isActive && hasAimed)
          ? (c.diff * 0.55 + (c.dist / maxShapeRange) * 0.6)
          : c.dist;
        if (score < bestShapeScore) {
          bestShapeScore = score;
          chosen = c;
        }
      }
    }
  }

  if (!chosen) {
    return { angle: safeRawAngle, target: null, assisted: false };
  }

  const effSpeed = Math.max(60, Number(bulletSpeed) || 240);
  const intercept = (Math.hypot(chosen.vx, chosen.vy) > 4)
    ? solveBallisticIntercept(shooterX, shooterY, chosen.x, chosen.y, chosen.vx, chosen.vy, effSpeed)
    : { x: chosen.x, y: chosen.y };

  const leadAngle = Math.atan2(intercept.y - shooterY, intercept.x - shooterX);

  let finalAngle = leadAngle;
  if (safeMode === 'soft' && coneLimit > 0) {
    const innerSnap = 0.22; // ~12.6 deg full snap zone
    let blend = 1.0;
    if (chosen.diff > innerSnap) {
      blend = Math.max(0.25, 1.0 - (chosen.diff - innerSnap) / Math.max(0.05, coneLimit - innerSnap));
    }
    const delta = shortestAngleDiff(safeRawAngle, leadAngle);
    finalAngle = normalizeAngle(safeRawAngle + delta * blend);
  }

  return {
    angle: finalAngle,
    assisted: true,
    target: {
      id: chosen.id,
      x: chosen.x,
      y: chosen.y,
      leadX: intercept.x,
      leadY: intercept.y,
      radius: chosen.radius,
      isEnemy: chosen.isEnemy,
      isBoss: chosen.isBoss
    }
  };
}

export class MobileControls {
  constructor(callbacks = {}) {
    this.onToggleAutoFire = callbacks.onToggleAutoFire || (() => {});
    this.onToggleAutoSpin = callbacks.onToggleAutoSpin || (() => {});
    this.onToggleOverride = callbacks.onToggleOverride || (() => {});
    this.onCycleAimAssist = callbacks.onCycleAimAssist || (() => {});
    this.onConfirmSelfDestruct = callbacks.onConfirmSelfDestruct || (() => {});
    this.onDash = callbacks.onDash || (() => {});

    this.isMobile = detectIsMobileDevice();
    this.inGameActive = false;
    this.lastTouchTime = 0;

    this.fireMode = 'outer'; // 'outer' | 'button' | 'release'
    this.aimAssistMode = 'off'; // 'off' | 'soft' | 'lock'

    this.moveVec = { x: 0, y: 0 };
    this.rawAim = {
      active: false,
      mag: 0,
      angle: 0
    };
    this.aimState = {
      active: false,
      hasAimed: false,
      angle: 0,
      rawAngle: 0,
      isFiring: false,
      isAltFiring: false,
      isScoping: false,
      magnitude: 0,
      assistTarget: null
    };

    this._stickFiring = false;
    this._fireBtnHeld = false;
    this._fireBtnPointerId = null;
    this._altFireBtnHeld = false;
    this._altFireBtnPointerId = null;
    this._altFireOriginX = 0;
    this._altFireOriginY = 0;
    this._mainAimActive = false;
    this._mainAimMag = 0;
    this._altAimActive = false;
    this._altAimMag = 0;
    this._scopeAvailable = false;
    this._scopeActive = false;
    this._releaseArmed = false;
    this._releaseFireUntilMs = 0;
    this._lastAssistTargetId = null;

    this.layerEl = document.getElementById('mobile-controls-layer');
    this.movePadEl = document.getElementById('mobile-move-joystick');
    this.moveKnobEl = document.getElementById('mobile-move-knob');
    this.aimPadEl = document.getElementById('mobile-aim-joystick');
    this.aimKnobEl = document.getElementById('mobile-aim-knob');
    this.aimLabelEl = document.getElementById('mobile-aim-label');
    this.fireBtn = document.getElementById('mobile-fire-btn');
    this.altFireBtn = document.getElementById('mobile-alt-fire-btn');
    this.altFireKnobEl = document.getElementById('mobile-alt-fire-knob');
    this.scopeBtn = document.getElementById('mobile-scope-btn');
    this.scopeLabelEl = this.scopeBtn?.querySelector('.mobile-scope-label') || null;
    this.dashBtn = document.getElementById('mobile-dash-btn');
    this.dashFillEl = this.dashBtn?.querySelector('.mobile-dash-fill') || null;
    this.dashLabelEl = this.dashBtn?.querySelector('.mobile-dash-label') || null;
    this.aimAssistBtn = document.getElementById('mobile-aimassist-btn');
    this.aimAssistBadgeEl = document.getElementById('mobile-aimassist-badge');
    this.autoFireBtn = document.getElementById('mobile-autofire-btn');
    this.autoSpinBtn = document.getElementById('mobile-autospin-btn');
    this.overrideBtn = document.getElementById('mobile-override-btn');
    this.selfDestructBtn = document.getElementById('mobile-self-destruct-btn');
    this.fullscreenBtn = document.getElementById('mobile-fullscreen-btn');
    this.menuFullscreenBtn = document.getElementById('main-menu-fullscreen-btn');
    this.menuFullscreenLabel = this.menuFullscreenBtn?.querySelector('.menu-fullscreen-label') || null;
    this.selfDestructOpenedAt = 0;
    this.modalPointerDownOnBackdrop = false;

    this.confirmModal = document.getElementById('self-destruct-modal');
    this.cancelSelfDestructBtn = document.getElementById('cancel-self-destruct-btn');
    this.confirmSelfDestructBtn = document.getElementById('confirm-self-destruct-btn');
    this.deviceBadgeEl = document.getElementById('settings-device-mode-badge');

    this.setupDeviceDetectionListeners();
    this.setupFullscreenListeners();
    if (this.isMobile) {
      this.tryLockLandscape();
    }

    this.bindJoystick(this.movePadEl, this.moveKnobEl, (nx, ny, mag, active) => {
      if (!active || mag < 0.12) {
        this.moveVec.x = 0;
        this.moveVec.y = 0;
      } else {
        this.moveVec.x = nx;
        this.moveVec.y = ny;
      }
    });

    this.bindJoystick(this.aimPadEl, this.aimKnobEl, (nx, ny, mag, active, meta = {}) => {
      this._mainAimActive = Boolean(active);
      this._mainAimMag = active ? mag : 0;
      this.syncAimActiveState();

      if (active && mag >= 0.14) {
        const nextRawAngle = Math.atan2(ny, nx);
        this.rawAim.angle = nextRawAngle;
        this.aimState.rawAngle = nextRawAngle;
        if (!this.aimState.hasAimed || this.aimAssistMode === 'off') {
          this.aimState.angle = nextRawAngle;
        }
        this.aimState.hasAimed = true;
      }

      if (this.fireMode === 'outer') {
        if (active && mag >= 0.14) {
          const fireThreshold = this._stickFiring ? 0.70 : 0.78;
          this._stickFiring = mag >= fireThreshold;
        } else {
          this._stickFiring = false;
        }
        this._releaseArmed = false;
      } else if (this.fireMode === 'button') {
        this._stickFiring = false;
        this._releaseArmed = false;
      } else if (this.fireMode === 'release') {
        this._stickFiring = false;
        if (active) {
          if (mag >= 0.24) {
            this._releaseArmed = true;
          } else if (mag < 0.18) {
            this._releaseArmed = false;
          }
        } else {
          if (!meta.cancelled && this._releaseArmed) {
            this._releaseFireUntilMs = performance.now() + 165;
          }
          this._releaseArmed = false;
        }
      }

      this.syncFiringState();
    });

    this.bindActionButtons();
    this.syncModeVisuals();
    this.applyDeviceMode();
  }

  setSettings({ mobileFireMode, mobileAimAssist } = {}) {
    let changed = false;
    if (VALID_FIRE_MODES.includes(mobileFireMode) && this.fireMode !== mobileFireMode) {
      this.fireMode = mobileFireMode;
      this._stickFiring = false;
      this._fireBtnHeld = false;
      this._fireBtnPointerId = null;
      this._releaseArmed = false;
      this._releaseFireUntilMs = 0;
      changed = true;
    }
    if (VALID_ASSIST_MODES.includes(mobileAimAssist) && this.aimAssistMode !== mobileAimAssist) {
      this.aimAssistMode = mobileAimAssist;
      if (this.aimAssistMode === 'off') {
        this.aimState.assistTarget = null;
        this._lastAssistTargetId = null;
      }
      changed = true;
    }
    if (changed) {
      this.syncFiringState();
    }
    this.syncModeVisuals();
  }

  syncModeVisuals() {
    if (this.aimPadEl) {
      this.aimPadEl.classList.toggle('mode-outer', this.fireMode === 'outer');
      this.aimPadEl.classList.toggle('mode-button', this.fireMode === 'button');
      this.aimPadEl.classList.toggle('mode-release', this.fireMode === 'release');
    }

    if (this.fireBtn) {
      this.fireBtn.classList.toggle('hidden', this.fireMode !== 'button');
    }

    if (this.aimAssistBtn) {
      const labelMap = {
        off: 'Aim Assist: Off',
        soft: 'Aim Assist: Soft',
        lock: 'Aim Assist: Lock'
      };
      const badgeMap = {
        off: '',
        soft: 'S',
        lock: 'L'
      };
      const assistLabel = labelMap[this.aimAssistMode] || 'Aim Assist: Off';
      const assistBadge = badgeMap[this.aimAssistMode] || '';
      this.aimAssistBtn.setAttribute('title', assistLabel);
      this.aimAssistBtn.setAttribute('aria-label', assistLabel);
      this.aimAssistBtn.setAttribute('aria-pressed', this.aimAssistMode !== 'off' ? 'true' : 'false');
      this.aimAssistBtn.classList.toggle('active', this.aimAssistMode !== 'off');
      this.aimAssistBtn.classList.toggle('assist-lock', this.aimAssistMode === 'lock');
      if (this.aimAssistBadgeEl) {
        this.aimAssistBadgeEl.textContent = assistBadge;
        this.aimAssistBadgeEl.classList.toggle('hidden', !assistBadge);
      }
    }

    this.syncFiringState();
  }

  syncChassisCapabilities(chassisConfig) {
    const hasScope = Boolean(chassisConfig && chassisConfig.cameraScope);
    if (this._scopeAvailable !== hasScope) {
      this._scopeAvailable = hasScope;
      if (!hasScope) {
        this._scopeActive = false;
      }
      if (this.scopeBtn) {
        this.scopeBtn.classList.toggle('hidden', !hasScope);
      }
      this.syncScopeVisuals();
    }
  }

  syncScopeVisuals() {
    const active = Boolean(this._scopeAvailable && this._scopeActive);
    this.aimState.isScoping = active;
    if (this.scopeBtn) {
      this.scopeBtn.classList.toggle('active', active);
      this.scopeBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
    }
    if (this.scopeLabelEl) {
      this.scopeLabelEl.textContent = active ? 'ZOOMED' : 'ZOOM';
    }
  }

  syncAimActiveState() {
    const active = Boolean(this._mainAimActive || this._altAimActive);
    const mag = this._mainAimActive
      ? this._mainAimMag
      : (this._altAimActive ? this._altAimMag : 0);
    this.rawAim.active = active;
    this.rawAim.mag = mag;
    this.aimState.active = active;
    this.aimState.magnitude = mag;
  }

  syncFiringState() {
    const now = performance.now();
    const releasePulseActive = this.fireMode === 'release' && now < this._releaseFireUntilMs;
    const isFiring = this._stickFiring || this._fireBtnHeld || releasePulseActive;
    this.aimState.isFiring = Boolean(isFiring);
    this.aimState.isAltFiring = Boolean(this._altFireBtnHeld);

    const isAimingOnly = Boolean(
      this._mainAimActive &&
      this._mainAimMag >= 0.14 &&
      !isFiring
    );

    if (this.aimPadEl) {
      this.aimPadEl.classList.toggle('is-aiming', isAimingOnly);
      this.aimPadEl.classList.toggle('is-firing', Boolean(this._stickFiring || releasePulseActive));
      this.aimPadEl.classList.toggle('is-release-armed', Boolean(this.fireMode === 'release' && this._releaseArmed));
    }

    if (this.fireBtn) {
      this.fireBtn.classList.toggle('active', Boolean(this._fireBtnHeld));
    }

    if (this.altFireBtn) {
      this.altFireBtn.classList.toggle('active', Boolean(this._altFireBtnHeld));
      this.altFireBtn.classList.toggle('is-aiming', Boolean(this._altFireBtnHeld && this._altAimActive));
    }

    if (this.aimLabelEl) {
      if (this.fireMode === 'outer') {
        this.aimLabelEl.textContent = this._stickFiring
          ? 'FIRING'
          : (isAimingOnly ? 'AIMING (PUSH EDGE)' : 'AIM · EDGE FIRE');
      } else if (this.fireMode === 'button') {
        this.aimLabelEl.textContent = isAimingOnly ? 'AIMING' : 'AIM STICK';
      } else {
        this.aimLabelEl.textContent = this._releaseArmed
          ? 'RELEASE TO FIRE'
          : (releasePulseActive ? 'FIRING' : 'AIM & RELEASE');
      }
    }
  }

  stepFrame() {
    this.syncFiringState();
  }

  updateAimAssist({
    shooterX = 0,
    shooterY = 0,
    bulletSpeed = 240,
    enemies = [],
    shapes = []
  } = {}) {
    if (!this.isMobile || !this.inGameActive) {
      this.aimState.assistTarget = null;
      this._lastAssistTargetId = null;
      return;
    }

    if (this.aimAssistMode === 'off') {
      this.aimState.assistTarget = null;
      this._lastAssistTargetId = null;
      if (this.aimState.hasAimed) {
        this.aimState.angle = this.aimState.rawAngle;
      }
      return;
    }

    const res = computeMobileAimAssist({
      shooterX,
      shooterY,
      rawAngle: this.aimState.rawAngle,
      hasAimed: this.aimState.hasAimed,
      isActive: this.aimState.active,
      mode: this.aimAssistMode,
      bulletSpeed,
      enemies,
      shapes,
      preferredTargetId: this._lastAssistTargetId
    });

    this.aimState.assistTarget = res.target;
    this._lastAssistTargetId = res.target ? res.target.id : null;

    if (res.assisted) {
      this.aimState.angle = res.angle;
      if (this.aimAssistMode === 'lock' && res.target) {
        this.aimState.hasAimed = true;
      }
    } else if (this.aimState.hasAimed) {
      this.aimState.angle = this.aimState.rawAngle;
    }
  }

  setupDeviceDetectionListeners() {
    if (window.matchMedia) {
      const mql = window.matchMedia('(pointer: coarse)');
      const onMediaChange = () => {
        this.setMobileMode(detectIsMobileDevice());
      };
      if (mql.addEventListener) mql.addEventListener('change', onMediaChange);
      else if (mql.addListener) mql.addListener(onMediaChange);
    }

    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') {
        this.lastTouchTime = performance.now();
        if (!this.isMobile) {
          this.setMobileMode(true);
        }
        if (window.innerHeight > window.innerWidth) {
          this.tryLockLandscape();
        }
      } else if (e.pointerType === 'mouse') {
        const elapsed = performance.now() - this.lastTouchTime;
        const uaMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|Tablet/i.test(navigator.userAgent || '');
        const coarse = Boolean(window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
        if (this.isMobile && !uaMobile && !coarse && elapsed > 800) {
          this.setMobileMode(false);
        }
      }
    }, { passive: true });

    const syncViewportDetection = () => {
      const detected = detectIsMobileDevice();
      if (detected !== this.isMobile && performance.now() - this.lastTouchTime > 1000) {
        this.setMobileMode(detected);
      }
    };

    window.addEventListener('resize', syncViewportDetection);
    window.addEventListener('orientationchange', () => {
      setTimeout(syncViewportDetection, 120);
    });
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', syncViewportDetection);
    }
  }

  setMobileMode(isMobile) {
    if (this.isMobile === isMobile) return;
    this.isMobile = isMobile;
    if (!isMobile) {
      this.resetInputs();
    }
    this.applyDeviceMode();
  }

  applyDeviceMode() {
    document.body.classList.toggle('is-mobile', this.isMobile);
    document.body.classList.toggle('is-pc', !this.isMobile);

    if (this.deviceBadgeEl) {
      this.deviceBadgeEl.textContent = this.isMobile ? 'DETECTED: MOBILE (TOUCH)' : 'DETECTED: PC (KEYBOARD & MOUSE)';
      this.deviceBadgeEl.classList.toggle('mode-mobile', this.isMobile);
      this.deviceBadgeEl.classList.toggle('mode-pc', !this.isMobile);
    }

    this.updateLayerVisibility();
    window.dispatchEvent(new CustomEvent('falo:devicemodechange', { detail: { isMobile: this.isMobile } }));
  }

  setInGameVisible(visible) {
    this.inGameActive = Boolean(visible);
    if (!this.inGameActive) {
      this.resetInputs();
      this.aimState.hasAimed = false;
      this.aimState.angle = 0;
      this.aimState.rawAngle = 0;
      this.aimState.assistTarget = null;
      this._lastAssistTargetId = null;
      this.hideSelfDestructPrompt();
    } else {
      this.syncFullscreenState();
      this.syncModeVisuals();
    }
    this.updateLayerVisibility();
  }

  updateLayerVisibility() {
    if (!this.layerEl) return;
    const shouldShow = this.isMobile && this.inGameActive;
    this.layerEl.classList.toggle('hidden', !shouldShow);
  }

  isFullscreenActive() {
    return Boolean(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement
    );
  }

  tryLockLandscape() {
    if (!this.isMobile || typeof screen === 'undefined') return Promise.resolve(false);
    const orientation = screen.orientation;
    if (orientation && typeof orientation.lock === 'function') {
      try {
        const res = orientation.lock('landscape');
        if (res && typeof res.then === 'function') {
          return res.then(() => true).catch(() => false);
        }
        return Promise.resolve(true);
      } catch (_) {
        return Promise.resolve(false);
      }
    }
    const legacyLock = screen.lockOrientation || screen.webkitLockOrientation || screen.mozLockOrientation || screen.msLockOrientation;
    if (typeof legacyLock === 'function') {
      try {
        return Promise.resolve(Boolean(legacyLock.call(screen, 'landscape')));
      } catch (_) {
        return Promise.resolve(false);
      }
    }
    return Promise.resolve(false);
  }

  setupFullscreenListeners() {
    const sync = () => {
      this.syncFullscreenState();
      if (this.isFullscreenActive() && this.isMobile) {
        this.tryLockLandscape();
      }
    };
    document.addEventListener('fullscreenchange', sync);
    document.addEventListener('webkitfullscreenchange', sync);
    document.addEventListener('mozfullscreenchange', sync);
    document.addEventListener('MSFullscreenChange', sync);
    this.syncFullscreenState();
  }

  syncFullscreenState() {
    const active = this.isFullscreenActive();
    if (this.fullscreenBtn) {
      this.fullscreenBtn.classList.toggle('active', active);
      this.fullscreenBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      this.fullscreenBtn.textContent = active ? 'EXIT FS' : 'FULLSCREEN';
    }
    if (this.menuFullscreenBtn) {
      this.menuFullscreenBtn.classList.toggle('active', active);
      this.menuFullscreenBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      if (this.menuFullscreenLabel) {
        this.menuFullscreenLabel.textContent = active ? 'EXIT FS' : 'FULLSCREEN';
      }
    }
  }

  requestFullscreenSafe() {
    if (this.isFullscreenActive()) {
      this.syncFullscreenState();
      if (this.isMobile) this.tryLockLandscape();
      return Promise.resolve(true);
    }
    const el = document.documentElement;
    if (!el) return Promise.resolve(false);
    const req = el.requestFullscreen || el.webkitRequestFullscreen || el.mozRequestFullScreen || el.msRequestFullscreen;
    if (!req) {
      if (this.isMobile) this.tryLockLandscape();
      return Promise.resolve(false);
    }
    try {
      const res = req.call(el);
      if (res && typeof res.then === 'function') {
        return res
          .then(() => {
            this.syncFullscreenState();
            if (this.isMobile) this.tryLockLandscape();
            return true;
          })
          .catch(() => false);
      }
      this.syncFullscreenState();
      if (this.isMobile) this.tryLockLandscape();
      return Promise.resolve(true);
    } catch (_) {
      return Promise.resolve(false);
    }
  }

  exitFullscreenSafe() {
    if (!this.isFullscreenActive()) {
      this.syncFullscreenState();
      return Promise.resolve(true);
    }
    const exit = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen || document.msExitFullscreen;
    if (!exit) return Promise.resolve(false);
    try {
      const res = exit.call(document);
      if (res && typeof res.then === 'function') {
        return res
          .then(() => {
            this.syncFullscreenState();
            return true;
          })
          .catch(() => false);
      }
      this.syncFullscreenState();
      return Promise.resolve(true);
    } catch (_) {
      return Promise.resolve(false);
    }
  }

  toggleFullscreen() {
    if (this.isFullscreenActive()) {
      return this.exitFullscreenSafe();
    }
    return this.requestFullscreenSafe();
  }

  resetInputs() {
    this.moveVec.x = 0;
    this.moveVec.y = 0;
    this.rawAim.active = false;
    this.rawAim.mag = 0;
    this.aimState.active = false;
    this.aimState.isFiring = false;
    this.aimState.isAltFiring = false;
    this.aimState.isScoping = false;
    this.aimState.magnitude = 0;
    this.aimState.assistTarget = null;
    this._stickFiring = false;
    this._fireBtnHeld = false;
    this._fireBtnPointerId = null;
    this._altFireBtnHeld = false;
    this._altFireBtnPointerId = null;
    this._mainAimActive = false;
    this._mainAimMag = 0;
    this._altAimActive = false;
    this._altAimMag = 0;
    this._scopeActive = false;
    this._releaseArmed = false;
    this._releaseFireUntilMs = 0;
    if (this.moveKnobEl) this.moveKnobEl.style.transform = 'translate(-50%, -50%)';
    if (this.aimKnobEl) this.aimKnobEl.style.transform = 'translate(-50%, -50%)';
    if (this.altFireKnobEl) this.altFireKnobEl.style.transform = 'translate(-50%, -50%)';
    this.movePadEl?.classList.remove('active');
    this.aimPadEl?.classList.remove('active');
    this.altFireBtn?.classList.remove('active', 'is-aiming');
    this.syncScopeVisuals();
    this.syncFiringState();
  }

  syncToggleStates(autoFire, autoSpin, overrideAuto = false) {
    if (this.autoFireBtn) {
      this.autoFireBtn.classList.toggle('active', Boolean(autoFire));
      this.autoFireBtn.setAttribute('aria-pressed', autoFire ? 'true' : 'false');
    }
    if (this.autoSpinBtn) {
      this.autoSpinBtn.classList.toggle('active', Boolean(autoSpin));
      this.autoSpinBtn.setAttribute('aria-pressed', autoSpin ? 'true' : 'false');
    }
    if (this.overrideBtn) {
      this.overrideBtn.classList.toggle('active', Boolean(overrideAuto));
      this.overrideBtn.setAttribute('aria-pressed', overrideAuto ? 'true' : 'false');
    }
  }

  syncDashState(cooldownTimer = 0, cooldownMax = 5.5, isDashing = false, charges = null, maxCharges = null) {
    if (!this.dashBtn) return;
    const cd = Math.max(0, Number(cooldownTimer) || 0);
    const maxCd = Math.max(0.1, Number(cooldownMax) || 5.5);
    const active = Boolean(isDashing);
    const hasCharges = Number.isFinite(maxCharges) && maxCharges > 1;
    const curCharges = hasCharges ? Math.max(0, Math.min(maxCharges, Number(charges) || 0)) : 0;
    const onCooldown = hasCharges ? (!active && curCharges <= 0) : (!active && cd > 0.04);

    this.dashBtn.classList.toggle('is-dashing', active);
    this.dashBtn.classList.toggle('is-cooldown', onCooldown);
    this.dashBtn.classList.toggle('is-ready', !active && !onCooldown);

    if (this.dashFillEl) {
      let pct = 100;
      if (active) {
        pct = 100;
      } else if (hasCharges) {
        const rechargeFrac = curCharges >= maxCharges ? 0 : Math.max(0, Math.min(1, 1 - cd / maxCd));
        pct = Math.max(0, Math.min(100, ((curCharges + rechargeFrac) / maxCharges) * 100));
      } else if (onCooldown) {
        pct = Math.max(0, Math.min(100, (1 - cd / maxCd) * 100));
      }
      this.dashFillEl.style.height = `${pct.toFixed(1)}%`;
    }
    if (this.dashLabelEl) {
      if (active) {
        this.dashLabelEl.textContent = 'IMMUNE';
      } else if (onCooldown) {
        this.dashLabelEl.textContent = `${cd.toFixed(1)}s`;
      } else if (hasCharges && curCharges < maxCharges) {
        this.dashLabelEl.textContent = `DASH ${curCharges}`;
      } else {
        this.dashLabelEl.textContent = 'DASH';
      }
    }
  }

  showSelfDestructPrompt() {
    if (!this.confirmModal || !this.inGameActive) return;
    this.resetInputs();
    this.selfDestructOpenedAt = performance.now();
    this.modalPointerDownOnBackdrop = false;
    this.selfDestructBtn?.classList.add('active');
    this.confirmModal.classList.remove('hidden');
    void this.confirmModal.offsetWidth;
    this.confirmModal.classList.add('active');
  }

  hideSelfDestructPrompt() {
    if (!this.confirmModal) return;
    this.confirmModal.classList.remove('active');
    this.confirmModal.classList.add('hidden');
    this.selfDestructBtn?.classList.remove('active');
    this.modalPointerDownOnBackdrop = false;
  }

  toggleSelfDestructPrompt() {
    if (this.isSelfDestructPromptOpen()) {
      this.hideSelfDestructPrompt();
    } else {
      this.showSelfDestructPrompt();
    }
  }

  isSelfDestructPromptOpen() {
    return Boolean(this.confirmModal && !this.confirmModal.classList.contains('hidden'));
  }

  bindActionButtons() {
    const bindTap = (el, handler) => {
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        e.preventDefault();
        handler();
      });
    };

    bindTap(this.aimAssistBtn, () => this.onCycleAimAssist());
    bindTap(this.autoFireBtn, () => this.onToggleAutoFire());
    bindTap(this.autoSpinBtn, () => this.onToggleAutoSpin());
    bindTap(this.overrideBtn, () => this.onToggleOverride());
    bindTap(this.dashBtn, () => this.onDash());
    bindTap(this.scopeBtn, () => {
      if (!this._scopeAvailable) return;
      this._scopeActive = !this._scopeActive;
      this.syncScopeVisuals();
    });

    if (this.altFireBtn) {
      const updateAltFireAim = (clientX, clientY) => {
        const dx = clientX - this._altFireOriginX;
        const dy = clientY - this._altFireOriginY;
        const dist = Math.hypot(dx, dy);
        const rect = this.altFireBtn.getBoundingClientRect();
        const btnWidth = rect.width > 0 ? rect.width : 54;
        const maxRadius = Math.max(18, btnWidth * 0.48);
        const visualMaxRadius = Math.max(12, btnWidth * 0.36);
        const deadzonePx = this._altAimActive ? 4 : 7;

        if (dist >= deadzonePx) {
          const ux = dx / dist;
          const uy = dy / dist;
          const mag = Math.min(1, dist / maxRadius);
          const knobDist = Math.min(dist, visualMaxRadius);
          this._altAimActive = true;
          this._altAimMag = mag;

          if (this.altFireKnobEl) {
            this.altFireKnobEl.style.transform = `translate(calc(-50% + ${(ux * knobDist).toFixed(1)}px), calc(-50% + ${(uy * knobDist).toFixed(1)}px))`;
          }

          if (!this._mainAimActive) {
            const nextRawAngle = Math.atan2(uy, ux);
            this.rawAim.angle = nextRawAngle;
            this.aimState.rawAngle = nextRawAngle;
            if (!this.aimState.hasAimed || this.aimAssistMode === 'off') {
              this.aimState.angle = nextRawAngle;
            }
            this.aimState.hasAimed = true;
          }
        } else if (this._altAimActive) {
          this._altAimMag = 0;
          if (this.altFireKnobEl) {
            this.altFireKnobEl.style.transform = 'translate(-50%, -50%)';
          }
        }

        this.syncAimActiveState();
        this.syncFiringState();
      };

      this.altFireBtn.addEventListener('pointerdown', (e) => {
        if (this._altFireBtnPointerId !== null) return;
        e.preventDefault();
        e.stopPropagation();
        this._altFireBtnPointerId = e.pointerId;
        this._altFireBtnHeld = true;
        this._altFireOriginX = e.clientX;
        this._altFireOriginY = e.clientY;
        this._altAimActive = false;
        this._altAimMag = 0;
        if (this.altFireKnobEl) {
          this.altFireKnobEl.style.transform = 'translate(-50%, -50%)';
        }
        try {
          this.altFireBtn.setPointerCapture(e.pointerId);
        } catch (_) {
          // ignore capture failure
        }
        this.syncAimActiveState();
        this.syncFiringState();
      });

      const onAltFireMove = (e) => {
        if (e.pointerId !== this._altFireBtnPointerId) return;
        if (e.cancelable) e.preventDefault();
        updateAltFireAim(e.clientX, e.clientY);
      };

      this.altFireBtn.addEventListener('pointermove', onAltFireMove);
      window.addEventListener('pointermove', onAltFireMove, { passive: false });

      const releaseAltFireBtn = (e) => {
        if (e.pointerId !== this._altFireBtnPointerId) return;
        if (e.cancelable) e.preventDefault();
        this._altFireBtnPointerId = null;
        this._altFireBtnHeld = false;
        this._altAimActive = false;
        this._altAimMag = 0;
        if (this.altFireKnobEl) {
          this.altFireKnobEl.style.transform = 'translate(-50%, -50%)';
        }
        this.syncAimActiveState();
        this.syncFiringState();
      };

      this.altFireBtn.addEventListener('pointerup', releaseAltFireBtn);
      this.altFireBtn.addEventListener('pointercancel', releaseAltFireBtn);
      window.addEventListener('pointerup', releaseAltFireBtn);
      window.addEventListener('pointercancel', releaseAltFireBtn);
    }

    if (this.fireBtn) {
      this.fireBtn.addEventListener('pointerdown', (e) => {
        if (this._fireBtnPointerId !== null) return;
        e.preventDefault();
        e.stopPropagation();
        this._fireBtnPointerId = e.pointerId;
        this._fireBtnHeld = true;
        try {
          this.fireBtn.setPointerCapture(e.pointerId);
        } catch (_) {
          // ignore capture failure
        }
        this.syncFiringState();
      });

      const releaseFireBtn = (e) => {
        if (e.pointerId !== this._fireBtnPointerId) return;
        if (e.cancelable) e.preventDefault();
        this._fireBtnPointerId = null;
        this._fireBtnHeld = false;
        this.syncFiringState();
      };

      this.fireBtn.addEventListener('pointerup', releaseFireBtn);
      this.fireBtn.addEventListener('pointercancel', releaseFireBtn);
      window.addEventListener('pointerup', releaseFireBtn);
      window.addEventListener('pointercancel', releaseFireBtn);
    }

    if (this.selfDestructBtn) {
      this.selfDestructBtn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
      });
      this.selfDestructBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleSelfDestructPrompt();
      });
    }

    if (this.fullscreenBtn) {
      this.fullscreenBtn.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
      });
      this.fullscreenBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleFullscreen();
      });
    }

    if (this.menuFullscreenBtn) {
      this.menuFullscreenBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.toggleFullscreen();
      });
    }

    this.cancelSelfDestructBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.hideSelfDestructPrompt();
    });

    this.confirmSelfDestructBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.hideSelfDestructPrompt();
      this.onConfirmSelfDestruct();
    });

    this.confirmModal?.addEventListener('pointerdown', (e) => {
      this.modalPointerDownOnBackdrop = (e.target === this.confirmModal);
    });

    this.confirmModal?.addEventListener('click', (e) => {
      if (
        e.target === this.confirmModal &&
        this.modalPointerDownOnBackdrop &&
        performance.now() - this.selfDestructOpenedAt > 120
      ) {
        this.hideSelfDestructPrompt();
      }
      this.modalPointerDownOnBackdrop = false;
    });
  }

  bindJoystick(padEl, knobEl, onUpdate) {
    if (!padEl || !knobEl) return;

    let activePointerId = null;

    const updateFromClient = (clientX, clientY) => {
      const rect = padEl.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const maxRadius = Math.max(24, rect.width * 0.36);

      const dx = clientX - centerX;
      const dy = clientY - centerY;
      const dist = Math.hypot(dx, dy);
      const clampedDist = Math.min(dist, maxRadius);
      const mag = clampedDist / maxRadius;

      let clampedX = 0;
      let clampedY = 0;
      let nx = 0;
      let ny = 0;

      if (dist > 0.001) {
        const ux = dx / dist;
        const uy = dy / dist;
        clampedX = ux * clampedDist;
        clampedY = uy * clampedDist;
        nx = ux * mag;
        ny = uy * mag;
      }

      knobEl.style.transform = `translate(calc(-50% + ${clampedX.toFixed(1)}px), calc(-50% + ${clampedY.toFixed(1)}px))`;
      onUpdate(nx, ny, mag, true, { cancelled: false });
    };

    const releaseStick = (cancelled = false) => {
      if (activePointerId === null) return;
      activePointerId = null;
      padEl.classList.remove('active');
      knobEl.style.transform = 'translate(-50%, -50%)';
      onUpdate(0, 0, 0, false, { cancelled });
    };

    padEl.addEventListener('pointerdown', (e) => {
      if (activePointerId !== null) return;
      e.preventDefault();
      e.stopPropagation();
      activePointerId = e.pointerId;
      padEl.classList.add('active');
      try {
        padEl.setPointerCapture(e.pointerId);
      } catch (_) {
        // Fallback relies on window pointer listeners
      }
      updateFromClient(e.clientX, e.clientY);
    });

    const onPointerMove = (e) => {
      if (e.pointerId !== activePointerId) return;
      if (e.cancelable) e.preventDefault();
      updateFromClient(e.clientX, e.clientY);
    };

    padEl.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointermove', onPointerMove, { passive: false });

    const onPointerEnd = (e) => {
      if (e.pointerId !== activePointerId) return;
      if (e.cancelable) e.preventDefault();
      releaseStick(e.type === 'pointercancel');
    };

    padEl.addEventListener('pointerup', onPointerEnd);
    padEl.addEventListener('pointercancel', onPointerEnd);
    window.addEventListener('pointerup', onPointerEnd);
    window.addEventListener('pointercancel', onPointerEnd);
  }
}
