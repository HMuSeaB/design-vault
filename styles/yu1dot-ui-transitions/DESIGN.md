---
version: 1
name: yu1dot UI Transitions
slug: yu1dot-ui-transitions
kind: motion
mode: light
mood: blue monochrome, one icon morphing into another, smooth and satisfying
source: "yui. / ゆいどっと (@yu1dot) X post 2026-11-18, https://x.com/yu1dot/status/2122910386404073726 - 'UIが気持ちよく変化するのを見るの好き。' (I like watching UI change pleasantly), 0:17 video. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#FFFFFF"
  card: "#F3F3F3"
  element: "#111111"
  accent-blue: "#2E4EEF"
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

# Design System: yu1dot UI Transitions

Source: yui. / ゆいどっと (@yu1dot), 2026-11-18. One sentence, one demo: watching a UI change pleasantly. The video cycles through four groups of four controls, and each control morphs from one state into another instead of swapping. The video itself is not redistributed here. The blue (#2E4EEF) was sampled from the filled controls in the video frames.

## 1. Visual Theme

White field, blue monochrome controls, large rounded cards. The signature "yei." sits at the top in a handwritten script, and a small mascot with "yuidot" sits at the bottom. Blue is the only colour in the whole demo; everything else is white. The blue is bright and flat, not a gradient.

## 2. Motion Principles

- Morph, do not swap. A control changes shape into its next state: a single bar becomes three bars, a dot becomes an X, a rectangle splits into two. The old state and the new state are the same shape, mid-change.
- One change at a time. Each card shows one control changing. The four cards in a group change in turn, so the eye can follow each morph.
- Smooth and satisfying, not bouncy. These transitions slide and stretch; they do not squash hard or overshoot much. The pleasure is in the smoothness.
- Colour is the state. Blue means filled, active, or on; white with a blue outline means empty, inactive, or off. The morph and the colour change together.

## 3. The 16 Transitions

Four groups, four controls each:

Group 1: counter, toggle, PC and phone, layout.
| # | Name (Japanese) | What changes |
|---|---|---|
| 01 | Counter (カウンター) | a blue pill, − 1 +, the number steps up and down |
| 02 | Toggle switch (トグルスイッチ) | a pill switch slides from off to on |
| 03 | PC and phone (PC・スマホ) | two device outlines tilt and swap places |
| 04 | Layout (レイアウト) | one blue block splits into bars, then columns, then a grid |

Group 2: command, menu button, message, indicator.
| # | Name (Japanese) | What changes |
|---|---|---|
| 05 | Command (command) | the ⌘ symbol morphs: square, hash, loop |
| 06 | Menu button (メニューボタン) | one dot becomes an X, then three dots |
| 07 | Message (メッセージ) | a blue bubble types LOAD… letter by letter |
| 08 | Indicator (インジケーター) | dots bounce in turn on a grey pill |

Group 3 repeats the command, menu, message, and indicator morphs; group 4 repeats the counter, toggle, PC and phone, and layout morphs. The repetition is the point: the same four transitions, watched again, are still satisfying.

## 4. Colour Palette and Roles

- Background #FFFFFF: the whole field.
- Card #F3F3F3: each control sits on a light grey rounded card.
- Element #111111: labels and the handwritten signature.
- Accent blue #2E4EEF: every control, filled or outlined, sampled from the frames. Blue filled means on, blue outline on white means off.
- No other colour. One blue carries the whole demo.

## 5. Components

- Counter: a blue pill with −, a number, and +. The number steps; the pill never moves.
- Toggle: a pill switch. The knob slides; the track fills blue as it moves.
- Device pair: two outlined devices that tilt and swap. The tilt is small, a few degrees.
- Layout: one blue block that splits into bars, columns, or a grid. The split is a smooth stretch, not a cut.
- Command: one symbol that morphs into another symbol. The shape changes; the card never moves.
- Menu button: a dot that becomes an X, then three dots. One shape, three states.
- Message: a blue bubble that types its text letter by letter, LOAD… with the ellipsis.
- Indicator: three dots on a grey pill that bounce in turn, one after another.

## 6. Never

- Never swap two icons with a fade. Morph one shape into the other, or the pleasure is gone.
- Never change two cards at once. One morph at a time, so the eye can follow it.
- Never add a second colour. One blue, white, and grey carry the whole demo.
- Never copy the video frames as stills and call it the design. The design is the motion; open the original post to see it move.

## 7. Use for

Counters, toggles, layout switchers, menu buttons, typing indicators, and loading dots on web or mobile, wherever a state change should feel smooth instead of abrupt. Pick one control and morph it; do not morph a whole screen at once. Pairs with styles/yu1dot-elastic-ui/DESIGN.md for the spring, and with styles/yu1dot-press-mechanisms/DESIGN.md, which covers the same controls from the press side.

## Learned

这套教了我什么：图标不用换，蓝色的那个直接变形，变化本身就是过渡。
