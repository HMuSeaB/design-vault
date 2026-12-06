---
version: 1
name: yu1dot Page Shell
slug: yu1dot-page-shell
kind: layout
layout: shell
mode: light
mood: black and white portfolio shell, thin 0.4em titles, card on a grey field
source: "yui. / ゆいどっと (@yu1dot), https://yui540.com/ (also served as https://yuidot.net/). Closed-source Next.js build; the site footer forbids reprinting or reuse of its material. Layout, rhythm and motion values were measured in a real browser (computed styles + document.getAnimations) on 2026-12-06 and re-implemented from scratch. No CSS, text, image or font file from the site is copied."
colors:
  background: "#FFFFFF"
  wash: "#F9F9F9"
  element: "#333333"
  element-dim: "#999999"
  element-faint: "#AAAAAA"
  line: "#EEEEEE"
  skeleton: "#F5F5F5"
typography:
  title: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 50px, fontWeight: 300, lineHeight: 1.45 }
  subtitle: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 12px, fontWeight: 300, lineHeight: 1.45 }
  body: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 12px, fontWeight: 400, lineHeight: 1.65 }
  label: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 14px, fontWeight: 400, lineHeight: 1 }
spacing:
  section-padding: 100px
  section-row-gap: 24px
  frame: 1080px
  hero-frame: 800px
  hero-card: 740px
rounded:
  card: 16px
  hero: 24px
  pill: 999px
---

# Design System: yu1dot Page Shell

Source: https://yui540.com/ by yui. (@yu1dot). The site is a closed-source Next.js build and its footer states that reprinting or reuse of all video, image and text in the site is forbidden. This file records only measured geometry, colour and timing, taken with `getComputedStyle` and `document.getAnimations()` in a real browser, and everything here was rewritten from scratch. Nothing from the original stylesheet, markup, copy, illustration or font is redistributed.

## 1. Visual Theme

A white room with one grey object in it. The page is extremely quiet: near-black text on white, sections separated by a 100px breath, and a single grey card near the top that carries the entire personality. Everything else is a grid and a thin heading.

The signature is typographic contrast: body text sits at weight 800, section titles drop to weight 300 with a 0.4em letter spacing. That inversion — heavy small text, hairline enormous titles — is what makes the page feel designed rather than default.

## 2. Layout

Four layers, top to bottom:

| Layer | Measurement |
|---|---|
| fixed bar | 62px tall, 1080px frame, 92px logo, nav gap 40, 30px contact pill |
| hero | `100px 0 120px` padding, 80px row-gap, 740px × 1200:630 card at radius 24 |
| hero columns | 800px frame, two 1fr columns, 32px gap, 0 24 padding |
| section | `100px 0` padding, 24px row-gap, full-bleed ground alternating #fff and #F9F9F9 |
| footer | `100px 0`, 100px row-gap, 46px social circles, 12px 32px call to action |

The bar is fixed and masked: a 100px white-to-transparent gradient sits behind it so content fades out as it scrolls under, instead of colliding with the header.

Spec table on the right of the hero: `85px 1fr` columns, 16px gap, 12px type on 28px rows, 1px #EEE rules, the last row adding a bottom rule.

## 3. Section Titles

Two mechanisms, used alternately so consecutive sections never repeat:

- Wipe: two stacked copies of the same word. The front copy is #333 with white text; a `clip-path` swipe opens it from the left in 0.7s, then it fades at 1.2s and leaves the plain #333 copy on the section ground.
- Letter roll: each character is its own clipped cell; letters rise from 101% to 0 over 0.9s with a 50ms stagger, all on `cubic-bezier(.91,.02,.12,.99)`.

Both carry `padding-left: 0.4em` so the trailing letter-space does not push the word off centre. The subtitle under the title is 12px at weight 300 with the same 0.4em spacing, and wipes or rises on the same beat.

## 4. Opening

On load the page is covered by two #333 halves. A 3px centre line rises out in 0.4s on `cubic-bezier(.93,0,.1,1.01)`, the halves curl their bottom corners to 100% over 0.45s, then part left and right over 0.9s. The body fades in over 1.5s starting at 0.5s. Nothing else on the page is allowed to animate before the curtain is gone.

## 5. Components

- Contact pill: 30px tall, `0 16px` padding, radius 999, #333 fill, 11px text at weight 600 with 0.1em tracking. On mobile it collapses to a 36px circle holding a single glyph.
- Social circle: 46px, white, `0 2px 6px rgba(0,0,0,.1)`, lifts 8% in 0.16s on hover, shadow deepens to `0 6px 16px`.
- Nav item: 14px at weight 400, a 10px × 1px underline scales in from its centre over 0.2s on hover.
- Spec row: 85px label at weight 700, value at weight 400, comma separators in #AAA.

## 6. Never

- Never put a shadow on a section, a card or a title. The only shadows in the system are the social circles and the contact pill.
- Never set a section title in weight 700 or heavier. The 300 weight at 0.4em is the entire voice; bolding it makes the page ordinary.
- Never fill a section with a colour other than the two grounds. No accent tint behind a grid.
- Never let the bar sit on top of content without its gradient mask.
- Never copy the original page's illustration, mascot, logo artwork or copy. The shell is geometry, type and rhythm only.

## 7. Use for

Portfolio indexes, archive pages, and any personal site that should read as quiet and confident rather than loud. Pair it with one coloured card set: the shell is deliberately colourless so a single accent — a gradient, a photograph, a product shot — carries all the attention.
