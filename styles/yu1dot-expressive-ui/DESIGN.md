---
version: 1
name: yu1dot Expressive UI
slug: yu1dot-expressive-ui
kind: motion
mode: light
mood: black and white icons, one pink heart, feelings shown as motion
source: "yui. / ゆいどっと (@yu1dot) X post 2026-11-16, https://x.com/yu1dot/status/2122280864654692580 - '感情表現が豊かなUIが好き。' (I like UI with rich emotional expression), 0:17 video. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#FFFFFF"
  card: "#F3F3F3"
  element: "#111111"
  element-dim: "#9A9A9A"
  element-faint: "#D9D9D9"
  heart-pink: "#F5467D"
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

# Design System: yu1dot Expressive UI

Source: yui. / ゆいどっと (@yu1dot), 2026-11-16. One sentence, one demo: UI with rich emotional expression. The video cycles through groups of four small icons, and each icon shows a feeling by the way it moves: a heart fills with love, a trash can lifts its lid, dots bounce while waiting. The video itself is not redistributed here. The pink (#F5467D) was sampled from the filled heart in the video frames. The Like icon's real code is the author's own いいねアニメーション2 in https://github.com/yui540/css-animations (2026-06-07/tips-2.html, MIT): same heart outline filling pink with small pink hearts floating up; the demo page uses that code. The June original's pink is #FE587A.

## 1. Visual Theme

White field, light grey cards, black icons. The signature "yei." sits at the top in a handwritten script, and a small mascot with "yuidot" sits at the bottom. The only colour in the whole demo is the pink heart; everything else is black, white, and grey. The feeling comes from the motion, not from colour.

## 2. Motion Principles

- Feelings are motions, not colours. Love is a heart filling and small hearts floating up. Waiting is dots bouncing. Deleting is a lid lifting. Each feeling has one motion.
- One small overshoot. Every icon moves with the author's usual spring: squash, spring back, settle. The overshoot is what makes it feel alive instead of mechanical.
- The icon stays in its card. It changes shape, fills, or bounces where it is; it does not fly across the screen.
- Pink is for love only. The heart is the only pink thing. If everything were pink, the heart would mean nothing.

## 3. The 6 Icons

| # | Name (Japanese) | What moves |
|---|---|---|
| 01 | Like (いいね) | a heart outline fills pink, small pink hearts float up around it |
| 02 | Number switch (番号切り替え) | a Z flips into an O, and back, like a counter rolling over |
| 03 | Trash can (ゴミ箱) | the lid lifts and tilts, the can stays put |
| 04 | Loading (読み込み中) | three dots bounce in turn, and a small seesaw tips back and forth |
| 05 | Picture in picture (PIP) | a small rectangle slides out of a large one and back |
| 06 | Expand and shrink (拡大・縮小) | two arrows point out, then point in |

## 4. Colour Palette and Roles

- Background #FFFFFF: the whole field.
- Card #F3F3F3: each icon sits on a light grey rounded card.
- Element #111111: the icons and the labels.
- Dim #9A9A9A: secondary marks.
- Faint #D9D9D9: tracks and inactive areas.
- Heart pink #F5467D: the filled heart and its small floating hearts, sampled from the frames. Nothing else is pink.

## 5. Components

- Like: a heart outline. On press it fills pink and small hearts float up. The float is slow and soft.
- Number switch: a letter that flips into another letter. The flip is a small rotation, not a spin.
- Trash can: a can with a lid. The lid lifts and tilts when something is deleted; the can never moves.
- Loading: three dots that bounce one after another, plus a small seesaw that tips. Waiting looks busy, not stuck.
- Picture in picture: a small rectangle that slides out of the corner of a large one. It slides, it does not pop.
- Expand and shrink: two arrows that point out to expand and in to shrink. The arrows move; the card stays put.

## 6. Never

- Never show a feeling with colour alone. The motion carries the feeling; the pink only marks the heart.
- Never make the overshoot big. One small spring, then settle. A wobble kills the feeling.
- Never add colour outside the heart. Black, white, and grey carry everything else.
- Never copy the video frames as stills and call it the design. The design is the motion; open the original post to see it move.

## 7. Use for

Like buttons, delete actions, loading states, picture-in-picture, and expand controls on web or mobile, wherever an icon should show a feeling instead of just a state. Pick one icon, give it one motion, and keep the pink for love only. Pairs with styles/yu1dot-like-button/DESIGN.md, which is the same heart idea as a full poster, and with styles/yu1dot-ui-transitions/DESIGN.md, which covers the same icons from the morph side.

## Learned

这套教了我什么：情绪不用画出来，爱心涨满、垃圾桶开盖、圆点等得不耐烦，动作本身就是表情。

## Motion Anatomy & Engineering Recipe

以下全部参数直接提取自 [yu1dot-expressive-ui.html](file:///d:/4rchive/Code/design-vault/gallery/demo/yu1dot-expressive-ui.html) 源码（Like 动效移植自原作者 `yui540/css-animations` `2026-06-07/tips-2.html`），未做任何估算补造。

### 实测动作拆解表

| 动效层级 | 核心动效原语 | 曲线 / 关键帧 | 时长与延迟 (ms) | `transform-origin` / 支点 | 状态机与触发机制 |
|---|---|---|---|---|---|
| 爱心实心弹出 (`.sig-exp-fill`) | 双峰过冲缩放弹出（`0 → 1.6 → 1.04 → 1.1 → 1.04`） | `ease-in-out` + `@keyframes prim-popup-b` | `700ms`，`delay: 150ms`，`both` | `transform-box: fill-box; transform-origin: center` | 页面加载 `400ms` 自动添加 `.liked`；`pointerdown` 移除 `.liked` → `void offsetWidth` 重排 → 重新挂载实现瞬时重播 |
| 细描边扩散波 (`.sig-exp-pulse`) | `0.1px` 粉色轮廓从 `1x` 扩至 `1.8x` 并先显后隐 | `cubic-bezier(0.71, 0, 0.23, 0.99)` + `@keyframes sig-exp-scale` | `1000ms`，`delay: 200ms`，`both` | `transform-box: fill-box; transform-origin: center` | 与 `.sig-exp-fill` 同受 `.liked` 驱动，滞后 `50ms` 发射形成冲击波余韵 |
| 5 枚飘浮小心心 — 纵向轨迹 (`.sig-exp-deco`) | 沿 Y 轴上飘 `-200%`，透明度 `0 → 0.2 (30%–70%) → 0` | `cubic-bezier(0.64, 0.08, 1, 0.97)` + `@keyframes prim-fly` | `800ms`，按 CSS 变量 `--d` 错峰（`400/500/750/900/1100ms`），`both` | 容器定位 `top: 15%; left: 15%; 70%×70%` | 外层 `<span>` 专司纵向浮升与淡入淡出 |
| 5 枚飘浮小心心 — 横向散射 (`.sig-exp-deco svg`) | 横向散开 + 轻微下坠偏移 + 倾角旋转 | `cubic-bezier(0, 0.31, 0.18, 0.99)` + `@keyframes prim-move` | `800ms`，共享同枚粒子 `--d`，`both` | SVG 自身中心 | 内层 `<svg>` 专司横向冲量与旋转，与外层不同缓动曲线合成非线性弧线 |
| 共享底座交互 (`.btn` / `.switch` / `.sig-hero`) | 悬停微放偏转 + 按压缩放 + 开关滑动 + 页面入场 | `cubic-bezier(0.87, 0.05, 0.02, 0.97)` | 按钮/开关 `600ms`；`:active` `150ms` (`scale(0.92)`)；入场 `700ms` | 默认中心 | `:hover` `scale(1.04) rotate(-1.5deg)`；开关滑块 `translateX(24px)` |

### 核心物理 / 曲线公式

- **三层错峰 + 双轴分离曲线合成（Like 核心配方）**：
  ```css
  /* 1) 主体过冲弹起：40% 冲到 1.6 倍，80% 二次回弹至 1.1 倍 */
  @keyframes prim-popup-b {
    0%   { transform: scale(0); }
    40%  { transform: scale(1.6); }
    60%  { transform: scale(1.04); }
    80%  { transform: scale(1.1); }
    100% { transform: scale(1.04); }
  }
  /* 2) 外圈描边脉冲：50% 达峰值不透明，全程平滑扩至 1.8 倍 */
  @keyframes sig-exp-scale {
    from, to { opacity: 0; }
    50%      { opacity: 1; }
    from     { transform: translateY(4%) scale(1); }
    to       { transform: translateY(4%) scale(1.8); }
  }
  /* 3) 双轴分离：外层先慢后快上飘，内层极快初速横向散开，合成柔和抛物弧 */
  /* 外层 prim-fly:  cubic-bezier(0.64, 0.08, 1, 0.97)  -> translateY(0 -> -200%), opacity 0 -> 0.2 -> 0 */
  /* 内层 prim-move: cubic-bezier(0, 0.31, 0.18, 0.99) -> translate(var(--x), var(--y)) rotate(var(--r)) */
  ```
- **5 枚飘浮粒子实测参数表（CSS Custom Properties）**：
  - 粒子 #1：`--d: 0.9s; --x: -100%; --y: 60%; --r: -10deg`
  - 粒子 #2：`--d: 0.4s; --x: -150%; --y: 60%; --r: -20deg`
  - 粒子 #3：`--d: 0.75s; --x: 80%; --y: 60%; --r: 10deg`
  - 粒子 #4：`--d: 0.5s; --x: 120%; --y: 60%; --r: 20deg`
  - 粒子 #5：`--d: 1.1s; --x: -10%; --y: 20%; --r: -4deg`
- **demo 内置通用情绪原语库（可直接复用）**：
  - `prim-popup-a`（柔和弹性出现）：`50% scale(1.2, 1.25) -> 75% scale(0.9, 0.95) -> 1`
  - `prim-swing`（减幅摇摆）：`10% -12deg -> 40% 3deg -> 60% -6deg -> 80% 1.5deg -> 0`
  - `prim-bounce`（减幅弹跳）：`10% -6% -> 40% 6% -> 60% -3% -> 80% 3% -> 0`

### 何时复用 / 何时禁用边界

- **何时复用**：
  - 点赞、收藏、关注成功、里程碑打卡等需要“瞬时正向情绪反馈”的单点图标，直接复用 **主体弹出 (`prim-popup-b`) + 描边脉冲 + 外/内层双曲线粒子弧线** 三段结构。
  - 想在纯 CSS 下不用 JS 物理引擎就画出弧线运动轨迹时，复用“外层 `Y` 轴缓入 + 内层 `X/rotate` 强缓出”的双轴分离模式。
- **何时禁用**：
  - 严肃表单提交、删除确认、高频批量列表项（`prim-popup-b` 的 `1.6x` 过冲与 `1.1s` 延迟粒子会造成视觉噪音与误触错觉）。
  - 需要频繁连续点击计数的按钮若不做防抖或独立粒子池，直接用 `offsetWidth` 强制重排会打断上一轮粒子浮升，此时应将粒子节点改为动态创建销毁。
  - 严禁将 `#F5467D` / `#FE587A` 粉色扩散到非情绪主图标以外的普通控件。
