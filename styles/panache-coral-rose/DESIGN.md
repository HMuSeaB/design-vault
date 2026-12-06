---
version: 1
name: Panache Coral Rose
slug: panache-coral-rose
kind: color-system
mode: light+dark
mood: dusty rose seed, warm paper, soft coral workbench
source: "Simon (SXP-Simon), Panache handwriting workbench, https://github.com/SXP-Simon/Panache — theme values read from the repo's public files (see sections 4 and 5 for file sources). AGPL-3.0-only: no code, fonts, images, or screenshots are copied; this style is an original rebuild from the documented values, written in vault-native vanilla CSS/JS"
colors:
  background: "#F8F5EB"
  card: "#FFFDF7"
  element: "#2D2928"
  element-dim: "#625D58"
  element-faint: "#D6CFC5"
  seed: "#924E56"
  secondary: "#597C70"
  gold: "#C9A227"
  plum: "#644B65"
  leaf: "#42573C"
  gilt: "#B6A178"
  ivory: "#F5F0E1"
typography:
  title: { fontFamily: "Playfair Display, Georgia, serif", fontSize: 36px, fontWeight: 700, lineHeight: 1.25 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 13px, fontWeight: 400, lineHeight: 1.3 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 20px, fontWeight: 700, lineHeight: 1.2 }
spacing:
  grid-gap: 16px
  card-padding: 24px
rounded:
  card: 32px
  button: 9999px
  pill: 9999px
---

# Design System: Panache Coral Rose

Source: Simon (SXP-Simon), Panache — an open-source handwriting workbench that lays out poems, notes, and equations as handwritten pages on paper. The repo is AGPL-3.0-only, so nothing is copied from it: no code, no fonts, no screenshots. Every value below was read from the repo's public files (named in sections 4 and 5) and the demo is written from scratch for this vault. Coral Rose is the third of the three Art Nouveau presets (Iris, Celadon, Coral Rose). Its seed is a dusty rose (#924E56) with a muted sage secondary (#597C70).

## 1. Visual Theme

The same ivory paper (#F8F5EB) and sheet (#FFFDF7) as Iris and Celadon, but the accent turns warm and soft: dusty rose (#924E56) for headings and the active dot, muted sage (#597C70) for the secondary. The page feels like dried petals on paper — warmer than Celadon, softer than Iris. Cards keep the same 32px radius and hairline outline; buttons stay stadium pills; the wave divider and blossom keep the same geometry, recoloured in the new seed.

## 2. Motion Principles

There is almost no motion. The workbench is a paper tool: the page is the content, and animation would only get between the reader and the ink. The one moving part is the appearance switch (light/dark/system), which swaps the token set at once — no fade, no slide. Reduced motion changes nothing, because nothing moves in the first place.

## 3. The Workbench

- Paper and sheet: the field is paper #F8F5EB; the working sheet is #FFFDF7 with a 1px line-colour (#D6CFC5) border and a 32px radius.
- Ink and muted text: body ink #2D2928, secondary text #625D58, hairlines #D6CFC5.
- Seed and secondary: coral rose #924E56 is the primary seed; sage #597C70 is the secondary (sliders, chips, the second seed dot).
- Gold: #C9A227 is the Nouveau gold — the blossom's centre. The wave is drawn in gilt #B6A178, the site's rule gold, and the blossom petals take the theme seed. (In the app the divider's stroke is the outline variant and its petals are the secondary; the demo uses the documented site golds instead.)
- Plum and leaf: plum #644B65 is the link and focus colour; leaf #42573C is the button fill and the eyebrow colour.
- Type: headings in Playfair Display (36px/1.25/700 for the large headline, 60px/1.1/700 for display), body in LXGW WenKai with a 1.8 line height. The demo falls back to Georgia/serif because this vault ships no webfonts.

## 4. Colour Values and Where They Came From

- Seed #924E56 and secondary #597C70: `app/lib/widgets/theme_color_editor.dart`, the Coral palette pair.
- Gold #C9A227, ivory #F5F0E1: `app/lib/theme/nouveau_ornament.dart`, `NouveauColors`.
- Paper #F8F5EB, sheet #FFFDF7, ink #2D2928, muted #625D58, plum #644B65, leaf #42573C, gilt #B6A178, line #D6CFC5: `website/static/atelier.css`, the `:root` light values.
- Note the two coral roses in the repo: the site's display swatch is #A6666D (`atelier.css`, `.coral`), a lighter rose used as the site's dot; the app's actual theme seed is the deeper #924E56. This style uses the app seed; the site swatch is recorded here so the difference is not mistaken for an error.

## 5. Dark Variant (documented, same tokens)

- Surfaces turn near-black and neutral: paper #222223, sheet #2B2A2B, ink #F1ECE3, muted #C0BAB2, plum #D4B9D6, leaf #C0CEB4, gilt #95866C, line #504B4B, wash #292829 (`atelier.css`, the dark half of each `light-dark()` pair).
- Dark primary: unlike Iris, Coral Rose has no fixed dark seed in the repo. The palette code runs non-default seeds through Material's dark scheme (`ColorScheme.fromSeed` with the same seed), so the dark primary is seed-derived, not a hex on file — do not invent one. The demo's dark toggle uses the documented dark surfaces with the light seed kept for the heading, and says so on the page.
- Dark surfaces stay neutral on purpose: the palette code clamps surface saturation to 0.035 in dark mode (0.085 in light), so the hue is only a trace on large areas and the seed stays on small interactive elements.
- The demo page shows the light variant; the toggle in the demo switches the specimen to these dark values.

## 6. Never

- Never copy Panache's code, fonts, or screenshots. The repo is AGPL-3.0: tokens and principles only, re-implemented here.
- Never use the seed as a field colour. Coral rose is a seed for small elements (headings, dots, the blossom); large surfaces stay neutral ivory paper.
- Never substitute the site's display swatch #A6666D for the app seed #924E56. The swatch is the site's dot; the seed is the theme.
- Never invent a dark-mode seed hex for Coral Rose. The repo derives it from the seed; record that instead of guessing.
- Never animate the paper. The workbench is still by design; the appearance switch is instant.

## 7. Use for

Manuscript pages, poems, and letters where the accent should feel warm and soft — dried petals, not a flower. Same paper and type as Iris and Celadon, only the seed changes; that is the point of the palette system. Pairs with styles/panache-paper-ink/DESIGN.md for the paper templates and ink controls.

## Learned

这套教了我什么：同一套纸和字，只换种子色就是另一套主题，克制的系统比堆装饰走得远。
