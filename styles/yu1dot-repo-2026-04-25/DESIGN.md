---
version: 1
name: yu1dot Repo 2026-04-25
slug: yu1dot-repo-2026-04-25
kind: collection
mode: light
mood: grey paper tricks, a scroll, bricks, a swap, a ripple
source: "yui. / ゆいどっと (@yu1dot), practice repo yui540/css-animations (public, MIT), folder https://github.com/yui540/css-animations/tree/main/2026-04-25"
colors:
  background: "#FFFFFF"
  card: "#FFFFFF"
  element: "#111111"
  element-dim: "#9A9A9A"
  element-faint: "#D9D9D9"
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

# Design System: yu1dot Repo 2026-04-25

Source: yui. / ゆいどっと (@yu1dot), four demos from the practice repo yui540/css-animations (public, MIT), folder 2026-04-25. Each demo is a 320px square, white or pale grey (#F1F1F1), on a pale grey (#E0E0E0) page, and every shape is grey. The repo's demos are the author's playground code, MIT licensed, and the demo pages port the real HTML/CSS from the repo files.

## 1. Visual Theme

Paper things, done in grey. A scroll unrolling with the word タイトル (title) on it, five bricks clattering down and falling away, a plus turning into a minus, a single ripple expanding and fading. The scroll is the only demo with text; the rest are pure shape and motion.

## 2. Motion Principles

- Drop it, then let it settle. The bricks fall from -400% and wobble through 30deg, -4deg, 2deg, -1deg to 0. The landing is never one stop; it is a bounce with shrinking swings.
- Flip at the halfway mark. The plus-to-minus swap rotates 90deg and flips its z-index at 50.1%, so the change happens exactly when the shape is edge-on and invisible.
- One element can be the whole demo. The ripple is a single element scaling 0 to 1 while fading out. Restraint is the style.

## 3. The Demos

### 01. 巻き物, tips-1.html

Scroll. A paper scroll unrolls: a line draws itself across, the roll spins away, and the paper slides in with a squash, then slides out squashed flat. Keyframes: draw-line (translateX 101% to 0), rotate (translateX 0 rotate 180deg to translateX -420% rotate -180deg), slide-in (translateY 100% to -8% with a 0.95 by 1.15 squash at 60%, to 0), slide-out (translateY 0 to 100% with a 1.2 by 0.6 squash). The scroll's title reads タイトル, spelled out one character per span. Greys #666, #AAA, #CCC, #E0E0E0 on white.

### 02. ガタンガタン, tips-2.html

Clattering bricks. Five bricks drop from above, bounce, and settle, then fall away through the floor. Keyframes: bounce (from translateY -400% rotate 30deg, opacity 0 to 1, settling through -4deg, 2deg, -1deg to 0), fall (rotate 0 to translateY 400% rotate 20deg, opacity 1 to 0). The name is the sound of bricks landing. Greys #888, #AAA, #CCC, #E0E0E0 on white.

### 03. 交代, tips-3.html

Changeover, swap. A plus sign rotates into a minus sign: two shapes in one 120px box, one on top of the other. Keyframes: change (rotate 0 to 90deg at 50%, with the z-index flipping from 2 to 0 at 50.1%, so the plus hands over to the minus exactly edge-on). The container is #F1F1F1 on a white page, the one demo in the folder that inverts the usual ground. Greys #999, #F1F1F1 on white.

### 04. 波紋, tips-4.html

Ripple. A single ring expands from the centre and fades out. Keyframes: fade-in-out (opacity 1 to 0, scale 0 to 1, gone by 80%). One element, one keyframe, the quietest demo in the folder. Greys #CCC, #E0E0E0 on white.

## 4. Colour Palette and Roles

- Background #FFFFFF: the page each square sits on.
- Card #FFFFFF: the square ground.
- Element #111111: near-black, standing in for the darkest grey #666 at full strength.
- Element-dim #9A9A9A: the working grey of the shapes, close to #999.
- Element-faint #D9D9D9: the pale page grey #E0E0E0, rounded to the vault scale.
- No accent: the whole folder is grey on white, and that is the look.

## 5. Components

- Unrolling scroll: a line that draws itself, a roll that spins away, and paper that slides in squashed and out flat.
- Falling bricks: five identical bricks dropping from -400% with a shrinking wobble, then falling through the floor.
- Plus-to-minus swap: two shapes sharing one box, handing over at the edge-on halfway point.
- Ripple ring: a single element scaling up while fading out.

## 6. Never

- Never let a falling thing land in one stop. The bricks need their 30deg to -4deg to 2deg to -1deg to 0 wobble, or they read as glued, not dropped.
- Never flip the z-index at 50% flat. The swap works because the flip happens at 50.1%, just after the edge-on moment.
- Never dress the ripple up. One ring, one keyframe, fading by 80%: adding a second ring makes it a different demo.

## 7. Use for

Notifications and state changes where a small grey motion should do the talking: a scroll unrolling for a reveal, bricks clattering for a stack landing, a plus becoming a minus for a toggle, a ripple for a tap. Pick one demo and keep its timing. Pairs with styles/yu1dot-repo-2026-04-18/DESIGN.md, the earlier grey toy set, and with styles/yu1dot-repo-2026-04-29/DESIGN.md, which keeps the grey mood for scribbles, flips, folds, and hopping dots.

## Learned

这套教了我什么：纸的动效全在边缘——卷轴的边、砖块的缝、涟漪的圈，边缘动了纸才像纸。
