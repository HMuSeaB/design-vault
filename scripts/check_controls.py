#!/usr/bin/env python3
"""1-Second Deterministic Static Gatekeeper for Design Vault Micro-Controls.

Replaces token-heavy frame-by-frame DOM test suites (feel is verified by human
hands) with 4 fast, deterministic structural & anti-regression gates:
  1. Bundle Sync Gate: `src/*` matches `assets/ui-micro-controls{.core,}.{js,css}`.
  2. JS Syntax & VM Sandbox Gate: `node --check` on all JS + inline `<script>`s,
     plus live Node `vm` execution of both Core and Full bundles to catch any
     missing symbol / ReferenceError in exports or `autoWire()`.
  3. HTML Tag Balance & 64-Card Panel Ownership Gate: zero unclosed tags and zero
     orphan `.control-card` elements in `gallery/controls.html` & blueprints.
  4. CSS Motion Discipline Gate: blocks `transition: all` and banned `cubic-bezier`
     overshoot > 1.45 across all 4 `src/*.css` layers, plus unexempted single-curve
     `transition: ... width` in core layers (`00-kernel.css` / `01-core-controls.css`).
"""
from __future__ import annotations

import pathlib
import re
import shutil
import subprocess
import sys
import time
from html.parser import HTMLParser

ROOT = pathlib.Path(__file__).resolve().parent.parent
SKILL_DIR = ROOT / "skills" / "design-vault"
SRC_DIR = SKILL_DIR / "src"
ASSETS_DIR = SKILL_DIR / "assets"
GALLERY_DIR = ROOT / "gallery"

VOID_TAGS = {
    "area", "base", "br", "col", "embed", "hr", "img", "input",
    "link", "meta", "param", "source", "track", "wbr",
}

WIN_FLAGS = getattr(subprocess, "CREATE_NO_WINDOW", 0) if sys.platform == "win32" else 0


def _run_node(args: list[str], stdin_bytes: bytes | None = None) -> tuple[int, str]:
    node = shutil.which("node")
    if not node:
        raise RuntimeError("`node` executable not found on PATH")
    p = subprocess.run(
        [node, *args],
        input=stdin_bytes,
        capture_output=True,
        timeout=15,
        creationflags=WIN_FLAGS,
    )
    out = (p.stdout + p.stderr).decode("utf-8", "replace").strip()
    return p.returncode, out


def check_bundle_sync() -> list[str]:
    import build_controls  # local sibling import

    errs: list[str] = []
    if not SRC_DIR.exists():
        return [f"Missing source directory: {SRC_DIR.relative_to(ROOT)}"]
    try:
        full_js, full_css = build_controls.assemble_bundle(build_controls.FULL_LAYERS, is_core=False)
        core_js, core_css = build_controls.assemble_bundle(build_controls.CORE_LAYERS, is_core=True)
    except Exception as exc:
        return [f"Bundle assembly failed: {exc}"]

    pairs = [
        (ASSETS_DIR / "ui-micro-controls.js", full_js),
        (ASSETS_DIR / "ui-micro-controls.css", full_css),
        (ASSETS_DIR / "ui-micro-controls.core.js", core_js),
        (ASSETS_DIR / "ui-micro-controls.core.css", core_css),
    ]
    for path, expected in pairs:
        if not path.exists():
            errs.append(f"Missing bundle output: {path.relative_to(ROOT)}")
        elif path.read_text(encoding="utf-8") != expected:
            errs.append(
                f"Out-of-sync bundle: {path.relative_to(ROOT)} "
                "(run `python scripts/build_controls.py`)"
            )
    return errs


def check_js_and_sandbox() -> list[str]:
    errs: list[str] = []
    js_files = [
        ASSETS_DIR / "ui-micro-controls.js",
        ASSETS_DIR / "ui-micro-controls.core.js",
        ASSETS_DIR / "ui-micro-controls.classic-physics.js",
        GALLERY_DIR / "controls" / "snippets.js",
        GALLERY_DIR / "controls" / "workbench.js",
        GALLERY_DIR / "blueprints" / "blueprint-shell.js",
    ]
    for jf in js_files:
        if not jf.exists():
            continue
        rc, msg = _run_node(["--check", str(jf)])
        if rc != 0:
            errs.append(f"JS syntax error in {jf.relative_to(ROOT)}: {msg}")

    # Inline <script> syntax check across controls.html + blueprints
    html_targets = [
        GALLERY_DIR / "controls.html",
        *sorted((GALLERY_DIR / "blueprints").glob("*.html")),
    ]
    script_re = re.compile(r"<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>", re.S | re.I)
    for hf in html_targets:
        if not hf.exists():
            continue
        text = hf.read_text(encoding="utf-8")
        for idx, body in enumerate(script_re.findall(text), 1):
            if not body.strip():
                continue
            rc, msg = _run_node(["--check"], stdin_bytes=body.encode("utf-8"))
            if rc != 0:
                errs.append(f"Inline <script> #{idx} syntax error in {hf.relative_to(ROOT)}: {msg}")

    # Live VM execution smoke test for Core (32 exports) and Full (68 exports)
    vm_harness = r"""
const fs = require('fs');
const vm = require('vm');
for (const [label, file, minKeys] of [
  ['core', process.argv[1], 30],
  ['full', process.argv[2], 65],
]) {
  const code = fs.readFileSync(file, 'utf8');
  const docEl = { dataset: {}, style: { setProperty(){}, removeProperty(){} } };
  const sandbox = {
    console, setTimeout, clearTimeout, setInterval, clearInterval,
    requestAnimationFrame: () => 1, cancelAnimationFrame: () => {},
    performance: { now: () => 0 },
    localStorage: { getItem: () => null, setItem: () => {} },
    matchMedia: () => ({ matches: false, addEventListener(){} }),
    getComputedStyle: () => ({ getPropertyValue: () => '', borderRadius: '8px' }),
    document: {
      documentElement: docEl,
      body: { appendChild(){} },
      addEventListener(){},
      querySelectorAll: () => [],
      createElement: () => ({
        style: { setProperty(){} }, classList: { add(){}, remove(){}, toggle(){} },
        setAttribute(){}, appendChild(){}, insertBefore(){}, addEventListener(){},
        querySelector: () => null, querySelectorAll: () => [],
        getBoundingClientRect: () => ({ width: 32, height: 32, left: 0, top: 0 }),
      }),
    },
  };
  sandbox.window = sandbox;
  vm.runInNewContext(code, sandbox, { filename: file });
  const api = sandbox.DVMicroControls;
  if (!api || typeof api.autoWire !== 'function' || typeof api.createSpring !== 'function') {
    throw new Error(label + ': DVMicroControls failed to export');
  }
  const keys = Object.keys(api);
  for (const k of keys) {
    if (api[k] === undefined) throw new Error(label + ': undefined export ' + k);
  }
  if (keys.length < minKeys) {
    throw new Error(label + ': expected >=' + minKeys + ' exports, got ' + keys.length);
  }
  api.autoWire(sandbox.document);
}
const cpFile = process.argv[3];
if (cpFile && fs.existsSync(cpFile)) {
  const cpCode = fs.readFileSync(cpFile, 'utf8');
  const cpSandbox = {
    console, setTimeout, clearTimeout, setInterval, clearInterval,
    requestAnimationFrame: () => 1, cancelAnimationFrame: () => {},
    performance: { now: () => 0 },
    document: { querySelectorAll: () => [] },
  };
  cpSandbox.window = cpSandbox;
  vm.runInNewContext(cpCode, cpSandbox, { filename: cpFile });
  const cpApi = cpSandbox.DVClassicPhysics;
  if (!cpApi || typeof cpApi.autoWire !== 'function' || typeof cpApi.createSpring1D !== 'function') {
    throw new Error('classic-physics: DVClassicPhysics failed to export');
  }
  const cpKeys = Object.keys(cpApi);
  for (const k of cpKeys) {
    if (cpApi[k] === undefined) throw new Error('classic-physics: undefined export ' + k);
  }
  if (cpKeys.length < 15) {
    throw new Error('classic-physics: expected >=15 exports, got ' + cpKeys.length);
  }
  cpApi.autoWire(cpSandbox.document);
}
"""
    rc, msg = _run_node(
        [
            "-e",
            vm_harness,
            str(ASSETS_DIR / "ui-micro-controls.core.js"),
            str(ASSETS_DIR / "ui-micro-controls.js"),
            str(ASSETS_DIR / "ui-micro-controls.classic-physics.js"),
        ]
    )
    if rc != 0:
        errs.append(f"VM sandbox execution failed: {msg}")
    return errs


class _BalanceAndPanelParser(HTMLParser):
    def __init__(self, track_panels: bool) -> None:
        super().__init__()
        self.track_panels = track_panels
        self.stack: list[tuple[str, int, str | None]] = []
        self.errors: list[str] = []
        self.cur_panel: str | None = None
        self.panel_counts: dict[str, int] = {}

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        t = tag.lower()
        d = dict(attrs)
        line = self.getpos()[0]
        p_name = d.get("data-panel") if self.track_panels else None
        if t not in VOID_TAGS:
            self.stack.append((t, line, p_name))
        if p_name:
            self.cur_panel = p_name
            self.panel_counts.setdefault(p_name, 0)
        if self.track_panels:
            classes = (d.get("class") or "").split()
            if "control-card" in classes:
                if not self.cur_panel:
                    self.errors.append(f"Line {line}: orphan `.control-card` outside `.studio-panel`")
                else:
                    self.panel_counts[self.cur_panel] += 1

    def handle_endtag(self, tag: str) -> None:
        t = tag.lower()
        if t in VOID_TAGS:
            return
        line = self.getpos()[0]
        if not self.stack:
            self.errors.append(f"Line {line}: unexpected closing </{t}> with empty stack")
            return
        open_t, open_line, p_name = self.stack.pop()
        if open_t != t:
            self.errors.append(
                f"Line {line}: mismatched </{t}> (expected </{open_t}> opened at line {open_line})"
            )
        if p_name:
            self.cur_panel = None


def check_html_structure() -> list[str]:
    errs: list[str] = []
    targets = [
        (GALLERY_DIR / "controls.html", True),
        *[(p, False) for p in sorted((GALLERY_DIR / "blueprints").glob("*.html"))],
    ]
    for path, is_studio in targets:
        if not path.exists():
            continue
        parser = _BalanceAndPanelParser(track_panels=is_studio)
        parser.feed(path.read_text(encoding="utf-8"))
        for e in parser.errors:
            errs.append(f"{path.relative_to(ROOT)} -> {e}")
        if parser.stack:
            tail = ", ".join(f"<{t}>@L{ln}" for t, ln, _ in parser.stack[-4:])
            errs.append(f"{path.relative_to(ROOT)} -> unclosed tags: {tail}")
        if is_studio:
            total = sum(parser.panel_counts.values())
            if total != 64:
                errs.append(f"controls.html -> expected 64 control cards across panels, found {total} ({parser.panel_counts})")
    return errs


def check_core_css_discipline() -> list[str]:
    errs: list[str] = []
    trans_all_re = re.compile(r"transition\s*:[^;]*\ball\b", re.I)
    trans_width_re = re.compile(r"transition\s*:[^;]*\bwidth\b", re.I)
    cb_re = re.compile(r"cubic-bezier\(\s*[-0-9.]+\s*,\s*([-0-9.]+)\s*,\s*[-0-9.]+\s*,\s*([-0-9.]+)\s*\)")
    all_layers = ("00-kernel.css", "01-core-controls.css", "02-atelier-lab.css", "03-data-cards.css")
    core_layers = {"00-kernel.css", "01-core-controls.css"}
    for layer in all_layers:
        cp = SRC_DIR / layer
        if not cp.exists():
            continue
        for idx, line in enumerate(cp.read_text(encoding="utf-8").splitlines(), 1):
            if trans_all_re.search(line):
                errs.append(f"{cp.relative_to(ROOT)}:L{idx} -> forbidden `transition: all`")
            if layer in core_layers and trans_width_re.search(line):
                errs.append(f"{cp.relative_to(ROOT)}:L{idx} -> forbidden CSS `width` transition (use createSpring)")
            for m in cb_re.finditer(line):
                if float(m.group(1)) > 1.45 or float(m.group(2)) > 1.45:
                    errs.append(f"{cp.relative_to(ROOT)}:L{idx} -> banned cubic-bezier overshoot > 1.45 ({m.group(0)})")
    return errs


def main() -> int:
    t0 = time.perf_counter()
    checks = [
        ("1. Bundle Sync (src -> Core & Full)", check_bundle_sync),
        ("2. JS Syntax & VM Sandbox Smoke", check_js_and_sandbox),
        ("3. HTML Tag Balance & 64-Card Panels", check_html_structure),
        ("4. CSS Motion Discipline (4 Layers)", check_core_css_discipline),
    ]

    all_errors: list[str] = []
    for title, fn in checks:
        errs = fn()
        status = "PASS" if not errs else f"FAIL ({len(errs)})"
        print(f"  [{status}] {title}")
        for e in errs:
            print(f"         - {e}")
        all_errors.extend(errs)

    elapsed = (time.perf_counter() - t0) * 1000
    if all_errors:
        print(f"\n[check_controls] FAILED with {len(all_errors)} issue(s) in {elapsed:.0f}ms.", file=sys.stderr)
        return 1
    print(f"\n[check_controls] ALL 4 GATES PASSED in {elapsed:.0f}ms.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
