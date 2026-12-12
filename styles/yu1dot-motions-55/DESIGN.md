---
version: 1
name: yu1dot Motions 55
slug: yu1dot-motions-55
kind: motion
mode: light
mood: grey icon morphs as a motions card — toast, download, picture-in-picture, expand/shrink, close, puzzle lift
source: "yui. (@yu1dot), yui540.com/motions #55, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 55

Source: yui. (@yu1dot), `yui540.com/motions` `#55`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-4 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/55 — recorded here, not followed.

These are six grey icon morphs — each cell shows a before/after pair side by side in time, morphing from one state to the other and back. Nothing here is a new icon; the card only makes each familiar icon change shape on its own loop.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#F5F5F5`: page ground around the stage.
- `#FFFFFF`: stage ground (white field).
- `#EEEEEE`: cell card ground (light grey).
- `#666666`: cell labels.
- `#555555`: primary ink — arrow heads, hollow rectangle outline, expand/shrink arrows.
- `#808080`: mid grey for the wine glasses, download arrow, solid rectangle, close bars, puzzle piece.
- `#BFBFBF`: mid grey for the static puzzle tiles.
- `#C8C8C8`: grey for the empty puzzle slot revealed when the piece lifts.
- `#E0E0E0`: pale grey for the tray shadow / faint marks.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response. All timings are eye estimates.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. 乾杯** | `3000ms` | A single wine glass (bowl + stem + base, `#808080`) holds, then fades and scales down (`0.6s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`) while two smaller glasses slide in from the sides and tilt toward each other for the clink (`rotate(±8deg)`, `0.6s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), hold, then fade out. |
| **2. ダウンロード** | `2800ms` | A download arrow (shaft + chevron head, `#555555`) drops from above into a tray (`translateY(-56px -> 0)`, `0.7s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), fades into the tray on landing, and the tray pops (`scale(1 -> 1.08 -> 1)`, `0.6s`) before everything fades out. |
| **3. ピクチャーインピクチャー** | `3000ms` | A solid rounded rectangle (`#808080`) holds, then scales down and fades out (`0.6s`) while a hollow rounded rectangle (6px `#555555` outline, transparent fill) scales in with a small overshoot (`scale(0.9 -> 1.06 -> 1)`, `0.7s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`); a small solid mini-rectangle pops in at its bottom-right corner as the picture-in-picture inset. |
| **4. 拡大縮小** | `2600ms` | Four diagonal arrows at the corners pointing outward (expand) rotate as one group by 180° (`0.8s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`, slight overshoot past 180° then settling), so each arrow lands at the opposite corner pointing inward (shrink); the group then rotates a further 180° back to the start. |
| **5. 閉じる** | `2400ms` | A single slash bar (`rotate(45deg)`, `#808080`) holds; a second bar at `rotate(-45deg)` scales in with overshoot (`scale(0.6 -> 1.12 -> 1)`, `0.6s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`) to complete the ×, holds, then scales out again, leaving the slash. |
| **6. パズル** | `3000ms` | A 2×2 grid of grey tiles; the top-right tile is a puzzle piece (rounded square with a circular tab, `#808080`) that lifts off the surface (`translateY(-20px)`, `rotate(-4deg)`, `scale(1.05)`, `0.7s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`) while the empty slot beneath (`#C8C8C8`) fades in, then settles back down. |

What the observation did NOT settle: the exact Japanese label wording for all six cells (the labels here — 乾杯, ダウンロード, ピクチャーインピクチャー, 拡大縮小, 閉じる, パズル — are sensible choices, not confirmed wording), whether the two clinking glasses are wine glasses or plain tumblers, whether the download arrow lands inside a tray or a folder, whether the picture-in-picture cell shows the inset rectangle or only the hollow frame, and whether the puzzle cell lifts one piece or slides it sideways. I chose the simplest faithful reading in each case — wine glasses, a tray, an inset mini-rectangle, a straight upward lift — and did not invent extra motion the observation does not support.

## 4. Pitfalls & Rules

- **Morph by crossfade, not by redrawing**: each cell swaps whole shapes with `transform` + `opacity` — redrawing a path mid-morph reads as a glitch, a clean fade with a scale overshoot reads as a morph.
- **The tray stays put**: ダウンロード drops only the arrow — moving the tray reads as a layout shift, not a download landing.
- **Fill with scaleX / scale, never width**: ピクチャーインピクチャー grows its hollow frame with `transform: scale`; animating `width` or `height` is off-limits in this system.
- **Rotate the group, not the arrows**: 拡大縮小 rotates one container of four arrows by 180° — rotating each arrow in place would spin them without moving them to the opposite corner.
- **The slash is the anchor**: 閉じる keeps the first bar still and only brings the second bar in — moving both bars reads as a spin, not a slash becoming a close mark.
- **No copied art**: all shapes are clean geometric CSS/SVG — no author artwork is reproduced.

## Learned

这套教了我什么：图标变形不用画路径插值也能成立，只要前后两个状态各画干净、交接时一个淡出一个带过冲淡入，眼睛自己会补完中间的变形。

