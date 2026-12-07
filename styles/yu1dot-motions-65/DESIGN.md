---
version: 1
name: yu1dot Motions 65
slug: yu1dot-motions-65
kind: motion
mode: light
mood: grey physical-feel motions as a motions card — tab slide, capsule snap, sticker peel, ball and rods, tail wag, drawn rectangle
source: "yui. (@yu1dot), yui540.com/motions #65, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 65

Source: yui. (@yu1dot), `yui540.com/motions` `#65`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-3 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/65 — recorded here, not followed.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card: タブ, カプセル, シール, ボール, しっぽ, 囲み.

## 2. Colour Palette and Roles

- `#FFFFFF`: stage ground (white field).
- `#EEEEEE`: cell card ground (pale grey).
- `#F5F5F5`: page ground outside the stage.
- `#666666`: cell labels.
- `#555555`: primary ink — tabs, letter A, rectangle outline, capsule.
- `#808080`: mid grey — sticker body, ball, rods, tail body.
- `#9E9E9E`: soft grey — inactive tab track, rod shading, sticker underside.
- `#E0E0E0`: faint grey — sticker underside highlight, tail-body shading.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. タブ** | `2600ms` | A three-tab pill track (A B C on `#E8E8E8`); a dark indicator block slides between the tabs (`translateX(0 -> 56px -> 112px)`, `0.7s` per stop, `cubic-bezier(0.64, 0.08, 1, 0.97)`), the covered letter turning white. Estimate only. |
| **2. カプセル** | `2400ms` | A grey capsule (140px × 56px) made of two halves; the halves snap apart (`translateX(±28px)` with a slight `rotate(±4deg)`, `0.7s`, overshoot in multi-stop keyframes), hold briefly, then rejoin to a whole capsule. Estimate only. |
| **3. シール** | `3000ms` | A square grey sticker; its bottom-right corner lifts and curls away — a triangular flap rotates up from the corner (`rotate(0 -> -100deg)`, `transform-origin: bottom right`, `0.8s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`) revealing a pale underside, then settles back flat. Estimate only. |
| **4. ボール** | `2800ms` | Two fixed vertical grey rods with a ball rolling between them: the ball travels side to side (`translateX(-34px -> 34px -> -34px)`, `0.8s` per pass) with a small vertical bob, the rods never moving. Estimate only. |
| **5. しっぽ** | `2200ms` | A plain rounded grey body (our own minimal geometric shape, not the author's cat art) with a tail wagging side to side (`rotate(-28deg -> 28deg)`, `transform-origin: bottom`, `0.7s` per swing). Estimate only. |
| **6. 囲み** | `3000ms` | The letter A in dark grey with a rectangle outline drawn around it: an SVG rect outline animates via `stroke-dashoffset` (`432 -> 0`, `0.8s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), holds, then resets. Never a width/height animation. Estimate only. |

What the observation did NOT settle: the exact Japanese label wording on the original card (the six labels above are our sensible choices, kept consistent between this doc, the demo, and the meta file); the exact peel curl shape of the sticker (we chose a simple triangular corner flap); the exact tail owner and body shape (we chose a plain rounded body, deliberately not the author's cat); and the exact draw order of the rectangle around the A (we chose a single continuous dashoffset sweep). For each of these we chose the simplest faithful reading and did not invent elaborate motion the observation does not support.

## 4. Pitfalls & Rules

- **Slide the indicator, not the tabs**: タブ moves only the dark block; the letters stay put and only change colour — moving the letters too reads as a shuffle.
- **Halves must rejoin exactly**: カプセル snaps apart and returns to `translateX(0)` with no gap left — a leftover seam reads as a broken capsule, not a snap.
- **Peel is a corner, not a disappearance**: シール lifts only its corner flap; the sticker body stays in place and never fades out — fading the whole sticker reads as a blink, not a peel.
- **Rods stay fixed**: ボール is the only moving part; the rods never translate or wobble, or the pass reads as the rods dodging the ball.
- **Own shape for the tail**: しっぽ uses a plain rounded body drawn here, never the author's cat art.
- **Draw, don't grow**: 囲み uses `stroke-dashoffset` on an SVG rect outline (or a scaleX/scaleY border trick) — never width/height animation, which reads as a box inflating rather than a line being drawn.
- **No copied art**: all shapes are clean geometric CSS/SVG — no author artwork is reproduced.

## Learned

这套教了我什么：物理感不用复杂弹簧，两个灰色块分开再合上、一个角掀起来，就已经够像真的东西在动。
