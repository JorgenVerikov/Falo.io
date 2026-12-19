/**
 * Lightweight ambient exhaust smoke system for tracked tanks with twin rear
 * exhaust pipes. Emits gentle, intermittent pale puffs while idling and
 * denser, slightly darker plumes while moving.
 */

const DEFAULT_MAX_PUFFS = 220;
const MOBILE_MAX_PUFFS = 56;
const MOBILE_TIER1_MAX_PUFFS = 28;

export class ExhaustSmokeSystem {
  constructor() {
    this.puffs = [];
    this.emitters = new Map(); // entityKey -> { timer, lastX, lastY, pipeIdx }
    this.clockSec = 0;
    this.isMobile = false;
    this.mobileQualityTier = 0;
  }

  getMaxPuffs() {
    if (!this.isMobile) return DEFAULT_MAX_PUFFS;
    if (this.mobileQualityTier >= 2) return 0;
    return this.mobileQualityTier === 1 ? MOBILE_TIER1_MAX_PUFFS : MOBILE_MAX_PUFFS;
  }

  setMobileMode(isMobile) {
    this.isMobile = Boolean(isMobile);
    if (!this.isMobile) {
      this.mobileQualityTier = 0;
    }
    const maxPuffs = this.getMaxPuffs();
    if (maxPuffs <= 0) {
      this.puffs.length = 0;
      this.emitters.clear();
    } else if (this.puffs.length > maxPuffs) {
      this.puffs.splice(0, this.puffs.length - maxPuffs);
    }
  }

  setMobileQualityTier(tier) {
    const nextTier = Math.max(0, Math.min(2, Math.round(Number(tier) || 0)));
    this.mobileQualityTier = nextTier;
    const maxPuffs = this.getMaxPuffs();
    if (maxPuffs <= 0) {
      this.puffs.length = 0;
      this.emitters.clear();
    } else if (this.puffs.length > maxPuffs) {
      this.puffs.splice(0, this.puffs.length - maxPuffs);
    }
  }

  clear() {
    this.puffs.length = 0;
    this.emitters.clear();
    this.clockSec = 0;
  }

  update(dt) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    this.clockSec += dt;

    let write = 0;
    for (let i = 0; i < this.puffs.length; i++) {
      const p = this.puffs[i];
      p.age += dt;
      if (p.age >= p.life) continue;

      const drag = Math.exp(-p.drag * dt);
      p.vx *= drag;
      p.vy *= drag;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.radius += p.growRate * dt;
      this.puffs[write++] = p;
    }
    this.puffs.length = write;

    // Prune stale emitters that have not been sampled recently
    if (this.emitters.size > 24) {
      for (const [key, em] of this.emitters) {
        if (this.clockSec - em.lastSeen > 3.0) {
          this.emitters.delete(key);
        }
      }
    }
  }

  recordTank(key, unit, exhaustProfile, dt) {
    if (this.isMobile && this.mobileQualityTier >= 2) return;
    if (!key || !unit || !exhaustProfile || !Array.isArray(exhaustProfile.pipes) || exhaustProfile.pipes.length === 0) {
      return;
    }
    if (unit.dead || unit.isDying || unit.isSpectating || unit.isSpawning) {
      this.emitters.delete(key);
      return;
    }
    if ((unit.cloakAlpha !== undefined ? unit.cloakAlpha : 1.0) < 0.25) {
      return;
    }
    if (!Number.isFinite(unit.x) || !Number.isFinite(unit.y)) return;

    const now = this.clockSec;
    let em = this.emitters.get(key);
    if (!em) {
      em = {
        timer: Math.random() * 0.25,
        lastX: unit.x,
        lastY: unit.y,
        lastSeen: now,
        pipeIdx: 0
      };
      this.emitters.set(key, em);
    }

    const sampleDt = Math.max(0.001, dt > 0 ? dt : (now - em.lastSeen));
    em.lastSeen = now;

    // Derive movement speed from velocity if available, otherwise frame displacement
    let speed = 0;
    if (Number.isFinite(unit.vx) || Number.isFinite(unit.vy)) {
      speed = Math.hypot(unit.vx || 0, unit.vy || 0);
    }
    const disp = Math.hypot(unit.x - em.lastX, unit.y - em.lastY);
    if (disp < 220) {
      const dispSpeed = disp / sampleDt;
      if (dispSpeed > speed) speed = dispSpeed;
    }
    em.lastX = unit.x;
    em.lastY = unit.y;

    const movingFactor = Math.max(0, Math.min(1, (speed - 14) / 145));
    const isMoving = movingFactor > 0.08;
    const isDashing = (unit.dashTimer || 0) > 0;

    em.timer -= dt;
    if (em.timer > 0) return;

    const mobileScale = this.isMobile ? (this.mobileQualityTier === 1 ? 1.75 : 1.35) : 1.0;
    const baseInterval = isDashing
      ? 0.045
      : (isMoving
        ? 0.19 - movingFactor * 0.095
        : 0.44 + Math.random() * 0.26);
    em.timer = baseInterval * mobileScale;

    const hullAngle = Number.isFinite(unit.hullAngle) ? unit.hullAngle : (unit.angle || 0);
    const cosH = Math.cos(hullAngle);
    const sinH = Math.sin(hullAngle);
    const r = Math.max(10, unit.radius || 25);
    const pScale = exhaustProfile.puffScale || 1.0;
    const pipes = exhaustProfile.pipes;
    const count = (isMoving || isDashing) ? pipes.length : 1;

    for (let i = 0; i < count; i++) {
      const pipe = pipes[(em.pipeIdx + i) % pipes.length];
      const lx = pipe.x * r;
      const ly = pipe.y * r;
      const px = unit.x + lx * cosH - ly * sinH;
      const py = unit.y + lx * sinH + ly * cosH;

      const rearSpread = (Math.random() - 0.5) * 0.42;
      const dir = hullAngle + Math.PI + rearSpread;
      const ejectSpeed = (isDashing ? 70 : (isMoving ? 38 + movingFactor * 32 : 16 + Math.random() * 14)) * (r / 25);

      const startRadius = r * pScale * (isDashing ? 0.17 : (isMoving ? 0.125 + movingFactor * 0.045 : 0.095 + Math.random() * 0.025));
      const life = isDashing
        ? 0.68 + Math.random() * 0.25
        : (isMoving ? 0.62 + Math.random() * 0.30 : 0.78 + Math.random() * 0.38);
      const shade = isDashing
        ? Math.round(78 + Math.random() * 26)
        : (isMoving
          ? Math.round(118 - movingFactor * 26 + (Math.random() - 0.5) * 18)
          : Math.round(168 + (Math.random() - 0.5) * 20));
      const alpha = (isDashing
        ? 0.40 + Math.random() * 0.08
        : (isMoving ? 0.26 + movingFactor * 0.13 : 0.17 + Math.random() * 0.07))
        * (unit.cloakAlpha !== undefined ? Math.max(0.25, unit.cloakAlpha) : 1.0);

      this.spawnPuff({
        x: px + (Math.random() - 0.5) * r * 0.05,
        y: py + (Math.random() - 0.5) * r * 0.05,
        vx: Math.cos(dir) * ejectSpeed,
        vy: Math.sin(dir) * ejectSpeed - (isMoving ? 4 : 8),
        drag: isMoving ? 2.8 : 2.1,
        radius: startRadius,
        growRate: startRadius * (isMoving ? 1.85 : 1.35),
        age: 0,
        life,
        shade,
        alpha
      });
    }

    em.pipeIdx = (em.pipeIdx + count) % pipes.length;
  }

  spawnPuff(puff) {
    const maxPuffs = this.getMaxPuffs();
    if (maxPuffs <= 0) return;
    if (this.puffs.length >= maxPuffs) {
      this.puffs.shift();
    }
    this.puffs.push(puff);
  }

  draw(ctx, camBounds) {
    if (!ctx || this.puffs.length === 0) return;
    if (this.isMobile && this.mobileQualityTier >= 2) return;
    ctx.save();
    const minX = camBounds ? camBounds.minX - 60 : -Infinity;
    const maxX = camBounds ? camBounds.maxX + 60 : Infinity;
    const minY = camBounds ? camBounds.minY - 60 : -Infinity;
    const maxY = camBounds ? camBounds.maxY + 60 : Infinity;

    for (let i = 0; i < this.puffs.length; i++) {
      const p = this.puffs[i];
      if (p.x < minX || p.x > maxX || p.y < minY || p.y > maxY) continue;
      const t = p.age / p.life;
      if (t >= 1) continue;
      const fadeIn = t < 0.14 ? (t / 0.14) : 1;
      const fadeOut = Math.pow(1 - t, 1.35);
      const a = p.alpha * fadeIn * fadeOut;
      if (a <= 0.008) continue;

      const s = p.shade;
      ctx.fillStyle = `rgba(${s}, ${s + 2}, ${s + 6}, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
