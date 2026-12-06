---
version: 1
name: yu1dot Repo 2026-04-18
slug: yu1dot-repo-2026-04-18
kind: collection
mode: light
mood: grey toy blocks stacking, falling, shaking, jumping
source: "yui. / ゆいどっと (@yu1dot), practice repo yui540/css-animations (public, MIT), folder https://github.com/yui540/css-animations/tree/main/2026-04-18"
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

# Design System: yu1dot Repo 2026-04-18

Source: yui. / ゆいどっと (@yu1dot), four demos from the practice repo yui540/css-animations (public, MIT), folder 2026-04-18. Each demo is a 320px white square on a pale grey (#E0E0E0) page, and every shape is a grey block, ball, or bar. The repo's demos are the author's playground code, MIT licensed, and the demo pages port the real HTML/CSS from the repo files.

## 1. Visual Theme

Grey toys on white. A large ball, a bar, and a small ball stacked like building blocks; four dominoes in a row; a panel that rattles into place; two blocks jumping while a stack grows under them. The greys run from #777 to #E0E0E0, and the only structure is the toy itself.

## 2. Motion Principles

- Wobble is the personality. Nothing lands clean: the blocks sway 30deg to -35deg, the dominoes bounce back 5deg after falling, the panel shakes from 50deg. The wobble says "toy".
- Two phases, two keyframes. The blocks move out, then move back (move-large-ball-1, then move-large-ball-2); the jump goes up, then the stack grows (jump, then push). Split the trip from the return.
- Sequence by delay, not by script. The dominoes are four identical blocks with four keyframes; the order comes from their animation delays.

## 3. The Demos

### 01. 積み木のCSSアニメーション, tips-1.html

Building-blocks CSS animation. A large ball, a bar, and a small ball stacked in a tower, swaying as if balanced by hand. Keyframes: move-large-ball-1 and move-large-ball-2 (translate to 50% and 3% with a 30deg tilt, then back through -50% at -35deg and 10% at 10deg to 0), move-bar-1 and move-bar-2 (translate 8% with 6deg, back through -8% at -6deg), move-small-ball-1 and move-small-ball-2 (same pattern at 30% and 25deg). Greys #777, #AAA, #E0E0E0 on white.

### 02. ドミノのCSSアニメーション, tips-2.html

Domino CSS animation. Four blocks in a row fall one after another, each bouncing back a little before resting. Keyframes: fall-down-1 (rotate 0 to 60deg, back to 55deg at 80%, rest at 60deg), fall-down-2 (to 61deg, back to 56deg), fall-down-3 (to 66deg, back to 60deg), fall-down-4 (to 90deg, back to 85deg). The last block falls flat; the others lean on it. Greys #777 to #BBB on white.

### 03. カランカランのCSSアニメーション, tips-3.html

Clatter CSS animation. A panel rattles into place: it slides in from the side, drops from above, and shakes. Keyframes: translate-x (32% to -16% to 8% to 0, 0.84s ease-in-out), translate-y (-150% to 20% to 0 to 10% to 0), shake (rotate 50deg to -16deg to 8deg to 0). Three animations on one panel, each overshooting once. Greys #888, #BBB, #EEE on white.

### 04. 飛び出すCSSアニメーション, tips-4.html

Pop-out CSS animation. Two blocks jump while a stack grows beneath them. Keyframes: jump (translateY 0 to -40% with a 6deg tilt at 40%, back to 0 at 60%, a smaller hop to -20% with -3deg at 80%), push (the stack's height 0 to 48px at 60%, settling at 40px). Same title as 2026-04-17/tips-1, a different trick: here the jump is the point, and the growing stack is the landing. Greys #888, #AAA, #E0E0E0 on white.

## 4. Colour Palette and Roles

- Background #FFFFFF: the page each square sits on.
- Card #FFFFFF: the square ground.
- Element #111111: near-black, standing in for the darkest block grey #777 at full strength.
- Element-dim #9A9A9A: the working grey of the blocks, close to #AAA.
- Element-faint #D9D9D9: the pale page grey #E0E0E0, rounded to the vault scale.
- No accent: the whole folder is grey on white, and that is the look.

## 5. Components

- Stacked tower: a ball, a bar, and a small ball, each swaying out and back with its own tilt.
- Domino row: identical blocks falling to different angles, each bouncing back 5 degrees before resting.
- Rattling panel: one panel with three stacked animations, sliding, dropping, and shaking into place.
- Jumping blocks: blocks hopping with a tilt while a stack grows underneath them.

## 6. Never

- Never land anything dead straight. The 5deg bounce-back on the dominoes and the 30deg sway on the tower are what make grey blocks read as toys.
- Never use one keyframe for the out-and-back trip. The set splits every motion into a -1 keyframe and a -2 keyframe; keep that split.
- Never add colour to liven it up. The grey-on-white discipline is what lets the motion carry the demo.

## 7. Use for

Loading states, empty states, and playful transitions where a small grey toy should do the work: a tower settling, dominoes falling, a panel rattling in. Pick one demo and keep its wobble. Pairs with styles/yu1dot-repo-2026-04-17/DESIGN.md, the previous day's four bright single-colour tricks, and with styles/yu1dot-repo-2026-04-25/DESIGN.md, which keeps the grey toy mood for bricks and ripples.

## Learned

这套教了我什么：灰色积木不用颜色讲故事，叠、倒、摇、弹，四种动法就是四种性格。
