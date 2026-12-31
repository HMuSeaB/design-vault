# Quiet Reading — 中文长文阅读规范

一套从 HMuSeaB Studio 实际文章页沉淀的单色阅读样式。适用于技术博客、周报、教程和带目录的长文；与幕帘、卡片网格等 yui 动效组件独立使用。

- 可复用样式：[../assets/quiet-reading.css](../assets/quiet-reading.css)
- 可交互预览：[../../../gallery/blueprints/quiet-reader.html](../../../gallery/blueprints/quiet-reader.html)
- WordPress 落地参考：`wp-domain-tool/blog-theme/assets/css/theme.css`（Quiet Reading 数值已并入基础段，由文末统一的 `Responsive` 与 `Motion` 段收口，不再保留独立覆盖块）。

## 1. 核心判断

成熟个人博客的阅读感来自**字体层级、行宽、段距和留白**，不是来自标题装饰组件。页面静止时应当像一篇已经排好的文章，而不是一组仪表盘。

采用：

- 全文只使用 ink / dim / faint / line 四级中性色。
- 章节靠 `650` 字重和一条细分隔线建立边界。
- 小节靠字号和段距区分，不加图标。
- 标签前缀保留信息，但降成普通次级文字。
- 目录只显示纯文字缩进清单；当前项用左边线和文字颜色标记。
- 代码横向滚动保留，滚动条做成 5px 低对比细条。

避免：

- 渐变竖条、金色胶囊、菱形图标、标题闪色、彩色选区。
- `CURRENT SECTION`、`READING PROGRESS`、双语小标题等与目录重复的状态面板。
- 每个标题都加序号、徽章、底色、锚点常显和阴影。
- 为了“填满屏幕”把中文正文拉到 1000px 以上；宽屏留白应服务于回行，而不是焦虑。

## 2. 排版数值

| 元素 | 桌面 | 移动（≤900px） | 间距与装饰 |
|---|---|---|---|
| 页面 H1 `.qr-title` | `clamp(30px,3.5vw,44px)` / 650 / 1.28 | `clamp(27px,7.4vw,33px)` | 字距 `0.01em` |
| 正文 `.qr-content` | 18px / 1.92 | 16.5px / 1.88 | 段落下距 `1.5em` |
| 章节 `.qr-depth-1` | 26px / 650 / 1.45 | 22px | 上 64px、下 24px、底部 1px 细线 |
| 小节 `.qr-depth-2` | 19.5px / 650 / 1.5 | 18.5px | 上 38px、下 14px，无图标 |
| 次小节 `.qr-depth-3` | 18px / 650 | 17px | 上 30px、下 12px |
| 前缀 `.qr-label` | 当前标题的 0.86em / 500 | 同左 | dim 色，右边距 0.65em，无底色 |
| 目录章节 | 14px / 400 | 同左 | 左内距 14px，9px 纵向节奏 |
| 目录小节 | 13px / 400 | 同左 | 左内距 28px，6px 纵向节奏 |
| 代码块 | 14px / 1.75 | 同左 | 20×22px 内距，横向溢出滚动 |

桌面布局为 `280px + minmax(0,1fr)`、间距 64px、最大宽 1240px；正文列自身最大宽 880px。≤1100px 目录收窄至 240px，≤900px 回到单列。

## 3. DOM 契约

```html
<body class="qr-page" data-theme="dark">
  <main class="qr-layout">
    <aside class="qr-toc" aria-label="文章目录">
      <p class="qr-toc-title">文章目录</p>
      <ol class="qr-toc-list">
        <li><a class="qr-toc-link is-active" data-depth="1" href="#chapter">章节</a></li>
        <li><a class="qr-toc-link" data-depth="2" href="#section">小节</a></li>
      </ol>
    </aside>
    <article class="qr-article">
      <h1 class="qr-title">文章标题</h1>
      <div class="qr-content">
        <h2 class="qr-depth-1" id="chapter">章节</h2>
        <h3 class="qr-depth-2" id="section">
          <span class="qr-label">关键机制</span>小节标题
          <a class="qr-anchor" href="#section" aria-hidden="true" tabindex="-1"></a>
        </h3>
        <p>正文与 <code>inline_code</code>。</p>
      </div>
    </article>
  </main>
</body>
```

原始 HTML 标题级别不必统一为 `h2`。先找到正文实际最小级别 `minLevel`，再计算：

```text
depth = clamp(rawLevel - minLevel + 1, 1, 3)
```

因此 `h3 + h4` 的文章与 `h2 + h3 + h4` 的文章都能得到一致视觉层级。保留原 ID 和 class；目录文本仍使用完整纯文本标题，不要把视觉前缀写回目录。

锚点元素本身留空，`#` 由 `.qr-anchor::before` 生成，避免污染 `textContent`、当前章节标题和屏幕阅读器文本。

## 4. 动效与滚动

- 只允许颜色、边线和锚点透明度的 `160–180ms` 过渡。
- 不做 `:target` 闪色，不做标题位移或循环动画。
- `html[data-motion="off"]` 显式关闭过渡；`prefers-reduced-motion` 规则必须位于 `html:not([data-motion="full"])` 内。
- 目录 scroll-spy、平滑定位和阅读进度逻辑属于宿主实现，不在 CSS 资产中绑定。全局已有进度条时，目录不要重复显示进度。
- 长代码不强制换行。`pre` 内部横向滚动，避免撑破 Grid 的 `minmax(0,1fr)` 正文列。

## 5. 参考来源

- 本库 `blog-shell-tokens.md`：单色 shell、720px 阅读栏、字重与间距建立层级。
- [Tw93](https://tw93.fun/)：自然中文技术写作与轻量阅读界面。
- [pseudoyu](https://pseudoyu.com/)：标题—正文—图片的长期可读性与克制定制。
- [Innei / Yohaku](https://github.com/Innei/Yohaku)：少量中性层级、留白和单一强调的设计方向。

只复用排版原则与数值，不复制这些站点的品牌、文章或组件代码。
