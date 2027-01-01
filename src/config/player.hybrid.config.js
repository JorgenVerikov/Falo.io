/**
 * FALO SURVIVAL - HYBRID / COMBINATION TANK TABLE
 * Drop compact combination definitions here instead of writing full tank blocks by hand.
 * Every entry added here is automatically merged into CHASSIS_CONFIG, the Shop,
 * Evolution choices, and the Evolution Tree fallback layout.
 *
 * Example single entry:
 *   { name: 'Auto-Flank', parents: ['flank', 'autotank'], mode: 'a_plus_b_auto' },
 *
 * Example rear-thruster combo:
 *   { name: 'Tri-Pounder', parents: ['pounder', 'triangle'], mode: 'a_plus_b_rear' },
 *
 * Example matrix (builds whole columns at once):
 *   (base) => buildCombinerMatrix(base, {
 *     rows: ['twin', 'sniper', 'pounder'],
 *     cols: [{ key: 'autotank', prefix: 'Auto-', mode: 'a_plus_b_auto' }]
 *   })
 */

import { createBarrelTurret } from './weapons.config.js';

function makeThermalBullet(extra = {}) {
  return {
    damage: 0.6,
    penetration: 0.7,
    bulletSpeed: 1,
    bulletSize: 1,
    reload: 0.95,
    spread: 1,
    recoil: 0.2,
    knockback: 0.9,
    launchSpeed: 1,
    bulletsPerShot: 1,
    lifetime: 3,
    fireDelay: 0,
    bulletShape: 'circle',
    bulletSides: 0,
    bulletInnerRadius: 0.45,
    bulletAngleOffset: 0,
    bulletSpinSpeed: 0,
    ...extra
  };
}

function makeThermalWeapon(heatPerShot = 2.0, extra = {}) {
  return {
    type: 'THERMAL',
    heatPerShot,
    coolRate: 16,
    overheatLockoutTime: 2.0,
    ...extra
  };
}

function buildFissureTurrets() {
  const outer = (yOffset) => createBarrelTurret(
    { width: 20, length: 44, frontWidth: 20, angleOffset: 0, xOffset: 0, yOffset },
    makeThermalBullet({ damage: 0.5, penetration: 0.68, reload: 0.95, recoil: 0.16, fireDelay: 0.667 }),
    makeThermalWeapon(1.6)
  );
  const inner = (yOffset) => createBarrelTurret(
    { width: 12, length: 47, frontWidth: 12, angleOffset: 0, xOffset: 0, yOffset },
    makeThermalBullet({
      damage: 0.34,
      penetration: 0.72,
      bulletSpeed: 1.12,
      bulletSize: 0.62,
      reload: 0.9,
      recoil: 0.12,
      knockback: 0.75,
      fireDelay: 0.333
    }),
    makeThermalWeapon(1.2)
  );
  const center = createBarrelTurret(
    { width: 20, length: 50, frontWidth: 20, angleOffset: 0, xOffset: 0, yOffset: 0 },
    makeThermalBullet({ damage: 0.5, penetration: 0.68, reload: 0.95, recoil: 0.16, fireDelay: 0 }),
    makeThermalWeapon(1.6)
  );
  return [outer(-12), outer(12), inner(-11), inner(11), center];
}

function buildMiniletTurrets() {
  const stack = (yOffset, baseLen, baseDelay) => [0, 1, 2].map((step) =>
    createBarrelTurret(
      { width: 20, length: baseLen - step * 6, frontWidth: 20, angleOffset: 0, xOffset: 0, yOffset },
      makeThermalBullet({
        damage: 0.28,
        penetration: 0.58,
        bulletSpeed: 1.25,
        bulletSize: 0.9,
        reload: 0.82,
        spread: 0.6,
        recoil: 0.06,
        knockback: 0.65,
        fireDelay: Number(((baseDelay + step / 3) % 1).toFixed(3))
      }),
      makeThermalWeapon(0.9)
    )
  );
  return [...stack(-12, 44, 0.167), ...stack(12, 44, 0.167), ...stack(0, 52, 0)];
}

function buildNitwitTurrets() {
  const frontSide = (yOffset) => createBarrelTurret(
    { width: 20, length: 44, frontWidth: 20, angleOffset: 0, xOffset: 0, yOffset },
    makeThermalBullet({ damage: 0.6, penetration: 0.72, reload: 0.95, recoil: 0.25, knockback: 0.9, fireDelay: 0.5 }),
    makeThermalWeapon(2.8, { fireTrigger: 'secondary' })
  );
  const frontCenter = createBarrelTurret(
    { width: 20, length: 50, frontWidth: 20, angleOffset: 0, xOffset: 0, yOffset: 0 },
    makeThermalBullet({ damage: 0.6, penetration: 0.72, reload: 0.95, recoil: 0.25, knockback: 0.9, fireDelay: 0 }),
    makeThermalWeapon(2.8, { fireTrigger: 'secondary' })
  );
  const thrusters = [
    { angleOffset: 155, length: 37, fireDelay: 0 },
    { angleOffset: -155, length: 37, fireDelay: 0 },
    { angleOffset: 180, length: 43, fireDelay: 0.5 }
  ].map(({ angleOffset, length, fireDelay }) =>
    createBarrelTurret(
      { width: 20, length, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.2,
        penetration: 0.2,
        bulletSpeed: 1.0,
        bulletSize: 1.0,
        reload: 1.0,
        spread: 1.0,
        recoil: 0.72,
        knockback: 0.5,
        lifetime: 1.5,
        fireDelay
      }),
      makeThermalWeapon(0.75, { fireTrigger: 'primary' })
    )
  );
  return [frontSide(-12), frontSide(12), frontCenter, ...thrusters];
}

function buildWarkletTurrets() {
  const launcher = (yOffset, shaftLen, fireDelay) => [
    createBarrelTurret(
      {
        width: 20,
        length: shaftLen,
        frontWidth: 20,
        angleOffset: 0,
        xOffset: 0,
        yOffset,
        shootsBullet: false,
        playsRecoil: true,
        barrelRecoilAmount: 5,
        barrelRecoilDecay: 20
      },
      {
        damage: 1,
        penetration: 1,
        bulletSpeed: 1,
        bulletSize: 1,
        reload: 0.85,
        spread: 1,
        recoil: 0,
        knockback: 1,
        launchSpeed: 1,
        bulletsPerShot: 1,
        lifetime: 18,
        fireDelay
      }
    ),
    createBarrelTurret(
      {
        width: 20,
        length: 13,
        frontWidth: 34,
        angleOffset: 0,
        xOffset: shaftLen,
        yOffset,
        shootsBullet: true,
        playsRecoil: true,
        barrelRecoilAmount: 5,
        barrelRecoilDecay: 20
      },
      {
        damage: 0.95,
        penetration: 3.6,
        bulletSpeed: 2.1,
        bulletSize: 1.25,
        reload: 0.85,
        spread: 1.3,
        recoil: 0.22,
        knockback: 1.15,
        launchSpeed: 1,
        bulletsPerShot: 1,
        lifetime: 18,
        fireDelay,
        bulletShape: 'trap',
        bulletSides: 3,
        bulletInnerRadius: 0.4,
        bulletAngleOffset: 0
      },
      makeThermalWeapon(2.2, { isTrap: true })
    )
  ];
  return [
    ...launcher(-12, 28, 0.5),
    ...launcher(12, 28, 0.5),
    ...launcher(0, 34, 0)
  ];
}

function buildLasherTurrets() {
  const layout = [
    { yOffset: -19, width: 9.5, length: 35, fireDelay: 0.714 },
    { yOffset: 19, width: 9.5, length: 35, fireDelay: 0.857 },
    { yOffset: -13, width: 10, length: 40, fireDelay: 0.429 },
    { yOffset: 13, width: 10, length: 40, fireDelay: 0.571 },
    { yOffset: -6.5, width: 11, length: 45, fireDelay: 0.143 },
    { yOffset: 6.5, width: 11, length: 45, fireDelay: 0.286 },
    { yOffset: 0, width: 11, length: 50, fireDelay: 0 }
  ];
  return layout.map(({ yOffset, width, length, fireDelay }) =>
    createBarrelTurret(
      { width, length, frontWidth: width, angleOffset: 0, xOffset: 0, yOffset },
      makeThermalBullet({
        damage: 0.42,
        penetration: 0.56,
        bulletSpeed: 1.2,
        bulletSize: 0.85,
        reload: 0.88,
        spread: 1.35,
        recoil: 0.08,
        knockback: 0.55,
        fireDelay
      }),
      makeThermalWeapon(1.25)
    )
  );
}

function buildSlitShotTurrets() {
  const wings = [
    { angleOffset: -60, length: 38, fireDelay: 0.667 },
    { angleOffset: 60, length: 38, fireDelay: 0.667 },
    { angleOffset: -45, length: 41, fireDelay: 0.5 },
    { angleOffset: 45, length: 41, fireDelay: 0.5 },
    { angleOffset: -30, length: 44, fireDelay: 0.333 },
    { angleOffset: 30, length: 44, fireDelay: 0.333 },
    { angleOffset: -15, length: 47, fireDelay: 0.167 },
    { angleOffset: 15, length: 47, fireDelay: 0.167 }
  ].map(({ angleOffset, length, fireDelay }) =>
    createBarrelTurret(
      { width: 12, length, frontWidth: 12, angleOffset, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.36,
        penetration: 0.72,
        bulletSpeed: 1.12,
        bulletSize: 0.62,
        reload: 0.92,
        recoil: 0.06,
        knockback: 0.75,
        fireDelay
      }),
      makeThermalWeapon(1.0)
    )
  );
  const center = createBarrelTurret(
    { width: 20, length: 50, frontWidth: 20, angleOffset: 0, xOffset: 0, yOffset: 0 },
    makeThermalBullet({ damage: 0.65, penetration: 0.95, reload: 0.92, recoil: 0.12, knockback: 1.0, fireDelay: 0 }),
    makeThermalWeapon(1.4)
  );
  return [...wings, center];
}

function buildHackshotTurrets() {
  const outer = (angleOffset) => [0, 1].map((step) =>
    createBarrelTurret(
      { width: 20, length: 44 - step * 6, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.32,
        penetration: 0.6,
        bulletSpeed: 1.24,
        bulletSize: 0.88,
        reload: 0.82,
        spread: 0.75,
        recoil: 0.09,
        knockback: 0.6,
        fireDelay: step * 0.5
      }),
      makeThermalWeapon(0.85)
    )
  );
  const inner = (angleOffset) => [0, 1].map((step) =>
    createBarrelTurret(
      { width: 12, length: 47 - step * 6, frontWidth: 12, angleOffset, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.22,
        penetration: 0.58,
        bulletSpeed: 1.28,
        bulletSize: 0.6,
        reload: 0.82,
        spread: 0.75,
        recoil: 0.05,
        knockback: 0.5,
        fireDelay: Number(((0.25 + step * 0.5) % 1).toFixed(3))
      }),
      makeThermalWeapon(0.65)
    )
  );
  const center = [0, 1, 2].map((step) =>
    createBarrelTurret(
      { width: 22, length: 54 - step * 6, frontWidth: 22, angleOffset: 0, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.32,
        penetration: 0.6,
        bulletSpeed: 1.24,
        bulletSize: 0.88,
        reload: 0.82,
        spread: 0.75,
        recoil: 0.09,
        knockback: 0.6,
        fireDelay: Number((step / 3).toFixed(3))
      }),
      makeThermalWeapon(0.85)
    )
  );
  return [...outer(-30), ...outer(30), ...inner(-15), ...inner(15), ...center];
}

function buildDorkTurrets() {
  const frontOuter = (angleOffset) => createBarrelTurret(
    { width: 20, length: 44, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0 },
    makeThermalBullet({ damage: 0.62, penetration: 0.92, reload: 0.95, recoil: 0.4, knockback: 1.0, fireDelay: 0 }),
    makeThermalWeapon(1.9, { fireTrigger: 'secondary' })
  );
  const frontInner = (angleOffset) => createBarrelTurret(
    { width: 12, length: 47, frontWidth: 12, angleOffset, xOffset: 0, yOffset: 0 },
    makeThermalBullet({
      damage: 0.34,
      penetration: 0.72,
      bulletSpeed: 1.12,
      bulletSize: 0.62,
      reload: 0.9,
      recoil: 0.2,
      knockback: 0.75,
      fireDelay: 0
    }),
    makeThermalWeapon(1.3, { fireTrigger: 'secondary' })
  );
  const frontCenter = createBarrelTurret(
    { width: 20, length: 50, frontWidth: 20, angleOffset: 0, xOffset: 0, yOffset: 0 },
    makeThermalBullet({ damage: 0.62, penetration: 0.92, reload: 0.95, recoil: 0.4, knockback: 1.0, fireDelay: 0 }),
    makeThermalWeapon(1.9, { fireTrigger: 'secondary' })
  );
  const thrusters = [
    { angleOffset: 155, length: 37, fireDelay: 0 },
    { angleOffset: -155, length: 37, fireDelay: 0 },
    { angleOffset: 180, length: 43, fireDelay: 0.5 }
  ].map(({ angleOffset, length, fireDelay }) =>
    createBarrelTurret(
      { width: 20, length, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.2,
        penetration: 0.2,
        bulletSpeed: 1.0,
        bulletSize: 1.0,
        reload: 1.0,
        spread: 1.0,
        recoil: 0.65,
        knockback: 0.5,
        lifetime: 1.5,
        fireDelay
      }),
      makeThermalWeapon(0.75, { fireTrigger: 'primary' })
    )
  );
  return [frontOuter(-30), frontOuter(30), frontInner(-15), frontInner(15), frontCenter, ...thrusters];
}

function buildKrodTurrets() {
  const frontSide = (angleOffset) => createBarrelTurret(
    { width: 20, length: 44, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0 },
    makeThermalBullet({ damage: 0.65, penetration: 0.95, reload: 1.0, recoil: 0.45, knockback: 1.0, fireDelay: 0 }),
    makeThermalWeapon(1.8, { fireTrigger: 'secondary' })
  );
  const frontCenter = createBarrelTurret(
    { width: 20, length: 50, frontWidth: 20, angleOffset: 0, xOffset: 0, yOffset: 0 },
    makeThermalBullet({ damage: 0.65, penetration: 0.95, reload: 1.0, recoil: 0.45, knockback: 1.0, fireDelay: 0 }),
    makeThermalWeapon(1.8, { fireTrigger: 'secondary' })
  );
  const rearOuter = (angleOffset) => createBarrelTurret(
    { width: 20, length: 37, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0 },
    makeThermalBullet({
      damage: 0.2,
      penetration: 0.2,
      bulletSpeed: 1.0,
      bulletSize: 1.0,
      reload: 1.0,
      spread: 1.0,
      recoil: 0.42,
      knockback: 0.5,
      lifetime: 1.5,
      fireDelay: 0
    }),
    makeThermalWeapon(0.5, { fireTrigger: 'primary' })
  );
  const rearInner = (angleOffset) => createBarrelTurret(
    { width: 12, length: 40, frontWidth: 12, angleOffset, xOffset: 0, yOffset: 0 },
    makeThermalBullet({
      damage: 0.14,
      penetration: 0.2,
      bulletSpeed: 1.1,
      bulletSize: 0.62,
      reload: 1.0,
      spread: 1.0,
      recoil: 0.24,
      knockback: 0.4,
      lifetime: 1.5,
      fireDelay: 0
    }),
    makeThermalWeapon(0.4, { fireTrigger: 'primary' })
  );
  const rearCenter = createBarrelTurret(
    { width: 20, length: 43, frontWidth: 20, angleOffset: 180, xOffset: 0, yOffset: 0 },
    makeThermalBullet({
      damage: 0.2,
      penetration: 0.2,
      bulletSpeed: 1.0,
      bulletSize: 1.0,
      reload: 1.0,
      spread: 1.0,
      recoil: 0.42,
      knockback: 0.5,
      lifetime: 1.5,
      fireDelay: 0.5
    }),
    makeThermalWeapon(0.5, { fireTrigger: 'primary' })
  );
  return [
    frontSide(-25),
    frontSide(25),
    frontCenter,
    rearOuter(150),
    rearOuter(210),
    rearInner(165),
    rearInner(195),
    rearCenter
  ];
}

function buildSplinterShotTurrets() {
  const launcher = (angleOffset, width, frontWidth, shaftLen, mouthLen, stats, hps) => [
    createBarrelTurret(
      {
        width,
        length: shaftLen,
        frontWidth: width,
        angleOffset,
        xOffset: 0,
        yOffset: 0,
        shootsBullet: false,
        playsRecoil: true,
        barrelRecoilAmount: 5,
        barrelRecoilDecay: 20
      },
      {
        damage: 1,
        penetration: 1,
        bulletSpeed: 1,
        bulletSize: 1,
        reload: 0.78,
        spread: 1,
        recoil: 0,
        knockback: 1,
        launchSpeed: 1,
        bulletsPerShot: 1,
        lifetime: 15,
        fireDelay: 0
      }
    ),
    createBarrelTurret(
      {
        width,
        length: mouthLen,
        frontWidth,
        angleOffset,
        xOffset: shaftLen,
        yOffset: 0,
        shootsBullet: true,
        playsRecoil: true,
        barrelRecoilAmount: 5,
        barrelRecoilDecay: 20
      },
      {
        damage: stats.damage,
        penetration: stats.penetration,
        bulletSpeed: stats.bulletSpeed,
        bulletSize: stats.bulletSize,
        reload: stats.reload,
        spread: 1.5,
        recoil: stats.recoil,
        knockback: stats.knockback,
        launchSpeed: 1,
        bulletsPerShot: 1,
        lifetime: 15,
        fireDelay: 0,
        bulletShape: 'trap',
        bulletSides: 3,
        bulletInnerRadius: 0.4,
        bulletAngleOffset: 0
      },
      makeThermalWeapon(hps, { isTrap: true })
    )
  ];
  const wideStats = { damage: 0.94, penetration: 3.6, bulletSpeed: 2.1, bulletSize: 1.25, reload: 0.78, recoil: 0.22, knockback: 1.1 };
  const miniStats = { damage: 0.52, penetration: 2.1, bulletSpeed: 2.25, bulletSize: 0.85, reload: 0.78, recoil: 0.1, knockback: 0.7 };
  return [
    ...launcher(-30, 18, 31, 28, 12, wideStats, 1.9),
    ...launcher(30, 18, 31, 28, 12, wideStats, 1.9),
    ...launcher(-15, 11, 21, 32, 10, miniStats, 1.2),
    ...launcher(15, 11, 21, 32, 10, miniStats, 1.2),
    ...launcher(0, 18, 32, 34, 13, wideStats, 1.9)
  ];
}

function buildMegaAutoTurret() {
  return createBarrelTurret(
    {
      width: 20,
      length: 31,
      frontWidth: 20,
      angleOffset: 180,
      xOffset: 0,
      yOffset: 0,
      layer: 1,
      isAutoTurret: true,
      uncontrolled: true,
      mountRadius: 14
    },
    makeThermalBullet({
      damage: 0.88,
      penetration: 0.98,
      bulletSpeed: 1.08,
      bulletSize: 1.0,
      reload: 1.18,
      spread: 0.5,
      recoil: 0.14,
      knockback: 1.0,
      fireDelay: 0
    }),
    makeThermalWeapon(1.6, { autoFov: 360, autoRange: 840 })
  );
}

function buildTripleAutoTurrets() {
  return [0, 120, -120].map((angleOffset, idx) =>
    createBarrelTurret(
      {
        width: 15,
        length: 26,
        frontWidth: 15,
        angleOffset,
        xOffset: 13.5,
        yOffset: 0,
        layer: 1,
        isAutoTurret: true,
        uncontrolled: true,
        mountRadius: 11
      },
      makeThermalBullet({
        damage: 0.38,
        penetration: 0.72,
        bulletSpeed: 1.12,
        bulletSize: 0.78,
        reload: 0.94,
        spread: 0.5,
        recoil: 0.04,
        knockback: 0.68,
        fireDelay: idx * 0.33
      }),
      makeThermalWeapon(0.85, { autoFov: 360, autoRange: 800 })
    )
  );
}

function buildDonkeyTurrets() {
  const gunLayout = [
    { angleOffset: -25, width: 10, length: 24, yOffset: -19, fireDelay: 0.333 },
    { angleOffset: 25, width: 10, length: 24, yOffset: 19, fireDelay: 0.833 },
    { angleOffset: -25, width: 11, length: 33, yOffset: -9, fireDelay: 0.167 },
    { angleOffset: 25, width: 11, length: 33, yOffset: 9, fireDelay: 0.667 },
    { angleOffset: 0, width: 12, length: 36, yOffset: -9, fireDelay: 0 },
    { angleOffset: 0, width: 12, length: 36, yOffset: 9, fireDelay: 0.5 }
  ];
  const fronts = gunLayout.map(({ angleOffset, width, length, yOffset, fireDelay }) =>
    createBarrelTurret(
      { width, length, frontWidth: width, angleOffset, xOffset: 0, yOffset },
      makeThermalBullet({
        damage: 0.38,
        penetration: 0.48,
        bulletSpeed: 1.12,
        bulletSize: 0.8,
        reload: 0.88,
        spread: 1.8,
        recoil: 0.1,
        knockback: 0.55,
        fireDelay
      }),
      makeThermalWeapon(1.15, { fireTrigger: 'secondary' })
    )
  );
  const thrusters = [
    { angleOffset: 155, length: 37, fireDelay: 0 },
    { angleOffset: -155, length: 37, fireDelay: 0 },
    { angleOffset: 180, length: 43, fireDelay: 0.5 }
  ].map(({ angleOffset, length, fireDelay }) =>
    createBarrelTurret(
      { width: 20, length, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.2,
        penetration: 0.2,
        bulletSpeed: 1.0,
        bulletSize: 1.0,
        reload: 1.0,
        spread: 1.0,
        recoil: 0.65,
        knockback: 0.5,
        lifetime: 1.5,
        fireDelay
      }),
      makeThermalWeapon(0.75, { fireTrigger: 'primary' })
    )
  );
  return [...fronts, ...thrusters];
}

function buildDaggerTurrets() {
  const launcher = (angleOffset, width, frontWidth, shaftLen, mouthLen, yOffset, fireDelay) => [
    createBarrelTurret(
      {
        width,
        length: shaftLen,
        frontWidth: width,
        angleOffset,
        xOffset: 0,
        yOffset,
        shootsBullet: false,
        playsRecoil: true,
        barrelRecoilAmount: 5,
        barrelRecoilDecay: 20
      },
      {
        damage: 1,
        penetration: 1,
        bulletSpeed: 1,
        bulletSize: 1,
        reload: 1.15,
        spread: 1,
        recoil: 0,
        knockback: 1,
        launchSpeed: 1,
        bulletsPerShot: 1,
        lifetime: 14,
        fireDelay
      }
    ),
    createBarrelTurret(
      {
        width,
        length: mouthLen,
        frontWidth,
        angleOffset,
        xOffset: shaftLen,
        yOffset,
        shootsBullet: true,
        playsRecoil: true,
        barrelRecoilAmount: 5,
        barrelRecoilDecay: 20
      },
      {
        damage: 0.46,
        penetration: 1.85,
        bulletSpeed: 2.25,
        bulletSize: 0.84,
        reload: 1.15,
        spread: 1.4,
        recoil: 0.05,
        knockback: 0.65,
        launchSpeed: 1,
        bulletsPerShot: 1,
        lifetime: 14,
        fireDelay,
        bulletShape: 'trap',
        bulletSides: 3,
        bulletInnerRadius: 0.4,
        bulletAngleOffset: 0
      },
      makeThermalWeapon(1.0, { isTrap: true })
    )
  ];
  return [
    ...launcher(-25, 10, 18, 14, 10, -19, 0.333),
    ...launcher(25, 10, 18, 14, 10, 19, 0.833),
    ...launcher(-25, 11, 19, 23, 10, -9, 0.167),
    ...launcher(25, 11, 19, 23, 10, 9, 0.667),
    ...launcher(0, 12, 20, 26, 10, -9, 0),
    ...launcher(0, 12, 20, 26, 10, 9, 0.5)
  ];
}

function buildThumbtackTurrets() {
  const rotarySet = (angleOffset, length, baseDelay) => [0, 1, 2, 3].map((idx) =>
    createBarrelTurret(
      {
        width: 6,
        length,
        frontWidth: 6,
        angleOffset,
        xOffset: 0,
        yOffset: 0,
        bulletRadius: 3.18,
        layer: -1,
        rotaryIndex: idx
      },
      makeThermalBullet({
        damage: 0.22,
        penetration: 0.36,
        bulletSpeed: 1.48,
        bulletSize: 0.85,
        reload: 0.62,
        spread: 0.9,
        recoil: 0.03,
        knockback: 0.42,
        fireDelay: Number(((baseDelay + idx * 0.25) % 1).toFixed(3))
      }),
      makeThermalWeapon(0.75)
    )
  );
  const collar = (angleOffset, wBase, wFront, len, xOff, capW, capX) => [
    createBarrelTurret(
      {
        width: wBase,
        length: len,
        frontWidth: wFront,
        angleOffset,
        xOffset: xOff,
        yOffset: 0,
        layer: 0,
        shootsBullet: false,
        playsRecoil: false
      },
      { damage: 1, penetration: 1, bulletSpeed: 1, bulletSize: 1, reload: 1, spread: 1, recoil: 0, knockback: 1, launchSpeed: 1, bulletsPerShot: 1, lifetime: 3, fireDelay: 0 }
    ),
    createBarrelTurret(
      {
        width: capW,
        length: 5,
        frontWidth: capW,
        angleOffset,
        xOffset: capX,
        yOffset: 0,
        layer: 0,
        shootsBullet: false,
        playsRecoil: false
      },
      { damage: 1, penetration: 1, bulletSpeed: 1, bulletSize: 1, reload: 1, spread: 1, recoil: 0, knockback: 1, launchSpeed: 1, bulletsPerShot: 1, lifetime: 3, fireDelay: 0 }
    )
  ];
  return [
    ...rotarySet(-25, 45, 0.125),
    ...rotarySet(25, 45, 0.375),
    ...rotarySet(0, 51, 0),
    ...collar(-25, 24, 14, 19, 10, 18, 26),
    ...collar(25, 24, 14, 19, 10, 18, 26),
    ...collar(0, 28, 16, 21, 10, 20, 28)
  ];
}

function buildBentVolleyTurrets() {
  const layout = [
    { angleOffset: -25, length: 26, yOffset: -17, fireDelay: 0.333 },
    { angleOffset: 25, length: 26, yOffset: 17, fireDelay: 0.833 },
    { angleOffset: -25, length: 35, yOffset: -8.5, fireDelay: 0.167 },
    { angleOffset: 25, length: 35, yOffset: 8.5, fireDelay: 0.667 },
    { angleOffset: 0, length: 39, yOffset: -8.5, fireDelay: 0 },
    { angleOffset: 0, length: 39, yOffset: 8.5, fireDelay: 0.5 }
  ];
  return layout.map(({ angleOffset, length, yOffset, fireDelay }) =>
    createBarrelTurret(
      { width: 14, length, frontWidth: 14, angleOffset, xOffset: 0, yOffset },
      makeThermalBullet({
        damage: 0.52,
        penetration: 0.66,
        bulletSpeed: 1.08,
        bulletSize: 0.9,
        reload: 0.96,
        spread: 1.5,
        recoil: 0.12,
        knockback: 0.75,
        lifetime: 3.1,
        fireDelay
      }),
      makeThermalWeapon(1.65)
    )
  );
}

function buildBentCorvetteTurrets() {
  const spawners = [
    { angleOffset: -68.45, yOffset: 5.63, fireDelay: 0 },
    { angleOffset: 68.45, yOffset: -5.63, fireDelay: 0.5 }
  ].map(({ angleOffset, yOffset, fireDelay }) =>
    createBarrelTurret(
      {
        width: 16,
        length: 33.93,
        frontWidth: 13.09,
        angleOffset,
        xOffset: 0,
        yOffset,
        layer: -1,
        barrelRecoilAmount: 3.5,
        isAutoDrone: false
      },
      {
        damage: 0.16,
        penetration: 0.8,
        bulletSpeed: 1.45,
        bulletSize: 0.6,
        reload: 0.6,
        spread: 0.24,
        recoil: 0,
        knockback: 0.45,
        launchSpeed: 1,
        bulletsPerShot: 1,
        lifetime: 1.5,
        fireDelay
      },
      {
        type: 'DRONE_SPAWNER',
        maxDrones: 48,
        isAutoDrone: false,
        manualDroneSpawn: true,
        droneLifetimePenScale: 0.16
      }
    )
  );
  const outerAndInner = [
    { angleOffset: -25, yOffset: -19, width: 10, length: 24, fireDelay: 0.333 },
    { angleOffset: 25, yOffset: 19, width: 10, length: 24, fireDelay: 0.833 },
    { angleOffset: -25, yOffset: -9, width: 11, length: 33, fireDelay: 0.167 },
    { angleOffset: 25, yOffset: 9, width: 11, length: 33, fireDelay: 0.667 }
  ].map(({ angleOffset, yOffset, width, length, fireDelay }) =>
    createBarrelTurret(
      { width, length, frontWidth: width, angleOffset, xOffset: 0, yOffset, layer: -1 },
      makeThermalBullet({
        damage: 0.38,
        penetration: 0.48,
        bulletSpeed: 1.12,
        bulletSize: 0.8,
        reload: 0.88,
        spread: 1.8,
        recoil: 0.1,
        knockback: 0.55,
        lifetime: 3.0,
        fireDelay
      }),
      makeThermalWeapon(1.15, { coolRate: 16, overheatLockoutTime: 2.0 })
    )
  );
  const center = [
    { angleOffset: 0, yOffset: -9, width: 12, length: 36, fireDelay: 0 },
    { angleOffset: 0, yOffset: 9, width: 12, length: 36, fireDelay: 0.5 }
  ].map(({ angleOffset, yOffset, width, length, fireDelay }) =>
    createBarrelTurret(
      { width, length, frontWidth: width, angleOffset, xOffset: 0, yOffset, layer: 0 },
      makeThermalBullet({
        damage: 0.38,
        penetration: 0.48,
        bulletSpeed: 1.12,
        bulletSize: 0.8,
        reload: 0.88,
        spread: 1.8,
        recoil: 0.1,
        knockback: 0.55,
        lifetime: 3.0,
        fireDelay
      }),
      makeThermalWeapon(1.15, { coolRate: 16, overheatLockoutTime: 2.0 })
    )
  );
  return [...spawners, ...outerAndInner, ...center];
}

function buildBentBatteryTurrets() {
  const layout = [
    { angleOffset: -25, width: 10, length: 23, yOffset: -18, fireDelay: 0.571 },
    { angleOffset: 25, width: 10, length: 23, yOffset: 18, fireDelay: 0.714 },
    { angleOffset: -25, width: 11, length: 34, yOffset: -9, fireDelay: 0.286 },
    { angleOffset: 25, width: 11, length: 34, yOffset: 9, fireDelay: 0.429 },
    { angleOffset: 0, width: 11, length: 37, yOffset: -9, fireDelay: 0.143 },
    { angleOffset: 0, width: 11, length: 37, yOffset: 9, fireDelay: 0.857 },
    { angleOffset: 0, width: 11, length: 42, yOffset: 0, fireDelay: 0 }
  ];
  return layout.map(({ angleOffset, width, length, yOffset, fireDelay }) =>
    createBarrelTurret(
      { width, length, frontWidth: width, angleOffset, xOffset: 0, yOffset },
      makeThermalBullet({
        damage: 0.44,
        penetration: 0.58,
        bulletSpeed: 1.18,
        bulletSize: 0.85,
        reload: 0.88,
        spread: 1.5,
        recoil: 0.08,
        knockback: 0.55,
        fireDelay
      }),
      makeThermalWeapon(1.25)
    )
  );
}

function buildBentMinigunFrontTurrets(extraBullet = {}, hps = 0.9, weaponExtra = {}) {
  const side = (angleOffset) => [0, 1].map((step) =>
    createBarrelTurret(
      { width: 20, length: 44 - step * 6, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.34,
        penetration: 0.6,
        bulletSpeed: 1.24,
        bulletSize: 0.88,
        reload: 0.82,
        spread: 0.75,
        recoil: 0.11,
        knockback: 0.6,
        fireDelay: step * 0.5,
        ...extraBullet
      }),
      makeThermalWeapon(hps, weaponExtra)
    )
  );
  const center = [0, 1, 2].map((step) =>
    createBarrelTurret(
      { width: 22, length: 54 - step * 6, frontWidth: 22, angleOffset: 0, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.34,
        penetration: 0.6,
        bulletSpeed: 1.24,
        bulletSize: 0.88,
        reload: 0.82,
        spread: 0.75,
        recoil: 0.11,
        knockback: 0.6,
        fireDelay: Number((step / 3).toFixed(3)),
        ...extraBullet
      }),
      makeThermalWeapon(hps, weaponExtra)
    )
  );
  return [...side(-25), ...side(25), ...center];
}

function buildBesraTurrets() {
  const fronts = buildBentMinigunFrontTurrets({}, 0.9, { fireTrigger: 'secondary' });
  const thrusters = [
    { angleOffset: 155, length: 37, fireDelay: 0 },
    { angleOffset: -155, length: 37, fireDelay: 0 },
    { angleOffset: 180, length: 43, fireDelay: 0.5 }
  ].map(({ angleOffset, length, fireDelay }) =>
    createBarrelTurret(
      { width: 20, length, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.2,
        penetration: 0.2,
        bulletSpeed: 1.0,
        bulletSize: 1.0,
        reload: 1.0,
        spread: 1.0,
        recoil: 0.72,
        knockback: 0.5,
        lifetime: 1.5,
        fireDelay
      }),
      makeThermalWeapon(0.75, { fireTrigger: 'primary' })
    )
  );
  return [...fronts, ...thrusters];
}

function buildBentBarricadeTurrets() {
  const mouth = (angleOffset, width, frontWidth, length, xOffset, fireDelay) =>
    createBarrelTurret(
      {
        width,
        length,
        frontWidth,
        angleOffset,
        xOffset,
        yOffset: 0,
        shootsBullet: true,
        playsRecoil: true,
        barrelRecoilAmount: 5,
        barrelRecoilDecay: 22
      },
      makeThermalBullet({
        damage: 0.56,
        penetration: 2.55,
        bulletSpeed: 2.0,
        bulletSize: 1.2,
        reload: 0.84,
        spread: 1.25,
        recoil: 0.08,
        knockback: 0.9,
        lifetime: 12,
        fireDelay,
        bulletShape: 'trap',
        bulletSides: 3,
        bulletInnerRadius: 0.4,
        bulletAngleOffset: 0
      }),
      makeThermalWeapon(1.25, { isTrap: true, trapDrag: 2, barrelRecoilAmount: 5, barrelRecoilDecay: 22 })
    );
  const shaft = (angleOffset, width, length) =>
    createBarrelTurret(
      {
        width,
        length,
        frontWidth: width,
        angleOffset,
        xOffset: 0,
        yOffset: 0,
        shootsBullet: false,
        playsRecoil: false
      },
      { damage: 1, penetration: 1, bulletSpeed: 1, bulletSize: 1, reload: 1, spread: 1, recoil: 0, knockback: 1, launchSpeed: 1, bulletsPerShot: 1, lifetime: 12, fireDelay: 0 }
    );
  const side = (angleOffset) => [
    shaft(angleOffset, 18, 36),
    mouth(angleOffset, 18, 27, 9, 36, 0.25),
    mouth(angleOffset, 18, 25, 9, 28, 0.75)
  ];
  const center = [
    shaft(0, 20, 45),
    mouth(0, 20, 30, 10, 45, 0),
    mouth(0, 20, 29, 10, 37, 0.333),
    mouth(0, 20, 27, 9, 29, 0.667)
  ];
  return [...side(-25), ...side(25), ...center];
}

function buildBentStreamlinerTurrets() {
  const stats = (fireDelay) => makeThermalBullet({
    damage: 0.25,
    penetration: 0.46,
    bulletSpeed: 1.25,
    bulletSize: 0.82,
    reload: 0.72,
    spread: 0.55,
    recoil: 0.045,
    knockback: 0.5,
    fireDelay
  });
  const side = (angleOffset, delayOffset) => [0, 1, 2].map((step) =>
    createBarrelTurret(
      { width: 20, length: 46 - step * 6, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0 },
      stats(Number(((delayOffset + step / 3) % 1).toFixed(3))),
      makeThermalWeapon(0.75)
    )
  );
  const center = [0, 1, 2, 3, 4].map((step) =>
    createBarrelTurret(
      { width: 22, length: 58 - step * 6, frontWidth: 22, angleOffset: 0, xOffset: 0, yOffset: 0 },
      stats(Number((step * 0.2).toFixed(3))),
      makeThermalWeapon(0.75)
    )
  );
  return [...side(-25, 0.1), ...side(25, 0.2), ...center];
}

function buildBentSubverterTurrets() {
  const makeCannon = (angleOffset, width, length, fireDelay) =>
    createBarrelTurret(
      {
        width,
        length,
        frontWidth: width,
        angleOffset,
        xOffset: 0,
        yOffset: 0,
        barrelRecoilAmount: 8,
        barrelRecoilDecay: 15
      },
      makeThermalBullet({
        damage: 1.15,
        penetration: 1.28,
        bulletSpeed: 0.82,
        bulletSize: 0.92,
        reload: 2.65,
        spread: 0.48,
        recoil: 0.95,
        knockback: 1.25,
        lifetime: 3.8,
        fireDelay
      }),
      makeThermalWeapon(2.4, { barrelRecoilAmount: 8, barrelRecoilDecay: 15 })
    );
  const side = (angleOffset) => [
    makeCannon(angleOffset, 32, 44, 0.25),
    makeCannon(angleOffset, 32, 39, 0.75)
  ];
  const center = [
    makeCannon(0, 36, 52, 0),
    makeCannon(0, 36, 47, 0.333),
    makeCannon(0, 36, 42, 0.667)
  ];
  return [...side(-25), ...side(25), ...center];
}

function buildSizzlerTurrets(base) {
  const fronts = buildBentMinigunFrontTurrets(
    { damage: 0.31, penetration: 0.58, bulletSize: 0.86, recoil: 0.1 },
    0.88
  );
  const sideBarrels = fronts.slice(0, 4);
  const centerBarrels = fronts.slice(4);
  const spawnerPair = [
    { src: base.zipper.turrets[0], deg: -25, delay: 0, ticks: 0 },
    { src: base.zipper.turrets[1], deg: 25, delay: 0.5, ticks: 30 }
  ].map(({ src, deg, delay, ticks }) => ({
    ...src,
    width: 16,
    frontWidth: 9,
    length: 34,
    angleOffset: (deg * Math.PI) / 180,
    xOffset: 0,
    yOffset: 0,
    layer: 0,
    fireDelay: delay,
    fireDelayTicks: ticks,
    weapon: { ...src.weapon }
  }));
  return [...sideBarrels, ...spawnerPair, ...centerBarrels];
}

function buildBentWidgetTurrets() {
  const makeFlared = (angleOffset, width, frontWidth, length, fireDelay) =>
    createBarrelTurret(
      { width, length, frontWidth, angleOffset, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.34,
        penetration: 0.66,
        bulletSpeed: 1.15,
        bulletSize: 0.82,
        reload: 0.78,
        spread: 3.8,
        recoil: 0.11,
        knockback: 0.65,
        fireDelay
      }),
      makeThermalWeapon(1.1)
    );
  const side = (angleOffset) => [
    makeFlared(angleOffset, 18, 30, 43, 0.25),
    makeFlared(angleOffset, 18, 28, 38, 0.75)
  ];
  const center = [
    makeFlared(0, 20, 35, 51, 0),
    makeFlared(0, 20, 33.5, 46, 0.333),
    makeFlared(0, 20, 32, 41, 0.667)
  ];
  return [...side(-25), ...side(25), ...center];
}

function buildDefectTriFrontTurrets() {
  return [
    { angleOffset: -25, length: 44 },
    { angleOffset: 25, length: 44 },
    { angleOffset: 0, length: 50 }
  ].map(({ angleOffset, length }) =>
    createBarrelTurret(
      { width: 20, length, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.65,
        penetration: 0.95,
        bulletSpeed: 1.0,
        bulletSize: 1.0,
        reload: 1.0,
        spread: 1.0,
        recoil: 0.45,
        knockback: 1.0,
        fireDelay: 0
      }),
      makeThermalWeapon(1.8, { fireTrigger: 'secondary' })
    )
  );
}

function buildDefectTriRearTurrets() {
  return [
    { angleOffset: 155, length: 37, fireDelay: 0 },
    { angleOffset: -155, length: 37, fireDelay: 0 },
    { angleOffset: 180, length: 43, fireDelay: 0.5 }
  ].map(({ angleOffset, length, fireDelay }) =>
    createBarrelTurret(
      { width: 20, length, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.22,
        penetration: 0.22,
        bulletSpeed: 1.0,
        bulletSize: 1.0,
        reload: 1.0,
        spread: 1.0,
        recoil: 0.62,
        knockback: 0.5,
        lifetime: 1.5,
        fireDelay
      }),
      makeThermalWeapon(0.75, { fireTrigger: 'primary' })
    )
  );
}

function buildDefectWaarrkGroup(isRear = false) {
  const trigger = isRear ? 'primary' : 'secondary';
  const launchers = isRear
    ? [
        { angleOffset: 155, shaftLen: 21, mouthLen: 11, frontWidth: 31, fireDelay: 0 },
        { angleOffset: -155, shaftLen: 21, mouthLen: 11, frontWidth: 31, fireDelay: 0 },
        { angleOffset: 180, shaftLen: 27, mouthLen: 12, frontWidth: 32, fireDelay: 0.5 }
      ]
    : [
        { angleOffset: -25, shaftLen: 28, mouthLen: 12, frontWidth: 31, fireDelay: 0 },
        { angleOffset: 25, shaftLen: 28, mouthLen: 12, frontWidth: 31, fireDelay: 0 },
        { angleOffset: 0, shaftLen: 34, mouthLen: 13, frontWidth: 32, fireDelay: 0 }
      ];
  return launchers.flatMap(({ angleOffset, shaftLen, mouthLen, frontWidth, fireDelay }) => [
    createBarrelTurret(
      {
        width: 18,
        length: shaftLen,
        frontWidth: 18,
        angleOffset,
        xOffset: 0,
        yOffset: 0,
        shootsBullet: false,
        playsRecoil: true,
        barrelRecoilAmount: 5,
        barrelRecoilDecay: 20
      },
      {
        damage: 1,
        penetration: 1,
        bulletSpeed: 1,
        bulletSize: 1,
        reload: isRear ? 0.88 : 0.78,
        spread: 1,
        recoil: 0,
        knockback: 1,
        launchSpeed: 1,
        bulletsPerShot: 1,
        lifetime: isRear ? 8 : 15,
        fireDelay
      }
    ),
    createBarrelTurret(
      {
        width: 18,
        length: mouthLen,
        frontWidth,
        angleOffset,
        xOffset: shaftLen,
        yOffset: 0,
        shootsBullet: true,
        playsRecoil: true,
        barrelRecoilAmount: 5,
        barrelRecoilDecay: 20
      },
      makeThermalBullet({
        damage: isRear ? 0.42 : 0.92,
        penetration: isRear ? 2.1 : 3.6,
        bulletSpeed: isRear ? 1.9 : 2.1,
        bulletSize: isRear ? 1.15 : 1.28,
        reload: isRear ? 0.88 : 0.78,
        spread: isRear ? 1.35 : 1.5,
        recoil: isRear ? 0.65 : 0.25,
        knockback: isRear ? 0.75 : 1.15,
        lifetime: isRear ? 8 : 15,
        fireDelay,
        bulletShape: 'trap',
        bulletSides: 3,
        bulletInnerRadius: 0.4,
        bulletAngleOffset: 0
      }),
      makeThermalWeapon(isRear ? 0.85 : 1.8, { isTrap: true, fireTrigger: trigger })
    )
  ]);
}

function buildFaultTurrets() {
  return [...buildDefectWaarrkGroup(false), ...buildDefectTriRearTurrets()];
}

function buildMangleTurrets() {
  const sides = [90, -90].map((angleOffset) =>
    createBarrelTurret(
      { width: 20, length: 42, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.6,
        penetration: 1.0,
        bulletSpeed: 1.0,
        bulletSize: 1.0,
        reload: 1.15,
        spread: 1.0,
        recoil: 0.35,
        knockback: 0.9,
        fireDelay: 0.25
      }),
      makeThermalWeapon(1.1, { fireTrigger: 'secondary' })
    )
  );
  return [...sides, ...buildDefectTriFrontTurrets(), ...buildDefectTriRearTurrets()];
}

function buildLoonTurrets() {
  const rearPenta = [
    { angleOffset: 135, length: 31, fireDelay: 0.667 },
    { angleOffset: -135, length: 31, fireDelay: 0.667 },
    { angleOffset: 157.5, length: 37, fireDelay: 0.333 },
    { angleOffset: -157.5, length: 37, fireDelay: 0.333 },
    { angleOffset: 180, length: 43, fireDelay: 0 }
  ].map(({ angleOffset, length, fireDelay }) =>
    createBarrelTurret(
      { width: 20, length, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.16,
        penetration: 0.2,
        bulletSpeed: 1.0,
        bulletSize: 1.0,
        reload: 0.95,
        spread: 1.0,
        recoil: 0.42,
        knockback: 0.45,
        lifetime: 1.5,
        fireDelay
      }),
      makeThermalWeapon(0.55, { fireTrigger: 'primary' })
    )
  );
  return [...buildDefectTriFrontTurrets(), ...rearPenta];
}

function buildLapseTurrets() {
  const angledThrusters = [
    { angleOffset: 155, length: 37, fireDelay: 0 },
    { angleOffset: -155, length: 37, fireDelay: 0 }
  ].map(({ angleOffset, length, fireDelay }) =>
    createBarrelTurret(
      { width: 20, length, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.22,
        penetration: 0.22,
        bulletSpeed: 1.0,
        bulletSize: 1.0,
        reload: 1.0,
        spread: 1.0,
        recoil: 0.62,
        knockback: 0.5,
        lifetime: 1.5,
        fireDelay
      }),
      makeThermalWeapon(0.75, { fireTrigger: 'primary' })
    )
  );
  const rearTrap = [
    createBarrelTurret(
      {
        width: 18,
        length: 27,
        frontWidth: 18,
        angleOffset: 180,
        xOffset: 0,
        yOffset: 0,
        shootsBullet: false,
        playsRecoil: true,
        barrelRecoilAmount: 5,
        barrelRecoilDecay: 20
      },
      {
        damage: 1,
        penetration: 1,
        bulletSpeed: 1,
        bulletSize: 1,
        reload: 0.85,
        spread: 1,
        recoil: 0,
        knockback: 1,
        launchSpeed: 1,
        bulletsPerShot: 1,
        lifetime: 12,
        fireDelay: 0.5
      }
    ),
    createBarrelTurret(
      {
        width: 18,
        length: 12,
        frontWidth: 32,
        angleOffset: 180,
        xOffset: 27,
        yOffset: 0,
        shootsBullet: true,
        playsRecoil: true,
        barrelRecoilAmount: 5,
        barrelRecoilDecay: 20
      },
      makeThermalBullet({
        damage: 0.78,
        penetration: 3.1,
        bulletSpeed: 2.0,
        bulletSize: 1.22,
        reload: 0.85,
        spread: 1.35,
        recoil: 0.72,
        knockback: 0.9,
        lifetime: 12,
        fireDelay: 0.5,
        bulletShape: 'trap',
        bulletSides: 3,
        bulletInnerRadius: 0.4,
        bulletAngleOffset: 0
      }),
      makeThermalWeapon(1.35, { isTrap: true, fireTrigger: 'primary' })
    )
  ];
  return [...buildDefectTriFrontTurrets(), ...angledThrusters, ...rearTrap];
}

function buildKlutzTurrets(base) {
  const spawners = base.surfer.turrets.slice(0, 2).map((src) => ({
    ...src,
    weapon: { ...src.weapon }
  }));
  return [...spawners, ...buildDefectTriFrontTurrets(), ...buildDefectTriRearTurrets()];
}

function buildStrugglerTurrets() {
  const sideTraps = [90, -90].flatMap((angleOffset) => [
    createBarrelTurret(
      {
        width: 20,
        length: 30,
        frontWidth: 20,
        angleOffset,
        xOffset: 0,
        yOffset: 0,
        shootsBullet: false,
        playsRecoil: true,
        barrelRecoilAmount: 5,
        barrelRecoilDecay: 20
      },
      {
        damage: 1,
        penetration: 1,
        bulletSpeed: 1,
        bulletSize: 1,
        reload: 0.9,
        spread: 1,
        recoil: 0,
        knockback: 1,
        launchSpeed: 1,
        bulletsPerShot: 1,
        lifetime: 14,
        fireDelay: 0
      }
    ),
    createBarrelTurret(
      {
        width: 20,
        length: 14,
        frontWidth: 38,
        angleOffset,
        xOffset: 30,
        yOffset: 0,
        shootsBullet: true,
        playsRecoil: true,
        barrelRecoilAmount: 5,
        barrelRecoilDecay: 20
      },
      makeThermalBullet({
        damage: 0.95,
        penetration: 3.4,
        bulletSpeed: 2.0,
        bulletSize: 1.25,
        reload: 0.9,
        spread: 1.4,
        recoil: 0.15,
        knockback: 1.0,
        lifetime: 14,
        fireDelay: 0,
        bulletShape: 'trap',
        bulletSides: 3,
        bulletInnerRadius: 0.4,
        bulletAngleOffset: 0
      }),
      makeThermalWeapon(1.6, { isTrap: true, fireTrigger: 'secondary' })
    )
  ]);
  return [...sideTraps, ...buildDefectTriFrontTurrets(), ...buildDefectTriRearTurrets()];
}

function buildBrigTurrets() {
  const lanes = [
    { angleOffset: -25, innerLen: 47, shaftLen: 28, mouthLen: 12, frontWidth: 31, delay: 0.25 },
    { angleOffset: 25, innerLen: 47, shaftLen: 28, mouthLen: 12, frontWidth: 31, delay: 0.75 },
    { angleOffset: 0, innerLen: 53, shaftLen: 34, mouthLen: 13, frontWidth: 32, delay: 0 }
  ];
  return lanes.flatMap(({ angleOffset, innerLen, shaftLen, mouthLen, frontWidth, delay }) => [
    createBarrelTurret(
      { width: angleOffset === 0 ? 18 : 16, length: innerLen, frontWidth: angleOffset === 0 ? 18 : 16, angleOffset, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.28,
        penetration: 0.65,
        bulletSpeed: 1.12,
        bulletSize: 0.62,
        reload: 0.84,
        spread: 0.9,
        recoil: 0.08,
        knockback: 0.65,
        fireDelay: Number(((delay + 0.5) % 1).toFixed(3))
      }),
      makeThermalWeapon(1.1)
    ),
    createBarrelTurret(
      {
        width: 18,
        length: shaftLen,
        frontWidth: 18,
        angleOffset,
        xOffset: 0,
        yOffset: 0,
        shootsBullet: false,
        playsRecoil: true,
        barrelRecoilAmount: 5,
        barrelRecoilDecay: 20
      },
      { damage: 1, penetration: 1, bulletSpeed: 1, bulletSize: 1, reload: 0.88, spread: 1, recoil: 0, knockback: 1, launchSpeed: 1, bulletsPerShot: 1, lifetime: 16, fireDelay: delay }
    ),
    createBarrelTurret(
      {
        width: 18,
        length: mouthLen,
        frontWidth,
        angleOffset,
        xOffset: shaftLen,
        yOffset: 0,
        shootsBullet: true,
        playsRecoil: true,
        barrelRecoilAmount: 5,
        barrelRecoilDecay: 20
      },
      makeThermalBullet({
        damage: 0.82,
        penetration: 3.1,
        bulletSpeed: 2.05,
        bulletSize: 1.24,
        reload: 0.88,
        spread: 1.4,
        recoil: 0.14,
        knockback: 1.0,
        lifetime: 16,
        fireDelay: delay,
        bulletShape: 'trap',
        bulletSides: 3,
        bulletInnerRadius: 0.4,
        bulletAngleOffset: 0
      }),
      makeThermalWeapon(1.35, { isTrap: true })
    )
  ]);
}

function buildYardTurrets() {
  const mechTrapAutoTurret = {
    isAutoTurret: true,
    uncontrolled: true,
    hideMount: false,
    layer: 1,
    mountRadiusScale: 0.36,
    widthScale: 0.42,
    frontWidthScale: 0.42,
    lengthScale: 0.88,
    angleOffset: 0,
    recoilDistance: 2.6,
    maxRecoilRatio: 0.22,
    shotKick: 0,
    turnSpeed: 9.5,
    autoRange: 400,
    autoFov: 360,
    strokeWidth: 2.2,
    damage: 0.2,
    penetration: 0.28,
    bulletSpeed: 0.9,
    bulletRadius: 4.2,
    fireRateTicks: 90,
    lifetime: 1.2
  };
  const lanes = [
    { angleOffset: -25, shaftLen: 33, collarLen: 26, mouthLen: 12, mouthX: 31, frontWidth: 35, delay: 0.333 },
    { angleOffset: 25, shaftLen: 33, collarLen: 26, mouthLen: 12, mouthX: 31, frontWidth: 35, delay: 0.667 },
    { angleOffset: 0, shaftLen: 37, collarLen: 30, mouthLen: 13, mouthX: 35, frontWidth: 37, delay: 0 }
  ];
  return lanes.flatMap(({ angleOffset, shaftLen, collarLen, mouthLen, mouthX, frontWidth, delay }) => [
    createBarrelTurret(
      { width: 16, length: shaftLen, frontWidth: 16, angleOffset, xOffset: 0, yOffset: 0, shootsBullet: false, playsRecoil: true, barrelRecoilAmount: 5, barrelRecoilDecay: 20 },
      { damage: 1, penetration: 1, bulletSpeed: 1, bulletSize: 1, reload: 0.96, spread: 1, recoil: 0, knockback: 1, launchSpeed: 1, bulletsPerShot: 1, lifetime: 13, fireDelay: delay }
    ),
    createBarrelTurret(
      { width: 23, length: collarLen, frontWidth: 23, angleOffset, xOffset: 0, yOffset: 0, shootsBullet: false, playsRecoil: true, barrelRecoilAmount: 5, barrelRecoilDecay: 20 },
      { damage: 1, penetration: 1, bulletSpeed: 1, bulletSize: 1, reload: 0.96, spread: 1, recoil: 0, knockback: 1, launchSpeed: 1, bulletsPerShot: 1, lifetime: 13, fireDelay: delay }
    ),
    createBarrelTurret(
      { width: 23, length: mouthLen, frontWidth, angleOffset, xOffset: mouthX, yOffset: 0, shootsBullet: true, playsRecoil: true, barrelRecoilAmount: 5, barrelRecoilDecay: 20 },
      makeThermalBullet({
        damage: 0.76,
        penetration: 3.0,
        bulletSpeed: 2.05,
        bulletSize: 1.22,
        reload: 0.96,
        spread: 1.35,
        recoil: 0.12,
        knockback: 1.0,
        lifetime: 13,
        fireDelay: delay,
        bulletShape: 'trap',
        bulletSides: 3,
        bulletInnerRadius: 0.4,
        bulletAngleOffset: 0
      }),
      makeThermalWeapon(1.45, { isTrap: true, trapAutoTurret: { ...mechTrapAutoTurret } })
    )
  ]);
}

function buildSpitterTurrets() {
  const lanes = [
    { angleOffset: -25, midW: 26, shaftLen: 30, mouthLen: 11, frontWidth: 38, delay: 0.333 },
    { angleOffset: 25, midW: 26, shaftLen: 30, mouthLen: 11, frontWidth: 38, delay: 0.667 },
    { angleOffset: 0, midW: 28, shaftLen: 34, mouthLen: 12, frontWidth: 41, delay: 0 }
  ];
  return lanes.flatMap(({ angleOffset, midW, shaftLen, mouthLen, frontWidth, delay }) => [
    createBarrelTurret(
      { width: 18, length: shaftLen, frontWidth: midW, angleOffset, xOffset: 0, yOffset: 0, shootsBullet: false, playsRecoil: true, barrelRecoilAmount: 5, barrelRecoilDecay: 20 },
      { damage: 1, penetration: 1, bulletSpeed: 1, bulletSize: 1, reload: 0.56, spread: 1, recoil: 0, knockback: 1, launchSpeed: 1, bulletsPerShot: 1, lifetime: 13, fireDelay: delay }
    ),
    createBarrelTurret(
      { width: midW, length: mouthLen, frontWidth, angleOffset, xOffset: shaftLen, yOffset: 0, shootsBullet: true, playsRecoil: true, barrelRecoilAmount: 5, barrelRecoilDecay: 20 },
      makeThermalBullet({
        damage: 0.74,
        penetration: 2.8,
        bulletSpeed: 2.25,
        bulletSize: 1.18,
        reload: 0.56,
        spread: 2.0,
        recoil: 0.16,
        knockback: 0.95,
        lifetime: 13,
        fireDelay: delay,
        bulletShape: 'trap',
        bulletSides: 3,
        bulletInnerRadius: 0.4,
        bulletAngleOffset: 0
      }),
      makeThermalWeapon(1.7, { isTrap: true })
    )
  ]);
}

function buildBentBulwarkTurrets() {
  const fronts = [
    { angleOffset: -25, length: 44 },
    { angleOffset: 25, length: 44 },
    { angleOffset: 0, length: 50 }
  ].map(({ angleOffset, length }) =>
    createBarrelTurret(
      { width: 20, length, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.65,
        penetration: 0.92,
        bulletSpeed: 1.0,
        bulletSize: 1.0,
        reload: 1.0,
        spread: 1.0,
        recoil: 0.45,
        knockback: 1.0,
        fireDelay: 0
      }),
      makeThermalWeapon(1.9)
    )
  );
  const rears = [
    { angleOffset: 155, shaftLen: 26, mouthLen: 12, frontWidth: 28 },
    { angleOffset: -155, shaftLen: 26, mouthLen: 12, frontWidth: 28 },
    { angleOffset: 180, shaftLen: 30, mouthLen: 13, frontWidth: 29 }
  ].flatMap(({ angleOffset, shaftLen, mouthLen, frontWidth }) => [
    createBarrelTurret(
      { width: 20, length: shaftLen, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0, shootsBullet: false, playsRecoil: true, barrelRecoilAmount: 5, barrelRecoilDecay: 20 },
      { damage: 1, penetration: 1, bulletSpeed: 1, bulletSize: 1, reload: 0.82, spread: 1, recoil: 0, knockback: 1, launchSpeed: 1, bulletsPerShot: 1, lifetime: 20, fireDelay: 0 }
    ),
    createBarrelTurret(
      { width: 20, length: mouthLen, frontWidth, angleOffset, xOffset: shaftLen, yOffset: 0, shootsBullet: true, playsRecoil: true, barrelRecoilAmount: 5, barrelRecoilDecay: 20 },
      makeThermalBullet({
        damage: 0.96,
        penetration: 3.3,
        bulletSpeed: 1.45,
        bulletSize: 1.12,
        reload: 0.82,
        spread: 1.25,
        recoil: 0.2,
        knockback: 1.05,
        lifetime: 20,
        fireDelay: 0,
        bulletShape: 'trap',
        bulletSides: 3,
        bulletInnerRadius: 0.4,
        bulletAngleOffset: 0
      }),
      makeThermalWeapon(1.25, { isTrap: true, isSetTrap: true })
    )
  ]);
  return [...fronts, ...rears];
}

function buildRotaryNailgunCluster(opts = {}) {
  const {
    barrelCount = 4,
    angleOffset = 0,
    width = 6,
    frontWidth = width,
    length = 52,
    lengths = null,
    bulletRadius = 3.18,
    stats = {},
    heatPerShot = 1.6,
    coolRate = 18,
    weaponExtra = {},
    shroud = { w: 42, l: 23, fw: 20, x: 10 },
    bands = [{ w: 28, l: 6, x: 30 }],
    trapTips = null
  } = opts;
  const dummyBullet = { damage: 1, penetration: 1, bulletSpeed: 1, bulletSize: 1, reload: 1, spread: 1, recoil: 0, knockback: 1, launchSpeed: 1, bulletsPerShot: 1, lifetime: 3, fireDelay: 0 };
  const barrels = [];
  for (let idx = 0; idx < barrelCount; idx++) {
    const bLen = Array.isArray(lengths) ? lengths[idx % lengths.length] : length;
    const delay = Number(((idx / barrelCount) % 1).toFixed(3));
    if (trapTips) {
      barrels.push(
        createBarrelTurret(
          { width, length: bLen, frontWidth, angleOffset, xOffset: 0, yOffset: 0, layer: -1, rotaryIndex: idx, shootsBullet: false, playsRecoil: true },
          dummyBullet
        ),
        createBarrelTurret(
          {
            width: trapTips.w,
            length: trapTips.l,
            frontWidth: trapTips.fw,
            angleOffset,
            xOffset: bLen,
            yOffset: 0,
            layer: -1,
            rotaryIndex: idx,
            shootsBullet: true,
            playsRecoil: true,
            barrelRecoilAmount: 4,
            barrelRecoilDecay: 22
          },
          makeThermalBullet({
            damage: 0.36,
            penetration: 1.45,
            bulletSpeed: 1.8,
            bulletSize: 0.78,
            reload: 0.68,
            spread: 1.6,
            recoil: 0.06,
            knockback: 0.65,
            lifetime: 10,
            bulletShape: 'trap',
            bulletSides: 3,
            bulletInnerRadius: 0.4,
            bulletAngleOffset: 0,
            ...stats,
            fireDelay: delay
          }),
          makeThermalWeapon(heatPerShot, { coolRate, isTrap: true, ...weaponExtra })
        )
      );
    } else {
      barrels.push(
        createBarrelTurret(
          { width, length: bLen, frontWidth, angleOffset, xOffset: 0, yOffset: 0, bulletRadius, layer: -1, rotaryIndex: idx },
          makeThermalBullet({
            damage: 0.34,
            penetration: 0.38,
            bulletSpeed: 1.48,
            bulletSize: 0.85,
            reload: 0.56,
            spread: 0.9,
            recoil: 0.08,
            knockback: 0.42,
            lifetime: 3,
            ...stats,
            fireDelay: delay
          }),
          makeThermalWeapon(heatPerShot, { coolRate, ...weaponExtra })
        )
      );
    }
  }
  const shroudPart = createBarrelTurret(
    { width: shroud.w, length: shroud.l, frontWidth: shroud.fw, angleOffset, xOffset: shroud.x, yOffset: 0, layer: 0, shootsBullet: false, playsRecoil: false },
    dummyBullet
  );
  const bandParts = bands.map((b) =>
    createBarrelTurret(
      { width: b.w, length: b.l, frontWidth: b.fw ?? b.w, angleOffset, xOffset: b.x, yOffset: 0, layer: 0, shootsBullet: false, playsRecoil: false },
      dummyBullet
    )
  );
  return [...barrels, shroudPart, ...bandParts];
}

function cloneTurretSafe(t) {
  return JSON.parse(JSON.stringify(t));
}

function buildNailgunKestrelTurrets() {
  const front = buildRotaryNailgunCluster({
    barrelCount: 4,
    angleOffset: 0,
    width: 6,
    length: 50,
    stats: { damage: 0.32, penetration: 0.38, bulletSpeed: 1.48, reload: 0.56, recoil: 0.05 },
    weaponExtra: { fireTrigger: 'secondary' }
  });
  const thrusters = [
    { angleOffset: 155, length: 37, fireDelay: 0 },
    { angleOffset: -155, length: 37, fireDelay: 0 },
    { angleOffset: 180, length: 43, fireDelay: 0.5 }
  ].map(({ angleOffset, length, fireDelay }) =>
    createBarrelTurret(
      { width: 20, length, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0 },
      makeThermalBullet({
        damage: 0.2,
        penetration: 0.2,
        bulletSpeed: 1.0,
        bulletSize: 1.0,
        reload: 1.0,
        spread: 1.0,
        recoil: 0.72,
        knockback: 0.5,
        lifetime: 1.5,
        fireDelay
      }),
      makeThermalWeapon(0.75, { fireTrigger: 'primary' })
    )
  );
  return [...front, ...thrusters];
}

const keepOnlyExtra = (turret, _idx, source) => (source === 'extra' ? turret : null);
const replaceAutoWithExtra = (turret, _idx, source) => (source === 'extra' || !turret.isAutoTurret ? turret : null);

export const HYBRID_TANK_SPECS = [
  // Triplet Tier 5 evolutions
  {
    key: 'fissure',
    name: 'Fissure',
    parents: ['triplet', 'splitshot'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Triplet and Split Shot Tier 5 evolution placing two fast, narrow Split Shot barrels straight between Triplet\'s three main parallel cannons.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildFissureTurrets(),
    overrides: { cameraZoom: 0.82, firingMode: 'alternating' }
  },
  {
    key: 'autotriplet',
    name: 'Auto-Triplet',
    parents: ['triplet', 'autotripleshot'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Triplet and Auto Triple Shot Tier 5 evolution adding a free-rotating top Auto Turret that tracks nearby threats and clears shapes independently.',
    overrides: { cameraZoom: 0.82, firingMode: 'alternating' }
  },
  {
    key: 'minilet',
    name: 'Minilet',
    parents: ['triplet', 'minigun', 'bentminigun'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Triplet and Minigun Tier 5 evolution stacking three stepped Minigun barrels on each of Triplet\'s three parallel forward lanes.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildMiniletTurrets(),
    overrides: { cameraZoom: 0.76, firingMode: 'alternating' }
  },
  {
    key: 'nitwit',
    name: 'Nitwit',
    parents: ['triplet', 'defect'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Triplet and Defect Tier 5 evolution pairing Triplet\'s three parallel front cannons fired with right-click against three high-recoil rear Triple-Shot thrusters driven by left-click or Autofire (E).',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildNitwitTurrets(),
    overrides: { cameraZoom: 0.82, speedMultiplier: 1.07, firingMode: 'alternating', secondaryAutoFire: false }
  },
  {
    key: 'warklet',
    name: 'Parallel Trapper',
    parents: ['triplet', 'twintrapper', 'waarrk'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Triplet and Triple Trapper Tier 5 evolution replacing Triplet\'s three parallel gun barrels with flared trap launchers firing alternating forward traps.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildWarkletTurrets(),
    overrides: { cameraZoom: 0.78, firingMode: 'alternating' }
  },
  {
    key: 'lasher',
    name: 'Lasher',
    parents: ['triplet', 'battery'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Triplet and Battery Tier 5 evolution expanding Battery\'s parallel stepped manifold with three flanking cannons on each side of the center barrel.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildLasherTurrets(),
    overrides: { cameraZoom: 0.8, firingMode: 'alternating' }
  },

  // Split Shot Tier 5 evolutions
  {
    key: 'slitshot',
    name: 'Slit Shot',
    parents: ['splitshot', 'spreadshot'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Split Shot and Spread Shot Tier 5 evolution fanning eight narrow high-velocity barrels symmetrically around a full-size central cannon.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildSlitShotTurrets(),
    overrides: { cameraZoom: 0.82, firingMode: 'alternating' }
  },
  {
    key: 'autosplitshot',
    name: 'Auto-Split Shot',
    parents: ['splitshot', 'autotripleshot'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Split Shot and Auto Triple Shot Tier 5 evolution adding a free-rotating top Auto Turret that tracks nearby threats and clears shapes independently.',
    overrides: { cameraZoom: 0.82, firingMode: 'simultaneous' }
  },
  {
    key: 'hackshot',
    name: 'Hackshot',
    parents: ['splitshot', 'bentminigun'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Split Shot and Bent Minigun Tier 5 evolution stacking layered Minigun barrels across Split Shot\'s three main tubes and two narrow inner barrels.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildHackshotTurrets(),
    overrides: { cameraZoom: 0.78, firingMode: 'alternating' }
  },
  {
    key: 'dork',
    name: 'Dork',
    parents: ['splitshot', 'defect'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Split Shot and Defect Tier 5 evolution pairing Split Shot\'s five front cannons fired with right-click against three shorter rear Triple-Shot thrusters driven by left-click or Autofire (E).',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildDorkTurrets(),
    overrides: { cameraZoom: 0.82, speedMultiplier: 1.07, firingMode: 'alternating', secondaryAutoFire: false }
  },
  {
    key: 'splintershot',
    name: 'Splinter Shot',
    parents: ['splitshot', 'waarrk'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Split Shot and Triple Trapper Tier 5 evolution replacing Split Shot\'s main and narrow barrels with three heavy trap launchers and two smaller inner mini-trap chutes.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildSplinterShotTurrets(),
    overrides: { cameraZoom: 0.76, firingMode: 'simultaneous' }
  },
  {
    key: 'krod',
    name: 'kroD',
    parents: ['splitshot', 'defect'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Reversed twin to Dork pairing Triple Shot\'s three normal front cannons fired with right-click against five shortened rear Split Shot thrusters driven by left-click or Autofire (E).',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildKrodTurrets(),
    overrides: { cameraZoom: 0.82, speedMultiplier: 1.07, firingMode: 'alternating', secondaryAutoFire: false }
  },

  // Auto Triple Shot Tier 5 evolutions
  {
    key: 'megaautotripleshot',
    name: 'Mega Auto-Triple Shot',
    parents: ['autotripleshot'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Auto Triple Shot Tier 5 evolution upgrading the roof gun to a heavy Mega Auto Turret that tracks nearby threats and clears shapes independently.',
    turretTransform: replaceAutoWithExtra,
    extraTurrets: [buildMegaAutoTurret()],
    overrides: { cameraZoom: 0.8, firingMode: 'simultaneous' }
  },
  {
    key: 'tripleautotripleshot',
    name: 'Triple Auto-Triple Shot',
    parents: ['autotripleshot'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Auto Triple Shot Tier 5 evolution replacing the single roof gun with a tight ring of three free-rotating Auto Turrets tracking threats in every direction.',
    turretTransform: replaceAutoWithExtra,
    extraTurrets: buildTripleAutoTurrets(),
    overrides: { cameraZoom: 0.8, firingMode: 'simultaneous' }
  },
  {
    key: 'autobentdouble',
    name: 'Auto-Bent Double',
    parents: ['bentdouble', 'autotripleshot'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Bent Double and Auto Triple Shot Tier 5 evolution crowning opposing Triple Shot fans with an independent free-rotating roof Auto Turret.',
    overrides: { cameraZoom: 0.82, firingMode: 'simultaneous' }
  },
  {
    key: 'autobentgunner',
    name: 'Auto-Bent Gunner',
    parents: ['bentgunner', 'autotripleshot', 'autogunner'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Bent Gunner and Auto Triple Shot Tier 5 evolution crowning six staggered Gunner barrels with an independent free-rotating roof Auto Turret.',
    overrides: { cameraZoom: 0.82, firingMode: 'alternating' }
  },
  {
    key: 'autobentminigun',
    name: 'Auto-Bent Minigun',
    parents: ['bentminigun', 'autotripleshot'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Bent Minigun and Auto Triple Shot Tier 5 evolution crowning seven stacked Minigun barrels with an independent free-rotating roof Auto Turret.',
    overrides: { cameraZoom: 0.78, firingMode: 'alternating' }
  },
  {
    key: 'autodefect',
    name: 'Auto-Defect',
    parents: ['defect', 'autotripleshot'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Defect and Auto Triple Shot Tier 5 evolution mounting a free-rotating roof Auto Turret atop Defect\'s triple-thruster hull and right-click Triple Shot nose.',
    overrides: { cameraZoom: 0.8, speedMultiplier: 1.07, firingMode: 'alternating', secondaryAutoFire: false }
  },
  {
    key: 'autowaarrk',
    name: 'Auto-Triple Trapper',
    parents: ['waarrk', 'autotripleshot'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Triple Trapper and Auto Triple Shot Tier 5 evolution crowning three splayed trap launchers with an independent free-rotating roof Auto Turret.',
    overrides: { cameraZoom: 0.76, firingMode: 'simultaneous' }
  },

  // Bent Gunner Tier 5 evolutions
  {
    key: 'donkey',
    name: 'Donkey',
    parents: ['bentgunner', 'defect'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Bent Gunner and Defect Tier 5 evolution pairing six staggered Gunner front barrels fired with right-click against three shorter rear Triple-Shot thrusters driven by left-click or Autofire (E).',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildDonkeyTurrets(),
    overrides: { cameraZoom: 0.82, speedMultiplier: 1.07, firingMode: 'alternating', secondaryAutoFire: false }
  },
  {
    key: 'dagger',
    name: 'Dagger',
    parents: ['bentgunner', 'waarrk'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Bent Gunner and Triple Trapper Tier 5 evolution replacing Bent Gunner\'s six staggered barrels with compact flared trap launchers cycling brisk mini-trap arcs.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildDaggerTurrets(),
    overrides: { cameraZoom: 0.78, firingMode: 'alternating' }
  },
  {
    key: 'thumbtack',
    name: 'Thumbtack',
    parents: ['bentgunner', 'nailgun', 'bentminigun'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Bent Gunner and Nailgun Tier 5 evolution mounting three four-barrel rotary Nailgun assemblies fanned across Bent Gunner\'s arc; hold fire to spin up all three drums before unleashing ultra-fast fanned nail streams while turning slower.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildThumbtackTurrets(),
    overrides: {
      cameraZoom: 0.78,
      firingMode: 'alternating',
      rotaryBarrel: {
        barrelCount: 4,
        spinUpTime: 0.68,
        spinDownTime: 1.05,
        fireThreshold: 0.85,
        maxSpinSpeed: 18.5,
        spinningTurnSpeed: 2.8,
        spreadRadius: 4.8
      }
    }
  },
  {
    key: 'bentvolley',
    name: 'Bent Volley',
    parents: ['bentgunner', 'volley'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Bent Gunner and Volley Tier 5 evolution widening all six staggered Bent Gunner barrels to Volley caliber for heavier fanned rapid fire.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildBentVolleyTurrets(),
    overrides: { cameraZoom: 0.82, firingMode: 'alternating' }
  },
  {
    key: 'bentcorvette',
    name: 'Bent Corvette',
    parents: ['bentgunner', 'corvette'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Bent Gunner and Corvette Tier 5 evolution pairing Bent Gunner\'s six staggered barrels—two center cannons and angled ±25° wing pairs—with two Swarm Drone spawners bridging both outer corners.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildBentCorvetteTurrets(),
    overrides: {
      cameraZoom: 0.78,
      isDroneClass: true,
      unlimitedDrones: true,
      manualDroneSpawn: true,
      maxDrones: 48,
      firingMode: 'alternating',
      droneOptions: {
        passiveForwardDrift: true
      },
      statLabelOverrides: {
        shellSpeed: 'Weapon Speed',
        shellPenetration: 'Weapon Penetration',
        shellDamage: 'Weapon Damage',
        reloadSpeed: 'Weapon Reload'
      }
    }
  },
  {
    key: 'bentbattery',
    name: 'Bent Battery',
    parents: ['bentgunner', 'battery'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Bent Gunner and Battery Tier 5 evolution combining a three-barrel stepped Battery core down the center with Bent Gunner\'s angled flank pairs.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildBentBatteryTurrets(),
    overrides: { cameraZoom: 0.8, firingMode: 'alternating' }
  },

  // Bent Minigun Tier 5 evolutions
  {
    key: 'besra',
    name: 'Besra',
    parents: ['bentminigun', 'defect'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Bent Minigun and Defect Tier 5 evolution pairing seven stacked front Minigun barrels fired with right-click against three shorter rear Triple-Shot thrusters driven by left-click or Autofire (E).',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildBesraTurrets(),
    overrides: { cameraZoom: 0.78, speedMultiplier: 1.07, firingMode: 'alternating', secondaryAutoFire: false }
  },
  {
    key: 'bentbarricade',
    name: 'Bent Barricade',
    parents: ['bentminigun', 'barricade', 'waarrk'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Bent Minigun and Barricade Tier 5 evolution arranging flared stepped trap launchers across Bent Minigun\'s three angles, with three stepped mouths down the center and two on each angled flank.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildBentBarricadeTurrets(),
    overrides: { cameraZoom: 0.76, firingMode: 'alternating' }
  },
  {
    key: 'bentstreamliner',
    name: 'Bent Streamliner',
    parents: ['bentminigun', 'streamliner'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Bent Minigun and Streamliner Tier 5 evolution pairing a five-layer Streamliner stack down the center with three-layer stacked rapid barrels along each angled wing.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildBentStreamlinerTurrets(),
    overrides: { cameraZoom: 0.76, firingMode: 'alternating' }
  },
  {
    key: 'bentsubverter',
    name: 'Bent Subverter',
    parents: ['bentminigun', 'subverter'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Bent Minigun and Subverter Tier 5 evolution widening all three Bent Minigun barrel stacks to heavy Subverter caliber, firing staggered high-impact shells down the center and both angled flanks.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildBentSubverterTurrets(),
    overrides: { cameraZoom: 0.74, firingMode: 'alternating' }
  },
  (base) => ({
    key: 'sizzler',
    name: 'Sizzler',
    parents: ['bentminigun', 'zipper'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Bent Minigun and Zipper Tier 5 evolution nesting a tapered Swarm Drone spawner along each angled side cannon of Bent Minigun\'s seven-barrel front.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildSizzlerTurrets(base),
    overrides: { cameraZoom: 0.76, firingMode: 'alternating' }
  }),
  {
    key: 'bentwidget',
    name: 'Bent Widget',
    parents: ['bentminigun', 'widget'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Bent Minigun and Widget Tier 5 evolution flaring every stacked barrel along Bent Minigun\'s three angles into wide Widget scatter mouths.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildBentWidgetTurrets(),
    overrides: { cameraZoom: 0.76, firingMode: 'alternating' }
  },

  // Defect Tier 5 evolutions
  {
    key: 'fault',
    name: 'Fault',
    parents: ['defect', 'waarrk'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Defect and Triple Trapper Tier 5 evolution pairing Triple Trapper\'s three splayed front trap launchers fired with right-click against three shorter rear Triple-Shot thrusters driven by left-click or Autofire (E).',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildFaultTurrets(),
    overrides: { cameraZoom: 0.78, speedMultiplier: 1.07, firingMode: 'alternating', secondaryAutoFire: false }
  },
  {
    key: 'mangle',
    name: 'Mangle',
    parents: ['defect', 'fighter'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Defect and Fighter Tier 5 evolution adding two perpendicular side cannons alongside Defect\'s Triple Shot nose fired with right-click and three rear Triple-Shot thrusters driven by left-click or Autofire (E).',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildMangleTurrets(),
    overrides: { cameraZoom: 0.82, speedMultiplier: 1.07, firingMode: 'alternating', secondaryAutoFire: false }
  },
  {
    key: 'loon',
    name: 'Loon',
    parents: ['defect', 'pentashot'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Reversed twin to Deficiency pairing Triple Shot\'s three normal front cannons fired with right-click against five shortened rear Penta Shot thrusters driven by left-click or Autofire (E).',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildLoonTurrets(),
    overrides: { cameraZoom: 0.82, speedMultiplier: 1.07, firingMode: 'alternating', secondaryAutoFire: false }
  },
  {
    key: 'lapse',
    name: 'Lapse',
    parents: ['defect', 'trapguard'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Defect and Trap Guard Tier 5 evolution replacing only the center rear thruster with a shorter flared trap launcher while keeping both angled rear thrusters and right-click Triple Shot front cannons.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildLapseTurrets(),
    overrides: { cameraZoom: 0.8, speedMultiplier: 1.07, firingMode: 'alternating', secondaryAutoFire: false }
  },
  (base) => ({
    key: 'klutz',
    name: 'Klutz',
    parents: ['defect', 'surfer'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Defect and Surfer Tier 5 evolution mounting two tapered Swarm Drone spawners on the sides alongside Defect\'s rear thrusters and right-click Triple Shot front cannons.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildKlutzTurrets(base),
    overrides: { cameraZoom: 0.8, speedMultiplier: 1.07, firingMode: 'alternating', secondaryAutoFire: false }
  }),
  {
    key: 'struggler',
    name: 'Struggler',
    parents: ['defect', 'contestant'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Defect and Contestant Tier 5 evolution mounting two flared side trap launchers alongside Defect\'s Triple Shot nose fired with right-click and three rear Triple-Shot thrusters driven by left-click or Autofire (E).',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildStrugglerTurrets(),
    overrides: { cameraZoom: 0.78, speedMultiplier: 1.07, firingMode: 'alternating', secondaryAutoFire: false }
  },

  // Triple Trapper Tier 5 evolutions
  {
    key: 'brig',
    name: 'Brig',
    parents: ['waarrk', 'pen'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Triple Trapper and Pen Tier 5 evolution threading a protruding narrow inner gun barrel down each of Triple Trapper\'s three flared trap launchers.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildBrigTurrets(),
    overrides: { cameraZoom: 0.76, firingMode: 'alternating' }
  },
  {
    key: 'yard',
    name: 'Yard',
    parents: ['waarrk', 'mech'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Triple Trapper and Mech Tier 5 evolution fitting stepped recessed Mech collars across Triple Trapper\'s three angles to launch traps crowned with uncontrolled Auto Turrets.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildYardTurrets(),
    overrides: { cameraZoom: 0.76, firingMode: 'alternating' }
  },
  {
    key: 'spitter',
    name: 'Spitter',
    parents: ['waarrk', 'machinetrapper'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Triple Trapper and Machine Trapper Tier 5 evolution widening all three splayed chutes into expanding flared Machine Trapper nozzles for brisk broad trap fans.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildSpitterTurrets(),
    overrides: { cameraZoom: 0.76, firingMode: 'alternating' }
  },
  {
    key: 'bentbulwark',
    name: 'Bent Bulwark',
    parents: ['waarrk', 'bulwark'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Triple Trapper and Bulwark Tier 5 evolution pairing Triple Shot\'s three front cannons with three flared rear Bulwark Set Trap launchers.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildBentBulwarkTurrets(),
    overrides: { cameraZoom: 0.78, firingMode: 'simultaneous' }
  },

  // Auto Gunner Tier 5 evolutions
  {
    key: 'megaautogunner',
    name: 'Mega Auto-Gunner',
    parents: ['autogunner'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Auto Gunner Tier 5 evolution upgrading the roof gun to a heavy Mega Auto Turret that tracks nearby threats and clears shapes independently.',
    turretTransform: replaceAutoWithExtra,
    extraTurrets: [buildMegaAutoTurret()],
    overrides: { cameraZoom: 0.78, firingMode: 'alternating' }
  },
  {
    key: 'autoequalizer',
    name: 'Auto-Equalizer',
    parents: ['equalizer', 'autogunner'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Equalizer and Auto Gunner Tier 5 evolution crowning Equalizer\'s combined gun and trap barrels with an independent free-rotating roof Auto Turret.',
    overrides: { cameraZoom: 0.78, firingMode: 'alternating' }
  },
  {
    key: 'tripleautogunner',
    name: 'Triple Auto-Gunner',
    parents: ['autogunner'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Auto Gunner Tier 5 evolution replacing the single roof gun with a tight ring of three free-rotating Auto Turrets tracking threats in every direction.',
    turretTransform: replaceAutoWithExtra,
    extraTurrets: buildTripleAutoTurrets(),
    overrides: { cameraZoom: 0.78, firingMode: 'alternating' }
  },
  (base) => ({
    key: 'autonailgun',
    name: 'Auto-Nailgun',
    parents: ['nailgun', 'autogunner'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Nailgun and Auto Gunner Tier 5 evolution crowning the spinning four-barrel rotary nailgun with an independent free-rotating roof Auto Turret.',
    overrides: {
      cameraZoom: 0.78,
      firingMode: 'alternating',
      rotaryBarrel: base.nailgun?.rotaryBarrel ? { ...base.nailgun.rotaryBarrel } : undefined
    }
  }),
  {
    key: 'autoauto4',
    name: 'Auto-Auto-4',
    parents: ['auto4', 'autogunner'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Auto 4 and Auto Gunner Tier 5 evolution mounting a fifth free-rotating center roof Auto Turret atop Auto 4\'s slowly spinning ring of four twin perimeter Auto Turrets.',
    overrides: {
      cameraZoom: 0.82,
      speedMultiplier: 1.12,
      alwaysAutoSpin: true,
      autoSpinSpeed: 0.45,
      firingMode: 'alternating'
    }
  },
  {
    key: 'automachinegunner',
    name: 'Auto-Machine Gunner',
    parents: ['machinegunner', 'autogunner'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Machine Gunner and Auto Gunner Tier 5 evolution crowning the fanned flared barrels with an independent free-rotating roof Auto Turret.',
    overrides: { cameraZoom: 0.8, firingMode: 'alternating' }
  },
  {
    key: 'autogunnertrapper',
    name: 'Auto-Gunner Trapper',
    parents: ['gunnertrapper', 'autogunner'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Gunner Trapper and Auto Gunner Tier 5 evolution crowning the front twin gunner and rear trap launcher with an independent free-rotating roof Auto Turret.',
    overrides: { cameraZoom: 0.78, firingMode: 'alternating' }
  },
  {
    key: 'autocyclone',
    name: 'Auto-Cyclone',
    parents: ['cyclone', 'autogunner'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Cyclone and Auto Gunner Tier 5 evolution crowning twelve radial gunner barrels with an independent free-rotating roof Auto Turret.',
    overrides: { cameraZoom: 0.85, firingMode: 'alternating' }
  },
  (base) => ({
    key: 'autoovergunner',
    name: 'Auto-Overgunner',
    parents: ['overgunner', 'autogunner'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Overgunner and Auto Gunner Tier 5 evolution crowning the front gunner barrels and rear drone spawners with an independent free-rotating roof Auto Turret.',
    overrides: {
      cameraZoom: 0.8,
      isDroneClass: true,
      maxDrones: base.overgunner?.maxDrones ?? 6,
      firingMode: 'alternating',
      statLabelOverrides: base.overgunner?.statLabelOverrides ? { ...base.overgunner.statLabelOverrides } : undefined
    }
  }),
  {
    key: 'autobattery',
    name: 'Auto-Battery',
    parents: ['battery', 'autogunner'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Battery and Auto Gunner Tier 5 evolution crowning five staggered chevron barrels with an independent free-rotating roof Auto Turret.',
    overrides: { cameraZoom: 0.8, firingMode: 'alternating' }
  },
  {
    key: 'autobuttbuttin',
    name: 'Auto-Buttbuttin',
    parents: ['buttbuttin', 'autogunner'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Buttbuttin and Auto Gunner Tier 5 evolution crowning the long Assassin front rifle and rear Half Gunner barrels with an independent free-rotating roof Auto Turret.',
    overrides: { cameraZoom: 0.68, firingMode: 'alternating' }
  },
  {
    key: 'autoblower',
    name: 'Auto-Blower',
    parents: ['blower', 'autogunner'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Blower and Auto Gunner Tier 5 evolution crowning the heavy Destroyer front cannon and rear Half Gunner barrels with an independent free-rotating roof Auto Turret.',
    overrides: { cameraZoom: 0.78, firingMode: 'alternating' }
  },
  {
    key: 'autorimfire',
    name: 'Auto-Rimfire',
    parents: ['rimfire', 'autogunner'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Rimfire and Auto Gunner Tier 5 evolution crowning Rimfire\'s extended-base four-barrel mount with an independent free-rotating roof Auto Turret.',
    overrides: { cameraZoom: 0.8, firingMode: 'alternating' }
  },
  {
    key: 'autovolley',
    name: 'Auto-Volley',
    parents: ['volley', 'autogunner'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Volley and Auto Gunner Tier 5 evolution crowning Volley\'s widened heavy-hitting four-barrel array with an independent free-rotating roof Auto Turret.',
    overrides: { cameraZoom: 0.82, firingMode: 'alternating' }
  },
  {
    key: 'autodoublegunner',
    name: 'Auto-Double Gunner',
    parents: ['doublegunner', 'autogunner'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Double Gunner and Auto Gunner Tier 5 evolution crowning opposing fore-and-aft Gunner arrays with an independent free-rotating roof Auto Turret.',
    overrides: { cameraZoom: 0.84, firingMode: 'alternating' }
  },
  (base) => ({
    key: 'autocorvette',
    name: 'Auto-Corvette',
    parents: ['corvette', 'autogunner'],
    mode: 'a_plus_b_auto',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Corvette and Auto Gunner Tier 5 evolution crowning Corvette\'s Gunner barrels and angled Swarm Spawners with an independent free-rotating roof Auto Turret.',
    overrides: {
      cameraZoom: 0.78,
      isDroneClass: true,
      unlimitedDrones: true,
      manualDroneSpawn: true,
      maxDrones: base.corvette?.maxDrones ?? 48,
      firingMode: 'alternating',
      statLabelOverrides: base.corvette?.statLabelOverrides ? { ...base.corvette.statLabelOverrides } : undefined,
      droneOptions: base.corvette?.droneOptions ? { ...base.corvette.droneOptions } : undefined
    }
  }),

  // Nailgun Tier 5 evolutions (cross-linked with Gatling Gun's Tier 4 line)
  {
    key: 'vulcan',
    name: 'Vulcan',
    parents: ['nailgun', 'streamliner', 'gatlingminigun'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Nailgun, Streamliner, and Minigun Tier 5 evolution pairing six enlarged rapid rotary barrels with a stepped double-banded shroud for high-velocity nail streams.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildRotaryNailgunCluster({
      barrelCount: 6,
      width: 9,
      length: 76,
      bulletRadius: 4.2,
      stats: { damage: 0.34, penetration: 0.46, bulletSpeed: 1.68, bulletSize: 0.98, reload: 0.48, spread: 0.7, recoil: 0.06 },
      heatPerShot: 1.15,
      coolRate: 19,
      shroud: { w: 40, l: 23, fw: 28, x: 10 },
      bands: [{ w: 32, l: 7, x: 30 }, { w: 28, l: 7, x: 52 }]
    }),
    overrides: {
      cameraZoom: 0.76,
      firingMode: 'alternating',
      rotaryBarrel: {
        barrelCount: 6,
        spinUpTime: 0.72,
        spinDownTime: 1.05,
        fireThreshold: 0.85,
        maxSpinSpeed: 21.0,
        spinningTurnSpeed: 2.75,
        spreadRadius: 7.8
      }
    }
  },
  (base) => ({
    key: 'overnailer',
    name: 'Overnailer',
    parents: ['nailgun', 'overgunner'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Nailgun and Overgunner Tier 5 evolution pairing the spinning four-barrel rotary nailgun up front with rear autonomous Overgunner drone spawners.',
    turretTransform: keepOnlyExtra,
    extraTurrets: [
      ...buildRotaryNailgunCluster({
        barrelCount: 4,
        width: 6,
        length: 52,
        stats: { damage: 0.34, penetration: 0.4, bulletSpeed: 1.48, reload: 0.56 }
      }),
      ...(base.overgunner?.turrets || []).filter((t) => Math.abs(t.angleOffset || 0) > 1.5).map(cloneTurretSafe)
    ],
    overrides: {
      cameraZoom: 0.78,
      isDroneClass: true,
      maxDrones: base.overgunner?.maxDrones ?? 6,
      firingMode: 'alternating',
      rotaryBarrel: { ...base.nailgun.rotaryBarrel },
      statLabelOverrides: base.overgunner?.statLabelOverrides ? { ...base.overgunner.statLabelOverrides } : undefined
    }
  }),
  (base) => ({
    key: 'tacker',
    name: 'Tacker',
    parents: ['nailgun', 'gunnertrapper'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Nailgun and Gunner Trapper Tier 5 evolution pairing the spinning four-barrel rotary nailgun up front with a rear flared trap launcher.',
    turretTransform: keepOnlyExtra,
    extraTurrets: [
      ...buildRotaryNailgunCluster({
        barrelCount: 4,
        width: 6,
        length: 52,
        stats: { damage: 0.34, penetration: 0.4, bulletSpeed: 1.48, reload: 0.56 }
      }),
      ...(base.gunnertrapper?.turrets || []).filter((t) => Math.abs(t.angleOffset || 0) > 1.5).map(cloneTurretSafe)
    ],
    overrides: {
      cameraZoom: 0.78,
      firingMode: 'alternating',
      rotaryBarrel: { ...base.nailgun.rotaryBarrel }
    }
  }),
  {
    key: 'stapler',
    name: 'Stapler',
    parents: ['nailgun', 'battery'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Nailgun and Battery Tier 5 evolution expanding the rotary cluster into a wider even five-barrel stack firing cascading high-velocity nails.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildRotaryNailgunCluster({
      barrelCount: 5,
      width: 6.5,
      length: 52,
      bulletRadius: 3.3,
      stats: { damage: 0.31, penetration: 0.42, bulletSpeed: 1.56, bulletSize: 0.86, reload: 0.5, spread: 0.85, recoil: 0.06 },
      heatPerShot: 1.3,
      coolRate: 18,
      shroud: { w: 46, l: 23, fw: 28, x: 10 },
      bands: [{ w: 36, l: 6, x: 30 }]
    }),
    overrides: {
      cameraZoom: 0.78,
      firingMode: 'alternating',
      rotaryBarrel: {
        barrelCount: 5,
        spinUpTime: 0.7,
        spinDownTime: 1.05,
        fireThreshold: 0.85,
        maxSpinSpeed: 19.0,
        spinningTurnSpeed: 2.7,
        spreadRadius: 7.4
      }
    }
  },
  {
    key: 'pincer',
    name: 'Pincer',
    parents: ['nailgun', 'assassin', 'gatlingminigun'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Nailgun, Assassin, and Minigun Tier 5 evolution stretching six narrow rotary barrels forward for tight high-velocity nails and extended sightlines.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildRotaryNailgunCluster({
      barrelCount: 6,
      width: 5.5,
      length: 62,
      bulletRadius: 3.1,
      stats: { damage: 0.36, penetration: 0.56, bulletSpeed: 1.78, bulletSize: 0.84, reload: 0.58, spread: 0.65, recoil: 0.06, lifetime: 3.6 },
      heatPerShot: 1.35,
      coolRate: 18,
      shroud: { w: 38, l: 23, fw: 18, x: 10 },
      bands: [{ w: 26, l: 6, x: 30 }]
    }),
    overrides: {
      cameraZoom: 0.68,
      firingMode: 'alternating',
      rotaryBarrel: {
        barrelCount: 6,
        spinUpTime: 0.76,
        spinDownTime: 1.1,
        fireThreshold: 0.86,
        maxSpinSpeed: 18.0,
        spinningTurnSpeed: 2.6,
        spreadRadius: 5.2
      }
    }
  },
  {
    key: 'riveter',
    name: 'Riveter',
    parents: ['nailgun', 'volley', 'gatlingdestroyer'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Nailgun, Volley, and Gatling Destroyer Tier 5 evolution widening the spinning four-barrel rotary drum to fire thicker, heavier-hitting rivets.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildRotaryNailgunCluster({
      barrelCount: 4,
      width: 11,
      length: 48,
      bulletRadius: 5.2,
      stats: { damage: 0.56, penetration: 0.68, bulletSpeed: 1.34, bulletSize: 1.08, reload: 0.72, spread: 1.05, recoil: 0.16, knockback: 0.78 },
      heatPerShot: 1.8,
      coolRate: 17,
      shroud: { w: 46, l: 23, fw: 30, x: 10 },
      bands: [{ w: 38, l: 7, x: 30 }]
    }),
    overrides: {
      cameraZoom: 0.8,
      firingMode: 'alternating',
      rotaryBarrel: {
        barrelCount: 4,
        spinUpTime: 0.82,
        spinDownTime: 1.2,
        fireThreshold: 0.87,
        maxSpinSpeed: 14.5,
        spinningTurnSpeed: 2.4,
        spreadRadius: 6.4
      }
    }
  },
  (base) => ({
    key: 'pinner',
    name: 'Pinner',
    parents: ['nailgun', 'rimfire'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Nailgun and Rimfire Tier 5 evolution pairing the spinning rotary nailgun with Rimfire\'s extended-base outer Gunner barrels for layered frontal fire.',
    turretTransform: keepOnlyExtra,
    extraTurrets: [
      ...(base.rimfire?.turrets || []).slice(0, 2).map((t) => ({ ...cloneTurretSafe(t), length: 33 })),
      ...buildRotaryNailgunCluster({
        barrelCount: 4,
        width: 6,
        length: 52,
        stats: { damage: 0.31, penetration: 0.38, bulletSpeed: 1.48, reload: 0.58 },
        shroud: { w: 42, l: 23, fw: 26, x: 10 },
        bands: [{ w: 28, l: 6, x: 30 }]
      })
    ],
    overrides: {
      cameraZoom: 0.78,
      firingMode: 'alternating',
      rotaryBarrel: { ...base.nailgun.rotaryBarrel }
    }
  }),
  (base) => ({
    key: 'fang',
    name: 'Fang',
    parents: ['nailgun', 'buttbuttin'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Nailgun and Buttbuttin Tier 5 evolution pairing Assassin\'s long front rifle and wide sightline with a rear spinning rotary nailgun.',
    turretTransform: keepOnlyExtra,
    extraTurrets: [
      ...(base.buttbuttin?.turrets || []).filter((t) => Math.abs(t.angleOffset || 0) < 0.5).map(cloneTurretSafe),
      ...buildRotaryNailgunCluster({
        barrelCount: 4,
        angleOffset: 180,
        width: 6,
        length: 50,
        stats: { damage: 0.32, penetration: 0.38, bulletSpeed: 1.45, reload: 0.56, recoil: 0.14 }
      })
    ],
    overrides: {
      cameraZoom: 0.68,
      firingMode: 'alternating',
      rotaryBarrel: { ...base.nailgun.rotaryBarrel }
    }
  }),
  (base) => ({
    key: 'licker',
    name: 'Licker',
    parents: ['nailgun', 'blower'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Nailgun and Blower Tier 5 evolution pairing Destroyer\'s heavy front cannon with a rear spinning rotary nailgun for rear cover and recoil drive.',
    turretTransform: keepOnlyExtra,
    extraTurrets: [
      ...(base.blower?.turrets || []).filter((t) => Math.abs(t.angleOffset || 0) < 0.5).map(cloneTurretSafe),
      ...buildRotaryNailgunCluster({
        barrelCount: 4,
        angleOffset: 180,
        width: 6,
        length: 50,
        stats: { damage: 0.32, penetration: 0.38, bulletSpeed: 1.45, reload: 0.56, recoil: 0.14 }
      })
    ],
    overrides: {
      cameraZoom: 0.78,
      firingMode: 'alternating',
      rotaryBarrel: { ...base.nailgun.rotaryBarrel }
    }
  }),
  (base) => ({
    key: 'nailgunkestrel',
    name: 'Kestrel',
    parents: ['nailgun', 'defect'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Nailgun and Defect Tier 5 evolution pairing a front rotary nailgun fired with right-click against three shorter rear Triple-Shot thrusters driven by left-click or Autofire (E).',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildNailgunKestrelTurrets(),
    overrides: {
      cameraZoom: 0.8,
      speedMultiplier: 1.07,
      firingMode: 'alternating',
      secondaryAutoFire: false,
      rotaryBarrel: { ...base.nailgun.rotaryBarrel }
    }
  }),
  (base) => ({
    key: 'bracer',
    name: 'Bracer',
    parents: ['nailgun', 'corvette'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Nailgun and Corvette Tier 5 evolution flanking the spinning rotary nailgun with two angled tapered Swarm drone spawners.',
    turretTransform: keepOnlyExtra,
    extraTurrets: [
      ...(base.corvette?.turrets || [])
        .filter((t) => t.width !== t.frontWidth && !t.isTrap)
        .map((t, idx) => ({
          ...cloneTurretSafe(t),
          angleOffset: idx === 0 ? -0.4886921905584123 : 0.4886921905584123,
          xOffset: 0,
          yOffset: 0,
          width: 20,
          frontWidth: 12,
          length: 37,
          layer: -1
        })),
      ...buildRotaryNailgunCluster({
        barrelCount: 4,
        width: 6,
        length: 52,
        stats: { damage: 0.32, penetration: 0.38, bulletSpeed: 1.48, reload: 0.58 }
      })
    ],
    overrides: {
      cameraZoom: 0.78,
      isDroneClass: true,
      unlimitedDrones: true,
      manualDroneSpawn: true,
      maxDrones: base.corvette?.maxDrones ?? 48,
      firingMode: 'alternating',
      rotaryBarrel: { ...base.nailgun.rotaryBarrel },
      statLabelOverrides: base.corvette?.statLabelOverrides ? { ...base.corvette.statLabelOverrides } : undefined,
      droneOptions: base.corvette?.droneOptions ? { ...base.corvette.droneOptions } : undefined
    }
  }),
  {
    key: 'binder',
    name: 'Binder',
    parents: ['nailgun', 'equalizer', 'gatlingtrapper'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Nailgun, Equalizer, and Gatling Trapper Tier 5 evolution tipping four spinning rotary barrels with flared trap nozzles to stream rapid compact traps.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildRotaryNailgunCluster({
      barrelCount: 4,
      width: 8,
      length: 42,
      heatPerShot: 1.45,
      coolRate: 18,
      shroud: { w: 44, l: 23, fw: 24, x: 10 },
      bands: [{ w: 32, l: 6, x: 30 }],
      trapTips: { w: 8, fw: 16, l: 10 }
    }),
    overrides: {
      cameraZoom: 0.78,
      firingMode: 'alternating',
      rotaryBarrel: {
        barrelCount: 4,
        spinUpTime: 0.74,
        spinDownTime: 1.1,
        fireThreshold: 0.86,
        maxSpinSpeed: 16.0,
        spinningTurnSpeed: 2.55,
        spreadRadius: 6.2
      }
    }
  },
  {
    key: 'hammer',
    name: 'Hammer',
    parents: ['nailgun', 'machinegunner', 'gatlingmachine'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Nailgun, Machine Gunner, and Gatling Machine Tier 5 evolution mounting four flared spinning rotary barrels inside a widened Machine Gunner shroud for broad rapid spray.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildRotaryNailgunCluster({
      barrelCount: 4,
      width: 7.5,
      frontWidth: 11.5,
      length: 52,
      bulletRadius: 3.4,
      stats: { damage: 0.32, penetration: 0.42, bulletSpeed: 1.42, bulletSize: 0.9, reload: 0.48, spread: 2.8, recoil: 0.09 },
      heatPerShot: 1.35,
      coolRate: 18,
      shroud: { w: 46, l: 23, fw: 32, x: 10 },
      bands: [{ w: 36, l: 6, x: 30 }]
    }),
    overrides: {
      cameraZoom: 0.8,
      firingMode: 'alternating',
      rotaryBarrel: {
        barrelCount: 4,
        spinUpTime: 0.68,
        spinDownTime: 1.05,
        fireThreshold: 0.85,
        maxSpinSpeed: 18.0,
        spinningTurnSpeed: 2.65,
        spreadRadius: 6.6
      }
    }
  },

  // Auto 4 Tier 5 evolutions (autoauto4 already defined above)
  {
    key: 'auto6',
    name: 'Auto-6',
    parents: ['auto4', 'hexatank'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Auto 4 and Hexa Tank Tier 5 evolution spacing six twin-barreled Auto Turrets evenly around a slowly rotating ring for tighter all-around automated coverage.',
    turretTransform: keepOnlyExtra,
    extraTurrets: [0, 60, 120, 180, -120, -60].flatMap((angleOffset, idx) =>
      buildAuto4TwinMount(angleOffset, idx, {
        groupPrefix: 'auto6',
        xOffset: 15,
        mountRadius: 13.5,
        width: 7.5,
        length: 22,
        barrelYOffset: 3.9,
        autoFov: 155,
        bullet: { damage: 0.34, penetration: 0.5, reload: 1.02 },
        fireDelayOffset: (idx % 2) * 0.25
      })
    ),
    overrides: {
      cameraZoom: 0.8,
      speedMultiplier: 1.08,
      alwaysAutoSpin: true,
      autoSpinSpeed: 0.45,
      firingMode: 'alternating'
    }
  },
  {
    key: 'batter4',
    name: 'Batter-4',
    parents: ['auto4', 'gatlinggun'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Auto 4 and Nailgun Tier 5 evolution outfitting all four perimeter Auto Turrets with collared three-barrel spinning rotary nailgun clusters.',
    turretTransform: keepOnlyExtra,
    extraTurrets: [0, 90, 180, -90].flatMap((angleOffset, idx) =>
      buildBatter4Mount(angleOffset, idx)
    ),
    overrides: {
      cameraZoom: 0.78,
      speedMultiplier: 1.04,
      alwaysAutoSpin: true,
      autoSpinSpeed: 0.45,
      firingMode: 'alternating',
      rotaryBarrel: {
        barrelCount: 3,
        spinUpTime: 0.72,
        spinDownTime: 1.05,
        fireThreshold: 0.85,
        maxSpinSpeed: 18.0,
        spinningTurnSpeed: 10.5,
        spreadRadius: 4.8,
        autoTurretRotary: true
      }
    }
  },
  {
    key: 'wraith',
    name: 'Wraith',
    parents: ['auto4', 'cruiser'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Auto 4 and Cruiser Tier 5 evolution pairing four cardinal twin-barreled Auto Turrets with four diagonal inverted Swarm Spawners for automated gunfire and drifting Swarm Drone screens.',
    turretTransform: keepOnlyExtra,
    extraTurrets: [
      ...[45, 135, -135, -45].map((angleOffset, idx) =>
        createBarrelTurret(
          {
            width: 21,
            length: 37,
            frontWidth: 13,
            angleOffset,
            xOffset: 0,
            yOffset: 0,
            layer: -1,
            barrelRecoilAmount: 3.5,
            isAutoDrone: false
          },
          {
            damage: 0.18,
            penetration: 0.85,
            bulletSpeed: 1.45,
            bulletSize: 0.62,
            reload: 0.56,
            spread: 0.24,
            recoil: 0,
            knockback: 0.5,
            launchSpeed: 1,
            bulletsPerShot: 1,
            lifetime: 1.5,
            fireDelay: Number(((idx % 2) * 0.5).toFixed(2))
          },
          {
            type: 'DRONE_SPAWNER',
            maxDrones: 72,
            isAutoDrone: false,
            manualDroneSpawn: true,
            droneLifetimePenScale: 0.16
          }
        )
      ),
      ...[0, 90, 180, -90].flatMap((angleOffset, idx) =>
        buildAuto4TwinMount(angleOffset, idx, {
          groupPrefix: 'wraith',
          xOffset: 13.5,
          mountRadius: 17,
          width: 10,
          length: 26,
          barrelYOffset: 5.2,
          layer: 0,
          autoFov: 170,
          bullet: { damage: 0.36, penetration: 0.52, bulletSpeed: 1.2, bulletSize: 0.9, reload: 1.0, spread: 0.6, recoil: 0, knockback: 0.7 },
          heatPerShot: 1.0,
          coolRate: 16,
          fireDelayOffset: (idx % 2) * 0.25
        })
      )
    ],
    overrides: {
      cameraZoom: 0.78,
      speedMultiplier: 1.04,
      isDroneClass: true,
      unlimitedDrones: true,
      manualDroneSpawn: true,
      maxDrones: 72,
      alwaysAutoSpin: true,
      autoSpinSpeed: 0.45,
      firingMode: 'alternating',
      statLabelOverrides: {
        shellSpeed: 'Weapon Speed',
        shellPenetration: 'Weapon Penetration',
        shellDamage: 'Weapon Damage',
        reloadSpeed: 'Weapon Reload'
      },
      droneOptions: {
        passiveForwardDrift: true
      }
    }
  },
  {
    key: 'volley4',
    name: 'Volley-4',
    parents: ['auto4', 'volley'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Auto 4 and Volley Tier 5 evolution widening all four twin perimeter Auto Turrets into heavier-hitting cannons built for steady automated bullet duels.',
    turretTransform: keepOnlyExtra,
    extraTurrets: [0, 90, 180, -90].flatMap((angleOffset, idx) =>
      buildAuto4TwinMount(angleOffset, idx, {
        groupPrefix: 'volley4',
        xOffset: 13.5,
        mountRadius: 17.5,
        width: 11.5,
        length: 27,
        barrelYOffset: 6.0,
        autoFov: 170,
        bullet: { damage: 0.54, penetration: 0.72, bulletSpeed: 1.12, bulletSize: 0.96, reload: 1.02, spread: 1.2, knockback: 0.78 },
        heatPerShot: 1.45,
        coolRate: 16
      })
    ),
    overrides: {
      cameraZoom: 0.8,
      speedMultiplier: 1.08,
      alwaysAutoSpin: true,
      autoSpinSpeed: 0.45,
      firingMode: 'alternating'
    }
  },
  {
    key: 'equalizer4',
    name: 'Equalizer-4',
    parents: ['auto4', 'equalizer'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Auto 4 and Equalizer Tier 5 evolution refitting all four spinning perimeter Auto Turrets with twin compact flared mini-trap launchers.',
    turretTransform: keepOnlyExtra,
    extraTurrets: [0, 90, 180, -90].flatMap((angleOffset, idx) =>
      buildEqualizer4Mount(angleOffset, idx)
    ),
    overrides: {
      cameraZoom: 0.78,
      speedMultiplier: 1.06,
      alwaysAutoSpin: true,
      autoSpinSpeed: 0.45,
      firingMode: 'alternating'
    }
  },
  {
    key: 'chisel',
    name: 'Chisel',
    parents: ['auto4', 'crowbar'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Auto 4 and Crowbar Tier 5 evolution extending a long reinforced girder arm studded with four sequential twin-barreled Auto-4 turrets.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildChiselTurrets(),
    overrides: {
      cameraZoom: 0.74,
      speedMultiplier: 1.02,
      firingMode: 'alternating'
    }
  },
  (base) => ({
    key: 'oscillator',
    name: 'Oscillator',
    parents: ['auto4', 'gunnertrapper', 'blower'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Auto 4, Gunner Trapper, and Blower Tier 5 evolution combining a heavy Destroyer cannon, a rear flared trap launcher, and two opposite twin-barreled Auto Turrets on a rotating hull.',
    turretTransform: keepOnlyExtra,
    extraTurrets: [
      ...(base.blower?.turrets || []).filter((t) => Math.abs(t.angleOffset || 0) < 0.2 && t.width >= 30).map((t) => cloneTurretSafe(t)),
      ...(base.gunnertrapper?.turrets || []).filter((t) => Math.abs(t.angleOffset || 0) > 2.5).map((t) => cloneTurretSafe(t)),
      ...[90, -90].flatMap((angleOffset, idx) =>
        buildAuto4TwinMount(angleOffset, idx, { groupPrefix: 'oscillator' })
      )
    ],
    overrides: {
      cameraZoom: 0.76,
      speedMultiplier: 1.04,
      alwaysAutoSpin: true,
      autoSpinSpeed: 0.45,
      firingMode: 'alternating'
    }
  }),
  {
    key: 'mandible',
    name: 'Mandible',
    parents: ['auto4', 'defect'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Auto 4 and Defect Tier 5 evolution pairing two front pincer Auto-4 twin turrets at ±45 degrees with two high-recoil rear thruster barrels.',
    turretTransform: keepOnlyExtra,
    extraTurrets: [
      ...[-45, 45].flatMap((angleOffset, idx) =>
        buildAuto4TwinMount(angleOffset, idx, {
          groupPrefix: 'mandible',
          xOffset: 13.5,
          mountRadius: 17,
          width: 10,
          length: 26,
          barrelYOffset: 5.2,
          autoFov: 170
        })
      ),
      ...[
        { angleOffset: 155, length: 39, layer: 0, fireDelay: 0 },
        { angleOffset: -155, length: 39, layer: 0, fireDelay: 0.5 }
      ].map(({ angleOffset, length, layer, fireDelay }) =>
        createBarrelTurret(
          { width: 20, length, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0, layer },
          makeThermalBullet({
            damage: 0.28,
            penetration: 0.35,
            bulletSpeed: 1.0,
            bulletSize: 0.92,
            reload: 0.95,
            spread: 1.8,
            recoil: 0.85,
            knockback: 0.6,
            lifetime: 2.2,
            fireDelay
          }),
          makeThermalWeapon(1.0, { coolRate: 18 })
        )
      )
    ],
    overrides: {
      cameraZoom: 0.8,
      speedMultiplier: 1.12,
      firingMode: 'alternating'
    }
  },
  {
    key: 'trove',
    name: 'Trove',
    parents: ['auto4', 'cyclone'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Auto 4 and Cyclone Tier 5 evolution pairing four cardinal twin-barreled Auto Turrets with eight zero-recoil Cyclone cannons—two tucked between each pair of Auto mounts.',
    turretTransform: keepOnlyExtra,
    extraTurrets: [
      ...[
        { angleOffset: 30, fireDelay: 0 },
        { angleOffset: -150, fireDelay: 0 },
        { angleOffset: 60, fireDelay: 0.25 },
        { angleOffset: -120, fireDelay: 0.25 },
        { angleOffset: 120, fireDelay: 0.5 },
        { angleOffset: -60, fireDelay: 0.5 },
        { angleOffset: 150, fireDelay: 0.75 },
        { angleOffset: -30, fireDelay: 0.75 }
      ].map(({ angleOffset, fireDelay }) =>
        createBarrelTurret(
          { width: 12, length: 37, frontWidth: 12, angleOffset, xOffset: 0, yOffset: 0, layer: -1 },
          makeThermalBullet({
            damage: 0.48,
            penetration: 0.65,
            bulletSpeed: 1.05,
            bulletSize: 0.9,
            reload: 1.0,
            spread: 1.0,
            recoil: 0,
            knockback: 0.6,
            lifetime: 3.0,
            fireDelay
          }),
          makeThermalWeapon(0.85, { coolRate: 16 })
        )
      ),
      ...[0, 90, 180, -90].flatMap((angleOffset, idx) =>
        buildAuto4TwinMount(angleOffset, idx, {
          groupPrefix: 'trove',
          xOffset: 13.5,
          mountRadius: 17,
          width: 10,
          length: 26,
          barrelYOffset: 5.2,
          layer: 0,
          autoFov: 170,
          bullet: { damage: 0.36, penetration: 0.52, bulletSpeed: 1.2, bulletSize: 0.9, reload: 1.0, spread: 0.6, recoil: 0, knockback: 0.7 },
          heatPerShot: 1.0,
          coolRate: 16,
          fireDelayOffset: (idx % 2) * 0.25
        })
      )
    ],
    overrides: {
      cameraZoom: 0.8,
      speedMultiplier: 1.04,
      alwaysAutoSpin: true,
      autoSpinSpeed: 0.45,
      firingMode: 'alternating'
    }
  },
  {
    key: 'contrivance',
    name: 'Contrivance',
    parents: ['machinegunner', 'equalizer'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Machine Gunner and Equalizer Tier 5 evolution tipping all five staggered flared barrels with compact mini-trap nozzles to scatter rapid, wide-spread clusters of small traps.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildContrivanceTurrets(),
    overrides: {
      cameraZoom: 0.78,
      firingMode: 'alternating'
    }
  },
  {
    key: 'clunker',
    name: 'Clunker',
    parents: ['machinegunner', 'diesel'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Machine Gunner and Diesel Tier 5 evolution stretching and widening all five staggered flared barrels to pour faster, larger, wider-spread shells with heavier recoil.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildMachineGunnerFan([
      { width: 16, frontWidth: 38, length: 36, yOffset: -13, fireDelay: 0.6 },
      { width: 16, frontWidth: 38, length: 36, yOffset: 13, fireDelay: 0.8 },
      { width: 15, frontWidth: 39, length: 43, yOffset: -6.5, fireDelay: 0.2 },
      { width: 15, frontWidth: 39, length: 43, yOffset: 6.5, fireDelay: 0.4 },
      { width: 15, frontWidth: 40, length: 50, yOffset: 0, fireDelay: 0 }
    ], {
      bulletRadius: 11,
      damage: 0.44,
      penetration: 0.62,
      bulletSpeed: 1.04,
      bulletSize: 0.68,
      reload: 0.34,
      spread: 9.8,
      recoil: 0.24,
      knockback: 0.72,
      lifetime: 3.0,
      heatPerShot: 1.0,
      coolRate: 16,
      overheatLockoutTime: 2.2
    }),
    overrides: {
      cameraZoom: 0.78,
      firingMode: 'alternating'
    }
  },
  {
    key: 'motorgunner',
    name: 'Motor Gunner',
    parents: ['machinegunner'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Machine Gunner Tier 5 evolution adding an extra flared Machine Gun barrel to each side for seven staggered barrels firing rapid wide-spread volleys.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildMachineGunnerFan([
      { width: 13, frontWidth: 28, length: 24, yOffset: -18, fireDelay: 0.71 },
      { width: 13, frontWidth: 28, length: 24, yOffset: 18, fireDelay: 0.85 },
      { width: 12, frontWidth: 30, length: 30, yOffset: -12, fireDelay: 0.42 },
      { width: 12, frontWidth: 30, length: 30, yOffset: 12, fireDelay: 0.56 },
      { width: 12, frontWidth: 31, length: 36, yOffset: -6, fireDelay: 0.14 },
      { width: 12, frontWidth: 31, length: 36, yOffset: 6, fireDelay: 0.28 },
      { width: 12, frontWidth: 32, length: 42, yOffset: 0, fireDelay: 0 }
    ], {
      bulletRadius: 9,
      damage: 0.32,
      penetration: 0.46,
      bulletSpeed: 1.1,
      bulletSize: 0.52,
      reload: 0.54,
      spread: 5.8,
      recoil: 0.12,
      knockback: 0.52,
      lifetime: 3.0,
      heatPerShot: 0.95,
      coolRate: 16.5,
      overheatLockoutTime: 2.0
    }),
    overrides: {
      cameraZoom: 0.78,
      firingMode: 'alternating'
    }
  },
  {
    key: 'sprinkler',
    name: 'Sprinkler',
    parents: ['machinegunner', 'overgunner'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Machine Gunner and Overgunner Tier 5 evolution pairing five staggered flared front barrels with a single rear Drone Spawner supporting up to 6 controllable drones.',
    turretTransform: keepOnlyExtra,
    extraTurrets: [
      ...buildMachineGunnerFan(),
      createBarrelTurret(
        {
          width: 20,
          length: 35,
          frontWidth: 37,
          angleOffset: 180,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          isAutoDrone: false
        },
        {
          damage: 0.65,
          penetration: 1.85,
          bulletSpeed: 0.85,
          bulletSize: 1.15,
          reload: 2.4,
          spread: 0,
          recoil: 0,
          knockback: 1,
          launchSpeed: 1,
          bulletsPerShot: 1,
          lifetime: 9999,
          fireDelay: 0
        },
        {
          type: 'DRONE_SPAWNER',
          maxDrones: 6,
          isAutoDrone: false
        }
      )
    ],
    overrides: {
      cameraZoom: 0.78,
      isDroneClass: true,
      maxDrones: 6,
      firingMode: 'alternating',
      statLabelOverrides: {
        shellSpeed: 'Weapon Speed',
        shellPenetration: 'Weapon Penetration',
        shellDamage: 'Weapon Damage',
        reloadSpeed: 'Weapon Reload'
      }
    }
  },
  {
    key: 'salvo',
    name: 'Salvo',
    parents: ['machinegunner', 'rimfire'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Machine Gunner and Rimfire Tier 5 evolution combining Rimfire\'s extended twin inner Half Gunner mount with Machine Gunner\'s staggered flared side barrels.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildSalvoTurrets(),
    overrides: {
      cameraZoom: 0.78,
      firingMode: 'alternating'
    }
  },
  {
    key: 'machinevolley',
    name: 'Machine Volley',
    parents: ['machinegunner', 'volley'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Machine Gunner and Volley Tier 5 evolution widening all five staggered flared barrels to fire slightly larger, heavier-hitting rounds at a steadier pace.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildMachineGunnerFan([
      { width: 16, frontWidth: 34, length: 30, yOffset: -13, fireDelay: 0.6 },
      { width: 16, frontWidth: 34, length: 30, yOffset: 13, fireDelay: 0.8 },
      { width: 15, frontWidth: 35, length: 37, yOffset: -6.5, fireDelay: 0.2 },
      { width: 15, frontWidth: 35, length: 37, yOffset: 6.5, fireDelay: 0.4 },
      { width: 15, frontWidth: 36, length: 44, yOffset: 0, fireDelay: 0 }
    ], {
      bulletRadius: 11,
      damage: 0.44,
      penetration: 0.62,
      bulletSpeed: 1.08,
      bulletSize: 0.66,
      reload: 0.56,
      spread: 4.5,
      recoil: 0.18,
      knockback: 0.72,
      lifetime: 3.1,
      heatPerShot: 1.3,
      coolRate: 16,
      overheatLockoutTime: 2.0
    }),
    overrides: {
      cameraZoom: 0.78,
      firingMode: 'alternating'
    }
  },
  {
    key: 'stauncher',
    name: 'Stauncher',
    parents: ['machinegunner', 'sprayer'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Machine Gunner and Sprayer Tier 5 evolution threading an accurate straight center cannon through five staggered flared barrels to lace light, steady rounds into the rapid spray.',
    turretTransform: keepOnlyExtra,
    extraTurrets: [
      createBarrelTurret(
        {
          width: 18,
          length: 49,
          frontWidth: 18,
          angleOffset: 0,
          xOffset: 0,
          yOffset: 0,
          layer: -1,
          bulletRadius: 9
        },
        makeThermalBullet({
          damage: 0.22,
          penetration: 0.65,
          bulletSpeed: 1.22,
          bulletSize: 0.55,
          reload: 0.78,
          spread: 1.1,
          recoil: 0.12,
          knockback: 0.55,
          lifetime: 3.0,
          fireDelay: 0.5
        }),
        makeThermalWeapon(1.5, { coolRate: 16, overheatLockoutTime: 2.2 })
      ),
      ...buildMachineGunnerFan()
    ],
    overrides: {
      cameraZoom: 0.78,
      firingMode: 'alternating'
    }
  },
  {
    key: 'machinecorvette',
    name: 'Machine Corvette',
    parents: ['machinegunner', 'corvette'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Machine Gunner and Corvette Tier 5 evolution pairing five staggered flared front barrels with two angled inverted Swarm Spawners that drift up to 48 Swarm Drones diagonally outward.',
    turretTransform: keepOnlyExtra,
    extraTurrets: [
      ...buildCorvetteSwarmSpawners(),
      ...buildMachineGunnerFan()
    ],
    overrides: {
      cameraZoom: 0.76,
      isDroneClass: true,
      unlimitedDrones: true,
      manualDroneSpawn: true,
      maxDrones: 48,
      firingMode: 'alternating',
      droneOptions: {
        passiveForwardDrift: true
      },
      statLabelOverrides: {
        shellSpeed: 'Weapon Speed',
        shellPenetration: 'Weapon Penetration',
        shellDamage: 'Weapon Damage',
        reloadSpeed: 'Weapon Reload'
      }
    }
  },

  // Gunner Trapper Tier 5 evolutions
  {
    key: 'cleaver',
    name: 'Cleaver',
    parents: ['gunnertrapper', 'equalizer'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Gunner Trapper and Equalizer Tier 5 evolution replacing the twin front Half Gunner barrels with two Equalizer-style flared mini-trap launchers opposite the rear trap chute.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildCleaverTurrets(),
    overrides: { cameraZoom: 0.8, firingMode: 'alternating' }
  },
  {
    key: 'vallation',
    name: 'Vallation',
    parents: ['gunnertrapper', 'machinetrapper'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Gunner Trapper and Machine Trapper Tier 5 evolution pairing twin front Half Gunner barrels with a flared rear Machine Trapper launcher spraying wide-angle scatter traps.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildVallationTurrets(),
    overrides: { cameraZoom: 0.8, firingMode: 'alternating' }
  },
  {
    key: 'lure',
    name: 'Lure',
    parents: ['gunnertrapper', 'rimfire'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Gunner Trapper and Rimfire Tier 5 evolution replacing the twin nose cannons with Rimfire\'s four-barrel stepped front array opposite a reinforced rear trap launcher.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildLureTurrets(),
    overrides: { cameraZoom: 0.8, firingMode: 'alternating' }
  },
  {
    key: 'volleytrapper',
    name: 'Volley Trapper',
    parents: ['gunnertrapper', 'volley'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Gunner Trapper and Volley Tier 5 evolution widening the front twin barrels to Volley caliber opposite the standard flared rear trap launcher.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildVolleyTrapperTurrets(),
    overrides: { cameraZoom: 0.8, firingMode: 'alternating' }
  },
  {
    key: 'gunnerbuilder',
    name: 'Gunner Builder',
    parents: ['gunnertrapper', 'builder'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Gunner Trapper and Builder Tier 5 evolution pairing twin front Half Gunner barrels with a rear Builder launcher firing cursor-anchored concave octagonal Set Traps.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildGunnerBuilderTurrets(),
    overrides: { cameraZoom: 0.78, firingMode: 'alternating' }
  },
  {
    key: 'oracle',
    name: 'Oracle',
    parents: ['gunnertrapper', 'overtrapper'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Gunner Trapper and Overtrapper Tier 5 evolution flanking the rear trap launcher with two angled Overtrapper spawners maintaining 2 controllable and 2 auto-guided drones.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildOracleTurrets(),
    overrides: {
      cameraZoom: 0.78,
      isDroneClass: true,
      maxDrones: 4,
      firingMode: 'alternating',
      statLabelOverrides: {
        shellSpeed: 'Weapon Speed',
        shellPenetration: 'Weapon Penetration',
        shellDamage: 'Weapon Damage',
        reloadSpeed: 'Weapon Reload'
      }
    }
  },
  {
    key: 'gunnerpen',
    name: 'Gunner Pen',
    parents: ['gunnertrapper', 'pen'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Gunner Trapper and Pen Tier 5 evolution pairing twin front Half Gunner barrels with Pen\'s rear trap launcher housing a protruding cylindrical support cannon.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildGunnerPenTurrets(),
    overrides: { cameraZoom: 0.8, firingMode: 'alternating' }
  },
  {
    key: 'gunnermech',
    name: 'Gunner Mech',
    parents: ['gunnertrapper', 'mech'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Gunner Trapper and Mech Tier 5 evolution pairing twin front Half Gunner barrels with Mech\'s bisected rear launcher deploying auto-turret traps.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildGunnerMechTurrets(),
    overrides: { cameraZoom: 0.78, firingMode: 'alternating' }
  },
  {
    key: 'lavisher',
    name: 'Lavisher',
    parents: ['gunnertrapper', 'megatrapper'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Gunner Trapper and Mega Trapper Tier 5 evolution pairing twin front Half Gunner barrels with an enlarged rear Mega Trapper launching massive durable traps.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildLavisherTurrets(),
    overrides: { cameraZoom: 0.78, firingMode: 'alternating' }
  },
  {
    key: 'gunnertritrapper',
    name: 'Gunner Tri-Trapper',
    parents: ['gunnertrapper', 'tritrapper'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Gunner Trapper and Tri-Trapper Tier 5 evolution keeping the front twin Half Gunner barrels while mounting flared trap launchers across the rear and both side flanks.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildGunnerTriTrapperTurrets(),
    overrides: { cameraZoom: 0.78, firingMode: 'alternating' }
  },
  {
    key: 'dh98',
    name: 'DH.98',
    parents: ['gunnertrapper', 'booster'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Gunner Trapper Tier 5 evolution flanking the rear trap launcher with two angled high-recoil Propeller thrusters for nimble forward propulsion.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildDh98Turrets(),
    overrides: { cameraZoom: 0.78, speedMultiplier: 1.08, firingMode: 'alternating' }
  },
  {
    key: 'shuriken',
    name: 'Shuriken',
    parents: ['gunnertrapper', 'auto3'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Gunner Trapper and Auto 3 Tier 5 evolution mounting two independent rim-seated Auto Turrets at 90 and 270 degrees beside the front twin guns and rear trap launcher.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildShurikenTurrets(),
    overrides: { cameraZoom: 0.78, firingMode: 'alternating' }
  },
  {
    key: 'corvettetrapper',
    name: 'Corvette Trapper',
    parents: ['gunnertrapper', 'corvette'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Gunner Trapper and Corvette Tier 5 evolution pairing the standard Gunner Trapper front base with two diagonal Swarm Spawners connected straight to its housing corners opposite the rear trap launcher.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildCorvetteTrapperTurrets(),
    overrides: {
      cameraZoom: 0.78,
      isDroneClass: true,
      unlimitedDrones: true,
      manualDroneSpawn: true,
      maxDrones: 48,
      firingMode: 'alternating',
      droneOptions: {
        passiveForwardDrift: true
      },
      statLabelOverrides: {
        shellSpeed: 'Weapon Speed',
        shellPenetration: 'Weapon Penetration',
        shellDamage: 'Weapon Damage',
        reloadSpeed: 'Weapon Reload'
      }
    }
  },

  // Cyclone Tier 5 evolutions (unique internal keys avoid overwriting existing satellite tanks Tornado, Tempest, Whirlwind)
  {
    key: 'tornadocyclone',
    name: 'Tornado',
    searchAliases: ['tornado cyclone', 'volley cyclone', 'tornado'],
    parents: ['cyclone', 'volley'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Cyclone and Volley Tier 5 evolution widening all twelve radial Cyclone cannons to Volley caliber for heavier zero-recoil 360-degree triplet barrages.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildCycloneVolleyTurrets(),
    overrides: { cameraZoom: 0.82, firingMode: 'alternating' }
  },
  {
    key: 'duststorm',
    name: 'Dust Storm',
    parents: ['cyclone', 'cruiser'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Cyclone and Cruiser Tier 5 evolution alternating six Cyclone cannons with six inverted Swarm Drone spawners around the radial ring.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildDustStormTurrets(),
    overrides: {
      cameraZoom: 0.8,
      isDroneClass: true,
      unlimitedDrones: true,
      manualDroneSpawn: true,
      maxDrones: 48,
      firingMode: 'alternating',
      droneOptions: {
        passiveForwardDrift: true
      },
      statLabelOverrides: {
        shellSpeed: 'Weapon Speed',
        shellPenetration: 'Weapon Penetration',
        shellDamage: 'Weapon Damage',
        reloadSpeed: 'Weapon Reload'
      }
    }
  },
  {
    key: 'tempestcyclone',
    name: 'Tempest',
    searchAliases: ['tempest cyclone', 'tempest'],
    parents: ['cyclone', 'gunner'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Cyclone Tier 5 evolution packing eighteen slightly smaller barrels neatly edge-to-edge around the hull for dense zero-recoil radial fire.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildTempestCycloneTurrets(),
    overrides: { cameraZoom: 0.82, firingMode: 'alternating' }
  },
  {
    key: 'gale',
    name: 'Gale',
    parents: ['cyclone', 'octotank'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Cyclone and Octo Tank Tier 5 evolution keeping all eight heavy Octo Tank cannons underneath eight diagonal Cyclone barrels.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildGaleTurrets(),
    overrides: { cameraZoom: 0.82, firingMode: 'alternating' }
  },
  {
    key: 'whirlwindcyclone',
    name: 'Whirlwind',
    searchAliases: ['whirlwind cyclone', 'cyclone trapper', 'whirlwind'],
    parents: ['cyclone', 'equalizer'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Cyclone and Equalizer Tier 5 evolution replacing all twelve radial Cyclone cannons with flared mini-trap chutes firing alternating zero-recoil trap rings.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildWhirlwindCycloneTurrets(),
    overrides: { cameraZoom: 0.8, firingMode: 'alternating' }
  },
  {
    key: 'cyclic',
    name: 'Cyclic',
    parents: ['cyclone', 'overseer'],
    mode: 'a_only',
    tier: 4,
    reqLevel: 60,
    shopCost: 28000,
    desc: 'Cyclone and Overseer Tier 5 evolution crowning twelve radial Cyclone barrels with a normal-proportioned roof Drone Spawner maintaining up to 6 drones.',
    turretTransform: keepOnlyExtra,
    extraTurrets: buildCyclicTurrets(),
    overrides: {
      cameraZoom: 0.82,
      isDroneClass: true,
      maxDrones: 6,
      firingMode: 'alternating',
      statLabelOverrides: {
        shellSpeed: 'Weapon Speed',
        shellPenetration: 'Weapon Penetration',
        shellDamage: 'Weapon Damage',
        reloadSpeed: 'Weapon Reload'
      }
    }
  }
];

function buildAuto4TwinMount(angleOffset, idx, opts = {}) {
  const {
    groupPrefix = 'auto4',
    xOffset = 13.5,
    mountRadius = 17,
    width = 10,
    length = 26,
    frontWidth = width,
    barrelYOffset = 5.2,
    layer = 0,
    autoFov = 170,
    bullet = {},
    heatPerShot = 1.0,
    coolRate = 16,
    fireDelayOffset = 0,
    recoil = 0.08
  } = opts;
  const group = `${groupPrefix}_${idx}`;
  return [-barrelYOffset, barrelYOffset].map((yOff, bIdx) =>
    createBarrelTurret(
      {
        width,
        length,
        frontWidth,
        angleOffset,
        xOffset,
        yOffset: 0,
        barrelYOffset: yOff,
        layer,
        isAutoTurret: true,
        hideMount: bIdx === 0,
        autoGroup: group,
        mountRadius
      },
      makeThermalBullet({
        damage: 0.36,
        penetration: 0.52,
        bulletSpeed: 1.2,
        bulletSize: 0.9,
        reload: 1.0,
        spread: 0.6,
        recoil,
        knockback: 0.7,
        lifetime: 3.0,
        ...bullet,
        fireDelay: Number(((fireDelayOffset + bIdx * 0.5) % 1).toFixed(3))
      }),
      makeThermalWeapon(heatPerShot, { coolRate, autoFov })
    )
  );
}

function buildBatter4Mount(angleOffset, idx) {
  const group = `batter4_${idx}`;
  const barrels = [0, 1, 2].map((rotaryIndex) =>
    createBarrelTurret(
      {
        width: 5.6,
        length: 28.5,
        frontWidth: 5.6,
        angleOffset,
        xOffset: 13.5,
        yOffset: 0,
        barrelYOffset: 0,
        bulletRadius: 3.0,
        layer: -1,
        rotaryIndex,
        isAutoTurret: true,
        hideMount: true,
        autoGroup: group,
        mountRadius: 16.5,
        barrelRecoilAmount: 3,
        barrelRecoilDecay: 22
      },
      makeThermalBullet({
        damage: 0.3,
        penetration: 0.42,
        bulletSpeed: 1.48,
        bulletSize: 0.76,
        reload: 0.58,
        spread: 0.9,
        recoil: 0.03,
        knockback: 0.5,
        lifetime: 3.0,
        fireDelay: Number((rotaryIndex / 3).toFixed(3))
      }),
      makeThermalWeapon(1.15, { coolRate: 18, autoFov: 170 })
    )
  );
  const dummyBullet = { damage: 0, penetration: 0, bulletSpeed: 1, bulletSize: 1, reload: 1, spread: 0, recoil: 0, knockback: 0, launchSpeed: 1, bulletsPerShot: 0, lifetime: 1, fireDelay: 0 };
  const shroud = createBarrelTurret(
    {
      width: 22,
      length: 8,
      frontWidth: 16,
      angleOffset,
      xOffset: 13.5,
      yOffset: 0,
      barrelXOffset: 12,
      layer: 0,
      isAutoTurret: true,
      hideMount: true,
      autoGroup: group,
      mountRadius: 16.5,
      shootsBullet: false,
      playsRecoil: false
    },
    dummyBullet
  );
  const collar = createBarrelTurret(
    {
      width: 21,
      length: 4.5,
      frontWidth: 21,
      angleOffset,
      xOffset: 13.5,
      yOffset: 0,
      barrelXOffset: 17,
      layer: 0,
      isAutoTurret: true,
      hideMount: false,
      autoGroup: group,
      mountRadius: 16.5,
      shootsBullet: false,
      playsRecoil: false
    },
    dummyBullet
  );
  return [...barrels, shroud, collar];
}

function buildEqualizer4Mount(angleOffset, idx) {
  const group = `equalizer4_${idx}`;
  const dummyBullet = { damage: 1, penetration: 1, bulletSpeed: 1, bulletSize: 1, reload: 1.05, spread: 1, recoil: 0, knockback: 1, launchSpeed: 1, bulletsPerShot: 1, lifetime: 14, fireDelay: 0 };
  return [-6.6, 6.6].flatMap((yOff, bIdx) => [
    createBarrelTurret(
      {
        width: 7.2,
        length: 20,
        frontWidth: 7.2,
        angleOffset,
        xOffset: 13.5,
        yOffset: 0,
        barrelYOffset: yOff,
        layer: -1,
        isAutoTurret: true,
        hideMount: true,
        autoGroup: group,
        mountRadius: 17,
        shootsBullet: false,
        playsRecoil: true,
        barrelRecoilAmount: 3.5,
        barrelRecoilDecay: 20
      },
      { ...dummyBullet, fireDelay: bIdx * 0.5 }
    ),
    createBarrelTurret(
      {
        width: 7.2,
        length: 7.5,
        frontWidth: 11.8,
        angleOffset,
        xOffset: 13.5,
        yOffset: 0,
        barrelXOffset: 20,
        barrelYOffset: yOff,
        layer: -1,
        isAutoTurret: true,
        hideMount: bIdx === 0,
        autoGroup: group,
        mountRadius: 17,
        shootsBullet: true,
        playsRecoil: true,
        barrelRecoilAmount: 3.5,
        barrelRecoilDecay: 20
      },
      makeThermalBullet({
        damage: 0.44,
        penetration: 1.65,
        bulletSpeed: 2.0,
        bulletSize: 0.96,
        reload: 1.05,
        spread: 1.8,
        recoil: 0.05,
        knockback: 0.65,
        lifetime: 14,
        bulletShape: 'trap',
        bulletSides: 3,
        bulletInnerRadius: 0.4,
        bulletAngleOffset: 0,
        fireDelay: bIdx * 0.5
      }),
      makeThermalWeapon(1.2, { coolRate: 16, isTrap: true, autoFov: 170 })
    )
  ]);
}

function buildChiselTurrets() {
  const dummyBullet = { damage: 0, penetration: 0, bulletSpeed: 1, bulletSize: 1, reload: 1, spread: 0, recoil: 0, knockback: 0, launchSpeed: 1, bulletsPerShot: 0, lifetime: 1, fireDelay: 0 };
  const arm = createBarrelTurret(
    { width: 24, length: 114, frontWidth: 24, angleOffset: 0, xOffset: 0, yOffset: 0, layer: 0, shootsBullet: false, playsRecoil: false },
    dummyBullet
  );
  const breech = createBarrelTurret(
    { width: 48, length: 32, frontWidth: 24, angleOffset: 0, xOffset: 0, yOffset: 0, layer: 0, shootsBullet: false, playsRecoil: false },
    dummyBullet
  );
  const mounts = [40, 62, 84, 106].flatMap((xOffset, idx) =>
    buildAuto4TwinMount(0, idx, {
      groupPrefix: 'chisel',
      xOffset,
      mountRadius: 9,
      width: 6.2,
      length: 18,
      barrelYOffset: 3.2,
      layer: 1,
      autoFov: 360,
      bullet: { damage: 0.34, penetration: 0.54, bulletSize: 0.82, reload: 0.92, spread: 0.5 },
      heatPerShot: 1.15,
      coolRate: 16
    })
  );
  return [arm, breech, ...mounts];
}

function buildMachineGunnerFan(
  barrels = [
    { width: 14, frontWidth: 30, length: 28, yOffset: -13, fireDelay: 0.6 },
    { width: 14, frontWidth: 30, length: 28, yOffset: 13, fireDelay: 0.8 },
    { width: 12, frontWidth: 31, length: 35, yOffset: -6.5, fireDelay: 0.2 },
    { width: 12, frontWidth: 31, length: 35, yOffset: 6.5, fireDelay: 0.4 },
    { width: 12, frontWidth: 32, length: 42, yOffset: 0, fireDelay: 0 }
  ],
  opts = {}
) {
  const {
    angleOffset = 0,
    layer = 0,
    bulletRadius = 9,
    damage = 0.34,
    penetration = 0.48,
    bulletSpeed = 1.1,
    bulletSize = 0.54,
    reload = 0.5,
    spread = 5.2,
    recoil = 0.14,
    knockback = 0.55,
    lifetime = 3.0,
    heatPerShot = 1.1,
    coolRate = 16,
    overheatLockoutTime = 2.0
  } = opts;
  return barrels.map(({ width, frontWidth, length, yOffset, fireDelay }) =>
    createBarrelTurret(
      {
        width,
        length,
        frontWidth,
        angleOffset,
        xOffset: 0,
        yOffset,
        layer,
        bulletRadius
      },
      makeThermalBullet({
        damage,
        penetration,
        bulletSpeed,
        bulletSize,
        reload,
        spread,
        recoil,
        knockback,
        lifetime,
        fireDelay
      }),
      makeThermalWeapon(heatPerShot, { coolRate, overheatLockoutTime })
    )
  );
}

function buildContrivanceTurrets() {
  const specs = [
    { width: 12, midWidth: 21, baseLength: 22, tipLength: 7, tipBaseWidth: 21, frontWidth: 30, yOffset: -13, fireDelay: 0.6 },
    { width: 12, midWidth: 21, baseLength: 22, tipLength: 7, tipBaseWidth: 21, frontWidth: 30, yOffset: 13, fireDelay: 0.8 },
    { width: 11, midWidth: 21, baseLength: 29, tipLength: 7, tipBaseWidth: 21, frontWidth: 31, yOffset: -6.5, fireDelay: 0.2 },
    { width: 11, midWidth: 21, baseLength: 29, tipLength: 7, tipBaseWidth: 21, frontWidth: 31, yOffset: 6.5, fireDelay: 0.4 },
    { width: 11, midWidth: 22, baseLength: 36, tipLength: 7, tipBaseWidth: 22, frontWidth: 32, yOffset: 0, fireDelay: 0 }
  ];
  return specs.flatMap(({ width, midWidth, baseLength, tipLength, tipBaseWidth, frontWidth, yOffset, fireDelay }) => [
    createBarrelTurret(
      {
        width,
        length: baseLength,
        frontWidth: midWidth,
        angleOffset: 0,
        xOffset: 0,
        yOffset,
        layer: 0,
        shootsBullet: false,
        playsRecoil: true,
        barrelRecoilAmount: 4,
        barrelRecoilDecay: 20
      },
      {
        damage: 1,
        penetration: 1,
        bulletSpeed: 1,
        bulletSize: 1,
        reload: 0.68,
        spread: 1,
        recoil: 0,
        knockback: 1,
        launchSpeed: 1,
        bulletsPerShot: 1,
        lifetime: 14,
        fireDelay
      }
    ),
    createBarrelTurret(
      {
        width: tipBaseWidth,
        length: tipLength,
        frontWidth,
        angleOffset: 0,
        xOffset: baseLength,
        yOffset,
        layer: 0,
        shootsBullet: true,
        playsRecoil: true,
        barrelRecoilAmount: 4,
        barrelRecoilDecay: 20
      },
      makeThermalBullet({
        damage: 0.46,
        penetration: 1.55,
        bulletSpeed: 2.05,
        bulletSize: 0.96,
        reload: 0.68,
        spread: 5.0,
        recoil: 0.08,
        knockback: 0.65,
        lifetime: 14,
        fireDelay,
        bulletShape: 'trap',
        bulletSides: 3,
        bulletInnerRadius: 0.4,
        bulletAngleOffset: 0
      }),
      makeThermalWeapon(1.25, { coolRate: 16.5, overheatLockoutTime: 2.0, isTrap: true })
    )
  ]);
}

function buildSalvoTurrets() {
  const sideFlared = buildMachineGunnerFan([
    { width: 14, frontWidth: 30, length: 28, yOffset: -15, fireDelay: 0.6 },
    { width: 14, frontWidth: 30, length: 28, yOffset: 15, fireDelay: 0.8 },
    { width: 12, frontWidth: 31, length: 35, yOffset: -9.5, fireDelay: 0.2 },
    { width: 12, frontWidth: 31, length: 35, yOffset: 9.5, fireDelay: 0.4 }
  ], {
    layer: -1,
    bulletRadius: 9,
    damage: 0.34,
    penetration: 0.48,
    bulletSpeed: 1.1,
    bulletSize: 0.54,
    reload: 0.54,
    spread: 5.0,
    recoil: 0.12,
    knockback: 0.55,
    heatPerShot: 1.15
  });
  const innerRimfire = [-6.5, 6.5].map((yOffset, idx) =>
    createBarrelTurret(
      {
        width: 9,
        length: 48,
        frontWidth: 9,
        angleOffset: 0,
        xOffset: 0,
        yOffset,
        layer: -1
      },
      makeThermalBullet({
        damage: 0.52,
        penetration: 0.95,
        bulletSpeed: 1.3,
        bulletSize: 0.9,
        reload: 0.9,
        spread: 1.2,
        recoil: 0.1,
        knockback: 0.6,
        lifetime: 3.0,
        fireDelay: idx * 0.5
      }),
      makeThermalWeapon(2.2, { coolRate: 17, overheatLockoutTime: 2.0 })
    )
  );
  const centerBase = createBarrelTurret(
    {
      width: 28,
      length: 33,
      frontWidth: 28,
      angleOffset: 0,
      xOffset: 0,
      yOffset: 0,
      layer: 0,
      shootsBullet: false,
      playsRecoil: false
    }
  );
  return [...sideFlared, ...innerRimfire, centerBase];
}

function buildCorvetteSwarmSpawners() {
  return [
    { angleOffset: -49.4, yOffset: 7.65, fireDelay: 0 },
    { angleOffset: 49.4, yOffset: -7.65, fireDelay: 0.5 }
  ].map(({ angleOffset, yOffset, fireDelay }) =>
    createBarrelTurret(
      {
        width: 16,
        length: 39.5,
        frontWidth: 9.22,
        angleOffset,
        xOffset: 0,
        yOffset,
        layer: -1,
        barrelRecoilAmount: 3.5,
        isAutoDrone: false
      },
      {
        damage: 0.16,
        penetration: 0.8,
        bulletSpeed: 1.45,
        bulletSize: 0.6,
        reload: 0.6,
        spread: 0.24,
        recoil: 0,
        knockback: 0.45,
        launchSpeed: 1,
        bulletsPerShot: 1,
        lifetime: 1.5,
        fireDelay
      },
      {
        type: 'DRONE_SPAWNER',
        maxDrones: 48,
        isAutoDrone: false,
        manualDroneSpawn: true,
        droneLifetimePenScale: 0.16
      }
    )
  );
}

function buildGtFrontTwin(opts = {}) {
  const {
    width = 9,
    length = 44,
    yOffsets = [-6.5, 6.5],
    housingWidth = 28,
    housingLength = 30,
    includeHousing = true,
    bulletOverrides = {},
    heatPerShot = 3,
    coolRate = 16
  } = opts;
  const barrels = yOffsets.map((yOffset, idx) =>
    createBarrelTurret(
      {
        width,
        length,
        frontWidth: width,
        angleOffset: 0,
        xOffset: 0,
        yOffset,
        layer: -1
      },
      makeThermalBullet({
        damage: 0.5,
        penetration: 1,
        bulletSpeed: 1.3,
        bulletSize: 0.9,
        reload: 0.9,
        spread: 1.4,
        recoil: 0.1,
        knockback: 0.6,
        lifetime: 3.0,
        ...bulletOverrides,
        fireDelay: idx * 0.5
      }),
      makeThermalWeapon(heatPerShot, { coolRate, overheatLockoutTime: 2.0 })
    )
  );
  if (!includeHousing) return barrels;
  const housing = createBarrelTurret({
    width: housingWidth,
    length: housingLength,
    frontWidth: housingWidth,
    angleOffset: 0,
    xOffset: 0,
    yOffset: 0,
    layer: 0,
    shootsBullet: false,
    playsRecoil: true
  });
  return [...barrels, housing];
}

function buildGtRearTrapper(angleOffset = 180, opts = {}) {
  const {
    shaftWidth = 24,
    shaftLength = 30,
    frontWidth = 44,
    mouthLength = 15,
    reload = 1.1,
    damage = 1.4,
    penetration = 5.4,
    bulletSpeed = 2.2,
    bulletSize = 1.45,
    spread = 1.5,
    recoil = 0.45,
    knockback = 1.2,
    lifetime = 22,
    maxRack = 4,
    refillSpeed = 0.9,
    fireDelay = 0
  } = opts;
  return [
    createBarrelTurret(
      {
        width: shaftWidth,
        length: shaftLength,
        frontWidth: shaftWidth,
        angleOffset,
        xOffset: 0,
        yOffset: 0,
        layer: 0,
        shootsBullet: false,
        playsRecoil: true
      },
      { damage: 1, penetration: 1, bulletSpeed: 1, bulletSize: 1, reload, spread: 1, recoil: 0, knockback: 1, launchSpeed: 1, bulletsPerShot: 1, lifetime, fireDelay }
    ),
    createBarrelTurret(
      {
        width: shaftWidth,
        length: mouthLength,
        frontWidth,
        angleOffset,
        xOffset: shaftLength,
        yOffset: 0,
        layer: 0,
        shootsBullet: true,
        playsRecoil: true
      },
      {
        damage,
        penetration,
        bulletSpeed,
        bulletSize,
        reload,
        spread,
        recoil,
        knockback,
        launchSpeed: 1,
        bulletsPerShot: 1,
        lifetime,
        fireDelay,
        bulletShape: 'trap',
        bulletSides: 3,
        bulletInnerRadius: 0.4,
        bulletAngleOffset: 0
      },
      {
        type: 'READY_RACK',
        isTrap: true,
        maxRack,
        refillSpeed
      }
    )
  ];
}

function buildCleaverTurrets() {
  const frontMiniTraps = [-8, 8].flatMap((yOffset, idx) => {
    const fireDelay = idx * 0.5;
    return [
      createBarrelTurret(
        {
          width: 9,
          length: 37,
          frontWidth: 9,
          angleOffset: 0,
          xOffset: 0,
          yOffset,
          layer: -1,
          shootsBullet: false,
          playsRecoil: true
        },
        { damage: 1, penetration: 1, bulletSpeed: 1, bulletSize: 1, reload: 0.88, spread: 1, recoil: 0, knockback: 1, launchSpeed: 1, bulletsPerShot: 1, lifetime: 14, fireDelay }
      ),
      createBarrelTurret(
        {
          width: 9,
          length: 7,
          frontWidth: 15,
          angleOffset: 0,
          xOffset: 37,
          yOffset,
          layer: -1,
          shootsBullet: true,
          playsRecoil: true
        },
        makeThermalBullet({
          damage: 0.62,
          penetration: 2.1,
          bulletSpeed: 2.2,
          bulletSize: 1.25,
          reload: 0.88,
          spread: 1.8,
          recoil: 0.08,
          knockback: 0.7,
          lifetime: 14,
          fireDelay,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.4,
          bulletAngleOffset: 0
        }),
        makeThermalWeapon(1.9, { isTrap: true, coolRate: 16, overheatLockoutTime: 2.0 })
      )
    ];
  });
  const frontHousing = createBarrelTurret({
    width: 28,
    length: 30,
    frontWidth: 28,
    angleOffset: 0,
    xOffset: 0,
    yOffset: 0,
    layer: 0,
    shootsBullet: false,
    playsRecoil: true
  });
  return [...frontMiniTraps, frontHousing, ...buildGtRearTrapper(180)];
}

function buildVallationTurrets() {
  const front = buildGtFrontTwin();
  const rearShaft = createBarrelTurret(
    {
      width: 20,
      length: 34,
      frontWidth: 30,
      angleOffset: 180,
      xOffset: 0,
      yOffset: 0,
      layer: 0,
      shootsBullet: false,
      playsRecoil: true
    },
    { damage: 1, penetration: 1, bulletSpeed: 1, bulletSize: 1, reload: 0.42, spread: 6, recoil: 0, knockback: 1, launchSpeed: 1, bulletsPerShot: 1, lifetime: 14, fireDelay: 0 }
  );
  const rearMouth = createBarrelTurret(
    {
      width: 30,
      length: 13,
      frontWidth: 46,
      angleOffset: 180,
      xOffset: 34,
      yOffset: 0,
      layer: 0,
      shootsBullet: true,
      playsRecoil: true
    },
    makeThermalBullet({
      damage: 0.95,
      penetration: 3.4,
      bulletSpeed: 2.35,
      bulletSize: 1.25,
      reload: 0.42,
      spread: 6,
      recoil: 0.4,
      knockback: 1.05,
      lifetime: 14,
      fireDelay: 0,
      bulletShape: 'trap',
      bulletSides: 3,
      bulletInnerRadius: 0.4,
      bulletAngleOffset: 0
    }),
    makeThermalWeapon(3.8, { isTrap: true, coolRate: 16 })
  );
  return [...front, rearShaft, rearMouth];
}

function buildLureTurrets() {
  const outer = [-17, 17].map((yOffset, idx) =>
    createBarrelTurret(
      { width: 11, length: 30, frontWidth: 11, angleOffset: 0, xOffset: 0, yOffset, layer: -1 },
      makeThermalBullet({
        damage: 0.46,
        penetration: 0.85,
        bulletSpeed: 1.25,
        bulletSize: 0.88,
        reload: 0.9,
        spread: 1.4,
        recoil: 0.08,
        knockback: 0.58,
        lifetime: 3.0,
        fireDelay: 0.25 + idx * 0.5
      }),
      makeThermalWeapon(2.2, { coolRate: 16, overheatLockoutTime: 2.0 })
    )
  );
  const inner = buildGtFrontTwin({ length: 46, housingLength: 33 });
  return [...outer, ...inner, ...buildGtRearTrapper(180)];
}

function buildVolleyTrapperTurrets() {
  const front = buildGtFrontTwin({
    width: 12,
    length: 44,
    yOffsets: [-7.5, 7.5],
    housingWidth: 30,
    housingLength: 30,
    bulletOverrides: {
      damage: 0.56,
      penetration: 1.05,
      bulletSpeed: 1.24,
      bulletSize: 1.0,
      reload: 0.96,
      spread: 1.5,
      recoil: 0.13,
      knockback: 0.72
    },
    heatPerShot: 2.8
  });
  return [...front, ...buildGtRearTrapper(180)];
}

function buildGunnerBuilderTurrets() {
  const front = buildGtFrontTwin();
  const rearShaft = createBarrelTurret(
    { width: 29, length: 36, frontWidth: 29, angleOffset: 180, xOffset: 0, yOffset: 0, layer: 0, shootsBullet: false, playsRecoil: true },
    { damage: 1, penetration: 1, bulletSpeed: 1, bulletSize: 1, reload: 1.15, spread: 1, recoil: 0, knockback: 1, launchSpeed: 1, bulletsPerShot: 1, lifetime: 24, fireDelay: 0 }
  );
  const rearMouth = createBarrelTurret(
    { width: 29, length: 9, frontWidth: 37, angleOffset: 180, xOffset: 36, yOffset: 0, layer: 0, shootsBullet: true, playsRecoil: true },
    {
      damage: 2.15,
      penetration: 8.5,
      bulletSpeed: 0.8,
      bulletSize: 1.25,
      reload: 1.15,
      spread: 0.35,
      recoil: 0.65,
      knockback: 1.35,
      launchSpeed: 1,
      bulletsPerShot: 1,
      lifetime: 30,
      fireDelay: 0,
      bulletShape: 'trap',
      bulletSides: 4,
      bulletInnerRadius: 0.58,
      bulletAngleOffset: 0.7853981633974483
    },
    {
      type: 'READY_RACK',
      isTrap: true,
      maxRack: 4,
      refillSpeed: 0.95,
      isSetTrap: true,
      setTrapClingDuration: 2.4,
      setTrapMaxRange: 760
    }
  );
  return [...front, rearShaft, rearMouth];
}

function buildOracleTurrets() {
  const front = buildGtFrontTwin();
  const rearSpawners = [
    { angleOffset: 125, isAutoDrone: false, fireDelay: 0 },
    { angleOffset: -125, isAutoDrone: true, fireDelay: 0.5 }
  ].map(({ angleOffset, isAutoDrone, fireDelay }) =>
    createBarrelTurret(
      {
        width: 20,
        length: 35,
        frontWidth: 37,
        angleOffset,
        xOffset: 0,
        yOffset: 0,
        layer: -1,
        isAutoDrone
      },
      {
        damage: 0.7,
        penetration: 2,
        bulletSpeed: 0.9,
        bulletSize: 1.2,
        reload: 2.5,
        spread: 0,
        recoil: 0,
        knockback: 1,
        launchSpeed: 1,
        bulletsPerShot: 1,
        lifetime: 9999,
        fireDelay
      },
      {
        type: 'DRONE_SPAWNER',
        maxDrones: 4,
        maxDronesForType: 2,
        isAutoDrone
      }
    )
  );
  return [...rearSpawners, ...front, ...buildGtRearTrapper(180)];
}

function buildGunnerPenTurrets() {
  const front = buildGtFrontTwin();
  const rearInnerGun = createBarrelTurret(
    { width: 20, length: 53, frontWidth: 20, angleOffset: 180, xOffset: 0, yOffset: 0, layer: -1 },
    makeThermalBullet({
      damage: 0.34,
      penetration: 0.72,
      bulletSpeed: 1.12,
      bulletSize: 0.65,
      reload: 0.78,
      spread: 1.1,
      recoil: 0.18,
      knockback: 0.65,
      lifetime: 3.0,
      fireDelay: 0.5
    }),
    makeThermalWeapon(1.6, { coolRate: 16, overheatLockoutTime: 2.0 })
  );
  const rearTrap = buildGtRearTrapper(180, {
    shaftWidth: 20,
    shaftLength: 30,
    frontWidth: 38,
    mouthLength: 14,
    reload: 0.85,
    damage: 1.35,
    penetration: 4.3,
    bulletSpeed: 2.15,
    bulletSize: 1.4,
    spread: 1.4,
    recoil: 0.4,
    knockback: 1.15,
    lifetime: 20,
    maxRack: 5,
    refillSpeed: 1.0
  });
  return [...front, rearInnerGun, ...rearTrap];
}

function buildGunnerMechTurrets() {
  const front = buildGtFrontTwin();
  const mechBack = createBarrelTurret(
    { width: 20, length: 37, frontWidth: 20, angleOffset: 180, xOffset: 0, yOffset: 0, layer: -2, shootsBullet: false, playsRecoil: true },
    { damage: 1, penetration: 1, bulletSpeed: 1, bulletSize: 1, reload: 0.92, spread: 1.4, recoil: 0, knockback: 1, launchSpeed: 1, bulletsPerShot: 1, lifetime: 18, fireDelay: 0 }
  );
  const mechShaft = createBarrelTurret(
    { width: 28, length: 30, frontWidth: 28, angleOffset: 180, xOffset: 0, yOffset: 0, layer: -1, shootsBullet: false, playsRecoil: true },
    { damage: 1, penetration: 1, bulletSpeed: 1, bulletSize: 1, reload: 0.92, spread: 1.4, recoil: 0, knockback: 1, launchSpeed: 1, bulletsPerShot: 1, lifetime: 18, fireDelay: 0 }
  );
  const mechMouth = createBarrelTurret(
    { width: 28, length: 14, frontWidth: 42, angleOffset: 180, xOffset: 35, yOffset: 0, layer: -1, shootsBullet: true, playsRecoil: true },
    {
      damage: 1.15,
      penetration: 3.7,
      bulletSpeed: 2.1,
      bulletSize: 1.4,
      reload: 0.92,
      spread: 1.4,
      recoil: 0.4,
      knockback: 1.1,
      launchSpeed: 1,
      bulletsPerShot: 1,
      lifetime: 18,
      fireDelay: 0,
      bulletShape: 'trap',
      bulletSides: 3,
      bulletInnerRadius: 0.4,
      bulletAngleOffset: 0
    },
    {
      type: 'READY_RACK',
      isTrap: true,
      maxRack: 5,
      refillSpeed: 0.98,
      trapAutoTurret: {
        isAutoTurret: true,
        uncontrolled: true,
        hideMount: false,
        layer: 1,
        mountRadiusScale: 0.36,
        widthScale: 0.42,
        frontWidthScale: 0.42,
        lengthScale: 0.88,
        angleOffset: 0,
        recoilDistance: 2.6,
        maxRecoilRatio: 0.22,
        shotKick: 0,
        turnSpeed: 9.5,
        autoRange: 380,
        autoFov: 360,
        strokeWidth: 2.2,
        damage: 0.19,
        penetration: 0.26,
        bulletSpeed: 0.88,
        bulletRadius: 4,
        fireRateTicks: 92,
        lifetime: 1.15
      }
    }
  );
  return [...front, mechBack, mechShaft, mechMouth];
}

function buildLavisherTurrets() {
  const front = buildGtFrontTwin();
  const megaRear = buildGtRearTrapper(180, {
    shaftWidth: 34,
    shaftLength: 30,
    frontWidth: 58,
    mouthLength: 18,
    reload: 1.35,
    damage: 2.4,
    penetration: 6.5,
    bulletSpeed: 2.5,
    bulletSize: 1.55,
    spread: 1.2,
    recoil: 1.25,
    knockback: 0.9,
    lifetime: 14,
    maxRack: 3,
    refillSpeed: 0.85
  });
  return [...front, ...megaRear];
}

function buildGunnerTriTrapperTurrets() {
  const front = buildGtFrontTwin();
  const traps = [90, 180, -90].flatMap((angleOffset, idx) =>
    buildGtRearTrapper(angleOffset, {
      shaftWidth: 20,
      shaftLength: 30,
      frontWidth: 38,
      mouthLength: 14,
      reload: 0.95,
      damage: 1.25,
      penetration: 4.5,
      bulletSpeed: 2.15,
      bulletSize: 1.35,
      spread: 1.5,
      recoil: 0,
      knockback: 1.15,
      lifetime: 18,
      maxRack: 4,
      refillSpeed: 0.95,
      fireDelay: Number((idx * 0.333).toFixed(3))
    })
  );
  return [...front, ...traps];
}

function buildDh98Turrets() {
  const front = buildGtFrontTwin();
  const propellers = [135, -135].map((angleOffset, idx) =>
    createBarrelTurret(
      { width: 20, length: 40, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0, layer: -1 },
      makeThermalBullet({
        damage: 0.24,
        penetration: 0.28,
        bulletSpeed: 1.0,
        bulletSize: 0.95,
        reload: 0.95,
        spread: 1.1,
        recoil: 0.65,
        knockback: 0.7,
        lifetime: 2.2,
        fireDelay: idx * 0.5
      }),
      makeThermalWeapon(1.2, { coolRate: 18, overheatLockoutTime: 1.8 })
    )
  );
  return [...propellers, ...front, ...buildGtRearTrapper(180)];
}

function buildShurikenTurrets() {
  const front = buildGtFrontTwin();
  const sideAutos = [90, -90].map((angleOffset) =>
    createBarrelTurret(
      {
        width: 15,
        length: 26,
        frontWidth: 15,
        angleOffset,
        xOffset: 25,
        yOffset: 0,
        layer: 0,
        isAutoTurret: true,
        uncontrolled: true,
        mountRadius: 11,
        autoFov: 170
      },
      makeThermalBullet({
        damage: 0.45,
        penetration: 0.5,
        bulletSpeed: 1.2,
        bulletSize: 1.0,
        reload: 0.95,
        spread: 0.5,
        recoil: 0.12,
        knockback: 0.75,
        lifetime: 2.8,
        fireDelay: 0
      }),
      makeThermalWeapon(2.0, { coolRate: 16, overheatLockoutTime: 2.0, autoFov: 170 })
    )
  );
  return [...front, ...buildGtRearTrapper(180), ...sideAutos];
}

function buildCorvetteTrapperTurrets() {
  const spawners = [
    { angleOffset: -45, yOffset: 5.31, fireDelay: 0 },
    { angleOffset: 45, yOffset: -5.31, fireDelay: 0.5 }
  ].map(({ angleOffset, yOffset, fireDelay }) =>
    createBarrelTurret(
      {
        width: 16,
        length: 31.11,
        frontWidth: 12,
        angleOffset,
        xOffset: 0,
        yOffset,
        layer: -1,
        barrelRecoilAmount: 3.5,
        isAutoDrone: false
      },
      {
        damage: 0.16,
        penetration: 0.8,
        bulletSpeed: 1.45,
        bulletSize: 0.6,
        reload: 0.6,
        spread: 0.24,
        recoil: 0,
        knockback: 0.45,
        launchSpeed: 1,
        bulletsPerShot: 1,
        lifetime: 1.5,
        fireDelay
      },
      {
        type: 'DRONE_SPAWNER',
        maxDrones: 48,
        isAutoDrone: false,
        manualDroneSpawn: true,
        droneLifetimePenScale: 0.16
      }
    )
  );
  const frontInner = buildGtFrontTwin();
  return [...spawners, ...frontInner, ...buildGtRearTrapper(180)];
}

function buildCycloneRing(opts = {}) {
  const {
    count = 12,
    startAngle = 0,
    width = 12,
    frontWidth = width,
    length = 37,
    layer = 0,
    bullet = {},
    heatPerShot = 0.85,
    coolRate = 16,
    delayStep = 4
  } = opts;
  return Array.from({ length: count }, (_, idx) => {
    const angleOffset = Number((startAngle + idx * (360 / count)).toFixed(2));
    const phase = Math.floor(idx / Math.max(1, count / delayStep)) / delayStep;
    return createBarrelTurret(
      { width, length, frontWidth, angleOffset, xOffset: 0, yOffset: 0, layer },
      makeThermalBullet({
        damage: 0.48,
        penetration: 0.65,
        bulletSpeed: 1.05,
        bulletSize: 0.9,
        reload: 1.0,
        spread: 1.0,
        recoil: 0,
        knockback: 0.6,
        lifetime: 3.0,
        ...bullet,
        fireDelay: Number((phase % 1).toFixed(3))
      }),
      makeThermalWeapon(heatPerShot, { coolRate, overheatLockoutTime: 2.0 })
    );
  });
}

function buildCycloneVolleyTurrets() {
  return buildCycloneRing({
    count: 12,
    width: 14,
    length: 37,
    bullet: {
      damage: 0.58,
      penetration: 0.72,
      bulletSpeed: 1.08,
      bulletSize: 0.94,
      reload: 0.98,
      spread: 1.5,
      knockback: 0.72
    },
    heatPerShot: 1.15
  });
}

function buildDustStormTurrets() {
  const guns = Array.from({ length: 6 }, (_, idx) =>
    createBarrelTurret(
      { width: 12, length: 37, frontWidth: 12, angleOffset: idx * 60, xOffset: 0, yOffset: 0, layer: 0 },
      makeThermalBullet({
        damage: 0.48,
        penetration: 0.65,
        bulletSpeed: 1.05,
        bulletSize: 0.9,
        reload: 0.9,
        spread: 1.0,
        recoil: 0,
        knockback: 0.6,
        lifetime: 3.0,
        fireDelay: Number(((idx % 2) * 0.5).toFixed(3))
      }),
      makeThermalWeapon(0.85, { coolRate: 16, overheatLockoutTime: 2.0 })
    )
  );
  const spawners = Array.from({ length: 6 }, (_, idx) =>
    createBarrelTurret(
      {
        width: 18,
        length: 34,
        frontWidth: 11,
        angleOffset: 30 + idx * 60,
        xOffset: 0,
        yOffset: 0,
        layer: -1,
        barrelRecoilAmount: 3.0,
        isAutoDrone: false
      },
      {
        damage: 0.16,
        penetration: 0.78,
        bulletSpeed: 1.4,
        bulletSize: 0.56,
        reload: 0.85,
        spread: 0.24,
        recoil: 0,
        knockback: 0.42,
        launchSpeed: 1,
        bulletsPerShot: 1,
        lifetime: 1.5,
        fireDelay: Number((0.25 + (idx % 2) * 0.5).toFixed(3))
      },
      {
        type: 'DRONE_SPAWNER',
        maxDrones: 48,
        isAutoDrone: false,
        manualDroneSpawn: true,
        droneLifetimePenScale: 0.16
      }
    )
  );
  return [...spawners, ...guns];
}

function buildTempestCycloneTurrets() {
  return buildCycloneRing({
    count: 18,
    width: 8.5,
    length: 35,
    bullet: {
      damage: 0.36,
      penetration: 0.52,
      bulletSpeed: 1.08,
      bulletSize: 0.78,
      reload: 1.05,
      spread: 1.1,
      knockback: 0.48
    },
    heatPerShot: 0.65,
    delayStep: 3
  });
}

function buildGaleTurrets() {
  const octoBarrels = [0, 90, 180, 270, 45, 135, 225, 315].map((angleOffset, idx) =>
    createBarrelTurret(
      { width: 20, length: 48, frontWidth: 20, angleOffset, xOffset: 0, yOffset: 0, layer: -1 },
      makeThermalBullet({
        damage: 0.65,
        penetration: 1.0,
        bulletSpeed: 1.0,
        bulletSize: 1.0,
        reload: 1.0,
        spread: 1.0,
        recoil: 0,
        knockback: 0.7,
        lifetime: 3.0,
        fireDelay: idx < 4 ? 0 : 0.5
      }),
      makeThermalWeapon(1.25, { coolRate: 16, overheatLockoutTime: 2.0 })
    )
  );
  const cyclonePairs = [30, 60, 120, 150, 210, 240, 300, 330].map((angleOffset, idx) =>
    createBarrelTurret(
      { width: 12, length: 37, frontWidth: 12, angleOffset, xOffset: 0, yOffset: 0, layer: 0 },
      makeThermalBullet({
        damage: 0.48,
        penetration: 0.65,
        bulletSpeed: 1.05,
        bulletSize: 0.9,
        reload: 1.0,
        spread: 1.0,
        recoil: 0,
        knockback: 0.6,
        lifetime: 3.0,
        fireDelay: Number(((idx % 4) * 0.25).toFixed(3))
      }),
      makeThermalWeapon(0.85, { coolRate: 16, overheatLockoutTime: 2.0 })
    )
  );
  return [...octoBarrels, ...cyclonePairs];
}

function buildWhirlwindCycloneTurrets() {
  return Array.from({ length: 12 }, (_, idx) => {
    const angleOffset = idx * 30;
    const fireDelay = Number(((idx % 4) * 0.25).toFixed(3));
    return [
      createBarrelTurret(
        {
          width: 9,
          length: 28,
          frontWidth: 9,
          angleOffset,
          xOffset: 0,
          yOffset: 0,
          layer: 0,
          shootsBullet: false,
          playsRecoil: true
        },
        { damage: 1, penetration: 1, bulletSpeed: 1, bulletSize: 1, reload: 0.92, spread: 1, recoil: 0, knockback: 1, launchSpeed: 1, bulletsPerShot: 1, lifetime: 14, fireDelay }
      ),
      createBarrelTurret(
        {
          width: 9,
          length: 7,
          frontWidth: 15,
          angleOffset,
          xOffset: 28,
          yOffset: 0,
          layer: 0,
          shootsBullet: true,
          playsRecoil: true
        },
        makeThermalBullet({
          damage: 0.62,
          penetration: 2.1,
          bulletSpeed: 2.2,
          bulletSize: 1.25,
          reload: 0.92,
          spread: 1.8,
          recoil: 0,
          knockback: 0.7,
          lifetime: 14,
          fireDelay,
          bulletShape: 'trap',
          bulletSides: 3,
          bulletInnerRadius: 0.4,
          bulletAngleOffset: 0
        }),
        makeThermalWeapon(1.1, { isTrap: true, coolRate: 16, overheatLockoutTime: 2.0 })
      )
    ];
  }).flat();
}

function buildCyclicTurrets() {
  const ring = buildCycloneRing({ count: 12, width: 12, length: 37, layer: 0 });
  const roofSpawner = createBarrelTurret(
    {
      width: 12,
      length: 19,
      frontWidth: 18,
      angleOffset: 180,
      xOffset: 0,
      yOffset: 0,
      layer: 1,
      isAutoTurret: true,
      mountRadius: 11,
      autoFov: 360,
      isAutoDrone: false
    },
    {
      damage: 0.75,
      penetration: 2.0,
      bulletSpeed: 0.9,
      bulletSize: 1.1,
      reload: 2.2,
      spread: 0,
      recoil: 0,
      knockback: 1.0,
      launchSpeed: 1,
      bulletsPerShot: 1,
      lifetime: 9999,
      fireDelay: 0
    },
    {
      type: 'DRONE_SPAWNER',
      maxDrones: 6,
      isAutoDrone: false,
      autoFov: 360
    }
  );
  return [...ring, roofSpawner];
}


