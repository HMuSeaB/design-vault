---
version: 1
name: Ember Ribbon
slug: ember-ribbon
kind: motion
mode: dark
mood: dim room, one glowing thing, molten sine ribbons
source: "stringers.io, Ember Ribbon card, https://stringers.io/styles/cards/ember-ribbon.md (MIT, Copyright (c) 2026 stringers.io). Tier A, mode dark, dark only, from https://stringers.io/styles/index.tsv"
colors:
  background: "#0C0807"
  card: "#1B1311"
  element: "#FFF3EA"
  element-dim: "#B39A8E"
  element-faint: "#2A1C18"
  accent: "#FFC56B"
  violet: "#7A3BFF"
  magenta: "#E0348F"
  coral: "#FF4D5E"
  orange: "#FF7A1A"
  gold: "#FFC56B"
typography:
  title: { fontFamily: "SF Pro Rounded, system sans, sans-serif", fontSize: 38px, fontWeight: 800, lineHeight: 1.1 }
  label: { fontFamily: "SF Pro Rounded, system sans, sans-serif", fontSize: 15px, fontWeight: 700, lineHeight: 1.3 }
  number: { fontFamily: "SF Pro Rounded, system sans, sans-serif", fontSize: 56px, fontWeight: 800, lineHeight: 1.0 }
spacing:
  grid-gap: 12px
  card-padding: 18px
rounded:
  card: 30px
  button: 9999px
  pill: 9999px
---

# Design System: Ember Ribbon

Source: stringers.io, Ember Ribbon card: https://stringers.io/styles/cards/ember-ribbon.md (MIT, Copyright (c) 2026 stringers.io). Tier A, mode dark, dark mode only (no light token set exists). A dim room with one glowing thing: molten sine ribbons in a fixed spectrum, gold meaning state. Dark mode only.

## 1. Visual Theme

Canvas #0C0807, surface #1B1311, warm white text #FFF3EA. SF Pro Rounded throughout, heavy figures (56px/800). Every dark has red-brown in it — never neutral greys or pure black. One large ribbon field per screen; cards are never tinted with ribbon gradients.

## 2. Motion Principles

- The molten ribbon: 6–7 sine bands in the fixed spectrum violet → magenta → coral → orange → gold, drawn twice — a blurred twin beneath (26–34pt blur for heat) and a crisp band on top with a 1pt white crest. The ribbon is alive: the sine phase drifts continuously.
- The thin 3-band strand is the scrubber and progress: a 26pt scrubber with a 14pt cream knob and an orange glow. Drag the knob to scrub.
- Gold means state: selected, playing, live. Orange means energy, coral means affection. There is no red or green for deltas.
- Amber pill and 76pt play disc with an orange glow.

## 3. Colour Palette and Roles

- Background #0C0807: canvas.
- Card #1B1311: surface.
- Element #FFF3EA: warm white text.
- Element-dim #B39A8E: secondary text.
- Element-faint #2A1C18: surface-hi (used as the faint step; the card's hairline/glass/strand-track are 8-digit hex with alpha and are not vault tokens).
- Accent #FFC56B: gold, the live/selected colour.
- Spectrum, always in this order: violet #7A3BFF → magenta #E0348F → coral #FF4D5E → orange #FF7A1A → gold #FFC56B. Violet and magenta must be present in every ribbon.

## 4. Components

- Ribbon field: one large molten ribbon per screen, 6–7 sine bands, blurred heat twin + crisp crest, animated phase. Tap a band to select it — the selection is shown in gold.
- Strand scrubber: thin 3-band strand, 26pt, 14pt cream knob with orange glow; drag to scrub the ribbon's phase.
- Play disc: 76pt, orange glow; amber pill for the live state.

## 5. Rules

- Don't place more than one ribbon field on a screen, or tint card backgrounds with ribbon gradients.
- Don't use neutral greys or pure black; every dark has red-brown in it.
- Don't introduce green, red, or blue for status.
- Don't use system List, grouped forms, navigation bars, or row separators.
- Spectrum order is fixed violet → magenta → coral → orange → gold; violet and magenta must be present in every ribbon. Gold is live/selected only.

## 6. Source Note

stringers.io, Ember Ribbon: https://stringers.io/styles/cards/ember-ribbon.md. MIT, Copyright (c) 2026 stringers.io. Tier A, mode dark, dark only per https://stringers.io/styles/index.tsv. Tokens are quoted from the card front matter (the card's hairline #FFFFFF14, glass #FFFFFF1F, and strand-track #FFFFFF1C are 8-digit hex with alpha and are not stored as vault tokens). No source images are copied into the repo.

## Learned

这套教了我什么：暗房间里只能亮一件东西，金色一旦用来表示状态，就不能再用来装饰。
