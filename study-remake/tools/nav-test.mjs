/** 内部リンク → 幕が閉じる → 遷移、を実測で確認 */
import { chromium } from "playwright-core";
const b = await chromium.launch({ channel: "chrome", args: ["--no-sandbox"] });
const p = await b.newPage({ viewport: { width: 1080, height: 611 } });
const root = "file:///C:/Users/36230/WorkBuddy/2026-12-06-13-57-05/";
await p.goto(root + "index.html", { waitUntil: "load" });
await p.waitForTimeout(2200); // 開幕が終わって幕が外れるのを待つ

const before = await p.evaluate(() => !!document.getElementById("veil"));
await p.click('a[href="buttons.html"]');
const during = await p.evaluate(() => {
  const v = document.getElementById("veil");
  return v ? { exists: true, closing: v.classList.contains("is-closing"), op: getComputedStyle(v.querySelector(".veil-box"), "::before").animationName } : { exists: false };
});
await p.waitForTimeout(900);
const after = await p.url();

console.log(JSON.stringify({ before, during, after }, null, 1));
await b.close();
