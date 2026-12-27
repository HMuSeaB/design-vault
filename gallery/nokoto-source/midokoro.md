# みどころ日和（`/midokoro`）页面参考

页面：`https://designnokoto.com/midokoro`
数据：`https://designnokoto.com/wp-content/uploads/dnk-midokoro.json`（2026-12-27 实抓：`{ "base": ..., "rows": [...] }`，共 **2,102 行**）

## JSON 行结构

```json
["umi.design｜名古屋のWeb制作・WordPress・LP制作",
 "青い海と入道雲を前に…（看点短句）",
 14379,
 "オレンジ,ブルー,ホワイト",
 "2026-12-27"]
```

字段顺序：`[站名, 看点短句, 案例 id, 配色标签(逗号分隔), 日期]`。

## 结构

- `.dnk-mdk`（页面底 `#f5f4ef`，padding `72px 48px 120px`）> `.dnk-mdk-inner`（max-width 1200）
- 头部：`h1.dnk-mdk-title`「みどころ日和」24px / 字重 700 / 字距 .45em / 行高 2（首字 1.7em）；`p.dnk-mdk-en`「midokoro biyori」12px `#999`
- 主角：96px 圆形头像 `.dnk-mdk-face` + 白色胶囊气泡 `.dnk-mdk-hero-bubble`（padding 16px 34px，字 22px / 700 / 字距 .08em，左侧燕尾 SVG 22×18 `#fff`），文案「2,102 の見どころだらけ」，数字 `.dnk-mdk-num` 1.35em
- 控制条 `.dnk-mdk-ctrl`（居中，gap 14 24，margin-top 40）：
  - 排序胶囊组 `.dnk-mdk-sorts`：白底圆角 999、padding 4、按钮高 36 / padding 0 16 / 13px / 700 / 字距 .08em；选中 `#b4b1a0` 白字；三项：おまかせ / あたらしい順 / ふるい順
  - 文字按钮 `.dnk-mdk-cheat`「ズルして下まで行く」12px `#848068` 下划线，hover `#ffb79f`
- 气泡墙 `.dnk-mdk-list`：12 列栅格（≤ 某断点改 6 列），column-gap 36、row-gap 56、margin-top 72
  - 每个气泡 `.dnk-mdk-cell > .dnk-mdk-b > .dnk-mdk-box`：文字 `.dnk-mdk-text`（字距 .04em）+ 底部燕尾 `.dnk-mdk-tail`（左右交替 `scaleX(-1)`）+ 色点 `.dnk-mdk-dots`（gap 5）+ 角标 `.dnk-mdk-pe`（圆形 `#4c4833` 白字，hover `#ffb79f` + `scale(1.08)`，hover 出黑色 tooltip `.dnk-mdk-nyon`）
  - 深色气泡 `.dnk-mdk-b.is-dark .dnk-mdk-box` 文字 `#fff`、副标题 `#e6e3d6`、角标底 `#b4b1a0`
  - 副标题 `.dnk-mdk-sub` 12px `#848068` 两行截断
- 更多：`.dnk-mdk-more`（margin-top 96）按钮 `.dnk-mdk-more-btn` 高 52 / padding 0 40 / 圆角 999 / `#b4b1a0` 白字 / 14px 700 / 字距 .2em，hover `#ffb79f`；计数 `.dnk-mdk-count` 12px `#848068`
- 结束气泡 `.dnk-mdk-end-bubble`：`#4c4833` 白字圆角 32、padding 28px 44px、18px 700、行高 1.8；下方 128px 头像；按钮 `.dnk-mdk-totop`「いちばん上へもどる」

## 我们页面可用的最小实现

- 12 条案例已有 `blurb`、`tones`、`colors` → 可做 12 个气泡的纯文字流：文字 = `blurb`，色点 = 3 个配色，角标 = 站名首字或编号，点击弹层打开真实长截图。
- 底色 `#f5f4ef`，气泡白底 / 深底交替，hover 弹桃色。
