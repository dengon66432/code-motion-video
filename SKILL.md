---
name: code-motion-video
description: 用代码制作动效视频（motion graphics）。当用户要做 MG 动效短片、10 秒成片、片头片尾、HUD 动效、数学公式动画，或把 HTML/CSS/JS、Canvas、WebGL、Remotion、Manim 的动画逐帧渲染并合成成 MP4 时使用。默认 HTML 逐帧截取加 ffmpeg 合成。不用于纯视频模型生成或已有素材剪辑。
---

# Code Motion Video

Make motion-design films where **every frame is code**. Three engines, one film:
HTML/CSS/JS for most visuals, Remotion for cover/intro/outro/assembly, Manim for
math. Deterministic: same code → identical frames → render → composite → MP4.

Read these when you need depth (load on demand, don't preload):
- `references/pipeline.md` — three-engine division, output-unification contract, full step-by-step, troubleshooting.
- `references/shot-library.md` — **题材库**: 124 shot recipes from video-shotcraft in 10 categories, with a selection guide. Pick shots here first.
- `references/styles.md` — 15 style grammars (palette, motion, technique, use).
- `references/rhythm.md` — timing/easing/cadence/cue-sheet/self-score spec.
- `references/principles.md` — 12 animation principles + determinism rules + diagnosis.
- `references/prompt-template.md` — style card + full director prompt.

## When to use
Use for MG动效片、10秒成片、片头片尾、HUD动效、数据/信息动画、数学公式动画、
logo motion、把网页动画导出成 MP4。Not for photoreal video models (Runway/Veo/Sora)
or trimming existing footage.

## Engine split (decide up front)
| Segment | Engine |
|---------|--------|
| Cover · intro · outro · final assembly | **Remotion** |
| Math · formula derivation | **Manim** |
| All other visuals & transitions | **HTML/CSS/JS + headless capture** |

If unsure, default to HTML; escalate to Remotion for app-like composition, to
Manim only for real math. Justify any deviation.

## 选题：优先从题材库选
When the user wants a product promo / launch / site motion / feature showcase /
data story / opening / outro **and has not pinned a style**, first select shots
from `references/shot-library.md` (10 categories, 124 recipes):
1. Map beats to categories with the selection guide.
2. Pick 1–3 shots per beat; alternate calm/punchy — never two high-energy cards back-to-back.
3. Write a storyboard: `recipe · durationInFrames · copy/assets · handoff`.
4. Instantiate in Remotion via `Storyboard` — `recipe` slug maps to a component in
   `assets/remotion/src/shots/registry.ts`; add a component for any new slug.
Only skip the library when the user gives a specific style/visual spec or a
non-Remotion target that the library can't serve.

## 依赖安装：先问，勿擅自安装
Any step that needs installing a dependency — `npm install`, `pip install`,
`npx …`, Remotion/Manim/LaTeX setup — **ask the user for approval first**. Do not
auto-install. Read-only checks (`node scripts/doctor.mjs`) are fine.

## Quick start
Paths below are relative to **this skill's directory** — `cd` into it first, or
prefix each command with the skill's absolute path.
```bash
# 1. check toolchain (Node + ffmpeg + Chromium + puppeteer-core)
node scripts/doctor.mjs

# 2. scaffold a project from the working starter
node scripts/new-project.mjs my-film

# 3. key stills first, then a fast preview, then the full render
node scripts/render-html.mjs my-film --stills 0.5,2.4,4.8,6.2
node scripts/render-html.mjs my-film --duration 3 --scale 0.5
node scripts/render-html.mjs my-film                 # -> my-film/out/video.mp4

# 4. Remotion / Manim segments (only if used) — ASK before installing deps
#    after approval: cd assets/remotion && npm install && npx remotion render Storyboard out/story.mp4
manim -qh --resolution 1920,1080 --fps 30 assets/manim/formula_scene.py FormulaDerivation

# 5. composite every segment into one film (normalises WxH, fps, colour, audio)
node scripts/compose.mjs --out out/film.mp4 --w 1920 --h 1080 --fps 30 \
  out/intro.mp4 out/body.mp4 out/math.mp4 out/outro.mp4
```

All scripts live in `scripts/`. Run `node scripts/<name>.mjs --help`-style by
reading the header comment at the top of each file; `render-html.mjs`,
`compose.mjs`, `doctor.mjs`, `new-project.mjs`.

## The one contract (HTML films)
A film page (`index.html` + `film.js`) must define, before `window.__ready = true`:
```js
window.DEMO = { width:1920, height:1080, fps:30, duration:10, motionBlur:{samples:2,shutter:0.5} };
window.renderAt = async (t) => { /* draw frame at t seconds — pure function of t */ };
window.__ready = true;
```
Deterministic rules: no `Math.random()`/`Date.now()`; seed all randomness
(`mulberry32`); closed-form or precomputed physics; await fonts before `__ready`.
See `assets/starter/film.js` for a full HUD example with an easing kit and cue sheet.

## Workflow (do this order)
1. **Cue sheet first** — beats + hit times (`references/rhythm.md` §9). Picture and sound both read it.
2. **Pick a style** — commit to one grammar (`references/styles.md`).
3. **Key stills before motion** — render 6–10 stills, open them, fix composition/typography.
4. **Animate per engine** — preview at `--scale 0.5`, step through fast moves frame by frame.
5. **Render each segment** to the same output spec.
6. **Composite** with `compose.mjs` (never raw-concat mixed files).
7. **QC** — exact duration/resolution/fps, audio present, no black frames, no tofu,
   no banding; self-score ≥9 and fix the lowest axis (`references/prompt-template.md`).

## Defaults to hold
1920×1080 · 30 fps · H.264 yuv420p BT.709 CRF 18 · AAC 48 kHz · −14 LUFS / ≤ −1 dBTP.
Portrait 1080×1920 and 24 fps are fine — change `Output` and pass `--w/--h/--fps`.
Hook in first 0.5 s · hero moment at 60–75% · hold end frame 0.8–1.2 s.

## Templates
- `assets/starter/` — working Canvas HUD film (renderAt contract, easing, cue sheet). Copy via `new-project.mjs`.
- `assets/remotion/` — `Cover`/`Intro`/`Outro` title cards + `Storyboard` (renders a list of library shot recipes by slug) + `Assembly` (place pre-rendered segments on one timeline). Shot components live in `src/shots/`; map new recipes in `src/shots/registry.ts`.
- `assets/manim/formula_scene.py` — a LaTeX derivation scene styled to the same design tokens.

## Environment notes
`doctor.mjs` resolves ffmpeg from `FFMPEG` env, PATH, `imageio-ffmpeg`, or
`ffmpeg-static`; Chromium from `MG_CHROME`, system Chrome, then Edge. On Windows
the common working combo is Microsoft Edge + `pip install imageio-ffmpeg`. If a
binary is missing, doctor prints the exact install command. `scripts/` needs
`npm install` once (`puppeteer-core`).
