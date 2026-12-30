---
name: design-vault
description: "A personal design vault: curated design systems collected from X, each with a full numerical DESIGN.md, a visual picker, and an anti-AI-slop craft floor. Use when designing a web page, poster, or app screen, picking a visual style, or making a page look less AI-generated. Triggers: use my design vault, pick a style from my vault, redesign this page with one of my designs, make it look less AI-generated."
version: 0.1.0
user-invocable: true
---

# Design Vault

A personal collection of designs the user liked on X, saved as exact numerical specs so an AI can reuse them instead of inventing a purple-blue gradient.

## Routing (load ONLY the track you need)

> 本机设计库绝对路径：`d:\4rchive\Code\design-vault`（全局调用时请从此根目录读取 `styles/` 与 `references/`）。
> 关联副本与实验工作区：`d:\4rchive\Code\design`（存放 `prompt-compiler/` 提示词编译器、Three.js 渲染实验 `concrete-core/` 与 `rune-sight/`、单文件实验 `perforated-silence.html` / `promptc-proof.html` 及 X 链接提取包 `muse-xkit.zip`；双库完整索引见 `d:\4rchive\Code\design\WORKSPACE-INDEX.md`）。

| User intent | Load | Notes |
|---|---|---|
| Dropping reusable production micro-controls (refresh/sync button, copy-check button, sliding pill tabs, vertical dual-track sidebar nav, sun/moon toggle, elastic button, status dot) into a real web app or dashboard | [styles/UI-CONTROL-RECIPES.md](../../styles/UI-CONTROL-RECIPES.md) | Host-adaptive `--dv-*` CSS variables, strict yu1dot vs Guanmo separation, geometry dispatch rules (horizontal jelly pill vs vertical matte-plate + 3px rail), plus zero-dependency [assets/ui-micro-controls.css](assets/ui-micro-controls.css) & [assets/ui-micro-controls.js](assets/ui-micro-controls.js). |
| Starting a full product page from a ready-made multi-skin blueprint (AI chat, SaaS console, creator editor, personal blog) or hero material surface lab | `gallery/blueprints/` & `gallery/demo/material-surfaces.html` | 5 production blueprints (`ai-workspace.html`, `saas-console.html`, `creator-studio.html`, `blog-reader.html`, `quiet-reader.html`) + 5-surface Hero Material Lab (`gouache-dab.html`, `material-surfaces.html`) with 11-skin hot-swap & dual-mode pigment mixer via `blueprint-shell.js`. |
| Quickly picking a colour palette / skin tokens (`:root` CSS vars) by scenario | [styles/THEME-TOKENS-INDEX.md](../../styles/THEME-TOKENS-INDEX.md) | Scene-grouped tokens (`flexoki`, `panache`, `tamaken`, `mint`, `stompbox`, etc.) with copy-ready CSS variables. |
| Designing a new web page, poster, or screen, redesigning an ugly or AI-looking page, choosing a visual style | [references/design.md](references/design.md) | Works from `styles/index.tsv` and the style's `DESIGN.md` only. |
| Implementing or recreating motion, transitions, title reveals, or ambient loops | [references/motion-primitives.md](references/motion-primitives.md) | Exact DOM skeletons, `transform-origin` pivots, keyframe stops, `cubic-bezier`/`linear()` curves, and `useToggle` periods (`yui540.com` shell & `/motions/*`). |
| Picking or reusing source-measured recipes from the 10 core `yu1dot-*` Motion works （10 套核心动效拆解总览：弹性控件/双轴点赞/时间轴/按压机关/关键帧节奏/角色循环） | [references/motion-core-anatomy.md](references/motion-core-anatomy.md) | Complementary index to `motion-primitives.md`: 10-work routing table aligned with gallery `kind` labels, measured curves/durations/pivots/springs, 6 cross-work recipes, and pitfall boundaries. |
| Checking a page against the anti-AI-slop rules | [references/craft-floor.md](references/craft-floor.md) | Read silently before editing UI code. Never print the checklist to the user. |
| Reviewing a page against the three design decisions (first screen, decoration, motion choreography) | [references/design-decisions.md](references/design-decisions.md) | Read before building or reviewing a gallery, demo, clone, or showcase page. |
| Building or reviewing a demo page — route, direction, colour roles, vanilla implementation, visual QA | [references/handbook-checklist.md](references/handbook-checklist.md) | Read before building or reviewing a demo page. |
| Judging a design decision against methodology — material specs, brand discipline, colour system, typography rules | [references/principles-from-x.md](references/principles-from-x.md) | Principles, not templates: read the interface first, consult the one entry that matches the decision. |
| Picking an animation engine or repo for a job the vault does not carry — programmatic video, canvas scenes, Lottie, GIF export, 3D | [references/animation-repos.md](references/animation-repos.md) | Tooling index from @Hartdrawss, grouped by output type. Pick by job, not fame; verify licence and API in the repo before adopting. |
| Hunting external design references the vault does not cover — hero shader backgrounds, CTA patterns, 3D scroll scenes, prompt-paired inspiration | [references/design-inspiration-sites.md](references/design-inspiration-sites.md) | Lookup index from @Ethanm876, sites not individually audited. Extract tokens into a style the usual way; credit the original author, not the list. |
| Designing a call-to-action — primary button, button pair, form submit, contact block | [references/cta-patterns.md](references/cta-patterns.md) | 20 patterns harvested from cta.gallery while free, grouped by job. Pick pattern first, dress in the style's tokens; hex values are eyeballed approximations. |
| Describing or naming a motion effect, or writing motion instructions for an AI （动效词汇：共享元素、fly-to、形变、弹簧、交错、布局动画、反馈、氛围） | [references/motion-vocabulary.md](references/motion-vocabulary.md) | Naming only: three-question frame （去向/走法/排队）, per-term definition, in-repo example, and a copy-ready instruction sentence. Numbers and curves stay in motion-primitives.md and each style's DESIGN.md. |
| Naming what looks wrong in a UI but will not turn into words — crowded, no focus, muddy, stiff — or picking the right component term （设计词汇：渐进式披露、亲密性、同心圆角、浮层与提示、命令面板） | [references/design-vocabulary.md](references/design-vocabulary.md) | Symptom-first index of Ian's (@ianneo_ai) 105 Topinspo terms, names and tags only; demos and the copy-ready 对 AI 说 sentences live on the original site. Motion naming inside the vault still follows motion-vocabulary.md. |
| Picking a cinematic scene gradient / hero colour ramp （电影胶片渐变：东京午夜、加州暮霭、香港1962） | [references/film-gradients.md](references/film-gradients.md) | @guanmo_ai's 10 film-still sets, four annotated hex stops each （近白高光→饱和中段→沉降色→近黑）; scene palette only, gradient enters the hero visual and nowhere else, one set per page. California Haze fits 暮色纸船， Hong Kong 1962 / Tokyo Midnight fit the night version. |
| Converging theme data into one machine-readable token source, or writing agent rules for a design spec （单一真源：tokens.json + AGENTS.md 审查清单） | [references/design-inspiration-sites.md](references/design-inspiration-sites.md) | Duoasa/Liquid-Glass-Design-Spec (MIT) filed there as an engineering reference only — tokens.json truth + human handbook + AGENTS.md prohibitions; its Liquid Glass aesthetic and macOS path are not adopted. Directly relevant to the vault close-out debt of five theme-data copies converging into one. |
| Recreating / replicating a control or interaction from a source video or site （复刻控件：对照源视频逐帧分析） | [references/replica-analysis-checklist.md](references/replica-analysis-checklist.md) | Fill the six-column table per control before coding — resting proportions, state machine, intermediate-frame mechanism, timing & hand-feel, end state, fallback/interruption paths; verify by operating the result against the source frame by frame, DOM tests alone do not count. |
| Decluttering an existing text-heavy dashboard, ops console, or dense tool page without breaking data logic （控制台降噪实战：三种控件 + 单 accent + 弹簧参数表 + 500/300/100ms 真 Tooltip） | [references/console-declutter-playbook.md](references/console-declutter-playbook.md) | Production case study from ZeroGravity Control Center (2026-12-18): converging text-bar clutter into sliding pill nav, icon buttons with shared spring tooltip, and quiet right-aligned tabular columns; single-accent restraint (active pill + primary refresh + peak bar only), verified spring `k`/`c` table, single-element search morph, neighbor push, bottom-right 2s coalescing toast, and cross-tab reusable factories. |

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

## Design decisions (borrowed)

Three decisions from returnSGD's frontend-design-handbook
([references/design-decisions.md](references/design-decisions.md)):
first screen (words-first / work-first / experience-first), decoration
restraint (every element needs one sentence of justification), and
whole-page motion choreography (focused, not busy; ongoing motion
stoppable). Run the four-question self-assessment before building or
reviewing a page: is the content specific, the focus clear, the
decoration justified, the task completable? Ideas only — the handbook
has no licence, so nothing is copied from it.

## Before building or reviewing a page

Read [references/handbook-checklist.md](references/handbook-checklist.md)
first. It is the vault's adaptation of returnSGD's
excellent-frontend-design workflow: route first (the vault is
creative-only), direction from the style's `DESIGN.md`, semantic
colour roles from the style's tokens, implementation in the vanilla
stack, and visual QA (regenerate, audit, `node --check`, 390 / 768 /
1440px, keyboard, reduced motion). Ideas only — the handbook has no
licence, so nothing is copied from it.

## Non-negotiable restraint

- Never interrupt routine edits. If the project already has a `DESIGN.md` and the user asks for a small tweak, inherit the existing style silently. Do not launch a style picker unless the user explicitly asks to redesign or switch styles.
- Never copy a source image, screenshot, or post wholesale into the repo. Store tokens only: colours, type sizes, spacing, radii, component rules, plus a source link and author credit.
- Never mix stops or tokens across styles. One style per page, unless the user explicitly asks to pair two, for example a Tamaken gradient hero with a Flexoki paper body.
- The user's brief always wins over a `DESIGN.md`. Record a short `## Project overrides` block at the top of the project's `DESIGN.md` when they ask for a change.

## Production UI Kit: 6 Aesthetic Families & Blueprint Routing

Before building a new app page, pick **1 aesthetic family (`data-skin`) + 1 physics feel (`data-feel`) + 1 blueprint** based on product tone — never default blindly to `flexoki`:

| Product / Scenario | Recommended `data-skin` | Default `data-theme` / `data-feel` | Starting Blueprint |
| :--- | :--- | :--- | :--- |
| AI / Agent chat, IDE, dev workflow | `glass` (Spatial Glass) | `dark` · `crisp` | `gallery/blueprints/ai-workspace.html` |
| SaaS ops console, data tables, gateway | `flexoki` / `swiss` / `titanium` | `light` or `dark` · `crisp` / `heavy` | `gallery/blueprints/saas-console.html` |
| Creator writing studio, personal notes, cute warm app | `gouache` (Gouache Dab) / `butter` / `iris` | `light` · `bouncy` | `gallery/blueprints/creator-studio.html` |
| Personal blog, quiet long-form reading, technical article with TOC | monochrome `quiet-reading` tokens | `light` or `dark` · `crisp` | `gallery/blueprints/quiet-reader.html` |
| Interactive essay, playful selection/reaction experiment | `gouache` / `flexoki` | `light` or `dark` · `bouncy` | `gallery/blueprints/blog-reader.html` |
| Consumer productivity app, tactile soft UI | `ceramic` (Tactile Ceramic) | `light` · `bouncy` | `ai-workspace.html` or `creator-studio.html` |
| Dark-first fintech / crypto / status hub | `mint` (Mint Clover) / `titanium` | `dark` · `heavy` | `saas-console.html` |
| Bold campaign, music/event poster, indie tool | `stompbox` (Brutalist Print) | `light` · `bouncy` | `gallery/controls.html` |
| Warm editorial, beauty/lifestyle, dried-flower rose tones | `coral` (Panache 干花玫瑰) / `butter` | `light` · `bouncy` | `gallery/blueprints/creator-studio.html` |
| Interactive Hero cover, unlock/reveal card, tactile canvas | `gouache` / any | `light` or `dark` · `bouncy` | `gallery/demo/material-surfaces.html` |

The 6 families above are scenario groupings for routing; they map onto the 11 skins in `assets/themes/skins.css` (butter, ceramic, coral, flexoki, glass, gouache, iris, mint, stompbox, swiss, titanium). Pick the family by scenario first, then the exact skin within it.

### Drop-in `DVMicroControls` Production API (`assets/ui-micro-controls.js` & `ui-micro-controls.core.js`)
- **Layered Source & Dual Bundles** (see `references/controls-maintenance-plan.md`):
  - **Edit only `skills/design-vault/src/00..03.{js,css}`** — never edit `assets/ui-micro-controls*.{js,css}` directly. Run `python scripts/build_controls.py` (`<0.1s`) to rebuild and `python scripts/check_controls.py` (`~1s`) before committing.
  - **`assets/ui-micro-controls.core.{js,css}`** (~65% lighter): `00-kernel` + `01-core-controls` (controls `01–21` + 5-stage feel primitives + 11 skins). Use for real SaaS consoles and production apps.
  - **`assets/ui-micro-controls.{js,css}`** (Full 48-control suite): adds `02-atelier-lab` (`22–34`) + `03-data-cards` (`35–48`).
- **5-Stage Choreography Kernel (`00-kernel`)**: `createSpring`, `attachPressBloom`, `spawnBloomHalo`, `nudgeNeighbors`, `attachLagShadow`, `rollTextSlot`. All geometric motion (travel, width morph, press squash/bloom, neighbor yielding, text/digit roll) MUST go through `createSpring` + these 4 primitives; CSS `transition` in core layers is strictly limited to resting color/border/background/opacity (`<=220ms`, no `transition: all` or `width`). Keep the 48-control cap: absorb new interaction mechanics into `00-kernel` or `01–21` instead of adding one-off cards.
- **Pigment & Theme**: `initPigmentMixer` (dual-mode pick/mix palette cards, `localStorage` custom presets, pull-cord random mix, hover-wheel dial, dblclick random), `initEyedropperMix` (cross-screen card pigment fly-up with custom brush cursor & 2-char Chinese color naming), `bindThemeToggle`, `setFeel("crisp" | "bouncy" | "heavy")`
- **Engineering Micro-Primitives (Phase 4A–4B)**: `initHoldAction` (`data-dv-hold`, tap vs perimeter-stroke hold), `bindInkRipple` (`data-dv-ripple`), `initCornerFold` (`data-dv-border="corner-fold"`), `initMorphIcon` (`data-dv-morph-icon="menu|lock|bookmark|plane"`), `initDigitRoll` (`data-dv-digits`, zero-reflow tabular spring strip), `initSlotLabel`, `initRinseReset` (1D wave water cup filter clear), `foley` (opt-in zero-mp3 Web Audio: `tap|detent|droplet|stamp|paper`), `autoWire(root)`
- **Reading & Tactile Mechanics (Phase 4C–6)**: `initPeelReveal` (`data-dv-peel` masking tape), `initInkStampAction` (`data-dv-stamp`), `initSelectionHighlighter`, `initMorphTopbar`, `initTubeSqueezeSlider` (continuous spring + velocity tilt + rubber overflow), `initOrigamiFold` (`data-dv-origami`), `initDeckFan`, `initEraserStrike` (`data-dv-eraser`, scrub-to-erase todo with crumbs), `initStudioLamp` (dark-mode ambient desk lamp glow, 0% idle CPU, respects `isMotionMuted()`)
- **Data Gauges (35–40)**: `initSemiGauge`, `initTrackRing`, `initPeakColumns`, `initTickClock`, `initStackColumns`, `initDonutRing` (all `data-dv-gauge="semi|track|peak|clock|stack|donut"` via `autoWire`, `getDataGauge(el)` returns `{set, replay}`; original rebuilds after estilo-mongarde signature pieces, MIT — see references/design-inspiration-sites.md; colour only inside the data, reduced-motion renders final state)
- **Agent Task Card (41)**: `initTaskCard` / `getTaskCard` (`data-dv-task-card` via `autoWire`, `set({status, step, stepIndex, stepTotal, progress, model, elapsed, rate, tokens, focused})`; whole card is the progress fill with particle frontier, thinking/working/compacting/waiting/completed state colours, focused fill vs unfocused left orb, completed shockwave + breathing edge; original rebuild after @double_asa QuotaView task card, no original assets; no audio, reduced-motion renders static full state)
- **Text Size Preview (42)**: `initTextSizePreview` / `getTextSizePreview` (`data-dv-text-size` via `autoWire`, `set(px)`; bottom-sheet panel (grabber, fixed-height preview window with fading last line, ticked slider, Done pill); dragging word-FLIPs every word to its new position as text re-wraps, meta row shows px plus estimated pages consequence (22px→15 pages, 36px→41), aria-valuetext + live region announce; original rebuild after @PostiauxCharles text-size preview; reduced-motion settles directly, no morph or blur)
- **Particle Distribution Chart (43)**: `initParticleChart` / `getParticleChart` (`data-dv-particle-chart` via `autoWire`, `setScenario("downside"|"base"|"upside")`, `resetView()`; dark stage, 2600 lime particles whose density hugs a glowing scenario curve; scenario tabs wave-flow the whole cloud left-to-right while stats tween, drag-brush shows a filled selection with range chip and smoothly animates the zoom, keyboard buttons + canvas arrows/+/-/0; demo data; original rebuild after @UXzadriel particle chart; no audio, reduced-motion renders the final distribution statically)
- **Feature Showcase (44)**: `initFeatureShowcase` / `getFeatureShowcase` (`data-dv-feature-showcase` via `autoWire`, `select(index)`, `opts.items` to override the generic five; left accordion (selected bold, unselected grey, native buttons + aria-expanded, animated panel height) drives a pastel gradient stage that crossfades hues — echoing references/film-gradients.md — with a centered product card playing typing / highlight-accept / chat / signature / health-ring (count-up) scenes, auto-rotate pauses on hover and focus; original rebuild after @shlok776 feature section, copy and scenes generic; no audio, reduced-motion renders scenes complete and static with no auto-rotate)
- **Swipe Confirm (45)**: `initSwipeConfirm` / `getSwipeConfirm` (`data-dv-swipe-confirm data-variant="zipper|coin|eraser"` via `autoWire`, `reset()` / `complete()`, `opts.onComplete`; skeuomorphic materials (red fabric zipper with metal teeth/pull revealing green CONFIRMED fabric, gold coin into a slot Paying→Paid, pink eraser wiping the label with crumbs →Deleted); 1:1 drag, fast fling commits from 55% / slow drag 75%, completion travels the remaining distance, early release springs back; slider role with arrows + Enter/Space and live-region announce; original rebuild after @RaotoleAditya swipe buttons; no audio, reduced-motion settles final state with no crumbs)
- **Day/Night Scene (46)**: `initDayNightScene` / `getDayNightScene` (`data-dv-daynight` via `autoWire`, `setScene("day"|"night")` / `toggle()`, `opts.onToggle`; procedural SVG scene (blue sky + blurred clouds, train band, flower field) in a wide feathered stage; layered day→night timeline — sky darkens, moon rises, train windows light one by one, flowers turn violet, container background flips — floating pill toggle top-right; theme switch changes the scene, not just the palette; independent of site data-theme/data-motion, host may wire onToggle to its theme; original rebuild after @Palakonweb portfolio, see references/design-inspiration-sites.md; reduced-motion swaps instantly)
- **Pill Navigation (47)**: `initPillNav` / `getPillNav` (`data-dv-pillnav` via `autoWire`, `open()` / `close()` / `select(id)` / `clear()`, `opts.items` / `opts.onSelect`; black pill icon nav; hamburger morphs to x, menu panel grows from the pill blurring into focus with staggered items, selecting shared-element-morphs the panel into an icon+x segment (grey at rest, red on hover/focus), closing reverses the morph, Esc closes the panel or exits the segment, focus managed, aria-expanded on the menu button; original SVG icons, no Hugeicons assets; original rebuild after @a1x45h via @noman_huge; no audio, reduced-motion shows/hides directly with no blur morph)
- **Liquid Filters (48)**: `initLiquidFilters` / `getLiquidFilters` (`data-dv-liquid-filters` via `autoWire`, `toggle(id)` / `clear()` / `selectedIds()`, `opts.filters` with per-filter `factor`, `opts.total` / `opts.onChange`; dark stage; selected chips (with icons, in selection order) flow and stretch into one white goo blob with the Filters pill — persistent per-chip shapes on an SVG-goo background layer so text stays crisp, concave waist between segments, degrades to plain rounded shapes — result count tweens with aria-live, deselect splits a chip back out and flows home; chips are native buttons with aria-pressed; demo data; original rebuild after @wtfdivyansh; no audio, reduced-motion settles in place with no liquid morph)
- **Signature & Overlays**: `initActionIsland`, `initHoldConfirm`, `initCommandPalette`, `pushToast`, `initSpringSelect`
- **Forms, Navigation & Atoms**: `initRubberSlider`, `initTagInput`, `initAccordion`, `initSegmented`, `initVerticalNav(el, onChange)`, `initBubblePagination`, `initStepNav`, `initDrainSwitch`, `initPlusMinus`, `initMorphSearch`, `initWheelCounter`, `bindElasticButtons`, `runRefreshFlywheel`, `triggerCopyConfirm`, `setStatusDot`
- **Accessibility Defaults**: `isMotionMuted()` respects OS `prefers-reduced-motion` unless overridden by `data-motion="full"|"off"`; `foley` is silent by default (opt-in persisted via `dv-foley-muted="0"`).
