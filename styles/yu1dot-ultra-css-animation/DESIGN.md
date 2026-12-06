---
version: 1
name: yu1dot Ultra CSS Animation
slug: yu1dot-ultra-css-animation
kind: tool
mode: light
mood: white editor, black text, code on the left, live preview in the middle
source: "yui. / ゆいどっと (@yu1dot) X post 2026-11-14, https://x.com/yu1dot/status/2121472039093723145 - 'Ultra CSS Animation', a CSS syntax plus GUI editor for playing with CSS animation, 0:23 video. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#FFFFFF"
  card: "#F3F3F3"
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

# Design System: yu1dot Ultra CSS Animation

Source: yui. / ゆいどっと (@yu1dot), 2026-11-14. Not a style for a page: a tool the author built for himself, to play with CSS animation through CSS syntax plus a GUI. The post text lists what it does: a GUI editor that includes a coding environment, custom properties for shaders, and export to video, Unity, and WebGL, so work can be made outside the web too. The video itself is not redistributed here.

Note on what could be verified: the video is a screen recording of the editor. The code in the editor pane is too small to read at this resolution, so no editor UI detail beyond the layout below is claimed. The tool itself is the author's own work in progress; there is no public release linked in the post.

## 1. Visual Theme

A white editor, black text, light grey panels. It opens on a title card, ULTRA CSS ANIMATION in heavy black letters on white. Then the editor: a code pane on the left, a large preview in the centre, and a timeline along the bottom. The preview shows a small bunny-like logo, an "m" shape with ears, next to the word "comimi", bouncing and squashing in the middle of a white square.

## 2. How It Works, As Shown

- Write CSS, see it move. The left pane is code; the centre preview plays the animation live as the code changes. The preview is the point, not the code.
- The preview is a stage. One white square, one logo in the middle, nothing else. The animation is judged on a bare stage, so a bad easing has nowhere to hide.
- A timeline underneath. The bottom strip is a timeline for the animation, so timing is scrubbed and set visually instead of typed as numbers only.
- Export beyond the web. The author lists video, Unity, and WebGL export, which is the reason the tool exists: the same CSS animation can become a video clip, a game asset, or a WebGL scene.

## 3. Motion Principles

- The demo animation is a squash and stretch. The bunny logo squashes down, springs up, and settles with one small overshoot, the same moderately elastic spring as the author's other posts.
- The logo stays in place. It deforms where it stands; it does not fly across the stage. The stage never moves.
- Black on white, no colour. The editor and the demo are monochrome, so the motion is the only thing to look at.

## 4. Colour Palette and Roles

- Background #FFFFFF: the editor and the preview stage.
- Card #F3F3F3: side panels and the timeline area.
- Element #111111: code text, the logo, and the title.
- Dim #9A9A9A: secondary labels.
- Faint #D9D9D9: panel dividers and inactive areas.

## 5. Components

- Code pane: a plain text editor on the left, syntax-coloured, where the animation is written as CSS.
- Preview stage: a white square in the centre with one animated element. One element only; the stage is for judging motion.
- Timeline: a strip along the bottom for the animation timing.
- Title card: heavy black ULTRA CSS ANIMATION on white, used to open the demo.

## 6. Never

- Never judge an easing on a busy page. Put one element on a bare white stage first, the way this tool does.
- Never add colour to the tool chrome. The editor is monochrome so the work, not the tool, carries the colour.
- Never claim the tool is released. The post presents it as the author's own work in progress, with no public link.

## 7. Use for

Anyone building CSS animation by hand: copy the layout, not the tool. Code on the left, one bare white preview stage in the centre, a timeline at the bottom, and one element at a time. For the animations themselves, start from styles/yu1dot-elastic-ui/DESIGN.md or styles/yu1dot-character-animations/DESIGN.md; for keyframe timing, start from styles/yu1dot-keyframes/DESIGN.md. The author's logo and worldview for this tool are in a separate post, 2026-11-17, listed in styles/yu1dot-collection/DESIGN.md.

## Learned

这套教了我什么：动效工具的价值不在预览多漂亮，在代码和滑杆能互相改，改完还能导出到别的地方。
