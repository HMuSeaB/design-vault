# clone — a structural replica of yui540.com

Five pages that reproduce the site's **structure**: the fixed bar, the opening curtain, the profile block, the four section-title mechanisms, the card grids, the footer, and the four sub-page registers.

This is a study copy, not the original. Nothing from yui540.com is redistributed here — the geometry and timing were measured in a real browser and re-written, and every image, sentence and mark in these pages is drawn in this repo. The theme is the vault's own styles, which is why clicking a card lands on a real demo.

Open `index.html` directly. No build step, no dependencies, works from `file://`.

## Pages

| File | Register | Source route |
|---|---|---|
| `index.html` | home: profile + MOTION + WEB SITE + OSS + BLOG + LOGO + footer | `/` |
| `motions.html` | 820 column, square previews, pill labels, numbered pager | `/motions` |
| `tips.html` | 820 column, bare square demos, caption underneath, 32px gutter | `/css-animation-ch` |
| `archives.html` | 720 column, one wide frame per entry, date over title | `/stream-archives` |
| `banners.html` | 820 column, clickable 1200:630 tiles, 16px gutter | `/hitokoto-banner` |

`site.css` and `site.js` are shared by all five.

## What was measured, and what it became

Every number in `site.css` has its origin in `getComputedStyle` or `document.getAnimations()` on the live site (2026-12-06, viewports 1440 and 390):

| Element | Reference measurement | Where it lives |
|---|---|---|
| bar | 62px tall, 1080 frame, 24px column gap, 40px nav gap, 30px pill | `.bar`, `.nav`, `.pill-cta` |
| nav underline | 10px × 1px, scaleX 0 → 1 over 0.2s | `.nav a::after` |
| hero card | 740 × 1200:630, radius 24, on #F9F9F9, 80px below it | `.stage` |
| hero columns | 800 frame, 2 × 1fr, 32 gap, 24 side padding | `.cols` |
| section | `100px 0`, 24px row gap, alternating #F9F9F9 / #fff | `.sec`, `.sec.alt` |
| home title | 50px / 300 / 0.4em / `padding-left: 0.4em` | `.stack h2` |
| sub-page title | 45px / 800 / #666, 6.4px under the eyebrow | `.sub-head h1` |
| grid | 1500 frame, `auto-fill minmax(420px, 1fr)`, gap 24 | `.grid` |
| card | radius 16, 16:9 or 1200:630, 10% veil, image 1.05 in 0.55s | `.card` |
| card caption | bottom 60%, black 60% → 0, 16px pad, 4px row gap | `.meta` |
| footer | `100px 0`, 100px row gap, 46px circles, 12/32 CTA | `.foot` |
| sub-page index | 2 × 390 squares, 40 gap, 40px pager, `40 0 64` | `.idx`, `.pager` |
| tips grid | 2 × 394 squares, 32 gap, caption under | `.tips` |
| archive list | 720 frame, 32 gap, date and title 2px apart | `.list` |
| banner wall | 2 × 402 × 211, 16 gap | `.wall` |

Motion, all re-implemented:

| Beat | Value |
|---|---|
| curtain | 0.4s centre line `cubic-bezier(.93,0,.1,1.01)`, 0.45s corner curl, 0.9s split, body fade 1.5s at 0.5s |
| title wipe | 0.7s `cubic-bezier(1,.02,0,.97)`, second layer +0.5s, plate fades 0.1s at 1.2s |
| letter roll | 0.9s `cubic-bezier(.91,.02,.12,.99)`, 50ms stagger, 101% → 0 |
| squash pop | 0.8s `ease-in-out`, 1.5×.7 / .8×1.4 / 1.3×.7 at 40/60/80%, 50ms stagger |
| pill wipe | 0.3s in `cubic-bezier(0,.26,.12,.99)`, 0.4s out, letters ink in 0.05s at 0.3s, ticks at 0.5s |
| card entrance | `translateY(160px) rotate(5deg)` → 0, 0.6s `cubic-bezier(.04,.91,.51,.97)`, once at `-200px` |
| click mark | 0.6s, five shapes cycled, pop then fade |

## What is substituted

- **Images.** The original grid is real screen recordings. Here every frame is a hatched gradient built from the vault style's own palette, so the grid keeps the same rhythm without borrowing a single pixel.
- **Copy.** All Japanese text is replaced by this repo's own Chinese/English text about the vault.
- **The hero mark.** The original draws a hand-drawn logo with `stroke-dasharray`. Here it is a different squiggle, drawn from a path written for this page, with an orange ghost copy behind it and the same 1.6s draw.
- **The mascot.** A white creature with ears, two eyes and a smile, in the same corner with the same speech bubble behaviour: a hint line on its own after 1.8s, a different line on every click.
- **The five click marks.** Cross, ring, star, arc, target — drawn here, cycled on every click.
- **The contact form.** Replaced by a link into the vault gallery.

## How this splits back into the vault

The clone is the whole; `styles/` is the parts. Each page register in the clone has a matching style with its own `DESIGN.md`:

| Clone part | Vault style |
|---|---|
| bar + hero + section rhythm + footer | `yu1dot-page-shell` |
| work card grid (16:9 / 1200:630, veil, caption bar, dot) | `yu1dot-card-grid` |
| `motions.html` | `yu1dot-motion-index` |
| `tips.html` | `yu1dot-tips-grid` |
| `archives.html` | `yu1dot-archive-list` |
| `banners.html` | `yu1dot-banner-wall` |
| LOGO title mechanism | `yu1dot-pill-title` |
| all four title mechanisms | `yu1dot-title-reveals` |
| OSS / BLOG link cards | `yu1dot-link-list` |

Read the clone to see how the parts behave together; read the styles to reuse one part somewhere else.

## Never

- Never copy an asset, a sentence, a font file or an illustration from the original into this folder.
- Never present the clone as the author's site. The footer says what it is, in every page.
- Never let a card point at nothing: every tile in the clone opens a real demo, the gallery, or a document in this repo.
