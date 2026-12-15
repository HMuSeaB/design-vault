---
version: 1
name: Gouache Atelier
slug: gouache
kind: material-system
mode: light+dark
mood: painterly gouache, gooey mix tabs, soft-body tube & tape peel
source: "Original design system by HMuSeaB, built in this vault 2026-12-14/15 (Gouache Dab lab, Gouache Gallery theme, pigment mixer). First original style in the vault; not collected from X."
colors:
  background: "#FDFCF9"
  card: "#FFFFFF"
  element: "#2D2D2B"
  element-dim: "#78756E"
  accent: "#4996CA"
  accent-ink: "#3477A6"
  coral: "#FEA182"
  butter: "#F5D491"
  sea: "#607C80"
  danger: "#B93A2E"
  background-dark: "#1B1B19"
  card-dark: "#242421"
  element-dark: "#F4F1EA"
  element-dim-dark: "#A4A096"
  accent-dark: "#FEA182"
  accent-ink-dark: "#FFBFA8"
  danger-dark: "#FF7A66"
typography:
  title: { fontFamily: "\"Hiragino Mincho ProN\", \"Songti SC\", \"Noto Serif SC\", Georgia, serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.25 }
  body: { fontFamily: "-apple-system, BlinkMacSystemFont, \"PingFang SC\", \"Hiragino Sans\", \"Noto Sans SC\", \"Microsoft YaHei\", sans-serif", fontSize: 13px, fontWeight: 400, lineHeight: 1.6 }
  caption: { fontFamily: "-apple-system, BlinkMacSystemFont, \"PingFang SC\", \"Hiragino Sans\", \"Noto Sans SC\", \"Microsoft YaHei\", sans-serif", fontSize: 11px, fontWeight: 400, lineHeight: 1.45 }
spacing:
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  section-gap: 24px
rounded:
  sm: 14px
  md: 16px
  card: 20px
  button-impasto: "15px 20px 16px 19px / 13px 16px 14px 15px"
---

# Design System: Gouache Atelier（水粉画室）

Source: original, by HMuSeaB. Signature demo: `gallery/demo/gouache-dab.html`;
gallery theme: `gallery/index.html` (`data-gallery-style="gouache"`, the default);
skin tokens: `skills/design-vault/assets/themes/skins.css` (`[data-skin="gouache"]`);
pigment mixer: `initPigmentMixer` in `skills/design-vault/assets/ui-micro-controls.js`.

This file is the single source of truth for gouache. Where code and this spec
disagree, the spec wins and the code is the bug. Two adjudications are locked
(2026-12-15): dark-mode accent is coral `#FEA182`, and scene palettes are
layered — accent pairs come from the pigment mixer themes, full scene palettes
come from the Gouache Dab lab.

## 1. Visual Theme

A clean gallery sheet with wet gouache dabs on it. The page is mostly quiet
paper — near-white `#FDFCF9` in light mode, warm near-black `#1B1B19` in dark
mode — and pigment appears only where a brush would touch: hero washes, the
primary button, a tape tab, a stamp, a mixed-pigment accent. Restraint is the
material: if everything is impasto, nothing is.

Material language, in order of how often it may appear:

- **Paper first.** Flat paper background, hairline warm border `#E8E3D9`
  (light) / `#383732` (dark), almost no shadow
  (`0 2px 12px rgba(45,45,43,0.03)` light, none dark).
- **Wash, not fill.** Large areas get radial pigment washes at low alpha
  (hero: three elliptical washes, `transparent 72%` falloff), never a solid
  saturated field and never a purple-blue gradient.
- **Impasto edges.** Signature controls use asymmetric hand-pressed radii
  (button `15px 20px 16px 19px / 13px 16px 14px 15px`; seg glider and slider
  fill `11px 14px 12px 13px / 10px 12px 11px 10px`) plus a 96° sheen gradient
  and inset shadows (`inset 0 -2px 5px rgba(0,0,0,0.08)`,
  `inset 0 1.5px 3px rgba(255,255,255,0.25)`) so the dab looks wet and thick.
- **Tape and stamp.** One masking-tape tab per floating panel: pale butter
  `rgba(245,212,145,0.88)`, 40×12px, radius 3px, `rotate(-2.5deg)`, soft
  shadow. Ink stamps (`.dv-stamp-mark`) land at `rotate(-4deg)` with a spring
  from scale 1.6. These are signature moments, not decoration to repeat.
- **Ink is warm.** Text is `#2D2D2B` / `#F4F1EA`, never pure black on white
  or pure white on black.

## 2. Color Palette and Roles

### Core tokens (skins.css, both modes)

| Token | Light | Dark | Role |
|---|---|---|---|
| `--bg` | `#FDFCF9` | `#1B1B19` | Page paper |
| `--card` | `#FFFFFF` | `#242421` | Card / surface |
| `--bg-hover` | `#F6F3EC` | `#2E2D29` | Hover wash |
| `--text` | `#2D2D2B` | `#F4F1EA` | Ink |
| `--text-muted` | `#78756E` | `#A4A096` | Secondary ink |
| `--border` | `#E8E3D9` | `#383732` | Hairline |
| `--accent` | `#4996CA` 空色 | `#FEA182` 珊瑚 | Primary accent |
| `--accent-ink` | `#3477A6` | `#FFBFA8` | Accent as text |
| `--accent-subtle` | `rgba(245,212,145,0.42)` | `rgba(254,161,130,0.16)` | Accent wash |
| `--accent-border` | `rgba(73,150,202,0.36)` | `rgba(254,161,130,0.42)` | Accent hairline |
| `--green` | `#607C80` 海色 | `#85A6AA` | Success / sea |
| `--yellow` | `#F5D491` 淡黄 | `#F5D491` | Warning / butter |
| `--danger` | `#B93A2E` 朱砂 | `#FF7A66` | Danger only |
| `--dv-cta-bg` / fg | `#4996CA` / `#FFFFFF` | `#FEA182` / `#1B1B19` | Primary button |
| `--dv-cta-hover-bg` / fg | `#FEA182` / `#FFFFFF` | `#F5D491` / `#1B1B19` | Button hover |

Dark accent is coral, not sky: on the warm dark paper coral reads at
8.7:1 against `#1B1B19` (sky `#6EB4E2` reads 7.4:1 and cools the room).
Light accent stays sky; the pair swaps roles across modes, like the same
painting under daylight and lamplight. Danger is vermilion 朱砂, deliberately
redder and more saturated than coral so error never reads as brand:
`#B93A2E` on `#FDFCF9` is 5.5:1, `#FF7A66` on `#1B1B19` is 6.8:1
(6.1:1 on card `#242421`). Accent as body text uses `--accent-ink`
(`#3477A6` on paper is 4.7:1); raw `--accent` sky on paper is 3.2:1 and is
for fills, icons and large type only.

### Scene palettes (layered source)

Accent pairs are the mixer's (`GALLERY_THEMES` / mixer default themes) and are
what the whole site consumes. Full seven-colour scene palettes and named dabs
are the lab's (`SCENES` in `gouache-dab.html`) and are for hero washes,
canvases and illustration. Do not substitute one layer for the other.

| Scene | Accent pair (mixer) | Full palette sky / mist / butter / coral / sea / ink / spark (lab) |
|---|---|---|
| 夕阳海岸 sunset | `#4996CA` + `#FEA182` | `#4996CA` / `#7B97AD` / `#F5D491` / `#FEA182` / `#607C80` / `#2D2D2B` / `#D8DF2F` |
| 抹茶春山 matcha | `#5F8D6B` + `#D8DF2F` | `#98BFA8` / `#C8DEC9` / `#F5DF99` / `#F4A990` / `#6D9B6A` / `#3B3530` / `#D8E565` |
| 莫奈睡莲 lily | `#8B6DB5` + `#7B97AD` | `#5B9AA0` / `#8EB2B5` / `#F2DF8D` / `#E8A5B0` / `#436B6E` / `#263331` / `#CFE368` |
| 暮色莓果 berry | `#C85A6E` + `#F5D491` | `#7E9FD6` / `#A7A2C2` / `#F5D494` / `#E0829D` / `#635E7D` / `#2E2933` / `#E5DC5C` |

Named dabs (four per scene, lab): sunset 空色 `#4996CA`, 淡黄 `#F5D491`,
珊瑚橘 `#FEA182`, 墨色 `#2D2D2B`; matcha 宇治抹茶 `#7EB07A`, 鸡蛋布丁
`#F5DF99`, 白桃奶霜 `#F4A990`, 焙茶墨 `#3B3530`; lily 睡莲青瓷 `#5B9AA0`,
鹅黄花蕊 `#F2DF8D`, 荷花粉 `#E8A5B0`, 墨松绿 `#263331`; berry 矢车菊蓝
`#7E9FD6`, 蜂蜜吐司 `#F5D494`, 覆盆子酱 `#E0829D`, 蓝莓墨 `#2E2933`.

### Mixing rules

- Blend in RGB, then rescue saturation: if the average saturation of the two
  pigments is above 0.18 and the blend drops below 0.78× that average, restore
  saturation to 0.84× the average (cap 0.84) and clamp lightness to
  0.24–0.76. Complementary mixes must stay lively, never muddy grey.
- Every mixed colour gets a two-character Chinese pigment name from its HSL
  (玄墨 / 素白 / 烟灰 / 朱红 / 珊瑚 / 琥珀 / 鹅黄 / 嫩芽 / 抹茶 / 青岚 /
  空蓝 / 靛青 / 紫藤 / 玫瑰 …). Names are part of the interface, not metadata.
- Mixed palettes derive ink by darkening the blend (lightness ×0.72) and a
  dark-mode accent by lifting it (lightness +0.14, clamped 0.62–0.78);
  subtle wash is the blend at 0.16 alpha, border at 0.38 alpha.

## 3. Typography

- Display: `"Hiragino Mincho ProN", "Songti SC", "Noto Serif SC", Georgia, serif`
  (`--dv-font-display`). Serif is the gallery voice: hero titles, card names,
  section heads. Weight 500–700, slight letter-spacing (0.02–0.04em) on
  large Chinese display type.
- Body/UI: `-apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans",
  "Noto Sans SC", "Microsoft YaHei", sans-serif`. (Code currently writes this
  stack three ways; this is the canonical order — PingFang first among CJK
  faces, since creator-studio and controls already lead with it.)
- Mono (tokens, counts, panel tags): `ui-monospace, SFMono-Regular, Menlo,
  Consolas, monospace`, 10–11px.
- Type scale (dense product UI, from the controls library): caption 10–11px,
  label 11.5–12px, body 12.5–13px, emphasis 14–15px, display 20px / 28px /
  36px. Body line-height 1.6, display 1.25. Do not introduce sizes between
  steps; the existing 10.5px and 12.5px half-steps are grandfathered in
  controls only.

## 4. Spacing and Radii

- Spacing ladder: 4 / 8 / 12 / 16 / 24px; section gap 24px; page padding
  14–20px on floating HUDs. (Code has no spacing tokens yet; this ladder is
  the target — new code uses it, old scatter is a follow-up alignment item.)
- Radii: sm 14px, md 16px, card 20px (`--dv-radius-*`), border width 1px.
  Signature controls override with the impasto asymmetric radii in §1;
  everything else keeps the regular ladder.

## 5. Components

Signature (impasto / pigment treatment allowed):

- Primary button (`.dv-btn-primary`): impasto radius, 96° sheen, inset
  shadows, CTA colours from §2. One per view.
- Segmented glider and slider fill: impasto radius, pigment fill.
- Pigment mixer: gooey drag-to-mix tabs, eyedropper, rinse-cup reset,
  two-character colour names, palette export.
- Tape tab on floating panels; ink stamp button; highlighter toolbar marks.
- Hero wash and brush-written title (gallery), wet-impasto canvas cards (lab).

Paper (no pigment treatment; token swap only):

- Cards, lists, tables, inputs, menus, toasts, dialogs, navigation, body text.
  These take `--bg/--card/--text/--border` and the radius ladder, nothing more.
- Secondary/ghost buttons, tabs (track), toggles (track), badges: flat paper
  with hairline border; pigment only in the active state.

## 6. Motion and Sound

- Feel is `bouncy` by default: spring stiffness multiplier 1.00, damping
  multiplier 0.84 against the shared spring integrator (base k≈320, c≈26,
  semi-implicit Euler, auto-sleeping rAF, 0% idle CPU). Presses squash and
  settle with slight overshoot; nothing moves linearly.
- Signature motion is physical, not decorative: gooey tab fusion, soft-body
  paint tube, tape peel, rinse-water spring, pigment fly-up swirl. One
  physical metaphor per control.
- Reduced motion is a hard rule: `prefers-reduced-motion` mutes springs,
  curtain and brush-write land on their end state, mini animations stop.
  Manual `[data-motion="off"]` always mutes; `[data-motion="full"]` is an
  explicit user override. Never bypass the system preference for a signature
  effect.
- Sound is opt-in: foley is silent by default and only plays after the user
  explicitly enables it (persisted). First click must never surprise.

## 7. Never

- Never cover a full screen in impasto or saturated pigment. Paper is the
  field; pigment is the accent. If a screenshot reads as "colourful", it is
  already too much.
- Never use a purple-blue gradient, neon, liquid glass, or backdrop-blur
  glassmorphism as the material. Gouache is opaque and matte.
- Never use danger vermilion as a brand/accent colour, and never use coral
  `#FEA182` for errors. Brand and danger must stay distinguishable at a glance.
- Never use raw sky `#4996CA` for small body text on paper (3.2:1); use
  `--accent-ink`.
- Never put white text on a pale wash or fog without a dark underlay;
  pigment washes lighten unpredictably as they dry/accumulate.
- Never invent a fifth scene palette or a second accent pair for a scene.
  New scenes enter through this file first, then code.
- Never repeat the tape tab or stamp as pattern decoration; one signature
  moment per panel/view.
- Never animate width/height or use `transition: all`; springs and
  transform/opacity only.
- Never autoplay sound, and never play the intro curtain to a
  reduced-motion user.

## 8. Use for / Not for

Use for: creator and writing tools, personal notes, galleries and pickers,
warm consumer productivity, any product that wants a hand-made, atelier feel
without going cute. Default blueprint pairing: creator-studio and
blog-reader, light mode, `bouncy` feel.

Not for: dense data consoles, fintech/status hubs, dark-first dev tools
(use flexoki/swiss/titanium/mint there), or anywhere pigment play would fight
the content. Dark mode exists and is warm, but gouache is light-first;
prefer light unless the host product is dark-first.

## 9. Exporting tokens

Copy-ready core (light; dark overrides in §2 table):

```css
:root {
  --bg: #FDFCF9; --card: #FFFFFF; --bg-hover: #F6F3EC;
  --text: #2D2D2B; --text-muted: #78756E; --border: #E8E3D9;
  --accent: #4996CA; --accent-ink: #3477A6;
  --accent-subtle: rgba(245, 212, 145, 0.42);
  --accent-border: rgba(73, 150, 202, 0.36);
  --green: #607C80; --yellow: #F5D491; --danger: #B93A2E;
  --dv-radius-sm: 14px; --dv-radius-md: 16px; --dv-radius-card: 20px;
  --dv-font-display: "Hiragino Mincho ProN", "Songti SC", "Noto Serif SC", Georgia, serif;
}
[data-theme="dark"] {
  --bg: #1B1B19; --card: #242421; --bg-hover: #2E2D29;
  --text: #F4F1EA; --text-muted: #A4A096; --border: #383732;
  --accent: #FEA182; --accent-ink: #FFBFA8;
  --accent-subtle: rgba(254, 161, 130, 0.16);
  --accent-border: rgba(254, 161, 130, 0.42);
  --green: #85A6AA; --yellow: #F5D491; --danger: #FF7A66;
}
```

The mixer's palette export (primary / secondary / blended / ink / darkAccent /
subtle / border) is for mixed-pigment accents only; it does not replace the
core tokens above. A full 18-token light+dark export is the target format;
until it lands, this section is the export.

## Learned

这套教了我什么：通用不靠收更多样式，靠把自己的材质写成规格——纸面克制、
颜料只在签名时刻出现，剩下的交给 token。感觉成立之后，户口比新功能重要。
