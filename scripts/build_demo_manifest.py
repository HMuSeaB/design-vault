#!/usr/bin/env python3
"""Rebuild gallery/demo/demo-manifest.js from styles/index.tsv (primary source)
and gallery/demo/*.html, falling back to gallery/index.html only for colour stops
or standalone lab demos without a DESIGN.md.

Run from repository root:
    python scripts/build_demo_manifest.py
"""

from pathlib import Path
import csv
import json
import re

from generate_demos import HAND_BUILT_DEMOS

ROOT = Path(__file__).resolve().parent.parent
STYLES_TSV = ROOT / "styles" / "index.tsv"
GALLERY_INDEX = ROOT / "gallery" / "index.html"
DEMO_DIR = ROOT / "gallery" / "demo"
OUT_FILE = DEMO_DIR / "demo-manifest.js"

FALLBACK_STOPS = {
    "nokoto": ["#F5F4EF", "#B4B1A0", "#FFB79F"],
    "paper": ["#FAF6EE", "#4996CA", "#E86A58"],
    "physics": ["#E9EDDE", "#425638", "#C4DB9D"],
    "palette": ["#FFE28D", "#678EC9", "#262277"],
    "style": ["#F4F0E4", "#FF5A36", "#5FD49B"],
    "archive": ["#FFFFFF", "#AC3664", "#82D5EA"],
    "yu1dot": ["#FFFFFF", "#E6E6E6", "#333333"],
}

GROUP_ORDER = {
    "nokoto": 0,
    "paper": 1,
    "physics": 2,
    "palette": 3,
    "style": 4,
    "archive": 5,
    "yu1dot": 6,
}


def classify(slug: str) -> str:
    prefix = slug.split("-")[0]
    if prefix == "nokoto":
        return "nokoto"
    if prefix in ("gouache", "flexoki", "material", "panache"):
        return "paper"
    if prefix in ("returnsgd", "guanmo", "twoclipping"):
        return "physics"
    if prefix in ("tamaken", "mindful", "jonychen"):
        return "palette"
    if prefix in ("butter", "candy", "daybreak", "dust", "ember", "mint", "spearmint", "stompbox"):
        return "style"
    if prefix in ("chocolatecake", "sakuga"):
        return "archive"
    return "yu1dot"


def parse_tsv_meta() -> dict:
    """Read authoritative kind & mood keyed by demo file stem from styles/index.tsv."""
    meta = {}
    rows = csv.DictReader(STYLES_TSV.read_text(encoding="utf-8").splitlines(), delimiter="\t")
    for row in rows:
        if row["kind"] == "archive":
            continue
        stem = HAND_BUILT_DEMOS.get(row["slug"], row["slug"])
        meta[stem] = {"kind": row["kind"], "mood": row["mood"]}
    return meta


def parse_gallery_meta() -> dict:
    """Read stops (and fallback metadata for standalone demos) from gallery/index.html."""
    idx_text = GALLERY_INDEX.read_text(encoding="utf-8")
    meta = {}
    pat = re.compile(
        r'\{\s*slug:\s*"([^"]+)"[^}]*?kind:\s*"([^"]+)"[^}]*?mood:\s*"([^"]+)"[^}]*?stops:\s*\[([^\]]+)\]'
    )
    for m in pat.finditer(idx_text):
        slug, kind, mood, stops_raw = m.groups()
        stops = re.findall(r'"(#[0-9a-fA-F]{3,8})"', stops_raw)[:3]
        meta[slug] = {"kind": kind, "mood": mood, "stops": stops}
    return meta


def main() -> None:
    tsv_meta = parse_tsv_meta()
    gallery_meta = parse_gallery_meta()
    rows = []
    for path in sorted(DEMO_DIR.glob("*.html")):
        if path.name == "index.html":
            continue
        slug = path.stem
        cat = classify(slug)
        head = path.read_text(encoding="utf-8", errors="ignore")[:3000]
        tm = re.search(r"<title[^>]*>(.*?)</title>", head, re.S | re.I)
        title = re.sub(r"\s+", " ", tm.group(1)).strip() if tm else slug
        title = re.sub(r"\s*[—–\-|·]\s*Design Vault.*$", "", title, flags=re.I).strip()
        title = title.replace("&amp;", "&")
        tinfo = tsv_meta.get(slug, {})
        ginfo = gallery_meta.get(slug, {})
        stops = ginfo.get("stops") or FALLBACK_STOPS[cat]
        kind = tinfo.get("kind") or ginfo.get("kind") or cat
        mood = tinfo.get("mood") or ginfo.get("mood") or ""
        rows.append([path.name, title, cat, kind, mood, stops])

    rows.sort(key=lambda r: (GROUP_ORDER[r[2]], r[0]))

    out_js = (
        f"/* Auto-indexed manifest for gallery/demo/index.html ({len(rows)} demos).\n"
        "   Tuple format: [filename, title, category, kind, mood, stops]\n"
        "   Regenerate with: python scripts/build_demo_manifest.py */\n"
        "window.DV_DEMO_GROUPS = [\n"
        '  { id: "nokoto",  label: "和风微件",    sub: "designnokoto 精选拆解" },\n'
        '  { id: "paper",   label: "纸感与材质",  sub: "Flexoki / Gouache / Panache" },\n'
        '  { id: "physics", label: "物理与弹性",  sub: "returnSGD / Guanmo / Morph" },\n'
        '  { id: "palette", label: "渐变与色板",  sub: "Tamaken / Mindful / Grass" },\n'
        '  { id: "style",   label: "iOS 风格",    sub: "Stompbox / Butter / Mint" },\n'
        '  { id: "archive", label: "2018 与作画", sub: "ChocolateCake / Sakuga" },\n'
        '  { id: "yu1dot",  label: "Yu1dot 动效库", sub: "72 套微交互与版式实验" }\n'
        "];\n\n"
        "window.DV_DEMOS = [\n"
        + ",\n".join("  " + json.dumps(r, ensure_ascii=False) for r in rows)
        + "\n];\n"
    )
    OUT_FILE.write_text(out_js, encoding="utf-8")
    print(f"Wrote {OUT_FILE.relative_to(ROOT)} ({len(rows)} demos)")


if __name__ == "__main__":
    main()
