# Prompt templates

Use these when you want the agent (or another model) to *direct* a film rather
than just execute. Two templates: a compact style card, and the full film prompt.

## A · Style card (four sections)

Use to define or extend a style. Only these four parts change between styles;
the "how to work / rules / checklist" are shared.

```text
# Style
<中文风格名 English style name>

# Output (fixed)
- <width>×<height>, <fps> fps, exactly <duration>.000 s, H.264 MP4 with stereo
  AAC audio (48 kHz), mastered to −14 LUFS integrated, true peak ≤ −1 dBTP.
  Final file: video.mp4.

# Suggested technical route
<SVG / Canvas / WebGL / Three.js / Manim / Remotion / Blender + key technique>
(You may choose a better route if it clearly raises quality; say why.)

# Creative seed
「片名」+ the canonical, most stunning reading of this style:
- 0–Xs what happens (hook → escalation → hero moment → end frame),
- palette (3–6 concrete hex values), type character,
- Sound: music genre + key SFX.

You are the director: you may change the concept, copy, story beats and brand
names if you find a stronger idea, but the result must remain the CANONICAL,
instantly-recognisable form of this style and must hit its signature features
below.

# Signature features and key techniques (the result is judged against these)
Source/use in one or two lines.
视觉特征 <comma-separated hallmarks>
关键技法 <executable techniques — curve params, frame counts, layer structure — one per line>
```

Make **Signature features testable**: write "overshoot with
`cubic-bezier(.34,1.56,.64,1)`, stagger 2–4 frames", not "make it bouncy".
Give the **creative seed** beats by second so it isn't flat. Brand names/copy:
invent them (no real trademarks).

## B · Full film prompt

The complete director prompt. Fill `<...>` and keep the rest.

```text
You are the director, motion designer, engineer and sound designer of ONE
<duration>-second motion-design film. The goal is the most classic, yet most
stunning form of this style — award-shortlist / high-end commercial quality. A
clean, template-looking result is a fail. Benchmarks: Buck, ManvsMachine,
Ordinary Folk, Giant Ant, Territory Studio, Apple keynote motion, Pentagram
motion identities, top Behance/Motionographer features.

# Style
<style name>

# Output (fixed)
- 1920×1080, 30 fps, exactly <duration>.000 s, H.264 MP4 with stereo AAC audio
  (48 kHz), mastered to −14 LUFS integrated, true peak ≤ −1 dBTP. video.mp4.

# Engine plan (three-engine film)
- Cover / intro / outro / final assembly: Remotion.
- Math / formula derivations: Manim.
- All other visuals & transitions: HTML/CSS/JS browser animation.
- If you deviate, justify it. All segments are normalised to the Output spec
  and composited into one film.

# Creative seed
「<title>」<one-line concept>.
- 0–Xs ...; Xs ...; hero moment at 60–75%; end frame held 0.8–1.2 s.
- Palette: <3–6 hex>. Type: <character>.
- Sound: <music genre + key SFX>.

You are the director: you may change the concept, copy, story beats and brand
names if you find a stronger idea, but the result must remain the CANONICAL,
instantly-recognisable form of this style and must hit its signature features.

# Signature features and key techniques (judged against these)
<from the style card>

# How to work
1. Treatment. One clear idea: hook in the first 0.5 s (never >0.3 s of empty),
   an escalation, one hero moment at 60–75%, an end frame held 0.8–1.2 s with
   living micro-motion. Map every signature feature to a moment. Keep one cue
   sheet (beats + hit times) that picture and sound both read from.
2. Key frames before motion. Render 6–10 stills and actually look at them. Each
   still poster-worthy: composition, hierarchy, negative space, type set
   properly (kerning, line-height, ~5% safe margins). Iterate until nothing
   looks default or "AI-template".
3. Motion. Choreograph and preview at low resolution. Step through fast moves
   frame by frame: spacing, easing, arcs, overlap, anticipation, follow-through,
   motion blur. No dead spans; energy follows the music.
4. Sound. Genre-correct music/SFX locked to the cue sheet; visual hits land on
   audio onsets; master to spec.
5. Final. Render full-res, then check: exact duration, resolution, fps, audio
   present and loudness-correct, no black frames, no fallback fonts/tofu, no
   clipped edges, no shimmer, no banding. Fix and repeat.
6. Honest self-critique: strongest, weakest, what you'd do with more time.

# Rules
- Deterministic: every frame a pure function of time t. Seeded randomness only;
  precomputed/closed-form physics; no real-time clocks; no state-triggered CSS
  transitions. Route: a page that draws any t on request, captured frame by
  frame headlessly and encoded with ffmpeg (Manim: PNG sequence; Remotion:
  render).
- Assets: CC0 / public domain / OFL / Apache / free-for-commercial only. Record
  each source + licence in CREDITS. No real trademarks; invent brands.
- On-screen text correct and natural: idiomatic language, proper punctuation,
  no typos.

# Craft checklist
- Style authenticity: expert names the style in one second; every signature
  technique present and correct.
- Motion craft: purposeful easing, overlap/stagger, anticipation, follow-through,
  arcs, squash/stretch where apt, motion blur where apt; transitions carried by
  elements, not crossfades.
- Rhythm: hits locked to music; busy/calm contrast; no monotony.
- Design: strong composition, grid, type hierarchy, controlled palette; texture
  (grain/glow/vignette) only where the style wants it.
- Technical: no jitter (unless intended), no popping, no aliasing, no banding,
  no fallback fonts, no half-loaded images.
- Sound: genre-correct, musical, synced, mastered.

# Before you deliver, score yourself
1–10 on style fidelity, concept wow, motion craft, design & typography, finish &
texture, sound & sync, technical (6 = template, 8 = high-end agency, 9 = award
shortlist). Aim for 9; fix the lowest first.

# Deliver
video.mp4 + a short report: concept in two sentences; beat sheet with timecodes;
how each signature feature is realised; engine plan; check numbers (duration,
resolution, fps, loudness, true peak); honest top-3 weaknesses.
```
