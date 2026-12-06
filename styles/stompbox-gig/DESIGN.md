---
version: 1
name: Stompbox Gig
slug: stompbox-gig
kind: motion
mode: light
mood: gig posters on cream newsprint, effect pedals with turning knobs
source: "stringers.io, Stompbox Gig card, https://stringers.io/styles/cards/stompbox-gig.md (MIT, Copyright (c) 2026 stringers.io). Tier A, mode light, light only, from https://stringers.io/styles/index.tsv"
colors:
  background: "#F4F0E4"
  card: "#FFFFFF"
  element: "#111111"
  element-dim: "#5A574F"
  element-faint: "#D9D9D9"
  accent: "#FFD21F"
  tomato: "#FF5A36"
  pink: "#FF8FC7"
  cobalt: "#2743E8"
  green: "#16C27A"
  on-ink: "#F4F0E4"
typography:
  title: { fontFamily: "SF Pro Compressed, system sans, sans-serif", fontSize: 54px, fontWeight: 900, lineHeight: 1.0 }
  label: { fontFamily: "SF Pro, system sans, sans-serif", fontSize: 15px, fontWeight: 800, lineHeight: 1.3 }
  number: { fontFamily: "SF Pro Compressed, system sans, sans-serif", fontSize: 40px, fontWeight: 900, lineHeight: 1.0 }
spacing:
  grid-gap: 12px
  card-padding: 12px
rounded:
  card: 10px
  button: 5px
  pill: 9999px
---

# Design System: Stompbox Gig

Source: stringers.io, Stompbox Gig card: https://stringers.io/styles/cards/stompbox-gig.md (MIT, Copyright (c) 2026 stringers.io). Tier A, mode light, light mode only (no dark token set exists). Gig posters on cream newsprint: flat fills at 100% opacity, condensed black 900 type, tilted stickers, effect pedals with knobs that turn. Light mode only.

## 1. Visual Theme

Cream newsprint canvas #F4F0E4, white surface, ink #111111, five flat poster colours (tomato, yellow, pink, cobalt, green). Headlines are SF Pro Compressed 900, all caps, never mixed case. Hard shadows only (5pt offset, 6pt on posters), no blur, no gradients, no transparency tints, no soft shadows. Only pedals, the amp, and knobs are rounded; list boxes, posters, stickers, and tabs are square.

## 2. Motion Principles

- Progress is told by where the knobs point: each knob's white pointer sweeps −135° to +135°. Drag a knob to turn it.
- The footswitch is steel: press it and the pedal toggles on, the LED lights.
- The amp panel has three 46pt coloured knobs and 11 tick marks that light yellow up to the value.
- Stickers tilt −6° to +7° with hard 4pt shadows.

## 3. Colour Palette and Roles

- Background #F4F0E4: cream newsprint canvas.
- Card #FFFFFF: surface.
- Element #111111: ink.
- Element-dim #5A574F: secondary text.
- Element-faint #D9D9D9: steel.
- Accent #FFD21F: yellow, the index accent.
- Tomato #FF5A36, pink #FF8FC7, cobalt #2743E8, green #16C27A: the poster colours (five total including yellow).
- On-ink #F4F0E4: text on ink.

## 4. Components

- Effect pedal: coloured box (10pt radius), three 20pt black knobs with white pointers, LED, compressed name, steel footswitch. Drag a knob to turn it (−135° to +135°); press the footswitch to toggle the pedal and its LED.
- Amp panel: three 46pt coloured knobs, 11 tick marks lighting yellow up to the value.
- Stickers: condensed italic 17pt/900, tilted −6° to +7°, hard 4pt shadow.
- Poster: 54pt bill type, 16pt poster padding, 6pt hard shadow.

## 5. Rules

- Don't use blur, gradients, transparency tints, or soft shadows anywhere.
- Don't round list boxes, posters, stickers, or tabs — only pedals, the amp, and knobs are rounded.
- Don't set headlines in mixed case or regular width.
- Don't use system List, navigation bars, or the standard tab bar.
- Don't introduce a sixth poster colour, photographs, or real artist and brand names.
- Colours are always flat fills at 100% opacity; no gradients, no tints.

## 6. Source Note

stringers.io, Stompbox Gig: https://stringers.io/styles/cards/stompbox-gig.md. MIT, Copyright (c) 2026 stringers.io. Tier A, mode light, light only per https://stringers.io/styles/index.tsv. Tokens are quoted from the card front matter. No source images are copied into the repo.

## Learned

这套教了我什么：演出海报的劲来自两个硬规矩——色块永远 100% 不透明，字永远又黑又窄。
