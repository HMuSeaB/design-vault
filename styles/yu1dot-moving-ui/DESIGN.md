---
version: 1
name: yu1dot Moving UI
slug: yu1dot-moving-ui
kind: motion
mode: light
mood: monochrome grey, quiet deck reader, gentle motion
source: "yui. / ゆいどっと (@yu1dot) X post 2026-12-03, https://x.com/yu1dot/status/2128433103203184988 - '程よく動くUIを作るの好き' (I like UI that moves just the right amount), 0:24 video, screen recording. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#FFFFFF"
  card: "#FFFFFF"
  element: "#2E2E2E"
  dark: "#5B5B5B"
  deck: "#C5C5C5"
  field: "#EBEBEB"
  slider-fill: "#5A5A5A"
  slider-track: "#EDEDED"
  chip: "#ECECEC"
  hover: "#EFEFEF"
  pill-dot: "#6F6F6F"
  chevron: "#A4A4A4"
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

# Design System: yu1dot Moving UI

Source: yui. / ゆいどっと (@yu1dot), 2026-12-03. A screen recording of a monochrome slide-deck reader titled モノクロ世界にようこそ (Welcome to the monochrome world), by @yui540. The point of the post is the title sentence: UI that moves just the right amount. The video itself is not redistributed here. All colours below were measured from the video frames; there is no pure black #111111 anywhere in it.

## 1. Visual Theme

White and grey, no colour at all. The film opens on two hand-drawn line rabbits, then moves into a deck reader: a grey #C5C5C5 deck with white page blocks, a white rounded top bar, a menu, a shortcuts page, and a settings panel on the right. The settings panel is only one sub-page; the deck is the subject. The single dark shape in the whole film is the end pill, and it does not live in the settings panel.

## 2. Motion Principles

- The camera moves, the panels do not slide. The deck slowly zooms and its perspective flattens; pages change with a soft cross-fade, not a slide.
- One thing moves at a time, and it moves about 200ms. Toggles interpolate for about 200ms, the hamburger becomes an X in about 100-200ms, the end pill grows into place in about 200ms.
- Loading has a face. Two rabbits sit side by side: the loading one blinks (about a 1600ms period, eyes closed about 200ms) and its ellipsis waves (about an 800ms period); the failed one is completely still.
- The end pill is the only strong action, and it arrives last. After the settings panel exits, one dark grey pill scales up from small while moving left to the centre of the deck. It is never pressed in the video.

## 3. The Film, Scene by Scene

| When | Scene |
|---|---|
| 0.0-2.6s | Two rabbits side by side on white: failed on the left, loading on the right |
| 2.7-4.5s | Deck view, slowly zooming in, perspective flattening; top bar with hamburger |
| 4.5-6.7s | Hamburger morphs to X, two menu rows appear, second row highlights on hover |
| 6.8-8.7s | Shortcuts page: three groups, nine key chips, a back button at the bottom |
| 8.8-11.2s | Back to the menu |
| 11.2-22.9s | Settings panel scales in on the right; toggles flip, slider drags |
| 23.1-24.5s | Panel gone; the dark grey pill scales up to the centre of the deck and holds |

## 4. Colour Palette and Roles

- Background #FFFFFF: the whole field, and the rabbits scene.
- Card #FFFFFF: the top bar, the menu, the shortcuts page, the settings panel.
- Element #2E2E2E: the title text, labels, row text.
- Dark #5B5B5B: every dark element: toggle ON track, slider knob, end pill fill.
- Deck #C5C5C5: the deck background and the rabbit outline, eyes, and text.
- Field #EBEBEB: dropdown bars, toggle OFF track, shortcuts back button.
- Slider fill #5A5A5A: the filled part of the slider track.
- Slider track #EDEDED: the unfilled part of the slider track.
- Chip #ECECEC: shortcut key chips.
- Hover #EFEFEF: menu row hover background.
- Pill dot #6F6F6F: the small dot inside the end pill, slightly lighter than the pill.
- Chevron about #A4A4A4 (approximate): dropdown arrows.
- No colour anywhere. The monochrome is the point of the post, and no element is pure black.

## 5. Components

- Rabbits: not an emoji, not a sticker. One continuous #C5C5C5 stroke draws two ears plus the sides of the head, open at the bottom, no chin line, no body. Loading rabbit (right): ears upright, two tall U shapes; eyes two solid dots that blink closed for about 200ms every about 1600ms; text below 読み込み中 plus three dots that fade out one at a time left to right and recover, about an 800ms period. Failed rabbit (left): the same single stroke, but the ears droop outward with the tips pointing down and out; eyes two X shapes; text below 読み込みに失敗… with three solid dots; completely static for the whole 2.6s. Both rabbits are on screen at the same time, side by side.
- Top bar: a white rounded card. One morphing button on the left: three dark horizontal lines become an X in about 100-200ms (mid-frame the top is already an X and one horizontal line is still below). Title モノクロ世界にようこそ in bold #2E2E2E, second line @yui540 in grey. The bar itself grows with the camera zoom.
- Menu rows: two rows under the top bar, text left, a › chevron right, dark grey, no divider lines, about 90px row height at 1080p. ページ一覧, then キーボードショートカット. Hover on a row fades its background to #EFEFEF only; nothing moves.
- Shortcuts page: top bar unchanged (X showing). Three groups: ページ移動 (chips ← or Space + 左に移動, → or Space + Shift + 右に移動, square chip A + 自動再生), 表示モード (N 標準, W ワイド, F 全画面), 全般 (M メニュー, P 見開き切り替え, S 設定). Chips are #ECECEC, radius about 12px; arrows and key names bold, "or" regular weight. Bottom: a full-width #EBEBEB rounded button, ‹ もどる, centred. The page enters enlarged, then the camera zooms out to show the whole page. In and out both use a soft cross-fade, about 100-200ms, not a slide.
- Dropdowns: light grey #EBEBEB full-width rounded bars, radius about 16px, no border, grey down-chevron about #A4A4A4 on the right, not a native arrow. Two of them, identical except the text: 日本語 and 左. Both stay closed for the whole video; they are never opened, so there is no option list and no open animation to copy.
- Toggles: capsule track about 110x55px at 1080p. ON is a dark grey #5B5B5B track, white round knob on the right, text ON in dark grey to the right. OFF is a light grey #EBEBEB track, dark grey #5B5B5B knob on the left, text OFF in light grey to the right. Every switch is about 200ms of continuous interpolation: the knob slides, the knob changes colour, the track colour interpolates, and the ON/OFF text cross-fades with both texts overlapping as a ghost mid-switch. 表紙あり starts ON, flips off for about 800ms, then back on; ページ移動アニメーション starts OFF, flips on for about 400ms, then back off. Both end where they started.
- Slider: a thick rounded track about 15px tall with a dark grey circle knob about 55px in diameter, much thicker than the track. Filled portion #5A5A5A from the left end to the knob, unfilled #EDEDED. Value text "N秒" in grey, right-aligned. It starts at 10秒 with the knob about one third along, jumps to 6秒 in 100ms, holds, then drags continuously right to 20秒 over about 600ms (7, 11, 13, 16, 17, 19, 20) and holds at 20秒. Only 6-20秒 is ever observed; the minimum, the maximum, and whether 20 is the top are all unknown.
- End pill: dark grey #5B5B5B fill, not black; white text 自動再生を開始, with a small dot inside to the left of the text, slightly lighter #6F6F6F. About 550x115px at 1080p, centred over the deck page blocks after the settings panel has exited. Entry is about 200ms: it scales up from small while moving leftwards from the right to the centre, not a fade-in. It is never pressed in the video, so it has no press animation.
- Deck and camera: the deck background is #C5C5C5 with white page blocks and white gutters between them. On entry the page blocks sit in a visible parallelogram perspective tilt that flattens as the camera zooms in over about 2.7-9s. The shortcuts page and the settings panel each arrive with a camera zoom of their own. The bottom edge of the settings view has a dark horizontal bar that looks like a deck scrollbar thumb; its function is unknown, so the rebuild draws it as a visual element only.
- Settings panel: a white rounded panel on the right with a soft shadow, grey deck and white page blocks visible to its left, bottom cropped in the recording, no button inside it. All five rows are label-above-control, never label-left-control-right: 言語 / 日本語 dropdown; 表紙あり / toggle ON; ページ移動方向 / 左 dropdown; ページ移動アニメーション / toggle OFF; 自動再生の秒数 / slider, 10秒. Entry is a single scale-up over 11.2-12.4s, no row stagger.

## 6. Never

- Never use an emoji bunny. The rabbit is one hand-drawn #C5C5C5 stroke with dot or X eyes; the platform emoji is the wrong shape, the wrong colour, and the wrong idea.
- Never write 表示あり. The label is 表紙あり; the old spelling was a misreading.
- Never put the pill in the panel, never make it black, and never invent a press for it. It is #5B5B5B, it floats centred over the deck after the panel exits, and it is never pressed.
- Never open a dropdown. The video never opens either one, so there is no list to show and no open animation to invent.
- Never lay the settings out label-left-control-right. Every row is label-above-control.
- Never add colour to a monochrome deck. The whole idea is grey, white, and dark grey.
- Never animate everything at once. One panel scales in, one toggle flips, one slider drags; the rest stays still.
- Never copy the video frames as stills and call it the design. The design is the motion; open the original post to see it move.

## 7. Use for

Deck readers, settings panels, onboarding screens, and preference pages on web or mobile, wherever a list of controls should feel calm and a little alive. Keep the subject a reader, not a list; give loading a small hand-drawn mascot; put exactly one dark pill at the very end, outside the panel. Pairs with styles/yu1dot-elastic-ui/DESIGN.md for the toggle and slider springs.

## 8. Notes and approximations

- The two dropdowns' option lists, contents, and open animations were never shown; the rebuild keeps both closed and inert.
- Whether the dropdowns and slider are native elements or custom implementations cannot be told from pixels; the rebuild uses custom-styled bars, which match the visible pixels.
- Slider minimum and maximum are unknown; only 6-20秒 was observed. The rebuild maps 0-30秒 so that 10秒 sits at one third along the track, as measured; 20秒 is not labelled as the maximum.
- The dark bar at the bottom of the settings view is reproduced as a visual element only; what it scrolls is unknown.
- Why the two rabbits appear side by side is unknown; the rebuild shows them together with no invented context.
- Exact easing curves are unmeasured at 10fps sampling; the rebuild uses the vault's fast-start gentle-settle ease-outs.
- The video's scene changes use a blur cross-fade; the vault bans animated filters, so the rebuild cross-fades with opacity only.
- The camera's perspective flattening over 2.7-9s is not rebuilt; the demo keeps a slow scale-only zoom.
- The rabbit outlines are original hand-drawn interpretations of the single-stroke shapes, not traced frames.
- The toggle OFF text grey was not given a measured value; the rebuild uses the chevron grey about #A4A4A4 for it.
- The demo shortens a few of the video's long static holds; scene order and all measured timings are kept.

## Learned

这套教了我什么：单色世界里动效不能多，一块面板轻轻挪一下位置，就够了。

## Motion Anatomy & Engineering Recipe

以下参数均直接提取自 [yu1dot-moving-ui.html](file:///d:/4rchive/Code/design-vault/gallery/demo/yu1dot-moving-ui.html) 实测源码。

### 实测动作拆解表

| 场景 / 控件 | 驱动机制 | 核心原语 / 关键帧 | 时长 & 节拍（`23500ms` 循环） | 曲线 | 支点 & 状态机触发 |
|---|---|---|---|---|---|
| 场景切镜 `.mv-scene` | CSS `transition` | 仅 `opacity: 0 ↔ 1` 交叉淡入淡出（禁用 `blur` 滤镜动画） | `200ms`；切镜点：`0ms` 兔 → `2600ms` 书架 → `6300ms` 快捷键 → `8300ms` 书架 → `10600ms` 设置 → `21000ms` 终点胶囊 | `ease-out` | 全屏叠层；`showScene(name)` 切换 `.active` |
| 加载兔眨眼 & 省略号 | CSS `@keyframes` | `mv-blink-open` / `mv-blink-closed`（`6%–13%` 闭眼）；`mv-dot-wave`（`opacity: 1 → 0.25 (35%) → 1 (70%)`）；失败兔完全静止 | 眨眼周期 `1600ms`（闭眼约 `112–208ms`）；三点周期 `800ms`，错峰 `0s / 0.27s / 0.53s` | 眨眼 `linear infinite`；三点 `ease-in-out infinite` | 仅在 `.mv-scene-rabbits.active` 时激活 |
| 书架镜头推进 `.mv-deck-zoom` | CSS `transition` | `scale(1 → 1.06)`（慢速镜头推近，不重建透视压平） | `1600ms`（`2600ms` 触发） | `cubic-bezier(0.87, 0.05, 0.02, 0.97)` | 容器中心；进入 `deck` 场景自动添加 `.zoomed` |
| 汉堡变叉 `.mv-burger` & 菜单 `.mv-menu` | CSS `transition` | 三横线：`bar1` `translateY(6px) rotate(45deg)`、`bar2` `opacity: 0`、`bar3` `translateY(-6px) rotate(-45deg)`；菜单 `translateY(-6px→0)` + `opacity`；行悬停仅背景淡入 `#EFEFEF` | 变叉/菜单 `150ms`（`4300ms` 触发）；行悬停 `200ms`（`5300ms` 触发） | `ease-out` | 按钮中心；支持点击 `.mv-burger` 手动切换 |
| 快捷键页 `.mv-sc-content` | CSS `transition` | 先以 `scale(1.12)` 放大入场，再回缩至 `scale(1)` | 回缩 `100ms`（`6300ms` 放大入场，`7100ms` 移除 `.zoomed`） | `ease-out` | 容器中心；定时节拍触发 |
| 设置面板 `.mv-panel` | CSS `transition` | 入场 `scale(0.85→1)` + `opacity: 0→1`（无行错峰）；离场 `.leaving` `scale(0.95)` + `opacity: 0` | 入场 `transform 1200ms` / `opacity 300ms`（`10600ms`）；离场 `150ms`（`20800ms`） | 入场 `cubic-bezier(0.87, 0.05, 0.02, 0.97)` + `ease-out`；离场 `ease-out` | `transform-origin: right center`；单面板整体缩放 |
| 开关 `.mv-tog` | CSS `transition` | 四通道同步插值：轨道 `background-color`、滑块 `translateX(24px)` 与 `background-color`、ON/OFF 文字叠影 `opacity` 交叉淡化 | `200ms`（`表紙あり` `13200/14200ms`；`アニメーション` `16200/16800ms`） | `ease-out` | 滑块左上基准；支持点击手动切换 `.on` |
| 滑块 `.mv-sld-track` | JS 写内联 `transition` | 填充条 `scaleX(pct)` + 旋钮 `translateX(pct * w)`（`pct = clamp(0,30,v)/30`）；数字按 `100ms` 步进更新 `7,11,13,16,17,19,20` | 跳变 `100ms`（`10→6秒` @ `19200ms`）；拖拽 `600ms`（`6→20秒` @ `19800ms`） | `ease-out` | 填充条 `transform-origin: left center`；点击轨道可重播 `replaySlider()` |
| 终点胶囊 `.mv-pill` | CSS `transition` | `translate(-50%, -50%) translateX(120px) scale(0.6)` → `translateX(0) scale(1)`（全程无按压态） | `200ms`（`21000ms` 切入 `pill` 场景并加 `.in`） | `cubic-bezier(0.87, 0.05, 0.02, 0.97)` | 居中定位；全片唯一高对比收敛动作 |

### 核心物理 / 曲线公式

- **无弹簧纯 CSS 缓动体系**：
  - 常规微控件（切镜、变叉、开关、滑块、菜单、离场）：统一 `ease-out`（`100ms–200ms`），保证“同一时刻只动一处、干脆不粘滞”。
  - 宏观视角与主角进场（书架推镜 `1.6s`、设置面板 `1.2s`、终点胶囊 `0.2s`）：统一 `cubic-bezier(0.87, 0.05, 0.02, 0.97)`，无任何超调或物理弹簧积分。
- **滑块归一化映射**：`pct = Math.max(0, Math.min(30, v)) / 30`，填充条走 GPU 合成属性 `scaleX(pct)` 而非 `width`，避免布局重排。
- **单线时间轴状态机**：`run()` 清空 `timers` 后通过 15 个 `setTimeout` 串联完整 `23.5s` 叙事，同时为开关、汉堡按钮、滑块保留 `stopPropagation()` 独立点击交互，点击空白舞台重播全片。

### 何时复用 / 何时禁用边界

- **推荐复用**：阅读器、文档/幻灯片工具、偏好设置抽屉、引导演示页等需要“安静、克制、低干扰”的单色界面；尤其适合复用其 `200ms` 四通道同步开关与 `scaleX` 滑块实现。
- **严禁使用**：
  - **强娱乐/强反馈场景**（如游戏大厅、抽奖弹窗），这套体系刻意去除了弹性过冲与色彩刺激。
  - **把滑块/开关改成重弹簧或多元素同时错峰飞入**：一旦面板内 5 行表单各自交错弹入，即破坏“镜头动、面板静、一次只动一处”的核心原则。
  - **给切镜加 `filter: blur()` 过渡**，或为终点胶囊强行编造按压回弹动画。
