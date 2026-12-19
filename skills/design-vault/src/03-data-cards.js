  /* --------------------------------------------------------------------------
     35–40. Data Gauges (original rebuilds; structure after estilo-mongarde —
     four gauges after Matheus Mongarde's ZapFlow OS visual, stacked columns
     and donut after packager xCONEx's .vr-* pieces; MIT, see references).
     Colour only inside the data: accent = progress / peak / current,
     everything else grey. Reduced motion: final state, no animation.
     -------------------------------------------------------------------------- */
  var _gauges = new WeakMap();
  var _gaugeSeq = 0;

  function gaugeNums(str, fallback) {
    var out = String(str == null ? "" : str).split(",").map(function (s) {
      return parseFloat(s);
    }).filter(function (n) { return isFinite(n); });
    return out.length ? out : (fallback || []);
  }

  function gaugeAnimate(dur, render) {
    if (isMotionMuted() || dur <= 0) {
      render(1);
      return function () {};
    }
    var raf = 0;
    var start = 0;
    function frame(now) {
      if (!start) start = now;
      var t = clamp((now - start) / dur, 0, 1);
      render(1 - Math.pow(1 - t, 3));
      if (t < 1) raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    return function () { if (raf) cancelAnimationFrame(raf); };
  }

  /* Caller-supplied text (label / display / month / totals) only ever
     enters the DOM via textContent or property assignment, never
     string-concatenated into innerHTML. */
  function gaugeEl(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function gaugeCenterEl(label, numText) {
    var center = gaugeEl("div", "dv-gauge-center");
    center.appendChild(gaugeEl("span", "dv-gauge-num", numText));
    if (label) center.appendChild(gaugeEl("span", "dv-gauge-label", label));
    return center;
  }

  /* Explicit opts.values (even []) wins over data-* defaults; entries
     are coerced to finite numbers, non-finite ones dropped. An empty
     result is a defined empty state, not a silent fallback. */
  function gaugeValues(opts, el, fallback) {
    if (opts.values != null) {
      return (Array.isArray(opts.values) ? opts.values : [opts.values])
        .map(function (v) { return Number(v); })
        .filter(function (n) { return isFinite(n); });
    }
    return gaugeNums(el.dataset.values, fallback);
  }

  function gaugeEmpty(el, label) {
    el.setAttribute("aria-label", label + "，暂无数据");
    var box = gaugeEl("div", "dv-gauge-empty", "暂无数据");
    box.setAttribute("aria-hidden", "true");
    el.replaceChildren(box);
  }

  function gaugeMonthEl(cls, text) {
    var span = gaugeEl("span", cls, text || "");
    span.dataset.short = String(text || "").replace(/月$/, "");
    return span;
  }

  function gaugeGradient(id) {
    return '<defs><linearGradient id="' + id + '" x1="0" y1="1" x2="1" y2="0">' +
      '<stop offset="0" style="stop-color:var(--dv-accent)"/>' +
      '<stop offset="1" style="stop-color:var(--dv-accent-ink)"/>' +
      '</linearGradient></defs>';
  }

  /* 35. Semi-arc gauge: semicircle, pathLength=100 so dash = percent */
  function initSemiGauge(el, opts) {
    if (!el) return null;
    if (_gauges.has(el)) return _gauges.get(el);
    opts = opts || {};
    var max = opts.max != null ? opts.max : (parseFloat(el.dataset.max) || 100);
    var unit = opts.unit != null ? opts.unit : (el.dataset.unit || "%");
    var label = opts.label != null ? opts.label : (el.dataset.label || "");
    var value = opts.value != null ? opts.value : (parseFloat(el.dataset.value) || 0);
    var gid = "dvGaugeGrad" + (++_gaugeSeq);
    el.classList.add("dv-gauge", "dv-gauge--semi");
    el.setAttribute("role", "img");
    el.innerHTML =
      '<svg viewBox="0 0 240 132" aria-hidden="true">' + gaugeGradient(gid) +
      '<path class="dv-gauge-track" stroke-width="14" pathLength="100" d="M20 120 A100 100 0 0 1 220 120"/>' +
      '<path class="dv-gauge-value-arc" stroke-width="14" pathLength="100" ' +
      'style="stroke:url(#' + gid + ')" stroke-dasharray="0 100" d="M20 120 A100 100 0 0 1 220 120"/>' +
      '</svg>';
    el.appendChild(gaugeCenterEl(label, "0" + unit));
    var arc = el.querySelector(".dv-gauge-value-arc");
    var num = el.querySelector(".dv-gauge-num");
    var cancel = function () {};
    function render(v) {
      var pct = clamp(v / max * 100, 0, 100);
      arc.setAttribute("stroke-dasharray", pct.toFixed(1) + " 100");
      num.textContent = Math.round(v) + unit;
      el.setAttribute("aria-label", (label ? label + " " : "") + Math.round(v) + unit);
    }
    function set(next) {
      var from = value;
      value = clamp(next, 0, max);
      cancel();
      cancel = gaugeAnimate(900, function (t) { render(from + (value - from) * t); });
    }
    if (isMotionMuted()) { render(value); }
    else {
      var target = value;
      value = 0;
      render(0);
      requestAnimationFrame(function () { set(target); });
    }
    var api = {
      set: set,
      replay: function () { var v = value; value = 0; render(0); set(v); },
      get value() { return value; },
      destroy: function () { cancel(); _gauges.delete(el); }
    };
    _gauges.set(el, api);
    return api;
  }

  /* 36. Track ring: rounded-rectangle loop stretched to card width;
     non-scaling stroke keeps the ring weight even (the original let it warp) */
  function initTrackRing(el, opts) {
    if (!el) return null;
    if (_gauges.has(el)) return _gauges.get(el);
    opts = opts || {};
    var label = opts.label != null ? opts.label : (el.dataset.label || "");
    var display = opts.display != null ? opts.display : (el.dataset.display || "");
    var value = opts.value != null ? opts.value : (parseFloat(el.dataset.value) || 0);
    var gid = "dvGaugeGrad" + (++_gaugeSeq);
    var d = "M49 8 H211 A40 40 0 0 1 211 88 H49 A40 40 0 0 1 49 8 Z";
    el.classList.add("dv-gauge", "dv-gauge--track");
    el.setAttribute("role", "img");
    el.innerHTML =
      '<svg viewBox="0 0 260 96" preserveAspectRatio="none" aria-hidden="true">' + gaugeGradient(gid) +
      '<path class="dv-gauge-track" stroke-width="12" pathLength="100" d="' + d + '"/>' +
      '<path class="dv-gauge-value-arc" stroke-width="12" pathLength="100" ' +
      'style="stroke:url(#' + gid + ')" stroke-dasharray="0 100" d="' + d + '"/>' +
      '</svg>';
    el.appendChild(gaugeCenterEl(label, display));
    var arc = el.querySelector(".dv-gauge-value-arc");
    function render(v) {
      arc.setAttribute("stroke-dasharray", clamp(v, 0, 100).toFixed(1) + " 100");
      el.setAttribute("aria-label", (label ? label + " " : "") + display +
        "，已完成 " + Math.round(clamp(v, 0, 100)) + "%");
    }
    function set(next) {
      value = clamp(next, 0, 100);
      render(value);
    }
    render(isMotionMuted() ? value : 0);
    if (!isMotionMuted()) requestAnimationFrame(function () { render(value); });
    var api = {
      set: set,
      replay: function () {
        if (isMotionMuted()) { render(value); return; }
        render(0);
        requestAnimationFrame(function () { render(value); });
      },
      get value() { return value; },
      destroy: function () { _gauges.delete(el); }
    };
    _gauges.set(el, api);
    return api;
  }

  /* 37. Peak columns: thin bars with end caps; only the peak is coloured,
     the current month gets an accent cap, future months stay unlit stubs.
     set(values | {values, labels, now, unit, label}) replaces the data
     and aria-label; replay() only replays the entrance. */
  function initPeakColumns(el, opts) {
    if (!el) return null;
    if (_gauges.has(el)) return _gauges.get(el);
    opts = opts || {};
    var state = {
      values: gaugeValues(opts, el, [32, 41, 38, 52, 47, 71]),
      labels: opts.labels || String(el.dataset.labels || "").split(",").filter(Boolean),
      now: opts.now != null ? opts.now
        : (el.dataset.now != null ? parseInt(el.dataset.now, 10) : null),
      unit: opts.unit != null ? opts.unit : (el.dataset.unit || ""),
      label: opts.label != null ? opts.label : (el.dataset.label || "月度数据")
    };
    var bars = [];
    el.classList.add("dv-gauge");
    el.setAttribute("role", "img");

    function render() {
      var values = state.values, labels = state.labels;
      if (!values.length) { bars = []; gaugeEmpty(el, state.label); return; }
      var now = state.now == null ? values.length - 1
        : clamp(Math.round(state.now), 0, values.length - 1);
      state.now = now;
      var max = Math.max.apply(null, values.concat([1]));
      var peak = values.indexOf(max);
      el.setAttribute("aria-label", state.label + "，峰值 " + (labels[peak] || "") +
        " " + max + state.unit + "，当前 " + (labels[now] || "") +
        (now < values.length - 1 ? "，之后月份尚未到达" : ""));
      var wrap = gaugeEl("div", "dv-peak-cols");
      wrap.setAttribute("aria-hidden", "true");
      bars = values.map(function (v, i) {
        var cls = "dv-peak-col" + (i === peak && i <= now ? " is-peak" : "") +
          (i === now ? " is-now" : "") + (i > now ? " is-future" : "");
        var col = gaugeEl("div", cls);
        col.title = (labels[i] || "") + " " + v + state.unit;
        var plot = gaugeEl("div", "dv-peak-plot");
        var bar = gaugeEl("div", "dv-peak-bar");
        bar.dataset.h = i > now ? 4 : Math.max(6, Math.max(0, v) / max * 100);
        bar.style.height = "7px";
        plot.appendChild(bar);
        col.appendChild(plot);
        col.appendChild(gaugeMonthEl("dv-peak-month", labels[i] || ""));
        wrap.appendChild(col);
        return bar;
      });
      el.replaceChildren(wrap);
    }

    function play() {
      bars.forEach(function (bar) { bar.style.height = "7px"; });
      if (isMotionMuted()) {
        bars.forEach(function (bar) { bar.style.height = bar.dataset.h + "%"; });
        return;
      }
      requestAnimationFrame(function () {
        bars.forEach(function (bar, i) {
          bar.style.transitionDelay = (i * 35) + "ms";
          bar.style.height = bar.dataset.h + "%";
        });
      });
    }

    function set(next) {
      if (next == null) { play(); return; }
      var patch = Array.isArray(next) ? { values: next } : next;
      if (patch.values != null) state.values = gaugeValues(patch, el, []);
      if (patch.labels != null) state.labels = patch.labels;
      if (patch.now != null) state.now = patch.now;
      if (patch.unit != null) state.unit = patch.unit;
      if (patch.label != null) state.label = patch.label;
      render();
      play();
    }

    render();
    play();
    var api = {
      set: set,
      replay: play,
      get value() {
        return state.values.length ? state.values[state.now] : null;
      },
      destroy: function () { _gauges.delete(el); }
    };
    _gauges.set(el, api);
    return api;
  }

  /* 38. Tick clock: 220° arc, elapsed part solid, remainder as tick marks */
  function initTickClock(el, opts) {
    if (!el) return null;
    if (_gauges.has(el)) return _gauges.get(el);
    opts = opts || {};
    var max = opts.max != null ? opts.max : (parseFloat(el.dataset.max) || 20);
    var unit = opts.unit != null ? opts.unit : (el.dataset.unit || " 分钟");
    var label = opts.label != null ? opts.label : (el.dataset.label || "");
    var value = opts.value != null ? opts.value : (parseFloat(el.dataset.value) || 0);
    var cx = 130, cy = 118, r = 78;
    function polar(rr, t) {
      var a = (200 - 220 * t) * Math.PI / 180;
      return [cx + rr * Math.cos(a), cy - rr * Math.sin(a)];
    }
    var p0 = polar(r, 0), p1 = polar(r, 1);
    var arcD = "M" + p0[0].toFixed(1) + " " + p0[1].toFixed(1) +
      " A" + r + " " + r + " 0 1 1 " + p1[0].toFixed(1) + " " + p1[1].toFixed(1);
    var ticks = "";
    for (var i = 0; i <= 40; i++) {
      var major = i % 10 === 0;
      var a = polar(r + 13, i / 40), b = polar(r + (major ? 24 : 19), i / 40);
      ticks += '<line class="dv-gauge-tick' + (major ? " is-major" : "") + '" x1="' + a[0].toFixed(1) +
        '" y1="' + a[1].toFixed(1) + '" x2="' + b[0].toFixed(1) + '" y2="' + b[1].toFixed(1) + '"/>';
    }
    var scale = "";
    [0, 0.25, 0.5, 0.75, 1].forEach(function (t) {
      var p = polar(r + 36, t);
      scale += '<text class="dv-gauge-scale-label" text-anchor="middle" x="' + p[0].toFixed(1) +
        '" y="' + (p[1] + 3).toFixed(1) + '">' + Math.round(max * t) + '</text>';
    });
    var gid = "dvGaugeGrad" + (++_gaugeSeq);
    el.classList.add("dv-gauge", "dv-gauge--clock");
    el.setAttribute("role", "img");
    el.innerHTML =
      '<svg viewBox="0 0 260 198" aria-hidden="true">' + gaugeGradient(gid) + ticks + scale +
      '<path class="dv-gauge-track" stroke-width="15" pathLength="100" d="' + arcD + '"/>' +
      '<path class="dv-gauge-value-arc" stroke-width="15" pathLength="100" ' +
      'style="stroke:url(#' + gid + ')" stroke-dasharray="0 100" d="' + arcD + '"/>' +
      '</svg>';
    el.appendChild(gaugeCenterEl(label, "0" + unit));
    var arc = el.querySelector(".dv-gauge-value-arc");
    var num = el.querySelector(".dv-gauge-num");
    var cancel = function () {};
    function fmt(v) { return (Math.round(v * 10) / 10).toString().replace(/\.0$/, ""); }
    function render(v) {
      arc.setAttribute("stroke-dasharray", clamp(v / max * 100, 0, 100).toFixed(1) + " 100");
      num.textContent = fmt(v) + unit;
      el.setAttribute("aria-label", (label ? label + " " : "") + fmt(v) + unit + "，上限 " + max + unit);
    }
    function set(next) {
      var from = value;
      value = clamp(next, 0, max);
      cancel();
      cancel = gaugeAnimate(900, function (t) { render(from + (value - from) * t); });
    }
    if (isMotionMuted()) { render(value); }
    else {
      var target = value;
      value = 0;
      render(0);
      requestAnimationFrame(function () { set(target); });
    }
    var api = {
      set: set,
      replay: function () { var v = value; value = 0; render(0); set(v); },
      get value() { return value; },
      destroy: function () { cancel(); _gauges.delete(el); }
    };
    _gauges.set(el, api);
    return api;
  }

  /* 39. Stacked segment columns (after xCONEx .vr-blocos): dotted segments,
     current column solid accent, earlier columns washed to 26% (deliberate
     de-emphasis: colour only marks the current column, the aria-label and
     totals carry the numbers). Segment counts are exact up to 16 and
     scaled proportionally above that, so huge values cannot spawn
     unbounded nodes. set(values | {values, labels, totals, current,
     label}) replaces the data; replay() only replays the entrance. */
  function initStackColumns(el, opts) {
    if (!el) return null;
    if (_gauges.has(el)) return _gauges.get(el);
    opts = opts || {};
    var MAX_SEGS = 16;
    var state = {
      values: gaugeValues(opts, el, [3, 5, 4, 6, 8, 7]),
      labels: opts.labels || String(el.dataset.labels || "").split(",").filter(Boolean),
      totals: opts.totals || String(el.dataset.totals || "").split(",").filter(Boolean),
      current: opts.current != null ? opts.current
        : (el.dataset.current != null ? parseInt(el.dataset.current, 10) : null),
      label: opts.label != null ? opts.label : (el.dataset.label || "月度数据")
    };
    var segsAll = [];
    el.classList.add("dv-gauge");
    el.setAttribute("role", "img");

    function segCount(v, maxSeg) {
      if (!(v > 0)) return 0;
      if (maxSeg <= MAX_SEGS) return Math.min(MAX_SEGS, Math.round(v));
      return Math.max(1, Math.round(v / maxSeg * MAX_SEGS));
    }

    function render() {
      var values = state.values, labels = state.labels, totals = state.totals;
      if (!values.length) { segsAll = []; gaugeEmpty(el, state.label); return; }
      var current = state.current == null ? values.length - 1
        : clamp(Math.round(state.current), 0, values.length - 1);
      state.current = current;
      var maxSeg = Math.max.apply(null, values.concat([1]));
      var shownMax = segCount(maxSeg, maxSeg);
      var segH = shownMax > 8 ? 11 : 14;
      el.setAttribute("aria-label", state.label + "，当前 " + (labels[current] || "") +
        (totals[current] ? " " + totals[current] : "，数值 " + values[current]));
      var wrap = gaugeEl("div", "dv-stack-cols");
      wrap.setAttribute("aria-hidden", "true");
      segsAll = [];
      values.forEach(function (v, i) {
        var col = gaugeEl("div", "dv-stack-col" + (i === current ? " is-current" : ""));
        col.appendChild(gaugeEl("span", "dv-stack-total", totals[i] || ""));
        var segs = gaugeEl("div", "dv-stack-segs");
        var n = segCount(v, maxSeg);
        for (var k = 0; k < n; k++) {
          var seg = gaugeEl("span", "dv-stack-seg");
          seg.style.height = segH + "px";
          segs.appendChild(seg);
          segsAll.push(seg);
        }
        col.appendChild(segs);
        col.appendChild(gaugeMonthEl("dv-stack-month", labels[i] || ""));
        wrap.appendChild(col);
      });
      el.replaceChildren(wrap);
    }

    function play() {
      if (isMotionMuted()) {
        segsAll.forEach(function (seg) {
          seg.style.transitionDelay = "0ms";
          seg.style.transform = "scaleY(1)";
        });
        return;
      }
      segsAll.forEach(function (seg) { seg.style.transform = "scaleY(0)"; });
      requestAnimationFrame(function () {
        segsAll.forEach(function (seg, i) {
          seg.style.transitionDelay = (i * 28) + "ms";
          seg.style.transform = "scaleY(1)";
        });
      });
    }

    function set(next) {
      if (next == null) { play(); return; }
      var patch = Array.isArray(next) ? { values: next } : next;
      if (patch.values != null) state.values = gaugeValues(patch, el, []);
      if (patch.labels != null) state.labels = patch.labels;
      if (patch.totals != null) state.totals = patch.totals;
      if (patch.current != null) state.current = patch.current;
      if (patch.label != null) state.label = patch.label;
      render();
      play();
    }

    render();
    play();
    var api = {
      set: set,
      replay: play,
      get value() {
        return state.values.length ? state.values[state.current] : null;
      },
      destroy: function () { _gauges.delete(el); }
    };
    _gauges.set(el, api);
    return api;
  }

  /* 40. Donut ring (after xCONEx .vr-anel): conic-gradient share + mask */
  function initDonutRing(el, opts) {
    if (!el) return null;
    if (_gauges.has(el)) return _gauges.get(el);
    opts = opts || {};
    var unit = opts.unit != null ? opts.unit : (el.dataset.unit || "%");
    var label = opts.label != null ? opts.label : (el.dataset.label || "");
    var value = opts.value != null ? opts.value : (parseFloat(el.dataset.value) || 0);
    el.classList.add("dv-gauge", "dv-gauge--donut");
    el.setAttribute("role", "img");
    el.innerHTML = '<div class="dv-donut-ring" aria-hidden="true"></div>';
    el.appendChild(gaugeCenterEl(label, "0" + unit));
    var ring = el.querySelector(".dv-donut-ring");
    var num = el.querySelector(".dv-gauge-num");
    var cancel = function () {};
    function render(v) {
      ring.style.setProperty("--dv-donut-p", clamp(v, 0, 100).toFixed(1));
      num.textContent = Math.round(v) + unit;
      el.setAttribute("aria-label", (label ? label + " " : "") + Math.round(v) + unit);
    }
    function set(next) {
      var from = value;
      value = clamp(next, 0, 100);
      cancel();
      cancel = gaugeAnimate(900, function (t) { render(from + (value - from) * t); });
    }
    if (isMotionMuted()) { render(value); }
    else {
      var target = value;
      value = 0;
      render(0);
      requestAnimationFrame(function () { set(target); });
    }
    var api = {
      set: set,
      replay: function () { var v = value; value = 0; render(0); set(v); },
      get value() { return value; },
      destroy: function () { cancel(); _gauges.delete(el); }
    };
    _gauges.set(el, api);
    return api;
  }

  function getDataGauge(el) {
    return el ? (_gauges.get(el) || null) : null;
  }


  /* --------------------------------------------------------------------------
     41. Agent Task Card (original rebuild; structure after @double_asa
     QuotaView task card — whole card is the progress bar, state is colour/
     material: thinking purple, working cyan/accent, compacting grey-white
     noise, waiting approval warn, completed green + shockwave + breathing
     edge. Focused fills the card; unfocused collapses to a left orb.
     No audio. Reduced motion: static full state, no particles/shock/glow
     animation. Caller text only via textContent.
     -------------------------------------------------------------------------- */
  var _taskCards = new WeakMap();
  var TASK_STATES = {
    thinking: "Thinking 思考中",
    working: "Working 执行中",
    compacting: "Compacting Context 压缩上下文",
    waiting: "Waiting approval 等待确认",
    completed: "Completed 已完成"
  };
  /* own-property check: "toString"/"constructor" are not valid states */
  function isTaskState(v) {
    return Object.prototype.hasOwnProperty.call(TASK_STATES, v);
  }
  /* step counts only when both are finite integers (total > 0, index >= 0);
     Infinity/NaN/fractions fall back to progress and hide the step count */
  function taskStepsValid(state) {
    return isFinite(state.stepTotal) && isFinite(state.stepIndex) &&
      Math.floor(state.stepTotal) === state.stepTotal && state.stepTotal > 0 &&
      Math.floor(state.stepIndex) === state.stepIndex && state.stepIndex >= 0;
  }

  function initTaskCard(el, opts) {
    if (!el) return null;
    if (_taskCards.has(el)) return _taskCards.get(el);
    opts = opts || {};
    var state = {
      title: opts.title != null ? opts.title : (el.dataset.title || "Agent 任务"),
      status: isTaskState(opts.status) ? opts.status
        : (isTaskState(el.dataset.state) ? el.dataset.state : "working"),
      step: opts.step != null ? opts.step : (el.dataset.step || ""),
      stepIndex: opts.stepIndex != null ? opts.stepIndex
        : (el.dataset.stepIndex != null ? parseInt(el.dataset.stepIndex, 10) : null),
      stepTotal: opts.stepTotal != null ? opts.stepTotal
        : (el.dataset.stepTotal != null ? parseInt(el.dataset.stepTotal, 10) : null),
      progress: opts.progress != null ? opts.progress
        : (parseFloat(el.dataset.progress) || 0),
      model: opts.model != null ? opts.model : (el.dataset.model || ""),
      elapsed: opts.elapsed != null ? opts.elapsed : (el.dataset.elapsed || ""),
      rate: opts.rate != null ? opts.rate : (el.dataset.rate || ""),
      tokens: opts.tokens != null ? opts.tokens : (el.dataset.tokens || ""),
      focused: opts.focused != null ? !!opts.focused
        : el.dataset.focus !== "unfocused"
    };
    el.classList.add("dv-task-card");
    el.setAttribute("role", "img");

    var fill = gaugeEl("span", "dv-task-fill");
    var frontier = gaugeEl("span", "dv-task-frontier");
    var shock = gaugeEl("span", "dv-task-shock");
    [fill, frontier, shock].forEach(function (n) { n.setAttribute("aria-hidden", "true"); });
    var body = gaugeEl("span", "dv-task-body");
    body.setAttribute("aria-hidden", "true");
    var orb = gaugeEl("span", "dv-task-orb");
    var main = gaugeEl("span", "dv-task-main");
    var titleEl = gaugeEl("span", "dv-task-title");
    titleEl.style.display = "block";
    var stepEl = gaugeEl("span", "dv-task-step");
    stepEl.style.display = "block";
    var metaEl = gaugeEl("span", "dv-task-meta");
    main.appendChild(titleEl);
    main.appendChild(stepEl);
    main.appendChild(metaEl);
    body.appendChild(orb);
    body.appendChild(main);
    el.replaceChildren(fill, frontier, shock, body);

    function progressOf() {
      if (state.status === "completed") return 1;
      if (taskStepsValid(state)) {
        return clamp(state.stepIndex / state.stepTotal, 0, 1);
      }
      return clamp(Number(state.progress) || 0, 0, 1);
    }

    function render(animateShock) {
      var p = progressOf();
      el.dataset.state = state.status;
      el.dataset.focus = state.focused ? "focused" : "unfocused";
      el.style.setProperty("--dv-task-p", p.toFixed(3));
      titleEl.textContent = state.title;
      stepEl.textContent = "";
      var b = gaugeEl("b", "", TASK_STATES[state.status]);
      stepEl.appendChild(b);
      var stepText = state.step ? " · " + state.step : "";
      var stepsOk = taskStepsValid(state);
      var shownIndex = stepsOk ? clamp(state.stepIndex, 0, state.stepTotal) : null;
      if (stepsOk) {
        stepText += "（" + shownIndex + "/" + state.stepTotal + "）";
      }
      stepEl.appendChild(document.createTextNode(stepText));
      metaEl.textContent = "";
      [state.model, state.elapsed,
       state.rate ? state.rate + " tok/s" : "",
       state.tokens ? state.tokens + " tokens" : ""]
        .filter(Boolean)
        .forEach(function (t) { metaEl.appendChild(gaugeEl("span", "", t)); });
      /* body is aria-hidden under role="img", so the label must carry every
         visible datum: step count, elapsed, rate and total tokens included */
      el.setAttribute("aria-label",
        state.title + "，" + TASK_STATES[state.status] +
        (state.step ? "，" + state.step : "") +
        (stepsOk ? "，第 " + shownIndex + " 步，共 " + state.stepTotal + " 步" : "") +
        "，进度 " + Math.round(p * 100) + "%" +
        (state.focused ? "" : "，未聚焦") +
        (state.model ? "，模型 " + state.model : "") +
        (state.elapsed ? "，耗时 " + state.elapsed : "") +
        (state.rate ? "，" + state.rate + " tok/s" : "") +
        (state.tokens ? "，总计 " + state.tokens + " tokens" : ""));
      /* shockwave runs to completion: only leaving Completed or a fresh
         Completed trigger clears/restarts it; ordinary set() must not */
      if (animateShock && state.status === "completed") {
        el.classList.remove("is-shock");
        if (!isMotionMuted()) {
          void el.offsetWidth;
          el.classList.add("is-shock");
        }
      } else if (state.status !== "completed") {
        el.classList.remove("is-shock");
      }
    }

    function set(patch) {
      if (!patch || typeof patch !== "object") { render(false); return; }
      var was = state.status;
      Object.keys(state).forEach(function (k) {
        if (patch[k] != null) state[k] = patch[k];
      });
      if (!isTaskState(state.status)) state.status = was;
      render(state.status === "completed" && was !== "completed");
    }

    render(false);
    var api = {
      set: set,
      get state() { return Object.assign({}, state, { progress: progressOf() }); },
      destroy: function () { _taskCards.delete(el); }
    };
    _taskCards.set(el, api);
    return api;
  }

  function getTaskCard(el) {
    return el ? (_taskCards.get(el) || null) : null;
  }

  /* --------------------------------------------------------------------------
     42. Text Size Preview (structure after @PostiauxCharles, original
     rebuild). Slider drags a real paragraph through a continuous size morph
     with reflow; meta row shows target px plus the consequence (estimated
     pages / lines for a chapter of N chars). Reduced motion: direct settle,
     no morph, no blur. Caller text enters only via textContent.
     -------------------------------------------------------------------------- */
  var _textSizes = new WeakMap();

  function initTextSizePreview(el, opts) {
    if (!el) return null;
    if (_textSizes.has(el)) return _textSizes.get(el);
    opts = opts || {};
    /* Validate bounds: negative / NaN / Infinity / min>max fall back to
       safe defaults instead of producing negative or Infinity pages. */
    var min = finiteNum(opts.min != null ? opts.min : el.getAttribute("data-min"), 14);
    var max = finiteNum(opts.max != null ? opts.max : el.getAttribute("data-max"), 36);
    if (min <= 0) min = 14;
    if (max <= 0) max = 36;
    min = clamp(Math.round(min), 1, 500);
    max = clamp(Math.round(max), 1, 500);
    if (min > max) { min = 14; max = 36; }
    var value = finiteNum(opts.value != null ? opts.value : el.getAttribute("data-value"), 18);
    value = clamp(Math.round(value), min, max);
    var chapterChars = finiteNum(
      opts.chapterChars != null ? opts.chapterChars : el.getAttribute("data-chapter-chars"), 12000);
    if (chapterChars <= 0) chapterChars = 12000;
    chapterChars = Math.min(Math.round(chapterChars), 100000000);
    var chapterLabel = textOr(opts.chapterLabel, null) ||
      el.getAttribute("data-chapter-label") || "本章";
    /* Source detents (video): 7 stops, thumb spacing equal by index,
       not by px value. Page counts measured from the video; the 20px
       count was never shown, so 12 is our own estimate. */
    var DETENTS = [20, 22, 24, 26, 29, 32, 36];
    var DETENT_PAGES = [12, 15, 18, 21, 27, 32, 41];
    function nearestDetent(px) {
      var best = 0;
      DETENTS.forEach(function (d, i) {
        if (Math.abs(d - px) < Math.abs(DETENTS[best] - px)) best = i;
      });
      return best;
    }
    var text = textOr(opts.text, null) || el.getAttribute("data-text") ||
      "盐道在第一个小时里沿着河走，然后爬进栓皮栎与岩蔷薇之间。正午时分，盐车停在 Martinlongo 下方的井边，Inês 数着剩下的东西：两袋细白的盐、一袋灰盐，还有那封她答应过不到 Mértola 不拆的信。";

    el.classList.add("dv-textsize");
    el.textContent = "";
    var grabber = document.createElement("span");
    grabber.className = "dv-textsize-grabber";
    grabber.setAttribute("aria-hidden", "true");
    el.appendChild(grabber);
    var sheetHead = document.createElement("div");
    sheetHead.className = "dv-textsize-head";
    var sheetTitle = document.createElement("strong");
    sheetTitle.textContent = "字号";
    var sheetSub = document.createElement("span");
    sheetSub.textContent = chapterLabel;
    sheetHead.appendChild(sheetTitle);
    sheetHead.appendChild(sheetSub);
    el.appendChild(sheetHead);
    var win = document.createElement("div");
    win.className = "dv-textsize-window";
    var preview = document.createElement("p");
    preview.className = "dv-textsize-preview";
    /* Word-level spans so size changes FLIP each word to its new
       position (the source video's signature reflow), instead of the
       whole paragraph scaling as one block. */
    var wordSpans = [];
    (text.match(/[A-Za-z\u00C0-\u024F']+|\s+|./g) || []).forEach(function (tok) {
      if (/^\s+$/.test(tok)) { preview.appendChild(document.createTextNode(" ")); return; }
      var w = document.createElement("span");
      w.className = "dv-ts-w";
      w.textContent = tok;
      preview.appendChild(w);
      wordSpans.push(w);
    });
    win.appendChild(preview);
    var meta = document.createElement("div");
    meta.className = "dv-textsize-meta";
    var metaLeft = document.createElement("span");
    var metaRight = document.createElement("span");
    function metaPair(labelText) {
      var wrap = document.createElement("span");
      var lab = document.createElement("span");
      lab.className = "dv-textsize-meta-lab";
      lab.textContent = labelText + " ";
      var val = document.createElement("b");
      val.className = "dv-textsize-meta-val";
      wrap.appendChild(lab); wrap.appendChild(val);
      return { wrap: wrap, lab: lab, val: val };
    }
    var metaL = metaPair("正文");
    var metaR = metaPair(chapterLabel + " ·");
    metaLeft.appendChild(metaL.wrap);
    metaRight.appendChild(metaR.wrap);
    meta.appendChild(metaLeft);
    meta.appendChild(metaRight);
    var row = document.createElement("div");
    row.className = "dv-textsize-row";
    var aSm = document.createElement("span");
    aSm.className = "dv-textsize-a dv-textsize-a--sm";
    aSm.textContent = "A";
    aSm.setAttribute("aria-hidden", "true");
    var range = document.createElement("input");
    range.type = "range";
    range.className = "dv-textsize-range";
    range.min = "0";
    range.max = String(DETENTS.length - 1);
    range.step = "0.01";
    range.value = String(nearestDetent(value));
    range.setAttribute("aria-label", textOr(opts.label, null) || el.getAttribute("data-label") || "正文字号");
    var aLg = document.createElement("span");
    aLg.className = "dv-textsize-a dv-textsize-a--lg";
    aLg.textContent = "A";
    aLg.setAttribute("aria-hidden", "true");
    row.appendChild(aSm);
    row.appendChild(range);
    row.appendChild(aLg);
    var doneBtn = document.createElement("button");
    doneBtn.type = "button";
    doneBtn.className = "dv-textsize-done";
    doneBtn.textContent = "完成";
    var live = document.createElement("span");
    live.className = "dv-textsize-live";
    live.setAttribute("aria-live", "polite");
    el.appendChild(win);
    el.appendChild(meta);
    el.appendChild(row);
    el.appendChild(doneBtn);
    el.appendChild(live);

    var raf = 0;

    function estimate(size) {
      var idx = nearestDetent(size);
      var charsPerLine = Math.max(6, Math.floor(560 / (size * 0.92)));
      return { lines: Math.ceil(chapterChars / charsPerLine),
               pages: Math.max(1, Math.round(DETENT_PAGES[idx] * chapterChars / 12000)) };
    }
    /* Continuous scrub: thumb position is fractional between detents;
       preview font-size interpolates between the neighbouring detent
       layouts (words re-wrap live, sharp, no blur/ghost), while the
       label and page count jump discretely at the nearest detent.
       Release snaps thumb + words to the detent over ~480ms. */
    var targetPos = nearestDetent(value);
    var shownPos = targetPos;
    var snapAnim = 0;
    var snapTarget = null;
    function sizeAt(pos) {
      var i = clamp(Math.floor(pos), 0, DETENTS.length - 2);
      var f = clamp(pos - i, 0, 1);
      return DETENTS[i] + (DETENTS[i + 1] - DETENTS[i]) * f;
    }
    function renderMeta() {
      value = DETENTS[clamp(Math.round(targetPos), 0, DETENTS.length - 1)];
      var est = estimate(value);
      metaL.val.textContent = value + " px";
      metaR.val.textContent = est.pages + " 页";
      range.setAttribute("aria-valuetext",
        value + " px，预计 " + est.pages + " 页");
      range.style.setProperty("--ts-fill",
        (targetPos / (DETENTS.length - 1) * 100) + "%");
    }
    function paint() {
      preview.style.fontSize = sizeAt(shownPos).toFixed(2) + "px";
    }
    function settle() {
      shownPos = targetPos;
      paint();
      preview.classList.remove("is-morphing");
    }
    function scrubLoop() {
      if (raf) return;
      var lastT = performance.now();
      raf = setInterval(function () {
        if (isMotionMuted()) { clearInterval(raf); raf = 0; settle(); return; }
        /* Words trail the thumb by ~120ms: exponential follow. */
        var nowT = performance.now();
        var k = 1 - Math.exp(-Math.max(1, nowT - lastT) / 70);
        lastT = nowT;
        shownPos += (targetPos - shownPos) * Math.max(k, 0.35);
        if (Math.abs(targetPos - shownPos) < 0.002) {
          clearInterval(raf); raf = 0; settle(); return;
        }
        paint();
      }, 16);
    }
    function snapTo(idx, announce) {
      idx = clamp(Math.round(idx), 0, DETENTS.length - 1);
      snapTarget = idx;
      if (snapAnim) clearInterval(snapAnim);
      if (isMotionMuted()) {
        targetPos = idx; range.value = String(idx);
        renderMeta(); settle();
      } else {
        var from = +range.value;
        var t0 = performance.now();
        snapAnim = setInterval(function () {
          var t = Math.min(1, (performance.now() - t0) / 480);
          var e = 1 - Math.pow(1 - t, 3);
          targetPos = from + (idx - from) * e;
          range.value = String(targetPos);
          renderMeta(); scrubLoop();
          if (t >= 1) {
            clearInterval(snapAnim); snapAnim = 0; snapTarget = null;
            targetPos = idx; renderMeta();
          }
        }, 16);
      }
      if (announce) {
        var px = DETENTS[idx];
        live.textContent = "字号 " + px + " px，预计 " + estimate(px).pages + " 页";
      }
    }
    function set(size, announce) {
      var n = finiteNum(size, NaN);
      if (!isFinite(n)) return;
      snapTo(nearestDetent(clamp(n, min, max)), announce);
    }

    function onInput() {
      if (snapAnim) { clearInterval(snapAnim); snapAnim = 0; }
      targetPos = clamp(+range.value, 0, DETENTS.length - 1);
      renderMeta(); scrubLoop();
    }
    function onChange() { snapTo(Math.round(+range.value), true); }
    function onRangeKey(e) {
      if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        e.preventDefault(); snapTo(Math.round(targetPos) + 1, true);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        e.preventDefault(); snapTo(Math.round(targetPos) - 1, true);
      }
    }
    /* System interruption (pointercancel) or focus loss mid-scrub can
       skip the change event; force the thumb back to the nearest
       detent so it never rests at a fractional position. */
    function onScrubAbort() {
      if (Math.abs(targetPos - Math.round(targetPos)) > 0.001 || snapAnim) {
        snapTo(Math.round(targetPos), false);
      }
    }
    range.addEventListener("keydown", onRangeKey);
    range.addEventListener("input", onInput);
    range.addEventListener("change", onChange);
    range.addEventListener("pointercancel", onScrubAbort);
    range.addEventListener("blur", onScrubAbort);
    function onDone() {
      var est = estimate(value);
      live.textContent = "已应用字号 " + value + " px，预计 " + est.pages + " 页";
      doneBtn.classList.add("is-applied");
      setTimeout(function () { doneBtn.classList.remove("is-applied"); }, 900);
    }
    doneBtn.addEventListener("click", onDone);
    var unwatchMotion = watchMotionChange(function (muted) {
      if (!muted) return;
      /* Cancel the snap animation too, or it keeps fighting settle()
         and drags the thumb after motion is muted. Land on detent. */
      if (snapAnim) { clearInterval(snapAnim); snapAnim = 0; }
      if (raf) { clearInterval(raf); raf = 0; }
      targetPos = snapTarget != null ? snapTarget
        : clamp(Math.round(targetPos), 0, DETENTS.length - 1);
      snapTarget = null;
      range.value = String(targetPos);
      renderMeta();
      settle();
    });

    paint();
    renderMeta();

    var api = {
      set: function (size) { set(size, true); },
      get value() { return value; },
      destroy: function () {
        if (raf) { clearInterval(raf); raf = 0; }
        range.removeEventListener("input", onInput);
        range.removeEventListener("change", onChange);
        range.removeEventListener("keydown", onRangeKey);
        range.removeEventListener("pointercancel", onScrubAbort);
        range.removeEventListener("blur", onScrubAbort);
        if (snapAnim) clearInterval(snapAnim);
        doneBtn.removeEventListener("click", onDone);
        unwatchMotion();
        _textSizes.delete(el);
      }
    };
    _textSizes.set(el, api);
    return api;
  }

  function getTextSizePreview(el) {
    return el ? (_textSizes.get(el) || null) : null;
  }

  /* --------------------------------------------------------------------------
     43. Particle Distribution Chart (structure after @UXzadriel, original
     rebuild). A particle cloud draws the distribution density under a
     bright scenario curve; Downside/Base/Upside tabs flow particles to the
     new distribution while stats sync; drag-brush labels the range and
     zooms into it (axes rescale). Demo data only. Reduced motion: final
     distribution rendered statically, no flow animation. Keyboard: native
     buttons for scenarios/reset, canvas arrows pan the zoom window,
     +/- zoom, 0 resets. No audio.
     -------------------------------------------------------------------------- */
  var _particleCharts = new WeakMap();
  var PARTICLE_SCENARIOS = {
    downside: { label: "Downside", a: 96, k: 0.34, floor: 34, growth: "3.0%" },
    base:     { label: "Base",     a: 128, k: 0.30, floor: 42, growth: "6.4%" },
    upside:   { label: "Upside",   a: 168, k: 0.26, floor: 52, growth: "9.1%" }
  };

  function initParticleChart(el, opts) {
    if (!el) return null;
    if (_particleCharts.has(el)) return _particleCharts.get(el);
    opts = opts || {};
    var COUNT = 2200;
    var FULL = { x0: 7, x1: 11, y0: 0, y1: 200 };
    var view = { x0: FULL.x0, x1: FULL.x1, y0: FULL.y0, y1: FULL.y1 };
    var scenario = PARTICLE_SCENARIOS[opts.scenario || el.getAttribute("data-scenario")]
      ? (opts.scenario || el.getAttribute("data-scenario")) : "base";
    var title = opts.title || el.getAttribute("data-title") || "估值分布（演示数据）";

    el.classList.add("dv-particle");
    el.textContent = "";
    var bar = document.createElement("div");
    bar.className = "dv-particle-bar";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "切换情景");
    var headTitle = document.createElement("span");
    headTitle.className = "dv-particle-title";
    headTitle.textContent = title;
    bar.appendChild(headTitle);
    var buttons = {};
    var buttonHandlers = {};
    Object.keys(PARTICLE_SCENARIOS).forEach(function (key) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dv-btn";
      b.textContent = PARTICLE_SCENARIOS[key].label;
      b.setAttribute("aria-pressed", key === scenario ? "true" : "false");
      buttonHandlers[key] = function () { setScenario(key); };
      b.addEventListener("click", buttonHandlers[key]);
      buttons[key] = b;
      bar.appendChild(b);
    });
    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "dv-btn dv-particle-reset";
    resetBtn.textContent = "重置缩放";
    function onResetClick() { resetView(); }
    resetBtn.addEventListener("click", onResetClick);
    bar.appendChild(resetBtn);

    var canvas = document.createElement("canvas");
    canvas.className = "dv-particle-canvas";
    canvas.tabIndex = 0;
    /* Interactive widget, not a static image: roledescription +
       describedby instructions + a polite live status below carry the
       composite semantics a bare role="img" cannot. */
    canvas.setAttribute("role", "application");
    canvas.setAttribute("aria-roledescription", "交互式粒子分布图");
    var uid = nextUid("dv-particle");
    var instructions = document.createElement("span");
    instructions.className = "dv-particle-live";
    instructions.id = uid + "-help";
    instructions.textContent =
      "方向键平移缩放窗口，上下左右均可；加号放大，减号缩小，0 复位；也可拖拽框选放大。";
    canvas.setAttribute("aria-describedby", instructions.id);
    var fallback = document.createElement("div");
    fallback.className = "dv-particle-fallback";
    fallback.hidden = true;
    var readout = document.createElement("div");
    readout.className = "dv-particle-readout";
    var live = document.createElement("span");
    live.className = "dv-particle-live";
    live.setAttribute("aria-live", "polite");
    var stats = document.createElement("div");
    stats.className = "dv-particle-stats";
    el.appendChild(bar);
    el.appendChild(canvas);
    el.appendChild(fallback);
    el.appendChild(readout);
    el.appendChild(stats);
    el.appendChild(instructions);
    el.appendChild(live);

    var ctx = null;
    try { ctx = canvas.getContext ? canvas.getContext("2d") : null; }
    catch (_) { ctx = null; }
    if (!ctx) {
      /* No 2d context: text/DOM fallback, never throw. Buttons, stats,
         keyboard pan/zoom and announcements keep working. */
      fallback.hidden = false;
      canvas.classList.add("is-no-ctx");
    }
    /* Deterministic pseudo-random so the cloud is stable across redraws. */
    var seed = 1234567;
    function rand() {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return seed / 2147483648;
    }
    function curveY(key, x) {
      var s = PARTICLE_SCENARIOS[key];
      return s.a * Math.exp(-s.k * (x - FULL.x0)) + s.floor;
    }
    var particles = [];
    for (var i = 0; i < COUNT; i++) {
      var px = FULL.x0 + rand() * (FULL.x1 - FULL.x0);
      var depth = Math.pow(rand(), 2.4); /* 0 at curve, 1 at floor: density hugs the edge */
      particles.push({ x: px, depth: depth, y: 0, ty: 0,
        delay: rand() * 0.15, r: 0.6 + rand() * 0.7,
        sx: (rand() - 0.5) * 0.55, sy: (rand() - 0.25) * 46 });
    }
    function targetY(p, key) {
      return 36 + (curveY(key, p.x) - 36) * Math.pow(1 - p.depth, 1.15);
    }
    particles.forEach(function (p) { p.ty = targetY(p, scenario); p.y = 42 + p.depth * 8; });

    var raf = 0;
    var animStart = 0;
    var fromY = null;

    function colors() {
      var cs = getComputedStyle(el);
      return {
        accent: "#8FE388",
        muted: "#9DB8A4",
        border: "rgba(180,220,190,.16)"
      };
    }

    function resize() {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      var w = canvas.clientWidth || 320;
      var h = canvas.clientHeight || 240;
      if (ctx) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
      return { w: w, h: h };
    }

    var brush = null; /* {x0,y0,x1,y1} in css px while dragging */
    var scatterEnv = 0; /* 0 settled, 1 fully scattered mid-transition */
    var hover = null;   /* {px} probe position in css px */
    var ghostView = null; var ghostAlpha = 0; /* axis crossfade on zoom */

    function draw() {
      var size = resize();
      var w = size.w, h = size.h;
      var padL = 34, padR = 10, padT = 12, padB = 22;
      var iw = Math.max(10, w - padL - padR);
      var ih = Math.max(10, h - padT - padB);
      if (!ctx) {
        return { padL: padL, padR: padR, padT: padT, padB: padB, iw: iw, ih: ih, w: w, h: h };
      }
      var c = colors();
      ctx.clearRect(0, 0, w, h);
      function X(x) { return padL + (x - view.x0) / (view.x1 - view.x0) * iw; }
      function Y(y) { return padT + ih - (y - view.y0) / (view.y1 - view.y0) * ih; }

      ctx.font = "10px sans-serif";
      function axisLabels(v, alpha) {
        ctx.fillStyle = c.muted;
        ctx.strokeStyle = c.border;
        ctx.lineWidth = 1;
        for (var g = 0; g <= 4; g++) {
          var gy = v.y0 + (v.y1 - v.y0) * g / 4;
          var yy = padT + ih - (gy - view.y0) / (view.y1 - view.y0) * ih;
          if (alpha > 0.6) {
            ctx.beginPath(); ctx.moveTo(padL, yy); ctx.lineTo(padL + iw, yy);
            ctx.globalAlpha = 0.35; ctx.stroke();
          }
          ctx.globalAlpha = alpha;
          ctx.fillText("$" + Math.round(gy), 4, yy + 3);
          var gx = v.x0 + (v.x1 - v.x0) * g / 4;
          ctx.fillText(gx.toFixed(1) + "%", X(gx) - 10, h - 6);
        }
        ctx.globalAlpha = 1;
      }
      if (ghostView && ghostAlpha > 0.02) axisLabels(ghostView, ghostAlpha);
      axisLabels(view, 1 - ghostAlpha * 0.7);
      /* Faint dotted curves for the two non-active scenarios. */
      Object.keys(PARTICLE_SCENARIOS).forEach(function (key) {
        if (key === scenario) return;
        ctx.fillStyle = "rgba(200,205,200,.4)";
        for (var s2 = 0; s2 <= 70; s2++) {
          var fx = view.x0 + (view.x1 - view.x0) * s2 / 70;
          ctx.globalAlpha = 0.28;
          ctx.beginPath();
          ctx.arc(X(fx), Y(curveY(key, fx)), 0.9, 0, 6.2832);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      });

      var brushRect = brush ? {
        x: Math.min(brush.x0, brush.x1), y: Math.min(brush.y0, brush.y1),
        w: Math.abs(brush.x1 - brush.x0), h: Math.abs(brush.y1 - brush.y0)
      } : null;
      particles.forEach(function (p) {
        var rx = p.x + p.sx * scatterEnv;
        var ry = p.y + p.sy * scatterEnv;
        if (rx < view.x0 || rx > view.x1 || ry < view.y0 || ry > view.y1) return;
        var alpha = 0.08 + Math.pow(1 - p.depth, 1.6) * 0.82;
        alpha = Math.min(1, alpha * (1 + scatterEnv * 0.7));
        var cxp = X(rx), cyp = Y(ry);
        if (brushRect) {
          var inside = cxp >= brushRect.x && cxp <= brushRect.x + brushRect.w &&
                       cyp >= brushRect.y && cyp <= brushRect.y + brushRect.h;
          alpha *= inside ? 1.5 : 0.32;
        }
        ctx.globalAlpha = Math.min(1, alpha);
        ctx.fillStyle = p.depth < 0.18 ? "#E8F7A8" : (p.depth < 0.5 ? "#C6E86B" : "#6E7F3E");
        ctx.beginPath();
        ctx.arc(cxp, cyp, p.r * (1 + scatterEnv * 0.55), 0, 6.2832);
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      ctx.globalAlpha = 1 - scatterEnv * 0.92; /* bright edge dissolves first, re-forms last */
      ctx.strokeStyle = "#E8F7A8";
      ctx.lineWidth = 1.8;
      ctx.shadowColor = "rgba(140,240,150,.75)";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      for (var s = 0; s <= 60; s++) {
        var cx = view.x0 + (view.x1 - view.x0) * s / 60;
        var cy = curveY(scenario, cx);
        if (s === 0) ctx.moveTo(X(cx), Y(cy)); else ctx.lineTo(X(cx), Y(cy));
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.globalAlpha = 1;
      /* 9.0% marker capsule riding the x axis. */
      if (9 >= view.x0 && 9 <= view.x1) {
        var mx = X(9);
        ctx.fillStyle = "#2E2E2E";
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(mx - 17, h - 21, 34, 15, 7); else ctx.rect(mx - 17, h - 21, 34, 15);
        ctx.fill();
        ctx.fillStyle = "#EDEDE8";
        ctx.font = "600 9.5px sans-serif";
        ctx.fillText("9.0%", mx - 11, h - 10);
        ctx.font = "10px sans-serif";
      }
      /* Hover probe: guide line, dot on the bright edge, tooltip. */
      if (hover && !brush) {
        var hx = clamp(hover.px, padL, padL + iw);
        var dataX = view.x0 + (hx - padL) / iw * (view.x1 - view.x0);
        var dataY = curveY(scenario, dataX);
        var baseY = curveY("base", dataX);
        ctx.strokeStyle = "rgba(220,225,220,.35)";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(hx, padT); ctx.lineTo(hx, padT + ih); ctx.stroke();
        ctx.fillStyle = "#fff";
        ctx.strokeStyle = "#222";
        ctx.beginPath(); ctx.arc(hx, Y(dataY), 4, 0, 6.2832); ctx.fill(); ctx.stroke();
        var tip1 = PARTICLE_SCENARIOS[scenario].label + " · " + dataX.toFixed(2) + "%";
        var tip2 = "$" + dataY.toFixed(2);
        var tip3 = (dataY / baseY - 1 >= 0 ? "+" : "") +
          ((dataY / baseY - 1) * 100).toFixed(1) + "%";
        ctx.font = "10.5px sans-serif";
        var tw2 = Math.max(ctx.measureText(tip1).width,
          ctx.measureText(tip2 + "  " + tip3).width) + 18;
        var tx = clamp(hx + 10, padL, Math.max(padL, w - tw2 - 4));
        ctx.fillStyle = "rgba(28,28,28,.94)";
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(tx, padT + 4, tw2, 38, 8); else ctx.rect(tx, padT + 4, tw2, 38);
        ctx.fill();
        ctx.fillStyle = "#9A9A94";
        ctx.fillText(tip1, tx + 9, padT + 19);
        ctx.fillStyle = "#fff";
        ctx.font = "600 12px sans-serif";
        ctx.fillText(tip2, tx + 9, padT + 35);
        ctx.fillStyle = "#9A9A94";
        ctx.font = "10.5px sans-serif";
        ctx.fillText(tip3, tx + 15 + ctx.measureText(tip2).width, padT + 35);
        ctx.font = "10px sans-serif";
      }

      if (brush) {
        var bx = Math.min(brush.x0, brush.x1), by = Math.min(brush.y0, brush.y1);
        var bw = Math.abs(brush.x1 - brush.x0), bh = Math.abs(brush.y1 - brush.y0);
        ctx.fillStyle = "rgba(198,232,107,.04)";
        ctx.fillRect(bx, by, bw, bh);
        ctx.strokeStyle = "#C6E86B";
        ctx.lineWidth = 1.5;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(bx, by, bw, bh);
        ctx.setLineDash([]);
        ctx.lineWidth = 2.4;
        [[bx, by, 1, 1], [bx + bw, by, -1, 1], [bx, by + bh, 1, -1], [bx + bw, by + bh, -1, -1]]
          .forEach(function (cn) {
            ctx.beginPath();
            ctx.moveTo(cn[0] + cn[2] * 11, cn[1]);
            ctx.lineTo(cn[0], cn[1]);
            ctx.lineTo(cn[0], cn[1] + cn[3] * 11);
            ctx.stroke();
          });
        var d0 = toData(bx, by + bh, { padL: padL, padT: padT, iw: iw, ih: ih });
        var d1 = toData(bx + bw, by, { padL: padL, padT: padT, iw: iw, ih: ih });
        var label = d0.x.toFixed(1) + "%–" + d1.x.toFixed(1) + "% · $" +
          Math.round(d0.y) + "–$" + Math.round(d1.y);
        ctx.font = "600 11px sans-serif";
        var tw = ctx.measureText(label).width + 16;
        var lx = clamp(bx + bw / 2 - tw / 2, padL, Math.max(padL, w - tw - 4));
        var ly = Math.max(2, by - 10); /* label rides the top edge */
        ctx.fillStyle = "#2A2A2A";
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(lx, ly, tw, 20, 10); else ctx.rect(lx, ly, tw, 20);
        ctx.fill();
        ctx.fillStyle = "#F2F2EE";
        ctx.fillText(label, lx + 8, ly + 14);
      }
      return { padL: padL, padR: padR, padT: padT, padB: padB, iw: iw, ih: ih, w: w, h: h };
    }

    function summary() {
      var mid = curveY(scenario, 9);
      var zoomed = view.x0 !== FULL.x0 || view.x1 !== FULL.x1;
      return title + "：" + PARTICLE_SCENARIOS[scenario].label +
        " 情景，WACC 9% 处估值约 $" + Math.round(mid) +
        "，粒子密度表示分布" + (zoomed
          ? "，已放大到 WACC " + view.x0.toFixed(1) + "%–" + view.x1.toFixed(1) + "%"
          : "，全区间 WACC 7%–11%") + "。演示数据。";
    }

    var statsRaf = 0;
    var statsTimer = 0;
    function statCards() {
      var s = PARTICLE_SCENARIOS[scenario];
      var mid = curveY(scenario, 9);
      var base = curveY("base", 9);
      var upside = (mid / base - 1) * 100;
      return {
        labels: ["WACC", "Growth", s.label + " value", "Upside"],
        values: ["9.0%", s.growth, "$" + mid.toFixed(2),
                 (upside >= 0 ? "+" : "") + upside.toFixed(1) + "%"],
        mid: mid
      };
    }
    function renderStats(fromMid) {
      var data = statCards();
      stats.textContent = "";
      var valueEls = data.labels.map(function (lab, i) {
        var card = document.createElement("span");
        card.className = "dv-particle-stat";
        var l = document.createElement("span");
        l.className = "dv-particle-stat-lab";
        l.textContent = lab;
        var b = document.createElement("b");
        b.textContent = data.values[i];
        card.appendChild(l); card.appendChild(b);
        stats.appendChild(card);
        return b;
      });
      canvas.setAttribute("aria-label", summary());
      if (!ctx) fallback.textContent = summary();
      if (fromMid != null && !isMotionMuted() && Math.abs(fromMid - data.mid) > 0.01) {
        /* Scramble, not tween: random values every ~100ms (money at
           3 decimals), converging to the final values in the last
           ~300ms. All four cards run together. */
        if (statsTimer) clearInterval(statsTimer);
        var t0 = performance.now();
        var finals = data.values.slice();
        statsTimer = setInterval(function () {
          var el2 = performance.now() - t0;
          if (el2 >= 1000 || isMotionMuted()) {
            clearInterval(statsTimer); statsTimer = 0;
            valueEls.forEach(function (b, i) { b.textContent = finals[i]; });
            return;
          }
          var settle = el2 > 700;
          valueEls[0].textContent = settle ? finals[0] :
            (7 + Math.random() * 4).toFixed(1) + "%";
          valueEls[1].textContent = settle ? finals[1] :
            (Math.random() * 10).toFixed(1) + "%";
          valueEls[2].textContent = settle ? finals[2] :
            "$" + (30 + Math.random() * 140).toFixed(3);
          valueEls[3].textContent = settle ? finals[3] :
            "+" + (Math.random() * 90).toFixed(1) + "%";
        }, 100);
      }
    }
    function announce(msg) { live.textContent = msg; }

    function settleParticles() {
      if (raf) { cancelAnimationFrame(raf); raf = 0; }
      scatterEnv = 0;
      particles.forEach(function (p) { p.y = p.ty; });
      draw();
    }
    /* Signature motion: scatter-condense. The bright edge dissolves,
       the whole field blows apart with per-particle noise (bigger,
       brighter), then condenses onto the new curve and the edge
       re-forms last. Entrance, scenario switch and zoom all reuse it;
       entrance adds a left-to-right fan frontier via delayByX. */
    function animate(delayByX) {
      if (raf) cancelAnimationFrame(raf);
      if (isMotionMuted()) { settleParticles(); return; }
      fromY = particles.map(function (p) { return p.y; });
      animStart = performance.now();
      var frame = function () {
        raf = 0;
        if (isMotionMuted()) { settleParticles(); return; }
        var t = (performance.now() - animStart) / 1000;
        scatterEnv = Math.sin(clamp(t, 0, 1) * 3.1416);
        var done = true;
        particles.forEach(function (p, idx) {
          var d = delayByX
            ? (p.x - FULL.x0) / (FULL.x1 - FULL.x0) * 0.45 : p.delay;
          var local = clamp((t - d) / (1 - d), 0, 1);
          var eased = 1 - Math.pow(1 - local, 3);
          p.y = fromY[idx] + (p.ty - fromY[idx]) * eased;
          if (local < 1) done = false;
        });
        draw();
        if (!done) raf = requestAnimationFrame(frame);
        else { scatterEnv = 0; draw(); }
      };
      raf = requestAnimationFrame(frame);
    }

    function setScenario(key) {
      if (!PARTICLE_SCENARIOS[key]) return;
      var prevScenario = scenario;
      scenario = key;
      Object.keys(buttons).forEach(function (k) {
        buttons[k].setAttribute("aria-pressed", k === key ? "true" : "false");
      });
      var prevMid = curveY(prevScenario, 9);
      particles.forEach(function (p) { p.ty = targetY(p, key); });
      renderStats(prevMid);
      announce(summary());
      animate();
    }

    var viewRaf = 0;
    function animateView(target) {
      if (viewRaf) { cancelAnimationFrame(viewRaf); viewRaf = 0; }
      if (isMotionMuted()) { view = target; draw(); return; }
      var from = { x0: view.x0, x1: view.x1, y0: view.y0, y1: view.y1 };
      ghostView = from;
      animate(false); /* domain change re-scatters the field */
      var t0 = performance.now();
      var frame = function () {
        var t = Math.min(1, (performance.now() - t0) / 1100);
        ghostAlpha = Math.sin(t * 3.1416) * 0.55;
        var e = 1 - Math.pow(1 - t, 3);
        view = {
          x0: from.x0 + (target.x0 - from.x0) * e,
          x1: from.x1 + (target.x1 - from.x1) * e,
          y0: from.y0 + (target.y0 - from.y0) * e,
          y1: from.y1 + (target.y1 - from.y1) * e
        };
        draw();
        viewRaf = t < 1 ? requestAnimationFrame(frame) : 0;
        if (t >= 1) { ghostView = null; ghostAlpha = 0; draw(); }
      };
      viewRaf = requestAnimationFrame(frame);
    }
    function resetView() {
      readout.textContent = "";
      animateView({ x0: FULL.x0, x1: FULL.x1, y0: FULL.y0, y1: FULL.y1 });
      renderStats();
      announce("已复位。" + summary());
    }

    function toData(px, py, geom) {
      return {
        x: view.x0 + (px - geom.padL) / geom.iw * (view.x1 - view.x0),
        y: view.y0 + (geom.padT + geom.ih - py) / geom.ih * (view.y1 - view.y0)
      };
    }

    var activePointerId = null;
    function onPointerDown(e) {
      activePointerId = e.pointerId;
      var rect = canvas.getBoundingClientRect();
      brush = { x0: e.clientX - rect.left, y0: e.clientY - rect.top,
                x1: e.clientX - rect.left, y1: e.clientY - rect.top };
      try {
        if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
      } catch (_) {}
    }
    canvas.addEventListener("pointerdown", onPointerDown);
    function onPointerMove(e) {
      if (!brush) {
        if (e.pointerType && e.pointerType !== "mouse") return;
        var r0 = canvas.getBoundingClientRect();
        hover = { px: e.clientX - r0.left };
        draw();
        return;
      }
      var rect = canvas.getBoundingClientRect();
      brush.x1 = e.clientX - rect.left;
      brush.y1 = e.clientY - rect.top;
      var geom = draw();
      var a = toData(brush.x0, brush.y0, geom);
      var b = toData(brush.x1, brush.y1, geom);
      readout.textContent =
        "框选 WACC " + Math.min(a.x, b.x).toFixed(1) + "%–" + Math.max(a.x, b.x).toFixed(1) +
        "% · $" + Math.round(Math.min(a.y, b.y)) + "–$" + Math.round(Math.max(a.y, b.y)) +
        "（松开放大）";
    }
    canvas.addEventListener("pointermove", onPointerMove);
    function onPointerLeave() { hover = null; draw(); }
    canvas.addEventListener("pointerleave", onPointerLeave);
    function onPointerUp() {
      activePointerId = null;
      if (!brush) return;
      var geom = draw();
      var a = toData(brush.x0, brush.y0, geom);
      var b = toData(brush.x1, brush.y1, geom);
      brush = null;
      var nx0 = clamp(Math.min(a.x, b.x), FULL.x0, FULL.x1);
      var nx1 = clamp(Math.max(a.x, b.x), FULL.x0, FULL.x1);
      var ny0 = clamp(Math.min(a.y, b.y), FULL.y0, FULL.y1);
      var ny1 = clamp(Math.max(a.y, b.y), FULL.y0, FULL.y1);
      if (nx1 - nx0 < 0.2 || ny1 - ny0 < 8) { readout.textContent = ""; draw(); return; }
      animateView({ x0: nx0, x1: nx1, y0: ny0, y1: ny1 });
      readout.textContent =
        "已放大 WACC " + nx0.toFixed(1) + "%–" + nx1.toFixed(1) +
        "% · $" + Math.round(ny0) + "–$" + Math.round(ny1);
      renderStats();
      announce(readout.textContent);
    }
    canvas.addEventListener("pointerup", onPointerUp);
    function onPointerCancel() {
      activePointerId = null;
      brush = null;
      readout.textContent = "";
      draw();
    }
    canvas.addEventListener("pointercancel", onPointerCancel);

    function onKeydown(e) {
      var spanX = view.x1 - view.x0;
      var spanY = view.y1 - view.y0;
      var handled = true;
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        var d = spanX * 0.15 * (e.key === "ArrowLeft" ? -1 : 1);
        var nx0 = clamp(view.x0 + d, FULL.x0, FULL.x1 - spanX);
        view.x0 = nx0; view.x1 = nx0 + spanX;
      } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        var dy = spanY * 0.15 * (e.key === "ArrowUp" ? 1 : -1);
        var ny0 = clamp(view.y0 + dy, FULL.y0, FULL.y1 - spanY);
        view.y0 = ny0; view.y1 = ny0 + spanY;
      } else if (e.key === "+" || e.key === "=" || e.key === "-") {
        var f = (e.key === "-") ? 1.3 : 1 / 1.3;
        var cxm = (view.x0 + view.x1) / 2;
        var ns = clamp(spanX * f, 0.4, FULL.x1 - FULL.x0);
        view.x0 = clamp(cxm - ns / 2, FULL.x0, FULL.x1 - ns);
        view.x1 = view.x0 + ns;
        var cym = (view.y0 + view.y1) / 2;
        var nsy = clamp(spanY * f, 16, FULL.y1 - FULL.y0);
        view.y0 = clamp(cym - nsy / 2, FULL.y0, FULL.y1 - nsy);
        view.y1 = view.y0 + nsy;
      } else if (e.key === "0") {
        resetView();
        return;
      } else {
        handled = false;
      }
      if (handled) {
        e.preventDefault();
        readout.textContent =
          "WACC " + view.x0.toFixed(1) + "%–" + view.x1.toFixed(1) +
          "% · $" + Math.round(view.y0) + "–$" + Math.round(view.y1);
        renderStats();
        announce(readout.textContent);
        draw();
      }
    }
    canvas.addEventListener("keydown", onKeydown);

    var onResize = function () { draw(); };
    window.addEventListener("resize", onResize);
    var themeObserver = null;
    if (typeof MutationObserver !== "undefined") {
      themeObserver = new MutationObserver(function () { draw(); });
      themeObserver.observe(document.documentElement,
        { attributes: true, attributeFilter: ["data-theme", "data-skin", "data-motion"] });
    }

    var unwatchMotion = watchMotionChange(function (muted) {
      if (muted) {
        settleParticles();
        if (viewRaf) { cancelAnimationFrame(viewRaf); viewRaf = 0; draw(); }
        if (statsTimer) { clearInterval(statsTimer); statsTimer = 0; renderStats(); }
        ghostView = null; ghostAlpha = 0; hover = null;
      }
    });

    renderStats();
    draw();
    animate(true); /* fan entrance from the compressed lower-left cluster */

    var api = {
      setScenario: setScenario,
      resetView: resetView,
      get scenario() { return scenario; },
      get view() { return { x0: view.x0, x1: view.x1, y0: view.y0, y1: view.y1 }; },
      destroy: function () {
        if (raf) { cancelAnimationFrame(raf); raf = 0; }
        if (viewRaf) { cancelAnimationFrame(viewRaf); viewRaf = 0; }
        if (statsRaf) { cancelAnimationFrame(statsRaf); statsRaf = 0; }
        /* Clear interaction state too: a destroy mid-brush or mid-hover
           must not leak hover/brush/capture into the next instance. */
        hover = null;
        brush = null;
        ghostView = null; ghostAlpha = 0; scatterEnv = 0;
        readout.textContent = "";
        if (activePointerId != null && canvas.releasePointerCapture) {
          try { canvas.releasePointerCapture(activePointerId); } catch (_) {}
        }
        activePointerId = null;
        window.removeEventListener("resize", onResize);
        if (themeObserver) themeObserver.disconnect();
        unwatchMotion();
        Object.keys(buttons).forEach(function (k) {
          buttons[k].removeEventListener("click", buttonHandlers[k]);
        });
        resetBtn.removeEventListener("click", onResetClick);
        canvas.removeEventListener("pointerdown", onPointerDown);
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerleave", onPointerLeave);
        if (statsTimer) clearInterval(statsTimer);
        canvas.removeEventListener("pointerup", onPointerUp);
        canvas.removeEventListener("pointercancel", onPointerCancel);
        canvas.removeEventListener("keydown", onKeydown);
        _particleCharts.delete(el);
      }
    };
    _particleCharts.set(el, api);
    return api;
  }

  function getParticleChart(el) {
    return el ? (_particleCharts.get(el) || null) : null;
  }

  /* --------------------------------------------------------------------------
     44. Feature Showcase Accordion + Stage (structure after @shlok776,
     original rebuild; copy and scenes are generic/original). Left accordion
     (native buttons, aria-expanded) drives a gradient stage whose hues echo
     references/film-gradients.md; each item plays a small product scene
     (typing / highlight-accept / chat / signature / health rings).
     Auto-rotate pauses on hover, focus, and reduced motion; reduced motion
     renders every scene complete and static. No audio. Caller text enters
     only via textContent.
     -------------------------------------------------------------------------- */
  var _featureShowcases = new WeakMap();
  var FEATURE_DEFAULTS = [
    { title: "起草", scene: "typing", stage: ["#C0D3F8", "#D9C8F2"],
      desc: "从自己的模板出发，第一版几秒生成，剩下的时间留给判断。",
      head: "合作备忘录", chip: "起草中",
      body: "双方同意自签署之日起，按季度复盘合作范围与交付节奏……" },
    { title: "审阅", scene: "highlight", stage: ["#F7CFBF", "#F5D98B"],
      desc: "逐条对照你的标准检查，风险在你读到之前先被标出来。",
      head: "服务协议 · 第 7 条", chip: "需注意",
      body: "供应商在本协议下的责任上限为无上限，另有约定除外。",
      mark: "无上限", accept: "接受修改建议" },
    { title: "协商", scene: "chat", stage: ["#E7E0F4", "#F2C4D8"],
      desc: "还价、评论、定稿都在一条对话里，不用在十二封邮件之间找。",
      head: "付款条款", chip: "进行中",
      bubbles: ["付款周期能改到 60 天吗？", "45 天，设置费我们免掉。", "成交，我更新文本。", "✓ 修改已接受 · 60 天 → 45 天"] },
    { title: "签署", scene: "signature", stage: ["#C0E9D4", "#B8D4F0"],
      desc: "双方谈妥的当下就发出签署，不用导出 PDF，也不用打印。",
      head: "合作备忘录", chip: "待签署",
      body: "签署即表示双方确认上述条款，自签署之日起生效。" },
    { title: "追踪", scene: "rings", stage: ["#F5E6B8", "#F7CFBF"],
      desc: "续约、期限与义务自动浮出来，不靠谁记性好。",
      head: "协议健康度", chip: "实时",
      rings: [["续约", 88], ["义务", 100], ["合规", 93]] }
  ];

  function initFeatureShowcase(el, opts) {
    if (!el) return null;
    if (_featureShowcases.has(el)) return _featureShowcases.get(el);
    opts = opts || {};
    /* Validate caller items field by field; junk entries/fields drop to
       safe strings/defaults instead of rendering "undefined"/NaN. */
    var SCENES = { typing: 1, highlight: 1, chat: 1, signature: 1, rings: 1 };
    function cleanItem(raw) {
      if (!raw || typeof raw !== "object") return null;
      var title = textOr(raw.title, null);
      if (!title) return null;
      var item = {
        title: title,
        scene: SCENES[raw.scene] ? raw.scene : "typing",
        desc: textOr(raw.desc, ""),
        head: textOr(raw.head, title),
        chip: textOr(raw.chip, ""),
        body: textOr(raw.body, ""),
        mark: textOr(raw.mark, ""),
        accept: textOr(raw.accept, "")
      };
      if (Array.isArray(raw.stage) && raw.stage.length >= 2 &&
          typeof raw.stage[0] === "string" && typeof raw.stage[1] === "string") {
        item.stage = [raw.stage[0], raw.stage[1]];
      }
      item.bubbles = Array.isArray(raw.bubbles)
        ? raw.bubbles.filter(function (b) { return typeof b === "string"; }) : [];
      item.rings = Array.isArray(raw.rings)
        ? raw.rings.filter(function (r) {
            return Array.isArray(r) && typeof r[0] === "string" && isFinite(+r[1]);
          }).map(function (r) { return [r[0], clamp(+r[1], 0, 100)]; })
        : [];
      return item;
    }
    var items = (Array.isArray(opts.items)
      ? opts.items.map(cleanItem).filter(Boolean) : []);
    if (!items.length) items = FEATURE_DEFAULTS;
    var rotateMs = opts.rotateMs == null ? 0 : finiteNum(opts.rotateMs, 0);
    if (rotateMs < 0) rotateMs = 0;
    /* Source has no auto-rotate; scenes have very unequal internal
       timelines, so rotation dwell is per-scene (typing/highlight/
       chat/signature/rings), never one equal interval. */
    var SCENE_DWELL = { typing: 2400, highlight: 1800, chat: 3400,
                        signature: 4000, rings: 2100 };
    var current = 0;
    var timer = 0;
    var typingTimer = 0;
    var sceneRafs = [];
    var hoverPaused = false;
    var focusPaused = false;
    function isPaused() { return hoverPaused || focusPaused; }
    var uid = nextUid("dv-feature");

    el.classList.add("dv-feature");
    el.textContent = "";
    var list = document.createElement("div");
    list.className = "dv-feature-list";
    var stage = document.createElement("div");
    stage.className = "dv-feature-stage";
    stage.setAttribute("role", "group");
    var stageBg = document.createElement("div");
    stageBg.className = "dv-feature-stage-bg";
    stageBg.setAttribute("aria-hidden", "true");
    stage.appendChild(stageBg);
    var card = document.createElement("div");
    card.className = "dv-feature-card";
    /* Card content is real text (bubbles, ring values): readable by
       screen readers; only decorative layers are aria-hidden. */
    stage.appendChild(card);
    el.appendChild(list);
    el.appendChild(stage);

    var buttons = [];
    var panels = [];
    var signs = [];
    var clickHandlers = [];
    items.forEach(function (item, idx) {
      var wrap = document.createElement("div");
      wrap.className = "dv-feature-item";
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dv-feature-btn";
      btn.id = uid + "-btn-" + idx;
      btn.setAttribute("aria-expanded", idx === 0 ? "true" : "false");
      btn.setAttribute("aria-controls", uid + "-panel-" + idx);
      var label = document.createElement("span");
      label.textContent = item.title;
      var sign = document.createElement("span");
      sign.className = "dv-feature-sign";
      sign.textContent = idx === 0 ? "−" : "+";
      sign.setAttribute("aria-hidden", "true");
      btn.appendChild(label);
      btn.appendChild(sign);
      var panel = document.createElement("div");
      panel.className = "dv-feature-panel";
      panel.id = uid + "-panel-" + idx;
      panel.setAttribute("role", "region");
      panel.setAttribute("aria-labelledby", btn.id);
      panel.textContent = item.desc || "";
      if (idx !== 0) panel.hidden = true;
      clickHandlers[idx] = function () { select(idx, true); };
      btn.addEventListener("click", clickHandlers[idx]);
      wrap.appendChild(btn);
      wrap.appendChild(panel);
      list.appendChild(wrap);
      buttons.push(btn);
      panels.push(panel);
      signs.push(sign);
    });

    function head(item) {
      var h = document.createElement("div");
      h.className = "dv-feature-card-head";
      var t = document.createElement("span");
      t.textContent = item.head || item.title;
      h.appendChild(t);
      if (item.chip) {
        var chip = document.createElement("span");
        chip.className = "dv-feature-chip";
        chip.textContent = item.chip;
        h.appendChild(chip);
      }
      return h;
    }
    function lines(n) {
      var frag = document.createDocumentFragment();
      for (var i = 0; i < n; i++) {
        var d = document.createElement("div");
        d.className = "dv-feature-line" + (i === n - 1 ? " dv-feature-line--short" : "");
        frag.appendChild(d);
      }
      return frag;
    }

    var sceneTimers = [];
    function cancelSceneMotion() {
      if (typingTimer) { clearInterval(typingTimer); typingTimer = 0; }
      sceneTimers.forEach(function (id) { clearTimeout(id); clearInterval(id); });
      sceneTimers = [];
      sceneRafs.forEach(function (id) { cancelAnimationFrame(id); });
      sceneRafs = [];
    }
    function sceneRaf(fn) {
      var id = requestAnimationFrame(function () {
        sceneRafs = sceneRafs.filter(function (x) { return x !== id; });
        fn();
      });
      sceneRafs.push(id);
      return id;
    }
    function renderScene(item) {
      cancelSceneMotion();
      card.textContent = "";
      card.appendChild(head(item));
      var muted = isMotionMuted();
      if (item.scene === "typing") {
        var p = document.createElement("p");
        p.className = "dv-feature-typing";
        var span = document.createElement("span");
        p.appendChild(span);
        card.appendChild(p);
        card.appendChild(lines(3));
        var full = item.body || "";
        var defLine = document.createElement("div");
        defLine.className = "dv-feature-defline";
        defLine.textContent = "✓ 定义与范围 · 标准条款";
        if (muted) {
          span.textContent = full;
          card.appendChild(defLine);
        } else {
          defLine.style.opacity = "0";
          card.appendChild(defLine);
          var n = 0;
          var startTyping = setTimeout(function () {
            typingTimer = setInterval(function () {
              if (isMotionMuted()) { settleScene(); return; }
              n += 1;
              span.textContent = full.slice(0, n);
              if (n >= full.length) {
                clearInterval(typingTimer); typingTimer = 0;
                defLine.style.transition = "opacity 240ms ease, filter 240ms ease";
                defLine.style.filter = "blur(0)";
                defLine.style.opacity = "1";
              }
            }, 26);
          }, 330);
          sceneTimers.push(startTyping);
        }
      } else if (item.scene === "highlight") {
        var hp = document.createElement("p");
        var body = item.body || "";
        var at = item.mark ? body.indexOf(item.mark) : -1;
        if (at >= 0) {
          hp.appendChild(document.createTextNode(body.slice(0, at)));
          var mark = document.createElement("mark");
          mark.className = "dv-feature-mark";
          mark.textContent = item.mark;
          hp.appendChild(mark);
          hp.appendChild(document.createTextNode(body.slice(at + item.mark.length)));
        } else {
          hp.textContent = body;
        }
        card.appendChild(hp);
        if (item.accept) {
          var panel2 = document.createElement("div");
          panel2.className = "dv-feature-accept-panel";
          var accTitle = document.createElement("strong");
          accTitle.textContent = "责任无上限";
          var accDesc = document.createElement("span");
          accDesc.textContent = "你的标准把责任上限设为 12 个月费用。";
          var acc = document.createElement("span");
          acc.className = "dv-feature-accept";
          acc.textContent = item.accept;
          panel2.appendChild(accTitle);
          panel2.appendChild(accDesc);
          panel2.appendChild(acc);
          card.appendChild(panel2);
        }
      } else if (item.scene === "chat") {
        (item.bubbles || []).forEach(function (text, i) {
          var b = document.createElement("div");
          b.className = "dv-feature-bubble" +
            (i === 3 ? " dv-feature-bubble--done" : (i % 2 ? " dv-feature-bubble--me" : ""));
          b.textContent = text;
          if (!muted) {
            b.style.opacity = "0";
            var delays = [430, 1030, 1830, 2330];
            var dly = delays[i] != null ? delays[i] : 430 + i * 600;
            b.style.transition = "opacity 200ms ease " + dly + "ms, transform 200ms ease " + dly +
              "ms, filter 200ms ease " + dly + "ms";
            b.style.transform = "translateY(8px)";
            b.style.filter = "blur(6px)";
            sceneRaf(function () {
              sceneRaf(function () {
                b.style.opacity = "1";
                b.style.transform = "none";
                b.style.filter = "blur(0)";
              });
            });
          }
          card.appendChild(b);
        });
      } else if (item.scene === "signature") {
        var sp = document.createElement("p");
        sp.textContent = item.body || "";
        card.appendChild(sp);
        var signers = [
          { name: "林梅", org: "甲公司", d: "M8 40 C 30 8, 44 52, 62 30 S 96 12, 112 34 S 130 44, 150 38 L 196 34" },
          { name: "周宁", org: "乙公司", d: "M8 34 C 26 52, 48 10, 70 36 S 110 50, 132 24 S 168 16, 196 30" }
        ];
        var sigPaths = [];
        signers.forEach(function (sg) {
          var row2 = document.createElement("div");
          row2.className = "dv-feature-signer";
          var who = document.createElement("span");
          who.className = "dv-feature-signer-who";
          who.textContent = sg.name;
          var sub = document.createElement("span");
          sub.className = "dv-feature-signer-sub";
          sub.textContent = sg.org;
          var tag = document.createElement("span");
          tag.className = "dv-feature-sign-tag";
          tag.textContent = "在此签署";
          var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          svg.setAttribute("class", "dv-feature-sig");
          svg.setAttribute("aria-hidden", "true");
          svg.setAttribute("viewBox", "0 0 300 56");
          var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
          path.setAttribute("d", sg.d);
          svg.appendChild(path);
          row2.appendChild(who); row2.appendChild(sub);
          row2.appendChild(tag); row2.appendChild(svg);
          card.appendChild(row2);
          sigPaths.push({ path: path, tag: tag, sub: sub });
        });
        if (!muted) {
          sigPaths.forEach(function (sp2) {
            sp2.path.style.strokeDasharray = "420";
            sp2.path.style.strokeDashoffset = "420";
          });
          var drawOne = function (idx, delay) {
            var id = setTimeout(function () {
              if (isMotionMuted()) return;
              var sp2 = sigPaths[idx];
              sp2.tag.style.opacity = "0";
              sp2.path.style.transition = "stroke-dashoffset 1000ms linear";
              sp2.path.style.strokeDashoffset = "0";
              var doneId = setTimeout(function () {
                if (idx === 0) {
                  sp2.sub.textContent = "已签署 · 10:42";
                  sp2.sub.classList.add("is-signed");
                  var chipEl = card.querySelector(".dv-feature-chip");
                  if (chipEl) chipEl.textContent = "1 / 2 已签署";
                }
                /* Source video ends with the badge still at 1 of 2
                   even after the second signature draws; kept as-is. */
              }, 1200);
              sceneTimers.push(doneId);
            }, delay);
            sceneTimers.push(id);
          };
          drawOne(0, 450);
          drawOne(1, 2050);
        } else {
          sigPaths[0].sub.textContent = "已签署 · 10:42";
          sigPaths[0].sub.classList.add("is-signed");
        }
      } else if (item.scene === "rings") {
        var wrap = document.createElement("div");
        wrap.className = "dv-feature-rings";
        (item.rings || []).forEach(function (ring, ri) {
          var cell = document.createElement("div");
          var r = document.createElement("div");
          r.className = "dv-feature-ring";
          var target = clamp(+ring[1] || 0, 0, 100);
          r.textContent = String(muted ? target : 0);
          if (!muted) {
            var t0 = performance.now() + 300 + ri * 100;
            var ringTimer = setInterval(function () {
              var t = clamp((performance.now() - t0) / 850, 0, 1);
              r.textContent = String(Math.round(target * (1 - Math.pow(1 - t, 4))));
              if (t >= 1 || isMotionMuted()) {
                clearInterval(ringTimer);
                r.textContent = String(target);
              }
            }, 30);
            sceneTimers.push(ringTimer);
          }
          r.style.setProperty("--dv-ring-p", String(muted ? target : 0));
          if (!muted) {
            r.style.transition = "--dv-ring-p 850ms cubic-bezier(.16,1,.3,1) " +
              (300 + ri * 100) + "ms";
            sceneRaf(function () {
              sceneRaf(function () {
                r.style.setProperty("--dv-ring-p", String(target));
              });
            });
          }
          var lab = document.createElement("div");
          lab.className = "dv-feature-ring-label";
          lab.textContent = ring[0];
          cell.appendChild(r);
          cell.appendChild(lab);
          wrap.appendChild(cell);
        });
        card.appendChild(wrap);
      } else {
        var dp = document.createElement("p");
        dp.textContent = item.body || item.desc || "";
        card.appendChild(dp);
      }
    }

    /* Motion muted mid-scene: cancel typing/bubble/ring animation and
       re-render the current scene complete and static. */
    function settleScene() {
      cancelSceneMotion();
      card.classList.remove("is-enter");
      renderScene(items[current]);
    }
    function select(idx, manual) {
      var n = finiteNum(idx, current);
      current = clamp(Math.round(n), 0, items.length - 1);
      var item = items[current];
      buttons.forEach(function (b, i) {
        b.setAttribute("aria-expanded", i === current ? "true" : "false");
        b.classList.toggle("is-current", i === current);
        signs[i].textContent = "+";
        if (i === current) {
          panels[i].hidden = false;
          if (!isMotionMuted() && panels[i].animate) {
            panels[i].animate(
              [{ height: "0px", opacity: 0 }, { height: panels[i].scrollHeight + "px", opacity: 1 }],
              { duration: 250, easing: "cubic-bezier(.22,1,.36,1)" });
          }
        } else {
          panels[i].hidden = true;
        }
      });
      if (item.stage && item.stage.length >= 2) {
        /* Crossfade: paint the new gradient on the bg layer and fade
           it in over the old stage colour instead of hard-swapping. */
        stageBg.style.background =
          "radial-gradient(60% 55% at 12% 8%, " + item.stage[0] + " 0%, transparent 70%)," +
          "radial-gradient(55% 50% at 92% 18%, " + item.stage[1] + " 0%, transparent 70%)," +
          "linear-gradient(160deg, #F0EFF3, #E9E8EE)";
        if (!isMotionMuted()) {
          stageBg.style.transition = "none";
          stageBg.style.opacity = "0";
          void stageBg.offsetWidth;
          stageBg.style.transition = "opacity 380ms ease 60ms";
          stageBg.style.opacity = "1";
        } else {
          stageBg.style.transition = "none";
          stageBg.style.opacity = "1";
        }
        stage.style.setProperty("--dv-stage-a", item.stage[0]);
        stage.style.setProperty("--dv-stage-b", item.stage[1]);
      }
      stage.setAttribute("aria-label",
        "功能演示：" + item.title + "。" + (item.desc || ""));
      card.classList.remove("is-enter");
      renderScene(item);
      if (!isMotionMuted()) {
        void card.offsetWidth;
        card.classList.add("is-enter");
      }
      if (manual) restart();
    }

    function restart() {
      if (timer) { clearTimeout(timer); timer = 0; }
      if (isPaused() || isMotionMuted()) return;
      var dwell = rotateMs || SCENE_DWELL[items[current].scene] || 2600;
      timer = setTimeout(function () {
        timer = 0;
        if (isPaused() || isMotionMuted()) return;
        select((current + 1) % items.length, false);
        restart();
      }, dwell);
    }

    /* Hover and focus pause independently: leaving one while the other
       still holds must not restart rotation. */
    function onPointerEnter() { hoverPaused = true; restart(); }
    function onPointerLeave() { hoverPaused = false; restart(); }
    function onFocusIn() { focusPaused = true; restart(); }
    function onFocusOut(e) {
      if (e && e.relatedTarget && el.contains && el.contains(e.relatedTarget)) return;
      focusPaused = false; restart();
    }
    el.addEventListener("pointerenter", onPointerEnter);
    el.addEventListener("pointerleave", onPointerLeave);
    el.addEventListener("focusin", onFocusIn);
    el.addEventListener("focusout", onFocusOut);
    var unwatchMotion = watchMotionChange(function (muted) {
      if (muted) {
        if (timer) { clearTimeout(timer); timer = 0; }
        settleScene();
      } else {
        /* Motion back on: re-render the current scene so its internal
           typing/bubble/signature/ring animation actually replays,
           then restart rotation. */
        renderScene(items[current]);
        if (!isMotionMuted()) {
          card.classList.remove("is-enter");
          void card.offsetWidth;
          card.classList.add("is-enter");
        }
        restart();
      }
    });

    select(0, false);
    restart();

    var api = {
      select: function (idx) { select(idx, true); },
      get current() { return current; },
      destroy: function () {
        if (timer) { clearTimeout(timer); timer = 0; }
        cancelSceneMotion();
        el.removeEventListener("pointerenter", onPointerEnter);
        el.removeEventListener("pointerleave", onPointerLeave);
        el.removeEventListener("focusin", onFocusIn);
        el.removeEventListener("focusout", onFocusOut);
        buttons.forEach(function (b, i) {
          b.removeEventListener("click", clickHandlers[i]);
        });
        unwatchMotion();
        _featureShowcases.delete(el);
      }
    };
    _featureShowcases.set(el, api);
    return api;
  }

  function getFeatureShowcase(el) {
    return el ? (_featureShowcases.get(el) || null) : null;
  }

  /* --------------------------------------------------------------------------
     45. Swipe Confirm, three material metaphors (structure after
     @RaotoleAditya, original rebuild): zipper reveals CONFIRMED fabric,
     coin slides into the slot (Paying -> Paid), eraser wipes the label
     away with crumbs (-> Deleted). Drag past 75% to commit; release early
     springs back. Keyboard: slider role, arrows step, Enter/Space commits.
     Reduced motion: no crumbs, final state settles directly. No audio.
     -------------------------------------------------------------------------- */
  var _swipeConfirms = new WeakMap();
  var SWIPE_VARIANTS = {
    zipper: { label: "滑动确认", done: "已确认", thumb: "⇥", aria: "滑动确认（拉链）" },
    coin:   { label: "滑动付款 ¥4.50", done: "已付款", mid: "付款中…", thumb: "¥", aria: "滑动付款（投币）" },
    eraser: { label: "滑动删除", done: "已删除", thumb: "擦", aria: "滑动删除（橡皮擦）" }
  };

  function initSwipeConfirm(el, opts) {
    if (!el) return null;
    if (_swipeConfirms.has(el)) return _swipeConfirms.get(el);
    opts = opts || {};
    var variant = SWIPE_VARIANTS[opts.variant || el.getAttribute("data-variant")]
      ? (opts.variant || el.getAttribute("data-variant")) : "zipper";
    var conf = SWIPE_VARIANTS[variant];
    var label = textOr(opts.label, null) || el.getAttribute("data-label") || conf.label;
    var doneLabel = textOr(opts.doneLabel, null) || el.getAttribute("data-done-label") || conf.done;
    var progress = 0;
    var state = "idle"; /* idle | dragging | done */
    var dragStartX = 0;
    var dragStartP = 0;
    var timers = [];

    /* Host is a plain wrapper; the slider is an inner track and the
       reset button is its sibling, never a slider descendant, so
       Enter/Space on reset cannot bubble into slider commit. */
    el.classList.add("dv-swipe-host");
    el.classList.add("dv-swipe-host--" + variant);
    el.textContent = "";
    var track = document.createElement("div");
    track.className = "dv-swipe dv-swipe--" + variant;
    track.tabIndex = 0;
    track.setAttribute("role", "slider");
    track.setAttribute("aria-label", conf.aria + "：" + label);
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.setAttribute("aria-valuenow", "0");
    track.setAttribute("aria-valuetext", "未确认");
    el.appendChild(track);

    var baseLabel = document.createElement("span");
    baseLabel.className = "dv-swipe-label";
    baseLabel.textContent = label;
    track.appendChild(baseLabel);

    var reveal = null;
    if (variant === "zipper") {
      reveal = document.createElement("div");
      reveal.className = "dv-swipe-reveal";
      var rl = document.createElement("span");
      rl.className = "dv-swipe-label";
      rl.textContent = doneLabel;
      reveal.appendChild(rl);
      track.appendChild(reveal);
    }
    if (variant === "coin") {
      var slot = document.createElement("span");
      slot.className = "dv-swipe-slot";
      slot.setAttribute("aria-hidden", "true");
      track.appendChild(slot);
    }
    var crumbs = [];
    if (variant === "eraser") {
      for (var i = 0; i < 26; i++) {
        var c = document.createElement("span");
        c.className = "dv-swipe-crumb";
        c.style.left = (4 + (i * 37) % 88) + "%";
        c.style.top = (18 + (i * 53) % 64) + "%";
        track.appendChild(c);
        crumbs.push(c);
      }
    }
    var thumb = document.createElement("span");
    thumb.className = "dv-swipe-thumb";
    thumb.setAttribute("aria-hidden", "true");
    var coinFace = null;
    if (variant === "coin") {
      /* Embossed coin: reeded rim + inner ring are CSS, the small
         raised mark sits on a face that rolls as it travels. */
      coinFace = document.createElement("span");
      coinFace.className = "dv-coin";
      var coinMark = document.createElement("span");
      coinMark.className = "dv-coin-mark";
      coinMark.textContent = conf.thumb;
      coinFace.appendChild(coinMark);
      thumb.appendChild(coinFace);
    } else {
      thumb.textContent = conf.thumb;
    }
    track.appendChild(thumb);

    var resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "dv-swipe-reset";
    resetBtn.textContent = "重置";
    resetBtn.hidden = true;
    function onResetClick(e) {
      e.stopPropagation();
      reset();
    }
    resetBtn.addEventListener("click", onResetClick);
    el.appendChild(resetBtn);

    var live = document.createElement("span");
    live.className = "dv-swipe-live";
    live.setAttribute("aria-live", "polite");
    el.appendChild(live);

    function later(fn, ms) {
      var id = setTimeout(function () {
        timers = timers.filter(function (x) { return x !== id; });
        fn();
      }, ms);
      timers.push(id);
      return id;
    }
    function clearTimers() {
      timers.forEach(function (id) { clearTimeout(id); });
      timers = [];
    }
    function trackWidth() {
      return Math.max(120, track.clientWidth || el.clientWidth || 320);
    }
    var crumbMax = 0;
    function render() {
      var w = trackWidth();
      track.style.setProperty("--p", String(progress));
      var thumbW = thumb.offsetWidth || 42;
      var x = 6 + progress * Math.max(0, w - thumbW - 16);
      thumb.style.left = x + "px";
      if (variant === "coin" && coinFace) {
        /* Roll: face rotation proportional to travel (x / radius). */
        var rollDeg = (x - 6) / Math.max(10, thumbW / 2) * 57.2958;
        coinFace.style.transform = "rotate(" + rollDeg.toFixed(1) + "deg)";
        if (isMotionMuted()) {
          /* Reduced motion: no squeeze animation, coin simply gone
             in the final state, whole again everywhere else. */
          thumb.style.transform = "translateY(-50%)";
          thumb.style.opacity = state === "done" ? "0" : "1";
        } else {
          /* Swallow: past 86% the coin thins horizontally and its
             centre slides onto the slot, so the slot eats it
             instead of the coin stopping beside it. */
          var swallow = clamp((progress - 0.86) / 0.14, 0, 1);
          var slotShift = swallow * Math.max(0, thumbW / 2 - 14);
          thumb.style.transform = "translateY(-50%) translateX(" +
            slotShift.toFixed(1) + "px) scaleX(" +
            (1 - swallow * 0.88).toFixed(3) + ")";
          thumb.style.opacity = progress > 0.985 ? "0" : "1";
        }
      }
      if (reveal) {
        /* Green fabric covers the red lining by clipping, never by
           fading: the red label is cropped away as the mouth closes. */
        reveal.style.width = (progress * 100) + "%";
        var rl2 = reveal.firstChild;
        if (rl2) rl2.style.width = w + "px";
      }
      if (variant === "coin" && state !== "done") {
        /* Gold fill front follows the coin across the label text. */
        var fillPct = clamp(progress * 118 - 4, 0, 100);
        baseLabel.style.backgroundImage =
          "linear-gradient(90deg,#F7E3A1 " + fillPct + "%,#EDF1FF " + fillPct + "%)";
        baseLabel.style.webkitBackgroundClip = "text";
        baseLabel.style.backgroundClip = "text";
        baseLabel.style.color = "transparent";
      }
      if (variant === "eraser" && state !== "done") {
        /* Pencil dissolve: soft irregular front, not a clean clip.
           Crumbs accumulate and survive a failed spring-back; only
           completion (or reset) clears them. */
        crumbMax = Math.max(crumbMax, progress);
        var front = progress * 100;
        var mask = "linear-gradient(90deg, transparent " +
          Math.max(0, front - 7) + "%, rgba(0,0,0,.35) " + front +
          "%, #000 " + Math.min(100, front + 3) + "%)";
        baseLabel.style.webkitMaskImage = mask;
        baseLabel.style.maskImage = mask;
        var tilt = clamp(-dragVel * 9, -10, 10);
        thumb.style.transform = "translateY(-50%) rotate(" + tilt.toFixed(1) + "deg)";
        var showCrumbs = !isMotionMuted();
        crumbs.forEach(function (c, idx) {
          var at = (idx * 37 % 88) / 100;
          c.style.opacity = (showCrumbs && crumbMax > 0.05 && at < crumbMax) ? "0.75" : "0";
        });
      }
      track.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
    }

    var lastMoveX = 0, lastMoveT = 0, dragVel = 0;
    /* Velocity in px/ms averaged over a trailing 120ms window, so the
       fling threshold does not hinge on the final frame's duration. */
    var velSamples = [];
    function resetVelocity() {
      dragVel = 0; lastMoveX = 0; lastMoveT = 0; velSamples = [];
    }
    function sampleVelocity(x, now) {
      velSamples.push({ x: x, t: now });
      while (velSamples.length > 1 && now - velSamples[0].t > 120) {
        velSamples.shift();
      }
      var first = velSamples[0];
      var dt = now - first.t;
      dragVel = dt > 0 ? (x - first.x) / dt : 0;
      lastMoveX = x; lastMoveT = now;
    }
    var completeRaf = 0;
    function complete() {
      if (state === "done") return; /* onComplete fires exactly once */
      state = "done";
      if (!isMotionMuted() && progress < 1) {
        /* Travel the remaining distance instead of teleporting: the
           thumb keeps its momentum into the end stop. */
        var fromP = progress;
        var t0 = performance.now();
        var stepFn = function (now) {
          var t = Math.min(1, (now - t0) / 200);
          var e = 1 - Math.pow(1 - t, 3);
          progress = fromP + (1 - fromP) * e;
          render();
          completeRaf = t < 1 ? requestAnimationFrame(stepFn) : 0;
        };
        completeRaf = requestAnimationFrame(stepFn);
      } else {
        progress = 1;
      }
      track.classList.add("is-done");
      track.classList.remove("is-returning");
      if (variant === "coin" && conf.mid && !isMotionMuted()) {
        /* Visual and announced state stay in step: "付款中…" first,
           then "已付款" when the timer lands. */
        baseLabel.textContent = conf.mid;
        track.setAttribute("aria-valuetext", conf.mid);
        live.textContent = conf.mid;
        render();
        later(function () {
          if (state !== "done") return;
          baseLabel.textContent = doneLabel;
          track.setAttribute("aria-valuetext", "已完成：" + doneLabel);
          live.textContent = doneLabel;
        }, 600);
      } else {
        baseLabel.textContent = doneLabel;
        track.setAttribute("aria-valuetext", "已完成：" + doneLabel);
        live.textContent = doneLabel;
      }
      if (variant === "eraser") {
        baseLabel.style.clipPath = "";
        baseLabel.style.webkitMaskImage = "";
        baseLabel.style.maskImage = "";
        baseLabel.classList.add("is-revealing");
        crumbs.forEach(function (c) { c.style.opacity = "0"; });
        crumbMax = 0;
      }
      if (variant === "coin") {
        baseLabel.style.backgroundImage = "";
        baseLabel.style.color = "";
        baseLabel.classList.add("is-rising");
      }
      resetBtn.hidden = false;
      render();
      if (typeof opts.onComplete === "function") opts.onComplete(variant);
    }

    function springBack() {
      state = "idle";
      progress = 0;
      resetVelocity();
      /* ~180ms return, zero overshoot: JS class lifetime matches the
         CSS transition duration exactly. */
      track.classList.add("is-returning");
      render();
      later(function () { track.classList.remove("is-returning"); }, 190);
    }

    function reset() {
      clearTimers();
      resetVelocity();
      if (completeRaf) { cancelAnimationFrame(completeRaf); completeRaf = 0; }
      state = "idle";
      progress = 0;
      track.classList.remove("is-done");
      track.classList.remove("is-returning");
      baseLabel.textContent = label;
      baseLabel.style.clipPath = "";
      baseLabel.style.opacity = "";
      baseLabel.style.webkitMaskImage = "";
      baseLabel.style.maskImage = "";
      baseLabel.style.backgroundImage = "";
      baseLabel.style.color = "";
      baseLabel.classList.remove("is-revealing");
      baseLabel.classList.remove("is-rising");
      crumbMax = 0;
      crumbs.forEach(function (c) { c.style.opacity = "0"; });
      resetBtn.hidden = true;
      track.setAttribute("aria-valuetext", "未确认");
      live.textContent = "";
      render();
    }

    function onPointerDown(e) {
      if (state === "done") return;
      /* Grab the thumb itself (with a little slack), not anywhere on
         the track, so finger and thumb stay glued together. */
      var tr = thumb.getBoundingClientRect();
      if (e.clientX < tr.left - 10 || e.clientX > tr.right + 10) return;
      state = "dragging";
      resetVelocity();
      sampleVelocity(e.clientX, performance.now());
      dragStartX = e.clientX;
      dragStartP = progress;
      track.classList.remove("is-returning");
      try {
        if (track.setPointerCapture) track.setPointerCapture(e.pointerId);
      } catch (_) {}
    }
    function onPointerMove(e) {
      if (state !== "dragging") return;
      var w = trackWidth();
      sampleVelocity(e.clientX, performance.now());
      progress = clamp(dragStartP + (e.clientX - dragStartX) / Math.max(60, w - 60), 0, 1);
      render();
    }
    function onPointerUp() {
      if (state !== "dragging") return;
      /* Source evidence: completion only near the end (>=92% of
         travel); no frame shows the thumb finishing on its own from
         mid-track. A hard fling past 60% is the only shortcut. */
      if (progress >= 0.92 || (progress >= 0.6 && dragVel > 1.1)) complete();
      else springBack();
      resetVelocity();
    }
    function onPointerCancel() {
      /* System interruption never commits, even past the threshold. */
      if (state !== "dragging") return;
      springBack(); /* also resets velocity state */
    }
    track.addEventListener("pointerdown", onPointerDown);
    track.addEventListener("pointermove", onPointerMove);
    track.addEventListener("pointerup", onPointerUp);
    track.addEventListener("pointercancel", onPointerCancel);

    function onKeydown(e) {
      /* Only the slider itself handles slider keys; keys from the reset
         button (a sibling) or any other descendant must not commit. */
      if (e.target !== track) return;
      if (state === "done") return;
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        complete();
      } else if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        e.preventDefault();
        progress = clamp(progress + 0.25, 0, 1);
        if (progress >= 0.92) complete(); else render();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        e.preventDefault();
        progress = clamp(progress - 0.25, 0, 1);
        render();
      }
    }
    el.addEventListener("keydown", onKeydown);
    var unwatchMotion = watchMotionChange(function (muted) {
      if (!muted) return;
      clearTimers();
      track.classList.remove("is-returning");
      if (state === "done") {
        /* Land immediately: cancel the 380ms completion travel and
           settle at the final progress/label instead of drifting on. */
        if (completeRaf) { cancelAnimationFrame(completeRaf); completeRaf = 0; }
        progress = 1;
        baseLabel.textContent = doneLabel;
        track.setAttribute("aria-valuetext", "已完成：" + doneLabel);
        live.textContent = doneLabel;
      }
      render();
    });

    render();
    var api = {
      reset: reset,
      complete: complete,
      get state() { return state; },
      get progress() { return progress; },
      destroy: function () {
        clearTimers();
        if (completeRaf) { cancelAnimationFrame(completeRaf); completeRaf = 0; }
        track.removeEventListener("pointerdown", onPointerDown);
        track.removeEventListener("pointermove", onPointerMove);
        track.removeEventListener("pointerup", onPointerUp);
        track.removeEventListener("pointercancel", onPointerCancel);
        el.removeEventListener("keydown", onKeydown);
        resetBtn.removeEventListener("click", onResetClick);
        unwatchMotion();
        _swipeConfirms.delete(el);
      }
    };
    _swipeConfirms.set(el, api);
    return api;
  }

  function getSwipeConfirm(el) {
    return el ? (_swipeConfirms.get(el) || null) : null;
  }

  /* --------------------------------------------------------------------------
     46. Day/Night Scene Toggle (structure after @Palakonweb portfolio,
     original procedural SVG scene: mountains, water, paper boat).
     Switching changes the scene, not just the palette — same composition,
     day and night cross-dissolve. Independent of the site data-theme and
     data-motion switches (host may wire onToggle to its own theme);
     reduced motion swaps instantly. Keyboard: native toggle button.
     -------------------------------------------------------------------------- */
  var _dayNightScenes = new WeakMap();

  function initDayNightScene(el, opts) {
    if (!el) return null;
    if (_dayNightScenes.has(el)) return _dayNightScenes.get(el);
    opts = opts || {};
    var scene = (opts.scene || el.getAttribute("data-scene")) === "night" ? "night" : "day";
    var NS = "http://www.w3.org/2000/svg";
    function svgEl(tag, attrs) {
      var n = document.createElementNS(NS, tag);
      Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
      return n;
    }

    el.classList.add("dv-daynight");
    el.textContent = "";
    var stage = document.createElement("div");
    stage.className = "dv-daynight-stage";
    stage.setAttribute("role", "img");
    var svg = svgEl("svg", { viewBox: "0 0 800 340", "aria-hidden": "true", preserveAspectRatio: "xMidYMid slice" });
    var defs = svgEl("defs", {});
    function gradient(id, stops) {
      var g = svgEl("linearGradient", { id: id, x1: "0", y1: "0", x2: "0", y2: "1" });
      stops.forEach(function (s) {
        g.appendChild(svgEl("stop", { offset: s[0], "stop-color": s[1] }));
      });
      return g;
    }
    var uid = nextUid("dv-daynight");
    defs.appendChild(gradient(uid + "-day", [["0", "#7EC3E8"], ["0.55", "#CFEAF6"], ["1", "#FCE3C4"]]));
    defs.appendChild(gradient(uid + "-night", [["0", "#070D1D"], ["0.55", "#16233F"], ["1", "#2C3A5E"]]));
    svg.appendChild(defs);
    svg.appendChild(svgEl("rect", { x: 0, y: 0, width: 800, height: 340, fill: "url(#" + uid + "-day)" }));
    var skyNight = svgEl("rect", { x: 0, y: 0, width: 800, height: 340, fill: "url(#" + uid + "-night)", "class": "dn-sky-night" });
    svg.appendChild(skyNight);
    var stars = svgEl("g", { "class": "dn-stars", fill: "#F4F1DE" });
    var seed = 987654;
    function srand() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    for (var i = 0; i < 45; i++) {
      stars.appendChild(svgEl("circle", {
        cx: Math.round(srand() * 800), cy: Math.round(srand() * 140 + 8),
        r: (0.7 + srand() * 1.3).toFixed(1), opacity: (0.35 + srand() * 0.65).toFixed(2)
      }));
    }
    svg.appendChild(stars);
    /* No sun disc: the source day hero is blue sky + cumulus only;
       the sun/moon glyph lives in the nav pill. */
    var moon = svgEl("g", { "class": "dn-moon" });
    moon.appendChild(svgEl("circle", { cx: 108, cy: 56, r: 30, fill: "#E8EDF7", opacity: "0.22" }));
    moon.appendChild(svgEl("circle", { cx: 108, cy: 56, r: 16, fill: "#F4F1DE" }));
    moon.appendChild(svgEl("circle", { cx: 102, cy: 50, r: 3.2, fill: "#DAD3B8" }));
    moon.appendChild(svgEl("circle", { cx: 114, cy: 63, r: 2.4, fill: "#DAD3B8" }));
    svg.appendChild(moon);
    var clouds = svgEl("g", { "class": "dn-clouds" });
    [[150, 66, 1.15], [360, 48, 1.35], [580, 78, 1.05], [720, 52, 0.7], [250, 112, 0.6]].forEach(function (c) {
      var g = svgEl("g", { transform: "translate(" + c[0] + " " + c[1] + ") scale(" + c[2] + ")" });
      [[0, 0, 46, 17], [34, -9, 36, 15], [66, 1, 42, 14], [30, 8, 52, 13]].forEach(function (e) {
        g.appendChild(svgEl("ellipse", { cx: e[0], cy: e[1], rx: e[2], ry: e[3] }));
      });
      clouds.appendChild(g);
    });
    svg.appendChild(clouds);
    svg.appendChild(svgEl("path", {
      d: "M0 196 Q160 158 340 184 T800 176 L800 340 L0 340 Z", "class": "dn-hills"
    }));
    /* Train band with a row of windows that light one by one at night. */
    var train = svgEl("g", { "class": "dn-train" });
    train.appendChild(svgEl("rect", { x: -10, y: 188, width: 820, height: 27, rx: 7, "class": "dn-train-body" }));
    train.appendChild(svgEl("rect", { x: -10, y: 188, width: 820, height: 6, "class": "dn-train-roof" }));
    for (var wi = 0; wi < 24; wi++) {
      /* Whole row lights together with the crossfade; a few windows
         stay dark at night, as in the source still. */
      var darkWin = (wi === 5 || wi === 13 || wi === 20);
      train.appendChild(svgEl("rect", {
        x: 20 + wi * 33, y: 197, width: 20, height: 11, rx: 3,
        "class": "dn-window" + (darkWin ? " dn-window--dark" : "")
      }));
    }
    train.appendChild(svgEl("rect", { x: -10, y: 215, width: 820, height: 4, "class": "dn-track" }));
    svg.appendChild(train);
    /* Flower field: deterministic dots, pink by day, violet by night. */
    svg.appendChild(svgEl("rect", { x: 0, y: 219, width: 800, height: 121, "class": "dn-field" }));
    var flowers = svgEl("g", { "class": "dn-flowers" });
    for (var fi = 0; fi < 450; fi++) {
      var fy = 226 + Math.pow(srand(), 1.35) * 106;
      flowers.appendChild(svgEl("circle", {
        cx: Math.round(srand() * 800), cy: Math.round(fy),
        r: (1.3 + (fy - 226) / 106 * 2.8 + srand()).toFixed(1),
        "class": "dn-flower dn-flower--" + (fi % 3)
      }));
    }
    svg.appendChild(flowers);
    stage.appendChild(svg);
    /* Source switch is a sun/moon icon at the end of a floating nav
       pill, swapped instantly, with a Dark/Light tooltip below.
       No sliding knob, no rotation. */
    var navPill = document.createElement("div");
    navPill.className = "dv-daynight-nav";
    ["⌂", "▤", "▦", "✎"].forEach(function (g, gi) {
      var giEl = document.createElement("span");
      giEl.className = "dv-daynight-nav-icon" + (gi === 0 ? " is-home" : "");
      giEl.textContent = g;
      giEl.setAttribute("aria-hidden", "true");
      navPill.appendChild(giEl);
    });
    var sep = document.createElement("span");
    sep.className = "dv-daynight-nav-sep";
    sep.setAttribute("aria-hidden", "true");
    navPill.appendChild(sep);
    var toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "dv-daynight-toggle";
    var knob = document.createElement("span");
    knob.className = "dv-daynight-knob";
    knob.setAttribute("aria-hidden", "true");
    toggle.appendChild(knob);
    var tip = document.createElement("span");
    tip.className = "dv-daynight-tip";
    tip.setAttribute("aria-hidden", "true");
    toggle.appendChild(tip);
    navPill.appendChild(toggle);
    var speaker = document.createElement("span");
    speaker.className = "dv-daynight-speaker";
    speaker.textContent = "♪";
    speaker.setAttribute("aria-hidden", "true");
    stage.appendChild(speaker);
    var caption = document.createElement("p");
    caption.className = "dv-daynight-caption";
    /* Source layout: floating dock sits ABOVE the hero, caption
       text lives outside the scene, nothing overlays the field. */
    el.appendChild(navPill);
    el.appendChild(stage);
    el.appendChild(caption);

    function render() {
      el.setAttribute("data-scene", scene);
      var night = scene === "night";
      toggle.setAttribute("aria-pressed", night ? "true" : "false");
      toggle.setAttribute("aria-label", night ? "切到白天" : "切到夜晚");
      knob.textContent = night ? "☾" : "☀";
      tip.textContent = night ? "Light" : "Dark";
      caption.textContent = night
        ? "夜晚：同一构图整图淡入，车窗整排暖光，花田转紫。"
        : "白天：蓝天积云，列车穿过花田。";
      stage.setAttribute("aria-label",
        "昼夜场景演示，当前" + (night ? "夜晚" : "白天") +
        "：同一构图——天空、列车与花田，明暗切换换的是场景。");
    }
    function setScene(next) {
      scene = next === "night" ? "night" : "day";
      render();
      if (typeof opts.onToggle === "function") opts.onToggle(scene);
    }
    function onToggleClick() { setScene(scene === "night" ? "day" : "night"); }
    toggle.addEventListener("click", onToggleClick);
    render();

    var api = {
      setScene: setScene,
      toggle: function () { setScene(scene === "night" ? "day" : "night"); },
      get scene() { return scene; },
      destroy: function () {
        toggle.removeEventListener("click", onToggleClick);
        _dayNightScenes.delete(el);
      }
    };
    _dayNightScenes.set(el, api);
    return api;
  }

  function getDayNightScene(el) {
    return el ? (_dayNightScenes.get(el) || null) : null;
  }

  /* 47. Pill Navigation (structure after @a1x45h via @noman_huge,
     original rebuild, original SVG icons): black pill icon nav, menu
     opens a floating panel above that blurs into focus, the chosen
     item collapses back into the pill as a highlighted segment with
     a close x. Esc closes / clears, focus is managed throughout.
     Reduced motion: panel and segment appear/disappear directly. */
  var _pillNavs = new WeakMap();
  var _pillIcons = {
    bell: "M8 2.2a4.3 4.3 0 0 1 4.3 4.3c0 3 .9 4 1.6 4.8H2.1c.7-.8 1.6-1.8 1.6-4.8A4.3 4.3 0 0 1 8 2.2ZM6.6 13.4a1.6 1.6 0 0 0 2.8 0",
    chat: "M3 3.4h10a1.4 1.4 0 0 1 1.4 1.4v5.4a1.4 1.4 0 0 1-1.4 1.4H7l-3.4 2.6v-2.6H3A1.4 1.4 0 0 1 1.6 10.2V4.8A1.4 1.4 0 0 1 3 3.4Z",
    note: "M4 2.4h5.2L12 5.2v8.4H4Zm5 .2v2.8h2.8M6 8h4M6 10.6h4",
    menu: "M2.6 4.6h10.8M2.6 8h10.8M2.6 11.4h10.8",
    x: "m4.4 4.4 7.2 7.2M11.6 4.4l-7.2 7.2",
    user: "M8 8.2a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM2.8 13.8c.7-2.3 2.7-3.4 5.2-3.4s4.5 1.1 5.2 3.4",
    gear: "M8 10.4a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8ZM8 2v2M8 12v2M2 8h2M12 8h2M3.8 3.8l1.4 1.4M10.8 10.8l1.4 1.4M12.2 3.8l-1.4 1.4M5.2 10.8l-1.4 1.4",
    doc: "M4.4 2.2h4.4L12 5.4v8.4H4.4Zm4.2.2v3.2H12M6.4 8.6h3.2M6.4 11.2h3.2"
  };
  function _pillIcon(name) {
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.55");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    var p = document.createElementNS(NS, "path");
    p.setAttribute("d", _pillIcons[name] || _pillIcons.doc);
    svg.appendChild(p);
    return svg;
  }

  function initPillNav(el, opts) {
    if (!el) return null;
    if (_pillNavs.has(el)) return _pillNavs.get(el);
    opts = opts || {};
    var seenIds = {};
    var items = (Array.isArray(opts.items) ? opts.items : [
      { id: "account", label: "账户详情", icon: "user" },
      { id: "settings", label: "设置", icon: "gear" },
      { id: "guide", label: "指南", icon: "doc" }
    ]).reduce(function (acc, item) {
      if (!item || typeof item !== "object") return acc;
      var id = typeof item.id === "string" ? item.id.trim() : "";
      if (!id || seenIds[id]) return acc;
      seenIds[id] = true;
      acc.push({ id: id, label: textOr(item.label, id), icon: textOr(item.icon, "doc") });
      return acc;
    }, []).slice(0, 6);
    if (!items.length) {
      items = [{ id: "account", label: "账户详情", icon: "user" }];
    }
    var open = false;
    var active = null;
    var uid = nextUid("dv-pillnav");

    el.classList.add("dv-pillnav-wrap");
    el.textContent = "";
    var panel = document.createElement("div");
    panel.className = "dv-pillnav-panel";
    panel.id = uid + "-menu";
    panel.setAttribute("role", "menu");
    panel.setAttribute("aria-label", textOr(opts.menuLabel, null) || "更多页面");
    panel.hidden = true;
    var itemBtns = {};
    var itemHandlers = {};
    items.forEach(function (item) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dv-pillnav-item";
      b.setAttribute("role", "menuitem");
      b.appendChild(_pillIcon(item.icon));
      var s = document.createElement("span");
      s.className = "dv-pillnav-item-label";
      s.textContent = item.label;
      b.appendChild(s);
      itemHandlers[item.id] = function () { select(item.id, true); };
      b.addEventListener("click", itemHandlers[item.id]);
      panel.appendChild(b);
      itemBtns[item.id] = b;
    });
    /* Panel is appended to the nav below so bottom:calc(100% + 10px)
       anchors it directly above the pill, not above the padded wrap. */

    var nav = document.createElement("nav");
    nav.className = "dv-pillnav";
    nav.setAttribute("aria-label", textOr(opts.label, null) || "快捷导航");
    /* The three pill buttons are real toggles: pressed state, live
       announcement, bell dot clears once notifications are opened. */
    var pillBtns = {};
    var pillHandlers = {};
    var pressedId = null;
    [["bell", "通知"], ["chat", "消息"], ["note", "笔记"]].forEach(function (pair) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dv-pillnav-btn";
      b.setAttribute("aria-label", pair[1]);
      b.setAttribute("aria-pressed", "false");
      b.appendChild(_pillIcon(pair[0]));
      if (pair[0] === "bell") {
        var dot = document.createElement("span");
        dot.className = "dv-pillnav-dot";
        dot.setAttribute("aria-hidden", "true");
        b.appendChild(dot);
        b._dot = dot;
      }
      pillHandlers[pair[0]] = function () { togglePill(pair[0], pair[1]); };
      b.addEventListener("click", pillHandlers[pair[0]]);
      nav.appendChild(b);
      pillBtns[pair[0]] = b;
    });
    var segment = document.createElement("span");
    segment.className = "dv-pillnav-segment";
    segment.hidden = true;
    var segIcon = document.createElement("span");
    segIcon.className = "dv-pillnav-seg-icon";
    segIcon.setAttribute("aria-hidden", "true");
    var segLabel = document.createElement("span");
    segLabel.className = "dv-pillnav-seg-label";
    var segClose = document.createElement("button");
    segClose.type = "button";
    segClose.className = "dv-pillnav-seg-close";
    segClose.appendChild(_pillIcon("x"));
    function onSegClose() { clear(true); }
    segClose.addEventListener("click", onSegClose);
    segment.appendChild(segIcon);
    segment.appendChild(segLabel);
    segment.appendChild(segClose);
    nav.appendChild(segment);
    var menuBtn = document.createElement("button");
    menuBtn.type = "button";
    menuBtn.className = "dv-pillnav-btn dv-pillnav-menu";
    menuBtn.setAttribute("aria-label", "打开菜单");
    menuBtn.setAttribute("aria-haspopup", "menu");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-controls", panel.id);
    var burger = document.createElement("span");
    burger.className = "dv-pillnav-burger";
    burger.setAttribute("aria-hidden", "true");
    for (var bi = 0; bi < 3; bi++) burger.appendChild(document.createElement("i"));
    menuBtn.appendChild(burger);
    function onMenuClick(e) {
      /* Mouse opens without stealing focus; keyboard (detail 0) focuses. */
      open ? closePanel(false) : openPanel(!e || e.detail === 0);
    }
    menuBtn.addEventListener("click", onMenuClick);
    nav.appendChild(menuBtn);
    nav.appendChild(panel);
    el.appendChild(nav);
    var live = document.createElement("span");
    live.className = "dv-swipe-live";
    live.setAttribute("aria-live", "polite");
    el.appendChild(live);

    function togglePill(id, label) {
      pressedId = pressedId === id ? null : id;
      Object.keys(pillBtns).forEach(function (k) {
        var on = k === pressedId;
        pillBtns[k].setAttribute("aria-pressed", on ? "true" : "false");
        pillBtns[k].classList.toggle("is-active", on);
      });
      if (id === "bell" && pressedId === "bell" && pillBtns.bell._dot) {
        pillBtns.bell._dot.hidden = true;
      }
      live.textContent = label + (pressedId === id ? "已打开" : "已关闭");
      if (typeof opts.onAction === "function") opts.onAction(id, pressedId === id);
    }
    var panelAnims = [];
    var closeTimer = 0;
    function cancelPanelAnims() {
      panelAnims.forEach(function (a) { try { a.cancel(); } catch (_) {} });
      panelAnims = [];
      if (closeTimer) { clearTimeout(closeTimer); closeTimer = 0; }
    }
    function render() {
      if (open) panel.hidden = false;
      el.classList.toggle("is-open", open);
      menuBtn.classList.toggle("is-open", open);
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
      menuBtn.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
      segment.hidden = !active;
      menuBtn.hidden = !!active;
      if (active) {
        segIcon.textContent = "";
        segIcon.appendChild(_pillIcon(active.icon));
        segLabel.textContent = active.label;
        segLabel.title = active.label;
        segClose.setAttribute("aria-label", "退出" + active.label);
      }
      items.forEach(function (item) {
        var isActive = !!active && active.id === item.id;
        itemBtns[item.id].classList.toggle("is-active", isActive);
        if (isActive) itemBtns[item.id].setAttribute("aria-current", "page");
        else itemBtns[item.id].removeAttribute("aria-current");
      });
    }
    function focusItem(idx) {
      var list = items.map(function (item) { return itemBtns[item.id]; });
      if (!list.length) return;
      var target = list[((idx % list.length) + list.length) % list.length];
      if (target && target.focus) target.focus();
    }
    function openPanel(focusFirst) {
      cancelPanelAnims();
      items.forEach(function (item) { itemBtns[item.id].style.opacity = ""; });
      open = true;
      render();
      panel.removeAttribute("inert");
      if (!isMotionMuted() && panel.animate) {
        /* Droplet seed: a detached ellipse above the pill's right end
           swells into the panel (~350ms); the whole content then
           condenses from blur together (~450ms, delayed 150ms).
           No per-item stagger in the source. */
        panelAnims.push(panel.animate([
          { transform: "scale(.42,.3) translateY(14px)", opacity: 0, borderRadius: "999px" },
          { transform: "scale(1,1) translateY(0)", opacity: 1, borderRadius: "20px" }
        ], { duration: 350, easing: "cubic-bezier(.3,1.2,.45,1)" }));
        panelAnims.push(panel.animate([
          { filter: "blur(12px)" }, { filter: "blur(0)" }
        ], { duration: 450, delay: 150, easing: "ease-out", fill: "backwards" }));
      }
      if (focusFirst) focusItem(0);
    }
    function closePanel(refocus) {
      if (!open) { render(); return; }
      open = false;
      render();
      if (!isMotionMuted() && panel.animate) {
        panel.setAttribute("inert", "");
        /* Exit: text vanishes on frame one, the empty shell shrinks
           back and is swallowed by the pill. No blur exit. */
        items.forEach(function (item) {
          itemBtns[item.id].style.opacity = "0";
        });
        panelAnims.push(panel.animate([
          { transform: "scale(1,1)", opacity: 1 },
          { transform: "scale(.4,.3) translateY(10px)", opacity: 0 }
        ], { duration: 280, easing: "cubic-bezier(.5,0,.8,.4)", fill: "forwards" }));
        closeTimer = setTimeout(function () {
          closeTimer = 0;
          if (!open) { panel.hidden = true; panel.removeAttribute("inert"); }
        }, 310);
      } else {
        panel.hidden = true;
      }
      if (refocus && menuBtn.focus) menuBtn.focus();
    }
    function select(id, focusSeg) {
      var found = null;
      items.forEach(function (item) { if (item.id === id) found = item; });
      if (!found) return;
      var panelRect = (!isMotionMuted() && open && panel.getBoundingClientRect)
        ? panel.getBoundingClientRect() : null;
      cancelPanelAnims();
      active = found;
      open = false;
      render();
      panel.hidden = true;
      if (panelRect && segment.animate && segment.getBoundingClientRect) {
        /* Shared-element morph: a clone of the panel shrinks into the
           segment slot while the real segment fades in underneath. */
        var segRect = segment.getBoundingClientRect();
        var clone = document.createElement("div");
        clone.className = "dv-pillnav-morph";
        clone.setAttribute("aria-hidden", "true");
        clone.style.left = panelRect.left + "px";
        clone.style.top = panelRect.top + "px";
        clone.style.width = panelRect.width + "px";
        clone.style.height = panelRect.height + "px";
        document.body.appendChild(clone);
        segment.style.opacity = "0";
        var anim = clone.animate([
          { left: panelRect.left + "px", top: panelRect.top + "px",
            width: panelRect.width + "px", height: panelRect.height + "px",
            borderRadius: "20px" },
          { left: segRect.left + "px", top: segRect.top + "px",
            width: segRect.width + "px", height: segRect.height + "px",
            borderRadius: "999px" }
        ], { duration: 330, easing: "cubic-bezier(.5,0,.8,.4)", fill: "forwards" });
        panelAnims.push(anim);
        segment.animate([{ opacity: 0 }, { opacity: 1 }],
          { duration: 300, delay: 150, easing: "ease-out", fill: "backwards" });
        setTimeout(function () {
          clone.remove();
          segment.style.opacity = "";
        }, 360);
      }
      live.textContent = "已打开" + found.label;
      if (typeof opts.onSelect === "function") opts.onSelect(found.id);
      if (focusSeg && segClose.focus) segClose.focus();
    }
    function clear(refocus) {
      if (!active) return;
      live.textContent = "已退出" + active.label;
      active = null;
      render();
      if (typeof opts.onSelect === "function") opts.onSelect(null);
      if (refocus && menuBtn.focus) menuBtn.focus();
    }
    function onKeydown(ev) {
      if (ev.key === "Escape" || ev.key === "Esc") {
        if (open) { ev.preventDefault(); closePanel(true); }
        else if (active) { ev.preventDefault(); clear(true); }
        return;
      }
      if (open && panel.contains && panel.contains(ev.target)) {
        var list = items.map(function (item) { return itemBtns[item.id]; });
        var idx = list.indexOf(ev.target);
        if (ev.key === "ArrowDown") { ev.preventDefault(); focusItem(idx + 1); }
        else if (ev.key === "ArrowUp") { ev.preventDefault(); focusItem(idx - 1); }
        else if (ev.key === "Home") { ev.preventDefault(); focusItem(0); }
        else if (ev.key === "End") { ev.preventDefault(); focusItem(list.length - 1); }
        else if (ev.key === "Tab") {
          /* Move focus out of the panel before it goes inert; the
             browser's default Tab then proceeds from the menu button. */
          if (menuBtn.focus) menuBtn.focus();
          closePanel(false);
        }
        return;
      }
      if (ev.target === menuBtn && (ev.key === "ArrowDown" || ev.key === "ArrowUp")) {
        ev.preventDefault();
        /* Reuse openPanel cleanup: reopening during the 300ms close
           animation must cancel it and drop the inert it set, or the
           panel shows but focus can never enter the items. */
        openPanel(false);
        focusItem(ev.key === "ArrowDown" ? 0 : items.length - 1);
      }
    }
    function onFocusOut(ev) {
      if (!open) return;
      if (ev && ev.relatedTarget && el.contains && el.contains(ev.relatedTarget)) return;
      closePanel(false);
    }
    function onDocPointerDown(ev) {
      if (!open) return;
      if (ev && ev.target && el.contains && el.contains(ev.target)) return;
      closePanel(false);
    }
    function onDocKeydown(ev) {
      if (!open) return;
      if (ev.key !== "Escape" && ev.key !== "Esc") return;
      if (ev.target && el.contains && el.contains(ev.target)) return;
      ev.preventDefault();
      closePanel(false); /* focus stays wherever the user already is */
    }
    el.addEventListener("keydown", onKeydown);
    el.addEventListener("focusout", onFocusOut);
    document.addEventListener("pointerdown", onDocPointerDown);
    document.addEventListener("keydown", onDocKeydown);
    var unwatchMotion = watchMotionChange(function (muted) {
      if (!muted) return;
      cancelPanelAnims();
      panel.hidden = !open;
      panel.removeAttribute("inert");
      segment.style.opacity = "";
      document.querySelectorAll(".dv-pillnav-morph").forEach(function (c) { c.remove(); });
    });
    render();

    var api = {
      open: function () { openPanel(false); },
      close: function () { closePanel(false); },
      select: function (id) { select(id, false); },
      clear: function () { clear(false); },
      get isOpen() { return open; },
      get activeId() { return active ? active.id : null; },
      get pressedId() { return pressedId; },
      destroy: function () {
        cancelPanelAnims();
        unwatchMotion();
        el.removeEventListener("keydown", onKeydown);
        el.removeEventListener("focusout", onFocusOut);
        document.removeEventListener("pointerdown", onDocPointerDown);
        document.removeEventListener("keydown", onDocKeydown);
        items.forEach(function (item) {
          itemBtns[item.id].removeEventListener("click", itemHandlers[item.id]);
        });
        Object.keys(pillBtns).forEach(function (k) {
          pillBtns[k].removeEventListener("click", pillHandlers[k]);
        });
        segClose.removeEventListener("click", onSegClose);
        menuBtn.removeEventListener("click", onMenuClick);
        _pillNavs.delete(el);
      }
    };
    _pillNavs.set(el, api);
    return api;
  }

  function getPillNav(el) {
    return el ? (_pillNavs.get(el) || null) : null;
  }

  /* 48. Liquid Filters (structure after @wtfdivyansh, original
     rebuild): selected filter chips merge gooey-liquid into one
     blob with the Filters pill, result count updates live,
     deselecting splits a chip back out. Goo is an SVG filter on a
     background shape layer only (text stays crisp); without filter
     support the shapes degrade to plain rounded rects. Reduced
     motion: chips settle in place, no liquid morph. Demo data. */
  var _liquidFilters = new WeakMap();

  function initLiquidFilters(el, opts) {
    if (!el) return null;
    if (_liquidFilters.has(el)) return _liquidFilters.get(el);
    opts = opts || {};
    /* Dedupe/blank filter ids are skipped (a duplicate would overwrite
       the first chip's button/state); factor/total must be finite. */
    var seenFilterIds = {};
    var filters = (Array.isArray(opts.filters) ? opts.filters : [
      { id: "wifi", label: "Wifi", factor: 0.86 },
      { id: "pool", label: "Pool", factor: 0.82 },
      { id: "pets", label: "Pets", factor: 0.82 },
      { id: "kitchen", label: "Kitchen", factor: 0.77 },
      { id: "parking", label: "Parking", factor: 0.71 },
      { id: "gym", label: "Gym", factor: 0.66 }
    ]).reduce(function (acc, f) {
      if (!f || typeof f !== "object") return acc;
      var id = typeof f.id === "string" ? f.id.trim() : "";
      if (!id || seenFilterIds[id]) return acc;
      seenFilterIds[id] = true;
      var factor = finiteNum(f.factor, 0.85);
      if (factor <= 0) factor = 0.85;
      acc.push({
        id: id,
        label: textOr(f.label, id),
        factor: clamp(factor, 0.01, 1)
      });
      return acc;
    }, []).slice(0, 10);
    if (!filters.length) {
      filters = [{ id: "wifi", label: "Wifi", factor: 0.82 }];
    }
    var total = finiteNum(opts.total, 128);
    if (total <= 0) total = 128;
    total = Math.min(Math.round(total), 1000000000);
    var unit = textOr(opts.unit, null) || "stays";
    var selected = {};
    var uid = nextUid("dv-goo");

    el.classList.add("dv-liquid");
    el.textContent = "";
    var NS = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(NS, "svg");
    svg.setAttribute("class", "dv-liquid-defs");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    var defs = document.createElementNS(NS, "defs");
    var filter = document.createElementNS(NS, "filter");
    filter.setAttribute("id", uid);
    var blur = document.createElementNS(NS, "feGaussianBlur");
    blur.setAttribute("in", "SourceGraphic");
    blur.setAttribute("stdDeviation", "7");
    blur.setAttribute("result", "blur");
    var matrix = document.createElementNS(NS, "feColorMatrix");
    matrix.setAttribute("in", "blur");
    matrix.setAttribute("mode", "matrix");
    matrix.setAttribute("values", "1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -11");
    filter.appendChild(blur);
    filter.appendChild(matrix);
    defs.appendChild(filter);
    svg.appendChild(defs);
    el.appendChild(svg);

    var row = document.createElement("div");
    row.className = "dv-liquid-row";
    row.setAttribute("role", "group");
    row.setAttribute("aria-label", textOr(opts.label, null) || "筛选条件");
    var goo = document.createElement("div");
    goo.className = "dv-liquid-goo";
    goo.setAttribute("aria-hidden", "true");
    /* Explicit SVG-filter support check; unsupported engines get plain
       rounded shapes instead of a broken url() reference. */
    var gooSupported = false;
    try {
      gooSupported = typeof SVGFilterElement !== "undefined" &&
        typeof SVGFEGaussianBlurElement !== "undefined" &&
        typeof CSS !== "undefined" && !!CSS.supports &&
        CSS.supports("filter", "url(#" + uid + ")");
    } catch (_) { gooSupported = false; }
    if (gooSupported) goo.style.filter = "url(#" + uid + ")";
    else goo.classList.add("is-plain");
    row.appendChild(goo);
    var head = document.createElement("span");
    head.className = "dv-liquid-head";
    var headIcon = document.createElement("span");
    headIcon.className = "dv-liquid-head-icon";
    headIcon.textContent = "⧩";
    headIcon.setAttribute("aria-hidden", "true");
    head.appendChild(headIcon);
    head.appendChild(document.createTextNode(textOr(opts.headLabel, null) || "Filters"));
    row.appendChild(head);
    var chipBtns = {};
    var chipHandlers = {};
    filters.forEach(function (f) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dv-liquid-chip";
      b.setAttribute("aria-pressed", "false");
      var iconPaths = {
        pets: "M5 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM11 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM8 13.5c2.4 0 4-1.5 4-3.2 0-1.2-1-2.3-2.2-2.3-.7 0-1.1.3-1.8.3S6.9 8 6.2 8C5 8 4 9.1 4 10.3c0 1.7 1.6 3.2 4 3.2Z",
        wifi: "M2.5 6.5a8 8 0 0 1 11 0M5 9.5a4.6 4.6 0 0 1 6 0M8 12.6h.01",
        kitchen: "M5 2v5M3.5 2v3a1.5 1.5 0 0 0 3 0V2M5 7v7M11 2c-1.2 1.6-1.6 4 0 5.5V14",
        parking: "M5.5 14V2.5h3.4a3.4 3.4 0 0 1 0 6.8H5.5",
        pool: "M2 10c2-1.6 4-1.6 6 0s4 1.6 6 0M2 13.5c2-1.6 4-1.6 6 0s4 1.6 6 0M6 3v5M11 3v5",
        gym: "M3 6v4M5.5 4.5v7M10.5 4.5v7M13 6v4M5.5 8h5"
      };
      if (iconPaths[f.id]) {
        var isvg = document.createElementNS(NS, "svg");
        isvg.setAttribute("class", "dv-liquid-icon");
        isvg.setAttribute("viewBox", "0 0 16 16");
        isvg.setAttribute("aria-hidden", "true");
        var ipath = document.createElementNS(NS, "path");
        ipath.setAttribute("d", iconPaths[f.id]);
        isvg.appendChild(ipath);
        b.appendChild(isvg);
      }
      var blabel = document.createElement("span");
      blabel.textContent = f.label;
      b.appendChild(blabel);
      chipHandlers[f.id] = function () { toggle(f.id); };
      b.addEventListener("click", chipHandlers[f.id]);
      b.addEventListener("pointerenter", function () {
        if (selected[f.id] || isMotionMuted()) return;
        var hs = document.createElement("span");
        hs.className = "dv-liquid-shape is-hover-neck";
        hs.style.left = ((b.offsetLeft || 0) - 7) + "px";
        hs.style.top = (b.offsetTop || 0) + "px";
        hs.style.width = ((b.offsetWidth || 0) + 14) + "px";
        hs.style.height = (b.offsetHeight || 0) + "px";
        goo.appendChild(hs);
        b._hoverShape = hs;
      });
      b.addEventListener("pointerleave", function () {
        if (b._hoverShape) { b._hoverShape.remove(); b._hoverShape = null; }
      });
      row.appendChild(b);
      chipBtns[f.id] = b;
    });
    el.appendChild(row);
    var count = document.createElement("p");
    count.className = "dv-liquid-count";
    count.setAttribute("aria-live", "polite");
    el.appendChild(count);

    function currentCount() {
      var n = total;
      filters.forEach(function (f) {
        if (selected[f.id]) n *= f.factor; /* validated finite at init */
      });
      return Math.max(1, Math.round(n));
    }
    /* Shapes persist per chip (never rebuilt): a newly selected chip's
       shape starts at the chip's old rect and transitions to the blob,
       so the goo layer actually flows and stretches. Selected members
       overlap by 5px each side so the goo filter bridges them with a
       concave waist. */
    var shapeById = {};
    var selectedOrder = [];
    function placeShape(s, t, expand) {
      s.style.left = ((t.offsetLeft || 0) - expand) + "px";
      s.style.top = (t.offsetTop || 0) + "px";
      s.style.width = ((t.offsetWidth || 0) + expand * 2) + "px";
      s.style.height = (t.offsetHeight || 0) + "px";
    }
    function syncShapes(fromPos) {
      var targets = [{ id: "__head", el: head }];
      selectedOrder.forEach(function (id) {
        if (selected[id]) targets.push({ id: id, el: chipBtns[id] });
      });
      var alive = {};
      targets.forEach(function (t) {
        alive[t.id] = true;
        var s = shapeById[t.id];
        if (!s) {
          s = document.createElement("span");
          s.className = "dv-liquid-shape";
          shapeById[t.id] = s;
          goo.appendChild(s);
          var from = fromPos && fromPos[t.id];
          if (from && !isMotionMuted() && t.id !== "__head") {
            /* Newborn droplet: the segment is born at the blob's
               right end as a small separated ellipse, then stretches
               and fuses. The old chip never travels. */
            var tw = t.el.offsetWidth || 60;
            var th = t.el.offsetHeight || 32;
            s.style.transition = "none";
            s.style.left = ((t.el.offsetLeft || 0) + tw * 0.2 + 8) + "px";
            s.style.top = ((t.el.offsetTop || 0) + th * 0.05) + "px";
            s.style.width = (tw * 0.6) + "px";
            s.style.height = (th * 0.9) + "px";
            void s.offsetWidth;
            s.style.transition = "";
          }
        }
        s.classList.remove("is-leaving");
        placeShape(s, t.el, 5);
      });
      Object.keys(shapeById).forEach(function (id) {
        if (alive[id]) return;
        var s = shapeById[id];
        delete shapeById[id];
        if (isMotionMuted() || !chipBtns[id]) { s.remove(); return; }
        /* Cancelling a middle segment breaks the blob in two: the
           right-hand shapes gap away, then slide back and re-fuse. */
        var cutX = parseFloat(s.style.left) || 0;
        Object.keys(shapeById).forEach(function (otherId) {
          var os = shapeById[otherId];
          if ((parseFloat(os.style.left) || 0) > cutX + 4) {
            os.style.transform = "translateX(14px)";
            setTimeout(function () { os.style.transform = ""; }, 190);
          }
        });
        s.classList.add("is-leaving");
        placeShape(s, chipBtns[id], 0);
        setTimeout(function () { s.remove(); }, 520);
      });
    }
    var pendingRafs = [];
    function laterRaf(fn) {
      if (typeof requestAnimationFrame !== "function") { fn(); return; }
      var id = requestAnimationFrame(function () {
        pendingRafs = pendingRafs.filter(function (x) { return x !== id; });
        fn();
      });
      pendingRafs.push(id);
    }
    function cancelPendingRafs() {
      pendingRafs.forEach(function (id) { cancelAnimationFrame(id); });
      pendingRafs = [];
    }
    var shownCount = total;
    var countRaf = 0;
    var countGen = 0;
    var countFallback = 0;
    function render(animateFrom) {
      filters.forEach(function (f, fi) {
        var on = !!selected[f.id];
        chipBtns[f.id].setAttribute("aria-pressed", on ? "true" : "false");
        chipBtns[f.id].classList.toggle("is-on", on);
        chipBtns[f.id].style.order = on
          ? String(selectedOrder.indexOf(f.id) + 1)
          : String(100 + fi);
      });
      head.style.order = "0";
      var n = currentCount();
      var picked = selectedOrder.filter(function (id) { return selected[id]; })
        .map(function (id) {
          var f = filters.filter(function (x) { return x.id === id; })[0];
          return f ? f.label : id;
        });
      var suffix = " " + unit;
      count.setAttribute("aria-label",
        n + " " + unit + (picked.length ? "，已选 " + picked.join("、") : ""));
      if (animateFrom && !isMotionMuted() && shownCount !== n) {
        var gen = ++countGen;
        if (countFallback) { clearTimeout(countFallback); countFallback = 0; }
        var fromN = shownCount;
        var t0 = performance.now();
        if (countRaf) cancelAnimationFrame(countRaf);
        count.style.filter = "blur(1.6px)";
        var tick = function () {
          var t = clamp((performance.now() - t0) / 400, 0, 1);
          var cur = Math.round(fromN + (n - fromN) * (1 - Math.pow(1 - t, 3)));
          count.textContent = cur + suffix;
          countRaf = t < 1 ? requestAnimationFrame(tick) : 0;
          if (t >= 1) { shownCount = n; count.style.filter = ""; }
        };
        countRaf = requestAnimationFrame(tick);
        countFallback = setTimeout(function () {
          countFallback = 0;
          /* Generation guard: a stale fallback from an earlier toggle
             must never write the old number back. */
          if (gen !== countGen) return;
          if (shownCount !== n) {
            shownCount = n;
            count.textContent = n + suffix;
            count.style.filter = "";
          }
        }, 520);
      } else {
        countGen++;
        if (countFallback) { clearTimeout(countFallback); countFallback = 0; }
        shownCount = n;
        count.textContent = n + suffix;
        count.style.filter = "";
      }
      if (animateFrom && !isMotionMuted()) {
        filters.forEach(function (f) {
          var b = chipBtns[f.id];
          var from = animateFrom[f.id];
          if (!from) return;
          var dx = from.x - (b.offsetLeft || 0);
          var dy = from.y - (b.offsetTop || 0);
          if (!dx && !dy) return;
          b.style.transition = "none";
          b.style.transform = "translate(" + dx + "px," + dy + "px)";
          /* Motion blur proportional to travel, sharp at rest. */
          b.style.filter = "blur(" + Math.min(3, Math.abs(dx) / 26).toFixed(1) + "px)";
          laterRaf(function () {
            b.style.transition = "";
            b.style.transform = "";
            b.style.filter = "";
          });
          setTimeout(function () { b.style.filter = ""; }, 620);
        });
      }
      syncShapes(animateFrom);
      laterRaf(function () { syncShapes(null); });
    }
    function snapshot() {
      var pos = {};
      filters.forEach(function (f) {
        pos[f.id] = { x: chipBtns[f.id].offsetLeft || 0, y: chipBtns[f.id].offsetTop || 0 };
      });
      return pos;
    }
    function toggle(id) {
      if (!chipBtns[id]) return;
      var from = snapshot();
      selected[id] = !selected[id];
      if (selected[id]) selectedOrder.push(id);
      else selectedOrder = selectedOrder.filter(function (x) { return x !== id; });
      render(from);
      if (typeof opts.onChange === "function") opts.onChange(api.selectedIds(), currentCount());
    }
    function clear() {
      var from = snapshot();
      selected = {};
      selectedOrder = [];
      render(from);
      if (typeof opts.onChange === "function") opts.onChange([], currentCount());
    }
    var ro = null;
    if (typeof ResizeObserver === "function") {
      ro = new ResizeObserver(function () { syncShapes(); });
      ro.observe(row);
    }
    var unwatchMotion = watchMotionChange(function (muted) {
      if (!muted) return;
      cancelPendingRafs();
      countGen++;
      if (countFallback) { clearTimeout(countFallback); countFallback = 0; }
      if (countRaf) { cancelAnimationFrame(countRaf); countRaf = 0; }
      count.style.filter = "";
      filters.forEach(function (f) {
        chipBtns[f.id].style.transition = "";
        chipBtns[f.id].style.transform = "";
        chipBtns[f.id].style.filter = "";
      });
      goo.querySelectorAll(".is-leaving").forEach(function (s) { s.remove(); });
      shownCount = currentCount();
      render(null);
    });
    render(null);

    var api = {
      toggle: toggle,
      clear: clear,
      selectedIds: function () {
        return selectedOrder.filter(function (id) { return selected[id]; });
      },
      get count() { return currentCount(); },
      get filterId() { return uid; },
      destroy: function () {
        cancelPendingRafs();
        countGen++;
        if (countFallback) { clearTimeout(countFallback); countFallback = 0; }
        if (countRaf) { cancelAnimationFrame(countRaf); countRaf = 0; }
        if (ro) { ro.disconnect(); ro = null; }
        filters.forEach(function (f) {
          chipBtns[f.id].removeEventListener("click", chipHandlers[f.id]);
        });
        unwatchMotion();
        _liquidFilters.delete(el);
      }
    };
    _liquidFilters.set(el, api);
    return api;
  }

  function getLiquidFilters(el) {
    return el ? (_liquidFilters.get(el) || null) : null;
  }


  /* Register Layer 03 (Controls 35-48) exports & autoWire hooks */
  autoWireHooks.push(function (scope) {
    var gaugeInits = {
      semi: initSemiGauge, track: initTrackRing, peak: initPeakColumns,
      clock: initTickClock, stack: initStackColumns, donut: initDonutRing
    };
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-gauge]")).forEach(function (el) {
      var init = gaugeInits[el.getAttribute("data-dv-gauge")];
      if (init) init(el);
    });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-task-card]")).forEach(function (el) { initTaskCard(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-text-size]")).forEach(function (el) { initTextSizePreview(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-particle-chart]")).forEach(function (el) { initParticleChart(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-feature-showcase]")).forEach(function (el) { initFeatureShowcase(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-swipe-confirm]")).forEach(function (el) { initSwipeConfirm(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-daynight]")).forEach(function (el) { initDayNightScene(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-pillnav]")).forEach(function (el) { initPillNav(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-liquid-filters]")).forEach(function (el) { initLiquidFilters(el); });
  });
  exportsObj.initSemiGauge = initSemiGauge;
  exportsObj.initTrackRing = initTrackRing;
  exportsObj.initPeakColumns = initPeakColumns;
  exportsObj.initTickClock = initTickClock;
  exportsObj.initStackColumns = initStackColumns;
  exportsObj.initDonutRing = initDonutRing;
  exportsObj.getDataGauge = getDataGauge;
  exportsObj.initTaskCard = initTaskCard;
  exportsObj.getTaskCard = getTaskCard;
  exportsObj.initTextSizePreview = initTextSizePreview;
  exportsObj.getTextSizePreview = getTextSizePreview;
  exportsObj.initParticleChart = initParticleChart;
  exportsObj.getParticleChart = getParticleChart;
  exportsObj.initFeatureShowcase = initFeatureShowcase;
  exportsObj.getFeatureShowcase = getFeatureShowcase;
  exportsObj.initSwipeConfirm = initSwipeConfirm;
  exportsObj.getSwipeConfirm = getSwipeConfirm;
  exportsObj.initDayNightScene = initDayNightScene;
  exportsObj.getDayNightScene = getDayNightScene;
  exportsObj.initPillNav = initPillNav;
  exportsObj.getPillNav = getPillNav;
  exportsObj.initLiquidFilters = initLiquidFilters;
  exportsObj.getLiquidFilters = getLiquidFilters;
