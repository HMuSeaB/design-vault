---
version: 1
name: yu1dot Motion Index
slug: yu1dot-motion-index
kind: layout
layout: index
mode: light
mood: square previews on a narrow column, dark pill labels, numbered pager
source: "yui. / ゆいどっと (@yu1dot), https://yui540.com/motions . Closed-source Next.js build; footer forbids reprinting or reuse. Values measured in a real browser on 2026-12-06 and re-implemented from scratch. No CSS, video or text from the site is copied."
colors:
  background: "#FFFFFF"
  wash: "#F9F9F9"
  element: "#333333"
  element-dim: "#666666"
  element-faint: "#AAAAAA"
  pill: "#555555"
  pill-rest: "#F1F1F1"
  line: "#EEEEEE"
typography:
  title: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 45px, fontWeight: 800, lineHeight: 1.45 }
  eyebrow: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 16px, fontWeight: 400, lineHeight: 1.6 }
  notice: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 13px, fontWeight: 500, lineHeight: 1.7 }
  label: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 12px, fontWeight: 600, lineHeight: 1 }
---

# Design System: yu1dot Motion Index

Source: https://yui540.com/motions by yui. (@yu1dot). Closed-source build whose footer forbids reprinting or reuse of its material. Everything below is measured geometry, type and colour from a browser session on 2026-12-06, rewritten from scratch; the original clips are not redistributed.

## 1. Visual Theme

A narrow column of square moving pictures, and almost nothing else. No cards, no shadows, no borders — the previews themselves are the card. Each preview carries a dark pill label under it, and the whole run of work is paged by a row of 40px numbered circles.

The register is different from the home page. Here the page title is **45px at weight 800 in #666** — heavy and grey, not thin and black. That single decision makes sub-pages read as "appendix of the portfolio" rather than "another landing page".

## 2. Layout

| Token | Value |
|---|---|
| wrapper | 820px |
| header | eyebrow + 45px title, 6.4px gap (0.4em of the eyebrow size) |
| notice block | max 440px, `20px 24px`, #F9F9F9, 13px on 1.7 |
| grid | 2 columns, `40px 0` padding, 40px gap |
| preview | 390 × 390, ratio 1:1 |
| label | under the preview, 8px above it |
| pager | flex row, 10px gap, 40px circles, `40px 0 64px` padding |

The header sits at `100px` from the top, the grid at `349px`, so there is roughly one heading-height of air between them.

## 3. Types

- Eyebrow: 16px at weight 400, #666, one short phrase naming the category.
- Title: 45px at weight 800, #666, line-height 1.45. Japanese, no letter-spacing.
- Notice: 13px at weight 500 on #F9F9F9, used for the "do not repost" message. It is deliberately the loudest small text on the page.
- Label pill: 12px at weight 600, white on #555, `8px 12px`, 8px internal gap, radius 999.

## 4. Pager

40px circles, 14px at weight 600, 10px apart. The current page is #555 with white text; the rest are #F1F1F1 with #666 text. No arrows, no "next" — just numbers, because the index is short.

## 5. Motion

The previews are self-playing loops (that is the content). Chrome motion is limited to the pager: hover lifts the circle 1px, and the active circle never moves. Section reveals use the same 0.9s `cubic-bezier(.91,.02,.12,.99)` rise as the rest of the system.

## 6. Never

- Never wrap a square preview in a card, a border or a shadow.
- Never set the title in weight 300 here; the sub-page register is 800 at #666 on purpose.
- Never put the label over the preview. It sits under it, outside the image.
- Never use the pager for more than a handful of pages; it is a numbered strip, not a pagination widget with ellipsis and arrows.
- Never copy the previews themselves. The layout is the reusable part.

## 7. Use for

Motion reels, video indexes, design galleries, product screenshot libraries — any page whose content is a run of square or near-square visuals. Pairs with yu1dot-tips-grid: same header, different caption position.
