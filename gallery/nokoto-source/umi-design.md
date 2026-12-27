# umi.design 源码拆解（2026-12-27 实抓）

- 站点：`https://umi.design/`（名古屋のWeb制作・WordPress・LP制作 | umi.design 合同会社）
- 技术：Astro 静态站；主 CSS `/_astro/index.BuuV-Y0J.css` + `footer.CGPjzU_W.css`；脚本 `app.BelR5391.js` 打包了 **GSAP + ScrollTrigger + Lenis 平滑滚动 + WebGL 场景**（`body.is-bg-webgl` 时把各 section 的 CSS 背景图隐藏，改由 WebGL 画）
- 色彩变量：`--color-navy:#1A2836`、`--color-blue:#F0F4F7`、`--color-orange:#FB7459`、`--color-orange-text:#C24428`、`--color-gray:#BFC7CE`、`--color-white:#fff`
- 字体：`iroha-26tubaki-stdn`（正文）、`aukio-std`（数字/展示）

## 首屏与滚动机制

- `<section class="home-hero" data-bg-section="0">` 高 `100vh/100svh`，内部 `.home-hero-background` 绝对定位铺底（fallback 背景图 `/images/illust_01.webp`，SP 用 `illust_01_sp.webp`）
- 后续四段各自带 `data-bg-section="1..4"`：`home-lead`（illust_02）、`home-about`（illust_03）、`home-works`（illust_04）、`home-flow`（illust_05）
- WebGL 可用时 `body.is-bg-webgl`：五段背景交给 WebGL 场景，随滚动在 **天空海面 → 海面下 → 水下 → 岸边** 之间切换
- `.home-hero-container` 固定定位居中（`position:fixed; inset:0; z-index:2; pointer-events:none; will-change:opacity,filter,transform`），标题与描述随滚动淡出/模糊
- 标题是波浪字形的 SVG wordmark `.home-hero-title-logo`（276.195×78.222，白色 `currentColor`），下方 `home-hero-description` 14px、字距 .2em 白字
- 首屏插画：高明度蓝海 + 积云，白裙人物 + 黄色单车作锚点，波浪形字标压在海面上
- 其它动效：`html.js-anim .home-title` 初始 `opacity:0; filter:blur(10px); letter-spacing:.12em; scale(1.02)` 进场；about 卡片用 `backdrop-filter: blur(15px)` 玻璃态 + 内阴影 `inset 0 1px 1px #4eabff, inset 0 0 12px -4px #8bc8ff`

## 我们做的 demo

`gallery/demo/nokoto-umi-design.html`：纯 CSS/SVG + 滚动进度 `--p` 重建「天空海面 → 水下 → 岸边」三段式，白裙人物与黄色单车、云、海浪、气泡全部自绘，不使用原站插画与字体。
