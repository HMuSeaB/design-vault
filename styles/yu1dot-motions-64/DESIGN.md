---
version: 1
name: yu1dot Motions 64
slug: yu1dot-motions-64
kind: motion
mode: light
mood: grey 3D and transition motions as a motions card — door rotate, cubes, trapezoid panel, pillar, flip cards, crossfade
source: "yui. (@yu1dot), yui540.com/motions #64, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
colors:
  background: "#F5F5F5"
  card: "#FFFFFF"
  element: "#555555"
  element-dim: "#666666"
  element-faint: "#E0E0E0"
  accent: "#555555"
  grey-mid: "#808080"
  grey-soft: "#9E9E9E"
  grey-pale: "#EEEEEE"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "Noto Sans JP, system sans, sans-serif", fontSize: 18px, fontWeight: 900, lineHeight: 1 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 12px, fontWeight: 900, lineHeight: 28px }
spacing:
  stage-size: 640px
  grid-gap: 24px
  card-padding: 24px
rounded:
  card: 25px
  button: 9999px
  pill: 9999px
---

# Design System: yu1dot Motions 64

Source: yui. (@yu1dot), `yui540.com/motions` `#64`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-3 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/64 — recorded here, not followed.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#FFFFFF`: stage ground (white field).
- `#EEEEEE`: cell card ground (light grey, a touch darker than the #F5F5F5 of the other grey sets).
- `#666666`: cell labels.
- `#555555`: primary ink — letters, numbers, the darkest shapes.
- `#808080`: mid grey for the main moving shapes (door, cubes, panel, pillar, cards).
- `#9E9E9E`: soft grey for secondary faces and the B state of the crossfade.
- `#E0E0E0`: pale grey for the trapezoid's ground bar and faint marks.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

What the observation did NOT settle: the exact Japanese label wording on the original card (the labels below are my sensible choices, kept consistent between this doc, the demo, and the i18n entries); the exact rotation angles beyond the door's roughly 90° swing; the exact cube count (I chose two cubes); and the exact pillar count (I chose one pillar on a base). Where the observation was silent I chose the simplest faithful reading and did not invent elaborate motion the observation does not support.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. ドア** | `3000ms` | A door in a frame rotates in 3D about its hinge by about 90 degrees, then swings back (`rotateY(0 -> -88deg -> 0)`, `2.4s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`). The hinge is the door's left edge: `transform-origin: left center` on the door panel, with `perspective: 500px` on the scene. |
| **2. キューブ** | `2800ms` | Two cubes rotating in 3D. Each is a true 3-face cube (front `#808080`, top `#9E9E9E`, side `#666666`, 64px, `transform-style: preserve-3d`) spinning `rotateY(0 -> 360deg)` with a fixed `rotateX(-18deg)` tilt (`2s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), the second cube staggered `0.5s` behind the first. |
| **3. パネル** | `2600ms` | A trapezoid panel (`clip-path: polygon(18% 0, 82% 0, 100% 100%, 0 100%)`, `#808080`) pops out toward the viewer over a faint ground bar (`scale(0.75 -> 1.12 -> 1 -> 0.75)`, `opacity: 0 -> 1`, `1.8s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), then settles back. |
| **4. 柱** | `2800ms` | A single vertical pillar (`#808080`, 40px wide, 130px tall) on a base bar stretches up and down (`scaleY(0.35 -> 1.05 -> 1 -> 0.35)` with `transform-origin: center bottom`, `2s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`). |
| **5. カード** | `3200ms` | Two cards (A and B, `#808080` with white letters) flip over one after the other (`rotateX(0 -> 360deg)`, `0.8s` each, staggered `0.7s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), with `perspective: 500px` on the row. A full 360° turn keeps the glyph readable at rest. |
| **6. クロスフェード** | `2800ms` | Two overlapping states, A (`#808080`) and B (`#9E9E9E`), crossfade into each other: A fades out as B fades in, then back (`opacity: 1 -> 0` and `0 -> 1`, `2.2s`, `ease-in-out`). No movement at all — only opacity. |

## 4. Pitfalls & Rules

- **Hinge on the edge, not the centre**: ドア rotates around `transform-origin: left center` — the door's own edge. Rotating around the centre reads as a spinning panel, not a door opening.
- **Flip with rotateX so glyphs stay readable**: カード flips with `rotateX`, not `rotateY` — a Y-flip mirrors the glyph mid-turn and reads as a different letter (same lesson as #39).
- **The cube needs its shaded faces**: キューブ only reads as 3D because the three faces carry three greys (front `#808080`, top `#9E9E9E`, side `#666666`); a single flat square spinning is just a spinning square.
- **Crossfade moves nothing**: クロスフェード is opacity only — adding any translate or scale turns a crossfade into a slide.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：3D 感不是透视一个属性给的，是铰链位置、明暗三色面和只动透明度这三处各守住一条线才凑出来的。
