#!/usr/bin/env python3
"""Single-command deterministic quality gate for Design Vault.

Runs all fast static checks in sequence:
  1. `scripts/build_controls.py --check`  (src/ -> assets/ byte-for-byte sync)
  2. `scripts/check_controls.py`          (JS syntax, VM smoke, HTML balance, 4-layer CSS discipline)
  3. `scripts/audit_demos.py`             (DESIGN.md token drift, i18n, 4-way index sync, dv-motion contract)
  4. `DESIGN.md ## Learned` ratchet check (blocks any new missing or malformed Learned section)
  5. `scripts/sync_experiments.py --check` (runs when sibling `../design` workspace exists, unless --skip-sibling-sync)

Usage:
  python scripts/check_all.py
  python scripts/check_all.py --skip-sibling-sync
"""
from __future__ import annotations

import argparse
from html.parser import HTMLParser
import pathlib
import re
import shutil
import subprocess
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
STYLES_DIR = ROOT / "styles"
WIN_FLAGS = getattr(subprocess, "CREATE_NO_WINDOW", 0) if sys.platform == "win32" else 0

# Historical DESIGN.md files created before the `## Learned` rule was enforced.
# New styles MUST end with `## Learned` + `这套教了我什么：...`; removing entries
# here as old files are backfilled tightens the ratchet automatically.
LEGACY_MISSING_LEARNED = {
    "gouache-atelier-toys",
    "gouache-micro-icons",
    "gouache-ui-kit-2x2",
    "jonychen-grass-welcome",
    "stompbox-tactile-2x2",
    "yu1dot-archive-list",
    "yu1dot-banner-wall",
    "yu1dot-card-grid",
    "yu1dot-classic-six",
    "yu1dot-collection",
    "yu1dot-heart-bookmark",
    "yu1dot-hybrid-atelier",
    "yu1dot-link-list",
    "yu1dot-motion-index",
    "yu1dot-motions-32",
    "yu1dot-motions-40",
    "yu1dot-motions-41",
    "yu1dot-motions-42",
    "yu1dot-motions-82",
    "yu1dot-new-six",
    "yu1dot-page-shell",
    "yu1dot-pill-title",
    "yu1dot-tips-grid",
    "yu1dot-title-reveals",
}


def run_step(label: str, cmd: list[str]) -> bool:
    t0 = time.perf_counter()
    proc = subprocess.run(
        cmd,
        cwd=ROOT,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        creationflags=WIN_FLAGS,
    )
    ms = (time.perf_counter() - t0) * 1000
    status = "PASS" if proc.returncode == 0 else "FAIL"
    print(f"[{status}] {label} ({ms:.0f}ms)")
    if proc.returncode != 0:
        out = (proc.stdout + "\n" + proc.stderr).strip()
        for line in out.splitlines()[:40]:
            print(f"       {line}")
        return False
    return True


def check_learned_ratchet() -> bool:
    t0 = time.perf_counter()
    errors: list[str] = []
    still_missing: set[str] = set()

    for path in sorted(STYLES_DIR.glob("*/DESIGN.md")):
        slug = path.parent.name
        txt = path.read_text(encoding="utf-8", errors="ignore")
        if "## Learned" not in txt:
            still_missing.add(slug)
            if slug not in LEGACY_MISSING_LEARNED:
                errors.append(f"styles/{slug}/DESIGN.md: missing `## Learned` section")
            continue
        tail = txt.split("## Learned")[-1].strip()
        if not tail.startswith("这套教了我什么："):
            errors.append(
                f"styles/{slug}/DESIGN.md: `## Learned` must start with `这套教了我什么：`"
            )

    stale_exempt = sorted(LEGACY_MISSING_LEARNED - still_missing)
    if stale_exempt:
        errors.append(
            "LEGACY_MISSING_LEARNED can be tightened (remove now-compliant slugs): "
            + ", ".join(stale_exempt)
        )

    ms = (time.perf_counter() - t0) * 1000
    if errors:
        print(f"[FAIL] DESIGN.md ## Learned ratchet ({ms:.0f}ms)")
        for err in errors:
            print(f"       - {err}")
        return False
    print(
        f"[PASS] DESIGN.md ## Learned ratchet ({ms:.0f}ms, "
        f"{len(still_missing)} legacy exempt, 0 new violations)"
    )
    return True


def check_no_hardcoded_local_paths() -> bool:
    """Block machine-specific absolute paths in tracked executable scripts."""
    t0 = time.perf_counter()
    abs_re = re.compile(r"[A-Za-z]:[/\\](?:Users|tmp|4rchive)[/\\]", re.I)
    errors: list[str] = []
    targets = [
        *sorted((ROOT / "scripts").glob("*.py")),
        *sorted((ROOT / "scripts").glob("*.mjs")),
        *sorted((ROOT / "scripts").glob("*.js")),
        *sorted((ROOT / "study-remake" / "tools").glob("*.mjs")),
        *sorted((ROOT / "study-remake" / "tools").glob("*.js")),
    ]
    # Ignore untracked local scratch scripts (e.g., render_showreel.py)
    tracked_out = subprocess.run(
        ["git", "ls-files", "scripts", "study-remake/tools"],
        cwd=ROOT,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        creationflags=WIN_FLAGS,
    )
    tracked = {ln.strip() for ln in tracked_out.stdout.splitlines() if ln.strip()}

    for path in targets:
        rel = path.relative_to(ROOT).as_posix()
        if tracked and rel not in tracked:
            continue
        for ln, line in enumerate(path.read_text(encoding="utf-8", errors="ignore").splitlines(), 1):
            if abs_re.search(line):
                errors.append(f"{rel}:L{ln} -> hardcoded machine path ({line.strip()[:80]})")

    ms = (time.perf_counter() - t0) * 1000
    if errors:
        print(f"[FAIL] Tracked scripts portable-path gate ({ms:.0f}ms)")
        for err in errors:
            print(f"       - {err}")
        return False
    print(f"[PASS] Tracked scripts portable-path gate ({ms:.0f}ms)")
    return True


def check_local_asset_links() -> bool:
    """Verify local relative <script src> and <link href> targets exist across top-level worlds & gallery."""
    t0 = time.perf_counter()
    pages = [
        ROOT / "eaves" / "index.html",
        ROOT / "eaves" / "lookdev-lab.html",
        ROOT / "gallery" / "index.html",
        ROOT / "gallery" / "controls.html",
        ROOT / "gallery" / "box.html",
        ROOT / "gallery" / "blueprints" / "blog-reader.html",
        ROOT / "north" / "index.html",
        ROOT / "north" / "walk.html",
        ROOT / "paper" / "index.html",
        ROOT / "portfolio" / "index.html",
        ROOT / "qishi" / "index.html",
        ROOT / "showcase" / "index.html",
        ROOT / "tide" / "index.html",
        ROOT / "window" / "index.html",
    ]

    class _AssetRefParser(HTMLParser):
        def __init__(self) -> None:
            super().__init__()
            self.refs: list[str] = []

        def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
            t = tag.lower()
            d = dict(attrs)
            if t == "script" and d.get("src"):
                self.refs.append(d["src"] or "")
            elif t == "link" and d.get("href"):
                self.refs.append(d["href"] or "")

    errors: list[str] = []
    for page in pages:
        if not page.exists():
            continue
        parser = _AssetRefParser()
        parser.feed(page.read_text(encoding="utf-8", errors="ignore"))
        for raw in parser.refs:
            target = raw.split("#", 1)[0].split("?", 1)[0].strip()
            if not target or target.startswith(("http://", "https://", "data:", "//", "mailto:")):
                continue
            resolved = (page.parent / target).resolve()
            if not resolved.exists():
                errors.append(f"{page.relative_to(ROOT).as_posix()} -> missing asset '{target}'")
    ms = (time.perf_counter() - t0) * 1000
    if errors:
        print(f"[FAIL] Local asset link integrity ({ms:.0f}ms)")
        for err in errors[:30]:
            print(f"       - {err}")
        return False
    print(f"[PASS] Local asset link integrity ({ms:.0f}ms, {len(pages)} pages)")
    return True


def check_signature_fragments() -> bool:
    """Syntax-check all inline <script> blocks inside scripts/signatures/*.html via node --check."""
    t0 = time.perf_counter()
    node = shutil.which("node")
    if not node:
        print("[FAIL] Signature fragments JS syntax (node not found on PATH)")
        return False
    script_re = re.compile(r"<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>", re.S | re.I)
    errors: list[str] = []
    checked = 0
    for frag in sorted((ROOT / "scripts" / "signatures").glob("*.html")):
        txt = frag.read_text(encoding="utf-8", errors="ignore")
        for idx, body in enumerate(script_re.findall(txt), 1):
            if not body.strip():
                continue
            checked += 1
            proc = subprocess.run(
                [node, "--check"],
                input=body.encode("utf-8"),
                capture_output=True,
                timeout=10,
                creationflags=WIN_FLAGS,
            )
            if proc.returncode != 0:
                msg = (proc.stdout + proc.stderr).decode("utf-8", "replace").strip()
                errors.append(f"{frag.relative_to(ROOT).as_posix()} <script>#{idx}: {msg[:160]}")
    ms = (time.perf_counter() - t0) * 1000
    if errors:
        print(f"[FAIL] Signature fragments JS syntax ({ms:.0f}ms)")
        for err in errors:
            print(f"       - {err}")
        return False
    print(f"[PASS] Signature fragments JS syntax ({ms:.0f}ms, {checked} inline scripts)")
    return True


def main(argv: list[str]) -> int:
    ap = argparse.ArgumentParser(description="Run all Design Vault static checks.")
    ap.add_argument(
        "--skip-sibling-sync",
        action="store_true",
        help="Skip scripts/sync_experiments.py --check (for standalone clones / CI).",
    )
    args = ap.parse_args(argv)

    t0 = time.perf_counter()
    py = sys.executable
    ok = True
    ok &= run_step("1. Controls bundle sync", [py, "scripts/build_controls.py", "--check"])
    ok &= run_step("2. Controls static & VM gates", [py, "scripts/check_controls.py"])
    ok &= run_step("3. Demos, index SOT & dv-motion audit", [py, "scripts/audit_demos.py"])
    ok &= check_learned_ratchet()
    ok &= check_no_hardcoded_local_paths()
    ok &= check_local_asset_links()
    ok &= check_signature_fragments()

    sibling_dir = ROOT.parent / "design"
    if args.skip_sibling_sync:
        print("[SKIP] 5. Sibling experiment sync (--skip-sibling-sync)")
    elif not sibling_dir.exists():
        print(f"[SKIP] 5. Sibling experiment sync ({sibling_dir} not present)")
    else:
        ok &= run_step("5. Sibling experiment sync", [py, "scripts/sync_experiments.py", "--check"])

    total_ms = (time.perf_counter() - t0) * 1000
    if not ok:
        print(f"\n[check_all] FAILED in {total_ms:.0f}ms.", file=sys.stderr)
        return 1
    print(f"\n[check_all] ALL GATES PASSED in {total_ms:.0f}ms.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
