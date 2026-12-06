---
version: 1
name: Panache Iris
slug: panache-iris
kind: color-system
mode: light+dark
mood: Art Nouveau workbench in wisteria, ivory paper, gold wave divider
source: "Simon (SXP-Simon), Panache handwriting workbench, https://github.com/SXP-Simon/Panache — theme values read from the repo's public files (see sections 4 and 5 for file sources). AGPL-3.0-only: no code, fonts, images, or screenshots are copied; this style is an original rebuild from the documented values, written in vault-native vanilla CSS/JS"
colors:
  background: "#F8F5EB"
  card: "#FFFDF7"
  element: "#2D2928"
  element-dim: "#625D58"
  element-faint: "#D6CFC5"
  seed: "#8B6DB5"
  secondary: "#2D5016"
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

# Design System: Panache Iris

Source: Simon (SXP-Simon), Panache — an open-source handwriting workbench that lays out poems, notes, and equations as handwritten pages on paper. The repo is AGPL-3.0-only, so nothing is copied from it: no code, no fonts, no screenshots. Every value below was read from the repo's public files (named in sections 4 and 5) and the demo is written from scratch for this vault. Iris is the workbench's default theme: its seed is wisteria, its secondary is forest green, and it is the first of the three Art Nouveau presets (Iris, Celadon, Coral Rose). The workbench has five palettes in total; the other two, Indigo Copper (#355780 / #995C40) and Amber Azurite (#845B23 / #486D76), are picker options, not Art Nouveau presets, and are not built as styles here.

## 1. Visual Theme

Warm ivory paper (#F8F5EB) with a brighter sheet (#FFFDF7) on it, near-black ink (#2D2928), and wisteria (#8B6DB5) used sparingly: headings, the active seed dot, the wave divider's blossom. The Art Nouveau grammar is restrained: one wave divider, one gold rule, one five-petal blossom, and nothing else floral. Cards are large and soft (32px radius, hairline outline, no shadow in dark mode, elevation 2 in light mode). Buttons and chips are stadium pills. The whole page reads like a letterpress specimen, not a dashboard.

## 2. Motion Principles

There is almost no motion. The workbench is a paper tool: the page is the content, and animation would only get between the reader and the ink. The one moving part is the appearance switch (light/dark/system), which swaps the token set at once — no fade, no slide. Reduced motion changes nothing, because nothing moves in the first place.

## 3. The Workbench

- Paper and sheet: the field is paper #F8F5EB; the working sheet is #FFFDF7 with a 1px line-colour (#D6CFC5) border and a 32px radius.
- Ink and muted text: body ink #2D2928, secondary text #625D58, hairlines #D6CFC5.
- Seed and secondary: wisteria #8B6DB5 is the primary seed (the default theme colour); forest #2D5016 is the secondary (sliders, chips, the second seed dot).
- Gold: #C9A227 is the Nouveau gold — the blossom's centre. The wave is drawn in gilt #B6A178, the site's rule gold, and the blossom petals take the theme seed. (In the app the divider's stroke is the outline variant and its petals are the secondary; the demo uses the documented site golds instead.)
- Plum and leaf: plum #644B65 is the link and focus colour; leaf #42573C is the button fill and the eyebrow colour.
- Type: headings in Playfair Display (36px/1.25/700 for the large headline, 60px/1.1/700 for display), body in LXGW WenKai with a 1.8 line height. The demo falls back to Georgia/serif because this vault ships no webfonts.

## 4. Colour Values and Where They Came From

- Seed #8B6DB5 and secondary #2D5016: `app/lib/widgets/theme_color_editor.dart`, the Iris palette pair, and `app/lib/theme/handwriting_palette.dart` (`defaultThemeColor = NouveauColors.wisteria`, `defaultSecondaryThemeColor = NouveauColors.forest`).
- Gold #C9A227, ivory #F5F0E1, forest #2D5016, wisteria #8B6DB5: `app/lib/theme/nouveau_ornament.dart`, `NouveauColors`.
- Paper #F8F5EB, sheet #FFFDF7, ink #2D2928, muted #625D58, plum #644B65, leaf #42573C, gilt #B6A178, line #D6CFC5: `website/static/atelier.css`, the `:root` light values.
- The site's display swatch for Iris is the same #8B6DB5 (`atelier.css`, `.iris`).

## 5. Dark Variant (documented, same tokens)

- Primary becomes moon iris #C8BAFF and secondary becomes night sage #BDCAAB (`handwriting_palette.dart`: when the seed is the default wisteria, dark mode swaps to `NouveauColors.moonIris` and `NouveauColors.nightSage`). Tertiary in dark mode is #B8A982.
- Surfaces turn near-black and neutral: paper #222223, sheet #2B2A2B, ink #F1ECE3, muted #C0BAB2, plum #D4B9D6, leaf #C0CEB4, gilt #95866C, line #504B4B, wash #292829 (`atelier.css`, the dark half of each `light-dark()` pair).
- Dark surfaces stay neutral on purpose: the palette code clamps surface saturation to 0.035 in dark mode (0.085 in light), so the hue is only a trace on large areas and the seed stays on small interactive elements.
- The demo page shows the light variant; the toggle in the demo switches the specimen to these dark values.

## 6. Never

- Never copy Panache's code, fonts, or screenshots. The repo is AGPL-3.0: tokens and principles only, re-implemented here.
- Never use the seed as a field colour. Wisteria is a seed for small elements (headings, dots, the blossom); large surfaces stay neutral ivory paper.
- Never add a second floral motif. One wave divider with one blossom is the whole Nouveau grammar; more flowers turn the workbench into wallpaper.
- Never invent a fourth or fifth theme for this style. The other two palettes (Indigo Copper, Amber Azurite) are separate picker options, not part of Iris.
- Never animate the paper. The workbench is still by design; the appearance switch is instant.

## 7. Use for

Manuscript pages, poetry specimens, notes, and letters — anywhere the page should feel like ivory paper with one wisteria accent, not like an app screen. Pick the seed for headings and the active dot only; keep everything else paper, ink, and gold. Pairs with styles/panache-paper-ink/DESIGN.md for the paper templates and ink controls.

## Learned

这套教了我什么：种子色只上小元素，大面积保持中性纸面，克制本身就是风格。
