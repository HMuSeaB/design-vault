# Handbook checklist (adapted for the vault)

A pre-build and pre-review checklist, adapted in our own words from
returnSGD's [excellent-frontend-design skill](https://github.com/returnSGD/frontend-design-handbook/blob/main/downloads/excellent-frontend-design/SKILL.md)
(`SKILL.md` v0.2.0, plus `references/shared/visual-system.md`,
`references/shared/implementation.md`,
`references/shared/code-patterns.md`, and
`assets/review-checklist.md`). The handbook has no licence file, so
nothing is copied from it — only the workflow, rewritten for this
vault. Read this before building or reviewing a demo page.

## 1. Route first

The vault has one route: creative. Every page is a creative showcase
of a single style — a gallery card, a demo page, a clone page, or the
showcase. There is no employer-brand route here, and no administrative
dashboard route. If the work is not "show one style well", stop and
re-scope before building.

State the page's job in one sentence before touching code: which
style, which toy, what the visitor does first.

## 2. Visual direction comes from the style's DESIGN.md

Do not pick a direction freely. Read the style's `DESIGN.md` and its
`styles/index.tsv` row first; the direction IS the style:

- Colours, type, spacing, radii, and the Never list come from the
  front matter and the body — never invented, never borrowed from
  another style.
- The signature toy is the direction's centre: it fills the first
  viewport (`min-height: 100svh`). The generic chassis (hero,
  controls, cards, tokens) goes below in a collapsed Details
  disclosure, painted with the same tokens.
- One style per page, unless the user explicitly asks to pair two.

## 3. Semantic colour roles from the style's tokens

Map the style's tokens to roles before writing CSS — the generator
does this with `resolve_tokens`, and a hand-built page must do the
same by eye:

- background: the page field (`colors.background`)
- surface: cards and the stage (`colors.card`)
- text: primary text (`colors.element`, or white on a dark field)
- muted: secondary text (`colors.element-dim`)
- border: hairlines (`colors.element-faint`)
- action: the primary button and links (the resolved accent)
- on-action: text on the accent (white or near-black, whichever
  contrasts more — a plain luminance cut-off is not enough)
- focus: visible focus outlines on every interactive element

Test actual foreground/background pairs, not the tokens in isolation.
The audit (`scripts/audit_demos.py`) checks the painted values
against the `DESIGN.md` numerically; contrast is the builder's job
on top of that (WCAG AA: normal text 4.5:1, large text 3:1).

## 4. Implementation in the vault's vanilla stack

- Vanilla HTML/CSS/JS only. No libraries, no dependencies, no
  framework — do not introduce one without justification.
- Semantic HTML: landmarks, logical headings, buttons for actions,
  links for navigation, labelled inputs, meaningful alt text. Prefer
  native controls; ARIA only when necessary. Keyboard, visible focus,
  escape, and status announcements where the toy has state.
- Motion is transform and opacity only. No `transition: all`, no
  animated `box-shadow` or `filter`, no width animation (use
  `transform: scaleX` for progress fills), no easing with a second
  control point above 1.45 (the banned spring overshoots to 1.56).
- Apply the style's own motion system, never a generic one: yu1dot
  is a pure CSS timeline, Guanmo is JS spring physics, returnsgd
  labs share one bounded spring scheduler (stiffness 220, damping
  24). Never unify them.
- Never copy a source image, screenshot, or post into the repo, and
  never copy code from an unlicensed source. Tokens only, plus a
  source link and author credit. Rebuild from principle, label
  video-frame approximations as such, and never invent a control the
  author's repo has no implementation for.

## 5. Visual QA — render and inspect

- Regenerate the demo pages from scratch (`python3
  scripts/generate_demos.py`) and run `python3
  scripts/audit_demos.py`: it fails if a demo's painted values do
  not match its own `DESIGN.md`.
- `node --check` every inline script on new or changed pages.
- Inspect at 390 / 768 / 1440px widths, keyboard-only, and with
  reduced motion on. This VM cannot take screenshots, so the live
  site is eyeballed by the user — say plainly what was not
  screenshot-verified, and fix from their screenshot if they report
  a visual problem.
- Exercise the real states: sliders, toggles, drag, keyboard paths,
  focus order, the armed/committed/undone states of a lab, and the
  reduced-motion fallback (static content plus text feedback, never
  a blank page).
- Numbers in copy must match `styles/index.tsv`. Search the repo for
  the old count before pushing.
- Every `DESIGN.md` ends with a `## Learned` section holding exactly
  one sentence starting with `这套教了我什么：`.

## Instruction levels (adapted)

- MUST: respect the user's scope; truthful content (no invented
  data, claims, or integrations); functional integrity; accessibility
  (keyboard, focus, contrast, reduced motion); safe fallbacks; no
  copied code or images; every style credited with a source link.
- SHOULD: coherent hierarchy, maintainable tokens, performance
  (transform/opacity, no frames once a spring settles), responsive
  layout, visual QA on every change.
- MAY: gradients, unusual fonts, textures, asymmetric layouts,
  animation and experimental effects — when the style justifies them.
  Never treat a specific font, palette, card shape, or animation as
  mandatory: the style's `DESIGN.md` decides, not a default.

## Review checklist (before pushing)

- [ ] Route and the page's one-sentence job identified
- [ ] Direction read from the style's `DESIGN.md`, not invented
- [ ] Colour roles mapped and actual pairs contrast-checked
- [ ] Vanilla stack, semantic HTML, keyboard and focus working
- [ ] Motion in the style's own system; no banned easing, no
  `transition: all`, no animated `box-shadow`/`filter`
- [ ] Demos regenerated, audit passed, `node --check` passed
- [ ] 390 / 768 / 1440px, keyboard, reduced motion inspected or
  explicitly marked unverified
- [ ] Counts in copy match `styles/index.tsv`; every new `DESIGN.md`
  has its `Learned` line
- [ ] Defects fixed and rechecked, or disclosed in the report
