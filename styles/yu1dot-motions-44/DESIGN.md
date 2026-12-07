---
version: 1
name: yu1dot Motions 44
slug: yu1dot-motions-44
kind: motion
mode: light
mood: grey small motions as a motions card — newton cradle, headphones and notes, rotating squares, dots, message dots, LOAD
source: "yui. (@yu1dot), yui540.com/motions #44, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 44

Source: yui. (@yu1dot), `yui540.com/motions` `#44`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-3 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/44 — recorded here, not followed.

Six small grey toys in one card: a Newton's cradle, headphones with floating notes, a ring of rotating squares, two dots passing each other, typing dots, and LOAD fading in letter by letter. Nothing here is a control — every cell is a tiny ambient motion, and the grey monochrome is the whole look.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#F5F5F5`: page ground behind the stage.
- `#FFFFFF`: stage ground (white field).
- `#EEEEEE`: cell card ground (light grey).
- `#666666`: cell labels.
- `#555555`: primary ink — letters, dots, headphone cups.
- `#808080`: mid grey — cradle balls and strings, squares, notes.
- `#9E9E9E`: soft grey — the second travelling dot, the paler note.
- `#E0E0E0`: faint grey for the cradle's top bar.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. ニュートン** | `2800ms` | A Newton's cradle: five balls on strings under a top bar. The left end ball swings out (`rotate(0 -> -30deg)`, `0.6s`) and back, then the right end ball swings out (`rotate(0 -> 30deg)`, `0.6s`) and back; the three middle balls stay still. |
| **2. ヘッドホン** | `3000ms` | Headphones (arc band, two ear cups) with two music notes drawn as SVG paths floating up beside them (`translateY(0 -> -16px)`, `opacity 0 -> 1 -> 0`, `0.8s` each, staggered `0.4s`). |
| **3. 回転** | `2400ms` | Eight small squares arranged in a ring; the whole ring turns one full revolution (`rotate(0 -> 360deg)`, `1.6s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`) and rests before the next cycle. |
| **4. ドット** | `2600ms` | Two dots travelling back and forth past each other on one line: the darker dot goes left-to-right while the paler dot goes right-to-left (`translateX(-44px <-> 44px)`, `2.2s`, `ease-in-out`), then they swap back. |
| **5. メッセージ** | `1800ms` | Three message/typing dots bouncing in sequence (`translateY(0 -> -10px -> 0)`, `0.6s` each, staggered `0.15s`), looping inside the cycle. |
| **6. LOAD** | `3200ms` | The letters L O A D fading in one by one (`opacity 0 -> 1`, `0.6s` each, staggered `0.25s`), holding, then the whole word fading out together (`opacity 1 -> 0`, `0.5s`). |

What the observation did NOT settle: the exact Japanese label wording on the original card (the labels above are my own sensible choices, not a transcription), the exact swing angle and period of the cradle, the exact fade timing and letter count behaviour of LOAD, and whether the rotating squares turn continuously or once per cycle. I chose the simplest faithful reading in each case — one swing per end ball per cycle, one full ring turn per cycle, letters fading in once and out once — and did not invent extra motion the observation does not support.

## 4. Pitfalls & Rules

- **Only the end balls move**: ニュートン swings the two outer pendulums only; the three middle balls and strings never move — moving them all reads as a chandelier, not a cradle.
- **Draw the notes, never type them**: ヘッドホン draws the music notes as SVG paths (stem + note heads); a typed note glyph would be a platform emoji-style character, which is forbidden here.
- **One turn, then rest**: 回転 turns the ring once per cycle with an ease and a pause; a continuous linear spin reads as a loading spinner, not a yu1dot timeline toy.
- **Dots pass, not collide**: ドット keeps the two dots on the same line crossing each other; giving them separate lanes reads as two independent sliders.
- **No copied art**: all shapes are clean geometric CSS/SVG — no author artwork is reproduced.

## Learned

这套教了我什么：小动效卡片不用发明新东西，六个最简单的灰色小动作排在一起，自己动起来就够了。
