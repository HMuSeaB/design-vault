/* ==========================================================================
   HMuSeaB 2026 Portfolio — Interactive Kernel
   - Live Dialkit Semi-Implicit Euler Spring Engine + Step-Response Scope
   - Velocity-Coupled Web Audio Ratchet Foley (opt-in, gesture-unlocked)
   - Precision Vernier Scroll Ruler (drag-to-scrub + chapter jump)
   - 5 Live Project Mechanism Slices + Zero-Reload ZH/EN Dictionary
   ========================================================================== */
(function () {
  "use strict";

  var root = document.documentElement;

  /* ------------------------------------------------------------------------
     0. Central Profile & State Config (Edit here to customize identity)
     ------------------------------------------------------------------------ */
  var savedSoundPref = null;
  try { savedSoundPref = localStorage.getItem("pf-sound"); } catch (_) {}

  var state = {
    k: 280,
    c: 19,
    pitchMul: 1.0,
    preset: "bouncy",
    lang: root.dataset.lang === "en" ? "en" : "zh",
    theme: root.dataset.theme === "dark" ? "dark" : "light",
    skin: root.dataset.skin || "flexoki",
    soundOn: savedSoundPref !== "0",
    p1Count: 119,
    p1Hex: "#378DA3",
    p1Rgb: [55, 141, 163],
    p1Tinted: false,
    p1Sealed: false,
    p2Quiet: true,
    p2DetailOpen: false,
    p3Cmd: "sessions",
    p4RowPurged: [false, false, false]
  };

  /* Align with Design Vault's data-motion="full" guard so Windows desktop
     "Animate controls and elements = Off" does not silently kill springs. */
  function prefersReducedMotion() {
    if (window.DVMicroControls && typeof window.DVMicroControls.isMotionMuted === "function") {
      return window.DVMicroControls.isMotionMuted();
    }
    var mode = root.dataset.motion;
    if (mode === "off") return true;
    if (mode === "full" || !mode) return false;
    return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  /* ------------------------------------------------------------------------
     1. Bilingual Dictionary (Zero-Reload ZH / EN)
     ------------------------------------------------------------------------ */
  var I18N = {
    zh: {
      "nav.edition": "2026 · 作品档案",
      "nav.overview": "概览",
      "nav.worlds": "实景画廊",
      "nav.games": "游艺台",
      "nav.work": "代表作",
      "nav.craft": "工程准则",
      "nav.colophon": "年终跋",
      "hero.cta.dialkit": "校准台 · Dialkit",
      "worlds.title": "实景画廊与手作实验",
      "worlds.hint": "滑过卡片染入环境主色 · 点击先轻窥实景再直达全屏",
      "worlds.expHint": "单文件零依赖随机手作：青瓷、纸孔、翻牌、水榭 3D 与版式实验",
      "games.title": "微型游艺台",
      "games.hint": "零依赖单文件原创小游戏 · 站内即点即玩，亦支持独立全屏",
      "games.play": "即刻开玩",
      "games.standalone": "独立全屏 ↗",
      "games.modal.reload": "重开",
      "games.modal.loading": "载入游艺机台…",
      "games.strung.badge": "五声拨弦 · 物理折射",
      "games.strung.title": "引弦 · STRUNG",
      "games.strung.desc": "按住拖出紧绷琴弦，借弦折射弹珠并按弦长奏响 D 大调五声泛音；拉弦时自动放慢时间，提前布下多根弦可触发连续折弦连击。",
      "games.strung.t1": "一划布弦",
      "games.strung.t2": "拉弦慢镜",
      "games.strung.t3": "素笺 × 黑漆",
      "games.tumbler.badge": "机械剖面 · 声学盲解",
      "games.tumbler.title": "听锁 · TUMBLER",
      "games.tumbler.desc": "零 Canvas、零计时、纯 SVG 精密机械弹子锁剖面。凭推阻与微弱应力线摸出绑定顺序，听清剪切线咔嗒顿点顺势松手，高阶锁含工字防盗弹子。",
      "games.tumbler.t1": "零 Canvas",
      "games.tumbler.t2": "螺旋弹簧形变",
      "games.tumbler.t3": "工字防盗弹子",
      "games.overprint.badge": "孔版叠色 · 光学套准",
      "games.overprint.title": "套印 · OVERPRINT",
      "games.overprint.desc": "零 Canvas、零 SVG，纯 DOM 与 CSS multiply 减色叠印。拖动并旋转群青、朱红、姜黄三块色版套准目标样张，看四角十字从错色收敛至吻合。",
      "games.overprint.t1": "纯 CSS 减色叠印",
      "games.overprint.t2": "四角套准十字",
      "games.overprint.t3": "日光棉纸 × 暗室透台",
      "games.nodal.badge": "实时着色器 · 声学谐振",
      "games.nodal.title": "驻波 · NODAL",
      "games.nodal.desc": "实时 WebGL2 GLSL 克拉尼声学振板与连续谐波共振。拖动振板调谐 (m, n) 驻波频率，让石英沙脊同时穿过全部星标，听杂音收敛为纯净和弦。",
      "games.nodal.t1": "WebGL2 片元驻波",
      "games.nodal.t2": "连续谐波声场",
      "games.nodal.t3": "玄铜 × 素石振板",
      "hero.kicker": "DESIGN ENGINEERING · 界面手艺与原生工具",
      "hero.subtitle": "打磨有连续物理手感的界面系统，与零冗余的本地开发者工具。不抽紫蓝渐变盲盒，所有色彩、阻尼与边界皆可量化验证。",
      "hero.stat1.label": "量化设计规范",
      "hero.stat1.unit": "套 (含 5 套原创)",
      "hero.stat2.label": "连续弹簧微控件",
      "hero.stat2.unit": "件 · 0% 空闲 CPU",
      "hero.stat3.label": "2026 自研作品与工具",
      "hero.stat3.unit": "件 · Go / C# / Web",
      "hero.cta.work": "检阅 2026 代表作",
      "hero.cta.vault": "打开 Design Vault 画廊",
      "hero.reel.title": "个人视觉宇宙 · 76 秒五幕动态实录",
      "hero.reel.watch": "播放正片 ↗",
      "hero.reel.modalTitle": "DESIGN VAULT · 2026 SHOWREEL",
      "hero.reel.release": "GitHub Release ↗",
      "hero.reel.fbTitle": "视频资源尚未到达或正在加载",
      "hero.reel.fbDesc": "正片托管于 GitHub Release（showreel-2026），以保持代码仓库零体积膨胀。若尚未上传 MP4 资产，请先发布 Release 或点击下方访问发布页。",
      "hero.reel.retry": "重新加载视频",
      "hero.reel.openRelease": "前往 GitHub Release ↗",
      "dial.title": "全站弹簧与棘轮拟音调参台",
      "dial.soundArm": "点按激活棘轮音效",
      "dial.soundOff": "棘轮音效：关",
      "dial.soundOn": "棘轮音效：开",
      "dial.pluckHint": "点击轨道或拖拽滑块实测当前阻尼回弹 →",
      "dial.stiffness": "刚度 Stiffness (k)",
      "dial.damping": "阻尼 Damping (c)",
      "dial.pitch": "刻度音高 Foley Pitch",
      "work.title": "七件自研作品与可玩机制切片",
      "work.filter.all": "全部 (7)",
      "work.filter.craft": "设计系统与手感",
      "work.filter.systems": "原生工具链",
      "work.filter.private": "私仓架构切片",
      "p1.desc": "把在 X 上收集的好设计拆解为精确的数值规范（DESIGN.md），拒绝大模型随机糊出紫蓝渐变。内置 119 套风格、原创 Gouache 水粉画室体系、12 套双明暗皮肤，以及 64 件零依赖连续弹簧微控件与无音频文件 Web Audio 拟音内核。",
      "p1.s1.k": "规范校验",
      "p1.s1.v": "audit_demos.py 自动比对生成页与 DESIGN.md 令牌零漂移",
      "p1.s2.k": "双动效分治",
      "p1.s2.v": "yu1dot CSS 时间线与 Guanmo 半隐式欧拉弹簧严格隔离",
      "p1.link.gallery": "交互画廊 Gallery",
      "p1.link.controls": "64 件微控件工作台",
      "p1.slice.tag": "LIVE SLICE · 水粉混色、滚轮计数与滑动封箱",
      "p1.mixHint": "颜料混合 · 点击复制",
      "p1.copied": "已复制色值 ",
      "p1.tintPage": "染入全站强调色",
      "p1.tintReset": "已染全站 · 恢复默认",
      "p1.stampWait": "待盖印",
      "p1.counterLabel": "规范计数滚轮",
      "p1.sealIdle": "向右拖到底：加盖 2026 封箱印记 →",
      "p1.sealDone": "已加盖 2026 封箱印 · 点击此处揭除重盖",
      "pw.title": "一张纸 × 一扇窗",
      "pw.desc": "两件共享记忆的零依赖情感交互双联作。在「一张纸」里用真实水彩混色与清水晕染涂抹情绪、写下并放飞一句心事；转身推开「一扇窗」，在无缝循环电车与雨夜书房中擦拭雾气、坐一站过隧道领实体硬券，今日画纸还会悄悄映在窗边相框里。",
      "pw.s1.k": "双页记忆桥接",
      "pw.s1.v": "同源 localStorage 静默同步当日水彩缩略图与乘车票根，双向可追溯",
      "pw.s2.k": "离线电影底座",
      "pw.s2.v": "自研 Python + OpenCV + ffmpeg 无缝循环 MP4 引擎与实时 Web Audio 声景",
      "pw.link.window": "推开「一扇窗」",
      "pw.link.paper": "铺开「一张纸」",
      "pw.slice.tag": "LIVE DIPTYCH · 三幕实景与画纸记忆联结",
      "pw.scene.whale": "白昼 · 鲸鱼电车",
      "pw.scene.train": "深夜 · 通勤慢车",
      "pw.scene.room": "雨夜 · 阁楼书房",
      "pw.tab.whale": "鲸鱼电车",
      "pw.tab.train": "深夜铁道",
      "pw.tab.room": "雨夜书房",
      "pw.openWindow": "进入此幕",
      "pw.paperCard": "今日画纸",
      "pw.paperHint": "去涂几笔颜色",
      "pw.paperSynced": "已同步当日画作",
      "pn.title": "旧城以北 · North",
      "pn.desc": "零构建、零外部贴图与模型依赖的三维文学天色空间。单画布一镜到底串联「人间檐下 → 文艺之路 → 天空之城」三层空间纵深：实时按真实经纬度解算 NOAA 晨昏交界线，云上浮岛以屏幕空间 RGB 微色散折射呈现书签晶簇，并支持「旧城墨灰 / 梦核晴澜」双风格切换。",
      "pn.s1.k": "天文晨昏引擎",
      "pn.s1.v": "片元着色器逐像素反算经纬度太阳高度角，呈现 20° 经度真实昼夜光带",
      "pn.s2.k": "折光与拟音",
      "pn.s2.v": "uBehind 双遍屏幕空间折光 + 1px 双细线银棱 + 纯合成风竹/冰晶音效",
      "pn.link.enter": "进入「旧城以北」",
      "pn.link.src": "源码与说明",
      "pn.slice.tag": "LIVE SLICE · 三层纵深与双风格切换",
      "pn.tier.h0": "h = 0 · 人间檐下",
      "pn.tier.h1": "h = 1 · 晨昏测绘",
      "pn.tier.h2": "h = 2 · 天空之城",
      "pn.tab.h0": "h=0 人间檐下",
      "pn.tab.h1": "h=1 晨昏测绘",
      "pn.tab.h2": "h=2 天空之城",
      "pn.cap.h0": "六座书中城市实时太阳天色 · 飞檐灯笼与水波倒影",
      "pn.cap.h1": "2048px 程序化大地测绘 · 跨越 20° 经度实时晨昏线",
      "pn.cap.h2": "uBehind 色散折光浮岛 · 双细线银棱 · 晶簇星环",
      "pn.style.slate": "墨灰",
      "pn.style.dream": "梦核",
      "pn.open": "进入空间",
      "badge.private": "04 · PRIVATE TOOL · 脱敏切片",
      "p2.title": "HmuControl & 高密度控制台降噪",
      "p2.desc": "个人多云算力、命名隧道与定时编排的统一控制平面（两张单源表治理全盘配置）；并针对工具后台常见的“满屏同等字重彩色按钮”完成三控件降噪重构。",
      "p2.slice.tag": "LIVE DIFF · 拨动对比降噪前后层级",
      "p2.before": "重构前：吵闹",
      "p2.after": "重构后：克制",
      "p2.banner": "提示：所有节点巡检正常！请及时查看下方列表操作按钮！",
      "p2.tab1": "全部节点 (3)",
      "p2.tab2": "隧道网关",
      "p2.tab3": "定时任务",
      "p2.act1": "全部展开",
      "p2.act2": "导出配置",
      "p2.exported": "✓ 已复制 3 条节点脱敏快照至剪贴板",
      "p3.desc": "跨平台开发者工作区协同单文件套件：连接多端本地开发环境，支持历史会话跨 IDE 归档导出、配置无损迁移与本地开发调试代理。",
      "p3.syncIdle": "执行校验",
      "p3.syncBusy": "校验中...",
      "p3.syncDone": "零漂移通过",
      "p4.desc": "Windows 高负载开发环境空间守护套件：专攻 Dism++ 盲区（着色器缓存与现代编译产物治理）、活跃 IDE 进程句柄防误杀保护，以及幽灵代理穿透自愈。",
      "p4.guardLabel": "活跃句柄防误杀锁",
      "p4.lockedName": "活跃 Agent IDE 代理与符号缓存 [保护中]",
      "p4.unlockedName": "活跃 Agent IDE 代理与符号缓存 [未锁定]",
      "p4.purgeBtn": "一键安全净化",
      "p4.resetBtn": "重新扫描",
      "p5.desc": "从 Python 重写至 Go 的零服务器每日简报引擎：Goroutine 并发抓取全球 RSS 与热榜 JSON，结合 Jev 认知模型并发评分剔除营销水文、跨日持久化去重与 URL 追踪参数深度剥离，同时支持 Wails 桌面管理端。",
      "p5.threshLabel": "Jev 认知评分阈值",
      "p5.item1": "Go 1.24 Swiss Tables map 内存开销与吞吐基准实测",
      "p5.item2": "Web Audio 零采样文件合成 UI 机械棘轮音效的滤波参数笔记",
      "p5.item3": "WinUI 3 无黑框后台进程与命名管道单实例唤醒实践",
      "p5.item4": "震惊！年底必看的十大 AI 颠覆行业趋势盘点（含推广链接）",
      "p5.item5": "某热搜话题连续第 4 天重复发酵（命中跨日去重指纹）",
      "p5.tagNoise": "营销水文",
      "p5.tagDup": "重复轰炸",
      "craft.title": "三条不妥协的手艺边界",
      "craft.c1.title": "量化令牌优于提示词盲盒",
      "craft.c1.body": "用精确的色值阶梯、字重对比、支点坐标（transform-origin）与 Never 清单锁死设计边界；所有生成页由脚本自动回归核对，拒绝“看着差不多”的紫蓝渐变塑料感。",
      "craft.c2.title": "连续物理速度继承与零空闲开销",
      "craft.c2.body": "全站几何运动只走 transform 与 opacity，由 dt 限幅的半隐式欧拉弹簧积分器驱动：连点中途折返无跳帧，收敛后立即停止 rAF 循环，保持 0% 空闲 CPU 占用并原生尊重减弱动态偏好。",
      "craft.c3.title": "单源配置与单 Accent 降噪",
      "craft.c3.body": "无论是多云控制平面的两张 JSON 事实表，还是高密度后台界面的“仅峰值与主焦点上色”，都坚持把重复噪音砍到最少——让真正重要的状态一眼浮现。",
      "colo.title": "写在 2026 的最后一周",
      "colo.prose": "每到年底总容易陷入“今年好像什么都没做出来”的错觉——因为平时写下的工具、调顺的弹簧参数和拆解的百来套设计规范，都安静地散落在终端与本地目录里。把它们擦干净摆进同一间展柜，给这一年画个利落的句号，然后轻装去往 2027。",
      "colo.m1.k": "构建栈",
      "colo.m2.k": "物理与声音",
      "colo.m3.k": "色板真源",
      "colo.m4.k": "联系与主页",
      "colo.backTop": "回到顶部"
    },
    en: {
      "nav.edition": "2026 · ARCHIVE",
      "nav.overview": "Overview",
      "nav.worlds": "Live Worlds",
      "nav.games": "Games",
      "nav.work": "Selected Work",
      "nav.craft": "Principles",
      "nav.colophon": "Colophon",
      "hero.cta.dialkit": "Dialkit Bench",
      "worlds.title": "Live Visual Worlds & Studio Sketches",
      "worlds.hint": "Hover to wash ambient tint · Click to light-peek before entering full view",
      "worlds.expHint": "Six zero-dependency single-file experiments: celadon, paper wind, split-flap, 3D pavilion & editorial tools",
      "games.title": "Playable Mini Games",
      "games.hint": "Zero-dependency single-file original games · Play inline or open full screen",
      "games.play": "Play Now",
      "games.standalone": "Full Screen ↗",
      "games.modal.reload": "Reload",
      "games.modal.loading": "Loading cabinet…",
      "games.strung.badge": "PENTATONIC · DEFLECTION",
      "games.strung.title": "STRUNG · Acoustic Deflection",
      "games.strung.desc": "Drag taut silk strings to deflect a brass marble into shrinking vermilion rings. Each string rings in D-major pentatonic pitch by length, with slow-motion aiming and multi-bounce combos.",
      "games.strung.t1": "One-Stroke Strings",
      "games.strung.t2": "Slow-Mo Aim",
      "games.strung.t3": "Paper × Lacquer",
      "games.tumbler.badge": "SVG CUTAWAY · ACOUSTIC",
      "games.tumbler.title": "TUMBLER · Pin Lockpicking",
      "games.tumbler.desc": "Zero-canvas, zero-timer pure SVG cutaway pin-tumbler lock. Feel binding-pin resistance and stress lines, release on the crisp shear-line click, and beat spool-pin false sets.",
      "games.tumbler.t1": "Zero Canvas",
      "games.tumbler.t2": "Helical Springs",
      "games.tumbler.t3": "Spool False Sets",
      "games.overprint.badge": "CSS MULTIPLY · RISO",
      "games.overprint.title": "OVERPRINT · Risograph",
      "games.overprint.desc": "Zero-canvas, zero-SVG pure CSS multiply Risograph registration puzzle. Drag and rotate Cobalt, Vermilion, and Ochre plates until the corner crosshairs converge.",
      "games.overprint.t1": "CSS Multiply Ink",
      "games.overprint.t2": "Optical Crosshairs",
      "games.overprint.t3": "Paper × Light Table",
      "games.nodal.badge": "GLSL SHADER · CYMATICS",
      "games.nodal.title": "NODAL · Chladni Plate",
      "games.nodal.desc": "Real-time WebGL2 GLSL Chladni acoustic plate with harmonic audio. Drag to tune (m, n) standing waves until quartz sand ridges lock every beacon into pure consonance.",
      "games.nodal.t1": "WebGL2 GLSL Field",
      "games.nodal.t2": "Harmonic Drone",
      "games.nodal.t3": "Obsidian × Alabaster",
      "hero.kicker": "DESIGN ENGINEERING · CRAFT & TOOLS",
      "hero.subtitle": "Building interfaces with continuous physical feel and zero-bloat native developer tools. No purple-gradient prompt lottery—every token, damping curve, and boundary is quantified and verified.",
      "hero.stat1.label": "Quantified Specs",
      "hero.stat1.unit": "styles (5 original)",
      "hero.stat2.label": "Spring Controls",
      "hero.stat2.unit": "units · 0% idle CPU",
      "hero.stat3.label": "2026 Shipped Works",
      "hero.stat3.unit": "items · Go / C# / Web",
      "hero.cta.work": "Explore 2026 Work",
      "hero.cta.vault": "Open Design Vault Gallery",
      "hero.reel.title": "Visual Universe · 76s 5-Act Showreel",
      "hero.reel.watch": "Watch Reel ↗",
      "hero.reel.modalTitle": "DESIGN VAULT · 2026 SHOWREEL",
      "hero.reel.release": "GitHub Release ↗",
      "hero.reel.fbTitle": "Showreel Stream Unavailable",
      "hero.reel.fbDesc": "Hosted on GitHub Releases (showreel-2026) to keep the repository lightweight. Upload the MP4 asset to the release or open the release page below.",
      "hero.reel.retry": "Retry Stream",
      "hero.reel.openRelease": "Open GitHub Release ↗",
      "dial.title": "Live Spring & Ratchet Foley Tuner",
      "dial.soundArm": "Click to Arm Foley",
      "dial.soundOff": "Foley: Off",
      "dial.soundOn": "Foley: On",
      "dial.pluckHint": "Click rail or drag puck to feel live damping →",
      "dial.stiffness": "Stiffness (k)",
      "dial.damping": "Damping (c)",
      "dial.pitch": "Foley Pitch",
      "work.title": "Seven Self-Built Works & Live Slices",
      "work.filter.all": "All (7)",
      "work.filter.craft": "Design & Feel",
      "work.filter.systems": "Native Tooling",
      "work.filter.private": "Private Architecture",
      "p1.desc": "Curated web designs distilled into exact numerical DESIGN.md specs so AI stops inventing purple-blue gradients. Ships 119 styles, the original Gouache Atelier system, 12 light/dark skins, and 64 zero-dependency spring micro-controls with procedural Web Audio foley.",
      "p1.s1.k": "Spec Audit",
      "p1.s1.v": "audit_demos.py verifies zero token drift against DESIGN.md",
      "p1.s2.k": "Dual Motion",
      "p1.s2.v": "Strict split between CSS timelines and Euler spring physics",
      "p1.link.gallery": "Live Gallery",
      "p1.link.controls": "64-Control Workbench",
      "p1.slice.tag": "LIVE SLICE · PIGMENT MIX, DIGIT ROLL & SEAL",
      "p1.mixHint": "Mixed Swatch · Copy Hex",
      "p1.copied": "Copied ",
      "p1.tintPage": "Tint Page Accent",
      "p1.tintReset": "Page Tinted · Reset",
      "p1.stampWait": "UNSEALED",
      "p1.counterLabel": "Spec Counter",
      "p1.sealIdle": "Slide right to stamp the 2026 archive seal →",
      "p1.sealDone": "2026 Seal Stamped · Click track to unseal",
      "pw.title": "A Sheet of Paper × A Window",
      "pw.desc": "An emotional UI diptych with zero dependencies and shared memory. Paint watercolor emotions and release a thought on Paper; step over to Window to wipe fogged glass, ride a slow train through a tunnel for a printed ticket, and see today's painting framed beside the window.",
      "pw.s1.k": "Memory Bridge",
      "pw.s1.v": "Same-origin localStorage syncs today's watercolor thumbnail and train tickets both ways",
      "pw.s2.k": "Cinemagraph Engine",
      "pw.s2.v": "Custom Python + OpenCV + ffmpeg seamless MP4 loops paired with live Web Audio soundscapes",
      "pw.link.window": "Open A Window",
      "pw.link.paper": "Open A Sheet of Paper",
      "pw.slice.tag": "LIVE DIPTYCH · 3 SCENES & PAPER MEMORY",
      "pw.scene.whale": "Day · Whale Train",
      "pw.scene.train": "Night · Slow Commuter",
      "pw.scene.room": "Rain · Loft Study",
      "pw.tab.whale": "Whale Train",
      "pw.tab.train": "Night Train",
      "pw.tab.room": "Rainy Study",
      "pw.openWindow": "Enter Scene",
      "pw.paperCard": "Today's Paper",
      "pw.paperHint": "Paint a few washes",
      "pw.paperSynced": "Synced from Paper",
      "pn.title": "North · Beyond the Old City",
      "pn.desc": "A zero-build, zero-asset WebGL2 3D literary sky sanctuary. One continuous canvas links three spatial tiers—eaves below, the solar terminator survey map, and a refractive glass Sky City—with real-time NOAA solar lighting and a Slate / Dreamcore dual-style toggle.",
      "pn.s1.k": "Solar Terminator",
      "pn.s1.v": "Fragment shader computes real solar altitude per longitude across a 20° span",
      "pn.s2.k": "Refraction & Foley",
      "pn.s2.v": "Two-pass uBehind dispersion, 1px dual silver hairlines, and procedural Web Audio",
      "pn.link.enter": "Enter North",
      "pn.link.src": "Source & README",
      "pn.slice.tag": "LIVE SLICE · 3 TIERS & DUAL STYLE",
      "pn.tier.h0": "h = 0 · Under the Eaves",
      "pn.tier.h1": "h = 1 · Solar Survey",
      "pn.tier.h2": "h = 2 · Sky City",
      "pn.tab.h0": "h=0 Eaves",
      "pn.tab.h1": "h=1 Survey",
      "pn.tab.h2": "h=2 Sky City",
      "pn.cap.h0": "Six literary cities lit by real-time solar altitude & lantern glow",
      "pn.cap.h1": "2048px procedural survey map with live 20° terminator band",
      "pn.cap.h2": "uBehind refractive glass citadel, dual hairlines & crystal rings",
      "pn.style.slate": "Slate",
      "pn.style.dream": "Dreamcore",
      "pn.open": "Enter Space",
      "badge.private": "04 · PRIVATE TOOL · SANITIZED",
      "p2.title": "HmuControl & Console Declutter",
      "p2.desc": "Unified control plane governing multi-cloud compute, named tunnels, and scheduled jobs from two single-source JSON tables—paired with a 3-primitive UI declutter refactor eliminating loud rainbow button bars.",
      "p2.slice.tag": "LIVE DIFF · TOGGLE BEFORE VS AFTER",
      "p2.before": "Before: Noisy",
      "p2.after": "After: Quiet",
      "p2.banner": "ALERT: All nodes healthy! Please check action buttons in every row below!",
      "p2.tab1": "All Nodes (3)",
      "p2.tab2": "Tunnels",
      "p2.tab3": "Schedulers",
      "p2.act1": "Expand All",
      "p2.act2": "Export JSON",
      "p2.exported": "✓ Copied sanitized 3-node JSON snapshot",
      "p3.desc": "Single-binary cross-platform developer workspace multiplexer in Go: bridges local environments, exports cross-IDE session archives, runs lossless config migrations, and serves a local debug proxy.",
      "p3.syncIdle": "Verify Sync",
      "p3.syncBusy": "Checking...",
      "p3.syncDone": "Zero Drift",
      "p4.desc": "Native Windows developer disk & process guardian (.NET 9 / WinUI 3): targets shader caches and modern build artifacts, locks active Agent IDE process handles against accidental purge, and self-heals ghost proxy states.",
      "p4.guardLabel": "Active Handle Guard",
      "p4.lockedName": "Active Agent IDE Proxy & Symbols [Protected]",
      "p4.unlockedName": "Active Agent IDE Proxy & Symbols [Unlocked]",
      "p4.purgeBtn": "Purge Safe Cache",
      "p4.resetBtn": "Rescan",
      "p5.desc": "Zero-server daily briefing engine rewritten from Python to Go 1.23: concurrent RSS/JSON ingestion, Jev cognitive scoring to filter clickbait noise, cross-day deduplication, tracking-param stripping, and a Wails desktop client.",
      "p5.threshLabel": "Jev Score Cutoff",
      "p5.item1": "Go 1.24 Swiss Tables map memory overhead and throughput benchmarks",
      "p5.item2": "Procedural Web Audio UI ratchet synthesis without sample files",
      "p5.item3": "WinUI 3 zero-console background process & named-pipe activation",
      "p5.item4": "SHOCKING! Top 10 AI trends disrupting everything before 2027 (Sponsored)",
      "p5.item5": "Viral rumour recycled for the 4th consecutive day (Cross-day dup hit)",
      "p5.tagNoise": "Clickbait",
      "p5.tagDup": "Duplicate",
      "craft.title": "Three Non-Negotiable Craft Boundaries",
      "craft.c1.title": "Quantified Tokens Over Prompt Lottery",
      "craft.c1.body": "Lock colour ramps, weight contrast, transform-origin pivots, and Never-lists in machine-checked specs. Automated audits catch token drift before any page ships.",
      "craft.c2.title": "Velocity-Inheriting Springs, 0% Idle CPU",
      "craft.c2.body": "Geometric motion touches only transform and opacity via a dt-clamped semi-implicit Euler integrator: mid-flight reversals never jump, rAF auto-sleeps at rest, and reduced-motion settles immediately.",
      "craft.c3.title": "Single-Source Config & Single-Accent Calm",
      "craft.c3.body": "From governing cloud infra in two JSON tables to reserving accent pigment strictly for the active indicator and peak bar, strip duplicate noise so signal stands out effortlessly.",
      "colo.title": "Written in the Final Week of 2026",
      "colo.prose": "At year's end it is easy to feel like nothing was finished—because the tools you built, the spring curves you tuned, and the hundred design specs you measured live quietly across terminals and local folders. Putting them under one roof closes 2026 cleanly before stepping into 2027.",
      "colo.m1.k": "Stack",
      "colo.m2.k": "Motion & Audio",
      "colo.m3.k": "Token Source",
      "colo.m4.k": "Links",
      "colo.backTop": "Back to top"
    }
  };

  function t(key) {
    var dict = I18N[state.lang] || I18N.zh;
    return dict[key] !== undefined ? dict[key] : key;
  }

  /* One-shot keyframe detent helper (zero idle rAF, respects reduced motion) */
  function pulseDetent(el, cls) {
    if (!el || prefersReducedMotion()) return;
    var name = cls || "is-detent";
    el.classList.remove(name);
    void el.offsetWidth;
    el.classList.add(name);
    clearTimeout(el._pfDetentTimer);
    el._pfDetentTimer = setTimeout(function () {
      el.classList.remove(name);
    }, 240);
  }

  /* ------------------------------------------------------------------------
     2. Live Tunable Semi-Implicit Euler Spring Factory (0% Idle CPU)
     ------------------------------------------------------------------------ */
  function createLiveSpring(initial, render, mulOpts) {
    var n = initial.length;
    var v = initial.slice();
    var target = initial.slice();
    var vel = new Array(n).fill(0);
    var kScale = (mulOpts && mulOpts.kScale) || 1;
    var cScale = (mulOpts && mulOpts.cScale) || 1;
    var kScales = (mulOpts && mulOpts.kScales) || null;
    var cScales = (mulOpts && mulOpts.cScales) || null;
    var epsV = (mulOpts && mulOpts.epsV) || 0.003;
    var epsU = (mulOpts && mulOpts.epsU) || 0.018;
    var raf = 0;
    var last = 0;

    function step(now) {
      raf = 0;
      if (prefersReducedMotion()) {
        for (var r = 0; r < n; r++) {
          v[r] = target[r];
          vel[r] = 0;
        }
        render(v, vel);
        return;
      }

      var dt = Math.min((now - last) / 1000 || 1 / 60, 1 / 30);
      last = now;
      var baseK = state.k * kScale;
      var baseC = state.c * cScale;
      var settled = true;

      for (var i = 0; i < n; i++) {
        var ki = kScales ? baseK * (kScales[i] || 1) : baseK;
        var ci = cScales ? baseC * (cScales[i] || 1) : baseC;
        var acc = (target[i] - v[i]) * ki - vel[i] * ci;
        vel[i] += acc * dt;
        v[i] += vel[i] * dt;
        if (Math.abs(target[i] - v[i]) > epsV || Math.abs(vel[i]) > epsU) {
          settled = false;
        }
      }

      if (settled) {
        for (var j = 0; j < n; j++) {
          v[j] = target[j];
          vel[j] = 0;
        }
      }

      render(v, vel);
      if (!settled) {
        raf = requestAnimationFrame(step);
      }
    }

    function wake() {
      if (prefersReducedMotion()) {
        for (var i = 0; i < n; i++) {
          v[i] = target[i];
          vel[i] = 0;
        }
        render(v, vel);
        return;
      }
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    }

    return {
      set: function (next) {
        var needsWake = false;
        for (var i = 0; i < n; i++) {
          if (next[i] !== undefined) target[i] = next[i];
          if (Math.abs(target[i] - v[i]) > epsV || Math.abs(vel[i]) > epsU) {
            needsWake = true;
          }
        }
        if (needsWake || raf) wake();
      },
      snap: function (next) {
        if (raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
        for (var i = 0; i < n; i++) {
          if (next[i] !== undefined) {
            v[i] = next[i];
            target[i] = next[i];
            vel[i] = 0;
          }
        }
        render(v, vel);
      },
      impulse: function (imp) {
        if (prefersReducedMotion()) return;
        for (var i = 0; i < n; i++) {
          vel[i] += imp[i] || 0;
        }
        wake();
      },
      values: function () { return v.slice(); }
    };
  }

  /* ------------------------------------------------------------------------
     3. Dual-Layer Mechanical Web Audio Ratchet Foley Synthesizer
        (Filtered Escapement Transient + Resonant Oscillator Body)
     ------------------------------------------------------------------------ */
  var audio = (function () {
    var ctx = null;
    var master = null;
    var noiseBuf = null;
    var gestureArmed = false;
    var lastScrollClick = 0;

    function ensureGraph() {
      if (!state.soundOn) return null;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) {
        ctx = new AC();
        if ("onstatechange" in ctx) {
          ctx.onstatechange = function () { syncSoundUI(); };
        }
        var comp = ctx.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.knee.value = 12;
        comp.ratio.value = 4;
        comp.attack.value = 0.002;
        comp.release.value = 0.09;
        comp.connect(ctx.destination);
        master = comp;

        /* Pre-build 60ms decaying white-noise buffer for crisp mechanical clicks */
        var len = Math.max(1, Math.floor(ctx.sampleRate * 0.06));
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        var ch = noiseBuf.getChannelData(0);
        for (var i = 0; i < len; i++) {
          var env = Math.pow(1 - i / len, 2.6);
          ch[i] = (Math.random() * 2 - 1) * env;
        }
      }
      return ctx;
    }

    function withRunningCtx(fn) {
      var c = ensureGraph();
      if (!c) return;
      if (c.state === "running") {
        fn(c, c.currentTime);
      } else if (c.state === "suspended") {
        c.resume().then(function () {
          syncSoundUI();
          if (state.soundOn && c.state === "running") {
            fn(c, c.currentTime);
          }
        }).catch(function () {});
      }
    }

    function scheduleTone(c, t0, fStart, fEnd, dur, gainPeak, oscType) {
      var pm = state.pitchMul;
      var osc = c.createOscillator();
      var gain = c.createGain();
      osc.type = oscType || "triangle";
      osc.frequency.setValueAtTime(Math.max(40, fStart * pm), t0);
      if (fEnd && fEnd !== fStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, fEnd * pm), t0 + dur);
      }
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(gainPeak, t0 + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain);
      gain.connect(master || c.destination);
      osc.start(t0);
      osc.stop(t0 + dur + 0.015);
    }

    function scheduleClickNoise(c, t0, dur, centerHz, q, gainPeak) {
      if (!noiseBuf) return;
      var pm = state.pitchMul;
      var src = c.createBufferSource();
      src.buffer = noiseBuf;
      var flt = c.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.setValueAtTime(Math.min(7500, Math.max(300, centerHz * pm)), t0);
      flt.Q.setValueAtTime(q || 2.4, t0);
      var gain = c.createGain();
      gain.gain.setValueAtTime(gainPeak, t0);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(flt);
      flt.connect(gain);
      gain.connect(master || c.destination);
      src.start(t0);
      src.stop(t0 + dur + 0.01);
    }

    return {
      isReady: function () {
        return gestureArmed || !!(ctx && ctx.state === "running");
      },
      primeFromGesture: function () {
        gestureArmed = true;
        if (!state.soundOn) return;
        var c = ensureGraph();
        if (c && c.state === "suspended") {
          c.resume().then(function () {
            syncSoundUI();
          }).catch(function () {});
        }
        syncSoundUI();
      },
      scrollTick: function (speedPxPerSec, isMajor) {
        if (!state.soundOn) return;
        var nowMs = performance.now();
        if (nowMs - lastScrollClick < 36) return;
        lastScrollClick = nowMs;
        var norm = Math.min(1, Math.max(0, speedPxPerSec / 2400));
        withRunningCtx(function (c, t0) {
          var clickHz = (isMajor ? 2550 : 2050) + norm * 950;
          var clickVol = (isMajor ? 0.24 : 0.16) * (0.82 + norm * 0.28);
          scheduleClickNoise(c, t0, 0.014, clickHz, 2.5, clickVol);

          var f0 = (isMajor ? 980 : 760) + norm * 360;
          var f1 = (isMajor ? 340 : 265) + norm * 120;
          var bodyVol = (isMajor ? 0.17 : 0.11) * (0.8 + norm * 0.3);
          scheduleTone(c, t0, f0, f1, 0.028, bodyVol, "triangle");
        });
      },
      tap: function () {
        if (!state.soundOn) return;
        withRunningCtx(function (c, t0) {
          scheduleClickNoise(c, t0, 0.015, 2400, 2.2, 0.20);
          scheduleTone(c, t0, 740, 245, 0.036, 0.16, "triangle");
        });
      },
      cordPreClick: function () {
        if (!state.soundOn) return;
        withRunningCtx(function (c, t0) {
          scheduleClickNoise(c, t0, 0.01, 3400, 3.2, 0.095);
          scheduleTone(c, t0, 1460, 1080, 0.016, 0.055, "sine");
        });
      },
      toggleOn: function () {
        if (!state.soundOn) return;
        withRunningCtx(function (c, t0) {
          /* Crisp 3-detent mechanical ratchet preview so activation is unmistakable */
          scheduleClickNoise(c, t0, 0.014, 2100, 2.4, 0.20);
          scheduleTone(c, t0, 560, 320, 0.032, 0.15, "triangle");

          scheduleClickNoise(c, t0 + 0.055, 0.014, 2600, 2.4, 0.22);
          scheduleTone(c, t0 + 0.055, 740, 420, 0.034, 0.17, "triangle");

          scheduleClickNoise(c, t0 + 0.11, 0.016, 3100, 2.2, 0.25);
          scheduleTone(c, t0 + 0.11, 980, 560, 0.045, 0.20, "sine");
        });
      },
      droplet: function () {
        if (!state.soundOn) return;
        withRunningCtx(function (c, t0) {
          scheduleTone(c, t0, 330, 860, 0.095, 0.20, "sine");
          scheduleClickNoise(c, t0, 0.012, 1650, 2.8, 0.12);
        });
      },
      seal: function () {
        if (!state.soundOn) return;
        withRunningCtx(function (c, t0) {
          scheduleClickNoise(c, t0, 0.035, 1150, 1.5, 0.28);
          scheduleTone(c, t0, 195, 54, 0.14, 0.28, "triangle");
        });
      }
    };
  })();

  function syncSoundUI() {
    var pill = document.getElementById("pf-sound-pill");
    var vBtn = document.getElementById("pf-vernier-sound-btn");
    var lbl = document.getElementById("pf-sound-label");
    var ready = audio.isReady();
    var activeVisual = state.soundOn && ready;
    if (pill) {
      pill.setAttribute("aria-checked", state.soundOn ? "true" : "false");
      pill.classList.toggle("is-armed", state.soundOn && !ready);
    }
    if (vBtn) vBtn.setAttribute("aria-pressed", activeVisual ? "true" : "false");
    if (lbl) {
      lbl.textContent = !state.soundOn
        ? t("dial.soundOff")
        : (ready ? t("dial.soundOn") : t("dial.soundArm"));
    }
    if (window.DVMicroControls && window.DVMicroControls.foley) {
      window.DVMicroControls.foley.setMuted(!state.soundOn);
    }
  }

  function toggleSound() {
    /* First click while default-armed unlocks Web Audio & plays 3-detent preview
       and immediately transitions UI to "棘轮音效：开" instead of muting! */
    if (state.soundOn && !audio.isReady()) {
      audio.primeFromGesture();
      audio.toggleOn();
      syncSoundUI();
      return;
    }
    state.soundOn = !state.soundOn;
    try {
      localStorage.setItem("pf-sound", state.soundOn ? "1" : "0");
    } catch (_) {}
    if (state.soundOn) {
      audio.primeFromGesture();
      audio.toggleOn();
    }
    syncSoundUI();
  }

  /* Auto-unlock armed Web Audio on first user gesture anywhere on the page */
  document.addEventListener("pointerdown", function (e) {
    if (!state.soundOn || audio.isReady()) return;
    if (e.target && e.target.closest("#pf-sound-pill, #pf-vernier-sound-btn")) return;
    audio.primeFromGesture();
  }, { capture: true });

  document.addEventListener("keydown", function () {
    if (!state.soundOn || audio.isReady()) return;
    audio.primeFromGesture();
  }, { capture: true });

  /* ------------------------------------------------------------------------
     4. Centralized Layout Metrics Cache + Dialkit Oscilloscope & Test Puck
     ------------------------------------------------------------------------ */
  var layoutMetrics = {
    innerWidth: window.innerWidth || 1280,
    innerHeight: window.innerHeight || 800,
    maxScroll: 1,
    vernierTrackHeight: 0,
    puckMaxTravel: 220,
    sealMaxTravel: 240,
    chapterTops: [0, 0, 0, 0, 0],
    scopeW: 0,
    scopeH: 0
  };

  var scopeCanvas = document.getElementById("pf-scope-canvas");
  var scopeRegime = document.getElementById("pf-scope-regime");
  var scopeSettle = document.getElementById("pf-scope-settle");
  var lastScopeKey = "";
  var lastScopeColorKey = "";
  var cachedScopeColors = {
    border: "#DAD4C3",
    accent: "#24837B",
    muted: "#6F6E69"
  };

  function getScopeColors() {
    var colorKey = state.theme + "|" + state.skin + "|" + (state.p1Tinted ? state.p1Hex : "");
    if (colorKey !== lastScopeColorKey) {
      lastScopeColorKey = colorKey;
      var cs = getComputedStyle(root);
      cachedScopeColors.border = cs.getPropertyValue("--dv-border").trim() || "#DAD4C3";
      cachedScopeColors.accent = cs.getPropertyValue("--dv-accent").trim() || "#24837B";
      cachedScopeColors.muted = cs.getPropertyValue("--dv-fg-muted").trim() || "#6F6E69";
    }
    return cachedScopeColors;
  }

  function drawStepResponse(force) {
    if (!scopeCanvas) return;
    if (!layoutMetrics.scopeW || !layoutMetrics.scopeH) {
      var rect = scopeCanvas.getBoundingClientRect();
      layoutMetrics.scopeW = Math.max(260, Math.floor(rect.width || 440));
      layoutMetrics.scopeH = Math.max(76, Math.floor(rect.height || 96));
    }
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = layoutMetrics.scopeW;
    var h = layoutMetrics.scopeH;
    var scopeKey = state.k + "|" + state.c + "|" + state.lang + "|" + state.theme + "|" + state.skin + "|" + (state.p1Tinted ? state.p1Hex : "") + "|" + w + "|" + h + "|" + dpr;
    if (!force && scopeKey === lastScopeKey) return;
    lastScopeKey = scopeKey;

    var targetW = Math.round(w * dpr);
    var targetH = Math.round(h * dpr);
    if (scopeCanvas.width !== targetW || scopeCanvas.height !== targetH) {
      scopeCanvas.width = targetW;
      scopeCanvas.height = targetH;
    }

    var ctx = scopeCanvas.getContext("2d");
    if (!ctx) return;
    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    var cols = getScopeColors();
    var borderCol = cols.border;
    var accentCol = cols.accent;
    var mutedCol = cols.muted;

    /* Simulate 0 -> 1 step over 1.8s for accurate overdamped settle, plot 0..0.9s */
    var plotSec = 0.9;
    var simSec = 1.8;
    var dt = 1 / 240;
    var plotSteps = Math.floor(plotSec / dt);
    var simSteps = Math.floor(simSec / dt);
    var pos = 0;
    var vel = 0;
    var samples = new Array(simSteps);
    var settleIdx = simSteps - 1;

    for (var i = 0; i < simSteps; i++) {
      var acc = (1 - pos) * state.k - vel * state.c;
      vel += acc * dt;
      pos += vel * dt;
      samples[i] = pos;
    }

    for (var s = simSteps - 1; s >= 0; s--) {
      if (Math.abs(1 - samples[s]) > 0.015) {
        settleIdx = Math.min(simSteps - 1, s + 1);
        break;
      }
      if (s === 0) settleIdx = 0;
    }

    var zeta = state.c / (2 * Math.sqrt(state.k));
    var regimeText = zeta < 0.96
      ? (state.lang === "en" ? "Underdamped" : "欠阻尼回弹")
      : (zeta <= 1.06
        ? (state.lang === "en" ? "Critically Damped" : "临界阻尼")
        : (state.lang === "en" ? "Overdamped" : "过阻尼柔顺"));
    if (scopeRegime) {
      scopeRegime.textContent = "ζ = " + zeta.toFixed(2) + " · " + regimeText;
    }
    if (scopeSettle) {
      var settleMs = Math.round((settleIdx * dt) * 1000);
      scopeSettle.textContent = (state.lang === "en" ? "Settle ~" : "收敛 ~") + settleMs + " ms";
    }

    var padX = 10;
    var topY = 18;
    var botY = h - 12;
    var plotW = w - padX * 2;
    var targetY = topY + (botY - topY) * 0.28;
    var midY = (botY + targetY) * 0.5;
    var zeroY = botY;

    /* Precision oscilloscope grid (0.15s vertical divisions + 0.0 / 0.5 / 1.0 horizontal refs) */
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.42;
    ctx.beginPath();
    for (var g = 1; g <= 5; g++) {
      var gx = Math.round(padX + (g / 6) * plotW) + 0.5;
      ctx.moveTo(gx, topY - 4);
      ctx.lineTo(gx, botY);
    }
    var midLineY = Math.round(midY) + 0.5;
    ctx.moveTo(padX, midLineY);
    ctx.lineTo(w - padX, midLineY);
    var baseLineY = Math.round(zeroY) + 0.5;
    ctx.moveTo(padX, baseLineY);
    ctx.lineTo(w - padX, baseLineY);
    ctx.stroke();

    /* Target 1.0 dashed line */
    ctx.globalAlpha = 0.85;
    ctx.setLineDash([4, 4]);
    var targetLineY = Math.round(targetY) + 0.5;
    ctx.beginPath();
    ctx.moveTo(padX, targetLineY);
    ctx.lineTo(w - padX, targetLineY);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;

    /* Area fill under response curve */
    ctx.beginPath();
    for (var f = 0; f < plotSteps; f++) {
      var fx = padX + (f / (plotSteps - 1)) * plotW;
      var fy = zeroY - samples[f] * (zeroY - targetY);
      if (f === 0) ctx.moveTo(fx, fy);
      else ctx.lineTo(fx, fy);
    }
    ctx.lineTo(w - padX, zeroY);
    ctx.lineTo(padX, zeroY);
    ctx.closePath();
    ctx.fillStyle = accentCol;
    ctx.globalAlpha = state.theme === "dark" ? 0.11 : 0.08;
    ctx.fill();

    /* Build waveform path once for glow + crisp stroke */
    ctx.beginPath();
    for (var j = 0; j < plotSteps; j++) {
      var x = padX + (j / (plotSteps - 1)) * plotW;
      var y = zeroY - samples[j] * (zeroY - targetY);
      if (j === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    /* Soft phosphor glow pass */
    ctx.strokeStyle = accentCol;
    ctx.lineWidth = 5;
    ctx.globalAlpha = state.theme === "dark" ? 0.22 : 0.14;
    ctx.stroke();

    /* Primary razor-sharp waveform stroke */
    ctx.lineWidth = 2;
    ctx.globalAlpha = 1;
    ctx.stroke();

    /* Settling marker dot with subtle halo */
    var dotIdx = Math.min(plotSteps - 1, settleIdx);
    var sx = padX + (dotIdx / (plotSteps - 1)) * plotW;
    var sy = zeroY - samples[dotIdx] * (zeroY - targetY);
    ctx.fillStyle = accentCol;
    ctx.globalAlpha = state.theme === "dark" ? 0.28 : 0.2;
    ctx.beginPath();
    ctx.arc(sx, sy, 6.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(sx, sy, 3.1, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = mutedCol;
    ctx.font = "10px Consolas, monospace";
    ctx.fillText("1.0", padX, targetY - 5);
    ctx.textAlign = "right";
    ctx.fillText("0.9s", w - padX, botY - 3);
    ctx.textAlign = "left";

    ctx.restore();
  }

  /* Pluckable & Draggable Test Puck */
  var pluckRail = document.getElementById("pf-pluck-rail");
  var pluckPuck = document.getElementById("pf-pluck-puck");
  var puckAtRight = false;
  var puckDragging = false;
  var puckDragMoved = false;
  var puckStartX = 0;
  var puckOriginX = 0;

  var puckSpring = createLiveSpring([0, 1], function (val) {
    if (!pluckPuck) return;
    pluckPuck.style.transform = "translate3d(" + val[0].toFixed(2) + "px, 0, 0) scale(" + val[1].toFixed(3) + ")";
  });

  function refreshPuckTravel() {
    if (!pluckRail || !pluckPuck) return 220;
    layoutMetrics.puckMaxTravel = Math.max(40, pluckRail.clientWidth - pluckPuck.offsetWidth - 8);
    return layoutMetrics.puckMaxTravel;
  }

  function maxPuckTravel() {
    return layoutMetrics.puckMaxTravel;
  }

  function pluckTestPuck() {
    puckAtRight = !puckAtRight;
    puckSpring.set([puckAtRight ? maxPuckTravel() : 0, 1]);
    puckSpring.impulse([0, 0.9]);
    audio.tap();
  }

  if (pluckPuck && pluckRail) {
    pluckPuck.addEventListener("pointerdown", function (e) {
      e.stopPropagation();
      refreshPuckTravel();
      puckDragging = true;
      puckDragMoved = false;
      puckStartX = e.clientX;
      puckOriginX = puckSpring.values()[0];
      pluckPuck.setPointerCapture(e.pointerId);
      puckSpring.set([puckOriginX, 0.95]);
    });
    pluckPuck.addEventListener("pointermove", function (e) {
      if (!puckDragging) return;
      var dx = e.clientX - puckStartX;
      if (Math.abs(dx) > 3) puckDragMoved = true;
      var nextX = Math.max(0, Math.min(maxPuckTravel(), puckOriginX + dx));
      puckSpring.snap([nextX, 0.96]);
    });
    var releasePuck = function () {
      if (!puckDragging) return;
      puckDragging = false;
      suppressPluckClickUntil = performance.now() + 220;
      if (!puckDragMoved) {
        pluckTestPuck();
        return;
      }
      var curX = puckSpring.values()[0];
      var max = maxPuckTravel();
      puckAtRight = curX < max * 0.5;
      puckSpring.set([puckAtRight ? max : 0, 1]);
      puckSpring.impulse([0, 0.85]);
      audio.tap();
    };
    pluckPuck.addEventListener("pointerup", releasePuck);
    pluckPuck.addEventListener("pointercancel", releasePuck);
  }

  var suppressPluckClickUntil = 0;
  if (pluckRail) {
    pluckRail.addEventListener("click", function (e) {
      if (performance.now() < suppressPluckClickUntil) return;
      if (e.target === pluckPuck || (pluckPuck && pluckPuck.contains(e.target))) return;
      pluckTestPuck();
    });
  }

  /* Dialkit Sliders & Presets */
  var PRESETS = {
    crisp: { k: 420, c: 32 },
    bouncy: { k: 280, c: 19 },
    heavy: { k: 185, c: 24 }
  };

  var rangeK = document.getElementById("pf-range-k");
  var rangeC = document.getElementById("pf-range-c");
  var rangePitch = document.getElementById("pf-range-pitch");
  var fillK = document.getElementById("pf-fill-k");
  var fillC = document.getElementById("pf-fill-c");
  var fillPitch = document.getElementById("pf-fill-pitch");
  var outK = document.getElementById("pf-out-k");
  var outC = document.getElementById("pf-out-c");
  var outPitch = document.getElementById("pf-out-pitch");

  function updateSliderFills() {
    if (rangeK && fillK) {
      var rk = (state.k - 120) / (520 - 120);
      fillK.style.transform = "scaleX(" + Math.max(0, Math.min(1, rk)).toFixed(3) + ")";
      rangeK.value = String(state.k);
      if (outK) outK.textContent = String(state.k);
    }
    if (rangeC && fillC) {
      var rc = (state.c - 10) / (40 - 10);
      fillC.style.transform = "scaleX(" + Math.max(0, Math.min(1, rc)).toFixed(3) + ")";
      rangeC.value = String(state.c);
      if (outC) outC.textContent = String(state.c);
    }
    if (rangePitch && fillPitch) {
      var rp = (state.pitchMul * 100 - 70) / (140 - 70);
      fillPitch.style.transform = "scaleX(" + Math.max(0, Math.min(1, rp)).toFixed(3) + ")";
      rangePitch.value = String(Math.round(state.pitchMul * 100));
      if (outPitch) outPitch.textContent = state.pitchMul.toFixed(2) + "×";
    }
    document.querySelectorAll(".pf-preset-btn").forEach(function (btn) {
      var p = PRESETS[btn.dataset.preset];
      var match = p && p.k === state.k && p.c === state.c;
      btn.classList.toggle("is-active", !!match);
    });
    drawStepResponse();
  }

  if (rangeK) {
    rangeK.addEventListener("input", function () {
      state.k = Number(rangeK.value);
      updateSliderFills();
      audio.scrollTick(800, false);
    });
  }
  if (rangeC) {
    rangeC.addEventListener("input", function () {
      state.c = Number(rangeC.value);
      updateSliderFills();
      audio.scrollTick(600, false);
    });
  }
  if (rangePitch) {
    rangePitch.addEventListener("input", function () {
      state.pitchMul = Number(rangePitch.value) / 100;
      updateSliderFills();
      audio.tap();
    });
  }

  document.querySelectorAll(".pf-preset-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.dataset.preset;
      var p = PRESETS[key];
      if (!p) return;
      state.k = p.k;
      state.c = p.c;
      state.preset = key;
      root.dataset.feel = key;
      if (window.DVMicroControls && window.DVMicroControls.setFeel) {
        window.DVMicroControls.setFeel(key);
      }
      updateSliderFills();
      pluckTestPuck();
    });
  });

  var resetDialBtn = document.getElementById("pf-dial-reset");
  if (resetDialBtn) {
    resetDialBtn.addEventListener("click", function () {
      state.k = 280;
      state.c = 19;
      state.pitchMul = 1.0;
      root.dataset.feel = "bouncy";
      updateSliderFills();
      pluckTestPuck();
    });
  }

  var soundPill = document.getElementById("pf-sound-pill");
  var vernierSoundBtn = document.getElementById("pf-vernier-sound-btn");
  if (soundPill) soundPill.addEventListener("click", toggleSound);
  if (vernierSoundBtn) vernierSoundBtn.addEventListener("click", toggleSound);

  /* ------------------------------------------------------------------------
     5. Right-Edge Precision Vernier Scroll Ruler & Velocity Ratchet
     ------------------------------------------------------------------------ */
  var vernierTicks = document.getElementById("pf-vernier-ticks");
  var vernierTrack = document.getElementById("pf-vernier-track");
  var vernierCursor = document.getElementById("pf-vernier-cursor");
  var vernierReadout = document.getElementById("pf-vernier-readout");

  if (vernierTicks) {
    var frag = document.createDocumentFragment();
    for (var ti = 0; ti <= 50; ti++) {
      var tick = document.createElement("span");
      tick.className = "pf-v-tick" + (ti % 10 === 0 ? " is-major" : (ti % 5 === 0 ? " is-mid" : ""));
      frag.appendChild(tick);
    }
    vernierTicks.appendChild(frag);
  }

  var vernierSpring = createLiveSpring([0], function (val) {
    if (!vernierCursor || !vernierTrack) return;
    var h = layoutMetrics.vernierTrackHeight;
    var y = Math.max(0, Math.min(1, val[0])) * h;
    vernierCursor.style.transform = "translate3d(0, " + y.toFixed(2) + "px, 0)";
    if (vernierReadout) {
      vernierReadout.textContent = (Math.max(0, Math.min(1, val[0])) * 100).toFixed(1);
    }
  }, { kScale: 1.15, cScale: 1.15, epsV: 0.0005 });

  var lastScrollY = window.scrollY || 0;
  var lastScrollTs = performance.now();
  var lastTickStep = Math.floor((window.scrollY || 0) / 28);

  function getScrollRatio(scrollY) {
    var y = scrollY !== undefined ? scrollY : (window.scrollY || 0);
    return Math.max(0, Math.min(1, y / Math.max(1, layoutMetrics.maxScroll)));
  }

  function onWindowScroll() {
    var now = performance.now();
    var y = window.scrollY || 0;
    var dt = Math.max(0.008, (now - lastScrollTs) / 1000);
    var speed = Math.abs(y - lastScrollY) / dt;
    lastScrollY = y;
    lastScrollTs = now;

    var ratio = getScrollRatio(y);
    vernierSpring.set([ratio]);

    /* Trigger crisp ratchet click every 28px of travel (major accent every 5th notch) */
    var stepIdx = Math.floor(y / 28);
    if (stepIdx !== lastTickStep) {
      var isMajor = Math.abs(stepIdx) % 5 === 0;
      lastTickStep = stepIdx;
      audio.scrollTick(speed, isMajor);
    }

    syncActiveChapter(y, ratio);
  }

  window.addEventListener("scroll", onWindowScroll, { passive: true });

  /* Drag-to-scrub along Vernier Track */
  if (vernierTrack) {
    var scrubbing = false;
    var scrubTop = 0;
    var scrubHeight = 1;
    var scrubToEvent = function (clientY) {
      var ratio = Math.max(0, Math.min(1, (clientY - scrubTop) / scrubHeight));
      window.scrollTo(0, ratio * layoutMetrics.maxScroll);
    };

    vernierTrack.addEventListener("pointerdown", function (e) {
      if (e.target.closest(".pf-vernier-chapter")) return;
      var rect = vernierTrack.getBoundingClientRect();
      scrubTop = rect.top;
      scrubHeight = Math.max(1, rect.height);
      layoutMetrics.maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrubbing = true;
      vernierTrack.setPointerCapture(e.pointerId);
      scrubToEvent(e.clientY);
    });
    vernierTrack.addEventListener("pointermove", function (e) {
      if (!scrubbing) return;
      scrubToEvent(e.clientY);
    });
    vernierTrack.addEventListener("pointerup", function () { scrubbing = false; });
    vernierTrack.addEventListener("pointercancel", function () { scrubbing = false; });
  }

  document.querySelectorAll(".pf-vernier-chapter").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var sel = btn.getAttribute("data-jump");
      var target = sel ? document.querySelector(sel) : null;
      if (target) {
        audio.tap();
        target.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
      }
    });
  });

  /* ------------------------------------------------------------------------
     6. Top Sliding Spring Pill Nav (with Lag Shadow & Neighbor Nudge)
     ------------------------------------------------------------------------ */
  var navWrap = document.getElementById("pf-main-nav");
  var navItems = Array.prototype.slice.call(document.querySelectorAll(".pf-nav-item"));
  var navGlider = navWrap ? navWrap.querySelector(".pf-pill-glider") : null;
  var navShadow = navWrap ? navWrap.querySelector(".pf-pill-shadow") : null;
  var activeNavIdx = 0;

  var navGliderSpring = createLiveSpring([3, 1], function (v) {
    if (!navGlider) return;
    navGlider.style.transform = "translate3d(" + v[0].toFixed(2) + "px, 0, 0) scaleX(" + v[1].toFixed(4) + ")";
  });

  var navShadowSpring = createLiveSpring([3, 1], function (v) {
    if (!navShadow) return;
    navShadow.style.transform = "translate3d(" + v[0].toFixed(2) + "px, 0, 0) scaleX(" + v[1].toFixed(4) + ")";
  }, { kScale: 0.48, cScale: 0.76 });

  var navNudges = navItems.map(function (el) {
    return createLiveSpring([0], function (v) {
      el.style.transform = Math.abs(v[0]) < 0.05 ? "" : "translate3d(" + v[0].toFixed(2) + "px, 0, 0)";
    });
  });

  function moveNavPill(idx, immediate) {
    var item = navItems[idx];
    if (!item || !navGlider) return;
    var prev = activeNavIdx;
    activeNavIdx = idx;
    navItems.forEach(function (el, i) {
      el.classList.toggle("is-active", i === idx);
    });
    if (item.offsetWidth <= 0) return;
    var x = item.offsetLeft;
    var scaleW = item.offsetWidth / 64;
    if (immediate) {
      navGliderSpring.snap([x, scaleW]);
      navShadowSpring.snap([x, scaleW]);
    } else {
      navGliderSpring.set([x, scaleW]);
      navShadowSpring.set([x, scaleW]);
      if (prev !== idx) {
        if (navNudges[idx - 1]) navNudges[idx - 1].impulse([-65]);
        if (navNudges[idx + 1]) navNudges[idx + 1].impulse([65]);
      }
    }
  }

  navItems.forEach(function (el, idx) {
    el.addEventListener("click", function (e) {
      var href = el.getAttribute("href");
      var sec = href ? document.querySelector(href) : null;
      if (sec) {
        e.preventDefault();
        audio.tap();
        moveNavPill(idx, false);
        sec.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
      }
    });
  });

  var chapters = ["hero", "worlds", "games", "work", "craft", "colophon"];
  var chapterEls = chapters.map(function (id) { return document.getElementById(id); });
  var chapterBtns = Array.prototype.slice.call(document.querySelectorAll(".pf-vernier-chapter"));
  var lastChapterIdx = -1;

  function layoutVernierChapters() {
    var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    layoutMetrics.maxScroll = maxScroll;
    var prevPct = -10;
    for (var idx = 0; idx < chapters.length; idx++) {
      var sec = chapterEls[idx];
      var btn = chapterBtns[idx];
      var top = sec ? sec.offsetTop : 0;
      layoutMetrics.chapterTops[idx] = top;
      if (!sec || !btn) continue;
      var pct = idx === 0 ? 0 : Math.min(96, Math.max(0, (top / maxScroll) * 100));
      if (idx === chapters.length - 1) pct = Math.max(pct, 93);
      if (pct < prevPct + 7) pct = Math.min(97, prevPct + 7);
      prevPct = pct;
      btn.style.top = pct.toFixed(1) + "%";
    }
  }

  function syncActiveChapter(scrollY, scrollRatio) {
    var y = scrollY !== undefined ? scrollY : (window.scrollY || 0);
    var ratio = scrollRatio !== undefined ? scrollRatio : getScrollRatio(y);
    var found = 0;
    if (ratio >= 0.96) {
      found = chapters.length - 1;
    } else {
      var probeY = y + layoutMetrics.innerHeight * 0.38;
      for (var i = 0; i < chapters.length; i++) {
        if (chapterEls[i] && layoutMetrics.chapterTops[i] <= probeY) {
          found = i;
        }
      }
    }
    if (found !== activeNavIdx) {
      moveNavPill(found, false);
    }
    if (found !== lastChapterIdx) {
      lastChapterIdx = found;
      chapterBtns.forEach(function (b, idx) {
        b.classList.toggle("is-active", idx === found);
      });
    }
  }

  /* ------------------------------------------------------------------------
     7. Project Filter Glider & Elastic Buttons
     ------------------------------------------------------------------------ */
  var filterWrap = document.getElementById("pf-work-filter");
  var filterBtns = Array.prototype.slice.call(document.querySelectorAll(".pf-filter-pill"));
  var filterGlider = filterWrap ? filterWrap.querySelector(".pf-filter-glider") : null;
  var workCards = Array.prototype.slice.call(document.querySelectorAll(".pf-work-grid .pf-card"));
  var activeFilterIdx = 0;

  var filterSpring = createLiveSpring([3, 1], function (v) {
    if (!filterGlider) return;
    filterGlider.style.transform = "translate3d(" + v[0].toFixed(2) + "px, 0, 0) scaleX(" + v[1].toFixed(4) + ")";
  });

  var filterSeq = 0;
  var filterSwapTimer = 0;
  var filterCleanTimer = 0;

  function setWorkFilter(idx, immediate) {
    var btn = filterBtns[idx];
    if (!btn) return;
    activeFilterIdx = idx;
    var cat = btn.dataset.filter || "all";
    filterBtns.forEach(function (b, i) {
      var on = i === idx;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    if (btn.offsetWidth > 0) {
      var x = btn.offsetLeft;
      var sw = btn.offsetWidth / 72;
      if (immediate) filterSpring.snap([x, sw]);
      else filterSpring.set([x, sw]);
    }

    filterSeq++;
    var seq = filterSeq;
    clearTimeout(filterSwapTimer);
    clearTimeout(filterCleanTimer);

    var shouldShow = workCards.map(function (card) {
      var cats = (card.dataset.cat || "").split(/\s+/);
      return cat === "all" || cats.indexOf(cat) !== -1;
    });

    if (immediate || prefersReducedMotion()) {
      workCards.forEach(function (card, i) {
        card.classList.remove("is-filtering-out", "is-filtering-in");
        card.style.transitionDelay = "";
        card.style.animationDelay = "";
        card.classList.toggle("is-hidden", !shouldShow[i]);
      });
      layoutVernierChapters();
      vernierSpring.set([getScrollRatio()]);
      return;
    }

    /* Asymmetric fast-exit (reverse-order micro-stagger) -> slow-enter (forward stagger) */
    var exiting = [];
    workCards.forEach(function (card, i) {
      card.classList.remove("is-filtering-in");
      card.style.animationDelay = "";
      if (!shouldShow[i] && !card.classList.contains("is-hidden")) {
        exiting.push(card);
      }
    });

    if (exiting.length) {
      var exitLen = exiting.length;
      exiting.forEach(function (card, pos) {
        var revIdx = exitLen - 1 - pos;
        card.style.transitionDelay = Math.min(36, revIdx * 12) + "ms";
        card.classList.add("is-filtering-out");
      });
    }

    var commitReveal = function () {
      if (seq !== filterSeq) return;
      var visOrder = 0;
      workCards.forEach(function (card, i) {
        var wasHidden = card.classList.contains("is-hidden") || card.classList.contains("is-filtering-out");
        card.classList.remove("is-filtering-out");
        card.style.transitionDelay = "";
        if (shouldShow[i]) {
          card.classList.remove("is-hidden");
          if (wasHidden) {
            card.style.animationDelay = Math.min(140, visOrder * 32) + "ms";
            card.classList.add("is-filtering-in");
            visOrder++;
          }
        } else {
          card.classList.add("is-hidden");
        }
      });
      layoutVernierChapters();
      vernierSpring.set([getScrollRatio()]);

      filterCleanTimer = setTimeout(function () {
        if (seq !== filterSeq) return;
        workCards.forEach(function (card) {
          card.classList.remove("is-filtering-in");
          card.style.animationDelay = "";
        });
      }, 360);
    };

    if (exiting.length) {
      filterSwapTimer = setTimeout(commitReveal, 105);
    } else {
      commitReveal();
    }
  }

  filterBtns.forEach(function (btn, idx) {
    btn.addEventListener("click", function () {
      audio.tap();
      setWorkFilter(idx, false);
    });
  });

  /* Restrained 1% tactile micro-press on non-arrow [data-elastic] buttons */
  document.querySelectorAll("[data-elastic]:not(.pf-has-arrow)").forEach(function (el) {
    var sp = createLiveSpring([1], function (v) {
      el.style.transform = Math.abs(1 - v[0]) < 0.0015 ? "" : "scale(" + v[0].toFixed(3) + ")";
    }, { kScale: 1.5, cScale: 1.25 });
    el.addEventListener("pointerdown", function () { sp.set([0.99]); });
    el.addEventListener("pointerup", function () { sp.set([1]); sp.impulse([0.22]); });
    el.addEventListener("pointerleave", function () { sp.set([1]); });
  });

  /* ------------------------------------------------------------------------
     8. Five Interactive Project Mechanism Slices
     ------------------------------------------------------------------------ */

  /* --- SLICE 01: Design Vault (Specimen Stage + Pigment Mix + Digit Roll + Slide-to-Seal) --- */
  var dabs = Array.prototype.slice.call(document.querySelectorAll(".pf-dab"));
  var hexOut = document.getElementById("p1-hex-out");
  var swatchDot = document.getElementById("p1-swatch-dot");
  var swatchCopy = document.getElementById("p1-swatch-copy");
  var swatchText = document.getElementById("p1-swatch-text");
  var specimenCard = document.getElementById("p1-specimen");
  var specimenNo = document.getElementById("p1-specimen-no");
  var specimenRibbon = document.getElementById("p1-specimen-ribbon");
  var specimenFormula = document.getElementById("p1-specimen-formula");
  var applyAccentBtn = document.getElementById("p1-apply-accent");
  var stampReticle = document.getElementById("p1-stamp-reticle");
  var inkSeal = document.getElementById("p1-ink-seal");

  function applyCustomPageTint(hexOrNull) {
    if (hexOrNull) {
      var rgb = state.p1Rgb || [55, 141, 163];
      root.style.setProperty("--dv-accent", hexOrNull);
      root.style.setProperty("--dv-accent-ink", hexOrNull);
      root.style.setProperty("--dv-accent-subtle", "rgba(" + rgb[0] + ", " + rgb[1] + ", " + rgb[2] + ", 0.15)");
      root.style.setProperty("--dv-accent-border", "rgba(" + rgb[0] + ", " + rgb[1] + ", " + rgb[2] + ", 0.42)");
    } else {
      root.style.removeProperty("--dv-accent");
      root.style.removeProperty("--dv-accent-ink");
      root.style.removeProperty("--dv-accent-subtle");
      root.style.removeProperty("--dv-accent-border");
    }
    if (applyAccentBtn) {
      applyAccentBtn.classList.toggle("is-tinted", !!hexOrNull);
      applyAccentBtn.textContent = hexOrNull ? t("p1.tintReset") : t("p1.tintPage");
    }
    drawStepResponse();
  }

  function computePigmentMix() {
    var picked = dabs.filter(function (d) { return d.classList.contains("is-picked"); });
    if (!picked.length && dabs[0]) {
      dabs[0].classList.add("is-picked");
      picked = [dabs[0]];
    }
    var r = 0, g = 0, b = 0;
    var names = [];
    picked.forEach(function (d) {
      var parts = (d.dataset.rgb || "36,131,123").split(",").map(Number);
      r += parts[0];
      g += parts[1];
      b += parts[2];
      names.push(state.lang === "en" ? (d.dataset.en || "Pigment") : (d.dataset.zh || "颜料"));
    });
    r = Math.round(r / picked.length);
    g = Math.round(g / picked.length);
    b = Math.round(b / picked.length);
    state.p1Rgb = [r, g, b];
    var hex = "#" + [r, g, b].map(function (n) {
      return n.toString(16).padStart(2, "0");
    }).join("").toUpperCase();
    state.p1Hex = hex;
    if (hexOut) hexOut.textContent = hex;
    if (swatchDot) swatchDot.style.backgroundColor = hex;
    if (specimenRibbon) specimenRibbon.style.backgroundColor = hex;
    if (specimenFormula) specimenFormula.textContent = names.join(" + ") + " → " + hex;
    if (inkSeal) inkSeal.style.color = hex;
    if (state.p1Tinted) {
      applyCustomPageTint(hex);
    }
  }

  if (applyAccentBtn) {
    applyAccentBtn.addEventListener("click", function () {
      state.p1Tinted = !state.p1Tinted;
      audio.droplet();
      pulseDetent(applyAccentBtn);
      applyCustomPageTint(state.p1Tinted ? state.p1Hex : null);
    });
  }

  dabs.forEach(function (dab) {
    var dabSp = createLiveSpring([1], function (v) {
      dab.style.transform = "scale(" + v[0].toFixed(3) + ")";
    });
    dab.addEventListener("click", function () {
      var activeCount = dabs.filter(function (d) { return d.classList.contains("is-picked"); }).length;
      if (dab.classList.contains("is-picked") && activeCount <= 1) {
        dabSp.impulse([-1.2]);
        return;
      }
      dab.classList.toggle("is-picked");
      dabSp.impulse([1.6]);
      audio.droplet();
      computePigmentMix();
    });
  });

  var copySwatchTimer = 0;
  if (swatchCopy) {
    swatchCopy.addEventListener("click", function () {
      audio.tap();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(state.p1Hex).catch(function () {});
      }
      if (swatchText) {
        clearTimeout(copySwatchTimer);
        swatchText.textContent = t("p1.copied") + state.p1Hex;
        copySwatchTimer = setTimeout(function () {
          swatchText.textContent = t("p1.mixHint");
        }, 1400);
      }
    });
  }

  /* Digit Roll Counter (synced to Specimen Serial) */
  var cntStrip = document.getElementById("p1-cnt-val");
  var cntDec = document.getElementById("p1-cnt-dec");
  var cntInc = document.getElementById("p1-cnt-inc");
  var cntSpring = createLiveSpring([0], function (v) {
    if (cntStrip) cntStrip.style.transform = "translate3d(0, " + v[0].toFixed(2) + "px, 0)";
  });

  function updateSpecimenSerial() {
    if (specimenNo) {
      specimenNo.textContent = "SPECIMEN #" + String(state.p1Count).padStart(3, "0") + " · 2026";
    }
  }

  function stepCounter(delta) {
    state.p1Count = Math.max(1, state.p1Count + delta);
    if (cntStrip) cntStrip.textContent = String(state.p1Count);
    updateSpecimenSerial();
    cntSpring.snap([delta > 0 ? 14 : -14]);
    cntSpring.set([0]);
    audio.tap();
  }
  if (cntDec) cntDec.addEventListener("click", function () { pulseDetent(cntDec, "is-step-down"); stepCounter(-1); });
  if (cntInc) cntInc.addEventListener("click", function () { pulseDetent(cntInc, "is-step-up"); stepCounter(1); });

  /* Slide-to-Seal 2026 Track & Spring Stamp Impact */
  var sealTrack = document.getElementById("p1-seal-track");
  var sealThumb = document.getElementById("p1-seal-thumb");
  var sealFill = document.getElementById("p1-seal-fill");
  var sealText = document.getElementById("p1-seal-text");
  var suppressSealClickUntil = 0;

  var sealStampSpring = createLiveSpring([1.45, 0], function (v) {
    if (!inkSeal) return;
    inkSeal.style.transform = "scale(" + Math.max(0.5, v[0]).toFixed(3) + ") rotate(-8deg)";
    inkSeal.style.opacity = String(Math.max(0, Math.min(0.95, v[1])).toFixed(3));
  });

  var specimenRecoilSpring = createLiveSpring([1], function (v) {
    if (!specimenCard) return;
    specimenCard.style.transform = Math.abs(1 - v[0]) < 0.002 ? "" : "scale(" + v[0].toFixed(3) + ")";
  });

  function refreshSealTravel() {
    if (!sealTrack || !sealThumb) return 240;
    layoutMetrics.sealMaxTravel = Math.max(40, sealTrack.clientWidth - sealThumb.offsetWidth - 6);
    return layoutMetrics.sealMaxTravel;
  }

  function sealMaxX() {
    return layoutMetrics.sealMaxTravel;
  }

  var sealSpring = createLiveSpring([0], function (v) {
    var max = sealMaxX();
    var x = Math.max(0, Math.min(max, v[0]));
    var progress = x / Math.max(1, max);
    if (sealThumb) sealThumb.style.transform = "translate3d(" + x.toFixed(2) + "px, 0, 0)";
    if (sealFill) sealFill.style.transform = "scaleX(" + progress.toFixed(3) + ")";
    if (stampReticle && !state.p1Sealed) {
      var rScale = 1 - progress * 0.14;
      stampReticle.style.transform = "scale(" + rScale.toFixed(3) + ")";
      stampReticle.style.opacity = String((1 - progress * 0.65).toFixed(2));
    }
  });

  function commitArchiveSeal() {
    var max = sealMaxX();
    state.p1Sealed = true;
    suppressSealClickUntil = performance.now() + 320;
    if (sealTrack) sealTrack.classList.add("is-sealed");
    sealSpring.set([max]);
    if (sealText) sealText.textContent = t("p1.sealDone");
    if (stampReticle) stampReticle.style.opacity = "0";
    if (inkSeal) {
      inkSeal.style.color = state.p1Hex;
      inkSeal.classList.add("is-stamped");
    }
    sealStampSpring.snap([1.48, 0.25]);
    sealStampSpring.set([1.0, 0.94]);
    specimenRecoilSpring.snap([0.978]);
    specimenRecoilSpring.set([1]);
    audio.seal();
  }

  function resetArchiveSeal() {
    state.p1Sealed = false;
    if (sealTrack) sealTrack.classList.remove("is-sealed");
    sealSpring.set([0]);
    if (sealText) sealText.textContent = t("p1.sealIdle");
    if (inkSeal) inkSeal.classList.remove("is-stamped");
    sealStampSpring.set([1.45, 0]);
    if (stampReticle) {
      stampReticle.style.opacity = "1";
      stampReticle.style.transform = "scale(1)";
    }
    audio.tap();
  }

  if (sealThumb && sealTrack) {
    var draggingSeal = false;
    var sealStartX = 0;
    var sealOriginX = 0;

    sealThumb.addEventListener("pointerdown", function (e) {
      if (state.p1Sealed) return;
      e.stopPropagation();
      refreshSealTravel();
      draggingSeal = true;
      sealStartX = e.clientX;
      sealOriginX = sealSpring.values()[0];
      sealThumb.setPointerCapture(e.pointerId);
    });

    sealThumb.addEventListener("pointermove", function (e) {
      if (!draggingSeal || state.p1Sealed) return;
      var dx = Math.max(0, Math.min(sealMaxX(), sealOriginX + (e.clientX - sealStartX)));
      sealSpring.snap([dx]);
    });

    var finishSealDrag = function () {
      if (!draggingSeal) return;
      draggingSeal = false;
      suppressSealClickUntil = performance.now() + 320;
      var cur = sealSpring.values()[0];
      var max = sealMaxX();
      if (cur >= max * 0.68) {
        commitArchiveSeal();
      } else {
        sealSpring.set([0]);
      }
    };

    sealThumb.addEventListener("pointerup", finishSealDrag);
    sealThumb.addEventListener("pointercancel", finishSealDrag);

    sealTrack.addEventListener("click", function () {
      if (performance.now() < suppressSealClickUntil) return;
      if (state.p1Sealed) {
        resetArchiveSeal();
      } else {
        /* Gentle tactile nudge hinting user to drag across */
        sealSpring.impulse([420]);
        audio.tap();
      }
    });
  }

  /* --- SLICE 02: HmuControl Console Declutter Live Diff --- */
  var declutterBtn = document.getElementById("p2-declutter-btn");
  var consoleStage = document.getElementById("p2-console-stage");
  var conFeedback = document.getElementById("p2-con-feedback");
  var conChips = Array.prototype.slice.call(document.querySelectorAll(".pf-con-chip"));
  var conRows = Array.prototype.slice.call(document.querySelectorAll("#p2-con-rows .pf-con-row"));
  var conFeedbackTimer = 0;

  var stageSpring = createLiveSpring([1], function (v) {
    if (consoleStage) {
      consoleStage.style.transform = Math.abs(1 - v[0]) < 0.002 ? "" : "scale(" + v[0].toFixed(3) + ")";
    }
  });

  if (declutterBtn && consoleStage) {
    declutterBtn.addEventListener("click", function () {
      state.p2Quiet = !state.p2Quiet;
      declutterBtn.classList.toggle("is-after", state.p2Quiet);
      declutterBtn.setAttribute("aria-checked", state.p2Quiet ? "true" : "false");
      consoleStage.classList.toggle("is-quiet", state.p2Quiet);
      pulseDetent(declutterBtn);
      stageSpring.snap([0.99]);
      stageSpring.set([1]);
      audio.tap();
    });
  }

  conChips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var kind = chip.dataset.nodeFilter || "all";
      conChips.forEach(function (c) { c.classList.toggle("is-on", c === chip); });
      conRows.forEach(function (row) {
        var match = kind === "all" || row.dataset.nodeKind === kind;
        row.classList.toggle("is-row-hidden", !match);
      });
      audio.tap();
    });
  });

  document.querySelectorAll("[data-con-act]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var act = btn.dataset.conAct;
      audio.tap();
      if (act === "expand") {
        state.p2DetailOpen = !state.p2DetailOpen;
        conRows.forEach(function (row) {
          var m = row.querySelector(".pf-con-metric");
          if (m) {
            m.textContent = state.p2DetailOpen
              ? (m.dataset.mDetail || m.textContent)
              : (m.dataset.mShort || m.textContent);
          }
        });
      } else if (act === "export") {
        var sample = JSON.stringify({ registryVersion: 2, activeNodes: 3, drift: 0 });
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(sample).catch(function () {});
        }
        if (conFeedback) {
          clearTimeout(conFeedbackTimer);
          conFeedback.textContent = t("p2.exported");
          conFeedbackTimer = setTimeout(function () { conFeedback.textContent = ""; }, 1800);
        }
      }
    });
  });

  /* --- SLICE 03: wbmux Subcommand TTY + Sync Checkmark Morph --- */
  var ttyBox = document.getElementById("p3-tty-output");
  var WBMUX_VIEWS = {
    sessions: {
      zh: "$ wbmux sessions --list --ide all\n[ag-2026-12] design-vault     48 turns · 142 KB  [READY]\n[cc-2026-12] disk-guardian    31 turns ·  96 KB  [READY]\n→ 跨 IDE 会话索引完成，零外部依赖单文件归档",
      en: "$ wbmux sessions --list --ide all\n[ag-2026-12] design-vault     48 turns · 142 KB  [READY]\n[cc-2026-12] disk-guardian    31 turns ·  96 KB  [READY]\n→ Cross-IDE session archive indexed (single binary)"
    },
    migrate: {
      zh: "$ wbmux migrate --verify --target portable\n✓ rules & skills symlink graph   19 entries intact\n✓ mcp server schemas             0 drift detected\n→ 环境快照可在 Windows / macOS / Linux 间平滑恢复",
      en: "$ wbmux migrate --verify --target portable\n✓ rules & skills symlink graph   19 entries intact\n✓ mcp server schemas             0 drift detected\n→ Portable workspace snapshot verified across OSes"
    },
    proxy: {
      zh: "$ wbmux proxy --status\nlisten   127.0.0.1:17890   upstream: healthy (6.4 ms)\nstreams  0 dropped · local loopback isolated\n→ 本地调试代理静默守护中",
      en: "$ wbmux proxy --status\nlisten   127.0.0.1:17890   upstream: healthy (6.4 ms)\nstreams  0 dropped · local loopback isolated\n→ Local debug multiplexer running cleanly"
    }
  };

  function renderWbmuxTty() {
    if (!ttyBox) return;
    var view = WBMUX_VIEWS[state.p3Cmd] || WBMUX_VIEWS.sessions;
    ttyBox.textContent = view[state.lang] || view.zh;
  }

  document.querySelectorAll(".pf-subcmd-tabs .pf-cmd-tab").forEach(function (tab) {
    tab.addEventListener("click", function () {
      state.p3Cmd = tab.dataset.cmd || "sessions";
      document.querySelectorAll(".pf-subcmd-tabs .pf-cmd-tab").forEach(function (b) {
        b.classList.toggle("is-active", b === tab);
      });
      pulseDetent(tab);
      renderWbmuxTty();
      audio.tap();
    });
  });

  var syncBtn = document.getElementById("p3-sync-btn");
  var syncLbl = document.getElementById("p3-sync-label");
  var syncBusy = false;
  if (syncBtn) {
    syncBtn.addEventListener("click", function () {
      if (syncBusy) return;
      syncBusy = true;
      syncBtn.classList.remove("is-done");
      syncBtn.classList.add("is-busy");
      if (syncLbl) syncLbl.textContent = t("p3.syncBusy");
      audio.tap();

      setTimeout(function () {
        syncBtn.classList.remove("is-busy");
        syncBtn.classList.add("is-done");
        if (syncLbl) syncLbl.textContent = t("p3.syncDone");
        pulseDetent(syncBtn);
        audio.toggleOn();

        setTimeout(function () {
          syncBtn.classList.remove("is-done");
          if (syncLbl) syncLbl.textContent = t("p3.syncIdle");
          syncBusy = false;
        }, 1250);
      }, 460);
    });
  }

  /* --- SLICE 04: DiskGuardian Safe Purge & Handle Guard --- */
  var guardCheck = document.getElementById("p4-guard-lock");
  var lockedRow = document.getElementById("p4-locked-row");
  var diskOut = document.getElementById("p4-reclaimed-out");
  var purgeBtn = document.getElementById("p4-purge-btn");
  var resetDiskBtn = document.getElementById("p4-reset-btn");
  var diskRows = Array.prototype.slice.call(document.querySelectorAll("#p4-disk-bars .pf-disk-row"));

  var diskSprings = diskRows.map(function (row) {
    var fill = row.querySelector(".pf-disk-fill");
    var initGb = Number(row.dataset.gb || 5);
    var initRatio = Math.min(0.95, initGb / 10);
    return createLiveSpring([initRatio], function (v) {
      if (fill) fill.style.transform = "scaleX(" + Math.max(0, v[0]).toFixed(3) + ")";
    });
  });

  function updateDiskSummary() {
    var locked = !!(guardCheck && guardCheck.checked);
    if (lockedRow) {
      var span = lockedRow.querySelector(".pf-disk-meta span");
      if (span) span.textContent = locked ? t("p4.lockedName") : t("p4.unlockedName");
    }
    if (!diskOut) return;
    var freed = 0;
    var avail = 0;
    diskRows.forEach(function (row, idx) {
      var gb = Number(row.dataset.gb || 0);
      var isSafe = row.dataset.safe === "true";
      if (state.p4RowPurged[idx]) {
        freed += gb;
      } else if (isSafe || !locked) {
        avail += gb;
      }
    });
    if (freed > 0 && avail > 0) {
      diskOut.textContent = state.lang === "en"
        ? ("Reclaimed " + freed.toFixed(1) + " GB · +" + avail.toFixed(1) + " GB unlocked")
        : ("已释放 " + freed.toFixed(1) + " GB · 还可净化 " + avail.toFixed(1) + " GB");
    } else if (freed > 0) {
      diskOut.textContent = state.lang === "en"
        ? ("Reclaimed " + freed.toFixed(1) + " GB")
        : ("已安全释放 " + freed.toFixed(1) + " GB");
    } else {
      diskOut.textContent = state.lang === "en"
        ? ("Reclaimable " + avail.toFixed(1) + " GB")
        : ("可安全释放 " + avail.toFixed(1) + " GB");
    }
  }

  if (guardCheck) {
    guardCheck.addEventListener("change", function () {
      audio.tap();
      updateDiskSummary();
    });
  }

  if (purgeBtn) {
    purgeBtn.addEventListener("click", function () {
      var locked = !!(guardCheck && guardCheck.checked);
      var didPurgeAny = false;
      diskRows.forEach(function (row, idx) {
        var isSafe = row.dataset.safe === "true";
        var valEl = row.querySelector(".pf-disk-val");
        if (!state.p4RowPurged[idx] && (isSafe || !locked)) {
          state.p4RowPurged[idx] = true;
          didPurgeAny = true;
          diskSprings[idx].set([0]);
          if (valEl) valEl.textContent = "0.0 GB";
        }
      });
      if (didPurgeAny) {
        pulseDetent(purgeBtn);
        audio.seal();
      } else {
        audio.tap();
      }
      updateDiskSummary();
    });
  }

  if (resetDiskBtn) {
    resetDiskBtn.addEventListener("click", function () {
      state.p4RowPurged = diskRows.map(function () { return false; });
      diskRows.forEach(function (row, idx) {
        var gb = Number(row.dataset.gb || 5);
        var valEl = row.querySelector(".pf-disk-val");
        if (valEl) valEl.textContent = gb.toFixed(1) + " GB";
        diskSprings[idx].set([Math.min(0.95, gb / 10)]);
      });
      pulseDetent(resetDiskBtn);
      audio.tap();
      updateDiskSummary();
    });
  }

  /* --- SLICE 05: NewsPocket Jev Cognitive Score Filter --- */
  var threshInput = document.getElementById("p5-threshold");
  var threshOut = document.getElementById("p5-thresh-out");
  var snrOut = document.getElementById("p5-snr-out");
  var feedItems = Array.prototype.slice.call(document.querySelectorAll("#p5-feed-list .pf-feed-item"));
  var lastKeptCount = 3;

  function applyJevFilter(playSound) {
    if (!threshInput) return;
    var cutoff = Number(threshInput.value);
    if (threshOut) threshOut.textContent = (cutoff / 100).toFixed(2);
    var kept = 0;
    feedItems.forEach(function (li) {
      var sc = Number(li.dataset.score || 50);
      var pass = sc >= cutoff;
      li.classList.toggle("is-filtered", !pass);
      if (pass) kept++;
    });
    if (snrOut) {
      snrOut.textContent = state.lang === "en"
        ? ("Kept " + kept + " / " + feedItems.length + " signal items")
        : ("保留 " + kept + " / " + feedItems.length + " 条精华");
    }
    if (playSound && kept !== lastKeptCount) {
      audio.scrollTick(950, false);
    }
    lastKeptCount = kept;
  }

  if (threshInput) {
    threshInput.addEventListener("input", function () {
      applyJevFilter(true);
    });
  }

  /* ------------------------------------------------------------------------
     9. Skin, Theme, Language Switching & True Tooltip (500/300/100ms)
     ------------------------------------------------------------------------ */
  function applyLanguage() {
    root.dataset.lang = state.lang;
    root.lang = state.lang === "en" ? "en" : "zh-CN";
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (key === "dial.soundOff" || key === "dial.soundOn") return;
      if (key === "p1.sealIdle" && state.p1Sealed) {
        el.textContent = t("p1.sealDone");
        return;
      }
      if (key === "p1.tintPage" && state.p1Tinted) {
        el.textContent = t("p1.tintReset");
        return;
      }
      el.textContent = t(key);
    });
    syncSoundUI();
    computePigmentMix();
    drawStepResponse();
    renderWbmuxTty();
    updateDiskSummary();
    applyJevFilter(false);
    requestAnimationFrame(function () {
      refreshLayoutMetrics();
      moveNavPill(activeNavIdx, true);
      setWorkFilter(activeFilterIdx, true);
    });
  }

  var langBtn = document.getElementById("pf-lang-toggle");
  if (langBtn) {
    langBtn.addEventListener("click", function () {
      state.lang = state.lang === "zh" ? "en" : "zh";
      try { localStorage.setItem("pf-lang", state.lang); } catch (_) {}
      audio.tap();
      pulseDetent(langBtn);
      applyLanguage();
    });
  }

  /* Precision Tactile Press + Pull-Cord Day/Night Theme Switch */
  (function initThemePullCord() {
    var cordWrap = document.getElementById("pf-cord-switch");
    var themeBtn = document.getElementById("pf-theme-toggle");
    var pathMain = document.getElementById("pf-cord-path");
    if (!cordWrap || !themeBtn) return;

    var BASE_LEN = 28;
    var HOVER_PULL = 2;
    var PRESS_PULL = 4;
    var CLICK_PULL = 14;
    var TRIGGER_Y = 16;
    var MAX_PULL = 34;
    var dragState = null;
    var tapTimer = 0;
    var lastPathD = "";
    var swaySign = 1;
    var isHovered = false;

    function clamp(val, lo, hi) {
      return val < lo ? lo : (val > hi ? hi : val);
    }

    function restY() {
      return isHovered ? HOVER_PULL : 0;
    }

    function syncAria() {
      themeBtn.setAttribute("aria-checked", state.theme === "dark" ? "true" : "false");
    }

    function toggleThemeWithClick() {
      state.theme = state.theme === "dark" ? "light" : "dark";
      root.dataset.theme = state.theme;
      try { localStorage.setItem("pf-theme", state.theme); } catch (_) {}
      syncAria();
      audio.toggleOn();
      drawStepResponse();
      if (navigator.vibrate) {
        try { navigator.vibrate(10); } catch (_) {}
      }
    }

    function renderCord(v) {
      var pull = clamp(v[0], -5, MAX_PULL + 10);
      var tipX = clamp(v[1], -14, 14);
      var bendX = clamp(v[2], -12, 12);
      var len = Math.max(18, BASE_LEN + pull);
      var ctrlX = 24 + bendX;
      var ctrlY = len * 0.52;
      var endX = 24 + tipX;

      var d = "M24 0 Q" + ctrlX.toFixed(2) + " " + ctrlY.toFixed(2) + " " + endX.toFixed(2) + " " + len.toFixed(2);
      if (d !== lastPathD) {
        lastPathD = d;
        if (pathMain) pathMain.setAttribute("d", d);
      }

      var swayDeg = clamp(-Math.atan2(tipX, len) * (180 / Math.PI) * 0.85, -14, 14);
      var tension = clamp(pull / TRIGGER_Y, 0, 1);
      cordWrap.style.setProperty("--cord-pull", pull.toFixed(2) + "px");
      cordWrap.style.setProperty("--cord-tip-x", tipX.toFixed(2) + "px");
      cordWrap.style.setProperty("--cord-sway", swayDeg.toFixed(2) + "deg");
      cordWrap.style.setProperty("--cord-tension", tension.toFixed(3));
    }

    /* Crisp, well-damped mechanical switch spring (snappy return, minimal wobble) */
    var cordSpring = createLiveSpring([0, 0, 0], renderCord, {
      kScales: [1.45, 1.15, 1.05],
      cScales: [1.28, 1.10, 1.05],
      epsV: 0.02,
      epsU: 0.12
    });

    function rubberBand(raw) {
      if (raw <= 0) return raw * 0.16;
      if (raw <= TRIGGER_Y) return raw;
      var over = raw - TRIGGER_Y;
      var soft = TRIGGER_Y + over * 0.45;
      if (soft <= MAX_PULL) return soft;
      return MAX_PULL + (soft - MAX_PULL) * 0.22;
    }

    function triggerPullSequence() {
      clearTimeout(tapTimer);
      tapTimer = 0;
      toggleThemeWithClick();
      if (prefersReducedMotion()) {
        cordSpring.snap([restY(), 0, 0]);
        return;
      }
      swaySign = -swaySign;
      var dir = swaySign;
      cordWrap.classList.add("is-triggered");
      cordSpring.set([CLICK_PULL, dir * 1.1, dir * 0.6]);
      cordSpring.impulse([145, dir * 12, dir * 7]);
      tapTimer = setTimeout(function () {
        tapTimer = 0;
        cordWrap.classList.remove("is-triggered");
        if (!dragState) {
          cordSpring.set([restY(), 0, 0]);
          cordSpring.impulse([-75, -dir * 16, -dir * 10]);
        }
      }, 72);
    }

    themeBtn.addEventListener("pointerenter", function (e) {
      if (e.pointerType === "touch") return;
      isHovered = true;
      if (dragState || tapTimer) return;
      if (prefersReducedMotion()) {
        cordSpring.snap([HOVER_PULL, 0, 0]);
      } else {
        cordSpring.set([HOVER_PULL, 0, 0]);
      }
    });

    themeBtn.addEventListener("pointerleave", function (e) {
      if (e.pointerType === "touch") return;
      isHovered = false;
      if (dragState || tapTimer) return;
      if (prefersReducedMotion()) {
        cordSpring.snap([0, 0, 0]);
      } else {
        cordSpring.set([0, 0, 0]);
      }
    });

    themeBtn.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      e.preventDefault();
      clearTimeout(tapTimer);
      tapTimer = 0;
      try { themeBtn.setPointerCapture(e.pointerId); } catch (_) {}
      themeBtn.dispatchEvent(new Event("focusout", { bubbles: true }));
      cordWrap.classList.add("is-pressed", "is-pulling");
      cordWrap.classList.remove("is-triggered");
      audio.cordPreClick();

      if (prefersReducedMotion()) {
        cordSpring.snap([PRESS_PULL, 0, 0]);
      } else {
        cordSpring.set([PRESS_PULL, 0, 0]);
      }

      var now = performance.now();
      dragState = {
        id: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        lastX: e.clientX,
        lastY: e.clientY,
        lastT: now,
        vx: 0,
        vy: 0,
        moved: 0,
        triggered: false,
        detentUntil: 0
      };
    });

    themeBtn.addEventListener("pointermove", function (e) {
      if (!dragState || e.pointerId !== dragState.id) return;
      var dy = e.clientY - dragState.startY;
      var dx = e.clientX - dragState.startX;
      var now = performance.now();
      var dt = Math.max(8, now - dragState.lastT);
      var instVx = ((e.clientX - dragState.lastX) / dt) * 1000;
      var instVy = ((e.clientY - dragState.lastY) / dt) * 1000;
      dragState.vx = dragState.vx * 0.45 + instVx * 0.55;
      dragState.vy = dragState.vy * 0.45 + instVy * 0.55;
      dragState.lastX = e.clientX;
      dragState.lastY = e.clientY;
      dragState.lastT = now;
      dragState.moved = Math.max(dragState.moved, Math.hypot(dx, dy));

      if (dragState.moved < 3) return;

      var pull = rubberBand(PRESS_PULL + dy);
      var tipX = clamp(dx * 0.30, -12, 12);
      var bendX = clamp(tipX * 0.52 - dragState.vx * 0.0018, -10, 10);

      if (!dragState.triggered && pull >= TRIGGER_Y) {
        dragState.triggered = true;
        dragState.detentUntil = now + 65;
        cordWrap.classList.add("is-triggered");
        toggleThemeWithClick();
      }

      /* Crisp two-stage mechanical detent kickback on trigger */
      var detentOffset = (dragState.detentUntil > now) ? -2.0 : 0;
      cordSpring.snap([pull + detentOffset, tipX, bendX]);
    });

    function finishPull(e) {
      if (!dragState || (e && e.pointerId !== dragState.id)) return;
      var info = dragState;
      dragState = null;
      cordWrap.classList.remove("is-pressed", "is-pulling", "is-triggered");
      try { if (e) themeBtn.releasePointerCapture(e.pointerId); } catch (_) {}

      if (!info.triggered && info.moved < 6) {
        triggerPullSequence();
        return;
      }

      var dy = e ? (e.clientY - info.startY) : 0;
      if (!info.triggered && info.vy > 280 && dy > 6) {
        info.triggered = true;
        toggleThemeWithClick();
      }

      var targetY = restY();
      if (prefersReducedMotion()) {
        cordSpring.snap([targetY, 0, 0]);
        return;
      }

      var cur = cordSpring.values();
      var relVy = clamp(info.vy * 0.18, -260, 160) + (info.triggered ? -65 : 0);
      var relVx = clamp(info.vx * 0.16, -140, 140);
      var relBend = clamp(relVx * 0.55 - cur[1] * 3.0, -120, 120);
      cordSpring.set([targetY, 0, 0]);
      cordSpring.impulse([relVy, relVx, relBend]);
    }

    themeBtn.addEventListener("pointerup", finishPull);
    themeBtn.addEventListener("pointercancel", finishPull);

    themeBtn.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        triggerPullSequence();
      }
    });

    syncAria();
    cordSpring.snap([0, 0, 0]);
  })();

  document.querySelectorAll("[data-skin-pick]").forEach(function (chip) {
    chip.classList.toggle("is-active", chip.dataset.skinPick === state.skin);
    chip.addEventListener("click", function () {
      state.skin = chip.dataset.skinPick || "flexoki";
      root.dataset.skin = state.skin;
      if (state.skin === "abyssal" && state.theme !== "dark") {
        state.theme = "dark";
        root.dataset.theme = "dark";
        try { localStorage.setItem("pf-theme", "dark"); } catch (_) {}
        var toggleEl = document.getElementById("pf-theme-toggle");
        if (toggleEl) toggleEl.setAttribute("aria-checked", "true");
      }
      try { localStorage.setItem("pf-skin", state.skin); } catch (_) {}
      document.querySelectorAll("[data-skin-pick]").forEach(function (c) {
        c.classList.toggle("is-active", c === chip);
      });
      pulseDetent(chip);
      if (state.p1Tinted) {
        state.p1Tinted = false;
        applyCustomPageTint(null);
      }
      audio.tap();
      drawStepResponse();
    });
  });

  var backTopBtn = document.getElementById("pf-scroll-top");
  if (backTopBtn) {
    backTopBtn.addEventListener("click", function () {
      audio.tap();
      window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    });
  }

  /* Shared True Tooltip State Machine (500ms cold / 300ms warm / 100ms leave) */
  (function initTrueTooltip() {
    var tip = document.getElementById("pf-true-tooltip");
    var tipInner = document.getElementById("pf-tt-inner");
    if (!tip || !tipInner) return;

    var showTimer = 0;
    var hideTimer = 0;
    var warmUntil = 0;
    var isOpen = false;
    var activeAnchor = null;

    var tipSpring = createLiveSpring([0, 0], function (v) {
      tip.style.transform = "translate3d(" + v[0].toFixed(1) + "px, " + v[1].toFixed(1) + "px, 0)";
    }, { kScale: 1.25, cScale: 1.2 });

    function placeTooltip(anchor, snap) {
      var text = (state.lang === "en" && anchor.getAttribute("data-tooltip-en"))
        || anchor.getAttribute("data-tooltip");
      if (!text) return;
      tipInner.textContent = text;
      var ar = anchor.getBoundingClientRect();
      var tr = tip.getBoundingClientRect();
      var x = ar.left + ar.width / 2 - tr.width / 2;
      var y = ar.bottom + 8;
      if (x + tr.width > window.innerWidth - 62) x = window.innerWidth - 62 - tr.width;
      if (x < 8) x = 8;
      if (y + tr.height > window.innerHeight - 8) y = ar.top - tr.height - 8;
      if (snap) tipSpring.snap([x, y]);
      else tipSpring.set([x, y]);
    }

    function openFor(anchor, immediate) {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
      var wasOpen = isOpen;
      activeAnchor = anchor;
      var delay = (immediate || wasOpen || performance.now() < warmUntil) ? 0 : 500;
      showTimer = setTimeout(function () {
        isOpen = true;
        tip.classList.add("is-open");
        tip.setAttribute("aria-hidden", "false");
        placeTooltip(anchor, !wasOpen);
      }, delay);
    }

    function closeTip(immediate) {
      clearTimeout(showTimer);
      clearTimeout(hideTimer);
      var run = function () {
        if (isOpen) warmUntil = performance.now() + 300;
        isOpen = false;
        activeAnchor = null;
        tip.classList.remove("is-open");
        tip.setAttribute("aria-hidden", "true");
      };
      if (immediate) run();
      else hideTimer = setTimeout(run, 100);
    }

    document.addEventListener("pointerover", function (e) {
      if (e.pointerType === "touch") return;
      var target = e.target.closest("[data-tooltip]");
      if (!target) return;
      if (target !== activeAnchor) openFor(target, false);
    });

    document.addEventListener("pointerout", function (e) {
      if (!activeAnchor) return;
      var related = e.relatedTarget;
      if (related && activeAnchor.contains(related)) return;
      closeTip(false);
    });

    document.addEventListener("focusin", function (e) {
      var target = e.target.closest("[data-tooltip]");
      if (target) openFor(target, true);
    });

    document.addEventListener("focusout", function () { closeTip(true); });
    window.addEventListener("scroll", function () { if (isOpen) closeTip(true); }, { passive: true });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && isOpen) closeTip(true);
    });
  })();

  /* ------------------------------------------------------------------------
     9b. Paper × Window Diptych Scene Switcher & Live Paper Memory Sync
     ------------------------------------------------------------------------ */
  (function initPaperWindowSlice() {
    var img = document.getElementById("pw-scene-img");
    var readout = document.getElementById("pw-scene-readout");
    var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-pw-scene]"));
    var activeScene = "whale";

    function updateReadout() {
      if (readout) {
        readout.setAttribute("data-i18n", "pw.scene." + activeScene);
        readout.textContent = t("pw.scene." + activeScene);
      }
    }

    tabs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var scene = btn.getAttribute("data-pw-scene");
        var src = btn.getAttribute("data-src");
        if (!scene || !src) return;
        activeScene = scene;
        tabs.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        pulseDetent(btn);
        if (img) {
          img.src = src;
          pulseDetent(img, "is-settling");
        }
        updateReadout();
        audio.tap();
      });
    });

    try {
      var raw = JSON.parse(localStorage.getItem("paper.todayThumb.v1"));
      if (raw && raw.thumb && raw.count > 0) {
        var box = document.getElementById("pw-paper-thumb");
        var sub = document.getElementById("pw-paper-sub");
        if (box) {
          box.innerHTML = "";
          var thumbImg = document.createElement("img");
          thumbImg.src = raw.thumb;
          thumbImg.alt = "Today's watercolor painting";
          box.appendChild(thumbImg);
        }
        if (sub) {
          sub.removeAttribute("data-i18n");
          sub.textContent = raw.date ? raw.date + " · " + raw.count + " 笔" : t("pw.paperSynced");
        }
      }
    } catch (_) {}
  })();

  /* ------------------------------------------------------------------------
     9c. North 3D Sanctuary Altitude & Dual-Style Preview Slice
     ------------------------------------------------------------------------ */
  (function initNorthSlice() {
    var stage = document.getElementById("pn-stage");
    var readout = document.getElementById("pn-tier-readout");
    var caption = document.getElementById("pn-caption");
    var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-pn-tier]"));
    var styleBtn = document.getElementById("pn-style-btn");
    var activeTier = "h2";
    var isDream = false;

    function syncText() {
      if (readout) {
        readout.setAttribute("data-i18n", "pn.tier." + activeTier);
        readout.textContent = t("pn.tier." + activeTier);
      }
      if (caption) {
        caption.setAttribute("data-i18n", "pn.cap." + activeTier);
        caption.textContent = t("pn.cap." + activeTier);
      }
    }

    tabs.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var tier = btn.getAttribute("data-pn-tier");
        if (!tier || !stage) return;
        activeTier = tier;
        stage.classList.remove("is-h0", "is-h1", "is-h2");
        stage.classList.add("is-" + tier);
        tabs.forEach(function (b) {
          var on = b === btn;
          b.classList.toggle("is-active", on);
          b.setAttribute("aria-selected", on ? "true" : "false");
        });
        pulseDetent(btn);
        syncText();
        audio.tap();
      });
    });

    if (styleBtn && stage) {
      styleBtn.addEventListener("click", function () {
        isDream = !isDream;
        styleBtn.classList.toggle("is-after", isDream);
        styleBtn.setAttribute("aria-checked", isDream ? "true" : "false");
        stage.setAttribute("data-style", isDream ? "dream" : "slate");
        pulseDetent(styleBtn);
        audio.tap();
      });
    }
  })();

  /* ------------------------------------------------------------------------
     10. Initial Hydration & rAF-Throttled Resize Sync
     ------------------------------------------------------------------------ */
  function refreshLayoutMetrics() {
    layoutMetrics.innerWidth = window.innerWidth || 1280;
    layoutMetrics.innerHeight = window.innerHeight || 800;
    layoutMetrics.maxScroll = Math.max(1, document.documentElement.scrollHeight - layoutMetrics.innerHeight);
    if (vernierTrack) {
      layoutMetrics.vernierTrackHeight = vernierTrack.clientHeight;
    }
    refreshPuckTravel();
    refreshSealTravel();
    if (scopeCanvas) {
      var rect = scopeCanvas.getBoundingClientRect();
      layoutMetrics.scopeW = Math.max(260, Math.floor(rect.width || 440));
      layoutMetrics.scopeH = Math.max(76, Math.floor(rect.height || 96));
    }
  }

  var resizeRaf = 0;
  window.addEventListener("resize", function () {
    if (resizeRaf) return;
    resizeRaf = requestAnimationFrame(function () {
      resizeRaf = 0;
      refreshLayoutMetrics();
      drawStepResponse();
      layoutVernierChapters();
      moveNavPill(activeNavIdx, true);
      setWorkFilter(activeFilterIdx, true);
      vernierSpring.snap([getScrollRatio()]);
    });
  }, { passive: true });

  window.addEventListener("load", function () {
    refreshLayoutMetrics();
    layoutVernierChapters();
    vernierSpring.snap([getScrollRatio()]);
  }, { passive: true });

  refreshLayoutMetrics();
  updateSliderFills();
  computePigmentMix();
  applyLanguage();
  layoutVernierChapters();
  vernierSpring.snap([getScrollRatio()]);

  /* ------------------------------------------------------------------------
     11. V2 · Dialkit Collapsible Drawer, Ambient Tint & Live Worlds Lightbox
     ------------------------------------------------------------------------ */
  (function initDialDrawer() {
    var toggleBtn = document.getElementById("pf-dial-drawer-toggle");
    var drawer = document.getElementById("pf-dialkit-drawer");
    var backdrop = document.getElementById("pf-dial-backdrop");
    var closeBtn = document.getElementById("pf-dial-close");
    var miniVal = document.getElementById("pf-dial-mini-val");
    if (!toggleBtn || !drawer) return;

    function syncMini() {
      if (miniVal) miniVal.textContent = "k" + state.k + " · c" + state.c;
    }
    function setOpen(open) {
      drawer.hidden = !open;
      toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        requestAnimationFrame(function () {
          refreshLayoutMetrics();
          drawStepResponse();
          refreshPuckTravel();
        });
      }
      syncMini();
    }

    toggleBtn.addEventListener("click", function () {
      audio.tap();
      setOpen(drawer.hidden);
    });
    if (backdrop) backdrop.addEventListener("click", function () { setOpen(false); });
    if (closeBtn) closeBtn.addEventListener("click", function () { audio.tap(); setOpen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !drawer.hidden) setOpen(false);
    });
    ["pf-range-k", "pf-range-c"].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.addEventListener("input", syncMini);
    });
    document.querySelectorAll("[data-preset], #pf-dial-reset").forEach(function (b) {
      b.addEventListener("click", function () { setTimeout(syncMini, 0); });
    });
    syncMini();
  })();

  (function initLiveWorlds() {
    var WORLDS = (window.DV_WORLDS && window.DV_WORLDS.getPortfolioWorlds)
      ? window.DV_WORLDS.getPortfolioWorlds("..")
      : [];

    var worldsSection = document.getElementById("worlds");
    var lb = document.getElementById("pf-world-lb");
    if (!worldsSection || !lb) return;

    var frame = document.getElementById("pf-lb-frame");
    var loading = document.getElementById("pf-lb-loading");
    var counter = document.getElementById("pf-lb-counter");
    var tagEl = document.getElementById("pf-lb-tag");
    var titleEl = document.getElementById("pf-lb-title");
    var descEl = document.getElementById("pf-lb-desc");
    var swatchEl = document.getElementById("pf-lb-swatch");
    var hexEl = document.getElementById("pf-lb-hex");
    var openLink = document.getElementById("pf-lb-open");
    var prevBtn = document.getElementById("pf-lb-prev");
    var nextBtn = document.getElementById("pf-lb-next");
    var peekPrev = document.getElementById("pf-lb-peek-prev");
    var peekNext = document.getElementById("pf-lb-peek-next");
    var closeBtn = document.getElementById("pf-lb-close");
    var backdrop = document.getElementById("pf-lb-backdrop");

    var activeIdx = 0;

    function setAmbientTint(color) {
      root.style.setProperty("--pf-tint", color || "transparent");
      if (window.DVAbyssal && window.DVAbyssal.setTint) {
        window.DVAbyssal.setTint(color || "transparent");
      }
    }

    function openWorld(idx) {
      activeIdx = (idx + WORLDS.length) % WORLDS.length;
      var w = WORLDS[activeIdx];
      var prevW = WORLDS[(activeIdx - 1 + WORLDS.length) % WORLDS.length];
      var nextW = WORLDS[(activeIdx + 1) % WORLDS.length];

      lb.style.setProperty("--lb-wc", w.color);
      setAmbientTint(w.color);
      counter.textContent = String(activeIdx + 1).padStart(2, "0") + " / " + String(WORLDS.length).padStart(2, "0");
      tagEl.textContent = w.tag;
      titleEl.textContent = w.title;
      descEl.textContent = w.desc;
      swatchEl.style.background = w.color;
      hexEl.textContent = w.color;
      openLink.href = w.href;
      peekPrev.textContent = "← " + prevW.title;
      peekNext.textContent = nextW.title + " →";

      loading.style.display = "grid";
      frame.src = w.href;
      lb.hidden = false;
    }

    function closeWorld() {
      lb.hidden = true;
      frame.src = "about:blank";
      setAmbientTint("transparent");
    }

    frame.addEventListener("load", function () {
      if (frame.src && frame.src !== "about:blank") {
        loading.style.display = "none";
      }
    });

    worldsSection.querySelectorAll(".pf-world-tile").forEach(function (tile) {
      var idx = parseInt(tile.dataset.worldIdx || "0", 10);
      var w = WORLDS[idx];
      if (!w) return;
      tile.addEventListener("mouseenter", function () { setAmbientTint(w.color); });
      tile.addEventListener("focus", function () { setAmbientTint(w.color); });
      tile.addEventListener("mouseleave", function () { if (lb.hidden) setAmbientTint("transparent"); });
      tile.addEventListener("blur", function () { if (lb.hidden) setAmbientTint("transparent"); });
      tile.addEventListener("click", function () {
        audio.tap();
        openWorld(idx);
      });
    });

    prevBtn.addEventListener("click", function () { audio.tap(); openWorld(activeIdx - 1); });
    nextBtn.addEventListener("click", function () { audio.tap(); openWorld(activeIdx + 1); });
    closeBtn.addEventListener("click", function () { audio.tap(); closeWorld(); });
    backdrop.addEventListener("click", closeWorld);
    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") closeWorld();
      else if (e.key === "ArrowLeft") openWorld(activeIdx - 1);
      else if (e.key === "ArrowRight") openWorld(activeIdx + 1);
    });
  })();

  /* ------------------------------------------------------------------------
     12. Playable Mini Games Cabinet & Full-Stage Theater Modal
     ------------------------------------------------------------------------ */
  (function initPlayableGames() {
    var GAMES = (window.DV_WORLDS && window.DV_WORLDS.getPortfolioGames)
      ? window.DV_WORLDS.getPortfolioGames("..")
      : [];

    var gamesSection = document.getElementById("games");
    var modal = document.getElementById("pf-game-modal");
    if (!gamesSection || !modal || !GAMES.length) return;

    var frame = document.getElementById("pf-game-frame");
    var loading = document.getElementById("pf-game-loading");
    var numEl = document.getElementById("pf-game-modal-num");
    var titleEl = document.getElementById("pf-game-modal-title");
    var mediumEl = document.getElementById("pf-game-modal-medium");
    var controlsEl = document.getElementById("pf-game-controls");
    var modalRecEl = document.getElementById("pf-game-modal-record");
    var standaloneLink = document.getElementById("pf-game-standalone");
    var prevBtn = document.getElementById("pf-game-prev");
    var nextBtn = document.getElementById("pf-game-next");
    var reloadBtn = document.getElementById("pf-game-reload");
    var closeBtn = document.getElementById("pf-game-close");
    var backdrop = document.getElementById("pf-game-backdrop");

    var activeIdx = 0;

    function setAmbientTint(color) {
      root.style.setProperty("--pf-tint", color || "transparent");
      if (window.DVAbyssal && window.DVAbyssal.setTint) {
        window.DVAbyssal.setTint(color || "transparent");
      }
    }

    function readRecord(game) {
      if (!game || !game.storageKey) return 0;
      try {
        return Number(localStorage.getItem(game.storageKey) || 0) || 0;
      } catch (_) {
        return 0;
      }
    }

    function syncGameRecords() {
      GAMES.forEach(function (g) {
        var val = readRecord(g);
        var badge = gamesSection.querySelector('[data-game-record="' + g.id + '"]');
        if (badge) {
          if (val > 0) {
            badge.textContent = g.recordLabel + " · " + val;
            badge.hidden = false;
          } else {
            badge.hidden = true;
          }
        }
      });
      if (!modal.hidden) {
        var cur = GAMES[activeIdx];
        var v = readRecord(cur);
        if (modalRecEl) {
          modalRecEl.textContent = v > 0 ? (cur.recordLabel + " · " + v) : "";
        }
      }
    }

    function buildFrameUrl(game) {
      var sep = game.href.indexOf("?") === -1 ? "?" : "&";
      var themeParam = state.theme === "dark" ? "dark" : "light";
      return game.href + sep + "theme=" + themeParam;
    }

    function syncModalCopy(g) {
      var isEn = state.lang === "en";
      numEl.textContent = g.num;
      titleEl.textContent = isEn && g.titleEn ? g.titleEn : g.title;
      mediumEl.textContent = g.medium;
      controlsEl.textContent = isEn && g.controlsEn ? g.controlsEn : g.controls;
      var v = readRecord(g);
      modalRecEl.textContent = v > 0 ? (g.recordLabel + " · " + v) : "";
    }

    function openGame(idx, forceReload) {
      activeIdx = (idx + GAMES.length) % GAMES.length;
      var g = GAMES[activeIdx];
      modal.style.setProperty("--lb-wc", g.color);
      setAmbientTint(g.color);
      syncModalCopy(g);
      standaloneLink.href = g.href;

      loading.style.display = "grid";
      var nextUrl = buildFrameUrl(g);
      if (forceReload) {
        frame.src = "about:blank";
        setTimeout(function () { frame.src = nextUrl; }, 20);
      } else {
        frame.src = nextUrl;
      }
      modal.hidden = false;
    }

    function closeGame() {
      if (modal.hidden) return;
      modal.hidden = true;
      frame.src = "about:blank";
      setAmbientTint("transparent");
      syncGameRecords();
    }

    frame.addEventListener("load", function () {
      if (frame.src && frame.src !== "about:blank") {
        loading.style.display = "none";
        try { frame.contentWindow && frame.contentWindow.focus(); } catch (_) {}
      }
    });

    gamesSection.querySelectorAll(".pf-game-card").forEach(function (card) {
      var id = card.getAttribute("data-game-id");
      var idx = GAMES.findIndex(function (g) { return g.id === id; });
      if (idx === -1) return;
      var g = GAMES[idx];
      card.addEventListener("mouseenter", function () { setAmbientTint(g.color); });
      card.addEventListener("focusin", function () { setAmbientTint(g.color); });
      card.addEventListener("mouseleave", function () { if (modal.hidden) setAmbientTint("transparent"); });
      card.addEventListener("focusout", function () { if (modal.hidden) setAmbientTint("transparent"); });
    });

    gamesSection.querySelectorAll("[data-game-play]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-game-play");
        var idx = GAMES.findIndex(function (g) { return g.id === id; });
        if (idx === -1) return;
        audio.tap();
        openGame(idx, false);
      });
    });

    if (prevBtn) prevBtn.addEventListener("click", function () { audio.tap(); openGame(activeIdx - 1, false); });
    if (nextBtn) nextBtn.addEventListener("click", function () { audio.tap(); openGame(activeIdx + 1, false); });
    if (reloadBtn) reloadBtn.addEventListener("click", function () { audio.tap(); openGame(activeIdx, true); });
    if (closeBtn) closeBtn.addEventListener("click", function () { audio.tap(); closeGame(); });
    if (backdrop) backdrop.addEventListener("click", closeGame);

    document.addEventListener("keydown", function (e) {
      if (modal.hidden) return;
      if (e.key === "Escape") closeGame();
    });

    window.addEventListener("storage", syncGameRecords);
    var langBtn = document.getElementById("pf-lang-toggle");
    if (langBtn) {
      langBtn.addEventListener("click", function () {
        if (!modal.hidden) setTimeout(function () { syncModalCopy(GAMES[activeIdx]); }, 0);
      });
    }

    syncGameRecords();
  })();

  /* ------------------------------------------------------------------------
     17. Hero 2026 Showreel Theater Modal (GitHub Release + Local Dev Fallback)
     ------------------------------------------------------------------------ */
  (function initShowreelTheater() {
    var trigger = document.getElementById("pf-reel-trigger");
    var modal = document.getElementById("pf-reel-modal");
    var video = document.getElementById("pf-reel-video");
    var backdrop = document.getElementById("pf-reel-backdrop");
    var closeBtn = document.getElementById("pf-reel-close");
    var fallback = document.getElementById("pf-reel-fallback");
    var retryBtn = document.getElementById("pf-reel-retry");
    if (!trigger || !modal || !video) return;

    var releaseSrc = trigger.getAttribute("data-release-src") || "";
    var localSrc = trigger.getAttribute("data-local-src") || "";
    var isLocalHost = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(window.location.hostname);
    var sources = isLocalHost && localSrc ? [localSrc, releaseSrc] : [releaseSrc];
    sources = sources.filter(Boolean);

    var sourceIdx = 0;

    function loadCurrentSource() {
      if (fallback) fallback.hidden = true;
      var src = sources[sourceIdx];
      if (!src) {
        if (fallback) fallback.hidden = false;
        return;
      }
      if (video.getAttribute("src") !== src) {
        video.setAttribute("src", src);
        video.load();
      }
      var playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(function () { /* autoplay blocked: user clicks native controls */ });
      }
    }

    function openReel() {
      audio.tap();
      sourceIdx = 0;
      modal.hidden = false;
      loadCurrentSource();
    }

    function closeReel() {
      if (modal.hidden) return;
      audio.tap();
      try { video.pause(); } catch (_) {}
      modal.hidden = true;
    }

    video.addEventListener("error", function () {
      if (modal.hidden) return;
      if (sourceIdx + 1 < sources.length) {
        sourceIdx += 1;
        loadCurrentSource();
      } else if (fallback) {
        fallback.hidden = false;
      }
    });

    video.addEventListener("canplay", function () {
      if (fallback) fallback.hidden = true;
    });

    trigger.addEventListener("click", openReel);
    if (closeBtn) closeBtn.addEventListener("click", closeReel);
    if (backdrop) backdrop.addEventListener("click", closeReel);
    if (retryBtn) {
      retryBtn.addEventListener("click", function () {
        audio.tap();
        sourceIdx = 0;
        video.removeAttribute("src");
        loadCurrentSource();
      });
    }

    document.addEventListener("keydown", function (e) {
      if (modal.hidden) return;
      if (e.key === "Escape") {
        closeReel();
      } else if (e.key === " " && document.activeElement !== video) {
        e.preventDefault();
        if (video.paused) video.play().catch(function () {});
        else video.pause();
      }
    });
  })();
})();
