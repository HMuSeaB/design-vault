# Design Vault 标准 Demo 归档页制作规范

标杆范例：`gallery/demo/yu1dot-motions-82.html`、`gallery/demo/yu1dot-heart-bookmark.html`  
适用场景：将视频/作品拆解后的微交互集合沉淀为 Design Vault 独立演示归档页，避免把越来越多控件硬塞进同一个大 HTML。

---

## 1. 为什么采用单页 Demo 归档模式

- **视觉纯净**：首屏只放一个居中 `640×640` 舞台 + 一行极简元信息栏（`clocks / 操作提示 / Auto loop`），不堆砌多余控制台面板。
- **结构统一**：共享组件（Hero、Controls、Cards、Tokens）统一折叠在下方 `<details>` 内，顶部自带中/日/EN 切换与返回 Gallery 入口，底部自带 `Copy prompt for AI` 与 `DESIGN.md` 链接。
- **单源生成**：源码拆分为 `DESIGN.md`（Token 与动效规格）+ `scripts/signatures/<slug>.html`（纯舞台片段），通过 `scripts/generate_demos.py` 一键生成最终归档页，互不污染。

---

## 2. 标准文件清单与生成流程

新增一个动效归档（以 `<slug>` 为例）必须且只需维护以下 5 处，然后运行单文件生成命令：

| 序号 | 路径 | 职责 |
|---|---|---|
| 1 | `styles/<slug>/DESIGN.md` | YAML front-matter（`slug`, `name`, `kind: motion`, `mode`, `colors`, `typography`, `spacing`, `rounded`）+ 正文几何、色值角色、每控件时间轴与关键拍点 |
| 2 | `scripts/signatures/<slug>.html` | 独立舞台片段，顶部声明 `<!-- title: ... -->`、`<!-- note: ... -->`、`<!-- grid: true -->`，仅包含舞台 `<style>`、DOM 与 `<script>` |
| 3 | `styles/index.tsv` | 追加一行制表符分隔索引（`slug / tier / mode / kind / mood / source / group`） |
| 4 | `gallery/index.html` | 在风格列表数组中追加该条目（含 `stops` 3 色色卡） |
| 5 | `gallery/demo/demo-i18n.js` | 补充 `zh` 与 `ja` 的 `mood / sigTitle / sigNote` 翻译 |

**单文件生成命令**（只重生成目标页，不触碰其他已有 demo）：
```bash
python scripts/generate_demos.py <slug>
```

---

## 3. `640×640` 舞台与裁切纪律

- **响应式容器缩放**：外层 `.viewport` 设为 `max-width: 640px; aspect-ratio: 1 / 1; container-type: inline-size;`，内层 `.stage-640` 固定 `640×640` 并使用 `scale(calc(100cqi / 640px))`（附 `min(100vw, 640px)` 回退），保证所有像素坐标、线宽与圆角在桌面和移动端严格等比。
- **按行为分层设置 `overflow`**：
  - 允许粒子/飘浮元素逸出卡片边缘的控件（如彩球波纹、气球飘心）：卡片必须 `overflow: visible`，并适当抬高 `z-index`。
  - 依赖卡片边界完成隐藏/切入/扫掠的控件（如顶边收回书签、弯月弧形刀光、左右穿边冲刺）：卡片必须 `overflow: hidden`。
- **锚点真实贴合**：顶边悬挂类图标（如书签）起笔应略越过卡片上沿（如 `top: -2px` + SVG `y=-4`），由卡片 `overflow: hidden` 自然齐平裁切，杜绝顶边露白缝或错误居中。

---

## 4. 动效循环、暂停复位与 `reduced-motion` 红线

1. **严禁在动效展示页把核心动画压成 `0.01ms`**：
   - Windows / 浏览器常默认开启“减少动态效果”（`prefers-reduced-motion: reduce`）。若在展示舞台中写 `animation-duration: 0.01ms !important`，用户点击或浏览时会直接瞬间跳到终态（看起来像“没动画、直接填满”）。
   - 动效归档舞台本身即为“用户主动查看动效”的专用画布，应与 `yu1dot-motions-82.html` 一致，保留完整关键帧时长，不在舞台内部强杀动画。
2. **默认独立时钟错峰循环 + 点击即重播**：
   - 打开页面时，各控件按独立 `data-period` 与错峰 `data-offset` 自动循环演示（通过克隆替换 `.mount` 节点干净重启 CSS `@keyframes`，避免状态残留）。
   - 自动循环开启时，点击任意卡片立刻从头重播该卡片动画并重置其计时器。
3. **暂停（`Auto loop: OFF`）必须复位回干净初态**：
   - 点击关闭自动循环时，必须清除全部定时器并**将所有卡片复位回未激活的空心/静止初态**，不可停留在半途或满屏实心终态。
   - 在 `Auto loop: OFF` 手动模式下，点击卡片应表现为自然开关：初态点击播放完整爆发动画并停在终态，终态再次点击干净切回初态，方便逐个把玩与细看。

---

## 5. 取证与交付门禁（衔接 `replica-analysis-checklist.md`）

动手前与交付前必须通过以下核验：

1. **60fps 帧差能量曲线 + 局部裁剪**：动手前从源视频按 60fps 计算单控件帧差能量，锁定所有停顿波谷、换挡节点与精确色值/包围盒，严禁凭低帧率拼图脑补过渡。
2. **Playwright 双环境验收**：
   - 常规模式：截取静止态 + 每控件关键中间帧 + 终态，与源视频逐帧对照；
   - `reduced_motion='reduce'` 模式：确认核心舞台动画仍按正常时长（`> 100ms`）运行，不退化为瞬间跳终态；
   - 交互状态机：验证 `Auto loop: OFF` 立刻复位全部卡片为空心初态、手动点击可一开一关、控制台零报错。
