---
version: 1
name: Tamaken 01 Blue Pink Navy
slug: tamaken-01-blue-pink-navy
kind: gradient-poster
mode: light+dark
mood: calm blue with a pink highlight
source: "Tamaken Design, Gradient Colors poster 01, shared by the user 2026-12-05 (WeChat: Qichang IP Digital Marketing)"
colors:
  stop-0: "#FFCEE3"
  stop-50: "#678EC9"
  stop-100: "#262277"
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

# Design System: Tamaken 01 Blue Pink Navy

Source: Tamaken Design, Gradient Colors poster 01, shared by the user 2026-12-05 (WeChat: Qichang IP Digital Marketing). Only the colour tokens were extracted. The source image is not redistributed here.

## 1. Visual Theme

A soft three-stop diagonal gradient, with a light highlight at one end, a mid tone in the middle, and a deep tone at the other end. The poster look adds a faint grain overlay. White headings on the gradient. Dark text only on the light pink end.

Mood: calm blue with a pink highlight.

## 2. Color Palette

- Stop 0%: `#FFCEE3` - light highlight
- Stop 50%: `#678EC9` - mid transition
- Stop 100%: `#262277` - deep base

CSS:

```css
background: linear-gradient(135deg, #FFCEE3 0%, #678EC9 50%, #262277 100%);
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

这套教了我什么：粉蓝撞深蓝，粉色只负责开头亮一下，深蓝兜底，渐变才不会轻飘飘。
