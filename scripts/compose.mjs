#!/usr/bin/env node
// Compose segments from ANY engine (HTML renderer, Remotion, Manim, Blender)
// into ONE film: unify resolution, fps, pixel format, square pixels and BT.709
// color, then concat (hard cuts) or crossfade.
//
// Usage:
//   node compose.mjs --out final.mp4 --w 1920 --h 1080 --fps 30 seg1.mp4 seg2.mp4 ...
//   node compose.mjs --manifest film.json
//   options: --xfade 0.5   (crossfade seconds; 0 = hard cuts)  --crf 18 --noaudio
//
// Manifest (all fields optional except src):
// {
//   "width": 1920, "height": 1080, "fps": 30, "xfade": 0,
//   "segments": [
//     { "src": "out/intro.mp4", "in": 0, "out": 3.0 },
//     { "src": "out/body.mp4" },
//     { "src": "out/math.mp4", "in": 1.2, "out": 5.0 }
//   ]
// }
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import { resolveFfmpeg, ffmpegRun, probe, parseArgs } from './lib/runtime.mjs';

function pad2(n) { return String(n).padStart(2, '0'); }

async function main() {
  const args = parseArgs(process.argv.slice(2), {});
  const ffmpegPath = resolveFfmpeg();

  let manifest;
  if (args.manifest) manifest = JSON.parse(fs.readFileSync(path.resolve(args.manifest), 'utf8'));
  else manifest = { segments: args._.map((s) => ({ src: s })) };

  const W = +(args.w || manifest.width || 1920);
  const H = +(args.h || manifest.height || 1080);
  const FPS = +(args.fps || manifest.fps || 30);
  const CRF = String(args.crf || 18);
  const XF = +(args.xfade ?? manifest.xfade ?? 0);
  const wantAudio = !args.noaudio;
  const segs = (manifest.segments || []).map((s) => ({ ...s, src: path.resolve(s.src) }));
  if (segs.length === 0) { console.error('error: no segments'); process.exit(1); }
  for (const s of segs) if (!fs.existsSync(s.src)) { console.error('error: missing ' + s.src); process.exit(1); }
  const out = path.resolve(args.out || manifest.out || 'out/film.mp4');
  fs.mkdirSync(path.dirname(out), { recursive: true });

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'cmv-compose-'));
  const normalize = async (s, i) => {
    const info = await probe(ffmpegPath, s.src);
    if (!info.hasVideo) throw new Error('no video stream in ' + s.src);
    const start = +(s.in || 0);
    const dur = (s.out != null ? +s.out : info.duration) - start;
    const file = path.join(tmp, `n${pad2(i)}.mp4`);
    const vf = `scale=${W}:${H}:force_original_aspect_ratio=decrease,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=black,fps=${FPS},setsar=1,format=yuv420p`;
    const a = ['-hide_banner', '-loglevel', 'error', '-y'];
    if (start > 0) a.push('-ss', String(start));
    if (dur > 0) a.push('-t', String(dur));
    a.push('-i', s.src);
    if (!info.hasAudio || !wantAudio) a.push('-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000');
    a.push('-vf', vf);
    a.push('-map', '0:v:0');
    if (info.hasAudio && wantAudio) a.push('-map', '0:a:0');
    else a.push('-map', '1:a:0');
    a.push('-c:v', 'libx264', '-preset', 'medium', '-crf', CRF, '-pix_fmt', 'yuv420p',
      '-profile:v', 'high', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709');
    a.push('-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-ac', '2', '-shortest', file);
    await ffmpegRun(ffmpegPath, a).done;
    return { file, dur };
  };

  console.log(`compose ${segs.length} segment(s) -> ${W}x${H}@${FPS} ${XF > 0 ? 'xfade ' + XF + 's' : 'hard cuts'}`);
  const norm = [];
  for (let i = 0; i < segs.length; i++) {
    process.stdout.write(`  normalize ${i + 1}/${segs.length}: ${path.basename(segs[i].src)}\n`);
    norm.push(await normalize(segs[i], i));
  }

  if (XF > 0 && norm.length > 1) {
    const inputs = [];
    norm.forEach((n) => inputs.push('-i', n.file));
    let fc = '';
    let vprev = '0:v', aprev = '0:a';
    let acc = norm[0].dur;
    for (let k = 1; k < norm.length; k++) {
      const offset = acc - XF;
      const vout = `v${k}`, aout = `a${k}`;
      fc += `[${vprev}][${k}:v]xfade=transition=fade:duration=${XF}:offset=${offset.toFixed(3)}[${vout}];`;
      fc += `[${aprev}][${k}:a]acrossfade=d=${XF}:c1=tri:c2=tri[${aout}];`;
      vprev = vout; aprev = aout;
      acc = acc + norm[k].dur - XF;
    }
    await ffmpegRun(ffmpegPath, [...inputs, '-filter_complex', fc,
      '-map', `[${vprev}]`, '-map', `[${aprev}]`,
      '-c:v', 'libx264', '-preset', 'medium', '-crf', CRF, '-pix_fmt', 'yuv420p',
      '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709',
      '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-movflags', '+faststart', out]).done;
  } else {
    const list = path.join(tmp, 'list.txt');
    fs.writeFileSync(list, norm.map((n) => `file '${n.file.replace(/'/g, "'\\''")}'`).join('\n'));
    await ffmpegRun(ffmpegPath, ['-f', 'concat', '-safe', '0', '-i', list, '-c', 'copy',
      '-movflags', '+faststart', out]).done;
  }

  fs.rmSync(tmp, { recursive: true, force: true });
  const size = fs.statSync(out).size;
  console.log(`done -> ${out} (${(size / 1048576).toFixed(1)} MB)`);
}

main().catch((e) => { console.error('compose failed:', e.message); process.exit(1); });
