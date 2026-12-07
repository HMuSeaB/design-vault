---
version: 1
name: yu1dot Motions 39
slug: yu1dot-motions-39
kind: motion
mode: light
mood: pink letters flip and sway, indicator ring, command key morph, presser squashes balls, folding band, sliding blocks
source: "yui. (@yu1dot), yui540.com/motions #39, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
colors:
  background: "#FFF2F2"
  card: "#FFEBEB"
  element: "#FF8FB0"
  element-dim: "#666666"
  element-faint: "#FFCFD9"
  accent: "#FF8FB0"
  pink-mid: "#FF97AD"
  pink-deep: "#E85A7A"
  pink-soft: "#FFBECC"
  brown: "#A1857E"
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

# Design System: yu1dot Motions 39

Source: yui. (@yu1dot), `yui540.com/motions` `#39`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-2 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/39 — recorded here, not followed.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFF2F2`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #FFEBEB`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #FF97AD`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#FFF2F2`: stage ground (pale pink, approximation from watching).
- `#FFEBEB`: cell card ground.
- `#FF97AD`: cell labels.
- `#FF8FB0`: primary accent (approximation from watching), letters, dots, balls, blocks.
- `#E85A7A`: deep pink for the command-key squares and the folding band's dark end.
- `#FFBECC`: soft pink for secondary shapes.
- `#A1857E`: brown end-state of the indicator colour shift.
- `#666666`: dim text.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. もじ** | `2500ms` | Three bold pink letters (A B C) flip one by one (`rotateX(0 -> 360deg)` with staggered delays, `0.5s` each), then the row sways side to side (`rotate(-4deg -> 4deg)`, `0.8s`). |
| **2. インジケーター** | `2000ms` | Three dots in a row; the middle dot pulses out a ring (`scale(1 -> 2.2)`, `opacity: 1 -> 0`, `0.8s`) while its colour shifts pink to brown (`#FF8FB0 -> #A1857E`). |
| **3. command** | `2500ms` | A pink dot (`scale(1)`) morphs into a ⌘ shape of four small squares (dot scales to 0 as the four squares scale in, `0.4s` staggered), then a rounded-square outline fades in around them (`opacity: 0 -> 1`, `0.4s`). |
| **4. プレス** | `2000ms` | A presser bar above hammers down (`translateY(0 -> 34px)`, `0.3s`); three pink balls on a line below squash (`scale(1, 1) -> scale(1.15, 0.7)`) on impact and spring back (`0.4s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`). |
| **5. 折りたたみ** | `2500ms` | A horizontal gradient band (pink to deep pink) folds at a middle joint into an elbow shape (`transform-origin: center`, left half `rotate(0 -> 35deg)`, right half `rotate(0 -> -35deg)`, `0.6s`) and unfolds back. |
| **6. ブロック** | `3000ms` | Three pink rectangles slide, rotate and rearrange (`translateX` + `rotate(0 -> 90deg)` in sequence, `0.5s` each, staggered `0.3s`), ending in a new arrangement before resetting. |

## 4. Pitfalls & Rules

- **Keep the flip readable**: letters flip with `rotateX`, not `rotateY` — a Y-flip mirrors the glyph mid-turn and reads as a different letter (once looked like a T).
- **Ring pulse needs its own layer**: the indicator ring is a separate bordered element scaling from the dot's centre; scaling the dot itself would smear the colour shift.
- **Fold from the joint**: both band halves rotate around the shared middle edge; rotating around each half's own centre reads as two sliding bars, not a fold.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：一个翻转字母要先定好翻转轴，rotateX 保持字形可读，rotateY 会在中途把字母翻成别的样子。
