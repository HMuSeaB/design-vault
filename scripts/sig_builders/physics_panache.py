"""returnSGD physics labs (6) and Panache handwriting workbench (4) builders."""

from string import Template

from ._common import _sig_wrap


PHYS_SPRING = """
function rsReduced() {
  return window.__dvMotionMuted ? window.__dvMotionMuted()
    : window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
function rsClamp(n, lo, hi) { return Math.min(hi, Math.max(lo, n)); }
function rsSpring(n, render) {
  var s = { v: [], t: [], u: [], raf: 0, last: 0, live: false };
  for (var i = 0; i < n; i++) { s.v.push(0); s.t.push(0); s.u.push(0); }
  function step(now) {
    s.raf = 0;
    var dt = Math.min((now - s.last) / 1000 || 1 / 60, 1 / 30);
    s.last = now;
    var rest = true;
    for (var i = 0; i < n; i++) {
      var a = (s.t[i] - s.v[i]) * 220 - s.u[i] * 24;
      s.u[i] += a * dt;
      s.v[i] += s.u[i] * dt;
      if (Math.abs(s.t[i] - s.v[i]) > 0.01 || Math.abs(s.u[i]) > 0.03) rest = false;
    }
    if (rest) {
      s.v = s.t.slice();
      s.u = s.u.map(function () { return 0; });
      s.live = false;
    }
    render(s.v);
    if (s.live) s.raf = requestAnimationFrame(step);
  }
  render(s.v);
  return {
    set: function (vals, now) {
      s.t = vals.slice();
      if (now || rsReduced()) {
        s.v = vals.slice();
        s.u = s.u.map(function () { return 0; });
        s.live = false;
        if (s.raf) { cancelAnimationFrame(s.raf); s.raf = 0; }
        render(s.v);
        return;
      }
      if (!s.live) { s.live = true; s.last = performance.now(); s.raf = requestAnimationFrame(step); }
    },
    snap: function () { this.set(s.t, true); }
  };
}
"""


def _rs_controls(tok, inner):
    """Controls column under a returnsgd physics toy: parameter rows,
    action buttons, status line, and the teaching note. Styled from the
    style's own tokens."""
    return Template("""  <section class="rs-controls">
    <style>
    .rs-controls { max-width: 480px; margin: 0 auto 32px; text-align: left; }
    .rs-controls .rs-row { display: flex; justify-content: space-between; align-items: center; gap: 10px; font-size: 14px; margin-bottom: 4px; }
    .rs-controls .rs-row label { color: $dim; }
    .rs-controls output { font-size: 12px; color: $accent; font-weight: 700; }
    .rs-controls input[type="range"] { width: 100%; margin-bottom: 12px; accent-color: $element; }
    .rs-controls .rs-btns { display: flex; gap: 10px; margin-top: 6px; flex-wrap: wrap; }
    .rs-controls .rs-btn { font-size: 14px; padding: 10px 18px; border-radius: 8px; border: none; cursor: pointer; background: $accent; color: $text_on_accent; font-weight: 700; }
    .rs-controls .rs-reset { font-size: 13px; background: transparent; text-decoration: underline; text-underline-offset: 4px; padding: 10px 6px; color: $dim; border: none; cursor: pointer; }
    .rs-controls .rs-status { font-size: 13px; color: $dim; margin: 12px 0 0; }
    .rs-controls .rs-note { font-size: 12px; color: $dim; margin: 8px 0 0; padding-top: 10px; border-top: 1px solid $faint; }
    </style>
$inner
  </section>
""").substitute(accent=tok["accent"], element=tok["element"],
                text_on_accent=tok["text_on_accent"], dim=tok["dim"],
                faint=tok["faint"], inner=inner)


def _sig_returnsgd_liquid(tok):
    # Lab 1: liquid fusion. Capsule 245x64 rx 32 at (100, 80), ball r 27
    # starting at cx 315. The bridge is an SVG goo filter (blur 9 +
    # alpha row 0 0 0 24 -10); the label and check live outside the
    # filter so they stay sharp. Progress is one spring value 0->1.
    stage = """<style>
.rs-liquid { width: 100%; min-height: 300px; background: radial-gradient(ellipse at 50% 42%, #ffffff, #e8eddf); border-radius: 8px; display: flex; align-items: center; justify-content: center; }
.rs-liquid svg { width: 100%; max-width: 420px; height: auto; overflow: visible; }
.rs-liquid .rs-goo { fill: #1e2820; }
.rs-liquid .rs-label { fill: #f4f7ef; font: 14px 'Segoe UI', 'Microsoft YaHei', sans-serif; pointer-events: none; }
.rs-liquid .rs-symbol { fill: #c4db9d; font: 16px 'Segoe UI', sans-serif; pointer-events: none; }
</style>
<div class="rs-liquid"><svg viewBox="0 0 500 220" role="img" aria-label="主胶囊与次级状态球的分离融合图示"><defs><filter id="rs-goo-filter" x="-40%" y="-100%" width="190%" height="300%" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceGraphic" stdDeviation="9" result="blur" id="rs-goo-blur"/><feColorMatrix in="blur" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="goo"/><feComposite in="SourceGraphic" in2="goo" operator="over"/></filter></defs><g class="rs-goo" filter="url(#rs-goo-filter)"><rect x="100" y="80" width="245" height="64" rx="32"/><circle id="rs-liquid-ball" cx="315" cy="112" r="27"/></g><text x="218" y="118" text-anchor="middle" class="rs-label">&#9679; 设计文件已就绪</text><text id="rs-liquid-symbol" x="315" y="118" text-anchor="middle" class="rs-symbol">&#10003;</text></svg></div>"""
    controls = _rs_controls(tok, """    <div class="rs-row"><label for="rs-liquid-distance">分离距离</label><output id="rs-liquid-distance-value">96px</output></div>
    <input id="rs-liquid-distance" type="range" min="60" max="125" value="96">
    <div class="rs-row"><label for="rs-liquid-softness">桥接柔和度</label><output id="rs-liquid-softness-value">9</output></div>
    <input id="rs-liquid-softness" type="range" min="4" max="14" value="9">
    <div class="rs-btns"><button id="rs-liquid-toggle" class="rs-btn" type="button" aria-pressed="false">分离状态球</button><button id="rs-liquid-reset" class="rs-reset" type="button">恢复默认</button></div>
    <p class="rs-status" id="rs-liquid-status" role="status">已融合：次级状态收纳在胶囊内。</p>
    <p class="rs-note">优秀示例：先拉出细桥，再分离；回收时保持同一对象的连续性。</p>""")
    script = """<script>
""" + PHYS_SPRING + """
(function () {
  var ball = document.getElementById('rs-liquid-ball');
  var sym = document.getElementById('rs-liquid-symbol');
  var blur = document.getElementById('rs-goo-blur');
  var dist = document.getElementById('rs-liquid-distance');
  var soft = document.getElementById('rs-liquid-softness');
  var toggle = document.getElementById('rs-liquid-toggle');
  var reset = document.getElementById('rs-liquid-reset');
  var status = document.getElementById('rs-liquid-status');
  var separated = false;
  var spring = rsSpring(1, function (v) {
    var x = 315 + Number(dist.value) * v[0];
    ball.setAttribute('cx', x);
    sym.setAttribute('x', x);
  });
  function state() {
    toggle.setAttribute('aria-pressed', String(separated));
    toggle.textContent = separated ? '融合回主胶囊' : '分离状态球';
    status.textContent = separated ? '已分离：次级状态独立显示，仍与主任务相关。' : '已融合：次级状态收纳在胶囊内。';
    spring.set([separated ? 1 : 0]);
  }
  toggle.addEventListener('click', function () { separated = !separated; state(); });
  dist.addEventListener('input', function () {
    document.getElementById('rs-liquid-distance-value').textContent = dist.value + 'px';
    spring.set([separated ? 1 : 0], true);
  });
  soft.addEventListener('input', function () {
    document.getElementById('rs-liquid-softness-value').textContent = soft.value;
    blur.setAttribute('stdDeviation', soft.value);
  });
  reset.addEventListener('click', function () {
    separated = false; dist.value = '96'; soft.value = '9';
    document.getElementById('rs-liquid-distance-value').textContent = '96px';
    document.getElementById('rs-liquid-softness-value').textContent = '9';
    blur.setAttribute('stdDeviation', '9');
    state();
  });
  state();
})();
</script>
"""
    return _sig_wrap("Liquid Fusion — 液态融合",
                     "主胶囊与次级状态球，从一个整体变成两个关联对象。先拉出细桥，再分离。",
                     stage, tok) + controls + script


def _sig_returnsgd_rubber(tok):
    # Lab 2: rubber-band slider. Position sets the value, velocity tilts
    # the bubble, overflow stretches the thumb; the value stays clamped
    # to 0-100. Bubble lives inside the thumb, so it squashes with it.
    stage = """<style>
.rs-rubber { width: 100%; min-height: 300px; background: linear-gradient(145deg, #e9edde, #f6f8f0); border-radius: 8px; display: flex; align-items: center; justify-content: center; padding: 24px; }
.rs-rubber-wrap { width: min(360px, 90%); padding-top: 40px; }
.rs-rubber-track { height: 12px; background: #cdd7c0; border-radius: 8px; position: relative; touch-action: pan-y; cursor: ew-resize; outline-offset: 15px; }
.rs-rubber-track::before { content: ''; position: absolute; inset: -28px -12px; }
.rs-rubber-fill { position: absolute; inset: 0 auto 0 0; width: 50%; border-radius: 8px; background: #566e3f; }
.rs-rubber-thumb { position: absolute; left: 50%; top: 50%; margin: -15px 0 0 -15px; width: 30px; height: 30px; background: #263525; border: 5px solid #f8fbf2; box-shadow: 0 2px 8px rgba(38,50,26,.22); border-radius: 50%; pointer-events: none; transform-origin: center; }
.rs-rubber-bubble { position: absolute; bottom: 39px; left: 50%; margin-left: -25px; width: 50px; padding: 10px 0; background: #263525; color: #f5f8ef; border-radius: 10px; font: 15px/1.3 Consolas, monospace; text-align: center; transform-origin: 50% 100%; box-shadow: 0 5px 12px rgba(38,50,26,.1); }
.rs-rubber-bubble::after { content: ''; position: absolute; bottom: -5px; left: 20px; width: 10px; height: 10px; background: inherit; transform: rotate(45deg); }
.rs-rubber-scale { display: flex; justify-content: space-between; font: 11px Consolas, monospace; color: #68785c; margin-top: 25px; }
</style>
<div class="rs-rubber"><div class="rs-rubber-wrap"><div id="rs-rubber-track" class="rs-rubber-track" role="slider" tabindex="0" aria-label="弹性滑块音量" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><div id="rs-rubber-fill" class="rs-rubber-fill"></div><div id="rs-rubber-thumb" class="rs-rubber-thumb"><span id="rs-rubber-bubble" class="rs-rubber-bubble">50</span></div></div><div class="rs-rubber-scale"><span>0</span><span>50</span><span>100</span></div></div></div>"""
    controls = _rs_controls(tok, """    <div class="rs-row"><label for="rs-rubber-resistance">边界柔韧度</label><output id="rs-rubber-resistance-value">0.35</output></div>
    <input id="rs-rubber-resistance" type="range" min="10" max="60" value="35">
    <div class="rs-row"><label for="rs-rubber-tilt">最大倾角</label><output id="rs-rubber-tilt-value">18°</output></div>
    <input id="rs-rubber-tilt" type="range" min="0" max="30" value="18">
    <div class="rs-btns"><button id="rs-rubber-demo" class="rs-btn" type="button">演示越界与回弹</button><button id="rs-rubber-reset" class="rs-reset" type="button">恢复 50%</button></div>
    <p class="rs-status" id="rs-rubber-status" role="status">当前音量 50%。拖过两端，感受边界阻力。</p>
    <p class="rs-note">优秀示例：位置、速度和越界量各自控制不同的视觉反馈。</p>""")
    script = """<script>
""" + PHYS_SPRING + """
(function () {
  var track = document.getElementById('rs-rubber-track');
  var fill = document.getElementById('rs-rubber-fill');
  var thumb = document.getElementById('rs-rubber-thumb');
  var bubble = document.getElementById('rs-rubber-bubble');
  var status = document.getElementById('rs-rubber-status');
  var res = document.getElementById('rs-rubber-resistance');
  var tiltIn = document.getElementById('rs-rubber-tilt');
  var demoBtn = document.getElementById('rs-rubber-demo');
  var resetBtn = document.getElementById('rs-rubber-reset');
  var value = 50, pointer = null, lastX = 0, lastT = 0, smoothV = 0, restTimer = 0, demoTimers = [];
  var spring = rsSpring(3, function (v) {
    thumb.style.transform = 'translateX(' + v[0] + 'px) scale(' + v[2] + ',' + 1 / v[2] + ')';
    bubble.style.transform = 'rotate(' + v[1] + 'deg)';
  });
  function data(v) {
    value = rsClamp(Math.round(v), 0, 100);
    track.setAttribute('aria-valuenow', String(value));
    track.setAttribute('aria-valuetext', value + '%');
    thumb.style.left = value + '%';
    fill.style.width = value + '%';
    bubble.textContent = String(value);
  }
  function feedback(raw, width, velocity) {
    var limited = rsClamp(raw, 0, width);
    var overflow = raw - limited;
    var maxTilt = Number(tiltIn.value);
    var offset = rsClamp(overflow * Number(res.value) / 100, -45, 45);
    var tilt = rsClamp(velocity * 12, -maxTilt, maxTilt);
    var stretch = 1 + Math.min(Math.abs(offset) / 120, 0.35);
    spring.set(rsReduced() ? [0, 0, 1] : [offset, tilt, stretch]);
    clearTimeout(restTimer);
    restTimer = setTimeout(function () {
      if (pointer !== null) spring.set(rsReduced() ? [0, 0, 1] : [offset, 0, stretch]);
    }, 110);
  }
  function move(e) {
    var r = track.getBoundingClientRect();
    var raw = e.clientX - r.left;
    var dt = Math.max(e.timeStamp - lastT, 1);
    var vel = (e.clientX - lastX) / dt;
    smoothV = smoothV * 0.55 + vel * 0.45;
    lastX = e.clientX; lastT = e.timeStamp;
    data(raw / r.width * 100);
    feedback(raw, r.width, smoothV);
  }
  function release() {
    clearTimeout(restTimer);
    var p = pointer; pointer = null; smoothV = 0;
    if (p !== null && track.hasPointerCapture(p)) track.releasePointerCapture(p);
    spring.set([0, 0, 1]);
    status.textContent = '当前音量 ' + value + '%。数值保持在 0 到 100 的有效范围内。';
  }
  function cancelDemo() { demoTimers.forEach(clearTimeout); demoTimers = []; }
  track.addEventListener('pointerdown', function (e) {
    if (!e.isPrimary || e.button !== 0) return;
    cancelDemo();
    pointer = e.pointerId; lastX = e.clientX; lastT = e.timeStamp;
    track.setPointerCapture(e.pointerId); track.focus(); move(e);
  });
  track.addEventListener('pointermove', function (e) { if (e.pointerId === pointer) move(e); });
  track.addEventListener('pointerup', function (e) { if (e.pointerId === pointer) release(); });
  track.addEventListener('pointercancel', function (e) { if (e.pointerId === pointer) release(); });
  track.addEventListener('lostpointercapture', function () { if (pointer !== null) release(); });
  track.addEventListener('keydown', function (e) {
    var delta = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5, PageUp: 10, PageDown: -10 };
    if (!(e.key in delta) && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault(); cancelDemo();
    data(e.key === 'Home' ? 0 : e.key === 'End' ? 100 : value + delta[e.key]);
    release();
  });
  res.addEventListener('input', function () {
    document.getElementById('rs-rubber-resistance-value').textContent = (Number(res.value) / 100).toFixed(2);
    release();
  });
  tiltIn.addEventListener('input', function () {
    document.getElementById('rs-rubber-tilt-value').textContent = tiltIn.value + '°';
    release();
  });
  resetBtn.addEventListener('click', function () { cancelDemo(); data(50); release(); });
  demoBtn.addEventListener('click', function () {
    cancelDemo();
    if (rsReduced()) { data(50); release(); return; }
    var w = track.getBoundingClientRect().width;
    demoTimers = [
      setTimeout(function () { data(50); spring.set([0, 0, 1], true); }, 0),
      setTimeout(function () { data(100); feedback(w + 70, w, 2); }, 250),
      setTimeout(release, 850),
      setTimeout(function () { data(50); release(); }, 1350)
    ];
  });
  data(50);
})();
</script>
"""
    return _sig_wrap("Rubber Slider — 橡皮筋滑块",
                     "速度决定气泡倾斜，越界距离决定拉伸，数据始终留在有效区间。",
                     stage, tok) + controls + script


def _sig_returnsgd_magnetic(tok):
    # Lab 3: magnetic parallax button. Distance is measured from the
    # unmoving 205x62 anchor; weight = max(0, 1 - d/radius)^2; the
    # button moves delta x strength x weight, the text 0.45x as far.
    stage = """<style>
.rs-magnetic { width: 100%; min-height: 300px; background-color: #f0f2e9; background-image: radial-gradient(#bdc8ac .7px, transparent .7px); background-size: 17px 17px; border-radius: 8px; display: flex; align-items: center; justify-content: center; touch-action: pan-y; position: relative; }
.rs-magnet-radius { width: 240px; height: 240px; border: 1px dashed #a2b28d; border-radius: 50%; position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); pointer-events: none; }
.rs-magnetic-anchor { position: relative; width: 205px; height: 62px; }
.rs-magnetic-button { background: #253624; color: #edf6e5; border: 1px solid #4c6440; width: 100%; height: 100%; border-radius: 12px; box-shadow: 0 8px 0 #cad5bd, 0 15px 25px rgba(48,65,38,.13); display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 15px; }
.rs-magnetic-button span { display: flex; gap: 13px; align-items: center; pointer-events: none; }
.rs-magnetic-button b { font-size: 24px; color: #c7de9c; font-weight: 400; }
</style>
<div class="rs-magnetic" id="rs-magnetic-area"><div class="rs-magnet-radius" id="rs-magnet-radius" aria-hidden="true"></div><div class="rs-magnetic-anchor"><button class="rs-magnetic-button" id="rs-magnetic-button" type="button"><span id="rs-magnetic-text">打开设计笔记 <b aria-hidden="true">&#10035;</b></span></button></div></div>"""
    controls = _rs_controls(tok, """    <div class="rs-row"><label for="rs-magnetic-radius">引力半径</label><output id="rs-magnetic-radius-value">120px</output></div>
    <input id="rs-magnetic-radius" type="range" min="60" max="170" value="120">
    <div class="rs-row"><label for="rs-magnetic-strength">吸附强度</label><output id="rs-magnetic-strength-value">0.24</output></div>
    <input id="rs-magnetic-strength" type="range" min="8" max="42" value="24">
    <div class="rs-btns"><button id="rs-magnetic-demo" class="rs-btn" type="button">演示靠近与离开</button><button id="rs-magnetic-reset" class="rs-reset" type="button">恢复默认</button></div>
    <p class="rs-status" id="rs-magnetic-status" role="status">引力半径内柔和响应，离开后回到原位。</p>
    <p class="rs-note">优秀示例：距离衰减连续，内层文字比按钮多移动少许。</p>""")
    script = """<script>
""" + PHYS_SPRING + """
(function () {
  var area = document.getElementById('rs-magnetic-area');
  var anchor = area.querySelector('.rs-magnetic-anchor');
  var button = document.getElementById('rs-magnetic-button');
  var text = document.getElementById('rs-magnetic-text');
  var radiusEl = document.getElementById('rs-magnet-radius');
  var radiusIn = document.getElementById('rs-magnetic-radius');
  var strengthIn = document.getElementById('rs-magnetic-strength');
  var status = document.getElementById('rs-magnetic-status');
  var demoBtn = document.getElementById('rs-magnetic-demo');
  var resetBtn = document.getElementById('rs-magnetic-reset');
  var demoTimers = [];
  var spring = rsSpring(2, function (v) {
    button.style.transform = 'translate(' + v[0] + 'px,' + v[1] + 'px)';
    text.style.transform = 'translate(' + v[0] * 0.45 + 'px,' + v[1] * 0.45 + 'px)';
  });
  function input(dx, dy) {
    if (rsReduced()) { spring.set([0, 0], true); return; }
    var radius = Number(radiusIn.value);
    var d = Math.hypot(dx, dy);
    var w = Math.pow(Math.max(0, 1 - d / radius), 2);
    var s = Number(strengthIn.value) / 100;
    spring.set([rsClamp(dx * s * w, -85, 85), rsClamp(dy * s * w, -60, 60)]);
  }
  function reset() { spring.set([0, 0]); }
  function cancelDemo() { demoTimers.forEach(clearTimeout); demoTimers = []; }
  area.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    cancelDemo();
    var b = anchor.getBoundingClientRect();
    input(e.clientX - b.left - b.width / 2, e.clientY - b.top - b.height / 2);
  });
  ['pointerleave', 'pointercancel'].forEach(function (t) {
    area.addEventListener(t, function () { cancelDemo(); reset(); });
  });
  button.addEventListener('focus', function () { cancelDemo(); reset(); });
  button.addEventListener('click', function () {
    cancelDemo(); reset();
    status.textContent = '设计笔记已打开：一次有效的反馈，应先保证按钮容易点到。';
  });
  radiusIn.addEventListener('input', function () {
    document.getElementById('rs-magnetic-radius-value').textContent = radiusIn.value + 'px';
    radiusEl.style.width = radiusIn.value * 2 + 'px';
    radiusEl.style.height = radiusIn.value * 2 + 'px';
    reset();
  });
  strengthIn.addEventListener('input', function () {
    document.getElementById('rs-magnetic-strength-value').textContent = (Number(strengthIn.value) / 100).toFixed(2);
    reset();
  });
  resetBtn.addEventListener('click', function () {
    cancelDemo(); radiusIn.value = '120'; strengthIn.value = '24';
    document.getElementById('rs-magnetic-radius-value').textContent = '120px';
    document.getElementById('rs-magnetic-strength-value').textContent = '0.24';
    radiusEl.style.width = '240px'; radiusEl.style.height = '240px';
    status.textContent = '引力半径内柔和响应，离开后回到原位。';
    reset();
  });
  demoBtn.addEventListener('click', function () {
    cancelDemo();
    if (rsReduced()) { reset(); return; }
    demoTimers = [
      setTimeout(function () { input(180, 20); }, 0),
      setTimeout(function () { input(65, -35); }, 350),
      setTimeout(function () { input(-55, 30); }, 750),
      setTimeout(reset, 1200)
    ];
  });
})();
</script>
"""
    return _sig_wrap("Magnetic Button — 磁吸视差按钮",
                     "引力只发生在附近，按钮与文字分层移动，点击位置仍然可预期。",
                     stage, tok) + controls + script


def _sig_returnsgd_dock(tok):
    # Lab 4: Gaussian Dock. Five icons, influence = exp(-d^2 / 2 sigma^2)
    # with d in 48px icon steps; widths grow (not just scale) and are
    # fit-scaled to the stage. Distance is mapped from the stage's
    # stable baseline, never from animated widths.
    stage = """<style>
.rs-dock { width: 100%; min-height: 300px; background: radial-gradient(ellipse at 30% 10%, #e8ddcd, #e5eadc 60%, #d6decd); border-radius: 8px; display: flex; align-items: center; justify-content: center; }
.rs-dock-bar { display: flex; align-items: end; justify-content: center; gap: 8px; min-height: 115px; padding: 26px 18px 18px; border: 1px solid rgba(255,255,255,.6); border-radius: 20px; background: rgba(255,255,255,.44); box-shadow: 0 15px 35px rgba(49,69,34,.09); max-width: 100%; touch-action: pan-y; }
.rs-dock-item { position: relative; padding: 0 0 15px; background: none; border: none; flex-shrink: 0; width: 42px; min-height: 57px; display: flex; flex-direction: column; align-items: center; justify-content: end; cursor: pointer; }
.rs-dock-icon { display: grid; place-content: center; background: linear-gradient(145deg, #f8faf4, #bdcdb0); border: 1px solid #92a782; width: 100%; aspect-ratio: 1; border-radius: 25%; font-size: 25px; color: #425638; box-shadow: 0 3px 0 #9fb191; }
.rs-dock-item:nth-child(2) .rs-dock-icon { background: linear-gradient(145deg, #fbddba, #cf8d58); color: #714527; border-color: #bb8155; }
.rs-dock-item:nth-child(3) .rs-dock-icon { background: linear-gradient(145deg, #d1e4f1, #8aa7c4); color: #375b7a; border-color: #7798b5; }
.rs-dock-item:nth-child(4) .rs-dock-icon { background: linear-gradient(145deg, #e9dbed, #b69ec3); color: #654374; border-color: #a48db0; }
.rs-dock-label { position: absolute; bottom: -8px; left: 50%; transform: translateX(-50%); font-size: 10px; white-space: nowrap; color: #49573f; }
.rs-dock-item[aria-pressed="true"]::after { content: ''; width: 4px; height: 4px; border-radius: 50%; background: #3d5730; position: absolute; bottom: 7px; }
.rs-dock-item:focus-visible { outline-offset: 5px; border-radius: 8px; }
</style>
<div class="rs-dock" id="rs-dock-stage"><div class="rs-dock-bar" id="rs-dock-bar" role="toolbar" aria-label="演示工具栏"><button class="rs-dock-item" type="button" data-i="0" aria-label="笔记" aria-pressed="false"><span class="rs-dock-icon">&#9646;</span><span class="rs-dock-label">笔记</span></button><button class="rs-dock-item" type="button" data-i="1" aria-label="画布" aria-pressed="false"><span class="rs-dock-icon">&#9672;</span><span class="rs-dock-label">画布</span></button><button class="rs-dock-item" type="button" data-i="2" aria-label="素材" aria-pressed="true"><span class="rs-dock-icon">&#9647;</span><span class="rs-dock-label">素材</span></button><button class="rs-dock-item" type="button" data-i="3" aria-label="收藏" aria-pressed="false"><span class="rs-dock-icon">&#10035;</span><span class="rs-dock-label">收藏</span></button><button class="rs-dock-item" type="button" data-i="4" aria-label="设置" aria-pressed="false"><span class="rs-dock-icon">&#9881;</span><span class="rs-dock-label">设置</span></button></div></div>"""
    controls = _rs_controls(tok, """    <div class="rs-row"><label for="rs-dock-spread">扩散范围 σ</label><output id="rs-dock-spread-value">70px</output></div>
    <input id="rs-dock-spread" type="range" min="30" max="120" value="70">
    <div class="rs-row"><label for="rs-dock-growth">放大幅度</label><output id="rs-dock-growth-value">24px</output></div>
    <input id="rs-dock-growth" type="range" min="8" max="40" value="24">
    <div class="rs-btns"><button id="rs-dock-demo" class="rs-btn" type="button">演示波形扫过</button><button id="rs-dock-reset" class="rs-reset" type="button">恢复默认</button></div>
    <p class="rs-status" id="rs-dock-status" role="status">当前工具：素材。移动指针，观察相邻图标的响应。</p>
    <p class="rs-note">优秀示例：影响随距离平滑衰减，相邻图标共同构成波形。</p>""")
    script = """<script>
""" + PHYS_SPRING + """
(function () {
  var stage = document.getElementById('rs-dock-stage');
  var bar = document.getElementById('rs-dock-bar');
  var items = Array.prototype.slice.call(bar.querySelectorAll('.rs-dock-item'));
  var sigmaIn = document.getElementById('rs-dock-spread');
  var ampIn = document.getElementById('rs-dock-growth');
  var status = document.getElementById('rs-dock-status');
  var demoBtn = document.getElementById('rs-dock-demo');
  var resetBtn = document.getElementById('rs-dock-reset');
  var index = null, demoTimers = [];
  function geometry() {
    var stageStyle = getComputedStyle(stage);
    var barStyle = getComputedStyle(bar);
    var num = function (v) { return Number.parseFloat(v) || 0; };
    var sw = stage.clientWidth;
    var base = sw < 350 ? 30 : 38;
    var gap = num(barStyle.columnGap);
    var available = sw - num(stageStyle.paddingLeft) - num(stageStyle.paddingRight)
      - num(barStyle.paddingLeft) - num(barStyle.paddingRight)
      - num(barStyle.borderLeftWidth) - num(barStyle.borderRightWidth) - gap * 4;
    return { base: base, gap: gap, available: Math.max(100, available) };
  }
  var spring = rsSpring(5, function (vals) {
    var g = geometry();
    var natural = vals.reduce(function (s, v) { return s + g.base + v; }, 0);
    var fit = Math.min(1, g.available / natural);
    items.forEach(function (b, i) { b.style.width = (g.base + vals[i]) * fit + 'px'; });
  });
  function input(idx) {
    index = idx;
    var sigma = Number(sigmaIn.value);
    var amp = Number(ampIn.value);
    spring.set(items.map(function (_, i) {
      if (idx === null || rsReduced()) return 0;
      return amp * Math.exp(-(Math.pow((i - idx) * 48, 2)) / (2 * sigma * sigma));
    }));
  }
  function cancelDemo() { demoTimers.forEach(clearTimeout); demoTimers = []; }
  bar.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    cancelDemo();
    var g = geometry();
    var b = stage.getBoundingClientRect();
    input(rsClamp((e.clientX - b.left - b.width / 2) / (g.base + g.gap) + 2, 0, 4));
  });
  bar.addEventListener('pointerleave', function () { cancelDemo(); input(null); });
  bar.addEventListener('pointercancel', function () { cancelDemo(); input(null); });
  items.forEach(function (button, i) {
    button.addEventListener('focus', function () { cancelDemo(); input(i); });
    button.addEventListener('blur', function () { input(null); });
    button.addEventListener('click', function () {
      cancelDemo();
      items.forEach(function (x) { x.setAttribute('aria-pressed', String(x === button)); });
      status.textContent = '当前工具：' + button.getAttribute('aria-label') + '。这是本地工具切换演示。';
    });
    button.addEventListener('keydown', function (e) {
      if (['ArrowLeft', 'ArrowRight', 'Home', 'End'].indexOf(e.key) === -1) return;
      e.preventDefault();
      var next = e.key === 'Home' ? 0 : e.key === 'End' ? 4 : (i + (e.key === 'ArrowRight' ? 1 : -1) + 5) % 5;
      items[next].focus();
    });
  });
  sigmaIn.addEventListener('input', function () {
    document.getElementById('rs-dock-spread-value').textContent = sigmaIn.value + 'px';
    input(index);
  });
  ampIn.addEventListener('input', function () {
    document.getElementById('rs-dock-growth-value').textContent = ampIn.value + 'px';
    input(index);
  });
  resetBtn.addEventListener('click', function () {
    cancelDemo(); sigmaIn.value = '70'; ampIn.value = '24'; index = null;
    document.getElementById('rs-dock-spread-value').textContent = '70px';
    document.getElementById('rs-dock-growth-value').textContent = '24px';
    items.forEach(function (b, i) { b.setAttribute('aria-pressed', String(i === 2)); });
    status.textContent = '当前工具：素材。移动指针，观察相邻图标的响应。';
    input(null);
  });
  demoBtn.addEventListener('click', function () {
    cancelDemo();
    if (rsReduced()) { input(null); return; }
    demoTimers = [
      setTimeout(function () { input(0); }, 0),
      setTimeout(function () { input(1); }, 230),
      setTimeout(function () { input(2); }, 460),
      setTimeout(function () { input(3); }, 690),
      setTimeout(function () { input(4); }, 920),
      setTimeout(function () { input(null); }, 1400)
    ];
  });
})();
</script>
"""
    return _sig_wrap("Gaussian Dock — 高斯 Dock",
                     "邻近图标一起参与变化，整条工具栏形成一条连续的放大曲线。",
                     stage, tok) + controls + script


def _sig_returnsgd_archive(tok):
    # Lab 5: slide to archive. Drag is preview; the threshold (40% of
    # card width) plus an explicit "松开归档" badge is the commit.
    # Commit = card leaves + the row folds (grid-template-rows 1fr to
    # 0fr); undo restores the same row and returns focus.
    stage = """<style>
.rs-archive { width: 100%; min-height: 300px; background: #e9eee2; border-radius: 8px; display: flex; align-items: center; justify-content: center; padding: 24px 16px; }
.rs-archive-list { width: min(440px, 100%); border-radius: 8px; overflow: hidden; background: #fff; border: 1px solid #c7d2bb; }
.rs-archive-row { display: grid; grid-template-rows: 1fr; opacity: 1; transition: grid-template-rows .42s cubic-bezier(.22, 1, .36, 1), opacity .28s ease; }
.rs-archive-row.rs-archived { grid-template-rows: 0fr; opacity: 0; }
.rs-archive-inner { overflow: hidden; min-height: 0; position: relative; }
.rs-archive-reveal { position: absolute; inset: 0; background: #607e43; color: #fff; display: flex; align-items: center; padding: 0 18px; font-size: 13px; }
.rs-archive-reveal.rs-armed { background: #41682d; }
.rs-archive-card, .rs-list-static { display: flex; align-items: center; gap: 12px; background: #fff; padding: 18px 16px; border-bottom: 1px solid #e1e7d9; position: relative; min-height: 83px; }
.rs-archive-card { touch-action: pan-y; cursor: grab; user-select: none; }
.rs-archive-card:active { cursor: grabbing; }
.rs-list-static:last-child { border-bottom: 0; }
.rs-list-symbol { font-size: 24px; color: #6b8055; flex-shrink: 0; }
.rs-archive-list strong { display: block; font-size: 14px; line-height: 1.6; }
.rs-archive-list small { display: block; font-size: 11px; color: #6b7660; line-height: 1.8; margin-top: 2px; }
.rs-archive-card > button { margin-left: auto; background: #eff3e8; color: #637751; border: none; border-radius: 4px; min-width: 34px; min-height: 34px; font-size: 23px; cursor: ew-resize; touch-action: pan-y; }
@media (prefers-reduced-motion: reduce) { html:not([data-motion="full"]) .rs-archive-row { transition: none; } }
html[data-motion="off"] .rs-archive-row { transition: none; }
</style>
<div class="rs-archive"><div class="rs-archive-list"><div class="rs-archive-row" id="rs-archive-row"><div class="rs-archive-inner"><div class="rs-archive-reveal" id="rs-archive-reveal"><span id="rs-archive-badge">&#9638; 继续拖动</span></div><div class="rs-archive-card" id="rs-archive-card"><span class="rs-list-symbol">&#9646;</span><div><strong>周五的设计评审</strong><small>记录观察，再讨论解决方案</small></div><button id="rs-archive-handle" type="button" aria-label="拖动归档设计评审；也可按 Enter 归档">&#10247;</button></div></div></div><div class="rs-list-static"><span class="rs-list-symbol">&#9672;</span><div><strong>整理交互参考</strong><small>标明来源与适用边界</small></div></div><div class="rs-list-static"><span class="rs-list-symbol">&#10035;</span><div><strong>复查移动端布局</strong><small>长标题、窄屏与实际操作</small></div></div></div></div>"""
    controls = _rs_controls(tok, """    <div class="rs-row"><label for="rs-archive-threshold">提交阈值</label><output id="rs-archive-threshold-value">40%</output></div>
    <input id="rs-archive-threshold" type="range" min="25" max="60" value="40">
    <p class="rs-note" style="border-top: 0; padding-top: 0;">这是卡片宽度的比例。拖动中出现“松开归档”表示已达到阈值。</p>
    <div class="rs-btns"><button id="rs-archive-commit" class="rs-btn" type="button">归档第一项</button><button id="rs-archive-undo" class="rs-reset" type="button" disabled>撤销归档</button></div>
    <p class="rs-status" id="rs-archive-status" role="status">3 项待处理。向右拖过阈值后松开，或使用旁边的归档按钮。</p>
    <p class="rs-note">优秀示例：提交前明确提示，归档后平滑折叠，并提供撤销。</p>""")
    script = """<script>
""" + PHYS_SPRING + """
(function () {
  var row = document.getElementById('rs-archive-row');
  var card = document.getElementById('rs-archive-card');
  var reveal = document.getElementById('rs-archive-reveal');
  var badge = document.getElementById('rs-archive-badge');
  var handle = document.getElementById('rs-archive-handle');
  var thresholdIn = document.getElementById('rs-archive-threshold');
  var commitBtn = document.getElementById('rs-archive-commit');
  var undoBtn = document.getElementById('rs-archive-undo');
  var status = document.getElementById('rs-archive-status');
  var archived = false, pointer = null, startX = 0, drag = 0, armed = false, badgeAnim = null;
  var spring = rsSpring(1, function (v) { card.style.transform = 'translateX(' + v[0] + 'px)'; });
  function setArmed(next) {
    if (next === armed) return;
    armed = next;
    badge.textContent = next ? '✓ 松开归档' : '▣ 继续拖动';
    reveal.classList.toggle('rs-armed', next);
    if (badgeAnim) badgeAnim.cancel();
    if (next && !rsReduced() && typeof badge.animate === 'function') {
      badgeAnim = badge.animate([{ transform: 'scale(.8)' }, { transform: 'scale(1.12)', offset: .55 }, { transform: 'scale(1)' }], { duration: 260, easing: 'ease-out' });
    }
  }
  function commit() {
    if (archived) return;
    var p = pointer;
    archived = true; pointer = null;
    if (p !== null && card.hasPointerCapture(p)) card.releasePointerCapture(p);
    spring.set([card.getBoundingClientRect().width + 20]);
    row.classList.add('rs-archived');
    undoBtn.disabled = false;
    undoBtn.focus({ preventScroll: true });
    row.inert = true;
    row.setAttribute('aria-hidden', 'true');
    commitBtn.disabled = true;
    status.textContent = '已归档“周五的设计评审”，剩余 2 项。可撤销此次操作。';
  }
  function cancel() {
    var p = pointer;
    pointer = null;
    if (p !== null && card.hasPointerCapture(p)) card.releasePointerCapture(p);
    if (archived) return;
    drag = 0; setArmed(false); spring.set([0]);
    status.textContent = '未达到阈值，归档已取消。3 项待处理。';
  }
  card.addEventListener('pointerdown', function (e) {
    if (archived || !e.isPrimary || e.button !== 0) return;
    pointer = e.pointerId; startX = e.clientX; drag = 0;
    card.setPointerCapture(e.pointerId);
  });
  card.addEventListener('pointermove', function (e) {
    if (e.pointerId !== pointer) return;
    var w = card.getBoundingClientRect().width;
    drag = rsClamp(e.clientX - startX, 0, w);
    spring.set([drag], true);
    setArmed(drag / w >= Number(thresholdIn.value) / 100);
  });
  card.addEventListener('pointerup', function (e) {
    if (e.pointerId !== pointer) return;
    pointer = null;
    if (armed) commit(); else cancel();
  });
  card.addEventListener('pointercancel', function (e) { if (e.pointerId === pointer) cancel(); });
  card.addEventListener('lostpointercapture', function () { if (pointer !== null) cancel(); });
  handle.addEventListener('click', function (e) { if (e.detail === 0) commit(); });
  commitBtn.addEventListener('click', commit);
  undoBtn.addEventListener('click', function () {
    archived = false; pointer = null; drag = 0;
    row.inert = false;
    row.removeAttribute('aria-hidden');
    spring.set([0], true);
    row.classList.remove('rs-archived');
    commitBtn.disabled = false;
    commitBtn.focus({ preventScroll: true });
    undoBtn.disabled = true;
    setArmed(false);
    status.textContent = '归档已撤销，3 项待处理。原项目已恢复。';
  });
  thresholdIn.addEventListener('input', function () {
    document.getElementById('rs-archive-threshold-value').textContent = thresholdIn.value + '%';
    if (!archived) cancel();
  });
})();
</script>
"""
    return _sig_wrap("Slide to Archive — 滑动张力锁定与折叠",
                     "拖动是预览，释放才提交；归档之后，下一行接续原来的空间。",
                     stage, tok) + controls + script


def _sig_returnsgd_titanium(tok):
    # Lab 6: black-titanium 3D card. One normalised pointer (-1..1)
    # drives tilt (rotateY = nx x maxAngle, rotateX = -ny x maxAngle),
    # glare position (percentages), and the lifted content layer.
    # Perspective comes from the stable outer box; the card only rotates.
    stage = """<style>
.rs-titanium { width: 100%; min-height: 300px; background: radial-gradient(ellipse at 50% 28%, #3a403b, #1c211e 75%); border-radius: 8px; display: flex; align-items: center; justify-content: center; }
.rs-titanium-perspective { width: min(360px, 90%); aspect-ratio: 1.63; perspective: 900px; touch-action: pan-y; }
.rs-titanium-card { width: 100%; height: 100%; position: relative; transform-style: preserve-3d; border-radius: 17px; background: linear-gradient(140deg, #363b3a, #141819 43%, #252a2a 70%, #101415); border: 1px solid #6d7771; box-shadow: 0 25px 35px rgba(0,0,0,.45), inset 0 1px 1px rgba(210,223,208,.33); overflow: hidden; }
.rs-titanium-grain { position: absolute; inset: 0; opacity: .21; background: repeating-linear-gradient(105deg, transparent 0 2px, rgba(166,182,164,.15) 2px 3px); pointer-events: none; }
.rs-titanium-glare { position: absolute; inset: -1px; pointer-events: none; background: radial-gradient(ellipse at var(--rs-light-x, 50%) var(--rs-light-y, 35%), rgba(230,240,224,var(--rs-light-alpha,.32)), transparent 62%); mix-blend-mode: screen; }
.rs-titanium-content { position: relative; z-index: 1; padding: 23px; height: 100%; display: flex; flex-direction: column; color: #e6eadd; transform: translateZ(18px); pointer-events: none; }
.rs-card-top { display: flex; justify-content: space-between; gap: 12px; font: 9px/1.4 Consolas, monospace; letter-spacing: .1em; color: #b8c4b3; }
.rs-titanium-mark { font-size: 57px; line-height: 1; color: #d6dfcb; margin: auto 0; filter: drop-shadow(0 1px 0 rgba(255,255,255,.2)); }
.rs-card-bottom { display: flex; justify-content: space-between; gap: 15px; align-items: end; }
.rs-card-bottom small { display: block; font-size: 9px; color: #b0bda7; margin-bottom: 4px; }
.rs-card-bottom strong { font-size: 20px; font-weight: 450; letter-spacing: -.025em; }
.rs-card-bottom > span { font-size: 26px; color: #a7b69e; }
@media (prefers-reduced-motion: reduce) { html:not([data-motion="full"]) .rs-titanium-card { transform: none !important; } }
html[data-motion="off"] .rs-titanium-card { transform: none !important; }
</style>
<div class="rs-titanium" id="rs-titanium-area"><div class="rs-titanium-perspective" id="rs-titanium-perspective"><div class="rs-titanium-card" id="rs-titanium-card" tabindex="0" role="img" aria-label="黑钛材质设计通行证，方向键可改变倾角"><div class="rs-titanium-grain" aria-hidden="true"></div><div class="rs-titanium-glare" aria-hidden="true"></div><div class="rs-titanium-content"><div class="rs-card-top"><span>FIELDNOTES®</span><span>DESIGN PASS</span></div><span class="rs-titanium-mark" aria-hidden="true">&#10035;</span><div class="rs-card-bottom"><div><small>材质练习 / 钛黑</small><strong>Crafted to feel.</strong></div><span aria-hidden="true">&#8984;</span></div></div></div></div></div>"""
    controls = _rs_controls(tok, """    <div class="rs-row"><label for="rs-titanium-angle">最大倾角</label><output id="rs-titanium-angle-value">12°</output></div>
    <input id="rs-titanium-angle" type="range" min="3" max="24" value="12">
    <div class="rs-row"><label for="rs-titanium-light">高光强度</label><output id="rs-titanium-light-value">0.32</output></div>
    <input id="rs-titanium-light" type="range" min="10" max="60" value="32">
    <div class="rs-btns"><button id="rs-titanium-demo" class="rs-btn" type="button">演示光线扫过</button><button id="rs-titanium-reset" class="rs-reset" type="button">回到正面</button></div>
    <p class="rs-status" id="rs-titanium-status" role="status">局部高光跟随指针；键盘方向键可逐步倾斜。</p>
    <p class="rs-note">优秀示例：轻倾角、局部高光、稳定字形，共享一个空间模型。</p>""")
    script = """<script>
""" + PHYS_SPRING + """
(function () {
  var area = document.getElementById('rs-titanium-area');
  var box = document.getElementById('rs-titanium-perspective');
  var card = document.getElementById('rs-titanium-card');
  var angleIn = document.getElementById('rs-titanium-angle');
  var lightIn = document.getElementById('rs-titanium-light');
  var status = document.getElementById('rs-titanium-status');
  var demoBtn = document.getElementById('rs-titanium-demo');
  var resetBtn = document.getElementById('rs-titanium-reset');
  var x = 0, y = 0, demoTimers = [];
  var spring = rsSpring(2, function (v) {
    var angle = Number(angleIn.value);
    card.style.transform = 'rotateX(' + (-v[1] * angle) + 'deg) rotateY(' + (v[0] * angle) + 'deg)';
    card.style.setProperty('--rs-light-x', (v[0] + 1) * 50 + '%');
    card.style.setProperty('--rs-light-y', (v[1] + 1) * 50 + '%');
    card.style.setProperty('--rs-light-alpha', Number(lightIn.value) / 100);
  });
  function input(nx, ny) {
    x = rsClamp(nx, -1, 1); y = rsClamp(ny, -1, 1);
    spring.set(rsReduced() ? [0, 0] : [x, y]);
  }
  function reset() { input(0, 0); }
  function cancelDemo() { demoTimers.forEach(clearTimeout); demoTimers = []; }
  area.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    cancelDemo();
    var b = box.getBoundingClientRect();
    input((e.clientX - b.left) / b.width * 2 - 1, (e.clientY - b.top) / b.height * 2 - 1);
  });
  area.addEventListener('pointerdown', function (e) {
    if (e.pointerType === 'mouse') return;
    cancelDemo();
    var b = box.getBoundingClientRect();
    input((e.clientX - b.left) / b.width * 2 - 1, (e.clientY - b.top) / b.height * 2 - 1);
  });
  ['pointerleave', 'pointercancel'].forEach(function (t) {
    area.addEventListener(t, function () { cancelDemo(); reset(); });
  });
  card.addEventListener('keydown', function (e) {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home'].indexOf(e.key) === -1) return;
    e.preventDefault(); cancelDemo();
    if (e.key === 'Home') reset();
    else input(x + (e.key === 'ArrowRight' ? .25 : e.key === 'ArrowLeft' ? -.25 : 0),
               y + (e.key === 'ArrowDown' ? .25 : e.key === 'ArrowUp' ? -.25 : 0));
    status.textContent = '当前倾斜坐标：' + x.toFixed(2) + ' / ' + y.toFixed(2) + '。按 Home 回到正面。';
  });
  card.addEventListener('blur', reset);
  angleIn.addEventListener('input', function () {
    document.getElementById('rs-titanium-angle-value').textContent = angleIn.value + '°';
    input(x, y);
  });
  lightIn.addEventListener('input', function () {
    document.getElementById('rs-titanium-light-value').textContent = (Number(lightIn.value) / 100).toFixed(2);
    input(x, y);
  });
  resetBtn.addEventListener('click', function () { cancelDemo(); reset(); });
  demoBtn.addEventListener('click', function () {
    cancelDemo();
    if (rsReduced()) { reset(); return; }
    demoTimers = [
      setTimeout(function () { input(-.7, -.5); }, 0),
      setTimeout(function () { input(.7, -.5); }, 400),
      setTimeout(function () { input(.7, .5); }, 800),
      setTimeout(function () { input(-.7, .5); }, 1200),
      setTimeout(reset, 1600)
    ];
  });
})();
</script>
"""
    return _sig_wrap("Titanium Card — 黑钛 3D 反光卡片",
                     "同一指针坐标，驱动卡面倾角、镜面高光与内部的深度层次。",
                     stage, tok) + controls + script


_PANACHE_DARK = {
    "paper": "#222223", "sheet": "#2B2A2B", "ink": "#F1ECE3",
    "muted": "#C0BAB2", "plum": "#D4B9D6", "leaf": "#C0CEB4",
    "gilt": "#95866C", "line": "#504B4B", "wash": "#292829",
}


def _panache_wave_d(width=360, height=20):
    """NouveauWaveDivider path: 120px period, alternating up/down cubics."""
    mid = height / 2.0
    amp = min(8.0, mid * 0.65)
    off = amp * 1.33
    parts = ["M 0 %g" % mid]
    x = 0.0
    while x < width:
        parts.append("C %g %g, %g %g, %g %g" % (x + 20, mid - off, x + 40, mid - off, x + 60, mid))
        parts.append("C %g %g, %g %g, %g %g" % (x + 80, mid + off, x + 100, mid + off, x + 120, mid))
        x += 120
    return " ".join(parts)


def _panache_blossom():
    """Five-petal blossom: petals follow --pn-seed, gold centre follows --pn-gold."""
    petals = "".join(
        '<ellipse cx="0" cy="-4" rx="2.6" ry="8" fill="var(--pn-seed)" transform="rotate(%d)"/>' % (i * 72)
        for i in range(5)
    )
    return ('<svg class="pn-blossom" viewBox="-12 -12 24 24" width="24" height="24" aria-hidden="true">'
            '<g>' + petals +
            '<circle cx="0" cy="0" r="2" fill="var(--pn-gold)"/></g></svg>')


def _panache_specimen(tok, key, seed, secondary, dark_seed, dark_secondary,
                      title, note, heading, line1, line2):
    dark = _PANACHE_DARK
    d_seed = dark_seed or ("color-mix(in srgb, %s 35%%, %s)" % (seed, dark["ink"]))
    d_secondary = dark_secondary or ("color-mix(in srgb, %s 35%%, %s)" % (secondary, dark["ink"]))
    dark_note = ""
    if not dark_seed:
        dark_note = ('<p class="pn-note">深色主色由种子色经 Material 色阶推导，仓库无固定十六进制值；'
                     '深色演示按深色墨色提亮种子色以保可读性，纸面与墨色取自 atelier.css。</p>')
    swatch_data_attr = ""
    if dark_seed:
        swatch_data_attr = (' data-light-seed="%s" data-light-sec="%s" '
                            'data-dark-seed="%s" data-dark-sec="%s"') % (seed, secondary, dark_seed, dark_secondary)
    stage = """<style>
.sig-stage.pn-stage-free { max-width: 560px; width: 100%; aspect-ratio: auto; overflow: visible; padding: 0 !important; background: transparent !important; border-radius: 0 !important; display: block; }
.pn-spec { --pn-paper: #F8F5EB; --pn-sheet: #FFFDF7; --pn-ink: #2D2928; --pn-muted: #625D58; --pn-line: #D6CFC5; --pn-seed: """ + seed + """; --pn-secondary: """ + secondary + """; --pn-gold: #C9A227; --pn-gilt: #B6A178; --pn-plum: #644B65; background: var(--pn-paper); border: 1px solid var(--pn-line); border-radius: 20px; padding: 20px; text-align: center; }
.pn-spec[data-dark="true"] { --pn-paper: """ + dark["paper"] + """; --pn-sheet: """ + dark["sheet"] + """; --pn-ink: """ + dark["ink"] + """; --pn-muted: """ + dark["muted"] + """; --pn-line: """ + dark["line"] + """; --pn-seed: """ + d_seed + """; --pn-secondary: """ + d_secondary + """; --pn-gilt: """ + dark["gilt"] + """; --pn-plum: """ + dark["plum"] + """; }
.pn-sheet { background: var(--pn-sheet); border: 1px solid var(--pn-line); border-radius: 32px; padding: 28px 24px; max-width: 520px; margin: 0 auto; }
.pn-sheet h3 { font-family: "Playfair Display", Georgia, "Songti SC", serif; font-size: 36px; line-height: 1.25; font-weight: 700; color: var(--pn-seed); margin: 0 0 8px; }
.pn-sheet p { font-family: Georgia, "Songti SC", "Noto Serif CJK SC", serif; font-size: 17px; line-height: 1.8; color: var(--pn-ink); margin: 0; }
.pn-wave { position: relative; height: 20px; margin: 20px auto 4px; max-width: 360px; }
.pn-wave svg.pn-wave-line { display: block; width: 100%; height: 20px; }
.pn-wave .pn-blossom { position: absolute; left: 50%; top: 50%; transform: translate(-50%, -50%); }
.pn-swatches { display: flex; flex-wrap: wrap; gap: 8px 18px; justify-content: center; margin-top: 18px; font-size: 12px; color: var(--pn-muted); }
.pn-swatches .pn-dot { display: inline-block; width: 14px; height: 14px; border-radius: 50%; vertical-align: -2px; margin-right: 6px; border: 1px solid var(--pn-line); }
.pn-toggle { margin-top: 18px; font-size: 13px; padding: 8px 16px; border-radius: 9999px; border: 1px solid var(--pn-line); background: var(--pn-sheet); color: var(--pn-ink); cursor: pointer; font-family: inherit; }
.pn-toggle:focus-visible { outline: 2px solid var(--pn-plum); outline-offset: 2px; }
.pn-note { font-size: 12px; color: var(--pn-muted); margin-top: 12px; line-height: 1.5; }
@media (max-width: 480px) { .pn-spec { padding: 14px; } .pn-sheet { padding: 22px 16px; border-radius: 24px; } .pn-sheet h3 { font-size: 30px; } }
</style>
<div class="pn-spec" id="pn-spec-""" + key + """" data-dark="false">
  <div class="pn-sheet">
    <h3>""" + heading + """</h3>
    <p>""" + line1 + """<br>""" + line2 + """</p>
    <div class="pn-wave"><svg class="pn-wave-line" viewBox="0 0 360 20" aria-hidden="true"><path d=\"""" + _panache_wave_d() + """\" fill="none" stroke="var(--pn-gilt)" stroke-width="1.5"/></svg>""" + _panache_blossom() + """</div>
    <div class="pn-swatches" id="pn-swatches-""" + key + """\"""" + swatch_data_attr + """><span><span class="pn-dot" style="background: var(--pn-seed)"></span><span class="pn-sw-seed">种子 """ + seed + """</span></span><span><span class="pn-dot" style="background: var(--pn-secondary)"></span><span class="pn-sw-sec">次要 """ + secondary + """</span></span><span><span class="pn-dot" style="background: var(--pn-gold)"></span>金 #C9A227</span></div>
    <button id="pn-toggle-""" + key + """" class="pn-toggle" type="button" aria-pressed="false">切到深色</button>
    """ + dark_note + """
  </div>
</div>"""
    script = """<script>
(function () {
  var spec = document.getElementById('pn-spec-""" + key + """');
  var btn = document.getElementById('pn-toggle-""" + key + """');
  var sw = document.getElementById('pn-swatches-""" + key + """');
  btn.addEventListener('click', function () {
    var dark = spec.getAttribute('data-dark') !== 'true';
    spec.setAttribute('data-dark', String(dark));
    btn.setAttribute('aria-pressed', String(dark));
    btn.textContent = dark ? '切回浅色' : '切到深色';
    if (sw && sw.dataset.darkSeed) {
      sw.querySelector('.pn-sw-seed').textContent = '种子 ' + (dark ? sw.dataset.darkSeed : sw.dataset.lightSeed);
      sw.querySelector('.pn-sw-sec').textContent = '次要 ' + (dark ? sw.dataset.darkSec : sw.dataset.lightSec);
    }
  });
})();
</script>
"""
    return _sig_wrap(title, note, stage, tok).replace('class="sig-stage"', 'class="sig-stage pn-stage-free"', 1) + script


def _sig_panache_iris(tok):
    return _panache_specimen(
        tok, "iris", "#8B6DB5", "#2D5016", "#C8BAFF", "#BDCAAB",
        "Panache Iris — 鸢尾",
        "Art Nouveau workbench in wisteria: ivory paper, one wave divider, seed on small elements only.",
        "紫藤花开", "墨落纸上，字字有声。", "春天把信写在花瓣上。")


def _sig_panache_celadon(tok):
    return _panache_specimen(
        tok, "celadon", "#27665D", "#A28247", "", "",
        "Panache Celadon — 青瓷",
        "Deep green seed on the same ivory paper: the palette changes the temperature, nothing else moves.",
        "青瓷", "雨停了，天是青瓷色。", "一盏清茶，半页闲诗。")


def _sig_panache_coral(tok):
    return _panache_specimen(
        tok, "coral", "#924E56", "#597C70", "", "",
        "Panache Coral Rose — 珊瑚玫瑰",
        "Dusty rose seed on the same ivory paper: warm and soft, still one wave and one blossom.",
        "珊瑚玫瑰", "落日把花染成蔷薇色。", "信纸很软，字很轻。")


def _sig_panache_paper(tok):
    # Paper and ink: four templates (blank/ruled/grid/dots) and four ink
    # parameters with the repo's own defaults and ranges
    # (render_parameter.dart): opacity 100 (0-100), thickness 0 (-2..+2),
    # softness 0 (0-2), ink variation sigma 30. Thickness drives the
    # demo's font-weight (400 + 50 per step) as the visible proxy for
    # stroke weight; softness drives a static blur (same pattern as the
    # returnsgd softness slider); variation jitters per-character opacity
    # with a fixed seed so the page is stable. Wobble is static per-word
    # rotation, never animated.
    words1 = ["纸上有横线，", "字沿着线走。"]
    words2 = ["墨有一点抖，", "才像人写过。"]
    specimen = ["一笔一画，纸墨相映。"]
    def wobble(words, start_idx=0):
        out = []
        i = start_idx
        for w in words:
            for ch in w:
                rot = 0.5 if i % 2 == 0 else -0.5
                out.append('<span style="display: inline-block; transform: rotate(%sdeg);">%s</span>' % (rot, ch))
                i += 1
        return "".join(out)
    stage = """<style>
.sig-stage.pn-stage-free { max-width: 560px; width: 100%; aspect-ratio: auto; overflow: visible; padding: 0 !important; background: transparent !important; border-radius: 0 !important; display: block; }
.pn-paper { --pn-paper: #F8F5EB; --pn-sheet: #FFFDF7; --pn-ink: #2D2928; --pn-muted: #625D58; --pn-line: #D6CFC5; --pn-gilt: #B6A178; --pn-plum: #644B65; background: var(--pn-paper); border: 1px solid var(--pn-line); border-radius: 20px; padding: 20px; text-align: center; }
.pn-paper[data-dark="true"] { --pn-paper: #222223; --pn-sheet: #2B2A2B; --pn-ink: #F1ECE3; --pn-muted: #C0BAB2; --pn-line: #504B4B; --pn-gilt: #95866C; --pn-plum: #D4B9D6; }
.pn-paper-sheet { background: var(--pn-sheet); border: 1px solid var(--pn-line); border-radius: 24px; padding: 24px 20px; max-width: 520px; margin: 0 auto; text-align: left; }
.pn-paper-tabs { display: flex; gap: 8px; flex-wrap: wrap; margin-bottom: 16px; }
.pn-paper-tabs button { font-size: 13px; padding: 6px 14px; border-radius: 9999px; border: 1px solid var(--pn-line); background: transparent; color: var(--pn-muted); cursor: pointer; font-family: inherit; }
.pn-paper-tabs button[aria-pressed="true"] { background: var(--pn-sheet); border-color: var(--pn-gilt); color: var(--pn-ink); font-weight: 700; }
.pn-paper-tabs button:focus-visible, .pn-paper-toggle:focus-visible { outline: 2px solid var(--pn-plum); outline-offset: 2px; }
.pn-ink-lines, .pn-spec-sample { font-family: Georgia, "Songti SC", "Noto Serif CJK SC", serif; font-size: 17px; line-height: 32px; color: var(--pn-ink); padding: 0 4px; }
.pn-ruled { background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 31px, var(--pn-line) 31px, var(--pn-line) 32px); }
.pn-grid { background-image: linear-gradient(var(--pn-line) 1px, transparent 1px), linear-gradient(90deg, var(--pn-line) 1px, transparent 1px); background-size: 24px 32px; }
.pn-dots { background-image: radial-gradient(circle, var(--pn-line) 1.2px, transparent 1.4px); background-size: 24px 32px; }
.pn-ink-lines p, .pn-spec-sample p { margin: 0; }
.pn-specimen-wrap { margin-top: 18px; padding-top: 14px; border-top: 1px solid var(--pn-line); }
.pn-specimen-title { font-size: 12px; color: var(--pn-muted); margin: 0 0 10px; }
.pn-specimen-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
.pn-specimen-cell { background: var(--pn-paper); border: 1px solid var(--pn-line); border-radius: 12px; padding: 8px 10px; }
.pn-specimen-cell small { display: block; font-size: 11px; color: var(--pn-muted); margin-bottom: 4px; }
.pn-specimen-cell .pn-spec-sample { font-size: 14px; line-height: 24px; padding: 0; }
.pn-specimen-cell .pn-ruled { background-image: repeating-linear-gradient(to bottom, transparent 0, transparent 23px, var(--pn-line) 23px, var(--pn-line) 24px); }
.pn-specimen-cell .pn-grid { background-size: 18px 24px; }
.pn-specimen-cell .pn-dots { background-size: 18px 24px; }
.pn-paper-toggle { margin-top: 18px; font-size: 13px; padding: 8px 16px; border-radius: 9999px; border: 1px solid var(--pn-line); background: var(--pn-sheet); color: var(--pn-ink); cursor: pointer; font-family: inherit; }
.pn-paper-note { font-size: 12px; color: var(--pn-muted); margin-top: 12px; line-height: 1.5; }
@media (max-width: 520px) { .pn-paper { padding: 14px; } .pn-paper-sheet { padding: 20px 16px; } .pn-specimen-row { grid-template-columns: 1fr; } }
</style>
<svg width="0" height="0" style="position: absolute;" aria-hidden="true"><defs><filter id="pn-ink-blur" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur id="pn-ink-blur-el" stdDeviation="0"/></filter></defs></svg>
<div class="pn-paper" id="pn-paper" data-dark="false">
  <div class="pn-paper-sheet">
    <div class="pn-paper-tabs" role="group" aria-label="纸张模板">
      <button type="button" data-paper="blank" aria-pressed="false">空白</button>
      <button type="button" data-paper="ruled" aria-pressed="true">横线</button>
      <button type="button" data-paper="grid" aria-pressed="false">方格</button>
      <button type="button" data-paper="dots" aria-pressed="false">点阵</button>
    </div>
    <div class="pn-ink-lines pn-ruled" id="pn-ink-lines">
      <p id="pn-line-1">""" + wobble(words1) + """</p>
      <p id="pn-line-2">""" + wobble(words2, 12) + """</p>
    </div>
    <div class="pn-specimen-wrap">
      <p class="pn-specimen-title">同墨三纸对照（Specimen comparison）</p>
      <div class="pn-specimen-row" id="pn-specimen-row">
        <div class="pn-specimen-cell"><small>横线 Ruled</small><div class="pn-spec-sample pn-ruled"><p>""" + wobble(specimen, 24) + """</p></div></div>
        <div class="pn-specimen-cell"><small>方格 Grid</small><div class="pn-spec-sample pn-grid"><p>""" + wobble(specimen, 34) + """</p></div></div>
        <div class="pn-specimen-cell"><small>点阵 Dots</small><div class="pn-spec-sample pn-dots"><p>""" + wobble(specimen, 44) + """</p></div></div>
      </div>
    </div>
  </div>
  <button id="pn-paper-toggle" class="pn-paper-toggle" type="button" aria-pressed="false">切到深色</button>
  <p class="pn-paper-note">横线纸是默认模板；墨色参数见下方滑块，默认值与仓库一致。</p>
</div>"""
    controls = _rs_controls(tok, """    <div class="rs-row"><label for="pn-ink-opacity">墨色浓淡</label><output id="pn-ink-opacity-value">100</output></div>
    <input id="pn-ink-opacity" type="range" min="0" max="100" value="100">
    <div class="rs-row"><label for="pn-ink-thickness">笔画粗细</label><output id="pn-ink-thickness-value">0</output></div>
    <input id="pn-ink-thickness" type="range" min="-2" max="2" value="0">
    <div class="rs-row"><label for="pn-ink-softness">边缘柔化</label><output id="pn-ink-softness-value">0</output></div>
    <input id="pn-ink-softness" type="range" min="0" max="2" value="0">
    <div class="rs-row"><label for="pn-ink-variation">墨色扰动</label><output id="pn-ink-variation-value">30</output></div>
    <input id="pn-ink-variation" type="range" min="0" max="60" value="30">
    <div class="rs-btns"><button id="pn-ink-reset" class="rs-reset" type="button">恢复默认</button></div>
    <p class="rs-status" id="pn-ink-status" role="status">横线纸，墨色 100，粗细 0，柔化 0，扰动 30。</p>
    <p class="rs-note">粗细在演示里对应字重（400 加每档 50），柔化是静态模糊，扰动是每字不透明度的抖动——三者都是演示的可见替代，仓库里的墨是引擎画的。</p>""")
    script = """<script>
(function () {
  var root = document.getElementById('pn-paper');
  var lines = document.getElementById('pn-ink-lines');
  var specSamples = document.querySelectorAll('.pn-spec-sample');
  var toggle = document.getElementById('pn-paper-toggle');
  var opacity = document.getElementById('pn-ink-opacity');
  var thickness = document.getElementById('pn-ink-thickness');
  var softness = document.getElementById('pn-ink-softness');
  var variation = document.getElementById('pn-ink-variation');
  var reset = document.getElementById('pn-ink-reset');
  var status = document.getElementById('pn-ink-status');
  var blur = document.getElementById('pn-ink-blur-el');
  var paperName = { blank: '空白', ruled: '横线', grid: '方格', dots: '点阵' };
  var currentPaper = 'ruled';
  function mulberry32(a) {
    return function () {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      var t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function applyInk() {
    var op = Number(opacity.value) / 100;
    var th = Number(thickness.value);
    var so = Number(softness.value);
    var va = Number(variation.value);
    var rng = mulberry32(20261206);
    var filterVal = so > 0 ? 'url(#pn-ink-blur)' : 'none';
    blur.setAttribute('stdDeviation', so);
    var targets = [lines].concat(Array.prototype.slice.call(specSamples));
    targets.forEach(function (box) {
      box.style.opacity = op;
      box.style.fontWeight = 400 + th * 50;
      box.style.filter = filterVal;
      box.querySelectorAll('span').forEach(function (c) {
        var jitter = 1 + (rng() - 0.5) * 2 * va / 100;
        c.style.opacity = Math.max(0.35, Math.min(1, jitter)).toFixed(2);
      });
    });
    document.getElementById('pn-ink-opacity-value').textContent = opacity.value;
    document.getElementById('pn-ink-thickness-value').textContent = thickness.value;
    document.getElementById('pn-ink-softness-value').textContent = softness.value;
    document.getElementById('pn-ink-variation-value').textContent = variation.value;
    status.textContent = paperName[currentPaper] + '纸，墨色 ' + opacity.value + '，粗细 ' + thickness.value + '，柔化 ' + softness.value + '，扰动 ' + variation.value + '。';
  }
  document.querySelectorAll('.pn-paper-tabs button').forEach(function (btn) {
    btn.addEventListener('click', function () {
      currentPaper = btn.getAttribute('data-paper');
      document.querySelectorAll('.pn-paper-tabs button').forEach(function (b) {
        b.setAttribute('aria-pressed', String(b === btn));
      });
      lines.className = 'pn-ink-lines' + (currentPaper === 'blank' ? '' : ' pn-' + currentPaper);
      applyInk();
    });
  });
  toggle.addEventListener('click', function () {
    var dark = root.getAttribute('data-dark') !== 'true';
    root.setAttribute('data-dark', String(dark));
    toggle.setAttribute('aria-pressed', String(dark));
    toggle.textContent = dark ? '切回浅色' : '切到深色';
  });
  [opacity, thickness, softness, variation].forEach(function (el) {
    el.addEventListener('input', applyInk);
  });
  reset.addEventListener('click', function () {
    opacity.value = '100'; thickness.value = '0'; softness.value = '0'; variation.value = '30';
    applyInk();
  });
  applyInk();
})();
</script>
"""
    return _sig_wrap("Panache Paper and Ink — 纸与墨",
                     "四种纸模板，四组墨参数与三纸对照：纸定节奏，墨跟纸走。",
                     stage, tok).replace('class="sig-stage"', 'class="sig-stage pn-stage-free"', 1) + controls + script

SIGNATURES = {
    "returnsgd-liquid-fusion": _sig_returnsgd_liquid,
    "returnsgd-rubber-slider": _sig_returnsgd_rubber,
    "returnsgd-magnetic-button": _sig_returnsgd_magnetic,
    "returnsgd-gaussian-dock": _sig_returnsgd_dock,
    "returnsgd-slide-archive": _sig_returnsgd_archive,
    "returnsgd-titanium-card": _sig_returnsgd_titanium,
    "panache-iris": _sig_panache_iris,
    "panache-celadon": _sig_panache_celadon,
    "panache-coral-rose": _sig_panache_coral,
    "panache-paper-ink": _sig_panache_paper,
}
