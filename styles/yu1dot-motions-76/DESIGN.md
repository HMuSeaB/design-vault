---
version: 1
name: yu1dot Motions 76
slug: yu1dot-motions-76
kind: motion
mode: light
mood: grey UI basics as a motions card — follow toggle, sort order, accordion, play/pause morph, plus a yui. signature and a peeking cat
source: "yui. (@yu1dot), yui540.com/motions #76, https://yui540.com/motions — closed source, footer forbids reproduction; timings are interpretations from watching, not the author's code"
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
  grey-cat: "#BFBFBF"
  grey-sign: "#9A9A9A"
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

# Design System: yu1dot Motions 76

Source: yui. (@yu1dot), `yui540.com/motions` `#76`. The site is closed source (React + @emotion/styled) and its footer forbids reproduction, so this style is an interpretation rebuilt from watching the live page-4 card — no author code was read or copied. All timings below are eye estimates (±~1s), not measured values and not the author's code. The CSSアニメーション版 link for this work is https://yui540.com/motions/76 — recorded here, not followed.

These are plain grey UI basics — a follow button, a sort order switcher, an accordion, a play/pause button — seen here as a motions-card set. Nothing here is a new control; the card only makes each one move on its own loop. The stage itself carries the author's mark: a handwritten "yui." signature at the top right and a small grey cat that peeks out at the bottom and retreats.

## 1. Exact Stage & Grid Geometry

- **Stage**: `640px × 640px` (`#FFFFFF`), scaled via `scale(calc(min(100vw, 640px) / 640px))`.
- **2×2 Grid**: `mo-grid-2x2` (`inset: 98px 24px 97px 24px`, `gap: 24px`), cell `background-color: #EEEEEE`, `border-radius: 25px`, `overflow: hidden`. Four cells only — this card uses the codebase's established 4-cell pattern, not a 2×3 grid with two empty slots.
- **Labels**: `font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; color: #666666`, centred at the bottom of each cell. All four cells carry labels on this card.
- **Decoration (on the stage, not in a cell)**: the "yui." signature sits in the free top band (`top: 26px; right: 34px`, cursive script, `30px`, `#9A9A9A`, tilted `-4deg`); the cat sits in the free bottom band, centred on the stage's bottom edge, rising out of it and retreating on its own 6s loop.

## 2. Colour Palette and Roles

- `#F5F5F5`: page ground around the stage.
- `#FFFFFF`: stage ground (white field) and the sort card, accordion header/body, and follow pill (on state).
- `#EEEEEE`: cell card ground (light grey).
- `#666666`: cell labels.
- `#555555`: primary ink — text, the dark follow pill, the play/pause circle.
- `#808080`: mid grey for the sort icon bars, accordion chevron, and cat eyes.
- `#9E9E9E`: soft grey for the accordion header bar.
- `#C8C8C8`: pale-mid grey for the accordion body text bars.
- `#BFBFBF`: cat head and ears (flat grey).
- `#9A9A9A`: the handwritten "yui." signature.
- `#8C8C8C`: cat nose and whiskers.

## 3. Per-Cell Interpretation, Independent Clocks & Keyframe Sketches

Every cell uses an independent `setInterval` remount clock so multi-phase chained CSS animations replay cleanly without synchronizing the grid. The demo is an ambient loop: auto-play on open, click replays a cell only — the original has zero interaction response. The cat is outside all cells, so it runs on its own infinite CSS loop (6s) instead of a remount clock. All timings are eye estimates.

| Cell | Clock | Interpretation |
|---|---|---|
| **1. フォロー** | `2500ms` | A pill button toggling between フォロー (dark pill, white text) and フォロー中 (white pill, dark text, with a ✓): one pill scales/fades out as the other scales/fades in (`0.6s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`). Same reading as Motions 48 cell 4. |
| **2. ソート** | `3600ms` | A white card reading おすすめ順, then 新しい順, then 古い順: the card stays put while the text swaps (old text slides up and out, new text slides up and in, `0.6s` per swap, `cubic-bezier(0.87, 0.05, 0.02, 0.97)`), with three short horizontal bars (long to short) at the right as the sort mark. |
| **3. アコーディオン** | `4000ms` | A white card with a header (grey title bar + ▾ chevron) and a body of three grey text bars: the body expands down from the header (`scaleY(0 -> 1.06 -> 1)`, `transform-origin: top`, `0.6s`), the chevron rotates 180deg as it opens, holds, then collapses back (`scaleY(1 -> 0)`) and the chevron returns. |
| **4. 再生/停止** | `2500ms` | A dark grey circle button morphing between a white play triangle and two white pause bars: one glyph scales/fades out as the other scales/fades in (`0.6s`, `cubic-bezier(0.64, 0.08, 1, 0.97)`), with a small `scale(1.08)` pop on the circle at the swap. |

What the observation did NOT settle: the exact Japanese label wording for the sort cell and the play/pause cell (ソート and 再生/停止 are sensible choices, not confirmed wording), whether the sort switcher is one card swapping text or a stack of cards reordering (I chose the single swapping card, the simplest reading), whether the follow toggle shows フォロー first or フォロー中 first (I chose フォロー first, as in Motions 48), what the accordion header and body text read (I used neutral grey bars instead of inventing copy), how often the cat peeks and from where (I chose every 6s from the bottom centre), and whether the signature is exactly "yui." in script (it is the author's usual mark). I chose the simplest faithful reading in each case and did not invent extra motion the observation does not support.

## 4. Pitfalls & Rules

- **The card stays put**: ソート swaps only the text inside the sort card — moving or resizing the card reads as a layout shift, not a sort change.
- **Expand with scaleY, never height**: アコーディオン grows its body with `transform: scaleY` from the top edge; animating `height` is off-limits in this system.
- **Morph the glyphs, not the button**: 再生/停止 keeps the circle still and swaps only the triangle and bars inside it; the pop is a small scale on the whole circle at the swap, not a resize.
- **Swap the pills, not the text**: フォロー crossfades two whole pills; swapping only the text inside one pill reads as a label change.
- **The cat is decoration, not a cell**: it lives on the stage in the bottom band with its own infinite loop — it must not take a cell slot or a remount clock.
- **No copied art**: the cat is a simple original flat grey shape (round head, triangle ears, dot eyes) drawn from scratch — no author artwork is reproduced, and no emoji is used as a glyph.

## Learned

这套教了我什么：四格卡也能靠舞台本身讲故事，签名和探头小猫不占格子，只借上下两条空边，控件还是控件，卡片却有了作者的签名。
