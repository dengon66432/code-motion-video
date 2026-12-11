# Pipeline · three engines → one film

A film is assembled from segments, each produced by the engine that fits best,
then normalised and composited into one MP4.

## 1 · Engine division (per segment)

| Segment | Engine | Why |
|---------|--------|-----|
| Cover / thumbnail | Remotion (`remotion still`) | pixel-perfect type, reusable components |
| Intro / outro | Remotion | sequence assembly, transitions, one identity |
| Final assembly & overlays | Remotion (`Assembly`) **or** `compose.mjs` | one timeline; crossfades/overlays |
| Math / formula derivation | Manim | LaTeX typesetting, geometric rigour, transforms |
| All other visuals & transitions | HTML/CSS/JS + headless capture | richest expressiveness (Canvas/WebGL), fast iteration |

Rules of thumb:
- Text/logos must stay crisp & editable → **Remotion** or **HTML** (vector), never a video model.
- Equations, proofs, coordinate geometry → **Manim**.
- Anything bespoke (HUD, liquid, particles, 3D-ish depth) → **HTML/CSS/JS** with Canvas/WebGL.
- If unsure, default to HTML; escalate to Remotion only when it needs app-like composition, to Manim only for real math.

## 2 · Unify output (the contract every engine must meet)

All segments end up identical before joining — this is non-negotiable:

| Field | Value |
|-------|-------|
| Resolution | 1920×1080 (or agreed portrait/square) |
| FPS | 30 (or agreed) |
| Pixel format | yuv420p, SAR 1:1 |
| Colour | BT.709 primaries/transfer/matrix |
| Audio | AAC 48 kHz stereo |
| Container | .mp4 (H.264) |

`compose.mjs` enforces all of the above per segment (`scale`+`pad`, `fps`,
`setsar=1`, `format=yuv420p`, BT.709 flags, silent-audio injection), then either
hard-cut concat or `xfade`.

## 3 · End-to-end steps

> **安装依赖前先征得用户同意**（`npm install` / `pip install` / `npx …` / Remotion / Manim / LaTeX）。
> `doctor.mjs` 是只读检查，可直接运行；任何实际安装都先问用户。

**0 · Env check**
```bash
node scripts/doctor.mjs
```
Core (Node + ffmpeg + browser + puppeteer-core) must be OK. Remotion/Manim only
if used.

**1 · Scaffold**
```bash
node scripts/new-project.mjs my-film            # copies assets/starter
```

**2 · Direct (paper first)**
Write the cue sheet (`references/rhythm.md` §9), pick a style
(`references/styles.md`), fill the style card (`references/prompt-template.md`).
Decide the engine split from §1.

**3 · Key stills (HTML segment)**
```bash
node scripts/render-html.mjs my-film --stills 0.5,2.4,4.8,6.2
```
Open the PNGs; fix composition/type before animating. Stills first, motion second.

**4 · Animate & preview (HTML)**
```bash
node scripts/render-html.mjs my-film --duration 3 --scale 0.5   # fast preview
```

**5 · Final render per engine**
```bash
# HTML segment → out/video.mp4
node scripts/render-html.mjs my-film

# Remotion: cover / intro / outro
cd assets/remotion && npm install
npx remotion render Intro  out/intro.mp4
npx remotion render Outro  out/outro.mp4
npx remotion still Cover   out/cover.png

# Manim: math segment
pip install -r assets/manim/requirements.txt
manim -qh --resolution 1920,1080 --fps 30 assets/manim/formula_scene.py FormulaDerivation
# → media/videos/formula_scene/1080p30/FormulaDerivation.mp4
```

**6 · Composite into one film**
```bash
node scripts/compose.mjs --out out/film.mp4 --w 1920 --h 1080 --fps 30 \
  out/intro.mp4 out/body.mp4 out/math.mp4 out/outro.mp4
# with crossfades:
node scripts/compose.mjs --manifest film.json      # {"xfade":0.5,"segments":[...]}
```

**7 · QC & deliver**
- Probe: exact duration, resolution, fps, audio present, loudness.
- Watch once at 1× and once frame-by-frame on the fastest moves.
- Check the craft checklist (`references/prompt-template.md`).
- Deliver `film.mp4` + a short report (concept, beat sheet, engine plan, check numbers, top-3 weaknesses).

## 4 · Audio (optional but recommended)

- Music: an original bed from free/CC0 sample libraries, or generate a simple
  tone/beat with ffmpeg for a placeholder.
- Narration: text-to-speech is fine; keep it consistent across segments.
- Mux: the HTML renderer picks up `out/audio.wav` automatically; otherwise pass
  `--audio`; `compose.mjs` carries audio through.

## 5 · Troubleshooting

| Symptom | Fix |
|---------|-----|
| `ffmpeg not found` | `winget install Gyan.FFmpeg` or `pip install imageio-ffmpeg`, or `set FFMPEG=...` |
| `No Chromium browser` | install Chrome/Edge, or `set MG_CHROME=<path>` |
| `puppeteer-core missing` | `cd scripts && npm install` |
| Render works, encode fails | ensure output dir exists (handled) and ffmpeg path is valid |
| Manim: LaTeX errors | install MiKTeX/TeX Live; use `MathTex` only with valid LaTeX |
| Remotion: no Chromium | Remotion downloads its own; allow network on first render |
| Segments won't concat | run through `compose.mjs` (it normalises); never concat raw mixed files |
| Text looks tofu/□ | embed a font that has the glyphs; don't rely on fallbacks |

## 6 · Determinism checklist
- No `Math.random()` / `Date.now()` / real clocks in `renderAt`.
- Seed every random source.
- Text loaded before `window.__ready = true` (fonts awaited by the renderer).
- Same code → identical frames every run.
