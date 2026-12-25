import { CONFIG, getXPRequiredForLevel, getTotalXPForLevel, serializeFillKey } from './config.js';
import { inferChassisRole, getDesiredStatMapForRole } from '../entities/allyTank.js';
import { AllyCommunicationSystem } from '../entities/allyComms.js';

/**
 * Battle Admin Panel & Spawner Controls
 */
function buildChassisOptgroups(select, prevValue = 'basic') {
  if (!select) return 'basic';
  select.innerHTML = '';

  const customGroup = { tier: 0, label: 'CUSTOM TANKS (PERSONAL ARMORY)', keys: [] };
  const tierGroups = [
    customGroup,
    { tier: 1, label: 'TIER 1 — STARTER (LVL 1)', keys: [] },
    { tier: 2, label: 'TIER 2 — EVOLUTION (LVL 15)', keys: [] },
    { tier: 3, label: 'TIER 3 — ADVANCED (LVL 30)', keys: [] },
    { tier: 4, label: 'TIER 4 — APEX (LVL 45)', keys: [] },
    { tier: 5, label: 'TIER 5 — OVERDRIVE (LVL 60)', keys: [] },
    { tier: 6, label: 'TIER 6 — TITAN (LVL 75)', keys: [] }
  ];

  Object.keys(CONFIG.CHASSIS).forEach(key => {
    const chassis = CONFIG.CHASSIS[key];
    if (!chassis) return;
    if (chassis.isCustomTank) {
      customGroup.keys.push(key);
      return;
    }
    const displayTier = typeof chassis.tier === 'number'
      ? Math.min(6, Math.max(1, chassis.tier + 1))
      : (chassis.reqLevel >= 75 ? 6 : chassis.reqLevel >= 60 ? 5 : chassis.reqLevel >= 45 ? 4 : chassis.reqLevel >= 30 ? 3 : chassis.reqLevel >= 15 ? 2 : 1);
    const group = tierGroups.find(g => g.tier === displayTier) || tierGroups[3];
    group.keys.push(key);
  });

  tierGroups.forEach(group => {
    if (group.keys.length === 0) return;
    group.keys.sort((a, b) => CONFIG.CHASSIS[a].name.localeCompare(CONFIG.CHASSIS[b].name));

    const optgroup = document.createElement('optgroup');
    optgroup.label = group.label;

    group.keys.forEach(key => {
      const chassis = CONFIG.CHASSIS[key];
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = chassis.isCustomTank
        ? `${(chassis.name || key).toUpperCase()} (TIER ${Math.min(6, Math.max(1, (chassis.tier ?? 0) + 1))})`
        : chassis.name.toUpperCase();
      optgroup.appendChild(opt);
    });

    select.appendChild(optgroup);
  });

  if (CONFIG.CHASSIS[prevValue]) {
    select.value = prevValue;
  }
  return select.value || 'basic';
}

export function populateAdminChassisSelect(uiMgr) {
  const select = document.getElementById('adm-chassis-select');
  if (!select) return;

  const selected = buildChassisOptgroups(select, select.value || 'basic');
  if (uiMgr) uiMgr.updateAdminTankPreview(selected);
}

export function populateAdminAllyChassisSelect(uiMgr) {
  const select = document.getElementById('adm-ally-chassis-select');
  if (!select) return;

  const selected = buildChassisOptgroups(select, select.value || 'basic');
  if (uiMgr) uiMgr.updateAdminAllyPreview(selected);
}

const pendingPlayerChassisSwap = { targetId: null, chassisKey: null, until: 0 };
const pendingAllyChassisSwap = { targetId: null, chassisKey: null, until: 0 };

function syncSelectOptionsInPlace(select, optionSpecs, fallbackValue) {
  if (!select) return;
  const prevValue = select.value || fallbackValue;
  const existing = Array.from(select.options);
  const sameShape = existing.length === optionSpecs.length &&
    existing.every((opt, idx) => opt.value === optionSpecs[idx].value);

  if (sameShape) {
    for (let i = 0; i < optionSpecs.length; i++) {
      if (existing[i].textContent !== optionSpecs[i].label) {
        existing[i].textContent = optionSpecs[i].label;
      }
    }
    return;
  }

  // Avoid tearing down an actively open dropdown unless it currently has no valid options
  if (document.activeElement === select && existing.length > 0) {
    return;
  }

  select.innerHTML = '';
  for (let i = 0; i < optionSpecs.length; i++) {
    const opt = document.createElement('option');
    opt.value = optionSpecs[i].value;
    opt.textContent = optionSpecs[i].label;
    select.appendChild(opt);
  }
  const hasPrev = optionSpecs.some(spec => spec.value === prevValue);
  select.value = hasPrev ? prevValue : fallbackValue;
}

function clearMixedChassisPlaceholder(chassisSelect) {
  if (!chassisSelect) return;
  const existing = chassisSelect.querySelector('option[data-mixed-placeholder="1"]');
  if (existing) existing.remove();
}

function syncChassisSelectValue(chassisSelect, targets, { allowOverwrite = true, targetId = 'all', pendingSwap = null } = {}) {
  if (!chassisSelect || !allowOverwrite || !Array.isArray(targets) || targets.length === 0) return;

  const validKeys = targets
    .map(t => t?.activeChassis)
    .filter(k => Boolean(k && CONFIG.CHASSIS[k]));
  const uniqueKeys = new Set(validKeys);

  if (pendingSwap && pendingSwap.until > Date.now() && pendingSwap.chassisKey) {
    const allMatched = validKeys.length === targets.length &&
      uniqueKeys.size === 1 &&
      uniqueKeys.has(pendingSwap.chassisKey);
    if (allMatched) {
      pendingSwap.until = 0;
      pendingSwap.chassisKey = null;
      pendingSwap.targetId = null;
    } else if (!pendingSwap.targetId || pendingSwap.targetId === targetId) {
      return;
    }
  }

  if (document.activeElement === chassisSelect) {
    return;
  }

  if (targets.length > 1 && uniqueKeys.size > 1) {
    let placeholder = chassisSelect.querySelector('option[data-mixed-placeholder="1"]');
    if (!placeholder) {
      placeholder = document.createElement('option');
      placeholder.value = '';
      placeholder.disabled = true;
      placeholder.dataset.mixedPlaceholder = '1';
      placeholder.textContent = 'MIXED CHASSIS — SELECT TO SWAP ALL';
      chassisSelect.insertBefore(placeholder, chassisSelect.firstChild);
    }
    chassisSelect.value = '';
    return;
  }

  clearMixedChassisPlaceholder(chassisSelect);
  const singleKey = validKeys[0];
  if (singleKey && CONFIG.CHASSIS[singleKey]) {
    chassisSelect.value = singleKey;
  }
}

function sendCoopAdmin(coopClient, uiMgr, action, payload = {}) {
  const sent = coopClient?.sendAdminAction?.(action, payload);
  if (!sent) {
    uiMgr?.showToast('CO-OP CONNECTION LOST — ADMIN ACTION FAILED');
    return false;
  }
  return true;
}

function getAdminHumanPlayers(state = null, coopClient = null, storageMgr = null) {
  if (!state?.isCoopMode) {
    return [{
      id: 'self',
      isSelf: true,
      isHost: true,
      isGuest: !Boolean(storageMgr?.currentUser),
      name: storageMgr?.data?.playerName || 'Player',
      activeChassis: state?.activeChassis || 'basic',
      level: state?.level || 1,
      statPoints: state?.statPoints || 0,
      stats: state?.stats || {},
      godMode: Boolean(state?.godMode),
      isDowned: false,
      isDying: false,
      dead: false,
      isSpectating: false,
      fillColor: null,
      strokeColor: null
    }];
  }

  const selfId = state?.coopSelfId || coopClient?.selfId;
  const rawPlayers = Array.isArray(coopClient?.latestWorld?.players) ? coopClient.latestWorld.players : [];
  const mapped = rawPlayers.map((p, idx) => ({
    id: p.id,
    isSelf: selfId != null ? String(p.id) === String(selfId) : Boolean(p.isHost && idx === 0),
    isHost: Boolean(p.isHost),
    isGuest: p.isGuest === undefined ? false : Boolean(p.isGuest),
    name: p.name || `Pilot ${idx + 1}`,
    activeChassis: p.ch || 'basic',
    level: p.lvl || 1,
    statPoints: p.statPoints || 0,
    stats: p.stats || {},
    godMode: Boolean(p.gm),
    isDowned: Boolean(p.dn),
    isDying: Boolean(p.dy),
    dead: Boolean(p.dead),
    isSpectating: Boolean(p.spec),
    fillColor: p.fc || null,
    strokeColor: p.sc || null
  }));

  if (mapped.length === 0) {
    return [{
      id: selfId || 'self',
      isSelf: true,
      isHost: true,
      isGuest: !Boolean(storageMgr?.currentUser),
      name: storageMgr?.data?.playerName || 'Pilot',
      activeChassis: state?.activeChassis || 'basic',
      level: state?.level || 1,
      statPoints: state?.statPoints || 0,
      stats: state?.stats || {},
      godMode: Boolean(state?.godMode),
      isDowned: false,
      isDying: false,
      dead: false,
      isSpectating: false,
      fillColor: null,
      strokeColor: null
    }];
  }

  // Sort self first, then other players in stable order
  mapped.sort((a, b) => (a.isSelf === b.isSelf ? 0 : (a.isSelf ? -1 : 1)));
  return mapped;
}

function getSelectedPlayerTargetId(state = null) {
  if (!state?.isCoopMode) return 'self';
  const select = document.getElementById('adm-player-target');
  return select?.value || 'self';
}

function getSelectedPlayerTargets(deps) {
  const { state, coopClient, storageMgr } = deps || {};
  const humans = getAdminHumanPlayers(state, coopClient, storageMgr);
  if (!state?.isCoopMode) return humans.slice(0, 1);

  const targetId = getSelectedPlayerTargetId(state);
  if (targetId === 'all') return humans.slice();
  if (!targetId || targetId === 'self') {
    const selfEntry = humans.find(h => h.isSelf) || humans[0];
    return selfEntry ? [selfEntry] : [];
  }
  const match = humans.find(h => String(h.id) === String(targetId));
  return match ? [match] : (humans[0] ? [humans[0]] : []);
}

export function populateAdminPlayerSelect(deps, syncChassisDropdown = true) {
  const { state, uiMgr, coopClient, storageMgr } = deps || {};
  const select = document.getElementById('adm-player-target');
  const chassisSelect = document.getElementById('adm-chassis-select');
  if (!select) return;

  if (!state?.isCoopMode) {
    select.classList.add('hidden');
    select.innerHTML = '<option value="self">YOU (LOCAL)</option>';
    select.value = 'self';
    return;
  }

  select.classList.remove('hidden');
  const humans = getAdminHumanPlayers(state, coopClient, storageMgr);
  const optionSpecs = [];

  const selfEntry = humans.find(h => h.isSelf) || humans[0];
  if (selfEntry) {
    const acctTag = selfEntry.isGuest ? 'GUEST' : 'LOGGED IN';
    const chName = CONFIG.CHASSIS[selfEntry.activeChassis]?.name || selfEntry.activeChassis || 'Basic Tank';
    const statusTag = selfEntry.isSpectating
      ? ' [SPEC]'
      : (selfEntry.dead || selfEntry.isDying)
        ? ' [DEAD]'
        : (selfEntry.isDowned ? ' [DOWN]' : '');
    optionSpecs.push({
      value: 'self',
      label: `YOU (${String(selfEntry.name).toUpperCase()} · ${acctTag}) · LVL ${selfEntry.level} · ${chName.toUpperCase()}${statusTag}`
    });
  }

  humans.forEach((p) => {
    if (p.isSelf) return;
    const acctTag = p.isGuest ? 'GUEST' : 'LOGGED IN';
    const chName = CONFIG.CHASSIS[p.activeChassis]?.name || p.activeChassis || 'Basic Tank';
    const statusTag = p.isSpectating
      ? ' [SPEC]'
      : (p.dead || p.isDying)
        ? ' [DEAD]'
        : (p.isDowned ? ' [DOWN]' : '');
    optionSpecs.push({
      value: String(p.id),
      label: `${String(p.name).toUpperCase()} [${acctTag}] · LVL ${p.level} · ${chName.toUpperCase()}${statusTag}`
    });
  });

  if (humans.length > 1) {
    optionSpecs.push({
      value: 'all',
      label: `ALL PLAYERS (${humans.length})`
    });
  }

  syncSelectOptionsInPlace(select, optionSpecs, 'self');

  const targets = getSelectedPlayerTargets(deps);
  const refPlayer = targets[0] || selfEntry;
  syncChassisSelectValue(chassisSelect, targets, {
    allowOverwrite: syncChassisDropdown,
    targetId: select.value || 'self',
    pendingSwap: pendingPlayerChassisSwap
  });

  const cube = document.getElementById('adm-tank-preview-cube');
  const nextCh = (chassisSelect?.value && CONFIG.CHASSIS[chassisSelect.value])
    ? chassisSelect.value
    : (refPlayer?.activeChassis || state?.activeChassis || 'basic');
  const colorSig = serializeFillKey(refPlayer?.fillColor);
  if (uiMgr && (!cube || cube.dataset.chassisKey !== nextCh || cube.dataset.colorKey !== colorSig || !cube.innerHTML)) {
    if (cube) {
      cube.dataset.chassisKey = nextCh;
      cube.dataset.colorKey = colorSig;
    }
    uiMgr.updateAdminTankPreview(nextCh, refPlayer?.fillColor || null, refPlayer?.strokeColor || null);
  }
}

function getAdminAlliesList(waveMgr, state = null, coopClient = null) {
  if (state?.isCoopMode) {
    const out = [];
    const selfId = state?.coopSelfId || coopClient?.selfId;
    const rawPlayers = Array.isArray(coopClient?.latestWorld?.players) ? coopClient.latestWorld.players : [];
    rawPlayers.forEach((p, idx) => {
      if (!p || (selfId != null && String(p.id) === String(selfId))) return;
      out.push({
        isCoopSnapshot: true,
        isHumanPlayer: true,
        selectKey: `player:${p.id}`,
        id: p.id,
        unitId: p.id,
        name: p.name || `Pilot ${idx + 1}`,
        isGuest: p.isGuest === undefined ? false : Boolean(p.isGuest),
        activeChassis: p.ch || 'basic',
        level: p.lvl || 1,
        hp: p.hp ?? 0,
        maxHp: p.mhp ?? 100,
        isDowned: Boolean(p.dn),
        isDying: Boolean(p.dy),
        dead: Boolean(p.dead),
        isSpectating: Boolean(p.spec),
        destroyed: Boolean(p.destroyed),
        godMode: Boolean(p.gm),
        stats: p.stats || {},
        fillColor: p.fc || null,
        strokeColor: p.sc || null
      });
    });

    const rawAllies = Array.isArray(coopClient?.latestWorld?.allies) ? coopClient.latestWorld.allies : [];
    rawAllies.forEach((a, idx) => {
      if (!a) return;
      out.push({
        isCoopSnapshot: true,
        isHumanPlayer: false,
        selectKey: `ally:${a.id}`,
        id: a.id,
        unitId: a.id,
        name: a.name || `Ally ${idx + 1}`,
        isGuest: false,
        activeChassis: a.ch || 'basic',
        level: a.lvl || 1,
        hp: a.hp ?? 0,
        maxHp: a.mhp ?? 100,
        isDowned: Boolean(a.dn),
        isDying: Boolean(a.dy),
        dead: Boolean(a.dead),
        isSpectating: false,
        destroyed: false,
        godMode: Boolean(a.gm),
        stats: a.stats || {},
        fillColor: a.fc || null,
        strokeColor: a.sc || null
      });
    });
    return out;
  }
  const localAllies = Array.isArray(waveMgr?.allies) ? waveMgr.allies : [];
  return localAllies.map((a, idx) => {
    a.selectKey = String(idx);
    return a;
  });
}

export function populateAdminAllySelect(waveMgr, uiMgr, syncChassisDropdown = true, state = null, coopClient = null) {
  const select = document.getElementById('adm-ally-select');
  const chassisSelect = document.getElementById('adm-ally-chassis-select');
  const allyButtons = [
    document.getElementById('adm-ally-lvl-10'),
    document.getElementById('adm-ally-lvl-max'),
    document.getElementById('adm-ally-randomize-chassis'),
    document.getElementById('adm-ally-revive-btn'),
    document.getElementById('adm-ally-upgrades-max'),
    document.getElementById('adm-ally-upgrades-reset')
  ];
  if (!select) return;

  const allies = getAdminAlliesList(waveMgr, state, coopClient);

  if (allies.length === 0) {
    syncSelectOptionsInPlace(select, [{ value: '', label: 'NO ACTIVE TEAMMATES' }], '');
    select.disabled = true;
    if (chassisSelect) chassisSelect.disabled = true;
    allyButtons.forEach(btn => { if (btn) btn.disabled = true; });
    const allyCube = document.getElementById('adm-ally-tank-preview-cube');
    const previewKey = (chassisSelect?.value && CONFIG.CHASSIS[chassisSelect.value]) ? chassisSelect.value : 'basic';
    if (uiMgr && (!allyCube || allyCube.dataset.chassisKey !== previewKey || !allyCube.innerHTML)) {
      if (allyCube) {
        allyCube.dataset.chassisKey = previewKey;
        allyCube.dataset.colorKey = '';
      }
      uiMgr.updateAdminAllyPreview(previewKey);
    }
    renderAdminAllyUpgrades(waveMgr, uiMgr, state, coopClient);
    return;
  }

  select.disabled = false;
  if (chassisSelect) chassisSelect.disabled = false;
  allyButtons.forEach(btn => { if (btn) btn.disabled = false; });

  const optionSpecs = [
    { value: 'all', label: `ALL TEAMMATES (${allies.length})` }
  ];

  allies.forEach((ally, idx) => {
    const chassisName = CONFIG.CHASSIS[ally.activeChassis]?.name || ally.activeChassis || 'Basic Tank';
    const roleTag = state?.isCoopMode
      ? (ally.isHumanPlayer ? (ally.isGuest ? ' [GUEST]' : ' [LOGGED IN]') : ' [AI]')
      : '';
    const statusTag = ally.isSpectating
      ? ' [SPEC]'
      : (ally.dead || ally.destroyed || ally.isDying)
        ? ' [DEAD]'
        : (ally.isDowned ? ' [DOWN]' : '');
    optionSpecs.push({
      value: ally.selectKey || String(idx),
      label: `${String(ally.name || `Ally ${idx + 1}`).toUpperCase()}${roleTag} · LVL ${ally.level || 1} · ${chassisName.toUpperCase()}${statusTag}`
    });
  });

  syncSelectOptionsInPlace(select, optionSpecs, 'all');

  const selectedTargets = getSelectedAdminAllies(waveMgr, state, coopClient);
  const refAlly = selectedTargets[0] || allies[0];
  syncChassisSelectValue(chassisSelect, selectedTargets, {
    allowOverwrite: syncChassisDropdown,
    targetId: select.value || 'all',
    pendingSwap: pendingAllyChassisSwap
  });

  const allyCube = document.getElementById('adm-ally-tank-preview-cube');
  const previewKey = (chassisSelect?.value && CONFIG.CHASSIS[chassisSelect.value])
    ? chassisSelect.value
    : (refAlly?.activeChassis || 'basic');
  const refColor = selectedTargets.length === 1 ? (refAlly?.fillColor || null) : null;
  const refColorSig = serializeFillKey(refColor);
  const refStroke = selectedTargets.length === 1 ? (refAlly?.strokeColor || null) : null;
  if (uiMgr && (!allyCube || allyCube.dataset.chassisKey !== previewKey || allyCube.dataset.colorKey !== refColorSig || !allyCube.innerHTML)) {
    if (allyCube) {
      allyCube.dataset.chassisKey = previewKey;
      allyCube.dataset.colorKey = refColorSig;
    }
    uiMgr.updateAdminAllyPreview(previewKey, refColor, refStroke);
  }
  renderAdminAllyUpgrades(waveMgr, uiMgr, state, coopClient);
}

function getSelectedAdminAllies(waveMgr, state = null, coopClient = null) {
  const allies = getAdminAlliesList(waveMgr, state, coopClient);
  if (allies.length === 0) return [];
  const select = document.getElementById('adm-ally-select');
  const val = select ? select.value : 'all';
  if (!val || val === 'all') return allies.slice();
  const match = allies.find((a, idx) => (a.selectKey || String(idx)) === val);
  return match ? [match] : [];
}

function getChassisStatMeta(chassisKey) {
  const smasherCfg = CONFIG.PLAYER.smasherRules;
  const chassisCfg = CONFIG.CHASSIS[chassisKey] || {};
  const statRules = chassisCfg.statRules || null;
  const blockBullets = statRules ? Boolean(statRules.blockBulletStats) : (chassisKey === 'smasher');
  const maxCap = statRules?.maxStatLevel
    ? statRules.maxStatLevel
    : ((chassisKey === 'smasher') ? smasherCfg.maxStatLevel : CONFIG.PLAYER.maxStatLevel);
  return {
    blockBullets,
    maxCap,
    blockedStats: smasherCfg.blockedStats || [],
    labelOverrides: chassisCfg.statLabelOverrides || {}
  };
}

export function renderAdminAllyUpgrades(waveMgr, uiMgr, state = null, coopClient = null) {
  const grid = document.getElementById('adm-ally-upgrades-grid');
  const pointsBadge = document.getElementById('adm-ally-upgrades-points');
  if (!grid) return;
  grid.innerHTML = '';

  const targets = getSelectedAdminAllies(waveMgr, state, coopClient);
  const statDefs = CONFIG.PLAYER.statDefinitions || [];
  const maxTotalPoints = CONFIG.PLAYER.skillPointSchedule?.maxPoints ?? 45;
  const getAllySpent = (ally) => statDefs.reduce((sum, d) => sum + (ally.stats?.[d.key] || 0), 0);

  if (targets.length === 0) {
    if (pointsBadge) pointsBadge.textContent = `0 / ${maxTotalPoints} PTS`;
    const defaultCap = CONFIG.PLAYER.maxStatLevel || 7;
    statDefs.forEach((def) => {
      const row = document.createElement('div');
      row.className = 'admin-ally-stat-row';
      row.innerHTML = `
        <button class="admin-btn btn-grey admin-ally-stat-step-btn" type="button" disabled>-</button>
        <div class="admin-ally-stat-bar is-disabled">
          <div class="admin-ally-stat-fill" style="width: 0%; background: ${def.gradient || def.color};"></div>
          <div class="admin-ally-stat-content">
            <span class="admin-ally-stat-name">${def.label}</span>
            <span class="admin-ally-stat-val">0/${defaultCap}</span>
          </div>
        </div>
        <button class="admin-btn admin-ally-stat-step-btn" type="button" disabled>+</button>
      `;
      grid.appendChild(row);
    });
    return;
  }

  const spentList = targets.map(getAllySpent);
  if (pointsBadge) {
    const minSpent = Math.min(...spentList);
    const maxSpent = Math.max(...spentList);
    pointsBadge.textContent = minSpent === maxSpent
      ? `${minSpent} / ${maxTotalPoints} PTS`
      : `${minSpent}-${maxSpent} / ${maxTotalPoints} PTS`;
  }

  const singleAlly = targets.length === 1 ? targets[0] : null;
  const singleSpent = singleAlly ? getAllySpent(singleAlly) : 0;
  const singleMeta = singleAlly ? getChassisStatMeta(singleAlly.activeChassis) : null;
  const visibleDefs = (singleMeta && singleMeta.blockBullets)
    ? statDefs.filter(d => !singleMeta.blockedStats.includes(d.key))
    : statDefs;

  visibleDefs.forEach((def) => {
    const label = (singleMeta && singleMeta.labelOverrides[def.key]) || def.label;
    let displayValText = '';
    let fillPct = 0;
    let canDec = false;
    let canInc = false;

    if (singleAlly) {
      const val = singleAlly.stats?.[def.key] || 0;
      const cap = singleMeta.maxCap;
      displayValText = `${val}/${cap}`;
      fillPct = Math.min(100, (val / Math.max(1, cap)) * 100);
      canDec = val > 0;
      canInc = val < cap && singleSpent < maxTotalPoints;
    } else {
      const eligible = targets.filter((a) => {
        const m = getChassisStatMeta(a.activeChassis);
        return !(m.blockBullets && m.blockedStats.includes(def.key));
      });
      if (eligible.length === 0) {
        displayValText = 'N/A';
        fillPct = 0;
      } else {
        const vals = eligible.map(a => a.stats?.[def.key] || 0);
        const caps = eligible.map(a => getChassisStatMeta(a.activeChassis).maxCap);
        const minVal = Math.min(...vals);
        const maxVal = Math.max(...vals);
        const refCap = caps[0];
        displayValText = minVal === maxVal ? `${minVal}/${refCap}` : `${minVal}-${maxVal}/${refCap}`;
        fillPct = Math.min(100, ((vals.reduce((s, v) => s + v, 0) / vals.length) / Math.max(1, refCap)) * 100);
        canDec = eligible.some((a) => (a.stats?.[def.key] || 0) > 0);
        canInc = eligible.some((a) => (a.stats?.[def.key] || 0) < getChassisStatMeta(a.activeChassis).maxCap && getAllySpent(a) < maxTotalPoints);
      }
    }

    const row = document.createElement('div');
    row.className = 'admin-ally-stat-row';
    row.innerHTML = `
      <button class="admin-btn btn-grey admin-ally-stat-step-btn" type="button" data-stat-key="${def.key}" data-delta="-1" ${canDec ? '' : 'disabled'} title="Decrease ${label}">-</button>
      <div class="admin-ally-stat-bar">
        <div class="admin-ally-stat-fill" style="width: ${fillPct}%; background: ${def.gradient || def.color};"></div>
        <div class="admin-ally-stat-content">
          <span class="admin-ally-stat-name">${label}</span>
          <span class="admin-ally-stat-val">${displayValText}</span>
        </div>
      </div>
      <button class="admin-btn admin-ally-stat-step-btn" type="button" data-stat-key="${def.key}" data-delta="1" ${canInc ? '' : 'disabled'} title="Increase ${label}">+</button>
    `;

    row.querySelectorAll('.admin-ally-stat-step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const statKey = btn.dataset.statKey;
        const delta = parseInt(btn.dataset.delta, 10) || 0;
        if (!statKey || !delta) return;
        if (typeof uiMgr?.onAdminAllyStatStep === 'function') {
          uiMgr.onAdminAllyStatStep(statKey, delta);
        }
      });
    });

    grid.appendChild(row);
  });
}

function syncPlayerStatsFromAdmin(deps) {
  const {
    state, uiMgr,
    getSkillPointsEarnedUpToLevel, applyCrewAndStatModifiers,
    handleStatUpgrade
  } = deps;
  if (!state || !uiMgr) return;

  const statDefs = CONFIG.PLAYER.statDefinitions || [];
  const totalEarned = getSkillPointsEarnedUpToLevel(state.level);
  const spent = statDefs.reduce((sum, d) => sum + (state.stats?.[d.key] || 0), 0);
  state.statPoints = Math.max(0, totalEarned - spent);

  applyCrewAndStatModifiers();
  uiMgr.updateXPBar(state.level, state.xp, state.xpToNext, state.statPoints, state.activeChassis);
  uiMgr.renderStatUpgrades(state.stats, state.statPoints, handleStatUpgrade, state.activeChassis);
  renderAdminPlayerUpgrades(deps);
}

export function renderAdminPlayerUpgrades(deps) {
  const { state, uiMgr } = deps || {};
  const grid = document.getElementById('adm-player-upgrades-grid');
  const pointsBadge = document.getElementById('adm-player-upgrades-points');
  if (!grid || !state) return;
  grid.innerHTML = '';

  const targets = getSelectedPlayerTargets(deps);
  const statDefs = CONFIG.PLAYER.statDefinitions || [];
  const maxTotalPoints = CONFIG.PLAYER.skillPointSchedule?.maxPoints ?? 45;
  const getTargetSpent = (t) => statDefs.reduce((sum, d) => sum + (t.stats?.[d.key] || 0), 0);

  if (targets.length === 0) {
    if (pointsBadge) pointsBadge.textContent = `0 / ${maxTotalPoints} PTS`;
    return;
  }

  const spentList = targets.map(getTargetSpent);
  if (pointsBadge) {
    const minSpent = Math.min(...spentList);
    const maxSpent = Math.max(...spentList);
    pointsBadge.textContent = minSpent === maxSpent
      ? `${minSpent} / ${maxTotalPoints} PTS`
      : `${minSpent}-${maxSpent} / ${maxTotalPoints} PTS`;
  }

  const singleTarget = targets.length === 1 ? targets[0] : null;
  const singleSpent = singleTarget ? getTargetSpent(singleTarget) : 0;
  const singleMeta = singleTarget ? getChassisStatMeta(singleTarget.activeChassis || 'basic') : null;
  const visibleDefs = (singleMeta && singleMeta.blockBullets)
    ? statDefs.filter(d => !singleMeta.blockedStats.includes(d.key))
    : statDefs;

  visibleDefs.forEach((def) => {
    const label = (singleMeta && singleMeta.labelOverrides[def.key]) || def.label;
    let displayValText = '';
    let fillPct = 0;
    let canDec = false;
    let canInc = false;

    if (singleTarget) {
      const val = singleTarget.stats?.[def.key] || 0;
      const cap = singleMeta.maxCap;
      displayValText = `${val}/${cap}`;
      fillPct = Math.min(100, (val / Math.max(1, cap)) * 100);
      canDec = val > 0;
      canInc = val < cap && singleSpent < maxTotalPoints;
    } else {
      const eligible = targets.filter((t) => {
        const m = getChassisStatMeta(t.activeChassis || 'basic');
        return !(m.blockBullets && m.blockedStats.includes(def.key));
      });
      if (eligible.length === 0) {
        displayValText = 'N/A';
        fillPct = 0;
      } else {
        const vals = eligible.map(t => t.stats?.[def.key] || 0);
        const caps = eligible.map(t => getChassisStatMeta(t.activeChassis || 'basic').maxCap);
        const minVal = Math.min(...vals);
        const maxVal = Math.max(...vals);
        const refCap = caps[0];
        displayValText = minVal === maxVal ? `${minVal}/${refCap}` : `${minVal}-${maxVal}/${refCap}`;
        fillPct = Math.min(100, ((vals.reduce((s, v) => s + v, 0) / vals.length) / Math.max(1, refCap)) * 100);
        canDec = eligible.some((t) => (t.stats?.[def.key] || 0) > 0);
        canInc = eligible.some((t) => (t.stats?.[def.key] || 0) < getChassisStatMeta(t.activeChassis || 'basic').maxCap && getTargetSpent(t) < maxTotalPoints);
      }
    }

    const row = document.createElement('div');
    row.className = 'admin-ally-stat-row';
    row.innerHTML = `
      <button class="admin-btn btn-grey admin-ally-stat-step-btn" type="button" data-stat-key="${def.key}" data-delta="-1" ${canDec ? '' : 'disabled'} title="Decrease ${label}">-</button>
      <div class="admin-ally-stat-bar">
        <div class="admin-ally-stat-fill" style="width: ${fillPct}%; background: ${def.gradient || def.color};"></div>
        <div class="admin-ally-stat-content">
          <span class="admin-ally-stat-name">${label}</span>
          <span class="admin-ally-stat-val">${displayValText}</span>
        </div>
      </div>
      <button class="admin-btn admin-ally-stat-step-btn" type="button" data-stat-key="${def.key}" data-delta="1" ${canInc ? '' : 'disabled'} title="Increase ${label}">+</button>
    `;

    row.querySelectorAll('.admin-ally-stat-step-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const statKey = btn.dataset.statKey;
        const delta = parseInt(btn.dataset.delta, 10) || 0;
        if (!statKey || !delta) return;

        if (state.isCoopMode && deps?.coopClient) {
          const targetId = getSelectedPlayerTargetId(state);
          const curMeta = getChassisStatMeta((singleTarget?.activeChassis) || state.activeChassis || 'basic');
          if (singleTarget && curMeta.blockBullets && curMeta.blockedStats.includes(statKey)) {
            sendCoopAdmin(deps.coopClient, uiMgr, 'set_player_stat', { targetId, statKey, value: 0 });
            return;
          }
          sendCoopAdmin(deps.coopClient, uiMgr, 'set_player_stat', { targetId, statKey, delta });
          return;
        }

        const curVal = state.stats?.[statKey] || 0;
        const curMeta = getChassisStatMeta(state.activeChassis || 'basic');
        if (curMeta.blockBullets && curMeta.blockedStats.includes(statKey)) {
          state.stats[statKey] = 0;
          syncPlayerStatsFromAdmin(deps);
          return;
        }

        const otherSpent = statDefs.reduce(
          (sum, d) => sum + (d.key === statKey ? 0 : (state.stats?.[d.key] || 0)),
          0
        );
        const maxAllowed = Math.max(0, Math.min(curMeta.maxCap, maxTotalPoints - otherSpent));
        state.stats[statKey] = Math.max(0, Math.min(maxAllowed, curVal + delta));
        syncPlayerStatsFromAdmin(deps);
      });
    });

    grid.appendChild(row);
  });
}

function setAllPlayerAdminStats(mode, deps) {
  const { state, coopClient, uiMgr } = deps || {};
  if (!state || !state.stats) return false;
  if (state.isCoopMode && coopClient) {
    sendCoopAdmin(coopClient, uiMgr, 'set_all_player_stats', {
      targetId: getSelectedPlayerTargetId(state),
      mode
    });
    return true;
  }

  const statDefs = CONFIG.PLAYER.statDefinitions || [];
  const statKeys = statDefs.map(d => d.key);
  const meta = getChassisStatMeta(state.activeChassis || 'basic');
  const maxTotalPoints = CONFIG.PLAYER.skillPointSchedule?.maxPoints ?? 45;

  statKeys.forEach((statKey) => {
    if (meta.blockBullets && meta.blockedStats.includes(statKey)) {
      state.stats[statKey] = 0;
    } else if (mode === 'zero') {
      state.stats[statKey] = 0;
    }
  });

  if (mode !== 'zero') {
    let currentSpent = statKeys.reduce((sum, k) => sum + (state.stats[k] || 0), 0);
    if (currentSpent > maxTotalPoints) {
      for (const k of statKeys) {
        if (currentSpent <= maxTotalPoints) break;
        const cur = state.stats[k] || 0;
        const trim = Math.min(cur, currentSpent - maxTotalPoints);
        state.stats[k] = cur - trim;
        currentSpent -= trim;
      }
    }

    let remaining = Math.max(0, maxTotalPoints - currentSpent);
    const role = inferChassisRole(state.activeChassis || 'basic');
    const { map: targetMap, priority } = getDesiredStatMapForRole(role);

    let safety = 0;
    while (remaining > 0 && safety < 120) {
      safety++;
      let invested = false;
      for (const statKey of priority) {
        if (remaining <= 0) break;
        if (meta.blockBullets && meta.blockedStats.includes(statKey)) continue;
        const desired = Math.min(meta.maxCap, targetMap[statKey] || 0);
        if ((state.stats[statKey] || 0) < desired) {
          state.stats[statKey] = (state.stats[statKey] || 0) + 1;
          remaining--;
          invested = true;
        }
      }
      if (!invested) break;
    }

    const fallbackOrder = meta.blockBullets
      ? ['bodyDamage', 'maxHp', 'moveSpeed', 'regenRate']
      : ['maxHp', 'bodyDamage', 'reloadSpeed', 'moveSpeed', 'shellPenetration', 'shellDamage', 'shellSpeed', 'regenRate'];

    while (remaining > 0) {
      let invested = false;
      for (const statKey of fallbackOrder) {
        if (remaining <= 0) break;
        if (meta.blockBullets && meta.blockedStats.includes(statKey)) continue;
        if ((state.stats[statKey] || 0) < meta.maxCap) {
          state.stats[statKey] = (state.stats[statKey] || 0) + 1;
          remaining--;
          invested = true;
        }
      }
      if (!invested) break;
    }
  }

  syncPlayerStatsFromAdmin(deps);
  return false;
}

export function populateAdminShapeSelect(uiMgr) {
  const select = document.getElementById('adm-shape-select');
  if (!select) return;
  select.innerHTML = '';

  const shapeTypes = CONFIG.SHAPES && CONFIG.SHAPES.types ? Object.keys(CONFIG.SHAPES.types) : [];
  shapeTypes.forEach(key => {
    const shapeCfg = CONFIG.SHAPES.types[key];
    const opt = document.createElement('option');
    opt.value = key;
    const shapeName = shapeCfg.name || (key.charAt(0).toUpperCase() + key.slice(1));
    opt.textContent = shapeName.toUpperCase();
    select.appendChild(opt);
  });
  if (uiMgr) uiMgr.updateAdminShapePreview(select.value);
}

export function populateAdminEnemySelect(uiMgr) {
  const select = document.getElementById('adm-enemy-select');
  if (!select) return;
  select.innerHTML = '';

  const enemyKeys = CONFIG.ENEMIES ? Object.keys(CONFIG.ENEMIES) : [];
  const standardGroup = document.createElement('optgroup');
  standardGroup.label = 'STANDARD CLASS';
  const infantryGroup = document.createElement('optgroup');
  infantryGroup.label = 'INFANTRY CLASS';
  const specializedGroup = document.createElement('optgroup');
  specializedGroup.label = 'SPECIALIZED CLASS';
  const bossGroup = document.createElement('optgroup');
  bossGroup.label = 'BOSS CLASS';

  enemyKeys.forEach(key => {
    const enemyCfg = CONFIG.ENEMIES[key];
    const opt = document.createElement('option');
    opt.value = key;
    const enemyName = enemyCfg.name || (key.charAt(0).toUpperCase() + key.slice(1));
    opt.textContent = enemyName.toUpperCase();

    if (enemyCfg.enemyClass === 'Boss' || enemyCfg.isBoss) {
      bossGroup.appendChild(opt);
    } else if (enemyCfg.enemyClass === 'Infantry') {
      infantryGroup.appendChild(opt);
    } else if (enemyCfg.enemyClass === 'Specialized') {
      specializedGroup.appendChild(opt);
    } else {
      standardGroup.appendChild(opt);
    }
  });

  if (standardGroup.children.length > 0) select.appendChild(standardGroup);
  if (infantryGroup.children.length > 0) select.appendChild(infantryGroup);
  if (specializedGroup.children.length > 0) select.appendChild(specializedGroup);
  if (bossGroup.children.length > 0) select.appendChild(bossGroup);
  if (uiMgr) uiMgr.updateAdminEnemyPreview(select.value);
}

export function grantLevels(levelsToAdd, deps) {
  const {
    state, waveMgr, uiMgr, coopClient, addXP,
    getSkillPointsEarnedUpToLevel, applyCrewAndStatModifiers,
    checkEvolutionProgression, handleStatUpgrade
  } = deps;

  if (state.isCoopMode && coopClient) {
    sendCoopAdmin(coopClient, uiMgr, 'grant_levels', {
      targetId: getSelectedPlayerTargetId(state),
      levelsToAdd
    });
    return;
  }

  if (state.level >= CONFIG.PLAYER.maxLevel) {
    uiMgr.showToast(`ADMIN: ALREADY AT MAX LEVEL ${CONFIG.PLAYER.maxLevel}`);
    return;
  }

  const startLevel = state.level;
  const targetLevel = Math.min(CONFIG.PLAYER.maxLevel, startLevel + levelsToAdd);

  let xpNeeded = Math.max(0, state.xpToNext - state.xp);
  for (let lvl = startLevel + 1; lvl < targetLevel; lvl++) {
    xpNeeded += getXPRequiredForLevel(lvl);
  }

  waveMgr.score = Math.max(waveMgr.score + xpNeeded, getTotalXPForLevel(targetLevel));
  addXP(xpNeeded, true);

  state.level = targetLevel;
  state.xp = 0;
  state.xpToNext = getXPRequiredForLevel(targetLevel);
  const totalEarned = getSkillPointsEarnedUpToLevel(targetLevel);
  const spent = Object.values(state.stats).reduce((a, b) => a + b, 0);
  state.statPoints = Math.max(0, totalEarned - spent);

  applyCrewAndStatModifiers();
  checkEvolutionProgression();
  uiMgr.updateXPBar(state.level, state.xp, state.xpToNext, state.statPoints, state.activeChassis);
  uiMgr.renderStatUpgrades(state.stats, state.statPoints, handleStatUpgrade, state.activeChassis);
  renderAdminPlayerUpgrades(deps);

  const levelsGained = targetLevel - startLevel;
  uiMgr.showToast(`ADMIN: +${levelsGained} LEVELS GRANTED (NOW LVL ${targetLevel})`);
}

export function grantMaxLevel(deps) {
  const {
    state, waveMgr, uiMgr, coopClient,
    getSkillPointsEarnedUpToLevel, applyCrewAndStatModifiers,
    checkEvolutionProgression, handleStatUpgrade
  } = deps;

  if (state.isCoopMode && coopClient) {
    sendCoopAdmin(coopClient, uiMgr, 'grant_max_level', {
      targetId: getSelectedPlayerTargetId(state)
    });
    return;
  }

  const maxLvl = CONFIG.PLAYER.maxLevel;
  const maxScore = getTotalXPForLevel(maxLvl);

  if (waveMgr.score < maxScore) {
    waveMgr.score = maxScore;
  }

  state.level = maxLvl;
  state.xp = 0;
  state.xpToNext = getXPRequiredForLevel(maxLvl);

  const totalEarned = getSkillPointsEarnedUpToLevel(maxLvl);
  const spent = Object.values(state.stats).reduce((a, b) => a + b, 0);
  state.statPoints = Math.max(0, totalEarned - spent);

  applyCrewAndStatModifiers();
  checkEvolutionProgression();
  uiMgr.updateXPBar(state.level, state.xp, state.xpToNext, state.statPoints, state.activeChassis);
  uiMgr.renderStatUpgrades(state.stats, state.statPoints, handleStatUpgrade, state.activeChassis);
  renderAdminPlayerUpgrades(deps);

  uiMgr.showToast(`ADMIN: MAX LEVEL ${maxLvl} GRANTED (${state.statPoints} SKILL PTS)`);
}

export function setupAdminPanelListeners(deps) {
  const { state, player, waveMgr, storageMgr, uiMgr, coopClient, setActiveChassis, applyCrewAndStatModifiers } = deps;

  const getAllySyncContext = () => ({
    unlocked: storageMgr?.data?.unlockedChassis || ['basic'],
    crew: storageMgr?.data?.crewLevels || {}
  });

  const getSelectedAllyTargetId = () => {
    const select = document.getElementById('adm-ally-select');
    const val = select ? select.value : 'all';
    if (!val || val === 'all') return 'all';
    if (state?.isCoopMode) return val;
    const allies = getAdminAlliesList(waveMgr, state, coopClient);
    const target = allies.find((a, idx) => (a.selectKey || String(idx)) === val);
    return target ? String(target.unitId ?? target.id) : 'all';
  };

  const getActiveWaveNumber = () => (
    state?.isCoopMode ? (coopClient?.latestWorld?.wave || 1) : (waveMgr?.waveNumber || 1)
  );

  const syncToggleUI = () => {
    const godToggle = document.getElementById('adm-godmode-toggle');
    const godLabel = document.getElementById('adm-godmode-btn-label');
    const godState = document.getElementById('adm-godmode-state');
    let godActive = Boolean(state.godMode);
    if (state?.isCoopMode) {
      const targets = getSelectedPlayerTargets(deps);
      if (targets.length > 0) {
        godActive = targets.every(t => Boolean(t.godMode));
      }
    }
    if (godToggle) godToggle.checked = godActive;
    if (godLabel) godLabel.classList.toggle('is-active', godActive);
    if (godState) godState.textContent = godActive ? 'ON' : 'OFF';

    const allyGodToggle = document.getElementById('adm-ally-godmode-toggle');
    const allyGodLabel = document.getElementById('adm-ally-godmode-btn-label');
    const allyGodState = document.getElementById('adm-ally-godmode-state');
    const allyGodActive = Boolean(state.allyGodMode);
    if (allyGodToggle) allyGodToggle.checked = allyGodActive;
    if (allyGodLabel) allyGodLabel.classList.toggle('is-active', allyGodActive);
    if (allyGodState) allyGodState.textContent = allyGodActive ? 'ON' : 'OFF';

    const debugToggle = document.getElementById('adm-debug-overlay');
    const debugLabel = document.getElementById('adm-debug-btn-label');
    const debugState = document.getElementById('adm-debug-state');
    if (debugToggle) debugToggle.checked = Boolean(state.debugMode);
    if (debugLabel) debugLabel.classList.toggle('is-active', Boolean(state.debugMode));
    if (debugState) debugState.textContent = state.debugMode ? 'ON' : 'OFF';

    const pauseBtn = document.getElementById('adm-toggle-pause');
    const pauseState = document.getElementById('adm-pause-state');
    const isPaused = state?.isCoopMode
      ? Boolean(coopClient?.latestWorld?.isPaused ?? waveMgr?.isPaused)
      : Boolean(waveMgr?.isPaused);
    if (pauseBtn) pauseBtn.classList.toggle('is-active', isPaused);
    if (pauseState) pauseState.textContent = isPaused ? 'ON' : 'OFF';
  };

  if (uiMgr) {
    uiMgr.refreshAdminPlayerControls = () => {
      populateAdminPlayerSelect(deps, true);
      if (!state?.isCoopMode) {
        const nextCh = state?.activeChassis || 'basic';
        const chassisSelect = document.getElementById('adm-chassis-select');
        if (chassisSelect && CONFIG.CHASSIS[nextCh]) {
          chassisSelect.value = nextCh;
        }
        const cube = document.getElementById('adm-tank-preview-cube');
        if (!cube || cube.dataset.chassisKey !== nextCh || !cube.innerHTML) {
          if (cube) cube.dataset.chassisKey = nextCh;
          uiMgr.updateAdminTankPreview(nextCh);
        }
      }
      renderAdminPlayerUpgrades(deps);
      syncToggleUI();
    };
    uiMgr.refreshAdminAllyControls = () => {
      populateAdminAllySelect(waveMgr, uiMgr, true, state, coopClient);
      syncToggleUI();
    };
  }

  document.getElementById('adm-player-target')?.addEventListener('change', () => {
    const targets = getSelectedPlayerTargets(deps);
    const refPlayer = targets[0];
    const chassisSelect = document.getElementById('adm-chassis-select');
    pendingPlayerChassisSwap.until = 0;
    syncChassisSelectValue(chassisSelect, targets, {
      allowOverwrite: true,
      targetId: getSelectedPlayerTargetId(state)
    });
    const cube = document.getElementById('adm-tank-preview-cube');
    const nextCh = (chassisSelect?.value && CONFIG.CHASSIS[chassisSelect.value])
      ? chassisSelect.value
      : (refPlayer?.activeChassis || state?.activeChassis || 'basic');
    if (cube) {
      cube.dataset.chassisKey = nextCh;
      cube.dataset.colorKey = serializeFillKey(refPlayer?.fillColor);
    }
    uiMgr?.updateAdminTankPreview(nextCh, refPlayer?.fillColor || null, refPlayer?.strokeColor || null);
    renderAdminPlayerUpgrades(deps);
    syncToggleUI();
  });

  const applyAllyChassisModification = (chassisKey) => {
    const targets = getSelectedAdminAllies(waveMgr, state, coopClient);
    if (targets.length === 0) {
      uiMgr.showToast('ADMIN: NO ACTIVE TEAMMATES IN RUN');
      return;
    }
    if (!chassisKey || !CONFIG.CHASSIS[chassisKey]) return;

    if (state.isCoopMode && coopClient) {
      const targetId = getSelectedAllyTargetId();
      pendingAllyChassisSwap.targetId = targetId;
      pendingAllyChassisSwap.chassisKey = chassisKey;
      pendingAllyChassisSwap.until = Date.now() + 1000;
      sendCoopAdmin(coopClient, uiMgr, 'ally_set_chassis', {
        targetId,
        chassisKey
      });
      return;
    }

    const { unlocked, crew } = getAllySyncContext();
    targets.forEach((ally) => {
      ally.adminLockedChassis = chassisKey;
      if (!ally.dead && !ally.destroyed && !ally.isDying) {
        ally.setAdminChassis(
          chassisKey,
          unlocked,
          crew,
          Boolean(state.allyGodMode || ally.godMode),
          state.activeChassis,
          waveMgr.allies,
          waveMgr.waveNumber
        );
      }
    });

    populateAdminAllySelect(waveMgr, uiMgr, false, state, coopClient);
    const allyCube = document.getElementById('adm-ally-tank-preview-cube');
    if (allyCube) allyCube.dataset.chassisKey = chassisKey;
    if (uiMgr) uiMgr.updateAdminAllyPreview(chassisKey);
    const chassisName = CONFIG.CHASSIS[chassisKey]?.name || chassisKey;
    const targetLabel = targets.length > 1
      ? 'ALL TEAMMATES'
      : String(targets[0].name || 'TEAMMATE').toUpperCase();
    uiMgr.showToast(`ADMIN: ${targetLabel} SWITCHED TO ${chassisName.toUpperCase()}`);
  };

  document.getElementById('adm-chassis-select')?.addEventListener('change', (e) => {
    const nextKey = e.target.value;
    if (!nextKey || !CONFIG.CHASSIS[nextKey]) return;
    clearMixedChassisPlaceholder(e.target);
    if (state.isCoopMode && coopClient) {
      const targetId = getSelectedPlayerTargetId(state);
      pendingPlayerChassisSwap.targetId = targetId;
      pendingPlayerChassisSwap.chassisKey = nextKey;
      pendingPlayerChassisSwap.until = Date.now() + 1000;
      sendCoopAdmin(coopClient, uiMgr, 'set_chassis', {
        targetId,
        chassisKey: nextKey
      });
      return;
    }
    setActiveChassis(nextKey);
    renderAdminPlayerUpgrades(deps);
    uiMgr.showToast(`ADMIN: SWITCHED TO ${nextKey.toUpperCase()}`);
  });

  document.getElementById('adm-player-revive-btn')?.addEventListener('click', () => {
    if (state.isCoopMode && coopClient) {
      if (state.isGameOver || !state.isPlaying) {
        uiMgr.showToast('ADMIN: PLAYER NOT IN ACTIVE RUN');
        return;
      }
      sendCoopAdmin(coopClient, uiMgr, 'revive_player', {
        targetId: getSelectedPlayerTargetId(state)
      });
      return;
    }
    if (!player || state.isGameOver) {
      uiMgr.showToast('ADMIN: PLAYER NOT IN ACTIVE RUN');
      return;
    }
    const wasDownedOrDying = Boolean(player.isDowned || player.isDying);
    player.isDying = false;
    player.deathTimer = 0;
    player.deathScale = 1.0;
    player.deathAlpha = 1.0;
    player.isDowned = false;
    player.downedTimer = 0;
    player.reviveProgress = 0;
    player.isBeingRevived = false;

    applyCrewAndStatModifiers();
    player.hp = state.godMode ? Infinity : player.maxHp;
    player.timeSinceLastDamage = CONFIG.PLAYER.regenDelay || 30.0;
    if (wasDownedOrDying) {
      player.iFrameTimer = CONFIG.ALLIES?.iFrameAfterRevive || 2.0;
    }

    if (waveMgr?.spawnShatterParticles) {
      waveMgr.spawnShatterParticles(player.x, player.y, '#34d399', wasDownedOrDying ? 16 : 10);
    }
    if (wasDownedOrDying && waveMgr?.allies) {
      AllyCommunicationSystem.onUnitRevived(player, waveMgr.allies, true);
    }
    uiMgr.showToast(wasDownedOrDying ? 'ADMIN: PLAYER REVIVED & FULL HEALED' : 'ADMIN: PLAYER FULL HEALED');
  });

  document.getElementById('adm-player-upgrades-max')?.addEventListener('click', () => {
    if (setAllPlayerAdminStats('max', deps)) return;
    const maxTotalPoints = CONFIG.PLAYER.skillPointSchedule?.maxPoints ?? 45;
    uiMgr.showToast(`ADMIN: PLAYER UPGRADES FILLED TO ${maxTotalPoints} PTS`);
  });

  document.getElementById('adm-player-upgrades-reset')?.addEventListener('click', () => {
    if (setAllPlayerAdminStats('zero', deps)) return;
    uiMgr.showToast('ADMIN: PLAYER UPGRADES ZEROED');
  });

  renderAdminPlayerUpgrades(deps);

  if (uiMgr) {
    uiMgr.onAdminAllyStatStep = (statKey, delta) => {
      const targets = getSelectedAdminAllies(waveMgr, state, coopClient);
      if (targets.length === 0) return;
      if (state.isCoopMode && coopClient) {
        sendCoopAdmin(coopClient, uiMgr, 'ally_set_stat', {
          targetId: getSelectedAllyTargetId(),
          statKey,
          delta
        });
        return;
      }
      const { crew } = getAllySyncContext();
      targets.forEach((ally) => {
        const cur = ally.stats?.[statKey] || 0;
        ally.setAdminStat(statKey, cur + delta, crew, Boolean(state.allyGodMode || ally.godMode));
      });
      renderAdminAllyUpgrades(waveMgr, uiMgr, state, coopClient);
    };
  }

  document.getElementById('adm-ally-select')?.addEventListener('change', () => {
    const selectedTargets = getSelectedAdminAllies(waveMgr, state, coopClient);
    const allies = getAdminAlliesList(waveMgr, state, coopClient);
    const chassisSelect = document.getElementById('adm-ally-chassis-select');
    pendingAllyChassisSwap.until = 0;
    if (chassisSelect && allies.length > 0) {
      const refAlly = selectedTargets[0] || allies[0];
      syncChassisSelectValue(chassisSelect, selectedTargets, {
        allowOverwrite: true,
        targetId: getSelectedAllyTargetId()
      });
      const allyCube = document.getElementById('adm-ally-tank-preview-cube');
      const previewKey = (chassisSelect.value && CONFIG.CHASSIS[chassisSelect.value])
        ? chassisSelect.value
        : (refAlly?.activeChassis || 'basic');
      const refColor = selectedTargets.length === 1 ? (refAlly?.fillColor || null) : null;
      const refStroke = selectedTargets.length === 1 ? (refAlly?.strokeColor || null) : null;
      if (allyCube) {
        allyCube.dataset.chassisKey = previewKey;
        allyCube.dataset.colorKey = serializeFillKey(refColor);
      }
      if (uiMgr) uiMgr.updateAdminAllyPreview(previewKey, refColor, refStroke);
    }
    renderAdminAllyUpgrades(waveMgr, uiMgr, state, coopClient);
  });

  document.getElementById('adm-ally-upgrades-max')?.addEventListener('click', () => {
    const targets = getSelectedAdminAllies(waveMgr, state, coopClient);
    if (targets.length === 0) {
      uiMgr.showToast('ADMIN: NO ACTIVE TEAMMATES IN RUN');
      return;
    }
    if (state.isCoopMode && coopClient) {
      sendCoopAdmin(coopClient, uiMgr, 'ally_set_all_stats', {
        targetId: getSelectedAllyTargetId(),
        mode: 'max'
      });
      return;
    }
    const { crew } = getAllySyncContext();
    targets.forEach((ally) => {
      ally.setAllAdminStats('max', crew, Boolean(state.allyGodMode || ally.godMode));
    });
    renderAdminAllyUpgrades(waveMgr, uiMgr, state, coopClient);
    const maxTotalPoints = CONFIG.PLAYER.skillPointSchedule?.maxPoints ?? 45;
    const label = targets.length > 1
      ? `ALL TEAMMATES FILLED TO ${maxTotalPoints} PTS`
      : `${String(targets[0].name || 'TEAMMATE').toUpperCase()} FILLED TO ${maxTotalPoints} PTS`;
    uiMgr.showToast(`ADMIN: ${label}`);
  });

  document.getElementById('adm-ally-upgrades-reset')?.addEventListener('click', () => {
    const targets = getSelectedAdminAllies(waveMgr, state, coopClient);
    if (targets.length === 0) {
      uiMgr.showToast('ADMIN: NO ACTIVE TEAMMATES IN RUN');
      return;
    }
    if (state.isCoopMode && coopClient) {
      sendCoopAdmin(coopClient, uiMgr, 'ally_set_all_stats', {
        targetId: getSelectedAllyTargetId(),
        mode: 'zero'
      });
      return;
    }
    const { crew } = getAllySyncContext();
    targets.forEach((ally) => {
      ally.setAllAdminStats('zero', crew, Boolean(state.allyGodMode || ally.godMode));
    });
    renderAdminAllyUpgrades(waveMgr, uiMgr, state, coopClient);
    const label = targets.length > 1
      ? 'ALL TEAMMATES UPGRADES ZEROED'
      : `${String(targets[0].name || 'TEAMMATE').toUpperCase()} UPGRADES ZEROED`;
    uiMgr.showToast(`ADMIN: ${label}`);
  });

  document.getElementById('adm-ally-chassis-select')?.addEventListener('change', (e) => {
    const nextKey = e.target.value;
    if (!nextKey || !CONFIG.CHASSIS[nextKey]) return;
    clearMixedChassisPlaceholder(e.target);
    const selectedTargets = getSelectedAdminAllies(waveMgr, state, coopClient);
    const refAlly = selectedTargets.length === 1 ? selectedTargets[0] : null;
    const allyCube = document.getElementById('adm-ally-tank-preview-cube');
    if (allyCube) {
      allyCube.dataset.chassisKey = nextKey;
      allyCube.dataset.colorKey = serializeFillKey(refAlly?.fillColor);
    }
    if (uiMgr) uiMgr.updateAdminAllyPreview(nextKey, refAlly?.fillColor || null, refAlly?.strokeColor || null);
    applyAllyChassisModification(nextKey);
  });

  document.getElementById('adm-ally-lvl-10')?.addEventListener('click', () => {
    const targets = getSelectedAdminAllies(waveMgr, state, coopClient);
    if (targets.length === 0) {
      uiMgr.showToast('ADMIN: NO ACTIVE TEAMMATES IN RUN');
      return;
    }
    if (state.isCoopMode && coopClient) {
      sendCoopAdmin(coopClient, uiMgr, 'ally_grant_levels', {
        targetId: getSelectedAllyTargetId(),
        levelsToAdd: 10
      });
      return;
    }
    const maxLvl = CONFIG.PLAYER.maxLevel || 150;
    if (targets.length === 1 && (targets[0].level || 1) >= maxLvl) {
      const who = String(targets[0].name || 'TEAMMATE').toUpperCase();
      uiMgr.showToast(`ADMIN: ${who} ALREADY AT MAX LEVEL ${maxLvl}`);
      return;
    }
    const { unlocked, crew } = getAllySyncContext();
    let singleGained = 0;
    let singleNewLvl = 1;
    targets.forEach((ally) => {
      const startLvl = ally.level || 1;
      const targetLvl = Math.min(maxLvl, startLvl + 10);
      const nextLvl = ally.setAdminLevel(
        targetLvl,
        unlocked,
        crew,
        Boolean(state.allyGodMode || ally.godMode),
        state.activeChassis,
        waveMgr.allies,
        waveMgr.waveNumber
      );
      singleGained = Math.max(0, nextLvl - startLvl);
      singleNewLvl = nextLvl;
    });
    populateAdminAllySelect(waveMgr, uiMgr, true, state, coopClient);
    if (targets.length > 1) {
      uiMgr.showToast('ADMIN: +10 LEVELS GRANTED TO ALL TEAMMATES');
    } else {
      const who = String(targets[0].name || 'TEAMMATE').toUpperCase();
      uiMgr.showToast(`ADMIN: ${who} +${singleGained} LEVELS (NOW LVL ${singleNewLvl})`);
    }
  });

  document.getElementById('adm-ally-lvl-max')?.addEventListener('click', () => {
    const targets = getSelectedAdminAllies(waveMgr, state, coopClient);
    if (targets.length === 0) {
      uiMgr.showToast('ADMIN: NO ACTIVE TEAMMATES IN RUN');
      return;
    }
    if (state.isCoopMode && coopClient) {
      sendCoopAdmin(coopClient, uiMgr, 'ally_grant_max_level', {
        targetId: getSelectedAllyTargetId()
      });
      return;
    }
    const maxLvl = CONFIG.PLAYER.maxLevel || 150;
    const { unlocked, crew } = getAllySyncContext();
    targets.forEach((ally) => {
      ally.setAdminLevel(
        maxLvl,
        unlocked,
        crew,
        Boolean(state.allyGodMode || ally.godMode),
        state.activeChassis,
        waveMgr.allies,
        waveMgr.waveNumber
      );
    });
    populateAdminAllySelect(waveMgr, uiMgr, true, state, coopClient);
    if (targets.length > 1) {
      uiMgr.showToast(`ADMIN: MAX LEVEL ${maxLvl} GRANTED TO ALL TEAMMATES`);
    } else {
      const who = String(targets[0].name || 'TEAMMATE').toUpperCase();
      uiMgr.showToast(`ADMIN: ${who} SET TO MAX LEVEL ${maxLvl}`);
    }
  });

  document.getElementById('adm-ally-randomize-chassis')?.addEventListener('click', () => {
    const targets = getSelectedAdminAllies(waveMgr, state, coopClient);
    if (targets.length === 0) {
      uiMgr.showToast('ADMIN: NO ACTIVE TEAMMATES IN RUN');
      return;
    }
    if (state.isCoopMode && coopClient) {
      pendingAllyChassisSwap.until = 0;
      sendCoopAdmin(coopClient, uiMgr, 'ally_randomize_chassis', {
        targetId: getSelectedAllyTargetId()
      });
      return;
    }
    const chassisKeys = Object.keys(CONFIG.CHASSIS || {});
    if (chassisKeys.length === 0) return;

    const { unlocked, crew } = getAllySyncContext();
    let firstPickedKey = null;
    targets.forEach((ally) => {
      const pool = chassisKeys.length > 1
        ? chassisKeys.filter(k => k !== ally.activeChassis)
        : chassisKeys;
      const randomKey = pool[Math.floor(Math.random() * pool.length)] || chassisKeys[0];
      if (!firstPickedKey) firstPickedKey = randomKey;

      if (ally.dead || ally.destroyed || ally.isDying) {
        ally.adminLockedChassis = randomKey;
      } else {
        ally.setAdminChassis(
          randomKey,
          unlocked,
          crew,
          Boolean(state.allyGodMode || ally.godMode),
          state.activeChassis,
          waveMgr.allies,
          waveMgr.waveNumber
        );
      }
    });

    const chassisSelect = document.getElementById('adm-ally-chassis-select');
    if (chassisSelect && firstPickedKey && CONFIG.CHASSIS[firstPickedKey]) {
      chassisSelect.value = firstPickedKey;
    }
    populateAdminAllySelect(waveMgr, uiMgr, false, state, coopClient);
    const allyCube = document.getElementById('adm-ally-tank-preview-cube');
    if (allyCube && firstPickedKey) allyCube.dataset.chassisKey = firstPickedKey;
    if (uiMgr && firstPickedKey) uiMgr.updateAdminAllyPreview(firstPickedKey);

    if (targets.length > 1) {
      uiMgr.showToast('ADMIN: RANDOMIZED CHASSIS FOR ALL TEAMMATES');
    } else {
      const chassisName = CONFIG.CHASSIS[firstPickedKey]?.name || firstPickedKey;
      const allyName = String(targets[0].name || 'TEAMMATE').toUpperCase();
      uiMgr.showToast(`ADMIN: ${allyName} RANDOMIZED TO ${chassisName.toUpperCase()}`);
    }
  });

  document.getElementById('adm-ally-revive-btn')?.addEventListener('click', () => {
    const targets = getSelectedAdminAllies(waveMgr, state, coopClient);
    if (targets.length === 0) {
      uiMgr.showToast('ADMIN: NO ACTIVE TEAMMATES IN RUN');
      return;
    }
    if (state.isCoopMode && coopClient) {
      sendCoopAdmin(coopClient, uiMgr, 'ally_revive', {
        targetId: getSelectedAllyTargetId()
      });
      return;
    }
    const { unlocked, crew } = getAllySyncContext();
    targets.forEach((ally, idx) => {
      if (ally.dead || ally.destroyed || ally.isDying) {
        const angle = ((idx - (targets.length - 1) / 2) * 0.95) + Math.PI * 0.85;
        const ax = (player?.x || 0) + Math.cos(angle) * 125;
        const ay = (player?.y || 0) + Math.sin(angle) * 125;
        ally.godMode = Boolean(state.allyGodMode || ally.godMode);
        ally.respawn(
          ax,
          ay,
          waveMgr,
          unlocked,
          crew,
          state.level,
          state.activeChassis,
          waveMgr.allies
        );
      } else if (ally.isDowned) {
        ally.revive(waveMgr, waveMgr.allies);
        ally.hp = ally.godMode ? Infinity : ally.maxHp;
      } else {
        ally.hp = ally.godMode ? Infinity : ally.maxHp;
        ally.isRetreatingToHeal = false;
      }
    });
    populateAdminAllySelect(waveMgr, uiMgr, false, state, coopClient);
    const label = targets.length > 1
      ? 'ALL TEAMMATES REVIVED & HEALED'
      : `${String(targets[0].name || 'TEAMMATE').toUpperCase()} REVIVED & HEALED`;
    uiMgr.showToast(`ADMIN: ${label}`);
  });

  document.getElementById('adm-godmode-toggle')?.addEventListener('change', (e) => {
    const nextEnabled = Boolean(e.target.checked);
    if (state.isCoopMode && coopClient) {
      const targetId = getSelectedPlayerTargetId(state);
      const sent = sendCoopAdmin(coopClient, uiMgr, 'set_god_mode', { targetId, enabled: nextEnabled });
      if (!sent) {
        syncToggleUI();
        return;
      }
      if (targetId === 'self') {
        state.godMode = nextEnabled;
      }
      const godLabel = document.getElementById('adm-godmode-btn-label');
      const godState = document.getElementById('adm-godmode-state');
      if (godLabel) godLabel.classList.toggle('is-active', nextEnabled);
      if (godState) godState.textContent = nextEnabled ? 'ON' : 'OFF';
      return;
    }

    state.godMode = nextEnabled;
    syncToggleUI();
    if (state.godMode) {
      player.hp = Infinity;
      player.maxHp = Infinity;
    } else {
      player.maxHp = 0;
      applyCrewAndStatModifiers();
      player.hp = player.maxHp;
    }
    uiMgr.showToast(`ADMIN: GOD MODE ${state.godMode ? 'ENABLED' : 'DISABLED'}`);
  });

  document.getElementById('adm-ally-godmode-toggle')?.addEventListener('change', (e) => {
    const nextEnabled = Boolean(e.target.checked);
    if (state.isCoopMode && coopClient) {
      const sent = sendCoopAdmin(coopClient, uiMgr, 'set_ally_god_mode', { enabled: nextEnabled });
      if (!sent) {
        syncToggleUI();
        return;
      }
      state.allyGodMode = nextEnabled;
      syncToggleUI();
      return;
    }
    state.allyGodMode = nextEnabled;
    syncToggleUI();

    if (waveMgr) {
      waveMgr._lastExtraCtx = {
        ...(waveMgr._lastExtraCtx || {}),
        allyGodMode: state.allyGodMode
      };
      if (Array.isArray(waveMgr.allies)) {
        const { unlocked, crew } = getAllySyncContext();
        waveMgr.allies.forEach((ally) => {
          if (!ally) return;
          ally.godMode = state.allyGodMode;
          if (state.allyGodMode) {
            if (!ally.dead && !ally.destroyed && !ally.isDying) {
              if (ally.isDowned) {
                ally.isDowned = false;
                ally.downedTimer = 0;
                ally.reviveProgress = 0;
                ally.isBeingRevived = false;
                ally.currentTask = 'ESCORT';
              }
              ally.maxHp = Infinity;
              ally.hp = Infinity;
              ally.isRetreatingToHeal = false;
            }
          } else if (!ally.dead && !ally.destroyed && !ally.isDying) {
            ally.syncLevelAndProgression(
              state.level,
              unlocked,
              crew,
              false,
              state.activeChassis,
              waveMgr.allies,
              waveMgr.waveNumber
            );
          }
        });
      }
    }
    populateAdminAllySelect(waveMgr, uiMgr, false, state, coopClient);
    uiMgr.showToast(`ADMIN: TEAMMATE GOD MODE ${state.allyGodMode ? 'ENABLED' : 'DISABLED'}`);
  });

  document.getElementById('adm-lvl-10')?.addEventListener('click', () => {
    grantLevels(10, deps);
  });

  document.getElementById('adm-lvl-max')?.addEventListener('click', () => {
    grantMaxLevel(deps);
  });

  document.getElementById('adm-spawn-swarmer')?.addEventListener('click', () => {
    if (state.isCoopMode && coopClient) {
      sendCoopAdmin(coopClient, uiMgr, 'spawn_enemy', { enemyType: 'chaser', count: 5, showToast: false });
      return;
    }
    for (let i = 0; i < 5; i++) waveMgr.spawnSingleEnemy(player, 'chaser');
  });

  document.getElementById('adm-spawn-sniper')?.addEventListener('click', () => {
    if (state.isCoopMode && coopClient) {
      sendCoopAdmin(coopClient, uiMgr, 'spawn_enemy', { enemyType: 'ranged', count: 5, showToast: false });
      return;
    }
    for (let i = 0; i < 5; i++) waveMgr.spawnSingleEnemy(player, 'ranged');
  });

  document.getElementById('adm-spawn-heavy')?.addEventListener('click', () => {
    if (state.isCoopMode && coopClient) {
      sendCoopAdmin(coopClient, uiMgr, 'spawn_enemy', { enemyType: 'heavy', count: 3, showToast: false });
      return;
    }
    for (let i = 0; i < 3; i++) waveMgr.spawnSingleEnemy(player, 'heavy');
  });

  document.getElementById('adm-clear-all')?.addEventListener('click', () => {
    if (state.isCoopMode && coopClient) {
      sendCoopAdmin(coopClient, uiMgr, 'clear_all');
      return;
    }
    waveMgr.clearAll();
    uiMgr.showToast('ADMIN: ALL ENTITIES CLEARED');
  });

  document.getElementById('adm-toggle-pause')?.addEventListener('click', () => {
    if (state.isCoopMode && coopClient) {
      sendCoopAdmin(coopClient, uiMgr, 'toggle_pause');
      return;
    }
    waveMgr.isPaused = !waveMgr.isPaused;
    syncToggleUI();
    uiMgr.showToast(`ADMIN: WAVE ${waveMgr.isPaused ? 'PAUSED' : 'RESUMED'}`);
  });

  const waveInput = document.getElementById('adm-wave-input');

  document.getElementById('adm-wave-prev')?.addEventListener('click', () => {
    const prevWave = Math.max(1, getActiveWaveNumber() - 1);
    if (waveInput) waveInput.value = prevWave;
    if (state.isCoopMode && coopClient) {
      sendCoopAdmin(coopClient, uiMgr, 'set_wave', { waveNumber: prevWave });
      return;
    }
    waveMgr.setWaveNumber(prevWave);
    uiMgr.showToast(`ADMIN: WAVE SET TO ${prevWave}`);
  });

  document.getElementById('adm-wave-next')?.addEventListener('click', () => {
    const nextWave = getActiveWaveNumber() + 1;
    if (waveInput) waveInput.value = nextWave;
    if (state.isCoopMode && coopClient) {
      sendCoopAdmin(coopClient, uiMgr, 'set_wave', { waveNumber: nextWave });
      return;
    }
    waveMgr.setWaveNumber(nextWave);
    uiMgr.showToast(`ADMIN: WAVE SET TO ${nextWave}`);
  });

  if (waveInput) {
    waveInput.addEventListener('input', () => {
      const parsed = parseInt(waveInput.value, 10);
      if (!isNaN(parsed) && parsed >= 1) {
        const clamped = Math.min(999, parsed);
        if (state.isCoopMode && coopClient) {
          coopClient.sendAdminAction('set_wave', { waveNumber: clamped, silent: true });
        } else {
          waveMgr.setWaveNumber(clamped);
        }
      }
    });

    waveInput.addEventListener('change', () => {
      const targetWave = Math.max(1, Math.min(999, parseInt(waveInput.value, 10) || 1));
      waveInput.value = targetWave;
      if (state.isCoopMode && coopClient) {
        sendCoopAdmin(coopClient, uiMgr, 'set_wave', { waveNumber: targetWave });
        return;
      }
      waveMgr.setWaveNumber(targetWave);
      uiMgr.showToast(`ADMIN: WAVE SET TO ${targetWave}`);
    });

    waveInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const targetWave = Math.max(1, Math.min(999, parseInt(waveInput.value, 10) || 1));
        waveInput.value = targetWave;
        waveInput.blur();
        if (state.isCoopMode && coopClient) {
          sendCoopAdmin(coopClient, uiMgr, 'set_wave', { waveNumber: targetWave, silent: true });
        } else {
          waveMgr.setWaveNumber(targetWave);
        }
      }
    });
  }

  document.getElementById('adm-debug-overlay')?.addEventListener('change', (e) => {
    state.debugMode = e.target.checked;
    syncToggleUI();
    uiMgr.showToast(`ADMIN: WIREFRAME HITBOXES ${state.debugMode ? 'ENABLED' : 'DISABLED'}`);
  });

  document.getElementById('adm-spawn-shape')?.addEventListener('click', () => {
    const select = document.getElementById('adm-shape-select');
    const countInput = document.getElementById('adm-shape-count');
    const mutSelect = document.getElementById('adm-shape-mutation');
    const crasherInput = document.getElementById('adm-shape-crasher');
    const shapeType = select ? select.value : 'square';
    const count = Math.max(1, Math.min(50, parseInt(countInput ? countInput.value : 1, 10) || 1));
    const mutation = mutSelect ? (mutSelect.value || null) : null;
    const crasher = Boolean(crasherInput?.checked);
    if (state.isCoopMode && coopClient) {
      sendCoopAdmin(coopClient, uiMgr, 'spawn_shape', { shapeType, count, mutation, crasher });
      return;
    }
    waveMgr.spawnShape(player, shapeType, count, true, { mutation, crasher });
    const shapeName = CONFIG.SHAPES.types[shapeType]?.name || shapeType.toUpperCase();
    const mutLabel = mutation && mutation !== 'random'
      ? (CONFIG.SHAPES.mutations?.[mutation]?.label || mutation).toUpperCase() + ' '
      : (mutation === 'random' ? 'RANDOM ' : '');
    const crasherLabel = crasher ? 'CRASHER ' : '';
    uiMgr.showToast(`ADMIN: SPAWNED ${count}x ${mutLabel}${crasherLabel}${shapeName.toUpperCase()}`);
  });

  document.getElementById('adm-clear-shapes')?.addEventListener('click', () => {
    if (state.isCoopMode && coopClient) {
      sendCoopAdmin(coopClient, uiMgr, 'clear_shapes');
      return;
    }
    waveMgr.clearShapes();
    uiMgr.showToast('ADMIN: ALL SHAPES CLEARED');
  });

  document.getElementById('adm-spawn-enemy')?.addEventListener('click', () => {
    const select = document.getElementById('adm-enemy-select');
    const countInput = document.getElementById('adm-enemy-count');
    const enemyType = select ? select.value : 'chaser';
    const count = Math.max(1, Math.min(50, parseInt(countInput ? countInput.value : 1, 10) || 1));
    if (state.isCoopMode && coopClient) {
      sendCoopAdmin(coopClient, uiMgr, 'spawn_enemy', { enemyType, count });
      return;
    }
    let spawnedCount = count;
    if (waveMgr.spawnEnemy) {
      spawnedCount = waveMgr.spawnEnemy(player, enemyType, count) ?? count;
    } else {
      for (let i = 0; i < count; i++) waveMgr.spawnSingleEnemy(player, enemyType);
    }
    const enemyName = CONFIG.ENEMIES[enemyType]?.name || enemyType.toUpperCase();
    uiMgr.showToast(`ADMIN: SPAWNED ${spawnedCount}x ${enemyName.toUpperCase()}`);
  });

  document.getElementById('adm-clear-enemies')?.addEventListener('click', () => {
    if (state.isCoopMode && coopClient) {
      sendCoopAdmin(coopClient, uiMgr, 'clear_enemies');
      return;
    }
    if (waveMgr.clearEnemies) {
      waveMgr.clearEnemies();
    } else {
      waveMgr.enemies = [];
      waveMgr.enemyBullets = [];
    }
    uiMgr.showToast('ADMIN: ALL ENEMIES CLEARED');
  });

  document.getElementById('adm-shape-select')?.addEventListener('change', (e) => {
    if (uiMgr) uiMgr.updateAdminShapePreview(e.target.value);
  });
  document.getElementById('adm-shape-mutation')?.addEventListener('change', () => {
    if (uiMgr) uiMgr.updateAdminShapePreview();
  });
  document.getElementById('adm-shape-crasher')?.addEventListener('change', () => {
    if (uiMgr) uiMgr.updateAdminShapePreview();
  });

  document.getElementById('adm-enemy-select')?.addEventListener('change', (e) => {
    if (uiMgr) uiMgr.updateAdminEnemyPreview(e.target.value);
  });
}
