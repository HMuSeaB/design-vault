/* ==========================================================================
   Design Vault - Production UI Micro-Controls Runtime (v2 · Core 01-21 Edition)
   GENERATED FILE — DO NOT EDIT DIRECTLY.
   Lightweight production bundle (5-stage feel kernel + controls 01-21).
   Edit layered sources in `skills/design-vault/src/` and run:
     python scripts/build_controls.py
   ========================================================================== */

(function (global) {
  "use strict";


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

  /* --------------------------------------------------------------------------
     1. Spring Press & Elastic Release Button (interruptible continuous physics)
     -------------------------------------------------------------------------- */
  var btnSprings = new WeakMap();

  function getBtnSpring(btn) {
    var sp = btnSprings.get(btn);
    if (sp) return sp;
    btn.setAttribute("data-dv-spring", "1");
    sp = createSpring(
      [1, 0],
      function (v, u) {
        var s = v[0];
        var ty = v[1];
        if (Math.abs(s - 1) < 0.0005 && Math.abs(ty) < 0.01 && Math.abs(u[0]) < 0.01) {
          btn.style.transform = "";
          return;
        }
        /* Volume-conserving lateral bloom on fast upward rebound */
        var stretch = clamp(u[0] * 0.016, -0.03, 0.05);
        var sx = s + stretch;
        var sy = s - stretch * 0.65;
        btn.style.transform =
          "translate3d(0," + ty.toFixed(2) + "px,0) scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
      },
      { k: 340, c: 16.5, epsV: 0.0008, epsU: 0.008 }
    );
    btnSprings.set(btn, sp);
    return sp;
  }

  function bindElasticButtons(root) {
    var scope = root || document;
    if (scope._dvElasticBound) return;
    scope._dvElasticBound = true;

    var activeBtn = null;
    var activeIsIcon = false;

    scope.addEventListener("pointerdown", function (ev) {
      if (ev.button !== 0) return;
      var btn = ev.target && ev.target.closest ? ev.target.closest(".dv-btn, .dv-copy-btn") : null;
      if (!btn || btn.disabled || btn.classList.contains("is-refreshing")) return;
      activeBtn = btn;
      if (isMotionMuted()) return;
      var rect = btn.getBoundingClientRect();
      activeIsIcon = rect.width > 0 && rect.width <= rect.height * 1.3;
      var sp = getBtnSpring(btn);
      sp.setConfig(550, 31);
      sp.set([activeIsIcon ? 0.865 : 0.905, 1.4]);
    });

    function releaseBtn(ev) {
      var btn = activeBtn;
      var wasIcon = activeIsIcon;
      activeBtn = null;
      if (!btn || !btn.isConnected) return;
      if (isMotionMuted()) {
        btn.style.transform = "";
        return;
      }
      var sp = getBtnSpring(btn);
      var hitInside =
        ev &&
        ev.type === "pointerup" &&
        ev.target &&
        (ev.target === btn || (btn.contains && btn.contains(ev.target)));
      if (hitInside) {
        sp.setConfig(335, 16.5);
        sp.set([1, 0]);
        sp.impulse([wasIcon ? 3.25 : 2.05, -16]);
        spawnBloomHalo(btn, wasIcon ? 0.68 : 0.42);
      } else {
        sp.setConfig(380, 24);
        sp.set([1, 0]);
      }
    }

    global.addEventListener("pointerup", releaseBtn);
    global.addEventListener("pointercancel", releaseBtn);
    global.addEventListener("blur", releaseBtn);

    /* Wire continuous hover prime for any refresh buttons inside scope */
    if (scope.querySelectorAll) {
      var refreshIcons = scope.querySelectorAll(".dv-btn .dv-refresh-icon");
      for (var i = 0; i < refreshIcons.length; i++) {
        var b = refreshIcons[i].closest(".dv-btn");
        if (b) ensureFlywheelState(b);
      }
    }
  }

  /* --------------------------------------------------------------------------
     2. Continuous Angular-Velocity Flywheel Refresh Button
     Hover smoothly primes +36deg; click accelerates seamlessly from current
     angle without jumping back to 0deg; settles to exact 360deg with spring.
     -------------------------------------------------------------------------- */
  var flywheelMap = new WeakMap();

  function ensureFlywheelState(btn) {
    var st = flywheelMap.get(btn);
    if (st) return st;
    var svg = btn.querySelector(".dv-refresh-icon");
    if (!svg) return null;

    btn.setAttribute("data-dv-flywheel", "1");
    st = {
      svg: svg,
      angle: 0,
      omega: 0,
      mode: "idle", // idle | cruise | settle
      hover: false,
      target: 0,
      raf: 0,
      last: 0,
      onDone: null
    };

    function paint() {
      if (Math.abs(st.angle) < 0.02 && st.mode === "idle" && !st.hover) {
        st.svg.style.transform = "";
      } else {
        st.svg.style.transform = "rotate(" + st.angle.toFixed(2) + "deg)";
      }
    }

    function tick(now) {
      st.raf = 0;
      var dt = Math.min((now - st.last) / 1000 || 1 / 60, 1 / 30);
      st.last = now;

      if (isMotionMuted()) {
        st.angle = 0;
        st.omega = 0;
        st.mode = "idle";
        st.svg.style.transform = "";
        if (st.onDone) {
          var cbMute = st.onDone;
          st.onDone = null;
          cbMute();
        }
        return;
      }

      if (st.mode === "idle") {
        var goal = st.hover ? 36 : 0;
        var aIdle = (goal - st.angle) * 260 - st.omega * 22;
        st.omega += aIdle * dt;
        st.angle += st.omega * dt;
        if (Math.abs(goal - st.angle) < 0.08 && Math.abs(st.omega) < 0.4) {
          st.angle = goal;
          st.omega = 0;
          paint();
          return;
        }
        paint();
        st.raf = requestAnimationFrame(tick);
      } else if (st.mode === "cruise") {
        /* Smooth ramp-up to high-speed flywheel cruise (780 deg/s) */
        var targetOmega = 780;
        st.omega += (targetOmega - st.omega) * Math.min(1, dt * 11);
        st.angle += st.omega * dt;
        paint();
        st.raf = requestAnimationFrame(tick);
      } else if (st.mode === "settle") {
        /* Critically-tuned slight-overshoot spring landing right on 360*k */
        var aSettle = (st.target - st.angle) * 110 - st.omega * 18.5;
        st.omega += aSettle * dt;
        st.angle += st.omega * dt;
        if (Math.abs(st.target - st.angle) < 0.18 && Math.abs(st.omega) < 1.2) {
          st.angle = 0;
          st.omega = 0;
          st.mode = "idle";
          paint();
          if (st.onDone) {
            var cb = st.onDone;
            st.onDone = null;
            cb();
          }
          return;
        }
        paint();
        st.raf = requestAnimationFrame(tick);
      }
    }

    st.wake = function () {
      if (!st.raf) {
        st.last = performance.now();
        st.raf = requestAnimationFrame(tick);
      }
    };

    btn.addEventListener("pointerenter", function (ev) {
      if (ev.pointerType !== "mouse") return;
      st.hover = true;
      if (st.mode === "idle" && !isMotionMuted()) st.wake();
    });
    btn.addEventListener("pointerleave", function () {
      st.hover = false;
      if (st.mode === "idle" && !isMotionMuted()) st.wake();
    });

    flywheelMap.set(btn, st);
    return st;
  }

  function runRefreshFlywheel(btn, asyncTaskFn) {
    if (!btn || btn.classList.contains("is-refreshing")) return Promise.resolve();
    var st = ensureFlywheelState(btn);

    if (!st || isMotionMuted()) {
      btn.classList.add("is-refreshing");
      return Promise.resolve()
        .then(function () {
          return typeof asyncTaskFn === "function" ? asyncTaskFn() : null;
        })
        .finally(function () {
          btn.classList.remove("is-refreshing");
        });
    }

    btn.classList.add("is-refreshing");
    var startAngle = st.angle;
    var startTime = performance.now();
    st.mode = "cruise";
    /* Kick initial angular velocity seamlessly from current hover angle */
    st.omega = Math.max(st.omega, 340);
    st.wake();

    return Promise.resolve()
      .then(function () {
        return typeof asyncTaskFn === "function" ? asyncTaskFn() : null;
      })
      .finally(function () {
        /* Guarantee at least 180ms of visible momentum even on instant 40ms responses */
        var elapsed = performance.now() - startTime;
        var delay = Math.max(0, 170 - elapsed);

        var beginSettle = function () {
          var minAngle = Math.max(startAngle + 360, st.angle + 190);
          st.target = Math.ceil(minAngle / 360) * 360;
          st.mode = "settle";
          st.onDone = function () {
            btn.classList.remove("is-refreshing");
            if (st.hover) st.wake();
          };
          st.wake();
        };

        if (delay > 0) setTimeout(beginSettle, delay);
        else beginSettle();
      });
  }

  /* --------------------------------------------------------------------------
     3. Copy -> Check Confirm Button (SVG spring pop + dual-slot roll + width)
     -------------------------------------------------------------------------- */
  var copyGlyphSprings = new WeakMap();

  function pulseCopyGlyph(btn) {
    var glyphs = btn.querySelector(".dv-copy-glyphs");
    if (!glyphs || isMotionMuted()) return;
    var sp = copyGlyphSprings.get(glyphs);
    if (!sp) {
      sp = createSpring(
        [1, 0],
        function (v) {
          if (Math.abs(v[0] - 1) < 0.002 && Math.abs(v[1]) < 0.08) {
            glyphs.style.transform = "";
          } else {
            glyphs.style.transform =
              "scale(" + v[0].toFixed(4) + ") rotate(" + v[1].toFixed(2) + "deg)";
          }
        },
        { k: 330, c: 15.5, epsV: 0.001, epsU: 0.02 }
      );
      copyGlyphSprings.set(glyphs, sp);
    }
    sp.set([1, 0]);
    sp.impulse([3.4, -140]);
  }

  function swapCopyLabel(labelEl, nextText, dir) {
    if (!labelEl) return;
    rollTextSlot(labelEl, nextText, dir === undefined ? 1 : dir);
  }

  function triggerCopyConfirm(btn, textToCopy, options) {
    if (!btn) return Promise.resolve(false);
    var holdMs = (options && options.holdMs) || 1500;
    var labelEl = btn.querySelector("[data-copy-label]");
    var defaultLabel = labelEl ? (btn.dataset.defaultLabel || labelEl.textContent) : "";
    var copiedLabel = (options && options.copiedLabel) || btn.dataset.copiedLabel || "已复制";
    if (labelEl && !btn.dataset.defaultLabel) {
      btn.dataset.defaultLabel = defaultLabel;
    }

    var writePromise =
      textToCopy !== undefined &&
      textToCopy !== null &&
      navigator.clipboard &&
      navigator.clipboard.writeText
        ? navigator.clipboard.writeText(String(textToCopy)).then(
            function () { return true; },
            function () { return false; }
          )
        : Promise.resolve(true);

    return writePromise.then(function (ok) {
      btn.dataset.copied = "true";
      swapCopyLabel(labelEl, copiedLabel, 1);
      pulseCopyGlyph(btn);
      if (btn._dvCopyTimer) clearTimeout(btn._dvCopyTimer);
      btn._dvCopyTimer = setTimeout(function () {
        btn.dataset.copied = "false";
        swapCopyLabel(labelEl, btn.dataset.defaultLabel || defaultLabel, -1);
        btn._dvCopyTimer = 0;
      }, holdMs);
      return ok;
    });
  }

  /* --------------------------------------------------------------------------
     4. Dual-Layer Spring Jelly Segmented Control (5-Stage Upgrade)
     Underdamped glider overshoot + lagging shadow + distance-decayed neighbor
     yielding + pointerdown anticipation on tab pills.
     -------------------------------------------------------------------------- */
  function initSegmented(container) {
    if (!container) return null;
    var buttons = Array.prototype.slice.call(container.querySelectorAll(".dv-seg-btn"));
    if (!buttons.length) return null;

    var lagShadow = attachLagShadow(container, { opacity: 0.11, offsetY: 2.5 });

    var glider = container.querySelector(".dv-seg-glider");
    var body = glider ? glider.querySelector(".dv-seg-glider-body") : null;
    if (!glider) {
      glider = document.createElement("span");
      glider.className = "dv-seg-glider";
      glider.setAttribute("aria-hidden", "true");
      body = document.createElement("span");
      body.className = "dv-seg-glider-body";
      glider.appendChild(body);
      container.insertBefore(glider, lagShadow ? lagShadow.el.nextSibling : container.firstChild);
    }

    var spring = createSpring(
      [0, 0, 1],
      function (v, u) {
        var x = v[0];
        var w = Math.max(0, v[1]);
        var bloom = v[2];
        glider.style.transform = "translate3d(" + x.toFixed(2) + "px, 0, 0)";
        glider.style.width = w.toFixed(2) + "px";
        if (body) {
          var speed = Math.abs(u[0]);
          if (speed < 1.2 && Math.abs(bloom - 1) < 0.002) {
            body.style.transform = "";
          } else {
            var stretchX = (1 + clamp(speed * 0.00028, 0, 0.25)) * bloom;
            var stretchY = (1 / Math.sqrt(1 + clamp(speed * 0.00028, 0, 0.25))) * (1 + (bloom - 1) * 0.7);
            body.style.transform =
              "scale(" + stretchX.toFixed(4) + "," + stretchY.toFixed(4) + ")";
          }
        }
      },
      { k: 280, c: 19, epsV: 0.04, epsU: 0.25 }
    );
    spring.setConfig([280, 285, 350], [19, 20, 17]);

    var initialized = false;

    var positionTo = function (activeBtn, animate) {
      if (!activeBtn) return;
      var cRect = container.getBoundingClientRect();
      var bRect = activeBtn.getBoundingClientRect();
      if (!cRect.width || !bRect.width) return;
      var x = bRect.left - cRect.left - container.clientLeft;
      var w = bRect.width;
      var h = bRect.height;
      glider.style.opacity = "1";
      var snap = !animate || !initialized;
      spring.set([x, w, 1], snap);
      if (!snap) {
        spring.impulse([0, 0, 0.95]);
      }
      if (lagShadow) {
        lagShadow.follow(x, 3, w, h, 1, snap);
        if (!snap) lagShadow.impulse(0, 0.8);
      }
      initialized = true;
    };

    var initial =
      container.querySelector('.dv-seg-btn[aria-selected="true"], .dv-seg-btn.is-active') ||
      buttons[0];
    positionTo(initial, false);

    buttons.forEach(function (btn) {
      btn.setAttribute("data-dv-seg-wired", "1");

      btn.addEventListener("pointerdown", function (ev) {
        if (ev.button !== 0 || isMotionMuted()) return;
        var sp = getNeighborSpring(btn);
        sp.set([0, 0.8, 0.915]);
      });

      function relaxPress() {
        var sp = neighborSpringMap.get(btn);
        if (sp) sp.set([0, 0, 1]);
      }
      btn.addEventListener("pointerleave", relaxPress);
      btn.addEventListener("pointercancel", relaxPress);

      btn.addEventListener("click", function () {
        var wasSelected =
          btn.getAttribute("aria-selected") === "true" || btn.classList.contains("is-active");
        buttons.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        positionTo(btn, !wasSelected);
        nudgeNeighbors(btn, buttons, { axis: "x", power: 82, activePop: 1.45 });
        if (!wasSelected) spawnBloomHalo(btn, 0.34);
        container.dispatchEvent(
          new CustomEvent("dv:change", {
            bubbles: true,
            detail: { value: btn.dataset.value || btn.textContent.trim(), button: btn }
          })
        );
      });
    });

    if (typeof ResizeObserver === "function") {
      var ro = new ResizeObserver(function () {
        var cur = container.querySelector('.dv-seg-btn[aria-selected="true"], .dv-seg-btn.is-active');
        if (cur) positionTo(cur, false);
      });
      ro.observe(container);
    }

    return {
      refresh: function () {
        var cur = container.querySelector('.dv-seg-btn[aria-selected="true"], .dv-seg-btn.is-active');
        positionTo(cur, false);
      }
    };
  }

  /* --------------------------------------------------------------------------
     5. Sun / Moon Continuous Spring Morph Toggle (5-Stage Upgrade)
     -------------------------------------------------------------------------- */
  var toggleSprings = new WeakMap();

  function ensureToggleSpring(btn) {
    var st = toggleSprings.get(btn);
    if (st) return st;

    var thumb = btn.querySelector(".dv-theme-thumb");
    var inner = btn.querySelector(".dv-theme-thumb-inner");
    var sunCore = btn.querySelector(".dv-sun-core");
    var sunRays = btn.querySelector(".dv-sun-rays");
    var moon = btn.querySelector(".dv-moon-crescent");
    var initP = btn.getAttribute("aria-checked") === "true" ? 1 : 0;
    var lagShadow = attachLagShadow(btn, { borderRadius: "999px", opacity: 0.14, offsetY: 2.5 });

    btn.setAttribute("data-dv-toggle-spring", "1");

    var sp = createSpring(
      [initP, 1],
      function (v, u) {
        var p = v[0];
        var scKnob = v[1];
        var pc = clamp(p, 0, 1);
        var vel = Math.abs(u[0]);

        if (thumb) {
          thumb.style.transform = "translate3d(" + (p * 24).toFixed(2) + "px, 0, 0)";
        }
        if (inner) {
          if (vel < 0.04 && Math.abs(scKnob - 1) < 0.002) {
            inner.style.transform = "";
          } else {
            var stretch = 1 + clamp(vel * 0.048, 0, 0.30);
            var sx = stretch * scKnob;
            var sy = (1 / Math.sqrt(stretch)) * scKnob;
            inner.style.transform = "scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
          }
        }
        if (sunCore) {
          var sc = Math.max(0.01, 1 - pc * 0.72);
          sunCore.style.opacity = String(clamp(1 - pc * 1.45, 0, 1).toFixed(3));
          sunCore.style.transform = "scale(" + sc.toFixed(3) + ")";
        }
        if (sunRays) {
          var sr = Math.max(0.01, 1 - pc * 0.8);
          sunRays.style.opacity = String(clamp(1 - pc * 1.6, 0, 1).toFixed(3));
          sunRays.style.transform =
            "scale(" + sr.toFixed(3) + ") rotate(" + (pc * 65).toFixed(2) + "deg)";
        }
        if (moon) {
          var mp = clamp((pc - 0.15) / 0.85, 0, 1);
          var ms = 0.35 + mp * 0.65;
          var mr = (1 - mp) * -58;
          moon.style.opacity = String(mp.toFixed(3));
          moon.style.transform =
            "scale(" + ms.toFixed(3) + ") rotate(" + mr.toFixed(2) + "deg)";
        }
      },
      { k: 260, c: 16.5, epsV: 0.001, epsU: 0.008 }
    );
    sp.setConfig([260, 350], [16.5, 17]);
    sp.set([initP, 1], true);
    if (lagShadow) lagShadow.follow(3 + initP * 24, 3, 20, 20, 1, true);

    var pressing = false;
    btn.addEventListener("pointerdown", function (ev) {
      if (ev.button !== 0 || btn.disabled) return;
      pressing = true;
      if (isMotionMuted()) return;
      var cur = btn.getAttribute("aria-checked") === "true" ? 1 : 0;
      var leanP = cur === 0 ? 0.11 : 0.89;
      sp.setConfig([420, 520], [26, 30]);
      sp.set([leanP, 0.86]);
      if (lagShadow) lagShadow.follow(3 + leanP * 24, 3, 20, 20, 0.88, false);
    });

    function cancelPress() {
      if (!pressing) return;
      pressing = false;
      var cur = btn.getAttribute("aria-checked") === "true" ? 1 : 0;
      sp.setConfig([260, 350], [16.5, 17]);
      sp.set([cur, 1]);
      if (lagShadow) lagShadow.follow(3 + cur * 24, 3, 20, 20, 1, false);
    }
    btn.addEventListener("pointerleave", cancelPress);
    btn.addEventListener("pointercancel", cancelPress);

    st = {
      sp: sp,
      inner: inner || thumb || btn,
      lagShadow: lagShadow,
      clearPress: function () { pressing = false; }
    };
    toggleSprings.set(btn, st);
    return st;
  }

  function syncThemeToggle(btn, isDark, instant) {
    if (!btn) return;
    btn.setAttribute("aria-checked", isDark ? "true" : "false");
    var st = ensureToggleSpring(btn);
    st.clearPress();
    var targetP = isDark ? 1 : 0;
    st.sp.setConfig([260, 350], [16.5, 17]);
    st.sp.set([targetP, 1], !!instant);
    if (!instant && !isMotionMuted()) {
      st.sp.impulse([0, 2.75]);
    }
    if (st.lagShadow) {
      st.lagShadow.follow(3 + targetP * 24, 3, 20, 20, 1, !!instant);
      if (!instant) st.lagShadow.impulse(0, 1.2);
    }
  }

  function bindThemeToggle(btn, onToggle) {
    if (!btn) return;
    var st = ensureToggleSpring(btn);
    btn.addEventListener("click", function () {
      var nextDark = btn.getAttribute("aria-checked") !== "true";
      syncThemeToggle(btn, nextDark, false);
      spawnBloomHalo(st.inner, 0.72);
      if (typeof onToggle === "function") {
        onToggle(nextDark, btn);
      }
    });
  }

  /* --------------------------------------------------------------------------
     6. Restrained Status Dot (elastic pulse + 1-shot ripple + dual-slot roll)
     -------------------------------------------------------------------------- */
  function setStatusDot(dotEl, nextStatus, labelEl, nextText) {
    if (!dotEl) return;
    var prev = dotEl.dataset.status || "";
    dotEl.dataset.status = nextStatus;
    if (labelEl && nextText !== undefined) {
      rollTextSlot(labelEl, nextText, prev && prev !== nextStatus ? 1 : 0);
    }
    if (prev !== nextStatus && !isMotionMuted()) {
      dotEl.classList.remove("is-pulsing");
      void dotEl.offsetWidth;
      dotEl.classList.add("is-pulsing");
      spawnBloomHalo(dotEl, 1.05);
    }
  }

  /* --------------------------------------------------------------------------
     7. Vertical Dual-Track Sidebar Nav (Liquid Dual-Edge Rail + Neighbor Yield)
     -------------------------------------------------------------------------- */
  function initVerticalNav(container, onChange) {
    if (!container) return null;
    var items = Array.prototype.slice.call(container.querySelectorAll(".dv-nav-item"));
    if (!items.length) return null;

    var lagShadow = attachLagShadow(container, { opacity: 0.09, offsetY: 2 });

    var glider = container.querySelector(".dv-nav-glider");
    if (!glider) {
      glider = document.createElement("span");
      glider.className = "dv-nav-glider";
      glider.setAttribute("aria-hidden", "true");
      var body = document.createElement("span");
      body.className = "dv-nav-glider-body";
      glider.appendChild(body);
      container.insertBefore(glider, lagShadow ? lagShadow.el.nextSibling : container.firstChild);
    }

    var rail = container.querySelector(".dv-nav-rail");
    if (!rail) {
      rail = document.createElement("span");
      rail.className = "dv-nav-rail";
      rail.setAttribute("aria-hidden", "true");
      container.appendChild(rail);
    }

    container.classList.add("has-glider");

    /* Channels: [plateY, railTop, railBottom, plateH] */
    var spring = createSpring(
      [0, 0, 16, 32],
      function (v) {
        var plateY = v[0];
        var topY = Math.min(v[1], v[2] - 4);
        var botY = Math.max(v[2], v[1] + 4);
        var plateH = Math.max(18, v[3]);
        glider.style.transform = "translate3d(0," + plateY.toFixed(2) + "px,0)";
        glider.style.height = plateH.toFixed(1) + "px";
        rail.style.transform = "translate3d(0," + topY.toFixed(2) + "px,0)";
        rail.style.height = (botY - topY).toFixed(2) + "px";
      },
      { k: 275, c: 19, epsV: 0.06, epsU: 0.3 }
    );

    var initialized = false;
    var lastPlateY = 0;

    var positionTo = function (activeBtn, animate) {
      if (!activeBtn) return;
      var cRect = container.getBoundingClientRect();
      var bRect = activeBtn.getBoundingClientRect();
      if (!cRect.height || !bRect.height) return;
      var y = bRect.top - cRect.top - container.clientTop;
      var h = bRect.height;
      var w = bRect.width;
      var x = bRect.left - cRect.left - container.clientLeft;
      var railH = 16;
      var railTop = y + (h - railH) / 2;
      var railBot = railTop + railH;

      glider.style.opacity = "1";
      rail.style.opacity = "1";

      var snap = !animate || !initialized;
      if (!snap) {
        var goingDown = y > lastPlateY;
        spring.setConfig(
          [275, goingDown ? 165 : 460, goingDown ? 460 : 165, 290],
          [18.5, goingDown ? 19 : 25, goingDown ? 25 : 19, 21]
        );
      } else {
        spring.setConfig([280, 280, 280, 290], [20, 20, 20, 21]);
      }

      spring.set([y, railTop, railBot, h], snap);
      if (lagShadow) {
        lagShadow.follow(x, y, w, h, 1, snap);
        if (!snap) lagShadow.impulse(0, 0.6);
      }
      lastPlateY = y;
      initialized = true;
    };

    var initial =
      container.querySelector('.dv-nav-item[aria-current="page"], .dv-nav-item.is-active') ||
      items[0];
    positionTo(initial, false);

    var selectItem = function (btn, emit) {
      if (!btn) return;
      var wasSelected =
        btn.getAttribute("aria-current") === "page" || btn.classList.contains("is-active");
      items.forEach(function (item) {
        var active = item === btn;
        item.classList.toggle("is-active", active);
        if (active) item.setAttribute("aria-current", "page");
        else item.removeAttribute("aria-current");
      });
      positionTo(btn, !wasSelected);
      if (!wasSelected) {
        nudgeNeighbors(btn, items, { axis: "y", power: 68, activePop: 1.12 });
      }
      if (emit !== false) {
        var value = btn.dataset.value || btn.textContent.trim();
        container.dispatchEvent(
          new CustomEvent("dv:change", {
            bubbles: true,
            detail: { value: value, button: btn }
          })
        );
        if (typeof onChange === "function") onChange(value, btn);
      }
    };

    items.forEach(function (btn) {
      btn.addEventListener("pointerdown", function (ev) {
        if (ev.button !== 0 || isMotionMuted()) return;
        var sp = getNeighborSpring(btn);
        sp.set([0, 0, 0.96]);
      });
      function relax() {
        var sp = neighborSpringMap.get(btn);
        if (sp) sp.set([0, 0, 1]);
      }
      btn.addEventListener("pointerleave", relax);
      btn.addEventListener("pointercancel", relax);
      btn.addEventListener("click", function () {
        selectItem(btn, true);
      });
    });

    if (typeof ResizeObserver === "function") {
      var ro = new ResizeObserver(function () {
        var cur = container.querySelector('.dv-nav-item[aria-current="page"], .dv-nav-item.is-active');
        if (cur) positionTo(cur, false);
      });
      ro.observe(container);
    }

    return {
      refresh: function () {
        var cur = container.querySelector('.dv-nav-item[aria-current="page"], .dv-nav-item.is-active');
        positionTo(cur, false);
      },
      select: function (value) {
        var target = items.find(function (item) {
          return (item.dataset.value || item.textContent.trim()) === value;
        });
        if (target) selectItem(target, false);
      }
    };
  }

  /* --------------------------------------------------------------------------
     8. Bubble Peek Pagination (5-Stage Squash -> Underdamped Leap + Lateral Yield)
     -------------------------------------------------------------------------- */
  function initBubblePagination(container, opts) {
    if (!container) return null;
    var options = opts || {};
    var total = Math.max(1, Number(options.total || container.dataset.total || 5));
    var current = clamp(Number(options.page || container.dataset.page || 1), 1, total);
    var hoverIdx = -1;
    var pressIdx = -1;
    var buttons = [];
    var spring = null;
    var xSpring = null;

    function buildButtons() {
      container.innerHTML = "";
      buttons = [];
      for (var i = 1; i <= total; i++) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "dv-pager-btn";
        b.textContent = String(i);
        b.dataset.page = String(i);
        b.setAttribute("aria-label", "第 " + i + " 页");
        if (i === current) {
          b.classList.add("is-active");
          b.setAttribute("aria-current", "page");
        }
        container.appendChild(b);
        buttons.push(b);
      }

      if (spring) spring.stop();
      if (xSpring) xSpring.stop();
      var initTargets = computeTargets();
      var zeroX = new Array(buttons.length).fill(0);

      function renderPager() {
        var vy = spring ? spring.v : initTargets;
        var vx = xSpring ? xSpring.v : zeroX;
        for (var j = 0; j < buttons.length; j++) {
          var lift = vy[j];
          var tx = vx[j];
          var sc = j === pressIdx ? 0.86 : 1 + clamp(-lift * 0.011, -0.06, 0.14);
          buttons[j].style.transform =
            "translate3d(" + tx.toFixed(2) + "px," + lift.toFixed(2) + "px,0) scale(" + sc.toFixed(3) + ")";
        }
      }

      spring = createSpring(
        initTargets,
        renderPager,
        { k: 300, c: 17, epsV: 0.03, epsU: 0.2 }
      );
      xSpring = createSpring(
        zeroX,
        renderPager,
        { k: 255, c: 18, epsV: 0.03, epsU: 0.2 }
      );
      spring.set(initTargets, true);

      buttons.forEach(function (btn, idx) {
        btn.addEventListener("pointerenter", function (ev) {
          if (ev.pointerType !== "mouse") return;
          hoverIdx = idx;
          spring.set(computeTargets());
        });
        btn.addEventListener("pointerdown", function (ev) {
          if (ev.button !== 0 || isMotionMuted()) return;
          pressIdx = idx;
          spring.set(computeTargets());
        });
        function clearPress() {
          if (pressIdx === idx) {
            pressIdx = -1;
            spring.set(computeTargets());
          }
        }
        btn.addEventListener("pointerleave", clearPress);
        btn.addEventListener("pointercancel", clearPress);
        btn.addEventListener("click", function () {
          pressIdx = -1;
          setPage(idx + 1, true);
        });
      });
    }

    function computeTargets() {
      var arr = new Array(buttons.length);
      for (var i = 0; i < buttons.length; i++) {
        if (i === pressIdx) {
          arr[i] = 2.5;
          continue;
        }
        var isCur = i + 1 === current;
        var y = isCur ? -8.5 : 0;
        if (!isCur && hoverIdx >= 0) {
          var dist = Math.abs(i - hoverIdx);
          if (dist === 0) y = -4.5;
          else if (dist === 1) y = -1.6;
        }
        arr[i] = y;
      }
      return arr;
    }

    function setPage(nextPage, emit) {
      var clamped = clamp(Number(nextPage) || 1, 1, total);
      var changed = clamped !== current;
      current = clamped;
      container.dataset.page = String(current);
      buttons.forEach(function (b, idx) {
        var active = idx + 1 === current;
        b.classList.toggle("is-active", active);
        if (active) b.setAttribute("aria-current", "page");
        else b.removeAttribute("aria-current");
      });
      if (spring) {
        spring.set(computeTargets());
        if (changed && !isMotionMuted()) {
          var imp = new Array(buttons.length).fill(0);
          var xImp = new Array(buttons.length).fill(0);
          var actIdx = current - 1;
          imp[actIdx] = -125;
          for (var k = 0; k < buttons.length; k++) {
            var d = Math.abs(k - actIdx);
            if (d >= 1 && d <= 2) {
              var sign = k < actIdx ? -1 : 1;
              xImp[k] = sign * 72 * Math.pow(0.55, d - 1);
              imp[k] = 26 * Math.pow(0.55, d - 1);
            }
          }
          spring.impulse(imp);
          if (xSpring) xSpring.impulse(xImp);
          if (buttons[actIdx]) spawnBloomHalo(buttons[actIdx], 0.66);
        }
      }
      if (changed && emit !== false) {
        if (typeof options.onChange === "function") options.onChange(current, total);
        container.dispatchEvent(
          new CustomEvent("dv:change", {
            bubbles: true,
            detail: { page: current, total: total }
          })
        );
      }
    }

    container.addEventListener("pointerleave", function () {
      hoverIdx = -1;
      pressIdx = -1;
      if (spring) spring.set(computeTargets());
    });

    container.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        setPage(current - 1, true);
        if (buttons[current - 1]) buttons[current - 1].focus();
      } else if (ev.key === "ArrowRight") {
        ev.preventDefault();
        setPage(current + 1, true);
        if (buttons[current - 1]) buttons[current - 1].focus();
      }
    });

    buildButtons();

    return {
      setPage: function (p) { setPage(p, false); },
      setTotal: function (nextTotal, nextPage) {
        total = Math.max(1, Number(nextTotal) || 1);
        current = clamp(nextPage !== undefined ? nextPage : current, 1, total);
        buildButtons();
      },
      getPage: function () { return current; }
    };
  }

  /* --------------------------------------------------------------------------
     9. Coupled Step Navigation (5-Stage Squash + Sibling Push-Apart + Halo)
     -------------------------------------------------------------------------- */
  function initStepNav(container, opts) {
    if (!container) return null;
    var options = opts || {};
    var prevBtn = container.querySelector('[data-dir="-1"]');
    var nextBtn = container.querySelector('[data-dir="1"]');
    if (!prevBtn || !nextBtn) return null;

    var prevArrow = prevBtn.querySelector(".dv-step-arrow");
    var nextArrow = nextBtn.querySelector(".dv-step-arrow");

    /* Channels: [prevX, nextX, prevArrowX, nextArrowX, prevScale, nextScale] */
    var sp = createSpring(
      [0, 0, 0, 0, 1, 1],
      function (v) {
        var ps = v[4];
        var ns = v[5];
        prevBtn.style.transform =
          Math.abs(v[0]) < 0.02 && Math.abs(ps - 1) < 0.001
            ? ""
            : "translate3d(" + v[0].toFixed(2) + "px,0,0) scale(" + ps.toFixed(4) + ")";
        nextBtn.style.transform =
          Math.abs(v[1]) < 0.02 && Math.abs(ns - 1) < 0.001
            ? ""
            : "translate3d(" + v[1].toFixed(2) + "px,0,0) scale(" + ns.toFixed(4) + ")";
        if (prevArrow) {
          prevArrow.style.transform = Math.abs(v[2]) < 0.02 ? "" : "translate3d(" + v[2].toFixed(2) + "px,0,0)";
        }
        if (nextArrow) {
          nextArrow.style.transform = Math.abs(v[3]) < 0.02 ? "" : "translate3d(" + v[3].toFixed(2) + "px,0,0)";
        }
      },
      { k: 330, c: 17, epsV: 0.02, epsU: 0.15 }
    );
    sp.setConfig([330, 330, 360, 360, 350, 350], [17, 17, 17, 17, 16.5, 16.5]);

    function wire(btn, dir) {
      btn.addEventListener("pointerdown", function (ev) {
        if (ev.button !== 0 || btn.disabled || isMotionMuted()) return;
        if (dir < 0) sp.set([-3.8, 2.5, -4, 0, 0.88, 0.96]);
        else sp.set([-2.5, 3.8, 0, 4, 0.96, 0.88]);
      });

      function release() {
        sp.set([0, 0, 0, 0, 1, 1]);
      }
      btn.addEventListener("pointerleave", release);
      btn.addEventListener("pointercancel", release);

      btn.addEventListener("click", function () {
        if (btn.disabled) return;
        sp.set([0, 0, 0, 0, 1, 1]);
        sp.impulse(dir < 0 ? [-62, 42, -115, 0, 2.8, -0.6] : [-42, 62, 0, 115, -0.6, 2.8]);
        spawnBloomHalo(btn, 0.58);
        if (typeof options.onStep === "function") options.onStep(dir);
        container.dispatchEvent(
          new CustomEvent("dv:step", { bubbles: true, detail: { direction: dir } })
        );
      });
    }

    wire(prevBtn, -1);
    wire(nextBtn, 1);

    return {
      setDisabled: function (prevDis, nextDis) {
        prevBtn.disabled = !!prevDis;
        nextBtn.disabled = !!nextDis;
      }
    };
  }

  /* --------------------------------------------------------------------------
     10. Drain Capsule Switch (yu1dot 5-Stage Track-Drain Toggle)
     Squash + directional lean on pointerdown -> underdamped thumb launch with
     overshoot, velocity jelly stretch, halo ring & trailing knob shadow.
     -------------------------------------------------------------------------- */
  function initDrainSwitch(btn, onToggle) {
    if (!btn) return null;
    var track = btn.querySelector(".dv-drain-track");
    var knob = btn.querySelector(".dv-drain-knob");
    var initP = btn.getAttribute("aria-checked") === "true" ? 1 : 0;
    var lagShadow = attachLagShadow(btn, { borderRadius: "999px", opacity: 0.16, offsetY: 3.5 });

    /* Channels: [travelP, knobScale] */
    var sp = createSpring(
      [initP, 1],
      function (v, u) {
        var p = v[0];
        var sc = v[1];
        var pc = clamp(p, 0, 1);
        var vel = Math.abs(u[0]);
        if (knob) {
          var tx = p * 26;
          var stretch = 1 + clamp(vel * 0.052, 0, 0.32);
          var sx = stretch * sc;
          var sy = (1 / Math.sqrt(stretch)) * sc;
          knob.style.transform =
            "translate3d(" + tx.toFixed(2) + "px,0,0) scale(" + sx.toFixed(3) + "," + sy.toFixed(3) + ")";
        }
        if (track) {
          /* Drains track smoothly from full 28px pill to crisp 8px taut rail */
          var scaleY = 1 - pc * 0.72;
          var scaleX = 1 - pc * 0.08;
          track.style.transform =
            "scale(" + scaleX.toFixed(3) + "," + scaleY.toFixed(3) + ")";
        }
      },
      { k: 265, c: 16.5, epsV: 0.001, epsU: 0.008 }
    );
    sp.setConfig([265, 350], [16.5, 17]);

    sp.set([initP, 1], true);
    if (lagShadow) lagShadow.follow(3 + initP * 26, 3, 22, 22, 1, true);

    var pressing = false;
    btn.addEventListener("pointerdown", function (ev) {
      if (ev.button !== 0 || btn.disabled) return;
      pressing = true;
      if (isMotionMuted()) return;
      var cur = btn.getAttribute("aria-checked") === "true" ? 1 : 0;
      /* Anticipation: squish knob & lean 11% toward target side */
      var leanP = cur === 0 ? 0.11 : 0.89;
      sp.setConfig([420, 520], [26, 30]);
      sp.set([leanP, 0.86]);
      if (lagShadow) lagShadow.follow(3 + leanP * 26, 3, 22, 22, 0.88, false);
    });

    function cancelPress() {
      if (!pressing) return;
      pressing = false;
      var cur = btn.getAttribute("aria-checked") === "true" ? 1 : 0;
      sp.setConfig([265, 350], [16.5, 17]);
      sp.set([cur, 1]);
      if (lagShadow) lagShadow.follow(3 + cur * 26, 3, 22, 22, 1, false);
    }
    btn.addEventListener("pointerleave", cancelPress);
    btn.addEventListener("pointercancel", cancelPress);

    function setChecked(next, emit) {
      var val = !!next;
      pressing = false;
      btn.setAttribute("aria-checked", val ? "true" : "false");
      var targetP = val ? 1 : 0;
      sp.setConfig([265, 350], [16.5, 17]);
      sp.set([targetP, 1], false);
      if (!isMotionMuted()) {
        sp.impulse([0, 2.85]);
        if (knob) spawnBloomHalo(knob, 0.72);
      }
      if (lagShadow) {
        lagShadow.follow(3 + targetP * 26, 3, 22, 22, 1, false);
        lagShadow.impulse(0, 1.4);
      }
      if (emit !== false) {
        if (typeof onToggle === "function") onToggle(val, btn);
        btn.dispatchEvent(
          new CustomEvent("dv:change", { bubbles: true, detail: { checked: val } })
        );
      }
    }

    btn.addEventListener("click", function () {
      setChecked(btn.getAttribute("aria-checked") !== "true", true);
    });

    return { setChecked: function (v) { setChecked(v, false); } };
  }

  /* --------------------------------------------------------------------------
     11. Plus / Minus Morph Mechanism (Expand / Collapse / Close)
     -------------------------------------------------------------------------- */
  function initPlusMinus(btn, onToggle) {
    if (!btn) return null;
    var bars = btn.querySelectorAll(".dv-pm-bar");
    var barH = bars[0];
    var barV = bars[1];
    var mode = btn.dataset.mode || "minus"; // "minus" | "close"
    var initP = btn.getAttribute("aria-expanded") === "true" ? 1 : 0;

    /* Channels: [progress, btnScale] */
    var sp = createSpring(
      [initP, 1],
      function (v) {
        var p = v[0];
        var s = v[1];
        btn.style.transform = Math.abs(s - 1) < 0.001 ? "" : "scale(" + s.toFixed(4) + ")";
        if (mode === "close") {
          if (barH) barH.style.transform = "rotate(" + (p * 45).toFixed(2) + "deg)";
          if (barV) barV.style.transform = "rotate(" + (90 + p * 45).toFixed(2) + "deg)";
        } else {
          if (barH) barH.style.transform = "rotate(" + (p * 180).toFixed(2) + "deg)";
          if (barV) {
            var rot = 90 + p * 90;
            var sc = clamp(1 - p * 0.95, 0.02, 1);
            barV.style.transform = "rotate(" + rot.toFixed(2) + "deg) scaleX(" + sc.toFixed(3) + ")";
            barV.style.opacity = String(clamp(1 - p * 1.1, 0, 1).toFixed(3));
          }
        }
      },
      { k: 360, c: 22, epsV: 0.001, epsU: 0.008 }
    );

    sp.set([initP, 1], true);

    btn.addEventListener("pointerdown", function (ev) {
      if (ev.button !== 0) return;
      sp.set([btn.getAttribute("aria-expanded") === "true" ? 1 : 0, 0.9]);
    });

    function setExpanded(next, emit) {
      var val = !!next;
      btn.setAttribute("aria-expanded", val ? "true" : "false");
      sp.set([val ? 1 : 0, 1]);
      sp.impulse([0, 1.4]);
      if (emit !== false) {
        if (typeof onToggle === "function") onToggle(val, btn);
        btn.dispatchEvent(
          new CustomEvent("dv:toggle", { bubbles: true, detail: { expanded: val } })
        );
      }
    }

    btn.addEventListener("click", function () {
      setExpanded(btn.getAttribute("aria-expanded") !== "true", true);
    });

    return { setExpanded: function (v) { setExpanded(v, false); } };
  }

  /* --------------------------------------------------------------------------
     12. Morphing Search Box (yu1dot 5-Stage Squash -> Jelly Width -> Aftershock)
     -------------------------------------------------------------------------- */
  function initMorphSearch(container, opts) {
    if (!container) return null;
    var options = opts || {};
    var trigger = container.querySelector(".dv-search-trigger");
    var input = container.querySelector(".dv-search-input");
    var clearBtn = container.querySelector(".dv-search-clear");
    var iconSvg = trigger ? trigger.querySelector("svg") : null;
    var closedW = Number(options.closedWidth || container.dataset.closedWidth || 34);
    var openW = Number(options.openWidth || container.dataset.openWidth || 228);
    var isOpen = container.classList.contains("is-open");
    var prevW = isOpen ? openW : closedW;

    if (clearBtn) {
      attachPressBloom(clearBtn, { squashScale: 0.82, bloomImpulse: 3.4, haloScale: 0.7 });
    }

    /* Channels: [widthPx, capsuleScale, iconTwist] */
    var sp = createSpring(
      [isOpen ? openW : closedW, 1, 0],
      function (v, u) {
        var w = Math.max(closedW * 0.88, v[0]);
        var sc = v[1];
        var twist = v[2];

        /* Closing collision jelly bounce right as capsule snaps back into orb */
        if (!isOpen && prevW > closedW + 9 && w <= closedW + 9 && !isMotionMuted()) {
          sp.impulse([0, -2.05, 110]);
        }
        prevW = w;

        container.style.width = Math.max(closedW, w).toFixed(2) + "px";

        /* Volume-conserving jelly deformation from width velocity + press scale */
        var wStretch = clamp(u[0] * 0.00016, -0.05, 0.065);
        var sx = sc * (1 + wStretch);
        var sy = sc * (1 - wStretch * 0.72);
        if (Math.abs(sx - 1) < 0.001 && Math.abs(sy - 1) < 0.001) {
          container.style.transform = "";
        } else {
          container.style.transform = "scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
        }

        if (iconSvg) {
          var progress = clamp((w - closedW) / Math.max(1, openW - closedW), 0, 1.15);
          var rot = progress * -14 + clamp(u[0] * 0.014, -14, 14) + twist;
          iconSvg.style.transform =
            Math.abs(rot) < 0.05 ? "" : "rotate(" + rot.toFixed(2) + "deg)";
        }
      },
      { k: 255, c: 17, epsV: 0.06, epsU: 0.35 }
    );
    sp.setConfig([255, 350, 310], [17, 16.5, 17]);
    sp.set([isOpen ? openW : closedW, 1, 0], true);
    if (input && !isOpen) input.setAttribute("tabindex", "-1");

    function nudgeAdjacentPeers(sign) {
      if (isMotionMuted() || !container.parentElement) return;
      var nextEl = container.nextElementSibling;
      if (nextEl) {
        var peerSp = getNeighborSpring(nextEl);
        peerSp.set([0, 0, 1]);
        peerSp.impulse([sign * 78, 0, -0.45]);
      }
    }

    function emitSearch(val) {
      container.classList.toggle("has-value", Boolean(val));
      if (typeof options.onSearch === "function") options.onSearch(val);
      container.dispatchEvent(
        new CustomEvent("dv:search", { bubbles: true, detail: { query: val } })
      );
    }

    function open() {
      isOpen = true;
      container.classList.add("is-open");
      if (input) input.removeAttribute("tabindex");
      sp.setConfig([255, 350, 310], [17, 16.5, 17]);
      sp.set([openW, 1, 0]);
      if (!isMotionMuted()) {
        sp.impulse([140, 1.85, -160]);
        spawnBloomHalo(trigger || container, 0.7);
        nudgeAdjacentPeers(1);
      }
      if (input) {
        setTimeout(function () { input.focus(); }, 35);
      }
    }

    function collapse(forceClear) {
      if (forceClear && input && input.value) {
        input.value = "";
        emitSearch("");
      }
      if (input && input.value && !forceClear) return;
      isOpen = false;
      container.classList.remove("is-open");
      if (input) {
        input.blur();
        input.setAttribute("tabindex", "-1");
      }
      sp.setConfig([265, 350, 310], [18, 16.5, 17]);
      sp.set([closedW, 1, 0]);
      nudgeAdjacentPeers(-0.6);
    }

    if (trigger) {
      var pressing = false;
      trigger.addEventListener("pointerdown", function (ev) {
        if (ev.button !== 0) return;
        pressing = true;
        if (isMotionMuted()) return;
        sp.setConfig([255, 520, 380], [17, 30, 24]);
        sp.set([isOpen ? openW : closedW, isOpen ? 0.96 : 0.86, 11]);
      });

      function cancelTriggerPress() {
        if (!pressing) return;
        pressing = false;
        sp.setConfig([255, 350, 310], [17, 16.5, 17]);
        sp.set([isOpen ? openW : closedW, 1, 0]);
      }
      trigger.addEventListener("pointerleave", cancelTriggerPress);
      trigger.addEventListener("pointercancel", cancelTriggerPress);

      trigger.addEventListener("click", function () {
        pressing = false;
        if (!isOpen) open();
        else if (!input || !input.value) {
          collapse(false);
          if (trigger.focus) trigger.focus();
        } else {
          sp.set([openW, 1, 0]);
          input.focus();
        }
      });
    }

    if (input) {
      input.addEventListener("input", function () {
        emitSearch(input.value);
      });
      input.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape") {
          ev.preventDefault();
          collapse(true);
        }
      });
      input.addEventListener("blur", function () {
        setTimeout(function () {
          if (!container.contains(document.activeElement) && !input.value) {
            collapse(false);
          }
        }, 120);
      });
    }

    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        if (input) {
          input.value = "";
          emitSearch("");
          input.focus();
        }
      });
    }

    return {
      open: open,
      collapse: collapse,
      setValue: function (val) {
        if (!input) return;
        input.value = String(val || "");
        if (input.value && !isOpen) open();
        emitSearch(input.value);
      }
    };
  }

  /* --------------------------------------------------------------------------
     13. Elastic Split & Odometer Counter (yu1dot 5-Stage Choreography)
     - 0-state single '+' orb -> rolling -180°/+90° split into '− N +'
     - Squash on pointerdown -> 1.19x overshoot bloom + sheen + halo on release
     - Dual-node spring odometer with overshoot & aftershock + neighbor yield
     - 1 -> 0 two-beat merge: roll '0' into view (~115ms), then roll orbs back
     -------------------------------------------------------------------------- */
  function initWheelCounter(container, opts) {
    if (!container) return null;
    var options = opts || {};
    var decBtn = container.querySelector('[data-action="dec"]');
    var incBtn = container.querySelector('[data-action="inc"]');
    var readout = container.querySelector(".dv-counter-readout");
    if (!readout || !decBtn || !incBtn) return null;

    var min = options.min !== undefined ? options.min : Number(container.dataset.min || 0);
    var max = options.max !== undefined ? options.max : Number(container.dataset.max || 99);
    var step = options.step !== undefined ? options.step : Number(container.dataset.step || 1);
    var value = clamp(
      options.value !== undefined ? options.value : Number(container.dataset.value || 0),
      min,
      max
    );
    var canCollapseZero =
      min <= 0 &&
      options.collapseZero !== false &&
      container.dataset.collapseZero !== "false";

    /* Upgrade button interiors to center-pivoted rounded SVGs + sheen overlay */
    function upgradeOrb(btn, isInc) {
      var paths = isInc
        ? '<line x1="4.3" y1="8" x2="11.7" y2="8"/><line x1="8" y1="4.3" x2="8" y2="11.7"/>'
        : '<line x1="4.3" y1="8" x2="11.7" y2="8"/>';
      btn.innerHTML =
        '<span class="dv-counter-sheen" aria-hidden="true"></span>' +
        '<span class="dv-counter-glyph" aria-hidden="true">' +
          '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round">' +
            paths +
          "</svg>" +
        "</span>";
      return {
        sheen: btn.querySelector(".dv-counter-sheen"),
        glyph: btn.querySelector(".dv-counter-glyph")
      };
    }

    var decParts = upgradeOrb(decBtn, false);
    var incParts = upgradeOrb(incBtn, true);

    /* Insert lagging ambient shadows + click halo ring behind buttons */
    var shadowDec = document.createElement("span");
    shadowDec.className = "dv-counter-shadow";
    shadowDec.setAttribute("aria-hidden", "true");
    var shadowInc = document.createElement("span");
    shadowInc.className = "dv-counter-shadow";
    shadowInc.setAttribute("aria-hidden", "true");
    var haloEl = document.createElement("span");
    haloEl.className = "dv-counter-halo";
    haloEl.setAttribute("aria-hidden", "true");
    container.insertBefore(haloEl, container.firstChild);
    container.insertBefore(shadowInc, haloEl);
    container.insertBefore(shadowDec, shadowInc);

    /* Screen-reader live value node + visual slot track inside readout */
    readout.innerHTML = "";
    var srNode = document.createElement("span");
    srNode.className = "dv-counter-sr";
    var trackNode = document.createElement("span");
    trackNode.setAttribute("aria-hidden", "true");
    trackNode.style.display = "inline-flex";
    trackNode.style.alignItems = "center";
    readout.appendChild(srNode);
    readout.appendChild(trackNode);

    function readMetrics() {
      var cs = window.getComputedStyle(container);
      var bSize = parseFloat(cs.getPropertyValue("--dv-counter-size")) || 38;
      var gap = parseFloat(cs.getPropertyValue("--dv-counter-gap")) || 10;
      var fSize = parseFloat(cs.getPropertyValue("--dv-counter-font")) || 17;
      return { btnSize: bSize, gap: gap, fontSize: fSize };
    }

    var metrics = readMetrics();

    function calcHalfSpan(valNum) {
      metrics = readMetrics();
      var digits = Math.max(1, String(valNum).length);
      var digitTrackW = Math.round(metrics.fontSize * 0.64 * digits) + 6;
      return metrics.btnSize * 0.5 + metrics.gap + digitTrackW * 0.5 + 2;
    }

    var initOpen = canCollapseZero && value === 0 ? 0 : 1;
    var initHalf = calcHalfSpan(value);
    var prevSplitP = initOpen;
    var mergeTimer = 0;

    /* Spring 1: Stage [splitP, halfSpan, shakeX, centerJelly] */
    var stageSp = createSpring(
      [initOpen, initHalf, 0, 0],
      paintFrame,
      { k: 240, c: 17.5, epsV: 0.0015, epsU: 0.015 }
    );
    stageSp.setConfig([235, 280, 520, 380], [17.5, 22, 18, 15.5]);

    /* Spring 2 & 3: Orb dynamics [scale, pressY, nudgeX, rotPulse] */
    var decSp = createSpring(
      [1, 0, 0, 0],
      paintFrame,
      { k: 330, c: 16.5, epsV: 0.001, epsU: 0.015 }
    );
    decSp.setConfig([330, 360, 255, 300], [16.5, 20, 18, 16.5]);

    var incSp = createSpring(
      [1, 0, 0, 0],
      paintFrame,
      { k: 330, c: 16.5, epsV: 0.001, epsU: 0.015 }
    );
    incSp.setConfig([330, 360, 255, 300], [16.5, 20, 18, 16.5]);

    /* Spring 4: Readout neighbor yield [nudgeX, scale] */
    var readoutSp = createSpring(
      [0, 1],
      paintFrame,
      { k: 270, c: 19, epsV: 0.002, epsU: 0.02 }
    );
    readoutSp.setConfig([265, 320], [18.5, 20]);

    /* Spring 5: Lagging shadow [decX, incX, decScale, incScale] */
    var shadowSp = createSpring(
      [-initOpen * initHalf, initOpen * initHalf, 1, 1],
      paintShadow,
      { k: 130, c: 15, epsV: 0.02, epsU: 0.08 }
    );
    shadowSp.setConfig([130, 130, 160, 160], [15, 15, 16, 16]);

    function paintShadow() {
      var sv = shadowSp.v;
      var splitT = stageSp.t[0];
      var splitV = stageSp.v[0];
      var decHidden = splitT === 0 && Math.abs(splitV) < 0.02;
      var dScale = sv[2];
      var iScale = sv[3];
      var dY = 3.5 + clamp((dScale - 1) * 14, -1, 4.5);
      var iY = 3.5 + clamp((iScale - 1) * 14, -1, 4.5);

      shadowDec.style.opacity = decHidden ? "0" : clamp(0.14 * clamp(splitV * 1.5, 0, 1), 0, 0.18).toFixed(3);
      shadowDec.style.transform =
        "translate3d(" + sv[0].toFixed(2) + "px," + dY.toFixed(2) + "px,0) scale(" + (dScale * 0.98).toFixed(3) + ")";

      shadowInc.style.opacity = (0.15 + clamp((iScale - 1) * 0.22, -0.03, 0.06)).toFixed(3);
      shadowInc.style.transform =
        "translate3d(" + sv[1].toFixed(2) + "px," + iY.toFixed(2) + "px,0) scale(" + (iScale * 0.98).toFixed(3) + ")";
    }

    function syncShadowTargets(instant) {
      var targetSplit = stageSp.t[0];
      var targetHalf = stageSp.t[1];
      shadowSp.set(
        [
          -targetSplit * targetHalf,
          targetSplit * targetHalf,
          decSp.t[0],
          incSp.t[0]
        ],
        !!instant
      );
    }

    function paintFrame() {
      var splitP = stageSp.v[0];
      var halfSpan = stageSp.v[1];
      var shakeX = stageSp.v[2];
      var jelly = stageSp.v[3];

      /* Collision jelly kick right as the two rolling orbs meet at center */
      if (stageSp.t[0] === 0 && prevSplitP > 0.14 && splitP <= 0.14 && !isMotionMuted()) {
        stageSp.impulse([0, 0, 0, -2.55]);
      }
      prevSplitP = splitP;

      var outerW = metrics.btnSize + 2 * Math.max(0, splitP) * halfSpan;
      container.style.width = outerW.toFixed(2) + "px";
      container.style.transform =
        Math.abs(shakeX) < 0.03 ? "" : "translate3d(" + shakeX.toFixed(2) + "px,0,0)";

      var decX = -splitP * halfSpan + decSp.v[2];
      var incX = splitP * halfSpan + incSp.v[2];

      /* Merge jelly applies mainly when collapsed near center */
      var mergeWeight = 1 - clamp(splitP * 2.4, 0, 1);
      var jx = 1 + jelly * 0.085 * mergeWeight;
      var jy = 1 - jelly * 0.068 * mergeWeight;

      /* Slight volume-conserving stretch during fast button scale velocity */
      var incStretch = clamp(incSp.u[0] * 0.012, -0.03, 0.045);
      var decStretch = clamp(decSp.u[0] * 0.012, -0.03, 0.045);

      var sInc = incSp.v[0];
      var incSx = sInc * jx * (1 + incStretch * 0.5);
      var incSy = sInc * jy * (1 - incStretch * 0.35);
      incBtn.style.transform =
        "translate3d(" + incX.toFixed(2) + "px," + incSp.v[1].toFixed(2) + "px,0) scale(" +
        incSx.toFixed(4) + "," + incSy.toFixed(4) + ")";
      var incRot = splitP * 90 + incSp.v[3];
      incParts.glyph.style.transform =
        Math.abs(incRot) < 0.05 ? "" : "rotate(" + incRot.toFixed(2) + "deg)";
      incParts.sheen.style.opacity = clamp((sInc - 1.01) * 1.15, 0, 0.22).toFixed(3);

      var isCollapsedRest = stageSp.t[0] === 0 && Math.abs(splitP) < 0.015;
      if (isCollapsedRest) {
        decBtn.style.opacity = "0";
        decBtn.style.pointerEvents = "none";
      } else {
        decBtn.style.opacity = "";
        decBtn.style.pointerEvents = stageSp.t[0] === 0 ? "none" : "auto";
      }

      var sDec = decSp.v[0];
      var decSx = sDec * (1 + decStretch * 0.5);
      var decSy = sDec * (1 - decStretch * 0.35);
      decBtn.style.transform =
        "translate3d(" + decX.toFixed(2) + "px," + decSp.v[1].toFixed(2) + "px,0) scale(" +
        decSx.toFixed(4) + "," + decSy.toFixed(4) + ")";
      var decRot = -splitP * 180 + decSp.v[3];
      decParts.glyph.style.transform =
        Math.abs(decRot) < 0.05 ? "" : "rotate(" + decRot.toFixed(2) + "deg)";
      decParts.sheen.style.opacity = clamp((sDec - 1.01) * 1.15, 0, 0.22).toFixed(3);

      var roVis = clamp((splitP - 0.1) / 0.56, 0, 1);
      var roScale = (0.52 + 0.48 * roVis) * readoutSp.v[1];
      readout.style.opacity = roVis.toFixed(3);
      readout.style.transform =
        "translate3d(" + readoutSp.v[0].toFixed(2) + "px,0,0) scale(" + roScale.toFixed(4) + ")";
    }

    function popHalo(atX) {
      if (isMotionMuted()) return;
      haloEl.classList.remove("is-burst");
      haloEl.style.setProperty("--halo-x", atX.toFixed(1) + "px");
      void haloEl.offsetWidth;
      haloEl.classList.add("is-burst");
    }

    /* Per-digit dual-node spring odometer (right-aligned by place value) */
    var slots = [];

    function createDigitSlot(initialChar) {
      var slotEl = document.createElement("span");
      slotEl.className = "dv-digit-slot";
      var currEl = document.createElement("span");
      currEl.className = "dv-digit-val";
      currEl.textContent = initialChar;
      slotEl.appendChild(currEl);

      var slotObj = {
        el: slotEl,
        ch: initialChar,
        currEl: currEl,
        prevEl: null,
        dir: 1,
        sp: null
      };

      slotObj.sp = createSpring(
        [1],
        function (v) {
          var p = v[0];
          var d = slotObj.dir;
          if (slotObj.prevEl) {
            /* +1 (inc): old rolls UP (-108%), new surges from BELOW (+108%) */
            /* -1 (dec): old drops DOWN (+108%), new slams from ABOVE (-108%) */
            var outY = (d > 0 ? -1 : 1) * p * 108;
            var outOp = clamp(1 - p * 1.18, 0, 1);
            var outSc = clamp(1 - p * 0.18, 0.75, 1);
            slotObj.prevEl.style.opacity = outOp.toFixed(3);
            slotObj.prevEl.style.transform =
              "translate3d(0," + outY.toFixed(2) + "%,0) scale(" + outSc.toFixed(3) + ")";
          }
          var rem = 1 - p;
          var inY = (d > 0 ? 1 : -1) * rem * 108;
          var inRot = (d > 0 ? 1 : -1) * rem * 9;
          var inOp = clamp(0.15 + p * 1.05, 0, 1);
          var inSc = 0.84 + 0.16 * clamp(p, 0, 1.16);
          slotObj.currEl.style.opacity = inOp.toFixed(3);
          slotObj.currEl.style.transform =
            Math.abs(rem) < 0.002 && !slotObj.prevEl
              ? ""
              : "translate3d(0," + inY.toFixed(2) + "%,0) rotate(" + inRot.toFixed(2) + "deg) scale(" + inSc.toFixed(3) + ")";

          /* Clean up exited node once spring settles at target 1 */
          if (slotObj.prevEl && Math.abs(1 - p) < 0.003 && Math.abs(slotObj.sp.u[0]) < 0.02) {
            if (slotObj.prevEl.parentNode === slotObj.el) {
              slotObj.el.removeChild(slotObj.prevEl);
            }
            slotObj.prevEl = null;
            slotObj.currEl.style.transform = "";
            slotObj.currEl.style.opacity = "1";
          }
        },
        { k: 270, c: 17, epsV: 0.002, epsU: 0.015 }
      );

      return slotObj;
    }

    function rollSlotTo(slotObj, nextChar, dir) {
      if (slotObj.ch === nextChar) return;
      slotObj.ch = nextChar;
      if (dir === 0 || isMotionMuted()) {
        if (slotObj.prevEl && slotObj.prevEl.parentNode === slotObj.el) {
          slotObj.el.removeChild(slotObj.prevEl);
        }
        slotObj.prevEl = null;
        slotObj.currEl.textContent = nextChar;
        slotObj.currEl.style.transform = "";
        slotObj.currEl.style.opacity = "1";
        slotObj.sp.snap([1]);
        return;
      }

      if (slotObj.prevEl && slotObj.prevEl.parentNode === slotObj.el) {
        slotObj.el.removeChild(slotObj.prevEl);
      }
      slotObj.prevEl = slotObj.currEl;

      var nextEl = document.createElement("span");
      nextEl.className = "dv-digit-val";
      nextEl.textContent = nextChar;
      slotObj.el.appendChild(nextEl);
      slotObj.currEl = nextEl;
      slotObj.dir = dir;

      slotObj.sp.snap([0]);
      slotObj.sp.set([1]);
    }

    function renderDigits(nextVal, dir) {
      var str = String(nextVal);
      srNode.textContent = str;

      /* Right-align slots so ones/tens places stay paired across 9 <-> 10 */
      while (slots.length < str.length) {
        var leadSlot = createDigitSlot("");
        trackNode.insertBefore(leadSlot.el, trackNode.firstChild);
        slots.unshift(leadSlot);
      }
      while (slots.length > str.length) {
        var dropped = slots.shift();
        dropped.sp.stop();
        if (dropped.el.parentNode === trackNode) {
          trackNode.removeChild(dropped.el);
        }
      }

      for (var i = 0; i < str.length; i++) {
        rollSlotTo(slots[i], str[i], dir);
      }
    }

    function syncAriaAndBounds() {
      var collapseNow = canCollapseZero && value === 0;
      container.classList.toggle("is-collapsed", collapseNow);
      if (collapseNow) {
        decBtn.setAttribute("tabindex", "-1");
        decBtn.setAttribute("aria-hidden", "true");
        if (document.activeElement === decBtn) {
          incBtn.focus();
        }
      } else {
        decBtn.removeAttribute("tabindex");
        decBtn.removeAttribute("aria-hidden");
      }
      decBtn.setAttribute("aria-disabled", !collapseNow && value <= min ? "true" : "false");
      incBtn.setAttribute("aria-disabled", value >= max ? "true" : "false");
    }

    function triggerBurst(isInc) {
      var activeSp = isInc ? incSp : decSp;
      var otherSp = isInc ? decSp : incSp;
      /* Restore underdamped bloom config after tight pointerdown squash */
      activeSp.setConfig([330, 360, 255, 300], [16.5, 20, 18, 16.5]);
      activeSp.set([1, 0, 0, 0]);

      if (isMotionMuted()) return;

      /* 1.19x overshoot inflation + upward hop + glyph spin kick */
      activeSp.impulse([4.15, -22, isInc ? 32 : -32, isInc ? 320 : -280]);

      /* Neighbor yielding: shockwave nudges readout & opposite orb away */
      if (stageSp.v[0] > 0.4) {
        var pushSign = isInc ? -1 : 1;
        readoutSp.impulse([pushSign * 62, 0.45]);
        otherSp.impulse([-0.85, 0, pushSign * 92, pushSign * 95]);
      }

      var haloX = (isInc ? 1 : -1) * stageSp.v[0] * stageSp.v[1];
      popHalo(haloX);
      shadowSp.impulse([0, 0, isInc ? 0 : 2.2, isInc ? 2.2 : 0]);
    }

    function setValue(nextVal, emit, instant) {
      var clamped = clamp(Number(nextVal) || 0, min, max);
      var dir = clamped > value ? 1 : clamped < value ? -1 : 0;

      if (clamped === value && nextVal !== value) {
        /* Boundary rubber-band kick + crisp button rebound */
        var hitInc = nextVal > max;
        var hitSp = hitInc ? incSp : decSp;
        hitSp.setConfig([420, 380, 280, 320], [20, 22, 19, 18]);
        hitSp.set([1, 0, 0, 0]);
        stageSp.impulse([0, 0, hitInc ? 115 : -115, 0]);
        syncShadowTargets(false);
        return;
      }

      if (mergeTimer) {
        clearTimeout(mergeTimer);
        mergeTimer = 0;
      }

      var wasZeroCollapsed = canCollapseZero && value === 0;
      value = clamped;
      container.dataset.value = String(value);
      var nextHalf = calcHalfSpan(value);
      var willCollapse = canCollapseZero && value === 0;

      renderDigits(value, instant ? 0 : dir);
      syncAriaAndBounds();

      if (instant || isMotionMuted()) {
        stageSp.snap([willCollapse ? 0 : 1, nextHalf, 0, 0]);
        syncShadowTargets(true);
      } else if (willCollapse && dir < 0) {
        /* Two-beat 1 -> 0 choreography: let '0' slam into view first (~115ms),
           then roll both orbs back together to swallow '0' at center. */
        stageSp.set([1, nextHalf, 0, 0]);
        syncShadowTargets(false);
        mergeTimer = setTimeout(function () {
          mergeTimer = 0;
          if (canCollapseZero && value === 0) {
            stageSp.set([0, nextHalf, 0, 0]);
            syncShadowTargets(false);
          }
        }, 115);
      } else {
        stageSp.set([willCollapse ? 0 : 1, nextHalf, 0, 0]);
        if (wasZeroCollapsed && !willCollapse) {
          /* Extra outward rolling momentum on 0 -> 1 split */
          stageSp.impulse([1.35, 0, 0, 0]);
        }
        syncShadowTargets(false);
      }

      if (emit !== false && dir !== 0) {
        if (typeof options.onChange === "function") options.onChange(value);
        container.dispatchEvent(
          new CustomEvent("dv:change", { bubbles: true, detail: { value: value } })
        );
      }
    }

    function wireOrb(btn, isInc, delta) {
      var btnSp = isInc ? incSp : decSp;
      var holdTimer = 0;
      var repeatTimer = 0;
      var pressing = false;
      var firedInHold = false;

      function clearTimers() {
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
        if (repeatTimer) { clearInterval(repeatTimer); repeatTimer = 0; }
      }

      function stepOnce() {
        var before = value;
        setValue(value + delta, true, false);
        if (value !== before) {
          triggerBurst(isInc);
        }
      }

      btn.addEventListener("pointerdown", function (ev) {
        if (ev.button !== 0) return;
        if (canCollapseZero && value === 0 && !isInc) return;
        pressing = true;
        firedInHold = false;
        clearTimers();

        /* Stage 1: Squash anticipation on press */
        if (!isMotionMuted()) {
          btnSp.setConfig([540, 500, 255, 320], [32, 30, 18, 22]);
          btnSp.set([0.85, 1.6, 0, isInc ? -10 : 10]);
          syncShadowTargets(false);
        }

        /* Long-press auto-repeat kicks in if held >= 340ms */
        holdTimer = setTimeout(function () {
          if (!pressing) return;
          firedInHold = true;
          stepOnce();
          repeatTimer = setInterval(function () {
            if (!pressing || (canCollapseZero && value === 0 && !isInc)) {
              clearTimers();
              return;
            }
            stepOnce();
          }, 95);
        }, 340);
      });

      btn.addEventListener("pointerup", function (ev) {
        if (ev.button !== 0 || !pressing) return;
        pressing = false;
        clearTimers();
        if (!firedInHold) {
          /* Stage 2-5: Release energy -> burst, overshoot, aftershock, settle */
          stepOnce();
        } else {
          btnSp.setConfig([330, 360, 255, 300], [16.5, 20, 18, 16.5]);
          btnSp.set([1, 0, 0, 0]);
          syncShadowTargets(false);
        }
      });

      function cancelPress() {
        if (!pressing) return;
        pressing = false;
        clearTimers();
        btnSp.setConfig([360, 360, 255, 300], [22, 22, 18, 18]);
        btnSp.set([1, 0, 0, 0]);
        syncShadowTargets(false);
      }

      btn.addEventListener("pointerleave", cancelPress);
      btn.addEventListener("pointercancel", cancelPress);

      /* Keyboard Enter / Space support (detail === 0) */
      btn.addEventListener("click", function (ev) {
        if (ev.detail === 0) {
          stepOnce();
        }
      });
    }

    wireOrb(decBtn, false, -step);
    wireOrb(incBtn, true, step);

    renderDigits(value, 0);
    syncAriaAndBounds();
    paintFrame();
    paintShadow();

    return {
      setValue: function (v) { setValue(v, false, false); },
      getValue: function () { return value; }
    };
  }

  /* --------------------------------------------------------------------------
     14. Dynamic Action Island (Signature · Morphing Width & State Capsule)
     -------------------------------------------------------------------------- */
  function initActionIsland(el, opts) {
    if (!el) return null;
    var options = opts || {};
    var inner = el.querySelector(".dv-island-inner");
    if (!inner) {
      inner = document.createElement("div");
      inner.className = "dv-island-inner";
      el.appendChild(inner);
    }

    var state = "idle";
    var resetTimer = 0;
    var widthSp = createSpring(
      [140, 1],
      function (v, u) {
        el.style.width = Math.max(80, v[0]).toFixed(2) + "px";
        var wStretch = clamp(u[0] * 0.00014, -0.045, 0.06);
        var sx = v[1] * (1 + wStretch);
        var sy = v[1] * (1 - wStretch * 0.7);
        el.style.transform =
          Math.abs(sx - 1) < 0.001 && Math.abs(sy - 1) < 0.001
            ? ""
            : "scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
      },
      { k: 265, c: 17.5, epsV: 0.1, epsU: 0.45 }
    );
    widthSp.setConfig([265, 340], [17.5, 16.5]);

    function measureAndSpring(instant) {
      var prevW = el.style.width;
      el.style.width = "auto";
      var targetW = Math.ceil(el.getBoundingClientRect().width) + 2;
      el.style.width = prevW;
      widthSp.set([targetW, 1], !!instant);
      if (!instant) widthSp.impulse([0, 1.45]);
    }

    function setState(nextState, payload) {
      var p = payload || {};
      if (resetTimer) { clearTimeout(resetTimer); resetTimer = 0; }
      state = nextState;
      el.dataset.state = nextState;

      if (nextState === "idle") {
        inner.innerHTML =
          '<span class="dv-island-dot"></span>' +
          "<span>" + (p.text || options.idleText || "所有改动已同步") + "</span>";
      } else if (nextState === "action") {
        inner.innerHTML =
          '<span class="dv-island-dot"></span>' +
          "<span>" + (p.text || "有未保存更改") + "</span>" +
          '<span class="dv-island-actions">' +
            '<button type="button" class="dv-island-btn" data-island-cancel>' + (p.cancelLabel || "撤销") + "</button>" +
            '<button type="button" class="dv-island-btn is-primary" data-island-confirm>' + (p.confirmLabel || "保存") + "</button>" +
          "</span>";
        var cancelBtn = inner.querySelector("[data-island-cancel]");
        var confirmBtn = inner.querySelector("[data-island-confirm]");
        if (cancelBtn) {
          attachPressBloom(cancelBtn, { squashScale: 0.88, bloomImpulse: 2.6, haloScale: 0.45 });
          cancelBtn.addEventListener("click", function () {
            if (typeof p.onCancel === "function") p.onCancel();
            else setState("idle");
          });
        }
        if (confirmBtn) {
          attachPressBloom(confirmBtn, { squashScale: 0.88, bloomImpulse: 2.8, haloScale: 0.45 });
          confirmBtn.addEventListener("click", function () {
            if (typeof p.onConfirm === "function") p.onConfirm();
            else {
              setState("busy", { text: "正在保存…" });
              setTimeout(function () { setState("done", { text: "已保存" }); }, 650);
            }
          });
        }
      } else if (nextState === "busy") {
        inner.innerHTML =
          '<span class="dv-island-spinner"></span>' +
          "<span>" + (p.text || "处理中…") + "</span>";
      } else if (nextState === "done") {
        inner.innerHTML =
          '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 8.4 6.5 11.7 12.8 4.8"/></svg>' +
          "<span>" + (p.text || "操作完成") + "</span>";
        spawnBloomHalo(el, 0.28);
        resetTimer = setTimeout(function () {
          setState("idle");
        }, p.holdMs || 1500);
      }

      measureAndSpring(false);
    }

    setState("idle");
    measureAndSpring(true);

    return {
      setState: setState,
      getState: function () { return state; }
    };
  }

  /* --------------------------------------------------------------------------
     15. Hold-to-Confirm Danger Button (Signature · Liquid Charge + Tension)
     -------------------------------------------------------------------------- */
  function initHoldConfirm(btn, opts) {
    if (!btn) return null;
    var options = opts || {};
    var duration = Number(options.duration || btn.dataset.duration || 800);
    var fill = btn.querySelector(".dv-hold-fill");
    var label = btn.querySelector("[data-hold-label]");
    var defaultText = label ? label.textContent : "";
    var holdText = options.holdText || btn.dataset.holdText || "继续按住确认…";
    var doneText = options.doneText || btn.dataset.doneText || "已执行";

    var progress = 0;
    var holding = false;
    var confirmed = false;
    var raf = 0;
    var last = 0;
    var resetTimer = 0;

    function paint(prog, scale, shakeX) {
      if (fill) fill.style.transform = "scaleX(" + clamp(prog, 0, 1).toFixed(4) + ")";
      if (Math.abs(scale - 1) < 0.001 && Math.abs(shakeX) < 0.02) {
        btn.style.transform = "";
      } else {
        btn.style.transform =
          "translate3d(" + shakeX.toFixed(2) + "px,0,0) scale(" + scale.toFixed(4) + ")";
      }
    }

    function tick(now) {
      raf = 0;
      var dt = Math.min((now - last) / 1000 || 1 / 60, 1 / 30);
      last = now;

      if (holding && !confirmed) {
        progress = Math.min(1, progress + (dt * 1000) / duration);
        /* Subtle mechanical tension tremor above 45% charge */
        var tremor = progress > 0.45 && !isMotionMuted()
          ? Math.sin(now * 0.065) * (progress - 0.45) * 2.4
          : 0;
        paint(progress, 1 - progress * 0.045, tremor);

        if (progress >= 1) {
          confirmed = true;
          holding = false;
          btn.classList.remove("is-holding");
          btn.classList.add("is-confirmed");
          if (label) label.textContent = doneText;
          paint(1, 1.05, 0);
          setTimeout(function () { paint(0, 1, 0); }, 140);
          if (typeof options.onConfirm === "function") options.onConfirm(btn);
          btn.dispatchEvent(new CustomEvent("dv:confirm", { bubbles: true }));
          resetTimer = setTimeout(function () {
            confirmed = false;
            progress = 0;
            btn.classList.remove("is-confirmed");
            if (label) label.textContent = defaultText;
            paint(0, 1, 0);
          }, options.resetMs || 1600);
          return;
        }
        raf = requestAnimationFrame(tick);
      } else if (!holding && progress > 0 && !confirmed) {
        /* Springy fast drain back to 0 on early release */
        progress = Math.max(0, progress - dt * 3.6);
        paint(progress, 1, 0);
        if (progress > 0.002) {
          raf = requestAnimationFrame(tick);
        } else {
          progress = 0;
          paint(0, 1, 0);
        }
      }
    }

    function startHold() {
      if (confirmed || btn.disabled) return;
      if (resetTimer) { clearTimeout(resetTimer); resetTimer = 0; }
      holding = true;
      btn.classList.add("is-holding");
      if (label) label.textContent = holdText;
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }

    function cancelHold() {
      if (!holding) return;
      holding = false;
      btn.classList.remove("is-holding");
      if (!confirmed && label) label.textContent = defaultText;
      if (!raf && progress > 0) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    }

    btn.addEventListener("pointerdown", function (ev) {
      if (ev.button !== 0) return;
      startHold();
    });
    global.addEventListener("pointerup", cancelHold);
    btn.addEventListener("pointerleave", cancelHold);
    btn.addEventListener("pointercancel", cancelHold);
    btn.addEventListener("keydown", function (ev) {
      if ((ev.key === " " || ev.key === "Enter") && !ev.repeat) {
        ev.preventDefault();
        startHold();
      }
    });
    btn.addEventListener("keyup", function (ev) {
      if (ev.key === " " || ev.key === "Enter") cancelHold();
    });

    return { cancel: cancelHold };
  }

  /* --------------------------------------------------------------------------
     16. Cmd+K Spring Command Palette (Block · Fuzzy Search + Keyboard Nav)
     -------------------------------------------------------------------------- */
  function initCommandPalette(opts) {
    var options = opts || {};
    var commands = options.commands || [];

    var backdrop = document.createElement("div");
    backdrop.className = "dv-cmdk-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-label", options.label || "命令面板");
    backdrop.innerHTML =
      '<div class="dv-cmdk-dialog">' +
        '<div class="dv-cmdk-head">' +
          '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><circle cx="7.2" cy="7.2" r="4.6"/><path d="m10.8 10.8 3 3"/></svg>' +
          '<input type="text" class="dv-cmdk-input" placeholder="' + (options.placeholder || "输入命令或切换主题…") + '">' +
          '<span class="dv-cmdk-kbd">Esc</span>' +
        "</div>" +
        '<div class="dv-cmdk-list" role="listbox"></div>' +
      "</div>";
    document.body.appendChild(backdrop);

    var dialog = backdrop.querySelector(".dv-cmdk-dialog");
    var input = backdrop.querySelector(".dv-cmdk-input");
    var listEl = backdrop.querySelector(".dv-cmdk-list");
    var isOpen = false;
    var activeIdx = 0;
    var filtered = [];

    var sp = createSpring(
      [0],
      function (v) {
        var p = v[0];
        var sc = 0.94 + p * 0.06;
        var ty = (1 - p) * -14;
        dialog.style.transform = "translate3d(0," + ty.toFixed(2) + "px,0) scale(" + sc.toFixed(4) + ")";
        dialog.style.opacity = String(clamp(p * 1.25, 0, 1).toFixed(3));
      },
      { k: 380, c: 26, epsV: 0.002, epsU: 0.01 }
    );
    sp.set([0], true);

    function renderList(q) {
      var kw = (q || "").trim().toLowerCase();
      filtered = commands.filter(function (c) {
        if (!kw) return true;
        return (
          (c.title && c.title.toLowerCase().indexOf(kw) !== -1) ||
          (c.group && c.group.toLowerCase().indexOf(kw) !== -1) ||
          (c.keywords && c.keywords.toLowerCase().indexOf(kw) !== -1)
        );
      });
      activeIdx = Math.min(activeIdx, Math.max(0, filtered.length - 1));
      listEl.innerHTML = "";
      if (!filtered.length) {
        listEl.innerHTML = '<div class="dv-cmdk-empty">没有匹配的命令</div>';
        return;
      }
      filtered.forEach(function (cmd, idx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "dv-cmdk-item" + (idx === activeIdx ? " is-active" : "");
        btn.setAttribute("role", "option");
        btn.innerHTML =
          '<span>' + cmd.title + (cmd.group ? '<span class="dv-cmdk-item-group">' + cmd.group + "</span>" : "") + "</span>" +
          (cmd.shortcut ? '<span class="dv-cmdk-kbd">' + cmd.shortcut + "</span>" : "");
        btn.addEventListener("pointerenter", function () {
          activeIdx = idx;
          syncHighlight();
        });
        btn.addEventListener("click", function () {
          close();
          if (typeof cmd.action === "function") cmd.action();
        });
        listEl.appendChild(btn);
      });
    }

    function syncHighlight() {
      var rows = listEl.querySelectorAll(".dv-cmdk-item");
      rows.forEach(function (r, idx) {
        r.classList.toggle("is-active", idx === activeIdx);
        if (idx === activeIdx) r.scrollIntoView({ block: "nearest" });
      });
    }

    function open() {
      isOpen = true;
      backdrop.classList.add("is-open");
      input.value = "";
      activeIdx = 0;
      renderList("");
      sp.set([1]);
      setTimeout(function () { input.focus(); }, 20);
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      backdrop.classList.remove("is-open");
      sp.set([0]);
    }

    backdrop.addEventListener("click", function (ev) {
      if (ev.target === backdrop) close();
    });

    input.addEventListener("input", function () {
      activeIdx = 0;
      renderList(input.value);
    });

    input.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") {
        ev.preventDefault();
        close();
      } else if (ev.key === "ArrowDown") {
        ev.preventDefault();
        if (filtered.length) {
          activeIdx = (activeIdx + 1) % filtered.length;
          syncHighlight();
        }
      } else if (ev.key === "ArrowUp") {
        ev.preventDefault();
        if (filtered.length) {
          activeIdx = (activeIdx - 1 + filtered.length) % filtered.length;
          syncHighlight();
        }
      } else if (ev.key === "Enter") {
        ev.preventDefault();
        var item = filtered[activeIdx];
        if (item) {
          close();
          if (typeof item.action === "function") item.action();
        }
      }
    });

    if (options.bindShortcut !== false) {
      document.addEventListener("keydown", function (ev) {
        if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === "k") {
          ev.preventDefault();
          if (isOpen) close();
          else open();
        }
      });
    }

    return {
      open: open,
      close: close,
      setCommands: function (next) { commands = next || []; }
    };
  }

  /* --------------------------------------------------------------------------
     17. Stackable Spring Toast Queue (Block · Sonner-style Stack & Expand)
     -------------------------------------------------------------------------- */
  var toastStackEl = null;
  var toastItems = [];
  var toastExpanded = false;

  function ensureToastStack() {
    if (toastStackEl && toastStackEl.isConnected) return toastStackEl;
    toastStackEl = document.createElement("div");
    toastStackEl.className = "dv-toast-stack";
    toastStackEl.setAttribute("aria-live", "polite");
    toastStackEl.addEventListener("pointerenter", function () {
      toastExpanded = true;
      layoutToasts();
    });
    toastStackEl.addEventListener("pointerleave", function () {
      toastExpanded = false;
      layoutToasts();
    });
    document.body.appendChild(toastStackEl);
    return toastStackEl;
  }

  function layoutToasts() {
    var offsetY = 0;
    for (var i = 0; i < toastItems.length; i++) {
      var item = toastItems[i];
      var el = item.el;
      el.style.zIndex = String(100 - i);
      if (toastExpanded) {
        item.sp.set([0, -offsetY, 1, 1]);
        offsetY += (el.offsetHeight || 58) + 8;
      } else {
        var y = i * -11;
        var s = Math.max(0.84, 1 - i * 0.055);
        var op = i > 3 ? 0 : Math.max(0.45, 1 - i * 0.18);
        item.sp.set([0, y, s, op]);
      }
    }
  }

  function removeToast(item) {
    var idx = toastItems.indexOf(item);
    if (idx === -1) return;
    if (item.timer) clearTimeout(item.timer);
    toastItems.splice(idx, 1);
    item.el.style.pointerEvents = "none";
    item.sp.setConfig([320, 320, 340, 340], [22, 22, 22, 24]);
    item.sp.set([28, item.sp.v[1], 0.92, 0]);
    layoutToasts();
    setTimeout(function () {
      item.sp.stop();
      if (item.el.parentNode) item.el.parentNode.removeChild(item.el);
    }, 320);
  }

  function pushToast(opts) {
    var o = typeof opts === "string" ? { title: opts } : (opts || {});
    var stack = ensureToastStack();
    var el = document.createElement("div");
    el.className = "dv-toast";
    el.dataset.tone = o.tone || "info";
    el.style.transition = "none";

    el.innerHTML =
      '<div class="dv-toast-body">' +
        '<span class="dv-toast-dot"></span>' +
        '<div><div class="dv-toast-title">' + (o.title || "通知") + "</div>" +
        (o.desc ? '<div class="dv-toast-desc">' + o.desc + "</div>" : "") + "</div>" +
      "</div>" +
      '<div class="dv-toast-actions">' +
        (o.actionLabel ? '<button type="button" class="dv-toast-act">' + o.actionLabel + "</button>" : "") +
        '<button type="button" class="dv-toast-close" aria-label="关闭">×</button>' +
      "</div>";

    var itemSp = createSpring(
      [0, 26, 0.9, 0],
      function (v) {
        el.style.transform =
          "translate3d(" + v[0].toFixed(2) + "px," + v[1].toFixed(2) + "px,0) scale(" + v[2].toFixed(4) + ")";
        el.style.opacity = clamp(v[3], 0, 1).toFixed(3);
      },
      { k: 275, c: 17.5, epsV: 0.03, epsU: 0.15 }
    );
    itemSp.setConfig([280, 275, 330, 300], [19, 17.5, 18.5, 22]);
    itemSp.snap([0, 26, 0.9, 0]);

    var item = { el: el, timer: 0, sp: itemSp };
    var actBtn = el.querySelector(".dv-toast-act");
    var closeBtn = el.querySelector(".dv-toast-close");
    if (actBtn) {
      attachPressBloom(actBtn, { squashScale: 0.88, bloomImpulse: 2.6, haloScale: 0.45 });
      actBtn.addEventListener("click", function () {
        if (typeof o.onAction === "function") o.onAction();
        removeToast(item);
      });
    }
    if (closeBtn) {
      attachPressBloom(closeBtn, { squashScale: 0.84, bloomImpulse: 3.0, haloScale: 0.65 });
      closeBtn.addEventListener("click", function () {
        removeToast(item);
      });
    }

    stack.appendChild(el);
    toastItems.unshift(item);
    while (toastItems.length > 4) removeToast(toastItems[toastItems.length - 1]);

    requestAnimationFrame(function () {
      layoutToasts();
      itemSp.impulse([0, -90, 1.1, 0]);
    });

    if (o.duration !== 0) {
      item.timer = setTimeout(function () { removeToast(item); }, o.duration || 3600);
    }
    return { dismiss: function () { removeToast(item); } };
  }

  /* --------------------------------------------------------------------------
     18. Spring Custom Select (5-Stage Trigger Bloom + Slot Roll + Menu Aftershock)
     -------------------------------------------------------------------------- */
  function initSpringSelect(container, opts) {
    if (!container) return null;
    var options = opts || {};
    var trigger = container.querySelector(".dv-select-trigger");
    var valueEl = container.querySelector("[data-select-value]");
    var menu = container.querySelector(".dv-select-menu");
    var optionEls = Array.prototype.slice.call(container.querySelectorAll(".dv-select-option"));
    if (!trigger || !menu || !optionEls.length) return null;

    var isOpen = false;
    var focusIdx = 0;

    attachPressBloom(trigger, { squashScale: 0.94, bloomImpulse: 1.85, haloScale: 0.32 });

    var sp = createSpring(
      [0],
      function (v) {
        var p = v[0];
        var sy = 0.86 + p * 0.14;
        var sx = 0.96 + clamp(p, 0, 1.08) * 0.04;
        var ty = (1 - p) * -8;
        menu.style.transform =
          "translate3d(0," + ty.toFixed(2) + "px,0) scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
        menu.style.opacity = String(clamp(p * 1.35, 0, 1).toFixed(3));
      },
      { k: 290, c: 17.5, epsV: 0.002, epsU: 0.015 }
    );
    sp.set([0], true);

    function open() {
      isOpen = true;
      container.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      sp.set([1]);
    }

    function close() {
      if (!isOpen) return;
      isOpen = false;
      container.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
      sp.set([0]);
    }

    function selectOption(optEl, emit) {
      if (!optEl) return;
      var prevIdx = focusIdx;
      optionEls.forEach(function (o, idx) {
        var sel = o === optEl;
        o.setAttribute("aria-selected", sel ? "true" : "false");
        if (sel) focusIdx = idx;
      });
      var cleanLabel = optEl.textContent.trim();
      if (valueEl) {
        rollTextSlot(valueEl, cleanLabel, emit === false ? 0 : (focusIdx >= prevIdx ? 1 : -1));
      }
      if (emit !== false) {
        nudgeNeighbors(optEl, optionEls, { axis: "y", power: 56, activePop: 1.1 });
        spawnBloomHalo(trigger, 0.28);
      }
      close();
      if (emit !== false) {
        var val = optEl.dataset.value || cleanLabel;
        if (typeof options.onChange === "function") options.onChange(val, cleanLabel);
        container.dispatchEvent(
          new CustomEvent("dv:change", { bubbles: true, detail: { value: val, label: cleanLabel } })
        );
      }
    }

    trigger.addEventListener("click", function () {
      if (isOpen) close();
      else open();
    });

    trigger.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") { close(); return; }
      if (ev.key === "ArrowDown") {
        ev.preventDefault();
        if (!isOpen) open();
        else {
          focusIdx = (focusIdx + 1) % optionEls.length;
          optionEls.forEach(function (o, i) { o.classList.toggle("is-focused", i === focusIdx); });
        }
      } else if (ev.key === "ArrowUp") {
        ev.preventDefault();
        if (isOpen) {
          focusIdx = (focusIdx - 1 + optionEls.length) % optionEls.length;
          optionEls.forEach(function (o, i) { o.classList.toggle("is-focused", i === focusIdx); });
        }
      } else if (ev.key === "Enter" && isOpen) {
        ev.preventDefault();
        selectOption(optionEls[focusIdx], true);
      }
    });

    optionEls.forEach(function (o) {
      o.addEventListener("click", function () { selectOption(o, true); });
    });

    document.addEventListener("pointerdown", function (ev) {
      if (isOpen && !container.contains(ev.target)) close();
    });

    return {
      close: close,
      setValue: function (val) {
        var found = optionEls.find(function (o) { return o.dataset.value === val; });
        if (found) selectOption(found, false);
      }
    };
  }

  /* --------------------------------------------------------------------------
     19. Rubber-Band Value Slider (Overdrag Elasticity + Live Bubble + Keyboard)
     -------------------------------------------------------------------------- */
  function initRubberSlider(container, opts) {
    if (!container) return null;
    var options = opts || {};
    var track = container.querySelector(".dv-slider-track");
    var fill = container.querySelector(".dv-slider-fill");
    var bubble = container.querySelector(".dv-slider-bubble");
    if (!track || !fill) return null;

    var min = options.min !== undefined ? options.min : Number(container.dataset.min || 0);
    var max = options.max !== undefined ? options.max : Number(container.dataset.max || 100);
    var step = options.step !== undefined ? options.step : Number(container.dataset.step || 1);
    var value = clamp(
      options.value !== undefined ? options.value : Number(container.dataset.value || 50),
      min,
      max
    );

    /* Spring channels: [stretchScaleX, shiftX, scaleY] for rubber-band overdrag */
    var elasticSp = createSpring(
      [1, 0, 1],
      function (v) {
        if (Math.abs(v[0] - 1) < 0.001 && Math.abs(v[1]) < 0.05 && Math.abs(v[2] - 1) < 0.001) {
          track.style.transform = "";
        } else {
          track.style.transform =
            "translate3d(" + v[1].toFixed(2) + "px,0,0) scale(" + v[0].toFixed(4) + "," + v[2].toFixed(4) + ")";
        }
      },
      { k: 340, c: 22, epsV: 0.002, epsU: 0.01 }
    );

    function syncVisual(emit) {
      var ratio = (value - min) / Math.max(1e-6, max - min);
      var pct = (ratio * 100).toFixed(2) + "%";
      fill.style.width = pct;
      container.setAttribute("aria-valuenow", String(value));
      container.dataset.value = String(value);
      if (bubble) {
        bubble.textContent = String(value) + (options.unit || container.dataset.unit || "");
        bubble.style.left = pct;
      }
      if (emit) {
        if (typeof options.onChange === "function") options.onChange(value);
        container.dispatchEvent(new CustomEvent("dv:change", { bubbles: true, detail: { value: value } }));
      }
    }

    function updateFromPointer(clientX) {
      var rect = track.getBoundingClientRect();
      if (!rect.width) return;
      var raw = (clientX - rect.left) / rect.width;
      var over = raw < 0 ? raw : raw > 1 ? raw - 1 : 0;

      if (over !== 0 && !isMotionMuted()) {
        var damped = (over * 0.35) / (1 + Math.abs(over * 0.35) / 0.28);
        var sx = 1 + Math.abs(damped) * 0.45;
        var sy = 1 / Math.sqrt(sx);
        var shift = damped * 28;
        track.style.transformOrigin = over < 0 ? "100% 50%" : "0% 50%";
        elasticSp.set([sx, shift, sy], true);
      } else {
        elasticSp.set([1, 0, 1], false);
      }

      var clampedRatio = clamp(raw, 0, 1);
      var stepped = Math.round((min + clampedRatio * (max - min)) / step) * step;
      var next = clamp(Number(stepped.toFixed(4)), min, max);
      if (next !== value) {
        value = next;
        syncVisual(true);
      }
    }

    var dragging = false;

    container.addEventListener("pointerdown", function (ev) {
      if (ev.button !== 0) return;
      dragging = true;
      container.classList.add("is-dragging");
      if (container.setPointerCapture) container.setPointerCapture(ev.pointerId);
      updateFromPointer(ev.clientX);
    });

    container.addEventListener("pointermove", function (ev) {
      if (!dragging) return;
      updateFromPointer(ev.clientX);
    });

    function endDrag(ev) {
      if (!dragging) return;
      dragging = false;
      container.classList.remove("is-dragging");
      if (ev && container.hasPointerCapture && container.hasPointerCapture(ev.pointerId)) {
        container.releasePointerCapture(ev.pointerId);
      }
      elasticSp.set([1, 0, 1], false);
    }

    container.addEventListener("pointerup", endDrag);
    container.addEventListener("pointercancel", endDrag);

    container.addEventListener("keydown", function (ev) {
      var next = value;
      if (ev.key === "ArrowRight" || ev.key === "ArrowUp") next = clamp(value + step, min, max);
      else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") next = clamp(value - step, min, max);
      else if (ev.key === "Home") next = min;
      else if (ev.key === "End") next = max;
      else return;
      ev.preventDefault();
      if (next !== value) {
        value = next;
        syncVisual(true);
      }
    });

    container.setAttribute("role", "slider");
    container.setAttribute("tabindex", "0");
    container.setAttribute("aria-valuemin", String(min));
    container.setAttribute("aria-valuemax", String(max));
    syncVisual(false);

    return {
      setValue: function (v) { value = clamp(Number(v) || min, min, max); syncVisual(false); },
      getValue: function () { return value; }
    };
  }

  /* --------------------------------------------------------------------------
     20. Spring Tag Input (Multi-Tag Chip Entry & Removal)
     -------------------------------------------------------------------------- */
  function initTagInput(container, opts) {
    if (!container) return null;
    var options = opts || {};
    var input = container.querySelector(".dv-tags-input");
    if (!input) return null;

    var tags = (options.initial || []).slice();

    function emit() {
      if (typeof options.onChange === "function") options.onChange(tags.slice());
      container.dispatchEvent(new CustomEvent("dv:change", { bubbles: true, detail: { tags: tags.slice() } }));
    }

    function renderChips() {
      container.querySelectorAll(".dv-tag-chip").forEach(function (c) { c.remove(); });
      tags.forEach(function (tag) {
        var chip = document.createElement("span");
        chip.className = "dv-tag-chip";
        chip.innerHTML =
          "<span>" + tag + "</span>" +
          '<button type="button" class="dv-tag-remove" aria-label="移除 ' + tag + '">×</button>';
        chip.querySelector(".dv-tag-remove").addEventListener("click", function (ev) {
          ev.stopPropagation();
          tags = tags.filter(function (t) { return t !== tag; });
          renderChips();
          emit();
        });
        container.insertBefore(chip, input);
      });
    }

    function addTag(raw) {
      var clean = String(raw || "").trim();
      if (!clean || tags.indexOf(clean) !== -1) return;
      tags.push(clean);
      renderChips();
      emit();
    }

    container.addEventListener("click", function () { input.focus(); });

    input.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter" || ev.key === ",") {
        ev.preventDefault();
        addTag(input.value.replace(/,/g, ""));
        input.value = "";
      } else if (ev.key === "Backspace" && !input.value && tags.length) {
        tags.pop();
        renderChips();
        emit();
      }
    });

    renderChips();
    return {
      add: addTag,
      getTags: function () { return tags.slice(); }
    };
  }

  /* --------------------------------------------------------------------------
     21. Spring Accordion Group (Single/Multi Expand + Morphing +/- Icon)
     -------------------------------------------------------------------------- */
  function initAccordion(container, opts) {
    if (!container) return null;
    var options = opts || {};
    var single = options.single !== false;
    var items = Array.prototype.slice.call(container.querySelectorAll(".dv-acc-item"));
    var pmApis = new WeakMap();

    items.forEach(function (item) {
      var trigger = item.querySelector(".dv-acc-trigger");
      var pmIcon = item.querySelector(".dv-pm-btn");
      if (!trigger) return;
      if (pmIcon) {
        pmIcon.setAttribute("aria-expanded", item.classList.contains("is-open") ? "true" : "false");
        pmApis.set(item, initPlusMinus(pmIcon));
      }

      trigger.addEventListener("pointerdown", function (ev) {
        if (ev.button !== 0 || isMotionMuted()) return;
        var sp = getNeighborSpring(item);
        sp.set([0, 0, 0.982]);
      });
      function relaxItem() {
        var sp = neighborSpringMap.get(item);
        if (sp) sp.set([0, 0, 1]);
      }
      trigger.addEventListener("pointerleave", relaxItem);
      trigger.addEventListener("pointercancel", relaxItem);

      trigger.addEventListener("click", function () {
        var willOpen = !item.classList.contains("is-open");
        if (single && willOpen) {
          items.forEach(function (other) {
            if (other !== item && other.classList.contains("is-open")) {
              other.classList.remove("is-open");
              var t = other.querySelector(".dv-acc-trigger");
              if (t) t.setAttribute("aria-expanded", "false");
              var api = pmApis.get(other);
              if (api) api.setExpanded(false);
            }
          });
        }
        item.classList.toggle("is-open", willOpen);
        trigger.setAttribute("aria-expanded", willOpen ? "true" : "false");
        var curApi = pmApis.get(item);
        if (curApi) curApi.setExpanded(willOpen);
        nudgeNeighbors(item, items, { axis: "y", power: willOpen ? 92 : -58, activePop: 0.45 });
      });
    });

    return { items: items };
  }


  /* ========================================================================
     49. Heart Burst Button (confetti | balloon | starburst)
     ======================================================================== */
  var HEART_PATH = "M60 94 C58 94 12 63 12 34 C12 16 26 6 40 6 C50 6 57 12 60 19 C63 12 70 6 80 6 C94 6 108 16 108 34 C108 63 62 94 60 94 Z";
  var BM_PATH = "M7 -4 L7 122 Q7 128 13 125 L43 109 Q46 107.5 49 109 L79 125 Q85 128 85 122 L85 -4 Z";
  var STAR_PATH = "M12 1 C13 8 16 11 23 12 C16 13 13 16 12 23 C11 16 8 13 1 12 C8 11 11 8 12 1 Z";

  function buildHeartInner(variant) {
    var fx = "";
    if (variant === "confetti") {
      fx = '<span class="dv-hb-ring" aria-hidden="true"></span>' +
        '<span class="dv-hb-dot" style="--c:#FF4F82;--tx:0px;--ty:-34px;--d:60ms"></span>' +
        '<span class="dv-hb-dot" style="--c:#FF4F82;--tx:30px;--ty:18px;--d:60ms"></span>' +
        '<span class="dv-hb-dot" style="--c:#FF4F82;--tx:-30px;--ty:18px;--d:60ms"></span>' +
        '<span class="dv-hb-dot" style="--c:#5EC96B;--tx:-26px;--ty:-28px;--d:120ms"></span>' +
        '<span class="dv-hb-dot" style="--c:#5EC96B;--tx:26px;--ty:-28px;--d:120ms"></span>' +
        '<span class="dv-hb-dot" style="--c:#F7D154;--tx:-34px;--ty:6px;--d:130ms"></span>' +
        '<span class="dv-hb-dot" style="--c:#F7D154;--tx:34px;--ty:6px;--d:130ms"></span>' +
        '<span class="dv-hb-dot" style="--c:#5BB7F5;--tx:0px;--ty:34px;--d:160ms"></span>';
    } else if (variant === "balloon") {
      var miniSvg = '<svg viewBox="0 0 120 104"><path d="' + HEART_PATH + '"/></svg>';
      fx = '<span class="dv-hb-mini" style="--x0:-6px;--x1:-22px;--x2:-30px;--x3:-26px;--r:-12deg;--d:220ms">' + miniSvg + '</span>' +
        '<span class="dv-hb-mini" style="--x0:6px;--x1:24px;--x2:32px;--x3:28px;--r:12deg;--d:260ms">' + miniSvg + '</span>' +
        '<span class="dv-hb-mini" style="--x0:-2px;--x1:-16px;--x2:-10px;--x3:-16px;--r:-10deg;--d:340ms">' + miniSvg + '</span>' +
        '<span class="dv-hb-mini" style="--x0:4px;--x1:16px;--x2:10px;--x3:16px;--r:10deg;--d:380ms">' + miniSvg + '</span>';
    } else if (variant === "starburst") {
      fx = '<div class="dv-hb-cross" aria-hidden="true">' +
        '<span class="dv-hb-cline" style="--a:45deg"></span><span class="dv-hb-cline" style="--a:135deg"></span>' +
        '<span class="dv-hb-cline" style="--a:225deg"></span><span class="dv-hb-cline" style="--a:315deg"></span></div>' +
        '<div class="dv-hb-rays" aria-hidden="true">' +
        '<span class="dv-hb-ray" style="--a:0deg"></span><span class="dv-hb-ray" style="--a:45deg"></span>' +
        '<span class="dv-hb-ray" style="--a:90deg"></span><span class="dv-hb-ray" style="--a:135deg"></span>' +
        '<span class="dv-hb-ray" style="--a:180deg"></span><span class="dv-hb-ray" style="--a:225deg"></span>' +
        '<span class="dv-hb-ray" style="--a:270deg"></span><span class="dv-hb-ray" style="--a:315deg"></span></div>';
    }
    var ripple = variant === "balloon" ? '<path class="dv-hb-hripple" d="' + HEART_PATH + '"/>' : "";
    return '<div class="dv-hb-mount">' + fx +
      '<div class="dv-hb-svg-wrap"><svg class="dv-hb-svg" viewBox="0 0 120 104" aria-hidden="true">' +
      ripple + '<path class="dv-hb-outline" d="' + HEART_PATH + '"/><path class="dv-hb-solid" d="' + HEART_PATH + '"/>' +
      '</svg></div></div>';
  }

  function initHeartBurst(el, opts) {
    if (!el || el.__dvHeartBound) return null;
    el.__dvHeartBound = true;
    var variant = (opts && opts.variant) || el.getAttribute("data-dv-heart-burst") || "confetti";
    el.setAttribute("data-dv-heart-burst", variant);
    if (!el.classList.contains("dv-heart-btn")) el.classList.add("dv-heart-btn");
    var color = (opts && opts.color) || el.getAttribute("data-color");
    if (color) el.style.setProperty("--dv-hb-ink", color);
    el.innerHTML = buildHeartInner(variant);
    var active = el.getAttribute("aria-pressed") === "true";
    if (active) el.classList.add("is-active");
    var timer = null;

    function setActive(next, animate) {
      if (timer) { clearTimeout(timer); timer = null; }
      active = !!next;
      el.setAttribute("aria-pressed", active ? "true" : "false");
      el.classList.remove("is-anim");
      if (active) {
        if (animate !== false) {
          el.innerHTML = buildHeartInner(variant);
          void el.offsetWidth;
          el.classList.add("is-active", "is-anim");
          timer = setTimeout(function () { el.classList.remove("is-anim"); timer = null; }, 1200);
        } else {
          el.classList.add("is-active");
        }
      } else {
        el.classList.remove("is-active");
      }
      if (opts && typeof opts.onChange === "function") opts.onChange(active, variant);
      el.dispatchEvent(new CustomEvent("dv:change", { bubbles: true, detail: { active: active, variant: variant } }));
    }

    el.addEventListener("click", function () { setActive(!active, true); });
    return { setActive: setActive, isActive: function () { return active; } };
  }

  /* ========================================================================
     50. Top-Anchored Bookmark Tab (cascade | slash | dash)
     ======================================================================== */
  function buildBookmarkInner(variant) {
    var outline = '<div class="dv-bm-wrap dv-bm-out-wrap"><svg class="dv-bm-svg" viewBox="0 0 92 134" aria-hidden="true"><path class="dv-bm-outline" d="' + BM_PATH + '"/></svg></div>';
    var mid = "";
    if (variant === "cascade") {
      mid = '<div class="dv-bm-layer dv-bm-gold"><svg viewBox="0 0 92 134"><path fill="#E8B931" stroke="#E8B931" stroke-width="7.5" stroke-linejoin="round" d="' + BM_PATH + '"/></svg></div>' +
        '<div class="dv-bm-layer dv-bm-orange"><svg viewBox="0 0 92 134"><path fill="#EB863D" stroke="#EB863D" stroke-width="7.5" stroke-linejoin="round" d="' + BM_PATH + '"/></svg></div>' +
        '<span class="dv-bm-star" style="--lx:13px;--ty:24px;--d:660ms"><svg viewBox="0 0 24 24"><path fill="#F7D154" d="' + STAR_PATH + '"/></svg></span>' +
        '<span class="dv-bm-star" style="--lx:55px;--ty:46px;--d:780ms"><svg viewBox="0 0 24 24"><path fill="#F7D154" d="' + STAR_PATH + '"/></svg></span>' +
        '<span class="dv-bm-star" style="--lx:56px;--ty:16px;--d:900ms"><svg viewBox="0 0 24 24"><path fill="#F7D154" d="' + STAR_PATH + '"/></svg></span>';
    } else if (variant === "slash") {
      mid = '<span class="dv-bm-arc dv-bm-arc-1"></span><span class="dv-bm-arc dv-bm-arc-2"></span><span class="dv-bm-arc dv-bm-arc-3"></span>';
    }
    var solid = '<div class="dv-bm-layer dv-bm-final"><svg viewBox="0 0 92 134"><path fill="var(--dv-bm-ink)" stroke="var(--dv-bm-ink)" stroke-width="7.5" stroke-linejoin="round" d="' + BM_PATH + '"/></svg></div>';
    return '<div class="dv-hb-mount">' + outline + mid + solid + '</div>';
  }

  function initBookmarkTab(el, opts) {
    if (!el || el.__dvBmBound) return null;
    el.__dvBmBound = true;
    var variant = (opts && opts.variant) || el.getAttribute("data-dv-bookmark-tab") || "cascade";
    el.setAttribute("data-dv-bookmark-tab", variant);
    if (!el.classList.contains("dv-bm-btn")) el.classList.add("dv-bm-btn");
    var color = (opts && opts.color) || el.getAttribute("data-color");
    if (color) el.style.setProperty("--dv-bm-ink", color);
    el.innerHTML = buildBookmarkInner(variant);
    var active = el.getAttribute("aria-pressed") === "true";
    if (active) el.classList.add("is-active");
    var timer = null;

    function setActive(next, animate) {
      if (timer) { clearTimeout(timer); timer = null; }
      active = !!next;
      el.setAttribute("aria-pressed", active ? "true" : "false");
      el.classList.remove("is-anim");
      if (active) {
        if (animate !== false) {
          el.innerHTML = buildBookmarkInner(variant);
          void el.offsetWidth;
          el.classList.add("is-active", "is-anim");
          timer = setTimeout(function () { el.classList.remove("is-anim"); timer = null; }, 1350);
        } else {
          el.classList.add("is-active");
        }
      } else {
        el.classList.remove("is-active");
      }
      if (opts && typeof opts.onChange === "function") opts.onChange(active, variant);
      el.dispatchEvent(new CustomEvent("dv:change", { bubbles: true, detail: { active: active, variant: variant } }));
    }

    el.addEventListener("click", function () { setActive(!active, true); });
    return { setActive: setActive, isActive: function () { return active; } };
  }

  /* ========================================================================
     51. Gouache Impasto Slider (real draggable palette-knife track)
     ======================================================================== */
  function initGouacheSlider(el, opts) {
    if (!el || el.__dvGSliderBound) return null;
    el.__dvGSliderBound = true;
    if (!el.classList.contains("dv-g-slider")) el.classList.add("dv-g-slider");
    var min = Number((opts && opts.min != null) ? opts.min : (el.getAttribute("data-min") || 0));
    var max = Number((opts && opts.max != null) ? opts.max : (el.getAttribute("data-max") || 100));
    var unit = (opts && opts.unit != null) ? opts.unit : (el.getAttribute("data-unit") || "%");
    var val = Number((opts && opts.value != null) ? opts.value : (el.getAttribute("data-value") || 62));

    el.setAttribute("role", "slider");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-valuemin", String(min));
    el.setAttribute("aria-valuemax", String(max));
    el.innerHTML = '<span class="dv-g-slider-bubble"></span>' +
      '<div class="dv-g-slider-track"><div class="dv-g-slider-fill"></div></div>' +
      '<span class="dv-g-slider-thumb" aria-hidden="true"></span>';
    var bubble = el.querySelector(".dv-g-slider-bubble");

    function setValue(next, silent) {
      val = Math.round(Math.max(min, Math.min(max, next)));
      var pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
      el.style.setProperty("--p", pct.toFixed(1) + "%");
      el.setAttribute("aria-valuenow", String(val));
      if (bubble) bubble.textContent = val + unit;
      if (!silent) {
        if (opts && typeof opts.onChange === "function") opts.onChange(val);
        el.dispatchEvent(new CustomEvent("dv:change", { bubbles: true, detail: { value: val } }));
      }
    }

    var lastX = null;
    var tiltTimer = null;
    function fromPointer(ev) {
      var rect = el.getBoundingClientRect();
      var ratio = rect.width > 0 ? (ev.clientX - rect.left) / rect.width : 0;
      if (lastX != null) {
        var dx = ev.clientX - lastX;
        var tilt = Math.max(-22, Math.min(22, dx * 1.6));
        el.style.setProperty("--tilt", tilt.toFixed(1) + "deg");
        if (tiltTimer) clearTimeout(tiltTimer);
        tiltTimer = setTimeout(function () { el.style.setProperty("--tilt", "0deg"); }, 120);
      }
      lastX = ev.clientX;
      setValue(min + ratio * (max - min), false);
    }

    el.addEventListener("pointerdown", function (ev) {
      el.classList.add("is-drag");
      lastX = ev.clientX;
      try { el.setPointerCapture(ev.pointerId); } catch (_) {}
      fromPointer(ev);
    });
    el.addEventListener("pointermove", function (ev) {
      if (!el.classList.contains("is-drag")) return;
      fromPointer(ev);
    });
    function endDrag() {
      el.classList.remove("is-drag");
      lastX = null;
      el.style.setProperty("--tilt", "0deg");
    }
    el.addEventListener("pointerup", endDrag);
    el.addEventListener("pointercancel", endDrag);
    el.addEventListener("keydown", function (ev) {
      var step = Math.max(1, Math.round((max - min) / 20));
      if (ev.key === "ArrowRight" || ev.key === "ArrowUp") { ev.preventDefault(); setValue(val + step, false); }
      else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") { ev.preventDefault(); setValue(val - step, false); }
    });

    setValue(val, true);
    return { setValue: function (v) { setValue(v, false); }, getValue: function () { return val; } };
  }

  /* ========================================================================
     52. Gouache Pigment Switch (droplet burst ON/OFF toggle)
     ======================================================================== */
  function initGouacheSwitch(el, opts) {
    if (!el || el.__dvGSwitchBound) return null;
    el.__dvGSwitchBound = true;
    if (!el.classList.contains("dv-g-switch")) el.classList.add("dv-g-switch");
    el.setAttribute("role", "switch");
    if (!el.querySelector(".dv-g-sw-knob")) {
      el.innerHTML = '<span class="dv-g-sw-tag is-on" aria-hidden="true">ON</span>' +
        '<span class="dv-g-sw-tag is-off" aria-hidden="true">OFF</span>' +
        '<span class="dv-g-sw-knob" aria-hidden="true"></span>';
    }
    var checked = el.getAttribute("aria-checked") === "true";

    function burst(isOn) {
      var sx = isOn ? "48px" : "16px";
      var cols = isOn ? ["#F5D491", "#4996CA", "#FEA182", "#FFFFFF"] : ["#E86A58", "#F5D491", "#4996CA", "#FFFFFF"];
      var dirs = [[-16, -20], [18, -16], [10, 20], [-14, 16], [22, 2]];
      dirs.forEach(function (d, i) {
        var dot = document.createElement("span");
        dot.className = "dv-g-sw-dab";
        dot.style.setProperty("--sx", sx);
        dot.style.setProperty("--dx", d[0] + "px");
        dot.style.setProperty("--dy", d[1] + "px");
        dot.style.setProperty("--sc", cols[i % cols.length]);
        el.appendChild(dot);
        setTimeout(function () { if (dot.parentNode) dot.parentNode.removeChild(dot); }, 450);
      });
    }

    function setChecked(next, silent) {
      checked = !!next;
      el.setAttribute("aria-checked", checked ? "true" : "false");
      if (!silent) {
        el.classList.remove("is-bump-r", "is-bump-l");
        void el.offsetWidth;
        el.classList.add(checked ? "is-bump-r" : "is-bump-l");
        setTimeout(function () { el.classList.remove("is-bump-r", "is-bump-l"); }, 340);
        burst(checked);
        if (opts && typeof opts.onChange === "function") opts.onChange(checked);
        el.dispatchEvent(new CustomEvent("dv:change", { bubbles: true, detail: { checked: checked } }));
      }
    }

    el.addEventListener("click", function () { setChecked(!checked, false); });
    setChecked(checked, true);
    return { setChecked: function (v) { setChecked(v, false); }, isChecked: function () { return checked; } };
  }

  /* ========================================================================
     53. Gouache Stamp Submit Button (wax seal confirmation)
     ======================================================================== */
  function initGouacheStamp(el, opts) {
    if (!el || el.__dvGStampBound) return null;
    el.__dvGStampBound = true;
    if (!el.classList.contains("dv-g-stamp-btn")) el.classList.add("dv-g-stamp-btn");
    var idleText = (opts && opts.idleLabel) || el.getAttribute("data-idle-label") || "盖章保存";
    var doneText = (opts && opts.doneLabel) || el.getAttribute("data-done-label") || "已落款保存";
    el.innerHTML = '<span class="dv-g-hammer" aria-hidden="true"></span>' +
      '<span class="dv-g-spark" style="--sx:-22px;--sy:-18px" aria-hidden="true"></span>' +
      '<span class="dv-g-spark" style="--sx:24px;--sy:-20px" aria-hidden="true"></span>' +
      '<span class="dv-g-spark" style="--sx:-20px;--sy:18px" aria-hidden="true"></span>' +
      '<span class="dv-g-spark" style="--sx:22px;--sy:16px" aria-hidden="true"></span>' +
      '<span class="dv-g-seal-dot" aria-hidden="true">G</span><span data-stamp-txt>' + idleText + '</span>';
    var dot = el.querySelector(".dv-g-seal-dot");
    var txt = el.querySelector("[data-stamp-txt]");
    var stamped = el.getAttribute("aria-pressed") === "true";

    function setStamped(next, silent) {
      stamped = !!next;
      el.classList.remove("is-hammer");
      el.classList.toggle("is-stamped", stamped);
      el.setAttribute("aria-pressed", stamped ? "true" : "false");
      if (stamped && !silent) {
        void el.offsetWidth;
        el.classList.add("is-hammer");
        setTimeout(function () { el.classList.remove("is-hammer"); }, 520);
      }
      if (dot) dot.textContent = stamped ? "✓" : "G";
      if (txt) txt.textContent = stamped ? doneText : idleText;
      if (!silent) {
        if (opts && typeof opts.onChange === "function") opts.onChange(stamped);
        el.dispatchEvent(new CustomEvent("dv:change", { bubbles: true, detail: { stamped: stamped } }));
      }
    }

    el.addEventListener("click", function () { setStamped(!stamped, false); });
    setStamped(stamped, true);
    return { setStamped: function (v) { setStamped(v, false); }, reset: function () { setStamped(false, true); } };
  }

  /* ========================================================================
     54. Gouache Corner-Fold Bookmark Card
     ======================================================================== */
  function initGouacheFold(el, opts) {
    if (!el || el.__dvGFoldBound) return null;
    el.__dvGFoldBound = true;
    if (!el.classList.contains("dv-g-fold-card")) el.classList.add("dv-g-fold-card");
    var folded = el.classList.contains("is-folded") || el.getAttribute("aria-pressed") === "true";
    if (!el.querySelector(".dv-g-fold-flap")) {
      var flap = document.createElement("span");
      flap.className = "dv-g-fold-flap";
      flap.setAttribute("aria-hidden", "true");
      el.appendChild(flap);
    }
    if (!el.querySelector(".dv-g-fold-pin")) {
      var pin = document.createElement("span");
      pin.className = "dv-g-fold-pin";
      pin.setAttribute("aria-hidden", "true");
      el.appendChild(pin);
    }

    function setFolded(next, silent) {
      folded = !!next;
      el.classList.toggle("is-folded", folded);
      el.setAttribute("aria-pressed", folded ? "true" : "false");
      if (!silent) {
        if (opts && typeof opts.onChange === "function") opts.onChange(folded);
        el.dispatchEvent(new CustomEvent("dv:change", { bubbles: true, detail: { folded: folded } }));
      }
    }

    el.addEventListener("click", function () { setFolded(!folded, false); });
    setFolded(folded, true);
    return { setFolded: function (v) { setFolded(v, false); }, isFolded: function () { return folded; } };
  }

  /* ========================================================================
     55. Gouache Segmented Tabs (elastic sliding cerulean pill)
     ======================================================================== */
  function initGouacheTabs(el, opts) {
    if (!el || el.__dvGTabsBound) return null;
    el.__dvGTabsBound = true;
    if (!el.classList.contains("dv-g-tabs")) el.classList.add("dv-g-tabs");
    el.setAttribute("role", "tablist");
    var tabs = Array.prototype.slice.call(el.querySelectorAll(".dv-g-tab"));
    if (!tabs.length) return null;
    var pill = el.querySelector(".dv-g-tabs-pill");
    if (!pill) {
      pill = document.createElement("span");
      pill.className = "dv-g-tabs-pill";
      pill.setAttribute("aria-hidden", "true");
      el.insertBefore(pill, el.firstChild);
    }
    var activeIdx = Math.max(0, tabs.findIndex(function (t) { return t.getAttribute("aria-selected") === "true"; }));

    function syncPill() {
      var cur = tabs[activeIdx];
      if (!cur) return;
      pill.style.width = cur.offsetWidth + "px";
      pill.style.transform = "translateX(" + (cur.offsetLeft - 3) + "px)";
    }

    function select(idx, silent) {
      activeIdx = Math.max(0, Math.min(tabs.length - 1, idx));
      tabs.forEach(function (t, i) { t.setAttribute("aria-selected", i === activeIdx ? "true" : "false"); });
      syncPill();
      var val = tabs[activeIdx].getAttribute("data-value") || tabs[activeIdx].textContent.trim();
      if (!silent) {
        if (opts && typeof opts.onChange === "function") opts.onChange(val, activeIdx);
        el.dispatchEvent(new CustomEvent("dv:change", { bubbles: true, detail: { value: val, index: activeIdx } }));
      }
    }

    tabs.forEach(function (t, i) { t.addEventListener("click", function () { select(i, false); }); });
    select(activeIdx, true);
    setTimeout(syncPill, 40);
    return { select: function (i) { select(i, false); }, sync: syncPill };
  }

  /* ========================================================================
     56. Gouache Pigment Stepper (− N + elastic numeric counter)
     ======================================================================== */
  function initGouacheStepper(el, opts) {
    if (!el || el.__dvGStepBound) return null;
    el.__dvGStepBound = true;
    if (!el.classList.contains("dv-g-stepper")) el.classList.add("dv-g-stepper");
    var min = Number((opts && opts.min != null) ? opts.min : (el.getAttribute("data-min") || 0));
    var max = Number((opts && opts.max != null) ? opts.max : (el.getAttribute("data-max") || 20));
    var val = Number((opts && opts.value != null) ? opts.value : (el.getAttribute("data-value") || 3));
    el.innerHTML = '<button type="button" class="dv-g-step-btn" data-dir="-1" aria-label="减 1">−</button>' +
      '<span class="dv-g-step-val" aria-live="polite"></span>' +
      '<button type="button" class="dv-g-step-btn" data-dir="1" aria-label="加 1">+</button>';
    var readout = el.querySelector(".dv-g-step-val");

    function setVal(next, dir, silent) {
      var clamped = Math.max(min, Math.min(max, next));
      var hitEdge = !silent && dir && clamped === val;
      val = clamped;
      if (!silent && dir) {
        el.classList.remove("is-nudge-r", "is-nudge-l", "is-deny");
        void el.offsetWidth;
        el.classList.add(hitEdge ? "is-deny" : (dir > 0 ? "is-nudge-r" : "is-nudge-l"));
        setTimeout(function () { el.classList.remove("is-nudge-r", "is-nudge-l", "is-deny"); }, 300);
      }
      if (readout) {
        readout.textContent = String(val).padStart(2, "0");
        if (!silent && dir && !hitEdge) {
          readout.classList.remove("is-up", "is-dn");
          void readout.offsetWidth;
          readout.classList.add(dir > 0 ? "is-up" : "is-dn");
        }
      }
      if (!silent) {
        if (opts && typeof opts.onChange === "function") opts.onChange(val);
        el.dispatchEvent(new CustomEvent("dv:change", { bubbles: true, detail: { value: val } }));
      }
    }

    el.querySelectorAll(".dv-g-step-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var d = Number(btn.getAttribute("data-dir")) || 1;
        setVal(val + d, d, false);
      });
    });
    setVal(val, 0, true);
    return { setValue: function (v) { setVal(v, 0, false); }, getValue: function () { return val; } };
  }

  /* ========================================================================
     57. Gouache Radial-Fill Filter Chips (multi-select pigment tags)
     ======================================================================== */
  function initGouacheChips(el, opts) {
    if (!el || el.__dvGChipsBound) return null;
    el.__dvGChipsBound = true;
    if (!el.classList.contains("dv-g-chips")) el.classList.add("dv-g-chips");
    var chips = Array.prototype.slice.call(el.querySelectorAll(".dv-g-chip"));

    function getSelected() {
      return chips.filter(function (c) { return c.getAttribute("aria-pressed") === "true"; })
        .map(function (c) { return c.getAttribute("data-value") || c.textContent.trim(); });
    }

    chips.forEach(function (chip) {
      var col = chip.getAttribute("data-color");
      if (col) chip.style.setProperty("--chip-c", col);
      chip.addEventListener("click", function () {
        var next = chip.getAttribute("aria-pressed") !== "true";
        chip.setAttribute("aria-pressed", next ? "true" : "false");
        var selected = getSelected();
        if (opts && typeof opts.onChange === "function") opts.onChange(selected);
        el.dispatchEvent(new CustomEvent("dv:change", { bubbles: true, detail: { selected: selected } }));
      });
    });
    return { getSelected: getSelected };
  }

  /* ========================================================================
     58. Gouache Copy Pill Button
     ======================================================================== */
  function initGouacheCopy(el, opts) {
    if (!el || el.__dvGCopyBound) return null;
    el.__dvGCopyBound = true;
    if (!el.classList.contains("dv-g-copy-btn")) el.classList.add("dv-g-copy-btn");
    var idleText = (opts && opts.idleLabel) || el.getAttribute("data-idle-label") || "复制色值";
    var doneText = (opts && opts.doneLabel) || el.getAttribute("data-done-label") || "已复制";
    var copyVal = (opts && opts.copyText) || el.getAttribute("data-copy-text") || "#4996CA";
    el.innerHTML = '<span class="dv-g-copy-pop" aria-hidden="true">Copied!</span>' +
      '<span class="dv-g-copy-ray" style="--ra:-48deg" aria-hidden="true"></span>' +
      '<span class="dv-g-copy-ray" style="--ra:-18deg" aria-hidden="true"></span>' +
      '<span class="dv-g-copy-ray" style="--ra:18deg" aria-hidden="true"></span>' +
      '<span class="dv-g-copy-ray" style="--ra:48deg" aria-hidden="true"></span>' +
      '<span class="dv-g-copy-ico" aria-hidden="true">❐</span>' +
      '<span data-gcopy-txt>' + idleText + '</span>';
    var ico = el.querySelector(".dv-g-copy-ico");
    var txt = el.querySelector("[data-gcopy-txt]");
    var timer = null;

    el.addEventListener("click", function () {
      if (timer) { clearTimeout(timer); timer = null; }
      var liveCopy = el.getAttribute("data-copy-text") || copyVal;
      var liveIdle = el.getAttribute("data-idle-label") || idleText;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(liveCopy).catch(function () {});
      }
      el.classList.remove("is-copied");
      void el.offsetWidth;
      el.classList.add("is-copied");
      if (ico) ico.textContent = "✓";
      if (txt) txt.textContent = doneText;
      if (opts && typeof opts.onCopy === "function") opts.onCopy(liveCopy);
      el.dispatchEvent(new CustomEvent("dv:change", { bubbles: true, detail: { copied: liveCopy } }));
      timer = setTimeout(function () {
        el.classList.remove("is-copied");
        if (ico) ico.textContent = "❐";
        if (txt) txt.textContent = liveIdle;
        timer = null;
      }, 1500);
    });
    return { copy: function () { el.click(); } };
  }

  autoWireHooks.push(function (scope) {
    if (!scope || !scope.querySelectorAll) return;
    scope.querySelectorAll("[data-dv-heart-burst]").forEach(function (el) { initHeartBurst(el); });
    scope.querySelectorAll("[data-dv-bookmark-tab]").forEach(function (el) { initBookmarkTab(el); });
    scope.querySelectorAll("[data-dv-gouache-slider]").forEach(function (el) { initGouacheSlider(el); });
    scope.querySelectorAll("[data-dv-gouache-switch]").forEach(function (el) { initGouacheSwitch(el); });
    scope.querySelectorAll("[data-dv-gouache-stamp]").forEach(function (el) { initGouacheStamp(el); });
    scope.querySelectorAll("[data-dv-gouache-fold]").forEach(function (el) { initGouacheFold(el); });
    scope.querySelectorAll("[data-dv-gouache-tabs]").forEach(function (el) { initGouacheTabs(el); });
    scope.querySelectorAll("[data-dv-gouache-stepper]").forEach(function (el) { initGouacheStepper(el); });
    scope.querySelectorAll("[data-dv-gouache-chips]").forEach(function (el) { initGouacheChips(el); });
    scope.querySelectorAll("[data-dv-gouache-copy]").forEach(function (el) { initGouacheCopy(el); });
  });

  /* Register Layer 01 (Controls 01-21 + 49-58) exports */
  exportsObj.bindElasticButtons = bindElasticButtons;
  exportsObj.runRefreshFlywheel = runRefreshFlywheel;
  exportsObj.triggerCopyConfirm = triggerCopyConfirm;
  exportsObj.initSegmented = initSegmented;
  exportsObj.initVerticalNav = initVerticalNav;
  exportsObj.bindThemeToggle = bindThemeToggle;
  exportsObj.syncThemeToggle = syncThemeToggle;
  exportsObj.setStatusDot = setStatusDot;
  exportsObj.initBubblePagination = initBubblePagination;
  exportsObj.initStepNav = initStepNav;
  exportsObj.initDrainSwitch = initDrainSwitch;
  exportsObj.initPlusMinus = initPlusMinus;
  exportsObj.initMorphSearch = initMorphSearch;
  exportsObj.initWheelCounter = initWheelCounter;
  exportsObj.initActionIsland = initActionIsland;
  exportsObj.initHoldConfirm = initHoldConfirm;
  exportsObj.initCommandPalette = initCommandPalette;
  exportsObj.pushToast = pushToast;
  exportsObj.initSpringSelect = initSpringSelect;
  exportsObj.initRubberSlider = initRubberSlider;
  exportsObj.initTagInput = initTagInput;
  exportsObj.initAccordion = initAccordion;
  exportsObj.initHeartBurst = initHeartBurst;
  exportsObj.initBookmarkTab = initBookmarkTab;
  exportsObj.initGouacheSlider = initGouacheSlider;
  exportsObj.initGouacheSwitch = initGouacheSwitch;
  exportsObj.initGouacheStamp = initGouacheStamp;
  exportsObj.initGouacheFold = initGouacheFold;
  exportsObj.initGouacheTabs = initGouacheTabs;
  exportsObj.initGouacheStepper = initGouacheStepper;
  exportsObj.initGouacheChips = initGouacheChips;
  exportsObj.initGouacheCopy = initGouacheCopy;


  function autoWire(root) {
    var scope = root || document;
    for (var i = 0; i < autoWireHooks.length; i++) {
      autoWireHooks[i](scope);
    }
  }

  exportsObj.autoWire = autoWire;
  global.DVMicroControls = exportsObj;
})(typeof window !== "undefined" ? window : this);
