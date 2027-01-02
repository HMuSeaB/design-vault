---
version: 1
name: Daitai-ya Specimen
slug: nokoto-daitai-ya
kind: layout · grid
mode: light
mood: 4.34vw specimen grid, vertical-rl mincho title and lime botanical card band
source: "Measured from daitai-ya.com & tokachi-fruits.jp (2026-12-27), clean-room rebuild in gallery/demo/nokoto-daitai-ya.html"
colors:
  paper: "#F5F3EE"
  paper-line: "rgba(161, 152, 133, 0.28)"
  ink: "#111111"
  muted: "#756E60"
  band-lime: "#DCED22"
  card-white: "#FFFFFF"
typography:
  title-vertical: { fontFamily: "Shippori Mincho, Yu Mincho, Georgia, serif", fontSize: "clamp(28px, 3.6vw, 44px)", fontWeight: 700, writingMode: "vertical-rl", letterSpacing: "0.22em" }
  body: { fontFamily: "Shippori Mincho, Songti SC, serif", fontSize: 13px, lineHeight: 1.95 }
spacing:
  grid-unit: "clamp(28px, 4.34vw, 56px)"
rounded:
  card: 0px
  pill: 999px
---

# Design System: Daitai-ya Specimen

Botanical field-guide layout distilled from `daitai-ya.com` (`--glid: 4.34vw`) and `tokachi-fruits.jp`: graph-paper backdrop, corner ruler brackets, vertical Mincho headline, and a single high-chroma lime band holding crisp white specimen cards.

## 1. Visual Theme

Warm archival graph paper `#F5F3EE` ruled at `--grid: clamp(28px, 4.34vw, 56px)` with four `22px` L-shaped corner brackets (`kakko`). High-saturation lime `#DCED22` appears strictly as one horizontal structural band framed by `1px solid #111111`.

## 2. Layout & Interaction

- Hero pairs a `writing-mode: vertical-rl; text-orientation: upright` Mincho title against generous open whitespace and a vertical monospace ruler on the right edge.
- Specimen cards sit inside the `#DCED22` band on `#FFFFFF` with `1px solid #111111`; hover/selection lifts `-6px` with a hard `6px 6px 0 #111111` offset shadow (no blur).
- Clicking any specimen card updates the bottom detail strip with catalog number, description, and coordinates.

## 3. Accessibility & Reduced Motion

- Provide a toggle between `vertical-rl` and `horizontal-tb` when showcasing Japanese editorial rhythm, and auto-stack cards to 2 columns below `860px`.
- Scope reduced motion inside `html:not([data-motion="full"])` and honor `html[data-motion="off"]`.

## 4. Never

- Never smear `#DCED22` over the full page background; confine it to the specimen band so the warm graph paper keeps breathing room.
- Never use soft blurred drop shadows on archival specimen cards; use crisp `1px` rules and hard offset shadows.

## Learned

这套教了我什么：用一个 `--grid: 4.34vw` 变量同时统领方格底纹与版面留白，再配一条高饱和 `#DCED22` 横带压住硬边白卡，竖排明朝体的留白张力瞬间就出来了。
