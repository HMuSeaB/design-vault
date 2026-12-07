# Design decisions (borrowed from the frontend-design-handbook)

Three decisions, adapted for the vault from returnSGD's
[frontend-design-handbook](https://github.com/returnSGD/frontend-design-handbook)
(`design-decisions.html` — three labs on a fictional project, plus the
self-assessment). Ideas and principles only, re-implemented in our own
words and code: the handbook has no licence file, so nothing is copied
from it. Read this before building or reviewing a gallery, demo, clone,
or showcase page.

## 1. First screen: words-first, work-first, or experience-first

Pick the mode by three inputs, not by taste:

- Explanation cost: if the subject needs words before anyone can judge
  it, lead with words. If the work speaks for itself, lead with the work.
- Material quality: if you have a strong visual, show it first; if the
  visual is weak, let the words carry the screen.
- Action goal: what should the visitor do first — read, click, or play?
  The first screen must point at that action.

The vault's pages are work-first by design:

- Gallery: the hero mosaic IS the vault itself (101 styles sampled into
  48 tiles), and the bubble names the action ("101 套，点一下试试").
- Demo pages: the first screen IS the signature toy (`min-height:
  100svh`); the generic component chassis sits below in a collapsed
  Details disclosure. Styles with no signature (Tamaken, Flexoki) are
  the exception — the gradient / paper hero IS the style, so it is the
  first screen by design.
- Clone home: the first screen IS the profile stage (hero mark draw +
  mascot); the bio explains the study underneath.
- Showcase: the first screen IS the hero sculpture and its spec table.

Test (from the handbook): cover the project name. Title, material, and
action must still match the subject. If they don't, the first screen is
carrying the wrong mode.

## 2. Decoration restraint

Every visual element needs one sentence of justification. Keep only
what carries information:

- Real steps keep their numbers. Repeated promo eyebrows,
  non-sequential numbers, and stacked frames go.
- "Fill the space" and "looks premium" are not reasons.
- A card's thumb, live mini, meta, dot, and copy button are all
  justified — they are the content, not decoration around it.

Vault history: the clone home footer repeats the gallery+root social
icons already present in the profile block. Left unchanged on purpose:
the footer row is a measured replica of the original site's footer and
its job is persistent navigation. Record a reason like this when a
duplicate stays, instead of silently keeping it.

## 3. Whole-page motion choreography: focused, not busy

Busy means nav + heading + palette + button all performing at once.
Focused means one focus first, feedback follows the action.

- Auto animation needs a clear opening, a focus, and an end. Keep a
  burst under ~1.5s.
- Ongoing motion must be stoppable. The gallery's ~80 card minis run
  simultaneously, so the gallery has a pause/resume toggle in the bar
  (hidden under reduced motion, where the minis are already static).
  The showcase curtain has replay buttons in the header, playground,
  and footer.
- Reduced motion must keep static content plus text feedback — never a
  blank page. The gallery, clone, showcase, and the demo generator all
  handle `prefers-reduced-motion`.
- Load choreography is sequenced, not simultaneous: curtain first,
  then body fade, then tiles stagger, then the bubble pops. One focus
  at a time.

## Self-assessment before coding or reviewing a page

Answer these four questions (from the handbook's review checklist,
adapted to the vault):

1. 内容够具体吗？ Is the content specific — real tokens, real numbers,
   real subjects — not placeholders?
2. 重点够明确吗？ Is the focus clear — does the first screen say what
   to do next?
3. 装饰有理由吗？ Is every decoration justified in one sentence?
4. 任务能完成吗？ Can the task be completed — narrow screen, keyboard,
   reduced motion?

Plus one vault rule: numbers in copy must match `styles/index.tsv`.
Stale counts ("42 styles", "51 套") are factual errors, not decoration.
When the style count changes, search the repo for the old count before
pushing.
