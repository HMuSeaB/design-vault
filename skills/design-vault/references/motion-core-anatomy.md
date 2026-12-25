# Motion Core Anatomy & Routing Reference (10 `yu1dot-*` Works)

> **Scope & Complementarity**: This reference is the source-verified engineering anatomy of the vault's **10 core `yu1dot-*` motion works** (`gallery/demo/yu1dot-*.html` & `styles/yu1dot-*/DESIGN.md`), aligned with the upgraded `gallery/index.html` `kind` labels.
> - For `yui540.com` page shell / `/motions/{40,41,32,42,82}` (`useToggle` replay, Split Horn Curtain, 640×640 stage, `#82` 101-point `linear(...)`, and Guanmo spring system), see [motion-primitives.md](motion-primitives.md).
> - For naming motion effects in prose/prompts, see [motion-vocabulary.md](motion-vocabulary.md).
> - Every duration, `cubic-bezier(...)`, spring `(k, d)`, `transform-origin`, and keyframe stop below is measured directly from `gallery/demo/<slug>.html`. Never eyeball or unify them under a single curve.

---

## 1. 10 Core Works Overview & Routing Table

| # | Slug & Full Spec | Gallery `kind` (ZH / EN / JA) | Engine | Primary Curve / Clock | Best-Fit Scenario |
|---|---|---|---|---|---|
| 01 | [`yu1dot-elastic-ui`](../../../styles/yu1dot-elastic-ui/DESIGN.md) | 弹性挤压控件 / `elastic controls` / `弾性押し潰しUI` | `rAF` Spring + SVG Gooey + CSS | `k=270, d=19` (`ζ≈0.578`) · `cubic-bezier(.22, 1, .36, 1)` · `cubic-bezier(0.87, 0.05, 0.02, 0.97)` | 物理弹性按钮、粘滞摇杆、指示器融合、果冻态反馈 |
| 02 | [`yu1dot-like-button`](../../../styles/yu1dot-like-button/DESIGN.md) | 点赞双轴摇摆 / `dual-axis like` / `二軸いいね揺れ` | Pure CSS Keyframes + JS Timer | `ease-in-out` (`1s`, `0s`/`0.1s` offset) · Dual-axis `0.8s` fly/move | 点赞/喝彩互动、双层错拍摇摆、双轴分离弧线粒子 |
| 03 | [`yu1dot-moving-ui`](../../../styles/yu1dot-moving-ui/DESIGN.md) | 克制幻灯微动 / `gentle deck UI` / `控えめスライドUI` | Pure CSS (`23.5s` timeline) | `cubic-bezier(0.87, 0.05, 0.02, 0.97)` · `ease-out` (`100–200ms`) | 零弹簧克制微动、演示推镜、四通道同步开关 |
| 04 | [`yu1dot-ultra-css-animation`](../../../styles/yu1dot-ultra-css-animation/DESIGN.md) | 时间轴编辑器 / `timeline editor` / `タイムライン編集` | Pure CSS + WAAPI Scrubbing | Single clock `T=6270ms` (`ease-in-out`) · `getAnimations().currentTime` | 单主时钟多元素编排、可步进/暂停的时间轴预览 |
| 05 | [`yu1dot-character-ui`](../../../styles/yu1dot-character-ui/DESIGN.md) | 角色化控件 / `character controls` / `キャラ型UI` | Pure CSS (Zero `rAF`) | Single clock `9s` (`300%` track) · `cubic-bezier(0.87, 0.05, 0.02, 0.97)` + `linear` | 拟人化进度条/印章/3D 百叶窗/解说角色卡片 |
| 06 | [`yu1dot-ui-transitions`](../../../styles/yu1dot-ui-transitions/DESIGN.md) | 状态连续形变 / `state morphing` / `連続シェイプ変化` | Pure CSS Transitions & Keyframes | Zero-overshoot `cubic-bezier(0.4, 0, 0.2, 1)` (`160–550ms`) | 蓝白单色工具栏状态切换、延迟反转擦除、防畸变缩放 |
| 07 | [`yu1dot-expressive-ui`](../../../styles/yu1dot-expressive-ui/DESIGN.md) | 情绪拟态图标 / `expressive icons` / `感情表現アイコン` | Pure CSS Keyframes | `700ms ease-in-out` pop · `1000ms` pulse · `800ms` dual-axis deco | 单点正向情绪图标（唯一粉色焦点 + 描边脉冲 + 飞散装饰） |
| 08 | [`yu1dot-press-mechanisms`](../../../styles/yu1dot-press-mechanisms/DESIGN.md) | 按压反馈机关 / `press mechanisms` / `押下ギミック` | Pure CSS (`ease-out`) + JS Lock | Pure `ease-out` (`100–560ms`), asymmetric open/close, **zero `scale(0.92)`** | 12 控件差异化按压手感、非对称展开收起、防连点状态锁 |
| 09 | [`yu1dot-keyframes`](../../../styles/yu1dot-keyframes/DESIGN.md) | 关键帧节奏谱 / `keyframe timing` / `キーフレーム配分` | Pure CSS (`cqi` container) | Unified `2.4s ease-in-out` (`0.6–4.8s` slider) · `0–84%` active / `84–100%` reset | 教学/调试关键帧停点占比、零 JS 响应式轨道位移 |
| 10 | [`yu1dot-character-animations`](../../../styles/yu1dot-character-animations/DESIGN.md) | 角色挤压循环 / `creature loops` / `キャラ弾みループ` | Pure CSS + WAAPI `playbackRate` | `600ms` flop · `1300ms`+`700ms` coprime dual-layer · `2400ms` gag | 空状态/加载吉祥物循环、离屏自动暂停、无断帧变速 |

> Note: Gallery MOTION section also includes `yu1dot-net-day-night` (`day / night scene` / `昼夜场景切换` / `昼夜シーン切替`); its standalone scene architecture is documented in `styles/yu1dot-net-day-night/DESIGN.md`.

---

## 2. Per-Work Motion Primitives & Measured Matrix

### 01. `yu1dot-elastic-ui` — Elastic Controls (`rAF` Spring + SVG Gooey)
- **Stage & Shared Base**: Grid page-flip `617ms cubic-bezier(.22, 1, .36, 1)` (bottom row `delay: 150ms`); shared base buttons/toggles `600ms cubic-bezier(0.87, 0.05, 0.02, 0.97)`, `:active` `150ms scale(0.92)`.
- **Measured Primitives**:
  | Control | Mechanism | Exact Measured Timing / Physics | Pivot / Geometry Rule |
  |---|---|---|---|
  | 01 Download / Upload | `rAF` piecewise `duCurve` | Total `730ms`: `0–260ms` press `easeOutCubic` → `260–320ms` hold → `320–580ms` overshoot `-0.36` `easeInOutQuad` → `580–730ms` settle | Outer white shell stays rigid; only SVG strokes bend |
  | 02 Joystick | `rAF` 2nd-order spring + SVG Gooey | `k=270, d=19` (`ζ≈0.578`, clamped `dt≤0.032s`); Gooey `stdDeviation=6`, `20a-8` | Knob stays true circle (radius cap `25`); base circle offsets `1.12×` |
  | 03 Indicator | `rAF` + SVG Gooey | `883ms`; Gooey `stdDeviation=8.5`, `26a-10` | Center `r: 42→44→37→47→42`; bridge `r≤24` (`t∈0.08–0.56`); letter mask slides `±2.1r` (`t∈0.30–0.78`) |
  | 04 Dual-State Button | `rAF` geometry + `boxShadow` base | Base `11→0→13→11px`; `-` smooth squash `1080ms` (`78×96→108×68→74×102`); `+` `1160ms` with single-frame width snap `74↔106` at `360/760ms` | Anchored via `align-items: flex-end` |
  | 05 Traffic Light | CSS `@keyframes linear` | Yellow `1240ms` / Green `1450ms` / Red `1400ms` | `54px` circle swells to distinct squircle ratios, rebounds to `49px`, settles `54px` |
  | 06 Tabs | CSS transition + add-tab keyframe | Close-left overlap `417/317ms cubic-bezier(.22, 1, .36, 1)`; new tab `220ms linear forwards` `scale(0→1.09→0.985→1)` | `transform-origin: left bottom`; must remove `.is-new` on `animationend` |
  | 07 Current Position | `rAF` squash lens | `490ms`; track step `86px` with `1.05×` overshoot | Center lens `92×92 → 120×74` (`0–54%`) → `82×102` (`54–80%`) → `92×92` |
  | 08 Radio | `rAF` 2-stage transfer | `840ms`: `0–360ms` old dot `r: 8.2→15.5` fills ring → `360–840ms` grey pill slides (`240ms`), old dot `→0`, new dot `0→11.0→8.2` + ring `scale(1→1.08→1)` | Concentric SVG circles |

### 02. `yu1dot-like-button` — Dual-Axis Like & Offset Sway
- **Intro Stagger**: 6 thumbs run `prim-fadein` + `prim-scale0-1` over `700ms cubic-bezier(0.97, 0.01, 0, 0.97) backwards`, delays `0.4s` to `1.15s` (`150ms` step), `transform-origin: left bottom`.
- **Dual-Layer Offset Sway**:
  - Outer `.play`: `prim-bounce 1s ease-in-out 0s` (`translateY: 0 → -6% → +6% → -3% → +3% → 0`).
  - Inner `svg`: `prim-swing 1s ease-in-out 0.1s` (`rotate: 0 → -12° → +3° → -6° → +1.5° → 0`).
  - Press state: `:active` `150ms scale(0.85, 0.9)`.
- **5 Hearts Dual-Axis Decoupled Arc (`0.8s`)**:
  - Outer `prim-fly`: `cubic-bezier(0.64, 0.08, 1, 0.97)`, `translateY(-200%)`, `opacity: 0 → 0.2 → 0`.
  - Inner `prim-move`: `cubic-bezier(0, 0.31, 0.18, 0.99)`, per-particle `--d: 0.4 / 0.5 / 0.75 / 0.9 / 1.1s`.
- **Cheer Badge (`.sig-cheer`)**: `transform 600ms cubic-bezier(0.87, 0.05, 0.02, 0.97)` + `opacity 200ms`; JS double-bounce schedule `0ms ON → 500ms OFF → 600ms ON → 1600ms OFF`.

### 03. `yu1dot-moving-ui` — Gentle Deck UI (Zero-Spring Restraint)
- **Timeline & Cuts**: Single `23.5s` linear state machine; zero springs; scene crossfades use `opacity 200ms ease-out` only (no blur).
- **Camera & Panels (`cubic-bezier(0.87, 0.05, 0.02, 0.97)`)**:
  - Shelf push-in: `scale(1.06)` over `1.6s`.
  - Settings panel: `scale(0.85→1)` over `1.2s`, `transform-origin: right center` (zero row stagger).
  - End pill: `translateX(120px→0) scale(0.6→1)` over `200ms`.
- **Ambient & Micro-Controls**:
  - Loading bunny blink: `1.6s linear` (eyes closed `6–13%`); 3 dots `0.8s ease-in-out` staggered `0 / 0.27 / 0.53s`.
  - Hamburger→X & menu: `150ms ease-out`.
  - 4-channel sync switch: `200ms ease-out` (track colour / knob `24px` / knob colour / ON-OFF crossfade simultaneously).
  - Slider fill: `scaleX` (`transform-origin: left center`), `100ms ease-out` jump / `600ms ease-out` drag.

### 04. `yu1dot-ultra-css-animation` — Timeline Editor (Single-Clock WAAPI)
- **Master Clock & Scrubbing**: Single `T = 6270ms` (`TITLE = 1370ms` hard-cut `0–21.8%` + `LOOP = 4900ms`). Step scrubbing via `getAnimations().forEach(a => a.currentTime = ms)` across 9 `STOPS`; pause via `.ul-paused * { animation-play-state: paused !important; }`.
- **Keyframes (all bound to `6.27s ease-in-out`)**:
  - Bunny rise (`ul-group`): `translateY(100 → 40 → 47 → 0px)`.
  - Ears: `transform-box: fill-box; transform-origin: 50% 100%`, `scaleY(0→1)` + double `±20°` wiggle; eyes `translateX(-7px)`.
  - Micro-squash (`ul-squash`): restrained `~1%` (`1.013` / `1.01×0.99`).
  - Wordmark 3-hop (`ul-typo`): `120% → 80% → 40% → 0%` with `-15 / -12 / -10px` arcs; `i`-dot→heart linear crossfade at `84.1–87.7%`.

### 05. `yu1dot-character-ui` — Character Controls (Zero-`rAF` 9s Clock)
- **Master Clock & Seamless Loop**: Pure CSS `9s` single clock synchronizing 30+ keyframes; strip `width: 300%` (`P1-P2-P1` clone seamless wrap).
- **Curve Split**: `cu-track`, `cu-load-fill`, and shutters `cu-shut-l/r` use `cubic-bezier(0.87, 0.05, 0.02, 0.97)`; micro-expressions and node overshoots use `linear`.
- **Key Pivots & Mechanics**:
  - Inchworm progress & load fill: `transform-origin: left center`, `scaleX(1 ↔ 0.497)` + `0.6%` single-frame hard reset.
  - Stamp: center pivot, zero rotation, `scale(0.05 → 1 → 1.1 → 1)` (fail stamp phase-shifted `~4.5s`).
  - 3D Shutters: `perspective: 320px`, outer hinges `left/right center`, `rotateY(∓155° ↔ 0°)`.
  - Narrator cat: `transform-origin: bottom center`, word-change squash `scale(1.06, 0.88) → (0.97, 1.05) → 1` paired with `clip-path: inset(0 100% 0 0 → 0)` typewriter reveal.

### 06. `yu1dot-ui-transitions` — State Morphing (Zero-Overshoot Blue/White)
- **Carousel & Yield**: A/B groups × 4 controls on `200%`-wide track (`translateX(-50%)` `550ms cubic-bezier(0.4, 0, 0.2, 1)`), `500ms` intra-group stagger, `3100ms` group flip; any user click calls `setAuto(false)` immediately.
- **Measured Controls (all main transitions `cubic-bezier(0.4, 0, 0.2, 1)`)**:
  - **Counter**: BG `scaleX(0.373)` (`right center`, `280ms`) + 3 shards `ut-cnt-shatter` (`240ms ease-out`).
  - **Toggle**: Reverse-delay 3-step wipe — light blue (`right center`) / dark blue (`left center`), `160ms` staggered `0/160ms` + knob `240ms` (`delay 60ms`).
  - **Devices**: Aspect ratio `scale(1.08, 0.69) ↔ (0.69, 1.08)` (`340ms`) + left device `ut-dev-swing` (`50% 32px`, `420ms`: `0→45→-18→0deg`).
  - **Layout**: 4 white seam masks (`260ms`, `h2` delayed `70ms`) + radius `8→20px`.
  - **Command**: Frame `8deg` (`420ms`) + 4 corner loops clockwise `0/80/160/240ms` open, counter-clockwise `0/70/140/210ms` close.
  - **Menu**: Twin slashes ↔ center dot ↔ 3 colour dots `±22px` (`260ms`).
  - **Message**: `L/O/A/D` `width→0` forward/reverse `50ms` stagger.
  - **Indicator**: Counter-scaled anti-distortion — `pill scaleX(0.78)` + `dots scaleX(1.28)` (`left center`, `300ms`).

### 07. `yu1dot-expressive-ui` — Expressive Icons (Single Pink Focal)
- **Trigger**: Auto-adds `.liked` at `400ms` after load; `pointerdown` forces reflow replay. Shared controls use `600ms cubic-bezier(0.87, 0.05, 0.02, 0.97)`.
- **3-Layer Heart Composition** (ported from `yui540/css-animations` `2026-06-07/tips-2.html`):
  1. `.sig-exp-fill`: `prim-popup-b` (`700ms ease-in-out delay 150ms`, `transform-box: fill-box; transform-origin: center`): `0 → 1.6@40% → 1.04@60% → 1.1@80% → 1.04`.
  2. `.sig-exp-pulse`: `0.1px` stroke ring `sig-exp-scale` (`1000ms cubic-bezier(0.71, 0, 0.23, 0.99) delay 200ms`, `scale 1→1.8`, `opacity: 1` at `50%`).
  3. 5× `.sig-exp-deco` dual-axis arcs: outer `prim-fly` (`800ms cubic-bezier(0.64, 0.08, 1, 0.97)`, `translateY(-200%)`, `opacity 0→0.2→0`) + inner `<svg>` `prim-move` (`800ms cubic-bezier(0, 0.31, 0.18, 0.99)`, `--d: 0.4–1.1s`, `--x: -150%~120%`, `--y: 20%~60%`, `--r: -20~20deg`).

### 08. `yu1dot-press-mechanisms` — Press Mechanisms (12 Controls, Zero Generic Scale)
- **System Rule**: Pure `ease-out`, monochrome flat (`#B20217` red reserved exclusively for Menu `消去`), **zero** generic `scale(0.92)` press squash. First `pointerdown` permanently stops that control's auto-demo (`stopAuto`); `busy` locks (`160–470ms`) protect multi-stage choreography.
- **Measured Mechanisms**:
  - **Tab**: Pill `100ms` + dual-label dim lock `180ms`.
  - **Counter**: Drum `110ms` + button grey flash `300ms` + zero-reset rotate `45deg` & converge `±44px` (`155ms`).
  - **Pagination**: Arch dip-rise `165ms` (`3→4` & `4→1` extended `250ms`).
  - **Back/Fwd**: Shaft `scaleX(1.55)` (`left/right center`) + arrowhead `±13px` (`360ms`, `55%–78%` hold).
  - **View**: 2-stage morph (mid-pause `415ms`) + 4 tiles `scale(0→1.33→1)` (`165ms`).
  - **Follow**: Left-edge `scaleX` sweep — open `180ms` / close `150ms`.
  - **Toggle**: 3-phase fade (`165/130ms`) → squash glide `scale(1.3, 0.8)` (`180/140ms`) → refill (`100/200ms`).
  - **Menu**: `top right` horizontal-then-vertical expand — open `460ms` (box `290ms` + content `170ms`) / close `250ms`.
  - **Select**: Caret `0→90→180deg` (`130ms`) + panel open `150ms` / close `100ms`, row stagger `0/50/100ms` reversed on close.
  - **Hover**: Grey button static; white URL slides out from behind — open `260ms` / close `150ms`.
  - **Search**: `clip-path: inset(0 160px 0 0)` close `460ms` (magnifier vertical overshoot `scale(.55, 1.3)`) / open `380ms`.
  - **D-pad**: Intro `scaleX(1.11)` (`560ms`); 4 keys stretch **outward** `+36 / -31 / -41 / +41px` with `84%` recoil `7–9px` (`480ms`).

### 09. `yu1dot-keyframes` — Keyframe Timing (Controlled-Variable Pacing)
- **Track & Controls**: Unified `2.4s ease-in-out` (`0.6s–4.8s` slider adjusts `animationDuration`). Zero-JS responsive travel via `container-type: inline-size` + `calc((100cqi - 36px) * ratio)`.
- **Active vs. Invisible Reset Mapping**: Active motion lives in `0%–84%` (original post percentages × `0.84`); `84%–92%` end hold → `96%` hide → `97%` instant reset to 0 → `100%` reappear (eliminates loop bounce-back):
  - `01` (`30%/70%`) → `25%–59%` plateau at `0.62`.
  - `02` (`60%`) → `50%` reaches `0.86` (long-tail settle).
  - `03` (`from, to, 50%, 75%`) → `42%@0.42 / 63%@0.78` (proves CSS sorts by percentage, not declaration order).
  - `04` (`50%/75%`) → `42%@0.45 / 63%@0.72` (even beat subdivision).

### 10. `yu1dot-character-animations` — Creature Loops (Coprime Polyrhythm)
- **Stage & Lifecycle**: Poster-as-code-window; 3-column intro `700ms cubic-bezier(0.97, 0.01, 0, 0.97)` staggered `0/200/400ms`; smooth speed control via WAAPI `playbackRate` (`0.5×–2.0×`); offscreen `[data-io]` pauses all loops.
- **Measured Loops**:
  - **Fish** (`sig-flop`, `bottom`, `600ms ease-in-out`): `40% -25px` → `60% scale(1.1, 0.95)` squash → `80% -15px rotate(-40deg)`.
  - **Shrimp / Headphones** (coprime dual-layer): outer `.sig-dance` (`bottom center`, `sig-rotate 1300ms delay 100ms`, `10deg ↔ -100deg`) + inner `prim-jump` (`700ms`: `20% scale(1.08, 0.9)` crouch → `50% -30% scale(1, 1.1)` stretch → `80% scale(1.08, 0.9)` land).
  - **Cycling Gag** (`sig-gag-in`, `left bottom`, `2400ms cubic-bezier(0, 0.7, 0.6, 1)`): `0% 200%` → `42% -140deg` → `58%/66%/71% -12/-11/-10deg` damped settle.
  - **Jellyfish** (`sig-float`, `2000ms cubic-bezier(0.64, 0.08, 1, 0.97)`, `-10px`).

---

## 3. High-Frequency Reusable Recipes (Cross-Work)

1. **Dual-Axis Decoupled Arc (`like-button` + `expressive-ui`)**: Never animate X and Y with one easing when particles should curve. Put vertical lift (`prim-fly`, `cubic-bezier(0.64, 0.08, 1, 0.97)`) on the outer wrapper and horizontal spread + tilt (`prim-move`, `cubic-bezier(0, 0.31, 0.18, 0.99)`) on the inner SVG over `800ms`.
2. **Dual-Layer Offset / Coprime Polyrhythm (`like-button` + `character-animations`)**: Split translation/squash and rotation onto nested wrappers. Use a `100ms` phase lag (`0s` bounce + `0.1s` swing) for tactile settle, or coprime periods (`1300ms` rotate + `700ms` jump) for lively loops that never feel robotic.
3. **Reverse-Delay Stagger & Counter-Scale (`ui-transitions`)**: For state flips without overshoot (`cubic-bezier(0.4, 0, 0.2, 1)`), reverse the `transition-delay` order on exit (`0/80/160/240ms` open vs. `210/140/70/0ms` close). When scaling a container along X (`scaleX(0.78)`), apply the inverse (`scaleX(1.28)`) to child dots/icons so circles stay round.
4. **Single-Clock WAAPI Scrubbing (`ultra-css-animation` + `character-ui`)**: Lock all multi-element storyboards to one master duration (`6270ms` or `9s`) so `el.getAnimations().forEach(a => a.currentTime = ms)` scrubs every layer in lockstep with zero drift, and `.paused * { animation-play-state: paused !important; }` freezes cleanly.
5. **Keyframe Pacing + `cqi` Responsive Travel (`keyframes`)**: When a single `cubic-bezier` cannot express a mid-flight dwell or uneven beat, add 1–2 percentage stops under plain `ease-in-out`. Pair `container-type: inline-size` with `calc((100cqi - size) * ratio)` for zero-JS responsive tracks.
6. **Asymmetric Signature Press (`press-mechanisms`)**: Differentiate controls by mechanism (arrow shaft stretch, `clip-path` collapse, outward D-pad pull, `top right` two-axis menu unfold) and make close `30–45%` faster than open (`460ms` vs `250ms`, `260ms` vs `150ms`) under plain `ease-out`.

---

## 4. Pitfall Boundaries (When NOT to Reuse)

| Pattern | Hard Boundary / Do-Not-Cross Rule |
|---|---|
| `yu1dot-press-mechanisms` | Never layer generic `scale(0.92)` on top of per-control mechanisms; avoid `busy`-locked (`160–470ms`) sequences on rapid-fire counter/stepper buttons. |
| `yu1dot-expressive-ui` / `like-button` | Never reuse celebratory pink + particle burst on serious forms or destructive actions; without a particle pool, rapid clicks reflow-reset in-flight particles. |
| `yu1dot-ui-transitions` | `Message` `width→0` letter collapse is strictly capped at `≤6`-char short labels; do not use zero-overshoot `0.4,0,0.2,1` where tactile rubber bounce is expected. |
| `yu1dot-keyframes` | Never copy the `84%–100%` hold-hide-reset tail into one-shot click/hover states (it is strictly for infinite loop tracks). |
| `yu1dot-character-animations` | Never combine rotation and jump-squash on the same DOM node; never slow lively creature loops past `1.5s`; always wire `[data-io]` offscreen pause and `prefers-reduced-motion`. |
| `yu1dot-elastic-ui` | Keep SVG Gooey (`feGaussianBlur` + `feColorMatrix`) isolated on dedicated shape layers — never wrap crisp text inside a Gooey filter, and clamp `rAF` `dt≤0.032s` to prevent tab-switch spring explosion. |
