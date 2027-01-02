# designnokoto 主题 · 实测参考（给视觉侧 review 用）

测量来源：`designnokoto.com` 首页 HTML + 主题 CSS（`autoptimize_single_f7f1f4c0...css`）与 remodal CSS（`autoptimize_single_10b4088c...css`），2026-12-27 实抓。当前实现：`gallery/nokoto.html` v2（本地提交 `52b88a4` + 后续截图补全）。

原始扒取件（CSS 规则、DOM 片段、图标映射、日→中对译、midokoro 页）都在 `gallery/nokoto-source/`：实现前先看 `nokoto-source/README.md`；缺翻译查 `nokoto-source/glossary-ja-zh.md`。

## 1. 原站实测 token

| 用途 | 值 |
|---|---|
| 页面底 | `#fff`（`.site-content`）；页脚 `#f3f3f3` + 底边 6px `#b4b1a0` |
| 筛选层底 | `#f3f3f3`，外框 10px `#b4b1a0` |
| 正文墨色 | `#4c4833` |
| 强调 / 选中 | `#b4b1a0`（激活标签、激活 PC/SP、圆形按钮打开态） |
| hover 浅绿 | `#e2ebe8`（胶囊、标签、PC/SP 未选中 hover） |
| hover 桃色 | `#ffb79f`（导航、圆钮图标、さっと見る、收藏激活） |
| 次级文字 | `#848068` / `#7b7b7b` / 看点 `#8a8a8a` |
| 字体 | `"Zen Maru Gothic"`，正文 13px / 行高 2 / 字距 .025em |
| 顶栏 | 固定 70px，顶边 6px `#b4b1a0`；滚动后 `.show-line` 收成 50px、logo 60→24px |
| 右侧圆钮 | 56px（≤767px 46px），白底 1px `#b4b1a0`；打开态整钮 `#b4b1a0`、图标白、`rotate(-270deg)` .22s |
| 卡片色点 | ホワイト `#fff`+`#ccc` 边 / ベージュ `#dfceb4` / イエロー `#ff0` / オレンジ `#f39800` / ピンク `#ec77ab` / レッド `#e60012` / パープル `#984697` / ブルー `#0d6fb8` / グリーン `#23ac38` / ブラウン `#956134` / グレー `#b5b6b6` / ブラック `#000` |

## 2. 组件规格

| 组件 | 原站实测 |
|---|---|
| 筛选层 | `position:fixed; top:-100vh → 0`；100vw × 100vh；`border:10px solid #b4b1a0`；打开时 body 锁滚动 |
| Tabs | 4 个，各宽 23.35% + margin 0 .75%；白底、上左右 1px `#b4b1a0`；padding 13px 8px；13px/lh2；激活 `#b4b1a0` 白字；hover `#e2ebe8` |
| 选项列表 | li 宽 20%（移动 25% / 33% / 50% / 100%）；a 弹性、padding 11px 10px 9px、13px、底边 1px `#b4b1a0`；圆点 20px；hover 白底 |
| 搜索框 | 宽 100% max 360px、padding 15px、14px、1px `#b4b1a0` 边；提交按钮 45×45 `#848068` |
| 词胶囊 | `padding:2px 14px`、1px `#b4b1a0`、radius 999px、12px/lh2、白底；hover 填 `#b4b1a0` 白字 |
| PC/SP 胶囊 | 宽 49%、radius 30px、padding 5px、13px，`span` 150%；hover `#e2ebe8` |
| PC/SP 条 | 两项各 50%、高 70px（移动 60px）、16px、字距 .33em；未选 `#fafafa`，激活 `#b4b1a0` + 底部 15px 三角；hover `#e2ebe8` |
| 卡片 | 宽 300px（≥1440px 336px）；图 300×250（336×280）`overflow:hidden`，阴影 `0 0 4px 1px rgba(113,135,164,.12)`；hover `translate(5px,-5px) rotate(-3deg)`；列表 margin `0 1.5% 40px` |
| さっと見る | 90×90 圆形，白底 1px `#b4b1a0`，11px，绝对定位 `top:-75px; left:-15px`；hover 填 `#ffb79f` 白字白边 |
| 收藏 | 40×40 圆形，`top:-74px; right:-15px`；激活 `#ffb79f` 白图标 |
| 文字区 | 标题 14px/lh2 `#222`（hover `#2196f3`）；URL 11px `#7b7b7b`；看点 11px `#8a8a8a` 两行截断；tone 12px 带 `#`；色点 12px |
| 弹层（remodal） | `max-width:600px`；遮罩 `rgba(43,46,56,.9)` + `blur(3px)`；开合 .3s；顶部 capture_tabs（PC / スマホ，激活 `#b4b1a0`）；PC 为多张 768×576 或一张 768×N 长截图纵向排列，SP 为一张 `768×1365` 长图；下方 `#f3f3f3` 文本框 padding 30px、标题 15px、URL 12px `#0b84b1` 虚线下划线；底部黑色通栏「閉じる」 |

## 2.1 顶部区域（原站截图逐项）

| 元素 | 原站实测 |
|---|---|
| 顶栏 `.nav_topBox` | `position:fixed; top:0; width:100%; max-height:70px; padding:20px 1.69% 15px; background:#fff; border-top:6px solid #b4b1a0`；滚动后 `.show-line` 高 50px、logo 60→24px（过渡 .4s）；移动端改为 `position:absolute; top:15px; left:15px` |
| 左 logo + 站名 | logo 60px（上三角 + 左下圆，灰 `#b4b1a0` 系）；站名两行 `デザインのこと – / Web design gallery`，14px、字距 .075em |
| 主导航 | 14px、字距 .075em、条目间距 30px（移动 10px）；条目带小图标：`▭ デザイン ランキング`、`▯ スマホデザイン ランキング`、`✎ みどころ日和`；hover 变 `#ffb79f`，上方小三角 `#b4b1a0` + 下方小三角 `#aab8bb`；移动端隐藏部分条目 |
| 竖排丝带 `.dnk-pv-ribbon` | 「さっと見る ▶」竖排白字 `#fff`、底 `#b4b1a0`，宽 36px、padding 18px 0 22px、字 12px、字距 .15em、`writing-mode: vertical-rl`、燕尾 clip-path（底中凹 9px）；定位 `top:-38px; right:110px`；hover `translateY(8px)`；移动端宽 28px、字 11px、`top:-21px; left:calc(100vw - 168px)` |
| 右侧圆钮定位 | 搜索 `top:11px; right:18px`；筛选 `top:80px; right:18px`；收藏 `top:160px; right:18px`；移动端分别 `top:11/66/121px; right:15px`，46px |
| 通知行 `.homeNotice` | 「みどころ日和、はじめました。」居中、12px、字距 .2em、`#888`，链接虚线下划线，hover `#ffb79f`；内容区上方 `top:-43px`（移动端 static，padding 30px 16px 13px、10.5px） |
| 「冬の色で見る」色行 `.dnk-colorRow` | 居中 flex、gap 8px 14px、margin-bottom 18px；label 11px、字距 .15em、`#848068`；圆点 20px、hover `scale(1.25)` + 顶部深底 tooltip（`#4c4833` 白字 10px、圆角胶囊） |

## 3. 当前 v2 已做

- 12 条真实案例（`nokoto-cases.js`）+ 24 张 PC/SP 缩略图 + 31 张长截图（`nokoto-thumbs/captures/`）
- 固定顶栏、右侧三圆钮（搜索/筛选/收藏）、全屏下滑筛选层、四标签 + 实时计数、搜索框 + 词胶囊、PC/SP 70px 条 + 小三角、卡片（真实图 + 圆形さっと見る + 心形 + 收藏 pop）、弹层（PC/SP 长截图 + 文本框 + 閉じる）
- 动效：圆钮 .22s 旋转、筛选层 .4s 下滑、标签/胶囊 .3s 变色、按压 scale(.94)、卡片 hover 平移旋转、弹层 .3s 进出

## 4. 还没做 / 没实测的（请视觉侧 review 时重点看）

1. **真实浏览器截图对照没做**：本机无 Playwright，1440 / 768 / 390 三档宽度与弹层内滚动、筛选层长列表滚动都未截图核对。
2. 顶栏滚动收缩（`.show-line` 70→50px、logo 60→24px）未实现。
3. 顶部截图里的元素多数未做：logo 是两圆不是「上三角 + 下圆」；主导航是无图标的 3 条文字链接，缺 `デザイン ランキング` / `スマホデザイン ランキング` / `みどころ日和` 图标条目与上下 hover 小三角；缺竖排「さっと見る ▶」燕尾丝带；缺「みどころ日和、はじめました。」通知行（当前只是一行普通 notice）；缺「冬の色で見る」20px 色点行与 hover tooltip。
4. 导航 hover 的小三角只做了下三角，原站是上 `#b4b1a0` + 下 `#aab8bb` 两个。
4. みどころ日和纯文字流（原站 `/midokoro`，底 `#f5f4ef`、气泡墙）没有搬。
5. tone / tag / category 的 20px 圆点原站是图标字体（icomoon），当前是纯色圆。
6. category 用的是我们自分的 5 类（企業・制作 / 観光・サービス / 音楽・アート / 公共・施設 / ブランド・物販），不是原站 31 行业。
7. ranking 胶囊当前只是「按收藏/名称排序 + 切 PC/SP」，原站是独立 ranking 页。
8. 弹层未做焦点循环（focus trap），Esc / 遮罩 / 按钮关闭已做。
9. 卡片 SP 模式下图片比例 450/800、列数用 auto-fill，未按原站逐档断点核对（原站 1100/870/767/652 各档调整 margin 与字号）。
10. 页面底原站实测是 `#fff`，不是截图里偏暖的灰白；如视觉上仍想偏暖，需要视觉侧定夺。

## 5. 人工手测清单（用户浏览器直接点，省 token 不做自动截图）

日常手测照 `gallery/nokoto-source/nokoto-test.md` 走；需要逐项对照原站时看下面：

看 `gallery/nokoto.html`（浏览器打开 `file:///D:/4rchive/Code/design-vault/gallery/nokoto.html`），把不对的按「哪一项 + 现在看到什么 + 应该是什么」发回来：

- [ ] 首屏：顶栏高度/边框/圆钮位置/两排胶囊/PC-SP 条/第一排卡片（圆形按钮是否压在图左上、心形压右上）
- [ ] 点搜索圆钮：筛选层下滑、四个标签、Color 12 项 5 列、搜索框、词胶囊
- [ ] 点筛选圆钮 / 收藏圆钮：状态、选中色、hover 色
- [ ] 点卡片「デザインをさっと見る」：弹层宽度 600、遮罩、PC 多段长截图滚动、切 スマホ、下方文本框、閉じる
- [ ] 点卡片图片 / 标题：跳原站新窗口
- [ ] PC / SP 切换：卡片比例、动画、切回
- [ ] 1440 / 768 / 390 三档：卡片列数、圆钮 46px、文字是否溢出
- [ ] 键盘：Tab / Esc / 方向键切标签、弹层焦点
