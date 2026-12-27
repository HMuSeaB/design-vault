# chilldspot 源码拆解（2026-12-27 实抓）

- 站点：`https://chilldspot.jp/`（chilldspot｜CHILLDSHOLIC）
- 技术：官方 Fanclub 模板 + 自定义样式 `/static/original/assets/css/service.css`（228 KB）+ `font/type03.css` + `Roboto`
- 色彩与视觉特征：深海蓝/夜幕暗底（`#141e30` / `#1d1d1c` 体系）配高明度奶油米白手绘插画与文字；辅助亮色 `#2db2e2`、`#4ad4ea`、`#5CB3FF`、`#6350ff`
- 动效关键词：`@keyframes upDown`（上下微浮）、`btnPop`（点击回弹）、`equalizer01..03`（三柱音频律动）、`zoomIn`

## 核心机关：离散图章式导航场

- 传统导航被藏入抽屉（`.drawer > .g-nav`），首屏视觉主体直接用全屏暗底承托多枚奶油色手绘小插画（椭圆标、人物、黑胶唱片、花卉等），按非均匀坐标散落布局
- 交互反馈：各图章带错峰浮动相位；悬停或聚焦单个图章时微浮并显现文字标签，同时让其余图章降低透明度以突出当前入口

## 我们做的 demo

`gallery/demo/nokoto-chilldspot.html`：用纯 CSS 归一化坐标（`--x`/`--y`/`--rot`）+ 8 枚自绘奶油色线条 SVG 图章重建「离散图章导航场」，支持「离散场 / 列表视图」切换与多夜幕配色切换，不使用原站插画与照片。
