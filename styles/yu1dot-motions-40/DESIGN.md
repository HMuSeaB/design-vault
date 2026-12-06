---
version: 1
name: yu1dot Motions 40
slug: yu1dot-motions-40
kind: motion
mode: light
mood: six small sky-blue toys on a 640x640 stage, each driven by an independent useToggle clock
source: "yui. (@yu1dot), yui540.com/motions #40, https://yui540.com/motions (closed source: React + @emotion/styled, footer forbids reproduction; numerical specs extracted from bundle/CSSOM analysis)"
colors:
  background: "#F2F9FF"
  card: "#EBF6FF"
  element: "#8AD6FF"
  element-dim: "#666666"
  element-faint: "#CFEDFF"
  accent: "#8AD6FF"
  sky-mid: "#A3E8FF"
  sky-soft: "#BEE4FF"
  led-yellow: "#FFEF08"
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

# Design System: yu1dot Motions 40

Source: yui. (@yu1dot), `yui540.com/motions` `#40`. Numerical geometry, colors, `transform-origin` pivots, and `@keyframes` stops below were extracted via Next.js bundle & CSSOM analysis and abstracted into copyright-free structural blueprints.

## 1. Exact Stage & Grid Geometry

- **Viewport & Stage**: Outer `#F5F5F5`; centered square stage `640px × 640px` (`--size: 640px; --gap: 24px; background: #F2F9FF`) scaled uniformly via `transform: translate(-50%, -50%) scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `grid-template-columns: repeat(2, 1fr)`, `grid-template-rows: repeat(3, 1fr)`, `gap: 24px`.
- **Cell Card**: `background-color: #EBF6FF`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #8AD6FF`.

## 2. Colour Palette and Roles

- `#F5F5F5`: outer page ground.
- `#F2F9FF`: 640×640 stage field.
- `#EBF6FF`: cell background.
- `#8AD6FF`: labels, fulcrum triangle, knob bar, bottle frame/pump, stretch core.
- `#A3E8FF`: seesaw balls, candy head, bottle liquid, stretch handles.
- `#BEE4FF`: seesaw board, stretch arms.
- `#CFEDFF`: knob dial, bottle cavity, knob ring track.
- `#FFFFFF`: candy stick, specular highlight, knob LED off-state.
- `#FFEF08`: knob LED on-state (`box-shadow: 0 0 8px 0 #FFEF08`).

## 3. Per-Cell DOM Skeleton, Independent Clocks & Exact Keyframes

Every cell uses an independent `useToggle` `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid.

| Cell (Label) | `setInterval` | DOM Skeleton & Pivots | Exact Timeline & Keyframe Stops |
|---|---|---|---|
| **1. Seesaw** (`シーソー`) | `1400ms` | `.fulcrum` (`35×26px` `clip-path: polygon(50% 0, 100% 100%, 0% 100%)`) + `.board` (`200×16px`, `transform-origin: bottom center`) containing 2 `.ball` wrappers (`30×28px`, `::after` `border-radius: 12px`) | Board (`ease-out` `0.3s` @ `0.25s`, `0.3s` @ `1.05s`): `-15deg -> 15deg -> -15deg`. Balls launch via `::after` (`0.3s ease-out` / `0.3s ease-in`): `(33×28px, translate(-50%,-50%)) <-> (25×33px, translate(-50%,-50%) translateY(-200%))` (left `0.5s`/`0.8s`, right `0s`/`1.1s`). |
| **2. Knob** (`つまみ`) | `2500ms` | `102px` halo circle (`opacity: 0.5`) + `80px` dial (`#CFEDFF`) + `18×60px` bar (`#8AD6FF`, `::after` `8px` LED) + `112px` SVG arc (`rotate(-145deg)`, `stroke-width: 10px`, `stroke-linecap: round`) | Halo (`0.6s ease-in-out` @ `0.4s` & `1.5s`): `scale(0.78) -> 60% scale(1.06) -> scale(1)` then reverse (`40% 1.06`). Dial (`0.7s ease-in-out` @ `0.2s` & `1.5s`): `-45deg -> 60% 55deg -> 45deg` then `-55deg -> -45deg`. LED (`0.2s` @ `0.4s` & `1.6s`): `#fff -> #FFEF08`. Arc (`0.4s` @ `0.2s` & `1.5s`): `stroke-dasharray: 0 9999px <-> 110px 9999px`. |
| **3. Candy** (`キャンディー`) | `2000ms` | Wrapper (`90×156px`, `drop-shadow(0 0 20px rgba(138,214,255,0.30))`) -> stick (`12×80px`) + head (`80×80px`, `overflow: hidden; transform: translateZ(0)`, `::before`/`::after` wipe) + glint (`18×15px`, `transform-origin: right top`) + 2 sparkles (`40×40px`) | Wrapper (`1.8s ease-in-out 0.2s`): `(-50%,-28%) rotate(-8deg) -> 40% (-65%,-12%) rotate(-14deg) scale(1.04) -> 80% (-45%,-35%) rotate(-4deg) -> back`. Head stripes (`0.6s ease-out` @ `0.5s` & `0.7s`): `translateX(101% -> 0%)`. Sparkles (`1s ease-in-out`, delays `0.4s` & `1.0s`): `scale(0) -> 50% scale(1) -> scale(0)`. |
| **4. Bottle** (`ボトル`) | `3800ms` | Outer body (`85×95px`) + 2 overflow-clipped chamber masks (`71×31px`, `71×41px`) + liquid (`height: 25px`) + sliding cap (`10px` bar + `14×30px` `::before` handle) | Body (`0.8s ease-in-out 0.2s`): `rotate(-180deg) -> 60% rotate(5deg) -> 0deg`. Cap (`0.6s ease-in-out` @ `1.3s` & `3.0s`): `translateX(0) -> 60% 33% -> 30%`, reverse `60% -3% -> 0%`. Liquid (`0.7s` @ `0.4s`): `translateY(-5px) -> 0` + `height: 25px -> 50% 20px -> 25px`; drains (`1.2s ease-in 1.4s`): `height: 25px -> 0px`. |
| **5. Gears** (`歯車`) | `7200ms` | `90×86px` gear image container (`translate(-80%, -70%)`) | 5 chained steps: enter (`0.6s ease-in-out 0s`: `(-10%,-10%) -> 60% (1%,1%) -> (0,0)`), step1 (`0.6s` @ `0.8s`: `0 -> 60% 40deg -> 35deg`), step2 (`0.6s` @ `1.5s`: `35 -> 60% 75deg -> 70deg`), linear spin (`4s linear 2.2s`: `70deg -> 360deg`), exit (`0.6s` @ `6.4s`: `(0,0) -> 60% (-13%,-13%) -> (-10%,-10%)`). |
| **6. Stretch** (`伸ばす`) | `3300ms` | Centered core (`60×24px`, `border-radius: 999px`) + left/right symmetrical arms (`scaleX(-1)` on right) each with bar (`90×12px`) and C-claw (`15×30px` + `::before`/`::after` `40×15px`) | Arms extend (`0.6s ease-in-out 0s` & `1.6s`): `width: 40px -> 60% 93px -> 90px` then `90px -> 60% 35px -> 40px`. Claws clamp (`0.6s` @ `0.8s`, `0.4s` @ `2.4s`): `height: 30px -> 60% 14px -> 16px`. Core stretches (`0.6s` @ `0.9s`: `60×24 -> 60% 70×20 -> 65×22`; `0.6s` @ `1.6s`: `65×22 -> 60% 165×18, opacity .6 -> 160×20, opacity .7`; `0.65s` @ `2.4s`: `160×20 -> 40% 45×28 -> 70×22 -> 60×24`). |

## 4. Pitfalls & Rules

- **Never synchronize clocks**: Keep the 6 `setInterval` periods prime/staggered (`1400 / 2500 / 2000 / 3800 / 7200 / 3300 ms`).
- **Keep overshoot inside keyframes**: Use `ease-in-out` + `60%` / `40%` stops, never `cubic-bezier` with control point `> 1.45`.
- **Respect monochrome sky-blue restraint**: Only `#FFEF08` on the knob LED breaks the `#8AD6FF–#F2F9FF` palette.
- **No copied assets**: Artwork and SVG paths must be original geometric shapes.
