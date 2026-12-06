---
version: 1
name: yu1dot Motions 41
slug: yu1dot-motions-41
kind: motion
mode: light
mood: six lavender hanging, swinging, snapping, and frosted-glass toys on a 640x640 stage
source: "yui. (@yu1dot), yui540.com/motions #41, https://yui540.com/motions (closed source: React + @emotion/styled, footer forbids reproduction; numerical specs extracted from bundle/CSSOM analysis)"
colors:
  background: "#F8F2FF"
  card: "#F7EBFF"
  element: "#787CAC"
  element-dim: "#787CAC"
  element-faint: "#C7CBFF"
  accent: "#A6ACFF"
  frame-lavender: "#C7CBFF"
  spark-tint: "#DCDFFF"
  tag-string: "#D49C9C"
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

# Design System: yu1dot Motions 41

Source: yui. (@yu1dot), `yui540.com/motions` `#41`. Numerical geometry, colors, `transform-origin` pivots, and `@keyframes` stops below were extracted via Next.js bundle & CSSOM analysis and abstracted into copyright-free structural blueprints.

## 1. Exact Stage & Grid Geometry

- **Viewport & Stage**: Outer `#F5F5F5`; centered `640px × 640px` stage (`#F8F2FF`) scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #F7EBFF`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #A6ACFF`.

## 2. Colour Palette and Roles

- `#F8F2FF`: stage background.
- `#F7EBFF`: cell background.
- `#A6ACFF`: labels, pins, window shutters, frosted curtains (`rgba(166, 172, 255, 0.9)`).
- `#787CAC`: character ink.
- `#C7CBFF`: window outer frame (`8px solid`).
- `#DCDFFF`: magnet impact sparks.
- `#D49C9C`: tag string (`5px` wide, `border-radius: 999px`).
- `rgba(255, 255, 255, 0.5)` + `backdrop-filter: blur(8px)`: translucent window shutters.
- `rgba(199, 203, 255, 0.7)` / `rgba(210, 187, 255, 0.7)` / `rgba(179, 184, 255, 0.7)` + `backdrop-filter: blur(5px)`: swap card layers.

## 3. Per-Cell DOM Skeleton, Independent Clocks & Exact Keyframes

| Cell (Label) | `setInterval` | DOM Skeleton & Pivots | Exact Timeline & Keyframe Stops |
|---|---|---|---|
| **1. Spotlight** (`スポットライト`) | `4400ms` | `.beam-wrap` (`inset: 0`) + Left/Right `.curtain` (`width: 50%`, `::before` `200%×300%` `rgba(166,172,255,0.9)` + `blur(10px)`) + `.character` (`left: 15%` / `right: 10%`) | Beam sweep (`3s ease-in-out 0.8s`): `0% translateX(0) -> 30% translateX(-20%) rotate(20deg) -> 70% translateX(20%) rotate(-20deg) -> 100% 0`. Curtains part (`0.6s ease-in-out 0.2s`: `0 -> 60% ±35% -> ±30%`, `::before` `rotate(±10deg -> ±8deg)`) and close (`0.4s` @ `3.8s`). |
| **2. Ornaments** (`飾り`) | `2300ms` | 2 `.pin` (`23px`, `left/right: 30%`) + `.charm` (`66×66px`, `transform-origin: top center`, `overflow: hidden`, `::after` angled gradient sheen) | Pins sway (`1.5s ease-in-out`, `--d: 0.2s` on 1st): `0 -> 30% -40% -> 70% 40% -> 100% 0`. Charm (`1.5s ease-in-out`, `+0.4s`): `0 -> 30% translateX(-11px) rotate(14deg) -> 70% translateX(11px) rotate(-14deg) -> 100% 0`. Sheen (`1s ease-out`, `+0.6s`): `translateX(-100%) skewX(-14deg) -> translateX(101%) skewX(-14deg)`. |
| **3. Tag** (`タグ`) | `2900ms` | `.tag-wrap` (`80×118px`, `drop-shadow(0 0 8px rgba(138,158,255,0.2))`) -> `.string` (`5px×100%`, `#D49C9C`, `transform-origin: center bottom`) + `.tag-layers` (`transform-origin: center 18px`) | Wrap damped entry (`1.6s ease-in-out 0s`): `0% (-150%,-60%) 20deg -> 25% (50%,10%) -10deg -> 50% (-20%,-5%) 5deg -> 75% (5%,2%) -2.5deg -> 100% (0,0) 0deg`. Wrap anticipation exit (`0.7s` @ `2s`): `40% translateY(20%) -> translateY(-140%)`. Tag pin swing (`1.6s`, delays `0s, 0.2s, 0.3s`): `80deg -> -30deg -> 10deg -> -5deg -> 0deg`. |
| **4. Magnets** (`磁石`) | `4500ms` | `.recoil-wrap` (`transform-origin: bottom center`) -> 2 `.magnet-slot` (`90×75px`, 2nd `scaleX(-1)`, `--delay: 0.08s`) + `.magnet-body` (`transform-origin: bottom right`) + 2 `.spark-group` (`overflow: hidden` bars `#DCDFFF`) | Magnet 4-stage (`0.6s` @ `0.2s`: `(-60%,20%) -15deg -> 60% (-40%,-5%) 4deg -> (-40%,0) 0deg`; `1.6s ease-in` @ `1s`: `-40% -> -15%`; `0.1s ease-out` @ `2.5s`: `-15% -> 0%`; `0.65s` @ `3.7s`: spring back). Sparks (`0.7s cubic-bezier(0.76, 0, 0.25, 0.97) 2.3s`): `translateX(101% -> -101%)`. Parent shake (`0.5s` @ `2.55s`): `40% translateY(-6%) rotate(-4deg) -> 80% translateY(-2.5%) rotate(2deg)`. |
| **5. Window** (`窓`) | `3500ms` | `.frame` (`172×118px`, `border: 8px solid #C7CBFF`, `border-radius: 8px`) + 2 `.shutter` (`78×102px`, `border: 8px solid #A6ACFF`, `backdrop-filter: blur(8px)`, `transform-origin: left/right center`) | Shutters open (`0.6s ease-in-out 0.3s`): `perspective(600px) rotateY(0 -> 60% ±140deg -> ±130deg)`. Shutters close (`0.4s` @ `2.5s`): `±130deg -> 0deg`. |
| **6. Swap** (`入れ替え`) | `2200ms` | `.stack` (`150×80px`) -> 3 `.glass-card` (`border-radius: 15px`, `backdrop-filter: blur(5px)`) | Back (`0.6s` @ `0.9s`): `(-44%, 0.66) -> 60% (-22%, 0.9) -> (-22%, 0.86)`. Mid (`0.6s` @ `0.8s`): `(-22%, 0.86) -> 60% (0, 1.04) -> (0, 1)`. Front (`0.6s` @ `0.2s`: `rotate(0) -> 60% (-22%,-134%) -15deg -> (-20%,-130%) -15deg`; `0.8s` @ `0.8s`: `z-index: 2 -> -1` at `(-20%,-110%) -12deg scale(0.66)`; `0.6s` @ `1.6s`: settle to `(-44%, 0.66)`). |

## 4. Pitfalls & Rules

- **Pin-hole pivot on hanging tags**: Use `transform-origin: center 18px`, not `top center`.
- **Backdrop-filter requires translucent fills**: Always pair `backdrop-filter: blur(5px–10px)` with `rgba(..., 0.5–0.9)`.
- **No copied cat art**: Replace character slots with original geometric shapes.
