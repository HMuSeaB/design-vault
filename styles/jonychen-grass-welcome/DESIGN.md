---
version: 1
name: JonyChen Grass Welcome
slug: jonychen-grass-welcome
kind: motion
mode: light
mood: hand-drawn grass field, Welcome revealed by pale sparse blades, quiet onboarding card
source: "JonyChen95 on X, onboarding design for the Kaikou Tu read-aloud extension, https://x.com/JonyChen95/status/2132042479646151064 (posted 2026-12-13). Tokens and principles only, credited to the author; no source image or code copied, demo code written for this vault. Hex values are eyeballed approximations from the post's video frames, interaction physics is an original reconstruction."
colors:
  background: "#ECEAE2"
  card: "#F7F6F2"
  element: "#1A1C1A"
  element-dim: "#6E7268"
  element-faint: "#B9BCB0"
  grass-deep: "#0D6E2F"
  grass-mid: "#128A3A"
  grass-bright: "#9FD41F"
  grass-sun: "#E3E64A"
  glyph-pale: "#EEF3D8"
  highlight: "#8FE3A8"
  button: "#141614"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 20px, fontWeight: 700, lineHeight: 1.35 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 13px, fontWeight: 400, lineHeight: 1.7 }
  glyph: { fontFamily: "ui-rounded, system sans, sans-serif", fontSize: 64px, fontWeight: 800, lineHeight: 1.0 }
spacing:
  card-padding: 28px
  section-gap: 18px
rounded:
  card: 36px
  button: 9999px
  pill: 6px
---

# Design System: JonyChen Grass Welcome

Source: JonyChen95 on X, an onboarding popup for the Kaikou Tu (开口兔) select-to-read-aloud browser extension: https://x.com/JonyChen95/status/2132042479646151064. The card floats over a dimmed English article. All of the emotion is spent in the top half — a hand-drawn grass field you can brush with the pointer — and the information half underneath stays quiet black, white and grey. Hex values below are eyeballed from the video frames (approximate, not sampled from source assets); the interaction is an original reconstruction of the observed behaviour, not the author's code.

## 1. Visual Theme

Warm white card #F7F6F2, radius 36px, soft shadow, centred over a low-contrast article page. The top ~42% of the card is a dense field of thin hand-drawn grass strokes, deep green #0D6E2F and #128A3A rising to yellow-green #9FD41F and #E3E64A, with sunlit yellow-green patches pooling at the lower-left and lower-right. The strokes read as crayon or pastel: thousands of individual blades with grain, never a smooth vector gradient. The bottom half is deliberately plain: one green highlight chip, one bold title, grey small print, one black capsule button. Nothing down there competes with the grass.

## 2. The Welcome Glyph

"Welcome" is not printed on the grass. It is revealed by the grass itself: inside the letterforms the blades grow pale cream #EEF3D8 and sparse, as if the word were mown short or blown open, so the glyph edges are fuzzy and dissolve into the surrounding field. Implementation: render the word in a heavy rounded font onto an offscreen canvas, sample that mask per blade, and let the mask value drive each blade's colour (deep green to pale cream) and density (full to sparse). Blades near the glyph boundary blend, which is what makes the edge furry instead of clipped. The glyph font is round and chunky, slightly hand-drawn in feel, centred in the field.

## 3. Grass Field Construction

- Tens of thousands of thin tapered strokes on canvas, each blade a short quadratic curve leaning with its own phase. Colour is picked per blade from the deep-to-sun ramp, biased by position: darker at the top, sunlit patches low-left and low-right, plus per-blade jitter so no two neighbours match.
- Grain over everything: slight alpha variation per stroke, a few pale and dark specks. If it looks like a CSS gradient, it is wrong.
- The field's top edge follows the card's rounded corners. The bottom edge is not a straight cut: blade tips hang at uneven lengths into the white area, and one small tuft left of centre hangs deeper than the rest as a visual anchor above the highlight chip.
- Blade count adapts to area and devicePixelRatio; the field is fully procedural, no image assets.

## 4. Motion Principles

- Brushing is the toy: pointer or finger moving through the grass bends blades away along the pointer's direction and speed, parting the field like a hand through real grass. On release each blade springs back with a slight overshoot, and a faint ripple keeps travelling outward through neighbours.
- Idle wind: a slow sine wind field keeps the whole field swaying gently, waves crossing left to right, amplitude small enough that the glyph stays readable.
- On open, a virtual cursor automatically brushes one loop through the field (about 3 seconds) so the interaction is discovered without instructions; clicking the grass replays the demonstration. Real pointer input interrupts the demo immediately.
- Touch drag brushes the same way. `prefers-reduced-motion` disables the auto demo and wind, leaving a still field that still responds to direct brushing.
- Physics feel: bend is proportional to pointer velocity with gaussian falloff around the pointer, spring return is under-damped once, not a repeated wobble.

## 5. Colour Palette and Roles

- Background #ECEAE2: the dimmed article page behind the card.
- Card #F7F6F2: warm white card body.
- Element #1A1C1A: title ink and the black capsule button.
- Element-dim #6E7268: privacy small print.
- Element-faint #B9BCB0: hairlines, article text behind the card.
- Grass-deep #0D6E2F and grass-mid #128A3A: the field's body greens.
- Grass-bright #9FD41F and grass-sun #E3E64A: sunlit patches and blade tips.
- Glyph-pale #EEF3D8: the pale sparse blades that reveal "Welcome".
- Highlight #8FE3A8: the selected-word chip under the field, echoing a text selection.
- Button #141614: the agree capsule, white text.

## 6. Components

- Highlight chip: pale green #8FE3A8 rounded rect, black "Welcome" text, a thin text-caret bar at its right edge, mimicking a just-selected word in the article.
- Title: 欢迎使用！划选英文单词，即可自动朗读 — bold, ~20px, centred.
- Small print: grey, centred, ~13px, line-height 1.7, the privacy note with 《用户协议》 and 《隐私政策》 underlined.
- Primary button: black capsule, white text 同意并进入 →, full pill radius, slight scale on hover and press. Clicking settles the card into a done state （已进入，划选任意英文单词试试） with a way to reset and replay the onboarding.
- Layout: everything in the information half is centre-aligned; generous white space between chip, title, small print and button.

## 7. Never

- Never fake the field with a smooth green gradient, a blurred photo, or a few decorative SVG blades — it must be thousands of individual strokes with grain.
- Never print "Welcome" as white text on top of the grass; the glyph only exists as pale sparse blades, fuzzy edge included.
- Never straight-cut the field's bottom edge; tips hang unevenly and the anchor tuft stays.
- Never let the information half borrow the grass colours beyond the single highlight chip; no green title, no green button.
- Never make the wind so strong the glyph dissolves, and never loop a bounce on the button or card.
- Never copy the author's artwork, screenshots or code into a build; rebuild the behaviour from these tokens and credit JonyChen95 with the source link.
