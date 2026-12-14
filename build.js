import fs from 'fs';
import path from 'path';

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

  const authSrcFile = path.resolve('auth', 'callback.html');
  if (fs.existsSync(authSrcFile)) {
    const authDir = path.join(targetDir, 'auth');
    fs.mkdirSync(authDir, { recursive: true });
    fs.cpSync(authSrcFile, path.join(authDir, 'callback.html'));
  }
}

copyStatic('dist');
copyStatic('public');

console.log('Build complete: static files copied to dist/ and public/');
