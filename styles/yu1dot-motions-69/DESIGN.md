---
version: 1
name: yu1dot Motions 69
slug: yu1dot-motions-69
kind: motion
mode: light
mood: grey motion basics as a motions card — scan bar, pill indicator, slot fit, sweep away, tilting capsule, gathering column
source: "yui. (@yu1dot), yui540.com/motions #69, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 69

Source: yui. (@yu1dot), `yui540.com/motions` `#69`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-4 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/69 — recorded here, not followed.

These are plain grey motion basics — a scan bar, a pill indicator, a block fitting a slot, shapes being swept away, a tilting capsule with a ball rolling inside, scattered pieces gathering into a column — seen here as a motions-card set. Nothing here is a new control; the card only makes each one move on its own loop.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#F5F5F5`: page ground around the stage.
- `#FFFFFF`: stage ground (white field) and the slot frame, pill track, and capsule shell.
- `#EEEEEE`: cell card ground (light grey).
- `#666666`: cell labels.
- `#555555`: primary ink — the slot block, the pill fill, the capsule ball, and the darkest swept/gathered pieces.
- `#808080`: mid grey for the scan bar, the slot frame, and secondary pieces.
- `#BFBFBF`–`#C8C8C8`: mid-light greys for the swept and gathered pieces.
- `#E0E0E0`: pale grey for the scan field and guide lines.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response. All timings are eye estimates.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. スキャン** | `3000ms` | A horizontal bar sweeps down across the cell (`translateY(0 -> 84px)`, `2.4s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), holds at the bottom, then returns to the top; a pale field below the bar grows with it (`scaleY(0 -> 1)`, `transform-origin: top`) like a scanner pass. |
| **2. インジケーター** | `3000ms` | A white pill track with a dark fill growing left to right (`scaleX(0 -> 1)`, `transform-origin: left`, `2.4s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), holds full, then drains back to empty. |
| **3. スロット** | `3000ms` | A dark block slides from the left into a matching white slot frame on the right (`translateX(0 -> 134px)`, `2.4s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`, slight overshoot to `138px` before settling), holds seated in the slot, then slides back out. |
| **4. はらう** | `3000ms` | Three small shapes (square, circle, square) are swept off to the right in turn (`translateX(0 -> 64px)` with a fade, `2.2s` each, staggered `0.15s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), then the cell resets with them back in place. |
| **5. カプセル** | `3200ms` | A white capsule shell tilts side to side (`rotate(0 -> 18deg -> -18deg -> 0)`, `2.6s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`) while a dark ball rolls inside it to the low end (`translateX(0 -> 118px -> 0)`, same timing) — the ball is a child of the shell, so it rides the tilt. |
| **6. あつまる** | `3500ms` | Five scattered small squares converge into a single vertical column (`translate(var(--tx), var(--ty))` per piece, `2.6s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), hold as a column, then scatter back to their start positions. |

What the observation did NOT settle: the exact Japanese label wording (only インジケーター and カプセル were readable as labels; スキャン, スロット, はらう, あつまる are sensible choices, not confirmed wording), whether the scan bar sweeps vertically down the cell or horizontally across it, whether the pill indicator fills or a knob travels along it, whether the swept shapes exit to the right or simply fade, whether the capsule ball rolls to both ends or rests at one end, and whether the gathered pieces form one column or a small stack. I chose the simplest faithful reading in each case — a vertical scan pass, a scaleX fill for the pill, a rightward sweep, a ball rolling to both ends in turn, a single vertical column — and did not invent extra motion the observation does not support.

## 4. Pitfalls & Rules

- **The bar sweeps, the cell stays still**: スキャン moves only the bar and its pale field — moving the whole cell content reads as a scroll, not a scan.
- **Fill with scaleX, never width**: インジケーター grows its fill with `transform: scaleX` from the left edge; animating `width` is off-limits in this system.
- **The slot stays put**: スロット slides only the block into a fixed frame — moving or resizing the frame reads as a layout shift, not a fit.
- **Sweep, don't blink**: はらう moves each shape out with `translateX` plus a fade; a plain fade reads as a blink, a sweep reads as clearing.
- **The ball rides the tilt**: カプセル keeps the ball as a child of the rotating shell and rolls it with `translateX` synced to the tilt; animating the ball on its own timing breaks the cause-and-effect read.
- **One column, one target each**: あつまる gives every piece its own `--tx`/`--ty` to the same column; a shared target reads as a pile-up, not a gathering.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：六个最素的灰色动作放在一卡里也能各有性格，只要每个格子只讲一件事——扫、填、合、清、倾、聚——循环自己就成立。
