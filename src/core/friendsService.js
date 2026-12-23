import { getSupabase } from './auth.js';
import {
  CONFIG,
  computeStrokeColor,
  resolveThemeFillAndStroke,
  getCustomColorInput
} from './config.js';
import {
  formatAccountId,
  sanitizeAvatarUrl,
  sanitizePlayerBio
} from './storage.js';
import { ACHIEVEMENTS_CONFIG } from '../config/achievements.config.js';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isValidUuid(val) {
  return typeof val === 'string' && UUID_RE.test(val.trim());
}

export function sanitizeSearchQuery(raw) {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\r\n\t\x00-\x1f\x7f]+/g, ' ').trim().slice(0, 40);
}

function isRpcMissingError(error) {
  if (!error) return false;
  const code = String(error.code || '');
  const msg = String(error.message || '');
  return (
    code === '42883' ||
    code === 'PGRST202' ||
    code === '42P01' ||
    /Could not find the function/i.test(msg) ||
    /does not exist/i.test(msg)
  );
}

export function normalizeRemotePlayerCard(row) {
  if (!row || typeof row !== 'object') return null;
  const userId = isValidUuid(row.user_id) ? row.user_id.trim() : null;
  if (!userId) return null;

  const displayId = formatAccountId(row.display_id ?? row.account_number ?? null);
  const rawUsername = typeof row.username === 'string'
    ? row.username.replace(/[\r\n\t]+/g, ' ').trim().slice(0, 20)
    : '';
  const username = rawUsername || (displayId ? `Pilot ${displayId}` : 'No Username Set');
  const bio = sanitizePlayerBio(row.bio || '');
  const avatarUrl = sanitizeAvatarUrl(row.avatar_url || null);

  const rawChassis = typeof row.showcase_chassis === 'string' ? row.showcase_chassis.trim() : 'basic';
  const showcaseChassis = (CONFIG.CHASSIS && Object.prototype.hasOwnProperty.call(CONFIG.CHASSIS, rawChassis))
    ? rawChassis
    : 'basic';

  const rawActiveColor = (typeof row.active_color === 'string' && row.active_color.trim())
    ? row.active_color.trim()
    : 'default';
  const activeColor = (
    rawActiveColor === 'custom' ||
    (CONFIG.COLOR_THEMES && Object.prototype.hasOwnProperty.call(CONFIG.COLOR_THEMES, rawActiveColor))
  )
    ? rawActiveColor
    : 'default';
  const customColorInput = getCustomColorInput({
    customColor: row.custom_color,
    customColorConfig: row.custom_color_config
  });
  const { fillColor, strokeColor } = resolveThemeFillAndStroke(
    activeColor,
    customColorInput,
    '#00b2e1',
    '#0083a8'
  );

  const rawStats = (row.stats && typeof row.stats === 'object') ? row.stats : {};
  const accountLevel = Math.max(1, Math.min(999, Math.floor(Number(row.account_level ?? rawStats.accountLevel ?? 1) || 1)));
  const stats = {
    accountLevel,
    highScore: Math.max(0, Math.floor(Number(rawStats.highScore) || 0)),
    maxWave: Math.max(1, Math.floor(Number(rawStats.maxWave) || 1)),
    enemiesDestroyed: Math.max(0, Math.floor(Number(rawStats.enemiesDestroyed) || 0)),
    bossesKilled: Math.max(0, Math.floor(Number(rawStats.bossesKilled) || 0)),
    shapesDestroyed: Math.max(0, Math.floor(Number(rawStats.shapesDestroyed) || 0)),
    totalPlayTimeSec: Math.max(0, Math.floor(Number(rawStats.totalPlayTimeSec) || 0)),
    unlockedChassisCount: Math.max(1, Math.floor(Number(rawStats.unlockedChassisCount) || 1)),
    unlockedColorsCount: Math.max(1, Math.floor(Number(rawStats.unlockedColorsCount) || 1)),
    unlockedAchievementsCount: Math.max(0, Math.floor(Number(rawStats.unlockedAchievementsCount) || 0)),
    totalAchievementsCount: ACHIEVEMENTS_CONFIG.length
  };

  const rawRelation = typeof row.relation === 'string' ? row.relation.toLowerCase() : 'none';
  const relation = (rawRelation === 'friend' || rawRelation === 'incoming' || rawRelation === 'outgoing')
    ? rawRelation
    : 'none';

  return {
    userId,
    friendshipId: isValidUuid(row.friendship_id) ? row.friendship_id.trim() : null,
    relation,
    createdAt: row.created_at ? String(row.created_at) : null,
    accountId: displayId,
    accountLevel,
    username,
    hasCustomUsername: Boolean(rawUsername),
    bio,
    avatarUrl,
    showcaseChassis,
    activeColor,
    customColorConfig: (customColorInput && typeof customColorInput === 'object') ? customColorInput : null,
    fillColor,
    strokeColor: strokeColor || computeStrokeColor(fillColor),
    isGuest: false,
    stats
  };
}

export class FriendsService {
  constructor(storage) {
    this.storage = storage;
    this.realtimeChannel = null;
    this._realtimeUserId = null;
  }

  _requireAuthClient() {
    const user = this.storage?.currentUser;
    if (!user || !isValidUuid(user.id)) {
      return { error: 'Sign in to use Friends.', needsAuth: true, client: null, user: null };
    }
    const client = getSupabase();
    if (!client) {
      return { error: 'Cloud service unavailable.', needsAuth: false, client: null, user };
    }
    return { error: null, needsAuth: false, client, user };
  }

  async getOverview() {
    const auth = this._requireAuthClient();
    if (!auth.client) {
      return {
        ok: false,
        needsAuth: auth.needsAuth,
        setupRequired: false,
        error: auth.error,
        friends: [],
        incoming: [],
        outgoing: []
      };
    }

    try {
      const { data, error } = await auth.client.rpc('get_friends_overview');
      if (error) {
        return {
          ok: false,
          needsAuth: false,
          setupRequired: isRpcMissingError(error),
          error: isRpcMissingError(error)
            ? 'Friends database setup is not installed yet.'
            : (error.message || 'Could not load friends list.'),
          friends: [],
          incoming: [],
          outgoing: []
        };
      }

      const rows = Array.isArray(data) ? data : [];
      const friends = [];
      const incoming = [];
      const outgoing = [];

      for (let i = 0; i < rows.length; i++) {
        const card = normalizeRemotePlayerCard(rows[i]);
        if (!card) continue;
        if (card.relation === 'friend') friends.push(card);
        else if (card.relation === 'incoming') incoming.push(card);
        else if (card.relation === 'outgoing') outgoing.push(card);
      }

      return {
        ok: true,
        needsAuth: false,
        setupRequired: false,
        error: null,
        friends,
        incoming,
        outgoing
      };
    } catch (err) {
      return {
        ok: false,
        needsAuth: false,
        setupRequired: false,
        error: err?.message || 'Network error while loading friends.',
        friends: [],
        incoming: [],
        outgoing: []
      };
    }
  }

  async searchPlayers(rawQuery) {
    const auth = this._requireAuthClient();
    if (!auth.client) {
      return { ok: false, needsAuth: auth.needsAuth, setupRequired: false, error: auth.error, results: [] };
    }

    const cleaned = sanitizeSearchQuery(rawQuery);
    if (!cleaned) {
      return { ok: true, needsAuth: false, setupRequired: false, error: null, results: [] };
    }

    try {
      const { data, error } = await auth.client.rpc('search_players', {
        search_query: cleaned
      });
      if (error) {
        return {
          ok: false,
          needsAuth: false,
          setupRequired: isRpcMissingError(error),
          error: isRpcMissingError(error)
            ? 'Friends database setup is not installed yet.'
            : (error.message || 'Could not search players.'),
          results: []
        };
      }
      const rows = Array.isArray(data) ? data : [];
      const results = [];
      for (let i = 0; i < rows.length; i++) {
        const card = normalizeRemotePlayerCard(rows[i]);
        if (card) results.push(card);
      }
      return { ok: true, needsAuth: false, setupRequired: false, error: null, results };
    } catch (err) {
      return {
        ok: false,
        needsAuth: false,
        setupRequired: false,
        error: err?.message || 'Network error while searching players.',
        results: []
      };
    }
  }

  async sendRequest(targetUserId) {
    const auth = this._requireAuthClient();
    if (!auth.client) {
      return { ok: false, needsAuth: auth.needsAuth, error: auth.error };
    }
    if (!isValidUuid(targetUserId)) {
      return { ok: false, error: 'Invalid player ID.' };
    }
    if (targetUserId.trim().toLowerCase() === auth.user.id.toLowerCase()) {
      return { ok: false, error: 'You cannot add yourself.' };
    }

    try {
      const { data, error } = await auth.client.rpc('send_friend_request', {
        target_user_id: targetUserId.trim()
      });
      if (error) {
        return {
          ok: false,
          setupRequired: isRpcMissingError(error),
          error: isRpcMissingError(error)
            ? 'Friends database setup is not installed yet.'
            : (error.message || 'Could not send friend request.')
        };
      }
      return {
        ok: true,
        status: data?.status || 'pending',
        friendshipId: isValidUuid(data?.friendship_id) ? data.friendship_id : null
      };
    } catch (err) {
      return { ok: false, error: err?.message || 'Network error while sending request.' };
    }
  }

  async respondRequest(friendshipId, action) {
    const auth = this._requireAuthClient();
    if (!auth.client) {
      return { ok: false, needsAuth: auth.needsAuth, error: auth.error };
    }
    if (!isValidUuid(friendshipId)) {
      return { ok: false, error: 'Invalid friend request.' };
    }
    const safeAction = (action === 'accept' || action === 'decline' || action === 'cancel') ? action : null;
    if (!safeAction) {
      return { ok: false, error: 'Invalid action.' };
    }

    try {
      const { data, error } = await auth.client.rpc('respond_friend_request', {
        p_friendship_id: friendshipId.trim(),
        p_action: safeAction
      });
      if (error) {
        return {
          ok: false,
          setupRequired: isRpcMissingError(error),
          error: isRpcMissingError(error)
            ? 'Friends database setup is not installed yet.'
            : (error.message || 'Could not update friend request.')
        };
      }
      return { ok: data?.ok !== false, status: data?.status || safeAction };
    } catch (err) {
      return { ok: false, error: err?.message || 'Network error while updating request.' };
    }
  }

  async removeFriend(targetUserId) {
    const auth = this._requireAuthClient();
    if (!auth.client) {
      return { ok: false, needsAuth: auth.needsAuth, error: auth.error };
    }
    if (!isValidUuid(targetUserId)) {
      return { ok: false, error: 'Invalid player ID.' };
    }

    try {
      const { data, error } = await auth.client.rpc('remove_friend', {
        p_target_user_id: targetUserId.trim()
      });
      if (error) {
        return {
          ok: false,
          setupRequired: isRpcMissingError(error),
          error: isRpcMissingError(error)
            ? 'Friends database setup is not installed yet.'
            : (error.message || 'Could not remove friend.')
        };
      }
      return { ok: data?.ok !== false };
    } catch (err) {
      return { ok: false, error: err?.message || 'Network error while removing friend.' };
    }
  }

  startRealtime(onChanged) {
    const user = this.storage?.currentUser;
    const client = getSupabase();
    if (!user || !isValidUuid(user.id) || !client || typeof client.channel !== 'function') {
      this.stopRealtime();
      return;
    }
    if (this.realtimeChannel && this._realtimeUserId === user.id) {
      return;
    }
    this.stopRealtime();
    this._realtimeUserId = user.id;

    try {
      const channel = client
        .channel(`friendships:${user.id}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'friendships',
            filter: `addressee_id=eq.${user.id}`
          },
          () => {
            if (typeof onChanged === 'function') onChanged();
          }
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'friendships',
            filter: `requester_id=eq.${user.id}`
          },
          () => {
            if (typeof onChanged === 'function') onChanged();
          }
        )
        .subscribe();

      this.realtimeChannel = channel;
    } catch (_) {
      this.realtimeChannel = null;
      this._realtimeUserId = null;
    }
  }

  stopRealtime() {
    const client = getSupabase();
    if (this.realtimeChannel) {
      try {
        if (client && typeof client.removeChannel === 'function') {
          client.removeChannel(this.realtimeChannel);
        } else if (typeof this.realtimeChannel.unsubscribe === 'function') {
          this.realtimeChannel.unsubscribe();
        }
      } catch (_) {}
      this.realtimeChannel = null;
    }
    this._realtimeUserId = null;
  }
}
