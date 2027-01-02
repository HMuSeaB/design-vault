---
version: 1
name: Furukawa Dot Grid
slug: nokoto-furukawa
kind: technique
mode: light
mood: 20px dot grid, vertical engineering clock and single industrial yellow arm
source: "Measured from furu1940.co.jp (2026-12-27), clean-room rebuild in gallery/demo/nokoto-furukawa.html"
colors:
  bg-white: "#FFFFFF"
  dot-gray: "#C8C8C8"
  ink: "#1A1A1A"
  gray-300: "#333333"
  gray-450: "#898989"
  gray-600: "#D2D2D2"
  accent-yellow: "#FABE00"
  sky-morning: "#8CB2D9"
  sky-night: "#758CA3"
typography:
  mono: { fontFamily: "IBM Plex Mono, ui-monospace, monospace", fontVariantNumeric: "tabular-nums" }
  sans: { fontFamily: "IBM Plex Sans JP, Hiragino Kaku Gothic ProN, sans-serif", fontSize: 13px, lineHeight: 1.85 }
spacing:
  grid-unit: 20px
  dot-size: 1px
rounded:
  card: 0px
  button: 0px
---

# Design System: Furukawa Dot Grid

Industrial Japanese manufacturing aesthetic measured from `furu1940.co.jp`: crisp white engineering sheet, 20px dot matrix, monochromatic grey hierarchy, and one disciplined industrial yellow accent.

## 1. Visual Theme

95% white and neutral greys (`#FFFFFF`, `#D2D2D2`, `#333333`, `#1A1A1A`). Reserve `#FABE00` exclusively for the robotic arm wireframe, live telemetry progress bar, and active pulse dot. Top sky wash (`340px` tall) shifts softly by time of day (`#8CB2D9` / `#758CA3`) fading to transparent.

## 2. Mechanism & Motion

- Dot matrix background: `radial-gradient(circle, #c8c8c8 1px, transparent 1.2px)` at `background-size: 20px 20px` (lighter than full-line graph paper).
- Vertical telemetry rail uses `writing-mode: vertical-rl; text-orientation: upright; font-variant-numeric: tabular-nums` paired with a 60-second linear progress bar.
- Easing curve matches source: `cubic-bezier(.19, 1, .22, 1)` (`expo-out`) for crisp, zero-bounce mechanical positioning.

## 3. Accessibility & Reduced Motion

- Keep sharp `0px` corners for technical cards and buttons; pair with high-contrast `1px solid #d2d2d2` borders and corner L-brackets.
- Scope reduced motion inside `html:not([data-motion="full"])` and honor `html[data-motion="off"]`.

## 4. Never

- Never introduce a second saturated accent color alongside `#FABE00`.
- Never use proportional fonts for live ticking clocks; always enforce `tabular-nums` to prevent vertical/horizontal jitter.

## Learned

这套教了我什么：传统制造感不需要深黑机甲风：白底 + `20px` 灰点阵 + 唯一工业明黄 `#FABE00` + 纵走等宽时钟，理性又干净。
