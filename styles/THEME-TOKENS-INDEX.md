# Design Vault 场景化配色与令牌速查表（THEME-TOKENS-INDEX）

> 收录自 `d:\4rchive\Code\design-vault/styles/*/DESIGN.md` 的一手核实色板。按**实际业务场景**直接查表复制 `:root` 变量，避免在大量 `DESIGN.md` 之间反复翻找。

---

## 一、工具后台 / 监控面板 / 长文阅读（暖纸护眼系）

> 适用场景：控制台、监控 Dashboard、文档阅读、编辑工作台、桌面端界面。

| 风格 | 底色 (`bg`) | 卡片 (`card`) | 主墨 (`text`) | 次要 (`dim` / `line`) | 主点缀色 / 功能色 | 字体与圆角建议 |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`flexoki-paper`** (light/dark) | `#FFFCF0` / `#100F0F` | — | `#100F0F` / `#CECDC3` | — | 红 `#AF3029` / `#D14D41` · 橙 `#BC5215` / `#DA702C` · 黄 `#AD8301` / `#D0A215` · 绿 `#66800B` / `#879A39` · 青 `#24837B` / `#3AA99F` · 蓝 `#205EA6` / `#4385BE` · 紫 `#5E409D` / `#8B7EC8` · 品红 `#A02F6F` / `#CE5D97` | `system sans` · 卡 `8px` · 钮 `6px` |
| **`gouache`** (light/dark, original flagship) | `#FDFCF9` / `#1B1B19` | `#FFFFFF` / `#242421` | `#2D2D2B` / `#F4F1EA` | `#78756E` / `#A4A096` · `#E8E3D9` / `#383732` | 主空色 `#4996CA`（暗色主珊瑚 `#FEA182`）· 淡黄 `#F5D491` · 海色 `#607C80` / `#85A6AA` · 危险朱砂 `#B93A2E` / `#FF7A66` | display 宋体栈 · 卡 `20px` · 钮厚涂不规则圆角 |
| **`panache-paper-ink`** | `#F8F5EB` | `#FFFDF7` | `#2D2928` | `#625D58` / `#D6CFC5` | `plum #644B65` · `leaf #42573C` · `gilt #B6A178` · `gold #C9A227` | 标题 `Playfair Display` · 卡 `32px` · 钮 `9999px` |
| **`panache-celadon`** | `#F8F5EB` | `#FFFDF7` | `#2D2928` | `#625D58` / `#D6CFC5` | 主青瓷 `#27665D` · 辅 `#A28247` · `gold #C9A227` · `ivory #F5F0E1` | 标题 `Playfair Display` · 卡 `32px` · 钮 `9999px` |
| **`panache-coral-rose`** | `#F8F5EB` | `#FFFDF7` | `#2D2928` | `#625D58` / `#D6CFC5` | 主枯玫瑰 `#924E56` · 辅 `#597C70` · `gold #C9A227` · `ivory #F5F0E1` | 标题 `Playfair Display` · 卡 `32px` · 钮 `9999px` |
| **`panache-iris`** | `#F8F5EB` | `#FFFDF7` | `#2D2928` | `#625D58` / `#D6CFC5` | 主紫藤 `#8B6DB5` · 辅 `#2D5016` · `gold #C9A227` · `ivory #F5F0E1` | 标题 `Playfair Display` · 卡 `32px` · 钮 `9999px` |
| **`butter-hatch`** | `#F0EAD8` | `#F7F5EC` | `#222322` | `#696457` / `#D9D2BD` | 主鹅黄 `#F8E098` · 绿 `#218871` · 贴纸 `#FDFCF7` | `Georgia, serif` · 卡 `16px` · 钮 `9999px` |
| **`mindful-214-autumn-rust`** (light/dark) | `#FDFAF1` / `#1A0600` | `#FDFAF1` | `#1A0600` / `#FDFAF1` | `#4B7079` / `#B4C4C3` | 主锈 `#994B35` · 金 `#DC9F46` · 深青灰 `#4B7079` · 雾蓝灰 `#B4C4C3` | `system sans` · 卡 `16px` · 钮 `9999px` |

### 可直接复制的 `:root` 暖纸模板（以 `flexoki-paper` 日间 + `panache-celadon` 为例）
```css
:root {
  /* Flexoki Paper (light) */
  --bg: #FFFCF0;
  --text: #100F0F;
  --red: #AF3029;
  --orange: #BC5215;
  --yellow: #AD8301;
  --green: #66800B;
  --cyan: #24837B;
  --blue: #205EA6;
  --purple: #5E409D;
  --magenta: #A02F6F;
}

[data-theme="dark"] {
  --bg: #100F0F;
  --text: #CECDC3;
  --red: #D14D41;
  --orange: #DA702C;
  --yellow: #D0A215;
  --green: #879A39;
  --cyan: #3AA99F;
  --blue: #4385BE;
  --purple: #8B7EC8;
  --magenta: #CE5D97;
}

/* Panache Celadon 变体（静谧青瓷编辑工作台） */
[data-skin="panache-celadon"] {
  --bg: #F8F5EB;
  --card: #FFFDF7;
  --text: #2D2928;
  --text-muted: #625D58;
  --border: #D6CFC5;
  --accent: #27665D;
  --accent-secondary: #A28247;
  --gold: #C9A227;
}
```

---

## 二、Hero / 封面 / PPT / 活动海报（Tamaken 三段式渐变系）

> 适用场景：落地页 Hero 首屏、PPT 封面、版本发布海报卡片；均配纯白文字 `#FFFFFF`，标题建议 `96px / 700`，卡圆角 `12px`。

| 风格 | `stop-0` | `stop-50` | `stop-100` | 文字色 | 氛围关键词 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`tamaken-01-blue-pink-navy`** | `#FFCEE3` | `#678EC9` | `#262277` | `#FFFFFF` | 沉稳蓝调配粉高光 |
| **`tamaken-02-sunset-navy`** | `#FFE28D` | `#FAC1A8` | `#13193D` | `#FFFFFF` | 暖日落叠加深海藏青 |
| **`tamaken-03-teal-pink`** | `#F9D2E4` | `#67C9B5` | `#007E79` | `#FFFFFF` | 清新青绿配粉高光 |
| **`tamaken-04-cyan-yellow`** | `#FFE28D` | `#21A7CF` | `#D4FEFA` | `#FFFFFF` | 明亮天青配日光黄（仅日间） |
| **`tamaken-05-deep-green-pink`** | `#FEDFCB` | `#106816` | `#FCC2EB` | `#FFFFFF` | 墨绿底配奶油粉高光 |
| **`tamaken-06-deep-purple-pink`** | `#FEDFCB` | `#391A77` | `#FCC2EB` | `#FFFFFF` | 深紫底配奶油粉高光 |

### 标准用法
```css
.poster-hero {
  background: linear-gradient(155deg, var(--stop-0) 0%, var(--stop-50) 50%, var(--stop-100) 100%);
  color: #FFFFFF;
  border-radius: 12px;
}
```

---

## 三、暗色展示 / 硬件仪表 / 夜间氛围

> 适用场景：性能仪表盘、音频/硬件工具、夜间主题独立展示页。

| 风格 | 底色 (`background`) | 卡片 (`card`) | 文字 (`element` / `dim`) | 关键高亮 / 辅助色 | 圆角 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`mint-clover`** | `#070809` | `#151719` | `#F4F1EA` / `#8D9196` | `accent #4CE09D` · `mint-high #8EEDB4` · `mint-low #2EB878` · `hairline #2A2D31` | 卡 `28px` · 钮 `9999px` |
| **`spearmint-arc`** | `#0E1110` | `#191D1C` | `#FFFFFF` / `#98A19D` | `accent #5FD49B` · `amber #F4C152` · `wood #C9752F` · `raised #242928` | 卡 `22px` · 钮 `9999px` |
| **`ember-ribbon`** | `#0C0807` | `#1B1311` | `#FFF3EA` / `#B39A8E` | `accent #FFC56B` · `orange #FF7A1A` · `coral #FF4D5E` · `magenta #E0348F` | 卡 `30px` · 钮 `9999px` |
| **`dust-slant`** | `#0A0A0A` | `#171614` | `#F6F1E7` / `#8D8A84` | `accent #FF4B0A` · `magenta #FF2E93` · `streak #FF6A1F` · `hairline #272624` | 卡 `22px` · 钮 `9999px` |

---

## 四、潮流展示 / 高对比白底套件

> 适用场景：品牌专题、效果器/产品展示页、轻量 SaaS 组件库。

| 风格 | 底色 (`background`) | 卡片 (`card`) | 文字 (`element` / `dim`) | 强调色 | 圆角 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`stompbox-gig`** | `#F4F0E4` | `#FFFFFF` | `#111111` / `#5A574F` | `accent #FFD21F` · `tomato #FF5A36` · `pink #FF8FC7` · `cobalt #2743E8` · `green #16C27A` | 卡 `10px` · 钮 `5px` |
| **`chocolatecake-color-kit`** | `#FFFFFF` | `#FFFFFF` | `#111111` / `#666666` | `accent #C45C66` · `teal #00ACA5` · `pink #BC678A` · `gradient #6F9BD9 → #8FF8DF` | 卡 `12px` · 钮 `9999px` |

---

## 五、3 条配色使用红线

1. **绝不跨风格混拼色板**：每次选定一套风格作为整页主调（除非用户明确要求“Tamaken 封面 + Flexoki 正文”这类指定混搭）。
2. **高密度工具页禁用纯 `#FFFFFF` 铺满底色**：控制台、表格、配置面板等长时间注视界面优先选 `flexoki-paper`（`#FFFCF0`）或 `panache-*`（`#F8F5EB`）暖纸底色，避免刺眼泛白。
3. **Tamaken 渐变仅限 Hero / 封面**：严禁将三段高饱和渐变铺作表格、表单或侧边栏容器背景，正文与控件区必须回归中性色。
