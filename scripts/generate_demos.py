#!/usr/bin/env python3
"""Generate one self-contained live demo page per pickable design-vault style.

Reads styles/index.tsv and each style's DESIGN.md front matter (colors,
typography, spacing, rounded) and writes gallery/demo/<slug>.html.

Kind "archive" (yu1dot-collection) is an index only and gets no demo page.

Only hex values that appear in a style's own DESIGN.md front matter are used
as that style's tokens. Anything a DESIGN.md does not define falls back to a
shared neutral set (#111111, #FFFFFF, #F3F3F3, #9A9A9A, #D9D9D9) - the
fallback is the same for every style and is never presented as the style's
own token.

Usage: python3 scripts/generate_demos.py
"""

import csv
import html
import re
import sys
from pathlib import Path

import yaml

ROOT = Path(__file__).resolve().parent.parent
STYLES_DIR = ROOT / "styles"
DEMO_DIR = ROOT / "gallery" / "demo"

# Shared neutral fallbacks. These are not style tokens.
NEUTRAL_TEXT = "#111111"
NEUTRAL_BG = "#FFFFFF"
NEUTRAL_CARD = "#FFFFFF"
NEUTRAL_DIM = "#9A9A9A"
NEUTRAL_FAINT = "#D9D9D9"

# One-overshoot elastic easing, used only for kind=motion.
ELASTIC = "cubic-bezier(0.34, 1.56, 0.64, 1)"


def parse_front_matter(path: Path) -> dict:
    text = path.read_text(encoding="utf-8")
    parts = text.split("---")
    if len(parts) < 3:
        raise ValueError(f"{path}: no YAML front matter found")
    return yaml.safe_load(parts[1]) or {}


def first_url(source: str) -> str:
    m = re.search(r"https?://[^\s)\"']+", source or "")
    return m.group(0) if m else ""


def hex_or_none(value):
    if isinstance(value, str) and re.fullmatch(r"#[0-9A-Fa-f]{6}", value.strip()):
        return value.strip().upper()
    return None


def luminance(hex_color: str) -> float:
    r = int(hex_color[1:3], 16) / 255
    g = int(hex_color[3:5], 16) / 255
    b = int(hex_color[5:7], 16) / 255
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def resolve_tokens(fm: dict) -> dict:
    """Resolve page tokens from a style's own front matter only."""
    colors = fm.get("colors") or {}
    kind = fm.get("kind", "")
    rounded = fm.get("rounded") or {}
    typography = fm.get("typography") or {}
    spacing = fm.get("spacing") or {}

    # Background: an explicit background, else Flexoki paper-light, else
    # the lightest gradient stop for gradient posters.
    bg = hex_or_none(colors.get("background"))
    if bg is None and "paper-light" in colors:
        bg = hex_or_none(colors.get("paper-light"))
    stops = [hex_or_none(colors.get(f"stop-{p}")) for p in ("0", "50", "100")]
    stops = [s for s in stops if s]
    if bg is None and stops:
        bg = max(stops, key=luminance)  # lightest stop as the page field

    card = hex_or_none(colors.get("card")) or NEUTRAL_CARD
    element = (hex_or_none(colors.get("element"))
               or hex_or_none(colors.get("text-light")) or NEUTRAL_TEXT)
    dim = hex_or_none(colors.get("element-dim")) or NEUTRAL_DIM
    faint = hex_or_none(colors.get("element-faint")) or NEUTRAL_FAINT

    # Accent: the first coloured token that is not background/card/element.
    # Flexoki's working accent is its orange; its red is the error colour,
    # so for a color-system prefer orange-light when present.
    accent = None
    if kind == "color-system" and colors.get("orange-light"):
        accent = hex_or_none(colors.get("orange-light"))
    for key, value in colors.items():
        if accent is not None:
            break
        if key in ("background", "card", "element", "element-dim",
                   "element-faint", "paper-light", "paper-dark",
                   "text-light", "text-dark"):
            continue
        if key.startswith("stop-") or key == "text-on-gradient":
            continue
        accent = hex_or_none(value)
        if accent:
            break
    if accent is None and stops:
        accent = stops[1] if len(stops) > 1 else stops[0]
    if accent is None:
        accent = element

    # Text on the page background: element when it contrasts, else neutral.
    bg_lum = luminance(bg) if bg else 1.0
    if bg_lum < 0.35:
        text = "#FFFFFF" if luminance(element) > 0.5 else element
        text_on_card = "#FFFFFF" if luminance(card) < 0.35 else NEUTRAL_TEXT
    else:
        text = NEUTRAL_TEXT if luminance(element) < 0.2 and bg_lum > 0.8 else element
        text_on_card = NEUTRAL_TEXT
    # For gradient posters the body sits on the lightest stop, so dark text.
    if kind == "gradient-poster":
        text = NEUTRAL_TEXT

    title = typography.get("title") or typography.get("hero-title") or {}
    label = typography.get("label") or typography.get("body") or {}
    title_size = title.get("fontSize", "32px") if isinstance(title, dict) else "32px"
    title_weight = title.get("fontWeight", 700) if isinstance(title, dict) else 700
    label_size = label.get("fontSize", "14px") if isinstance(label, dict) else "14px"

    def radius(key, default):
        v = rounded.get(key)
        return v if isinstance(v, str) else default

    return {
        "bg": bg or NEUTRAL_BG,
        "card": card,
        "element": element,
        "dim": dim,
        "faint": faint,
        "accent": accent,
        "text": text,
        "text_on_card": text_on_card,
        "stops": stops,
        "title_size": title_size,
        "title_weight": title_weight,
        "label_size": label_size,
        "card_radius": radius("card", "12px"),
        "button_radius": radius("button", "8px"),
        "pill_radius": radius("pill", "9999px"),
        "card_padding": spacing.get("card-padding", "24px") if isinstance(spacing, dict) else "24px",
        "gap": spacing.get("grid-gap", spacing.get("section-gap", "16px")) if isinstance(spacing, dict) else "16px",
        "colors": {k: v for k, v in colors.items() if hex_or_none(v)},
    }


def prompt_text(name, slug, token_values):
    colours = ", ".join(token_values) if token_values else "see DESIGN.md"
    return (f"Use my design vault style {slug} ({name}). Colours: {colours}. "
            f"Read styles/{slug}/DESIGN.md and apply it exactly, "
            "keeping all existing features.")


PAGE_TEMPLATE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{name} - Design Vault demo</title>
<style>
  * {{ box-sizing: border-box; }}
  body {{ margin: 0; font-family: system-ui, sans-serif; background: {bg}; color: {text}; font-size: 16px; line-height: 1.5; }}
  a {{ color: {accent}; }}
  .wrap {{ max-width: 960px; margin: 0 auto; padding: 0 24px 48px; }}
  nav {{ display: flex; align-items: center; gap: 16px; padding: 20px 0; flex-wrap: wrap; }}
  nav .logo {{ font-weight: 700; font-size: 18px; color: {text}; text-decoration: none; }}
  nav .spacer {{ flex: 1; }}
  nav a {{ color: {dim}; text-decoration: none; font-size: 14px; }}
  nav a:hover {{ color: {text}; }}
  .hero {{ border-radius: {card_radius}; padding: 48px 32px; margin: 8px 0 32px; {hero_style} }}
  .hero h1 {{ margin: 0 0 12px; font-size: {title_size}; font-weight: {title_weight}; line-height: 1.1; }}
  .hero p {{ margin: 0 0 24px; font-size: 18px; max-width: 560px; {hero_text_color} }}
  .btn-row {{ display: flex; gap: 12px; flex-wrap: wrap; }}
  .btn {{ display: inline-block; padding: 12px 24px; border-radius: {button_radius}; font-size: 15px; font-weight: 600; cursor: pointer; border: none; text-decoration: none; {btn_transition} }}
  .btn-primary {{ background: {accent}; color: #FFFFFF; }}
  .btn-secondary {{ background: transparent; color: {hero_btn_secondary}; border: 2px solid {hero_btn_secondary}; }}
  .btn:active {{ {btn_active} }}
  .btn:hover {{ {btn_hover} }}
  section {{ margin-bottom: 32px; }}
  h2 {{ font-size: 20px; font-weight: 700; margin: 0 0 16px; }}
  .controls {{ display: flex; gap: 24px; align-items: center; flex-wrap: wrap; background: {card}; color: {text_on_card}; border-radius: {card_radius}; padding: {card_padding}; }}
  .controls label {{ font-size: {label_size}; color: {dim}; }}
  input[type="text"] {{ padding: 10px 14px; border-radius: {button_radius}; border: 1px solid {faint}; background: {bg}; color: {text}; font-size: 15px; width: 220px; }}
  .switch {{ position: relative; display: inline-block; width: 52px; height: 28px; vertical-align: middle; }}
  .switch input {{ opacity: 0; width: 0; height: 0; }}
  .track {{ position: absolute; inset: 0; background: {faint}; border-radius: 9999px; transition: background .2s; cursor: pointer; }}
  .track:before {{ content: ""; position: absolute; width: 22px; height: 22px; left: 3px; top: 3px; background: #FFFFFF; border-radius: 50%; transition: transform .25s {elastic}; }}
  .switch input:checked + .track {{ background: {accent}; }}
  .switch input:checked + .track:before {{ transform: translateX(24px); }}
  .pills {{ display: flex; gap: 8px; flex-wrap: wrap; }}
  .pill {{ padding: 6px 14px; border-radius: {pill_radius}; font-size: 13px; font-weight: 600; background: {card}; color: {text_on_card}; border: 1px solid {faint}; }}
  .pill.accent {{ background: {accent}; color: #FFFFFF; border-color: {accent}; }}
  .cards {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: {gap}; }}
  .card {{ background: {card}; color: {text_on_card}; border-radius: {card_radius}; padding: {card_padding}; }}
  .card h3 {{ margin: 0 0 8px; font-size: 17px; }}
  .card p {{ margin: 0 0 16px; font-size: {label_size}; color: {dim}; }}
  .card .btn {{ padding: 8px 16px; font-size: 14px; }}
  .tokens {{ background: {card}; color: {text_on_card}; border-radius: {card_radius}; padding: {card_padding}; font-size: 14px; }}
  .tokens code {{ font-family: ui-monospace, monospace; font-size: 13px; }}
  .tokens li {{ margin-bottom: 4px; }}
  footer {{ border-top: 1px solid {faint}; padding-top: 20px; font-size: 13px; color: {dim}; }}
  footer a {{ color: {dim}; }}
</style>
</head>
<body>
<div class="wrap">
  <nav>
    <a class="logo" href="../index.html">Design Vault</a>
    <span>{name}</span>
    <span class="spacer"></span>
    <a href="../index.html">Gallery</a>
    <a href="../../styles/{slug}/DESIGN.md">DESIGN.md</a>
    <button class="btn btn-primary" id="copyBtn" type="button">Copy prompt for AI</button>
  </nav>

  <header class="hero">
    <h1>{name}</h1>
    <p>{mood}</p>
    <div class="btn-row">
      <button class="btn btn-primary" type="button">Get started</button>
      <button class="btn btn-secondary" type="button">Learn more</button>
    </div>
  </header>

  <section>
    <h2>Controls</h2>
    <div class="controls">
      <span><label class="switch"><input type="checkbox" checked><span class="track"></span></label> Notifications</span>
      <span><label for="demo-input">Your name</label><br>
      <input type="text" id="demo-input" placeholder="Type something"></span>
      <span class="pills">
        <span class="pill accent">{kind}</span>
        <span class="pill">Tier {tier}</span>
        <span class="pill">{mode}</span>
        <span class="pill">{group}</span>
      </span>
    </div>
  </section>

  <section>
    <h2>Cards</h2>
    <div class="cards">
      <div class="card"><h3>First card</h3><p>A short piece of content in this style, using the style's own card, text, and radius tokens.</p><button class="btn btn-primary" type="button">Open</button></div>
      <div class="card"><h3>Second card</h3><p>The same layout in every demo, so styles can be compared side by side.</p><button class="btn btn-secondary" type="button" style="color:{text_on_card};border-color:{faint}">Details</button></div>
      <div class="card"><h3>Third card</h3><p>Buttons, pills, and the toggle above all use this style's accent and radii.</p><button class="btn btn-primary" type="button">Try it</button></div>
    </div>
  </section>

  <section>
    <h2>Tokens used</h2>
    <div class="tokens">
      <ul>
{token_rows}      </ul>
      <p>Tokens come from <code>styles/{slug}/DESIGN.md</code>. Where that file defines no token, a shared neutral fallback is used and is not listed here.</p>
    </div>
  </section>

  <footer>
    <p><a href="../index.html">&larr; Back to the gallery</a></p>
    <p>Source: {source_html}</p>
    <p>Demo generated by <code>scripts/generate_demos.py</code> from the style's own DESIGN.md tokens. Same component set on every demo page.</p>
  </footer>
</div>
<script>
  var promptText = {prompt_json};
  document.getElementById("copyBtn").addEventListener("click", function (e) {{
    navigator.clipboard.writeText(promptText).then(function () {{
      e.target.textContent = "Copied";
      setTimeout(function () {{ e.target.textContent = "Copy prompt for AI"; }}, 1500);
    }});
  }});
</script>
</body>
</html>
"""


def build_page(slug, name, kind, tier, mode, group, mood, fm):
    tok = resolve_tokens(fm)
    source = fm.get("source", "")
    url = first_url(source)
    if url:
        source_html = (f'<a href="{html.escape(url)}">{html.escape(url)}</a>'
                       f' &mdash; {html.escape(source)}')
    else:
        source_html = html.escape(source)

    # Hero: gradient posters use their own gradient; everything else uses
    # the page background. Hero text is white on the gradient, page text
    # otherwise. For light gradient stops the white hero text is a fallback
    # the DESIGN.md itself records as text-on-gradient.
    if kind == "gradient-poster" and len(tok["stops"]) >= 2:
        grad = "linear-gradient(135deg, " + ", ".join(tok["stops"]) + ")"
        hero_style = (f"background: {grad}; color: #FFFFFF; "
                      "text-shadow: 0 1px 12px rgba(0,0,0,.35);")
        hero_text_color = "color: #FFFFFF;"
        hero_btn_secondary = "#FFFFFF"
    else:
        hero_style = f"background: {tok['card']}; color: {tok['text_on_card']};"
        hero_text_color = f"color: {tok['dim']};"
        hero_btn_secondary = tok["text_on_card"]

    # Motion: elastic press (squash, one overshoot) + gentle hover wobble.
    # Other kinds: a plain short transition, no wobble.
    if kind == "motion":
        btn_transition = f"transition: transform .25s {ELASTIC};"
        btn_active = "transform: scale(0.92);"
        btn_hover = "transform: scale(1.04) rotate(-1.5deg);"
        elastic = ELASTIC
    else:
        btn_transition = "transition: transform .15s ease;"
        btn_active = "transform: scale(0.97);"
        btn_hover = "transform: translateY(-1px);"
        elastic = "ease"

    token_rows = "".join(
        f'        <li><code>{html.escape(k)}</code>: <code>{html.escape(v)}</code></li>\n'
        for k, v in tok["colors"].items()
    )
    token_values = list(tok["colors"].values())

    return PAGE_TEMPLATE.format(
        name=html.escape(name),
        slug=html.escape(slug),
        kind=html.escape(kind),
        tier=html.escape(tier),
        mode=html.escape(mode),
        group=html.escape(group),
        mood=html.escape(mood),
        bg=tok["bg"],
        card=tok["card"],
        element=tok["element"],
        dim=tok["dim"],
        faint=tok["faint"],
        accent=tok["accent"],
        text=tok["text"],
        text_on_card=tok["text_on_card"],
        title_size=tok["title_size"],
        title_weight=tok["title_weight"],
        label_size=tok["label_size"],
        card_radius=tok["card_radius"],
        button_radius=tok["button_radius"],
        pill_radius=tok["pill_radius"],
        card_padding=tok["card_padding"],
        gap=tok["gap"],
        hero_style=hero_style,
        hero_text_color=hero_text_color,
        hero_btn_secondary=hero_btn_secondary,
        btn_transition=btn_transition,
        btn_active=btn_active,
        btn_hover=btn_hover,
        elastic=elastic,
        token_rows=token_rows,
        source_html=source_html,
        prompt_json=__import__("json").dumps(
            prompt_text(name, slug, token_values)),
    )


def main():
    rows = list(csv.DictReader((STYLES_DIR / "index.tsv").read_text(encoding="utf-8").splitlines(),
                               delimiter="\t"))
    DEMO_DIR.mkdir(parents=True, exist_ok=True)
    built = []
    for row in rows:
        if row["kind"] == "archive":
            continue
        slug = row["slug"]
        fm = parse_front_matter(STYLES_DIR / slug / "DESIGN.md")
        page = build_page(
            slug=slug,
            name=fm.get("name", slug),
            kind=row["kind"],
            tier=row["tier"],
            mode=row["mode"],
            group=row["group"],
            mood=row["mood"],
            fm=fm,
        )
        (DEMO_DIR / f"{slug}.html").write_text(page, encoding="utf-8")
        built.append(slug)
    print(f"Built {len(built)} demo pages in {DEMO_DIR}:")
    for slug in built:
        print(f"  gallery/demo/{slug}.html")
    return 0


if __name__ == "__main__":
    sys.exit(main())
