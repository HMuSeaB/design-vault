---
version: 1
name: yu1dot Link List
slug: yu1dot-link-list
kind: layout
layout: links
mode: light
mood: 1200 by 630 link cards, source name instead of tags, squash-pop section title
source: "yui. / ゆいどっと (@yu1dot), the OSS and BLOG sections of https://yui540.com/ . Closed-source Next.js build; footer forbids reprinting or reuse. Values measured in a real browser on 2026-12-06 and re-implemented from scratch. No CSS, image or text from the site is copied."
colors:
  background: "#F9F9F9"
  card: "#FFFFFF"
  element: "#333333"
  element-dim: "#999999"
  element-faint: "#AAAAAA"
  line: "#EEEEEE"
  skeleton: "#F5F5F5"
typography:
  title: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 50px, fontWeight: 300, lineHeight: 1.45 }
  card-title: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 18px, fontWeight: 700, lineHeight: 1.4 }
  card-label: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 12px, fontWeight: 400, lineHeight: 1.4 }
spacing:
  section-padding: 100px
  section-row-gap: 24px
  grid-gap: 24px
  card-min: 420px
  meta-padding: 16px
rounded:
  card: 16px
  dot: 999px
---

# Design System: yu1dot Link List

Source: the OSS and BLOG blocks of https://yui540.com/ by yui. (@yu1dot). Closed-source build; its footer forbids reprinting or reuse. Measured in a browser on 2026-12-06 and rewritten from scratch. The preview images on that page are not redistributed.

## 1. What it is

The link register: a 1200:630 card grid where each card stands for a *place you can go*. The card keeps the same veil, the same caption bar and the same 28px arrow dot as the work grid, and changes exactly two things:

1. Ratio: 1200:630 only — the shape of an Open Graph image, because these cards are previews of other pages.
2. Meta: the second line is a **source label** ("note", "pixiv inside", "GitHub") in muted white, not a list of three role tags.

The section title uses the squash-pop mechanism: each letter pops in from scale 1, squashes to 1.5×0.7, rebounds to 0.8×1.4, then settles. It is the friendliest of the four reveals and the only one that reads as a *physical* object landing.

## 2. Section

| Token | Value |
|---|---|
| ground | #F9F9F9 (the wash section of the alternating pair) |
| padding | `100px 0`, 24px row-gap |
| eyebrow | 16px, weight 400, #666 |
| title | 50px, weight 300, letter-spacing 0.4em, per-letter |
| grid | 1500px frame, `auto-fill minmax(420px, 1fr)`, gap 24 |
| card | 1200:630, radius 16 |

The eyebrow ("Open source" / "Blog") does the categorising that tags would otherwise do, which is why the cards themselves stay to one label line.

## 3. Card

- Veil `rgba(0,0,0,.1)`, gone on hover, 0.2s linear.
- Image inside scales to 1.05 over 0.55s on `cubic-bezier(0, .15, .25, .99)`.
- Caption bar: bottom 60%, `linear-gradient(to top, rgba(0,0,0,.6), transparent)`, 16px padding, 4px row gap.
- Title 18px at weight 700, 0.02em, one line with ellipsis.
- Label 12px at weight 400, white at 70%, one line.
- Arrow dot: 28px circle, white at 90%, bottom 8 / right 8.

## 4. Squash Pop

Per-letter, 0.8s `ease-in-out`, 50ms stagger, `transform-origin: bottom center`:

```
0%   scale(1, 1)      opacity 0
40%  scale(1.5, .7)   opacity 1
60%  scale(.8, 1.4)
80%  scale(1.3, .7)
100% scale(1, 1)
```

The squashes are baked into the keyframe values, **not** into an overshooting easing curve. That distinction matters: an elastic cubic-bezier would make every intermediate frame wobble, whereas the reference squashes only happen at 40/60/80%, which is what makes it feel like a landing rather than a bounce.

## 5. Never

- Never put three role tags on a link card. One source label, or nothing.
- Never use 16:9 here. The ratio is what says "this is another page".
- Never animate the caption bar; only the image scales.
- Never let the squash overshoot twice. 40% up, 60% down, 80% small rebond, done.
- Never use squash-pop for a title longer than four or five characters — the stagger turns into a wave.

## 6. Use for

OSS and repo lists, article indexes, "elsewhere on the web", credits and partner walls — any grid whose items point somewhere else.
