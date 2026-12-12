---
version: 1
name: yu1dot Motions 56
slug: yu1dot-motions-56
kind: motion
mode: light
mood: grey motions card — app launch, layout switch, blinds, card fan, bouncing capsule, focus frame
source: "yui. (@yu1dot), yui540.com/motions #56, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 56

Source: yui. (@yu1dot), `yui540.com/motions` `#56`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-4 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/56 — recorded here, not followed.

Six grey motions: an app icon launching, a layout switching between two card arrangements, shutter blinds dropping, three cards fanning out, a capsule bouncing in place, and a focus frame stepping across the letters A, B, C. Nothing here is a new control; the card only makes each one move on its own loop.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#F5F5F5`: page ground around the stage.
- `#FFFFFF`: stage ground (white field) and the cards, the launch sheet, and the blinds window.
- `#EEEEEE`: cell card ground (light grey).
- `#666666`: cell labels.
- `#555555`: primary ink — the app icon, the focus frame, the letters A, B, C.
- `#808080`: mid grey for the capsule and the darker blinds slats.
- `#8C8C8C`: dark grey for the blinds slats.
- `#BFBFBF`: pale-mid grey for the alternating blinds slats and the card fan outlines.
- `#C8C8C8`: pale grey for the card outlines.
- `#9E9E9E`: soft grey for the small card marks.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response. All timings are eye estimates.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. 起動** | `3000ms` | An app icon launching: a dark rounded-square icon pops in (`scale(0.7 -> 1.1 -> 1)`, `0.6s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), then a white sheet scales out from its centre (`scale(0 -> 1.06 -> 1)`, `0.8s`), holds, and shrinks back while the icon pops out. |
| **2. レイアウト** | `3000ms` | A layout switching between two card arrangements — see the coverage gap below. Minimal abstract reading: a plain white card morphs its aspect between a wide-short arrangement and a narrow-tall one (`scale(1.22, 0.78) <-> scale(0.78, 1.22)`, `0.8s` per shift, `cubic-bezier(0.64, 0.08, 1, 0.97)`), with no inner marks at all. |
| **3. ブラインド** | `3000ms` | Window-shutter blinds dropping down: five horizontal slats drop in from above the window frame in turn (`translateY(-140px -> 0)`, `0.6s` each, staggered `0.12s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), hold, then retract upward in the same order. |
| **4. カード** | `3000ms` | Three cards fanning out from a stack: three white cards start stacked at the centre, then the left card swings out (`rotate(-20deg)`, `translateX(-46px)`), the right card mirrors it (`rotate(20deg)`, `translateX(46px)`), and the middle card lifts slightly (`translateY(-10px)`), all `0.8s` with a small overshoot, then they fold back. |
| **5. カプセル** | `2500ms` | A capsule struggling / bouncing in place: a grey capsule hops three times with shrinking height (`translateY(-34px -> -26px -> -14px)`), squashing on each landing (`scale(1.15, 0.85)`) and stretching at the top of each hop (`scale(0.94, 1.08)`), with a slight rock (`rotate(±3deg)`) that reads as struggling. |
| **6. フォーカス** | `3000ms` | A focus frame moving across the letters A, B, C in turn: the letters sit still in a row while a rectangular outline frame steps from A to B to C (`translateX(-64px -> 0 -> 64px)`, `0.6s` per step, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), with a small scale pop (`scale(1.12)`) as it lands on each letter, then fades out and resets to A. |

Coverage gap — the layout-switch cell (cell 2): the observation did NOT capture this cell's inner details. Both screenshots showed only a plain white card, so what the two layouts actually contain, how many cards each holds, and how the switch is staged were never seen. I did NOT invent an inner layout. The demo keeps this cell minimal and abstract — a plain white card whose outer aspect shifts between two arrangements — and the demo note states the gap explicitly. If a later observation captures the real inner layout, this cell should be rebuilt from it.

What the observation did NOT settle: the exact Japanese label wording (only the six motion descriptions were given; the labels 起動, レイアウト, ブラインド, カード, カプセル, フォーカス are sensible choices, not confirmed wording), whether the blinds slats drop one by one or as a single sheet, whether the card fan rotates around the bottom edge or the centre, whether the capsule hops two or three times per loop, and whether the focus frame returns to A by sliding back or by fading out and resetting. I chose the simplest faithful reading in each case — staggered slats, bottom-edge fan pivot, three shrinking hops, fade-out reset for the frame — and did not invent extra motion the observation does not support.

## 4. Pitfalls & Rules

- **The sheet grows from the icon**: 起動 scales the white sheet out from the icon's centre; a sheet sliding in from the side reads as a page transition, not an app opening.
- **Do not invent the layout cell**: レイアウト stays a plain white card changing aspect — adding bars, thumbnails, or a second card would be guessing at content that was never observed.
- **Drop the slats, don't fade them**: ブラインド moves each slat with `translateY` from above the frame; a plain fade reads as a blink, a drop reads as blinds.
- **Fan around the bottom edge**: カード pivots each outer card from its bottom centre so the fan opens upward like a hand of cards; pivoting from the centre reads as spinning.
- **Squash on landing, stretch at the top**: カプセル gets its bounce from `scale` flips at the bottom and top of each hop; moving it up and down without the squash reads as floating.
- **The letters stay still**: フォーカス moves only the frame — the A, B, C never shift; moving the letters too reads as the text itself animating.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：一个格子没看清就别硬画，留白加一句实话比猜出来的细节更像原作，剩下的格子照样能把循环撑起来。
