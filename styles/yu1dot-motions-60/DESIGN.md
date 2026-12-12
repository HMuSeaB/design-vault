---
version: 1
name: yu1dot Motions 60
slug: yu1dot-motions-60
kind: motion
mode: light
mood: grey everyday objects as a motions card — zipper, folding strip, cake slice, dots in a pill, tissue box, ball down steps
source: "yui. (@yu1dot), yui540.com/motions #60, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 60

Source: yui. (@yu1dot), `yui540.com/motions` `#60`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-4 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/60 — recorded here, not followed.

These are plain grey everyday objects — a zipper, a folding strip, a cake slice, three dots in a pill, a tissue box, a ball on a staircase — seen here as a motions-card set. Nothing here is a new control; the card only makes each object move on its own loop.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#F5F5F5`: page ground around the stage.
- `#FFFFFF`: stage ground (white field), the tissue sheet, and the dots pill.
- `#EEEEEE`: cell card ground (light grey).
- `#666666`: cell labels.
- `#555555`: primary ink — the zipper slider, the cake-slice wedge, the first dot, the ball, the tissue-box slot.
- `#808080`: mid grey for the zipper rails, the folding flap, the cake body, the second dot, the tissue box, and the steps.
- `#9E9E9E`: soft grey for the zipper teeth and the fold base.
- `#BFBFBF`: pale mid grey for the third dot and the step tops.
- `#E0E0E0`: pale grey for the open zipper seam.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response. All timings are eye estimates.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. チャック** | `3000ms` | A horizontal zipper: two grey rails with a dark slider. The slider travels left to right (`translateX(0 -> 184px)`, `0.8s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), opening a pale seam behind it (`scaleX(0 -> 1)`, `transform-origin: left`), pauses, then travels back and the seam closes (`scaleX(1 -> 0)`, `transform-origin: right`). |
| **2. 折りたたみ** | `3000ms` | A horizontal strip folding over: a pale base strip with a darker right half. The right half folds onto the left (`scaleX(1 -> 0)`, `transform-origin: left center`, `0.7s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), holds folded, then unfolds (`scaleX(0 -> 1)`). |
| **3. ケーキ** | `3500ms` | A round grey cake with one wedge slice in darker grey. The slice pulls away from the whole and rotates (`translate(0, 0) rotate(0) -> translate(24px, -14px) rotate(18deg)`, `0.8s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), holds apart, then slides back into place. |
| **4. ドット** | `3000ms` | Three dots in a white pill-shaped container shuffle their order: the dots trade places left to right in turn (`translateX` steps of `61px`, `0.6s` per swap, `cubic-bezier(0.64, 0.08, 1, 0.97)`), then shuffle back to their starting order. |
| **5. ティッシュ** | `3000ms` | A tissue box with a sheet being pulled up: a white sheet rises out of the box slot (`translateY(20px -> -40px)`, `0.8s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`, slight `rotate(3deg)` sway at the top), holds up, then sinks back into the box. |
| **6. 階段** | `4000ms` | A ball falling down a four-step staircase: the ball drops one step at a time (`translate` to each step top, `0.5s` per drop, `cubic-bezier(0.64, 0.08, 1, 0.97)`), pausing about `0.5s` on each step with a small squash (`scale(1.15, 0.85)`) on landing, then fades out at the bottom before the loop restarts at the top. |

What the observation did NOT settle: the exact Japanese label wording for all six cells (the labels here are sensible choices, not confirmed wording), whether the zipper runs horizontally or vertically (horizontal chosen), whether the folding strip folds over or is painted over (fold chosen — the fold line is the visible seam), whether the cake slice rotates while it pulls away or only translates (a small rotation is included), whether the dots shuffle in a fixed cycle or swap at random (a fixed left-to-right cycle is used), whether the tissue rises straight up or with a sway (a slight sway is included), and whether the ball drops down steps left-to-right or right-to-left (left-to-right chosen). I chose the simplest faithful reading in each case and did not invent extra motion the observation does not support.

## 4. Pitfalls & Rules

- **The seam does the work**: チャック keeps the rails still — only the slider moves and the seam opens behind it; moving the rails reads as the whole zipper sliding.
- **Fold, don't shrink**: 折りたたみ folds its right half with `scaleX` from the fold line; a plain fade of the half reads as a blink, not a fold.
- **The slice moves, the cake stays**: ケーキ keeps the whole cake fixed — only the wedge translates and rotates; moving the cake too reads as the plate sliding.
- **Move the dots, not the pill**: ドット keeps the pill container still and swaps only the three dots inside it; sliding the pill reads as a layout shift.
- **The sheet rises, the box stays**: ティッシュ keeps the box fixed on the cell floor and moves only the white sheet; lifting the box reads as the whole object floating.
- **Pause on every step**: 階段 holds the ball still on each step top before the next drop; a continuous slide down reads as a ramp, not stairs.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：日常小物件不用新花样也能做一卡六格，只要每个格子只做一个动作、做干净，循环自己就成立。
