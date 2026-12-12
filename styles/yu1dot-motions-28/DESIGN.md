---
version: 1
name: yu1dot Motions 28
slug: yu1dot-motions-28
kind: motion
mode: light
mood: grey hand-drawn cats as a motions card — bouncing, flopping, star-eyed, ×-eyed, paw prints
source: "yui. (@yu1dot), yui540.com/motions #28, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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

# Design System: yu1dot Motions 28

Source: yui. (@yu1dot), `yui540.com/motions` `#28`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-4 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/28 — recorded here, not followed.

This is a CAT EMOTIONS card: five grey hand-drawn cats in a simple line/flat style, each doing exactly one thing — bouncing, flopping, sparkling, sulking, leaving paw prints. The cats are original drawings in the author's grey-cat spirit, not the author's artwork and not photographs. Nothing here is interactive; the card only loops.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×3 Grid**: `inset: 24px`, `gap: 24px`, cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`. Only five of the six slots are used; the sixth slot stays empty.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All five cells carry labels on this card.

## 2. Colour Palette and Roles

- `#F5F5F5`: page ground around the stage.
- `#FFFFFF`: stage ground (white field), star eyes, and small highlights.
- `#EEEEEE`: cell card ground (light grey).
- `#666666`: cell labels.
- `#555555`: primary ink — × eyes, happy-eye arcs, nose, mouth, whisker strokes.
- `#808080`: dark grey cat bodies, ears, tails, and paw prints.
- `#8C8C8C`: slightly lighter grey for the cat head/body fill, so the body reads against the darker ears and tail.
- `#BFBFBF`: mid grey for whiskers and the lying cat's belly line.
- `#E0E0E0`: pale grey for inner-ear patches.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response. All timings are eye estimates.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. ピョンピョン** | `2600ms` | A happy sitting cat bounces up and down: whole cat rises `translateY(-28px)` with a slight stretch (`scale(0.98, 1.04)`), lands with a squash (`scale(1.07, 0.9)`), then a small second hop (`translateY(-12px)`), `0.7s` per beat, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`. Happy closed eyes are two ∩ arcs; the tail stays still. |
| **2. だらん** | `3200ms` | A relaxed cat lies stretched out low and loose: the long body flops once (`rotate(-2deg)`, `scale(1.04, 0.96)`, `0.8s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), then settles into slow breathing (`scale(1, 1)` to `scale(1.02, 0.99)`), while the tail sways gently (`rotate(±8deg)`, `1.4s`). Eyes are short relaxed ∪ arcs. |
| **3. キラキラ** | `2800ms` | A sitting cat with sparkling star eyes: two four-point white stars for eyes twinkle (`scale(1 -> 1.25 -> 1)`, `0.6s` each, staggered `0.2s`), and two small sparkle crosses beside the head pop in turn (`scale(0 -> 1.15 -> 1)`, `opacity 0 -> 1`). |
| **4. がっかり** | `2800ms` | A disappointed sitting cat with ×-shaped eyes: each eye is two crossed strokes; the whole cat droops (`translateY(6px)`, `rotate(1.5deg)`, `0.8s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), holds low, then rises back. No tears, no sweat drop — just the × eyes and the droop. |
| **5. 足跡** | `3000ms` | Two rows of paw prints appearing in turn: three prints in the upper row pop in one after another (`scale(0 -> 1.15 -> 1)`, `0.6s` each, staggered `0.25s`), then three prints in the lower row do the same, offset `0.9s` after the first row. Each print is one pad ellipse plus three toe dots. |

What the observation did NOT settle: the exact Japanese label wording (only the five moods were described; ピョンピョン is reused from the existing label set, while だらん, キラキラ, がっかり, 足跡 are sensible choices, not confirmed wording), whether the bouncing cat hops once or twice per loop, whether the flopping cat's tail sways or stays still, whether the star-eyed cat has extra sparkles around the head, and whether the paw prints appear left-to-right or all at once per row. I chose the simplest faithful reading in each case — a double hop for the bounce, a swaying tail for the flop, two small sparkles for the star eyes, left-to-right pops for the paw rows — and did not invent extra motion the observation does not support.

## 4. Pitfalls & Rules

- **Draw the cats, don't emoji them**: every cat is original hand-drawn SVG line/flat shapes in grey — never a platform emoji glyph, never a photographic cat. The × eyes and star eyes are simple drawn strokes and polygons.
- **Squash on landing, not on the way up**: ピョンピョン stretches slightly at the top of the hop and squashes only when it lands; squashing mid-air reads as a wobble, not a bounce.
- **The flop is one move, then stillness**: だらん flops once and then only breathes — repeating the flop every beat reads as fidgeting, not relaxing.
- **Stars twinkle, the head stays put**: キラキラ animates only the star eyes and the small sparkles; moving the whole head reads as nodding, not sparkling.
- **The droop is the whole cat**: がっかり lowers and tilts the entire cat body; moving only the head reads as a nod, and adding tears would invent an emotion the observation does not support.
- **Pops, not fades**: 足跡 brings each print in with a `scale` pop from 0; a plain fade reads as a print appearing from nowhere with no weight.
- **No copied art**: all cats and paw prints are clean original geometric SVG — no author artwork is reproduced.

## Learned

这套教了我什么：一只灰色手绘小猫只要眼睛画对了，整张卡的情绪就有了，动作反而越少越好。
