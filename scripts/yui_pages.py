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
  --ease-out: cubic-bezier(.91, .02, .12, .99);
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

/* ---- pill title (the LOGO register) -------------------------------- */
.yt-pill { position: relative; display: grid; grid-auto-flow: column; justify-content: center;
  column-gap: .4em; width: fit-content; margin: 0 auto; padding: 0 .2em;
  font-size: 50px; font-weight: 300; line-height: 1.45; color: transparent; }
.yt-pill span { display: block; }
.yt-pill-bar { position: absolute; top: 12%; bottom: 12%; left: 0; right: 0;
  border-radius: 999px; overflow: hidden; }
.yt-pill-bar::after { content: ""; position: absolute; inset: 0; background: var(--ink);
  border-radius: 999px; transform: translateX(-101%); }
.yui.io-visible .yt-pill-bar::after { animation: yt-sweep .3s cubic-bezier(0, .26, .12, .99) both,
  yt-exit .4s cubic-bezier(.91, .02, .12, .99) .3s forwards; }
@keyframes yt-sweep { from { transform: translateX(-101%); } to { transform: translateX(0); } }
@keyframes yt-exit { from { transform: translateX(0); } to { transform: translateX(101%); } }
.yui.io-visible .yt-pill span { animation: yt-ink .05s ease-in-out .3s both; }
@keyframes yt-ink { from { color: transparent; } to { color: var(--ink); } }
.yt-bars { position: absolute; top: 50%; right: 0; width: 25px; display: grid; row-gap: 20px;
  transform: translate(150%, -50%); }
.yt-bars i { display: block; position: relative; height: 5px; border-radius: 999px; overflow: hidden; }
.yt-bars i:first-child { transform: rotate(-15deg); }
.yt-bars i:last-child { transform: rotate(15deg); }
.yt-bars i::after { content: ""; position: absolute; inset: 0; background: var(--ink);
  transform: translateX(-101%); }
.yui.io-visible .yt-bars i::after { animation: yt-sweep .4s cubic-bezier(0, .26, .12, .99) .5s both; }
.yt-sub { display: grid; grid-auto-flow: column; justify-content: center; column-gap: .4em;
  width: fit-content; margin: 8px auto 0; font-size: 12px; font-weight: 300; letter-spacing: .4em;
  color: var(--sub); clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
.yui.io-visible .yt-sub { animation: yui-wipe .9s var(--ease-out) .2s both; }

/* ---- squash-pop title (the OSS / BLOG register) -------------------- */
.ys-pop { display: grid; grid-auto-flow: column; justify-content: center; column-gap: .4em;
  margin: 0; font-size: 50px; font-weight: 300; line-height: 1.45; }
.ys-pop span { display: inline-block; transform-origin: bottom center; opacity: 0; }
.yui.io-visible .ys-pop span { animation: ys-squash .8s ease-in-out both; }
.yui.io-visible .ys-pop span:nth-child(1) { animation-delay: 0s; }
.yui.io-visible .ys-pop span:nth-child(2) { animation-delay: .05s; }
.yui.io-visible .ys-pop span:nth-child(3) { animation-delay: .1s; }
.yui.io-visible .ys-pop span:nth-child(4) { animation-delay: .15s; }
@keyframes ys-squash {
  0% { opacity: 0; transform: scale(1, 1); }
  40% { opacity: 1; transform: scale(1.5, .7); }
  50%, to { opacity: 1; }
  60% { transform: scale(.8, 1.4); }
  80% { transform: scale(1.3, .7); }
  100% { transform: scale(1, 1); }
}

/* ---- the four reveals, side by side -------------------------------- */
.yr-row { display: grid; grid-template-columns: 150px 1fr; gap: 24px; align-items: center;
  padding: 28px 0; border-top: 1px solid var(--line); }
.yr-row:last-child { border-bottom: 1px solid var(--line); }
.yr-name { font-size: 12px; font-weight: 700; letter-spacing: .06em; }
.yr-note { margin: 4px 0 0; font-size: 11px; font-weight: 400; line-height: 1.6; color: var(--faint);
  font-family: ui-monospace, monospace; }
.yr-stage { display: grid; place-items: center; min-height: 92px; overflow: hidden; }

.yw-wipe { position: relative; width: fit-content; }
.yw-wipe h4 { margin: 0; font-size: 44px; font-weight: 300; letter-spacing: .4em; padding-left: .4em;
  line-height: 1.45; white-space: nowrap; clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
.yw-wipe h4.front { position: relative; background: var(--ink); color: #FFFFFF; }
.yw-wipe h4.back { position: absolute; top: -1px; left: 0; background: #FFFFFF; color: var(--ink);
  padding-top: 1px; padding-bottom: 1px; }
.yui.io-visible .yw-wipe h4.front { animation: yui-wipe .7s cubic-bezier(1, .02, 0, .97) both,
  yr-fade .1s ease-out 1.2s forwards; }
.yui.io-visible .yw-wipe h4.back { animation: yui-wipe .7s cubic-bezier(1, .02, 0, .97) .5s both; }
@keyframes yr-fade { from { opacity: 1; } to { opacity: 0; } }

.yw-roll { display: grid; grid-auto-flow: column; font-size: 44px; font-weight: 300; line-height: 1.45; }
.yw-roll span { display: block; overflow: hidden; }
.yw-roll i { display: block; font-style: normal; transform: translateY(101%); }
.yui.io-visible .yw-roll i { animation: yr-rise .9s var(--ease-out) var(--d) both; }
@keyframes yr-rise { from { transform: translateY(101%); } to { transform: translateY(0); } }

.yr-pill-wrap { position: relative; }
.yr-pill-wrap .yt-pill { font-size: 44px; }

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
.yc-meta span { display: block; font-size: 12px; font-weight: 400; letter-spacing: .02em;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.yc-meta i { font-style: normal; font-weight: 700; margin-right: 8px; }
.yc-dot { position: absolute; right: 8px; bottom: 8px; z-index: 2; display: grid; place-items: center;
  width: 28px; height: 28px; border-radius: 50%; background: rgba(255, 255, 255, .9);
  color: var(--ink); font-size: 12px; }
.yc-label { margin: 8px 0 32px; font-size: 12px; font-weight: 400; color: var(--faint); }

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
  /* every reveal must land on its resting state, not on its starting state */
  html:not([data-motion="full"]) .yui-h2,
  html:not([data-motion="full"]) .yp-title,
  html:not([data-motion="full"]) .yp-bubble,
  html:not([data-motion="full"]) .yt-sub { animation: none !important; clip-path: none !important; opacity: 1 !important; }
  html:not([data-motion="full"]) .yt-pill,
  html:not([data-motion="full"]) .yt-pill span { color: var(--ink) !important; }
  html:not([data-motion="full"]) .yt-pill span { animation: none !important; }
  html:not([data-motion="full"]) .yt-pill-bar,
  html:not([data-motion="full"]) .yt-bars { display: none; }
  html:not([data-motion="full"]) .ys-pop span { animation: none !important; opacity: 1 !important; transform: none !important; }
  html:not([data-motion="full"]) .yw-wipe h4 { animation: none !important; clip-path: none !important; opacity: 1 !important; }
  html:not([data-motion="full"]) .yw-wipe h4.back { display: none; }
  html:not([data-motion="full"]) .yw-roll i { animation: none !important; transform: none !important; }
  html:not([data-motion="full"]) .yc-img { transition: none; }
}
html[data-motion="off"] .yui-h2,
html[data-motion="off"] .yp-title,
html[data-motion="off"] .yp-bubble,
html[data-motion="off"] .yt-sub { animation: none !important; clip-path: none !important; opacity: 1 !important; }
html[data-motion="off"] .yt-pill,
html[data-motion="off"] .yt-pill span { color: var(--ink) !important; }
html[data-motion="off"] .yt-pill span { animation: none !important; }
html[data-motion="off"] .yt-pill-bar,
html[data-motion="off"] .yt-bars { display: none; }
html[data-motion="off"] .ys-pop span { animation: none !important; opacity: 1 !important; transform: none !important; }
html[data-motion="off"] .yw-wipe h4 { animation: none !important; clip-path: none !important; opacity: 1 !important; }
html[data-motion="off"] .yw-wipe h4.back { display: none; }
html[data-motion="off"] .yw-roll i { animation: none !important; transform: none !important; }
html[data-motion="off"] .yc-img { transition: none; }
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
      <div class="yp-stage"><span class="yp-bubble">101 styles, try one</span></div>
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


def pill(tok):
    letters = "".join(f"<span>{c}</span>" for c in "LOGO")
    cards = "".join(
        f'<a class="yc-card is-og" href="#" style="--a:{DEMO_PAIRS[i][0]};--b:{DEMO_PAIRS[i][1]}">'
        f'<span class="yc-img"></span>'
        f'<span class="yc-meta"><b>Mark {i + 1:02d}</b><span>2026</span></span>'
        f'<span class="yc-dot">&nearr;</span></a>'
        for i in range(3))
    body = f"""
<div class="yui" data-io>
  <div class="yui-frame">
    <div class="yt-pill">
      <div class="yt-pill-bar"></div>
      {letters}
      <div class="yt-bars"><i></i><i></i></div>
    </div>
    <p class="yt-sub"><span>ロ</span><span>ゴ</span><span>デ</span><span>ザ</span><span>イ</span><span>ン</span></p>
    <div class="yc-grid">{cards}</div>
    <p class="yc-label">The word is transparent; a pill sweeps behind it, then the letters turn ink.</p>
  </div>
</div>"""
    return _css(tok) + body


def links(tok):
    rows = [("css-animations", "Code for every clip on this site", 0),
            ("reanimated-css-animations", "The same set, rebuilt with Reanimated", 1),
            ("comimi", "A web manga viewer library", 2)]
    cards = "".join(
        f'<a class="yc-card is-og" href="#" style="--a:{DEMO_PAIRS[i][0]};--b:{DEMO_PAIRS[i][1]}">'
        f'<span class="yc-img"></span>'
        f'<span class="yc-meta"><b>{title}</b><span>{label}</span></span>'
        f'<span class="yc-dot">&nearr;</span></a>'
        for title, label, i in rows)
    body = f"""
<div class="yui" data-io>
  <div class="yui-frame">
    <p class="yui-eyebrow">Open source</p>
    <h4 class="ys-pop"><span>O</span><span>S</span><span>S</span></h4>
    <div class="yc-grid" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))">{cards}</div>
    <p class="yc-label">One ratio, three tags replaced by a source label, one link dot.</p>
  </div>
</div>"""
    return _css(tok) + body


def reveals(tok):
    def wipe():
        return ('<div class="yw-wipe"><h4 class="front">WEB SITE</h4>'
                '<h4 class="back" aria-hidden="true">WEB SITE</h4></div>')

    def roll():
        cells = "".join(f'<span><i style="--d:{(i * 50)}ms">{c}</i></span>' for i, c in enumerate("MOTION"))
        return f'<div class="yw-roll">{cells}</div>'

    def pop():
        cells = "".join(f"<span>{c}</span>"
                        for c in ["L", "O", "G", "O"])
        return f'<h4 class="ys-pop">{cells}</h4>'

    def pillt():
        return ('<div class="yr-pill-wrap"><div class="yt-pill">'
                '<div class="yt-pill-bar"></div>'
                + "".join(f"<span>{c}</span>" for c in "LOGO")
                + '<div class="yt-bars"><i></i><i></i></div></div></div>')

    rows = [
        ("WIPE", "0.7s cb(1,.02,0,.97)<br>layer 2 at +0.5s<br>plate fades at 1.2s", wipe()),
        ("LETTER ROLL", "0.9s cb(.91,.02,.12,.99)<br>50ms stagger<br>101% → 0", roll()),
        ("SQUASH POP", "0.8s ease-in-out<br>40/60/80% = 1.5x.7 / .8x1.4 / 1.3x.7<br>per-letter 50ms", pop()),
        ("PILL WIPE", "0.3s in cb(0,.26,.12,.99)<br>0.4s out cb(.91,.02,.12,.99)<br>letters ink at 0.3s", pillt()),
    ]
    body = "".join(
        f'<div class="yr-row"><div><p class="yr-name">{name}</p>'
        f'<p class="yr-note">{note}</p></div><div class="yr-stage">{inner}</div></div>'
        for name, note, inner in rows)
    out = f"""
<div class="yui" data-io>
  <div class="yui-frame">
    <p class="yui-eyebrow">Section titles</p>
    <h3 class="yui-h2">Four reveals</h3>
    {body}
    <p class="yc-label">Same grey, same weight 300, same 0.4em tracking. Only the entrance differs.</p>
  </div>
</div>"""
    return _css(tok) + out


YUI_PAGES = {
    "yu1dot-page-shell": shell,
    "yu1dot-card-grid": cards,
    "yu1dot-motion-index": index,
    "yu1dot-tips-grid": grid,
    "yu1dot-archive-list": listing,
    "yu1dot-banner-wall": wall,
    "yu1dot-pill-title": pill,
    "yu1dot-link-list": links,
    "yu1dot-title-reveals": reveals,
}
