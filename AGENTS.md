# design-vault 仓库规则

- **双工作区索引**：本库为主设计库；关联副本/渲染实验/工具包工作区位于 `d:\4rchive\Code\design`（含 `prompt-compiler/`、`concrete-core/`、`rune-sight/`、`muse-xkit.zip`），跨区资产速查见 `d:\4rchive\Code\design\WORKSPACE-INDEX.md`。
- **动效与 `prefers-reduced-motion` 约定**：本库所有 `gallery/` 页面统一读取 `localStorage.getItem("dv-motion")`（`"full"` / `"off"`）并写入 `document.documentElement.dataset.motion`；`@media (prefers-reduced-motion: reduce)` 必须限定在 `html:not([data-motion="full"])` 内，严禁写裸全局 `*, *::before, *::after { transition-duration: 0.001ms !important; }`（Windows 关闭系统动画时会导致全部过渡变 0ms 硬跳），同时支持 `html[data-motion="off"]` 显式关闭动效。
- **目录职责与同名文件边界**：
  - 核心设计库与发布链：`styles/`（`index.tsv` 为风格清单唯一事实源）、`gallery/`、`skills/`（保持独立可分发，不混入站点专有代码）、`scripts/`（分层见 `scripts/README.md`）。
  - 跨站公共运行层：`shared/`（`worlds.js` 为 Live Worlds 与跨站罗盘的唯一路由事实源，`vault-compass.js` 消费该清单）。
  - 个人作品集与独立实景子站（Live Worlds）：`portfolio/`、`north/`（`index.html` 与 `walk.html` 共享 `app.css` / `app.js`，仅通过 `window.NORTH_MODE` 切换模式）、`paper/`、`window/`、`eaves/`（自包含 `living-scene.js` / `stage3d.js` / `optical-lookdev.js`）、`tide/`、`qishi/`。
  - `eaves/` vs `portfolio/experiments/eaves-3d.html`：前者为本库主线雨檐多平面 WebGL2 交互舞台与 LookDev 实验室，后者为从兄弟库 `../design/eaves-3d/` 单文件同步的独立 3D 实验页，两者互不共用源码。
  - yui540 研究/展站目录：`clone/`（整站结构复刻）、`study-remake/`（源码探针与对照复刻）、`showcase/`（零构建展站）。
- **提交前统一静态门禁**：改动控件、风格、脚本或 `gallery/` 页面后，运行 `python scripts/check_all.py` 确认全部静态门禁通过。
