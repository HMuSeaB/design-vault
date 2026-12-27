# gallery shell — measured spec

The picker page (`index.html` in this folder) follows the layout language of [yui540.com](https://yui540.com/). That site is a closed-source Next.js build and its footer forbids reprinting or reuse of its material, so **no bytes of its CSS, JS, text or images are in this folder**. What was borrowed is the *structure*: the rhythm, the typography scale, the card grid, and a handful of motion curves.

Every number below was read out of a real browser, not out of the minified bundle:

```js
// computed styles, after the cascade, media queries and emotion hashes are resolved
getComputedStyle(el).fontSize
// every running CSS animation, decompiled back into its keyframes
document.getAnimations().map(a => [a.animationName, a.effect.getTiming(), a.effect.getKeyframes()])
```

The probe scripts live outside the repo (`D:/tmp/pw/probe.js`, `verify.js`, `check.js`). `check.js` asserts 52 measured values at 1440 and 390 and is the regression gate for this page.

## Ground and ink

| Token | Value | Where |
|---|---|---|
| ink | `#333` | all text, dark pills, curtain |
| paper | `#fff` | hero ground, every other section |
| wash | `#f9f9f9` | body, every other section, hero card |
| skeleton | `#f5f5f5` | card before its gradient paints |
| mute | `#999` | secondary lines, spec values |
| faint | `#aaa` | separators inside tag lists |
| line | `#eee` | 1px rules in the spec table |
| bubble | `#e9e9e9` | the speech bubble on the hero card |

Sections alternate `wash` → `paper`; the hero is always `paper`, the footer always `paper`.

## Type

`html` is 16px at weight 800. Headings drop to weight 300 — that contrast is the whole voice of the page.

| Role | Size | Weight | Tracking | Line height |
|---|---|---|---|---|
| section title | 50px / 36px | 300 | 0.4em | 1.45 |
| section subtitle | 12px / 11px | 300 | 0.4em | 1.45 |
| hero name | 20px | 700 | normal | 1.4 |
| hero handle | 12px | 400 | normal | 1.4 |
| body copy | 12px / 11px | 400 | normal | 1.65 |
| spec row | 12px | 700 / 400 | normal | 28px |
| card title | 18px / 16px | 700 | 0.02em | 1.4 |
| card tag | 12px / 11px | 400 | 0.02em | 1.4 |
| nav item | 14px / 10px | 400 | normal | 1 |
| footer note | 14px | 400 | normal | 1.4 |

Titles carry `padding-left: 0.4em` so the trailing letter-space does not push them off centre.

## Rhythm

| Frame | Desktop | Mobile |
|---|---|---|
| hero padding | `100px 0 120px`, row-gap 80 | `100px 0 24px`, row-gap 40 |
| hero card | 740px wide, 1200:630, radius 24 | 420px max, radius 12 |
| hero columns | 800px max, 2 × 1fr, gap 32, pad 0 24 | 1 col, gap 40, max 420, pad 0 16 |
| section padding | `100px 0`, row-gap 24 | `64px 0`, row-gap 16 |
| grid | 1500px max, gap 24, pad 24 0, `minmax(420px, 1fr)` | gap 16, pad 16 0, `minmax(300px, 1fr)` |
| card | radius 16, 16:9 | same |
| bar | 62px tall, 1080px frame, nav gap 40 | 58px, nav gap 16, 36px round pill |
| footer | `100px 0`, row-gap 100 | same |

`auto-fill` rather than `auto-fit`: a section with a single card must keep one track (448px) instead of stretching to the full frame.

## Components

- Card: gradient ground → veil `rgba(0,0,0,.1)` fades out on hover → thumb scales 1.05 over 0.55s `cubic-bezier(0, .15, .25, .99)` → bottom 60% carries `linear-gradient(to top, rgba(0,0,0,.6), transparent)` and 16px padding → 28px round link dot at bottom 8 right 8.
- Spec table: `85px 1fr`, gap 16, 12px, 28px rows, `border-top: #eee`, last row adds `border-bottom`.
- Social: 46px white circle, `0 2px 6px rgba(0,0,0,.1)`, hover lifts 8% over 0.16s.
- Bar: fixed, 100px white-to-transparent gradient mask so content fades under it; nav underline is a 10px × 1px bar scaling in from its centre.

## Motion

All of it is transform, opacity and clip-path. Nothing animates width, height, filter or box-shadow.

| Beat | Duration | Easing | Notes |
|---|---|---|---|
| page load curtain | 0.45s curl, 0.9s split, 0.4s centre line | `ease-in-out`, line `cubic-bezier(.93,0,.1,1.01)` | two `#333` halves, bottom corners curl to 100% before they part |
| body fade | 1.5s after 0.5s | `ease-in-out` | `0 → 1` |
| section title wipe | 0.7s, second layer +0.5s | `cubic-bezier(1,.02,0,.97)` | dark plate swipes across, then fades at 1.2s and leaves the plain title |
| title letter roll | 0.9s | `cubic-bezier(.91,.02,.12,.99)` | 50ms stagger, letters rise from 101% and settle |
| subtitle | 0.9s | `cubic-bezier(.91,.02,.12,.99)` | 200ms base, 50ms stagger |
| card entrance | 0.6s + 0.4s fade | `cubic-bezier(.04,.91,.51,.97)` | `translateY(160px) rotate(5deg)` → 0, fires once at `rootMargin: 0 0 -200px` |
| hero mosaic | 0.55s | `cubic-bezier(.91,.02,.12,.99)` | 12ms stagger, `scale(.2)` → 1 |
| speech bubble | 0.5s | `ease-in-out` | `scale .78 → 1.02 → 1`, pops at 1s |
| hover feedback | 0.16s / 0.2s / 0.28s | `ease-out` | 0.16s for lift, 0.2s for underline, 0.28s for the mosaic tile |
| click stamp | 0.6s | `cubic-bezier(.91,.02,.12,.99)` | four ink shapes cycle, pop and fade |

`prefers-reduced-motion: reduce` removes the curtain, the stamps and every reveal: cards are visible at their resting state and titles are unclipped.

## Never

- No `transition: all`, no animated `box-shadow` or `filter`, no width-keyed progress bars.
- No overshoot baked into the easing curve; where a bounce is wanted it goes in the keyframe values.
- No borrowed assets, fonts or copy from the reference site.
- No hidden content when JS is off or motion is reduced: every reveal has a resting state that is already correct.

## designnokoto theme (`nokoto.html`)

A second gallery section after designnokoto.com's gallery shell. Real cases live in `nokoto-cases.js` (12 entries, first batch), thumbnails in `nokoto-thumbs/` (450x375 PC / 450x800 SP) and long captures in `nokoto-thumbs/captures/`.

- Tokens (read from designnokoto.com CSS): ground `#fff`, sheet `#f3f3f3`, midokoro `#f5f4ef`, ink `#4c4833`, accent `#b4b1a0`, hover `#e2ebe8`, hover accent `#ffb79f`, muted `#8a8a8a`; font Zen Maru Gothic 13px / line-height 2 / letter-spacing .025em.
- Top bar & controls: fixed 70px top bar with 6px accent top border (shrinks to 50px `.show-line` on scroll), triangle + circle geometric logo, icon nav (`デザイン ランキング` / `スマホデザイン ランキング` / `みどころ日和`, double-triangle hover), `日 / 中 / EN` switch (`dv-nk-lang`), vertical swallowtail ribbon `さっと見る ▶`, right fixed circle toggles (`11 / 80 / 160px`, 56px desktop / 46px mobile), notice line + `冬の色で見る` 20px colour dots with hover tooltip.
- Filter sheet & active bar: full-screen `transform` slide-down with 10px accent border → PC/SP counts & mobile ranking pills → tabs (`Color / Tone / Tag / Category`) with inline SVG badges & live counts → search field + 8 highlight keyword capsules → active filter chips bar with one-click clear.
- Card & look modal: full-bleed 70px PC/SP tab bar with 15px notch; PC 4 cols (450/375) / SP 5 cols (450/800) with `0 0 4px 1px rgba(113,135,164,.12)` shadow, hover `translate(5px,-5px) rotate(-3deg)`; 90px round `デザインをさっと見る` at thumbnail bottom-left, 40px heart (`dv-nk-favs`) + 40px `も` details button at bottom-right; remodal-like 600px capture modal with PC / スマホ tabs, focus trap, Esc / backdrop / black close bar.
- `みどころ日和` view: toggleable `#f5f4ef` text-only bubble feed built from `blurb` + 3 colour dots, sort controls (`おまかせ / あたらしい順 / ふるい順`), clicking any bubble opens its capture modal.
- Motion: only `transform` / `opacity` transitions with `cubic-bezier(0.22, 0.8, 0.3, 1)` (2nd control point ≤ 1.45); shares `localStorage("dv-motion")` (`"full"` / `"off"`) with `gallery/index.html`, so `@media (prefers-reduced-motion: reduce)` is scoped to `html:not([data-motion="full"])` (Windows users with OS animations disabled still see full motion when `dv-motion="full"` is set in the gallery).
