---
version: 1
name: yu1dot Title Reveals
slug: yu1dot-title-reveals
kind: technique
layout: reveals
standalone: true
mode: light
mood: four ways to bring a section title in, measured side by side
source: "yui. / ゆいどっと (@yu1dot), all four section titles on https://yui540.com/ . Closed-source Next.js build; footer forbids reprinting or reuse. Timings measured in a real browser on 2026-12-06 with document.getAnimations() and re-implemented from scratch. No CSS or text from the site is copied."
colors:
  background: "#FFFFFF"
  element: "#333333"
  element-dim: "#666666"
  element-faint: "#AAAAAA"
  line: "#EEEEEE"
typography:
  title: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 50px, fontWeight: 300, lineHeight: 1.45 }
  subtotal: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 12px, fontWeight: 300, lineHeight: 1.45 }
spacing:
  section-padding: 100px
  row-gap: 24px
rounded:
  pill: 999px
---

# Design System: yu1dot Title Reveals

Source: every section heading on https://yui540.com/ by yui. (@yu1dot), measured in a browser on 2026-12-06. Closed-source build; its footer forbids reprinting or reuse. Only durations, curves, offsets and the mechanics are recorded here. Everything was rebuilt from scratch.

## 1. Why this file exists

The whole system has exactly **four** ways to bring a section title in, and the page alternates between them so no two neighbouring sections arrive the same way. They share one grammar — 50px, weight 300, 0.4em tracking, #333 — and differ only in the entrance. That is the cheapest kind of variety there is: no new type, no new colour, just a different door.

| # | Name | Moves | Duration | Curve |
|---|---|---|---|---|
| 1 | Wipe | a dark plate, not the letters | 0.7s | `cubic-bezier(1, .02, 0, .97)` |
| 2 | Letter roll | each letter, from below | 0.9s | `cubic-bezier(.91, .02, .12, .99)` |
| 3 | Squash pop | each letter, in scale | 0.8s | `ease-in-out` |
| 4 | Pill wipe | a shape behind the word | 0.3s + 0.4s | `cubic-bezier(0, .26, .12, .99)` |

## 2. Wipe

Two stacked copies of the same word. The front copy is #333 with white text and a `clip-path` that opens left to right in 0.7s; the back copy sits on the section ground and opens 0.5s later. At 1.2s the front copy fades out over 0.1s and only the plain title remains.

The trick: the clip-path is the animation, the fade is a cleanup. Stop it early and the title would stay white-on-white.

## 3. Letter roll

Each character sits in its own `overflow: hidden` cell and rises from `translateY(101%)` to 0 over 0.9s, 50ms apart. Masking is what makes it read as print being fed through rather than letters sliding over each other.

The 101% (rather than 100%) keeps a hairline of the glyph from peeking out at the bottom of the cell.

## 4. Squash pop

Per letter, 0.8s `ease-in-out`, 50ms apart, `transform-origin: bottom center`:

```
0%   scale(1, 1)      opacity 0
40%  scale(1.5, .7)   opacity 1
60%  scale(.8, 1.4)
80%  scale(1.3, .7)
100% scale(1, 1)
```

Overshoot lives in the keyframe values, never in the easing. That is the rule across the whole system: the curves are all fast-start / slow-settle ease-outs, and any bounce is written out frame by frame.

## 5. Pill wipe

The word is transparent and sits over a 999px pill that sweeps in from the left in 0.3s, holds while the letters take ink in 0.05s, then sweeps out in 0.4s. Two 5px hairlines at the right draw in at 0.5s as punctuation.

Use it once per page. It is a set piece, not a rhythm.

## 6. How to choose

- Long word, quiet page → wipe. It says "here is the section" without asking for attention.
- Word you want the reader to read letter by letter → roll.
- Short word, playful page → squash pop.
- Short word, and the page has exactly one moment → pill wipe.

## 7. Never

- Never put two of these in a row. Alternate, or use a plain static title.
- Never mix mechanisms inside one word.
- Never slow any of them past 1s. The reference uses 0.7–0.9s because the title has to be gone from the reader's attention before the content arrives.
- Never animate the letters' position in the wipe or the pill wipe, and never animate their shape in the roll.
- Never add a shadow, a colour or a second easing to any of the four.
