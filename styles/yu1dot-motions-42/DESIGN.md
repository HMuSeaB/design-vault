---
version: 1
name: yu1dot Motions 42
slug: yu1dot-motions-42
kind: motion
mode: light
mood: soft blush-pink 640x640 stage with bunting, 4-door locker, pixel-hearts, ribbon, lantern, and bottles
source: "yui. (@yu1dot), yui540.com/motions #42, https://yui540.com/motions (closed source: React + @emotion/styled, footer forbids reproduction; numerical specs extracted from bundle/CSSOM analysis)"
colors:
  background: "#FFF2F2"
  card: "#FFEBEB"
  element: "#AC7884"
  element-dim: "#FF97AD"
  element-faint: "#FFCFD9"
  accent: "#FF8AA3"
  pink-mid: "#FFA3B7"
  pink-soft: "#FFBECC"
  ribbon-rose: "#D49C9C"
  pin-brown: "#A1857E"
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

# Design System: yu1dot Motions 42

Source: yui. (@yu1dot), `yui540.com/motions` `#42`. Numerical geometry, colors, `transform-origin` pivots, and `@keyframes` stops below were extracted via Next.js bundle & CSSOM analysis and abstracted into copyright-free structural blueprints.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFF2F2`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #FFEBEB`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #FF97AD`. Only 4 cells have labels in the source (`飾り`, `ドット風ハート`, `リボン`, `びん`); locker and lantern cells are unlabeled (`リボン` sits at `top: 81px; right: 34px`, `びん` at `top: 105px; right: 45px; transform: rotate(-16deg)`).

## 2. Colour Palette and Roles

- `#FFF2F2`: stage ground.
- `#FFEBEB`: cell card ground & ribbon pinstripes (`3px`).
- `#FF97AD`: cell labels.
- `#FF8AA3`: primary accent, straw (`8px × 158px`), lantern outer flame, shadow (`drop-shadow(2px 2px 3px #FF8AA3)`).
- `#FFA3B7`: locker body, heart segment 3.
- `#FFBECC`: heart segment 1, ribbon fold (`::before`), lantern inner flame.
- `#FFCFD9`: locker door interior cover (`40%` width panel).
- `#AC7884`: character silhouette ink.
- `#D49C9C`: heart segment 2, ribbon strip.
- `#A1857E`: lantern pin (`8px` dot).

## 3. Per-Cell DOM Skeleton, Independent Clocks & Exact Keyframes

| Cell | `setInterval` | DOM Skeleton & Pivots | Exact Timeline & Keyframe Stops |
|---|---|---|---|
| **1. Bunting** (`飾り`) | `3200ms` | 5-flag arc (`60×45px` flags; outer flags `transform-origin: right/left top`, `translateY(-11px) rotate(±20deg)`, inner `±10deg`), `::after` color fill | Clip-path morph (`1s ease-in-out`, `--d: 0.6s, 0.5s, 0.4s, 0.3s, 0.2s`): `polygon(0 0, 100% 0, 100% 0%) -> 30% polygon(0 0, 100% 0, 20% 90%) -> 70% polygon(0 0, 100% 0, 65% 65%) -> to polygon(0 0, 100% 0, 50% 80%)`. |
| **2. Locker** (unlabeled) | `16200ms` | 2×2 grid (`110×77px` doors, `gap: 8px`, `#FFA3B7` casing, `border-radius: 25px`), doors staggered `--d: 0.2s, 4.2s, 8.2s, 12.2s`, `::after` back-face cover | Knock squash (`0.5s` ×2): `30% scale(1.06, 1.1) skewX(-0.5deg)`. 3D open (`0.6s` @ `+1s`, `transform-origin: right center`): `perspective(600px) rotateY(0 -> 60% 160deg -> 150deg)`; close (`0.4s` @ `+3s`). Inner cover toggles `opacity: 0->1` (`0.1s` @ `+1.15s` / reverse `+3.15s`). |
| **3. Dot Heart** (`ドット風ハート`) | `3500ms` | Left (`top: 45%; left: 32%`) & Right (`top: 55%; right: 32%`), `32×32px` rotated `-45deg`, `scale(1.16)`. Left uses 3 stacked half-split curtains (`-90deg, 0deg, 90deg`); Right uses 2×2 diamond grid | Left halves slide (`0.3s` in / `0.3s` reverse out, `--d2: 3s, 2.7s, 2.4s`): `translateY(∓100%) border-radius: 16px -> translateY(0) radius 0`. Fold flap (`0.6s` @ `1s`, `transform-origin: left bottom`): `rotate(90deg) -> 50% 0 -> 75% 8deg -> 100% 0`. Right 2×2 tiles (`0.5s` in): `scale(0) rotate(45deg) -> 50% scale(1.35) -> scale(1)`. |
| **4. Ribbon** (unlabeled/label `リボン`) | `3400ms` | `--diff: 22px`; `80px` vertical ribbon with `3px` `#FFEBEB` side stripes + `clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 22px), 0 100%)` + `107px` seal (`border: 6px solid #fff`) | Ribbon drop (`0.8s ease-in-out`): `translateY(-101%) -> 60% translateY(11px) -> 0`; whole exit (`0.8s` @ `2.6s`): `0 -> 40% translateY(11px) -> -101%`. Seal pop (`0.6s` @ `1.7s`): `scale(1.2) -> 50% 0.96 -> 1`, then bob (`0.8s` @ `2.7s`: `50% translateY(10px)`). |
| **5. Lantern** (unlabeled) | continuous (`infinite`) | `95×123px` lantern (`transform-origin: top center`) + halo (`260px`) + `80×83px` trapezoid mask (`clip-path: polygon(0 0, 100% 0, 85% 100%, 15% 100%)`) + 2-path SVG flame (`32px`, `transform-origin: 50% 85%`) | Pendulum (`2s infinite`): `translate(-51%,100%) rotate(5deg) -> 50% translate(-49%,100%) rotate(-5deg)`. Halo (`1.6s infinite`): `scale(0.8) opacity .6 -> 50% scale(1.1) opacity .8`. Flame wrapper (`0.4s ease-out infinite`): `50% scale(1.1, 1.06)`; paths (`1.6s`): `scale(0.8) skewX(5deg) -> scale(1, 1.08) skewX(-5deg)`. |
| **6. Bottles** (`びん`) | `5000ms` | 3 bottles (`80×109px`), center exit (`0.5s` @ `4s`: `translateY(0 -> 130%)`) + liquid container (`inset: 5px; border-radius: 10px; overflow: hidden; transform: translateZ(0)`) + `8×158px` straw (`::before` `#FF8AA3`) | Straw slides down (`0.3s ease-in-out 0.7s`: `translateY(-101% -> 0%)`) and drops through (`0.3s` @ `2.1s`: `translateY(0% -> 101%)`). |

## 4. Pitfalls & Rules

- **Double-sided door trick**: Toggle an inner `::after` panel at `0.15s` past rotation start (`rotateY(0 -> 160deg -> 150deg)`) instead of relying on fragile `backface-visibility`.
- **Keep bottom dark silhouette anchor**: Without `#AC7884` at the bottom, the `#FFF2F2` / `#FFEBEB` pink field lacks contrast weight.
- **No copied art**: Replace original character/lamp/bottle illustrations with clean geometric SVG/CSS shapes.
