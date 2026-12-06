---
version: 1
name: Tamaken 06 Deep Purple Pink
slug: tamaken-06-deep-purple-pink
kind: gradient-poster
mode: light+dark
mood: deep purple with cream and pink highlights
source: "Tamaken Design, Gradient Colors poster 06, shared by the user 2026-12-05"
colors:
  stop-0: "#FEDFCB"
  stop-50: "#391A77"
  stop-100: "#FCC2EB"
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

# Design System: Tamaken 06 Deep Purple Pink

Source: Tamaken Design, Gradient Colors poster 06, shared by the user 2026-12-05. Only the colour tokens were extracted. The source image is not redistributed here.

## 1. Visual Theme

A soft three-stop diagonal gradient, with a light highlight at one end, a mid tone in the middle, and a deep tone at the other end. The poster look adds a faint grain overlay. White headings on the gradient. Dark text only on the cream end.

Mood: deep purple with cream and pink highlights.

## 2. Color Palette

- Stop 0%: `#FEDFCB` - light highlight
- Stop 50%: `#391A77` - mid transition
- Stop 100%: `#FCC2EB` - deep base

CSS:

```css
background: linear-gradient(135deg, #FEDFCB 0%, #391A77 50%, #FCC2EB 100%);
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

这套教了我什么：05 和 06 两端一样，只换中间色，说明渐变的性格全在中间那一站。
