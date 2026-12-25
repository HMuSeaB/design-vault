---
version: 1
name: yu1dot Keyframes
slug: yu1dot-keyframes
kind: technique
mode: light
mood: light grey, four code windows, keyframe timing as a design choice
source: "yui. / ゆいどっと (@yu1dot) X post 2026-11-01, https://x.com/yu1dot/status/2116748096491458908 - '好きなCSSアニメーションのキー打ち' (keyframe timings I like for CSS animation), image. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#EEEEEE"
  card: "#FAFAFA"
  element: "#111111"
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

# Design System: yu1dot Keyframes

Source: yui. / ゆいどっと (@yu1dot), 2026-11-01. Not a motion demo: a single image of four code windows, each showing a different @keyframes layout, with the author's mascot at the bottom saying, in a speech bubble, "CSSアニメーションで自分が好きなキー打ち" (keyframe timings I like for CSS animation). The point is that where the stops sit changes how the animation feels, and the author has favourites. The image itself is not redistributed here. The background (#EEEEEE) and the card (#FAFAFA) were sampled from the image; the syntax colours are described by colour name only, not measured.

## 1. Visual Theme

A light grey field with four white code windows in a 2 by 2 grid. Each window has a macOS-style traffic-light header: red, yellow, and green dots. The code is syntax-coloured: @keyframes in blue, the animation name in pink-red, from and to in red, percentages in gold. The mascot sits at the bottom with its speech bubble. The whole image is a reference card, meant to be looked at while writing CSS.

## 2. The Four Keyframe Layouts

Each window shows the same skeleton, @keyframes anime, with different stops. The bodies are empty; the timing is the content.

| # | Stops, as shown | What the layout means |
|---|---|---|
| 01 | from, 30%, 70%, to | two middle stops, close to the ends: a quick move, a long hold, a quick settle |
| 02 | from, 60%, to | one late middle stop: most of the change happens early, then a slow finish |
| 03 | from, to, 50%, 75% | the endpoints listed first, then two late stops: the shape is set first, the timing tuned after |
| 04 | from, 50%, 75%, to | two middle stops, evenly spread in the second half: a stepped, deliberate feel |

## 3. Technique Principles

- Timing is a design choice, not a default. Two keyframes, from and to, give one smooth move. Adding a stop changes the feel: a stop at 30% makes the start snappy, a stop at 75% makes the end linger.
- Fewer stops, clearer feel. The author's favourites use two or three stops, not ten. Each stop earns its place by changing the rhythm.
- Order on the page does not matter, the percentages do. Window 03 lists from and to first and the middle stops after; the animation reads the percentages, not the line order.
- Write the timing where you can see it. The image is four windows side by side so the layouts can be compared at a glance. Keep keyframe choices visible like this when tuning an animation.

## 4. Colour Palette and Roles

- Background #EEEEEE: the whole field, light grey.
- Card #FAFAFA: the four code windows.
- Element #111111: code text and the mascot outlines.
- Syntax colours, by name only: blue for @keyframes, pink-red for the animation name, red for from and to, gold for the percentages. The traffic-light dots are red, yellow, and green.
- No other colour. The grey field keeps the four windows quiet so the timing can be compared.

## 5. Components

- Code window: a white rounded card with three traffic-light dots at the top left and a few lines of code. The window is the unit; one layout per window.
- Stop list: the from, percentage, and to lines inside a window. Read top to bottom, the list is the rhythm.
- Mascot note: a small character with a speech bubble at the bottom, carrying the one-sentence point of the image. The bubble is the caption.

## 6. Never

- Never add stops you cannot feel. If removing a stop changes nothing, it does not belong.
- Never hide keyframe timing inside a long file. Pull the layout out where it can be compared, the way these four windows do.
- Never use a dozen stops where two will do. The author's favourites are short.
- Never copy the image as a still and call it the design. The design is the timing choice; open the original post to see the four layouts.

## 7. Use for

Tuning any CSS animation in this vault: when a motion feels wrong, check the keyframe layout before changing the easing. Start with from and to, add one stop at 50% or 60% or 75%, and feel the difference. Use alongside styles/yu1dot-elastic-ui/DESIGN.md, styles/yu1dot-like-button/DESIGN.md, and styles/yu1dot-character-animations/DESIGN.md, which all quote their keyframes on screen; this entry is the reference for choosing the stops.

## Learned

这套教了我什么：关键帧的落点位置就是设计，0%、50%、100% 放在哪，感觉就落在哪。

## Motion Anatomy & Engineering Recipe

以下全部参数直接提取自 [yu1dot-keyframes.html](file:///d:/4rchive/Code/design-vault/gallery/demo/yu1dot-keyframes.html) 源码，未做任何估算补造。

### 实测动作拆解表

| 轨道 / 布局 | 原帖设计落点 | Demo 实测关键帧（映射到 `0%–84%` 有效窗） | 空间位移占比（总程 `100cqi - 36px`） | 视觉标尺刻度 | 体感节奏 |
|---|---|---|---|---|---|
| 01 (`sig-kf1`) | `from, 30%, 70%, to` | `0%` → `25%` → `59%` → `84%` | `0` → `0.62` → `0.62`（驻留）→ `1.0` | `62%` | 先快进、中间长停（溜め）、再快速收尾 |
| 02 (`sig-kf2`) | `from, 60%, to` | `0%` → `50%` → `84%` | `0` → `0.86` → `1.0` | `86%` | 前半程走完 86% 路程，后半程缓慢余韵收口 |
| 03 (`sig-kf3`) | `from, to, 50%, 75%` | `0%` → `42%` → `63%` → `84%` | `0` → `0.42` → `0.78` → `1.0` | `42%`, `78%` | 先定头尾再调后半段双停点（验证 CSS 按百分比而非行序执行） |
| 04 (`sig-kf4`) | `from, 50%, 75%, to` | `0%` → `42%` → `63%` → `84%` | `0` → `0.45` → `0.72` → `1.0` | `45%`, `72%` | 后半段均匀分拍（`+0.45 / +0.27 / +0.28`），明确的分步顿挫感 |

### 核心物理 / 曲线公式

- **基础缓动与周期**：4 条轨道共享完全相同的时长与缓动（默认 `2.4s ease-in-out infinite`，滑块可在 `0.6s–4.8s` 以 `0.2s` 步长实时改写 `animationDuration`），以控制变量法凸显“落点百分比即节奏设计”。
- **容器查询无 JS 响应式行程**：轨道容器声明 `container-type: inline-size`（`.sig-track`），圆球仅操作 `transform` 与 `opacity`（`will-change: transform, opacity`），行程表达式为 `calc((100cqi - 36px) * ratio)`，缩放窗口无需 JS 重新算像素。
- **循环无缝复位尾段（`84%–100%` 隐身回程配方）**：
  ```css
  /* 有效运动压缩在 0%–84%（原帖百分比 × 0.84），后 16% 专用于终点停顿与隐身瞬移回起点，避免循环生硬倒弹 */
  @keyframes sig-kf1 {
    0%       { transform: translateX(0); opacity: 1; }
    25%      { transform: translateX(calc((100cqi - 36px) * 0.62)); opacity: 1; }
    59%      { transform: translateX(calc((100cqi - 36px) * 0.62)); opacity: 1; }
    84%, 92% { transform: translateX(calc(100cqi - 36px)); opacity: 1; }
    96%      { transform: translateX(calc(100cqi - 36px)); opacity: 0; }
    97%      { transform: translateX(0); opacity: 0; }
    100%     { transform: translateX(0); opacity: 1; }
  }
  ```
- **播放与单轨重播状态机**：
  - `.kf-live` 启动无限循环；`.kf-paused` 通过 `animation-play-state: paused !important` 冻结当前帧。
  - 播放中点击单轨：置 `animation: none` → `void offsetWidth` → 恢复，立即单独重播该轨；暂停中点击单轨：挂载 `.kf-once`（`2.4s ease-in-out 1 both`），在 `animationend` 时移除。
  - `Replay all` 清空全部状态类并强制重排，确保 4 轨严格同相起跑。

### 何时复用 / 何时禁用边界

- **何时复用**：
  - 当单一 `cubic-bezier(...)` 调不出“先冲刺再停顿”（如强调停帧、分段进度、标题滑入驻留）时，直接套用 `01 (30%/70%)` 的平台停顿或 `02 (60%)` 的长尾收口结构，比手搓高阶弹簧更易控。
  - 编写循环教学演示、骨架屏扫光或单向滑入循环动画时，直接复用 `84%–92% 停顿 / 96% 隐身 / 97% 复位 / 100% 现身` 尾段防回弹模板。
  - 响应式组件内需要按父容器宽度做百分比位移时，优先用 `container-type: inline-size` + `100cqi` 替代 `left` 或 JS 读取 `offsetWidth`。
- **何时禁用**：
  - 禁止在单次用户交互反馈（如按钮点击、下拉开关）里直接复制带 `84%–100%` 隐身回程的循环关键帧（交互态应停留在 `to` 状态而非消失回零）。
  - 禁止超过 4–5 个无意义中间停点堆砌；若删掉某个百分比停点肉眼感受不到节奏变化，就必须删掉。
