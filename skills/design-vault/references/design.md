# Design Track

Give any web page, poster, or screen an intentional, non-AI-slop visual identity backed by a `DESIGN.md` style spec in `styles/<slug>/DESIGN.md`.

## Step 0 - Classify the task before doing anything

| Workspace and request | Mode | What to do |
|---|---|---|
| `DESIGN.md` exists AND user is NOT asking to redesign | Continue | Follow `DESIGN.md` and existing tokens silently. Skip Step 1. |
| Existing screens already establish a coherent style, AND user asks for a small tweak or a new screen | Extend / Refine | Inherit the existing style silently. Never pop a style picker. Skip Step 1. |
| Greenfield page or screen, no `DESIGN.md` yet | New | Run Step 1 (Visual Pick) once. |
| User explicitly says the page looks ugly / AI-generated / asks to reskin | Redesign | Freeze all existing features and content. Run Step 1 (Visual Pick) once. |

## Step 1 - Visual Pick (once per project)

1. Read `styles/index.tsv` to a local file. Columns are `slug`, `tier`, `mode`, `kind`, `mood`, `source`, `group`.
2. Shortlist 3 contrasting styles for the brief: one light, one dark, one bold. Prefer tier S, then A. Tier B only when the brief asks for a tool or a technique. Never shortlist a `kind` of `archive`. Never return near-clones: at most one style per group in a shortlist, unless the user asked for that group.
3. Motion is part of the pick. When the brief involves motion, say which of the two systems the style uses and check it against the tokens in `SKILL.md`: yu1dot styles use the CSS ease-out family (0.6–0.8s, overshoot only in keyframes); Guanmo styles use the JS spring system (spring/ease tokens, 45ms press + 130ms return, spring integrator). Never propose one easing for both authors. A style whose demo is a video-frame approximation (not the author's real code) must be flagged as such in the shortlist.
4. Present the shortlist with the gallery link and the top pick first. The gallery is `gallery/index.html` in this repo; when published it is the repo's Pages site. A `?pick=<slug1>,<slug2>,<slug3>` link pre-selects styles in the gallery.
4. Reply with the style names and why each fits. Ask the user to reply with a number or a slug, or `skip` for clean defaults.

## Step 2 - Lock DESIGN.md

1. Read `styles/<slug>/DESIGN.md` in full before writing code. Exact colours, font sizes, radii, spacing, DOM skeletons, and keyframe stops always come from `DESIGN.md`, not from eyeballing a screenshot.
2. For any `motion`, `collection`, `layout`, or `technique` style (or whenever animations/transitions are part of the brief), read [motion-primitives.md](motion-primitives.md) alongside `DESIGN.md`.
3. If the user asked for any customization, record a short `## Project overrides` block immediately after the YAML front matter at the top of the project's `DESIGN.md`. The user's brief always wins.
4. Create one centralized tokens file (`src/theme/tokens.ts`, `theme.css`, etc.) from `DESIGN.md` before writing screen code.

## Step 3 - Build with Craft Floor

1. Read [craft-floor.md](craft-floor.md) silently before editing UI code.
2. In Redesign mode: preserve every existing feature, state, control, and data field. Replace the visual layer cleanly rather than stripping the product down into a mock.
3. Assemble the exact DOM skeleton first (`overflow: hidden` + `translateZ(0)` clippers, `transform-origin` pivots, pseudo-element layers), then wire the locked motion system from `SKILL.md` and `motion-primitives.md`:
   - yu1dot = exact CSS keyframes (`60%` overshoot / `40%` anticipation or `linear(...)` spring / `cubic-bezier` shell curves) + per-cell independent `setInterval` replay periods (`useToggle` pattern).
   - Guanmo = JS spring physics with the spring/ease tokens and the press/return split.
   - Never mix the two systems, never fall back to the banned pre-rebuild spring (overshoot 1.56), and always load external fonts asynchronously (`media="print" onload="this.media='all'"`) so FCP never stalls CSS intro timelines.
4. Toy first: the signature interaction is the page. Put it in the first viewport, auto-playing on load with staggered/independent clocks, and make a press or click replay it. Generic components go below in a collapsed Details section.
5. Verify against the locked style's `Pitfalls` / `Never` list (and run `scripts/verify_motion.mjs` when Playwright is available); if no preview is available, run a static check on tokens, contrast, curves, and pivots without blocking.
