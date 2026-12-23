import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BUNDLE_OUT_FILE = path.join(__dirname, 'assets', 'app.bundle.js');
const SRC_DIR = path.join(__dirname, 'src');

function copyFileAtomic(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const tmp = `${dest}.${process.pid}.tmp`;
  fs.cpSync(src, tmp);
  fs.renameSync(tmp, dest);
}

function syncPublicCoreFiles() {
  const publicDir = path.resolve(__dirname, 'public');
  const publicAssetsDir = path.join(publicDir, 'assets');
  fs.mkdirSync(publicAssetsDir, { recursive: true });
  const pairs = [
    [path.join(__dirname, 'index.html'), path.join(publicDir, 'index.html')],
    [path.join(__dirname, 'assets', 'style.css'), path.join(publicAssetsDir, 'style.css')],
    [BUNDLE_OUT_FILE, path.join(publicAssetsDir, 'app.bundle.js')]
  ];
  for (const [src, dest] of pairs) {
    if (fs.existsSync(src)) {
      copyFileAtomic(src, dest);
    }
  }
}

export async function buildClientBundle() {
  const entryPoint = path.join(SRC_DIR, 'core', 'main.js');
  const tmpOut = `${BUNDLE_OUT_FILE}.${process.pid}.tmp`;
  try {
    await esbuild.build({
      entryPoints: [entryPoint],
      bundle: true,
      format: 'esm',
      platform: 'browser',
      target: ['es2020'],
      minify: true,
      sourcemap: false,
      outfile: tmpOut,
      logLevel: 'silent'
    });
    fs.renameSync(tmpOut, BUNDLE_OUT_FILE);
  } catch (err) {
    try { fs.rmSync(tmpOut, { force: true }); } catch (_) {}
    throw err;
  }
  return BUNDLE_OUT_FILE;
}

export async function ensureClientBundle() {
  const out = await buildClientBundle();
  try {
    syncPublicCoreFiles();
  } catch (err) {
    console.warn('[BUILD] Could not sync core files to public/:', err?.message || err);
  }
  return out;
}

function copyStatic(targetDirName) {
  const targetDir = path.resolve(__dirname, targetDirName);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  copyFileAtomic(path.join(__dirname, 'index.html'), path.join(targetDir, 'index.html'));
  const assetsSrc = path.join(__dirname, 'assets');
  const assetsDest = path.join(targetDir, 'assets');
  fs.cpSync(assetsSrc, assetsDest, {
    recursive: true,
    filter: (src) => {
      const base = path.basename(src);
      return base !== 'app.bundle.js' && base !== 'style.css' && !base.endsWith('.tmp');
    }
  });
  for (const file of ['app.bundle.js', 'style.css']) {
    const srcFile = path.join(assetsSrc, file);
    if (fs.existsSync(srcFile)) {
      copyFileAtomic(srcFile, path.join(assetsDest, file));
    }
  }
  fs.cpSync(SRC_DIR, path.join(targetDir, 'src'), { recursive: true });

  const aistudioSrcDir = path.join(__dirname, 'public', 'assets', 'aistudio');
  const aistudioDestDir = path.join(targetDir, 'assets', 'aistudio');
  if (fs.existsSync(aistudioSrcDir) && aistudioSrcDir !== aistudioDestDir) {
    fs.cpSync(aistudioSrcDir, aistudioDestDir, { recursive: true });
  }

  const authSrcFile = path.join(__dirname, 'auth', 'callback.html');
  if (fs.existsSync(authSrcFile)) {
    const authDir = path.join(targetDir, 'auth');
    fs.mkdirSync(authDir, { recursive: true });
    fs.cpSync(authSrcFile, path.join(authDir, 'callback.html'));
  }
}

const isMainModule = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isMainModule) {
  await buildClientBundle();
  copyStatic('dist');
  copyStatic('public');
  console.log('Build complete: bundled assets/app.bundle.js and copied static files to dist/ and public/');
}

