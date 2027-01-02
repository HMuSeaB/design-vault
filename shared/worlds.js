/* ==========================================================================
   Design Vault — Single Source of Truth for Cross-Site Worlds & Compass
   Consumed by `shared/vault-compass.js` and `portfolio/portfolio.js`.
   Zero-build global script so both `https://` and local `file://` work.
   ========================================================================== */
(function (global) {
  "use strict";

  var COMPASS_INNER = [
    { id: "gallery",  label: "GALLERY",  zh: "设计系统画廊", sub: "117 套规范 · 5 套蓝图", href: "gallery/index.html", angle: -135 },
    { id: "controls", label: "CONTROLS", zh: "微控件工作台", sub: "64 件连续弹簧控件",     href: "gallery/controls.html", angle: -45 },
    { id: "blog",     label: "BLOG",     zh: "深海博客皮肤", sub: "Abyssal 阅读蓝图",       href: "gallery/blueprints/blog-reader.html?skin=abyssal", angle: 45 },
    { id: "showcase", label: "SHOWCASE", zh: "动效博客展站", sub: "分裂幕帘 · 双态博客",    href: "showcase/index.html?skin=abyssal", angle: 135 }
  ];

  var COMPASS_OUTER = [
    { id: "window", label: "WINDOW", zh: "一扇窗",     sub: "三幕 Cinemagraph 实景",         href: "window/index.html",  angle: -154 },
    { id: "paper",  label: "PAPER",  zh: "一张纸",     sub: "水彩混色情绪画纸",               href: "paper/index.html",   angle: -103 },
    { id: "north",  label: "NORTH",  zh: "旧城以北",   sub: "三层 3D 文学天色空间",           href: "north/index.html",   angle: -51 },
    { id: "qishi",  label: "QISHI",  zh: "栖时 · 四季", sub: "四季晨昏手帐 · 拾字博客 · 动画图标", href: "qishi/index.html",   angle: 0 },
    { id: "eaves",  label: "EAVES",  zh: "一檐雨",     sub: "檐下光学雨水调律",               href: "eaves/index.html",   angle: 51 },
    { id: "box",    label: "BOX",    zh: "9格标本箱",  sub: "拖拽策展 · 拼图导出",            href: "gallery/box.html",   angle: 103 },
    { id: "tide",   label: "TIDE",   zh: "潮汐灯塔",   sub: "WebGL2 24h 海面潮汐",           href: "tide/index.html",    angle: 154 }
  ];

  /* Portfolio Live Worlds + Standalone Experiments (root-relative paths) */
  var PORTFOLIO_WORLDS = [
    { id: "window",   title: "一扇窗 · Window", tag: "CINEMAGRAPH", color: "#2A6E82", href: "window/index.html", desc: "代码驱动 10 秒无缝循环 Cinemagraph：白昼鲸鱼电车、深夜慢车与雨夜书房三幕实景，支持擦雾气与实时 Web Audio 声景。" },
    { id: "paper",    title: "一张纸 · Paper", tag: "WATERCOLOR", color: "#C97B5A", href: "paper/index.html", desc: "零依赖真实水彩混色与清水晕染情绪画纸，作品自动通过同源 localStorage 同步进「一扇窗」的窗边相框。" },
    { id: "north",    title: "旧城以北 · North", tag: "3D SKY", color: "#4D7BA3", href: "north/index.html", desc: "一镜到底三层文学天色空间（人间檐下 → 晨昏测绘 → 天空之城），实时解算 NOAA 晨昏交界线与双风格切换。" },
    { id: "eaves",    title: "一檐雨 · Eaves", tag: "OPTICAL RAIN", color: "#3F6258", href: "eaves/index.html", desc: "檐下光学雨水实时渲染与 Auto-LookDev 自动光学调律实验室，验证真实物理光散射与静谧节奏。" },
    { id: "tide",     title: "潮汐灯塔 · Tide", tag: "WEBGL2 SEA", color: "#234B6E", href: "tide/index.html", desc: "WebGL2 实时海面潮汐、二十四小时天色演进与海灯声景，随现实时间呼吸的海滨灯塔。" },
    { id: "blog",     title: "深海博客 · Abyssal", tag: "BLOG SKIN", color: "#8FC8CC", href: "gallery/blueprints/blog-reader.html?skin=abyssal", desc: "将深海潜航画风内化为第 12 套可复用博客皮肤：高对比暗舱阅读、左侧深度标尺、体积光氛围开关与水粉荧光笔。" },
    { id: "showcase", title: "动效博客 · Showcase", tag: "YUI MOTION", color: "#5E7B94", href: "showcase/index.html?skin=abyssal", desc: "零构建个人博客展示站：分裂号角幕帘、7 组精密机械动效原语，并支持一键在极简白纸与 Abyssal 深海皮肤间切换。" },
    { id: "gallery",  title: "设计画廊 · Gallery", tag: "117 STYLES", color: "#B8832A", href: "gallery/index.html", desc: "117 套量化 DESIGN.md 设计规范、64 件零依赖连续弹簧微控件工作台与 5 套多皮肤生产蓝图总索引。" },
    { id: "qishi",    title: "栖时 · Qishi", tag: "FOUR SEASONS", color: "#C8663B", href: "qishi/index.html", desc: "四季晨昏登山手帐、700px 单栏衬线拾字博客与 28 枚原创双色动画 SVG 图标库三合一，支持人物换装与本地 JSON 备份。" },
    { id: "moon",     title: "一盂月色 · Moon in Celadon", tag: "CELADON CANVAS", color: "#6F8E84", href: "portfolio/experiments/moon-in-celadon.html", desc: "单文件 Canvas 互动实验：轻触青瓷茶盂水面激起月影涟漪与温润釉光，随指针起伏体验宋瓷静气。" },
    { id: "silence",  title: "纸孔与风 · Perforated Silence", tag: "PAPER & WIND", color: "#B5A082", href: "portfolio/experiments/perforated-silence.html", desc: "触纸成孔、随风过齿的极简单文件画布实验：在暗色或宣纸表面穿孔，感受风粒穿孔折射出的呼吸节奏。" },
    { id: "solari",   title: "机械翻页板 · Solari 1966", tag: "SPLIT-FLAP", color: "#C88A38", href: "portfolio/experiments/solari-1966.html", desc: "致敬 1966 年 Solari di Udine 机场机械翻牌时刻表：单文件还原分体翻片节奏、清脆翻页声与自定义文字输入。" },
    { id: "eaves3d",  title: "听雨轩 3D · Eaves 3D", tag: "WEBGL2 3D", color: "#4A7C6F", href: "portfolio/experiments/eaves-3d.html", desc: "纯代码零素材构建的 WebGL2 第一人称江南水榭：支持亭内漫游、V 键自由飞游、晴昼/夜雨切换与空间躲雨雨声。" },
    { id: "prose",    title: "文字节拍台 · Prose X-Ray", tag: "EDITORIAL TOOL", color: "#B85A3A", href: "portfolio/experiments/prose-rhythm-xray.html", desc: "离线行文节拍解剖台：按句长、段落密度与标点停顿实时绘制 X 光色带，辅助打磨长短句呼吸感。" },
    { id: "proof",    title: "活字压印试纸 · Proof", tag: "LETTERPRESS", color: "#C84B31", href: "portfolio/experiments/promptc-proof.html", desc: "promptc 提示词编译器的全幅棉纸压印试纸页：模拟铅字凸版压痕、裁切角线与朱印落款。" }
  ];

  /* Portfolio Playable Mini Games (root-relative paths, zero-dependency single files) */
  var PORTFOLIO_GAMES = [
    {
      id: "strung",
      num: "GAME 01",
      title: "引弦 · STRUNG",
      titleEn: "STRUNG · Acoustic Deflection",
      medium: "CANVAS 2D · WEB AUDIO",
      color: "#C6412D",
      href: "portfolio/games/strung.html",
      desc: "按住拖出紧绷琴弦，借弦折射弹珠并按弦长奏响 D 大调五声泛音；拉弦时进入凝神慢镜，提前布下多根弦可触发连续折弦连击。",
      descEn: "Drag to stretch taut silk strings and deflect a brass marble into shrinking vermilion rings. Each string rings in D-major pentatonic pitch by length, with slow-motion aiming and multi-bounce combos.",
      controls: "按住拖弦 · 松手折射入环 · M 静音 · Space 重开",
      controlsEn: "Drag to string · Deflect into ring · M mute · Space restart",
      storageKey: "dv_strung_best_v1",
      recordLabel: "BEST",
      recordUnit: "pts"
    },
    {
      id: "tumbler",
      num: "GAME 02",
      title: "听锁 · TUMBLER",
      titleEn: "TUMBLER · Acoustic Lockpicking",
      medium: "PURE SVG · PROCEDURAL FOLEY",
      color: "#DF4B1E",
      href: "portfolio/games/tumbler.html",
      desc: "零 Canvas、零计时、纯 SVG 精密机械弹子锁剖面。凭阻力与应力线摸出绑定顺序，听清剪切线咔嗒顿点顺势松手；高阶锁含工字防盗弹子（SPOOL）与无限程序化锁芯。",
      descEn: "Zero-canvas, zero-timer pure SVG cutaway pin-tumbler lock. Feel binding-pin resistance and stress lines, release on the crisp shear-line click, and clear spool-pin false sets across procedural locks.",
      controls: "按住顶起弹子 · 或键盘 ←/→ 选柱 ↑/Space 顶起 · R 泄力",
      controlsEn: "Hold pin to lift · or ←/→ select & ↑/Space lift · R release",
      storageKey: "dv_tumbler_solved_v1",
      recordLabel: "OPENED",
      recordUnit: "locks"
    },
    {
      id: "overprint",
      num: "GAME 03",
      title: "套印 · OVERPRINT",
      titleEn: "OVERPRINT · Risograph Registration",
      medium: "CSS MULTIPLY · RISO",
      color: "#1E6BE0",
      href: "portfolio/games/overprint.html",
      desc: "零 Canvas、零 SVG，纯 DOM 与 CSS mix-blend-mode: multiply 减色孔版套印。拖动并旋转群青、朱红、姜黄三块半透明色版套准目标样张，观察四角十字套准线从错色收敛至吻合。",
      descEn: "Zero-canvas, zero-SVG pure CSS multiply Risograph registration puzzle. Drag and rotate translucent Cobalt, Vermilion, and Ochre plates to match the specimen proof as the corner crosshairs converge.",
      controls: "拖动色版 · 右键或 R 旋转 90° · 1/2/3 换色版 · 方向键微调",
      controlsEn: "Drag plate · Right-click or R rotate 90° · 1/2/3 ink · Arrows nudge",
      storageKey: "dv_overprint_solved_v1",
      recordLabel: "PRINTED",
      recordUnit: "editions"
    },
    {
      id: "nodal",
      num: "GAME 04",
      title: "驻波 · NODAL",
      titleEn: "NODAL · Chladni Resonance",
      medium: "WEBGL2 GLSL · CYMATICS",
      color: "#D4A44C",
      href: "portfolio/games/nodal.html",
      desc: "实时 WebGL2 GLSL 克拉尼声学振板与连续谐波共振。拖动振板或边缘双轴刻度线调谐 (m, n) 驻波频率，让石英沙脊同时穿过全部星标，听杂音收敛为纯净和弦。",
      descEn: "Real-time WebGL2 GLSL Chladni acoustic plate and harmonic drone. Drag across the plate or optical edge rails to tune (m, n) standing waves until every beacon settles into silence.",
      controls: "拖动振板调谐 (m, n) · 边缘刻度单轴微调 · 方向键精调 · M 静音",
      controlsEn: "Drag plate to tune (m, n) · Edge rails single-axis · Arrows fine-tune · M mute",
      storageKey: "dv_nodal_tuned_v1",
      recordLabel: "TUNED",
      recordUnit: "plates"
    }
  ];

  function getPortfolioWorlds(rootPrefix) {
    var base = rootPrefix ? rootPrefix.replace(/\/+$/, "") + "/" : "../";
    return PORTFOLIO_WORLDS.map(function (w) {
      var href = w.href.indexOf("portfolio/") === 0
        ? "./" + w.href.slice("portfolio/".length)
        : base + w.href;
      return {
        id: w.id,
        title: w.title,
        tag: w.tag,
        color: w.color,
        href: href,
        desc: w.desc
      };
    });
  }

  function getPortfolioGames(rootPrefix) {
    var base = rootPrefix ? rootPrefix.replace(/\/+$/, "") + "/" : "../";
    return PORTFOLIO_GAMES.map(function (g) {
      var href = g.href.indexOf("portfolio/") === 0
        ? "./" + g.href.slice("portfolio/".length)
        : base + g.href;
      return {
        id: g.id,
        num: g.num,
        title: g.title,
        titleEn: g.titleEn,
        medium: g.medium,
        color: g.color,
        href: href,
        desc: g.desc,
        descEn: g.descEn,
        controls: g.controls,
        controlsEn: g.controlsEn,
        storageKey: g.storageKey,
        recordLabel: g.recordLabel,
        recordUnit: g.recordUnit
      };
    });
  }

  global.DV_WORLDS = {
    compass: {
      inner: COMPASS_INNER,
      outer: COMPASS_OUTER
    },
    portfolio: PORTFOLIO_WORLDS,
    games: PORTFOLIO_GAMES,
    getPortfolioWorlds: getPortfolioWorlds,
    getPortfolioGames: getPortfolioGames
  };
})(typeof window !== "undefined" ? window : this);
