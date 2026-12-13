import fs from 'fs';
import path from 'path';

const OAUTH_CALLBACK_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Completing Sign-In...</title>
  <style>
    body {
      margin: 0;
      background: #181b21;
      color: #e2e8f0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      padding: 24px;
      box-sizing: border-box;
      text-align: center;
    }
    .card {
      max-width: 380px;
      background: rgba(30, 35, 44, 0.92);
      border: 1px solid rgba(148, 163, 184, 0.22);
      border-radius: 10px;
      padding: 22px 24px;
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.35);
    }
    p { margin: 0; font-size: 15px; line-height: 1.5; }
    .sub { margin-top: 10px; font-size: 13px; color: #94a3b8; display: none; }
    .btn {
      display: none;
      margin-top: 16px;
      padding: 9px 16px;
      border-radius: 6px;
      background: #00b2e1;
      color: #0b1117;
      font-weight: 600;
      font-size: 13px;
      text-decoration: none;
      border: none;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="card">
    <p id="status">Completing sign-in...</p>
    <p id="sub" class="sub">You can close this window and return to the game.</p>
    <a id="return-link" class="btn" href="/">Return to Falo.io</a>
  </div>
  <script>
  (function() {
    var hash = window.location.hash || '';
    var search = window.location.search || '';
    var payload = {
      type: 'SUPABASE_OAUTH_CALLBACK',
      hash: hash,
      search: search,
      ts: Date.now()
    };

    var hasParams = Boolean(hash || search);
    var statusEl = document.getElementById('status');
    var subEl = document.getElementById('sub');
    var linkEl = document.getElementById('return-link');

    function showFallback(msg) {
      if (statusEl && msg) statusEl.textContent = msg;
      if (subEl) subEl.style.display = 'block';
      if (linkEl) linkEl.style.display = 'inline-block';
    }

    var relayed = false;
    if (hasParams) {
      try {
        if (typeof BroadcastChannel !== 'undefined') {
          var bc = new BroadcastChannel('falo_oauth_callback');
          bc.postMessage(payload);
          bc.close();
          relayed = true;
        }
      } catch (_) {}

      try {
        localStorage.setItem('falo_oauth_callback_payload', JSON.stringify(payload));
        relayed = true;
      } catch (_) {}
    }

    if (window.opener && !window.opener.closed) {
      try {
        window.opener.postMessage(payload, window.location.origin);
      } catch (_) {}
      try {
        window.opener.postMessage(payload, '*');
        relayed = true;
      } catch (_) {}

      setTimeout(function() {
        try { window.close(); } catch (_) {}
        setTimeout(function() {
          showFallback('Sign-in completed.');
        }, 450);
      }, 80);
      return;
    }

    if (hasParams) {
      if (relayed && window.name === 'supabase_google_oauth') {
        setTimeout(function() {
          try { window.close(); } catch (_) {}
          setTimeout(function() {
            showFallback('Sign-in completed.');
          }, 450);
        }, 80);
      } else {
        window.location.replace('/' + search + hash);
      }
    } else {
      showFallback('Ready to return to the game.');
    }
  })();
  </script>
</body>
</html>`;

function copyStatic(targetDirName) {
  const targetDir = path.resolve(targetDirName);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  fs.cpSync('index.html', path.join(targetDir, 'index.html'));
  fs.cpSync('assets', path.join(targetDir, 'assets'), { recursive: true });
  fs.cpSync('src', path.join(targetDir, 'src'), { recursive: true });

  const aistudioSrcDir = path.resolve('public', 'assets', 'aistudio');
  const aistudioDestDir = path.join(targetDir, 'assets', 'aistudio');
  if (fs.existsSync(aistudioSrcDir) && aistudioSrcDir !== aistudioDestDir) {
    fs.cpSync(aistudioSrcDir, aistudioDestDir, { recursive: true });
  }

  const authDir = path.join(targetDir, 'auth');
  fs.mkdirSync(authDir, { recursive: true });
  fs.writeFileSync(path.join(authDir, 'callback.html'), OAUTH_CALLBACK_HTML, 'utf8');
}

copyStatic('dist');
copyStatic('public');

console.log('Build complete: static files copied to dist/ and public/');
