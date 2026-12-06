---
version: 1
name: yu1dot Motions 40
slug: yu1dot-motions-40
kind: motion
mode: light
mood: six small toys on a light blue field, each on its own clock
source: "yui. (@yu1dot), yui540.com/motions #40, https://yui540.com/motions (closed source: React + @emotion/styled, footer forbids reproduction)"
colors:
  background: "#DCEFFB"
  card: "#FFFFFF"
  element: "#2B2B33"
  element-dim: "#666666"
  element-faint: "#BFE0F2"
  accent: "#FEC429"
  pink: "#FE587A"
  blue: "#2F80ED"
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

# Design System: yu1dot Motions 40

Source: yui. (@yu1dot), yui540.com/motions page #40. The motion here is an interpretation rebuilt from watching the live page: timings are approximate estimates (±~1s), not the author's code. The site is closed-source (React + @emotion/styled, footer forbids reproduction), so nothing was ported — everything is drawn and timed from observation. Cats are simple original CSS cats, never the author's cat art. The light blue field shade is an approximation from watching the page.

## 1. Visual Theme

Light blue field #DCEFFB, dark ink #2B2B33 shapes, white components, one yellow accent #FEC429 (the knob's dot, the candy sparkle). Six cells, each ~3-6s, unsynchronised — nothing lands on the same beat twice.

## 2. Motion Principles

- Seesaw: a ball drops from above (~0.5s, accelerating) onto the raised end; the board flips to the other side with a snap (~0.3s); the other ball is launched into the air; the board pauses briefly at the tilt limit; repeat. The two balls alternate drop and launch on an 8s cycle; the ball that launches flies up off the top at the loop seam and falls back in.
- Knob: round knob pointer sweeps ~90 degrees back and forth, smooth sine easing, brief pause at each turn, ~3-4s round trip, yellow dot at the pointer tip, arc above.
- Candy: lollipop gently sways and rotates a few degrees and floats up and down, striped face rotates with it, a small star sparkle flashes beside it and vanishes.
- Bottle: vertical pump bottle, liquid column pulses up and down, body slightly compresses and springs back, pump head sways side to side, ~3-4s, press-and-spring-back feel.
- Gear: two meshed gears rotate opposite directions at constant linear speed, seamless loop, ~4-6s per revolution.
- Stretch: horizontal stretch bar, square handles close together then slowly stretch to max (~2-3s), brief pause at the limit, then snap back fast (return faster than stretch); at the snap instant the bar breaks into three pieces (two handles + middle piece) then rejoins.

## 3. Colour Palette and Roles

- Background #DCEFFB: the light blue field (approximation).
- Card #FFFFFF: white components (knob, candy stick, bottle body).
- Element #2B2B33: ink for shapes, board, handles, gears.
- Element-dim #666666: secondary text. Element-faint #BFE0F2: hairlines.
- Accent #FEC429: yellow dot and sparkle. Pink #FE587A and blue #2F80ED: the two seesaw balls.

## 4. Components

- Six cells: seesaw, knob, candy, bottle, gears, stretch. Each auto-plays and loops forever; click a cell to replay it. No drag or hover interaction on the toys themselves — the original page does not respond to any of it.

## 5. Rules

- Never synchronise the cells: the unsynchronised clocks are the page.
- Never copy the author's cat art: the cats here are original CSS shapes.
- Timings are estimates from watching, not the author's code — say so, don't present them as measured.

## 6. Source Note

yui. (@yu1dot), yui540.com/motions #40, https://yui540.com/motions. Closed source; footer forbids reproduction. Rebuilt from live observation only. Full catalogue of the 71 works in styles/motions-catalogue.md. No source images are copied into the repo.

## Learned

这套教了我什么：六个格子各走各的时钟反而显得活，一旦把它们对齐到同一个节拍，整页就变成了等待加载。
