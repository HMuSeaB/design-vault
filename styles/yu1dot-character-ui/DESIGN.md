---
version: 1
name: yu1dot Character UI
slug: yu1dot-character-ui
kind: motion
mode: light
mood: warm brown on cream, chibi girl and a brown cat living inside the controls
source: "yui. / ゆいどっと (@yu1dot) X post 2026-11-21, https://x.com/yu1dot/status/2123969712036196696 - 'UIにキャラクターを取り入れると生きてる感じ出て好き。' (I like how putting a character into a UI makes it feel alive), 0:20 video. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#FFFFFF"
  card: "#F3F3F3"
  element: "#111111"
  character-brown: "#9E8567"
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

# Design System: yu1dot Character UI

Source: yui. / ゆいどっと (@yu1dot), 2026-11-21. One sentence, one demo: putting a character into a UI makes it feel alive. The demo is a 2 by 2 grid of controls, each with a chibi girl or a brown cat inside it, cycling through states. The video itself is not redistributed here. The brown (#9E8567) was sampled from the cat fill in the video frames; the darker brown outlines are described, not measured.

## 1. Visual Theme

White field, warm brown outlines, a chibi girl with grey-brown hair and a round brown cat. The signature "yei." sits at the top in a handwritten script, and a small mascot with "yuidot" sits at the bottom. This is the warm companion to the author's black-and-white elastic UI: same rounded cards and springs, but the character is brown and the mood is soft, not stark.

## 2. Motion Principles

- The character is the control, not a decoration. The cat is the progress knob, the stamp, and the switch. Remove the cat and the control has nothing left; that is the test.
- The character reacts to state. Loading shows the cat waiting, done shows the cat sparkling, a tap shows the cat saying something. Every state has a face.
- Small squash, one overshoot. The cat squashes when pressed and springs back, the same moderately elastic spring as the author's other posts. The character never flails.
- Speech is part of the UI. The character speaks in small bubbles: ここをタップ！ (tap here!), 読み込み中… (loading…), できた！ (done!). The words are the feedback, not an extra label.

## 3. The 6 Components

| # | Name (Japanese) | What moves |
|---|---|---|
| 01 | Moving icon (動くアイコン) | a round chibi girl avatar that bobs and tilts |
| 02 | Mouse follow (マウス追従) | a brown cat that follows the cursor |
| 03 | Progress bar (プログレスバー) | a track with a cat-face knob that slides along it |
| 04 | Stamp (スタンプ) | a round stamp with the cat, saying だら〜ん (relaxed) or だめだ〜 (no good), with small crosses when it fails |
| 05 | Character switch (キャラクター切り替え) | a window with the cat inside; tapping swaps the cat and its speech bubble |
| 06 | Half remaining (あと半分) | a tiny progress bar with a small cat at the end, showing how much is left |

## 4. Colour Palette and Roles

- Background #FFFFFF: the whole field.
- Card #F3F3F3: each control sits on a light grey rounded card.
- Element #111111: text and the girl's outlines.
- Character brown #9E8567: the cat fill, sampled from the frames. The outlines are a darker brown, not measured.
- No other colour. The brown cat and the girl's hair carry all the warmth; everything else is white and grey.

## 5. Components

- Avatar: a round face that bobs and tilts instead of sitting still. It is a control, not a profile picture.
- Follower: a small shape that follows the cursor with a spring, lagging a little behind. It never catches up instantly.
- Progress knob: the knob is a face. It slides along the track and its expression changes as it moves.
- Stamp: a round stamp that lands with a squash. Success sparkles; failure gets small crosses.
- Switch: tapping swaps the character in the window and its speech bubble. The window never moves, only the character inside it changes.
- Remaining bar: a tiny bar with a small character at the end, for "half left" moments.

## 6. Never

- Never put a character next to a control and call it character UI. The character must be the knob, the stamp, or the switch itself.
- Never let a state go faceless. Loading, done, and failed each get a face or a word.
- Never add colour outside the character. Brown, white, and grey carry the whole interface.
- Never copy the video frames as stills and call it the design. The design is the motion; open the original post to see it move.

## 7. Use for

Avatars, progress bars, loading states, stamps, and switches on web or mobile, wherever the interface should feel alive instead of mechanical. Pick one control, put the character inside it, and give every state a face or a word. Pairs with styles/yu1dot-elastic-ui/DESIGN.md for the spring, and with styles/yu1dot-character-animations/DESIGN.md for the same author's creature animations.

## Learned

这套教了我什么：角色不用大，缩进控件里当一个小动作，界面立刻就活了。
