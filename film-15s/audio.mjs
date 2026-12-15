#!/usr/bin/env node
// Deterministic placeholder audio bed for film-15s (references/pipeline.md §4).
// Same cue sheet as film.js: drone swell + hits on every cut + hero impact.
//   node audio.mjs            -> out/audio.wav  (48 kHz, stereo, 16-bit, 15.000 s)
import fs from 'node:fs';
import path from 'node:path';

const SR = 48000, DUR = 15.0, N = Math.round(SR * DUR);
const L = new Float32Array(N), R = new Float32Array(N);

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (t, a, b) => { const x = clamp((t - a) / (b - a)); return x * x * (3 - 2 * x); };
const mulberry32 = (a) => () => {
  a |= 0; a = (a + 0x6D2B79F5) | 0;
  let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const add = (i, s, pan = 0.5) => { L[i] += s * (1 - pan); R[i] += s * pan; };

// --- 1 · drone: 55 / 82.5 / 110 Hz, swells into the hero then settles
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const rise = 0.55 + 0.45 * smooth(t, 0.4, 10.2);
  const fall = 1 - 0.35 * smooth(t, 10.2, 12.6);
  const tail = 1 - smooth(t, 13.9, 15.0);
  const env = 0.19 * rise * fall * tail * (1 + 0.05 * Math.sin(2 * Math.PI * 0.11 * t));
  const wL = 0.55 * Math.sin(2 * Math.PI * 55.0 * t) + 0.26 * Math.sin(2 * Math.PI * 82.5 * t + 0.4) + 0.11 * Math.sin(2 * Math.PI * 110.0 * t + 1.1);
  const wR = 0.55 * Math.sin(2 * Math.PI * 55.12 * t) + 0.26 * Math.sin(2 * Math.PI * 82.4 * t + 0.7) + 0.11 * Math.sin(2 * Math.PI * 110.2 * t + 0.8);
  L[i] += wL * env * 0.6;
  R[i] += wR * env * 0.6;
}

// --- 2 · airy pad (very quiet) + filtered noise bed
{
  const rn = mulberry32(1234);
  let lpL = 0, lpR = 0;
  for (let i = 0; i < N; i++) {
    const t = i / SR;
    const env = 0.022 * smooth(t, 0.2, 3.0) * (1 - smooth(t, 13.4, 14.9));
    const pad = Math.sin(2 * Math.PI * 220.0 * t) * 0.5 + Math.sin(2 * Math.PI * 261.63 * t + 0.9) * 0.32 + Math.sin(2 * Math.PI * 329.63 * t + 1.7) * 0.2;
    const trem = 0.7 + 0.3 * Math.sin(2 * Math.PI * 0.09 * t);
    L[i] += pad * env * trem;
    R[i] += pad * env * trem;
    const nL = rn() * 2 - 1, nR = rn() * 2 - 1;
    lpL += (nL - lpL) * 0.22; lpR += (nR - lpR) * 0.22;   // one-pole lowpass
    const air = 0.012 * smooth(t, 0.0, 2.5) * (0.6 + 0.4 * Math.sin(2 * Math.PI * 0.13 * t)) * (1 - smooth(t, 13.8, 15.0));
    L[i] += lpL * air;
    R[i] += lpR * air;
  }
}

// --- 3 · cue ticks on every cut, riser + impact at the hero
function tick(at, gain, freq = 1500) {
  const rn = mulberry32(Math.round(at * 1000) + 7);
  const len = Math.round(0.09 * SR);
  for (let k = 0; k < len; k++) {
    const i = Math.round(at * SR) + k;
    if (i < 0 || i >= N) continue;
    const t = k / SR;
    const e = Math.exp(-t * 42) * (1 - Math.exp(-t * 900));
    const s = (rn() * 2 - 1) * 0.55 + Math.sin(2 * Math.PI * freq * t) * 0.45;
    add(i, s * e * gain, 0.5);
  }
}

function impact(at, gain) {
  const rn = mulberry32(Math.round(at * 1000) + 11);
  const len = Math.round(1.1 * SR);
  for (let k = 0; k < len; k++) {
    const i = Math.round(at * SR) + k;
    if (i < 0 || i >= N) continue;
    const t = k / SR;
    const f = 92 - 52 * clamp(t / 0.45);            // falling sub
    const e = Math.exp(-t * 3.6) * (1 - Math.exp(-t * 260));
    const sub = Math.sin(2 * Math.PI * f * t);
    const nz = (rn() * 2 - 1) * Math.exp(-t * 9) * 0.5;
    add(i, (sub * 0.85 + nz) * e * gain, 0.5);
  }
}

function riser(at, dur, gain) {
  const rn = mulberry32(Math.round(at * 1000) + 23);
  const len = Math.round(dur * SR);
  for (let k = 0; k < len; k++) {
    const i = Math.round(at * SR) + k;
    if (i < 0 || i >= N) continue;
    const u = k / len;
    const e = Math.pow(u, 2.2);
    const s = (rn() * 2 - 1) * 0.7 + Math.sin(2 * Math.PI * (200 + 900 * u) * (k / SR)) * 0.3;
    add(i, s * e * gain, 0.5);
  }
}

function chime(at, gain) {
  const len = Math.round(1.6 * SR);
  for (let k = 0; k < len; k++) {
    const i = Math.round(at * SR) + k;
    if (i < 0 || i >= N) continue;
    const t = k / SR;
    const e = Math.exp(-t * 2.6) * (1 - Math.exp(-t * 500));
    const s = Math.sin(2 * Math.PI * 880 * t) * 0.6 + Math.sin(2 * Math.PI * 1320 * t) * 0.3 + Math.sin(2 * Math.PI * 1760 * t) * 0.1;
    add(i, s * e * gain, 0.5);
  }
}

[2.60, 5.40, 8.00, 12.60].forEach((at, i) => tick(at, i === 3 ? 0.13 : 0.10, i === 3 ? 1180 : 1500));
riser(9.55, 0.65, 0.07);
impact(10.20, 0.22);
chime(12.60, 0.05);

// --- 4 · final trim: soft edges + peak safety
let peak = 0;
for (let i = 0; i < N; i++) {
  const t = i / SR;
  const edge = Math.min(smooth(t, 0, 0.04), 1 - smooth(t, 14.94, 15.0));
  L[i] *= edge; R[i] *= edge;
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const norm = peak > 0 ? Math.min(1, 0.72 / peak) : 1;

// --- 5 · write 16-bit PCM WAV
const buf = Buffer.alloc(44 + N * 4);
buf.write('RIFF', 0); buf.writeUInt32LE(36 + N * 4, 4); buf.write('WAVE', 8);
buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22);
buf.writeUInt32LE(SR, 24); buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34);
buf.write('data', 36); buf.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  const l = Math.round(clamp(L[i] * norm, -1, 1) * 32767);
  const r = Math.round(clamp(R[i] * norm, -1, 1) * 32767);
  buf.writeInt16LE(l, 44 + i * 4);
  buf.writeInt16LE(r, 46 + i * 4);
}
const out = path.join(path.dirname(new URL(import.meta.url).pathname), 'out', 'audio.wav');
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, buf);
console.log(`${out}  ${DUR}s  peak ${(20 * Math.log10(peak * norm)).toFixed(1)} dBFS`);
