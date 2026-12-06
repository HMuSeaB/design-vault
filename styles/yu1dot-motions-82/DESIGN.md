---
version: 1
name: yu1dot Motions 82
slug: yu1dot-motions-82
kind: motion
mode: light
mood: monochrome 2x2 morphing CSS line icons on a 640x640 stage using 101-point linear() spring and endcap pivots
source: "yui. (@yu1dot), yui540.com/motions #82, https://yui540.com/motions (closed source: React + @emotion/styled, footer forbids reproduction; numerical specs extracted from bundle/CSSOM analysis)"
colors:
  background: "#FFFFFF"
  card: "#FFFFFF"
  element: "#333333"
  element-dim: "#999999"
  element-faint: "#F5F5F5"
  accent: "#333333"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "Noto Sans JP, system sans, sans-serif", fontSize: 15px, fontWeight: 700, lineHeight: 1 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 12px, fontWeight: 900, lineHeight: 28px }
spacing:
  stage-size: 640px
  grid-gap: 24px
  card-padding: 24px
rounded:
  card: 50px
  icon-box: 18px
  button: 9999px
  pill: 9999px
---

# Design System: yu1dot Motions 82

Source: yui. (@yu1dot), `yui540.com/motions` `#82`. Numerical geometry, colors, `transform-origin` pivots, `linear(...)` spring curve, and `@keyframes` stops below were extracted via Next.js bundle & CSSOM analysis and abstracted into copyright-free structural blueprints.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×2 Grid**: `inset: 98px 24px 97px 24px`, `gap: 24px`, cell `border-radius: 50px`, `overflow: hidden`.
- **Pair Stage Inside Cell**: `transform: translate(0, -4%) scale(1.3)`, 2 columns (`column-gap: 16px`), each icon inside an `80px × 80px` `#FFFFFF` tile (`border-radius: 18px; overflow: hidden`).
- **Labels**: `font-size: 15px; font-weight: 700; line-height: 1; letter-spacing: 0.08em; color: #333333` (vertical side badge uses `writing-mode: vertical-rl; left: 20px`).

## 2. Colour Palette and Roles

- `#FFFFFF`: stage and `80×80px` icon tile ground.
- `#333333`: uniform `6px` stroke / bar ink (`border: 6px solid #333`, `border-radius: 10px` or `18px`), labels.
- `#999999`: pre-charge tint in Battery cell before snapping to `#333333`.
- `#F5F5F5`: outer page ground.

## 3. Per-Cell DOM Skeleton, Independent Clocks & Exact Keyframes

| Cell (Label) | `setInterval` | DOM Skeleton & Pivots | Exact Timeline & Keyframe Stops |
|---|---|---|---|
| **1. Home** (`ホーム`) | `2200ms` | `45×45px` box: U-base (`100%×30px`, 3 bars `6px` thick), Left/Right rafters (`6×30px`, `transform-origin: center calc(100% - 3px)`, resting `translateY(calc(-100% + 3px)) rotate(±90deg)`), Door (`20px` wide, `border: 6px solid #333` on top/left/right) | U-base widens (`0.4s 0.1s`: `width: 0 -> 60% 110% -> 100%, height: 6px`) and rises (`0.4s 0.5s`: `height: 6px -> 60% 34px -> 30px`). Rafters swing (`0.5s 0.7s`): `rotate(±90deg), height 24px -> 60% ±44deg, 33px -> ±53deg, 30px`. Door (`0.7s 0.8s`): `20×0px -> 50% 17×25px -> 75% 22×18px -> 20×20px`. |
| **2. Down / Up** (`ダウン・アップロード`) | `1400ms` | `45×42px` box: Tray (`100%×16px`, 3-side `6px` border) + Arrow shaft (`6×28px`, `::before`/`::after` `6×16px` tips rotated `∓45deg`, `transform-origin: bottom`) | Tray squashes on catch (`0.7s 0.2s`): `0/100% (100%×16px, bottom: 0) -> 50% (120%×30px, bottom: -14px, radius-bottom: 18px) -> 75% (95%×10px, bottom: 6px)`. Arrow (`1.1s 0.1s`): `0/100% translateY(0) -> 40% translateY(21px) -> 60% translateY(-12px) rotate(3deg) -> 80% translateY(2px) rotate(-1deg)`. |
| **3. PC / Phone** (`PC・スマホ`) | `2400ms` | `54×42px` box: Screen 1 (`54×32px`, `border: 6px solid #333`, `border-radius: 10px`), Stand (`25×6px` bar), Screen 2 (`54×32px` morphing directly in place) | Uses the **101-point `linear(...)` spring** (`0.75s` @ `0s` forward, `0.75s` @ `1.2s` reverse; see `references/motion-primitives.md`). Screen 1: `(54×32px, translateY(0) rotate(0deg)) <-> (height: 37px, translateY(3px) rotate(90deg))`. Stand: `(width: 25px, translate(-50%,0)) <-> (width: 13px, translate(-50%,-31px))`. Screen 2: `(54×32px, translate(-50%,0)) <-> (37×54px, translate(-50%,-5px))`. |
| **4. Battery** (`電池`) | `2200ms` | Grid (`gap: 3px`): Tip (`6×20px`) + Body (`50×36px`, `border: 6px solid #333`, `border-radius: 10px`) -> clipped chamber (`inset: 3px; border-radius: 3px; overflow: hidden`) -> `::after` (`150%×150%` sloshing fill) + top cable (`6px×65%`, `overflow: hidden`) | Cable drops (`0.27s 0s`: `#999 -> #333, translateY(-100% -> 0%)`) and exits (`0.16s 1.3s`: `0% -> 100%`). Liquid fills (`1.4s 0.15s`: `translate(-50%,100%) -> 30% 50% rotate(7deg) -> 60% 70% rotate(-5deg) -> 0%`, `#999 -> #333`) and drains (`0.35s 1.6s`: `0% -> 100%`). |

## 4. Pitfalls & Rules

- **Endcap joint pivot (`calc(100% - 3px)`)**: For `6px` rounded bars (`border-radius: 18px`), placing `transform-origin` at `center calc(100% - 3px)` pins the hinge at the exact semicircular cap center so rafters meet without gaps.
- **Monochrome `6px` discipline**: Keep every stroke/bar `6px` wide and `#333333` (`#999999` only during Battery charge start).
- **Use the 101-point `linear(...)` curve on PC/Phone**, not a generic `cubic-bezier`, so the `-0.05` anticipation recoil and `+1.05` overshoot settle identically.
