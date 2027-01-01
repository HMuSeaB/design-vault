/* ==========================================================================
   Design Vault - Production UI Micro-Controls Runtime (v2 · Full 48-Control Suite)
   GENERATED FILE — DO NOT EDIT DIRECTLY.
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

  /* ==========================================================================
     22. Pigment Mixer (Fly-Up Orb + Dynamic Swirl Blend Theme Icon)
     ========================================================================== */
  function hexToRgb(hex) {
    var h = String(hex || "#4996CA").replace("#", "").trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var num = parseInt(h, 16);
    if (isNaN(num)) return { r: 73, g: 150, b: 202 };
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function rgbToHex(r, g, b) {
    function c(v) {
      var n = Math.max(0, Math.min(255, Math.round(v)));
      return (n < 16 ? "0" : "") + n.toString(16);
    }
    return "#" + c(r) + c(g) + c(b);
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    return { h: h * 360, s: s, l: l };
  }

  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    if (s === 0) {
      var v = Math.round(l * 255);
      return { r: v, g: v, b: v };
    }
    function hue2rgb(p, q, t) {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    var p = 2 * l - q;
    return {
      r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
      g: Math.round(hue2rgb(p, q, h) * 255),
      b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255)
    };
  }

  function describePigmentHex(hex) {
    var rgb = hexToRgb(hex);
    var hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    var h = hsl.h, s = hsl.s, l = hsl.l;
    if (l < 0.16) return "玄墨";
    if (l > 0.90 && s < 0.18) return "素白";
    if (s < 0.12) return l > 0.62 ? "银灰" : "烟灰";
    if (h < 12 || h >= 346) return l > 0.68 ? "绯粉" : "朱红";
    if (h < 28) return l > 0.64 ? "珊瑚" : "陶红";
    if (h < 44) return l > 0.66 ? "暖杏" : "琥珀";
    if (h < 64) return l > 0.68 ? "鹅黄" : "姜黄";
    if (h < 95) return "嫩芽";
    if (h < 152) return l > 0.60 ? "薄荷" : "抹茶";
    if (h < 188) return "青岚";
    if (h < 222) return l > 0.62 ? "晴空" : "空蓝";
    if (h < 252) return "靛青";
    if (h < 286) return l > 0.64 ? "紫藤" : "鸢尾";
    if (h < 322) return "梅紫";
    return l > 0.64 ? "樱粉" : "玫瑰";
  }

  function blendPigmentHex(hexA, hexB, ratio) {
    var t = ratio === undefined ? 0.5 : ratio;
    var a = hexToRgb(hexA);
    var b = hexToRgb(hexB);
    var mr = a.r * (1 - t) + b.r * t;
    var mg = a.g * (1 - t) + b.g * t;
    var mb = a.b * (1 - t) + b.b * t;
    var hsl = rgbToHsl(mr, mg, mb);
    /* Keep gouache pigment lively so complementary mixes do not turn muddy gray */
    var hslA = rgbToHsl(a.r, a.g, a.b);
    var hslB = rgbToHsl(b.r, b.g, b.b);
    var avgSat = (hslA.s + hslB.s) * 0.5;
    if (avgSat > 0.18 && hsl.s < avgSat * 0.78) {
      hsl.s = Math.min(0.84, avgSat * 0.84);
    }
    var vivid = hslToRgb(hsl.h, hsl.s, Math.max(0.24, Math.min(0.76, hsl.l)));
    return rgbToHex(vivid.r, vivid.g, vivid.b);
  }

  function buildPaletteTokens(primaryHex, secondaryHex, blendedHex) {
    var rgb = hexToRgb(blendedHex);
    var hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    var inkRgb = hslToRgb(hsl.h, Math.min(0.86, hsl.s * 1.05), Math.max(0.24, hsl.l * 0.72));
    var darkAccentRgb = hslToRgb(hsl.h, Math.min(0.88, Math.max(0.45, hsl.s)), Math.min(0.78, Math.max(0.62, hsl.l + 0.14)));
    return {
      primary: primaryHex,
      secondary: secondaryHex,
      blended: blendedHex,
      ink: rgbToHex(inkRgb.r, inkRgb.g, inkRgb.b),
      darkAccent: rgbToHex(darkAccentRgb.r, darkAccentRgb.g, darkAccentRgb.b),
      subtle: "rgba(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ", 0.16)",
      border: "rgba(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ", 0.38)"
    };
  }


  function initPigmentMixer(mount, opts) {
    if (!mount) return null;
    opts = opts || {};
    var storageKey = opts.storageKey || ("dv-pigment-mixer:" + (typeof location !== "undefined" ? location.pathname : "default"));
    var themes = Array.isArray(opts.themes) && opts.themes.length ? opts.themes : [
      { id: "gouache", name: "夕阳海岸", shortName: "夕阳", sub: "Gouache · 空色与珊瑚", color: "#4996CA", secondary: "#FEA182" },
      { id: "matcha",  name: "抹茶春山", shortName: "抹茶", sub: "Botanical · 青岚与嫩芽", color: "#5F8D6B", secondary: "#D8DF2F" },
      { id: "lily",    name: "莫奈睡莲", shortName: "睡莲", sub: "Impression · 紫藤与湖蓝", color: "#8B6DB5", secondary: "#7B97AD" },
      { id: "berry",   name: "暮色莓果", shortName: "莓果", sub: "Atelier · 玫瑰与暖金", color: "#C85A6E", secondary: "#F5D491" }
    ];

    var savedPresets = [];
    var persistedState = null;
    function loadPersisted() {
      try {
        var raw = localStorage.getItem(storageKey);
        if (!raw) return;
        var data = JSON.parse(raw);
        if (data && Array.isArray(data.presets)) savedPresets = data.presets.slice(0, 8);
        if (data && data.lastState) persistedState = data.lastState;
      } catch (_) {}
    }
    function savePersisted() {
      try {
        localStorage.setItem(storageKey, JSON.stringify({
          presets: savedPresets,
          lastState: {
            activeId: state.activeId,
            mixWithId: state.mixWithId,
            isMixed: state.isMixed,
            c1: state.c1,
            c2: state.c2,
            blended: state.blended,
            mixCount: state.mixCount,
            customPresetId: state.customPresetId || null,
            customMixName: state.customMixName || null
          }
        }));
      } catch (_) {}
    }
    loadPersisted();

    var state = {
      activeId: opts.activeId || themes[0].id,
      mixWithId: null,
      isMixed: false,
      c1: themes[0].color,
      c2: themes[0].secondary || themes[0].color,
      blended: themes[0].color,
      swirlAngle: 0.4,
      mixCount: 0,
      customPresetId: null
    };

    function findTheme(id) {
      for (var i = 0; i < themes.length; i++) {
        if (themes[i].id === id) return themes[i];
      }
      for (var j = 0; j < savedPresets.length; j++) {
        if (savedPresets[j].id === id) return savedPresets[j];
      }
      return themes[0];
    }

    var initTheme = findTheme(state.activeId);
    state.c1 = initTheme.color;
    state.c2 = initTheme.secondary || initTheme.color;
    state.blended = initTheme.color;

    /* Build DOM */
    mount.classList.add("dv-mixer");
    mount.innerHTML = "";

    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "dv-mixer-trigger";
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-haspopup", "true");
    trigger.title = opts.triggerTitle || "点击选色 · 长按随机混搭 · 悬停滚轮切色";
    trigger.innerHTML =
      '<span class="dv-mixer-orb-wrap">' +
        '<canvas class="dv-mixer-canvas" width="44" height="44" aria-hidden="true"></canvas>' +
      '</span>' +
      '<span class="dv-mixer-label"></span>' +
      '<svg class="dv-mixer-caret" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5"/></svg>';
    mount.appendChild(trigger);

    var orbWrap = trigger.querySelector(".dv-mixer-orb-wrap");
    var canvas = trigger.querySelector(".dv-mixer-canvas");
    var ctx = canvas.getContext("2d");
    var labelEl = trigger.querySelector(".dv-mixer-label");

    var popover = document.createElement("div");
    popover.className = "dv-mixer-popover";
    popover.innerHTML =
      '<div class="dv-mixer-head">' +
        '<div class="dv-mixer-mode" role="group" aria-label="调色模式">' +
          '<span class="dv-mixer-mode-pill" aria-hidden="true"></span>' +
          '<button type="button" class="dv-mixer-mode-btn is-active" data-mode="pick">选色</button>' +
          '<button type="button" class="dv-mixer-mode-btn" data-mode="mix">混色</button>' +
        '</div>' +
        '<div class="dv-mixer-head-actions">' +
          (typeof opts.onEyedropper === "function"
            ? '<button type="button" class="dv-mixer-icon-btn" data-mixer-eyedropper title="画笔蘸色 · 点击任意卡片提取主色" aria-label="画笔蘸色">' +
                '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.4 3.6a2.1 2.1 0 0 1 3 3L11.5 16.5l-4.2 1.2 1.2-4.2L18.4 3.6z"/><path d="M15.6 6.4l2 2"/></svg>' +
              '</button>'
            : '') +
        '</div>' +
      '</div>' +
      '<div class="dv-mixer-bowl-stage" data-mixer-bowl-stage>' +
        '<div class="dv-mixer-bowl-wrap" data-mixer-bowl-wrap title="按住画圈搅动颜料">' +
          '<canvas class="dv-mixer-bowl-canvas" data-mixer-bowl-canvas width="112" height="112" aria-hidden="true"></canvas>' +
        '</div>' +
        '<div class="dv-mixer-bowl-meta">' +
          '<div class="dv-mixer-bowl-top">' +
            '<span class="dv-mixer-bowl-title" data-bowl-title></span>' +
            '<span class="dv-mixer-bowl-hex" data-bowl-hex></span>' +
          '</div>' +
          '<div class="dv-mixer-ratio-row">' +
            '<span class="dv-mixer-ratio-dot" data-ratio-c1></span>' +
            '<input type="range" class="dv-mixer-ratio-slider" data-ratio-slider min="15" max="85" value="50" aria-label="混色比例">' +
            '<span class="dv-mixer-ratio-dot" data-ratio-c2></span>' +
          '</div>' +
          '<div class="dv-mixer-bowl-sub"><span>画圈搅动颜料</span><span data-ratio-pct>50 / 50</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="dv-mixer-recipe" data-mixer-recipe>' +
        '<div class="dv-mixer-recipe-top">' +
          '<div class="dv-mixer-recipe-info">' +
            '<span class="dv-mixer-recipe-bar" data-recipe-bar></span>' +
            '<span class="dv-mixer-recipe-name" data-recipe-name></span>' +
          '</div>' +
          '<span class="dv-mixer-recipe-hex" data-recipe-hex></span>' +
        '</div>' +
        '<div class="dv-mixer-recipe-btns">' +
          '<button type="button" class="dv-mixer-mini-btn" data-mixer-save title="存为自定义混色预设（刷新不丢）">★ 存为预设</button>' +
          '<button type="button" class="dv-mixer-mini-btn" data-mixer-copy title="复制混色 CSS 变量">复制 CSS</button>' +
          '<button type="button" class="dv-mixer-mini-btn" data-mixer-reset title="还原为单色主题">↺</button>' +
        '</div>' +
      '</div>' +
      '<div class="dv-mixer-list" data-mixer-list></div>' +
      '<div class="dv-mixer-hint" data-mixer-hint>单击切色 · 右键色卡可直接飞入混色</div>' +
      '<div class="dv-mixer-presets-wrap" data-mixer-presets-wrap>' +
        '<div class="dv-mixer-section-label"><span>★ 已存混色预设</span><span data-presets-count></span></div>' +
        '<div class="dv-mixer-presets-grid" data-mixer-presets-grid></div>' +
      '</div>' +
      (opts.footerHtml ? '<div class="dv-mixer-footer">' + opts.footerHtml + '</div>' : '') +
      '<div class="dv-mixer-cord" data-mixer-cord role="button" tabindex="0" aria-label="下拉拉绳随机混色" title="向下轻拽松手，甩出随机混色">' +
        '<span class="dv-mixer-cord-line" data-cord-line></span>' +
        '<span class="dv-mixer-cord-bead" data-cord-bead>✦</span>' +
        '<span class="dv-mixer-cord-tip" data-cord-tip>下拉随混</span>' +
      '</div>';
    document.body.appendChild(popover);

    var listEl = popover.querySelector("[data-mixer-list]");
    var hintEl = popover.querySelector("[data-mixer-hint]");
    var modeBtns = Array.prototype.slice.call(popover.querySelectorAll("[data-mode]"));
    var mixMode = false;
    var presetsWrapEl = popover.querySelector("[data-mixer-presets-wrap]");
    var presetsGridEl = popover.querySelector("[data-mixer-presets-grid]");
    var presetsCountEl = popover.querySelector("[data-presets-count]");
    var recipeEl = popover.querySelector("[data-mixer-recipe]");
    var recipeNameEl = popover.querySelector("[data-recipe-name]");
    var recipeBarEl = popover.querySelector("[data-recipe-bar]");
    var recipeHexEl = popover.querySelector("[data-recipe-hex]");
    var cordEl = popover.querySelector("[data-mixer-cord]");
    var cordLineEl = popover.querySelector("[data-cord-line]");
    var cordBeadEl = popover.querySelector("[data-cord-bead]");
    var cordTipEl = popover.querySelector("[data-cord-tip]");
    var eyedropperBtn = popover.querySelector("[data-mixer-eyedropper]");
    var saveBtn = popover.querySelector("[data-mixer-save]");
    var copyBtn = popover.querySelector("[data-mixer-copy]");
    var resetBtn = popover.querySelector("[data-mixer-reset]");
    var bowlWrap = popover.querySelector("[data-mixer-bowl-wrap]");
    var bowlCanvas = popover.querySelector("[data-mixer-bowl-canvas]");
    var bowlCtx = bowlCanvas ? bowlCanvas.getContext("2d") : null;
    var bowlTitleEl = popover.querySelector("[data-bowl-title]");
    var bowlHexEl = popover.querySelector("[data-bowl-hex]");
    var ratioSlider = popover.querySelector("[data-ratio-slider]");
    var ratioC1El = popover.querySelector("[data-ratio-c1]");
    var ratioC2El = popover.querySelector("[data-ratio-c2]");
    var ratioPctEl = popover.querySelector("[data-ratio-pct]");
    var mixRatio = 0.5;
    var bowlSwirlAngle = 0.4;
    var bowlVel = 0;
    var bowlInertiaRaf = 0;
    var stirStick = { active: false, x: 56, y: 56 };
    var bowlRipple = { active: false, x: 56, y: 56, t0: 0 };

    function drawBowl(c1, c2, blended, phase, progress, isMixed) {
      if (!bowlCtx) return;
      var w = 112, h = 112, cx = 56, cy = 56, r = 54;
      bowlCtx.clearRect(0, 0, w, h);
      bowlCtx.save();
      bowlCtx.beginPath();
      bowlCtx.arc(cx, cy, r, 0, Math.PI * 2);
      bowlCtx.clip();

      /* Dynamic base responds directly to mixRatio */
      var baseCol = blendPigmentHex(c1, c2 || c1, isMixed ? mixRatio : 0.15);
      bowlCtx.fillStyle = baseCol;
      bowlCtx.fillRect(0, 0, w, h);

      /* Thick gouache marble ribbons whose tightness reacts to swirl velocity */
      var tight = 2.2 + Math.min(1.6, Math.abs(bowlVel) * 4.5);
      bowlCtx.save();
      bowlCtx.translate(cx, cy);
      bowlCtx.rotate(phase);
      for (var arm = 0; arm < 3; arm++) {
        bowlCtx.save();
        bowlCtx.rotate(arm * (Math.PI * 2 / 3));
        bowlCtx.beginPath();
        for (var s = 0; s <= 28; s++) {
          var frac = s / 28;
          var ang = frac * Math.PI * tight;
          var rad = frac * (r + 4);
          var px = Math.cos(ang) * rad;
          var py = Math.sin(ang) * rad;
          if (s === 0) bowlCtx.moveTo(px, py);
          else bowlCtx.lineTo(px, py);
        }
        bowlCtx.strokeStyle = arm % 2 === 0 ? (c2 || c1) : c1;
        bowlCtx.globalAlpha = isMixed ? 0.78 : 0.42;
        bowlCtx.lineWidth = arm === 0 ? 15 : 11;
        bowlCtx.lineCap = "round";
        bowlCtx.stroke();
        bowlCtx.restore();
      }
      bowlCtx.restore();

      /* Stirrer tip & wake ring when user stirs inside the bowl */
      if (stirStick.active) {
        bowlCtx.beginPath();
        bowlCtx.arc(stirStick.x, stirStick.y, 11, 0, Math.PI * 2);
        bowlCtx.strokeStyle = "rgba(255,255,255,0.65)";
        bowlCtx.lineWidth = 2.5;
        bowlCtx.stroke();

        bowlCtx.beginPath();
        bowlCtx.arc(stirStick.x, stirStick.y, 6.5, 0, Math.PI * 2);
        bowlCtx.fillStyle = "#FAF6EE";
        bowlCtx.fill();
        bowlCtx.strokeStyle = "#2E2A27";
        bowlCtx.lineWidth = 2.5;
        bowlCtx.stroke();
      }

      /* Tap plop ripple ring inside the bowl */
      if (bowlRipple.active) {
        var rp = (performance.now() - bowlRipple.t0) / 420;
        if (rp < 1) {
          var ease = 1 - Math.pow(1 - rp, 3);
          bowlCtx.beginPath();
          bowlCtx.arc(bowlRipple.x, bowlRipple.y, 8 + ease * 42, 0, Math.PI * 2);
          bowlCtx.strokeStyle = "rgba(255,255,255," + ((1 - rp) * 0.82).toFixed(2) + ")";
          bowlCtx.lineWidth = 3.2 * (1 - rp * 0.6);
          bowlCtx.stroke();
        } else {
          bowlRipple.active = false;
        }
      }

      /* Specular impasto wet highlight */
      var gl = bowlCtx.createRadialGradient(34, 30, 3, 40, 36, 36);
      gl.addColorStop(0, "rgba(255,255,255,0.44)");
      gl.addColorStop(1, "rgba(255,255,255,0)");
      bowlCtx.fillStyle = gl;
      bowlCtx.fillRect(0, 0, w, h);
      bowlCtx.restore();
    }

    function syncBowlUI() {
      var lbl = currentLabel();
      if (bowlTitleEl) bowlTitleEl.textContent = lbl;
      if (bowlHexEl) bowlHexEl.textContent = String(state.blended || "").toUpperCase();
      if (ratioC1El) ratioC1El.style.background = state.c1 || "#4996CA";
      if (ratioC2El) ratioC2El.style.background = state.c2 || "#E86A58";
      var p2 = Math.round(mixRatio * 100);
      var p1 = 100 - p2;
      if (ratioSlider) ratioSlider.value = String(p2);
      if (ratioPctEl) ratioPctEl.textContent = p1 + " / " + p2;
      drawBowl(state.c1, state.c2, state.blended, bowlSwirlAngle, state.isMixed ? 1 : 0, state.isMixed);
    }

    function runBowlInertia() {
      cancelAnimationFrame(bowlInertiaRaf);
      function tick() {
        bowlVel *= 0.91;
        bowlSwirlAngle += bowlVel;
        drawBowl(state.c1, state.c2, state.blended, bowlSwirlAngle, 1, state.isMixed);
        drawOrb(state.c1, state.c2, state.blended, bowlSwirlAngle, 1, state.isMixed);
        if (Math.abs(bowlVel) > 0.008 || bowlRipple.active) {
          bowlInertiaRaf = requestAnimationFrame(tick);
        } else {
          bowlVel = 0;
        }
      }
      if (Math.abs(bowlVel) > 0.012 || bowlRipple.active) bowlInertiaRaf = requestAnimationFrame(tick);
    }

    /* Interactive stir-in-bowl gesture + crisp tap plop ripple & spin impulse */
    if (bowlWrap) {
      var stirPrevAng = null;
      var stirAccum = 0;
      var stirTotalMove = 0;
      bowlWrap.addEventListener("pointerdown", function (ev) {
        cancelAnimationFrame(bowlInertiaRaf);
        bowlWrap.classList.add("is-stirring");
        try { bowlWrap.setPointerCapture(ev.pointerId); } catch (_) {}
        var r = bowlWrap.getBoundingClientRect();
        stirPrevAng = Math.atan2(ev.clientY - (r.top + r.height / 2), ev.clientX - (r.left + r.width / 2));
        stirTotalMove = 0;
        stirStick.active = true;
        stirStick.x = Math.max(18, Math.min(94, ((ev.clientX - r.left) / r.width) * 112));
        stirStick.y = Math.max(18, Math.min(94, ((ev.clientY - r.top) / r.height) * 112));
        drawBowl(state.c1, state.c2, state.blended, bowlSwirlAngle, 1, state.isMixed);
      });
      bowlWrap.addEventListener("pointermove", function (ev) {
        if (stirPrevAng === null) return;
        var r = bowlWrap.getBoundingClientRect();
        var ang = Math.atan2(ev.clientY - (r.top + r.height / 2), ev.clientX - (r.left + r.width / 2));
        var d = ang - stirPrevAng;
        if (d > Math.PI) d -= Math.PI * 2;
        if (d < -Math.PI) d += Math.PI * 2;
        stirPrevAng = ang;

        stirStick.x = Math.max(18, Math.min(94, ((ev.clientX - r.left) / r.width) * 112));
        stirStick.y = Math.max(18, Math.min(94, ((ev.clientY - r.top) / r.height) * 112));
        bowlVel = d * 1.15;
        bowlSwirlAngle += d * 1.35;
        stirAccum += Math.abs(d);
        stirTotalMove += Math.abs(d);

        /* Turning clockwise/counter-clockwise directly shifts real mixRatio & live colors! */
        mixRatio = Math.max(0.15, Math.min(0.85, mixRatio + d * 0.095));
        var c2eff = state.c2 || state.c1;
        state.isMixed = true;
        state.blended = blendPigmentHex(state.c1, c2eff, mixRatio);

        drawBowl(state.c1, c2eff, state.blended, bowlSwirlAngle, 1, true);
        drawOrb(state.c1, c2eff, state.blended, bowlSwirlAngle, 1, true);
        syncBowlUI();
        emitApply(false, true);

        if (stirAccum > 1.1) {
          stirAccum = 0;
          foley.droplet();
        }
      });
      function endStir() {
        if (stirPrevAng !== null) {
          stirPrevAng = null;
          stirStick.active = false;
          bowlWrap.classList.remove("is-stirring");
          if (stirTotalMove < 0.14) {
            /* Crisp tap plop: ripple from click point + spin impulse + squash bounce */
            bowlRipple.active = true;
            bowlRipple.x = stirStick.x;
            bowlRipple.y = stirStick.y;
            bowlRipple.t0 = performance.now();
            bowlVel = 0.28;
            if (!state.isMixed && state.c2 && state.c2 !== state.c1) {
              state.isMixed = true;
              state.blended = blendPigmentHex(state.c1, state.c2, mixRatio);
              syncBowlUI();
              emitApply(false, true);
            }
            bowlWrap.classList.remove("is-plop");
            void bowlWrap.offsetWidth;
            bowlWrap.classList.add("is-plop");
            setTimeout(function () { bowlWrap.classList.remove("is-plop"); }, 400);
            foley.droplet();
          }
          runBowlInertia();
        }
      }
      bowlWrap.addEventListener("pointerup", endStir);
      bowlWrap.addEventListener("pointercancel", endStir);
    }

    /* Live mix ratio slider (15% - 85%) */
    if (ratioSlider) {
      ratioSlider.addEventListener("input", function () {
        mixRatio = Math.max(0.15, Math.min(0.85, Number(ratioSlider.value) / 100));
        var c2eff = state.c2 || state.c1;
        state.blended = blendPigmentHex(state.c1, c2eff, mixRatio);
        state.isMixed = true;
        bowlSwirlAngle += 0.22;
        drawOrb(state.c1, c2eff, state.blended, bowlSwirlAngle, 1, true);
        syncBowlUI();
        emitApply(false, true);
      });
    }

    /* Draw the circular pigment orb on retina 44x44 canvas */
    function drawOrb(c1, c2, blended, swirlPhase, mixProgress, isMixed) {
      if (!ctx) return;
      drawBowl(c1, c2, blended, swirlPhase, mixProgress, isMixed);
      var w = 44, h = 44, cx = 22, cy = 22, r = 21;
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      /* Base pigment fill */
      if (!isMixed && mixProgress <= 0.01) {
        var g0 = ctx.createRadialGradient(15, 14, 3, cx, cy, r + 2);
        g0.addColorStop(0, c1);
        g0.addColorStop(0.76, c1);
        g0.addColorStop(1, c2 || c1);
        ctx.fillStyle = g0;
        ctx.fillRect(0, 0, w, h);
      } else {
        /* Dynamic blended base */
        var baseColor = blendPigmentHex(c1, blended, Math.min(1, mixProgress));
        ctx.fillStyle = baseColor;
        ctx.fillRect(0, 0, w, h);

        /* Two organic swirling pigment ribbons (gouache marble swirl) */
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(swirlPhase);

        var ribbonAlpha = 0.88 - Math.min(0.42, mixProgress * 0.34);
        var ribbonWidth = 10.5 - Math.min(3.5, mixProgress * 2.6);

        for (var arm = 0; arm < 2; arm++) {
          ctx.save();
          ctx.rotate(arm * Math.PI);
          ctx.beginPath();
          for (var step = 0; step <= 26; step++) {
            var frac = step / 26;
            var ang = frac * Math.PI * (2.15 + mixProgress * 0.9);
            var rad = frac * (r + 3);
            var px = Math.cos(ang) * rad;
            var py = Math.sin(ang) * rad;
            if (step === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = arm === 0 ? c2 : c1;
          ctx.globalAlpha = ribbonAlpha;
          ctx.lineWidth = ribbonWidth;
          ctx.lineCap = "round";
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }

      /* Soft wet gouache specular highlight */
      var hi = ctx.createRadialGradient(14, 13, 1, 15, 14, 12);
      hi.addColorStop(0, "rgba(255,255,255,0.56)");
      hi.addColorStop(0.55, "rgba(255,255,255,0.14)");
      hi.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = hi;
      ctx.fillRect(0, 0, w, h);

      ctx.restore();
    }

    /* Spring physics for Orb squash-and-stretch on impact */
    var orbSpring = createSpring([1, 1, 0], function (v) {
      orbWrap.style.transform =
        "scale(" + v[0].toFixed(4) + "," + v[1].toFixed(4) + ") rotate(" + v[2].toFixed(2) + "deg)";
    }, { k: 380, c: 17 });

    /* Spring physics for Popover unfold */
    var isOpen = false;
    var popSpring = createSpring([0], function (v, u) {
      var p = v[0];
      var op = Math.max(0, Math.min(1, p * 1.18));
      var sx = 0.86 + p * 0.14;
      var sy = 0.74 + p * 0.26 + Math.max(-0.04, Math.min(0.05, u[0] * 0.008));
      var ty = (1 - p) * -10;
      popover.style.opacity = op.toFixed(3);
      popover.style.transform =
        "translate3d(0," + ty.toFixed(2) + "px,0) scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
      if (!isOpen && p <= 0.02) {
        popover.style.visibility = "hidden";
      }
    }, { k: 360, c: 23 });

    function positionPopover() {
      var rect = trigger.getBoundingClientRect();
      var popW = 276;
      var left = Math.max(10, Math.min(window.innerWidth - popW - 10, rect.right - popW));
      var top = rect.bottom + 8;
      popover.style.left = left.toFixed(1) + "px";
      popover.style.top = top.toFixed(1) + "px";
      var originX = Math.max(20, Math.min(popW - 16, rect.left + rect.width / 2 - left));
      popover.style.transformOrigin = originX.toFixed(0) + "px top";
    }

    function setOpen(next) {
      isOpen = !!next;
      popover.classList.toggle("is-open", isOpen);
      trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
      if (isOpen) {
        renderList();
        positionPopover();
        popover.style.visibility = "visible";
        popover.style.pointerEvents = "auto";
        if (isMotionMuted()) {
          popover.style.opacity = "1";
          popover.style.transform = "none";
        } else {
          popSpring.impulse([0.75]);
          popSpring.set([1]);
        }
      } else {
        popover.style.pointerEvents = "none";
        if (isMotionMuted()) {
          popover.style.opacity = "0";
          popover.style.visibility = "hidden";
        } else {
          popSpring.set([0]);
        }
      }
    }

    function buildCssSnippet(tokens, label) {
      return (
        "/* Design Vault · Mixed Pigment: " + label + " */\n" +
        ":root {\n" +
        "  --dv-accent: " + tokens.blended + ";\n" +
        "  --dv-accent-ink: " + tokens.ink + ";\n" +
        "  --dv-accent-subtle: " + tokens.subtle + ";\n" +
        "  --dv-accent-border: " + tokens.border + ";\n" +
        "}"
      );
    }

    function setAnimatedText(el, text, animate) {
      if (!el) return;
      if (!animate || isMotionMuted()) {
        el.textContent = text;
        return;
      }
      el.innerHTML = "";
      var chars = Array.from(String(text || ""));
      chars.forEach(function (ch, idx) {
        if (ch === " ") {
          el.appendChild(document.createTextNode(" "));
          return;
        }
        var span = document.createElement("span");
        span.className = (ch === "×" || ch === "+") ? "dv-mixer-char-x" : "dv-mixer-char";
        span.style.setProperty("--char-delay", (idx * 42) + "ms");
        span.textContent = ch;
        el.appendChild(span);
      });
    }

    function mergeMixLabel(baseName, mixName) {
      var parts = [];
      String(baseName || "").split(/\s*[×+]\s*/).concat(String(mixName || "").split(/\s*[×+]\s*/))
        .forEach(function (s) {
          var t = s.trim();
          if (t && parts.indexOf(t) === -1) parts.push(t);
        });
      return parts.slice(0, 3).join(" × ");
    }

    function currentLabel() {
      var baseT = findTheme(state.activeId);
      if (state.customPresetId) {
        var cp = findTheme(state.customPresetId);
        if (cp && cp.isCustom) return cp.shortName || cp.name;
      }
      var mixT = state.mixWithId ? findTheme(state.mixWithId) : null;
      var mixName = state.customMixName || (mixT ? (mixT.shortName || mixT.name) : null);
      return state.isMixed && mixName
        ? mergeMixLabel(baseT.shortName || baseT.name, mixName)
        : (baseT.shortName || baseT.name);
    }

    function emitApply(silent, continuous) {
      var baseT = findTheme(state.activeId);
      var mixT = state.mixWithId ? findTheme(state.mixWithId) : null;
      var tokens = buildPaletteTokens(state.c1, state.c2, state.blended);
      var label = currentLabel();

      if (continuous) {
        if (labelEl && labelEl.textContent !== label) labelEl.textContent = label;
      } else {
        setAnimatedText(labelEl, label, !silent);
      }
      trigger.classList.toggle("is-mixed", state.isMixed);

      if (state.isMixed && (mixT || state.customPresetId || state.customMixName)) {
        recipeEl.classList.add("is-visible");
        if (continuous) {
          if (recipeNameEl && recipeNameEl.textContent !== label) recipeNameEl.textContent = label;
        } else {
          setAnimatedText(recipeNameEl, label, !silent);
        }
        if (recipeBarEl) {
          recipeBarEl.style.background = "linear-gradient(90deg, " + state.c1 + " 0%, " + state.blended + " 52%, " + state.c2 + " 100%)";
        }
        if (recipeHexEl) {
          recipeHexEl.textContent = String(state.blended || "").toUpperCase();
        }
      } else {
        recipeEl.classList.remove("is-visible");
      }

      savePersisted();
      syncBowlUI();

      if (!silent && !continuous && !isMotionMuted()) {
        /* Tactile pulse + clean single-wave droplet burst + sheen only on discrete theme/mix apply */
        trigger.classList.remove("is-pulse");
        void trigger.offsetWidth;
        trigger.classList.add("is-pulse");
        setTimeout(function () { trigger.classList.remove("is-pulse"); }, 440);

        if (orbWrap) {
          orbWrap.querySelectorAll(".dv-mixer-dab").forEach(function (n) { n.remove(); });
          var dabColors = [state.c1 || "#4996CA", state.blended || "#E86A58", state.c2 || "#F5D491"];
          var dabDirs = [
            [-14, -13, -20, 4.5, 4],
            [13, -14, 24, 4, 3.5],
            [-16, 4, -10, 4, 3.5],
            [12, 13, 30, 4.5, 4]
          ];
          dabDirs.forEach(function (d, idx) {
            var dot = document.createElement("span");
            dot.className = "dv-mixer-dab";
            dot.style.setProperty("--dx", d[0] + "px");
            dot.style.setProperty("--dy", d[1] + "px");
            dot.style.setProperty("--dr", d[2] + "deg");
            dot.style.setProperty("--ds", d[3] + "px");
            dot.style.setProperty("--dh", d[4] + "px");
            dot.style.setProperty("--dc", dabColors[idx % dabColors.length]);
            orbWrap.appendChild(dot);
            setTimeout(function () { if (dot.parentNode) dot.parentNode.removeChild(dot); }, 480);
          });
        }

        var oldClip = trigger.querySelector(".dv-mixer-sheen-clip");
        if (oldClip && oldClip.parentNode) oldClip.parentNode.removeChild(oldClip);
        var sheenClip = document.createElement("span");
        sheenClip.className = "dv-mixer-sheen-clip";
        sheenClip.innerHTML = '<span class="dv-mixer-sheen-bar"></span>';
        trigger.appendChild(sheenClip);
        setTimeout(function () { if (sheenClip.parentNode) sheenClip.parentNode.removeChild(sheenClip); }, 520);
      }

      if (!silent && typeof opts.onApply === "function") {
        opts.onApply({
          isMixed: state.isMixed,
          activeId: state.activeId,
          mixWithId: state.mixWithId,
          baseTheme: baseT,
          mixTheme: mixT,
          colors: tokens,
          label: label,
          cssText: buildCssSnippet(tokens, label)
        });
      }
    }

    function applyCustomPreset(preset, silent) {
      cancelAnimationFrame(swirlRaf);
      state.activeId = preset.baseId || themes[0].id;
      state.mixWithId = preset.mixWithId || null;
      state.customPresetId = preset.id;
      state.isMixed = true;
      state.mixCount = preset.mixCount || 1;
      state.c1 = preset.c1 || preset.color;
      state.c2 = preset.secondary || preset.color;
      state.blended = preset.color;
      drawOrb(state.c1, state.c2, state.blended, 2.2, 1, true);
      if (!silent && !isMotionMuted()) {
        orbSpring.impulse([2.6, -2.4, -36]);
        orbSpring.set([1, 1, 0]);
        foley.droplet();
      }
      renderList();
      emitApply(!!silent);
    }

    function setMixMode(next) {
      mixMode = !!next;
      popover.classList.toggle("is-mix-mode", mixMode);
      modeBtns.forEach(function (b) {
        b.classList.toggle("is-active", (b.getAttribute("data-mode") === "mix") === mixMode);
      });
      if (hintEl) {
        hintEl.textContent = mixMode
          ? "混色模式已开启：点击任意大色卡直接飞入搅拌"
          : "单击切色 · 右键色卡可直接飞入混色";
      }
    }

    modeBtns.forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        foley.tap();
        setMixMode(b.getAttribute("data-mode") === "mix");
      });
    });

    function renderRow(t, idx) {
      var isAct = t.id === state.activeId && !state.isMixed;
      var card = document.createElement("button");
      card.type = "button";
      card.className = "dv-mixer-card" + (isAct ? " is-active" : "");
      card.style.setProperty("--row-delay", (idx * 22) + "ms");
      card.title = mixMode
        ? ("点击将「" + t.name + "」飞入混色")
        : (t.name + "（右键或 Shift+点击可直接混色）");
      card.innerHTML =
        '<span class="dv-mixer-swatch" style="background:radial-gradient(circle at 32% 30%, ' + t.color + ' 62%, ' + (t.secondary || t.color) + ' 100%)"></span>' +
        '<span class="dv-mixer-row-text">' +
          '<span class="dv-mixer-row-name">' + t.name + '</span>' +
          (t.sub ? '<span class="dv-mixer-row-sub">' + t.sub.split("·")[0].trim() + '</span>' : '') +
        '</span>' +
        '<span class="dv-mixer-card-badge" aria-hidden="true">+ 混</span>';

      function fireMixFromCard() {
        var sw = card.querySelector(".dv-mixer-swatch");
        var r = (sw || card).getBoundingClientRect();
        mixWith(t.id, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }

      card.addEventListener("click", function (e) {
        e.stopPropagation();
        if (!isMotionMuted()) {
          var cr = card.getBoundingClientRect();
          var rip = document.createElement("span");
          rip.className = "dv-mixer-card-ripple";
          rip.style.left = (e.clientX ? (e.clientX - cr.left) : cr.width * 0.25) + "px";
          rip.style.top = (e.clientY ? (e.clientY - cr.top) : cr.height * 0.5) + "px";
          rip.style.setProperty("--rc", t.color);
          card.appendChild(rip);
          setTimeout(function () { if (rip.parentNode) rip.parentNode.removeChild(rip); }, 460);
        }
        if (mixMode || e.shiftKey) {
          fireMixFromCard();
        } else {
          setTimeout(function () {
            setTheme(t.id, false);
            setOpen(false);
          }, 150);
        }
      });

      card.addEventListener("contextmenu", function (e) {
        e.preventDefault();
        e.stopPropagation();
        fireMixFromCard();
      });

      return card;
    }

    function renderList() {
      listEl.innerHTML = "";
      themes.forEach(function (t, idx) {
        listEl.appendChild(renderRow(t, idx));
      });
      if (presetsWrapEl && presetsGridEl) {
        presetsGridEl.innerHTML = "";
        if (savedPresets.length) {
          presetsWrapEl.classList.add("is-visible");
          if (presetsCountEl) presetsCountEl.textContent = savedPresets.length + "/8";
          savedPresets.forEach(function (p) {
            var chip = document.createElement("div");
            chip.className = "dv-mixer-preset-chip" + (state.customPresetId === p.id && state.isMixed ? " is-active" : "");
            chip.setAttribute("role", "button");
            chip.tabIndex = 0;
            chip.title = p.name + " · " + String(p.color || "").toUpperCase();
            chip.innerHTML =
              '<span class="dv-mixer-preset-swatch" style="background:linear-gradient(135deg, ' + (p.c1 || p.color) + ' 0%, ' + p.color + ' 52%, ' + (p.secondary || p.color) + ' 100%)"></span>' +
              '<span class="dv-mixer-preset-name">' + p.name + '</span>';
            chip.addEventListener("click", function () {
              applyCustomPreset(p, false);
              setOpen(false);
            });
            chip.addEventListener("keydown", function (e) {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                applyCustomPreset(p, false);
                setOpen(false);
              }
            });

            var delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "dv-mixer-del-btn";
            delBtn.title = "删除该预设";
            delBtn.textContent = "×";
            delBtn.addEventListener("click", function (e) {
              e.stopPropagation();
              savedPresets = savedPresets.filter(function (item) { return item.id !== p.id; });
              if (state.customPresetId === p.id) state.customPresetId = null;
              savePersisted();
      syncBowlUI();
              renderList();
            });
            chip.appendChild(delBtn);
            presetsGridEl.appendChild(chip);
          });
        } else {
          presetsWrapEl.classList.remove("is-visible");
        }
      }
    }

    function spawnDroplets(cx, cy, colorA, colorB) {
      if (isMotionMuted()) return;
      var count = 6;
      for (var i = 0; i < count; i++) {
        (function (idx) {
          var el = document.createElement("span");
          el.className = "dv-mixer-droplet";
          var size = 3 + Math.random() * 3.5;
          el.style.width = size.toFixed(1) + "px";
          el.style.height = size.toFixed(1) + "px";
          el.style.left = cx.toFixed(1) + "px";
          el.style.top = cy.toFixed(1) + "px";
          el.style.background = idx % 2 === 0 ? colorB : colorA;
          document.body.appendChild(el);

          var angle = (Math.PI * 2 * idx) / count + (Math.random() - 0.5) * 0.5;
          var dist = 20 + Math.random() * 20;
          var vx = Math.cos(angle) * dist;
          var vy = Math.sin(angle) * dist - 8;
          var t0 = performance.now();
          var dur = 680 + Math.random() * 220;

          function step(now) {
            var p = Math.min(1, (now - t0) / dur);
            var ease = 1 - Math.pow(1 - p, 3);
            var dx = vx * ease;
            var dy = vy * ease + p * p * 18;
            var sc = 1 - p * 0.65;
            el.style.transform = "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0) scale(" + sc.toFixed(2) + ")";
            el.style.opacity = (1 - p).toFixed(3);
            if (p < 1) requestAnimationFrame(step);
            else el.remove();
          }
          requestAnimationFrame(step);
        })(i);
      }
    }

    function spawnPigmentWave(cx, cy, hexColor) {
      if (isMotionMuted()) return;
      var rgb = hexToRgb(hexColor);
      var wave = document.createElement("div");
      wave.className = "dv-mixer-wave";
      var maxR = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy));
      var dia = maxR * 2;
      wave.style.left = cx.toFixed(1) + "px";
      wave.style.top = cy.toFixed(1) + "px";
      wave.style.width = dia.toFixed(0) + "px";
      wave.style.height = dia.toFixed(0) + "px";
      wave.style.background = "radial-gradient(circle, rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + ",0.26) 0%, rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + ",0.11) 52%, transparent 72%)";
      document.body.appendChild(wave);

      var t0 = performance.now();
      var dur = 980;
      function step(now) {
        var p = Math.min(1, (now - t0) / dur);
        var ease = 1 - Math.pow(1 - p, 2.8);
        wave.style.transform = "translate(-50%, -50%) scale(" + ease.toFixed(4) + ")";
        wave.style.opacity = (1 - p * p).toFixed(3);
        if (p < 1) requestAnimationFrame(step);
        else wave.remove();
      }
      requestAnimationFrame(step);
    }

    var swirlRaf = 0;
    function runSwirlAnimation(prevColor, incomingColor, newBlended) {
      cancelAnimationFrame(swirlRaf);
      var rect = orbWrap.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;

      /* Squash & stretch catch impulse */
      orbSpring.impulse([5.4, -5.8, 240]);
      orbSpring.set([1, 1, 0]);
      spawnDroplets(cx, cy, prevColor, incomingColor);

      if (isMotionMuted()) {
        drawOrb(prevColor, incomingColor, newBlended, 2.2, 1, true);
        emitApply(false);
        return;
      }

      var t0 = performance.now();
      var dur = 1380;
      var startAngle = state.swirlAngle;
      var totalSpin = Math.PI * 6.8; /* 3.4 lush viscous turns */
      var applied = false;

      function tick(now) {
        var p = Math.min(1, (now - t0) / dur);
        /* Lush viscous swirl: lively start, lingering smooth settle */
        var spinEase = 1 - Math.pow(1 - p, 3.0);
        var ang = startAngle + totalSpin * spinEase;
        state.swirlAngle = ang;
        drawOrb(prevColor, incomingColor, newBlended, ang, p, true);

        if (!applied && p >= 0.44) {
          applied = true;
          spawnPigmentWave(cx, cy, newBlended);
          emitApply(false);
        }

        if (p < 1) {
          swirlRaf = requestAnimationFrame(tick);
        } else {
          drawOrb(prevColor, incomingColor, newBlended, ang, 1, true);
          if (!applied) emitApply(false);
        }
      }
      swirlRaf = requestAnimationFrame(tick);
    }

    function spawnTrailDot(x, y, color, size) {
      var dot = document.createElement("span");
      dot.className = "dv-mixer-trail";
      dot.style.width = size + "px";
      dot.style.height = size + "px";
      dot.style.margin = (-size / 2) + "px 0 0 " + (-size / 2) + "px";
      dot.style.left = x.toFixed(1) + "px";
      dot.style.top = y.toFixed(1) + "px";
      dot.style.background = color;
      dot.style.opacity = "0.55";
      document.body.appendChild(dot);

      var t0 = performance.now();
      var dur = 320;
      function fade(now) {
        var p = Math.min(1, (now - t0) / dur);
        dot.style.opacity = (0.55 * (1 - p)).toFixed(3);
        dot.style.transform = "scale(" + (1 - p * 0.72).toFixed(2) + ")";
        if (p < 1) requestAnimationFrame(fade);
        else dot.remove();
      }
      requestAnimationFrame(fade);
    }

    function launchFlyOrb(fromPt, incomingColor, onImpact) {
      var targetRect = orbWrap.getBoundingClientRect();
      var tx = targetRect.left + targetRect.width / 2;
      var ty = targetRect.top + targetRect.height / 2;
      var sx = fromPt ? fromPt.x : tx - 40;
      var sy = fromPt ? fromPt.y : ty + 140;

      if (isMotionMuted()) {
        onImpact();
        return;
      }

      var orb = document.createElement("div");
      orb.className = "dv-mixer-fly-orb";
      orb.style.background = "radial-gradient(circle at 32% 30%, #ffffff 0%, " + incomingColor + " 46%, " + incomingColor + " 100%)";
      orb.style.left = "0px";
      orb.style.top = "0px";
      document.body.appendChild(orb);

      /* Wide graceful arc bowing outward so user clearly enjoys the upward flight */
      var ctrlX = (sx + tx) * 0.5 + (sx > tx ? 64 : -64);
      var ctrlY = Math.min(sy, ty) - 48;

      var t0 = performance.now();
      var dur = 680;
      var lastTrail = 0;

      function step(now) {
        var p = Math.min(1, (now - t0) / dur);
        /* Gentle anticipation pop then smooth arc into the topbar orb */
        var u = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        var inv = 1 - u;
        var x = inv * inv * sx + 2 * inv * u * ctrlX + u * u * tx;
        var y = inv * inv * sy + 2 * inv * u * ctrlY + u * u * ty;

        var scaleX = 1 + Math.sin(u * Math.PI) * 0.36;
        var scaleY = 1 - Math.sin(u * Math.PI) * 0.16;
        var dx = 2 * inv * (ctrlX - sx) + 2 * u * (tx - ctrlX);
        var dy = 2 * inv * (ctrlY - sy) + 2 * u * (ty - ctrlY);
        var deg = Math.atan2(dy, dx) * 180 / Math.PI;

        orb.style.transform =
          "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) rotate(" + deg.toFixed(1) + "deg) scale(" + scaleX.toFixed(2) + "," + scaleY.toFixed(2) + ")";
        orb.style.opacity = p > 0.9 ? ((1 - p) / 0.1).toFixed(2) : "1";

        if (now - lastTrail > 44 && p > 0.06 && p < 0.9) {
          lastTrail = now;
          spawnTrailDot(x, y, incomingColor, 7 + Math.sin(u * Math.PI) * 4);
        }

        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          orb.remove();
          onImpact();
        }
      }
      requestAnimationFrame(step);
    }

    function setTheme(id, silent) {
      cancelAnimationFrame(swirlRaf);
      var t = findTheme(id);
      if (t && t.isCustom) {
        applyCustomPreset(t, silent);
        return;
      }
      state.activeId = t.id;
      state.mixWithId = null;
      state.customPresetId = null;
      state.customMixName = null;
      state.isMixed = false;
      state.mixCount = 0;
      state.c1 = t.color;
      state.c2 = t.secondary || t.color;
      state.blended = t.color;

      drawOrb(state.c1, state.c2, state.blended, 0, 0, false);
      if (!silent && !isMotionMuted()) {
        orbSpring.impulse([2.6, -2.4, -36]);
        orbSpring.set([1, 1, 0]);
        foley.detent();
      }
      renderList();
      emitApply(!!silent);
    }

    function mixWith(id, fromPt) {
      var target = findTheme(id);
      var prevColor = state.blended;
      var incomingColor = target.color;
      /* If mixing with the same single theme, mix its primary & secondary instead! */
      if (!state.isMixed && target.id === state.activeId && target.secondary && target.secondary !== target.color) {
        incomingColor = target.secondary;
      }
      var newBlended = blendPigmentHex(prevColor, incomingColor, 0.5);

      state.mixWithId = target.id;
      state.customPresetId = null;
      state.customMixName = null;
      state.isMixed = true;
      state.mixCount += 1;
      state.c1 = prevColor;
      state.c2 = incomingColor;
      state.blended = newBlended;

      setOpen(false);
      renderList();

      launchFlyOrb(fromPt, incomingColor, function () {
        foley.droplet();
        runSwirlAnimation(prevColor, incomingColor, newBlended);
      });
    }

    function mixCustomColor(hexColor, nameLabel, fromPt) {
      if (!hexColor) return;
      var prevColor = state.blended;
      var incomingColor = hexColor;
      var newBlended = blendPigmentHex(prevColor, incomingColor, 0.5);

      state.mixWithId = null;
      state.customPresetId = null;
      state.customMixName = describePigmentHex(incomingColor);
      state.isMixed = true;
      state.mixCount += 1;
      state.c1 = prevColor;
      state.c2 = incomingColor;
      state.blended = newBlended;

      setOpen(false);
      renderList();

      launchFlyOrb(fromPt, incomingColor, function () {
        foley.droplet();
        runSwirlAnimation(prevColor, incomingColor, newBlended);
      });
    }

    function triggerRandomMix(fromPt) {
      var candidates = themes.filter(function (t) { return t.id !== state.activeId && t.id !== state.mixWithId; });
      var pick = candidates.length ? candidates[Math.floor(Math.random() * candidates.length)] : themes[0];
      mixWith(pick.id, fromPt);
    }

    /* Events: Tap to toggle popover, Long-press (>=450ms) to random-mix */
    var holdTimer = 0;
    var holdFired = false;
    var holdStartX = 0, holdStartY = 0;

    function cancelTriggerHold() {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = 0;
      }
      trigger.classList.remove("is-charging");
    }

    trigger.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      holdFired = false;
      holdStartX = e.clientX;
      holdStartY = e.clientY;
      cancelTriggerHold();
      holdTimer = setTimeout(function () {
        trigger.classList.add("is-charging");
        holdTimer = setTimeout(function () {
          holdFired = true;
          cancelTriggerHold();
          foley.stamp();
          var r = trigger.getBoundingClientRect();
          triggerRandomMix({ x: r.left + r.width / 2, y: r.bottom + 72 });
        }, 300);
      }, 150);
    });

    trigger.addEventListener("pointermove", function (e) {
      if (!holdTimer) return;
      if (Math.hypot(e.clientX - holdStartX, e.clientY - holdStartY) > 10) {
        cancelTriggerHold();
      }
    });

    trigger.addEventListener("pointerup", cancelTriggerHold);
    trigger.addEventListener("pointercancel", cancelTriggerHold);
    trigger.addEventListener("pointerleave", cancelTriggerHold);

    trigger.addEventListener("click", function (e) {
      e.stopPropagation();
      if (holdFired) {
        holdFired = false;
        return;
      }
      setOpen(!isOpen);
    });

    trigger.addEventListener("dblclick", function (e) {
      e.preventDefault();
      e.stopPropagation();
      cancelTriggerHold();
      setOpen(false);
      foley.detent();
      var r = trigger.getBoundingClientRect();
      triggerRandomMix({ x: r.left + r.width / 2, y: r.bottom + 64 });
    });

    /* Hover wheel dial to step through themes like a camera mode wheel */
    var lastWheelAt = 0;
    trigger.addEventListener("wheel", function (e) {
      e.preventDefault();
      var now = performance.now();
      if (now - lastWheelAt < 180) return;
      lastWheelAt = now;
      var all = themes.concat(savedPresets);
      if (all.length < 2) return;
      var curId = state.customPresetId || state.activeId;
      var idx = 0;
      for (var i = 0; i < all.length; i++) {
        if (all[i].id === curId) { idx = i; break; }
      }
      var dir = e.deltaY > 0 ? 1 : -1;
      var next = all[(idx + dir + all.length) % all.length];
      setTheme(next.id, false);
    }, { passive: false });

    document.addEventListener("click", function (e) {
      if (isOpen && !popover.contains(e.target) && !trigger.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function (e) {
      if (isOpen && e.key === "Escape") setOpen(false);
    });

    window.addEventListener("resize", function () {
      if (isOpen) positionPopover();
    }, { passive: true });

    if (eyedropperBtn && typeof opts.onEyedropper === "function") {
      eyedropperBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        setOpen(false);
        foley.tap();
        opts.onEyedropper();
      });
    }

    if (cordEl && cordLineEl && cordBeadEl) {
      var cordDragging = false;
      var cordArmed = false;
      var cordStartX = 0, cordStartY = 0;
      var cordPullY = 0;

      var cordSpring = createSpring([0, 0], function (v) {
        var py = Math.max(-6, v[0]);
        var px = v[1];
        var scaleY = Math.max(0.55, (18 + py) / 18);
        cordLineEl.style.transform = "scaleY(" + scaleY.toFixed(3) + ")";
        cordBeadEl.style.transform =
          "translate3d(" + px.toFixed(1) + "px," + py.toFixed(1) + "px,0) rotate(" + (px * 1.4).toFixed(1) + "deg)";
      }, { k: 300, c: 14 });

      function fireCordMix() {
        var r = cordBeadEl.getBoundingClientRect();
        var origin = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        cordSpring.impulse([-12, (Math.random() - 0.5) * 6]);
        cordSpring.set([0, 0]);
        foley.stamp();
        triggerRandomMix(origin);
      }

      cordEl.addEventListener("pointerdown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        cordDragging = true;
        cordArmed = false;
        cordPullY = 0;
        cordStartX = e.clientX;
        cordStartY = e.clientY;
        if (cordEl.setPointerCapture) { try { cordEl.setPointerCapture(e.pointerId); } catch (_) {} }
      });

      cordEl.addEventListener("pointermove", function (e) {
        if (!cordDragging) return;
        var dy = Math.max(0, e.clientY - cordStartY);
        var dx = e.clientX - cordStartX;
        /* Nonlinear rubber resistance */
        cordPullY = (dy * 54) / (dy + 42);
        var swayX = (dx * 16) / (Math.abs(dx) + 26);
        cordSpring.set([cordPullY, swayX], true);
        var nowArmed = cordPullY >= 24;
        if (nowArmed !== cordArmed) {
          cordArmed = nowArmed;
          cordEl.classList.toggle("is-armed", cordArmed);
          if (cordTipEl) cordTipEl.textContent = cordArmed ? "松手甩出惊喜色 ✦" : "下拉随混";
          if (cordArmed) foley.detent();
        }
      });

      function endCord(e) {
        if (!cordDragging) return;
        cordDragging = false;
        var moved = Math.hypot((e.clientX || cordStartX) - cordStartX, (e.clientY || cordStartY) - cordStartY);
        cordEl.classList.remove("is-armed");
        if (cordTipEl) cordTipEl.textContent = "下拉随混";
        if (cordArmed || moved < 6) {
          cordArmed = false;
          if (moved < 6) {
            /* Gentle click tug animation before firing */
            cordSpring.set([20, 0], true);
          }
          fireCordMix();
        } else {
          cordSpring.set([0, 0]);
        }
      }

      cordEl.addEventListener("pointerup", endCord);
      cordEl.addEventListener("pointercancel", function () {
        cordDragging = false;
        cordArmed = false;
        cordEl.classList.remove("is-armed");
        cordSpring.set([0, 0]);
      });
      cordEl.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          fireCordMix();
        }
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (!state.isMixed) return;
        var label = currentLabel();
        var existing = null;
        for (var i = 0; i < savedPresets.length; i++) {
          if (savedPresets[i].color === state.blended && savedPresets[i].secondary === state.c2) {
            existing = savedPresets[i];
            break;
          }
        }
        if (!existing) {
          var preset = {
            id: "mix-" + Date.now().toString(36),
            isCustom: true,
            baseId: state.activeId,
            mixWithId: state.mixWithId,
            name: label,
            shortName: label,
            sub: "自定义混色 · " + state.blended.toUpperCase(),
            color: state.blended,
            c1: state.c1,
            secondary: state.c2,
            mixCount: state.mixCount
          };
          savedPresets.unshift(preset);
          if (savedPresets.length > 8) savedPresets.length = 8;
          state.customPresetId = preset.id;
          savePersisted();
      syncBowlUI();
          renderList();
        }
        foley.stamp();
        var old = saveBtn.textContent;
        saveBtn.textContent = "已存 ★";
        setTimeout(function () { saveBtn.textContent = old; }, 1400);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        setTheme(state.activeId, false);
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        var tokens = buildPaletteTokens(state.c1, state.c2, state.blended);
        var css = buildCssSnippet(tokens, labelEl.textContent);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(css).catch(function () {});
        }
        foley.tap();
        var old = copyBtn.textContent;
        copyBtn.textContent = "已复制 ✓";
        setTimeout(function () { copyBtn.textContent = old; }, 1400);
      });
    }

    /* Initial paint — restore persisted mixed/theme state if available */
    if (persistedState && persistedState.isMixed && persistedState.blended) {
      state.activeId = persistedState.activeId || state.activeId;
      state.mixWithId = persistedState.mixWithId || null;
      state.customPresetId = persistedState.customPresetId || null;
      state.customMixName = persistedState.customMixName
        ? (persistedState.customMixName.length > 4 ? describePigmentHex(persistedState.c2 || persistedState.blended) : persistedState.customMixName)
        : null;
      state.isMixed = true;
      state.mixCount = persistedState.mixCount || 1;
      state.c1 = persistedState.c1 || state.c1;
      state.c2 = persistedState.c2 || state.c2;
      state.blended = persistedState.blended;
      drawOrb(state.c1, state.c2, state.blended, 2.2, 1, true);
      renderList();
      emitApply(false);
    } else if (persistedState && persistedState.activeId && findTheme(persistedState.activeId).id === persistedState.activeId) {
      setTheme(persistedState.activeId, false);
    } else {
      setTheme(state.activeId, true);
    }

    return {
      setTheme: setTheme,
      mixWith: mixWith,
      mixCustomColor: mixCustomColor,
      reset: function () { setTheme(state.activeId, false); },
      setOpen: setOpen,
      getState: function () { return Object.assign({}, state); },
      getPresets: function () { return savedPresets.slice(); }
    };
  }

  /* ==========================================================================
     27. Phase 4A Engineering Micro-Interaction Primitives
     ========================================================================== */
  var _wiredHold = new WeakMap();
  var _wiredRipple = new WeakMap();
  var _wiredFold = new WeakMap();
  var _wiredMorph = new WeakMap();

  function spawnInkRipple(el, clientX, clientY) {
    if (!el || isMotionMuted()) return;
    var rect = el.getBoundingClientRect();
    var x = typeof clientX === "number" ? clientX - rect.left : rect.width / 2;
    var y = typeof clientY === "number" ? clientY - rect.top : rect.height / 2;
    var dia = Math.max(rect.width, rect.height) * 2.2;
    var span = document.createElement("span");
    span.className = "dv-ink-ripple";
    span.style.width = dia.toFixed(0) + "px";
    span.style.height = dia.toFixed(0) + "px";
    span.style.left = x.toFixed(1) + "px";
    span.style.top = y.toFixed(1) + "px";
    el.appendChild(span);
    setTimeout(function () { if (span.parentNode) span.remove(); }, 560);
  }

  function bindInkRipple(root) {
    var scope = root || document;
    var list = scope.matches && scope.matches("[data-dv-ripple]")
      ? [scope]
      : Array.prototype.slice.call(scope.querySelectorAll("[data-dv-ripple]"));
    list.forEach(function (el) {
      if (_wiredRipple.has(el)) return;
      el.classList.add("dv-ripple-host");
      function onDown(e) {
        if (e.button !== undefined && e.button !== 0) return;
        spawnInkRipple(el, e.clientX, e.clientY);
      }
      el.addEventListener("pointerdown", onDown);
      _wiredRipple.set(el, {
        destroy: function () { el.removeEventListener("pointerdown", onDown); _wiredRipple.delete(el); }
      });
    });
  }

  /* Multi-stage Press Duration Engine (Tap 0~160ms | Charge 160~holdMs | Hold >= holdMs) */
  function initHoldAction(el, opts) {
    if (!el) return null;
    if (_wiredHold.has(el)) return _wiredHold.get(el);
    opts = opts || {};
    var holdMs = Number(opts.holdMs || el.getAttribute("data-dv-hold")) || 650;
    var tapThreshold = Number(opts.tapMs) || 160;

    el.classList.add("dv-hold-action");
    var svgNS = "http://www.w3.org/2000/svg";
    var ring = document.createElementNS(svgNS, "svg");
    ring.setAttribute("class", "dv-hold-ring");
    ring.setAttribute("aria-hidden", "true");
    var rectEl = document.createElementNS(svgNS, "rect");
    ring.appendChild(rectEl);
    el.appendChild(ring);

    var perimeter = 200;
    function syncRingGeometry() {
      var w = el.offsetWidth + 6;
      var h = el.offsetHeight + 6;
      var cs = getComputedStyle(el);
      var r = Math.min(h / 2, (parseFloat(cs.borderTopLeftRadius) || 10) + 2);
      ring.setAttribute("viewBox", "0 0 " + w + " " + h);
      rectEl.setAttribute("x", "1.5");
      rectEl.setAttribute("y", "1.5");
      rectEl.setAttribute("width", String(Math.max(4, w - 3)));
      rectEl.setAttribute("height", String(Math.max(4, h - 3)));
      rectEl.setAttribute("rx", String(r));
      rectEl.setAttribute("ry", String(r));
      perimeter = 2 * ((w - 3) + (h - 3) - 2 * r) + 2 * Math.PI * r;
      rectEl.style.strokeDasharray = perimeter.toFixed(1);
      rectEl.style.strokeDashoffset = perimeter.toFixed(1);
    }

    var active = false;
    var fired = false;
    var t0 = 0;
    var startX = 0, startY = 0;
    var rafId = 0;
    var pointerId = null;

    function setStage(stage, progress) {
      el.setAttribute("data-hold-stage", stage);
      if (typeof opts.onProgress === "function") opts.onProgress(progress, stage);
    }

    function resetHold() {
      cancelAnimationFrame(rafId);
      active = false;
      pointerId = null;
      el.removeAttribute("data-pressing");
      setStage("idle", 0);
      rectEl.style.strokeDashoffset = perimeter.toFixed(1);
    }

    function tick(now) {
      if (!active) return;
      var elapsed = now - t0;
      if (elapsed >= holdMs) {
        fired = true;
        active = false;
        el.removeAttribute("data-pressing");
        rectEl.style.strokeDashoffset = "0";
        setStage("triggered", 1);
        foley.stamp();
        if (typeof opts.onHold === "function") opts.onHold({ target: el });
        el.dispatchEvent(new CustomEvent("dv:hold", { bubbles: true }));
        setTimeout(function () {
          if (!active) resetHold();
        }, 420);
        return;
      }
      if (elapsed >= tapThreshold) {
        var frac = Math.min(1, (elapsed - tapThreshold) / Math.max(1, holdMs - tapThreshold));
        setStage("charging", frac);
        rectEl.style.strokeDashoffset = (perimeter * (1 - frac)).toFixed(1);
      }
      rafId = requestAnimationFrame(tick);
    }

    function startPress(x, y, pid) {
      syncRingGeometry();
      active = true;
      fired = false;
      startX = x;
      startY = y;
      pointerId = pid;
      t0 = performance.now();
      el.setAttribute("data-pressing", "true");
      spawnInkRipple(el, x, y);

      if (isMotionMuted()) {
        /* Reduced-motion / off: keep functional timing without rAF frames */
        setStage("charging", 0.5);
        rafId = setTimeout(function () {
          if (!active) return;
          fired = true;
          active = false;
          el.removeAttribute("data-pressing");
          setStage("triggered", 1);
          if (typeof opts.onHold === "function") opts.onHold({ target: el });
          el.dispatchEvent(new CustomEvent("dv:hold", { bubbles: true }));
          setTimeout(resetHold, 220);
        }, holdMs);
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    function finishPress(allowTap) {
      if (!active) return;
      var elapsed = performance.now() - t0;
      if (isMotionMuted()) clearTimeout(rafId);
      resetHold();
      if (allowTap && !fired && elapsed < holdMs) {
        foley.tap();
        if (typeof opts.onTap === "function") opts.onTap({ target: el });
        el.dispatchEvent(new CustomEvent("dv:tap", { bubbles: true }));
      }
    }

    function onPointerDown(e) {
      if (e.button !== 0 || el.disabled) return;
      if (el.setPointerCapture) {
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      }
      startPress(e.clientX, e.clientY, e.pointerId);
    }
    function onPointerMove(e) {
      if (!active || (pointerId !== null && e.pointerId !== pointerId)) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 10) {
        finishPress(false);
      }
    }
    function onPointerUp(e) {
      if (pointerId !== null && e.pointerId !== pointerId) return;
      finishPress(true);
    }
    function onPointerCancel() { finishPress(false); }
    function onKeyDown(e) {
      if ((e.key === " " || e.key === "Enter") && !e.repeat && !active && !el.disabled) {
        e.preventDefault();
        var r = el.getBoundingClientRect();
        startPress(r.left + r.width / 2, r.top + r.height / 2, null);
      }
    }
    function onKeyUp(e) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        finishPress(true);
      }
    }

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerCancel);
    el.addEventListener("keydown", onKeyDown);
    el.addEventListener("keyup", onKeyUp);

    var api = {
      reset: resetHold,
      destroy: function () {
        resetHold();
        el.removeEventListener("pointerdown", onPointerDown);
        el.removeEventListener("pointermove", onPointerMove);
        el.removeEventListener("pointerup", onPointerUp);
        el.removeEventListener("pointercancel", onPointerCancel);
        el.removeEventListener("keydown", onKeyDown);
        el.removeEventListener("keyup", onKeyUp);
        if (ring.parentNode) ring.remove();
        _wiredHold.delete(el);
      }
    };
    _wiredHold.set(el, api);
    return api;
  }

  /* Paper Corner Fold Border Morph */
  function initCornerFold(el, opts) {
    if (!el) return null;
    if (_wiredFold.has(el)) return _wiredFold.get(el);
    opts = opts || {};
    el.classList.add("dv-corner-fold");

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dv-corner-fold-btn";
    btn.setAttribute("aria-label", opts.ariaLabel || "折起或展开卡片纸角");
    btn.innerHTML = '<span class="dv-corner-fold-under"></span><span class="dv-corner-fold-flap"></span>';
    el.appendChild(btn);

    var folded = el.getAttribute("data-folded") === "true" || !!opts.folded;
    function setFolded(next, silent) {
      folded = !!next;
      el.setAttribute("data-folded", folded ? "true" : "false");
      btn.setAttribute("aria-pressed", folded ? "true" : "false");
      if (!silent) {
        foley.paper();
        if (typeof opts.onChange === "function") opts.onChange(folded);
        el.dispatchEvent(new CustomEvent("dv:fold", { bubbles: true, detail: { folded: folded } }));
      }
    }
    setFolded(folded, true);

    function onClick(e) {
      e.stopPropagation();
      setFolded(!folded, false);
    }
    btn.addEventListener("click", onClick);

    var api = {
      setFolded: function (v) { setFolded(v, false); },
      isFolded: function () { return folded; },
      destroy: function () {
        btn.removeEventListener("click", onClick);
        if (btn.parentNode) btn.remove();
        _wiredFold.delete(el);
      }
    };
    _wiredFold.set(el, api);
    return api;
  }

  /* 4 Continuous Morph SVG Icons (menu | lock | bookmark | plane) */
  var MORPH_SVGS = {
    menu:
      '<svg class="dv-morph-svg dv-morph-svg--menu" viewBox="0 0 24 24" aria-hidden="true">' +
        '<line class="m-top" x1="4" y1="7" x2="20" y2="7"/>' +
        '<line class="m-mid" x1="4" y1="12" x2="20" y2="12"/>' +
        '<line class="m-bot" x1="4" y1="17" x2="20" y2="17"/>' +
      '</svg>',
    lock:
      '<svg class="dv-morph-svg dv-morph-svg--lock" viewBox="0 0 24 24" aria-hidden="true">' +
        '<path class="l-shackle" d="M8 10V7.5a4 4 0 0 1 8 0V10"/>' +
        '<rect class="l-body" x="5.5" y="10" width="13" height="10" rx="2.5"/>' +
        '<circle cx="12" cy="15" r="1.2" fill="currentColor" stroke="none"/>' +
      '</svg>',
    bookmark:
      '<svg class="dv-morph-svg dv-morph-svg--bookmark" viewBox="0 0 24 24" aria-hidden="true">' +
        '<path class="bm-ribbon" d="M6.5 4.5h11a1 1 0 0 1 1 1v14.8l-6.5-4.1-6.5 4.1V5.5a1 1 0 0 1 1-1z"/>' +
      '</svg>',
    plane:
      '<svg class="dv-morph-svg dv-morph-svg--plane" viewBox="0 0 24 24" aria-hidden="true">' +
        '<g class="p-craft">' +
          '<path d="M21 3 10.5 13.5"/>' +
          '<path d="M21 3 14.5 21 10.5 13.5 3 9.5 21 3z"/>' +
        '</g>' +
      '</svg>'
  };

  function initMorphIcon(el, opts) {
    if (!el) return null;
    if (_wiredMorph.has(el)) return _wiredMorph.get(el);
    opts = opts || {};
    var kind = opts.kind || el.getAttribute("data-dv-morph-icon") || "menu";
    if (!MORPH_SVGS[kind]) kind = "menu";

    el.classList.add("dv-morph-btn");
    var slot = el.querySelector("[data-morph-slot]");
    if (slot) {
      slot.innerHTML = MORPH_SVGS[kind];
    } else if (!el.querySelector(".dv-morph-svg")) {
      el.insertAdjacentHTML("afterbegin", MORPH_SVGS[kind]);
    }

    var cycles = {
      menu: ["menu", "back", "close"],
      lock: ["unlocked", "locked"],
      bookmark: ["idle", "saved"],
      plane: ["idle", "flying"]
    };
    var seq = cycles[kind];
    var cur = el.getAttribute("data-morph-state") || seq[0];
    el.setAttribute("data-morph-state", cur);

    function setState(next, silent) {
      cur = next;
      el.setAttribute("data-morph-state", cur);
      if (!silent) {
        if (kind === "lock") foley.detent();
        else if (kind === "bookmark") foley.droplet();
        else if (kind === "plane") foley.paper();
        else foley.tap();
        if (typeof opts.onChange === "function") opts.onChange(cur);
        el.dispatchEvent(new CustomEvent("dv:morph", { bubbles: true, detail: { kind: kind, state: cur } }));
      }
      if (kind === "plane" && cur === "flying") {
        setTimeout(function () {
          cur = "idle";
          el.setAttribute("data-morph-state", "idle");
        }, isMotionMuted() ? 60 : 700);
      }
    }

    function onClick() {
      if (opts.autoCycle === false) return;
      if (kind === "plane") {
        if (cur === "flying") return;
        setState("flying", false);
        return;
      }
      var idx = seq.indexOf(cur);
      setState(seq[(idx + 1) % seq.length], false);
    }
    el.addEventListener("click", onClick);

    var api = {
      setState: function (s) { setState(s, false); },
      getState: function () { return cur; },
      destroy: function () {
        el.removeEventListener("click", onClick);
        _wiredMorph.delete(el);
      }
    };
    _wiredMorph.set(el, api);
    return api;
  }

  /* ==========================================================================
     28. Phase 4B: Zero-Reflow Micro-Type, Rinse Cup Reset & Eyedropper Mix
     ========================================================================== */
  var _wiredDigits = new WeakMap();
  var _wiredSlot = new WeakMap();
  var _wiredRinse = new WeakMap();

  /* Zero-Reflow Tabular Digit Roll */
  function initDigitRoll(el, opts) {
    if (!el) return null;
    if (_wiredDigits.has(el)) return _wiredDigits.get(el);
    opts = opts || {};
    el.classList.add("dv-digit-roll");

    var initial = opts.value !== undefined ? Number(opts.value) : (parseInt(el.textContent, 10) || 0);
    var cols = [];
    var curVal = null;

    function buildCol(d) {
      var col = document.createElement("span");
      col.className = "dv-digit-col";
      var strip = document.createElement("span");
      strip.className = "dv-digit-strip";
      for (var i = 0; i <= 9; i++) {
        var s = document.createElement("span");
        s.textContent = String(i);
        strip.appendChild(s);
      }
      col.appendChild(strip);
      var sp = createSpring([d], function (v) {
        strip.style.transform = "translate3d(0," + (-v[0] * 10).toFixed(3) + "%,0)";
      }, { k: 340, c: 24 });
      strip.style.transform = "translate3d(0," + (-d * 10) + "%,0)";
      return { col: col, strip: strip, spring: sp, digit: d };
    }

    function setValue(nextVal, silent) {
      var n = Math.max(0, Math.round(Number(nextVal) || 0));
      if (n === curVal) return;
      curVal = n;
      var str = String(n);
      while (cols.length < str.length) {
        var c = buildCol(0);
        el.insertBefore(c.col, cols.length ? cols[0].col : null);
        cols.unshift(c);
      }
      while (cols.length > str.length) {
        var removed = cols.shift();
        if (removed && removed.col.parentNode) removed.col.remove();
      }
      for (var i = 0; i < str.length; i++) {
        var target = parseInt(str.charAt(i), 10) || 0;
        cols[i].digit = target;
        if (silent || isMotionMuted()) {
          cols[i].spring.set([target], true);
        } else {
          cols[i].spring.set([target]);
        }
      }
    }

    el.textContent = "";
    setValue(initial, true);

    var api = {
      setValue: function (v) { setValue(v, false); },
      getValue: function () { return curVal; },
      destroy: function () { _wiredDigits.delete(el); }
    };
    _wiredDigits.set(el, api);
    return api;
  }

  /* Zero-Reflow Dual-Slot Label Flip (supports CJK / Latin seamlessly) */
  function initSlotLabel(el, opts) {
    if (!el) return null;
    if (_wiredSlot.has(el)) return _wiredSlot.get(el);
    opts = opts || {};
    el.classList.add("dv-slot-label");
    var curText = opts.text !== undefined ? String(opts.text) : String(el.textContent || "").trim();
    el.textContent = "";

    var slotA = document.createElement("span");
    var slotB = document.createElement("span");
    slotA.textContent = curText;
    slotB.style.opacity = "0";
    slotB.style.transform = "translate3d(0,110%,0)";
    el.appendChild(slotA);
    el.appendChild(slotB);

    var activeSlot = slotA;
    var idleSlot = slotB;
    var animDir = 1;

    var sp = createSpring([1], function (v) {
      var p = v[0];
      var outY = -p * 110 * animDir;
      var inY = (1 - p) * 110 * animDir;
      idleSlot.style.transform = "translate3d(0," + outY.toFixed(1) + "%,0)";
      idleSlot.style.opacity = Math.max(0, 1 - p * 1.4).toFixed(3);
      activeSlot.style.transform = "translate3d(0," + inY.toFixed(1) + "%,0)";
      activeSlot.style.opacity = Math.min(1, p * 1.35).toFixed(3);
    }, { k: 340, c: 24 });

    function setText(nextText, dir) {
      var next = String(nextText == null ? "" : nextText);
      if (next === curText) return;
      curText = next;
      animDir = dir === -1 ? -1 : 1;
      var prev = activeSlot;
      activeSlot = idleSlot;
      idleSlot = prev;
      activeSlot.textContent = next;
      if (isMotionMuted()) {
        idleSlot.style.opacity = "0";
        activeSlot.style.opacity = "1";
        activeSlot.style.transform = "translate3d(0,0,0)";
        return;
      }
      sp.set([0], true);
      sp.set([1]);
    }

    var api = {
      setText: setText,
      getText: function () { return curText; },
      destroy: function () { _wiredSlot.delete(el); }
    };
    _wiredSlot.set(el, api);
    return api;
  }

  /* Rinse Brush Water Cup Reset Button (1D Spring Wave + Ink Cloud Clear) */
  function initRinseReset(el, opts) {
    if (!el) return null;
    if (_wiredRinse.has(el)) return _wiredRinse.get(el);
    opts = opts || {};
    el.classList.add("dv-rinse-btn");
    el.type = el.type || "button";
    el.setAttribute("aria-label", opts.ariaLabel || "洗笔水杯 · 清空全部筛选");
    el.title = opts.title || "洗笔水杯 · 点此清空全部筛选";
    el.innerHTML = '<canvas class="dv-rinse-canvas" width="56" height="56" aria-hidden="true"></canvas>';

    var canvas = el.querySelector("canvas");
    var ctx = canvas.getContext("2d");
    var N = 12;
    var h = new Float32Array(N);
    var v = new Float32Array(N);
    var cloudAlpha = 0;
    var cloudColor = { r: 73, g: 150, b: 202 };
    var rafId = 0;

    function getWaterColors() {
      var cs = getComputedStyle(document.documentElement);
      var accent = (cs.getPropertyValue("--dv-accent") || "#4996CA").trim();
      var rgb = accent.charAt(0) === "#" ? hexToRgb(accent) : { r: 73, g: 150, b: 202 };
      return rgb;
    }

    function drawCup() {
      var w = 56, ch = 56, cx = 28, cy = 28, rad = 25;
      ctx.clearRect(0, 0, w, ch);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.clip();

      var baseRgb = getWaterColors();
      var waterY = 30;
      ctx.beginPath();
      ctx.moveTo(0, ch);
      for (var i = 0; i < N; i++) {
        var x = (i / (N - 1)) * w;
        var y = waterY + h[i];
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, ch);
      ctx.closePath();

      var waterGrad = ctx.createLinearGradient(0, waterY - 6, 0, ch);
      waterGrad.addColorStop(0, "rgba(" + baseRgb.r + "," + baseRgb.g + "," + baseRgb.b + ",0.34)");
      waterGrad.addColorStop(1, "rgba(" + baseRgb.r + "," + baseRgb.g + "," + baseRgb.b + ",0.62)");
      ctx.fillStyle = waterGrad;
      ctx.fill();

      /* Ink cloud bloom when rinsing */
      if (cloudAlpha > 0.01) {
        var cg = ctx.createRadialGradient(cx, waterY + 6, 2, cx, waterY + 8, 22);
        cg.addColorStop(0, "rgba(" + cloudColor.r + "," + cloudColor.g + "," + cloudColor.b + "," + (cloudAlpha * 0.78).toFixed(3) + ")");
        cg.addColorStop(1, "rgba(" + cloudColor.r + "," + cloudColor.g + "," + cloudColor.b + ",0)");
        ctx.fillStyle = cg;
        ctx.fillRect(0, 0, w, ch);
      }

      /* Surface meniscus highlight */
      ctx.beginPath();
      for (var j = 0; j < N; j++) {
        var sx = (j / (N - 1)) * w;
        var sy = waterY + h[j];
        if (j === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = "rgba(255,255,255,0.72)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      /* Glass rim highlight */
      ctx.beginPath();
      ctx.arc(20, 17, 7, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fill();

      ctx.restore();
    }

    function step() {
      var energy = cloudAlpha;
      for (var i = 0; i < N; i++) {
        var force = -0.18 * h[i];
        if (i > 0) force += 0.22 * (h[i - 1] - h[i]);
        if (i < N - 1) force += 0.22 * (h[i + 1] - h[i]);
        v[i] = (v[i] + force) * 0.9;
      }
      for (var j = 0; j < N; j++) {
        h[j] += v[j];
        energy += Math.abs(h[j]) + Math.abs(v[j]);
      }
      if (cloudAlpha > 0) cloudAlpha = Math.max(0, cloudAlpha - 0.022);
      drawCup();
      if (energy > 0.04) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = 0;
      }
    }

    function wake() {
      if (!rafId && !isMotionMuted()) rafId = requestAnimationFrame(step);
    }

    function splash(strength, hex) {
      if (hex && hex.charAt(0) === "#") cloudColor = hexToRgb(hex);
      else cloudColor = getWaterColors();
      var mid = Math.floor(N / 2);
      v[mid] += strength;
      if (mid > 0) v[mid - 1] += strength * 0.55;
      if (mid < N - 1) v[mid + 1] += strength * 0.55;
      if (strength > 2.5) cloudAlpha = 1;
      if (isMotionMuted()) {
        drawCup();
        return;
      }
      wake();
    }

    function spawnFallingDrops(colors) {
      if (isMotionMuted()) return;
      var rect = el.getBoundingClientRect();
      var tx = rect.left + rect.width / 2;
      var ty = rect.top + rect.height / 2;
      var palette = Array.isArray(colors) && colors.length ? colors : ["#4996CA", "#FEA182", "#5F8D6B"];
      palette.slice(0, 3).forEach(function (col, idx) {
        var dot = document.createElement("span");
        dot.className = "dv-rinse-drop";
        dot.style.background = col;
        var sx = tx + (idx - 1) * 16;
        var sy = ty - 28 - idx * 6;
        dot.style.left = sx.toFixed(1) + "px";
        dot.style.top = sy.toFixed(1) + "px";
        document.body.appendChild(dot);
        var t0 = performance.now() + idx * 55;
        var dur = 240;
        function fall(now) {
          if (now < t0) { requestAnimationFrame(fall); return; }
          var p = Math.min(1, (now - t0) / dur);
          var ease = p * p;
          dot.style.transform = "translate3d(" + ((tx - sx) * ease).toFixed(1) + "px," + ((ty - sy) * ease).toFixed(1) + "px,0) scale(" + (1 - p * 0.4).toFixed(2) + ")";
          dot.style.opacity = (1 - p * 0.6).toFixed(2);
          if (p < 1) requestAnimationFrame(fall);
          else {
            dot.remove();
            if (idx === 0) splash(6.2, col);
          }
        }
        requestAnimationFrame(fall);
      });
    }

    function onEnter() { splash(1.8); }
    function onClick() {
      foley.droplet();
      var dropColors = typeof opts.getColors === "function" ? opts.getColors() : null;
      spawnFallingDrops(dropColors);
      if (isMotionMuted()) splash(4.5);
      if (typeof opts.onReset === "function") opts.onReset();
      el.dispatchEvent(new CustomEvent("dv:rinse", { bubbles: true }));
    }

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("click", onClick);
    drawCup();

    var api = {
      setDirty: function (dirty) {
        el.classList.toggle("is-dirty", !!dirty);
        if (dirty) splash(1.6);
      },
      rinse: onClick,
      destroy: function () {
        cancelAnimationFrame(rafId);
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("click", onClick);
        _wiredRinse.delete(el);
      }
    };
    _wiredRinse.set(el, api);
    return api;
  }

  /* Eyedropper Pigment Mix: Pick any [data-dv-pigment] card & fly orb into topbar mixer */
  function initEyedropperMix(mixerApi, opts) {
    if (!mixerApi || typeof mixerApi.mixCustomColor !== "function") return null;
    opts = opts || {};
    var selector = opts.selector || "[data-dv-pigment]";
    var active = false;

    var hud = document.createElement("div");
    hud.className = "dv-eyedropper-hud";
    hud.innerHTML =
      '<span class="dv-eyedropper-dot" data-eye-dot></span>' +
      '<span data-eye-text>画笔蘸色中：点击任意风格卡片蘸取主色</span>' +
      '<button type="button" class="dv-eyedropper-cancel" data-eye-cancel>Esc 取消</button>';
    document.body.appendChild(hud);

    var cursorEl = document.createElement("div");
    cursorEl.className = "dv-eyedropper-cursor";
    cursorEl.innerHTML =
      '<span class="dv-eyedropper-cursor-tip" data-cur-tip></span>' +
      '<svg class="dv-eyedropper-cursor-brush" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M18.4 3.6a2.1 2.1 0 0 1 3 3L11.5 16.5l-4.2 1.2 1.2-4.2L18.4 3.6z" fill="#fff" stroke="#222"/>' +
        '<path d="M15.6 6.4l2 2" stroke="#222"/>' +
        '<path d="M7.3 17.7c-1.5.4-2.8 1.5-3.3 2.8 1.6.1 3.4-.4 4.4-1.5" fill="var(--dv-accent)" stroke="#222"/>' +
      '</svg>';
    document.body.appendChild(cursorEl);

    var dotEl = hud.querySelector("[data-eye-dot]");
    var textEl = hud.querySelector("[data-eye-text]");
    var cancelBtn = hud.querySelector("[data-eye-cancel]");
    var curTipEl = cursorEl.querySelector("[data-cur-tip]");

    function setActive(next) {
      active = !!next;
      document.body.classList.toggle("dv-eyedropper-active", active);
      hud.classList.toggle("is-open", active);
      cursorEl.classList.toggle("is-visible", active);
      if (active) {
        textEl.textContent = "画笔蘸色中：点击任意风格卡片蘸取主色";
      } else {
        cursorEl.classList.remove("is-picking");
        /* Clear HUD text/dot so no stale eyedropper state lingers in the DOM
           (visible on reopen / screen-reader) after exit or refresh. */
        textEl.textContent = "";
        dotEl.style.background = "";
        curTipEl.style.background = "";
      }
    }

    function onPointerMove(e) {
      if (!active) return;
      cursorEl.style.transform = "translate3d(" + e.clientX.toFixed(1) + "px," + e.clientY.toFixed(1) + "px,0)";
      var card = e.target && e.target.closest ? e.target.closest(selector) : null;
      if (card) {
        var col = card.getAttribute("data-dv-pigment");
        if (col) {
          var zhColor = describePigmentHex(col);
          dotEl.style.background = col;
          curTipEl.style.background = col;
          cursorEl.classList.add("is-picking");
          textEl.textContent = "蘸取「" + zhColor + "」(" + col.toUpperCase() + ")";
        }
      } else {
        cursorEl.classList.remove("is-picking");
      }
    }

    function onClickCapture(e) {
      if (!active) return;
      if (hud.contains(e.target)) return;
      var card = e.target && e.target.closest ? e.target.closest(selector) : null;
      if (!card) {
        setActive(false);
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      var col = card.getAttribute("data-dv-pigment");
      setActive(false);
      if (col) {
        mixerApi.mixCustomColor(col, describePigmentHex(col), { x: e.clientX, y: e.clientY });
      }
    }

    function onKeyDown(e) {
      if (!active || e.key !== "Escape") return;
      /* Capture phase + stopPropagation: Esc must exit eyedropper mode even
         when focus sits in the mixer/search and other Esc handlers exist. */
      e.preventDefault();
      e.stopPropagation();
      setActive(false);
    }

    /* pointerdown (not click) so the cancel button responds before any
       capture-phase click handling or overlay can swallow the tap. */
    cancelBtn.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      e.stopPropagation();
      setActive(false);
    });
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("click", onClickCapture, true);
    document.addEventListener("keydown", onKeyDown, true);

    return {
      start: function () { setActive(true); },
      stop: function () { setActive(false); },
      isActive: function () { return active; },
      destroy: function () {
        setActive(false);
        document.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("click", onClickCapture, true);
        document.removeEventListener("keydown", onKeyDown, true);
        if (hud.parentNode) hud.remove();
        if (cursorEl.parentNode) cursorEl.remove();
      }
    };
  }

  /* ==========================================================================
     29. Phase 4C: Masking Tape Peel, Ink Stamp, Selection Highlighter & Topbar
     ========================================================================== */
  var _wiredPeel = new WeakMap();
  var _wiredStamp = new WeakMap();

  /* 1. Masking Tape Peel Reveal — Physical 2D Fold-Back & Torn Fiber Flecks */
  function initPeelReveal(el, opts) {
    if (!el) return null;
    if (_wiredPeel.has(el)) return _wiredPeel.get(el);
    opts = opts || {};
    var label = opts.label || el.getAttribute("data-peel-label") || "向右撕开美纹纸胶带 →";
    var secretHtml = el.innerHTML;

    el.classList.add("dv-peel-wrap");
    el.innerHTML =
      '<div class="dv-peel-stage">' +
        '<div class="dv-peel-secret">' + secretHtml + '</div>' +
        '<div class="dv-peel-residue" aria-hidden="true"></div>' +
        '<div class="dv-peel-stub" aria-hidden="true"></div>' +
        '<div class="dv-peel-tape" role="button" tabindex="0" aria-label="' + label + '">' +
          '<span class="dv-peel-tab" aria-hidden="true"></span>' +
          '<span class="dv-peel-label">' + label + '</span>' +
          '<span class="dv-peel-right" aria-hidden="true">' +
            '<span class="dv-peel-hint-chip">52%</span>' +
            '<span class="dv-peel-arrow">⇢</span>' +
          '</span>' +
        '</div>' +
        '<div class="dv-peel-shadow" aria-hidden="true"></div>' +
        '<div class="dv-peel-flap" aria-hidden="true"><span class="dv-peel-flap-crease"></span></div>' +
        '<button type="button" class="dv-peel-reapply">重新贴上</button>' +
      '</div>';

    var secret = el.querySelector(".dv-peel-secret");
    var tape = el.querySelector(".dv-peel-tape");
    var hintChip = el.querySelector(".dv-peel-hint-chip");
    var shadow = el.querySelector(".dv-peel-shadow");
    var flap = el.querySelector(".dv-peel-flap");
    var reapplyBtn = el.querySelector(".dv-peel-reapply");

    var peeled = false;
    var dragging = false;
    var startX = 0;
    var startY = 0;
    var width = 260;
    var curFrac = 0;
    var curSkew = 0;
    var lastTickBucket = 0;

    function spawnFiberFlecks() {
      if (isMotionMuted()) return;
      var r = el.getBoundingClientRect();
      for (var i = 0; i < 4; i++) {
        (function (idx) {
          var fleck = document.createElement("span");
          fleck.className = "dv-peel-fleck";
          var w = 3 + Math.random() * 4;
          var h = 2 + Math.random() * 2.5;
          var x0 = r.left + r.width * (0.58 + idx * 0.1);
          var y0 = r.top + r.height * (0.2 + Math.random() * 0.6);
          fleck.style.width = w.toFixed(1) + "px";
          fleck.style.height = h.toFixed(1) + "px";
          fleck.style.left = x0.toFixed(1) + "px";
          fleck.style.top = y0.toFixed(1) + "px";
          document.body.appendChild(fleck);
          var dx = 22 + Math.random() * 34;
          var dy = 12 + Math.random() * 26;
          var rot = (Math.random() - 0.5) * 160;
          var anim = fleck.animate([
            { transform: "translate3d(0,0,0) rotate(0deg)", opacity: 0.92 },
            { transform: "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0) rotate(" + rot.toFixed(1) + "deg)", opacity: 0 }
          ], { duration: 420 + idx * 55, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
          anim.onfinish = function () { if (fleck.parentNode) fleck.parentNode.removeChild(fleck); };
        })(i);
      }
    }

    function renderPeel(p, skew) {
      var clamped = Math.max(0, Math.min(1.18, p));
      var pVis = Math.min(1, clamped);
      var skewAmt = Math.max(-1, Math.min(1, skew));

      /* Progressive secret unblur so peeking halfway reveals a soft glimpse */
      var blurPx = Math.max(0, (1 - pVis * 1.15) * 3.5);
      secret.style.filter = blurPx > 0.08 ? "blur(" + blurPx.toFixed(2) + "px)" : "none";
      secret.style.opacity = (0.45 + 0.55 * pVis).toFixed(3);

      /* Angled tear crease polygon: pulling up/down leads top/bottom corner ahead */
      var tiltPct = skewAmt * 7.5 * Math.sin(Math.min(1, pVis) * Math.PI);
      var topPct = Math.max(0, Math.min(100, pVis * 100 + tiltPct));
      var botPct = Math.max(0, Math.min(100, pVis * 100 - tiltPct));
      if (pVis <= 0.004) {
        tape.style.clipPath = "";
      } else {
        tape.style.clipPath =
          "polygon(" + topPct.toFixed(2) + "% 0%, 100% 0%, 98.8% 14%, 100% 30%, 98.6% 50%, 100% 72%, 98.9% 100%, " +
          botPct.toFixed(2) + "% 100%)";
      }
      tape.style.opacity = pVis > 0.88 ? Math.max(0, (1 - pVis) / 0.12).toFixed(3) : "1";

      /* 3D folded-back adhesive flap + dynamic cast shadow ahead of the fold */
      var flapActive = clamped > 0.015 && clamped < 1.15;
      var creaseX = clamped * width;
      var flapW = Math.min(clamped * width * 0.88, width * 0.54);
      var flyAlpha = clamped > 0.92 ? Math.max(0, 1 - (clamped - 0.92) / 0.24) : 1;
      var rotDeg = skewAmt * 6.5 + (clamped > 0.85 ? (clamped - 0.85) * 42 : 0);
      var liftY = skewAmt * 5 - Math.sin(pVis * Math.PI) * 3;

      flap.style.opacity = flapActive ? flyAlpha.toFixed(3) : "0";
      flap.style.width = flapW.toFixed(1) + "px";
      flap.style.transform =
        "translate3d(" + creaseX.toFixed(1) + "px," + liftY.toFixed(1) + "px,0) rotate(" + rotDeg.toFixed(2) + "deg)";

      shadow.style.opacity = (pVis > 0.02 && pVis < 0.94) ? (Math.sin(pVis * Math.PI) * 0.95).toFixed(3) : "0";
      shadow.style.transform =
        "translate3d(" + (creaseX + Math.min(flapW * 0.35, 22)).toFixed(1) + "px,0,0) scaleX(" + (0.7 + pVis * 0.8).toFixed(2) + ")";

      el.classList.toggle("is-armed", dragging && pVis >= 0.52);
      if (hintChip) {
        if (dragging && pVis > 0.04) {
          hintChip.textContent = pVis >= 0.52 ? "松手撕下" : Math.round(pVis * 100) + "%";
        } else {
          hintChip.textContent = "拉起撕开";
        }
      }
    }

    var peelSpring = createSpring([0, 0], function (v) {
      renderPeel(v[0], v[1]);
    }, { k: 310, c: 21 });

    renderPeel(0, 0);

    function setPeeled(next, silent) {
      peeled = !!next;
      el.classList.toggle("is-peeled", peeled);
      el.classList.remove("is-armed");
      if (isMotionMuted() || silent) {
        peelSpring.set([peeled ? 1.16 : 0, 0], true);
      } else {
        peelSpring.set([peeled ? 1.16 : 0, peeled ? (curSkew || 0.28) : 0]);
        if (peeled) {
          foley.paper();
          spawnFiberFlecks();
        } else {
          foley.tap();
        }
      }
      if (!silent) {
        if (typeof opts.onChange === "function") opts.onChange(peeled);
        el.dispatchEvent(new CustomEvent("dv:peel", { bubbles: true, detail: { peeled: peeled } }));
      }
    }

    function onDown(e) {
      if (peeled || (e.button !== undefined && e.button !== 0)) return;
      dragging = true;
      var rect = el.getBoundingClientRect();
      width = Math.max(100, rect.width);
      startX = e.clientX;
      startY = e.clientY;
      curFrac = 0.05;
      curSkew = 0;
      lastTickBucket = 0;
      peelSpring.set([curFrac, 0], true);
      if (tape.setPointerCapture) {
        try { tape.setPointerCapture(e.pointerId); } catch (_) {}
      }
    }

    function onMove(e) {
      if (!dragging) return;
      var dx = Math.max(0, e.clientX - startX);
      var dy = e.clientY - startY;
      curFrac = Math.min(1.02, 0.05 + dx / (width * 0.82));
      curSkew = Math.max(-1, Math.min(1, dy / 46));
      peelSpring.set([curFrac, curSkew], true);

      var bucket = Math.floor(curFrac * 9);
      if (bucket > lastTickBucket && bucket <= 8) {
        lastTickBucket = bucket;
        foley.detent();
      }
    }

    function onUp(e) {
      if (!dragging) return;
      dragging = false;
      var dx = Math.abs(e.clientX - startX);
      if (dx < 6 || curFrac >= 0.52) {
        setPeeled(true, false);
      } else {
        curSkew = 0;
        setPeeled(false, false);
      }
    }

    tape.addEventListener("pointerdown", onDown);
    tape.addEventListener("pointermove", onMove);
    tape.addEventListener("pointerup", onUp);
    tape.addEventListener("pointercancel", function () { if (dragging) { dragging = false; curSkew = 0; setPeeled(false, false); } });
    tape.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setPeeled(true, false);
      }
    });
    reapplyBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      curSkew = 0;
      setPeeled(false, false);
    });

    var api = {
      setPeeled: function (v) { setPeeled(v, false); },
      isPeeled: function () { return peeled; },
      destroy: function () { _wiredPeel.delete(el); }
    };
    _wiredPeel.set(el, api);
    return api;
  }

  /* 2. Vermilion / Gouache Ink Stamp Action (Tap = stamp, Hold >= 600ms = grand stamp) */
  function initInkStampAction(el, opts) {
    if (!el) return null;
    if (_wiredStamp.has(el)) return _wiredStamp.get(el);
    opts = opts || {};
    var stampText = opts.text || el.getAttribute("data-stamp-text") || "已赞";
    var grandText = opts.grandText || el.getAttribute("data-stamp-grand") || "★ 精选";

    el.classList.add("dv-stamp-btn");
    var mark = document.createElement("span");
    mark.className = "dv-stamp-mark";
    mark.textContent = stampText;
    el.appendChild(mark);

    var state = "none"; /* "none" | "stamped" | "grand" */

    function spawnSplatter() {
      if (isMotionMuted()) return;
      var r = el.getBoundingClientRect();
      var cx = r.left + r.width * 0.72;
      var cy = r.top + r.height * 0.5;
      var cs = getComputedStyle(document.documentElement);
      var col = (cs.getPropertyValue("--dv-accent") || "#4996CA").trim();
      for (var i = 0; i < 4; i++) {
        (function (idx) {
          var dot = document.createElement("span");
          dot.className = "dv-mixer-droplet";
          var sz = 3 + Math.random() * 2.5;
          dot.style.width = sz + "px";
          dot.style.height = sz + "px";
          dot.style.left = cx + "px";
          dot.style.top = cy + "px";
          dot.style.background = col;
          document.body.appendChild(dot);
          var ang = (Math.PI * 2 * idx) / 4 + (Math.random() - 0.5) * 0.6;
          var dist = 14 + Math.random() * 14;
          var vx = Math.cos(ang) * dist;
          var vy = Math.sin(ang) * dist - 6;
          var t0 = performance.now();
          function step(now) {
            var p = Math.min(1, (now - t0) / 420);
            var ease = 1 - Math.pow(1 - p, 3);
            dot.style.transform = "translate3d(" + (vx * ease).toFixed(1) + "px," + (vy * ease + p * p * 10).toFixed(1) + "px,0) scale(" + (1 - p * 0.6).toFixed(2) + ")";
            dot.style.opacity = (1 - p).toFixed(3);
            if (p < 1) requestAnimationFrame(step);
            else dot.remove();
          }
          requestAnimationFrame(step);
        })(i);
      }
    }

    function applyState(next) {
      state = next;
      var rot = (Math.random() * 10 - 5).toFixed(1) + "deg";
      mark.style.setProperty("--stamp-rot", rot);
      if (state === "none") {
        el.removeAttribute("data-stamped");
        foley.paper();
      } else if (state === "grand") {
        mark.textContent = grandText;
        el.setAttribute("data-stamped", "grand");
        foley.stamp();
        spawnSplatter();
      } else {
        mark.textContent = stampText;
        el.setAttribute("data-stamped", "true");
        foley.stamp();
        spawnSplatter();
      }
      if (typeof opts.onChange === "function") opts.onChange(state);
      el.dispatchEvent(new CustomEvent("dv:stamp", { bubbles: true, detail: { state: state } }));
    }

    initHoldAction(el, {
      holdMs: 600,
      onTap: function () {
        applyState(state === "none" ? "stamped" : "none");
      },
      onHold: function () {
        applyState("grand");
      }
    });

    var api = {
      setState: applyState,
      getState: function () { return state; },
      destroy: function () { _wiredStamp.delete(el); }
    };
    _wiredStamp.set(el, api);
    return api;
  }

  /* 3. Selection Gouache Highlighter Toolbar */
  function initSelectionHighlighter(root, opts) {
    if (!root) return null;
    opts = opts || {};
    var swatches = opts.colors || [
      { name: "空色", bg: "rgba(73, 150, 202, 0.28)", dot: "#4996CA" },
      { name: "珊瑚", bg: "rgba(254, 161, 130, 0.34)", dot: "#FEA182" },
      { name: "抹茶", bg: "rgba(95, 141, 107, 0.30)", dot: "#5F8D6B" }
    ];

    var bar = document.createElement("div");
    bar.className = "dv-hl-bar";
    bar.setAttribute("role", "toolbar");
    bar.setAttribute("aria-label", "划选文字荧光笔");
    swatches.forEach(function (sw) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dv-hl-swatch";
      b.style.background = sw.dot;
      b.title = "用" + sw.name + "荧光笔划亮";
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); });
      b.addEventListener("click", function () {
        applyHighlight(sw.bg);
      });
      bar.appendChild(b);
    });

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "dv-hl-copy";
    copyBtn.textContent = "摘录";
    copyBtn.addEventListener("pointerdown", function (e) { e.preventDefault(); });
    copyBtn.addEventListener("click", function () {
      var sel = window.getSelection();
      var txt = sel ? sel.toString().trim() : "";
      if (txt && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(function () {});
      }
      foley.tap();
      copyBtn.textContent = "已复制 ✓";
      setTimeout(function () { copyBtn.textContent = "摘录"; hideBar(); }, 900);
    });
    bar.appendChild(copyBtn);
    document.body.appendChild(bar);

    var savedRange = null;

    function hideBar() {
      bar.classList.remove("is-open");
      savedRange = null;
    }

    function applyHighlight(bg) {
      if (!savedRange) return;
      try {
        var mark = document.createElement("mark");
        mark.className = "dv-hl-mark";
        mark.style.background = bg;
        mark.title = "点击清除这条荧光笔高亮";
        savedRange.surroundContents(mark);
        foley.paper();
      } catch (_) {
        /* Cross-node selection fallback: wrap cleanly or copy */
        foley.tap();
      }
      var sel = window.getSelection();
      if (sel) sel.removeAllRanges();
      hideBar();
    }

    function checkSelection() {
      var sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) {
        hideBar();
        return;
      }
      var text = sel.toString().trim();
      if (text.length < 2) { hideBar(); return; }
      var range = sel.getRangeAt(0);
      if (!root.contains(range.commonAncestorContainer)) {
        hideBar();
        return;
      }
      savedRange = range.cloneRange();
      var rect = range.getBoundingClientRect();
      bar.style.left = Math.max(70, Math.min(window.innerWidth - 70, rect.left + rect.width / 2)).toFixed(1) + "px";
      bar.style.top = Math.max(12, rect.top - 42).toFixed(1) + "px";
      bar.classList.add("is-open");
    }

    root.addEventListener("click", function (e) {
      var mark = e.target && e.target.closest ? e.target.closest(".dv-hl-mark") : null;
      if (mark && root.contains(mark)) {
        var parent = mark.parentNode;
        while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
        parent.removeChild(mark);
        foley.tap();
      }
    });

    document.addEventListener("pointerup", function (e) {
      if (bar.contains(e.target)) return;
      setTimeout(checkSelection, 10);
    });
    document.addEventListener("scroll", hideBar, { passive: true });

    return {
      hide: hideBar,
      destroy: function () { if (bar.parentNode) bar.remove(); }
    };
  }

  /* 4. Scroll-Morphing Sticky Topbar + Zero-Reflow Reading Progress Line */
  function initMorphTopbar(el, opts) {
    if (!el) return null;
    opts = opts || {};
    var threshold = Number(opts.threshold) || 72;
    el.classList.add("dv-morph-topbar");

    var bar = el.querySelector(".dv-morph-progress");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "dv-morph-progress";
      bar.setAttribute("aria-hidden", "true");
      el.appendChild(bar);
    }

    var ticking = false;
    function sync() {
      ticking = false;
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      el.classList.toggle("is-floating", y > threshold);
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var frac = Math.max(0, Math.min(1, y / maxScroll));
      bar.style.transform = "scaleX(" + frac.toFixed(4) + ")";
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(sync);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    sync();

    return {
      sync: sync,
      destroy: function () {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      }
    };
  }

  /* ==========================================================================
     30. Phase 5: Paint Tube Squeeze Slider, 3D Origami Fold & Magnetic Deck Fan
     ========================================================================== */
  var _wiredTube = new WeakMap();
  var _wiredOrigami = new WeakMap();
  var _wiredDeck = new WeakMap();

  /* 1. Paint Tube Squeeze Slider (e.g. AI Temperature: Cool Sky -> Warm Coral) */
  function initTubeSqueezeSlider(el, opts) {
    if (!el) return null;
    if (_wiredTube.has(el)) return _wiredTube.get(el);
    opts = opts || {};
    var min = opts.min !== undefined ? Number(opts.min) : 0;
    var max = opts.max !== undefined ? Number(opts.max) : 1;
    var step = opts.step !== undefined ? Number(opts.step) : 0.05;
    var value = opts.value !== undefined ? Number(opts.value) : 0.7;
    var label = opts.label || el.getAttribute("data-tube-label") || "Temperature";
    var coolHex = opts.coolColor || "#4996CA";
    var warmHex = opts.warmColor || "#FEA182";
    var format = typeof opts.format === "function" ? opts.format : function (v) { return v.toFixed(2); };

    el.classList.add("dv-tube-slider");
    el.innerHTML =
      '<div class="dv-tube-meta">' +
        '<span class="dv-tube-label">' + label + '</span>' +
        '<span class="dv-tube-val" data-tube-val></span>' +
      '</div>' +
      '<div class="dv-tube-track" role="slider" tabindex="0" aria-label="' + label + '" aria-valuemin="' + min + '" aria-valuemax="' + max + '">' +
        '<div class="dv-tube-body">' +
          '<div class="dv-tube-extrude" data-tube-extrude></div>' +
        '</div>' +
        '<div class="dv-tube-nozzle" aria-hidden="true"></div>' +
        '<div class="dv-tube-thumb" data-tube-thumb aria-hidden="true"></div>' +
      '</div>';

    var track = el.querySelector(".dv-tube-track");
    var body = el.querySelector(".dv-tube-body");
    var extrude = el.querySelector("[data-tube-extrude]");
    var thumb = el.querySelector("[data-tube-thumb]");
    var valEl = el.querySelector("[data-tube-val]");
    var lastDetent = -1;

    function clampVal(v) {
      var clamped = Math.max(min, Math.min(max, v));
      return Math.round(clamped / step) * step;
    }

    function fracOf(v) {
      return Math.max(0, Math.min(1, (v - min) / Math.max(0.0001, max - min)));
    }

    value = clampVal(value);
    var curFrac = fracOf(value);

    /* Continuous spring physics: [frac, rubberOverflowPx, pressScale] */
    var tubeSpring = createSpring([curFrac, 0, 1], function (v, u) {
      var f = Math.max(0, Math.min(1, v[0]));
      var over = v[1];
      var pScale = v[2];
      var vel = u[0] || 0;
      var tilt = Math.max(-18, Math.min(18, vel * 9));
      var bulgeY = 1 + Math.min(0.26, Math.abs(vel) * 0.14);
      var col = blendPigmentHex(coolHex, warmHex, f);

      extrude.style.transform = "scaleX(" + Math.max(0.03, f).toFixed(4) + ") scaleY(" + bulgeY.toFixed(3) + ")";
      extrude.style.background = "linear-gradient(90deg, " + coolHex + " 0%, " + col + " 100%)";

      var bw = body.offsetWidth || 180;
      thumb.style.transform =
        "translate3d(" + (f * bw + over * 0.35).toFixed(1) + "px,-50%,0) rotate(" + tilt.toFixed(1) + "deg) scale(" + pScale.toFixed(3) + ")";
      thumb.style.borderColor = col;

      if (Math.abs(over) > 0.05) {
        var stretchX = 1 + Math.min(0.045, Math.abs(over) * 0.003);
        track.style.transform = "translate3d(" + (over * 0.45).toFixed(1) + "px,0,0) scaleX(" + stretchX.toFixed(4) + ")";
      } else {
        track.style.transform = "none";
      }
    }, { k: 380, c: 24 });

    function commitQuantized(rawFrac, silent) {
      var col = blendPigmentHex(coolHex, warmHex, rawFrac);
      var qVal = clampVal(min + rawFrac * (max - min));
      valEl.textContent = format(qVal);
      track.setAttribute("aria-valuenow", String(qVal));
      if (qVal !== value) {
        value = qVal;
        var detent = Math.round(rawFrac * 4);
        if (!silent && detent !== lastDetent) {
          lastDetent = detent;
          foley.detent();
        }
        if (!silent && typeof opts.onChange === "function") opts.onChange(value, col);
        if (!silent) el.dispatchEvent(new CustomEvent("dv:tube", { bubbles: true, detail: { value: value, color: col } }));
      }
    }

    function updateFromClientX(cx) {
      var r = body.getBoundingClientRect();
      var raw = (cx - r.left) / Math.max(1, r.width);
      var clamped = Math.max(0, Math.min(1, raw));
      var over = 0;
      if (raw < 0) over = (raw * r.width * 14) / (Math.abs(raw * r.width) + 28);
      else if (raw > 1) over = ((raw - 1) * r.width * 14) / (Math.abs((raw - 1) * r.width) + 28);

      curFrac = clamped;
      tubeSpring.set([curFrac, over, 0.88]);
      commitQuantized(clamped, false);
    }

    var dragging = false;
    track.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      dragging = true;
      if (track.setPointerCapture) { try { track.setPointerCapture(e.pointerId); } catch (_) {} }
      foley.tap();
      updateFromClientX(e.clientX);
    });
    track.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });
    function releaseDrag() {
      if (!dragging) return;
      dragging = false;
      tubeSpring.set([curFrac, 0, 1]);
    }
    track.addEventListener("pointerup", releaseDrag);
    track.addEventListener("pointercancel", releaseDrag);
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        e.preventDefault();
        var nextR = clampVal(value + step);
        curFrac = fracOf(nextR);
        tubeSpring.set([curFrac, 0, 1]);
        commitQuantized(curFrac, false);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        e.preventDefault();
        var nextL = clampVal(value - step);
        curFrac = fracOf(nextL);
        tubeSpring.set([curFrac, 0, 1]);
        commitQuantized(curFrac, false);
      }
    });

    valEl.textContent = format(value);
    track.setAttribute("aria-valuenow", String(value));
    requestAnimationFrame(function () { tubeSpring.set([curFrac, 0, 1], true); });

    var api = {
      setValue: function (v) {
        var q = clampVal(Number(v));
        curFrac = fracOf(q);
        tubeSpring.set([curFrac, 0, 1]);
        commitQuantized(curFrac, false);
      },
      getValue: function () { return value; },
      destroy: function () { _wiredTube.delete(el); }
    };
    _wiredTube.set(el, api);
    return api;
  }

  /* 2. 3D Origami Fold Accordion (interruptible rotateX + crease shadow) */
  function initOrigamiFold(el, opts) {
    if (!el) return null;
    if (_wiredOrigami.has(el)) return _wiredOrigami.get(el);
    opts = opts || {};
    var title = opts.title || el.getAttribute("data-origami-title") || "展开思考链";
    var bodyHtml = el.innerHTML;
    var open = el.getAttribute("data-open") === "true" || !!opts.open;

    el.classList.add("dv-origami");
    el.innerHTML =
      '<button type="button" class="dv-origami-trigger" aria-expanded="' + (open ? "true" : "false") + '">' +
        '<span>' + title + '</span>' +
        '<svg class="dv-origami-caret" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>' +
      '</button>' +
      '<div class="dv-origami-stage"><div class="dv-origami-sheet">' + bodyHtml + '</div></div>';

    var trigger = el.querySelector(".dv-origami-trigger");
    function setOpen(next, silent) {
      open = !!next;
      el.classList.toggle("is-open", open);
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
      if (!silent) {
        foley.paper();
        if (typeof opts.onChange === "function") opts.onChange(open);
        el.dispatchEvent(new CustomEvent("dv:origami", { bubbles: true, detail: { open: open } }));
      }
    }
    setOpen(open, true);

    trigger.addEventListener("click", function () { setOpen(!open, false); });

    var api = {
      setOpen: function (v) { setOpen(v, false); },
      isOpen: function () { return open; },
      destroy: function () { _wiredOrigami.delete(el); }
    };
    _wiredOrigami.set(el, api);
    return api;
  }

  /* 3. Magnetic Fan Deck (Stacked inspiration cards, hover fans out, click cycles) */
  function initDeckFan(el, opts) {
    if (!el) return null;
    if (_wiredDeck.has(el)) return _wiredDeck.get(el);
    opts = opts || {};
    var cards = Array.isArray(opts.cards) && opts.cards.length ? opts.cards.slice() : [
      { tag: "水粉画室", text: "给页面设计一组 90% 留白 + 10% 物理微机关的阅读页", meta: "点击换下一张 ↻" },
      { tag: "动效工程", text: "用自休眠弹簧重写一个零回流的等宽数字滚筒", meta: "点击换下一张 ↻" },
      { tag: "色彩系统", text: "把空蓝与珊瑚橘混出低饱和度暖纸配色令牌", meta: "点击换下一张 ↻" }
    ];

    el.classList.add("dv-deck-fan");
    el.innerHTML = "";
    var cardEls = cards.map(function (c, i) {
      var div = document.createElement("div");
      div.className = "dv-deck-card";
      div.setAttribute("data-rank", String(Math.min(3, i)));
      div.innerHTML =
        '<div>' +
          '<span class="dv-deck-tag">' + (c.tag || "灵感") + '</span>' +
          '<div class="dv-deck-text">' + (c.text || "") + '</div>' +
        '</div>' +
        '<div class="dv-deck-foot"><span>' + (c.meta || "点击切下一张") + '</span><span>' + (i + 1) + '/' + cards.length + '</span></div>';
      el.appendChild(div);
      return { el: div, data: c };
    });

    var order = cardEls.map(function (_, i) { return i; });
    var busy = false;

    function syncRanks() {
      order.forEach(function (cardIdx, rank) {
        cardEls[cardIdx].el.setAttribute("data-rank", String(Math.min(3, rank)));
      });
    }

    function nextCard() {
      if (busy || order.length < 2) return;
      busy = true;
      var topIdx = order[0];
      var topEl = cardEls[topIdx].el;
      foley.paper();
      if (typeof opts.onSelect === "function") opts.onSelect(cardEls[topIdx].data);
      el.dispatchEvent(new CustomEvent("dv:deck", { bubbles: true, detail: cardEls[topIdx].data }));

      if (isMotionMuted()) {
        order.push(order.shift());
        syncRanks();
        busy = false;
        return;
      }

      topEl.classList.add("is-flying");
      setTimeout(function () {
        topEl.classList.remove("is-flying");
        order.push(order.shift());
        syncRanks();
        busy = false;
      }, 260);
    }

    el.addEventListener("click", nextCard);

    var api = {
      next: nextCard,
      getTop: function () { return cardEls[order[0]].data; },
      destroy: function () { el.removeEventListener("click", nextCard); _wiredDeck.delete(el); }
    };
    _wiredDeck.set(el, api);
    return api;
  }

  /* ==========================================================================
     31. Phase 6 (v1.1): Magnetic Eraser Todo Strike & Night Studio Lamp Glow
     ========================================================================== */
  var _wiredEraser = new WeakMap();

  /* 1. Magnetic Eraser Todo Strike (scrub horizontally or tap/Space to erase) */
  function initEraserStrike(el, opts) {
    if (!el) return null;
    if (_wiredEraser.has(el)) return _wiredEraser.get(el);
    opts = opts || {};
    var text = opts.text || el.textContent.trim();
    var erased = el.getAttribute("data-erased") === "true" || !!opts.erased;

    el.classList.add("dv-eraser-item");
    el.setAttribute("role", "checkbox");
    el.setAttribute("tabindex", "0");
    el.innerHTML =
      '<span class="dv-eraser-text">' +
        '<span>' + text + '</span>' +
        '<svg class="dv-eraser-stroke" viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true">' +
          '<path d="M2 6 C 46 2, 92 9, 138 4 C 164 2, 182 7, 198 5"/>' +
        '</svg>' +
      '</span>' +
      '<span class="dv-eraser-hint" data-eraser-hint>涂抹或点击擦除</span>';

    var hintEl = el.querySelector("[data-eraser-hint]");

    function spawnCrumbs(cx, cy) {
      if (isMotionMuted()) return;
      for (var i = 0; i < 4; i++) {
        (function (idx) {
          var crumb = document.createElement("span");
          crumb.className = "dv-eraser-crumb";
          var sz = 3 + Math.random() * 2.6;
          crumb.style.width = sz.toFixed(1) + "px";
          crumb.style.height = (sz * 0.72).toFixed(1) + "px";
          crumb.style.left = (cx + (Math.random() - 0.5) * 36).toFixed(1) + "px";
          crumb.style.top = (cy + (Math.random() - 0.5) * 6).toFixed(1) + "px";
          document.body.appendChild(crumb);

          var vx = (Math.random() - 0.5) * 26;
          var vy = -6 - Math.random() * 10;
          var rot = (Math.random() - 0.5) * 240;
          var t0 = performance.now() + idx * 35;
          var dur = 520 + Math.random() * 180;
          function fall(now) {
            if (now < t0) { requestAnimationFrame(fall); return; }
            var p = Math.min(1, (now - t0) / dur);
            var dx = vx * p;
            var dy = vy * p + p * p * 38;
            crumb.style.transform = "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0) rotate(" + (rot * p).toFixed(0) + "deg)";
            crumb.style.opacity = (1 - p).toFixed(3);
            if (p < 1) requestAnimationFrame(fall);
            else crumb.remove();
          }
          requestAnimationFrame(fall);
        })(i);
      }
    }

    function setErased(next, silent, pt) {
      erased = !!next;
      el.classList.toggle("is-erased", erased);
      el.setAttribute("aria-checked", erased ? "true" : "false");
      el.setAttribute("data-erased", erased ? "true" : "false");
      if (hintEl) hintEl.textContent = erased ? "已擦除 · 点此复原" : "涂抹或点击擦除";
      if (!silent) {
        if (erased) {
          foley.paper();
          var r = el.getBoundingClientRect();
          spawnCrumbs(pt ? pt.x : r.left + r.width * 0.45, pt ? pt.y : r.top + r.height * 0.5);
        } else {
          foley.tap();
        }
        if (typeof opts.onChange === "function") opts.onChange(erased);
        el.dispatchEvent(new CustomEvent("dv:erase", { bubbles: true, detail: { erased: erased } }));
      }
    }
    setErased(erased, true);

    var scrubbing = false;
    var scrubDist = 0;
    var lastX = 0;
    var scrubFired = false;

    el.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      scrubbing = true;
      scrubDist = 0;
      scrubFired = false;
      lastX = e.clientX;
    });
    el.addEventListener("pointermove", function (e) {
      if (!scrubbing || scrubFired || erased) return;
      var dx = Math.abs(e.clientX - lastX);
      lastX = e.clientX;
      scrubDist += dx;
      if (scrubDist >= 42) {
        scrubFired = true;
        scrubbing = false;
        setErased(true, false, { x: e.clientX, y: e.clientY });
      }
    });
    el.addEventListener("pointerup", function (e) {
      if (!scrubbing) return;
      scrubbing = false;
      if (!scrubFired && scrubDist < 10) {
        setErased(!erased, false, { x: e.clientX, y: e.clientY });
      }
    });
    el.addEventListener("pointercancel", function () { scrubbing = false; });
    el.addEventListener("keydown", function (e) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setErased(!erased, false);
      }
    });

    var api = {
      setErased: function (v) { setErased(v, false); },
      isErased: function () { return erased; },
      destroy: function () { _wiredEraser.delete(el); }
    };
    _wiredEraser.set(el, api);
    return api;
  }

  /* 2. Night Studio Desk Lamp Ambient Glow (Dark Mode Only, 0% Idle CPU, Strict Motion Mute) */
  var _studioLampInstance = null;
  function initStudioLamp(opts) {
    if (typeof document === "undefined") return null;
    if (_studioLampInstance) return _studioLampInstance;
    opts = opts || {};

    var lamp = document.createElement("div");
    lamp.className = "dv-studio-lamp";
    lamp.setAttribute("aria-hidden", "true");
    document.body.appendChild(lamp);

    var visible = false;
    var lampSpring = createSpring([window.innerWidth * 0.5, window.innerHeight * 0.3], function (v) {
      lamp.style.transform = "translate3d(" + v[0].toFixed(1) + "px," + v[1].toFixed(1) + "px,0)";
    }, { k: 120, c: 20 });

    function canShow() {
      return document.documentElement.dataset.theme === "dark" && !isMotionMuted();
    }

    function syncVisibility() {
      if (!canShow()) {
        visible = false;
        lamp.classList.remove("is-active");
        lampSpring.stop();
      }
    }

    function onPointerMove(e) {
      if (e.pointerType === "touch" || !canShow()) {
        if (visible) syncVisibility();
        return;
      }
      if (!visible) {
        visible = true;
        lampSpring.set([e.clientX, e.clientY], true);
        lamp.classList.add("is-active");
      } else {
        lampSpring.set([e.clientX, e.clientY]);
      }
    }

    function onLeave() {
      visible = false;
      lamp.classList.remove("is-active");
    }

    var obs = new MutationObserver(syncVisibility);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-motion"] });

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onLeave, { passive: true });
    window.addEventListener("blur", onLeave, { passive: true });

    _studioLampInstance = {
      destroy: function () {
        obs.disconnect();
        lampSpring.stop();
        document.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("blur", onLeave);
        if (lamp.parentNode) lamp.remove();
        _studioLampInstance = null;
      }
    };
    return _studioLampInstance;
  }


  /* Register Layer 02 (Controls 22-34) exports & autoWire hooks */
  autoWireHooks.push(function (scope) {
    bindInkRipple(scope);
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-hold]")).forEach(function (el) { initHoldAction(el); });
    Array.prototype.slice.call(scope.querySelectorAll('[data-dv-border="corner-fold"]')).forEach(function (el) { initCornerFold(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-morph-icon]")).forEach(function (el) { initMorphIcon(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-digits]")).forEach(function (el) { initDigitRoll(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-peel]")).forEach(function (el) { initPeelReveal(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-stamp]")).forEach(function (el) { initInkStampAction(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-origami]")).forEach(function (el) { initOrigamiFold(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-eraser]")).forEach(function (el) { initEraserStrike(el); });
  });
  exportsObj.initPigmentMixer = initPigmentMixer;
  exportsObj.bindInkRipple = bindInkRipple;
  exportsObj.initHoldAction = initHoldAction;
  exportsObj.initCornerFold = initCornerFold;
  exportsObj.initMorphIcon = initMorphIcon;
  exportsObj.initDigitRoll = initDigitRoll;
  exportsObj.initSlotLabel = initSlotLabel;
  exportsObj.initRinseReset = initRinseReset;
  exportsObj.initEyedropperMix = initEyedropperMix;
  exportsObj.initPeelReveal = initPeelReveal;
  exportsObj.initInkStampAction = initInkStampAction;
  exportsObj.initSelectionHighlighter = initSelectionHighlighter;
  exportsObj.initMorphTopbar = initMorphTopbar;
  exportsObj.initTubeSqueezeSlider = initTubeSqueezeSlider;
  exportsObj.initOrigamiFold = initOrigamiFold;
  exportsObj.initDeckFan = initDeckFan;
  exportsObj.initEraserStrike = initEraserStrike;
  exportsObj.initStudioLamp = initStudioLamp;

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


  function autoWire(root) {
    var scope = root || document;
    for (var i = 0; i < autoWireHooks.length; i++) {
      autoWireHooks[i](scope);
    }
  }

  exportsObj.autoWire = autoWire;
  global.DVMicroControls = exportsObj;
})(typeof window !== "undefined" ? window : this);
