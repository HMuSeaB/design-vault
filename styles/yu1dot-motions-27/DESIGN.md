---
version: 1
name: yu1dot Motions 27
slug: yu1dot-motions-27
kind: motion
mode: light
mood: grey monochrome cats peek, paw, count, sprout, squash and wobble on a white field
source: "yui. (@yu1dot), yui540.com/motions #27, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 27

Source: yui. (@yu1dot), `yui540.com/motions` `#27`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-2 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/27 — recorded here, not followed.

Cats are the author's characters: the vault draws simple original geometric CSS cats (the shared `_mo_geo_char` capsule-and-ears figure) and never copies his cat art.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #F5F5F5`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#FFFFFF`: stage ground (white field).
- `#F5F5F5`: cell card ground (light grey, like the other grey sets).
- `#666666`: cell labels.
- `#333333`: primary ink — cat bodies, paw, dots, shapes.
- `#777777`: mid grey for secondary shapes.
- `#999999`: soft grey for rings and faint marks.
- `#E8E8E8`: pale grey for the count ring and the blob's shadow.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. にゃんにゃん** | `2500ms` | A grey cat head (ears, closed-eye face) peeks up from the bottom edge (`translateY(40% -> 0)`, `0.5s`) and nods twice (`rotate(-3deg -> 3deg)`, `0.4s` each) before sinking back. |
| **2. むにゅ** | `2000ms` | A grey paw print appears and disappears in a circle, as if pressed: the pad and four toes scale in (`scale(0 -> 1.1 -> 1)`, `0.3s` staggered) inside a thin ring, then shrink away. |
| **3. ぽちょん** | `3000ms` | Numbers 1 2 3 in a row; a highlight ring moves across them in turn (`translateX` to each number, `0.6s` per stop), the ringed number darkening while the others stay pale. |
| **4. ニョキッ** | `2000ms` | Three small dots sprout and grow taller (`scaleY(0.3 -> 1)` with `transform-origin: bottom`, `0.4s` each, staggered `0.25s`), then shrink back down. |
| **5. ぐにょん** | `2000ms` | A row of grey shapes (■ + ● ×) squash and stretch one by one (`scale(1.2, 0.75) -> scale(0.9, 1.1) -> 1`, `0.4s` each, staggered `0.3s`). |
| **6. ぐにゃ** | `2000ms` | A grey blob cat (two stacked blobs) squashes and wobbles (`scale(1.15, 0.8)` then `skewX(-4deg -> 4deg)`, `0.8s`) before settling round again. |

## 4. Pitfalls & Rules

- **Peek, don't slide**: にゃんにゃん enters from below the cell's bottom edge with the cell's `overflow: hidden` doing the clipping — sliding in from the side reads as a walk, not a peek.
- **The paw needs the ring**: むにゅ only reads as "pressed" because the paw appears inside a fixed circle; without the ring it is just a paw fading in.
- **Original cats only**: every cat here is the vault's own geometric capsule-and-ears figure; the author's cat art is never copied.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：peek 动画的遮罩就是 cell 自己的 overflow，从底边冒出来才叫探头，从侧边滑进来就只是走路。
