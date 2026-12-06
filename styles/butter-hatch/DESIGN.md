---
version: 1
name: Butter Hatch
slug: butter-hatch
kind: motion
mode: light
mood: hand-kept journal on butter-cream paper, sticker plates, black cat
source: "stringers.io, Butter Hatch card, https://stringers.io/styles/cards/butter-hatch.md (MIT, Copyright (c) 2026 stringers.io). Tier S, mode light, light only, from https://stringers.io/styles/index.tsv"
colors:
  background: "#F0EAD8"
  card: "#F7F5EC"
  element: "#222322"
  element-dim: "#696457"
  element-faint: "#ABA38C"
  accent: "#F8E098"
  warm-ink: "#38332C"
  hairline: "#D9D2BD"
  green: "#218871"
  sticker: "#FDFCF7"
  plate-sage: "#97A59A"
  plate-clay: "#D3A48C"
  plate-dusk: "#9DAAB4"
  plate-plum: "#B7A0AB"
  plate-straw: "#E9D08A"
  plate-olive: "#AEAA82"
typography:
  title: { fontFamily: "Georgia, serif", fontSize: 52px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 10px, fontWeight: 600, lineHeight: 1.3 }
  number: { fontFamily: "Georgia, serif", fontSize: 31px, fontWeight: 700, lineHeight: 1.1 }
spacing:
  grid-gap: 16px
  card-padding: 24px
rounded:
  card: 16px
  button: 9999px
  pill: 9999px
---

# Design System: Butter Hatch

Source: stringers.io, Butter Hatch card: https://stringers.io/styles/cards/butter-hatch.md (MIT, Copyright (c) 2026 stringers.io). Tier S, mode light, light only. A hand-kept journal on butter-cream paper: Georgia Bold titles, Bradley Hand notes, tilted near-white stickers, 3:4 picture plates on flat muted grounds, one green signal per card. Light only. Note: this card's front matter is a flat token list only — no primary/accent keys and no typography/rounded/spacing blocks; type and spacing values below are quoted from the card body.

## 1. Visual Theme

Butter-cream paper #F0EAD8, sheet #F7F5EC with a #D9D2BD edge, ink #222322, warm ink #38332C. Georgia Bold for every title and number (cover headline 57pt, sheet title 52pt, detail title 31pt, screen title 22pt); Georgia Italic asides; system grotesk semibold tracked caps 8.5–10.5pt labels; Bradley Hand Bold notes 16–20pt. Never pure white #FFFFFF or pure black #000000.

## 2. Motion Principles

- The play is the collage: tilted near-white sticker cards (#FDFCF7, 14–20pt corners, 1–7° tilt, soft warm shadow, overlapping), 3:4 picture plates on flat muted grounds, pen-line drawings with an off-register butter spot.
- The plate-ground switcher recolours the picture plate's ground across six muted grounds (sage, clay, dusk, plum, straw, olive). Plate grounds are never used for cards, buttons, chips, or whole grids.
- The half-circle gauge sticker (124×62pt, 7pt stroke, green value arc, 26pt serif number) and the bookmark ribbon / squiggle are the only selection markers.
- Green is rationed: one green signal per card, two or three small green things per screen at most. Never use green for decoration, progress bars, or rows of "done" marks.

## 3. Colour Palette and Roles

- Background #F0EAD8: paper (also the index accent).
- Card #F7F5EC: sheet.
- Element #222322: ink.
- Element-dim #696457: secondary text.
- Element-faint #ABA38C: faint text.
- Accent #F8E098: butter, the highlight fill (deliberately off-register, never perfectly registered).
- Warm ink #38332C, hairline #D9D2BD, green #218871, sticker #FDFCF7.
- Plate grounds: sage #97A59A, clay #D3A48C, dusk #9DAAB4, plum #B7A0AB, straw #E9D08A, olive #AEAA82.
- Derived values from the card body (not front matter): dark appearance paper #1E1C19, sheet #262320, sticker #2E2A26, ink #EFE8D6, secondary #A69F8E (only if the product demands dark); error/destructive brick #B4533C (text and 1.5pt outline only, no red fills); plate-subject fills #F7F5EC (#554E43 on the dark plate).

## 4. Components

- Journal sheet: butter paper field, sheet card, Georgia Bold title, round-capped pen lines, squiggle tab underline, crooked stickers, black cat silhouette.
- Picture plate: 3:4 plate on a flat muted ground with a pen-line drawing and an off-register butter spot; the ground switcher cycles the six plate grounds.
- Gauge sticker: half-circle 124×62pt, 7pt stroke, green value arc, 26pt serif number.
- Bookmark ribbon and squiggle underline: the only selection markers.

## 5. Rules

- Don't use sans-serif for titles or numbers, or light serif weights.
- Don't use pure white #FFFFFF or pure black #000000.
- Don't shade with grey or gradients, or register the butter fill perfectly.
- Don't add a third spot colour, or use plate grounds for cards, buttons, chips, or whole grids.
- Don't use green for decoration, progress bars, or rows of "done" marks.
- Don't put every section in a white card. Don't let a sticker cover text or controls, or tilt lists, the sheet, the header, or the tab bar.
- Don't use photos, emoji, 3D, or multi-colour filled icons.

## 6. Source Note

stringers.io, Butter Hatch: https://stringers.io/styles/cards/butter-hatch.md. MIT, Copyright (c) 2026 stringers.io. Tier S, mode light, light only per https://stringers.io/styles/index.tsv. Tokens are quoted from the card front matter; type, spacing, and the derived dark/error values are quoted from the card body. No source images are copied into the repo.

## Learned

这套教了我什么：一本手写日记的质感不靠做旧，靠纸是奶油色、标题是 Georgia Bold、便利贴永远微微歪着。
