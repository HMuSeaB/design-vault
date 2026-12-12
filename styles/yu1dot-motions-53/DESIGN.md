---
version: 1
name: yu1dot Motions 53
slug: yu1dot-motions-53
kind: motion
mode: light
mood: simulated UI interaction as a motions card — expanding toolbar, D-pad sequence, sliding share button, hover arrow, rotating reload, keypad lights
source: "yui. (@yu1dot), yui540.com/motions #53, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 53

Source: yui. (@yu1dot), `yui540.com/motions` `#53`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-4 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/53 — recorded here, not followed.

All six cells are simulated UI interaction: nothing here responds to a real pointer. Each loop only pretends someone is using the UI — a toolbar opens, a D-pad is pressed in turn, a share button slides across, a button sits hovered, reload arrows spin, keypad keys light up — then the loop resets and pretends again.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#F5F5F5`: page ground around the stage.
- `#FFFFFF`: stage ground (white field) and the toolbar bar, share rows, keypad keys, and D-pad buttons.
- `#EEEEEE`: cell card ground (light grey).
- `#666666`: cell labels.
- `#555555`: primary ink — text, fills, the dark share pill, lit keypad keys, and lit D-pad directions.
- `#808080`: mid grey for unlit D-pad arrows, keypad digits, and secondary marks.
- `#9E9E9E`: soft grey for the toolbar button glyphs and the reload arrows at rest.
- `#E0E0E0`: pale grey for the share-row tracks and the D-pad base.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response. All timings are eye estimates.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. ツールバー** | `3000ms` | A collapsed toolbar bar grows open (`scaleX(0 -> 1)`, `transform-origin: left center`, `0.6s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), then its four buttons — ×, T, B, I — pop in one after another (`scale(0 -> 1.12 -> 1)`, `0.6s` each, staggered `0.15s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), hold, then fade out with the bar. |
| **2. 十字キー** | `3000ms` | A plus-shaped D-pad: a centre dot with up, right, down, left arrow buttons. Each direction lights up in turn (up, right, down, left): a dark overlay over that button fades in (`opacity: 0 -> 1`, `0.6s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`) while the others stay pale, then the next direction takes over. |
| **3. シェア** | `3500ms` | Two stacked share rows — X on top, YouTube below — with a dark 共有する pill that slides across them: it rests on the X row, slides down to the YouTube row (`translateY(0 -> 62px)`, `0.8s`, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), holds, then slides back up. The rows themselves never move. |
| **4. ホバー** | `2500ms` | A button shown as if hovered: a dark pill reading もっと見る with a → arrow. The arrow slides right (`translateX(0 -> 8px)`, `0.6s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), holds, then eases back — the button itself stays still, only the arrow travels. |
| **5. リロード** | `2500ms` | Two circular reload arrows (↻) side by side rotate a full turn (`rotate(0deg -> 360deg)`, `1.2s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), the second starting `0.3s` after the first, then both rest until the loop repeats. |
| **6. テンキー** | `3000ms` | A keypad row of three keys — 1, 2, 3. Each key lights up in turn: a dark overlay over the key fades in (`opacity: 0 -> 1`, `0.6s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), the digit turning white, then the next key takes over. |

What the observation did NOT settle: the exact Japanese label wording for all six cells (only 共有する was readable; the other five labels are sensible choices, not confirmed wording), the order the D-pad directions light up in (up-right-down-left is a guess — it may start elsewhere or run clockwise from another corner), whether the 共有する pill slides vertically between the two share rows or horizontally across a single row, whether the toolbar buttons appear left-to-right in the order ×, T, B, I, and whether the reload arrows spin clockwise or counter-clockwise. I chose the simplest faithful reading in each case — clockwise D-pad from the top, vertical slide for the share pill, × first for the toolbar, clockwise reload — and did not invent extra motion the observation does not support.

## 4. Pitfalls & Rules

- **Light up with opacity, not colour**: 十字キー and テンキー light a key by fading a dark overlay in (`opacity`); animating `background-color` is outside this system's transform-plus-opacity rule.
- **The bar grows, the buttons pop**: ツールバー scales its bar open with `scaleX` and pops each button in with `scale` — animating `width` is off-limits in this system.
- **Only the pill travels**: シェア moves the 共有する pill between the two rows; moving the X and YouTube rows too reads as a layout shift, not a share action.
- **The button stays still**: ホバー moves only the arrow — the button itself never shifts, or the hover reads as a shove.
- **Rotate the arrows, don't spin the cell**: リロード rotates each ↻ glyph in place; rotating the whole row reads as a tumble.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：假装有人在用界面也能做一卡六格，只要每个格子只演一个动作、演完就复位，循环自己就成立。
