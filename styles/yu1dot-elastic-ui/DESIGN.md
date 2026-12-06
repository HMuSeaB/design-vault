---
version: 1
name: yu1dot Elastic UI
slug: yu1dot-elastic-ui
kind: motion
mode: light
mood: white, black, moderately elastic, toy-like, cute
source: "yui. / ゆいどっと (@yu1dot) X post 2026-11-12, https://x.com/yu1dot/status/2120825584947487170 - '個人的に程良く弾力があるUIが好き。' (I personally like UI with just the right amount of elasticity), 20s video, 8 components. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#FFFFFF"
  card: "#F3F3F3"
  element: "#111111"
  element-dim: "#9A9A9A"
  element-faint: "#D9D9D9"
  signal-red: "#F17D83"
  signal-yellow: "#EFC767"
  signal-green: "#7DE3B1"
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

# Design System: yu1dot Elastic UI

Source: yui. / ゆいどっと (@yu1dot), 2026-11-12. One sentence, one video: "I personally like UI with just the right amount of elasticity." Only the motion principles and the component catalogue were extracted. The video itself is not redistributed here. The author's practice repo is https://github.com/yui540/css-animations; the author's own word for the style is a toy-like cute worldview, built with CSS animation, SVG, HTML, TypeScript, JavaScript, React, and Next.js.

Note on the name: the post is by @yu1dot. @yui540 is the author's test account, whose bio points to @yu1dot as the main account. The series signature in the video is "yuidot".

## 1. Visual Theme

A white field with light grey cards, black shapes, and large rounded corners everywhere. The signature "yui." sits at the top in a handwritten script, and a small mascot with "yuidot" sits at the bottom. The whole thing reads like a toy: soft, round, and friendly, with nothing sharp.

Where Guanmo's UI Moments are black and monochrome, this is the light companion: white background, black controls, and colour used only as a signal, never as decoration.

## 2. Motion Principles

- Moderately elastic, not bouncy. The author's phrase is 程良く弾力がある: elasticity in just the right amount. Press squashes a control, release springs it back with a small overshoot, then it settles. Never a hard jump, never a wobble that will not stop.
- Squash and stretch on press. Buttons flatten a little when pressed and spring back when released. The shape deforms while it moves, the way a real soft object would.
- Slides, not jumps. The indicator, the date pill, and the tab all slide from one position to the next on a spring, instead of teleporting.
- The control stays in place. Motion changes the shape, the fill, or the position of the control itself; it does not fly a new panel in from off screen.
- Colour is a signal only. The only colour in the whole demo is the three signal buttons: soft red, warm yellow, and mint green, each meaning a state. Everything else is black, white, and grey.

## 3. The 8 Components

| # | Name (Japanese) | What moves |
|---|---|---|
| 01 | Download / Upload (ダウン・アップロード) | two white square buttons, black down and up arrows, squash on press |
| 02 | Analog Stick (アナログスティック) | a black ball in a grey well, drags with the finger, springs back to centre |
| 03 | Indicator (インジケーター) | A / B / C, the current one a large black circle, the others small, slides between them |
| 04 | Buttons (ボタン) | black pill - and + buttons, squash vertically on press |
| 05 | Signal Buttons (信号機ボタン) | red X, yellow -, green play, rounded squares, soft colours, press to change state |
| 06 | Tabs (タブ) | a grey tab bar, the active tab slides across, + adds a tab |
| 07 | Date Picker / Current Position (現在位置) | 23日 / 24日 / 25日, a black pill sits on the current date and slides day to day |
| 08 | Radio Buttons (ラジオボタン) | ラベル with a dot that fills and slides between options |

A clickable replica of all 8 already exists as the user's space "yuidot 弾性 UI 复刻" (built 2026-11-13). Use it to feel the spring before coding a new control.

## 4. Colour Palette and Roles

- Background #FFFFFF: the whole field.
- Card #F3F3F3: each component sits on a light grey rounded card, 24px radius.
- Element #111111: the moving shape, the button, the icon. Near-black, never pure black text on white is not the issue here; the shapes are the colour.
- Dim #9A9A9A: secondary labels and inactive marks.
- Faint #D9D9D9: tracks, wells, and inactive tab areas.
- Signal red, yellow, green: soft, muted tones only, used on the three signal buttons and nowhere else.

Text is black on white or black on light grey, in Japanese or English, small and quiet under each component, so the motion stays the focus.

## 5. Components

- Button: a black pill or a white square with a black glyph. Press squashes it, release springs it back. One press, one squash, no extra effects.
- Stick: a ball in a well. Drag moves it, release springs it back to centre. The well never moves.
- Indicator: one large black circle for the current item, small circles for the rest. The large circle slides, it does not fade out and in.
- Tab: the active tab is a light pill that slides across the bar. Adding a tab slides the others along.
- Date: a black pill on the current date. Moving a day slides the pill, the numbers stay put.
- Radio: a dot that fills and slides between options. The label never moves.

## 6. Never

- Never make it too bouncy. One overshoot, then settle. If it wobbles twice, the spring is too loose.
- Never use a hard jump between states. Slide, squash, or spring, or the toy feeling is gone.
- Never add colour outside the signal buttons. Black, white, and grey carry the whole interface.
- Never copy the video frames as stills and call it the design. The design is the motion; use the clickable replica or the author's practice repo to see it move.

## 7. Use for

Buttons, toggles, sliders, tabs, date pickers, and radio controls on web or mobile, wherever the interface should feel soft and toy-like instead of sharp and corporate. Pick one component from the catalogue, open the clickable replica or https://github.com/yui540/css-animations, and apply its spring to one control only. Pairs with any colour style in this vault as a motion layer: the motion is black and white, so it sits on a Tamaken gradient or a Flexoki paper page without clashing, and it is the light-mode companion to Guanmo's black UI Moments sets.

## Learned

这套教了我什么：弹性要刚刚好，秘诀是缓动本身不超调，超调只写在关键帧的多段落点里。
