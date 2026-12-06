---
name: design-vault
description: "A personal design vault: curated design systems collected from X, each with a full numerical DESIGN.md, a visual picker, and an anti-AI-slop craft floor. Use when designing a web page, poster, or app screen, picking a visual style, or making a page look less AI-generated. Triggers: use my design vault, pick a style from my vault, redesign this page with one of my designs, make it look less AI-generated."
version: 0.1.0
user-invocable: true
---

# Design Vault

A personal collection of designs the user liked on X, saved as exact numerical specs so an AI can reuse them instead of inventing a purple-blue gradient.

## Routing (load ONLY the track you need)

| User intent | Load | Notes |
|---|---|---|
| Designing a new web page, poster, or screen, redesigning an ugly or AI-looking page, choosing a visual style | [references/design.md](references/design.md) | Works from `styles/index.tsv` and the style's `DESIGN.md` only. |
| Implementing or recreating motion, transitions, title reveals, or ambient loops | [references/motion-primitives.md](references/motion-primitives.md) | Exact DOM skeletons, `transform-origin` pivots, keyframe stops, `cubic-bezier`/`linear()` curves, and `useToggle` periods. |
| Checking a page against the anti-AI-slop rules | [references/craft-floor.md](references/craft-floor.md) | Read silently before editing UI code. Never print the checklist to the user. |

## Motion systems (two, never one)

Motion styles in this vault use two different systems. Do not unify them under one easing curve.

- yu1dot — source-verified CSS timeline & `useToggle` replay engine (see [references/motion-primitives.md](references/motion-primitives.md)). Never compress yu1dot into one curve; select the exact family from `DESIGN.md` and `motion-primitives.md`:
  - **Ambient Toys (`/motions/*`)**: `ease-in-out` (`0.4s–0.8s`) with explicit `60%` arrival overshoot / `40%` anticipation keyframes, chained multi-phase `animation:` lists, and independent per-cell `setInterval` remount loops (`1400–16200ms`).
  - **Icon Morphs (`#82`)**: 101-point CSS `linear(...)` anticipation-overshoot curve (`0.75s`) + endcap pivots (`transform-origin: center calc(100% - 3px)`).
  - **Page Curtain & Title Reveals**: Split horn curtain (`0.4s cubic-bezier(0.93, 0, 0.1, 1.01)` seam, `0.45s ease-out` bottom-radius curl, `0.9s ease-in-out` slide), dual-layer `clip-path` wipe (`0.7s cubic-bezier(1, 0.02, 0, 0.97)`), per-char clip roll (`0.9s cubic-bezier(0.91, 0.02, 0.12, 0.99)`, `50ms` stagger), and 5-stop squash-bounce (`0.8s ease-in-out`).
- Guanmo — JS spring physics, ported from the author's own repo (guanmo-ai/ui-moments, MIT). Two tokens: spring `cubic-bezier(0.3, 1.45, 0.5, 1)` and ease `cubic-bezier(0.16, 1, 0.3, 1)`. Press is split: 45ms in with `cubic-bezier(0.2, 0.8, 0.2, 1)`, scale 0.95–0.96 plus opacity 0.78; return 130ms with `cubic-bezier(0.2, 0.9, 0.34, 1.16)`. Drag controls use the shared spring integrator (`springValue`: decay exp(-15t), ω=13 rad/s, 0.48s cap, release velocity clamped to ±1100), `rubberBand`, and `bindDrag` with a 7px direction lock. Durations are fast: 0.25–0.55s transitions, 260–760ms flights.

The old single spring (overshoot 1.56) is banned. It overshoots far outside anything either author uses, and made every page feel jittery. Never use any easing whose second control point exceeds 1.45.

## Source-First Motion Fidelity

- **DOM Skeleton First**: Before styling or timing, build the exact clipping/pivot hierarchy (`overflow: hidden` wrappers with `transform: translateZ(0)`, `transform-origin` pivots such as `center 18px` or `center calc(100% - 3px)`, and `::before`/`::after` moving layers).
- **Zero Eyeball Curves**: Read exact durations, delays, `cubic-bezier` / `linear()` curves, and keyframe percentage stops from the locked `DESIGN.md` and `references/motion-primitives.md`. Never approximate motion from prose or screenshots alone.
- **Non-Blocking Fonts**: Load external fonts asynchronously (`media="print" onload="this.media='all'"`) so FCP never stalls CSS intro animations.

## Demo page structure (toy first)

- The signature toy fills the first viewport (`min-height: 100svh`, centred square stage). The generic component set (hero, controls, cards, tokens) goes below, inside a collapsed Details disclosure.
- Poster rule: rebuild the original's poster or stage, not a widget row. A post that is a yellow code poster with a code window, a red pill, four coloured thumbs, and a mascot is built as that poster. A character animation that lives on a yellow code poster gets the yellow field, the code window, and the filename title.
- Coverage rule: mark which catalogue cells are live in the demo. Port the author's real code where it exists. A video-frame approximation is allowed only when labelled as such in the page source note. Never invent a control the author's repo has no implementation for. Two controls were invented from video frames and had to be removed: Eclipse (no implementation anywhere in guanmo-ai/ui-moments) and Magnetic Button (the repo's real control is the 40-dot Magnet Grid).
- Gallery rule: the whole card opens the demo. Motion cards carry a Play badge and a small live animated preview. The card click is for playing, not for picking.

## Non-negotiable restraint

- Never interrupt routine edits. If the project already has a `DESIGN.md` and the user asks for a small tweak, inherit the existing style silently. Do not launch a style picker unless the user explicitly asks to redesign or switch styles.
- Never copy a source image, screenshot, or post wholesale into the repo. Store tokens only: colours, type sizes, spacing, radii, component rules, plus a source link and author credit.
- Never mix stops or tokens across styles. One style per page, unless the user explicitly asks to pair two, for example a Tamaken gradient hero with a Flexoki paper body.
- The user's brief always wins over a `DESIGN.md`. Record a short `## Project overrides` block at the top of the project's `DESIGN.md` when they ask for a change.
