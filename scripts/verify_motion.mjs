#!/usr/bin/env node
/**
 * verify_motion.mjs — Compare a local demo HTML page against a source-extracted
 * motion spec JSON (.local-unpack/extracted/<id>.json) via Playwright CSSOM.
 *
 * Usage:
 *   node scripts/verify_motion.mjs <demoHtmlPath> <extractedSpecJsonPath> [--strict]
 */

import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const args = process.argv.slice(2);
const strict = args.includes("--strict");
const positional = args.filter((a) => !a.startsWith("--"));

if (positional.length < 2) {
  console.error("Usage: node scripts/verify_motion.mjs <demoHtmlPath> <extractedSpecJsonPath> [--strict]");
  process.exit(1);
}

const demoPath = resolve(positional[0]);
const specPath = resolve(positional[1]);

if (!existsSync(demoPath)) {
  console.error(`Demo HTML not found: ${demoPath}`);
  process.exit(1);
}
if (!existsSync(specPath)) {
  console.error(`Spec JSON not found: ${specPath}`);
  process.exit(1);
}

function loadPlaywright() {
  const require = createRequire(import.meta.url);
  const candidates = [
    resolve("node_modules/playwright-core/index.js"),
    resolve("study-remake/tools/node_modules/playwright-core/index.js"),
    "C:/Users/36230/WorkBuddy/2026-12-06-13-57-05/tools/node_modules/playwright-core/index.js",
  ];
  for (const c of candidates) {
    if (existsSync(c)) return require(c);
  }
  return require("playwright-core");
}

function rgbToHex(rgb) {
  const m = String(rgb || "").match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (!m) return String(rgb || "").toLowerCase();
  const hex = [m[1], m[2], m[3]]
    .map((n) => Number(n).toString(16).padStart(2, "0"))
    .join("");
  return `#${hex}`.toLowerCase();
}

function normalizeHex(hex) {
  const h = String(hex || "").trim().toLowerCase();
  if (/^#[0-9a-f]{3}$/.test(h)) {
    return `#${h[1]}${h[1]}${h[2]}${h[2]}${h[3]}${h[3]}`;
  }
  return h;
}

async function launchBrowser(chromium) {
  const tries = [
    { channel: "chrome" },
    { channel: "msedge" },
    { executablePath: "C:/Users/36230/AppData/Local/ms-playwright/chromium-1228/chrome-win64/chrome.exe" },
  ];
  for (const opt of tries) {
    try {
      return await chromium.launch({ ...opt, args: ["--no-sandbox"] });
    } catch {
      /* try next */
    }
  }
  throw new Error("No Chrome/Edge/Chromium binary available for Playwright.");
}

async function main() {
  const spec = JSON.parse(readFileSync(specPath, "utf8"));
  const { chromium } = loadPlaywright();
  const browser = await launchBrowser(chromium);

  const consoleErrors = [];
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  page.on("pageerror", (err) => consoleErrors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });

  try {
    await page.goto(pathToFileURL(demoPath).href, { waitUntil: "load" });
    await page.waitForTimeout(300);

    const measured = await page.evaluate(() => {
      const keyframes = [];
      for (const sheet of Array.from(document.styleSheets)) {
        let rules;
        try {
          rules = sheet.cssRules;
        } catch {
          continue;
        }
        for (const r of Array.from(rules || [])) {
          if (r.type === CSSRule.KEYFRAMES_RULE) {
            keyframes.push({
              name: r.name,
              stops: Array.from(r.cssRules || []).map((k) => k.keyText),
            });
          }
        }
      }

      const animated = [];
      const colorsSeen = new Set();
      for (const el of Array.from(document.querySelectorAll("body *"))) {
        const cs = getComputedStyle(el);
        for (const prop of ["backgroundColor", "color", "borderTopColor"]) {
          const val = cs[prop];
          if (val && val !== "rgba(0, 0, 0, 0)" && val !== "transparent") colorsSeen.add(val);
        }
        if (cs.animationName && cs.animationName !== "none") {
          animated.push({
            tag: el.tagName.toLowerCase(),
            cls: typeof el.className === "string" ? el.className.split(/\s+/).slice(0, 2).join(".") : "",
            name: cs.animationName,
            duration: cs.animationDuration,
            easing: cs.animationTimingFunction,
            iteration: cs.animationIterationCount,
          });
        }
      }

      const bodyBg = getComputedStyle(document.body).backgroundColor;
      const cardEl = document.querySelector(".card, .mo-cell, [class*='cell']");
      const cardCs = cardEl ? getComputedStyle(cardEl) : null;
      const cellEl = document.querySelector(".mo-cell, [class*='cell']");
      const cellCs = cellEl ? getComputedStyle(cellEl) : null;

      return {
        bodyBg,
        cardBg: cardCs ? cardCs.backgroundColor : null,
        cardRadius: cardCs ? cardCs.borderRadius : null,
        cellBg: cellCs ? cellCs.backgroundColor : null,
        keyframes,
        animated,
        colorsSeen: Array.from(colorsSeen),
      };
    });

    const specColors = new Set(
      (spec.tokens?.colors || [])
        .filter((c) => c.startsWith("#"))
        .map(normalizeHex)
    );
    const demoHexes = new Set(measured.colorsSeen.map(rgbToHex));
    const matchedColors = [...specColors].filter((c) => demoHexes.has(c));
    const missingColors = [...specColors].filter((c) => !demoHexes.has(c));

    const specBeziers = new Set(spec.tokens?.cubicBeziers || []);
    const demoEasings = new Set(
      measured.animated.flatMap((a) => a.easing.split(",").map((s) => s.trim()))
    );

    const specKfCount = (spec.rawKeyframes || []).length +
      (spec.styledBindings || []).reduce((n, b) => n + (b.linkedKeyframes?.length || 0), 0);

    const checks = [
      {
        metric: "Console errors",
        demo: String(consoleErrors.length),
        spec: "0",
        status: consoleErrors.length === 0 ? "PASS" : "DRIFT",
      },
      {
        metric: "body background",
        demo: rgbToHex(measured.bodyBg),
        spec: (spec.tokens?.colors || []).find((c) => /^#f2|^#f8|^#fff|^#f5/i.test(c)) || "see DESIGN.md",
        status: "INFO",
      },
      {
        metric: "demo cell/card bg",
        demo: rgbToHex(measured.cellBg || measured.cardBg),
        spec: [...specColors].join(" / "),
        status: specColors.has(rgbToHex(measured.cellBg || measured.cardBg)) ? "PASS" : "DRIFT",
      },
      {
        metric: "CSSOM @keyframes count",
        demo: String(measured.keyframes.length),
        spec: `${specKfCount} (extracted blocks across chunks)`,
        status: measured.keyframes.length > 0 ? "PASS" : "DRIFT",
      },
      {
        metric: "Active animated elements",
        demo: String(measured.animated.length),
        spec: ">= 6",
        status: measured.animated.length >= 6 ? "PASS" : "DRIFT",
      },
      {
        metric: "Extracted hex palette coverage",
        demo: `${matchedColors.length}/${specColors.size} (${matchedColors.join(", ") || "none"})`,
        spec: [...specColors].join(", "),
        status: missingColors.length === 0 ? "PASS" : "DRIFT",
      },
      {
        metric: "Demo easings observed",
        demo: [...demoEasings].join(" | ") || "none",
        spec: specBeziers.size ? [...specBeziers].join(" | ") : "ease-in-out / linear()",
        status: "INFO",
      },
    ];

    console.log(`\n=== Motion Verification: ${demoPath} vs /motions/${spec.id} ===`);
    for (const c of checks) {
      console.log(`[${c.status.padEnd(5)}] ${c.metric.padEnd(32)} demo=${c.demo} | spec=${c.spec}`);
    }
    if (missingColors.length) {
      console.log(`\nMissing source hex colors in demo DOM: ${missingColors.join(", ")}`);
    }
    if (consoleErrors.length) {
      console.log(`\nConsole errors: ${consoleErrors.join(" ; ")}`);
    }

    const driftCount = checks.filter((c) => c.status === "DRIFT").length;
    console.log(`\nSummary: ${driftCount} drift item(s) detected.`);
    if (strict && driftCount > 0) process.exit(1);
  } finally {
    await browser.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
