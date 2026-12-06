/**
 * unpack.mjs —「直接解码」一个 Next.js 站点
 *
 * 用法：
 *   node tools/unpack.mjs https://yuidot.net/ --dir tools/unpacked
 *
 * 做什么：
 *   1. 抓首页 HTML，正则出所有 /_next/static/... 资源（css / js / chunk / manifest）
 *   2. 全部下到本地目录，保持原路径结构（离线也能跑）
 *   3. 用 js-beautify 把压缩后的 JS / CSS 展开成可读格式
 *   4. 顺手统计：每个 CSS 里的 @keyframes、每个 JS 里出现的 animation 名，
 *      生成 README.txt 说明「哪个动画定义在哪个文件」
 *
 * 为什么这样比"截图比对"强：
 *   构建产物里保留着完整的 @keyframes 和缓动曲线，展开就能读到原始数值
 *   （translateY 从哪到哪、有几个关键帧、bezier 系数多少），不用靠猜。
 *
 * 只做解码，不参与你的实现；产物留在 tools/unpacked/，仅供对照阅读。
 */
import { mkdirSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const beautifyJs = require("js-beautify").js;
const beautifyCss = require("js-beautify").css;

const args = process.argv.slice(2);
const target = args[0];
const dirArg = args.includes("--dir") ? args[args.indexOf("--dir") + 1] : "tools/unpacked";

if (!target) {
  console.error("用法: node tools/unpack.mjs <url> [--dir 目录]");
  process.exit(1);
}

const origin = new URL(target).origin;
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131 Safari/537.36";

async function get(url, as = "text") {
  const res = await fetch(url, { headers: { "user-agent": UA } });
  if (!res.ok) throw new Error(res.status + " " + url);
  return as === "text" ? res.text() : Buffer.from(await res.arrayBuffer());
}

/* ---------------------------------------------------------------- 1. HTML */
const html = await get(target);
writeFileSync(join(dirArg, "index.source.html"), html);

/* 资源清单：/_next/static/... 和 /favicon 等 */
const assets = new Set();
for (const m of html.matchAll(/["'(](\/_next\/static\/[^"')\s]+)/g)) assets.add(m[1]);
for (const m of html.matchAll(/["'(](\/[a-zA-Z0-9_-]+\.(?:css|js|png|jpg|webp|svg|ico))/g)) assets.add(m[1]);

console.log(`HTML ${(html.length / 1024).toFixed(0)}KB，发现 ${assets.size} 个静态资源`);

/* ---------------------------------------------------------- 2. 下载并美化 */
const report = [];
let ok = 0, fail = 0;

for (const path of assets) {
  const url = origin + path;
  const local = join(dirArg, "site", path);
  mkdirSync(dirname(local), { recursive: true });
  if (existsSync(local)) continue;

  try {
    if (/\.(png|jpg|jpeg|webp|ico|woff2?|ttf)$/.test(path)) {
      writeFileSync(local, await get(url, "buf"));
    } else {
      const text = await get(url);
      writeFileSync(local, text);
      if (path.endsWith(".js")) {
        const pretty = beautifyJs(text, { indent_size: 2, max_preserve_newlines: 1 });
        writeFileSync(local.replace(/\.js$/, ".pretty.js"), pretty);
        report.push({ path, kind: "js", raw: text.length, pretty: pretty.length });
      } else if (path.endsWith(".css")) {
        const pretty = beautifyCss(text, { indent_size: 2 });
        writeFileSync(local.replace(/\.css$/, ".pretty.css"), pretty);
        report.push({ path, kind: "css", raw: text.length, pretty: pretty.length });
      }
    }
    ok++;
  } catch (e) {
    fail++;
    console.log("跳过", path, e.message);
  }
}

/* ---------------------------------------------------- 3. 动画定义索引 */
const { readdirSync, readFileSync } = await import("node:fs");

function walk(rootPath, out = []) {
  for (const name of readdirSync(rootPath, { withFileTypes: true })) {
    const p = join(rootPath, name.name);
    if (name.isDirectory()) walk(p, out);
    else out.push(p.replace(/\\/g, "/"));
  }
  return out;
}

const files = walk(join(dirArg, "site")).filter((f) => /\.(css|js)$/.test(f));
const keyframes = new Map();
const usedNames = new Map();

for (const f of files) {
  const src = readFileSync(f, "utf8");
  for (const m of src.matchAll(/@(-webkit-)?keyframes\s+([A-Za-z0-9_-]+)/g)) {
    if (!keyframes.has(m[2])) keyframes.set(m[2], new Set());
    keyframes.get(m[2]).add(f);
  }
  for (const m of src.matchAll(/animation(?:-name)?\s*:\s*([A-Za-z0-9_-]+)/g)) {
    if (!usedNames.has(m[1])) usedNames.set(m[1], new Set());
    usedNames.get(m[1]).add(f);
  }
}

const lines = [];
lines.push(`解码对象: ${target}`);
lines.push(`静态资源: ${ok} 个成功 / ${fail} 个失败`);
lines.push(`文件总数: ${files.length}`);
lines.push("");
lines.push("== @keyframes 定义在哪 ==");
for (const [name, where] of keyframes) {
  lines.push(`${name.padEnd(28)} ${[...where].map((w) => w.replace(dirArg + "/site/", "")).join(" , ")}`);
}
lines.push("");
lines.push("== 被引用的 animation 名 ==");
for (const [name, where] of [...usedNames].sort()) {
  lines.push(`${name.padEnd(28)} ${[...where].map((w) => w.replace(dirArg + "/site/", "")).join(" , ")}`);
}
lines.push("");
lines.push("== 体积（raw → pretty） ==");
for (const r of report) {
  lines.push(`${r.path.padEnd(52)} ${(r.raw / 1024).toFixed(0)}KB → ${(r.pretty / 1024).toFixed(0)}KB`);
}

mkdirSync(dirArg, { recursive: true });
writeFileSync(join(dirArg, "README.txt"), lines.join("\n"));
console.log(lines.slice(0, 46).join("\n"));
console.log(`\n完整清单：${join(dirArg, "README.txt")}`);
