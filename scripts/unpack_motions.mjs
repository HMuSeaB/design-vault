#!/usr/bin/env node
/**
 * unpack_motions.mjs — Extract exact CSS/Emotion keyframes, bezier curves,
 * transform-origin pivots, colors, and geometry from Next.js chunks of
 * https://yui540.com/motions/<id> into local gitignored .local-unpack/.
 *
 * Usage:
 *   node scripts/unpack_motions.mjs 40 41 32 42 82
 *   node scripts/unpack_motions.mjs --list
 */

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");
const UNPACK_DIR = join(ROOT, ".local-unpack");
const CHUNKS_DIR = join(UNPACK_DIR, "chunks");
const EXTRACTED_DIR = join(UNPACK_DIR, "extracted");

const ORIGIN = "https://yui540.com";
const FALLBACK_MANIFEST =
  "C:/Users/36230/WorkBuddy/2026-12-06-13-57-05/tools/unpacked/site/_next/static/0N8XFJZWIz1-y4kzn6dAm/_buildManifest.pretty.js";
const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36";

async function fetchText(url) {
  const res = await fetch(url, { headers: { "user-agent": UA } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.text();
}

async function loadBuildManifest() {
  mkdirSync(UNPACK_DIR, { recursive: true });
  const cachedManifest = join(UNPACK_DIR, "_buildManifest.js");

  let manifestSrc = null;
  try {
    const html = await fetchText(`${ORIGIN}/motions`);
    const m = html.match(/(\/_next\/static\/[^"'\s]+_buildManifest\.js)/);
    if (m) {
      manifestSrc = await fetchText(`${ORIGIN}${m[1]}`);
      writeFileSync(cachedManifest, manifestSrc, "utf8");
      console.log(`Loaded live _buildManifest from ${ORIGIN}${m[1]}`);
    }
  } catch (err) {
    console.warn(`Live manifest fetch failed (${err.message}); trying cache/fallback.`);
  }

  if (!manifestSrc && existsSync(cachedManifest)) {
    manifestSrc = readFileSync(cachedManifest, "utf8");
    console.log(`Loaded cached _buildManifest from ${cachedManifest}`);
  }
  if (!manifestSrc && existsSync(FALLBACK_MANIFEST)) {
    manifestSrc = readFileSync(FALLBACK_MANIFEST, "utf8");
    console.log(`Loaded fallback _buildManifest from ${FALLBACK_MANIFEST}`);
  }
  if (!manifestSrc) {
    throw new Error("Could not load _buildManifest.js from network, cache, or fallback.");
  }

  const sandbox = { self: {} };
  vm.runInNewContext(manifestSrc, sandbox);
  if (!sandbox.self.__BUILD_MANIFEST) {
    throw new Error("Evaluated _buildManifest.js did not set self.__BUILD_MANIFEST");
  }
  return sandbox.self.__BUILD_MANIFEST;
}

async function ensureChunk(chunkRelPath) {
  const clean = chunkRelPath.replace(/^\/+/, "");
  const localPath = join(CHUNKS_DIR, clean);
  if (existsSync(localPath)) {
    return readFileSync(localPath, "utf8");
  }
  const url = `${ORIGIN}/_next/${clean}`;
  const text = await fetchText(url);
  mkdirSync(dirname(localPath), { recursive: true });
  writeFileSync(localPath, text, "utf8");
  return text;
}

/**
 * Parse a JS array literal of string literals starting right at '['.
 * Returns { strings: string[], endIndex: number } or null.
 */
function parseStringArrayAt(src, openBracketIdx) {
  if (src[openBracketIdx] !== "[") return null;
  const strings = [];
  let i = openBracketIdx + 1;
  const len = src.length;

  while (i < len) {
    while (i < len && /[\s,]/.test(src[i])) i++;
    if (src[i] === "]") {
      return { strings, endIndex: i + 1 };
    }
    const quote = src[i];
    if (quote !== '"' && quote !== "'") return null;
    i++;
    let buf = "";
    while (i < len) {
      const ch = src[i];
      if (ch === "\\") {
        const next = src[i + 1];
        if (next === "n") buf += "\n";
        else if (next === "r") buf += "\r";
        else if (next === "t") buf += "\t";
        else if (next === "u" && /^[0-9a-fA-F]{4}/.test(src.slice(i + 2, i + 6))) {
          buf += String.fromCharCode(parseInt(src.slice(i + 2, i + 6), 16));
          i += 4;
        } else if (next === "x" && /^[0-9a-fA-F]{2}/.test(src.slice(i + 2, i + 4))) {
          buf += String.fromCharCode(parseInt(src.slice(i + 2, i + 4), 16));
          i += 2;
        } else {
          buf += next ?? "";
        }
        i += 2;
        continue;
      }
      if (ch === quote) {
        i++;
        break;
      }
      buf += ch;
      i++;
    }
    strings.push(buf);
  }
  return null;
}

/**
 * Split Webpack module sections inside a Next.js chunk.
 * Handles both `12345: function(...) { ... }` and `12345: (n, t, i) => { ... }`.
 */
function splitModules(code) {
  const modules = [];
  const re = /(?:^|[,\{\s])(\d{3,6}):\s*(?:function\s*\([^)]*\)|(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*=>)\s*\{/g;
  const starts = [];
  let m;
  while ((m = re.exec(code)) !== null) {
    starts.push({ id: m[1], bodyStart: m.index + m[0].length - 1 });
  }
  for (let idx = 0; idx < starts.length; idx++) {
    const start = starts[idx].bodyStart;
    const end = idx + 1 < starts.length ? starts[idx + 1].bodyStart : code.length;
    modules.push({ id: starts[idx].id, code: code.slice(start, end) });
  }
  return modules.length ? modules : [{ id: "root", code }];
}

function isKeyframeText(css) {
  return /(?:^|\s)(?:from|to|\d+(?:\.\d+)?%)\s*\{/.test(css) && !/animation\s*:/.test(css);
}

function isStyleText(css) {
  return /(?:animation|transition|transform|clip-path|border-radius|background|color|display|position|width|height|grid|flex|stroke|fill)\s*:/.test(
    css
  );
}

/**
 * Extract SWC tagged-template functions, Emotion keyframes bindings, and styled bindings.
 */
function parseChunkModule(modId, code, chunkName) {
  const fnTemplates = new Map(); // fnName -> strings[]
  const taggedPattern = /function\s+([A-Za-z_$][\w$]*)\s*\(\s*\)\s*\{\s*(?:let|var|const)\s+[A-Za-z_$][\w$]*\s*=\s*\(\s*0\s*,\s*[A-Za-z_$][\w$]*\._\s*\)\s*\(/g;
  let m;
  while ((m = taggedPattern.exec(code)) !== null) {
    const fnName = m[1];
    const bracketIdx = m.index + m[0].length;
    const parsed = parseStringArrayAt(code, bracketIdx);
    if (parsed) {
      fnTemplates.set(fnName, parsed.strings);
    }
  }

  // Also catch inline `(0, X._)([...])` not wrapped in named function
  const inlineBlocks = [];
  const inlinePattern = /\(\s*0\s*,\s*[A-Za-z_$][\w$]*\._\s*\)\s*\(\s*\[/g;
  while ((m = inlinePattern.exec(code)) !== null) {
    const bracketIdx = m.index + m[0].length - 1;
    const parsed = parseStringArrayAt(code, bracketIdx);
    if (parsed) {
      inlineBlocks.push(parsed.strings);
    }
  }

  // Map keyframe variable bindings: `let d = (0, a.F4)(o())` or `d = (0, a.F4)(o())`
  const varToKeyframe = new Map();
  const kfBindRe = /([A-Za-z_$][\w$]*)\s*=\s*\(\s*0\s*,\s*[A-Za-z_$][\w$]*\.F4\s*\)\s*\(\s*([A-Za-z_$][\w$]*)\s*\(\s*\)\s*\)/g;
  while ((m = kfBindRe.exec(code)) !== null) {
    const varName = m[1];
    const fnName = m[2];
    if (fnTemplates.has(fnName)) {
      varToKeyframe.set(varName, {
        varName,
        fnName,
        raw: fnTemplates.get(fnName).join("${...}").trim(),
      });
    }
  }

  // Map styled calls: `s.Z.div(u(), z, d)` or `styled("div")(u(), z)` or `(0, s.Z)("div")(u(), ...)`
  const styledBindings = [];
  const styledRe = /([A-Za-z_$][\w$]*)\s*=\s*(?:[A-Za-z_$][\w$]*\.Z(?:\.([a-zA-Z0-9]+)|\(\s*["']([^"']+)["'][^)]*\))|\(\s*0\s*,\s*[A-Za-z_$][\w$]*\.Z\s*\)\(\s*["']([^"']+)["'][^)]*\))\s*\(\s*([A-Za-z_$][\w$]*)\s*\(\s*\)([^)]*)\)/g;
  while ((m = styledRe.exec(code)) !== null) {
    const compVar = m[1];
    const tag = m[2] || m[3] || m[4] || "element";
    const tplFn = m[5];
    const restArgs = m[6]
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    const strings = fnTemplates.get(tplFn);
    if (!strings) continue;

    let css = "";
    const linkedKeyframes = [];
    for (let i = 0; i < strings.length; i++) {
      css += strings[i];
      if (i < restArgs.length) {
        const arg = restArgs[i];
        if (varToKeyframe.has(arg)) {
          const kf = varToKeyframe.get(arg);
          const kfLabel = `<kf:${kf.fnName}>`;
          css += kfLabel;
          linkedKeyframes.push({ label: kfLabel, body: kf.raw });
        } else {
          css += `\${${arg}}`;
        }
      }
    }
    styledBindings.push({
      chunk: chunkName,
      moduleId: modId,
      componentVar: compVar,
      tag,
      css: css.trim(),
      linkedKeyframes,
    });
  }

  // Fallback for templates not matched by styledRe
  const boundFnNames = new Set();
  for (const [, v] of varToKeyframe) boundFnNames.add(v.fnName);
  const rawKeyframes = [];
  const rawStyles = [];

  for (const [fnName, strings] of fnTemplates.entries()) {
    const joined = strings.join(" ${...} ").trim();
    if (isKeyframeText(joined)) {
      rawKeyframes.push({ chunk: chunkName, moduleId: modId, fnName, css: joined });
    } else if (isStyleText(joined) && !boundFnNames.has(fnName)) {
      rawStyles.push({ chunk: chunkName, moduleId: modId, fnName, css: joined });
    }
  }

  // If fnTemplates caught nothing (e.g. direct raw strings), fall back to inlineBlocks
  if (fnTemplates.size === 0) {
    for (const strings of inlineBlocks) {
      const joined = strings.join(" ${...} ").trim();
      if (isKeyframeText(joined)) {
        rawKeyframes.push({ chunk: chunkName, moduleId: modId, fnName: "inline", css: joined });
      } else if (isStyleText(joined)) {
        rawStyles.push({ chunk: chunkName, moduleId: modId, fnName: "inline", css: joined });
      }
    }
  }

  const signals = {
    useState: (code.match(/useState/g) || []).length,
    useEffect: (code.match(/useEffect/g) || []).length,
    setInterval: (code.match(/setInterval/g) || []).length,
    setTimeout: (code.match(/setTimeout/g) || []).length,
    onClick: (code.match(/onClick/g) || []).length,
    onAnimationEnd: (code.match(/onAnimationEnd/g) || []).length,
    IntersectionObserver: (code.match(/IntersectionObserver/g) || []).length,
    svgTags: (code.match(/["'](?:svg|path|circle|rect|line|polygon|polyline)["']/g) || []).length,
  };

  return { styledBindings, rawKeyframes, rawStyles, signals };
}

function collectTokens(allCssStrings) {
  const colors = new Set();
  const beziers = new Set();
  const origins = new Set();
  const animations = new Set();
  const transitions = new Set();
  const clipPaths = new Set();

  for (const css of allCssStrings) {
    for (const m of css.matchAll(/#(?:[0-9a-fA-F]{3,8})\b|rgba?\([^)]+\)/g)) colors.add(m[0]);
    for (const m of css.matchAll(/cubic-bezier\([^)]+\)/g)) beziers.add(m[0]);
    for (const m of css.matchAll(/transform-origin\s*:\s*([^;\n}]+)/g)) origins.add(m[1].trim());
    for (const m of css.matchAll(/animation(?:-name|-duration|-delay|-timing-function)?\s*:\s*([^;]+)/g)) {
      animations.add(m[0].replace(/\s+/g, " ").trim());
    }
    for (const m of css.matchAll(/transition\s*:\s*([^;]+)/g)) {
      transitions.add(m[1].replace(/\s+/g, " ").trim());
    }
    for (const m of css.matchAll(/clip-path\s*:\s*([^;]+)/g)) {
      clipPaths.add(m[1].replace(/\s+/g, " ").trim());
    }
  }

  return {
    colors: [...colors],
    cubicBeziers: [...beziers],
    transformOrigins: [...origins],
    animations: [...animations],
    transitions: [...transitions],
    clipPaths: [...clipPaths],
  };
}

function formatMarkdownReport(data) {
  const lines = [];
  lines.push(`# Extracted Motion Spec: /motions/${data.id}`);
  lines.push("");
  lines.push(`- Routes: ${data.routes.join(", ")}`);
  lines.push(`- Chunks (${data.chunks.length}): ${data.chunks.join(", ")}`);
  lines.push(`- Colors: ${data.tokens.colors.join(", ") || "none"}`);
  lines.push(`- Cubic Beziers: ${data.tokens.cubicBeziers.join(", ") || "none"}`);
  lines.push(`- Transform Origins: ${data.tokens.transformOrigins.join(", ") || "none"}`);
  lines.push(`- Clip Paths: ${data.tokens.clipPaths.join(", ") || "none"}`);
  lines.push(`- JS Signals: ${JSON.stringify(data.signals)}`);
  lines.push("");

  lines.push("## Styled Components (with linked keyframes)");
  lines.push("");
  for (const b of data.styledBindings) {
    lines.push(`### ${b.chunk} :: mod ${b.moduleId} :: <${b.tag}> (${b.componentVar})`);
    lines.push("```css");
    lines.push(b.css);
    lines.push("```");
    if (b.linkedKeyframes.length) {
      for (const kf of b.linkedKeyframes) {
        lines.push(`#### ${kf.label}`);
        lines.push("```css");
        lines.push(kf.body);
        lines.push("```");
      }
    }
    lines.push("");
  }

  if (data.rawKeyframes.length) {
    lines.push("## All Extracted Keyframes");
    lines.push("");
    for (const kf of data.rawKeyframes) {
      lines.push(`### ${kf.chunk} :: mod ${kf.moduleId} :: ${kf.fnName}`);
      lines.push("```css");
      lines.push(kf.css);
      lines.push("```");
      lines.push("");
    }
  }

  if (data.rawStyles.length) {
    lines.push("## Other Style Blocks");
    lines.push("");
    for (const st of data.rawStyles) {
      lines.push(`### ${st.chunk} :: mod ${st.moduleId} :: ${st.fnName}`);
      lines.push("```css");
      lines.push(st.css);
      lines.push("```");
      lines.push("");
    }
  }

  return lines.join("\n");
}

async function extractMotion(id, manifest) {
  const prefix = `/motions/${id}`;
  const routes = Object.keys(manifest)
    .filter((r) => r === prefix || r.startsWith(prefix + "/"))
    .sort();

  if (!routes.length) {
    throw new Error(`No routes found in _buildManifest for ${prefix}`);
  }

  const chunkSet = new Set();
  for (const r of routes) {
    for (const c of manifest[r] || []) chunkSet.add(c);
  }

  const styledBindings = [];
  const rawKeyframes = [];
  const rawStyles = [];
  const totals = {
    useState: 0,
    useEffect: 0,
    setInterval: 0,
    setTimeout: 0,
    onClick: 0,
    onAnimationEnd: 0,
    IntersectionObserver: 0,
    svgTags: 0,
  };

  for (const chunk of chunkSet) {
    const code = await ensureChunk(chunk);
    const shortChunk = chunk.replace(/^static\/chunks\/pages\//, "");
    for (const mod of splitModules(code)) {
      const res = parseChunkModule(mod.id, mod.code, shortChunk);
      styledBindings.push(...res.styledBindings);
      rawKeyframes.push(...res.rawKeyframes);
      rawStyles.push(...res.rawStyles);
      for (const k of Object.keys(totals)) totals[k] += res.signals[k];
    }
  }

  const allCssStrings = [
    ...styledBindings.map((b) => b.css),
    ...styledBindings.flatMap((b) => b.linkedKeyframes.map((k) => k.body)),
    ...rawKeyframes.map((k) => k.css),
    ...rawStyles.map((s) => s.css),
  ];

  const result = {
    id: String(id),
    routes,
    chunks: [...chunkSet],
    tokens: collectTokens(allCssStrings),
    signals: totals,
    styledBindings,
    rawKeyframes,
    rawStyles,
  };

  mkdirSync(EXTRACTED_DIR, { recursive: true });
  writeFileSync(join(EXTRACTED_DIR, `${id}.json`), JSON.stringify(result, null, 2), "utf8");
  writeFileSync(join(EXTRACTED_DIR, `${id}.md`), formatMarkdownReport(result), "utf8");

  return result;
}

async function main() {
  const args = process.argv.slice(2);
  if (!args.length) {
    console.error("Usage: node scripts/unpack_motions.mjs <id...> | --list");
    process.exit(1);
  }

  const manifest = await loadBuildManifest();

  if (args.includes("--list")) {
    const ids = new Set();
    for (const k of Object.keys(manifest)) {
      const m = k.match(/^\/motions\/([^/]+)$/);
      if (m) ids.add(m[1]);
    }
    console.log("Available motion pages:", [...ids].sort().join(", "));
    return;
  }

  for (const id of args) {
    const res = await extractMotion(id, manifest);
    console.log(
      `[motions/${id}] routes=${res.routes.length} chunks=${res.chunks.length} styled=${res.styledBindings.length} keyframes=${res.rawKeyframes.length} beziers=${res.tokens.cubicBeziers.length} colors=${res.tokens.colors.length}`
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
