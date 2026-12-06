---
version: 1
name: Daybreak Collage
slug: daybreak-collage
kind: motion
mode: light
mood: quiet white room, bright little posters, dawn-gradient phrase
source: "stringers.io, Daybreak Collage card, https://stringers.io/styles/cards/daybreak-collage.md (MIT, Copyright (c) 2026 stringers.io). Tier S, mode light, variants light+dark, from https://stringers.io/styles/index.tsv"
colors:
  background: "#FFFEFC"
  card: "#FFFFFF"
  element: "#131316"
  element-dim: "#6C6C73"
  element-faint: "#8E8E95"
  accent: "#B5289B"
  dawn-1: "#B5289B"
  dawn-2: "#D3273E"
  dawn-3: "#E8701F"
  dawn-4: "#F0A62E"
  glow-cream: "#FFEBC8"
  glow-blush: "#FFD9E6"
  glow-lilac: "#E6DAFF"
  well: "#F3F3F5"
  hairline: "#ECECEF"
typography:
  title: { fontFamily: "SF Pro, system sans, sans-serif", fontSize: 55px, fontWeight: 500, lineHeight: 1.1 }
  label: { fontFamily: "SF Pro, system sans, sans-serif", fontSize: 17px, fontWeight: 600, lineHeight: 1.3 }
  number: { fontFamily: "SF Pro, system sans, sans-serif", fontSize: 26px, fontWeight: 500, lineHeight: 1.1 }
spacing:
  grid-gap: 22px
  card-padding: 24px
rounded:
  card: 16px
  button: 9999px
  pill: 9999px
---

# Design System: Daybreak Collage

Source: stringers.io, Daybreak Collage card: https://stringers.io/styles/cards/daybreak-collage.md (MIT, Copyright (c) 2026 stringers.io). Tier S, mode light, variants light+dark. A quiet white room with bright little posters: matted covers that overlap, drift, and run off edges, one dawn-gradient phrase per screen, and a light/dark toggle. Note: this card's front matter has no primary/accent keys — the dawn and glow values are arrays, and there is no typography/rounded/spacing front matter; type and spacing values below are quoted from the card body. The dark set is partial (no well/selected/bar-rest values).

## 1. Visual Theme

Page #FFFEFC (dark #121214), control #FFFFFF (dark #1F1F23), ink #131316, secondary #6C6C73. SF Pro, medium weights — headlines are never Bold or Heavy, and chrome labels are never uppercase. Top glow: blurred ellipses in cream #FFEBC8 / blush #FFD9E6 / lilac #E6DAFF at ~40% opacity, gone by ~250pt (20% opacity in dark mode).

## 2. Motion Principles

- The collage drifts: 8–13 matted covers on opening screens, tilted 2–7°, overlapping, running off edges, slowly drifting. Flat r10 thumbnails stay in rows; matted covers (white mat ~4.5% of side, 17%-of-side radius, soft shadow) are the ones that tilt and drift.
- The dawn phrase: one phrase per screen in the dawn gradient #B5289B → #D3273E → #E8701F → #F0A62E, text fill only.
- The light/dark toggle inverts the page (dark page #121214, control #1F1F23, ink #F5F5F3, primary pill inverts to #F5F5F3 with dark text).
- Every item gets a small drawn square cover: flat field, bold geometric shapes, heavy-capitals keyword. Never "small word + one disc" for every cover.

## 3. Colour Palette and Roles

- Background #FFFEFC: page (dark #121214).
- Card #FFFFFF: control (dark #1F1F23).
- Element #131316: ink (dark #F5F5F3).
- Element-dim #6C6C73: secondary (dark #A5A5AC).
- Element-faint #8E8E95: tertiary (dark #77777E).
- Accent #B5289B: dawn magenta, first stop of the dawn gradient.
- Dawn gradient (text fill only): #B5289B → #D3273E → #E8701F → #F0A62E. Short form: #B5289B → #D3273E → #DD5A1C.
- Top glow: cream #FFEBC8, blush #FFD9E6, lilac #E6DAFF (~40% opacity; strongest-page colours #FFF4E2 / #FFEDF3 / #F3EDFF).
- Well #F3F3F5, hairline #ECECEF.
- Cover inks (from the card body, used inside the drawn covers only): navy #1B2A6B, red sun #F0452F, cream #FFF1D6, yellow #FFD23F, pink #FF6FA5, teal #19B5A5, forest #1F6B45, lime #D7F171, tomato #E8472E, cobalt #1F3FFF, sky #BFE3F2, coral #FF7A59, gold #E3B866, crimson #D7263D. Category icon hues: pink #E0457B, green #2FA35B, orange #E8701F, ochre #C98A12, blue #2B6FE8, red #D3273E, violet #7C4DDB. Error crimson #D3273E.

## 4. Components

- Matted cover: white mat ~4.5% of side, 17%-of-side radius, soft shadow, tilted 2–7°, flat field with bold geometric shapes and a heavy-capitals keyword.
- Drifting Collage: 8–13 matted covers on opening screens, overlapping and drifting.
- Cover Strip: matted covers + grey wells for days/members.
- Dawn phrase: one phrase per screen, dawn gradient text fill.
- Light/dark toggle: inverts the page.

## 5. Rules

- Don't use the dawn gradient on buttons, bars, icons, backgrounds, or on a second phrase.
- Don't colour the chrome: no tinted panels behind lists, no coloured buttons, no coloured chart bars.
- Don't tilt or shadow thumbnails inside list rows; tilt belongs to matted covers.
- Don't use grey placeholders, icon-in-tinted-tile, or circular initials in place of covers.
- Don't set headlines in Bold or Heavy, or use uppercase labels in chrome.
- Don't draw every cover as "small word + one disc".

## 6. Source Note

stringers.io, Daybreak Collage: https://stringers.io/styles/cards/daybreak-collage.md. MIT, Copyright (c) 2026 stringers.io. Tier S, mode light, variants light+dark per https://stringers.io/styles/index.tsv. Tokens are quoted from the card front matter; type, spacing, and the cover-ink table are quoted from the card body. The covers in the demo are drawn for the vault from the card's cover-ink values, not the card's art. No source images are copied into the repo.

## Learned

这套教了我什么：白房间里贴几张亮色海报就够了，关键是海报要叠着、跑出边缘，留一句话渐变就够了。
