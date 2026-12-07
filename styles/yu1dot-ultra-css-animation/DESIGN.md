---
version: 1
name: yu1dot Ultra CSS Animation
slug: yu1dot-ultra-css-animation
kind: tool
mode: light
mood: white editor, black text, layer tree on the left, Studio miniature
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

Source: yui. / ゆいどっと (@yu1dot), 2026-11-14. Not a style for a page: a tool the author built for himself, to play with CSS animation through CSS syntax plus a GUI. The video is a screen recording of the editor, 23.023 seconds, 1920x1080, about 30fps. The video itself is not redistributed here. Code lines 1-160 were transcribed from the frames; the tool's shader properties and export to video, Unity, and WebGL appear only in the post text, never on screen.

## 1. Visual Theme

The tool is called Studio, the project is called comimi. A white editor, black text, light grey panels, black pill buttons, black selected rows. It opens on a title card, ULTRA CSS ANIMATION in heavy black letters on white, held about 1.37 seconds, then a hard cut to the editor: no fade, frame n41 is still the title, n42 is already the editor. Then the editor: a top bar, a layer tree on the left, a large preview stage in the centre, an inspector on the right, and a timeline along the bottom. The preview shows the comimi logo: a stroke-only bunny outline on the left and the word comimi on the right, the two i-dots turning into hearts at the end of the entrance.

## 2. How It Works, As Shown

- The left panel defaults to the layer tree, not code. The tree is レイヤー (Layer); コード (Code) is a second tab, first opened only about 11.3 seconds into the video. The tree, top to bottom: div.logo, div.symbol, svg, g.group (path.line, path.line, path.mimi.left, path.mimi.right, path), g.eyes, div.typo. The timeline's left column additionally shows circle.eye under g.eyes.
- The code editor is a second tab with CSS and HTML sub-tabs (CSS selected) and the note VS Code と同じキー操作・Shift+Cmd+F 整形. Lines 1-160 were read from the frames and are transcribed in the frame document. The code is shown as static text, not an editable editor: nobody types, drags a slider, or changes a value anywhere in the 23 seconds.
- Clicking a layer row swaps the right panel to that layer's inspector, switches the timeline into keyframe-editor mode, and draws a dashed selection box on stage with square corner handles, an element-name tag, and a black-on-white size label below it (for example 113 x 89.72). Merely hovering a layer row, without clicking, shows a thin outline highlight on stage.
- The inspector shows the element name, its path (for example div.symbol > svg) and class (for example .symbol.svg), a close X, transform values (X 0 px, Y 0 px, 回転 0 deg, 拡縮 1, each with a diamond keyframe marker), opacity 100%, fill (a colour like #000000, or なし), the currently animating property (for example transform scale3d(1, 1, 1)), and one card per @keyframes with length, delay, count, fill, direction, and easing.
- The timeline has two modes. Overview (nothing selected): one grey bar per track per layer, showing that layer's animation clip, on a ruler from 0 seconds with a 0.5 second grid. Keyframe-editor mode (a layer selected): the selected layer expands into named clip blocks (standby, down, move1, popup, mimi1, and so on) with per-property rows of diamond keyframe markers joined by lines, labelled with duration and delay (for example 0.55s +1.4s).
- The top bar, left to right: a black rounded-square Studio mark plus Studio, tool icons (black circular play, hand, rectangle, circle, slash, pen, T text, code symbol), the project name comimi in the centre, 648x648 · 29 要素 on the right, an auto-key switch (on), undo and redo, zoom 79%, and a black 書き出し (export) button. The export button is never clicked in the video; render it as inert chrome only.
- The stage label reads comimi 640 x 640, which disagrees with the top bar's 648x648. Reproduce both numbers as shown; do not "fix" the discrepancy.
- The right panel with nothing selected shows frame settings: W 648, H 648, size presets 1920x1080, 1280x720, 1080x1080, 1080x1920, 800x600, 480x360, background #ffffff with a 透明 checkbox (書き出しでアルファを保つ), playback fps 60, the operations text, and a ショートカット一覧 button. The operations text reads: キャンバスで要素をクリックして選択。ダブルクリックで中の要素、半クリックで最深部、Escで親へ。ドラッグで移動、角で拡縮、角の外側で回転。値を変えると再生ヘッドの位置にキーフレームが打たれます（自動キー）。The word rendered here as 半クリック could not be fully confirmed at 1080p.
- No live-edit anywhere. Code and inspector demonstrably correspond to the same keyframes for the selected layer, but two-way editing was not demonstrated and must not be claimed as a verified feature. Likewise the post's shader custom properties and export to video, Unity, and WebGL never appear on screen; they are post text only.

## 3. Motion Principles

- The demo is a staged entrance, not a squash and stretch. One loop is about 4.90 seconds (±33ms, derived from two restarts), and it runs: the stage is empty until about 0.27s; the bunny group rises from translateY(100px) through 40px to 47px (popup, 0.5s, delay 0.2s) and settles to 0 (popup2, 0.3s, delay 1.4s), so the m-shape is complete at about 0.57s; ears and eyes appear as short stubs at about 1.57s and grow to full height in about 100-130ms; the bunny is complete and still until about 2.33s; then the letters tumble in from off-stage right in three stages (move1 delay 2.1s, move2 delay 2.5s, move3 delay 2.9s, each 0.3s, translateX 120% to 80% to 40% to 0% with top hops of -15, -12, -10px at each stage's midpoint), settling in a row at about 3.53s with round i-dots; at about 3.9-4.13s both i-dots turn into hearts; the complete logo holds about 770ms until the loop restarts.
- The squash is a footnote, not the motion. standby (0.55s, delay 1.4s) and down (0.3s, delays 2.3s, 2.7s, 3.1s) exist in the code and the timeline, but no measurable deformation is visible in the frames; the only reading is a live inspector value of scale3d(1.0126..., about 1%. Keep it at its true ~1% scale; do not exaggerate it into a visible squash.
- The bunny is a stroke-only outline, no fill: .line is fill none, stroke #000000, stroke-linecap round, stroke-linejoin round, stroke-width 10px, transform-origin 56px 43px. The ears wiggle (mimi1/mimi2: rotate 0 to ±20 degrees and back, 0.4s, delay 0.6s, 2 iterations; a second run 0.44s, delay 4.1s, 2 iterations). The eyes shift left 7px (moveEye, 0.4s, delay 2s, about 3 pixels on screen, unconfirmed from the frames).
- The logo is two independent parts, not one element: the bunny svg and the typo div each have their own selection box. The .logo rule is position absolute, top 50%, left 50%, width 360px, aspect-ratio 360 / 99, transform translate(-50%, -50%) scale(1.4).
- All motion is the author's own ease-in-out, with overshoot in multi-stop keyframes where the code has it. Never use the banned spring easing.

## 4. Colour Palette and Roles

- Background #FFFFFF: the editor and the preview stage.
- Card #F3F3F3: side panels, the canvas around the stage, and the timeline area.
- Element #111111: code text, the logo, and the title.
- Dim #9A9A9A: secondary labels and the overview clip bars.
- Faint #D9D9D9: panel dividers and inactive areas.
- Black pill buttons and black selected rows are part of the look, not just white with black text. The editor is monochrome: no colour anywhere.

## 5. Components

- Top bar: black rounded-square Studio mark, Studio, eight tool icons, comimi, 648x648 · 29 要素, auto-key switch on, undo/redo, 79%, black 書き出し button (inert).
- Layer tree: the default left panel, with the nesting listed in section 2. Clicking a row selects the layer; hovering shows the thin stage highlight.
- Code editor: the second left-panel tab, CSS/HTML sub-tabs, transcribed lines 1-24 shown as static text (the .logo rule and @keyframes move1), line numbers, syntax colouring by eye only. The HTML tab was not read from the frames and says so.
- Preview stage: a white square on a light grey canvas, labelled comimi 640 x 640, holding the real logo: a stroke-only SVG bunny (m-shape plus two ears plus two eye dots) beside six separate letter spans, comimi, with the two i-dots swapping to drawn heart shapes at about 3.9-4.13s. Selection chrome (dashed box, handles, name tag, size label) appears on layer selection; hovering a layer row shows the thin highlight.
- Inspector: the right panel in its selected state, per section 2.
- Timeline: two modes per section 2, with a 0.5s ruler, transport controls (jump to start, previous keyframe, play/pause, next keyframe, timecode 0:00.000, dot button), 全体表示 and a plus button at the top-right, and a playhead that travels the 4.9s loop.
- Title card: heavy black ULTRA CSS ANIMATION on white, about 1.37 seconds, then a hard cut to the editor.

## 6. Never

- Never judge an easing on a busy page. Put one element on a bare white stage first, the way this tool does.
- Never add colour to the tool chrome. The editor is monochrome so the work, not the tool, carries the colour.
- Never claim the tool is released. The post presents it as the author's own work in progress, with no public link.
- Never claim code and sliders edit each other, and never claim export works. Neither was demonstrated in the video; the export button was never clicked.
- Never build the entrance as one big squash. The visible motion is the staged entrance: popup, ears growing in, letters tumbling in, hearts last. The squash is about 1%.
- Never "fix" the 648x648 versus 640 x 640 discrepancy. Both numbers are in the video as shown.
- Never use a platform emoji for the hearts. The i-dots become small drawn heart shapes.

## 7. Use for

Anyone building CSS animation by hand: copy the layout, not the tool. Layer tree on the left, one bare white preview stage in the centre, inspector on the right, timeline at the bottom, and one element at a time. The lesson is the four-way view: the same animation is visible simultaneously as code, layer tree, inspector, and timeline, and selecting any layer lines all four up. For the animations themselves, start from styles/yu1dot-elastic-ui/DESIGN.md or styles/yu1dot-character-animations/DESIGN.md; for keyframe timing, start from styles/yu1dot-keyframes/DESIGN.md. The author's logo and worldview for this tool are in a separate post, 2026-11-17, listed in styles/yu1dot-collection/DESIGN.md.

## 8. Notes and approximations

- The ears and eyes grow from short stubs to full height in about 100-130ms at 1.57-1.67s, but which CSS property does it is unresolvable (the .mimi.left rule starts at line 160 and its body was never scrolled to); the rebuild uses a scale from the ear base as a visual approximation, not the author's code.
- The per-letter tumble has no transcribed per-letter keyframes (only the container-level move1/2/3); the visible tilt is real, but its exact keyframes are not on record, so the rebuild's staggered letter tilt is a visual approximation.
- The second ear wiggle (0.44s, delay 4.1s, 2 iterations) runs past the 4.9s loop end; the rebuild cuts it at the loop boundary, where the title card covers the reset.
- The jump at about 11.0-11.2s (selection change, playhead moved back 1.2s, paused, cursor moved, all within 300ms) is treated as an edit cut: the rebuild shows the playing demo first and the paused inspection second, as the video does.
- Whether the title card is part of the tool or a video edit is unconfirmed; the rebuild keeps it as a pre-roll before the editor.
- The editor's first frame already shows timecode 0:00.234, so playback started about 234ms before the picture appeared; the rebuild starts its timecode at 0:00.000 at the hard cut.
- The loop length is about 4.90 seconds, derived from two restarts, ±1 frame (33ms).
- moveEye's 7px eye shift is about 3 pixels on screen and could not be confirmed from the frames; the rebuild includes it at the code's value.
- The operations text word rendered as 半クリック could not be fully confirmed at 1080p.
- svg's second and third down clips, div.symbol's move2 and move3, and path.mimi.right's mimi2 have fill, direction, and easing fields that were truncated or never expanded in the frames; the rebuild shows them as unread.
- The post's shader custom properties and export to video, Unity, and WebGL never appear in the video.

## Learned

这套教了我什么：同一段动画同时是代码、图层树、检查器和时间轴，点任意一层，四处都对上。
