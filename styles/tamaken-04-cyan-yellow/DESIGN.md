---
version: 1
name: Tamaken 04 Cyan Yellow
slug: tamaken-04-cyan-yellow
kind: gradient-poster
mode: light
mood: bright cyan with a sunny yellow highlight
source: "Tamaken Design, Gradient Colors poster 04, shared by the user 2026-12-05"
colors:
  stop-0: "#FFE28D"
  stop-50: "#21A7CF"
  stop-100: "#D4FEFA"
  text-on-gradient: "#FFFFFF"
typography:
  hero-title: { fontFamily: "system sans, sans-serif", fontSize: 96px, fontWeight: 700, lineHeight: 1.0 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 48px, fontWeight: 500, lineHeight: 1.1 }
  body: { fontFamily: "system sans, sans-serif", fontSize: 16px, fontWeight: 400, lineHeight: 1.5 }
spacing:
  margin: 48px
  section-gap: 32px
rounded:
  card: 12px
  pill: 9999px
---

# Design System: Tamaken 04 Cyan Yellow

Source: Tamaken Design, Gradient Colors poster 04, shared by the user 2026-12-05. Only the colour tokens were extracted. The source image is not redistributed here.

## 1. Visual Theme

A soft three-stop diagonal gradient, with a light highlight at one end, a mid tone in the middle, and a deep tone at the other end. The poster look adds a faint grain overlay. White headings on the blue area. Dark text may sit on the pale ice end at bottom right.

Mood: bright cyan with a sunny yellow highlight.

## 2. Color Palette

- Stop 0%: `#FFE28D` - light highlight
- Stop 50%: `#21A7CF` - mid transition
- Stop 100%: `#D4FEFA` - deep base

CSS:

```css
background: linear-gradient(135deg, #FFE28D 0%, #21A7CF 50%, #D4FEFA 100%);
```

## 3. Typography

- Hero title: huge white sans, weight 700, tight leading, sentence case.
- Number label: medium white sans, for example "01" / "02" above the title.
- Small supporting text: white, regular weight, for example Japanese or English captions.
- Body copy on the gradient: white with a slight shadow when it sits on a busy part.

## 4. Components

- Hero: full-bleed gradient, white title left aligned, small number above it.
- Card: gradient background, 12px radius, white text, no border, no shadow.
- Button: darkest stop as the fill, white label, pill or 12px radius.
- Footer: darkest stop as the background, white text.

## 5. Never

- Never mix stops from different Tamaken gradients.
- Never invent a new middle stop.
- Never use the gradient for small text or thin lines.
- Never use pure white as a page background with this gradient; use the gradient itself, or pair it with Flexoki paper #FFFCF0 for the text area.

## 6. Use for

Hero background, poster background, card background. Pairs with Flexoki (styles/flexoki-paper/DESIGN.md) when a page needs a plain paper text area.

## Learned

这套教了我什么：黄蓝之间夹一口亮青，渐变就有了水汽。
