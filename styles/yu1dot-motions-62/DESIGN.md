---
version: 1
name: yu1dot Motions 62
slug: yu1dot-motions-62
kind: motion
mode: light
mood: grey UI and object motions as a motions card — paint roller, stretch arrows, cross box, search expand, headphones, padlock
source: "yui. (@yu1dot), yui540.com/motions #62, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 62

Source: yui. (@yu1dot), `yui540.com/motions` `#62`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-3 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/62 — recorded here, not followed.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#F5F5F5`: page ground behind the stage (the viewport field).
- `#FFFFFF`: stage ground (white field).
- `#EEEEEE`: cell card ground (light grey, like the other grey sets).
- `#666666`: cell labels.
- `#555555`: primary ink — handles, arrowheads, shackle, search ring, keyhole.
- `#808080`: mid grey — roller, painted stripe, ear cups, lock body, box centre.
- `#9E9E9E`: soft grey — roller cylinder, box flaps, search placeholder bar.
- `#E0E0E0`: pale grey for faint marks.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. ローラー** | `3000ms` | A paint roller rolls left to right (`translateX(0 -> 116px)`, `0.9s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`) while a darker grey stripe grows behind it (`scaleX(0 -> 1)` with `transform-origin: left`, same timing). The stripe is grey, not a colour — the work is monochrome. |
| **2. 矢印** | `2500ms` | Two arrowheads start near the centre and slide outward (`translateX(±62px -> 0)`) while the bar between them stretches (`scaleX(0.25 -> 1)` with `transform-origin: center`, `0.8s`), then both return. |
| **3. ボックス** | `3000ms` | A plus-shaped box: the centre square sits still while the four flaps fold out one by one (`scale(0 -> 1.08 -> 1)` with `transform-origin` at the edge touching the centre, `0.4s` each, staggered `0.15s`), then fold back in. |
| **4. 検索** | `3000ms` | A search box expands from a round icon into a full pill input: the white fill grows (`scaleX(0.27 -> 1)` with `transform-origin: left`, `0.7s`), the ring and a placeholder bar fade in once it is open, then it collapses back to the icon. |
| **5. ヘッドホン** | `2500ms` | Headphones (arc band, two ear cups) wobble side to side (`rotate(-7deg -> 6deg -> -4deg -> 0)` with `transform-origin: top center`, `1.8s`, `ease-in-out`) and settle upright. |
| **6. 鍵** | `3000ms` | A padlock locks and unlocks: the shackle pivots open on its left leg (`rotate(0 -> -24deg)`, `0.6s`) and swings shut again, the body pressing slightly (`scale(1 -> 0.96 -> 1)`) as it locks. |

## 4. Pitfalls & Rules

- **The stripe is grey, not paint colour**: ローラー paints a darker grey stripe (`#808080`) on the `#EEEEEE` cell — reaching for a colour would break the monochrome set.
- **Scale the stripe, never its width**: ローラー and 検索 grow with `transform: scaleX` (`transform-origin: left`); animating `width` would reflow the layout and is not how the vault builds these.
- **The search icon must not squash**: 検索 expands a separate fill bar under a fixed magnifier — scaling the whole pill would squash the icon during the move.
- **Fold from the centre out**: ボックス flaps use `transform-origin` at the edge touching the centre square; scaling from the flap's own centre reads as popping, not folding.
- **What the observation did not settle**: the exact Japanese label wording on the live card, the exact roller/paint direction (left-to-right was chosen as the simplest reading), and the exact lock/unlock sequence (shackle pivoting open, then swinging shut, was chosen as the simplest reading). Where the observation was silent, this style takes the simplest faithful reading and says so — no elaborate motion was invented beyond what the cells show.
- **No copied art**: all shapes are clean geometric CSS/SVG — no author artwork is reproduced.

## Learned

这套教了我什么：看不清的细节就取最简单的读法写下来、并老实标出没看清，比编一段精致的假动作更接近原作。
