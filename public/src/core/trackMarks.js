/**
 * Movement-aligned tank track mark system.
 * Tracks follow each tank's actual travel direction (displacement vector),
 * completely independent of turret/barrel orientation, scale dynamically with
 * tank body size (from tiny Spawner minions up to colossal bosses), and fade
 * out smoothly over time.
 */

import { sampleTerrainSurfaceAt } from './terrainRenderer.js';

const DEFAULT_LIFETIME_SEC = 9.0;
const DEFAULT_FADE_WINDOW_SEC = 3.0;
const DEFAULT_MAX_NODES = 200;

function normalizeAngleDiff(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
}

function mixChannel(a, b, t) {
  return Math.round(a + (b - a) * t);
}

const WET_DRY_DISTANCE_PX = 260;

export class TankTrackSystem {
  constructor() {
    this.trails = new Map(); // entityKey -> trail object
    this._objKeys = new WeakMap();
    this._nextObjId = 1;
    this.clockSec = 0;
    this.isMobile = false;
    this.mobileQualityTier = 0;
  }

  setMobileMode(isMobile) {
    this.isMobile = Boolean(isMobile);
    if (!this.isMobile) {
      this.mobileQualityTier = 0;
    }
  }

  setMobileQualityTier(tier) {
    const nextTier = Math.max(0, Math.min(2, Math.round(Number(tier) || 0)));
    this.mobileQualityTier = nextTier;
    if (this.isMobile && nextTier >= 2) {
      for (const [key, trail] of this.trails.entries()) {
        if (!trail.isLocalPlayer && key !== 'local_player') {
          this.trails.delete(key);
        } else if (trail.nodes.length > 20) {
          trail.nodes.splice(0, trail.nodes.length - 20);
        }
      }
    }
  }

  clear() {
    this.trails.clear();
    this.clockSec = 0;
  }

  getObjectKey(obj, prefix = 'obj_') {
    if (!obj || typeof obj !== 'object') return null;
    let key = this._objKeys.get(obj);
    if (!key) {
      key = `${prefix}${this._nextObjId++}`;
      this._objKeys.set(obj, key);
    }
    return key;
  }

  /**
   * Advances track timers and prunes expired nodes & inactive empty trails.
   * @param {number} dt
   */
  update(dt) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    this.clockSec += Math.min(0.1, dt);

    for (const [key, trail] of this.trails.entries()) {
      const nodes = trail.nodes;
      const cutoff = this.clockSec - trail.lifetime;
      let pruneCount = 0;
      while (pruneCount < nodes.length && nodes[pruneCount].t < cutoff) {
        pruneCount++;
      }
      if (pruneCount > 0) {
        nodes.splice(0, pruneCount);
      }
      if (!trail.seenThisFrame && nodes.length === 0) {
        this.trails.delete(key);
      }
      trail.seenThisFrame = false;
    }
  }

  /**
   * Records a tank or infantry unit's current position and emits movement-aligned
   * track marks or alternating footsteps. Turret/aim orientation is ignored;
   * only movement displacement (dx, dy) drives heading.
   *
   * @param {string} id
   * @param {{ x: number, y: number, radius?: number, isDying?: boolean, dead?: boolean, destroyed?: boolean, isSpectating?: boolean, isSpawning?: boolean, cloakAlpha?: number, dashTimer?: number }} entity
   * @param {{ kind?: 'tracks'|'footsteps', lifetime?: number, maxNodes?: number, strengthScale?: number }} [opts]
   */
  recordTank(id, entity, opts = null) {
    if (!id || !entity || !Number.isFinite(entity.x) || !Number.isFinite(entity.y)) return;

    const inactive = Boolean(
      entity.dead ||
      entity.destroyed ||
      entity.isDying ||
      entity.isSpectating ||
      entity.isSpawning
    );
    const cloakAlpha = entity.cloakAlpha !== undefined ? entity.cloakAlpha : 1.0;
    const isLocalPlayer = Boolean(opts?.isLocalPlayer || id === 'local_player');
    const mobileTier = this.isMobile ? this.mobileQualityTier : 0;
    if (this.isMobile && mobileTier >= 2 && !isLocalPlayer) {
      return;
    }

    const kind = opts?.kind === 'footsteps' ? 'footsteps' : 'tracks';
    if (this.isMobile && mobileTier >= 1 && kind === 'footsteps' && !isLocalPlayer) {
      return;
    }

    const rawLifetime = opts?.lifetime ?? DEFAULT_LIFETIME_SEC;
    const rawMaxNodes = opts?.maxNodes ?? DEFAULT_MAX_NODES;
    let lifetime = rawLifetime;
    let maxNodes = rawMaxNodes;
    if (this.isMobile) {
      if (mobileTier >= 2) {
        lifetime = Math.min(2.5, Math.max(1.5, rawLifetime * 0.35));
        maxNodes = Math.min(20, Math.max(10, Math.round(rawMaxNodes * 0.16)));
      } else if (mobileTier === 1) {
        lifetime = Math.max(2.0, rawLifetime * 0.45);
        maxNodes = Math.max(16, Math.round(rawMaxNodes * 0.30));
      } else {
        lifetime = Math.max(2.5, rawLifetime * 0.65);
        maxNodes = Math.max(24, Math.round(rawMaxNodes * 0.45));
      }
    }
    const strengthScale = opts?.strengthScale ?? 1.0;

    let trail = this.trails.get(id);
    if (!trail) {
      if (inactive) return;
      const initSurface = sampleTerrainSurfaceAt(entity.x, entity.y);
      trail = {
        kind,
        isLocalPlayer,
        nodes: [],
        lastX: entity.x,
        lastY: entity.y,
        lastAngle: null,
        hasContinuousAnchor: false,
        lugAccum: 0,
        stepSide: 1,
        wetness: initSurface === 'water' ? 1.0 : 0,
        lifetime,
        maxRadius: Math.max(7, Number(entity.radius) || 24),
        seenThisFrame: true
      };
      this.trails.set(id, trail);
      return;
    }
    trail.isLocalPlayer = isLocalPlayer;

    trail.seenThisFrame = true;
    trail.kind = kind;
    trail.lifetime = lifetime;

    if (inactive || cloakAlpha < 0.14) {
      trail.lastX = entity.x;
      trail.lastY = entity.y;
      trail.hasContinuousAnchor = false;
      trail.wetness = 0;
      return;
    }

    const radius = Math.max(7, Number(entity.radius) || 24);
    if (radius > trail.maxRadius) trail.maxRadius = radius;

    const dx = entity.x - trail.lastX;
    const dy = entity.y - trail.lastY;
    const dist = Math.hypot(dx, dy);
    const maxContinuousJump = Math.max(115, radius * 4.5);

    // Teleport / respawn jump: reset anchor without stretching a stray streak
    if (dist > maxContinuousJump) {
      trail.lastX = entity.x;
      trail.lastY = entity.y;
      trail.hasContinuousAnchor = false;
      return;
    }

    if (kind === 'footsteps') {
      const mobileStepMult = this.isMobile ? (mobileTier >= 2 ? 1.85 : (mobileTier === 1 ? 1.55 : 1.35)) : 1.0;
      const stepSpacing = Math.max(9.5, Math.min(28, radius * 1.42)) * mobileStepMult;
      if (dist < stepSpacing) return;

      const moveAngle = Math.atan2(dy, dx);
      const ux = dx / dist;
      const uy = dy / dist;
      const nx = -uy;
      const ny = ux;
      const footGauge = Math.max(2.6, Math.min(12, radius * 0.36));
      const bootLength = Math.max(4.6, Math.min(14, radius * 0.62));
      const bootWidth = Math.max(2.5, Math.min(8, radius * 0.32));
      const strength = Math.min(
        1.15,
        Math.max(0.18, cloakAlpha) *
        strengthScale *
        ((entity.dashTimer || 0) > 0 ? 1.15 : 1.0)
      );

      const anchorX = trail.lastX;
      const anchorY = trail.lastY;
      let walked = stepSpacing;
      let stamps = 0;
      while (walked <= dist + 0.01 && stamps < 3) {
        const stampX = anchorX + ux * walked;
        const stampY = anchorY + uy * walked;
        const stepSurface = sampleTerrainSurfaceAt(stampX, stampY);
        if (stepSurface === 'water') {
          trail.wetness = 1.0;
        } else if (trail.wetness > 0) {
          const dryDist = stepSurface === 'bank' ? WET_DRY_DISTANCE_PX * 1.4 : WET_DRY_DISTANCE_PX;
          trail.wetness = Math.max(0, trail.wetness - stepSpacing / dryDist);
        }
        const side = trail.stepSide;
        trail.stepSide = -side;

        trail.nodes.push({
          x: stampX + nx * footGauge * side,
          y: stampY + ny * footGauge * side,
          angle: moveAngle + side * 0.11,
          length: bootLength,
          width: bootWidth,
          surface: stepSurface,
          wetness: trail.wetness,
          strength,
          t: this.clockSec
        });

        trail.lastX = stampX;
        trail.lastY = stampY;
        walked += stepSpacing;
        stamps++;
      }

      if (stamps >= 3) {
        trail.lastX = entity.x;
        trail.lastY = entity.y;
      }

      if (trail.nodes.length > maxNodes) {
        trail.nodes.splice(0, trail.nodes.length - maxNodes);
      }
      trail.lastAngle = moveAngle;
      trail.hasContinuousAnchor = true;
      return;
    }

    // Scale step threshold, tread gauge, tread width, and lug spacing dynamically with tank size
    const mobileTrackMult = this.isMobile ? (mobileTier >= 2 ? 1.95 : (mobileTier === 1 ? 1.7 : 1.65)) : 1.0;
    const minStampDist = Math.max(3.6, Math.min(16, radius * 0.25)) * mobileTrackMult;
    if (dist < minStampDist) return;

    const moveAngle = Math.atan2(dy, dx);
    const useHullAngle = Boolean((entity.useHullTrackAngle || opts?.useHullAngle) && Number.isFinite(entity.hullAngle));
    const trackAngle = useHullAngle ? entity.hullAngle : moveAngle;
    const fx = Math.cos(trackAngle);
    const fy = Math.sin(trackAngle);
    const nx = -fy;
    const ny = fx;
    const halfGauge = radius * (opts?.halfGaugeScale ?? (useHullAngle ? 0.80 : 0.68));
    const trackWidth = Math.max(2.4, Math.min(38, radius * (opts?.trackWidthScale ?? (useHullAngle ? 0.31 : 0.24))));
    const rearOffset = radius * (opts?.rearOffsetScale ?? (useHullAngle ? 1.15 : 0.70));
    const frontOffset = radius * (opts?.frontOffsetScale ?? (useHullAngle ? 1.13 : 0.70));
    const lugSpacing = Math.max(6.5, Math.min(38, radius * 0.52));
    // Larger heavy tanks/bosses press slightly deeper into the ground than tiny minions
    const weightFactor = radius < 16 ? 0.82 : (radius > 55 ? 1.12 : (useHullAngle ? 1.1 : 1.0));
    const strength = Math.min(
      1.3,
      Math.max(0.18, cloakAlpha) *
      weightFactor *
      strengthScale *
      ((entity.dashTimer || 0) > 0 ? 1.18 : 1.0)
    );

    // Break ribbon on sharp turn/pivot or forward/reverse gear switch so rear-stamped tracks don't slash sideways
    let isNewSegment = !trail.hasContinuousAnchor;
    const moveDirSign = useHullAngle ? ((dx * fx + dy * fy) >= 0 ? 1 : -1) : 1;
    const maxTurnBeforeBreak = useHullAngle ? 0.65 : 1.15;
    if (!isNewSegment && trail.lastAngle !== null) {
      const turn = Math.abs(normalizeAngleDiff(trackAngle, trail.lastAngle));
      if (turn > maxTurnBeforeBreak || (useHullAngle && trail.lastMoveSign && trail.lastMoveSign !== moveDirSign)) {
        isNewSegment = true;
      }
    }
    trail.lastMoveSign = moveDirSign;

    const backDist = moveDirSign >= 0 ? rearOffset : -frontOffset;
    const stampX = entity.x - fx * backDist;
    const stampY = entity.y - fy * backDist;

    const surface = sampleTerrainSurfaceAt(stampX, stampY);
    // Check either tread side on desktop so tanks straddling a stream edge also pick up water;
    // on mobile use center check to cut per-step procedural terrain sampling by 3x.
    const inWater = this.isMobile
      ? (surface === 'water')
      : (
        surface === 'water' ||
        sampleTerrainSurfaceAt(stampX + nx * halfGauge * 0.8, stampY + ny * halfGauge * 0.8) === 'water' ||
        sampleTerrainSurfaceAt(stampX - nx * halfGauge * 0.8, stampY - ny * halfGauge * 0.8) === 'water'
      );
    if (inWater) {
      trail.wetness = 1.0;
    } else if (trail.wetness > 0) {
      const dryDist = surface === 'bank' ? WET_DRY_DISTANCE_PX * 1.4 : WET_DRY_DISTANCE_PX;
      trail.wetness = Math.max(0, trail.wetness - dist / dryDist);
    }
    const wetness = trail.wetness;

    if (isNewSegment) {
      const startX = trail.lastX - fx * backDist;
      const startY = trail.lastY - fy * backDist;
      trail.nodes.push({
        x: startX,
        y: startY,
        lx: startX + nx * halfGauge,
        ly: startY + ny * halfGauge,
        rx: startX - nx * halfGauge,
        ry: startY - ny * halfGauge,
        nx,
        ny,
        width: trackWidth,
        surface,
        wetness,
        strength,
        t: this.clockSec,
        isBreak: true,
        hasLug: false
      });
      trail.lugAccum = 0;
    }

    trail.lugAccum += dist;
    const hasLug = trail.lugAccum >= lugSpacing;
    if (hasLug) {
      trail.lugAccum %= lugSpacing;
    }

    // Smooth normal slightly on curved turns for clean continuous tread ribbons
    let drawNx = nx;
    let drawNy = ny;
    if (!isNewSegment && trail.lastAngle !== null) {
      const diff = normalizeAngleDiff(trackAngle, trail.lastAngle);
      const midAngle = trail.lastAngle + diff * 0.65;
      drawNx = -Math.sin(midAngle);
      drawNy = Math.cos(midAngle);
    }

    trail.nodes.push({
      x: stampX,
      y: stampY,
      lx: stampX + drawNx * halfGauge,
      ly: stampY + drawNy * halfGauge,
      rx: stampX - drawNx * halfGauge,
      ry: stampY - drawNy * halfGauge,
      nx: drawNx,
      ny: drawNy,
      width: trackWidth,
      surface,
      wetness,
      strength,
      t: this.clockSec,
      isBreak: false,
      hasLug
    });

    if (trail.nodes.length > maxNodes) {
      trail.nodes.splice(0, trail.nodes.length - maxNodes);
    }

    trail.lastX = entity.x;
    trail.lastY = entity.y;
    trail.lastAngle = trackAngle;
    trail.hasContinuousAnchor = true;
  }

  /**
   * Draws all active track marks and infantry footsteps in world space (below entities and shadows).
   * @param {CanvasRenderingContext2D} ctx
   * @param {'light'|'dark'} themeName
   * @param {{ minX: number, maxX: number, minY: number, maxY: number } | null} camBounds
   */
  draw(ctx, themeName = 'light', camBounds = null) {
    if (!ctx || this.trails.size === 0) return;

    const isDark = themeName === 'dark';
    const now = this.clockSec;
    const baseMinX = camBounds ? camBounds.minX : -Infinity;
    const baseMaxX = camBounds ? camBounds.maxX : Infinity;
    const baseMinY = camBounds ? camBounds.minY : -Infinity;
    const baseMaxY = camBounds ? camBounds.maxY : Infinity;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const onlyLocalPlayer = this.isMobile && this.mobileQualityTier >= 2;
    for (const [key, trail] of this.trails.entries()) {
      if (onlyLocalPlayer && !trail.isLocalPlayer && key !== 'local_player') continue;
      const nodes = trail.nodes;
      const len = nodes.length;
      if (len === 0) continue;

      const lifetime = trail.lifetime || DEFAULT_LIFETIME_SEC;
      const fadeWindow = Math.min(DEFAULT_FADE_WINDOW_SEC, lifetime * 0.42);
      const fadeStart = lifetime - fadeWindow;
      const pad = Math.max(60, trail.maxRadius * 1.4);
      const minX = baseMinX - pad;
      const maxX = baseMaxX + pad;
      const minY = baseMinY - pad;
      const maxY = baseMaxY + pad;

      if (trail.kind === 'footsteps') {
        for (let i = 0; i < len; i++) {
          const step = nodes[i];
          if (step.x < minX || step.x > maxX || step.y < minY || step.y > maxY) {
            continue;
          }
          const age = now - step.t;
          if (age >= lifetime) continue;

          let lifeAlpha = 1.0;
          if (age > fadeStart) {
            const u = 1 - (age - fadeStart) / fadeWindow;
            lifeAlpha = u * u * (3 - 2 * u);
          }
          if (lifeAlpha <= 0.01) continue;

          const stepAlpha = Math.min(0.62, lifeAlpha * step.strength * (isDark ? 0.56 : 0.52));
          let r, g, b;
          if (isDark) {
            if (step.surface === 'water') {
              r = 46; g = 114; b = 162;
            } else if (step.surface === 'bank') {
              r = 20; g = 17; b = 12;
            } else if (step.surface === 'dirt') {
              r = 22; g = 18; b = 12;
            } else {
              r = 12; g = 16; b = 11;
            }
          } else {
            if (step.surface === 'water') {
              r = 40; g = 108; b = 152;
            } else if (step.surface === 'bank') {
              r = 94; g = 72; b = 45;
            } else if (step.surface === 'dirt') {
              r = 104; g = 79; b = 49;
            } else if (step.surface === 'rim') {
              r = 90; g = 68; b = 42;
            } else {
              r = 78; g = 58; b = 36;
            }
          }

          const w = step.wetness || 0;
          if (w > 0.01 && step.surface !== 'water') {
            const wetR = isDark ? 44 : 46;
            const wetG = isDark ? 116 : 118;
            const wetB = isDark ? 174 : 178;
            r = mixChannel(r, wetR, w);
            g = mixChannel(g, wetG, w);
            b = mixChannel(b, wetB, w);
          }

          ctx.save();
          ctx.translate(step.x, step.y);
          ctx.rotate(step.angle);
          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${stepAlpha.toFixed(3)})`;
          ctx.beginPath();
          // Forefoot sole pad
          ctx.ellipse(
            step.length * 0.16,
            0,
            step.length * 0.30,
            step.width * 0.48,
            0,
            0,
            Math.PI * 2
          );
          // Heel pad slightly separated behind forefoot
          ctx.moveTo(-step.length * 0.24 + step.length * 0.18, 0);
          ctx.ellipse(
            -step.length * 0.24,
            0,
            step.length * 0.18,
            step.width * 0.40,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
          ctx.restore();
        }
        continue;
      }

      if (len < 2) continue;

      for (let i = 1; i < len; i++) {
        const curr = nodes[i];
        if (curr.isBreak) continue;
        const prev = nodes[i - 1];

        if (
          (curr.x < minX && prev.x < minX) ||
          (curr.x > maxX && prev.x > maxX) ||
          (curr.y < minY && prev.y < minY) ||
          (curr.y > maxY && prev.y > maxY)
        ) {
          continue;
        }

        const age = now - curr.t;
        if (age >= lifetime) continue;

        let lifeAlpha = 1.0;
        if (age > fadeStart) {
          const u = 1 - (age - fadeStart) / fadeWindow;
          lifeAlpha = u * u * (3 - 2 * u);
        }
        if (lifeAlpha <= 0.01) continue;

        const wet = curr.wetness || 0;
        const baseAlpha = Math.min(0.72, lifeAlpha * curr.strength * (isDark ? 0.54 : 0.52) * (1 + wet * 0.16));
        if (this.isMobile && baseAlpha < 0.04) continue;

        let r, g, b;
        if (isDark) {
          if (curr.surface === 'water') {
            r = 46; g = 114; b = 162;
          } else if (curr.surface === 'bank') {
            r = 22; g = 19; b = 14;
          } else if (curr.surface === 'dirt') {
            r = 26; g = 21; b = 15;
          } else {
            r = 16; g = 20; b = 15;
          }
        } else {
          if (curr.surface === 'water') {
            r = 40; g = 108; b = 152;
          } else if (curr.surface === 'bank') {
            r = 96; g = 74; b = 46;
          } else if (curr.surface === 'dirt') {
            r = 112; g = 86; b = 55;
          } else if (curr.surface === 'rim') {
            r = 98; g = 75; b = 47;
          } else {
            r = 86; g = 64; b = 40;
          }
        }

        if (wet > 0.01 && curr.surface !== 'water') {
          const wetR = isDark ? 44 : 46;
          const wetG = isDark ? 116 : 118;
          const wetB = isDark ? 174 : 178;
          r = mixChannel(r, wetR, wet);
          g = mixChannel(g, wetG, wet);
          b = mixChannel(b, wetB, wet);
        }

        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${baseAlpha.toFixed(3)})`;
        ctx.lineWidth = curr.width;
        ctx.beginPath();
        ctx.moveTo(prev.lx, prev.ly);
        ctx.lineTo(curr.lx, curr.ly);
        ctx.moveTo(prev.rx, prev.ry);
        ctx.lineTo(curr.rx, curr.ry);
        ctx.stroke();

        if (curr.hasLug && !this.isMobile) {
          const lugHalf = curr.width * 0.48;
          const lugAlpha = Math.min(0.48, baseAlpha * 0.62);
          let lr = isDark ? 8 : 54;
          let lg = isDark ? 10 : 38;
          let lb = isDark ? 8 : 22;
          if (wet > 0.01) {
            lr = mixChannel(lr, isDark ? 28 : 30, wet);
            lg = mixChannel(lg, isDark ? 78 : 82, wet);
            lb = mixChannel(lb, isDark ? 124 : 132, wet);
          }
          ctx.strokeStyle = `rgba(${lr}, ${lg}, ${lb}, ${lugAlpha.toFixed(3)})`;
          ctx.lineWidth = Math.max(1.2, curr.width * 0.28);
          ctx.beginPath();
          ctx.moveTo(curr.lx - curr.nx * lugHalf, curr.ly - curr.ny * lugHalf);
          ctx.lineTo(curr.lx + curr.nx * lugHalf, curr.ly + curr.ny * lugHalf);
          ctx.moveTo(curr.rx - curr.nx * lugHalf, curr.ry - curr.ny * lugHalf);
          ctx.lineTo(curr.rx + curr.nx * lugHalf, curr.ry + curr.ny * lugHalf);
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }
}
