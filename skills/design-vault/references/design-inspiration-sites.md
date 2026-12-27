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

## Liquid-Glass-Design-Spec (token single-source engineering reference, collected 2026-12-16)

- [github.com/Duoasa/Liquid-Glass-Design-Spec](https://github.com/Duoasa/Liquid-Glass-Design-Spec)
  — FREE / MIT (Copyright (c) 2026 Duoasa). The design spec Duoasa
  extracted from QuotaView's production UI (same author as the task
  card, control 41) and open-sourced: a macOS 26+ native Liquid Glass
  specification written for designers, engineers, and AI coding agents.
  Read-only structure check 2026-12-16; no code cloned or run, skill
  not installed.

定位：只当 token 单一真源的工程参照，审美不学。玻璃长相、macOS
原生路径（SwiftUI `.glassEffect` + AppKit）与 vault 的 web 栈无关；
值得抄的是它的文件组织，正对 design-vault 收口剩下那条债——主题
数据五份收敛一份真源。

结构（四层，各管一件事）：

1. `tokens.json` — 机器可读真源（W3C design-tokens 格式 `$schema`）。
   顶层键：`color`、`auroraPresets`、`typography`（family + scale）、
   `radius`（curve + xs…4xl + full）、`size`（controlHeight / icon /
   window）、`space`、`glass`、`motion`（hover / press / disclosure /
   stageTransition / numericSpring 等）。颜色、字阶、圆角、控件高、
   间距、动效全在一份里，没有第二份数值表。
2. `tokens.md` — 人读手册：同一批值的定义、同心圆角规则、多语言溢出
   规则。手册解释真源，不另立数值。
3. `liquid-glass.md` / `components.md` / `surfaces.md` — 规则层：
   光学层与四档降级（原生玻璃 / material / 减透明实色 / 增对比强边）、
   可复用组件、表面组装。规则引用 token，不复述数值。
4. `AGENTS.md` + `skills/liquid-glass-design-spec/SKILL.md` — agent
   入口：规定阅读顺序（tokens.json 先行），并明文禁止自创圆角、控件
   高与语义色——「Use only converged tokens from tokens.json」。

可迁移到 vault 收口的三条：

- **一份 JSON 真源 + 人读手册分工**：数值只活在 `tokens.json`，
  `tokens.md` 只写定义与规则；vault 现状是主题数据散在五份文件里
  各写一份数值，正是它收敛掉的形态。
- **AGENTS.md 当审查清单**：入口文件不讲审美，只列阅读顺序与禁令
  （不许自创值、玻璃不叠玻璃、四档降级必做），agent 开工前先读；
  vault 的 SKILL.md 路由表可以照此加一节硬禁令。
- **同心圆角公式写进规格**：`R_inner = max(0, R_outer − inset)`，
  一条公式替代逐组件记圆角——规则收敛与数值收敛是同一件事。

不学：Liquid Glass 审美与 macOS 原生实现路径、aurora 预设色、
`glass` 段的岛形参数；vault 的 gouache 体系与 `--dv-*` token 不受
影响。MIT：引用结构与组织方式无须授权；若将来复制其 token 数值或
文本进仓库，须保留版权声明与许可文本。

## Palak portfolio (day/night scene switch, collected 2026-12-16)

- [palakonweb.in](https://palakonweb.in) by @Palakonweb
  (https://x.com/Palakonweb/status/2132815362798629076, 2026-12-15).
  Read-only look at the post video; site code not cloned or run, no
  assets copied.

结构要点：签名全压在一张会变天的图上，其余克制。

- 首屏只有一张宽幅场景图：花田、列车、蓝天白云。明暗切换换的不是
  配色，是场景本身——同一构图切到月夜版：月亮升起、列车亮窗、花田
  沉进紫色。构图不变、光线全变，这是它比普通 dark mode 高一档的
  地方。
- 图下方只有一行自我介绍 + 联系方式，排版安静到近乎没有设计；
  Experience / Projects / Case studies 全是克制的列表与卡片，
  视觉预算几乎全给了首图。
- 悬浮 dock 导航（home / 文件夹 / 作品 / 设计 / 明暗开关）常驻
  顶部居中，滚动时不消失；明暗开关就在 dock 里，和场景切换是同一
  个动作。

可迁移：作品集/个人站的签名时刻可以只做一处——一张会随明暗变天
的场景图，其余页面退到纯排版。vault 已收控件 46 昼夜场景切换
（CSS/SVG 程序化山峦水面纸船，原创场景不复制他的图；与站内
data-theme / data-motion 开关相互独立，宿主可经 onToggle 联动）。

## 观默后期流程微交互 (collected 2026-12-18)

- @guanmo_ai (https://x.com/guanmo_ai/status/2133781803530067988,
  2026-12-18):「克制的微交互，能让繁琐的后期流程也变得从容优雅」。
  整理者下载视频抽帧观察（1/4/7/10s 四帧），描述为观察记录，未复制素材进仓库。

结构要点：全程一个橙色 accent，状态变化不抢戏。

- 顶部胶片条选片段：选中框橙色描边跟随移动，时间刻度安静垫底。
- 滤镜选择是渐变卡片堆叠（California Haze / Seoul Afterglow），
  卡面带色值小点，选中卡居中放大、其余退到两侧。
- 任务清单（Generate subtitles / Render MP4）：完成项打勾变淡，
  进行中只留一行高亮 + 状态词（Drafting），总进度用右上角一排
  小竖条填充表示，不用进度条弹窗。

可迁移：长流程工具（部署、渲染、批处理）的状态表达——单 accent、
完成即退场变淡、进度做成常驻小标记而非模态提示。与 hmu 面板
tooltip / pill 的克制路数一致。

## Putri Daylight footer 三稿 (collected 2026-12-18)

- @putrikarunian (https://x.com/putrikarunian/status/2133619347646239157,
  2026-12-17): footer explorations on light & water effects，三段
  整理者下载三段视频各抽一帧观察，描述为观察记录，未复制素材进仓库。

结构要点：视觉重量全压底部一处。

- footer 上半截是安静的小字链接列（Let's chat / Connect /
  Company），下半截「Daylight」衬线大字压在水下插画上，字内
  透出水光——大字与插画是一层，不是字贴在图上。
- 三稿只变光感强弱：强光柱版最艳、中版居中、淡版最克制。
  强版在真实页面会抢正文，淡版最耐看。

可迁移：footer / 页尾签名时刻的做法——链接区退到纯排版，底部
一幅氛围图 + 透光大字收尾。与暮色纸船「氛围打底 · 签名时刻」
同构，只是白天水下 vs 黄昏窗边；插画与字体均不复制。

## Ahtasham KODOR 极简卡 (collected 2026-12-18)

- @Ahtasham_Design (https://x.com/Ahtasham_Design/status/2133621389513126070,
  2026-12-17):「You will always find beauty in minimalism」，
  量子计算品牌 KODOR 四张竖版卡，整理者下载视频抽帧观察，描述为观察记录。

结构要点：单锚点 + 大留白。

- 每卡只有一个视觉锚点（一颗渐变球体），文字小而少，留白占
  画面大半；四卡靠球体大小/位置变化串联，不靠版式变化。

可迁移：品牌海报 / 首屏的留白比例与单锚点构图。信息密度极低，
不适合产品界面，引用时只取构图不取密度。
## disarto_max UI elements collection 四面板 (collected 2026-12-19)

- @disarto_max (https://x.com/disarto_max/status/2133972218107572495,
  2026-12-18):「UI elements collection」，四段视频同一套设计系统。
  整理者下载四段视频抽帧观察（每段约 2 秒一帧 + 中心裁切放大），
  描述为观察记录，未复制素材进仓库。数据为演示 mock（Opus 5.5 /
  GPT-6.1 Sol 等虚构模型名），只看结构与状态表达。

结构要点：外层浅灰面板 + 内嵌白卡，灰色等宽大写小标签 + tabular
数字对齐，橙色只进三处——刻度条、开着的 toggle、主按钮；状态色
只有绿（connected / on）与橙（syncing / 主操作）。密度高但不吵，
靠字号层级拉开（大数字 vs 10px 标签）与极淡分割线。这是「accent
用量纪律」的产品级样本，正对控制台页橙色用太满的问题。

四个面板各学一件事：

- **Credits used（用量面板）**：大百分比 + 分段 tick 刻度条（非实心
  进度条）；切 7/30/90 天时百分比与刻度动画重算；View All 卡片原地
  长高展开分页；底部灰色 tray 分隔 billing 与 Manage plan；刷新完成
  只飘一条小黑 toast。
- **Knowledge base（索引状态机）**：空状态 → 逐源 Connect 时等距堆叠
  图上对应连线按来源色逐条亮起 → 行内 SYNCING 橙 pill + 行底点线
  进度 → CONNECTED 绿 pill、chunks 计数滚动 → 标题变 ready；Reset
  回空状态。长流程状态表达的完整样本：每一步都有常驻标记，不用
  模态弹窗。
- **Load plan（列表 ↔ 可视化双向联动）**：3D 线框货柜，hover 列表行
  对应货物染橙；关 toggle 货物消失、体积百分比实时重算
  （75%→54%→41%→18%→0%），toast 报 held back / back on the plan；
  全关时 Confirm 变灰禁用。交互最完整的一个。
- **Model router（网关分流）**：分流线上粒子密度/速度即各模型
  req/s；COST / BALANCED / QUALITY 三档切换混合成本实时变；Routes
  表带 share 小条；fallback 做成一句话控件「Fallback if [模型 ▾]
  fails, retry on [模型 ▾]」，下拉嵌在句子里；Deploy 按钮未改动时
  淡橙禁用、改动后实心——禁用态也保留 accent 色相。

可迁移：tern 用量面板直接对口 Credits + Model router 两块（tick
刻度、share 小条、一句话 fallback、禁用态保留色相）；zerogravity
档案/同步状态可借 Knowledge base 的状态机与行底点线进度；hmu 面板
借 accent 三处纪律。边界：这是产品面板 UI，动画是状态重算型（数字
滚动、连线点亮、货物增减），没有 yu1dot 的 morph / 余震，手感不学；
全浅色、字号偏小，搬用时放大一档并补深色。
## himanshubuildss 六站清单增补 (collected 2026-12-19)

- @himanshubuildss (https://x.com/himanshubuildss/status/2133933169007071652,
  2026-12-18):「If your AI designs still look generic, these 6 sites
  will change that」。六站里 scrolltide components / shaders 与
  cta.gallery 已在本文 Sites 一节（2026-12-14 收），不重复记；帖子
  未注明 scrolltide 为付费，引用时以 Sites 一节的实查为准。下面两站
  为新增，2026-12-19 整理者打开首页核对。

- [navbar.gallery](http://navbar.gallery) — 只收导航栏一种组件的
  灵感站，与 cta.gallery 同类单品类打法；页面由 Mobbin 赞助，内容
  JS 渲染，收录量与是否免费未核到。做导航时当单品类参考，不当
  通用灵感源。
- [styles.refero.design](http://styles.refero.design) — Refero Styles
  （Beta）：号称 2000+ 真实产品网站的 AI 可读设计系统，每套给颜色、
  字体、间距、组件与可喂 Cursor / Claude Code / Codex 的 DESIGN.md，
  免费可浏览。它自述为 Refero 生成的记录、非官方品牌规范。

可迁移：Refero 与 design-vault 同赛道，量大但为机器扒站生成的 token
表；vault 是人工原则 + 控件 + 手感验证。只学两点——DESIGN.md 字段
组织（颜色按功能命名 canvas / surface / selected / action，不按色值
命名）、当竞品标尺对照字段完备度。不把它的品牌风格包当 vault 皮肤
原样搬：那是原产品的脸，引用时 credit 原产品与 Refero 的整理。
## Magic UI (collected 2026-12-20)

- @drlelichau (https://x.com/drlelichau/status/2134366130110169556,
  2026-12-19, 西班牙语帖): Magic UI 是开源 React 动画组件库,
  shadcn/ui 的搭档。2026-12-20 打开首页核对: 自述 150+ 免费开源
  动画组件与特效, React + TypeScript + Tailwind + Motion,
  定位 design engineers 的 UI library。
- [magicui.design](https://magicui.design) — bento 网格、animated
  beam、number ticker、orbiting circles、globe、文字特效等,
  用 shadcn CLI 一条命令装进自己仓库 (copy-in, 代码归自己)。

可迁移: 组件清单当市面需求对照——哪些微交互被反复需要
(bento / beam / ticker 在列), vault 选控件时可参照热度排序。
边界: 它是 React 组件 copy-in，vault 落的是风格 + 手感规则；组件
代码可以读来拆手感，但不把代码文件搬进 vault。原帖亦提醒重数据
dashboard 不适用, 多数组件显多余, landing / 营销页才是其主场。
引用时 credit Magic UI 与原作者。
## X 书签第一批 (collected 2026-12-22)

从用户 X 书签 280 条筛选出的第一批 8 条，免费/付费口径 2026-12-22
逐条核过。dinggao 与 ScreenBench 均非全免费，边界标在条目里，
不要当免费资源推荐。

- **komako 100 条移动端交互动效库** — @komako2026
  (https://x.com/komako2026/status/2133846278346060093): 开源
  （GitHub komako-workshop），真机 60fps 实录、66 条网页试玩、
  一键复制给 agent。学：复刻选题池 + 真机实录作验收对照。
  不学：不把 SwiftUI/Expo 代码文件搬进 vault；代码可读来拆机关，
  vault 落的是机关与手感。
- [dinggao.design](https://dinggao.design/) — @VaneAILab
  (https://x.com/VaneAILab/status/2132354784669880427): Apple 风格
  微交互库，**PAID 为主**：12 件免费 MIT，其余 Pro（$9/月、
  $39/年、$49 买断，件数官网口径在涨）。学：免费 12 件的单文件
  HTML 机关、圆环/光圈品类。不学：Pro 源码不复制进 vault，只作
  试玩与拆手感参考。
- **ScreenBench** — @DZhao63405
  (https://x.com/DZhao63405/status/2132447609583554619): 开源免费版
  MIT，29 套多屏设计系统 + 8 个微动效；Pro 一次性 ¥99 / $14.90
  解锁全部。定版：收参考（免费版），不复刻、不买 Pro。
  学：多屏成套 tokens.css + guide.md 的组织法。
  不学：不把它的风格包当 vault 皮肤原样搬。
- **Kubai 999 Design Tips 系列** — @Kubai087
  (https://x.com/Kubai087/status/2132276886772269225): 030 流式文字 /
  032 滚动条 / 033 布局三条。学：参数化 Playground 调手感的
  方法论，与 vault 手感验收规矩互补。不学：数值不原样照搬，
  量完写成自己的参数。
- [antonia-design-repo.vercel.app](https://antonia-design-repo.vercel.app/)
  — @antoniayly
  (https://x.com/antoniayly/status/2134996004651016570): 自用 design
  library，68 条、24 标签、三维标签（CATEGORY/FORMAT/TRAIT）、
  本地归档四件套。学：书签库的分类与归档组织法。
  不学：内容不搬，只借分类与归档法。
- **HTML Canvas 原型对照工具** — @t20000622yy
  (https://x.com/t20000622yy/status/2134248654336573615): 多版 HTML
  原型并排看差异，正合本地 agent 迭代。未核许可前不装、不把代码
  文件搬进库。
- **设计系统资源站合集** — @Abmankendrick
  (https://x.com/Abmankendrick/status/2132050646333362402):
  thedesignsystem.guide 等 6 站，免费知识库 + 付费课程混合。
  学：补参考清单的设计系统维度。不学：课程不买。
- **观默玻璃时钟 WebGL** — @guanmo_ai
  (https://x.com/guanmo_ai/status/2132386358450930061): 静态底图 +
  实时重照明的氛围单页。只作氛围参考，不进生产控件。
- **Panache** — SXP-Simon
  (https://github.com/SXP-Simon/Panache): AGPL-3.0 桌面应用，
  纸张/墨水/版式三套主题，把笔记、LaTeX 公式、表格排成手写
  页面，经本地 MCP 让 AI 助手参与排版。学：纸面质感与手写
  版式的可见设计元素、主题三件套的组织法。
  不学：AGPL 代码文件不搬进库（可读来拆纸面与版式做法），只借设计。

## デザインのこと designnokoto.com (collected 2026-12-27)

- [designnokoto.com](https://designnokoto.com/)（デザインのこと｜PCとスマホで見るWebデザインギャラリー）
  — **FREE**，免登录可浏览与本地收藏。2026-12-27 实测核对：收录约
  **4,200+ 日式官网案例**（站内统计 4,203 条：PC 2,102 / SP 2,101），
  主打「PC 与手机双视图对照 + 人工编辑看点短评」。不进 `styles/index.tsv`，
  作为日系官网审美与交互结构检索源。

筛选与结构要点：

- **四维多条件组合筛选**：**12 种配色**、**10 种氛围/调性**（シンプル /
  やさしい温柔 / かわいい / ポップ / おしゃれ / クール / さわやか /
  しっかり / 海外 / 和風）、**12 种技术与动效标签**（Webフォント /
  スクロール / アニメーション / イラスト等）、**31 种行业分类**；并额外
  提供「看点关键词胶囊」（`手書き風`手绘 / `レトロ`复古 / `線画` / `明朝` /
  `パステル` / `水彩` / `筆文字` / `余白`）。
- **PC / SP 双模式独立浏览与原位速览**：网格顶部直接切换 PC（450×375）
  与 SP（450×800）缩略图比例；点击卡片「デザインをさっと見る」可在当前页
  弹窗内切换 PC / 手机分段长截图，不丢失列表滚动位置。
- **「みどころ日和」纯文字看点流（`/midokoro`）**：每条官网都附带人工
  提炼的一句话设计看点，单独聚合成带 **3 色点色板签** 的对话气泡墙，
  先按设计思路与色调逛灵感，再决定是否点开原站。

可迁移：

- **3 色点极简色板签** + **看点关键词胶囊**（温柔/复古/手绘/留白/明朝等
  感性词桥接刚性分类），非常适合补强 `design-vault` 筛选体验。
- **纯文字看点气泡发现流**，与本库「先选气质再看图」的工作流同构。
- 边界：属日系编辑感画廊参考与灵感检索源——筛选与看点组织可以看、
  可以借；不把它的 WordPress 主题样式、吉祥物插画或被收录官网的素材
  文件搬进库。

怎么用（给日系页面找参考时）：

- **先对标签**：中文需求对到站方已有标签，氛围 1-2 个 + 配色 1 组 +
  行业/页面类型。对译：温柔=やさしい、简洁=シンプル、可爱=かわいい、
  活泼=ポップ、时髦=おしゃれ、酷=クール、清爽=さわやか、稳重=しっかり、
  和风=和風、海外风=海外；复古=レトロ、手绘=手書き風、留白=余白、
  明朝=明朝、水彩=水彩、线稿=線画、毛笔=筆文字、粉彩=パステル 是
  关键词胶囊。站上没有对应词就取最接近的并说明差距，不硬凑。
- **挑 3-5 个气质最对的**，只看画面和看点短评；点开 PC / SP 双视图
  对照，手机版常是另一套构图，不是等比缩小。
- **拆风格，不拆元素**：先一句话说清它靠什么成立，再写真正起作用的
  抓手——构图（留白把视线推向哪、纵排横排怎么分工）、配色比例（底色
  占多少、强调色只出现在哪、饱和度给了谁）、字体角色（明朝/手写/粗黑
  各承担什么）、画风质感（线条手感、平涂还是水彩、人物比例、纸纹/
  噪点）、动效（什么在动、什么故意不动、节奏怎么断）。哪层不突出就
  不写，不必填满；带走的是换个题材还成立的规律——插画、文案、版式
  细节可以看、可以量，但不原样搬走。
- **每个留一张参考卡**：气质一句话 + 学什么 / 不学什么 / 映射到本项目
  的一句决定。喂本地 agent 时保持瘦：一目标、一参考、少约束、手感验收。
- **收录与边界**：看和量都可以——截图、开 PC / SP 对照、读 DOM/CSS
  量尺寸取色、看插画和文案怎么起作用，都是拆风格的必要步骤；落库的
  只留规律与数值：缩略图 + 原站链接 + 站名/作者署名 + 氛围配色标签 +
  自己写的一句描述。不把原图/插画/文案/源码文件搬进本库，不冒充原创；
  内核值得留的，按常规提炼成 `styles/<slug>/DESIGN.md` 并署名原站，
  不把整站配色原样搬。
