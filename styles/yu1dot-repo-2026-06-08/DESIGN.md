---
version: 1
name: yu1dot Repo 2026-06-08
slug: yu1dot-repo-2026-06-08
kind: collection
mode: light
mood: pink bookmarks that swing, shine and bounce
source: "yui. / ゆいどっと (@yu1dot), practice repo yui540/css-animations (public, MIT), folder https://github.com/yui540/css-animations/tree/main/2026-06-08"
colors:
  background: "#FFFFFF"
  card: "#FFFFFF"
  element: "#111111"
  element-dim: "#9A9A9A"
  element-faint: "#D9D9D9"
  bookmark-pink: "#E6508B"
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

# Design System: yu1dot Repo 2026-06-08

Source: yui. / ゆいどっと (@yu1dot), three demos from the practice repo yui540/css-animations (public, MIT), folder 2026-06-08. Each demo is a 320px square holding a 110px box on a pale grey (#E0E0E0) page, and each is one way to animate a bookmark: sliding panels with sparkles, a swinging bookmark with a shine sweep, or sliding marks that jump and bounce. The folder also holds one SVG asset, kira.svg, a four-point sparkle in gold #F4C84B. The repo's demos are the author's playground code, MIT licensed, and the demo pages port the real HTML/CSS from the repo files.

## 1. Visual Theme

Pink on pale grey. The bookmark itself is pink #E6508B on a blush ground #FBE5EE, inside a pale box #F9F9F9, with gold #E1C039 and orange #E9934F as supporting marks. Each demo is a small scene with a background, marks, and the bookmark, and the bookmark is the only thing that moves with intent; everything else slides, shines, or sparkles around it.

## 2. Motion Principles

- Panels slide, bookmarks swing. The panels move in straight lines (translate 101% in and out); the bookmark itself rotates and swings (25deg to -4deg to 2deg to -1deg to 0). Straight for the scenery, swing for the star.
- Corners are animated, not just moved. Panels flatten their border-radius to square as they enter and round it to 100% as they leave; the corner is part of the motion.
- Sparkle is a scale, not a fade. The kira sparkles scale 0 to 1 to 0 at 50%; they pop, they do not dissolve.

## 3. The Demos

### 01. ブックマーク1, tips-1.html

Bookmark 1. Panels slide up and out while the bookmark drops in with a 3D tip and gold sparkles pop around it. Keyframes: scale (0 to 1.3), up (translateY 0 to 22% at 50% to -101%), reset (translateY -101% to 0), color (background #EEE to #999), down (perspective 700px, translateY -40% rotateX 80deg rotateY var(--z) scale 1.5 by 1.15, to flat and full size), kira (scale 0 to 1 at 50% to 0). Colours: pink #E6508B, blush #FBE5EE, gold #E1C039, orange #E9934F, box #F9F9F9. Uses kira.svg for the four sparkles.

### 02. ブックマーク2, tips-2.html

Bookmark 2. A pink panel slides in from the side, flattens its corner, and exits the other side, while the bookmark swings into place and a shine sweeps across. Keyframes: panel-enter (translate(-101%, -40%), opacity 0, to 0, opacity 1), panel-exit (to translate(101%, 0%)), panel-flatten (border-radius 0 0 100% 0 to 0), panel-round (border-radius 0 to 0 0 0 100%), bookmark-swing (rotate 25deg to -4deg at 40%, 2deg at 60%, -1deg at 80%, 0), bookmark-tip (rotate 0 to 20deg), shine-sweep (a clip-path polygon sweeping across, driven by --shine-width and --shine-skew). Colours: pink #E6508B, blush #FBE5EE, box #F9F9F9.

### 03. ブックマーク3, tips-3.html

Bookmark 3. Three marks slide in and out sideways while the bookmark jumps and bounces. Keyframes: slideIn (translateX 101% to 0), slideOut (0 to -101%), leftOut (left 50% to -50%), leftIn (left 150% to 50%), jump (scale 1 to 1.2 by 0.6 at 30%, 0.8 by 1.4 at 70%, to 1), j (translateY 0 to 65% at 50%), bounce (scale 1 to 1.2 by 0.7 at 33%, 1 by 1.1 at 66%, to 1). The squash and stretch, 1.2 by 0.6 then 0.8 by 1.4, is the same recipe as the hopping dots in styles/yu1dot-repo-2026-04-29/DESIGN.md. Colours: pink #E6508B, blush #FBE5EE, box #F9F9F9.

## 4. Colour Palette and Roles

- Background #FFFFFF: the page each square sits on.
- Card #FFFFFF: the square ground.
- Element #111111: near-black, standing in for the darkest mark grey #999 at full strength.
- Element-dim #9A9A9A: the working grey of the marks, close to #999.
- Element-faint #D9D9D9: the pale page grey #E0E0E0, rounded to the vault scale.
- Bookmark pink #E6508B: the bookmark itself, the one colour of the folder. Supporting colours are blush #FBE5EE, gold #E1C039, orange #E9934F, sparkle gold #F4C84B, and box grey #F9F9F9.

## 5. Components

- Sliding panel: a panel translating 101% in and out, with its corner flattening on entry and rounding on exit.
- Swinging bookmark: a bookmark rotating 25deg to -4deg to 2deg to -1deg to 0, with its tip rotating to 20deg.
- Shine sweep: a clip-path polygon sweeping across the scene on --shine-width and --shine-skew.
- Sparkle: a four-point star from kira.svg scaling 0 to 1 to 0.
- Jumping mark: a mark squashing to 1.2 by 0.6 and stretching to 0.8 by 1.4 as it jumps.

## 6. Never

- Never slide the bookmark in a straight line. It swings; the panels slide. Swapping the two jobs flattens the demo.
- Never fade the sparkles. The kira stars scale 0 to 1 to 0; a fade would make them glow, not sparkle.
- Never round the panel corners statically. The border-radius animating from 100% to 0 and back is part of the panel's motion.

## 7. Use for

Bookmark toggles, save buttons, and collection marks where a pink bookmark should swing in with a shine or a sparkle. Pick one of the three, keep the pink on blush, and keep the swing. Pairs with styles/yu1dot-repo-2026-06-07/DESIGN.md, the previous day's three pink like animations, and with styles/yu1dot-repo-2026-06-09/DESIGN.md, the next day's walking cat.

## Learned

这套教了我什么：书签的三种脾气是摆、闪、跳，粉色负责认出来，动作负责分清楚。
