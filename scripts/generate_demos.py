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
from string import Template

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


def rel_luminance(hex_color: str) -> float:
    """WCAG relative luminance (linearised sRGB)."""
    def lin(c):
        c = c / 255
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r = lin(int(hex_color[1:3], 16))
    g = lin(int(hex_color[3:5], 16))
    b = lin(int(hex_color[5:7], 16))
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast_ratio(a: str, b: str) -> float:
    la, lb = rel_luminance(a), rel_luminance(b)
    hi, lo = max(la, lb), min(la, lb)
    return (hi + 0.05) / (lo + 0.05)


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

    # Text on the accent colour: whichever of white or near-black contrasts
    # more with the accent (WCAG ratio). A light accent (e.g. Guanmo's
    # #FFFFFF fallback) with white text is unreadable: white primary
    # buttons, white accent pills, and a white toggle knob on a white track.
    # A plain luminance cut-off is not enough: mid pinks such as #F5467D
    # read better with dark text than with white (5.4 vs 3.5).
    if contrast_ratio(accent, "#FFFFFF") >= contrast_ratio(accent, NEUTRAL_TEXT):
        text_on_accent = "#FFFFFF"
    else:
        text_on_accent = NEUTRAL_TEXT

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
        "text_on_accent": text_on_accent,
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
  .btn-primary {{ background: {accent}; color: {text_on_accent}; }}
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
  .switch input:checked + .track:before {{ transform: translateX(24px); background: {text_on_accent}; }}
  .pills {{ display: flex; gap: 8px; flex-wrap: wrap; }}
  .pill {{ padding: 6px 14px; border-radius: {pill_radius}; font-size: 13px; font-weight: 600; background: {card}; color: {text_on_card}; border: 1px solid {faint}; }}
  .pill.accent {{ background: {accent}; color: {text_on_accent}; border-color: {accent}; }}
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

{signature}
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


def _sig_wrap(title, note, inner, tok):
    """One signature section: heading, note, and a card holding the demo.

    Only motions, names, colours, and keyframes from the style's own
    DESIGN.md are used; nothing is invented for a style that has none.
    """
    return Template("""  <section>
    <h2>Signature: $title</h2>
    <p style="color: $dim; font-size: 14px; margin: 0 0 16px;">$note</p>
    <div style="background: $card; color: $tcol; border-radius: $crad; padding: $cpad;">$inner</div>
  </section>
""").substitute(title=title, note=note, inner=inner, dim=tok["dim"],
                card=tok["card"], tcol=tok["text_on_card"],
                crad=tok["card_radius"], cpad=tok["card_padding"])


def _sig_like_button(tok):
    c = tok["colors"]
    red = c.get("like-red", tok["accent"])
    green = c.get("like-green", tok["accent"])
    el = tok["element"]
    inner = Template("""<style>
.sig-thumb { width: 64px; height: 64px; border-radius: 50%; border: none; font-size: 30px; cursor: pointer; margin-right: 12px; animation: sig-bounce 1s ease-in-out 0s infinite; }
.sig-thumb span { display: inline-block; transform-origin: left bottom; animation: sig-swing 1s ease-in-out 0.1s infinite; }
.sig-thumb.sig-liked { outline: 3px solid $el; outline-offset: 3px; }
.sig-cheer { font-size: 20px; font-weight: 700; color: $el; opacity: 0; transition: opacity .2s; }
.sig-cheer.on { opacity: 1; }
@keyframes sig-swing { from, to { transform: rotate(0deg); } 10% { transform: rotate(-12deg); } 40% { transform: rotate(3deg); } 60% { transform: rotate(-6deg); } 80% { transform: rotate(1.5deg); } }
@keyframes sig-bounce { from, to { transform: translateY(0); } 10% { transform: translateY(-6%); } 40% { transform: translateY(6%); } 60% { transform: translateY(-3%); } 80% { transform: translateY(3%); } }
</style>
<div>
  <button class="sig-thumb" type="button" style="background: $red;" aria-label="Like"><span>👍</span></button>
  <button class="sig-thumb" type="button" style="background: $green;" aria-label="Like"><span>👍</span></button>
  <button class="sig-thumb" type="button" style="background: $el;" aria-label="Like"><span>👍</span></button>
  <span class="sig-cheer" id="sig-cheer">いいね!</span>
</div>
<script>
document.querySelectorAll('.sig-thumb').forEach(function (b) {
  b.addEventListener('click', function () {
    b.classList.toggle('sig-liked');
    var any = document.querySelector('.sig-thumb.sig-liked');
    document.getElementById('sig-cheer').classList.toggle('on', !!any);
  });
});
</script>""").substitute(red=red, green=green, el=el)
    return _sig_wrap(
        "the like button",
        "Thumbs-up buttons in coloured circles, wobbling on the swing and bounce keyframes quoted in the post. Click one to like it.",
        inner, tok)


def _sig_press_mechanisms(tok):
    el = tok["element"]
    bg = tok["bg"]
    faint = tok["faint"]
    dim = tok["dim"]
    inner = Template("""<style>
.sig-press { display: flex; gap: 32px; flex-wrap: wrap; align-items: flex-start; }
.sig-press .sig-cell { text-align: center; font-size: 13px; color: $dim; }
.sig-press .sig-cell > div { margin-top: 8px; }
.sig-count-btn { width: 40px; height: 40px; border-radius: 50%; border: none; background: $el; color: $bg; font-size: 20px; font-weight: 700; cursor: pointer; }
.sig-count-btn:active { transform: scale(0.85); }
.sig-count-num { display: inline-block; min-width: 32px; font-size: 20px; font-weight: 700; color: $el; }
.sig-follow { padding: 10px 20px; border-radius: 9999px; border: none; background: $el; color: $bg; font-weight: 700; cursor: pointer; }
.sig-follow:active { transform: scale(0.92); }
.sig-tab { position: relative; display: inline-flex; background: $faint; border-radius: 9999px; padding: 4px; }
.sig-tab button { position: relative; z-index: 1; width: 56px; border: none; background: transparent; padding: 8px 0; border-radius: 9999px; font-weight: 700; color: $el; cursor: pointer; }
.sig-tab-pill { position: absolute; top: 4px; left: 4px; height: calc(100% - 8px); width: 56px; background: $el; border-radius: 9999px; transition: transform .25s cubic-bezier(0.34, 1.56, 0.64, 1); }
</style>
<div class="sig-press">
  <div class="sig-cell">Counter
    <div>
      <button class="sig-count-btn" type="button" data-d="-1">−</button>
      <span class="sig-count-num" id="sig-count">0</span>
      <button class="sig-count-btn" type="button" data-d="1">+</button>
    </div>
  </div>
  <div class="sig-cell">Follow
    <div><button class="sig-follow" type="button" id="sig-follow">+ フォロー</button></div>
  </div>
  <div class="sig-cell">Tab
    <div><span class="sig-tab"><span class="sig-tab-pill" id="sig-tab-pill"></span><button type="button" data-tab="0">A</button><button type="button" data-tab="1">B</button></span></div>
  </div>
</div>
<script>
(function () {
  var n = 0;
  document.querySelectorAll('.sig-count-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      n = Math.max(0, Math.min(2, n + parseInt(b.getAttribute('data-d'), 10)));
      document.getElementById('sig-count').textContent = n;
    });
  });
  var f = document.getElementById('sig-follow');
  f.addEventListener('click', function () {
    var on = f.classList.toggle('on');
    f.textContent = on ? '✓ フォロー中' : '+ フォロー';
  });
  var pill = document.getElementById('sig-tab-pill');
  document.querySelectorAll('[data-tab]').forEach(function (b) {
    b.addEventListener('click', function () {
      pill.style.transform = 'translateX(' + (parseInt(b.getAttribute('data-tab'), 10) * 56) + 'px)';
    });
  });
})();
</script>""").substitute(el=el, bg=bg, faint=faint, dim=dim)
    return _sig_wrap(
        "press, and something happens",
        "Counter, follow button, and tab from the post: one press, one change, squash on press.",
        inner, tok)


def _sig_elastic_ui(tok):
    c = tok["colors"]
    red = c.get("signal-red", tok["accent"])
    yellow = c.get("signal-yellow", tok["accent"])
    green = c.get("signal-green", tok["accent"])
    el = tok["element"]
    faint = tok["faint"]
    dim = tok["dim"]
    inner = Template("""<style>
.sig-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; }
.sig-mini { text-align: center; font-size: 13px; color: $dim; padding: 12px; }
.sig-mini > div { margin-top: 10px; min-height: 64px; display: flex; align-items: center; justify-content: center; gap: 8px; }
.sig-sq { width: 48px; height: 48px; border-radius: 12px; border: none; background: $card; color: $el; font-size: 22px; cursor: pointer; box-shadow: 0 1px 4px rgba(0,0,0,.15); }
.sig-sq:active { transform: scale(1.1, 0.85); }
.sig-well { position: relative; width: 96px; height: 96px; border-radius: 50%; background: $faint; margin: 0 auto; touch-action: none; }
.sig-ball { position: absolute; left: 50%; top: 50%; width: 40px; height: 40px; margin: -20px 0 0 -20px; border-radius: 50%; background: $el; cursor: grab; }
.sig-ball.spring { transition: transform .35s cubic-bezier(0.34, 1.56, 0.64, 1); }
.sig-dot { width: 16px; height: 16px; border-radius: 50%; background: $faint; border: none; cursor: pointer; transition: all .25s cubic-bezier(0.34, 1.56, 0.64, 1); padding: 0; }
.sig-dot.on { width: 32px; height: 32px; background: $el; }
.sig-pill-btn { border: none; background: $el; color: $bg; width: 40px; height: 40px; border-radius: 9999px; font-size: 20px; font-weight: 700; cursor: pointer; }
.sig-pill-btn:active { transform: scale(0.85, 1.1); }
.sig-num { display: inline-block; min-width: 28px; font-size: 20px; font-weight: 700; color: $el; }
.sig-signal { width: 44px; height: 44px; border-radius: 12px; border: none; font-size: 20px; font-weight: 700; color: $el; cursor: pointer; }
.sig-signal:active { transform: scale(0.85); }
.sig-signal.on { outline: 3px solid $el; outline-offset: 2px; }
.sig-slide { position: relative; display: inline-flex; background: $faint; border-radius: 9999px; padding: 4px; }
.sig-slide button { position: relative; z-index: 1; border: none; background: transparent; padding: 8px 14px; border-radius: 9999px; font-weight: 700; color: $el; cursor: pointer; white-space: nowrap; }
.sig-slide .sig-pill { position: absolute; top: 4px; left: 4px; height: calc(100% - 8px); width: 60px; background: $el; border-radius: 9999px; transition: transform .25s cubic-bezier(0.34, 1.56, 0.64, 1), width .25s cubic-bezier(0.34, 1.56, 0.64, 1); }
.sig-slide button.on { color: $bg; }
.sig-radio { display: inline-flex; align-items: center; gap: 6px; border: none; background: transparent; font-size: 14px; color: $el; cursor: pointer; }
.sig-radio .sig-rdot { width: 18px; height: 18px; border-radius: 50%; border: 2px solid $el; display: inline-block; position: relative; }
.sig-radio.on .sig-rdot:after { content: ""; position: absolute; inset: 3px; border-radius: 50%; background: $el; }
</style>
<div class="sig-grid">
  <div class="sig-mini">Download / Upload
    <div><button class="sig-sq" type="button" aria-label="Download">↓</button><button class="sig-sq" type="button" aria-label="Upload">↑</button></div>
  </div>
  <div class="sig-mini">Analog Stick — drag it, it springs back
    <div><div class="sig-well" id="sig-well"><div class="sig-ball spring" id="sig-ball"></div></div></div>
  </div>
  <div class="sig-mini">Indicator A / B / C
    <div>
      <button class="sig-dot on" type="button" data-ind="0" aria-label="A"></button>
      <button class="sig-dot" type="button" data-ind="1" aria-label="B"></button>
      <button class="sig-dot" type="button" data-ind="2" aria-label="C"></button>
    </div>
  </div>
  <div class="sig-mini">Buttons
    <div>
      <button class="sig-pill-btn" type="button" data-d="-1">−</button>
      <span class="sig-num" id="sig-num">1</span>
      <button class="sig-pill-btn" type="button" data-d="1">+</button>
    </div>
  </div>
  <div class="sig-mini">Signal Buttons
    <div>
      <button class="sig-signal" type="button" style="background: $red;">✕</button>
      <button class="sig-signal" type="button" style="background: $yellow;">−</button>
      <button class="sig-signal" type="button" style="background: $green;">▶</button>
    </div>
  </div>
  <div class="sig-mini">Tabs — + adds one
    <div><span class="sig-slide" id="sig-tabs"><span class="sig-pill"></span><button type="button" class="on">Tab 1</button><button type="button">Tab 2</button><button type="button" id="sig-add-tab">+</button></span></div>
  </div>
  <div class="sig-mini">Date Picker
    <div><span class="sig-slide" id="sig-dates"><span class="sig-pill"></span><button type="button">23日</button><button type="button" class="on">24日</button><button type="button">25日</button></span></div>
  </div>
  <div class="sig-mini">Radio Buttons
    <div>
      <button class="sig-radio on" type="button"><span class="sig-rdot"></span>ラベル A</button>
      <button class="sig-radio" type="button"><span class="sig-rdot"></span>ラベル B</button>
    </div>
  </div>
</div>
<script>
(function () {
  function bindSlide(group) {
    var pill = group.querySelector('.sig-pill');
    var btns = group.querySelectorAll('button:not(#sig-add-tab)');
    function move(btn) {
      pill.style.transform = 'translateX(' + btn.offsetLeft + 'px)';
      pill.style.width = btn.offsetWidth + 'px';
      btns.forEach(function (x) { x.classList.remove('on'); });
      btn.classList.add('on');
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { move(b); }); });
    var active = group.querySelector('button.on') || btns[0];
    if (active) { move(active); }
  }
  bindSlide(document.getElementById('sig-tabs'));
  bindSlide(document.getElementById('sig-dates'));
  document.getElementById('sig-add-tab').addEventListener('click', function () {
    var g = document.getElementById('sig-tabs');
    var n = g.querySelectorAll('button').length;
    var b = document.createElement('button');
    b.type = 'button';
    b.textContent = 'Tab ' + n;
    g.insertBefore(b, document.getElementById('sig-add-tab'));
    bindSlide(g);
    b.click();
  });
  document.querySelectorAll('.sig-dot').forEach(function (d) {
    d.addEventListener('click', function () {
      document.querySelectorAll('.sig-dot').forEach(function (x) { x.classList.remove('on'); });
      d.classList.add('on');
    });
  });
  var num = 1;
  document.querySelectorAll('.sig-pill-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      num = Math.max(0, num + parseInt(b.getAttribute('data-d'), 10));
      document.getElementById('sig-num').textContent = num;
    });
  });
  document.querySelectorAll('.sig-signal').forEach(function (b) {
    b.addEventListener('click', function () { b.classList.toggle('on'); });
  });
  document.querySelectorAll('.sig-radio').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('.sig-radio').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
    });
  });
  var well = document.getElementById('sig-well');
  var ball = document.getElementById('sig-ball');
  var dragging = false;
  function moveBall(e) {
    var r = well.getBoundingClientRect();
    var dx = e.clientX - (r.left + r.width / 2);
    var dy = e.clientY - (r.top + r.height / 2);
    var len = Math.sqrt(dx * dx + dy * dy);
    var max = 28;
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    ball.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  }
  well.addEventListener('pointerdown', function (e) { dragging = true; ball.classList.remove('spring'); moveBall(e); });
  window.addEventListener('pointermove', function (e) { if (dragging) { moveBall(e); } });
  window.addEventListener('pointerup', function () {
    if (!dragging) { return; }
    dragging = false;
    ball.classList.add('spring');
    ball.style.transform = 'translate(0,0)';
  });
})();
</script>""").substitute(el=el, faint=faint, dim=dim, bg=tok["bg"], card=tok["card"],
                         red=red, yellow=yellow, green=green)
    return _sig_wrap(
        "the 8 elastic components",
        "Simplified, working versions of the 8 components from the post: download/upload, analog stick, indicator, buttons, signal buttons, tabs, date picker, radios.",
        inner, tok)


def _sig_guanmo_04(tok):
    el = tok["element"]
    faint = tok["faint"]
    dim = tok["dim"]
    inner = Template("""<style>
.sig-mgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; }
.sig-mcell { text-align: center; font-size: 13px; color: $dim; padding: 16px 8px; }
.sig-mcell > div { margin-top: 10px; min-height: 72px; display: flex; align-items: center; justify-content: center; }
.sig-ring { position: relative; width: 64px; height: 64px; border-radius: 50%; background: conic-gradient($el 0%, $faint 0%); cursor: pointer; }
.sig-ring span { position: absolute; inset: 6px; border-radius: 50%; background: $card; display: flex; align-items: center; justify-content: center; font-size: 18px; font-weight: 700; color: $el; }
.sig-plane { font-size: 32px; display: inline-block; cursor: pointer; color: $el; transition: transform .5s ease-in, opacity .5s ease-in; }
.sig-plane.fly { transform: translate(70px, -50px) rotate(20deg); opacity: 0; }
.sig-swipe { position: relative; width: 150px; height: 44px; border-radius: 9999px; background: $faint; overflow: hidden; touch-action: none; }
.sig-swipe .sig-fill { position: absolute; left: 0; top: 0; bottom: 0; width: 44px; background: $el; border-radius: 9999px; }
.sig-swipe .sig-thumb { position: absolute; left: 0; top: 0; width: 44px; height: 44px; border-radius: 50%; background: $el; color: $bg; display: flex; align-items: center; justify-content: center; font-size: 18px; cursor: grab; }
.sig-swipe .sig-label { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 13px; color: $el; pointer-events: none; }
.sig-book { width: 26px; height: 36px; background: transparent; border: 2px solid $el; border-top: none; clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%); cursor: pointer; margin: 0 auto; }
.sig-book.on { background: $el; }
.sig-check { text-align: left; display: inline-block; }
.sig-check button { display: block; border: none; background: transparent; color: $el; font-size: 15px; cursor: pointer; padding: 2px 0; }
.sig-check button .sig-tick { display: inline-block; width: 18px; color: $el; opacity: 0; transform: scale(0.5); transition: all .2s cubic-bezier(0.34, 1.56, 0.64, 1); }
.sig-check button.on .sig-tick { opacity: 1; transform: scale(1); }
.sig-string { width: 150px; height: 44px; position: relative; cursor: grab; touch-action: none; }
.sig-string .sig-line { position: absolute; left: 0; right: 0; top: 21px; height: 2px; background: $el; }
.sig-string .sig-knob { position: absolute; left: 50%; top: 50%; width: 16px; height: 16px; margin: -8px 0 0 -8px; border-radius: 50%; background: $el; }
.sig-string .sig-knob.spring { transition: transform .4s cubic-bezier(0.34, 1.56, 0.64, 1); }
</style>
<div class="sig-mgrid">
  <div class="sig-mcell">Download Ring — click to download
    <div><div class="sig-ring" id="sig-ring" title="Download"><span id="sig-ring-label">↓</span></div></div>
  </div>
  <div class="sig-mcell">Paper Plane — click to send
    <div><span class="sig-plane" id="sig-plane" title="Send">✈</span></div>
  </div>
  <div class="sig-mcell">Swipe Confirm — drag to confirm
    <div><div class="sig-swipe" id="sig-swipe"><div class="sig-fill" id="sig-swipe-fill"></div><span class="sig-label" id="sig-swipe-label">Swipe to confirm</span><div class="sig-thumb" id="sig-swipe-thumb">→</div></div></div>
  </div>
  <div class="sig-mcell">Bookmark — click to save
    <div><div class="sig-book" id="sig-book" title="Bookmark"></div></div>
  </div>
  <div class="sig-mcell">Checklist — click to check
    <div><span class="sig-check">
      <button type="button"><span class="sig-tick">✓</span> Pack the bag</button>
      <button type="button"><span class="sig-tick">✓</span> Book the ticket</button>
      <button type="button"><span class="sig-tick">✓</span> Set the alarm</button>
    </span></div>
  </div>
  <div class="sig-mcell">Elastic String — pull it down
    <div><div class="sig-string" id="sig-string"><div class="sig-line"></div><div class="sig-knob spring" id="sig-string-knob"></div></div></div>
  </div>
</div>
<script>
(function () {
  var ring = document.getElementById('sig-ring');
  var label = document.getElementById('sig-ring-label');
  ring.addEventListener('click', function () {
    if (ring.dataset.busy) { return; }
    ring.dataset.busy = '1';
    var p = 0;
    label.textContent = '0%';
    var t = setInterval(function () {
      p += 4;
      if (p >= 100) { p = 100; clearInterval(t); label.textContent = '✓'; delete ring.dataset.busy; }
      else { label.textContent = p + '%'; }
      ring.style.background = 'conic-gradient($el ' + p + '%, $faint ' + p + '%)';
    }, 40);
  });
  var plane = document.getElementById('sig-plane');
  plane.addEventListener('click', function () {
    plane.classList.add('fly');
    setTimeout(function () { plane.classList.remove('fly'); }, 900);
  });
  var swipe = document.getElementById('sig-swipe');
  var thumb = document.getElementById('sig-swipe-thumb');
  var fill = document.getElementById('sig-swipe-fill');
  var slabel = document.getElementById('sig-swipe-label');
  var swiping = false;
  function swipeMove(e) {
    var r = swipe.getBoundingClientRect();
    var x = Math.max(0, Math.min(r.width - 44, e.clientX - r.left - 22));
    thumb.style.left = x + 'px';
    fill.style.width = (x + 44) + 'px';
    if (x >= r.width - 44) { slabel.textContent = '✓ Confirmed'; thumb.textContent = '✓'; }
  }
  thumb.addEventListener('pointerdown', function (e) { swiping = true; thumb.setPointerCapture(e.pointerId); });
  thumb.addEventListener('pointermove', function (e) { if (swiping) { swipeMove(e); } });
  thumb.addEventListener('pointerup', function () {
    swiping = false;
    if (slabel.textContent.indexOf('Confirmed') === -1) { thumb.style.left = '0px'; fill.style.width = '44px'; }
  });
  document.getElementById('sig-book').addEventListener('click', function () { this.classList.toggle('on'); });
  document.querySelectorAll('.sig-check button').forEach(function (b) {
    b.addEventListener('click', function () { b.classList.toggle('on'); });
  });
  var str = document.getElementById('sig-string');
  var knob = document.getElementById('sig-string-knob');
  var pulling = false;
  str.addEventListener('pointerdown', function (e) { pulling = true; knob.classList.remove('spring'); });
  window.addEventListener('pointermove', function (e) {
    if (!pulling) { return; }
    var r = str.getBoundingClientRect();
    var dy = Math.max(0, Math.min(30, e.clientY - (r.top + r.height / 2)));
    knob.style.transform = 'translateY(' + dy + 'px)';
  });
  window.addEventListener('pointerup', function () {
    if (!pulling) { return; }
    pulling = false;
    knob.classList.add('spring');
    knob.style.transform = 'translateY(0)';
  });
})();
</script>""").substitute(el=el, faint=faint, dim=dim, card=tok["card"], bg=tok["bg"])
    return _sig_wrap(
        "six micro-interactions from episode 04",
        "Download Ring, Paper Plane, Swipe Confirm, Bookmark, Checklist, and Elastic String — each one a physical metaphor, monochrome, elastic easing.",
        inner, tok)


def _sig_guanmo_05(tok):
    el = tok["element"]
    faint = tok["faint"]
    dim = tok["dim"]
    card = tok["card"]
    inner = Template("""<style>
.sig-mgrid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 12px; }
.sig-mcell { text-align: center; font-size: 13px; color: $dim; padding: 16px 8px; }
.sig-mcell > div { margin-top: 10px; min-height: 72px; display: flex; align-items: center; justify-content: center; }
.sig-lamp { cursor: pointer; }
.sig-lamp .sig-bulb { width: 44px; height: 44px; border-radius: 50%; background: $faint; margin: 0 auto; transition: all .4s; }
.sig-lamp .sig-cord { width: 2px; height: 26px; background: $el; margin: 0 auto; }
.sig-lamp.on .sig-bulb { background: $el; box-shadow: 0 0 24px 8px rgba(255,255,255,.45); }
.sig-mag { padding: 12px 22px; border-radius: 9999px; border: 2px solid $el; background: transparent; color: $el; font-weight: 700; cursor: pointer; transition: transform .15s ease-out; }
.sig-eclipse { position: relative; width: 64px; height: 64px; }
.sig-eclipse .sig-moon { position: absolute; inset: 0; border-radius: 50%; background: $el; }
.sig-eclipse .sig-shadow { position: absolute; inset: 0; border-radius: 50%; background: $card; animation: sig-eclipse 4s ease-in-out infinite; }
@keyframes sig-eclipse { 0%, 100% { transform: translateX(-70px); } 50% { transform: translateX(0); } }
.sig-orbit { position: relative; width: 72px; height: 72px; margin: 0 auto; }
.sig-orbit .sig-centre { position: absolute; left: 50%; top: 50%; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%; background: $faint; }
.sig-orbit .sig-ring { position: absolute; inset: 0; animation: sig-spin 3s linear infinite; }
.sig-orbit .sig-ring i { position: absolute; left: 50%; top: 0; width: 12px; height: 12px; margin-left: -6px; border-radius: 50%; }
@keyframes sig-spin { to { transform: rotate(360deg); } }
.sig-orb { width: 48px; height: 48px; border-radius: 50%; background: $el; animation: sig-breathe 3s ease-in-out infinite; }
@keyframes sig-breathe { 0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255,255,255,.25); } 50% { transform: scale(1.15); box-shadow: 0 0 28px 10px rgba(255,255,255,.3); } }
.sig-hold { position: relative; width: 150px; height: 44px; border-radius: 9999px; border: 2px solid $el; background: transparent; color: $el; font-weight: 700; cursor: pointer; overflow: hidden; touch-action: none; }
.sig-hold .sig-fill { position: absolute; left: 0; top: 0; bottom: 0; width: 0%; background: $el; opacity: .25; }
.sig-hold span { position: relative; }
</style>
<div class="sig-mgrid">
  <div class="sig-mcell">Pull Cord Lamp — pull the cord
    <div><div class="sig-lamp" id="sig-lamp"><div class="sig-bulb"></div><div class="sig-cord"></div><div style="font-size:12px;">pull</div></div></div>
  </div>
  <div class="sig-mcell">Magnetic Button — move your cursor near
    <div><button class="sig-mag" type="button" id="sig-mag">Follow me</button></div>
  </div>
  <div class="sig-mcell">Eclipse — the moon, covered and uncovered
    <div><div class="sig-eclipse"><div class="sig-moon"></div><div class="sig-shadow"></div></div></div>
  </div>
  <div class="sig-mcell">Hue Orbit — the one colour exception
    <div><div class="sig-orbit"><div class="sig-centre"></div><div class="sig-ring"><i style="background: red;"></i></div><div class="sig-ring" style="animation-duration: 4.5s;"><i style="background: gold;"></i></div><div class="sig-ring" style="animation-duration: 6s;"><i style="background: dodgerblue;"></i></div></div></div>
  </div>
  <div class="sig-mcell">Breath Orb — glowing as it breathes
    <div><div class="sig-orb"></div></div>
  </div>
  <div class="sig-mcell">Hold to Confirm — hold to delete
    <div><button class="sig-hold" type="button" id="sig-hold"><div class="sig-fill" id="sig-hold-fill"></div><span id="sig-hold-label">Hold to delete</span></button></div>
  </div>
</div>
<script>
(function () {
  document.getElementById('sig-lamp').addEventListener('click', function () { this.classList.toggle('on'); });
  var mag = document.getElementById('sig-mag');
  var cell = mag.parentElement;
  cell.addEventListener('mousemove', function (e) {
    var r = mag.getBoundingClientRect();
    var dx = (e.clientX - (r.left + r.width / 2)) * 0.3;
    var dy = (e.clientY - (r.top + r.height / 2)) * 0.3;
    mag.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  });
  cell.addEventListener('mouseleave', function () { mag.style.transform = 'translate(0,0)'; });
  var hold = document.getElementById('sig-hold');
  var fill = document.getElementById('sig-hold-fill');
  var hlabel = document.getElementById('sig-hold-label');
  var p = 0, timer = null, done = false;
  hold.addEventListener('pointerdown', function () {
    if (done) { return; }
    timer = setInterval(function () {
      p += 2;
      fill.style.width = p + '%';
      if (p >= 100) { clearInterval(timer); done = true; hlabel.textContent = '✓ Deleted'; }
    }, 20);
  });
  ['pointerup', 'pointerleave'].forEach(function (ev) {
    hold.addEventListener(ev, function () {
      if (done) { return; }
      clearInterval(timer);
      p = 0;
      fill.style.width = '0%';
    });
  });
})();
</script>""").substitute(el=el, faint=faint, dim=dim, card=card)
    return _sig_wrap(
        "six micro-interactions from episode 05",
        "Pull Cord Lamp, Magnetic Button, Eclipse, Hue Orbit, Breath Orb, and Hold to Confirm — gravity and light, small deformation, quiet surprise.",
        inner, tok)


def _sig_character_animations(tok):
    el = tok["element"]
    dim = tok["dim"]
    inner = Template("""<style>
.sig-stage { display: flex; gap: 16px; flex-wrap: wrap; justify-content: center; }
.sig-creature { width: 120px; text-align: center; font-size: 13px; color: $dim; padding: 12px 4px; }
.sig-creature .sig-emoji { font-size: 44px; display: inline-block; line-height: 1.2; }
.sig-fish { transform-origin: bottom; animation: sig-flop 0.6s ease-in-out 0s infinite; }
@keyframes sig-flop { from, to { transform: translateY(0) rotate(0deg); } 40% { transform: translateY(-25px) rotate(0deg) scale(0.98, 1.00); } 60% { transform: translateY(0) rotate(0deg) scale(1.1, 0.95); } 80% { transform: translateY(-15px) rotate(-40deg) scale(0.98, 1.00); } }
.sig-dance { transform-origin: bottom center; animation: sig-rotate 1.3s ease-in-out 0.1s infinite; }
.sig-dance span { display: inline-block; animation: sig-jump 0.7s ease-in-out 0s infinite; }
@keyframes sig-jump { 0%, 20% { translate: 0 0; } 50% { translate: 0 -30%; } 80%, 100% { translate: 0 0; } 0% { scale: 1 1; } 20% { scale: 1.08 0.9; } 50% { scale: 1 1.1; } 80% { scale: 1.08 0.9; } 100% { scale: 1 1; } }
@keyframes sig-rotate { from, to { rotate: 10deg; } 45%, 55% { rotate: -100deg; } }
.sig-gag { display: inline-block; width: 72px; height: 28px; border-radius: 8px; background: $el; transform-origin: left bottom; animation: sig-gag-in 2.4s cubic-bezier(0, 0.7, 0.6, 1) infinite; }
/* Ported from the author's own code: yui540/css-animations,
   2026-04-17/tips-4.html (急ブレーキ / sudden brake, MIT) — the same
   gag as the Cycling post: a dark rounded block slides in from the
   right and screeches to a stop. The translate keyframe (200% 0 to
   0 0), the 0.8s cubic-bezier(0, 0.7, 0.6, 1) slide, and the
   settle-with-wobble structure are the author's, verbatim, looped
   over 2.4s. One difference is kept from the November post itself:
   its video frames read a full tip-over (-140deg to -10deg), while
   the April original tilts only -14deg to -18deg and settles at
   0deg, so the rotation stops below are the post's own. */
@keyframes sig-gag-in { 0% { translate: 200% 0; rotate: 0deg; } 42% { translate: 0 0; rotate: -140deg; } 58% { translate: 0 0; rotate: -12deg; } 66% { translate: 0 0; rotate: -11deg; } 71%, 100% { translate: 0 0; rotate: -10deg; } }
.sig-jelly { animation: sig-float 2s ease-in-out infinite; }
@keyframes sig-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
</style>
<div class="sig-stage">
  <div class="sig-creature"><span class="sig-emoji sig-fish">🐟</span><br>Fish flopping — 0.6s flop</div>
  <div class="sig-creature"><span class="sig-emoji sig-dance"><span>🦐</span></span><br>Shrimp dance — jump + rotate</div>
  <div class="sig-creature"><span class="sig-emoji sig-dance"><span>🎧</span></span><br>Shrimp rhythm — same dance, headphones</div>
  <div class="sig-creature"><span class="sig-gag"></span><br>Cycling gag — slides in, tips over, キキーッ</div>
  <div class="sig-creature"><span class="sig-emoji sig-jelly">🪼</span><br>Jellyfish floating</div>
</div>
<p style="font-size: 13px; color: $dim; margin: 16px 0 0;">One dance recipe, any character: the fish flops on the 0.6s flopping keyframes, the shrimp and the headphones share the 0.7s jump and 1.3s rotate. Loops stay under 1.5s.</p>""").substitute(el=el, dim=dim)
    return _sig_wrap(
        "the creatures, dancing",
        "Fish, shrimp, headphones, a sliding block, and a jellyfish — each on the keyframes quoted in the post. The jellyfish is listed only as described in the collection; no detail is invented for it.",
        inner, tok)


def _sig_keyframes(tok):
    el = tok["element"]
    dim = tok["dim"]
    inner = Template("""<style>
.sig-kf { margin-bottom: 16px; }
.sig-kf .sig-kf-label { font-size: 13px; color: $dim; margin-bottom: 6px; }
.sig-kf .sig-track { position: relative; height: 28px; border-radius: 9999px; background: $faint; overflow: hidden; }
.sig-kf .sig-ball { position: absolute; left: 0; top: 4px; width: 20px; height: 20px; border-radius: 50%; background: $el; }
.sig-kf1 .sig-ball { animation: sig-kf1 2.4s ease-in-out infinite; }
@keyframes sig-kf1 { 0% { left: 0; } 30% { left: 60%; } 70% { left: 60%; } 100% { left: calc(100% - 20px); } }
.sig-kf2 .sig-ball { animation: sig-kf2 2.4s ease-in-out infinite; }
@keyframes sig-kf2 { 0% { left: 0; } 60% { left: 85%; } 100% { left: calc(100% - 20px); } }
.sig-kf3 .sig-ball { animation: sig-kf3 2.4s ease-in-out infinite; }
@keyframes sig-kf3 { 0% { left: 0; } 50% { left: 40%; } 75% { left: 75%; } 100% { left: calc(100% - 20px); } }
.sig-kf4 .sig-ball { animation: sig-kf4 2.4s ease-in-out infinite; }
@keyframes sig-kf4 { 0% { left: 0; } 50% { left: 45%; } 75% { left: 70%; } 100% { left: calc(100% - 20px); } }
</style>
<div class="sig-kf sig-kf1"><div class="sig-kf-label">01 · from, 30%, 70%, to — quick move, long hold, quick settle</div><div class="sig-track"><div class="sig-ball"></div></div></div>
<div class="sig-kf sig-kf2"><div class="sig-kf-label">02 · from, 60%, to — most of the change early, then a slow finish</div><div class="sig-track"><div class="sig-ball"></div></div></div>
<div class="sig-kf sig-kf3"><div class="sig-kf-label">03 · from, to, 50%, 75% — endpoints first, two late stops</div><div class="sig-track"><div class="sig-ball"></div></div></div>
<div class="sig-kf sig-kf4"><div class="sig-kf-label">04 · from, 50%, 75%, to — stepped, deliberate feel</div><div class="sig-track"><div class="sig-ball"></div></div></div>""").substitute(el=el, dim=dim, faint=tok["faint"])
    return _sig_wrap(
        "four keyframe layouts, felt",
        "The same ball, the same distance, four stop layouts from the post. Where the stops sit changes how the animation feels.",
        inner, tok)


def _sig_ultra(tok):
    el = tok["element"]
    faint = tok["faint"]
    dim = tok["dim"]
    card = tok["card"]
    inner = Template("""<style>
.sig-editor { display: flex; border: 1px solid $faint; border-radius: 12px; overflow: hidden; }
.sig-code { flex: 1; background: $card; color: $el; font-family: ui-monospace, monospace; font-size: 13px; padding: 16px; margin: 0; white-space: pre-wrap; }
.sig-stage { flex: 1; background: #FFFFFF; display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 180px; }
.sig-logo { font-size: 56px; font-weight: 900; color: $el; line-height: 1; animation: sig-squash 1.2s ease-in-out infinite; }
.sig-logo-sub { font-size: 14px; color: $dim; margin-top: 6px; }
@keyframes sig-squash { 0%, 100% { transform: scale(1, 1); } 30% { transform: scale(1.15, 0.85); } 55% { transform: scale(0.95, 1.1); } 75% { transform: scale(1.05, 0.95); } }
.sig-timeline { position: relative; height: 32px; background: $card; border: 1px solid $faint; border-top: none; border-radius: 0 0 12px 12px; overflow: hidden; }
.sig-timeline .sig-playhead { position: absolute; top: 0; bottom: 0; width: 2px; background: $el; animation: sig-play 2.4s linear infinite; }
@keyframes sig-play { from { left: 0; } to { left: 100%; } }
.sig-timeline .sig-mark { position: absolute; top: 4px; font-size: 11px; color: $dim; }
</style>
<div class="sig-editor">
  <pre class="sig-code">.logo {
  animation: bounce
    1.2s ease-in-out infinite;
}
@keyframes bounce {
  30% { transform: scale(1.15, 0.85); }
  55% { transform: scale(0.95, 1.1); }
}</pre>
  <div class="sig-stage"><div class="sig-logo">m</div><div class="sig-logo-sub">comimi</div></div>
</div>
<div class="sig-timeline"><span class="sig-mark" style="left: 8px;">0%</span><span class="sig-mark" style="left: 50%;">50%</span><span class="sig-mark" style="right: 8px;">100%</span><div class="sig-playhead"></div></div>
<p style="font-size: 13px; color: $dim; margin: 12px 0 0;">The tool's layout: code on the left, one bare white preview stage in the centre, a timeline at the bottom. The bunny logo squashes, springs up, and settles with one small overshoot.</p>""").substitute(el=el, faint=faint, dim=dim, card=card)
    return _sig_wrap(
        "the Ultra CSS Animation editor, in miniature",
        "Code pane left, live preview centre with the bouncing comimi logo, timeline at the bottom — the layout of the author's tool.",
        inner, tok)


def _sig_ui_transitions(tok):
    blue = tok["colors"].get("accent-blue", tok["accent"])
    el = tok["element"]
    dim = tok["dim"]
    inner = Template("""<style>
.sig-morph { width: 64px; height: 64px; border-radius: 50%; border: none; background: $blue; color: #FFFFFF; font-size: 26px; font-weight: 700; cursor: pointer; transition: transform .3s ease; }
.sig-morph:active { transform: scale(0.9); }
</style>
<div style="text-align: center;">
  <button class="sig-morph" type="button" id="sig-morph" aria-label="Menu button">•</button>
  <p style="font-size: 13px; color: $dim;">Menu button: one dot becomes an X, then three dots. Click to morph — the shape changes, it never swaps.</p>
</div>
<script>
(function () {
  var states = ['•', '✕', '•••'];
  var i = 0;
  document.getElementById('sig-morph').addEventListener('click', function () {
    i = (i + 1) % states.length;
    this.textContent = states[i];
  });
})();
</script>""").substitute(blue=blue, dim=dim)
    return _sig_wrap(
        "one icon morphing into another",
        "Morph, do not swap: the old state and the new state are the same shape, mid-change.",
        inner, tok)


def _sig_expressive_ui(tok):
    # Ported from the author's own code: yui540/css-animations,
    # 2026-06-07/tips-2.html (いいねアニメーション2, MIT). Same motion
    # as the Like icon in the 2026-11-16 post: a heart outline fills
    # pink and small pink hearts float up around it. Keyframes
    # (popup, scale, fly, move), the five deco delays/paths, and the
    # heart SVG paths are the author's, verbatim, renamed with a
    # sig-exp- prefix and scoped to this demo. Two adaptations: the
    # original auto-plays, this one runs on click; the June original's
    # pink is #FE587A while the November post's frames sampled
    # #F5467D, and the port keeps the author's #FE587A.
    dim = tok["dim"]
    heart_fill = "M16.2857 3.2998C14.5714 3.2998 13.0476 4.05958 12 5.29422C10.9524 4.05958 9.33333 3.2998 7.61905 3.2998C4.57143 3.2998 2 5.86405 2 8.90316C2 9.0931 2 9.28304 2 9.47299C2.38095 14.1266 7.33333 18.0205 10.2857 19.8249C10.7619 20.1099 11.3333 20.2998 12 20.2998C12.5714 20.2998 13.1429 20.1099 13.7143 19.8249C16.6667 17.9255 21.619 14.1266 22 9.47299C22 9.28304 22 9.0931 22 8.90316C22 5.86405 19.4286 3.2998 16.2857 3.2998Z"
    heart_stroke = "M16.3 4.6001C14.6 4.6001 13.1 5.28796 12 6.56541C10.9 5.28796 9.4 4.6001 7.7 4.6001C4.6 4.6001 2 7.15501 2 10.2013C2 10.3978 2 10.5943 2 10.7909C2.4 15.4094 7.4 19.2417 10.3 21.1088C10.8 21.4036 11.4 21.6001 12 21.6001C12.6 21.6001 13.2 21.4036 13.7 21.1088C16.6 19.2417 21.6 15.4094 22 10.8891C22 10.6926 22 10.4961 22 10.2995C22 7.15501 19.4 4.6001 16.3 4.6001ZM20 10.5943C19.7 14.525 14.7 18.0625 12.6 19.34C12.2 19.5365 11.8 19.5365 11.4 19.34C9.3 17.9643 4.4 14.4267 4 10.4961C4 10.4961 4 10.2995 4 10.2013C4 8.23593 5.7 6.56541 7.7 6.56541C9.2 6.56541 10.5 7.44981 11.1 8.72726C11.2 9.12033 11.6 9.31686 12 9.31686C12.4 9.31686 12.8 9.12033 12.9 8.72726C13.5 7.44981 14.8 6.56541 16.3 6.56541C18.3 6.56541 20 8.23593 20 10.2013C20 10.2995 20 10.4961 20 10.5943Z"
    decos = [
        ("0.9s", "-100%", "60%", "-10deg"),
        ("0.4s", "-150%", "60%", "-20deg"),
        ("0.75s", "80%", "60%", "10deg"),
        ("0.5s", "120%", "60%", "20deg"),
        ("1.1s", "-10%", "20%", "-4deg"),
    ]
    deco_html = "".join(
        f'<span class="sig-exp-deco" style="--d:{d}; --x:{x}; --y:{y}; --r:{r};"><svg viewBox="0 0 24 25"><path d="{heart_fill}" fill="#FE587A"/></svg></span>'
        for d, x, y, r in decos
    )
    inner = Template("""<style>
.sig-exp { position: relative; width: 96px; height: 96px; margin: 0 auto; cursor: pointer; }
.sig-exp > svg { position: absolute; inset: 0; width: 100%; height: 100%; }
.sig-exp-fill { opacity: 0; transform-box: fill-box; transform-origin: center; }
.sig-exp-pulse { opacity: 0; transform-box: fill-box; transform-origin: center; overflow: visible; }
.sig-exp-deco { position: absolute; top: 15%; left: 15%; width: 70%; height: 70%; opacity: 0; }
.sig-exp-deco svg { display: block; width: 100%; }
.sig-exp.liked .sig-exp-fill { opacity: 1; animation: sig-exp-popup 0.7s ease-in-out 0.15s both; }
.sig-exp.liked .sig-exp-pulse { animation: sig-exp-scale 1s cubic-bezier(0.71, 0, 0.23, 0.99) 0.2s both; }
.sig-exp.liked .sig-exp-deco { animation: sig-exp-fly 0.8s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d) both; }
.sig-exp.liked .sig-exp-deco svg { animation: sig-exp-move 0.8s cubic-bezier(0, 0.31, 0.18, 0.99) var(--d) both; }
@keyframes sig-exp-popup { 0% { transform: scale(0); } 40% { transform: scale(1.6); } 60% { transform: scale(1.04); } 80% { transform: scale(1.1); } 100% { transform: scale(1.04); } }
@keyframes sig-exp-scale { from, to { opacity: 0; } 50% { opacity: 1; } from { transform: translateY(4%) scale(1); } to { transform: translateY(4%) scale(1.8); } }
@keyframes sig-exp-fly { from, to { opacity: 0; } 30%, 70% { opacity: 0.2; } from { transform: translateY(0); } to { transform: translateY(-200%); } }
@keyframes sig-exp-move { to { transform: translate(var(--x), var(--y)) rotate(var(--r)); } }
</style>
<div style="text-align: center;">
  <div class="sig-exp" id="sig-exp" role="button" aria-label="Like">
    <svg viewBox="0 0 24 25"><path d="$stroke" fill="#aaa"/></svg>
    <svg class="sig-exp-pulse" viewBox="0 0 24 25"><path d="$fill" fill="none" stroke="#FE587A" stroke-width="0.1px"/></svg>
    $decos
    <svg class="sig-exp-fill" viewBox="0 0 24 25"><path d="$fill" fill="#FE587A"/></svg>
  </div>
  <p style="font-size: 13px; color: $dim;">Like: the heart fills pink and small hearts float up. Click it. Code: the author's いいねアニメーション2 (2026-06-07).</p>
</div>
<script>
document.getElementById('sig-exp').addEventListener('click', function () {
  var el = this;
  el.classList.remove('liked');
  void el.offsetWidth;
  el.classList.add('liked');
});
</script>""").substitute(stroke=heart_stroke, fill=heart_fill, decos=deco_html, dim=dim)
    return _sig_wrap(
        "feelings as motion",
        "Love is a heart filling and small hearts floating up — one motion per feeling, pink for love only.",
        inner, tok)


def _sig_moving_ui(tok):
    el = tok["element"]
    faint = tok["faint"]
    dim = tok["dim"]
    inner = Template("""<style>
.sig-panel { max-width: 420px; margin: 0 auto; text-align: left; }
.sig-panel .sig-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 4px; border-bottom: 1px solid $faint; animation: sig-row-in .4s ease-out both; }
.sig-panel .sig-row:nth-child(2) { animation-delay: .1s; }
.sig-panel .sig-row:nth-child(3) { animation-delay: .2s; }
.sig-panel .sig-row:nth-child(4) { animation-delay: .3s; }
@keyframes sig-row-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
.sig-panel .sig-title { font-weight: 700; color: $el; padding: 4px 4px 12px; animation: sig-row-in .4s ease-out both; }
.sig-panel .sig-bunny { font-size: 13px; color: $dim; padding: 0 4px 8px; animation: sig-load 2.4s ease-out both; }
@keyframes sig-load { 0%, 60% { opacity: 1; } 100% { opacity: 0; } }
.sig-panel select { border: 1px solid $faint; border-radius: 8px; padding: 6px 8px; background: transparent; color: $el; font: inherit; }
.sig-panel input[type="range"] { width: 140px; accent-color: $el; }
.sig-panel .sig-action { display: block; margin: 16px auto 0; padding: 12px 28px; border-radius: 9999px; border: none; background: $el; color: $bg; font-weight: 700; cursor: pointer; }
.sig-panel .sig-action:active { transform: scale(0.95); }
</style>
<div class="sig-panel">
  <div class="sig-bunny">🐰 読み込み中…</div>
  <div class="sig-title">モノクロ世界にようこそ</div>
  <div class="sig-row"><span>言語</span><select><option>日本語</option><option>English</option></select></div>
  <div class="sig-row"><span>表示あり</span><span>ON</span></div>
  <div class="sig-row"><span>自動再生の秒数</span><span><input type="range" min="1" max="30" value="10"> 10秒</span></div>
  <button class="sig-action" type="button">自動再生を開始</button>
</div>""").substitute(el=el, faint=faint, dim=dim, bg=tok["bg"])
    return _sig_wrap(
        "a settings panel that moves just the right amount",
        "Rows slide in one by one, the bunny handles loading, and exactly one black pill sits at the bottom.",
        inner, tok)


def _sig_character_ui(tok):
    brown = tok["colors"].get("character-brown", tok["accent"])
    el = tok["element"]
    faint = tok["faint"]
    dim = tok["dim"]
    inner = Template("""<style>
.sig-progress { position: relative; height: 12px; border-radius: 9999px; background: $faint; margin: 40px 8px 8px; }
.sig-progress .sig-fill { position: absolute; left: 0; top: 0; bottom: 0; width: 0%; border-radius: 9999px; background: $brown; transition: width .35s cubic-bezier(0.34, 1.56, 0.64, 1); }
.sig-progress .sig-cat { position: absolute; left: 0%; top: 50%; transform: translate(-50%, -50%); font-size: 34px; line-height: 1; transition: left .35s cubic-bezier(0.34, 1.56, 0.64, 1); }
.sig-bubble { text-align: center; font-size: 14px; color: $el; margin: 8px 0 16px; }
.sig-stamp-btn { display: block; margin: 0 auto; padding: 10px 20px; border-radius: 9999px; border: none; background: $el; color: $bg; font-weight: 700; cursor: pointer; }
.sig-stamp-btn:active { transform: scale(0.92); }
.sig-stamp { text-align: center; font-size: 44px; margin-top: 12px; opacity: 0; }
.sig-stamp.show { opacity: 1; animation: sig-stamp-in .3s cubic-bezier(0.34, 1.56, 0.64, 1); }
@keyframes sig-stamp-in { from { transform: scale(1.6); opacity: 0; } to { transform: scale(1); opacity: 1; } }
.sig-stamp-word { text-align: center; font-size: 13px; color: $dim; }
</style>
<div>
  <div class="sig-progress"><div class="sig-fill" id="sig-prog-fill"></div><span class="sig-cat" id="sig-prog-cat">🐱</span></div>
  <div class="sig-bubble" id="sig-prog-bubble">読み込み中…</div>
  <div style="text-align: center;"><button class="sig-stamp-btn" type="button" id="sig-prog-next">進む</button></div>
  <div style="text-align: center; margin-top: 20px;"><button class="sig-stamp-btn" type="button" id="sig-stamp-btn">スタンプ</button></div>
  <div class="sig-stamp" id="sig-stamp">🐱</div>
  <div class="sig-stamp-word" id="sig-stamp-word"></div>
</div>
<script>
(function () {
  var p = 0;
  var fill = document.getElementById('sig-prog-fill');
  var cat = document.getElementById('sig-prog-cat');
  var bubble = document.getElementById('sig-prog-bubble');
  document.getElementById('sig-prog-next').addEventListener('click', function () {
    p = Math.min(100, p + 25);
    fill.style.width = p + '%';
    cat.style.left = p + '%';
    bubble.textContent = p >= 100 ? 'できた！' : '読み込み中… ' + p + '%';
  });
  document.getElementById('sig-stamp-btn').addEventListener('click', function () {
    var s = document.getElementById('sig-stamp');
    s.classList.remove('show');
    void s.offsetWidth;
    s.classList.add('show');
    document.getElementById('sig-stamp-word').textContent = 'だら〜ん';
  });
})();
</script>""").substitute(brown=brown, el=el, faint=faint, dim=dim, bg=tok["bg"])
    return _sig_wrap(
        "the character is the control",
        "The cat is the progress knob: it slides along the track and says how far it got. The stamp lands with a squash.",
        inner, tok)


SIGNATURES = {
    "yu1dot-like-button": _sig_like_button,
    "yu1dot-press-mechanisms": _sig_press_mechanisms,
    "yu1dot-elastic-ui": _sig_elastic_ui,
    "guanmo-ui-moments-04": _sig_guanmo_04,
    "guanmo-ui-moments-05": _sig_guanmo_05,
    "yu1dot-character-animations": _sig_character_animations,
    "yu1dot-keyframes": _sig_keyframes,
    "yu1dot-ultra-css-animation": _sig_ultra,
    "yu1dot-ui-transitions": _sig_ui_transitions,
    "yu1dot-expressive-ui": _sig_expressive_ui,
    "yu1dot-moving-ui": _sig_moving_ui,
    "yu1dot-character-ui": _sig_character_ui,
}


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
    signature = SIGNATURES.get(slug, lambda t: "")(tok)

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
        text_on_accent=tok["text_on_accent"],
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
        signature=signature,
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
