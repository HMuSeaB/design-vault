---
version: 1
name: yu1dot Motions 45
slug: yu1dot-motions-45
kind: motion
mode: light
mood: grey UI basics as a motions card — pagination, arrows, toggles, search, radios, 3-dot menu with red delete
source: "yui. (@yu1dot), yui540.com/motions #45, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
colors:
  background: "#F5F5F5"
  card: "#FFFFFF"
  element: "#555555"
  element-dim: "#666666"
  element-faint: "#E0E0E0"
  accent: "#555555"
  grey-mid: "#808080"
  grey-soft: "#9E9E9E"
  grey-pale: "#EEEEEE"
  menu-red: "#E53935"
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

# Design System: yu1dot Motions 45

Source: yui. (@yu1dot), `yui540.com/motions` `#45`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-3 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/45 — recorded here, not followed.

Six plain grey UI basics in one motions card — the same kind of controls as the existing vault style yu1dot-motions-43, seen here as a page-3 set. Cross-link: styles/yu1dot-motions-43/DESIGN.md.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#FFFFFF`: stage ground (white field).
- `#EEEEEE`: cell card ground (light grey).
- `#666666`: cell labels.
- `#555555`: primary ink — numbers, arrows, knobs, radio dots, menu dots.
- `#808080`: mid grey for tracks, rings, and icon strokes.
- `#9E9E9E`: soft grey for faint tracks and placeholder text.
- `#E0E0E0`: pale grey for borders on the menu list.
- `#E53935`: the delete item in the 3-dot menu — the ONLY red on the card. Nothing else uses red.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. ページネーション** | `3500ms` | Numbers 1 2 3 in a row; a highlight circle moves across them (`translateX` to each number, `0.6s` per stop, `cubic-bezier(0.64, 0.08, 1, 0.97)`), the circled number turning white on dark. |
| **2. 矢印** | `2000ms` | A ← arrow and a → arrow side by side, popping in turn (`scale(0.7 -> 1.15 -> 1)`, `0.35s` each, staggered `0.8s`). |
| **3. トグル** | `2500ms` | Two toggle switches stacked; the knobs slide to opposite sides (`translateX(0 -> 32px)`, `0.6s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), one turning on as the other turns off. |
| **4. 検索** | `3000ms` | A pill search box; the magnifier pops in (`scale(0.7 -> 1.15 -> 1)`, `0.35s`), the placeholder text 検索 fades in, and a caret blinks (`opacity` only). |
| **5. ラジオ** | `3000ms` | Three radio circles in a row; the selected dot moves between them (`translateX` to each circle, `0.6s` per stop), the filled circle reading as selected. |
| **6. メニュー** | `3500ms` | A vertical 3-dot button; a small list opens below it (`scale(0.85 -> 1.05 -> 1)` with `transform-origin: top right`, `0.5s`), its items fading in staggered, the bottom item 削除 in red `#E53935`. |

What the observation did NOT settle: the exact Japanese label wording on the original card (the labels above are my sensible choices, not a transcription); the exact step order and timing of each loop (every clock and duration here is an eye estimate); and the menu's open direction (the list is drawn opening downward from the dots, the simplest faithful reading). Where the observation was silent I chose the simplest reading that keeps the grey monochrome plus one red accent, and did not invent extra motion.

## 4. Pitfalls & Rules

- **Slide the highlight, not the numbers**: ページネーション moves only the highlight circle; the 1 2 3 stay put and only change colour — moving the numbers too reads as a shuffle.
- **Knobs slide, tracks stay**: トグル moves only the knobs; the tracks stay fixed and only their fill opacity changes — animating the track width would read as a resize.
- **Red is rationed**: the `#E53935` appears only on the menu's 削除 item. No other cell, label, or accent uses red.
- **Menu opens down, list is bordered not shadowed**: the list opens downward from the 3-dot button and is outlined with a flat `#E0E0E0` border — no shadow, no filter — so it reads as a flat card, not a floating panel.
- **No copied art**: all shapes are clean geometric CSS/SVG — no author artwork is reproduced.

## Learned

这套教了我什么：灰色 UI 控件只要一个红删除项就够了，克制比多加颜色更像原作。
