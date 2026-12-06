---
version: 1
name: yu1dot Repo 2026-05-02
slug: yu1dot-repo-2026-05-02
kind: collection
mode: light
mood: grey icons that expand, dive, download and spin
source: "yui. / ゆいどっと (@yu1dot), practice repo yui540/css-animations (public, MIT), folder https://github.com/yui540/css-animations/tree/main/2026-05-02"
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

# Design System: yu1dot Repo 2026-05-02

Source: yui. / ゆいどっと (@yu1dot), four demos from the practice repo yui540/css-animations (public, MIT), folder 2026-05-02. Each demo is a 320px white square on a pale grey (#E0E0E0) page, and each animates a plain grey icon: arrows, a ball and a bar, a download and a chart, a spinning box. The repo's demos are the author's playground code, MIT licensed, and the demo pages port the real HTML/CSS from the repo files.

## 1. Visual Theme

Icons doing their own verb. Two arrows, one growing and one shrinking; a ball diving under a bar that lifts to let it through; a download arrow dipping while a bar chart breathes; a box spinning with a smaller box orbiting it. Grey #888 to #F1F1F1 on white, scaled up 1.3 to 2 times inside the square so the icon fills the frame.

## 2. Motion Principles

- The icon is the animation. There is no character and no text; the arrow growing, the ball diving, and the chart breathing are the content.
- Height and width are the levers. The arrows animate height, the chart animates height, the ball squashes its width and height: most of this folder is one dimension changing, not a transform moving.
- Open the way, then pass through. The bar rotates 58deg to open a gap before the ball moves; the gap closes behind it. The obstacle moves first, the traveller second.

## 3. The Demos

### 01. 拡大・縮小, tips-1.html

Expand and shrink. Two arrows side by side: one stretches taller, the other squeezes shorter. Keyframes: arrow-up (height 100% to 140% at 50%, 90% at 75%, back to 100%), arrow-down (height 40% to 55% at 50%, 38% at 75%, back to 40%). The pair shows both directions of the same idea at once. Greys #888, #E0E0E0, #F1F1F1 on white.

### 02. 潜る, tips-2.html

Diving under. A ball dives under a bar: the bar tips open, the ball slides through squashed flat, and the bar tips back. Keyframes: bar-rotate-1 (0 to 58deg) and bar-rotate-2 (58deg back through -8deg and 4deg to 0), bar-rotate-3 (0 to -58deg) and bar-rotate-4 (the mirror return), ball-move (translate 50%, -50% to -150%, -50%), ball-squash (width 100% to 120% and height 45% at 50%, 90% by 120% at 75%, back to 100%). Greys #888, #AAA, #E0E0E0 on white.

### 03. ダウンロード・棒グラフ, tips-3.html

Download and bar chart. A download arrow dips while its base bar widens, beside a three-line bar chart that grows and shrinks. Keyframes: download-arrow (translateY 0 to 51% at 50%, back to 0), download-bottom (width 100% to 130% at 50%), chart-up (height 40% to 110% at 60%, to 100%), chart-down (height 100% to 30% at 60%, to 40%). Two icons, one rhythm: the arrow dips as the chart rises. Greys #888, #E0E0E0, #F1F1F1 on white.

### 04. 回転, tips-4.html

Rotation. A box spins a full turn while a smaller box orbits it, both turning at their own pace. Keyframes: spin (rotate 0 to 360deg), small-spin (rotate 0 to 360deg, 80% done by 80% of the loop). The box is #E0E0E0 on white, the orbit carrying the large and small boxes around it. Greys #AAA, #CCC, #E0E0E0 on white.

## 4. Colour Palette and Roles

- Background #FFFFFF: the page each square sits on.
- Card #FFFFFF: the square ground.
- Element #111111: near-black, standing in for the darkest icon grey #888 at full strength.
- Element-dim #9A9A9A: the working grey of the icons, close to #AAA.
- Element-faint #D9D9D9: the pale page grey #E0E0E0, rounded to the vault scale.
- No accent: the whole folder is grey on white, and that is the look.

## 5. Components

- Expanding and shrinking arrows: two arrows animating height in opposite directions, one overshooting to 140%, the other dipping to 38%.
- Diving ball: a ball sliding through a gap while a bar rotates open 58deg, the ball squashing to 120% by 45% mid-passage.
- Download and chart: an arrow dipping 51% with a widening base bar, beside chart lines growing to 110% and shrinking to 30%.
- Spinning box: a box rotating a full turn with a smaller box orbiting it at a different pace.

## 6. Never

- Never move the ball before the bar opens. The 58deg tip has to come first, or the ball clips through a closed bar.
- Never animate the chart by transform. The chart lines grow by height, 40% to 110% to 100%; scaling them would stretch the line caps.
- Never spin both boxes at the same speed. The small spin finishing at 80% of the loop is what makes the orbit feel separate from the box.

## 7. Use for

Icon animations in real UI: an expand control, a dive-under transition, a download in progress, a chart updating, a spinner with an orbit. Pick one demo and keep its lever: height for the arrows and chart, rotation for the bar and the spin. Pairs with styles/yu1dot-repo-2026-04-29/DESIGN.md, the earlier grey icon set, and with styles/yu1dot-repo-2026-05-14/DESIGN.md, which keeps the grey mood for everyday objects.

## Learned

这套教了我什么：图标动效不用换图标，放大、潜水、下载、旋转，同一个灰色图标换个动作就是新意思。
