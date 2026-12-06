---
version: 1
name: Mint Clover
slug: mint-clover
kind: motion
mode: dark
mood: dark room, soft green light, glowing mint progress ring
source: "stringers.io, Mint Clover card, https://stringers.io/styles/cards/mint-clover.md (MIT, Copyright (c) 2026 stringers.io). Tier A, mode dark, variants light+dark, from https://stringers.io/styles/index.tsv"
colors:
  background: "#070809"
  card: "#151719"
  element: "#F4F1EA"
  element-dim: "#8D9196"
  element-faint: "#5C6065"
  accent: "#4CE09D"
  mint-high: "#8EEDB4"
  mint-low: "#2EB878"
  mint-deep: "#0F2A1E"
  chip: "#1D2024"
  raised: "#26292E"
  hairline: "#2A2D31"
typography:
  title: { fontFamily: "New York, Georgia, serif", fontSize: 34px, fontWeight: 600, lineHeight: 1.1 }
  label: { fontFamily: "SF Pro, system sans, sans-serif", fontSize: 15px, fontWeight: 400, lineHeight: 1.3 }
  number: { fontFamily: "New York, Georgia, serif", fontSize: 38px, fontWeight: 700, lineHeight: 1.1 }
spacing:
  grid-gap: 16px
  card-padding: 20px
rounded:
  card: 28px
  button: 9999px
  pill: 9999px
---

# Design System: Mint Clover

Source: stringers.io, Mint Clover card: https://stringers.io/styles/cards/mint-clover.md (MIT, Copyright (c) 2026 stringers.io). Tier A, mode dark, variants light+dark. A dark room with soft green light: one glowing mint progress ring, a three-leaf sprout emblem, a weekly check-in strip. The primary action is never mint — it is a pure white capsule with black text.

## 1. Visual Theme

Dark stage #070809, card #151719, warm off-white ink #F4F1EA. New York serif for titles, SF Pro for the rest. The mint gradient #8EEDB4 → #4CE09D → #2EB878 appears only on the progress ring, the sprout emblem, the donut chart, selected chips, and the active tab glyph. No card borders, no drop shadows, no purple gradients, no coloured header bands.

## 2. Motion Principles

- The thick progress ring is the toy: 290pt, 30pt stroke, charcoal track, angular mint gradient trimmed to progress, round caps, centre 64pt white circle with "+" and "Check in". Drag around the ring to fill it.
- The three-leaf sprout emblem is built from rounded capsules in the mint gradient.
- The 7-day strip: logged days show a 24pt sprout; today is ringed 1.5pt mint at 70%. Tap a day to log it.
- The donut chart uses a 34pt stroke and the mint ramp.

## 3. Colour Palette and Roles

- Background #070809: dark stage.
- Card #151719: dark card.
- Element #F4F1EA: dark ink.
- Element-dim #8D9196: secondary text.
- Element-faint #5C6065: tertiary text.
- Accent #4CE09D: mint, the index accent.
- Mint-high #8EEDB4, mint-low #2EB878, mint-deep #0F2A1E: the mint gradient stops and deep.
- Chip #1D2024, raised #26292E, hairline #2A2D31.
- Light variants (from the card): stage #F6F5F1, card #FFFFFF, chip #ECEBE6, raised #E2E1DB, hairline #E0DED8, ink #101213, text #2A2D30, secondary #6E7277, tertiary #A3A6AA, primary-on-light #1FA567. Chart ramp (card body): #4CE09D, #2EB878, #1F6E4C, #B9F5D2. Light "Mint Deep" #DDF6E8 (card body).
- CTA: pure white capsule #FFFFFF with black text #000000 — never mint.

## 4. Components

- Progress ring: 290pt, 30pt stroke, drag to fill, centre "+" check-in button.
- Sprout emblem: three rounded-capsule leaves in the mint gradient.
- Weekly check-in: 7-day strip, tap a day to log it (24pt sprout appears); today ringed mint.
- Donut chart: 34pt stroke, mint ramp.
- CTA: white capsule, black text, 58pt height.

## 5. Rules

- Don't add a second accent colour, purple gradients, coloured header bands, card borders, or drop shadows.
- Don't make the CTA mint; don't set chips below 15pt.
- Don't use all-caps beyond the single tracked pill.
- The mint gradient appears only on the progress ring, the sprout emblem, the donut chart, selected chips, and the active tab glyph.

## 6. Source Note

stringers.io, Mint Clover: https://stringers.io/styles/cards/mint-clover.md. MIT, Copyright (c) 2026 stringers.io. Tier A, mode dark, variants light+dark per https://stringers.io/styles/index.tsv. Tokens are quoted from the card front matter; the light set, chart ramp, and light Mint Deep are quoted from the card body. No source images are copied into the repo.

## Learned

这套教了我什么：主按钮永远不能是主题色，薄荷绿负责发光，白底黑字的胶囊才负责让人点下去。
