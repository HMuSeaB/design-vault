---
version: 1
name: yu1dot Elastic UI
slug: yu1dot-elastic-ui
kind: motion
mode: light
mood: white, black, moderately elastic, toy-like, cute
source: "yui. / ゆいどっと (@yu1dot) X post 2026-11-12, https://x.com/yu1dot/status/2120825584947487170 - '個人的に程良く弾力があるUIが好き。' (I personally like UI with just the right amount of elasticity), 20s video, 8 components. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#FFFFFF"
  card: "#F3F3F3"
  element: "#111111"
  element-dim: "#9A9A9A"
  element-faint: "#D9D9D9"
  signal-red: "#F17D83"
  signal-yellow: "#EFC767"
  signal-green: "#7DE3B1"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 13px, fontWeight: 400, lineHeight: 1.3 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 20px, fontWeight: 700, lineHeight: 1.2 }
spacing:
  grid-gap: 16px
  card-padding: 24px
rounded:
  card: 24px
  button: 16px
  pill: 9999px
---

# Design System: yu1dot Elastic UI

Source: yui. / ゆいどっと (@yu1dot), 2026-11-12. One sentence, one video: "I personally like UI with just the right amount of elasticity." Only the motion principles and the component catalogue were extracted. The video itself is not redistributed here. The author's practice repo is https://github.com/yui540/css-animations; the author's own word for the style is a toy-like cute worldview, built with CSS animation, SVG, HTML, TypeScript, JavaScript, React, and Next.js.

> **生产落地规约（一页速查）**：欲将本动效体系套用到实际业务界面，请直接查阅 [MOTION-SPEC.md](./MOTION-SPEC.md)（含 3 条硬原则、8 组件实测参数与依赖对照、能用/不能用红线及可直接复制的 CSS 模板）。

Note on the name: the post is by @yu1dot. @yui540 is the author's test account, whose bio points to @yu1dot as the main account. The series signature in the video is "yuidot".

## 1. Visual Theme

A white field with light grey cards, black shapes, and large rounded corners everywhere. The signature "yui." sits at the top in a handwritten script, and a small mascot with "yuidot" sits at the bottom. The whole thing reads like a toy: soft, round, and friendly, with nothing sharp.

Where Guanmo's UI Moments are black and monochrome, this is the light companion: white background, black controls, and colour used only as a signal, never as decoration.

## 2. Motion Principles

- Moderately elastic, not bouncy. The author's phrase is 程良く弾力がある: elasticity in just the right amount. Deformation is volume-preserving (area stays within ~±2%), settles with at most one clean overshoot, and never wobbles twice.
- Volume-preserving squash and stretch. On Download/Upload, the white buttons stay completely rigid while only the black SVG icon strokes bend and bounce vertically; on Buttons (`-` / `+`), pressing squashes horizontally (wider and shorter) with `-` compressing smoothly and `+` snapping wide in one frame; on Analog Stick, the black ball stays circular while the grey well stretches like jelly along the drag vector and springs back with it.
- Slides and morphs, not jumps. Indicator connects `E / A / B / C` across a sliding 3-slot window with a liquid gooey bridge, Date Picker translates the date strip while stretching the black circle into a capsule spanning both dates, Tabs slide left on close and grow right on add, and Signal Buttons swell from circles into squircles (square yellow, taller red, slim tall green) with one slight undershoot on return.
- The control stays in place. Motion changes the shape, the fill, or the position inside the card itself; the card grid flips between Page A (01–04) and Page B (05–08) with the top row leading the bottom row by ~150ms.
- Colour is a signal only. The only colour in the whole demo is the three signal buttons: soft red, warm yellow, and mint green, each meaning a state. Everything else is black, white, and grey.

## 3. The 8 Components

| # | Name (Japanese) | What moves |
|---|---|---|
| 01 | Download / Upload (ダウン・アップロード) | two rigid white rounded buttons; black thick-stroke SVG down/up icons deform vertically (tray bottom bulges down, upload bar arches up) and settle with one overshoot |
| 02 | Analog Stick (アナログスティック) | a black circular ball inside a light grey well; dragging stretches the grey well like jelly along the drag vector while the ball stays round, both spring back together |
| 03 | Indicator (インジケーター) | 4-item sliding window (`E / A / B / C`, 3 visible) of black circles with white letters inside; switching pulls a liquid gooey bridge to the target circle, dips, and overshoots once |
| 04 | Buttons (ボタン) | two standalone black super-ellipse buttons (`-` / `+`) with a dark 3D bottom slab and no counter number between them; horizontal squash (`-` smooth, `+` single-frame width snap) |
| 05 | Signal Buttons (信号機ボタン) | soft red `✕`, warm yellow `−`, mint green diagonal dual-triangle fullscreen icon; each swells in turn from a circle into a squircle (square yellow, taller red, slim tall green) and undershoots slightly back to a circle |
| 06 | Tabs (タブ) | a real browser tab strip over a grey content panel, active tab always rightmost; closing the left tab leaves it stationary while the active tab and `+` slide left over it (417/317ms); `+` pops a new tab up from the panel line with left-bottom scale (`0 → 1.09 → 0.985 → 1`, 220ms) while `+` jumps right |
| 07 | Date Picker / Current Position (現在位置) | bare `23日 / 24日 / 25日` layout with no grey pill track; bold number + smaller bottom-aligned `日`, a standalone black circle sits on the active date and stretches into a capsule during transitions |
| 08 | Radio Buttons (ラジオボタン) | two-step transition: the active ring's white hole fills into a solid black disc first, then collapses to a thin grey ring while the new ring pops in with a radial overshoot and a passing highlight pill |

A frame-by-frame reference breakdown is stored locally during rebuilds; keep the single-overshoot volume-preserving feel when applying any control.

## 4. Colour Palette and Roles

- Background #FFFFFF: the whole field.
- Card #F3F3F3: each component sits on a light grey rounded card, 24px radius.
- Element #111111: the moving shape, the button, the icon. Near-black, never pure black text on white is not the issue here; the shapes are the colour.
- Dim #9A9A9A: secondary labels and inactive marks.
- Faint #D9D9D9: tracks, wells, and inactive tab areas.
- Signal red, yellow, green: soft, muted tones only, used on the three signal buttons and nowhere else.

Text is black on white or black on light grey, in Japanese or English, small and quiet under each component, so the motion stays the focus.

## 5. Components

- Download / Upload: two rigid white rounded buttons (`border-radius: 24px`); only the black rounded-cap SVG icon strokes deform vertically on press (tray bottom bulges down; upload bar arches up) and rebound with one overshoot.
- Stick: a black circular ball inside a light grey well. Drag moves the ball while stretching the grey well asymmetrically in the drag direction; release springs both back to centre together.
- Indicator: a 3-circle sliding window over `E / A / B / C` with white letters inside the black circles. Switching pulls a liquid gooey bridge from the large circle to the target small circle before settling.
- Buttons: two standalone black super-ellipse controls (`-` and `+`) with a dark bottom slab and no number between them. They squash horizontally (wider and shorter): `-` compresses smoothly, `+` flips width in one frame while keeping area constant.
- Signal Buttons: red `✕`, yellow `−`, and mint green diagonal dual-triangle fullscreen button; active state morphs from a circle into a squircle (`yellow` ~square, `red` slightly tall, `green` narrow & tall) and undershoots briefly on return.
- Tab: real browser tabs over a grey content pane (`active` always rightmost). Closing a left tab keeps it stationary while the active tab and `+` slide left to cover it (417/317ms); clicking `+` pops a new tab up from behind the pane line via left-bottom origin scaling (`0 → 1.09 → 0.985 → 1`, 220ms) as `+` jumps right.
- Date: standalone bold digits with smaller `日` and no grey track; the active black circle stays centered while the date strip slides and the circle stretches horizontally into a capsule covering both transitioning dates.
- Radio: two-step switch — the current white-center ring fills into a solid black disc, then collapses to a thin grey ring as the target ring expands with a single radial overshoot and a passing light-grey highlight pill.

## 6. Never

- Never make it too bouncy. One overshoot, then settle. If it wobbles twice, the spring is too loose.
- Never use a hard jump between states. Slide, squash, or spring, or the toy feeling is gone.
- Never add colour outside the signal buttons. Black, white, and grey carry the whole interface.
- Never deform the white download/upload buttons. Only the icon strokes bend.
- Never squash the stick ball. It stays a perfect circle; the grey well does the stretching.
- Never draw the green signal as a play triangle. It is a diagonal double-triangle.
- Never put a number between the minus and plus buttons, and never squash them vertically.
- Never slide the indicator's big circle across as a bare disc. It bridges with a gooey merge, dips, and overshoots once.
- Never let the Tabs pop animation's forwards fill linger: remove the `is-new` class when it ends, or it blocks later `translateX` transitions.
- Never copy the video frames as stills and call it the design. The design is the motion; use the clickable replica or the author's practice repo to see it move.

## 7. Use for

Buttons, toggles, sliders, tabs, date pickers, and radio controls on web or mobile, wherever the interface should feel soft and toy-like instead of sharp and corporate. Pick one component from the catalogue, open the clickable replica or https://github.com/yui540/css-animations, and apply its spring to one control only. Pairs with any colour style in this vault as a motion layer: the motion is black and white, so it sits on a Tamaken gradient or a Flexoki paper page without clashing, and it is the light-mode companion to Guanmo's black UI Moments sets.

## Learned

这套教了我什么：弹性要刚刚好，秘诀是缓动本身不超调，超调只写在关键帧的多段落点里。

## Motion Anatomy & Engineering Recipe

以下参数均直接提取自 [yu1dot-elastic-ui.html](file:///d:/4rchive/Code/design-vault/gallery/demo/yu1dot-elastic-ui.html) 实测源码。

### 实测动作拆解表

| 组件 / 层级 | 驱动机制 | 核心原语 / 关键帧 | 时长 & 延迟 | 曲线 / 物理参数 | 支点 & 状态机触发 |
|---|---|---|---|---|---|
| 翻页网格 `.eu-track` | CSS `transition` | `translateX(0 → -50%)` | `617ms`；底行 `.eu-row-bot` 延迟 `150ms` | `cubic-bezier(.22, 1, .36, 1)` | 默认中心；点击 `Page A / B / All 8` 切换 `.is-b` / `.is-all` |
| 01 下载 / 上传图标 | `rAF` 分段曲线 `duCurve` | 仅 SVG 箭头 `translateY` + 托盘/横线二次贝塞尔控制点 `midY` 弯曲（白底按钮完全刚性） | 总 `730ms`：`0–260ms` 压下、`260–320ms` 保持、`320–580ms` 单次过冲至 `-0.36`、`580–730ms` 回正 | `easeOutCubic` + `easeInOutQuad` | SVG 路径坐标变形；`pointerdown` 触发（手动冷却 `4000ms`，自动周期 `980ms`） |
| 02 摇杆 `#eu-stick-svg` | `rAF` 二阶弹簧积分 | 黑球保持正圆（最大半径 `25`），外圆 `r=53` + 跟随圆 `r=45`（偏移 `1.12×`）经 `#eu-stick-goo` 融合 | 连续积分（`dt ≤ 0.032s`）；自动路径 `3167ms`（18 个 `STICK_STOPS`） | 弹簧 `k = 270`, `d = 19`（阻尼比 `ζ ≈ 0.578`）；Gooey `stdDeviation="6"` + `20a - 8` | 圆心 `(0,0)`；`pointerdown/move/up` + `setPointerCapture` 拖拽，松手归零 |
| 03 指示器 `#eu-ind-wrap` | `rAF` `stepInd` + SVG Gooey | 中心圆 `r: 42→44→37→47→42`、`cx` 偏移 `±10`；目标侧圆 `r: 22→33→22`；桥接圆 `r: 0→24→0`（`t ∈ 0.08–0.56`）；遮罩字母横滑 `±2.1r` | `883ms`（字母滑移段 `t ∈ 0.30–0.78`） | `sin` + `easeInOutQuad` + `easeOutCubic`；Gooey `stdDeviation="8.5"` + `26a - 10` | 各圆心 `cy=52`；点击左右热区触发（自动周期 `1500ms`），动画中锁重入 |
| 04 双态按钮 `-` / `+` | `rAF` `stepMinus` / `stepPlus` | 改 `width / height / borderRadius / marginBottom / boxShadow`（3D 底座 `11px → 0 → 13px → 11px`）：`-` 平滑横摊 `78×96 → 108×68 → 74×102 → 78×96`；`+` 第 `360ms` 单帧宽跳 `74→106`、第 `760ms` 单帧回跳 `74` | `-` 总 `1080ms`（`440 / 300 / 180 / 160ms`）；`+` 总 `1160ms`（`360 / 400 / 200 / 200ms`） | `easeOutCubic`（按压/回弹/落定） | `align-items: flex-end` 贴底压缩；`pointerdown` 触发（自动周期 `1700ms`） |
| 05 信号灯 `.eu-sig-btn` | CSS `@keyframes` | `eu-sig-y` (`54→82×80→78×76→54→49→54`)、`eu-sig-g` (`54→58×84→57×80→54→49→54`)、`eu-sig-r` (`54→76×82→73×79→54→49→54`)；内图标 `scale(1.06)` `180ms ease` | 黄 `1240ms` / 绿 `1450ms` / 红 `1400ms` | `linear`（超调与末尾 `49px` 下冲直接写在关键帧节点） | 元素中心；`click` 触发，`animationend` 清理类名（自动周期 `1450ms`） |
| 06 标签页 `.eu-tab` | CSS `transition` + `@keyframes` | 关闭左标签：激活块 `translateX(-100%)` 覆盖左块、`+` 左移 `-w`；关闭激活块：`opacity: 0`；新增：`eu-tab-pop` `scale(0 → 1.09 → 0.985 → 1)` + `eu-plus-pop` `translateX(-1 → +0.09 → -0.015 → 0) × var(--tabw)` | 左关交替 `417ms / 317ms`；激活关 `240ms`；新增 `220ms` | 关闭 `cubic-bezier(.22, 1, .36, 1)`；新增 `linear forwards` | 新增标签 `transform-origin: left bottom`；`animationend` 必须移除 `.is-new` 防锁死 `transform` |
| 07 当前位置 `#eu-date-wrap` | `rAF` `stepDate` | 底轨横移（步距 `86px`）含 `1.05×` 过冲；中心黑圆镜 `92×92` 先横拉胶囊 `120×74`（`0–54%`），再竖向过冲 `82×102`（`54–80%`），最后回正 `92×92` | `490ms`（滑移 `0–72%` / 回正 `72–100%`） | `easeInOutQuad` + `sin` + `easeOutCubic` | 镜框居中 `translate(-50%,-50%)`，内部反色轨实时反向补偿 `invX/invY`；点击日期触发（自动 `1450ms`） |
| 08 单选框 `.eu-rad` | `rAF` `stepRad` + CSS 过渡 | 两段式：1) 旧实心点 `r: 8.2→15.5` 填满外环；2) 灰底高光胶囊 `.eu-rad-hl` 滑过，旧点坍缩 `15.5→0` 变灰环，新点 `0→11.0→8.2` 且新环 `scale(1→1.08→1)` | 总 `840ms`（阶段 1 `360ms`，阶段 2 `480ms`）；高光胶囊 `240ms` 位移 / `220ms` 淡出 | `easeOutCubic`；高光胶囊 `cubic-bezier(.22, 1, .36, 1)` | SVG 圆心 `(0,0)`；`click` 触发（自动 `1900ms`），动画期锁重入 |
| 通用底座按钮 / 开关 | CSS `transition` | `.btn:hover` `scale(1.04) rotate(-1.5deg)`；`.btn:active` `scale(0.92)`；开关滑块 `translateX(24px)` | 常规 `600ms`；`:active` `150ms` | `cubic-bezier(0.87, 0.05, 0.02, 0.97)` | 元素中心；CSS 伪类 / `:checked` 触发 |

### 核心物理 / 曲线公式

- **通用无超调缓动**：
  - 网格与标签位移：`cubic-bezier(.22, 1, .36, 1)`（快启柔收，零超调）。
  - 底座交互与开关：`cubic-bezier(0.87, 0.05, 0.02, 0.97)`（高张力蓄力快切）。
  - JS 缓动：`easeOutCubic(t) = 1 - (1 - t)^3`、`easeInOutQuad(t) = t < 0.5 ? 2t^2 : 1 - (-2t + 2)^2 / 2`。
- **摇杆二阶弹簧（欧拉积分）**：
  - `a = 270 * (target - pos) - 19 * v`（`k = 270, d = 19`, `dt = min(0.032, Δt)`），欠阻尼系数 `ζ = 19 / (2√270) ≈ 0.578`，恰产生一次干净回弹后收敛。
- **SVG 液态融合（Gooey Filter）**：
  - 摇杆底座：`feGaussianBlur(stdDeviation=6)` + `feColorMatrix(alpha = 20a - 8)`。
  - 指示器液桥：`feGaussianBlur(stdDeviation=8.5)` + `feColorMatrix(alpha = 26a - 10)`。
- **多段节点过冲范式**：缓动函数本身保持单调，单次过冲/下冲显式写在关键帧停靠点（如 `eu-tab-pop: 0 → 1.09 → 0.985 → 1`、`eu-sig-*: 54 → peak → 54 → 49 → 54`、`duCurve: 0 → 1 → -0.36 → 0`）。

### 何时复用 / 何时禁用边界

- **推荐复用**：高触感消费级工具、轻量桌面/移动端核心控件（开关、标签栏、分段指示器、日期步进器、主操作图标），需要“单次过冲、体积守恒、黑白极简”的玩具质感时，按需挑 1–2 个组件移植。
- **严禁使用**：
  - **高频批量列表/数据表格**（如 50+ 行同时挂载 SVG `feGaussianBlur` Gooey 滤镜或 `width/height` 布局动画，会导致严重重排与合成开销）。
  - **严肃金融/医疗/工业监控面板**，或要求严格遵循系统原生控件规范的场景。
  - **忘记清理 `animation-fill-mode: forwards`** 的动态位移元素（如 Tabs 新增后未移除 `.is-new` 将阻断后续 `translateX`）。
  - **二次以上往复弹跳**：若调整弹簧使 `ζ < 0.45` 出现多次晃动，即违背本体系“程良く弾力がある”边界。
