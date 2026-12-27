import { getSupabase } from '../core/auth.js';
import {
  OWNER_EMAIL,
  OWNER_ACCOUNT_ID,
  isStorageUserAdmin,
  isStorageUserOwner,
  parseAdminIdentifier
} from '../core/adminWhitelist.js';
import { formatAccountId } from '../core/storage.js';

const PAGE_SIZE = 30;

function isRpcMissingError(err) {
  if (!err) return false;
  const code = String(err.code || '');
  const msg = String(err.message || '');
  return (
    code === '42883' ||
    code === '42P01' ||
    code === 'PGRST202' ||
    code === 'PGRST205' ||
    code === 'ADMIN_TABLE_MISSING' ||
    /Could not find the function/i.test(msg) ||
    /does not exist/i.test(msg) ||
    /admin_access_list/i.test(msg)
  );
}

function formatDateTimeShort(raw) {
  if (!raw) return 'Never';
  const ts = Date.parse(String(raw));
  if (!Number.isFinite(ts)) return 'Unknown';
  try {
    return new Date(ts).toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return new Date(ts).toISOString().slice(0, 16).replace('T', ' ');
  }
}

export function initAdminSupabaseUI(ui) {
  const pane = document.getElementById('adm-tab-pane-supabase');
  if (!pane) return;

  const state = {
    mode: null, // 'service_role' | 'rpc' | null
    search: '',
    offset: 0,
    total: 0,
    accounts: [],
    selectedId: null,
    selectedAccount: null,
    loadingList: false,
    loadingDetail: false,
    saving: false,
    resetConfirmUntil: 0,
    resetTimer: null,
    searchDebounce: null
  };

  const statusBadge = document.getElementById('adm-sb-mode-badge');
  const countLabel = document.getElementById('adm-sb-count-label');
  const searchInput = document.getElementById('adm-sb-search-input');
  const searchBtn = document.getElementById('adm-sb-search-btn');
  const refreshBtn = document.getElementById('adm-sb-refresh-btn');
  const noticeCard = document.getElementById('adm-sb-notice-card');
  const noticeTitle = document.getElementById('adm-sb-notice-title');
  const noticeDesc = document.getElementById('adm-sb-notice-desc');
  const setupActions = document.getElementById('adm-sb-setup-actions');
  const copySqlBtn = document.getElementById('adm-sb-copy-sql-btn');
  const retryBtn = document.getElementById('adm-sb-retry-btn');

  const workspace = document.getElementById('adm-sb-workspace');
  const listEl = document.getElementById('adm-sb-accounts-list');
  const prevPageBtn = document.getElementById('adm-sb-prev-page');
  const nextPageBtn = document.getElementById('adm-sb-next-page');
  const pageInfoEl = document.getElementById('adm-sb-page-info');

  const editorEmpty = document.getElementById('adm-sb-editor-empty');
  const editorForm = document.getElementById('adm-sb-editor-form');
  const detailHeading = document.getElementById('adm-sb-detail-heading');
  const detailSub = document.getElementById('adm-sb-detail-sub');
  const grantAdminBtn = document.getElementById('adm-sb-grant-admin-btn');
  const copyUuidBtn = document.getElementById('adm-sb-copy-uuid-btn');
  const reloadAccountBtn = document.getElementById('adm-sb-reload-account-btn');
  const detailMetaRow = document.getElementById('adm-sb-detail-meta');

  const emailInput = document.getElementById('adm-sb-field-email');
  const emailHint = document.getElementById('adm-sb-email-hint');
  const usernameInput = document.getElementById('adm-sb-field-username');
  const nicknameInput = document.getElementById('adm-sb-field-nickname');
  const authNameInput = document.getElementById('adm-sb-field-authname');
  const bioInput = document.getElementById('adm-sb-field-bio');
  const avatarInput = document.getElementById('adm-sb-field-avatar');
  const coinsInput = document.getElementById('adm-sb-field-coins');
  const levelInput = document.getElementById('adm-sb-field-level');
  const xpInput = document.getElementById('adm-sb-field-xp');
  const highScoreInput = document.getElementById('adm-sb-field-highscore');
  const maxWaveInput = document.getElementById('adm-sb-field-maxwave');
  const activeColorInput = document.getElementById('adm-sb-field-color');
  const showcaseInput = document.getElementById('adm-sb-field-chassis');
  const clearCooldownCheckbox = document.getElementById('adm-sb-clear-cooldown');
  const cooldownStatusEl = document.getElementById('adm-sb-cooldown-status');

  const saveProfileBtn = document.getElementById('adm-sb-save-profile-btn');
  const clearCooldownNowBtn = document.getElementById('adm-sb-clear-cooldown-now-btn');
  const rawJsonTextarea = document.getElementById('adm-sb-raw-json');
  const formatJsonBtn = document.getElementById('adm-sb-format-json-btn');
  const saveRawJsonBtn = document.getElementById('adm-sb-save-raw-json-btn');
  const resetSaveBtn = document.getElementById('adm-sb-reset-save-btn');
  const feedbackEl = document.getElementById('adm-sb-feedback');

  function setFeedback(message, tone = 'info') {
    if (!feedbackEl) return;
    if (!message) {
      feedbackEl.classList.add('hidden');
      feedbackEl.textContent = '';
      return;
    }
    feedbackEl.textContent = message;
    feedbackEl.dataset.tone = tone;
    feedbackEl.classList.remove('hidden');
  }

  function showNotice(title, description, showSetup = false) {
    if (workspace) workspace.classList.add('hidden');
    if (noticeCard) noticeCard.classList.remove('hidden');
    if (noticeTitle) noticeTitle.textContent = title;
    if (noticeDesc) noticeDesc.textContent = description;
    if (setupActions) setupActions.classList.toggle('hidden', !showSetup);
  }

  function showWorkspace() {
    if (noticeCard) noticeCard.classList.add('hidden');
    if (workspace) workspace.classList.remove('hidden');
  }

  function setModeBadge(text, active = false) {
    if (!statusBadge) return;
    statusBadge.textContent = text;
    statusBadge.classList.toggle('is-active', active);
  }

  async function getVerifiedAdminSession({ requireOwner = false } = {}) {
    const client = getSupabase();
    if (!client) {
      return { ok: false, reason: 'Supabase client is unavailable.' };
    }
    const { data, error } = await client.auth.getSession();
    if (error || !data?.session?.access_token || !data.session.user) {
      return {
        ok: false,
        reason: 'Sign in with an authorized Admin account to use Supabase controls.'
      };
    }
    const email = String(data.session.user.email || '').trim().toLowerCase();
    if (requireOwner) {
      if (!isStorageUserOwner(ui.storage)) {
        return {
          ok: false,
          reason: 'Only Owner @Jorgen (#00000001) can manage Admin Panel access.'
        };
      }
    } else if (!isStorageUserAdmin(ui.storage)) {
      await ui.storage?.refreshAdminAccess?.();
      if (!isStorageUserAdmin(ui.storage)) {
        return {
          ok: false,
          reason: `Signed in as ${email || 'unknown account'}. Direct Supabase editing requires an authorized Admin account.`
        };
      }
    }
    return {
      ok: true,
      client,
      token: data.session.access_token,
      user: data.session.user,
      email,
      isOwner: isStorageUserOwner(ui.storage)
    };
  }

  async function apiFetch(path, token, options = {}) {
    const headers = {
      Authorization: `Bearer ${token}`,
      ...(options.headers || {})
    };
    if (options.body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    const resp = await fetch(path, {
      method: options.method || 'GET',
      credentials: 'same-origin',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined
    });
    const data = await resp.json().catch(() => null);
    if (!resp.ok) {
      const err = new Error(data?.error || `Request failed (${resp.status})`);
      err.status = resp.status;
      throw err;
    }
    return data;
  }

  async function detectConnectionMode(session) {
    // 1. Prefer server-side service role API if configured
    try {
      const status = await apiFetch('/api/admin/supabase/status', session.token);
      if (status?.ok && status.serviceRoleConfigured) {
        return { mode: 'service_role' };
      }
    } catch {
      // Fall through to direct Supabase Admin RPC check
    }

    // 2. Check direct Supabase Admin RPCs
    try {
      const { error } = await session.client.rpc('admin_list_accounts', {
        search_query: '',
        page_limit: 1,
        page_offset: 0
      });
      if (!error) {
        return { mode: 'rpc' };
      }
      if (isRpcMissingError(error)) {
        return { mode: null, setupRequired: true };
      }
      return { mode: null, error: error.message || 'Unable to verify Supabase admin permissions.' };
    } catch (err) {
      return { mode: null, error: err?.message || 'Unable to connect to Supabase.' };
    }
  }

  function disarmResetButton() {
    state.resetConfirmUntil = 0;
    if (state.resetTimer) {
      clearTimeout(state.resetTimer);
      state.resetTimer = null;
    }
    if (resetSaveBtn) {
      resetSaveBtn.textContent = 'RESET CLOUD SAVE';
      resetSaveBtn.classList.remove('is-armed');
    }
  }

  function renderAccountList() {
    if (!listEl) return;
    listEl.textContent = '';

    if (state.loadingList) {
      const loadingRow = document.createElement('div');
      loadingRow.className = 'adm-sb-list-empty';
      loadingRow.textContent = 'Loading Supabase accounts...';
      listEl.appendChild(loadingRow);
      return;
    }

    if (!state.accounts.length) {
      const emptyRow = document.createElement('div');
      emptyRow.className = 'adm-sb-list-empty';
      emptyRow.textContent = state.search
        ? `No accounts matched "${state.search}".`
        : 'No Supabase accounts found.';
      listEl.appendChild(emptyRow);
    } else {
      for (let i = 0; i < state.accounts.length; i++) {
        const acct = state.accounts[i];
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'adm-sb-account-row';
        if (acct.user_id === state.selectedId) btn.classList.add('is-selected');

        const top = document.createElement('div');
        top.className = 'adm-sb-row-top';

        const primaryName = document.createElement('span');
        primaryName.className = 'adm-sb-row-name';
        primaryName.textContent = acct.username
          ? `@${acct.username}`
          : (acct.nickname || 'Player');

        const idTag = document.createElement('span');
        idTag.className = 'adm-sb-row-tag';
        const fmtId = formatAccountId(acct.display_id);
        idTag.textContent = fmtId ? `#${fmtId}` : `LVL ${acct.account_level || 1}`;

        top.appendChild(primaryName);
        top.appendChild(idTag);

        const mid = document.createElement('div');
        mid.className = 'adm-sb-row-sub';
        mid.textContent = `${acct.nickname || 'Player'}  |  ${acct.email || '(no email)'}`;

        const bot = document.createElement('div');
        bot.className = 'adm-sb-row-stats';
        bot.textContent = `LVL ${acct.account_level || 1}  |  ${Number(acct.coins || 0).toLocaleString()} coins  |  Wave ${acct.max_wave || 1}`;

        btn.appendChild(top);
        btn.appendChild(mid);
        btn.appendChild(bot);

        btn.addEventListener('click', () => {
          selectAccount(acct.user_id);
        });
        listEl.appendChild(btn);
      }
    }

    const total = state.total || 0;
    const startIdx = total === 0 ? 0 : state.offset + 1;
    const endIdx = Math.min(total, state.offset + state.accounts.length);
    if (countLabel) countLabel.textContent = `${total} ACCOUNT${total === 1 ? '' : 'S'}`;
    if (pageInfoEl) pageInfoEl.textContent = total > 0 ? `${startIdx}-${endIdx} of ${total}` : '0 of 0';
    if (prevPageBtn) prevPageBtn.disabled = state.loadingList || state.offset <= 0;
    if (nextPageBtn) nextPageBtn.disabled = state.loadingList || (state.offset + PAGE_SIZE >= total);
  }

  function populateEditor(acct) {
    disarmResetButton();
    if (!acct) {
      if (editorEmpty) editorEmpty.classList.remove('hidden');
      if (editorForm) editorForm.classList.add('hidden');
      return;
    }

    if (editorEmpty) editorEmpty.classList.add('hidden');
    if (editorForm) editorForm.classList.remove('hidden');

    const fmtId = formatAccountId(acct.display_id);
    if (grantAdminBtn) {
      const isSelectedOwner =
        String(acct.email || '').trim().toLowerCase() === OWNER_EMAIL ||
        fmtId === OWNER_ACCOUNT_ID;
      grantAdminBtn.classList.toggle('hidden', !isStorageUserOwner(ui.storage) || isSelectedOwner);
    }
    if (detailHeading) {
      detailHeading.textContent = acct.username
        ? `@${acct.username} (${acct.nickname || 'Player'})`
        : (acct.nickname || acct.email || 'Account');
    }
    if (detailSub) {
      detailSub.textContent = `${acct.email || '(no email)'}  |  UUID: ${acct.user_id}`;
    }

    if (detailMetaRow) {
      detailMetaRow.textContent = '';
      const chips = [
        fmtId ? `ID #${fmtId}` : 'ID: Unassigned',
        acct.has_save ? 'Cloud Save: Active' : 'Cloud Save: Empty',
        `Created: ${formatDateTimeShort(acct.created_at)}`,
        `Last Login: ${formatDateTimeShort(acct.last_sign_in_at)}`
      ];
      for (let i = 0; i < chips.length; i++) {
        const chip = document.createElement('span');
        chip.className = 'adm-sb-meta-chip';
        chip.textContent = chips[i];
        detailMetaRow.appendChild(chip);
      }
    }

    const canEditEmail = state.mode === 'service_role';
    if (emailInput) {
      emailInput.value = acct.email || '';
      emailInput.readOnly = !canEditEmail;
      emailInput.classList.toggle('is-readonly', !canEditEmail);
    }
    if (emailHint) {
      emailHint.textContent = canEditEmail
        ? 'Direct Auth email edit enabled'
        : 'Read-only in RPC mode (set SUPABASE_SERVICE_ROLE_KEY to edit email)';
    }

    if (usernameInput) usernameInput.value = acct.username || '';
    if (nicknameInput) nicknameInput.value = acct.nickname || 'Player';
    if (authNameInput) authNameInput.value = acct.auth_display_name || '';
    if (bioInput) bioInput.value = acct.bio || '';
    if (avatarInput) avatarInput.value = acct.avatar_url || '';
    if (coinsInput) coinsInput.value = acct.coins ?? 0;
    if (levelInput) levelInput.value = acct.account_level ?? 1;
    if (xpInput) xpInput.value = acct.account_xp ?? 0;
    if (highScoreInput) highScoreInput.value = acct.high_score ?? 0;
    if (maxWaveInput) maxWaveInput.value = acct.max_wave ?? 1;
    if (activeColorInput) activeColorInput.value = acct.active_color || 'default';
    if (showcaseInput) showcaseInput.value = acct.showcase_chassis || 'basic';
    if (clearCooldownCheckbox) clearCooldownCheckbox.checked = false;

    if (cooldownStatusEl) {
      if (acct.username_changed_at) {
        const ts = Number.isFinite(Number(acct.username_changed_at))
          ? Number(acct.username_changed_at)
          : Date.parse(String(acct.username_changed_at));
        const label = Number.isFinite(ts) ? formatDateTimeShort(new Date(ts).toISOString()) : String(acct.username_changed_at);
        cooldownStatusEl.textContent = `Last changed: ${label}`;
      } else {
        cooldownStatusEl.textContent = 'No cooldown active';
      }
    }

    if (rawJsonTextarea) {
      try {
        rawJsonTextarea.value = JSON.stringify(acct.save_data || {}, null, 2);
      } catch {
        rawJsonTextarea.value = '{}';
      }
    }
  }

  async function loadAccountsList({ resetOffset = false } = {}) {
    if (resetOffset) state.offset = 0;
    const session = await getVerifiedAdminSession();
    if (!session.ok) {
      state.mode = null;
      setModeBadge('ADMIN SIGN-IN REQUIRED', false);
      showNotice('Admin Sign-In Required', session.reason, false);
      return;
    }

    if (!state.mode) {
      setModeBadge('CONNECTING...', false);
      const detected = await detectConnectionMode(session);
      if (!detected.mode) {
        if (detected.setupRequired) {
          setModeBadge('ONE-TIME SETUP NEEDED', false);
          showNotice(
            'One-Time Supabase Admin Setup Required',
            'Paste and run the admin SQL script once in your Supabase SQL Editor to enable direct user & save editing right from this panel (or add SUPABASE_SERVICE_ROLE_KEY in Secrets).',
            true
          );
        } else {
          setModeBadge('CONNECTION ERROR', false);
          showNotice('Could Not Connect to Supabase Admin', detected.error || 'Unknown error.', true);
        }
        return;
      }
      state.mode = detected.mode;
    }

    setModeBadge(
      state.mode === 'service_role' ? 'DIRECT SERVER SERVICE ROLE' : 'DIRECT SUPABASE ADMIN RPC',
      true
    );
    showWorkspace();

    state.loadingList = true;
    renderAccountList();
    setFeedback('');

    try {
      let data = null;
      if (state.mode === 'service_role') {
        const qs = new URLSearchParams({
          q: state.search,
          limit: String(PAGE_SIZE),
          offset: String(state.offset)
        });
        data = await apiFetch(`/api/admin/supabase/accounts?${qs.toString()}`, session.token);
      } else {
        const { data: rpcData, error } = await session.client.rpc('admin_list_accounts', {
          search_query: state.search,
          page_limit: PAGE_SIZE,
          page_offset: state.offset
        });
        if (error) throw error;
        data = rpcData;
      }

      state.total = Number(data?.total) || 0;
      state.accounts = Array.isArray(data?.accounts) ? data.accounts : [];
      state.loadingList = false;
      renderAccountList();

      if (state.selectedId) {
        const stillInList = state.accounts.some((a) => a.user_id === state.selectedId);
        if (!stillInList && state.selectedAccount) {
          populateEditor(state.selectedAccount);
        }
      }
    } catch (err) {
      state.loadingList = false;
      renderAccountList();
      setFeedback(err?.message || 'Failed to load Supabase accounts.', 'error');
    }
  }

  async function selectAccount(userId) {
    if (!userId) return;
    const session = await getVerifiedAdminSession();
    if (!session.ok || !state.mode) return;

    state.selectedId = userId;
    state.loadingDetail = true;
    renderAccountList();
    setFeedback('Loading account details...', 'info');

    try {
      let detail = null;
      if (state.mode === 'service_role') {
        detail = await apiFetch(`/api/admin/supabase/accounts/${encodeURIComponent(userId)}`, session.token);
      } else {
        const { data, error } = await session.client.rpc('admin_get_account', {
          target_user_id: userId
        });
        if (error) throw error;
        detail = data;
      }

      state.selectedAccount = detail;
      state.loadingDetail = false;
      populateEditor(detail);
      setFeedback('');
    } catch (err) {
      state.loadingDetail = false;
      setFeedback(err?.message || 'Failed to load account details.', 'error');
    }
  }

  async function applyAccountUpdate({ patch = {}, clearUsernameCooldown = false, replaceSaveData = null, successToast = 'SUPABASE ACCOUNT UPDATED' }) {
    if (!state.selectedId || state.saving) return;
    const session = await getVerifiedAdminSession();
    if (!session.ok || !state.mode) {
      setFeedback('Admin session expired. Sign in again.', 'error');
      return;
    }

    state.saving = true;
    if (saveProfileBtn) saveProfileBtn.disabled = true;
    if (saveRawJsonBtn) saveRawJsonBtn.disabled = true;
    if (clearCooldownNowBtn) clearCooldownNowBtn.disabled = true;
    setFeedback('Saving changes directly to Supabase...', 'info');

    try {
      let updated = null;
      if (state.mode === 'service_role') {
        updated = await apiFetch(`/api/admin/supabase/accounts/${encodeURIComponent(state.selectedId)}`, session.token, {
          method: 'PATCH',
          body: {
            patch,
            clearUsernameCooldown,
            ...(replaceSaveData !== null ? { replaceSaveData } : {})
          }
        });
      } else {
        const { data, error } = await session.client.rpc('admin_update_account', {
          target_user_id: state.selectedId,
          patch,
          clear_username_cooldown: clearUsernameCooldown,
          replace_save_data: replaceSaveData
        });
        if (error) throw error;
        updated = data;
      }

      state.selectedAccount = updated;
      for (let i = 0; i < state.accounts.length; i++) {
        if (state.accounts[i].user_id === updated.user_id) {
          state.accounts[i] = { ...state.accounts[i], ...updated };
          break;
        }
      }
      populateEditor(updated);
      renderAccountList();
      setFeedback('Saved directly to Supabase.', 'success');
      ui.showToast(successToast);

      // If the admin edited their own account, immediately refresh local save state too
      if (ui.storage?.currentUser?.id && ui.storage.currentUser.id === updated.user_id) {
        ui.storage.refreshCloudSaveIfClean?.({ minIntervalMs: 0, source: 'admin_edit' });
      }
    } catch (err) {
      setFeedback(err?.message || 'Failed to save changes.', 'error');
      ui.showToast('SUPABASE UPDATE FAILED');
    } finally {
      state.saving = false;
      if (saveProfileBtn) saveProfileBtn.disabled = false;
      if (saveRawJsonBtn) saveRawJsonBtn.disabled = false;
      if (clearCooldownNowBtn) clearCooldownNowBtn.disabled = false;
    }
  }

  saveProfileBtn?.addEventListener('click', () => {
    if (!state.selectedAccount) return;
    const patch = {
      username: usernameInput ? usernameInput.value.trim() : '',
      nickname: nicknameInput ? nicknameInput.value.trim() : 'Player',
      authDisplayName: authNameInput ? authNameInput.value.trim() : '',
      bio: bioInput ? bioInput.value : '',
      avatarUrl: avatarInput ? avatarInput.value.trim() : '',
      activeColor: activeColorInput ? activeColorInput.value.trim() : 'default',
      showcaseChassis: showcaseInput ? showcaseInput.value.trim() : 'basic'
    };

    const coins = parseInt(coinsInput?.value, 10);
    if (!Number.isNaN(coins)) patch.coins = Math.max(0, coins);
    const level = parseInt(levelInput?.value, 10);
    if (!Number.isNaN(level)) patch.accountLevel = Math.max(1, Math.min(999, level));
    const xp = parseInt(xpInput?.value, 10);
    if (!Number.isNaN(xp)) patch.accountXp = Math.max(0, xp);
    const highScore = parseInt(highScoreInput?.value, 10);
    if (!Number.isNaN(highScore)) patch.highScore = Math.max(0, highScore);
    const maxWave = parseInt(maxWaveInput?.value, 10);
    if (!Number.isNaN(maxWave)) patch.maxWave = Math.max(1, maxWave);

    if (state.mode === 'service_role' && emailInput) {
      const nextEmail = emailInput.value.trim();
      if (nextEmail && nextEmail.toLowerCase() !== String(state.selectedAccount.email || '').toLowerCase()) {
        patch.email = nextEmail;
      }
    }

    applyAccountUpdate({
      patch,
      clearUsernameCooldown: Boolean(clearCooldownCheckbox?.checked),
      successToast: 'ADMIN: SUPABASE ACCOUNT SAVED'
    });
  });

  clearCooldownNowBtn?.addEventListener('click', () => {
    if (!state.selectedAccount) return;
    applyAccountUpdate({
      patch: {},
      clearUsernameCooldown: true,
      successToast: 'ADMIN: USERNAME COOLDOWN CLEARED'
    });
  });

  formatJsonBtn?.addEventListener('click', () => {
    if (!rawJsonTextarea) return;
    try {
      const parsed = JSON.parse(rawJsonTextarea.value || '{}');
      rawJsonTextarea.value = JSON.stringify(parsed, null, 2);
      setFeedback('JSON formatted.', 'info');
    } catch (err) {
      setFeedback(`Invalid JSON: ${err.message}`, 'error');
    }
  });

  saveRawJsonBtn?.addEventListener('click', () => {
    if (!state.selectedAccount || !rawJsonTextarea) return;
    let parsed;
    try {
      parsed = JSON.parse(rawJsonTextarea.value || '{}');
    } catch (err) {
      setFeedback(`Invalid JSON: ${err.message}`, 'error');
      return;
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      setFeedback('save_data must be a JSON object.', 'error');
      return;
    }
    applyAccountUpdate({
      patch: {},
      clearUsernameCooldown: Boolean(clearCooldownCheckbox?.checked),
      replaceSaveData: parsed,
      successToast: 'ADMIN: RAW SAVE_DATA SAVED TO SUPABASE'
    });
  });

  resetSaveBtn?.addEventListener('click', async () => {
    if (!state.selectedId || state.saving) return;
    const now = Date.now();
    if (now > state.resetConfirmUntil) {
      state.resetConfirmUntil = now + 5000;
      resetSaveBtn.textContent = 'CLICK AGAIN TO CONFIRM RESET';
      resetSaveBtn.classList.add('is-armed');
      state.resetTimer = setTimeout(disarmResetButton, 5000);
      return;
    }

    disarmResetButton();
    const session = await getVerifiedAdminSession();
    if (!session.ok || !state.mode) return;

    state.saving = true;
    resetSaveBtn.disabled = true;
    setFeedback('Resetting cloud save...', 'info');
    try {
      let updated = null;
      if (state.mode === 'service_role') {
        updated = await apiFetch(
          `/api/admin/supabase/accounts/${encodeURIComponent(state.selectedId)}/save`,
          session.token,
          { method: 'DELETE' }
        );
      } else {
        const { data, error } = await session.client.rpc('admin_reset_account_save', {
          target_user_id: state.selectedId
        });
        if (error) throw error;
        updated = data;
      }
      state.selectedAccount = updated;
      for (let i = 0; i < state.accounts.length; i++) {
        if (state.accounts[i].user_id === updated.user_id) {
          state.accounts[i] = { ...state.accounts[i], ...updated };
          break;
        }
      }
      populateEditor(updated);
      renderAccountList();
      setFeedback('Cloud save reset to starter defaults.', 'success');
      ui.showToast('ADMIN: USER CLOUD SAVE RESET');
    } catch (err) {
      setFeedback(err?.message || 'Failed to reset cloud save.', 'error');
    } finally {
      state.saving = false;
      resetSaveBtn.disabled = false;
    }
  });

  copyUuidBtn?.addEventListener('click', async () => {
    if (!state.selectedId) return;
    try {
      await navigator.clipboard.writeText(state.selectedId);
      ui.showToast('COPIED USER UUID');
    } catch {
      setFeedback(`UUID: ${state.selectedId}`, 'info');
    }
  });

  reloadAccountBtn?.addEventListener('click', () => {
    if (state.selectedId) selectAccount(state.selectedId);
  });

  async function copySetupSqlScript() {
    const session = await getVerifiedAdminSession();
    if (!session.ok) {
      ui.showToast('ADMIN SIGN-IN REQUIRED');
      return;
    }
    try {
      const resp = await apiFetch('/api/admin/supabase/sql-script', session.token);
      if (resp?.sql) {
        await navigator.clipboard.writeText(resp.sql);
        ui.showToast('SQL SETUP SCRIPT COPIED — PASTE IN SUPABASE SQL EDITOR');
      } else {
        ui.showToast('OPEN supabase/admin_direct_access.sql IN PROJECT');
      }
    } catch (err) {
      ui.showToast(err?.message || 'OPEN supabase/admin_direct_access.sql IN PROJECT');
    }
  }

  copySqlBtn?.addEventListener('click', copySetupSqlScript);

  retryBtn?.addEventListener('click', () => {
    state.mode = null;
    loadAccountsList({ resetOffset: true });
  });

  searchBtn?.addEventListener('click', () => {
    state.search = (searchInput?.value || '').trim();
    loadAccountsList({ resetOffset: true });
  });

  searchInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      state.search = (searchInput.value || '').trim();
      loadAccountsList({ resetOffset: true });
    }
  });

  searchInput?.addEventListener('input', () => {
    clearTimeout(state.searchDebounce);
    state.searchDebounce = setTimeout(() => {
      const next = (searchInput.value || '').trim();
      if (next !== state.search) {
        state.search = next;
        loadAccountsList({ resetOffset: true });
      }
    }, 320);
  });

  refreshBtn?.addEventListener('click', () => {
    state.mode = null;
    loadAccountsList({ resetOffset: false });
  });

  prevPageBtn?.addEventListener('click', () => {
    if (state.offset <= 0) return;
    state.offset = Math.max(0, state.offset - PAGE_SIZE);
    loadAccountsList({ resetOffset: false });
  });

  nextPageBtn?.addEventListener('click', () => {
    if (state.offset + PAGE_SIZE >= state.total) return;
    state.offset += PAGE_SIZE;
    loadAccountsList({ resetOffset: false });
  });

  ui.openAdminSupabaseTab = () => {
    loadAccountsList({ resetOffset: false });
  };

  // =========================================================================
  // Owner-Only Admin Access Manager (@Jorgen #00000001 only)
  // =========================================================================
  const accessState = {
    mode: null, // 'service_role' | 'rpc' | null
    entries: [],
    loading: false,
    saving: false,
    armedRevokeId: null,
    armedRevokeTimer: null
  };

  const accessModeBadge = document.getElementById('adm-access-mode-badge');
  const accessRefreshBtn = document.getElementById('adm-access-refresh-btn');
  const accessNoticeCard = document.getElementById('adm-access-notice-card');
  const accessNoticeTitle = document.getElementById('adm-access-notice-title');
  const accessNoticeDesc = document.getElementById('adm-access-notice-desc');
  const accessSetupActions = document.getElementById('adm-access-setup-actions');
  const accessCopySqlBtn = document.getElementById('adm-access-copy-sql-btn');
  const accessRetryBtn = document.getElementById('adm-access-retry-btn');
  const accessWorkspace = document.getElementById('adm-access-workspace');
  const accessIdInput = document.getElementById('adm-access-identifier-input');
  const accessNoteInput = document.getElementById('adm-access-note-input');
  const accessAddBtn = document.getElementById('adm-access-add-btn');
  const accessFeedbackEl = document.getElementById('adm-access-feedback');
  const accessCountTag = document.getElementById('adm-access-count-tag');
  const accessListEl = document.getElementById('adm-access-list');

  function setAccessFeedback(msg, tone = 'info') {
    if (!accessFeedbackEl) return;
    if (!msg) {
      accessFeedbackEl.classList.add('hidden');
      accessFeedbackEl.textContent = '';
      return;
    }
    accessFeedbackEl.textContent = msg;
    accessFeedbackEl.dataset.tone = tone;
    accessFeedbackEl.classList.remove('hidden');
  }

  function showAccessNotice(title, desc, showSetup = false) {
    if (accessWorkspace) accessWorkspace.classList.add('hidden');
    if (accessNoticeCard) accessNoticeCard.classList.remove('hidden');
    if (accessNoticeTitle) accessNoticeTitle.textContent = title;
    if (accessNoticeDesc) accessNoticeDesc.textContent = desc;
    if (accessSetupActions) accessSetupActions.classList.toggle('hidden', !showSetup);
  }

  function showAccessWorkspace() {
    if (accessNoticeCard) accessNoticeCard.classList.add('hidden');
    if (accessWorkspace) accessWorkspace.classList.remove('hidden');
  }

  function clearArmedRevoke() {
    accessState.armedRevokeId = null;
    if (accessState.armedRevokeTimer) {
      clearTimeout(accessState.armedRevokeTimer);
      accessState.armedRevokeTimer = null;
    }
  }

  function renderAdminAccessList() {
    if (!accessListEl) return;
    accessListEl.textContent = '';

    const entries = accessState.entries || [];
    if (accessCountTag) {
      accessCountTag.textContent = `${entries.length} ADDED ADMIN${entries.length === 1 ? '' : 'S'}`;
    }

    if (accessState.loading) {
      const row = document.createElement('div');
      row.className = 'adm-sb-list-empty';
      row.textContent = 'Loading authorized admin list...';
      accessListEl.appendChild(row);
      return;
    }

    if (!entries.length) {
      const row = document.createElement('div');
      row.className = 'adm-sb-list-empty';
      row.textContent = 'No additional admins added. Only Owner @Jorgen (#00000001) currently has Admin Panel access.';
      accessListEl.appendChild(row);
      return;
    }

    for (let i = 0; i < entries.length; i++) {
      const entry = entries[i];
      const row = document.createElement('div');
      row.className = 'adm-access-row';

      const main = document.createElement('div');
      main.className = 'adm-access-row-main';

      const head = document.createElement('div');
      head.className = 'adm-access-row-head';

      const typeTag = document.createElement('span');
      typeTag.className = 'adm-access-type-tag';
      typeTag.textContent =
        entry.target_type === 'account_id'
          ? 'USER ID'
          : (entry.target_type === 'user_uuid' ? 'ACCOUNT UUID' : 'EMAIL');

      const valEl = document.createElement('span');
      valEl.className = 'adm-access-target-val';
      valEl.textContent =
        entry.target_type === 'account_id'
          ? `#${formatAccountId(entry.target_value) || entry.target_value}`
          : String(entry.target_value || '');

      head.appendChild(typeTag);
      head.appendChild(valEl);
      main.appendChild(head);

      const sub = document.createElement('div');
      sub.className = 'adm-access-row-sub';
      if (entry.matched_user_id) {
        const parts = [];
        if (entry.matched_username) parts.push(`@${entry.matched_username}`);
        if (entry.matched_nickname) parts.push(entry.matched_nickname);
        if (entry.matched_display_id) parts.push(`#${formatAccountId(entry.matched_display_id) || entry.matched_display_id}`);
        if (entry.matched_email) parts.push(entry.matched_email);
        sub.textContent = `Matched Account: ${parts.join('  |  ')}`;
      } else {
        sub.textContent = 'Pending account match (applies automatically when this User ID or Email signs in)';
      }
      main.appendChild(sub);

      const noteLine = document.createElement('div');
      noteLine.className = 'adm-access-row-note';
      const addedDate = formatDateTimeShort(entry.created_at);
      noteLine.textContent = entry.note
        ? `Note: ${entry.note}  |  Added: ${addedDate}`
        : `Added: ${addedDate}`;
      main.appendChild(noteLine);

      const revokeBtn = document.createElement('button');
      revokeBtn.type = 'button';
      revokeBtn.className = 'admin-btn btn-grey adm-access-revoke-btn';
      const isArmed = accessState.armedRevokeId === entry.id;
      revokeBtn.textContent = isArmed ? 'CONFIRM REVOKE' : 'REVOKE';
      revokeBtn.classList.toggle('is-armed', isArmed);
      revokeBtn.disabled = accessState.saving;

      revokeBtn.addEventListener('click', () => {
        if (accessState.saving) return;
        if (accessState.armedRevokeId !== entry.id) {
          clearArmedRevoke();
          accessState.armedRevokeId = entry.id;
          accessState.armedRevokeTimer = setTimeout(() => {
            clearArmedRevoke();
            renderAdminAccessList();
          }, 5000);
          renderAdminAccessList();
          return;
        }
        clearArmedRevoke();
        removeAdminAccessEntry(entry.id);
      });

      row.appendChild(main);
      row.appendChild(revokeBtn);
      accessListEl.appendChild(row);
    }
  }

  async function detectAccessMode(session) {
    try {
      const status = await apiFetch('/api/admin/supabase/status', session.token);
      if (status?.ok && status.serviceRoleConfigured) {
        const probe = await apiFetch('/api/admin/supabase/access', session.token);
        if (probe && Array.isArray(probe.entries)) {
          return { mode: 'service_role', initialData: probe };
        }
      }
    } catch (err) {
      if (isRpcMissingError(err)) {
        return { mode: null, setupRequired: true };
      }
      // Fall through to RPC mode
    }

    try {
      const { data, error } = await session.client.rpc('owner_list_admin_access');
      if (!error && data) {
        return { mode: 'rpc', initialData: data };
      }
      if (isRpcMissingError(error)) {
        return { mode: null, setupRequired: true };
      }
      return { mode: null, error: error?.message || 'Unable to load Admin Access list.' };
    } catch (err) {
      return { mode: null, error: err?.message || 'Unable to connect to Supabase.' };
    }
  }

  async function loadAdminAccessList({ forceDetect = false } = {}) {
    clearArmedRevoke();
    const session = await getVerifiedAdminSession({ requireOwner: true });
    if (!session.ok) {
      accessState.mode = null;
      if (accessModeBadge) {
        accessModeBadge.textContent = 'OWNER LOCKED';
        accessModeBadge.classList.remove('is-active');
      }
      showAccessNotice('Owner Access Required', session.reason, false);
      return;
    }

    if (!accessState.mode || forceDetect) {
      if (accessModeBadge) {
        accessModeBadge.textContent = 'CONNECTING...';
        accessModeBadge.classList.remove('is-active');
      }
      const detected = await detectAccessMode(session);
      if (!detected.mode) {
        if (detected.setupRequired) {
          if (accessModeBadge) accessModeBadge.textContent = 'SQL UPDATE NEEDED';
          showAccessNotice(
            'Run Updated Supabase SQL Setup Script',
            'Run the updated SQL script once in your Supabase SQL Editor to create the admin_access_list table and Owner-only access RPCs.',
            true
          );
        } else {
          if (accessModeBadge) accessModeBadge.textContent = 'ERROR';
          showAccessNotice('Could Not Load Admin Access Control', detected.error || 'Unknown error.', true);
        }
        return;
      }
      accessState.mode = detected.mode;
      if (detected.initialData) {
        accessState.entries = Array.isArray(detected.initialData.entries) ? detected.initialData.entries : [];
        if (accessModeBadge) {
          accessModeBadge.textContent = accessState.mode === 'service_role' ? 'OWNER · SERVICE ROLE' : 'OWNER · SUPABASE RPC';
          accessModeBadge.classList.add('is-active');
        }
        showAccessWorkspace();
        setAccessFeedback('');
        renderAdminAccessList();
        return;
      }
    }

    if (accessModeBadge) {
      accessModeBadge.textContent = accessState.mode === 'service_role' ? 'OWNER · SERVICE ROLE' : 'OWNER · SUPABASE RPC';
      accessModeBadge.classList.add('is-active');
    }
    showAccessWorkspace();
    accessState.loading = true;
    renderAdminAccessList();

    try {
      let data = null;
      if (accessState.mode === 'service_role') {
        data = await apiFetch('/api/admin/supabase/access', session.token);
      } else {
        const { data: rpcData, error } = await session.client.rpc('owner_list_admin_access');
        if (error) throw error;
        data = rpcData;
      }
      accessState.entries = Array.isArray(data?.entries) ? data.entries : [];
      accessState.loading = false;
      renderAdminAccessList();
    } catch (err) {
      accessState.loading = false;
      renderAdminAccessList();
      setAccessFeedback(err?.message || 'Failed to refresh admin access list.', 'error');
    }
  }

  async function addAdminAccessEntry(rawIdentifier, rawNote = '', { feedbackTarget = 'access' } = {}) {
    if (accessState.saving) return false;
    const session = await getVerifiedAdminSession({ requireOwner: true });
    if (!session.ok) {
      ui.showToast('ONLY OWNER @Jorgen (#00000001) CAN ADD ADMINS');
      return false;
    }

    const parsed = parseAdminIdentifier(rawIdentifier);
    if (!parsed) {
      const msg = 'Enter a valid Email, #User ID (e.g. #00000002), or Account UUID.';
      if (feedbackTarget === 'supabase') setFeedback(msg, 'error');
      else setAccessFeedback(msg, 'error');
      return false;
    }

    if (!accessState.mode) {
      const detected = await detectAccessMode(session);
      if (!detected.mode) {
        const msg = detected.setupRequired
          ? 'Run the updated SQL setup script in Supabase SQL Editor first (see Admin Access tab).'
          : (detected.error || 'Could not connect to Admin Access storage.');
        if (feedbackTarget === 'supabase') setFeedback(msg, 'error');
        else showAccessNotice('Setup Required', msg, true);
        return false;
      }
      accessState.mode = detected.mode;
    }

    accessState.saving = true;
    if (accessAddBtn) accessAddBtn.disabled = true;
    if (grantAdminBtn) grantAdminBtn.disabled = true;
    if (feedbackTarget === 'supabase') setFeedback(`Granting admin access to ${parsed.displayLabel}...`, 'info');
    else setAccessFeedback(`Adding ${parsed.displayLabel}...`, 'info');

    try {
      let data = null;
      if (accessState.mode === 'service_role') {
        data = await apiFetch('/api/admin/supabase/access', session.token, {
          method: 'POST',
          body: { identifier: parsed.displayLabel, note: String(rawNote || '').trim() }
        });
      } else {
        const { data: rpcData, error } = await session.client.rpc('owner_add_admin_access', {
          identifier: parsed.displayLabel,
          access_note: String(rawNote || '').trim()
        });
        if (error) throw error;
        data = rpcData;
      }

      accessState.entries = Array.isArray(data?.entries) ? data.entries : [];
      renderAdminAccessList();
      if (accessIdInput && feedbackTarget === 'access') accessIdInput.value = '';
      if (accessNoteInput && feedbackTarget === 'access') accessNoteInput.value = '';
      const okMsg = `Admin access granted to ${parsed.displayLabel}.`;
      if (feedbackTarget === 'supabase') setFeedback(okMsg, 'success');
      else setAccessFeedback(okMsg, 'success');
      ui.showToast(`OWNER: ADMIN ACCESS GRANTED (${parsed.displayLabel})`);
      return true;
    } catch (err) {
      const errMsg = err?.message || 'Failed to add admin access.';
      if (feedbackTarget === 'supabase') setFeedback(errMsg, 'error');
      else setAccessFeedback(errMsg, 'error');
      return false;
    } finally {
      accessState.saving = false;
      if (accessAddBtn) accessAddBtn.disabled = false;
      if (grantAdminBtn) grantAdminBtn.disabled = false;
    }
  }

  async function removeAdminAccessEntry(entryId) {
    if (!entryId || accessState.saving) return;
    const session = await getVerifiedAdminSession({ requireOwner: true });
    if (!session.ok || !accessState.mode) {
      ui.showToast('ONLY OWNER @Jorgen (#00000001) CAN REVOKE ADMINS');
      return;
    }

    accessState.saving = true;
    renderAdminAccessList();
    setAccessFeedback('Revoking admin access...', 'info');

    try {
      let data = null;
      if (accessState.mode === 'service_role') {
        data = await apiFetch(`/api/admin/supabase/access/${encodeURIComponent(entryId)}`, session.token, {
          method: 'DELETE'
        });
      } else {
        const { data: rpcData, error } = await session.client.rpc('owner_remove_admin_access', {
          entry_id: entryId
        });
        if (error) throw error;
        data = rpcData;
      }
      accessState.entries = Array.isArray(data?.entries) ? data.entries : [];
      setAccessFeedback('Admin access revoked.', 'success');
      ui.showToast('OWNER: ADMIN ACCESS REVOKED');
    } catch (err) {
      setAccessFeedback(err?.message || 'Failed to revoke admin access.', 'error');
    } finally {
      accessState.saving = false;
      renderAdminAccessList();
    }
  }

  accessAddBtn?.addEventListener('click', () => {
    addAdminAccessEntry(accessIdInput?.value || '', accessNoteInput?.value || '', { feedbackTarget: 'access' });
  });

  accessIdInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addAdminAccessEntry(accessIdInput.value || '', accessNoteInput?.value || '', { feedbackTarget: 'access' });
    }
  });

  accessNoteInput?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addAdminAccessEntry(accessIdInput?.value || '', accessNoteInput.value || '', { feedbackTarget: 'access' });
    }
  });

  accessRefreshBtn?.addEventListener('click', () => {
    loadAdminAccessList({ forceDetect: true });
  });

  accessRetryBtn?.addEventListener('click', () => {
    loadAdminAccessList({ forceDetect: true });
  });

  accessCopySqlBtn?.addEventListener('click', copySetupSqlScript);

  grantAdminBtn?.addEventListener('click', () => {
    const acct = state.selectedAccount;
    if (!acct || !isStorageUserOwner(ui.storage)) return;
    const fmtId = formatAccountId(acct.display_id);
    const identifier = fmtId ? `#${fmtId}` : (acct.email || acct.user_id);
    const note = acct.username ? `@${acct.username}` : (acct.nickname || '');
    addAdminAccessEntry(identifier, note, { feedbackTarget: 'supabase' });
  });

  ui.openAdminAccessTab = () => {
    loadAdminAccessList({ forceDetect: false });
  };
}
