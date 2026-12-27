# design-vault 仓库规则

- **动效与 `prefers-reduced-motion` 约定**：本库所有 `gallery/` 页面统一读取 `localStorage.getItem("dv-motion")`（`"full"` / `"off"`）并写入 `document.documentElement.dataset.motion`；`@media (prefers-reduced-motion: reduce)` 必须限定在 `html:not([data-motion="full"])` 内，严禁写裸全局 `*, *::before, *::after { transition-duration: 0.001ms !important; }`（Windows 关闭系统动画时会导致全部过渡变 0ms 硬跳），同时支持 `html[data-motion="off"]` 显式关闭动效。
