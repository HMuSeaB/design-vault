---
version: 1
name: yu1dot Motions 57
slug: yu1dot-motions-57
kind: motion
mode: light
mood: grey object motions as a motions card — book flipping, box lid, cursors gathering, orbiting circles, bar into ring, block snap
source: "yui. (@yu1dot), yui540.com/motions #57, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 57

Source: yui. (@yu1dot), `yui540.com/motions` `#57`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-4 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/57 — recorded here, not followed.

These are plain grey object motions — a book, a box, mouse cursors, two orbiting circles, a bar and a ring, a block and its outline — seen here as a motions-card set. Each cell does one small physical action on its own loop: open, slide, gather, orbit, dive, snap.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#F5F5F5`: page ground around the stage.
- `#FFFFFF`: stage ground (white field), the book base, and the box interior.
- `#EEEEEE`: cell card ground (light grey).
- `#666666`: cell labels.
- `#555555`: primary ink — the book's dark page, the box lid, the cursors, the first orbiting circle, the diving bar, the snapping block.
- `#808080`: mid grey for the box body and the ring.
- `#8C8C8C`: dark-mid grey for the book's second page and the second orbiting circle.
- `#9A9A9A`: text grey for the dashed snap outline.
- `#BFBFBF`: pale-mid grey for the book spine, the cursor target dot, and the orbit centre dot.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response. All timings are eye estimates.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. 本** | `3000ms` | A book opens and its pages flip: two pages in turn swing over from right to left (`rotateY(0 -> -180deg)`, `transform-origin: left center`, `perspective: 600px` on the book, `0.8s` each, staggered `0.8s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), the first page dark grey, the second a lighter grey. |
| **2. 箱** | `2500ms` | A box with its lid sliding open: the dark lid slides sideways and slightly up (`translate(0, 0) -> translate(56px, -18px)`, `0.6s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), revealing the white interior, holds, then slides back into place. |
| **3. カーソル** | `3000ms` | Several mouse-cursor arrows fly in and gather at a point: four grey arrow pointers (CSS `clip-path` shapes) fly in from the four corners toward a small centre dot (`translate` from corner offsets to near-centre, `0.8s` each, staggered `0.15s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), hold gathered, then fade. |
| **4. 公転** | `3000ms` | Two circles orbiting around each other / around a centre: a dark circle and a lighter circle sit at opposite ends of a rotating wrapper (`rotate(0 -> 360deg)`, linear, one full turn per `3000ms` clock) around a small pale centre dot. |
| **5. リング** | `2500ms` | A bar diving down into a ring: a vertical dark bar drops from above (`translateY(-70px -> 40px)`, `0.8s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), pauses with its centre passing through the grey ring, then continues down and fades out below. |
| **6. スナップ** | `2500ms` | A block snapping into place onto an outline shape: a dark square drops from above onto a dashed grey outline (`translateY(-90px -> 0)`, `0.8s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), lands with a small overshoot (`scale(1.12 -> 1)`), holds seated in the outline, then lifts and fades. |

What the observation did NOT settle: the exact Japanese label wording (all six labels here are sensible choices, not confirmed wording), whether the book's pages flip one at a time or together, whether the box lid slides sideways or lifts straight up, how many cursors gather (four is my reading), whether the two orbiting circles move around a shared centre or around each other, whether the diving bar passes fully through the ring or stops inside it, and whether the snapping block drops from above or slides in from the side. I chose the simplest faithful reading in each case — pages flipping one at a time, lid sliding sideways, four cursors, a shared centre, the bar passing through, the block dropping from above — and did not invent extra motion the observation does not support.

## 4. Pitfalls & Rules

- **Flip the page, don't slide it**: 本 turns each page with `rotateY` around the spine; sliding a page sideways reads as a card moving, not a book opening.
- **Slide the lid, don't lift the box**: 箱 moves only the lid — the box body stays put; moving the whole box reads as a layout shift, not an opening.
- **Cursors fly, then gather**: カーソル keeps the four arrows on different corner paths that all end near the centre dot; sending them all from one side reads as a single arrow, not a gathering.
- **One turn per clock**: 公転 rotates the wrapper exactly `360deg` in one clock period so the remount is invisible; a partial turn would jump on every loop.
- **The bar passes through, not into**: リング lets the bar keep falling past the ring and fade below; stopping it dead inside the ring reads as a collision, not a dive.
- **Snap means overshoot, then settle**: スナップ lands the block with a brief `scale(1.12)` overshoot before settling at `scale(1)`; landing exactly at rest reads as a fade-in, not a snap.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：六个最普通的灰色物件各做一个物理动作就够了，翻、滑、聚、转、穿、合，循环自己就成立，不用再加任何装饰。
