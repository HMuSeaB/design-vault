---
version: 1
name: yu1dot Motions 68
slug: yu1dot-motions-68
kind: motion
mode: light
mood: the only colourful work on page 3 — traffic-light buttons, countdown 3-2-1, page cards, mutual follow, action sheet, progress bar
source: "yui. (@yu1dot), yui540.com/motions #68, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
colors:
  background: "#F5F5F5"
  card: "#FFFFFF"
  element: "#555555"
  element-dim: "#666666"
  element-faint: "#E0E0E0"
  accent: "#FF6B6B"
  traffic-red: "#FF6B6B"
  traffic-yellow: "#FFC94D"
  traffic-green: "#4ADE80"
  grey-mid: "#808080"
  grey-soft: "#9E9E9E"
  grey-pale: "#EEEEEE"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "Noto Sans JP, system sans, sans-serif", fontSize: 18px, fontWeight: 900, lineHeight: 1 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 12px, fontWeight: 900, lineHeight: 28px }
spacing:
  stage-size: 640px
  grid-gap: 24px
  card-padding: 24px
rounded:
  card: 25px
  button: 9999px
  pill: 9999px
---

# Design System: yu1dot Motions 68

Source: yui. (@yu1dot), `yui540.com/motions` `#68`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-3 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. This is the only colourful work on page 3: the colour lives in the traffic-light buttons of cell 1, and the other five cells are mostly grey. The CSSアニメーション版 link for this work is https://yui540.com/motions/68 — recorded here, not followed.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#F5F5F5`: page ground around the stage.
- `#FFFFFF`: stage ground (white field).
- `#EEEEEE`: cell card ground (light grey).
- `#666666`: cell labels.
- `#555555`: primary ink — countdown digits, page-card edges, progress fill, avatar outlines.
- `#808080`: mid grey for inactive states.
- `#9E9E9E`: soft grey for faint tracks and sheet rows.
- `#E0E0E0`: pale grey for unlit button bases.
- `#FF6B6B`: traffic-light red — estimate from watching, not PIL-measured.
- `#FFC94D`: traffic-light yellow — estimate from watching, not PIL-measured.
- `#4ADE80`: traffic-light green — estimate from watching, not PIL-measured.

The three traffic-light colours are eye estimates from the observation; the observation did not settle exact hex values, so they are recorded as approximate (`~#FF6B6B`, `~#FFC94D`, `~#4ADE80`), not as measured values.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. 信号** | `3000ms` | Three round buttons in a row, red / yellow / green. Each lights in turn: a full-colour disc fades and scales in over a pale base (`opacity: 0 -> 1`, `scale(0.6 -> 1.06 -> 1)`, `0.6s`, staggered `0.7s`), the button pressing slightly (`scale(1 -> 0.92 -> 1)`) as it lights. The marks ×, −, / are typographic characters on the discs. |
| **2. カウントダウン** | `3000ms` | Big digits 3, 2, 1 roll down in sequence: each digit drops in from above (`translateY(-40px)`, `opacity: 0 -> 1`, `0.5s`), holds, then drops out below (`translateY(40px)`, `opacity: 1 -> 0`), staggered `0.8s` apart. |
| **3. ページ** | `3200ms` | Three plain grey cards in a deck slide in like pages turning, one after another (`translateX(70px) rotate(6deg) -> translateX(0) rotate(0deg)`, `opacity: 0 -> 1`, `0.6s`, staggered `0.7s`), then hold before the cycle resets. |
| **4. 友達** | `3500ms` | Two avatars slide together from opposite sides (`translateX(∓40px -> 0)`, `0.7s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`) and meet in the middle; the caption "友達になりました" fades in below them (`opacity: 0 -> 1`, `0.5s`, delayed `1.0s`). The avatars are original minimal geometric approximations — a plain circle face with dark hair for the girl, a black circle with triangle ears for the cat — not the author's artwork. |
| **5. シート** | `2500ms` | A bottom sheet rises from the bottom edge of the cell (`translateY(110% -> -4% -> 0)`, `0.7s`, overshoot in the multi-stop keyframes), holds, then sinks back down (`translateY(0 -> 110%)`, `0.5s`) at the end of the cycle. |
| **6. プログレス** | `3000ms` | A progress bar fills left to right (`transform: scaleX(0 -> 1)`, `transform-origin: left`, `2.2s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), with a small knob riding the fill edge (`translateX(0 -> 168px)` in sync). The fill never animates `width`. |

What the observation did NOT settle: the exact Japanese label wording on the live card (the labels here are my sensible choices, kept consistent between this file and the demo); the exact avatar poses and faces (mine are minimal geometric approximations); the exact countdown timing and whether the digits flip or roll (I chose a simple roll-down, the simplest faithful reading); the exact page-card content (mine are blank grey cards); the exact action-sheet contents (mine is a plain sheet with a grab handle and two grey rows). Where the observation was silent I chose the simplest faithful reading and did not invent elaborate motion the observation does not support.

## 4. Pitfalls & Rules

- **Colour stays in cell 1**: only the traffic-light buttons carry strong colour; the other five cells stay grey with at most small touches the observation supports — do not colourise them.
- **Light the disc, not the button**: each traffic-light button is a pale base with a coloured disc scaling and fading in on top — animating the button's own background colour would break the transform-and-opacity-only rule.
- **Progress fills with scaleX, never width**: the fill is a full-width bar scaled from the left edge (`transform-origin: left`); animating `width` is forbidden.
- **Avatars are my own drawing**: a minimal geometric girl face and a minimal black-cat shape only — never the author's artwork. The caption "友達になりました" is observed text and is reproduced as text.
- **No copied art**: all shapes are clean geometric CSS — no author artwork, images, or video frames are reproduced.

## Learned

这套教了我什么：整页只有一格带颜色时，那格的颜色就成了整张卡的记忆点，其余格子越素它越亮。
