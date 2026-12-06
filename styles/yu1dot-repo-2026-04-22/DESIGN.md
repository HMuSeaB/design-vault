---
version: 1
name: yu1dot Repo 2026-04-22
slug: yu1dot-repo-2026-04-22
kind: collection
mode: light
mood: grey curtain, paint and thread wipes that open a scene
source: "yui. / ゆいどっと (@yu1dot), practice repo yui540/css-animations (public, MIT), folder https://github.com/yui540/css-animations/tree/main/2026-04-22"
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

# Design System: yu1dot Repo 2026-04-22

Source: yui. / ゆいどっと (@yu1dot), four demos from the practice repo yui540/css-animations (public, MIT), folder 2026-04-22. Each demo is a 320px white square on a pale grey (#E0E0E0) page, and each is a wipe: something covering the square, then uncovering it. The folder also holds cap.mp4, the author's own screen recording of the four wipes, which is not a demo file and is not catalogued below. The repo's demos are the author's playground code, MIT licensed, and the demo pages port the real HTML/CSS from the repo files.

## 1. Visual Theme

Four ways to open a scene, all in grey. Shutter slats rising, two curtain halves swinging apart, paint strokes sliding down, threads growing from top to bottom. The shapes are plain, #AAA to #F1F1F1 on white, and the motion is the whole content: there is no text, no character, only the cover moving away.

## 2. Motion Principles

- In and out are separate keyframes. Every demo pairs an -in keyframe with an -out keyframe (block-in/block-out, close/open, slide-in/slide-out, scale-in/scale-out). The cover arrives one way and leaves another.
- The wipe has a physical excuse. Slats have a handle, curtains have a shadow that deepens as they swing, paint strokes fall, threads grow. Give the grey shape a job and the wipe reads as real.
- Short and even. The wipes run 0.5s, fast enough to feel like a transition rather than a performance.

## 3. The Demos

### 01. シャッター, tips-1.html

Shutter. Four horizontal slats and a handle: the slats rise to open the scene, then drop to close it. Keyframes: block-in (height 15px to 75px at 60%, settling at 73px, 0.5s ease-in-out), block-out (73px to 13px at 60%, settling at 15px). Greys #AAA, #BBB, #CCC, #E0E0E0, #F1F1F1 on white.

### 02. 幕, tips-2.html

Curtain. Two curtain halves swing apart from the top corners and swing back. Keyframes: close (from translateX 101% rotate -25deg with no shadow, to 0deg with a -60px -15px shadow at 0.1 opacity, pivoting on the left top corner), open (the reverse, pivoting on the right top corner, out to translateX -101% rotate 25deg). The shadow is part of the motion: it grows as the curtain closes. Greys #999, #BBB, #E0E0E0 on white.

### 03. 塗り, tips-3.html

Painting, coating. Four diagonal paint strokes slide down over the square, then slide out below. Keyframes: slide-in (translateY -101% to 0), slide-out (0 to 101%). The strokes are 26% wide and overlap, so the cover reads as one painted surface even though it is four separate lines. Greys #999, #E0E0E0 on white.

### 04. 糸, tips-4.html

Thread, yarn. Two layers of five vertical threads grow from nothing to full height, then shrink away. Keyframes: scale-in (scaleY 0 to 1), scale-out (scaleY 1 to 0). The threads are thin and evenly spaced, so the wipe feels like a loom rather than a curtain. Greys #AAA, #E0E0E0 on white.

## 4. Colour Palette and Roles

- Background #FFFFFF: the page each square sits on.
- Card #FFFFFF: the square ground.
- Element #111111: near-black, standing in for the darkest wipe grey #999 at full strength.
- Element-dim #9A9A9A: the working grey of the wipes, close to #AAA.
- Element-faint #D9D9D9: the pale page grey #E0E0E0, rounded to the vault scale.
- No accent: the whole folder is grey on white, and that is the look.

## 5. Components

- Shutter slats: four bars changing height in 0.5s, with a handle, opening and closing a scene.
- Curtain halves: two panels swinging from opposite top corners, with a shadow that deepens as they close.
- Paint strokes: four overlapping diagonal lines sliding down and out.
- Thread layers: two rows of five vertical threads growing and shrinking by scaleY.

## 6. Never

- Never merge the -in and -out keyframes into one. The pair is the pattern: the cover arrives one way and leaves another.
- Never slow a wipe past 0.5s. These are transitions, not performances; longer reads as stuck.
- Never put content behind the wipe in the demo itself. The wipe is the content here; the scene it opens belongs to wherever it is used.

## 7. Use for

Scene transitions, reveal wipes, and loading covers where a grey shape should sweep a view open or closed. Pick one of the four, keep its 0.5s timing, and keep the in/out pair. Pairs with styles/yu1dot-repo-2025-02-25/DESIGN.md, which does the same wipe idea with slides, masks, arrows, and strips, and with styles/yu1dot-repo-2026-04-25/DESIGN.md, which keeps the grey mood for a scroll, bricks, a swap, and a ripple.

## Learned

这套教了我什么：揭开一个场面有四种办法，百叶窗、幕布、油漆、细线，遮的东西不同，揭开的情绪就不同。
