import { CONFIG, computeStrokeColor, normalizeHexColor, normalizeCustomColorConfig, resolveThemeFillAndStroke, resolveCssFill } from '../core/config.js';
import { isStorageUserAdmin, isStorageUserOwner } from '../core/adminWhitelist.js';
import { drawPreviewPolygon } from './uiPreviews.js';
import { initAdminSupabaseUI } from './uiAdminSupabase.js';

export function initAdminMenuUI(ui) {
  ui.adminSecretPass = '180807';

  const openAdminBtn = document.getElementById('open-admin-btn');
  const settingsOpenAdminBtn = document.getElementById('settings-open-admin-btn');
  const passInput = document.getElementById('admin-pass-input');
  const passError = document.getElementById('admin-pass-error');
  const passSubmitBtn = document.getElementById('admin-pass-submit-btn');
  const passCancelBtn = document.getElementById('admin-pass-cancel-btn');
  const closeUserDataBtn = document.getElementById('close-admin-user-data-btn');

  const checkAdminAuthorized = () => isStorageUserAdmin(ui.storage);

  if (openAdminBtn) {
    openAdminBtn.addEventListener('click', () => {
      if (!checkAdminAuthorized()) {
        ui.showToast('ACCESS DENIED: AUTHORIZED ADMIN ACCOUNT REQUIRED');
        return;
      }
      showAdminPassModal(ui);
    });
  }

  if (settingsOpenAdminBtn) {
    settingsOpenAdminBtn.addEventListener('click', async () => {
      if (!checkAdminAuthorized()) {
        await ui.storage?.refreshAdminAccess?.();
        if (!checkAdminAuthorized()) {
          ui.showToast('ACCESS DENIED: AUTHORIZED ADMIN ACCOUNT REQUIRED');
          return;
        }
      }
      ui.hideSettings();
      ui.showAdminPanel(ui.isGameActive() ? 'battle' : 'userdata');
    });
  }

  const hiddenAdminInput = document.getElementById('hidden-admin-input');
  if (hiddenAdminInput) {
    const checkHiddenInput = () => {
      const val = hiddenAdminInput.value.trim();
      if (val === ui.adminSecretPass) {
        if (!checkAdminAuthorized()) {
          hiddenAdminInput.value = '';
          ui.showToast('ACCESS DENIED: ADMIN PRIVILEGES REQUIRED');
          return;
        }
        hiddenAdminInput.value = '';
        hiddenAdminInput.blur();
        ui.hideSettings();
        ui.showAdminPanel(ui.isGameActive() ? 'battle' : 'userdata');
        ui.showToast('ADMIN ACCESS GRANTED: CONSOLE UNLOCKED');
      }
    };

    hiddenAdminInput.addEventListener('input', checkHiddenInput);
    hiddenAdminInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        const val = hiddenAdminInput.value.trim();
        if (val === ui.adminSecretPass) {
          checkHiddenInput();
        } else if (val.length === 0) {
          if (!checkAdminAuthorized()) {
            ui.showToast('ACCESS DENIED: ADMIN PRIVILEGES REQUIRED');
            return;
          }
          showAdminPassModal(ui);
        } else {
          ui.showToast('ACCESS DENIED: INCORRECT PASSKEY');
          hiddenAdminInput.value = '';
        }
      }
    });
  }

  if (passCancelBtn) {
    passCancelBtn.addEventListener('click', () => hideAdminPassModal(ui));
  }

  const verifyAndUnlock = () => {
    if (!checkAdminAuthorized()) {
      if (passError) {
        passError.textContent = 'ACCESS DENIED: ACCOUNT NOT WHITELISTED';
        passError.classList.remove('hidden');
      }
      ui.showToast('ACCESS DENIED: ADMIN PRIVILEGES REQUIRED');
      return;
    }
    const entered = passInput ? passInput.value.trim() : '';
    if (entered === ui.adminSecretPass) {
      if (passError) passError.classList.add('hidden');
      if (passInput) {
        passInput.value = '';
        passInput.type = 'password';
      }
      hideAdminPassModal(ui);
      ui.hideSettings();
      ui.showAdminPanel('userdata');
      ui.showToast('ADMIN ACCESS GRANTED: CONSOLE UNLOCKED');
    } else {
      if (passError) {
        passError.textContent = 'ACCESS DENIED: INCORRECT SECRET PASSWORD';
        passError.classList.remove('hidden');
      }
      if (passInput) {
        passInput.focus();
        passInput.select();
      }
    }
  };

  const togglePassBtn = document.getElementById('toggle-admin-pass-visibility');
  if (togglePassBtn && passInput) {
    togglePassBtn.addEventListener('click', () => {
      const isPassword = passInput.type === 'password';
      passInput.type = isPassword ? 'text' : 'password';
      togglePassBtn.textContent = isPassword ? 'HIDE' : 'SHOW';
      togglePassBtn.title = isPassword ? 'Hide password' : 'Show password';
    });
  }

  if (passSubmitBtn) passSubmitBtn.addEventListener('click', verifyAndUnlock);
  if (passInput) {
    passInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        verifyAndUnlock();
      }
    });
  }

  if (closeUserDataBtn) {
    closeUserDataBtn.addEventListener('click', () => ui.hideAdminPanel());
  }

  document.getElementById('close-admin-btn')?.addEventListener('click', () => ui.hideAdminPanel());

  if (ui.adminModal) {
    ui.adminModal.addEventListener('click', (e) => {
      if (e.target === ui.adminModal) {
        ui.hideAdminPanel();
      }
    });
  }

  ['userdata', 'crew', 'battle', 'telemetry', 'supabase', 'access'].forEach(tabKey => {
    document.getElementById(`tab-adm-${tabKey}-btn`)?.addEventListener('click', () => {
      if (tabKey === 'access' && !isStorageUserOwner(ui.storage)) {
        ui.showToast('OWNER (@Jorgen #00000001) ACCESS REQUIRED');
        return;
      }
      ui.switchAdminTab(tabKey);
      if (tabKey === 'userdata') {
        startAdminCustomPreviewLoop(ui);
      } else if (tabKey === 'supabase') {
        ui.openAdminSupabaseTab?.();
      } else if (tabKey === 'access') {
        ui.openAdminAccessTab?.();
      }
    });
  });

  document.getElementById('adm-clear-telemetry-btn')?.addEventListener('click', () => {
    const consoleEl = document.getElementById('debug-log-console');
    if (consoleEl) consoleEl.innerHTML = '';
    ui.showToast('ADMIN: TELEMETRY LOG CLEARED');
  });

  setupAdminDataActions(ui);
  initAdminSupabaseUI(ui);
  ui.syncAdminAccessUI?.();
}

export function showAdminPassModal(ui) {
  const passModal = document.getElementById('admin-pass-modal');
  if (!passModal) {
    ui.showAdminPanel(ui.isGameActive() ? 'battle' : 'userdata');
    return;
  }
  const passInput = document.getElementById('admin-pass-input');
  const passError = document.getElementById('admin-pass-error');
  const togglePassBtn = document.getElementById('toggle-admin-pass-visibility');
  if (passError) passError.classList.add('hidden');
  if (passInput) {
    passInput.value = '';
    passInput.type = 'password';
  }
  if (togglePassBtn) {
    togglePassBtn.textContent = 'SHOW';
    togglePassBtn.title = 'Show password';
  }
  ui.openModal(passModal);
  setTimeout(() => passInput?.focus(), 80);
}

export function hideAdminPassModal(ui) {
  const passModal = document.getElementById('admin-pass-modal');
  if (!passModal) return;
  const passInput = document.getElementById('admin-pass-input');
  const togglePassBtn = document.getElementById('toggle-admin-pass-visibility');
  if (passInput) {
    passInput.value = '';
    passInput.type = 'password';
  }
  if (togglePassBtn) {
    togglePassBtn.textContent = 'SHOW';
    togglePassBtn.title = 'Show password';
  }
  ui.closeModal(passModal);
}

export function populateAdminUserDataForm(ui) {
  const data = ui.storage.data;
  const isUser = Boolean(ui.storage.currentUser);
  const canUseAdminGradient = isStorageUserAdmin(ui.storage);

  const badge = document.getElementById('admin-active-profile-badge');
  if (badge) {
    const acctId = ui.storage.getFormattedAccountId?.();
    const roleTag = isStorageUserOwner(ui.storage) ? 'OWNER' : 'ADMIN';
    badge.textContent = isUser
      ? `${roleTag}: ${ui.storage.currentUser.email || 'USER'}${acctId ? ` (#${acctId})` : ''}`
      : 'GUEST';
    badge.style.removeProperty('color');
  }

  const coinsInput = document.getElementById('adm-input-coins');
  const highscoreInput = document.getElementById('adm-input-highscore');
  const maxwaveInput = document.getElementById('adm-input-maxwave');
  const pilotnameInput = document.getElementById('adm-input-pilotname');

  if (coinsInput) coinsInput.value = data.coins || 0;
  if (highscoreInput) highscoreInput.value = data.highScore || 0;
  if (maxwaveInput) maxwaveInput.value = data.maxWave || 1;
  if (pilotnameInput) pilotnameInput.value = data.playerName || 'Player';

  const crew = data.crewLevels || {};
  const loaderInput = document.getElementById('adm-crew-loader');
  const gunnerInput = document.getElementById('adm-crew-gunner');
  const driverInput = document.getElementById('adm-crew-driver');
  const commanderInput = document.getElementById('adm-crew-commander');

  if (loaderInput) loaderInput.value = crew.loader || 0;
  if (gunnerInput) gunnerInput.value = crew.gunner || 0;
  if (driverInput) driverInput.value = crew.driver || 0;
  if (commanderInput) commanderInput.value = crew.commander || 0;

  const customStatus = document.getElementById('adm-custom-color-status');
  const baseHex = normalizeHexColor(data.customColor, '#00b2e1');
  const draft = normalizeCustomColorConfig(data.customColorConfig, baseHex);
  if (!canUseAdminGradient) {
    draft.mode = 'flat';
  }
  ui._admCustomColorDraft = draft;

  const isCustomActive = (data.activeColor === 'custom');
  if (customStatus) {
    customStatus.textContent = isCustomActive ? 'ACTIVE: EQUIPPED' : 'INACTIVE';
    customStatus.classList.toggle('is-active', isCustomActive);
    customStatus.style.removeProperty('background');
    customStatus.style.removeProperty('color');
    customStatus.style.removeProperty('border-color');
  }

  syncCustomColorEditorUI(ui, { rebuildStops: true, canUseAdminGradient });
  startAdminCustomPreviewLoop(ui);

  renderAdminChassisPills(ui);
}

const ADMIN_EXTRA_STOP_PALETTE = ['#38bdf8', '#818cf8', '#c084fc', '#f472b6', '#f97316', '#34d399'];

function getAutoStrokeHex(draft) {
  if (draft.mode === 'gradient' && Array.isArray(draft.gradientColors) && draft.gradientColors.length > 0) {
    return computeStrokeColor(draft.gradientColors[0]);
  }
  return computeStrokeColor(draft.color || '#00b2e1');
}

function renderAdminCustomPreviewFrame(ui) {
  const canvas = document.getElementById('adm-custom-preview-canvas');
  if (!canvas || !ui._admCustomColorDraft) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width || 320;
  const h = canvas.height || 320;
  ctx.clearRect(0, 0, w, h);

  const { fillColor, strokeColor } = resolveThemeFillAndStroke(
    'custom',
    ui._admCustomColorDraft,
    '#00b2e1',
    '#0083a8'
  );

  const cx = w * 0.5;
  const cy = h * 0.5;
  const radius = Math.min(w, h) * 0.25;
  const angle = ui._admCustomPreviewAngle ?? -0.78;
  const barrelLen = radius * 1.88;
  const barrelW = radius * 0.84;
  const strokeWidth = Math.max(5, Math.round(radius * 0.14));

  ctx.save();
  ctx.translate(cx, cy);

  ctx.save();
  ctx.rotate(angle);
  ctx.fillStyle = '#999999';
  ctx.strokeStyle = '#666666';
  ctx.lineWidth = strokeWidth * 0.9;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.rect(0, -barrelW * 0.5, barrelLen, barrelW);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  drawPreviewPolygon(ctx, 0, 0, radius, 0, angle, fillColor, strokeColor, strokeWidth);

  ctx.restore();
}

function startAdminCustomPreviewLoop(ui) {
  if (ui._admCustomPreviewRaf) return;
  let lastTime = performance.now();
  const tick = (now) => {
    const modalActive = Boolean(ui.adminModal?.classList.contains('active'));
    const userPaneVisible = Boolean(
      document.getElementById('adm-tab-pane-userdata') &&
      !document.getElementById('adm-tab-pane-userdata').classList.contains('hidden')
    );
    if (!modalActive || !userPaneVisible) {
      ui._admCustomPreviewRaf = null;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
    lastTime = now;
    ui._admCustomPreviewAngle = (ui._admCustomPreviewAngle ?? -0.78) + dt * 0.65;
    renderAdminCustomPreviewFrame(ui);
    ui._admCustomPreviewRaf = requestAnimationFrame(tick);
  };
  ui._admCustomPreviewRaf = requestAnimationFrame(tick);
}

function syncCustomColorEditorUI(ui, { rebuildStops = false, canUseAdminGradient = null } = {}) {
  const draft = ui._admCustomColorDraft;
  if (!draft) return;

  const isAdmin = canUseAdminGradient !== null
    ? Boolean(canUseAdminGradient)
    : isStorageUserAdmin(ui.storage);

  if (!isAdmin) {
    draft.mode = 'flat';
  }

  const isGradient = draft.mode === 'gradient';
  const modeFlatBtn = document.getElementById('adm-custom-mode-flat');
  const modeGradBtn = document.getElementById('adm-custom-mode-gradient');
  const flatPane = document.getElementById('adm-custom-flat-pane');
  const gradPane = document.getElementById('adm-custom-gradient-pane');
  const animWrap = document.getElementById('adm-custom-grad-animated-wrap');
  const animCheckbox = document.getElementById('adm-custom-grad-animated');
  const addStopBtn = document.getElementById('adm-custom-grad-add-stop');

  if (modeFlatBtn) modeFlatBtn.classList.toggle('active', !isGradient);
  if (modeGradBtn) {
    modeGradBtn.classList.toggle('active', isGradient);
    modeGradBtn.disabled = !isAdmin;
    modeGradBtn.title = isAdmin ? 'Admin Exclusive Gradient Editor' : 'Admin access required';
  }
  if (flatPane) flatPane.classList.toggle('hidden', isGradient);
  if (gradPane) gradPane.classList.toggle('hidden', !isGradient);
  if (animWrap) animWrap.classList.toggle('hidden', !isGradient);
  if (animCheckbox) animCheckbox.checked = draft.animated !== false;
  if (addStopBtn) addStopBtn.disabled = draft.gradientColors.length >= 4;

  const flatPicker = document.getElementById('adm-custom-color-picker');
  const flatHex = document.getElementById('adm-custom-color-hex');
  const flatPreview = document.getElementById('adm-custom-color-preview-box');
  if (flatPicker && flatPicker.value.toLowerCase() !== draft.color) {
    flatPicker.value = draft.color;
  }
  if (flatHex && document.activeElement !== flatHex) {
    flatHex.value = draft.color.toUpperCase();
  }

  const { fillColor, strokeColor } = resolveThemeFillAndStroke('custom', draft, '#00b2e1', '#0083a8');
  if (flatPreview) {
    flatPreview.style.background = resolveCssFill(fillColor, draft.color);
    flatPreview.style.borderColor = strokeColor;
  }

  if (rebuildStops) {
    renderAdminGradientStopRows(ui);
  }

  const isCustomStroke = Boolean(draft.customStroke);
  const strokeDisplayHex = draft.customStroke || getAutoStrokeHex(draft);
  const strokePicker = document.getElementById('adm-custom-stroke-picker');
  const strokeHex = document.getElementById('adm-custom-stroke-hex');
  const strokeTag = document.getElementById('adm-custom-stroke-mode-tag');
  const strokeResetBtn = document.getElementById('adm-custom-stroke-reset-btn');

  if (strokePicker && strokePicker.value.toLowerCase() !== strokeDisplayHex) {
    strokePicker.value = strokeDisplayHex;
  }
  if (strokeHex && document.activeElement !== strokeHex) {
    strokeHex.value = strokeDisplayHex.toUpperCase();
  }
  if (strokeTag) {
    strokeTag.textContent = isCustomStroke
      ? 'CUSTOM'
      : (isGradient ? 'AUTO (GRADIENT)' : 'AUTO (74%)');
    strokeTag.classList.toggle('is-custom', isCustomStroke);
  }
  if (strokeResetBtn) {
    strokeResetBtn.disabled = !isCustomStroke;
  }

  renderAdminCustomPreviewFrame(ui);
}

function renderAdminGradientStopRows(ui) {
  const container = document.getElementById('adm-custom-grad-stops');
  const draft = ui._admCustomColorDraft;
  if (!container || !draft) return;

  container.innerHTML = '';
  const canRemove = draft.gradientColors.length > 2;

  draft.gradientColors.forEach((stopHex, idx) => {
    const row = document.createElement('div');
    row.className = 'adm-grad-stop-row';

    const badge = document.createElement('span');
    badge.className = 'adm-grad-stop-index';
    badge.textContent = String(idx + 1);

    const picker = document.createElement('input');
    picker.type = 'color';
    picker.className = 'adm-color-swatch-input adm-grad-stop-picker';
    picker.value = stopHex;
    picker.setAttribute('aria-label', `Gradient stop ${idx + 1} color`);

    const hexInput = document.createElement('input');
    hexInput.type = 'text';
    hexInput.maxLength = 7;
    hexInput.className = 'setting-input adm-hex-input adm-grad-stop-hex';
    hexInput.value = stopHex.toUpperCase();
    hexInput.setAttribute('aria-label', `Gradient stop ${idx + 1} hex`);

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'adm-grad-stop-remove';
    removeBtn.textContent = '×';
    removeBtn.title = canRemove ? 'Remove stop' : 'Minimum 2 stops required';
    removeBtn.disabled = !canRemove;

    picker.addEventListener('input', (e) => {
      const next = normalizeHexColor(e.target.value, stopHex);
      draft.gradientColors[idx] = next;
      if (idx === 0) draft.color = next;
      hexInput.value = next.toUpperCase();
      syncCustomColorEditorUI(ui);
    });

    hexInput.addEventListener('input', (e) => {
      let raw = e.target.value.trim();
      if (!raw.startsWith('#')) raw = `#${raw}`;
      if (/^#[0-9A-Fa-f]{6}$/.test(raw)) {
        const next = raw.toLowerCase();
        draft.gradientColors[idx] = next;
        if (idx === 0) draft.color = next;
        picker.value = next;
        syncCustomColorEditorUI(ui);
      }
    });

    hexInput.addEventListener('blur', () => {
      let raw = hexInput.value.trim();
      if (!raw.startsWith('#')) raw = `#${raw}`;
      const next = /^#[0-9A-Fa-f]{6}$/.test(raw)
        ? raw.toLowerCase()
        : (draft.gradientColors[idx] || '#38bdf8');
      draft.gradientColors[idx] = next;
      if (idx === 0) draft.color = next;
      picker.value = next;
      hexInput.value = next.toUpperCase();
      syncCustomColorEditorUI(ui);
    });

    removeBtn.addEventListener('click', () => {
      if (draft.gradientColors.length <= 2) return;
      draft.gradientColors.splice(idx, 1);
      syncCustomColorEditorUI(ui, { rebuildStops: true });
    });

    row.appendChild(badge);
    row.appendChild(picker);
    row.appendChild(hexInput);
    row.appendChild(removeBtn);
    container.appendChild(row);
  });
}

export function renderAdminChassisPills(ui) {
  const container = document.getElementById('adm-chassis-pills');
  if (!container) return;
  container.innerHTML = '';

  const unlocked = ui.storage.data.unlockedChassis || ['basic'];
  const tierGroups = [
    { tier: 1, label: 'TIER 1 — STARTER (LVL 1)', keys: [] },
    { tier: 2, label: 'TIER 2 — EVOLUTION (LVL 15)', keys: [] },
    { tier: 3, label: 'TIER 3 — ADVANCED (LVL 30)', keys: [] },
    { tier: 4, label: 'TIER 4 — APEX (LVL 45)', keys: [] },
    { tier: 5, label: 'TIER 5 — OVERDRIVE (LVL 60)', keys: [] },
    { tier: 6, label: 'TIER 6 — TITAN (LVL 75)', keys: [] }
  ];

  Object.keys(CONFIG.CHASSIS).forEach(key => {
    const chassis = CONFIG.CHASSIS[key];
    const displayTier = typeof chassis.tier === 'number'
      ? Math.min(6, Math.max(1, chassis.tier + 1))
      : (chassis.reqLevel >= 75 ? 6 : chassis.reqLevel >= 60 ? 5 : chassis.reqLevel >= 45 ? 4 : chassis.reqLevel >= 30 ? 3 : chassis.reqLevel >= 15 ? 2 : 1);
    const group = tierGroups.find(g => g.tier === displayTier) || tierGroups[2];
    group.keys.push(key);
  });

  tierGroups.forEach(group => {
    if (group.keys.length === 0) return;
    group.keys.sort((a, b) => CONFIG.CHASSIS[a].name.localeCompare(CONFIG.CHASSIS[b].name));

    const section = document.createElement('div');
    section.className = 'admin-pills-tier-group';

    const header = document.createElement('div');
    header.className = 'admin-pills-tier-header';
    header.textContent = group.label;
    section.appendChild(header);

    const row = document.createElement('div');
    row.className = 'admin-pills-tier-row';

    group.keys.forEach(key => {
      const chassis = CONFIG.CHASSIS[key];
      const pill = document.createElement('div');
      const isUnlocked = unlocked.includes(key);
      pill.className = `admin-toggle-pill ${isUnlocked ? 'active' : ''}`;
      pill.textContent = `${chassis.name.toUpperCase()} ${isUnlocked ? 'UNLOCKED' : '[LOCKED]'}`;

      pill.addEventListener('click', () => {
        if (key === 'basic') return;
        let current = [...(ui.storage.data.unlockedChassis || ['basic'])];
        if (current.includes(key)) {
          current = current.filter(c => c !== key);
          ui.showToast(`ADMIN: LOCKED ${chassis.name.toUpperCase()}`);
        } else {
          current.push(key);
          ui.showToast(`ADMIN: UNLOCKED ${chassis.name.toUpperCase()}`);
        }
        ui.storage.updateUserData({ unlockedChassis: current });
        ui.refreshAllUIFromStorage();
        renderAdminChassisPills(ui);
      });

      row.appendChild(pill);
    });

    section.appendChild(row);
    container.appendChild(section);
  });
}

export function setupAdminDataActions(ui) {
  document.getElementById('adm-set-coins-btn')?.addEventListener('click', () => {
    const val = parseInt(document.getElementById('adm-input-coins')?.value, 10);
    if (!isNaN(val)) {
      ui.storage.updateUserData({ coins: val });
      ui.refreshAllUIFromStorage();
      ui.showToast(`ADMIN: COINS SET TO ${val.toLocaleString()}`);
    }
  });

  document.getElementById('adm-set-highscore-btn')?.addEventListener('click', () => {
    const val = parseInt(document.getElementById('adm-input-highscore')?.value, 10);
    if (!isNaN(val)) {
      ui.storage.updateUserData({ highScore: val });
      ui.refreshAllUIFromStorage();
      ui.showToast(`ADMIN: HIGH SCORE SET TO ${val.toLocaleString()}`);
    }
  });

  document.getElementById('adm-set-maxwave-btn')?.addEventListener('click', () => {
    const val = parseInt(document.getElementById('adm-input-maxwave')?.value, 10);
    if (!isNaN(val)) {
      ui.storage.updateUserData({ maxWave: val });
      ui.refreshAllUIFromStorage();
      ui.showToast(`ADMIN: MAX WAVE SET TO ${val}`);
    }
  });

  document.getElementById('adm-set-pilotname-btn')?.addEventListener('click', () => {
    const val = document.getElementById('adm-input-pilotname')?.value;
    if (val) {
      ui.storage.updateUserData({ playerName: val });
      ui.refreshAllUIFromStorage();
      ui.showToast(`ADMIN: PILOT NAME SET TO ${val}`);
    }
  });

  document.querySelectorAll('.adm-save-crew-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const crewKey = e.currentTarget.getAttribute('data-crew');
      const input = document.getElementById(`adm-crew-${crewKey}`);
      const lvl = parseInt(input?.value, 10);
      if (!isNaN(lvl) && crewKey) {
        const crewUpdates = { [crewKey]: lvl };
        ui.storage.updateUserData({ crewLevels: crewUpdates });
        ui.refreshAllUIFromStorage();
        if (ui.onColorChangeCallback) ui.onColorChangeCallback();
        ui.showToast(`ADMIN: ${crewKey.toUpperCase()} LEVEL SET TO ${lvl}`);
      }
    });
  });

  document.getElementById('adm-preset-rich')?.addEventListener('click', () => {
    const newCoins = (ui.storage.data.coins || 0) + 50000;
    ui.storage.updateUserData({ coins: newCoins });
    populateAdminUserDataForm(ui);
    ui.refreshAllUIFromStorage();
    ui.showToast('ADMIN: +50,000 COINS ADDED');
  });

  document.getElementById('adm-preset-million')?.addEventListener('click', () => {
    const newCoins = (ui.storage.data.coins || 0) + 1000000;
    ui.storage.updateUserData({ coins: newCoins });
    populateAdminUserDataForm(ui);
    ui.refreshAllUIFromStorage();
    ui.showToast('ADMIN: +1,000,000 COINS ADDED');
  });

  document.getElementById('adm-preset-max-crew')?.addEventListener('click', () => {
    ui.storage.updateUserData({
      crewLevels: { loader: 50, gunner: 50, driver: 50, commander: 50 }
    });
    populateAdminUserDataForm(ui);
    ui.refreshAllUIFromStorage();
    if (ui.onColorChangeCallback) ui.onColorChangeCallback();
    ui.showToast('ADMIN: ALL CREW MAXED TO LEVEL 50');
  });

  document.getElementById('adm-preset-unlock-all')?.addEventListener('click', () => {
    const allTanks = Object.keys(CONFIG.CHASSIS);
    const allColors = Object.keys(CONFIG.COLOR_THEMES);
    ui.storage.updateUserData({
      unlockedChassis: allTanks,
      unlockedColors: allColors,
      unlockedColorWheel: true
    });
    populateAdminUserDataForm(ui);
    ui.refreshAllUIFromStorage();
    ui.showToast('ADMIN: ALL TANKS, COLOR THEMES & PALETTES UNLOCKED');
  });

  document.getElementById('adm-preset-reset')?.addEventListener('click', () => {
    if (window.confirm('Reset this profile back to default starter progress?')) {
      ui.storage.updateUserData({
        coins: 0,
        highScore: 0,
        maxWave: 1,
        crewLevels: { loader: 0, gunner: 0, driver: 0, commander: 0 },
        unlockedChassis: ['basic'],
        unlockedColors: ['default'],
        unlockedColorWheel: false,
        activeChassis: 'basic',
        activeColor: 'default'
      });
      populateAdminUserDataForm(ui);
      ui.refreshAllUIFromStorage();
      if (ui.onColorChangeCallback) ui.onColorChangeCallback();
      ui.showToast('ADMIN: PROFILE RESET TO STARTER DEFAULTS');
    }
  });

  document.getElementById('adm-unlock-all-tanks-btn')?.addEventListener('click', () => {
    const allTanks = Object.keys(CONFIG.CHASSIS);
    ui.storage.updateUserData({ unlockedChassis: allTanks });
    populateAdminUserDataForm(ui);
    ui.refreshAllUIFromStorage();
    ui.showToast(`ADMIN: ALL ${allTanks.length} TANKS UNLOCKED`);
  });

  document.getElementById('adm-unlock-all-colors-btn')?.addEventListener('click', () => {
    const allColors = Object.keys(CONFIG.COLOR_THEMES);
    ui.storage.updateUserData({ unlockedColors: allColors });
    populateAdminUserDataForm(ui);
    ui.refreshAllUIFromStorage();
    ui.showToast('ADMIN: ALL COLOR PALETTES UNLOCKED');
  });

  const admPicker = document.getElementById('adm-custom-color-picker');
  const admHex = document.getElementById('adm-custom-color-hex');
  const admStrokePicker = document.getElementById('adm-custom-stroke-picker');
  const admStrokeHex = document.getElementById('adm-custom-stroke-hex');
  const admStrokeResetBtn = document.getElementById('adm-custom-stroke-reset-btn');
  const admModeFlatBtn = document.getElementById('adm-custom-mode-flat');
  const admModeGradBtn = document.getElementById('adm-custom-mode-gradient');
  const admGradAnimCheckbox = document.getElementById('adm-custom-grad-animated');
  const admGradAddStopBtn = document.getElementById('adm-custom-grad-add-stop');

  const ensureDraft = () => {
    if (!ui._admCustomColorDraft) {
      ui._admCustomColorDraft = normalizeCustomColorConfig(
        ui.storage.data.customColorConfig,
        ui.storage.data.customColor || '#00b2e1'
      );
    }
    return ui._admCustomColorDraft;
  };

  admModeFlatBtn?.addEventListener('click', () => {
    const draft = ensureDraft();
    draft.mode = 'flat';
    syncCustomColorEditorUI(ui);
  });

  admModeGradBtn?.addEventListener('click', () => {
    if (!isStorageUserAdmin(ui.storage)) {
      ui.showToast('ACCESS DENIED: GRADIENT EDITOR IS ADMIN EXCLUSIVE');
      return;
    }
    const draft = ensureDraft();
    draft.mode = 'gradient';
    syncCustomColorEditorUI(ui, { rebuildStops: true });
  });

  admGradAnimCheckbox?.addEventListener('change', (e) => {
    const draft = ensureDraft();
    draft.animated = Boolean(e.target.checked);
    syncCustomColorEditorUI(ui);
  });

  admGradAddStopBtn?.addEventListener('click', () => {
    const draft = ensureDraft();
    if (draft.gradientColors.length >= 4) return;
    const nextColor = ADMIN_EXTRA_STOP_PALETTE.find(c => !draft.gradientColors.includes(c))
      || ADMIN_EXTRA_STOP_PALETTE[draft.gradientColors.length % ADMIN_EXTRA_STOP_PALETTE.length];
    draft.gradientColors.push(nextColor);
    syncCustomColorEditorUI(ui, { rebuildStops: true });
  });

  const applyFlatHexInput = (hex) => {
    const draft = ensureDraft();
    const clean = normalizeHexColor(hex, draft.color || '#00b2e1');
    draft.color = clean;
    if (admPicker) admPicker.value = clean;
    if (admHex && document.activeElement !== admHex) admHex.value = clean.toUpperCase();
    syncCustomColorEditorUI(ui);
  };

  if (admPicker) {
    admPicker.addEventListener('input', (e) => applyFlatHexInput(e.target.value));
  }

  if (admHex) {
    admHex.addEventListener('input', (e) => {
      let val = e.target.value.trim();
      if (!val.startsWith('#')) val = '#' + val;
      if (/^#[0-9A-Fa-f]{6}$/.test(val)) applyFlatHexInput(val);
    });
    admHex.addEventListener('blur', () => {
      let val = admHex.value.trim();
      if (!val.startsWith('#')) val = '#' + val;
      const draft = ensureDraft();
      const resolved = /^#[0-9A-Fa-f]{6}$/.test(val) ? val.toLowerCase() : draft.color;
      admHex.value = resolved.toUpperCase();
      applyFlatHexInput(resolved);
    });
  }

  const applyCustomStrokeInput = (hex) => {
    const draft = ensureDraft();
    const clean = normalizeHexColor(hex, getAutoStrokeHex(draft));
    draft.customStroke = clean;
    if (admStrokePicker) admStrokePicker.value = clean;
    if (admStrokeHex && document.activeElement !== admStrokeHex) admStrokeHex.value = clean.toUpperCase();
    syncCustomColorEditorUI(ui);
  };

  if (admStrokePicker) {
    admStrokePicker.addEventListener('input', (e) => applyCustomStrokeInput(e.target.value));
  }

  if (admStrokeHex) {
    admStrokeHex.addEventListener('input', (e) => {
      let val = e.target.value.trim();
      if (!val.startsWith('#')) val = '#' + val;
      if (/^#[0-9A-Fa-f]{6}$/.test(val)) applyCustomStrokeInput(val);
    });
    admStrokeHex.addEventListener('blur', () => {
      let val = admStrokeHex.value.trim();
      if (!val.startsWith('#')) val = '#' + val;
      const draft = ensureDraft();
      if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
        admStrokeHex.value = val.toUpperCase();
        applyCustomStrokeInput(val);
      } else {
        const fallback = draft.customStroke || getAutoStrokeHex(draft);
        admStrokeHex.value = fallback.toUpperCase();
      }
    });
  }

  admStrokeResetBtn?.addEventListener('click', () => {
    const draft = ensureDraft();
    draft.customStroke = null;
    syncCustomColorEditorUI(ui);
    ui.showToast('STROKE RESET TO AUTO CALCULATION');
  });

  document.getElementById('adm-equip-custom-color-btn')?.addEventListener('click', () => {
    const draft = ensureDraft();
    const canUseAdminGradient = isStorageUserAdmin(ui.storage);
    const config = normalizeCustomColorConfig(draft, draft.color || '#00b2e1');
    if (!canUseAdminGradient) {
      config.mode = 'flat';
    }
    const primaryHex = config.mode === 'gradient'
      ? (config.gradientColors[0] || config.color)
      : config.color;
    ui.storage.setCustomColor(config);
    ui.storage.updateUserData({
      activeColor: 'custom',
      customColor: primaryHex,
      customColorConfig: config,
      unlockedColorWheel: true
    });
    populateAdminUserDataForm(ui);
    ui.refreshAllUIFromStorage();
    ui.updateAllAdminPreviews();
    if (ui.onColorChangeCallback) ui.onColorChangeCallback();
    ui.showToast(
      config.mode === 'gradient'
        ? `ADMIN: CUSTOM GRADIENT (${config.gradientColors.length} STOPS) EQUIPPED`
        : `ADMIN: CUSTOM COLOR ${primaryHex.toUpperCase()} EQUIPPED`
    );
  });

  document.getElementById('adm-revert-custom-color-btn')?.addEventListener('click', () => {
    ui.storage.setActiveColor('default');
    ui.storage.updateUserData({ activeColor: 'default' });
    populateAdminUserDataForm(ui);
    ui.refreshAllUIFromStorage();
    ui.updateAllAdminPreviews();
    if (ui.onColorChangeCallback) ui.onColorChangeCallback();
    ui.showToast('ADMIN: REVERTED TO CLASSIC PRESET COLOR');
  });

  document.getElementById('adm-open-battle-console-btn')?.addEventListener('click', () => {
    ui.hideAdminUserDataModal();
    ui.showAdminPanel();
  });

  document.getElementById('adm-toggle-godmode-btn')?.addEventListener('click', () => {
    const godToggle = document.getElementById('adm-godmode-toggle');
    if (godToggle) {
      godToggle.checked = !godToggle.checked;
      godToggle.dispatchEvent(new Event('change'));
    }
  });

  document.getElementById('adm-save-all-btn')?.addEventListener('click', () => {
    const coins = parseInt(document.getElementById('adm-input-coins')?.value, 10);
    const highScore = parseInt(document.getElementById('adm-input-highscore')?.value, 10);
    const maxWave = parseInt(document.getElementById('adm-input-maxwave')?.value, 10);
    const playerName = document.getElementById('adm-input-pilotname')?.value;

    const loader = parseInt(document.getElementById('adm-crew-loader')?.value, 10);
    const gunner = parseInt(document.getElementById('adm-crew-gunner')?.value, 10);
    const driver = parseInt(document.getElementById('adm-crew-driver')?.value, 10);
    const commander = parseInt(document.getElementById('adm-crew-commander')?.value, 10);

    ui.storage.updateUserData({
      coins: isNaN(coins) ? undefined : coins,
      highScore: isNaN(highScore) ? undefined : highScore,
      maxWave: isNaN(maxWave) ? undefined : maxWave,
      playerName: playerName || undefined,
      crewLevels: {
        loader: isNaN(loader) ? 0 : loader,
        gunner: isNaN(gunner) ? 0 : gunner,
        driver: isNaN(driver) ? 0 : driver,
        commander: isNaN(commander) ? 0 : commander
      }
    });

    populateAdminUserDataForm(ui);
    ui.refreshAllUIFromStorage();
    if (ui.onColorChangeCallback) ui.onColorChangeCallback();
    ui.showToast('ADMIN: ALL USER DATA CHANGES SAVED TO PROFILE');
  });
}
