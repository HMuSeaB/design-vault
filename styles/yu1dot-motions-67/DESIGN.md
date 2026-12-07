---
version: 1
name: yu1dot Motions 67
slug: yu1dot-motions-67
kind: motion
mode: light
mood: grey scenes as a motions card — building windows, mail, flip board, car, shadow, moon and sun
source: "yui. (@yu1dot), yui540.com/motions #67, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 67

Source: yui. (@yu1dot), `yui540.com/motions` `#67`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-3 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/67 — recorded here, not followed.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#F5F5F5`: page ground behind the stage.
- `#FFFFFF`: stage ground (white field).
- `#EEEEEE`: cell card ground (light grey, like the other grey sets).
- `#666666`: cell labels.
- `#555555`: primary ink — car body, flip-board frame, moon/sun cores.
- `#808080`: mid grey for the building silhouette, the moving block, and the envelope.
- `#9E9E9E`: soft grey for unlit windows and faint shapes.
- `#E0E0E0`: pale grey for the letter card and the shadow ellipse.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

What the observation did NOT settle: the exact Japanese label wording on the original card (the labels below are my own sensible choices), the exact order in which the building windows light up, the exact length of the car cell's empty wait beyond a ~10s total cycle, and the exact content shown on the flip board. I chose the simplest faithful reading for each — a left-to-right, bottom-to-top window order, a single car crossing at the end of a long empty wait, and a one-digit 1-to-2 flip — and did not invent elaborate motion the observation does not support.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. ビル** | `4000ms` | A mid-grey building silhouette (one tall block) whose windows light up one by one: eight small window squares start pale (`#9E9E9E`, dim) and turn bright white in turn, left to right, bottom to top (`opacity` 0.25 -> 1, `0.4s` each, staggered `0.3s`), then all reset with the next remount. |
| **2. メール** | `3000ms` | A grey envelope: its triangular flap opens (`rotateX(0 -> 180deg)` around the top edge, `0.6s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), a pale letter card slides up out of it (`translateY(12px -> -10px)`, `0.6s`), then the letter sinks back and the flap closes. |
| **3. フリップ** | `3000ms` | A split-flap board showing one digit: the top half of the flap rotates down (`rotateX(0 -> -180deg)`, `0.6s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`) while the digit swaps 1 -> 2 (old digit fades out, new fades in), then the board resets to 1 on the next remount. |
| **4. 車** | `10000ms` | A simple grey car silhouette (body + cabin + two wheels, my own minimal shape) drives across the cell — but only at the end of the cycle: the cell sits empty for roughly the first 8s, then the car enters from the left and crosses in about 2s (`translateX(-170px -> 330px)`, linear, constant speed). The long empty wait is part of the original. |
| **5. 影** | `3500ms` | A mid-grey block slides across the cell (`translateX(-50px -> 50px)`, `0.8s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`) while its pale shadow ellipse follows behind, offset and lagging: the shadow starts moving later, stretches slightly as the block accelerates, and catches up only when the block stops. |
| **6. 月と太陽** | `4000ms` | Moon and sun alternate: a rayed sun circle is up first, then it scales down and fades (`scale(1 -> 0.6)`, `opacity` 1 -> 0, `0.7s`) as a crescent moon scales in (`scale(0.6 -> 1)`, `opacity` 0 -> 1, `0.7s`), then the swap reverses on the next remount. |

## 4. Pitfalls & Rules

- **The car's long empty wait is PART of the original — do not "fix" it by shortening the cycle; the wait is the point.** The cell is meant to sit empty for most of its ~10s cycle and only then show the crossing. A car that loops continuously would be a different, busier toy.
- **Light the windows, don't redraw the building**: ビル keeps one fixed silhouette; only the window squares change state, one at a time, in a plain order — no blinking, no random twinkle.
- **The flap is the envelope's lid, not a second card**: メール opens the flap around its top edge and lets the letter rise; sliding the whole envelope or fading the flap away reads as a disappearance, not an opening.
- **The shadow must lag**: 影 only reads as a shadow because it moves after the block and catches up late — if block and shadow move in lockstep it reads as two shapes, not a shadow.
- **No copied art**: all shapes are clean geometric CSS/SVG of my own — the building, car, envelope, flap board, block, moon and sun are minimal silhouettes, never the author's artwork.

## Learned

这套教了我什么：留白本身就是一格动画，车那格空等八秒才出现，比一直跑来跑去更像原作。
