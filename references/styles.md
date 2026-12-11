# Style library · 15 motion-design grammars

Each style is a *grammar*: the story is your content, the style supplies palette,
motion vocabulary and sound character. Pick one and commit — a recognisable film
beats a generic montage. "Signature" is what an expert names in one second.

For every style, keep the **Signature features** intact even when you change the
story, colours or canvas size.

| # | Style | Signature (one line) | Route |
|---|-------|----------------------|-------|
| 01 | Frame-by-Frame / Line Boil | lines redraw with a slight jitter ("breathing") | Canvas2D brush |
| 02 | Isometric 2.5D | 30° orthographic miniature world, no vanishing point | SVG / Three.js ortho |
| 03 | Flat Vector | bold flat shapes, geometric, characterful | SVG / Canvas |
| 04 | Line Art | single continuous line draws the story | SVG stroke-dash |
| 05 | 3D Render | soft studio 3D, C4D/Blender look, AO + soft shadows | Three.js / Blender |
| 06 | Shape Morph | one shape morphs into every idea | SVG path morph |
| 07 | Sticker Explainer | paper-cut stickers pop in, wobbly outlines | CSS / Canvas |
| 08 | Cyberpunk HUD / FUI | cyan wireframe HUD, lock brackets, radar, data streams | Canvas / SVG + WebGL |
| 09 | Collage / Cut-out | torn paper, halftone, tape, mixed textures | DOM / Canvas |
| 10 | Aurora & Glassmorphism | soft gradient auras behind frosted glass panels | CSS filters / WebGL |
| 11 | Geometric Bauhaus | primary colours, circle/triangle/square on a grid | SVG / Canvas |
| 12 | 80s Synthwave / VHS | neon grid horizon, chrome type, scanlines, glitch | Canvas / WebGL |
| 13 | Pixel Art | chunky pixels, limited palette, sprite energy | Canvas (low-res upscale) |
| 14 | Liquid Motion | metaball / fluid blobs, glossy refractions | WebGL shaders |
| 15 | Variety Captions | oversized stacked type, sticker SFX, punchy beats (portrait) | DOM / Canvas |

## Cards

### 01 · Frame-by-Frame / Line Boil
- Visual: continuous line micro-jitter; on-2s cadence; smear frames; cel FX (smoke, splashes, speed lines); paper grain multiply 10–15%.
- Palette: ink black + 2–3 saturated accents + cream paper.
- Technique: draw 3–4 near-identical line variants cycled every 2 frames; fast action on 1s; smear = stretch object 150–300% for a single frame.
- Use for: hand-made, playful, "human" brands.

### 02 · Isometric 2.5D
- Visual: 35.264° elevation / 45° azimuth, pastel ground, everything one scale; buildings "grow"; parallel camera slides.
- Palette: lavender, mint, peach, sky, white; soft shadows + AO.
- Technique: SVG SSR (scaleY 86.6% → skew ±30° → rotate ∓30°); Z-order = screen y; structures rise with scaleY 0→1 + overshoot, roof caps 2–3 frames later.
- Use for: tech architecture, app features, "how it works", data campuses.

### 03 · Flat Vector
- Visual: bold flat fills, thick strokes, geometric characters, confident negative space.
- Palette: 4–6 flat colours, one accent.
- Technique: shape layers with squash/stretch; snap transitions; no gradients unless flat.
- Use for: SaaS explainers, brand stories, onboarding.

### 04 · Line Art
- Visual: one continuous line traces the whole story; minimal fills.
- Technique: `stroke-dasharray`/`dashoffset` draw-on; a moving dot leads the pen; hand-off between figures.
- Use for: elegant, editorial, premium minimal.

### 05 · 3D Render
- Visual: soft studio lighting, ambient occlusion, matte materials, shallow depth.
- Technique: Three.js with AO/soft-shadows post, or Blender → PNG sequence.
- Use for: product, hardware, premium tech.

### 06 · Shape Morph
- Visual: a single silhouette transforms through every concept; smooth path interpolation.
- Technique: normalise paths to equal point counts, interpolate; hold a beat at each "readable" shape.
- Use for: logos, identity, single-idea films.

### 07 · Sticker Explainer
- Visual: die-cut stickers with white borders and drop shadows pop onto a bright board; wobbly hand-drawn outlines.
- Technique: each sticker springs in (overshoot), slight rotation, subtle idle bob.
- Use for: education, social explainers, friendly brands.

### 08 · Cyberpunk HUD / FUI
- Visual: deep teal-black, cyan `#00E5FF` linework with orange `#FF6A00` alert state; hex grid, rotating rings with ticks, radar sweep, rolling monospace data, typewriter status, lock brackets.
- Technique: SVG stroke draw-on in staggered hierarchy; radar = conic-gradient sweep; numbers roll 3–5 frames then settle; lock brackets snap 1.4→1.0 (fast-out slow-in); global glow + chromatic aberration + scanlines.
- Use for: tech reviews, game edits, sci-fi, AI product demos. **See `assets/starter/` for a working version.**

### 09 · Collage / Cut-out
- Visual: torn paper edges, halftone dots, tape, newsprint, mixed photography.
- Technique: layered DOM/Canvas cut-outs with drop shadows; rough masks; stop-motion 12fps feel.
- Use for: editorial, culture, music, zine energy.

### 10 · Aurora & Glassmorphism
- Visual: slow colour auras behind frosted glass cards; soft blur, thin light borders.
- Technique: animated gradient blobs + `backdrop-filter`/blur layers; parallax depth.
- Use for: AI/SaaS, calm premium, keynote backgrounds.

### 11 · Geometric Bauhaus
- Visual: circle / triangle / square, primary red-yellow-blue + black, strict grid.
- Technique: shapes slide/rotate on grid beats; hard cuts on the beat; type as geometry.
- Use for: design-forward, cultural, posters-in-motion.

### 12 · 80s Synthwave / VHS
- Visual: neon magenta-cyan horizon grid, chrome sunset, scanlines, VHS glitch, CRT curve.
- Technique: perspective grid scroll, glow, chromatic split, glitch bursts on beats.
- Use for: retro, gaming, music, nostalgia.

### 13 · Pixel Art
- Visual: chunky pixels, limited palette (8–16), sprite motion, parallax tiles.
- Technique: draw at low res (e.g. 320×180) then nearest-neighbour upscale; stepped animation on 2s/3s.
- Use for: indie games, playful tech, nostalgia.

### 14 · Liquid Motion
- Visual: metaball blobs merge/split, glossy refraction, fluid gradients.
- Technique: WebGL shaders (metaballs / SDF), or Canvas blur+threshold trick.
- Use for: beauty, beverage, abstract brand.

### 15 · Variety Captions
- Visual: oversized stacked type, sticker SFX ("WOW!", 花字), punchy beat cuts; usually portrait 1080×1920.
- Technique: per-word spring pops, rotation, outline+shadow, sound-cued hits.
- Use for: short-form social, vlogs, variety.

## How to adapt a style
1. Keep **Signature features** verbatim.
2. Replace story, brand name, copy and palette in the *creative seed*.
3. Change `Output` (e.g. vertical `1080×1920`) freely — the grammar survives resize.
4. After the first render, score it against the craft checklist and fix the weakest axis first.
