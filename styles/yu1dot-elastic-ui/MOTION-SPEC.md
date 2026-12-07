# yu1dot Elastic UI 生产级动效规约（一页速查）

> 基于 [DESIGN.md](./DESIGN.md)、[视频逐帧细节](../../yu1dot-视频逐帧细节/yu1dot-视频逐帧细节/yu1dot-elastic-ui-视频逐帧细节.md) 与 [交互演示源码](../../scripts/signatures/yu1dot-elastic-ui.html) 提炼。专门解决“演示能看、业务不能直接抄”的落地断层。

---

## 一、3 条硬原则

1. **缓动不超调，超调写分段关键帧**：所有常规过渡使用只进不退的 `cubic-bezier(.22, 1, .36, 1)`；弹性过冲只写在多段 `@keyframes` 落点里，最多 **1 次过冲（或下冲）后直接停稳**，绝不二次回弹。
2. **体积守恒取决于控件形态**：面积维持在 `±2%` 以内的横向压扁仅适用于无文字或近方形的独立玩具/图标钮；带边框、含长文本或位于紧凑网格里的业务按钮禁止横向拉伸，保持克制等比微按压或仅动内部 `<svg>`。
3. **生产环境只动合成层，降级权重须大于等于启用规则**：只动画 `transform` 和 `opacity`，禁止在关键帧中修改 `width`、`height` 或 `border-radius`；启用类建议使用 `:where(...)` 降低权重，并在 `@media (prefers-reduced-motion: reduce)` 中显式镜像所有选择器，确保系统减弱动态效果时 100% 关闭。

---

## 二、8 组件实测参数与实现依赖速查表

| # | 组件 | 视频/Demo 实测节奏与关键帧 | `transform-origin` | 实现前提 | 生产业务控件降级映射 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | **Download / Upload** | 整轮 `717ms`（峰值 `567–617ms`、过冲 `~250ms`） | 内部图标各自中心 | 依赖 SVG 路径形变 + JS；**白框按钮本体 100% 刚性不动** | 通用带图标按钮：外框保持静止，仅对内部 `<svg>` 做小幅垂直压弹 |
| **02** | **Analog Stick** | 环游 `3167ms`；球心 `±50px` 保持正圆，灰底座拉伸 `+46~56px` | 底座中心 | 强依赖 Pointer Events + SVG/Canvas | 无拖拽井的控制台面板**不套用** |
| **03** | **Indicator** | 切换 `883–983ms`；4 项滑窗（`E/A/B/C` 显 3）；到达侧面积 `+75%`，下陷后过冲 `+9%` | 中心 | 强依赖 SVG Gooey Filter + JS | 常规分页器/步骤条不强套液态桥 |
| **04** | **Buttons (`-` / `+`)** | 减号连续横向压扁（`214×294 → 250×226px`）；加号单帧翻转宽度（`184 ↔ 290px`, `≤17ms`） | 中心 | 独立无字黑钮 + 立体厚底；按压为横向变宽变矮 | 独立窄药丸用极微压扁 `scale(1.02, 0.98)`（面积 `0.9996`）；常规/宽文本 `.btn` 改为等比 `scale(0.985)` |
| **05** | **Signal Buttons** | 整轮 `1100–1470ms`（黄 `1233` / 红 `1417` / 绿 `1467ms`）；`140px` 正圆膨大为 Squircle（黄 `200×198` / 红 `184×204` / 绿 `136×204`）再下冲 `134/140 = 0.957`；Demo 落点 `0% / 20% / 64% / 84% / 91% / 100%` | 中心 | Demo 为 `54px` 大圆按钮，改写 `width/height/border-radius` | `≤10px` 状态点**禁止**动画 `border-radius`，改用纯 `transform: scale()` 单次下冲脉动（~`420ms`），且排除轮询重建节点 |
| **06** | **Tabs** | 关左滑补位 `300–417ms`（`cubic-bezier(.22, 1, .36, 1)`）；新增弹出 `220ms`（`0 → 1.09 → 0.985 → 1`，落点 `0% / 55% / 78% / 100%`，播完须移除 `is-new`） | `left bottom`（仅新增标签） | 浏览器标签栏结构，新增项从底线长出 | 仅真正“新插入元素”用 `left bottom` 弹出；已存在的紧凑分段药丸改 `transform-origin: center` + 小过冲（`≤1.025`）；高密度整页容器禁 `scale` |
| **07** | **Date Picker** | 滑动 `250–467ms`；黑圆拉成胶囊（`265×278 → 309×230px`, 面积 `±2%`）罩住新旧两项 | 中心 | 强依赖独立滑块指示器 DOM | 无独立滑动胶囊层时，**严禁**对静态按钮原地套 `scaleX(1.15)`；可改为极微拉伸 `scaleX(1.04) scaleY(0.96)` 或仅做常规高亮过渡 |
| **08** | **Radio Buttons** | 两段式：旧项白洞填满（`517–567ms`）→ 新项长环过冲 `+27%` 并滑过高亮 pill（`517–750ms`） | 中心 | 强依赖 SVG + JS 状态机 | 纯 CSS 选项卡/开关仅取“居中单次微过冲”轻量语义 |

---

## 三、能用在哪 / 不能用在哪（生产适配红线清单）

### ✅ 纯 CSS 安全落点
- **标准操作按钮（`.btn`）**：使用等比微按压 `scale(0.985)`，配合 `cubic-bezier(.22, 1, .36, 1)` 迅速回弹，不撑破外边距。
- **紧凑分段切换器 / 主题药丸 / 尺寸选择器**：显式收敛 `transition` 属性列表，按压微压扁 `scale(1.02, 0.98)`，激活态用 `transform-origin: center` 的小幅单次过冲（`0.98 → 1.025 → 0.995 → 1`）。
- **页面 / Tab 面板切换**：只做 `opacity` + `translateY(6px → 0)` 入场（`200ms cubic-bezier(.22, 1, .36, 1)`）。
- **独立挂载且仅通过 class 切换状态的状态灯**：用纯 `transform: scale()` 表达单次肿大与 `0.957` 下冲。

### ❌ 7 条高频翻车禁区
1. **宽文本按钮与网格按钮（`gap ≤ 8px`）禁横向拉宽**：`140–300px` 宽按钮用 `scale(1.06, 0.94)` 会左右扩出 `4–9px`，文字明显水平拉扯且直接撞进邻格边框。
2. **`gap: 2–3px` 紧凑分段药丸禁 `left bottom` 大幅放大**：以左下角为原点 `scale(1.09)` 会让较宽药丸向右窜出约 `7px`、压盖右侧邻键，且与 `:active` 衔接时出现跳帧。
3. **`1000px+` 高密度数据面板禁 `scale` 过冲**：对整页容器做 `scale(0.99 → 1.005 → 1)` 会触发全屏等宽数字与 `1px` 细线的亚像素重采样发虚。
4. **`≤10px` 状态圆点禁动画 `border-radius`**：不仅触发非合成层每帧 Paint，且 `7px` 物理尺寸下 squircle 圆角变形肉眼不可辨，只会产生抗锯齿边缘闪烁。
5. **`innerHTML` 定时轮询重建节点禁直接挂入场关键帧**：每次轮询重建 DOM 都会被浏览器视为新节点重新播放动画，造成页面每隔几秒无故闪烁。必须加入 `animation: none` 排除列表，或改由 JS 仅切换原节点 `className`。
6. **无独立滑块 DOM 禁静态按钮原地大幅 `scaleX(1.15)`**：没有跨按钮移动的胶囊层时，原地横向拉宽 `15%` 只会挤压 `gap: 2px` 相邻按钮，视觉上是布局抖动而非胶囊滑动。
7. **`prefers-reduced-motion` 禁低特异性覆盖**：如启用规则用了双类选择器（`.dot.is-ok`，特异性 `0,2,0`），降级块只写 `.dot`（`0,1,0`）会完全失效。

---

## 四、拿走就能用的最小 CSS 模板

```css
:root {
  --yu1dot-ease: cubic-bezier(.22, 1, .36, 1);
  --yu1dot-press-dur: 150ms;
  --yu1dot-pop-dur: 200ms;
  --yu1dot-swell-dur: 420ms;
}

/* 1. 常规/宽按钮：等比克制按压 */
.ui-btn {
  transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease,
              transform var(--yu1dot-press-dur) var(--yu1dot-ease);
}
.ui-btn:active:not(:disabled):not(.is-loading) {
  transform: scale(0.985);
}

/* 2. 紧凑分段药丸：显式收敛 transition + 居中微幅过冲 */
.ui-pill {
  transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease,
              transform var(--yu1dot-press-dur) var(--yu1dot-ease);
}
.ui-pill:active {
  transform: scale(1.02, 0.98);
}
@keyframes yu1dot-pill-pop {
  0%   { transform: scale(0.98); }
  55%  { transform: scale(1.025); }
  78%  { transform: scale(0.995); }
  100% { transform: scale(1); }
}
.ui-pill.is-active {
  animation: yu1dot-pill-pop var(--yu1dot-pop-dur) linear;
  transform-origin: center;
}

/* 3. 大面板入场：仅 opacity + translateY */
@keyframes yu1dot-panel-in {
  0%   { opacity: 0; transform: translateY(6px); }
  100% { opacity: 1; transform: translateY(0); }
}
.ui-panel.is-active {
  animation: yu1dot-panel-in var(--yu1dot-pop-dur) var(--yu1dot-ease);
}

/* 4. 状态点脉动：纯 scale（无 border-radius 变形），:where() 降权并排除轮询重建区 */
@keyframes yu1dot-dot-swell {
  0%   { transform: scale(1); }
  20%  { transform: scale(1.32); }
  64%  { transform: scale(1.12); }
  84%  { transform: scale(1); }
  91%  { transform: scale(0.957); }
  100% { transform: scale(1); }
}
:where(.ui-dot.is-ok, .ui-dot.is-warn, .ui-dot.is-err) {
  animation: yu1dot-dot-swell var(--yu1dot-swell-dur) linear;
}
.polled-container .ui-dot,
.ui-btn .ui-dot {
  animation: none;
}

/* 5. 无障碍降级：镜像同等或更高特异性 */
@media (prefers-reduced-motion: reduce) {
  .ui-btn,
  .ui-pill {
    transition: none;
  }
  .ui-btn:active:not(:disabled):not(.is-loading),
  .ui-pill:active {
    transform: none;
  }
  .ui-pill.is-active,
  .ui-panel.is-active,
  .ui-dot,
  .ui-dot.is-ok,
  .ui-dot.is-warn,
  .ui-dot.is-err {
    animation: none;
  }
}
```

---

## 五、业务项目落点速查

| 目标应用 | 推荐落地范围 | 明确不加项 |
| :--- | :--- | :--- |
| **AGY Control Center** | 常规 `.btn` 等比微按压；`theme-pill` / `bento-*-btn` / `safety-win-btn` 居中微弹；`tab-panel` 位移淡入；仅非轮询 `#updaterStatusDot` 纯 `scale` 脉动 | 全宽按钮横向压扁；`1040px` 面板缩放；轮询重建 `.status-dot` 膨胀；`border-radius` 动画 |
| **Dashboard（监控/账单）** | 复制/发送按钮克制按压；额度进度条灌满时保留 1 次微过冲 | 表格行、高频刷新数字与重渲染卡片动画 |
| **Antigravity 客户端主题** | 仅替换现有状态灯脉冲为纯 `scale` 单次过冲，必须保留减弱动效开关 | 拖拽摇杆、液态桥或侵入主输入框布局的玩具控件 |
