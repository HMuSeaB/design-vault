/** 量 motion-40 的舞台/网格/格子，和原站解包值对齐 */
import { chromium } from "playwright-core";
const b = await chromium.launch({ channel: "chrome", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 1080, height: 611 } });
const targetUrl = process.argv[2] || new URL("../motion-40.html", import.meta.url).href;
await p.goto(targetUrl, { waitUntil: "load" });
await p.waitForTimeout(2600);
const r = await p.evaluate(() => {
  const q = (s) => document.querySelector(s);
  const box = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)]; };
  const cells = Array.from(document.querySelectorAll(".m40-cell")).map(box);
  const lbl = getComputedStyle(q(".m40-label"));
  const foot = q(".m40-foot");
  return {
    stage: box(q(".m40-stage")), grid: box(q(".m40-grid")), cells,
    cellBg: getComputedStyle(q(".m40-cell")).backgroundColor,
    cellRadius: getComputedStyle(q(".m40-cell")).borderRadius,
    label: { size: lbl.fontSize, weight: lbl.fontWeight, color: lbl.color, ls: lbl.letterSpacing, bottom: lbl.bottom },
    foot: { box: box(foot), size: getComputedStyle(foot).fontSize, lh: getComputedStyle(foot).lineHeight },
    stageTransform: getComputedStyle(q(".m40-stage")).transform,
    veilGone: !document.getElementById("veil")
  };
});
console.log(JSON.stringify(r, null, 1));
await b.close();
