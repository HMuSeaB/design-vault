---
version: 1
name: yu1dot UI Transitions
slug: yu1dot-ui-transitions
kind: motion
mode: light
mood: blue monochrome, two groups of four morphing controls, smooth and satisfying
source: "yui. / ゆいどっと (@yu1dot) X post 2026-11-18, https://x.com/yu1dot/status/2122910386404073726 - 'UIが気持ちよく変化するのを見るの好き。' (I like watching UI change pleasantly), 0:17 video. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#FFFFFF"
  card: "#FFFFFF"
  element: "#111111"
  accent-blue: "#2E4CE2"
  toggle-pale: "#C2CDF7"
  indicator-pill: "#D0D8F8"
  menu-pale-slash: "#5C75EE"
  menu-right-dot: "#637CEA"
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

Source: yui. / ゆいどっと (@yu1dot), 2026-11-18. One sentence, one demo: watching a UI change pleasantly. The video cycles through two groups of four controls, and each control morphs from one state into another instead of swapping. Between groups the whole 2x2 grid slides left out and the next group slides in from the right. The video itself is not redistributed here. The main blue (#2E4CE2) was sampled from the filled controls in the video frames; the other blues are measured too, not guessed.

## 1. Visual Theme

White field, blue monochrome controls, white cards with a thick blue outline (about 24px on the 1792px video canvas, corner radius about 80-100px). Each card's outline has one fixed gap at a different spot per card; the gap never moves, it is not an animated dash. Each card has one small blue label line under it. The signature "yei." sits at the top in a handwritten script, and a small mascot with "yuidot" sits at the bottom; both are static through every group swap.

## 2. Motion Principles

- Morph, do not swap. A control changes shape into its next state: a single bar becomes three bars, a dot becomes an X, a rectangle splits into two. The old state and the new state are the same shape, mid-change. The menu glyph is the proof: all four of its transitions are continuous morphs, none is a hard cut.
- Staggered, not one at a time. Within a group the four controls start about 300ms apart, but their changes overlap in time; during a group swap all four cards slide together.
- Smooth and satisfying, not bouncy. These transitions slide and stretch; they do not squash hard or overshoot much. The pleasure is in the smoothness.
- Colour is the state. Blue means filled, active, or on; white with a blue outline means empty, inactive, or off. The morph and the colour change together.
- The group swap is a slide. The whole 2x2 grid slides left out over about 700ms while the next group slides in from the right; the top "yei." and bottom mascot do not move.

## 3. The 8 Transitions

Two groups, four controls each. Each group appears twice in the video; the demo loops A, B, A, B from a settled A state.

Group A: counter, toggle, PC and phone, layout.
| # | Name (Japanese) | What changes |
|---|---|---|
| 01 | Counter (カウンター) | a blue pill, − 2 +, the digit shatters from 2 to 1 in 34ms, the pill wobbles, then collapses to a circle with only + and re-expands |
| 02 | Toggle switch (トグルスイッチ) | one card, two controls: a pill switch (off to on in 367ms through a hollow-ring middle state) and a slider whose left track segment changes colour in sync |
| 03 | PC and phone (PC・スマホ) | two device outlines that never swap places: the left one rotates about 90 degrees and flips aspect, the right one flips aspect through a square intermediate in about 100ms |
| 04 | Layout (レイアウト) | one blue block in four states only: 3 blocks, 2 columns, whole block, 3 horizontal bars; opening a seam is slow and staged, closing it is fast |

Group B: command, menu button, message, indicator.
| # | Name (Japanese) | What changes |
|---|---|---|
| 05 | Command (command) | a blue outline square with four loops growing from its edges in sequence, clockwise from top-left, about 150ms each, then shrinking away in reverse order; the square itself wobbles slowly within about 10 degrees |
| 06 | Menu button (メニューボタン) | one glyph morphing through four states: X, dot, three dots, dot, X; the three dots are not identical (pale small, dark medium, mid medium) and the two X slashes are different blues |
| 07 | Message (メッセージ) | a blue bubble with a centre-bottom tail; "LOAD" plus three separate white squares (never the "…" character); letters delete right to left in 233ms, then type back stroke by stroke |
| 08 | Indicator (インジケーター) | a pale blue pill that breathes wider with 3 dots and narrower with 2; dots drop in from above the top edge at the left and jump out upward at the right, a queue, about a 1.9s cycle |

## 4. Colour Palette and Roles

- Background #FFFFFF: the whole field.
- Card #FFFFFF: each control sits on a white card with a thick #2E4CE2 outline, not a grey fill.
- Element #111111: labels and the handwritten signature.
- Accent blue #2E4CE2: every control, filled or outlined, sampled from the frames. Blue filled means on, blue outline on white means off.
- Toggle pale #C2CDF7: the off-state fill of the toggle track.
- Indicator pill #D0D8F8: the pale pill the indicator dots sit in.
- Menu pale slash about #5C75EE (approximate): the lighter of the two X slashes.
- Menu right dot about #637CEA (approximate): the mid-blue dot in the three-dot state.
- Menu left dot: pale blue, paler than the right dot; its exact value was never sampled.
- A blue monochrome system, not one blue: at least five distinct blues carry the whole demo, plus white.

## 5. Components

- Counter: a blue pill with −, a number, and +. Only 1 and 2 ever appear. The 2 shatters into fragments over 2 frames (34ms) and the 1 appears; the pill wobbles around the change; later the pill collapses to a circle with only + in 134ms and re-expands in 134ms, the "−" reappearing before the "1".
- Toggle: one card, two controls. Left: a pill switch. Off to on in 367ms in three phases: the pale fill drains to a hollow blue ring (about 100ms), the white knob slides left to right inside the ring, invisible mid-travel on white (about 134ms), then blue sweeps in from the left (about 133ms). On to off is the reverse in 333ms, the pale fill sweeping back in from the right. Right: a slider with a fixed white knob; the track segment left of the knob changes colour in sync with the switch.
- Device pair: two outlined devices that never swap places. Left: a monitor tilts about 15 degrees, then 45-60 degrees while its aspect flips and the stand bar slides into the body, swings to about -30 degrees as a phone, then settles upright; 433ms out, 267ms back. Right: no rotation, just an aspect flip through a square intermediate in about 100ms, the stand bar sliding from below the body to inside the top edge.
- Layout: one blue block, four states, no grid state anywhere. 3 blocks to 2 columns in 167ms (the horizontal seam closes), 2 columns to whole in 117ms (the vertical seam closes), whole to 3 bars in 334ms (two horizontal seams open top-down in sequence, then the bar ends round to full pills), 3 bars to whole in 84ms (fast merge), whole to 2 columns in 134ms. Opening is staged and slow, closing is fast; the two are not symmetric.
- Command: a blue outline rounded square. Four loops grow from its edges in sequence, clockwise from top-left, each about 150ms and about 200ms apart with overlap: each loop starts as a small pale circle at the corner and grows while deepening to the square's blue. Hold 600ms as a full command symbol, then the loops shrink in reverse order to corner dots and vanish, 750ms total. The square slowly wobbles and rotates within about 10 degrees the whole time.
- Menu button: shape elements on white, no blue disc, no text. X is two round-ended slashes crossing, one #2E4CE2 and one about #5C75EE. The dot is one #2E4CE2 dot. The three dots are left pale small, middle #2E4CE2 medium, right about #637CEA medium. Four morphs: X to dot in about 33ms (slashes shrink to the centre), dot to three dots in 234ms (the dot splits into three overlapping circles that slide apart), three dots to dot in 133ms (side dots grow together, middle dot shrinks), dot to X in 134ms (the dot stretches along both diagonals into two slashes).
- Message: a blue rounded bubble with a small tail at the centre bottom. Inside, white "LOAD" plus three separate white squares, never the "…" character and never round dots. Deleting runs right to left in 233ms, each letter shrinking and dropping in about 50-70ms while the bubble narrows in sync, symmetric around the centre, tail fixed. The squares-only bubble holds 733ms. Typing is stroke-drawn, about 70-100ms per letter with about 350-430ms between letter starts: L draws vertical then base, O draws an arc then closes, A draws a triangle then a bar; D was cut off by a group swap in the first run and is only approximately timed.
- Indicator: a pale #D0D8F8 pill with 2 or 3 deep blue dots. The pill breathes with the dot count: narrow at 2 dots, wide at 3. Dots never bounce in place and never move horizontally: a dot drops in from above the top edge at the left over 150ms, the pill widens in sync; later the right dot jumps out upward over 150ms and the pill narrows. One cycle is about 1.9s: 2-dot hold about 0.9s, 3-dot hold about 0.65s, drop-in and jump-out about 0.15s each.

## 6. Never

- Never swap two icons with a fade or a text swap. Morph one shape into the other, or the pleasure is gone. The menu's hard-cut text swap is the exact failure this style corrects.
- Never use one flat blue for everything. The video is a blue monochrome system: toggle pale, indicator pill, and the two menu blues are all distinct, measured values.
- Never add a grid layout state, a hash state, or a single-loop state. The layout has four states and the command has two; the video never shows the others.
- Never use the "…" character or round dots for the message. It is three separate white squares, and the letters are stroke-drawn, not faded in.
- Never let the devices swap places, and never tilt them only a few degrees. The left device rotates about 90 degrees; the right one flips aspect through a square.
- Never copy the video frames as stills and call it the design. The design is the motion; open the original post to see it move.

## 7. Use for

Counters, toggles, layout switchers, menu buttons, typing indicators, and loading dots on web or mobile, wherever a state change should feel smooth instead of abrupt. Pick one control and morph it; do not morph a whole screen at once. The two-group loop is the demo's own structure: show one group, slide left to the other, slide left again to repeat. Pairs with styles/yu1dot-elastic-ui/DESIGN.md for the spring, and with styles/yu1dot-press-mechanisms/DESIGN.md, which covers the same controls from the press side.

## 8. Notes and approximations

- Counter 2 to 1 shatter: only two intermediate frames exist, so mask wipe versus glyph interpolation cannot be told apart; the rebuild fades the digit through three small fragments.
- Menu left dot: pale blue, paler than the right dot; no exact value was sampled, so the demo uses an eyeballed pale blue.
- Command square wobble: about 10 degrees either way, but the angle curve was never measured frame by frame; the rebuild uses a slow symmetric sway.
- Card outline gaps: confirmed static, but whether they are design whitespace or an SVG dash is unconfirmed; the rebuild draws each gap as a fixed white segment over the border.
- Second-run millisecond frame numbers, and the slide detail of group swaps 2 to 4, were checked by 5fps sampling plus difference windows only, not densely sampled; the rebuild reuses the first run's timings.
- The video starts mid-cycle, so the first layout change has no observable start; the demo instead starts from a settled A state (3-block layout, counter "− 2 +", toggle off, 2 monitors).
- Letter D's typing was cut off by a group swap in the first run and not densely sampled in the second; its timing in the rebuild is extrapolated from the L, O, A intervals.
- The counter "1" has a small bottom bar, a serif-style foot; the exact font name is unconfirmed.
- Indicator drop-in: one mid-transition frame suggests the two settled dots may shift right by about half a slot as the new dot lands, but the frames do not settle it; the rebuild follows the document's stated queue model with no horizontal dot movement.
- Toggle drain direction and the slider knob's edge treatment are not resolved by the frames; the rebuild drains the blue fill toward the left and gives the fixed slider knob a faint pale outline so it reads on white.

## Learned

这套教了我什么：图标不用换，蓝色的那个直接变形，变化本身就是过渡。
