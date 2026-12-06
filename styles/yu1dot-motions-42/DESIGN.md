---
version: 1
name: yu1dot Motions 42
slug: yu1dot-motions-42
kind: motion
mode: light
mood: pink, soft, a little sleepy — bunting, locker, hearts, ribbon, lantern, bottles
source: "yui. (@yu1dot), yui540.com/motions #42, https://yui540.com/motions (closed source: React + @emotion/styled, footer forbids reproduction)"
colors:
  background: "#FAD9E3"
  card: "#FFFFFF"
  element: "#2B2B33"
  element-dim: "#8A5A6B"
  element-faint: "#F3B7C8"
  accent: "#FE587A"
  pink-dark: "#E5484D"
  gold: "#FEC429"
  fish: "#FF8A65"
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

# Design System: yu1dot Motions 42

Source: yui. (@yu1dot), yui540.com/motions page #42. The motion here is an interpretation rebuilt from watching the live page: timings are approximate estimates (±~1s), not the author's code. The site is closed-source (React + @emotion/styled, footer forbids reproduction), so nothing was ported — everything is drawn and timed from observation. Cats are simple original CSS cats, never the author's cat art. The pink field shade is an approximation from watching the page. Note: only 4 cells have text labels on the original page — 飾り, ドット風ハート, リボン, びん; the locker and lantern cells have no text label in the DOM.

## 1. Visual Theme

Pink field #FAD9E3, dark ink #2B2B33, white components, pink accent #FE587A, a little gold #FEC429 and fish orange #FF8A65. Six cells, ~3-5s each, plus a large dark cat at the bottom centre that slowly rises, falls and blinks.

## 2. Motion Principles

- Flags: two rows of triangular bunting, strings sag, flags tilt and rise one after another, wave travels left to right (staggered), smooth, ~3-4s per wave.
- Locker: pink 4-compartment locker, doors open/close in rotation (~3s each): top-right opens with a sleeping cat (floating "Z Z"), closes, bottom-right opens showing a fish, then bottom-left opens with the cat again; door opens ~1s smooth swing, holds ~2s, closes; cat "teleports" between compartments. (Doors open as a flat scaleX swing — an approximation of the swing, since the rebuild is CSS-only.)
- Dot heart: two hearts each made of 4 diamond blocks, blocks gather into a heart then scatter into 4 dots then regroup, ~2-3s pulse; the two hearts are in opposite phase (one gathers while the other scatters, ~1s offset), blocks alternate light/dark pink.
- Ribbon: vertical pink ribbon with round "yui." seal, ribbon swings in from the side, folds up (one crisp fold), then drops down and unfolds, forked end swaying gently, ~4-5s.
- Lantern: lantern on a stand gently pendulum-swings, inner flame is teardrop-shaped, breathing ~1s in size/brightness, halo brightens/dims with it.
- Bottles: three pink bottles (third is hidden behind the big cat at the bottom, only two visible), caps pop up, tilt and hover above the mouth, then drop back on, staggered; liquid about one-third full, surface gently sloshing, a straw/pipette stands in the bottle.

## 3. Colour Palette and Roles

- Background #FAD9E3: the pink field (approximation).
- Card #FFFFFF: white components (seal, bottles).
- Element #2B2B33: ink, the big dark cat.
- Element-dim #8A5A6B: secondary text on pink. Element-faint #F3B7C8: hairlines.
- Accent #FE587A: the pink of flags, doors, ribbon, caps. Pink-dark #E5484D: the ribbon fold. Gold #FEC429: straw and seal accent. Fish #FF8A65: the locker fish.

## 4. Components

- Six cells: bunting, locker, dot hearts, ribbon, lantern, bottles, plus the big dark cat strip below the grid. Each auto-plays and loops forever; click a cell to replay it. No drag or hover interaction on the toys themselves — the original page does not respond to any of it.

## 5. Rules

- Never copy the author's cat art: the cats here are original CSS shapes.
- Keep the dark cat at the bottom: without it the page dissolves into sweetness.
- The locker and lantern cells have no text label on the original page — the vault gives them navigation titles, but the DESIGN.md says so plainly.
- Timings are estimates from watching, not the author's code — say so, don't present them as measured.

## 6. Source Note

yui. (@yu1dot), yui540.com/motions #42, https://yui540.com/motions. Closed source; footer forbids reproduction. Rebuilt from live observation only. Full catalogue of the 71 works in styles/motions-catalogue.md. No source images are copied into the repo.

## Learned

这套教了我什么：满屏粉色要成立，底下得压一只深色的猫——没有那个重的东西，甜就飘起来了。
