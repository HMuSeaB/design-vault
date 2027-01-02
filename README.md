# Design Vault

A personal design vault: designs I liked on X, saved as exact numerical specs so an AI can reuse them instead of inventing a purple-blue gradient.

Live gallery: https://hmuseab.github.io/design-vault/ (GitHub Pages, served from `main`). Standalone live pages: [Portfolio](https://hmuseab.github.io/design-vault/portfolio/) · [North (旧城以北)](https://hmuseab.github.io/design-vault/north/) · [A Sheet of Paper (一张纸)](https://hmuseab.github.io/design-vault/paper/) · [A Window (一扇窗)](https://hmuseab.github.io/design-vault/window/) · [Eaves (一檐雨)](https://hmuseab.github.io/design-vault/eaves/) · [Tide (潮汐灯塔)](https://hmuseab.github.io/design-vault/tide/) · [Qishi (栖时)](https://hmuseab.github.io/design-vault/qishi/) · [64-Control Workbench](https://hmuseab.github.io/design-vault/gallery/controls.html).

Modelled on [komako-workshop/stringers](https://github.com/komako-workshop/stringers): one `DESIGN.md` per style, one skill that picks and locks a style, and a visual gallery to choose from. This vault is for web pages, posters, and screens; stringers is for iOS apps.

## What is inside

- **117 styles** (`styles/*/DESIGN.md`) across 14+ groups, 118 standalone demos, and 64 spring-physics micro-controls (48 core + 16 Gouache/Classic Physics add-ons): Tamaken gradients (6), Paper (Flexoki Paper & Gouache Atelier), Guanmo UI Moments 04 and 05 (36 monochrome micro-interactions each), yu1dot, yu1dot page layouts (9), Sakuga (1), stringers (8), twoclipping (1), ChocolateCake (4), returnSGD physics labs (6), Panache handwriting themes and paper (4), JonyChen95 grass Welcome (1), Alex Cristache Mindful Palettes (1), designnokoto studies (5), and yu1dot interactive control labs (3).
- Tier means: S is a best starting point, A is a solid style, B is niche (a tool or a technique), C is archive.
- `styles/index.tsv` - the compact index: slug, tier, mode, kind, mood, source, group.
- `styles/<slug>/DESIGN.md` - the exact spec for one style: colours, type, spacing, radii, components, and a Never list.
- `skills/design-vault/` - the skill: `SKILL.md` plus 9 references (design, motion primitives, craft floor, design decisions, handbook checklist, principles from X, animation repos, design inspiration sites, CTA patterns) and production assets (`assets/themes/skins.css`, `assets/ui-micro-controls.css` / `.js`).
- `skills/yui-blog-motion/` - standalone reusable blog UI & motion skill (`SKILL.md`, `references/blog-shell-tokens.md`, `references/motion-recipes.md`) with a zero-dependency drop-in starter kit (`assets/yui-motion.css` and `assets/yui-motion.js`).
- `showcase/` - interactive zero-build blog & motion primitives showcase site (`showcase/index.html`) featuring the Split Horn Curtain, 62px masked header, alternating scroll reveals, blog card grid, and a 7-card playable/copyable primitives playground.
- `clone/` - a five-page structural replica of [yui540.com](https://yui540.com/): the whole site first, then split into the styles below. See `clone/README.md`.
- `study-remake/` - source-study remake pages (`index.html`, `motions.html`, `motion-40.html`, `buttons.html`, `learn.html`) and Playwright/unpacker tooling (`tools/anim-spec.md`, `unpack.mjs`, `anim-probe.mjs`, `m40-check.mjs`, etc.; raw `unpacked/` cache stays gitignored).
- `portfolio/` - HMuSeaB 2026 zero-build portfolio (Precision Vernier Edition) with live Dialkit spring/foley tuner, pull-cord day/night switch, vernier scroll ruler, and 6 interactive project slices.
- `north/` - zero-dependency WebGL2 3D literary sky sanctuary ("旧城以北 · North") with a continuous three-tier camera (`h = 0 / 1 / 2`), NOAA real-time solar terminator map, refractive Sky City glass crystals, Slate/Dreamcore dual-style toggle, local Markdown bookmark cleaner, and procedural Web Audio foley.
- `paper/` & `window/` - zero-dependency emotional UI diptych ("一张纸" watercolor sheet & "一扇窗" seamless cinemagraph sanctuary) with bidirectional `localStorage` memory bridge and local `scripts/cinemagraph.py` (`--pick` visual annotator + OpenCV/ffmpeg 10s loop generator).
- `gallery/index.html` - the visual picker and the live demo site. Click a card to open its demo, hover a card for the copy-prompt button, filter with the bar (`?f=<group>`), pre-select with `?pick=<slug1>,<slug2>`. The gallery itself wears the Gouache Gallery theme by default, with a pigment mixer that recolours the whole page from mixed paint.
- Production UI kit (the vault's own layer, built 2026-12-14/15): 12 skins in `skills/design-vault/assets/themes/skins.css` (gouache is the flagship; spec in `styles/gouache/DESIGN.md`), spring-physics micro-controls in `assets/ui-micro-controls.js` / `.css` (pigment mixer, eyedropper, digit roll, opt-in foley, reduced-motion aware), 5 blueprints in `gallery/blueprints/` (ai-workspace, saas-console, creator-studio, blog-reader, quiet-reader), the controls workbench at `gallery/controls.html`, and the material surfaces lab at `gallery/demo/material-surfaces.html`.

## Showcase & Reusable Blog Skill

- **Interactive Showcase**: Open `showcase/index.html` directly (no build step) to experience the Split Horn Curtain, alternating `#FFFFFF`/`#F9F9F9` 100px-breath sections, scroll-triggered title wipes/rolls, filterable blog card grid, and live replay/copy-code motion primitives.
- **Drop-in Blog Skill**: Copy `skills/yui-blog-motion/` into your blog or web project's skills folder and link `skills/yui-blog-motion/assets/yui-motion.css` and `yui-motion.js` for the measured shell tokens, `IntersectionObserver` scroll reveals, and `createToggleLoop(el, periodMs)` independent-clock engine.
- **Quiet Reading**: Open `gallery/blueprints/quiet-reader.html` for the production-tested monochrome Chinese long-form blueprint. Its reusable `quiet-reading.css`, normalized heading/TOC contract, responsive dark mode, and `dv-motion` rules live in `skills/yui-blog-motion/`.

## Quickstart

```text
Tell your AI: use my design vault, pick a style for this page.
```

It reads `styles/index.tsv`, shortlists 3 contrasting styles, shows the gallery, and once you pick one it reads that style's `DESIGN.md` and builds the page in that style, keeping all existing features.

To use it in Claude Code, Cursor, or Codex, copy `skills/design-vault/` into your skills folder. In Muse it is already a custom skill once installed.

## Styles so far

### Tamaken gradients (6)

| Slug | Mood |
|---|---|
| tamaken-01-blue-pink-navy | calm blue with a pink highlight |
| tamaken-02-sunset-navy | warm sunset over near-black navy |
| tamaken-03-teal-pink | fresh teal with a pink highlight |
| tamaken-04-cyan-yellow | bright cyan with a sunny yellow highlight |
| tamaken-05-deep-green-pink | deep green with cream and pink highlights |
| tamaken-06-deep-purple-pink | deep purple with cream and pink highlights |

### Paper (2)

| Slug | Mood |
|---|---|
| flexoki-paper | warm paper, calm, no AI purple-blue |
| gouache | painterly gouache atelier, original flagship: pigment mixer, impasto dabs, tape peel |

### Guanmo (2)

| Slug | Mood |
|---|---|
| guanmo-ui-moments-04 | monochrome black, elastic micro-interactions (36) |
| guanmo-ui-moments-05 | monochrome black, gravity and light micro-interactions (36) |

### yu1dot (59)

| Slug | Mood |
|---|---|
| yu1dot-elastic-ui | white, black, moderately elastic toy-like controls (8) |
| yu1dot-like-button | bright yellow, six thumbs-up buttons, code poster |
| yu1dot-moving-ui | monochrome grey settings panel, gentle motion |
| yu1dot-ultra-css-animation | white editor, code left, live preview, timeline |
| yu1dot-character-ui | warm brown, chibi girl and cat inside the controls |
| yu1dot-ui-transitions | blue monochrome, one icon morphing into another |
| yu1dot-expressive-ui | black and white icons, one pink heart, feelings as motion |
| yu1dot-press-mechanisms | black and white controls, every press does something fun |
| yu1dot-keyframes | light grey, four keyframe timing layouts |
| yu1dot-character-animations | bright yellow code posters, Twemoji creatures dancing (5 posts) |
| yu1dot-net-day-night | white field, toy-like world, big MOTION type, one clickable blob; night is the same scene asleep |
| yu1dot-repo-2025-02-25 | title card wipes: slide, mask, arrow, blocks |
| yu1dot-repo-2025-03-11 | five SVG loading icons |
| yu1dot-repo-2026-04-17 | pop-out, page-flip, rolling ball, sudden brake |
| yu1dot-repo-2026-04-18 | building blocks, domino, clatter, pop-out |
| yu1dot-repo-2026-04-22 | shutter, curtain, paint, thread |
| yu1dot-repo-2026-04-25 | scroll, rattle, swap, ripple |
| yu1dot-repo-2026-04-29 | scribble, flip-over, fold, hop |
| yu1dot-repo-2026-05-02 | zoom, dive, download + bar chart, spin |
| yu1dot-repo-2026-05-14 | tissue, curtain, flip-over, headphones |
| yu1dot-repo-2026-06-07 | like animations 1-3, pink hearts |
| yu1dot-repo-2026-06-08 | bookmark animations 1-3, pink and gold |
| yu1dot-repo-2026-06-09 | walking cats 1-2, inline SVG |
| yu1dot-motions-40 | six small toys on a light blue field, each on its own clock |
| yu1dot-motions-41 | six hanging, swinging, snapping things on a purple field |
| yu1dot-motions-32 | grey monochrome cats loading screen, one 22-second story loop |
| yu1dot-motions-42 | pink, soft, a little sleepy: bunting, locker, hearts, ribbon, lantern, bottles |
| yu1dot-motions-82 | black-and-white line icons that morph, two variants per cell |
| yu1dot-motions-39 | pink letters flip and sway, indicator ring, command key morph, presser, folding band, blocks |
| yu1dot-motions-50 | pink square hops pedestals, line chart draws, pill buttons press, LOAD pill, tilting card |
| yu1dot-motions-49 | speech bubbles pop, pills swap, dot rolls a scroll, mochi squash, joystick, splitting dot |
| yu1dot-motions-51 | stamp rods spell a greeting, tumbling square reveals big type, bouncing bubbles, alternating chat |
| yu1dot-motions-27 | grey monochrome cats peek, paw, count, sprout, squash and wobble |
| yu1dot-motions-26 | grey balls collide, toggle slides, minus squashes, capsule tumbles, dots creep, bell sways |
| yu1dot-motions-24 | grey door slides, half-dark circle rolls, big ball bounces, blob squeezes, bar stretches, blind grid |
| yu1dot-motions-25 | grey shapes scatter, bricks stack and collapse, scribble grows, tag swings, page flips D to C |
| yu1dot-motions-43 | grey UI controls as a motions card: tabs, icons, pagination, counter, list/grid, follow |
| yu1dot-motions-47 | grey UI controls as a motions card: browser tabs, light/dark switch, counter, badge, dates, align |

### Sakuga (1)

| Slug | Mood |
|---|---|
| sakuga-set | anime-style UI controls with springs, bursts and SFX words (11 controls ported verbatim from finktheartist/sakuga-vfx, MIT) |

### stringers (8)

| Slug | Mood |
|---|---|
| candy-wheel | candy plastic pocket player, click-wheel and shell colours |
| spearmint-arc | luthier bench at night, mint tuning needle |
| stompbox-gig | gig posters on cream newsprint, effect pedals |
| butter-hatch | hand-kept journal on butter-cream paper |
| ember-ribbon | dim room, one glowing thing: molten ribbons |
| mint-clover | dark room, soft green light, mint check-in ring |
| dust-slant | race-day poster over a black timing board |
| daybreak-collage | quiet white room, bright little posters, dawn gradient |

### yu1dot page layouts (9)

Whole-page registers, measured off the author's portfolio rather than a single post. These carry a page's structure, not a control set: each one ships a preview of its own geometry instead of the shared component demo.

| Slug | Mood |
|---|---|
| yu1dot-page-shell | thin 0.4em titles, one grey card, 100px breaths |
| yu1dot-card-grid | hairline cards, 10% veil, caption fading out of the image |
| yu1dot-motion-index | square previews, dark pill labels, numbered pager |
| yu1dot-tips-grid | bare square demos, caption underneath in heavy grey |
| yu1dot-archive-list | single 720 column, one wide frame per entry |
| yu1dot-banner-wall | clickable 1200:630 banners, tight 16px gutters |
| yu1dot-pill-title | transparent word, a pill sweeping behind it, hairlines drawing in |
| yu1dot-link-list | 1200:630 link cards, source label instead of tags, squash-pop title |
| yu1dot-title-reveals | four section-title reveals measured side by side (technique) |

The whole site they were taken from is rebuilt, page by page, in `clone/`.

### twoclipping (1)

| Slug | Mood |
|---|---|
| twoclipping-ui-morph | one shape morphing through eleven UI states on a 120 BPM beat grid |

### ChocolateCake (4)

| Slug | Mood |
|---|---|
| chocolatecake-text-patterns | text as emotion and weather: 喜怒哀楽, 過去と未来, 雨のち晴れ, 滲ませるような表現 |
| chocolatecake-physics | falling, bouncing, floating: fall-ball, bound, bubble, particle, circle-wave, circle-bubbles |
| chocolatecake-color-kit | a complete colour UI kit: catalog, loading, modal, profile, people, message form, friend request |
| chocolatecake-motion-misc | nineteen small one-off motions from 2018 |

### returnSGD physics labs (6)

Six interactive physics labs, rebuilt from the described principles of returnSGD's [frontend-design-handbook](https://github.com/returnSGD/frontend-design-handbook) physics labs. The handbook has no licence file, so its code is not copied: the principles (goo filter, spring constants, Gaussian falloff, thresholds) are documented in each DESIGN.md and every line of demo code is written for this vault.

| Slug | Mood |
|---|---|
| returnsgd-liquid-fusion | goo filter bridge, capsule and state ball, spring progress |
| returnsgd-rubber-slider | velocity tilts the bubble, overflow stretches, value stays clamped |
| returnsgd-magnetic-button | gravity only nearby, button and text move in parallax |
| returnsgd-gaussian-dock | gaussian falloff, neighbours share one wave |
| returnsgd-slide-archive | drag is preview, release commits, undo restores |
| returnsgd-titanium-card | one pointer drives tilt, glare, and depth |

### Panache (4)

Four handwriting workbench styles from Simon's [Panache](https://github.com/SXP-Simon/Panache) (AGPL-3.0-only, so ideas and values only, original code): three Art Nouveau theme presets and one paper-and-ink technique. The workbench has five palettes in total; Indigo Copper and Amber Azurite are picker options, not built as styles here.

| Slug | Mood |
|---|---|
| panache-iris | Art Nouveau workbench in wisteria, ivory paper, gold wave |
| panache-celadon | deep green celadon seed, warm paper, quiet workbench |
| panache-coral-rose | dusty rose seed, warm paper, soft coral workbench |
| panache-paper-ink | ruled, grid or dot paper, ink with wobble and depth |

### JonyChen95 (1)

One onboarding card from JonyChen95's Kaikou Tu read-aloud extension, posted on X: https://x.com/JonyChen95/status/2132042479646151064. Tokens and principles only, credited to the author; the demo's grass field and brushing physics are original code written for this vault, hex values eyeballed from the video frames.

| Slug | Mood |
|---|---|
| jonychen-grass-welcome | hand-drawn grass field, Welcome revealed by pale sparse blades, quiet onboarding card |

### Alex Cristache (1)

One autumnal palette from Alex Cristache's #MindfulPalettes series (no. 214), posted on X: https://x.com/AlexCristache/status/2132150236097421642. Colour names, hex values and contrast ratios are the printed values from the palette card; tokens only, no source image redistributed.

| Slug | Mood |
|---|---|
| mindful-214-autumn-rust | rusty leaves, rain and cloudy skies; warm rust against misty teal-grey |

Archive, not a pickable style: `yu1dot-collection` - the index of all 24 yu1dot posts (2026-10-30 to 2026-12-05). Use it to find a post, then pick the individual set it was split into.

## Full clone

`clone/` is the whole site before it was split: `index.html` (profile, MOTION, WEB SITE, OSS, BLOG, LOGO, footer) plus `motions.html`, `tips.html`, `archives.html` and `banners.html`, sharing one `site.css` and `site.js`. Open `clone/index.html`; no build step.

Every number in it was measured from the live site in a browser, and nothing from the site is redistributed - the frames are hatched gradients in the vault's own palettes, the copy is this repo's, and the hero mark, mascot and click marks are drawn here. The clone exists so the registers can be compared in one place; the reusable version of each register is the matching `yu1dot-*` style, and `clone/README.md` maps one to the other.

## Demo site

The gallery is the live demo site: https://hmuseab.github.io/design-vault/

Every pickable style has a live demo page at `gallery/demo/<slug>.html`, linked from its gallery card. A demo opens on **the style's own block** - the ported or rebuilt signature - and the shared chassis (hero, controls, cards, pills) sits behind one collapsed line underneath, painted with the style's own tokens. Nothing on the page pretends to be content the style does not have. The nine `layout` styles are the exception: their demo is a preview of their own page geometry - bar, hero, grids, pager, list, wall - because a shared button set says nothing about a page register. Gradient styles use their gradient as the hero; motion styles get an elastic press; the archive (`yu1dot-collection`) has no demo page.

The shell itself follows one measured design language, written down in `gallery/README.md` so it can be reused or reverted.

`python3 scripts/audit_demos.py` re-checks every generated demo against its own `DESIGN.md` - body ground, card fill, accent, card radius, hero title size and weight - and exits non-zero if any page drifted from its spec. It is the reason "the demo is accurate" is a claim with a check behind it rather than an opinion.

Demos are generated, not hand-written: run `python3 scripts/generate_demos.py` after adding or changing a style, then push. The generator reads `styles/index.tsv` plus each `DESIGN.md` front matter and writes self-contained HTML files (inline CSS/JS only, no external assets). The 12 yu1dot-repo-* demo pages port the author's real HTML/CSS from yui540/css-animations (MIT) via `scripts/port_repo_demos.py`, which writes `scripts/repo_demos.py`; re-run the port script if the repo changes. The sakuga-set demo page ports the author's real JS from finktheartist/sakuga-vfx (MIT) via `scripts/port_sakuga.py`, which writes `scripts/sakuga_controls.py`; re-run the port script if the repo changes. The 3 ChocolateCake CSS collections port the author's real HTML/CSS from yui540/ChocolateCake (MIT, 2018) via `scripts/port_chocolatecake.py`, which writes `scripts/chocolatecake_demos.py`; re-run the port script if the repo changes. The nine layout previews live in `scripts/yui_pages.py`, written by hand from values measured in a browser, and are picked up automatically by the generator. The twoclipping-ui-morph, chocolatecake-color-kit, 15 yu1dot-motions-* and 4 panache-* demo pages are builders in `scripts/generate_demos.py`; the 15 `yu1dot-motions-{40,41,32,42,82,39,50,49,51,27,26,24,25,43,47}` blueprints and demos: the first five are source-measured via `scripts/unpack_motions.mjs` (cached locally in gitignored `.local-unpack/`) and verified with `node scripts/verify_motion.mjs <demo.html> .local-unpack/extracted/<id>.json --strict`, while the ten page-2 blueprints are interpretations rebuilt from watching the live cards (timings estimated, no author code read), using strictly original geometric shapes. PyYAML is required (`pip install pyyaml`); on Windows run it as `py -3.12 scripts/generate_demos.py`. The walking-cat-2 demo uses emoji for its flower and leaves because the author's PNG assets are not copied into the vault.

See `CONTRIBUTING.md`. Short version: paste the X link, extract tokens only (colours, type, spacing, radii, rules), credit the author and link the source, do not copy the source image into the repo, and add one row to `styles/index.tsv` plus one `styles/<slug>/DESIGN.md`.

## License

MIT. The styles themselves are credited to their authors in each `DESIGN.md`; the extraction and the skill are MIT.
