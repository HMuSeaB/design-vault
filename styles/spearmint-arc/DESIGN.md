---
version: 1
name: Spearmint Arc
slug: spearmint-arc
kind: motion
mode: dark
mood: luthier's bench at night, draggable needle gauge, mint arc
source: "stringers.io, Spearmint Arc card, https://stringers.io/styles/cards/spearmint-arc.md (MIT, Copyright (c) 2026 stringers.io). Tier S, mode dark, variants dark only, from https://stringers.io/styles/index.tsv"
colors:
  background: "#0E1110"
  card: "#191D1C"
  element: "#FFFFFF"
  element-dim: "#98A19D"
  element-faint: "#5E6663"
  accent: "#5FD49B"
  mint-deep: "#3BA877"
  mint-wash: "#15291F"
  on-mint: "#0B1F15"
  amber: "#F4C152"
  segment: "#363C3A"
  segment-center: "#4A514F"
  raised: "#242928"
  wood-light: "#C9752F"
  wood-dark: "#8E4319"
  cream: "#F2DCB8"
  steel: "#C9CCC6"
typography:
  title: { fontFamily: "SF Pro, system sans, sans-serif", fontSize: 32px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "SF Pro, system sans, sans-serif", fontSize: 15px, fontWeight: 400, lineHeight: 1.3 }
  number: { fontFamily: "SF Pro, system sans, sans-serif", fontSize: 46px, fontWeight: 700, lineHeight: 1.1 }
spacing:
  grid-gap: 12px
  card-padding: 16px
rounded:
  card: 22px
  button: 9999px
  pill: 9999px
---

# Design System: Spearmint Arc

Source: stringers.io, Spearmint Arc card: https://stringers.io/styles/cards/spearmint-arc.md (MIT, Copyright (c) 2026 stringers.io). Tier S, mode dark, dark only (no light token set exists). A luthier's bench at night: dark canvas, one mint arc, one wooden headstock as the only warm object. Dark mode only.

## 1. Visual Theme

Near-black green canvas #0E1110, surface #191D1C, white ink, mint #5FD49B as the single accent, amber #F4C152 only for stars and out-of-tolerance values. SF Pro throughout, bold figures. A faint 30pt engineering grid sits behind the gauge. No shadows on cards.

## 2. Motion Principles

- The cents arc is the instrument: an 80° sweep of nine butt-capped grey segments, tick labels −20 to +20, a white triangle above, and a 3pt needle that drops radially and dissolves. The segment under the needle turns mint.
- The needle is dragged, not tapped: pull it around the arc and the readout follows.
- Exactly one headline phrase per screen is recoloured mint.

## 3. Colour Palette and Roles

- Background #0E1110: canvas.
- Card #191D1C: surface.
- Element #FFFFFF: ink.
- Element-dim #98A19D: secondary text.
- Element-faint #5E6663: tertiary text.
- Accent #5FD49B: mint, the single accent.
- Mint-deep #3BA877: CTA gradient start (gradient end #62D69D is stated in the card body, not in front matter).
- Mint-wash #15291F: mint-tinted wash.
- On-mint #0B1F15: text on mint.
- Amber #F4C152: stars and out-of-tolerance values only, never a button.
- Segment #363C3A, segment-center #4A514F: the nine grey arc segments.
- Raised #242928, wood-light #C9752F, wood-dark #8E4319, cream #F2DCB8, steel #C9CCC6: the wooden headstock and its strings.

## 4. Components

- Cents gauge: 80° arc, nine segments, −20 to +20 ticks, white triangle, 3pt needle. Drag the needle; the segment under it turns mint and the figure (46pt bold) updates. The same arc is reused on stats as weekly average drift.
- Headstock: Canvas-drawn wooden headstock with 44pt string buttons (idle / tuned / active states).
- CTA: 58pt mint-gradient capsule (mint-deep #3BA877 → #62D69D).
- Dock: 66pt, fill #1D2221 (card body value). Week bars: goal-met #2F5B47 (card body value).

## 5. Rules

- Don't introduce a second accent hue, a red error colour, or mint-tinted card backgrounds.
- Don't add shadows to cards.
- Don't use photographs, system List/Form styling, or a large-title navigation bar.
- Amber only for stars and out-of-tolerance values, never a button.
- Exactly one headline phrase recoloured mint per screen.

## 6. Source Note

stringers.io, Spearmint Arc: https://stringers.io/styles/cards/spearmint-arc.md. MIT, Copyright (c) 2026 stringers.io. Tier S, mode dark, dark only per https://stringers.io/styles/index.tsv. Tokens are quoted from the card front matter; the CTA gradient end #62D69D, dock fill #1D2221, and week-bars goal-met #2F5B47 are quoted from the card body. No source images are copied into the repo.

## Learned

这套教了我什么：仪表盘要像真的，得先给它一个木头琴头当参照物，薄荷绿的弧线才有了夜里工作台的意思。
