---
version: 1
name: yu1dot Tips Grid
slug: yu1dot-tips-grid
kind: layout
layout: grid
mode: light
mood: tutorial grid, bare square demos, caption underneath in heavy grey
source: "yui. / ゆいどっと (@yu1dot), https://yui540.com/css-animation-ch . Closed-source Next.js build; footer forbids reprinting or reuse. Values measured in a real browser on 2026-12-06 and re-implemented from scratch. No CSS, video or text from the site is copied."
colors:
  background: "#FFFFFF"
  element: "#333333"
  element-dim: "#666666"
  element-faint: "#AAAAAA"
  line: "#EEEEEE"
typography:
  title: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 45px, fontWeight: 800, lineHeight: 1.45 }
  eyebrow: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 16px, fontWeight: 400, lineHeight: 1.6 }
  caption: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 18px, fontWeight: 700, lineHeight: 1.4 }
spacing:
  wrapper: 820px
  grid-gap: 32px
  grid-padding: 32px
  demo-size: 394px
rounded:
  none: 0
---

# Design System: yu1dot Tips Grid

Source: https://yui540.com/css-animation-ch by yui. (@yu1dot). Closed-source build; its footer forbids reprinting or reuse. Measured in a browser on 2026-12-06 and rewritten from scratch. The demos in the original are not redistributed.

## 1. Visual Theme

A teaching page. Each cell is a live demo in a bare square, with a single line of heavy grey text underneath saying what the trick is called. No numbers, no cards, no borders — the demo is the only object, and the caption is a label on a specimen.

This is the most stripped-down register in the whole system: it is the sibling of yu1dot-motion-index (same 45px header, same 2-column rhythm) but with the label moved *under* the image, no pill, no pager, and a tighter gap.

## 2. Layout

| Token | Value |
|---|---|
| wrapper | 820px |
| header | eyebrow 16/400 #666 + title 45/800 #666, 6.4px gap |
| grid | 2 columns, `32px 0` padding, 32px gap |
| cell | 394 × 394 demo, then the caption 25px tall directly under it |
| total cell | 394 × 426 |

The 32px gap — against the 40px of the motion index — is what makes this page read as dense reference material instead of a showcase.

## 3. Types

- Title 45px at weight 800 in #666, identically to every other sub-page.
- Eyebrow 16px at weight 400 in #666: a short category phrase above the title.
- Caption 18px at weight 700 in #666, single line, directly under the demo with no extra margin.
- Body, where a tip needs a paragraph, is 16px at weight 400 in #666 with 1.6 line-height, max 640px.

## 4. Motion

The demos loop on their own and are the content. The page chrome adds nothing: no hover lift, no card reveal, no scale. The only transition in the page frame is the 0.9s title/subtitle rise shared with the rest of the system.

That restraint is the point — an educational page with eight looping demos must not also animate its own layout.

## 5. Never

- Never animate the grid or the captions while the demos are moving.
- Never put the caption over the demo, and never truncate it.
- Never use a card background, border or radius. The demo floats on the page ground.
- Never use the 40px gap or the pager of the motion index; those belong to the showcase register.
- Never label a cell with a number. The name of the trick is the label.

## 6. Use for

Tutorials, technique libraries, CSS/JS pattern catalogues, "how we do X" pages — anything where a reader scans many small demos and needs a name for each one.
