#!/usr/bin/env python3
"""Zero-dependency layered builder for Design Vault UI Micro-Controls.

Builds TWO drop-in zero-build distributions from `skills/design-vault/src/`:
  1. Full bundle (`assets/ui-micro-controls.{js,css}`):
     00-kernel + 01-core-controls + 02-atelier-lab + 03-data-cards (all 48 controls)
  2. Core production bundle (`assets/ui-micro-controls.core.{js,css}`):
     00-kernel + 01-core-controls (controls 01-21 + 5-stage feel kernel, ~65% lighter)

Usage:
  python scripts/build_controls.py               # Build Core + Full bundles from src/
  python scripts/build_controls.py --check       # Verify assets/ match src/ byte-for-byte
  python scripts/build_controls.py --bootstrap   # One-time lossless split from monolith into src/
"""
from __future__ import annotations

import argparse
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
SKILL_DIR = ROOT / "skills" / "design-vault"
SRC_DIR = SKILL_DIR / "src"
ASSETS_DIR = SKILL_DIR / "assets"

CORE_LAYERS = ["00-kernel", "01-core-controls"]
FULL_LAYERS = ["00-kernel", "01-core-controls", "02-atelier-lab", "03-data-cards"]

JS_BANNER_FULL = """/* ==========================================================================
   Design Vault - Production UI Micro-Controls Runtime (v2 · Full 48-Control Suite)
   GENERATED FILE — DO NOT EDIT DIRECTLY.
   Edit layered sources in `skills/design-vault/src/` and run:
     python scripts/build_controls.py
   ========================================================================== */

(function (global) {
  "use strict";
"""

JS_BANNER_CORE = """/* ==========================================================================
   Design Vault - Production UI Micro-Controls Runtime (v2 · Core 01-21 Edition)
   GENERATED FILE — DO NOT EDIT DIRECTLY.
   Lightweight production bundle (5-stage feel kernel + controls 01-21).
   Edit layered sources in `skills/design-vault/src/` and run:
     python scripts/build_controls.py
   ========================================================================== */

(function (global) {
  "use strict";
"""

JS_FOOTER = """
  function autoWire(root) {
    var scope = root || document;
    for (var i = 0; i < autoWireHooks.length; i++) {
      autoWireHooks[i](scope);
    }
  }

  exportsObj.autoWire = autoWire;
  global.DVMicroControls = exportsObj;
})(typeof window !== "undefined" ? window : this);
"""

CSS_BANNER_NOTE = (
    "/* GENERATED FILE — DO NOT EDIT DIRECTLY. "
    "Edit `skills/design-vault/src/*.css` and run `python scripts/build_controls.py`. */\n"
)


def _find_line_idx(lines: list[str], pattern: str, start: int = 0) -> int:
    rx = re.compile(pattern)
    for idx in range(start, len(lines)):
        if rx.search(lines[idx]):
            return idx
    raise RuntimeError(f"Boundary pattern not found: {pattern!r} (from line {start + 1})")


def bootstrap_from_monolith() -> None:
    """One-time lossless extraction from monolithic assets into 4 clean src/ layers."""
    js_path = ASSETS_DIR / "ui-micro-controls.js"
    css_path = ASSETS_DIR / "ui-micro-controls.css"
    js_lines = js_path.read_text(encoding="utf-8").splitlines()
    css_lines = css_path.read_text(encoding="utf-8").splitlines()

    if any("GENERATED FILE — DO NOT EDIT DIRECTLY" in ln for ln in js_lines[:8]) and SRC_DIR.exists():
        print("[bootstrap] src/ already bootstrapped; skipping monolith split.")
        return

    SRC_DIR.mkdir(parents=True, exist_ok=True)

    # ---- Split CSS ----
    c_btn1 = _find_line_idx(css_lines, r"1\.\s+Press & Release Overshoot Button") - 1
    c_prim0 = _find_line_idx(css_lines, r"0\.\s+Shared 5-Stage Choreography Primitives") - 1
    c_prim0_end = _find_line_idx(css_lines, r"Fallback CSS press when JS spring binder", c_prim0)
    c_lab22 = _find_line_idx(css_lines, r"22\.\s+Pigment Mixer", c_prim0_end) - 1
    c_data35 = _find_line_idx(css_lines, r"35–40\.\s+Data Gauges", c_lab22) - 1
    c_mute = _find_line_idx(css_lines, r"Tiered Accessibility & Explicit Mute Hook", c_data35) - 1
    c_text42 = _find_line_idx(css_lines, r"42\.\s+Text Size Preview", c_mute) - 1

    kernel_css = (
        css_lines[:c_btn1]
        + [""]
        + css_lines[c_prim0:c_prim0_end]
        + [""]
        + css_lines[c_mute:c_text42]
    )
    core_css = css_lines[c_btn1:c_prim0] + [""] + css_lines[c_prim0_end:c_lab22]
    lab_css = css_lines[c_lab22:c_data35]
    data_css = css_lines[c_data35:c_mute] + [""] + css_lines[c_text42:]

    (SRC_DIR / "00-kernel.css").write_text("\n".join(kernel_css).strip() + "\n", encoding="utf-8")
    (SRC_DIR / "01-core-controls.css").write_text("\n".join(core_css).strip() + "\n", encoding="utf-8")
    (SRC_DIR / "02-atelier-lab.css").write_text("\n".join(lab_css).strip() + "\n", encoding="utf-8")
    (SRC_DIR / "03-data-cards.css").write_text("\n".join(data_css).strip() + "\n", encoding="utf-8")

    # ---- Split JS ----
    j_body_start = _find_line_idx(js_lines, r'"use strict";') + 1
    j_ctrl1 = _find_line_idx(js_lines, r"1\.\s+Spring Press & Elastic Release Button") - 1
    j_lab22 = _find_line_idx(js_lines, r"22\.\s+Pigment Mixer", j_ctrl1) - 1
    j_foley = _find_line_idx(js_lines, r"26\.\s+DVSoundFoley", j_lab22) - 1
    j_mixer_fn = _find_line_idx(js_lines, r"^\s*function initPigmentMixer\(", j_foley)
    j_data35 = _find_line_idx(js_lines, r"35–40\.\s+Data Gauges", j_mixer_fn) - 1
    j_autowire = _find_line_idx(js_lines, r"^\s*function autoWire\(root\)", j_data35)

    kernel_js = (
        js_lines[j_body_start:j_ctrl1]
        + [""]
        + js_lines[j_foley:j_mixer_fn]
        + [
            "",
            "  var autoWireHooks = [];",
            "  var exportsObj = {",
            "    isMotionMuted: isMotionMuted,",
            "    setFeel: setFeel,",
            "    createSpring: createSpring,",
            "    spawnBloomHalo: spawnBloomHalo,",
            "    attachPressBloom: attachPressBloom,",
            "    nudgeNeighbors: nudgeNeighbors,",
            "    attachLagShadow: attachLagShadow,",
            "    rollTextSlot: rollTextSlot,",
            "    foley: foley",
            "  };",
        ]
    )

    core_exports = [
        "bindElasticButtons",
        "runRefreshFlywheel",
        "triggerCopyConfirm",
        "initSegmented",
        "initVerticalNav",
        "bindThemeToggle",
        "syncThemeToggle",
        "setStatusDot",
        "initBubblePagination",
        "initStepNav",
        "initDrainSwitch",
        "initPlusMinus",
        "initMorphSearch",
        "initWheelCounter",
        "initActionIsland",
        "initHoldConfirm",
        "initCommandPalette",
        "pushToast",
        "initSpringSelect",
        "initRubberSlider",
        "initTagInput",
        "initAccordion",
    ]
    core_js = (
        js_lines[j_ctrl1:j_lab22]
        + ["", "  /* Register Layer 01 (Controls 01-21) exports */"]
        + [f"  exportsObj.{sym} = {sym};" for sym in core_exports]
    )

    lab_exports = [
        "initPigmentMixer",
        "bindInkRipple",
        "initHoldAction",
        "initCornerFold",
        "initMorphIcon",
        "initDigitRoll",
        "initSlotLabel",
        "initRinseReset",
        "initEyedropperMix",
        "initPeelReveal",
        "initInkStampAction",
        "initSelectionHighlighter",
        "initMorphTopbar",
        "initTubeSqueezeSlider",
        "initOrigamiFold",
        "initDeckFan",
        "initEraserStrike",
        "initStudioLamp",
    ]
    lab_js = (
        js_lines[j_lab22:j_foley]
        + [""]
        + js_lines[j_mixer_fn:j_data35]
        + [
            "",
            "  /* Register Layer 02 (Controls 22-34) exports & autoWire hooks */",
            "  autoWireHooks.push(function (scope) {",
            "    bindInkRipple(scope);",
            '    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-hold]")).forEach(function (el) { initHoldAction(el); });',
            '    Array.prototype.slice.call(scope.querySelectorAll(\'[data-dv-border="corner-fold"]\')).forEach(function (el) { initCornerFold(el); });',
            '    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-morph-icon]")).forEach(function (el) { initMorphIcon(el); });',
            '    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-digits]")).forEach(function (el) { initDigitRoll(el); });',
            '    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-peel]")).forEach(function (el) { initPeelReveal(el); });',
            '    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-stamp]")).forEach(function (el) { initInkStampAction(el); });',
            '    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-origami]")).forEach(function (el) { initOrigamiFold(el); });',
            '    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-eraser]")).forEach(function (el) { initEraserStrike(el); });',
            "  });",
        ]
        + [f"  exportsObj.{sym} = {sym};" for sym in lab_exports]
    )

    data_exports = [
        "initSemiGauge",
        "initTrackRing",
        "initPeakColumns",
        "initTickClock",
        "initStackColumns",
        "initDonutRing",
        "getDataGauge",
        "initTaskCard",
        "getTaskCard",
        "initTextSizePreview",
        "getTextSizePreview",
        "initParticleChart",
        "getParticleChart",
        "initFeatureShowcase",
        "getFeatureShowcase",
        "initSwipeConfirm",
        "getSwipeConfirm",
        "initDayNightScene",
        "getDayNightScene",
        "initPillNav",
        "getPillNav",
        "initLiquidFilters",
        "getLiquidFilters",
    ]
    data_js = (
        js_lines[j_data35:j_autowire]
        + [
            "",
            "  /* Register Layer 03 (Controls 35-48) exports & autoWire hooks */",
            "  autoWireHooks.push(function (scope) {",
            "    var gaugeInits = {",
            "      semi: initSemiGauge, track: initTrackRing, peak: initPeakColumns,",
            "      clock: initTickClock, stack: initStackColumns, donut: initDonutRing",
            "    };",
            '    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-gauge]")).forEach(function (el) {',
            '      var init = gaugeInits[el.getAttribute("data-dv-gauge")];',
            "      if (init) init(el);",
            "    });",
            '    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-task-card]")).forEach(function (el) { initTaskCard(el); });',
            '    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-text-size]")).forEach(function (el) { initTextSizePreview(el); });',
            '    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-particle-chart]")).forEach(function (el) { initParticleChart(el); });',
            '    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-feature-showcase]")).forEach(function (el) { initFeatureShowcase(el); });',
            '    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-swipe-confirm]")).forEach(function (el) { initSwipeConfirm(el); });',
            '    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-daynight]")).forEach(function (el) { initDayNightScene(el); });',
            '    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-pillnav]")).forEach(function (el) { initPillNav(el); });',
            '    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-liquid-filters]")).forEach(function (el) { initLiquidFilters(el); });',
            "  });",
        ]
        + [f"  exportsObj.{sym} = {sym};" for sym in data_exports]
    )

    (SRC_DIR / "00-kernel.js").write_text("\n".join(kernel_js).strip("\n") + "\n", encoding="utf-8")
    (SRC_DIR / "01-core-controls.js").write_text("\n".join(core_js).strip("\n") + "\n", encoding="utf-8")
    (SRC_DIR / "02-atelier-lab.js").write_text("\n".join(lab_js).strip("\n") + "\n", encoding="utf-8")
    (SRC_DIR / "03-data-cards.js").write_text("\n".join(data_js).strip("\n") + "\n", encoding="utf-8")
    print(f"[bootstrap] Split monolith into 8 source modules under {SRC_DIR.relative_to(ROOT)}")


def assemble_bundle(layers: list[str], is_core: bool) -> tuple[str, str]:
    js_chunks = [JS_BANNER_CORE if is_core else JS_BANNER_FULL]
    css_chunks = []

    for idx, layer in enumerate(layers):
        jp = SRC_DIR / f"{layer}.js"
        cp = SRC_DIR / f"{layer}.css"
        if not jp.exists() or not cp.exists():
            raise FileNotFoundError(f"Missing layer source: {jp} or {cp}")
        js_chunks.append(jp.read_text(encoding="utf-8").rstrip())
        css_text = cp.read_text(encoding="utf-8").strip()
        if idx == 0:
            # Keep @import url("./themes/skins.css"); on the very first line per CSS spec
            first_nl = css_text.find("\n")
            if css_text.startswith("@import") and first_nl != -1:
                css_text = css_text[: first_nl + 1] + CSS_BANNER_NOTE + css_text[first_nl + 1 :]
            else:
                css_text = CSS_BANNER_NOTE + css_text
        css_chunks.append(css_text)

    js_chunks.append(JS_FOOTER.rstrip() + "\n")
    full_js = "\n\n".join(js_chunks)
    full_css = "\n\n".join(css_chunks) + "\n"
    return full_js, full_css


def build_all(check_only: bool = False) -> int:
    full_js, full_css = assemble_bundle(FULL_LAYERS, is_core=False)
    core_js, core_css = assemble_bundle(CORE_LAYERS, is_core=True)

    targets = [
        (ASSETS_DIR / "ui-micro-controls.js", full_js),
        (ASSETS_DIR / "ui-micro-controls.css", full_css),
        (ASSETS_DIR / "ui-micro-controls.core.js", core_js),
        (ASSETS_DIR / "ui-micro-controls.core.css", core_css),
    ]

    if check_only:
        drifted = []
        for path, expected in targets:
            if not path.exists() or path.read_text(encoding="utf-8") != expected:
                drifted.append(str(path.relative_to(ROOT)))
        if drifted:
            print("[build --check] FAILED — out-of-sync bundles:", ", ".join(drifted), file=sys.stderr)
            print("Run `python scripts/build_controls.py` to sync.", file=sys.stderr)
            return 1
        print("[build --check] OK — Core and Full bundles match src/ byte-for-byte.")
        return 0

    for path, content in targets:
        path.write_text(content, encoding="utf-8", newline="\n")
        kb = len(content.encode("utf-8")) / 1024
        lines = content.count("\n")
        print(f"[build] Wrote {path.relative_to(ROOT)} ({lines} lines, {kb:.1f} KB)")
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="Build Design Vault Core & Full micro-control bundles.")
    ap.add_argument("--bootstrap", action="store_true", help="Split existing monolith into src/ layers first")
    ap.add_argument("--check", action="store_true", help="Verify output bundles match src/ without writing")
    args = ap.parse_args()

    if args.bootstrap:
        bootstrap_from_monolith()
    return build_all(check_only=args.check)


if __name__ == "__main__":
    sys.exit(main())
