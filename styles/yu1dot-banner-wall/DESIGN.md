---
version: 1
name: yu1dot Banner Wall
slug: yu1dot-banner-wall
kind: layout
layout: wall
mode: light
mood: wall of clickable 1200 by 630 banners, tight 16px gutters
source: "yui. / ゆいどっと (@yu1dot), https://yui540.com/hitokoto-banner . Closed-source Next.js build; footer forbids reprinting or reuse. Values measured in a real browser on 2026-12-06 and re-implemented from scratch. No CSS, image or text from the site is copied."
colors:
  background: "#FFFFFF"
  element: "#333333"
  element-dim: "#666666"
  element-faint: "#AAAAAA"
  line: "#EEEEEE"
  card: "#F9F9F9"
typography:
  title: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 45px, fontWeight: 800, lineHeight: 1.45 }
  eyebrow: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 16px, fontWeight: 400, lineHeight: 1.6 }
spacing:
  wrapper: 820px
  wall-gap: 16px
  wall-padding: 32px
  tile-ratio: 1200/630
---

# Design System: yu1dot Banner Wall

Source: https://yui540.com/hitokoto-banner by yui. (@yu1dot). Closed-source build; footer forbids reprinting or reuse. Measured in a browser on 2026-12-06 and rewritten from scratch; the banners shown on the original page are not redistributed.

## 1. Visual Theme

A wall of small posters, all the same size, packed tight. Every tile is a button — the point of the page is to click one and take it — so there is no caption, no title and no chrome: the banner is the entire object.

The register is defined by the gutter. Sixteen pixels, against the 32–40px of every other grid in this system, makes the wall read as one sheet rather than a set of cards.

## 2. Layout

| Token | Value |
|---|---|
| wrapper | 820px |
| header | eyebrow 16/400 #666 + title 45/800 #666 |
| wall | 2 columns, `32px 0` padding, **16px** gap |
| tile | 402 × 211, ratio 1200:630 |
| tile element | `<button>`, no padding, no background, no border |

At 390px wide the wall drops to one column. The tiles stay 1200:630 — never crop them to square to make the grid neater.

## 3. Types

Only the page header. No caption is set inside or under a tile: if a banner needs a name, the name is drawn in the banner.

## 4. Motion

- Hover on a tile: nothing scales, nothing lifts. The only feedback is the cursor and, where the tile is a button, a 2px inset change of the ground — the wall stays still because the wall is the content.
- Click: the tile is a button that copies or downloads; the feedback belongs to the action, not to the layout.
- Page reveal: entries fade up 12px over 0.6s with the shared easing, once.

## 5. Never

- Never put a border, radius, shadow or caption on a tile. All chrome would break the "one sheet" reading.
- Never use the 32px gutter here; 16px is the signature.
- Never mix ratios in one wall.
- Never lazy-load a tile into an empty grey box that is a different size from the final banner — the wall must not reflow.
- Never call the page a gallery of images. These are assets to take, so the element is a control, not a figure.

## 6. Use for

Badge and banner walls, sticker packs, downloadable assets, template pickers, emoji sets — any page whose purpose is "take one of these".
