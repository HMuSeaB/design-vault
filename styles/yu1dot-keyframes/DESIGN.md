---
version: 1
name: yu1dot Keyframes
slug: yu1dot-keyframes
kind: technique
mode: light
mood: light grey, four code windows, keyframe timing as a design choice
source: "yui. / ゆいどっと (@yu1dot) X post 2026-11-01, https://x.com/yu1dot/status/2116748096491458908 - '好きなCSSアニメーションのキー打ち' (keyframe timings I like for CSS animation), image. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#EEEEEE"
  card: "#FAFAFA"
  element: "#111111"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 13px, fontWeight: 400, lineHeight: 1.3 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 20px, fontWeight: 700, lineHeight: 1.2 }
spacing:
  grid-gap: 16px
  card-padding: 24px
rounded:
  card: 24px
  button: 16px
  pill: 9999px
---

# Design System: yu1dot Keyframes

Source: yui. / ゆいどっと (@yu1dot), 2026-11-01. Not a motion demo: a single image of four code windows, each showing a different @keyframes layout, with the author's mascot at the bottom saying, in a speech bubble, "CSSアニメーションで自分が好きなキー打ち" (keyframe timings I like for CSS animation). The point is that where the stops sit changes how the animation feels, and the author has favourites. The image itself is not redistributed here. The background (#EEEEEE) and the card (#FAFAFA) were sampled from the image; the syntax colours are described by colour name only, not measured.

## 1. Visual Theme

A light grey field with four white code windows in a 2 by 2 grid. Each window has a macOS-style traffic-light header: red, yellow, and green dots. The code is syntax-coloured: @keyframes in blue, the animation name in pink-red, from and to in red, percentages in gold. The mascot sits at the bottom with its speech bubble. The whole image is a reference card, meant to be looked at while writing CSS.

## 2. The Four Keyframe Layouts

Each window shows the same skeleton, @keyframes anime, with different stops. The bodies are empty; the timing is the content.

| # | Stops, as shown | What the layout means |
|---|---|---|
| 01 | from, 30%, 70%, to | two middle stops, close to the ends: a quick move, a long hold, a quick settle |
| 02 | from, 60%, to | one late middle stop: most of the change happens early, then a slow finish |
| 03 | from, to, 50%, 75% | the endpoints listed first, then two late stops: the shape is set first, the timing tuned after |
| 04 | from, 50%, 75%, to | two middle stops, evenly spread in the second half: a stepped, deliberate feel |

## 3. Technique Principles

- Timing is a design choice, not a default. Two keyframes, from and to, give one smooth move. Adding a stop changes the feel: a stop at 30% makes the start snappy, a stop at 75% makes the end linger.
- Fewer stops, clearer feel. The author's favourites use two or three stops, not ten. Each stop earns its place by changing the rhythm.
- Order on the page does not matter, the percentages do. Window 03 lists from and to first and the middle stops after; the animation reads the percentages, not the line order.
- Write the timing where you can see it. The image is four windows side by side so the layouts can be compared at a glance. Keep keyframe choices visible like this when tuning an animation.

## 4. Colour Palette and Roles

- Background #EEEEEE: the whole field, light grey.
- Card #FAFAFA: the four code windows.
- Element #111111: code text and the mascot outlines.
- Syntax colours, by name only: blue for @keyframes, pink-red for the animation name, red for from and to, gold for the percentages. The traffic-light dots are red, yellow, and green.
- No other colour. The grey field keeps the four windows quiet so the timing can be compared.

## 5. Components

- Code window: a white rounded card with three traffic-light dots at the top left and a few lines of code. The window is the unit; one layout per window.
- Stop list: the from, percentage, and to lines inside a window. Read top to bottom, the list is the rhythm.
- Mascot note: a small character with a speech bubble at the bottom, carrying the one-sentence point of the image. The bubble is the caption.

## 6. Never

- Never add stops you cannot feel. If removing a stop changes nothing, it does not belong.
- Never hide keyframe timing inside a long file. Pull the layout out where it can be compared, the way these four windows do.
- Never use a dozen stops where two will do. The author's favourites are short.
- Never copy the image as a still and call it the design. The design is the timing choice; open the original post to see the four layouts.

## 7. Use for

Tuning any CSS animation in this vault: when a motion feels wrong, check the keyframe layout before changing the easing. Start with from and to, add one stop at 50% or 60% or 75%, and feel the difference. Use alongside styles/yu1dot-elastic-ui/DESIGN.md, styles/yu1dot-like-button/DESIGN.md, and styles/yu1dot-character-animations/DESIGN.md, which all quote their keyframes on screen; this entry is the reference for choosing the stops.

## Learned

这套教了我什么：关键帧的落点位置就是设计，0%、50%、100% 放在哪，感觉就落在哪。
