---
version: 1
name: yu1dot Motions 49
slug: yu1dot-motions-49
kind: motion
mode: light
mood: speech bubbles pop in turn, pills swap, dot rolls a scroll, mochi pills squash, joystick tilts, dot splits
source: "yui. (@yu1dot), yui540.com/motions #49, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
colors:
  background: "#FFF2F2"
  card: "#FFEBEB"
  element: "#FF8FB0"
  element-dim: "#666666"
  element-faint: "#FFCFD9"
  accent: "#FF8FB0"
  pink-mid: "#FF97AD"
  pink-deep: "#E85A7A"
  peach: "#FFC9A8"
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

# Design System: yu1dot Motions 49

Source: yui. (@yu1dot), `yui540.com/motions` `#49`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-2 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/49 — recorded here, not followed.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFF2F2`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #FFEBEB`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #FF97AD`, centred at the bottom of each cell. All six cells carry labels on this card.

## 2. Colour Palette and Roles

- `#FFF2F2`: stage ground (pale pink, approximation from watching).
- `#FFEBEB`: cell card ground.
- `#FF97AD`: cell labels.
- `#FF8FB0`: primary accent (approximation from watching), pink bubble, pink pill, dot, mochi.
- `#FFC9A8`: peach for the second pill in 交代.
- `#E85A7A`: deep pink for the scroll underline and the joystick ring.
- `#FFFFFF`: white speech bubble and scroll paper.
- `#666666`: dim text.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. おしゃべり** | `3000ms` | A pink and a white speech bubble pop in turn (`scale(0 -> 1.15 -> 1)`, `0.35s` each, staggered); the pink bubble shows the text あそぼー. The white bubble's reply wording (うん！) is this vault's interpretation — the original's reply was only glimpsed. |
| **2. 交代** | `2500ms` | A pink and a peach vertical pill swap places (`translateX(±52px)` + `rotate(180deg)` around the pair's centre, `0.7s`) — mid-swap it briefly reads as a checkerboard rotation. |
| **3. 巻き物** | `3000ms` | "タイトル" text with an underline; a dot rolls along the underline (`translateX` across the line, `1.2s`), the end curls into a scroll (a rolled circle scales in at the right end) while the text scrolls sideways. |
| **4. もちもち** | `2000ms` | Two stacked pink pills squash like mochi (`scale(1.15, 0.75)`, `0.3s`, staggered top then bottom) and wobble back (`scale(0.95, 1.08) -> 1`, `0.5s`). |
| **5. アナログスティック** | `2500ms` | A dot in a pink ring (joystick base) tilts in all directions — the dot travels a small circle (`translate` around a 4-point path, `1.6s`) while the ring stays fixed. |
| **6. 分裂** | `2000ms` | One pink dot splits into two side-by-side dots (a second dot scales in as both slide apart `translateX(±16px)`, `0.5s`), holds, then merges back. |

## 4. Pitfalls & Rules

- **Pop, don't fade, the bubbles**: おしゃべり bubbles enter with a scale overshoot (`1.15 -> 1`); a plain opacity fade reads as a loading state, not speech.
- **Swap around the pair's centre**: 交代 rotates the two pills around their shared midpoint; swapping each pill around its own centre just spins them in place.
- **The scroll curl is the payoff**: 巻き物 only reads as a scroll once the rolled end appears — without it, it is just a dot on a line.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：两个东西换位要绕着它们共同的中点转，各自绕自己转只会原地打转，换不了位。
