---
version: 1
name: yu1dot Like Button
slug: yu1dot-like-button
kind: motion
mode: light
mood: bright yellow, six thumbs-up buttons, code poster
source: "yui. / ゆいどっと (@yu1dot) X post 2026-12-05, https://x.com/yu1dot/status/2129038090744504806 - 'いいね👍.css', 0:21 video. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#FEDC01"
  card: "#FFFFFF"
  element: "#111111"
  like-red: "#DC2D44"
  like-green: "#77D961"
  like-orange: "#FD7929"
  like-blue: "#7275F9"
  like-gold: "#FEC429"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 13px, fontWeight: 400, lineHeight: 1.3 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 20px, fontWeight: 700, lineHeight: 1.2 }
spacing:
  grid-gap: 16px
  card-padding: 24px
rounded:
  card: 24px
  button: 9999px
  pill: 9999px
---

# Design System: yu1dot Like Button

Source: yui. / ゆいどっと (@yu1dot), 2026-12-05. A like button demo where the code is the poster: a code window in the middle shows the exact CSS, and thumbs-up buttons in coloured circles wobble around it. The video itself is not redistributed here. All six thumb colours were measured from the video frames with PIL (stable ±2 across 5 frames): field #FEDC01, red #DC2D44, orange #FD7929, green #77D961, blue #7275F9, gold #FEC429 (two gold thumbs, top-centre and bottom-centre).

## 1. Visual Theme

A bright yellow field, a white code window in the centre, and round thumbs-up buttons in red, orange, green, and blue circles floating around it. A small chibi girl mascot on the right says いいね! (Like!). A red pill at the top reads いいね👍.css. The whole thing is a poster for one small interaction, not a full page.

## 2. Motion Principles

- Small wobble, never a big bounce. The thumb swings a few degrees around its bottom-left corner and bobs a few percent up and down, then settles. The motion is continuous and gentle, like a hand waving.
- Two animations, one element. The swing rotates the thumb; the bounce moves the whole hand up and down. They run together at different speeds, which is what makes it feel alive instead of mechanical.
- The code is the design. The keyframes shown on screen are the whole spec, copied below as read from the frame:

```css
.thumbs-up {
  transform-origin: left bottom;
  animation: swing 1s ease-in-out 0.1s both;
}
.hand {
  animation: bounce 1s ease-in-out 0s both;
}
@keyframes swing {
  from, to { transform: rotate(0deg); }
  10% { transform: rotate(-12deg); }
  40% { transform: rotate(3deg); }
  60% { transform: rotate(-6deg); }
  80% { transform: rotate(1.5deg); }
}
@keyframes bounce {
  from, to { transform: translateY(0); }
  10% { transform: translateY(-6%); }
  40% { transform: translateY(6%); }
  60% { transform: translateY(-3%); }
  80% { transform: translateY(3%); }
}
```

Note: the 1fps frames of the video look nearly identical, because the wobble is small and fast. The motion above is taken from the code visible in the frames, not from comparing frame phases.

## 3. Colour Palette and Roles

- Background #FFDF01: the whole field, bright yellow.
- Card #FFFFFF: the code window in the centre.
- Element #111111: code text and the mascot outlines.
- Like red #EC294B: one thumbs-up circle, the いいね.css pill.
- Like green #72E262: one thumbs-up circle.
- Orange and blue: the other two thumbs-up circles, colour only, no hex measured.

## 4. Components

- Like button: a white thumbs-up glyph inside a solid coloured circle. On press it squashes, on release it swings and bounces once, then rests.
- Code window: a white rounded card with a macOS-style traffic-light header, showing the CSS that drives the button. The window is part of the design, not documentation after the fact.
- Mascot reaction: a small chibi face that says いいね! when the button is liked. The character reacts; the button itself stays simple.

## 5. Never

- Never make the wobble big. A few degrees of rotation and a few percent of travel is enough; more reads as shaking.
- Never use a hard jump between states. The thumb swings and bounces, it does not snap.
- Never add colour outside the buttons and the pill. The yellow field and the white window carry everything else.
- Never copy the video frames as stills and call it the design. The design is the motion and the code; open the original post to see it move.

## 6. Use for

Like, favourite, and reaction buttons on web or mobile, wherever a tap should feel cheerful instead of flat. Copy the swing and bounce keyframes above onto one button only, on a bright yellow field if the page can take it, or on white with the coloured circles kept. Pairs with styles/yu1dot-elastic-ui/DESIGN.md: same toy-like world, same one-overshoot spring.

## Learned

这套教了我什么：点赞的爽感不在按下去，在按完之后——六个拇指先摇摆，五颗心再飞出来，欢呼还要再响第二遍。

## Motion Anatomy & Engineering Recipe

以下参数均直接提取自 [yu1dot-like-button.html](file:///d:/4rchive/Code/design-vault/gallery/demo/yu1dot-like-button.html) 实测源码。

### 实测动作拆解表

| 元素 / 动作 | 驱动机制 | 核心原语 / 关键帧 | 时长 & 延迟 | 曲线 | 支点 & 状态机触发 |
|---|---|---|---|---|---|
| 6 枚拇指入场 `.sig-thumb` | CSS `@keyframes` | `prim-fadein` (`opacity: 0→1`) + `prim-scale0-1` (`scale(0→1)`) | `700ms`；6 枚依次错峰 `0.4s / 0.55s / 0.7s / 0.85s / 1s / 1.15s`（步进 `150ms`） | `cubic-bezier(0.97, 0.01, 0, 0.97) backwards` | `transform-origin: left bottom`；页面加载后自动播放，第 `800ms` 首枚红拇指自动触发一次 `playAt` |
| 按压挤压 `.sig-thumb:active` | CSS `transition` | `scale(0.85, 0.9)`（常规态回归过渡 `600ms`） | 按下 `150ms`；抬起回归 `600ms` | 回归 `cubic-bezier(0.87, 0.05, 0.02, 0.97)` | `transform-origin: left bottom`；`:active` 伪类即时反馈 |
| 外层垂直弹跳 `.sig-thumb.play` | CSS `@keyframes` | `prim-bounce`：`0%/100%` `0` → `10%` `-6%` → `40%` `+6%` → `60%` `-3%` → `80%` `+3%`（`translateY`） | `1000ms`，延迟 `0s` | `ease-in-out backwards` | 元素自身；`pointerdown` 移除→强制回流 `offsetWidth`→重加 `.play`，同时附加持久描边 `.sig-liked` |
| 内层手势摇摆 `.sig-thumb.play svg` | CSS `@keyframes` | `prim-swing`：`0%/100%` `0°` → `10%` `-12°` → `40%` `+3°` → `60%` `-6°` → `80%` `+1.5°`（`rotate`） | `1000ms`，延迟 `100ms`（与外层 `bounce` 错开半拍） | `ease-in-out backwards` | 继承或默认手腕支点（代码窗规范要求 `transform-origin: left bottom`）；随 `.play` 同步重触发 |
| 5 颗爱心粒子 `.sig-like-heart` | CSS 双层独立 `@keyframes` | 外层 `prim-fly`：`opacity: 0 → 0.2 (30–70%) → 0`，`translateY(0 → -200%)`；内层 `svg` `prim-move`：`translate(var(--x), var(--y)) rotate(var(--r))` | `800ms`；5 颗错峰 `--d`: `0.4s / 0.5s / 0.75s / 0.9s / 1.1s` | 外层 `cubic-bezier(0.64, 0.08, 1, 0.97)`；内层 `cubic-bezier(0, 0.31, 0.18, 0.99)` | `playAt(btn)` 动态定位到点击按钮中心 `(cx-9, cy-9)`，重加 `.sig-poster.liked` 触发 |
| 欢呼文字 `.sig-cheer` | CSS `transition` + JS 定时器 | `opacity: 0→1` + `translateX(-50%) scale(0.8 → 1)` | `transform 600ms`、`opacity 200ms`；二次弹跳节拍：`0ms` ON → `500ms` OFF → `600ms` ON → `1600ms` OFF | `cubic-bezier(0.87, 0.05, 0.02, 0.97)` | 底部居中；每次 `pointerdown` 清空旧定时器并重播两段欢呼 |

### 核心物理 / 曲线公式

- **双动画相位错拍（无物理引擎）**：
  - 将“上下起伏”（外层 `prim-bounce`，`delay: 0s`，振幅逐波减半 `±6% → ±3% → 0`）与“腕部摆动”（内层 `prim-swing`，`delay: 0.1s`，转角逐波衰减 `-12° → +3° → -6° → +1.5° → 0°`）拆到父子两层节点，用 `100ms` 延迟制造二次跟随的自然阻尼感。
- **粒子双轴曲线解耦（抛物线合成）**：
  - 竖向升空用先慢后急的 `cubic-bezier(0.64, 0.08, 1, 0.97)`，水平散射与旋转用急出缓停的 `cubic-bezier(0, 0.31, 0.18, 0.99)`，叠加 5 组预设向量：
    - `(-150%, 60%, -20°, 0.4s)`、`(+120%, 60%, +20°, 0.5s)`、`(+80%, 60%, +10°, 0.75s)`、`(-100%, 60%, -10°, 0.9s)`、`(-10%, 20%, -4°, 1.1s)`。
- **零重排重播技巧**：重复点击时执行 `el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);` 立即重置 CSS 动画状态机。

### 何时复用 / 何时禁用边界

- **推荐复用**：社交点赞、收藏、打卡鼓励、轻量情感化反馈按钮，或把 CSS 源码本身作为海报视觉主角的创意落地页。只需复制 `prim-swing` + `prim-bounce` 即可零 JS 依赖实现核心微交互。
- **严禁使用**：
  - **高密度信息流每条卡片同时自动循环播放**（摇摆与粒子仅应在用户主动 `pointerdown` 后触发一次，避免视觉噪声）。
  - **需要精准表单提交/破坏性确认的按钮**（如删除、支付），大幅度摇摆与二次欢呼会削弱操作确定性。
  - **把摇摆角度或位移放大数倍**：原规范限定 `-12°` / `±6%` 的克制幅度，超过即沦为“抖动报错”观感。
