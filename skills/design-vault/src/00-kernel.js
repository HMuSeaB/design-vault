  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  /* Motion mute: Design Vault is a motion & physics showcase, so default to
     "full" unless the user explicitly muted ("off" in dataset or localStorage)
     or the host opted into strict OS tracking via data-motion="system".
     Prevents Windows "Animate controls and elements" desktop setting from
     silently killing all gallery springs. */
  try {
    var rootMotion = document.documentElement ? document.documentElement.dataset.motion : "";
    var savedMotion = localStorage.getItem("dv-motion");
    if (!rootMotion) {
      document.documentElement.dataset.motion =
        savedMotion === "off" ? "off" : "full";
    }
  } catch (_) {
    if (document.documentElement && !document.documentElement.dataset.motion) {
      document.documentElement.dataset.motion = "full";
    }
  }

  var reduceMotionQuery = null;
  function isMotionMuted() {
    var mode = document.documentElement ? document.documentElement.dataset.motion : "";
    if (mode === "off") return true;
    if (mode === "full" || !mode) return false;
    if (!reduceMotionQuery && typeof window !== "undefined" && window.matchMedia) {
      reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    }
    return !!(reduceMotionQuery && reduceMotionQuery.matches);
  }

  /* Finite-number guard: NaN/Infinity/blank/non-numeric fall back. */
  function finiteNum(v, fallback) {
    if (v == null || v === "" || typeof v === "boolean") return fallback;
    var n = +v;
    return isFinite(n) ? n : fallback;
  }
  function textOr(v, fallback) {
    return typeof v === "string" && v ? v
      : (typeof v === "number" && isFinite(v) ? String(v) : fallback);
  }
  /* Module-level monotonic ids: random ids can collide across instances. */
  var _uidSeq = 0;
  function nextUid(prefix) { _uidSeq += 1; return prefix + "-" + _uidSeq; }

  /* Watch BOTH motion switches (system query + [data-motion] attribute).
     Callback fires with the new muted state whenever it flips, so a
     mid-flight animation can cancel and settle the moment motion is
     muted. Returns an unsubscribe function for destroy(). */
  function watchMotionChange(onChange) {
    var last = isMotionMuted();
    function check() {
      var now = isMotionMuted();
      if (now !== last) { last = now; onChange(now); }
    }
    var mq = null;
    try {
      if (typeof window !== "undefined" && window.matchMedia) {
        mq = window.matchMedia("(prefers-reduced-motion: reduce)");
        if (mq.addEventListener) mq.addEventListener("change", check);
        else if (mq.addListener) mq.addListener(check);
      }
    } catch (_) { mq = null; }
    var obs = null;
    try {
      if (typeof MutationObserver !== "undefined" && document.documentElement) {
        obs = new MutationObserver(check);
        obs.observe(document.documentElement,
          { attributes: true, attributeFilter: ["data-motion"] });
      }
    } catch (_) { obs = null; }
    return function unwatch() {
      try {
        if (mq && mq.removeEventListener) mq.removeEventListener("change", check);
        else if (mq && mq.removeListener) mq.removeListener(check);
      } catch (_) {}
      if (obs) obs.disconnect();
    };
  }

  /* Global physics feel multiplier: crisp | bouncy | heavy */
  var FEEL_PROFILES = {
    crisp:  { kMul: 1.32, cMul: 1.24 },
    bouncy: { kMul: 1.00, cMul: 0.84 },
    heavy:  { kMul: 0.72, cMul: 0.96 }
  };

  function getFeelProfile() {
    var key = document.documentElement.dataset.feel || "bouncy";
    return FEEL_PROFILES[key] || FEEL_PROFILES.bouncy;
  }

  function setFeel(feelKey) {
    if (!FEEL_PROFILES[feelKey]) return;
    document.documentElement.dataset.feel = feelKey;
  }

  /* --------------------------------------------------------------------------
     Core: Multi-channel Semi-Implicit Euler Spring (auto-sleep, dt-clamped)
     Supports per-channel stiffness/damping & mid-flight velocity impulses.
     -------------------------------------------------------------------------- */
  function createSpring(initial, render, opts) {
    var n = initial.length;
    var v = initial.slice();
    var t = initial.slice();
    var u = new Array(n).fill(0);
    var kArr = new Array(n).fill((opts && opts.k) || 320);
    var cArr = new Array(n).fill((opts && opts.c) || 26);
    var epsV = (opts && opts.epsV) || 0.004;
    var epsU = (opts && opts.epsU) || 0.02;
    var raf = 0;
    var last = 0;
    var live = false;

    function stop() {
      if (raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      live = false;
    }

    function step(now) {
      raf = 0;
      var dt = Math.min((now - last) / 1000 || 1 / 60, 1 / 30);
      last = now;
      var rest = true;

      var feel = getFeelProfile();
      for (var i = 0; i < n; i++) {
        var a = (t[i] - v[i]) * (kArr[i] * feel.kMul) - u[i] * (cArr[i] * feel.cMul);
        u[i] += a * dt;
        v[i] += u[i] * dt;
        if (Math.abs(t[i] - v[i]) > epsV || Math.abs(u[i]) > epsU) {
          rest = false;
        }
      }

      if (rest) {
        for (var j = 0; j < n; j++) {
          v[j] = t[j];
          u[j] = 0;
        }
        live = false;
      }

      render(v, u);
      if (live) {
        raf = requestAnimationFrame(step);
      }
    }

    function wake() {
      if (!live) {
        live = true;
        last = performance.now();
        raf = requestAnimationFrame(step);
      }
    }

    return {
      v: v,
      u: u,
      t: t,
      setConfig: function (k, c) {
        for (var i = 0; i < n; i++) {
          if (k !== undefined) kArr[i] = Array.isArray(k) ? k[i] : k;
          if (c !== undefined) cArr[i] = Array.isArray(c) ? c[i] : c;
        }
      },
      set: function (vals, instant) {
        for (var i = 0; i < n; i++) t[i] = vals[i];
        if (instant || isMotionMuted()) {
          stop();
          for (var j = 0; j < n; j++) {
            v[j] = t[j];
            u[j] = 0;
          }
          render(v, u);
          return;
        }
        wake();
      },
      snap: function (vals) {
        stop();
        for (var j = 0; j < n; j++) {
          t[j] = vals[j];
          v[j] = vals[j];
          u[j] = 0;
        }
        render(v, u);
      },
      impulse: function (dv) {
        if (isMotionMuted()) return;
        for (var i = 0; i < n; i++) {
          if (dv[i]) u[i] += dv[i];
        }
        wake();
      },
      stop: stop
    };
  }

  /* --------------------------------------------------------------------------
     0. Shared 5-Stage Choreography Primitives (yu1dot Feel Kernel)
     1) spawnBloomHalo / attachPressBloom — squash -> underdamped bloom + halo
     2) nudgeNeighbors / nudgeDomSibling  — distance-decayed shockwave yielding
     3) attachLagShadow                   — soft k=130 trailing shadow layer
     4) rollTextSlot                      — dual-node spring text roll + width
     -------------------------------------------------------------------------- */
  var haloPool = [];
  var haloCursor = 0;

  function spawnBloomHalo(targetEl, scaleMax) {
    if (!targetEl || isMotionMuted() || typeof document === "undefined" || !document.body) return;
    var rect = targetEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    var poolSize = 4;
    if (haloPool.length < poolSize) {
      var h = document.createElement("span");
      h.className = "dv-global-halo";
      h.setAttribute("aria-hidden", "true");
      document.body.appendChild(h);
      haloPool.push(h);
    }
    var node = haloPool[haloCursor % poolSize];
    haloCursor += 1;

    var cs = window.getComputedStyle(targetEl);
    node.classList.remove("is-active");
    node.style.width = rect.width.toFixed(1) + "px";
    node.style.height = rect.height.toFixed(1) + "px";
    node.style.borderRadius = cs.borderRadius || "999px";
    node.style.setProperty("--gh-x", rect.left.toFixed(1) + "px");
    node.style.setProperty("--gh-y", rect.top.toFixed(1) + "px");

    /* Small circular orbs expand wider (1.72x); wide pill buttons expand tighter in X (1.18x) */
    var aspect = rect.width / Math.max(1, rect.height);
    var baseAdd = (scaleMax || 0.56);
    var sx = 1 + baseAdd / Math.max(1, Math.pow(aspect, 0.55));
    var sy = 1 + baseAdd * 0.92;
    node.style.setProperty("--gh-sx", sx.toFixed(3));
    node.style.setProperty("--gh-sy", sy.toFixed(3));
    void node.offsetWidth;
    node.classList.add("is-active");
  }

  var neighborSpringMap = new WeakMap();

  function getNeighborSpring(el) {
    var sp = neighborSpringMap.get(el);
    if (sp) return sp;
    sp = createSpring(
      [0, 0, 1],
      function (v) {
        var tx = v[0];
        var ty = v[1];
        var sc = v[2];
        if (Math.abs(tx) < 0.04 && Math.abs(ty) < 0.04 && Math.abs(sc - 1) < 0.001) {
          el.style.transform = "";
        } else {
          el.style.transform =
            "translate3d(" + tx.toFixed(2) + "px," + ty.toFixed(2) + "px,0) scale(" + sc.toFixed(4) + ")";
        }
      },
      { k: 255, c: 18, epsV: 0.002, epsU: 0.02 }
    );
    sp.setConfig([250, 250, 340], [18, 18, 19]);
    neighborSpringMap.set(el, sp);
    return sp;
  }

  function nudgeNeighbors(activeEl, siblings, opts) {
    if (!activeEl || !siblings || !siblings.length || isMotionMuted()) return;
    var list = Array.prototype.slice.call(siblings);
    var idx = list.indexOf(activeEl);
    if (idx < 0) return;
    var axis = (opts && opts.axis) || "x";
    var power = (opts && opts.power) || 88;
    var activePop = (opts && opts.activePop) !== undefined ? opts.activePop : 1.55;

    /* Active item itself gets a subtle proud bloom */
    var actSp = getNeighborSpring(activeEl);
    actSp.set([0, 0, 1]);
    if (activePop) {
      actSp.impulse([0, axis === "x" ? -12 : 0, activePop]);
    }

    for (var i = 0; i < list.length; i++) {
      if (i === idx) continue;
      var dist = Math.abs(i - idx);
      if (dist > 3) continue;
      var sign = i < idx ? -1 : 1;
      var decay = Math.pow(0.56, dist - 1);
      var sp = getNeighborSpring(list[i]);
      sp.set([0, 0, 1]);
      if (axis === "y") {
        sp.impulse([0, sign * power * decay, -0.75 * decay]);
      } else {
        sp.impulse([sign * power * decay, 9 * decay, -0.75 * decay]);
      }
    }
  }

  function attachLagShadow(hostEl, opts) {
    if (!hostEl) return null;
    var options = opts || {};
    var sh = document.createElement("span");
    sh.className = "dv-lag-shadow";
    sh.setAttribute("aria-hidden", "true");
    if (options.borderRadius) sh.style.borderRadius = options.borderRadius;
    hostEl.insertBefore(sh, hostEl.firstChild);

    var baseOp = options.opacity !== undefined ? options.opacity : 0.12;
    var offsetY = options.offsetY !== undefined ? options.offsetY : 3;
    var sp = createSpring(
      [0, 0, 0, 0, 1],
      function (v) {
        var x = v[0];
        var y = v[1] + offsetY + clamp((v[4] - 1) * 10, -1, 3.5);
        var w = Math.max(0, v[2]);
        var h = Math.max(0, v[3]);
        var sc = v[4];
        sh.style.width = w.toFixed(2) + "px";
        sh.style.height = h.toFixed(2) + "px";
        sh.style.opacity = w > 1 ? clamp(baseOp + (sc - 1) * 0.14, 0, 0.24).toFixed(3) : "0";
        sh.style.transform =
          "translate3d(" + x.toFixed(2) + "px," + y.toFixed(2) + "px,0) scale(" + sc.toFixed(3) + ")";
      },
      { k: 135, c: 15.5, epsV: 0.04, epsU: 0.12 }
    );
    sp.setConfig([135, 135, 145, 145, 170], [15.5, 15.5, 16, 16, 16]);

    return {
      el: sh,
      follow: function (x, y, w, h, scale, instant) {
        sp.set([x, y, w, h, scale === undefined ? 1 : scale], !!instant);
      },
      impulse: function (dx, ds) {
        sp.impulse([dx || 0, 0, 0, 0, ds || 0]);
      }
    };
  }

  var slotRollerMap = new WeakMap();

  function rollTextSlot(labelEl, nextText, dir) {
    if (!labelEl) return;
    var st = slotRollerMap.get(labelEl);
    if (!st) {
      var initial = labelEl.textContent;
      labelEl.textContent = "";
      var wrap = document.createElement("span");
      wrap.className = "dv-slot-roller";
      var curr = document.createElement("span");
      curr.className = "dv-slot-roller-item";
      curr.textContent = initial;
      wrap.appendChild(curr);
      labelEl.appendChild(wrap);

      st = {
        wrap: wrap,
        curr: curr,
        prev: null,
        text: initial,
        dir: 1,
        sp: null,
        wSp: null
      };

      st.wSp = createSpring(
        [0],
        function (v) {
          if (v[0] > 1) st.wrap.style.width = v[0].toFixed(2) + "px";
        },
        { k: 290, c: 21, epsV: 0.08, epsU: 0.3 }
      );

      st.sp = createSpring(
        [1],
        function (v) {
          var p = v[0];
          var d = st.dir;
          if (st.prev) {
            var outY = (d > 0 ? -1 : 1) * p * 105;
            st.prev.style.opacity = clamp(1 - p * 1.2, 0, 1).toFixed(3);
            st.prev.style.transform =
              "translate3d(0," + outY.toFixed(2) + "%,0) scale(" + clamp(1 - p * 0.12, 0.82, 1).toFixed(3) + ")";
          }
          var rem = 1 - p;
          var inY = (d > 0 ? 1 : -1) * rem * 105;
          st.curr.style.opacity = clamp(0.15 + p * 1.05, 0, 1).toFixed(3);
          st.curr.style.transform =
            Math.abs(rem) < 0.002 && !st.prev
              ? ""
              : "translate3d(0," + inY.toFixed(2) + "%,0) scale(" + (0.88 + 0.12 * clamp(p, 0, 1.14)).toFixed(3) + ")";

          if (st.prev && Math.abs(1 - p) < 0.003 && Math.abs(st.sp.u[0]) < 0.02) {
            if (st.prev.parentNode === st.wrap) st.wrap.removeChild(st.prev);
            st.prev = null;
            st.curr.style.transform = "";
            st.curr.style.opacity = "1";
            st.wrap.style.width = "";
          }
        },
        { k: 275, c: 17.5, epsV: 0.002, epsU: 0.015 }
      );

      slotRollerMap.set(labelEl, st);
    }

    if (st.text === nextText) return;
    st.text = nextText;

    if (isMotionMuted() || dir === 0) {
      if (st.prev && st.prev.parentNode === st.wrap) st.wrap.removeChild(st.prev);
      st.prev = null;
      st.curr.textContent = nextText;
      st.curr.style.transform = "";
      st.curr.style.opacity = "1";
      st.wrap.style.width = "";
      st.sp.snap([1]);
      return;
    }

    var oldW = st.wrap.getBoundingClientRect().width;
    if (st.prev && st.prev.parentNode === st.wrap) st.wrap.removeChild(st.prev);
    st.prev = st.curr;
    st.prev.classList.add("is-prev");

    var nextNode = document.createElement("span");
    nextNode.className = "dv-slot-roller-item";
    nextNode.textContent = nextText;
    st.wrap.appendChild(nextNode);
    st.curr = nextNode;
    st.dir = dir || 1;

    st.wrap.style.width = "";
    var newW = nextNode.getBoundingClientRect().width;
    if (oldW > 1 && newW > 1 && Math.abs(newW - oldW) > 0.5) {
      st.wrap.style.width = oldW.toFixed(2) + "px";
      st.wSp.snap([oldW]);
      st.wSp.set([newW]);
    }

    st.sp.snap([0]);
    st.sp.set([1]);
  }

  function attachPressBloom(el, opts) {
    if (!el || el._dvBloomWired) return null;
    el._dvBloomWired = true;
    var options = opts || {};
    var squash = options.squashScale || 0.88;
    var bloomKick = options.bloomImpulse || 3.1;
    var hopKick = options.hopImpulse !== undefined ? options.hopImpulse : -16;
    var sp = createSpring(
      [1, 0],
      function (v, u) {
        var s = v[0];
        var ty = v[1];
        if (Math.abs(s - 1) < 0.0008 && Math.abs(ty) < 0.02 && Math.abs(u[0]) < 0.015) {
          el.style.transform = "";
          return;
        }
        var stretch = clamp(u[0] * 0.015, -0.03, 0.048);
        var sx = s + stretch;
        var sy = s - stretch * 0.65;
        el.style.transform =
          "translate3d(0," + ty.toFixed(2) + "px,0) scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
      },
      { k: 340, c: 17, epsV: 0.0008, epsU: 0.01 }
    );

    var pressing = false;
    el.addEventListener("pointerdown", function (ev) {
      if (ev.button !== 0 || el.disabled) return;
      pressing = true;
      if (isMotionMuted()) return;
      sp.setConfig(540, 31);
      sp.set([squash, 1.4]);
    });

    el.addEventListener("pointerup", function (ev) {
      if (ev.button !== 0 || !pressing) return;
      pressing = false;
      if (isMotionMuted()) {
        el.style.transform = "";
        return;
      }
      sp.setConfig(335, 16.5);
      sp.set([1, 0]);
      sp.impulse([bloomKick, hopKick]);
      if (options.halo !== false) spawnBloomHalo(el, options.haloScale);
    });

    function cancel() {
      if (!pressing) return;
      pressing = false;
      sp.setConfig(380, 23);
      sp.set([1, 0]);
    }
    el.addEventListener("pointerleave", cancel);
    el.addEventListener("pointercancel", cancel);
    return sp;
  }


  /* ==========================================================================
     26. DVSoundFoley — 40-Line Zero-Dependency Web Audio Procedural Foley
     ========================================================================== */
  var foley = (function () {
    var ctx = null;
    /* Sound is opt-in: silent by default on every page; only an explicit
       earlier enable (stored "0" via the controls-page toggle) unmutes. */
    var muted = true;
    try {
      muted = localStorage.getItem("dv-foley-muted") !== "0";
    } catch (_) {}

    function ensureCtx() {
      if (muted || isMotionMuted()) return null;
      if (typeof window === "undefined") return null;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) ctx = new AC();
      if (ctx.state === "suspended") ctx.resume().catch(function () {});
      return ctx;
    }

    function tone(f0, f1, dur, vol, type) {
      var c = ensureCtx();
      if (!c) return;
      var now = c.currentTime;
      var osc = c.createOscillator();
      var gain = c.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(f0, now);
      if (f1 && f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), now + dur);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    }

    function noise(dur, freq, q, vol) {
      var c = ensureCtx();
      if (!c) return;
      var len = Math.max(1, Math.floor(c.sampleRate * dur));
      var buf = c.createBuffer(1, len, c.sampleRate);
      var data = buf.getChannelData(0);
      for (var i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      var src = c.createBufferSource();
      src.buffer = buf;
      var flt = c.createBiquadFilter();
      flt.type = "bandpass";
      flt.frequency.value = freq;
      flt.Q.value = q;
      var gain = c.createGain();
      gain.gain.value = vol;
      src.connect(flt);
      flt.connect(gain);
      gain.connect(c.destination);
      src.start();
    }

    return {
      isMuted: function () { return muted; },
      setMuted: function (v) {
        muted = !!v;
        try { localStorage.setItem("dv-foley-muted", muted ? "1" : "0"); } catch (_) {}
      },
      tap: function () { tone(520, 240, 0.045, 0.05, "triangle"); },
      detent: function () { tone(960, 420, 0.028, 0.04, "sine"); },
      droplet: function () { tone(310, 740, 0.11, 0.055, "sine"); },
      stamp: function () { tone(165, 58, 0.14, 0.09, "triangle"); noise(0.05, 900, 1.4, 0.03); },
      paper: function () { noise(0.085, 2200, 1.1, 0.045); }
    };
  })();


  var autoWireHooks = [];
  var exportsObj = {
    isMotionMuted: isMotionMuted,
    setFeel: setFeel,
    createSpring: createSpring,
    spawnBloomHalo: spawnBloomHalo,
    attachPressBloom: attachPressBloom,
    nudgeNeighbors: nudgeNeighbors,
    attachLagShadow: attachLagShadow,
    rollTextSlot: rollTextSlot,
    foley: foley
  };
