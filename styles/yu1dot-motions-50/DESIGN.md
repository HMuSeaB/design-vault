---
version: 1
name: yu1dot Motions 50
slug: yu1dot-motions-50
kind: motion
mode: light
mood: pink square hops between pedestals, line chart draws itself, pill buttons press, LOAD pill, tilting card
source: "yui. (@yu1dot), yui540.com/motions #50, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
colors:
  background: "#FFF2F2"
  card: "#FFEBEB"
  element: "#FF8FB0"
  element-dim: "#666666"
  element-faint: "#FFCFD9"
  accent: "#FF8FB0"
  pink-mid: "#FF97AD"
  pink-deep: "#E85A7A"
  pink-soft: "#FFBECC"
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

# Design System: yu1dot Motions 50

Source: yui. (@yu1dot), `yui540.com/motions` `#50`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-2 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/50 — recorded here, not followed.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFF2F2`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #FFEBEB`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #FF97AD`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#FFF2F2`: stage ground (pale pink, approximation from watching).
- `#FFEBEB`: cell card ground.
- `#FF97AD`: cell labels.
- `#FF8FB0`: primary accent (approximation from watching), square, chart line, buttons, LOAD type.
- `#E85A7A`: deep pink for the chart's high point and the card's face.
- `#FFBECC`: soft pink for pedestals and the white pill's pink edge.
- `#FFFFFF`: the pill in ぽよぽよ and the card revealed behind CARD.
- `#666666`: dim text.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. ドスン** | `2500ms` | A pink rounded square jumps between two T-shaped pedestals (`translateX` left to right with a `translateY` arc, `0.6s`), squashing on landing (`scale(1.2, 0.75)`, `0.2s`) before the next hop. |
| **2. 折れ線グラフ** | `3000ms` | A line chart draws itself point by point from low to high (SVG polyline, `stroke-dashoffset` from full to 0, `1.6s`; dots pop in at each vertex, staggered), then shrinks back to a dot and redraws. |
| **3. ボタン** | `2000ms` | Two pink pill buttons (− and +) press down in turn (`translateY(0 -> 4px)` + `scale(1, 0.92)`, `0.15s` down) and spring back (`0.35s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`). |
| **4. ぽよぽよ** | `2500ms` | A white pill and a pink dot swap places left-right (`translateX(±56px)`, `0.7s`), squashing and stretching while moving (`scaleX(1.25)` mid-flight, `scaleY(0.8)` on arrival). |
| **5. 読み込み中** | `2500ms` | Big pink "LOAD" (`font-weight: 900`); the O is a horizontal pill that slides and rotates in place (`rotate(0 -> 180deg)` + `translateX(±6px)`, `1.2s`) while the other letters stay put. |
| **6. ホバー** | `2500ms` | A pink "CARD" card tilts up (`rotate(-8deg)` with `transform-origin: bottom center`, `0.6s`), revealing a white card behind it, then settles flat. |

## 4. Pitfalls & Rules

- **Squash on landing, not in the air**: the ドスン square only squashes in the `0.2s` after it arrives — squashing mid-arc reads as a wobble, not a landing.
- **Chart redraw needs a real shrink**: the line collapses back to a single dot (dashoffset back to full) before redrawing; fading it out and in reads as a blink, not a redraw.
- **One letter moves in LOAD**: only the O pill animates; if L, A, D move too the word stops reading as LOAD.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：落地那一下的 squash 只属于落地的瞬间，放在半空就会变成晃，而不是落地。
