---
version: 1
name: yu1dot Motions 32
slug: yu1dot-motions-32
kind: motion
mode: light
mood: grey monochrome 2x2 rounded cards on a 640x640 stage with an 8.8s multi-beat loading narrative
source: "yui. (@yu1dot), yui540.com/motions #32, https://yui540.com/motions (closed source: React + @emotion/styled, footer forbids reproduction; numerical specs extracted from bundle/CSSOM analysis)"
colors:
  background: "#F5F5F5"
  card: "#FFFFFF"
  element: "#333333"
  element-dim: "#999999"
  element-faint: "#E0E0E0"
  accent: "#AAAAAA"
  grey-mid: "#CCCCCC"
  grey-rope: "#D9D9D9"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "Noto Sans JP, system sans, sans-serif", fontSize: 15px, fontWeight: 800, lineHeight: 1.1 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 12px, fontWeight: 900, lineHeight: 28px }
spacing:
  stage-size: 640px
  grid-gap: 24px
  card-padding: 24px
rounded:
  card: 30px
  button: 9999px
  pill: 9999px
---

# Design System: yu1dot Motions 32

Source: yui. (@yu1dot), `yui540.com/motions` `#32`. Numerical geometry, colors, `transform-origin` pivots, and `@keyframes` stops below were extracted via Next.js bundle & CSSOM analysis and abstracted into copyright-free structural blueprints.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF` / soft monochrome background), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×2 Card Positioning** (absolute coordinates inside 640×640 stage, each `264px × 211px`, `border-radius: 30px`, `overflow: hidden; transform: translateZ(0)`):
  - Cell 1 (Top-Left): `top: 98px; left: 44px`
  - Cell 2 (Top-Right): `top: 98px; right: 44px`
  - Cell 3 (Bottom-Left): `bottom: 98px; left: 44px`
  - Cell 4 (Bottom-Right): `bottom: 97px; right: 44px`
- **Story Label**: `font-size: 15px; font-weight: 800; line-height: 1.1; color: #999999`.

## 2. Colour Palette and Roles

- `#F5F5F5`: outer viewport ground & silhouette cutout fill.
- `#FFFFFF`: stage ground & blink highlight.
- `#333333`: metadata footer ink.
- `#999999`: loading copy & second character tint.
- `#AAAAAA`: progress bar fill, flower stem/center, character ink.
- `#CCCCCC`: bottom peeking figure.
- `#D9D9D9`: swing ropes (`6px` wide).
- `#E0E0E0`: progress track (`80×15px`) & soft ground shadow (`filter: blur(4px)`).

## 3. Per-Cell DOM Skeleton, Independent Clocks & Exact Keyframes

| Cell | `setInterval` | DOM Skeleton & Pivots | Exact Timeline & Keyframe Stops |
|---|---|---|---|
| **1. Pair + Heart** (Top-Left) | `4000ms` | 2 mirrored figures (`120px`, 2nd `scaleX(-1)`, `--d1: 0.1s`) + floating heart (`60×60px`, `transform-origin: center bottom`) | Bodies breathe (`1s infinite`: `scale 1 1 -> 1.04 1.025`) & shift (`3s` @ `0.1s`: `translate 0 -> -4%`). Heart travels (`2s linear 0.6s`: `opacity 0 -> 20%/80% 1 -> 0`, `translate(-50%,-80%) -> (-50%,-150%)`) with inner pop (`0.55s` @ `0.8s`: `scale(0.8) -> 50% scale(1.3,1.15) -> (1,1)`). |
| **2. Loading Story** (Top-Right) | `8800ms` | 4 stacked text lines (`top: 84px`, `--delay: 0.2s, 2.2s, 4.2s, 6.2s`) + track (`80×15px`, `bottom: 84px`, `::after` fill) + 7 corner peek slots (`120px`, `transform-origin: 50% 90%`) | Text fades `0.4s linear` in (`--delay`) and out (`+1.4s`). Bar steps in 5 chained animations (`0.7s ease-in-out`): `0->25%` (`0.2s`), `25->50%` (`2.2s`), `50->75%` (`4.2s`), `75->100%` (`6.2s`), `100->0%` (`0.5s` @ `8.2s`). Peeks pop `0.7s` (`translate 0 82% scale(1.3,0.9) -> 60% 0 -5% scale(0.9,1.06) -> 0 0`) and retract `0.5s` (`+1.4s`); final 4-corner burst fires at `6.2s, 6.25s, 6.3s, 6.35s`. |
| **3. Flower** (Bottom-Left) | `4300ms` | Stem (`4.7%×65.8%`, `::before`) + Left/Right leaves (`transform-origin: 100% 87%` / `0% 87%`) + Blossom (`80%`) + Center (`22.8%`, `#aaa`) | Stem (`0.4s 0s`: `height 0->37%`; `0.3s 1.6s`: `37%->100%`; `0.6s 3.2s`: `100%->0%`). Left leaf (`0.8s 0.4s`: `scale(0) rotate(-50deg) skewX(-10deg) -> 50% scale(1.1) rotate(10deg) -> scale(1)`). Right leaf (`0.8s 0.3s`). Blossom (`0.7s 1.85s`: `scale(0) rotate(-30deg) -> 50% scale(1.1) rotate(5deg) -> scale(1)`), retract (`0.4s 3s`). |
| **4. Swing** (Bottom-Right) | `3000ms` | Pivot box (`120×163px`, `top: 0; left: 72px`, `transform-origin: top center`) + 2 ropes (`6px×200%`, `#d9d9d9`) + seat (`100%×15px`, `#aaa`) + ground shadow (`blur(4px)`) + rising notes (`2s linear`, delays `0.5s, 0.9s`) | Swing pendulum (`1.5s ease-in-out infinite alternate`): `translate(15%,-4%) rotate(-7deg) scale(0.9) -> translate(-10%,0) rotate(5deg) scale(1.04)`. Shadow (`3s infinite`): `translate(40%,0%) scale(1.6) opacity 1 -> 50% (-110%,140%) scale(2.5) opacity 0.6`. |
| **5. Bottom Figure** | `2000ms` | Bottom-center SVG (`140px`, `translate(-50%, 50%)`) | Infinite breath (`2s`: `scale(1,1) -> 50% (1.05,1.02)`), ear twitch (`0.4s 0.5s ×2`: `±14deg scale(1.18)`), blink (`0.4s 1s`: `scale(1,1) -> 50% scale(1.4,0.2)`). |

## 4. Pitfalls & Rules

- **Add `transform: translateZ(0)` on `border-radius: 30px; overflow: hidden` cards** so sliding corner characters clip cleanly against rounded corners.
- **Exact 8.8s narrative cadence**: Keep the `0.2s / 2.2s / 4.2s / 6.2s / 8.2s` beat spacing intact so corner peeks lock to progress bar jumps.
- **No copied cat art**: Replace character silhouettes with original geometric shapes.
