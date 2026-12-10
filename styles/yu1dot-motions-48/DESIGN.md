---
version: 1
name: yu1dot Motions 48
slug: yu1dot-motions-48
kind: motion
mode: light
mood: grey UI basics as a motions card — list slide, select box, progress, follow toggle, link, plus/minus swap
source: "yui. (@yu1dot), yui540.com/motions #48, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 48

Source: yui. (@yu1dot), `yui540.com/motions` `#48`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-3 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/48 — recorded here, not followed.

These are plain grey UI basics — a list, a select box, a progress indicator, a follow button, a link, a plus/minus pair — seen here as a motions-card set. Nothing here is a new control; the card only makes each one move on its own loop.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#F5F5F5`: page ground around the stage.
- `#FFFFFF`: stage ground (white field) and the list rows, select box, and step dots.
- `#EEEEEE`: cell card ground (light grey).
- `#666666`: cell labels.
- `#555555`: primary ink — text, fills, the dark follow pill, the plus button.
- `#808080`: mid grey for list dots, the minus button, and secondary marks.
- `#9E9E9E`: soft grey for list bars and the step-dot rings.
- `#E0E0E0`: pale grey for the progress track.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response. All timings are eye estimates.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. リスト** | `3000ms` | Three list rows slide in from the left in turn (`translateX(-24px -> 0)`, `0.6s` each, staggered `0.15s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), hold, then slide out to the right (`translateX(0 -> 24px)`, fading). |
| **2. カテゴリ** | `3000ms` | A select box reading カテゴリ1, then カテゴリ2, then カテゴリ3: the box stays put while the text swaps (old text slides up and out, new text slides up and in, `0.6s` per swap, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), with a small ▾ chevron at the right. |
| **3. プログレス** | `3500ms` | A 3-step progress indicator: a fill bar grows left to right in two steps (`scaleX(0 -> 0.5 -> 1)`, `transform-origin: left`, `0.6s` per step) while the three step dots pop in turn (`scale(0 -> 1.15 -> 1)`, `0.6s` each, staggered). |
| **4. フォロー** | `2500ms` | A pill button toggling between フォロー (dark pill, white text) and フォロー中 (white pill, dark text, with a ✓): one pill scales/fades out as the other scales/fades in (`0.6s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`). |
| **5. リンク** | `2500ms` | A text link reading 詳しく見る with an arrow: an underline sweeps in from the left (`scaleX(0 -> 1)`, `transform-origin: left`, `0.6s`), holds, then sweeps out to the right (`transform-origin: right`), while the arrow nudges right (`translateX(0 -> 6px)`). |
| **6. 入れ替え** | `2500ms` | A dark + circle and a light − circle side by side swap places (`translateX(±102px)`, `0.8s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`, slight `scale(1.08)` at the crossing), then swap back. |

What the observation did NOT settle: the exact Japanese label wording beyond カテゴリ (only カテゴリ1–3 were readable; the other five labels are sensible choices, not confirmed wording), the exact step order and timing of the progress indicator (whether the fill moves continuously or step by step), whether the list rows enter from the left or from below, and whether the follow toggle shows フォロー first or フォロー中 first. I chose the simplest faithful reading in each case — left entry for the list, a two-step fill for the progress, フォロー first for the toggle — and did not invent extra motion the observation does not support.

## 4. Pitfalls & Rules

- **Slide the rows, don't fade them**: リスト moves each row with `translateX`; a plain fade reads as a blink, a slide reads as a list updating.
- **The box stays put**: カテゴリ swaps only the text inside the select box — moving or resizing the box reads as a layout shift, not a selection.
- **Fill with scaleX, never width**: プログレス grows its fill bar with `transform: scaleX` from the left edge; animating `width` is off-limits in this system.
- **Swap the buttons, not the signs**: 入れ替え moves the two whole circles past each other; swapping only the + and − glyphs inside fixed circles reads as a label change.
- **The underline does the work**: リンク keeps the text itself still — the sweep is the underline's `scaleX` plus a small arrow nudge; moving the text too reads as a shove.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：最普通的灰色控件不用新花样也能做一卡六格，只要每个格子只做一个动作、做干净，循环自己就成立。
