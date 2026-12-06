#!/usr/bin/env python3
"""Page-register previews for the yu1dot layout styles.

Six styles in this vault describe whole page layouts rather than a set of
controls, so the standard component demo says nothing about them. This module
gives each one a faithful, re-implemented preview of its own page geometry.

Everything below was measured from https://yui540.com/ and its four sub-routes
in a real browser on 2026-12-06 - computed styles for the boxes and
document.getAnimations() for the timing - then written from scratch. The
reference is a closed-source build whose footer forbids reprinting or reuse of
its material, so no CSS, markup, copy, image or font file from it is used here:
only the numbers, and the numbers live in each style's own DESIGN.md.

Each callable takes the resolved token dict from generate_demos.py and returns
a <style> block plus one <section>. Colours come from the style's own front
matter; where a style does not define a token, the muted fallback below is used
and is never presented as that style's token.
"""

FALLBACK = {
    "ink": "#333333",
    "wash": "#F9F9F9",
    "sub": "#666666",
    "pill": "#555555",
    "line": "#EEEEEE",
    "faint": "#AAAAAA",
    "skel": "#F5F5F5",
}

# Placeholder artwork: neutral gradients standing in for the reference's
# screenshots and clips, which are not redistributed.
DEMO_PAIRS = [
    ("#F2F2F2", "#CFCFCF"),
    ("#E6E6E6", "#BDBDBD"),
    ("#FAFAFA", "#D8D8D8"),
    ("#ECECEC", "#C6C6C6"),
]

CSS = """<style>
/* ---- shared frame -------------------------------------------------- */
.yui { --ink: __INK__; --wash: __WASH__; --sub: __SUB__; --pill: __PILL__;
  --line: __LINE__; --faint: __FAINT__; --skel: __SKEL__;
  color: var(--ink); font-family: "Noto Sans JP", "Hiragino Sans", "Yu Gothic", system-ui, sans-serif; }
.yui *, .yui *::before, .yui *::after { box-sizing: border-box; }
.yui-frame { max-width: 820px; margin: 0 auto; background: #FFFFFF; }
.yui-head { max-width: 820px; margin: 0 auto; padding: 8px 0 0; }
.yui-eyebrow { margin: 0 0 6.4px; font-size: 16px; font-weight: 400; line-height: 1.6; color: var(--sub); }
.yui-h2 { margin: 0; font-size: 45px; font-weight: 800; line-height: 1.45; color: var(--sub);
  clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
.yui.io-visible .yui-h2 { animation: yui-wipe .7s cubic-bezier(1, .02, 0, .97) both; }
@keyframes yui-wipe { from { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
  to { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); } }

/* placeholder artwork: a hatched specimen plate, never the original image */
.ph, .yi-thumb, .yw-tile, .yc-img, .yl-frame {
  background-image:
    repeating-linear-gradient(135deg, rgba(0, 0, 0, .055) 0 2px, rgba(0, 0, 0, 0) 2px 9px),
    linear-gradient(135deg, var(--a), var(--b));
  background-size: auto, 100% 100%;
}

/* ---- shell --------------------------------------------------------- */
.yp-bar { display: grid; grid-template-columns: auto 1fr auto; align-items: center;
  column-gap: 24px; padding: 0 10px; height: 62px; border-bottom: 1px solid var(--line); }
.yp-mark { font-size: 13px; font-weight: 800; letter-spacing: .26em; }
.yp-nav { display: grid; grid-auto-flow: column; justify-content: center; column-gap: 40px; }
.yp-nav span { font-size: 14px; font-weight: 400; position: relative; }
.yp-nav span:first-child::after { content: ""; position: absolute; left: 50%; bottom: -12px;
  width: 10px; height: 1px; background: var(--ink); transform: translateX(-50%); }
.yp-cta { display: grid; place-items: center; height: 30px; padding: 0 16px; border-radius: 999px;
  background: var(--ink); color: #FFFFFF; font-size: 11px; font-weight: 600; letter-spacing: .1em; }
.yp-hero { display: grid; row-gap: 80px; padding: 100px 0 120px; place-items: center; }
.yp-stage { position: relative; width: 100%; max-width: 740px; aspect-ratio: 1200 / 630;
  background: var(--wash); border-radius: 24px; overflow: hidden; }
.yp-stage::before { content: ""; position: absolute; inset: 0;
  background-image:
    repeating-linear-gradient(135deg, rgba(0, 0, 0, .05) 0 2px, rgba(0, 0, 0, 0) 2px 10px),
    linear-gradient(135deg, #FFFFFF 0%, #EDEDED 46%, #CFCFCF 100%); }
.yp-bubble { position: absolute; right: 96px; bottom: 14px; padding: 7px 13px; border-radius: 10px;
  background: var(--skel); color: var(--ink); font-size: 12px; font-weight: 400;
  animation: yui-pop .5s ease-in-out .6s both; }
.yp-bubble::after { content: ""; position: absolute; right: -9px; top: 50%; margin-top: -5px;
  width: 10px; aspect-ratio: 20 / 19; background: var(--skel);
  clip-path: polygon(0 50%, 100% 0, 100% 100%); }
@keyframes yui-pop { from { opacity: 0; transform: scale(.78); }
  50% { opacity: 1; transform: scale(1.02); } to { opacity: 1; transform: scale(1); } }
.yp-cols { display: grid; grid-template-columns: 1fr 1fr; column-gap: 32px;
  align-items: start; max-width: 800px; margin: 0 auto; padding: 0 24px; }
.yp-who { display: grid; row-gap: 16px; justify-items: center; text-align: center; }
.yp-name { margin: 0; font-size: 20px; font-weight: 700; line-height: 1.4; }
.yp-handle { margin: 0; font-size: 12px; font-weight: 400; color: var(--faint); }
.yp-bio { margin: 0; font-size: 12px; font-weight: 400; line-height: 1.65; }
.yp-socials { display: grid; grid-auto-flow: column; column-gap: 20px; }
.yp-socials i { display: block; width: 46px; height: 46px; border-radius: 50%; background: #FFFFFF;
  box-shadow: 0 2px 6px rgba(0, 0, 0, .1); }
.yp-spec { margin: 0; font-size: 12px; line-height: 28px; }
.yp-spec div { display: grid; grid-template-columns: 85px 1fr; gap: 16px;
  padding: 12px 0; border-top: 1px solid var(--line); }
.yp-spec div:last-child { border-bottom: 1px solid var(--line); }
.yp-spec dt { font-weight: 700; }
.yp-spec dd { margin: 0; font-weight: 400; color: var(--sub); }
.yp-title { margin: 0; padding: 100px 0 24px; text-align: center; font-size: 50px; font-weight: 300;
  letter-spacing: .4em; padding-left: .4em; line-height: 1.45; clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
.yui.io-visible .yp-title { animation: yui-wipe .7s cubic-bezier(1, .02, 0, .97) both; }
.yp-foot { display: grid; row-gap: 16px; justify-items: center; padding: 0 0 64px; }
.yp-foot .yp-cta { padding: 12px 32px; height: auto; font-size: 15px; letter-spacing: .1em; font-weight: 800; }
.yp-small { margin: 0; font-size: 12px; font-weight: 400; color: var(--faint); text-align: center; }

/* ---- cards --------------------------------------------------------- */
.yc-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 24px; padding: 24px 0; }
.yc-card { position: relative; display: block; overflow: hidden; border-radius: 16px;
  background: var(--skel); text-decoration: none; color: #FFFFFF; }
.yc-img { display: block; width: 100%; aspect-ratio: 16 / 9;
  transition: transform .55s cubic-bezier(0, .15, .25, .99); }
.yc-card.is-og .yc-img { aspect-ratio: 1200 / 630; }
.yc-card::after { content: ""; position: absolute; inset: 0; background: rgba(0, 0, 0, .1);
  transition: opacity .2s linear; pointer-events: none; }
.yc-card:hover::after { opacity: 0; }
.yc-card:hover .yc-img { transform: scale(1.05); }
.yc-meta { position: absolute; left: 0; bottom: 0; width: 100%; height: 60%; z-index: 1;
  display: grid; row-gap: 4px; align-content: end; padding: 16px;
  background: linear-gradient(to top, rgba(0, 0, 0, .6), rgba(0, 0, 0, 0)); }
.yc-meta b { font-size: 18px; font-weight: 700; letter-spacing: .02em; line-height: 1.4;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.yc-meta span { font-size: 12px; font-weight: 400; letter-spacing: .02em; }
.yc-meta i { font-style: normal; font-weight: 700; margin-right: 8px; }
.yc-dot { position: absolute; right: 8px; bottom: 8px; z-index: 2; display: grid; place-items: center;
  width: 28px; height: 28px; border-radius: 50%; background: rgba(255, 255, 255, .9);
  color: var(--ink); font-size: 12px; }
.yc-label { margin: 8px 0 0; font-size: 12px; font-weight: 400; color: var(--faint); }

/* ---- index / tips / list / wall ------------------------------------ */
.yi-notice { max-width: 440px; margin: 0; padding: 20px 24px; background: var(--wash);
  font-size: 13px; font-weight: 500; line-height: 1.7; color: var(--sub); }
.yi-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; padding: 40px 0; }
.yi-grid.is-tight { gap: 32px; padding: 32px 0; }
.yi-cell { display: grid; }
.yi-thumb { display: block; width: 100%; aspect-ratio: 1; }
.yi-pill { display: grid; grid-auto-flow: column; justify-content: center; align-items: center;
  column-gap: 8px; width: fit-content; margin-top: 8px; padding: 8px 12px; border-radius: 999px;
  background: var(--pill); color: #FFFFFF; font-size: 12px; font-weight: 600; line-height: 1; }
.yi-cap { margin: 0; font-size: 18px; font-weight: 700; line-height: 1.4; color: var(--sub); }
.yi-cap.is-under { margin-top: 4px; }
.yi-pager { display: grid; grid-auto-flow: column; justify-content: center; column-gap: 10px;
  padding: 40px 0 64px; }
.yi-pager span { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%;
  background: #F1F1F1; color: var(--sub); font-size: 14px; font-weight: 600; }
.yi-pager span.on { background: var(--pill); color: #FFFFFF; }
.yl-list { display: grid; row-gap: 32px; padding: 32px 0; }
.yl-item { display: grid; row-gap: 10px; }
.yl-frame { display: block; width: 100%; aspect-ratio: 16 / 9; }
.yl-cap { display: grid; row-gap: 2px; }
.yl-date { font-size: 12px; font-weight: 400; color: var(--faint); }
.yl-title { font-size: 16px; font-weight: 400; line-height: 1.6; color: var(--sub); }
.yw-wall { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; padding: 32px 0; }
.yw-tile { display: block; width: 100%; aspect-ratio: 1200 / 630; padding: 0; border: 0;
  cursor: pointer; transition: transform .16s ease-out; }
.yw-tile:hover { transform: translateY(-2px); }
@media (max-width: 767px) {
  .yui-h2 { font-size: 30px; }
  .yp-bar { grid-template-columns: auto 1fr; }
  .yp-nav { display: none; }
  .yp-hero { padding: 40px 0 24px; row-gap: 40px; }
  .yp-stage { border-radius: 12px; }
  .yp-cols { grid-template-columns: 1fr; row-gap: 40px; }
  .yp-title { font-size: 36px; }
  .yi-grid { grid-template-columns: 1fr; }
  .yw-wall { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
  .yui-h2, .yp-title, .yp-bubble { animation: none !important; clip-path: none !important; opacity: 1 !important; }
}
</style>"""


def _css(tok):
    return (CSS
            .replace("__INK__", tok.get("element") or FALLBACK["ink"])
            .replace("__WASH__", FALLBACK["wash"])
            .replace("__SUB__", tok.get("dim") or FALLBACK["sub"])
            .replace("__PILL__", FALLBACK["pill"])
            .replace("__LINE__", FALLBACK["line"])
            .replace("__FAINT__", tok.get("faint") or FALLBACK["faint"])
            .replace("__SKEL__", FALLBACK["skel"]))


def _head(eyebrow, title):
    return (f'<div class="yui-head"><p class="yui-eyebrow">{eyebrow}</p>'
            f'<h3 class="yui-h2">{title}</h3></div>')


def _cell(i, label_markup, extra_class=""):
    a, b = DEMO_PAIRS[i % len(DEMO_PAIRS)]
    return (f'<div class="yi-cell{extra_class}">'
            f'<span class="yi-thumb" style="--a:{a};--b:{b}"></span>'
            f'{label_markup}</div>')


def shell(tok):
    spec = "".join(
        f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k, v in [
            ("Ground", "#FFFFFF / #F9F9F9"),
            ("Section", "100px pad, 24px gap"),
            ("Title", "50px / 300 / 0.4em"),
            ("Frame", "1080px bar, 800px hero"),
        ])
    body = f"""
<div class="yui" data-io>
  <div class="yui-frame">
    <div class="yp-bar">
      <span class="yp-mark">DESIGN VAULT</span>
      <nav class="yp-nav"><span>MOTION</span><span>WEB</span><span>OSS</span><span>BLOG</span><span>LOGO</span></nav>
      <span class="yp-cta">CONTACT</span>
    </div>
    <div class="yp-hero">
      <div class="yp-stage"><span class="yp-bubble">42 styles, try one</span></div>
      <div class="yp-cols">
        <div class="yp-who">
          <p class="yp-name">Design Vault</p>
          <p class="yp-handle">vault / demo</p>
          <p class="yp-bio">One grey card, one hairline title,<br>one breath between sections.<br>Nothing else.</p>
          <div class="yp-socials"><i></i><i></i><i></i></div>
        </div>
        <dl class="yp-spec">{spec}</dl>
      </div>
    </div>
    <p class="yp-title">MOTION</p>
    <div class="yp-foot">
      <span class="yp-cta">CONTACT</span>
      <p class="yp-small">100px padding, 100px gap, 46px circles</p>
    </div>
  </div>
</div>"""
    return _css(tok) + body


def cards(tok):
    rows = [
        ("Elastic UI", "S", "motion &middot; 8 parts", 0),
        ("Like Button", "A", "motion", 1),
        ("Moving UI", "A", "motion", 2),
        ("UI Transitions", "A", "motion", 3),
        ("Press Mechanisms", "A", "motion", 0),
        ("Keyframes", "B", "technique", 1),
    ]
    grid = "".join(
        f'<a class="yc-card" href="#" style="--a:{DEMO_PAIRS[i][0]};--b:{DEMO_PAIRS[i][1]}">'
        f'<span class="yc-img"></span>'
        f'<span class="yc-meta"><b>{name}</b><span><i>{tier}</i>{kind}</span></span>'
        f'<span class="yc-dot">&nearr;</span></a>'
        for name, tier, kind, i in rows)
    og = "".join(
        f'<a class="yc-card is-og" href="#" style="--a:{DEMO_PAIRS[i][0]};--b:{DEMO_PAIRS[i][1]}">'
        f'<span class="yc-img"></span>'
        f'<span class="yc-meta"><b>{name}</b><span>1200 : 630</span></span>'
        f'<span class="yc-dot">&nearr;</span></a>'
        for name, i in [("Link card", 1), ("Article card", 3), ("Poster card", 2)])
    body = f"""
<div class="yui" data-io>
  <div class="yui-frame">
    <p class="yc-label">16:9 &mdash; auto-fill minmax(420px, 1fr), gap 24, pad 24 0</p>
    <div class="yc-grid">{grid}</div>
    <p class="yc-label">1200:630 &mdash; the same card, one ratio token changed</p>
    <div class="yc-grid">{og}</div>
  </div>
</div>"""
    return _css(tok) + body


def index(tok):
    cells = "".join(
        _cell(i, f'<a class="yi-pill">Preview {i + 1:02d}</a>')
        for i in range(4))
    pager = "".join(f'<span class="{"on" if i == 0 else ""}">{i + 1}</span>' for i in range(5))
    body = f"""
<div class="yui" data-io>
  {_head("Self made", "Motion Index")}
  <div class="yui-frame">
    <p class="yi-notice">Square previews, one dark pill label each.<br>820 column, 40px gutter, 40px pager circles.</p>
    <div class="yi-grid">{cells}</div>
    <div class="yi-pager">{pager}</div>
  </div>
</div>"""
    return _css(tok) + body


def grid(tok):
    names = ["Dance", "Neon sign", "Sudden brake", "Rolling", "Page flip", "Pop out"]
    cells = "".join(
        _cell(i, f'<h4 class="yi-cap is-under">{names[i]}</h4>')
        for i in range(4))
    body = f"""
<div class="yui" data-io>
  {_head("How to", "Tips Grid")}
  <div class="yui-frame">
    <div class="yi-grid is-tight">{cells}</div>
    <p class="yi-cap">32px gutter, caption under the demo, no card, no number.</p>
  </div>
</div>"""
    return _css(tok) + body


def listing(tok):
    items = "".join(
        f'<div class="yl-item">'
        f'<span class="yl-frame" style="--a:{DEMO_PAIRS[i][0]};--b:{DEMO_PAIRS[i][1]}"></span>'
        f'<div class="yl-cap"><span class="yl-date">2026.0{i + 3}.18</span>'
        f'<span class="yl-title">One 16:9 frame per entry, date above the title, 2px apart.</span></div>'
        f'</div>'
        for i in range(2))
    body = f"""
<div class="yui" data-io>
  {_head("Stream", "Archive List")}
  <div class="yui-frame" style="max-width:720px">
    <div class="yl-list">{items}</div>
  </div>
</div>"""
    return _css(tok) + body


def wall(tok):
    tiles = "".join(
        f'<button class="yw-tile" type="button" style="--a:{DEMO_PAIRS[i % 4][0]};--b:{DEMO_PAIRS[i % 4][1]}" '
        f'aria-label="Banner {i + 1}"></button>'
        for i in range(6))
    body = f"""
<div class="yui" data-io>
  {_head("Self made", "Banner Wall")}
  <div class="yui-frame">
    <div class="yw-wall">{tiles}</div>
    <p class="yi-cap">16px gutter: the wall reads as one sheet, not as six cards.</p>
  </div>
</div>"""
    return _css(tok) + body


YUI_PAGES = {
    "yu1dot-page-shell": shell,
    "yu1dot-card-grid": cards,
    "yu1dot-motion-index": index,
    "yu1dot-tips-grid": grid,
    "yu1dot-archive-list": listing,
    "yu1dot-banner-wall": wall,
}
