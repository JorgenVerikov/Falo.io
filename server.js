import express from 'express';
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

app.get(['/auth/callback', '/auth/callback/'], (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(`<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><title>Completing Sign-In...</title></head>
<body style="margin:0;background:#181b21;color:#e2e8f0;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;">
<p>Completing sign-in...</p>
<script>
(function() {
  var payload = {
    type: 'SUPABASE_OAUTH_CALLBACK',
    hash: window.location.hash || '',
    search: window.location.search || ''
  };
  if (window.opener) {
    try {
      window.opener.postMessage(payload, window.location.origin);
    } catch (e) {
      try { window.opener.postMessage(payload, '*'); } catch (_) {}
    }
    window.close();
  } else {
    window.location.replace('/' + (window.location.search || '') + (window.location.hash || ''));
  }
})();
</script>
</body>
</html>`);
});

// Serve uploaded AI Studio assets from public/assets/aistudio
app.use('/assets/aistudio', express.static(path.join(__dirname, 'public', 'assets', 'aistudio'), {
  maxAge: '0'
}));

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

