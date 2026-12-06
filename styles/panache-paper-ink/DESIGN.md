---
version: 1
name: Panache Paper and Ink
slug: panache-paper-ink
kind: technique
mode: light+dark
mood: ruled, grid or dot paper, ink with wobble and depth
source: "Simon (SXP-Simon), Panache handwriting workbench, https://github.com/SXP-Simon/Panache — paper and ink values read from the repo's public files (see sections 4 and 5 for file sources). AGPL-3.0-only: no code, fonts, images, or screenshots are copied; this style is an original rebuild from the documented values, written in vault-native vanilla CSS/JS"
colors:
  background: "#F8F5EB"
  card: "#FFFDF7"
  element: "#2D2928"
  element-dim: "#625D58"
  element-faint: "#D6CFC5"
  plum: "#644B65"
  leaf: "#42573C"
  gilt: "#B6A178"
  line: "#D6CFC5"
  gold: "#C9A227"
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

# Design System: Panache Paper and Ink

Source: Simon (SXP-Simon), Panache — an open-source handwriting workbench that lays out poems, notes, and equations as handwritten pages on paper. The repo is AGPL-3.0-only, so nothing is copied from it: no code, no fonts, no screenshots. Every value below was read from the repo's public files (named in sections 4 and 5) and the demo is written from scratch for this vault. This style is the paper-and-ink half of the workbench: four paper templates, four ink parameters, and the live handwriting specimen — the part that makes a page look handwritten rather than typeset.

## 1. Visual Theme

Ivory paper (#F8F5EB) with a brighter sheet (#FFFDF7), near-black ink (#2D2928), and a hairline (#D6CFC5) that carries the whole structure. The paper does the work: ruled lines, a grid, or dots set the rhythm, and the ink just follows them. Nothing else decorates the page. A gilt rule (#B6A178) and a plum link (#644B65) are the only other colours; the seed colours of the three themes stay out of this style on purpose.

## 2. Motion Principles

The ink does not move. Handwriting is the record of a motion that already happened; replaying it would turn a page into a performance. The controls move the ink's parameters instead: change the paper, and the same line re-flows onto new lines; change the ink, and the same words get heavier, softer, or more uneven. Every change is instant and the result stays still.

## 3. The Paper

- Four templates (`app/lib/models/settings.dart`, `PaperStyle`): blank, ruled, grid, dots. Ruled is the default: an underline under every line. Grid and dots are named patterns; blank is plain paper.
- Notebook preset (`Settings.notebook()`): a portrait exercise-book page, 1600 x 2200, font size 70, margins 80 / 80 / 100 / 100, line spacing 120. The usable area targets about twenty CJK characters and sixteen lines.
- Photo paper: the workbench also writes on a photo of real paper. Its detector searches angles up to about 12.5 degrees, deskews the sheet, and the writing follows the detected lines and the camera's perspective (`app/lib/services/paper_background.dart`, README).
- Ruled-line colour: the site's line token #D6CFC5. The engine draws the lines; no separate ruled-line hex is on file, so the site token is the documented value.

## 4. The Ink

- Four parameters (`app/lib/models/render_parameter.dart`, `inkParameters`): opacity 浓淡, default 100 (max 100); stroke thickness 笔画粗细, default 0 (range -2 to +2); edge softness 边缘柔化, default 0 (max 2); ink variation 墨色扰动 (`ink_depth_sigma`), default 30.
- Wobble: the engine perturbs each glyph — horizontal sigma 3, vertical sigma 3, rotation sigma 0.05 radians — plus font-size sigma 2 and word-spacing sigma 2. Strokes are as wide as the body text, with a slight hand-drawn wobble (README).
- Specimen: the workbench compares handwriting fonts in a live specimen — one trial sentence, rendered in each font side by side (`app/lib/widgets/font_specimen_preview.dart`). The demo's specimen row is the same idea: one line, three paper templates, one ink.
- Type: body in LXGW WenKai with a 1.8 line height; headings in Playfair Display. The demo falls back to Georgia/serif because this vault ships no webfonts.

## 5. Dark Variant (documented, same tokens)

- Surfaces turn near-black and neutral: paper #222223, sheet #2B2A2B, ink #F1ECE3, muted #C0BAB2, plum #D4B9D6, leaf #C0CEB4, gilt #95866C, line #504B4B, wash #292829 (`website/static/atelier.css`, the dark half of each `light-dark()` pair).
- Ink on dark paper is the light ink #F1ECE3 at the same opacity and thickness; the ruled lines use the dark line #504B4B. The demo page shows the light variant; the toggle in the demo switches the specimen to these dark values.

## 6. Never

- Never copy Panache's code, fonts, or screenshots. The repo is AGPL-3.0: tokens and principles only, re-implemented here.
- Never animate the handwriting. The wobble is baked into the glyphs, not played back.
- Never use a theme seed in this style. Paper and ink carry it; the seed belongs to the three theme styles.
- Never invent a ruled-line colour. The site's line token is the documented value.
- Never describe the app's export, TeX packages, or MCP setup here. This style is paper and ink only.

## 7. Use for

Notes, worksheets, and letters — anywhere the page should feel handwritten: pick a paper template, set the four ink parameters, and let the wobble do the rest. Pairs with the three theme styles (styles/panache-iris/DESIGN.md, styles/panache-celadon/DESIGN.md, styles/panache-coral-rose/DESIGN.md) for the seed colour on headings and dots.

## Learned

这套教了我什么：手写感不在字体，在纸纹加墨色扰动，横平竖直的字抖一点才像人写的。
