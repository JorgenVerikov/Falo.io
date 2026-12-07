import fs from 'fs';
import path from 'path';

const OAUTH_CALLBACK_HTML = `<!DOCTYPE html>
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
</html>`;

function copyStatic(targetDirName) {
  const targetDir = path.resolve(targetDirName);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  fs.cpSync('index.html', path.join(targetDir, 'index.html'));
  fs.cpSync('assets', path.join(targetDir, 'assets'), { recursive: true });
  fs.cpSync('src', path.join(targetDir, 'src'), { recursive: true });

  const aiStudioAssets = path.join('public', 'assets', 'aistudio');
  if (targetDirName !== 'public' && fs.existsSync(aiStudioAssets)) {
    fs.cpSync(aiStudioAssets, path.join(targetDir, 'assets', 'aistudio'), { recursive: true });
  }

  const authDir = path.join(targetDir, 'auth');
  fs.mkdirSync(authDir, { recursive: true });
  fs.writeFileSync(path.join(authDir, 'callback.html'), OAUTH_CALLBACK_HTML, 'utf8');
}

copyStatic('dist');
copyStatic('public');

console.log('Build complete: static files copied to dist/ and public/');
