import crypto from 'crypto';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';
import { WebSocketServer } from 'ws';
import { RoomManager } from './server/roomManager.js';
import { createSupabaseAdminRouter } from './server/supabaseAdmin.js';
import { ensureClientBundle, getClientBundlePaths } from './build.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = process.env.PORT || 3000;

const app = express();
app.set('trust proxy', 1);

const OAUTH_RELAY_TTL_MS = 3 * 60 * 1000;
const OAUTH_RELAY_MAX_ENTRIES = 200;
const OAUTH_TOKEN_RE = /^[A-Za-z0-9_-]{32,64}$/;
const ALLOWED_OAUTH_PARAMS = new Set([
  'access_token',
  'refresh_token',
  'code',
  'error',
  'error_code',
  'error_description',
  'expires_in',
  'expires_at',
  'provider_token',
  'provider_refresh_token',
  'token_type',
  'type'
]);
const oauthRelays = new Map();

function pruneOAuthRelays(now = Date.now()) {
  for (const [id, entry] of oauthRelays.entries()) {
    if (!entry || entry.expiresAt <= now) {
      oauthRelays.delete(id);
    }
  }
  while (oauthRelays.size >= OAUTH_RELAY_MAX_ENTRIES) {
    const oldestKey = oauthRelays.keys().next().value;
    if (!oldestKey) break;
    oauthRelays.delete(oldestKey);
  }
}

function normalizeHost(rawHost) {
  return String(rawHost || '').split(',')[0].trim().toLowerCase().replace(/:(443|80)$/, '');
}

function isSameOriginRequest(req) {
  const hostHeader = normalizeHost(req.headers['x-forwarded-host'] || req.headers.host);
  if (!hostHeader) return false;

  const origin = req.headers.origin;
  if (typeof origin === 'string' && origin.trim()) {
    try {
      const parsed = new URL(origin.trim());
      return normalizeHost(parsed.host) === hostHeader;
    } catch {
      return false;
    }
  }

  const referer = req.headers.referer;
  if (typeof referer === 'string' && referer.trim()) {
    try {
      const parsed = new URL(referer.trim());
      return normalizeHost(parsed.host) === hostHeader;
    } catch {
      return false;
    }
  }

  return false;
}

function sanitizeOAuthParamString(raw, prefixChar) {
  if (typeof raw !== 'string' || !raw || raw.length > 4096) return '';
  const stripped = raw.startsWith(prefixChar) ? raw.slice(1) : raw;
  const input = new URLSearchParams(stripped);
  const filtered = new URLSearchParams();
  for (const [key, value] of input.entries()) {
    if (ALLOWED_OAUTH_PARAMS.has(key) && value.length <= 3500) {
      filtered.set(key, value);
    }
  }
  const serialized = filtered.toString();
  return serialized ? `${prefixChar}${serialized}` : '';
}

function timingSafeTokenEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

app.use((req, res, next) => {
  if (!req.path.startsWith('/api/oauth/relay') && !req.path.startsWith('/api/admin/')) {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type');
  }
  next();
});

app.use('/api/admin/supabase', createSupabaseAdminRouter({ isSameOriginRequest }));

app.get('/health', (req, res) => {
  res.status(200).json({ ok: true });
});

app.post('/api/oauth/relay/init', express.json({ limit: '4kb' }), (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!isSameOriginRequest(req)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const now = Date.now();
  pruneOAuthRelays(now);
  const relayId = crypto.randomBytes(24).toString('base64url');
  const pollSecret = crypto.randomBytes(32).toString('base64url');
  oauthRelays.set(relayId, {
    pollSecret,
    completed: false,
    hash: '',
    search: '',
    expiresAt: now + OAUTH_RELAY_TTL_MS
  });
  res.status(200).json({ relayId, pollSecret, expiresInMs: OAUTH_RELAY_TTL_MS });
});

app.post('/api/oauth/relay/complete', express.json({ limit: '16kb' }), (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!isSameOriginRequest(req)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const relayId = typeof req.body?.relayId === 'string' ? req.body.relayId.trim() : '';
  if (!OAUTH_TOKEN_RE.test(relayId)) {
    res.status(400).json({ error: 'Invalid relay token' });
    return;
  }
  const now = Date.now();
  const entry = oauthRelays.get(relayId);
  if (!entry || entry.expiresAt <= now) {
    oauthRelays.delete(relayId);
    res.status(404).json({ error: 'Relay session expired or unknown' });
    return;
  }
  if (entry.completed) {
    res.status(200).json({ ok: true, alreadyCompleted: true });
    return;
  }

  const safeHash = sanitizeOAuthParamString(req.body?.hash, '#');
  const safeSearch = sanitizeOAuthParamString(req.body?.search, '?');
  if (!safeHash && !safeSearch) {
    res.status(400).json({ error: 'No OAuth callback parameters provided' });
    return;
  }

  entry.hash = safeHash;
  entry.search = safeSearch;
  entry.completed = true;
  entry.expiresAt = Math.min(entry.expiresAt, now + 60 * 1000);
  res.status(200).json({ ok: true });
});

app.post('/api/oauth/relay/claim', express.json({ limit: '4kb' }), (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!isSameOriginRequest(req)) {
    res.status(403).json({ error: 'Forbidden origin' });
    return;
  }
  const relayId = typeof req.body?.relayId === 'string' ? req.body.relayId.trim() : '';
  const pollSecret = typeof req.body?.pollSecret === 'string' ? req.body.pollSecret.trim() : '';
  if (!OAUTH_TOKEN_RE.test(relayId) || !OAUTH_TOKEN_RE.test(pollSecret)) {
    res.status(400).json({ error: 'Invalid relay credentials' });
    return;
  }

  const now = Date.now();
  const entry = oauthRelays.get(relayId);
  if (!entry || entry.expiresAt <= now) {
    oauthRelays.delete(relayId);
    res.status(404).json({ status: 'expired' });
    return;
  }
  if (!timingSafeTokenEqual(entry.pollSecret, pollSecret)) {
    res.status(403).json({ error: 'Invalid relay secret' });
    return;
  }
  if (!entry.completed) {
    res.status(200).json({ status: 'pending' });
    return;
  }

  const { hash, search } = entry;
  oauthRelays.delete(relayId);
  res.status(200).json({ status: 'ready', hash, search });
});

app.get(['/auth/callback', '/auth/callback/', '/auth/callback.html', '/callback.html'], (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  const sourceCallbackPath = path.join(__dirname, 'auth', 'callback.html');
  if (fs.existsSync(sourceCallbackPath)) {
    res.sendFile(sourceCallbackPath);
    return;
  }
  const builtCallbackPath = path.join(__dirname, 'public', 'auth', 'callback.html');
  if (fs.existsSync(builtCallbackPath)) {
    res.sendFile(builtCallbackPath);
    return;
  }
  res.status(404).send('<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" /><title>Callback Unavailable</title></head><body><p>Authentication callback page not found. <a href="/">Return to Falo.io</a></p></body></html>');
});

// Serve uploaded AI Studio media assets stored in public/assets/aistudio
const aistudioAssetsDir = path.join(__dirname, 'public', 'assets', 'aistudio');
if (fs.existsSync(aistudioAssetsDir)) {
  app.use('/assets/aistudio', express.static(aistudioAssetsDir, {
    maxAge: '1h'
  }));
}

// Serve large core static assets Brotli/gzip-compressed with ETag revalidation and warm cache
const compressedAssetCache = new Map();
function compressAssetBuffer(rawBuf, encoding, cb) {
  if (encoding === 'br') {
    zlib.brotliCompress(rawBuf, {
      params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 }
    }, cb);
    return;
  }
  zlib.gzip(rawBuf, { level: 6 }, cb);
}

function resolveStaticFilePath(relOrAbsPath) {
  return path.isAbsolute(relOrAbsPath) ? relOrAbsPath : path.join(__dirname, relOrAbsPath);
}

function prewarmCompressedAsset(relFilePath) {
  const absPath = resolveStaticFilePath(relFilePath);
  fs.stat(absPath, (err, stat) => {
    if (err || !stat.isFile()) return;
    fs.readFile(absPath, (readErr, rawBuf) => {
      if (readErr) return;
      for (const enc of ['br', 'gzip']) {
        const cacheKey = `${absPath}:${stat.size}:${stat.mtimeMs}:${enc}`;
        if (compressedAssetCache.has(cacheKey)) continue;
        compressAssetBuffer(rawBuf, enc, (compErr, compBuf) => {
          if (compErr) return;
          for (const k of compressedAssetCache.keys()) {
            if (k.startsWith(absPath + ':') && k.endsWith(':' + enc)) {
              compressedAssetCache.delete(k);
            }
          }
          compressedAssetCache.set(cacheKey, compBuf);
        });
      }
    });
  });
}

function registerCompressedStaticAsset(routePaths, relFilePath, contentType) {
  const paths = Array.isArray(routePaths) ? routePaths : [routePaths];
  app.get(paths, (req, res, next) => {
    const absPath = resolveStaticFilePath(relFilePath);
    fs.stat(absPath, (err, stat) => {
      if (err || !stat.isFile()) return next();
      const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      res.setHeader('ETag', etag);
      res.setHeader('Vary', 'Accept-Encoding');

      if (req.headers['if-none-match'] === etag) {
        res.status(304).end();
        return;
      }

      const acceptEnc = String(req.headers['accept-encoding'] || '');
      const encoding = /\bbr\b/i.test(acceptEnc)
        ? 'br'
        : (/\bgzip\b/i.test(acceptEnc) ? 'gzip' : '');
      if (!encoding) {
        res.sendFile(absPath);
        return;
      }

      const cacheKey = `${absPath}:${stat.size}:${stat.mtimeMs}:${encoding}`;
      const cached = compressedAssetCache.get(cacheKey);
      if (cached) {
        res.setHeader('Content-Encoding', encoding);
        res.setHeader('Content-Length', String(cached.length));
        res.status(200).end(req.method === 'HEAD' ? undefined : cached);
        return;
      }

      fs.readFile(absPath, (readErr, rawBuf) => {
        if (readErr) return next();
        compressAssetBuffer(rawBuf, encoding, (compErr, compBuf) => {
          if (compErr) {
            res.sendFile(absPath);
            return;
          }
          for (const k of compressedAssetCache.keys()) {
            if (k.startsWith(absPath + ':') && k.endsWith(':' + encoding)) {
              compressedAssetCache.delete(k);
            }
          }
          compressedAssetCache.set(cacheKey, compBuf);
          res.setHeader('Content-Encoding', encoding);
          res.setHeader('Content-Length', String(compBuf.length));
          res.status(200).end(req.method === 'HEAD' ? undefined : compBuf);
        });
      });
    });
  });
}
const { bundleFile: BUNDLE_FILE, chunksDir: CHUNKS_DIR } = getClientBundlePaths();
registerCompressedStaticAsset(['/', '/index.html'], 'index.html', 'text/html; charset=UTF-8');
registerCompressedStaticAsset('/assets/app.bundle.js', BUNDLE_FILE, 'application/javascript; charset=UTF-8');
registerCompressedStaticAsset('/assets/style.css', path.join('assets', 'style.css'), 'text/css; charset=UTF-8');

const SAFE_CHUNK_NAME_RE = /^[A-Za-z0-9_.-]+\.js$/;
app.get('/assets/chunks/:file', (req, res, next) => {
  const fileName = String(req.params.file || '');
  if (!SAFE_CHUNK_NAME_RE.test(fileName)) {
    res.status(403).end();
    return;
  }
  const absPath = path.join(CHUNKS_DIR, fileName);
  fs.stat(absPath, (err, stat) => {
    if (err || !stat.isFile()) return next();
    const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
    res.setHeader('Content-Type', 'application/javascript; charset=UTF-8');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.setHeader('ETag', etag);
    res.setHeader('Vary', 'Accept-Encoding');

    if (req.headers['if-none-match'] === etag) {
      res.status(304).end();
      return;
    }

    const acceptEnc = String(req.headers['accept-encoding'] || '');
    const encoding = /\bbr\b/i.test(acceptEnc)
      ? 'br'
      : (/\bgzip\b/i.test(acceptEnc) ? 'gzip' : '');
    if (!encoding) {
      res.sendFile(absPath);
      return;
    }

    const cacheKey = `${absPath}:${stat.size}:${stat.mtimeMs}:${encoding}`;
    const cached = compressedAssetCache.get(cacheKey);
    if (cached) {
      res.setHeader('Content-Encoding', encoding);
      res.setHeader('Content-Length', String(cached.length));
      res.status(200).end(req.method === 'HEAD' ? undefined : cached);
      return;
    }

    fs.readFile(absPath, (readErr, rawBuf) => {
      if (readErr) return next();
      compressAssetBuffer(rawBuf, encoding, (compErr, compBuf) => {
        if (compErr) {
          res.sendFile(absPath);
          return;
        }
        compressedAssetCache.set(cacheKey, compBuf);
        res.setHeader('Content-Encoding', encoding);
        res.setHeader('Content-Length', String(compBuf.length));
        res.status(200).end(req.method === 'HEAD' ? undefined : compBuf);
      });
    });
  });
});

// Block direct browser access to raw source code, server code, configs, source maps, and dotfiles
const BLOCKED_STATIC_PREFIXES = ['/src/', '/server/', '/dist/', '/public/', '/node_modules/'];
const BLOCKED_STATIC_EXACT = new Set([
  '/src',
  '/server',
  '/dist',
  '/public',
  '/node_modules',
  '/build.js',
  '/server.js',
  '/package.json',
  '/package-lock.json',
  '/metadata.json',
  '/.env',
  '/.env.example'
]);
app.use((req, res, next) => {
  const rawPath = String(req.path || '');
  let decodedPath = rawPath;
  try {
    decodedPath = decodeURIComponent(rawPath);
  } catch {
    res.status(400).end();
    return;
  }
  const normalized = decodedPath.replace(/\\/g, '/').toLowerCase();
  const isDotfile = normalized.split('/').some((seg) => seg.startsWith('.') && seg.length > 1);
  if (
    isDotfile ||
    normalized.endsWith('.map') ||
    BLOCKED_STATIC_EXACT.has(normalized) ||
    BLOCKED_STATIC_PREFIXES.some((prefix) => normalized.startsWith(prefix))
  ) {
    res.status(403).end();
    return;
  }
  next();
});

// Serve static assets from project root with ETag revalidation (avoids redundant 200 transfers while always serving updates)
app.use(express.static(__dirname, {
  index: 'index.html',
  maxAge: '1h',
  setHeaders: (res, filePath) => {
    if (/\.(html|js|mjs|css)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
    }
  }
}));

// Fallback to index.html for client routing
app.use((req, res) => {
  res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
  res.sendFile(path.join(__dirname, 'index.html'));
});

try {
  await ensureClientBundle();
} catch (err) {
  console.warn('[BUILD] Client bundle check failed, continuing with fallback:', err?.message || err);
}
prewarmCompressedAsset('index.html');
prewarmCompressedAsset(path.join('assets', 'style.css'));
prewarmCompressedAsset(BUNDLE_FILE);
try {
  if (fs.existsSync(CHUNKS_DIR)) {
    for (const fileName of fs.readdirSync(CHUNKS_DIR)) {
      if (SAFE_CHUNK_NAME_RE.test(fileName)) {
        prewarmCompressedAsset(path.join(CHUNKS_DIR, fileName));
      }
    }
  }
} catch (_) {}

const server = http.createServer(app);
const wss = new WebSocketServer({
  server,
  path: '/ws',
  perMessageDeflate: {
    zlibDeflateOptions: {
      chunkSize: 4096,
      memLevel: 7,
      level: 1
    },
    zlibInflateOptions: {
      chunkSize: 4096
    },
    clientNoContextTakeover: true,
    serverNoContextTakeover: true,
    serverMaxWindowBits: 10,
    concurrencyLimit: 10,
    threshold: 256
  }
});
const roomManager = new RoomManager(wss);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Falo.io server listening on http://0.0.0.0:${PORT}`);
});

export { app, server, wss, roomManager };

