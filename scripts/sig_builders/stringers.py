"""Stringers (8 iOS-inspired tactile style) signature builders."""

from ._common import _sig_section


def _sig_candy_wheel(tok):
    # Candy plastic pocket player: one near-black window (half picture,
    # half readout), a 200pt click-wheel ring that does all the
    # navigating, five shell colours. Ring rotation ticks rows; the
    # centre key plays/pauses. Shell tints are quoted from the card
    # (lime has no tint given: its ring stays on-body white).
    c = tok["colors"]
    shell = c.get("body-cyan", "#08A8E0")
    tints = {
        c.get("body-cyan", "#08A8E0"): "#A8DDF5",
        c.get("body-magenta", "#C01868"): "#F4B4D0",
        c.get("body-grape", "#6E2276"): "#A0D068",
        c.get("body-gunmetal", "#6E6A6C"): "#C01868",
        c.get("body-lime", "#A0D068"): "#FFFFFF",
    }
    swatches = "".join(
        f'<button type="button" class="cw-sw" data-shell="{s}" data-tint="{t}" style="background:{s}" aria-label="Shell {s}"></button>'
        for s, t in tints.items())
    tracks = ["Track 01 — Midnight Run", "Track 02 — Grape Soda",
              "Track 03 — Lime Light", "Track 04 — Gunmetal Grey",
              "Track 05 — Candy Pink"]
    rows = "".join(
        f'<div class="cw-row" data-i="{i}">{t}</div>' for i, t in enumerate(tracks))
    inner = (
        "<style>\n"
        "  .cw-device { width: min(340px, 100%); margin: 0 auto; border-radius: 44px; padding: 20px 20px 24px; transition: background .3s; }\n"
        "  .cw-window { background: #16161A; border-radius: 14px; overflow: hidden; height: 200px; display: flex; flex-direction: column; }\n"
        "  .cw-pic { flex: 1; position: relative; overflow: hidden; }\n"
        "  .cw-pic svg { display: block; width: 100%; height: 100%; }\n"
        "  .cw-readout { padding: 10px 12px; color: #F4F4F4; border-top: 1px solid #2E2E34; }\n"
        "  .cw-readout .cw-title { font-family: 'Pixel Mono', monospace; font-size: 20px; }\n"
        "  .cw-readout .cw-meta { color: #A9A9A9; font-size: 11px; margin-top: 2px; }\n"
        "  .cw-rows { display: none; }\n"
        "  .cw-wheel { position: relative; width: 200px; height: 200px; margin: 20px auto 0; border-radius: 50%; touch-action: none; cursor: grab; }\n"
        "  .cw-wheel:active { cursor: grabbing; }\n"
        "  .cw-key { position: absolute; left: 50%; top: 50%; width: 84px; height: 84px; margin: -42px 0 0 -42px; border-radius: 50%; background: #F2F1EE; border: none; font-size: 22px; color: #1F2224; cursor: pointer; box-shadow: 0 2px 0 rgba(0,0,0,.25); }\n"
        "  .cw-cap { position: absolute; left: 50%; top: 8px; transform: translateX(-50%); font-size: 10px; letter-spacing: .12em; color: #FFFFFF; }\n"
        "  .cw-side { position: absolute; top: 50%; transform: translateY(-50%); background: none; border: none; color: #FFFFFF; font-size: 20px; cursor: pointer; padding: 8px; }\n"
        "  .cw-side.l { left: 6px; } .cw-side.r { right: 6px; }\n"
        "  .cw-below { position: absolute; left: 50%; bottom: 8px; transform: translateX(-50%); background: none; border: none; color: #FFFFFF; font-size: 16px; cursor: pointer; padding: 4px 8px; }\n"
        "  .cw-swatches { display: flex; gap: 10px; justify-content: center; margin-top: 18px; }\n"
        "  .cw-sw { width: 28px; height: 28px; border-radius: 50%; border: 2px solid #FFFFFF; cursor: pointer; padding: 0; }\n"
        "  .cw-sw.on { outline: 2px solid #F5D442; outline-offset: 2px; }\n"
        "</style>\n"
        f'<div class="cw-device" id="cw-device" style="background:{shell}">'
        '  <div class="cw-window">'
        '    <div class="cw-pic"><svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true">'
        '      <rect x="0" y="0" width="300" height="100" fill="#16161A"/>'
        '      <circle cx="230" cy="26" r="16" fill="#F5D442"/>'
        '      <polygon points="0,100 70,40 140,100" fill="#C01868"/>'
        '      <polygon points="90,100 170,28 250,100" fill="#6E2276"/>'
        '      <rect x="0" y="88" width="300" height="12" fill="#08A8E0"/>'
        '    </svg></div>'
        '    <div class="cw-readout"><div class="cw-title" id="cw-title">Track 01 — Midnight Run</div>'
        '    <div class="cw-meta"><span id="cw-state">Paused</span> · 0:00 / 3:24 · <span id="cw-row">Row 1 of 5</span></div></div>'
        '  </div>'
        f'  <div class="cw-rows">{rows}</div>'
        '  <div class="cw-wheel" id="cw-wheel" style="background:#A8DDF5">'
        '    <span class="cw-cap">MENU</span>'
        '    <button type="button" class="cw-side l" data-step="-1" aria-label="Previous">◀</button>'
        '    <button type="button" class="cw-side r" data-step="1" aria-label="Next">▶</button>'
        '    <button type="button" class="cw-key" id="cw-key" aria-label="Play or pause">▶II</button>'
        '    <button type="button" class="cw-below" data-step="1" aria-label="Next">▶II</button>'
        '  </div>'
        f'  <div class="cw-swatches">{swatches}</div>'
        '</div>'
        """<script>
(function () {
  var device = document.getElementById('cw-device');
  var wheel = document.getElementById('cw-wheel');
  var key = document.getElementById('cw-key');
  var title = document.getElementById('cw-title');
  var state = document.getElementById('cw-state');
  var rowLabel = document.getElementById('cw-row');
  var rows = Array.prototype.slice.call(document.querySelectorAll('.cw-row'));
  var i = 0, playing = false, acc = 0, lastAng = null;
  function show() {
    title.textContent = rows[i].textContent;
    rowLabel.textContent = 'Row ' + (i + 1) + ' of ' + rows.length;
    state.textContent = playing ? 'Playing' : 'Paused';
    key.textContent = playing ? '❚❚' : '▶II';
  }
  function step(d) { i = (i + d + rows.length) % rows.length; show(); }
  key.addEventListener('click', function () { playing = !playing; show(); });
  wheel.querySelectorAll('[data-step]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.stopPropagation(); step(parseInt(b.dataset.step, 10)); });
  });
  function angle(e) {
    var r = wheel.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
  }
  wheel.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button')) return;
    lastAng = angle(e); wheel.setPointerCapture(e.pointerId);
  });
  wheel.addEventListener('pointermove', function (e) {
    if (lastAng === null) return;
    var a = angle(e), d = a - lastAng;
    if (d > 180) d -= 360; if (d < -180) d += 360;
    acc += d; lastAng = a;
    while (acc >= 30) { acc -= 30; step(1); }
    while (acc <= -30) { acc += 30; step(-1); }
  });
  function endDrag() { lastAng = null; acc = 0; }
  wheel.addEventListener('pointerup', endDrag);
  wheel.addEventListener('pointercancel', endDrag);
  document.querySelectorAll('.cw-sw').forEach(function (b) {
    b.addEventListener('click', function () {
      device.style.background = b.dataset.shell;
      wheel.style.background = b.dataset.tint;
      document.querySelectorAll('.cw-sw').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
    });
  });
  document.querySelector('.cw-sw').classList.add('on');
  show();
})();
</script>
"""
    )
    return _sig_section(
        "Candy Wheel click-wheel",
        "One 200pt click-wheel ring does all the navigating: drag around the ring (or use the side keys) to tick through tracks, press the centre key to play or pause. The five swatches switch the shell colour.",
        inner, tok, grid=True)


def _sig_spearmint_arc(tok):
    # Segmented cents arc: an 80-degree sweep of nine grey segments,
    # tick labels -20 to +20, a white triangle above, a 3pt needle that
    # drops radially. Drag the needle; the segment under it turns mint.
    # Faint 30pt engineering grid behind the gauge.
    import math
    cx, cy, r_out, r_in = 160, 185, 132, 121
    segs = []
    for i in range(9):
        a0 = -40 + i * (80 / 9) + 0.7
        a1 = -40 + (i + 1) * (80 / 9) - 0.7
        def pt(a, r):
            rad = math.radians(a)
            return (cx + r * math.sin(rad), cy - r * math.cos(rad))
        x0, y0 = pt(a0, r_out)
        x1, y1 = pt(a1, r_out)
        segs.append(
            f'<path class="sp-seg" data-i="{i}" d="M {x0:.1f} {y0:.1f} A {r_out} {r_out} 0 0 1 {x1:.1f} {y1:.1f}" '
            f'stroke="#363C3A" stroke-width="11" fill="none" stroke-linecap="butt"/>')
    ticks = ""
    for v in (-20, -15, -10, -5, 0, 5, 10, 15, 20):
        a = math.radians(v * 2)  # -20..+20 cents maps to -40..+40 degrees
        tx = cx + 152 * math.sin(a)
        ty = cy - 152 * math.cos(a) + 4
        ticks += (f'<text x="{tx:.1f}" y="{ty:.1f}" fill="#5E6663" font-size="11" '
                  f'text-anchor="middle">{v}</text>')
    inner = (
        "<style>\n"
        "  .sp-wrap { width: min(360px, 100%); margin: 0 auto; text-align: center; }\n"
        "  .sp-grid { background-image: linear-gradient(rgba(95,212,155,.07) 1px, transparent 1px), linear-gradient(90deg, rgba(95,212,155,.07) 1px, transparent 1px); background-size: 30px 30px; border-radius: 22px; padding: 12px 0 0; }\n"
        "  .sp-gauge { width: 100%; height: auto; display: block; touch-action: none; cursor: grab; }\n"
        "  .sp-gauge:active { cursor: grabbing; }\n"
        "  .sp-seg.on { stroke: #5FD49B !important; }\n"
        "  .sp-figure { font-size: 46px; font-weight: 700; color: #FFFFFF; line-height: 1.1; }\n"
        "  .sp-note { color: #98A19D; font-size: 14px; margin-bottom: 12px; }\n"
        "  .sp-note b { color: #5FD49B; }\n"
        "  .sp-cta { display: inline-block; margin-top: 14px; padding: 0 28px; height: 58px; line-height: 58px; border-radius: 9999px; border: none; cursor: pointer; color: #0B1F15; font-size: 18px; font-weight: 600; background: linear-gradient(90deg, #3BA877, #62D69D); }\n"
        "</style>\n"
        '<div class="sp-wrap"><div class="sp-grid">'
        '<svg class="sp-gauge" id="sp-gauge" viewBox="0 0 320 210" role="slider" aria-label="Tuner cents" aria-valuemin="-20" aria-valuemax="20" aria-valuenow="0" tabindex="0">'
        + "".join(segs) + ticks +
        '<polygon points="160,2 152,16 168,16" fill="#FFFFFF"/>'
        '<line id="sp-needle" x1="160" y1="185" x2="160" y2="62" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>'
        '<circle cx="160" cy="185" r="7" fill="#FFFFFF"/>'
        "</svg>"
        '<div class="sp-figure" id="sp-figure">0¢</div>'
        '<div class="sp-note" id="sp-note">In tune</div>'
        '<button type="button" class="sp-cta" id="sp-tune">Tune</button>'
        "</div></div>"
        """<script>
(function () {
  var gauge = document.getElementById('sp-gauge');
  var needle = document.getElementById('sp-needle');
  var figure = document.getElementById('sp-figure');
  var note = document.getElementById('sp-note');
  var segs = Array.prototype.slice.call(document.querySelectorAll('.sp-seg'));
  var cents = 0, dragging = false;
  function render(animate) {
    var deg = cents * 2; // -20..+20 cents -> -40..+40 degrees
    needle.setAttribute('transform', 'rotate(' + deg + ' 160 185)');
    needle.style.transition = animate ? '' : 'none';
    var idx = Math.max(0, Math.min(8, Math.floor((cents + 20) / 40 * 9)));
    segs.forEach(function (s, i) { s.classList.toggle('on', i === idx); });
    figure.textContent = (cents > 0 ? '+' : '') + cents + '¢';
    var abs = Math.abs(cents);
    note.innerHTML = abs <= 5 ? '<b>In tune</b>' : (cents > 0 ? 'Sharp — pull the needle down' : 'Flat — push the needle up');
    gauge.setAttribute('aria-valuenow', String(cents));
  }
  function fromEvent(e) {
    var r = gauge.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width * 320 - 160;
    var y = (e.clientY - r.top) / r.height * 210 - 185;
    var deg = Math.atan2(x, -y) * 180 / Math.PI;
    deg = Math.max(-40, Math.min(40, deg));
    cents = Math.round(deg / 2);
    render(false);
  }
  gauge.addEventListener('pointerdown', function (e) { dragging = true; gauge.setPointerCapture(e.pointerId); fromEvent(e); });
  gauge.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
  gauge.addEventListener('pointerup', function () { dragging = false; });
  gauge.addEventListener('pointercancel', function () { dragging = false; });
  gauge.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { cents = Math.max(-20, cents - 1); render(true); }
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { cents = Math.min(20, cents + 1); render(true); }
  });
  document.getElementById('sp-tune').addEventListener('click', function () {
    var start = cents, t0 = null;
    function step(t) {
      if (t0 === null) t0 = t;
      var k = Math.min(1, (t - t0) / 500);
      cents = Math.round(start * (1 - k));
      render(false);
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
  render(false);
})();
</script>
"""
    )
    return _sig_section(
        "Spearmint cents gauge",
        "An 80-degree arc of nine grey segments, −20 to +20 cents. Drag the needle — the segment under it turns mint. The Tune button settles it back to zero.",
        inner, tok, grid=True)


def _sig_stompbox_gig(tok):
    # Effect pedals: coloured boxes with three black knobs that TURN
    # (drag vertically, pointer sweeps -135 to +135 degrees), an LED,
    # and a steel footswitch. Tilted stickers with hard shadows. An
    # amp strip with three big knobs and 11 tick marks.
    def pedal(color, name, on, pid):
        knobs = "".join(
            f'<div class="sb-knob" data-v="0" tabindex="0" role="slider" aria-label="{name} knob {i + 1}" aria-valuemin="-135" aria-valuemax="135" aria-valuenow="0">'
            '<span class="sb-pointer"></span></div>' for i in range(3))
        return (
            f'<div class="sb-pedal" data-pedal="{pid}" style="background:{color}">'
            f'<div class="sb-name">{name}</div>'
            f'<div class="sb-knobs">{knobs}</div>'
            f'<div class="sb-row"><span class="sb-led{" on" if on else ""}"></span>'
            f'<button type="button" class="sb-foot" aria-label="Toggle {name}"></button></div>'
            "</div>")
    inner = (
        "<style>\n"
        "  .sb-wrap { width: min(440px, 100%); margin: 0 auto; }\n"
        "  .sb-pedals { display: flex; gap: 12px; flex-wrap: wrap; justify-content: center; }\n"
        "  .sb-pedal { width: 190px; border-radius: 10px; padding: 14px 12px; color: #111111; box-shadow: 5px 5px 0 rgba(17,17,17,.9); }\n"
        "  .sb-name { font-family: 'SF Pro Compressed', 'Arial Narrow', sans-serif; font-size: 22px; font-weight: 900; letter-spacing: .02em; text-transform: uppercase; }\n"
        "  .sb-knobs { display: flex; gap: 12px; justify-content: center; margin: 14px 0 12px; }\n"
        "  .sb-knob { position: relative; width: 40px; height: 40px; border-radius: 50%; background: #111111; cursor: ns-resize; touch-action: none; }\n"
        "  .sb-pointer { position: absolute; left: 50%; top: 2px; width: 3px; height: 16px; margin-left: -1.5px; background: #FFFFFF; border-radius: 2px; transform-origin: 50% 18px; }\n"
        "  .sb-row { display: flex; align-items: center; justify-content: space-between; }\n"
        "  .sb-led { width: 12px; height: 12px; border-radius: 50%; background: #D9D9D9; border: 2px solid #111111; }\n"
        "  .sb-led.on { background: #FFD21F; box-shadow: 0 0 10px #FFD21F; }\n"
        "  .sb-foot { width: 64px; height: 26px; border-radius: 5px; background: #D9D9D9; border: 2px solid #111111; cursor: pointer; box-shadow: 0 3px 0 #111111; }\n"
        "  .sb-foot:active { transform: translateY(2px); box-shadow: 0 1px 0 #111111; }\n"
        "  .sb-amp { margin-top: 16px; border-radius: 10px; background: #FFFFFF; border: 3px solid #111111; padding: 12px; }\n"
        "  .sb-amp .sb-name { font-size: 15px; }\n"
        "  .sb-ticks { display: flex; gap: 3px; margin: 8px 0 10px; }\n"
        "  .sb-tick { flex: 1; height: 8px; background: #D9D9D9; }\n"
        "  .sb-tick.on { background: #FFD21F; }\n"
        "  .sb-stickers { display: flex; gap: 16px; justify-content: center; margin-top: 18px; }\n"
        "  .sb-sticker { font-family: 'SF Pro Condensed', 'Arial Narrow', sans-serif; font-style: italic; font-size: 17px; font-weight: 900; text-transform: uppercase; background: #FF8FC7; color: #111111; padding: 4px 12px; box-shadow: 4px 4px 0 #111111; }\n"
        "  .sb-sticker.t1 { transform: rotate(-6deg); } .sb-sticker.t2 { transform: rotate(7deg); background: #FFD21F; }\n"
        "</style>\n"
        '<div class="sb-wrap"><div class="sb-pedals">'
        + pedal("#FF5A36", "Fuzz", True, "fuzz")
        + pedal("#FFD21F", "Drive", False, "drive")
        + "</div>"
        '<div class="sb-amp"><div class="sb-name">AMP</div><div class="sb-ticks" id="sb-ticks">'
        + "".join('<span class="sb-tick"></span>' for _ in range(11))
        + "</div>"
        '<div class="sb-knobs" style="justify-content:flex-start">'
        + "".join(
            '<div class="sb-knob" data-v="0" data-amp="1" tabindex="0" role="slider" aria-label="Amp knob" aria-valuemin="-135" aria-valuemax="135" aria-valuenow="0"><span class="sb-pointer"></span></div>'
            for _ in range(3))
        + "</div></div>"
        '<div class="sb-stickers"><span class="sb-sticker t1">Live</span><span class="sb-sticker t2">Tour 2026</span></div>'
        "</div>"
        """<script>
(function () {
  function setKnob(knob, deg) {
    deg = Math.max(-135, Math.min(135, deg));
    knob.dataset.v = String(Math.round(deg));
    knob.querySelector('.sb-pointer').style.transform = 'rotate(' + deg + 'deg)';
    knob.setAttribute('aria-valuenow', String(Math.round(deg)));
    return deg;
  }
  document.querySelectorAll('.sb-knob').forEach(function (knob) {
    var startY = 0, startV = 0, dragging = false;
    knob.addEventListener('pointerdown', function (e) {
      startY = e.clientY; startV = parseFloat(knob.dataset.v || '0');
      dragging = true; knob.setPointerCapture(e.pointerId);
    });
    knob.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      var deg = setKnob(knob, startV + (startY - e.clientY) * 1.5);
      if (knob.dataset.amp) {
        var lit = Math.round((deg + 135) / 270 * 11);
        document.querySelectorAll('#sb-ticks .sb-tick').forEach(function (t, i) {
          t.classList.toggle('on', i < lit);
        });
      }
    });
    knob.addEventListener('pointerup', function () { dragging = false; });
    knob.addEventListener('pointercancel', function () { dragging = false; });
    knob.addEventListener('keydown', function (e) {
      var v = parseFloat(knob.dataset.v || '0');
      if (e.key === 'ArrowUp' || e.key === 'ArrowRight') setKnob(knob, v + 15);
      if (e.key === 'ArrowDown' || e.key === 'ArrowLeft') setKnob(knob, v - 15);
    });
    setKnob(knob, 0);
  });
  document.querySelectorAll('.sb-foot').forEach(function (foot) {
    foot.addEventListener('click', function () {
      var led = foot.parentElement.querySelector('.sb-led');
      led.classList.toggle('on');
    });
  });
})();
</script>
"""
    )
    return _sig_section(
        "Stompbox pedals",
        "Effect pedals with knobs that turn: drag a black knob up or down and its white pointer sweeps −135° to +135°. Press the steel footswitch and the LED lights. The amp ticks light yellow up to the value.",
        inner, tok, grid=True)


def _sig_butter_hatch(tok):
    # Hand-kept journal: butter paper, Georgia Bold title, round-capped
    # pen lines, squiggle tab underline, crooked stickers, a black cat
    # silhouette, and a 3:4 picture plate whose ground switches across
    # the six muted plate grounds. Plus the half-circle gauge sticker.
    plates = [("Sage", "#97A59A"), ("Clay", "#D3A48C"), ("Dusk", "#9DAAB4"),
              ("Plum", "#B7A0AB"), ("Straw", "#E9D08A"), ("Olive", "#AEAA82")]
    swatches = "".join(
        f'<button type="button" class="bh-sw{" on" if i == 0 else ""}" data-ground="{g}" style="background:{g}" aria-label="{n} plate ground"></button>'
        for i, (n, g) in enumerate(plates))
    inner = (
        "<style>\n"
        "  .bh-wrap { width: min(420px, 100%); margin: 0 auto; }\n"
        "  .bh-sheet { background: #F7F5EC; border: 1px solid #D9D2BD; border-radius: 4px; padding: 20px 20px 16px; color: #222322; text-align: left; position: relative; }\n"
        "  .bh-sheet h3 { font-family: Georgia, serif; font-size: 31px; font-weight: 700; margin: 0 0 4px; }\n"
        "  .bh-aside { font-family: Georgia, serif; font-style: italic; font-size: 14px; color: #696457; }\n"
        "  .bh-pen { height: 2px; background: #38332C; border-radius: 2px; margin: 14px 0; }\n"
        "  .bh-pen.short { width: 72%; transform: rotate(-.6deg); }\n"
        "  .bh-pen.mid { width: 88%; transform: rotate(.4deg); }\n"
        "  .bh-squiggle { display: block; margin: 2px 0 10px; }\n"
        "  .bh-note { font-family: 'Bradley Hand', cursive; font-size: 18px; color: #38332C; transform: rotate(-1deg); }\n"
        "  .bh-sticker { position: absolute; background: #FDFCF7; border-radius: 14px; padding: 8px 12px; font-size: 12px; font-weight: 600; color: #38332C; box-shadow: 0 4px 14px rgba(56,51,44,.18); }\n"
        "  .bh-sticker.s1 { top: -12px; right: 14px; transform: rotate(5deg); }\n"
        "  .bh-sticker.s2 { bottom: -10px; left: 18px; transform: rotate(-4deg); }\n"
        "  .bh-cat { position: absolute; right: 16px; bottom: 8px; width: 54px; height: 54px; }\n"
        "  .bh-plate { margin-top: 22px; display: flex; gap: 16px; align-items: flex-start; flex-wrap: wrap; justify-content: center; }\n"
        "  .bh-pic { width: 150px; height: 200px; border-radius: 4px; position: relative; overflow: hidden; transition: background .3s; }\n"
        "  .bh-pic svg { position: absolute; inset: 0; width: 100%; height: 100%; }\n"
        "  .bh-butter { position: absolute; width: 46px; height: 30px; background: #F8E098; border-radius: 50%; opacity: .85; left: 66px; top: 30px; }\n"
        "  .bh-swatches { display: flex; gap: 8px; margin-top: 10px; justify-content: center; }\n"
        "  .bh-sw { width: 26px; height: 26px; border-radius: 50%; border: 2px solid #FFFFFF; cursor: pointer; padding: 0; box-shadow: 0 1px 4px rgba(0,0,0,.2); }\n"
        "  .bh-sw.on { outline: 2px solid #218871; outline-offset: 2px; }\n"
        "  .bh-gauge { width: 124px; height: 62px; margin: 4px auto 0; position: relative; }\n"
        "  .bh-gauge .bh-num { position: absolute; left: 0; right: 0; bottom: 0; text-align: center; font-family: Georgia, serif; font-size: 26px; font-weight: 700; color: #222322; }\n"
        "</style>\n"
        '<div class="bh-wrap">'
        '  <div class="bh-sheet">'
        '    <span class="bh-sticker s1">Tues · rain</span>'
        "    <h3>Field Notes</h3>"
        '    <div class="bh-aside">kept by hand, in butter and ink</div>'
        '    <svg class="bh-squiggle" width="120" height="8" viewBox="0 0 120 8" aria-hidden="true"><path d="M2 4 Q 12 0 22 4 T 42 4 T 62 4 T 82 4 T 102 4 T 118 4" fill="none" stroke="#38332C" stroke-width="2" stroke-linecap="round"/></svg>'
        '    <div class="bh-pen short"></div>'
        '    <div class="bh-pen mid"></div>'
        '    <div class="bh-note">the cat slept through the whole storm —</div>'
        '    <svg class="bh-cat" viewBox="0 0 54 54" aria-label="Black cat silhouette"><path d="M14 50 L14 30 Q14 20 24 20 L26 20 L26 12 L30 16 L34 12 L36 20 Q46 20 46 30 L46 50 Z" fill="#222322"/><path d="M46 44 Q52 40 50 32" fill="none" stroke="#222322" stroke-width="3" stroke-linecap="round"/></svg>'
        '    <span class="bh-sticker s2">p. 12</span>'
        "  </div>"
        '  <div class="bh-plate">'
        '    <div class="bh-pic" id="bh-pic" style="background:#97A59A">'
        '      <span class="bh-butter"></span>'
        '      <svg viewBox="0 0 150 200" aria-hidden="true">'
        '        <g fill="none" stroke="#222322" stroke-width="2" stroke-linecap="round">'
        '          <path d="M75 170 L75 110"/><path d="M75 130 Q55 120 48 100"/><path d="M75 130 Q95 120 102 100"/>'
        '          <circle cx="75" cy="92" r="16"/><circle cx="75" cy="92" r="6" fill="#F8E098" stroke="none"/>'
        '          <path d="M40 185 Q75 175 110 185"/>'
        "        </g>"
        "      </svg>"
        "    </div>"
        '    <div><div class="bh-gauge"><svg width="124" height="62" viewBox="0 0 124 62" aria-hidden="true">'
        '      <path d="M6 56 A 56 56 0 0 1 118 56" fill="none" stroke="#D9D2BD" stroke-width="7" stroke-linecap="round"/>'
        '      <path d="M6 56 A 56 56 0 0 1 96 12" fill="none" stroke="#218871" stroke-width="7" stroke-linecap="round"/>'
        '    </svg><div class="bh-num">72</div></div>'
        '    <div style="text-align:center;font-size:12px;color:#696457">half-circle gauge sticker</div>'
        f'    <div class="bh-swatches">{swatches}</div>'
        '    <div style="text-align:center;font-size:12px;color:#696457;margin-top:6px">plate ground: <span id="bh-ground-name">Sage</span></div></div>'
        "  </div>"
        "</div>"
        """<script>
(function () {
  var pic = document.getElementById('bh-pic');
  var name = document.getElementById('bh-ground-name');
  document.querySelectorAll('.bh-sw').forEach(function (b) {
    b.addEventListener('click', function () {
      pic.style.background = b.dataset.ground;
      name.textContent = b.getAttribute('aria-label').replace(' plate ground', '');
      document.querySelectorAll('.bh-sw').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
    });
  });
})();
</script>
"""
    )
    return _sig_section(
        "Butter journal",
        "A hand-kept journal on butter-cream paper: pen lines, a squiggle underline, crooked stickers, a black cat. The six swatches switch the picture plate's ground — sage, clay, dusk, plum, straw, olive.",
        inner, tok, grid=True)


def _sig_ember_ribbon(tok):
    # Molten sine ribbons: 5 bands in the fixed spectrum violet ->
    # magenta -> coral -> orange -> gold, drawn twice (blurred 28pt
    # for heat + crisp on top with a 1pt white crest), phase drifting.
    # A thin 3-band strand is the scrubber, with a 14pt cream knob
    # and an orange glow. Gold means state: tap a band to select it.
    bands = ["#7A3BFF", "#E0348F", "#FF4D5E", "#FF7A1A", "#FFC56B"]
    band_btns = "".join(
        f'<button type="button" class="er-band" data-band="{i}" style="background:{b}" aria-label="Select {b} band"></button>'
        for i, b in enumerate(bands))
    inner = (
        "<style>\n"
        "  .er-wrap { width: min(440px, 100%); margin: 0 auto; }\n"
        "  .er-field { position: relative; border-radius: 30px; background: #0C0807; overflow: hidden; }\n"
        "  .er-field canvas { display: block; width: 100%; height: 260px; }\n"
        "  .er-bands { position: absolute; left: 12px; bottom: 10px; display: flex; gap: 6px; }\n"
        "  .er-band { width: 22px; height: 22px; border-radius: 50%; border: 2px solid rgba(255,243,234,.7); cursor: pointer; padding: 0; }\n"
        "  .er-band.on { outline: 2px solid #FFC56B; outline-offset: 2px; }\n"
        "  .er-strand { margin-top: 16px; padding: 0 6px; }\n"
        "  .er-track { position: relative; height: 26px; cursor: pointer; touch-action: none; }\n"
        "  .er-line { position: absolute; left: 0; right: 0; height: 3px; border-radius: 2px; }\n"
        "  .er-knob { position: absolute; top: 50%; width: 14px; height: 14px; margin: -7px 0 0 -7px; border-radius: 50%; background: #FFF3EA; box-shadow: 0 0 12px #FF7A1A; }\n"
        "  .er-row { display: flex; align-items: center; gap: 12px; margin-top: 14px; justify-content: center; }\n"
        "  .er-play { width: 76px; height: 76px; border-radius: 50%; border: none; background: #FF7A1A; color: #FFF3EA; font-size: 26px; cursor: pointer; box-shadow: 0 0 24px rgba(255,122,26,.55); }\n"
        "  .er-live { background: #FFC56B; color: #0C0807; font-weight: 700; font-size: 13px; padding: 6px 14px; border-radius: 9999px; }\n"
        "  .er-live.off { background: #2A1C18; color: #B39A8E; }\n"
        "</style>\n"
        '<div class="er-wrap">'
        '  <div class="er-field"><canvas id="er-canvas" width="880" height="520"></canvas>'
        f'    <div class="er-bands">{band_btns}</div></div>'
        '  <div class="er-strand"><div class="er-track" id="er-track">'
        '    <div class="er-line" style="top:4px;background:#7A3BFF"></div>'
        '    <div class="er-line" style="top:11px;background:#E0348F"></div>'
        '    <div class="er-line" style="top:18px;background:#FFC56B"></div>'
        '    <div class="er-knob" id="er-knob" style="left:30%"></div>'
        "  </div></div>"
        '  <div class="er-row"><button type="button" class="er-play" id="er-play" aria-label="Play or pause">❚❚</button>'
        '  <span class="er-live" id="er-live">LIVE</span></div>'
        "</div>"
        """<script>
(function () {
  var canvas = document.getElementById('er-canvas');
  var ctx = canvas.getContext('2d');
  var W = canvas.width, H = canvas.height;
  var colors = ['#7A3BFF', '#E0348F', '#FF4D5E', '#FF7A1A', '#FFC56B'];
  var phase = 0, playing = true, selected = 4, scrub = 0.3;
  var reduce = window.__dvMotionMuted ? window.__dvMotionMuted()
    : window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function band(i, t, blurred) {
    var y0 = H * (0.22 + i * 0.14);
    var amp = 34 + i * 6;
    ctx.beginPath();
    for (var x = 0; x <= W; x += 8) {
      var y = y0 + Math.sin(x / 170 + t + i * 0.9) * amp + Math.sin(x / 64 - t * 1.3 + i) * 10;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = colors[i];
    ctx.lineWidth = blurred ? 26 : 7;
    ctx.lineCap = 'round';
    ctx.stroke();
    if (!blurred) {
      ctx.beginPath();
      for (var x2 = 0; x2 <= W; x2 += 8) {
        var y2 = y0 - 5 + Math.sin(x2 / 170 + t + i * 0.9) * amp + Math.sin(x2 / 64 - t * 1.3 + i) * 10;
        if (x2 === 0) ctx.moveTo(x2, y2); else ctx.lineTo(x2, y2);
      }
      ctx.strokeStyle = 'rgba(255,255,255,.85)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    var t = phase + scrub * 6;
    ctx.filter = 'blur(28px)';
    for (var i = 0; i < 5; i++) band(i, t, true);
    ctx.filter = 'none';
    for (var j = 0; j < 5; j++) band(j, t, false);
    if (selected >= 0) {
      ctx.save();
      ctx.globalAlpha = 0.9;
      band(selected, t, false);
      ctx.restore();
    }
  }
  function tick() {
    if (playing && !reduce) phase += 0.012;
    draw();
    requestAnimationFrame(tick);
  }
  document.querySelectorAll('.er-band').forEach(function (b) {
    b.addEventListener('click', function () {
      selected = parseInt(b.dataset.band, 10);
      document.querySelectorAll('.er-band').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
    });
  });
  document.querySelector('.er-band[data-band="4"]').classList.add('on');
  var track = document.getElementById('er-track');
  var knob = document.getElementById('er-knob');
  function setScrub(clientX) {
    var r = track.getBoundingClientRect();
    scrub = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    knob.style.left = (scrub * 100) + '%';
    if (!playing) draw();
  }
  var scrubbing = false;
  track.addEventListener('pointerdown', function (e) { scrubbing = true; track.setPointerCapture(e.pointerId); setScrub(e.clientX); });
  track.addEventListener('pointermove', function (e) { if (scrubbing) setScrub(e.clientX); });
  track.addEventListener('pointerup', function () { scrubbing = false; });
  track.addEventListener('pointercancel', function () { scrubbing = false; });
  var play = document.getElementById('er-play');
  var live = document.getElementById('er-live');
  play.addEventListener('click', function () {
    playing = !playing;
    play.textContent = playing ? '❚❚' : '▶';
    live.textContent = playing ? 'LIVE' : 'PAUSED';
    live.classList.toggle('off', !playing);
    if (!playing) draw();
  });
  tick();
})();
</script>
"""
    )
    return _sig_section(
        "Molten ribbon",
        "Six to seven sine bands in the fixed spectrum violet → magenta → coral → orange → gold, blurred for heat with a crisp 1pt white crest on top. Tap a band to select it — selection is gold. Drag the strand knob to scrub the phase.",
        inner, tok, grid=True)


def _sig_mint_clover(tok):
    # Glowing mint progress ring: 290pt, 30pt stroke, charcoal track,
    # angular mint gradient trimmed to progress, round caps, centre
    # 64pt white circle with "+" and "Check in". Drag around the ring
    # to fill it. Three-leaf sprout emblem from rounded capsules, and
    # a 7-day strip (tap a day to log it; today is ringed mint).
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    dots = "".join(
        f'<button type="button" class="mc-day{" today" if i == 4 else ""}" data-day="{i}" aria-label="Log {d}">'
        f'<span class="mc-sprout"></span><span class="mc-dow">{d}</span></button>'
        for i, d in enumerate(days))
    inner = (
        "<style>\n"
        "  .mc-wrap { width: min(340px, 100%); margin: 0 auto; text-align: center; }\n"
        "  .mc-ring { position: relative; width: 260px; height: 260px; margin: 0 auto; touch-action: none; }\n"
        "  .mc-ring svg { display: block; width: 100%; height: 100%; transform: rotate(-90deg); }\n"
        "  .mc-centre { position: absolute; left: 50%; top: 50%; width: 64px; height: 64px; margin: -32px 0 0 -32px; border-radius: 50%; background: #FFFFFF; color: #000000; border: none; font-size: 30px; line-height: 1; cursor: pointer; }\n"
        "  .mc-centre small { display: block; font-size: 9px; font-weight: 600; }\n"
        "  .mc-pct { position: absolute; left: 0; right: 0; top: 196px; font-family: 'New York', Georgia, serif; font-size: 22px; font-weight: 600; color: #F4F1EA; pointer-events: none; }\n"
        "  .mc-sprout-emblem { display: flex; gap: 4px; justify-content: center; margin: 18px 0 4px; }\n"
        "  .mc-leaf { width: 16px; height: 34px; border-radius: 9999px; background: linear-gradient(180deg, #8EEDB4, #4CE09D 55%, #2EB878); }\n"
        "  .mc-leaf.l { transform: rotate(-28deg); transform-origin: 50% 100%; }\n"
        "  .mc-leaf.r { transform: rotate(28deg); transform-origin: 50% 100%; }\n"
        "  .mc-days { display: flex; gap: 6px; justify-content: center; margin-top: 14px; }\n"
        "  .mc-day { background: #1D2024; border: 1.5px solid transparent; border-radius: 12px; width: 40px; height: 52px; cursor: pointer; color: #8D9196; padding: 6px 0 4px; }\n"
        "  .mc-day.today { border-color: rgba(76,224,157,.7); }\n"
        "  .mc-day .mc-sprout { display: block; width: 14px; height: 14px; margin: 0 auto 4px; border-radius: 50% 50% 0 50%; background: #4CE09D; transform: rotate(45deg) scale(0); transition: transform .3s cubic-bezier(0.3, 1.45, 0.5, 1); }\n"
        "  .mc-day.logged .mc-sprout { transform: rotate(45deg) scale(1); }\n"
        "  .mc-day .mc-dow { font-size: 11px; }\n"
        "  .mc-cta { margin-top: 16px; height: 58px; padding: 0 28px; border-radius: 9999px; border: none; background: #FFFFFF; color: #000000; font-size: 18px; font-weight: 600; cursor: pointer; }\n"
        "</style>\n"
        '<div class="mc-wrap">'
        '  <div class="mc-ring" id="mc-ring" role="slider" aria-label="Weekly progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="35" tabindex="0">'
        '    <svg viewBox="0 0 260 260" aria-hidden="true"><defs>'
        '      <linearGradient id="mc-grad" x1="0" y1="0" x2="1" y2="1">'
        '        <stop offset="0" stop-color="#8EEDB4"/><stop offset=".55" stop-color="#4CE09D"/><stop offset="1" stop-color="#2EB878"/>'
        "      </linearGradient></defs>"
        '      <circle cx="130" cy="130" r="108" fill="none" stroke="#26292E" stroke-width="27"/>'
        '      <circle id="mc-arc" cx="130" cy="130" r="108" fill="none" stroke="url(#mc-grad)" stroke-width="27" stroke-linecap="round" stroke-dasharray="678.6" stroke-dashoffset="441.1"/>'
        "    </svg>"
        '    <button type="button" class="mc-centre" id="mc-check" aria-label="Check in today">+<small>Check in</small></button>'
        '    <div class="mc-pct" id="mc-pct">35%</div>'
        "  </div>"
        '  <div class="mc-sprout-emblem" aria-hidden="true"><span class="mc-leaf l"></span><span class="mc-leaf"></span><span class="mc-leaf r"></span></div>'
        '  <div style="color:#8D9196;font-size:13px">three-leaf sprout emblem</div>'
        f'  <div class="mc-days">{dots}</div>'
        '  <button type="button" class="mc-cta" id="mc-cta">Start check-in</button>'
        "</div>"
        """<script>
(function () {
  var ring = document.getElementById('mc-ring');
  var arc = document.getElementById('mc-arc');
  var pct = document.getElementById('mc-pct');
  var C = 678.6, progress = 35, dragging = false;
  function render() {
    arc.style.strokeDashoffset = String(C * (1 - progress / 100));
    pct.textContent = Math.round(progress) + '%';
    ring.setAttribute('aria-valuenow', String(Math.round(progress)));
  }
  function fromEvent(e) {
    var r = ring.getBoundingClientRect();
    var x = e.clientX - (r.left + r.width / 2);
    var y = e.clientY - (r.top + r.height / 2);
    var deg = Math.atan2(y, x) * 180 / Math.PI + 90;
    if (deg < 0) deg += 360;
    progress = deg / 360 * 100;
    render();
  }
  ring.addEventListener('pointerdown', function (e) {
    if (e.target.closest('.mc-centre')) return;
    dragging = true; ring.setPointerCapture(e.pointerId); fromEvent(e);
  });
  ring.addEventListener('pointermove', function (e) { if (dragging) fromEvent(e); });
  ring.addEventListener('pointerup', function () { dragging = false; });
  ring.addEventListener('pointercancel', function () { dragging = false; });
  ring.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { progress = Math.min(100, progress + 5); render(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { progress = Math.max(0, progress - 5); render(); }
  });
  function logToday() {
    var today = document.querySelector('.mc-day.today');
    if (today) today.classList.add('logged');
    progress = Math.min(100, progress + 100 / 7);
    render();
  }
  document.getElementById('mc-check').addEventListener('click', logToday);
  document.getElementById('mc-cta').addEventListener('click', logToday);
  document.querySelectorAll('.mc-day').forEach(function (d) {
    d.addEventListener('click', function () { d.classList.toggle('logged'); });
  });
  render();
})();
</script>
"""
    )
    return _sig_section(
        "Mint progress ring",
        "A thick mint progress ring, 30pt stroke, round caps. Drag around the ring to fill it, or press the centre + to check in. Tap a day in the strip to log it — logged days sprout.",
        inner, tok, grid=True)


def _sig_dust_slant(tok):
    # Race-day poster over a black timing board: orange poster sheet
    # with three magenta runner silhouettes at 45/70/100% opacity,
    # diagonal speed streaks, condensed black italic capitals, a
    # hard burnt-orange offset shadow, and a 96pt bone START disc.
    # Press START and the runners run.
    runner = (
        '<svg viewBox="0 0 60 80" aria-hidden="true">'
        '<g fill="none" stroke="#FF2E93" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">'
        '<circle cx="34" cy="12" r="7" fill="#FF2E93" stroke="none"/>'
        '<path d="M30 22 L24 44 L16 66"/><path d="M30 22 L38 42 L52 54"/>'
        '<path d="M28 30 L12 38"/><path d="M30 28 L46 22"/>'
        "</g></svg>")
    streaks = "".join(
        f'<span class="ds-streak" style="left:{10 + i * 22}%;top:{8 + (i % 2) * 14}%;width:{60 - i * 6}px;animation-delay:{i * 0.12}s"></span>'
        for i in range(4))
    bars = "".join(
        f'<div class="ds-bar-row"><span>Week {i + 1}</span><div class="ds-bar"><i style="width:{40 + i * 16}%"></i>'
        f'<b style="left:{40 + i * 16}%"></b></div><span>{40 + i * 16}%</span></div>'
        for i in range(3))
    inner = (
        "<style>\n"
        "  .ds-wrap { width: min(440px, 100%); margin: 0 auto; text-align: left; }\n"
        "  .ds-poster { position: relative; background: #FF4B0A; border-radius: 0 0 38px 38px; padding: 22px 22px 26px; overflow: hidden; box-shadow: 8px 8px 0 #B32A00; }\n"
        "  .ds-kicker { font-size: 11px; font-weight: 700; letter-spacing: .14em; color: #0A0A0A; text-transform: uppercase; }\n"
        "  .ds-title { font-family: 'SF Pro Compressed', 'Arial Narrow', sans-serif; font-style: italic; font-weight: 900; font-size: 54px; line-height: .95; color: #0A0A0A; text-transform: uppercase; margin: 4px 0 0; }\n"
        "  .ds-figure { font-family: 'SF Pro Compressed', 'Arial Narrow', sans-serif; font-style: italic; font-weight: 900; font-size: clamp(56px, 20vw, 96px); line-height: 1; color: #0A0A0A; }\n"
        "  .ds-runners { position: relative; height: 120px; margin-top: 6px; }\n"
        "  .ds-runner { position: absolute; bottom: 0; width: 60px; height: 80px; transform: skewX(-7deg); transition: left .8s cubic-bezier(0.16, 1, 0.3, 1); }\n"
        "  .ds-runner svg { width: 100%; height: 100%; }\n"
        "  .ds-runner.r1 { left: 8%; opacity: .45; } .ds-runner.r2 { left: 34%; opacity: .7; } .ds-runner.r3 { left: 60%; opacity: 1; }\n"
        "  .ds-poster.run .ds-runner.r1 { left: 22%; } .ds-poster.run .ds-runner.r2 { left: 48%; } .ds-poster.run .ds-runner.r3 { left: 74%; }\n"
        "  .ds-streak { position: absolute; height: 8px; background: #FF6A1F; opacity: .55; transform: skewX(-7deg); }\n"
        "  .ds-poster.run .ds-streak { animation: ds-rush .5s linear infinite; }\n"
        "  @keyframes ds-rush { from { transform: skewX(-7deg) translateX(0); } to { transform: skewX(-7deg) translateX(-46px); } }\n"
        "  .ds-bay { margin-top: 22px; background: #171614; border-radius: 22px; padding: 16px; color: #F6F1E7; }\n"
        "  .ds-bay h3 { margin: 0 0 12px; font-size: 15px; }\n"
        "  .ds-bar-row { display: flex; align-items: center; gap: 10px; font-size: 12px; color: #8D8A84; margin-bottom: 8px; }\n"
        "  .ds-bar { flex: 1; height: 12px; background: #2B2A28; position: relative; transform: skewX(-7deg); }\n"
        "  .ds-bar i { position: absolute; left: 0; top: 0; bottom: 0; background: #FF4B0A; display: block; }\n"
        "  .ds-bar b { position: absolute; top: -2px; bottom: -2px; width: 4px; background: #FF2E93; }\n"
        "  .ds-start-row { display: flex; align-items: center; gap: 16px; margin-top: 18px; justify-content: center; }\n"
        "  .ds-start { width: 96px; height: 96px; border-radius: 50%; border: none; background: #F6F1E7; color: #0A0A0A; font-family: 'SF Pro Compressed', 'Arial Narrow', sans-serif; font-style: italic; font-weight: 900; font-size: 20px; cursor: pointer; box-shadow: 0 0 0 9px rgba(246,241,231,.25); }\n"
        "  .ds-start:active { transform: scale(.94); }\n"
        "  .ds-status { color: #8D8A84; font-size: 13px; }\n"
        "</style>\n"
        '<div class="ds-wrap">'
        '  <div class="ds-poster" id="ds-poster">'
        '    <div class="ds-kicker">Race day · Heat 03</div>'
        '    <div class="ds-title">Race<br>Day</div>'
        '    <div class="ds-figure">09:58</div>'
        + streaks +
        '    <div class="ds-runners">'
        f'      <div class="ds-runner r1">{runner}</div>'
        f'      <div class="ds-runner r2">{runner}</div>'
        f'      <div class="ds-runner r3">{runner}</div>'
        "    </div>"
        "  </div>"
        '  <div class="ds-bay"><h3>Weekly stats</h3>' + bars + "</div>"
        '  <div class="ds-start-row"><button type="button" class="ds-start" id="ds-start">START</button>'
        '  <span class="ds-status" id="ds-status">Ready on the line.</span></div>'
        "</div>"
        """<script>
(function () {
  var poster = document.getElementById('ds-poster');
  var start = document.getElementById('ds-start');
  var status = document.getElementById('ds-status');
  var running = false, timer = null;
  start.addEventListener('click', function () {
    running = !running;
    poster.classList.toggle('run', running);
    start.textContent = running ? 'STOP' : 'START';
    status.textContent = running ? 'Running — streaks rushing past.' : 'Ready on the line.';
    if (running) {
      timer = setTimeout(function () {
        running = false;
        poster.classList.remove('run');
        start.textContent = 'START';
        status.textContent = 'Finished 09:58 — a new best.';
      }, 6000);
    } else if (timer) {
      clearTimeout(timer);
    }
  });
})();
</script>
"""
    )
    return _sig_section(
        "Dust Slant poster",
        "A race-day poster over a black timing board: diagonal speed streaks, three magenta runners at 45% / 70% / 100% opacity, condensed black italic capitals, a hard burnt-orange offset shadow. Press the 96pt bone START disc and the runners run.",
        inner, tok, grid=True)


def _sig_daybreak_collage(tok):
    # Quiet white room, bright little posters: matted covers that
    # overlap, drift, and run off edges; one dawn-gradient phrase per
    # screen (text fill only); a light/dark toggle. Covers are drawn
    # for the vault from the card's cover-ink values.
    covers = [
        ("DAWN", "#1B2A6B", '<circle cx="60" cy="42" r="22" fill="#F0452F"/><rect x="0" y="78" width="120" height="42" fill="#FFF1D6"/>', -4, 0),
        ("TIDE", "#19B5A5", '<circle cx="88" cy="60" r="26" fill="#D7F171"/><rect x="16" y="86" width="88" height="10" fill="#FFF1D6"/>', 3, 1.2),
        ("PEAK", "#FF6FA5", '<polygon points="60,14 104,96 16,96" fill="#1F6B45"/><circle cx="88" cy="30" r="10" fill="#FFD23F"/>', 6, 2.4),
        ("DRIFT", "#BFE3F2", '<circle cx="34" cy="66" r="14" fill="#FF7A59"/><circle cx="82" cy="46" r="14" fill="#FF7A59"/><rect x="0" y="100" width="120" height="20" fill="#1B2A6B"/>', -6, 0.6),
        ("GLOW", "#1F3FFF", '<circle cx="60" cy="56" r="30" fill="#FFD23F"/><rect x="18" y="20" width="84" height="8" fill="#FFF1D6"/>', 2, 1.8),
        ("FIELD", "#E3B866", '<rect x="14" y="30" width="92" height="52" fill="#D7263D"/><circle cx="60" cy="56" r="14" fill="#FFD23F"/>', -2, 3.0),
    ]
    cover_html = "".join(
        f'<div class="db-cover" style="--tilt:{tilt}deg;--delay:{delay}s">'
        f'<div class="db-art" style="background:{bg}"><svg viewBox="0 0 120 120" aria-hidden="true">{art}</svg></div>'
        f'<div class="db-word">{word}</div></div>'
        for word, bg, art, tilt, delay in covers)
    inner = (
        "<style>\n"
        "  .db-wrap { width: min(460px, 100%); margin: 0 auto; text-align: center; position: relative; }\n"
        "  .db-glow { position: absolute; top: -30px; left: 0; right: 0; height: 250px; pointer-events: none; overflow: hidden; }\n"
        "  .db-glow i { position: absolute; width: 220px; height: 120px; border-radius: 50%; filter: blur(28px); opacity: .4; }\n"
        "  .db-glow i:nth-child(1) { background: #FFEBC8; left: 0; top: 0; }\n"
        "  .db-glow i:nth-child(2) { background: #FFD9E6; right: 0; top: 30px; }\n"
        "  .db-glow i:nth-child(3) { background: #E6DAFF; left: 30%; top: 80px; }\n"
        "  .db-collage { position: relative; display: flex; flex-wrap: wrap; gap: 10px; justify-content: center; padding: 24px 0 8px; }\n"
        "  .db-cover { width: 120px; background: #FFFFFF; border-radius: 20px; padding: 6px 6px 8px; box-shadow: 0 8px 20px rgba(19,19,22,.14); transform: rotate(var(--tilt, 0deg)); animation: db-drift 7s ease-in-out infinite alternate; animation-delay: var(--delay, 0s); }\n"
        "  @keyframes db-drift { from { translate: 0 0; } to { translate: 0 -8px; } }\n"
        "  .db-art { width: 108px; height: 108px; border-radius: 12px; overflow: hidden; }\n"
        "  .db-art svg { width: 100%; height: 100%; display: block; }\n"
        "  .db-word { font-weight: 800; font-size: 12px; letter-spacing: .06em; color: #131316; margin-top: 6px; }\n"
        "  .db-phrase { font-size: 40px; font-weight: 500; line-height: 1.15; margin: 18px 0 6px; }\n"
        "  .db-phrase span { background: linear-gradient(90deg, #B5289B, #D3273E, #E8701F, #F0A62E); -webkit-background-clip: text; background-clip: text; color: transparent; }\n"
        "  .db-sub { color: #6C6C73; font-size: 14px; margin-bottom: 14px; }\n"
        "  .db-toggle { display: inline-flex; align-items: center; gap: 8px; background: #131316; color: #FFFEFC; border: none; border-radius: 9999px; padding: 10px 18px; font-size: 14px; font-weight: 600; cursor: pointer; }\n"
        "  .db-wrap.dark { background: #121214; color: #F5F5F3; border-radius: 16px; padding: 8px; }\n"
        "  .db-wrap.dark .db-cover { background: #1F1F23; }\n"
        "  .db-wrap.dark .db-word { color: #F5F5F3; }\n"
        "  .db-wrap.dark .db-sub { color: #A5A5AC; }\n"
        "  .db-wrap.dark .db-glow i { opacity: .2; }\n"
        "  .db-wrap.dark .db-toggle { background: #F5F5F3; color: #131316; }\n"
        "</style>\n"
        '<div class="db-wrap" id="db-wrap">'
        '  <div class="db-glow" aria-hidden="true"><i></i><i></i><i></i></div>'
        f'  <div class="db-collage">{cover_html}</div>'
        '  <div class="db-phrase">First light, <span>loud colours.</span></div>'
        '  <div class="db-sub">A quiet white room, bright little posters.</div>'
        '  <button type="button" class="db-toggle" id="db-toggle">☾ Dark</button>'
        "</div>"
        """<script>
(function () {
  var wrap = document.getElementById('db-wrap');
  var btn = document.getElementById('db-toggle');
  btn.addEventListener('click', function () {
    var dark = wrap.classList.toggle('dark');
    btn.textContent = dark ? '☀ Light' : '☾ Dark';
  });
})();
</script>
"""
    )
    return _sig_section(
        "Daybreak collage",
        "Matted covers that overlap, drift, and run off edges — tilted 2–7°, white mat, soft shadow. One dawn-gradient phrase per screen, text fill only. The toggle inverts the room.",
        inner, tok, grid=True)

SIGNATURES = {
    "candy-wheel": _sig_candy_wheel,
    "spearmint-arc": _sig_spearmint_arc,
    "stompbox-gig": _sig_stompbox_gig,
    "butter-hatch": _sig_butter_hatch,
    "ember-ribbon": _sig_ember_ribbon,
    "mint-clover": _sig_mint_clover,
    "dust-slant": _sig_dust_slant,
    "daybreak-collage": _sig_daybreak_collage,
}
