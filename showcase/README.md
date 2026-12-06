# yui-blog-motion Showcase

零构建（Zero-build）独立静态展示站，验证并交互演示 `yu1dot-page-shell`、`yu1dot-card-grid` 与 `yu1dot-motions-{40,41,82}` 动效体系在个人博客与 UI 组件库中的应用。

## 文件结构

- `index.html`：页面骨架、非阻塞 Google Fonts（`media="print" onload="this.media='all'"`）、开场分裂号角幕帘与四大交互分区。
- `showcase.css`：严格度量布局样式（62px 顶栏 + 100px 渐隐遮罩、100px 呼吸分段、#FFFFFF / #F9F9F9 交替底色、`weight 300 / 0.4em` 标题、60%/40% 过冲与 101 点 `linear()` 弹簧关键帧）。
- `showcase.js`：幕帘自动卸载与按需重播、交替滚动标题触发器（双层 `clip-path` wipe 与逐字 `overflow: hidden` roll-up + 5-stop 挤压回弹副标题）、博客分类筛选与阅读弹窗、独立 `setInterval` 动效时钟与一键复制代码片段。

## 实现特性

1. **Opening Split Horn Curtain**：141% 居中画布、3px 中缝 `0.4s cubic-bezier(0.93,0,0.1,1.01)` 上抽、左右底角 `0% -> 100%` 圆弧卷曲并向 `±101%` 分裂展开，`animationend` 后自动从 DOM 卸载，支持顶栏/实验室/页脚随时重播。
2. **Measured Page Shell**：62px 固定顶栏 + 100px 白到透明渐变遮罩、`0.2s` 居中导航下划线、`30px` `#333` 胶囊按钮；`100px 0 120px` Hero 区包含 `740px` `1200:630` 圆角展示卡与 `800px` 双栏简介 + `85px 1fr` 参数规格表。
3. **Alternating Sections & Scroll Reveals**：严格交替 `#FFFFFF` / `#F9F9F9` 区块，连续标题交替使用双层 `clip-path` wipe 与逐字向上卷入 + 5 段挤压回弹副标题。
4. **Blog Posts Grid**：无边框无阴影极简文章卡片（10% 黑纱悬停消失、`0.55s cubic-bezier(0,0.15,0.25,0.99)` 缩放、`0.4s` 标题区、分类筛选胶囊与阅读弹窗）。
5. **Interactive Motion Primitives Playground**：包含 #40 Seesaw（1400ms）、#40 Knob（2500ms，60%/40% 过冲）、#82 PC ↔ Phone（2400ms，101 点 `linear()`）、#82 Home（2200ms，端盖圆心支点）、#41 3D Frosted Hinge（3500ms）、#41 Magnetic Snap（4500ms）与 Split Horn Curtain，全部配备「重播」与「复制代码」按钮。
6. **Vault Links & Footer**：直链 `../gallery/demo/yu1dot-motions-{40,41,32,42,82}.html` 与 `../skills/yui-blog-motion/SKILL.md`，搭配 `46px` 悬停上浮 `0.16s` 的圆形快捷按钮。

## 本地预览

直接用浏览器打开 `showcase/index.html`，或在仓库根目录运行任意静态服务器：

```bash
python -m http.server 8080
```

随后访问 `http://localhost:8080/showcase/`。
