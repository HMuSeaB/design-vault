---
version: 1
name: yu1dot Repo 2026-06-09
slug: yu1dot-repo-2026-06-09
kind: collection
mode: light
mood: a grey cat that walks in, then grows a flower
source: "yui. / ゆいどっと (@yu1dot), practice repo yui540/css-animations (public, MIT), folder https://github.com/yui540/css-animations/tree/main/2026-06-09"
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

# Design System: yu1dot Repo 2026-06-09

Source: yui. / ゆいどっと (@yu1dot), two demos from the practice repo yui540/css-animations (public, MIT), folder 2026-06-09. Both are the same cat, drawn as one inline SVG (148 by 115 viewBox) inside a 264px box on a pale grey (#E0E0E0) page: in the first it walks in, bobs, and walks out; in the second it sits and grows a flower. The repo's demos are the author's playground code, MIT licensed, and the demo pages port the real HTML/CSS from the repo files.

## 1. Visual Theme

A grey cat on a pale ground. The cat is an inline SVG with a tail, two ears, and eyes, drawn in greys #AAA to #F9F9F9, and every part of it moves on its own keyframe: the body bobs, the tail wags, the ears tilt, the eyes look around. The scene is a rounded box (30px radius) on white; the cat is the whole picture.

## 2. Motion Principles

- Every body part gets its own keyframe. Walk-in, walk-mid, walk-out for the travel; bob and bob-out for the body; tail-wag, ear-left, ear-right, eye-move for the details. Sixteen keyframes in tips-1, twenty-four in tips-2, because the cat is animated part by part.
- The walk is three stages. Walk-in brings the cat from -80% to -35%, walk-mid from -35% to -15%, walk-out takes it back to -80%. Three keyframes, three beats: arrive, stroll, leave.
- Squash and skew, not just translate. The bob squashes to 0.95 by 1.1 with a 3deg rotation and a -2deg skew; the body settles from 1.04 by 0.9 to 1 by 1. The cat is soft, so it deforms as it moves.

## 3. The Demos

### 01. 動く猫ちゃん1, tips-1.html

Walking cat 1. The cat walks in from the left, bobs along, and walks back out, tail wagging and ears bobbing the whole way. Keyframes: walk-in (translate(-80%, -45%) to (-35%, -45%)), walk-mid ((-35%, -45%) to (-15%, -45%)), walk-out ((-15%, -45%) to (-80%, -45%)), bob (scale 1 to translateY -10% scale 0.95 by 1.1 rotate 3deg skewX -2deg at 50%), bob-out (the mirror, translateY 5% scale 1.1 by 0.98 rotate -4deg skewX 2deg), breathe (scale 1 to 1.04 by 1.025 skewX -1deg), tail-wag (rotate 0 to -15deg), ears-bob and ears-bob-out (rotate -10deg translate(-15px, 18px) to rotate 2deg translate(12px, 12px)), ear-left (rotate 0 to -5deg scale 1.08), ear-right (rotate 0 to 10deg scale 1.08), eye-move and eye-move-out (translate(-10px, 10px) to (0, 4px) scaleY 1.15), line-in, line-mid, and line-out (the ground line sliding from translateX -45% to 0 and back, rising from bottom 60px to 75px). The cat is inline SVG and is ported faithfully. Greys #AAA, #CCC, #E0E0E0, #F1F1F1, #F5F5F5, #F9F9F9 on white.

### 02. 動く猫ちゃん2, tips-2.html

Walking cat 2. The cat sits down and grows a flower: the stem rises, two leaves pop out, the bloom opens, and a seed pops, while the cat settles, stretches, tilts its ears, and squints. Keyframes: stem-grow (height 0 to 37%), stem-extend (37% to 100%), stem-retract (100% to 0), leaf-pop-1 (scale 0 rotate -50deg skewX -10deg to scale 1.1 rotate 10deg at 50% to scale 1) and leaf-hide-1 (the reverse), leaf-pop-2 (scale 0 rotate 80deg to scale 0.95 rotate 20deg) and leaf-hide-2, bloom-pop (scale 0 rotate -30deg to scale 1.1 rotate 5deg at 50% to scale 1) and bloom-hide, seed-pop (scale 0 to 1.1 at 50% to 1) and seed-hide, breathe (scale 1 to 1.03 by 1.01 skewX -1deg), tail-wag (rotate 0 to -15deg), ears-settle, ears-tilt (to rotate 7deg translate(14px, -5px) scale 1.1), ears-reset, ear-left (rotate 0 to -5deg scale 1.18), ear-right (rotate 0 to 10deg scale 1.18), body-settle (scale 1.04 by 0.9 to 1), body-stretch (scale 1 to 0.94 by 1.1), body-reset, eye-settle (translate(-10px, 20px) scaleY 0.9 to 0), eye-squint (to translate(-2px, -8px) scaleY 0.8), eye-reset.

Note on assets: the flower and leaves in the original use PNG image assets from the folder, hana.png (the bloom), leaf1.png, and leaf2.png, which are NOT copied into the vault. The vault demo page renders the flower and leaves as an emoji approximation, clearly labelled as such. The cat itself is inline SVG and is ported faithfully, like tips-1. Greys #AAA, #E0E0E0, #F1F1F1, #F5F5F5, #F9F9F9 on white.

## 4. Colour Palette and Roles

- Background #FFFFFF: the page each square sits on.
- Card #FFFFFF: the square ground.
- Element #111111: near-black, standing in for the darkest cat grey #AAA at full strength.
- Element-dim #9A9A9A: the working grey of the cat, close to #AAA.
- Element-faint #D9D9D9: the pale page grey #E0E0E0, rounded to the vault scale.
- No accent: the whole folder is grey on white, and that is the look. The flower in the original is a PNG, so no colour is claimed for it here.

## 5. Components

- Walking cat: an inline SVG cat with a tail, ears, and eyes, each part on its own keyframe, walking in three stages.
- Bobbing body: the body squashing to 0.95 by 1.1 with a 3deg rotation and a -2deg skew at the middle of each step.
- Growing flower: a stem rising 0 to 37% to 100%, leaves popping with rotate and skew, a bloom opening, and a seed popping, each with a matching hide keyframe.
- Settling cat: the body settling from 1.04 by 0.9, stretching to 0.94 by 1.1, ears tilting 7deg, eyes squinting to scaleY 0.8.

## 6. Never

- Never animate the cat as one piece. The walk needs its three stages, the body its bob, the tail its wag, the ears their tilt: one keyframe for the whole cat reads as a sticker sliding.
- Never copy the PNG assets. hana.png, leaf1.png, and leaf2.png stay in the repo; the vault demo uses an emoji approximation for the flower and leaves and labels it as such.
- Never skip the settle. The cat sitting down needs body-settle, ears-settle, and eye-settle before it stretches; without them it snaps instead of sitting.

## 7. Use for

Mascots, empty states, and loading moments where a small cat walking in, or sitting down to grow a flower, is better than a spinner. Pick one demo, keep the part-by-part keyframes, and keep the grey. Pairs with styles/yu1dot-repo-2026-06-08/DESIGN.md, the previous day's pink bookmarks, and with styles/yu1dot-character-animations/DESIGN.md, which puts the same kind of creature inside the vault's character dances.

## Learned

这套教了我什么：同一只猫走进来一次、坐下种一朵花，两段动画拼起来就是一个角色。
