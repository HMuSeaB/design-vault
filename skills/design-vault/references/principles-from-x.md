# Principles from X

Collected 2026-12-10 from eight X posts, fetched via the fxtwitter light
route (main post only, no replies). Entry 9 added 2026-12-17 the
same way. Each entry is a transferable principle or method, not a style.
Values are recorded only where the source verified them; anything
unverified is flagged as such in its entry.

## How to use this file

Principles, not templates. Each entry states a rule and the evidence behind
it. Read the interface first, then use the principle to judge what is
already there. Rebuilding an interface so it fits a rule is the failure
mode, not the goal. Consult the one entry that matches the decision in front
of you (material, brand, spec discipline, mascot, colour, template, theme,
typography, keyboard navigation);
do not apply all nine at once.

The three strongest entries are Volkan (material tokens), Komako (brand
method plus two verified palettes), and Yunn (DESIGN.md discipline). The
rest are principle notes of decreasing weight; appshub is a short theme
note only.

## 1. Material is a measurable spec — Volkan (@volkanakielle)

Source: https://x.com/volkanakielle/status/2129989682586849655

Principle: a material is specified by a small set of measurable values,
not by a vibe word. Each of the ten materials below ships with copy-ready
CSS built from the same ingredients: background alpha, backdrop blur and
saturation, a 1px white edge, and an inner highlight. A material is judged
by testing the same card on three grounds — light, dark, and a
high-saturation colour — and if it only works on one ground, it is not a
material yet.

The ten materials: Clear, Frosted, Liquid, Satin, Smoked, Amber, Pearl,
Obsidian, Chrome, Aluminium. The full CSS values live in the source post;
only the ingredient list and the test setup are recorded here.

Test setup, verified: grid 24; orange #E5522B; near-black #1A1A19.

Vault use: material and token reference only.

Tension to respect: glassmorphism pulls against this vault's de-AI-slop
direction. Archive these as material reference. Do not feature them as a
headline style.

## 2. A brand language must survive a different context — Komako (@komako2026)

Source: https://x.com/komako2026/status/2130115298015777092

Principle: a brand's design language is portable only if it is written
down as a spec (one DESIGN.md per brand) AND verified by applying it to a
different context. Here the verification is four phone screenshots per
brand, each showing the same language in a different app. The
cross-context test is the method: a language that only works in its home
app is not a language.

Two palettes were verified in the video and are recorded here as candidates
for future styles:

- Opal: #07070A, #121118, #F3F1F6, #8C8899, #B9A6FF. Character: one screen
  one stone, fine large numerals.
- TASCHEN: #F3EEE4, #F5BF1A, #151413, #2443B8, #E5361F. Character: one book
  one colour, flat blocks plus oversized titles.

Vault use: source note pointing to the stringers brand track, plus the two
palettes above as style candidates. Do not bulk-import 300 brands; the
method and the two verified palettes are the takeaway, not the catalogue.

## 3. One DESIGN.md solves 90% of aesthetics — Yunn (@Yunn260414)

Source: https://x.com/Yunn260414/status/2130482851330265281

Principle: write the spec first. One DESIGN.md, demonstrated end to end
against a single style, removes most aesthetic decisions before any screen
is built. The transferable part is not the style itself but the discipline
around it: a don'ts list and a hard accent budget.

Demonstrated set, the Braun palette, verified: #E5E6E8, #F2F3F4, #EA5413,
#141517, #5C616A. Its details: 1px fine seams, a perforated dot grid, and
a single signal orange used only on functional elements.

Don'ts, recorded as principles:

- No purple-blue gradients.
- No abused blur or shadow.
- No marketing speak.

Hard rule: accent colour no more than 5% of the screen.

Vault use: principle note, plus the Braun palette as a token reference.
The don'ts list and the 5% rule directly support this vault's de-AI-slop
stance.

Not verified: the ten styles in the post are AI-brainstormed and then
human-picked, so their provenance is weaker than author-original work such
as yu1dot. The first comment mentions two sets that do not appear in the
article. The article payload was once mixed up during fetching, so the
details above are worth a browser re-check before they are relied on for a
build.

## 4. The mascot is the palette and the state machine — drogarthas (@drogarthas)

Source: https://x.com/drogarthas/status/2130310417641562156

Principle: mascot colour is the whole app palette, and mascot expression
is an emotion state machine. The structure is three acts: greeting, with
the mascot taking half the screen; task, with the mascot small and floating
on a card; celebration, with the mascot arms up, plus data and a rest call
to action. One mascot, one palette, one set of expressions — the mascot
carries the identity so the interface does not need a second system.

Blue version, verified: fur #1C50E1 to #205CEB; background gradient
#D1DBFD to #0438E0.

Pink version (the original), verified: fur #FA6868; background #F7B6A6 to
#F55169.

Credit: the original author is Kris Anfalova. drogarthas re-filmed the
format and wrote the Claude frame-by-frame analysis method used to study
it. Credit Anfalova for the idea; credit drogarthas for the analysis.

Vault use: one principle note. Blue and pink are the same idea, not two
entries.

## 5. Colour is a system with roles — Isaac (@isaacdsign)

Source: https://x.com/isaacdsign/status/2130374365435060500

Principle: colour is a system with roles, from the post "Color for
Designers". The rules:

- 60-30-10: sixty percent dominant, thirty percent secondary, ten percent
  accent.
- A ten-level scale, 50 to 900, per colour.
- Name colours by role, not by appearance.
- One clickable colour.
- 4.5:1 contrast as the floor.
- Greys tinted with the brand colour, never neutral grey.
- Shadows tinted, never pure black at 25%.

Verified blue scale, endpoints only: 50 #EEF5FF, 600 Base #0071E3, 900
#003166. Intermediate steps were not captured here.

Vault use: colour-principle note, not a style. The post has 7,504
bookmarks, which is a signal of reference value.

Not verified: the post's thirteen diagrams were not fetched (the light
route could not see them), so the scale above is recorded from text only.

## 6. A DESIGN.md is a template with a priority order — tanglele / 木渡川 (@tanglele0318)

Source: https://x.com/tanglele0318/status/2130183785908232650

Principle: a DESIGN.md is a template, not a free-form document. It has a
YAML parameter header and an omitted-items checklist, so what is undecided
is visible instead of silently defaulted. When rules conflict, they resolve
by a fixed priority: accuracy over accessibility over spatial hierarchy
over brand over local motion. There are two modes, reproduce and migrate,
and three stages, seed then draft then verified. The template was built by
deconstructing Google and Vercel.

Example palette, verified: terracotta #AE5938 with warm paper #FBF7ED.

Vault use: principle note. This vault's own DESIGN.md writing can use this
template directly — the header, the checklist, and the priority order are
the parts to adopt.

Not verified: the post's nine embedded images were not fetched, so the
visual examples behind the template are not recorded here.

## 7. A theme system driven by the wallpaper — appshub_cc (@appshub_cc)

Source: https://x.com/appshub_cc/status/2130641630554452023

Principle, short: a theme system driven by the wallpaper. Frosted-glass
cards take their colour from the wallpaper (Monet colour extraction), with
four button shapes and light/dark theme tokens kept in alignment. The
wallpaper is the single source of colour; the tokens follow it.

Vault use: short theme-system note only. Not a full entry.

Not verified: the screenshots show the app name as WoBox / 玛卡巴卡, not
Bettbox, and the reason for the difference is unverified. The teal accent
was not precisely measured, so no hex value is stated here.

## 8. Sixteen AI design prompts, typography included — Kxians (@xulijian1994)

Source: https://x.com/xulijian1994/status/2130822619801002306

Principle: Kxians summarised two viral design guides by Isaac, founder of
Default Studio (the same Isaac as entry 5), covering 40 points on
typography and colour, into 16 AI design prompts in three groups:
typography (01-07), colour and atmosphere (08-12), interaction and design
engineering (13-16). The prompt form is "if you want X, do Y" — strengthen
wherever the design sense is lacking, or package all 16 as one skill.

The colour and interaction items corroborate entry 5 and are not repeated
here: 08 (escape cheap colour, 60-30-10), 11 (tint shadows to surroundings,
never default pure black), 13 (one clickable colour, five states, red for
error, green for success), 14 (contrast 4.5:1, measured with a tool).
The new contribution is typography (01-07), which this file previously
lacked. Recorded in full:

- 01 Font texture: one complete font family, two to three weights; serif
  or sans by product positioning; small text prefers a larger x-height;
  headings and body use suitable separate versions; enable optical sizing;
  two fonts must be visibly different yet complementary, never too similar.
- 02 Visual hierarchy: 16px base, 1.25x scale (16, 20, 25, 31, 39, 49px);
  hierarchy from size, weight, colour, and whitespace; solve with size
  before adding bold, colour, or decoration; never let every element fight
  for attention.
- 03 Magazine long text: body at least 16px, line-height 1.4-1.6,
  headings 1.1-1.2; English 45-75 characters per line, Chinese shorter;
  limit wide-screen body container width; left-align long paragraphs,
  never centred, forced-justified, or orphaned.
- 04 Display headings and brand text: a dedicated display font; keep the
  built-in kerning, check AV, To, Ty spacing, adjust tracking to glyph
  shape and visual centre; keep multi-line headings compact and balanced,
  never end a line with a few stray words; never apply body params to
  display type.
- 05 Text and icon refinement: optical alignment from baseline, cap
  height, and the icon's actual visible area, not mechanical centring;
  adjust round and irregular icons to their visual centre; leave room for
  ascenders and descenders; let quotes and bullets hang past the text edge.
- 06 Finance and dashboard numbers: tabular-nums for amounts, prices,
  percentages, timers, and stats, so updates do not shift layout; keep
  same-column numbers aligned; distinguish metrics, units, and notes with
  limited sizes and weights, not extra noise.
- 07 Unified typography: global Typography Tokens (family, size, weight,
  line-height, tracking); body keeps default tracking; uppercase short
  labels get extra letter-spacing; Sentence case by default, all-caps only
  for short labels; new components reuse the existing spec first.

Vault use: typography-principle note, companion to entry 5. The seven
typography rules are the basis for checks 12-18 in the cheap-ui-check
skill. The remaining colour items (09 ten-level scale with OKLCH, 10
tinted neutrals, 12 independent dark-mode system) and engineering items
(15 semantic Color Tokens, 16 grayscale test) are recorded here as
principles, not as checklist items.

Not verified: Isaac's two original guides were not fetched directly; the
16 prompts are recorded from Kxians' summary text only. The post itself is
small (72 likes), but its source is Isaac's guides, which are the
authority here.

## 9. In a command menu the highlight moves, not the list — Gabriell (@gabriell_lab)

Source: https://x.com/gabriell_lab/status/2133562172168962364

Principle: in a ⌘K menu, keyboard navigation should move the highlight
through a still list, not slide the list under a pinned highlight.
`scrollIntoView()` defaults to `block: 'start'`, so every arrow press pins
the selected row to the top of the viewport and the whole list shifts under
it; the eye has nothing to follow and loses its place. `block: 'nearest'`
scrolls only when the row reaches the edge, and then only by the minimum
needed to keep it visible.

Rule: for a vertical menu where the highlight should travel with keyboard
selection — command palette, custom dropdown, search results — default to
`scrollIntoView({ block: 'nearest' })` rather than the `block: 'start'`
default. The highlight moves inside the viewport; the list scrolls only at
the boundary. A deliberately pinned highlight, row fixed while the list
slides under it, is a legitimate choice in some menus, but it is the
exception: record why, so it reads as a decision and not as a default
nobody chose. When the list has a sticky header or footer bar, add
`scroll-margin` on the rows so the highlighted row does not land flush
under the chrome.

Vault use: interaction check for controls with keyboard paths (menus,
dropdowns, palettes), alongside the handbook checklist's keyboard QA.
The symptom to name in review: "the list jumps on every arrow press"
usually means `block: 'start'` (or a manual `scrollTop` reset) is pinning
the row by accident rather than by design.

Not verified: recorded from the post text; the attached demo video was not
frame-checked. The `scrollIntoView` semantics themselves are standard.
