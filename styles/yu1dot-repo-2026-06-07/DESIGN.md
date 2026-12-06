---
version: 1
name: yu1dot Repo 2026-06-07
slug: yu1dot-repo-2026-06-07
kind: collection
mode: light
mood: one pink heart, three ways to like
source: "yui. / ゆいどっと (@yu1dot), practice repo yui540/css-animations (public, MIT), folder https://github.com/yui540/css-animations/tree/main/2026-06-07"
colors:
  background: "#FFFFFF"
  card: "#FFFFFF"
  element: "#111111"
  element-dim: "#9A9A9A"
  element-faint: "#D9D9D9"
  heart-pink: "#FE587A"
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

# Design System: yu1dot Repo 2026-06-07

Source: yui. / ゆいどっと (@yu1dot), three demos from the practice repo yui540/css-animations (public, MIT), folder 2026-06-07. Each demo is a 320px white square on a pale grey (#E0E0E0) page, and each is one way to animate a like: a heart that pops, bursts, or flashes with crosses. The folder also holds two SVG assets the demos use: heart-f.svg, a filled heart in pink #FE587A, and heart-s.svg, the same heart as a grey #AAA stroke outline. The repo's demos are the author's playground code, MIT licensed, and the demo pages port the real HTML/CSS from the repo files.

## 1. Visual Theme

One pink heart, three celebrations. The heart pops in at 3.4 times scale inside its wrapper, and each version adds its own burst: coloured particles and an expanding ring, five small hearts flying out, or white crosses sliding across. The pink is #FE587A throughout, with yellow #F5CE50, green #8EB539, and blue #3E9BE7 as particle colours in the first demo only.

## 2. Motion Principles

- One pop, three bursts. All three demos share the same popup keyframe (scale 0 to 1.6 at 40%, 1.04 at 60%, 1.1 at 80%, 1.04 at 100%). Only the burst changes, so the three read as variations, not three different ideas.
- Particles fly on variables. The burst particles move by --rotate, --translate-y, --x, --y, and --r set per particle, so one keyframe drives ten different flights.
- The heart is an asset, not a drawing. The filled heart (heart-f.svg) and the stroke heart (heart-s.svg) are separate files the demos load, so the heart shape stays identical across all three.

## 3. The Demos

### 01. いいねアニメーション1, tips-1.html

Like animation 1. The heart pops in, ten coloured particles burst out around it, and a ring expands and fades. Keyframes: popup (scale 0 to 1.6 at 40%, 1.04 at 60%, 1.1 at 80%, 1.04 at 100%), move (opacity 0 to 1, rotate var(--rotate) translateY var(--translate-y)), scale-in (0 to 1) and scale-out (1 to 0) for the heart fill, circle-anim (the ring, opacity 0 to 0.4, scale 0 to 0.4). Colours: pink #FE587A and #FE5064, yellow #F5CE50, green #8EB539, blue #3E9BE7. Uses heart-f.svg and heart-s.svg.

### 02. いいねアニメーション2, tips-2.html

Like animation 2. The heart pops in and five small filled hearts fly up and out of it, while a pulse ring scales up behind. Keyframes: popup (same as tips-1), fly (opacity 0 to 0.2, translateY 0 to -200%), move (to translate(var(--x), var(--y)) rotate(var(--r))), scale (opacity 0 to 1 at 50%, translateY 4% scale 1 to 1.8). Colours: pink #FE587A on white. Uses heart-f.svg and heart-s.svg.

Note: this demo's code already lives in the vault as styles/yu1dot-expressive-ui/DESIGN.md, the like-button entry built from the author's 2026-11-16 X post. It is catalogued here for completeness and not duplicated there; the vault demo page for it is the expressive-UI one.

### 03. いいねアニメーション3, tips-3.html

Like animation 3. The heart pops in while white crosses slide across it in both directions. Keyframes: popup (same as tips-1), cross-line-slide (translateY -101% to 101%), cross-seg-slide (translateY 101% to -101%). The crosses are built from bars and segments, two groups sliding opposite ways. Colours: pink #FE587A, yellow #F9DC65. Uses heart-f.svg and heart-s.svg.

## 4. Colour Palette and Roles

- Background #FFFFFF: the page each square sits on.
- Card #FFFFFF: the square ground.
- Element #111111: near-black, standing in for the dark text and the grey stroke heart #AAA at full strength.
- Element-dim #9A9A9A: the grey of the stroke heart, close to #AAA.
- Element-faint #D9D9D9: the pale page grey #E0E0E0, rounded to the vault scale.
- Heart pink #FE587A: the filled heart, the one colour of the folder. Particle colours in tips-1 are yellow #F5CE50, green #8EB539, blue #3E9BE7; tips-3 adds yellow #F9DC65.

## 5. Components

- Popping heart: a heart scaling in with the shared popup keyframe, overshooting to 1.6 and settling at 1.04.
- Particle burst: ten particles flying out on per-particle --rotate and --translate-y variables, with an expanding ring.
- Flying mini hearts: five small filled hearts flying up 200% with per-heart --x, --y, and --r.
- Sliding crosses: two groups of cross bars sliding vertically in opposite directions across the heart.

## 6. Never

- Never change the popup keyframe between the three demos. The shared 0 to 1.6 to 1.04 to 1.1 to 1.04 pop is what makes them one set.
- Never redraw the heart. Use heart-f.svg for the fill and heart-s.svg for the stroke; a hand-drawn heart will not match.
- Never duplicate tips-2. Its code already lives in styles/yu1dot-expressive-ui/DESIGN.md; this file catalogues it, it does not rebuild it.

## 7. Use for

Like buttons, favourite toggles, and reaction animations where a heart should pop and celebrate. Pick one of the three bursts, keep the shared pop, and keep the pink. Pairs with styles/yu1dot-expressive-ui/DESIGN.md, which holds the tips-2 code as the vault's like-button entry, and with styles/yu1dot-repo-2026-06-08/DESIGN.md, the next day's three pink bookmark animations.

## Learned

这套教了我什么：一个爱心三种点赞法，弹、炸、闪，点赞的不是心，是心炸开的方式。
