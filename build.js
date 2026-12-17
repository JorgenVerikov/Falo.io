import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BUNDLE_OUT_FILE = path.join(__dirname, 'assets', 'app.bundle.js');
const SRC_DIR = path.join(__dirname, 'src');

function getNewestJsMtimeMs(dirPath) {
  let newest = 0;
  if (!fs.existsSync(dirPath)) return newest;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      const subNewest = getNewestJsMtimeMs(fullPath);
      if (subNewest > newest) newest = subNewest;
    } else if (entry.isFile() && /\.(js|mjs)$/i.test(entry.name)) {
      const stat = fs.statSync(fullPath);
      if (stat.mtimeMs > newest) newest = stat.mtimeMs;
    }
  }
  return newest;
}

export async function buildClientBundle() {
  const entryPoint = path.join(SRC_DIR, 'core', 'main.js');
  await esbuild.build({
    entryPoints: [entryPoint],
    bundle: true,
    format: 'esm',
    platform: 'browser',
    target: ['es2020'],
    minify: true,
    sourcemap: false,
    outfile: BUNDLE_OUT_FILE,
    logLevel: 'silent'
  });
  return BUNDLE_OUT_FILE;
}

export async function ensureClientBundle() {
  try {
    if (fs.existsSync(BUNDLE_OUT_FILE)) {
      const bundleMtime = fs.statSync(BUNDLE_OUT_FILE).mtimeMs;
      const srcNewest = getNewestJsMtimeMs(SRC_DIR);
      if (bundleMtime >= srcNewest) {
        return BUNDLE_OUT_FILE;
      }
    }
  } catch {
    // Rebuild if stat fails
  }
  return buildClientBundle();
}

function copyStatic(targetDirName) {
  const targetDir = path.resolve(__dirname, targetDirName);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  fs.cpSync(path.join(__dirname, 'index.html'), path.join(targetDir, 'index.html'));
  fs.cpSync(path.join(__dirname, 'assets'), path.join(targetDir, 'assets'), { recursive: true });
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

