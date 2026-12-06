#!/usr/bin/env python3
"""Port yui540's 2018 ChocolateCake works (public, MIT) into signature
fragments for the design-vault demo generator.

Reads the work files fetched as plain text into /tmp/swarm3-read/cc
(style.css + index.html per work, plus small vector SVGs under svg/)
and writes scripts/chocolatecake_demos.py, a data module mapping each
chocolatecake-* collection slug to (title, note, inner_html) for
_sig_wrap() in generate_demos.py.

Porting rules (same pattern as scripts/port_repo_demos.py):
- The author's real HTML/CSS is ported, scoped under a per-work class
  so it cannot leak into the rest of the page; @keyframes are renamed
  with the same scope prefix and animation references updated.
- Google Fonts @import lines are stripped (no external assets).
- html/body rules are dropped; an html background-color is kept as the
  stage background. 100vw/100vh become 100% so the work fits its cell.
- <script> tags (analytics + a tiny isSP helper) are dropped; the
  particle work's click behaviour is re-implemented in a small scoped
  script from the author's own app.js logic (mousemove moves the point,
  click spawns a 12-circle burst).
- Small vector SVGs referenced by the text-pattern CSS are inlined as
  data URIs (they are code, not copied files).
- The author's photo (yui540.jpg, used as a split background in paka)
  is NOT copied: that element renders as a gradient placeholder,
  labelled as an approximation in the cell note.
- The anime fan works (miku, satella, FRANXX, Mirai Akari) are skipped
  entirely and never appear in any collection.
- No repo files were copied into the vault.

Usage: python3 scripts/port_chocolatecake.py
       python3 scripts/generate_demos.py   # rebuild the demo pages
"""

import html as html_mod
import re
import sys
import urllib.parse
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from port_repo_demos import scope_css  # noqa: E402  (shared CSS scoper)

SRC = Path("/tmp/swarm3-read/cc")
SVG_DIR = SRC / "svg"
OUT = Path(__file__).resolve().parent / "chocolatecake_demos.py"

# collection slug -> work ids, in display order
COLLECTIONS = {
    "chocolatecake-text-patterns": [
        "text-pattern-1", "text-pattern-2", "text-pattern-3", "text-pattern-4",
    ],
    "chocolatecake-physics": [
        "fall-ball", "bound", "bubble", "particle", "circle-wave",
        "circle-bubbles",
    ],
    "chocolatecake-motion-misc": [
        "alphabet", "slice", "rotate-bound", "box-3d", "ponponpon",
        "kirakira-palette", "huwahuwa-loading", "meiro", "box-flow",
        "mix-blend", "noise", "grid", "hover", "dynamic", "happy",
        "paka", "kurukuru", "batan", "dokadoka",
    ],
}

# work id -> (English title, note for the cell). Titles are the author's
# own Japanese titles from src/scripts/config/content.js.
TITLES = {
    "text-pattern-1": ("Joy, anger, sorrow, pleasure / 喜怒哀楽",
                       "Emotions as text motion: words pop, swap and sway."),
    "text-pattern-2": ("Past and future / 過去と未来",
                       "Two words fall, fail and swap places over time."),
    "text-pattern-3": ("Rain, then shine / 雨のち晴れ",
                       "Rain words scale and rotate into a sunny word."),
    "text-pattern-4": ("A blurred expression / 滲ませるような表現",
                       "Friends meet again: words arrive letter by letter."),
    "fall-ball": ("Falling balls / fall-ball",
                  "Coloured balls drop and bounce in turn."),
    "bound": ("Bound / バウンド",
              "Shapes fall, fly apart and bounce back together."),
    "bubble": ("Bubbles / bubble",
               "Bubbles rise and sway, forever."),
    "particle": ("Particles / particle",
                 "Move the pointer, click to burst: 12 circles fly out."),
    "circle-wave": ("Circle wave / circle-wave",
                    "Rings rotate and open like a wave."),
    "circle-bubbles": ("Circle bubbles / circle-bubbles",
                       "Soft coloured bubbles breathe and spin."),
    "alphabet": ("Alphabet / alphabet",
                 "Letters drop in one by one with a bounce."),
    "slice": ("Slice / ばばば、ば〜ん",
              "Colour bars slice in, a ball gets thrown."),
    "rotate-bound": ("Rotate bound / rotate-bound",
                     "Coloured blocks rotate and bound."),
    "box-3d": ("3D box / box-3d",
               "A box turns over in 3D, face by face."),
    "ponponpon": ("Pon pon pon / ぽんぽんぽん",
                  "Dots fly, bound and pop out in turn."),
    "kirakira-palette": ("Sparkling palette / kirakira-palette",
                         "A glitter pen draws panels that sparkle."),
    "huwahuwa-loading": ("Fluffy loading / huwahuwa-loading",
                         "Soft shapes slide up, light as fluff."),
    "meiro": ("Maze / meiro",
              "Coloured walls slide in like a maze."),
    "box-flow": ("Box flow / box-flow",
                 "3D boxes flow, fade and bound, forever."),
    "mix-blend": ("Mix blend / mix-blend",
                  "Blending shapes fall, split and rejoin."),
    "noise": ("Noise / noise",
              "Blocks bound left and right, out of step."),
    "grid": ("Grid / grid",
             "A grid of boxes pops in, row by row."),
    "hover": ("Hover / hover",
              "Hover the panels: each one reacts. (Hover-driven; still on touch.)"),
    "dynamic": ("Dynamic / dynamic",
                "Panels slide and rotate in from every side."),
    "happy": ("Happy / happy",
              "Shapes bound and spin, then fade out."),
    "paka": ("Paka! / ぱかっ！",
             "Four balls go paka! — the author's photo inside them is a gradient placeholder, not copied."),
    "kurukuru": ("Kurukuru / くるくる〜",
                 "Spinning rings that draw themselves."),
    "batan": ("Batan batan / バタンバタン",
              "Panels flap down one after another."),
    "dokadoka": ("Dokadoka / ドカドカ",
                 "Blocks thump down in a fast stagger."),
}

COLLECTION_TITLES = {
    "chocolatecake-text-patterns": (
        "text as emotion and weather",
        "Four text-motion pieces — 喜怒哀楽, 過去と未来, 雨のち晴れ, 滲ませるような表現 — from the author's 2018 ChocolateCake collection."),
    "chocolatecake-physics": (
        "falling, bouncing, floating",
        "Six physics toys — fall-ball, bound, bubble, particle, circle-wave, circle-bubbles — from the 2018 collection."),
    "chocolatecake-motion-misc": (
        "nineteen small motions",
        "Nineteen one-off motions from the 2018 collection, from alphabet drops to dokadoka thumps."),
}

# Works whose root stage is wider than a cell: wrap the body in a
# fixed-size box scaled down to the 340px stage.
SCALE = {
    "hover": (720, 0.472),
}


def svg_data_uri(path):
    raw = re.sub(r"\s+", " ", path.read_text(encoding="utf-8").strip())
    return 'url("data:image/svg+xml,' + urllib.parse.quote(raw, safe="") + '")'


def inline_svgs(css, work_id):
    """Replace url(./...) references with data URIs from fetched SVGs."""
    def repl(m):
        rel = m.group(1)
        if rel == "./yui540.jpg":
            # Author's photo: NOT copied. Gradient placeholder instead.
            return "linear-gradient(135deg, #677482, #ADA050)"
        if not rel.endswith(".svg"):
            return m.group(0)
        # ./images/view-1/1.svg -> svg/<work>/images_view-1_1.svg
        # ./load.svg -> svg/load.svg
        name = rel[2:].replace("/", "_")
        cand = SVG_DIR / work_id / name
        if not cand.is_file():
            cand = SVG_DIR / name
        if cand.is_file():
            return svg_data_uri(cand)
        return m.group(0)
    return re.sub(r"url\(\s*['\"]?(\./[^)'\"]+)['\"]?\s*\)", repl, css)


def extract_work(work_id):
    """Port one work to (scoped_css, body_html, html_bg)."""
    scope = "cc" + re.sub(r"[^a-z0-9]", "", work_id)
    css = (SRC / f"{work_id}.css").read_text(encoding="utf-8")
    html_text = (SRC / f"{work_id}.html").read_text(encoding="utf-8")
    body_m = re.search(r"<body[^>]*>(.*?)</body>", html_text, re.S)
    body = body_m.group(1) if body_m else ""
    # Drop scripts (analytics + the tiny isSP helper) and link tags.
    body = re.sub(r"<script[^>]*>.*?</script>", "", body, flags=re.S)
    body = re.sub(r"<link[^>]*>", "", body)
    css = inline_svgs(css, work_id)
    css = css.replace("100vw", "100%").replace("100vh", "100%")
    scoped_css, html_bg = scope_css(css, scope)
    if work_id in SCALE:
        w, s = SCALE[work_id]
        body = (f'<div style="width:{w}px;height:{w}px;'
                f'transform:scale({s});transform-origin:top left">{body}</div>')
    return scope, scoped_css, body, html_bg


PARTICLE_SCRIPT = """
<script>
(function () {
  var stage = document.currentScript.parentElement;
  var point = stage.querySelector('.point');
  var effects = stage.querySelector('.effects');
  if (!point || !effects) return;
  stage.addEventListener('mousemove', function (e) {
    var r = stage.getBoundingClientRect();
    point.style.transform = 'translate(' + (e.clientX - r.left) + 'px,' + (e.clientY - r.top) + 'px)';
  });
  stage.addEventListener('click', function (e) {
    var r = stage.getBoundingClientRect();
    var p = document.createElement('div');
    p.className = 'particle';
    p.style.transform = 'translate(' + (e.clientX - r.left) + 'px,' + (e.clientY - r.top) + 'px)';
    for (var i = 0; i < 12; i++) {
      var c = document.createElement('div');
      c.className = 'circle';
      p.appendChild(c);
    }
    effects.appendChild(p);
    setTimeout(function () { p.remove(); }, 2500);
  });
})();
</script>
"""


CC_GRID_CSS = """.cc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:16px}
.cc-cell{text-align:center}
.cc-cell-title{font-size:13px;color:#666;margin-bottom:8px}
.cc-stage{position:relative;width:100%;max-width:340px;aspect-ratio:1/1;margin:0 auto;overflow:hidden;border-radius:12px}
.cc-stage svg{max-width:100%}
"""


def build_fragment(slug):
    cells = []
    for work_id in COLLECTIONS[slug]:
        scope, css, body, html_bg = extract_work(work_id)
        title, note = TITLES[work_id]
        bg = f' style="background:{html_bg}"' if html_bg else ""
        extra = PARTICLE_SCRIPT if work_id == "particle" else ""
        cells.append(
            f'<div class="cc-cell">'
            f'<div class="cc-cell-title">{html_mod.escape(title)}</div>'
            f'<div class="cc-stage {scope}"{bg}>'
            f"<style>{css}</style>{body}{extra}</div></div>"
        )
    inner = (f"<style>{CC_GRID_CSS}</style>"
             '<div class="cc-grid">' + "".join(cells) + "</div>")
    return inner


def main():
    entries = {}
    for slug in COLLECTIONS:
        title, note = COLLECTION_TITLES[slug]
        entries[slug] = (title, note, build_fragment(slug))
    header = '''"""Signature fragments ported from yui540's 2018 ChocolateCake.

Source: yui540/ChocolateCake (public, MIT, Copyright (c) 2018 yui540),
works catalogued in src/scripts/config/content.js. Generated by
scripts/port_chocolatecake.py — do not hand-edit; re-run the port script.

Each entry is (title, note, inner_html) for _sig_wrap() in
generate_demos.py. The author's HTML/CSS is ported verbatim apart from:
scoped class prefixes on selectors and @keyframes, stripped Google
Fonts @imports, dropped html/body rules (an html background-color is
kept as the stage background), 100vw/100vh rewritten to 100%, small
vector SVGs inlined as data URIs, dropped <script> tags (analytics +
a tiny isSP helper), and the author's photo in paka replaced by a
gradient placeholder (see port_chocolatecake.py). The anime fan works
(miku, satella, FRANXX, Mirai Akari) are skipped entirely. No repo
files were copied into the vault.
"""

CC_SIGNATURES = '''
    body = header + repr(entries) + "\n"
    OUT.write_text(body, encoding="utf-8")
    print(f"Wrote {OUT} with {len(entries)} collections")
    total = sum(len(v) for v in COLLECTIONS.values())
    print(f"Ported {total} works")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
