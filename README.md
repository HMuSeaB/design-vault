# Design Vault

A personal design vault: designs I liked on X, saved as exact numerical specs so an AI can reuse them instead of inventing a purple-blue gradient.

Live gallery: https://hmuseab.github.io/design-vault/ (GitHub Pages, served from main; if the site is not live yet, enable it once in repo Settings, Pages, Source: Deploy from a branch, branch main, folder root).

Modelled on [komako-workshop/stringers](https://github.com/komako-workshop/stringers): one `DESIGN.md` per style, one skill that picks and locks a style, and a visual gallery to choose from. This vault is for web pages, posters, and screens; stringers is for iOS apps.

## What is inside

- 20 styles in 4 groups: Tamaken gradients (6), Flexoki Paper (1), Guanmo UI Moments 04 and 05 (36 monochrome micro-interactions each), and yu1dot (11). The yu1dot group is one elastic UI set, 8 individual sets, and one character-animation collection; its 24-post author collection is kept as an archive index only, not a pickable style.
- Tier means: S is a best starting point (4 of them), A is a solid style, B is niche (a tool or a technique), C is archive.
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

### yu1dot (11)

| Slug | Mood |
|---|---|
| yu1dot-elastic-ui | white, black, moderately elastic toy-like controls (8) |
| yu1dot-like-button | bright yellow, thumbs-up wobble, code poster |
| yu1dot-moving-ui | monochrome grey settings panel, gentle motion |
| yu1dot-ultra-css-animation | white editor, code left, live preview, timeline |
| yu1dot-character-ui | warm brown, chibi girl and cat inside the controls |
| yu1dot-ui-transitions | blue monochrome, one icon morphing into another |
| yu1dot-expressive-ui | black and white icons, one pink heart, feelings as motion |
| yu1dot-press-mechanisms | black and white controls, every press does something fun |
| yu1dot-keyframes | light grey, four keyframe timing layouts |
| yu1dot-character-animations | bright yellow code posters, Twemoji creatures dancing (5 posts) |

Archive, not a pickable style: `yu1dot-collection` - the index of all 24 yu1dot posts (2026-10-30 to 2026-12-05). Use it to find a post, then pick the individual set it was split into.

## Demo site

The gallery is the live demo site: https://hmuseab.github.io/design-vault/

Every pickable style has a live demo page at `gallery/demo/<slug>.html`, linked from its gallery card. Each demo shows the same component set (nav, hero, buttons, toggle, text input, cards, pills, footer) styled from that style's own `DESIGN.md` tokens, so styles can be compared side by side. Gradient styles use their gradient as the hero; motion styles get an elastic press; the archive (`yu1dot-collection`) has no demo page.

Demos are generated, not hand-written: run `python3 scripts/generate_demos.py` after adding or changing a style, then push. The generator reads `styles/index.tsv` plus each `DESIGN.md` front matter and writes self-contained HTML files (inline CSS/JS only, no external assets).

See `CONTRIBUTING.md`. Short version: paste the X link, extract tokens only (colours, type, spacing, radii, rules), credit the author and link the source, do not copy the source image into the repo, and add one row to `styles/index.tsv` plus one `styles/<slug>/DESIGN.md`.

## License

MIT. The styles themselves are credited to their authors in each `DESIGN.md`; the extraction and the skill are MIT.
