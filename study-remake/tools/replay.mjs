/**
 * replay.mjs — 本地页面开屏幕布的逐帧快照（肉眼复核「形」）
 * 用法: node tools/replay.mjs [url] [outDir]
 */
import { chromium } from "playwright-core";
import { mkdirSync, rmSync } from "node:fs";

const url = process.argv[2] || "file:///C:/Users/36230/WorkBuddy/2026-12-06-13-57-05/index.html";
const out = process.argv[3] || "tools/.replay";
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

const b = await chromium.launch({ channel: "chrome", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 1080, height: 611 } });
await p.addInitScript(() => {
  const apply = () => {
    for (const a of document.getAnimations()) {
      if (!String(a.animationName).startsWith("veil")) continue;
      if (!a.__p) { a.pause(); a.__p = 1; }
      a.currentTime = window.__FT;
    }
  };
  window.__FT = 0;
  window.__setFT = (t) => { window.__FT = t; apply(); };
  requestAnimationFrame(function tick() { apply(); requestAnimationFrame(tick); });
});
await p.goto(url, { waitUntil: "domcontentloaded" });
await p.waitForTimeout(200);
const marks = [0, 500, 700, 900, 1100, 1300, 1500, 1700, 1900, 2100];
for (const t of marks) {
  await p.evaluate((v) => window.__setFT(v), t);
  await p.waitForTimeout(60);
  await p.screenshot({ path: `${out}/${String(t).padStart(4, "0")}.png` });
}
/* 开完之后自然播一遍，确认幕已移除 */
await p.evaluate(() => { window.__setFT = () => {}; });
await p.reload({ waitUntil: "domcontentloaded" });
await p.waitForTimeout(3200);
const gone = await p.evaluate(() => !document.getElementById("veil"));
console.log("frames:", marks.join(","), "| 幕移除:", gone, "→", out);
await b.close();
