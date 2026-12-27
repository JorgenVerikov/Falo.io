import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  OWNER_EMAIL,
  OWNER_ACCOUNT_ID,
  OWNER_HANDLE,
  normalizeAccountIdString,
  parseAdminIdentifier
} from '../src/core/adminWhitelist.js';
import { SUPABASE_URL as DEFAULT_SUPABASE_URL, SUPABASE_ANON_KEY as DEFAULT_SUPABASE_ANON_KEY } from '../src/core/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const SQL_SCRIPT_PATH = path.resolve(PROJECT_ROOT, 'supabase', 'admin_direct_access.sql');

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getSupabaseConfig() {
  const rawUrl = (process.env.SUPABASE_URL || DEFAULT_SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const anonKey = (process.env.SUPABASE_ANON_KEY || DEFAULT_SUPABASE_ANON_KEY || '').trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  return { url: rawUrl, anonKey, serviceRoleKey };
}

function isValidUuid(val) {
  return typeof val === 'string' && UUID_RE.test(val.trim());
}

function cleanSingleLine(val, maxLen) {
  if (typeof val !== 'string') return '';
  return val.replace(/[\r\n\t\x00-\x1f\x7f]+/g, ' ').trim().slice(0, maxLen);
}

function cleanBio(val) {
  if (typeof val !== 'string') return '';
  return val.replace(/\r\n?/g, '\n').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]+/g, '').trim().slice(0, 160);
}

function cleanAvatarUrl(val) {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  if (!trimmed) return null;
  if (trimmed.length > 512 || /[\s\x00-\x1f\x7f]/.test(trimmed)) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:' || !parsed.hostname) return undefined;
    return parsed.href;
  } catch {
    return undefined;
  }
}

function parseNonNegInt(val, min = 0, max = Number.MAX_SAFE_INTEGER) {
  const num = Number(val);
  if (!Number.isFinite(num)) return null;
  return Math.max(min, Math.min(max, Math.floor(num)));
}

function extractNormalizedDisplayId(saveRow) {
  if (!saveRow || typeof saveRow !== 'object') return null;
  const raw = saveRow.display_id ?? saveRow.account_number ?? saveRow.player_number ?? saveRow.seq_id ?? null;
  return normalizeAccountIdString(raw);
}

function shapeAccountSummary(authUser, saveRow, includeSaveData = false) {
  const sd = (saveRow && typeof saveRow.save_data === 'object' && saveRow.save_data !== null)
    ? saveRow.save_data
    : {};
  const meta = (authUser?.user_metadata && typeof authUser.user_metadata === 'object')
    ? authUser.user_metadata
    : {};
  const displayId = extractNormalizedDisplayId(saveRow);

  const base = {
    user_id: authUser.id,
    email: authUser.email || '',
    email_confirmed_at: authUser.email_confirmed_at || null,
    created_at: authUser.created_at || null,
    last_sign_in_at: authUser.last_sign_in_at || null,
    auth_display_name: String(meta.display_name || meta.full_name || meta.name || ''),
    has_save: Boolean(saveRow),
    display_id: displayId,
    username_changed_at: saveRow?.username_changed_at || sd.profileUsernameChangedAt || null,
    updated_at: saveRow?.updated_at || null,
    username: typeof sd.profileUsername === 'string' ? sd.profileUsername : '',
    nickname: typeof sd.playerName === 'string' && sd.playerName.trim() ? sd.playerName : 'Player',
    bio: typeof sd.profileBio === 'string' ? sd.profileBio : '',
    avatar_url: typeof sd.profileAvatarUrl === 'string' ? sd.profileAvatarUrl : '',
    coins: parseNonNegInt(sd.coins, 0) ?? 0,
    account_xp: parseNonNegInt(sd.accountXp, 0) ?? 0,
    account_level: parseNonNegInt(sd.accountLevel, 1, 999) ?? 1,
    high_score: parseNonNegInt(sd.highScore, 0) ?? 0,
    max_wave: parseNonNegInt(sd.maxWave, 1) ?? 1,
    active_color: typeof sd.activeColor === 'string' && sd.activeColor.trim() ? sd.activeColor : 'default',
    showcase_chassis: typeof sd.showcaseChassis === 'string' && sd.showcaseChassis.trim() ? sd.showcaseChassis : 'basic'
  };

  if (includeSaveData) {
    base.save_data = sd;
    base.raw_user_meta_data = meta;
  }
  return base;
}

async function supabaseServiceFetch(relPath, options = {}) {
  const { url, serviceRoleKey } = getSupabaseConfig();
  if (!url || !serviceRoleKey) {
    const err = new Error('SUPABASE_SERVICE_ROLE_KEY is not configured on the server.');
    err.status = 501;
    throw err;
  }

  const headers = {
    apikey: serviceRoleKey,
    Authorization: `Bearer ${serviceRoleKey}`,
    ...(options.headers || {})
  };
  if (options.body !== undefined && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  const resp = await fetch(`${url}${relPath}`, {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined
  });

  const text = await resp.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!resp.ok) {
    const msg = (data && typeof data === 'object' && (data.message || data.msg || data.error_description || data.error))
      || `Supabase request failed (${resp.status})`;
    const err = new Error(String(msg));
    err.status = resp.status;
    err.code = data && typeof data === 'object' ? data.code : undefined;
    throw err;
  }

  return data;
}

async function fetchAllAuthUsersServiceRole() {
  const all = [];
  const perPage = 200;
  for (let page = 1; page <= 5; page++) {
    const data = await supabaseServiceFetch(`/auth/v1/admin/users?page=${page}&per_page=${perPage}`);
    const list = Array.isArray(data?.users) ? data.users : (Array.isArray(data) ? data : []);
    all.push(...list);
    if (list.length < perPage) break;
  }
  return all;
}

async function fetchAllPlayerSavesServiceRole() {
  const rows = await supabaseServiceFetch('/rest/v1/player_saves?select=*&limit=2000');
  return Array.isArray(rows) ? rows : [];
}

async function fetchSinglePlayerSaveServiceRole(userId) {
  const rows = await supabaseServiceFetch(
    `/rest/v1/player_saves?select=*&user_id=eq.${encodeURIComponent(userId)}&limit=1`
  );
  return Array.isArray(rows) && rows.length > 0 ? rows[0] : null;
}

async function fetchAdminAccessEntriesServiceRole() {
  try {
    const rows = await supabaseServiceFetch('/rest/v1/admin_access_list?select=*&order=created_at.desc&limit=500');
    return Array.isArray(rows) ? rows : [];
  } catch (err) {
    const msg = String(err?.message || '');
    if (/admin_access_list|42P01|PGRST205/i.test(msg)) {
      const setupErr = new Error('Run supabase/admin_direct_access.sql in Supabase SQL Editor to create the admin_access_list table.');
      setupErr.status = 501;
      setupErr.code = 'ADMIN_TABLE_MISSING';
      throw setupErr;
    }
    throw err;
  }
}

async function verifyCallerSession(req) {
  const authHeader = String(req.headers.authorization || '').trim();
  if (!authHeader.toLowerCase().startsWith('bearer ')) {
    return { ok: false, status: 401, error: 'Missing Supabase bearer token.' };
  }
  const token = authHeader.slice(7).trim();
  if (!token || token.length > 4096) {
    return { ok: false, status: 401, error: 'Invalid Supabase bearer token.' };
  }

  const { url, anonKey, serviceRoleKey } = getSupabaseConfig();
  if (!url || !anonKey) {
    return { ok: false, status: 500, error: 'Supabase configuration is missing on the server.' };
  }

  let resp;
  try {
    resp = await fetch(`${url}/auth/v1/user`, {
      method: 'GET',
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${token}`
      }
    });
  } catch {
    return { ok: false, status: 502, error: 'Failed to reach Supabase Auth to verify session.' };
  }

  if (!resp.ok) {
    return { ok: false, status: 401, error: 'Supabase session expired or invalid. Sign in again.' };
  }

  const user = await resp.json().catch(() => null);
  const email = String(user?.email || '').trim().toLowerCase();
  const userId = String(user?.id || '').trim().toLowerCase();
  if (!userId || !email || !user.email_confirmed_at) {
    return { ok: false, status: 403, error: 'Confirmed Supabase account required.' };
  }

  let displayId = null;
  let isOwner = email === OWNER_EMAIL;
  let isAdmin = isOwner;

  if (serviceRoleKey) {
    try {
      const saveRow = await fetchSinglePlayerSaveServiceRole(user.id);
      displayId = extractNormalizedDisplayId(saveRow);
      if (displayId === OWNER_ACCOUNT_ID) {
        isOwner = true;
        isAdmin = true;
      }
      if (!isAdmin) {
        const entries = await fetchAdminAccessEntriesServiceRole().catch(() => []);
        isAdmin = entries.some((entry) => (
          (entry.target_type === 'email' && String(entry.target_value || '').toLowerCase() === email) ||
          (entry.target_type === 'user_uuid' && String(entry.target_value || '').toLowerCase() === userId) ||
          (entry.target_type === 'account_id' && displayId && normalizeAccountIdString(entry.target_value) === displayId)
        ));
      }
    } catch {
      // Keep owner check result
    }
  } else {
    // Without service role key, verify via caller's own Supabase RPC if installed
    try {
      const rpcResp = await fetch(`${url}/rest/v1/rpc/check_my_admin_access`, {
        method: 'POST',
        headers: {
          apikey: anonKey,
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: '{}'
      });
      if (rpcResp.ok) {
        const rpcJson = await rpcResp.json().catch(() => null);
        if (rpcJson && typeof rpcJson === 'object') {
          displayId = normalizeAccountIdString(rpcJson.display_id) || displayId;
          if (rpcJson.is_owner) isOwner = true;
          if (rpcJson.is_admin || rpcJson.is_owner) isAdmin = true;
        }
      }
    } catch {
      // Fall back to confirmed email Owner check
    }
  }

  return { ok: true, user, email, userId, displayId, isOwner, isAdmin };
}

async function buildEnrichedAdminAccessResponse() {
  const [entries, authUsers, saveRows] = await Promise.all([
    fetchAdminAccessEntriesServiceRole(),
    fetchAllAuthUsersServiceRole(),
    fetchAllPlayerSavesServiceRole()
  ]);

  const saveById = new Map();
  for (let i = 0; i < saveRows.length; i++) {
    const row = saveRows[i];
    if (row && row.user_id) saveById.set(row.user_id, row);
  }

  const shapedAccounts = authUsers.map((u) => shapeAccountSummary(u, saveById.get(u.id) || null, false));
  const enriched = entries.map((entry) => {
    const tType = String(entry.target_type || '');
    const tVal = String(entry.target_value || '').toLowerCase();
    const match = shapedAccounts.find((a) => (
      (tType === 'email' && a.email.toLowerCase() === tVal) ||
      (tType === 'user_uuid' && a.user_id.toLowerCase() === tVal) ||
      (tType === 'account_id' && a.display_id && a.display_id === normalizeAccountIdString(tVal))
    )) || null;

    return {
      id: entry.id,
      target_type: tType,
      target_value: entry.target_value,
      note: entry.note || '',
      created_at: entry.created_at || null,
      matched_user_id: match?.user_id || null,
      matched_email: match?.email || null,
      matched_username: match?.username || null,
      matched_nickname: match?.nickname || null,
      matched_display_id: match?.display_id || null
    };
  });

  return {
    owner: {
      handle: OWNER_HANDLE,
      account_id: OWNER_ACCOUNT_ID,
      email: OWNER_EMAIL
    },
    entries: enriched
  };
}

async function clearCooldownColumnIfPresent(userId) {
  try {
    await supabaseServiceFetch(
      `/rest/v1/player_saves?user_id=eq.${encodeURIComponent(userId)}`,
      {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: { username_changed_at: null }
      }
    );
  } catch (err) {
    const msg = String(err?.message || '');
    if (!/username_changed_at|PGRST204|42703/i.test(msg)) {
      throw err;
    }
  }
}

export function createSupabaseAdminRouter({ isSameOriginRequest }) {
  const router = express.Router();
  router.use(express.json({ limit: '512kb' }));

  // Authenticate caller session on every route
  router.use(async (req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    if (req.method !== 'GET' && req.method !== 'HEAD' && req.method !== 'OPTIONS') {
      if (typeof isSameOriginRequest === 'function' && !isSameOriginRequest(req)) {
        res.status(403).json({ error: 'Forbidden origin' });
        return;
      }
    }
    const auth = await verifyCallerSession(req);
    if (!auth.ok) {
      res.status(auth.status).json({ error: auth.error });
      return;
    }
    req.adminUser = auth.user;
    req.adminEmail = auth.email;
    req.adminDisplayId = auth.displayId;
    req.isAdmin = auth.isAdmin;
    req.isOwner = auth.isOwner;
    next();
  });

  // Self-check endpoint: any signed-in user can check their OWN admin/owner status
  router.get('/access/me', (req, res) => {
    res.status(200).json({
      ok: true,
      isAdmin: Boolean(req.isAdmin),
      isOwner: Boolean(req.isOwner),
      displayId: req.adminDisplayId || null,
      email: req.adminEmail
    });
  });

  // All remaining routes require verified Admin privileges
  router.use((req, res, next) => {
    if (!req.isAdmin) {
      res.status(403).json({ error: 'Authorized admin account required.' });
      return;
    }
    next();
  });

  const requireOwner = (req, res, next) => {
    if (!req.isOwner) {
      res.status(403).json({ error: 'Only Owner @Jorgen (#00000001) can manage Admin Panel access.' });
      return;
    }
    next();
  };

  router.get('/status', (req, res) => {
    const { serviceRoleKey } = getSupabaseConfig();
    res.status(200).json({
      ok: true,
      adminEmail: req.adminEmail,
      isOwner: Boolean(req.isOwner),
      serviceRoleConfigured: Boolean(serviceRoleKey)
    });
  });

  router.get('/sql-script', (req, res) => {
    const resolved = path.resolve(SQL_SCRIPT_PATH);
    if (!resolved.startsWith(PROJECT_ROOT + path.sep) || !fs.existsSync(resolved)) {
      res.status(404).json({ error: 'SQL setup script not found.' });
      return;
    }
    try {
      const sql = fs.readFileSync(resolved, 'utf8');
      res.status(200).json({ ok: true, sql });
    } catch {
      res.status(500).json({ error: 'Unable to read SQL setup script.' });
    }
  });

  // Owner-only Admin Access List management routes
  router.get('/access', requireOwner, async (req, res) => {
    try {
      const payload = await buildEnrichedAdminAccessResponse();
      res.status(200).json(payload);
    } catch (err) {
      res.status(err?.status || 500).json({ error: err?.message || 'Failed to load admin access list.', code: err?.code });
    }
  });

  router.post('/access', requireOwner, async (req, res) => {
    const body = (req.body && typeof req.body === 'object') ? req.body : {};
    const parsed = parseAdminIdentifier(body.identifier);
    if (!parsed) {
      res.status(400).json({ error: 'Enter a valid Email, #User ID (e.g. #00000002), or Account UUID.' });
      return;
    }
    if (
      (parsed.targetType === 'email' && parsed.targetValue === OWNER_EMAIL) ||
      (parsed.targetType === 'account_id' && parsed.targetValue === OWNER_ACCOUNT_ID)
    ) {
      res.status(400).json({ error: 'Owner @Jorgen (#00000001) already has permanent access.' });
      return;
    }

    const cleanNote = cleanSingleLine(String(body.note || ''), 80);

    try {
      await supabaseServiceFetch('/rest/v1/admin_access_list?on_conflict=target_type,target_value', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
        body: [{
          target_type: parsed.targetType,
          target_value: parsed.targetValue,
          note: cleanNote,
          added_by: req.adminUser.id
        }]
      });
      const payload = await buildEnrichedAdminAccessResponse();
      res.status(200).json(payload);
    } catch (err) {
      res.status(err?.status || 500).json({ error: err?.message || 'Failed to add admin access.', code: err?.code });
    }
  });

  router.delete('/access/:entryId', requireOwner, async (req, res) => {
    const entryId = String(req.params?.entryId || '').trim();
    if (!isValidUuid(entryId)) {
      res.status(400).json({ error: 'Invalid entry ID.' });
      return;
    }
    try {
      await supabaseServiceFetch(`/rest/v1/admin_access_list?id=eq.${encodeURIComponent(entryId)}`, {
        method: 'DELETE',
        headers: { Prefer: 'return=minimal' }
      });
      const payload = await buildEnrichedAdminAccessResponse();
      res.status(200).json(payload);
    } catch (err) {
      res.status(err?.status || 500).json({ error: err?.message || 'Failed to remove admin access.', code: err?.code });
    }
  });

  router.get('/accounts', async (req, res) => {
    try {
      const q = cleanSingleLine(String(req.query?.q || ''), 80).toLowerCase();
      const qNoHash = q.replace(/^#/, '');
      const limit = parseNonNegInt(req.query?.limit ?? 50, 1, 100) ?? 50;
      const offset = parseNonNegInt(req.query?.offset ?? 0, 0, 10000) ?? 0;

      const [authUsers, saveRows] = await Promise.all([
        fetchAllAuthUsersServiceRole(),
        fetchAllPlayerSavesServiceRole()
      ]);

      const saveById = new Map();
      for (let i = 0; i < saveRows.length; i++) {
        const row = saveRows[i];
        if (row && row.user_id) saveById.set(row.user_id, row);
      }

      const merged = authUsers.map((u) => shapeAccountSummary(u, saveById.get(u.id) || null, false));
      const filtered = q
        ? merged.filter((a) => (
            a.email.toLowerCase().includes(q) ||
            a.user_id.toLowerCase().includes(q) ||
            a.username.toLowerCase().includes(q) ||
            a.nickname.toLowerCase().includes(q) ||
            a.auth_display_name.toLowerCase().includes(q) ||
            (qNoHash && a.display_id && a.display_id.toLowerCase().includes(qNoHash))
          ))
        : merged;

      filtered.sort((a, b) => {
        const ta = Date.parse(a.last_sign_in_at || a.created_at || '') || 0;
        const tb = Date.parse(b.last_sign_in_at || b.created_at || '') || 0;
        return tb - ta;
      });

      res.status(200).json({
        total: filtered.length,
        accounts: filtered.slice(offset, offset + limit)
      });
    } catch (err) {
      res.status(err?.status || 500).json({ error: err?.message || 'Failed to load Supabase accounts.' });
    }
  });

  router.get('/accounts/:userId', async (req, res) => {
    const userId = String(req.params?.userId || '').trim();
    if (!isValidUuid(userId)) {
      res.status(400).json({ error: 'Invalid user ID.' });
      return;
    }
    try {
      const [authUser, saveRow] = await Promise.all([
        supabaseServiceFetch(`/auth/v1/admin/users/${encodeURIComponent(userId)}`),
        fetchSinglePlayerSaveServiceRole(userId)
      ]);
      res.status(200).json(shapeAccountSummary(authUser, saveRow, true));
    } catch (err) {
      res.status(err?.status || 500).json({ error: err?.message || 'Failed to load account.' });
    }
  });

  router.patch('/accounts/:userId', async (req, res) => {
    const userId = String(req.params?.userId || '').trim();
    if (!isValidUuid(userId)) {
      res.status(400).json({ error: 'Invalid user ID.' });
      return;
    }

    const body = (req.body && typeof req.body === 'object') ? req.body : {};
    const patch = (body.patch && typeof body.patch === 'object') ? body.patch : {};
    const clearCooldown = Boolean(body.clearUsernameCooldown);
    const hasReplaceSave = body.replaceSaveData !== undefined && body.replaceSaveData !== null;

    if (hasReplaceSave && (typeof body.replaceSaveData !== 'object' || Array.isArray(body.replaceSaveData))) {
      res.status(400).json({ error: 'save_data must be a JSON object.' });
      return;
    }

    try {
      const [authUser, existingSaveRow] = await Promise.all([
        supabaseServiceFetch(`/auth/v1/admin/users/${encodeURIComponent(userId)}`),
        fetchSinglePlayerSaveServiceRole(userId)
      ]);

      const curSave = (existingSaveRow?.save_data && typeof existingSaveRow.save_data === 'object')
        ? existingSaveRow.save_data
        : {};
      const nextSave = hasReplaceSave
        ? JSON.parse(JSON.stringify(body.replaceSaveData))
        : JSON.parse(JSON.stringify(curSave));

      let usernameTouched = false;

      if (Object.prototype.hasOwnProperty.call(patch, 'username')) {
        const cleanUsername = cleanSingleLine(String(patch.username ?? ''), 20);
        if (cleanUsername) {
          const allSaves = await fetchAllPlayerSavesServiceRole();
          const lowerTarget = cleanUsername.toLowerCase();
          const conflict = allSaves.some((row) => (
            row &&
            row.user_id !== userId &&
            typeof row.save_data?.profileUsername === 'string' &&
            row.save_data.profileUsername.trim().toLowerCase() === lowerTarget
          ));
          if (conflict) {
            res.status(409).json({ error: `Username "${cleanUsername}" is already taken by another account.` });
            return;
          }
        }
        nextSave.profileUsername = cleanUsername;
        usernameTouched = true;
      }

      if (Object.prototype.hasOwnProperty.call(patch, 'nickname')) {
        const cleanNickname = cleanSingleLine(String(patch.nickname ?? ''), 20) || 'Player';
        nextSave.playerName = cleanNickname;
      }

      if (Object.prototype.hasOwnProperty.call(patch, 'bio')) {
        nextSave.profileBio = cleanBio(String(patch.bio ?? ''));
      }

      if (Object.prototype.hasOwnProperty.call(patch, 'avatarUrl')) {
        const cleanAvatar = cleanAvatarUrl(patch.avatarUrl);
        if (cleanAvatar === undefined) {
          res.status(400).json({ error: 'Avatar URL must be a valid https:// URL or empty.' });
          return;
        }
        nextSave.profileAvatarUrl = cleanAvatar;
      }

      if (Object.prototype.hasOwnProperty.call(patch, 'coins')) {
        const v = parseNonNegInt(patch.coins, 0);
        if (v !== null) nextSave.coins = v;
      }
      if (Object.prototype.hasOwnProperty.call(patch, 'accountXp')) {
        const v = parseNonNegInt(patch.accountXp, 0);
        if (v !== null) nextSave.accountXp = v;
      }
      if (Object.prototype.hasOwnProperty.call(patch, 'accountLevel')) {
        const v = parseNonNegInt(patch.accountLevel, 1, 999);
        if (v !== null) nextSave.accountLevel = v;
      }
      if (Object.prototype.hasOwnProperty.call(patch, 'highScore')) {
        const v = parseNonNegInt(patch.highScore, 0);
        if (v !== null) nextSave.highScore = v;
      }
      if (Object.prototype.hasOwnProperty.call(patch, 'maxWave')) {
        const v = parseNonNegInt(patch.maxWave, 1);
        if (v !== null) nextSave.maxWave = v;
      }
      if (Object.prototype.hasOwnProperty.call(patch, 'activeColor')) {
        nextSave.activeColor = cleanSingleLine(String(patch.activeColor ?? 'default'), 40) || 'default';
      }
      if (Object.prototype.hasOwnProperty.call(patch, 'showcaseChassis')) {
        nextSave.showcaseChassis = cleanSingleLine(String(patch.showcaseChassis ?? 'basic'), 60) || 'basic';
      }

      if (clearCooldown) {
        nextSave.profileUsernameChangedAt = null;
      }

      if (existingSaveRow && (clearCooldown || usernameTouched || hasReplaceSave)) {
        await clearCooldownColumnIfPresent(userId);
      }

      await supabaseServiceFetch('/rest/v1/player_saves?on_conflict=user_id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
        body: [{ user_id: userId, save_data: nextSave }]
      });

      if (clearCooldown) {
        await clearCooldownColumnIfPresent(userId);
      }

      const authUpdate = {};
      if (Object.prototype.hasOwnProperty.call(patch, 'authDisplayName')) {
        const cleanDisplay = cleanSingleLine(String(patch.authDisplayName ?? ''), 64);
        authUpdate.user_metadata = {
          ...(authUser?.user_metadata || {}),
          display_name: cleanDisplay,
          full_name: cleanDisplay
        };
      }
      if (Object.prototype.hasOwnProperty.call(patch, 'email')) {
        const nextEmail = String(patch.email || '').trim().toLowerCase();
        if (nextEmail && nextEmail !== String(authUser?.email || '').trim().toLowerCase()) {
          if (!EMAIL_RE.test(nextEmail) || nextEmail.length > 254) {
            res.status(400).json({ error: 'Invalid email address.' });
            return;
          }
          authUpdate.email = nextEmail;
          authUpdate.email_confirm = true;
        }
      }

      let updatedAuth = authUser;
      if (Object.keys(authUpdate).length > 0) {
        updatedAuth = await supabaseServiceFetch(`/auth/v1/admin/users/${encodeURIComponent(userId)}`, {
          method: 'PUT',
          body: authUpdate
        });
      }

      const updatedSaveRow = await fetchSinglePlayerSaveServiceRole(userId);
      res.status(200).json(shapeAccountSummary(updatedAuth, updatedSaveRow, true));
    } catch (err) {
      res.status(err?.status || 500).json({ error: err?.message || 'Failed to update account.' });
    }
  });

  router.delete('/accounts/:userId/save', async (req, res) => {
    const userId = String(req.params?.userId || '').trim();
    if (!isValidUuid(userId)) {
      res.status(400).json({ error: 'Invalid user ID.' });
      return;
    }
    try {
      const authUser = await supabaseServiceFetch(`/auth/v1/admin/users/${encodeURIComponent(userId)}`);
      await clearCooldownColumnIfPresent(userId);
      await supabaseServiceFetch('/rest/v1/player_saves?on_conflict=user_id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
        body: [{ user_id: userId, save_data: {} }]
      });
      const updatedSaveRow = await fetchSinglePlayerSaveServiceRole(userId);
      res.status(200).json(shapeAccountSummary(authUser, updatedSaveRow, true));
    } catch (err) {
      res.status(err?.status || 500).json({ error: err?.message || 'Failed to reset cloud save.' });
    }
  });

  return router;
}
