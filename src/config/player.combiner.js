/**
 * FALO SURVIVAL - PROGRAMMATIC TANK COMBINER
 * Builds hybrid/combination chassis definitions from existing parent tanks
 * without duplicating turret geometry, weapon blocks, or evolution boilerplate.
 */

const TIER_DEFAULTS = {
  0: { reqLevel: 1, shopCost: 0 },
  1: { reqLevel: 15, shopCost: 1500 },
  2: { reqLevel: 30, shopCost: 4500 },
  3: { reqLevel: 45, shopCost: 11000 },
  4: { reqLevel: 60, shopCost: 28000 },
  5: { reqLevel: 75, shopCost: 60000 }
};

function cloneValue(val) {
  if (val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) return val.map(cloneValue);
  const out = {};
  for (const k of Object.keys(val)) {
    out[k] = cloneValue(val[k]);
  }
  return out;
}

function slugifyKey(name) {
  return String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');
}

function normalizeAngleRad(rad) {
  const a = Number(rad) || 0;
  return Math.atan2(Math.sin(a), Math.cos(a));
}

function getTurretAngleRad(turret) {
  return normalizeAngleRad(turret?.angleOffset ?? 0);
}

const DEG_TO_RAD = Math.PI / 180;
const HALF_PI_EPS = Math.PI / 2 - 1e-4;
const FRONT_EPS_RAD = 15 * DEG_TO_RAD;

function isTopTurret(turret) {
  return Boolean(turret && (turret.isAutoTurret || (turret.layer ?? 0) > 0 || turret.drawAboveTank));
}

function cloneTurretWithLayerOffset(turret, layerOffset = 0, extra = null) {
  const copy = cloneValue(turret);
  if (layerOffset) {
    copy.layer = (copy.layer ?? 0) + layerOffset;
  }
  if (extra && typeof extra === 'object') {
    Object.assign(copy, cloneValue(extra));
  }
  return copy;
}

function selectSecondaryTurrets(turretsB, mode = 'both') {
  if (!Array.isArray(turretsB)) return [];
  switch (mode) {
    case 'a_only':
      return [];
    case 'a_plus_b_auto':
    case 'a_guns_b_extras':
      return turretsB.filter(isTopTurret);
    case 'a_plus_b_rear':
      return turretsB.filter((t) => !isTopTurret(t) && Math.abs(getTurretAngleRad(t)) >= HALF_PI_EPS);
    case 'a_plus_b_front':
      return turretsB.filter((t) => !isTopTurret(t) && Math.abs(getTurretAngleRad(t)) < HALF_PI_EPS);
    case 'a_plus_b_nonfront':
      return turretsB.filter((t) => !isTopTurret(t) && Math.abs(getTurretAngleRad(t)) > FRONT_EPS_RAD);
    case 'both':
    default:
      return turretsB;
  }
}

/**
 * Combines two (or more) existing chassis configs into a single new chassis definition.
 *
 * @param {Object<string, Object>} baseMap - Lookup map of existing chassis configs (e.g. tiers 1-6).
 * @param {Object} spec - Compact combination specification.
 * @param {string} [spec.key] - Unique chassis key (auto-slugified from `name` if omitted).
 * @param {string} spec.name - Display name.
 * @param {string[]} spec.parents - Parent chassis keys ([parentA, parentB, ...]).
 * @param {string} [spec.mode='both'] - 'both' | 'a_only' | 'a_plus_b_auto' | 'a_plus_b_rear' | 'a_plus_b_front' | 'a_plus_b_nonfront' | 'a_guns_b_extras' | 'mirror_b_by_a'
 * @param {'A'|'B'|string} [spec.body='A'] - Which chassis supplies body geometry, movement, and armor defaults.
 * @param {number[]} [spec.addAngles] - Extra degree offsets at which to clone Parent A's forward turret(s).
 * @param {number} [spec.layerOffsetB=0] - Layer offset added to cloned Parent B turrets.
 * @param {Object[]} [spec.extraTurrets] - Additional custom turret definitions to append.
 * @param {Function} [spec.turretTransform] - Optional `(turret, index, source) => turret | null` hook.
 * @param {number} [spec.tier] - Optional explicit internal tier (0..5).
 * @param {number} [spec.reqLevel] - Optional explicit evolution level.
 * @param {number} [spec.shopCost] - Optional explicit shop price.
 * @param {string} [spec.desc] - Optional description override.
 * @param {Object} [spec.overrides] - Shallow chassis field overrides merged last.
 */
export function combineChassis(baseMap, spec) {
  if (!spec || !Array.isArray(spec.parents) || spec.parents.length === 0) {
    throw new Error(`combineChassis: spec "${spec?.name || spec?.key || '?'}" must specify at least one parent.`);
  }

  const keyA = spec.parents[0];
  const keyB = spec.parents[1] || keyA;
  const parentA = baseMap[keyA];
  const parentB = baseMap[keyB];

  if (!parentA) {
    throw new Error(`combineChassis: unknown primary parent "${keyA}" for "${spec.name || spec.key}".`);
  }
  if (!parentB) {
    throw new Error(`combineChassis: unknown secondary parent "${keyB}" for "${spec.name || spec.key}".`);
  }

  const bodySource = spec.body === 'B'
    ? parentB
    : (spec.body && spec.body !== 'A' && baseMap[spec.body] ? baseMap[spec.body] : parentA);

  const mode = spec.mode || 'both';
  const layerOffsetB = spec.layerOffsetB ?? 0;

  let maxParentTier = 1;
  for (const pKey of spec.parents) {
    const pCfg = baseMap[pKey];
    if (pCfg && typeof pCfg.tier === 'number' && pCfg.tier > maxParentTier) {
      maxParentTier = pCfg.tier;
    }
  }
  const tier = spec.tier !== undefined ? spec.tier : Math.min(4, maxParentTier + 1);
  const tierDefaults = TIER_DEFAULTS[tier] || TIER_DEFAULTS[3];

  const turretsA = Array.isArray(parentA.turrets) ? parentA.turrets : [];
  const turretsB = Array.isArray(parentB.turrets) ? parentB.turrets : [];
  const combinedTurrets = [];

  const pushTurret = (rawTurret, idx, source, lOffset = 0, extra = null) => {
    const cloned = cloneTurretWithLayerOffset(rawTurret, lOffset, extra);
    if (typeof spec.turretTransform === 'function') {
      const transformed = spec.turretTransform(cloned, idx, source);
      if (transformed) combinedTurrets.push(transformed);
    } else {
      combinedTurrets.push(cloned);
    }
  };

  if (mode === 'mirror_b_by_a') {
    const mountAngles = Array.from(new Set(turretsA.map((t) => Math.round(getTurretAngleRad(t) * 1e4) / 1e4)));
    if (mountAngles.length === 0) mountAngles.push(0);
    mountAngles.forEach((baseRad) => {
      turretsB.forEach((t, idx) => {
        const rotated = normalizeAngleRad(getTurretAngleRad(t) + baseRad);
        pushTurret(t, idx, 'B', layerOffsetB, { angleOffset: rotated });
      });
    });
  } else {
    const keepA = mode === 'a_guns_b_extras'
      ? turretsA.filter((t) => !isTopTurret(t))
      : turretsA;
    keepA.forEach((t, idx) => pushTurret(t, idx, 'A', 0));

    if (Array.isArray(spec.addAngles) && spec.addAngles.length > 0) {
      const frontA = keepA.filter((t) => !isTopTurret(t) && Math.abs(getTurretAngleRad(t)) <= FRONT_EPS_RAD);
      const sourceFront = frontA.length > 0 ? frontA : keepA.filter((t) => !isTopTurret(t)).slice(0, 1);
      spec.addAngles.forEach((deg) => {
        const offsetRad = deg * DEG_TO_RAD;
        sourceFront.forEach((t, idx) => {
          pushTurret(t, idx, 'A_mirror', 0, { angleOffset: normalizeAngleRad(getTurretAngleRad(t) + offsetRad) });
        });
      });
    }

    if (keyB !== keyA) {
      const chosenB = selectSecondaryTurrets(turretsB, mode);
      chosenB.forEach((t, idx) => pushTurret(t, idx, 'B', layerOffsetB));
    }
  }

  if (Array.isArray(spec.extraTurrets)) {
    spec.extraTurrets.forEach((t, idx) => pushTurret(t, idx, 'extra', 0));
  }

  const chassis = {
    name: spec.name,
    desc: spec.desc || `${parentA.name || keyA} and ${parentB.name || keyB} combination chassis.`,
    reqLevel: spec.reqLevel ?? tierDefaults.reqLevel,
    tier,
    upgradesFrom: [...spec.parents],
    shopCost: spec.shopCost ?? tierDefaults.shopCost,
    cameraZoom: Math.min(parentA.cameraZoom ?? 0.9, parentB.cameraZoom ?? 0.9),
    sides: bodySource.sides ?? 0,
    radiusMultiplier: bodySource.radiusMultiplier ?? 1.0,
    firingMode: parentA.firingMode || parentB.firingMode || 'alternating',
    turrets: combinedTurrets
  };

  if (bodySource.speedMultiplier !== undefined) chassis.speedMultiplier = bodySource.speedMultiplier;
  if (bodySource.bodyAngleOffset !== undefined) chassis.bodyAngleOffset = bodySource.bodyAngleOffset;
  if (bodySource.outerArmor) chassis.outerArmor = cloneValue(bodySource.outerArmor);
  if (bodySource.orbitShield) chassis.orbitShield = cloneValue(bodySource.orbitShield);
  if (parentB.outerArmor && !chassis.outerArmor && (mode === 'a_guns_b_extras' || mode === 'both')) {
    chassis.outerArmor = cloneValue(parentB.outerArmor);
  }
  if (parentB.orbitShield && !chassis.orbitShield && (mode === 'a_guns_b_extras' || mode === 'both')) {
    chassis.orbitShield = cloneValue(parentB.orbitShield);
  }
  if (bodySource.statRules) chassis.statRules = cloneValue(bodySource.statRules);
  if (bodySource.hasDashAbility) chassis.hasDashAbility = true;
  if (bodySource.secondaryAutoFire !== undefined) chassis.secondaryAutoFire = bodySource.secondaryAutoFire;
  if (parentA.cameraScope || parentB.cameraScope) {
    chassis.cameraScope = cloneValue(parentA.cameraScope || parentB.cameraScope);
  }

  if (spec.overrides && typeof spec.overrides === 'object') {
    Object.assign(chassis, cloneValue(spec.overrides));
  }

  return {
    key: spec.key || slugifyKey(spec.name),
    chassis
  };
}

/**
 * Converts a flat array of combination specs into a chassis config map.
 * Allows later entries to reference earlier combined entries as parents too.
 */
export function buildCombinedChassisMap(baseMap, specs = []) {
  const result = {};
  const workingMap = { ...baseMap };

  const registerSpec = (spec) => {
    if (!spec) return;
    const { key, chassis } = combineChassis(workingMap, spec);
    if (!key) return;
    result[key] = chassis;
    workingMap[key] = chassis;
  };

  for (let i = 0; i < specs.length; i++) {
    const item = specs[i];
    if (!item) continue;
    if (typeof item === 'function') {
      const produced = item(workingMap);
      if (Array.isArray(produced)) {
        for (let j = 0; j < produced.length; j++) registerSpec(produced[j]);
      } else {
        registerSpec(produced);
      }
      continue;
    }
    registerSpec(item);
  }

  return result;
}

/**
 * Generates combination specs across every (row x col) pair.
 * Useful for stamping out whole columns/grids of Arms Race hybrid tanks at once.
 *
 * @param {Object} matrix
 * @param {Array<{ key: string, label?: string, overrides?: Object } | string>} matrix.rows
 * @param {Array<{ key: string, prefix?: string, suffix?: string, mode?: string, body?: string, layerOffsetB?: number, overrides?: Object } | string>} matrix.cols
 * @param {Object} [matrix.defaults] - Shared fields applied to every generated spec.
 * @param {Function} [matrix.nameFn] - Optional `(rowObj, colObj, baseMap) => string`.
 * @param {Function} [matrix.filterFn] - Optional `(rowObj, colObj) => boolean` to skip invalid pairs.
 */
export function buildCombinerMatrix(baseMap, matrix) {
  const rows = Array.isArray(matrix?.rows) ? matrix.rows : [];
  const cols = Array.isArray(matrix?.cols) ? matrix.cols : [];
  const defaults = matrix?.defaults || {};
  const specs = [];

  for (const rawRow of rows) {
    const row = typeof rawRow === 'string' ? { key: rawRow } : rawRow;
    if (!row?.key || !baseMap[row.key]) continue;
    const rowLabel = row.label || baseMap[row.key].name || row.key;

    for (const rawCol of cols) {
      const col = typeof rawCol === 'string' ? { key: rawCol } : rawCol;
      if (!col?.key || !baseMap[col.key] || col.key === row.key) continue;
      if (typeof matrix.filterFn === 'function' && !matrix.filterFn(row, col)) continue;

      const colLabel = col.label || baseMap[col.key].name || col.key;
      const name = typeof matrix.nameFn === 'function'
        ? matrix.nameFn(row, col, baseMap)
        : `${col.prefix || ''}${rowLabel}${col.suffix || ''}` || `${colLabel}-${rowLabel}`;

      specs.push({
        ...defaults,
        name: name.trim(),
        key: col.keyFn ? col.keyFn(row, col) : undefined,
        parents: [row.key, col.key],
        mode: col.mode ?? defaults.mode ?? 'both',
        body: col.body ?? defaults.body ?? 'A',
        layerOffsetB: col.layerOffsetB ?? defaults.layerOffsetB ?? 0,
        overrides: {
          ...(defaults.overrides || {}),
          ...(row.overrides || {}),
          ...(col.overrides || {})
        }
      });
    }
  }

  return specs;
}
