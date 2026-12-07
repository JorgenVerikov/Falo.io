/**
 * SUPABASE AUTHENTICATION SERVICE MODULE
 */

// Replace these placeholders with your actual Supabase Project details
export const SUPABASE_URL = 'https://wqimapojtpkqzrhckjhy.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndxaW1hcG9qdHBrcXpyaGNramh5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODYwODg0MTMsImV4cCI6MjEwMTY2NDQxM30.iUuzHLcb3e0r2C9CSHd_7wuskd62hPYbCYxlHeJdjKk';

let supabaseClient = null;

export function getSupabase() {
  if (!supabaseClient) {
    if (typeof window.supabase !== 'undefined' && window.supabase.createClient) {
      supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true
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
      return Boolean(settings.external[provider]);
    }
  } catch {
    // Fall through if settings endpoint cannot be reached
  }
  return true;
}

/**
 * Sign in with Google OAuth (iframe-safe popup flow with provider pre-check)
 */
export async function signInWithGoogle() {
  const client = getSupabase();
  if (!client) throw new Error('Supabase client is not available.');

  const googleEnabled = await isSupabaseProviderEnabled('google');
  if (!googleEnabled) {
    throw new Error('Google sign-in is disabled in the Supabase project. Enable Google under Authentication > Providers in Supabase, or sign in with Email.');
  }

  const redirectTo = `${window.location.origin}/auth/callback`;
  const { data, error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo,
      skipBrowserRedirect: true
    }
  });

  if (error) throw error;
  if (!data?.url) throw new Error('Failed to generate Google sign-in URL.');

  const inIframe = window.self !== window.top;
  const width = 520;
  const height = 660;
  const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
  const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));
  const popup = window.open(
    data.url,
    'supabase_google_oauth',
    `width=${width},height=${height},left=${left},top=${top},menubar=no,toolbar=no,status=no`
  );

  if (!popup) {
    if (!inIframe) {
      window.location.assign(data.url);
      return data;
    }
    throw new Error('Popup was blocked. Please allow popups for this site to sign in with Google.');
  }

  return await new Promise((resolve, reject) => {
    let settled = false;
    let pollTimer = null;
    let timeoutTimer = null;

    const cleanup = () => {
      window.removeEventListener('message', onMessage);
      if (pollTimer) clearInterval(pollTimer);
      if (timeoutTimer) clearTimeout(timeoutTimer);
    };

    const onMessage = async (event) => {
      const origin = event.origin || '';
      const validOrigin =
        event.source === popup ||
        origin === window.location.origin ||
        origin.endsWith('.run.app') ||
        origin.endsWith('.vercel.app') ||
        origin.includes('localhost');
      if (!validOrigin) return;
      if (!event.data || event.data.type !== 'SUPABASE_OAUTH_CALLBACK') return;

      settled = true;
      cleanup();

      try {
        const hashParams = new URLSearchParams((event.data.hash || '').replace(/^#/, ''));
        const searchParams = new URLSearchParams((event.data.search || '').replace(/^\?/, ''));

        const errDesc =
          hashParams.get('error_description') ||
          searchParams.get('error_description') ||
          hashParams.get('error') ||
          searchParams.get('error');
        if (errDesc) {
          reject(new Error(errDesc));
          return;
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
            return;
          }
          resolve(sessionData);
          return;
        }

        if (code) {
          const { data: sessionData, error: codeErr } = await client.auth.exchangeCodeForSession(code);
          if (codeErr) {
            reject(codeErr);
            return;
          }
          resolve(sessionData);
          return;
        }

        reject(new Error('Google sign-in did not return an authentication session.'));
      } catch (err) {
        reject(err);
      }
    };

    window.addEventListener('message', onMessage);

    pollTimer = setInterval(() => {
      if (!settled && popup.closed) {
        settled = true;
        cleanup();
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
    const { data: { user }, error } = await client.auth.getUser();
    if (error || !user) return null;
    return user;
  } catch (err) {
    console.warn('[AUTH] Error fetching user:', err);
    return null;
  }
}

/**
 * Listen to auth state changes (login, logout, token refresh)
 */
export function onAuthStateChange(callback) {
  const client = getSupabase();
  if (!client) return { unsubscribe: () => {} };

  const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });

  return subscription;
}