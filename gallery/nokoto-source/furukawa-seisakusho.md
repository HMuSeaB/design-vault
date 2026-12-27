# 株式会社古川製作所 源码拆解（2026-12-27 实抓）

- 站点：`https://furu1940.co.jp/`（株式会社古川製作所）
- 技术：Astro 静态站；主样式 `/_assets/about.CbcWifkr.css` + `/_assets/index.991kf1Tt.css`；Canvas 渲染容器 `.common-canvas#app`
- 字体：`IBM Plex Mono`（400/600，工程数字与时钟）+ `IBM Plex Sans JP`（400/500/600）
- 色彩与尺寸变量：
  - 灰阶体系：`--color-white:#fff`、`--color-gray-900:#f0f0f0`、`--color-gray-600:#d2d2d2`、`--color-gray-500:#aaa`、`--color-gray-450:#898989`、`--color-gray-300:#333`、`--color-black:#000`
  - 唯一工程强调黄：`--color-yellow-800:#fabe00`
  - 点阵网格基数：`--size-grid:.875rem`（移动）/ `1.25rem`（桌面 20px），`--size-dot:1px / 2px`
  - 缓动：`--anim-duration-hover:.25s`、`--anim-easing:cubic-bezier(.19, 1, .22, 1)`
- 昼夜时段天光：`@keyframes gradient-time-zone-1..4` 驱动顶部 SVG `<linearGradient>`，色值 `#8cb2d9` / `#aba7be` / `#758ca3` 渐隐至透明

## 核心机关：点阵网格底 + 纵走工程时钟

- 全局以 20px 灰点阵（`--size-grid: 1.25rem`）构成精密工程纸基座，克制使用黑白灰，仅把 `#fabe00` 留给机械臂线稿与核心状态灯
- 叠加随时间变色的顶部天光渐变与 `IBM Plex Mono` 纵走实时工程时钟，把传统制造企业做出极干净的工业理性

## 我们做的 demo

`gallery/demo/nokoto-furukawa.html`：用 20px 点阵网格 + 4 时段天光渐变 + `writing-mode: vertical-rl` 实时工程时钟（`tabular-nums`）+ 自绘 `#fabe00` 机械臂线稿 SVG 与工况切换器重建，不使用原站素材。
