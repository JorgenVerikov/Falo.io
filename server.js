import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer } from 'ws';
import { RoomManager } from './server/roomManager.js';
import { ensureClientBundle } from './build.js';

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

const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/ws' });
const roomManager = new RoomManager(wss);

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Falo.io server listening on http://0.0.0.0:${PORT}`);
});

export { app, server, wss, roomManager };

