---
version: 1
name: yu1dot Repo 2025-03-11
slug: yu1dot-repo-2025-03-11
kind: collection
mode: light
mood: grey SVG loading marks, quiet and precise
source: "yui. / ゆいどっと (@yu1dot), practice repo yui540/css-animations (public, MIT), folder https://github.com/yui540/css-animations/tree/main/2025-03-11"
colors:
  background: "#F5F5F5"
  card: "#FFFFFF"
  element: "#111111"
  element-dim: "#9A9A9A"
  element-faint: "#D9D9D9"
  accent-orange: "#F4AD60"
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

# Design System: yu1dot Repo 2025-03-11

Source: yui. / ゆいどっと (@yu1dot), six files from the practice repo yui540/css-animations (public, MIT), folder 2025-03-11. The README title is SVG + CSS アニメーションのローディングアイコン (SVG + CSS loading icons). The repo's demos are the author's playground code, MIT licensed, and the demo pages port the real HTML/CSS from the repo files.

## 1. Visual Theme

A white card on a pale grey (#F5F5F5) page, holding five small loading icons in a grid. Everything is grey #666 and #BBB on white, except loading-4, which carries one warm orange fill (#F4AD60). The icons are pure SVG with the animation in a style block inside the file, so each one is self-contained: drop the file in and it loads.

## 2. Motion Principles

- Small, infinite, polite. Every icon loops forever at 1.1s to 1.6s, quiet enough to sit beside content without shouting.
- Stagger by delay, not by code. The letters and bars in loading-1, loading-3, and loading-5 are identical elements with 0.06s delay steps, so the wave comes from timing alone.
- transform-box: fill-box everywhere. Each SVG part pivots on its own bounding box, so scales and slides stay local to the glyph or bar.

## 3. The Demos

### 01. Loading icons showcase, index.html

Title from the file: CSS Animations. The showcase page itself: a white card (500px by 0.7 aspect) on a #F5F5F5 page, displaying all five loading SVGs in a grid with 25px gaps. No keyframes of its own; it is the frame the five icons hang in.

### 02. Loading 1, loading-1.svg

Seven letter glyphs (drawn as paths, so the word itself is not readable from the code) that squash and stretch in a wave, each delayed 0.06s after the last, with three small circles sliding underneath. Keyframes: scale (1.5s ease-in-out, squash to 1.45 by 0.7, stretch to 0.8 by 1.4), slideTop (a small 8px dip), slideLeft (-20px), slideRight (10px). Colour #666.

### 03. Loading 2, loading-2.svg

Two overlapping circles that bloom and fade in turn. Keyframes: fadeInOut (1.4s ease-out, scale 0 to 1 while opacity falls 1 to 0), the second circle delayed 0.5s. Colour #BBB. The simplest icon in the set, and the calmest.

### 04. Loading 3, loading-3.svg

An equaliser of thin vertical bars that stretch to different heights in a wave. Keyframes: outerWave (1.1s ease-in-out, scaleY up to a per-bar --scale-y of 2.25 to 5, with staggered delays), innerWave (a fast 0.15s scaleY 1.5 pulse on each bar), fadeInOut (opacity 0 to 1). Colour #666.

### 05. Loading 4, loading-4.svg

A square frame that turns a half-turn while an orange fill falls from one side to the other. Keyframes: turn (1.6s cubic-bezier(0.8, 0.25, 0.16, 1.17), rotate 0 to 0.5turn), drawLine (a line sliding 9px down, pausing, then 9px up), fall1 and fall2 (the two orange masks trading places, translateY 0 and -9px). Colours: frame #666, fill #F4AD60, mask #FFF, one red #FF0000 mark.

### 06. Loading 5, loading-5.svg

A stroked square frame with a line sliding across it and seven letter glyphs pulsing above. Keyframes: slide (1.4s ease-in-out, the line rests, jumps to translateX 13.5px at 50 to 60%, rests again), scale (the glyphs pulse to 1.2 by 1.6 at 13.5%, staggered 0.06s apart). Colour #666.

## 4. Colour Palette and Roles

- Background #F5F5F5: the page behind the white card, read from the file.
- Card #FFFFFF: the showcase card and the icon ground.
- Element #111111: near-black, standing in for the #666 icon grey at full strength.
- Element-dim #9A9A9A: the working grey of the icons, between #666 and #BBB.
- Element-faint #D9D9D9: the pale grey of loading-2's circles, #BBB, rounded to the vault scale.
- Accent orange #F4AD60: the single warm fill in loading-4, the only colour in the folder.

## 5. Components

- Showcase card: a white card on pale grey, five icons in a grid, each in its own panel.
- Letter wave: identical glyphs with 0.06s delay steps, squashing and stretching in turn.
- Blooming circle: a shape scaling up while fading out, doubled with a 0.5s offset.
- Equaliser bars: thin bars stretching to different heights on staggered delays.
- Turning frame: a frame rotating a half-turn while a fill falls across it.

## 6. Never

- Never speed these up. They loop at 1.1s to 1.6s for a reason; faster reads as panic, not loading.
- Never recolour the set to match a brand without keeping one accent. The grey discipline is the point; loading-4's orange only works because it is alone.
- Never read the letterforms as text. In loading-1 and loading-5 the letters are paths, not characters; the word is drawn, not written, and is not claimed here.

## 7. Use for

Loading states, skeleton-adjacent spinners, and anywhere a small mark should say "working" without a progress bar. Pick one icon, keep its loop timing, and keep the grey. Pairs with styles/yu1dot-repo-2025-02-25/DESIGN.md, the other 2025 folder, for the earlier, quieter half of the practice repo.

## Learned

这套教了我什么：加载图标不用转得花哨，六个灰色 SVG 标记各走各的节奏，安静反而显得准。
