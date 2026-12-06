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

from generate_demos import parse_front_matter, resolve_tokens

ROOT = Path(__file__).resolve().parent.parent
STYLES = ROOT / "styles"
DEMOS = ROOT / "gallery" / "demo"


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


def main(argv) -> int:
    verbose = "-v" in argv
    rows = list(csv.DictReader((STYLES / "index.tsv").read_text(encoding="utf-8").splitlines(),
                               delimiter="\t"))
    checked = drifted = 0
    for row in rows:
        slug = row["slug"]
        if row["kind"] == "archive":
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
    print(f"\naudited {checked} demos, {drifted} with drift")
    return 1 if drifted else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
