---
version: 1
name: yu1dot Motions 47
slug: yu1dot-motions-47
kind: motion
mode: light
mood: grey UI controls as a motions card — browser tabs, light/dark switch, counter, notification badge, dates, align icons
source: "yui. (@yu1dot), yui540.com/motions #47, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 47

Source: yui. (@yu1dot), `yui540.com/motions` `#47`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-2 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/47 — recorded here, not followed.

These are the same controls as the existing vault styles yu1dot-press-mechanisms and yu1dot-elastic-ui, seen here as a motions-card set — the controls themselves are not new, only their presentation as a six-cell ambient loop is. Cross-links: styles/yu1dot-press-mechanisms/DESIGN.md, styles/yu1dot-elastic-ui/DESIGN.md.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #F5F5F5`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#FFFFFF`: stage ground (white field).
- `#F5F5F5`: cell card ground (light grey, like the other grey sets).
- `#666666`: cell labels.
- `#333333`: primary ink — tabs, switch, counter, bell, dates, align icons.
- `#777777`: mid grey for inactive states.
- `#999999`: soft grey for faint tracks.
- `#E8E8E8`: pale grey for the unselected tab and the light-mode square.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. タブ** | `3000ms` | A browser tab bar with two "タイトル ×" tabs and a +: the tabs close and open in turn (one tab shrinks to nothing with `scaleX(1 -> 0)` + `opacity: 0`, `0.4s`, then grows back) while the + stays put. |
| **2. ライト・ダークモード** | `2000ms` | A square switch flipping between a moon (dark square) and a sun (white square): the square flips (`rotateY(0 -> 180deg)`, `0.5s`) and the face swaps at the edge-on midpoint. |
| **3. カウンター** | `2000ms` | A pill counter reading "− 1 +"; the plus button pulses on press (`scale(1 -> 0.85 -> 1.05 -> 1)`, `0.4s`) while the number holds at 1. |
| **4. 通知バッジ** | `2500ms` | A bell shakes (`rotate(-14deg -> 14deg)` three times, `0.5s`) and the badge number pops between 1 and 12 (digits swap with a scale pop, `0.3s`). |
| **5. 現在位置** | `3000ms` | Dates "23日 [24日] 25日": a dark highlight circle moves across the dates (`translateX` to each date, `0.6s` per stop), the circled date turning white on dark. |
| **6. 整列** | `3000ms` | Left / centre / right align icons in a row; a highlight cycles across them (`opacity` of the highlight bar under each icon, `0.5s` per stop), the active icon darkening. |

## 4. Pitfalls & Rules

- **The + never moves**: in タブ the + is a fixed affordance; animating it with the tabs reads as a third tab closing.
- **Face swap at edge-on**: ライト・ダークモード swaps moon for sun only at the flip's midpoint, when the square is edge-on — swapping earlier shows both faces at once.
- **Badge pop, not slide**: 通知バッジ changes number with a scale pop; sliding digits read as a counter, but a badge is a flag, not a count-up.
- **Same controls, new frame**: these six are the press-mechanisms / elastic-ui controls in a motions card; do not present them as newly invented controls.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：开关翻面的时候，月亮和太阳只能在翻到侧面、看不见的那一刻换，早一刻就会两张脸同时露出来。
