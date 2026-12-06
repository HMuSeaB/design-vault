---
version: 1
name: yu1dot Motions 24
slug: yu1dot-motions-24
kind: motion
mode: light
mood: grey door slides, half-dark circle rolls, big ball bounces, blob squeezes, bar stretches, blind grid opens
source: "yui. (@yu1dot), yui540.com/motions #24, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 24

Source: yui. (@yu1dot), `yui540.com/motions` `#24`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-2 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/24 — recorded here, not followed.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #F5F5F5`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#FFFFFF`: stage ground (white field).
- `#F5F5F5`: cell card ground (light grey, like the other grey sets).
- `#666666`: cell labels.
- `#333333`: primary ink — door, ball, blob, bar, grid.
- `#777777`: mid grey for the dark half of the rolling circle.
- `#999999`: soft grey for the blind bars' faint state.
- `#E8E8E8`: pale grey for the door frame and the ball's shadow.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. キキーッ** | `2000ms` | A grey square, like a door, slides open and shut sideways (`translateX(0 -> 64px)`, `0.6s` out, `0.6s` back) inside a pale frame, leaving a gap while open. |
| **2. コロコロ** | `2000ms` | A grey circle, half dark, rolls across the cell (`translateX(-60px -> 60px)` + `rotate(0 -> 360deg)`, `1.2s`) — the half-dark face makes the roll visible. |
| **3. ポヨンポヨン** | `2000ms` | A big grey circle bounces up and down (`translateY(0 -> -46px)`, `0.5s` up, `0.5s` down), squashing on landing (`scale(1.18, 0.78)`, `0.15s`). |
| **4. ポヨン** | `2000ms` | A three-lobed grey blob squeezes side to side (`scaleX(0.8 -> 1.15)` with `scaleY` compensating, `0.7s` ease-in-out), the lobes staying attached through the squeeze. |
| **5. ピヨ〜ン** | `2000ms` | A small grey horizontal bar stretches thin and springs back (`scaleX(1 -> 1.9 -> 1)`, `0.6s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), anchored at its centre. |
| **6. ぁみぁみ** | `2500ms` | A # grid: horizontal and vertical bars slide open and shut like a blind (bars `translateX`/`translateY` out of the frame in sequence, `0.4s` each, staggered, then slide back). |

## 4. Pitfalls & Rules

- **Roll needs a visible face**: コロコロ only reads as rolling because the circle is half dark — a solid circle translating sideways just looks like it is sliding.
- **Squash belongs to the landing**: ポヨンポヨン squashes at the bottom of the bounce only; squashing at the top of the arc reads as a stretch.
- **Stretch from the centre**: ピヨ〜ン scales around its centre so both ends move; anchoring one end makes it look like it is growing, not stretching.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：一个实心圆平移过去只是滑动，想让它看起来在滚，得给它半边深色当脸。
