---
version: 1
name: yu1dot Motions 52
slug: yu1dot-motions-52
kind: motion
mode: light
mood: grey UI basics as a motions card — like/dislike capsule, tooltip, title scroll, slider, sun icon, A/kana switch
source: "yui. (@yu1dot), yui540.com/motions #52, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 52

Source: yui. (@yu1dot), `yui540.com/motions` `#52`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-3 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/52 — recorded here, not followed.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#FFFFFF`: stage ground (white field).
- `#EEEEEE`: cell card ground (light grey).
- `#666666`: cell labels.
- `#555555`: primary ink — thumbs, tracks, knobs, letters, sun.
- `#808080`: mid grey for inactive states and the tooltip target.
- `#9E9E9E`: soft grey for faint tracks and rays.
- `#E0E0E0`: pale grey for the unselected half of the capsules.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

What the observation did NOT settle: the exact Japanese label wording on the live card (the labels below are sensible readings, not transcriptions), the exact icon-morph steps in cell 5 (whether the slider knob itself becomes the sun or the two icons crossfade), and the exact toggle order in cells 1 and 6 (which side is active first). I chose the simplest faithful reading in each case — a crossfade morph, and like / A active first — and did not invent elaborate motion the observation does not support.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. いいね** | `2500ms` | A capsule holding a thumbs-up and a thumbs-down (simple SVG shapes, not the author's artwork). The thumbs-up pops first (`scale(0.7 -> 1.15 -> 1)`, `0.35s`), then the thumbs-down takes its turn, the active thumb dark (`#555555`) and the idle one pale (`#9E9E9E`). |
| **2. ツールチップ** | `2500ms` | A grey dot target with a small tooltip bubble above it: the bubble pops up (`translateY(8px -> 0)` + `opacity(0 -> 1)`, `0.6s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), holds, then sinks back. The bubble's arrow is a rotated square. |
| **3. タイトル** | `3000ms` | A heading sliding into view: the title text travels in from the left (`translateX(-100% -> 0)`, `0.7s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`) inside an overflow-hidden mask, holds, then slides out the same way. |
| **4. スライダー** | `3000ms` | A slider: the fill grows along the track (`scaleX(0 -> 1)`, `transform-origin: left`, `0.8s`) while the knob travels with it (`translateX(0 -> 120px)`, same easing), then both return. |
| **5. アイコン** | `3000ms` | An icon morphing between a slider control and a sun (brightness): the slider group scales out as the sun group scales in (`scale(0.7 -> 1)` + opacity crossfade, `0.7s`), the sun drawn as a CSS circle with rays, then back. The exact morph steps were not settled by observation; this crossfade is the simplest faithful reading. |
| **6. 入力切替** | `2500ms` | An input-mode switch toggling between A (latin) and あ (hiragana): a dark highlight block slides between the two letters (`translateX(0 -> 52px)`, `0.6s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), the active letter turning white. Toggle order was not settled by observation; A is active first. |

## 4. Pitfalls & Rules

- **Toggle, don't shuffle**: いいね and 入力切替 move only the active state (a pop, or the highlight block); the thumbs and letters stay put and only change colour — moving them too reads as a shuffle.
- **The tooltip needs its target**: ツールチップ only reads as a tooltip because the bubble appears above a fixed dot; without the target it is just a floating pill.
- **Mask the title**: タイトル slides inside an overflow-hidden mask so the text is clipped at the cell edge — sliding unmasked reads as the whole cell moving.
- **Fill with scaleX, never width**: スライダー grows its fill with `transform: scaleX` from the left edge; animating width is banned in this vault.
- **Sun from CSS, never emoji**: アイコン draws the sun as a circle plus ray bars; no platform emoji is used as a glyph anywhere.
- **No copied art**: the thumbs are simple SVG shapes and all other shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：灰色基础控件不用发明新动作，开关、提示、滑块各自动一下，卡片自己就成立了。
