/* 15-second sample film · style 08 Cyberpunk HUD/FUI (references/styles.md)
 *
 * Contract (scripts/render-html.mjs):
 *   window.DEMO = { width, height, fps, duration, motionBlur? }
 *   window.renderAt = async (t) => { ... }   // pure function of t (seconds)
 *   window.__ready = true
 *
 * Cue sheet (references/rhythm.md §9) — picture reads from it, nothing else
 * cue        t(s)    kind          note
 * hook       0.00    visual        HUD frame + grid live from frame 0, scan band sweep
 * boot       0.15    visual        rings draw-on, radar starts 0.75
 * data       2.60    visual        scan wipe -> data wall (bars + scope)
 * type       5.40    visual        glitch cut -> kinetic type, CJK subtitle
 * depth      8.00    visual        stripe wipe -> wireframe tunnel, anticipation at 9.75
 * lock      10.20    hero          flash punch, brackets snap 1.75->1.0, orange flip
 * settle    12.60    visual        slit transition -> end card
 * hold      13.80    visual        composed end frame, micro-motion only
 * end       15.00    cut
 *
 * Shot map (references/shot-library.md families): HUD boot / data wall /
 * kinetic anti-design type / depth tunnel / lock-on hero / end card.
 * One idea: every frame is code.
 */
(() => {
  const canvas = document.getElementById('c');
  const ctx = canvas.getContext('2d');
  const W = 1920, H = 1080;
  canvas.width = W; canvas.height = H;

  /* ---------------- math / easing kit ---------------- */
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, t) => a + (b - a) * t;
  const prog = (t, a, b) => clamp((t - a) / (b - a));
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOutExpo = (t) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
  const easeOutBack = (t, s = 1.70158) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
  const easeInQuad = (t) => t * t;
  const mulberry32 = (a) => () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  /* ---------------- palette + type ---------------- */
  const CYAN = '#00e5ff';
  const INK = '#d6f2f8';
  const DIM = '#78a9b8';
  const ORANGE = '#ff6a00';
  const AMBER = '#ffb300';
  const SANS = "'Noto Sans CJK SC','Noto Sans SC','Segoe UI',sans-serif";
  const MONO = "'DejaVu Sans Mono','Noto Sans Mono CJK SC',monospace";

  const hex2rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => {
    const A = hex2rgb(a), B = hex2rgb(b);
    return `rgb(${Math.round(lerp(A[0], B[0], t))},${Math.round(lerp(A[1], B[1], t))},${Math.round(lerp(A[2], B[2], t))})`;
  };

  /* precomputed deterministic grain (dithers gradients, kills banding) */
  const noise = (() => {
    const n = document.createElement('canvas'); n.width = W; n.height = H;
    const g = n.getContext('2d');
    const img = g.createImageData(W, H);
    const r = mulberry32(7);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 10 + r() * 24;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = r() * 30;
    }
    g.putImageData(img, 0, 0);
    return n;
  })();

  /* ---------------- text + HUD primitives ---------------- */
  function text(g, str, x, y, o = {}) {
    const { size = 28, color = INK, align = 'left', weight = 400, font = SANS,
      spacing = 0, alpha = 1, baseline = 'middle' } = o;
    g.save();
    g.globalAlpha *= alpha;
    g.fillStyle = color;
    g.font = `${weight} ${size}px ${font}`;
    g.textBaseline = baseline;
    if (!spacing) {
      g.textAlign = align;
      g.fillText(str, x, y);
    } else {
      const chars = [...str];
      const ws = chars.map((ch) => g.measureText(ch).width);
      const total = ws.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
      let px = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
      g.textAlign = 'left';
      for (let i = 0; i < chars.length; i++) { g.fillText(chars[i], px, y); px += ws[i] + spacing; }
    }
    g.restore();
  }

  function measure(g, str, size, weight = 400, font = SANS, spacing = 0) {
    g.save(); g.font = `${weight} ${size}px ${font}`;
    const chars = [...str];
    let total = 0;
    for (const ch of chars) total += g.measureText(ch).width + spacing;
    g.restore();
    return Math.max(0, total - spacing);
  }

  function cornerFrame(g, o = {}) {
    const { inset = 56, len = 60, lw = 2, color = CYAN, alpha = 0.6 } = o;
    g.save(); g.globalAlpha *= alpha; g.strokeStyle = color; g.lineWidth = lw; g.lineCap = 'square';
    const corners = [[inset, inset, 1, 1], [W - inset, inset, -1, 1], [inset, H - inset, 1, -1], [W - inset, H - inset, -1, -1]];
    for (const [x, y, sx, sy] of corners) {
      g.beginPath(); g.moveTo(x, y + sy * len); g.lineTo(x, y); g.lineTo(x + sx * len, y); g.stroke();
    }
    g.restore();
  }

  function arcAt(g, cx, cy, r, a0, span, p, color, lw, alpha = 1, glow = 0) {
    if (p <= 0) return;
    g.save(); g.globalAlpha *= alpha; g.strokeStyle = color; g.lineWidth = lw; g.lineCap = 'round';
    if (glow) { g.shadowColor = color; g.shadowBlur = glow; }
    g.beginPath(); g.arc(cx, cy, r, a0, a0 + span * clamp(p)); g.stroke();
    g.restore();
  }

  function radialTicks(g, cx, cy, r, count, rot, len, color, alpha, lw = 2, every = 5) {
    if (alpha <= 0) return;
    g.save(); g.globalAlpha *= alpha; g.strokeStyle = color; g.lineWidth = lw;
    for (let i = 0; i < count; i++) {
      const a = rot + (i / count) * Math.PI * 2;
      const big = i % every === 0;
      const r2 = r + (big ? len * 1.9 : len);
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      g.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      g.stroke();
    }
    g.restore();
  }

  function tinyDots(g, cx, cy, r, count, rot, color, alpha, size = 2) {
    g.save(); g.globalAlpha *= alpha; g.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const a = rot + (i / count) * Math.PI * 2;
      g.beginPath(); g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r, size, 0, Math.PI * 2); g.fill();
    }
    g.restore();
  }

  /* ---------------- background ---------------- */
  function background(g, t, o = {}) {
    const warm = o.warm || 0;
    const gridA = o.grid ?? 0.08;
    const cy = o.cy ?? H * 0.47;
    const g1 = g.createRadialGradient(W / 2, cy, 40, W / 2, cy, 1200);
    g1.addColorStop(0, mix('#0b2029', '#26110a', warm));
    g1.addColorStop(0.55, mix('#071319', '#150804', warm));
    g1.addColorStop(1, mix('#04090d', '#0a0503', warm));
    g.fillStyle = g1; g.fillRect(0, 0, W, H);

    if (gridA > 0) {
      g.save(); g.globalAlpha = gridA * (warm > 0.5 ? 0.7 : 1);
      g.strokeStyle = warm > 0.5 ? ORANGE : CYAN; g.lineWidth = 1;
      for (let x = 0; x <= W; x += 80) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, H); g.stroke(); }
      for (let y = 0; y <= H; y += 80) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(W, y + 0.5); g.stroke(); }
      g.restore();
    }

    // horizon light band for depth
    const g2 = g.createLinearGradient(0, H * 0.18, 0, H * 0.82);
    g2.addColorStop(0, 'rgba(0,229,255,0)');
    g2.addColorStop(0.5, warm > 0.5 ? 'rgba(255,106,0,0.05)' : 'rgba(0,229,255,0.045)');
    g2.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = g2; g.fillRect(0, H * 0.18, W, H * 0.64);
  }

  /* ---------------- scene 01 · boot (0.00 - 2.60) ---------------- */
  function sceneBoot(g, lt, t) {
    background(g, t, { grid: 0.075 });
    const cx = W / 2, cy = H * 0.44;

    // frame is alive from the very first frame (no black open)
    const fp = easeOutCubic(prog(lt, 0, 0.45));
    cornerFrame(g, { inset: 56, len: 52 + 34 * fp, lw: 2, color: CYAN, alpha: 0.30 + 0.32 * fp });
    for (let i = 0; i < 9; i++) {
      const y = 150 + i * 92;
      g.save(); g.globalAlpha = 0.16 + 0.2 * fp; g.strokeStyle = CYAN; g.lineWidth = 1;
      g.beginPath(); g.moveTo(56, y); g.lineTo(56 + (i % 3 === 0 ? 18 : 9), y); g.stroke();
      g.beginPath(); g.moveTo(W - 56, y); g.lineTo(W - 56 - (i % 3 === 0 ? 18 : 9), y); g.stroke();
      g.restore();
    }

    // header rail
    text(g, 'CODED MOTION', 100, 82, { size: 20, color: INK, weight: 500, font: MONO, spacing: 2.5, alpha: 0.92 });
    text(g, 'SEQ 01 · BOOT', 100, 110, { size: 15, color: DIM, font: MONO, spacing: 1.6, alpha: 0.85 });
    const frameNo = String(Math.round(lt * 30)).padStart(4, '0');
    text(g, `F ${frameNo}/0450`, W - 100, 82, { size: 20, color: DIM, font: MONO, spacing: 1.4, align: 'right', alpha: 0.85 });
    text(g, '1920×1080 · 30 FPS', W - 100, 110, { size: 15, color: DIM, font: MONO, spacing: 1.2, align: 'right', alpha: 0.7 });

    // ambient dial glow — keeps frame 0 luminous (hook)
    const glowA = 0.10 + 0.10 * easeOutCubic(prog(lt, 0, 1.4));
    const cg0 = g.createRadialGradient(cx, cy, 20, cx, cy, 660);
    cg0.addColorStop(0, `rgba(0,229,255,${glowA})`);
    cg0.addColorStop(0.55, `rgba(0,229,255,${glowA * 0.28})`);
    cg0.addColorStop(1, 'rgba(0,229,255,0)');
    g.fillStyle = cg0; g.fillRect(cx - 680, cy - 680, 1360, 1360);

    // idle dial structure — present but dim from frame 0
    arcAt(g, cx, cy, 300, 0, Math.PI * 2, 1, CYAN, 1.5, 0.12, 0);
    arcAt(g, cx, cy, 246, 0, Math.PI * 2, 1, CYAN, 1.2, 0.07, 0);
    radialTicks(g, cx, cy, 356, 72, 0, 10, CYAN, 0.10, 1.5, 6);

    // hook: CRT power-on line at the dial centre (frame 0 is never empty)
    const po = prog(lt, 0, 0.62);
    if (po < 1) {
      const hh = 3 + 400 * easeOutExpo(po);
      const pa = 1 - easeInQuad(po);
      const pg = g.createLinearGradient(0, cy - hh, 0, cy + hh);
      pg.addColorStop(0, 'rgba(0,229,255,0)');
      pg.addColorStop(0.5, `rgba(150,244,255,${0.5 * pa})`);
      pg.addColorStop(1, 'rgba(0,229,255,0)');
      g.save(); g.globalCompositeOperation = 'lighter';
      g.fillStyle = pg; g.fillRect(0, cy - hh, W, hh * 2);
      g.globalAlpha = pa; g.fillStyle = 'rgba(232,255,255,0.95)'; g.fillRect(0, cy - 1.5, W, 3);
      g.restore();
    }

    // hook: scan band sweep 0.02 - 0.62
    if (lt < 0.70) {
      const bp = easeInOutCubic(prog(lt, 0.02, 0.62));
      const y = -60 + (H + 120) * bp;
      const grd = g.createLinearGradient(0, y - 150, 0, y + 150);
      grd.addColorStop(0, 'rgba(0,229,255,0)');
      grd.addColorStop(0.5, 'rgba(150,244,255,0.24)');
      grd.addColorStop(1, 'rgba(0,229,255,0)');
      g.save(); g.globalCompositeOperation = 'lighter';
      g.fillStyle = grd; g.fillRect(0, y - 150, W, 300);
      g.globalAlpha = 0.75; g.fillStyle = 'rgba(196,252,255,0.9)'; g.fillRect(0, y - 1.5, W, 3);
      g.restore();
    }

    // rings draw-on
    const rp = easeOutCubic(prog(lt, 0.10, 0.95));
    arcAt(g, cx, cy, 300, -Math.PI / 2, Math.PI * 1.55, rp, CYAN, 3, 0.95, 16);
    arcAt(g, cx, cy, 338, Math.PI * 0.2, Math.PI * 0.9, easeOutCubic(prog(lt, 0.32, 1.15)), CYAN, 2, 0.7, 10);
    arcAt(g, cx, cy, 246, Math.PI, Math.PI * 0.85, easeOutCubic(prog(lt, 0.5, 1.35)), CYAN, 2, 0.6, 8);
    radialTicks(g, cx, cy, 356, 72, lt * 0.30, 10, CYAN, 0.42 * rp, 2, 6);
    radialTicks(g, cx, cy, 228, 30, -lt * 0.46, 7, CYAN, 0.30 * rp, 1.5, 5);

    // radar sweep
    if (lt > 0.72) {
      const rot = lt * 1.9;
      g.save(); g.beginPath(); g.arc(cx, cy, 300, 0, Math.PI * 2); g.clip();
      try {
        const cg = g.createConicGradient(rot, cx, cy);
        cg.addColorStop(0, 'rgba(0,229,255,0.55)');
        cg.addColorStop(0.10, 'rgba(0,229,255,0)');
        cg.addColorStop(1, 'rgba(0,229,255,0)');
        g.fillStyle = cg; g.fillRect(cx - 320, cy - 320, 640, 640);
      } catch { /* keep engines without conic gradients */ }
      g.restore();
      const br = mulberry32(11);
      for (let i = 0; i < 5; i++) {
        const a = br() * Math.PI * 2, d = 70 + br() * 200;
        const ping = (Math.sin(lt * 3.4 + i * 1.7) + 1) / 2;
        g.save(); g.globalAlpha = 0.35 + ping * 0.5; g.fillStyle = CYAN;
        g.beginPath(); g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 2.5 + ping * 3.5, 0, Math.PI * 2); g.fill();
        g.restore();
      }
    }

    // crosshair
    const chP = easeOutCubic(prog(lt, 1.15, 1.6));
    if (chP > 0) {
      g.save(); g.globalAlpha = chP * 0.9; g.strokeStyle = CYAN; g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(cx - 30, cy); g.lineTo(cx - 10, cy); g.moveTo(cx + 10, cy); g.lineTo(cx + 30, cy);
      g.moveTo(cx, cy - 30); g.lineTo(cx, cy - 10); g.moveTo(cx, cy + 10); g.lineTo(cx, cy + 30);
      g.stroke(); g.restore();
    }

    // caption under the dial
    const cap = easeOutCubic(prog(lt, 0.95, 1.5));
    text(g, 'BOOT SEQUENCE', cx, 862, { size: 22, color: CYAN, weight: 600, spacing: 9, align: 'center', alpha: cap });
    text(g, '系 统 启 动', cx, 900, { size: 18, color: DIM, spacing: 8, align: 'center', alpha: cap * 0.9 });

    // right-side rolling datastream
    const dr = mulberry32(21);
    const tick = Math.floor(lt * 7);
    for (let i = 0; i < 8; i++) {
      const r2 = mulberry32(21 + i * 977 + tick * 13);
      const v = (r2() * 9999).toFixed(2);
      text(g, v, W - 100, 240 + i * 30, { size: 17, color: CYAN, font: MONO, align: 'right', alpha: 0.18 + 0.3 * cap });
    }
    void dr;

    // status typewriter
    const line = 'SYS// KESTREL-9 · FONT OK · PIPELINE 30 FPS · DETERMINISTIC';
    const tp = Math.floor(prog(lt, 0.45, 2.1) * line.length);
    g.save(); g.font = `500 21px ${MONO}`; g.fillStyle = INK; g.globalAlpha = 0.9; g.textBaseline = 'middle';
    g.fillText(line.slice(0, tp), 100, H - 84);
    if (Math.floor(t * 3) % 2 === 0) {
      const w = g.measureText(line.slice(0, tp)).width;
      g.fillStyle = CYAN; g.fillRect(100 + w + 5, H - 96, 11, 23);
    }
    g.restore();

    // online state
    const onP = easeOutCubic(prog(lt, 1.75, 2.15));
    if (onP > 0) {
      g.save(); g.globalAlpha = onP; g.fillStyle = CYAN;
      for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(W - 236 + i * 16, H - 84, 3, 0, Math.PI * 2); g.fill(); }
      g.restore();
      text(g, 'SYSTEM ONLINE', W - 100, H - 84, { size: 21, color: INK, weight: 600, font: MONO, spacing: 3, align: 'right', alpha: onP });
    }
  }

  /* ---------------- scene 02 · data wall (2.60 - 5.40) ---------------- */
  function sceneData(g, lt, t) {
    background(g, t, { grid: 0.06, cy: H * 0.42 });
    const baseY = 828, x0 = 140, barW = 20, gap = 10, n = 26;

    text(g, '02 / THROUGHPUT', x0, 116, { size: 19, color: CYAN, weight: 600, font: MONO, spacing: 2.4 });
    text(g, '数据吞吐', x0, 148, { size: 17, color: DIM, spacing: 5 });

    const big = 1180 + Math.round(120 * easeOutCubic(prog(lt, 0.15, 1.7)));
    text(g, String(big).replace(/\B(?=(\d{3})+(?!\d))/g, ' '), x0 - 6, 250, { size: 96, color: INK, weight: 800, spacing: 2 });
    text(g, 'FRAMES / SEC', x0 + 6, 306, { size: 17, color: DIM, font: MONO, spacing: 3 });

    // baseline + ticks
    g.save(); g.globalAlpha = 0.5; g.strokeStyle = CYAN; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x0 - 14, baseY + 0.5); g.lineTo(x0 + n * (barW + gap) + 10, baseY + 0.5); g.stroke();
    g.restore();
    for (let i = 0; i <= 8; i++) {
      const x = x0 + (i / 8) * (n * (barW + gap));
      text(g, `${i * 25}`, x, baseY + 30, { size: 13, color: DIM, font: MONO, align: 'center', alpha: 0.6 });
    }

    // bars (stagger 2-3 frames apart)
    const seed = mulberry32(5);
    const heights = [];
    for (let i = 0; i < n; i++) heights.push(90 + seed() * 430);
    const sweep = (lt * 0.42) % 1;
    for (let i = 0; i < n; i++) {
      const p = easeOutCubic(prog(lt, 0.06 + i * 0.028, 0.62 + i * 0.028));
      if (p <= 0) continue;
      const h = heights[i] * p * (1 + 0.03 * Math.sin(lt * 4 + i * 0.7));
      const x = x0 + i * (barW + gap);
      const y = baseY - h;
      const near = Math.max(0, 1 - Math.abs((x - x0) / (n * (barW + gap)) - sweep) * 7);
      g.save();
      g.fillStyle = near > 0.15 ? `rgba(180,247,255,${0.55 + near * 0.4})` : 'rgba(0,229,255,0.30)';
      g.fillRect(x, y, barW, h);
      g.fillStyle = CYAN; g.fillRect(x, y - 3, barW, 3);
      if (near > 0.15) { g.globalCompositeOperation = 'lighter'; g.fillStyle = `rgba(0,229,255,${near * 0.25})`; g.fillRect(x - 4, y - 10, barW + 8, h + 10); }
      g.restore();
      if (i % 4 === 0) {
        const tick = Math.floor(lt * 8);
        const r2 = mulberry32(300 + i * 31 + tick * 7);
        text(g, (heights[i] + r2() * 40).toFixed(0), x + barW / 2, y - 18, { size: 13, color: INK, font: MONO, align: 'center', alpha: 0.62 * p });
      }
    }

    // oscilloscope panel
    const px0 = 1010, py0 = 180, pw = 770, ph = 580;
    const panelP = easeOutCubic(prog(lt, 0.1, 0.55));
    g.save(); g.globalAlpha = 0.55 * panelP; g.strokeStyle = CYAN; g.lineWidth = 1.5;
    g.strokeRect(px0 + 0.5, py0 + 0.5, pw, ph);
    for (let i = 1; i < 8; i++) {
      g.globalAlpha = 0.10 * panelP;
      g.beginPath(); g.moveTo(px0, py0 + (i / 8) * ph); g.lineTo(px0 + pw, py0 + (i / 8) * ph); g.stroke();
      g.beginPath(); g.moveTo(px0 + (i / 8) * pw, py0); g.lineTo(px0 + (i / 8) * pw, py0 + ph); g.stroke();
    }
    g.restore();

    text(g, 'SIGNAL', px0 + 22, py0 + 34, { size: 16, color: CYAN, font: MONO, spacing: 3, alpha: 0.8 * panelP });
    text(g, '信 号', px0 + 100, py0 + 34, { size: 15, color: DIM, spacing: 4, alpha: 0.8 * panelP });
    text(g, 'Δ 0.42', px0 + pw - 22, py0 + ph - 26, { size: 15, color: DIM, font: MONO, spacing: 1, align: 'right', alpha: 0.7 * panelP });

    const waveP = easeOutCubic(prog(lt, 0.22, 1.05));
    if (waveP > 0) {
      const N = 220;
      const cyw = py0 + ph * 0.5;
      g.save();
      g.strokeStyle = CYAN; g.lineWidth = 2.5; g.shadowColor = CYAN; g.shadowBlur = 12;
      g.beginPath();
      for (let i = 0; i <= N * waveP; i++) {
        const u = i / N;
        const env = Math.sin(u * Math.PI);
        const ph2 = u * 16 - lt * 4.2;
        const y = cyw + (Math.sin(ph2) * 96 + Math.sin(ph2 * 2.7) * 26 + Math.sin(ph2 * 0.6) * 40) * env;
        const x = px0 + u * pw;
        if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke(); g.restore();

      // leading dot
      if (waveP > 0.02) {
        const u = waveP;
        const env = Math.sin(u * Math.PI);
        const ph2 = u * 16 - lt * 4.2;
        const y = cyw + (Math.sin(ph2) * 96 + Math.sin(ph2 * 2.7) * 26 + Math.sin(ph2 * 0.6) * 40) * env;
        g.save(); g.fillStyle = '#ffffff'; g.shadowColor = CYAN; g.shadowBlur = 18;
        g.beginPath(); g.arc(px0 + u * pw, y, 4, 0, Math.PI * 2); g.fill(); g.restore();
      }
    }

    // ingest caption
    text(g, 'DATA INGEST · 数据摄入 · 24 CH / 48 kHz', x0, H - 84, { size: 16, color: DIM, font: MONO, spacing: 1.6, alpha: 0.75 });

    // bottom progress rule
    const pr = easeInOutCubic(prog(lt, 0.2, 2.2));
    g.save(); g.globalAlpha = 0.8; g.fillStyle = CYAN; g.fillRect(x0, H - 130, 300 * pr, 2); g.restore();
    text(g, 'SEQ 02 / 2.80 s', W - 100, H - 84, { size: 16, color: DIM, font: MONO, align: 'right', alpha: 0.7 });
  }

  /* ---------------- scene 03 · kinetic type (5.40 - 8.00) ---------------- */
  function typedLine(g, str, x, y, size, weight, spacing, color, p, alpha = 1) {
    if (p <= 0) return;
    const e = easeOutExpo(p);
    const w = measure(g, str, size, weight, SANS, spacing);
    g.save();
    g.beginPath(); g.rect(x - 12, y - size * 0.92, (w + 24) * clamp(p * 1.12), size * 1.84); g.clip();
    g.globalAlpha *= alpha;
    g.fillStyle = color;
    g.font = `${weight} ${size}px ${SANS}`;
    g.textBaseline = 'middle'; g.textAlign = 'left';
    let px = x, dy = (1 - e) * 34;
    const chars = [...str];
    for (const ch of chars) {
      const cw = g.measureText(ch).width;
      g.fillText(ch, px, y + dy);
      px += cw + spacing;
    }
    g.restore();
  }

  function sceneType(g, lt, t) {
    background(g, t, { grid: 0.035, cy: H * 0.5 });
    const x0 = 150, S = 170;
    const drift = Math.sin(lt * 0.6) * 4;

    // slow ambient sweep — the calm beat still breathes (no dead span)
    const ax = W * (0.30 + 0.22 * Math.sin(lt * 0.55));
    const ag = g.createRadialGradient(ax, H * 0.55, 40, ax, H * 0.55, 900);
    ag.addColorStop(0, 'rgba(0,229,255,0.05)');
    ag.addColorStop(1, 'rgba(0,229,255,0)');
    g.fillStyle = ag; g.fillRect(0, 0, W, H);
    const sx = ((lt * 0.085) % 1) * W;
    const sg = g.createLinearGradient(sx - 160, 0, sx + 160, 0);
    sg.addColorStop(0, 'rgba(0,229,255,0)');
    sg.addColorStop(0.5, 'rgba(0,229,255,0.05)');
    sg.addColorStop(1, 'rgba(0,229,255,0)');
    g.fillStyle = sg; g.fillRect(0, 0, W, H);

    text(g, '03 / TYPOGRAPHY', x0, 116, { size: 19, color: CYAN, weight: 600, font: MONO, spacing: 2.4, alpha: 0.9 });
    text(g, '排 版', x0 + 260, 116, { size: 17, color: DIM, spacing: 6, alpha: 0.85 });

    // small side rail ticks
    g.save(); g.globalAlpha = 0.28; g.strokeStyle = CYAN; g.lineWidth = 1;
    for (let i = 0; i < 12; i++) {
      const y = 150 + i * 62;
      g.beginPath(); g.moveTo(W - 150, y); g.lineTo(W - 150 + (i % 4 === 0 ? 26 : 12), y); g.stroke();
    }
    g.restore();

    typedLine(g, 'EVERY', x0, 372 + drift, S, 800, 1, INK, prog(lt, 0.10, 0.62));
    typedLine(g, 'FRAME', x0, 546 + drift, S, 800, 1, INK, prog(lt, 0.28, 0.80));

    // third line: "IS " ink + "CODE" accent, one wipe
    const p3 = prog(lt, 0.46, 0.98);
    if (p3 > 0) {
      const wIs = measure(g, 'IS ', S, 800, SANS, 1);
      typedLine(g, 'IS ', x0, 720 + drift, S, 800, 1, INK, p3);
      typedLine(g, 'CODE', x0 + wIs, 720 + drift, S, 800, 1, CYAN, p3);
      const ul = easeOutExpo(prog(lt, 1.15, 1.75));
      if (ul > 0) {
        g.save(); g.fillStyle = CYAN; g.shadowColor = CYAN; g.shadowBlur = 16;
        g.fillRect(x0 + wIs, 812 + drift, measure(g, 'CODE', S, 800, SANS, 1) * ul, 4); g.restore();
      }
    }

    // CJK subtitle — proves the embedded CJK face has the glyphs
    const cp = easeOutCubic(prog(lt, 1.35, 1.95));
    text(g, '每 一 帧 都 是 代 码', x0, 902 + drift, { size: 34, color: INK, weight: 500, spacing: 6, alpha: cp * 0.92 });
    text(g, 'DETERMINISTIC · REPRODUCIBLE · 确定性渲染', x0, 952 + drift, { size: 16, color: DIM, font: MONO, spacing: 2, alpha: cp * 0.7 });

    // vertical caption on the right
    const vr = easeOutCubic(prog(lt, 0.7, 1.3));
    if (vr > 0) {
      g.save(); g.translate(W - 236, 700); g.rotate(-Math.PI / 2);
      g.globalAlpha = vr * 0.55; g.fillStyle = DIM; g.font = `500 16px ${MONO}`; g.textBaseline = 'middle';
      g.fillText('RENDERAT(T) : PURE FUNCTION OF t', 0, 0);
      g.restore();
      g.save(); g.globalAlpha = vr * 0.3; g.fillStyle = CYAN; g.fillRect(W - 200, 300, 1, 400 * vr); g.restore();
    }

    // three stagger squares (hierarchy demo)
    for (let i = 0; i < 3; i++) {
      const p = easeOutBack(prog(lt, 0.9 + i * 0.09, 1.35 + i * 0.09));
      if (p <= 0) continue;
      g.save(); g.globalAlpha = 0.75; g.strokeStyle = CYAN; g.lineWidth = 2;
      const s = 34 * p;
      g.strokeRect(W - 420 + i * 58 - s / 2, 200 - s / 2, s, s);
      g.restore();
    }
  }

  /* ---------------- scene 04 · depth tunnel (8.00 - 10.20) ---------------- */
  function sceneDepth(g, lt, t) {
    background(g, t, { grid: 0.05, cy: H * 0.47 });
    const cx = W / 2, cy = H * 0.47;
    const anticip = easeInQuad(prog(lt, 1.72, 2.2));
    const k = 1 - 0.07 * anticip;
    const dimA = 1 - 0.28 * anticip;
    const on = easeOutCubic(prog(lt, 0, 0.4));

    g.save(); g.translate(cx, cy); g.scale(k, k);

    // center glow
    const pulse = 0.5 + 0.5 * Math.sin(lt * 2.4);
    const glow = g.createRadialGradient(0, 0, 10, 0, 0, 340);
    glow.addColorStop(0, `rgba(0,229,255,${0.18 + 0.10 * pulse})`);
    glow.addColorStop(0.5, 'rgba(0,229,255,0.05)');
    glow.addColorStop(1, 'rgba(0,229,255,0)');
    g.fillStyle = glow; g.fillRect(-420, -420, 840, 840);

    // tunnel rings
    for (let i = 0; i < 14; i++) {
      const z = ((i / 14) + lt * 0.30) % 1;
      const r = 46 + Math.pow(z, 1.55) * 780;
      const a = (1 - z) * 0.72 * dimA * on;
      const rot = lt * 0.32 + i * 0.19;
      g.save(); g.globalAlpha = Math.max(0, a); g.strokeStyle = CYAN;
      g.lineWidth = 1.2 + (1 - z) * 2.6;
      g.beginPath(); g.ellipse(0, 0, r, r * 0.60, rot, 0, Math.PI * 2); g.stroke();
      g.restore();
      // ring studs
      tinyDots(g, 0, 0, r, 6, rot, CYAN, Math.max(0, a) * 0.9, 1.6 + (1 - z) * 1.6);
    }

    // radial spokes
    g.save(); g.globalAlpha = 0.20 * dimA; g.strokeStyle = CYAN; g.lineWidth = 1;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + lt * 0.1;
      g.beginPath(); g.moveTo(Math.cos(a) * 90, Math.sin(a) * 54); g.lineTo(Math.cos(a) * 700, Math.sin(a) * 420); g.stroke();
    }
    g.restore();

    // orbit satellites
    for (let i = 0; i < 3; i++) {
      const a = lt * 1.15 + i * 2.1;
      const rr = 300 + i * 90;
      const x = Math.cos(a) * rr, y = Math.sin(a) * rr * 0.6;
      g.save(); g.fillStyle = CYAN; g.shadowColor = CYAN; g.shadowBlur = 14;
      g.beginPath(); g.arc(x, y, 3 + i, 0, Math.PI * 2); g.fill(); g.restore();
    }

    // reticle
    const rp = easeOutCubic(prog(lt, 0.2, 0.8));
    g.save(); g.globalAlpha = 0.75 * rp * dimA; g.strokeStyle = CYAN; g.lineWidth = 1.5;
    g.beginPath(); g.arc(0, 0, 92 * rp, 0, Math.PI * 2); g.stroke();
    g.beginPath();
    g.moveTo(-128, 0); g.lineTo(-104, 0); g.moveTo(104, 0); g.lineTo(128, 0);
    g.moveTo(0, -128); g.lineTo(0, -104); g.moveTo(0, 104); g.lineTo(0, 128);
    g.stroke(); g.restore();

    g.restore();

    // labels
    text(g, '04 / DEPTH FIELD', 100, 82, { size: 19, color: CYAN, weight: 600, font: MONO, spacing: 2.4, alpha: 0.9 });
    text(g, '纵深', 100, 112, { size: 17, color: DIM, spacing: 6, alpha: 0.85 });
    text(g, 'Z 0.62', W - 100, 82, { size: 19, color: DIM, font: MONO, align: 'right', alpha: 0.75 });
    text(g, 'APERTURE 1.8', W - 100, 112, { size: 15, color: DIM, font: MONO, align: 'right', alpha: 0.6 });

    // approach caption
    const capP = easeOutCubic(prog(lt, 0.5, 1.1));
    text(g, 'APPROACH', cx, H - 118, { size: 18, color: CYAN, weight: 600, spacing: 8, align: 'center', alpha: capP * 0.8 });
    text(g, '接 近', cx, H - 84, { size: 16, color: DIM, spacing: 8, align: 'center', alpha: capP * 0.7 });
  }

  /* ---------------- scene 05 · hero lock (10.20 - 12.60) ---------------- */
  function sceneHero(g, lt, t) {
    background(g, t, { grid: 0.05, warm: 1, cy: H * 0.47 });
    const cx = W / 2, cy = H * 0.47;
    const on = easeOutCubic(prog(lt, 0, 0.35));

    // shockwaves
    for (let k2 = 0; k2 < 3; k2++) {
      const p = easeOutCubic(prog(lt, 0.02 + k2 * 0.09, 1.0 + k2 * 0.09));
      if (p <= 0 || p >= 1) continue;
      g.save(); g.globalAlpha = (1 - p) * 0.42; g.strokeStyle = ORANGE;
      g.lineWidth = 2 + (1 - p) * 4;
      g.beginPath(); g.arc(cx, cy, 110 + p * 760, 0, Math.PI * 2); g.stroke(); g.restore();
    }

    // outer tick ring
    radialTicks(g, cx, cy, 430, 96, lt * 0.42, 12, ORANGE, 0.34 * on, 2, 8);
    radialTicks(g, cx, cy, 470, 40, -lt * 0.30, 8, ORANGE, 0.18 * on, 1.5, 5);

    // brackets snap 1.75 -> 1.0
    const bp = prog(lt, 0.03, 0.28);
    if (bp > 0) {
      const s = lerp(1.75, 1.0, easeOutBack(bp));
      const b = 330 * s, arm = 72, lw = 5;
      g.save(); g.strokeStyle = ORANGE; g.lineWidth = lw; g.lineCap = 'square';
      g.shadowColor = ORANGE; g.shadowBlur = 20; g.globalAlpha = 0.95;
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        const x = cx + sx * b, y = cy + sy * b;
        g.beginPath(); g.moveTo(x - sx * arm, y); g.lineTo(x, y); g.lineTo(x, y - sy * arm); g.stroke();
      }
      g.restore();
      // corner readouts
      g.save(); g.globalAlpha = 0.9; g.fillStyle = ORANGE;
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
        g.fillRect(cx + sx * (b + 26) - 3, cy + sy * b - 3, 6, 6);
      }
      g.restore();
    }

    // hero word, per-letter rise
    const word = 'MOTION';
    g.save(); g.font = `800 178px ${SANS}`;
    const spacing = 12;
    const ws = [...word].map((ch) => g.measureText(ch).width);
    const total = ws.reduce((a, b2) => a + b2, 0) + spacing * (word.length - 1);
    g.restore();
    let px = cx - total / 2;
    for (let i = 0; i < word.length; i++) {
      const p = easeOutExpo(prog(lt, 0.08 + i * 0.045, 0.52 + i * 0.045));
      if (p > 0) {
        g.save();
        g.globalAlpha = p; g.fillStyle = INK;
        g.font = `800 178px ${SANS}`; g.textBaseline = 'middle'; g.textAlign = 'left';
        g.shadowColor = ORANGE; g.shadowBlur = 30 * p;
        g.fillText(word[i], px, cy + 8 + (1 - p) * 64);
        g.restore();
      }
      px += ws[i] + spacing;
    }

    // CJK hero line
    const cp = easeOutCubic(prog(lt, 0.42, 0.85));
    text(g, '动 效 影 片', cx, cy + 132, { size: 46, color: ORANGE, weight: 600, spacing: 12, align: 'center', alpha: cp });
    text(g, 'EVERY FRAME IS CODE', cx, cy + 190, { size: 18, color: INK, font: MONO, spacing: 7, align: 'center', alpha: cp * 0.7 });

    // top banner (state A -> state B)
    const a1 = clamp(cp * (1 - prog(lt, 1.45, 1.65)));
    const a2 = easeOutCubic(prog(lt, 1.5, 1.8));
    if (a1 > 0) {
      text(g, 'TARGET LOCKED / 目标锁定', cx, 210, { size: 22, color: ORANGE, weight: 600, spacing: 6, align: 'center', alpha: a1 });
      g.save(); g.globalAlpha = a1 * 0.4; g.fillStyle = ORANGE;
      g.fillRect(cx - 330, 210 - 1, 90, 2); g.fillRect(cx + 240, 210 - 1, 90, 2); g.restore();
    }
    if (a2 > 0) {
      text(g, 'ENCODE COMPLETE / 编码完成', cx, 210, { size: 22, color: AMBER, weight: 600, spacing: 6, align: 'center', alpha: a2 });
    }

    // side readouts
    const rows = [['GAIN', '98.4'], ['PHASE', '0.72'], ['LOCK', '1.00'], ['SHUTTER', '180°']];
    for (let i = 0; i < rows.length; i++) {
      const p = easeOutCubic(prog(lt, 0.2 + i * 0.06, 0.6 + i * 0.06));
      const y = 392 + i * 74;
      text(g, rows[i][0], 104, y, { size: 15, color: DIM, font: MONO, spacing: 2, alpha: p * 0.8 });
      text(g, rows[i][1], 104, y + 26, { size: 24, color: INK, font: MONO, alpha: p });
      g.save(); g.globalAlpha = p * 0.3; g.fillStyle = ORANGE; g.fillRect(104, y + 44, 90 * p, 2); g.restore();
    }
    for (let i = 0; i < 4; i++) {
      const p = easeOutCubic(prog(lt, 0.24 + i * 0.06, 0.64 + i * 0.06));
      const r2 = mulberry32(90 + i * 17);
      text(g, (r2() * 1000).toFixed(1), W - 104, 392 + i * 74, { size: 24, color: INK, font: MONO, align: 'right', alpha: p });
      const tick = Math.floor(lt * 9);
      const r3 = mulberry32(700 + i * 31 + tick * 5);
      g.save(); g.globalAlpha = p * 0.3; g.fillStyle = ORANGE;
      g.fillRect(W - 194, 392 + i * 74 + 20, 90 * (0.4 + r3() * 0.6), 2); g.restore();
    }

    // scanner across the word
    const sp = prog(lt, 0.05, 0.5);
    if (sp > 0 && sp < 1) {
      const y = cy - 130 + 300 * easeInOutCubic(sp);
      const grd = g.createLinearGradient(0, y - 60, 0, y + 60);
      grd.addColorStop(0, 'rgba(255,106,0,0)');
      grd.addColorStop(0.5, 'rgba(255,150,60,0.28)');
      grd.addColorStop(1, 'rgba(255,106,0,0)');
      g.save(); g.globalCompositeOperation = 'lighter';
      g.fillStyle = grd; g.fillRect(cx - 520, y - 60, 1040, 120); g.restore();
    }

    // bottom tag
    text(g, 'LOCK 100.0%', cx, H - 84, { size: 16, color: DIM, font: MONO, spacing: 3, align: 'center', alpha: 0.7 });
  }

  /* ---------------- scene 06 · end card (12.60 - 15.00) ---------------- */
  function sceneEnd(g, lt, t) {
    background(g, t, { grid: 0.05, cy: H * 0.40 });
    const cx = W / 2, cy = H * 0.38;
    const on = easeOutCubic(prog(lt, 0, 0.7));

    // mark: slow arcs + brackets
    const rot = t * 0.14;
    arcAt(g, cx, cy, 104, -Math.PI / 2, Math.PI * 1.35, on, CYAN, 2.5, 0.9, 14);
    arcAt(g, cx, cy, 132, Math.PI * 0.15, Math.PI * 0.8, on, CYAN, 1.6, 0.55, 8);
    radialTicks(g, cx, cy, 150, 48, rot, 7, CYAN, 0.28 * on, 1.5, 6);
    const br = 202, arm = 34;
    g.save(); g.globalAlpha = 0.42 * on; g.strokeStyle = CYAN; g.lineWidth = 2;
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = cx + sx * br, y = cy + sy * br;
      g.beginPath(); g.moveTo(x - sx * arm, y); g.lineTo(x, y); g.lineTo(x, y - sy * arm); g.stroke();
    }
    g.restore();
    // breathing core
    const pulse = (Math.sin(lt * 2.0) + 1) / 2;
    const gl = g.createRadialGradient(cx, cy, 2, cx, cy, 90);
    gl.addColorStop(0, `rgba(0,229,255,${0.35 + 0.2 * pulse})`);
    gl.addColorStop(1, 'rgba(0,229,255,0)');
    g.fillStyle = gl; g.fillRect(cx - 92, cy - 92, 184, 184);

    // drifting particles (deterministic)
    for (let i = 0; i < 22; i++) {
      const r2 = mulberry32(500 + i * 91);
      const bx = r2() * W, by = r2() * H, sp = 8 + r2() * 22;
      const x = bx + Math.sin(lt * 0.4 + i) * 12;
      const y = ((by - lt * sp) % H + H) % H;
      g.save(); g.globalAlpha = 0.10 + r2() * 0.18; g.fillStyle = CYAN;
      g.beginPath(); g.arc(x, y, 1 + r2() * 1.6, 0, Math.PI * 2); g.fill(); g.restore();
    }

    // wordmark
    const wp = easeOutCubic(prog(lt, 0.2, 0.95));
    text(g, 'CODE-MOTION-VIDEO', cx, cy + 262, { size: 46, color: INK, weight: 700, spacing: 13, align: 'center', alpha: wp });
    const lp = easeOutCubic(prog(lt, 0.45, 1.1));
    g.save(); g.globalAlpha = lp * 0.5; g.fillStyle = CYAN;
    g.fillRect(cx - 190, cy + 292, 380 * lp, 1); g.restore();
    text(g, '1920×1080 · 30 FPS · H.264 · BT.709', cx, cy + 330, { size: 19, color: DIM, font: MONO, spacing: 3, align: 'center', alpha: lp * 0.9 });
    const cjp = easeOutCubic(prog(lt, 0.6, 1.25));
    text(g, '逐帧确定性渲染 · 无随机数 · 可复现', cx, cy + 382, { size: 26, color: CYAN, weight: 400, spacing: 4, align: 'center', alpha: cjp * 0.85 });

    // footer rail
    const fp = easeOutCubic(prog(lt, 0.5, 1.2));
    g.save(); g.globalAlpha = fp * 0.35; g.strokeStyle = CYAN; g.lineWidth = 1;
    g.beginPath(); g.moveTo(300, H - 112); g.lineTo(1620, H - 112); g.stroke();
    for (let i = 0; i <= 24; i++) {
      const x = 300 + (i / 24) * 1320;
      g.beginPath(); g.moveTo(x, H - 112); g.lineTo(x, H - 112 + (i % 4 === 0 ? 10 : 5)); g.stroke();
    }
    g.restore();
    text(g, '15.0 s', 300, H - 74, { size: 16, color: DIM, font: MONO, spacing: 2, alpha: fp * 0.8 });
    text(g, 'END OF SAMPLE', 1620, H - 74, { size: 16, color: DIM, font: MONO, spacing: 2, align: 'right', alpha: fp * 0.8 });
  }

  /* ---------------- timeline ---------------- */
  const SCENES = [
    { start: 0.0, draw: sceneBoot },
    { start: 2.6, draw: sceneData },
    { start: 5.4, draw: sceneType },
    { start: 8.0, draw: sceneDepth },
    { start: 10.2, draw: sceneHero },
    { start: 12.6, draw: sceneEnd },
  ];
  const CUTS = [
    { at: 2.60, dur: 0.28, type: 'scan', from: 0, to: 1 },
    { at: 5.40, dur: 0.16, type: 'glitch', from: 1, to: 2 },
    { at: 8.00, dur: 0.30, type: 'stripe', from: 2, to: 3 },
    { at: 10.20, dur: 0.13, type: 'flash', from: 3, to: 4 },
    { at: 12.60, dur: 0.36, type: 'slit', from: 4, to: 5 },
  ];
  const DURATION = 15.0, FPS = 30;

  const bufA = document.createElement('canvas'); bufA.width = W; bufA.height = H;
  const bufB = document.createElement('canvas'); bufB.width = W; bufB.height = H;
  const ga = bufA.getContext('2d');
  const gb = bufB.getContext('2d');

  function drawScene(g, idx, t) {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, W, H);
    SCENES[idx].draw(g, t - SCENES[idx].start, t);
  }

  function composite(cut, p) {
    const cx = W / 2, cy = H / 2;
    if (cut.type === 'scan') {
      const e = easeInOutCubic(p);
      ctx.drawImage(bufA, 0, 0);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, W, H * e); ctx.clip();
      ctx.drawImage(bufB, 0, 0);
      ctx.restore();
      const y = H * e;
      const grd = ctx.createLinearGradient(0, y - 80, 0, y + 80);
      grd.addColorStop(0, 'rgba(0,229,255,0)');
      grd.addColorStop(0.5, 'rgba(150,244,255,0.35)');
      grd.addColorStop(1, 'rgba(0,229,255,0)');
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = grd; ctx.fillRect(0, y - 80, W, 160);
      ctx.fillStyle = 'rgba(210,252,255,0.85)'; ctx.fillRect(0, y - 1, W, 2);
      ctx.restore();
    } else if (cut.type === 'stripe') {
      const e = easeInOutCubic(p);
      const N = 16, sw = W / N;
      ctx.drawImage(bufA, 0, 0);
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i < N; i++) {
        const pi = clamp((e - (i % 8) * 0.02) / (1 - 7 * 0.02));
        if (pi > 0) ctx.rect(i * sw, 0, sw * pi, H);
      }
      ctx.clip();
      ctx.drawImage(bufB, 0, 0);
      ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = CYAN;
      for (let i = 0; i < N; i++) {
        const pi = clamp((e - (i % 8) * 0.02) / (1 - 7 * 0.02));
        if (pi > 0 && pi < 1) ctx.fillRect(i * sw + sw * pi - 1, 0, 2, H);
      }
      ctx.restore();
    } else if (cut.type === 'glitch') {
      ctx.drawImage(bufA, 0, 0);
      const N = 12, sh = H / N;
      for (let k = 0; k < N; k++) {
        const r = mulberry32(900 + k * 37)();
        const reveal = clamp(p * 1.35 - r * 0.35);
        if (reveal <= 0) continue;
        const dx = (r - 0.5) * 150 * (1 - p);
        ctx.save(); ctx.globalAlpha = reveal;
        ctx.drawImage(bufB, 0, k * sh, W, sh, dx, k * sh, W, sh);
        ctx.restore();
      }
      ctx.save(); ctx.globalAlpha = (1 - p) * 0.35; ctx.fillStyle = CYAN;
      ctx.fillRect(0, 0, W, H); ctx.restore();
    } else if (cut.type === 'flash') {
      const e = easeOutCubic(p);
      const s = 1 + 0.055 * (1 - e);
      ctx.save();
      ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy);
      ctx.drawImage(bufB, 0, 0);
      ctx.restore();
      ctx.save(); ctx.globalAlpha = Math.pow(1 - p, 1.9) * 0.9; ctx.fillStyle = '#fff8f2';
      ctx.fillRect(0, 0, W, H); ctx.restore();
    } else if (cut.type === 'slit') {
      const e = easeInOutCubic(p);
      ctx.drawImage(bufA, 0, 0);
      ctx.save(); ctx.globalAlpha = 0.42 * e; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
      const hh = Math.max(2, H * e);
      ctx.save();
      ctx.beginPath(); ctx.rect(0, cy - hh / 2, W, hh); ctx.clip();
      ctx.drawImage(bufB, 0, 0);
      ctx.restore();
      ctx.save(); ctx.globalAlpha = 0.8 * (1 - e); ctx.fillStyle = CYAN;
      ctx.fillRect(0, cy - hh / 2 - 1, W, 2); ctx.fillRect(0, cy + hh / 2 - 1, W, 2);
      ctx.restore();
    }
  }

  function post(t) {
    // scanlines
    ctx.save(); ctx.globalAlpha = 0.055; ctx.fillStyle = '#000';
    for (let y = 0; y < H; y += 3) ctx.fillRect(0, y, W, 1);
    ctx.restore();
    // film grain / dither
    ctx.save(); ctx.globalAlpha = 0.45; ctx.globalCompositeOperation = 'overlay';
    ctx.drawImage(noise, 0, 0); ctx.restore();
    // vignette
    const vg = ctx.createRadialGradient(W / 2, H * 0.47, 300, W / 2, H * 0.47, 1180);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.58)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    // running timecode, fades out before the end hold
    const tcA = 0.34 * (1 - easeInOutCubic(prog(t, 13.2, 13.85)));
    if (tcA > 0.002) {
      const s = t.toFixed(2).padStart(5, '0');
      text(ctx, `T+${s}s`, W - 100, H - 40, { size: 15, color: DIM, font: MONO, align: 'right', spacing: 1, alpha: tcA });
      text(ctx, 'REC', 100, H - 40, { size: 15, color: DIM, font: MONO, spacing: 2, alpha: tcA });
      ctx.save(); ctx.globalAlpha = tcA; ctx.fillStyle = ORANGE;
      ctx.beginPath(); ctx.arc(76, H - 40, 3, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }

  /* ---------------- frame renderer ---------------- */
  window.renderAt = (t) => {
    const tt = clamp(t, 0, DURATION - 1e-6);
    let idx = 0;
    for (let i = 0; i < CUTS.length; i++) if (tt >= CUTS[i].at) idx = CUTS[i].to;
    let cut = null;
    for (const c of CUTS) if (tt >= c.at && tt < c.at + c.dur) cut = c;

    if (!cut) {
      drawScene(ctx, idx, tt);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
    } else {
      drawScene(ga, cut.from, tt);
      drawScene(gb, cut.to, tt);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      composite(cut, prog(tt, cut.at, cut.at + cut.dur));
    }
    post(tt);
    return Promise.resolve();
  };

  window.DEMO = { width: W, height: H, fps: FPS, duration: DURATION, motionBlur: { samples: 2, shutter: 0.5 } };

  /* fonts must be resolved before __ready so no frame renders tofu */
  const probe = '动效影片每一帧都是代码确定性渲染无随机数可复现';
  Promise.all([
    document.fonts.load(`400 34px "Noto Sans CJK SC"`, probe),
    document.fonts.load(`500 34px "Noto Sans CJK SC"`, probe),
    document.fonts.load(`600 46px "Noto Sans CJK SC"`, probe),
    document.fonts.load(`700 46px "Noto Sans CJK SC"`, probe),
    document.fonts.load(`800 178px "Noto Sans CJK SC"`, 'MOTION'),
    document.fonts.load(`400 20px "DejaVu Sans Mono"`, '0123456789'),
    document.fonts.load(`500 21px "DejaVu Sans Mono"`, 'SYS//'),
  ]).catch(() => {}).then(() => { window.__ready = true; });
})();
