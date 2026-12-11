# Rhythm & timing spec

Good motion is *timing*, not decoration. This is the reusable rhythm language for
every film made with this skill. Numbers are defaults, not laws — deviate with intent.

## 1 · Output spec (lock this first)

| Field | Default | Notes |
|-------|---------|-------|
| Resolution | 1920×1080 | 1080×1920 for portrait, 1080×1080 square |
| FPS | 30 | 24 = filmic/on-2s; 60 = UI/smooth |
| Duration | 10.000 s | shorts 6–15 s; heroes 15–30 s |
| Video | H.264, yuv420p, BT.709, CRF 18 | square pixels (SAR 1:1) |
| Audio | AAC 48 kHz stereo | −14 LUFS integrated, true peak ≤ −1 dBTP |

Every engine must emit this exact spec (or be normalised by `compose.mjs`).

## 2 · Film structure (the 10-second arc)

| Beat | Time | Job |
|------|------|-----|
| Hook | 0.0–0.5 s | never open on >0.3 s of black/empty; first image = promise |
| Build | 0.5–4 s | introduce system, escalate density |
| Hero moment | **60–75%** runtime | the one frame people remember |
| Resolve | → end | settle; land the idea |
| Hold | last 0.8–1.2 s | composed end frame with living micro-motion (not a freeze) |

One idea, one escalation, one hero moment. No dead spans.

## 3 · Frame pacing (cadence)

- **On 1s** (every frame) — fastest action, texture, smoke, glitch.
- **On 2s** (12 fps feel) — default for hand-drawn / cel styles.
- **On 3s** (8 fps feel) — holds, stop-motion, deliberate feel.
Signature styles demand their cadence — do not smooth them out.

## 4 · Easing vocabulary

No linear motion unless mechanical by design. Match the curve to the intent:

| Intent | Curve | Value |
|--------|-------|-------|
| Enter / reveal | easeOutExpo | `1 - 2^(-10t)` |
| General move | easeOutCubic | `1-(1-t)^3` |
| Bi-directional | easeInOutCubic | standard |
| Snap with overshoot (UI, stickers, lock) | easeOutBack | `cubic-bezier(.34,1.56,.64,1)` |
| Anticipation (wind-up before a move) | easeInQuad then out | — |
| Mechanical / loop | linear | only for constant rotation |

Springs (Remotion / JS): `stiffness 120–160`, `damping 16–20` for snappy; raise
damping for calm.

## 5 · Stagger & overlap

- Stagger child elements **2–4 frames** (≈0.07–0.13 s at 30fps), not all at once.
- Overlap actions: the next move starts before the last finishes; nothing moves as one rigid block.
- Hierarchy of reveal: structure → data → focus → climax (each layer offset).

## 6 · Physicality

- **Anticipation**: pull back / compress before a big move.
- **Follow-through & overlap**: secondary parts (hair, tails, brackets) lag the lead.
- **Squash & stretch**: allow it where the style permits (cartoon, sticker, liquid).
- **Arcs**: organic moves travel on curves, not straight lines.
- **Consistent physics**: one gravity, one scale of momentum across the film.

## 7 · Motion blur

Deterministic blur is cheap and sells speed:
- Shutter 0.5 (180°), 2–4 samples, averaged per frame (`render-html.mjs --mb`).
- Use on fast moves only; never on holds or type.

## 8 · Contrast & rhythm

- Alternate **busy ↔ calm**; accent beats need quiet around them.
- Lock visual hits to sound onsets (if audio present).
- Higher density toward the hero moment, then release.

## 9 · Cue sheet (picture + sound read from this)

Keep one table per film; every engine and the audio follow it:

```
cue        t(s)   kind        note
hook       0.00   visual      scanline sweep, rings start
rings      0.60   visual      HUD ring draw-on
data       1.00   visual      columns roll, typewriter status
holo       2.40   visual      wireframe hologram grows
lock       4.60   hero        brackets snap 1.4->1.0
alert      5.60   visual+snd  flip to orange, alarm tone
settle     7.00   visual      micro-motion hold
end        8.00   cut
```

## 10 · Self-score (aim ≥9; fix the lowest axis first)

Rate 1–10: style fidelity · concept wow · motion craft · design/typography ·
finish/texture · sound/sync · technical. 6 = template-level, 8 = high-end agency,
9 = award shortlist.
