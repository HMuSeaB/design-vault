#!/usr/bin/env python3
"""Check that every demo page is actually painted with its own DESIGN.md tokens.

The demos share one component chassis, so the useful question is not "does it
look like the style" but "are the values in the page the values the style
declares". This script answers that, statically, for every generated page:

    body background  == colors.background
    .card fill       == colors.card
    .btn-primary     == accent (the token resolve_tokens picked)
    .card radius     == rounded.card
    hero h1 size     == typography.title.fontSize

Run it after scripts/generate_demos.py; a non-zero exit means a demo drifted
from its spec.

Usage: python3 scripts/audit_demos.py [-v]
"""

import csv
import re
import sys
from pathlib import Path

from generate_demos import (
    EXTRA_GALLERY_DEMOS,
    HAND_BUILT_DEMOS,
    parse_front_matter,
    resolve_tokens,
)

ROOT = Path(__file__).resolve().parent.parent
STYLES = ROOT / "styles"
GALLERY = ROOT / "gallery"
DEMOS = GALLERY / "demo"


def rule_body(css: str, selector: str) -> str:
    """Text of the first rule whose selector list is exactly `selector`."""
    m = re.search(r"(?:^|\n)\s*" + re.escape(selector) + r"\s*\{([^}]*)\}", css)
    return m.group(1) if m else ""


def has_prop(rule: str, prop: str, value: str) -> bool:
    if not rule:
        return False
    want = str(value).lower().replace(" ", "")
    for m in re.finditer(re.escape(prop) + r"\s*:\s*([^;]+);", rule):
        if m.group(1).lower().replace(" ", "").startswith(want):
            return True
    return False


def audit(slug: str, kind: str, tok: dict, html: str):
    problems = []
    css = html.split("</style>")[0]

    def check(label, prop, value, selector):
        rule = rule_body(css, selector)
        if not has_prop(rule, prop, value):
            problems.append(f"{label}: expected {prop}: {value} on {selector}")

    check("body", "background", tok["bg"], "body")
    if kind in ("motion", "collection", "style", "technique", "gradient-poster", "color-system", "layout", "tool"):
        check("card", "background", tok["card"], ".card")
        check("card", "border-radius", tok["card_radius"], ".card")
        check("primary button", "background", tok["accent"], ".btn-primary")
        check("hero title", "font-size", tok["title_size"], ".hero h1")
        check("hero title", "font-weight", tok["title_weight"], ".hero h1")
    return problems


def audit_i18n(slugs):
    """Verify demo-i18n.js and gallery/index.html cover all labels, slugs, and kinds."""
    problems = []
    i18n_path = DEMOS / "demo-i18n.js"
    js = i18n_path.read_text(encoding="utf-8")

    mo_match = re.search(r"const MO_LABELS = \{(.*?)\n  \};", js, re.S)
    mo_map = {}
    if not mo_match:
        problems.append("demo-i18n.js: MO_LABELS block not found")
    else:
        for m in re.finditer(r'"([^"]+)"\s*:\s*\{([^}]*)\}', mo_match.group(1)):
            mo_map[m.group(1)] = m.group(2)

    for path in sorted(DEMOS.glob("*.html")):
        html = path.read_text(encoding="utf-8")
        for raw_lbl in re.findall(r'class="mo-label[^"]*">([^<]+)<', html):
            lbl = raw_lbl.strip()
            entry = mo_map.get(lbl)
            if entry is None:
                problems.append(f"{path.stem}: missing MO_LABELS entry for '{lbl}'")
            elif "zh:" not in entry or "en:" not in entry:
                problems.append(f"{path.stem}: MO_LABELS['{lbl}'] missing zh or en")

    meta_match = re.search(r"const DEMO_META = \{(.*?)\n  \};", js, re.S)
    meta_slugs = set()
    if not meta_match:
        problems.append("demo-i18n.js: DEMO_META block not found")
    else:
        meta_slugs = set(re.findall(r'"([a-z0-9-]+)"\s*:\s*\{\s*\n\s*zh:', meta_match.group(1)))
    for slug in slugs:
        if slug not in meta_slugs:
            problems.append(f"{slug}: missing DEMO_META entry in demo-i18n.js")

    index_path = ROOT / "gallery" / "index.html"
    idx_html = index_path.read_text(encoding="utf-8")
    styles_match = re.search(r"const STYLES = \[(.*?)\n\];", idx_html, re.S)
    kinds = sorted(set(re.findall(r'kind:\s*"([^"]+)"', styles_match.group(1)))) if styles_match else []
    if not kinds:
        problems.append("gallery/index.html: STYLES kinds not found")

    for lang in ("zh", "ja"):
        lang_block = re.search(rf"\b{lang}:\s*\{{(.*?)\n  \}},", idx_html, re.S)
        km = re.search(r"kindMap:\s*\{([^}]*)\}", lang_block.group(1)) if lang_block else None
        if not km:
            problems.append(f"gallery/index.html: I18N.{lang}.kindMap not found")
            continue
        mapped = set(re.findall(r'"([^"]+)"\s*:', km.group(1)))
        for k in kinds:
            if k not in mapped:
                problems.append(f"gallery/index.html: I18N.{lang}.kindMap missing '{k}'")

    return problems


def audit_source_of_truth(rows):
    """Verify 4-way alignment across DESIGN.md dirs, index.tsv, gallery/index.html,
    disk gallery/demo/*.html, and gallery/demo/demo-manifest.js."""
    problems = []

    design_dirs = {p.parent.name for p in STYLES.glob("*/DESIGN.md")}
    tsv_slugs = {r["slug"] for r in rows}
    for slug in sorted(design_dirs - tsv_slugs):
        problems.append(f"DESIGN.md exists without styles/index.tsv row: {slug}")
    for slug in sorted(tsv_slugs - design_dirs):
        problems.append(f"styles/index.tsv row missing styles/{slug}/DESIGN.md")

    expected_demo_stems = {
        HAND_BUILT_DEMOS.get(r["slug"], r["slug"])
        for r in rows
        if r["kind"] != "archive"
    } | set(EXTRA_GALLERY_DEMOS)
    expected_gallery_slugs = expected_demo_stems | {
        r["slug"] for r in rows if r["kind"] == "archive"
    }

    idx_html = (GALLERY / "index.html").read_text(encoding="utf-8")
    styles_match = re.search(r"const STYLES = \[(.*?)\n\];", idx_html, re.S)
    idx_slugs = set(re.findall(r'slug:\s*"([^"]+)"', styles_match.group(1))) if styles_match else set()
    for slug in sorted(expected_gallery_slugs - idx_slugs):
        problems.append(f"gallery/index.html STYLES missing '{slug}'")
    for slug in sorted(idx_slugs - expected_gallery_slugs):
        problems.append(f"gallery/index.html STYLES has unlisted entry '{slug}'")

    disk_stems = {p.stem for p in DEMOS.glob("*.html") if p.name != "index.html"}
    for stem in sorted(expected_demo_stems - disk_stems):
        problems.append(f"gallery/demo/{stem}.html missing on disk")
    for stem in sorted(disk_stems - expected_demo_stems):
        problems.append(f"gallery/demo/{stem}.html unlisted in index.tsv / EXTRA_GALLERY_DEMOS")

    manifest_path = DEMOS / "demo-manifest.js"
    if not manifest_path.exists():
        problems.append("gallery/demo/demo-manifest.js missing")
    else:
        mf_text = manifest_path.read_text(encoding="utf-8")
        mf_stems = {name[:-5] for name in re.findall(r'\["([^"]+\.html)"', mf_text)}
        for stem in sorted(disk_stems - mf_stems):
            problems.append(f"demo-manifest.js missing '{stem}.html' (run scripts/build_demo_manifest.py)")
        for stem in sorted(mf_stems - disk_stems):
            problems.append(f"demo-manifest.js has stale entry '{stem}.html'")

    return problems


def audit_gallery_motion():
    """Enforce AGENTS.md dv-motion and scoped prefers-reduced-motion contract
    across all user-facing gallery/**/*.html pages."""
    problems = []
    media_re = re.compile(r"@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{", re.I)

    for path in sorted(GALLERY.rglob("*.html")):
        rel = path.relative_to(ROOT).as_posix()
        if rel.startswith("gallery/nokoto-source/"):
            continue
        txt = path.read_text(encoding="utf-8", errors="ignore")
        if "dv-motion" not in txt:
            problems.append(f"{rel}: missing localStorage('dv-motion') bootstrap")
        for m in media_re.finditer(txt):
            # Walk matching braces for this @media block
            depth = 1
            pos = m.end()
            while pos < len(txt) and depth > 0:
                if txt[pos] == "{":
                    depth += 1
                elif txt[pos] == "}":
                    depth -= 1
                pos += 1
            block = txt[m.end():pos - 1]
            if 'not([data-motion="full"])' not in block and "not([data-motion='full'])" not in block:
                line_no = txt.count("\n", 0, m.start()) + 1
                problems.append(f"{rel}:L{line_no}: @media (prefers-reduced-motion: reduce) missing html:not([data-motion=\"full\"]) scope")
            if re.search(r"^\s*\*\s*,", block, re.M):
                line_no = txt.count("\n", 0, m.start()) + 1
                problems.append(f"{rel}:L{line_no}: forbidden bare global `*` reset inside prefers-reduced-motion")
    return problems


def main(argv) -> int:
    verbose = "-v" in argv
    rows = list(csv.DictReader((STYLES / "index.tsv").read_text(encoding="utf-8").splitlines(),
                               delimiter="\t"))
    # Hand-built signature labs: shared single source of truth from generate_demos.py.
    # Token-drift checks skip hand-built layouts; existence, i18n, and motion gates still apply.
    hand_built = HAND_BUILT_DEMOS
    checked = drifted = 0
    non_archive_slugs = []
    for row in rows:
        slug = row["slug"]
        if row["kind"] == "archive":
            continue
        non_archive_slugs.append(slug)
        if slug in hand_built:
            if not (DEMOS / f"{hand_built[slug]}.html").exists():
                print(f"MISSING demo: {slug} (hand-built {hand_built[slug]}.html)")
                drifted += 1
            else:
                checked += 1
                if verbose:
                    print(f"ok  {slug} (hand-built {hand_built[slug]}.html, token check skipped)")
            continue
        path = DEMOS / f"{slug}.html"
        if not path.exists():
            print(f"MISSING demo: {slug}")
            drifted += 1
            continue
        fm = parse_front_matter(STYLES / slug / "DESIGN.md")
        tok = resolve_tokens(fm)
        problems = audit(slug, row["kind"], tok, path.read_text(encoding="utf-8"))
        checked += 1
        if problems:
            drifted += 1
            print(f"\n{slug} ({row['kind']})")
            for p in problems:
                print("  - " + p)
        elif verbose:
            print(f"ok  {slug}")
    i18n_problems = audit_i18n(non_archive_slugs)
    sot_problems = audit_source_of_truth(rows)
    motion_problems = audit_gallery_motion()
    if i18n_problems:
        print("\ni18n gaps:")
        for p in i18n_problems:
            print("  - " + p)
    if sot_problems:
        print("\nsource-of-truth drift:")
        for p in sot_problems:
            print("  - " + p)
    if motion_problems:
        print("\ngallery motion contract violations:")
        for p in motion_problems:
            print("  - " + p)
    print(
        f"\naudited {checked} demos, {drifted} with drift, {len(i18n_problems)} i18n gaps, "
        f"{len(sot_problems)} index mismatches, {len(motion_problems)} motion violations"
    )
    return 1 if (drifted or i18n_problems or sot_problems or motion_problems) else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
