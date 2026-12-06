---
version: 1
name: Sakuga Set
slug: sakuga-set
kind: motion
mode: light
mood: anime-style UI controls, squash and splash, 11 controls
source: "FinkTheArtist / Justin Finkelman (@crtvTeknologist) X post 2026-11-15, https://x.com/crtvTeknologist/status/2122088829565698218 - Sakuga VFX. Repo: https://github.com/finktheartist/sakuga-vfx (MIT). Live demo: https://sakuga-vfx.vercel.app/"
colors:
  background: "#FFFFFF"
  card: "#FFFFFF"
  element: "#1D1A4A"
  element-dim: "#8580B0"
  element-faint: "#B8B3FF"
  accent: "#FF5FA8"
  pri: "#8F8DF7"
  line: "#5A4FD8"
  track: "#C9CBE0"
typography:
  title: { fontFamily: "Avenir Next, Nunito, system sans, sans-serif", fontSize: 28px, fontWeight: 800, lineHeight: 1.1 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 15px, fontWeight: 500, lineHeight: 1.4 }
  number: { fontFamily: "Marker Felt, Chalkboard SE, Comic Sans MS, sans-serif", fontSize: 21px, fontWeight: 900, lineHeight: 1.1 }
spacing:
  grid-gap: 18px
  card-padding: 24px
rounded:
  card: 18px
  button: 15px
  pill: 9999px
---

# Design System: Sakuga Set

Source: FinkTheArtist / Justin Finkelman (@crtvTeknologist), 2026-11-15. Twelve ordinary controls that react like anime: squash and overshoot on springs, and drawn effects (smoke, impact bursts, splashes, slashes) with manga sound-effect lettering. Each control is a single file with no dependencies. The code in the vault demo page is the author's own code, ported verbatim from finktheartist/sakuga-vfx (MIT, Copyright (c) 2026 Justin Finkelman) via scripts/port_sakuga.py; only the stamped core block is deduplicated (the core is included once, the 11 control scripts follow, exactly as the repo's own gallery page loads them). No source images are copied into the repo.

Note on the count: the repo's README and gallery say "twelve", but the repo actually ships 11 controls — button, toggle, slider, checkbox, radio, input, tabs, progress, rating, toast, tooltip. The gallery lists 12 cards because the button appears twice (primary + secondary). The vault ports all 11 controls and shows 12 cards for the same reason.

## 1. Visual Theme

White cards on a white page, ink #1D1A4A, soft lavender #B8B3FF shadows (6px 7px 0), thick 3.2px outlines, 15px radii, italic extra-bold type. The accent is hot pink #FF5FA8; the primary is lavender #8F8DF7. Everything looks hand-drawn and a little loud, like a manga panel. Focus is a 2.5px pink outline, 3px offset.

## 2. Motion Principles

- Springs, not CSS transitions. Almost no CSS transitions or keyframes exist in the repo (only two); everything is a semi-implicit Euler spring with substeps (dt/0.008), plus a canvas effects layer. Spring defaults: base k=300 d=20; squash k=520 d=15; pop k=300 d=12; tilt k=260 d=10.
- The press is a squash: pointerdown drives the squash spring toward a low target (button primary 0.5, secondary 0.72, tooltip help 0.78), pointerup springs back past 1 (pop 1.24) and settles.
- Effects are canvas-drawn on one fixed full-page canvas (z-index 2147483000, pointer-events none, DPR capped at 2.5), with one shared requestAnimationFrame loop and dt clamped to 0.034s. Primitives: puff, burst, shards, ring, splash, slash, lines, ticks, donut, wob, kira, and sfx lettering.
- SFX words are inline SVG path data (don, gogo, kachi, pon, shu, zuza), painted by the core and landed on a spring (k=520, d=17) with ±0.8px jitter and ±0.03 rad wobble. hollow() is white fill with ink edge; dotted() is a screentone dot fill.
- Easings are JS functions, not CSS: out = 1-(1-t)^3, in = t^3, back = 1 + 2.70158(t-1)^3 + 1.70158(t-1)^2.
- prefers-reduced-motion is honoured: calm means no effects are added.

## 3. Colour Palette and Roles

- Background #FFFFFF: the page field.
- Card #FFFFFF: control cards, with --sk-sh 6px 7px 0 #B8B3FF.
- Element #1D1A4A: ink, text, outlines.
- Element-dim #8580B0: muted text.
- Element-faint #B8B3FF: soft lavender, shadows and fills.
- Accent #FF5FA8: hot pink, focus, checks, fills.
- Primary #8F8DF7: lavender, primary fills.
- Line #5A4FD8: effect line colour.
- Track #C9CBE0: slider and progress tracks.
- SFX pair: ink #1D1A4A on white #FFFFFF.

## 4. Components

- Button (primary): press squashes flat (low 0.5, wide 0.24); release inverts colours for one frame (190ms), tilts, fires a spiky burst (r 98, 17 spikes, 0.48s) + crystals + 4 clouds behind it, ドン! lands above (size 176, 1.05s), then it springs tall and 3 smoke rings drift off. done() lands a pink check + glint. Secondary is quieter (low 0.72, wide 0.3).
- Toggle: a drawn animation, not a simulation — 43 painted frames at 30fps (knob smears across with a torn tail, slams into the end, splash crown, track floods and settles). Off plays 12 frames back. The sprite sheet is a ~461 KB base64 blob inside the file; it is carried verbatim.
- Slider: thumb stretches into a teardrop and lags on a spring (k=420, d=30); fast drag rolls cumulus up behind it; release throws a crescent ahead; very fast drag (v>1.5) fires シュッ.
- Checkbox: two crescents slash round the box, crystals fly, the tick draws itself (stroke-dashoffset .24s, one of only two CSS transitions in the repo), ズザッ in dotted letters.
- Radio: picked dot springs in with a fan of wedges, two puffs, hollow ポン.
- Input: every keystroke kicks up dust at the caret (puff at caret x, measured via canvas measureText).
- Tabs: raised indicator slides to the picked tab, stretching with velocity (max +46px), lands with wedges and a puff.
- Progress: storm cloud rides the leading edge, pebbles lift as it passes, ゴゴゴゴ rumbles mid-way; at 100% a burst, ドン! and a check.
- Rating: five stars pop in one after another; the last gets wedges + hollow ポン; five gets a burst.
- Toast: streaks in as a smear, lands in dust with ズザッ, wobbles, leaves by shrinking.
- Tooltip: hint springs out like a speech bubble (scale + rotate -10deg from a 50% 120% origin), with puffs and hollow カチッ.

## 5. Rules

- Never re-create the controls with CSS approximations: the ported code is the design. If a control cannot be ported, say so and leave it out.
- Never change the motion values: springs, easings, effect defaults, and frame counts are the author's.
- Never add a dependency: vanilla JS + Canvas 2D + shadow DOM only, no fonts fetched (system stacks only).
- Never use the effects canvas for anything else: it is the shared layer, fixed, pointer-events none.
- Keep the form association, roles, and aria attributes from the originals.

## 6. Source Note

FinkTheArtist / Justin Finkelman (@crtvTeknologist), X post 2026-11-15: https://x.com/crtvTeknologist/status/2122088829565698218. Repo: https://github.com/finktheartist/sakuga-vfx (MIT). Live demo: https://sakuga-vfx.vercel.app/. The 11 control scripts + core are ported verbatim; see scripts/port_sakuga.py and scripts/sakuga_controls.py. The toggle's painted frames are the author's own art, carried inside the file as data.

## Learned

这套教了我什么：动漫感不是加特效，是把按压做成挤压加回弹，再在旁边画一笔拟声词。
