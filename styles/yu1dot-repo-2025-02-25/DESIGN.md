---
version: 1
name: yu1dot Repo 2025-02-25
slug: yu1dot-repo-2025-02-25
kind: collection
mode: light
mood: grey wipe transitions sweeping a black title into view
source: "yui. / ゆいどっと (@yu1dot), practice repo yui540/css-animations (public, MIT), folder https://github.com/yui540/css-animations/tree/main/2025-02-25"
colors:
  background: "#F5F5F5"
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

# Design System: yu1dot Repo 2025-02-25

Source: yui. / ゆいどっと (@yu1dot), one page from the practice repo yui540/css-animations (public, MIT), folder 2025-02-25. The README title is 要所で目を惹く表現を取り入れたいときに、自分がよく使う CSS アニメーション (the CSS animations I often use when I want an eye-catching touch at key moments). The repo's demos are the author's playground code, MIT licensed, and the demo pages port the real HTML/CSS from the repo files.

## 1. Visual Theme

A white square on a pale grey (#F5F5F5) page. Two grey overlays, #666 and #CCC, sweep across the square in turn, and a black title in M PLUS 1 light (36px) sits in the middle: 自分がよく使う / CSSアニメーション (the CSS animations I often use). Four transitions play in sequence, each starting 2.2s after the last, so the whole piece is one slow reveal rather than four separate tricks.

## 2. Motion Principles

- Two layers, one rhythm. Every transition is the same pair of overlays, light #CCC then dark #666, sliding in and out with the same cubic-bezier(0.87, 0.05, 0.02, 0.97). Only the shape of the wipe changes.
- The wipe is the design. Straight slide, diagonal clip-path mask, pointed arrow mask, five staggered strips: four ways to cover and uncover the same square.
- Slow and deliberate. Each wipe takes 1s in and 1s out, with the second overlay trailing the first by 0.2s. Nothing here is a loop; it is a sequence that runs once.

## 3. The Demos

### 01. CSS Animations, index.html

Title from the file: CSS Animations. One page, four transitions over one white square and one black title. The transitions, in order:

- Transition 1, slide (delay 0.2s): two full overlays slide straight across. Keyframes slideIn (translateX -101% to 0) and slideOut (0 to 101%), 1s each.
- Transition 2, diagonal mask (delay 2.4s): the same two overlays revealed by a slanted clip-path polygon, --skew-x 100%. Keyframes maskIn and maskOut, 1s each.
- Transition 3, arrow mask (delay 4.6s): the overlays wipe in as a pointed arrow, --sharpness 40%. Keyframes arrowIn and arrowOut, 1s each.
- Transition 4, five strips (delay 6.8s): the square splits into five horizontal strips, each running slideIn/slideOut at 0.8s with its own stagger (--d 0.1s, 0.3s, 0s, 0.4s, 0.2s), so the wipe ripples down the square.

## 4. Colour Palette and Roles

- Background #F5F5F5: the page the white square sits on, read from the file.
- Card #FFFFFF: the square itself.
- Element #111111: near-black, standing in for the black title bars and text.
- Element-dim #9A9A9A: the mid grey between the two overlay greys.
- Element-faint #D9D9D9: the pale grey of the light overlay, #CCC, rounded to the vault scale.
- Overlay greys #666 and #CCC are the working colours of the wipes; the title bars are pure #000.

## 5. Components

- Overlay pair: two full-bleed layers, light #CCC then dark #666, the second trailing the first by 0.2s on entry and leaving 0.2s earlier on exit.
- Title bars: white M PLUS 1 text on black chips, 36px light, the thing the wipes are revealing.
- Wipe shapes: a straight slide, a diagonal clip-path, an arrow clip-path, and five staggered strips, all driven by the same timing curve.

## 6. Never

- Never change the timing curve between wipes. The cubic-bezier(0.87, 0.05, 0.02, 0.97) is what makes the four shapes feel like one set.
- Never run the four transitions at once. They are sequenced 2.2s apart; overlapping them turns a reveal into noise.
- Never recolour the overlays. The two greys against white and black are the whole palette; a colour would make it a different piece.

## 7. Use for

Page transitions, section reveals, and title cards where a wipe should carry the eye from one thing to the next. Pick one of the four shapes, keep the two-layer stagger, and keep the 1s timing. Pairs with styles/yu1dot-repo-2026-04-22/DESIGN.md, which does the same wipe idea with shutters, curtains, paint, and thread.

## Learned

这套教了我什么：一块灰色幕布扫过去，黑标题自己就显出来了，遮罩比动画更省事。
