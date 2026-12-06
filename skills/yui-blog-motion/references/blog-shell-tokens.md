# Blog & Portfolio Shell Tokens (Source-Measured)

Exact layout geometry, color palette, typography hierarchy, and component measurements distilled from `yu1dot-page-shell` and `yu1dot-card-grid`.

---

## 1. Color Palette

| Token | Value | Role |
|---|---|---|
| `--yui-bg` | `#FFFFFF` | Primary page background, alternating odd sections, social circles |
| `--yui-wash` | `#F9F9F9` | Alternating even section ground, card grid ground |
| `--yui-ink` | `#333333` | Primary text, curtain halves, seam, wipe front box, contact pill |
| `--yui-ink-dim` | `#999999` | Muted subtitles, secondary metadata |
| `--yui-ink-faint` | `#AAAAAA` | Spec-table comma separators, hairline dividers |
| `--yui-line` | `#EEEEEE` | `1px` spec-row rules |
| `--yui-skeleton` | `#F5F5F5` | Outer stage surround, image loading placeholder |
| `--yui-veil-tint` | `rgba(0, 0, 0, 0.1)` | `10%` black card veil (fades to `0` on hover) |
| `--yui-caption-grad` | `linear-gradient(to top, rgba(0, 0, 0, 0.6), transparent)` | Card bottom `60%` legibility scrim |

**Rule**: Never introduce accent tints behind grids or sections. The shell stays monochrome so featured hero cards and photography carry all color.

---

## 2. Non-Blocking Font Loading (Required)

Never block FCP with synchronous external font `<link>` tags, or CSS opening curtains will stall for 5+ seconds on slow networks:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link
  rel="stylesheet"
  href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;600;700;800;900&display=swap"
  media="print"
  onload="this.media='all'"
>
<noscript>
  <link
    rel="stylesheet"
    href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;600;700;800;900&display=swap"
  >
</noscript>
```

---

## 3. Layout Frames & Rhythm

| Region | Exact Measurement | Notes |
|---|---|---|
| **Fixed Header** | `height: 62px`, `max-width: 1080px` inner frame, `z-index: 30` (below curtain `z-index: 90`) | `92px` logo slot, `40px` nav item gap, `30px` contact pill |
| **Header Gradient Mask** | `height: 100px`, `linear-gradient(to bottom, #FFFFFF 45%, transparent)` | Fixed behind header (`pointer-events: none`) so scrolled text fades cleanly instead of colliding with nav |
| **Hero Section** | `padding: 100px 0 120px`, `row-gap: 80px` | Single featured hero card above two-column profile/spec grid |
| **Hero Card** | `width: min(100%, 740px)`, `aspect-ratio: 1200 / 630`, `border-radius: 24px` | Carries the page's sole color/visual centerpiece; zero border/shadow |
| **Hero Columns** | `max-width: 800px`, `grid-template-columns: repeat(2, 1fr)`, `gap: 32px`, `padding: 0 24px` | Collapse to `1fr` below `768px` |
| **Spec Table** | `grid-template-columns: 85px 1fr`, `column-gap: 16px`, `28px` row rhythm | `1px solid #EEEEEE` top rule per row; last row adds `border-bottom` |
| **Article Column** | `max-width: 720px`, `margin-inline: auto`, `padding: 0 24px` | Focused long-form blog post / essay reading measure |
| **Alternating Sections** | `padding: 100px 0`, `row-gap: 24px`, full-bleed `#FFFFFF` / `#F9F9F9` alternation | `100px` vertical breath between every section |
| **Card Grid Frame** | `max-width: 1500px`, `padding: 24px 0`, `gap: 24px` | `grid-template-columns: repeat(auto-fill, minmax(420px, 1fr))` (`300px` under `768px`) |
| **Footer** | `padding: 100px 0`, `row-gap: 100px` | `46px` social circles + `12px 32px` CTA pill |

**Grid rule**: Always use `auto-fill`, never `auto-fit`. A row containing one card must retain single-track width rather than stretching across `1500px`.

---

## 4. Typographic Contrast (Thin Titles vs Heavy Metadata)

The shell's visual tension comes from inverting conventional weights: monumental titles drop to hairline `300` with wide `0.4em` tracking, while compact labels and metadata anchor at `700–900`.

| Role | Size | Weight | Line Height | Tracking & Alignment |
|---|---|---|---|---|
| **Section Title** | `50px` (`clamp(30px, 5vw, 50px)` mobile-safe) | `300` | `1.45` | `letter-spacing: 0.4em; padding-left: 0.4em; text-align: center` |
| **Section Subtitle** | `12px` | `300` | `1.45` | `letter-spacing: 0.4em; padding-left: 0.4em; color: #999999` |
| **Metadata / Signature Body** | `12px–14px` | `700–900` | `1.4–1.65` | Spec labels (`700`), heavy bio/accent tags (`800`), toy labels (`18px`, `900`, `0.08em`), toy index numbers (`12px`, `900`) |
| **Prose / Spec Values** | `12px` (shell) / `15px` (article body) | `400` | `1.65` (shell) / `1.85` (article) | Comma separators styled in `#AAAAAA` |
| **Nav Link** | `14px` | `400` | `1` | Centered `10px × 1px` `#333333` underline scaling `scaleX(0 -> 1)` in `0.2s` |
| **Contact Pill** | `11px` | `600` | `1` | `letter-spacing: 0.1em`, uppercase |
| **Card Title** | `18px` | `700` | `1.4` | `letter-spacing: 0.02em`, single-line `text-overflow: ellipsis` |
| **Card Tags** | `12px` | `400` | `1.4` | `letter-spacing: 0.02em`, `#FFFFFF` label + `rgba(255,255,255,0.7)` value |

**Centering rule**: Because CSS applies `letter-spacing` after the final character, any centered `0.4em` title MUST include `padding-left: 0.4em` so the word sits visually centered.

---

## 5. Components & Micro-Interactions

### Hairline Card (`.yui-card`)
1. **Ratios**: `16 / 9` for motion/video work, `1200 / 630` for article/Open Graph link cards. Never mix ratios inside the same grid row.
2. **Surface**: `border-radius: 16px; overflow: hidden; transform: translateZ(0)`. Zero border, zero `box-shadow`.
3. **Veil**: Full-bleed `rgba(0, 0, 0, 0.1)` overlay; transitions `opacity: 1 -> 0` over `0.2s linear` on hover.
4. **Zoom**: Inner `<img>` scales `1 -> 1.05` over `0.55s cubic-bezier(0, 0.15, 0.25, 0.99)`. Caption bar remains static so text never shifts.
5. **Caption Bar**: Covers bottom `60%`, `background: linear-gradient(to top, rgba(0, 0, 0, 0.6), transparent)`, `padding: 16px`, `row-gap: 4px`.
6. **Link Dot**: `28px × 28px` circle at `bottom: 8px; right: 8px`, `background: rgba(255, 255, 255, 0.9)`, `border-radius: 999px`, single arrow glyph.
7. **Scroll Entrance**: Starts `opacity: 0; transform: translateY(160px) rotate(5deg)` and transitions once to `opacity: 1; transform: translateY(0) rotate(0deg)` over `0.6s cubic-bezier(0.04, 0.91, 0.51, 0.97)` + `0.4s` opacity fade via `IntersectionObserver` (`rootMargin: "0px -200px"`).

### Contact Pill (`.yui-pill`) & Social Circles (`.yui-social`)
- **Contact Pill**: `height: 30px; padding: 0 16px; border-radius: 999px; background: #333333; color: #FFFFFF`. Footer CTA variant expands to `padding: 12px 32px; height: auto`. On mobile (`max-width: 767px`), header pill collapses to a `36px × 36px` circle holding a single glyph.
- **Social Circle**: `width: 46px; height: 46px; border-radius: 999px; background: #FFFFFF; box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1)`. On hover (`0.16s ease-out`): `transform: translateY(-8%)` with `box-shadow: 0 6px 16px rgba(0, 0, 0, 0.14)`.
- **Link Isolation**: External anchor links inside cards carry `target="_blank" rel="noopener noreferrer"` and `e.stopPropagation()` on click so nested links never double-trigger card navigation.

---

## 6. Day / Night Dark Mode & ZH / JA / EN Switcher

- **Dark Mode Palette** (inherited from `yu1dot-net-day-night`):
  - `--yui-bg`: `#14141F`, `--yui-wash`: `#1E1E2E`, `--yui-skeleton`: `#262638`, `--yui-line`: `#2E2E44`, `--yui-ink`: `#F5F5F5`, `--yui-ink-dim`: `#9A9AB0`, `--yui-ink-faint`: `#7A7A95`, `--yui-curtain`: `#0D0D16`.
  - Toggle is a toy pill (`.yui-theme-toggle`: `48×26px`, `20px` knob sliding `22px` in `0.6s cubic-bezier(0.87, 0.05, 0.02, 0.97)`, press squash `scale(0.88)`, sun `#F5C518` by day → cratered moon `#F5E9B8` by night), persisted via `localStorage("dv-theme")` + early `<head>` bootstrap so first paint never flashes white.
- **Trilingual Switcher (`zh` / `ja` / `en`) & CJK Font Routing**:
  - Equal-width 3-slot (`3 × 30px`) segmented pill (`.yui-lang-switch`: `中 | 日 | EN`) driven by a single sliding `.yui-lang-pill` (`0.55s cubic-bezier(0.87, 0.05, 0.02, 0.97)` from `yu1dot-press-mechanisms`, low-noise `#2F2F46` surface in dark mode so it never competes with the primary CTA). Under `max-width: 768px`, collapses to a single `30×28px` cycling button.
  - Pair `:root:lang(zh)` with `"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC"` ahead of `"Noto Sans JP"` so Simplified Chinese labels never mix JP JIS glyphs with MS YaHei fallbacks.
