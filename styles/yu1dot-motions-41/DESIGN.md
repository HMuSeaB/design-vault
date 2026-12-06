---
version: 1
name: yu1dot Motions 41
slug: yu1dot-motions-41
kind: motion
mode: light
mood: six hanging, swinging, snapping things on a purple field
source: "yui. (@yu1dot), yui540.com/motions #41, https://yui540.com/motions (closed source: React + @emotion/styled, footer forbids reproduction)"
colors:
  background: "#CDBCF2"
  card: "#FFFFFF"
  element: "#2B2B33"
  element-dim: "#5A4A8A"
  element-faint: "#B9A6E8"
  accent: "#7B61C9"
  star-yellow: "#FEC429"
  heart-pink: "#FE587A"
  magnet-red: "#E5484D"
  magnet-blue: "#2F80ED"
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

# Design System: yu1dot Motions 41

Source: yui. (@yu1dot), yui540.com/motions page #41. The motion here is an interpretation rebuilt from watching the live page: timings are approximate estimates (±~1s), not the author's code. The site is closed-source (React + @emotion/styled, footer forbids reproduction), so nothing was ported — everything is drawn and timed from observation. Cats are simple original CSS cats, never the author's cat art. The purple field shade is an approximation from watching the page.

## 1. Visual Theme

Purple field #CDBCF2, dark ink #2B2B33 shapes, white components, small bright accents: star yellow #FEC429, heart pink #FE587A, magnet red #E5484D and blue #2F80ED. Six cells, each ~3-6s.

## 2. Motion Principles

- Spotlight: light beam sweeps left-right ~6s round trip, smooth sine, slows at the ends; when it hits the left cat its eyes light up, the right side darkens with a dark cat shadow; beam width and angle change as it sweeps.
- Ornaments: star and heart pendants sway and float like hanging charms, dotted strings lengthen and shorten, star and heart slightly out of phase, ~3-4s per swing.
- Tag: hanging tag pendulums around its top string, tilts and returns, smooth deceleration at the turn, ~3-4s.
- Magnets: two U-magnets separate and flip/rotate (~1-2s), then snap together into a horizontal oval ring with a sharp snap, hold ~1s, then spring apart and flip away.
- Window: window opens outward (~0.5-1s smooth), cat leans out and sits on the sill, eyes slowly close, "Z Z" letters drift upward and fade, holds ~2s, cat retreats, window closes, repeat.
- Swap: two cards exchange places, upper card tilts then slowly slides down over the lower one (~2-3s with rotation), pauses, then reverses back, seamless loop.

## 3. Colour Palette and Roles

- Background #CDBCF2: the purple field (approximation).
- Card #FFFFFF: white components (tag, window frame, card A).
- Element #2B2B33: ink for shapes and card B.
- Element-dim #5A4A8A: secondary text on purple. Element-faint #B9A6E8: hairlines.
- Accent #7B61C9: deep purple accent.
- Star yellow #FEC429, heart pink #FE587A, magnet red #E5484D, magnet blue #2F80ED: the four toy colours.

## 4. Components

- Six cells: spotlight, ornaments, hanging tag, magnets, window, swap. Each auto-plays and loops forever; click a cell to replay it. No drag or hover interaction on the toys themselves — the original page does not respond to any of it.

## 5. Rules

- Never copy the author's cat art: the cats here are original CSS shapes.
- The beam only reads as light because something answers it: keep the eye glow and the dark side in sync with the sweep.
- Timings are estimates from watching, not the author's code — say so, don't present them as measured.

## 6. Source Note

yui. (@yu1dot), yui540.com/motions #41, https://yui540.com/motions. Closed source; footer forbids reproduction. Rebuilt from live observation only. Full catalogue of the 71 works in styles/motions-catalogue.md. No source images are copied into the repo.

## Learned

这套教了我什么：光束本身说明不了什么，得有东西接住它——猫眼睛亮起来的那一刻，扫动才有了意义。
