# 题材库 · Shot recipe library

Curated from **video-shotcraft** (Vincentwei1021, Apache-2.0): 124 recipe cards /
150 shots in 10 categories. A "题材/shot" is a tuned motion recipe — a short,
self-contained visual beat with a known purpose, energy and duration. A film is a
**storyboard** of 5–12 of these, in order.

> Full live gallery & per-card parameters: https://vincentwei1021.github.io/video-shotcraft/
> Each card there has its full recipe (purpose, energy, suggested duration,
> parameters, pitfalls) and a Remotion implementation.

## How to use this library (selection convention)
When the user wants a product promo / launch / site motion / feature showcase /
data story / opening / outro **and has not pinned a style**, select shots from
here first:
1. Map the film's beats to categories (see the selection guide).
2. Pick **1–3 shots per beat**, favouring contrast (one calm + one punchy).
3. Write each as a storyboard row: `recipe · durationFrames · copy/assets · energy`.
4. Instantiate in Remotion via `Storyboard` (slug → component in `src/shots/registry.ts`).
5. Do not stack two high-energy cards back to back; give the eye a rest.

## Selection guide (intent → category → suggested cards)
| Film intent | Category | Start with |
|-------------|----------|------------|
| Open / logo / brand intro | Opening & Brand | `brand-ink-open`, `assemble-then-type-flyin`, `brand-frame-snap` |
| Headline / statement | Typography | `blur-slide`, `outline-word-fill`, `gradient-word-sweep` |
| Feature / UI reveal | UI Entrance | `card-stack`, `product-card-progressive-assemble`, `row-embed` |
| Show the product surface | Camera | `graze-face-tour`, `crash-zoom-punch`, `basic-3d-scene` |
| Prove with numbers | Data | `chart-live-moves`, `gauge-readout-moves`, `radial-wave` |
| Show it working | Interaction | `cursor-flyover`, `collab-cursor-moves`, `avatar-bracket-carousel` |
| Scene change / montage | Transitions | `bottom-push-stack-wipe`, `circle-match-iris`, `line-carry-transition` |
| Energy / punch on the beat | Rhythm | `beat-cut-moves`, `impact-feedback`, `sakuga-timing-shift` |
| Draw the eye / focus | Light & Emphasis | `spotlight-sweep`, `scanline-annotate-focus`, `glow-flyline-moves` |
| Close / CTA | Outro | `outro-group-photo-launch`, `input-morph-assemble`, `logo-shrink-wordmark-lockup` |

## 01 · Opening & Brand
Title, wordmark, logo intros and brand lockups.
- `brand-ink-open` — ink crosshairs draw in, wordmark stamps letter by letter, subtitle types on, lockup holds then lifts away.
- `brand-frame-snap` — a thick brand-colour frame grows around the screen before content, then hard-flips colour as the layout switches.
- `assemble-then-type-flyin` — textless shells fly in from every direction onto a dark grid, then each character arrives from 3D space and settles.
- `text-as-mask` — the product is seen through giant title letters (the word is the window).
- `hashtag-to-pill-materialize` — a typed "#word" hard-cuts into a pill tag, shrinks into its slot, then hard-cuts to the finished view.
- `logo-shrink-wordmark-lockup` — a neon slit ring shrinks into a solid O, slides left, letters stagger in, slogan fades below.
- `orbit-ring-title-open` — 16:9 cards orbit an ellipse frozen on frame one, then all play while the headline de-blurs and a marker sweeps the key phrase.
- `outline-word-fill` — an outlined word snaps down from triple size, guides close in, stroke flips to solid with one glow.
- `paper-title-card` — a sentence stamps onto paper word by word, highlights one italic term, closes with a short rule.
- `lead-word-zoom-assemble` — the lead word fills frame at 2.3×, then one curve recedes it while trailing words slide into slots.
- `letterspace-materialize` — every letter of a wide-tracked wordmark draws in parallel like handwriting, finishing together.

## 02 · Typography
Type in the lead: reveals, kinetic words, marquees.
- `blur-slide` — title words rise into place as offset + blur + opacity converge on one shared ease; subtitle follows before the title settles.
- `flying-words` — keywords spawn deep in a perspective tunnel and rush past camera along z, fading on a lifecycle curve across two loops.
- `gradient-word-sweep` — a gradient light sweeps left→right across a keyword, charging each character with glow that decays behind the wavefront.
- `grain-dissolve` — clean text boils into displaced grain inside a hatched frame, then condenses into a larger glowing wordmark that locks sharp.
- `neon-triple-marquee` — three rows of outlined neon giants scroll in opposite directions, lighting up in turn on a one-third phase offset.
- `countdown-arc-scatter` — numbers along a large arc sweep past and brake; the winning digit slides out to become the headline's first character.
- `beat-step-list-theme-cycle` — an adjective list steps up one row per beat while a fixed pill catches each word and the background recolours.
- (also `outline-word-fill`, `letterspace-materialize`, `marker-underline-title`, `lead-word-zoom-assemble`)

## 03 · UI Entrance
Cards, rows, lists and panels arriving.
- `card-stack` — eight cards spring up from below and pile into one stack, then fan out into a 3D arc as each rotates, slides and steps back in depth.
- `card-flip-reveal` — feature cards rotate 180° around Y, flash at the edge, reveal a large result on the back.
- `card-flock-tumble` — three UI cards tumble in 3D into a stepped formation, then collapse and burst into a smoke ring under a giant word.
- `carousel-3d` — eight cards sit on a circular ring (sin/cos), spin exactly one revolution, billboard outward with matched faces.
- `deck-deal-flyin` — a physical card stack opens the scene, then cards accelerate into a live grid as the camera follows.
- `cloner-depth-echo` — a card duplicates into a diagonal depth trail, holds, then accelerates back into one springy original.
- `canvas-materialize-moves` — checkboxes tick themselves, rows arc out of a panel and morph mid-flight into canvas cards, landing with tilts.
- `product-card-progressive-assemble` — a product card builds field by field, old price struck through, new price springs, highlighter sweeps the copy.
- `research-card-stack-scroll` — dark paper cards drop every 12 frames and pile along a down-right axis, squashing on landing; only the top card is legible.
- `list-reveal` — menu rows scale in with a faint overshoot while the whole list drifts up, on two independent layers.
- `list-stack-press` — list cards fly up, compress the growing stack on each landing, and advance a counter.
- `picker-carousel-feature-cycle` — a vertical picker holds its focus pill still while the list passes through, decelerating hard into each item.
- `pill-slot-cycle` — a fixed sentence keeps a trailing pill spinning like a slot machine until the final word locks it.
- `pill-chip-slot-cycle-handled` — a dark chip rolls through feature words, width easing so surrounding text is pushed apart.
- `mosaic-reframe` — twelve tiles morph between grid, feature mosaic and rotated diagonal cascade, each interpolating independently with stagger.
- `quad-split-parallel-scenes` — the frame hard-cuts into a 2×2 grid of four parallel micro-scenes, every beat offset by a few frames.
- `row-embed` — content rows descend with perspective, flatten into the page, flash an amber seam at insertion.
- `chip-grid-single-select-blackout` — five chips fade in, a press frame flashes, the chosen chip turns solid with a bounce while the others dim.
- `glass-pill-dictation-typing` — a fixed-width glass pill pops in oversized and settles; a gradient fades as a placeholder types across it.
- `before-after-slider-scrub` — before/after share one frame; a fast-then-slow slider reveals the processed result.
- `autolayout-gap-dial` — a gap dial pushes a row of blocks apart while badge digits tick, then springs back.
- `document-typewriter-reveal` — a typeset document writes itself behind a caret, opens side columns, drops history entries into the rail.

## 04 · Camera
Virtual camera moves across the product / page.
- `basic-3d-scene` — cards at scattered 3D poses; the camera flies to align with each by inverting transforms, ending on a pulled-back overview.
- `graze-face-tour` — the camera skims low across the UI surface like terrain while page text hovers and settles.
- `crash-zoom-punch` — a six-frame push from wide to close-up, ending in elastic overshoot or a heavy impact stop.
- `crane-rise-reveal` — tight on one data row, the camera rises and pulls back to reveal a full dashboard.
- `cursor-flyover` — the camera flies to four screen corners while an SVG cursor points and leaves click ripples.
- `overhead-camera-moves` — the whole page lies flat at −80° and tilts upright in one 43-frame ease-out with a slight overshoot.
- `page-waterfall-wall` — real page captures flow at different speeds across a tilted 3D wall.
- `depth-layer-moves` — three parallax rails at different speeds build depth; the hero floats up as the rail settles.
- `panel-grid-moves` — an angled comic-panel split cuts one moment into three framings, resolving to a poster.
- `fracture` — 25 3D tiles fly in from scattered space and lock into a poster in a centre-out ripple, hold, then scatter off-screen.
- `exploded-view` — a page tilts in 3D and its parts fly apart.

## 05 · Data
Numbers, charts, maps made visible.
- `chart-live-moves` — a live curve writes itself at the right edge with sudden spikes, then brakes to a true standstill.
- `dataviz-landscape-open` — streams of light merge across a dark data landscape while labels hover and a shallow-depth camera glides.
- `gauge-readout-moves` — ignition self-test: needles slam to full arc then swing back with overshoot to true values, staggered.
- `integration-hub-map` — a page flips into an integration hub; five icons pop in and rainbow light tubes connect with pulses.
- `bezier-source-converge-merge` — four source nodes draw bézier curves to one convergence point, slide along them and shrink as if swallowed.
- `radial-wave` — a 17×9 dot grid lights in rings from the centre, each dot overshoots, then a brighter pulse collapses inward.
- `axis-rescale-shock` — a chart spikes and its axis is forced to rescale.
- `oscilloscope-stream` — a live oscilloscope trace.
- `unit-dot-swarm-regroup` — dots regroup into a figure.

## 06 · Interaction
Cursors, collaboration, UI feedback.
- `cursor-flyover` — camera flies to corners with an SVG cursor and click ripples.
- `collab-cursor-moves` — a five-cursor ensemble drifts and types across a shared board as collaboration ambience.
- `avatar-bracket-carousel` — a four-corner focus bracket stays locked while a vertical queue of avatars springs through, sharpening/growing in and dimming/blurring out.
- `impact-feedback` — three cards slam one after another; every hit freezes 2 frames, floats damage digits and bumps a combo counter.
- `palette-theme-ripple` — a new theme ripples across the app.

## 07 · Transitions
Scene-to-scene moves carried by elements.
- `bottom-push-stack-wipe` — each scene pushes up from the bottom edge with its own saturated background, shoving the old one out.
- `circle-match-iris` — an iris expands from a circular UI element and lands on a matching circle in the next scene.
- `line-carry-transition` — a progress line exits scene A, guides the camera sideways, turns corners to become the frame of scene B.
- `page-turn-transitions` — the old page splits open like double doors to reveal the new one.
- `print-texture-transitions` — ink bleeds outward from a drop point to consume the old scene.
- `riso-print-hits` — a single misregistered colour split snaps into alignment.
- `gradient-transition` — background morphs through linear/radial/conic gradients, interpolating angle, stops, centre and radius per-parameter.
- `aurora-bloom-bg-flip` — a soft aurora rises, then the background slams dark while the copy blur-swaps to a new line.
- `card-flock-tumble` — cards tumble and collapse into a smoke ring under a giant word.
- `cloner-depth-echo` — a card echoes into depth then snaps back.

## 08 · Rhythm
Cuts and cadence that give the film a pulse.
- `beat-cut-moves` — a three-flash freeze montage: white flashes hard-cut through crops of the same subject and settle on the key number.
- `impact-feedback` — slam-in cards with 2-frame freezes and floating digits.
- `rhythm-interrupt-moves` — stepped punch-in jump cuts that break cadence on the same frame.
- `sakuga-timing-shift` — movement starts in stepped held drawings and switches to frame-by-frame acceleration at the climax.
- `paparazzi-flash` — three flashes cut between crops.

## 09 · Light & Emphasis
Glow, spotlight, scan and focus tools.
- `glow-flyline-moves` — three huge blurred glow orbs drift on twin sine paths, driving edge-light on nearby cards by distance.
- `light-play-moves` — two copies of the text: a dim one always on, a bright one revealed by a radial mask that sweeps twice then locks lit.
- `scanline-annotate-focus` — a scanline travels down the page; as it clears each block, brackets snap onto that region and a monospace caption types beside it.
- `scan-bracket-sweep` — a skeleton document pops to centre, L-brackets drop into its corners, a gradient line sweeps up/down five times.
- `scanline-assemble-flyin` — the page starts as an empty dark grid; a scanline descends and components fly in with motion blur and an edge flash on landing.
- `icon-field-colorize` — a grayscale icon grid staggers in, then brand-colour bands ripple down and light the field.
- `spotlight-sweep` — a stage light finds and reveals the title.
- `element-body-moves` — a contact shadow separates during lift, giving UI elements physical weight.
- `radial-ripple-phone-chips` — concentric grey circles breathe out of phase while a centred phone auto-scrolls and two chips spring in.

## 10 · Outro
Endings, CTAs, lockups.
- `outro-group-photo-launch` — elements from the film assemble around the wordmark with a crane settle, stage light and gold dust.
- `input-morph-assemble` — an input box morphs into the logo.
- `logo-shrink-wordmark-lockup` — the ring→letter→slogan lockup.
- `brand-ink-open` — reusable as a closing stamp.

## Storyboard row schema
When you select shots, write rows like this (one per shot) before coding:

```
{ "recipe": "card-stack", "comment": "feature reveal", "durationInFrames": 60,
  "props": { "cards": ["Capture","Storyboard","Animate","Export"] } }
```

Fields to decide per shot: `recipe` (slug above), `durationInFrames` (typ. 30–90),
`props` (copy/assets), and how it hands off to the next shot (hard cut or one of
the transition cards). The Remotion `Storyboard` composition consumes exactly this.

## Instantiation rules
- Keep the recipe's **signature motion** intact; only swap copy/assets/colours.
- Match the film's design tokens (`assets/remotion/src/theme.ts`).
- One idea per shot; if a shot needs a second idea, split it.
- Prefer **element-carried** transitions over crossfades.
- Cite the library in `CREDITS` (Apache-2.0, Vincentwei1021/video-shotcraft).
