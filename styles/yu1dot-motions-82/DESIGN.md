---
version: 1
name: yu1dot Motions 82
slug: yu1dot-motions-82
kind: motion
mode: light
mood: black-and-white line icons that morph, two variants per cell
source: "yui. (@yu1dot), yui540.com/motions #82, https://yui540.com/motions (closed source: React + @emotion/styled, footer forbids reproduction)"
colors:
  background: "#FFFFFF"
  card: "#FFFFFF"
  element: "#111111"
  element-dim: "#666666"
  element-faint: "#D9D9D9"
  accent: "#111111"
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

# Design System: yu1dot Motions 82

Source: yui. (@yu1dot), yui540.com/motions page #82. The motion here is an interpretation rebuilt from watching the live page: timings are approximate estimates (±~1s), not the author's code. The site is closed-source (React + @emotion/styled, footer forbids reproduction), so nothing was ported — everything is drawn and timed from observation.

## 1. Visual Theme

Black-and-white line icons only: ink #111111, stroke 3px, round caps and joins, no fill except a faint solid flash. 2x2 cells, each cell has two icon variants side by side, ~6s loops. Morphing is the core.

## 2. Motion Principles

- Home: two house icons, full house (with door) → roof lifts/collapses, walls fold down into a flat rectangle or U-shape (~2s) → rebuilds back into a house (~2s) → holds complete ~2s then collapses again; the two houses staggered ~1s, smooth easing.
- Download/upload: down arrow slides into a U-shaped tray, up arrow rises from an arch, arrows slide ~10-15px smoothly, then icons change from outline to solid and fade back to outline; arrows in opposite sync, ~6s.
- PC/phone: wide monitor with base slowly narrows and grows taller, base folds away, becomes a vertical phone (small bar at top); then reverses back to a monitor, width change ~2s smooth.
- Battery: charging cable inserts from above into the battery (~0.5s, crisp), fill rises left-to-right linearly ~2-3s to full, cable pulls out, fill empties and resets; the two batteries staggered ~1-2s.

## 3. Colour Palette and Roles

- Background #FFFFFF, card #FFFFFF: the white page.
- Element #111111: the only ink — every line, every fill.
- Element-dim #666666: secondary text. Element-faint #D9D9D9: hairlines.

## 4. Components

- Four cells: home, download/upload, PC/phone, battery. Each auto-plays and loops forever; click a cell to replay it. No drag or hover interaction on the icons themselves — the original page does not respond to any of it.

## 5. Rules

- One stroke, one grid: both states of a morph share the same 3px stroke and the same viewBox, or the morph falls apart.
- Never add colour: the whole page is black on white, and that restraint is the style.
- Timings are estimates from watching, not the author's code — say so, don't present them as measured.

## 6. Source Note

yui. (@yu1dot), yui540.com/motions #82, https://yui540.com/motions. Closed source; footer forbids reproduction. Rebuilt from live observation only. Full catalogue of the 71 works in styles/motions-catalogue.md. No source images are copied into the repo.

## Learned

这套教了我什么：图标变形只有在两头共用同一套描边和网格时才成立，变的不是画法，是同一组线条的重新排列。
