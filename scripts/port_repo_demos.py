#!/usr/bin/env python3
"""Port yu1dot's own repo demos (yui540/css-animations, public, MIT) into
signature fragments for the design-vault demo generator.

Reads the cloned repo at /tmp/yu1dot-repo and writes
scripts/repo_demos.py, a data module mapping each yu1dot-repo-* collection
slug to (title, note, inner_html) for _sig_wrap() in generate_demos.py.

Porting rules (see the module docstring for the full provenance note):
- The author's real HTML/CSS is ported, scoped under a per-demo class so
  it cannot leak into the rest of the page; @keyframes are renamed with
  the same scope prefix and animation references updated.
- Google Fonts @import lines are stripped (no external assets).
- html/body rules are dropped; an html background-color is kept as the
  stage background.
- The author's small vector SVGs (heart-f.svg, heart-s.svg, kira.svg)
  are inlined as data URIs (CSS backgrounds) or inline <svg> (img tags).
  They are code, not copied files.
- The walking-cat-2 PNG assets (hana.png, leaf1.png, leaf2.png) are NOT
  copied: that demo's flower and leaves render as emoji, labelled as an
  approximation in its cell title.
- No <script> exists in any repo demo; all motion is CSS.

Usage: python3 scripts/port_repo_demos.py
       python3 scripts/generate_demos.py   # rebuild the demo pages
"""

import html as html_mod
import re
import urllib.parse
from pathlib import Path

REPO = Path("/tmp/yu1dot-repo")
OUT = Path(__file__).resolve().parent / "repo_demos.py"

# (folder, file) -> (English title, note for the cell)
TITLES = {
    ("2025-02-25", "index.html"): ("Title card transitions", "Slide, mask, arrow, and block wipes over one title card — plays once on load."),
    ("2025-03-11", "index.html"): ("Loading icons 1-5", "Five SVG + CSS loading icons in the author's own five-panel grid."),
    ("2026-04-17", "tips-1.html"): ("Pop-out / 飛び出す", "A dark ball pops out of a blue square."),
    ("2026-04-17", "tips-2.html"): ("Page-flip / めくる", "A blue square flips over like a page."),
    ("2026-04-17", "tips-3.html"): ("Rolling ball / 転がる", "A pink square rolls across the stage."),
    ("2026-04-17", "tips-4.html"): ("Sudden brake / 急ブレーキ", "A dark block slides in and screeches to a stop. Its code also lives in yu1dot-character-animations."),
    ("2026-04-18", "tips-1.html"): ("Building blocks / 積み木", "Balls and bars stack themselves like wooden blocks."),
    ("2026-04-18", "tips-2.html"): ("Domino / ドミノ", "Grey blocks topple one after another."),
    ("2026-04-18", "tips-3.html"): ("Clatter / カランカラン", "A panel slides in and rattles."),
    ("2026-04-18", "tips-4.html"): ("Pop-out / 飛び出す", "Blocks jump up out of the frame, one by one."),
    ("2026-04-22", "tips-1.html"): ("Shutter / シャッター", "Horizontal bars wipe the stage like a shutter."),
    ("2026-04-22", "tips-2.html"): ("Curtain / 幕", "Two curtains part and close."),
    ("2026-04-22", "tips-3.html"): ("Paint / 塗り", "Diagonal stripes paint across the stage."),
    ("2026-04-22", "tips-4.html"): ("Thread / 糸", "Thin yarn lines scale in and out."),
    ("2026-04-25", "tips-1.html"): ("Scroll / 巻き物", "A scroll unrolls and its line draws itself."),
    ("2026-04-25", "tips-2.html"): ("Rattle / ガタンガタン", "Small bricks bounce and fall into place."),
    ("2026-04-25", "tips-3.html"): ("Swap / 交代", "Plus and minus swap places."),
    ("2026-04-25", "tips-4.html"): ("Ripple / 波紋", "A ring fades in and out like a ripple."),
    ("2026-04-29", "tips-1.html"): ("Scribble / カキカキ", "A line scribbles itself, then clears."),
    ("2026-04-29", "tips-2.html"): ("Flip-over / ひっくり返す", "A box is pulled, sways, and flips over."),
    ("2026-04-29", "tips-3.html"): ("Fold / 折りたたみ", "Panels fold over one after another."),
    ("2026-04-29", "tips-4.html"): ("Hop / ぴょんぴょん", "Three dots hop in turn."),
    ("2026-05-02", "tips-1.html"): ("Zoom / 拡大・縮小", "Arrows grow and shrink."),
    ("2026-05-02", "tips-2.html"): ("Dive / 潜る", "A ball dives through rotating bars."),
    ("2026-05-02", "tips-3.html"): ("Download + bar chart / ダウンロード・棒グラフ", "A download arrow drops while bars grow."),
    ("2026-05-02", "tips-4.html"): ("Spin / 回転", "A square spins, a small one spins inside it."),
    ("2026-05-14", "tips-1.html"): ("Tissue / ティッシュ", "A tissue is pulled out of its box."),
    ("2026-05-14", "tips-2.html"): ("Curtain / カーテン", "A curtain line, cloth, and zipper move together."),
    ("2026-05-14", "tips-3.html"): ("Flip-over / ひっくり返す", "Blocks roll over to the right."),
    ("2026-05-14", "tips-4.html"): ("Headphones / ヘッドフォン", "A box opens up into headphones."),
    ("2026-06-07", "tips-1.html"): ("Like animation 1 / いいねアニメーション1", "A heart pops with a particle ring and coloured confetti."),
    ("2026-06-07", "tips-2.html"): ("Like animation 2 / いいねアニメーション2", "A heart fills pink and small hearts float up. Its code also lives in yu1dot-expressive-ui."),
    ("2026-06-07", "tips-3.html"): ("Like animation 3 / いいねアニメーション3", "A heart pops with crossing sparkle lines."),
    ("2026-06-08", "tips-1.html"): ("Bookmark 1 / ブックマーク1", "A bookmark fills pink with sparkles around it."),
    ("2026-06-08", "tips-2.html"): ("Bookmark 2 / ブックマーク2", "A panel flattens and rounds as the bookmark swings in."),
    ("2026-06-08", "tips-3.html"): ("Bookmark 3 / ブックマーク3", "A bookmark slides in, jumps, and bounces."),
    ("2026-06-09", "tips-1.html"): ("Walking cat 1 / 動く猫ちゃん1", "A cat walks in, tail wagging, ears bobbing."),
    ("2026-06-09", "tips-2.html"): ("Walking cat 2 / 動く猫ちゃん2 — emoji approximation", "A flower grows and blooms beside the cat. The author's flower and leaves are PNG files, not copied here, so they render as emoji; the cat itself is the author's inline SVG."),
}

FOLDER_TITLES = {
    "2025-02-25": ("title card transitions", "Four wipes — slide, mask, arrow, blocks — over one title card, from the author's playground repo."),
    "2025-03-11": ("five loading icons", "Five SVG + CSS loading icons, ported as the author's own five-panel grid."),
    "2026-04-17": ("pop-out, page-flip, rolling ball, sudden brake", "Four one-second gags on coloured squares, from the author's playground repo."),
    "2026-04-18": ("building blocks, domino, clatter, pop-out", "Four toy-like stack-and-topple motions, from the author's playground repo."),
    "2026-04-22": ("shutter, curtain, paint, thread", "Four wipe transitions in monochrome grey, from the author's playground repo."),
    "2026-04-25": ("scroll, rattle, swap, ripple", "Four small object motions in monochrome grey, from the author's playground repo."),
    "2026-04-29": ("scribble, flip-over, fold, hop", "Four line-and-block motions in monochrome grey, from the author's playground repo."),
    "2026-05-02": ("zoom, dive, download + chart, spin", "Four icon motions in monochrome grey, from the author's playground repo."),
    "2026-05-14": ("tissue, curtain, flip-over, headphones", "Four everyday-object motions in monochrome grey, from the author's playground repo."),
    "2026-06-07": ("like animations 1-3", "Three heart like-animations in the author's pink #FE587A, from the author's playground repo."),
    "2026-06-08": ("bookmark animations 1-3", "Three bookmark animations in the author's pink #E6508B, from the author's playground repo."),
    "2026-06-09": ("walking cats 1-2", "Two walking cats in inline SVG; the second cat's flower is an emoji approximation (see its cell)."),
}

# folder -> list of demo files, in display order
FOLDERS = {
    "2025-02-25": ["index.html"],
    "2025-03-11": ["index.html"],
    "2026-04-17": ["tips-1.html", "tips-2.html", "tips-3.html", "tips-4.html"],
    "2026-04-18": ["tips-1.html", "tips-2.html", "tips-3.html", "tips-4.html"],
    "2026-04-22": ["tips-1.html", "tips-2.html", "tips-3.html", "tips-4.html"],
    "2026-04-25": ["tips-1.html", "tips-2.html", "tips-3.html", "tips-4.html"],
    "2026-04-29": ["tips-1.html", "tips-2.html", "tips-3.html", "tips-4.html"],
    "2026-05-02": ["tips-1.html", "tips-2.html", "tips-3.html", "tips-4.html"],
    "2026-05-14": ["tips-1.html", "tips-2.html", "tips-3.html", "tips-4.html"],
    "2026-06-07": ["tips-1.html", "tips-2.html", "tips-3.html"],
    "2026-06-08": ["tips-1.html", "tips-2.html", "tips-3.html"],
    "2026-06-09": ["tips-1.html", "tips-2.html"],
}


def scope_id(folder, fname):
    base = folder.replace("-", "")[2:]  # 250225
    stem = fname.replace(".html", "").replace("index", "idx").replace("tips-", "t")
    return f"r{base}{stem}"


def split_top_rules(css):
    """Split CSS into top-level (header, body) rules by brace matching."""
    rules = []
    i, n = 0, len(css)
    while i < n:
        while i < n and css[i] in " \t\r\n;":
            i += 1
        if i >= n:
            break
        j = css.find("{", i)
        if j == -1:
            break
        header = css[i:j].strip()
        depth = 1
        k = j + 1
        while k < n and depth:
            if css[k] == "{":
                depth += 1
            elif css[k] == "}":
                depth -= 1
            k += 1
        rules.append((header, css[j + 1:k - 1]))
        i = k
    return rules


def scope_css(css, scope):
    """Scope one CSS text under .<scope>; rename @keyframes and their
    animation references with the same prefix. Returns (css, html_bg)."""
    css = re.sub(r"@import[^;]+;", "", css)
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    keyframes = re.findall(r"@keyframes\s+([\w-]+)", css)
    html_bg = None
    out = []
    for header, body in split_top_rules(css):
        h = header.strip()
        if h.startswith("@keyframes"):
            name = h.split()[1]
            out.append(f"@keyframes {scope}-{name}{{{body}}}")
        elif h.startswith("@media"):
            inner, bg = scope_css(body, scope)
            if bg and html_bg is None:
                html_bg = bg
            out.append(f"{h}{{{inner}}}")
        elif h.startswith("@"):
            out.append(f"{h}{{{body}}}")
        else:
            sels = [s.strip() for s in h.split(",") if s.strip()]
            if not sels:
                continue
            if any(s in ("html", "body") for s in sels):
                m = re.search(r"background(?:-color)?\s*:\s*(#[0-9a-fA-F]{3,6})", body)
                if m and html_bg is None:
                    html_bg = m.group(1)
                continue
            new_sels = []
            for s in sels:
                if s == ":root":
                    new_sels.append(f".{scope}")
                elif s.startswith(":root"):
                    new_sels.append(f".{scope}{s[len(':root'):]}")
                else:
                    new_sels.append(f".{scope} {s}")
            out.append(f"{', '.join(new_sels)}{{{body}}}")
    text = "".join(out)

    def repl_anim(m):
        val = m.group(2)
        # Longest names first, and a name must not be part of a longer
        # hyphenated name: \b matches at hyphens, so plain \bNAME\b would
        # rewrite "sway" inside "sway-reverse" and then rewrite it again.
        for name in sorted(keyframes, key=len, reverse=True):
            val = re.sub(r"(?<![\w-])" + re.escape(name) + r"(?![\w-])",
                         f"{scope}-{name}", val)
        return m.group(1) + val

    text = re.sub(r"((?:animation-name|animation)\s*:\s*)([^;}{]+)", repl_anim, text)
    return text, html_bg


def svg_data_uri(path):
    raw = re.sub(r"\s+", " ", path.read_text(encoding="utf-8").strip())
    return 'url("data:image/svg+xml,' + urllib.parse.quote(raw, safe="") + '")'


def inline_svg_tag(path, cls):
    """Inline a small vector SVG file as an <svg> element with a class."""
    raw = path.read_text(encoding="utf-8")
    m = re.search(r"<svg([^>]*)>(.*)</svg>", raw, re.S)
    attrs, inner = m.group(1), m.group(2)
    attrs = re.sub(r'\s+(width|height)="[^"]*"', "", attrs)
    cls_attr = f' class="{html_mod.escape(cls)}"' if cls else ""
    return f"<svg{cls_attr}{attrs}>{inner}</svg>"


def extract_demo(folder, fname):
    """Port one repo demo file to (scoped_css, body_html, html_bg)."""
    scope = scope_id(folder, fname)
    text = (REPO / folder / fname).read_text(encoding="utf-8")
    style_m = re.search(r"<style>(.*?)</style>", text, re.S)
    css = style_m.group(1) if style_m else ""
    body_m = re.search(r"<body>(.*?)</body>", text, re.S)
    body = body_m.group(1) if body_m else ""

    # Small vector SVGs: data URIs in CSS, inline <svg> for <img> tags.
    for svg_name in ("heart-f.svg", "heart-s.svg", "kira.svg"):
        svg_path = REPO / folder / svg_name
        if not svg_path.is_file():
            continue
        css = css.replace(f'url("./{svg_name}")', svg_data_uri(svg_path))
        css = css.replace(f"url(./{svg_name})", svg_data_uri(svg_path))

        def _img_to_svg(m, _p=svg_path):
            tag = m.group(0)
            cls = re.search(r'class="([^"]*)"', tag)
            return inline_svg_tag(_p, cls.group(1) if cls else "")

        body = re.sub(rf'<img[^>]*src="\./{re.escape(svg_name)}"[^>]*/?>',
                      _img_to_svg, body)

    # Loading icons (2025-03-11): inline each SVG file, scoped separately.
    for n in range(1, 6):
        svg_path = REPO / folder / f"loading-{n}.svg"
        if not svg_path.is_file():
            continue
        svg_scope = f"{scope}l{n}"
        svg_text = svg_path.read_text(encoding="utf-8")
        sm = re.search(r"<style>(.*?)</style>", svg_text, re.S)
        svg_css = ""
        if sm:
            svg_css, _ = scope_css(sm.group(1), svg_scope)
            svg_text = svg_text[:sm.start()] + svg_text[sm.end():]
        svg_text = re.sub(r"<svg", f'<svg class="{svg_scope}"', svg_text, count=1)
        # wrap so the scoped selectors have an ancestor to match
        replacement = (f'<span class="{svg_scope}" style="display:block;line-height:0">'
                       f"<style>{svg_css}</style>{svg_text}</span>")
        body = re.sub(rf'<img[^>]*src="\./loading-{n}\.svg"[^>]*/?>',
                      replacement, body)

    # Walking cat 2 (2026-06-09/tips-2.html): PNG assets are NOT copied.
    # Flower and leaves render as emoji, keeping the author's classes so
    # the pop/hide keyframes still run.
    if folder == "2026-06-09" and fname == "tips-2.html":
        body = re.sub(r'<img[^>]*src="\./leaf1\.png"[^>]*/?>',
                      '<span class="flower__leaf flower__leaf--1">🍃</span>', body)
        body = re.sub(r'<img[^>]*src="\./leaf2\.png"[^>]*/?>',
                      '<span class="flower__leaf flower__leaf--2">🍃</span>', body)
        body = re.sub(r'<img[^>]*src="\./hana\.png"[^>]*/?>',
                      '<span class="flower__bloom">🌸</span>', body)
        css += (f".{scope} .flower__leaf, .{scope} .flower__bloom "
                "{ font-size: 40px; line-height: 1; text-align: center; }")

    scoped_css, html_bg = scope_css(css, scope)
    return scope, scoped_css, body, html_bg


GRID_CSS = """.rp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}
.rp-cell{text-align:center}
.rp-cell-title{font-size:13px;color:#666;margin-bottom:8px}
.rp-stage{position:relative;width:100%;max-width:340px;aspect-ratio:1/1;margin:0 auto;overflow:hidden;border-radius:12px}
.rp-stage .container{max-width:100%!important}
.rp-stage svg{max-width:100%}
"""


def build_fragment(folder):
    """Build one collection's signature inner HTML from its demo files."""
    cells = []
    for fname in FOLDERS[folder]:
        scope, css, body, html_bg = extract_demo(folder, fname)
        title, note = TITLES[(folder, fname)]
        bg = f' style="background:{html_bg}"' if html_bg else ""
        cells.append(
            f'<div class="rp-cell">'
            f'<div class="rp-cell-title">{html_mod.escape(title)}</div>'
            f'<div class="rp-stage {scope}"{bg}>'
            f"<style>{css}</style>{body}</div></div>"
        )
    inner = f"<style>{GRID_CSS}</style><div class=\"rp-grid\">" + "".join(cells) + "</div>"
    return inner


def main():
    entries = {}
    for folder in FOLDERS:
        slug = f"yu1dot-repo-{folder}"
        title, note = FOLDER_TITLES[folder]
        entries[slug] = (title, note, build_fragment(folder))
    header = '''"""Signature fragments ported from yu1dot's own repo.

Source: yui540/css-animations (public, MIT, Copyright (c) 2026 yui540),
folders 2025-02-25 through 2026-06-09. Generated by
scripts/port_repo_demos.py — do not hand-edit; re-run the port script.

Each entry is (title, note, inner_html) for _sig_wrap() in
generate_demos.py. The author's HTML/CSS is ported verbatim apart from:
scoped class prefixes on selectors and @keyframes, stripped Google
Fonts @imports, dropped html/body rules (an html background-color is
kept as the stage background), small vector SVGs inlined as data URIs
or inline <svg>, and the walking-cat-2 PNGs replaced by emoji (see
port_repo_demos.py). No repo files were copied into the vault.
"""

REPO_SIGNATURES = '''
    body = header + repr(entries) + "\n"
    OUT.write_text(body, encoding="utf-8")
    print(f"Wrote {OUT} with {len(entries)} collections")
    total = sum(len(v) for v in FOLDERS.values())
    print(f"Ported {total} demos")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
