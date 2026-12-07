---
version: 1
name: yu1dot Motions 51
slug: yu1dot-motions-51
kind: motion
mode: light
mood: stamp rods spell おはよう, tumbling square reveals 大好き, bouncing ぽよん bubbles, alternating chat bubbles
source: "yui. (@yu1dot), yui540.com/motions #51, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 51

Source: yui. (@yu1dot), `yui540.com/motions` `#51`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-2 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/51 — recorded here, not followed.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFF2F2`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #FFEBEB`, `border-radius: 25px`, `overflow: hidden`.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #FF97AD`, centred at the bottom of each cell. Only four cells carry fixed labels on this card (楽しい, ぽよん, 元気ー？, and the 明日は / お休みだー pair); the first two cells have no fixed label in the DOM — the text itself is the animation, so those cells are left unlabeled here too.

## 2. Colour Palette and Roles

- `#FFF2F2`: stage ground (pale pink, approximation from watching).
- `#FFEBEB`: cell card ground.
- `#FF97AD`: cell labels.
- `#FF8FB0`: primary accent (approximation from watching), rods, square, bubbles, big type.
- `#E85A7A`: deep pink for the stamped characters and the 大好き reveal.
- `#FFBECC`: soft pink for the stamp heads and the ぽよん bubbles' shadow.
- `#FFFFFF`: white reply bubble in 元気ー？.
- `#666666`: dim text.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. (no label — text is the animation)** | `3500ms` | Three vertical rods with press heads stamp down in turn (`translateY(0 -> 26px)`, `0.25s` each, staggered `0.5s`), stamping out おはよう one character at a time (お, は, よ appear under the rods in sequence, then う fades in to complete the word). |
| **2. (no label — text is the animation)** | `3000ms` | A pink rounded square tumbles and rotates (`rotate(0 -> 360deg)` + `translateY` bounce, `1.2s`), opening to reveal big pink text 大好き (`scale(0.8 -> 1)` + `opacity: 0 -> 1`, `0.5s`). |
| **3. 楽しい** | `2000ms` | Big pink 楽しい with a small pill tag 毎日ハッピー below; the text bounces and scales gently (`scale(1 -> 1.06 -> 1)`, `1s` ease-in-out infinite feel inside the loop). |
| **4. ぽよん** | `2000ms` | Three pink round bubbles reading ぽ, よ, ん bounce up and down in turn (`translateY(0 -> -18px)`, `0.4s` each, staggered `0.25s`), squashing on landing (`scale(1.15, 0.8)`). |
| **5. 元気ー？** | `3000ms` | A pink bubble reading 元気ー？ and a white bubble alternate (`scale(0 -> 1.1 -> 1)`, staggered `1.2s`); the white bubble shows a reply — the reply wording here (うん、元気！) is this vault's interpretation, the original's reply was only glimpsed. |
| **6. 明日は / お休みだー** | `3000ms` | Two box tags reading 明日は and お休みだー fade in and out in turns (`opacity: 0 -> 1 -> 0`, `1.2s` each, staggered), one visible at a time. |

## 4. Pitfalls & Rules

- **Stamp order is the reading order**: the rods must strike left to right so おはよう appears in reading order — a simultaneous stamp reads as a single thud, not a sentence.
- **Unlabeled cells stay unlabeled**: the first two cells have no fixed label on the original card; adding one would invent a label the author never gave.
- **The reveal needs the tumble first**: 大好き must appear only after the square finishes rotating — showing it early turns the tumble into decoration.
- **No copied art**: all shapes are clean geometric CSS — no author artwork is reproduced.

## Learned

这套教了我什么：文字本身就是动画的时候，别给它贴标签，盖章的顺序就是读的顺序，同时盖下去就只剩一声闷响。
