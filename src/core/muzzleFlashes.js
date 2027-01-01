/**
 * Muzzle flash, spark, and cordite gunsmoke system for tanks in the
 * Otherworld evolution line (main cannons, muzzle-brake lateral vents,
 * bow auto cannons, coaxial MGs, rear turret MGs, and cupola pintle MGs).
 */

import { CONFIG } from './config.js';

export const OTHERWORLD_CHASSIS_SET = new Set([
  'vickers',
  'pz38t', 'panzer3', 'tiger', 'herrscher',
  'bt7', 't34', 'kv1', 'is2',
  'm3stuart', 'sherman', 'pershing', 't28',
  'hago', 'chiha', 'chinu', 'chiri',
  'crusader', 'cromwell', 'churchill', 'blackprince'
]);

const MUZZLE_BRAKE_MAIN_SET = new Set([
  'tiger', 'herrscher', 'pershing', 't28', 'is2', 'blackprince'
]);

const DEFAULT_MAX_FLASHES = 96;
const DEFAULT_MAX_SPARKS = 140;
const DEFAULT_MAX_SMOKE = 160;

const MOBILE_T0_CAPS = { flashes: 48, sparks: 56, smoke: 64 };
const MOBILE_T1_CAPS = { flashes: 36, sparks: 0, smoke: 32 };
const MOBILE_T2_CAPS = { flashes: 24, sparks: 0, smoke: 0 };

export function isOtherworldChassis(chassisKey) {
  if (typeof chassisKey !== 'string') return false;
  if (OTHERWORLD_CHASSIS_SET.has(chassisKey)) return true;
  return Boolean(CONFIG.CHASSIS?.[chassisKey]?.realTankPhysics);
}

export function classifyOtherworldTurret(turretIndex, turret) {
  if (turretIndex === 0) return 'cannon';
  const recoilAmt = turret?.barrelRecoilAmount || 0;
  const bulletSize = turret?.bulletSize || 0;
  if (recoilAmt >= 3.3 && bulletSize >= 0.70) return 'bowCannon';
  return 'mg';
}

export function resolveOtherworldTurretSpread(chassisKey, turretIndex, turretDef, fallbackSpread = 0) {
  if (!isOtherworldChassis(chassisKey)) return fallbackSpread;
  const tClass = classifyOtherworldTurret(turretIndex, turretDef);
  if (tClass === 'cannon') return fallbackSpread;
  const rawSpread = (typeof turretDef?.spread === 'number' && turretDef.spread > 0) ? turretDef.spread : 0.14;
  if (tClass === 'mg') {
    return Math.max(fallbackSpread, Math.max(0.24, rawSpread * 1.85));
  }
  return Math.max(fallbackSpread, Math.max(0.11, rawSpread * 1.45));
}

function computeMuzzleTip(unit, chassisCfg, turret, tState) {
  const basePlayerRadius = CONFIG.PLAYER?.radius || 25;
  const sizeScale = (unit && unit.radius) ? (unit.radius / basePlayerRadius) : 1.0;
  const angle = Number.isFinite(unit.angle) ? unit.angle : 0;
  const baseMountAngle = (turret.mountOnHull && Number.isFinite(unit.hullAngle))
    ? unit.hullAngle
    : angle;
  const mountAngle = baseMountAngle + (turret.angleOffset || 0);
  const fireAngle = (turret.isAutoTurret && tState && Number.isFinite(tState.worldAngle))
    ? tState.worldAngle
    : mountAngle;

  if (turret.isAutoTurret) {
    const mountXOff = (turret.xOffset || 0) * sizeScale;
    const mountYOff = (turret.yOffset || 0) * sizeScale;
    const mx = unit.x + Math.cos(mountAngle) * mountXOff - Math.sin(mountAngle) * mountYOff;
    const my = unit.y + Math.sin(mountAngle) * mountXOff + Math.cos(mountAngle) * mountYOff;
    const tipLen = ((turret.barrelXOffset || 0) + (turret.length || 0)) * sizeScale;
    const perpAngle = fireAngle + Math.PI / 2;
    const barrelYOff = (turret.barrelYOffset || 0) * sizeScale;
    return {
      x: mx + Math.cos(fireAngle) * tipLen + Math.cos(perpAngle) * barrelYOff,
      y: my + Math.sin(fireAngle) * tipLen + Math.sin(perpAngle) * barrelYOff,
      angle: fireAngle
    };
  }

  const perpAngle = fireAngle + Math.PI / 2;
  const rawYOff = turret.yOffset || 0;
  const pivotXOff = chassisCfg?.realTankPhysics?.gunPivotXOffset || 0;
  if (pivotXOff !== 0 && Number.isFinite(unit.hullAngle)) {
    const pivotX = unit.x + Math.cos(unit.hullAngle) * (pivotXOff * sizeScale);
    const pivotY = unit.y + Math.sin(unit.hullAngle) * (pivotXOff * sizeScale);
    const tipFromPivot = (((turret.xOffset || 0) + (turret.length || 0)) - pivotXOff) * sizeScale;
    return {
      x: pivotX + Math.cos(fireAngle) * tipFromPivot + Math.cos(perpAngle) * (rawYOff * sizeScale),
      y: pivotY + Math.sin(fireAngle) * tipFromPivot + Math.sin(perpAngle) * (rawYOff * sizeScale),
      angle: fireAngle
    };
  }

  const barrelTipLen = ((turret.xOffset || 0) + (turret.length || 0)) * sizeScale;
  return {
    x: unit.x + Math.cos(fireAngle) * barrelTipLen + Math.cos(perpAngle) * (rawYOff * sizeScale),
    y: unit.y + Math.sin(fireAngle) * barrelTipLen + Math.sin(perpAngle) * (rawYOff * sizeScale),
    angle: fireAngle
  };
}

export class MuzzleFlashSystem {
  constructor() {
    this.flashes = [];
    this.sparks = [];
    this.smoke = [];
    this.trackers = new Map();
    this.clockSec = 0;
    this.isMobile = false;
    this.mobileQualityTier = 0;
  }

  getCaps() {
    if (!this.isMobile) {
      return { flashes: DEFAULT_MAX_FLASHES, sparks: DEFAULT_MAX_SPARKS, smoke: DEFAULT_MAX_SMOKE };
    }
    if (this.mobileQualityTier >= 2) return MOBILE_T2_CAPS;
    if (this.mobileQualityTier === 1) return MOBILE_T1_CAPS;
    return MOBILE_T0_CAPS;
  }

  trimPools() {
    const caps = this.getCaps();
    if (this.flashes.length > caps.flashes) {
      this.flashes.splice(0, this.flashes.length - caps.flashes);
    }
    if (caps.sparks <= 0) {
      this.sparks.length = 0;
    } else if (this.sparks.length > caps.sparks) {
      this.sparks.splice(0, this.sparks.length - caps.sparks);
    }
    if (caps.smoke <= 0) {
      this.smoke.length = 0;
    } else if (this.smoke.length > caps.smoke) {
      this.smoke.splice(0, this.smoke.length - caps.smoke);
    }
  }

  setMobileMode(isMobile) {
    this.isMobile = Boolean(isMobile);
    if (!this.isMobile) {
      this.mobileQualityTier = 0;
    }
    this.trimPools();
  }

  setMobileQualityTier(tier) {
    this.mobileQualityTier = Math.max(0, Math.min(2, Math.round(Number(tier) || 0)));
    this.trimPools();
  }

  clear() {
    this.flashes.length = 0;
    this.sparks.length = 0;
    this.smoke.length = 0;
    this.trackers.clear();
    this.clockSec = 0;
  }

  update(dt) {
    if (!Number.isFinite(dt) || dt <= 0) return;
    this.clockSec += dt;

    let wf = 0;
    for (let i = 0; i < this.flashes.length; i++) {
      const f = this.flashes[i];
      f.age += dt;
      if (f.age >= f.life) continue;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      this.flashes[wf++] = f;
    }
    this.flashes.length = wf;

    let ws = 0;
    for (let i = 0; i < this.sparks.length; i++) {
      const sp = this.sparks[i];
      sp.age += dt;
      if (sp.age >= sp.life) continue;
      const drag = Math.exp(-sp.drag * dt);
      sp.vx *= drag;
      sp.vy *= drag;
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      this.sparks[ws++] = sp;
    }
    this.sparks.length = ws;

    let wm = 0;
    for (let i = 0; i < this.smoke.length; i++) {
      const sm = this.smoke[i];
      sm.age += dt;
      if (sm.age >= sm.life) continue;
      const drag = Math.exp(-sm.drag * dt);
      sm.vx *= drag;
      sm.vy *= drag;
      sm.x += sm.vx * dt;
      sm.y += sm.vy * dt;
      sm.radius += sm.growRate * dt;
      this.smoke[wm++] = sm;
    }
    this.smoke.length = wm;

    if (this.trackers.size > 32) {
      for (const [key, tr] of this.trackers) {
        if (this.clockSec - tr.lastSeen > 3.5) {
          this.trackers.delete(key);
        }
      }
    }
  }

  recordTank(key, unit, chassisKey, turretStates) {
    const chassisCfg = key ? CONFIG.CHASSIS?.[chassisKey] : null;
    const turrets = chassisCfg?.turrets;
    const hasCustomFlash = Array.isArray(turrets) && turrets.some(t => t?.muzzleFlash?.enabled);
    const isOwChassis = isOtherworldChassis(chassisKey);
    if (!key || !unit || (!isOwChassis && !hasCustomFlash)) {
      if (key && this.trackers.has(key)) this.trackers.delete(key);
      return;
    }
    if (unit.dead || unit.isDying || unit.isSpectating || unit.isSpawning) {
      this.trackers.delete(key);
      return;
    }
    const cloakAlpha = unit.cloakAlpha !== undefined ? unit.cloakAlpha : 1.0;
    if (cloakAlpha < 0.2) return;
    if (!Number.isFinite(unit.x) || !Number.isFinite(unit.y)) return;

    if (!Array.isArray(turrets) || turrets.length === 0) return;
    if (!Array.isArray(turretStates) || turretStates.length === 0) return;

    const now = this.clockSec;
    let tracker = this.trackers.get(key);
    if (!tracker || tracker.chassisKey !== chassisKey || tracker.slots.length !== turrets.length) {
      tracker = {
        chassisKey,
        lastSeen: now,
        slots: turrets.map((_, idx) => {
          const st = turretStates[idx];
          const hasSeq = Boolean(st && typeof st === 'object' && 'shotSeq' in st);
          const initRecoil = Array.isArray(st) ? (st[0] || 0) : (st?.recoilOffset || 0);
          return {
            seq: 0,
            recoil: hasSeq ? 0 : initRecoil,
            lastSmokeSec: -10
          };
        })
      };
      this.trackers.set(key, tracker);
    } else {
      tracker.lastSeen = now;
    }

    const r = Math.max(12, unit.radius || 25);
    const hasMuzzleBrake = MUZZLE_BRAKE_MAIN_SET.has(chassisKey);
    const vx = Number.isFinite(unit.vx) ? unit.vx : 0;
    const vy = Number.isFinite(unit.vy) ? unit.vy : 0;

    for (let i = 0; i < turrets.length && i < turretStates.length; i++) {
      const turret = turrets[i];
      if (!turret || turret.shootsBullet === false) continue;
      const rawState = turretStates[i];
      if (!rawState) continue;

      const slot = tracker.slots[i];
      let fired = false;
      let muzzleX = 0;
      let muzzleY = 0;
      let fireAngle = 0;

      if (typeof rawState === 'object' && !Array.isArray(rawState) && typeof rawState.shotSeq === 'number') {
        const currSeq = rawState.shotSeq;
        if (currSeq > slot.seq) {
          fired = true;
          if (Number.isFinite(rawState.lastShotX) && Number.isFinite(rawState.lastShotY) && Number.isFinite(rawState.lastShotAngle)) {
            muzzleX = rawState.lastShotX;
            muzzleY = rawState.lastShotY;
            fireAngle = rawState.lastShotAngle;
          } else {
            const tip = computeMuzzleTip(unit, chassisCfg, turret, rawState);
            muzzleX = tip.x;
            muzzleY = tip.y;
            fireAngle = tip.angle;
          }
        }
        slot.seq = currSeq;
        slot.recoil = rawState.recoilOffset || 0;
      } else {
        const currRecoil = Array.isArray(rawState) ? (rawState[0] || 0) : (rawState.recoilOffset || 0);
        const worldAngle = Array.isArray(rawState) ? rawState[1] : rawState.worldAngle;
        const triggerDelta = i === 0 ? 1.15 : 0.35;
        if (currRecoil > slot.recoil + triggerDelta) {
          fired = true;
          const tip = computeMuzzleTip(unit, chassisCfg, turret, { recoilOffset: currRecoil, worldAngle });
          muzzleX = tip.x;
          muzzleY = tip.y;
          fireAngle = tip.angle;
        }
        slot.recoil = currRecoil;
      }

      if (!fired) continue;

      const customMf = turret.muzzleFlash;
      if (customMf && typeof customMf === 'object') {
        if (customMf.enabled === false) continue;
      } else if (!isOwChassis) {
        continue;
      }

      const defaultKind = classifyOtherworldTurret(i, turret);
      const kind = (customMf && typeof customMf === 'object' && ['cannon', 'bowCannon', 'mg'].includes(customMf.kind))
        ? customMf.kind
        : defaultKind;
      const allowBrake = (customMf && typeof customMf === 'object' && customMf.muzzleBrake !== undefined)
        ? Boolean(customMf.muzzleBrake)
        : (kind === 'cannon' && hasMuzzleBrake);
      const allowSmoke = (kind !== 'mg') || (now - slot.lastSmokeSec >= 0.19);
      if (allowSmoke) slot.lastSmokeSec = now;

      this.spawnShotEffect({
        x: muzzleX,
        y: muzzleY,
        angle: fireAngle,
        unitVx: vx,
        unitVy: vy,
        kind,
        hasMuzzleBrake: allowBrake,
        bulletSize: turret.bulletSize || (kind === 'cannon' ? 0.72 : 0.52),
        radius: r,
        alpha: Math.min(1, Math.max(0.25, cloakAlpha)),
        allowSmoke
      });
    }
  }

  spawnShotEffect(opts) {
    const caps = this.getCaps();
    const {
      x,
      y,
      angle,
      unitVx = 0,
      unitVy = 0,
      kind = 'cannon',
      hasMuzzleBrake = false,
      bulletSize = 0.72,
      radius = 30,
      alpha = 1.0,
      allowSmoke = true
    } = opts;

    const rNorm = radius / 26;
    const isCannon = kind === 'cannon';
    const isBowCannon = kind === 'bowCannon';
    const scale = isCannon
      ? Math.max(0.78, Math.min(1.88, bulletSize * rNorm * 1.12))
      : (isBowCannon
        ? Math.max(0.58, Math.min(1.18, bulletSize * rNorm * 0.85))
        : Math.max(0.42, Math.min(0.98, bulletSize * rNorm * 0.78)));

    const velInherit = isCannon ? 0.52 : (isBowCannon ? 0.64 : 0.78);
    const angleJitter = isCannon ? (Math.random() - 0.5) * 0.05 : (Math.random() - 0.5) * 0.16;

    const flash = {
      x,
      y,
      vx: unitVx * velInherit,
      vy: unitVy * velInherit,
      angle: angle + angleJitter,
      kind,
      hasMuzzleBrake,
      scale,
      age: 0,
      life: isCannon ? (0.068 + Math.random() * 0.016) : (isBowCannon ? (0.048 + Math.random() * 0.012) : (0.034 + Math.random() * 0.010)),
      alpha,
      variant: Math.floor(Math.random() * 3),
      stretch: 0.94 + Math.random() * 0.24,
      spread: 0.92 + Math.random() * 0.24,
      skew: (Math.random() - 0.5) * 0.22
    };

    if (caps.flashes > 0) {
      if (this.flashes.length >= caps.flashes) this.flashes.shift();
      this.flashes.push(flash);
    }

    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);

    // Hot incandescent sparks
    if (caps.sparks > 0) {
      const sparkCount = isCannon
        ? (this.isMobile ? 2 : (3 + Math.floor(Math.random() * 3)))
        : (isBowCannon ? 2 : (Math.random() < 0.45 ? 1 : 0));

      for (let i = 0; i < sparkCount; i++) {
        const cone = isCannon ? 0.42 : 0.34;
        const sAngle = angle + (Math.random() - 0.5) * cone;
        const speed = (isCannon ? (220 + Math.random() * 210) : (160 + Math.random() * 140)) * Math.sqrt(scale);
        if (this.sparks.length >= caps.sparks) this.sparks.shift();
        this.sparks.push({
          x: x + cosA * (3 * scale),
          y: y + sinA * (3 * scale),
          vx: Math.cos(sAngle) * speed + unitVx * 0.35,
          vy: Math.sin(sAngle) * speed + unitVy * 0.35,
          drag: 7.5 + Math.random() * 3.5,
          length: (isCannon ? (5.5 + Math.random() * 5.5) : (3.5 + Math.random() * 3.2)) * Math.sqrt(scale),
          width: (isCannon ? 1.7 : 1.25) * Math.min(1.35, Math.sqrt(scale)),
          age: 0,
          life: isCannon ? (0.11 + Math.random() * 0.09) : (0.07 + Math.random() * 0.05),
          alpha
        });
      }
    }

    // Cordite gunsmoke puffs
    if (allowSmoke && caps.smoke > 0) {
      const pushSmoke = (sm) => {
        if (this.smoke.length >= caps.smoke) this.smoke.shift();
        this.smoke.push(sm);
      };

      if (isCannon) {
        const fwdCount = this.isMobile ? 1 : 2;
        for (let i = 0; i < fwdCount; i++) {
          const dir = angle + (Math.random() - 0.5) * 0.36;
          const speed = (70 + i * 44 + Math.random() * 32) * Math.sqrt(scale);
          const startR = (4.8 + i * 1.4 + Math.random() * 1.5) * scale;
          pushSmoke({
            x: x + cosA * (4 + i * 5) * scale,
            y: y + sinA * (4 + i * 5) * scale,
            vx: Math.cos(dir) * speed + unitVx * 0.25,
            vy: Math.sin(dir) * speed + unitVy * 0.25,
            drag: 4.8 + Math.random() * 1.2,
            radius: startR,
            growRate: startR * (2.2 + Math.random() * 0.6),
            age: 0,
            life: 0.34 + Math.random() * 0.18,
            shade: Math.round(188 + Math.random() * 24),
            alpha: (0.28 + Math.random() * 0.08) * alpha
          });
        }
        if (hasMuzzleBrake && !this.isMobile) {
          for (const side of [-1, 1]) {
            const sideDir = angle + side * (1.28 + (Math.random() - 0.5) * 0.14);
            const speed = (68 + Math.random() * 28) * Math.sqrt(scale);
            const startR = (3.8 + Math.random() * 1.1) * scale;
            pushSmoke({
              x: x - cosA * (2.6 * scale),
              y: y - sinA * (2.6 * scale),
              vx: Math.cos(sideDir) * speed + unitVx * 0.25,
              vy: Math.sin(sideDir) * speed + unitVy * 0.25,
              drag: 5.5,
              radius: startR,
              growRate: startR * 2.1,
              age: 0,
              life: 0.28 + Math.random() * 0.14,
              shade: Math.round(196 + Math.random() * 20),
              alpha: 0.24 * alpha
            });
          }
        }
      } else {
        const dir = angle + (Math.random() - 0.5) * 0.30;
        const speed = (isBowCannon ? 64 : 46) * Math.sqrt(scale);
        const startR = (isBowCannon ? 3.4 : 2.2) * scale;
        pushSmoke({
          x: x + cosA * (2.5 * scale),
          y: y + sinA * (2.5 * scale),
          vx: Math.cos(dir) * speed + unitVx * 0.25,
          vy: Math.sin(dir) * speed + unitVy * 0.25,
          drag: 5.2,
          radius: startR,
          growRate: startR * 1.9,
          age: 0,
          life: isBowCannon ? 0.24 : 0.19,
          shade: 204,
          alpha: (isBowCannon ? 0.22 : 0.14) * alpha
        });
      }
    }
  }

  draw(ctx, camBounds) {
    if (!ctx) return;
    const hasSmoke = this.smoke.length > 0;
    const hasFlashes = this.flashes.length > 0;
    const hasSparks = this.sparks.length > 0;
    if (!hasSmoke && !hasFlashes && !hasSparks) return;

    const minX = camBounds ? camBounds.minX - 90 : -Infinity;
    const maxX = camBounds ? camBounds.maxX + 90 : Infinity;
    const minY = camBounds ? camBounds.minY - 90 : -Infinity;
    const maxY = camBounds ? camBounds.maxY + 90 : Infinity;
    const lowEndMobile = this.isMobile && this.mobileQualityTier >= 2;

    ctx.save();

    // 1. Cordite gunsmoke behind the luminous muzzle flames
    if (hasSmoke) {
      for (let i = 0; i < this.smoke.length; i++) {
        const sm = this.smoke[i];
        if (sm.x < minX || sm.x > maxX || sm.y < minY || sm.y > maxY) continue;
        const t = sm.age / sm.life;
        if (t >= 1) continue;
        const fadeIn = t < 0.12 ? (t / 0.12) : 1;
        const fadeOut = Math.pow(1 - t, 1.45);
        const a = sm.alpha * fadeIn * fadeOut;
        if (a <= 0.008) continue;

        const c = sm.shade;
        ctx.fillStyle = `rgba(${c}, ${c + 2}, ${c + 5}, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sm.x, sm.y, sm.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 2. Crisp multi-layered muzzle flashes
    if (hasFlashes) {
      for (let i = 0; i < this.flashes.length; i++) {
        const f = this.flashes[i];
        if (f.x < minX || f.x > maxX || f.y < minY || f.y > maxY) continue;
        const t = f.age / f.life;
        if (t >= 1) continue;

        // Instant peak blink that cuts out cleanly
        const env = t < 0.16
          ? 1.0
          : Math.pow(1 - (t - 0.16) / 0.84, 2.0);
        const alpha = f.alpha * env;
        if (alpha <= 0.02) continue;

        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.rotate(f.angle);

        if (f.kind === 'cannon') {
          this.drawCannonFlash(ctx, f, t, alpha, lowEndMobile);
        } else if (f.kind === 'bowCannon') {
          this.drawBowCannonFlash(ctx, f, t, alpha, lowEndMobile);
        } else {
          this.drawMgFlash(ctx, f, t, alpha, lowEndMobile);
        }

        ctx.restore();
      }
    }

    // 3. Hot sparks darting out of the muzzle
    if (hasSparks) {
      ctx.lineCap = 'round';
      for (let i = 0; i < this.sparks.length; i++) {
        const sp = this.sparks[i];
        if (sp.x < minX || sp.x > maxX || sp.y < minY || sp.y > maxY) continue;
        const t = sp.age / sp.life;
        if (t >= 1) continue;
        const a = sp.alpha * Math.pow(1 - t, 1.2);
        if (a <= 0.02) continue;

        const spd = Math.hypot(sp.vx, sp.vy) || 1;
        const dx = (sp.vx / spd) * sp.length * (1 - t * 0.45);
        const dy = (sp.vy / spd) * sp.length * (1 - t * 0.45);

        const g = Math.round(238 - t * 118);
        const b = Math.round(176 * Math.max(0, 1 - t * 1.4));
        ctx.strokeStyle = `rgba(255, ${g}, ${b}, ${a.toFixed(3)})`;
        ctx.lineWidth = sp.width;
        ctx.beginPath();
        ctx.moveTo(sp.x, sp.y);
        ctx.lineTo(sp.x - dx, sp.y - dy);
        ctx.stroke();
      }
    }

    ctx.restore();
  }

  drawCannonFlash(ctx, f, t, alpha, lowEndMobile) {
    const s = f.scale;
    const grow = 0.78 + 0.42 * Math.sin(Math.min(1, t * 1.65) * Math.PI * 0.5);
    const len = 30.0 * s * f.stretch * grow;
    const wid = 13.4 * s * f.spread * (0.88 + 0.24 * (1 - t));
    const sk = f.skew * wid;

    // Bright additive ambient bloom around muzzle
    if (!lowEndMobile) {
      const prevComp = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';

      const glowR = len * 1.55;
      const glowX = len * 0.28;
      const grad = ctx.createRadialGradient(glowX, 0, glowR * 0.04, glowX, 0, glowR);
      grad.addColorStop(0, `rgba(255, 245, 195, ${(alpha * 0.78).toFixed(3)})`);
      grad.addColorStop(0.28, `rgba(255, 195, 75, ${(alpha * 0.52).toFixed(3)})`);
      grad.addColorStop(0.62, `rgba(255, 115, 22, ${(alpha * 0.24).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(255, 80, 0, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(glowX, 0, glowR, 0, Math.PI * 2);
      ctx.fill();

      if (f.hasMuzzleBrake) {
        const ventGlowR = 16 * s;
        for (const side of [-1, 1]) {
          const vg = ctx.createRadialGradient(-2.0 * s, side * 7.5 * s, 1, -2.0 * s, side * 7.5 * s, ventGlowR);
          vg.addColorStop(0, `rgba(255, 232, 145, ${(alpha * 0.58).toFixed(3)})`);
          vg.addColorStop(0.55, `rgba(255, 130, 30, ${(alpha * 0.22).toFixed(3)})`);
          vg.addColorStop(1, 'rgba(255, 90, 0, 0)');
          ctx.fillStyle = vg;
          ctx.beginPath();
          ctx.arc(-2.0 * s, side * 7.5 * s, ventGlowR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalCompositeOperation = prevComp;

      // Subtle expanding pressure ring
      if (t < 0.82) {
        const rt = t / 0.82;
        const ringR = (6.0 + 16.5 * rt) * s;
        ctx.strokeStyle = `rgba(255, 232, 168, ${(alpha * (1 - rt) * 0.42).toFixed(3)})`;
        ctx.lineWidth = Math.max(1.1, (2.4 - rt * 1.4) * s);
        ctx.beginPath();
        ctx.ellipse(len * 0.14 + rt * 6 * s, 0, ringR * 0.46, ringR * 0.88, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Muzzle-brake lateral vent jets (Eisenwolf, Herrscher, Grizzly, Ironclad, Kuznets, Galahad)
    if (f.hasMuzzleBrake) {
      const ventX = -2.4 * s;
      const ventLen = 16.8 * s * (0.88 + 0.26 * grow);
      const ventWid = 5.2 * s * (1 - t * 0.22);

      for (const side of [-1, 1]) {
        ctx.save();
        ctx.translate(ventX, side * 1.8 * s);
        ctx.rotate(side * 1.24);

        // Outer orange baffle jet
        ctx.fillStyle = `rgba(255, 118, 22, ${(alpha * 0.94).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(-1.2 * s, 0);
        ctx.quadraticCurveTo(ventLen * 0.38, -ventWid, ventLen, 0);
        ctx.quadraticCurveTo(ventLen * 0.38, ventWid, -1.2 * s, 0);
        ctx.closePath();
        ctx.fill();

        // Bright golden-white inner jet
        ctx.fillStyle = `rgba(255, 246, 178, ${(alpha * 0.98).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(ventLen * 0.32, -ventWid * 0.56, ventLen * 0.72, 0);
        ctx.quadraticCurveTo(ventLen * 0.32, ventWid * 0.56, 0, 0);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }
    }

    // Outer fiery orange 5-lobe blast plume
    ctx.fillStyle = `rgba(255, 116, 20, ${(alpha * 0.95).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(-1.8 * s, -wid * 0.18);
    ctx.lineTo(len * 0.14, -wid * 0.86 + sk * 0.25);
    ctx.lineTo(len * 0.30, -wid * 0.44);
    ctx.lineTo(len * 0.62, -wid * 0.66 + sk * 0.35);
    ctx.lineTo(len * 0.56, -wid * 0.24);
    ctx.lineTo(len, sk * 0.15);
    ctx.lineTo(len * 0.56, wid * 0.24);
    ctx.lineTo(len * 0.64, wid * 0.64 + sk * 0.35);
    ctx.lineTo(len * 0.30, wid * 0.44);
    ctx.lineTo(len * 0.14, wid * 0.84 + sk * 0.25);
    ctx.lineTo(-1.8 * s, wid * 0.18);
    ctx.closePath();
    ctx.fill();

    // Mid bright golden flame
    ctx.fillStyle = `rgba(255, 224, 84, ${(alpha * 0.98).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(-1.0 * s, -wid * 0.14);
    ctx.lineTo(len * 0.16, -wid * 0.54);
    ctx.lineTo(len * 0.36, -wid * 0.30);
    ctx.lineTo(len * 0.80, sk * 0.10);
    ctx.lineTo(len * 0.36, wid * 0.30);
    ctx.lineTo(len * 0.16, wid * 0.54);
    ctx.lineTo(-1.0 * s, wid * 0.14);
    ctx.closePath();
    ctx.fill();

    // White-hot incandescent muzzle core
    ctx.fillStyle = `rgba(255, 254, 240, ${Math.min(1, alpha * 1.15).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(len * 0.18, 0, len * 0.30, wid * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawBowCannonFlash(ctx, f, t, alpha, lowEndMobile) {
    const s = f.scale;
    const len = 20.5 * s * f.stretch * (0.88 + 0.24 * (1 - t));
    const wid = 8.4 * s * f.spread;

    if (!lowEndMobile) {
      const prevComp = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';
      const glowR = len * 1.38;
      const grad = ctx.createRadialGradient(len * 0.24, 0, glowR * 0.05, len * 0.24, 0, glowR);
      grad.addColorStop(0, `rgba(255, 244, 188, ${(alpha * 0.72).toFixed(3)})`);
      grad.addColorStop(0.35, `rgba(255, 192, 68, ${(alpha * 0.42).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(255, 100, 15, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(len * 0.24, 0, glowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = prevComp;
    }

    // Crisp 3-prong autocannon flame
    ctx.fillStyle = `rgba(255, 128, 24, ${(alpha * 0.95).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(-1.0 * s, -wid * 0.16);
    ctx.lineTo(len * 0.24, -wid * 0.80);
    ctx.lineTo(len * 0.42, -wid * 0.24);
    ctx.lineTo(len, 0);
    ctx.lineTo(len * 0.42, wid * 0.24);
    ctx.lineTo(len * 0.24, wid * 0.80);
    ctx.lineTo(-1.0 * s, wid * 0.16);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = `rgba(255, 234, 118, ${(alpha * 0.98).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(-0.5 * s, 0);
    ctx.lineTo(len * 0.26, -wid * 0.36);
    ctx.lineTo(len * 0.76, 0);
    ctx.lineTo(len * 0.26, wid * 0.36);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = `rgba(255, 254, 242, ${Math.min(1, alpha * 1.12).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(len * 0.16, 0, len * 0.26, wid * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  drawMgFlash(ctx, f, t, alpha, lowEndMobile) {
    const s = f.scale;
    const len = 15.8 * s * f.stretch * (0.92 + 0.18 * (1 - t));
    const wid = 6.2 * s * f.spread;

    if (!lowEndMobile) {
      const prevComp = ctx.globalCompositeOperation;
      ctx.globalCompositeOperation = 'lighter';
      const glowR = len * 1.32;
      const grad = ctx.createRadialGradient(len * 0.22, 0, glowR * 0.05, len * 0.22, 0, glowR);
      grad.addColorStop(0, `rgba(255, 246, 196, ${(alpha * 0.68).toFixed(3)})`);
      grad.addColorStop(0.36, `rgba(255, 198, 76, ${(alpha * 0.38).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(255, 118, 18, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(len * 0.22, 0, glowR, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = prevComp;
    }

    // Randomized 3-variant MG silhouette so rapid bursts look crisp and alive
    ctx.fillStyle = `rgba(255, 142, 28, ${(alpha * 0.95).toFixed(3)})`;
    ctx.beginPath();
    if (f.variant === 0) {
      // 3-prong sharp starburst
      ctx.moveTo(-0.8 * s, -wid * 0.14);
      ctx.lineTo(len * 0.22, -wid * 0.88);
      ctx.lineTo(len * 0.38, -wid * 0.20);
      ctx.lineTo(len, 0);
      ctx.lineTo(len * 0.38, wid * 0.20);
      ctx.lineTo(len * 0.22, wid * 0.88);
      ctx.lineTo(-0.8 * s, wid * 0.14);
    } else if (f.variant === 1) {
      // Narrow high-velocity flame needle with compact side ears
      ctx.moveTo(-0.8 * s, -wid * 0.12);
      ctx.lineTo(len * 0.14, -wid * 0.56);
      ctx.lineTo(len * 0.34, -wid * 0.18);
      ctx.lineTo(len * 1.12, 0);
      ctx.lineTo(len * 0.34, wid * 0.18);
      ctx.lineTo(len * 0.14, wid * 0.56);
      ctx.lineTo(-0.8 * s, wid * 0.12);
    } else {
      // Tight 4-point cross flash
      ctx.moveTo(-0.8 * s, 0);
      ctx.lineTo(len * 0.18, -wid * 0.96);
      ctx.lineTo(len * 0.34, -wid * 0.24);
      ctx.lineTo(len * 0.88, 0);
      ctx.lineTo(len * 0.34, wid * 0.24);
      ctx.lineTo(len * 0.18, wid * 0.96);
    }
    ctx.closePath();
    ctx.fill();

    // Bright yellow inner tongue
    ctx.fillStyle = `rgba(255, 240, 128, ${(alpha * 0.98).toFixed(3)})`;
    ctx.beginPath();
    ctx.moveTo(-0.4 * s, 0);
    ctx.lineTo(len * 0.24, -wid * 0.34);
    ctx.lineTo(len * 0.72, 0);
    ctx.lineTo(len * 0.24, wid * 0.34);
    ctx.closePath();
    ctx.fill();

    // White-hot barrel tip flash dot
    ctx.fillStyle = `rgba(255, 254, 244, ${Math.min(1, alpha * 1.12).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(len * 0.14, 0, len * 0.24, wid * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
