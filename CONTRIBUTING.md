# Adding a design from X

## What to send

Paste the X post link and, if it is an image post, the image. Say what you like about it in one line if it is not obvious: the colours, the layout, the type, the mood.

## How a new style is added

1. Pick a slug: lowercase, hyphenated, for example `tamaken-01-blue-pink-navy`.
2. Read the source image and extract tokens only: colour hex values, type sizes and weights, spacing, radii, component rules, and a Never list.
3. Write `styles/<slug>/DESIGN.md` in the same format as the existing ones, with YAML front matter and a source link plus author credit at the top. Every DESIGN.md must end with a `## Learned` section containing exactly one sentence starting with `这套教了我什么：` — the one transferable lesson from this style (a timing, a curve, a composition rule, a failure mode), not a description of what it looks like.
4. Add one row to `styles/index.tsv`: slug, tier (S for a best starting point, A for a solid style, B for a niche tool or technique), mode (light, dark, or light+dark), kind, mood, source, group (Tamaken, Flexoki, Guanmo, yu1dot, or the new author's name). If the post belongs to an author collection that already exists, do not make a second archive: add the individual set and link it from the collection file.
5. Add a card to `gallery/index.html` using the same gradient or colours, so it shows up in the picker, in the right group section. The whole card opens the demo. If the style is a motion style, add a Play badge and a small live animated preview to the card.
6. Do not copy the source image, screenshot, or post into the repo. Link to it instead.

## Motion styles: port real code, never invent

1. If the author has a public repo with the implementation, port the real code into the demo (check the repo first: yu1dot's css-animations, Guanmo's ui-moments). Quote the keyframes, easings, durations, and pivots verbatim; record the source file in the DESIGN.md.
2. If there is no repo implementation, the demo may be built from video frames only, and must be labelled as a video-frame approximation in the page source note and in the DESIGN.md. Sample colours from video frames with PIL and record the measured values; never guess a hex value. Motion timing read off a video is an approximation, not the author's code: say so.
3. Never invent a control the author's repo has no implementation for. Eclipse and Magnetic Button were both invented from Guanmo video frames and had to be removed: the repo has no Eclipse anywhere, and its real control is the 40-dot Magnet Grid, not a leaning button. When a catalogue cell has no implementation, leave it out of the demo and note it as video-only in the DESIGN.md.
4. Apply the author's motion system, not a generic one. yu1dot: pure CSS timeline, ease-out family `cubic-bezier(0.87, 0.05, 0.02, 0.97)` / `cubic-bezier(0.64, 0.08, 1, 0.97)`, 0.6–0.8s, overshoot only in multi-stop keyframes, transform and opacity only, auto-play on load with staggered delays, click replays. Guanmo: JS spring physics, spring `cubic-bezier(0.3, 1.45, 0.5, 1)` and ease `cubic-bezier(0.16, 1, 0.3, 1)`, press 45ms (scale 0.95–0.96 plus opacity 0.78) with 130ms springy return, shared `springValue` integrator and `rubberBand`/`bindDrag` for drag controls. Never unify the two systems. The old single spring (overshoot 1.56) is banned everywhere.
5. Rebuild the original's poster or stage, not a widget row. If the post is a code poster, the demo is that poster: same field colour, code window, pill, and characters. The signature toy fills the first viewport (`min-height: 100svh`, centred square stage); generic components go below in a collapsed Details disclosure.
6. Mark coverage in the DESIGN.md: list which catalogue cells are live in the demo and which are missing and why.

## Design decisions, borrowed from the frontend-design-handbook

Three decisions, borrowed (ideas only, re-implemented in our own words and code) from returnSGD's frontend-design-handbook (https://github.com/returnSGD/frontend-design-handbook), whose design-decisions labs work them through on a fictional project. The handbook has no licence, so nothing is copied from it — only the principles. Read the full adaptation in skills/design-vault/references/design-decisions.md before building or reviewing a gallery, demo, clone, or showcase page.

1. First screen: words-first, work-first, or experience-first. Pick by explanation cost, material quality, and action goal. The vault's pages are work-first: the gallery hero mosaic IS the vault, a demo page's first screen IS the signature toy, the clone home's first screen IS the profile stage. Test: cover the project name — title, material, and action must still match the subject.
2. Decoration restraint: every visual element needs one sentence of justification. Keep only what carries information (real steps keep their numbers; repeated promo eyebrows, non-sequential numbers, stacked frames go). "Fill the space" and "looks premium" are not reasons.
3. Whole-page motion choreography: focused, not busy. One focus first, feedback follows the action. Auto animation needs a clear opening, focus, and end; keep a burst under ~1.5s; ongoing motion must be stoppable (the gallery minis have a pause toggle) and reduced-motion must keep static content plus text feedback.

Self-assessment before coding or reviewing a page: 内容够具体吗？ 重点够明确吗？ 装饰有理由吗？ 任务能完成吗？ (narrow screen, keyboard, reduced motion). Numbers in copy must match styles/index.tsv — stale counts ("42 styles", "51 套") are factual errors, not decoration.

## Verification checklist (before pushing)

- Regenerate the demo pages from scratch and confirm all pages rebuild.
- Read skills/design-vault/references/handbook-checklist.md before building or reviewing a demo page, and run its checks: route, direction from the DESIGN.md, semantic colour roles, vanilla-stack implementation, visual QA.
- Every inline script passes `node --check`.
- No easing with a second control point above 1.45 appears anywhere (the banned pre-rebuild spring overshoots to 1.56).
- No file contains full-width square bracket characters. Use plain-text headings.
- Every DESIGN.md ends with a `## Learned` section holding exactly one sentence starting with `这套教了我什么：`.
- No `transition: all`, no animated `box-shadow` or `filter`, no `width` animation (use `transform: scaleX` for progress fills).
- No platform emoji standing in for a fixed glyph (use a vector shape; emoji renders differently per device).

## What does not belong here

- A design you do not have a source link for.
- A full copy of someone else's paid asset, font, or image.
- A style with no usable tokens, for example a screenshot too blurry to read colour values from.

After regenerating, run `python3 scripts/audit_demos.py`: it fails if a demo's painted values (background, card fill, accent, radius, title size and weight) do not match the style's own `DESIGN.md`.
