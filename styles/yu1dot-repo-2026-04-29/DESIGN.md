---
version: 1
name: yu1dot Repo 2026-04-29
slug: yu1dot-repo-2026-04-29
kind: collection
mode: light
mood: grey line-drawing, flipping, folding and hopping dots
source: "yui. / ゆいどっと (@yu1dot), practice repo yui540/css-animations (public, MIT), folder https://github.com/yui540/css-animations/tree/main/2026-04-29"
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

# Design System: yu1dot Repo 2026-04-29

Source: yui. / ゆいどっと (@yu1dot), four demos from the practice repo yui540/css-animations (public, MIT), folder 2026-04-29. Each demo is a 320px square, white or pale grey (#EEE), on a pale grey (#E0E0E0) page, and every shape is grey. The repo's demos are the author's playground code, MIT licensed, and the demo pages port the real HTML/CSS from the repo files.

## 1. Visual Theme

Lines that draw themselves and fold over. A zigzag star scribbled by an invisible pen, a card pulled down and flipped end over end, a strip folding at right angles, three dots hopping in turn. The drawings are thin grey strokes and blocks, #888 to #EEE, on white; the motion is the drawing.

## 2. Motion Principles

- Overshoot past the target, then come back. The flip goes to -190deg before settling at -180deg; the fold goes to 90deg, back to 84deg, then to 90deg. The extra 10deg and 6deg are what make it feel like a hand doing it.
- Mirror the keyframes. The flip has turn and turn-reverse, the sway has sway and sway-reverse: the way back is the way there, reversed, not a different trick.
- Squash is the bounce. The hopping dots squash to 1.2 by 0.7 and stretch to 0.8 by 1.2; without the squash the hop is just a lift.

## 3. The Demos

### 01. カキカキ, tips-1.html

Scribbling. An eight-point zigzag star, drawn as one SVG polyline, is written by an invisible pen and then erased. Keyframes: draw-line (stroke-dasharray from 0 to the full --stroke-length, stroke-width growing from 0.45 times to full), clear-line (stroke-dashoffset from 0 to minus the full length, opacity 1 to 0 from 90%). The polyline runs 6.01 15.13, 24.92 5.5, 5.5 29.59, 42.73 10.02, 7.42 41.24, 43.37 23.89, 22.39 43.28, 42.99 37.97. Greys #888, #E0E0E0 on white.

### 02. ひっくり返す, tips-2.html

Flip over. A card is pulled down from above, sways, and flips end over end, then flips back. Keyframes: pull (translate(-50%, 100%) dipping to 130% at 30% and 92% at 60%), sway (rotate 0 to -10deg to 7deg to 0) and sway-reverse (the mirror, 10deg to -7deg), turn (rotate 0 to -190deg at 50%, -175deg at 75%, -180deg) and turn-reverse (from -180deg to 10deg at 50%, -5deg at 75%, to 0). The container is #EEE on a white page. Greys #999, #CCC, #E0E0E0, #EEE on white.

### 03. 折りたたみ, tips-3.html

Folding. A strip folds over at right angles, one segment at a time, like paper being folded. Keyframes: rotate (0 to 90deg), rotate-over (0 to 90deg at 50%, back to 84deg at 75%, to 90deg). The nested lines (line-right, line-top, line-left) fold in sequence. Greys #999, #AAA, #BBB, #CCC, #E0E0E0 on white.

### 04. ぴょんぴょん, tips-4.html

Hopping, boinging. Three dots hop across the square in turn, squashing as they land and stretching as they rise. Keyframes: scale1 (1 by 1 to 1.2 by 0.7 at 20%, 0.8 by 1.2 at 60%, back to 1), scale2 (1 by 1 to 1.2 by 0.7 at 50%), jump (left 0 to --x, translateY 0 to --y at 50% and back). Same hopping idea as the shrimp dance recipe in styles/yu1dot-character-animations/DESIGN.md, reduced to three grey dots. Greys #888, #E0E0E0 on white.

## 4. Colour Palette and Roles

- Background #FFFFFF: the page each square sits on.
- Card #FFFFFF: the square ground.
- Element #111111: near-black, standing in for the darkest line grey #888 at full strength.
- Element-dim #9A9A9A: the working grey of the lines and blocks, close to #999.
- Element-faint #D9D9D9: the pale page grey #E0E0E0, rounded to the vault scale.
- No accent: the whole folder is grey on white, and that is the look.

## 5. Components

- Drawing line: an SVG polyline revealed by stroke-dasharray, then erased by stroke-dashoffset.
- Flipping card: a box pulled down, swaying, flipped 180deg with a 10deg overshoot, then flipped back.
- Folding strip: nested lines rotating 90deg in sequence, each overshooting 6deg on the way.
- Hopping dots: three dots jumping along --x and --y with squash and stretch.

## 6. Never

- Never flip to exactly 180deg in one stop. The -190deg overshoot and the -175deg settle are the flip; without them it is a rotation, not a flip.
- Never draw the line at full width from the start. The stroke-width growing from 0.45 times to full is what makes it look written rather than revealed.
- Never hop a dot without squashing it. A dot that only moves up and down is floating; the 1.2 by 0.7 squash is the landing.

## 7. Use for

Drawing attention to a line, flipping a card, folding a panel, or hopping dots for a loading state. Pick one demo and keep its overshoot. Pairs with styles/yu1dot-repo-2026-04-25/DESIGN.md, the earlier grey paper set, and with styles/yu1dot-repo-2026-05-02/DESIGN.md, which keeps the grey icon mood for expanding, diving, downloading, and spinning.

## Learned

这套教了我什么：线条画画、翻面、折叠、跳点，四件事共用一个道理：灰色方块里藏一个动作就够了。
