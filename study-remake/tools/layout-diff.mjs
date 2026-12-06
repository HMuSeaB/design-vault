/**
 * layout-diff.mjs — 首屏布局的「盒模型对拍」
 *
 * 不截图、不肉眼看，直接量每个 landmark 的 getBoundingClientRect + 计算样式，
 * 两个 URL 各跑一遍，逐项列差值。差多少 px、字号差多少，一眼看完。
 *
 * 用法: node tools/layout-diff.mjs <原站URL> <本地URL> [w] [h]
 */
import { chromium } from "playwright-core";

const [urlA, urlB, W = "1080", H = "611"] = process.argv.slice(2);
if (!urlB) {
  console.error("用法: node tools/layout-diff.mjs <原站> <本地> [w] [h]");
  process.exit(1);
}

const MEASURE = () => {
  const r = (el) => {
    if (!el) return null;
    const b = el.getBoundingClientRect();
    return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height) };
  };
  const all = Array.from(document.querySelectorAll("body *"));

  /* 1) 装饰墙：子元素多、偏居左右、宽度 120~420 */
  const walls = all
    .filter((el) => el.children.length >= 6)
    .map((el) => ({ el, ...r(el) }))
    .filter((o) => o.w >= 120 && o.w <= 460 && o.h > 200 && (o.x < innerWidth * 0.25 || o.x + o.w > innerWidth * 0.75));

  /* 2) hero 卡片：宽 500~900，宽高比接近 1.8~2.0 */
  const hero = all
    .map((el) => ({ el, ...r(el) }))
    .find((o) => o.w >= 480 && o.w <= 900 && o.h > 200 && o.h < 520 && o.w / o.h > 1.7 && o.w / o.h < 2.1);

  /* 3) 圆形头像：border-radius 50% 且 80~140 */
  const avatar = all
    .map((el) => ({ el, ...r(el), br: getComputedStyle(el).borderRadius }))
    .find((o) => o.br.startsWith("50%") && o.w >= 60 && o.w <= 160 && o.h === o.w);

  /* 4) header 条 */
  const header = all
    .filter((el) => getComputedStyle(el).position === "fixed" && el.getBoundingClientRect().top < 4)
    .map((el) => ({ el, ...r(el) }))
    .sort((a, b) => b.w - a.w)[0];

  /* 5) 关键文本的字号 */
  const fs = (sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const cs = getComputedStyle(el);
    return { size: cs.fontSize, weight: cs.fontWeight, lh: cs.lineHeight };
  };

  const heroEl = hero && hero.el;
  return {
    viewport: [innerWidth, innerHeight],
    header: header ? { ...header, el: undefined } : null,
    logoW: (() => {
      const l = document.querySelector("header img, .brand svg, .brand img, [class*=brand] svg, [class*=brand] img");
      return l ? Math.round(l.getBoundingClientRect().width) : null;
    })(),
    hero: hero ? { x: hero.x, y: hero.y, w: hero.w, h: hero.h } : null,
    heroRadius: heroEl ? getComputedStyle(heroEl).borderRadius : null,
    heroBg: heroEl ? getComputedStyle(heroEl).backgroundColor : null,
    walls: walls.map((o) => ({ x: o.x, y: o.y, w: o.w, h: o.h, kids: o.el.children.length })),
    avatar: avatar ? { w: avatar.w, h: avatar.h } : null,
    h1: fs("h1"),
    intro: fs(".intro"),
    spec: fs(".spec, .specs dd"),
    nav: fs(".site-nav a, header button")
  };
};

async function grab(url) {
  const b = await chromium.launch({ channel: "chrome", args: ["--no-sandbox"] });
  const p = await b.newPage({ viewport: { width: +W, height: +H } });
  await p.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 }).catch(() => {});
  await p.waitForTimeout(3200);
  const d = await p.evaluate(MEASURE);
  await b.close();
  return d;
}

const A = await grab(urlA);
const B = await grab(urlB);

const show = (o) => (o ? `x${o.x} y${o.y} ${o.w}x${o.h}` : "—");
const line = (k, a, b) => {
  const same = JSON.stringify(a) === JSON.stringify(b);
  console.log(`${same ? "   " : "!! "}${k.padEnd(14)} 原站=${String(a).padEnd(30)} 本地=${b}`);
};

console.log(`\n视口 ${W}x${H}\n`);
console.log("== 盒模型 ==");
line("header", show(A.header), show(B.header));
line("logo 宽", A.logoW, B.logoW);
line("hero 卡片", show(A.hero), show(B.hero));
line("hero 圆角", A.heroRadius, B.heroRadius);
line("hero 底色", A.heroBg, B.heroBg);
line("头像", A.avatar && `${A.avatar.w}x${A.avatar.h}`, B.avatar && `${B.avatar.w}x${B.avatar.h}`);

console.log("\n== 装饰墙 ==");
console.log("原站:", A.walls.length ? A.walls.map((w) => `${w.w}x${w.h}@${w.x},${w.y}(${w.kids}子)`).join("  ") : "无");
console.log("本地:", B.walls.length ? B.walls.map((w) => `${w.w}x${w.h}@${w.x},${w.y}(${w.kids}子)`).join("  ") : "无");

console.log("\n== 字号 ==");
for (const k of ["h1", "intro", "spec", "nav"]) {
  line(k, JSON.stringify(A[k]), JSON.stringify(B[k]));
}

/* 汇总差异条数 */
let bad = 0;
const cmp = (k, a, b) => { if (JSON.stringify(a) !== JSON.stringify(b)) bad++; };
cmp("header", show(A.header), show(B.header));
cmp("hero", show(A.hero), show(B.hero));
cmp("avatar", A.avatar && A.avatar.w, B.avatar && B.avatar.w);
console.log(`\n主要盒模型差异: ${bad} 项`);
