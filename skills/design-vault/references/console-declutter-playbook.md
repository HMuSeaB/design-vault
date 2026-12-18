# 高密度控制台表现层降噪实战手册 (Console Declutter Playbook)

> **实战来源**：2026-12-18 真实落地于 ZeroGravity AGY Control Center（`#tab-sessions` 项目会话档案 + `#tab-prompts` 提示词与规则 + `#tab-accounts` 账号与节点 + `#tab-storage` 存储体检与清理 + `#tab-operations` 维护与同步 + 全站同步按钮完成 Morph，Flexoki 纸面基底，提交 `c6639ff` ~ `dd19088`）。
> **适用场景**：数据逻辑与接口已齐全，但界面堆满同等重量的文字条按钮、多色大胶囊、重复行尾操作与顶部大通知条的工具型页面 / SaaS 控制台。

---

## 一、核心诊断：从「满屏同等重量文字条」收敛为「三种控件」

当一个工具页面视觉吵闹时，通常不是信息太多，而是**所有控件都在用同样的话筒喊叫**。重构只保留三种视觉层级分明的控件：

1. **滑动胶囊导航（Filter Pill Nav）**：承载互斥筛选维度。选中项展开为「图标 + 文字」实心胶囊，未选中项退回安静短标签，同一行容纳排序下拉与辅助分组，消灭两排 chip 折行。
2. **图标钮 + 真 Tooltip（Icon Button + True Tooltip）**：承载低频工具动作与批量快捷动作（如全部展开/折叠、打开目录、一键勾选、行尾导出），配合 `aria-label` 与统一悬停/焦点提示，彻底消除满屏文字按钮。
3. **安静的对齐信息列（Quiet Tabular Columns）**：将挤在一坨彩色胶囊里的多维统计（如篇数 / Token / 体积）拆成固定列宽 CSS Grid（`text-align: right; font-variant-numeric: tabular-nums;`），跨行纵向可比，仅在真正需要注意的数值上提深字重/墨色。

---

## 二、单 Accent 颜料纪律（结合 `styles/gouache/DESIGN.md`）

学纪律不搬配色——基底仍用宿主色板（如 Flexoki），但颜料只进签名时刻：

- **全页只留 2 处实心 accent**：
  1. 当前选中的胶囊导航指示器（实心 `--accent` + `--btn-solid-text`）；
  2. 工具栏唯一带字主按钮（如「刷新树」「刷新扫描」）。
- **数据可视化**：柱状图/分布条只给**最高一根**上 `--accent`（`.is-peak`），其余柱子全部收敛为中性灰（`--card-border-hover`）。
- **其他控件全面退场**：
  - 滑轨开关开启态用沉稳墨色（`--text` 滑块 + `--neutral-bg` 轨道），不再多出一块实心橙；
  - 卡片内次级主动作（如批量条「导出」、精选卡「复制完整 Prompt」）改用沉稳墨底（`--btn-solid-bg`），不与顶层主按钮争焦点；
  - 列表进度条、展开箭头、分类徽章统一退回中性灰阶。

---

## 三、动画四原则与实测弹簧参数表

所有 `transform` 与几何运动统一由零依赖半隐式欧拉多通道积分器（`createSpring`，`dt <= 1/30s` 限幅，收敛自动 `cancelAnimationFrame` 保证 0% 空闲 CPU）驱动；**CSS `transition` 只负责静止态的颜色、边框与背景**。

| 控件与动画原则 | 弹簧通道 | 实测参数 (`k`, `c`) | 关键工程细节 |
| :--- | :--- | :--- | :--- |
| **1. 胶囊导航主指示器**<br>（落地余震 + 中途折返） | `[x, w, stretchX, pressScale]` | `k: [270, 270, 300, 420]`<br>`c: [21, 22, 20, 26]` | 切换目标时不重置位置与速度，快速连点中途平滑折返零跳变；移动速度耦合微拉伸。 |
| **2. 胶囊滞后阴影**<br>（阴影慢半拍） | `[shadowX, shadowW]` | `k: [120, 120]`<br>`c: [15, 16]` | 比主胶囊更柔的刚度/阻尼，落地瞬间阴影慢半拍追上并微幅余震。 |
| **3. 胶囊项图标展开/收起 + 邻居让路**<br>（不换人只变形 + 展开收起同速） | `[nudgeX, pressScale, iconOpen]` | `k: [250, 440, 260]`<br>`c: [21, 26, 23]` | `iconOpen` 展开（`0→1`）与收起（`1→0`）共用同一组 `k/c` 严格同速；切项时给 `activeIdx ± 1` 注入 `±80 px/s` 背离脉冲实现邻居让路。 |
| **4. 单元素搜索 Morph**<br>（对照 `yu1dot-elastic-ui`） | `[widthPx, pressScale]` | `k: [340, 460]`<br>`c: [24, 28]` | 同一个容器从 `32×32px` 放大镜拉宽至 `260px` 输入框（无两元素淡入淡出 swap）；图标随进度 `-12deg` + 速度微倾；`Esc` 清空并收回还焦点；收起态 `input` 设 `tabindex="-1"`。 |
| **5. 滑轨变形开关**<br>（蓄力 + 速度拉伸） | `[thumbX, pressScale]` | `k: [300, 440]`<br>`c: [20, 26]` | 滑块位移速度耦合 `scaleX/scaleY` 果冻拉伸；内部 SVG 图标（圆点 ↔ 状态符）原位形变，不写「开/关」文字。 |
| **6. 卡片展开 + 邻行让路**<br>（高度余震 + 层次推开） | 箭头 `[deg]`<br>高度 `[h, progress]`<br>邻行 `[ty]` | 箭头 `k: 310, c: 19`<br>高度 `k: [220, 260], c: [20, 22]`<br>邻行 `k: 210, c: 19` | 内部用 `padding-top` 替代 `margin-top` 防 margin collapse 末尾跳帧；展开落定切 `height: auto`；收起落定再切 `display: none`；对下方最多 4 张卡注入 `105 * 0.58^(n-1)` 衰减脉冲让路。 |
| **7. 底部批量条**<br>（上浮余震 + 计数脉冲） | `[ty, scale, opacity]`<br>计数 `[ty, scale]` | 批量条 `k: [270, 340, 320], c: [18, 22, 26]`<br>计数 `k: [360, 400], c: [20, 22]` | 出现从 `22px` 上浮带余震，消失收敛后才 `display: none`；勾选数变动时仅给计数注入微脉冲。 |
| **8. 右下角小 Toast 堆叠**<br>（配角克制，完成即退场） | `[ty, scale, opacity]` | `k: [290, 340, 320]`<br>`c: [19, 22, 26]` | 放弃顶部居中大条幅；右下角小条最多堆 4 条，同类消息按 `type::msg` 合并显示 `×N` 并脉冲刷新倒计时，常规通知 **2 秒自动消失**；有就地按钮完成动画时成功不弹 toast，仅失败时弹。 |
| **9. 同步/更新按钮完成 Morph**<br>（转圈 → 对勾描边 / 失败抖动） | 成功 `[scale]`<br>失败 `[tx]` | 成功 `k: 360, c: 19`<br>失败 `k: 540, c: 16` | 同图标槽（`13×13 inline-grid`）叠放刷新圈/对勾/叉号；点击切进行时文案并旋转，完成时刷新圈缩退、对勾 `stroke-dashoffset: 22→0` 300ms 画出 + 绿底 + 微余震，停留 **1000ms** 淡回原态；失败变叉 + 红底 + `impulse([320])` 左右阻尼抖动。 |

---

## 四、共享真 Tooltip 状态机规范

挂载单一浮动节点至 `document.body` 全局委托（监听所有 `[data-tooltip]`，移除原生 `title` 防止双气泡）：

- **首次冷态 hover**：等待 **500ms** 显示（防鼠标路过误弹）。
- **相邻热切窗口**：离开后 **300ms** 内移入另一图标（或当前已显示时切到相邻图标），**0ms 立即**将同一浮动胶囊弹簧滑移至新坐标，内部两层文案槽做方向感知的**滑动交叉淡化**（morph 不 swap）。
- **离开宽限期**：移出触发器后保留 **100ms** 再柔和收起。
- **键盘与触摸策略**：键盘 Tab `focusin` **0ms 立即显示**，`Escape` 或滚动立即隐藏；`pointerType === 'touch'` 彻底抑制不弹。

---

## 五、实操防翻车清单

1. **只动表现层不动骨**：不改既有元素 ID、不改后端 API、不改导出符号；DOM 更新（如按钮文案、开关状态）改为更新内部 `<span class="*-label">`，禁止 `btn.innerText = ...` 冲掉内部 SVG 图标。
2. **减动效双兜底**：`isReduced()` 同时检查 `document.documentElement.dataset.motion === 'off'` 与 `matchMedia('(prefers-reduced-motion: reduce)')`，为真时所有弹簧走 `instant = true` 直接落终态。
3. **跨 Tab 复用防重复造轮子**：弹簧核心、全局真 Tooltip、`attachMorphSearch`、`attachPillNav`、`attachMorphSwitch` 一律沉淀在公共 `ui.js`，各业务 Tab 只声明 DOM 结构并一行绑定。
4. **切 Tab 隐藏态尺寸同步**：切到新 Tab 时通过 `requestAnimationFrame` 调用统一 `syncAllSlidingIndicators()`，避免原本 `display: none` 下 `offsetWidth === 0` 导致胶囊指示器隐身或偏位。
5. **就地反馈优先于 Toast & 防止重绘吞掉完成态**：带同步图标的按钮成功时只在按钮原地演完 1s 对勾退场、不额外弹右下角成功 toast（失败才弹错误 toast）；如果操作完成后需要重绘父容器（如版本同步卡），通过 `waitOutcome: true` 等按钮完成态播完后再静默刷新 DOM。
6. **列表行降噪统一模板**：项目行、账号快照行、存储清理行、单条对话行统一按「左身份 + 中右对齐 `tabular-nums` 信息列 + 右 `hover/focus-within` 浮现图标钮组（预留固定占位防抖动）」处理；多卡运维页仅保留 1 处实心 accent，其余次级主动作统一用沉稳墨底 `.btn-solid-ink`。
