// Shared runtime helpers for the code-motion-video skill.
// Resolves ffmpeg and a Chromium browser across platforms, serves a project
// folder over localhost, and wraps ffmpeg spawning.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn, spawnSync } from 'node:child_process';

const isWin = process.platform === 'win32';
const isMac = process.platform === 'darwin';

function firstExisting(candidates) {
  for (const p of candidates) {
    try { if (p && fs.existsSync(p)) return p; } catch {}
  }
  return null;
}

function onPath(exe) {
  const probe = spawnSync(isWin ? 'where' : 'which', [exe], { encoding: 'utf8' });
  if (probe.status === 0 && probe.stdout) {
    const line = probe.stdout.split(/\r?\n/).find(Boolean);
    if (line && fs.existsSync(line.trim())) return line.trim();
  }
  return null;
}

// ffmpeg resolution order:
//   1. explicit env FFMPEG / FFMPEG_PATH
//   2. ffmpeg on PATH
//   3. imageio-ffmpeg python package (reliable static build)
//   4. ffmpeg-static npm package (optionalDependency; may be absent)
//   5. common install locations
export function resolveFfmpeg() {
  const envPath = process.env.FFMPEG || process.env.FFMPEG_PATH;
  if (envPath && fs.existsSync(envPath)) return envPath;

  const sys = onPath('ffmpeg');
  if (sys) return sys;

  // imageio-ffmpeg
  for (const py of ['python', 'python3', 'py']) {
    const r = spawnSync(py, ['-c', 'import imageio_ffmpeg;print(imageio_ffmpeg.get_ffmpeg_exe())'], { encoding: 'utf8' });
    if (r.status === 0 && r.stdout) {
      const p = r.stdout.trim().split(/\r?\n/).pop();
      if (p && fs.existsSync(p)) return p;
    }
  }

  // common install dirs
  const common = isWin ? [
    'C:/ffmpeg/bin/ffmpeg.exe',
    'C:/ProgramData/chocolatey/bin/ffmpeg.exe',
    path.join(process.env.LOCALAPPDATA || '', 'Programs/ffmpeg/bin/ffmpeg.exe'),
    path.join(process.env.USERPROFILE || '', 'scoop/shims/ffmpeg.exe'),
  ] : isMac ? ['/opt/homebrew/bin/ffmpeg', '/usr/local/bin/ffmpeg', '/usr/bin/ffmpeg'] : ['/usr/bin/ffmpeg', '/usr/local/bin/ffmpeg'];
  const c = firstExisting(common);
  if (c) return c;

  throw new Error(
    'ffmpeg not found. Install one of:\n' +
    '  Windows: winget install Gyan.FFmpeg   (or)  pip install imageio-ffmpeg\n' +
    '  macOS:   brew install ffmpeg\n' +
    '  Linux:   sudo apt install ffmpeg\n' +
    'Then re-run, or set env FFMPEG=<path to ffmpeg>.'
  );
}

// Chromium resolution: env > bundled full puppeteer chrome > system Chrome > Edge > Chromium.
export function resolveBrowser() {
  const envPath = process.env.MG_CHROME || process.env.CHROME_PATH || process.env.PUPPETEER_EXECUTABLE_PATH;
  if (envPath && fs.existsSync(envPath)) return envPath;

  const candidates = isWin ? [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    path.join(process.env.LOCALAPPDATA || '', 'Google/Chrome/Application/chrome.exe'),
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
  ] : isMac ? [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  ] : [
    onPath('google-chrome'), onPath('chromium'), onPath('chromium-browser'), onPath('microsoft-edge'),
  ].filter(Boolean);

  const found = firstExisting(candidates);
  if (found) return found;

  // Last resort: a full `puppeteer` install ships its own Chromium.
  try {
    const cache = isWin ? path.join(process.env.LOCALAPPDATA || '', 'ms-playwright') : path.join(os.homedir(), '.cache', 'puppeteer');
    const stack = [cache];
    while (stack.length) {
      const d = stack.pop();
      if (!fs.existsSync(d)) continue;
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        const full = path.join(d, e.name);
        if (e.isDirectory()) stack.push(full);
        else if (e.name === 'chrome.exe' || e.name === 'chrome' || e.name === 'msedge.exe') return full;
      }
    }
  } catch {}

  throw new Error(
    'No Chromium browser found. Install Google Chrome or Microsoft Edge, ' +
    'or set env MG_CHROME=<path to chrome.exe>.'
  );
}

// Static file server for a project folder.
export function startServer(root) {
  const abs = path.resolve(root);
  const MIME = {
    '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript',
    '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml',
    '.woff': 'font/woff', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.otf': 'font/otf',
    '.wasm': 'application/wasm', '.mp4': 'video/mp4', '.wav': 'audio/wav', '.json': 'application/json',
    '.glsl': 'text/plain', '.frag': 'text/plain', '.vert': 'text/plain', '.glb': 'model/gltf-binary',
  };
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      try {
        const u = new URL(req.url, 'http://x');
        let p = path.join(abs, decodeURIComponent(u.pathname));
        if (!p.startsWith(abs)) { res.writeHead(403); return res.end(); }
        if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
        if (!fs.existsSync(p)) { res.writeHead(404); return res.end('404 ' + u.pathname); }
        res.writeHead(200, {
          'Content-Type': MIME[path.extname(p).toLowerCase()] || 'application/octet-stream',
          'Cache-Control': 'no-store', 'Access-Control-Allow-Origin': '*',
        });
        fs.createReadStream(p).pipe(res);
      } catch (e) { res.writeHead(500); res.end(String(e)); }
    });
    srv.listen(0, '127.0.0.1', () => resolve(srv));
  });
}

export function ffmpegRun(ffmpegPath, args, opts = {}) {
  const p = spawn(ffmpegPath, ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: ['pipe', 'inherit', 'inherit'], ...opts });
  const done = new Promise((res, rej) => p.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg exit ' + c)))));
  return { p, done };
}

export function writeAsync(stream, buf) {
  return new Promise((res, rej) => {
    if (stream.write(buf)) { stream.once('error', rej); res(); }
    else { stream.once('drain', res); stream.once('error', rej); }
  });
}

// Probe duration / streams by parsing ffmpeg -i stderr.
export function probe(ffmpegPath, file) {
  return new Promise((resolve) => {
    const p = spawn(ffmpegPath, ['-hide_banner', '-i', file], { encoding: 'utf8' });
    let err = '';
    p.stderr.on('data', (d) => (err += d.toString()));
    p.on('close', () => {
      const durMatch = err.match(/Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)/);
      let duration = 0;
      if (durMatch) duration = (+durMatch[1]) * 3600 + (+durMatch[2]) * 60 + (+durMatch[3]);
      const hasAudio = /Stream #.*Audio:/.test(err);
      const hasVideo = /Stream #.*Video:/.test(err);
      const vs = err.match(/Video:[^\n]*?(\d{2,5})x(\d{2,5})/);
      resolve({ duration, hasAudio, hasVideo, width: vs ? +vs[1] : 0, height: vs ? +vs[2] : 0 });
    });
  });
}

export function parseArgs(argv, defaults = {}) {
  const a = { ...defaults, _: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i];
    if (k.startsWith('--')) {
      const key = k.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('--')) a[key] = true;
      else { a[key] = next; i++; }
    } else a._.push(k);
  }
  return a;
}

export const PLATFORM = { isWin, isMac };
