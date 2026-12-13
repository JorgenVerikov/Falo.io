import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer } from 'ws';
import { RoomManager } from './server/roomManager.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = process.env.PORT || 3000;

const app = express();

app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  next();
});

app.get('/health', (req, res) => {
  res.status(200).json({ ok: true });
});

app.get(['/auth/callback', '/auth/callback/', '/auth/callback.html'], (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  const builtCallbackPath = path.join(__dirname, 'public', 'auth', 'callback.html');
  if (fs.existsSync(builtCallbackPath)) {
    res.sendFile(builtCallbackPath);
    return;
  }
  res.send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><title>Completing Sign-In...</title></head>
<body style="margin:0;background:#181b21;color:#e2e8f0;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;">
<p>Completing sign-in...</p>
<script>
(function() {
  var hash = window.location.hash || '';
  var search = window.location.search || '';
  var payload = { type: 'SUPABASE_OAUTH_CALLBACK', hash: hash, search: search, ts: Date.now() };
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      var bc = new BroadcastChannel('falo_oauth_callback');
      bc.postMessage(payload);
      bc.close();
    }
  } catch (_) {}
  try { localStorage.setItem('falo_oauth_callback_payload', JSON.stringify(payload)); } catch (_) {}
  if (window.opener && !window.opener.closed) {
    try { window.opener.postMessage(payload, window.location.origin); } catch (_) {}
    try { window.opener.postMessage(payload, '*'); } catch (_) {}
    setTimeout(function() { try { window.close(); } catch (_) {} }, 80);
  } else {
    window.location.replace('/' + search + hash);
  }
})();
</script>
</body>
</html>`);
});

// Serve uploaded AI Studio media assets stored in public/assets/aistudio
const aistudioAssetsDir = path.join(__dirname, 'public', 'assets', 'aistudio');
if (fs.existsSync(aistudioAssetsDir)) {
  app.use('/assets/aistudio', express.static(aistudioAssetsDir, {
    maxAge: '1h'
  }));
}

// Serve static assets from project root
app.use(express.static(__dirname, {
  index: 'index.html',
  maxAge: '0',
  setHeaders: (res, filePath) => {
    if (/\.(html|js|mjs|css)$/i.test(filePath)) {
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
    }
  }
}));

// Fallback to index.html for client routing
app.use((req, res) => {
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.sendFile(path.join(__dirname, 'index.html'));
});

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
const roomManager = new RoomManager(wss);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Falo.io server listening on http://0.0.0.0:${PORT}`);
});

export { app, server, wss, roomManager };

