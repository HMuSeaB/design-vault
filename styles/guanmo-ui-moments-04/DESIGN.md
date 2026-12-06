---
version: 1
name: Guanmo UI Moments 04
slug: guanmo-ui-moments-04
kind: motion
mode: dark
mood: monochrome black, elastic, physical, minimal
source: "观默 (@guanmo_ai) X post 2026-11-23, https://x.com/guanmo_ai/status/2124714808779972850 - UI micro-interactions collection ep. 04, 12s video, 36 animations in a 6x6 grid. Live gallery and source: https://github.com/guanmo-ai/ui-moments (MIT)"
colors:
  background: "#000000"
  card: "#111111"
  element: "#FFFFFF"
  element-dim: "#9A9A9A"
  element-faint: "#555555"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 13px, fontWeight: 400, lineHeight: 1.3 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 11px, fontWeight: 400, lineHeight: 1.2 }
spacing:
  grid-gap: 8px
  card-padding: 16px
rounded:
  card: 8px
  element: 9999px
---

# Design System: Guanmo UI Moments 04

Source: 观默 (@guanmo_ai), "全新顶级 UI 微交互动效合集（第 4 期）", 2026-11-23. The post names Paper Plane, Swipe Confirm, Download Ring, and Checklist; the video shows all 36. Only the motion principles and the catalogue were extracted. The video itself is not redistributed here. Live demos and copyable source live in the author's repo: https://github.com/guanmo-ai/ui-moments (MIT, 144 featured works plus 181 more).

## 1. Visual Theme

A black field with a 6x6 grid of dark cards. Every animation is monochrome: white and grey shapes on black, no colour at all. The colour does no work; the motion does.

The author's line: when physics meets minimal aesthetics, every click has life. Smooth easing plus a dynamic metaphor, every frame with a breathing feel.

## 2. Motion Principles

- One physical metaphor per control. A send becomes a paper plane flying away. A confirm becomes a swipe that fills and ticks. A download becomes a ring that fills and turns into a check. A checklist becomes strokes that draw themselves.
- Elastic easing, not linear. Things overshoot a little, squash and stretch, then settle. Jelly, rubber, domino, tide, and flip all use the same idea: the shape deforms while it moves.
- The element stays in place. Motion changes the shape, the fill, or the rotation of the control itself; it does not fly a new panel in from off screen.
- Feedback is instant and complete. Press, drag, or toggle, and the animation answers in the same gesture, then ends in a clear resting state: sent, confirmed, downloaded, checked.
- Keep it monochrome while prototyping. If the motion reads in black and white, it will read in colour too. Colour is added last, never as a substitute for motion.

## 3. The 36 Animations in Episode 04

| # | Name | What moves |
|---|---|---|
| 01 | Bars Fade | three bars fading in sequence |
| 02 | Bloom Toggle | a flower blooming open and closed |
| 03 | Snap Grid | a square snapping across a grid |
| 04 | Card Fan | cards fanning out like a hand |
| 05 | Gooey Tab Bar | a gooey blob sliding between tabs |
| 06 | Blocks Scale | four blocks scaling in turn |
| 07 | Stretch Toggle | a toggle stretching as it flips |
| 08 | Merge Drops | two drops merging into one |
| 09 | Paper Plane | a plane flying off on send |
| 10 | Detent Dial | a dial clicking through detents with a number |
| 11 | Domino Row | bars toppling in sequence |
| 12 | Pebble Rating | pebbles filling up to a rating |
| 13 | Jelly Pad | a jelly square wobbling on press |
| 14 | Swipe Confirm | a swipe filling a track, then a tick |
| 15 | Bookmark | a bookmark filling in |
| 16 | Depth Stack | cards stacking with depth |
| 17 | Menu Morph | a cross morphing into a menu |
| 18 | Elastic String | a string stretching and snapping back |
| 19 | Ripple Pad | ripples spreading from a press |
| 20 | Worm Dots | dots crawling like a worm |
| 21 | Download Ring | a ring filling, then a check |
| 22 | Leaf Tabs | leaf-shaped tabs growing |
| 23 | Bell Toggle | a bell ringing, badge counting |
| 24 | Ink Switch | an ink drop spreading in a switch |
| 25 | Rocker Switch | a rocker flipping side to side |
| 26 | Scrub Wave | a waveform scrubbing under a finger |
| 27 | Squash Play | a play button squashing on press |
| 28 | Rubber Search | a search pill stretching open |
| 29 | Odometer | numbers rolling like an odometer |
| 30 | Tide Progress | a tide filling a circle with a percent |
| 31 | Eclipse Half | a half moon eclipsing |
| 32 | Magnet Grid | dots magnetising toward a point |
| 33 | Checklist | checklist strokes drawing themselves |
| 34 | Flip Coin | a coin flipping in the air |
| 35 | Radial Menu | a menu blooming radially |
| 36 | Dot Revolve | a dot revolving around a ring |
Live in the demo (gallery/demo/guanmo-ui-moments-04.html): 24 of the episode's 36 cells — Download Ring, Paper Plane, Swipe Confirm, Bookmark, Checklist, Elastic String, Domino Row, Jelly Cube, Odometer, Radial Menu, Snap Grid, Rocker Switch, Bloom Toggle, Merge Drops, Detent Dial, Pebble Rating, Ripple Pad, Leaf Tabs, Bell Toggle, Ink Switch, Scrub Wave, Tide Progress, Magnet Grid, Flip Coin — ported from the author's own repo (guanmo-ai/ui-moments, MIT), except Bookmark, which is a video-frame approximation. Ripple Pad, Magnet Grid, and Flip Coin are also episode-05 cells, reused here. The other 12 cells (Bars Fade, Card Fan, Gooey Tab Bar, Blocks Scale, Stretch Toggle, Depth Stack, Menu Morph, Worm Dots, Squash Play, Rubber Search, Eclipse Half, Dot Revolve) have no implementation in the author's public repo and are video-only; 24/36 is the ceiling.


## 4. Colour Palette and Roles

- Background #000000: the whole field.
- Card #111111: each cell in the grid, 8px radius.
- Element #FFFFFF: the moving shape, the toggle, the icon.
- Dim #9A9A9A: secondary shapes and resting states.
- Faint #555555: tracks, guides, and inactive marks.

Text on the grid is white for titles and grey for labels, small and quiet, so the motion stays the focus.

## 5. Components

- Toggle: one shape, one gesture, one resting state. Stretch, bloom, merge, or ink, but never two effects at once.
- Confirm: swipe or hold, fill the track as the finger moves, end with a tick. Never confirm on tap alone when the action matters.
- Progress: a ring or a tide, a number inside, filling smoothly and ending in a check.
- Rating: pebbles or dots that fill one by one, with a small overshoot on the last one.
- Menu: morph the icon itself (cross to lines, plus to radial), do not swap in a different icon.

## 6. Never

- Never add colour to make a dead control look alive. Fix the motion first.
- Never use a linear ease for a physical metaphor. Elastic, overshoot, or spring, or it will read as a slide.
- Never animate two metaphors on one control at the same time.
- Never copy the video frames as stills and call it the design. The design is the motion; use the live demo in the author's repo to see it move.

## 7. Use for

Micro-interactions on buttons, toggles, confirms, downloads, ratings, and menus on web or mobile. Pick one animation from the catalogue, open its live demo at https://github.com/guanmo-ai/ui-moments, copy its prompt or source, and apply it to one control only. Pairs with any colour style in this vault: the motion is monochrome, so it sits on a Tamaken gradient or a Flexoki paper page without clashing.

## Learned

这套教了我什么：手感不是缓动曲线给的，是弹簧积分器给的——按下去 45ms、回来 130ms，东西才像真的。
