---
name: yui-blog-motion
description: "Upgrade personal blogs, portfolios, and web UIs with yui540-grade monochrome shell geometry, hairline card grids, and source-measured CSS/DOM motion choreography. Use when building or redesigning a personal site, blog index, article layout, portfolio grid, opening curtain, animated title, or interactive CSS toy loop. Triggers: yui blog motion, yui540 style, upgrade my blog, portfolio shell, split curtain reveal, motion toys, 个人博客升级, 博客动效, 作品集页面重构, 开幕帘幕, 动效组件."
version: 0.2.0
user-invocable: true
---

# yui-blog-motion

Source-measured shell geometry, hairline card grids, and multi-phase CSS/DOM motion primitives for quiet monochrome personal blogs, portfolios, and playful 640×640 motion stages.

All values are distilled from browser measurements (`getComputedStyle`, `document.getAnimations()`) and runtime CSSOM extraction, re-implemented from scratch with zero copied artwork or brand copy.

## Routing (load ONLY what you need)

| User intent | Load | What it provides |
|---|---|---|
| Designing or upgrading blog/portfolio layout, header, hero, article column, card grid, dark mode, or i18n bar | [references/blog-shell-tokens.md](references/blog-shell-tokens.md) | Exact measured palette + `[data-theme="dark"]` night inversion (`#14141F/#1E1E2E/#262638`), 62px masked header, 1080/800/720px frames, alternating 100px sections, weight 300 `0.4em` titles vs 700–900 metadata, hairline cards, 46px social circles, and `zh/ja/en` switcher. |
| Building a restrained Chinese long-form article, normalized heading hierarchy, sticky TOC, or readable code block | [references/quiet-reading.md](references/quiet-reading.md) & [assets/quiet-reading.css](assets/quiet-reading.css) | Production-tested monochrome typography, depth 1–3 headings, quiet label prefixes and anchor links, pure-text TOC, 5px code scrollbars, responsive/dark/`dv-motion` rules. Preview: `gallery/blueprints/quiet-reader.html`. |
| Implementing curtains, animated titles, `useToggle` toy loops, 60%/40% overshoot toys, frosted 3D hinges, or 101-point icon morphs | [references/motion-recipes.md](references/motion-recipes.md) | Copy-pasteable HTML+CSS+JS recipes with exact DOM nesting, `transform-origin` pivots, curves, and keyframe stops. |
| Dropping a zero-dependency starter kit straight into a static blog or app | [assets/yui-motion.css](assets/yui-motion.css) & [assets/yui-motion.js](assets/yui-motion.js) | Reusable light/dark CSS tokens, `.yui-veil` (with `replayVeil`), `.yui-theme-toggle`, `.yui-lang-switch`, `.yui-title-wipe`, `.yui-title-roll`, `.yui-card`, `.yui-pill`, `.yui-social`, `.yui-stage-640`, `initThemeToggle`, `initLangSwitch`, and `createToggleLoop(el, periodMs)`. |

## Non-Negotiable Rules

1. **DOM skeleton first**: Always construct the exact structural hierarchy before adding timing or paint — clipping wrappers (`overflow: hidden; transform: translateZ(0)`), explicit `transform-origin` pivots (`center 18px` for pin-holes, `center calc(100% - 3px)` for 6px rounded bar endcaps), and `::before`/`::after` sliding or back-face layers.
2. **60% / 40% keyframe overshoot (never `cubic-bezier` > 1.45)**: Keep toy easing at `ease-in-out` (`0.4s–0.8s`) and place arrival overshoot explicitly at `60%` (`B + 10–15%`) and exit anticipation at `40%` (`B - recoil`). Never unify curves across families or push `cubic-bezier` second control points past `1.45` (and never mix Guanmo JS springs into yu1dot CSS timelines).
3. **101-point `linear()` icon morph**: Use the exact 101-point symmetric anticipation-overshoot `linear(...)` timing function (`0.75s`, dipping to `-0.0499` at 21%, crossing `0.5`, peaking at `1.0499` at 79%) combined with endcap pivots (`center calc(100% - 3px)`) on `6px` rounded bars (`border-radius: 18px`). Never fake structural icon morphs by swapping two unrelated `<svg>` assets.
4. **Non-blocking Google Fonts & immediate content under curtains**: External stylesheets like Google Fonts MUST load non-blocking (`media="print" onload="this.media='all'"` + `<noscript>` fallback) so slow networks never freeze FCP and stall CSS intro animations for 5+ seconds. Always render `.yui-header` and `.yui-hero` immediately behind `.yui-veil` (delays `0s–0.5s`, never past `1.6s`) so the parting curtain reveals live content instead of a blank void.
5. **Zero copied cat art or brand copy**: Use strictly original geometric shapes (circles, capsules, rounded bars, triangles) and generic placeholder copy. Never copy original cat/mascot SVG paths, illustrations, logos, or brand text (`yui.` / `yui540.com`).

## Craft Restraints

- **Quiet ground, single accent**: Never put borders or box-shadows on section cards, content frames, or titles. Only `.yui-social` (`46px` circles) and `.yui-pill` carry shadows.
- **Typographic inversion**: Section titles stay at `font-weight: 300` with `0.4em` tracking (`padding-left: 0.4em` to keep centering true); never bold section titles to `700+`. Pair against heavy (`700–900`) small labels and metadata.
- **Independent toy clocks**: Never synchronize multi-cell `useToggle` / `createToggleLoop` periods. Stagger cycles (e.g., `1400ms`, `2000ms`, `2500ms`, `3300ms`, `3800ms`, `7200ms`) so each cell breathes on its own clock.
- **Zero JS hover handlers**: Hover states (card zoom, veil fade, nav underline, social lift) stay 100% CSS; JS handles only curtain unmount (`animationend`), character splitting, `IntersectionObserver` scroll reveals, and `createToggleLoop` interval cycling.
