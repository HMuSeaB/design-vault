"""35 yu1dot-motions-* signature stage builders."""

from ._common import _sig_section


MO_LINEAR_SPRING = (
    "linear(0, -0.0003, -0.0013, -0.0028, -0.0047, -0.0071, -0.0099, -0.013, "
    "-0.0162, -0.0197, -0.0232, -0.0268, -0.0303, -0.0337, -0.037, -0.04, "
    "-0.0428, -0.0452, -0.0472, -0.0487, -0.0496, -0.0499, -0.0496, -0.0485, "
    "-0.0465, -0.0437, -0.04, -0.0353, -0.0295, -0.0225, -0.0144, -0.005, "
    "0.0057, 0.0179, 0.0314, 0.0465, 0.0632, 0.0816, 0.1017, 0.1235, 0.1472, "
    "0.1728, 0.2004, 0.23, 0.2617, 0.2957, 0.3318, 0.3702, 0.411, 0.4543, "
    "0.5, 0.5457, 0.589, 0.6298, 0.6682, 0.7044, 0.7383, 0.77, 0.7996, "
    "0.8272, 0.8528, 0.8765, 0.8983, 0.9184, 0.9368, 0.9535, 0.9686, 0.9821, "
    "0.9943, 1.005, 1.0144, 1.0225, 1.0295, 1.0353, 1.04, 1.0438, 1.0465, "
    "1.0485, 1.0496, 1.0499, 1.0496, 1.0487, 1.0472, 1.0452, 1.0428, 1.0401, "
    "1.037, 1.0337, 1.0303, 1.0268, 1.0232, 1.0197, 1.0162, 1.013, 1.0099, "
    "1.0072, 1.0047, 1.0028, 1.0013, 1.0003, 1)"
)


MO_GRID_CSS = """
  .sig-stage-grid { max-width: 704px; width: 100%; }
  .mo-viewport { position: relative; width: 100%; max-width: 640px; aspect-ratio: 1 / 1; margin: 0 auto; background-color: #f5f5f5; overflow: hidden; border-radius: 16px; container-type: inline-size; }
  .mo-stage-640 { --size: 640px; --gap: 24px; position: absolute; top: 50%; left: 50%; width: var(--size); height: var(--size); transform: translate(-50%, -50%) scale(calc(min(100vw, 640px) / 640px)); overflow: hidden; }
  @supports (width: 100cqi) {
    .mo-stage-640 { transform: translate(-50%, -50%) scale(calc(100cqi / 640px)); }
  }
  .mo-grid-2x3 { display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(3, 1fr); gap: var(--gap); position: absolute; inset: var(--gap); }
  .mo-grid-2x2 { display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(2, 1fr); gap: var(--gap); position: absolute; inset: 98px var(--gap) 97px var(--gap); }
  .mo-cell { position: relative; width: 100%; height: 100%; overflow: hidden; border-radius: 25px; cursor: pointer; transform: translateZ(0); }
  .mo-mount { position: absolute; inset: 0; }
  .mo-label { position: absolute; left: 50%; bottom: 16px; transform: translateX(-50%); font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 18px; font-weight: 900; line-height: 1; letter-spacing: 0.08em; white-space: nowrap; pointer-events: none; }
  .mo-stage-meta { margin: 12px auto 0; width: 100%; max-width: 640px; padding-top: 10px; border-top: 1px solid #ccc; display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; font-size: 12px; color: #333; }
  .mo-stage-meta small { color: #aaa; font-weight: 900; font-size: 12px; white-space: nowrap; }
  .mo-geo { position: relative; display: block; }
  .mo-geo-body { transform-origin: center bottom; animation: mo-geo-breath 1.6s ease-in-out 0s infinite; }
  .mo-geo-sleep .mo-geo-body { animation: mo-geo-breath-sleep 2.2s ease-in-out 0s infinite; }
  .mo-geo-ear-l { transform-origin: 36px 26px; animation: mo-geo-ear-l 0.4s ease-in-out 0.8s 2 both; }
  .mo-geo-ear-r { transform-origin: 64px 26px; animation: mo-geo-ear-r 0.4s ease-in-out 0.8s 2 both; }
  .mo-geo-eye { transform-box: fill-box; transform-origin: center; animation: mo-geo-blink 2.4s ease-in-out 0.6s infinite; }
  .mo-geo-tint { color: #f1f1f1; }
  .mo-geo-cut { color: #f5f5f5; }
  @keyframes mo-geo-breath { from, to { transform: scale(1, 1); } 50% { transform: scale(1.03, 1.01) skewX(-1deg); } }
  @keyframes mo-geo-breath-sleep { from, to { transform: scale(1, 1); } 50% { transform: scale(1.05, 1.02) skewX(-1deg); } }
  @keyframes mo-geo-ear-l { from, to { transform: rotate(0deg); } 50% { transform: rotate(-6deg) scale(1.14); } }
  @keyframes mo-geo-ear-r { from, to { transform: rotate(0deg); } 50% { transform: rotate(9deg) scale(1.14); } }
  @keyframes mo-geo-blink { 0%, 88%, 100% { transform: scaleY(1); } 94% { transform: scaleY(0.12); } }
"""


MO_REPLAY_SCRIPT = """<script>
(function () {
  function remount(el) {
    var mount = el.querySelector('.mo-mount');
    if (!mount) return;
    var clone = mount.cloneNode(true);
    mount.replaceWith(clone);
  }
  document.querySelectorAll('[data-period]').forEach(function (el) {
    var ms = Number(el.getAttribute('data-period'));
    if (ms > 0) {
      setInterval(function () { remount(el); }, ms);
    }
    el.addEventListener('pointerdown', function () { remount(el); });
  });
})();
</script>
"""


def _mo_geo_char(cls="", style="", ink="#787CAC", inner="#f1f1f1", eye="#f5f5f5", sleep=False, tail=True):
    """Original minimal geometric figure (rounded capsule silhouette + triangular fins) — zero copied artwork."""
    eye_svg = (
        f'<rect x="34" y="48" width="10" height="3" rx="1.5" fill="{eye}"/>'
        f'<rect x="56" y="48" width="10" height="3" rx="1.5" fill="{eye}"/>'
        if sleep else
        f'<circle class="mo-geo-eye" cx="39" cy="49" r="4.5" fill="{eye}"/>'
        f'<circle class="mo-geo-eye" cx="61" cy="49" r="4.5" fill="{eye}"/>'
    )
    tail_svg = (
        f'<path d="M78 86 Q96 82 94 64" fill="none" stroke="{ink}" stroke-width="8" stroke-linecap="round"/>'
        if tail else ""
    )
    return (
        f'<div class="mo-geo {"mo-geo-sleep " if sleep else ""}{cls}" style="color:{ink}; {style}">'
        '<svg viewBox="0 0 100 100" width="100%" height="100%" style="display:block;overflow:visible;">'
        '<g class="mo-geo-body">'
        f'{tail_svg}'
        f'<polygon class="mo-geo-ear-l" style="color:{inner};" points="24,34 33,12 44,30" fill="currentColor" stroke="{ink}" stroke-width="6" stroke-linejoin="round"/>'
        f'<polygon class="mo-geo-ear-r" style="color:{inner};" points="76,34 67,12 56,30" fill="currentColor" stroke="{ink}" stroke-width="6" stroke-linejoin="round"/>'
        f'<rect x="20" y="26" width="60" height="68" rx="30" fill="{ink}"/>'
        f'{eye_svg}'
        '</g></svg></div>'
    )


def _mo_stage_footer(num_label, note_text):
    return (
        f'<div class="mo-stage-meta"><span>{note_text}</span>'
        f'<small>motions / #{num_label} &middot; 640&times;640</small></div>'
    )


def _sig_motions_40(tok):
    css = MO_GRID_CSS + """
  .mo40-stage { background-color: #F2F9FF; }
  .mo40-cell { background-color: #EBF6FF; border-radius: 25px; }
  .mo40-label { color: #8AD6FF; }
  .mo40-center { position: absolute; inset: 0; }
  .mo40-s1 { transform: translateY(4%); }
  .mo40-fulcrum { position: absolute; bottom: 49px; left: 50%; transform: translateX(-50%); width: 35px; height: 26px; background-color: #8AD6FF; clip-path: polygon(50% 0, 100% 100%, 0% 100%); }
  .mo40-board { position: absolute; left: 42px; bottom: 75px; width: 200px; height: 16px; transform-origin: bottom center; transform: rotate(-15deg); animation: mo40-board-a 0.3s ease-out 0.25s both, mo40-board-b 0.3s ease-out 1.05s forwards; }
  .mo40-board-bar { position: absolute; inset: 0; background-color: #BEE4FF; border-radius: 5px; }
  @keyframes mo40-board-a { from { transform: rotate(-15deg); } to { transform: rotate(15deg); } }
  @keyframes mo40-board-b { from { transform: rotate(15deg); } to { transform: rotate(-15deg); } }
  .mo40-ball { position: absolute; top: 0; width: 30px; height: 28px; animation: mo40-ball-rot-a 0.3s ease-out 0.25s both, mo40-ball-rot-b 0.3s ease-out 1.05s forwards; }
  .mo40-ball.l { left: 5px; transform: translateY(-80%) rotate(15deg); }
  .mo40-ball.r { right: 5px; transform: translateY(-80%) rotate(15deg); }
  .mo40-ball-dot { display: block; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 30px; height: 28px; background-color: #A3E8FF; border-radius: 12px; }
  .mo40-ball.l .mo40-ball-dot { animation: mo40-ball-up 0.3s ease-out 0.5s both, mo40-ball-down 0.3s ease-in 0.8s forwards; }
  .mo40-ball.r .mo40-ball-dot { animation: mo40-ball-down 0.3s ease-in 0s both, mo40-ball-up 0.3s ease-out 1.1s forwards; }
  @keyframes mo40-ball-rot-a { from { transform: translateY(-80%) rotate(15deg); } to { transform: translateY(-80%) rotate(-15deg); } }
  @keyframes mo40-ball-rot-b { from { transform: translateY(-80%) rotate(-15deg); } to { transform: translateY(-80%) rotate(15deg); } }
  @keyframes mo40-ball-up { from { width: 33px; height: 28px; transform: translate(-50%, -50%); } to { width: 25px; height: 33px; transform: translate(-50%, -50%) translateY(-200%); } }
  @keyframes mo40-ball-down { from { width: 25px; height: 33px; transform: translate(-50%, -50%) translateY(-200%); } to { width: 33px; height: 28px; transform: translate(-50%, -50%); } }

  .mo40-s2 { transform: translateY(-3%) scale(1.05); }
  .mo40-halo { position: absolute; top: 50%; left: 50%; width: 102px; height: 102px; transform: translate(-50%, -50%); background-color: #fff; opacity: 0.5; border-radius: 999px; animation: mo40-halo-in 0.6s ease-in-out 0.4s both, mo40-halo-out 0.6s ease-in-out 1.5s forwards; }
  @keyframes mo40-halo-in { from { transform: translate(-50%, -50%) scale(0.78); } 60% { transform: translate(-50%, -50%) scale(1.06); } to { transform: translate(-50%, -50%) scale(1); } }
  @keyframes mo40-halo-out { from { transform: translate(-50%, -50%) scale(1); } 40% { transform: translate(-50%, -50%) scale(1.06); } to { transform: translate(-50%, -50%) scale(0.78); } }
  .mo40-knob-box { position: absolute; top: 50%; left: 50%; width: 80px; height: 80px; transform: translate(-50%, -50%); }
  .mo40-dial { position: absolute; inset: 0; background-color: #CFEDFF; border-radius: 999px; animation: mo40-dial-a 0.7s ease-in-out 0.2s both, mo40-dial-b 0.7s ease-in-out 1.5s forwards; }
  @keyframes mo40-dial-a { from { transform: rotate(-45deg); } 60% { transform: rotate(55deg); } to { transform: rotate(45deg); } }
  @keyframes mo40-dial-b { from { transform: rotate(45deg); } 60% { transform: rotate(-55deg); } to { transform: rotate(-45deg); } }
  .mo40-knob-bar { position: absolute; top: 50%; left: 50%; width: 18px; height: 60px; transform: translate(-50%, -50%); background-color: #8AD6FF; border-radius: 5px; }
  .mo40-led { display: block; position: absolute; top: 5px; left: 5px; width: 8px; height: 8px; background-color: #fff; border-top: 0px solid #FFEF08; border-radius: 999px; animation: mo40-led-on 0.2s ease-in-out 0.4s both, mo40-led-off 0.2s ease-in-out 1.6s forwards; }
  @keyframes mo40-led-on { from { background-color: #fff; box-shadow: 0 0 0 0 #FFEF08; } to { background-color: #FFEF08; box-shadow: 0 0 8px 0 #FFEF08; } }
  @keyframes mo40-led-off { from { background-color: #FFEF08; box-shadow: 0 0 8px 0 #FFEF08; } to { background-color: #fff; box-shadow: 0 0 0 0 #FFEF08; } }
  .mo40-arc { display: block; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%) rotate(-145deg); width: 112px; height: 112px; overflow: visible; }
  .mo40-arc circle { fill: none; stroke-width: 10px; stroke-linecap: round; }
  .mo40-arc circle:nth-child(1) { stroke: #CFEDFF; stroke-dasharray: 110px 9999px; }
  .mo40-arc circle:nth-child(2) { stroke: #8AD6FF; stroke-dasharray: 0 9999px; animation: mo40-arc-in 0.4s ease-in-out 0.2s both, mo40-arc-out 0.4s ease-in-out 1.5s forwards; }
  @keyframes mo40-arc-in { from { opacity: 0; stroke-dasharray: 0 9999px; } 10% { opacity: 1; } to { opacity: 1; stroke-dasharray: 110px 9999px; } }
  @keyframes mo40-arc-out { from { opacity: 1; stroke-dasharray: 110px 9999px; } 90% { opacity: 1; } to { opacity: 0; stroke-dasharray: 0 9999px; } }

  .mo40-s3 { transform: translate(5%, -10%) scale(1.06); }
  .mo40-candy-wrap { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -28%) rotate(-8deg); width: 90px; height: 156px; filter: drop-shadow(0 0 20px rgba(138, 214, 255, 0.30)); animation: mo40-candy-float 1.8s ease-in-out 0.2s both; }
  @keyframes mo40-candy-float { from, to { transform: translate(-50%, -28%) rotate(-8deg); filter: drop-shadow(0 0 20px rgba(138, 214, 255, 0.30)); } 40% { transform: translate(-65%, -12%) rotate(-14deg) scale(1.04); filter: drop-shadow(0 0 30px rgba(138, 214, 255, 0.30)); } 80% { transform: translate(-45%, -35%) rotate(-4deg); filter: drop-shadow(0 0 35px rgba(138, 214, 255, 0.30)); } }
  .mo40-candy-stick { position: absolute; bottom: 0; left: 50%; width: 12px; height: 80px; background-color: #fff; transform: translateX(-50%); }
  .mo40-candy-head { position: absolute; top: 0; left: 50%; transform: translateX(-50%); width: 80px; height: 80px; }
  .mo40-candy-sphere { position: absolute; inset: 0; border-radius: 50%; background-color: #A3E8FF; overflow: hidden; transform: translateZ(0); }
  .mo40-candy-sphere::before, .mo40-candy-sphere::after { content: ""; display: block; position: absolute; inset: 0; border-radius: 50%; animation: mo40-wipe 0.6s ease-out both; }
  .mo40-candy-sphere::before { background-color: rgba(255, 255, 255, 0.3); animation-delay: 0.5s; }
  .mo40-candy-sphere::after { background-color: #A3E8FF; animation-delay: 0.7s; }
  @keyframes mo40-wipe { from { transform: translateX(101%); } to { transform: translateX(0%); } }
  .mo40-candy-belt { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 90px; height: 15px; background-color: #8AD6FF; border-radius: 5px; animation: mo40-belt 1.5s ease-in-out 0.2s both; }
  @keyframes mo40-belt { from, to { transform: translate(-50%, -50%); } 50% { transform: translate(-50%, -20%) scale(0.98, 0.9); } }
  .mo40-candy-glint { position: absolute; top: 7px; right: 14px; width: 18px; height: 15px; transform-origin: right top; transform: scale(1.2); animation: mo40-glint 1.5s ease-in-out 0.2s both; }
  .mo40-candy-glint::before, .mo40-candy-glint::after { content: ""; display: block; position: absolute; aspect-ratio: 1; background-color: #fff; border-radius: 50%; animation: mo40-glint-dot 1.8s ease-in-out 0s infinite; }
  .mo40-candy-glint::before { top: 0; left: 0; width: 10px; }
  .mo40-candy-glint::after { bottom: 0; right: 0; width: 5px; }
  @keyframes mo40-glint { from, to { transform: scale(1.2); } 50% { transform: translate(0%, 15%) scale(1.3); } }
  @keyframes mo40-glint-dot { from, to { transform: scale(0.9); } 50% { transform: scale(1.1); } }
  .mo40-sparkle { position: absolute; width: 40px; height: 40px; }
  .mo40-sparkle.a { --delay: 0.4s; top: 110px; left: 35px; }
  .mo40-sparkle.b { --delay: 1s; top: 90px; right: 55px; }
  .mo40-sparkle svg { display: block; width: 100%; height: 100%; transform: scale(0); animation: mo40-sparkle 1s ease-in-out var(--delay, 0s) both; }
  @keyframes mo40-sparkle { from, to { transform: scale(0); } 50% { transform: scale(1); } }

  .mo40-s4 { transform: translateY(-8%); }
  .mo40-bottle { position: absolute; top: 50%; left: 50%; width: 85px; height: 95px; transform: translate(-50%, -50%); animation: mo40-bottle-flip 0.8s ease-in-out 0.2s both; }
  @keyframes mo40-bottle-flip { from { transform: translate(-50%, -50%) rotate(-180deg); } 60% { transform: translate(-50%, -50%) rotate(5deg); } to { transform: translate(-50%, -50%); } }
  .mo40-bottle-cavity { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 71px; height: 71px; background-color: #CFEDFF; }
  .mo40-bottle-bar { position: absolute; left: 0; width: 100%; height: 12px; background-color: #8AD6FF; border-radius: 4px; }
  .mo40-bottle-bar.top { top: 0; }
  .mo40-bottle-bar.bot { bottom: 0; }
  .mo40-chamber { position: absolute; left: 50%; transform: translateX(-50%); width: 71px; overflow: hidden; }
  .mo40-chamber.top { top: 12px; height: 31px; }
  .mo40-chamber.bot { bottom: 12px; height: 41px; }
  .mo40-liq-top { position: absolute; left: 0; bottom: 0; width: 100%; height: 25px; background-color: #A3E8FF; animation: mo40-liq-slosh 0.7s ease-in-out 0.4s both, mo40-liq-drain 1.2s ease-in 1.4s forwards; }
  @keyframes mo40-liq-slosh { from { transform: translateY(-5px); height: 25px; } 50% { transform: translateY(0); height: 20px; } to { transform: translateY(0); height: 25px; } }
  @keyframes mo40-liq-drain { from { height: 25px; } to { height: 0px; } }
  .mo40-liq-bot { position: absolute; left: 0; bottom: 0; width: 100%; height: 100%; }
  .mo40-liq-bot::after { content: ""; display: block; position: absolute; top: 0; left: 0; width: 22px; height: 0; background-color: #A3E8FF; animation: mo40-stream-w 0.3s ease-in 1.3s both, mo40-stream-h 0.2s ease-in 1.4s both, mo40-stream-drop 1s ease-out 2.8s both; }
  .mo40-liq-bot::before { content: ""; display: block; position: absolute; bottom: 0; left: 0; width: 100%; height: 0; background-color: #A3E8FF; animation: mo40-pool-rise 1.2s ease-in 1.6s both; }
  @keyframes mo40-stream-w { from { width: 0px; } to { width: 22px; } }
  @keyframes mo40-stream-h { from { height: 0px; } to { height: 100%; } }
  @keyframes mo40-stream-drop { from { transform: translateY(0); } to { transform: translateY(100%); } }
  @keyframes mo40-pool-rise { from { height: 0px; } to { height: 25px; } }
  .mo40-cap { position: absolute; top: 42.5px; left: 0; width: 100%; height: 10px; background-color: #8AD6FF; border-radius: 7px 0 0 7px; animation: mo40-cap-open 0.6s ease-in-out 1.3s both, mo40-cap-close 0.6s ease-in-out 3s forwards; }
  .mo40-cap-handle { display: block; position: absolute; top: 50%; right: 0; width: 14px; height: 30px; background-color: #A3E8FF; border-radius: 999px; transform: translate(100%, -50%); }
  @keyframes mo40-cap-open { from { transform: translateX(0); } 60% { transform: translateX(33%); } to { transform: translateX(30%); } }
  @keyframes mo40-cap-close { from { transform: translateX(30%); } 60% { transform: translateX(-3%); } to { transform: translateX(0%); } }

  .mo40-s5 { transform: translateY(-8%); }
  .mo40-gears-anchor { position: absolute; top: 50%; left: 50%; transform: translate(-80%, -70%); width: 90px; height: 86px; }
  .mo40-gear-slot { position: absolute; top: 0; left: 0; width: 100%; height: 100%; }
  .mo40-gear-slot.b { transform: translate(80%, 43%); }
  .mo40-gear-slot svg { display: block; width: 100%; height: 100%; }
  .mo40-gear-slot.a svg { animation: mo40-g1-in 0.6s ease-in-out 0s both, mo40-g1-s1 0.6s ease-in-out 0.8s forwards, mo40-g1-s2 0.6s ease-in-out 1.5s forwards, mo40-g1-spin 4s linear 2.2s forwards, mo40-g1-out 0.6s ease-in-out 6.4s forwards; }
  .mo40-gear-slot.b svg { animation: mo40-g2-in 0.6s ease-in-out 0s both, mo40-g2-s1 0.6s ease-in-out 0.8s forwards, mo40-g2-s2 0.6s ease-in-out 1.5s forwards, mo40-g2-spin 4s linear 2.2s forwards, mo40-g2-out 0.6s ease-in-out 6.4s forwards; }
  @keyframes mo40-g1-in { from { transform: translate(-10%, -10%); } 60% { transform: translate(1%, 1%); } to { transform: translate(0, 0); } }
  @keyframes mo40-g1-s1 { from { transform: rotate(0deg); } 60% { transform: rotate(40deg); } to { transform: rotate(35deg); } }
  @keyframes mo40-g1-s2 { from { transform: rotate(35deg); } 60% { transform: rotate(75deg); } to { transform: rotate(70deg); } }
  @keyframes mo40-g1-spin { from { transform: rotate(70deg); } to { transform: rotate(360deg); } }
  @keyframes mo40-g1-out { from { transform: translate(0, 0); } 60% { transform: translate(-13%, -13%); } to { transform: translate(-10%, -10%); } }
  @keyframes mo40-g2-in { from { transform: translate(10%, 10%); } 60% { transform: translate(-1%, -1%); } to { transform: translate(0, 0); } }
  @keyframes mo40-g2-s1 { from { transform: rotate(0deg); } 60% { transform: rotate(-40deg); } to { transform: rotate(-35deg); } }
  @keyframes mo40-g2-s2 { from { transform: rotate(-35deg); } 60% { transform: rotate(-75deg); } to { transform: rotate(-70deg); } }
  @keyframes mo40-g2-spin { from { transform: rotate(-70deg); } to { transform: rotate(-360deg); } }
  @keyframes mo40-g2-out { from { transform: translate(0, 0); } 60% { transform: translate(13%, 13%); } to { transform: translate(10%, 10%); } }

  .mo40-s6 { transform: translateY(-8%) scale(1.15); }
  .mo40-arm { position: absolute; top: 50%; display: grid; grid-template-columns: repeat(2, auto); align-items: center; }
  .mo40-arm.l { left: 0; transform: translateY(-50%); }
  .mo40-arm.r { right: 0; transform: translateY(-50%) scaleX(-1); }
  .mo40-arm-bar { width: 90px; height: 12px; background-color: #BEE4FF; animation: mo40-arm-ext 0.6s ease-in-out 0s both, mo40-arm-ret 0.6s ease-in-out 1.6s forwards; }
  @keyframes mo40-arm-ext { from { width: 40px; } 60% { width: 93px; } to { width: 90px; } }
  @keyframes mo40-arm-ret { from { width: 90px; } 60% { width: 35px; } to { width: 40px; } }
  .mo40-claw { position: relative; width: 15px; height: 30px; background-color: #A3E8FF; animation: mo40-claw-clamp 0.6s ease-in-out 0.8s both, mo40-claw-open 0.4s ease-in-out 2.4s forwards; }
  .mo40-claw::before, .mo40-claw::after { content: ""; display: block; position: absolute; left: 0; width: 40px; height: 15px; background-color: #A3E8FF; }
  .mo40-claw::before { top: 0; transform: translateY(-100%); border-radius: 6px 6px 6px 0; }
  .mo40-claw::after { bottom: 0; transform: translateY(100%); border-radius: 0 6px 6px 6px; }
  @keyframes mo40-claw-clamp { from { height: 30px; } 60% { height: 14px; } to { height: 16px; } }
  @keyframes mo40-claw-open { from { height: 16px; } 60% { height: 33px; } to { height: 30px; } }
  .mo40-core { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 60px; height: 24px; background-color: #8AD6FF; border-radius: 999px; animation: mo40-core-a 0.6s ease-in-out 0.9s both, mo40-core-b 0.6s ease-in-out 1.6s forwards, mo40-core-c 0.65s ease-in-out 2.4s forwards; }
  @keyframes mo40-core-a { from { width: 60px; height: 24px; } 60% { width: 70px; height: 20px; } to { width: 65px; height: 22px; } }
  @keyframes mo40-core-b { from { width: 65px; height: 22px; opacity: 1; } 60% { width: 165px; height: 18px; opacity: 0.6; } to { width: 160px; height: 20px; opacity: 0.7; } }
  @keyframes mo40-core-c { from { width: 160px; height: 20px; opacity: 0.7; } 40% { width: 45px; height: 28px; opacity: 1; } 70% { width: 70px; height: 22px; opacity: 0.9; } to { width: 60px; height: 24px; opacity: 1; } }
"""
    sparkle_svg = (
        '<svg viewBox="0 0 40 40" aria-hidden="true">'
        '<path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" fill="#fff"/>'
        '</svg>'
    )
    cells = [
        '<div class="mo-cell mo40-cell" data-period="1400"><div class="mo-mount"><div class="mo40-center mo40-s1">'
        '<div class="mo40-fulcrum"></div>'
        '<div class="mo40-board"><div class="mo40-board-bar"></div>'
        '<div class="mo40-ball l"><span class="mo40-ball-dot"></span></div>'
        '<div class="mo40-ball r"><span class="mo40-ball-dot"></span></div>'
        '</div></div></div><div class="mo-label mo40-label">シーソー</div></div>',

        '<div class="mo-cell mo40-cell" data-period="2500"><div class="mo-mount"><div class="mo40-center mo40-s2">'
        '<div class="mo40-halo"></div>'
        '<svg class="mo40-arc" viewBox="0 0 112 112"><circle cx="56" cy="56" r="51"/><circle cx="56" cy="56" r="51"/></svg>'
        '<div class="mo40-knob-box"><div class="mo40-dial"><div class="mo40-knob-bar"><span class="mo40-led"></span></div></div></div>'
        '</div></div><div class="mo-label mo40-label">つまみ</div></div>',

        '<div class="mo-cell mo40-cell" data-period="2000"><div class="mo-mount"><div class="mo40-center mo40-s3">'
        f'<div class="mo40-sparkle a">{sparkle_svg}</div><div class="mo40-sparkle b">{sparkle_svg}</div>'
        '<div class="mo40-candy-wrap"><div class="mo40-candy-stick"></div>'
        '<div class="mo40-candy-head"><div class="mo40-candy-sphere"></div><div class="mo40-candy-belt"></div><div class="mo40-candy-glint"></div></div>'
        '</div></div></div><div class="mo-label mo40-label">キャンディー</div></div>',

        '<div class="mo-cell mo40-cell" data-period="3800"><div class="mo-mount"><div class="mo40-center mo40-s4">'
        '<div class="mo40-bottle"><div class="mo40-bottle-cavity"></div>'
        '<div class="mo40-chamber top"><div class="mo40-liq-top"></div></div>'
        '<div class="mo40-chamber bot"><div class="mo40-liq-bot"></div></div>'
        '<div class="mo40-bottle-bar top"></div><div class="mo40-bottle-bar bot"></div>'
        '<div class="mo40-cap"><span class="mo40-cap-handle"></span></div>'
        '</div></div></div><div class="mo-label mo40-label">ボトル</div></div>',

        '<div class="mo-cell mo40-cell" data-period="7200"><div class="mo-mount"><div class="mo40-center mo40-s5">'
        '<div class="mo40-gears-anchor">'
        f'<div class="mo40-gear-slot a">{_mo_gear(90, "", "#8AD6FF", "#EBF6FF")}</div>'
        f'<div class="mo40-gear-slot b">{_mo_gear(90, "", "#A3E8FF", "#EBF6FF")}</div>'
        '</div></div></div><div class="mo-label mo40-label">歯車</div></div>',

        '<div class="mo-cell mo40-cell" data-period="3300"><div class="mo-mount"><div class="mo40-center mo40-s6">'
        '<div class="mo40-core"></div>'
        '<div class="mo40-arm l"><div class="mo40-arm-bar"></div><div class="mo40-claw"></div></div>'
        '<div class="mo40-arm r"><div class="mo40-arm-bar"></div><div class="mo40-claw"></div></div>'
        '</div></div><div class="mo-label mo40-label">伸ばす</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo40-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("40", "Clocks: 1400 / 2500 / 2000 / 3800 / 7200 / 3300 ms")
    )
    return _sig_section(
        "six small sky-blue toys on a 640×640 stage",
        "Each cell remounts on its own staggered setInterval clock with 60%/40% overshoot keyframes. Click any cell to replay.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _mo_gear(size, style, fill="#8AD6FF", hole="#EBF6FF"):
    teeth = "".join(
        f'<rect x="44" y="4" width="12" height="16" rx="3" fill="{fill}" transform="rotate({i * 45} 50 50)"/>'
        for i in range(8))
    return (f'<svg width="{size}" height="{size}" viewBox="0 0 100 100" style="{style}">'
            f'{teeth}<circle cx="50" cy="50" r="32" fill="{fill}"/>'
            f'<circle cx="50" cy="50" r="14" fill="{hole}"/></svg>')


def _sig_motions_41(tok):
    css = MO_GRID_CSS + """
  .mo41-stage { background-color: #F8F2FF; }
  .mo41-cell { background-color: #F7EBFF; border-radius: 25px; }
  .mo41-label { color: #A6ACFF; }

  .mo41-beam-wrap { position: absolute; inset: 0; }
  .mo41-beam { position: absolute; inset: 0; animation: mo41-beam 3s ease-in-out 0.8s both; }
  .mo41-beam::before { content: ""; display: block; position: absolute; top: -20px; left: 50%; width: 170px; height: 220px; transform: translateX(-50%); background: linear-gradient(to bottom, rgba(255, 255, 255, 0.72), rgba(255, 255, 255, 0)); clip-path: polygon(44% 0, 56% 0, 100% 100%, 0% 100%); }
  @keyframes mo41-beam { 0% { transform: translateX(0); } 30% { transform: translateX(-20%) rotate(20deg); } 70% { transform: translateX(20%) rotate(-20deg); } 100% { transform: translateX(0); } }
  .mo41-curtain { position: absolute; top: 0; width: 50%; height: 100%; }
  .mo41-curtain.l { left: 0; animation: mo41-curt-l 0.6s ease-in-out 0.2s both, mo41-curt-l-c 0.4s ease-in-out 3.8s forwards; }
  .mo41-curtain.r { right: 0; animation: mo41-curt-r 0.6s ease-in-out 0.2s both, mo41-curt-r-c 0.4s ease-in-out 3.8s forwards; }
  .mo41-curtain::before { content: ""; position: absolute; top: 50%; width: 200%; height: 300%; transform: translateY(-50%); background-color: rgba(166, 172, 255, 0.9); backdrop-filter: blur(10px); }
  .mo41-curtain.l::before { right: 0; animation: mo41-curt-rot-l 0.6s ease-in-out 0.2s both, mo41-curt-rot-l-c 0.4s ease-in-out 3.8s forwards; }
  .mo41-curtain.r::before { left: 0; animation: mo41-curt-rot-r 0.6s ease-in-out 0.2s both, mo41-curt-rot-r-c 0.4s ease-in-out 3.8s forwards; }
  @keyframes mo41-curt-l { from { transform: translateX(0); } 60% { transform: translateX(-35%); } to { transform: translateX(-30%); } }
  @keyframes mo41-curt-l-c { from { transform: translateX(-30%); } to { transform: translateX(0); } }
  @keyframes mo41-curt-r { from { transform: translateX(0); } 60% { transform: translateX(35%); } to { transform: translateX(30%); } }
  @keyframes mo41-curt-r-c { from { transform: translateX(30%); } to { transform: translateX(0); } }
  @keyframes mo41-curt-rot-l { from { transform: translateY(-50%) rotate(0); } 60% { transform: translateY(-50%) rotate(10deg); } to { transform: translateY(-50%) rotate(8deg); } }
  @keyframes mo41-curt-rot-l-c { from { transform: translateY(-50%) rotate(8deg); } to { transform: translateY(-50%) rotate(0); } }
  @keyframes mo41-curt-rot-r { from { transform: translateY(-50%) rotate(0); } 60% { transform: translateY(-50%) rotate(-10deg); } to { transform: translateY(-50%) rotate(-8deg); } }
  @keyframes mo41-curt-rot-r-c { from { transform: translateY(-50%) rotate(-8deg); } to { transform: translateY(-50%) rotate(0); } }
  .mo41-spot-c1 { position: absolute; bottom: 50px; left: 15%; width: 80px; }
  .mo41-spot-c2 { position: absolute; bottom: 50px; right: 10%; width: 80px; }

  .mo41-pin { position: absolute; top: 0; width: 23px; height: 23px; transform: translate(-50%, -50%); animation: mo41-pin 1.5s ease-in-out calc(0s + var(--d, 0s)) both; }
  .mo41-pin.a { --d: 0.2s; left: 30%; }
  .mo41-pin.b { right: 30%; transform: translate(50%, -50%); }
  .mo41-pin::before { content: ""; display: block; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 15px; height: 15px; background-color: #A6ACFF; border-radius: 50%; }
  .mo41-pin-drop { position: absolute; inset: 0; transform: translate(0%, 100%); animation: mo41-pin-drop 1.5s ease-in-out calc(var(--d, 0s)) both; }
  .mo41-pin-drop::before { content: ""; display: block; position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 15px; height: 15px; background-color: var(--pcol, #C7CBFF); border-radius: 50%; }
  @keyframes mo41-pin { 0%, 100% { transform: translate(-50%, -50%) translateX(0); } 30% { transform: translate(-50%, -50%) translateX(-40%); } 70% { transform: translate(-50%, -50%) translateX(40%); } }
  @keyframes mo41-pin-drop { 0%, 100% { transform: translate(0%, 100%) translateX(0); } 30% { transform: translate(0%, 100%) translateX(-40%); } 70% { transform: translate(0%, 100%) translateX(40%); } }
  .mo41-charm { position: absolute; top: 0; left: 50%; transform: translate(-50%, 23px); width: 66px; height: 66px; overflow: hidden; transform-origin: top center; animation: mo41-charm 1.5s ease-in-out 0.4s both; }
  .mo41-charm::after { content: ""; display: block; position: absolute; top: 0; left: 0; width: 100%; height: 100%; background: linear-gradient(to right, rgba(247, 235, 255, 0), rgba(247, 235, 255, 0.5), rgba(247, 235, 255, 0)); animation: mo41-sheen 1s ease-out 0.6s both; }
  @keyframes mo41-charm { 0%, 100% { transform: translate(-50%, 23px) translateX(0); } 30% { transform: translate(-50%, 23px) translateX(-11px) rotate(14deg); } 70% { transform: translate(-50%, 23px) translateX(11px) rotate(-14deg); } }
  @keyframes mo41-sheen { from { transform: translateX(-100%) skewX(-14deg); } to { transform: translateX(101%) skewX(-14deg); } }

  .mo41-tag-stage { position: absolute; inset: 0; transform: translateY(4%); }
  .mo41-tag-wrap { position: absolute; top: 16px; left: 102px; width: 80px; height: 118px; filter: drop-shadow(0 0 8px rgba(138, 158, 255, 0.2)); animation: mo41-tag-in 1.6s ease-in-out 0s both, mo41-tag-out 0.7s ease-in-out 2s forwards; }
  @keyframes mo41-tag-in { 0% { opacity: 0; transform: translate(-150%, -60%) rotate(20deg); } 10% { opacity: 1; } 25% { transform: translate(50%, 10%) rotate(-10deg); } 50% { transform: translate(-20%, -5%) rotate(5deg); } 75% { transform: translate(5%, 2%) rotate(-2.5deg); } 100% { opacity: 1; transform: translate(0, 0) rotate(0deg); } }
  @keyframes mo41-tag-out { from { transform: translateY(0); } 40% { transform: translateY(20%); } to { transform: translateY(-140%); } }
  .mo41-tag-string { position: absolute; top: 0; left: 50%; transform: translateX(-50%); width: 5px; height: 100%; background-color: #D49C9C; border-radius: 999px; transform-origin: center bottom; }
  .mo41-tag-leaf { position: absolute; top: 0; left: 0; width: 100%; height: 100%; transform-origin: center 18px; animation: mo41-tag-swing 1.6s ease-in-out var(--td, 0s) both; }
  .mo41-tag-leaf.l2 { --td: 0.3s; opacity: 0.8; }
  .mo41-tag-leaf.l3 { --td: 0.2s; }
  @keyframes mo41-tag-swing { 0% { transform: rotate(80deg); } 25% { transform: rotate(-30deg); } 50% { transform: rotate(10deg); } 75% { transform: rotate(-5deg); } 100% { transform: rotate(0deg); } }

  .mo41-mag-stage { position: absolute; inset: 0; transform: translateY(-5%); }
  .mo41-recoil { position: absolute; inset: 0; transform-origin: bottom center; animation: mo41-recoil 0.5s ease-in-out 2.55s both; }
  @keyframes mo41-recoil { 0%, 60%, 100% { transform: translateY(0); } 40% { transform: translateY(-6%) rotate(-4deg); } 80% { transform: translateY(-2.5%) rotate(2deg); } }
  .mo41-mag-slot { position: absolute; top: 50%; width: 90px; height: 75px; }
  .mo41-mag-slot.l { right: 50%; transform: translate(0%, -50%); }
  .mo41-mag-slot.r { --delay: 0.08s; left: 50%; transform: translate(0%, -50%) scaleX(-1); }
  .mo41-mag-body { position: absolute; inset: 0; transform-origin: bottom right; animation: mo41-mag-in 0.6s ease-in-out calc(0.2s + var(--delay, 0s)) both, mo41-mag-creep 1.6s ease-in 1s forwards, mo41-mag-snap 0.1s ease-out 2.5s forwards, mo41-mag-out 0.65s ease-in-out 3.7s forwards; }
  @keyframes mo41-mag-in { from { transform: translate(-60%, 20%) rotate(-15deg); } 60% { transform: translate(-40%, -5%) rotate(4deg); } to { transform: translate(-40%, 0%) rotate(0deg); } }
  @keyframes mo41-mag-creep { from { transform: translate(-40%, 0%); } to { transform: translate(-15%, 0%); } }
  @keyframes mo41-mag-snap { from { transform: translate(-15%, 0%); } to { transform: translate(0%, 0%); } }
  @keyframes mo41-mag-out { from { transform: translate(0%, 0%); } 60% { transform: translate(-65%, 20%) rotate(-18deg); } to { transform: translate(-60%, 20%) rotate(-15deg); } }
  .mo41-spark-grp { --delay: 2.3s; position: absolute; left: 50%; width: 6%; display: grid; row-gap: 25px; }
  .mo41-spark-grp.t { top: 50%; transform: translate(-50%, -180%) scaleX(-1) rotate(90deg); }
  .mo41-spark-grp.b { bottom: 50%; transform: translate(-50%, 140%) scaleX(-1) rotate(-90deg); }
  .mo41-spark-bar { width: 100%; height: 10px; border-radius: 999px; overflow: hidden; }
  .mo41-spark-bar.a { transform: rotate(20deg); }
  .mo41-spark-bar.b { transform: rotate(-20deg); }
  .mo41-spark-fill { width: 100%; height: 100%; border-radius: 999px; background-color: #DCDFFF; animation: mo41-spark-wipe 0.7s cubic-bezier(0.76, 0, 0.25, 0.97) var(--delay, 0s) both; }
  @keyframes mo41-spark-wipe { from { transform: translateX(101%); } to { transform: translateX(-101%); } }

  .mo41-win-stage { position: absolute; inset: 0; transform: translateY(4%); }
  .mo41-win-bg { box-sizing: border-box; position: absolute; top: 12px; left: 50%; transform: translate(-50%, 0); width: 172px; height: 118px; background-color: #fff; overflow: hidden; border-radius: 8px; }
  .mo41-win-char { position: absolute; left: 50%; bottom: -8px; width: 88px; transform: translateX(-50%); }
  .mo41-win-frame { box-sizing: border-box; position: absolute; top: 12px; left: 50%; transform: translate(-50%, 0); width: 172px; height: 118px; border: 8px solid #C7CBFF; border-radius: 8px; }
  .mo41-shutter { box-sizing: border-box; position: absolute; top: 0; width: 78px; height: 102px; border: 8px solid #A6ACFF; background-color: rgba(255, 255, 255, 0.5); backdrop-filter: blur(8px); }
  .mo41-shutter::before { content: ""; position: absolute; top: 50%; left: 0; width: 100%; height: 8px; transform: translateY(-50%); background-color: #A6ACFF; }
  .mo41-shutter.l { left: 0; transform-origin: left center; animation: mo41-shut-l-o 0.6s ease-in-out 0.3s both, mo41-shut-l-c 0.4s ease-in-out 2.5s forwards; }
  .mo41-shutter.r { right: 0; transform-origin: right center; animation: mo41-shut-r-o 0.6s ease-in-out 0.3s both, mo41-shut-r-c 0.4s ease-in-out 2.5s forwards; }
  @keyframes mo41-shut-l-o { from { transform: perspective(600px) rotateY(0deg); } 60% { transform: perspective(600px) rotateY(-140deg); } to { transform: perspective(600px) rotateY(-130deg); } }
  @keyframes mo41-shut-l-c { from { transform: perspective(600px) rotateY(-130deg); } to { transform: perspective(600px) rotateY(0deg); } }
  @keyframes mo41-shut-r-o { from { transform: perspective(600px) rotateY(0deg); } 60% { transform: perspective(600px) rotateY(140deg); } to { transform: perspective(600px) rotateY(130deg); } }
  @keyframes mo41-shut-r-c { from { transform: perspective(600px) rotateY(130deg); } to { transform: perspective(600px) rotateY(0deg); } }
  .mo41-win-z { position: absolute; top: 18px; right: 26px; font-size: 13px; font-weight: 900; color: #787CAC; animation: mo41-zzz 2.2s linear 0.4s both; }
  @keyframes mo41-zzz { from, to { opacity: 0; transform: translateY(12px); } 50% { opacity: 1; } }

  .mo41-swap-stage { position: absolute; inset: 0; transform: translateY(3.5%); }
  .mo41-stack { position: absolute; top: 51px; left: 50%; width: 150px; height: 80px; transform: translate(-50%, 0%); }
  .mo41-glass-card { position: absolute; inset: 0; border-radius: 15px; backdrop-filter: blur(5px); }
  .mo41-glass-card.back { background-color: rgba(199, 203, 255, 0.7); animation: mo41-card-back 0.6s ease-in-out 0.9s both; }
  .mo41-glass-card.mid { background-color: rgba(210, 187, 255, 0.7); animation: mo41-card-mid 0.6s ease-in-out 0.8s both; }
  .mo41-glass-card.front { background-color: rgba(179, 184, 255, 0.7); animation: mo41-card-f1 0.6s ease-in-out 0.2s both, mo41-card-f2 0.8s ease-in-out 0.8s forwards, mo41-card-f3 0.6s ease-in-out 1.6s forwards; }
  @keyframes mo41-card-back { from { background-color: rgba(199, 203, 255, 0.7); transform: translateY(-44%) scale(0.66); } 60% { transform: translateY(-22%) scale(0.9); } to { background-color: rgba(210, 187, 255, 0.7); transform: translateY(-22%) scale(0.86); } }
  @keyframes mo41-card-mid { from { background-color: rgba(210, 187, 255, 0.7); transform: translateY(-22%) scale(0.86); } 60% { transform: translateY(0) scale(1.04); } to { background-color: rgba(179, 184, 255, 0.7); transform: translateY(0) scale(1); } }
  @keyframes mo41-card-f1 { from { transform: rotate(0deg); } 60% { transform: translate(-22%, -134%) rotate(-15deg); } to { transform: translate(-20%, -130%) rotate(-15deg); } }
  @keyframes mo41-card-f2 { from { background-color: rgba(179, 184, 255, 0.7); transform: translate(-20%, -130%) rotate(-15deg); z-index: 2; } 60% { transform: translate(-20%, -110%) rotate(-12deg) scale(0.63); z-index: -1; } to { background-color: rgba(199, 203, 255, 0.7); transform: translate(-20%, -110%) rotate(-12deg) scale(0.66); z-index: -1; } }
  @keyframes mo41-card-f3 { from { transform: translate(-20%, -110%) rotate(-12deg) scale(0.66); } 60% { transform: translateY(-40%) scale(0.66); } to { transform: translateY(-44%) scale(0.66); } }
"""
    charm_svg = (
        '<svg viewBox="0 0 66 66" width="66" height="66" style="display:block;">'
        '<rect x="31" y="0" width="4" height="14" rx="2" fill="#C7CBFF"/>'
        '<polygon points="33,12 41,28 58,31 45,42 49,59 33,50 17,59 21,42 8,31 25,28" fill="#A6ACFF"/>'
        '<circle cx="33" cy="36" r="7" fill="#F7EBFF"/></svg>'
    )
    tag_svg = (
        '<svg viewBox="0 0 80 118" width="80" height="118" style="display:block;">'
        '<path d="M18 32 L40 12 L62 32 L66 108 Q66 114 60 114 L20 114 Q14 114 14 108 Z" fill="#C7CBFF"/>'
        '<circle cx="40" cy="24" r="5" fill="#F7EBFF"/></svg>'
    )
    tag_svg2 = (
        '<svg viewBox="0 0 80 118" width="80" height="118" style="display:block;">'
        '<path d="M18 32 L40 12 L62 32 L66 108 Q66 114 60 114 L20 114 Q14 114 14 108 Z" fill="#A6ACFF"/>'
        '<circle cx="40" cy="24" r="5" fill="#F7EBFF"/></svg>'
    )
    mag_svg = (
        '<svg viewBox="0 0 90 75" width="90" height="75" style="display:block;">'
        '<path d="M80 16 H36 A22 22 0 0 0 36 59 H80" fill="none" stroke="#A6ACFF" stroke-width="18" stroke-linecap="butt"/>'
        '<rect x="68" y="7" width="14" height="18" rx="2" fill="#C7CBFF"/>'
        '<rect x="68" y="50" width="14" height="18" rx="2" fill="#787CAC"/></svg>'
    )
    cells = [
        '<div class="mo-cell mo41-cell" data-period="4400"><div class="mo-mount">'
        '<div class="mo41-beam-wrap"><div class="mo41-beam"></div></div>'
        + _mo_geo_char("mo41-spot-c1", "", "#787CAC", "#f1f1f1", "#f5f5f5")
        + _mo_geo_char("mo41-spot-c2", "", "#787CAC", "#f1f1f1", "#f5f5f5")
        + '<div class="mo41-curtain l"></div><div class="mo41-curtain r"></div>'
        '</div><div class="mo-label mo41-label">スポットライト</div></div>',

        '<div class="mo-cell mo41-cell" data-period="2300"><div class="mo-mount">'
        '<div class="mo41-pin a"><div class="mo41-pin-drop" style="--pcol:#C7CBFF;"></div></div>'
        '<div class="mo41-pin b"><div class="mo41-pin-drop" style="--pcol:#C7CBFF;"></div></div>'
        f'<div class="mo41-charm">{charm_svg}</div>'
        '</div><div class="mo-label mo41-label">飾り</div></div>',

        '<div class="mo-cell mo41-cell" data-period="2900"><div class="mo-mount"><div class="mo41-tag-stage">'
        '<div class="mo41-tag-wrap"><div class="mo41-tag-string"></div>'
        f'<div class="mo41-tag-leaf l1">{tag_svg}</div>'
        f'<div class="mo41-tag-leaf l2">{tag_svg2}</div>'
        f'<div class="mo41-tag-leaf l3">{tag_svg}</div>'
        '</div></div></div><div class="mo-label mo41-label">タグ</div></div>',

        '<div class="mo-cell mo41-cell" data-period="4500"><div class="mo-mount"><div class="mo41-mag-stage">'
        '<div class="mo41-recoil">'
        f'<div class="mo41-mag-slot l"><div class="mo41-mag-body">{mag_svg}</div></div>'
        f'<div class="mo41-mag-slot r"><div class="mo41-mag-body">{mag_svg}</div></div>'
        '<div class="mo41-spark-grp t"><div class="mo41-spark-bar a"><div class="mo41-spark-fill"></div></div><div class="mo41-spark-bar b"><div class="mo41-spark-fill"></div></div></div>'
        '<div class="mo41-spark-grp b"><div class="mo41-spark-bar a"><div class="mo41-spark-fill"></div></div><div class="mo41-spark-bar b"><div class="mo41-spark-fill"></div></div></div>'
        '</div></div></div><div class="mo-label mo41-label">磁石</div></div>',

        '<div class="mo-cell mo41-cell" data-period="3500"><div class="mo-mount"><div class="mo41-win-stage">'
        '<div class="mo41-win-bg">'
        + _mo_geo_char("mo41-win-char", "", "#787CAC", "#f1f1f1", "#f5f5f5", sleep=True)
        + '<div class="mo41-win-z">Z z</div></div>'
        '<div class="mo41-win-frame"><div class="mo41-shutter l"></div><div class="mo41-shutter r"></div></div>'
        '</div></div><div class="mo-label mo41-label">窓</div></div>',

        '<div class="mo-cell mo41-cell" data-period="2200"><div class="mo-mount"><div class="mo41-swap-stage">'
        '<div class="mo41-stack">'
        '<div class="mo41-glass-card back"></div>'
        '<div class="mo41-glass-card mid"></div>'
        '<div class="mo41-glass-card front"></div>'
        '</div></div></div><div class="mo-label mo41-label">入れ替え</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo41-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("41", "Clocks: 4400 / 2300 / 2900 / 4500 / 3500 / 2200 ms")
    )
    return _sig_section(
        "six lavender frosted-glass &amp; swinging toys",
        "Independent remount clocks with pin-hole pivots (center 18px), 3D perspective shutters, and backdrop-filter blur(5px–10px) layers.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_32(tok):
    css = MO_GRID_CSS + """
  .mo32-stage { background-color: #FFFFFF; }
  .mo32-cell { position: absolute; width: 264px; height: 211px; border-radius: 30px; overflow: hidden; transform: translateZ(0); background-color: #FFFFFF; box-shadow: 0 2px 16px rgba(0, 0, 0, 0.06); }
  .mo32-c1 { top: 98px; left: 44px; }
  .mo32-c2 { top: 98px; right: 44px; }
  .mo32-c3 { bottom: 98px; left: 44px; }
  .mo32-c4 { bottom: 97px; right: 44px; }

  .mo32-pair-fig { position: absolute; top: 50%; width: 120px; }
  .mo32-pair-fig.a { left: 52%; transform: translate(0%, -32%); color: #aaaaaa; }
  .mo32-pair-fig.b { right: 52%; transform: translate(0%, -32%) scaleX(-1); color: #999999; }
  .mo32-pair-fig.a .mo-geo-body { animation: mo32-breath 1s ease-in-out 0s infinite, mo32-shift 3s ease-in-out 0.1s both; }
  .mo32-pair-fig.b .mo-geo-body { animation: mo32-breath 1s ease-in-out 0s infinite, mo32-shift 3s ease-in-out 0.2s both; }
  @keyframes mo32-breath { from, to { transform: scale(1, 1); } 50% { transform: scale(1.04, 1.025); } }
  @keyframes mo32-shift { from, to { translate: 0 0; } 50% { translate: -4% 0; } }
  .mo32-heart-wrap { position: absolute; top: 50%; left: 50%; width: 60px; height: 60px; transform: translate(-50%, -120%); animation: mo32-heart-fly 2s linear 0.6s both; }
  .mo32-heart-inner { width: 100%; height: 100%; transform-origin: center bottom; animation: mo32-heart-pop 0.55s ease-in-out 0.8s both; }
  @keyframes mo32-heart-fly { from { opacity: 0; left: 50%; transform: translate(-50%, -80%); } 20%, 80% { opacity: 1; } 50% { left: 52%; } to { opacity: 0; left: 50%; transform: translate(-50%, -150%); } }
  @keyframes mo32-heart-pop { from { transform: scale(0.8, 0.8); opacity: 0; } 50% { transform: scale(1.3, 1.15); opacity: 0.6; } to { transform: scale(1, 1); opacity: 0.6; } }

  .mo32-story-copy { position: absolute; top: 84px; left: 0; width: 100%; height: 16.5px; }
  .mo32-story-copy div { position: absolute; top: 0; left: 0; width: 100%; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 15px; font-weight: 800; line-height: 1.1; text-align: center; color: #999999; animation: mo32-fade-in 0.4s linear var(--delay, 1000s) both, mo32-fade-out 0.4s linear calc(1.4s + var(--delay, 1000s)) forwards; }
  .mo32-story-copy div:nth-child(1) { --delay: 0.2s; }
  .mo32-story-copy div:nth-child(2) { --delay: 2.2s; }
  .mo32-story-copy div:nth-child(3) { --delay: 4.2s; }
  .mo32-story-copy div:nth-child(4) { --delay: 6.2s; }
  @keyframes mo32-fade-in { from { opacity: 0; } to { opacity: 1; } }
  @keyframes mo32-fade-out { from { opacity: 1; } to { opacity: 0; } }
  .mo32-track { position: absolute; left: 50%; bottom: 84px; transform: translateX(-50%); width: 80px; height: 15px; border-radius: 999px; overflow: hidden; background-color: #E0E0E0; }
  .mo32-bar-fill { width: 0; height: 100%; border-radius: 999px; background-color: #AAAAAA; animation: mo32-b1 0.7s ease-in-out 0.2s both, mo32-b2 0.7s ease-in-out 2.2s forwards, mo32-b3 0.7s ease-in-out 4.2s forwards, mo32-b4 0.7s ease-in-out 6.2s forwards, mo32-b5 0.5s ease-in-out 8.2s forwards; }
  @keyframes mo32-b1 { from { width: 0; } to { width: 25%; } }
  @keyframes mo32-b2 { from { width: 25%; } to { width: 50%; } }
  @keyframes mo32-b3 { from { width: 50%; } to { width: 75%; } }
  @keyframes mo32-b4 { from { width: 75%; } to { width: 100%; } }
  @keyframes mo32-b5 { from { width: 100%; } to { width: 0; } }
  .mo32-peek { position: absolute; width: 120px; overflow: visible; }
  .mo32-peek.p1 { --delay: 0.2s; right: -24px; bottom: -4px; transform: rotate(-20deg); }
  .mo32-peek.p2 { --delay: 2.2s; left: -24px; top: -4px; transform: rotate(-200deg); }
  .mo32-peek.p3 { --delay: 4.2s; left: -24px; bottom: -4px; transform: rotate(20deg) scaleX(-1); }
  .mo32-peek.p4 { --delay: 6.2s; right: -24px; top: -4px; transform: rotate(200deg) scaleX(-1); }
  .mo32-peek.p5 { --delay: 6.25s; right: -24px; bottom: -4px; transform: rotate(-20deg); }
  .mo32-peek.p6 { --delay: 6.3s; left: -24px; top: -4px; transform: rotate(-200deg); }
  .mo32-peek.p7 { --delay: 6.35s; left: -24px; bottom: -4px; transform: rotate(20deg) scaleX(-1); }
  .mo32-peek-anim { transform-origin: 50% 90%; animation: mo32-peek-in 0.7s ease-in-out var(--delay, 0s) both, mo32-peek-out 0.5s ease-in-out calc(1.4s + var(--delay, 0s)) forwards; }
  @keyframes mo32-peek-in { from { transform: translateY(82%) scale(1.3, 0.9); } 60% { transform: translateY(-5%) scale(0.9, 1.06); } to { transform: translateY(0) scale(1, 1); } }
  @keyframes mo32-peek-out { from { transform: translateY(0) scale(1, 1); } 60% { transform: translateY(-8%) scale(0.92, 1.1); } to { transform: translateY(82%) scale(1.3, 0.9); } }

  .mo32-flower-box { position: absolute; top: 50%; left: 50%; width: 105px; aspect-ratio: 105 / 164; transform-origin: bottom left; transform: translate(-110%, -50%) scale(0.95); }
  .mo32-stem { position: absolute; bottom: 0; left: 47.65%; width: 4.7%; height: 65.8%; border-radius: 999px; }
  .mo32-stem::before { content: ""; position: absolute; bottom: 0; left: 0; width: 100%; height: 0; background-color: #AAAAAA; border-radius: 999px; animation: mo32-st1 0.4s ease-in-out 0s both, mo32-st2 0.3s ease-in-out 1.6s forwards, mo32-st3 0.6s ease-in-out 3.2s forwards; }
  @keyframes mo32-st1 { from { height: 0; } to { height: 37%; } }
  @keyframes mo32-st2 { from { height: 37%; } to { height: 100%; } }
  @keyframes mo32-st3 { from { height: 100%; } to { height: 0%; } }
  .mo32-leaf { position: absolute; bottom: 17.6%; width: 48.5%; }
  .mo32-leaf.l { left: 2%; transform-origin: 100% 87%; animation: mo32-ll-in 0.8s ease-in-out 0.4s both, mo32-ll-out 0.3s ease-in-out 3.3s forwards; }
  .mo32-leaf.r { right: 2%; transform-origin: 0% 87%; animation: mo32-lr-in 0.8s ease-in-out 0.3s both, mo32-lr-out 0.3s ease-in-out 3.2s forwards; }
  @keyframes mo32-ll-in { from { transform: scale(0) rotate(-50deg) skewX(-10deg); } 50% { transform: scale(1.1) rotate(10deg) skewX(4deg); } to { transform: scale(1); } }
  @keyframes mo32-ll-out { from { transform: scale(1); } to { transform: scale(0) rotate(-50deg) skewX(-10deg); } }
  @keyframes mo32-lr-in { from { transform: scale(0) rotate(80deg) skewX(-5deg); } 50% { transform: scale(1.05) rotate(5deg) skewX(2deg); } to { transform: scale(0.95) rotate(20deg); } }
  @keyframes mo32-lr-out { from { transform: scale(0.95) rotate(20deg); } to { transform: scale(0) rotate(80deg) skewX(-5deg); } }
  .mo32-blossom { position: absolute; top: 0; left: 10%; width: 80%; animation: mo32-bl-in 0.7s ease-in-out 1.85s both, mo32-bl-out 0.4s ease-in-out 3s forwards; }
  @keyframes mo32-bl-in { from { transform: scale(0) rotate(-30deg); } 50% { transform: scale(1.1) rotate(5deg); } to { transform: scale(1); } }
  @keyframes mo32-bl-out { from { transform: scale(1); } to { transform: scale(0) rotate(-30deg); } }
  .mo32-fcenter { position: absolute; top: 21%; left: 39%; width: 22.8%; aspect-ratio: 1; border-radius: 50%; background-color: #AAAAAA; animation: mo32-fc-in 0.7s ease-in-out 1.95s both, mo32-fc-out 0.4s ease-in-out 3s forwards; }
  @keyframes mo32-fc-in { from { transform: scale(0); } 50% { transform: scale(1.1); } to { transform: scale(1); } }
  @keyframes mo32-fc-out { from { transform: scale(1); } to { transform: scale(0); } }
  .mo32-flower-char { position: absolute; top: 50%; left: 50%; width: 120px; transform: translate(0%, -10%); }

  .mo32-swing-box { position: absolute; top: 0; left: 72px; width: 120px; height: 163px; transform-origin: top center; animation: mo32-swing 1.5s ease-in-out 0s infinite alternate; }
  @keyframes mo32-swing { from { transform: translate(15%, -4%) rotate(-7deg) scale(0.9); } to { transform: translate(-10%, 0) rotate(5deg) scale(1.04); } }
  .mo32-rope { position: absolute; bottom: 0; width: 6px; height: 200%; background-color: #D9D9D9; }
  .mo32-rope.l { left: 5px; z-index: 1; }
  .mo32-rope.r { right: 5px; z-index: 2; }
  .mo32-seat { position: absolute; bottom: 0; left: 0; width: 100%; height: 15px; background-color: #AAAAAA; border-radius: 5px; z-index: 2; }
  .mo32-swing-char { position: absolute; bottom: 12px; left: 50%; width: 115px; transform: translate(-50%, 0); z-index: 1; }
  .mo32-notes { position: absolute; top: 46px; left: -30px; font-size: 20px; font-weight: 900; color: #AAAAAA; }
  .mo32-notes span { display: inline-block; animation: mo32-note 2s linear both; }
  .mo32-notes span:nth-child(1) { animation-delay: 0.9s; }
  .mo32-notes span:nth-child(2) { animation-delay: 0.5s; }
  @keyframes mo32-note { from, to { opacity: 0; } 50% { opacity: 1; } from { transform: translateY(15px); } to { transform: translateY(0px); } }
  .mo32-shadow { position: absolute; bottom: 50px; left: 120px; width: 60px; aspect-ratio: 1 / 0.6; background-color: #E0E0E0; border-radius: 100%; filter: blur(4px); animation: mo32-shadow 3s ease-in-out 0s infinite; }
  @keyframes mo32-shadow { from, to { transform: translate(40%, 0%) scale(1.6); opacity: 1; } 50% { transform: translate(-110%, 140%) scale(2.5); opacity: 0.6; } }

  .mo32-bottom-wrap { position: absolute; bottom: 0; left: 50%; transform: translate(-50%, 50%); width: 140px; height: 140px; cursor: pointer; }
  .mo32-bottom-wrap .mo-geo-body { animation: mo32-bot-breath 2s ease-in-out 0s infinite; }
  .mo32-bottom-wrap .mo-geo-ear-l { transform-origin: 36px 26px; animation: mo32-bot-el 0.4s ease-in-out 0.5s 2 both; }
  .mo32-bottom-wrap .mo-geo-ear-r { transform-origin: 64px 26px; animation: mo32-bot-er 0.4s ease-in-out 0.5s 2 both; }
  .mo32-bottom-wrap .mo-geo-eye { animation: mo32-bot-blink 0.4s ease-in-out 1s both; }
  @keyframes mo32-bot-breath { from, to { transform: scale(1, 1); } 50% { transform: scale(1.05, 1.02); } }
  @keyframes mo32-bot-el { from, to { transform: rotate(0deg); } 50% { transform: rotate(-14deg) scale(1.18); } }
  @keyframes mo32-bot-er { from, to { transform: rotate(0deg); } 50% { transform: rotate(14deg) scale(1.18); } }
  @keyframes mo32-bot-blink { from, to { transform: scale(1, 1); } 50% { transform: scale(1.4, 0.2); } }
"""
    heart_svg = (
        '<svg viewBox="0 0 60 60" width="60" height="60" style="display:block;">'
        '<path d="M30 50 C14 38 6 28 6 18 A13 13 0 0 1 30 14 A13 13 0 0 1 54 18 C54 28 46 38 30 50 Z" fill="#AAAAAA"/>'
        '</svg>'
    )
    leaf_l = '<svg viewBox="0 0 60 36" width="100%" style="display:block;"><path d="M58 32 Q22 34 6 8 Q36 2 58 32 Z" fill="#AAAAAA"/></svg>'
    leaf_r = '<svg viewBox="0 0 60 36" width="100%" style="display:block;"><path d="M2 32 Q38 34 54 8 Q24 2 2 32 Z" fill="#AAAAAA"/></svg>'
    petals_svg = (
        '<svg viewBox="0 0 100 100" width="100%" style="display:block;">'
        + "".join(
            f'<ellipse cx="50" cy="24" rx="13" ry="20" fill="#E0E0E0" transform="rotate({a} 50 50)"/>'
            for a in (0, 60, 120, 180, 240, 300)
        )
        + '</svg>'
    )
    peeks = "".join(
        f'<div class="mo32-peek p{i}"><div class="mo32-peek-anim">'
        + _mo_geo_char("", "width:120px;", "#AAAAAA", "#f1f1f1", "#f5f5f5", tail=False)
        + '</div></div>'
        for i in range(1, 8)
    )
    cells = [
        '<div class="mo-cell mo32-cell mo32-c1" data-period="4000"><div class="mo-mount">'
        f'<div class="mo32-heart-wrap"><div class="mo32-heart-inner">{heart_svg}</div></div>'
        + _mo_geo_char("mo32-pair-fig a", "", "#AAAAAA", "#f1f1f1", "#f5f5f5")
        + _mo_geo_char("mo32-pair-fig b", "", "#999999", "#f1f1f1", "#f5f5f5")
        + '</div></div>',

        '<div class="mo-cell mo32-cell mo32-c2" data-period="8800"><div class="mo-mount">'
        '<div class="mo32-story-copy"><div>読み込み中</div><div>あと半分</div><div>もうちょっと</div><div>完了！</div></div>'
        '<div class="mo32-track"><div class="mo32-bar-fill"></div></div>'
        + peeks + '</div></div>',

        '<div class="mo-cell mo32-cell mo32-c3" data-period="4300"><div class="mo-mount">'
        '<div class="mo32-flower-box">'
        '<div class="mo32-stem"></div>'
        f'<div class="mo32-leaf l">{leaf_l}</div>'
        f'<div class="mo32-leaf r">{leaf_r}</div>'
        f'<div class="mo32-blossom">{petals_svg}</div>'
        '<div class="mo32-fcenter"></div>'
        '</div>'
        + _mo_geo_char("mo32-flower-char", "", "#AAAAAA", "#f1f1f1", "#f5f5f5")
        + '</div></div>',

        '<div class="mo-cell mo32-cell mo32-c4" data-period="3000"><div class="mo-mount">'
        '<div class="mo32-shadow"></div>'
        '<div class="mo32-swing-box">'
        '<div class="mo32-rope l"></div><div class="mo32-rope r"></div>'
        + _mo_geo_char("mo32-swing-char", "", "#AAAAAA", "#f1f1f1", "#f5f5f5")
        + '<div class="mo32-seat"></div>'
        '<div class="mo32-notes"><span>♪</span><span>♪</span></div>'
        '</div></div></div>',
    ]
    bottom_fig = (
        '<div class="mo32-bottom-wrap" data-period="2000"><div class="mo-mount">'
        + _mo_geo_char("", "width:140px;", "#CCCCCC", "#f1f1f1", "#fff", tail=False)
        + '</div></div>'
    )
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo32-stage">'
        + "".join(cells) + bottom_fig +
        '</div></div>'
        + _mo_stage_footer("32", "8.8s story &amp; clocks: 4000 / 8800 / 4300 / 3000 / 2000 ms")
    )
    return _sig_section(
        "an 8.8s 4-beat monochrome loading story",
        "Absolute 264×211px cards on a 640×640 stage with translateZ(0) corner clipping and 0.2s / 2.2s / 4.2s / 6.2s / 8.2s progress beats.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_42(tok):
    css = MO_GRID_CSS + """
  .mo42-stage { background-color: #FFF2F2; }
  .mo42-cell { background-color: #FFEBEB; border-radius: 25px; }
  .mo42-label { color: #FF97AD; }

  .mo42-bunting-arc { position: absolute; top: 8px; left: 50%; transform: translateX(-50%); display: grid; place-content: center; grid-auto-flow: column; }
  .mo42-flag { position: relative; width: 60px; height: 45px; }
  .mo42-flag:nth-child(1) { --d: 0.6s; transform-origin: right top; transform: translateY(-11px) rotate(20deg); }
  .mo42-flag:nth-child(2) { --d: 0.5s; transform-origin: right top; transform: rotate(10deg); }
  .mo42-flag:nth-child(3) { --d: 0.4s; }
  .mo42-flag:nth-child(4) { --d: 0.3s; transform-origin: left top; transform: rotate(-10deg); }
  .mo42-flag:nth-child(5) { --d: 0.2s; transform-origin: left top; transform: translateY(-11px) rotate(-20deg); }
  .mo42-flag-fill { position: absolute; inset: 0; animation: mo42-flag-wipe 1s ease-in-out var(--d, 0s) both; }
  @keyframes mo42-flag-wipe { from { clip-path: polygon(0 0, 100% 0, 100% 0%); } 30% { clip-path: polygon(0 0, 100% 0, 20% 90%); } 70% { clip-path: polygon(0 0, 100% 0, 65% 65%); } to { clip-path: polygon(0 0, 100% 0, 50% 80%); } }
  .mo42-bot-char { position: absolute; bottom: 2px; left: 50%; transform: translateX(-45%); width: 70px; }

  .mo42-locker { position: absolute; inset: 0; background-color: #FFA3B7; border-radius: 25px; display: grid; place-content: center; gap: 8px; grid-template-columns: repeat(2, 110px); grid-template-rows: repeat(2, 77px); }
  .mo42-locker-cell { position: relative; width: 110px; height: 77px; background-color: #FFEBEB; border-radius: 6px; }
  .mo42-locker-cell:nth-child(2) { --d: 0.2s; }
  .mo42-locker-cell:nth-child(3) { --d: 4.2s; }
  .mo42-locker-cell:nth-child(4) { --d: 8.2s; }
  .mo42-locker-cell:nth-child(1) { --d: 12.2s; }
  .mo42-door { position: absolute; top: 0; right: 0; width: 100%; height: 100%; background-color: #FFBECC; border: 4px solid #FFEBEB; border-radius: 6px; filter: drop-shadow(2px 2px 3px #FF8AA3); animation: mo42-knock 0.5s ease-in-out calc(0s + var(--d, 0s)) 2 both, mo42-door-open 0.6s ease-in-out calc(1s + var(--d, 0s)) forwards, mo42-door-close 0.4s ease-in-out calc(3s + var(--d, 0s)) forwards; }
  .mo42-door-back { position: absolute; top: 4px; left: 4px; width: 40%; height: calc(100% - 8px); background-color: #FFCFD9; border-radius: 3px; opacity: 0; animation: mo42-back-on 0.1s ease-in-out calc(1.15s + var(--d, 0s)) both, mo42-back-on 0.1s ease-in-out calc(3.15s + var(--d, 0s)) reverse forwards; }
  @keyframes mo42-knock { from, 60%, to { transform: scale(1, 1); } 30% { transform: scale(1.06, 1.1) skewX(-0.5deg); } }
  @keyframes mo42-door-open { from { transform-origin: right center; z-index: 1; transform: perspective(600px) rotateY(0deg); } 60% { transform: perspective(600px) rotateY(160deg); } to { transform-origin: right center; z-index: 1; transform: perspective(600px) rotateY(150deg); } }
  @keyframes mo42-door-close { from { transform-origin: right center; transform: perspective(600px) rotateY(150deg); z-index: 1; } to { transform-origin: right center; transform: perspective(600px) rotateY(0deg); z-index: 0; } }
  @keyframes mo42-back-on { from { opacity: 0; } to { opacity: 1; } }
  .mo42-locker-guest { position: absolute; bottom: 2px; left: 50%; transform: translateX(-50%); width: 58px; }

  .mo42-dh-wrap { --size: 32px; position: absolute; inset: 0; transform: scale(1.16); }
  .mo42-dh-left { position: absolute; top: 45%; left: 32%; transform: translate(-50%, -50%) rotate(-45deg); width: var(--size); height: var(--size); }
  .mo42-dh-curtains { position: absolute; inset: 0; overflow: hidden; }
  .mo42-dh-seg { position: absolute; inset: 0; }
  .mo42-dh-seg.s1 { --color: #FFBECC; --d2: 3s; transform: rotate(-90deg); }
  .mo42-dh-seg.s2 { --color: #D49C9C; --delay: 0.2s; --d2: 2.7s; }
  .mo42-dh-seg.s3 { --color: #FFA3B7; --delay: 0.4s; --d2: 2.4s; transform: rotate(90deg); }
  .mo42-dh-seg::before, .mo42-dh-seg::after { content: ""; display: block; position: absolute; top: 0; width: 50%; height: 100%; background-color: var(--color); }
  .mo42-dh-seg::before { left: 0; animation: mo42-dh-top 0.3s ease-in-out calc(0s + var(--delay, 0s)) both, mo42-dh-top 0.3s ease-in-out calc(var(--d2, 0s) + 0.2s) reverse forwards; }
  .mo42-dh-seg::after { right: 0; animation: mo42-dh-bot 0.3s ease-in-out calc(0.2s + var(--delay, 0s)) both, mo42-dh-bot 0.3s ease-in-out calc(var(--d2, 0s)) reverse forwards; }
  @keyframes mo42-dh-top { from { transform: translateY(-100%); border-radius: 0 0 16px 16px; } to { transform: translateY(0); border-radius: 0; } }
  @keyframes mo42-dh-bot { from { transform: translateY(100%); border-radius: 16px 16px 0 0; } to { transform: translateY(0); border-radius: 0; } }
  .mo42-dh-flap1 { position: absolute; inset: 0; transform: translateY(-100%); }
  .mo42-dh-flap1::before { content: ""; display: block; position: absolute; inset: 0; background-color: #FFBECC; transform-origin: left bottom; animation: mo42-flap1-in 0.6s ease-in-out 1s both, mo42-flap1-out 0.3s ease-in-out 2s forwards; }
  .mo42-dh-flap2 { position: absolute; inset: 0; transform: translateX(100%); }
  .mo42-dh-flap2::before { content: ""; display: block; position: absolute; inset: 0; background-color: #D49C9C; transform-origin: left bottom; animation: mo42-flap2-in 0.6s ease-in-out 1.2s both, mo42-flap2-out 0.3s ease-in-out 2.2s forwards; }
  @keyframes mo42-flap1-in { from { opacity: 0; transform: rotate(90deg); } 10% { opacity: 1; } 50% { transform: rotate(0deg); } 75% { transform: rotate(8deg); } to { opacity: 1; transform: rotate(0deg); } }
  @keyframes mo42-flap1-out { from { opacity: 1; transform: rotate(0deg); } 90% { opacity: 1; } to { opacity: 0; transform: rotate(90deg); } }
  @keyframes mo42-flap2-in { from { opacity: 0; transform: rotate(-90deg); } 10% { opacity: 1; } 50% { transform: rotate(0deg); } 75% { transform: rotate(-8deg); } to { opacity: 1; transform: rotate(0deg); } }
  @keyframes mo42-flap2-out { from { opacity: 1; transform: rotate(0deg); } 90% { opacity: 1; } to { opacity: 0; transform: rotate(-90deg); } }
  .mo42-dh-right { position: absolute; top: 55%; right: 32%; transform: translate(50%, -50%) rotate(-45deg); width: var(--size); height: var(--size); }
  .mo42-dh-grid { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(2, 1fr); }
  .mo42-dh-grid div { width: 100%; height: 100%; animation: mo42-tile-in 0.5s ease-in-out var(--d, 0s) both, mo42-tile-out 0.3s ease-in-out calc(0.5s + var(--d2, 2.2s)) forwards; }
  @keyframes mo42-tile-in { from { transform: scale(0) rotate(45deg); } 50% { transform: scale(1.35); } to { transform: scale(1); } }
  @keyframes mo42-tile-out { from { transform: scale(1); } to { transform: scale(0) rotate(45deg); } }

  .mo42-ribbon-wrap { --diff: 22px; position: absolute; inset: 0; animation: mo42-rib-exit 0.8s ease-in-out 2.6s both; }
  @keyframes mo42-rib-exit { from { transform: translateY(0); } 40% { transform: translateY(11px); } to { transform: translateY(-101%); } }
  .mo42-ribbon-strip { position: absolute; top: calc(var(--diff) * -0.5); right: 119px; width: 80px; height: calc(172px + var(--diff) * 0.5); background-color: #D49C9C; clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - var(--diff)), 0 100%); animation: mo42-rib-drop 0.8s ease-in-out 0s both; }
  .mo42-ribbon-strip::before, .mo42-ribbon-strip::after { content: ""; display: block; position: absolute; top: 0; width: 3px; height: 100%; background-color: #FFEBEB; }
  .mo42-ribbon-strip::before { left: 6px; }
  .mo42-ribbon-strip::after { right: 6px; }
  @keyframes mo42-rib-drop { from { transform: translateY(-101%); } 60% { transform: translateY(calc(var(--diff) * 0.5)); } to { transform: translateY(0); } }
  .mo42-seal { position: absolute; top: 29px; right: 105px; width: 107px; height: 107px; box-sizing: border-box; background-color: #FFBECC; border: 6px solid #fff; border-radius: 50%; filter: drop-shadow(0 8px 10px rgba(255, 138, 163, 0.30)); animation: mo42-seal-in 0.6s ease-in-out 1.7s both, mo42-seal-bob 0.8s ease-in-out 2.7s forwards; }
  @keyframes mo42-seal-in { from { opacity: 0; transform: scale(1.2); } 30% { opacity: 1; } 50% { transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
  @keyframes mo42-seal-bob { from, to { transform: translateY(0); } 50% { transform: translateY(10px); } }
  .mo42-label-ribbon { top: 81px; right: 34px; left: auto; bottom: auto; transform: none; }

  .mo42-pin-dot { position: absolute; top: 4px; left: 50%; transform: translateX(-50%); width: 8px; height: 8px; background-color: #A1857E; border-radius: 50%; z-index: 2; }
  .mo42-lantern { position: absolute; top: 8px; left: 50%; width: 95px; height: 123px; transform-origin: top center; transform: translate(-50%, 0); animation: mo42-lant-sway 2s ease-in-out 0s infinite; }
  @keyframes mo42-lant-sway { from, to { transform: translate(-51%, 0%) rotate(5deg); } 50% { transform: translate(-49%, 0%) rotate(-5deg); } }
  .mo42-lant-halo { position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 260px; height: 260px; border-radius: 50%; background: radial-gradient(circle, rgba(255, 138, 163, 0.30), transparent 68%); animation: mo42-lant-halo 1.6s ease-in-out 0s infinite; }
  @keyframes mo42-lant-halo { from, to { transform: translate(-50%, -50%) scale(0.8); opacity: 0.6; } 50% { transform: translate(-50%, -50%) scale(1.1); opacity: 0.8; } }
  .mo42-lant-shade { position: absolute; left: 7.5px; bottom: 8px; width: 80px; height: 83px; background-color: #FFCFD9; clip-path: polygon(0 0, 100% 0, 85% 100%, 15% 100%); }
  .mo42-flame { display: block; overflow: visible; position: absolute; bottom: 17px; width: 32px; left: 50%; transform: translateX(-50%); transform-origin: 50% 85%; animation: mo42-flame-wrap 0.4s ease-out 0s infinite; }
  .mo42-flame path { transform-box: fill-box; transform-origin: 50% 85%; }
  .mo42-flame path:nth-child(1) { animation: mo42-flame-1 1.6s ease-in-out infinite; }
  .mo42-flame path:nth-child(2) { animation: mo42-flame-2 1.6s ease-in-out infinite; }
  @keyframes mo42-flame-wrap { from, to { transform: translateX(-50%); } 50% { transform: translateX(-50%) scale(1.1, 1.06); } }
  @keyframes mo42-flame-1 { from, to { transform: scale(0.8, 0.8) skewX(5deg); } 50% { transform: scale(1, 1.08) skewX(-5deg); } }
  @keyframes mo42-flame-2 { from, to { transform: scale(0.6, 0.6) skewX(4deg); } 50% { transform: scale(1.12, 1.2) skewX(-4deg); } }

  .mo42-bottle-main { position: absolute; top: 55px; right: 103px; width: 80px; height: 109px; animation: mo42-bot-exit 0.5s ease-in-out 4s both; }
  @keyframes mo42-bot-exit { from { transform: translateY(0%); } to { transform: translateY(130%); } }
  .mo42-bottle-glass { position: absolute; left: 0; bottom: 0; width: 80px; height: 89px; border: 5px solid #FFBECC; border-radius: 14px; background-color: #FFEBEB; }
  .mo42-bottle-inner { position: absolute; inset: 5px; overflow: hidden; border-radius: 10px; transform: translateZ(0); }
  .mo42-bottle-liq { position: absolute; bottom: 0; left: 0; width: 100%; height: 42%; background-color: #FFA3B7; }
  .mo42-straw { position: absolute; top: 0; left: 50%; width: 8px; height: 158px; overflow: hidden; }
  .mo42-straw-fill { width: 100%; height: 100%; background-color: #FF8AA3; border-radius: 99px; animation: mo42-straw-in 0.3s ease-in-out 0.7s both, mo42-straw-out 0.3s ease-in-out 2.1s forwards; }
  @keyframes mo42-straw-in { from { transform: translateY(-101%); } to { transform: translateY(0%); } }
  @keyframes mo42-straw-out { from { transform: translateY(0%); } to { transform: translateY(101%); } }
  .mo42-bottle-cap { position: absolute; top: 0; left: 50%; width: 30px; height: 22px; background-color: #FF8AA3; border-radius: 6px; transform: translate(-50%, -32%); transform-origin: bottom left; animation: mo42-bcap1 0.6s ease-in-out 0.2s both, mo42-bcap2 0.6s ease-in-out 2.6s forwards, mo42-bcap3 0.6s ease-in-out 3.2s forwards; }
  @keyframes mo42-bcap1 { from { top: 0; left: 50%; transform: translate(-50%, -32%) rotate(0deg); } 60% { top: -35px; left: 40%; transform: translate(-50%, -32%) rotate(-30deg); } to { top: -30px; left: 44%; transform: translate(-50%, -32%) rotate(-25deg); } }
  @keyframes mo42-bcap2 { from { top: -30px; left: 44%; transform: translate(-50%, -32%) rotate(-25deg); } 60% { top: -30px; left: 52%; transform: translate(-50%, -32%) rotate(1deg); } to { top: -30px; left: 50%; transform: translate(-50%, -32%) rotate(0deg); } }
  @keyframes mo42-bcap3 { from { top: -30px; left: 50%; transform: translate(-50%, -32%) rotate(0deg); } 60% { top: 2px; left: 50%; transform: translate(-50%, -32%) rotate(1deg); } to { top: 0; left: 50%; transform: translate(-50%, -32%) rotate(0deg); } }
  .mo42-bottle-slide { position: absolute; top: 55px; right: 103px; width: 80px; height: 109px; transform: translateX(-120%); }
  .mo42-bottle-slide.s1 { animation: mo42-bsl1 0.8s ease-in-out 4.2s both; }
  .mo42-bottle-slide.s2 { animation: mo42-bsl2 0.8s ease-in-out 4.2s both; }
  @keyframes mo42-bsl1 { from { transform: translateX(-120%); } 60% { transform: translateX(5%); } to { transform: translateX(0%); } }
  @keyframes mo42-bsl2 { from { transform: translateX(-240%); } 60% { transform: translateX(-115%); } to { transform: translateX(-120%); } }
  .mo42-label-bottle { top: 105px; right: 45px; left: auto; bottom: auto; transform: rotate(-16deg); }
"""
    flag_colors = ["#FF8AA3", "#FFBECC", "#e6c0c0", "#FFA3B7", "#D49C9C"]
    flags = "".join(
        f'<div class="mo42-flag"><div class="mo42-flag-fill" style="background-color:{c};"></div></div>'
        for c in flag_colors
    )
    dh_tiles = "".join(
        f'<div style="background-color:{c}; --d:{d}s; --d2:{d2}s;"></div>'
        for c, d, d2 in [("#FFBECC", 0.0, 2.2), ("#FFA3B7", 0.1, 2.1), ("#D49C9C", 0.15, 2.05), ("#FF8AA3", 0.2, 2.0)]
    )
    locker = (
        '<div class="mo42-locker">'
        '<div class="mo42-locker-cell">' + _mo_geo_char("mo42-locker-guest", "", "#787CAC", "#f1f1f1", "#f5f5f5", sleep=True) + '<div class="mo42-door"><div class="mo42-door-back"></div></div></div>'
        '<div class="mo42-locker-cell">' + _mo_geo_char("mo42-locker-guest", "", "#AC7884", "#f1f1f1", "#f5f5f5", sleep=True) + '<div class="mo42-door"><div class="mo42-door-back"></div></div></div>'
        '<div class="mo42-locker-cell">' + _mo_geo_char("mo42-locker-guest", "", "#AC7884", "#f1f1f1", "#f5f5f5") + '<div class="mo42-door"><div class="mo42-door-back"></div></div></div>'
        '<div class="mo42-locker-cell"><svg viewBox="0 0 60 36" width="54" style="position:absolute;left:28px;top:21px;"><ellipse cx="24" cy="18" rx="18" ry="11" fill="#FF8AA3"/><polygon points="38,18 54,8 54,28" fill="#FF8AA3"/></svg><div class="mo42-door"><div class="mo42-door-back"></div></div></div>'
        '</div>'
    )
    flame_svg = (
        '<svg class="mo42-flame" viewBox="0 0 32 42">'
        '<path d="M16 2 C24 14 28 24 28 31 A12 12 0 1 1 4 31 C4 24 8 14 16 2 Z" fill="#FF8AA3"/>'
        '<path d="M16 14 C21 22 23 27 23 32 A7 7 0 1 1 9 32 C9 27 11 22 16 14 Z" fill="#FFBECC"/>'
        '</svg>'
    )
    cells = [
        '<div class="mo-cell mo42-cell" data-period="3200"><div class="mo-mount">'
        f'<div class="mo42-bunting-arc">{flags}</div>'
        + _mo_geo_char("mo42-bot-char", "", "#AC7884", "#f1f1f1", "#f5f5f5")
        + '</div><div class="mo-label mo42-label">飾り</div></div>',

        '<div class="mo-cell mo42-cell" data-period="16200"><div class="mo-mount">' + locker + '</div></div>',

        '<div class="mo-cell mo42-cell" data-period="3500"><div class="mo-mount"><div class="mo42-dh-wrap">'
        '<div class="mo42-dh-left"><div class="mo42-dh-curtains">'
        '<div class="mo42-dh-seg s1"></div><div class="mo42-dh-seg s2"></div><div class="mo42-dh-seg s3"></div>'
        '<div class="mo42-dh-flap1"></div><div class="mo42-dh-flap2"></div>'
        '</div></div>'
        f'<div class="mo42-dh-right"><div class="mo42-dh-grid">{dh_tiles}</div></div>'
        '</div></div><div class="mo-label mo42-label">ドット風ハート</div></div>',

        '<div class="mo-cell mo42-cell" data-period="3400"><div class="mo-mount"><div class="mo42-ribbon-wrap">'
        '<div class="mo42-ribbon-strip"></div>'
        '<div class="mo42-seal"></div>'
        '</div></div><div class="mo-label mo42-label mo42-label-ribbon">リボン</div></div>',

        '<div class="mo-cell mo42-cell" data-period="0"><div class="mo-mount">'
        '<div class="mo42-lant-halo"></div><div class="mo42-pin-dot"></div>'
        f'<div class="mo42-lantern"><div class="mo42-lant-shade"></div>{flame_svg}</div>'
        + _mo_geo_char("mo42-bot-char", "left:30px;transform:none;width:82px;", "#AC7884", "#f1f1f1", "#f5f5f5")
        + '</div></div>',

        '<div class="mo-cell mo42-cell" data-period="5000"><div class="mo-mount">'
        '<div class="mo42-bottle-main"><div class="mo42-bottle-glass"><div class="mo42-bottle-inner"><div class="mo42-bottle-liq"></div></div></div>'
        '<div class="mo42-straw"><div class="mo42-straw-fill"></div></div><div class="mo42-bottle-cap"></div></div>'
        '<div class="mo42-bottle-slide s1"><div class="mo42-bottle-glass"><div class="mo42-bottle-inner"><div class="mo42-bottle-liq" style="background-color:#FFBECC;"></div></div></div></div>'
        '<div class="mo42-bottle-slide s2"><div class="mo42-bottle-glass"><div class="mo42-bottle-inner"><div class="mo42-bottle-liq" style="background-color:#FF8AA3;"></div></div></div></div>'
        '</div><div class="mo-label mo42-label mo42-label-bottle">びん</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo42-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("42", "Clocks: 3200 / 16200 / 3500 / 3400 / inf / 5000 ms")
    )
    return _sig_section(
        "blush-pink 640×640 stage with 4-door locker &amp; ribbon",
        "Only 4 cells carry labels (飾り, ドット風ハート, リボン, びん); the 4-door 16.2s locker uses the 0.15s back-face swap trick.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_39(tok):
    css = MO_GRID_CSS + """
  .mo39-stage { background-color: #FFF2F2; }
  .mo39-cell { background-color: #FFEBEB; border-radius: 25px; }
  .mo39-label { color: #FF97AD; }
  .mo39-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo39-letters { display: flex; gap: 14px; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 52px; font-weight: 900; color: #FF8FB0; animation: mo39-sway 1.2s ease-in-out 1.5s both; }
  .mo39-letters span { display: inline-block; animation: mo39-flip 0.5s ease-in-out var(--d, 0s) both; }
  @keyframes mo39-flip { from { transform: rotateX(-90deg); opacity: 0; } 60% { transform: rotateX(12deg); opacity: 1; } to { transform: rotateX(0deg); opacity: 1; } }
  @keyframes mo39-sway { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
  .mo39-ind { display: flex; gap: 18px; align-items: center; }
  .mo39-ind i { display: block; width: 18px; height: 18px; border-radius: 50%; background-color: #FF8FB0; }
  .mo39-ind i.mid { position: relative; animation: mo39-ind-color 2s ease-in-out 0s both; }
  .mo39-ind i.mid b { position: absolute; left: 50%; top: 50%; width: 18px; height: 18px; margin: -9px 0 0 -9px; border: 3px solid #FF8FB0; border-radius: 50%; animation: mo39-ring 0.8s ease-out 0.4s both; }
  @keyframes mo39-ind-color { from, 30% { background-color: #FF8FB0; } to { background-color: #A1857E; } }
  @keyframes mo39-ring { from { transform: scale(1); opacity: 1; } to { transform: scale(2.4); opacity: 0; } }
  .mo39-cmd { position: relative; width: 76px; height: 76px; }
  .mo39-cmd .dot { position: absolute; left: 50%; top: 50%; width: 22px; height: 22px; margin: -11px 0 0 -11px; background-color: #FF8FB0; border-radius: 50%; animation: mo39-cmd-dot 0.5s ease-in-out 0.2s both; }
  @keyframes mo39-cmd-dot { from { transform: scale(1); opacity: 1; } to { transform: scale(0); opacity: 0; } }
  .mo39-cmd .sq { position: absolute; width: 15px; height: 15px; background-color: #E85A7A; border-radius: 4px; transform: scale(0); animation: mo39-cmd-sq 0.4s ease-out var(--d, 0.6s) both; }
  .mo39-cmd .sq.s1 { left: 14px; top: 14px; }
  .mo39-cmd .sq.s2 { right: 14px; top: 14px; }
  .mo39-cmd .sq.s3 { left: 14px; bottom: 14px; }
  .mo39-cmd .sq.s4 { right: 14px; bottom: 14px; }
  @keyframes mo39-cmd-sq { from { transform: scale(0) rotate(-20deg); } 60% { transform: scale(1.2) rotate(6deg); } to { transform: scale(1) rotate(0deg); } }
  .mo39-cmd .frame { position: absolute; inset: 0; border: 3px solid #E85A7A; border-radius: 18px; opacity: 0; animation: mo39-cmd-frame 0.4s ease-in-out 1.4s both; }
  @keyframes mo39-cmd-frame { from { opacity: 0; transform: scale(1.12); } to { opacity: 1; transform: scale(1); } }
  .mo39-press { position: relative; width: 200px; height: 120px; }
  .mo39-press .bar { position: absolute; top: 0; left: 50%; width: 120px; height: 18px; margin-left: -60px; background-color: #E85A7A; border-radius: 6px; animation: mo39-press-bar 1s ease-in-out 0.3s both; }
  @keyframes mo39-press-bar { 0%, 100% { transform: translateY(0); } 35%, 60% { transform: translateY(36px); } }
  .mo39-press .balls { position: absolute; bottom: 0; left: 50%; transform: translateX(-50%); display: flex; gap: 16px; }
  .mo39-press .balls i { display: block; width: 26px; height: 26px; background-color: #FF8FB0; border-radius: 50%; animation: mo39-press-squash 0.9s ease-in-out 0.75s both; }
  @keyframes mo39-press-squash { 0%, 55% { transform: scale(1, 1); } 70% { transform: scale(1.15, 0.7); } 85% { transform: scale(0.95, 1.08); } 100% { transform: scale(1, 1); } }
  .mo39-fold { position: relative; width: 200px; height: 26px; }
  .mo39-fold i { position: absolute; top: 0; width: 100px; height: 26px; animation: mo39-fold-l 1.4s ease-in-out 0.3s both; }
  .mo39-fold i.l { left: 0; background: linear-gradient(90deg, #FF8FB0, #FF97AD); border-radius: 6px 0 0 6px; transform-origin: right center; }
  .mo39-fold i.r { right: 0; background: linear-gradient(90deg, #FF97AD, #E85A7A); border-radius: 0 6px 6px 0; transform-origin: left center; animation-name: mo39-fold-r; }
  @keyframes mo39-fold-l { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(35deg); } }
  @keyframes mo39-fold-r { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-35deg); } }
  .mo39-blocks { position: relative; width: 190px; height: 96px; }
  .mo39-blocks i { position: absolute; width: 54px; height: 36px; background-color: #FF8FB0; border-radius: 6px; animation: mo39-block 1.6s ease-in-out var(--d, 0s) both; }
  .mo39-blocks i.b1 { left: 0; top: 0; --tx: 68px; --ty: 48px; --rot: 90deg; }
  .mo39-blocks i.b2 { left: 68px; top: 0; background-color: #FF97AD; --tx: -68px; --ty: 48px; --rot: -90deg; }
  .mo39-blocks i.b3 { left: 136px; top: 48px; background-color: #E85A7A; --tx: -68px; --ty: -48px; --rot: 90deg; }
  @keyframes mo39-block { 0%, 100% { transform: translate(0, 0) rotate(0deg); } 55% { transform: translate(var(--tx), var(--ty)) rotate(var(--rot)); } }
"""
    cells = [
        '<div class="mo-cell mo39-cell" data-period="2500"><div class="mo-mount"><div class="mo39-center">'
        '<div class="mo39-letters"><span style="--d:0s">A</span><span style="--d:0.25s">B</span><span style="--d:0.5s">C</span></div>'
        '</div></div><div class="mo-label mo39-label">もじ</div></div>',

        '<div class="mo-cell mo39-cell" data-period="2000"><div class="mo-mount"><div class="mo39-center">'
        '<div class="mo39-ind"><i></i><i class="mid"><b></b></i><i></i></div>'
        '</div></div><div class="mo-label mo39-label">インジケーター</div></div>',

        '<div class="mo-cell mo39-cell" data-period="2500"><div class="mo-mount"><div class="mo39-center">'
        '<div class="mo39-cmd"><i class="dot"></i><i class="sq s1" style="--d:0.6s"></i><i class="sq s2" style="--d:0.7s"></i><i class="sq s3" style="--d:0.8s"></i><i class="sq s4" style="--d:0.9s"></i><i class="frame"></i></div>'
        '</div></div><div class="mo-label mo39-label">command</div></div>',

        '<div class="mo-cell mo39-cell" data-period="2000"><div class="mo-mount"><div class="mo39-center">'
        '<div class="mo39-press"><div class="bar"></div><div class="balls"><i></i><i></i><i></i></div></div>'
        '</div></div><div class="mo-label mo39-label">プレス</div></div>',

        '<div class="mo-cell mo39-cell" data-period="2500"><div class="mo-mount"><div class="mo39-center">'
        '<div class="mo39-fold"><i class="l"></i><i class="r"></i></div>'
        '</div></div><div class="mo-label mo39-label">折りたたみ</div></div>',

        '<div class="mo-cell mo39-cell" data-period="3000"><div class="mo-mount"><div class="mo39-center">'
        '<div class="mo39-blocks"><i class="b1" style="--d:0s"></i><i class="b2" style="--d:0.3s"></i><i class="b3" style="--d:0.6s"></i></div>'
        '</div></div><div class="mo-label mo39-label">ブロック</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo39-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("39", "Clocks: 2500 / 2000 / 2500 / 2000 / 2500 / 3000 ms")
    )
    return _sig_section(
        "pink 640×640 stage with flipping letters, command key &amp; presser",
        "Interpretation from watching the live page-2 card: timings are eye estimates, not the author's code.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_50(tok):
    css = MO_GRID_CSS + """
  .mo50-stage { background-color: #FFF2F2; }
  .mo50-cell { background-color: #FFEBEB; border-radius: 25px; }
  .mo50-label { color: #FF97AD; }
  .mo50-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo50-hop { position: relative; width: 220px; height: 120px; }
  .mo50-hop .ped { position: absolute; bottom: 0; width: 8px; height: 44px; background-color: #FFBECC; }
  .mo50-hop .ped::before { content: ""; position: absolute; top: -8px; left: -18px; width: 44px; height: 8px; background-color: #FFBECC; border-radius: 4px; }
  .mo50-hop .ped.l { left: 40px; }
  .mo50-hop .ped.r { right: 40px; }
  .mo50-hop .sq { position: absolute; bottom: 52px; left: 22px; width: 44px; height: 44px; background-color: #FF8FB0; border-radius: 12px; animation: mo50-hop 1.4s ease-in-out 0.2s both; }
  @keyframes mo50-hop { 0% { transform: translate(0, 0) scale(1, 1); } 45% { transform: translate(66px, -52px) scale(1, 1); } 90% { transform: translate(132px, 0) scale(1, 1); } 100% { transform: translate(132px, 0) scale(1.2, 0.75); } }
  .mo50-chart { width: 200px; height: 110px; overflow: visible; }
  .mo50-chart path { stroke-dasharray: 260; stroke-dashoffset: 260; animation: mo50-draw 1.6s ease-in-out 0.1s both, mo50-shrink 0.5s ease-in-out 1.9s forwards; }
  @keyframes mo50-draw { from { stroke-dashoffset: 260; } to { stroke-dashoffset: 0; } }
  @keyframes mo50-shrink { from { stroke-dashoffset: 0; } to { stroke-dashoffset: 260; } }
  .mo50-chart circle { transform-box: fill-box; transform-origin: center; opacity: 0; animation: mo50-dot-in 0.3s ease-in-out var(--d, 0s) both, mo50-dot-out 0.3s ease-in-out 1.9s forwards; }
  @keyframes mo50-dot-in { from { opacity: 0; transform: scale(0); } to { opacity: 1; transform: scale(1); } }
  @keyframes mo50-dot-out { from { opacity: 1; } to { opacity: 0; } }
  .mo50-btns { display: flex; gap: 20px; }
  .mo50-btns span { display: inline-block; width: 64px; height: 38px; line-height: 38px; text-align: center; font-size: 22px; font-weight: 900; color: #FFFFFF; background-color: #FF8FB0; border-radius: 9999px; animation: mo50-press 0.55s ease-in-out var(--d, 0s) both; }
  @keyframes mo50-press { 0%, 100% { transform: translateY(0) scale(1, 1); } 30% { transform: translateY(4px) scale(1, 0.92); } 65% { transform: translateY(-2px) scale(1.02, 1.04); } }
  .mo50-swap { position: relative; width: 200px; height: 60px; }
  .mo50-swap .pill { position: absolute; top: 13px; left: 20px; width: 74px; height: 34px; background-color: #FFFFFF; border: 3px solid #FFBECC; border-radius: 9999px; animation: mo50-swap-l 1.2s ease-in-out 0.2s both; }
  .mo50-swap .dot { position: absolute; top: 17px; right: 24px; width: 26px; height: 26px; background-color: #FF8FB0; border-radius: 50%; animation: mo50-swap-r 1.2s ease-in-out 0.2s both; }
  @keyframes mo50-swap-l { 0% { transform: translateX(0) scale(1, 1); } 50% { transform: translateX(44px) scale(1.25, 0.8); } 100% { transform: translateX(88px) scale(1, 1); } }
  @keyframes mo50-swap-r { 0% { transform: translateX(0) scale(1, 1); } 50% { transform: translateX(-44px) scale(1.25, 0.8); } 100% { transform: translateX(-88px) scale(1, 1); } }
  .mo50-load { font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 56px; font-weight: 900; letter-spacing: 0.04em; color: #FF8FB0; }
  .mo50-load .o { display: inline-block; width: 44px; height: 30px; margin: 0 2px; background-color: #FF8FB0; border-radius: 9999px; vertical-align: 4px; animation: mo50-o-spin 1.2s ease-in-out 0.3s both; }
  @keyframes mo50-o-spin { 0% { transform: rotate(0deg) translateX(0); } 50% { transform: rotate(180deg) translateX(6px); } 100% { transform: rotate(360deg) translateX(0); } }
  .mo50-cards { position: relative; width: 150px; height: 100px; }
  .mo50-cards i { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-style: normal; font-size: 22px; font-weight: 900; letter-spacing: 0.08em; border-radius: 14px; }
  .mo50-cards .back { background-color: #FFFFFF; color: #FFBECC; transform: rotate(2deg); }
  .mo50-cards .front { background-color: #FF8FB0; color: #FFFFFF; transform-origin: bottom center; animation: mo50-tilt 1.4s ease-in-out 0.3s both; }
  @keyframes mo50-tilt { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-8deg); } }
"""
    chart_svg = (
        '<svg class="mo50-chart" viewBox="0 0 200 110">'
        '<path d="M10 95 L55 70 L100 78 L145 40 L190 18" fill="none" stroke="#FF8FB0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
        '<circle cx="10" cy="95" r="6" fill="#E85A7A" style="--d:0.3s"/>'
        '<circle cx="55" cy="70" r="6" fill="#E85A7A" style="--d:0.7s"/>'
        '<circle cx="100" cy="78" r="6" fill="#E85A7A" style="--d:1.1s"/>'
        '<circle cx="145" cy="40" r="6" fill="#E85A7A" style="--d:1.4s"/>'
        '<circle cx="190" cy="18" r="7" fill="#E85A7A" style="--d:1.6s"/>'
        '</svg>'
    )
    cells = [
        '<div class="mo-cell mo50-cell" data-period="2500"><div class="mo-mount"><div class="mo50-center">'
        '<div class="mo50-hop"><i class="ped l"></i><i class="ped r"></i><i class="sq"></i></div>'
        '</div></div><div class="mo-label mo50-label">ドスン</div></div>',

        '<div class="mo-cell mo50-cell" data-period="3000"><div class="mo-mount"><div class="mo50-center">'
        + chart_svg +
        '</div></div><div class="mo-label mo50-label">折れ線グラフ</div></div>',

        '<div class="mo-cell mo50-cell" data-period="2000"><div class="mo-mount"><div class="mo50-center">'
        '<div class="mo50-btns"><span style="--d:0s">−</span><span style="--d:0.6s">+</span></div>'
        '</div></div><div class="mo-label mo50-label">ボタン</div></div>',

        '<div class="mo-cell mo50-cell" data-period="2500"><div class="mo-mount"><div class="mo50-center">'
        '<div class="mo50-swap"><i class="pill"></i><i class="dot"></i></div>'
        '</div></div><div class="mo-label mo50-label">ぽよぽよ</div></div>',

        '<div class="mo-cell mo50-cell" data-period="2500"><div class="mo-mount"><div class="mo50-center">'
        '<div class="mo50-load">L<i class="o"></i>AD</div>'
        '</div></div><div class="mo-label mo50-label">読み込み中</div></div>',

        '<div class="mo-cell mo50-cell" data-period="2500"><div class="mo-mount"><div class="mo50-center">'
        '<div class="mo50-cards"><i class="back">CARD</i><i class="front">CARD</i></div>'
        '</div></div><div class="mo-label mo50-label">ホバー</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo50-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("50", "Clocks: 2500 / 3000 / 2000 / 2500 / 2500 / 2500 ms")
    )
    return _sig_section(
        "pink 640×640 stage with hopping square, drawing chart &amp; tilting card",
        "Interpretation from watching the live page-2 card: timings are eye estimates, not the author's code.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_49(tok):
    css = MO_GRID_CSS + """
  .mo49-stage { background-color: #FFF2F2; }
  .mo49-cell { background-color: #FFEBEB; border-radius: 25px; }
  .mo49-label { color: #FF97AD; }
  .mo49-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo49-chat { position: relative; width: 220px; height: 110px; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 18px; font-weight: 900; }
  .mo49-chat .bub { position: absolute; padding: 10px 16px; border-radius: 18px; animation: mo49-pop 0.35s ease-out var(--d, 0s) both; }
  .mo49-chat .bub::after { content: ""; position: absolute; bottom: -7px; width: 12px; height: 12px; transform: rotate(45deg); }
  .mo49-chat .pk { left: 6px; top: 6px; background-color: #FF8FB0; color: #FFFFFF; }
  .mo49-chat .pk::after { left: 22px; background-color: #FF8FB0; }
  .mo49-chat .wh { right: 6px; bottom: 6px; background-color: #FFFFFF; color: #E85A7A; border: 2px solid #FFBECC; }
  .mo49-chat .wh::after { right: 22px; background-color: #FFFFFF; border-right: 2px solid #FFBECC; border-bottom: 2px solid #FFBECC; }
  @keyframes mo49-pop { from { transform: scale(0); opacity: 0; } 60% { transform: scale(1.15); opacity: 1; } to { transform: scale(1); opacity: 1; } }
  .mo49-swap { position: relative; width: 150px; height: 90px; animation: mo49-swap-rot 1.4s ease-in-out 0.3s both; }
  .mo49-swap i { position: absolute; top: 3px; width: 34px; height: 84px; border-radius: 9999px; }
  .mo49-swap i.pk { left: 14px; background-color: #FF8FB0; }
  .mo49-swap i.pe { right: 14px; background-color: #FFC9A8; }
  @keyframes mo49-swap-rot { 0% { transform: rotate(0deg); } 55%, 100% { transform: rotate(180deg); } }
  .mo49-scroll { position: relative; width: 220px; }
  .mo49-scroll .ttl { font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 28px; font-weight: 900; color: #E85A7A; animation: mo49-ttl-slide 1.6s ease-in-out 0.2s both; }
  @keyframes mo49-ttl-slide { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(-10px); } }
  .mo49-scroll .line { position: relative; margin-top: 10px; width: 200px; height: 4px; background-color: #FFBECC; border-radius: 2px; }
  .mo49-scroll .dot { position: absolute; left: 0; top: -5px; width: 14px; height: 14px; background-color: #FF8FB0; border-radius: 50%; animation: mo49-roll 1.2s ease-in-out 0.3s both; }
  @keyframes mo49-roll { from { transform: translateX(0); } to { transform: translateX(186px); } }
  .mo49-scroll .curl { position: absolute; right: -10px; top: -9px; width: 22px; height: 22px; border: 3px solid #E85A7A; border-radius: 50%; background-color: #FFFFFF; transform: scale(0); animation: mo49-curl 0.4s ease-out 1.5s both; }
  @keyframes mo49-curl { from { transform: scale(0) rotate(-90deg); } to { transform: scale(1) rotate(0deg); } }
  .mo49-mochi { display: flex; flex-direction: column; gap: 6px; align-items: center; }
  .mo49-mochi i { display: block; width: 110px; height: 34px; background-color: #FF8FB0; border-radius: 9999px; animation: mo49-mochi 0.9s ease-in-out var(--d, 0s) both; }
  .mo49-mochi i:nth-child(2) { background-color: #FF97AD; }
  @keyframes mo49-mochi { 0%, 100% { transform: scale(1, 1); } 35% { transform: scale(1.15, 0.75); } 65% { transform: scale(0.95, 1.08); } }
  .mo49-stick { position: relative; width: 96px; height: 96px; }
  .mo49-stick .ring { position: absolute; inset: 0; border: 6px solid #E85A7A; border-radius: 50%; }
  .mo49-stick .dot { position: absolute; left: 50%; top: 50%; width: 28px; height: 28px; margin: -14px 0 0 -14px; background-color: #FF8FB0; border-radius: 50%; animation: mo49-stick-move 1.6s ease-in-out 0.2s both; }
  @keyframes mo49-stick-move { 0%, 100% { transform: translate(0, 0); } 25% { transform: translate(20px, 0); } 50% { transform: translate(0, 20px); } 75% { transform: translate(-20px, 0); } }
  .mo49-split { position: relative; width: 120px; height: 40px; }
  .mo49-split i { position: absolute; top: 7px; width: 26px; height: 26px; background-color: #FF8FB0; border-radius: 50%; }
  .mo49-split i.a { left: 47px; animation: mo49-split-a 1.2s ease-in-out 0.2s both; }
  .mo49-split i.b { left: 47px; animation: mo49-split-b 1.2s ease-in-out 0.2s both; }
  @keyframes mo49-split-a { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(-22px); } }
  @keyframes mo49-split-b { 0% { transform: translateX(0) scale(0); opacity: 0; } 20% { transform: translateX(0) scale(1); opacity: 1; } 50% { transform: translateX(22px) scale(1); opacity: 1; } 80% { transform: translateX(0) scale(1); opacity: 1; } 100% { transform: translateX(0) scale(0); opacity: 0; } }
"""
    cells = [
        '<div class="mo-cell mo49-cell" data-period="3000"><div class="mo-mount"><div class="mo49-center">'
        '<div class="mo49-chat"><div class="bub pk" style="--d:0s">あそぼー</div><div class="bub wh" style="--d:0.9s">うん！</div></div>'
        '</div></div><div class="mo-label mo49-label">おしゃべり</div></div>',

        '<div class="mo-cell mo49-cell" data-period="2500"><div class="mo-mount"><div class="mo49-center">'
        '<div class="mo49-swap"><i class="pk"></i><i class="pe"></i></div>'
        '</div></div><div class="mo-label mo49-label">交代</div></div>',

        '<div class="mo-cell mo49-cell" data-period="3000"><div class="mo-mount"><div class="mo49-center">'
        '<div class="mo49-scroll"><div class="ttl">タイトル</div><div class="line"><i class="dot"></i><i class="curl"></i></div></div>'
        '</div></div><div class="mo-label mo49-label">巻き物</div></div>',

        '<div class="mo-cell mo49-cell" data-period="2000"><div class="mo-mount"><div class="mo49-center">'
        '<div class="mo49-mochi"><i style="--d:0s"></i><i style="--d:0.25s"></i></div>'
        '</div></div><div class="mo-label mo49-label">もちもち</div></div>',

        '<div class="mo-cell mo49-cell" data-period="2500"><div class="mo-mount"><div class="mo49-center">'
        '<div class="mo49-stick"><i class="ring"></i><i class="dot"></i></div>'
        '</div></div><div class="mo-label mo49-label">アナログスティック</div></div>',

        '<div class="mo-cell mo49-cell" data-period="2000"><div class="mo-mount"><div class="mo49-center">'
        '<div class="mo49-split"><i class="a"></i><i class="b"></i></div>'
        '</div></div><div class="mo-label mo49-label">分裂</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo49-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("49", "Clocks: 3000 / 2500 / 3000 / 2000 / 2500 / 2000 ms")
    )
    return _sig_section(
        "pink 640×640 stage with chat bubbles, swapping pills &amp; rolling scroll",
        "Interpretation from watching the live page-2 card: timings are eye estimates, not the author's code.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_51(tok):
    css = MO_GRID_CSS + """
  .mo51-stage { background-color: #FFF2F2; }
  .mo51-cell { background-color: #FFEBEB; border-radius: 25px; }
  .mo51-label { color: #FF97AD; }
  .mo51-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo51-stamp { position: relative; width: 220px; height: 130px; }
  .mo51-stamp .rods { position: absolute; top: 0; left: 0; right: 0; display: flex; justify-content: space-around; }
  .mo51-stamp .rod { position: relative; width: 14px; height: 58px; background-color: #FF8FB0; border-radius: 4px; animation: mo51-stamp 0.5s ease-in-out var(--d, 0s) both; }
  .mo51-stamp .rod::after { content: ""; position: absolute; bottom: -8px; left: -8px; width: 30px; height: 12px; background-color: #FFBECC; border-radius: 4px; }
  @keyframes mo51-stamp { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(26px); } }
  .mo51-stamp .chars { position: absolute; bottom: 0; left: 0; right: 0; display: flex; justify-content: space-around; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 34px; font-weight: 900; color: #E85A7A; }
  .mo51-stamp .chars span { display: inline-block; opacity: 0; animation: mo51-char-in 0.4s ease-out var(--d, 0.5s) both; }
  @keyframes mo51-char-in { from { opacity: 0; transform: scale(1.4); } to { opacity: 1; transform: scale(1); } }
  .mo51-tumble { position: relative; width: 200px; height: 110px; display: flex; align-items: center; justify-content: center; }
  .mo51-tumble .sq { position: absolute; width: 64px; height: 64px; background-color: #FF8FB0; border-radius: 16px; animation: mo51-tumble 1.2s ease-in-out 0.1s both, mo51-sq-out 0.4s ease-in-out 1.3s forwards; }
  @keyframes mo51-tumble { 0% { transform: translateY(0) rotate(0deg); } 50% { transform: translateY(-22px) rotate(180deg); } 100% { transform: translateY(0) rotate(360deg); } }
  @keyframes mo51-sq-out { from { opacity: 1; transform: rotate(360deg) scale(1); } to { opacity: 0; transform: rotate(360deg) scale(0.6); } }
  .mo51-tumble .big { font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 44px; font-weight: 900; color: #E85A7A; opacity: 0; animation: mo51-big-in 0.5s ease-out 1.3s both; }
  @keyframes mo51-big-in { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
  .mo51-fun { text-align: center; }
  .mo51-fun .big { font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 52px; font-weight: 900; color: #FF8FB0; animation: mo51-fun-bounce 1s ease-in-out 0.2s both; }
  @keyframes mo51-fun-bounce { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.06); } }
  .mo51-fun .tag { display: inline-block; margin-top: 10px; padding: 6px 14px; background-color: #FFBECC; color: #E85A7A; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 14px; font-weight: 900; border-radius: 9999px; animation: mo51-pop 0.35s ease-out 0.5s both; }
  @keyframes mo51-pop { from { transform: scale(0); opacity: 0; } 60% { transform: scale(1.15); opacity: 1; } to { transform: scale(1); opacity: 1; } }
  .mo51-poyon { display: flex; gap: 16px; }
  .mo51-poyon i { display: flex; align-items: center; justify-content: center; width: 54px; height: 54px; background-color: #FF8FB0; color: #FFFFFF; font-style: normal; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 24px; font-weight: 900; border-radius: 50%; animation: mo51-bounce 0.8s ease-in-out var(--d, 0s) both; }
  @keyframes mo51-bounce { 0%, 100% { transform: translateY(0) scale(1, 1); } 40% { transform: translateY(-18px) scale(1, 1); } 55% { transform: translateY(0) scale(1.15, 0.8); } 70% { transform: translateY(0) scale(0.96, 1.05); } }
  .mo51-genki { position: relative; width: 220px; height: 100px; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 18px; font-weight: 900; }
  .mo51-genki .bub { position: absolute; padding: 10px 16px; border-radius: 18px; }
  .mo51-genki .pk { left: 8px; top: 8px; background-color: #FF8FB0; color: #FFFFFF; animation: mo51-alt-pk 3s ease-in-out 0s both; }
  .mo51-genki .wh { right: 8px; bottom: 8px; background-color: #FFFFFF; color: #E85A7A; border: 2px solid #FFBECC; animation: mo51-alt-wh 3s ease-in-out 0s both; }
  @keyframes mo51-alt-pk { 0% { transform: scale(0); } 12% { transform: scale(1.1); } 18%, 45% { transform: scale(1); } 55%, 100% { transform: scale(0); } }
  @keyframes mo51-alt-wh { 0%, 50% { transform: scale(0); } 62% { transform: scale(1.1); } 68%, 90% { transform: scale(1); } 100% { transform: scale(0); } }
  .mo51-tags { position: relative; width: 220px; height: 80px; font-family: "Noto Sans JP", system-ui, sans-serif; }
  .mo51-tags span { position: absolute; padding: 8px 16px; border: 3px solid #FF8FB0; border-radius: 10px; font-size: 24px; font-weight: 900; color: #E85A7A; background-color: #FFFFFF; }
  .mo51-tags .t1 { left: 6px; top: 0; animation: mo51-tag1 3s ease-in-out 0s both; }
  .mo51-tags .t2 { right: 6px; bottom: 0; animation: mo51-tag2 3s ease-in-out 0s both; }
  @keyframes mo51-tag1 { 0% { opacity: 0; } 15%, 45% { opacity: 1; } 55%, 100% { opacity: 0; } }
  @keyframes mo51-tag2 { 0%, 50% { opacity: 0; } 65%, 90% { opacity: 1; } 100% { opacity: 0; } }
"""
    cells = [
        '<div class="mo-cell mo51-cell" data-period="3500"><div class="mo-mount"><div class="mo51-center">'
        '<div class="mo51-stamp"><div class="rods"><i class="rod" style="--d:0s"></i><i class="rod" style="--d:0.5s"></i><i class="rod" style="--d:1s"></i></div>'
        '<div class="chars"><span style="--d:0.5s">お</span><span style="--d:1s">は</span><span style="--d:1.5s">よ</span><span style="--d:2s">う</span></div></div>'
        '</div></div></div>',

        '<div class="mo-cell mo51-cell" data-period="3000"><div class="mo-mount"><div class="mo51-center">'
        '<div class="mo51-tumble"><i class="sq"></i><span class="big">大好き</span></div>'
        '</div></div></div>',

        '<div class="mo-cell mo51-cell" data-period="2000"><div class="mo-mount"><div class="mo51-center">'
        '<div class="mo51-fun"><div class="big">楽しい</div><div class="tag">毎日ハッピー</div></div>'
        '</div></div><div class="mo-label mo51-label">楽しい</div></div>',

        '<div class="mo-cell mo51-cell" data-period="2000"><div class="mo-mount"><div class="mo51-center">'
        '<div class="mo51-poyon"><i style="--d:0s">ぽ</i><i style="--d:0.25s">よ</i><i style="--d:0.5s">ん</i></div>'
        '</div></div><div class="mo-label mo51-label">ぽよん</div></div>',

        '<div class="mo-cell mo51-cell" data-period="3000"><div class="mo-mount"><div class="mo51-center">'
        '<div class="mo51-genki"><div class="bub pk">元気ー？</div><div class="bub wh">うん、元気！</div></div>'
        '</div></div><div class="mo-label mo51-label">元気ー？</div></div>',

        '<div class="mo-cell mo51-cell" data-period="3000"><div class="mo-mount"><div class="mo51-center">'
        '<div class="mo51-tags"><span class="t1">明日は</span><span class="t2">お休みだー</span></div>'
        '</div></div><div class="mo-label mo51-label">明日は</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo51-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("51", "Clocks: 3500 / 3000 / 2000 / 2000 / 3000 / 3000 ms")
    )
    return _sig_section(
        "pink 640×640 stage with stamp rods, tumbling square &amp; chat bubbles",
        "Interpretation from watching the live page-2 card: timings are eye estimates, not the author's code. The first two cells have no fixed label — the text is the animation.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_27(tok):
    css = MO_GRID_CSS + """
  .mo27-stage { background-color: #FFFFFF; }
  .mo27-cell { background-color: #F5F5F5; border-radius: 25px; }
  .mo27-label { color: #666666; }
  .mo27-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo27-peekbox { position: absolute; bottom: 0; left: 50%; transform: translateX(-50%); width: 130px; height: 112px; overflow: hidden; }
  .mo27-peekbox .mo-geo { width: 110px; margin: 0 auto; animation: mo27-peek 2.5s ease-in-out 0s both; }
  @keyframes mo27-peek { 0% { transform: translateY(45%); } 20% { transform: translateY(0); } 35% { transform: translateY(0) rotate(-3deg); } 50% { transform: translateY(0) rotate(3deg); } 65% { transform: translateY(0); } 80%, 100% { transform: translateY(45%); } }
  .mo27-paw { position: relative; width: 110px; height: 110px; }
  .mo27-paw .ring { position: absolute; inset: 0; border: 3px solid #999999; border-radius: 50%; }
  .mo27-paw .pad { position: absolute; left: 50%; top: 56px; width: 36px; height: 26px; margin-left: -18px; background-color: #777777; border-radius: 50%; }
  .mo27-paw .toe { position: absolute; top: 34px; width: 13px; height: 13px; background-color: #777777; border-radius: 50%; }
  .mo27-paw .toe.t1 { left: 22px; }
  .mo27-paw .toe.t2 { left: 40px; top: 28px; }
  .mo27-paw .toe.t3 { right: 40px; top: 28px; }
  .mo27-paw .toe.t4 { right: 22px; }
  .mo27-paw .pad, .mo27-paw .toe { transform: scale(0); animation: mo27-paw-in 0.35s ease-out var(--d, 0s) both, mo27-paw-out 0.3s ease-in 1.4s forwards; }
  @keyframes mo27-paw-in { from { transform: scale(0); } 60% { transform: scale(1.15); } to { transform: scale(1); } }
  @keyframes mo27-paw-out { from { transform: scale(1); } to { transform: scale(0); } }
  .mo27-count { position: relative; width: 190px; height: 60px; display: flex; align-items: center; justify-content: space-around; font-family: system-ui, sans-serif; font-size: 28px; font-weight: 900; color: #999999; }
  .mo27-count span { animation: mo27-num 3s ease-in-out var(--on, 0s) both; }
  .mo27-count .ring { position: absolute; top: 8px; left: 10px; width: 44px; height: 44px; border: 4px solid #333333; border-radius: 50%; animation: mo27-ring-move 3s ease-in-out 0s both; }
  @keyframes mo27-num { 0%, 100% { color: #999999; } 10%, 30% { color: #333333; } }
  @keyframes mo27-ring-move { 0%, 30% { transform: translateX(0); } 35%, 60% { transform: translateX(63px); } 65%, 95% { transform: translateX(126px); } 100% { transform: translateX(0); } }
  .mo27-sprout { display: flex; gap: 22px; align-items: flex-end; height: 70px; }
  .mo27-sprout i { display: block; width: 18px; height: 54px; background-color: #777777; border-radius: 9999px; transform-origin: bottom center; transform: scaleY(0.3); animation: mo27-grow 0.9s ease-in-out var(--d, 0s) both; }
  @keyframes mo27-grow { 0%, 100% { transform: scaleY(0.3); } 50% { transform: scaleY(1); } }
  .mo27-shapes { display: flex; gap: 26px; align-items: center; }
  .mo27-shapes i { display: block; animation: mo27-squash 0.9s ease-in-out var(--d, 0s) both; }
  .mo27-shapes .sq { width: 24px; height: 24px; background-color: #333333; }
  .mo27-shapes .ci { width: 24px; height: 24px; background-color: #777777; border-radius: 50%; }
  .mo27-shapes .xx { position: relative; width: 24px; height: 24px; }
  .mo27-shapes .xx::before, .mo27-shapes .xx::after { content: ""; position: absolute; left: 0; top: 10px; width: 24px; height: 4px; background-color: #999999; border-radius: 2px; }
  .mo27-shapes .xx::before { transform: rotate(45deg); }
  .mo27-shapes .xx::after { transform: rotate(-45deg); }
  @keyframes mo27-squash { 0%, 100% { transform: scale(1, 1); } 35% { transform: scale(1.2, 0.75); } 65% { transform: scale(0.9, 1.1); } }
  .mo27-blob { position: relative; width: 120px; height: 100px; animation: mo27-wobble 1.2s ease-in-out 0.3s both; }
  .mo27-blob .top { position: absolute; left: 28px; top: 0; width: 64px; height: 48px; background-color: #777777; border-radius: 50%; }
  .mo27-blob .bot { position: absolute; left: 15px; bottom: 0; width: 90px; height: 56px; background-color: #777777; border-radius: 50%; }
  .mo27-blob .eye { position: absolute; top: 22px; width: 6px; height: 6px; background-color: #F5F5F5; border-radius: 50%; }
  .mo27-blob .eye.e1 { left: 48px; }
  .mo27-blob .eye.e2 { left: 68px; }
  @keyframes mo27-wobble { 0%, 100% { transform: scale(1, 1) skewX(0deg); } 30% { transform: scale(1.15, 0.8) skewX(-4deg); } 60% { transform: scale(0.95, 1.08) skewX(4deg); } }
"""
    cat = _mo_geo_char("mo27-peek-cat", "width:110px;", "#777777", "#f5f5f5", "#f5f5f5", sleep=True, tail=False)
    cells = [
        '<div class="mo-cell mo27-cell" data-period="2500"><div class="mo-mount">'
        '<div class="mo27-peekbox">' + cat + '</div>'
        '</div><div class="mo-label mo27-label">にゃんにゃん</div></div>',

        '<div class="mo-cell mo27-cell" data-period="2000"><div class="mo-mount"><div class="mo27-center">'
        '<div class="mo27-paw"><i class="ring"></i><i class="pad" style="--d:0.15s"></i><i class="toe t1" style="--d:0s"></i><i class="toe t2" style="--d:0.1s"></i><i class="toe t3" style="--d:0.2s"></i><i class="toe t4" style="--d:0.25s"></i></div>'
        '</div></div><div class="mo-label mo27-label">むにゅ</div></div>',

        '<div class="mo-cell mo27-cell" data-period="3000"><div class="mo-mount"><div class="mo27-center">'
        '<div class="mo27-count"><i class="ring"></i><span style="--on:0s">1</span><span style="--on:0.9s">2</span><span style="--on:1.8s">3</span></div>'
        '</div></div><div class="mo-label mo27-label">ぽちょん</div></div>',

        '<div class="mo-cell mo27-cell" data-period="2000"><div class="mo-mount"><div class="mo27-center">'
        '<div class="mo27-sprout"><i style="--d:0s"></i><i style="--d:0.25s"></i><i style="--d:0.5s"></i></div>'
        '</div></div><div class="mo-label mo27-label">ニョキッ</div></div>',

        '<div class="mo-cell mo27-cell" data-period="2000"><div class="mo-mount"><div class="mo27-center">'
        '<div class="mo27-shapes"><i class="sq" style="--d:0s"></i><i class="ci" style="--d:0.3s"></i><i class="xx" style="--d:0.6s"></i></div>'
        '</div></div><div class="mo-label mo27-label">ぐにょん</div></div>',

        '<div class="mo-cell mo27-cell" data-period="2000"><div class="mo-mount"><div class="mo27-center">'
        '<div class="mo27-blob"><i class="top"></i><i class="bot"></i><i class="eye e1"></i><i class="eye e2"></i></div>'
        '</div></div><div class="mo-label mo27-label">ぐにゃ</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo27-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("27", "Clocks: 2500 / 2000 / 3000 / 2000 / 2000 / 2000 ms")
    )
    return _sig_section(
        "grey 640×640 stage with original geometric cats: peek, paw, count, sprout, squash",
        "Interpretation from watching the live page-2 card: timings are eye estimates, not the author's code. Cats are original geometric figures, never the author's art.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_26(tok):
    css = MO_GRID_CSS + """
  .mo26-stage { background-color: #FFFFFF; }
  .mo26-cell { background-color: #F5F5F5; border-radius: 25px; }
  .mo26-label { color: #666666; }
  .mo26-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo26-crash { position: relative; width: 220px; height: 80px; }
  .mo26-crash .big { position: absolute; left: 50%; top: 14px; width: 52px; height: 52px; margin-left: -26px; border-radius: 50%; background: linear-gradient(90deg, #333333 50%, #777777 50%); animation: mo26-big 1.2s ease-in-out 0.2s both; }
  .mo26-crash .small { position: absolute; left: 50%; top: 26px; width: 26px; height: 26px; margin-left: -13px; border-radius: 50%; background-color: #777777; animation: mo26-small 1.2s ease-in-out 0.2s both; }
  @keyframes mo26-big { 0% { transform: translateX(-70px) rotate(0deg); } 60% { transform: translateX(-8px) rotate(180deg); } 100% { transform: translateX(-8px) rotate(180deg); } }
  @keyframes mo26-small { 0% { transform: translateX(70px) rotate(0deg); } 55% { transform: translateX(10px) rotate(-160deg); } 75% { transform: translateX(30px) rotate(-220deg); } 100% { transform: translateX(30px) rotate(-220deg); } }
  .mo26-toggle { position: relative; width: 84px; height: 40px; background-color: #E8E8E8; border-radius: 9999px; }
  .mo26-toggle .knob { position: absolute; top: 4px; left: 4px; width: 32px; height: 32px; background-color: #333333; border-radius: 50%; animation: mo26-knob 1.6s ease-in-out 0.2s both; }
  @keyframes mo26-knob { 0%, 15% { transform: translateX(0); } 45%, 60% { transform: translateX(44px); } 85%, 100% { transform: translateX(0); } }
  .mo26-minus { position: relative; width: 64px; height: 64px; background-color: #777777; border-radius: 50%; animation: mo26-minus 0.9s ease-in-out 0.3s both; }
  .mo26-minus::before { content: ""; position: absolute; left: 50%; top: 50%; width: 28px; height: 5px; margin: -2px 0 0 -14px; background-color: #FFFFFF; border-radius: 3px; }
  @keyframes mo26-minus { 0%, 100% { transform: scale(1, 1); } 35% { transform: scale(1.2, 0.75); } 65% { transform: scale(0.92, 1.08); } }
  .mo26-tumble { position: relative; width: 96px; height: 96px; animation: mo26-tumble 1.4s ease-in-out 0.2s both; }
  .mo26-tumble .circ { position: absolute; inset: 0; background-color: #FFFFFF; border: 3px solid #999999; border-radius: 50%; }
  .mo26-tumble .cap { position: absolute; left: 50%; top: 50%; width: 52px; height: 18px; margin: -9px 0 0 -26px; background-color: #777777; border-radius: 9999px; animation: mo26-cap 1.4s ease-in-out 0.2s both; }
  @keyframes mo26-tumble { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  @keyframes mo26-cap { from { transform: rotate(-30deg); } to { transform: rotate(-390deg); } }
  .mo26-creep { display: flex; gap: 20px; align-items: flex-end; height: 60px; }
  .mo26-creep i { display: block; border-radius: 50%; background-color: #333333; animation: mo26-creep 0.9s ease-in-out var(--d, 0s) both; }
  .mo26-creep i:nth-child(1) { width: 14px; height: 14px; background-color: #999999; }
  .mo26-creep i:nth-child(2) { width: 20px; height: 20px; background-color: #777777; }
  .mo26-creep i:nth-child(3) { width: 26px; height: 26px; }
  @keyframes mo26-creep { 0%, 100% { transform: translate(0, 0); } 50% { transform: translate(28px, -8px); } }
  .mo26-bell { position: relative; width: 70px; height: 80px; transform-origin: top center; animation: mo26-sway 1.6s ease-in-out 0.2s both; }
  .mo26-bell .knob { position: absolute; top: 0; left: 50%; width: 10px; height: 10px; margin-left: -5px; background-color: #333333; border-radius: 50%; }
  .mo26-bell .dome { position: absolute; top: 10px; left: 7px; width: 56px; height: 44px; background-color: #333333; border-radius: 28px 28px 6px 6px; }
  .mo26-bell .lip { position: absolute; top: 52px; left: 3px; width: 64px; height: 8px; background-color: #333333; border-radius: 4px; }
  .mo26-bell .clap { position: absolute; top: 60px; left: 50%; width: 12px; height: 12px; margin-left: -6px; background-color: #777777; border-radius: 50%; animation: mo26-clap 1.6s ease-in-out 0.2s both; }
  @keyframes mo26-sway { 0%, 100% { transform: rotate(-12deg); } 50% { transform: rotate(12deg); } }
  @keyframes mo26-clap { 0%, 100% { transform: translateX(-6px); } 50% { transform: translateX(6px); } }
"""
    cells = [
        '<div class="mo-cell mo26-cell" data-period="2500"><div class="mo-mount"><div class="mo26-center">'
        '<div class="mo26-crash"><i class="big"></i><i class="small"></i></div>'
        '</div></div><div class="mo-label mo26-label">ガチャン</div></div>',

        '<div class="mo-cell mo26-cell" data-period="2000"><div class="mo-mount"><div class="mo26-center">'
        '<div class="mo26-toggle"><i class="knob"></i></div>'
        '</div></div><div class="mo-label mo26-label">カチッ</div></div>',

        '<div class="mo-cell mo26-cell" data-period="2000"><div class="mo-mount"><div class="mo26-center">'
        '<div class="mo26-minus"></div>'
        '</div></div><div class="mo-label mo26-label">むにゅ</div></div>',

        '<div class="mo-cell mo26-cell" data-period="2500"><div class="mo-mount"><div class="mo26-center">'
        '<div class="mo26-tumble"><i class="circ"></i><i class="cap"></i></div>'
        '</div></div><div class="mo-label mo26-label">カランコロン</div></div>',

        '<div class="mo-cell mo26-cell" data-period="3000"><div class="mo-mount"><div class="mo26-center">'
        '<div class="mo26-creep"><i style="--d:0s"></i><i style="--d:0.4s"></i><i style="--d:0.8s"></i></div>'
        '</div></div><div class="mo-label mo26-label">よいしょよいしょ</div></div>',

        '<div class="mo-cell mo26-cell" data-period="2000"><div class="mo-mount"><div class="mo26-center">'
        '<div class="mo26-bell"><i class="knob"></i><i class="dome"></i><i class="lip"></i><i class="clap"></i></div>'
        '</div></div><div class="mo-label mo26-label">カランカラン</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo26-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("26", "Clocks: 2500 / 2000 / 2000 / 2500 / 3000 / 2000 ms")
    )
    return _sig_section(
        "grey 640×640 stage with colliding balls, toggle, tumbling capsule &amp; bell",
        "Interpretation from watching the live page-2 card: timings are eye estimates, not the author's code.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_24(tok):
    css = MO_GRID_CSS + """
  .mo24-stage { background-color: #FFFFFF; }
  .mo24-cell { background-color: #F5F5F5; border-radius: 25px; }
  .mo24-label { color: #666666; }
  .mo24-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo24-door { position: relative; width: 130px; height: 96px; background-color: #E8E8E8; border-radius: 8px; overflow: hidden; }
  .mo24-door .leaf { position: absolute; left: 0; top: 0; width: 64px; height: 96px; background-color: #333333; border-radius: 8px 0 0 8px; animation: mo24-door 1.6s ease-in-out 0.2s both; }
  @keyframes mo24-door { 0%, 100% { transform: translateX(0); } 45%, 60% { transform: translateX(66px); } }
  .mo24-roll { width: 56px; height: 56px; border-radius: 50%; background: linear-gradient(90deg, #333333 50%, #999999 50%); animation: mo24-roll 1.4s ease-in-out 0.2s both; }
  @keyframes mo24-roll { from { transform: translateX(-60px) rotate(0deg); } to { transform: translateX(60px) rotate(360deg); } }
  .mo24-bounce { width: 72px; height: 72px; background-color: #333333; border-radius: 50%; animation: mo24-bounce 1.4s ease-in-out 0.2s both; }
  @keyframes mo24-bounce { 0% { transform: translateY(0) scale(1.18, 0.78); } 12% { transform: translateY(0) scale(1, 1); } 50% { transform: translateY(-46px) scale(1, 1); } 88% { transform: translateY(0) scale(1, 1); } 100% { transform: translateY(0) scale(1.18, 0.78); } }
  .mo24-blob { display: flex; align-items: center; }
  .mo24-blob i { display: block; width: 40px; height: 40px; margin-left: -8px; background-color: #777777; border-radius: 50%; }
  .mo24-blob i:first-child { margin-left: 0; }
  .mo24-blob { animation: mo24-squeeze 1.2s ease-in-out 0.2s both; }
  @keyframes mo24-squeeze { 0%, 100% { transform: scaleX(1) scaleY(1); } 50% { transform: scaleX(0.8) scaleY(1.15); } }
  .mo24-bar { width: 30px; height: 12px; background-color: #333333; border-radius: 9999px; animation: mo24-stretch 1s ease-in-out 0.3s both; }
  @keyframes mo24-stretch { 0%, 100% { transform: scaleX(1); } 50% { transform: scaleX(1.9); } }
  .mo24-grid { position: relative; width: 110px; height: 110px; }
  .mo24-grid i { position: absolute; background-color: #333333; border-radius: 2px; animation: mo24-blind 1.6s ease-in-out var(--d, 0s) both; }
  .mo24-grid i.h { left: 0; width: 110px; height: 10px; }
  .mo24-grid i.h1 { top: 12px; --tx: -90px; }
  .mo24-grid i.h2 { top: 50px; --tx: 90px; }
  .mo24-grid i.h3 { top: 88px; --tx: -90px; }
  .mo24-grid i.v { top: 0; width: 10px; height: 110px; }
  .mo24-grid i.v1 { left: 12px; --ty: -70px; }
  .mo24-grid i.v2 { left: 50px; --ty: 70px; }
  .mo24-grid i.v3 { left: 88px; --ty: -70px; }
  @keyframes mo24-blind { 0%, 100% { transform: translate(0, 0); opacity: 1; } 50% { transform: translate(var(--tx, 0), var(--ty, 0)); opacity: 0; } }
"""
    cells = [
        '<div class="mo-cell mo24-cell" data-period="2000"><div class="mo-mount"><div class="mo24-center">'
        '<div class="mo24-door"><i class="leaf"></i></div>'
        '</div></div><div class="mo-label mo24-label">キキーッ</div></div>',

        '<div class="mo-cell mo24-cell" data-period="2000"><div class="mo-mount"><div class="mo24-center">'
        '<div class="mo24-roll"></div>'
        '</div></div><div class="mo-label mo24-label">コロコロ</div></div>',

        '<div class="mo-cell mo24-cell" data-period="2000"><div class="mo-mount"><div class="mo24-center">'
        '<div class="mo24-bounce"></div>'
        '</div></div><div class="mo-label mo24-label">ポヨンポヨン</div></div>',

        '<div class="mo-cell mo24-cell" data-period="2000"><div class="mo-mount"><div class="mo24-center">'
        '<div class="mo24-blob"><i></i><i></i><i></i></div>'
        '</div></div><div class="mo-label mo24-label">ポヨン</div></div>',

        '<div class="mo-cell mo24-cell" data-period="2000"><div class="mo-mount"><div class="mo24-center">'
        '<div class="mo24-bar"></div>'
        '</div></div><div class="mo-label mo24-label">ピヨ〜ン</div></div>',

        '<div class="mo-cell mo24-cell" data-period="2500"><div class="mo-mount"><div class="mo24-center">'
        '<div class="mo24-grid"><i class="h h1" style="--d:0s"></i><i class="h h2" style="--d:0.15s"></i><i class="h h3" style="--d:0.3s"></i><i class="v v1" style="--d:0.45s"></i><i class="v v2" style="--d:0.6s"></i><i class="v v3" style="--d:0.75s"></i></div>'
        '</div></div><div class="mo-label mo24-label">ぁみぁみ</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo24-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("24", "Clocks: 2000 / 2000 / 2000 / 2000 / 2000 / 2500 ms")
    )
    return _sig_section(
        "grey 640×640 stage with sliding door, rolling half-dark ball &amp; blind grid",
        "Interpretation from watching the live page-2 card: timings are eye estimates, not the author's code.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_25(tok):
    css = MO_GRID_CSS + """
  .mo25-stage { background-color: #FFFFFF; }
  .mo25-cell { background-color: #F5F5F5; border-radius: 25px; }
  .mo25-label { color: #666666; }
  .mo25-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo25-scatter { position: relative; width: 140px; height: 100px; }
  .mo25-scatter i { position: absolute; left: 50%; top: 50%; animation: mo25-scatter 2.2s ease-in-out var(--d, 0s) both; }
  .mo25-scatter .x { width: 34px; height: 34px; margin: -17px 0 0 -17px; --tx: -46px; --ty: -26px; --rot: 90deg; }
  .mo25-scatter .x::before, .mo25-scatter .x::after { content: ""; position: absolute; left: 0; top: 15px; width: 34px; height: 4px; background-color: #333333; border-radius: 2px; }
  .mo25-scatter .x::before { transform: rotate(45deg); }
  .mo25-scatter .x::after { transform: rotate(-45deg); }
  .mo25-scatter .half { width: 40px; height: 20px; margin: -10px 0 0 -20px; background-color: #777777; border-radius: 40px 40px 0 0; --tx: 48px; --ty: -24px; --rot: -60deg; }
  .mo25-scatter .tri { width: 0; height: 0; margin: -16px 0 0 -18px; border-left: 18px solid transparent; border-right: 18px solid transparent; border-bottom: 32px solid #999999; --tx: 0; --ty: 34px; --rot: 120deg; }
  @keyframes mo25-scatter { 0% { transform: translate(0, 0) rotate(0deg); opacity: 1; } 35% { transform: translate(var(--tx), var(--ty)) rotate(var(--rot)); opacity: 1; } 50%, 70% { transform: translate(var(--tx), var(--ty)) rotate(var(--rot)); opacity: 0; } 85% { transform: translate(0, 0) rotate(0deg); opacity: 0; } 100% { transform: translate(0, 0) rotate(0deg); opacity: 1; } }
  .mo25-wall { position: relative; width: 120px; height: 110px; }
  .mo25-wall i { position: absolute; width: 46px; height: 22px; background-color: #333333; border-radius: 3px; animation: mo25-brick 2.6s ease-in-out var(--d, 0s) both; }
  .mo25-wall i.b1 { left: 6px; bottom: 0; }
  .mo25-wall i.b2 { right: 6px; bottom: 0; }
  .mo25-wall i.b3 { left: 6px; bottom: 26px; }
  .mo25-wall i.b4 { right: 6px; bottom: 26px; }
  .mo25-wall i.b5 { left: 37px; bottom: 52px; }
  @keyframes mo25-brick { 0% { transform: translateY(-90px) rotate(0deg); opacity: 0; } 18% { transform: translateY(0) rotate(0deg); opacity: 1; } 58% { transform: translateY(0) rotate(0deg); opacity: 1; } 78% { transform: translateY(70px) rotate(18deg); opacity: 0; } 100% { transform: translateY(70px) rotate(18deg); opacity: 0; } }
  .mo25-scribble { width: 190px; height: 90px; overflow: visible; animation: mo25-jitter 1.4s ease-in-out 0.1s both; }
  .mo25-scribble path { stroke-dasharray: 340; stroke-dashoffset: 340; animation: mo25-draw 1.4s ease-in-out 0.1s both; }
  @keyframes mo25-draw { from { stroke-dashoffset: 340; } to { stroke-dashoffset: 0; } }
  @keyframes mo25-jitter { 0% { transform: translate(0, 0); } 25% { transform: translate(1px, -1px); } 50% { transform: translate(-1px, 1px); } 75% { transform: translate(1px, 1px); } 100% { transform: translate(0, 0); } }
  .mo25-tag { position: relative; width: 120px; height: 130px; transform-origin: top center; animation: mo25-tag-swing 2.2s ease-in-out 0.1s both; }
  .mo25-tag .string { position: absolute; top: 0; left: 50%; width: 2px; height: 46px; margin-left: -1px; background-color: #999999; }
  .mo25-tag .card { position: absolute; top: 46px; left: 50%; width: 46px; height: 58px; margin-left: -23px; display: flex; align-items: center; justify-content: center; background-color: #333333; color: #FFFFFF; font-size: 28px; font-weight: 900; border-radius: 6px; }
  @keyframes mo25-tag-swing { 0% { opacity: 0; transform: rotate(-14deg); } 12% { opacity: 1; } 30% { transform: rotate(14deg); } 50% { transform: rotate(-10deg); } 70% { transform: rotate(8deg); } 82% { opacity: 1; transform: rotate(0deg); } 95%, 100% { opacity: 0; transform: rotate(0deg); } }
  .mo25-page { position: relative; width: 84px; height: 84px; perspective: 500px; }
  .mo25-page .flip { position: absolute; inset: 0; transform-style: preserve-3d; animation: mo25-flip 0.8s ease-in-out 0.4s both; }
  .mo25-page .face { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-size: 40px; font-weight: 900; color: #FFFFFF; border-radius: 14px; backface-visibility: hidden; }
  .mo25-page .face.f { background-color: #333333; }
  .mo25-page .face.b { background-color: #777777; transform: rotateY(180deg); }
  @keyframes mo25-flip { from { transform: rotateY(0deg); } to { transform: rotateY(180deg); } }
  .mo25-dots { display: flex; gap: 22px; }
  .mo25-dots i { display: block; width: 22px; height: 22px; background-color: #777777; border-radius: 50%; animation: mo25-hop 0.8s ease-in-out var(--d, 0s) both; }
  @keyframes mo25-hop { 0%, 100% { transform: translateY(0) scale(1, 1); } 40% { transform: translateY(-20px) scale(1, 1); } 55% { transform: translateY(0) scale(1.15, 0.8); } 70% { transform: translateY(0) scale(0.96, 1.05); } }
"""
    scribble_svg = (
        '<svg class="mo25-scribble" viewBox="0 0 190 90">'
        '<path d="M8 70 L28 22 L48 66 L68 18 L88 70 L108 24 L128 64 L148 20 L168 68 L182 30" fill="none" stroke="#333333" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>'
        '</svg>'
    )
    cells = [
        '<div class="mo-cell mo25-cell" data-period="2500"><div class="mo-mount"><div class="mo25-center">'
        '<div class="mo25-scatter"><i class="x" style="--d:0s"></i><i class="half" style="--d:0.1s"></i><i class="tri" style="--d:0.2s"></i></div>'
        '</div></div><div class="mo-label mo25-label">ピョーン</div></div>',

        '<div class="mo-cell mo25-cell" data-period="3000"><div class="mo-mount"><div class="mo25-center">'
        '<div class="mo25-wall"><i class="b1" style="--d:0s"></i><i class="b2" style="--d:0.2s"></i><i class="b3" style="--d:0.4s"></i><i class="b4" style="--d:0.6s"></i><i class="b5" style="--d:0.8s"></i></div>'
        '</div></div><div class="mo-label mo25-label">ガタンゴトン</div></div>',

        '<div class="mo-cell mo25-cell" data-period="2500"><div class="mo-mount"><div class="mo25-center">'
        + scribble_svg +
        '</div></div><div class="mo-label mo25-label">カキカキ</div></div>',

        '<div class="mo-cell mo25-cell" data-period="2500"><div class="mo-mount"><div class="mo25-center">'
        '<div class="mo25-tag"><i class="string"></i><div class="card">B</div></div>'
        '</div></div><div class="mo-label mo25-label">カランカラン</div></div>',

        '<div class="mo-cell mo25-cell" data-period="2500"><div class="mo-mount"><div class="mo25-center">'
        '<div class="mo25-page"><div class="flip"><div class="face f">D</div><div class="face b">C</div></div></div>'
        '</div></div><div class="mo-label mo25-label">ペラペラ</div></div>',

        '<div class="mo-cell mo25-cell" data-period="2000"><div class="mo-mount"><div class="mo25-center">'
        '<div class="mo25-dots"><i style="--d:0s"></i><i style="--d:0.3s"></i><i style="--d:0.6s"></i></div>'
        '</div></div><div class="mo-label mo25-label">ピョンピョン</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo25-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("25", "Clocks: 2500 / 3000 / 2500 / 2500 / 2500 / 2000 ms")
    )
    return _sig_section(
        "grey 640×640 stage with scattering shapes, stacking bricks &amp; flipping page",
        "Interpretation from watching the live page-2 card: timings are eye estimates, not the author's code. Three cells sit empty for part of each loop, as on the original.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_43(tok):
    css = MO_GRID_CSS + """
  .mo43-stage { background-color: #FFFFFF; }
  .mo43-cell { background-color: #F5F5F5; border-radius: 25px; }
  .mo43-label { color: #666666; }
  .mo43-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo43-tabs { position: relative; width: 140px; height: 48px; background-color: #E8E8E8; border-radius: 9999px; font-family: system-ui, sans-serif; font-size: 20px; font-weight: 900; }
  .mo43-tabs .hl { position: absolute; left: 4px; top: 4px; width: 64px; height: 40px; background-color: #333333; border-radius: 9999px; animation: mo43-tab-slide 1.4s ease-in-out 0.2s both; }
  @keyframes mo43-tab-slide { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(68px); } }
  .mo43-tabs span { position: absolute; top: 0; width: 68px; height: 48px; line-height: 48px; text-align: center; }
  .mo43-tabs span.a { left: 2px; animation: mo43-tab-a 1.4s ease-in-out 0.2s both; }
  .mo43-tabs span.b { right: 2px; animation: mo43-tab-b 1.4s ease-in-out 0.2s both; }
  @keyframes mo43-tab-a { 0%, 100% { color: #FFFFFF; } 50% { color: #333333; } }
  @keyframes mo43-tab-b { 0%, 100% { color: #333333; } 50% { color: #FFFFFF; } }
  .mo43-icons { display: flex; gap: 34px; align-items: center; }
  .mo43-icons .ic { width: 56px; height: 56px; animation: mo43-icon-pop 0.7s ease-out var(--d, 0s) both; }
  @keyframes mo43-icon-pop { 0% { transform: scale(0.7); opacity: 0; } 60% { transform: scale(1.15); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
  .mo43-pager { position: relative; width: 190px; height: 48px; display: flex; align-items: center; justify-content: space-around; font-family: system-ui, sans-serif; font-size: 20px; font-weight: 900; color: #777777; }
  .mo43-pager .ring { position: absolute; top: 4px; left: 4px; width: 40px; height: 40px; border: 3px solid #333333; border-radius: 50%; animation: mo43-ring-move 3.2s ease-in-out 0s both; }
  @keyframes mo43-ring-move { 0%, 22% { transform: translateX(0); } 28%, 47% { transform: translateX(47px); } 53%, 72% { transform: translateX(95px); } 78%, 97% { transform: translateX(142px); } 100% { transform: translateX(0); } }
  .mo43-counter { display: flex; align-items: center; gap: 14px; font-family: system-ui, sans-serif; font-weight: 900; }
  .mo43-counter .btn { display: flex; align-items: center; justify-content: center; width: 40px; height: 40px; background-color: #333333; color: #FFFFFF; font-size: 22px; border-radius: 50%; animation: mo43-btn-press 0.5s ease-in-out var(--d, 0s) both; }
  @keyframes mo43-btn-press { 0%, 100% { transform: scale(1); } 40% { transform: scale(0.88); } 65% { transform: scale(1.06); } }
  .mo43-counter .nums { position: relative; width: 30px; height: 34px; overflow: hidden; text-align: center; font-size: 28px; line-height: 34px; color: #333333; }
  .mo43-counter .nums span { position: absolute; left: 0; width: 30px; }
  .mo43-counter .nums .n1 { animation: mo43-num-out 0.5s ease-in-out 0.7s both; }
  .mo43-counter .nums .n2 { transform: translateY(34px); animation: mo43-num-in 0.5s ease-in-out 0.7s both; }
  @keyframes mo43-num-out { from { transform: translateY(0); opacity: 1; } to { transform: translateY(-34px); opacity: 0; } }
  @keyframes mo43-num-in { from { transform: translateY(34px); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
  .mo43-view { display: flex; align-items: center; gap: 14px; }
  .mo43-view .btn { padding: 10px 18px; border: 2px solid #333333; border-radius: 9999px; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 16px; font-weight: 900; color: #333333; background-color: #FFFFFF; }
  .mo43-view .icwrap { position: relative; width: 44px; height: 44px; }
  .mo43-view .ic { position: absolute; inset: 0; }
  .mo43-view .ic i { position: absolute; background-color: #333333; }
  .mo43-view .list i { left: 6px; width: 32px; height: 5px; border-radius: 3px; }
  .mo43-view .list i:nth-child(1) { top: 8px; }
  .mo43-view .list i:nth-child(2) { top: 19px; }
  .mo43-view .list i:nth-child(3) { top: 30px; }
  .mo43-view .grid i { width: 13px; height: 13px; border-radius: 3px; }
  .mo43-view .grid i:nth-child(1) { left: 6px; top: 8px; }
  .mo43-view .grid i:nth-child(2) { right: 6px; top: 8px; }
  .mo43-view .grid i:nth-child(3) { left: 6px; bottom: 8px; }
  .mo43-view .grid i:nth-child(4) { right: 6px; bottom: 8px; }
  .mo43-view .list { animation: mo43-list-out 1.8s ease-in-out 0s both; }
  .mo43-view .grid { animation: mo43-grid-in 1.8s ease-in-out 0s both; }
  @keyframes mo43-list-out { 0%, 42% { opacity: 1; transform: scale(1); } 55%, 100% { opacity: 0; transform: scale(0.7); } }
  @keyframes mo43-grid-in { 0%, 45% { opacity: 0; transform: scale(0.7); } 58%, 100% { opacity: 1; transform: scale(1); } }
  .mo43-follow { display: flex; align-items: center; gap: 8px; padding: 12px 22px; background-color: #333333; color: #FFFFFF; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 16px; font-weight: 700; border-radius: 9999px; }
  .mo43-follow .tick { display: inline-block; font-size: 18px; animation: mo43-tick 1.6s ease-in-out 0.2s both; }
  @keyframes mo43-tick { 0% { transform: scale(0); } 20% { transform: scale(1.25); } 30% { transform: scale(1); } 70% { transform: scale(1); } 85%, 100% { transform: scale(0); } }
"""
    dl_svg = (
        '<svg class="ic" style="--d:0s" viewBox="0 0 56 56">'
        '<path d="M28 8v26m0 0l-9-9m9 9l9-9M12 46h32" fill="none" stroke="#333333" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'
        '</svg>'
    )
    chart_svg = (
        '<svg class="ic" style="--d:0.6s" viewBox="0 0 56 56">'
        '<rect x="10" y="30" width="9" height="18" rx="2" fill="#333333"/>'
        '<rect x="24" y="20" width="9" height="28" rx="2" fill="#777777"/>'
        '<rect x="38" y="10" width="9" height="38" rx="2" fill="#333333"/>'
        '</svg>'
    )
    cells = [
        '<div class="mo-cell mo43-cell" data-period="2000"><div class="mo-mount"><div class="mo43-center">'
        '<div class="mo43-tabs"><i class="hl"></i><span class="a">A</span><span class="b">B</span></div>'
        '</div></div><div class="mo-label mo43-label">タブ</div></div>',

        '<div class="mo-cell mo43-cell" data-period="2500"><div class="mo-mount"><div class="mo43-center">'
        '<div class="mo43-icons">' + dl_svg + chart_svg + '</div>'
        '</div></div><div class="mo-label mo43-label">アイコン</div></div>',

        '<div class="mo-cell mo43-cell" data-period="3500"><div class="mo-mount"><div class="mo43-center">'
        '<div class="mo43-pager"><i class="ring"></i><span>1</span><span>2</span><span>3</span><span>4</span></div>'
        '</div></div><div class="mo-label mo43-label">ページネーション</div></div>',

        '<div class="mo-cell mo43-cell" data-period="2500"><div class="mo-mount"><div class="mo43-center">'
        '<div class="mo43-counter"><span class="btn" style="--d:0.3s">−</span><span class="nums"><span class="n1">1</span><span class="n2">2</span></span><span class="btn" style="--d:1.2s">+</span></div>'
        '</div></div><div class="mo-label mo43-label">個数</div></div>',

        '<div class="mo-cell mo43-cell" data-period="2500"><div class="mo-mount"><div class="mo43-center">'
        '<div class="mo43-view"><span class="btn">カラム</span><span class="icwrap"><span class="ic list"><i></i><i></i><i></i></span><span class="ic grid"><i></i><i></i><i></i><i></i></span></span></div>'
        '</div></div><div class="mo-label mo43-label">表示形式</div></div>',

        '<div class="mo-cell mo43-cell" data-period="2500"><div class="mo-mount"><div class="mo43-center">'
        '<div class="mo43-follow"><span class="tick">✓</span>フォロー中</div>'
        '</div></div><div class="mo-label mo43-label">フォロー</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo43-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("43", "Clocks: 2000 / 2500 / 3500 / 2500 / 2500 / 2500 ms")
    )
    return _sig_section(
        "grey 640×640 stage with tabs, pagination, counter &amp; follow button",
        "Interpretation from watching the live page-2 card: timings are eye estimates, not the author's code. Same controls as yu1dot-press-mechanisms and yu1dot-elastic-ui, shown here as a motions card.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_47(tok):
    css = MO_GRID_CSS + """
  .mo47-stage { background-color: #FFFFFF; }
  .mo47-cell { background-color: #F5F5F5; border-radius: 25px; }
  .mo47-label { color: #666666; }
  .mo47-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo47-tabbar { display: flex; align-items: flex-end; gap: 6px; font-family: "Noto Sans JP", system-ui, sans-serif; }
  .mo47-tabbar .tab { display: flex; align-items: center; gap: 6px; padding: 8px 12px; background-color: #FFFFFF; border: 2px solid #E0E0E0; border-bottom: none; border-radius: 8px 8px 0 0; font-size: 13px; font-weight: 700; color: #333333; transform-origin: left center; animation: mo47-tab 2.6s ease-in-out var(--d, 0s) both; }
  .mo47-tabbar .tab .x { color: #999999; font-size: 12px; }
  .mo47-tabbar .plus { align-self: center; font-size: 20px; font-weight: 900; color: #999999; }
  @keyframes mo47-tab { 0% { transform: scaleX(1); opacity: 1; } 20% { transform: scaleX(0); opacity: 0; } 45% { transform: scaleX(0); opacity: 0; } 60%, 100% { transform: scaleX(1); opacity: 1; } }
  .mo47-mode { position: relative; width: 76px; height: 76px; perspective: 400px; }
  .mo47-mode .flip { position: absolute; inset: 0; transform-style: preserve-3d; animation: mo47-flip 0.8s ease-in-out 0.4s both; }
  .mo47-mode .face { position: absolute; inset: 0; border-radius: 14px; backface-visibility: hidden; }
  .mo47-mode .face.moon { background-color: #333333; }
  .mo47-mode .face.moon::before { content: ""; position: absolute; left: 20px; top: 20px; width: 34px; height: 34px; background-color: #FFFFFF; border-radius: 50%; }
  .mo47-mode .face.moon::after { content: ""; position: absolute; left: 30px; top: 14px; width: 30px; height: 30px; background-color: #333333; border-radius: 50%; }
  .mo47-mode .face.sun { background-color: #FFFFFF; border: 3px solid #333333; transform: rotateY(180deg); }
  .mo47-mode .face.sun::before { content: ""; position: absolute; left: 50%; top: 50%; width: 26px; height: 26px; margin: -13px 0 0 -13px; background-color: #333333; border-radius: 50%; }
  .mo47-mode .face.sun::after { content: ""; position: absolute; left: 50%; top: 6px; width: 4px; height: 12px; margin-left: -2px; background-color: #333333; border-radius: 2px; box-shadow: 0 52px 0 #333333, -24px 26px 0 #333333, 24px 26px 0 #333333; }
  @keyframes mo47-flip { from { transform: rotateY(0deg); } to { transform: rotateY(180deg); } }
  .mo47-counter { display: flex; align-items: center; gap: 12px; font-family: system-ui, sans-serif; font-weight: 900; }
  .mo47-counter .btn { display: flex; align-items: center; justify-content: center; width: 38px; height: 38px; background-color: #333333; color: #FFFFFF; font-size: 20px; border-radius: 50%; }
  .mo47-counter .btn.plus { animation: mo47-plus-pulse 0.7s ease-in-out 0.6s both; }
  @keyframes mo47-plus-pulse { 0%, 100% { transform: scale(1); } 35% { transform: scale(0.85); } 60% { transform: scale(1.08); } }
  .mo47-counter .num { font-size: 26px; color: #333333; }
  .mo47-bell { position: relative; width: 80px; height: 80px; }
  .mo47-bell .body { position: absolute; left: 12px; top: 14px; width: 48px; height: 40px; background-color: #333333; border-radius: 24px 24px 6px 6px; transform-origin: top center; animation: mo47-shake 0.9s ease-in-out 0.3s both; }
  .mo47-bell .body::after { content: ""; position: absolute; bottom: -8px; left: 50%; width: 12px; height: 12px; margin-left: -6px; background-color: #777777; border-radius: 50%; }
  .mo47-bell .badge { position: absolute; right: 0; top: 0; min-width: 24px; height: 24px; padding: 0 5px; box-sizing: border-box; display: flex; align-items: center; justify-content: center; background-color: #333333; color: #FFFFFF; font-size: 13px; font-weight: 900; border-radius: 9999px; border: 2px solid #F5F5F5; }
  .mo47-bell .badge .b1 { animation: mo47-badge-1 2.2s ease-in-out 0s both; }
  .mo47-bell .badge .b12 { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; animation: mo47-badge-12 2.2s ease-in-out 0s both; }
  @keyframes mo47-shake { 0%, 100% { transform: rotate(0deg); } 20% { transform: rotate(-14deg); } 40% { transform: rotate(14deg); } 60% { transform: rotate(-10deg); } 80% { transform: rotate(8deg); } }
  @keyframes mo47-badge-1 { 0%, 40% { opacity: 1; transform: scale(1); } 50%, 100% { opacity: 0; transform: scale(0.5); } }
  @keyframes mo47-badge-12 { 0%, 45% { opacity: 0; transform: scale(0.5); } 55% { opacity: 1; transform: scale(1.2); } 65%, 100% { opacity: 1; transform: scale(1); } }
  .mo47-dates { position: relative; width: 210px; height: 48px; display: flex; align-items: center; justify-content: space-around; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 18px; font-weight: 900; color: #777777; }
  .mo47-dates .ring { position: absolute; top: 4px; left: 12px; width: 40px; height: 40px; background-color: #333333; border-radius: 50%; animation: mo47-ring-move 2.8s ease-in-out 0s both; }
  .mo47-dates span { position: relative; z-index: 1; animation: mo47-date 2.8s ease-in-out var(--on, 0s) both; }
  @keyframes mo47-date { 0%, 100% { color: #777777; } 12%, 32% { color: #FFFFFF; } }
  @keyframes mo47-ring-move { 0%, 32% { transform: translateX(0); } 38%, 62% { transform: translateX(70px); } 68%, 95% { transform: translateX(140px); } 100% { transform: translateX(0); } }
  .mo47-align { display: flex; gap: 26px; align-items: flex-end; }
  .mo47-align .col { position: relative; width: 40px; height: 52px; }
  .mo47-align .col i { position: absolute; left: 0; height: 5px; background-color: #999999; border-radius: 3px; }
  .mo47-align .col i:nth-child(1) { top: 6px; width: 40px; }
  .mo47-align .col i:nth-child(2) { top: 18px; width: 26px; }
  .mo47-align .col i:nth-child(3) { top: 30px; width: 40px; }
  .mo47-align .col.l i:nth-child(2) { left: 0; }
  .mo47-align .col.c i:nth-child(2) { left: 7px; }
  .mo47-align .col.r i:nth-child(2) { left: 14px; }
  .mo47-align .col b { position: absolute; left: 0; bottom: 0; width: 40px; height: 4px; background-color: #333333; border-radius: 2px; opacity: 0; animation: mo47-hl 2.6s ease-in-out var(--d, 0s) both; }
  @keyframes mo47-hl { 0%, 100% { opacity: 0; } 12%, 30% { opacity: 1; } }
"""
    cells = [
        '<div class="mo-cell mo47-cell" data-period="3000"><div class="mo-mount"><div class="mo47-center">'
        '<div class="mo47-tabbar"><span class="tab" style="--d:0s">タイトル <span class="x">×</span></span><span class="tab" style="--d:1.2s">タイトル <span class="x">×</span></span><span class="plus">+</span></div>'
        '</div></div><div class="mo-label mo47-label">タブ</div></div>',

        '<div class="mo-cell mo47-cell" data-period="2000"><div class="mo-mount"><div class="mo47-center">'
        '<div class="mo47-mode"><div class="flip"><div class="face moon"></div><div class="face sun"></div></div></div>'
        '</div></div><div class="mo-label mo47-label">ライト・ダークモード</div></div>',

        '<div class="mo-cell mo47-cell" data-period="2000"><div class="mo-mount"><div class="mo47-center">'
        '<div class="mo47-counter"><span class="btn">−</span><span class="num">1</span><span class="btn plus">+</span></div>'
        '</div></div><div class="mo-label mo47-label">カウンター</div></div>',

        '<div class="mo-cell mo47-cell" data-period="2500"><div class="mo-mount"><div class="mo47-center">'
        '<div class="mo47-bell"><i class="body"></i><span class="badge"><span class="b1">1</span><span class="b12">12</span></span></div>'
        '</div></div><div class="mo-label mo47-label">通知バッジ</div></div>',

        '<div class="mo-cell mo47-cell" data-period="3000"><div class="mo-mount"><div class="mo47-center">'
        '<div class="mo47-dates"><i class="ring"></i><span style="--on:0s">23日</span><span style="--on:0.9s">24日</span><span style="--on:1.8s">25日</span></div>'
        '</div></div><div class="mo-label mo47-label">現在位置</div></div>',

        '<div class="mo-cell mo47-cell" data-period="3000"><div class="mo-mount"><div class="mo47-center">'
        '<div class="mo47-align"><span class="col l"><i></i><i></i><i></i><b style="--d:0s"></b></span><span class="col c"><i></i><i></i><i></i><b style="--d:0.85s"></b></span><span class="col r"><i></i><i></i><i></i><b style="--d:1.7s"></b></span></div>'
        '</div></div><div class="mo-label mo47-label">整列</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo47-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("47", "Clocks: 3000 / 2000 / 2000 / 2500 / 3000 / 3000 ms")
    )
    return _sig_section(
        "grey 640×640 stage with browser tabs, light/dark flip, badge &amp; dates",
        "Interpretation from watching the live page-2 card: timings are eye estimates, not the author's code. Same controls as yu1dot-press-mechanisms and yu1dot-elastic-ui, shown here as a motions card.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_82(tok):
    css = MO_GRID_CSS + f"""
  .mo82-stage {{ background-color: #FFFFFF; }}
  .mo82-cell {{ background-color: #FFFFFF; border-radius: 50px; box-shadow: 0 2px 16px rgba(0, 0, 0, 0.06); }}
  .mo82-label {{ font-size: 15px; font-weight: 700; color: #333333; }}
  .mo82-pair {{ position: absolute; inset: 0; transform: translate(0, -4%) scale(1.3); display: grid; column-gap: 16px; grid-template-columns: repeat(2, auto); justify-content: center; align-items: center; }}
  .mo82-tile {{ position: relative; width: 80px; height: 80px; background-color: #FFFFFF; border-radius: 18px; overflow: hidden; }}

  .mo82-home-box {{ position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 45px; height: 45px; }}
  .mo82-u1 {{ position: absolute; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; height: 30px; animation: mo82-u1w 0.4s ease-in-out 0.1s both, mo82-u1h 0.4s ease-in-out 0.5s forwards; }}
  .mo82-u1 div {{ position: absolute; background-color: #333; border-radius: 18px; }}
  .mo82-u1 div:nth-of-type(1) {{ left: 0; bottom: 0; width: 100%; height: 6px; }}
  .mo82-u1 div:nth-of-type(2), .mo82-u1 div:nth-of-type(3) {{ bottom: 0; width: 6px; height: 100%; animation: mo82-fade1 0.1s ease-in-out 0.5s both; }}
  .mo82-u1 div:nth-of-type(2) {{ right: 0; }}
  .mo82-u1 div:nth-of-type(3) {{ left: 0; }}
  @keyframes mo82-u1w {{ from {{ width: 0; height: 6px; }} 60% {{ width: 110%; height: 6px; }} to {{ width: 100%; height: 6px; }} }}
  @keyframes mo82-u1h {{ from {{ height: 6px; }} 60% {{ height: 34px; }} to {{ height: 30px; }} }}
  @keyframes mo82-fade1 {{ from {{ opacity: 0; }} to {{ opacity: 1; }} }}
  .mo82-r1l, .mo82-r1r {{ position: absolute; top: 3px; width: 6px; height: 30px; background-color: #333; border-radius: 18px; transform-origin: center calc(100% - 3px); }}
  .mo82-r1l {{ left: 0; transform: translateY(calc(-100% + 3px)) rotate(90deg); animation: mo82-fade1 0.1s ease-in-out 0.4s both, mo82-r1l 0.5s ease-in-out 0.7s forwards; }}
  .mo82-r1r {{ right: 0; transform: translateY(calc(-100% + 3px)) rotate(-90deg); animation: mo82-fade1 0.1s ease-in-out 0.4s both, mo82-r1r 0.5s ease-in-out 0.7s forwards; }}
  @keyframes mo82-r1l {{ from {{ transform: translateY(calc(-100% + 3px)) rotate(90deg); height: 24px; }} 60% {{ transform: translateY(calc(-100% + 3px)) rotate(44deg); height: 33px; }} to {{ transform: translateY(calc(-100% + 3px)) rotate(53deg); height: 30px; }} }}
  @keyframes mo82-r1r {{ from {{ transform: translateY(calc(-100% + 3px)) rotate(-90deg); height: 24px; }} 60% {{ transform: translateY(calc(-100% + 3px)) rotate(-44deg); height: 33px; }} to {{ transform: translateY(calc(-100% + 3px)) rotate(-53deg); height: 30px; }} }}
  .mo82-door1 {{ box-sizing: border-box; position: absolute; bottom: 0; left: 50%; transform: translate(-50%, 0%); width: 20px; border-top: 6px solid #333; border-left: 6px solid #333; border-right: 6px solid #333; border-radius: 3px; opacity: 0; animation: mo82-door1 0.7s ease-in-out 0.8s both; }}
  @keyframes mo82-door1 {{ from {{ opacity: 0; width: 20px; height: 0px; }} 10% {{ opacity: 1; }} 50% {{ width: 17px; height: 25px; }} 75% {{ width: 22px; height: 18px; }} to {{ opacity: 1; width: 20px; height: 20px; }} }}

  .mo82-u2 {{ position: absolute; bottom: 0; left: 50%; transform: translateX(-50%); width: 100%; height: 30px; }}
  .mo82-u2 div {{ position: absolute; background-color: #333; border-radius: 18px; }}
  .mo82-u2 div:nth-of-type(1) {{ left: 0; bottom: 0; width: 100%; height: 6px; }}
  .mo82-u2 div:nth-of-type(2), .mo82-u2 div:nth-of-type(3) {{ bottom: 0; width: 6px; height: 100%; transform-origin: center calc(100% - 3px); }}
  .mo82-u2 div:nth-of-type(2) {{ right: 0; transform: rotate(-90deg); animation: mo82-sw-r 0.5s ease-in-out 0.1s both; }}
  .mo82-u2 div:nth-of-type(3) {{ left: 0; transform: rotate(90deg); animation: mo82-sw-l 0.5s ease-in-out 0.2s both; }}
  @keyframes mo82-sw-r {{ from {{ transform: rotate(-90deg); }} 60% {{ transform: rotate(8deg); }} to {{ transform: rotate(0deg); }} }}
  @keyframes mo82-sw-l {{ from {{ transform: rotate(90deg); }} 60% {{ transform: rotate(-8deg); }} to {{ transform: rotate(0deg); }} }}
  .mo82-r2l, .mo82-r2r {{ position: absolute; top: 3px; width: 6px; height: 30px; background-color: #333; border-radius: 18px; transform-origin: center calc(100% - 3px); }}
  .mo82-r2l {{ left: 0; animation: mo82-r2l 0.5s ease-in-out 0.6s both; }}
  .mo82-r2r {{ right: 0; animation: mo82-r2r 0.5s ease-in-out 0.7s both; }}
  @keyframes mo82-r2l {{ from {{ opacity: 0; transform: translateY(calc(-100% + 3px)) rotate(180deg); }} 1% {{ opacity: 1; }} 60% {{ transform: translateY(calc(-100% + 3px)) rotate(43deg); }} to {{ opacity: 1; transform: translateY(calc(-100% + 3px)) rotate(53deg); }} }}
  @keyframes mo82-r2r {{ from {{ opacity: 0; transform: translateY(calc(-100% + 3px)) rotate(-180deg); }} 1% {{ opacity: 1; }} 60% {{ transform: translateY(calc(-100% + 3px)) rotate(-43deg); }} to {{ opacity: 1; transform: translateY(calc(-100% + 3px)) rotate(-53deg); }} }}
  .mo82-door2 {{ position: absolute; bottom: 0; left: 50%; transform: translate(-50%, 0%); width: 20px; height: 20px; }}
  .mo82-door2 div {{ position: absolute; bottom: 0; width: 6px; height: 100%; background-color: #333; border-radius: 18px; transform-origin: center calc(100% - 3px); }}
  .mo82-door2 div:nth-of-type(1) {{ left: 0; animation: mo82-sw-l 0.5s ease-in-out 1s both; }}
  .mo82-door2 div:nth-of-type(1)::after {{ content: ""; display: block; position: absolute; bottom: 0; left: 0; width: 100%; height: 100%; background-color: #333; border-radius: 18px; transform-origin: 3px 3px; animation: mo82-lintel 0.5s ease-in-out 1.5s both; }}
  .mo82-door2 div:nth-of-type(2) {{ right: 0; animation: mo82-sw-r 0.5s ease-in-out 1.1s both; }}
  @keyframes mo82-lintel {{ from {{ transform: rotate(0deg); }} 60% {{ transform: rotate(-98deg); }} to {{ transform: rotate(-90deg); }} }}

  .mo82-du-box {{ position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 45px; height: 42px; }}
  .mo82-tray-dl {{ position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); width: 100%; height: 16px; border-left: 6px solid #333; border-right: 6px solid #333; border-bottom: 6px solid #333; border-radius: 3px; animation: mo82-tray-dl 0.7s ease-in-out 0.2s both; }}
  @keyframes mo82-tray-dl {{ from, to {{ bottom: 0; width: 100%; height: 16px; border-radius: 3px 3px 4px 4px; }} 50% {{ bottom: -14px; width: 120%; height: 30px; border-radius: 3px 3px 18px 18px; }} 75% {{ bottom: 6px; width: 95%; height: 10px; border-radius: 3px 3px 4px 4px; }} }}
  .mo82-tray-ul {{ position: absolute; left: 50%; bottom: 0; transform: translateX(-50%); width: 100%; height: 6px; border-left: 6px solid #333; border-right: 6px solid #333; border-top: 6px solid #333; animation: mo82-tray-ul 0.9s ease-in-out 0.2s both; }}
  @keyframes mo82-tray-ul {{ from, to {{ bottom: 0; width: 100%; height: 6px; border-radius: 4px 4px 3px 3px; }} 40% {{ bottom: 0; width: 92%; height: 25px; border-radius: 30px 30px 3px 3px; }} 60% {{ bottom: -10px; width: 120%; height: 6px; border-radius: 4px 4px 3px 3px; }} 80% {{ bottom: 2px; width: 95%; height: 6px; border-radius: 4px 4px 3px 3px; }} }}
  .mo82-ul-flip {{ position: absolute; inset: 0; transform: translateY(-30%) scaleY(-1); }}
  .mo82-arrow {{ position: absolute; top: 0; left: 50%; transform: translateX(-50%); width: 6px; height: 28px; background-color: #333; border-radius: 16px; animation: mo82-arrow 1.1s ease-in-out 0.1s both; }}
  .mo82-arrow::before, .mo82-arrow::after {{ content: ""; display: block; position: absolute; bottom: 0; left: 0; width: 100%; height: 16px; background-color: #333; border-radius: 16px; transform-origin: bottom; }}
  .mo82-arrow::before {{ transform: rotate(-45deg) translateX(30%); }}
  .mo82-arrow::after {{ transform: rotate(45deg) translateX(-30%); }}
  @keyframes mo82-arrow {{ from, to {{ transform: translateY(0) translateX(-50%); }} 40% {{ transform: translateY(21px) translateX(-50%); }} 60% {{ transform: translateY(-12px) translateX(-50%) rotate(3deg); }} 80% {{ transform: translateY(2px) translateX(-50%) rotate(-1deg); }} }}

  .mo82-pc-box {{ position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); width: 54px; height: 42px; }}
  .mo82-scr1 {{ box-sizing: border-box; position: relative; width: 54px; height: 32px; border: 6px solid #333; border-radius: 10px; animation: mo82-scr1-f 0.75s {MO_LINEAR_SPRING} 0s both, mo82-scr1-r 0.75s {MO_LINEAR_SPRING} 1.2s forwards; }}
  @keyframes mo82-scr1-f {{ from {{ height: 32px; transform: translateY(0) rotate(0deg); }} to {{ height: 37px; transform: translateY(3px) rotate(90deg); }} }}
  @keyframes mo82-scr1-r {{ from {{ height: 37px; transform: translateY(3px) rotate(90deg); }} to {{ height: 32px; transform: translateY(0) rotate(0deg); }} }}
  .mo82-stand {{ position: absolute; bottom: 0; left: 50%; transform: translate(-50%, 0%); width: 25px; height: 6px; background-color: #333; border-radius: 6px; animation: mo82-stand-f 0.75s {MO_LINEAR_SPRING} 0s both, mo82-stand-r 0.75s {MO_LINEAR_SPRING} 1.2s forwards; }}
  @keyframes mo82-stand-f {{ from {{ width: 25px; transform: translate(-50%, 0px); }} to {{ width: 13px; transform: translate(-50%, -31px); }} }}
  @keyframes mo82-stand-r {{ from {{ width: 13px; transform: translate(-50%, -31px); }} to {{ width: 25px; transform: translate(-50%, 0px); }} }}
  .mo82-scr2 {{ box-sizing: border-box; position: absolute; top: 0; left: 50%; transform: translate(-50%, 0%); width: 54px; height: 32px; border: 6px solid #333; border-radius: 10px; animation: mo82-scr2-f 0.75s {MO_LINEAR_SPRING} 0s both, mo82-scr2-r 0.75s {MO_LINEAR_SPRING} 1.2s forwards; }}
  @keyframes mo82-scr2-f {{ from {{ width: 54px; height: 32px; transform: translate(-50%, 0); }} to {{ width: 37px; height: 54px; transform: translate(-50%, -5px); }} }}
  @keyframes mo82-scr2-r {{ from {{ width: 37px; height: 54px; transform: translate(-50%, -5px); }} to {{ width: 54px; height: 32px; transform: translate(-50%, 0); }} }}

  .mo82-bat-grid {{ position: absolute; top: 50%; left: 50%; transform: translate(-45%, -50%); display: grid; gap: 3px; grid-template-columns: repeat(2, auto); justify-content: center; align-items: center; }}
  .mo82-bat-grid.v2 {{ animation: mo82-bat-nudge 0.6s ease-in-out 0.2s both; }}
  @keyframes mo82-bat-nudge {{ from, to {{ transform: translate(-45%, -50%); }} 50% {{ transform: translate(-40%, -50%) rotate(2deg); }} 75% {{ transform: translate(-48%, -50%) rotate(-1deg); }} }}
  .mo82-bat-tip {{ position: relative; width: 6px; height: 20px; background-color: #333; border-radius: 6px; }}
  .mo82-bat-grid.v2 .mo82-bat-tip {{ animation: mo82-tip-nudge 0.6s ease-in-out 0.3s both; }}
  @keyframes mo82-tip-nudge {{ from, to {{ transform: translateX(0); }} 50% {{ transform: translateX(50%) rotate(4deg); }} 75% {{ transform: translateX(-25%) rotate(-2deg); }} }}
  .mo82-bat-body {{ box-sizing: border-box; position: relative; width: 50px; height: 36px; border: 6px solid #333; border-radius: 10px; }}
  .mo82-bat-chamber {{ position: absolute; inset: 3px; border-radius: 3px; overflow: hidden; }}
  .mo82-bat-liq {{ position: absolute; left: 50%; bottom: 0; width: 150%; height: 150%; transform: translate(-50%, 100%); background-color: #999; border-top: 0px solid #999; animation: mo82-liq-in 1.4s ease-in-out 0.15s both, mo82-liq-out 0.35s ease-in-out 1.6s forwards; }}
  @keyframes mo82-liq-in {{ from {{ background-color: #999; transform: translate(-50%, 100%); }} 30% {{ transform: translate(-50%, 50%) rotate(7deg); }} 60% {{ transform: translate(-50%, 70%) rotate(-5deg); }} to {{ background-color: #333; transform: translate(-50%, 0%); }} }}
  @keyframes mo82-liq-out {{ from {{ transform: translate(-50%, 0%); }} to {{ transform: translate(-50%, 100%); }} }}
  .mo82-cable {{ position: absolute; top: 0%; left: 50%; transform: translate(-57%, -3px); width: 6px; height: 65%; border-radius: 18px; overflow: hidden; }}
  .mo82-cable-fill {{ position: absolute; inset: 0; background-color: #999; border-radius: 18px; transform: translateY(-100%); animation: mo82-cab-in 0.27s ease-in-out 0s both, mo82-cab-out 0.16s ease-in-out 1.3s forwards; }}
  @keyframes mo82-cab-in {{ from {{ background-color: #999; transform: translateY(-100%); }} to {{ background-color: #333; transform: translateY(0%); }} }}
  @keyframes mo82-cab-out {{ from {{ transform: translateY(0%); }} to {{ transform: translateY(100%); }} }}
  .mo82-bat-slam {{ position: absolute; inset: 3px; border-radius: 3px; overflow: hidden; background-color: #333; transform-origin: left bottom; animation: mo82-slam-in 0.5s ease-in-out 0.1s both, mo82-slam-out 0.3s ease-in-out 1.6s forwards; }}
  @keyframes mo82-slam-in {{ from {{ transform: translateX(-170%); }} 60% {{ transform: translateX(10%); }} to {{ transform: translateX(0%); }} }}
  @keyframes mo82-slam-out {{ from {{ transform: scaleY(1); }} to {{ transform: scaleY(0); }} }}
"""
    cells = [
        '<div class="mo-cell mo82-cell" data-period="2200"><div class="mo-mount"><div class="mo82-pair">'
        '<div class="mo82-tile"><div class="mo82-home-box">'
        '<div class="mo82-u1"><div></div><div></div><div></div></div>'
        '<div class="mo82-r1l"></div><div class="mo82-r1r"></div><div class="mo82-door1"></div>'
        '</div></div>'
        '<div class="mo82-tile"><div class="mo82-home-box">'
        '<div class="mo82-u2"><div></div><div></div><div></div></div>'
        '<div class="mo82-r2l"></div><div class="mo82-r2r"></div><div class="mo82-door2"><div></div><div></div></div>'
        '</div></div>'
        '</div></div><div class="mo-label mo82-label">ホーム</div></div>',

        '<div class="mo-cell mo82-cell" data-period="1400"><div class="mo-mount"><div class="mo82-pair">'
        '<div class="mo82-tile"><div class="mo82-du-box"><div class="mo82-tray-dl"></div><div class="mo82-arrow"></div></div></div>'
        '<div class="mo82-tile"><div class="mo82-du-box"><div class="mo82-tray-ul"></div><div class="mo82-ul-flip"><div class="mo82-arrow"></div></div></div></div>'
        '</div></div><div class="mo-label mo82-label">ダウン・アップロード</div></div>',

        '<div class="mo-cell mo82-cell" data-period="2400"><div class="mo-mount"><div class="mo82-pair">'
        '<div class="mo82-tile"><div class="mo82-pc-box"><div class="mo82-scr1"></div><div class="mo82-stand"></div></div></div>'
        '<div class="mo82-tile"><div class="mo82-pc-box"><div class="mo82-scr2"></div></div></div>'
        '</div></div><div class="mo-label mo82-label">PC・スマホ</div></div>',

        '<div class="mo-cell mo82-cell" data-period="2200"><div class="mo-mount"><div class="mo82-pair">'
        '<div class="mo82-tile"><div class="mo82-cable"><div class="mo82-cable-fill"></div></div><div class="mo82-bat-grid"><div class="mo82-bat-tip"></div><div class="mo82-bat-body"><div class="mo82-bat-chamber"><div class="mo82-bat-liq"></div></div></div></div></div>'
        '<div class="mo82-tile"><div class="mo82-bat-grid v2"><div class="mo82-bat-tip"></div><div class="mo82-bat-body"><div class="mo82-bat-slam"></div></div></div></div>'
        '</div></div><div class="mo-label mo82-label">電池</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo82-stage">'
        '<div class="mo-grid-2x2">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("82", "101-pt linear() &amp; clocks: 2200 / 1400 / 2400 / 2200 ms")
    )
    return _sig_section(
        "monochrome 2×2 morphing CSS line icons",
        "Pure 6px CSS bars with endcap joint pivots (center calc(100% - 3px)) and the 101-point linear() anticipation-overshoot spring.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_48(tok):
    css = MO_GRID_CSS + """
  .mo48-stage { background-color: #FFFFFF; }
  .mo48-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo48-label { color: #666666; }
  .mo48-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo48-list { display: flex; flex-direction: column; gap: 12px; }
  .mo48-list .row { display: flex; align-items: center; gap: 12px; width: 170px; height: 44px; padding: 0 16px; background-color: #FFFFFF; border-radius: 12px; animation: mo48-row-slide 2.2s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
  .mo48-list .row i { width: 12px; height: 12px; background-color: #808080; border-radius: 50%; flex: none; }
  .mo48-list .row b { width: 84px; height: 8px; background-color: #9E9E9E; border-radius: 4px; }
  @keyframes mo48-row-slide { 0% { transform: translateX(-24px); opacity: 0; } 12%, 68% { transform: translateX(0); opacity: 1; } 88%, 100% { transform: translateX(24px); opacity: 0; } }
  .mo48-select { position: relative; width: 180px; height: 52px; background-color: #FFFFFF; border-radius: 12px; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 18px; font-weight: 900; color: #555555; overflow: hidden; }
  .mo48-select .opt { position: absolute; left: 18px; top: 0; line-height: 52px; animation: mo48-cat 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) var(--d, 0s) both; }
  .mo48-select .chev { position: absolute; right: 16px; top: 0; line-height: 52px; font-size: 14px; color: #808080; }
  @keyframes mo48-cat { 0% { transform: translateY(12px); opacity: 0; } 10%, 30% { transform: translateY(0); opacity: 1; } 40%, 100% { transform: translateY(-12px); opacity: 0; } }
  .mo48-prog { position: relative; width: 200px; height: 64px; }
  .mo48-prog .track { position: absolute; left: 18px; right: 18px; top: 29px; height: 6px; background-color: #E0E0E0; border-radius: 3px; }
  .mo48-prog .fill { position: absolute; left: 18px; right: 18px; top: 29px; height: 6px; background-color: #555555; border-radius: 3px; transform-origin: left center; animation: mo48-prog-fill 2.6s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  @keyframes mo48-prog-fill { 0% { transform: scaleX(0); } 25%, 50% { transform: scaleX(0.5); } 78%, 100% { transform: scaleX(1); } }
  .mo48-prog .dot { position: absolute; top: 14px; width: 36px; height: 36px; background-color: #FFFFFF; border: 2px solid #9E9E9E; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: system-ui, sans-serif; font-size: 15px; font-weight: 900; color: #555555; animation: mo48-dot-pop 0.6s cubic-bezier(0.87, 0.05, 0.02, 0.97) var(--d, 0s) both; }
  .mo48-prog .dot:nth-child(3) { left: 0; }
  .mo48-prog .dot:nth-child(4) { left: 82px; }
  .mo48-prog .dot:nth-child(5) { right: 0; }
  @keyframes mo48-dot-pop { 0% { transform: scale(0); } 60% { transform: scale(1.15); } 100% { transform: scale(1); } }
  .mo48-follow { position: relative; width: 180px; height: 52px; }
  .mo48-follow .pill { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 8px; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 17px; font-weight: 700; border-radius: 9999px; }
  .mo48-follow .off { background-color: #555555; color: #FFFFFF; animation: mo48-follow-a 2.0s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  .mo48-follow .on { background-color: #FFFFFF; color: #555555; animation: mo48-follow-b 2.0s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo48-follow-a { 0%, 42% { transform: scale(1); opacity: 1; } 55%, 100% { transform: scale(0.92); opacity: 0; } }
  @keyframes mo48-follow-b { 0%, 42% { transform: scale(0.92); opacity: 0; } 55%, 100% { transform: scale(1); opacity: 1; } }
  .mo48-link { position: relative; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 20px; font-weight: 900; color: #555555; }
  .mo48-link .arrow { display: inline-block; animation: mo48-link-arrow 1.8s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  @keyframes mo48-link-arrow { 0%, 20% { transform: translateX(0); } 55%, 100% { transform: translateX(6px); } }
  .mo48-link .line { position: absolute; left: 0; right: 0; bottom: -8px; height: 3px; background-color: #555555; border-radius: 2px; animation: mo48-link-line 1.8s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  @keyframes mo48-link-line { 0% { transform: scaleX(0); transform-origin: left center; } 35%, 65% { transform: scaleX(1); transform-origin: left center; } 70% { transform: scaleX(1); transform-origin: right center; } 100% { transform: scaleX(0); transform-origin: right center; } }
  .mo48-swap { display: flex; gap: 54px; }
  .mo48-swap .btn { display: flex; align-items: center; justify-content: center; width: 48px; height: 48px; font-family: system-ui, sans-serif; font-size: 26px; font-weight: 900; border-radius: 50%; }
  .mo48-swap .plus { background-color: #555555; color: #FFFFFF; animation: mo48-swap-r 1.6s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  .mo48-swap .minus { background-color: #FFFFFF; color: #555555; animation: mo48-swap-l 1.6s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  @keyframes mo48-swap-r { 0%, 100% { transform: translateX(0) scale(1); } 50% { transform: translateX(102px) scale(1.08); } }
  @keyframes mo48-swap-l { 0%, 100% { transform: translateX(0) scale(1); } 50% { transform: translateX(-102px) scale(1.08); } }
"""
    cells = [
        '<div class="mo-cell mo48-cell" data-period="3000"><div class="mo-mount"><div class="mo48-center">'
        '<div class="mo48-list"><span class="row" style="--d:0s"><i></i><b></b></span><span class="row" style="--d:0.15s"><i></i><b></b></span><span class="row" style="--d:0.3s"><i></i><b></b></span></div>'
        '</div></div><div class="mo-label mo48-label">リスト</div></div>',

        '<div class="mo-cell mo48-cell" data-period="3000"><div class="mo-mount"><div class="mo48-center">'
        '<div class="mo48-select"><span class="opt" style="--d:0s">カテゴリ1</span><span class="opt" style="--d:0.8s">カテゴリ2</span><span class="opt" style="--d:1.6s">カテゴリ3</span><span class="chev">▾</span></div>'
        '</div></div><div class="mo-label mo48-label">カテゴリ</div></div>',

        '<div class="mo-cell mo48-cell" data-period="3500"><div class="mo-mount"><div class="mo48-center">'
        '<div class="mo48-prog"><i class="track"></i><i class="fill"></i><span class="dot" style="--d:0.2s">1</span><span class="dot" style="--d:1.1s">2</span><span class="dot" style="--d:2.0s">3</span></div>'
        '</div></div><div class="mo-label mo48-label">プログレス</div></div>',

        '<div class="mo-cell mo48-cell" data-period="2500"><div class="mo-mount"><div class="mo48-center">'
        '<div class="mo48-follow"><span class="pill off">フォロー</span><span class="pill on">✓ フォロー中</span></div>'
        '</div></div><div class="mo-label mo48-label">フォロー</div></div>',

        '<div class="mo-cell mo48-cell" data-period="2500"><div class="mo-mount"><div class="mo48-center">'
        '<div class="mo48-link">詳しく見る <span class="arrow">→</span><i class="line"></i></div>'
        '</div></div><div class="mo-label mo48-label">リンク</div></div>',

        '<div class="mo-cell mo48-cell" data-period="2500"><div class="mo-mount"><div class="mo48-center">'
        '<div class="mo48-swap"><span class="btn plus">+</span><span class="btn minus">−</span></div>'
        '</div></div><div class="mo-label mo48-label">入れ替え</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo48-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("48", "Clocks: 3000 / 3000 / 3500 / 2500 / 2500 / 2500 ms")
    )
    return _sig_section(
        "grey 640×640 stage with list slide, select box, progress &amp; follow toggle",
        "Interpretation from watching the live page-3 card: timings are eye estimates, not the author's code. Six grey UI basics — list slide, select box, 3-step progress, follow toggle, hover link, plus/minus swap.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_45(tok):
    css = MO_GRID_CSS + """
  .mo45-stage { background-color: #FFFFFF; }
  .mo45-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo45-label { color: #666666; }
  .mo45-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo45-pager { position: relative; width: 150px; height: 48px; display: flex; align-items: center; font-family: system-ui, sans-serif; font-size: 20px; font-weight: 900; }
  .mo45-pager .hl { position: absolute; top: 4px; left: 5px; width: 40px; height: 40px; background-color: #555555; border-radius: 50%; animation: mo45-pager-move 3.2s ease-in-out 0s both; }
  @keyframes mo45-pager-move { 0%, 28% { transform: translateX(0); } 36%, 64% { transform: translateX(50px); } 72%, 96% { transform: translateX(100px); } 100% { transform: translateX(0); } }
  .mo45-pager span { position: relative; z-index: 1; width: 50px; text-align: center; }
  .mo45-pager .p1 { animation: mo45-pnum-1 3.2s ease-in-out 0s both; }
  .mo45-pager .p2 { animation: mo45-pnum-2 3.2s ease-in-out 0s both; }
  .mo45-pager .p3 { animation: mo45-pnum-3 3.2s ease-in-out 0s both; }
  @keyframes mo45-pnum-1 { 0%, 28% { color: #FFFFFF; } 36%, 100% { color: #808080; } }
  @keyframes mo45-pnum-2 { 0%, 28% { color: #808080; } 36%, 64% { color: #FFFFFF; } 72%, 100% { color: #808080; } }
  @keyframes mo45-pnum-3 { 0%, 64% { color: #808080; } 72%, 96% { color: #FFFFFF; } 100% { color: #808080; } }
  .mo45-arrows { display: flex; gap: 36px; align-items: center; font-family: system-ui, sans-serif; font-size: 44px; font-weight: 900; color: #555555; }
  .mo45-arrows span { display: inline-block; animation: mo45-arrow-pop 1.6s ease-in-out var(--d, 0s) both; }
  @keyframes mo45-arrow-pop { 0% { transform: scale(0.7); opacity: 0.3; } 30% { transform: scale(1.15); opacity: 1; } 50%, 100% { transform: scale(1); opacity: 1; } }
  .mo45-toggles { display: flex; flex-direction: column; gap: 18px; }
  .mo45-toggle { position: relative; width: 72px; height: 36px; background-color: #9E9E9E; border-radius: 9999px; }
  .mo45-toggle .fill { position: absolute; inset: 0; background-color: #555555; border-radius: 9999px; animation: mo45-fill-a 2.2s ease-in-out 0s both; }
  .mo45-toggle.t2 .fill { animation-name: mo45-fill-b; }
  @keyframes mo45-fill-a { 0%, 40% { opacity: 1; } 60%, 100% { opacity: 0; } }
  @keyframes mo45-fill-b { 0%, 40% { opacity: 0; } 60%, 100% { opacity: 1; } }
  .mo45-toggle .knob { position: absolute; top: 4px; left: 4px; width: 28px; height: 28px; background-color: #FFFFFF; border-radius: 50%; animation: mo45-knob-a 2.2s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  .mo45-toggle.t2 .knob { animation-name: mo45-knob-b; }
  @keyframes mo45-knob-a { 0%, 40% { transform: translateX(32px); } 60%, 100% { transform: translateX(0); } }
  @keyframes mo45-knob-b { 0%, 40% { transform: translateX(0); } 60%, 100% { transform: translateX(32px); } }
  .mo45-search { display: flex; align-items: center; gap: 10px; width: 210px; height: 52px; padding: 0 18px; background-color: #FFFFFF; border: 2px solid #9E9E9E; border-radius: 9999px; }
  .mo45-search .mag { flex: none; width: 26px; height: 26px; animation: mo45-mag-pop 0.5s ease-out 0.1s both; }
  @keyframes mo45-mag-pop { 0% { transform: scale(0.7); opacity: 0; } 60% { transform: scale(1.15); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
  .mo45-search .txt { font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 18px; font-weight: 900; color: #9E9E9E; animation: mo45-search-text 2.6s ease-in-out 0.4s both; }
  @keyframes mo45-search-text { 0% { opacity: 0; transform: translateX(-6px); } 20%, 100% { opacity: 1; transform: translateX(0); } }
  .mo45-search .caret { width: 3px; height: 22px; background-color: #555555; animation: mo45-caret 1s linear 1s infinite; }
  @keyframes mo45-caret { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
  .mo45-radios { position: relative; display: flex; gap: 20px; }
  .mo45-radios .r { width: 28px; height: 28px; border: 3px solid #808080; border-radius: 50%; }
  .mo45-radios .dot { position: absolute; top: 7px; left: 7px; width: 14px; height: 14px; background-color: #555555; border-radius: 50%; animation: mo45-dot-move 2.8s ease-in-out 0s both; }
  @keyframes mo45-dot-move { 0%, 28% { transform: translateX(0); } 36%, 64% { transform: translateX(48px); } 72%, 96% { transform: translateX(96px); } 100% { transform: translateX(0); } }
  .mo45-menu { position: relative; width: 180px; height: 128px; }
  .mo45-menu .dots { position: absolute; top: 0; right: 0; display: flex; flex-direction: column; gap: 6px; align-items: center; padding: 8px; }
  .mo45-menu .dots i { display: block; width: 8px; height: 8px; background-color: #555555; border-radius: 50%; }
  .mo45-menu .list { position: absolute; top: 42px; right: 0; width: 140px; background-color: #FFFFFF; border: 2px solid #E0E0E0; border-radius: 12px; padding: 6px 0; transform-origin: top right; animation: mo45-menu-open 3.2s ease-in-out 0.2s both; }
  @keyframes mo45-menu-open { 0%, 15% { transform: scale(0.85); opacity: 0; } 30% { transform: scale(1.05); opacity: 1; } 40%, 100% { transform: scale(1); opacity: 1; } }
  .mo45-menu .list div { padding: 8px 16px; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 15px; font-weight: 700; color: #555555; animation: mo45-menu-item 3.2s ease-in-out var(--d, 0.5s) both; }
  .mo45-menu .list .del { color: #E53935; }
  @keyframes mo45-menu-item { 0%, 30% { opacity: 0; transform: translateY(-4px); } 45%, 100% { opacity: 1; transform: translateY(0); } }
"""
    mag_svg = (
        '<svg class="mag" viewBox="0 0 26 26">'
        '<circle cx="11" cy="11" r="7" fill="none" stroke="#808080" stroke-width="3"/>'
        '<line x1="16.5" y1="16.5" x2="22" y2="22" stroke="#808080" stroke-width="3" stroke-linecap="round"/>'
        '</svg>'
    )
    cells = [
        '<div class="mo-cell mo45-cell" data-period="3500"><div class="mo-mount"><div class="mo45-center">'
        '<div class="mo45-pager"><i class="hl"></i><span class="p1">1</span><span class="p2">2</span><span class="p3">3</span></div>'
        '</div></div><div class="mo-label mo45-label">ページネーション</div></div>',

        '<div class="mo-cell mo45-cell" data-period="2000"><div class="mo-mount"><div class="mo45-center">'
        '<div class="mo45-arrows"><span style="--d:0s">←</span><span style="--d:0.8s">→</span></div>'
        '</div></div><div class="mo-label mo45-label">矢印</div></div>',

        '<div class="mo-cell mo45-cell" data-period="2500"><div class="mo-mount"><div class="mo45-center">'
        '<div class="mo45-toggles"><div class="mo45-toggle"><i class="fill"></i><i class="knob"></i></div><div class="mo45-toggle t2"><i class="fill"></i><i class="knob"></i></div></div>'
        '</div></div><div class="mo-label mo45-label">トグル</div></div>',

        '<div class="mo-cell mo45-cell" data-period="3000"><div class="mo-mount"><div class="mo45-center">'
        '<div class="mo45-search">' + mag_svg + '<span class="txt">検索</span><i class="caret"></i></div>'
        '</div></div><div class="mo-label mo45-label">検索</div></div>',

        '<div class="mo-cell mo45-cell" data-period="3000"><div class="mo-mount"><div class="mo45-center">'
        '<div class="mo45-radios"><i class="dot"></i><span class="r"></span><span class="r"></span><span class="r"></span></div>'
        '</div></div><div class="mo-label mo45-label">ラジオ</div></div>',

        '<div class="mo-cell mo45-cell" data-period="3500"><div class="mo-mount"><div class="mo45-center">'
        '<div class="mo45-menu"><span class="dots"><i></i><i></i><i></i></span><div class="list"><div style="--d:0.5s">編集</div><div style="--d:0.65s">共有</div><div class="del" style="--d:0.8s">削除</div></div></div>'
        '</div></div><div class="mo-label mo45-label">メニュー</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo45-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("45", "Clocks: 3500 / 2000 / 2500 / 3000 / 3000 / 3500 ms")
    )
    return _sig_section(
        "grey 640×640 stage with pagination, toggles, search &amp; 3-dot menu",
        "Interpretation from watching the live page-3 card: timings are eye estimates, not the author's code. Grey UI basics with one red delete item in the menu.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_44(tok):
    css = MO_GRID_CSS + """
  .mo44-stage { background-color: #FFFFFF; }
  .mo44-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo44-label { color: #666666; }
  .mo44-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo44-cradle { position: relative; width: 160px; height: 104px; }
  .mo44-cradle .bar { position: absolute; left: 0; top: 0; width: 160px; height: 8px; background-color: #E0E0E0; border-radius: 4px; }
  .mo44-cradle .pend { position: absolute; top: 8px; width: 2px; height: 62px; background-color: #808080; transform-origin: top center; }
  .mo44-cradle .pend i { position: absolute; bottom: -13px; left: -12px; width: 26px; height: 26px; background-color: #808080; border-radius: 50%; }
  .mo44-cradle .p1 { left: 26px; animation: mo44-swing-l 2.4s ease-in-out 0.2s both; }
  .mo44-cradle .p2 { left: 53px; }
  .mo44-cradle .p3 { left: 80px; }
  .mo44-cradle .p4 { left: 107px; }
  .mo44-cradle .p5 { left: 134px; animation: mo44-swing-r 2.4s ease-in-out 0.2s both; }
  @keyframes mo44-swing-l { 0% { transform: rotate(0deg); } 12% { transform: rotate(-30deg); } 24%, 100% { transform: rotate(0deg); } }
  @keyframes mo44-swing-r { 0%, 50% { transform: rotate(0deg); } 62% { transform: rotate(30deg); } 74%, 100% { transform: rotate(0deg); } }
  .mo44-phones { position: relative; width: 150px; height: 110px; }
  .mo44-phones .note { position: absolute; width: 26px; height: 26px; animation: mo44-note-up 1.6s ease-in-out var(--d, 0s) both; }
  @keyframes mo44-note-up { 0% { transform: translateY(6px); opacity: 0; } 30% { opacity: 1; } 70% { opacity: 1; } 100% { transform: translateY(-16px); opacity: 0; } }
  .mo44-ring { position: relative; width: 96px; height: 96px; animation: mo44-ring-turn 1.6s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  @keyframes mo44-ring-turn { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .mo44-ring i { position: absolute; left: 50%; top: 50%; width: 14px; height: 14px; margin: -7px 0 0 -7px; background-color: #808080; border-radius: 3px; transform: rotate(var(--a)) translateY(-40px); }
  .mo44-track { position: relative; width: 130px; height: 24px; }
  .mo44-track i { position: absolute; left: 50%; top: 3px; width: 18px; height: 18px; margin-left: -9px; border-radius: 50%; }
  .mo44-track .a { background-color: #808080; animation: mo44-dot-a 2.2s ease-in-out 0.2s both; }
  .mo44-track .b { background-color: #9E9E9E; animation: mo44-dot-b 2.2s ease-in-out 0.2s both; }
  @keyframes mo44-dot-a { 0%, 100% { transform: translateX(-44px); } 50% { transform: translateX(44px); } }
  @keyframes mo44-dot-b { 0%, 100% { transform: translateX(44px); } 50% { transform: translateX(-44px); } }
  .mo44-msg { display: flex; gap: 12px; align-items: center; }
  .mo44-msg i { width: 16px; height: 16px; background-color: #808080; border-radius: 50%; animation: mo44-msg-bounce 1.2s ease-in-out var(--d, 0s) infinite; }
  @keyframes mo44-msg-bounce { 0%, 60%, 100% { transform: translateY(0); } 30% { transform: translateY(-10px); } }
  .mo44-load { font-family: system-ui, sans-serif; font-size: 34px; font-weight: 900; letter-spacing: 0.14em; color: #555555; animation: mo44-load-out 2.8s ease-in-out 0s both; }
  .mo44-load span { display: inline-block; opacity: 0; animation: mo44-load-in 0.6s ease-in-out var(--d, 0s) both; }
  @keyframes mo44-load-in { from { opacity: 0; } to { opacity: 1; } }
  @keyframes mo44-load-out { 0%, 78% { opacity: 1; } 95%, 100% { opacity: 0; } }
"""
    phones_svg = (
        '<svg viewBox="0 0 120 92" width="120" height="92">'
        '<path d="M22 74 V52 a38 38 0 0 1 76 0 V74" fill="none" stroke="#555555" stroke-width="6" stroke-linecap="round"/>'
        '<rect x="12" y="62" width="22" height="30" rx="10" fill="#808080"/>'
        '<rect x="86" y="62" width="22" height="30" rx="10" fill="#808080"/>'
        '</svg>'
    )
    note_svg = (
        '<svg viewBox="0 0 24 24" width="26" height="26">'
        '<path d="M9 18V5l11-2v13" fill="none" stroke="FILL" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>'
        '<circle cx="6.5" cy="18" r="3" fill="FILL"/>'
        '<circle cx="17.5" cy="16" r="3" fill="FILL"/>'
        '</svg>'
    )
    ring_squares = "".join(
        '<i style="--a:%ddeg"></i>' % a for a in (0, 45, 90, 135, 180, 225, 270, 315)
    )
    cells = [
        '<div class="mo-cell mo44-cell" data-period="2800"><div class="mo-mount"><div class="mo44-center">'
        '<div class="mo44-cradle"><i class="bar"></i><span class="pend p1"><i></i></span><span class="pend p2"><i></i></span><span class="pend p3"><i></i></span><span class="pend p4"><i></i></span><span class="pend p5"><i></i></span></div>'
        '</div></div><div class="mo-label mo44-label">ニュートン</div></div>',

        '<div class="mo-cell mo44-cell" data-period="3000"><div class="mo-mount"><div class="mo44-center">'
        '<div class="mo44-phones">' + phones_svg
        + '<span class="note" style="--d:0.2s; left: 108px; top: 8px;">' + note_svg.replace("FILL", "#808080") + '</span>'
        + '<span class="note" style="--d:0.6s; left: 6px; top: 2px;">' + note_svg.replace("FILL", "#9E9E9E") + '</span></div>'
        '</div></div><div class="mo-label mo44-label">ヘッドホン</div></div>',

        '<div class="mo-cell mo44-cell" data-period="2400"><div class="mo-mount"><div class="mo44-center">'
        '<div class="mo44-ring">' + ring_squares + '</div>'
        '</div></div><div class="mo-label mo44-label">回転</div></div>',

        '<div class="mo-cell mo44-cell" data-period="2600"><div class="mo-mount"><div class="mo44-center">'
        '<div class="mo44-track"><i class="a"></i><i class="b"></i></div>'
        '</div></div><div class="mo-label mo44-label">ドット</div></div>',

        '<div class="mo-cell mo44-cell" data-period="1800"><div class="mo-mount"><div class="mo44-center">'
        '<div class="mo44-msg"><i style="--d:0s"></i><i style="--d:0.15s"></i><i style="--d:0.3s"></i></div>'
        '</div></div><div class="mo-label mo44-label">メッセージ</div></div>',

        '<div class="mo-cell mo44-cell" data-period="3200"><div class="mo-mount"><div class="mo44-center">'
        '<div class="mo44-load"><span style="--d:0.2s">L</span><span style="--d:0.45s">O</span><span style="--d:0.7s">A</span><span style="--d:0.95s">D</span></div>'
        '</div></div><div class="mo-label mo44-label">LOAD</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo44-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("44", "Clocks: 2800 / 3000 / 2400 / 2600 / 1800 / 3200 ms")
    )
    return _sig_section(
        "grey 640×640 stage with newton cradle, headphones, rotating squares, dots &amp; LOAD",
        "Interpretation from watching the live page-3 card: timings are eye estimates, not the author's code. Six small grey ambient motions in a 2x3 grid.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_52(tok):
    css = MO_GRID_CSS + """
  .mo52-stage { background-color: #FFFFFF; }
  .mo52-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo52-label { color: #666666; }
  .mo52-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo52-like { display: flex; align-items: center; gap: 22px; padding: 12px 26px; background-color: #FFFFFF; border-radius: 9999px; }
  .mo52-like svg { width: 40px; height: 40px; display: block; }
  .mo52-like .up { animation: mo52-thumb-up 1.6s ease-in-out 0.1s both; }
  .mo52-like .down { animation: mo52-thumb-down 1.6s ease-in-out 0.1s both; }
  @keyframes mo52-thumb-up { 0% { transform: scale(1); opacity: 1; } 15% { transform: scale(1.18); opacity: 1; } 30%, 55% { transform: scale(1.12); opacity: 1; } 70%, 100% { transform: scale(1); opacity: 0.45; } }
  @keyframes mo52-thumb-down { 0%, 45% { transform: scale(1); opacity: 0.45; } 60% { transform: scale(1.18); opacity: 1; } 75%, 90% { transform: scale(1.12); opacity: 1; } 100% { transform: scale(1); opacity: 0.45; } }
  .mo52-tip { position: relative; width: 120px; height: 110px; }
  .mo52-tip .dot { position: absolute; left: 50%; bottom: 0; width: 36px; height: 36px; margin-left: -18px; background-color: #808080; border-radius: 50%; }
  .mo52-tip .bubble { position: absolute; left: 50%; top: 0; width: 110px; margin-left: -55px; padding: 10px 0; background-color: #555555; color: #FFFFFF; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 14px; font-weight: 700; text-align: center; border-radius: 9999px; animation: mo52-tip-pop 1.8s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  .mo52-tip .bubble i { position: absolute; left: 50%; bottom: -5px; width: 12px; height: 12px; margin-left: -6px; background-color: #555555; transform: rotate(45deg); }
  @keyframes mo52-tip-pop { 0% { transform: translateY(10px) scale(0.85); opacity: 0; } 25% { transform: translateY(0) scale(1.06); opacity: 1; } 35% { transform: translateY(0) scale(1); opacity: 1; } 75% { transform: translateY(0) scale(1); opacity: 1; } 100% { transform: translateY(8px) scale(0.9); opacity: 0; } }
  .mo52-title-mask { width: 200px; overflow: hidden; }
  .mo52-title-mask span { display: block; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 30px; font-weight: 900; color: #555555; white-space: nowrap; animation: mo52-title-slide 2.2s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  @keyframes mo52-title-slide { 0% { transform: translateX(-105%); opacity: 0; } 30% { transform: translateX(0); opacity: 1; } 70% { transform: translateX(0); opacity: 1; } 100% { transform: translateX(105%); opacity: 0; } }
  .mo52-slider { position: relative; width: 170px; height: 48px; }
  .mo52-slider .track { position: absolute; left: 0; top: 20px; width: 170px; height: 8px; background-color: #E0E0E0; border-radius: 9999px; }
  .mo52-slider .fill { position: absolute; left: 0; top: 20px; width: 170px; height: 8px; background-color: #555555; border-radius: 9999px; transform-origin: left center; animation: mo52-fill 2.2s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  .mo52-slider .knob { position: absolute; left: -6px; top: 10px; width: 28px; height: 28px; background-color: #555555; border-radius: 50%; animation: mo52-knob 2.2s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  @keyframes mo52-fill { 0%, 100% { transform: scaleX(0); } 45%, 65% { transform: scaleX(1); } }
  @keyframes mo52-knob { 0%, 100% { transform: translateX(0); } 45%, 65% { transform: translateX(148px); } }
  .mo52-morph { position: relative; width: 72px; height: 72px; }
  .mo52-morph .mini { position: absolute; inset: 12px 4px; }
  .mo52-morph .mini .track { position: absolute; left: 0; top: 20px; width: 64px; height: 8px; background-color: #E0E0E0; border-radius: 9999px; }
  .mo52-morph .mini .knob { position: absolute; left: 30px; top: 12px; width: 24px; height: 24px; background-color: #555555; border-radius: 50%; }
  .mo52-morph .mini { animation: mo52-mini-out 2.2s ease-in-out 0.1s both; }
  .mo52-morph .sun { position: absolute; inset: 0; animation: mo52-sun-in 2.2s ease-in-out 0.1s both; }
  .mo52-morph .sun i { position: absolute; left: 50%; top: 50%; background-color: #555555; border-radius: 9999px; }
  .mo52-morph .sun .core { width: 30px; height: 30px; margin: -15px 0 0 -15px; }
  .mo52-morph .sun .r1 { width: 4px; height: 12px; margin: -34px 0 0 -2px; }
  .mo52-morph .sun .r2 { width: 4px; height: 12px; margin: 22px 0 0 -2px; }
  .mo52-morph .sun .r3 { width: 12px; height: 4px; margin: -2px 0 0 -34px; }
  .mo52-morph .sun .r4 { width: 12px; height: 4px; margin: -2px 0 0 22px; }
  @keyframes mo52-mini-out { 0%, 35% { opacity: 1; transform: scale(1); } 55%, 100% { opacity: 0; transform: scale(0.7); } }
  @keyframes mo52-sun-in { 0%, 40% { opacity: 0; transform: scale(0.7) rotate(-30deg); } 60% { opacity: 1; transform: scale(1.08) rotate(0deg); } 75%, 100% { opacity: 1; transform: scale(1) rotate(0deg); } }
  .mo52-switch { position: relative; width: 140px; height: 48px; background-color: #E0E0E0; border-radius: 9999px; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 20px; font-weight: 900; }
  .mo52-switch .hl { position: absolute; left: 4px; top: 4px; width: 64px; height: 40px; background-color: #555555; border-radius: 9999px; animation: mo52-switch-slide 1.6s ease-in-out 0.2s both; }
  @keyframes mo52-switch-slide { 0%, 100% { transform: translateX(0); } 50% { transform: translateX(68px); } }
  .mo52-switch span { position: absolute; top: 0; width: 68px; height: 48px; line-height: 48px; text-align: center; }
  .mo52-switch span.a { left: 2px; animation: mo52-switch-a 1.6s ease-in-out 0.2s both; }
  .mo52-switch span.k { right: 2px; animation: mo52-switch-k 1.6s ease-in-out 0.2s both; }
  @keyframes mo52-switch-a { 0%, 100% { color: #FFFFFF; } 50% { color: #555555; } }
  @keyframes mo52-switch-k { 0%, 100% { color: #555555; } 50% { color: #FFFFFF; } }
"""
    thumb_up = (
        '<svg class="up" viewBox="0 0 40 40">'
        '<path d="M12 20v14a3 3 0 0 0 3 3h13a3 3 0 0 0 2.6-1.5l4-7a3 3 0 0 0-2.6-4.5H27l1.5-6.5A3 3 0 0 0 25 14h-2l-4 6H12z" fill="#555555"/>'
        '<rect x="7" y="20" width="4" height="17" rx="2" fill="#555555"/>'
        '</svg>'
    )
    thumb_down = (
        '<svg class="down" viewBox="0 0 40 40">'
        '<path d="M12 20V6a3 3 0 0 1 3-3h13a3 3 0 0 1 2.6 1.5l4 7a3 3 0 0 1-2.6 4.5H27l1.5 6.5A3 3 0 0 1 25 26h-2l-4-6H12z" fill="#9E9E9E"/>'
        '<rect x="7" y="3" width="4" height="17" rx="2" fill="#9E9E9E"/>'
        '</svg>'
    )
    cells = [
        '<div class="mo-cell mo52-cell" data-period="2500"><div class="mo-mount"><div class="mo52-center">'
        '<div class="mo52-like">' + thumb_up + thumb_down + '</div>'
        '</div></div><div class="mo-label mo52-label">いいね</div></div>',

        '<div class="mo-cell mo52-cell" data-period="2500"><div class="mo-mount"><div class="mo52-center">'
        '<div class="mo52-tip"><span class="bubble">ヒント<i></i></span><span class="dot"></span></div>'
        '</div></div><div class="mo-label mo52-label">ツールチップ</div></div>',

        '<div class="mo-cell mo52-cell" data-period="3000"><div class="mo-mount"><div class="mo52-center">'
        '<div class="mo52-title-mask"><span>タイトルです</span></div>'
        '</div></div><div class="mo-label mo52-label">タイトル</div></div>',

        '<div class="mo-cell mo52-cell" data-period="3000"><div class="mo-mount"><div class="mo52-center">'
        '<div class="mo52-slider"><span class="track"></span><span class="fill"></span><span class="knob"></span></div>'
        '</div></div><div class="mo-label mo52-label">スライダー</div></div>',

        '<div class="mo-cell mo52-cell" data-period="3000"><div class="mo-mount"><div class="mo52-center">'
        '<div class="mo52-morph"><span class="mini"><span class="track"></span><span class="knob"></span></span><span class="sun"><i class="core"></i><i class="r1"></i><i class="r2"></i><i class="r3"></i><i class="r4"></i></span></div>'
        '</div></div><div class="mo-label mo52-label">アイコン</div></div>',

        '<div class="mo-cell mo52-cell" data-period="2500"><div class="mo-mount"><div class="mo52-center">'
        '<div class="mo52-switch"><i class="hl"></i><span class="a">A</span><span class="k">あ</span></div>'
        '</div></div><div class="mo-label mo52-label">入力切替</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo52-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("52", "Clocks: 2500 / 2500 / 3000 / 3000 / 3000 / 2500 ms")
    )
    return _sig_section(
        "grey 640×640 stage with like/dislike capsule, tooltip, title scroll &amp; slider",
        "Interpretation from watching the live page-3 card: timings are eye estimates, not the author's code. Grey UI basics as a motions card: like/dislike, tooltip, title scroll, slider, sun icon, A/kana switch.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_62(tok):
    css = MO_GRID_CSS + """
  .mo62-stage { background-color: #FFFFFF; }
  .mo62-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo62-label { color: #666666; }
  .mo62-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo62-roller-wrap { position: relative; width: 180px; height: 92px; }
  .mo62-stripe { position: absolute; left: 0; bottom: 0; width: 180px; height: 16px; background-color: #808080; border-radius: 8px; transform-origin: left center; animation: mo62-stripe 1.8s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  @keyframes mo62-stripe { 0% { transform: scaleX(0); } 55%, 100% { transform: scaleX(1); } }
  .mo62-roller { position: absolute; left: 0; top: 8px; width: 64px; animation: mo62-roller-move 1.8s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  @keyframes mo62-roller-move { 0% { transform: translateX(0); } 55%, 100% { transform: translateX(116px); } }
  .mo62-roller .cyl { width: 64px; height: 26px; background-color: #9E9E9E; border-radius: 13px; }
  .mo62-roller .arm { position: absolute; right: 6px; top: 26px; width: 6px; height: 22px; background-color: #555555; }
  .mo62-roller .grip { position: absolute; right: 0; top: 44px; width: 34px; height: 10px; background-color: #555555; border-radius: 5px; }
  .mo62-arrows { position: relative; width: 170px; height: 60px; }
  .mo62-bar { position: absolute; left: 25px; top: 27px; width: 120px; height: 6px; background-color: #808080; border-radius: 3px; transform-origin: center; animation: mo62-bar-stretch 1.6s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  @keyframes mo62-bar-stretch { 0%, 100% { transform: scaleX(0.25); } 50% { transform: scaleX(1); } }
  .mo62-arr { position: absolute; top: 15px; width: 22px; height: 30px; background-color: #555555; }
  .mo62-arr-l { left: 0; clip-path: polygon(0 50%, 100% 0, 100% 100%); animation: mo62-arr-l 1.6s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  @keyframes mo62-arr-l { 0%, 100% { transform: translateX(62px); } 50% { transform: translateX(0); } }
  .mo62-arr-r { right: 0; clip-path: polygon(100% 50%, 0 0, 0 100%); animation: mo62-arr-r 1.6s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  @keyframes mo62-arr-r { 0%, 100% { transform: translateX(-62px); } 50% { transform: translateX(0); } }
  .mo62-box { position: relative; width: 110px; height: 110px; }
  .mo62-box .core { position: absolute; left: 37px; top: 37px; width: 36px; height: 36px; background-color: #808080; }
  .mo62-box .flap { position: absolute; width: 36px; height: 36px; background-color: #9E9E9E; animation: mo62-flap 2.2s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
  @keyframes mo62-flap { 0% { transform: scale(0); } 30% { transform: scale(1.08); } 45%, 75% { transform: scale(1); } 100% { transform: scale(0); } }
  .mo62-box .f-t { left: 37px; top: 1px; transform-origin: center bottom; }
  .mo62-box .f-b { left: 37px; bottom: 1px; transform-origin: center top; }
  .mo62-box .f-l { left: 1px; top: 37px; transform-origin: right center; }
  .mo62-box .f-r { right: 1px; top: 37px; transform-origin: left center; }
  .mo62-search { position: relative; width: 180px; height: 48px; }
  .mo62-search .fill { position: absolute; left: 0; top: 0; width: 180px; height: 48px; background-color: #FFFFFF; border-radius: 9999px; transform-origin: left center; animation: mo62-search-fill 2.2s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  @keyframes mo62-search-fill { 0% { transform: scaleX(0.27); } 35%, 75% { transform: scaleX(1); } 100% { transform: scaleX(0.27); } }
  .mo62-search .ring { position: absolute; inset: 0; box-sizing: border-box; border: 3px solid #555555; border-radius: 9999px; animation: mo62-search-ring 2.2s ease-in-out 0.2s both; }
  @keyframes mo62-search-ring { 0%, 25% { opacity: 0; } 40%, 80% { opacity: 1; } 100% { opacity: 0; } }
  .mo62-search .mag { position: absolute; left: 12px; top: 12px; width: 24px; height: 24px; }
  .mo62-search .ph { position: absolute; left: 48px; top: 20px; width: 96px; height: 8px; background-color: #9E9E9E; border-radius: 4px; animation: mo62-search-ph 2.2s ease-in-out 0.2s both; }
  @keyframes mo62-search-ph { 0%, 35% { opacity: 0; } 50%, 75% { opacity: 1; } 100% { opacity: 0; } }
  .mo62-phones { width: 120px; transform-origin: 50% 0; animation: mo62-wobble 1.8s ease-in-out 0.2s both; }
  @keyframes mo62-wobble { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(-7deg); } 50% { transform: rotate(6deg); } 75% { transform: rotate(-4deg); } }
  .mo62-lock { position: relative; width: 90px; height: 110px; }
  .mo62-shackle { position: absolute; left: 23px; top: 0; width: 44px; height: 44px; border: 6px solid #555555; border-bottom: none; border-radius: 22px 22px 0 0; transform-origin: 6px 44px; animation: mo62-shackle 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  @keyframes mo62-shackle { 0%, 30% { transform: rotate(0deg); } 55%, 75% { transform: rotate(-24deg); } 100% { transform: rotate(0deg); } }
  .mo62-lockbody { position: absolute; left: 13px; top: 38px; width: 64px; height: 56px; background-color: #808080; border-radius: 10px; animation: mo62-lock-press 2.4s ease-in-out 0.2s both; }
  @keyframes mo62-lock-press { 0%, 85% { transform: scale(1); } 92% { transform: scale(0.95); } 100% { transform: scale(1); } }
  .mo62-lockbody .hole { position: absolute; left: 26px; top: 14px; width: 12px; height: 12px; background-color: #FFFFFF; border-radius: 50%; }
  .mo62-lockbody .stem { position: absolute; left: 29px; top: 24px; width: 6px; height: 14px; background-color: #FFFFFF; border-radius: 3px; }
"""
    phones_svg = (
        '<svg class="mo62-phones" viewBox="0 0 120 100">'
        '<path d="M22 78 Q22 8 60 8 Q98 8 98 78" fill="none" stroke="#555555" stroke-width="6" stroke-linecap="round"/>'
        '<rect x="10" y="66" width="24" height="32" rx="12" fill="#808080"/>'
        '<rect x="86" y="66" width="24" height="32" rx="12" fill="#808080"/>'
        '<rect x="16" y="74" width="12" height="16" rx="6" fill="#555555"/>'
        '<rect x="92" y="74" width="12" height="16" rx="6" fill="#555555"/>'
        '</svg>'
    )
    mag_svg = (
        '<svg class="mag" viewBox="0 0 24 24">'
        '<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="#555555" stroke-width="2.5"/>'
        '<line x1="15.5" y1="15.5" x2="21" y2="21" stroke="#555555" stroke-width="2.5" stroke-linecap="round"/>'
        '</svg>'
    )
    cells = [
        '<div class="mo-cell mo62-cell" data-period="3000"><div class="mo-mount"><div class="mo62-center">'
        '<div class="mo62-roller-wrap"><div class="mo62-stripe"></div><div class="mo62-roller"><div class="cyl"></div><div class="arm"></div><div class="grip"></div></div></div>'
        '</div></div><div class="mo-label mo62-label">ローラー</div></div>',

        '<div class="mo-cell mo62-cell" data-period="2500"><div class="mo-mount"><div class="mo62-center">'
        '<div class="mo62-arrows"><div class="mo62-bar"></div><div class="mo62-arr mo62-arr-l"></div><div class="mo62-arr mo62-arr-r"></div></div>'
        '</div></div><div class="mo-label mo62-label">矢印</div></div>',

        '<div class="mo-cell mo62-cell" data-period="3000"><div class="mo-mount"><div class="mo62-center">'
        '<div class="mo62-box"><div class="core"></div><div class="flap f-t" style="--d:0s"></div><div class="flap f-r" style="--d:0.15s"></div><div class="flap f-b" style="--d:0.3s"></div><div class="flap f-l" style="--d:0.45s"></div></div>'
        '</div></div><div class="mo-label mo62-label">ボックス</div></div>',

        '<div class="mo-cell mo62-cell" data-period="3000"><div class="mo-mount"><div class="mo62-center">'
        '<div class="mo62-search"><div class="fill"></div><div class="ring"></div>' + mag_svg + '<div class="ph"></div></div>'
        '</div></div><div class="mo-label mo62-label">検索</div></div>',

        '<div class="mo-cell mo62-cell" data-period="2500"><div class="mo-mount"><div class="mo62-center">'
        + phones_svg +
        '</div></div><div class="mo-label mo62-label">ヘッドホン</div></div>',

        '<div class="mo-cell mo62-cell" data-period="3000"><div class="mo-mount"><div class="mo62-center">'
        '<div class="mo62-lock"><div class="mo62-shackle"></div><div class="mo62-lockbody"><div class="hole"></div><div class="stem"></div></div></div>'
        '</div></div><div class="mo-label mo62-label">鍵</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo62-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("62", "Clocks: 3000 / 2500 / 3000 / 3000 / 2500 / 3000 ms")
    )
    return _sig_section(
        "grey 640×640 stage with paint roller, stretch arrows, cross box, search, headphones &amp; padlock",
        "Interpretation from watching the live page-3 card: timings are eye estimates, not the author's code. Grey monochrome UI and object motions; the roller paints a darker grey stripe, not a colour.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_63(tok):
    css = MO_GRID_CSS + """
  .mo63-stage { background-color: #FFFFFF; }
  .mo63-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo63-label { color: #666666; }
  .mo63-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo63-book { position: relative; width: 140px; height: 96px; perspective: 500px; }
  .mo63-book .cover { position: absolute; inset: 0; background-color: #555555; border-radius: 8px; }
  .mo63-book .page-l { position: absolute; left: 6px; top: 6px; width: 62px; height: 84px; background-color: #E0E0E0; border-radius: 4px 0 0 4px; }
  .mo63-book .page-l i { display: block; width: 44px; height: 5px; margin: 13px 0 0 9px; background-color: #9E9E9E; border-radius: 3px; }
  .mo63-book .page-r { position: absolute; right: 6px; top: 6px; width: 62px; height: 84px; background-color: #FFFFFF; border-radius: 0 4px 4px 0; transform-origin: left center; animation: mo63-flip 2.2s cubic-bezier(0.64, 0.08, 1, 0.97) 0.4s both; }
  .mo63-book .page-r i { display: block; width: 44px; height: 5px; margin: 13px 0 0 9px; background-color: #9E9E9E; border-radius: 3px; }
  @keyframes mo63-flip { 0% { transform: rotateY(0deg); } 55%, 100% { transform: rotateY(-180deg); } }
  .mo63-pager { position: relative; width: 190px; height: 48px; display: flex; align-items: center; justify-content: space-around; font-family: system-ui, sans-serif; font-size: 20px; font-weight: 900; color: #9E9E9E; }
  .mo63-pager .ring { position: absolute; top: 4px; left: 4px; width: 40px; height: 40px; border: 3px solid #555555; border-radius: 50%; animation: mo63-ring-move 3.0s ease-in-out 0s both; }
  @keyframes mo63-ring-move { 0%, 22% { transform: translateX(0); } 28%, 47% { transform: translateX(47px); } 53%, 72% { transform: translateX(95px); } 78%, 97% { transform: translateX(142px); } 100% { transform: translateX(0); } }
  .mo63-switch { position: relative; width: 116px; height: 52px; font-family: system-ui, sans-serif; font-size: 13px; font-weight: 900; color: #FFFFFF; }
  .mo63-switch .track-off { position: absolute; inset: 0; background-color: #9E9E9E; border-radius: 9999px; }
  .mo63-switch .track-on { position: absolute; inset: 0; background-color: #555555; border-radius: 9999px; opacity: 0; animation: mo63-sw-on 1.6s ease-in-out 0s both; }
  @keyframes mo63-sw-on { 0%, 35% { opacity: 0; } 60%, 80% { opacity: 1; } 100% { opacity: 0; } }
  .mo63-switch .knob { position: absolute; left: 5px; top: 5px; width: 42px; height: 42px; background-color: #FFFFFF; border-radius: 50%; animation: mo63-knob 1.6s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo63-knob { 0%, 35% { transform: translateX(0); } 60%, 80% { transform: translateX(64px); } 100% { transform: translateX(0); } }
  .mo63-switch .on { position: absolute; left: 16px; top: 0; line-height: 52px; opacity: 0; animation: mo63-sw-on 1.6s ease-in-out 0s both; }
  .mo63-switch .off { position: absolute; right: 14px; top: 0; line-height: 52px; animation: mo63-sw-off 1.6s ease-in-out 0s both; }
  @keyframes mo63-sw-off { 0%, 35% { opacity: 1; } 60%, 80% { opacity: 0; } 100% { opacity: 1; } }
  .mo63-acc { width: 190px; }
  .mo63-acc .head { display: flex; align-items: center; justify-content: space-between; height: 46px; padding: 0 16px; background-color: #555555; color: #FFFFFF; border-radius: 10px; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 15px; font-weight: 700; }
  .mo63-acc .chev { width: 10px; height: 10px; border-right: 3px solid #FFFFFF; border-bottom: 3px solid #FFFFFF; transform: rotate(45deg); animation: mo63-chev 2.4s ease-in-out 0s both; }
  @keyframes mo63-chev { 0%, 15% { transform: rotate(45deg); } 45%, 75% { transform: rotate(225deg); } 100% { transform: rotate(45deg); } }
  .mo63-acc .panel { margin-top: 8px; padding: 14px; background-color: #E0E0E0; border-radius: 10px; transform-origin: top; animation: mo63-acc-panel 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  .mo63-acc .panel i { display: block; height: 6px; background-color: #9E9E9E; border-radius: 3px; }
  .mo63-acc .panel i:nth-child(1) { width: 100%; }
  .mo63-acc .panel i:nth-child(2) { width: 70%; margin-top: 8px; }
  @keyframes mo63-acc-panel { 0%, 15% { transform: scaleY(0); opacity: 0; } 45%, 75% { transform: scaleY(1); opacity: 1; } 100% { transform: scaleY(0); opacity: 0; } }
  .mo63-flip { position: relative; width: 76px; height: 88px; perspective: 300px; }
  .mo63-flip span { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background-color: #555555; color: #FFFFFF; border-radius: 10px; font-family: system-ui, sans-serif; font-size: 44px; font-weight: 900; }
  .mo63-flip .n1 { animation: mo63-flip-out 0.6s ease-in-out 0.9s both; }
  .mo63-flip .n2 { transform: rotateX(90deg); animation: mo63-flip-in 0.6s ease-in-out 0.9s both; }
  @keyframes mo63-flip-out { from { transform: rotateX(0deg); opacity: 1; } to { transform: rotateX(-90deg); opacity: 0; } }
  @keyframes mo63-flip-in { from { transform: rotateX(90deg); opacity: 0; } to { transform: rotateX(0deg); opacity: 1; } }
  .mo63-flip .bar { position: absolute; left: 0; right: 0; top: 50%; height: 2px; margin-top: -1px; background-color: #9E9E9E; }
  .mo63-dock { display: flex; align-items: flex-end; gap: 10px; }
  .mo63-dock .blk { width: 36px; height: 36px; background-color: #808080; border-radius: 9px; transform-origin: bottom center; animation: mo63-dock 0.7s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
  .mo63-dock .blk:nth-child(2) { background-color: #9E9E9E; }
  .mo63-dock .blk:nth-child(3) { background-color: #555555; }
  .mo63-dock .blk:nth-child(4) { background-color: #9E9E9E; }
  @keyframes mo63-dock { 0%, 100% { transform: scale(1) translateY(0); } 50% { transform: scale(1.45) translateY(-12px); } }
"""
    cells = [
        '<div class="mo-cell mo63-cell" data-period="3600"><div class="mo-mount"><div class="mo63-center">'
        '<div class="mo63-book"><i class="cover"></i><span class="page-l"><i></i><i></i><i></i></span><span class="page-r"><i></i><i></i><i></i></span></div>'
        '</div></div><div class="mo-label mo63-label">カルーセル</div></div>',

        '<div class="mo-cell mo63-cell" data-period="3500"><div class="mo-mount"><div class="mo63-center">'
        '<div class="mo63-pager"><i class="ring"></i><span>1</span><span>2</span><span>3</span><span>4</span></div>'
        '</div></div><div class="mo-label mo63-label">ページネーション</div></div>',

        '<div class="mo-cell mo63-cell" data-period="2200"><div class="mo-mount"><div class="mo63-center">'
        '<div class="mo63-switch"><i class="track-off"></i><i class="track-on"></i><span class="on">ON</span><span class="off">OFF</span><i class="knob"></i></div>'
        '</div></div><div class="mo-label mo63-label">スイッチ</div></div>',

        '<div class="mo-cell mo63-cell" data-period="3000"><div class="mo-mount"><div class="mo63-center">'
        '<div class="mo63-acc"><div class="head"><span>セクション</span><i class="chev"></i></div><div class="panel"><i></i><i></i></div></div>'
        '</div></div><div class="mo-label mo63-label">アコーディオン</div></div>',

        '<div class="mo-cell mo63-cell" data-period="2500"><div class="mo-mount"><div class="mo63-center">'
        '<div class="mo63-flip"><span class="n1">1</span><span class="n2">2</span><i class="bar"></i></div>'
        '</div></div><div class="mo-label mo63-label">カウンター</div></div>',

        '<div class="mo-cell mo63-cell" data-period="3200"><div class="mo-mount"><div class="mo63-center">'
        '<div class="mo63-dock"><i class="blk" style="--d:0s"></i><i class="blk" style="--d:0.25s"></i><i class="blk" style="--d:0.5s"></i><i class="blk" style="--d:0.75s"></i><i class="blk" style="--d:1s"></i></div>'
        '</div></div><div class="mo-label mo63-label">ドック</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo63-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("63", "Clocks: 3600 / 3500 / 2200 / 3000 / 2500 / 3200 ms")
    )
    return _sig_section(
        "grey 640×640 stage with book carousel, switch, accordion, counter flip &amp; dock blocks",
        "Interpretation from watching the live page-3 card: timings are eye estimates, not the author's code. Grey UI components as a motions card — book carousel, pagination, switch, accordion, counter flip, dock blocks.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_64(tok):
    css = MO_GRID_CSS + """
  .mo64-stage { background-color: #FFFFFF; }
  .mo64-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo64-label { color: #666666; }
  .mo64-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo64-door-scene { perspective: 500px; }
  .mo64-door-frame { position: relative; width: 110px; height: 150px; border: 6px solid #9E9E9E; border-radius: 4px; }
  .mo64-door { position: absolute; left: 0; top: 0; width: 98px; height: 138px; background-color: #808080; border-radius: 2px; transform-origin: left center; animation: mo64-door 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  .mo64-door i { position: absolute; right: 12px; top: 50%; width: 10px; height: 10px; margin-top: -5px; background-color: #FFFFFF; border-radius: 50%; }
  @keyframes mo64-door { 0% { transform: rotateY(0deg); } 45% { transform: rotateY(-88deg); } 60% { transform: rotateY(-88deg); } 100% { transform: rotateY(0deg); } }
  .mo64-cubes { display: flex; gap: 34px; align-items: center; perspective: 400px; }
  .mo64-cube { position: relative; width: 64px; height: 64px; transform-style: preserve-3d; animation: mo64-cube-spin 2s cubic-bezier(0.87, 0.05, 0.02, 0.97) var(--d, 0s) both; }
  .mo64-cube i { position: absolute; inset: 0; }
  .mo64-cube i:nth-child(1) { background-color: #808080; transform: translateZ(32px); }
  .mo64-cube i:nth-child(2) { background-color: #9E9E9E; transform: rotateX(90deg) translateZ(32px); }
  .mo64-cube i:nth-child(3) { background-color: #666666; transform: rotateY(90deg) translateZ(32px); }
  @keyframes mo64-cube-spin { from { transform: rotateX(-18deg) rotateY(0deg); } to { transform: rotateX(-18deg) rotateY(360deg); } }
  .mo64-panel { position: relative; display: flex; flex-direction: column; align-items: center; gap: 14px; }
  .mo64-trap { width: 150px; height: 90px; background-color: #808080; clip-path: polygon(18% 0, 82% 0, 100% 100%, 0 100%); animation: mo64-trap-pop 1.8s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  @keyframes mo64-trap-pop { 0% { transform: scale(0.75); opacity: 0; } 40% { transform: scale(1.12); opacity: 1; } 60% { transform: scale(1); opacity: 1; } 100% { transform: scale(0.75); opacity: 0; } }
  .mo64-ground { width: 170px; height: 8px; background-color: #E0E0E0; border-radius: 4px; }
  .mo64-pillar-wrap { position: relative; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; height: 150px; }
  .mo64-pillar { width: 40px; height: 130px; background-color: #808080; border-radius: 6px 6px 0 0; transform-origin: center bottom; animation: mo64-pillar 2s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  @keyframes mo64-pillar { 0% { transform: scaleY(0.35); } 45% { transform: scaleY(1.05); } 60% { transform: scaleY(1); } 100% { transform: scaleY(0.35); } }
  .mo64-base { width: 96px; height: 10px; background-color: #9E9E9E; border-radius: 5px; }
  .mo64-cards { display: flex; gap: 20px; perspective: 500px; }
  .mo64-card { display: flex; align-items: center; justify-content: center; width: 64px; height: 88px; background-color: #808080; color: #FFFFFF; font-family: system-ui, sans-serif; font-size: 28px; font-weight: 900; border-radius: 12px; animation: mo64-flip 0.8s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
  @keyframes mo64-flip { from { transform: rotateX(0deg); } to { transform: rotateX(360deg); } }
  .mo64-xfade { position: relative; width: 120px; height: 120px; }
  .mo64-xfade .st { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; font-family: system-ui, sans-serif; font-size: 44px; font-weight: 900; color: #FFFFFF; border-radius: 20px; }
  .mo64-xfade .st-a { background-color: #808080; animation: mo64-x-a 2.2s ease-in-out 0s both; }
  .mo64-xfade .st-b { background-color: #9E9E9E; animation: mo64-x-b 2.2s ease-in-out 0s both; }
  @keyframes mo64-x-a { 0%, 45% { opacity: 1; } 55%, 100% { opacity: 0; } }
  @keyframes mo64-x-b { 0%, 45% { opacity: 0; } 55%, 100% { opacity: 1; } }
"""
    cells = [
        '<div class="mo-cell mo64-cell" data-period="3000"><div class="mo-mount"><div class="mo64-center">'
        '<div class="mo64-door-scene"><div class="mo64-door-frame"><div class="mo64-door"><i></i></div></div></div>'
        '</div></div><div class="mo-label mo64-label">ドア</div></div>',

        '<div class="mo-cell mo64-cell" data-period="2800"><div class="mo-mount"><div class="mo64-center">'
        '<div class="mo64-cubes"><div class="mo64-cube" style="--d:0s"><i></i><i></i><i></i></div>'
        '<div class="mo64-cube" style="--d:0.5s"><i></i><i></i><i></i></div></div>'
        '</div></div><div class="mo-label mo64-label">キューブ</div></div>',

        '<div class="mo-cell mo64-cell" data-period="2600"><div class="mo-mount"><div class="mo64-center">'
        '<div class="mo64-panel"><div class="mo64-trap"></div><div class="mo64-ground"></div></div>'
        '</div></div><div class="mo-label mo64-label">パネル</div></div>',

        '<div class="mo-cell mo64-cell" data-period="2800"><div class="mo-mount"><div class="mo64-center">'
        '<div class="mo64-pillar-wrap"><div class="mo64-pillar"></div><div class="mo64-base"></div></div>'
        '</div></div><div class="mo-label mo64-label">柱</div></div>',

        '<div class="mo-cell mo64-cell" data-period="3200"><div class="mo-mount"><div class="mo64-center">'
        '<div class="mo64-cards"><div class="mo64-card" style="--d:0.2s">A</div><div class="mo64-card" style="--d:0.9s">B</div></div>'
        '</div></div><div class="mo-label mo64-label">カード</div></div>',

        '<div class="mo-cell mo64-cell" data-period="2800"><div class="mo-mount"><div class="mo64-center">'
        '<div class="mo64-xfade"><div class="st st-a">A</div><div class="st st-b">B</div></div>'
        '</div></div><div class="mo-label mo64-label">クロスフェード</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo64-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("64", "Clocks: 3000 / 2800 / 2600 / 2800 / 3200 / 2800 ms")
    )
    return _sig_section(
        "grey 640×640 stage with door rotate, cubes, trapezoid panel, pillar, flip cards &amp; crossfade",
        "Interpretation from watching the live page-3 card: timings are eye estimates, not the author's code. Grey 3D and transition motions — door, cubes, trapezoid, pillar, flip cards, crossfade.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_65(tok):
    css = MO_GRID_CSS + """
  .mo65-stage { background-color: #FFFFFF; }
  .mo65-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo65-label { color: #666666; }
  .mo65-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo65-tabs { position: relative; width: 184px; height: 48px; background-color: #E8E8E8; border-radius: 9999px; font-family: system-ui, sans-serif; font-size: 20px; font-weight: 900; }
  .mo65-tabs .hl { position: absolute; left: 4px; top: 4px; width: 56px; height: 40px; background-color: #555555; border-radius: 9999px; animation: mo65-tab-slide 2.2s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  @keyframes mo65-tab-slide { 0%, 18% { transform: translateX(0); } 26%, 44% { transform: translateX(60px); } 52%, 70% { transform: translateX(120px); } 78%, 100% { transform: translateX(0); } }
  .mo65-tabs span { position: absolute; top: 0; width: 60px; height: 48px; line-height: 48px; text-align: center; }
  .mo65-tabs span.a { left: 2px; animation: mo65-tab-a 2.2s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  .mo65-tabs span.b { left: 62px; animation: mo65-tab-b 2.2s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  .mo65-tabs span.c { left: 122px; animation: mo65-tab-c 2.2s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  @keyframes mo65-tab-a { 0%, 18% { color: #FFFFFF; } 26%, 100% { color: #555555; } }
  @keyframes mo65-tab-b { 0%, 18% { color: #555555; } 26%, 44% { color: #FFFFFF; } 52%, 100% { color: #555555; } }
  @keyframes mo65-tab-c { 0%, 44% { color: #555555; } 52%, 70% { color: #FFFFFF; } 78%, 100% { color: #555555; } }
  .mo65-capsule { position: relative; width: 140px; height: 56px; }
  .mo65-capsule .half { position: absolute; top: 0; width: 70px; height: 56px; background-color: #555555; }
  .mo65-capsule .hl { left: 0; border-radius: 28px 0 0 28px; animation: mo65-cap-l 1.8s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  .mo65-capsule .hr { right: 0; border-radius: 0 28px 28px 0; animation: mo65-cap-r 1.8s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  @keyframes mo65-cap-l { 0%, 15% { transform: translateX(0) rotate(0deg); } 35%, 55% { transform: translateX(-28px) rotate(-4deg); } 75% { transform: translateX(6px) rotate(1deg); } 100% { transform: translateX(0) rotate(0deg); } }
  @keyframes mo65-cap-r { 0%, 15% { transform: translateX(0) rotate(0deg); } 35%, 55% { transform: translateX(28px) rotate(4deg); } 75% { transform: translateX(-6px) rotate(-1deg); } 100% { transform: translateX(0) rotate(0deg); } }
  .mo65-sticker { position: relative; width: 96px; height: 96px; animation: mo65-sticker-lift 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  @keyframes mo65-sticker-lift { 0%, 20% { transform: translateY(0) rotate(0deg); } 45%, 65% { transform: translateY(-6px) rotate(-4deg); } 100% { transform: translateY(0) rotate(0deg); } }
  .mo65-sticker .body { position: absolute; inset: 0; background-color: #808080; border-radius: 12px; }
  .mo65-sticker .under { position: absolute; right: 0; bottom: 0; width: 36px; height: 36px; background-color: #E0E0E0; clip-path: polygon(100% 0, 100% 100%, 0 100%); }
  .mo65-sticker .flap { position: absolute; right: 0; bottom: 0; width: 36px; height: 36px; background-color: #9E9E9E; clip-path: polygon(100% 0, 100% 100%, 0 100%); transform-origin: 100% 100%; animation: mo65-peel 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  @keyframes mo65-peel { 0%, 20% { transform: rotate(0deg); } 45%, 65% { transform: rotate(-105deg); } 100% { transform: rotate(0deg); } }
  .mo65-rods { position: relative; width: 150px; height: 120px; }
  .mo65-rods .rod { position: absolute; top: 5px; width: 8px; height: 110px; background-color: #808080; border-radius: 4px; }
  .mo65-rods .rod.l { left: 22px; }
  .mo65-rods .rod.r { right: 22px; }
  .mo65-rods .ball { position: absolute; left: 50%; top: 46px; width: 28px; height: 28px; margin-left: -14px; background-color: #555555; border-radius: 50%; animation: mo65-ball 2.2s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  @keyframes mo65-ball { 0% { transform: translateX(-34px) translateY(0); } 25% { transform: translateX(0) translateY(-6px); } 50% { transform: translateX(34px) translateY(0); } 75% { transform: translateX(0) translateY(-6px); } 100% { transform: translateX(-34px) translateY(0); } }
  .mo65-tail { position: relative; width: 130px; height: 110px; }
  .mo65-tail .body { position: absolute; left: 50%; bottom: 0; width: 92px; height: 72px; margin-left: -46px; background-color: #808080; border-radius: 36px; }
  .mo65-tail .body i { position: absolute; top: 26px; width: 8px; height: 8px; background-color: #EEEEEE; border-radius: 50%; }
  .mo65-tail .body i:nth-child(1) { left: 28px; }
  .mo65-tail .body i:nth-child(2) { right: 28px; }
  .mo65-tail .tail { position: absolute; left: calc(50% + 32px); bottom: 16px; width: 10px; height: 46px; background-color: #808080; border-radius: 5px; transform-origin: 50% 100%; animation: mo65-wag 1.6s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  @keyframes mo65-wag { 0%, 100% { transform: rotate(-28deg); } 25% { transform: rotate(28deg); } 50% { transform: rotate(-28deg); } 75% { transform: rotate(28deg); } }
  .mo65-draw rect { stroke-dasharray: 456; stroke-dashoffset: 456; animation: mo65-draw 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  @keyframes mo65-draw { 0% { stroke-dashoffset: 456; } 35%, 70% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: 456; } }
"""
    draw_svg = (
        '<svg class="mo65-draw" viewBox="0 0 130 130" width="130" height="130">'
        '<text x="65" y="88" text-anchor="middle" font-size="64" font-weight="900" fill="#555555" font-family="system-ui, sans-serif">A</text>'
        '<rect x="8" y="8" width="114" height="114" rx="10" fill="none" stroke="#555555" stroke-width="4"/>'
        '</svg>'
    )
    cells = [
        '<div class="mo-cell mo65-cell" data-period="2600"><div class="mo-mount"><div class="mo65-center">'
        '<div class="mo65-tabs"><i class="hl"></i><span class="a">A</span><span class="b">B</span><span class="c">C</span></div>'
        '</div></div><div class="mo-label mo65-label">タブ</div></div>',

        '<div class="mo-cell mo65-cell" data-period="2400"><div class="mo-mount"><div class="mo65-center">'
        '<div class="mo65-capsule"><i class="half hl"></i><i class="half hr"></i></div>'
        '</div></div><div class="mo-label mo65-label">カプセル</div></div>',

        '<div class="mo-cell mo65-cell" data-period="3000"><div class="mo-mount"><div class="mo65-center">'
        '<div class="mo65-sticker"><i class="body"></i><i class="under"></i><i class="flap"></i></div>'
        '</div></div><div class="mo-label mo65-label">シール</div></div>',

        '<div class="mo-cell mo65-cell" data-period="2800"><div class="mo-mount"><div class="mo65-center">'
        '<div class="mo65-rods"><i class="rod l"></i><i class="rod r"></i><i class="ball"></i></div>'
        '</div></div><div class="mo-label mo65-label">ボール</div></div>',

        '<div class="mo-cell mo65-cell" data-period="2200"><div class="mo-mount"><div class="mo65-center">'
        '<div class="mo65-tail"><i class="tail"></i><span class="body"><i></i><i></i></span></div>'
        '</div></div><div class="mo-label mo65-label">しっぽ</div></div>',

        '<div class="mo-cell mo65-cell" data-period="3000"><div class="mo-mount"><div class="mo65-center">'
        + draw_svg +
        '</div></div><div class="mo-label mo65-label">囲み</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo65-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("65", "Clocks: 2600 / 2400 / 3000 / 2800 / 2200 / 3000 ms")
    )
    return _sig_section(
        "grey 640×640 stage with tab slide, capsule snap, sticker peel, ball and rods, tail wag &amp; drawn rectangle",
        "Interpretation from watching the live page-3 card: timings are eye estimates, not the author's code. Grey physical-feel motions — tab slide, capsule snap, sticker peel, ball between rods, tail wag, rectangle drawn around A.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_67(tok):
    css = MO_GRID_CSS + """
  .mo67-stage { background-color: #FFFFFF; }
  .mo67-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo67-label { color: #666666; }
  .mo67-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo67-bld { width: 110px; height: 130px; background-color: #808080; border-radius: 6px 6px 0 0; display: grid; grid-template-columns: repeat(3, 18px); grid-auto-rows: 18px; gap: 10px; justify-content: center; align-content: center; }
  .mo67-bld i { background-color: #FFFFFF; border-radius: 2px; animation: mo67-win 0.5s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
  @keyframes mo67-win { from { opacity: 0.2; } to { opacity: 1; } }
  .mo67-mail { position: relative; width: 140px; height: 100px; perspective: 300px; }
  .mo67-mail .back { position: absolute; left: 0; top: 34px; width: 140px; height: 66px; background-color: #808080; border-radius: 8px; }
  .mo67-mail .letter { position: absolute; left: 16px; top: 8px; width: 108px; height: 58px; background-color: #E0E0E0; border-radius: 6px; z-index: 1; animation: mo67-letter 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo67-letter { 0%, 20% { transform: translateY(24px); opacity: 0; } 45%, 65% { transform: translateY(-6px); opacity: 1; } 90%, 100% { transform: translateY(24px); opacity: 0; } }
  .mo67-mail .flap { position: absolute; left: 0; top: 34px; width: 140px; height: 50px; background-color: #9E9E9E; clip-path: polygon(0 0, 100% 0, 50% 100%); transform-origin: top center; z-index: 3; animation: mo67-flap 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo67-flap { 0%, 15% { transform: rotateX(0deg); } 40%, 65% { transform: rotateX(180deg); } 90%, 100% { transform: rotateX(0deg); } }
  .mo67-mail .front { position: absolute; left: 0; bottom: 0; width: 140px; height: 66px; background-color: #808080; clip-path: polygon(0 0, 50% 70%, 100% 0, 100% 100%, 0 100%); border-radius: 0 0 8px 8px; z-index: 2; }
  .mo67-flip { position: relative; width: 110px; height: 88px; background-color: #555555; border-radius: 12px; overflow: hidden; font-family: system-ui, sans-serif; font-size: 44px; font-weight: 900; color: #FFFFFF; }
  .mo67-flip .d { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; }
  .mo67-flip .d1 { animation: mo67-fd1 2.4s ease-in-out 0s both; }
  .mo67-flip .d2 { animation: mo67-fd2 2.4s ease-in-out 0s both; }
  @keyframes mo67-fd1 { 0%, 42% { opacity: 1; } 58%, 100% { opacity: 0; } }
  @keyframes mo67-fd2 { 0%, 42% { opacity: 0; } 58%, 100% { opacity: 1; } }
  .mo67-flip .mid { position: absolute; left: 0; right: 0; top: 50%; height: 2px; margin-top: -1px; background-color: #EEEEEE; opacity: 0.5; }
  .mo67-flip .topflap { position: absolute; left: 0; right: 0; top: 0; height: 50%; background-color: #808080; transform-origin: bottom center; animation: mo67-topflap 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo67-topflap { 0%, 30% { transform: rotateX(0deg); } 55%, 75% { transform: rotateX(-180deg); } 95%, 100% { transform: rotateX(0deg); } }
  .mo67-car { position: absolute; left: 50%; top: 50%; width: 120px; height: 60px; margin: -30px 0 0 -60px; animation: mo67-car 10s linear 0s both; }
  @keyframes mo67-car { 0%, 78% { transform: translateX(-200px); opacity: 0; } 80% { opacity: 1; } 96% { transform: translateX(200px); opacity: 1; } 97%, 100% { transform: translateX(200px); opacity: 0; } }
  .mo67-shadowwrap { position: relative; width: 180px; height: 110px; }
  .mo67-block { position: absolute; left: 62px; top: 8px; width: 56px; height: 56px; background-color: #808080; border-radius: 10px; animation: mo67-block 2.8s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo67-block { 0%, 15% { transform: translateX(-50px); } 55%, 75% { transform: translateX(50px); } 90%, 100% { transform: translateX(-50px); } }
  .mo67-shadow { position: absolute; left: 62px; top: 88px; width: 56px; height: 12px; background-color: #E0E0E0; border-radius: 50%; animation: mo67-sh 2.8s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo67-sh { 0%, 30% { transform: translateX(-50px) scaleX(1); } 65%, 80% { transform: translateX(50px) scaleX(0.8); } 95%, 100% { transform: translateX(-50px) scaleX(1); } }
  .mo67-sky { position: relative; width: 120px; height: 120px; }
  .mo67-sky svg { position: absolute; inset: 0; }
  .mo67-sun { animation: mo67-sun 3.2s ease-in-out 0s both; }
  .mo67-moon { animation: mo67-moon 3.2s ease-in-out 0s both; }
  @keyframes mo67-sun { 0%, 40% { opacity: 1; transform: scale(1); } 60%, 100% { opacity: 0; transform: scale(0.6); } }
  @keyframes mo67-moon { 0%, 40% { opacity: 0; transform: scale(0.6); } 60%, 100% { opacity: 1; transform: scale(1); } }
"""
    car_svg = (
        '<svg viewBox="0 0 120 60" width="120" height="60">'
        '<rect x="32" y="8" width="42" height="22" rx="7" fill="#555555"/>'
        '<rect x="8" y="26" width="104" height="18" rx="9" fill="#555555"/>'
        '<circle cx="32" cy="46" r="9" fill="#555555"/><circle cx="32" cy="46" r="3.5" fill="#EEEEEE"/>'
        '<circle cx="88" cy="46" r="9" fill="#555555"/><circle cx="88" cy="46" r="3.5" fill="#EEEEEE"/>'
        '</svg>'
    )
    sun_svg = (
        '<svg class="mo67-sun" viewBox="0 0 120 120" width="120" height="120">'
        '<g stroke="#555555" stroke-width="5" stroke-linecap="round">'
        '<line x1="60" y1="8" x2="60" y2="22"/><line x1="60" y1="98" x2="60" y2="112"/>'
        '<line x1="8" y1="60" x2="22" y2="60"/><line x1="98" y1="60" x2="112" y2="60"/>'
        '<line x1="23" y1="23" x2="33" y2="33"/><line x1="87" y1="87" x2="97" y2="97"/>'
        '<line x1="97" y1="23" x2="87" y2="33"/><line x1="33" y1="87" x2="23" y2="97"/>'
        '</g><circle cx="60" cy="60" r="20" fill="#555555"/>'
        '</svg>'
    )
    moon_svg = (
        '<svg class="mo67-moon" viewBox="0 0 120 120" width="120" height="120">'
        '<circle cx="60" cy="60" r="26" fill="#555555"/>'
        '<circle cx="72" cy="52" r="22" fill="#EEEEEE"/>'
        '</svg>'
    )
    cells = [
        '<div class="mo-cell mo67-cell" data-period="4000"><div class="mo-mount"><div class="mo67-center">'
        '<div class="mo67-bld"><i style="--d:0s"></i><i style="--d:0.3s"></i><i style="--d:0.6s"></i><i style="--d:0.9s"></i><i style="--d:1.2s"></i><i style="--d:1.5s"></i><i style="--d:1.8s"></i><i style="--d:2.1s"></i><i style="--d:2.4s"></i></div>'
        '</div></div><div class="mo-label mo67-label">ビル</div></div>',

        '<div class="mo-cell mo67-cell" data-period="3000"><div class="mo-mount"><div class="mo67-center">'
        '<div class="mo67-mail"><i class="back"></i><i class="letter"></i><i class="flap"></i><i class="front"></i></div>'
        '</div></div><div class="mo-label mo67-label">メール</div></div>',

        '<div class="mo-cell mo67-cell" data-period="3000"><div class="mo-mount"><div class="mo67-center">'
        '<div class="mo67-flip"><span class="d d1">1</span><span class="d d2">2</span><i class="mid"></i><i class="topflap"></i></div>'
        '</div></div><div class="mo-label mo67-label">フリップ</div></div>',

        '<div class="mo-cell mo67-cell" data-period="10000"><div class="mo-mount"><div class="mo67-center">'
        '<div class="mo67-car">' + car_svg + '</div>'
        '</div></div><div class="mo-label mo67-label">車</div></div>',

        '<div class="mo-cell mo67-cell" data-period="3500"><div class="mo-mount"><div class="mo67-center">'
        '<div class="mo67-shadowwrap"><i class="mo67-shadow"></i><i class="mo67-block"></i></div>'
        '</div></div><div class="mo-label mo67-label">影</div></div>',

        '<div class="mo-cell mo67-cell" data-period="4000"><div class="mo-mount"><div class="mo67-center">'
        '<div class="mo67-sky">' + sun_svg + moon_svg + '</div>'
        '</div></div><div class="mo-label mo67-label">月と太陽</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo67-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("67", "Clocks: 4000 / 3000 / 3000 / 10000 / 3500 / 4000 ms")
    )
    return _sig_section(
        "grey 640×640 stage with building windows, mail, flip board, car, shadow and moon and sun",
        "Interpretation from watching the live page-3 card: timings are eye estimates, not the author's code. The car cell waits empty for most of its ~10s cycle before crossing — that wait is part of the original.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_68(tok):
    css = MO_GRID_CSS + """
  .mo68-stage { background-color: #FFFFFF; }
  .mo68-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo68-label { color: #666666; }
  .mo68-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo68-lights { display: flex; gap: 18px; align-items: center; }
  .mo68-light { position: relative; width: 58px; height: 58px; border-radius: 50%; background-color: #E0E0E0; display: flex; align-items: center; justify-content: center; animation: mo68-press 0.6s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
  @keyframes mo68-press { 0%, 100% { transform: scale(1); } 40% { transform: scale(0.92); } 65% { transform: scale(1.06); } }
  .mo68-light .disc { position: absolute; inset: 0; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: system-ui, sans-serif; font-size: 26px; font-weight: 900; line-height: 1; color: #FFFFFF; animation: mo68-lit 0.6s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
  @keyframes mo68-lit { 0% { transform: scale(0.6); opacity: 0; } 60% { transform: scale(1.06); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
  .mo68-light.red .disc { background-color: #FF6B6B; }
  .mo68-light.yellow .disc { background-color: #FFC94D; }
  .mo68-light.green .disc { background-color: #4ADE80; }
  .mo68-count { position: relative; width: 80px; height: 72px; overflow: hidden; font-family: system-ui, sans-serif; font-size: 64px; font-weight: 900; line-height: 72px; text-align: center; color: #555555; }
  .mo68-count span { position: absolute; left: 0; width: 80px; animation: mo68-roll 0.7s cubic-bezier(0.87, 0.05, 0.02, 0.97) var(--d, 0s) both; }
  @keyframes mo68-roll { 0% { transform: translateY(-44px); opacity: 0; } 30%, 65% { transform: translateY(0); opacity: 1; } 100% { transform: translateY(44px); opacity: 0; } }
  .mo68-pages { position: relative; width: 150px; height: 104px; }
  .mo68-pages .pg { position: absolute; inset: 0; background-color: #FFFFFF; border: 2px solid #9E9E9E; border-radius: 12px; animation: mo68-page-in 0.6s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
  .mo68-pages .pg i { position: absolute; left: 16px; right: 16px; height: 8px; background-color: #E0E0E0; border-radius: 4px; }
  .mo68-pages .pg i:nth-child(1) { top: 20px; }
  .mo68-pages .pg i:nth-child(2) { top: 40px; right: 44px; }
  .mo68-pages .pg i:nth-child(3) { top: 60px; right: 70px; }
  @keyframes mo68-page-in { 0% { transform: translateX(70px) rotate(6deg); opacity: 0; } 60% { transform: translateX(-4px) rotate(-1deg); opacity: 1; } 100% { transform: translateX(0) rotate(0deg); opacity: 1; } }
  .mo68-friends { display: flex; flex-direction: column; align-items: center; gap: 14px; }
  .mo68-avatars { display: flex; align-items: center; gap: 10px; }
  .mo68-av { animation: mo68-slide-in 0.7s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
  @keyframes mo68-slide-in { 0% { transform: translateX(var(--from, 0px)); opacity: 0; } 60% { transform: translateX(calc(var(--from, 0px) * -0.08)); opacity: 1; } 100% { transform: translateX(0); opacity: 1; } }
  .mo68-caption { font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 15px; font-weight: 900; color: #666666; animation: mo68-cap-in 0.5s ease-out 1s both; }
  @keyframes mo68-cap-in { from { opacity: 0; } to { opacity: 1; } }
  .mo68-sheet-wrap { position: relative; width: 170px; height: 120px; overflow: hidden; }
  .mo68-sheet { position: absolute; left: 0; bottom: 0; width: 170px; height: 92px; background-color: #FFFFFF; border-radius: 16px 16px 0 0; animation: mo68-sheet-up 2s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo68-sheet-up { 0% { transform: translateY(110%); } 30% { transform: translateY(-4%); } 40%, 72% { transform: translateY(0); } 100% { transform: translateY(110%); } }
  .mo68-sheet .grab { position: absolute; left: 50%; top: 10px; width: 40px; height: 5px; margin-left: -20px; background-color: #E0E0E0; border-radius: 3px; }
  .mo68-sheet i { position: absolute; left: 18px; right: 18px; height: 9px; background-color: #E0E0E0; border-radius: 5px; }
  .mo68-sheet i:nth-child(2) { top: 32px; }
  .mo68-sheet i:nth-child(3) { top: 52px; right: 52px; }
  .mo68-progress { position: relative; width: 180px; height: 12px; }
  .mo68-progress .track { position: absolute; inset: 0; background-color: #D9D9D9; border-radius: 9999px; }
  .mo68-progress .fill { position: absolute; inset: 0; background-color: #555555; border-radius: 9999px; transform-origin: left; animation: mo68-fill 2.2s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  @keyframes mo68-fill { 0% { transform: scaleX(0); } 85%, 100% { transform: scaleX(1); } }
  .mo68-progress .knob { position: absolute; top: 50%; left: 0; width: 20px; height: 20px; margin: -10px 0 0 -10px; background-color: #555555; border-radius: 50%; animation: mo68-knob 2.2s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  @keyframes mo68-knob { 0% { transform: translateX(0); } 85%, 100% { transform: translateX(180px); } }
"""
    girl_svg = (
        '<svg width="64" height="64" viewBox="0 0 64 64">'
        '<circle cx="32" cy="34" r="24" fill="#F5CBA7"/>'
        '<path d="M8 34a24 24 0 0 1 48 0v-4a24 24 0 0 0-48 0z" fill="#555555"/>'
        '<circle cx="23" cy="36" r="3" fill="#555555"/>'
        '<circle cx="41" cy="36" r="3" fill="#555555"/>'
        '<path d="M27 46q5 4 10 0" fill="none" stroke="#555555" stroke-width="2.5" stroke-linecap="round"/>'
        '</svg>'
    )
    cat_svg = (
        '<svg width="64" height="64" viewBox="0 0 64 64">'
        '<polygon points="14,24 20,6 30,20" fill="#333333"/>'
        '<polygon points="50,24 44,6 34,20" fill="#333333"/>'
        '<circle cx="32" cy="36" r="24" fill="#333333"/>'
        '<circle cx="23" cy="36" r="3" fill="#FFFFFF"/>'
        '<circle cx="41" cy="36" r="3" fill="#FFFFFF"/>'
        '<path d="M27 46q5 4 10 0" fill="none" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>'
        '</svg>'
    )
    cells = [
        '<div class="mo-cell mo68-cell" data-period="3000"><div class="mo-mount"><div class="mo68-center">'
        '<div class="mo68-lights">'
        '<span class="mo68-light red" style="--d:0s"><span class="disc">×</span></span>'
        '<span class="mo68-light yellow" style="--d:0.7s"><span class="disc">−</span></span>'
        '<span class="mo68-light green" style="--d:1.4s"><span class="disc">/</span></span>'
        '</div>'
        '</div></div><div class="mo-label mo68-label">信号</div></div>',

        '<div class="mo-cell mo68-cell" data-period="3000"><div class="mo-mount"><div class="mo68-center">'
        '<div class="mo68-count"><span style="--d:0s">3</span><span style="--d:0.8s">2</span><span style="--d:1.6s">1</span></div>'
        '</div></div><div class="mo-label mo68-label">カウントダウン</div></div>',

        '<div class="mo-cell mo68-cell" data-period="3200"><div class="mo-mount"><div class="mo68-center">'
        '<div class="mo68-pages">'
        '<span class="pg" style="--d:0s"><i></i><i></i><i></i></span>'
        '<span class="pg" style="--d:0.7s"><i></i><i></i><i></i></span>'
        '<span class="pg" style="--d:1.4s"><i></i><i></i><i></i></span>'
        '</div>'
        '</div></div><div class="mo-label mo68-label">ページ</div></div>',

        '<div class="mo-cell mo68-cell" data-period="3500"><div class="mo-mount"><div class="mo68-center">'
        '<div class="mo68-friends"><div class="mo68-avatars">'
        '<span class="mo68-av" style="--d:0.2s; --from:-40px">' + girl_svg + '</span>'
        '<span class="mo68-av" style="--d:0.2s; --from:40px">' + cat_svg + '</span>'
        '</div><span class="mo68-caption">友達になりました</span></div>'
        '</div></div><div class="mo-label mo68-label">友達</div></div>',

        '<div class="mo-cell mo68-cell" data-period="2500"><div class="mo-mount"><div class="mo68-center">'
        '<div class="mo68-sheet-wrap"><div class="mo68-sheet"><span class="grab"></span><i></i><i></i></div></div>'
        '</div></div><div class="mo-label mo68-label">シート</div></div>',

        '<div class="mo-cell mo68-cell" data-period="3000"><div class="mo-mount"><div class="mo68-center">'
        '<div class="mo68-progress"><span class="track"></span><span class="fill"></span><span class="knob"></span></div>'
        '</div></div><div class="mo-label mo68-label">プログレス</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo68-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("68", "Clocks: 3000 / 3000 / 3200 / 3500 / 2500 / 3000 ms")
    )
    return _sig_section(
        "colourful 640×640 stage with traffic-light buttons, countdown and follow avatars",
        "Interpretation from watching the live page-3 card: timings are eye estimates, not the author's code. The only colourful work on page 3.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_69(tok):
    css = MO_GRID_CSS + """
  .mo69-stage { background-color: #FFFFFF; }
  .mo69-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo69-label { color: #666666; }
  .mo69-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo69-scan { position: relative; width: 200px; height: 96px; }
  .mo69-scan .guide { position: absolute; left: 0; right: 0; height: 2px; background-color: #E0E0E0; border-radius: 1px; }
  .mo69-scan .guide:nth-child(1) { top: 22px; }
  .mo69-scan .guide:nth-child(2) { top: 47px; }
  .mo69-scan .guide:nth-child(3) { top: 72px; }
  .mo69-scan .field { position: absolute; left: 0; right: 0; top: 0; height: 96px; background-color: #E0E0E0; transform-origin: top center; animation: mo69-scan-field 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo69-scan-field { 0% { transform: scaleY(0); } 45%, 55% { transform: scaleY(1); } 100% { transform: scaleY(0); } }
  .mo69-scan .bar { position: absolute; left: 0; right: 0; top: 0; height: 12px; background-color: #808080; border-radius: 6px; animation: mo69-scan-bar 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo69-scan-bar { 0% { transform: translateY(0); } 45%, 55% { transform: translateY(84px); } 100% { transform: translateY(0); } }
  .mo69-pill { position: relative; width: 200px; height: 44px; background-color: #FFFFFF; border-radius: 9999px; overflow: hidden; }
  .mo69-pill .fill { position: absolute; left: 6px; right: 6px; top: 6px; bottom: 6px; background-color: #555555; border-radius: 9999px; transform-origin: left center; animation: mo69-pill-fill 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo69-pill-fill { 0% { transform: scaleX(0); } 60%, 75% { transform: scaleX(1); } 100% { transform: scaleX(0); } }
  .mo69-slot { position: relative; width: 220px; height: 64px; }
  .mo69-slot .frame { position: absolute; right: 0; top: 0; width: 120px; height: 64px; background-color: #FFFFFF; border: 3px solid #808080; border-radius: 12px; }
  .mo69-slot .block { position: absolute; left: 0; top: 6px; width: 52px; height: 52px; background-color: #555555; border-radius: 10px; animation: mo69-slot-block 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo69-slot-block { 0% { transform: translateX(0); } 35% { transform: translateX(138px); } 45%, 60% { transform: translateX(134px); } 100% { transform: translateX(0); } }
  .mo69-sweep { display: flex; gap: 14px; }
  .mo69-sweep .shape { width: 40px; height: 40px; background-color: #808080; animation: mo69-sweep-out 2.2s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
  .mo69-sweep .shape:nth-child(1) { border-radius: 8px; background-color: #555555; }
  .mo69-sweep .shape:nth-child(2) { border-radius: 50%; background-color: #808080; }
  .mo69-sweep .shape:nth-child(3) { border-radius: 8px; background-color: #BFBFBF; }
  @keyframes mo69-sweep-out { 0%, 25% { transform: translateX(0); opacity: 1; } 55%, 100% { transform: translateX(64px); opacity: 0; } }
  .mo69-capsule { position: relative; width: 190px; height: 64px; }
  .mo69-capsule .shell { position: absolute; inset: 0; background-color: #FFFFFF; border: 4px solid #808080; border-radius: 9999px; overflow: hidden; animation: mo69-caps-tilt 2.6s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo69-caps-tilt { 0%, 100% { transform: rotate(0deg); } 30% { transform: rotate(18deg); } 60% { transform: rotate(-18deg); } }
  .mo69-capsule .ball { position: absolute; left: 20px; top: 50%; width: 28px; height: 28px; margin-top: -14px; background-color: #555555; border-radius: 50%; animation: mo69-caps-ball 2.6s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo69-caps-ball { 0%, 100% { transform: translateX(0); } 30% { transform: translateX(118px); } 60% { transform: translateX(0); } }
  .mo69-gather { position: relative; width: 180px; height: 120px; }
  .mo69-gather .piece { position: absolute; width: 20px; height: 20px; border-radius: 4px; animation: mo69-gather-in 2.6s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  .mo69-gather .piece:nth-child(1) { left: 0; top: 0; background-color: #555555; }
  .mo69-gather .piece:nth-child(2) { left: 140px; top: 8px; background-color: #808080; }
  .mo69-gather .piece:nth-child(3) { left: 16px; top: 88px; background-color: #BFBFBF; }
  .mo69-gather .piece:nth-child(4) { left: 144px; top: 80px; background-color: #8C8C8C; }
  .mo69-gather .piece:nth-child(5) { left: 76px; top: 44px; background-color: #C8C8C8; }
  @keyframes mo69-gather-in { 0%, 100% { transform: translate(0, 0); } 45%, 65% { transform: translate(var(--tx), var(--ty)); } }
"""
    cells = [
        '<div class="mo-cell mo69-cell" data-period="3000"><div class="mo-mount"><div class="mo69-center">'
        '<div class="mo69-scan"><i class="guide"></i><i class="guide"></i><i class="guide"></i><i class="field"></i><i class="bar"></i></div>'
        '</div></div><div class="mo-label mo69-label">スキャン</div></div>',

        '<div class="mo-cell mo69-cell" data-period="3000"><div class="mo-mount"><div class="mo69-center">'
        '<div class="mo69-pill"><i class="fill"></i></div>'
        '</div></div><div class="mo-label mo69-label">インジケーター</div></div>',

        '<div class="mo-cell mo69-cell" data-period="3000"><div class="mo-mount"><div class="mo69-center">'
        '<div class="mo69-slot"><i class="frame"></i><i class="block"></i></div>'
        '</div></div><div class="mo-label mo69-label">スロット</div></div>',

        '<div class="mo-cell mo69-cell" data-period="3000"><div class="mo-mount"><div class="mo69-center">'
        '<div class="mo69-sweep"><i class="shape" style="--d:0s"></i><i class="shape" style="--d:0.15s"></i><i class="shape" style="--d:0.3s"></i></div>'
        '</div></div><div class="mo-label mo69-label">はらう</div></div>',

        '<div class="mo-cell mo69-cell" data-period="3200"><div class="mo-mount"><div class="mo69-center">'
        '<div class="mo69-capsule"><div class="shell"><i class="ball"></i></div></div>'
        '</div></div><div class="mo-label mo69-label">カプセル</div></div>',

        '<div class="mo-cell mo69-cell" data-period="3500"><div class="mo-mount"><div class="mo69-center">'
        '<div class="mo69-gather"><i class="piece" style="--tx:80px; --ty:0px"></i><i class="piece" style="--tx:-60px; --ty:16px"></i><i class="piece" style="--tx:64px; --ty:-40px"></i><i class="piece" style="--tx:-64px; --ty:-8px"></i><i class="piece" style="--tx:4px; --ty:52px"></i></div>'
        '</div></div><div class="mo-label mo69-label">あつまる</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo69-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("69", "Clocks: 3000 / 3000 / 3000 / 3000 / 3200 / 3500 ms")
    )
    return _sig_section(
        "grey 640×640 stage with scan bar, pill fill, slot fit, sweep, capsule ball &amp; gather column",
        "Interpretation from watching the live page-4 card: timings are eye estimates, not the author's code. Six grey motion basics — scan bar, pill indicator, block fitting a slot, shapes swept away, tilting capsule with a rolling ball, pieces gathering into a column.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_76(tok):
    css = MO_GRID_CSS + """
  .mo76-stage { background-color: #FFFFFF; }
  .mo76-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo76-label { color: #666666; }
  .mo76-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo76-sign { position: absolute; top: 26px; right: 34px; font-family: "Snell Roundhand", "Segoe Script", "Brush Script MT", cursive; font-size: 30px; font-weight: 700; color: #9A9A9A; transform: rotate(-4deg); pointer-events: none; }
  .mo76-cat { position: absolute; left: 50%; bottom: 0; width: 110px; height: 72px; margin-left: -55px; pointer-events: none; animation: mo76-cat-peek 6s cubic-bezier(0.64, 0.08, 1, 0.97) 0s infinite; }
  @keyframes mo76-cat-peek { 0%, 55% { transform: translateY(72px); } 68%, 82% { transform: translateY(14px); } 92%, 100% { transform: translateY(72px); } }
  .mo76-follow { position: relative; width: 180px; height: 52px; }
  .mo76-follow .pill { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; gap: 8px; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 17px; font-weight: 700; border-radius: 9999px; }
  .mo76-follow .off { background-color: #555555; color: #FFFFFF; animation: mo76-follow-a 2.0s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  .mo76-follow .on { background-color: #FFFFFF; color: #555555; animation: mo76-follow-b 2.0s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo76-follow-a { 0%, 42% { transform: scale(1); opacity: 1; } 55%, 100% { transform: scale(0.92); opacity: 0; } }
  @keyframes mo76-follow-b { 0%, 42% { transform: scale(0.92); opacity: 0; } 55%, 100% { transform: scale(1); opacity: 1; } }
  .mo76-sort { position: relative; width: 200px; height: 52px; background-color: #FFFFFF; border-radius: 12px; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 17px; font-weight: 700; color: #555555; overflow: hidden; }
  .mo76-sort .opt { position: absolute; left: 18px; top: 0; line-height: 52px; white-space: nowrap; animation: mo76-sort-opt 3.0s cubic-bezier(0.87, 0.05, 0.02, 0.97) var(--d, 0s) both; }
  .mo76-sort .bars { position: absolute; right: 16px; top: 50%; transform: translateY(-50%); display: flex; flex-direction: column; gap: 4px; }
  .mo76-sort .bars i { display: block; height: 3px; background-color: #808080; border-radius: 2px; }
  .mo76-sort .bars i:nth-child(1) { width: 16px; }
  .mo76-sort .bars i:nth-child(2) { width: 11px; }
  .mo76-sort .bars i:nth-child(3) { width: 6px; }
  @keyframes mo76-sort-opt { 0% { transform: translateY(14px); opacity: 0; } 10%, 30% { transform: translateY(0); opacity: 1; } 42%, 100% { transform: translateY(-14px); opacity: 0; } }
  .mo76-acc { width: 200px; }
  .mo76-acc-head { display: flex; align-items: center; justify-content: space-between; height: 52px; padding: 0 16px; background-color: #FFFFFF; border-radius: 12px; }
  .mo76-acc-head b { width: 84px; height: 10px; background-color: #9E9E9E; border-radius: 5px; }
  .mo76-acc-head .chev { font-size: 14px; color: #808080; animation: mo76-acc-chev 3.2s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo76-acc-chev { 0%, 12% { transform: rotate(0deg); } 32%, 62% { transform: rotate(180deg); } 82%, 100% { transform: rotate(0deg); } }
  .mo76-acc-body { margin-top: 8px; height: 72px; padding: 14px 16px; background-color: #FFFFFF; border-radius: 12px; transform-origin: top center; animation: mo76-acc-body 3.2s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  .mo76-acc-body i { display: block; height: 8px; background-color: #C8C8C8; border-radius: 4px; margin-bottom: 10px; }
  .mo76-acc-body i:nth-child(1) { width: 100%; }
  .mo76-acc-body i:nth-child(2) { width: 82%; }
  .mo76-acc-body i:nth-child(3) { width: 64%; margin-bottom: 0; }
  @keyframes mo76-acc-body { 0%, 12% { transform: scaleY(0); opacity: 0; } 32% { transform: scaleY(1.06); opacity: 1; } 40%, 62% { transform: scaleY(1); opacity: 1; } 82%, 100% { transform: scaleY(0); opacity: 0; } }
  .mo76-play { position: relative; width: 72px; height: 72px; background-color: #555555; border-radius: 50%; animation: mo76-play-pop 2.0s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo76-play-pop { 0%, 42% { transform: scale(1); } 50% { transform: scale(1.08); } 58%, 100% { transform: scale(1); } }
  .mo76-play .tri { position: absolute; left: 50%; top: 50%; width: 24px; height: 28px; margin: -14px 0 0 -9px; background-color: #FFFFFF; clip-path: polygon(0 0, 0 100%, 100% 50%); animation: mo76-play-a 2.0s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  .mo76-play .bars { position: absolute; left: 50%; top: 50%; display: flex; gap: 8px; margin: -14px 0 0 -13px; animation: mo76-play-b 2.0s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  .mo76-play .bars i { display: block; width: 9px; height: 28px; background-color: #FFFFFF; border-radius: 2px; }
  @keyframes mo76-play-a { 0%, 42% { transform: scale(1); opacity: 1; } 55%, 100% { transform: scale(0.85); opacity: 0; } }
  @keyframes mo76-play-b { 0%, 42% { transform: scale(0.85); opacity: 0; } 55%, 100% { transform: scale(1); opacity: 1; } }
"""
    cells = [
        '<div class="mo-cell mo76-cell" data-period="2500"><div class="mo-mount"><div class="mo76-center">'
        '<div class="mo76-follow"><span class="pill off">フォロー</span><span class="pill on">✓ フォロー中</span></div>'
        '</div></div><div class="mo-label mo76-label">フォロー</div></div>',

        '<div class="mo-cell mo76-cell" data-period="3600"><div class="mo-mount"><div class="mo76-center">'
        '<div class="mo76-sort"><span class="opt" style="--d:0s">おすすめ順</span><span class="opt" style="--d:1.2s">新しい順</span><span class="opt" style="--d:2.4s">古い順</span><span class="bars"><i></i><i></i><i></i></span></div>'
        '</div></div><div class="mo-label mo76-label">ソート</div></div>',

        '<div class="mo-cell mo76-cell" data-period="4000"><div class="mo-mount"><div class="mo76-center">'
        '<div class="mo76-acc"><div class="mo76-acc-head"><b></b><span class="chev">▾</span></div><div class="mo76-acc-body"><i></i><i></i><i></i></div></div>'
        '</div></div><div class="mo-label mo76-label">アコーディオン</div></div>',

        '<div class="mo-cell mo76-cell" data-period="2500"><div class="mo-mount"><div class="mo76-center">'
        '<div class="mo76-play"><span class="tri"></span><span class="bars"><i></i><i></i></span></div>'
        '</div></div><div class="mo-label mo76-label">再生/停止</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo76-stage">'
        '<div class="mo76-sign">yui.</div>'
        '<div class="mo-grid-2x2">' + "".join(cells) + '</div>'
        '<div class="mo76-cat"><svg viewBox="0 0 110 72" width="110" height="72" style="display:block;"><polygon points="20,28 28,6 42,24" fill="#BFBFBF"/><polygon points="90,28 82,6 68,24" fill="#BFBFBF"/><rect x="12" y="18" width="86" height="54" rx="27" fill="#BFBFBF"/><circle cx="40" cy="44" r="4" fill="#808080"/><circle cx="70" cy="44" r="4" fill="#808080"/><polygon points="55,52 50,58 60,58" fill="#8C8C8C"/><line x1="16" y1="48" x2="4" y2="44" stroke="#8C8C8C" stroke-width="2" stroke-linecap="round"/><line x1="16" y1="54" x2="5" y2="56" stroke="#8C8C8C" stroke-width="2" stroke-linecap="round"/><line x1="94" y1="48" x2="106" y2="44" stroke="#8C8C8C" stroke-width="2" stroke-linecap="round"/><line x1="94" y1="54" x2="105" y2="56" stroke="#8C8C8C" stroke-width="2" stroke-linecap="round"/></svg></div>'
        '</div></div>'
        + _mo_stage_footer("76", "Clocks: 2500 / 3600 / 4000 / 2500 ms &middot; cat peek 6 s")
    )
    return _sig_section(
        "grey 640×640 stage with follow toggle, sort, accordion &amp; play/pause",
        "Interpretation from watching the live page-4 card: timings are eye estimates, not the author's code. Four grey UI basics — follow toggle, sort order, accordion, play/pause morph — plus a yui. signature and a peeking cat on the stage.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_60(tok):
    css = MO_GRID_CSS + """
  .mo60-stage { background-color: #FFFFFF; }
  .mo60-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo60-label { color: #666666; }
  .mo60-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo60-zip { position: relative; width: 200px; height: 56px; }
  .mo60-zip .rail { position: absolute; left: 0; width: 200px; height: 10px; background-color: #8C8C8C; border-radius: 5px; }
  .mo60-zip .rail.top { top: 14px; }
  .mo60-zip .rail.bot { top: 32px; }
  .mo60-zip .seam { position: absolute; left: 0; top: 25px; width: 200px; height: 6px; background-color: #E0E0E0; animation: mo60-zip-seam 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo60-zip-seam { 0% { transform: scaleX(0); transform-origin: left center; } 40%, 55% { transform: scaleX(1); transform-origin: left center; } 60% { transform: scaleX(1); transform-origin: right center; } 95%, 100% { transform: scaleX(0); transform-origin: right center; } }
  .mo60-zip .slider { position: absolute; left: 0; top: 8px; width: 16px; height: 40px; background-color: #555555; border-radius: 6px; animation: mo60-zip-slider 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo60-zip-slider { 0% { transform: translateX(0); } 40%, 55% { transform: translateX(184px); } 95%, 100% { transform: translateX(0); } }
  .mo60-zip .tab { position: absolute; left: 50%; top: 40px; width: 6px; height: 12px; margin-left: -3px; background-color: #555555; border-radius: 3px; }
  .mo60-fold { position: relative; width: 200px; height: 36px; }
  .mo60-fold .base { position: absolute; inset: 0; background-color: #BFBFBF; border-radius: 8px; }
  .mo60-fold .flap { position: absolute; left: 100px; top: 0; width: 100px; height: 36px; background-color: #808080; border-radius: 0 8px 8px 0; transform-origin: left center; animation: mo60-fold 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo60-fold { 0%, 15% { transform: scaleX(1); } 45%, 60% { transform: scaleX(-1); } 90%, 100% { transform: scaleX(1); } }
  .mo60-cake { position: relative; width: 140px; height: 140px; }
  .mo60-cake .body { position: absolute; inset: 0; background-color: #808080; border-radius: 50%; }
  .mo60-cake .slice { position: absolute; inset: 0; background-color: #555555; border-radius: 50%; clip-path: polygon(50% 50%, 100% 50%, 85% 8%); animation: mo60-cake 2.8s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo60-cake { 0%, 15% { transform: translate(0, 0) rotate(0deg); } 50%, 65% { transform: translate(24px, -14px) rotate(18deg); } 90%, 100% { transform: translate(0, 0) rotate(0deg); } }
  .mo60-pill { position: relative; width: 190px; height: 56px; background-color: #FFFFFF; border-radius: 9999px; }
  .mo60-pill .dot { position: absolute; top: 14px; width: 28px; height: 28px; border-radius: 50%; animation: 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  .mo60-pill .d1 { left: 20px; background-color: #555555; animation-name: mo60-dot1; }
  .mo60-pill .d2 { left: 81px; background-color: #808080; animation-name: mo60-dot2; }
  .mo60-pill .d3 { left: 142px; background-color: #BFBFBF; animation-name: mo60-dot3; }
  @keyframes mo60-dot1 { 0%, 12% { transform: translateX(0); } 25%, 38% { transform: translateX(61px); } 50%, 63% { transform: translateX(122px); } 88%, 100% { transform: translateX(0); } }
  @keyframes mo60-dot2 { 0%, 12% { transform: translateX(0); } 25%, 38% { transform: translateX(61px); } 50%, 63% { transform: translateX(-61px); } 88%, 100% { transform: translateX(0); } }
  @keyframes mo60-dot3 { 0%, 12% { transform: translateX(0); } 25%, 38% { transform: translateX(-122px); } 50%, 63% { transform: translateX(-61px); } 88%, 100% { transform: translateX(0); } }
  .mo60-tissue { position: relative; width: 160px; height: 150px; }
  .mo60-tissue .sheet { position: absolute; left: 35px; bottom: 0; width: 90px; height: 90px; background-color: #FFFFFF; border-radius: 36px 36px 0 0; z-index: 1; animation: mo60-tissue 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo60-tissue { 0%, 15% { transform: translateY(0) rotate(0deg); } 50%, 65% { transform: translateY(-55px) rotate(3deg); } 90%, 100% { transform: translateY(0) rotate(0deg); } }
  .mo60-tissue .box { position: absolute; left: 5px; bottom: 0; width: 150px; height: 70px; background-color: #808080; border-radius: 14px; z-index: 2; }
  .mo60-tissue .slot { position: absolute; left: 35px; bottom: 67px; width: 90px; height: 6px; background-color: #555555; border-radius: 3px; z-index: 3; }
  .mo60-steps { position: relative; width: 200px; height: 150px; }
  .mo60-steps .step { position: absolute; bottom: 0; width: 50px; background-color: #808080; border-top: 6px solid #C8C8C8; box-sizing: border-box; }
  .mo60-steps .s1 { left: 0; height: 104px; }
  .mo60-steps .s2 { left: 50px; height: 78px; }
  .mo60-steps .s3 { left: 100px; height: 52px; }
  .mo60-steps .s4 { left: 150px; height: 26px; }
  .mo60-steps .ball { position: absolute; left: 0; top: 0; width: 26px; height: 26px; background-color: #555555; border-radius: 50%; animation: mo60-ball-steps 3.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo60-ball-steps { 0%, 12% { transform: translate(12px, 20px) scale(1, 1); opacity: 1; } 18% { transform: translate(62px, 46px) scale(1.15, 0.85); opacity: 1; } 22%, 34% { transform: translate(62px, 46px) scale(1, 1); opacity: 1; } 40% { transform: translate(112px, 72px) scale(1.15, 0.85); opacity: 1; } 44%, 56% { transform: translate(112px, 72px) scale(1, 1); opacity: 1; } 62% { transform: translate(162px, 98px) scale(1.15, 0.85); opacity: 1; } 66%, 82% { transform: translate(162px, 98px) scale(1, 1); opacity: 1; } 88%, 100% { transform: translate(162px, 98px) scale(1, 1); opacity: 0; } }
"""
    cells = [
        '<div class="mo-cell mo60-cell" data-period="3000"><div class="mo-mount"><div class="mo60-center">'
        '<div class="mo60-zip"><i class="seam"></i><span class="rail top"></span><span class="rail bot"></span><span class="slider"><i class="tab"></i></span></div>'
        '</div></div><div class="mo-label mo60-label">チャック</div></div>',

        '<div class="mo-cell mo60-cell" data-period="3000"><div class="mo-mount"><div class="mo60-center">'
        '<div class="mo60-fold"><span class="base"></span><span class="flap"></span></div>'
        '</div></div><div class="mo-label mo60-label">折りたたみ</div></div>',

        '<div class="mo-cell mo60-cell" data-period="3500"><div class="mo-mount"><div class="mo60-center">'
        '<div class="mo60-cake"><span class="body"></span><span class="slice"></span></div>'
        '</div></div><div class="mo-label mo60-label">ケーキ</div></div>',

        '<div class="mo-cell mo60-cell" data-period="3000"><div class="mo-mount"><div class="mo60-center">'
        '<div class="mo60-pill"><span class="dot d1"></span><span class="dot d2"></span><span class="dot d3"></span></div>'
        '</div></div><div class="mo-label mo60-label">ドット</div></div>',

        '<div class="mo-cell mo60-cell" data-period="3000"><div class="mo-mount"><div class="mo60-center">'
        '<div class="mo60-tissue"><span class="sheet"></span><span class="box"></span><span class="slot"></span></div>'
        '</div></div><div class="mo-label mo60-label">ティッシュ</div></div>',

        '<div class="mo-cell mo60-cell" data-period="4000"><div class="mo-mount"><div class="mo60-center">'
        '<div class="mo60-steps"><span class="step s1"></span><span class="step s2"></span><span class="step s3"></span><span class="step s4"></span><span class="ball"></span></div>'
        '</div></div><div class="mo-label mo60-label">階段</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo60-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("60", "Clocks: 3000 / 3000 / 3500 / 3000 / 3000 / 4000 ms")
    )
    return _sig_section(
        "grey 640×640 stage with zipper, folding strip, cake slice, dots in a pill, tissue box &amp; ball down steps",
        "Interpretation from watching the live page-4 card: timings are eye estimates, not the author's code. Six grey everyday objects — zipper, folding strip, cake slice, dots in a pill, tissue box, ball down steps.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_59(tok):
    css = MO_GRID_CSS + """
  .mo59-stage { background-color: #FFFFFF; }
  .mo59-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo59-label { color: #666666; }
  .mo59-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo59-milk { position: relative; width: 170px; height: 150px; }
  .mo59-milk .carton { position: absolute; left: 8px; top: 0; width: 62px; height: 82px; background-color: #FFFFFF; border: 2px solid #808080; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-family: system-ui, sans-serif; font-size: 11px; font-weight: 900; letter-spacing: 0.08em; color: #555555; transform-origin: 85% 100%; animation: mo59-tilt 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo59-tilt { 0%, 12% { transform: rotate(0deg); } 38%, 68% { transform: rotate(22deg); } 92%, 100% { transform: rotate(0deg); } }
  .mo59-milk .stream { position: absolute; left: 66px; top: 78px; width: 5px; height: 34px; background-color: #C8C8C8; border-radius: 3px; transform-origin: top center; animation: mo59-stream 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo59-stream { 0%, 28% { transform: scaleY(0); opacity: 0; } 42%, 62% { transform: scaleY(1); opacity: 1; } 78%, 100% { transform: scaleY(0); opacity: 0; } }
  .mo59-milk .glass { position: absolute; right: 12px; bottom: 0; width: 54px; height: 64px; background-color: #FFFFFF; border: 2px solid #808080; border-radius: 4px 4px 10px 10px; overflow: hidden; }
  .mo59-milk .glass i { position: absolute; left: 0; right: 0; bottom: 0; height: 100%; background-color: #C8C8C8; transform-origin: bottom center; animation: mo59-glass-fill 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo59-glass-fill { 0%, 30% { transform: scaleY(0); } 72%, 100% { transform: scaleY(0.75); } }
  .mo59-blocks { display: flex; gap: 36px; }
  .mo59-blocks .blk { width: 56px; height: 56px; border-radius: 10px; }
  .mo59-blocks .dark { background-color: #555555; animation: mo59-flip-r 1.8s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  .mo59-blocks .mid { background-color: #808080; animation: mo59-flip-l 1.8s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  @keyframes mo59-flip-r { 0%, 100% { transform: translateX(0) rotate(0deg) scale(1); } 50% { transform: translateX(92px) rotate(180deg) scale(1.08); } }
  @keyframes mo59-flip-l { 0%, 100% { transform: translateX(0) rotate(0deg) scale(1); } 50% { transform: translateX(-92px) rotate(180deg) scale(1.08); } }
  .mo59-fan { position: relative; width: 170px; height: 130px; }
  .mo59-fan .card { position: absolute; left: 58px; bottom: 0; width: 54px; height: 78px; background-color: #FFFFFF; border: 2px solid #9E9E9E; border-radius: 6px; transform-origin: 50% 100%; animation: mo59-fan 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
  .mo59-fan .card:nth-child(1) { z-index: 1; }
  .mo59-fan .card:nth-child(2) { z-index: 2; }
  .mo59-fan .card:nth-child(3) { z-index: 3; }
  @keyframes mo59-fan { 0%, 15% { transform: rotate(0deg); } 45%, 75% { transform: rotate(var(--r, 0deg)); } 95%, 100% { transform: rotate(0deg); } }
  .mo59-fold { position: relative; width: 150px; height: 110px; background-color: #FFFFFF; border: 2px solid #9E9E9E; border-radius: 4px; overflow: hidden; }
  .mo59-fold .crease { position: absolute; left: 50%; top: 0; bottom: 0; width: 2px; margin-left: -1px; background-color: #9E9E9E; }
  .mo59-fold .flap { position: absolute; right: 0; top: 0; width: 50%; height: 100%; background-color: #FFFFFF; transform-origin: left center; animation: mo59-flap 2.0s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo59-flap { 0%, 20% { transform: scaleX(1); } 55%, 75% { transform: scaleX(0); } 95%, 100% { transform: scaleX(1); } }
  .mo59-fold .layer { position: absolute; left: 0; top: 0; width: 50%; height: 100%; background-color: #E0E0E0; transform-origin: right center; animation: mo59-layer 2.0s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo59-layer { 0%, 20% { transform: scaleX(0); } 55%, 75% { transform: scaleX(1); } 95%, 100% { transform: scaleX(0); } }
  .mo59-charge { position: relative; width: 210px; height: 90px; display: flex; align-items: center; gap: 18px; }
  .mo59-charge .plug { display: flex; align-items: center; flex: none; animation: mo59-plug 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  .mo59-charge .plug .prong { width: 12px; height: 5px; background-color: #808080; border-radius: 2px; }
  .mo59-charge .plug .prongs { display: flex; flex-direction: column; gap: 8px; }
  .mo59-charge .plug .body { width: 32px; height: 30px; margin-left: 4px; background-color: #808080; border-radius: 6px; }
  @keyframes mo59-plug { 0% { transform: translateX(-28px); opacity: 0; } 15%, 75% { transform: translateX(0); opacity: 1; } 90%, 100% { transform: translateX(-28px); opacity: 0; } }
  .mo59-charge .batt { position: relative; width: 112px; height: 52px; background-color: #FFFFFF; border: 3px solid #555555; border-radius: 8px; flex: none; }
  .mo59-charge .batt::after { content: ""; position: absolute; right: -11px; top: 14px; width: 8px; height: 18px; background-color: #555555; border-radius: 0 3px 3px 0; }
  .mo59-charge .batt i { position: absolute; left: 0; top: 0; bottom: 0; width: 100%; background-color: #555555; border-radius: 4px; transform-origin: left center; animation: mo59-batt-fill 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo59-batt-fill { 0%, 20% { transform: scaleX(0); } 40% { transform: scaleX(0.33); } 60% { transform: scaleX(0.66); } 82%, 100% { transform: scaleX(1); } }
  .mo59-mic { position: relative; width: 150px; height: 140px; }
  .mo59-mic .wave { position: absolute; left: 50%; top: 34px; width: 92px; height: 92px; margin: -46px 0 0 -46px; border: 3px solid #9E9E9E; border-radius: 50%; animation: mo59-wave 1.8s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
  @keyframes mo59-wave { 0% { transform: scale(0.45); opacity: 0.9; } 100% { transform: scale(1.15); opacity: 0; } }
  .mo59-mic .capsule { position: absolute; left: 53px; top: 2px; width: 44px; height: 64px; background-color: #555555; border-radius: 22px; overflow: hidden; }
  .mo59-mic .capsule i { position: absolute; left: 8px; right: 8px; height: 3px; background-color: #EEEEEE; border-radius: 2px; }
  .mo59-mic .capsule i:nth-child(1) { top: 16px; }
  .mo59-mic .capsule i:nth-child(2) { top: 28px; }
  .mo59-mic .capsule i:nth-child(3) { top: 40px; }
  .mo59-mic .stem { position: absolute; left: 72px; top: 66px; width: 6px; height: 26px; margin-left: -3px; background-color: #808080; }
  .mo59-mic .base { position: absolute; left: 55px; top: 92px; width: 40px; height: 8px; background-color: #808080; border-radius: 4px; }
"""
    cells = [
        '<div class="mo-cell mo59-cell" data-period="3000"><div class="mo-mount"><div class="mo59-center">'
        '<div class="mo59-milk"><span class="carton">MILK</span><i class="stream"></i><span class="glass"><i></i></span></div>'
        '</div></div><div class="mo-label mo59-label">ミルク</div></div>',

        '<div class="mo-cell mo59-cell" data-period="2500"><div class="mo-mount"><div class="mo59-center">'
        '<div class="mo59-blocks"><span class="blk dark"></span><span class="blk mid"></span></div>'
        '</div></div><div class="mo-label mo59-label">ブロック</div></div>',

        '<div class="mo-cell mo59-cell" data-period="3000"><div class="mo-mount"><div class="mo59-center">'
        '<div class="mo59-fan"><span class="card" style="--d:0s; --r:-26deg"></span><span class="card" style="--d:0.1s; --r:26deg"></span><span class="card" style="--d:0.2s; --r:0deg"></span></div>'
        '</div></div><div class="mo-label mo59-label">カード</div></div>',

        '<div class="mo-cell mo59-cell" data-period="2500"><div class="mo-mount"><div class="mo59-center">'
        '<div class="mo59-fold"><i class="crease"></i><span class="flap"></span><span class="layer"></span></div>'
        '</div></div><div class="mo-label mo59-label">折り紙</div></div>',

        '<div class="mo-cell mo59-cell" data-period="3000"><div class="mo-mount"><div class="mo59-center">'
        '<div class="mo59-charge"><span class="plug"><span class="prongs"><i class="prong"></i><i class="prong"></i></span><span class="body"></span></span><span class="batt"><i></i></span></div>'
        '</div></div><div class="mo-label mo59-label">充電</div></div>',

        '<div class="mo-cell mo59-cell" data-period="2500"><div class="mo-mount"><div class="mo59-center">'
        '<div class="mo59-mic"><i class="wave" style="--d:0s"></i><i class="wave" style="--d:0.4s"></i><i class="wave" style="--d:0.8s"></i><span class="capsule"><i></i><i></i><i></i></span><span class="stem"></span><span class="base"></span></div>'
        '</div></div><div class="mo-label mo59-label">マイク</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo59-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("59", "Clocks: 3000 / 2500 / 3000 / 2500 / 3000 / 2500 ms")
    )
    return _sig_section(
        "grey 640×640 stage with milk pour, flipping blocks, card fan, paper fold, charging &amp; mic waves",
        "Interpretation from watching the live page-4 card: timings are eye estimates, not the author's code. Six grey object motions — milk carton pouring into a glass, blocks flipping and swapping, a fan of cards, paper folding in half, plug charging a battery, microphone with sound waves.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_58(tok):
    css = MO_GRID_CSS + """
  .mo58-stage { background-color: #FFFFFF; }
  .mo58-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo58-label { color: #666666; }
  .mo58-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo58-curtain { position: relative; width: 180px; height: 150px; }
  .mo58-curtain .rod { position: absolute; left: 0; right: 0; top: 0; height: 6px; background-color: #8C8C8C; border-radius: 3px; }
  .mo58-curtain .cat { position: absolute; left: 50%; top: 34px; width: 84px; height: 92px; margin-left: -42px; animation: mo58-cat-in 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0.3s both; }
  .mo58-curtain .panel { position: absolute; top: 6px; width: 92px; height: 144px; background: repeating-linear-gradient(90deg, #C8C8C8 0 8px, #BFBFBF 8px 16px); }
  .mo58-curtain .panel-l { left: 0; animation: mo58-curtain-l 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0.3s both; }
  .mo58-curtain .panel-r { right: 0; animation: mo58-curtain-r 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0.3s both; }
  @keyframes mo58-curtain-l { 0%, 12% { transform: translateX(0); } 45%, 62% { transform: translateX(-52px); } 85%, 100% { transform: translateX(0); } }
  @keyframes mo58-curtain-r { 0%, 12% { transform: translateX(0); } 45%, 62% { transform: translateX(52px); } 85%, 100% { transform: translateX(0); } }
  @keyframes mo58-cat-in { 0%, 20% { transform: scale(0.92); opacity: 0; } 45%, 62% { transform: scale(1); opacity: 1; } 85%, 100% { transform: scale(0.92); opacity: 0; } }
  .mo58-pot { position: relative; width: 180px; height: 130px; }
  .mo58-pot .body { position: absolute; left: 15px; bottom: 0; width: 150px; height: 64px; background-color: #808080; border-radius: 10px 10px 22px 22px; }
  .mo58-pot .handle { position: absolute; bottom: 34px; width: 14px; height: 10px; background-color: #8C8C8C; border-radius: 5px; }
  .mo58-pot .handle-l { left: 3px; }
  .mo58-pot .handle-r { right: 3px; }
  .mo58-pot .lid { position: absolute; left: 10px; bottom: 60px; width: 160px; height: 16px; background-color: #BFBFBF; border-radius: 8px; animation: mo58-lid-rattle 2.0s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  .mo58-pot .lid i { position: absolute; left: 50%; top: -10px; width: 22px; height: 10px; margin-left: -11px; background-color: #8C8C8C; border-radius: 5px; }
  .mo58-pot .steam { position: absolute; bottom: 84px; width: 12px; height: 12px; background-color: #FFFFFF; border-radius: 50%; animation: mo58-steam 1.6s ease-in-out var(--d, 0s) both; }
  @keyframes mo58-lid-rattle { 0%, 18% { transform: translateY(0) rotate(0deg); } 24% { transform: translateY(-10px) rotate(-2deg); } 30% { transform: translateY(0) rotate(0deg); } 40% { transform: translateY(-7px) rotate(2deg); } 46% { transform: translateY(0) rotate(0deg); } 56% { transform: translateY(-9px) rotate(-1.5deg); } 62%, 100% { transform: translateY(0) rotate(0deg); } }
  @keyframes mo58-steam { 0% { transform: translateY(0) scale(0.6); opacity: 0; } 30% { opacity: 0.9; } 100% { transform: translateY(-30px) scale(1.1); opacity: 0; } }
  .mo58-faucet { position: relative; width: 150px; height: 150px; }
  .mo58-faucet .pipe { position: absolute; left: 0; top: 0; width: 96px; height: 16px; background-color: #808080; border-radius: 8px; }
  .mo58-faucet .spout { position: absolute; left: 80px; top: 10px; width: 16px; height: 44px; background-color: #808080; border-radius: 0 0 8px 8px; }
  .mo58-faucet .stream { position: absolute; left: 83px; top: 54px; width: 10px; height: 80px; background-color: #FFFFFF; border-radius: 5px; transform-origin: top center; animation: mo58-stream 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0.3s both; }
  .mo58-faucet .basin { position: absolute; left: 15px; bottom: 0; width: 120px; height: 16px; background-color: #C8C8C8; border-radius: 8px; }
  @keyframes mo58-stream { 0% { transform: scaleY(0); opacity: 0; } 12%, 68% { transform: scaleY(1); opacity: 1; } 85%, 100% { transform: scaleY(0); opacity: 0; } }
  .mo58-sticker-wrap { position: relative; width: 130px; height: 130px; }
  .mo58-sticker { position: absolute; inset: 10px; background-color: #FFFFFF; border: 2px solid #BFBFBF; border-radius: 16px; display: flex; align-items: center; justify-content: center; transform-origin: left bottom; animation: mo58-peel 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.3s both; }
  .mo58-sticker .star { width: 44px; height: 44px; background-color: #808080; clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%); }
  .mo58-sticker .curl { position: absolute; top: 0; right: 0; width: 30px; height: 30px; background-color: #E0E0E0; clip-path: polygon(100% 0, 100% 100%, 0 0); transform-origin: 0% 100%; animation: mo58-curl 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.3s both; }
  @keyframes mo58-peel { 0%, 15% { transform: rotate(0deg) translateY(0); } 55%, 70% { transform: rotate(-14deg) translateY(-10px); } 90%, 100% { transform: rotate(0deg) translateY(0); } }
  @keyframes mo58-curl { 0%, 15% { transform: rotate(0deg); opacity: 0; } 40%, 70% { transform: rotate(-60deg); opacity: 1; } 90%, 100% { transform: rotate(0deg); opacity: 0; } }
  .mo58-flash { position: relative; width: 220px; height: 120px; }
  .mo58-flash .body { position: absolute; left: 0; top: 43px; width: 64px; height: 26px; background-color: #808080; border-radius: 13px; }
  .mo58-flash .head { position: absolute; left: 58px; top: 38px; width: 26px; height: 36px; background-color: #8C8C8C; border-radius: 8px; }
  .mo58-flash .lens { position: absolute; left: 78px; top: 51px; width: 10px; height: 10px; background-color: #FFFFFF; border-radius: 50%; }
  .mo58-flash .beam { position: absolute; left: 84px; top: 24px; width: 140px; height: 64px; background-color: #FFFFFF; opacity: 0.45; clip-path: polygon(0 40%, 100% 0, 100% 100%, 0 60%); transform-origin: left center; animation: mo58-beam 2.8s cubic-bezier(0.64, 0.08, 1, 0.97) 0.3s both; }
  @keyframes mo58-beam { 0% { transform: rotate(-24deg); } 48% { transform: rotate(26deg); } 60% { transform: rotate(21deg); } 100% { transform: rotate(-24deg); } }
  .mo58-door { position: relative; width: 176px; height: 150px; }
  .mo58-door .room { position: absolute; inset: 0; background-color: #FFFFFF; border-radius: 12px; }
  .mo58-door .sleepcat { position: absolute; left: 34px; bottom: 14px; width: 110px; height: 80px; }
  .mo58-door .zz { position: absolute; font-family: system-ui, sans-serif; font-weight: 900; color: #9A9A9A; animation: mo58-zz 2.8s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
  .mo58-door .zz-s { left: 78px; top: 32px; font-size: 16px; }
  .mo58-door .zz-l { left: 96px; top: 14px; font-size: 24px; }
  .mo58-door .panel { position: absolute; inset: 0; background-color: #BFBFBF; border-radius: 12px; animation: mo58-door-slide 2.8s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  .mo58-door .panel i { position: absolute; left: 50%; top: 0; width: 4px; height: 100%; margin-left: -2px; background-color: #9A9A9A; }
  .mo58-door .panel b { position: absolute; right: 18px; top: 50%; width: 8px; height: 28px; margin-top: -14px; background-color: #8C8C8C; border-radius: 4px; }
  @keyframes mo58-door-slide { 0%, 12% { transform: translateX(0); } 40%, 60% { transform: translateX(-178px); } 88%, 100% { transform: translateX(0); } }
  @keyframes mo58-zz { 0%, 30% { transform: translateY(4px); opacity: 0; } 50%, 65% { transform: translateY(-6px); opacity: 1; } 85%, 100% { transform: translateY(-12px); opacity: 0; } }
"""
    cells = [
        '<div class="mo-cell mo58-cell" data-period="3000"><div class="mo-mount"><div class="mo58-center">'
        '<div class="mo58-curtain"><i class="rod"></i>'
        '<div class="cat"><svg viewBox="0 0 100 110" width="84" height="92" style="display:block"><path d="M78 96 Q94 90 90 72" fill="none" stroke="#808080" stroke-width="7" stroke-linecap="round"/><polygon points="28,30 34,8 48,24" fill="#808080"/><polygon points="72,30 66,8 52,24" fill="#808080"/><rect x="22" y="58" width="56" height="46" rx="22" fill="#808080"/><circle cx="50" cy="38" r="24" fill="#808080"/><circle cx="41" cy="38" r="3" fill="#FFFFFF"/><circle cx="59" cy="38" r="3" fill="#FFFFFF"/></svg></div>'
        '<i class="panel panel-l"></i><i class="panel panel-r"></i></div>'
        '</div></div><div class="mo-label mo58-label">カーテン</div></div>',

        '<div class="mo-cell mo58-cell" data-period="2500"><div class="mo-mount"><div class="mo58-center">'
        '<div class="mo58-pot"><i class="steam" style="--d:0s; left: 66px;"></i><i class="steam" style="--d:0.5s; left: 100px;"></i><i class="body"></i><i class="handle handle-l"></i><i class="handle handle-r"></i><i class="lid"><i></i></i></div>'
        '</div></div><div class="mo-label mo58-label">鍋</div></div>',

        '<div class="mo-cell mo58-cell" data-period="3000"><div class="mo-mount"><div class="mo58-center">'
        '<div class="mo58-faucet"><i class="pipe"></i><i class="spout"></i><i class="stream"></i><i class="basin"></i></div>'
        '</div></div><div class="mo-label mo58-label">蛇口</div></div>',

        '<div class="mo-cell mo58-cell" data-period="3000"><div class="mo-mount"><div class="mo58-center">'
        '<div class="mo58-sticker-wrap"><div class="mo58-sticker"><i class="star"></i><i class="curl"></i></div></div>'
        '</div></div><div class="mo-label mo58-label">シール</div></div>',

        '<div class="mo-cell mo58-cell" data-period="3500"><div class="mo-mount"><div class="mo58-center">'
        '<div class="mo58-flash"><i class="body"></i><i class="head"></i><i class="lens"></i><i class="beam"></i></div>'
        '</div></div><div class="mo-label mo58-label">懐中電灯</div></div>',

        '<div class="mo-cell mo58-cell" data-period="3500"><div class="mo-mount"><div class="mo58-center">'
        '<div class="mo58-door"><i class="room"></i>'
        '<div class="sleepcat"><svg viewBox="0 0 110 80" width="110" height="80" style="display:block"><path d="M88 62 Q104 58 100 44" fill="none" stroke="#808080" stroke-width="7" stroke-linecap="round"/><ellipse cx="62" cy="60" rx="34" ry="17" fill="#808080"/><polygon points="22,44 26,26 38,40" fill="#808080"/><polygon points="44,40 48,26 54,42" fill="#808080"/><circle cx="38" cy="52" r="17" fill="#808080"/><rect x="28" y="50" width="9" height="2.5" rx="1.25" fill="#FFFFFF"/><rect x="42" y="50" width="9" height="2.5" rx="1.25" fill="#FFFFFF"/></svg></div>'
        '<span class="zz zz-s" style="--d:0s">z</span><span class="zz zz-l" style="--d:0.2s">Z</span>'
        '<i class="panel"><i></i><b></b></i></div>'
        '</div></div><div class="mo-label mo58-label">引き戸</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo58-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("58", "Clocks: 3000 / 2500 / 3000 / 3000 / 3500 / 3500 ms")
    )
    return _sig_section(
        "grey 640×640 stage with curtain cat, rattling pot lid, faucet &amp; sliding-door cat",
        "Interpretation from watching the live page-4 card: timings are eye estimates, not the author's code. Six grey everyday moments — pleated curtain parting to reveal a cat, a rattling pot lid, a running faucet, a peeling sticker, a sweeping flashlight beam, a sliding door revealing a sleeping cat.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_57(tok):
    css = MO_GRID_CSS + """
  .mo57-stage { background-color: #FFFFFF; }
  .mo57-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo57-label { color: #666666; }
  .mo57-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo57-book { position: relative; width: 180px; height: 130px; perspective: 600px; }
  .mo57-book .base { position: absolute; inset: 0; background-color: #FFFFFF; border-radius: 6px; }
  .mo57-book .spine { position: absolute; left: 50%; top: 0; bottom: 0; width: 3px; background-color: #BFBFBF; transform: translateX(-50%); }
  .mo57-book .page { position: absolute; top: 6px; bottom: 6px; left: 50%; width: 50%; border-radius: 0 6px 6px 0; transform-origin: left center; animation: mo57-page-flip 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
  .mo57-book .page-a { background-color: #555555; }
  .mo57-book .page-b { background-color: #8C8C8C; }
  @keyframes mo57-page-flip { 0% { transform: rotateY(0deg); } 40%, 100% { transform: rotateY(-180deg); } }
  .mo57-box { position: relative; width: 170px; height: 120px; }
  .mo57-box .body { position: absolute; left: 0; right: 0; bottom: 0; height: 88px; background-color: #808080; border-radius: 8px; }
  .mo57-box .inner { position: absolute; left: 14px; right: 14px; top: 26px; height: 14px; background-color: #FFFFFF; border-radius: 4px; }
  .mo57-box .lid { position: absolute; left: -6px; right: -6px; top: 0; height: 34px; background-color: #555555; border-radius: 8px; animation: mo57-lid 2.0s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  @keyframes mo57-lid { 0%, 15% { transform: translate(0, 0); } 45%, 70% { transform: translate(56px, -18px); } 90%, 100% { transform: translate(0, 0); } }
  .mo57-cursors { position: relative; width: 190px; height: 150px; }
  .mo57-cursors .target { position: absolute; left: 50%; top: 50%; width: 12px; height: 12px; margin: -6px 0 0 -6px; background-color: #BFBFBF; border-radius: 50%; animation: mo57-target 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.6s both; }
  @keyframes mo57-target { 0%, 30% { transform: scale(0); } 45%, 100% { transform: scale(1); } }
  .mo57-cursors .cur { position: absolute; left: 50%; top: 50%; width: 26px; height: 26px; margin: -13px 0 0 -13px; background-color: #555555; clip-path: polygon(0 0, 0 100%, 30% 76%, 46% 100%, 60% 92%, 46% 68%, 70% 68%); animation: mo57-cur-in 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) var(--d, 0s) both; }
  @keyframes mo57-cur-in { 0% { transform: translate(var(--fx), var(--fy)) scale(0.6); opacity: 0; } 25% { opacity: 1; } 45%, 70% { transform: translate(var(--tx), var(--ty)) scale(1.1); opacity: 1; } 90%, 100% { transform: translate(var(--tx), var(--ty)) scale(1); opacity: 0; } }
  .mo57-orbit { position: relative; width: 150px; height: 150px; }
  .mo57-orbit .core { position: absolute; left: 50%; top: 50%; width: 16px; height: 16px; margin: -8px 0 0 -8px; background-color: #BFBFBF; border-radius: 50%; }
  .mo57-orbit .spinner { position: absolute; inset: 0; animation: mo57-spin 3s linear both; }
  .mo57-orbit .ball { position: absolute; left: 58px; width: 34px; height: 34px; border-radius: 50%; }
  .mo57-orbit .ball-a { top: 0; background-color: #555555; }
  .mo57-orbit .ball-b { bottom: 0; background-color: #8C8C8C; }
  @keyframes mo57-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .mo57-dive { position: relative; width: 150px; height: 170px; }
  .mo57-dive .ring { position: absolute; left: 50%; top: 50%; width: 96px; height: 96px; margin: -48px 0 0 -48px; border: 10px solid #808080; border-radius: 50%; }
  .mo57-dive .bar { position: absolute; left: 50%; top: 0; width: 22px; height: 84px; margin-left: -11px; background-color: #555555; border-radius: 6px; animation: mo57-dive 2.0s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  @keyframes mo57-dive { 0% { transform: translateY(-70px); opacity: 0; } 15% { opacity: 1; } 55%, 70% { transform: translateY(40px); opacity: 1; } 90%, 100% { transform: translateY(110px); opacity: 0; } }
  .mo57-snap { position: relative; width: 150px; height: 150px; }
  .mo57-snap .slot { position: absolute; left: 50%; top: 50%; width: 96px; height: 96px; margin: -48px 0 0 -48px; border: 4px dashed #9A9A9A; border-radius: 12px; }
  .mo57-snap .block { position: absolute; left: 50%; top: 50%; width: 96px; height: 96px; margin: -48px 0 0 -48px; background-color: #555555; border-radius: 12px; animation: mo57-snap 2.0s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  @keyframes mo57-snap { 0% { transform: translateY(-90px) scale(0.9); opacity: 0; } 20% { opacity: 1; } 45% { transform: translateY(0) scale(1.12); opacity: 1; } 60%, 80% { transform: translateY(0) scale(1); opacity: 1; } 95%, 100% { transform: translateY(-30px) scale(0.96); opacity: 0; } }
"""
    cells = [
        '<div class="mo-cell mo57-cell" data-period="3000"><div class="mo-mount"><div class="mo57-center">'
        '<div class="mo57-book"><i class="base"></i><i class="spine"></i><span class="page page-a" style="--d:0s"></span><span class="page page-b" style="--d:0.8s"></span></div>'
        '</div></div><div class="mo-label mo57-label">本</div></div>',

        '<div class="mo-cell mo57-cell" data-period="2500"><div class="mo-mount"><div class="mo57-center">'
        '<div class="mo57-box"><i class="inner"></i><i class="body"></i><span class="lid"></span></div>'
        '</div></div><div class="mo-label mo57-label">箱</div></div>',

        '<div class="mo-cell mo57-cell" data-period="3000"><div class="mo-mount"><div class="mo57-center">'
        '<div class="mo57-cursors"><i class="target"></i><span class="cur" style="--d:0s; --fx:-70px; --fy:-55px; --tx:-14px; --ty:-10px"></span><span class="cur" style="--d:0.15s; --fx:70px; --fy:-55px; --tx:12px; --ty:-8px"></span><span class="cur" style="--d:0.3s; --fx:-70px; --fy:55px; --tx:-10px; --ty:12px"></span><span class="cur" style="--d:0.45s; --fx:70px; --fy:55px; --tx:14px; --ty:10px"></span></div>'
        '</div></div><div class="mo-label mo57-label">カーソル</div></div>',

        '<div class="mo-cell mo57-cell" data-period="3000"><div class="mo-mount"><div class="mo57-center">'
        '<div class="mo57-orbit"><i class="core"></i><div class="spinner"><span class="ball ball-a"></span><span class="ball ball-b"></span></div></div>'
        '</div></div><div class="mo-label mo57-label">公転</div></div>',

        '<div class="mo-cell mo57-cell" data-period="2500"><div class="mo-mount"><div class="mo57-center">'
        '<div class="mo57-dive"><i class="ring"></i><span class="bar"></span></div>'
        '</div></div><div class="mo-label mo57-label">リング</div></div>',

        '<div class="mo-cell mo57-cell" data-period="2500"><div class="mo-mount"><div class="mo57-center">'
        '<div class="mo57-snap"><i class="slot"></i><span class="block"></span></div>'
        '</div></div><div class="mo-label mo57-label">スナップ</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo57-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("57", "Clocks: 3000 / 2500 / 3000 / 3000 / 2500 / 2500 ms")
    )
    return _sig_section(
        "grey 640×640 stage with book flip, box lid, cursor gather &amp; orbiting circles",
        "Interpretation from watching the live page-4 card: timings are eye estimates, not the author's code. Six grey object motions — book flipping, box lid sliding open, cursors gathering, two circles orbiting, bar diving into a ring, block snapping onto an outline.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_55(tok):
    css = MO_GRID_CSS + """
  .mo55-stage { background-color: #FFFFFF; }
  .mo55-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo55-label { color: #666666; }
  .mo55-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo55-glass { width: 84px; height: 140px; animation: mo55-toast-a 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo55-toast-a { 0%, 30% { transform: scale(1); opacity: 1; } 42%, 100% { transform: scale(0.85); opacity: 0; } }
  .mo55-pair { position: absolute; display: flex; gap: 22px; align-items: flex-end; animation: mo55-toast-b 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  .mo55-pair .g { width: 52px; height: 86px; }
  .mo55-pair .g-l { transform-origin: right bottom; animation: mo55-clink-l 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  .mo55-pair .g-r { transform-origin: left bottom; animation: mo55-clink-r 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo55-toast-b { 0%, 36% { transform: scale(0.8); opacity: 0; } 50% { transform: scale(1.06); opacity: 1; } 58%, 84% { transform: scale(1); opacity: 1; } 94%, 100% { transform: scale(0.9); opacity: 0; } }
  @keyframes mo55-clink-l { 0%, 44% { transform: translateX(-14px) rotate(-10deg); } 54% { transform: translateX(0) rotate(0deg); } 62%, 70% { transform: translateX(0) rotate(-8deg); } 78%, 100% { transform: translateX(0) rotate(0deg); } }
  @keyframes mo55-clink-r { 0%, 44% { transform: translateX(14px) rotate(10deg); } 54% { transform: translateX(0) rotate(0deg); } 62%, 70% { transform: translateX(0) rotate(8deg); } 78%, 100% { transform: translateX(0) rotate(0deg); } }
  .mo55-dl { position: relative; width: 140px; height: 150px; }
  .mo55-dl .arrow { position: absolute; left: 50%; top: 0; margin-left: -30px; width: 60px; height: 84px; animation: mo55-dl-drop 2.2s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo55-dl-drop { 0% { transform: translateY(-56px); opacity: 0; } 18% { transform: translateY(0); opacity: 1; } 46%, 52% { transform: translateY(6px); opacity: 1; } 62%, 100% { transform: translateY(6px); opacity: 0; } }
  .mo55-dl .tray { position: absolute; left: 10px; bottom: 0; width: 120px; height: 44px; border: 8px solid #808080; border-top: none; border-radius: 0 0 12px 12px; animation: mo55-dl-pop 2.2s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo55-dl-pop { 0%, 50% { transform: scale(1); opacity: 1; } 60% { transform: scale(1.08); opacity: 1; } 70%, 84% { transform: scale(1); opacity: 1; } 94%, 100% { transform: scale(1); opacity: 0; } }
  .mo55-pip { position: relative; width: 150px; height: 96px; }
  .mo55-pip .solid { position: absolute; inset: 0; background-color: #808080; border-radius: 10px; animation: mo55-pip-a 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo55-pip-a { 0%, 32% { transform: scale(1); opacity: 1; } 44%, 100% { transform: scale(0.9); opacity: 0; } }
  .mo55-pip .hollow { position: absolute; inset: 0; border: 6px solid #555555; border-radius: 14px; animation: mo55-pip-b 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo55-pip-b { 0%, 38% { transform: scale(0.9); opacity: 0; } 52% { transform: scale(1.06); opacity: 1; } 60%, 84% { transform: scale(1); opacity: 1; } 94%, 100% { transform: scale(0.94); opacity: 0; } }
  .mo55-pip .mini { position: absolute; right: 12px; bottom: 12px; width: 44px; height: 28px; background-color: #808080; border-radius: 5px; animation: mo55-pip-c 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo55-pip-c { 0%, 48% { transform: scale(0); opacity: 0; } 60% { transform: scale(1.15); opacity: 1; } 68%, 84% { transform: scale(1); opacity: 1; } 94%, 100% { transform: scale(0.8); opacity: 0; } }
  .mo55-expand { position: relative; width: 160px; height: 160px; font-family: system-ui, sans-serif; font-size: 34px; font-weight: 900; color: #555555; animation: mo55-expand-rot 2.0s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  .mo55-expand span { position: absolute; line-height: 1; }
  .mo55-expand .a1 { left: 0; top: 0; }
  .mo55-expand .a2 { right: 0; top: 0; }
  .mo55-expand .a3 { left: 0; bottom: 0; }
  .mo55-expand .a4 { right: 0; bottom: 0; }
  @keyframes mo55-expand-rot { 0%, 28% { transform: rotate(0deg) scale(1); } 44% { transform: rotate(186deg) scale(1.1); } 52%, 74% { transform: rotate(180deg) scale(1); } 88% { transform: rotate(366deg) scale(1.1); } 96%, 100% { transform: rotate(360deg) scale(1); } }
  .mo55-close { position: relative; width: 80px; height: 80px; }
  .mo55-close i { position: absolute; left: 35px; top: 4px; width: 10px; height: 72px; background-color: #808080; border-radius: 5px; }
  .mo55-close .bar-a { transform: rotate(45deg); }
  .mo55-close .bar-b { transform: rotate(-45deg); animation: mo55-close-b 1.9s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo55-close-b { 0%, 30% { transform: rotate(-45deg) scale(0.6); opacity: 0; } 46% { transform: rotate(-45deg) scale(1.12); opacity: 1; } 54%, 72% { transform: rotate(-45deg) scale(1); opacity: 1; } 86%, 100% { transform: rotate(-45deg) scale(0.6); opacity: 0; } }
  .mo55-puzzle { position: relative; width: 146px; height: 146px; }
  .mo55-puzzle .tile { position: absolute; width: 68px; height: 68px; background-color: #BFBFBF; border-radius: 10px; }
  .mo55-puzzle .t1 { left: 0; top: 0; }
  .mo55-puzzle .t2 { left: 0; bottom: 0; }
  .mo55-puzzle .t3 { right: 0; bottom: 0; }
  .mo55-puzzle .hole { position: absolute; right: 0; top: 0; width: 68px; height: 68px; background-color: #C8C8C8; border-radius: 10px; animation: mo55-hole 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo55-hole { 0%, 36% { opacity: 0; } 48%, 74% { opacity: 1; } 88%, 100% { opacity: 0; } }
  .mo55-puzzle .piece { position: absolute; right: 0; top: 0; width: 68px; height: 68px; animation: mo55-lift 2.4s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo55-lift { 0%, 30% { transform: translateY(0) rotate(0deg) scale(1); } 48% { transform: translateY(-22px) rotate(-5deg) scale(1.07); } 56%, 72% { transform: translateY(-20px) rotate(-4deg) scale(1.05); } 88%, 100% { transform: translateY(0) rotate(0deg) scale(1); } }
"""
    cells = [
        '<div class="mo-cell mo55-cell" data-period="3000"><div class="mo-mount"><div class="mo55-center">'
        '<svg class="mo55-glass" viewBox="0 0 60 100" fill="#808080"><path d="M14 8 H46 L43 34 Q42 46 30 46 Q18 46 17 34 Z"/><rect x="27" y="46" width="6" height="28"/><rect x="14" y="74" width="32" height="6" rx="3"/></svg>'
        '<span class="mo55-pair"><svg class="g g-l" viewBox="0 0 60 100" fill="#808080"><path d="M14 8 H46 L43 34 Q42 46 30 46 Q18 46 17 34 Z"/><rect x="27" y="46" width="6" height="28"/><rect x="14" y="74" width="32" height="6" rx="3"/></svg><svg class="g g-r" viewBox="0 0 60 100" fill="#808080"><path d="M14 8 H46 L43 34 Q42 46 30 46 Q18 46 17 34 Z"/><rect x="27" y="46" width="6" height="28"/><rect x="14" y="74" width="32" height="6" rx="3"/></svg></span>'
        '</div></div><div class="mo-label mo55-label">乾杯</div></div>',

        '<div class="mo-cell mo55-cell" data-period="2800"><div class="mo-mount"><div class="mo55-center">'
        '<div class="mo55-dl"><svg class="arrow" viewBox="0 0 60 84" fill="none" stroke="#555555" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M30 6 V58 M12 40 L30 58 L48 40"/></svg><i class="tray"></i></div>'
        '</div></div><div class="mo-label mo55-label">ダウンロード</div></div>',

        '<div class="mo-cell mo55-cell" data-period="3000"><div class="mo-mount"><div class="mo55-center">'
        '<div class="mo55-pip"><i class="solid"></i><i class="hollow"></i><i class="mini"></i></div>'
        '</div></div><div class="mo-label mo55-label">ピクチャーインピクチャー</div></div>',

        '<div class="mo-cell mo55-cell" data-period="2600"><div class="mo-mount"><div class="mo55-center">'
        '<div class="mo55-expand"><span class="a1">↖</span><span class="a2">↗</span><span class="a3">↙</span><span class="a4">↘</span></div>'
        '</div></div><div class="mo-label mo55-label">拡大縮小</div></div>',

        '<div class="mo-cell mo55-cell" data-period="2400"><div class="mo-mount"><div class="mo55-center">'
        '<div class="mo55-close"><i class="bar-a"></i><i class="bar-b"></i></div>'
        '</div></div><div class="mo-label mo55-label">閉じる</div></div>',

        '<div class="mo-cell mo55-cell" data-period="3000"><div class="mo-mount"><div class="mo55-center">'
        '<div class="mo55-puzzle"><i class="tile t1"></i><i class="tile t2"></i><i class="tile t3"></i><i class="hole"></i><svg class="piece" viewBox="0 0 68 68" fill="#808080"><circle cx="34" cy="8" r="10"/><rect x="4" y="12" width="60" height="52" rx="10"/></svg></div>'
        '</div></div><div class="mo-label mo55-label">パズル</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo55-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("55", "Clocks: 3000 / 2800 / 3000 / 2600 / 2400 / 3000 ms")
    )
    return _sig_section(
        "grey 640×640 stage with icon morphs: toast, download, PiP, expand/shrink, close, puzzle lift",
        "Interpretation from watching the live page-4 card: timings are eye estimates, not the author's code. Six grey icon morphs — wine glass to clinking glasses, download into tray, solid to hollow PiP rectangle, expand/shrink arrows, slash to close, puzzle piece lift.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_53(tok):
    css = MO_GRID_CSS + """
  .mo53-stage { background-color: #FFFFFF; }
  .mo53-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo53-label { color: #666666; }
  .mo53-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo53-bar { display: flex; align-items: center; gap: 10px; height: 52px; padding: 0 10px; background-color: #FFFFFF; border-radius: 12px; transform-origin: left center; animation: mo53-bar-open 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo53-bar-open { 0% { transform: scaleX(0); } 25%, 80% { transform: scaleX(1); } 95%, 100% { transform: scaleX(0); } }
  .mo53-bar .tb { display: flex; align-items: center; justify-content: center; width: 36px; height: 36px; background-color: #EEEEEE; border-radius: 9px; font-family: system-ui, sans-serif; font-size: 19px; font-weight: 900; color: #555555; animation: mo53-tb-pop 0.6s cubic-bezier(0.87, 0.05, 0.02, 0.97) var(--d, 0s) both; }
  @keyframes mo53-tb-pop { 0% { transform: scale(0); } 60% { transform: scale(1.12); } 100% { transform: scale(1); } }
  .mo53-dpad { display: grid; grid-template-columns: repeat(3, 44px); grid-template-rows: repeat(3, 44px); gap: 6px; }
  .mo53-dpad .dir { position: relative; display: flex; align-items: center; justify-content: center; background-color: #FFFFFF; border-radius: 10px; font-size: 15px; color: #808080; }
  .mo53-dpad .dir .lit { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background-color: #555555; border-radius: 10px; color: #FFFFFF; opacity: 0; animation: mo53-lit 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
  .mo53-dpad .core { background-color: #E0E0E0; border-radius: 50%; }
  @keyframes mo53-lit { 0% { opacity: 0; } 8%, 25% { opacity: 1; } 33%, 100% { opacity: 0; } }
  .mo53-share { position: relative; width: 220px; }
  .mo53-share .srow { display: flex; align-items: center; gap: 12px; width: 220px; height: 52px; padding: 0 14px; background-color: #FFFFFF; border-radius: 12px; }
  .mo53-share .srow + .srow { margin-top: 10px; }
  .mo53-share .mark { display: flex; align-items: center; justify-content: center; width: 30px; height: 30px; background-color: #EEEEEE; border-radius: 8px; font-family: system-ui, sans-serif; font-size: 16px; font-weight: 900; color: #555555; flex: none; }
  .mo53-share .bar { width: 64px; height: 8px; background-color: #E0E0E0; border-radius: 4px; }
  .mo53-share .pill { position: absolute; right: 10px; top: 6px; display: flex; align-items: center; justify-content: center; height: 40px; padding: 0 16px; background-color: #555555; border-radius: 9999px; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 14px; font-weight: 700; color: #FFFFFF; animation: mo53-share-slide 2.8s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0.2s both; }
  @keyframes mo53-share-slide { 0%, 30% { transform: translateY(0); } 55%, 75% { transform: translateY(62px); } 100% { transform: translateY(0); } }
  .mo53-hover { display: flex; align-items: center; gap: 10px; height: 52px; padding: 0 22px; background-color: #555555; border-radius: 9999px; font-family: "Noto Sans JP", system-ui, sans-serif; font-size: 18px; font-weight: 700; color: #FFFFFF; }
  .mo53-hover .arrow { display: inline-block; animation: mo53-hover-arrow 1.8s cubic-bezier(0.64, 0.08, 1, 0.97) 0.2s both; }
  @keyframes mo53-hover-arrow { 0%, 20% { transform: translateX(0); } 55%, 100% { transform: translateX(8px); } }
  .mo53-reload { display: flex; gap: 40px; }
  .mo53-reload .rr { display: inline-block; font-family: system-ui, sans-serif; font-size: 56px; font-weight: 900; line-height: 1; color: #555555; animation: mo53-spin 1.8s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
  .mo53-reload .rr.dim { color: #9E9E9E; }
  @keyframes mo53-spin { 0% { transform: rotate(0deg); } 55%, 100% { transform: rotate(360deg); } }
  .mo53-keys { display: flex; gap: 14px; }
  .mo53-keys .key { position: relative; display: flex; align-items: center; justify-content: center; width: 56px; height: 56px; background-color: #FFFFFF; border-radius: 14px; font-family: system-ui, sans-serif; font-size: 24px; font-weight: 900; color: #808080; }
  .mo53-keys .key .lit { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; background-color: #555555; border-radius: 14px; color: #FFFFFF; opacity: 0; animation: mo53-lit 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
"""
    cells = [
        '<div class="mo-cell mo53-cell" data-period="3000"><div class="mo-mount"><div class="mo53-center">'
        '<div class="mo53-bar"><span class="tb" style="--d:0.3s">×</span><span class="tb" style="--d:0.45s">T</span><span class="tb" style="--d:0.6s">B</span><span class="tb" style="--d:0.75s">I</span></div>'
        '</div></div><div class="mo-label mo53-label">ツールバー</div></div>',

        '<div class="mo-cell mo53-cell" data-period="3000"><div class="mo-mount"><div class="mo53-center">'
        '<div class="mo53-dpad"><span></span><span class="dir">▲<i class="lit" style="--d:0s">▲</i></span><span></span><span class="dir">◀<i class="lit" style="--d:1.8s">◀</i></span><span class="core"></span><span class="dir">▶<i class="lit" style="--d:0.6s">▶</i></span><span></span><span class="dir">▼<i class="lit" style="--d:1.2s">▼</i></span><span></span></div>'
        '</div></div><div class="mo-label mo53-label">十字キー</div></div>',

        '<div class="mo-cell mo53-cell" data-period="3500"><div class="mo-mount"><div class="mo53-center">'
        '<div class="mo53-share"><div class="srow"><span class="mark">X</span><i class="bar"></i></div><div class="srow"><span class="mark">▶</span><i class="bar"></i></div><span class="pill">共有する</span></div>'
        '</div></div><div class="mo-label mo53-label">シェア</div></div>',

        '<div class="mo-cell mo53-cell" data-period="2500"><div class="mo-mount"><div class="mo53-center">'
        '<div class="mo53-hover">もっと見る <span class="arrow">→</span></div>'
        '</div></div><div class="mo-label mo53-label">ホバー</div></div>',

        '<div class="mo-cell mo53-cell" data-period="2500"><div class="mo-mount"><div class="mo53-center">'
        '<div class="mo53-reload"><span class="rr" style="--d:0s">↻</span><span class="rr dim" style="--d:0.3s">↻</span></div>'
        '</div></div><div class="mo-label mo53-label">リロード</div></div>',

        '<div class="mo-cell mo53-cell" data-period="3000"><div class="mo-mount"><div class="mo53-center">'
        '<div class="mo53-keys"><span class="key">1<i class="lit" style="--d:0s">1</i></span><span class="key">2<i class="lit" style="--d:0.8s">2</i></span><span class="key">3<i class="lit" style="--d:1.6s">3</i></span></div>'
        '</div></div><div class="mo-label mo53-label">テンキー</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo53-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("53", "Clocks: 3000 / 3000 / 3500 / 2500 / 2500 / 3000 ms")
    )
    return _sig_section(
        "grey 640×640 stage with expanding toolbar, D-pad sequence, share slide &amp; keypad lights",
        "Interpretation from watching the live page-4 card: timings are eye estimates, not the author's code. Six simulated UI interactions — expanding toolbar, D-pad lighting in sequence, sliding share button, hovered button arrow, rotating reload arrows, keypad 1/2/3 lighting up.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_56(tok):
    css = MO_GRID_CSS + """
  .mo56-stage { background-color: #FFFFFF; }
  .mo56-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo56-label { color: #666666; }
  .mo56-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo56-launch { position: relative; width: 170px; height: 150px; }
  .mo56-launch .icon { position: absolute; left: 50%; top: 50%; width: 72px; height: 72px; margin: -36px 0 0 -36px; background-color: #555555; border-radius: 18px; display: flex; align-items: center; justify-content: center; animation: mo56-icon 2.6s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  .mo56-launch .icon i { width: 28px; height: 28px; background-color: #FFFFFF; border-radius: 50%; }
  @keyframes mo56-icon { 0% { transform: scale(0.7); opacity: 0; } 15% { transform: scale(1.1); opacity: 1; } 25%, 55% { transform: scale(1); opacity: 1; } 70%, 100% { transform: scale(0.85); opacity: 0; } }
  .mo56-launch .sheet { position: absolute; left: 50%; top: 50%; width: 150px; height: 110px; margin: -55px 0 0 -75px; background-color: #FFFFFF; border-radius: 16px; animation: mo56-sheet 2.6s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo56-sheet { 0%, 25% { transform: scale(0); opacity: 0; } 40% { transform: scale(1.06); opacity: 1; } 50%, 68% { transform: scale(1); opacity: 1; } 85%, 100% { transform: scale(0); opacity: 0; } }
  /* Cell 2 (layout switch): inner layout was NOT observed — plain white card, aspect morph only. */
  .mo56-layout { width: 170px; height: 110px; background-color: #FFFFFF; border-radius: 16px; animation: mo56-layout 2.6s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo56-layout { 0%, 30% { transform: scale(1.22, 0.78); } 45%, 75% { transform: scale(0.78, 1.22); } 90%, 100% { transform: scale(1.22, 0.78); } }
  .mo56-blinds { position: relative; width: 170px; height: 150px; background-color: #FFFFFF; border-radius: 16px; overflow: hidden; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; }
  .mo56-blinds .slat { width: 150px; height: 22px; border-radius: 6px; flex: none; animation: mo56-blind 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) var(--d, 0s) both; }
  .mo56-blinds .slat:nth-child(odd) { background-color: #8C8C8C; }
  .mo56-blinds .slat:nth-child(even) { background-color: #BFBFBF; }
  @keyframes mo56-blind { 0% { transform: translateY(-160px); opacity: 0; } 12%, 65% { transform: translateY(0); opacity: 1; } 85%, 100% { transform: translateY(-160px); opacity: 0; } }
  .mo56-fan { position: relative; width: 200px; height: 140px; }
  .mo56-fan .card { position: absolute; left: 50%; bottom: 0; width: 84px; height: 120px; margin-left: -42px; background-color: #FFFFFF; border: 2px solid #C8C8C8; border-radius: 12px; transform-origin: center bottom; }
  .mo56-fan .card b { display: block; width: 40px; height: 6px; margin: 14px auto 0; background-color: #9E9E9E; border-radius: 3px; }
  .mo56-fan .card.l { animation: mo56-fan-l 2.6s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  .mo56-fan .card.m { animation: mo56-fan-m 2.6s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  .mo56-fan .card.r { animation: mo56-fan-r 2.6s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo56-fan-l { 0%, 25% { transform: rotate(0deg) translate(0, 0); } 45%, 70% { transform: rotate(-20deg) translate(-46px, -6px); } 90%, 100% { transform: rotate(0deg) translate(0, 0); } }
  @keyframes mo56-fan-m { 0%, 25% { transform: translateY(0); } 45%, 70% { transform: translateY(-10px); } 90%, 100% { transform: translateY(0); } }
  @keyframes mo56-fan-r { 0%, 25% { transform: rotate(0deg) translate(0, 0); } 45%, 70% { transform: rotate(20deg) translate(46px, -6px); } 90%, 100% { transform: rotate(0deg) translate(0, 0); } }
  .mo56-cap { width: 110px; height: 44px; background-color: #808080; border-radius: 9999px; transform-origin: center bottom; animation: mo56-cap 2.0s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo56-cap { 0% { transform: translateY(0) scale(1, 1) rotate(0deg); } 18% { transform: translateY(-34px) scale(0.94, 1.08) rotate(-3deg); } 30% { transform: translateY(0) scale(1.18, 0.82) rotate(2deg); } 45% { transform: translateY(-26px) scale(0.94, 1.08) rotate(3deg); } 58% { transform: translateY(0) scale(1.15, 0.85) rotate(-2deg); } 75% { transform: translateY(-14px) scale(0.96, 1.05) rotate(2deg); } 88%, 100% { transform: translateY(0) scale(1, 1) rotate(0deg); } }
  .mo56-focus { position: relative; width: 220px; height: 64px; }
  .mo56-focus .letters { display: flex; justify-content: space-between; align-items: center; height: 64px; padding: 0 16px; font-family: system-ui, sans-serif; font-size: 34px; font-weight: 900; color: #555555; }
  .mo56-focus .frame { position: absolute; left: 50%; top: 50%; width: 54px; height: 54px; margin: -27px 0 0 -27px; border: 3px solid #555555; border-radius: 10px; animation: mo56-focus 2.8s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo56-focus { 0% { transform: translateX(-64px) scale(1); opacity: 1; } 5% { transform: translateX(-64px) scale(1.12); } 10%, 24% { transform: translateX(-64px) scale(1); opacity: 1; } 29% { transform: translateX(-32px) scale(1.06); } 34%, 58% { transform: translateX(0) scale(1); opacity: 1; } 63% { transform: translateX(32px) scale(1.06); } 68%, 92% { transform: translateX(64px) scale(1); opacity: 1; } 96%, 100% { transform: translateX(-64px) scale(1); opacity: 0; } }
"""
    cells = [
        '<div class="mo-cell mo56-cell" data-period="3000"><div class="mo-mount"><div class="mo56-center">'
        '<div class="mo56-launch"><span class="icon"><i></i></span><span class="sheet"></span></div>'
        '</div></div><div class="mo-label mo56-label">起動</div></div>',

        '<div class="mo-cell mo56-cell" data-period="3000"><div class="mo-mount"><div class="mo56-center">'
        '<div class="mo56-layout"></div>'
        '</div></div><div class="mo-label mo56-label">レイアウト</div></div>',

        '<div class="mo-cell mo56-cell" data-period="3000"><div class="mo-mount"><div class="mo56-center">'
        '<div class="mo56-blinds"><span class="slat" style="--d:0s"></span><span class="slat" style="--d:0.12s"></span><span class="slat" style="--d:0.24s"></span><span class="slat" style="--d:0.36s"></span><span class="slat" style="--d:0.48s"></span></div>'
        '</div></div><div class="mo-label mo56-label">ブラインド</div></div>',

        '<div class="mo-cell mo56-cell" data-period="3000"><div class="mo-mount"><div class="mo56-center">'
        '<div class="mo56-fan"><span class="card l"><b></b></span><span class="card m"><b></b></span><span class="card r"><b></b></span></div>'
        '</div></div><div class="mo-label mo56-label">カード</div></div>',

        '<div class="mo-cell mo56-cell" data-period="2500"><div class="mo-mount"><div class="mo56-center">'
        '<div class="mo56-cap"></div>'
        '</div></div><div class="mo-label mo56-label">カプセル</div></div>',

        '<div class="mo-cell mo56-cell" data-period="3000"><div class="mo-mount"><div class="mo56-center">'
        '<div class="mo56-focus"><div class="letters"><span>A</span><span>B</span><span>C</span></div><span class="frame"></span></div>'
        '</div></div><div class="mo-label mo56-label">フォーカス</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo56-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("56", "Clocks: 3000 / 3000 / 3000 / 3000 / 2500 / 3000 ms")
    )
    return _sig_section(
        "grey 640×640 stage with app launch, layout switch, blinds, card fan &amp; focus frame",
        "Interpretation from watching the live page-4 card: timings are eye estimates, not the author's code. Six grey motions — app icon launch, layout switch, shutter blinds, three-card fan, bouncing capsule, focus frame across A, B, C. Note: the layout-switch cell's inner details were not captured, so it is kept as a plain white card changing aspect.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)


def _sig_motions_28(tok):
    css = MO_GRID_CSS + """
  .mo28-stage { background-color: #FFFFFF; }
  .mo28-cell { background-color: #EEEEEE; border-radius: 25px; }
  .mo28-label { color: #666666; }
  .mo28-center { position: absolute; inset: 0 0 28px 0; display: flex; align-items: center; justify-content: center; }
  .mo28-cat { display: block; }
  .mo28-bounce { transform-origin: 50% 100%; animation: mo28-bounce 2.2s cubic-bezier(0.87, 0.05, 0.02, 0.97) 0s both; }
  @keyframes mo28-bounce { 0%, 100% { transform: translateY(0) scale(1, 1); } 30% { transform: translateY(-28px) scale(0.98, 1.04); } 48% { transform: translateY(0) scale(1.07, 0.9); } 62% { transform: translateY(-12px) scale(0.99, 1.02); } 78% { transform: translateY(0) scale(1, 1); } }
  .mo28-flop { transform-origin: 50% 100%; animation: mo28-flop 2.8s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo28-flop { 0%, 100% { transform: rotate(0deg) scale(1, 1); } 25% { transform: rotate(-2deg) scale(1.04, 0.96); } 55%, 85% { transform: rotate(0deg) scale(1.02, 0.99); } }
  .mo28-tail { transform-box: fill-box; transform-origin: top center; animation: mo28-tail 1.4s ease-in-out 0s infinite; }
  @keyframes mo28-tail { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(8deg); } }
  .mo28-star { transform-box: fill-box; transform-origin: center; animation: mo28-twinkle 1.2s cubic-bezier(0.87, 0.05, 0.02, 0.97) var(--d, 0s) both; }
  @keyframes mo28-twinkle { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(1.25); opacity: 0.85; } }
  .mo28-starwrap { position: relative; width: 150px; height: 150px; }
  .mo28-spark { position: absolute; width: 18px; height: 18px; animation: mo28-spark-pop 0.6s cubic-bezier(0.87, 0.05, 0.02, 0.97) var(--d, 0s) both; }
  @keyframes mo28-spark-pop { 0% { transform: scale(0); opacity: 0; } 60% { transform: scale(1.15); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
  .mo28-droop { transform-origin: 50% 100%; animation: mo28-droop 2.4s cubic-bezier(0.64, 0.08, 1, 0.97) 0s both; }
  @keyframes mo28-droop { 0%, 100% { transform: translateY(0) rotate(0deg); } 40%, 70% { transform: translateY(6px) rotate(1.5deg); } }
  .mo28-paws { display: flex; flex-direction: column; gap: 18px; }
  .mo28-pawrow { display: flex; gap: 26px; }
  .mo28-paw { width: 34px; height: 30px; animation: mo28-paw-pop 0.6s cubic-bezier(0.87, 0.05, 0.02, 0.97) var(--d, 0s) both; }
  @keyframes mo28-paw-pop { 0% { transform: scale(0); opacity: 0; } 60% { transform: scale(1.15); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
"""
    cat_happy = (
        '<svg class="mo28-cat" viewBox="0 0 120 120" width="150" height="150" style="display:block;overflow:visible;">'
        '<path d="M92 104 Q112 100 108 78" fill="none" stroke="#808080" stroke-width="7" stroke-linecap="round"/>'
        '<polygon points="24,44 32,18 48,40" fill="#808080"/>'
        '<polygon points="96,44 88,18 72,40" fill="#808080"/>'
        '<polygon points="30,38 34,26 42,36" fill="#E0E0E0"/>'
        '<polygon points="90,38 86,26 78,36" fill="#E0E0E0"/>'
        '<path d="M30 116 Q26 80 60 76 Q94 80 90 116 Z" fill="#8C8C8C"/>'
        '<circle cx="60" cy="50" r="30" fill="#8C8C8C"/>'
        '<path d="M42 50 Q48 42 54 50" fill="none" stroke="#555555" stroke-width="3" stroke-linecap="round"/>'
        '<path d="M66 50 Q72 42 78 50" fill="none" stroke="#555555" stroke-width="3" stroke-linecap="round"/>'
        '<polygon points="56,60 64,60 60,65" fill="#555555"/>'
        '<path d="M60 65 Q55 70 50 66 M60 65 Q65 70 70 66" fill="none" stroke="#555555" stroke-width="2" stroke-linecap="round"/>'
        '<path d="M28 56 L12 52 M28 62 L13 64 M92 56 L108 52 M92 62 L107 64" fill="none" stroke="#BFBFBF" stroke-width="1.5" stroke-linecap="round"/>'
        '</svg>'
    )
    cat_flop = (
        '<svg class="mo28-cat" viewBox="0 0 160 100" width="190" height="120" style="display:block;overflow:visible;">'
        '<g class="mo28-tail"><path d="M132 78 Q152 76 150 58" fill="none" stroke="#808080" stroke-width="7" stroke-linecap="round"/></g>'
        '<ellipse cx="84" cy="72" rx="52" ry="18" fill="#8C8C8C"/>'
        '<polygon points="20,48 26,28 38,44" fill="#808080"/>'
        '<polygon points="52,48 46,28 34,44" fill="#808080"/>'
        '<circle cx="36" cy="62" r="22" fill="#8C8C8C"/>'
        '<path d="M22 60 Q27 64 32 60" fill="none" stroke="#555555" stroke-width="2.5" stroke-linecap="round"/>'
        '<path d="M40 60 Q45 64 50 60" fill="none" stroke="#555555" stroke-width="2.5" stroke-linecap="round"/>'
        '<polygon points="33,68 39,68 36,72" fill="#555555"/>'
        '<ellipse cx="70" cy="88" rx="10" ry="5" fill="#808080"/>'
        '<ellipse cx="96" cy="88" rx="10" ry="5" fill="#808080"/>'
        '<path d="M60 84 Q84 88 108 84" fill="none" stroke="#BFBFBF" stroke-width="2" stroke-linecap="round"/>'
        '</svg>'
    )
    cat_star = (
        '<svg class="mo28-cat" viewBox="0 0 120 120" width="150" height="150" style="display:block;overflow:visible;">'
        '<path d="M92 104 Q112 100 108 78" fill="none" stroke="#808080" stroke-width="7" stroke-linecap="round"/>'
        '<polygon points="24,44 32,18 48,40" fill="#808080"/>'
        '<polygon points="96,44 88,18 72,40" fill="#808080"/>'
        '<polygon points="30,38 34,26 42,36" fill="#E0E0E0"/>'
        '<polygon points="90,38 86,26 78,36" fill="#E0E0E0"/>'
        '<path d="M30 116 Q26 80 60 76 Q94 80 90 116 Z" fill="#8C8C8C"/>'
        '<circle cx="60" cy="50" r="30" fill="#8C8C8C"/>'
        '<polygon class="mo28-star" style="--d:0s" points="48,38 50.5,45.5 58,48 50.5,50.5 48,58 45.5,50.5 38,48 45.5,45.5" fill="#FFFFFF"/>'
        '<polygon class="mo28-star" style="--d:0.2s" points="72,38 74.5,45.5 82,48 74.5,50.5 72,58 69.5,50.5 62,48 69.5,45.5" fill="#FFFFFF"/>'
        '<polygon points="56,60 64,60 60,65" fill="#555555"/>'
        '<path d="M60 65 Q55 70 50 66 M60 65 Q65 70 70 66" fill="none" stroke="#555555" stroke-width="2" stroke-linecap="round"/>'
        '<path d="M28 56 L12 52 M28 62 L13 64 M92 56 L108 52 M92 62 L107 64" fill="none" stroke="#BFBFBF" stroke-width="1.5" stroke-linecap="round"/>'
        '</svg>'
    )
    cat_x = (
        '<svg class="mo28-cat" viewBox="0 0 120 120" width="150" height="150" style="display:block;overflow:visible;">'
        '<path d="M92 104 Q112 100 108 78" fill="none" stroke="#808080" stroke-width="7" stroke-linecap="round"/>'
        '<polygon points="24,44 32,18 48,40" fill="#808080"/>'
        '<polygon points="96,44 88,18 72,40" fill="#808080"/>'
        '<polygon points="30,38 34,26 42,36" fill="#E0E0E0"/>'
        '<polygon points="90,38 86,26 78,36" fill="#E0E0E0"/>'
        '<path d="M30 116 Q26 80 60 76 Q94 80 90 116 Z" fill="#8C8C8C"/>'
        '<circle cx="60" cy="50" r="30" fill="#8C8C8C"/>'
        '<path d="M42 42 L54 54 M54 42 L42 54" fill="none" stroke="#555555" stroke-width="3.5" stroke-linecap="round"/>'
        '<path d="M66 42 L78 54 M78 42 L66 54" fill="none" stroke="#555555" stroke-width="3.5" stroke-linecap="round"/>'
        '<polygon points="56,60 64,60 60,65" fill="#555555"/>'
        '<path d="M60 65 Q55 70 50 66 M60 65 Q65 70 70 66" fill="none" stroke="#555555" stroke-width="2" stroke-linecap="round"/>'
        '<path d="M28 56 L12 52 M28 62 L13 64 M92 56 L108 52 M92 62 L107 64" fill="none" stroke="#BFBFBF" stroke-width="1.5" stroke-linecap="round"/>'
        '</svg>'
    )
    paw = (
        '<svg viewBox="-14 -14 28 26" width="34" height="30" style="display:block;">'
        '<ellipse cx="0" cy="5" rx="9" ry="7" fill="#808080"/>'
        '<circle cx="-8" cy="-5" r="3.5" fill="#808080"/>'
        '<circle cx="0" cy="-8" r="3.5" fill="#808080"/>'
        '<circle cx="8" cy="-5" r="3.5" fill="#808080"/>'
        '</svg>'
    )
    spark = (
        '<svg viewBox="0 0 18 18" width="18" height="18" style="display:block;">'
        '<polygon points="9,0 11,7 18,9 11,11 9,18 7,11 0,9 7,7" fill="#808080"/>'
        '</svg>'
    )
    cells = [
        '<div class="mo-cell mo28-cell" data-period="2600"><div class="mo-mount"><div class="mo28-center">'
        '<div class="mo28-bounce">' + cat_happy + '</div>'
        '</div></div><div class="mo-label mo28-label">ピョンピョン</div></div>',

        '<div class="mo-cell mo28-cell" data-period="3200"><div class="mo-mount"><div class="mo28-center">'
        '<div class="mo28-flop">' + cat_flop + '</div>'
        '</div></div><div class="mo-label mo28-label">だらん</div></div>',

        '<div class="mo-cell mo28-cell" data-period="2800"><div class="mo-mount"><div class="mo28-center">'
        '<div class="mo28-starwrap">' + cat_star
        + '<span class="mo28-spark" style="left:2px; top:8px; --d:0.4s">' + spark + '</span>'
        + '<span class="mo28-spark" style="right:2px; top:26px; --d:0.7s">' + spark + '</span></div>'
        '</div></div><div class="mo-label mo28-label">キラキラ</div></div>',

        '<div class="mo-cell mo28-cell" data-period="2800"><div class="mo-mount"><div class="mo28-center">'
        '<div class="mo28-droop">' + cat_x + '</div>'
        '</div></div><div class="mo-label mo28-label">がっかり</div></div>',

        '<div class="mo-cell mo28-cell" data-period="3000"><div class="mo-mount"><div class="mo28-center">'
        '<div class="mo28-paws">'
        '<div class="mo28-pawrow"><span class="mo28-paw" style="--d:0s">' + paw + '</span><span class="mo28-paw" style="--d:0.25s">' + paw + '</span><span class="mo28-paw" style="--d:0.5s">' + paw + '</span></div>'
        '<div class="mo28-pawrow"><span class="mo28-paw" style="--d:0.9s">' + paw + '</span><span class="mo28-paw" style="--d:1.15s">' + paw + '</span><span class="mo28-paw" style="--d:1.4s">' + paw + '</span></div>'
        '</div>'
        '</div></div><div class="mo-label mo28-label">足跡</div></div>',
    ]
    stage = (
        '<div class="mo-viewport"><div class="mo-stage-640 mo28-stage">'
        '<div class="mo-grid-2x3">' + "".join(cells) + '</div>'
        '</div></div>'
        + _mo_stage_footer("28", "Clocks: 2600 / 3200 / 2800 / 2800 / 3000 ms")
    )
    return _sig_section(
        "grey 640×640 stage with five hand-drawn cats — bounce, flop, star eyes, × eyes, paw prints",
        "Interpretation from watching the live page-4 card: timings are eye estimates, not the author's code. Five grey hand-drawn cats — happy bounce, relaxed flop, sparkling star eyes, disappointed × eyes, paw prints appearing in two rows.",
        "<style>" + css + "</style>\n" + stage + "\n" + MO_REPLAY_SCRIPT,
        tok, grid=True)

SIGNATURES = {
    "yu1dot-motions-40": _sig_motions_40,
    "yu1dot-motions-41": _sig_motions_41,
    "yu1dot-motions-32": _sig_motions_32,
    "yu1dot-motions-42": _sig_motions_42,
    "yu1dot-motions-39": _sig_motions_39,
    "yu1dot-motions-50": _sig_motions_50,
    "yu1dot-motions-49": _sig_motions_49,
    "yu1dot-motions-51": _sig_motions_51,
    "yu1dot-motions-27": _sig_motions_27,
    "yu1dot-motions-26": _sig_motions_26,
    "yu1dot-motions-24": _sig_motions_24,
    "yu1dot-motions-25": _sig_motions_25,
    "yu1dot-motions-43": _sig_motions_43,
    "yu1dot-motions-47": _sig_motions_47,
    "yu1dot-motions-82": _sig_motions_82,
    "yu1dot-motions-48": _sig_motions_48,
    "yu1dot-motions-45": _sig_motions_45,
    "yu1dot-motions-44": _sig_motions_44,
    "yu1dot-motions-52": _sig_motions_52,
    "yu1dot-motions-62": _sig_motions_62,
    "yu1dot-motions-63": _sig_motions_63,
    "yu1dot-motions-64": _sig_motions_64,
    "yu1dot-motions-65": _sig_motions_65,
    "yu1dot-motions-67": _sig_motions_67,
    "yu1dot-motions-68": _sig_motions_68,
    "yu1dot-motions-69": _sig_motions_69,
    "yu1dot-motions-76": _sig_motions_76,
    "yu1dot-motions-60": _sig_motions_60,
    "yu1dot-motions-59": _sig_motions_59,
    "yu1dot-motions-58": _sig_motions_58,
    "yu1dot-motions-57": _sig_motions_57,
    "yu1dot-motions-55": _sig_motions_55,
    "yu1dot-motions-53": _sig_motions_53,
    "yu1dot-motions-56": _sig_motions_56,
    "yu1dot-motions-28": _sig_motions_28,
}
