"""Guanmo UI Moments (04 & 05) signature builders and physics helpers."""

from string import Template


GM_SPRING = "cubic-bezier(0.3, 1.45, 0.5, 1)"


GM_EASE = "cubic-bezier(0.16, 1, 0.3, 1)"


GM_PRESS_EASE = "cubic-bezier(0.2, 0.8, 0.2, 1)"


GM_RETURN_EASE = "cubic-bezier(0.2, 0.9, 0.34, 1.16)"


GM_PHYSICS = """
<script>
var GM = (function () {
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function rubberBand(value, min, max, limit) {
    limit = limit || 28;
    var edge = clamp(value, min, max);
    var excess = (value - edge) * 0.35;
    return edge + excess / (1 + Math.abs(excess) / limit);
  }
  function springValue(initial, paint, motionEnabled) {
    var value = initial;
    var frame = 0;
    function stop() { cancelAnimationFrame(frame); frame = 0; }
    function set(next) { stop(); value = next; paint(value); }
    function to(target, velocity) {
      velocity = velocity || [];
      stop();
      if (!motionEnabled()) return set(target);
      var from = value;
      var start = performance.now();
      function tick(now) {
        var time = Math.max(0, now - start) / 1000;
        if (!motionEnabled() || time >= 0.48) return set(target);
        var decay = Math.exp(-15 * time);
        var cos = Math.cos(13 * time), sin = Math.sin(13 * time);
        value = target.map(function (end, index) {
          var distance = from[index] - end;
          var speed = clamp(velocity[index] || 0, -1100, 1100);
          return end + decay * (distance * cos + (speed + 15 * distance) / 13 * sin);
        });
        paint(value);
        frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }
    return { get value() { return value; }, set: set, to: to, stop: stop };
  }
  function vibrateOnTouch(event) {
    if (event && event.pointerType === 'touch' && navigator.vibrate) navigator.vibrate(10);
  }
  function motionEnabled() {
    return window.__dvMotionMuted ? !window.__dvMotionMuted()
      : !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }
  function bindDrag(handle, opts) {
    var view = handle.ownerDocument.defaultView;
    var doc = handle.ownerDocument;
    var start = opts.start, move = opts.move, end = opts.end;
    var horizontal = !!opts.horizontal, native = !!opts.native;
    var active;
    handle.addEventListener('pointerdown', function (event) {
      if (active || event.button !== 0 || !event.isPrimary || event.ctrlKey) return;
      var listeners = new AbortController();
      var options = { signal: listeners.signal, capture: true };
      var origin = event;
      var pendingTouch = horizontal && event.pointerType === 'touch' && !native;
      var started = false;
      var samples = [{ x: event.clientX, y: event.clientY, time: event.timeStamp }];
      active = listeners;
      function begin() {
        if (start && start(origin) === false) return false;
        started = true;
        handle.dataset.pointerActive = '';
        if (!native) {
          handle.focus({ preventScroll: true });
          handle.setPointerCapture(origin.pointerId);
        }
        return true;
      }
      function finish(event, released) {
        if (active !== listeners) return;
        active = undefined;
        listeners.abort();
        if (!started) return;
        delete handle.dataset.pointerActive;
        if (!native && handle.hasPointerCapture(origin.pointerId)) handle.releasePointerCapture(origin.pointerId);
        var last = samples[samples.length - 1], first = samples[0];
        var age = released ? event.timeStamp - last.time : Infinity;
        var seconds = Math.max(0.008, (last.time - first.time) / 1000);
        var weight = Math.max(0, 1 - age / 100);
        if (end) end(event, {
          released: released,
          vx: (last.x - first.x) * weight / seconds,
          vy: (last.y - first.y) * weight / seconds
        });
      }
      if (!pendingTouch && !begin()) return finish(event);
      if (!native && event.pointerType === 'mouse') event.preventDefault();
      view.addEventListener('pointermove', function (event) {
        if (event.pointerId !== origin.pointerId) return;
        if (event.pointerType === 'mouse' && !(event.buttons & 1)) return finish(event);
        if (!started) {
          var x = Math.abs(event.clientX - origin.clientX);
          var y = Math.abs(event.clientY - origin.clientY);
          if (y >= 7 && y >= x) return finish(event);
          if (x < 7 || x <= y) return;
          if (!begin()) return finish(event);
        }
        var point = { x: event.clientX, y: event.clientY, time: event.timeStamp };
        samples.push(point);
        while (samples.length > 2 && point.time - samples[1].time >= 100) samples.shift();
        if (move) move(event);
      }, options);
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (type) {
        view.addEventListener(type, function (event) {
          if (event.pointerId !== origin.pointerId) return;
          if (type === 'lostpointercapture' && event.composedPath()[0] !== handle) return;
          finish(event, type === 'pointerup');
        }, options);
      });
      ['contextmenu', 'blur', 'pagehide'].forEach(function (type) {
        view.addEventListener(type, function (event) { finish(event); }, { signal: listeners.signal, capture: type === 'contextmenu' });
      });
      doc.addEventListener('visibilitychange', function (event) { finish(event); }, options);
    });
  }
  return { clamp: clamp, rubberBand: rubberBand, springValue: springValue,
           bindDrag: bindDrag, vibrateOnTouch: vibrateOnTouch,
           motionEnabled: motionEnabled };
})();
</script>
"""


def _sig_gm_wrap(title, note, inner, tok):
    """Guanmo signature section: a grid of 220px stages with captions."""
    return Template("""  <section>
    <h2>Signature: $title</h2>
    <p style="color: $dim; font-size: 14px; margin: 0 0 16px;">$note</p>
    <div class="sig-gm-grid">$inner</div>
  </section>
""").substitute(title=title, note=note, inner=inner, dim=tok["dim"])


def _sig_guanmo_04(tok):
    el = tok["element"]
    faint = tok["faint"]
    dim = tok["dim"]
    card = tok["card"]
    bg = tok["bg"]
    tcol = tok["text_on_card"]
    cells = []

    def cell(title, caption, widget, delay, io=False, cell_id=None):
        attrs = ''
        if cell_id:
            attrs += f' id="{cell_id}"'
        if io:
            attrs += ' data-io=""'
        cells.append(
            f'<div class="gm-cell"{attrs} style="animation-delay: {delay}s">'
            f'<div class="gm-stage">{widget}</div>'
            f'<div class="gm-cap"><h3>{title}</h3><p>{caption}</p></div></div>')

    # 1. Download Ring (actions.html, verbatim logic)
    cell("Download Ring", "Tap to download", """<button class="gm-pill gm-dl" type="button" data-state="idle">
      <span class="gm-dl-label"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v10m0 0-4-4m4 4 4-4M4 16.5h12"/></svg>Download</span>
      <svg class="gm-dl-ring" viewBox="0 0 32 32" aria-hidden="true"><circle class="gm-track" cx="16" cy="16" r="13"/><circle class="gm-bar" cx="16" cy="16" r="13"/></svg>
      <svg class="gm-dl-check" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8"/></svg>
    </button><span class="sr-only" id="gm-dl-status" aria-live="polite"></span>""", 0, cell_id="gm-cell-dl")

    # 2. Paper Plane (actions.html, verbatim flight)
    cell("Paper Plane", "Tap to send", """<button class="gm-pill gm-send" type="button">
      <span class="gm-send-plane" aria-hidden="true"><svg viewBox="0 0 20 20"><path d="M17.5 2.5 9 11M17.5 2.5l-5 15-3.5-6.5L2.5 7.5l15-5Z"/></svg></span>
      <span class="gm-swap"><span>Send</span><span aria-hidden="true">Sent</span></span>
    </button><span class="sr-only" id="gm-send-status" aria-live="polite"></span>""", 0.2)

    # 3. Swipe Confirm (gestures.html, verbatim logic)
    cell("Swipe Confirm", "Drag to the end", """<div class="gm-swipe" style="--x:0">
      <span class="gm-swipe-hint" aria-hidden="true"><span>Slide to confirm</span><i style="--n:0"></i><i style="--n:1"></i><i style="--n:2"></i></span>
      <button class="gm-swipe-knob" type="button" aria-label="Confirm"><svg class="gm-go" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12m-4-4 4 4-4 4"/></svg><svg class="gm-done" viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10.5l3.5 3.5 7.5-8"/></svg></button>
      <span class="sr-only" id="gm-swipe-status" aria-live="polite"></span>
    </div>""", 0.4)

    # 4. Bookmark (video-frame approximation; no repo sample exists)
    cell("Bookmark", "Tap to save", """<div class="gm-book" id="gm-book" role="button" tabindex="0" aria-label="Bookmark" aria-pressed="false"></div>""", 0)

    # 5. Stroke Checklist (inputs.html, verbatim CSS behaviour)
    cell("Checklist", "Check to finish", """<fieldset class="gm-todo"><legend class="sr-only">Today</legend>
      <label><input type="checkbox"><span class="gm-box"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg></span><span class="gm-text">Pack the bag</span></label>
      <label><input type="checkbox" checked><span class="gm-box"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg></span><span class="gm-text">Book the ticket</span></label>
      <label><input type="checkbox"><span class="gm-box"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg></span><span class="gm-text">Set the alarm</span></label>
    </fieldset>""", 0.2)

    # 6. Elastic String (gestures.html, verbatim logic)
    cell("Elastic String", "Pluck it", """<div class="gm-string" tabindex="0" role="img" aria-label="Elastic string: drag it and let go, or press Space to pluck">
      <svg viewBox="0 0 220 120" aria-hidden="true"><path d="M14 60 Q110 60 206 60"/><circle cx="14" cy="60" r="5"/><circle cx="206" cy="60" r="5"/></svg>
    </div>""", 0.4)

    # 7. Domino Row (gestures.html, verbatim)
    domino_bars = "".join(f'<i style="--n:{i}"></i>' for i in range(7))
    cell("Domino Row", "Tap to topple", f"""<button class="gm-domino" type="button" aria-pressed="false" aria-label="Domino row: tap to topple">{domino_bars}</button>""", 0, io=True)

    # 8. Jelly Cube (visual.html, verbatim logic)
    cell("Jelly Cube", "Drag or use arrow keys", """<button class="gm-jelly" type="button" aria-label="Jelly cube: drag or use arrow keys">
      <span class="gm-jelly-cube"><span class="gm-jelly-surface"></span></span>
    </button>""", 0.2, io=True)

    # 9. Odometer Stepper (index.html, verbatim roll logic)
    cell("Odometer", "Tap or hold", """<div class="gm-stepper">
      <button class="gm-step" type="button" data-step="-1" aria-label="Decrease"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9"/></svg></button>
      <div class="gm-reels" role="spinbutton" tabindex="0" aria-valuemin="0" aria-valuemax="99" aria-valuenow="8">
        <span class="gm-reel" aria-hidden="true"><span class="gm-strip"></span></span>
        <span class="gm-reel" aria-hidden="true"><span class="gm-strip"></span></span>
      </div>
      <button class="gm-step" type="button" data-step="1" aria-label="Increase"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8h9M8 3.5v9"/></svg></button>
    </div>""", 0.4, io=True)

    # 10. Radial Menu (gestures.html, verbatim)
    cell("Radial Menu", "Tap to open", """<div class="gm-radial">
      <div class="gm-radial-items" inert>
        <button type="button" aria-label="Like" style="--n:0"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 16.5s-6-3.7-6-8.2A3.4 3.4 0 0 1 10 6a3.4 3.4 0 0 1 6 2.3c0 4.5-6 8.2-6 8.2Z"/></svg></button>
        <button type="button" aria-label="Save" style="--n:1"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5.5 3.5h9v13l-4.5-3-4.5 3z"/></svg></button>
        <button type="button" aria-label="Share" style="--n:2"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 12.5V3.5m0 0-3.5 3.5M10 3.5l3.5 3.5M4.5 10.5v5h11v-5"/></svg></button>
        <button type="button" aria-label="Delete" style="--n:3"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 6h11M8 6V4h4v2M6 6l.7 10h6.6L14 6"/></svg></button>
      </div>
      <button class="gm-radial-main" type="button" aria-expanded="false" aria-label="Open menu"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 4v12M4 10h12"/></svg></button>
    </div>""", 0, io=True)

    # 11. Snap Grid (gestures.html, verbatim logic)
    snap_cells = "<i></i>" * 9
    cell("Snap Grid", "Drag the tile", f"""<div class="gm-snap" tabindex="0" role="application" aria-label="Snap grid: drag the tile">
      {snap_cells}<span class="gm-snap-tile" aria-hidden="true"></span>
      <span class="sr-only" id="gm-snap-status" aria-live="polite"></span>
    </div>""", 0.2, io=True)

    # 12. Rocker Switch (gestures.html, verbatim)
    cell("Rocker Switch", "Tap to rock", """<button class="gm-rocker" type="button" role="switch" aria-checked="false" aria-label="Rocker switch">
      <span class="gm-rocker-face" aria-hidden="true"><svg class="gm-on" viewBox="0 0 16 16"><path d="M8 3v10"/></svg><svg class="gm-off" viewBox="0 0 16 16"><circle cx="8" cy="8" r="5"/></svg></span>
    </button>""", 0.4, io=True)


    # 13. Bloom Toggle (visual.html, verbatim logic; reused from ep05)
    cell("Bloom Toggle", "Tap to bloom", """<button class="gm-bloom" type="button" role="switch" aria-checked="false" aria-label="Bloom toggle"></button><span class="sr-only" id="gm-bloom-status" aria-live="polite"></span>""", 0)

    # 14. Merge Drops (visual.html, verbatim gooey logic)
    cell("Merge Drops", "Drag it closer", """<div class="gm-drops" tabindex="0" role="img" aria-label="Merge drops: drag the small drop into the big one and they merge">
      <svg viewBox="0 0 210 140" aria-hidden="true"><defs><filter id="gm-goo"><feGaussianBlur in="SourceGraphic" stdDeviation="7"/><feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/></filter></defs><g filter="url(#gm-goo)"><circle class="gm-big" cx="78" cy="70" r="30"/><circle class="gm-small" cx="150" cy="70" r="17"/></g></svg>
    </div><span class="sr-only" id="gm-drops-status" aria-live="polite"></span>""", 0.2)

    # 15. Detent Dial (index.html, verbatim logic)
    cell("Detent Dial", "Drag to turn", """<div class="gm-dial" style="--turn:-27deg">
      <div class="gm-dial-ticks" aria-hidden="true"></div>
      <div class="gm-dial-knob" role="slider" tabindex="0" aria-label="Detent dial" aria-valuemin="0" aria-valuemax="10" aria-valuenow="4"><span class="gm-dial-notch" aria-hidden="true"></span></div>
      <output class="gm-dial-value" aria-hidden="true">4</output>
    </div><span class="sr-only" id="gm-dial-status" aria-live="polite"></span>""", 0.4)

    # 16. Pebble Rating (inputs.html, verbatim logic)
    cell("Pebble Rating", "Tap to rate", """<fieldset class="gm-pebbles"><legend class="sr-only">Rating</legend>
      <div class="gm-pebble-row">
        <input type="radio" name="gm-pebble" id="gm-pebble-5" value="5"><label for="gm-pebble-5" title="Great"><span class="sr-only">5 of 5</span></label>
        <input type="radio" name="gm-pebble" id="gm-pebble-4" value="4" checked><label for="gm-pebble-4" title="Good"><span class="sr-only">4 of 5</span></label>
        <input type="radio" name="gm-pebble" id="gm-pebble-3" value="3"><label for="gm-pebble-3" title="Okay"><span class="sr-only">3 of 5</span></label>
        <input type="radio" name="gm-pebble" id="gm-pebble-2" value="2"><label for="gm-pebble-2" title="Poor"><span class="sr-only">2 of 5</span></label>
        <input type="radio" name="gm-pebble" id="gm-pebble-1" value="1"><label for="gm-pebble-1" title="Bad"><span class="sr-only">1 of 5</span></label>
      </div>
      <p class="gm-pebble-word" aria-live="polite">4 / 5 · Good</p>
    </fieldset>""", 0)

    # 17. Ripple Pad (visual.html, verbatim logic; reused from ep05)
    cell("Ripple Pad", "Tap or hold", """<div class="gm-ripples" tabindex="0" role="button" aria-label="Ripple pad: tap to make ripples; hold longer for bigger ones"></div>""", 0.2)

    # 18. Leaf Tabs (index.html, verbatim logic)
    cell("Leaf Tabs", "Switch range", """<div class="gm-leafs">
      <div class="gm-tabs" role="tablist" aria-label="Leaf tabs">
        <span class="gm-tab-leaf" aria-hidden="true"></span>
        <button type="button" role="tab" aria-selected="false" tabindex="-1" aria-controls="gm-leaf-panel">D</button>
        <button type="button" role="tab" aria-selected="true" aria-controls="gm-leaf-panel">W</button>
        <button type="button" role="tab" aria-selected="false" tabindex="-1" aria-controls="gm-leaf-panel">M</button>
        <button type="button" role="tab" aria-selected="false" tabindex="-1" aria-controls="gm-leaf-panel">Y</button>
      </div>
      <div class="gm-bars" id="gm-leaf-panel" role="tabpanel" aria-label="Weekly trend"></div>
    </div>""", 0.4)

    # 19. Bell Toggle (actions.html, verbatim logic)
    cell("Bell Toggle", "Tap to toggle", """<div class="gm-bell-wrap">
      <button class="gm-bell" type="button" aria-pressed="true" aria-label="Bell toggle, notifications on">
        <svg viewBox="0 0 24 24" aria-hidden="true"><g class="gm-bell-body"><path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2h-15l1.5-2Z"/><path d="M12 3v2"/></g><path class="gm-bell-clapper" d="M10 20.5a2 2 0 0 0 4 0"/><path class="gm-bell-slash" d="M4 4l16 16"/></svg>
        <span class="gm-bell-badge" aria-hidden="true">3</span>
      </button>
      <p class="gm-bell-state" aria-live="polite">Notifications on</p>
    </div>""", 0)

    # 20. Ink Switch (index.html, verbatim logic)
    cell("Ink Switch", "Tap to toggle", """<button class="gm-ink" type="button" role="switch" aria-checked="false" aria-label="Ink switch">
      <span class="gm-ink-fill" aria-hidden="true"></span>
      <span class="gm-ink-splash" aria-hidden="true"><i></i><i></i><i></i></span>
      <span class="gm-ink-knob" aria-hidden="true"></span>
    </button><span class="sr-only" id="gm-ink-status" aria-live="polite"></span>""", 0.2)

    # 21. Scrub Wave (gestures.html, verbatim logic)
    cell("Scrub Wave", "Drag to scrub", """<div class="gm-wave">
      <button class="gm-wave-play" type="button" aria-pressed="false" aria-label="Play"><svg class="gm-wave-play-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.8v10.4L13 8z"/></svg><svg class="gm-wave-pause-icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3h3v10H4zm5 0h3v10H9z"/></svg></button>
      <div class="gm-wave-bars" role="slider" tabindex="0" aria-label="Scrub wave" aria-valuemin="0" aria-valuemax="100" aria-valuenow="35"></div>
    </div>""", 0.4)

    # 22. Tide Progress (index.html, verbatim logic)
    cell("Tide Progress", "Tap to fill", """<div class="gm-tide-wrap">
      <button class="gm-tide" type="button" aria-label="Tide Progress 40%" aria-describedby="gm-tide-hint"><canvas aria-hidden="true"></canvas></button>
      <p class="gm-tide-hint" id="gm-tide-hint">Tap to add 25%. Tap again when full to empty.</p>
    </div><span class="sr-only" id="gm-tide-status" aria-live="polite"></span>""", 0)

    # 23. Magnet Grid (visual.html, verbatim logic; reused from ep05)
    cell("Magnet Grid", "Move the pointer", """<div class="gm-magnet" tabindex="0" role="img" aria-label="Magnet grid: move the pointer or use the arrow keys and the dots gather toward it"></div>""", 0.2)

    # 24. Flip Coin (color.html, verbatim logic; reused from ep05)
    cell("Flip Coin", "Tap to flip", """<div class="gm-coin-wrap">
      <span class="gm-coin-shadow" aria-hidden="true"></span>
      <button class="gm-coin" type="button" aria-label="Flip coin, showing sun"><span class="gm-coin-face gm-coin-sun"></span><span class="gm-coin-face gm-coin-moon"></span></button>
    </div>""", 0.4)

    inner = Template("""$physics
<style>
.sig-gm-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; width: 100%; max-width: 720px; margin: 0 auto; }
.gm-cell { background: $card; border-radius: 22px; overflow: hidden; animation: sig-cell-in 0.7s $gm_ease both; }
.gm-stage { position: relative; display: grid; place-items: center; height: 220px; overflow: hidden; }
.gm-cap { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 11px 14px 14px; }
.gm-cap h3 { margin: 0; font-size: 14px; font-weight: 650; color: $tcol; }
.gm-cap p { margin: 0; font-size: 12px; color: $dim; text-align: right; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.gm-pill { display: inline-flex; align-items: center; justify-content: center; gap: 9px; height: 46px; padding: 0 20px; border: 1px solid $faint; border-radius: 23px; background: $card; color: $el; font-size: 14px; font-weight: 620; cursor: pointer; transition: scale .3s $gm_spring, background .3s, color .3s, border-color .3s; }
.gm-pill:active { scale: .95; transition-duration: .1s; }
.gm-pill svg { width: 18px; height: 18px; flex: none; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; }
.gm-swap { display: grid; overflow: hidden; }
.gm-swap > * { grid-area: 1 / 1; transition: translate .4s $gm_spring, opacity .25s; }
.gm-swap > :last-child { translate: 0 110%; opacity: 0; }
[data-done] .gm-swap > :first-child { translate: 0 -110%; opacity: 0; }
[data-done] .gm-swap > :last-child { translate: 0 0; opacity: 1; }
/* Download Ring */
.gm-dl { position: relative; width: 124px; padding: 0; overflow: hidden; transition: width .45s $gm_spring, scale .3s $gm_spring, color .3s, background .3s; }
.gm-dl[data-state="loading"], .gm-dl[data-state="done"] { width: 46px; }
.gm-dl-label { display: inline-flex; align-items: center; gap: 8px; transition: opacity .2s; white-space: nowrap; }
.gm-dl:not([data-state="idle"]) .gm-dl-label { opacity: 0; }
.gm-dl-ring, .gm-dl-check { position: absolute; inset: 0; margin: auto; opacity: 0; transition: opacity .25s .15s; }
.gm-dl-ring { width: 32px; height: 32px; rotate: -90deg; }
.gm-dl-ring circle { fill: none; stroke-width: 3; }
.gm-dl-ring .gm-track { stroke: $faint; }
.gm-dl-ring .gm-bar { stroke: $el; stroke-linecap: round; stroke-dasharray: 81.7; stroke-dashoffset: 81.7; }
.gm-dl[data-state="loading"] .gm-dl-ring { opacity: 1; }
.gm-dl .gm-dl-check { width: 20px; height: 20px; stroke-width: 2.4; stroke-dasharray: 18; stroke-dashoffset: 18; transition: opacity .2s, stroke-dashoffset .35s $gm_ease .1s; }
.gm-dl[data-state="done"] { background: $el; border-color: $el; color: $bg; }
.gm-dl[data-state="done"] .gm-dl-check { opacity: 1; stroke-dashoffset: 0; }
/* Paper Plane */
.gm-send { min-width: 120px; background: $el; border-color: $el; color: $bg; }
.gm-send-plane { display: grid; transition: width .35s $gm_spring, margin .35s $gm_spring; width: 18px; }
.gm-send[data-done] .gm-send-plane { width: 0; margin-right: -9px; opacity: 0; }
.gm-send[data-done] { background: $card; color: $el; }
/* Swipe Confirm */
.gm-swipe { position: relative; width: 220px; height: 52px; border-radius: 26px; background: $faint; overflow: hidden; touch-action: pan-y; }
.gm-swipe::before { position: absolute; inset: 0; content: ''; border-radius: 26px; background: rgba(255,255,255,.09); transform: scaleX(calc(.23 + .77 * var(--progress, 0))); transform-origin: left; }
.gm-swipe-hint { position: absolute; inset: 0 0 0 64px; display: flex; align-items: center; justify-content: center; gap: 3px; color: $dim; opacity: calc(1 - var(--progress, 0)); }
.gm-swipe-hint span { margin-inline-end: 5px; font-size: 11px; font-weight: 570; white-space: nowrap; }
.gm-swipe-hint i { width: 8px; height: 8px; border-right: 2px solid currentColor; border-top: 2px solid currentColor; rotate: 45deg; animation: gm-swipe-hint 1.6s ease-in-out calc(var(--n) * .16s) infinite; }
@keyframes gm-swipe-hint { 0%, 100% { opacity: .2; } 40% { opacity: 1; } }
.gm-swipe[data-drag] .gm-swipe-hint i { animation: none; opacity: clamp(.2, calc(.35 + var(--progress, 0) * 2 - var(--n) * .38), 1); }
.gm-swipe-knob { position: absolute; top: 4px; left: 4px; display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: $el; color: $bg; transform: translateX(calc(var(--x, 0) * 1px)); transition: scale 130ms $gm_return; cursor: grab; touch-action: pan-y; }
.gm-swipe[data-drag] .gm-swipe-knob { scale: .96; transition: scale 45ms $gm_press; cursor: grabbing; }
.gm-swipe-knob:focus-visible { outline-offset: -4px; outline-color: $bg; }
.gm-swipe-knob svg { grid-area: 1 / 1; width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; transition: opacity .2s, scale .3s $gm_spring; }
.gm-swipe-knob .gm-done { opacity: 0; scale: .4; }
.gm-swipe[data-done] .gm-swipe-knob .gm-go { opacity: 0; scale: .4; }
.gm-swipe[data-done] .gm-swipe-knob .gm-done { opacity: 1; scale: 1; }
/* Bookmark (approximation) */
.gm-book { width: 26px; height: 36px; background: transparent; border: 2px solid $el; border-top: none; clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%); cursor: pointer; margin: 0 auto; transition: scale 130ms $gm_return; }
.gm-book:active { scale: .95; opacity: .78; transition: opacity 45ms $gm_press, scale 45ms $gm_press; }
.gm-book.on { background: $el; }
/* Stroke Checklist */
.gm-todo { display: grid; gap: 4px; width: 196px; margin: 0; padding: 0; border: 0; }
.gm-todo label { position: relative; display: flex; align-items: center; gap: 11px; padding: 7px 10px; border-radius: 10px; cursor: pointer; transition: background .2s; text-align: left; }
.gm-todo label:hover { background: rgba(255,255,255,.07); }
.gm-todo input { position: absolute; opacity: 0; pointer-events: none; }
.gm-todo .gm-box { display: grid; place-items: center; flex: none; width: 20px; height: 20px; border: 1.6px solid $dim; border-radius: 6px; transition: background .25s, border-color .25s; }
.gm-todo .gm-box svg { width: 14px; height: 14px; fill: none; stroke: $bg; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 18; stroke-dashoffset: 18; transition: stroke-dashoffset .3s $gm_ease .05s; }
.gm-todo .gm-text { position: relative; font-size: 14px; color: $el; transition: color .3s; }
.gm-todo .gm-text::after { position: absolute; left: -2px; right: -2px; top: 52%; height: 1.6px; content: ''; border-radius: 2px; background: currentColor; transform: scaleX(0); transform-origin: left; transition: transform .38s $gm_ease .12s; }
.gm-todo input:checked + .gm-box { background: $el; border-color: $el; animation: gm-todo-pop .4s $gm_spring; }
.gm-todo input:checked + .gm-box svg { stroke-dashoffset: 0; }
.gm-todo input:checked ~ .gm-text { color: $dim; }
.gm-todo input:checked ~ .gm-text::after { transform: scaleX(1); }
.gm-todo input:focus-visible + .gm-box { outline: 2px solid $el; outline-offset: 3px; }
@keyframes gm-todo-pop { 0% { scale: .7; } 60% { scale: 1.15; } 100% { scale: 1; } }
/* Elastic String */
.gm-string { width: 220px; height: 120px; cursor: grab; touch-action: pan-x; }
.gm-string svg { width: 100%; height: 100%; overflow: visible; }
.gm-string[data-pointer-active] svg { scale: .96; }
.gm-string path { fill: none; stroke: $el; stroke-width: 2.4; stroke-linecap: round; }
.gm-string circle { fill: $el; }
/* Domino Row */
.gm-domino { display: flex; align-items: flex-end; gap: 13px; height: 80px; padding: 0 18px 0 0; border: 0; background: none; cursor: pointer; }
.gm-domino i { width: 9px; height: 54px; border-radius: 3px; background: $el; transform-origin: 100% 100%; transition: transform .32s cubic-bezier(.5,0,.75,0) calc((6 - var(--n)) * 55ms), opacity .3s; opacity: calc(1 - var(--n) * .06); }
.gm-domino[aria-pressed="true"] i { transform: rotate(68deg); transition: transform .32s cubic-bezier(.5,0,.75,0) calc(var(--n) * 70ms); }
/* Jelly Cube */
.gm-jelly { display: grid; place-items: center; width: 210px; height: 140px; padding: 0; border: 0; background: none; cursor: grab; }
.gm-jelly[data-drag] { cursor: grabbing; }
.gm-jelly[data-drag] .gm-jelly-cube { scale: .96; }
.gm-jelly-cube { width: 62px; height: 62px; will-change: transform; transition: scale 45ms $gm_press; }
.gm-jelly-surface { display: block; width: 100%; height: 100%; border-radius: 18px; background: linear-gradient(145deg, $el, $el); box-shadow: inset 0 -6px 12px rgba(0,0,0,.12), 0 1px 2px rgba(0,0,0,.1), 0 6px 18px rgba(0,0,0,.07); transform: rotate(var(--angle, 0deg)) scale(calc(1 + var(--stretch, 0)), calc(1 - var(--stretch, 0) * .6)) rotate(calc(-1 * var(--angle, 0deg))); }
.gm-jelly-surface::after { display: block; width: 18px; height: 9px; margin: 11px 0 0 12px; content: ''; border-radius: 50%; background: rgba(0,0,0,.25); rotate: -18deg; }
/* Odometer Stepper */
.gm-stepper { display: flex; align-items: center; gap: 4px; height: 54px; padding: 5px; border-radius: 27px; background: $card; box-shadow: 0 1px 2px rgba(0,0,0,.1), 0 6px 18px rgba(0,0,0,.07); }
.gm-step { display: grid; place-items: center; width: 44px; height: 44px; padding: 0; border: 0; border-radius: 50%; background: $bg; color: $el; font-size: 20px; line-height: 1; transition: scale .35s $gm_spring, background .2s, opacity .2s; user-select: none; touch-action: manipulation; cursor: pointer; }
.gm-step svg { width: 16px; height: 16px; stroke: currentColor; stroke-width: 2; stroke-linecap: round; fill: none; }
.gm-step:hover { background: rgba(255,255,255,.07); }
.gm-step:active, .gm-step[data-pressing] { scale: .86; transition-duration: .12s; }
.gm-step[aria-disabled="true"] { opacity: .38; }
.gm-reels { display: flex; padding: 0 6px; border-radius: 10px; font-size: 26px; font-weight: 650; color: $el; }
.gm-reel { --line: 1.5em; height: var(--line); overflow: hidden; mask-image: linear-gradient(transparent, #000 22%, #000 78%, transparent); -webkit-mask-image: linear-gradient(transparent, #000 22%, #000 78%, transparent); transition: opacity .3s; }
.gm-reel[data-zero] { opacity: .28; }
.gm-strip { display: flex; flex-direction: column; line-height: var(--line); text-align: center; width: .64em; }
/* Radial Menu */
.gm-radial { position: relative; display: grid; place-items: center; width: 180px; height: 130px; }
.gm-radial-main { position: absolute; bottom: 18px; display: grid; place-items: center; width: 52px; height: 52px; padding: 0; border: 0; border-radius: 50%; background: $el; color: $bg; z-index: 1; cursor: pointer; }
.gm-radial-main svg { width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; transition: rotate .4s $gm_spring; }
.gm-radial-main[aria-expanded="true"] svg { rotate: 45deg; }
.gm-radial-items button { position: absolute; bottom: 24px; left: calc(50% - 20px); display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 1px solid $faint; border-radius: 50%; background: $card; color: $el; transform: translate(0, 0) scale(.2); opacity: 0; transition: transform .45s $gm_spring calc((3 - var(--n)) * 30ms), opacity .2s; cursor: pointer; }
.gm-radial-items[data-open] button { transform: translate(var(--dx), var(--dy)) scale(1); opacity: 1; transition-delay: calc(var(--n) * 45ms); }
.gm-radial-items svg { width: 17px; height: 17px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linejoin: round; stroke-linecap: round; }
/* Snap Grid */
.gm-snap { position: relative; display: grid; grid-template-columns: repeat(3, 40px); gap: 6px; padding: 6px; border-radius: 14px; background: $faint; }
.gm-snap i { height: 40px; border-radius: 9px; border: 1.5px dashed rgba(255,255,255,.18); }
.gm-snap-tile { position: absolute; top: 6px; left: 6px; width: 40px; height: 40px; border-radius: 9px; background: $el; box-shadow: 0 1px 2px rgba(0,0,0,.1), 0 6px 18px rgba(0,0,0,.07); transform: translate(var(--tx), var(--ty)); transition: scale 130ms $gm_return; cursor: grab; touch-action: none; }
.gm-snap[data-drag] .gm-snap-tile { transition: scale 45ms $gm_press; scale: .96; cursor: grabbing; }
/* Rocker Switch */
.gm-rocker { position: relative; width: 92px; height: 52px; padding: 0; border: 0; border-radius: 12px; background: $faint; perspective: 260px; cursor: pointer; }
.gm-rocker-face { position: absolute; inset: 4px; display: grid; grid-template-columns: 1fr 1fr; place-items: center; border-radius: 9px; background: linear-gradient(90deg, $card 50%, $dim 50%); box-shadow: 0 1px 2px rgba(0,0,0,.1), 0 6px 18px rgba(0,0,0,.07); transform: rotateY(-13deg); transition: transform .45s $gm_spring, background .3s; }
.gm-rocker[aria-checked="true"] .gm-rocker-face { transform: rotateY(13deg); background: linear-gradient(90deg, $dim 50%, $card 50%); }
.gm-rocker-face svg { width: 16px; height: 16px; fill: none; stroke: $dim; stroke-width: 2.2; stroke-linecap: round; transition: stroke .3s; }
.gm-rocker[aria-checked="true"] .gm-rocker-face .gm-on, .gm-rocker[aria-checked="false"] .gm-rocker-face .gm-off { stroke: $el; }
/* Bloom Toggle (visual.html) */
.gm-bloom { position: relative; width: 110px; height: 110px; padding: 0; border: 0; border-radius: 50%; background: none; cursor: pointer; }
.gm-bloom i { position: absolute; top: 50%; left: 50%; width: 30px; height: 46px; margin: -46px 0 0 -15px; border-radius: 50% 50% 50% 50% / 62% 62% 38% 38%; background: rgba(255,255,255,.7); transform-origin: 50% 100%; transform: rotate(var(--r)) scale(.3, .2); opacity: .5; transition: transform .55s $gm_spring calc(var(--n) * 35ms), opacity .3s, background .3s; }
.gm-bloom[aria-checked="true"] i { transform: rotate(var(--r)) scale(1); opacity: 1; background: $el; }
.gm-bloom::after { position: absolute; inset: 41px; content: ''; border-radius: 50%; background: $card; box-shadow: 0 1px 2px rgba(0,0,0,.1), 0 6px 18px rgba(0,0,0,.07); transition: scale .45s $gm_spring, background .3s; }
.gm-bloom[aria-checked="true"]::after { background: $bg; scale: .8; }
.gm-bloom:hover::after { scale: 1.08; }

/* Merge Drops (visual.html) */
.gm-drops { width: 210px; height: 140px; cursor: grab; touch-action: pan-x; }
.gm-drops svg { width: 100%; height: 100%; overflow: visible; }
.gm-drops .gm-small { transform-box: fill-box; transform-origin: center; }
.gm-drops[data-pointer-active] .gm-small { scale: .96; }
.gm-drops circle { fill: $el; }
/* Detent Dial (index.html) */
.gm-dial { position: relative; width: 140px; height: 140px; }
.gm-dial-ticks i { position: absolute; left: 50%; top: 50%; width: 3px; height: 8px; margin: -4px -1.5px; border-radius: 2px; background: $faint; transform: rotate(var(--a)) translateY(-63px); transition: background .25s, height .3s $gm_spring, margin .3s $gm_spring; }
.gm-dial-ticks i[data-on] { background: $el; height: 12px; margin-top: -6px; }
.gm-dial-knob { position: absolute; inset: 26px; border-radius: 50%; background: $card; box-shadow: 0 1px 2px rgba(0,0,0,.1), 0 6px 18px rgba(0,0,0,.07), inset 0 0 0 1px $faint; rotate: var(--turn, 0deg); transition: scale 130ms $gm_return; touch-action: pan-y; cursor: grab; }
.gm-dial-knob:focus-visible { outline-offset: 6px; outline-color: $el; }
.gm-dial[data-dragging] .gm-dial-knob { scale: .96; transition: scale 45ms $gm_press; cursor: grabbing; }
.gm-dial-notch { position: absolute; top: 7px; left: 50%; width: 4px; height: 14px; margin-left: -2px; border-radius: 2px; background: $el; }
.gm-dial-value { position: absolute; inset: 0; display: grid; place-items: center; pointer-events: none; font-size: 22px; font-weight: 650; color: $el; }
/* Pebble Rating (inputs.html) */
.gm-pebbles { display: grid; justify-items: center; gap: 12px; margin: 0; padding: 0; border: 0; }
.gm-pebble-row { display: flex; flex-direction: row-reverse; gap: 7px; }
.gm-pebble-row input { position: absolute; opacity: 0; pointer-events: none; }
.gm-pebble-row label { display: block; width: 28px; height: 24px; border-radius: var(--shape); background: $faint; cursor: pointer; transition: background .25s, translate .3s $gm_spring; }
.gm-pebble-row label:nth-of-type(1) { --shape: 52% 48% 46% 54% / 60% 55% 45% 40%; }
.gm-pebble-row label:nth-of-type(2) { --shape: 45% 55% 58% 42% / 50% 62% 38% 50%; }
.gm-pebble-row label:nth-of-type(3) { --shape: 58% 42% 50% 50% / 46% 52% 48% 54%; }
.gm-pebble-row label:nth-of-type(4) { --shape: 48% 52% 42% 58% / 58% 44% 56% 42%; }
.gm-pebble-row label:nth-of-type(5) { --shape: 55% 45% 52% 48% / 42% 58% 42% 58%; }
.gm-pebble-row input:checked ~ label { background: $el; }
.gm-pebble-row:hover input ~ label { background: $faint; }
.gm-pebble-row label:hover, .gm-pebble-row label:hover ~ label { background: $dim !important; translate: 0 -2px; }
.gm-pebble-row input:focus-visible + label { outline: 2px solid $el; outline-offset: 3px; }
.gm-pebble-word { min-height: 20px; margin: 0; font-size: 13px; color: $dim; }
/* Leaf Tabs (index.html) */
.gm-leafs { display: grid; gap: 14px; justify-items: center; }
.gm-tabs { position: relative; display: grid; grid-template-columns: repeat(4, 50px); padding: 3px; border-radius: 12px; background: $faint; perspective: 260px; }
.gm-tab-leaf { position: absolute; top: 3px; left: 3px; width: 50px; height: 34px; border-radius: 9px; background: $card; box-shadow: 0 1px 2px rgba(0,0,0,.1), 0 6px 18px rgba(0,0,0,.07); transform: translateX(calc(var(--index, 0) * 50px)); backface-visibility: visible; }
.gm-tabs [role="tab"] { position: relative; height: 34px; padding: 0; border: 0; border-radius: 9px; background: none; color: $dim; font-size: 13px; font-weight: 560; transition: color .25s .1s; }
.gm-tabs [role="tab"][aria-selected="true"] { color: $el; font-weight: 650; }
.gm-tabs [role="tab"]:focus-visible { outline-offset: -2px; }
.gm-bars { display: flex; align-items: flex-end; gap: 7px; height: 60px; }
.gm-bars i { width: 14px; height: var(--h, 20px); border-radius: 4px 4px 2px 2px; background: $el; opacity: var(--tone, .45); transition: height .55s $gm_spring, opacity .4s; transition-delay: calc(var(--i) * 28ms); }
/* Bell Toggle (actions.html) */
.gm-bell-wrap { display: grid; justify-items: center; gap: 10px; }
.gm-bell { position: relative; display: grid; place-items: center; width: 58px; height: 58px; padding: 0; border: 1px solid $faint; border-radius: 18px; background: $card; box-shadow: 0 1px 2px rgba(0,0,0,.1), 0 6px 18px rgba(0,0,0,.07); color: $dim; transition: color .3s, scale .3s $gm_spring; cursor: pointer; }
.gm-bell:active { scale: .93; }
.gm-bell[aria-pressed="true"] { color: $el; }
.gm-bell svg { width: 26px; height: 26px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; overflow: visible; }
.gm-bell-body, .gm-bell-clapper { transform-box: view-box; transform-origin: 12px 3px; }
.gm-bell-slash { stroke-dasharray: 26; stroke-dashoffset: 26; transition: stroke-dashoffset .35s $gm_ease; }
.gm-bell[aria-pressed="false"] .gm-bell-slash { stroke-dashoffset: 0; }
.gm-bell-badge { position: absolute; top: -6px; right: -6px; display: grid; place-items: center; min-width: 20px; height: 20px; padding: 0 5px; border: 2px solid $card; border-radius: 10px; background: $el; color: $bg; font-size: 11px; font-weight: 700; transition: scale .35s $gm_spring; }
.gm-bell[aria-pressed="false"] .gm-bell-badge { scale: 0; }
.gm-bell-state { margin: 0; font-size: 12px; color: $dim; }
/* Ink Switch (index.html) */
.gm-ink { position: relative; width: 84px; height: 46px; padding: 0; border: 0; border-radius: 23px; background: $faint; overflow: hidden; isolation: isolate; cursor: pointer; }
.gm-ink-fill { position: absolute; inset: 0; background: $el; clip-path: circle(0 at 23px 50%); }
.gm-ink[aria-checked="true"] .gm-ink-fill { clip-path: circle(80px at 61px 50%); }
.gm-ink-knob { position: absolute; top: 5px; left: 5px; width: 36px; height: 36px; border-radius: 18px; background: $card; box-shadow: 0 1px 2px rgba(0,0,0,.1), 0 6px 18px rgba(0,0,0,.07); transition: translate .52s $gm_spring; }
.gm-ink-knob::after { position: absolute; inset: 12px; content: ''; border-radius: 50% 50% 50% 50% / 58% 58% 42% 42%; background: $el; transition: scale .42s $gm_spring .26s; }
.gm-ink[aria-checked="true"] .gm-ink-knob { translate: 38px 0; }
.gm-ink[aria-checked="true"] .gm-ink-knob::after { scale: 0; transition-delay: 0s; transition-duration: .22s; }
.gm-ink-splash i { position: absolute; top: 50%; left: 23px; width: 5px; height: 5px; margin: -2.5px; border-radius: 50%; background: $el; opacity: 0; pointer-events: none; }
.gm-ink:hover .gm-ink-knob { box-shadow: 0 1px 2px rgba(0,0,0,.1), 0 6px 18px rgba(0,0,0,.07), 0 0 0 4px $faint; }
/* Scrub Wave (gestures.html) */
.gm-wave { display: flex; align-items: center; gap: 10px; }
.gm-wave-play { display: grid; place-items: center; width: 40px; height: 40px; padding: 0; border: 0; border-radius: 50%; background: $el; color: $bg; cursor: pointer; }
.gm-wave-play svg { width: 14px; height: 14px; fill: currentColor; }
.gm-wave-pause-icon, .gm-wave-play[aria-pressed="true"] .gm-wave-play-icon { display: none; }
.gm-wave-play[aria-pressed="true"] .gm-wave-pause-icon { display: block; }
.gm-wave-bars { position: relative; display: flex; align-items: center; gap: 2px; height: 48px; cursor: grab; touch-action: pan-y; border-radius: 6px; }
.gm-wave-bars i { width: 3px; height: var(--h); border-radius: 2px; background: $faint; transition: background .15s; }
.gm-wave-bars i[data-on] { background: $el; }
.gm-wave-bars[data-pointer-active] { scale: .96; }
/* Tide Progress (index.html) */
.gm-tide-wrap { display: grid; justify-items: center; }
.gm-tide { position: relative; width: 116px; height: 116px; padding: 0; border: 1px solid $faint; border-radius: 50%; background: $card; box-shadow: 0 1px 2px rgba(0,0,0,.1), 0 6px 18px rgba(0,0,0,.07); overflow: hidden; transition: scale .35s $gm_spring; cursor: pointer; }
.gm-tide:active { scale: .96; transition-duration: .12s; }
.gm-tide canvas { display: block; width: 100%; height: 100%; }
.gm-tide-hint { margin: 10px 0 0; font-size: 12px; color: $dim; text-align: center; }
/* Ripple Pad (visual.html) */
.gm-ripples { position: relative; width: 210px; height: 140px; border-radius: 18px; overflow: hidden; background: rgba(255,255,255,.07); box-shadow: inset 0 0 0 1px $faint; cursor: pointer; touch-action: pan-y; }
.gm-ripples b { position: absolute; width: var(--d); height: var(--d); margin: calc(var(--d) / -2); border: 2px solid $el; border-radius: 50%; pointer-events: none; }
.gm-ripples .gm-seed { position: absolute; width: 10px; height: 10px; margin: -5px; border-radius: 50%; background: $el; pointer-events: none; scale: var(--grow, 1); transition: scale .1s linear; }
/* Magnet Grid (visual.html) */
.gm-magnet { display: grid; grid-template-columns: repeat(8, 1fr); place-items: center; width: 210px; height: 140px; padding: 14px; border-radius: 18px; cursor: crosshair; }
.gm-magnet i { width: 7px; height: 7px; border-radius: 50%; background: $el; opacity: calc(.28 + var(--p, 0) * .72); transform: translate(var(--x, 0), var(--y, 0)) scale(calc(1 + var(--p, 0) * 1.5)); transition: transform .45s $gm_spring, opacity .3s; }
/* Flip Coin (color.html) */
.gm-coin-wrap { position: relative; display: grid; place-items: center; width: 120px; height: 150px; perspective: 500px; }
.gm-coin { position: relative; width: 72px; height: 72px; padding: 0; border: 0; border-radius: 50%; background: none; transform-style: preserve-3d; cursor: pointer; }
.gm-coin-face { position: absolute; inset: 0; display: grid; place-items: center; border-radius: 50%; backface-visibility: hidden; box-shadow: inset 0 0 0 4px rgba(0,0,0,.08), inset 0 -5px 10px rgba(0,0,0,.12); }
.gm-coin-sun { background: #e09a2b; }
.gm-coin-moon { background: #6b74c9; transform: rotateY(180deg); }
.gm-coin-sun::before { width: 26px; height: 26px; content: ''; border-radius: 50%; background: #fff; opacity: .9; box-shadow: 0 0 0 5px rgba(255,255,255,.25); }
.gm-coin-moon::before { width: 28px; height: 28px; content: ''; border-radius: 50%; box-shadow: inset -8px 4px 0 0 #fff; opacity: .9; rotate: -20deg; }
.gm-coin-shadow { position: absolute; bottom: 14px; width: 54px; height: 10px; border-radius: 50%; background: rgba(0,0,0,.18); filter: blur(2px); }
</style>
<div class="sig-gm-grid">$cells</div>
<script>
(function () {
  var q = function (s, sc) { return (sc || document).querySelector(s); };
  var qa = function (s, sc) { return Array.from((sc || document).querySelectorAll(s)); };
  var clamp = GM.clamp;

  /* Download Ring (actions.html) */
  var dlBtn = q('.gm-dl');
  var dlBar = q('.gm-bar', dlBtn);
  var dlStatus = q('#gm-dl-status');
  var dlLen = 81.7, dlFrame, dlTimer, dlProgress = 0;
  window.__gmDlSpeed = 1;
  function dlReset() {
    cancelAnimationFrame(dlFrame); clearTimeout(dlTimer);
    dlBtn.dataset.state = 'idle'; dlBtn.removeAttribute('aria-label');
    dlBar.style.strokeDashoffset = dlLen;
  }
  function dlTick() {
    dlProgress = Math.min(1, dlProgress + (dlProgress > .8 ? .006 : .004 + Math.random() * .016) * (window.__gmDlSpeed || 1));
    dlBar.style.strokeDashoffset = dlLen * (1 - dlProgress);
    if (dlProgress < 1) { dlFrame = requestAnimationFrame(dlTick); return; }
    dlBtn.dataset.state = 'done';
    dlBtn.setAttribute('aria-label', 'Download complete');
    dlStatus.textContent = 'Download complete';
    dlTimer = setTimeout(dlReset, 1700);
  }
  dlBtn.addEventListener('click', function () {
    if (dlBtn.dataset.state === 'loading') { dlReset(); dlStatus.textContent = 'Download canceled'; return; }
    if (dlBtn.dataset.state === 'done') return;
    dlProgress = 0;
    dlBtn.dataset.state = 'loading';
    dlBtn.setAttribute('aria-label', 'Downloading, tap to cancel');
    dlStatus.textContent = 'Download started';
    dlFrame = requestAnimationFrame(dlTick);
  });

  /* Paper Plane (actions.html) */
  var sendBtn = q('.gm-send');
  var sendPlane = q('.gm-send-plane', sendBtn);
  var sendStatus = q('#gm-send-status');
  var sendBusy = false;
  function sendFly() {
    if (sendBusy) return;
    sendBusy = true;
    sendBtn.dataset.done = '';
    sendStatus.textContent = 'Sent';
    if (GM.motionEnabled()) sendPlane.animate([
      { transform: 'none', opacity: 1 },
      { transform: 'translate(-4px, 3px) rotate(8deg)', opacity: 1, offset: .2 },
      { transform: 'translate(70px, -46px) rotate(-14deg) scale(.5)', opacity: 0 }
    ], { duration: 560, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' });
    setTimeout(function () {
      delete sendBtn.dataset.done;
      sendStatus.textContent = '';
      if (GM.motionEnabled()) sendPlane.animate([
        { transform: 'translate(-60px, 18px) rotate(10deg) scale(.6)', opacity: 0 },
        { transform: 'none', opacity: 1 }
      ], { duration: 480, easing: 'cubic-bezier(.2,.8,.3,1.15)', fill: 'forwards' });
      sendBusy = false;
    }, 1600);
  }
  sendBtn.addEventListener('click', sendFly);

  /* Swipe Confirm (gestures.html) */
  var swipe = q('.gm-swipe');
  var knob = q('.gm-swipe-knob', swipe);
  var swipeStatus = q('#gm-swipe-status');
  var swipeMax = function () { return swipe.offsetWidth - 52; };
  var swipeOrigin, swipeScale, swipeTimer, swipeCompletion;
  var swipePos = GM.springValue([0], function (v) {
    swipe.style.setProperty('--x', v[0]);
    swipe.style.setProperty('--progress', clamp(v[0] / swipeMax(), 0, 1));
  }, GM.motionEnabled);
  function swipeConfirm(event) {
    swipePos.to([swipeMax()]);
    swipe.dataset.done = '';
    swipeStatus.textContent = 'Confirmed';
    if (GM.motionEnabled()) swipeCompletion = knob.animate(
      [{ scale: '.96' }, { scale: '1.06' }, { scale: '1' }],
      { duration: 260, easing: 'cubic-bezier(.2,.9,.34,1.16)' });
    GM.vibrateOnTouch(event);
    clearTimeout(swipeTimer);
    swipeTimer = setTimeout(function () {
      delete swipe.dataset.done;
      swipeStatus.textContent = '';
      swipePos.to([0]);
    }, 1600);
  }
  GM.bindDrag(knob, {
    horizontal: true,
    start: function (event) {
      if (swipe.hasAttribute('data-done')) return false;
      swipePos.stop();
      swipeScale = swipe.getBoundingClientRect().width / swipe.offsetWidth || 1;
      swipeOrigin = event.clientX / swipeScale - swipePos.value[0];
      swipe.dataset.drag = '';
    },
    move: function (event) {
      var extent = swipeMax();
      var x = event.clientX / swipeScale - swipeOrigin;
      var snap = extent - 12;
      swipePos.set([GM.rubberBand(x > snap && x < extent ? snap + Math.sqrt((x - snap) / 12) * 12 : x, 0, extent, 20)]);
    },
    end: function (event, v) {
      delete swipe.dataset.drag;
      var x = swipePos.value[0];
      var velocity = v.vx / swipeScale;
      if (v.released && (x >= swipeMax() * .88 || (x > swipeMax() * .32 && velocity > 450 && x + velocity * .12 >= swipeMax()))) {
        swipeConfirm(event);
      } else {
        swipePos.to([0], [velocity * .4]);
      }
    }
  });
  knob.addEventListener('click', function (event) {
    if (event.detail === 0 && swipe.dataset.done === undefined) swipeConfirm(event);
  });

  /* Bookmark (approximation) */
  var book = q('#gm-book');
  function bookToggle() {
    var on = book.classList.toggle('on');
    book.setAttribute('aria-pressed', String(on));
  }
  book.addEventListener('click', bookToggle);
  book.addEventListener('keydown', function (e) {
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); bookToggle(); }
  });

  /* Elastic String (gestures.html) */
  var strBox = q('.gm-string');
  var strPath = q('path', strBox);
  var strSvg = q('svg', strBox);
  var strX = 110, strOrigin, strUnits;
  var strPos = GM.springValue([0], function (v) {
    strPath.setAttribute('d', 'M14 60 Q' + strX.toFixed(1) + ' ' + (60 + v[0] * 2).toFixed(1) + ' 206 60');
  }, GM.motionEnabled);
  function strToSvg(event) {
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(strSvg.getScreenCTM().inverse());
  }
  GM.bindDrag(strBox, {
    start: function (event) {
      strPos.stop();
      strOrigin = strToSvg(event).y / 2 - strPos.value[0];
      strUnits = 1 / Math.abs(strSvg.getScreenCTM().d);
    },
    move: function (event) {
      var point = strToSvg(event);
      strX = clamp(point.x, 40, 180);
      strPos.set([GM.rubberBand(point.y / 2 - strOrigin, -24, 24, 14)]);
    },
    end: function (_event, v) { strPos.to([0], [v.vy * strUnits * .23]); }
  });
  strBox.addEventListener('keydown', function (event) {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    strX = 110;
    strPos.set([GM.motionEnabled() ? 20 : 0]);
    strPos.to([0]);
  });

  /* Domino Row (gestures.html) */
  var domino = q('.gm-domino');
  domino.addEventListener('click', function () {
    domino.setAttribute('aria-pressed', String(domino.getAttribute('aria-pressed') !== 'true'));
  });

  /* Jelly Cube (visual.html) */
  var jelly = q('.gm-jelly');
  var jellyCube = q('.gm-jelly-cube', jelly);
  var jellyOrigin, jellyScale;
  var jellyPos = GM.springValue([0, 0], function (v) {
    jellyCube.style.transform = 'translate(' + v[0] + 'px, ' + v[1] + 'px)';
    var stretch = GM.motionEnabled() ? Math.min(.18, Math.hypot(v[0], v[1]) / 280) : 0;
    jellyCube.style.setProperty('--stretch', stretch);
    jellyCube.style.setProperty('--angle', Math.atan2(v[1], v[0]) + 'rad');
  }, GM.motionEnabled);
  GM.bindDrag(jelly, {
    horizontal: true,
    start: function (event) {
      jellyPos.stop();
      jellyScale = jelly.getBoundingClientRect().width / jelly.offsetWidth || 1;
      jellyOrigin = [event.clientX / jellyScale - jellyPos.value[0], event.clientY / jellyScale - jellyPos.value[1]];
      jelly.dataset.drag = '';
    },
    move: function (event) {
      var limits = [jelly.offsetWidth / 2 - 30, jelly.offsetHeight / 2 - 30];
      jellyPos.set([event.clientX, event.clientY].map(function (value, axis) {
        var limit = limits[axis];
        return GM.rubberBand(value / jellyScale - jellyOrigin[axis], -limit, limit, 18);
      }));
    },
    end: function (_event, v) {
      delete jelly.dataset.drag;
      jellyPos.to([0, 0], [v.vx / jellyScale * .35, v.vy / jellyScale * .35]);
    }
  });
  jelly.addEventListener('keydown', function (event) {
    var move = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[event.key];
    if (!move) return;
    event.preventDefault();
    jellyPos.stop();
    jellyPos.set([jellyPos.value[0] + move[0], jellyPos.value[1] + move[1]]);
    setTimeout(function () { jellyPos.to([0, 0]); }, 350);
  });

  /* Odometer Stepper (index.html) */
  var reels = q('.gm-reels');
  var columns = qa('.gm-reel', reels).map(function (reel) {
    var strip = q('.gm-strip', reel);
    for (var i = 0; i < 11; i++) {
      var digit = document.createElement('span');
      digit.textContent = i % 10;
      strip.appendChild(digit);
    }
    return { reel: reel, strip: strip, digit: 0, position: 0, motion: null };
  });
  var odoBtns = qa('.gm-step');
  var odoMinus = odoBtns[0], odoPlus = odoBtns[1];
  var odoMin = 0, odoMax = 99, odoValue = 8;
  function odoLine() { return columns[0].reel.offsetHeight || 39; }
  function odoOffset(position) { return 'translateY(' + (-position * odoLine()) + 'px)'; }
  function odoRoll(column, digit, rising) {
    var from = new DOMMatrixReadOnly(getComputedStyle(column.strip).transform).m42;
    if (column.motion) column.motion.cancel();
    if (column.position === 10) { column.position = 0; from += 10 * odoLine(); }
    var target = digit;
    if (rising && digit < column.digit) target = 10;
    if (!rising && digit > column.digit) from = -10 * odoLine();
    column.strip.style.transform = odoOffset(target);
    column.position = target;
    column.digit = digit;
    function settle() {
      if (column.position !== 10) return;
      column.strip.style.transform = odoOffset(0);
      column.position = 0;
    }
    if (!GM.motionEnabled() || Math.abs(from + target * odoLine()) < .5) return settle();
    column.motion = column.strip.animate(
      [{ transform: 'translateY(' + from + 'px)' }, { transform: odoOffset(target) }],
      { duration: 420, easing: 'cubic-bezier(.25,1.35,.45,1)' });
    column.motion.onfinish = settle;
  }
  function odoRender(rising) {
    if (rising === undefined) rising = true;
    var digits = String(odoValue).padStart(2, '0').split('').map(Number);
    columns.forEach(function (column, index) { odoRoll(column, digits[index], rising); });
    columns[0].reel.toggleAttribute('data-zero', digits[0] === 0);
    reels.setAttribute('aria-valuenow', odoValue);
    odoMinus.setAttribute('aria-disabled', String(odoValue === odoMin));
    odoPlus.setAttribute('aria-disabled', String(odoValue === odoMax));
  }
  function odoChange(delta) {
    var next = clamp(odoValue + delta, odoMin, odoMax);
    if (next === odoValue) return;
    odoValue = next;
    odoRender(delta > 0);
  }
  odoMinus.addEventListener('click', function () { odoChange(-1); });
  odoPlus.addEventListener('click', function () { odoChange(1); });
  reels.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowUp' || event.key === 'ArrowRight') { event.preventDefault(); odoChange(1); }
    if (event.key === 'ArrowDown' || event.key === 'ArrowLeft') { event.preventDefault(); odoChange(-1); }
  });
  odoRender(false);

  /* Radial Menu (gestures.html) */
  var radialMain = q('.gm-radial-main');
  var radialGroup = q('.gm-radial-items');
  var radialBtns = qa('button', radialGroup);
  radialBtns.forEach(function (button, index) {
    var angle = (200 + index * 46.7) * Math.PI / 180;
    button.style.setProperty('--dx', Math.cos(angle) * 66 + 'px');
    button.style.setProperty('--dy', Math.sin(angle) * 66 + 20 + 'px');
    button.addEventListener('click', function () { radialToggle(false); });
  });
  function radialToggle(open) {
    radialMain.setAttribute('aria-expanded', String(open));
    radialGroup.toggleAttribute('data-open', open);
    radialGroup.inert = !open;
    if (open) radialBtns[0].focus({ preventScroll: true });
    else radialMain.focus({ preventScroll: true });
  }
  radialMain.addEventListener('click', function () {
    radialToggle(radialMain.getAttribute('aria-expanded') !== 'true');
  });
  radialGroup.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') radialToggle(false);
  });

  /* Snap Grid (gestures.html) */
  var snap = q('.gm-snap');
  var snapTile = q('.gm-snap-tile', snap);
  var snapStatus = q('#gm-snap-status');
  var snapPitch = 46, snapCell = [1, 1], snapOrigin, snapScale;
  var snapPos = GM.springValue([snapPitch, snapPitch], function (v) {
    snapTile.style.setProperty('--tx', v[0] + 'px');
    snapTile.style.setProperty('--ty', v[1] + 'px');
  }, GM.motionEnabled);
  function snapPlace(col, row, velocity) {
    snapCell = [clamp(col, 0, 2), clamp(row, 0, 2)];
    snapPos.to(snapCell.map(function (value) { return value * snapPitch; }), velocity);
    snapStatus.textContent = 'Row ' + (snapCell[1] + 1) + ', column ' + (snapCell[0] + 1);
  }
  GM.bindDrag(snapTile, {
    start: function (event) {
      snapPos.stop();
      snapScale = snap.getBoundingClientRect().width / snap.offsetWidth || 1;
      snapOrigin = [event.clientX / snapScale - snapPos.value[0], event.clientY / snapScale - snapPos.value[1]];
      snap.dataset.drag = '';
    },
    move: function (event) {
      var point = [event.clientX / snapScale, event.clientY / snapScale];
      snapPos.set(point.map(function (value, axis) {
        return GM.rubberBand(value - snapOrigin[axis], 0, 2 * snapPitch, 12);
      }));
    },
    end: function (event, v) {
      delete snap.dataset.drag;
      var velocity = [v.vx / snapScale, v.vy / snapScale];
      var col = snapPos.value.map(function (value, axis) {
        return Math.round((value + clamp(velocity[axis] * .06, -snapPitch, snapPitch)) / snapPitch);
      });
      snapPlace(col[0], col[1], velocity.map(function (x) { return x * .25; }));
      if (v.released) GM.vibrateOnTouch(event);
    }
  });
  snap.addEventListener('keydown', function (event) {
    var move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!move) return;
    event.preventDefault();
    snapPlace(snapCell[0] + move[0], snapCell[1] + move[1]);
  });
  snapPos.set(snapPos.value);

  /* Rocker Switch (gestures.html) */
  var rocker = q('.gm-rocker');
  rocker.addEventListener('click', function () {
    rocker.setAttribute('aria-checked', String(rocker.getAttribute('aria-checked') !== 'true'));
  });


  /* Bloom Toggle (visual.html) */
  var bloom = q('.gm-bloom');
  var bloomStatus = q('#gm-bloom-status');
  Array.from({ length: 6 }, function (_, index) {
    var petal = document.createElement('i');
    petal.style.cssText = '--r:' + (index * 60) + 'deg;--n:' + index;
    bloom.appendChild(petal);
  });
  bloom.addEventListener('click', function () {
    var open = bloom.getAttribute('aria-checked') !== 'true';
    bloom.setAttribute('aria-checked', String(open));
    bloomStatus.textContent = open ? 'Bloom open' : 'Bloom closed';
  });

  /* Merge Drops (visual.html) */
  var dropPad = q('.gm-drops');
  var dropSvg = q('svg', dropPad);
  var dropSmall = q('.gm-small', dropPad);
  var dropStatus = q('#gm-drops-status');
  var dropHome = [150, 70];
  var dropOrigin, dropUnits, dropKeyTimer, dropMerged;
  var dropPos = GM.springValue(dropHome, function (v) {
    dropSmall.setAttribute('cx', v[0].toFixed(1));
    dropSmall.setAttribute('cy', v[1].toFixed(1));
  }, GM.motionEnabled);
  function dropToSvg(event) {
    var point = new DOMPoint(event.clientX, event.clientY).matrixTransform(dropSvg.getScreenCTM().inverse());
    return [point.x, point.y];
  }
  GM.bindDrag(dropPad, {
    horizontal: true,
    start: function (event) {
      clearTimeout(dropKeyTimer);
      dropPos.stop();
      dropUnits = 1 / Math.abs(dropSvg.getScreenCTM().a);
      var point = dropToSvg(event);
      dropOrigin = point.map(function (value, axis) { return value - dropPos.value[axis]; });
      dropMerged = false;
    },
    move: function (event) {
      var xy = dropToSvg(event).map(function (value, axis) { return value - dropOrigin[axis]; });
      dropPos.set([GM.rubberBand(xy[0], 18, 192, 16), GM.rubberBand(xy[1], 18, 122, 12)]);
      var touching = Math.hypot(xy[0] - 75, xy[1] - 70) < 23;
      if (touching && !dropMerged) {
        GM.vibrateOnTouch(event);
        dropStatus.textContent = 'Drops merged';
      }
      dropMerged = touching;
    },
    end: function (_event, v) { dropPos.to(dropHome, [v.vx * dropUnits * .3, v.vy * dropUnits * .3]); }
  });
  dropPad.addEventListener('keydown', function (event) {
    var move = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[event.key];
    if (event.key === ' ' || event.key === 'Enter') { event.preventDefault(); dropPos.to(dropHome); return; }
    if (!move) return;
    event.preventDefault();
    clearTimeout(dropKeyTimer);
    var xy = dropPos.value;
    dropPos.set([clamp(xy[0] + move[0], 18, 192), clamp(xy[1] + move[1], 18, 122)]);
    dropKeyTimer = setTimeout(function () { dropPos.to(dropHome); }, 900);
  });

  /* Detent Dial (index.html) */
  var dial = q('.gm-dial');
  var dialKnob = q('.gm-dial-knob', dial);
  var dialOut = q('.gm-dial-value', dial);
  var dialTicks = q('.gm-dial-ticks', dial);
  var dialStatus = q('#gm-dial-status');
  var dialMin = 0, dialMax = 10, dialSweep = 135, dialStep = dialSweep * 2 / dialMax;
  var dialAngleOf = function (value) { return -dialSweep + value * dialStep; };
  var dialNormalize = function (value) { return clamp(Math.round(value), dialMin, dialMax); };
  var dialValue = dialNormalize(Number(dialKnob.getAttribute('aria-valuenow')) || 0);
  var dialDragAngle, dialOffset, dialPop;
  Array.from({ length: dialMax + 1 }, function (_, index) {
    var tick = document.createElement('i');
    tick.style.setProperty('--a', dialAngleOf(index) + 'deg');
    dialTicks.appendChild(tick);
  });
  var dialTickList = Array.from(dialTicks.children);
  var dialPos = GM.springValue([dialAngleOf(dialValue)], function (v) {
    dial.style.setProperty('--turn', v[0] + 'deg');
  }, GM.motionEnabled);
  function dialRender() {
    dialOut.value = String(dialValue);
    dialKnob.setAttribute('aria-valuenow', dialValue);
    dialStatus.textContent = 'Dial value ' + dialValue;
    dialTickList.forEach(function (tick, index) { tick.toggleAttribute('data-on', index <= dialValue); });
  }
  function dialSet(next, pointerTurn) {
    var previous = dialValue;
    dialValue = dialNormalize(next);
    var detent = dialAngleOf(dialValue);
    var turn = pointerTurn !== undefined && GM.motionEnabled() ? detent + (pointerTurn - detent) * .32 : detent;
    if (pointerTurn === undefined) dialPos.to([turn]);
    else dialPos.set([turn]);
    if (previous === dialValue) return;
    dialRender();
    if (dialPop) dialPop.cancel();
    if (GM.motionEnabled()) {
      dialPop = dialOut.animate([
        { transform: 'translateY(' + (dialValue > previous ? 7 : -7) + 'px)', opacity: .2 },
        { transform: 'none', opacity: 1 }
      ], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.2)' });
      dialTickList[dialValue].animate([{ scale: '1 1.6' }, { scale: '1 1' }], { duration: 300, easing: 'ease-out' });
    }
  }
  function dialPointerAngle(event) {
    var box = dial.getBoundingClientRect();
    var dx = event.clientX - (box.left + box.width / 2);
    var dy = event.clientY - (box.top + box.height / 2);
    if (Math.hypot(dx, dy) < box.width * .07) return dialDragAngle;
    var angle = Math.atan2(dx, -dy) * 180 / Math.PI;
    return Math.abs(angle) > dialSweep ? (dialDragAngle < 0 ? -dialSweep : dialSweep) : angle;
  }
  GM.bindDrag(dialKnob, {
    horizontal: true,
    start: function (event) {
      dialPos.stop();
      dialDragAngle = dialPos.value[0];
      dialOffset = dialPos.value[0] - dialPointerAngle(event);
      dial.dataset.dragging = '';
    },
    move: function (event) {
      var angle = dialPointerAngle(event);
      dialDragAngle = angle;
      var turn = GM.rubberBand(angle + dialOffset, -dialSweep, dialSweep, 22);
      dialSet((turn + dialSweep) / dialStep, turn);
    },
    end: function () {
      delete dial.dataset.dragging;
      dialPos.to([dialAngleOf(dialValue)]);
    }
  });
  dialKnob.addEventListener('keydown', function (event) {
    var delta = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 2, PageDown: -2 }[event.key];
    var next = delta === undefined ? null : dialValue + delta;
    if (event.key === 'Home') next = dialMin;
    if (event.key === 'End') next = dialMax;
    if (next === null) return;
    event.preventDefault();
    dialSet(next);
  });
  dialPos.set(dialPos.value);
  dialRender();

  /* Pebble Rating (inputs.html) */
  var pebWords = ['', 'Bad', 'Poor', 'Okay', 'Good', 'Great'];
  var pebGroup = q('.gm-pebbles');
  var pebWord = q('.gm-pebble-word', pebGroup);
  pebGroup.addEventListener('change', function (event) {
    var value = Number(event.target.value);
    pebWord.textContent = value + ' / 5 · ' + pebWords[value];
    if (!GM.motionEnabled()) return;
    for (var index = 1; index <= value; index++) {
      q('label[for="gm-pebble-' + index + '"]', pebGroup).animate(
        [{ transform: 'translateY(0) scale(1)' }, { transform: 'translateY(-7px) scale(1.12, .9)' }, { transform: 'none' }],
        { duration: 380, delay: (index - 1) * 45, easing: 'cubic-bezier(.3,.7,.4,1.4)' });
    }
  });

  /* Ripple Pad (visual.html) */
  var ripples = q('.gm-ripples');
  var rippleHold = null;
  function rippleDrop(x, y, strength) {
    if (!GM.motionEnabled()) return;
    for (var ring = 0; ring < 3; ring++) {
      (function (ring) {
        var wave = document.createElement('b');
        var size = 40 + strength * 150;
        wave.style.cssText = 'left:' + x + 'px;top:' + y + 'px;--d:' + size + 'px';
        ripples.appendChild(wave);
        wave.animate(
          [{ scale: .05, opacity: .9 }, { scale: 1, opacity: 0 }],
          { duration: 900 + strength * 600, delay: ring * 140, easing: 'cubic-bezier(.2,.6,.35,1)', fill: 'backwards' }
        ).onfinish = function () { wave.remove(); };
      })(ring);
    }
  }
  function rippleLocal(event) {
    var box = ripples.getBoundingClientRect();
    var scale = box.width / ripples.offsetWidth || 1;
    return [(event.clientX - box.left) / scale, (event.clientY - box.top) / scale];
  }
  GM.bindDrag(ripples, {
    start: function (event) {
      var xy = rippleLocal(event);
      var seed = document.createElement('span');
      seed.className = 'gm-seed';
      seed.style.cssText = 'left:' + xy[0] + 'px;top:' + xy[1] + 'px';
      ripples.appendChild(seed);
      rippleHold = { x: xy[0], y: xy[1], start: performance.now(), seed: seed, frame: 0 };
      (function grow() {
        if (!GM.motionEnabled()) return;
        seed.style.setProperty('--grow', 1 + Math.min(1, (performance.now() - rippleHold.start) / 1200) * 2.4);
        rippleHold.frame = requestAnimationFrame(grow);
      })();
    },
    end: function (_event, v) {
      cancelAnimationFrame(rippleHold.frame);
      rippleHold.seed.remove();
      if (v.released) rippleDrop(rippleHold.x, rippleHold.y, Math.min(1, (performance.now() - rippleHold.start) / 1200));
      rippleHold = null;
    }
  });
  ripples.addEventListener('keydown', function (event) {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    rippleDrop(ripples.offsetWidth / 2, ripples.offsetHeight / 2, event.repeat ? 0 : .5);
  });

  /* Leaf Tabs (index.html) */
  var leafTabs = q('.gm-tabs');
  var leafLeaf = q('.gm-tab-leaf', leafTabs);
  var leafPanel = q('#gm-leaf-panel');
  var leafBtns = qa('[role="tab"]', leafTabs);
  var leafData = [
    [2, 4, 3, 6, 5, 3, 4],
    [5, 7, 6, 8, 7, 9, 6],
    [3, 5, 8, 6, 9, 7, 10],
    [4, 6, 5, 7, 8, 9, 10]
  ];
  var leafNames = ['Daily trend', 'Weekly trend', 'Monthly trend', 'Yearly trend'];
  var leafIndex = 1, leafFlip;
  Array.from({ length: 7 }, function (_, bar) {
    var item = document.createElement('i');
    item.style.setProperty('--i', bar);
    leafPanel.appendChild(item);
  });
  var leafBars = Array.from(leafPanel.children);
  function leafPaint() {
    var series = leafData[leafIndex], peak = Math.max.apply(null, series);
    leafBars.forEach(function (bar, position) {
      bar.style.setProperty('--h', Math.round(series[position] / 10 * 56) + 'px');
      bar.style.setProperty('--tone', series[position] === peak ? 1 : 0.3 + series[position] * 0.04);
    });
    leafPanel.setAttribute('aria-label', leafNames[leafIndex]);
  }
  function leafSelect(next, focus) {
    if (next === leafIndex) return;
    var width = leafBtns[0].offsetWidth;
    var from = leafIndex * width, to = next * width;
    var turn = next > leafIndex ? -180 : 180;
    leafBtns.forEach(function (button, position) {
      button.setAttribute('aria-selected', String(position === next));
      button.tabIndex = position === next ? 0 : -1;
    });
    if (focus) leafBtns[next].focus();
    leafIndex = next;
    leafLeaf.style.setProperty('--index', next);
    if (leafFlip) leafFlip.cancel();
    if (GM.motionEnabled()) {
      leafFlip = leafLeaf.animate([
        { transform: 'translateX(' + from + 'px) rotateY(0deg)', filter: 'brightness(1)' },
        { transform: 'translateX(' + ((from + to) / 2) + 'px) translateZ(14px) rotateY(' + (turn / 2) + 'deg) scaleY(1.08)', filter: 'brightness(.82)', offset: .5 },
        { transform: 'translateX(' + to + 'px) rotateY(' + turn + 'deg)', filter: 'brightness(1)' }
      ], { duration: 460, easing: 'cubic-bezier(.45,.05,.25,1)' });
    }
    leafPaint();
  }
  leafTabs.addEventListener('click', function (event) {
    var button = event.target.closest('[role="tab"]');
    if (button) leafSelect(leafBtns.indexOf(button));
  });
  leafTabs.addEventListener('keydown', function (event) {
    var last = leafBtns.length - 1;
    var next = { ArrowRight: leafIndex + 1, ArrowLeft: leafIndex - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    leafSelect((next + leafBtns.length) % leafBtns.length, true);
  });
  leafLeaf.style.setProperty('--index', leafIndex);
  leafPaint();

  /* Bell Toggle (actions.html) */
  var bellBtn = q('.gm-bell');
  var bellState = q('.gm-bell-state');
  bellBtn.addEventListener('click', function () {
    var on = bellBtn.getAttribute('aria-pressed') !== 'true';
    bellBtn.setAttribute('aria-pressed', String(on));
    bellBtn.setAttribute('aria-label', on ? 'Bell toggle, notifications on' : 'Bell toggle, notifications off');
    bellState.textContent = on ? 'Notifications on' : 'Notifications off';
    if (!on || !GM.motionEnabled()) return;
    var swing = [0, 18, -15, 11, -7, 3, 0].map(function (deg) { return { rotate: deg + 'deg' }; });
    q('.gm-bell-body', bellBtn).animate(swing, { duration: 760, easing: 'ease-out' });
    q('.gm-bell-clapper', bellBtn).animate(swing.map(function (frame) {
      var deg = parseFloat(frame.rotate);
      return { rotate: (-deg * 1.4) + 'deg', translate: (deg * .08) + 'px 0' };
    }), { duration: 760, delay: 40, easing: 'ease-out' });
  });

  /* Ink Switch (index.html) */
  var inkBtn = q('.gm-ink');
  var inkFill = q('.gm-ink-fill', inkBtn);
  var inkKnob = q('.gm-ink-knob', inkBtn);
  var inkSplash = qa('.gm-ink-splash i', inkBtn);
  var inkStatus = q('#gm-ink-status');
  var inkMotions = [];
  function inkCancel() {
    inkMotions.forEach(function (motion) { motion.cancel(); });
    inkMotions = [];
  }
  inkBtn.addEventListener('click', function () {
    var on = inkBtn.getAttribute('aria-checked') !== 'true';
    inkBtn.setAttribute('aria-checked', String(on));
    inkStatus.textContent = on ? 'Ink switch on' : 'Ink switch off';
    inkCancel();
    if (!GM.motionEnabled()) return;
    inkMotions.push(inkKnob.animate([
      { scale: '1 1' },
      { scale: '1.3 .84', offset: .32 },
      { scale: '.94 1.06', offset: .68 },
      { scale: '1 1' }
    ], { duration: 520, easing: 'cubic-bezier(.3,.7,.4,1)' }));
    if (on) {
      inkMotions.push(inkFill.animate([
        { clipPath: 'circle(0px at 23px 50%)' },
        { clipPath: 'circle(14px at 23px 50%)', offset: .18 },
        { clipPath: 'circle(80px at 23px 50%)' }
      ], { duration: 640, easing: 'cubic-bezier(.2,.75,.25,1)' }));
      inkSplash.forEach(function (drop, index) {
        var angle = (-60 + index * 60) * Math.PI / 180;
        var x = Math.cos(angle) * (22 + index * 4), y = Math.sin(angle) * 14;
        inkMotions.push(drop.animate([
          { opacity: 1, transform: 'translate(0, 0) scale(1)' },
          { opacity: 1, transform: 'translate(' + x + 'px, ' + y + 'px) scale(.9)', offset: .55 },
          { opacity: 0, transform: 'translate(' + (x * 1.25) + 'px, ' + (y * 1.25) + 'px) scale(0)' }
        ], { duration: 460, delay: 40 + index * 30, easing: 'cubic-bezier(.2,.8,.3,1)' }));
      });
    } else {
      inkMotions.push(inkFill.animate([
        { clipPath: 'circle(80px at 61px 50%)' },
        { clipPath: 'circle(18px at 61px 50%)', offset: .7 },
        { clipPath: 'circle(0px at 61px 50%)' }
      ], { duration: 460, easing: 'cubic-bezier(.5,0,.3,1)' }));
    }
  });

  /* Scrub Wave (gestures.html) */
  var waveBars = q('.gm-wave-bars');
  var wavePlay = q('.gm-wave-play');
  var waveHeights = [12, 20, 30, 18, 38, 44, 26, 16, 34, 40, 22, 14, 28, 42, 36, 20, 12, 24, 38, 30, 18, 26, 44, 32, 16, 22, 34, 20, 14, 10];
  var waveItems = waveHeights.map(function (h) {
    var bar = document.createElement('i');
    bar.style.setProperty('--h', h + 'px');
    return waveBars.appendChild(bar);
  });
  var waveValue = 35, waveFrame = 0, waveBox;
  var wavePos = GM.springValue([waveValue], function (v) { waveSet(v[0]); }, GM.motionEnabled);
  function waveSet(next) {
    waveValue = clamp(next, 0, 100);
    var lit = Math.round(waveValue / 100 * waveItems.length);
    waveItems.forEach(function (bar, index) { bar.toggleAttribute('data-on', index < lit); });
    waveBars.setAttribute('aria-valuenow', Math.round(waveValue));
    waveBars.setAttribute('aria-valuetext', Math.round(waveValue) + ' percent');
  }
  function waveStop() {
    cancelAnimationFrame(waveFrame);
    waveFrame = 0;
    wavePlay.setAttribute('aria-pressed', 'false');
    wavePlay.setAttribute('aria-label', 'Play');
  }
  function waveRun(last) {
    waveFrame = requestAnimationFrame(function (now) {
      if (!GM.motionEnabled()) return waveStop();
      waveSet(waveValue + (now - last) / 60);
      if (waveValue >= 100) { waveSet(0); return waveStop(); }
      waveRun(now);
    });
  }
  wavePlay.addEventListener('click', function () {
    if (waveFrame) return waveStop();
    wavePos.stop();
    wavePlay.setAttribute('aria-pressed', 'true');
    wavePlay.setAttribute('aria-label', 'Pause');
    waveRun(performance.now());
  });
  function waveFromPointer(event) {
    wavePos.set([(event.clientX - waveBox.left) / waveBox.width * 100]);
  }
  GM.bindDrag(waveBars, {
    horizontal: true,
    start: function (event) {
      if (waveFrame) waveStop();
      wavePos.stop();
      waveBox = waveBars.getBoundingClientRect();
      waveFromPointer(event);
    },
    move: waveFromPointer,
    end: function (_event, v) {
      var velocity = v.vx / waveBox.width * 100;
      wavePos.to([clamp(waveValue + (v.released ? velocity * .07 : 0), 0, 100)], [velocity * .3]);
    }
  });
  waveBars.addEventListener('keydown', function (event) {
    var delta = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[event.key];
    if (event.key === 'Home') waveSet(0);
    else if (event.key === 'End') waveSet(100);
    else if (delta !== undefined) waveSet(waveValue + delta);
    else return;
    event.preventDefault();
    wavePos.stop();
  });
  waveSet(waveValue);

  /* Tide Progress (index.html) */
  var tideBtn = q('.gm-tide');
  var tideCanvas = q('canvas', tideBtn);
  var tideCtx = tideCanvas.getContext('2d');
  var tideStatus = q('#gm-tide-status');
  var tideTarget = .4, tideLevel = .4, tideVel = 0, tideSlosh = .02, tidePhase = 0;
  var tideColors = { accent: '$el', onAccent: '$bg', ink: '$el', soft: '$faint' };
  var tideFrame = 0, tideLast = 0, tideSize = 0, tideRatio = 1;
  function tideResize() {
    tideRatio = Math.min(window.devicePixelRatio || 1, 2);
    tideSize = tideBtn.clientWidth;
    tideCanvas.width = Math.round(tideSize * tideRatio);
    tideCanvas.height = Math.round(tideSize * tideRatio);
    tideDraw();
  }
  function tideSurface(offset, amplitude, tilt) {
    var base = tideSize * (1 - tideLevel);
    tideCtx.beginPath();
    tideCtx.moveTo(0, tideSize);
    for (var x = 0; x <= tideSize; x += 2) {
      var t = x / tideSize;
      tideCtx.lineTo(x, base + Math.sin(t * Math.PI * 2.2 + tidePhase + offset) * amplitude * tideSize + (t - .5) * tilt * tideSize);
    }
    tideCtx.lineTo(tideSize, tideSize);
    tideCtx.closePath();
  }
  function tideLabel(color) {
    tideCtx.fillStyle = color;
    tideCtx.font = '650 ' + Math.round(tideSize * .2) + 'px system-ui, sans-serif';
    tideCtx.textAlign = 'center';
    tideCtx.textBaseline = 'middle';
    tideCtx.fillText(Math.round(tideLevel * 100) + '%', tideSize / 2, tideSize / 2 + 1);
  }
  function tideDraw() {
    if (!tideSize) return;
    tideCtx.setTransform(tideRatio, 0, 0, tideRatio, 0, 0);
    tideCtx.clearRect(0, 0, tideSize, tideSize);
    var amplitude = tideLevel <= .002 || tideLevel >= .998 ? 0 : tideSlosh;
    var tilt = clamp(tideVel * .5, -.25, .25);
    tideSurface(1.6, amplitude * .8, -tilt * .6);
    tideCtx.fillStyle = tideColors.soft;
    tideCtx.fill();
    tideLabel(tideColors.ink);
    tideCtx.save();
    tideSurface(0, amplitude, tilt);
    tideCtx.fillStyle = tideColors.accent;
    tideCtx.fill();
    tideCtx.clip();
    tideLabel(tideColors.onAccent);
    tideCtx.restore();
  }
  function tideStep(now) {
    var dt = Math.min(.034, (now - tideLast) / 1000 || .016);
    tideLast = now;
    var acceleration = 46 * (tideTarget - tideLevel) - 10.5 * tideVel;
    tideVel += acceleration * dt;
    tideLevel = clamp(tideLevel + tideVel * dt, 0, 1);
    tideSlosh += (.016 + Math.min(.09, Math.abs(tideVel) * .22) - tideSlosh) * Math.min(1, dt * 3.2);
    tidePhase += dt * (2.2 + Math.abs(tideVel) * 6);
    tideDraw();
    tideFrame = requestAnimationFrame(tideStep);
  }
  function tideSync() {
    cancelAnimationFrame(tideFrame);
    tideFrame = 0;
    if (GM.motionEnabled() && !document.hidden) {
      tideLast = performance.now();
      tideFrame = requestAnimationFrame(tideStep);
    } else {
      tideLevel = tideTarget;
      tideVel = 0;
      tideSlosh = .016;
      tideDraw();
    }
    tideBtn.setAttribute('aria-label', 'Tide Progress ' + Math.round(tideTarget * 100) + '%');
  }
  tideBtn.addEventListener('click', function () {
    tideTarget = tideTarget >= .999 ? 0 : Math.min(1, Math.round((tideTarget + .25) * 4) / 4);
    tideSlosh = Math.min(.1, tideSlosh + .03);
    tideStatus.textContent = 'Tide Progress ' + Math.round(tideTarget * 100) + '%';
    if (!tideFrame) tideSync();
    tideBtn.setAttribute('aria-label', 'Tide Progress ' + Math.round(tideTarget * 100) + '%');
  });
  new ResizeObserver(tideResize).observe(tideBtn);
  document.addEventListener('visibilitychange', tideSync);
  tideResize();
  tideSync();

  /* Magnet Grid (visual.html) */
  var magnet = q('.gm-magnet');
  var dots = Array.from({ length: 40 }, function () { return magnet.appendChild(document.createElement('i')); });
  var magCursor, magCenters, magWidth, magHeight, magFrame = 0, magPoint;
  function magAttract(x, y) {
    if (magnet.offsetWidth !== magWidth || magnet.offsetHeight !== magHeight) {
      magWidth = magnet.offsetWidth;
      magHeight = magnet.offsetHeight;
      magCenters = dots.map(function (dot) { return [dot.offsetLeft + dot.offsetWidth / 2, dot.offsetTop + dot.offsetHeight / 2]; });
    }
    dots.forEach(function (dot, index) {
      var c = magCenters[index];
      var dx = x - c[0], dy = y - c[1];
      var distance = Math.hypot(dx, dy);
      var pull = Math.max(0, 1 - distance / 80);
      dot.style.setProperty('--x', (dx / (distance || 1)) * pull * 11 + 'px');
      dot.style.setProperty('--y', (dy / (distance || 1)) * pull * 11 + 'px');
      dot.style.setProperty('--p', pull.toFixed(3));
    });
  }
  function magRelease() {
    cancelAnimationFrame(magFrame);
    magFrame = 0;
    magCursor = null;
    dots.forEach(function (dot) {
      dot.style.setProperty('--x', '0px');
      dot.style.setProperty('--y', '0px');
      dot.style.setProperty('--p', 0);
    });
  }
  function magFollow(event) {
    var box = magnet.getBoundingClientRect();
    var scale = box.width / magnet.offsetWidth || 1;
    magCursor = { x: (event.clientX - box.left) / scale, y: (event.clientY - box.top) / scale };
    magAttract(magCursor.x, magCursor.y);
  }
  magnet.addEventListener('pointermove', function (event) {
    magPoint = event;
    if (!magFrame) magFrame = requestAnimationFrame(function () { magFrame = 0; magFollow(magPoint); });
  }, { passive: true });
  magnet.addEventListener('pointerdown', function (event) {
    if (event.isPrimary && event.button === 0) magFollow(event);
  });
  magnet.addEventListener('pointerleave', magRelease);
  magnet.addEventListener('blur', magRelease);
  magnet.addEventListener('keydown', function (event) {
    var move = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[event.key];
    if (!move) return;
    event.preventDefault();
    magCursor = magCursor || { x: magnet.offsetWidth / 2, y: magnet.offsetHeight / 2 };
    magCursor.x = clamp(magCursor.x + move[0], 0, magnet.offsetWidth);
    magCursor.y = clamp(magCursor.y + move[1], 0, magnet.offsetHeight);
    magAttract(magCursor.x, magCursor.y);
  });
  /* Flip Coin (color.html) */
  var coin = q('.gm-coin');
  var coinShadow = q('.gm-coin-shadow');
  var coinSide = 0, coinBusy = false;
  coin.addEventListener('click', function () {
    if (coinBusy) return;
    var next = Math.random() < .5 ? 0 : 1;
    var turns = 4 + next - coinSide + (Math.random() < .5 ? 2 : 0);
    var from = coinSide * 180, to = from + turns * 180;
    coinSide = next;
    coin.setAttribute('aria-label', 'Flip coin, showing ' + (coinSide ? 'moon' : 'sun'));
    if (!GM.motionEnabled()) { coin.style.transform = 'rotateY(' + to + 'deg)'; return; }
    coinBusy = true;
    var toss = coin.animate([
      { transform: 'translateY(0) rotateY(' + from + 'deg)' },
      { transform: 'translateY(-58px) rotateY(' + ((from + to) / 2) + 'deg)', easing: 'cubic-bezier(.2,.6,.4,1)' },
      { transform: 'translateY(0) rotateY(' + to + 'deg)', easing: 'cubic-bezier(.6,0,.8,.4)' },
      { transform: 'translateY(-6px) rotateY(' + to + 'deg)', offset: .9 },
      { transform: 'translateY(0) rotateY(' + to + 'deg)' }
    ], { duration: 900, fill: 'forwards' });
    coinShadow.animate(
      [{ scale: '1', opacity: 1 }, { scale: '.5', opacity: .4 }, { scale: '1', opacity: 1 }],
      { duration: 820 });
    toss.onfinish = function () {
      coin.style.transform = 'rotateY(' + (to % 360) + 'deg)';
      toss.cancel();
      coinBusy = false;
    };
  });

  /* Opening beats: the ring fills and the plane flies on load, the
     domino topples once, then everything rests for the user. */
  setTimeout(function () { dlBtn.click(); }, 400);
  setTimeout(function () { domino.setAttribute('aria-pressed', 'true'); }, 800);
  setTimeout(function () { sendFly(); }, 1000);
  setTimeout(function () { domino.setAttribute('aria-pressed', 'false'); }, 3000);
})();
</script>""").substitute(
        physics=GM_PHYSICS, el=el, faint=faint, dim=dim, card=card, bg=bg,
        tcol=tcol, gm_spring=GM_SPRING, gm_ease=GM_EASE,
        gm_press=GM_PRESS_EASE, gm_return=GM_RETURN_EASE,
        cells="".join(cells))
    return _sig_gm_wrap(
        "twenty-four micro-interactions from episode 04",
        "Ported from the author's own repo (guanmo-ai/ui-moments, MIT): Download Ring, Paper Plane, Swipe Confirm, Bookmark, Checklist, Elastic String, Domino Row, Jelly Cube, Odometer, Radial Menu, Snap Grid, Rocker Switch, Bloom Toggle, Merge Drops, Detent Dial, Pebble Rating, Ripple Pad, Leaf Tabs, Bell Toggle, Ink Switch, Scrub Wave, Tide Progress, Magnet Grid, Flip Coin. Bookmark is a video-frame approximation; the remaining video-only cells have no repo implementation and are not here.",
        inner, tok)


def _sig_guanmo_05(tok):
    el = tok["element"]
    faint = tok["faint"]
    dim = tok["dim"]
    card = tok["card"]
    bg = tok["bg"]
    tcol = tok["text_on_card"]
    cells = []

    def cell(title, caption, widget, delay, io=False, cell_id=None):
        attrs = ''
        if cell_id:
            attrs += f' id="{cell_id}"'
        if io:
            attrs += ' data-io=""'
        cells.append(
            f'<div class="gm-cell"{attrs} style="animation-delay: {delay}s">'
            f'<div class="gm-stage">{widget}</div>'
            f'<div class="gm-cap"><h3>{title}</h3><p>{caption}</p></div></div>')

    # 1. Pull Cord Lamp (color.html, verbatim logic)
    cell("Pull Cord Lamp", "Pull down", """<div class="gm-lamp">
      <span class="gm-lamp-light" aria-hidden="true"></span><span class="gm-lamp-shade" aria-hidden="true"></span><span class="gm-lamp-bulb" aria-hidden="true"></span><span class="gm-lamp-cord" aria-hidden="true"></span>
      <button class="gm-lamp-bead" type="button" role="switch" aria-checked="false" aria-label="Pull cord lamp"></button>
    </div>""", 0)

    # 2. Magnet Grid (visual.html, verbatim logic)
    cell("Magnet Grid", "Move the pointer", """<div class="gm-magnet" tabindex="0" role="img" aria-label="Magnet grid: move the pointer or use the arrow keys and the dots gather toward it"></div>""", 0.2)

    # 3. Hue Orbit (color.html, verbatim logic)
    cell("Hue Orbit", "Circle to pick", """<div class="gm-hue" role="slider" tabindex="0" aria-label="Hue orbit" aria-valuemin="0" aria-valuemax="330" aria-valuenow="270" style="--hue:270"><span class="gm-hue-core"></span></div>""", 0.4, io=True, cell_id="gm-cell-hue")

    # 4. Breath Orb (gestures.html, verbatim)
    cell("Breath Orb", "Breathe along", """<button class="gm-orb" type="button" aria-pressed="false" aria-label="Pause breathing"><span class="gm-ring gm-ring-2"></span><span class="gm-ring"></span><span class="gm-core"></span></button>""", 0, io=True, cell_id="gm-cell-orb")

    # 5. Hold to Confirm (index.html, verbatim logic)
    cell("Hold to Confirm", "Hold to delete", """<div class="gm-hold-wrap">
      <button class="gm-hold" type="button" aria-describedby="gm-hold-status">
        <span class="gm-hold-fill" aria-hidden="true"></span>
        <span class="gm-hold-label"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M4 6h12M8 6V4h4v2m-6.5 0 .7 10h7.6l.7-10M8.5 9v4.5m3-4.5v4.5"/></svg><span>Hold to delete</span></span>
        <svg class="gm-hold-check" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>
      </button>
      <p class="gm-hold-hint" id="gm-hold-status" aria-live="polite"></p>
    </div>""", 0.2)

    # 6. Flip Coin (color.html, verbatim logic)
    cell("Flip Coin", "Tap to flip", """<div class="gm-coin-wrap">
      <span class="gm-coin-shadow" aria-hidden="true"></span>
      <button class="gm-coin" type="button" aria-label="Flip coin, showing sun"><span class="gm-coin-face gm-coin-sun"></span><span class="gm-coin-face gm-coin-moon"></span></button>
    </div>""", 0.4)

    # 7. Ripple Pad (visual.html, verbatim logic)
    cell("Ripple Pad", "Tap or hold", """<div class="gm-ripples" tabindex="0" role="button" aria-label="Ripple pad: tap to make ripples; hold longer for bigger ones"></div>""", 0)

    # 8. Bloom Toggle (visual.html, verbatim logic)
    cell("Bloom Toggle", "Tap to bloom", """<button class="gm-bloom" type="button" role="switch" aria-checked="false" aria-label="Bloom toggle"></button>""", 0.2)


    # 9. Jelly (visual.html, press-wobble variant of the ep04 Jelly Cube)
    cell("Jelly", "Press to wobble", """<button class="gm-jelly" type="button" aria-label="Jelly: drag or use arrow keys, press to wobble">
      <span class="gm-jelly-cube"><span class="gm-jelly-surface"></span></span>
    </button>""", 0.4)

    # 10. Chip Input (inputs.html, verbatim logic)
    cell("Chip Input", "Press Enter", """<div class="gm-chips" role="group" aria-label="Chip input">
      <input type="text" placeholder="Press Enter" aria-label="New tag" enterkeyhint="done" maxlength="8">
    </div><span class="sr-only" id="gm-chips-status" aria-live="polite"></span>""", 0)

    # 11. Pull to Refresh (gestures.html, verbatim logic)
    cell("Pull to Refresh", "Drag down", """<div class="gm-pull" tabindex="0" role="button" aria-label="Pull to refresh">
      <svg class="gm-pull-spin" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/></svg>
      <div class="gm-pull-list" aria-hidden="true"></div>
      <span class="sr-only" id="gm-pull-status" aria-live="polite"></span>
    </div>""", 0.2)

    # 12. Copy Button (actions.html, verbatim logic)
    cell("Copy Button", "Tap to copy", """<button class="gm-copy" type="button">
      <span class="gm-copy-icon" aria-hidden="true"><svg class="gm-copy-clip" viewBox="0 0 20 20"><rect x="6.5" y="6.5" width="10" height="10" rx="2.5"/><path d="M13.5 6.5V5a1.5 1.5 0 0 0-1.5-1.5H5A1.5 1.5 0 0 0 3.5 5v7A1.5 1.5 0 0 0 5 13.5h1.5"/></svg><svg class="gm-copy-check" viewBox="0 0 20 20"><path d="M4.5 10.5l3.5 3.5 7.5-8"/></svg></span>
      <span class="gm-copy-swap"><span>Copy link</span><span aria-hidden="true">Copied</span></span>
    </button><span class="sr-only" id="gm-copy-status" aria-live="polite"></span>""", 0.4)

    # 13. Plan Picker (inputs.html, verbatim logic)
    cell("Plan Picker", "Pick a plan", """<fieldset class="gm-plans"><legend class="sr-only">Choose a plan</legend>
      <span class="gm-plan-ring" aria-hidden="true"></span>
      <label><input type="radio" name="gm-plan" value="basic"><b>Basic</b><small>Free</small></label>
      <label><input type="radio" name="gm-plan" value="pro" checked><b>Pro</b><small>$4/mo</small></label>
      <label><input type="radio" name="gm-plan" value="team"><b>Team</b><small>$12/mo</small></label>
    </fieldset>""", 0)

    # 14. Notch Slider (inputs.html, verbatim logic)
    cell("Notch Slider", "Drag to size", """<div class="gm-notch" style="--v:2">
      <div class="gm-notch-labels" aria-hidden="true"><span>XS</span><span>S</span><span data-on>M</span><span>L</span><span>XL</span></div>
      <input type="range" min="0" max="4" step="1" value="2" aria-label="Notch slider" aria-valuetext="M">
      <div class="gm-notch-track" aria-hidden="true"><span class="gm-notch-fill"></span><i style="--n:0"></i><i style="--n:1"></i><i style="--n:2"></i><i style="--n:3"></i><i style="--n:4"></i><span class="gm-notch-thumb"></span></div>
    </div>""", 0.2)

    # 15. Code Shake (actions.html, verbatim logic)
    cell("Code Shake", "Shakes when wrong", """<div class="gm-code">
      <div class="gm-code-boxes" role="group" aria-label="Verification code" aria-describedby="gm-code-hint">
        <input inputmode="numeric" autocomplete="one-time-code" maxlength="1" aria-label="Digit 1">
        <input inputmode="numeric" maxlength="1" aria-label="Digit 2">
        <input inputmode="numeric" maxlength="1" aria-label="Digit 3">
        <input inputmode="numeric" maxlength="1" aria-label="Digit 4">
      </div>
      <p class="gm-code-hint" id="gm-code-hint" aria-live="polite">Try 2468</p>
    </div>""", 0.4)

    # 16. Strength Meter (inputs.html, verbatim logic)
    cell("Strength Meter", "Type to test", """<div class="gm-secret">
      <div class="gm-secret-field">
        <input type="password" value="moments" aria-label="Password" aria-describedby="gm-secret-note" autocomplete="new-password" spellcheck="false">
        <button class="gm-secret-eye" type="button" aria-label="Show password" aria-pressed="false"><svg viewBox="0 0 20 20" aria-hidden="true"><path class="gm-secret-lid" d="M2 10s3-5.5 8-5.5S18 10 18 10s-3 5.5-8 5.5S2 10 2 10Z"/><circle class="gm-secret-lid" cx="10" cy="10" r="2.4"/><path class="gm-secret-slash" d="M3.5 3.5l13 13"/></svg></button>
      </div>
      <div class="gm-secret-meter" aria-hidden="true"><i style="--n:0"></i><i style="--n:1"></i><i style="--n:2"></i><i style="--n:3"></i></div>
      <p class="gm-secret-note" id="gm-secret-note" aria-live="polite"><span>Strength</span><strong>Fair</strong></p>
    </div>""", 0)

    # 17. Step Track (gestures.html, verbatim logic)
    cell("Step Track", "Step through", """<div class="gm-steps">
      <div class="gm-steps-track" role="progressbar" tabindex="0" aria-label="Step track" aria-valuemin="1" aria-valuemax="4" aria-valuenow="2" style="--f:.333"><span class="gm-steps-line"></span><i data-on></i><i data-on></i><i></i><i></i></div>
      <div class="gm-steps-nav"><button type="button" data-step="-1" aria-label="Previous step"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 5l-5 5 5 5"/></svg></button><button type="button" data-step="1" aria-label="Next step"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 5l5 5-5 5"/></svg></button></div>
    </div>""", 0.2)

    inner = Template("""$physics
<style>
.sig-gm-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 14px; width: 100%; max-width: 720px; margin: 0 auto; }
.gm-cell { background: $card; border-radius: 22px; overflow: hidden; animation: sig-cell-in 0.7s $gm_ease both; }
.gm-stage { position: relative; display: grid; place-items: center; height: 220px; overflow: hidden; }
.gm-cap { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 11px 14px 14px; }
.gm-cap h3 { margin: 0; font-size: 14px; font-weight: 650; color: $tcol; }
.gm-cap p { margin: 0; font-size: 12px; color: $dim; text-align: right; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
/* Pull Cord Lamp (color.html) */
.gm-lamp { position: relative; width: 120px; height: 150px; }
.gm-lamp-shade { position: absolute; top: 6px; left: 50%; width: 64px; height: 34px; margin-left: -32px; border-radius: 32px 32px 8px 8px; background: $card; box-shadow: 0 1px 2px rgba(0,0,0,.1), 0 6px 18px rgba(0,0,0,.07); }
.gm-lamp-bulb { position: absolute; top: 34px; left: 50%; width: 22px; height: 22px; margin-left: -11px; border-radius: 50%; background: $faint; transition: background .3s, box-shadow .4s; }
.gm-lamp-light { position: absolute; top: 40px; left: 50%; width: 150px; height: 120px; margin-left: -75px; background: radial-gradient(ellipse 50% 70% at 50% 0, rgba(242,179,61,.45), transparent 70%); clip-path: polygon(38% 0, 62% 0, 100% 100%, 0 100%); opacity: 0; transition: opacity .35s; pointer-events: none; }
.gm-lamp[data-on] .gm-lamp-bulb { background: #f2b33d; box-shadow: 0 0 18px 6px rgba(242,179,61,.6); }
.gm-lamp[data-on] .gm-lamp-light { opacity: 1; }
.gm-lamp-cord { position: absolute; top: 30px; left: calc(50% + 24px); width: 2px; height: 100px; background: $dim; transform: scaleY(var(--cord, .52)); transform-origin: top; }
.gm-lamp-bead { position: absolute; top: 78px; translate: 0 var(--pull, 0px); left: calc(50% + 25px); width: 16px; height: 20px; margin-left: -8px; padding: 0; border: 0; border-radius: 8px; background: $dim; cursor: grab; touch-action: pan-x; transition: background .2s; }
.gm-lamp-bead:hover { background: $el; }
.gm-lamp-bead[data-pointer-active] { scale: .96; }
/* Magnet Grid (visual.html) */
.gm-magnet { display: grid; grid-template-columns: repeat(8, 1fr); place-items: center; width: 210px; height: 140px; padding: 14px; border-radius: 18px; cursor: crosshair; }
.gm-magnet i { width: 7px; height: 7px; border-radius: 50%; background: $el; opacity: calc(.28 + var(--p, 0) * .72); transform: translate(var(--x, 0), var(--y, 0)) scale(calc(1 + var(--p, 0) * 1.5)); transition: transform .45s $gm_spring, opacity .3s; }
/* Hue Orbit (color.html) */
.gm-hue { position: relative; width: 150px; height: 150px; border-radius: 50%; cursor: grab; touch-action: pan-y; }
.gm-hue[data-pointer-active] .gm-hue-core { scale: .96; }
.gm-hue i { position: absolute; top: 50%; left: 50%; width: 16px; height: 16px; margin: -8px; border-radius: 50%; background: oklch(.72 .15 var(--h)); transform: rotate(var(--h)) translateY(-62px) scale(var(--s, 1)); transition: transform .35s $gm_spring, box-shadow .3s; }
.gm-hue i[data-on] { --s: 1.45; box-shadow: 0 0 0 3px $card, 0 0 0 4.5px oklch(.72 .15 var(--h)); }
.gm-hue-core { position: absolute; inset: 40px; border-radius: 50%; background: oklch(.72 .15 var(--hue)); box-shadow: 0 10px 28px -6px oklch(.6 .17 var(--hue) / .7); transition: background .25s, box-shadow .25s; }
/* Breath Orb (gestures.html) */
.gm-orb { position: relative; display: grid; place-items: center; width: var(--orb-size, 130px); height: var(--orb-size, 130px); padding: 0; border: 0; border-radius: 50%; background: none; cursor: pointer; }
.gm-orb span { position: absolute; inset: 0; border-radius: 50%; animation: gm-orb-breathe var(--orb-dur, 8s) ease-in-out infinite; }
.gm-orb .gm-core { inset: 24%; background: $el; }
.gm-orb .gm-ring { border: 1.5px solid rgba(255,255,255,.35); animation-delay: -.25s; }
.gm-orb .gm-ring-2 { inset: -6%; border-color: rgba(255,255,255,.15); animation-delay: -.5s; }
.gm-orb[aria-pressed="true"] span { animation-play-state: paused; }
@keyframes gm-orb-breathe { 0%, 100% { scale: .62; } 50% { scale: 1; } }
/* Hold to Confirm (index.html) */
.gm-hold-wrap { position: relative; }
.gm-hold { position: relative; display: grid; place-items: center; width: 168px; height: 50px; padding: 0; border: 1px solid rgba(255,255,255,.32); border-radius: 25px; background: $card; color: $el; font-size: 14px; font-weight: 620; overflow: hidden; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none; touch-action: manipulation; cursor: pointer; transition: width .55s $gm_spring, scale .25s $gm_spring, background .3s, color .3s; }
.gm-hold[data-holding] { scale: .965; }
.gm-hold-fill { position: absolute; inset: 0; background: rgba(255,255,255,.1); transform-origin: left center; scale: 0 1; }
.gm-hold-label { position: relative; display: inline-flex; align-items: center; gap: 7px; white-space: nowrap; transition: opacity .2s, filter .2s; }
.gm-hold-label svg { width: 16px; height: 16px; flex: none; }
.gm-hold-check { position: absolute; width: 22px; height: 22px; fill: none; stroke: currentColor; stroke-width: 2.4; stroke-linecap: round; stroke-linejoin: round; stroke-dasharray: 24; stroke-dashoffset: 24; transition: stroke-dashoffset .4s $gm_ease .2s; }
.gm-hold[data-done] { width: 50px; background: $el; color: $bg; cursor: default; }
.gm-hold[data-done] .gm-hold-label { opacity: 0; filter: blur(3px); }
.gm-hold[data-done] .gm-hold-fill { opacity: 0; }
.gm-hold[data-done] .gm-hold-check { stroke-dashoffset: 0; }
.gm-hold-hint { position: absolute; top: calc(100% + 10px); left: 50%; translate: -50% 0; margin: 0; white-space: nowrap; font-size: 12px; color: $dim; opacity: 0; transition: opacity .25s; }
.gm-hold-hint[data-show] { opacity: 1; }
/* Flip Coin (color.html) */
.gm-coin-wrap { position: relative; display: grid; place-items: center; width: 120px; height: 150px; perspective: 500px; }
.gm-coin { position: relative; width: 72px; height: 72px; padding: 0; border: 0; border-radius: 50%; background: none; transform-style: preserve-3d; cursor: pointer; }
.gm-coin-face { position: absolute; inset: 0; display: grid; place-items: center; border-radius: 50%; backface-visibility: hidden; box-shadow: inset 0 0 0 4px rgba(0,0,0,.08), inset 0 -5px 10px rgba(0,0,0,.12); }
.gm-coin-sun { background: #e09a2b; }
.gm-coin-moon { background: #6b74c9; transform: rotateY(180deg); }
.gm-coin-sun::before { width: 26px; height: 26px; content: ''; border-radius: 50%; background: #fff; opacity: .9; box-shadow: 0 0 0 5px rgba(255,255,255,.25); }
.gm-coin-moon::before { width: 28px; height: 28px; content: ''; border-radius: 50%; box-shadow: inset -8px 4px 0 0 #fff; opacity: .9; rotate: -20deg; }
.gm-coin-shadow { position: absolute; bottom: 14px; width: 54px; height: 10px; border-radius: 50%; background: rgba(0,0,0,.18); filter: blur(2px); }
/* Ripple Pad (visual.html) */
.gm-ripples { position: relative; width: 210px; height: 140px; border-radius: 18px; overflow: hidden; background: rgba(255,255,255,.07); box-shadow: inset 0 0 0 1px $faint; cursor: pointer; touch-action: pan-y; }
.gm-ripples b { position: absolute; width: var(--d); height: var(--d); margin: calc(var(--d) / -2); border: 2px solid $el; border-radius: 50%; pointer-events: none; }
.gm-ripples .gm-seed { position: absolute; width: 10px; height: 10px; margin: -5px; border-radius: 50%; background: $el; pointer-events: none; scale: var(--grow, 1); transition: scale .1s linear; }
/* Bloom Toggle (visual.html) */
.gm-bloom { position: relative; width: 110px; height: 110px; padding: 0; border: 0; border-radius: 50%; background: none; cursor: pointer; }
.gm-bloom i { position: absolute; top: 50%; left: 50%; width: 30px; height: 46px; margin: -46px 0 0 -15px; border-radius: 50% 50% 50% 50% / 62% 62% 38% 38%; background: rgba(255,255,255,.7); transform-origin: 50% 100%; transform: rotate(var(--r)) scale(.3, .2); opacity: .5; transition: transform .55s $gm_spring calc(var(--n) * 35ms), opacity .3s, background .3s; }
.gm-bloom[aria-checked="true"] i { transform: rotate(var(--r)) scale(1); opacity: 1; background: $el; }
.gm-bloom::after { position: absolute; inset: 41px; content: ''; border-radius: 50%; background: $card; box-shadow: 0 1px 2px rgba(0,0,0,.1), 0 6px 18px rgba(0,0,0,.07); transition: scale .45s $gm_spring, background .3s; }
.gm-bloom[aria-checked="true"]::after { background: $bg; scale: .8; }
.gm-bloom:hover::after { scale: 1.08; }
/* Jelly Cube */
.gm-jelly { display: grid; place-items: center; width: 210px; height: 140px; padding: 0; border: 0; background: none; cursor: grab; }
.gm-jelly[data-drag] { cursor: grabbing; }
.gm-jelly[data-drag] .gm-jelly-cube { scale: .96; }
.gm-jelly-cube { width: 62px; height: 62px; will-change: transform; transition: scale 45ms $gm_press; }
.gm-jelly-surface { display: block; width: 100%; height: 100%; border-radius: 18px; background: linear-gradient(145deg, $el, $el); box-shadow: inset 0 -6px 12px rgba(0,0,0,.12), 0 1px 2px rgba(0,0,0,.1), 0 6px 18px rgba(0,0,0,.07); transform: rotate(var(--angle, 0deg)) scale(calc(1 + var(--stretch, 0)), calc(1 - var(--stretch, 0) * .6)) rotate(calc(-1 * var(--angle, 0deg))); }
.gm-jelly-surface::after { display: block; width: 18px; height: 9px; margin: 11px 0 0 12px; content: ''; border-radius: 50%; background: rgba(0,0,0,.25); rotate: -18deg; }

/* Chip Input (inputs.html) */
.gm-chips { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; width: 200px; min-height: 46px; padding: 7px; border: 1px solid $faint; border-radius: 13px; background: $card; cursor: text; transition: border-color .25s, box-shadow .25s; }
.gm-chips:focus-within { border-color: $el; box-shadow: 0 0 0 4px $faint; }
.gm-chip { display: inline-flex; align-items: center; gap: 3px; height: 28px; padding: 0 4px 0 10px; border-radius: 8px; background: $faint; color: $el; font-size: 13px; font-weight: 560; white-space: nowrap; animation: gm-chip-in .38s $gm_spring; }
.gm-chip button { display: grid; place-items: center; width: 20px; height: 20px; padding: 0; border: 0; border-radius: 6px; background: none; color: inherit; font-size: 15px; line-height: 1; opacity: .7; cursor: pointer; }
.gm-chip button:hover { opacity: 1; background: rgba(255,255,255,.07); }
.gm-chips input { flex: 1; min-width: 64px; height: 28px; padding: 0 4px; border: 0; outline: 0; background: none; font-size: 14px; color: $el; }
.gm-chips input::placeholder { color: $dim; }
@keyframes gm-chip-in { from { scale: .6; opacity: 0; } }
/* Pull to Refresh (gestures.html) */
.gm-pull { position: relative; width: 196px; height: 138px; border-radius: 16px; background: $card; box-shadow: inset 0 0 0 1px $faint; overflow: hidden; cursor: grab; touch-action: pan-x; }
.gm-pull-spin { position: absolute; top: 10px; left: 50%; width: 22px; height: 22px; margin-left: -11px; opacity: var(--o, 0); rotate: calc(var(--p, 0) * 270deg); }
.gm-pull-spin circle { fill: none; stroke: $el; stroke-width: 2.4; stroke-linecap: round; stroke-dasharray: 50; stroke-dashoffset: calc(50 - var(--p, 0) * 38); }
.gm-pull[data-state="loading"] .gm-pull-spin { opacity: 1; animation: gm-pull-spin .7s linear infinite; }
@keyframes gm-pull-spin { to { rotate: 1turn; } }
.gm-pull-list { display: grid; gap: 8px; padding: 14px; transform: translateY(calc(var(--y, 0) * 1px)); transition: scale 130ms $gm_return; }
.gm-pull[data-drag] .gm-pull-list { scale: .96; }
.gm-pull-row { display: grid; grid-template-columns: 20px 1fr; align-items: center; gap: 8px; }
.gm-pull-row b { width: 20px; height: 20px; border-radius: 50%; background: $faint; }
.gm-pull-row span { height: 6px; border-radius: 3px; background: $faint; width: var(--w); }
.gm-pull-row[data-new] b { background: $el; }
.gm-pull-row[data-new] { animation: gm-pull-new .5s $gm_ease; }
@keyframes gm-pull-new { from { opacity: 0; translate: 0 -10px; } }
/* Copy Button (actions.html) */
.gm-copy { display: inline-flex; align-items: center; justify-content: center; gap: 9px; height: 46px; padding: 0 20px; border: 1px solid $faint; border-radius: 23px; background: $card; color: $el; font-size: 14px; font-weight: 620; cursor: pointer; transition: scale .3s $gm_spring, background .3s, color .3s, border-color .3s; }
.gm-copy:active { scale: .95; transition-duration: .1s; }
.gm-copy[data-done] { color: $el; border-color: $dim; }
.gm-copy-icon { display: grid; }
.gm-copy-icon svg { grid-area: 1 / 1; width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.7; stroke-linecap: round; stroke-linejoin: round; transition: scale .35s $gm_spring, opacity .2s; }
.gm-copy-icon .gm-copy-check { stroke-width: 2.2; stroke-dasharray: 16; stroke-dashoffset: 16; transition: stroke-dashoffset .35s $gm_ease .1s; }
.gm-copy[data-done] .gm-copy-icon .gm-copy-clip { scale: .4; opacity: 0; }
.gm-copy[data-done] .gm-copy-icon .gm-copy-check { stroke-dashoffset: 0; }
.gm-copy-swap { display: grid; overflow: hidden; }
.gm-copy-swap > * { grid-area: 1 / 1; transition: translate .4s $gm_spring, opacity .25s; }
.gm-copy-swap > :last-child { translate: 0 110%; opacity: 0; }
.gm-copy[data-done] .gm-copy-swap > :first-child { translate: 0 -110%; opacity: 0; }
.gm-copy[data-done] .gm-copy-swap > :last-child { translate: 0 0; opacity: 1; }
/* Plan Picker (inputs.html) */
.gm-plans { --gm-plan-gap: 8px; position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: var(--gm-plan-gap); width: 206px; min-width: 0; margin: 0; padding: 0; border: 0; }
.gm-plans label { position: relative; display: grid; align-content: center; gap: 2px; height: 86px; padding: 0 10px; border: 1px solid $faint; border-radius: 14px; background: $card; cursor: pointer; transition: translate .3s $gm_spring; }
.gm-plans label:hover:not(:has(input:checked)) { translate: 0 -2px; }
.gm-plans input { position: absolute; opacity: 0; pointer-events: none; }
.gm-plans b { font-size: 13px; font-weight: 650; color: $el; }
.gm-plans small { font-size: 12px; color: $dim; }
.gm-plans input:checked ~ small { color: $el; }
.gm-plans input:focus-visible ~ b { text-decoration: underline; text-underline-offset: 3px; }
.gm-plan-ring { position: absolute; top: 0; left: 0; width: calc((100% - 2 * var(--gm-plan-gap)) / 3); height: 100%; border: 2px solid $el; border-radius: 14px; pointer-events: none; z-index: 1; translate: calc(var(--plan-index, 1) * (100% + var(--gm-plan-gap))) 0; transition: translate .5s $gm_spring; }
.gm-plan-ring::after { position: absolute; top: -8px; right: -8px; display: grid; place-items: center; width: 20px; height: 20px; content: '✓'; border-radius: 50%; background: $el; color: $bg; font-size: 12px; font-weight: 700; }
.gm-plan-ring[data-move] { animation: gm-ring-squash .5s $gm_ease; }
@keyframes gm-ring-squash { 40% { scale: 1.08 .94; } }
/* Notch Slider (inputs.html) */
.gm-notch { position: relative; width: 210px; padding-top: 26px; }
.gm-notch-labels { position: absolute; inset: 0 0 auto; display: flex; justify-content: space-between; font-size: 12px; color: $dim; }
.gm-notch-labels span { width: 34px; text-align: center; transition: color .25s, translate .35s $gm_spring, font-weight .25s; }
.gm-notch-labels span[data-on] { color: $el; font-weight: 650; translate: 0 -3px; }
.gm-notch-track { position: relative; height: 34px; border-radius: 17px; background: $faint; }
.gm-notch-track i { position: absolute; top: 50%; width: 4px; height: 4px; margin: -2px; border-radius: 50%; background: $dim; opacity: .5; left: calc(20px + var(--n) * (100% - 40px) / 4); }
.gm-notch-thumb { position: absolute; top: 3px; height: 28px; width: 34px; border-radius: 14px; left: calc(var(--v) * (100% - 40px) / 4 + 3px); background: $card; box-shadow: 0 1px 2px rgba(0,0,0,.1), 0 6px 18px rgba(0,0,0,.07); transition: left .45s $gm_spring, width .3s $gm_spring, margin .3s $gm_spring; }
.gm-notch[data-drag] .gm-notch-thumb { width: 44px; margin-left: -5px; scale: .96; }
.gm-notch-fill { position: absolute; inset: 0 auto 0 0; width: calc(var(--v) * (100% - 40px) / 4 + 37px); border-radius: 17px; background: $faint; transition: width .45s $gm_spring; }
.gm-notch input { position: absolute; inset: 26px 0 0; width: 100%; height: 34px; margin: 0; opacity: 0; cursor: grab; touch-action: pan-y; z-index: 1; }
.gm-notch input:focus-visible ~ .gm-notch-track { outline: 2px solid $el; outline-offset: 3px; }
/* Code Shake (actions.html) */
.gm-code { display: grid; justify-items: center; gap: 10px; }
.gm-code-boxes { display: flex; gap: 8px; }
.gm-code-boxes input { width: 42px; height: 50px; padding: 0; border: 1.5px solid $faint; border-radius: 12px; background: $card; text-align: center; font-size: 22px; font-weight: 650; color: $el; caret-color: $el; outline: 0; transition: border-color .2s, background .3s, color .3s, box-shadow .2s; }
.gm-code-boxes input:focus { border-color: $el; box-shadow: 0 0 0 4px $faint; }
.gm-code[data-state="error"] input { border-color: $dim; color: $dim; border-style: dashed; }
.gm-code[data-state="ok"] input { border-color: $el; background: $faint; color: $el; }
.gm-code-hint { margin: 0; font-size: 12px; color: $dim; }
.gm-code[data-state="error"] .gm-code-hint { color: $dim; }
.gm-code[data-state="ok"] .gm-code-hint { color: $el; }
/* Strength Meter (inputs.html) */
.gm-secret { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; width: 200px; }
.gm-secret-field { display: flex; align-items: center; height: 44px; padding: 0 6px 0 14px; border: 1px solid $faint; border-radius: 12px; background: $card; transition: border-color .25s, box-shadow .25s; }
.gm-secret-field:focus-within { border-color: $el; box-shadow: 0 0 0 4px $faint; }
.gm-secret-field input { flex: 1; min-width: 0; height: 100%; padding: 0; border: 0; outline: 0; background: none; font-size: 15px; letter-spacing: .04em; color: $el; }
.gm-secret-eye { display: grid; place-items: center; flex: 0 0 34px; height: 34px; padding: 0; border: 0; border-radius: 9px; background: none; color: $dim; cursor: pointer; }
.gm-secret-eye:hover { color: $el; background: $faint; }
.gm-secret-eye svg { width: 20px; height: 20px; fill: none; stroke: currentColor; stroke-width: 1.6; stroke-linecap: round; }
.gm-secret-eye .gm-secret-slash { stroke-dasharray: 22; stroke-dashoffset: 0; transition: stroke-dashoffset .3s $gm_ease; }
.gm-secret-eye[aria-pressed="true"] .gm-secret-slash { stroke-dashoffset: 22; }
.gm-secret-eye .gm-secret-lid { transform-origin: center; transition: scale .25s $gm_ease; }
.gm-secret-meter { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; }
.gm-secret-meter i { height: 5px; border-radius: 3px; background: $faint; overflow: hidden; }
.gm-secret-meter i::after { display: block; height: 100%; content: ''; background: var(--tone, $el); transform: scaleX(0); transform-origin: left; transition: transform .35s $gm_ease calc(var(--n) * 50ms), background .3s; }
.gm-secret-meter i[data-on]::after { transform: scaleX(1); }
.gm-secret-note { display: flex; justify-content: space-between; margin: 0; font-size: 12px; color: $dim; }
.gm-secret-note strong { color: var(--tone, $dim); font-weight: 650; transition: color .3s; }
/* Step Track (gestures.html) */
.gm-steps { display: grid; justify-items: center; gap: 16px; }
.gm-steps-track { position: relative; display: flex; justify-content: space-between; width: 190px; }
.gm-steps-track::before, .gm-steps-line { position: absolute; top: 50%; left: 8px; right: 8px; height: 2px; margin-top: -1px; content: ''; background: $faint; }
.gm-steps-line { right: auto; width: calc((100% - 16px) * var(--f)); background: $el; transition: width .5s $gm_ease; }
.gm-steps-track i { position: relative; width: 16px; height: 16px; border-radius: 50%; border: 2px solid $faint; background: $card; transition: border-color .3s, background .3s; }
.gm-steps-track i[data-on] { border-color: $el; background: $el; }
.gm-steps-track i[data-current] { animation: gm-step-pop .45s $gm_spring; }
@keyframes gm-step-pop { 50% { scale: 1.35; } }
.gm-steps-nav { display: flex; gap: 8px; }
.gm-steps-nav button { display: grid; place-items: center; width: 34px; height: 34px; padding: 0; border: 1px solid $faint; border-radius: 50%; background: $card; color: $el; cursor: pointer; }
.gm-steps-nav button:disabled { opacity: .35; cursor: default; }
.gm-steps-nav svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }
</style>
<div class="sig-gm-grid">$cells</div>
<script>
(function () {
  var q = function (s, sc) { return (sc || document).querySelector(s); };
  var qa = function (s, sc) { return Array.from((sc || document).querySelectorAll(s)); };
  var clamp = GM.clamp;

  /* Pull Cord Lamp (color.html) */
  var lamp = q('.gm-lamp');
  var lampBead = q('.gm-lamp-bead', lamp);
  var lampOrigin, lampScale, lampPressedAt;
  function lampToggle() {
    var on = lampBead.getAttribute('aria-checked') !== 'true';
    lampBead.setAttribute('aria-checked', String(on));
    lamp.toggleAttribute('data-on', on);
  }
  var lampPos = GM.springValue([0], function (v) {
    lamp.style.setProperty('--pull', v[0] + 'px');
    lamp.style.setProperty('--cord', (52 + v[0]) / 100);
  }, GM.motionEnabled);
  GM.bindDrag(lampBead, {
    start: function (event) {
      lampPos.stop();
      lampScale = lamp.getBoundingClientRect().width / lamp.offsetWidth || 1;
      lampPressedAt = event.clientY / lampScale;
      lampOrigin = lampPressedAt - lampPos.value[0];
    },
    move: function (event) {
      lampPos.set([GM.rubberBand(event.clientY / lampScale - lampOrigin, 0, 40, 16)]);
    },
    end: function (event, v) {
      var moved = event.clientY / lampScale - lampPressedAt;
      if (v.released && (lampPos.value[0] > 18 || (moved > 8 && v.vy / lampScale > 300) || Math.abs(moved) < 3)) {
        lampToggle();
        GM.vibrateOnTouch(event);
      }
      lampPos.to([0], [v.vy / lampScale * .3]);
    }
  });
  lampBead.addEventListener('click', function (event) {
    if (event.detail !== 0) return;
    lampToggle();
    if (GM.motionEnabled()) { lampPos.set([22]); lampPos.to([0]); }
  });

  /* Magnet Grid (visual.html) */
  var magnet = q('.gm-magnet');
  var dots = Array.from({ length: 40 }, function () { return magnet.appendChild(document.createElement('i')); });
  var magCursor, magCenters, magWidth, magHeight, magFrame = 0, magPoint;
  function magAttract(x, y) {
    if (magnet.offsetWidth !== magWidth || magnet.offsetHeight !== magHeight) {
      magWidth = magnet.offsetWidth;
      magHeight = magnet.offsetHeight;
      magCenters = dots.map(function (dot) { return [dot.offsetLeft + dot.offsetWidth / 2, dot.offsetTop + dot.offsetHeight / 2]; });
    }
    dots.forEach(function (dot, index) {
      var c = magCenters[index];
      var dx = x - c[0], dy = y - c[1];
      var distance = Math.hypot(dx, dy);
      var pull = Math.max(0, 1 - distance / 80);
      dot.style.setProperty('--x', (dx / (distance || 1)) * pull * 11 + 'px');
      dot.style.setProperty('--y', (dy / (distance || 1)) * pull * 11 + 'px');
      dot.style.setProperty('--p', pull.toFixed(3));
    });
  }
  function magRelease() {
    cancelAnimationFrame(magFrame);
    magFrame = 0;
    magCursor = null;
    dots.forEach(function (dot) {
      dot.style.setProperty('--x', '0px');
      dot.style.setProperty('--y', '0px');
      dot.style.setProperty('--p', 0);
    });
  }
  function magFollow(event) {
    var box = magnet.getBoundingClientRect();
    var scale = box.width / magnet.offsetWidth || 1;
    magCursor = { x: (event.clientX - box.left) / scale, y: (event.clientY - box.top) / scale };
    magAttract(magCursor.x, magCursor.y);
  }
  magnet.addEventListener('pointermove', function (event) {
    magPoint = event;
    if (!magFrame) magFrame = requestAnimationFrame(function () { magFrame = 0; magFollow(magPoint); });
  }, { passive: true });
  magnet.addEventListener('pointerdown', function (event) {
    if (event.isPrimary && event.button === 0) magFollow(event);
  });
  magnet.addEventListener('pointerleave', magRelease);
  magnet.addEventListener('blur', magRelease);
  magnet.addEventListener('keydown', function (event) {
    var move = { ArrowLeft: [-14, 0], ArrowRight: [14, 0], ArrowUp: [0, -14], ArrowDown: [0, 14] }[event.key];
    if (!move) return;
    event.preventDefault();
    magCursor = magCursor || { x: magnet.offsetWidth / 2, y: magnet.offsetHeight / 2 };
    magCursor.x = clamp(magCursor.x + move[0], 0, magnet.offsetWidth);
    magCursor.y = clamp(magCursor.y + move[1], 0, magnet.offsetHeight);
    magAttract(magCursor.x, magCursor.y);
  });

  /* Hue Orbit (color.html) */
  var hue = q('.gm-hue');
  var hueCore = q('.gm-hue-core', hue);
  var hueSwatches = Array.from({ length: 12 }, function (_, index) {
    var swatch = document.createElement('i');
    swatch.style.setProperty('--h', index * 30 + 'deg');
    return hue.appendChild(swatch);
  });
  var hueValue = 270;
  function hueSet(next, pulse) {
    if (pulse === undefined) pulse = true;
    next = ((Math.round(next / 30) * 30) % 360 + 360) % 360;
    var changed = next !== hueValue;
    hueValue = next;
    hue.style.setProperty('--hue', hueValue);
    hue.setAttribute('aria-valuenow', hueValue);
    hue.setAttribute('aria-valuetext', 'Hue ' + hueValue + ' degrees');
    hueSwatches.forEach(function (swatch, index) {
      swatch.toggleAttribute('data-on', index * 30 === hueValue);
    });
    if (changed && pulse && GM.motionEnabled()) hueCore.animate(
      [{ scale: '1' }, { scale: '1.12' }, { scale: '1' }],
      { duration: 320, easing: 'cubic-bezier(.3,1.5,.5,1)' });
  }
  function hueFromPointer(event) {
    var box = hue.getBoundingClientRect();
    hueSet(Math.atan2(event.clientX - (box.left + box.width / 2), -(event.clientY - (box.top + box.height / 2))) * 180 / Math.PI);
  }
  GM.bindDrag(hue, {
    horizontal: true,
    start: hueFromPointer,
    move: hueFromPointer
  });
  hue.addEventListener('keydown', function (event) {
    var delta = { ArrowRight: 30, ArrowUp: 30, ArrowLeft: -30, ArrowDown: -30 }[event.key];
    if (delta === undefined) return;
    event.preventDefault();
    hueSet(hueValue + delta);
  });
  hueSet(hueValue, false);
  window.__gmHueSet = hueSet;

  /* Breath Orb (gestures.html) */
  var orb = q('.gm-orb');
  orb.addEventListener('click', function () {
    var paused = orb.getAttribute('aria-pressed') !== 'true';
    orb.setAttribute('aria-pressed', String(paused));
    orb.setAttribute('aria-label', paused ? 'Resume breathing' : 'Pause breathing');
  });

  /* Hold to Confirm (index.html) */
  var holdBtn = q('.gm-hold');
  var holdFill = q('.gm-hold-fill', holdBtn);
  var holdLabel = q('.gm-hold-label', holdBtn);
  var holdHint = q('#gm-hold-status');
  var holdDuration = 1100;
  var holdProgress, holdTremble, holdStarted, holdHintTimer, holdResetTimer, holdTimer, holdPointer;
  var holdFillLevel = GM.springValue([0], function (v) {
    holdFill.style.scale = clamp(v[0], 0, 1) + ' 1';
  }, GM.motionEnabled);
  function holdSay(text) {
    clearTimeout(holdHintTimer);
    holdHint.textContent = text;
    holdHint.toggleAttribute('data-show', Boolean(text));
    if (text) holdHintTimer = setTimeout(function () { holdHint.removeAttribute('data-show'); }, 1400);
  }
  function holdStart() {
    if (holdBtn.hasAttribute('data-done') || holdBtn.hasAttribute('data-holding')) return false;
    holdStarted = performance.now();
    holdBtn.dataset.holding = '';
    holdFillLevel.stop();
    if (GM.motionEnabled()) {
      holdProgress = holdFill.animate(
        [{ scale: holdFill.style.scale || '0 1' }, { scale: '1 1' }],
        { duration: holdDuration, easing: 'cubic-bezier(.45,0,.6,1)', fill: 'forwards' });
      holdTremble = holdLabel.animate([
        { translate: '0 0' }, { translate: '-.6px 0' }, { translate: '.6px 0' }, { translate: '0 0' }
      ], { duration: 110, iterations: Infinity, delay: holdDuration * .55 });
    } else {
      holdFillLevel.set([1]);
    }
    holdTimer = setTimeout(holdFinished, holdDuration);
    return true;
  }
  function holdRelease() {
    if (!holdBtn.hasAttribute('data-holding')) return;
    delete holdBtn.dataset.holding;
    clearTimeout(holdTimer);
    var amount = parseFloat(getComputedStyle(holdFill).scale) || 0;
    if (holdProgress) holdProgress.cancel();
    if (holdTremble) holdTremble.cancel();
    holdFillLevel.set([amount]);
    holdFillLevel.to([0]);
    if (performance.now() - holdStarted < 240) holdSay('Keep holding to delete');
  }
  function holdFinished() {
    if (!holdBtn.hasAttribute('data-holding')) return;
    if (holdProgress) holdProgress.cancel();
    if (holdTremble) holdTremble.cancel();
    holdFillLevel.set([1]);
    delete holdBtn.dataset.holding;
    holdBtn.dataset.done = '';
    holdBtn.setAttribute('aria-label', 'Deleted');
    holdSay('Deleted');
    GM.vibrateOnTouch(holdPointer);
    clearTimeout(holdResetTimer);
    holdResetTimer = setTimeout(function () {
      delete holdBtn.dataset.done;
      holdBtn.removeAttribute('aria-label');
      holdFillLevel.to([0]);
    }, 1800);
  }
  GM.bindDrag(holdBtn, {
    start: function (event) {
      holdPointer = event;
      if (!holdStart()) return false;
    },
    end: function () { holdRelease(); }
  });
  holdBtn.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    if (holdBtn.hasAttribute('data-holding')) holdRelease();
    else holdStart();
  });

  /* Flip Coin (color.html) */
  var coin = q('.gm-coin');
  var coinShadow = q('.gm-coin-shadow');
  var coinSide = 0, coinBusy = false;
  coin.addEventListener('click', function () {
    if (coinBusy) return;
    var next = Math.random() < .5 ? 0 : 1;
    var turns = 4 + next - coinSide + (Math.random() < .5 ? 2 : 0);
    var from = coinSide * 180, to = from + turns * 180;
    coinSide = next;
    coin.setAttribute('aria-label', 'Flip coin, showing ' + (coinSide ? 'moon' : 'sun'));
    if (!GM.motionEnabled()) { coin.style.transform = 'rotateY(' + to + 'deg)'; return; }
    coinBusy = true;
    var toss = coin.animate([
      { transform: 'translateY(0) rotateY(' + from + 'deg)' },
      { transform: 'translateY(-58px) rotateY(' + ((from + to) / 2) + 'deg)', easing: 'cubic-bezier(.2,.6,.4,1)' },
      { transform: 'translateY(0) rotateY(' + to + 'deg)', easing: 'cubic-bezier(.6,0,.8,.4)' },
      { transform: 'translateY(-6px) rotateY(' + to + 'deg)', offset: .9 },
      { transform: 'translateY(0) rotateY(' + to + 'deg)' }
    ], { duration: 900, fill: 'forwards' });
    coinShadow.animate(
      [{ scale: '1', opacity: 1 }, { scale: '.5', opacity: .4 }, { scale: '1', opacity: 1 }],
      { duration: 820 });
    toss.onfinish = function () {
      coin.style.transform = 'rotateY(' + (to % 360) + 'deg)';
      toss.cancel();
      coinBusy = false;
    };
  });

  /* Ripple Pad (visual.html) */
  var ripples = q('.gm-ripples');
  var rippleHold = null;
  function rippleDrop(x, y, strength) {
    if (!GM.motionEnabled()) return;
    for (var ring = 0; ring < 3; ring++) {
      (function (ring) {
        var wave = document.createElement('b');
        var size = 40 + strength * 150;
        wave.style.cssText = 'left:' + x + 'px;top:' + y + 'px;--d:' + size + 'px';
        ripples.appendChild(wave);
        wave.animate(
          [{ scale: .05, opacity: .9 }, { scale: 1, opacity: 0 }],
          { duration: 900 + strength * 600, delay: ring * 140, easing: 'cubic-bezier(.2,.6,.35,1)', fill: 'backwards' }
        ).onfinish = function () { wave.remove(); };
      })(ring);
    }
  }
  function rippleLocal(event) {
    var box = ripples.getBoundingClientRect();
    var scale = box.width / ripples.offsetWidth || 1;
    return [(event.clientX - box.left) / scale, (event.clientY - box.top) / scale];
  }
  GM.bindDrag(ripples, {
    start: function (event) {
      var xy = rippleLocal(event);
      var seed = document.createElement('span');
      seed.className = 'gm-seed';
      seed.style.cssText = 'left:' + xy[0] + 'px;top:' + xy[1] + 'px';
      ripples.appendChild(seed);
      rippleHold = { x: xy[0], y: xy[1], start: performance.now(), seed: seed, frame: 0 };
      (function grow() {
        if (!GM.motionEnabled()) return;
        seed.style.setProperty('--grow', 1 + Math.min(1, (performance.now() - rippleHold.start) / 1200) * 2.4);
        rippleHold.frame = requestAnimationFrame(grow);
      })();
    },
    end: function (_event, v) {
      cancelAnimationFrame(rippleHold.frame);
      rippleHold.seed.remove();
      if (v.released) rippleDrop(rippleHold.x, rippleHold.y, Math.min(1, (performance.now() - rippleHold.start) / 1200));
      rippleHold = null;
    }
  });
  ripples.addEventListener('keydown', function (event) {
    if (event.key !== ' ' && event.key !== 'Enter') return;
    event.preventDefault();
    rippleDrop(ripples.offsetWidth / 2, ripples.offsetHeight / 2, event.repeat ? 0 : .5);
  });


  /* Jelly (visual.html) */
  var jelly = q('.gm-jelly');
  var jellyCube = q('.gm-jelly-cube', jelly);
  var jellyOrigin, jellyScale, jellyResetTimer;
  var jellyPos = GM.springValue([0, 0], function (v) {
    jellyCube.style.transform = 'translate(' + v[0] + 'px, ' + v[1] + 'px)';
    var stretch = GM.motionEnabled() ? Math.min(.18, Math.hypot(v[0], v[1]) / 280) : 0;
    jellyCube.style.setProperty('--stretch', stretch);
    jellyCube.style.setProperty('--angle', Math.atan2(v[1], v[0]) + 'rad');
  }, GM.motionEnabled);
  GM.bindDrag(jelly, {
    horizontal: true,
    start: function (event) {
      clearTimeout(jellyResetTimer);
      jellyPos.stop();
      jellyScale = jelly.getBoundingClientRect().width / jelly.offsetWidth || 1;
      jellyOrigin = [event.clientX / jellyScale - jellyPos.value[0], event.clientY / jellyScale - jellyPos.value[1]];
      jelly.dataset.drag = '';
    },
    move: function (event) {
      var limits = [jelly.offsetWidth / 2 - 30, jelly.offsetHeight / 2 - 30];
      jellyPos.set([event.clientX, event.clientY].map(function (value, axis) {
        var limit = limits[axis];
        return GM.rubberBand(value / jellyScale - jellyOrigin[axis], -limit, limit, 18);
      }));
    },
    end: function (_event, v) {
      delete jelly.dataset.drag;
      jellyPos.to([0, 0], [v.vx / jellyScale * .35, v.vy / jellyScale * .35]);
    }
  });
  function jellyNudge(x, y) {
    if (jelly.hasAttribute('data-pointer-active')) return;
    clearTimeout(jellyResetTimer);
    jellyPos.set([x * 14, y * 14]);
    if (GM.motionEnabled()) jellyPos.to([0, 0], [x * 300, y * 300]);
    else jellyResetTimer = setTimeout(function () { jellyPos.set([0, 0]); }, 150);
  }
  jelly.addEventListener('keydown', function (event) {
    var push = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
    if (!push) return;
    event.preventDefault();
    jellyNudge(push[0], push[1]);
  });
  jelly.addEventListener('click', function (event) { if (event.detail === 0) jellyNudge(0, -1); });

  /* Chip Input (inputs.html) */
  var chipField = q('.gm-chips');
  var chipInput = q('input', chipField);
  var chipStatus = q('#gm-chips-status');
  var chipMax = 5;
  function chipAdd(text) {
    text = text.trim();
    var existing = qa('.gm-chip', chipField).map(function (chip) { return chip.dataset.value; });
    if (!text || existing.indexOf(text) !== -1) {
      if (GM.motionEnabled()) chipField.animate([{ translate: '0 0' }, { translate: '-4px 0' }, { translate: '4px 0' }, { translate: '0 0' }], { duration: 240 });
      return;
    }
    if (existing.length >= chipMax) chipRemove(q('.gm-chip', chipField));
    var chip = document.createElement('span');
    chip.className = 'gm-chip';
    chip.dataset.value = text;
    chip.append(text);
    var close = document.createElement('button');
    close.type = 'button';
    close.textContent = '×';
    close.setAttribute('aria-label', 'Remove ' + text);
    close.addEventListener('click', function () { chipRemove(chip); chipInput.focus(); });
    chip.append(close);
    chipField.insertBefore(chip, chipInput);
    chipField.scrollTop = chipField.scrollHeight;
    chipStatus.textContent = 'Added tag ' + text;
  }
  function chipRemove(chip) {
    if (!chip || chip.dataset.leaving) return;
    chip.dataset.leaving = '';
    if (!GM.motionEnabled()) return chip.remove();
    chip.animate([{ scale: 1, opacity: 1 }, { scale: .5, opacity: 0 }], { duration: 180, easing: 'ease-in' }).onfinish = function () { chip.remove(); };
  }
  chipInput.addEventListener('keydown', function (event) {
    if (event.isComposing) return;
    if (event.key === 'Enter' || event.key === ',' || event.key === '，') {
      event.preventDefault();
      chipAdd(chipInput.value);
      chipInput.value = '';
    } else if (event.key === 'Backspace' && !chipInput.value) {
      chipRemove(qa('.gm-chip:not([data-leaving])', chipField).slice(-1)[0]);
    }
  });
  chipField.addEventListener('pointerdown', function (event) { if (event.target === chipField) { event.preventDefault(); chipInput.focus(); } });
  ['design', 'motion'].forEach(chipAdd);

  /* Pull to Refresh (gestures.html) */
  var pull = q('.gm-pull');
  var pullList = q('.gm-pull-list', pull);
  var pullSpin = q('.gm-pull-spin', pull);
  var pullStatus = q('#gm-pull-status');
  var pullWidths = ['70%', '52%', '84%', '60%', '76%', '46%'];
  var pullCount = 0, pullOrigin = 0, pullScale = 1;
  function pullRow(fresh) {
    var item = document.createElement('div');
    item.className = 'gm-pull-row';
    item.innerHTML = '<b></b><span style="--w:' + pullWidths[pullCount++ % pullWidths.length] + '"></span>';
    if (fresh) item.dataset.new = '';
    return item;
  }
  pullList.append(pullRow(), pullRow(), pullRow(), pullRow());
  var pullPos = GM.springValue([0], function (v) {
    pull.style.setProperty('--y', v[0]);
    pullSpin.style.setProperty('--p', clamp(v[0] / 56, 0, 1).toFixed(3));
    pullSpin.style.setProperty('--o', clamp(v[0] / 30, 0, 1).toFixed(3));
  }, GM.motionEnabled);
  function pullRefresh(event) {
    if (pull.dataset.state) return;
    pull.dataset.state = 'loading';
    pullStatus.textContent = 'Refreshing';
    pullPos.to([44]);
    GM.vibrateOnTouch(event);
    setTimeout(function () {
      qa('[data-new]', pullList).forEach(function (item) { delete item.dataset.new; });
      pullList.prepend(pullRow(true));
      pullList.lastElementChild.remove();
      delete pull.dataset.state;
      pullStatus.textContent = 'Updated';
      pullPos.to([0]);
    }, 1100);
  }
  GM.bindDrag(pull, {
    start: function (event) {
      if (pull.dataset.state) return false;
      pullPos.stop();
      pullScale = pull.getBoundingClientRect().width / pull.offsetWidth || 1;
      pullOrigin = event.clientY / pullScale - pullPos.value[0];
      pull.dataset.drag = '';
    },
    move: function (event) {
      var distance = event.clientY / pullScale - pullOrigin;
      pullPos.set([GM.rubberBand(distance <= 0 ? distance * .35 : distance, 0, 46, 22)]);
    },
    end: function (event, v) {
      delete pull.dataset.drag;
      var y = pullPos.value[0];
      if (v.released && (y > 45 || (y > 28 && v.vy / pullScale > 420))) pullRefresh(event);
      else pullPos.to([0], [v.vy / pullScale * .25]);
    }
  });
  pull.addEventListener('keydown', function (event) {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    pullRefresh();
  });

  /* Copy Button (actions.html) */
  var copyBtn = q('.gm-copy');
  var copyStatus = q('#gm-copy-status');
  var copyTimer;
  copyBtn.addEventListener('click', function () {
    function done() {
      copyBtn.dataset.done = '';
      copyStatus.textContent = 'Link copied';
      clearTimeout(copyTimer);
      copyTimer = setTimeout(function () { delete copyBtn.dataset.done; copyStatus.textContent = ''; }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(location.href.split('?')[0]).then(done, done);
    } else { done(); }
  });

  /* Plan Picker (inputs.html) */
  var planGroup = q('.gm-plans');
  var planRing = q('.gm-plan-ring', planGroup);
  var planLabels = qa('label', planGroup);
  function planPlace(animate) {
    var index = -1;
    planLabels.forEach(function (label, i) { if (q('input', label).checked) index = i; });
    planRing.style.setProperty('--plan-index', index);
    if (!animate || !GM.motionEnabled()) return;
    planRing.removeAttribute('data-move');
    void planRing.offsetWidth;
    planRing.dataset.move = '';
  }
  planGroup.addEventListener('change', function () { planPlace(true); });
  planRing.style.transition = 'none';
  planPlace(false);
  requestAnimationFrame(function () { requestAnimationFrame(function () { planRing.style.transition = ''; }); });

  /* Notch Slider (inputs.html) */
  var notch = q('.gm-notch');
  var notchRange = q('input', notch);
  var notchLabels = qa('.gm-notch-labels span', notch);
  var notchSizes = ['XS', 'S', 'M', 'L', 'XL'];
  notchRange.addEventListener('input', function () {
    notch.style.setProperty('--v', notchRange.value);
    notchLabels.forEach(function (label, index) { label.toggleAttribute('data-on', index === notchRange.valueAsNumber); });
    notchRange.setAttribute('aria-valuetext', notchSizes[notchRange.value]);
  });
  GM.bindDrag(notchRange, {
    native: true,
    start: function () { notch.dataset.drag = ''; },
    end: function () { delete notch.dataset.drag; }
  });

  /* Code Shake (actions.html) */
  var codeBox = q('.gm-code');
  var codeInputs = qa('input', codeBox);
  var codeHint = q('.gm-code-hint', codeBox);
  var codeAnswer = '2468';
  var codeTimer;
  function codeCheck() {
    var value = codeInputs.map(function (box) { return box.value; }).join('');
    if (value.length < codeInputs.length) return;
    clearTimeout(codeTimer);
    if (value === codeAnswer) {
      codeBox.dataset.state = 'ok';
      codeHint.textContent = 'Verified';
      if (GM.motionEnabled()) codeInputs.forEach(function (box, index) { box.animate([{ scale: '1' }, { scale: '1.12' }, { scale: '1' }], { duration: 320, delay: index * 60, easing: 'ease-out' }); });
      codeTimer = setTimeout(function () {
        delete codeBox.dataset.state;
        codeInputs.forEach(function (box) { box.value = ''; });
        codeHint.textContent = 'Try 2468';
      }, 1800);
      return;
    }
    codeBox.dataset.state = 'error';
    codeHint.textContent = 'Wrong code, try again';
    if (GM.motionEnabled()) q('.gm-code-boxes', codeBox).animate([
      { translate: '0 0' }, { translate: '-9px 0' }, { translate: '8px 0' }, { translate: '-6px 0' }, { translate: '4px 0' }, { translate: '0 0' }
    ], { duration: 420, easing: 'ease-out' });
    codeTimer = setTimeout(function () {
      delete codeBox.dataset.state;
      codeInputs.forEach(function (box) { box.value = ''; });
      codeInputs[0].focus();
    }, 650);
  }
  function codeFill(start, digits) {
    digits.split('').forEach(function (digit, offset) { if (codeInputs[start + offset]) codeInputs[start + offset].value = digit; });
    codeInputs[Math.min(codeInputs.length - 1, start + digits.length)].focus();
    codeCheck();
  }
  codeInputs.forEach(function (box, index) {
    box.addEventListener('input', function () {
      var digits = box.value.replace(/\\D/g, '');
      box.value = '';
      if (!digits) return;
      if (codeBox.dataset.state) delete codeBox.dataset.state;
      codeFill(index, digits.slice(0, codeInputs.length - index));
    });
    box.addEventListener('keydown', function (event) {
      if (event.key === 'Backspace' && !box.value && index > 0) { codeInputs[index - 1].value = ''; codeInputs[index - 1].focus(); event.preventDefault(); }
      if (event.key === 'ArrowLeft' && index > 0) codeInputs[index - 1].focus();
      if (event.key === 'ArrowRight' && index < codeInputs.length - 1) codeInputs[index + 1].focus();
    });
    box.addEventListener('paste', function (event) {
      event.preventDefault();
      codeFill(index, (event.clipboardData ? event.clipboardData.getData('text') : '').replace(/\\D/g, '').slice(0, codeInputs.length - index));
    });
  });

  /* Strength Meter (inputs.html) */
  var secBox = q('.gm-secret');
  var secInput = q('input', secBox);
  var secEye = q('.gm-secret-eye', secBox);
  var secSegs = qa('.gm-secret-meter i', secBox);
  var secNote = q('.gm-secret-note strong', secBox);
  var secLevels = [['Too short', '$dim'], ['Weak', '$dim'], ['Fair', '$el'], ['Good', '$el'], ['Strong', '$el']];
  function secScore(text) {
    if (text.length < 4) return 0;
    var points = text.length >= 8 ? 2 : 1;
    points += [/[a-z]/, /[A-Z]/, /\\d/, /[^\\w]/].filter(function (pattern) { return pattern.test(text); }).length - 1;
    return clamp(points, 1, 4);
  }
  function secPaint() {
    var level = secScore(secInput.value);
    var pair = secLevels[level];
    secBox.style.setProperty('--tone', pair[1]);
    secSegs.forEach(function (segment, index) { segment.toggleAttribute('data-on', index < level); });
    secNote.textContent = pair[0];
  }
  secInput.addEventListener('input', secPaint);
  secEye.addEventListener('click', function () {
    var show = secInput.type === 'password';
    secInput.type = show ? 'text' : 'password';
    secEye.setAttribute('aria-pressed', String(show));
    secEye.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
    if (GM.motionEnabled()) qa('.gm-secret-lid', secEye).forEach(function (lid) { lid.animate([{ scale: '1 1' }, { scale: '1 .1' }, { scale: '1 1' }], { duration: 260, easing: 'ease-in-out' }); });
  });
  secPaint();

  /* Step Track (gestures.html) */
  var stepTrack = q('.gm-steps-track');
  var stepDots = qa('i', stepTrack);
  var stepBtns = qa('.gm-steps-nav button');
  var stepBack = stepBtns[0], stepNext = stepBtns[1];
  var stepVal = 2;
  function stepSet(value) {
    stepVal = clamp(value, 1, stepDots.length);
    stepTrack.style.setProperty('--f', ((stepVal - 1) / (stepDots.length - 1)).toFixed(3));
    stepDots.forEach(function (dot, index) {
      dot.toggleAttribute('data-on', index < stepVal);
      dot.toggleAttribute('data-current', index === stepVal - 1);
    });
    stepTrack.setAttribute('aria-valuenow', stepVal);
    stepTrack.setAttribute('aria-valuetext', 'Step ' + stepVal + ' of ' + stepDots.length);
    stepBack.disabled = stepVal === 1;
    stepNext.disabled = stepVal === stepDots.length;
  }
  stepBack.addEventListener('click', function () { stepSet(stepVal - 1); });
  stepNext.addEventListener('click', function () { stepSet(stepVal + 1); });
  stepTrack.addEventListener('keydown', function (event) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') { event.preventDefault(); stepSet(stepVal + 1); }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') { event.preventDefault(); stepSet(stepVal - 1); }
  });
  stepSet(stepVal);

  /* Bloom Toggle (visual.html) */
  var bloom = q('.gm-bloom');
  Array.from({ length: 6 }, function (_, index) {
    var petal = document.createElement('i');
    petal.style.cssText = '--r:' + (index * 60) + 'deg;--n:' + index;
    bloom.appendChild(petal);
  });
  bloom.addEventListener('click', function () {
    var open = bloom.getAttribute('aria-checked') !== 'true';
    bloom.setAttribute('aria-checked', String(open));
  });
})();
</script>""").substitute(
        physics=GM_PHYSICS, el=el, faint=faint, dim=dim, card=card, bg=bg,
        tcol=tcol, gm_spring=GM_SPRING, gm_ease=GM_EASE,
        gm_press=GM_PRESS_EASE, gm_return=GM_RETURN_EASE,
        cells="".join(cells))
    return _sig_gm_wrap(
        "seventeen micro-interactions from episode 05",
        "Ported from the author's own repo (guanmo-ai/ui-moments, MIT): Pull Cord Lamp, Magnet Grid, Hue Orbit, Breath Orb, Hold to Confirm, Flip Coin, Ripple Pad, Bloom Toggle, Jelly, Chip Input, Pull to Refresh, Copy Button, Plan Picker, Notch Slider, Code Shake, Strength Meter, Step Track. Two corrections: the repo has no magnetic button - the real control is the 40-dot Magnet Grid; Eclipse has no repo implementation and is dropped, not invented.",
        inner, tok)

SIGNATURES = {
    "guanmo-ui-moments-04": _sig_guanmo_04,
    "guanmo-ui-moments-05": _sig_guanmo_05,
}
