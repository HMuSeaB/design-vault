---
version: 1
name: yu1dot Motions 43
slug: yu1dot-motions-43
kind: motion
mode: light
mood: grey UI controls as a motions card — tabs, icons, pagination, counter, list/grid switch, follow button
source: "yui. (@yu1dot), yui540.com/motions #43, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 43

Source: yui. (@yu1dot), `yui540.com/motions` `#43`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-2 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/43 — recorded here, not followed.

These are the same controls as the existing vault styles yu1dot-press-mechanisms and yu1dot-elastic-ui, seen here as a motions-card set — the controls themselves are not new, only their presentation as a six-cell ambient loop is. Cross-links: styles/yu1dot-press-mechanisms/DESIGN.md, styles/yu1dot-elastic-ui/DESIGN.md.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #F5F5F5`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#FFFFFF`: stage ground (white field).
- `#F5F5F5`: cell card ground (light grey, like the other grey sets).
- `#666666`: cell labels.
- `#333333`: primary ink — tabs, icons, numbers, buttons.
- `#777777`: mid grey for inactive states.
- `#999999`: soft grey for faint tracks.
- `#E8E8E8`: pale grey for the unselected tab and the pagination track.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. タブ** | `2000ms` | An A/B switch: a dark highlight block slides between A and B (`translateX(0 -> 52px)`, `0.4s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), the active letter turning white. |
| **2. アイコン** | `2500ms` | A download-arrow and a bar-chart icon side by side, popping in turn (`scale(0.7 -> 1.15 -> 1)`, `0.35s` each, staggered `0.6s`). |
| **3. ページネーション** | `3500ms` | Numbers 1 2 3 4 in a row; a highlight circle moves across them (`translateX` to each number, `0.6s` per stop), the circled number turning white on dark. |
| **4. 個数** | `2500ms` | A counter reading "− 1 +" then "− 2 +": the number changes 1↔2 (old digit slides out, new slides in, `0.3s`) while the − and + buttons press (`scale(0.9)`) in turn. |
| **5. 表示形式** | `2500ms` | A button reading カラム; its icon switches between list and grid (the list lines fade out as the grid squares scale in, `0.4s`, then back). |
| **6. フォロー** | `2500ms` | A pill button reading "✓ フォロー中"; the check mark pops in and out (`scale(0 -> 1.2 -> 1)`, `0.35s`) on each cycle. |

## 4. Pitfalls & Rules

- **Slide the block, not the letters**: タブ moves only the highlight block; the A and B stay put and only change colour — moving the letters too reads as a shuffle.
- **One digit at a time**: 個数 swaps the digit with a slide, never a fade — a fade reads as a blink, a slide reads as counting.
- **Same controls, new frame**: these six are the press-mechanisms / elastic-ui controls in a motions card; do not present them as newly invented controls.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：同一个控件换个框子就是另一套样式，卡片循环只负责让它自己动起来，不用再发明新控件。
