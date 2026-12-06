---
version: 1
name: Candy Wheel
slug: candy-wheel
kind: motion
mode: dark
mood: candy plastic pocket player, click-wheel ring, 5 shell colours
source: "stringers.io, Candy Wheel card, https://stringers.io/styles/cards/candy-wheel.md (MIT, Copyright (c) 2026 stringers.io). Tier B, mode dark, variants light+dark, from https://stringers.io/styles/index.tsv"
colors:
  background: "#141414"
  card: "#16161A"
  element: "#F4F4F4"
  element-dim: "#A9A9A9"
  element-faint: "#2E2E34"
  accent: "#F5D442"
  body-cyan: "#08A8E0"
  body-magenta: "#C01868"
  body-grape: "#6E2276"
  body-lime: "#A0D068"
  body-gunmetal: "#6E6A6C"
  on-body: "#FFFFFF"
  on-body-ink: "#1F2224"
typography:
  title: { fontFamily: "Pixel Mono, monospace", fontSize: 32px, fontWeight: 400, lineHeight: 1.1 }
  label: { fontFamily: "SF Pro, system sans, sans-serif", fontSize: 13px, fontWeight: 400, lineHeight: 1.3 }
  number: { fontFamily: "Pixel Mono, monospace", fontSize: 30px, fontWeight: 400, lineHeight: 1.1 }
spacing:
  grid-gap: 16px
  card-padding: 24px
rounded:
  card: 44px
  button: 9999px
  pill: 9999px
---

# Design System: Candy Wheel

Source: stringers.io, Candy Wheel card: https://stringers.io/styles/cards/candy-wheel.md (MIT, Copyright (c) 2026 stringers.io). Tier B, mode dark, variants light+dark (from the stringers index). A candy plastic pocket player: one near-black display window, one 200pt click-wheel ring that does all the navigating, five shell colours. The device face is single-mode — dark inside the window, body hue outside, unchanged by system appearance; only settings pages follow light/dark.

## 1. Visual Theme

Candy plastic shells (cyan, magenta, grape, lime, gunmetal) around a near-black window #16161A. Pixel Mono headlines, SF Pro for the rest. The window is split: half picture, half readout. Everything is tactile: ridged capsule toggles, pearly centre key, 5 body-colour swatch circles.

## 2. Motion Principles

- The ring is the navigation: ring rotation ticks rows (one tick per row), the centre key confirms, caps label on top, ◀ ▶ at the sides, ▶II below.
- All main actions live on the ring. There is no tab bar.
- Toggles are ridged capsules; the meter is a row of 1px cells.

## 3. Colour Palette and Roles

- Background #141414: settings canvas (dark).
- Card #16161A: the display window.
- Element #F4F4F4: window text.
- Element-dim #A9A9A9: window secondary text.
- Element-faint #2E2E34: window hairline.
- Accent #F5D442: yellow, the only accent hue.
- Body cyan #08A8E0, magenta #C01868, grape #6E2276, lime #A0D068, gunmetal #6E6A6C: the five shell colours.
- On-body #FFFFFF, on-body ink #1F2224: text on the shell.
- Ring tints (from the card): cyan → ice #A8DDF5, magenta → candy pink #F4B4D0, grape → lime #A0D068, gunmetal → magenta #C01868. No tint is given for the lime shell; its ring stays on-body white.
- Destructive #F04848: coral is destructive-only, never an accent.

## 4. Components

- Click-wheel ring: 200pt disc, 84pt pearly centre key, caps label on top, ◀ ▶ at sides, ▶II below. Drag around the ring (or use the side keys) to tick through rows; press the centre key to play/pause.
- Display window: one near-black window, split half picture / half readout. Never show more than one display window.
- Shell switcher: 5 body-colour swatch circles; switching the shell recolours the device body and the ring tint.
- Settings rows: light canvas #F9F9F9 (light) / #141414 (dark), well #EBEAEA / #262626, key button #F2F1EE, save bar #3A3A3A.

## 5. Rules

- Never use body gradients.
- Never add a tab bar; the ring navigates.
- Never use frosted blur. Never blur pixel art.
- Never show more than one display window.
- Never let ornaments cover the ring or the window.
- Don't add accent hues; coral is destructive-only.

## 6. Source Note

stringers.io, Candy Wheel: https://stringers.io/styles/cards/candy-wheel.md. MIT, Copyright (c) 2026 stringers.io. Tier B, mode dark, variants light+dark per https://stringers.io/styles/index.tsv. Tokens are quoted from the card; the ring tints are quoted from the card body. No source images are copied into the repo.

## Learned

这套教了我什么：一个转盘就能当全部导航，靠的是每转一格就切一行，确认键永远在正中间。
