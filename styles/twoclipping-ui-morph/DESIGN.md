---
version: 1
name: twoclipping UI Morph
slug: twoclipping-ui-morph
kind: motion
mode: light
mood: one shape morphing through eleven UI states on a 120 BPM beat grid
source: "@twoclipping X post 2026-09-24, https://x.com/twoclipping/status/2103273003555402193 (12,890 likes, 21,334 bookmarks). Rebuild reference: nexu-io/open-design, https://github.com/nexu-io/open-design (Apache License 2.0, repo-wide; the motion-ui-morph example folder has no separate licence)"
colors:
  background: "#EDEDE8"
  card: "#FFFFFF"
  element: "#0A0A0A"
  element-dim: "#666666"
  element-faint: "#D0D1CA"
  accent: "#0A0A0A"
typography:
  title: { fontFamily: "Geist, -apple-system, 'Segoe UI', system-ui, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "Geist, -apple-system, 'Segoe UI', system-ui, sans-serif", fontSize: 15px, fontWeight: 500, lineHeight: 1.4 }
  number: { fontFamily: "Geist, -apple-system, 'Segoe UI', system-ui, sans-serif", fontSize: 21px, fontWeight: 700, lineHeight: 1.1 }
spacing:
  grid-gap: 16px
  card-padding: 24px
rounded:
  card: 16px
  button: 9999px
  pill: 9999px
---

# Design System: twoclipping UI Morph

Source: @twoclipping, X post 2026-09-24: https://x.com/twoclipping/status/2103273003555402193 (12,890 likes, 21,334 bookmarks). The post's own description, plus the rebuild in nexu-io/open-design (Apache License 2.0): one shape morphing through button, loader, check, dynamic island, music player, volume slider, toggle, liquid tabs, chart, command-K palette and toast, on a 120 BPM beat grid, light warm-grey canvas, black/white components, Geist font, springs with tiny overshoot at most, camera zooms so each state fills the frame, last frame = first frame, loops. The vault demo is a vault-native rebuild in our own code (CSS transitions + a JS beat sequencer, vanilla only, no GSAP, no copied code from the example).

## 1. Visual Theme

Light warm-grey canvas #EDEDE8, black #0A0A0A and white components only, toggle track #D0D1CA, one soft drop shadow. Geist first in the font stack with a system fallback (no hotlinked fonts, no font files copied in). One shape, centred, doing everything.

## 2. Motion Principles

- 120 BPM = 0.5s per beat, 28 beats per loop, something on every beat. Beat map: button 0-2, loader 2-4, check 4-5, dynamic island 5-7, music player 7-11 (play morphs to pause, scrub advances), slider 11-13 (thumb stretches past max on the last beat), toggle 13-15, liquid tabs 15-17, chart 17-21 (bars draw, tooltip at the end), command-K 21-25 (types "frame", enter shows one result), toast 25-27, back to button 27-28.
- Springs with tiny overshoot at most: cubic-bezier(0.3, 1.3, 0.4, 1) on the shape's width, height and border-radius. The content inside swaps with a short blur/fade.
- The last frame is the first frame: beat 27 morphs back to the button, so the loop is seamless.
- The video's camera zooms are not rebuilt: the shape stays centred while the stage stays fixed, which reads the same on a page.

## 3. Colour Palette and Roles

- Background #EDEDE8: the warm-grey canvas.
- Card #FFFFFF: white components (loader, check, music player, slider, tabs, chart, palette).
- Element #0A0A0A: black components (button, dynamic island, toast) and all ink.
- Element-dim #666666: secondary text (track time, tab labels).
- Element-faint #D0D1CA: toggle track, spinner ring, slider track.

## 4. Components

- Button: black pill 200x56, "Continue".
- Loader: white circle 72px, black spinner arc.
- Check: white circle 72px, black check drawn with a stroke animation.
- Dynamic island: black pill 220x40 with a pulsing white dot.
- Music player: white card 300x96, play triangle morphs to pause bars, progress bar scrubs, time readout.
- Volume slider: white pill 280x56, fill track, thumb that stretches past the max on the last beat.
- Toggle: 96x56 track #D0D1CA, white knob, on state black.
- Liquid tabs: white pill 300x56, black pill indicator slides between tabs with a squash.
- Chart: white card 300x160, seven bars drawing in with stagger, Day/Week switch (Week active), tooltip at the end.
- Command-K: white bar 320x112, types "frame" one beat at a time, enter shows one result row.
- Toast: black pill 240x48, "Copied to clipboard".

## 5. Rules

- Banned, per the post: bouncy easing, particle bursts, glows, gradients on UI chrome, mismatched icon strokes, dead time.
- One shape only: every state is the same element changing size, radius and colour. Nothing else enters the stage.
- The beat grid is the structure: a state that misses its beat breaks the piece.

## 6. Source Note

@twoclipping post: https://x.com/twoclipping/status/2103273003555402193. Rebuild reference: nexu-io/open-design, https://github.com/nexu-io/open-design, Apache License 2.0. The vault demo is written from the post's description and the rebuild's beat map; no code or assets were copied. Stand-ins (the post does not name them): button copy "Continue", tab names Home / Search / Profile, toast copy "Copied to clipboard", palette result row "Frame", chart tooltip "Tue · 42", bar heights. No source images are copied into the repo.

## Learned

这套教了我什么：十一个互不相干的状态能拼成一个整体，不靠过渡动画多花哨，靠一格 0.5 秒的节拍把它们钉在同一条时间线上。
