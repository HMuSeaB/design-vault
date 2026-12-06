---
version: 1
name: yu1dot Card Grid
slug: yu1dot-card-grid
kind: layout
layout: cards
mode: light
mood: hairline cards, 10 percent veil, caption bar fading out of the image
source: "yui. / ゆいどっと (@yu1dot), https://yui540.com/ work grid. Closed-source Next.js build; footer forbids reprinting or reuse. Values measured in a real browser on 2026-12-06 (computed styles + document.getAnimations) and re-implemented from scratch. No CSS, image or text from the site is copied."
colors:
  background: "#F9F9F9"
  card: "#FFFFFF"
  element: "#333333"
  element-dim: "#999999"
  element-faint: "#AAAAAA"
  line: "#EEEEEE"
  skeleton: "#F5F5F5"
  veil: "#000000"
typography:
  card-title: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 18px, fontWeight: 700, lineHeight: 1.4 }
  card-tag: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 12px, fontWeight: 400, lineHeight: 1.4 }
spacing:
  grid-gap: 24px
  grid-padding: 24px
  frame: 1500px
  card-min: 420px
  meta-padding: 16px
rounded:
  card: 16px
  dot: 999px
---

# Design System: yu1dot Card Grid

Source: the work grid on https://yui540.com/ by yui. (@yu1dot). Closed-source build, footer forbids reprinting or reuse of its material. Only the geometry, the ratios and the timings below were measured (in a browser, on 2026-12-06) and rewritten. The images in the original grid are not redistributed here; the demo paints its own gradients in their place.

## 1. Visual Theme

The images do the talking and the chrome stays out of the way. A card is a rounded rectangle, nothing else: no border, no shadow, no padding, no icon. The only two ornaments are a 10% black veil that disappears on hover, and a caption bar that is a gradient rather than a panel.

Two ratios live side by side and the choice is semantic, not decorative:

- 16:9 for motion work, screen recordings and video.
- 1200:630 for link cards that represent a page or an article — the ratio of an Open Graph image.

## 2. Grid

| Token | Value |
|---|---|
| frame | 1500px max |
| columns | `repeat(auto-fill, minmax(420px, 1fr))` |
| gap | 24px |
| padding | `24px 0` |
| card min width | 420px (300px under 768px) |
| radius | 16px |

`auto-fill`, never `auto-fit`: a row with one card must stay one card wide instead of stretching to the frame. At 1440px this yields three 448px tracks and 448 × 252 cards.

## 3. Card Layers

Bottom to top:

1. The image, `aspect-ratio` fixed by the ratio token, `object-fit: cover`.
2. A veil: `rgba(0,0,0,.1)` over the whole card, opacity 0 on hover, 0.2s linear.
3. The caption bar: bottom 60% of the height, `linear-gradient(to top, rgba(0,0,0,.6), transparent)`, 16px padding, 4px row gap.
4. Title: 18px at weight 700, 0.02em tracking, one line, ellipsis.
5. Tags: 12px at weight 400, 0.02em, white at full strength for the label and 70% for the value.

## 4. Motion

- Image scale: 1 → 1.05 over **0.55s** on `cubic-bezier(0, .15, .25, .99)`. Fast start, long settle. The image is the only thing that scales; the caption bar does not move, so the text never shifts.
- Veil: opacity 1 → 0 over 0.2s linear. Linear because it is a filter-like change, not a movement.
- Entrance: `translateY(160px) rotate(5deg)` → `0 / 0deg` over 0.6s on `cubic-bezier(.04,.91,.51,.97)`, plus a 0.4s opacity fade, fired once when the card is 200px inside the viewport.
- Link dot: 28px circle at bottom 8 / right 8, white at 90%, containing a single arrow glyph.

## 5. Never

- Never add a border, an outline or a drop shadow to a card. The veil and the caption gradient are the only depth cues.
- Never animate the caption bar or the title. Only the image scales, and only on hover.
- Never mix ratios inside one row; pick 16:9 or 1200:630 for the whole grid.
- Never use `auto-fit`, and never let a card title wrap to two lines.
- Never place a card on a coloured ground without checking that the caption gradient still separates the white title from the image.

## 6. Use for

Work indexes, case study lists, changelog and release cards, article teasers. It is the natural companion to yu1dot-page-shell: the shell gives the page its quiet ground, the grid gives it its one loud object.
