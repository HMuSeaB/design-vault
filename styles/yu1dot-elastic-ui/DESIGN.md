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

> **生产落地规约（一页速查）**：欲将本动效体系套用到实际业务界面，请直接查阅 [MOTION-SPEC.md](./MOTION-SPEC.md)（含 3 条硬原则、8 组件实测参数与依赖对照、能用/不能用红线及可直接复制的 CSS 模板）。

Note on the name: the post is by @yu1dot. @yui540 is the author's test account, whose bio points to @yu1dot as the main account. The series signature in the video is "yuidot".

## 1. Visual Theme

A white field with light grey cards, black shapes, and large rounded corners everywhere. The signature "yui." sits at the top in a handwritten script, and a small mascot with "yuidot" sits at the bottom. The whole thing reads like a toy: soft, round, and friendly, with nothing sharp.

Where Guanmo's UI Moments are black and monochrome, this is the light companion: white background, black controls, and colour used only as a signal, never as decoration.

## 2. Motion Principles

- Moderately elastic, not bouncy. The author's phrase is 程良く弾力がある: elasticity in just the right amount. Deformation is volume-preserving (area stays within ~±2%), settles with at most one clean overshoot, and never wobbles twice.
- Volume-preserving squash and stretch. On Download/Upload, the white buttons stay completely rigid while only the black SVG icon strokes bend and bounce vertically; on Buttons (`-` / `+`), pressing squashes horizontally (wider and shorter) with `-` compressing smoothly and `+` snapping wide in one frame; on Analog Stick, the black ball stays circular while the grey well stretches like jelly along the drag vector and springs back with it.
- Slides and morphs, not jumps. Indicator connects `E / A / B / C` across a sliding 3-slot window with a liquid gooey bridge, Date Picker translates the date strip while stretching the black circle into a capsule spanning both dates, Tabs slide left on close and grow right on add, and Signal Buttons swell from circles into squircles (square yellow, taller red, slim tall green) with one slight undershoot on return.
- The control stays in place. Motion changes the shape, the fill, or the position inside the card itself; the card grid flips between Page A (01–04) and Page B (05–08) with the top row leading the bottom row by ~150ms.
- Colour is a signal only. The only colour in the whole demo is the three signal buttons: soft red, warm yellow, and mint green, each meaning a state. Everything else is black, white, and grey.

## 3. The 8 Components

| # | Name (Japanese) | What moves |
|---|---|---|
| 01 | Download / Upload (ダウン・アップロード) | two rigid white rounded buttons; black thick-stroke SVG down/up icons deform vertically (tray bottom bulges down, upload bar arches up) and settle with one overshoot |
| 02 | Analog Stick (アナログスティック) | a black circular ball inside a light grey well; dragging stretches the grey well like jelly along the drag vector while the ball stays round, both spring back together |
| 03 | Indicator (インジケーター) | 4-item sliding window (`E / A / B / C`, 3 visible) of black circles with white letters inside; switching pulls a liquid gooey bridge to the target circle, dips, and overshoots once |
| 04 | Buttons (ボタン) | two standalone black super-ellipse buttons (`-` / `+`) with a dark 3D bottom slab and no counter number between them; horizontal squash (`-` smooth, `+` single-frame width snap) |
| 05 | Signal Buttons (信号機ボタン) | soft red `✕`, warm yellow `−`, mint green diagonal dual-triangle fullscreen icon; each swells in turn from a circle into a squircle (square yellow, taller red, slim tall green) and undershoots slightly back to a circle |
| 06 | Tabs (タブ) | a real browser tab strip over a grey content panel, active tab always rightmost; closing the left tab leaves it stationary while the active tab and `+` slide left over it (417/317ms); `+` pops a new tab up from the panel line with left-bottom scale (`0 → 1.09 → 0.985 → 1`, 220ms) while `+` jumps right |
| 07 | Date Picker / Current Position (現在位置) | bare `23日 / 24日 / 25日` layout with no grey pill track; bold number + smaller bottom-aligned `日`, a standalone black circle sits on the active date and stretches into a capsule during transitions |
| 08 | Radio Buttons (ラジオボタン) | two-step transition: the active ring's white hole fills into a solid black disc first, then collapses to a thin grey ring while the new ring pops in with a radial overshoot and a passing highlight pill |

A frame-by-frame reference breakdown is stored locally during rebuilds; keep the single-overshoot volume-preserving feel when applying any control.

## 4. Colour Palette and Roles

- Background #FFFFFF: the whole field.
- Card #F3F3F3: each component sits on a light grey rounded card, 24px radius.
- Element #111111: the moving shape, the button, the icon. Near-black, never pure black text on white is not the issue here; the shapes are the colour.
- Dim #9A9A9A: secondary labels and inactive marks.
- Faint #D9D9D9: tracks, wells, and inactive tab areas.
- Signal red, yellow, green: soft, muted tones only, used on the three signal buttons and nowhere else.

Text is black on white or black on light grey, in Japanese or English, small and quiet under each component, so the motion stays the focus.

## 5. Components

- Download / Upload: two rigid white rounded buttons (`border-radius: 24px`); only the black rounded-cap SVG icon strokes deform vertically on press (tray bottom bulges down; upload bar arches up) and rebound with one overshoot.
- Stick: a black circular ball inside a light grey well. Drag moves the ball while stretching the grey well asymmetrically in the drag direction; release springs both back to centre together.
- Indicator: a 3-circle sliding window over `E / A / B / C` with white letters inside the black circles. Switching pulls a liquid gooey bridge from the large circle to the target small circle before settling.
- Buttons: two standalone black super-ellipse controls (`-` and `+`) with a dark bottom slab and no number between them. They squash horizontally (wider and shorter): `-` compresses smoothly, `+` flips width in one frame while keeping area constant.
- Signal Buttons: red `✕`, yellow `−`, and mint green diagonal dual-triangle fullscreen button; active state morphs from a circle into a squircle (`yellow` ~square, `red` slightly tall, `green` narrow & tall) and undershoots briefly on return.
- Tab: real browser tabs over a grey content pane (`active` always rightmost). Closing a left tab keeps it stationary while the active tab and `+` slide left to cover it (417/317ms); clicking `+` pops a new tab up from behind the pane line via left-bottom origin scaling (`0 → 1.09 → 0.985 → 1`, 220ms) as `+` jumps right.
- Date: standalone bold digits with smaller `日` and no grey track; the active black circle stays centered while the date strip slides and the circle stretches horizontally into a capsule covering both transitioning dates.
- Radio: two-step switch — the current white-center ring fills into a solid black disc, then collapses to a thin grey ring as the target ring expands with a single radial overshoot and a passing light-grey highlight pill.

## 6. Never

- Never make it too bouncy. One overshoot, then settle. If it wobbles twice, the spring is too loose.
- Never use a hard jump between states. Slide, squash, or spring, or the toy feeling is gone.
- Never add colour outside the signal buttons. Black, white, and grey carry the whole interface.
- Never deform the white download/upload buttons. Only the icon strokes bend.
- Never squash the stick ball. It stays a perfect circle; the grey well does the stretching.
- Never draw the green signal as a play triangle. It is a diagonal double-triangle.
- Never put a number between the minus and plus buttons, and never squash them vertically.
- Never slide the indicator's big circle across as a bare disc. It bridges with a gooey merge, dips, and overshoots once.
- Never let the Tabs pop animation's forwards fill linger: remove the `is-new` class when it ends, or it blocks later `translateX` transitions.
- Never copy the video frames as stills and call it the design. The design is the motion; use the clickable replica or the author's practice repo to see it move.

## 7. Use for

Buttons, toggles, sliders, tabs, date pickers, and radio controls on web or mobile, wherever the interface should feel soft and toy-like instead of sharp and corporate. Pick one component from the catalogue, open the clickable replica or https://github.com/yui540/css-animations, and apply its spring to one control only. Pairs with any colour style in this vault as a motion layer: the motion is black and white, so it sits on a Tamaken gradient or a Flexoki paper page without clashing, and it is the light-mode companion to Guanmo's black UI Moments sets.

## Learned

这套教了我什么：弹性要刚刚好，秘诀是缓动本身不超调，超调只写在关键帧的多段落点里。
