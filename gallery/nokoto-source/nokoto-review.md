# designnokoto 主题 v2 截图对照评审（`gallery/nokoto.html`）

- **评审基线**：`gallery/nokoto.html` v2（本地浏览器实测 `1440×900`、`768×900`、`390×844`）对照 `designnokoto.com` 原站截图与 `gallery/nokoto-source/nokoto-spec.md` 实测值。
- **评审日期**：2026-12-27
- **当前状态**：**5 项 P0 + 7 项 P1 已全部修复并通过浏览器三档复测**（`1440×900`、`768×900`、`390×844` 零重叠、零横向溢出）；下方 P2 及未做项为下一阶段待补清单。

---

## P0（阻塞级：结构错位、元素硬重叠、交互失效）

### P0-1. 卡片「デザインをさっと見る」与心形按钮挂错定位容器，漂浮在缩略图上方并压坏上一行
- **位置**：`.nk-card` / `.nk-look` / `.nk-fav` / `.nk-cards`
- **现在**：
  - `.nk-look`（`90×90px`，`top: -75px; left: -15px`）与 `.nk-fav`（`40×40px`，`top: -74px; right: -15px`）直接挂在 `.nk-card` 根元素下，结果整颗按钮向上飘出缩略图顶部（`.nk-look` 仅右下角蹭到缩略图左上 `15×15px`，`.nk-fav` 完全悬空在缩略图上方 `34px`）。
  - 因 `.nk-cards` 的 `row-gap` 为 `46px` 小于 `-75px` 溢出量，第 2 行 `.nk-look` 向上倒灌压住第 1 行 `.nk-colors` 色点与文字 **`29px`**（768px 下压 **`22px`**，390px 下压 **`12px`**）；第 2 行 `.nk-fav` 压住第 1 行右下 **`28px`**。
  - 为躲开第 1 排顶出的按钮，`.nk-cards` 被迫设了 `padding-top: 104px`，在 `PC / SP` 条下方留下大块空白。
- **应为**：
  - 按原站 DOM，将 `.nk-look` 与 `.nk-fav` 移入 `.nk-card-meta`（并设 `.nk-card-meta { position: relative; }`），保持 `top: -75px; left: -15px` 与 `top: -74px; right: -15px`——此时两钮精准压在缩略图**左下角**与**右下角**（与原站截图一致），绝不向上侵犯上一行。
  - `.nk-cards` 的 `padding-top` 从 `104px` 回收至 `36px`（移动端 `24px`），`row-gap` 维持 `40px–46px` 即可彻底消除跨行重叠。

### P0-2. 点搜索圆钮（`#nkSearchToggle`）打开筛选层时，4 个筛选标签与面板全空
- **位置**：`openSheet("search")`（`gallery/nokoto.html` JS）
- **现在**：点 `#nkSearchToggle` 调用 `openSheet("search")`，函数内 `if (tab) state.tab = tab` 将 `state.tab` 设为非法值 `"search"`（合法值仅 `color`/`tone`/`tag`/`category`），导致 4 个 tab 全部 `aria-selected="false"`、4 个 `.nk-panel` 全部 `display: none`，展开后筛选区空白，必须手动再点一次 `Color`。
- **应为**：`openSheet` 拆分参数（例如 `openSheet({ focusSearch: true })`），不覆盖合法 `state.tab`；点搜索圆钮展开后默认保持 `Color` 为 `aria-selected="true"` 且 12 色 5 列面板立即可见，同时聚焦 `#nkSearch`。

### P0-3. 右侧固定三圆钮（`.nk-toggles`）在 1440 / 768 / 390 与筛选层中多处硬重叠
- **位置**：`.nk-toggles`（`fixed; top: 11px; right: 18px; width: 56px; z-index: 45`）
- **现在**：
  - **1440px**：`.nk-nav` 延伸至 `x = 1372px`，与 `.nk-toggles`（`x = 1351px`）重叠 **`21.7px`**，截断 `"12 cases · real sites"`。
  - **768px**：`#nkFavToggle` 盖住 `#nkRankSp` 胶囊右端 **`62.7px`**。
  - **390px**：`#nkFilterToggle` 压住 `.nk-notice` 文字，`#nkFavToggle` 压住 `#nkRankSp` 的「ング」字样。
  - **筛选层打开态**：`#nkSearchToggle`（`z-index: 45`）直接叠压 `.nk-sheet-head` 右上角的「閉じる ×」按钮，且 `さがす` hover 标签也与「閉じる ×」重叠。
- **应为**：
  - `.nk-top-in` 与 `.nk-main` 右侧为固定圆钮留出安全边距：桌面 `padding-right: 92px`，≤640px `padding-right: 64px`（或将 `.nk-pill-row` 移除，见 P0-4）。
  - 筛选层打开时，将「閉じる ×」移至左上或底部操作区（或直接复用右上已旋转圆钮关闭），避免 `right: 18px` 区域与 `.nk-toggles` 叠打。

### P0-4. 首屏 `PC / SP` 条上方多出两枚大号排行胶囊，且与下方切换条视觉冲突、排序失效
- **位置**：`.nk-pill-row`（`#nkRankPc` / `#nkRankSp`）与 `filtered()`
- **现在**：
  - 原站桌面端首屏 `PC / SP` 条上方**没有**这两枚 `width: 49%`、`height: 41px` 的长胶囊（原站将其放在顶栏导航中；两枚大胶囊仅在检索/移动端抽屉内出现）。
  - 在本地页首屏额外插入 `.nk-pill-row` 不仅把首屏压低 `~70px`，点击「スマホデザインランキング」还会让上下紧邻出现两条 `#b4b1a0` 实心选中条，造成视觉双焦点。
  - `filtered()` 里写 `favs[b.slug] - favs[a.slug]`，未收藏项为 `undefined`，`true - undefined` 得到 `NaN`，导致已收藏案例并未排到前面。
- **应为**：
  - 移除主内容区 `PC / SP` 条上方的 `.nk-pill-row`，将「デザイン ランキング」「スマホデザイン ランキング」入口收进顶栏 `.nk-nav`（与原站图一一致）。
  - `PC / SP` 条上方仅保留通告行（`みどころ日和、はじめました。`）+ 快捷色点行（3 枚 `16px` 色圆），总高控制在 `~56px`。
  - 若保留排行排序逻辑，比较式改为 `(favs[b.slug] ? 1 : 0) - (favs[a.slug] ? 1 : 0)`。

### P0-5. 速览弹层（`.nk-modal`）缺少焦点循环，且切 `スマホ` 关闭后重开偶发空内容
- **位置**：`openModal()` / `closeModal()`
- **现在**：
  - 打开弹层后连续按 `Tab` 键 3 次，焦点直接逃逸到背景 `<header>` / `<main>`。
  - 从 `スマホ` 标签关闭弹层后重开同一案例（如 `umi.design`），偶发 `.nk-modal-panel` 塌陷为 `600×355px` 且 PC/SP 两个 capture pane 均不可见。
- **应为**：
  - 弹层内监听 `Tab` / `Shift+Tab` 做焦点循环（focus trap），焦点仅在「× / PC / スマホ / 原站链接 / 閉じる」间循环。
  - `closeModal()` 的 `300ms` 定时器保存句柄，`openModal()` 入口先 `clearTimeout`、重置 `modalClosing = false` 与 `is-closing` 类，确保快速重开不竞态清空面板。

---

## P1（明显体验与视觉还原度偏差）

### P1-1. 搜索圆钮与筛选圆钮状态绑定在一起，点击任一均双钮变色旋转
- **现在**：`openSheet()` 同时将 `#nkSearchToggle` 与 `#nkFilterToggle` 的 `aria-expanded` 设为 `"true"`，两颗 `56px` 圆钮同时填 `#b4b1a0` 并旋转 `-270deg`。
- **应为**：仅当前点击触发的那颗圆钮设为 `aria-expanded="true"` 并旋转；或明确分工（`#nkSearchToggle` 打开后聚焦搜索区，`#nkFilterToggle` 打开后聚焦 4 维标签区，各自高亮自身圆钮）。

### P1-2. `PC / SP` 切换条未通栏
- **现在**：`.nk-viewbar` 被包在 `.nk-main`（`max-width: 1320px`）内且带 `margin: 0 1.5%`，1440px 视口下宽度为 `1280.4px`，左右各露 `~80px` 白边。
- **应为**：对照原站图一，`.nk-viewbar` 脱离 1320px 内容容器，做到 **`width: 100%` 全视口通栏**（`margin: 0`），高度保持 `70px`（≤640px `60px`），选中态 `#b4b1a0` + 底部 `15px` 三角不变。

### P1-3. 顶栏缺少滚动收缩（`.show-line`）与导航双三角 hover
- **现在**：页面向下滚动后 `.nk-top` 维持 `height: 70px`、logo `44×44px` 不变；`.nk-nav a:hover::after` 仅有一个下三角（`#b4b1a0`）。
- **应为**：滚动超过 `80px` 时为 `.nk-top` 切换 `.show-line`，高度 `70px → 50px`、logo `60px → 24px`（过渡 `0.25s`）；导航 hover 补齐原站上下双三角（上 `#b4b1a0` + 下 `#aab8bb`）。

### P1-4. 卡片列数与 SP 视图密度未对齐原站
- **现在**：
  - 1440px 下 PC 卡片宽 `300.6px`（4 列），SP 视图仍为 `4` 列（`300.6×534.4px`），单张竖图过高导致一屏仅能完整看到半排。
  - `.nk-cards` 使用 `repeat(auto-fill, minmax(288px, 1fr))`，未按原站 `1440 / 1100 / 870 / 767 / 652` 断点收敛。
- **应为**：
  - ≥1440px：PC 4 列单卡宽 `~330–336px`（图 `336×280`，容器 `max-width: 1440px`）；**SP 切换为 `5` 列**（单卡宽 `~244px`，图 `244×434`）。
  - 768px：PC 2–3 列、SP 3 列；390px：PC/SP 均 2 列（`gap: 28px 12px`）。

### P1-5. 卡片色点后多余文字破坏节奏与窄屏高度
- **现在**：`.nk-colors` 在 12px 色圆后额外输出 `<em>オレンジ · ブルー · ホワイト</em>`，与原站（仅纯色圆点）不符，且在 390px 下折行撑高卡片。
- **应为**：移除 `<em>` 文本节点，仅渲染 `12×12px` 色圆（白色保留 `1px solid #ccc`），颜色名保留在 `title` 与 `aria-label` 中。

### P1-6. 390px 移动端筛选选项折行导致底边线不齐
- **现在**：390px 下 `.nk-list li` 宽 `33.33%`（3 列），较长日文词（如 `オレンジ (3)`、`パープル (1)`）折成 2 行，与 1 行选项混排导致底边 `1px solid #b4b1a0` 错层。
- **应为**：≤640px 下 `.nk-list li` 改为 `width: 50%`（2 列），并给 `.nk-opt` 设 `min-height: 44px; flex-wrap: nowrap; white-space: nowrap;` 使每行底边严格对齐。

### P1-7. `/` 快捷键把 `/` 字符漏输进搜索框
- **现在**：按 `/` 唤起搜索层并立刻 `searchInput.focus()`，按键字符 `"/"` 落入 `<input>` 触发即时过滤，直接显示空状态。
- **应为**：先 `e.preventDefault()`，再通过 `requestAnimationFrame(() => searchInput.focus())` 在按键事件结束后聚焦。

---

## P2（细节打磨与原站风味补完）

### P2-1. 页面底色确认（对应 `nokoto-spec.md` 第 4 节第 10 项）
- **现状核实**：对照原站实拍截图（图一），原站内容区底色确为纯白 `#ffffff`，暖浅灰 `#f3f3f3` 仅用于筛选层与页脚。
- **建议**：保持 `--nk-bg: #ffffff` 不改暖灰；真正营造「日系暖感」的是 `#b4b1a0` 灰橄榄 + `#4c4833` 暖褐墨色 + `#ffb79f` 桃色 hover + 圆体字。

### P2-2. 顶栏右侧「さっと見る ▶」垂挂书签条与品牌 Logo 形状
- **现在**：顶栏无垂挂书签条，Logo 为双圆，原站为「灰圆 + 灰三角」组合标与右上角 `#b4b1a0` 竖排燕尾标。
- **建议**：若追求更高还原度，将 Logo 换为圆 + 三角几何图形，并在圆钮左侧补垂挂燕尾标（或作为 Design Vault 品牌区隔有意保留）。

### P2-3. 筛选面板 Tone / Tag / Category 图标与「みどころ日和」看点流
- **现在**：Tone / Tag / Category 前缀圆点为 `20px` 纯色圆（无图标）；「みどころ日和」仅有一句静态通告，无纯文字气泡墙视图。
- **建议**：后续补轻量 `12×12` 内联线性 SVG 图标进 `20px` 圆点，并为「みどころ日和」增加可切换的气泡墙模式（底 `#f5f4ef` + 3 色点卡片），与 Design Vault 的「先按看点选气质」心智闭环。
