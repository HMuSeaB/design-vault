---
version: 1
name: designnokoto 4-Kit
slug: nokoto-ui-kit
kind: motion · 4 toys
mode: light
mood: dovetail vertical ribbon, 20px color-dot pill, 3-dot bubble and 90px quick-look
source: "Extracted from designnokoto.com CSS (gallery/nokoto-source/designnokoto-extract.css, 2026-12-27), rebuilt in gallery/demo/nokoto-ui-kit.html"
colors:
  bg-warm: "#F5F4EF"
  surface: "#FFFFFF"
  taupe: "#B4B1A0"
  ink: "#4C4833"
  muted: "#848068"
  peach: "#FFB79F"
  mint-hover: "#E2EBE8"
typography:
  ui: { fontFamily: "Hiragino Maru Gothic ProN, Noto Sans JP, sans-serif", fontSize: 12px, letterSpacing: "0.08em" }
spacing:
  ribbon-width: 36px
  swatch-dot: 20px
  quicklook-diameter: 90px
rounded:
  bubble: 18px
  pill: 999px
  circle: 50%
---

# Design System: designnokoto 4-Kit

Four signature Japanese gallery micro-widgets extracted directly from `designnokoto.com`'s stylesheet and rebuilt as standalone reusable components.

## 1. Visual Theme

Soft olive-warm neutral palette: warm cream `#F5F4EF`, taupe border/accent `#B4B1A0`, dark olive ink `#4C4833`, and peach `#FFB79F` reserved strictly for interactive hover and active states.

## 2. The 4 Reusable Widgets

1. **Dovetail Vertical Ribbon (`.dnk-pv-ribbon`)**: `36px` wide, `writing-mode: vertical-rl`, `clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 12px), 0 100%)`, spring drop `translateY(10px)` with `cubic-bezier(.34, 1.56, .64, 1)`.
2. **20px Color-Dot Pill Tooltip (`.dnk-colorRow`)**: 12 circular `20px` swatches that scale `1.28x` on hover while revealing a `#4C4833` dark pill `::after` via `content: attr(data-name)`.
3. **3-Dot Speech Bubble Card (`.dnk-mdk-box`)**: Alternating white and `#4C4833` dark bubbles with flipped SVG tails, 3 color dots, and a circular badge whose hover springs open a `.dnk-mdk-nyon` callout (`scale(.4) → scale(1)`).
4. **90px Breakout Quick-Look Button (`.satto`)**: `90×90px` circular button straddling the boundary between card thumbnail and text (`top: -64px; left: -14px`), paired with `40×40px` favorite and detail circles on the right.

## 3. Accessibility & Reduced Motion

- All hover tooltips also trigger on `:focus-visible` / `:focus-within` for keyboard users.
- Scope reduced motion inside `html:not([data-motion="full"])` and honor `html[data-motion="off"]`.

## 4. Never

- Never replace `#4C4833` warm olive ink with harsh `#000000`, or `#FFB79F` peach hover with generic bright blue.
- Never omit `clip-path` fallback or break the 90px circle's `1px solid #B4B1A0` hairline outline.

## Learned

这套教了我什么：日系画廊的记忆点往往不在大布局，而在 4 个克制又有戏的小机关：燕尾丝带、20px 色点胶囊、3 色点对话气泡与跨界 90px 圆钮。
