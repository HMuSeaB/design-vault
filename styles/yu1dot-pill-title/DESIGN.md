---
version: 1
name: yu1dot Pill Title
slug: yu1dot-pill-title
kind: layout
layout: pill
mode: light
mood: transparent word, a pill sweeping behind it, two hairlines drawing in on the right
source: "yui. / ゆいどっと (@yu1dot), the LOGO section of https://yui540.com/ . Closed-source Next.js build; footer forbids reprinting or reuse. Values measured in a real browser on 2026-12-06 (computed styles + document.getAnimations) and re-implemented from scratch. No CSS, mark or text from the site is copied."
colors:
  background: "#FFFFFF"
  wash: "#F9F9F9"
  element: "#333333"
  element-dim: "#666666"
  element-faint: "#AAAAAA"
  line: "#EEEEEE"
typography:
  title: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 50px, fontWeight: 300, lineHeight: 1.45 }
  subtitle: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 12px, fontWeight: 300, lineHeight: 1.45 }
spacing:
  section-padding: 100px
  title-padding-x: 0.2em
rounded:
  pill: 999px
---

# Design System: yu1dot Pill Title

Source: the LOGO block of https://yui540.com/ by yui. (@yu1dot). Closed-source build whose footer forbids reprinting or reuse of its material. Only measured geometry and timing are recorded here; the marks shown on that page are not redistributed.

## 1. What it is

A section title that is **transparent**, sits on top of a pill, and gets its ink back in three beats: the pill sweeps in behind the word, the word turns solid, the pill sweeps out. Two 5px hairlines draw themselves in on the right as a full stop.

It is the loudest of the four title mechanisms in this system and the only one that moves a *shape* rather than the letters. That makes it the right choice when the word is short — four to six characters — and the page needs one clearly designed moment.

## 2. Geometry

| Token | Value |
|---|---|
| word | 50px, weight 300, letter-spacing 0.4em, `padding: 0 0.2em`, colour **transparent** |
| pill | `top: 12%`, `bottom: 12%`, left/right 0, radius 999, fill #333 |
| pill inner | `translateX(-101%)` at rest, so it starts fully out of frame |
| hairlines | wrapper 25px wide at `right: 0`, `translate(150%, -50%)`, two bars, 5px tall, radius 999 |
| bar angles | first `rotate(-15deg)`, second `rotate(15deg)`, 20px apart |
| subtitle | 12px, weight 300, 0.4em tracking, 8px under the word |

The pill is *behind* the transparent glyphs, so during the sweep the word reads as a knockout — black band, white letters cut out of it.

## 3. Timing

| Beat | Duration | Easing | Delay |
|---|---|---|---|
| pill sweeps in | 0.3s | `cubic-bezier(0, .26, .12, .99)` | 0 |
| letters take ink | 0.05s | `ease-in-out` | 0.3s |
| pill sweeps out | 0.4s | `cubic-bezier(.91, .02, .12, .99)` | 0.3s |
| two hairlines draw | 0.4s | `cubic-bezier(0, .26, .12, .99)` | 0.5s |
| subtitle wipes | 0.9s | `cubic-bezier(.91, .02, .12, .99)` | 0.2s |

Total: 0.9s, of which 0.3s is the word being formed. The colour flip is deliberately near-instant (50ms) — a slow colour fade would muddy the moment the pill passes.

## 4. Never

- Never animate the letters themselves. They do not move; only their colour changes.
- Never use a coloured pill. It is #333, the same ink as the type, or the word stops reading as a knockout.
- Never put this on text longer than about six characters — the sweep gets slow and the pill reads as a progress bar.
- Never add a shadow or a gradient to the pill.
- Never let the hairlines animate before the pill has cleared; they are the punctuation, not the opening.

## 5. Use for

Logo pages, chapter dividers, one-off section markers with a short word. It is the one title in this system that you should use **once** per page; the other three can repeat.
