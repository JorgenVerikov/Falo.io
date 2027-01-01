const INTEGRITY_STORAGE_KEY = 'FALO_SAVE_INTEGRITY_V1';
const INTEGRITY_SALT = 'f4l0::31st::guard::v1';

let guardInstalled = false;

function hashString(input) {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + ((h2 << 6) | 0) + (h2 >>> 2);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  h1 ^= h1 >>> 16;
  h1 = Math.imul(h1, 0x7feb352d);
  h1 ^= h1 >>> 15;
  h2 ^= h2 >>> 13;
  h2 = Math.imul(h2, 0xc2b2ae35);
  h2 ^= h2 >>> 16;
  return `${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

export function computeSaveChecksum(storageKey, rawJson) {
  const keyPart = String(storageKey || '');
  const payload = String(rawJson || '');
  return hashString(`${INTEGRITY_SALT}|${keyPart}|${payload.length}|${payload}`);
}

function readIntegrityMap() {
  try {
    const raw = localStorage.getItem(INTEGRITY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
  } catch {
    return {};
  }
}

function writeIntegrityMap(map) {
  try {
    localStorage.setItem(INTEGRITY_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore quota or storage restriction errors
  }
}

export function signSavePayload(storageKey, rawJson) {
  if (typeof localStorage === 'undefined' || !storageKey || typeof rawJson !== 'string') return;
  const map = readIntegrityMap();
  map[storageKey] = computeSaveChecksum(storageKey, rawJson);
  writeIntegrityMap(map);
}

export function verifySavePayload(storageKey, rawJson) {
  if (typeof localStorage === 'undefined' || !storageKey || typeof rawJson !== 'string') {
    return 'unsigned';
  }
  const map = readIntegrityMap();
  const expected = map[storageKey];
  if (typeof expected !== 'string' || !expected) {
    return 'unsigned';
  }
  const actual = computeSaveChecksum(storageKey, rawJson);
  return actual === expected ? 'valid' : 'tampered';
}

function isBlockedDevToolsShortcut(e) {
  const key = String(e.key || '').toLowerCase();
  const code = String(e.code || '');

  // F12
  if (key === 'f12' || code === 'F12') return true;

  const hasCtrlOrMeta = Boolean(e.ctrlKey || e.metaKey);
  if (!hasCtrlOrMeta) return false;

  // Ctrl+Shift+I / J / C / K (Windows/Linux)
  if (e.ctrlKey && e.shiftKey && (key === 'i' || key === 'j' || key === 'c' || key === 'k')) {
    return true;
  }
  // Cmd+Option+I / J / C / K (macOS)
  if (e.metaKey && e.altKey && (key === 'i' || key === 'j' || key === 'c' || key === 'k')) {
    return true;
  }
  // View Source (Ctrl+U / Cmd+U)
  if (!e.shiftKey && !e.altKey && key === 'u') {
    return true;
  }

  return false;
}

export function installDevToolsGuard() {
  if (guardInstalled || typeof window === 'undefined') return;
  guardInstalled = true;

  window.addEventListener('keydown', (e) => {
    if (isBlockedDevToolsShortcut(e)) {
      e.preventDefault();
      e.stopPropagation();
      if (typeof e.stopImmediatePropagation === 'function') {
        e.stopImmediatePropagation();
      }
      return false;
    }
    return undefined;
  }, { capture: true });

  window.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  }, { capture: true });

  try {
    if (typeof console !== 'undefined' && typeof console.log === 'function') {
      console.log(
        '%cSTOP',
        'color:#ef4444;font-size:28px;font-weight:900;'
      );
      console.log(
        '%cModifying game memory or save data through the browser console can corrupt your save or void progress.',
        'color:#94a3b8;font-size:13px;font-weight:600;'
      );
    }
  } catch {
    // Ignore console restrictions
  }
}
