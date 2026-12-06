---
version: 1
name: yu1dot Repo 2026-05-14
slug: yu1dot-repo-2026-05-14
kind: collection
mode: light
mood: grey everyday objects, tissue, curtain, flip, headphones
source: "yui. / ゆいどっと (@yu1dot), practice repo yui540/css-animations (public, MIT), folder https://github.com/yui540/css-animations/tree/main/2026-05-14"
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

# Design System: yu1dot Repo 2026-05-14

Source: yui. / ゆいどっと (@yu1dot), four demos from the practice repo yui540/css-animations (public, MIT), folder 2026-05-14. Each demo is a 320px white square on a pale grey (#E0E0E0) page, and each animates one everyday object in grey: a tissue box, a curtain with a zipper, a flipping block, a pair of headphones. The repo's demos are the author's playground code, MIT licensed, and the demo pages port the real HTML/CSS from the repo files.

## 1. Visual Theme

Objects you could find on a desk, drawn in grey and scaled up 1.4 to 1.6 times inside the square so they fill the frame. Tissue paper, cloth, a block, headphones: each one moves the way the real thing moves, pulled, unzipped, flipped, dropped into a box. The greys run #666 to #E0E0E0, and the object is the only thing on screen.

## 2. Motion Principles

- Move it like the real thing. Tissue is pulled up and floats away; a zipper rises and sways; headphones drop into a box and the box squashes under them. The motion follows the object, not the other way round.
- Long loops with clear beats. These run on percentage stops (14.29%, 37.5%, 51.43%, 60.71% and the like), so each beat lands at a readable moment in the loop.
- Squash the container, not just the object. When the headphones land, the box squashes to 96% by 110% and bulges to 114% by 95%. The box reacts, so the landing reads as weight.

## 3. The Demos

### 01. ティッシュ, tips-1.html

Tissue. A sheet of tissue is pulled from its box, stretches, floats up and away, and the next sheet rises to take its place. Keyframes: pull (opacity 1, height 50% to 80% at 37.5%, then opacity 0 while rising to translate(-50%, -200%) rotate 20deg by 60.71%), push (the next sheet, height 50% to 80% at 55%, bottom 0 to 99% by 75%). Greys #777, #999, #CCC, #E0E0E0 on white.

### 02. カーテン, tips-2.html

Curtain. Two cloth panels part with a curled corner while a zipper pull rises and sways. Keyframes: line-anim (the line rises translateY -200px from 33.33% to 53.33%, back to 0 by 80%), cloth-anim (border-radius 0 to 0 0 85% 0 from 40% to 53.33%, back to square by 86.67%), zipper-up (bottom 0 to 200px from 33.33% to 53.33%, back to 0 by 80%), zipper-sway (the pull swinging rotate 8deg to -8deg and back, twice per loop). Greys #666, #888, #AAA, #BBB, #CCC, #E0E0E0 on white.

### 03. ひっくり返す, tips-3.html

Flip over. A block rolls 90 degrees to the right while a second block slides up from below and squashes into place. Keyframes: rolling-right (rotate 0 to 90deg from 28.95%), rolling-right-inner (a small 8deg wobble at 31.58%), left-block-anim (from translateX(-50%) translateY(100%) at full size, to 90% by 125% at 29.47%, settling at 100% by 42.11%, squashing again to 90% by 120% at 68.42%). Same title as 2026-04-29/tips-2, a different trick: here the flip is a roll, not an end-over-end turn. Greys #999, #CCC, #E0E0E0, #F1F1F1 on white.

### 04. ヘッドフォン, tips-4.html

Headphones. A pair of headphones drops into a box, the box squashes under the weight, and the headphones lift back out. Keyframes: box-anim (width 110% to 96% and height 110% at 42%, 100% by 105% at 50% to 60%, bulging to 114% by 95% at 70%, back to 110% by 100% at 76.67%), headphone-move (translate(-50%, -80%) to -28% at 18.67%, resting at -30% to 73.33%, back up to -80% by 96.67%), headphone-width (94px to 72px at 38.67%, 80px at 46.67% to 60%, back to 94px at 71.67%). Greys #888, #AAA, #BBB, #CCC, #E0E0E0 on white.

## 4. Colour Palette and Roles

- Background #FFFFFF: the page each square sits on.
- Card #FFFFFF: the square ground.
- Element #111111: near-black, standing in for the darkest object grey #666 at full strength.
- Element-dim #9A9A9A: the working grey of the objects, close to #999.
- Element-faint #D9D9D9: the pale page grey #E0E0E0, rounded to the vault scale.
- No accent: the whole folder is grey on white, and that is the look.

## 5. Components

- Tissue box: a sheet pulled up and floated away while the next sheet rises from the box.
- Curtain and zipper: two cloth panels curling aside with a zipper pull rising and swaying.
- Rolling block: a block rolling 90deg while a second block slides up and squashes into place.
- Headphones in a box: headphones dropping in, the box squashing and bulging under the weight, then lifting back out.

## 6. Never

- Never pull the tissue straight up without the float. The -200% rise with a 20deg rotation and a fade is what makes it tissue, not a rectangle.
- Never move the headphones without squashing the box. The box reacting, 96% by 110% then 114% by 95%, is the weight of the landing.
- Never let the zipper rise without swaying. The 8deg to -8deg sway, twice per loop, is what makes it a pull rather than a slider.

## 7. Use for

Object animations in real UI: a tissue pull for a dismiss, a curtain for a reveal, a flip for a card change, headphones dropping in for a media control. Pick one demo and keep its beats. Pairs with styles/yu1dot-repo-2026-05-02/DESIGN.md, the earlier grey icon set, and with styles/yu1dot-repo-2026-06-09/DESIGN.md, which keeps the everyday-object mood for a walking cat.

## Learned

这套教了我什么：日常用品本身就是动效，纸巾抽一张、窗帘拉一下，动作写在东西的名字里。
