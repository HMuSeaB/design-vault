---
version: 1
name: yu1dot Motions 59
slug: yu1dot-motions-59
kind: motion
mode: light
mood: grey object motions as a motions card — milk pour, flipping blocks, card fan, paper fold, plug charging, mic waves
source: "yui. (@yu1dot), yui540.com/motions #59, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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
  grey-fill: "#C8C8C8"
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

# Design System: yu1dot Motions 59

Source: yui. (@yu1dot), `yui540.com/motions` `#59`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-4 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/59 — recorded here, not followed.

These are plain grey object motions — a milk carton pouring, two blocks flipping, a fan of cards, a sheet of paper folding, a plug charging a battery, a microphone with sound waves — seen here as a motions-card set. Nothing here is a new control; the card only makes each object move on its own loop.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#F5F5F5`: page ground around the stage.
- `#FFFFFF`: stage ground (white field), the milk carton, the cards, the paper sheet, and the battery body.
- `#EEEEEE`: cell card ground (light grey).
- `#666666`: cell labels.
- `#555555`: primary ink — the dark block, the microphone capsule, the battery fill and outline.
- `#808080`: mid grey for the carton outline, the plug body, the mic stand, and the light block.
- `#9E9E9E`: soft grey for card borders, the paper outline, and the sound-wave rings.
- `#C8C8C8`: pale fill grey for the milk in the glass and the pour stream.
- `#E0E0E0`: pale grey for the folded-over paper layer.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response. All timings are eye estimates.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. ミルク** | `3000ms` | A white carton labelled MILK tilts toward a glass below (`rotate(0 -> 22deg)` around the spout corner, `0.7s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), a thin pour stream fades in while it tilts (`scaleY(0 -> 1)`, opacity), and the glass fills (`scaleY(0 -> 0.75)`, `transform-origin: bottom`, `0.8s`), then the carton tilts back upright. |
| **2. ブロック** | `2500ms` | A dark block and a mid-grey block side by side flip over and swap places (`translateX(±92px)` with `rotate(180deg)`, `0.8s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`, slight `scale(1.08)` at the crossing), then flip back. |
| **3. カード** | `3000ms` | Three white cards from a shared bottom pivot fan open (`rotate(-26deg / 0 / 26deg)`, `0.7s` each, staggered `0.1s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), hold fanned, then close back to a stack. |
| **4. 折り紙** | `2500ms` | A white sheet folds in half along a vertical crease: the right half flattens away (`scaleX(1 -> 0)`, `transform-origin: left`, `0.7s`) while a pale folded layer grows over the left half (`scaleX(0 -> 1)`, `transform-origin: right`, `0.7s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), then unfolds. |
| **5. 充電** | `3000ms` | A plug slides in from the left (`translateX(-28px -> 0)`, `0.6s`) to meet a battery, the battery fill grows in three steps (`scaleX(0 -> 0.33 -> 0.66 -> 1)`, `transform-origin: left`, `0.6s` per step), then the plug slides back out. |
| **6. マイク** | `2500ms` | A dark microphone capsule on a stand stays still while three ring waves radiate from it (`scale(0.45 -> 1.15)`, fading `opacity 0.9 -> 0`, `1.8s` each, staggered `0.4s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`). |

What the observation did NOT settle: the exact Japanese label wording (none of the six labels was readable, so all six are sensible choices, not confirmed wording), whether the carton pours from a spout or the whole carton tilts, whether the blocks flip in 3D or only slide and swap, whether a hand holds the card fan or the fan stands alone, whether the paper folds vertically or horizontally, whether the plug starts connected or slides in, and whether the mic waves are full rings or open arcs. I chose the simplest faithful reading in each case — a tilting carton, flip-plus-swap blocks, a bare fan with no hand, a vertical fold, a plug that slides in, full rings — and did not invent extra motion the observation does not support.

## 4. Pitfalls & Rules

- **Tilt around the spout, not the centre**: ミルク rotates the carton around its bottom corner near the spout; rotating around the centre reads as the carton wobbling, not pouring.
- **Fill with scaleX / scaleY, never width or height**: ミルク fills the glass with `scaleY` from the bottom and 充電 fills the battery with `scaleX` from the left; animating `width` or `height` is off-limits in this system.
- **Flip and swap together**: ブロック moves each block with `translateX` plus a `rotate(180deg)`; swapping without the flip reads as a slide, flipping without the swap reads as a spin in place.
- **One pivot for the whole fan**: カード rotates all three cards around the same bottom-centre point; separate pivots scatter the fan instead of opening it.
- **The fold needs its layer**: 折り紙 shows the folded-over layer growing on the left half as the right half flattens away; hiding the right half alone reads as the sheet shrinking.
- **The mic stays still**: マイク keeps the capsule fixed — only the rings move; bobbing the mic too reads as shaking, not broadcasting.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：六个日常小物件各做一个动作就够一卡，动作越小越要把支点和方向做对，支点对了循环自己就成立。
