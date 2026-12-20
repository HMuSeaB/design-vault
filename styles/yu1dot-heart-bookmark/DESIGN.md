---
version: 1
name: yu1dot Heart & Bookmark
slug: yu1dot-heart-bookmark
kind: motion
mode: light
mood: six blush-pink rounded cards on a white 640x640 stage; three heart like animations above, three top-anchored bookmark animations below
source: "yui. (@yu1dot), 2026-12-19 Heart & Bookmark 6-control motion showcase (reconstructed via 60fps frame-diff energy analysis and local crop measurement)"
colors:
  background: "#FFFFFF"
  card: "#FDEAEC"
  element: "#E9295A"
  element-dim: "#F39EB4"
  element-faint: "#F9D4DC"
  accent: "#E9295A"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "Noto Sans JP, system sans, sans-serif", fontSize: 13px, fontWeight: 700, lineHeight: 1 }
spacing:
  stage-size: 640px
  grid-gap: 24px
  card-padding: 24px
rounded:
  card: 22px
  button: 9999px
  pill: 9999px
---

# Design System: yu1dot Heart & Bookmark

Source: yui. (@yu1dot), 2026-12-19 Heart & Bookmark 6-control showcase. Geometry, palette, clipping boundaries, and 60fps motion energy timing were measured from the reference capture and rebuilt cleanly in SVG + CSS keyframes.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), responsive via container query scale `scale(calc(100cqi / 640px))`.
- **3×2 Card Grid**: 3 columns × 2 rows of `181px × 181px` cards (`gap: 24px`, `border-radius: 22px`, fill `#FDEAEC`), centered inside the stage (`591px × 386px`).
- **Clipping Discipline**:
  - Top row (Hearts): `overflow: visible` so confetti dots and floating balloon hearts escape card edges naturally.
  - Bottom row (Bookmarks): `overflow: hidden` so top-anchored bookmarks slide out of the top edge, slash arcs clip cleanly to the rounded card, and horizontal wrap-around dashes enter/exit cleanly.
- **Resting Icons**:
  - Heart: `96px × 83px` (`#E9295A` `7.5px` round stroke on `120×104` viewBox), optically centered.
  - Bookmark: `81px × 119px` (`#E9295A` `7px` round stroke on `92×134` viewBox), anchored flush to the top edge (`top: -2px`) with a shallow rounded swallowtail notch.

## 2. Colour Palette and Roles

- `#FFFFFF`: outer stage ground.
- `#FDEAEC`: blush-pink card fill and arc-slash cutout mask.
- `#E9295A`: primary ink for outlines, solid active fills, X-charge lines, and arc slash.
- `#F7D154`: gold starburst rays, 4-point sparkles, and first cascade layer (`#E8B931`).
- `#EB863D`: warm orange second cascade layer in Bookmark 1.
- `#FF4F82` / `#5EC96B` / `#5BB7F5`: multi-wave confetti dots in Heart 1.
- `#F9B8C8`: translucent floating balloon hearts in Heart 2.

## 3. Six-Control Motion Spec (60fps Energy-Verified)

| Cell | Mechanism | Duration | Key Beats & Pauses |
|---|---|---|---|
| **H1 · Confetti Ripple** | Core fill + elastic pop + 3 radial dot waves + outer pink ring | `~780ms` | `0–110ms` inner heart fill → `220ms` peak `1.42×` pop → 3 staggered confetti waves (pink 3-pt, green/gold 4-pt, sky-blue 4-pt) + expanding thin ripple ring |
| **H2 · Balloon Hearts** | Over-inflate hold + heart-shaped ripple + 7 drifting mini hearts | `~1450ms` | `0–200ms` swell to `1.44×` with ~45ms apex hold → snap-back emits heart-shaped outline ripple → 7 translucent blush hearts drift upward with gentle sway |
| **H3 · Cross Charge** | Converging X-cross charge + apex pause + 8-ray gold burst | `~980ms` | `0–190ms` 4 diagonal lines converge into core (brief hold) → `310ms` peak `1.40×` pop → 8 golden radial rays shoot to card corners and shrink to dots |
| **B1 · Tri-Color Drop** | Pull-down anticipation + retract up + gold/orange/crimson cascade + 4 sparkles | `~1650ms` | `0–180ms` downward tug hold → `390ms` retract above top edge → gold (`430ms`), orange (`540ms`), crimson (`650ms`) bookmarks drop in sequence + 4 staggered gold 4-pt stars |
| **B2 · Arc Slash** | Concentric corner crescent sweep + swung-in crimson bookmark + sheen | `~1280ms` | `0–420ms` 3-layer concentric circles from top-left form a sweeping crimson crescent → `400–860ms` solid bookmark swings in from `-24deg` to upright → `880–1250ms` diagonal white sheen sweeps across |
| **B3 · Wrap-Around Dash** | Top-compress hold + dash out left + enter solid from right + top-bump expand | `~1380ms` | `0–290ms` compress upward to ~58% height + brief hold → `310–740ms` detach and dash left out of card → `740–1060ms` re-enter solid from bottom-right and bump top edge → `1060–1360ms` elastic extend to 100% |
