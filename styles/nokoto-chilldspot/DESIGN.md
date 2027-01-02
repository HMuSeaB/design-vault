---
version: 1
name: chilldspot Stamp Field
slug: nokoto-chilldspot
kind: motion
mode: dark
mood: cream line-art stamps scattered across navy night sky, focus dims siblings
source: "Measured from chilldspot.jp (2026-12-27), clean-room SVG stamp field in gallery/demo/nokoto-chilldspot.html"
colors:
  bg-navy: "#122138"
  bg-deep: "#0B1526"
  ink-cream: "#F3EAD8"
  ink-soft: "rgba(243, 234, 216, 0.66)"
  accent-cyan: "#4AD4EA"
typography:
  oval-logo: { fontFamily: "Hiragino Kaku Gothic ProN, Noto Sans JP, sans-serif", fontSize: "clamp(18px, 2.4vw, 26px)", fontWeight: 700, letterSpacing: "0.18em" }
  pill-label: { fontFamily: "inherit", fontSize: 11px, fontWeight: 700, letterSpacing: "0.14em" }
spacing:
  stage-max-width: 1040px
  stamp-size: 92px-108px
rounded:
  oval: "999px / 60%"
  pill: 999px
---

# Design System: chilldspot Stamp Field

Spatial anti-navbar navigation inspired by `chilldspot.jp`: replaces a rigid top menu with hand-drawn cream line-art stamps positioned across a deep navy canvas.

## 1. Visual Theme

Deep night navy `#122138 → #0B1526` paired exclusively with warm cream linework (`#F3EAD8`, `stroke-width: 1.75`) and a restrained cyan focus cue (`#4AD4EA`).

## 2. Mechanism & Motion

- Each stamp declares its spatial coordinates and tilt via inline CSS variables: `--x`, `--y`, `--rot`, `--size`, `--delay`.
- Idle float uses staggered negative `animation-delay` (`4.8s ease-in-out infinite`) so stamps never bob in unison.
- Focus isolation uses pure CSS `:has()`:
  - `.field:has(.stamp:hover) .stamp:not(:hover) { opacity: 0.36; }`
  - Hovered/focused stamp straightens to `rotate(0deg) scale(1.08)` and reveals its inverted cream pill label.
- Narrow viewports (`<= 680px`) and list-toggle mode collapse cleanly into a 2-column grid with always-visible labels.

## 3. Accessibility & Reduced Motion

- Every stamp is a keyboard-focusable `<button>` with `focus-visible` ring and live status dock readout.
- Scope `@media (prefers-reduced-motion: reduce)` inside `html:not([data-motion="full"])` and honor `html[data-motion="off"]`.

## 4. Never

- Never leave scattered absolute coordinates unguarded on mobile; always provide a grid fallback.
- Never use heavy neon drop-shadows on cream linework; rely on contrast and sibling dimming.

## Learned

这套教了我什么：打破顶栏不等于混乱：用归一化坐标 + 悬停时 `:has()` 让其余图章退让到 `0.36` 透明度，视觉焦点立刻立住。
