#!/usr/bin/env node
// Deterministic HTML/CSS/JS -> MP4 renderer.
//
// The project page must define, before setting window.__ready = true:
//   window.DEMO = { width, height, fps, duration, motionBlur?:{samples,shutter} }  // optional
//   window.renderAt = async (t) => { /* draw frame at time t in seconds */ }
// Anything driven by CSS/WAAPI is seeked to t automatically.
//
// Usage:
//   node render-html.mjs <projectDir>                    # -> <projectDir>/out/video.mp4
//   node render-html.mjs <projectDir> --stills 0.5,2,4.2  # PNG stills -> out/stills/
//   options: --out --page --w --h --fps --duration --scale --crf --from --to
//            --mb (motion-blur samples) --shutter --audio --noaudio --query k=v
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { resolveFfmpeg, resolveBrowser, startServer, ffmpegRun, writeAsync, parseArgs } from './lib/runtime.mjs';

async function main() {
  const args = parseArgs(process.argv.slice(2), {});
  const projectDir = path.resolve(args._[0] || '.');
  if (!fs.existsSync(path.join(projectDir, 'index.html')) && !args.page) {
    console.error('error: no index.html in ' + projectDir + ' (use --page other.html)');
    process.exit(1);
  }
  const ffmpegPath = resolveFfmpeg();
  const browserPath = resolveBrowser();

  let puppeteer;
  try { puppeteer = (await import('puppeteer-core')).default; }
  catch { console.error('error: puppeteer-core missing. Run: npm install  (inside the skill scripts/ folder)'); process.exit(1); }

  const srv = await startServer(projectDir);
  const port = srv.address().port;
  const pageName = args.page || 'index.html';
  const url = `http://127.0.0.1:${port}/${pageName}${args.query ? '?' + args.query : ''}`;

  const launchArgs = [
    '--no-sandbox', '--disable-gpu-watchdog', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu',
    '--font-render-hinting=none', '--disable-lcd-text', '--force-color-profile=srgb',
    '--disable-background-timer-throttling', '--disable-gpu-vsync', '--disable-frame-rate-limit',
    '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows',
    '--autoplay-policy=no-user-gesture-required', '--hide-scrollbars', '--mute-audio',
  ];
  const launch = () => puppeteer.launch({ executablePath: browserPath, headless: true, protocolTimeout: 600000, args: launchArgs });

  const browser = await launch();
  try {
    // Probe config.
    const probePage = await browser.newPage();
    await probePage.setViewport({ width: 1920, height: 1080 });
    probePage.on('pageerror', (e) => console.log('[page error] ' + e.message));
    await probePage.goto(url, { waitUntil: 'load', timeout: 180000 });
    await probePage.waitForFunction('window.__ready === true', { timeout: 300000, polling: 100 });
    const cfg = await probePage.evaluate(() => window.DEMO || {});
    await probePage.close();

    const W = +(args.w || cfg.width || 1920);
    const H = +(args.h || cfg.height || 1080);
    const FPS = +(args.fps || cfg.fps || 30);
    const DUR = +(args.duration || cfg.duration || 10);
    const MB = Math.max(1, +(args.mb || (cfg.motionBlur && cfg.motionBlur.samples) || 1));
    const SHUTTER = +(args.shutter ?? (cfg.motionBlur && cfg.motionBlur.shutter) ?? 0.5);
    const SCALE = +(args.scale || 1);
    const outDir = path.join(projectDir, 'out');
    fs.mkdirSync(outDir, { recursive: true });

    const openPage = async () => {
      const page = await browser.newPage();
      await page.setViewport({ width: W, height: H, deviceScaleFactor: SCALE });
      page.on('pageerror', (e) => console.log('[page error] ' + e.message));
      await page.goto(url, { waitUntil: 'load', timeout: 180000 });
      await page.waitForFunction('window.__ready === true', { timeout: 300000, polling: 100 });
      await page.evaluate(() => document.fonts && document.fonts.ready);
      return page;
    };
    const seek = (page, t) => page.evaluate(async (t) => {
      for (const a of document.getAnimations()) { try { a.pause(); a.currentTime = t * 1000; } catch {} }
      if (typeof window.renderAt === 'function') await window.renderAt(t);
    }, t);
    const shot = (page) => page.screenshot({ type: 'png', clip: { x: 0, y: 0, width: W, height: H }, optimizeForSpeed: true, captureBeyondViewport: false });

    if (args.stills) {
      const ts = String(args.stills).split(',').map(Number);
      const page = await openPage();
      const sd = path.join(outDir, 'stills');
      fs.mkdirSync(sd, { recursive: true });
      for (const t of ts) {
        await seek(page, t);
        const f = path.join(sd, `t${t.toFixed(2).padStart(6, '0')}.png`);
        fs.writeFileSync(f, await shot(page));
        console.log(f);
      }
      await page.close();
      return;
    }

    const totalFrames = Math.round(DUR * FPS);
    const f0 = Math.round(+(args.from || 0) * FPS);
    const f1 = Math.min(totalFrames, Math.round(+(args.to || DUR) * FPS));
    const out = path.resolve(args.out || path.join(outDir, 'video.mp4'));
    fs.mkdirSync(path.dirname(out), { recursive: true });
    const audio = args.audio ? path.resolve(args.audio)
      : (fs.existsSync(path.join(outDir, 'audio.wav')) ? path.join(outDir, 'audio.wav')
        : fs.existsSync(path.join(projectDir, 'audio.wav')) ? path.join(projectDir, 'audio.wav') : null);

    const t0 = Date.now();
    console.log(`render ${path.basename(projectDir)}: ${W}x${H}@${FPS}fps frames ${f0}-${f1} mb=${MB}${audio ? ' +audio' : ''}`);

    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cmv-'));
    const segFile = path.join(tmp, 'seg.mkv');
    const vf = MB > 1
      ? `tmix=frames=${MB},select='eq(mod(n\\,${MB})\\,${MB - 1})',setpts=N/(${FPS}*TB)`
      : 'null';
    const ff = ffmpegRun(ffmpegPath, [
      '-f', 'image2pipe', '-framerate', String(FPS * MB), '-c:v', 'png', '-i', '-',
      '-vf', vf, '-r', String(FPS), '-c:v', 'ffv1', '-level', '3', '-pix_fmt', 'bgr0', segFile,
    ]);

    const page = await openPage();
    let done = 0;
    for (let f = f0; f < f1; f++) {
      for (let s = 0; s < MB; s++) {
        const t = MB > 1 ? Math.max(0, (f + SHUTTER * ((s + 0.5) / MB - 0.5)) / FPS) : f / FPS;
        await seek(page, t);
        await writeAsync(ff.p.stdin, await shot(page));
      }
      done++;
      if (done % 30 === 0) {
        const el = (Date.now() - t0) / 1000;
        console.log(`  ${done}/${f1 - f0} frames ${el.toFixed(1)}s (${(el / done).toFixed(2)}s/frame)`);
      }
    }
    ff.p.stdin.end();
    await ff.done;
    await page.close();

    const enc = ['-i', segFile];
    if (audio && !args.noaudio) enc.push('-i', audio);
    enc.push('-map', '0:v:0');
    if (audio && !args.noaudio) enc.push('-map', '1:a:0', '-af', 'apad', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-shortest');
    enc.push('-c:v', 'libx264', '-preset', args.preset || 'medium', '-crf', String(args.crf || 18),
      '-pix_fmt', 'yuv420p', '-profile:v', 'high', '-movflags', '+faststart',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', out);
    await ffmpegRun(ffmpegPath, enc).done;
    fs.rmSync(tmp, { recursive: true, force: true });
    console.log(`done -> ${out}  (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
  } finally {
    await browser.close();
    srv.close();
  }
}

main().catch((e) => { console.error('render failed:', e.message); process.exit(1); });
