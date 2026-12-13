# Design Vault 高频业务控件生产配方速查表 (UI-CONTROL-RECIPES)

> 与 [THEME-TOKENS-INDEX.md](./THEME-TOKENS-INDEX.md) 配套使用：配色查令牌表，交互控件查本表。
> 专门解决海报演示页 (`100svh` 舞台 / `640x640` 玩具画布) 无法直接拷入真实管理后台、Web 工具与表单的痛点。
> 完整零依赖资产位于 [ui-micro-controls.css](../skills/design-vault/assets/ui-micro-controls.css) 与 [ui-micro-controls.js](../skills/design-vault/assets/ui-micro-controls.js)，也可在 [gallery/controls.html](../gallery/controls.html) 切换底色试手感并单件复制。

---

## 一、两套动效物理体系与硬门禁 (严禁混用)

| 体系 | 来源基准 | 核心缓动令牌 | 适用控件 | 严禁越界项 |
| :--- | :--- | :--- | :--- | :--- |
| **System A: yu1dot CSS Timeline** | `yu1dot-elastic-ui` / `yui540.com` | `--dv-yui-snap: cubic-bezier(0.87, 0.05, 0.02, 0.97)`<br>`--dv-yui-out: cubic-bezier(0.22, 1, 0.36, 1)`<br>`--dv-yui-settle: cubic-bezier(0.34, 1.2, 0.64, 1)` | 标准快压回弹按钮、整圈飞轮刷新钮、双层果冻分段滑块、日月同构开关、克制状态点 | 禁用多段 `linear` 折线关键帧；过冲最多 1 次即停稳；禁对 `>1000px` 面板做 `scale` |
| **System B: Guanmo Spring & Split Press** | `guanmo-ai/ui-moments` (MIT) | `--dv-gm-spring: cubic-bezier(0.3, 1.45, 0.5, 1)`<br>`--dv-gm-ease: cubic-bezier(0.16, 1, 0.3, 1)`<br>Press in `45ms cubic-bezier(0.2, 0.8, 0.2, 1)`<br>Return `130ms cubic-bezier(0.2, 0.9, 0.34, 1.16)` | 复制变勾确认钮、双图标弹性切换、轻触确认芯片 | 严禁第二控制点超过 `1.45`；严禁把 Guanmo 弹簧塞进 yu1dot 时间线循环 |

通用生产红线：
1. **只动合成层**：动画属性严格限制在 `transform` 与 `opacity`，显式收敛过渡属性列表（禁用通配 `all` 过渡），禁止动画 `width`、`height`、`border-radius` 或 `box-shadow`。
2. **几何分治红线（Geometry Dispatch）**：
   - **横向短胶囊分段（宽高比 `<= 4:1`）**：允许外层 `translate3d(x, 0, 0)` + 内层体积守恒二维果冻拉伸 `scale(1.09, 0.91)`。
   - **纵向宽条侧边栏导航（宽扁比 `>= 5:1`）**：**严禁**套用横向分段滑块的二维果冻挤压与整行按压缩放（`scale(0.965)` 会让整行文字、底板与边框发生视觉晃动并撞车）。必须走**双轨分治**：静默无边框底板仅做干脆的 `250ms` 垂直平移，弹性动感收敛到左侧 `3px × 16px` 竖轨的单轴 `scaleY(1 -> 1.44 -> 0.95 -> 1)`，按压反馈收敛到图标 `.dv-nav-icon`（`scale(0.90)`）。
3. **焦点环与窄列防挤压红线**：
   - 所有自定义按钮、分段项与侧边栏导航项必须显式声明 `outline: none; -webkit-tap-highlight-color: transparent;`，仅通过 `:focus-visible` 提供柔和聚焦环，杜绝鼠标点击后残留浏览器原生刺眼白框。
   - 刷新/同步按钮内图标与旋转伪元素必须设置 `flex-shrink: 0`，带文案同步钮配合 `min-width: 0` + 标签省略号防窄列挤扁；定时轮询刷新 DOM 时必须守卫 `is-refreshing` / `is-loading` 状态，防止覆盖旋转态或抹掉 `<svg>`。
4. **宿主变量自适应**：所有控件颜色读取 `--dv-bg` / `--dv-surface` / `--dv-fg` / `--dv-border` / `--dv-accent`（自动桥接宿主 `--bg` / `--card` / `--text` / `--border` / `--accent`，默认回退 Flexoki 暖纸色板）。
5. **双层无障碍开关**：既响应系统 `@media (prefers-reduced-motion: reduce)`，也支持应用内显式静音钩子 `[data-motion="off"]`。

---

## 二、7 组高频即插即用控件速查

### 01. 飞轮整圈刹停刷新 / 同步按钮 (Flywheel Refresh & Sync Button · System A)

- **解决痛点**：常规刷新按钮在接口 `30ms` 秒回时旋转半截硬跳回 `0deg`，在慢请求切换 `infinite` 时发生角速度突变，或在窄列下被内边距挤扁图标、被定时轮询抹掉加载态。
- **手感机制**：纯图标模式为 `30x30px` 刚性方框（`padding: 0; flex-shrink: 0`），带文案同步模式用 `.dv-btn.dv-sync-btn` + `<span class="dv-btn-label">` 防挤压；悬停时内部箭头预转 `+30deg` 蓄势；点击后无论接口 `20ms` 还是 `2s` 返回，**至少完整播满整圈**，慢请求在 `animationiteration` 整圈 `0deg` 边界无缝接力减速圈，最终在 `360deg` 丝滑刹停。

```html
<button type="button" class="dv-btn dv-refresh-btn" id="btnRefresh" aria-label="刷新当前视图" title="刷新">
  <svg class="dv-refresh-icon" width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M14 8a6 6 0 1 1-6-6c1.68 0 3.29.67 4.49 1.83L14 5.33"/>
    <path d="M14 2v3.33h-3.33"/>
  </svg>
</button>
```

```js
btnRefresh.addEventListener("click", () => {
  DVMicroControls.runRefreshFlywheel(btnRefresh, () => fetchLatestData());
});
```

---

### 02. 复制变勾确认按钮 (Copy to Check Button · System B)

- **解决痛点**：点击复制后弹全屏 Toast 太重，直接改文字会导致按钮宽度跳动。
- **手感机制**：采用 Guanmo 分段按压（`45ms` 下沉 `scale(0.955)` + `opacity: 0.78`，`130ms` 弹回）；剪贴板与对勾双 `<svg>` 同格叠放（`display: inline-grid; grid-area: 1 / 1`），用 `280ms cubic-bezier(0.3, 1.45, 0.5, 1)` 交叉缩放旋转切换，`1500ms` 防抖自动归位。

```html
<button type="button" class="dv-copy-btn" id="btnCopyToken" data-copied-label="已复制">
  <span class="dv-copy-glyphs" aria-hidden="true">
    <svg class="dv-copy-svg-clip" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
      <rect x="5.5" y="5.5" width="8" height="8" rx="1.8"/>
      <path d="M10.5 5.5V3.8A1.3 1.3 0 0 0 9.2 2.5H3.8A1.3 1.3 0 0 0 2.5 3.8v5.4a1.3 1.3 0 0 0 1.3 1.3h1.7"/>
    </svg>
    <svg class="dv-copy-svg-check" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
      <path d="M3.2 8.4 6.5 11.7 12.8 4.8"/>
    </svg>
  </span>
  <span data-copy-label>复制配置</span>
</button>
```

```js
btnCopyToken.addEventListener("click", () => {
  DVMicroControls.triggerCopyConfirm(btnCopyToken, "export AGY_PORT=9527");
});
```

---

### 03. 双层果冻分段滑块 (Dual-Layer Sliding Pill · System A)

- **解决痛点**：无滑块层时原地放大按钮会撞进邻格边框；对滑块做 `width` 过渡会触发每帧重排。
- **手感机制**：外层 `.dv-seg-glider` 仅对 `transform: translate3d(x, 0, 0)` 做 `360ms` 快起刹停过渡（宽度即时赋值不做 `width` 动画，保持圆角与 `1px` 边框锐利）；内层 `.dv-seg-glider-body` 独立执行 `scale(1.09, 0.91) -> scale(0.985, 1.015) -> 1` 体积守恒果冻拉伸。

```html
<div class="dv-segmented" id="segWindow" role="tablist" aria-label="时间窗口">
  <button type="button" class="dv-seg-btn is-active" role="tab" aria-selected="true" data-value="1h">近 1 小时</button>
  <button type="button" class="dv-seg-btn" role="tab" aria-selected="false" data-value="24h">24 小时</button>
  <button type="button" class="dv-seg-btn" role="tab" aria-selected="false" data-value="7d">7 天趋势</button>
</div>
```

```js
DVMicroControls.initSegmented(document.getElementById("segWindow"));
```

---

### 04. 日月同构变形开关 (Sun / Moon Morph Toggle · System A)

- **解决痛点**：明暗切换只换生硬文字或闪烁替换两个不同图标。
- **手感机制**：单个 `<svg>` 内置日核、光芒与月牙三组图层，切换时滑块平移 `24px` 叠加单次果冻形变（`scale(1.24, 0.84)`），同时太阳光芒旋转收敛、月牙顺旋浮现。

```html
<button type="button" class="dv-theme-toggle" id="btnThemeMorph" role="switch" aria-checked="false" aria-label="切换深浅主题">
  <span class="dv-theme-thumb">
    <span class="dv-theme-thumb-inner">
      <svg class="dv-theme-svg" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <g class="dv-sun-rays" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
          <line x1="8" y1="1.6" x2="8" y2="3.1"/><line x1="8" y1="12.9" x2="8" y2="14.4"/>
          <line x1="1.6" y1="8" x2="3.1" y2="8"/><line x1="12.9" y1="8" x2="14.4" y2="8"/>
          <line x1="3.47" y1="3.47" x2="4.53" y2="4.53"/><line x1="11.47" y1="11.47" x2="12.53" y2="12.53"/>
          <line x1="12.53" y1="3.47" x2="11.47" y2="4.53"/><line x1="4.53" y1="11.47" x2="3.47" y2="12.53"/>
        </g>
        <circle class="dv-sun-core" cx="8" cy="8" r="3" fill="currentColor"/>
        <path class="dv-moon-crescent" d="M10.8 10.6A4.4 4.4 0 0 1 5.4 5.2a4.6 4.6 0 1 0 5.4 5.4Z" fill="currentColor"/>
      </svg>
    </span>
  </span>
</button>
```

---

### 05. 快压松手微过冲按钮 (Press & Release Overshoot Button · System A)

- **解决痛点**：宽文本按钮套横向大幅压扁（`scale(1.06, 0.94)`）会导致文字水平拉扯并撞上相邻按钮。
- **手感机制**：按下 `85ms` 等比微缩至 `scale(0.96)`，松手（`pointerup`）触发 `210ms` 单次微幅过冲 `scale(1.024, 0.986) -> scale(1)`，不挤占外边距。

```html
<button type="button" class="dv-btn dv-btn-primary">保存网关配置</button>
```

---

### 06. 克制状态脉冲点 (Restrained Status Dot · System A)

- **解决痛点**：`<=10px` 状态灯加 `infinite` 呼吸光晕（`box-shadow`）或 `border-radius` 变形，既显得浓重 AI 模板味，又在定时轮询重建 DOM 时满屏闪烁。
- **手感机制**：平时完全静止零光晕；**仅在状态枚举发生真实跳变时**（如 `warn -> ok`）播放 1 次 `420ms` 纯 `transform: scale(1 -> 1.38 -> 0.94 -> 1)` 脉动后停稳。

```html
<span class="dv-status-badge">
  <span class="dv-status-dot" id="gatewayDot" data-status="ok"></span>
  <span id="gatewayText">网关在线 (8741)</span>
</span>
```

---

### 07. 纵向双轨侧边栏导航 (Vertical Dual-Track Sidebar Nav · System A)

- **解决痛点**：把横向短胶囊的二维果冻挤压（`scaleX/scaleY`）与边框套在 `200px × 36px` 侧边栏导航行上，会产生廉价的整行扭曲晃动；漏写 `outline: none` 还会在鼠标点击后残留浏览器原生白框。
- **手感机制**：严格遵守几何分治——Track 1 为无边框静默底板（`.dv-nav-glider-body`），仅执行 `250ms var(--dv-yui-out)` 的纯垂直 `translate3d(0, y, 0)` 平移；Track 2 为左侧 `3px × 16px` 强调竖轨（`.dv-nav-glider::after`），仅在切换瞬间执行单轴 `scaleY(1 -> 1.44 -> 0.95 -> 1)` 惯性拉伸；按压时只微缩左侧图标（`scale(0.90)`），文字行稳如磐石。

```html
<nav class="dv-nav-list" id="sidebarNav" aria-label="主导航">
  <button type="button" class="dv-nav-item is-active" aria-current="page" data-value="overview">
    <svg class="dv-nav-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="2.2" y="2.2" width="5" height="5" rx="1.2"/><rect x="8.8" y="2.2" width="5" height="5" rx="1.2"/><rect x="2.2" y="8.8" width="5" height="5" rx="1.2"/><rect x="8.8" y="8.8" width="5" height="5" rx="1.2"/></svg>
    <span>系统总览</span>
  </button>
  <button type="button" class="dv-nav-item" data-value="accounts">
    <svg class="dv-nav-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="8" cy="5.5" r="2.6"/><path d="M3 13.5c.8-2.4 2.7-3.6 5-3.6s4.2 1.2 5 3.6"/></svg>
    <span>账号与节点</span>
  </button>
  <button type="button" class="dv-nav-item" data-value="storage">
    <svg class="dv-nav-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><ellipse cx="8" cy="4" rx="5.2" ry="2"/><path d="M2.8 4v8c0 1.1 2.3 2 5.2 2s5.2-.9 5.2-2V4"/></svg>
    <span>会话与存储</span>
  </button>
</nav>
```

```js
DVMicroControls.initVerticalNav(document.getElementById("sidebarNav"));
```
