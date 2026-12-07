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

Frame-by-frame source: the 20s video was measured frame by frame (1092 frames, all times ffprobe PTS) and written up as ~/workspace/your_files/yu1dot-elastic-ui-视频逐帧细节.md with 8 keyframe contact sheets. Everything below follows that document, not the original video-only reading. Durations are measured values, not estimates.

Note on the name: the post is by @yu1dot. @yui540 is the author's test account, whose bio points to @yu1dot as the main account. The series signature in the video is "yuidot".

## 1. Visual Theme

A white field with light grey cards, black shapes, and large rounded corners everywhere. The signature "yui." sits at the top in a handwritten script, and a small mascot with "yuidot" sits at the bottom. The whole thing reads like a toy: soft, round, and friendly, with nothing sharp.

Where Guanmo's UI Moments are black and monochrome, this is the light companion: white background, black controls, and colour used only as a signal, never as decoration.

## 2. Motion Principles

- Moderately elastic, not bouncy. The author's phrase is 程良く弾力がある: elasticity in just the right amount. Press deforms a control, release springs it back with a single small overshoot, then it settles. Never a hard jump, never a second wobble — the whole video has no second wobble anywhere.
- Squash and stretch is volume-conserving. Whatever gets shorter gets wider by the same area: the date disc stretches into a capsule (area within +-2%), the plus button flips wider with its area unchanged, the stick ball never changes area.
- Deform the right part. On download/upload the white buttons never move at all; only the icon strokes deform (the tray bends into a bowl, the bar arches). On the stick the ball never squashes; only the well stretches.
- Slides and bridges, not jumps. The indicator does not teleport its big circle: it pulls a gooey liquid bridge to the arriving side, swells, dips, overshoots once, then settles, while the letter window slides one slot. The date disc stays centred and stretches into a capsule while the date strip slides under it. The tab bar slides and pops; nothing teleports.
- The control stays in place. Motion changes the shape, the fill, or the position of the control itself; it does not fly a new panel in from off screen.
- Two pages of four. The video alternates an A page (download, stick, indicator, buttons) and a B page (signal, tabs, date, radio) with a 617ms horizontal slide, the top row leading the bottom by 8-9 frames. The demo lays all eight out in one view so each can be inspected.
- Colour is a signal only. The only colour in the whole demo is the three signal buttons: soft red, warm yellow, and mint green, each meaning a state. Everything else is black, white, and grey.

## 3. The 8 Components

| # | Name (Japanese) | What moves |
|---|---|---|
| 01 | Download / Upload (ダウン・アップロード) | two white square buttons that never deform; the tray bends into a deep bowl, the bar arches like a rainbow; 717ms press cycle |
| 02 | Analog Stick (アナログスティック) | a black ball in a grey well; the ball stays a perfect circle and travels +-50px while the well stretches 46-56px toward the drag; 3167ms circuit |
| 03 | Indicator (インジケーター) | E / A / B / C, three visible at once, window slides; the big circle bridges gooey to the arriving side, swells, dips, overshoots once; 883ms switch |
| 04 | Buttons (ボタン) | black superellipse - and + buttons with a darker base slab, no number between them; horizontal squash; minus squashes continuously, plus flips width 184 to 290px in one frame; 2050ms cycle |
| 05 | Signal Buttons (信号機ボタン) | red X, yellow -, green diagonal double-triangle; circle to Squircle, fixed order yellow-green-red; yellow square 200x198, green tall-thin 136x204, red 184x204; 1100-1470ms per round |
| 06 | Tabs (タブ) | a real browser tab bar over a content panel; the active tab is always the rightmost; close slides the active block left over the stationary left tab (417ms / 317ms); add pops the new tab up from behind the panel line (scale 0 to 1.09 to 0.985 to 1, ~220ms) |
| 07 | Date Picker / Current Position (現在位置) | 23日 / 24日 / 25日, one big black circle with a white number, no track; on a slide the circle stretches into a capsule covering both dates; 25 to 24 is 467ms, 24 to 23 is 250ms |
| 08 | Radio Buttons (ラジオボタン) | ラベル; the white hole fills to a solid disc first (567ms), then the switch (750ms): the new ring grows with an overshoot, the old disc collapses to a thin grey ring, a light-grey pill slides behind the new selection |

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

- Download / Upload: two white square buttons with thick round-headed SVG icons. The buttons never deform; the download tray bends into a deep bowl and the upload bar arches like a rainbow, both on a 717ms press cycle.
- Stick: a ball in a well. Drag moves it, release springs it back to centre. The ball is always a perfect circle; the well stretches toward the drag direction and rebounds with it.
- Indicator: four black circles with white letters (E, A, B, C), three visible at once. The big circle does not slide across: it pulls a gooey bridge to the arriving side, swells, dips, overshoots once, then settles, while the letter window slides one slot.
- Button: two black superellipse buttons with a darker base slab and no number between them. Press squashes them sideways (wider and shorter), never vertically; the minus squashes continuously while the plus flips its width in a single frame. One press, one squash, no extra effects.
- Tab: a real browser tab bar over a content panel, the active tab always the rightmost. Closing slides the active block left over the stationary left tab; adding pops a new tab up from behind the panel line with a scale bounce.
- Date: one big black circle with a white number, no track. Moving a day slides the date strip while the circle stays centred and stretches into a capsule covering both dates, then settles with a small wobble.
- Radio: a dot that fills the white hole to a solid disc first, then the switch: the new ring grows with an overshoot, the old disc collapses to a thin grey ring, and a light-grey pill slides behind the new selection. The label never moves.

## 6. Never

- Never make it too bouncy. One overshoot, then settle. If it wobbles twice, the spring is too loose.
- Never use a hard jump between states. Slide, squash, bridge, or spring, or the toy feeling is gone.
- Never add colour outside the signal buttons. Black, white, and grey carry the whole interface.
- Never deform the white download/upload buttons. Only the icon strokes bend.
- Never squash the stick ball. It stays a perfect circle; the well does the stretching.
- Never draw the green signal as a play triangle. It is a diagonal double-triangle.
- Never put a number between the minus and plus buttons, and never squash them vertically.
- Never slide the indicator's big circle across. It bridges, swells, dips, and overshoots.
- Never animate width. Tabs grow by scale from the bottom-left origin, the strip slides by translateX, the date capsule scales.
- Never let the Tabs pop animation's forwards fill linger: remove the is-new class when it ends, or it blocks later translateX transitions.
- Never copy the video frames as stills and call it the design. The design is the motion; use the clickable replica or the author's practice repo to see it move.

## 7. Use for

Buttons, toggles, sliders, tabs, date pickers, and radio controls on web or mobile, wherever the interface should feel soft and toy-like instead of sharp and corporate. Pick one component from the catalogue, open the clickable replica or https://github.com/yui540/css-animations, and apply its spring to one control only. Pairs with any colour style in this vault as a motion layer: the motion is black and white, so it sits on a Tamaken gradient or a Flexoki paper page without clashing, and it is the light-mode companion to Guanmo's black UI Moments sets.

## Learned

这套教了我什么：弹性要刚刚好，秘诀是缓动本身不超调，超调只写在关键帧的多段落点里。
