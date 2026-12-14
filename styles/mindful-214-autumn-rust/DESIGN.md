---
version: 1
name: Mindful Palettes 214 Autumn Rust
slug: mindful-214-autumn-rust
kind: color-system
mode: light+dark
mood: rusty leaves, rain and cloudy skies; warm rust against misty teal-grey
source: "Alex Cristache (@AlexCristache) on X, #MindfulPalettes no. 214, https://x.com/AlexCristache/status/2132150236097421642 — colour names, hex values and contrast ratios read from the printed palette card; tokens only, no source image redistributed"
colors:
  background: "#FDFAF1"
  card: "#FDFAF1"
  element: "#1A0600"
  element-dim: "#4B7079"
  element-faint: "#B4C4C3"
  spicy-hue: "#994B35"
  solar-fusion: "#DC9F46"
  winter-storm: "#4B7079"
  misty-blue: "#B4C4C3"
  white-desert: "#FDFAF1"
  soy-sauce: "#1A0600"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 64px, fontWeight: 700, lineHeight: 1.05 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 14px, fontWeight: 500, lineHeight: 1.4 }
  body: { fontFamily: "system sans, sans-serif", fontSize: 16px, fontWeight: 400, lineHeight: 1.6 }
spacing:
  margin: 48px
  section-gap: 32px
  card-padding: 24px
rounded:
  card: 16px
  button: 9999px
  pill: 9999px
---

# Design System: Mindful Palettes 214 Autumn Rust

Source: Alex Cristache (@AlexCristache) on X, #MindfulPalettes no. 214,
https://x.com/AlexCristache/status/2132150236097421642. The author calls it
one of his favourite autumnal palettes in the series: rusty leaves, rain and
cloudy skies. Colour names, hex values and contrast ratios below are the
printed values from the palette card, not eyeballed. Only tokens were
extracted; the source images are not redistributed here.

## 1. Visual Theme

A six-colour autumn palette built on a warm/cool collision: terracotta rust
and mustard gold against misty blue-grey and deep teal-grey, held between a
warm cream white and a near-black deep brown. The application posters run
the same palette in both directions — nested arches, folded geometric
facets, architectural corner gradients and gradient circles, each in a dark
version and a light version. Flat colour and gradient are interchangeable
here; the palette, not the rendering, is the identity.

Mood: rusty leaves, rain and cloudy skies; warm rust against misty
teal-grey.

## 2. Color Palette

Printed values from the palette card, with the card's contrast ratios:

- White Desert: `#FDFAF1` - warm cream white, light ground and card fill (20.12:1)
- Misty Blue: `#B4C4C3` - misty blue-grey, cool transition bridge and pale ground (11.62:1)
- Winter Storm: `#4B7079` - deep teal-grey, cool balance, text on light (5.39:1)
- Solar Fusion: `#DC9F46` - mustard gold, warm focal accent, titles and marks on dark (9.09:1)
- Spicy Hue: `#994B35` - terracotta brown-red, warm focal accent (6.15:1)
- Soy Sauce: `#1A0600` - near-black deep brown, dark ground (19.62:1)

Roles, as used across the application posters:

- Grounds: Soy Sauce carries the dark posters, White Desert the light
  posters and cards, Misty Blue works as a cool pale ground of its own.
- Text: Winter Storm or Spicy Hue on light; Solar Fusion for titles, marks
  and numbering on dark; White Desert for body text on dark blocks.
- Accents: Solar Fusion and Spicy Hue are the only warm focal colours.
  Winter Storm is the cool counterweight. Misty Blue is the bridge that
  lets cream, gold and teal sit next to each other without a hard seam.

## 3. Gradients

Five recipes printed on the gradient application card:

```css
background: linear-gradient(180deg, #FDFAF1, #B4C4C3);
background: linear-gradient(180deg, #B4C4C3, #DC9F46);
background: linear-gradient(180deg, #B4C4C3, #4B7079);
background: linear-gradient(180deg, #B4C4C3, #DC9F46, #994B35, #1A0600);
background: linear-gradient(180deg, #994B35, #1A0600);
```

The long recipe is the signature: mist into gold into rust into near-black,
a whole autumn dusk in one ramp. Gradients always travel through Misty
Blue or end in Soy Sauce; no recipe jumps straight from cream to rust.

## 4. Typography

- Title: large bold sans, tight leading, Solar Fusion on dark grounds,
  Winter Storm or Spicy Hue on light.
- Label: medium sans for colour names, numbers and captions; the palette
  card sets names and hex values as quiet specimen text, never competing
  with the colour blocks.
- Body: regular sans, Soy Sauce on White Desert, White Desert on Soy Sauce.

## 5. Components

- Hero: full-bleed Soy Sauce or White Desert ground, nested arches or the
  long gradient as the one visual event, title in the opposite temperature.
- Card: White Desert fill on a Misty Blue or Soy Sauce ground, 16px radius,
  no border, no shadow.
- Button: Spicy Hue fill with White Desert label, pill; on dark grounds
  Solar Fusion fill with Soy Sauce label.
- Swatch row: six flat blocks in card order, name and hex under each,
  contrast ratio as the small print.

## 6. Never

- Never add a seventh colour; the warm/cool balance is exact at six.
- Never use pure white or pure black; White Desert and Soy Sauce are the
  extremes, and both are warm.
- Never put Solar Fusion body text on White Desert; gold is for titles and
  marks on dark, or large display on light.
- Never run a gradient from cream straight to rust; pass through Misty
  Blue, as every printed recipe does.
- Never mix this palette's rust or gold with another style's warm accent.

## 7. Use for

Autumnal landing pages, editorial posters, palette/specimen pages, and any
page that needs warm focal colour disciplined by a cool grey-teal field.
Works as a full light+dark system: swap Soy Sauce and White Desert grounds
and the palette holds.

## Learned

这套教了我什么：冷暖对撞能成立靠中间的雾蓝灰做桥，渐变永远先经过它再到锈色，顺序就是规矩。
