---
version: 1
name: Dust Slant
slug: dust-slant
kind: motion
mode: dark
mood: race-day poster over a black timing board, START disc
source: "stringers.io, Dust Slant card, https://stringers.io/styles/cards/dust-slant.md (MIT, Copyright (c) 2026 stringers.io). Tier A, mode dark, dark only, from https://stringers.io/styles/index.tsv"
colors:
  background: "#0A0A0A"
  card: "#171614"
  element: "#F6F1E7"
  element-dim: "#8D8A84"
  element-faint: "#5E5C58"
  accent: "#FF4B0A"
  magenta: "#FF2E93"
  streak: "#FF6A1F"
  burn: "#B32A00"
  track: "#2B2A28"
  hairline: "#272624"
  on-poster-ink: "#0A0A0A"
typography:
  title: { fontFamily: "SF Pro Compressed, system sans, sans-serif", fontSize: 78px, fontWeight: 900, lineHeight: 1.0 }
  label: { fontFamily: "SF Pro, system sans, sans-serif", fontSize: 13px, fontWeight: 600, lineHeight: 1.3 }
  number: { fontFamily: "SF Pro Compressed, system sans, sans-serif", fontSize: 124px, fontWeight: 900, lineHeight: 1.0 }
spacing:
  grid-gap: 14px
  card-padding: 14px
rounded:
  card: 22px
  button: 9999px
  pill: 9999px
---

# Design System: Dust Slant

Source: stringers.io, Dust Slant card: https://stringers.io/styles/cards/dust-slant.md (MIT, Copyright (c) 2026 stringers.io). Tier A, mode dark, dark mode only (no light token set exists). A race-day poster over a black timing board: everything slants the same way, orange and magenta only touch on the poster, and the only round control besides icon wells is the START disc. Dark mode only.

## 1. Visual Theme

Ink canvas #0A0A0A, panel #171614, bone type #F6F1E7 (never pure white). Display type is SF Pro Compressed italic 900 — poster 78px, mega-figure 124px, hero-figure 96px, screen-title 46px, card-figure 38px. Every measuring shape is a parallelogram leaning the same way (7pt lean): bars, chips, segments, progress, buttons. Hard blur-less burnt-orange offset shadow. No status greens, reds, or blues.

## 2. Motion Principles

- The slant system is the motion: bars, chips, and progress are parallelograms with a 7pt lean; the START disc is the release.
- The poster sheet (orange, 38pt bottom corners) carries three overlapping magenta runner silhouettes at 45% / 70% / 100% opacity, with diagonal speed streaks (#FF6A1F at 55%).
- The primary action is a 96pt bone START disc with an ink slab label and a 9pt halo ring. Press it and the runners run: silhouettes surge forward and the streaks rush past.
- In the data bay orange is the default mark colour and magenta appears once per module.

## 3. Colour Palette and Roles

- Background #0A0A0A: ink canvas.
- Card #171614: panel.
- Element #F6F1E7: bone, the type colour (never pure white).
- Element-dim #8D8A84: secondary text.
- Element-faint #5E5C58: tertiary text.
- Accent #FF4B0A: orange poster, the primary colour.
- Magenta #FF2E93: silhouette, the index accent; orange and magenta only touch on the poster.
- Streak #FF6A1F: speed streaks at 55%.
- Burn #B32A00: burnt-orange offset shadow.
- Track #2B2A28, hairline #272624, on-poster-ink #0A0A0A.

## 4. Components

- Poster sheet: orange, 38pt bottom corners, three magenta runner silhouettes (45% / 70% / 100% opacity), diagonal streaks, condensed black italic capitals.
- START disc: 96pt bone circle, ink slab label, 9pt halo ring; the only round control besides icon wells.
- Weekly stats: slanted bars (7pt lean), orange marks, one magenta mark per module.
- Chips and segments: parallelograms, never capsule buttons, never rounded bar ends.

## 5. Rules

- Don't use pure white, grey cards with borders, or blurred drop shadows.
- Don't round the ends of bars or use capsule buttons — the START disc is the only round control besides icon wells.
- Don't italicise or compress Chinese text, and don't set body copy in the display face.
- Don't place orange panels on the orange poster, or more than one poster surface on a screen.
- Orange and magenta only touch on the poster. No status greens, reds, or blues.

## 6. Source Note

stringers.io, Dust Slant: https://stringers.io/styles/cards/dust-slant.md. MIT, Copyright (c) 2026 stringers.io. Tier A, mode dark, dark only per https://stringers.io/styles/index.tsv. Tokens are quoted from the card front matter. The runner silhouettes in the demo are simple SVG figures drawn for the vault, not the card's art. No source images are copied into the repo.

## Learned

这套教了我什么：斜切只要全页一个方向就成立，圆的东西只能留一个，START 圆盘才压得住场。
