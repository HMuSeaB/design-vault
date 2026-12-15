# Design inspiration sites

Collected 2026-12-14 from one X post by @Ethanm876
(https://x.com/Ethanm876/status/2132150634141098281, 2026-12-13):
eight design-inspiration sites for UI/UX designers, with a demo video.
Fetched main post only, no replies. URLs are recorded as posted (http).
Prices below were spot-checked on 2026-12-14 (scrolltide, recordmee,
cta.gallery visited; the rest not individually audited), so treat
unvisited descriptions as the poster's claim and prices as that day's. This is a
lookup index, not a style: nothing here enters `styles/index.tsv`. When a
site yields a design worth keeping, extract its tokens into a style the
usual way and credit the original author, not this list.

## How to use this file

Reach for these when the vault has no style for the job and a reference
hunt is needed: hero backgrounds, CTA patterns, 3D scroll scenes. The two
scrolltide entries are the most incremental for this vault — components
ship with prompts and full source, and the shader set covers hero
backgrounds the vault is thin on — but both scrolltide and recordmee are
paid prompt libraries, not free resources; do not recommend them as free.
The actually-free picks are cta.gallery, inspora, and shadcn/ui. The
invite-only skills site is flagged unverified below and should not be
chased without evidence it is real.

## Sites

- [recordmee.com](http://recordmee.com) — PAID. Design inspiration
  library with prompts attached; homepage showed a $49 limited-time
  offer with countdown (2026-12-14).
- [3d.site.recordmee.com](http://3d.site.recordmee.com) — its sibling
  collection: 3D website designs and scroll-animation inspiration.
- [scrolltide.co/components](http://scrolltide.co/components) — PAID.
  154 animated UI components, each a single prompt for Claude, Cursor, or
  v0; included with Yearly and Lifetime plans, early-access lifetime
  shown at $299 one-time (2026-12-14).
- [scrolltide.co/shaders](http://scrolltide.co/shaders) — PAID, same
  plans. 177 animated shader backgrounds for hero sections (count
  confirmed on site), each as MP4, still image, or a dependency-free
  React component that pauses off screen.
- [inspora.design](http://inspora.design) — curated website design
  inspiration.
- [cta.gallery](http://cta.gallery) — FREE. Call-to-action inspiration,
  one component type only, filterable by industry and light/dark mode.
- [ui.shadcn.com](http://ui.shadcn.com) — shadcn/ui component docs;
  accessible React components, already familiar.
- skill.lounchpad.com — claimed exclusive enterprise skills, invite-only.
  Unverified: reads as lead-generation copy, no evidence checked. Do not
  treat as a real resource until independently confirmed.

## Learned

这套教了我什么：灵感站的价值在附带物，带提示词和源码的能直接喂给 agent，只有截图的只能喂眼睛。

## estilo-mongarde (data-gauge signature pieces, collected 2026-12-15)

- [github.com/xCONEx/estilo-mongarde](https://github.com/xCONEx/estilo-mongarde)
  — FREE / MIT. Matheus Mongarde's ZapFlow OS visual packaged by xCONEx as a
  Claude Code / Codex skill: full CSS (light/dark), 233 Lucide icons, React
  components, five example screens. Read-only token teardown done 2026-12-15;
  the install script was not run.

三层结构（好看是叠出来的，只抄一层会抄错脸）：

1. `styles.css` 原版系统：黑白灰 + 青柠 `#d8f852` + 电蓝 + 粉彩，暗色主
   按钮原本是青柠。
2. `kit.css`「去霓虹」覆盖层：青柠压成白（`--k-lima` → `#ffffff`）、暗色
   主按钮改白 `#f3f4f6`、bento 彩卡压成白卡。加载顺序 styles → kit 是
   这套克制脸成立的前提。
3. 珊瑚 `#f2553d` 只定义在 `.ci` 玻璃面板作用域内，不是全局 token；
   energia/oceano/floresta 三个换色变体只改 `:root` 上的同名变量，换不掉
   `.ci` 面板内部的珊瑚（作用域内定义优先于继承）——真套到带玻璃面板的
   页面上会露馅。

颜色纪律：珊瑚是唯一强调色，只出现在数据里（进度、现在、峰值）；语义色
只进 pill、图标底、增减数字，不进大面积。执行靠作用域隔离 + 覆盖层逐个
压灰，纪律靠结构不靠自觉——和 Topinspo 词汇表「强调色」一条互证。双轨
token（`--fundo` 与 `--k-fundo` 并存、数值近而不等）不要学，与单一真源
方向相反。

署名分工：四个玻璃仪表（半弧、跑道环、细柱峰值、刻度时钟）是 Mongarde
原设计；堆叠分段柱、粗环甜甜圈、热力日历等 `.vr-*` 件与三个变体是打包
者 xCONEx 的增补，不要署名给 Mongarde。MIT：复制 CSS/组件须保留版权声明
与许可文本及 CSS 头部信用注释；ZapFlow 名字与 logo/吉祥物不可用在自己
产品上。

已收：六件签名件（四仪表 + 堆叠柱 + 粗环）以原创重建方式进控件库
35–40 号（`gallery/controls.html` Data Gauges 区，API 见 SKILL.md），
颜色换 vault `--dv-*` token（gouache 明版空色、暗版珊瑚 `#FEA182`）。
整套样式未收：2.3 万行业务屏 CSS 与 vault 仪表盘类重叠，真有仪表盘
项目要用时再装 skill 或抄 CSS，MIT 不拦。
