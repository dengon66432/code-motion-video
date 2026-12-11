# 12 animation principles, applied in code

When motion feels stiff, floaty, mechanical or "off", one of these is missing.
Each entry gives the principle and how to express it deterministically.

1. **Squash & stretch** — deform on impact/speed; preserve volume (`scaleX * scaleY ≈ 1`). Canvas: scale the draw transform. CSS: `transform: scale(x,y)`.
2. **Anticipation** — wind up before the main action (pull back, compress, dim). Implement as an ease-in phase 3–6 frames before the hero move.
3. **Staging** — one clear focal point per beat; use negative space, contrast and light to direct the eye. Dim or blur non-focus elements.
4. **Straight ahead / pose to pose** — for code, prefer *pose to pose*: define key values at cue times and interpolate; add straight-ahead detail (particles) on top.
5. **Follow-through & overlapping** — secondary parts lag and settle after the lead. Give tails/brackets/hair their own slightly delayed curve.
6. **Slow in / slow out** — almost everything eases. Reserve linear for constant rotation/scroll.
7. **Arcs** — organic movement curves; interpolate through a control point rather than a straight line for limbs/throws.
8. **Secondary action** — small supporting motion (a pulse, a blink, dust) that enriches without stealing focus.
9. **Timing** — the single biggest lever. Fewer, well-timed frames beat many evenly spaced ones. Use on-1s/2s/3s cadence deliberately.
10. **Exaggeration** — push poses and values past realism for clarity and appeal (overshoot, bigger travel).
11. **Solid drawing / staging depth** — consistent perspective, weight and silhouette; a readable shape at any single frame.
12. **Appeal** — charm: confident shapes, pleasing proportions, personality. If a still frame isn't appealing, the motion won't save it.

## Determinism rules (so renders are frame-exact)
- Every frame is a pure function of `t`: `renderAt(t)`.
- Randomness must be **seeded** (`mulberry32`); never `Math.random()` or `Date.now()`.
- Precompute or use closed-form physics; no real-time clocks, no state that depends on wall time.
- CSS/WAAPI animations are auto-seeked to `t` by the renderer, but prefer driving values from `renderAt(t)`.
- Particles: compute position from `t` in closed form (or precompute the whole sim before `__ready`).

## Quick diagnosis
| Symptom | Likely missing principle |
|---------|--------------------------|
| Stiff / robotic | slow in-out (6), arcs (7), overlap (5) |
| Floaty / weightless | anticipation (2), follow-through (5), timing (9) |
| Busy / noisy | staging (3), secondary action overload (8) |
| Bland | exaggeration (10), appeal (12) |
| Physics feels wrong | consistent weight + arcs + squash/stretch |
