# Design Vault

A personal design vault: designs I liked on X, saved as exact numerical specs so an AI can reuse them instead of inventing a purple-blue gradient.

Live gallery: https://hmuseab.github.io/design-vault/ (GitHub Pages, served from main; if the site is not live yet, enable it once in repo Settings, Pages, Source: Deploy from a branch, branch main, folder root).

Modelled on [komako-workshop/stringers](https://github.com/komako-workshop/stringers): one `DESIGN.md` per style, one skill that picks and locks a style, and a visual gallery to choose from. This vault is for web pages, posters, and screens; stringers is for iOS apps.

## What is inside

- 52 styles in 8 groups: Tamaken gradients (6), Flexoki Paper (1), Guanmo UI Moments 04 and 05 (36 monochrome micro-interactions each), yu1dot (29), Sakuga (1), stringers (8), twoclipping (1), and ChocolateCake (4). The yu1dot group is one elastic UI set, 8 individual sets, one character-animation collection, one day/night scene inspired by yuidot.net, 12 collections from the author's own repo yui540/css-animations (2025-02-25 to 2026-06-09, 42 demos in total), and 5 ambient-loop styles rebuilt from yui540.com/motions (#40, #41, #32, #42, #82); its 24-post author collection is kept as an archive index only, not a pickable style. The ChocolateCake group is 4 collections from the author's 2018 repo yui540/ChocolateCake (text patterns, physics toys, colour kit, motion misc — 36 works in total).
- Tier means: S is a best starting point (10 of them), A is a solid style, B is niche (a tool or a technique), C is archive.
- `styles/index.tsv` - the compact index: slug, tier, mode, kind, mood, source, group.
- `styles/<slug>/DESIGN.md` - the exact spec for one style: colours, type, spacing, radii, components, and a Never list.
- `skills/design-vault/` - the skill: `SKILL.md` plus `references/design.md` and `references/craft-floor.md`.
- `gallery/index.html` - a visual picker. Open it, click a style to copy its prompt, or use `?pick=<slug1>,<slug2>` to pre-select.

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

### Flexoki (1)

| Slug | Mood |
|---|---|
| flexoki-paper | warm paper, calm, no AI purple-blue |

### Guanmo (2)

| Slug | Mood |
|---|---|
| guanmo-ui-moments-04 | monochrome black, elastic micro-interactions (36) |
| guanmo-ui-moments-05 | monochrome black, gravity and light micro-interactions (36) |

### yu1dot (24)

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

Archive, not a pickable style: `yu1dot-collection` - the index of all 24 yu1dot posts (2026-10-30 to 2026-12-05). Use it to find a post, then pick the individual set it was split into.

## Demo site

The gallery is the live demo site: https://hmuseab.github.io/design-vault/

Every pickable style has a live demo page at `gallery/demo/<slug>.html`, linked from its gallery card. Each demo shows the same component set (nav, hero, buttons, toggle, text input, cards, pills, footer) styled from that style's own `DESIGN.md` tokens, so styles can be compared side by side. Gradient styles use their gradient as the hero; motion styles get an elastic press; the archive (`yu1dot-collection`) has no demo page.

Demos are generated, not hand-written: run `python3 scripts/generate_demos.py` after adding or changing a style, then push. The generator reads `styles/index.tsv` plus each `DESIGN.md` front matter and writes self-contained HTML files (inline CSS/JS only, no external assets). The 12 yu1dot-repo-* demo pages port the author's real HTML/CSS from yui540/css-animations (MIT) via `scripts/port_repo_demos.py`, which writes `scripts/repo_demos.py`; re-run the port script if the repo changes. The sakuga-set demo page ports the author's real JS from finktheartist/sakuga-vfx (MIT) via `scripts/port_sakuga.py`, which writes `scripts/sakuga_controls.py`; re-run the port script if the repo changes. The 3 ChocolateCake CSS collections port the author's real HTML/CSS from yui540/ChocolateCake (MIT, 2018) via `scripts/port_chocolatecake.py`, which writes `scripts/chocolatecake_demos.py`; re-run the port script if the repo changes. The twoclipping-ui-morph, chocolatecake-color-kit and 5 yu1dot-motions-* demo pages are hand-built builders in `scripts/generate_demos.py` (vault-native rebuilds from the post description, the color-kit style.js/index.js, and live observation of yui540.com/motions). The walking-cat-2 demo uses emoji for its flower and leaves because the author's PNG assets are not copied into the vault.

See `CONTRIBUTING.md`. Short version: paste the X link, extract tokens only (colours, type, spacing, radii, rules), credit the author and link the source, do not copy the source image into the repo, and add one row to `styles/index.tsv` plus one `styles/<slug>/DESIGN.md`.

## License

MIT. The styles themselves are credited to their authors in each `DESIGN.md`; the extraction and the skill are MIT.
