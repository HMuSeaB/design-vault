---
version: 1
name: yu1dot Motions 26
slug: yu1dot-motions-26
kind: motion
mode: light
mood: grey balls collide, toggle slides, minus squashes, capsule tumbles, dots creep, bell sways
source: "yui. (@yu1dot), yui540.com/motions #26, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
colors:
  background: "#FFFFFF"
  card: "#F5F5F5"
  element: "#333333"
  element-dim: "#666666"
  element-faint: "#E0E0E0"
  accent: "#333333"
  grey-mid: "#777777"
  grey-soft: "#999999"
  grey-pale: "#E8E8E8"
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

# Design System: yu1dot Motions 26

Source: yui. (@yu1dot), `yui540.com/motions` `#26`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-2 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/26 — recorded here, not followed.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #F5F5F5`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#FFFFFF`: stage ground (white field).
- `#F5F5F5`: cell card ground (light grey, like the other grey sets).
- `#666666`: cell labels.
- `#333333`: primary ink — balls, toggle, bell.
- `#777777`: mid grey for the half-dark ball and the capsule.
- `#999999`: soft grey for tracks and faint marks.
- `#E8E8E8`: pale grey for the toggle track.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. ガチャン** | `2500ms` | Two grey balls — one big half-dark, one small — roll toward each other (`translateX` + `rotate`, `0.7s`), collide with a small bounce (`translateX` back `12px`, `0.3s`), then roll back to start. |
| **2. カチッ** | `2000ms` | A grey toggle switch (pill track + knob): the knob slides side to side (`translateX(0 -> 34px)`, `0.4s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`) with a tiny overshoot at each end. |
| **3. むにゅ** | `2000ms` | A grey circle with a − sign squashes and springs back (`scale(1.2, 0.75) -> scale(0.92, 1.08) -> 1`, `0.6s`); the sign stays centred through the squash. |
| **4. カランコロン** | `2500ms` | A white circle with a slanted grey capsule inside, tumbling (`rotate(0 -> 360deg)`, `1.4s`); the capsule counter-rotates slightly so it keeps its slant while the circle turns. |
| **5. よいしょよいしょ** | `3000ms` | Three grey dots, small to big, creep and bounce forward in turn (`translateX(0 -> 28px)` + `translateY` hop, `0.5s` each, staggered `0.4s`) — the smallest moves first. |
| **6. カランカラン** | `2000ms` | A bell outline sways side to side (`rotate(-12deg -> 12deg)` with `transform-origin: top center`, `1s` ease-in-out), the clapper lagging a beat behind. |

## 4. Pitfalls & Rules

- **Collision needs a rebound**: ガチャン only reads as a hit if the small ball bounces back after contact — meeting and stopping reads as a merge.
- **The minus must not shear**: むにゅ squashes the circle and the sign together as one unit; scaling the sign separately shears the − into a slash.
- **Sway from the top**: the bell pivots at its hanging point (`transform-origin: top center`); pivoting at the centre makes it spin, not sway.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：碰撞感来自接触之后那一下反弹，只碰上不停下，看起来就是合体，不是撞上。
