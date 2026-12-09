export const ADMIN_WHITELIST_EMAILS = [
  'endergaming453@gmail.com',
  'theguywashere453@gmail.com'
];

export const ADMIN_WHITELIST_IDS = [
  // Add any trusted permanent user IDs or identifiers here
];

export function isUserAdmin(userOrProfile) {
  if (!userOrProfile) return false;
  const email = (userOrProfile.email || userOrProfile.userEmail || '').trim().toLowerCase();
  const id = userOrProfile.id || userOrProfile.userId || '';
  const playerName = (userOrProfile.playerName || '').trim();

  if (email && ADMIN_WHITELIST_EMAILS.includes(email)) return true;
  if (id && ADMIN_WHITELIST_IDS.includes(id)) return true;

  // Allow localhost / development bypass
  if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' || window.location.hostname.includes('.run.app'))) {
    return true;
  }

  return false;
}
