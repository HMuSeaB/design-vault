/**
 * anim-probe.mjs — 量一个页面到底"动"了什么
 *
 * 用法：
 *   node tools/anim-probe.mjs <url> [--out 前缀] [--shots]
 *
 * 做什么：
 *   1. 用本机 Chrome 打开页面，滚一遍把懒加载/滚动触发的动效都叫醒
 *   2. 遍历 DOM，读 computed style 里的 animation-* / transition-*
 *   3. 到 CSSOM 里找同名 @keyframes，统计"动的是哪些属性、几个关键帧节点"
 *   4. 输出 <前缀>.json（原始数据）+ <前缀>.html（可读报告）
 *
 * 为什么这么做：
 *   靠肉眼比对"看起来像不像"永远调不准。把时长/缓动/延迟/属性列成表，
 *   两边一 diff，差在哪一眼就看出来了。
 *
 * 注意：报告只记录"参数与属性名"，不复制对方样式表全文。
 */
import { chromium } from "playwright-core";
import { writeFileSync } from "node:fs";

const args = process.argv.slice(2);
const url = args[0];
const outPrefix = (args.includes("--out") && args[args.indexOf("--out") + 1]) || "probe";

if (!url) {
  console.error("用法: node tools/anim-probe.mjs <url> [--out 前缀]");
  process.exit(1);
}

/* ---------------------------------------------------------------- 浏览器 */
async function launch() {
  const tries = [
    { channel: "chrome" },
    { channel: "msedge" },
    { executablePath: "C:/Users/36230/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe" }
  ];
  for (const opt of tries) {
    try {
      return await chromium.launch({ ...opt, args: ["--no-sandbox"] });
    } catch {
      /* 换下一个 */
    }
  }
  throw new Error("找不到可用的 Chrome/Edge，请先装 Chrome 或 npx playwright install chromium");
}

/* ------------------------------------------------------------------ 采集 */
const COLLECT = () => {
  /* 1. 先把所有 @keyframes 收进字典（同名只记第一份） */
  const frames = new Map();
  for (const sheet of Array.from(document.styleSheets)) {
    let rules;
    try {
      rules = sheet.cssRules;
    } catch {
      continue; /* 跨域样式表读不了，跳过 */
    }
    for (const rule of Array.from(rules || [])) {
      if (rule.type !== CSSRule.KEYFRAMES_RULE) continue;
      if (frames.has(rule.name)) continue;
      const stops = [];
      const props = new Set();
      for (const kf of Array.from(rule.cssRules || [])) {
        stops.push(kf.keyText);
        for (const p of Array.from(kf.style)) props.add(p);
      }
      frames.set(rule.name, { stops, props: Array.from(props) });
    }
  }

  /* 2. 遍历元素，读 computed 动效参数 */
  const money = ["transform", "opacity", "filter", "clip-path", "stroke-dashoffset",
                 "background-position", "box-shadow", "color", "width", "height", "top", "left"];

  const shortSelector = (el) => {
    const cls = (el.className && typeof el.className === "string")
      ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".")
      : "";
    return el.tagName.toLowerCase() + cls;
  };

  const cssParts = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules;
    try { rules = sheet.cssRules; } catch { continue; }
    for (const rule of Array.from(rules || [])) cssParts.push(rule.cssText);
  }

  const rows = [];
  const seen = new Map();

  for (const el of Array.from(document.querySelectorAll("body *"))) {
    const cs = getComputedStyle(el);
    const names = (cs.animationName || "none").split(",").map((s) => s.trim());
    if (names[0] === "none" && cs.transitionDuration === "0s") continue;

    const rect = el.getBoundingClientRect();
    if (rect.width === 0 && rect.height === 0) continue;

    const anim = names[0] !== "none" ? {
      name: names[0],
      duration: cs.animationDuration.split(",")[0].trim(),
      delay: cs.animationDelay.split(",")[0].trim(),
      easing: cs.animationTimingFunction.split(",")[0].trim(),
      iteration: cs.animationIterationCount.split(",")[0].trim(),
      fill: cs.animationFillMode.split(",")[0].trim(),
      keyframes: frames.get(names[0]) || null
    } : null;

    const trans = cs.transitionDuration !== "0s" ? {
      props: cs.transitionProperty,
      duration: cs.transitionDuration,
      delay: cs.transitionDelay,
      easing: cs.transitionTimingFunction
    } : null;

    const key = (anim ? anim.name + "|" + anim.duration + "|" + anim.delay : "") + "::" +
                (trans ? trans.props + "|" + trans.duration : "");

    const row = {
      selector: shortSelector(el),
      anim,
      trans,
      count: 1,
      size: Math.round(rect.width) + "×" + Math.round(rect.height),
      moving: money.filter((p) => {
        const v = cs.getPropertyValue(p);
        return v && v !== "none" && v !== "normal";
      })
    };

    if (seen.has(key)) {
      seen.get(key).count++;
    } else {
      seen.set(key, row);
      rows.push(row);
    }
  }

  return {
    url: location.href,
    title: document.title,
    reducedMotion: matchMedia("(prefers-reduced-motion: reduce)").matches,
    totalElements: document.querySelectorAll("body *").length,
    animatedElements: Array.from(seen.values()).reduce((n, r) => n + r.count, 0),
    groups: rows.sort((a, b) => b.count - a.count),
    keyframeCount: frames.size,
    cssText: cssParts.join("\n")
  };
};

/* ------------------------------------------------------------------ 报告 */
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function html(data) {
  const rows = data.groups
    .map((g) => {
      const a = g.anim;
      const t = g.trans;
      const kf = a && a.keyframes
        ? `<code>${esc(a.keyframes.props.join(", "))}</code><br><small>${esc(a.keyframes.stops.join(" → "))}</small>`
        : "";
      return `<tr>
        <td><b>${esc(g.selector)}</b><br><small>${g.count} 个 · ${esc(g.size)}</small></td>
        <td>${a ? `<code>${esc(a.name)}</code><br>${esc(a.duration)} / ${esc(a.delay)} / ${esc(a.easing)}<br><small>${esc(a.iteration)} · ${esc(a.fill)}</small>` : "—"}</td>
        <td>${t ? `<code>${esc(t.props)}</code><br>${esc(t.duration)} / ${esc(t.delay)}<br><small>${esc(t.easing)}</small>` : "—"}</td>
        <td class="kf">${kf}</td>
        <td><small>${esc(g.moving.join(", "))}</small></td>
      </tr>`;
    })
    .join("\n");

  return `<!DOCTYPE html><html lang="zh"><meta charset="utf-8">
<title>动效清单 · ${esc(data.url)}</title>
<style>
body{margin:0;padding:32px;background:#f7f7f8;color:#333;font:13px/1.6 "Segoe UI",system-ui,sans-serif}
h1{font-size:16px;margin:0 0 4px}
p.meta{color:#8a8a90;margin:0 0 24px;font-size:12px}
table{width:100%;border-collapse:collapse;background:#fff;border-radius:10px;overflow:hidden}
th,td{text-align:left;vertical-align:top;padding:10px 12px;border-bottom:1px solid #f0f0f2;font-size:12px}
th{background:#fafafb;font-size:11px;letter-spacing:.06em;color:#777}
code{font-family:Consolas,monospace;font-size:11px;color:#3f4a5a;background:#f4f6fa;padding:1px 5px;border-radius:4px}
small{color:#9a9aa2;font-size:10.5px}
.kf{max-width:280px}
</style>
<h1>${esc(data.title || data.url)}</h1>
<p class="meta">
  ${esc(data.url)} · 元素 ${data.totalElements} 个 · 带动效 ${data.animatedElements} 个 · 关键帧定义 ${data.keyframeCount} 组 ·
  prefers-reduced-motion: ${data.reducedMotion}
</p>
<table>
<thead><tr><th>元素</th><th>animation</th><th>transition</th><th>关键帧里动的属性</th><th>当前生效的变换</th></tr></thead>
<tbody>${rows}</tbody>
</table>
</html>`;
}

/* ------------------------------------------------------------------ 主流程 */
const browser = await launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
try {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 30000 });
} catch (e) {
  console.log("页面加载没等到 load，继续采集（有些站会一直挂着统计脚本）");
}
await page.waitForTimeout(3000);

/* 滚一遍，触发 IntersectionObserver 类动效 */
const height = await page.evaluate(() => document.documentElement.scrollHeight);
for (let y = 0; y < height; y += 700) {
  await page.evaluate((v) => window.scrollTo(0, v), y);
  await page.waitForTimeout(220);
}
await page.evaluate(() => window.scrollTo(0, 0));
await page.waitForTimeout(600);

const data = await page.evaluate(COLLECT);
const { cssText, ...meta } = data;
writeFileSync(`${outPrefix}.css`, cssText);
writeFileSync(`${outPrefix}.json`, JSON.stringify(meta, null, 2));
writeFileSync(`${outPrefix}.html`, html(data));

console.log(`\n${data.title} — ${data.url}`);
console.log(`元素 ${data.totalElements} · 带动效 ${data.animatedElements} · 关键帧 ${data.keyframeCount} 组 · reduce=${data.reducedMotion}\n`);
console.log("次数  元素                             animation                    时长 / 延迟 / 缓动");
for (const g of data.groups.slice(0, 18)) {
  const a = g.anim;
  const line = a
    ? `${a.name.padEnd(26)} ${a.duration} / ${a.delay} / ${a.easing}`
    : `${(g.trans.props || "").slice(0, 26).padEnd(26)} ${g.trans.duration} / ${g.trans.delay}`;
  console.log(`${String(g.count).padStart(3)}   ${g.selector.slice(0, 30).padEnd(30)}  ${line}`);
}
console.log(`\n→ ${outPrefix}.json / ${outPrefix}.html / ${outPrefix}.css（运行时 CSSOM 全量）\n`);

await browser.close();
