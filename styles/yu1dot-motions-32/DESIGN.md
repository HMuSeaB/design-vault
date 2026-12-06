---
version: 1
name: yu1dot Motions 32
slug: yu1dot-motions-32
kind: motion
mode: light
mood: a grey monochrome cats loading screen with one 22-second story loop
source: "yui. (@yu1dot), yui540.com/motions #32, https://yui540.com/motions (closed source: React + @emotion/styled, footer forbids reproduction)"
colors:
  background: "#E8E8E8"
  card: "#FFFFFF"
  element: "#333333"
  element-dim: "#666666"
  element-faint: "#D9D9D9"
  accent: "#555555"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 15px, fontWeight: 500, lineHeight: 1.4 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 21px, fontWeight: 700, lineHeight: 1.1 }
spacing:
  grid-gap: 16px
  card-padding: 24px
rounded:
  card: 12px
  button: 9999px
  pill: 9999px
---

# Design System: yu1dot Motions 32

Source: yui. (@yu1dot), yui540.com/motions page #32. The motion here is an interpretation rebuilt from watching the live page: timings are approximate estimates (±~1s), not the author's code. The site is closed-source (React + @emotion/styled, footer forbids reproduction), so nothing was ported — everything is drawn and timed from observation. Cats are simple original CSS cats, never the author's cat art.

## 1. Visual Theme

Grey monochrome: field #E8E8E8, ink #333333, cats #555555, white petals and cards. No colour at all — the story is told by position and timing, not hue. 2x2 cells plus a large cat half-emerging at the bottom centre, slowly rising and falling.

## 2. Motion Principles

- The loading story (top-right cell, ONE ~20-25s loop, the only page with a progress narrative): the progress bar and text drive everything. 読み込み中 (bar ~0-40%, cat drops from top-right) → あと半分 (~40%, cat hangs upside-down from the top, then peeks from bottom-left) → もうちょっと (~70%, long stall with slow creeping, cat peeks from the bottom, deliberately mimics a real loader stuck near the end) → 完了！ (bar full, four cat heads pop out from all four corners to celebrate, springy pop-in ~0.5s, slightly staggered) → then a hard cut back to 読み込み中, bar empties, cats retreat, loop restarts.
- Top-left: two cats side by side, heart above fades in and out breathing ~2-3s.
- Bottom-left: flower grows from two sprout leaves to a six-petal flower, wilts, regrows, ~8-10s, cat sits beside it blinking. (Rebuilt as one unit growing and wilting; the six petals do not open one by one.)
- Bottom-right: cat on a swing sways gently, eyes open and close, musical note "♪" floats up and fades.
- Large cat at bottom centre: half-emerges, slowly rising and falling.

## 3. Colour Palette and Roles

- Background #E8E8E8: the grey field.
- Card #FFFFFF: white components (petals, cards).
- Element #333333: ink, progress bar, text.
- Element-dim #666666: secondary text. Element-faint #D9D9D9: the empty progress track.
- Accent #555555: the cats.

## 4. Components

- Four cells (two cats + heart, the loading story, flower + cat, cat on a swing) plus the large cat strip below the grid. The story cell runs one 22s loop; the other cells loop independently. Each auto-plays forever; click a cell to replay it. No drag or hover interaction on the toys themselves — the original page does not respond to any of it.

## 5. Rules

- Never shorten the stall: the long creep near 70% is the joke, and the four cats popping out is the payoff for waiting.
- Never copy the author's cat art: the cats here are original CSS shapes.
- The hard cut at the end is part of the loop — do not fade it out.
- Timings are estimates from watching, not the author's code — say so, don't present them as measured.

## 6. Source Note

yui. (@yu1dot), yui540.com/motions #32, https://yui540.com/motions. Closed source; footer forbids reproduction. Rebuilt from live observation only. Full catalogue of the 71 works in styles/motions-catalogue.md. No source images are copied into the repo.

## Learned

这套教了我什么：加载动画可以故意卡住——在 70% 附近拖得越久，最后四只猫一起探头的 payoff 就越大。
