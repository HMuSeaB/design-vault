# 代替屋 源码拆解（2026-12-27 实抓）

- 站点：`https://daitai-ya.com/`（代替屋｜柴田祐輔＋Token Art Center）
- 技术：WordPress 定制主题（`wp-content/themes/daitai/style.css` 51 KB + `style_home.css`）
- 字体：`Shippori Antique B1`（日文竖排/正文）、`Libre Baskerville`（英文衬线）、`Zen Maru Gothic`（圆体）
- 色彩与网格变量：
  - 方格基准单位：`--glid: 4.34vw`（整站宽幅、内边距与按钮宽度均以 `calc(var(--glid) * N)` 对齐）
  - 标本纸底：`#f5f3ee` / `#eeebe2`；墨黑 `#111`；暖灰 `#a19885`；高亮黄绿横带 `#dced22` / `#ebff42`
  - 排印：`writing-mode: vertical-rl` 竖排标题与固定侧边标尺（`content: 'Daitaiya'`，`width: 50px; height: 94px`）；四角 `2.6vw` 内缩括号角标（`kakko.svg` 逐角旋转 90°）

## 核心机关：竖排明朝标题 × 标本方格纸图鉴卡

- 用等比方格底 + 四角标尺框定纸面边界，`writing-mode: vertical-rl` 竖排主标题与大留白拉出博物图鉴的呼吸感
- 一条高饱和黄绿横带（`#dced22`）横向切开标本纸面，承托极简白卡标本陈列

## 我们做的 demo

`gallery/demo/nokoto-daitai-ya.html`：用 `--grid: clamp(28px, 4.34vw, 56px)` 方格标本纸 + 四角标尺 + 竖排标题 + `#dced22` 横带与 4 枚自绘博物线稿标本卡重建，支持切换「竖排 / 横排」与点击翻阅标本详情，不使用原站摄影图与字体。
