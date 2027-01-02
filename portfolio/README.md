# HMuSeaB 2026 Portfolio (Precision Vernier Edition)

位于 `design-vault/portfolio/` 的零构建（Zero-Build）个人作品集试水版，直接复用仓库自研 `Design Vault` 色板真源（`skins.css`）与连续弹簧物理/拟音体系。

## 核心设计特性

1. **首屏左名片 + 右 Dialkit 实时物理/拟音调参台**：
   - 实时调节全站弹簧积分器的刚度 `Stiffness (k)`、阻尼 `Damping (c)` 与 `Foley Pitch` 音高倍率。
   - 内置 HiDPI 阶跃响应示波画布（实时计算阻尼比 $\zeta$ 与收敛毫秒数）与可拨动的 `TEST` 试跳滑块。
   - 遵循单 Accent 颜料纪律与 Flexoki 暖纸默认开场，支持右上角**物理挂绳拉绳开关**（支持向下拖拽或轻点切换亮/暗，弹簧阻尼与回弹随全站参数联动）、`Paper / Titanium / Gouache` 三套皮肤，以及 `[中 / EN]` 零刷新双语秒切。
2. **右侧边缘精密游标刻度尺（Vernier Scroll Ruler）**：
   - 51 格毫米级长短刻度 + 弹簧惯性游标读数 + 6 个章节锚点（支持点击跳章与直接按住轨道拖拽快览）。
   - 开启 `棘轮音效` 后，跨过刻度步进触发随滚速自适应音高的 Web Audio 合成机械棘轮声（无任何外部音频文件，设 42ms 节流防吵）。
3. **微型游艺台（Playable Mini Games · `portfolio/games/`）**：
   - **GAME 01 · 引弦（STRUNG）**：Canvas 2D 物理折射与 D 大调五声拨弦共振，拉弦慢镜瞄准，支持素笺 / 黑漆双色纸面。
   - **GAME 02 · 听锁（TUMBLER）**：纯 SVG 精密弹子锁剖面与金属声学盲解，支持冷灰图纸 / 阳极黑铝切换及工字防盗弹子。
   - **GAME 03 · 套印（OVERPRINT）**：纯 DOM + CSS `mix-blend-mode: multiply` 孔版专色减色套印拼版，含四角错色收敛套准十字、8 幅手绘版式与无限手印。
   - **GAME 04 · 驻波（NODAL）**：实时 WebGL2 GLSL 克拉尼声学振板与连续谐波调谐，拖动振板或双轴光学刻度线让全部星标同时落入静止沙脊，支持玄铜 / 素石切换。
   - 数据真源收口于 `shared/worlds.js`（`PORTFOLIO_GAMES`），支持站内全幅剧场弹窗即点即玩、独立全屏访问与 `localStorage` 战绩同步。
4. **七件自研作品 · 内嵌核心机制可玩微切片**：
   - **01 · Design Vault**：水粉四色混色试片（一键复制混合 Hex）、弹簧数字滚轮计数器、向右拖拽加盖 2026 封箱印记滑轨。
   - **02 · 一张纸 × 一扇窗**：三幕无缝 Cinemagraph 实景预览切换 + 同源 `localStorage` 实时同步「今日画纸」水彩缩略图，直达 `../paper/` 与 `../window/`。
   - **03 · 旧城以北 · North**：三层连续空间纵深（`h = 0` 人间檐下 / `h = 1` 晨昏测绘 / `h = 2` 天空之城）与「旧城墨灰 / 梦核晴澜」双风格实时预览切片，直达 `../north/`。
   - **04 · HmuControl & 控制台降噪（Private Tool 脱敏切片）**：现场拨动对比 `重构前：吵闹` 与 `重构后：克制`（单焦点峰值柱 + 共享真 Tooltip 图标钮 + 等宽右对齐数据列），零敏感配置暴露。
   - **05 · wbmux**：`sessions / migrate / proxy` 单二进制子命令输出速览 + `旋转 → 对勾描边` 校验按钮完成形变。
   - **06 · DiskGuardian**：着色器与构建产物空间占用条、活跃 Agent IDE 进程句柄防误杀保护锁与弹簧归零净化。
   - **07 · NewsPocket**：拖动 `Jev` 认知评分阈值实时过滤营销水文与跨日重复热搜。

## 本地预览

在仓库根目录启动任意静态服务器（以便加载 `../skills/design-vault/assets/`）：

```powershell
python -m http.server 8090
```

随后浏览器访问 `http://localhost:8090/portfolio/`。

## 后续独立拆仓迁移

若试水满意、准备独立部署至 `HMuSeaB.github.io`：只需将 `portfolio/` 目录连同 `skills/design-vault/assets/ui-micro-controls.css` 与 `skills/design-vault/assets/themes/skins.css` 一并拷入独立仓库并调整 `<link>` 相对路径即可，无任何打包构建依赖。
