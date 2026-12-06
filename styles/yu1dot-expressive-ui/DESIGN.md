---
version: 1
name: yu1dot Expressive UI
slug: yu1dot-expressive-ui
kind: motion
mode: light
mood: black and white icons, one pink heart, feelings shown as motion
source: "yui. / ゆいどっと (@yu1dot) X post 2026-11-16, https://x.com/yu1dot/status/2122280864654692580 - '感情表現が豊かなUIが好き。' (I like UI with rich emotional expression), 0:17 video. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#FFFFFF"
  card: "#F3F3F3"
  element: "#111111"
  element-dim: "#9A9A9A"
  element-faint: "#D9D9D9"
  heart-pink: "#F5467D"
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

# Design System: yu1dot Expressive UI

Source: yui. / ゆいどっと (@yu1dot), 2026-11-16. One sentence, one demo: UI with rich emotional expression. The video cycles through groups of four small icons, and each icon shows a feeling by the way it moves: a heart fills with love, a trash can lifts its lid, dots bounce while waiting. The video itself is not redistributed here. The pink (#F5467D) was sampled from the filled heart in the video frames. The Like icon's real code is the author's own いいねアニメーション2 in https://github.com/yui540/css-animations (2026-06-07/tips-2.html, MIT): same heart outline filling pink with small pink hearts floating up; the demo page uses that code. The June original's pink is #FE587A.

## 1. Visual Theme

White field, light grey cards, black icons. The signature "yei." sits at the top in a handwritten script, and a small mascot with "yuidot" sits at the bottom. The only colour in the whole demo is the pink heart; everything else is black, white, and grey. The feeling comes from the motion, not from colour.

## 2. Motion Principles

- Feelings are motions, not colours. Love is a heart filling and small hearts floating up. Waiting is dots bouncing. Deleting is a lid lifting. Each feeling has one motion.
- One small overshoot. Every icon moves with the author's usual spring: squash, spring back, settle. The overshoot is what makes it feel alive instead of mechanical.
- The icon stays in its card. It changes shape, fills, or bounces where it is; it does not fly across the screen.
- Pink is for love only. The heart is the only pink thing. If everything were pink, the heart would mean nothing.

## 3. The 6 Icons

| # | Name (Japanese) | What moves |
|---|---|---|
| 01 | Like (いいね) | a heart outline fills pink, small pink hearts float up around it |
| 02 | Number switch (番号切り替え) | a Z flips into an O, and back, like a counter rolling over |
| 03 | Trash can (ゴミ箱) | the lid lifts and tilts, the can stays put |
| 04 | Loading (読み込み中) | three dots bounce in turn, and a small seesaw tips back and forth |
| 05 | Picture in picture (PIP) | a small rectangle slides out of a large one and back |
| 06 | Expand and shrink (拡大・縮小) | two arrows point out, then point in |

## 4. Colour Palette and Roles

- Background #FFFFFF: the whole field.
- Card #F3F3F3: each icon sits on a light grey rounded card.
- Element #111111: the icons and the labels.
- Dim #9A9A9A: secondary marks.
- Faint #D9D9D9: tracks and inactive areas.
- Heart pink #F5467D: the filled heart and its small floating hearts, sampled from the frames. Nothing else is pink.

## 5. Components

- Like: a heart outline. On press it fills pink and small hearts float up. The float is slow and soft.
- Number switch: a letter that flips into another letter. The flip is a small rotation, not a spin.
- Trash can: a can with a lid. The lid lifts and tilts when something is deleted; the can never moves.
- Loading: three dots that bounce one after another, plus a small seesaw that tips. Waiting looks busy, not stuck.
- Picture in picture: a small rectangle that slides out of the corner of a large one. It slides, it does not pop.
- Expand and shrink: two arrows that point out to expand and in to shrink. The arrows move; the card stays put.

## 6. Never

- Never show a feeling with colour alone. The motion carries the feeling; the pink only marks the heart.
- Never make the overshoot big. One small spring, then settle. A wobble kills the feeling.
- Never add colour outside the heart. Black, white, and grey carry everything else.
- Never copy the video frames as stills and call it the design. The design is the motion; open the original post to see it move.

## 7. Use for

Like buttons, delete actions, loading states, picture-in-picture, and expand controls on web or mobile, wherever an icon should show a feeling instead of just a state. Pick one icon, give it one motion, and keep the pink for love only. Pairs with styles/yu1dot-like-button/DESIGN.md, which is the same heart idea as a full poster, and with styles/yu1dot-ui-transitions/DESIGN.md, which covers the same icons from the morph side.

## Learned

这套教了我什么：情绪不用画出来，爱心涨满、垃圾桶开盖、圆点等得不耐烦，动作本身就是表情。
