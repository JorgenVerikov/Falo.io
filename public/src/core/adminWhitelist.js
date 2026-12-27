export const OWNER_EMAIL = 'endergaming453@gmail.com';
export const OWNER_ACCOUNT_ID = '00000001';
export const OWNER_HANDLE = '@Jorgen';

export const ADMIN_WHITELIST_EMAILS = [
  OWNER_EMAIL
];

export const ADMIN_WHITELIST_IDS = [
  OWNER_ACCOUNT_ID
];

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let verifiedAdminGrant = {
  userId: null,
  isAdmin: false,
  isOwner: false,
  checked: false
};

export function normalizeAccountIdString(value) {
  if (value === null || value === undefined || value === '') return null;
  const raw = String(value).trim().replace(/^#/, '');
  if (!/^\d{1,12}$/.test(raw)) return null;
  const num = Number(raw);
  if (!Number.isSafeInteger(num) || num <= 0) return null;
  return String(num).padStart(8, '0');
}

export function parseAdminIdentifier(raw) {
  const trimmed = String(raw || '').trim();
  if (!trimmed || trimmed.length > 254) return null;

  if (EMAIL_RE.test(trimmed)) {
    const email = trimmed.toLowerCase();
    return {
      targetType: 'email',
      targetValue: email,
      displayLabel: email
    };
  }

  if (UUID_RE.test(trimmed)) {
    const uuid = trimmed.toLowerCase();
    return {
      targetType: 'user_uuid',
      targetValue: uuid,
      displayLabel: uuid
    };
  }

  const normalizedId = normalizeAccountIdString(trimmed);
  if (normalizedId) {
    return {
      targetType: 'account_id',
      targetValue: normalizedId,
      displayLabel: `#${normalizedId}`
    };
  }

  return null;
}

export function setVerifiedAdminGrant(userId, { isAdmin = false, isOwner = false } = {}) {
  const cleanId = typeof userId === 'string' && userId.trim() ? userId.trim().toLowerCase() : null;
  verifiedAdminGrant = {
    userId: cleanId,
    isAdmin: Boolean(cleanId && (isAdmin || isOwner)),
    isOwner: Boolean(cleanId && isOwner),
    checked: Boolean(cleanId)
  };
}

export function clearVerifiedAdminGrant() {
  verifiedAdminGrant = {
    userId: null,
    isAdmin: false,
    isOwner: false,
    checked: false
  };
}

export function getVerifiedAdminGrant() {
  return { ...verifiedAdminGrant };
}

export function isOwnerAccount(userOrProfile, explicitAccountId = null) {
  if (!userOrProfile || typeof userOrProfile !== 'object') return false;

  const userId = String(userOrProfile.id || userOrProfile.userId || '').trim().toLowerCase();
  const email = String(userOrProfile.email || userOrProfile.userEmail || '').trim().toLowerCase();
  const displayId = normalizeAccountIdString(
    explicitAccountId ??
    userOrProfile.accountDisplayId ??
    userOrProfile.display_id ??
    userOrProfile.displayId ??
    userOrProfile.accountNumber ??
    userOrProfile.account_number
  );

  if (userId && verifiedAdminGrant.userId === userId && verifiedAdminGrant.isOwner) {
    return true;
  }
  if (email && email === OWNER_EMAIL) {
    return true;
  }
  if (displayId && displayId === OWNER_ACCOUNT_ID) {
    return true;
  }

  return false;
}

export function isUserAdmin(userOrProfile, explicitAccountId = null) {
  if (!userOrProfile || typeof userOrProfile !== 'object') return false;

  if (isOwnerAccount(userOrProfile, explicitAccountId)) {
    return true;
  }

  const userId = String(userOrProfile.id || userOrProfile.userId || '').trim().toLowerCase();
  const email = String(userOrProfile.email || userOrProfile.userEmail || '').trim().toLowerCase();
  const displayId = normalizeAccountIdString(
    explicitAccountId ??
    userOrProfile.accountDisplayId ??
    userOrProfile.display_id ??
    userOrProfile.displayId ??
    userOrProfile.accountNumber ??
    userOrProfile.account_number
  );

  if (userId && verifiedAdminGrant.userId === userId && verifiedAdminGrant.isAdmin) {
    return true;
  }
  if (email && ADMIN_WHITELIST_EMAILS.includes(email)) {
    return true;
  }
  if (displayId && ADMIN_WHITELIST_IDS.includes(displayId)) {
    return true;
  }
  if (userId && ADMIN_WHITELIST_IDS.includes(userId)) {
    return true;
  }

  return false;
}

export function isStorageUserOwner(storage) {
  if (!storage || !storage.currentUser) return false;
  return isOwnerAccount(storage.currentUser, storage._cloudVerifiedAccountDisplayId ?? null);
}

export function isStorageUserAdmin(storage) {
  if (!storage || !storage.currentUser) return false;
  return isUserAdmin(storage.currentUser, storage._cloudVerifiedAccountDisplayId ?? null);
}
