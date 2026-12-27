# icomoon 图标映射（原站 `icomoon_125`，class → 码位）

| 用途 | class | 码位 | 备注 |
|---|---|---|---|
| 搜索圆钮 | `icon-search1` | `\e933` | 36px 桌面 / 28px 移动，色 `#b4b1a0`，打开态白 + `rotate(-270deg)` |
| 筛选圆钮 | `icon-filter` | `\e930` | 16px / 12px，色 `#b4b1a0`，打开态白 + `rotate(-270deg)` |
| 收藏圆钮（空心） | `icon-heart-outlined` | `\e936` | 16px / 12px |
| 收藏圆钮（实心） | `icon-heart1` | `\e937` | `.current` 时显示，色 `#ffb79f` |
| 搜索提交 | `icon-search-solid` | `\e90c` | `input.searchsubmit` 用 `font-family: icomoon_125` |
| 桌面排行 | `icon-desktop-solid` | `\e90f` | 导航「デザイン ランキング」 |
| 手机排行 | `icon-mobile-alt-solid` | `\e909` | 导航「スマホデザイン ランキング」 |
| みどころ | `icon-pen-solid` | `\e901` | 导航「みどころ日和」/ 卡片 `motto` |
| 行业 | `icon-folder-solid` | `\e905` | 弹层 category-links |
| 标签 | `icon-tag-solid` | `\e907` | 弹层 tags-links |
| 氛围 | `icon-thumbtack-solid` | `\e906` | 弹层 tone / 筛选 tone_item 圆点 |
| 调色板 | `icon-palette-solid` | `\e903` | 弹层 color-links |
| 外链 | `icon-external-link-alt-solid` | `\e908` | 导航外链 |
| 首页 | `icon-home-solid` | `\e900` | 导航 125naroom |
| 书本 | `icon-book-open-solid` | `\e90b` | — |
| 箭头 | `icon-angle-up/down/left/right-solid` | `\e92b`–`\e92d` / `\e90a` | — |

实现建议：不引用原站字体文件；用等价内联 SVG（放大镜、漏斗、心形、桌面/手机、笔、文件夹、标签、图钉、调色板）替代，尺寸与颜色按上表。
