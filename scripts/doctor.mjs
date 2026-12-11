#!/usr/bin/env node
// Environment doctor: reports what the three engines need.
import { spawnSync } from 'node:child_process';
import { resolveFfmpeg, resolveBrowser } from './lib/runtime.mjs';

const ok = (b) => (b ? 'OK  ' : 'MISS');
function tryStr(fn) { try { return { ok: true, v: fn() }; } catch (e) { return { ok: false, v: e.message.split('\n')[0] }; } }
function cmd(exe, args) {
  const r = spawnSync(exe, args, { encoding: 'utf8', timeout: 20000 });
  if (r.status === 0) return { ok: true, v: (r.stdout || r.stderr || '').toString().split(/\r?\n/)[0].trim() };
  return { ok: false, v: (r.error && r.error.code) || (r.stderr ? r.stderr.split('\n')[0] : 'not found') };
}

const rows = [];
const push = (name, res, hint) => rows.push({ name, status: res.ok ? 'OK' : 'MISSING', detail: res.v || '', hint: res.ok ? '' : hint });

push('Node.js', { ok: parseInt(process.versions.node) >= 18, v: 'v' + process.versions.node }, 'install Node 18+');

const ff = tryStr(resolveFfmpeg);
push('ffmpeg', ff.ok ? cmd(ff.v, ['-version']) : ff, 'winget install Gyan.FFmpeg  |  pip install imageio-ffmpeg  |  brew install ffmpeg');

const br = tryStr(resolveBrowser);
push('Chromium (Chrome/Edge)', br, 'install Chrome or Edge, or set MG_CHROME');

const pup = tryStr(() => { import('puppeteer-core').catch(() => {}); return 'importable'; });
push('puppeteer-core', pup, 'cd scripts && npm install');

push('Remotion CLI', cmd('npx', ['--no-install', 'remotion', '--version']), 'used for cover / intro / outro / assembly');
push('Manim', cmd('python', ['-m', 'manim', '--version']), 'pip install manim  (math segments)');
push('LaTeX (pdflatex)', cmd('pdflatex', ['--version']), 'install MiKTeX / TeX Live  (Manim formulas)');
push('Python', { ok: cmd('python', ['--version']).ok, v: (cmd('python', ['--version']).v || '') }, 'install Python 3.11+');

const w = Math.max(...rows.map((r) => r.name.length));
console.log('\n  code-motion-video · environment\n');
for (const r of rows) {
  if (!r.detail && r.status === 'OK') continue;
  console.log(`  ${r.status === 'OK' ? '[OK]  ' : '[--]  '} ${r.name.padEnd(w)}  ${r.detail}`);
  if (r.hint) console.log(`         ${''.padEnd(w)}  -> ${r.hint}`);
}
const core = rows.slice(0, 4).every((r) => r.status === 'OK');
console.log(`\n  Core HTML engine: ${core ? 'READY' : 'NOT READY — fix the [--] items above'}`);
console.log('  Remotion / Manim are optional; install only the engines your film uses.\n');
