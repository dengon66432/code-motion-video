/* Starter film: HUD / kinetic-type hybrid.
 * Contract every film page must satisfy for scripts/render-html.mjs:
 *   window.DEMO = { width, height, fps, duration, motionBlur? }
 *   window.renderAt = async (t) => { ... }   // pure function of t (seconds)
 *   window.__ready = true
 * Keep everything a pure function of time t; use seeded randomness only.
 */
const canvas = document.getElementById('c');
const ctx = canvas.getContext('2d');
const W = 1920, H = 1080;
canvas.width = W; canvas.height = H;

/* ---------- small math / easing kit (reuse in every film) ---------- */
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const easeOutBack = (t, s = 1.70158) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
const mulberry32 = (a) => () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };

/* ---------- cue sheet: picture and (future) sound read from this ---------- */
const CUES = {
  hook: 0.0, build: 0.6, hologram: 2.4, lock: 4.6, alert: 5.6, settle: 7.0, end: 8.0,
};

/* ---------- palette ---------- */
const BG = '#06121a';
const CYAN = '#00e5ff';
const ORANGE = '#ff6a00';
const INK = '#bfe9f2';

/* precomputed grain (deterministic) */
const noise = (() => {
  const n = document.createElement('canvas'); n.width = W; n.height = H;
  const g = n.getContext('2d'); const img = g.createImageData(W, H); const r = mulberry32(7);
  for (let i = 0; i < img.data.length; i += 4) { const v = 8 + r() * 22; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = r() * 26; }
  g.putImageData(img, 0, 0); return n;
})();

const cx = W / 2, cy = H / 2;

/* draw a partially traced circle arc, progress p in 0..1 */
function arc(p, radius, a0, a1, color, width) {
  if (p <= 0) return;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, a0, a0 + (a1 - a0) * clamp(p));
  ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.stroke();
}

function ticks(radius, count, rot, len, color, alpha) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.strokeStyle = color; ctx.lineWidth = 2;
  for (let i = 0; i < count; i++) {
    const a = rot + (i / count) * Math.PI * 2;
    const big = i % 5 === 0;
    const r1 = radius, r2 = radius + (big ? len * 1.8 : len);
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    ctx.stroke();
  }
  ctx.restore();
}

function text(str, x, y, size, color, align = 'left', weight = 400, font = "'Segoe UI','Microsoft YaHei',sans-serif", spacing = 0) {
  ctx.save();
  ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.font = `${weight} ${size}px ${font}`;
  if (spacing) { let total = 0; for (const ch of str) total += ctx.measureText(ch).width + spacing; let px = align === 'center' ? x - total / 2 : x; for (const ch of str) { ctx.textAlign = 'left'; ctx.fillText(ch, px, y); px += ctx.measureText(ch).width + spacing; } }
  else ctx.fillText(str, x, y);
  ctx.restore();
}

function dataColumn(x, yBase, rows, seed, t, settle, color) {
  const r = mulberry32(seed); ctx.save(); ctx.font = "500 20px 'Consolas','Courier New',monospace"; ctx.textAlign = 'right';
  for (let i = 0; i < rows; i++) {
    const y = yBase - i * 30;
    const moving = t < settle;
    const val = moving ? (r() * 9999).toFixed(2) : (1000 + r() * 8999).toFixed(2);
    ctx.fillStyle = moving ? 'rgba(0,229,255,0.35)' : color;
    ctx.fillText(val, x, y);
  }
  ctx.restore();
}

/* ---------- main ---------- */
window.renderAt = (t) => {
  const alert = easeInOutCubic(prog(t, CUES.alert, CUES.alert + 0.5));
  const accent = alert > 0.5 ? ORANGE : CYAN;

  // background
  const bg = ctx.createRadialGradient(cx, cy, 60, cx, cy, 1150);
  bg.addColorStop(0, alert > 0.5 ? '#1a0a04' : '#0a1c26');
  bg.addColorStop(1, BG);
  ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

  // faint grid
  ctx.save(); ctx.globalAlpha = 0.10 * easeOutCubic(prog(t, CUES.hook, CUES.build + 0.6)); ctx.strokeStyle = CYAN; ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
  ctx.restore();

  // HUD rings + ticks
  const ringP = easeOutCubic(prog(t, CUES.hook, CUES.build + 0.8));
  ctx.save();
  ctx.shadowColor = accent; ctx.shadowBlur = 18;
  arc(ringP, 300, -Math.PI / 2, -Math.PI / 2 + Math.PI * 1.55, accent, 3);
  arc(ringP, 340, Math.PI * 0.2, Math.PI * 0.2 + Math.PI * 0.9, accent, 2);
  arc(easeOutCubic(prog(t, CUES.build, CUES.build + 1.0)), 250, Math.PI, Math.PI * 1.8, accent, 2);
  ctx.restore();
  if (ringP > 0.3) ticks(360, 60, t * 0.35, 10, accent, 0.5 * ringP);
  ticks(230, 24, -t * 0.5, 8, accent, 0.35 * ringP);

  // radar sweep
  if (t > CUES.build) {
    const rot = t * 1.6;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 300, 0, Math.PI * 2); ctx.clip();
    try {
      const cg = ctx.createConicGradient(rot, cx, cy);
      cg.addColorStop(0, accent + 'aa'); cg.addColorStop(0.10, accent + '00'); cg.addColorStop(1, accent + '00');
      ctx.fillStyle = cg; ctx.fillRect(cx - 320, cy - 320, 640, 640);
    } catch { /* older engines: skip cone */ }
    ctx.restore();
    // blips
    const br = mulberry32(11);
    for (let i = 0; i < 5; i++) {
      const a = br() * Math.PI * 2, d = 60 + br() * 210;
      const ping = (Math.sin(t * 3 + i * 1.7) + 1) / 2;
      ctx.beginPath(); ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 3 + ping * 4, 0, Math.PI * 2);
      ctx.fillStyle = accent; ctx.globalAlpha = 0.5 + ping * 0.5; ctx.fill(); ctx.globalAlpha = 1;
    }
  }

  // central wireframe hologram
  const holoP = easeOutCubic(prog(t, CUES.hologram, CUES.hologram + 1.2));
  if (holoP > 0) {
    ctx.save(); ctx.globalAlpha = holoP; ctx.translate(cx, cy);
    const rot = t * 0.6, R = 150 * holoP;
    ctx.shadowColor = accent; ctx.shadowBlur = 12; ctx.strokeStyle = accent; ctx.lineWidth = 2;
    for (let ring = 0; ring < 3; ring++) {
      const rr = R * (1 - ring * 0.22), ry = rr * 0.42, a = rot + ring * 0.5;
      ctx.beginPath();
      for (let i = 0; i <= 6; i++) { const ang = a + (i / 6) * Math.PI * 2; const px = Math.cos(ang) * rr, py = Math.sin(ang) * ry - ring * 26; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
      ctx.closePath(); ctx.stroke();
    }
    ctx.restore();
  }

  // lock brackets (snap 1.4 -> 1.0)
  const lockP = prog(t, CUES.lock, CUES.lock + 0.45);
  if (lockP > 0) {
    const s = lerp(1.4, 1.0, easeOutBack(lockP));
    const b = 260 * s, arm = 46, o = 5; // offset from center box
    ctx.save(); ctx.strokeStyle = accent; ctx.lineWidth = 4; ctx.shadowColor = accent; ctx.shadowBlur = 14;
    const corners = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
    for (const [sx, sy] of corners) {
      const x = cx + sx * b, y = cy + sy * b;
      ctx.beginPath();
      ctx.moveTo(x - sx * arm, y); ctx.lineTo(x, y); ctx.lineTo(x, y - sy * arm);
      ctx.stroke();
    }
    // crosshair
    ctx.globalAlpha = lockP; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx - 26, cy); ctx.lineTo(cx - 8, cy); ctx.moveTo(cx + 8, cy); ctx.lineTo(cx + 26, cy);
    ctx.moveTo(cx, cy - 26); ctx.lineTo(cx, cy - 8); ctx.moveTo(cx, cy + 8); ctx.lineTo(cx, cy + 26); ctx.stroke();
    ctx.restore();
  }

  // data columns (left)
  dataColumn(300, H - 120, 9, 21, t, CUES.build + 1.4, INK);
  dataColumn(W - 300 + 0, 180 + 0 * 30, 6, 33, t, CUES.build + 1.4, INK);

  // status typewriter (bottom-left)
  const line = 'SYS// KESTREL-9 · TRACKING · SECTOR N31°14′ E121°29′';
  const tp = Math.floor(clamp(prog(t, CUES.build, CUES.build + 1.6)) * line.length);
  ctx.save(); ctx.font = "500 22px 'Consolas',monospace"; ctx.fillStyle = INK; ctx.globalAlpha = 0.9;
  ctx.fillText(line.slice(0, tp), 90, H - 70);
  if (Math.floor(t * 2) % 2 === 0) { const w = ctx.measureText(line.slice(0, tp)).width; ctx.fillStyle = accent; ctx.fillRect(90 + w + 4, H - 82, 12, 24); }
  ctx.restore();

  // title (kinetic letters)
  const title = 'MOTION';
  const startT = 1.1;
  ctx.save();
  let tx = cx - 300;
  for (let i = 0; i < title.length; i++) {
    const lt = prog(t, startT + i * 0.09, startT + i * 0.09 + 0.55);
    const e = easeOutExpo(lt);
    ctx.globalAlpha = clamp(lt * 1.4);
    const y = cy + 300 + (1 - e) * 40;
    ctx.font = "800 132px 'Segoe UI','Microsoft YaHei',sans-serif";
    ctx.fillStyle = INK; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.shadowColor = accent; ctx.shadowBlur = 24 * e;
    ctx.fillText(title[i], tx, y);
    tx += ctx.measureText(title[i]).width + 6;
  }
  ctx.restore();
  // subtitle
  const subA = easeOutCubic(prog(t, 2.0, 2.7));
  ctx.save(); ctx.globalAlpha = subA; text('动 效 影 片 · CODE-MADE FILM', cx, cy + 380, 34, accent, 'center', 500, "'Segoe UI','Microsoft YaHei',sans-serif", 2); ctx.restore();

  // alert banner
  if (alert > 0.01) {
    ctx.save(); ctx.globalAlpha = alert;
    const flash = 0.6 + 0.4 * Math.sin(t * 12);
    ctx.fillStyle = ORANGE; ctx.globalAlpha = alert * 0.14 * flash; ctx.fillRect(0, cy - 70, W, 140);
    ctx.globalAlpha = alert; text('TARGET LOCKED / 目标锁定', cx, cy - 34, 44, ORANGE, 'center', 700);
    ctx.restore();
  }

  // scanlines + grain + vignette
  ctx.save(); ctx.globalAlpha = 0.06; ctx.fillStyle = '#000';
  for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.5; ctx.globalCompositeOperation = 'overlay'; ctx.drawImage(noise, 0, 0); ctx.restore();
  const vg = ctx.createRadialGradient(cx, cy, 300, cx, cy, 1150);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
};

window.DEMO = { width: W, height: H, fps: 30, duration: 8, motionBlur: { samples: 1, shutter: 0.5 } };
window.__ready = true;
