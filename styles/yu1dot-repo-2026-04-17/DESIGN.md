---
version: 1
name: yu1dot Repo 2026-04-17
slug: yu1dot-repo-2026-04-17
kind: collection
mode: light
mood: one bright colour per trick, pop, flip, roll, screech
source: "yui. / ゆいどっと (@yu1dot), practice repo yui540/css-animations (public, MIT), folder https://github.com/yui540/css-animations/tree/main/2026-04-17"
colors:
  background: "#FFFFFF"
  card: "#FFFFFF"
  element: "#111111"
  element-dim: "#9A9A9A"
  element-faint: "#D9D9D9"
  accent-blue: "#36A7F6"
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

# Design System: yu1dot Repo 2026-04-17

Source: yui. / ゆいどっと (@yu1dot), four demos from the practice repo yui540/css-animations (public, MIT), folder 2026-04-17. Each demo is a 320px square on a white page, one bright background colour per trick, one plain shape doing one thing. The repo's demos are the author's playground code, MIT licensed, and the demo pages port the real HTML/CSS from the repo files.

## 1. Visual Theme

Four squares, four colours: blue #36A7F6, royal blue #5574FF, pink #FF5088, orange #FF9050. Each holds a single dark shape, a ball, a page, a rolling box, a sliding block, and nothing else. The titles are the trick itself, written as a CSS animation name: 飛び出す (pop out), めくる (flip), 転がる (roll), 急ブレーキ (sudden brake).

## 2. Motion Principles

- One shape, one verb. Each demo is a single element and a single motion idea, run once in 0.6s to 0.8s.
- Overshoot, then settle. The pop overshoots to 1.2 scale, the roll tips 8 degrees past level, the brake wobbles -2deg and -1deg before stopping. The overshoot is what makes it feel physical.
- Stack small keyframes. The flip runs three animations at once (translate, border-radius, scale); the brake runs three (translate, rotate1, rotate2). Each keyframe does one job.

## 3. The Demos

### 01. 飛び出すCSSアニメーション, tips-1.html

Pop-out CSS animation. A dark ball (#112326, 120px) pops onto a blue (#36A7F6) square. Keyframes: popup (0.6s ease-in-out, opacity 0 to 1, scale 0 to 1.2 by 1.25 at 50%, 0.9 by 0.95 at 75%, settling at 1). A classic pop with a squash on the way in.

### 02. めくるCSSアニメーション, tips-2.html

Flip-over CSS animation. A sheet peels back from its corner to reveal the letter A, on a royal blue (#5574FF) square over a dark navy (#002240) card. Keyframes: translate (from translate(-51%, 101%), opacity 0, to 0, opacity 1), border-radius (from a quarter-circle 0 100% 0 0 to square), scale (from 1.4 by 0 to 1 by 1). The corner curl is the border-radius doing the work.

### 03. 転がるCSSアニメーション, tips-3.html

Rolling CSS animation. A dark box (#2B213A, 105px) rolls across a pink (#FF5088) square. Keyframes: rolling (rotate 0 to 90deg in the first half, then translateX 100% with an 8deg tip at 75%, level again at 100%). It rolls, then slides, then tips: three beats in one keyframe.

### 04. 急ブレーキCSSアニメーション, tips-4.html

Sudden-brake CSS animation. A dark block (#282C34, 105px) slides in from the right on an orange (#FF9050) square and screeches to a stop. Keyframes: translate (200% to 0, 0.8s cubic-bezier), rotate1 (-14deg to -18deg, 0.7s ease-in-out), rotate2 (-18deg, wobbling through -2deg and -1deg, to 0deg, 0.7s starting 1s in). This is the original code behind the cycling gag in styles/yu1dot-character-animations/DESIGN.md, which keeps the November X post's own tip-over rotation (-140deg to -10deg) instead of this April original's -14deg to -18deg.

## 4. Colour Palette and Roles

- Background #FFFFFF: the page each square sits on.
- Card #FFFFFF: the square ground, same as the page.
- Element #111111: near-black, standing in for the dark shapes (#112326, #002240, #2B213A, #282C34).
- Element-dim #9A9A9A: a mid grey for secondary text; the demos themselves use no grey.
- Element-faint #D9D9D9: the palest grey for hairlines.
- Accent blue #36A7F6: the first square's background, the folder's brightest colour. The other squares bring their own: royal blue #5574FF, pink #FF5088, orange #FF9050.

## 5. Components

- Pop ball: a circle scaling in with overshoot and a squash at 75%.
- Peeling sheet: a layer sliding in from the bottom corner while its border-radius uncurls from a quarter-circle to square.
- Rolling box: a square rotating 90 degrees, then translating, with a small tip past level.
- Braking block: a block translating in fast, then wobbling through two small rotations to a stop.

## 6. Never

- Never run these on a loop without a pause. They are one-shot tricks; looping them flat turns a pop into a twitch.
- Never remove the overshoot. A pop that goes straight to scale 1, or a brake that stops dead at 0deg, reads as broken, not clean.
- Never mix the four background colours in one place. One colour per trick is the discipline of the set.

## 7. Use for

Micro-interactions that need one clear verb: a ball popping in, a page peeling, a box rolling, a panel braking to a stop. Pick one demo, keep its colour, and keep the overshoot. Pairs with styles/yu1dot-character-animations/DESIGN.md, which reuses the sudden-brake code as a gag, and with styles/yu1dot-repo-2026-04-18/DESIGN.md, the next day's four grey toy tricks.

## Learned

这套教了我什么：一个诀窍配一个亮色，弹出来先超调 1.2 再落回 1，物理感就有了。
