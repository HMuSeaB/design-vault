---
version: 1
name: umi.design Scroll
slug: nokoto-umi-design
kind: motion
mode: light
mood: scroll progress --p dives from sky & horizon to underwater rays and shore
source: "Measured from umi.design (2026-12-27), clean-room 2D CSS/SVG rebuild in gallery/demo/nokoto-umi-design.html"
colors:
  sky-top: "#6EC1EE"
  sky-mid: "#9FD9F7"
  sea-surface: "#39B4EC"
  sea-deep: "#083F6E"
  sand: "#EFD8AC"
  anchor-yellow: "#F2C230"
  ink-navy: "#1A2836"
  accent-orange: "#FB7459"
  accent-orange-text: "#C24428"
typography:
  wordmark: { fontFamily: "Hiragino Maru Gothic ProN, Noto Sans JP, sans-serif", fontSize: "clamp(44px, 9vw, 108px)", fontWeight: 800, lineHeight: 1 }
  body: { fontFamily: "Hiragino Maru Gothic ProN, PingFang SC, sans-serif", fontSize: 13px, fontWeight: 400, lineHeight: 1.9 }
spacing:
  track-height: 420vh
  stage-height: 100vh
rounded:
  cloud: 999px
  pill: 999px
---

# Design System: umi.design Scroll

Clean-room rebuild of the scroll-driven depth transition observed on `umi.design`, replacing WebGL + GSAP with a single normalized CSS custom property `--p` (`0` to `1`).

## 1. Visual Theme

High-luminance coastal summer palette: crisp sky blue `#6EC1EE` meeting deep ocean `#083F6E`, anchored by a single warm yellow focal point (`#F2C230`) on the horizon. Zero dark-mode glow or purple gradients.

## 2. Mechanism & Motion

- Outer `.track` (`height: 420vh`) wraps sticky `.stage` (`position: sticky; top: 0; height: 100vh; overflow: hidden`).
- A `requestAnimationFrame` scroll listener writes clamped progress `0..1` to `--p`.
- Layers derive their motion directly from `--p`:
  - Sea rises `translateY(calc(var(--p) * -112vh))` to swallow the camera.
  - Underwater light rays + bubbles fade in via `opacity: clamp(0, calc((var(--p) - 0.34) * 5), 1)`.
  - Shoreline enters at `--p > 0.74`.
  - Wordmark characters bob asynchronously (`animation-delay` stepped by `-0.25s`).

## 3. Accessibility & Reduced Motion

- Respect `localStorage.getItem("dv-motion")` (`"full"` / `"off"`) via `html[data-motion]`.
- Scope `@media (prefers-reduced-motion: reduce)` strictly inside `html:not([data-motion="full"])` so users can opt back into full motion on Windows.

## 4. Never

- Never run layout-thrashing properties (`top`/`height`) inside scroll handlers; mutate only `--p` and animate `transform`/`opacity`.
- Never copy source illustrations or commercial webfonts; draw geometric SVG silhouettes instead.

## Learned

这套教了我什么：用一个归一化 CSS 变量 `--p`（0→1）接管 sticky 舞台里的全部景深位移与淡入，不用 WebGL 也能做出「空中 → 水下 → 岸边」的连贯叙事感。
