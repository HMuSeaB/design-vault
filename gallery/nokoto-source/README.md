# designnokoto 源码参考（2026-12-27 实抓）

给视觉/实现侧直接对照用。原始来源：

- 首页：`https://designnokoto.com/`
- 主题 CSS：`.../autoptimize/css/autoptimize_single_f7f1f4c0f0b0043cecaa2b32913c23e8.css`
- remodal CSS：`.../autoptimize/css/autoptimize_single_10b4088cbc54cff18b5c2dca3e9b77b2.css`
- みどころ页：`https://designnokoto.com/midokoro` + 数据 `.../uploads/dnk-midokoro.json`

文件：

| 文件 | 内容 |
|---|---|
| `designnokoto-extract.css` | 从原站 CSS 原样抽出的 302 条规则（顶栏、圆钮、筛选层、tabs、选项、卡片、さっと見る、收藏、PC/SP 条、remodal、midokoro） |
| `dom-snippets.html` | 原站 DOM 结构（顶栏/导航、筛选层、PC/SP 条、卡片、弹层、midokoro） |
| `icons.md` | icomoon 图标字体映射（class → 码位 → 用在哪） |
| `glossary-ja-zh.md` | 日文标签 → 中文对译 + 原站真实计数（12 配色 / 10 氛围 / 12 技术标签 / 31 行业 / 8 关键词 / UI 文案） |
| `midokoro.md` | みどころ日和页结构、样式与 JSON 字段 |
| `../nokoto-spec.md` | 整理后的规格 + 当前 v2 已做/未做 + review 清单 |

注意：原站字体 `Zen Maru Gothic`、图标字体 `icomoon_125`、logo `logo_designnokoto.svg`、吉祥物 `dezakoto.png` 属原站素材；我们只取尺寸/色值/结构，图标用内联 SVG 等价替代，不引用其字体文件。
