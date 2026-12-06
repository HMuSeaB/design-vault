---
version: 1
name: Flexoki Paper
slug: flexoki-paper
kind: color-system
mode: light+dark
mood: warm paper, calm, no AI purple-blue
source: "Flexoki, by Steph Ango, MIT. Shared via Leo (@double_burger_2) X post 2026-11-30, saved by the user 2026-12-01 as Flexoki-配色-去AI味.md"
colors:
  paper-light: "#FFFCF0"
  paper-dark: "#100F0F"
  text-light: "#100F0F"
  text-dark: "#CECDC3"
  red-light: "#AF3029"
  red-dark: "#D14D41"
  orange-light: "#BC5215"
  orange-dark: "#DA702C"
  yellow-light: "#AD8301"
  yellow-dark: "#D0A215"
  green-light: "#66800B"
  green-dark: "#879A39"
  cyan-light: "#24837B"
  cyan-dark: "#3AA99F"
  blue-light: "#205EA6"
  blue-dark: "#4385BE"
  purple-light: "#5E409D"
  purple-dark: "#8B7EC8"
  magenta-light: "#A02F6F"
  magenta-dark: "#CE5D97"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 32px, fontWeight: 700, lineHeight: 1.2 }
  body: { fontFamily: "system sans, sans-serif", fontSize: 16px, fontWeight: 400, lineHeight: 1.6 }
  caption: { fontFamily: "system sans, sans-serif", fontSize: 13px, fontWeight: 400, lineHeight: 1.4 }
spacing:
  margin: 24px
  section-gap: 24px
rounded:
  card: 8px
  button: 6px
---

# Design System: Flexoki Paper

Source: Flexoki, by Steph Ango, MIT. Full 50-950 scales are in the user's file `Flexoki-配色-去AI味.md`; this card keeps the working set only.

## 1. Visual Theme

Warm paper, not pure white. Light mode background is Paper #FFFCF0, dark mode background is Black #100F0F. Text is warm, never pure black on white or pure white on black. Accent colours are used by function only, one colour per meaning.

This is the anti-AI-slop base: it replaces the default bright-white plus purple-blue gradient that AI-generated pages fall back to.

## 2. Color Palette and Roles

| Colour | Light 600 | Dark 400 | Use |
|---|---|---|---|
| Red | #AF3029 | #D14D41 | Error / danger |
| Orange | #BC5215 | #DA702C | Main accent / button |
| Yellow | #AD8301 | #D0A215 | Warning / pending |
| Green | #66800B | #879A39 | Success |
| Cyan | #24837B | #3AA99F | Code / supporting data |
| Blue | #205EA6 | #4385BE | Link / info |
| Purple | #5E409D | #8B7EC8 | Constants / tags |
| Magenta | #A02F6F | #CE5D97 | Secondary marks / charts |

Neutral steps use the Paper / Black 50-950 scale for borders, secondary layers and muted text. Do not invent another grey.

## 3. Typography

- Titles: bold, warm ink, tight leading.
- Body: regular, warm ink, line height 1.6.
- Muted text: use the 600 step in light mode, 500 in dark mode.

## 4. Components

- Page: Paper background edge to edge, no gradient.
- Card: Paper 50 (#F2F0E5) in light mode, Black 950 (#1C1B1A) in dark mode, 8px radius, hairline border 100-200.
- Button: Orange 600 in light mode, Orange 400 in dark mode, white text.
- Link: Blue 600 / 400, no extra decoration beyond the colour.

## 5. Never

- Never use pure white #FFFFFF as a background or pure black as text.
- Never use a bright purple-blue gradient.
- Never use bright red #FF4444, bright orange #DD6B20, bright yellow #F59E0B, bright green #22C55E, bright cyan #06B6D4, bright blue #3B82F6, bright purple #A855F7 or bright pink #EC4899.
- Never use an accent colour outside its function in the table above.

## 6. Use for

Plain text areas, documentation pages, dashboards and any page that needs to stay readable. Pair with a Tamaken gradient only in a hero band or a card, never as a full-page gradient plus Flexoki text colours mixed at random.

## Learned

这套教了我什么：去 AI 味不用换色板，把底色换成暖纸白 #FFFCF0，紫蓝自己就退下去了。
