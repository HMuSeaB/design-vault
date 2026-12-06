---
version: 1
name: yu1dot Archive List
slug: yu1dot-archive-list
kind: layout
layout: list
mode: light
mood: single narrow column, one wide video per entry, date above title
source: "yui. / ゆいどっと (@yu1dot), https://yui540.com/stream-archives . Closed-source Next.js build; footer forbids reprinting or reuse. Values measured in a real browser on 2026-12-06 and re-implemented from scratch. No CSS, video or text from the site is copied."
colors:
  background: "#FFFFFF"
  element: "#333333"
  element-dim: "#666666"
  element-faint: "#AAAAAA"
  line: "#EEEEEE"
typography:
  title: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 45px, fontWeight: 800, lineHeight: 1.45 }
  eyebrow: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 16px, fontWeight: 400, lineHeight: 1.6 }
  entry-title: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 16px, fontWeight: 400, lineHeight: 1.6 }
  date: { fontFamily: "Noto Sans JP, sans-serif", fontSize: 12px, fontWeight: 400, lineHeight: 1.4 }
spacing:
  wrapper: 720px
  grid-gap: 32px
  grid-padding: 32px
  caption-gap: 2px
---

# Design System: yu1dot Archive List

Source: https://yui540.com/stream-archives by yui. (@yu1dot). Closed-source build; footer forbids reprinting or reuse. Measured in a browser on 2026-12-06 and rewritten from scratch. The recordings shown on the original page are not redistributed.

## 1. Visual Theme

One thing at a time, stacked. A 720px column, each entry a full-width 16:9 recording with a two-line caption directly underneath: the date in small grey, the title in normal grey. No cards, no hover states, no summaries, no read-more.

It is the narrowest wrapper in the system — narrower than the 820px of the motion index and the tips grid — because a single 16:9 frame at 720 is comfortable to watch without spanning the page.

## 2. Layout

| Token | Value |
|---|---|
| wrapper | 720px |
| header | eyebrow 16/400 #666 + title 45/800 #666 |
| list | 1 column, `32px 0` padding, 32px gap |
| entry | 720 × 405 frame (16:9), then a 47px caption block |
| caption | `2px` row gap: date line, then title line |

The 2px gap between date and title is the whole caption design: tight enough that the two lines read as one unit, loose enough that they do not merge.

## 3. Types

- Eyebrow 16px at weight 400, #666.
- Title 45px at weight 800, #666 — the sub-page register.
- Entry title 16px at weight 400, #666, one or two lines, no truncation.
- Date 12px at weight 400, #666 or #AAA, formatted `YYYY.MM.DD` with dots.

## 4. Motion

None in the list itself. Entries appear as they are scrolled into view using the shared 0.6s `cubic-bezier(.04,.91,.51,.97)` rise, once. Recordings play on click, not on hover: autoplaying several videos in a column is a performance and attention problem.

## 5. Never

- Never put a border, card or shadow around an entry. The video frame is the whole object.
- Never autoplay more than the entry the reader is looking at.
- Never truncate an entry title to keep the rows even. Ragged is correct here.
- Never add a thumbnail grid or a two-column layout; this register exists for reading one item at a time.
- Never widen the wrapper past 760px.

## 6. Use for

Talk and stream archives, webinar recordings, changelog entries with a visual, podcast episodes, single-column release notes. The narrow companion to yu1dot-motion-index: use that when the grid is the message, this when the sequence is.
