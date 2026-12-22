/**
 * SUPABASE AUTHENTICATION SERVICE MODULE
 */

// Replace these placeholders with your actual Supabase Project details
export const SUPABASE_URL = 'https://wqimapojtpkqzrhckjhy.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndxaW1hcG9qdHBrcXpyaGNramh5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYwODg0MTMsImV4cCI6MjEwMTY2NDQxM30.iUuzHLcb3e0r2C9CSHd_7wuskd62hPYbCYxlHeJdjKk';

let supabaseClient = null;
let authLockChain = Promise.resolve();

function runAuthLock(_name, _acquireTimeout, fn) {
  const next = authLockChain.then(() => fn(), () => fn());
  authLockChain = next.catch(() => {});
  return next;
}

function withTimeout(promise, ms, fallbackValue) {
  let timerId = null;
  return Promise.race([
    promise,
    new Promise((resolve) => {
      timerId = setTimeout(() => resolve(fallbackValue), ms);
    })
  ]).finally(() => {
    if (timerId !== null) clearTimeout(timerId);
  });
}

export function getSupabase() {
  if (!supabaseClient) {
    if (typeof window.supabase !== 'undefined' && window.supabase.createClient) {
      supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          lock: runAuthLock
        },
        realtime: {
          params: {
            eventsPerSecond: 10
          }
        }
      });
    } else {
      console.warn('[AUTH] Supabase SDK not found on window. Running in offline/guest mode.');
    }
  }
  return supabaseClient;
}

/**
 * Sign up using Email and Password
 */
export async function signUpEmail(email, password) {
  const client = getSupabase();
  if (!client) throw new Error('Supabase client is not available.');

  const { data, error } = await client.auth.signUp({
    email,
    password
  });

  if (error) throw error;
  return data;
}

/**
 * Sign in using Email and Password
 */
export async function signInEmail(email, password) {
  const client = getSupabase();
  if (!client) throw new Error('Supabase client is not available.');

  const { data, error } = await client.auth.signInWithPassword({
    email,
    password
  });

  if (error) throw error;
  return data;
}

let cachedGoogleProviderEnabled = null;

/**
 * Check if an external OAuth provider is enabled on the Supabase project
 */
async function isSupabaseProviderEnabled(provider) {
  try {
    const resp = await fetch(`${SUPABASE_URL}/auth/v1/settings`, {
      headers: { apikey: SUPABASE_ANON_KEY }
    });
    if (!resp.ok) return true;
    const settings = await resp.json();
    if (settings?.external && Object.prototype.hasOwnProperty.call(settings.external, provider)) {
      const enabled = Boolean(settings.external[provider]);
      if (provider === 'google') cachedGoogleProviderEnabled = enabled;
      return enabled;
    }
  } catch {
    // Fall through if settings endpoint cannot be reached
  }
  return true;
}

// Warm the provider-enabled check without blocking the click gesture for window.open
if (typeof window !== 'undefined') {
  isSupabaseProviderEnabled('google');
}

async function initOAuthRelay() {
  if (typeof fetch !== 'function') return null;
  try {
    const resp = await withTimeout(
      fetch('/api/oauth/relay/init', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: '{}'
      }),
      2000,
      null
    );
    if (!resp || !resp.ok) return null;
    const data = await resp.json().catch(() => null);
    if (typeof data?.relayId === 'string' && typeof data?.pollSecret === 'string') {
      return { relayId: data.relayId, pollSecret: data.pollSecret };
    }
  } catch (_) {
    // Static hosts without the Node relay gracefully fall back to browser channels
  }
  return null;
}

async function claimOAuthRelay(relay) {
  if (!relay || typeof fetch !== 'function') return null;
  try {
    const resp = await withTimeout(
      fetch('/api/oauth/relay/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          relayId: relay.relayId,
          pollSecret: relay.pollSecret
        })
      }),
      2500,
      null
    );
    if (!resp) return null;
    if (resp.status === 404) return { status: 'expired' };
    if (!resp.ok) return null;
    return await resp.json().catch(() => null);
  } catch (_) {
    return null;
  }
}

/**
 * Sign in with Google OAuth (iframe-safe popup flow with server relay + client handoff)
 */
export async function signInWithGoogle() {
  const client = getSupabase();
  if (!client) throw new Error('Supabase client is not available.');

  if (cachedGoogleProviderEnabled === false) {
    const stillDisabled = !(await isSupabaseProviderEnabled('google'));
    if (stillDisabled) {
      throw new Error('Google sign-in is disabled in the Supabase project. Enable Google under Authentication > Providers in Supabase, or sign in with Email.');
    }
  }

  const inIframe = window.self !== window.top;
  const width = 520;
  const height = 660;
  const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
  const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));

  // Open popup synchronously inside the click gesture to avoid browser popup blockers
  const popup = window.open(
    'about:blank',
    'supabase_google_oauth',
    `width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no,status=no`
  );

  if (!popup && inIframe) {
    throw new Error('Popup was blocked. Please allow popups for this site to sign in with Google.');
  }

  if (popup) {
    try {
      popup.document.title = 'Connecting to Google... | Falo.io';
      popup.document.body.style.background = '#181b21';
      popup.document.body.style.color = '#e2e8f0';
      popup.document.body.style.fontFamily = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
      popup.document.body.style.display = 'flex';
      popup.document.body.style.alignItems = 'center';
      popup.document.body.style.justifyContent = 'center';
      popup.document.body.style.minHeight = '100vh';
      popup.document.body.style.margin = '0';
      popup.document.body.textContent = 'Connecting to Google sign-in...';
    } catch (_) {}
  }

  const startedAt = Date.now();
  try { localStorage.removeItem('falo_oauth_callback_payload'); } catch (_) {}
  try { localStorage.setItem('falo_oauth_popup_pending', String(startedAt)); } catch (_) {}

  let relay = null;
  let data = null;
  try {
    relay = await initOAuthRelay();
    const redirectTo = relay
      ? `${window.location.origin}/auth/callback?relay=${encodeURIComponent(relay.relayId)}`
      : `${window.location.origin}/auth/callback`;

    const oauthResp = await client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        skipBrowserRedirect: true
      }
    });

    if (oauthResp.error) throw oauthResp.error;
    data = oauthResp.data;
    if (!data?.url) throw new Error('Failed to generate Google sign-in URL.');
  } catch (err) {
    try { localStorage.removeItem('falo_oauth_popup_pending'); } catch (_) {}
    if (popup && !popup.closed) {
      try { popup.close(); } catch (_) {}
    }
    throw err;
  }

  if (!popup) {
    try { localStorage.removeItem('falo_oauth_popup_pending'); } catch (_) {}
    window.location.assign(data.url);
    return data;
  }

  try {
    popup.location.replace(data.url);
  } catch (_) {
    try { popup.location.href = data.url; } catch (navErr) {
      try { popup.close(); } catch (__) {}
      throw navErr;
    }
  }

  return await new Promise((resolve, reject) => {
    let settled = false;
    let pollTimer = null;
    let timeoutTimer = null;
    let bc = null;
    let relayInFlight = false;
    let closingCheckStarted = false;

    const sendAck = (ts) => {
      const ack = { type: 'SUPABASE_OAUTH_CALLBACK_ACK', ts: ts || Date.now() };
      if (bc) {
        try { bc.postMessage(ack); } catch (_) {}
      }
      if (popup && !popup.closed) {
        try { popup.postMessage(ack, window.location.origin); } catch (_) {}
      }
    };

    const cleanup = () => {
      window.removeEventListener('message', onMessage);
      window.removeEventListener('storage', onStorage);
      try { localStorage.removeItem('falo_oauth_popup_pending'); } catch (_) {}
      if (bc) {
        try { bc.close(); } catch (_) {}
        bc = null;
      }
      if (pollTimer) clearInterval(pollTimer);
      if (timeoutTimer) clearTimeout(timeoutTimer);
    };

    const processPayload = async (payload) => {
      if (settled) return false;
      if (!payload || payload.type !== 'SUPABASE_OAUTH_CALLBACK') return false;
      if (typeof payload.ts === 'number' && payload.ts < startedAt - 2000) return false;

      settled = true;
      sendAck(payload.ts);
      cleanup();
      try { localStorage.removeItem('falo_oauth_callback_payload'); } catch (_) {}

      try {
        const hashParams = new URLSearchParams((payload.hash || '').replace(/^#/, ''));
        const searchParams = new URLSearchParams((payload.search || '').replace(/^\?/, ''));

        const errDesc =
          hashParams.get('error_description') ||
          searchParams.get('error_description') ||
          hashParams.get('error') ||
          searchParams.get('error');
        if (errDesc) {
          reject(new Error(errDesc));
          return true;
        }

        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        const code = searchParams.get('code');

        if (accessToken && refreshToken) {
          const { data: sessionData, error: sessionErr } = await client.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
          });
          if (sessionErr) {
            reject(sessionErr);
            return true;
          }
          const user = sessionData?.user || sessionData?.session?.user || null;
          resolve({ ...sessionData, user });
          return true;
        }

        if (code) {
          const { data: sessionData, error: codeErr } = await client.auth.exchangeCodeForSession(code);
          if (codeErr) {
            reject(codeErr);
            return true;
          }
          const user = sessionData?.user || sessionData?.session?.user || null;
          resolve({ ...sessionData, user });
          return true;
        }

        reject(new Error('Google sign-in did not return an authentication session.'));
        return true;
      } catch (err) {
        reject(err);
        return true;
      }
    };

    const checkLocalFallback = () => {
      try {
        const rawFallback = localStorage.getItem('falo_oauth_callback_payload');
        if (!rawFallback) return false;
        const parsed = JSON.parse(rawFallback);
        if (parsed && parsed.type === 'SUPABASE_OAUTH_CALLBACK' && (parsed.ts || 0) >= startedAt - 2000) {
          processPayload(parsed);
          return true;
        }
      } catch (_) {}
      return false;
    };

    const checkRelayOnce = async () => {
      if (!relay || settled) return false;
      const res = await claimOAuthRelay(relay);
      if (settled) return true;
      if (res?.status === 'ready') {
        await processPayload({
          type: 'SUPABASE_OAUTH_CALLBACK',
          hash: res.hash || '',
          search: res.search || '',
          ts: Date.now()
        });
        return true;
      }
      if (res?.status === 'expired') {
        relay = null;
      }
      return false;
    };

    const onMessage = (event) => {
      if (event.origin !== window.location.origin) return;
      processPayload(event.data);
    };

    const onStorage = (event) => {
      if (event.key !== 'falo_oauth_callback_payload' || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue);
        processPayload(parsed);
      } catch (_) {}
    };

    window.addEventListener('message', onMessage);
    window.addEventListener('storage', onStorage);
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        bc = new BroadcastChannel('falo_oauth_callback');
        bc.onmessage = (event) => processPayload(event.data);
      }
    } catch (_) {}

    pollTimer = setInterval(async () => {
      if (settled) return;
      if (checkLocalFallback()) return;

      if (relay && !relayInFlight) {
        relayInFlight = true;
        try {
          const delivered = await checkRelayOnce();
          if (delivered) return;
        } finally {
          relayInFlight = false;
        }
      }

      if (!settled && popup.closed && !closingCheckStarted) {
        closingCheckStarted = true;
        // Allow in-flight keepalive relay POST from the closing popup to land before giving up
        for (let attempt = 0; attempt < 3 && !settled; attempt++) {
          if (attempt > 0) {
            await new Promise((r) => setTimeout(r, 320));
          }
          if (settled) return;
          if (checkLocalFallback()) return;
          if (relay) {
            const delivered = await checkRelayOnce();
            if (delivered) return;
          }
        }
        if (settled) return;
        settled = true;
        cleanup();
        try {
          const { data: { session } } = await client.auth.getSession();
          if (session?.user) {
            resolve({ user: session.user, session });
            return;
          }
        } catch (_) {}
        reject(new Error('Google sign-in cancelled.'));
      }
    }, 350);

    timeoutTimer = setTimeout(() => {
      if (!settled) {
        settled = true;
        cleanup();
        reject(new Error('Google sign-in timed out.'));
      }
    }, 180000);
  });
}

/**
 * Sign out current user
 */
export async function signOut() {
  const client = getSupabase();
  if (!client) return;

  const { error } = await client.auth.signOut();
  if (error) throw error;
}

/**
 * Get the current active user, or null
 */
export async function getUser() {
  const client = getSupabase();
  if (!client) return null;

  try {
    const TIMEOUT_SENTINEL = Symbol('auth_timeout');
    const result = await withTimeout(client.auth.getUser(), 4000, TIMEOUT_SENTINEL);
    if (result === TIMEOUT_SENTINEL) {
      console.warn('[AUTH] getUser timed out; checking cached session.');
      const sessionRes = await withTimeout(client.auth.getSession(), 1500, null);
      return sessionRes?.data?.session?.user || null;
    }
    const { data: { user }, error } = result || { data: { user: null }, error: null };
    if (error || !user) return null;
    return user;
  } catch (err) {
    console.warn('[AUTH] Error fetching user:', err);
    return null;
  }
}

export async function syncRealtimeAuth(accessToken = null) {
  const client = getSupabase();
  if (!client || !client.realtime || typeof client.realtime.setAuth !== 'function') return;
  try {
    if (accessToken) {
      client.realtime.setAuth(accessToken);
      return;
    }
    const sessionRes = await withTimeout(client.auth.getSession(), 1500, null);
    const token = sessionRes?.data?.session?.access_token;
    if (token) {
      client.realtime.setAuth(token);
    }
  } catch (err) {
    console.warn('[AUTH] Failed to sync realtime auth token:', err);
  }
}

/**
 * Listen to auth state changes (login, logout, token refresh)
 */
export function onAuthStateChange(callback) {
  const client = getSupabase();
  if (!client) return { unsubscribe: () => {} };

  const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
    if (session?.access_token && client.realtime && typeof client.realtime.setAuth === 'function') {
      try {
        client.realtime.setAuth(session.access_token);
      } catch (_) {}
    }
    callback(event, session);
  });

  return subscription;
}