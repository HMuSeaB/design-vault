---
version: 1
name: yu1dot Character Animations
slug: yu1dot-character-animations
kind: motion
mode: light
mood: bright yellow and orange code posters, Twemoji creatures dancing to CSS
source: "yui. / ゆいどっと (@yu1dot), 5 X posts 2026-11-06 to 2026-12-01. Fish: https://x.com/yu1dot/status/2126244407276077408 . Shrimp dance: https://x.com/yu1dot/status/2124729202083864792 . Cycling gag: https://x.com/yu1dot/status/2120333369976488029 . Shrimp rhythm: https://x.com/yu1dot/status/2118512884162646460 . Jellyfish: https://x.com/yu1dot/status/2127726925116588406 . Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#F8E50D"
  card: "#FFFFFF"
  element: "#111111"
  gag-orange: "#F37B49"
  rhythm-grey: "#EBEBEB"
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

# Design System: yu1dot Character Animations

Source: yui. / ゆいどっと (@yu1dot), five posts from 2026-11-06 to 2026-12-01, collected as one entry because they share one recipe: a bright poster background, a code window showing the exact CSS, and a Twemoji creature dancing to it. The videos themselves are not redistributed here. The yellow (#F8E50D) is the midpoint of the two sampled backgrounds, #F7E40C for the fish post and #F9E50A for the shrimp dance; the orange (#F37B49) and the light grey (#EBEBEB) were sampled from the cycling and shrimp rhythm frames. The cycling gag's real code is the author's own 急ブレーキ (sudden brake) in https://github.com/yui540/css-animations (2026-04-17/tips-4.html, MIT): same dark block sliding in from 200% and screeching to a stop; the demo page uses its translate keyframe and easing, keeping the November post's own tip-over rotation (-140deg to -10deg) since the April original tilts only -14deg to -18deg.

Note on what could be verified: these loops are fast, 0.6s to 1.3s, so the 1fps frames look nearly identical. The motion below is taken from the code visible in the frames, not from comparing frame phases. The jellyfish post is listed only as described in the collection catalogue, because its media could not be re-fetched; no detail is invented for it.

## 1. Visual Theme

A bright yellow or orange field, a white code window in the centre with a macOS-style traffic-light header, and Twemoji creatures around it: fish, shrimp, headphones, a black block, a chibi girl. The code window is part of the poster, not documentation after the fact. Each post is titled like a file: 魚ピチピチ.css, 海老ダンス.css, and the same pattern for the others.

## 2. Motion Principles

- One recipe, many characters. The same jump and rotate keyframes drive a shrimp in one post and a pair of headphones in another. Change the character, keep the dance.
- Squash and stretch, always. Every creature squashes when it lands and stretches when it jumps. The squash is the cuteness.
- The code is the design. The keyframes are printed on the poster itself, so the animation can be copied from the image. The sections below quote them as read from the frames.
- Short loops, fast beat. The loops run 0.6s to 1.3s, so the creature never stops moving. A slow creature is not cute, it is stuck.

## 3. The 5 Posts

### 01. Fish flopping, 2026-11-27

https://x.com/yu1dot/status/2126244407276077408 - "🐟 魚ピチピチ.css 🐡", 0:15 video. Yellow background, sampled #F7E40C. A blue fish, a brown pufferfish, a yellow striped fish, and a white dead fish with an X eye flop around the code window. Emoji credit on screen: Twemoji.

```css
.fish {
  transform-origin: bottom;
  animation: flopping 0.6s ease-in-out 0s both;
}
@keyframes flopping {
  from, to { transform: translateY(0) rotate(0deg); }
  40% { transform: translateY(-25) rotate(0deg) scale(0.98, 1.00); }
  60% { transform: translateY(0) rotate(0deg) scale(1.1, 0.95); }
  80% { transform: translateY(-15) rotate(-40deg) scale(0.98, 1.00); }
}
```

The flop is a hop, a squash, and a tip to one side, all in 0.6s. The transform-origin is the bottom, so the fish pivots on its belly like a fish out of water.

### 02. Shrimp dance, 2026-11-23

https://x.com/yu1dot/status/2124729202083864792 - "🦐 海老ダンス.css 🍤", 0:15 video. Yellow background, sampled #F9E50A. A red shrimp and an orange shrimp dance around the code window. Emoji credit on screen: Twemoji / CC BY 4.0.

```css
.wrapper, .inner { transform-origin: bottom center; }
.wrapper { animation: rotate 1.3s ease-in-out 0.1s both; }
.inner {
  animation: jump 0.7s ease-in-out 0s both,
             jump 0.7s ease-in-out 0.8s forwards;
}
@keyframes jump {
  0%, 20% { translate: 0 0; }
  50% { translate: 0 -30%; }
  80%, 100% { translate: 0 0; }
  0% { scale: 1 1; }
  20% { scale: 1.08 0.9; }
  50% { scale: 1 1.1; }
  80% { scale: 1.08 0.9; }
  100% { scale: 1 1; }
}
@keyframes rotate {
  from, to { rotate: 10deg; }
  45%, 55% { rotate: -100deg; }
}
```

Two nested elements, two jobs: the outer wrapper rotates the shrimp through a full turn, the inner element jumps and squashes. The rotate swings the shrimp upside down at the middle of the loop, which is the dance.

### 03. Cycling gag, 2026-11-11

https://x.com/yu1dot/status/2120333369976488029 - "ギャグっぽいテイストにピッタリなCSSアニメーション🚴‍♀️" (a CSS animation just right for a gag taste), 0:09 video. Orange background, sampled #F37B49, with a dark code window. A plain black rounded rectangle slides in, tips over, and screeches to a stop under the label キキーッ, while the chibi girl mascot peeks from the corner.

The readable part of the code, as shown on screen: the target pivots on its left bottom corner and stacks three animations, a translate of 0.8s with a cubic-bezier ease, a first rotation of 0.7s ease-in-out, and a second rotation of 0.7s ease-in-out starting 1s in. The translate runs from 200% 0 to 0 0, and the first rotation runs from -140deg to -10deg. The stops of the second rotation were not clearly readable at this resolution and are not quoted here.

Note: no cyclist is visible in the frames; the cycling reference is in the tweet text and emoji. The joke is the motion itself: a block that slides in too fast, over-rotates, and stops with a screech.

### 04. Shrimp rhythm, 2026-11-06

https://x.com/yu1dot/status/2118512884162646460 - "ノリノリになりたい時にピッタリなCSSアニメーション🦐" (a CSS animation just right for when you want to get into the groove), 0:10 video. Light grey background, sampled #EBEBEB. The animated object is a black headphones icon, with the small mascot at the bottom and a "yuidot" label at the top.

The code is the same jump and rotate recipe as the shrimp dance above: wrapper rotate 1.3s ease-in-out 0.1s both, inner jump 0.7s, same jump and rotate keyframes. Only the target changed, from a shrimp to headphones. That is the lesson of this pair: one dance recipe, any character.

### 05. Jellyfish floating, 2026-12-01

https://x.com/yu1dot/status/2127726925116588406 - jellyfish floating CSS animation, 0:15 video. Listed here only as described in styles/yu1dot-collection/DESIGN.md. Its media could not be re-fetched, so no colour, shape, or code detail is claimed for it.

## 4. Colour Palette and Roles

- Background #F8E50D: the bright yellow field of the fish and shrimp posts, midpoint of the two sampled values.
- Card #FFFFFF: the code window in the centre.
- Element #111111: code text and the black block in the cycling gag.
- Gag orange #F37B49: the cycling post background, sampled.
- Rhythm grey #EBEBEB: the shrimp rhythm post background, sampled.
- Creature colours come from Twemoji: blue fish, red shrimp, orange shrimp, black headphones. They are the characters, not the palette.

## 5. Components

- Code poster: a bright field, a white code window, and creatures around it. The window shows the animation that the creatures are performing.
- Creature: one Twemoji character, or a plain black shape, as the animated element. It jumps, squashes, and rotates in place.
- Wrapper and inner: two nested elements with two jobs, one rotating and one jumping, so the motion stays clean.
- Mascot: the chibi girl or the small mascot peeking from a corner, reacting to the gag.

## 6. Never

- Never animate a creature with one flat transform. Split the jobs: an outer wrapper for rotation, an inner element for the jump and squash.
- Never slow the loop down. These dances run under 1.5s; slower is not calmer, it is dead.
- Never hide the code. The keyframes are part of the poster; print them where they can be copied.
- Never invent detail for a post whose media could not be checked. The jellyfish entry stays at one line until its video is seen.
- Never copy the video frames as stills and call it the design. The design is the motion and the code; open the original posts to see them move.

## 7. Use for

Loading states, empty states, stickers, and reaction animations on web or mobile, wherever a small creature dancing is better than a spinner. Pick one recipe from section 3, swap in your own character, and keep the loop under 1.5s. Pairs with styles/yu1dot-character-ui/DESIGN.md, which puts the same kind of character inside real controls, and with styles/yu1dot-keyframes/DESIGN.md for choosing the stops.

## Learned

这套教了我什么：把代码窗口本身当海报，生物跟着代码跳，教程感就没了，只剩玩具。

## Motion Anatomy & Engineering Recipe

以下全部参数直接提取自 [yu1dot-character-animations.html](file:///d:/4rchive/Code/design-vault/gallery/demo/yu1dot-character-animations.html) 源码，未做任何估算补造。

### 实测动作拆解表

| 角色 / 海报 | 核心动效原语 | 曲线 / 关键帧 | 时长与延迟 (ms) | `transform-origin` / 支点 | 状态机与触发机制 |
|---|---|---|---|---|---|
| 卡片入场 (`.sig-poster-card`) | 纵向淡入 `translateY(12px) -> 0` | `cubic-bezier(0.97, 0.01, 0, 0.97)` + `@keyframes sig-cell-in` | `700ms`，3 列模余错峰 `0 / 200 / 400ms` (`both`) | 默认居中 | 视口可见触发；非首屏 `[data-io]` 卡片离屏时由 `IntersectionObserver` 暂停无限循环节省 GPU |
| 01 鱼扑腾 (`.sig-fish`, `魚ピチピチ.css`) | 单层 3 拍：起跳 → 落地压扁 → 二次小跳歪头 `-40deg` | `ease-in-out` + `@keyframes sig-flop` | `600ms`，`0ms` 延迟，`infinite` | `bottom`（腹部着地支点） | 无限循环；点击海报卡片强制单次重播（`animationIterationCount = '1'`），`2600ms` 后恢复循环 |
| 02 虾舞 / 04 耳机 (`.sig-dance` + `span`, `海老ダンス.css` / `ヘッドフォン.css`) | **双层异步复节奏**：外层大幅摆旋（`10deg ↔ -100deg`）+ 内层独立蓄力跳跃挤压 | `ease-in-out` + `@keyframes sig-rotate`（外）+ `@keyframes prim-jump`（内） | 外层 `1300ms`（`delay: 100ms`）；内层 `700ms`（`delay: 0ms`），均 `infinite` | 外层 `bottom center` | `1.3s` 与 `0.7s` 互质错拍，每轮姿态自然错位不显机械；04 仅替换元素为 `🎧` 复用全部 CSS |
| 03 急刹车 (`.sig-gag`, `急ブレーキ.css`) | 右侧 `200%` 冲入 → 急刹前倾翻倒 `-140deg` → 3 拍微幅减振停在 `-10deg` | `cubic-bezier(0, 0.7, 0.6, 1)` + `@keyframes sig-gag-in` | `2400ms`，`infinite` | `left bottom`（前轮/左下角急刹支点） | 移植自 `yui540/css-animations` `2026-04-17/tips-4.html` 减速曲线，保留 11 月帖 `-140deg -> -10deg` 翻倒角 |
| 05 水母漂浮 (`.sig-jelly`, `クラゲ.css`) | 垂直缓浮 `translateY(0 <-> -10px)`（原帖媒体未找回，demo 占位实现） | `cubic-bezier(0.64, 0.08, 1, 0.97)` + `@keyframes sig-float` | `2000ms`，`infinite` | 默认居中 | 占位实现，点击与调速逻辑同其他海报 |
| 调速控制台 (`.sig-params`) | Web Animations API 动态变速（不断帧） | `Animation.playbackRate` | 范围 `0.5×–2.0×`，步长 `0.1×` | 作用域 `#sig-poster-*` 子树 | `input` 事件遍历 `t.getAnimations({ subtree: true })` 实时改写 `playbackRate`，并在单次重播时保留 `card.__speed` |

### 核心物理 / 曲线公式

- **单层 3 拍挤压扑腾（`0.6s`）**：
  ```css
  .sig-fish { transform-origin: bottom; animation: sig-flop 0.6s ease-in-out 0s infinite; }
  @keyframes sig-flop {
    from, to { transform: translateY(0)     rotate(0deg); }
    40%      { transform: translateY(-25px) rotate(0deg)   scale(0.98, 1.00); }
    60%      { transform: translateY(0)     rotate(0deg)   scale(1.1,  0.95); } /* 落地压扁 */
    80%      { transform: translateY(-15px) rotate(-40deg) scale(0.98, 1.00); } /* 二次歪头 */
  }
  ```
- **双层职责分离 + 独立变换属性（`translate` / `scale` / `rotate`）**：
  ```css
  /* 外层只管旋转（1.3s），内层只管蓄力跳与挤压（0.7s），互不污染矩阵 */
  .sig-dance { transform-origin: bottom center; animation: sig-rotate 1.3s ease-in-out 0.1s infinite; }
  .sig-dance span { display: inline-block; animation: prim-jump 0.7s ease-in-out 0s infinite; }
  @keyframes sig-rotate { from, to { rotate: 10deg; } 45%, 55% { rotate: -100deg; } }
  @keyframes prim-jump {
    0%   { translate: 0 0;    scale: 1    1; }
    20%  { translate: 0 0;    scale: 1.08 0.9; }  /* 起跳前预备下蹲 */
    50%  { translate: 0 -30%; scale: 1    1.1; }  /* 腾空拉长 */
    80%  { translate: 0 0;    scale: 1.08 0.9; }  /* 落地缓冲压扁 */
    100% { translate: 0 0;    scale: 1    1; }
  }
  ```
- **强缓出急刹翻倒（左下支点 + 减振尾声）**：
  ```css
  .sig-gag { transform-origin: left bottom; animation: sig-gag-in 2.4s cubic-bezier(0, 0.7, 0.6, 1) infinite; }
  @keyframes sig-gag-in {
    0%        { translate: 200% 0; rotate: 0deg; }
    42%       { translate: 0 0;    rotate: -140deg; }
    58%       { translate: 0 0;    rotate: -12deg; }
    66%       { translate: 0 0;    rotate: -11deg; }
    71%, 100% { translate: 0 0;    rotate: -10deg; }
  }
  ```

### 何时复用 / 何时禁用边界

- **何时复用**：
  - 空状态插画、加载等待吉祥物、成就贴纸、情绪化 Toast 图标，直接套用“外层 `rotate` (`1.3s`) + 内层 `jump/squash` (`0.7s`)”双层架构，换掉内部 Emoji/SVG 即可零成本复用整套律动。
  - 制作急刹、撞停、弹入类喜剧强调动效时，直接复用 `transform-origin: left bottom` + `cubic-bezier(0, 0.7, 0.6, 1)` + 尾段 3 帧小角度减振配方。
  - 需要给用户提供动效变速预览或暗背景降速时，复用 WAAPI `el.getAnimations({ subtree: true }).forEach(a => a.playbackRate = v)`，比动态改 `animationDuration` 更顺滑且不跳帧。
- **何时禁用**：
  - 严禁把超过 `1.5s` 的慢速循环套在“活泼生物”上（慢速会让可爱角色显得卡顿死板；仅 `sig-gag-in` 因包含停顿留白为 `2.4s`）。
  - 严禁在单层元素里把旋转和跳跃挤压塞进同一个 `transform` 关键帧（周期不同步时极易产生支点漂移和矩阵畸变）。
  - 严禁在长页面同时放大量无限循环生物而不接 `IntersectionObserver` 离屏暂停与 `prefers-reduced-motion: reduce` 降级。
