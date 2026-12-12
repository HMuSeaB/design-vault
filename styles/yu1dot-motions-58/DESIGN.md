---
version: 1
name: yu1dot Motions 58
slug: yu1dot-motions-58
kind: motion
mode: light
mood: grey everyday moments as a motions card — curtain cat, rattling pot lid, faucet, peeling sticker, flashlight beam, sliding-door cat
source: "yui. (@yu1dot), yui540.com/motions #58, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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
  grey-light: "#C8C8C8"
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

# Design System: yu1dot Motions 58

Source: yui. (@yu1dot), `yui540.com/motions` `#58`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-4 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/58 — recorded here, not followed.

These are plain grey everyday moments — a curtain, a pot, a faucet, a sticker, a flashlight, a sliding door — seen here as a motions-card set. Nothing here is a new control; the card only makes each small moment move on its own loop. The two cats are simple original grey flat/line shapes drawn from scratch, never emoji.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#F5F5F5`: page ground around the stage.
- `#FFFFFF`: stage ground (white field), the sticker, the water stream, the sliding-door interior, and the cats' eyes.
- `#EEEEEE`: cell card ground (light grey).
- `#666666`: cell labels.
- `#555555`: primary ink — text and the darkest marks.
- `#808080`: mid grey for the cats, the pot body, the flashlight body, and the sticker star.
- `#8C8C8C`: dark grey for the curtain rod, the pot knob and handles, the flashlight head, and the door handle.
- `#9A9A9A`: text grey for the "z Z" above the sleeping cat.
- `#BFBFBF`: mid-light grey for the curtain pleats, the pot lid, and the sliding-door panel.
- `#C8C8C8`: light grey for the curtain pleats and the sink basin.
- `#E0E0E0`: pale grey for the sticker's peeled underside.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response. All timings are eye estimates.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. カーテン** | `3000ms` | A pleated curtain (two panels, static `repeating-linear-gradient` pleats) parts to reveal a sitting grey cat behind it: the left panel slides left and the right panel slides right (`translateX(∓52px)`, `0.7s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), the cat fades and settles in (`scale(0.92 -> 1)`, opacity `0 -> 1`), holds, then the curtain closes again. |
| **2. 鍋** | `2500ms` | A grey pot with its lid rattling from boiling: the lid jumps in place in three short hops (`translateY(0 -> -10px -> 0)`, with a small `rotate(±2deg)` wobble, `2.0s` multi-stop keyframes, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), while two white steam puffs rise and fade above it (staggered `0.5s`). The pot body never moves. |
| **3. 蛇口** | `3000ms` | A grey faucet with water running: the white stream grows down from the spout (`scaleY(0 -> 1)`, `transform-origin: top`, `0.6s`), holds, then retracts back up (`scaleY(1 -> 0)`) as the tap turns off, over a pale grey basin. |
| **4. シール** | `3000ms` | A white rounded sticker with a grey star peels off the surface: the whole sticker lifts and tilts around its bottom-left corner (`rotate(0 -> -14deg)`, `translateY(-10px)`, `0.8s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), a small pale-grey curled corner lifts at the top-right, then it settles flat again. |
| **5. 懐中電灯** | `3500ms` | A grey flashlight sweeps a beam of light across the cell: the white trapezoid beam (static `clip-path`, opacity `0.45`) rotates around the flashlight head (`transform-origin: left center`, `-24deg -> 26deg` with a small overshoot back to `21deg`, `2.8s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), then sweeps back. The flashlight itself never moves. |
| **6. 引き戸** | `3500ms` | A grey sliding door opens to reveal a sleeping grey cat: the full door panel slides left out of the frame (`translateX(0 -> -178px)`, `0.8s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), the lying cat (closed eyes as two short white lines) is revealed behind it, and a small "z" and a larger "Z" (`#9A9A9A`, `font-weight: 900`) float up and fade above the cat, then the door slides shut. |

What the observation did NOT settle: the exact Japanese label wording (all six labels are sensible choices, not confirmed wording), whether the curtain closes again after parting or stays open, whether the pot lid jumps or only wobbles in place, whether the faucet stream is continuous or drips, whether the sticker peels from a corner or lifts whole, which direction the flashlight beam sweeps first, and whether the sliding door slides left or right. I chose the simplest faithful reading in each case — curtain closes again, lid jumps in three hops, a single continuous stream, a corner peel, beam sweeps left to right first, door slides left — and did not invent extra motion the observation does not support.

## 4. Pitfalls & Rules

- **Move the curtain, not the cat**: カーテン slides only the two panels; the cat behind them only fades and settles — sliding the cat sideways reads as the cat walking away.
- **The lid jumps, the pot stays**: 鍋 rattles the lid alone with `translateY` hops; shaking the pot body reads as an earthquake, not boiling.
- **Grow the stream with scaleY, never width**: 蛇口 grows its water with `transform: scaleY` from the spout; animating `width` is off-limits in this system.
- **Peel from the corner**: シール rotates the sticker around its bottom-left corner with a curled corner lifting; lifting the whole sticker flat reads as a card being picked up.
- **Rotate the beam around the head**: 懐中電灯 rotates only the beam around the flashlight head (`transform-origin: left center`); moving the flashlight too reads as a shaking hand.
- **Let the cat sleep**: 引き戸 slides only the door panel — the cat stays still with closed eyes and only the "z Z" floats; waking the cat (opening its eyes) invents a second scene.
- **No copied art**: both cats are original grey flat/line shapes drawn from scratch — no author artwork is reproduced, and no emoji is used as a glyph.

## Learned

这套教了我什么：日常小物不用新控件也能做一卡六格，只要每个格子只讲一个瞬间、讲清楚，循环自己就成立。
