---
version: 1
name: yu1dot Motions 63
slug: yu1dot-motions-63
kind: motion
mode: light
mood: grey UI components as a motions card — book carousel, pagination, switch, accordion, counter flip, dock blocks
source: "yui. (@yu1dot), yui540.com/motions #63, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 63

Source: yui. (@yu1dot), `yui540.com/motions` `#63`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-3 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/63 — recorded here, not followed.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card: カルーセル, ページネーション, スイッチ, アコーディオン, カウンター, ドック.

## 2. Colour Palette and Roles

- `#F5F5F5`: page ground around the stage.
- `#FFFFFF`: stage ground (white field).
- `#EEEEEE`: cell card ground (light grey).
- `#666666`: cell labels.
- `#555555`: primary ink — book cover, pagination ring, switch ON track, accordion header, flip board, dock blocks.
- `#808080`: mid grey for secondary shapes (book pages, dock blocks).
- `#9E9E9E`: soft grey for faint tracks (switch OFF track, dock blocks).
- `#E0E0E0`: pale grey for page lines and the accordion panel.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. カルーセル** | `3600ms` | A book seen face-on: a dark cover with a pale right page that flips over the spine (`rotateY(0 -> -180deg)`, `transform-origin: left center`, `1.4s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), holds, then the remount resets it. |
| **2. ページネーション** | `3500ms` | Numbers 1 2 3 4 in a row; a highlight ring moves across them (`translateX` to each number, `0.6s` per stop), the ringed number darkening while the others stay pale. |
| **3. スイッチ** | `2200ms` | A pill track with a round knob: the knob slides left to right (`translateX(0 -> 58px)`, `0.6s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`) while a dark ON layer fades in over the pale OFF track (opacity only) and the ON label fades in as OFF fades out. |
| **4. アコーディオン** | `3000ms` | A header bar with a chevron; the panel below unfolds (`scaleY(0 -> 1)`, `transform-origin: top`, plus opacity, `0.7s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), holds open, then folds back (`scaleY(1 -> 0)`) as the chevron rotates back (`rotate(180deg -> 0)`). |
| **5. カウンター** | `2500ms` | A flip-board digit: the old digit "1" flips away (`rotateX(0 -> -90deg)`, `0.5s`) and the new digit "2" flips in (`rotateX(90deg -> 0)`, `0.5s`), like a split-flap board. |
| **6. ドック** | `3200ms` | Five grey blocks in a row; a magnification pulse passes along them left to right, each block growing in turn (`scale(1 -> 1.45)` with `translateY(-10px)`, `transform-origin: bottom center`, `0.7s` each, staggered `0.25s`), like macOS Dock magnification. |

What the observation did NOT settle: the exact Japanese label wording on the live card (the labels above are sensible readings, not transcriptions), the exact page count of the book carousel (this rebuild shows one flipping page only), and the exact dock magnification curve (this rebuild uses a plain ease-out scale/translate pulse per block, not a measured curve). In each case the simplest faithful reading was chosen; no elaborate motion beyond what the observation supports was invented.

## 4. Pitfalls & Rules

- **Flip the page, not the book**: カルーセル rotates only the right page around the spine; the cover and left page stay put — moving the whole book reads as a tumble, not a page turn.
- **Slide the ring, not the numbers**: ページネーション moves only the highlight ring; the numbers stay put — moving the numbers too reads as a shuffle.
- **Fade the track, slide the knob**: スイッチ changes state by sliding the knob and cross-fading the track layer (opacity only); animating the track colour or width would break the transform-and-opacity-only rule.
- **Scale the panel, never its height**: アコーディオン expands with `scaleY` (`transform-origin: top`) plus opacity — height animation is forbidden in this vault.
- **The dock is scale, not spring**: ドック magnification is a scale/translate pulse with yu1dot ease-outs only — no spring cubic-bezier, no Guanmo JS physics.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：UI 控件的动效不用新发明，每个控件只要一个最像它自己的动作就够了，翻页就翻页，开关就滑动，放大就放大。
