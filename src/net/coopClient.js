import { Particle } from '../entities/shapes.js';
import { CONFIG, resolveThemeFillAndStroke, computeStrokeColor } from '../core/config.js';
import { getRiverSpeedMultiplier, getTerrainSeed } from '../core/terrainRenderer.js';
import { stepRealTankMovement, stepLimitedCasemateAim } from '../core/tankPhysics.js';

/**
 * Co-op Wire Snapshot Field Legend (short keys are kept on the wire to minimize bandwidth):
 *   x, y, vx, vy, r, a, va : position, velocity, radius, aim angle, angular velocity
 *   ch, ha, tl, tr         : chassis key, hull angle, left/right track animation offsets
 *   hp, mhp, ca, wh        : health, max health, cloak alpha, weapon heat
 *   ft, dt, dnt, rvp       : damage flash timer, dash timer, downed timer, revive progress
 *   spw, sps, spa          : spawning flag, spawn scale, spawn alpha
 *   dy, dys, dya, da       : dying flag, death scale, death alpha, death progress alpha
 *   ct, ctm                : chat bubble text and remaining timer
 *   oat, oaa               : outer armor animation timer and angle
 *   ra, aa, sa             : projectile render angle, drone aim angle, drone spin angle
 *   at, ts, sts, re        : auto-turret state, turret states/angles, shield states, recoil offsets
 */

const MIN_INTERP_DELAY_MS = 46;
const MAX_INTERP_DELAY_MS = 165;
const MAX_EXTRAPOLATION_MS = 95;
const MAX_SNAPSHOT_BUFFER = 10;
const MAX_LOCAL_PARTICLES = 360;
const MAX_PENDING_INPUTS = 90;
const DEFAULT_RENDER_COOP_WS_URL = 'wss://falo-io.onrender.com/ws';

function lerp(start, end, factor) {
  return start + (end - start) * factor;
}

function lerpAngle(startAngle, endAngle, factor) {
  if (startAngle == null || endAngle == null) return endAngle ?? startAngle ?? 0;
  const shortestDelta = Math.atan2(
    Math.sin(endAngle - startAngle),
    Math.cos(endAngle - startAngle)
  );
  return startAngle + shortestDelta * factor;
}

/**
 * Fast-path check: returns true when an entity did not move, rotate, animate,
 * or change health between two snapshots so we can reuse `next` directly.
 */
function isEntitySnapshotStatic(prev, next) {
  return (
    prev.x === next.x &&
    prev.y === next.y &&
    prev.r === next.r &&
    prev.a === next.a &&
    prev.hp === next.hp &&
    !prev.ft && !next.ft &&
    !prev.dy && !next.dy &&
    !prev.ts && !next.ts &&
    !prev.at && !next.at &&
    !prev.dt && !next.dt &&
    !prev.spw && !next.spw &&
    !prev.ct && !next.ct &&
    !prev.oat && !next.oat &&
    !prev.oaa && !next.oaa &&
    !prev.ra && !next.ra &&
    prev.ca === next.ca &&
    prev.ha === next.ha
  );
}

const _prevByIdMap = new Map();

function interpolatePositionList(prevList, nextList, factor, options = {}) {
  if (!Array.isArray(nextList)) return [];

  _prevByIdMap.clear();
  if (Array.isArray(prevList)) {
    for (let i = 0; i < prevList.length; i++) {
      const prevEntity = prevList[i];
      if (prevEntity && prevEntity.id != null) {
        _prevByIdMap.set(prevEntity.id, prevEntity);
      }
    }
  }

  const interpolated = new Array(nextList.length);
  const backProjectSec = options.spanSec ? (1 - factor) * options.spanSec : 0;

  for (let i = 0; i < nextList.length; i++) {
    const next = nextList[i];
    const prev = _prevByIdMap.get(next.id);

    if (!prev) {
      // Do not back-project newly spawned projectiles/drones behind their shooter's barrel.
      if (!options.noBackProjectNew && backProjectSec > 0 && (next.vx || next.vy)) {
        interpolated[i] = {
          ...next,
          x: next.x - (next.vx || 0) * backProjectSec,
          y: next.y - (next.vy || 0) * backProjectSec
        };
      } else {
        interpolated[i] = next;
      }
      continue;
    }

    if (isEntitySnapshotStatic(prev, next)) {
      interpolated[i] = next;
      continue;
    }

    const blended = {
      ...next,
      x: lerp(prev.x, next.x, factor),
      y: lerp(prev.y, next.y, factor),
      r: lerp(prev.r, next.r, factor)
    };

    if (prev.hp != null && next.hp != null && Number.isFinite(prev.hp) && Number.isFinite(next.hp)) {
      blended.hp = lerp(prev.hp, next.hp, factor);
    }
    if (prev.ca != null && next.ca != null) {
      blended.ca = lerp(prev.ca, next.ca, factor);
    }
    if (prev.ft != null && next.ft != null) {
      blended.ft = lerp(prev.ft, next.ft, factor);
    }
    if (prev.dt != null && next.dt != null && (prev.dt > 0 || next.dt > 0)) {
      blended.dt = lerp(prev.dt, next.dt, factor);
    }
    if (prev.rvp != null && next.rvp != null && (prev.rvp > 0 || next.rvp > 0)) {
      blended.rvp = lerp(prev.rvp, next.rvp, factor);
    }
    if (prev.dnt != null && next.dnt != null && (prev.dnt > 0 || next.dnt > 0)) {
      blended.dnt = lerp(prev.dnt, next.dnt, factor);
    }
    if (prev.sps != null && next.sps != null && (prev.spw || next.spw)) {
      blended.sps = lerp(prev.sps, next.sps, factor);
      blended.spa = lerp(prev.spa ?? 1, next.spa ?? 1, factor);
    }
    if (prev.dy && next.dy) {
      if (prev.dys != null && next.dys != null) blended.dys = lerp(prev.dys, next.dys, factor);
      if (prev.dya != null && next.dya != null) blended.dya = lerp(prev.dya, next.dya, factor);
      if (prev.da != null && next.da != null) blended.da = lerp(prev.da, next.da, factor);
    }
    if (prev.wh != null && next.wh != null) {
      blended.wh = lerp(prev.wh, next.wh, factor);
    }

    if (options.lerpA && prev.a != null && next.a != null) {
      blended.a = lerpAngle(prev.a, next.a, factor);
    }
    if (options.lerpA && prev.ha != null && next.ha != null) {
      blended.ha = lerpAngle(prev.ha, next.ha, factor);
    }
    if (prev.tl != null && next.tl != null) {
      blended.tl = lerp(prev.tl, next.tl, factor);
    }
    if (prev.tr != null && next.tr != null) {
      blended.tr = lerp(prev.tr, next.tr, factor);
    }
    if (options.lerpRa && prev.ra != null && next.ra != null) {
      blended.ra = lerpAngle(prev.ra, next.ra, factor);
    }
    if (options.lerpOaa && prev.oaa != null && next.oaa != null) {
      blended.oaa = lerpAngle(prev.oaa, next.oaa, factor);
    }
    if (options.lerpOat && prev.oat != null && next.oat != null) {
      blended.oat = lerp(prev.oat, next.oat, factor);
    }
    if (prev.ct && next.ct && prev.ct === next.ct && prev.ctm != null && next.ctm != null) {
      blended.ctm = Math.max(0, lerp(prev.ctm, next.ctm, factor));
    }
    if (options.lerpDrone) {
      if (prev.aa != null && next.aa != null) blended.aa = lerpAngle(prev.aa, next.aa, factor);
      if (prev.sa != null && next.sa != null) blended.sa = lerpAngle(prev.sa, next.sa, factor);
    }

    if (options.lerpProjectile) {
      if (prev.at && next.at) {
        blended.at = {
          ...next.at,
          a: lerpAngle(prev.at.a, next.at.a, factor),
          len: lerp(prev.at.len, next.at.len, factor)
        };
      }
      if (Array.isArray(prev.ts) && Array.isArray(next.ts) && prev.ts.length === next.ts.length) {
        const turretCount = next.ts.length;
        const blendedTurrets = new Array(turretCount);
        for (let j = 0; j < turretCount; j++) {
          const nextTurret = next.ts[j];
          const prevTurret = prev.ts[j];
          blendedTurrets[j] = (!prevTurret || !nextTurret) ? nextTurret : {
            ...nextTurret,
            da: lerpAngle(prevTurret.da, nextTurret.da, factor),
            len: lerp(prevTurret.len, nextTurret.len, factor)
          };
        }
        blended.ts = blendedTurrets;
      }
    }

    if (options.lerpTurretPairs && prev.ch === next.ch && Array.isArray(prev.ts) && Array.isArray(next.ts)) {
      const turretCount = next.ts.length;
      const blendedPairs = new Array(turretCount);
      for (let j = 0; j < turretCount; j++) {
        const nextPair = next.ts[j];
        const prevPair = prev.ts[j];
        blendedPairs[j] = (!prevPair || !nextPair) ? nextPair : [
          lerp(prevPair[0] || 0, nextPair[0] || 0, factor),
          nextPair[1] != null && prevPair[1] != null ? lerpAngle(prevPair[1], nextPair[1], factor) : nextPair[1]
        ];
      }
      blended.ts = blendedPairs;
    }

    if (options.lerpEnemyTurrets) {
      if (Array.isArray(prev.ts) && Array.isArray(next.ts)) {
        const turretCount = next.ts.length;
        const blendedAngles = new Array(turretCount);
        for (let j = 0; j < turretCount; j++) {
          const nextAngle = next.ts[j];
          const prevAngle = prev.ts[j];
          blendedAngles[j] = (nextAngle != null && prevAngle != null)
            ? lerpAngle(prevAngle, nextAngle, factor)
            : nextAngle;
        }
        blended.ts = blendedAngles;
      }
      if (Array.isArray(prev.re) && Array.isArray(next.re)) {
        const recoilCount = next.re.length;
        const blendedRecoil = new Array(recoilCount);
        for (let j = 0; j < recoilCount; j++) {
          const nextRecoil = next.re[j];
          blendedRecoil[j] = lerp(prev.re[j] ?? nextRecoil, nextRecoil ?? 0, factor);
        }
        blended.re = blendedRecoil;
      }
      if (Array.isArray(prev.sts) && Array.isArray(next.sts)) {
        const shieldCount = next.sts.length;
        const blendedShields = new Array(shieldCount);
        for (let j = 0; j < shieldCount; j++) {
          const nextPair = next.sts[j];
          const prevPair = prev.sts[j];
          blendedShields[j] = (!prevPair || !nextPair) ? nextPair : [
            lerp(prevPair[0] || 0, nextPair[0] || 0, factor),
            nextPair[1] != null && prevPair[1] != null ? lerpAngle(prevPair[1], nextPair[1], factor) : nextPair[1]
          ];
        }
        blended.sts = blendedShields;
      }
    }

    interpolated[i] = blended;
  }

  _prevByIdMap.clear();
  return interpolated;
}

function extrapolatePositionList(entityList, deltaSec, options = {}) {
  if (!Array.isArray(entityList) || entityList.length === 0) return entityList || [];
  const damping = options.damped ? Math.exp(-3.2 * deltaSec) : 1.0;
  const effectiveDeltaSec = deltaSec * damping;
  const extrapolated = new Array(entityList.length);

  for (let i = 0; i < entityList.length; i++) {
    const entity = entityList[i];
    if (!entity) {
      extrapolated[i] = entity;
      continue;
    }

    const velX = entity.vx || 0;
    const velY = entity.vy || 0;
    const angularVel = entity.va || 0;
    const hasLinearMotion = velX !== 0 || velY !== 0;
    const hasRotation = angularVel !== 0;
    const hasOuterArmorAnim = Boolean(options.extrapOat && entity.oat > 0);
    const hasChatTimer = Boolean(entity.ct && entity.ctm > 0);

    if (!hasLinearMotion && !hasRotation && !hasOuterArmorAnim && !hasChatTimer) {
      extrapolated[i] = entity;
      continue;
    }

    const projected = {
      ...entity,
      x: entity.x + velX * effectiveDeltaSec,
      y: entity.y + velY * effectiveDeltaSec
    };

    if (hasRotation) {
      if (options.angField === 'ra') {
        projected.ra = (entity.ra || 0) + angularVel * deltaSec;
      } else {
        projected.a = (entity.a || 0) + angularVel * deltaSec;
      }
    }
    if (hasOuterArmorAnim) {
      projected.oat = entity.oat + deltaSec;
    }
    if (hasChatTimer) {
      projected.ctm = Math.max(0, entity.ctm - deltaSec);
    }

    extrapolated[i] = projected;
  }
  return extrapolated;
}

function extrapolateWorld(world, dtSec) {
  return {
    ...world,
    players: extrapolatePositionList(world.players, dtSec, { extrapOat: true, damped: true }),
    allies: extrapolatePositionList(world.allies, dtSec, { extrapOat: true, damped: true }),
    shapes: extrapolatePositionList(world.shapes, dtSec, { angField: 'a' }),
    enemies: extrapolatePositionList(world.enemies, dtSec, { extrapOat: true, damped: true }),
    enemyBullets: extrapolatePositionList(world.enemyBullets, dtSec, { angField: 'ra' }),
    projectiles: extrapolatePositionList(world.projectiles, dtSec, { angField: 'ra' }),
    drones: extrapolatePositionList(world.drones, dtSec, { angField: 'a', damped: true })
  };
}

export class CoopClient {
  constructor() {
    this.ws = null;
    this.connected = false;
    this.connecting = false;
    this.clientId = null;
    this.selfId = null;
    this.room = null;
    this.selfState = null;
    this.latestWorld = null;
    this.hostUnlockedChassis = null;

    this._snapshotBuffer = [];
    this.particles = [];
    this.isMobile = false;
    this.pingMs = null;
    this._pingTimer = null;
    this._pingInFlightAt = 0;

    this._clockOffsetMs = null;
    this._jitterMs = 12;
    this._snapIntervalMs = 50;
    this._lastPacketRecvAt = 0;
    this._lastPacketSimMs = 0;
    this._renderSimMs = null;
    this._lastVisualFrameAt = 0;
    this._worldVersion = 0;
    this._cachedRenderedWorld = null;
    this._cachedRenderedAt = -1;
    this._cachedRenderedRev = -1;

    this._inputSeq = 0;
    this._pendingInputs = [];
    this._predSelf = null;

    this._localProfile = null;
    this.serverSupportsGradients = false;
    this._legacySelfFlatHex = null;
    this._legacySelfCanUpgradeEntities = false;
    this._legacyHasOtherFlatCollision = false;
    this._legacySelfPos = null;
    this._legacyOtherFlatPositions = [];
    this._legacyOwnedProjIds = new Set();
    this._legacyOwnedDroneIds = new Set();
    this._legacySeenProjIds = new Set();
    this._legacySeenDroneIds = new Set();

    this.onOpen = null;
    this.onClose = null;
    this.onWelcome = null;
    this.onRoomList = null;
    this.onRoomJoined = null;
    this.onRoomState = null;
    this.onMatchStarted = null;
    this.onSnapshot = null;
    this.onRoomReturnedStaging = null;
    this.onLeftRoom = null;
    this.onGameOver = null;
    this.onError = null;
  }

  getWsUrl() {
    if (typeof window.COOP_WS_URL === 'string' && window.COOP_WS_URL.trim()) {
      return window.COOP_WS_URL.trim();
    }
    try {
      const paramUrl = new URLSearchParams(window.location.search).get('coopServer');
      if (paramUrl && /^wss?:\/\//i.test(paramUrl.trim())) {
        return paramUrl.trim();
      }
    } catch {
      // ignore invalid URL search
    }
    try {
      const saved = (localStorage.getItem('falo_coop_ws_url') || '').trim();
      if (saved && /^wss?:\/\//i.test(saved)) {
        return saved;
      }
    } catch {
      // ignore storage access issues
    }
    if (window.location.hostname.endsWith('.vercel.app')) {
      return DEFAULT_RENDER_COOP_WS_URL;
    }
    const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    return `${proto}//${window.location.host}/ws`;
  }

  _wakeHttpServer(wsUrl) {
    try {
      const parsed = new URL(wsUrl);
      const httpProto = parsed.protocol === 'wss:' ? 'https:' : 'http:';
      const healthUrl = `${httpProto}//${parsed.host}/health`;
      fetch(healthUrl, { mode: 'no-cors', cache: 'no-store' }).catch(() => {});
    } catch {
      // ignore invalid URL
    }
  }

  _connectOnce(wsUrl, suppressInitialCloseEvent = false) {
    return new Promise((resolve, reject) => {
      let settled = false;
      const finishResolve = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      const finishReject = (err) => {
        if (settled) return;
        settled = true;
        reject(err);
      };

      try {
        this.ws = new WebSocket(wsUrl);
      } catch (err) {
        this.connecting = false;
        finishReject(err);
        return;
      }

      const sock = this.ws;

      sock.addEventListener('open', () => {
        if (this.ws !== sock) {
          finishReject(new Error('Stale WebSocket'));
          return;
        }
        this.connected = true;
        this.connecting = false;
        this._startPingLoop();
        this.onOpen?.();
        finishResolve();
      });

      sock.addEventListener('message', (event) => {
        if (this.ws !== sock) return;
        let msg = null;
        try {
          msg = JSON.parse(event.data);
        } catch {
          return;
        }
        if (!msg || typeof msg !== 'object') return;
        this._handleMessage(msg);
      });

      sock.addEventListener('close', () => {
        if (this.ws !== sock) return;
        const wasConnected = this.connected;
        this.connected = false;
        this.connecting = false;
        this.ws = null;
        this._stopPingLoop();
        this.pingMs = null;
        if (wasConnected || !suppressInitialCloseEvent) {
          this.onClose?.({ wasConnected });
        }
        finishReject(new Error('WebSocket closed before opening'));
      });

      sock.addEventListener('error', () => {
        if (this.ws !== sock) return;
        this.connecting = false;
        finishReject(new Error('WebSocket error'));
      });
    });
  }

  connect() {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      return Promise.resolve();
    }
    if (this._connectPromise) {
      return this._connectPromise;
    }

    const wsUrl = this.getWsUrl();
    const isRenderHost = /\.onrender\.com/i.test(wsUrl);
    const maxAttempts = isRenderHost ? 12 : 1;
    this._connectCancelled = false;
    this.connecting = true;

    this._connectPromise = (async () => {
      try {
        if (isRenderHost) {
          this._wakeHttpServer(wsUrl);
        }
        let lastErr = null;
        for (let attempt = 0; attempt < maxAttempts; attempt++) {
          if (this._connectCancelled) {
            throw new Error('Connection cancelled');
          }
          const isLastAttempt = attempt >= maxAttempts - 1;
          try {
            await this._connectOnce(wsUrl, !isLastAttempt);
            return;
          } catch (err) {
            lastErr = err;
            if (isLastAttempt || this._connectCancelled) {
              throw lastErr;
            }
            if (attempt === 0) {
              this._wakeHttpServer(wsUrl);
            }
            await new Promise((r) => setTimeout(r, 3000));
          }
        }
        throw lastErr || new Error('Unable to connect to co-op server.');
      } finally {
        this._connectPromise = null;
      }
    })();

    return this._connectPromise;
  }

  disconnect() {
    this._connectCancelled = true;
    this._stopPingLoop();
    this.pingMs = null;
    if (!this.ws) return;
    const sock = this.ws;
    this.ws = null;
    this.connected = false;
    this.connecting = false;
    try {
      sock.close();
    } catch {
      // ignore
    }
    this.resetWorldState();
  }

  _startPingLoop() {
    this._stopPingLoop();
    this.sendPing();
    this._pingTimer = setInterval(() => {
      this.sendPing();
    }, 1500);
  }

  _stopPingLoop() {
    if (this._pingTimer) {
      clearInterval(this._pingTimer);
      this._pingTimer = null;
    }
    this._pingInFlightAt = 0;
  }

  sendPing() {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    if (typeof document !== 'undefined' && document.hidden) return;
    const now = performance.now();
    if (this._pingInFlightAt > 0 && (now - this._pingInFlightAt) < 4000) return;
    this._pingInFlightAt = now;
    this._send({ type: 'ping', t: Math.round(now * 10) / 10 });
  }

  _resetClockAndPrediction() {
    this._snapshotBuffer = [];
    this.particles = [];
    this._clockOffsetMs = null;
    this._jitterMs = 12;
    this._snapIntervalMs = this.isMobile ? 62 : 50;
    this._lastPacketRecvAt = 0;
    this._lastPacketSimMs = 0;
    this._renderSimMs = null;
    this._lastVisualFrameAt = 0;
    this._worldVersion = 0;
    this._cachedRenderedWorld = null;
    this._cachedRenderedAt = -1;
    this._cachedRenderedRev = -1;
    this._inputSeq = 0;
    this._pendingInputs = [];
    this._predSelf = null;
    this._legacyOwnedProjIds.clear();
    this._legacyOwnedDroneIds.clear();
    this._legacySeenProjIds.clear();
    this._legacySeenDroneIds.clear();
    this._legacySelfPos = null;
    this._legacyOtherFlatPositions = [];
  }

  resetWorldState() {
    this.room = null;
    this.selfId = null;
    this.selfState = null;
    this.latestWorld = null;
    this.hostUnlockedChassis = null;
    this._legacySelfFlatHex = null;
    this._legacySelfCanUpgradeEntities = false;
    this._legacyHasOtherFlatCollision = false;
    this._resetClockAndPrediction();
  }

  _reupgradeBufferedWorlds() {
    const seen = new Set();
    if (Array.isArray(this._snapshotBuffer)) {
      for (let i = 0; i < this._snapshotBuffer.length; i++) {
        const entry = this._snapshotBuffer[i];
        if (entry && entry.world && !seen.has(entry.world)) {
          seen.add(entry.world);
          this._upgradeWorld(entry.world);
        }
      }
    }
    if (this.latestWorld && !seen.has(this.latestWorld)) {
      this._upgradeWorld(this.latestWorld);
    }
    this._worldVersion++;
    this._cachedRenderedWorld = null;
    this._cachedRenderedAt = -1;
    this._cachedRenderedRev = -1;
  }

  setLocalProfile(profile) {
    if (!profile || typeof profile !== 'object') return;
    this._localProfile = { ...profile };
    if (this.room) this._upgradeRoom(this.room);
    if (this.selfState) this._upgradeSelfState(this.selfState);
    this._reupgradeBufferedWorlds();
  }

  _isGradientFill(fill) {
    return Boolean(
      fill &&
      typeof fill === 'object' &&
      fill.isGradient &&
      Array.isArray(fill.colors) &&
      fill.colors.length >= 2
    );
  }

  _normalizeGradientFill(fill) {
    if (!this._isGradientFill(fill)) return fill;
    const colors = fill.colors.filter(c => typeof c === 'string' && c.trim().length > 0);
    if (colors.length < 2) return colors[0] || '#00b2e1';
    const stops = (Array.isArray(fill.stops) && fill.stops.length === colors.length)
      ? fill.stops.map(s => Math.max(0, Math.min(1, Number(s) || 0)))
      : colors.map((_, i) => i / (colors.length - 1));
    return {
      ...fill,
      isGradient: true,
      colors,
      stops,
      animated: fill.animated !== false,
      hasCustomStroke: Boolean(fill.hasCustomStroke),
      stroke: fill.stroke || computeStrokeColor(colors[0])
    };
  }

  _resolveLocalGradient() {
    const p = this._localProfile;
    if (!p) return null;
    if (this._isGradientFill(p.fillColor)) {
      return {
        fillColor: p.fillColor,
        strokeColor: p.strokeColor || computeStrokeColor(p.fillColor),
        activeColor: p.activeColor || 'default'
      };
    }
    const customInput = (p.customColorConfig && typeof p.customColorConfig === 'object')
      ? p.customColorConfig
      : (p.customColor || '#00b2e1');
    const resolved = resolveThemeFillAndStroke(p.activeColor || 'default', customInput, '#00b2e1', '#0083a8');
    if (this._isGradientFill(resolved.fillColor)) {
      return {
        fillColor: resolved.fillColor,
        strokeColor: resolved.strokeColor,
        activeColor: p.activeColor || 'default'
      };
    }
    return null;
  }

  _upgradeEntityColors(fillColor, strokeColor, activeColor, customColorConfig, isSelf = false) {
    if (isSelf && this._localProfile) {
      const localGrad = this._resolveLocalGradient();
      if (localGrad) {
        const normalized = this._normalizeGradientFill(localGrad.fillColor);
        return {
          fillColor: normalized,
          strokeColor: localGrad.strokeColor || normalized.stroke,
          activeColor: localGrad.activeColor,
          upgraded: true
        };
      }
      if (this._localProfile.fillColor && !this._isGradientFill(this._localProfile.fillColor)) {
        const flatFill = this._localProfile.fillColor;
        const flatStroke = this._localProfile.strokeColor || computeStrokeColor(flatFill);
        const flatActive = this._localProfile.activeColor || 'default';
        const changed = fillColor !== flatFill || strokeColor !== flatStroke || activeColor !== flatActive;
        return {
          fillColor: flatFill,
          strokeColor: flatStroke,
          activeColor: flatActive,
          upgraded: changed
        };
      }
    }
    if (this._isGradientFill(fillColor)) {
      const normalized = this._normalizeGradientFill(fillColor);
      const normStroke = strokeColor || normalized.stroke || computeStrokeColor(normalized);
      return { fillColor: normalized, strokeColor: normStroke, activeColor, upgraded: normalized !== fillColor || normStroke !== strokeColor };
    }
    if ((activeColor === 'custom' || !activeColor) && customColorConfig && typeof customColorConfig === 'object' && customColorConfig.mode === 'gradient') {
      const resolved = resolveThemeFillAndStroke('custom', customColorConfig, '#00b2e1', '#0083a8');
      if (this._isGradientFill(resolved.fillColor)) {
        return {
          fillColor: this._normalizeGradientFill(resolved.fillColor),
          strokeColor: resolved.strokeColor,
          activeColor: 'custom',
          upgraded: true
        };
      }
    }
    if (activeColor && CONFIG.COLOR_THEMES?.[activeColor]?.isGradient) {
      const resolved = resolveThemeFillAndStroke(activeColor, '#00b2e1', '#00b2e1', '#0083a8');
      if (this._isGradientFill(resolved.fillColor)) {
        return {
          fillColor: this._normalizeGradientFill(resolved.fillColor),
          strokeColor: resolved.strokeColor,
          activeColor,
          upgraded: true
        };
      }
    }
    return { fillColor, strokeColor, activeColor, upgraded: false };
  }

  _upgradePublicRooms(rooms) {
    if (!Array.isArray(rooms)) return;
    const localGrad = this._resolveLocalGradient();
    const selfId = this.selfId || this.clientId;
    for (let i = 0; i < rooms.length; i++) {
      const r = rooms[i];
      if (!r) continue;
      if (this._isGradientFill(r.hostFillColor)) {
        r.hostFillColor = this._normalizeGradientFill(r.hostFillColor);
        r.hostStrokeColor = r.hostStrokeColor || r.hostFillColor.stroke || computeStrokeColor(r.hostFillColor);
        continue;
      }
      if (r.hostActiveColor === 'custom' && r.hostCustomColorConfig && typeof r.hostCustomColorConfig === 'object' && r.hostCustomColorConfig.mode === 'gradient') {
        const resolved = resolveThemeFillAndStroke('custom', r.hostCustomColorConfig, '#00b2e1', '#0083a8');
        if (this._isGradientFill(resolved.fillColor)) {
          r.hostFillColor = this._normalizeGradientFill(resolved.fillColor);
          r.hostStrokeColor = resolved.strokeColor;
          continue;
        }
      }
      if (r.hostActiveColor && CONFIG.COLOR_THEMES?.[r.hostActiveColor]?.isGradient) {
        const resolved = resolveThemeFillAndStroke(r.hostActiveColor, '#00b2e1', '#00b2e1', '#0083a8');
        if (this._isGradientFill(resolved.fillColor)) {
          r.hostFillColor = this._normalizeGradientFill(resolved.fillColor);
          r.hostStrokeColor = resolved.strokeColor;
          continue;
        }
      }
      if (localGrad && this.room && r.code === this.room.code && selfId && this.room.hostId === selfId) {
        r.hostFillColor = this._normalizeGradientFill(localGrad.fillColor);
        r.hostStrokeColor = localGrad.strokeColor;
      }
    }
  }

  _upgradeRoom(room) {
    if (!room || !Array.isArray(room.members)) return;
    const selfId = this.selfId || this.clientId;
    const lp = this._localProfile;
    for (let i = 0; i < room.members.length; i++) {
      const m = room.members[i];
      if (!m) continue;
      const isSelf = Boolean(selfId && m.id === selfId);
      const res = this._upgradeEntityColors(m.fillColor, m.strokeColor, m.activeColor, m.customColorConfig, isSelf);
      if (res.upgraded) {
        m.fillColor = res.fillColor;
        m.strokeColor = res.strokeColor;
        if (res.activeColor) m.activeColor = res.activeColor;
        if (!this._isGradientFill(res.fillColor)) {
          m.customColorConfig = isSelf ? (lp?.customColorConfig || null) : null;
        }
      }
      if (isSelf && lp) {
        if (lp.playerName) m.name = lp.playerName;
        if (typeof lp.profileUsername === 'string') m.username = lp.profileUsername;
        if (typeof lp.playerBio === 'string') m.bio = lp.playerBio;
        if (lp.accountId) m.accountId = lp.accountId;
        if (lp.avatarUrl) m.avatarUrl = lp.avatarUrl;
        if (lp.showcaseChassis) m.showcaseChassis = lp.showcaseChassis;
        if (lp.activeChassis) m.activeChassis = lp.activeChassis;
        const localLevel = Math.max(1, Math.min(999, Math.floor(Number(lp.accountLevel ?? lp.stats?.accountLevel ?? 1) || 1)));
        const serverLevel = Math.max(1, Math.min(999, Math.floor(Number(m.accountLevel ?? m.stats?.accountLevel ?? 1) || 1)));
        m.accountLevel = Math.max(localLevel, serverLevel);
        if (lp.stats && typeof lp.stats === 'object') {
          m.stats = { ...(m.stats || {}), ...lp.stats, accountLevel: m.accountLevel };
        }
        if (typeof lp.isGuest === 'boolean') m.isGuest = lp.isGuest;
      }
    }
  }

  _upgradeSelfState(self) {
    if (!self || typeof self !== 'object') return;
    const res = this._upgradeEntityColors(
      self.fillColor,
      self.strokeColor,
      self.activeColor,
      self.customColorConfig || this._localProfile?.customColorConfig || null,
      true
    );
    if (res.upgraded) {
      self.fillColor = res.fillColor;
      self.strokeColor = res.strokeColor;
      if (res.activeColor) self.activeColor = res.activeColor;
      if (!this._isGradientFill(res.fillColor)) {
        self.customColorConfig = this._localProfile?.customColorConfig || null;
      }
    }
  }

  _upgradeWorld(world) {
    this._legacySelfFlatHex = null;
    this._legacySelfCanUpgradeEntities = false;
    this._legacyHasOtherFlatCollision = false;
    this._legacySelfPos = null;
    this._legacyOtherFlatPositions = [];
    if (!world || typeof world !== 'object') return;

    const selfId = this.selfId || this.clientId;
    const members = Array.isArray(this.room?.members) ? this.room.members : null;
    let legacySelfFlatHex = null;
    let selfIsHost = false;
    let selfEntity = null;
    let upgradedSelfColors = null;
    let hostUpgradedColors = null;
    let legacyHostFlatHex = null;
    const upgradedByOwnerId = new Map();

    if (Array.isArray(world.players)) {
      for (let i = 0; i < world.players.length; i++) {
        const p = world.players[i];
        if (!p) continue;
        const isSelf = Boolean(selfId && p.id === selfId);
        if (isSelf) {
          selfEntity = p;
          selfIsHost = Boolean(p.isHost);
        }
        const rawFc = p.fc;
        const member = members ? members.find(m => m.id === p.id) : null;
        const candidateFc = this._isGradientFill(p.fc)
          ? p.fc
          : (this._isGradientFill(member?.fillColor) ? member.fillColor : p.fc);
        const res = this._upgradeEntityColors(
          candidateFc,
          p.sc || member?.strokeColor,
          p.ac || member?.activeColor,
          p.ccc || member?.customColorConfig || null,
          isSelf
        );
        if (res.upgraded || candidateFc !== p.fc) {
          p.fc = res.fillColor;
          p.sc = res.strokeColor;
          if (res.activeColor) p.ac = res.activeColor;
          if (!this._isGradientFill(res.fillColor)) {
            p.ccc = null;
          }
        }
        if (this._isGradientFill(p.fc)) {
          const pair = { fillColor: p.fc, strokeColor: p.sc };
          upgradedByOwnerId.set(p.id, pair);
          if (p.isHost) {
            hostUpgradedColors = pair;
            if (typeof rawFc === 'string') {
              legacyHostFlatHex = rawFc.toLowerCase();
            }
          }
          if (isSelf) {
            upgradedSelfColors = pair;
            if (typeof rawFc === 'string') {
              legacySelfFlatHex = rawFc.toLowerCase();
            }
          }
        }
      }
    }

    if (Array.isArray(world.allies)) {
      for (let i = 0; i < world.allies.length; i++) {
        const a = world.allies[i];
        if (!a) continue;
        if (this._isGradientFill(a.fc)) {
          a.fc = this._normalizeGradientFill(a.fc);
          a.sc = a.sc || a.fc.stroke || computeStrokeColor(a.fc);
          if (a.id != null) {
            upgradedByOwnerId.set(a.id, { fillColor: a.fc, strokeColor: a.sc });
          }
        } else if (hostUpgradedColors) {
          a.fc = hostUpgradedColors.fillColor;
          a.sc = hostUpgradedColors.strokeColor;
          if (a.id != null) {
            upgradedByOwnerId.set(a.id, hostUpgradedColors);
          }
        }
      }
    }

    const otherFlatPositions = [];
    if (legacySelfFlatHex) {
      if (Array.isArray(world.players)) {
        for (let i = 0; i < world.players.length; i++) {
          const p = world.players[i];
          if (p && p.id !== selfId && typeof p.fc === 'string' && p.fc.toLowerCase() === legacySelfFlatHex) {
            otherFlatPositions.push({ x: p.x, y: p.y, r: p.r || 25 });
          }
        }
      }
      if (Array.isArray(world.allies)) {
        for (let i = 0; i < world.allies.length; i++) {
          const a = world.allies[i];
          if (a && typeof a.fc === 'string' && a.fc.toLowerCase() === legacySelfFlatHex) {
            otherFlatPositions.push({ x: a.x, y: a.y, r: a.r || 25 });
          }
        }
      }
    }

    let hasOtherHostFlatCollision = false;
    if (legacyHostFlatHex && !selfIsHost && legacyHostFlatHex !== legacySelfFlatHex && Array.isArray(world.players)) {
      for (let i = 0; i < world.players.length; i++) {
        const p = world.players[i];
        if (p && !p.isHost && typeof p.fc === 'string' && p.fc.toLowerCase() === legacyHostFlatHex) {
          hasOtherHostFlatCollision = true;
          break;
        }
      }
    }
    const canUpgradeRemoteHostFlat = Boolean(
      hostUpgradedColors &&
      legacyHostFlatHex &&
      !selfIsHost &&
      legacyHostFlatHex !== legacySelfFlatHex &&
      !hasOtherHostFlatCollision
    );

    const hasOtherFlatCollision = otherFlatPositions.length > 0;
    if (legacySelfFlatHex && upgradedSelfColors) {
      this._legacySelfFlatHex = legacySelfFlatHex;
      this._legacySelfCanUpgradeEntities = true;
      this._legacyHasOtherFlatCollision = hasOtherFlatCollision;
      this._legacySelfPos = selfEntity ? { x: selfEntity.x, y: selfEntity.y, r: selfEntity.r || 25 } : null;
      this._legacyOtherFlatPositions = otherFlatPositions;
    }

    const isCloserToSelfOnSpawn = (ex, ey, maxSelfDist) => {
      if (!selfEntity) return false;
      const distSelf = Math.hypot(ex - selfEntity.x, ey - selfEntity.y);
      if (distSelf > maxSelfDist) return false;
      for (let j = 0; j < otherFlatPositions.length; j++) {
        const o = otherFlatPositions[j];
        const distOther = Math.hypot(ex - o.x, ey - o.y);
        if (distOther <= distSelf * 1.15) return false;
      }
      return true;
    };

    // Fast path: when no legacy flat-hex upgrade or gradient owner remap is needed,
    // skip scanning projectiles/drones and allocating tracking Sets on every snapshot.
    if (!legacySelfFlatHex && !canUpgradeRemoteHostFlat && upgradedByOwnerId.size === 0) {
      if (this._legacySeenProjIds.size > 0) this._legacySeenProjIds.clear();
      if (this._legacyOwnedProjIds.size > 0) this._legacyOwnedProjIds.clear();
      if (this._legacySeenDroneIds.size > 0) this._legacySeenDroneIds.clear();
      if (this._legacyOwnedDroneIds.size > 0) this._legacyOwnedDroneIds.clear();
      return;
    }

    const nextSeenProjIds = new Set();
    if (Array.isArray(world.projectiles)) {
      const maxProjSpawnDist = selfEntity ? Math.max(240, (selfEntity.r || 25) * 9.5) : 240;
      for (let i = 0; i < world.projectiles.length; i++) {
        const proj = world.projectiles[i];
        if (!proj) continue;
        if (proj.id != null) nextSeenProjIds.add(proj.id);

        if (this._isGradientFill(proj.c)) {
          proj.c = this._normalizeGradientFill(proj.c);
          proj.sc = proj.sc || proj.c.stroke || computeStrokeColor(proj.c);
          continue;
        }
        if (proj.oid && upgradedByOwnerId.has(proj.oid)) {
          const ownerColors = upgradedByOwnerId.get(proj.oid);
          proj.c = ownerColors.fillColor;
          proj.sc = ownerColors.strokeColor;
          continue;
        }
        if (legacySelfFlatHex && upgradedSelfColors && typeof proj.c === 'string' && proj.c.toLowerCase() === legacySelfFlatHex) {
          if (!hasOtherFlatCollision) {
            proj.c = upgradedSelfColors.fillColor;
            proj.sc = upgradedSelfColors.strokeColor;
            continue;
          } else if (proj.id != null) {
            const isKnownOwned = this._legacyOwnedProjIds.has(proj.id);
            if (isKnownOwned) {
              proj.c = upgradedSelfColors.fillColor;
              proj.sc = upgradedSelfColors.strokeColor;
              continue;
            } else if (!this._legacySeenProjIds.has(proj.id) && isCloserToSelfOnSpawn(proj.x, proj.y, maxProjSpawnDist)) {
              this._legacyOwnedProjIds.add(proj.id);
              proj.c = upgradedSelfColors.fillColor;
              proj.sc = upgradedSelfColors.strokeColor;
              continue;
            }
          }
        }
        if (canUpgradeRemoteHostFlat && typeof proj.c === 'string' && proj.c.toLowerCase() === legacyHostFlatHex) {
          proj.c = hostUpgradedColors.fillColor;
          proj.sc = hostUpgradedColors.strokeColor;
        }
      }
    }
    this._legacySeenProjIds = nextSeenProjIds;
    for (const id of this._legacyOwnedProjIds) {
      if (!nextSeenProjIds.has(id)) this._legacyOwnedProjIds.delete(id);
    }

    const nextSeenDroneIds = new Set();
    if (Array.isArray(world.drones)) {
      const maxDroneSpawnDist = selfEntity ? Math.max(320, (selfEntity.r || 25) * 12) : 320;
      for (let i = 0; i < world.drones.length; i++) {
        const d = world.drones[i];
        if (!d) continue;
        if (d.id != null) nextSeenDroneIds.add(d.id);

        if (this._isGradientFill(d.c)) {
          d.c = this._normalizeGradientFill(d.c);
          d.sc = d.sc || d.c.stroke || computeStrokeColor(d.c);
          continue;
        }
        if (d.oid && upgradedByOwnerId.has(d.oid)) {
          const ownerColors = upgradedByOwnerId.get(d.oid);
          d.c = ownerColors.fillColor;
          d.sc = ownerColors.strokeColor;
          continue;
        }
        if (legacySelfFlatHex && upgradedSelfColors && typeof d.c === 'string' && d.c.toLowerCase() === legacySelfFlatHex) {
          if (!hasOtherFlatCollision) {
            d.c = upgradedSelfColors.fillColor;
            d.sc = upgradedSelfColors.strokeColor;
            continue;
          } else if (d.id != null) {
            const isKnownOwned = this._legacyOwnedDroneIds.has(d.id);
            if (isKnownOwned) {
              d.c = upgradedSelfColors.fillColor;
              d.sc = upgradedSelfColors.strokeColor;
              continue;
            } else if (!this._legacySeenDroneIds.has(d.id) && isCloserToSelfOnSpawn(d.x, d.y, maxDroneSpawnDist)) {
              this._legacyOwnedDroneIds.add(d.id);
              d.c = upgradedSelfColors.fillColor;
              d.sc = upgradedSelfColors.strokeColor;
              continue;
            }
          }
        }
        if (canUpgradeRemoteHostFlat && typeof d.c === 'string' && d.c.toLowerCase() === legacyHostFlatHex) {
          d.c = hostUpgradedColors.fillColor;
          d.sc = hostUpgradedColors.strokeColor;
        }
      }
    }
    this._legacySeenDroneIds = nextSeenDroneIds;
    for (const id of this._legacyOwnedDroneIds) {
      if (!nextSeenDroneIds.has(id)) this._legacyOwnedDroneIds.delete(id);
    }
  }

  _upgradeEvents(events) {
    if (!this._legacySelfCanUpgradeEntities || !this._legacySelfFlatHex || !Array.isArray(events)) return;
    const localGrad = this._resolveLocalGradient();
    if (!localGrad || !Array.isArray(localGrad.fillColor?.colors)) return;
    const selfPos = this._legacySelfPos;
    const others = this._legacyOtherFlatPositions || [];
    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      if (!ev || ev.kind !== 'particles') continue;
      if (typeof ev.color !== 'string' || ev.color.toLowerCase() !== this._legacySelfFlatHex) continue;
      if (this._legacyHasOtherFlatCollision && selfPos) {
        const distSelf = Math.hypot((ev.x || 0) - selfPos.x, (ev.y || 0) - selfPos.y);
        let closerToOther = false;
        for (let j = 0; j < others.length; j++) {
          const distOther = Math.hypot((ev.x || 0) - others[j].x, (ev.y || 0) - others[j].y);
          if (distOther < distSelf) {
            closerToOther = true;
            break;
          }
        }
        if (closerToOther) continue;
      }
      ev.color = { isGradient: true, colors: localGrad.fillColor.colors };
    }
  }

  _send(payload) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    try {
      this.ws.send(JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }

  currentInputSeq() {
    return this._inputSeq;
  }

  nextInputSeq() {
    this._inputSeq++;
    return this._inputSeq;
  }

  _resolveSolidWallCollision(x, y, vx, vy, radius, shapes) {
    if (!Array.isArray(shapes) || shapes.length === 0) {
      return { x, y, vx, vy };
    }
    const shapeTypes = CONFIG.SHAPES?.types;
    let nx = x;
    let ny = y;
    let nvx = vx;
    let nvy = vy;
    for (let i = 0; i < shapes.length; i++) {
      const s = shapes[i];
      if (!s || s.dy) continue;
      const cfg = shapeTypes?.[s.t];
      if (!cfg || !cfg.isSolidWall) continue;
      const minDist = radius + (s.r || cfg.radius || 42);
      const dx = nx - s.x;
      const dy = ny - s.y;
      const distSq = dx * dx + dy * dy;
      if (distSq >= minDist * minDist) continue;
      const dist = Math.sqrt(distSq) || 0.001;
      const ux = dx / dist;
      const uy = dy / dist;
      const overlap = minDist - dist;
      nx += ux * overlap;
      ny += uy * overlap;
      const vn = nvx * ux + nvy * uy;
      if (vn < 0) {
        nvx -= vn * ux;
        nvy -= vn * uy;
      }
    }
    return { x: nx, y: ny, vx: nvx, vy: nvy };
  }

  handleVisibilityResume() {
    this._pendingInputs = [];
    this._lastVisualFrameAt = performance.now();
    if (this._snapshotBuffer.length > 0) {
      const newest = this._snapshotBuffer[this._snapshotBuffer.length - 1];
      const interpDelay = Math.max(
        MIN_INTERP_DELAY_MS,
        Math.min(MAX_INTERP_DELAY_MS, 50 + this._jitterMs * 1.35)
      );
      this._renderSimMs = newest.simMs - interpDelay * 0.5;
    }
    if (this._predSelf) {
      this._predSelf.errX = 0;
      this._predSelf.errY = 0;
    }
    this._worldVersion++;
  }

  stepLocalPrediction(dt, moveInput, selfState, chassisConfig) {
    const safeDt = Math.min(0.05, Math.max(0.0005, dt || 0.016));
    if (!selfState || selfState.isSpectating) {
      this._predSelf = null;
      this._pendingInputs = [];
      return null;
    }

    let selfEntity = null;
    const latestPlayers = this.latestWorld?.players;
    if (Array.isArray(latestPlayers)) {
      for (let i = 0; i < latestPlayers.length; i++) {
        if (latestPlayers[i].id === this.selfId) {
          selfEntity = latestPlayers[i];
          break;
        }
      }
    }
    if (!selfEntity || selfEntity.dy || selfEntity.dn) {
      this._predSelf = null;
      this._pendingInputs = [];
      return null;
    }

    if (!this._predSelf || !this._predSelf.initialized) {
      this._predSelf = {
        initialized: true,
        x: selfEntity.x,
        y: selfEntity.y,
        vx: selfEntity.vx || 0,
        vy: selfEntity.vy || 0,
        angle: selfEntity.a || 0,
        hullAngle: selfEntity.ha !== undefined ? selfEntity.ha : (selfEntity.a || 0),
        trackOffsetL: selfEntity.tl || 0,
        trackOffsetR: selfEntity.tr || 0,
        radius: selfEntity.r || CONFIG.PLAYER.radius || 25,
        outerArmorTime: selfEntity.oat || 0,
        errX: 0,
        errY: 0
      };
    }

    const p = this._predSelf;
    p.radius = selfEntity.r || p.radius || CONFIG.PLAYER.radius || 25;
    const errDecay = Math.exp(-16 * safeDt);
    p.errX *= errDecay;
    p.errY *= errDecay;
    if (Math.abs(p.errX) < 0.05) p.errX = 0;
    if (Math.abs(p.errY) < 0.05) p.errY = 0;

    const riverSeed = this.latestWorld?.terrainSeed ?? getTerrainSeed();
    const riverSpeedMult = getRiverSpeedMultiplier(p.x, p.y, riverSeed);
    const waterDragMult = riverSpeedMult < 1.0 ? (1.0 + (1.0 - riverSpeedMult) * 0.65) : 1.0;
    const accel = (selfState.acc || CONFIG.PLAYER.acceleration) * riverSpeedMult * waterDragMult;
    const drag = CONFIG.PLAYER.drag * (chassisConfig?.dragMultiplier || 1.0) * waterDragMult;
    const dragKeep = Math.max(0, 1 - drag * safeDt);
    const moveX = moveInput?.moveX || 0;
    const moveY = moveInput?.moveY || 0;
    const isMobile = Boolean(moveInput?.isMobile);
    const realTankCfg = chassisConfig && chassisConfig.realTankPhysics ? chassisConfig.realTankPhysics : null;

    if (realTankCfg) {
      const moveStatMult = 1 + ((selfState.stats?.moveSpeed || 0) * CONFIG.PLAYER.statIncrements.moveSpeedMult);
      stepRealTankMovement(p, safeDt, {
        realTankConfig: realTankCfg,
        baseDrag: CONFIG.PLAYER.drag,
        accel,
        riverSpeedMult,
        waterDragMult,
        moveSpeedStatMult: moveStatMult,
        isMobile,
        moveX,
        moveY
      });
    } else {
      p.vx += moveX * accel * safeDt;
      p.vy += moveY * accel * safeDt;
      p.x += p.vx * safeDt;
      p.y += p.vy * safeDt;
      p.vx *= dragKeep;
      p.vy *= dragKeep;
      p.hullAngle = p.angle;
      p.hullAngVel = 0;
    }

    const wallRes = this._resolveSolidWallCollision(
      p.x,
      p.y,
      p.vx,
      p.vy,
      selfEntity.r || CONFIG.PLAYER.radius || 25,
      this.latestWorld?.shapes
    );
    p.x = wallRes.x;
    p.y = wallRes.y;
    p.vx = wallRes.vx;
    p.vy = wallRes.vy;

    const hasArmorSpin = Boolean(
      chassisConfig?.outerArmor ||
      chassisConfig?.outerArmorLayers ||
      chassisConfig?.orbitShield ||
      chassisConfig?.bodyEmblem?.spinSpeed
    );
    if (hasArmorSpin) {
      p.outerArmorTime += safeDt;
    }

    const seq = moveInput?.seq ?? this._inputSeq;
    const prevPending = this._pendingInputs.length > 0
      ? this._pendingInputs[this._pendingInputs.length - 1]
      : null;
    if (prevPending && prevPending.seq === seq) {
      prevPending.dt = Math.min(0.08, prevPending.dt + safeDt);
      prevPending.moveX = moveX;
      prevPending.moveY = moveY;
      prevPending.isMobile = isMobile;
      prevPending.accel = accel;
    } else {
      this._pendingInputs.push({
        seq,
        dt: safeDt,
        moveX,
        moveY,
        isMobile,
        accel
      });
    }
    if (this._pendingInputs.length > MAX_PENDING_INPUTS) {
      this._pendingInputs.splice(0, this._pendingInputs.length - MAX_PENDING_INPUTS);
    }

    this._worldVersion++;
    return {
      x: p.x + p.errX,
      y: p.y + p.errY,
      vx: p.vx,
      vy: p.vy,
      angle: p.angle,
      hullAngle: p.hullAngle,
      trackOffsetL: p.trackOffsetL,
      trackOffsetR: p.trackOffsetR,
      outerArmorTime: p.outerArmorTime
    };
  }

  updateLocalAimAngle(dt, aimOpts = {}, chassisConfig = {}) {
    if (!this._predSelf || !this._predSelf.initialized) return null;
    const safeDt = Math.min(0.05, Math.max(0.0005, dt || 0.016));
    const p = this._predSelf;
    const isMobileMode = Boolean(aimOpts.isMobile);
    const hasRightClickAimLock = Boolean(chassisConfig && chassisConfig.rightClickAimLock);
    const isAimLocked = hasRightClickAimLock && Boolean(aimOpts.isRightDown);

    const limitTraverseDeg = chassisConfig?.realTankPhysics?.gunTraverseLimitDeg || 0;
    if (chassisConfig?.realTankPhysics?.fixedTurretToHull && !(limitTraverseDeg > 0)) {
      p.angle = Number.isFinite(p.hullAngle) ? p.hullAngle : p.angle;
    } else if (limitTraverseDeg > 0) {
      let targetAngle = null;
      if (isMobileMode) {
        if (aimOpts.mobileAimHasAimed) targetAngle = aimOpts.mobileAimAngle;
      } else {
        const curX = p.x + p.errX;
        const curY = p.y + p.errY;
        const dx = (aimOpts.aimWorldX || 0) - curX;
        const dy = (aimOpts.aimWorldY || 0) - curY;
        if (dx * dx + dy * dy > 0.0001) {
          targetAngle = Math.atan2(dy, dx);
        }
      }
      p.angle = stepLimitedCasemateAim(p.angle, p.hullAngle, targetAngle, safeDt, chassisConfig);
    } else if (aimOpts.autoSpin) {
      const spinRate = (typeof chassisConfig.turnSpeed === 'number' && chassisConfig.turnSpeed > 0)
        ? Math.min(1.35, chassisConfig.turnSpeed)
        : 1.35;
      p.angle += spinRate * safeDt;
      if (p.angle > Math.PI) p.angle -= Math.PI * 2;
      else if (p.angle < -Math.PI) p.angle += Math.PI * 2;
    } else if (chassisConfig.alwaysAutoSpin) {
      p.angle += (chassisConfig.autoSpinSpeed || 0.55) * safeDt;
      if (p.angle > Math.PI) p.angle -= Math.PI * 2;
      else if (p.angle < -Math.PI) p.angle += Math.PI * 2;
    } else if (!isAimLocked) {
      let targetAngle = null;
      if (isMobileMode) {
        if (aimOpts.mobileAimHasAimed) targetAngle = aimOpts.mobileAimAngle;
      } else {
        const curX = p.x + p.errX;
        const curY = p.y + p.errY;
        const dx = (aimOpts.aimWorldX || 0) - curX;
        const dy = (aimOpts.aimWorldY || 0) - curY;
        if (dx * dx + dy * dy > 0.0001) {
          targetAngle = Math.atan2(dy, dx);
        }
      }
      if (targetAngle !== null) {
        if (typeof chassisConfig.turnSpeed === 'number' && chassisConfig.turnSpeed > 0) {
          const diff = Math.atan2(Math.sin(targetAngle - p.angle), Math.cos(targetAngle - p.angle));
          const maxStep = chassisConfig.turnSpeed * safeDt;
          p.angle = Math.abs(diff) <= maxStep
            ? targetAngle
            : Math.atan2(Math.sin(p.angle + Math.sign(diff) * maxStep), Math.cos(p.angle + Math.sign(diff) * maxStep));
        } else {
          p.angle = targetAngle;
        }
      }
    }

    if (this._cachedRenderedWorld && Array.isArray(this._cachedRenderedWorld.players)) {
      const players = this._cachedRenderedWorld.players;
      for (let i = 0; i < players.length; i++) {
        const pl = players[i];
        if (pl.id === this.selfId) {
          if (!pl.spec && !pl.dy && !pl.dn) {
            pl.a = p.angle;
            return p.angle;
          }
          break;
        }
      }
    }
    this._worldVersion++;
    return p.angle;
  }

  _reconcilePrediction(world, selfState) {
    if (!world || !selfState || selfState.isSpectating) {
      this._predSelf = null;
      this._pendingInputs = [];
      return;
    }
    let selfEntity = null;
    if (Array.isArray(world.players)) {
      for (let i = 0; i < world.players.length; i++) {
        if (world.players[i].id === this.selfId) {
          selfEntity = world.players[i];
          break;
        }
      }
    }
    if (!selfEntity || selfEntity.dy || selfEntity.dn) {
      this._predSelf = null;
      this._pendingInputs = [];
      return;
    }

    const ackSeq = Number(selfState.ackSeq) || 0;
    if (this._pendingInputs.length > 0) {
      let keepFrom = 0;
      while (keepFrom < this._pendingInputs.length && this._pendingInputs[keepFrom].seq <= ackSeq) {
        keepFrom++;
      }
      if (keepFrom > 0) {
        this._pendingInputs.splice(0, keepFrom);
      }
    }

    if (!this._predSelf || !this._predSelf.initialized) {
      this._predSelf = {
        initialized: true,
        x: selfEntity.x,
        y: selfEntity.y,
        vx: selfEntity.vx || 0,
        vy: selfEntity.vy || 0,
        angle: selfEntity.a || 0,
        hullAngle: selfEntity.ha !== undefined ? selfEntity.ha : (selfEntity.a || 0),
        trackOffsetL: selfEntity.tl || 0,
        trackOffsetR: selfEntity.tr || 0,
        radius: selfEntity.r || CONFIG.PLAYER.radius || 25,
        outerArmorTime: selfEntity.oat || 0,
        errX: 0,
        errY: 0
      };
      return;
    }

    const activeChassisCfg = CONFIG.CHASSIS[selfState.activeChassis || selfEntity.ch || 'basic'];
    const drag = CONFIG.PLAYER.drag * (activeChassisCfg?.dragMultiplier || 1.0);
    const playerRadius = selfEntity.r || CONFIG.PLAYER.radius || 25;
    const realTankCfg = activeChassisCfg && activeChassisCfg.realTankPhysics ? activeChassisCfg.realTankPhysics : null;
    const simUnit = {
      x: selfEntity.x,
      y: selfEntity.y,
      vx: selfEntity.vx || 0,
      vy: selfEntity.vy || 0,
      angle: selfEntity.a || 0,
      hullAngle: selfEntity.ha !== undefined ? selfEntity.ha : (selfEntity.a || 0),
      trackOffsetL: selfEntity.tl || 0,
      trackOffsetR: selfEntity.tr || 0,
      radius: playerRadius
    };

    // Limit replay window to prevent runaway prediction if packets stalled
    let totalReplaySec = 0;
    const maxReplaySec = 0.22;
    const riverSeed = world?.terrainSeed ?? this.latestWorld?.terrainSeed ?? getTerrainSeed();
    const moveStatMult = 1 + ((selfState.stats?.moveSpeed || 0) * CONFIG.PLAYER.statIncrements.moveSpeedMult);
    for (let i = 0; i < this._pendingInputs.length; i++) {
      const st = this._pendingInputs[i];
      const stepDt = Math.min(st.dt, Math.max(0, maxReplaySec - totalReplaySec));
      if (stepDt <= 0.0001) break;
      totalReplaySec += stepDt;
      const riverSpeedMult = getRiverSpeedMultiplier(simUnit.x, simUnit.y, riverSeed);
      const waterDragMult = riverSpeedMult < 1.0 ? (1.0 + (1.0 - riverSpeedMult) * 0.65) : 1.0;
      if (realTankCfg) {
        stepRealTankMovement(simUnit, stepDt, {
          realTankConfig: realTankCfg,
          baseDrag: drag,
          accel: (selfState.acc || CONFIG.PLAYER.acceleration) * riverSpeedMult * waterDragMult,
          riverSpeedMult,
          waterDragMult,
          moveSpeedStatMult: moveStatMult,
          isMobile: Boolean(st.isMobile),
          moveX: st.moveX,
          moveY: st.moveY
        });
      } else {
        const dragKeep = Math.max(0, 1 - drag * waterDragMult * stepDt);
        simUnit.vx += st.moveX * st.accel * riverSpeedMult * waterDragMult * stepDt;
        simUnit.vy += st.moveY * st.accel * riverSpeedMult * waterDragMult * stepDt;
        simUnit.x += simUnit.vx * stepDt;
        simUnit.y += simUnit.vy * stepDt;
        simUnit.vx *= dragKeep;
        simUnit.vy *= dragKeep;
      }
      const wallRes = this._resolveSolidWallCollision(simUnit.x, simUnit.y, simUnit.vx, simUnit.vy, playerRadius, world.shapes);
      simUnit.x = wallRes.x;
      simUnit.y = wallRes.y;
      simUnit.vx = wallRes.vx;
      simUnit.vy = wallRes.vy;
    }

    const visX = this._predSelf.x + this._predSelf.errX;
    const visY = this._predSelf.y + this._predSelf.errY;
    const errDist = Math.hypot(visX - simUnit.x, visY - simUnit.y);

    if (errDist > 220) {
      this._predSelf.errX = 0;
      this._predSelf.errY = 0;
    } else if (errDist > 0.35) {
      this._predSelf.errX = visX - simUnit.x;
      this._predSelf.errY = visY - simUnit.y;
    } else {
      this._predSelf.errX = 0;
      this._predSelf.errY = 0;
    }

    this._predSelf.x = simUnit.x;
    this._predSelf.y = simUnit.y;
    this._predSelf.vx = simUnit.vx;
    this._predSelf.vy = simUnit.vy;
    if (realTankCfg) {
      this._predSelf.hullAngle = simUnit.hullAngle;
      this._predSelf.trackOffsetL = simUnit.trackOffsetL;
      this._predSelf.trackOffsetR = simUnit.trackOffsetR;
    }

    if (Math.abs((selfEntity.oat || 0) - this._predSelf.outerArmorTime) > 0.3) {
      this._predSelf.outerArmorTime = selfEntity.oat || 0;
    }
  }

  _pushSnapshot(world, now = performance.now()) {
    if (!world) return;
    const simMs = Number(world.t || 0) * 1000;
    const lastEntry = this._snapshotBuffer.length > 0
      ? this._snapshotBuffer[this._snapshotBuffer.length - 1]
      : null;

    if (lastEntry && simMs < lastEntry.simMs && world.seq >= (lastEntry.world.seq || 0)) {
      return;
    }

    this.latestWorld = world;
    const sampleOffset = simMs - now;
    if (this._clockOffsetMs === null) {
      this._clockOffsetMs = sampleOffset;
      this._jitterMs = 10;
    } else {
      const dRecv = now - this._lastPacketRecvAt;
      const dSim = simMs - this._lastPacketSimMs;
      if (dRecv > 0 && dSim > 0 && dRecv < 1000) {
        const arrivalJitter = Math.abs(dRecv - dSim);
        this._jitterMs = this._jitterMs * 0.86 + Math.min(90, arrivalJitter) * 0.14;
        const clampedInterval = Math.max(25, Math.min(120, dSim));
        this._snapIntervalMs = this._snapIntervalMs * 0.85 + clampedInterval * 0.15;
      }
      const diff = sampleOffset - this._clockOffsetMs;
      if (Math.abs(diff) > 600) {
        this._clockOffsetMs = sampleOffset;
      } else {
        const alpha = Math.abs(diff) > 100 ? 0.22 : 0.10;
        this._clockOffsetMs += diff * alpha;
      }
    }

    this._lastPacketRecvAt = now;
    this._lastPacketSimMs = simMs;

    this._snapshotBuffer.push({
      recvAt: now,
      simMs,
      world
    });
    if (this._snapshotBuffer.length > MAX_SNAPSHOT_BUFFER) {
      this._snapshotBuffer.shift();
    }

    this._worldVersion++;
    this._reconcilePrediction(world, this.selfState);
  }

  _consumeEvents(events) {
    if (!Array.isArray(events) || events.length === 0) return;
    for (let i = 0; i < events.length; i++) {
      const ev = events[i];
      if (ev && ev.kind === 'particles') {
        this.spawnParticlesFromEvent(ev);
      }
    }
  }

  setMobileMode(isMobile) {
    this.isMobile = Boolean(isMobile);
  }

  spawnParticlesFromEvent(ev) {
    const rawCount = Math.min(24, Math.max(1, Number(ev.count) || 6));
    const count = this.isMobile ? Math.max(1, Math.round(rawCount * 0.6)) : rawCount;
    const maxParticles = this.isMobile ? 160 : MAX_LOCAL_PARTICLES;
    const roomLeft = maxParticles - this.particles.length;
    const spawnCount = Math.min(count, Math.max(0, roomLeft));
    for (let i = 0; i < spawnCount; i++) {
      this.particles.push(new Particle(ev.x || 0, ev.y || 0, ev.color || '#ffffff'));
    }
  }

  updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.update(dt);
      if (p.lifetime <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  getInterpolatedWorld(now = performance.now()) {
    const len = this._snapshotBuffer.length;
    if (len === 0) return this.latestWorld;

    if (
      this._cachedRenderedWorld &&
      this._cachedRenderedRev === this._worldVersion &&
      Math.abs(now - this._cachedRenderedAt) < 0.8
    ) {
      return this._cachedRenderedWorld;
    }

    const baseDelay = Math.max(46, (this._snapIntervalMs || 50) * 1.12);
    const interpDelay = Math.max(
      MIN_INTERP_DELAY_MS,
      Math.min(MAX_INTERP_DELAY_MS, baseDelay + this._jitterMs * 1.35)
    );
    const newest = this._snapshotBuffer[len - 1];
    const oldest = this._snapshotBuffer[0];
    const offset = this._clockOffsetMs ?? (newest.simMs - newest.recvAt);
    const targetRenderSimMs = now + offset - interpDelay;

    if (this._renderSimMs === null) {
      this._renderSimMs = len >= 2 ? Math.max(oldest.simMs, newest.simMs - interpDelay) : newest.simMs;
      this._lastVisualFrameAt = now;
    } else {
      const rawDtMs = Math.max(0, now - this._lastVisualFrameAt);
      this._lastVisualFrameAt = now;
      if (rawDtMs > 350) {
        this._renderSimMs = Math.max(oldest.simMs, targetRenderSimMs);
      } else {
        const frameDtMs = Math.min(80, rawDtMs);
        if (frameDtMs > 0) {
          const drift = targetRenderSimMs - this._renderSimMs;
          if (Math.abs(drift) > 350) {
            this._renderSimMs = targetRenderSimMs;
          } else {
            const rate = Math.max(0.84, Math.min(1.22, 1.0 + drift / 220));
            this._renderSimMs += frameDtMs * rate;
          }
        }
      }
    }

    if (len >= 2 && this._renderSimMs < oldest.simMs) {
      this._renderSimMs = oldest.simMs;
    }

    const renderSimMs = this._renderSimMs;
    let out;

    if (len === 1 || renderSimMs >= newest.simMs) {
      const extrapSec = Math.min(
        MAX_EXTRAPOLATION_MS / 1000,
        Math.max(0, (renderSimMs - newest.simMs) / 1000)
      );
      out = extrapSec > 0.0005 ? extrapolateWorld(newest.world, extrapSec) : { ...newest.world };
    } else {
      let prev = oldest;
      let next = newest;
      for (let i = len - 2; i >= 0; i--) {
        if (this._snapshotBuffer[i].simMs <= renderSimMs) {
          prev = this._snapshotBuffer[i];
          next = this._snapshotBuffer[i + 1];
          break;
        }
      }

      const span = Math.max(1, next.simMs - prev.simMs);
      const spanSec = span / 1000;
      const t = Math.max(0, Math.min(1, (renderSimMs - prev.simMs) / span));
      const pw = prev.world;
      const nw = next.world;

      out = {
        ...nw,
        players: interpolatePositionList(pw.players, nw.players, t, {
          spanSec,
          lerpA: true,
          lerpOaa: true,
          lerpOat: true,
          lerpTurretPairs: true
        }),
        allies: interpolatePositionList(pw.allies, nw.allies, t, {
          spanSec,
          lerpA: true,
          lerpOaa: true,
          lerpOat: true,
          lerpTurretPairs: true
        }),
        shapes: interpolatePositionList(pw.shapes, nw.shapes, t, {
          spanSec,
          lerpA: true
        }),
        enemies: interpolatePositionList(pw.enemies, nw.enemies, t, {
          spanSec,
          lerpA: true,
          lerpOaa: true,
          lerpOat: true,
          lerpEnemyTurrets: true
        }),
        enemyBullets: interpolatePositionList(pw.enemyBullets, nw.enemyBullets, t, {
          spanSec,
          noBackProjectNew: true,
          lerpRa: true,
          lerpProjectile: true
        }),
        projectiles: interpolatePositionList(pw.projectiles, nw.projectiles, t, {
          spanSec,
          noBackProjectNew: true,
          lerpRa: true,
          lerpProjectile: true
        }),
        drones: interpolatePositionList(pw.drones, nw.drones, t, {
          spanSec,
          noBackProjectNew: true,
          lerpA: true,
          lerpDrone: true,
          lerpProjectile: true
        })
      };
    }

    if (this._predSelf && this._predSelf.initialized && Array.isArray(out.players)) {
      let idx = -1;
      for (let i = 0; i < out.players.length; i++) {
        if (out.players[i].id === this.selfId) {
          idx = i;
          break;
        }
      }
      if (idx !== -1) {
        const base = out.players[idx];
        if (!base.spec && !base.dy && !base.dn) {
          const ps = this._predSelf;
          // Keep visual lead tightly bounded relative to the interpolated world so
          // self-position stays aligned with bullets, teammates, enemies, and obstacles.
          let px = ps.x + ps.errX;
          let py = ps.y + ps.errY;
          const leadDx = px - base.x;
          const leadDy = py - base.y;
          const leadDist = Math.hypot(leadDx, leadDy);
          const maxVisualLead = Math.max(48, Math.min(110, (Math.hypot(base.vx || 0, base.vy || 0) * 0.14) + 28));
          if (leadDist > maxVisualLead && leadDist > 0.001) {
            const scale = maxVisualLead / leadDist;
            px = base.x + leadDx * scale;
            py = base.y + leadDy * scale;
          }
          out.players = out.players.slice();
          out.players[idx] = {
            ...base,
            x: px,
            y: py,
            vx: ps.vx,
            vy: ps.vy,
            a: ps.angle,
            ha: base.ha !== undefined ? ps.hullAngle : base.ha,
            tl: base.tl !== undefined ? ps.trackOffsetL : base.tl,
            tr: base.tr !== undefined ? ps.trackOffsetR : base.tr,
            oat: ps.outerArmorTime
          };
        }
      }
    }

    this._cachedRenderedWorld = out;
    this._cachedRenderedAt = now;
    this._cachedRenderedRev = this._worldVersion;
    return out;
  }

  _handleMessage(msg) {
    switch (msg.type) {
      case 'pong': {
        this._pingInFlightAt = 0;
        const sentAt = Number(msg.t);
        if (Number.isFinite(sentAt)) {
          const rtt = Math.max(0, Math.round(performance.now() - sentAt));
          this.pingMs = this.pingMs == null
            ? rtt
            : Math.round(this.pingMs * 0.4 + rtt * 0.6);
        }
        break;
      }
      case 'welcome':
        this.clientId = msg.clientId || null;
        if (!this.selfId && this.clientId) this.selfId = this.clientId;
        this.serverSupportsGradients = Boolean(msg.capabilities?.gradientProfiles);
        this._upgradePublicRooms(msg.rooms);
        this.onWelcome?.(msg);
        break;
      case 'room_list':
        this._upgradePublicRooms(msg.rooms);
        this.onRoomList?.(msg.rooms || []);
        break;
      case 'room_joined':
        this.selfId = msg.selfId || this.clientId;
        this._upgradeRoom(msg.room);
        this.room = msg.room || null;
        if (this.latestWorld || this._snapshotBuffer.length > 0) {
          this._reupgradeBufferedWorlds();
        }
        this.onRoomJoined?.(msg);
        break;
      case 'room_state':
        this._upgradeRoom(msg.room);
        this.room = msg.room || null;
        if (this.latestWorld || this._snapshotBuffer.length > 0) {
          this._reupgradeBufferedWorlds();
        }
        this.onRoomState?.(msg);
        break;
      case 'match_started':
        this.selfId = msg.selfId || this.selfId || this.clientId;
        this._upgradeRoom(msg.room);
        this.room = msg.room || this.room;
        this.hostUnlockedChassis = Array.isArray(msg.hostUnlockedChassis) ? msg.hostUnlockedChassis : ['basic'];
        this._upgradeSelfState(msg.self);
        this.selfState = msg.self || null;
        this._upgradeWorld(msg.world);
        this._resetClockAndPrediction();
        this._pushSnapshot(msg.world);
        this.sendPing();
        this.onMatchStarted?.(msg);
        break;
      case 'snapshot':
        this._upgradeSelfState(msg.self);
        this.selfState = msg.self || this.selfState;
        this._upgradeWorld(msg.world);
        this._upgradeEvents(msg.events);
        this._pushSnapshot(msg.world);
        this._consumeEvents(msg.events);
        this.onSnapshot?.(msg);
        break;
      case 'room_returned_staging':
        this._upgradeRoom(msg.room);
        this.room = msg.room || this.room;
        this.selfState = null;
        this.latestWorld = null;
        this.hostUnlockedChassis = null;
        this._resetClockAndPrediction();
        this.onRoomReturnedStaging?.(msg);
        break;
      case 'left_room':
        this.resetWorldState();
        this.onLeftRoom?.();
        break;
      case 'game_over':
        this._upgradeRoom(msg.room);
        this.room = msg.room || this.room;
        this._upgradeSelfState(msg.self);
        this.selfState = msg.self || this.selfState;
        if (msg.world) {
          this._upgradeWorld(msg.world);
          this._pushSnapshot(msg.world);
        }
        this._upgradeEvents(msg.events);
        this._consumeEvents(msg.events);
        this.onGameOver?.(msg);
        break;
      case 'error':
        this.onError?.(msg.message || 'Co-op error');
        break;
      default:
        break;
    }
  }

  requestRooms() {
    this._send({ type: 'list_rooms' });
  }

  createRoom({ name, maxPlayers, gameMode, visibility, allowAI, profile }) {
    this.setLocalProfile(profile);
    this._send({
      type: 'create_room',
      name,
      maxPlayers,
      gameMode,
      visibility,
      allowAI,
      profile
    });
  }

  joinRoom(code, profile) {
    this.setLocalProfile(profile);
    this._send({
      type: 'join_room',
      code,
      profile
    });
  }

  leaveRoom() {
    this._send({ type: 'leave_room' });
    this.resetWorldState();
  }

  setReady(ready) {
    this._send({ type: 'set_ready', ready: Boolean(ready) });
  }

  updateRoomSettings(settings) {
    this._send({ type: 'update_room_settings', ...settings });
  }

  updateProfile(profile) {
    this.setLocalProfile(profile);
    this._send({ type: 'update_profile', profile });
  }

  startMatch() {
    this._send({ type: 'start_match' });
  }

  returnToStaging() {
    this._send({ type: 'return_to_staging' });
  }

  sendInput(inputPayload) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    if ((this.ws.bufferedAmount || 0) > 8 * 1024 && !inputPayload?.dashPressed) {
      return;
    }
    this._send({ type: 'input', input: inputPayload });
  }

  sendViewHint(viewHint) {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
    if ((this.ws.bufferedAmount || 0) > 8 * 1024) return;
    this._send({ type: 'view', ...viewHint });
  }

  upgradeStat(statKey) {
    this._send({ type: 'upgrade_stat', statKey });
  }

  selectEvolution(chassisKey) {
    this._send({ type: 'select_evolution', chassisKey });
  }

  ignoreEvolution() {
    this._send({ type: 'ignore_evolution' });
  }

  cycleStance() {
    this._send({ type: 'cycle_stance' });
  }

  setAllyEvolutionOrder(allyId, chassisKey) {
    this._send({ type: 'set_ally_evolution', allyId, chassisKey });
  }

  selfDestruct() {
    this._send({ type: 'self_destruct' });
  }

  skipOverwatch() {
    this._send({ type: 'skip_overwatch' });
  }

  completeBriefing() {
    this._send({ type: 'complete_briefing' });
  }

  completeBossIntro(profile = 'ares') {
    this._send({ type: 'complete_boss_intro', profile });
  }

  sendChat(text) {
    return this._send({ type: 'chat', text });
  }

  sendAdminAction(action, payload = {}) {
    return this._send({ type: 'admin_action', action, ...payload });
  }
}
