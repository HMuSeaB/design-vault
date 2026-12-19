# Design Vault 控件库五段手感治理与模块化维护计划

更新：2026-12-20

## 一、背景与解决的核心痛点

1. **广度过剩、手感扁平**：全库已积累 103 套风格与 48 件微交互控件，但早期控件存在单段 `transition` 一滑到底或高阻尼刹死的问题，缺少 `@yu1dot` 式的「蓄力 — 爆发 — 过冲 — 回摆 — 停稳」五段编排、邻居让路与滞后柔影层次。
2. **万行单文件维护瓶颈**：`ui-micro-controls.js` 单文件膨胀至 **9,800+ 行**、`ui-micro-controls.css` **6,270+ 行**。所有代码挤在单一闭包中：
   - 真实业务控制台（如 SaaS / 网关后台）仅需 `01–21` 高频核心件，却被迫加载近 4,000 行低频画室实验花活（折纸、撕胶带、橡皮擦、粒子图）；
   - 多人或多 Agent 并行调优不同控件时极易产生行号冲突与高 Token 检索开销。
3. **缺少轻量确定性防退化门禁**：逐帧 DOM 穷举测试耗费大量 Token 且无法证明真实手感（手感仅由人手实操验收）；但代码结构层面的事故（如 HTML 多余闭合标签导致卡片溢出分区、Windows `prefers-reduced-motion` 全局误杀画廊动效、产物与源码失步）需要 **1 秒级确定性静态门禁** 拦截。

---

## 二、「拆源不拆包」四层模块化架构（P0）

在不引入 Vite / Webpack 等前端重构建链、**100% 保留外部项目「两行 `<link>` + `<script>` 零构建即插即用」契约**的前提下，将单一巨石文件拆分为 `skills/design-vault/src/` 下的 4 层独立源码：

```mermaid
flowchart LR
  subgraph SRC["skills/design-vault/src/ (日常唯一编辑源)"]
    K["00-kernel.{js,css}<br/>弹簧积分器 + 4大五段原语 + 主题/动效/Foley底座"]
    C["01-core-controls.{js,css}<br/>01–21 生产高频核心控件"]
    L["02-atelier-lab.{js,css}<br/>22–34 画室与工程实验微机关"]
    D["03-data-cards.{js,css}<br/>35–48 数据仪表、任务卡与场景筛选"]
  end

  B["python scripts/build_controls.py<br/>(Python 标准库 <0.1s 拼接)"]

  CORE["assets/ui-micro-controls.core.{js,css}<br/>Core 轻量生产包 (减重 ~65%)"]
  FULL["assets/ui-micro-controls.{js,css}<br/>Full 全量兼容包 (48 件全集)"]

  K & C --> B --> CORE
  K & C & L & D --> B --> FULL
```

### 目录职责与包路由规范

| 层级文件 | 收录范围 | 进入 Core 轻量包 | 进入 Full 全量包 |
| :--- | :--- | :---: | :---: |
| `src/00-kernel.{js,css}` | 11 套皮肤令牌桥、`createSpring`、4 大五段原语、`isMotionMuted`、`foley` | 是 | 是 |
| `src/01-core-controls.{js,css}` | `01–21` 按钮、刷新、复制、分段滑块、开关、侧栏、分页、搜索 morph、分裂计数器、灵动岛、Toast、Select、滑块、标签、手风琴 | 是 | 是 |
| `src/02-atelier-lab.{js,css}` | `22–34` 颜料混色、长按墨晕、纸角折页、变形 Icon、洗笔杯、撕胶带、印章、挤颜料管、3D 折纸、扇形卡堆、橡皮擦、台灯 | 否 | 是 |
| `src/03-data-cards.{js,css}` | `35–48` 六大数据仪表、Agent 任务卡、字号预览、粒子分布图、Feature 舞台、滑动确认、昼夜场景、Pill 导航、Liquid 筛选 | 否 | 是 |

- **铁律**：日常开发与调优**严禁直接手改 `assets/ui-micro-controls*.{js,css}` 产物**；一律修改 `skills/design-vault/src/` 下对应模块后运行 `python scripts/build_controls.py`。

---

## 三、五段手感防退化编码红线（P0）

今后翻修既有控件或合入新交互机制时，强制遵守以下四条物理纪律：

1. **统一复用 4 大五段原语**：
   - **按压蓄力与充气回摆**：接入 `attachPressBloom` / `spawnBloomHalo`（`pointerdown` 先压扁蓄力 → 按钮内松手欠阻尼过冲膨大 + 扩散薄光晕，移出按钮外松手安静取消）；
   - **邻居冲击波让路**：并排胶囊、侧栏菜单、分页、手风琴展开接入 `nudgeNeighbors`（按距离 `0.56^(d-1)` 衰减退让，拒绝死板孤岛）；
   - **慢半拍立体柔影**：滑块指示器与开关球挂载 `attachLagShadow`（`k: 135, c: 15.5`，比主滑块慢半拍追随收紧）；
   - **不换人只变形 / 同屏滚轮**：状态文案与数字切换接入 `rollTextSlot` 或双节点弹簧滚筒，容器宽度随内容弹簧伸缩，严禁 `innerHTML = ""` 瞬删跳宽。
2. **CSS `transition` 职责隔离**：
   - CSS `transition` **只准负责静止态的颜色、边框、背景与阴影渐变（`≤220ms`）**；
   - 核心高频层（`00` + `01`）严禁新增 `transition: all` 或用单段 `transition: width / transform` 从头滑到尾。
3. **动效默认开启、静音显式可控**：
   - 动效画廊与控件运行时默认 `data-motion="full"`（防止 Windows 系统关闭桌面窗口动画后 `prefers-reduced-motion: reduce` 误杀全库弹簧）；
   - 用户主动点击「动效: 静音」（写入 `localStorage["dv-motion"] = "off"`）或宿主页面显式声明 `data-motion="system"|"off"` 时，所有弹簧走 `instant` 直接落终态，0% 空闲 CPU。
4. **动态卸载生命周期**：
   - 挂载全局事件、`ResizeObserver`、`MutationObserver` 或常驻浮层（如命令面板、下拉框、特效层）的控件统一返回 `{ ..., destroy() }` 句柄，便于在 SPA 组件卸载时彻底释放。

---

## 四、1 秒确定性静态体检门禁 `scripts/check_controls.py`（P1）

秉持「手感归人手实摸、结构归秒级脚本」的分工，不写高维护低收益的逐帧动画断言，每次提交前仅运行一次 `python scripts/check_controls.py`（耗时 `< 1.5s`）：

1. **源码—产物同步校验**：内存试编译 `src/` 并与磁盘上的 `assets/ui-micro-controls.{js,css}`、`assets/ui-micro-controls.core.{js,css}` 做字节级比对，失步即报错阻断。
2. **语法与沙箱加载自检**：
   - 对全部 `src/*.js`、两个构建产物及 `gallery/*.html`、`gallery/blueprints/*.html` 的所有内联 `<script>` 执行 `node --check`；
   - 在 Node `vm` 最小 DOM 桩沙箱中分别真实加载执行 `Core` 包与 `Full` 包，验证 `window.DVMicroControls` 导出表与 `autoWire()` 零 `ReferenceError` 悬空引用。
3. **HTML 标签配平与 48 卡片归属门禁**：
   - 栈式解析 `gallery/controls.html` 与 4 张整页蓝图，确保所有非自闭合标签 100% 配平清零；
   - 校验 `controls.html` 内全部 48 张 `.control-card` 均严格归属于 5 大 `.studio-panel` 分区，0 孤儿卡片外溢。
4. **核心层 CSS 退化扫描**：
   - 扫描 `00-kernel.css` 与 `01-core-controls.css`，拦截任何新增的 `transition: all` 或单段 `transition: ... width`。

---

## 五、总量封顶与日常迭代工作流（P1）

1. **48 件总量封顶纪律**：
   - 严控 `controls.html` 48 件上限，不再盲目堆砌一次性低频场景卡；
   - 后续通过 `muse-xkit` 采集到外部优秀微交互（如 `@yu1dot` 新帖）时，优先将其分段编排机制提炼沉淀至 `00-kernel` 或打磨既有 `01–21` 核心高频件，并同步更新 `gallery/controls/snippets.js`。
2. **标准四步改动闭环**：
   ```powershell
   # 1. 在对应分层模块修改代码
   #    skills/design-vault/src/01-core-controls.js (.css)

   # 2. 0.1s 重新生成 Core + Full 双包
   python scripts/build_controls.py

   # 3. 1s 跑通确定性静态门禁
   python scripts/check_controls.py

   # 4. 浏览器黑夜/日间双态实手摸过，确认手感达标后提交
   ```
