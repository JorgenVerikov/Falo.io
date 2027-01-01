import fs from 'fs';
import os from 'os';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ASSETS_DIR = path.join(__dirname, 'assets');
const SRC_DIR = path.join(__dirname, 'src');
const RUNTIME_OUT_DIR = path.join(os.tmpdir(), 'falo-io-client-bundle');

export function getClientBundlePaths(outDir = RUNTIME_OUT_DIR) {
  return {
    outDir,
    bundleFile: path.join(outDir, 'app.bundle.js'),
    chunksDir: path.join(outDir, 'chunks')
  };
}

function copyFileAtomic(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const tmp = `${dest}.${process.pid}.tmp`;
  fs.cpSync(src, tmp);
  fs.renameSync(tmp, dest);
}

function replaceDirAtomic(srcDir, destDir) {
  fs.mkdirSync(path.dirname(destDir), { recursive: true });
  const stagingDir = `${destDir}.${process.pid}.tmp`;
  fs.rmSync(stagingDir, { recursive: true, force: true });
  if (fs.existsSync(srcDir)) {
    fs.cpSync(srcDir, stagingDir, { recursive: true });
    fs.rmSync(destDir, { recursive: true, force: true });
    fs.renameSync(stagingDir, destDir);
  } else {
    fs.rmSync(destDir, { recursive: true, force: true });
  }
}

export async function buildClientBundle(outDir = RUNTIME_OUT_DIR) {
  const { bundleFile, chunksDir } = getClientBundlePaths(outDir);
  const entryPoint = path.join(SRC_DIR, 'core', 'boot.js');
  const tmpOutDir = `${outDir}.staging_${process.pid}`;
  fs.rmSync(tmpOutDir, { recursive: true, force: true });
  fs.mkdirSync(tmpOutDir, { recursive: true });
  try {
    await esbuild.build({
      entryPoints: { 'app.bundle': entryPoint },
      bundle: true,
      splitting: true,
      format: 'esm',
      platform: 'browser',
      target: ['es2020'],
      minify: true,
      sourcemap: false,
      legalComments: 'none',
      drop: ['debugger'],
      outdir: tmpOutDir,
      entryNames: '[name]',
      chunkNames: 'chunks/[name]-[hash]',
      logLevel: 'silent'
    });
    const builtEntry = path.join(tmpOutDir, 'app.bundle.js');
    const builtChunksDir = path.join(tmpOutDir, 'chunks');
    if (fs.existsSync(builtEntry)) {
      copyFileAtomic(builtEntry, bundleFile);
    }
    replaceDirAtomic(builtChunksDir, chunksDir);
  } finally {
    try { fs.rmSync(tmpOutDir, { recursive: true, force: true }); } catch (_) {}
  }
  return bundleFile;
}

export async function ensureClientBundle() {
  return buildClientBundle(RUNTIME_OUT_DIR);
}

function copyStatic(targetDirName) {
  const targetDir = path.resolve(__dirname, targetDirName);
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  copyFileAtomic(path.join(__dirname, 'index.html'), path.join(targetDir, 'index.html'));
  const assetsDest = path.join(targetDir, 'assets');
  fs.cpSync(ASSETS_DIR, assetsDest, {
    recursive: true,
    filter: (src) => {
      const base = path.basename(src);
      return base !== 'app.bundle.js' && base !== 'style.css' && base !== 'chunks' && !base.endsWith('.tmp') && !base.startsWith('.bundle_tmp_');
    }
  });
  const styleSrc = path.join(ASSETS_DIR, 'style.css');
  if (fs.existsSync(styleSrc)) {
    copyFileAtomic(styleSrc, path.join(assetsDest, 'style.css'));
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
  const isStaticDeploy = Boolean(
    process.env.VERCEL ||
    process.env.NETLIFY ||
    process.env.CF_PAGES ||
    process.argv.includes('--static')
  );

  // Keep workspace assets/ free of generated bundle artifacts that break IDE sync/downloads.
  fs.rmSync(path.join(ASSETS_DIR, 'app.bundle.js'), { force: true });
  fs.rmSync(path.join(ASSETS_DIR, 'chunks'), { recursive: true, force: true });
  fs.rmSync(path.resolve(__dirname, 'dist'), { recursive: true, force: true });

  if (isStaticDeploy) {
    const publicAssetsDir = path.resolve(__dirname, 'public', 'assets');
    await buildClientBundle(publicAssetsDir);
    copyStatic('public');
    const { chunksDir } = getClientBundlePaths(publicAssetsDir);
    const chunks = fs.existsSync(chunksDir) ? fs.readdirSync(chunksDir).filter((f) => f.endsWith('.js')) : [];
    console.log(`Build complete: bundled public/assets/app.bundle.js (+${chunks.length} chunk(s)) for static deployment`);
  } else {
    fs.rmSync(path.resolve(__dirname, 'public', 'assets', 'app.bundle.js'), { force: true });
    fs.rmSync(path.resolve(__dirname, 'public', 'assets', 'chunks'), { recursive: true, force: true });
    fs.rmSync(path.resolve(__dirname, 'public', 'assets', 'audio'), { recursive: true, force: true });
    await buildClientBundle(RUNTIME_OUT_DIR);
    const { chunksDir } = getClientBundlePaths(RUNTIME_OUT_DIR);
    const chunks = fs.existsSync(chunksDir) ? fs.readdirSync(chunksDir).filter((f) => f.endsWith('.js')) : [];
    console.log(`Build complete: verified client bundle (+${chunks.length} chunk(s)) in temp build cache`);
  }
}
