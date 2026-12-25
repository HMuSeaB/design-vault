---
version: 1
name: yu1dot UI Transitions
slug: yu1dot-ui-transitions
kind: motion
mode: light
mood: blue monochrome, two groups of four morphing controls, smooth and satisfying
source: "yui. / ゆいどっと (@yu1dot) X post 2026-11-18, https://x.com/yu1dot/status/2122910386404073726 - 'UIが気持ちよく変化するのを見るの好き。' (I like watching UI change pleasantly), 0:17 video. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#FFFFFF"
  card: "#FFFFFF"
  element: "#111111"
  accent-blue: "#2E4CE2"
  toggle-pale: "#C2CDF7"
  indicator-pill: "#D0D8F8"
  menu-pale-slash: "#5C75EE"
  menu-right-dot: "#637CEA"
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

# Design System: yu1dot UI Transitions

Source: yui. / ゆいどっと (@yu1dot), 2026-11-18. One sentence, one demo: watching a UI change pleasantly. The video cycles through two groups of four controls, and each control morphs from one state into another instead of swapping. Between groups the whole 2x2 grid slides left out and the next group slides in from the right. The video itself is not redistributed here. The main blue (#2E4CE2) was sampled from the filled controls in the video frames; the other blues are measured too, not guessed.

## 1. Visual Theme

White field, blue monochrome controls, white cards with a thick blue outline (about 24px on the 1792px video canvas, corner radius about 80-100px). Each card's outline has one fixed gap at a different spot per card; the gap never moves, it is not an animated dash. Each card has one small blue label line under it. The signature "yei." sits at the top in a handwritten script, and a small mascot with "yuidot" sits at the bottom; both are static through every group swap.

## 2. Motion Principles

- Morph, do not swap. A control changes shape into its next state: a single bar becomes three bars, a dot becomes an X, a rectangle splits into two. The old state and the new state are the same shape, mid-change. The menu glyph is the proof: all four of its transitions are continuous morphs, none is a hard cut.
- Staggered, not one at a time. Within a group the four controls start about 300ms apart, but their changes overlap in time; during a group swap all four cards slide together.
- Smooth and satisfying, not bouncy. These transitions slide and stretch; they do not squash hard or overshoot much. The pleasure is in the smoothness.
- Colour is the state. Blue means filled, active, or on; white with a blue outline means empty, inactive, or off. The morph and the colour change together.
- The group swap is a slide. The whole 2x2 grid slides left out over about 700ms while the next group slides in from the right; the top "yei." and bottom mascot do not move.

## 3. The 8 Transitions

Two groups, four controls each. Each group appears twice in the video; the demo loops A, B, A, B from a settled A state.

Group A: counter, toggle, PC and phone, layout.
| # | Name (Japanese) | What changes |
|---|---|---|
| 01 | Counter (カウンター) | a blue pill, − 2 +, the digit shatters from 2 to 1 in 34ms, the pill wobbles, then collapses to a circle with only + and re-expands |
| 02 | Toggle switch (トグルスイッチ) | one card, two controls: a pill switch (off to on in 367ms through a hollow-ring middle state) and a slider whose left track segment changes colour in sync |
| 03 | PC and phone (PC・スマホ) | two device outlines that never swap places: the left one rotates about 90 degrees and flips aspect, the right one flips aspect through a square intermediate in about 100ms |
| 04 | Layout (レイアウト) | one blue block in four states only: 3 blocks, 2 columns, whole block, 3 horizontal bars; opening a seam is slow and staged, closing it is fast |

Group B: command, menu button, message, indicator.
| # | Name (Japanese) | What changes |
|---|---|---|
| 05 | Command (command) | a blue outline square with four loops growing from its edges in sequence, clockwise from top-left, about 150ms each, then shrinking away in reverse order; the square itself wobbles slowly within about 10 degrees |
| 06 | Menu button (メニューボタン) | one glyph morphing through four states: X, dot, three dots, dot, X; the three dots are not identical (pale small, dark medium, mid medium) and the two X slashes are different blues |
| 07 | Message (メッセージ) | a blue bubble with a centre-bottom tail; "LOAD" plus three separate white squares (never the "…" character); letters delete right to left in 233ms, then type back stroke by stroke |
| 08 | Indicator (インジケーター) | a pale blue pill that breathes wider with 3 dots and narrower with 2; dots drop in from above the top edge at the left and jump out upward at the right, a queue, about a 1.9s cycle |

## 4. Colour Palette and Roles

- Background #FFFFFF: the whole field.
- Card #FFFFFF: each control sits on a white card with a thick #2E4CE2 outline, not a grey fill.
- Element #111111: labels and the handwritten signature.
- Accent blue #2E4CE2: every control, filled or outlined, sampled from the frames. Blue filled means on, blue outline on white means off.
- Toggle pale #C2CDF7: the off-state fill of the toggle track.
- Indicator pill #D0D8F8: the pale pill the indicator dots sit in.
- Menu pale slash about #5C75EE (approximate): the lighter of the two X slashes.
- Menu right dot about #637CEA (approximate): the mid-blue dot in the three-dot state.
- Menu left dot: pale blue, paler than the right dot; its exact value was never sampled.
- A blue monochrome system, not one blue: at least five distinct blues carry the whole demo, plus white.

## 5. Components

- Counter: a blue pill with −, a number, and +. Only 1 and 2 ever appear. The 2 shatters into fragments over 2 frames (34ms) and the 1 appears; the pill wobbles around the change; later the pill collapses to a circle with only + in 134ms and re-expands in 134ms, the "−" reappearing before the "1".
- Toggle: one card, two controls. Left: a pill switch. Off to on in 367ms in three phases: the pale fill drains to a hollow blue ring (about 100ms), the white knob slides left to right inside the ring, invisible mid-travel on white (about 134ms), then blue sweeps in from the left (about 133ms). On to off is the reverse in 333ms, the pale fill sweeping back in from the right. Right: a slider with a fixed white knob; the track segment left of the knob changes colour in sync with the switch.
- Device pair: two outlined devices that never swap places. Left: a monitor tilts about 15 degrees, then 45-60 degrees while its aspect flips and the stand bar slides into the body, swings to about -30 degrees as a phone, then settles upright; 433ms out, 267ms back. Right: no rotation, just an aspect flip through a square intermediate in about 100ms, the stand bar sliding from below the body to inside the top edge.
- Layout: one blue block, four states, no grid state anywhere. 3 blocks to 2 columns in 167ms (the horizontal seam closes), 2 columns to whole in 117ms (the vertical seam closes), whole to 3 bars in 334ms (two horizontal seams open top-down in sequence, then the bar ends round to full pills), 3 bars to whole in 84ms (fast merge), whole to 2 columns in 134ms. Opening is staged and slow, closing is fast; the two are not symmetric.
- Command: a blue outline rounded square. Four loops grow from its edges in sequence, clockwise from top-left, each about 150ms and about 200ms apart with overlap: each loop starts as a small pale circle at the corner and grows while deepening to the square's blue. Hold 600ms as a full command symbol, then the loops shrink in reverse order to corner dots and vanish, 750ms total. The square slowly wobbles and rotates within about 10 degrees the whole time.
- Menu button: shape elements on white, no blue disc, no text. X is two round-ended slashes crossing, one #2E4CE2 and one about #5C75EE. The dot is one #2E4CE2 dot. The three dots are left pale small, middle #2E4CE2 medium, right about #637CEA medium. Four morphs: X to dot in about 33ms (slashes shrink to the centre), dot to three dots in 234ms (the dot splits into three overlapping circles that slide apart), three dots to dot in 133ms (side dots grow together, middle dot shrinks), dot to X in 134ms (the dot stretches along both diagonals into two slashes).
- Message: a blue rounded bubble with a small tail at the centre bottom. Inside, white "LOAD" plus three separate white squares, never the "…" character and never round dots. Deleting runs right to left in 233ms, each letter shrinking and dropping in about 50-70ms while the bubble narrows in sync, symmetric around the centre, tail fixed. The squares-only bubble holds 733ms. Typing is stroke-drawn, about 70-100ms per letter with about 350-430ms between letter starts: L draws vertical then base, O draws an arc then closes, A draws a triangle then a bar; D was cut off by a group swap in the first run and is only approximately timed.
- Indicator: a pale #D0D8F8 pill with 2 or 3 deep blue dots. The pill breathes with the dot count: narrow at 2 dots, wide at 3. Dots never bounce in place and never move horizontally: a dot drops in from above the top edge at the left over 150ms, the pill widens in sync; later the right dot jumps out upward over 150ms and the pill narrows. One cycle is about 1.9s: 2-dot hold about 0.9s, 3-dot hold about 0.65s, drop-in and jump-out about 0.15s each.

## 6. Never

- Never swap two icons with a fade or a text swap. Morph one shape into the other, or the pleasure is gone. The menu's hard-cut text swap is the exact failure this style corrects.
- Never use one flat blue for everything. The video is a blue monochrome system: toggle pale, indicator pill, and the two menu blues are all distinct, measured values.
- Never add a grid layout state, a hash state, or a single-loop state. The layout has four states and the command has two; the video never shows the others.
- Never use the "…" character or round dots for the message. It is three separate white squares, and the letters are stroke-drawn, not faded in.
- Never let the devices swap places, and never tilt them only a few degrees. The left device rotates about 90 degrees; the right one flips aspect through a square.
- Never copy the video frames as stills and call it the design. The design is the motion; open the original post to see it move.

## 7. Use for

Counters, toggles, layout switchers, menu buttons, typing indicators, and loading dots on web or mobile, wherever a state change should feel smooth instead of abrupt. Pick one control and morph it; do not morph a whole screen at once. The two-group loop is the demo's own structure: show one group, slide left to the other, slide left again to repeat. Pairs with styles/yu1dot-elastic-ui/DESIGN.md for the spring, and with styles/yu1dot-press-mechanisms/DESIGN.md, which covers the same controls from the press side.

## 8. Notes and approximations

- Counter 2 to 1 shatter: only two intermediate frames exist, so mask wipe versus glyph interpolation cannot be told apart; the rebuild fades the digit through three small fragments.
- Menu left dot: pale blue, paler than the right dot; no exact value was sampled, so the demo uses an eyeballed pale blue.
- Command square wobble: about 10 degrees either way, but the angle curve was never measured frame by frame; the rebuild uses a slow symmetric sway.
- Card outline gaps: confirmed static, but whether they are design whitespace or an SVG dash is unconfirmed; the rebuild draws each gap as a fixed white segment over the border.
- Second-run millisecond frame numbers, and the slide detail of group swaps 2 to 4, were checked by 5fps sampling plus difference windows only, not densely sampled; the rebuild reuses the first run's timings.
- The video starts mid-cycle, so the first layout change has no observable start; the demo instead starts from a settled A state (3-block layout, counter "− 2 +", toggle off, 2 monitors).
- Letter D's typing was cut off by a group swap in the first run and not densely sampled in the second; its timing in the rebuild is extrapolated from the L, O, A intervals.
- The counter "1" has a small bottom bar, a serif-style foot; the exact font name is unconfirmed.
- Indicator drop-in: one mid-transition frame suggests the two settled dots may shift right by about half a slot as the new dot lands, but the frames do not settle it; the rebuild follows the document's stated queue model with no horizontal dot movement.
- Toggle drain direction and the slider knob's edge treatment are not resolved by the frames; the rebuild drains the blue fill toward the left and gives the fixed slider knob a faint pale outline so it reads on white.

## Learned

这套教了我什么：图标不用换，蓝色的那个直接变形，变化本身就是过渡。

## Motion Anatomy & Engineering Recipe

以下全部参数直接提取自 [yu1dot-ui-transitions.html](file:///d:/4rchive/Code/design-vault/gallery/demo/yu1dot-ui-transitions.html) 源码，未做任何估算补造。

### 实测动作拆解表

| 控件 / 层级 | 核心动效原语 | 曲线 / 关键帧 | 时长与延迟 (ms) | `transform-origin` / 支点 | 状态机与触发机制 |
|---|---|---|---|---|---|
| 组切换 (`.ut-track`) | 200% 宽轨道 `translateX(-50%)` 左滑 + DOM 首尾轮转 | `cubic-bezier(0.4, 0, 0.2, 1)` | `550ms`（`transitionend` 后复位，兜底 `650ms`） | 默认居中 | `Group A <-> Group B`；自动演示每组内 `450/950/1450/1950/2450ms` 步进（`500ms` 错峰），`3100ms` 切组；点击任意卡片立即 `setAuto(false)` 让位 |
| 01 Counter (`.ut-counter`) | 背景胶囊 `scaleX(0.373)` 折叠为圆 + 数字纵向位移动效 + 3 碎片飞散 | `cubic-bezier(0.4, 0, 0.2, 1)` + `@keyframes ut-cnt-shatter` (`ease-out`) | 背景 `280ms`；数字位移 `260ms` / 透明度 `220ms`；减号 `240ms`；碎片 `240ms` | `.ut-cnt-bg`: `right center`（锚定右侧 `+`） | `data-state="2" \| "1" \| "0"`；仅 `2 -> 1` 触发 `.shatter`（`void offsetWidth` 强制重排） |
| 02 Toggle + Slider (`.ut-toggle`) | 三段式空心环擦除（浅蓝退场 → 滑块穿过 → 深蓝扫入）+ 右侧滑轨同步变色 | 滑块 `cubic-bezier(0.4, 0, 0.2, 1)`；双色填充 `ease-out`；滑轨 `ease` | 填充各 `160ms`（`0ms` / `160ms` 错峰反转）；滑块 `240ms`（`delay: 60ms`）；滑轨变色 `300ms` | 浅蓝填充 `right center`；深蓝填充 `left center` | `data-on="0" \| "1"`；切开时浅蓝 `delay: 0s` 先缩、深蓝 `delay: 160ms` 后进，切关时延迟对调 |
| 03 Devices (`.ut-devices`) | 机身宽高比翻转 `scale(1.08, 0.69) <-> scale(0.69, 1.08)` + 支架位移 + 左侧摆动 | `cubic-bezier(0.4, 0, 0.2, 1)` + `@keyframes ut-dev-swing` | 机身与支架 `340ms`；左设备摆动 `420ms` | `.ut-dev-l`: `50% 32px` | `data-phone="0" \| "1"` + `.flipping` 一次性关键帧；右设备仅变纵横比不旋转 |
| 04 Layout (`.ut-layout`) | 单蓝块内 4 条白色遮罩缝（`scaleX`/`scaleY`）开合 + 块体圆角 `8px <-> 20px` | `cubic-bezier(0.4, 0, 0.2, 1)` + 透明度 `ease` | 缝隙形变 `260ms` / 透明度 `220ms`；圆角 `280ms`；`h2` 滞后 `70ms` | 默认居中 | `data-lay="0" \| "1" \| "2" \| "3"` 模 4 循环（3 块 → 2 列 → 整块 → 3 横条） |
| 05 Command (`.ut-command`) | 框体微旋 `8deg` + 四角圆环 `scale(0 -> 1)` 且描边 `#B9C4F7 -> #2E4CE2` | `cubic-bezier(0.4, 0, 0.2, 1)` + 透明度 `ease` | 框体旋转 `420ms`；圆环 `220ms`；开环 `0/80/160/240ms` 顺时针，收环 `0/70/140/210ms` 逆序 | 默认居中 | `data-cmd="0" \| "1"`；`tl -> tr -> br -> bl` 开，`bl -> br -> tr -> tl` 收 |
| 06 Menu (`.ut-menu`) | 双斜杠（`±45deg`, `#2E4CE2`/`#5C75EE`）缩放归零 ↔ 中心圆点 ↔ 3 异色圆点横向分裂 `±22px` | `cubic-bezier(0.4, 0, 0.2, 1)` + 透明度 `ease` | 形变 `260ms`；透明度 `220ms` | 默认居中 | `data-menu="x" \| "dot" \| "dots"` 三态循环 |
| 07 Message (`.ut-message`) | 气泡居中收缩 + `L/O/A/D` 逐字 `width -> 0`、`scale(0.4) translateY(3px)` 折叠，保留 3 白方块 | `cubic-bezier(0.4, 0, 0.2, 1)` + 透明度 `ease` | 气泡 `280ms`；字宽 `240ms` / 位移 `200ms` / 透明度 `160ms`；逐字 `50ms` 错峰 | `.ut-msg-bubble`: `center` | `data-msg="full" \| "dots"`；输入顺向 `L→D` (`0/50/100/150ms`)，删除逆向 `D→L` (`0/50/100/150ms`) |
| 08 Indicator (`.ut-indicator`) | 胶囊 `scaleX(0.78 <-> 1)` 呼吸 + 内层反向补偿 `scaleX(1.28 <-> 1)` + 左侧落入 / 右侧跃出 | `cubic-bezier(0.4, 0, 0.2, 1)` + 透明度 `ease` | 胶囊与圆点位移 `300ms`；透明度 `240ms` | `.ut-ind-pill` 与 `.ut-ind-dots`: `left center` | `data-ind="2" \| "3"`；左点 `translateY(-18px) -> 0`，右点 `translateY(-16px) scale(0.7) -> 0 / 1` |

### 核心物理 / 曲线公式

- **主缓动曲线（零过冲顺滑变形）**：全套 8 个控件与组切换统一使用标准减速曲线 `cubic-bezier(0.4, 0, 0.2, 1)`，摒弃弹簧过冲，用时间错峰（`delay` 反转）和几何共享制造丝滑感（页面入场与共享按钮底座另用 `cubic-bezier(0.87, 0.05, 0.02, 0.97)`，`600ms–700ms`）。
- **无畸变胶囊宽度变形（Counter-Scale 技巧）**：
  ```css
  /* 0.78 * 1.28 ≈ 0.9984，胶囊水平缩放时不压扁内部正圆点 */
  .ut-ind-pill { transform-origin: left center; transform: scaleX(0.78); }
  .ut-ind-dots { transform-origin: left center; transform: scaleX(1.28); }
  .ut-indicator[data-ind="3"] .ut-ind-pill,
  .ut-indicator[data-ind="3"] .ut-ind-dots { transform: scaleX(1); }
  ```
- **左设备翻转关键帧与计数碎裂关键帧**：
  ```css
  @keyframes ut-dev-swing {
    0% { transform: rotate(0deg); }
    45% { transform: rotate(45deg); }
    75% { transform: rotate(-18deg); }
    100% { transform: rotate(0deg); }
  }
  @keyframes ut-cnt-shatter {
    0% { opacity: 1; transform: scale(1); }
    100% { opacity: 0; transform: translate(3px, -5px) scale(0.4); }
  }
  ```

### 何时复用 / 何时禁用边界

- **何时复用**：
  - 高频工具栏图标切换（菜单 `X ↔ ⋯`、视图布局切换、设备预览切换、加载队列胶囊）需要“单元素连续变形”而非淡入淡出硬切时。
  - 开关/计数等二态或三态控件，希望通过 **反转 `transition-delay`**（如 Toggle 的 `0ms/160ms` 互换、Command 的顺逆时针错峰）做到纯 CSS 零 JS 计时器的精细编排时。
  - 需要纯 GPU 合成（`transform` + `opacity`）实现宽度变化但又要保护内部圆形图标不被拉扁时，直接复用 Indicator 的 `scaleX(s)` + `scaleX(1/s)` 反向补偿。
- **何时禁用**：
  - 需要强物理弹性、橡胶挤压或拖拽惯性的游戏化/拟物交互（本套刻意无过冲，改用弹簧或 `yu1dot-elastic-ui`）。
  - 同一视口内同时触发超过 3–4 个重度变形控件（会破坏视线焦点；demo 即使在 2×2 网格内也强制 `500ms` 错峰触发）。
  - Message 气泡逐字 `width` 过渡涉及布局回流，严禁套用到长段落或高频滚动列表中，仅限短标签（≤6 字符）。
