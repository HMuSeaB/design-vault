---
version: 1
name: yu1dot Motions 25
slug: yu1dot-motions-25
kind: motion
mode: light
mood: grey shapes scatter and return, bricks stack and collapse, scribble grows, tag swings, page flips D to C
source: "yui. (@yu1dot), yui540.com/motions #25, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
colors:
  background: "#FFFFFF"
  card: "#F5F5F5"
  element: "#333333"
  element-dim: "#666666"
  element-faint: "#E0E0E0"
  accent: "#333333"
  grey-mid: "#777777"
  grey-soft: "#999999"
  grey-pale: "#E8E8E8"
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

# Design System: yu1dot Motions 25

Source: yui. (@yu1dot), `yui540.com/motions` `#25`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-2 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/25 — recorded here, not followed.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #F5F5F5`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#FFFFFF`: stage ground (white field).
- `#F5F5F5`: cell card ground (light grey, like the other grey sets).
- `#666666`: cell labels.
- `#333333`: primary ink — shapes, bricks, scribble, tag, page.
- `#777777`: mid grey for the half-circle and the tag string.
- `#999999`: soft grey for faint construction lines.
- `#E8E8E8`: pale grey for the collapsed-brick dust.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response. Three cells (ピョーン, ガタンゴトン, カランカラン) are empty for part of the loop on the original card, and the rebuilds keep that empty beat.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. ピョーン** | `2500ms` | Grey shapes (X, half-circle, triangle) scatter out from the centre (`translate` outward + `rotate`, `0.6s`), the cell sitting empty for a beat, then the shapes fly back in and reassemble. |
| **2. ガタンゴトン** | `3000ms` | Five grey bricks stack into a wall one by one (`translateY` down into place, `0.3s` each, staggered), then the wall collapses and vanishes (bricks fall + `opacity: 0`), the cell empty for a beat, then restacks. |
| **3. カキカキ** | `2500ms` | A jagged grey scribble grows stroke by stroke (SVG polyline, `stroke-dashoffset` from full to 0, `1.4s`) and jitters while drawing (`translate(±1px)` at each vertex). |
| **4. カランカラン** | `2500ms` | A dark tag reading B hangs from a thin string and swings (`rotate(-14deg -> 14deg)`, `transform-origin: top center`, `1.2s`); the cell is empty for part of the loop before the tag swings back in. |
| **5. ペラペラ** | `2500ms` | A dark-grey rounded square flips like a page (`rotateY(0 -> 180deg)`, `0.7s`); the letter on it changes between D and C — the two faces swap opacity at the flip's midpoint, so the letter changes exactly when the page is edge-on. |
| **6. ピョンピョン** | `2000ms` | Three grey dots bounce in turn (`translateY(0 -> -20px)`, `0.4s` each, staggered `0.3s`), squashing on landing. |

## 4. Pitfalls & Rules

- **Keep the empty beat**: ピョーン, ガタンゴトン and カランカラン are empty for part of each loop on the original — filling that beat with a hold frame kills the rhythm.
- **Letter swap at edge-on**: ペラペラ swaps D for C only at the midpoint of the flip, when the square is edge-on and invisible; swapping earlier shows both letters at once.
- **Scribble jitters while it draws**: カキカキ's jitter is part of the drawing motion, not a post-draw shake — it stops the moment the line is complete.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：循环里的空拍也是节奏的一部分，三个格子每轮都会空一下，填满它反而把节奏打断了。
