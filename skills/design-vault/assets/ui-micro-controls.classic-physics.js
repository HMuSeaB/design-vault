/* ==========================================================================
   Design Vault — Classic Physics Add-on (Controls 59–64 · Single Source of Truth)
   Self-contained optional physics runtime for yu1dot Classic Six mechanisms:
     59. Arch-Fill Bubble Pager       (data-dv-cp-pager)
     60. 2x Bow-Stretch Step Nav      (data-dv-cp-stepnav)
     61. Liquid Toggle Pair           (data-dv-cp-toggle="pill|slim")
     62. Squash-Slam / Pivot Shuffle  (data-dv-cp-pm="squash|shuffle")
     63. 6px Handle Morphing Search   (data-dv-cp-search)
     64. 5D Spring Stacked Deck       (data-dv-cp-deck)
   ========================================================================== */

(function (global) {
  "use strict";

  var cfg = {
    basePace: 0.58,
    speed: 1.0,
    feel: "expressive", /* "expressive" | "calm" */
    sfx: true
  };

  function effScale() {
    return cfg.basePace * cfg.speed * (cfg.feel === "calm" ? 1.12 : 1.0);
  }

  function springParams(baseK, baseC) {
    if (cfg.feel === "calm") {
      var k = baseK * 0.92;
      return { k: k, c: Math.max(baseC * 1.48, 2 * Math.sqrt(k) * 0.9) };
    }
    return { k: baseK, c: baseC };
  }

  function createSpring1D(initVal, onUpdate, baseK, baseC) {
    var x = initVal, v = 0, target = initVal, raf = 0, lastT = 0;
    function step(now) {
      if (!lastT) lastT = now;
      var dt = Math.min(0.032, (now - lastT) / 1000) * effScale();
      lastT = now;
      var p = springParams(baseK || 240, baseC || 18);
      var a = -p.k * (x - target) - p.c * v;
      v += a * dt;
      x += v * dt;
      onUpdate(x, v);
      if (Math.abs(x - target) < 0.002 && Math.abs(v) < 0.005) {
        x = target; v = 0; onUpdate(x, 0); raf = 0; lastT = 0;
        return;
      }
      raf = requestAnimationFrame(step);
    }
    return {
      set: function (next, impulse) {
        target = next;
        if (impulse) v += impulse * (cfg.feel === "calm" ? 0.35 : 1);
        if (!raf) { lastT = 0; raf = requestAnimationFrame(step); }
      },
      jump: function (val) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0; lastT = 0; x = val; target = val; v = 0; onUpdate(x, 0);
      },
      get: function () { return x; }
    };
  }

  function createSpringND(initArr, onUpdate, baseK, baseC) {
    var n = initArr.length;
    var x = initArr.slice();
    var v = new Array(n).fill(0);
    var target = initArr.slice();
    var kVal = baseK || 255;
    var cVal = baseC || 17;
    var raf = 0, lastT = 0;

    function step(now) {
      if (!lastT) lastT = now;
      var dt = Math.min(0.032, (now - lastT) / 1000) * effScale();
      lastT = now;
      var p = springParams(kVal, cVal);
      var moving = false;
      for (var i = 0; i < n; i++) {
        var a = -p.k * (x[i] - target[i]) - p.c * v[i];
        v[i] += a * dt;
        x[i] += v[i] * dt;
        if (Math.abs(x[i] - target[i]) > 0.015 || Math.abs(v[i]) > 0.03) moving = true;
      }
      onUpdate(x, v);
      if (!moving) {
        for (var j = 0; j < n; j++) { x[j] = target[j]; v[j] = 0; }
        onUpdate(x, v);
        raf = 0; lastT = 0;
        return;
      }
      raf = requestAnimationFrame(step);
    }

    return {
      set: function (nextArr, instant) {
        for (var i = 0; i < n; i++) target[i] = nextArr[i];
        if (instant) {
          if (raf) cancelAnimationFrame(raf);
          raf = 0; lastT = 0;
          for (var j = 0; j < n; j++) { x[j] = nextArr[j]; v[j] = 0; }
          onUpdate(x, v);
          return;
        }
        if (!raf) { lastT = 0; raf = requestAnimationFrame(step); }
      },
      impulse: function (impArr) {
        var gain = cfg.feel === "calm" ? 0.28 : 1.0;
        for (var i = 0; i < n; i++) v[i] += (impArr[i] || 0) * gain;
        if (!raf) { lastT = 0; raf = requestAnimationFrame(step); }
      },
      setParams: function (nk, nc) { kVal = nk; cVal = nc; },
      stop: function () { if (raf) cancelAnimationFrame(raf); raf = 0; lastT = 0; }
    };
  }

  /* Procedural Web Audio mechanical + droplet foley */
  var audioCtx = null;
  function getAudioCtx() {
    if (!cfg.sfx || typeof global === "undefined") return null;
    var AC = global.AudioContext || global.webkitAudioContext;
    if (!AC) return null;
    try {
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume().catch(function () {});
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  var foley = {
    click: function (pitch) {
      var ctx = getAudioCtx(); if (!ctx) return;
      var t = ctx.currentTime;
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(pitch || 520, t);
      osc.frequency.exponentialRampToValueAtTime(160, t + 0.045);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.055);
    },
    bow: function (dir) {
      var ctx = getAudioCtx(); if (!ctx) return;
      var t = ctx.currentTime;
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = "sine";
      var f0 = dir > 0 ? 290 : 250;
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f0 * 1.45, t + 0.05);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.85, t + 0.14);
      g.gain.setValueAtTime(0.075, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.16);
    },
    slam: function () {
      var ctx = getAudioCtx(); if (!ctx) return;
      var t = ctx.currentTime;
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(175, t);
      osc.frequency.exponentialRampToValueAtTime(58, t + 0.085);
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.1);
    },
    drop: function (pitch) {
      var ctx = getAudioCtx(); if (!ctx) return;
      var t = ctx.currentTime;
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = "sine";
      var f = pitch || 440;
      osc.frequency.setValueAtTime(f, t);
      osc.frequency.exponentialRampToValueAtTime(f * 1.72, t + 0.075);
      g.gain.setValueAtTime(0.07, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(g); g.connect(ctx.destination);
      osc.start(t); osc.stop(t + 0.095);
    }
  };

  function emit(el, name, detail) {
    if (typeof CustomEvent === "function") {
      el.dispatchEvent(new CustomEvent(name, { bubbles: true, detail: detail }));
    }
  }

  /* ========================================================================
     59. Arch-Fill Bubble Pager
     ======================================================================== */
  function mountPager(el, opts) {
    if (!el || el._dvCpPager) return el && el._dvCpPager;
    opts = opts || {};
    el.classList.add("dv-cp-pager");

    var total = Math.max(1, parseInt(opts.total || el.getAttribute("data-total") || "4", 10) || 4);
    var page = Math.max(0, Math.min(total - 1, parseInt(opts.page !== undefined ? opts.page : (el.getAttribute("data-page") || "0"), 10) || 0));
    var slots = [];

    function rebuild(nextTotal) {
      total = Math.max(1, nextTotal);
      if (page >= total) page = total - 1;
      el.innerHTML = "";
      slots = [];
      for (var i = 0; i < total; i++) {
        (function (idx) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "dv-cp-page-slot";
          btn.setAttribute("aria-label", "第 " + (idx + 1) + " 页");
          btn.innerHTML =
            '<span class="dv-cp-page-fill"></span>' +
            '<span class="dv-cp-page-mask"><span class="dv-cp-page-track">' +
              '<span class="dv-cp-page-idle">' + (idx + 1) + '</span>' +
              '<span class="dv-cp-page-active">' + (idx + 1) + '</span>' +
            '</span></span>';
          var fill = btn.querySelector(".dv-cp-page-fill");
          var track = btn.querySelector(".dv-cp-page-track");
          var spW = createSpring1D(44, function (w) { btn.style.width = w.toFixed(1) + "px"; }, 225, 14.5);
          var spH = createSpring1D(36, function (h) { btn.style.height = h.toFixed(1) + "px"; }, 185, 13.0);
          var spFill = createSpring1D(0, function (f) {
            fill.style.transform = "scaleY(" + Math.max(0, Math.min(1.06, f)).toFixed(3) + ")";
          }, 240, 21);
          var spRoll = createSpring1D(0, function (r) {
            track.style.transform = "translateY(" + (-r * 22).toFixed(2) + "px)";
          }, 270, 21);

          btn.addEventListener("click", function () {
            if (page === idx) return;
            var dir = idx > page ? 1 : -1;
            page = idx;
            sync(false);
            foley.drop(340 + idx * 45);
            if (typeof opts.onChange === "function") opts.onChange(page, total, dir);
            emit(el, "dv:cp-page", { page: page, total: total, dir: dir });
          });
          el.appendChild(btn);
          slots.push({ btn: btn, spW: spW, spH: spH, spFill: spFill, spRoll: spRoll });
        })(i);
      }
      sync(true);
    }

    function sync(instant) {
      slots.forEach(function (slot, idx) {
        var active = idx === page;
        slot.btn.setAttribute("aria-current", active ? "page" : "false");
        if (instant) {
          slot.spW.jump(active ? 54 : 42);
          slot.spH.jump(active ? 52 : 34);
          slot.spRoll.jump(active ? 1 : 0);
          slot.spFill.jump(active ? 1 : 0);
          return;
        }
        slot.spW.set(active ? 54 : 42);
        setTimeout(function () { slot.spH.set(active ? 52 : 34); }, Math.round(14 / effScale()));
        slot.spRoll.set(active ? 1 : 0);
        setTimeout(function () { slot.spFill.set(active ? 1 : 0); }, Math.round(25 / effScale()));
      });
    }

    rebuild(total);

    var api = {
      setPage: function (nextPage, silent) {
        var clamped = Math.max(0, Math.min(total - 1, nextPage));
        var dir = clamped >= page ? 1 : -1;
        page = clamped;
        sync(false);
        if (!silent) {
          if (typeof opts.onChange === "function") opts.onChange(page, total, dir);
          emit(el, "dv:cp-page", { page: page, total: total, dir: dir });
        }
      },
      setTotal: function (nextTotal, nextPage) {
        if (nextTotal !== total) {
          if (typeof nextPage === "number") page = Math.max(0, Math.min(Math.max(1, nextTotal) - 1, nextPage));
          rebuild(nextTotal);
        } else if (typeof nextPage === "number") {
          page = Math.max(0, Math.min(total - 1, nextPage));
          sync(false);
        }
      },
      getPage: function () { return page; },
      getTotal: function () { return total; }
    };
    el._dvCpPager = api;
    return api;
  }

  /* ========================================================================
     60. 2x Lossless Bow-Stretch Step Nav
     ======================================================================== */
  function mountStepNav(el, opts) {
    if (!el || el._dvCpStepNav) return el && el._dvCpStepNav;
    opts = opts || {};
    el.classList.add("dv-cp-stepnav");
    el.innerHTML =
      '<button type="button" class="dv-cp-step-btn" data-cp-dir="-1" aria-label="上一页">' +
        '<svg viewBox="0 0 56 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
          '<line data-cp-shaft x1="38" y1="12" x2="18" y2="12"/>' +
          '<polyline data-cp-head points="25,6 18,12 25,18"/>' +
        '</svg>' +
      '</button>' +
      '<button type="button" class="dv-cp-step-btn" data-cp-dir="1" aria-label="下一页">' +
        '<svg viewBox="0 0 56 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">' +
          '<line data-cp-shaft x1="18" y1="12" x2="38" y2="12"/>' +
          '<polyline data-cp-head points="31,6 38,12 31,18"/>' +
        '</svg>' +
      '</button>';

    var prevBtn = el.querySelector('[data-cp-dir="-1"]');
    var nextBtn = el.querySelector('[data-cp-dir="1"]');
    var prevShaft = prevBtn.querySelector("[data-cp-shaft]");
    var prevHead = prevBtn.querySelector("[data-cp-head]");
    var nextShaft = nextBtn.querySelector("[data-cp-shaft]");
    var nextHead = nextBtn.querySelector("[data-cp-head]");

    var prevW = createSpring1D(78, function (w) { prevBtn.style.width = w.toFixed(1) + "px"; }, 255, 19);
    var nextW = createSpring1D(78, function (w) { nextBtn.style.width = w.toFixed(1) + "px"; }, 255, 19);
    var prevBow = createSpring1D(0, function (p) {
      var x2 = 18 - p * 12;
      var x1 = 38 + p * 8;
      prevShaft.setAttribute("x1", x1.toFixed(1));
      prevShaft.setAttribute("x2", x2.toFixed(1));
      prevHead.setAttribute("transform", "translate(" + (x2 - 18).toFixed(1) + ",0)");
    }, 230, 15.5);
    var nextBow = createSpring1D(0, function (p) {
      var x1 = 18 - p * 8;
      var x2 = 38 + p * 12;
      nextShaft.setAttribute("x1", x1.toFixed(1));
      nextShaft.setAttribute("x2", x2.toFixed(1));
      nextHead.setAttribute("transform", "translate(" + (x2 - 38).toFixed(1) + ",0)");
    }, 230, 15.5);

    function recoil(dir) {
      if (dir < 0) {
        prevW.set(78, 320);
        nextW.set(78, -240);
        prevBow.set(0, 14);
      } else {
        nextW.set(78, 320);
        prevW.set(78, -240);
        nextBow.set(0, 14);
      }
      foley.bow(dir);
    }

    prevBtn.addEventListener("click", function () {
      if (prevBtn.disabled) return;
      recoil(-1);
      if (typeof opts.onStep === "function") opts.onStep(-1);
      emit(el, "dv:cp-step", { dir: -1 });
    });

    nextBtn.addEventListener("click", function () {
      if (nextBtn.disabled) return;
      recoil(1);
      if (typeof opts.onStep === "function") opts.onStep(1);
      emit(el, "dv:cp-step", { dir: 1 });
    });

    var api = {
      recoil: recoil,
      setDisabled: function (prevDis, nextDis) {
        prevBtn.disabled = !!prevDis;
        nextBtn.disabled = !!nextDis;
      },
      prevBtn: prevBtn,
      nextBtn: nextBtn
    };
    el._dvCpStepNav = api;
    return api;
  }

  /* ========================================================================
     61. Liquid Toggle Pair (Caterpillar Pill / Magnetic Slim Rail)
     ======================================================================== */
  function mountToggle(el, opts) {
    if (!el || el._dvCpToggle) return el && el._dvCpToggle;
    opts = opts || {};
    var variant = opts.variant || el.getAttribute("data-dv-cp-toggle") || "pill";
    var checked = opts.checked !== undefined ? !!opts.checked : (el.getAttribute("aria-checked") === "true");
    el.setAttribute("role", "switch");
    el.setAttribute("aria-checked", checked ? "true" : "false");

    var api;
    if (variant === "slim") {
      el.classList.add("dv-cp-toggle-slim");
      el.classList.toggle("is-on", checked);
      el.innerHTML = '<span class="dv-cp-toggle-slim-rail"></span><span class="dv-cp-toggle-slim-knob"></span>';
      var knob = el.querySelector(".dv-cp-toggle-slim-knob");
      var sp = createSpring1D(checked ? 36 : 0, function (x) {
        knob.style.transform = "translate3d(" + x.toFixed(1) + "px,0,0)";
      }, 195, 13.6);
      sp.jump(checked ? 36 : 0);

      function setSlim(next, silent) {
        checked = !!next;
        el.classList.toggle("is-on", checked);
        el.setAttribute("aria-checked", checked ? "true" : "false");
        sp.set(checked ? 36 : 0, checked ? 140 : -140);
        if (!silent) {
          foley.click(checked ? 640 : 380);
          if (typeof opts.onChange === "function") opts.onChange(checked, variant);
          emit(el, "dv:cp-toggle", { checked: checked, variant: variant });
        }
      }
      el.addEventListener("click", function () { setSlim(!checked, false); });
      api = { setChecked: setSlim, isChecked: function () { return checked; } };
    } else {
      el.classList.add("dv-cp-toggle-pill");
      el.classList.toggle("is-on", checked);
      el.innerHTML = '<span class="dv-cp-toggle-pill-knob"></span>';
      var pKnob = el.querySelector(".dv-cp-toggle-pill-knob");
      var spL = createSpring1D(checked ? 36 : 4, paintPill, 240, 18);
      var spR = createSpring1D(checked ? 64 : 32, paintPill, 240, 18);
      function paintPill() {
        var l = Math.min(spL.get(), spR.get() - 24);
        var r = Math.max(spR.get(), l + 24);
        pKnob.style.left = l.toFixed(1) + "px";
        pKnob.style.width = (r - l).toFixed(1) + "px";
      }
      paintPill();

      function setPill(next, silent) {
        checked = !!next;
        el.classList.toggle("is-on", checked);
        el.setAttribute("aria-checked", checked ? "true" : "false");
        var lag = Math.round(62 / effScale());
        if (checked) {
          spR.set(64);
          setTimeout(function () { spL.set(36); }, lag);
        } else {
          spL.set(4);
          setTimeout(function () { spR.set(32); }, lag);
        }
        if (!silent) {
          foley.drop(checked ? 540 : 340);
          if (typeof opts.onChange === "function") opts.onChange(checked, variant);
          emit(el, "dv:cp-toggle", { checked: checked, variant: variant });
        }
      }
      el.addEventListener("click", function () { setPill(!checked, false); });
      api = { setChecked: setPill, isChecked: function () { return checked; } };
    }

    el._dvCpToggle = api;
    return api;
  }

  /* ========================================================================
     62. Squash-Slam / True-Pivot Shuffle Plus-Minus Button
     ======================================================================== */
  function mountPlusMinus(el, opts) {
    if (!el || el._dvCpPm) return el && el._dvCpPm;
    opts = opts || {};
    var variant = opts.variant || el.getAttribute("data-dv-cp-pm") || "squash";
    var label = opts.label || el.getAttribute("data-label") || (variant === "shuffle" ? "+" : "−");
    el.classList.add("dv-cp-pm-slot");
    el.innerHTML = '<span class="dv-cp-pm-card is-' + (variant === "shuffle" ? "shuffle" : "squash") + '">' + label + '</span>';

    function trigger() {
      if (el.disabled) return;
      var oldCard = el.querySelector(".dv-cp-pm-card");
      if (variant === "shuffle") {
        foley.click(680);
        var under = document.createElement("span");
        under.className = "dv-cp-pm-card is-shuffle";
        under.textContent = label;
        under.style.zIndex = "1";
        el.insertBefore(under, oldCard);
        if (oldCard) {
          oldCard.style.zIndex = "2";
          oldCard.style.transformOrigin = "112% 94%";
          var dur = Math.round(540 / effScale());
          var anim = oldCard.animate([
            { transform: "rotate(0deg) scale(1)", opacity: 1 },
            { transform: "rotate(98deg) scale(0.98)", opacity: 0.96, offset: 0.48 },
            { transform: "rotate(12deg) scale(0.94)", opacity: 0.75, offset: 0.84 },
            { transform: "rotate(0deg) scale(0.92)", opacity: 0 }
          ], { duration: dur, easing: "cubic-bezier(0.32, 0.05, 0.24, 1)", fill: "forwards" });
          setTimeout(function () { if (oldCard.parentNode) oldCard.style.zIndex = "0"; }, Math.round(dur * 0.46));
          anim.onfinish = function () { oldCard.remove(); };
        }
      } else {
        foley.slam();
        var fresh = document.createElement("span");
        fresh.className = "dv-cp-pm-card is-squash";
        fresh.textContent = label;
        fresh.style.transform = "translateY(-54px) scale(0.9)";
        fresh.style.opacity = "0";
        el.appendChild(fresh);
        if (oldCard) {
          oldCard.animate([
            { transform: "translateY(0) scale(1,1)", opacity: 1 },
            { transform: "translateY(17px) scale(1.26,0.20)", opacity: 0.85, offset: 0.45 },
            { transform: "translateY(18px) scale(1.22,0.16)", opacity: 0.7, offset: 0.72 },
            { transform: "translateY(19px) scale(1.08,0.08)", opacity: 0 }
          ], { duration: Math.round(440 / effScale()), easing: "cubic-bezier(0.28, 0, 0.22, 1)", fill: "forwards" })
            .onfinish = function () { oldCard.remove(); };
        }
        fresh.animate([
          { transform: "translateY(-54px) scale(0.9)", opacity: 0 },
          { transform: "translateY(5px) scale(1.10,0.86)", opacity: 1, offset: 0.52 },
          { transform: "translateY(-5px) scale(0.95,1.06)", opacity: 1, offset: 0.74 },
          { transform: "translateY(1.5px) scale(1.02,0.98)", opacity: 1, offset: 0.88 },
          { transform: "translateY(0) scale(1,1)", opacity: 1 }
        ], { duration: Math.round(560 / effScale()), delay: Math.round(65 / effScale()), easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
      }
      if (typeof opts.onTrigger === "function") opts.onTrigger(variant);
      emit(el, "dv:cp-pm", { variant: variant });
    }

    el.addEventListener("click", trigger);
    var api = { trigger: trigger };
    el._dvCpPm = api;
    return api;
  }

  /* ========================================================================
     63. 6px Exact Handle Morphing Search
     ======================================================================== */
  function mountSearch(el, opts) {
    if (!el || el._dvCpSearch) return el && el._dvCpSearch;
    opts = opts || {};
    var placeholder = opts.placeholder || el.getAttribute("data-placeholder") || "搜索关键词…";
    var openWidth = parseInt(opts.openWidth || el.getAttribute("data-open-width") || "224", 10) || 224;
    el.classList.add("dv-cp-search-wrap");
    el.innerHTML =
      '<div class="dv-cp-search" role="search">' +
        '<input type="text" class="dv-cp-search-input" placeholder="' + placeholder + '" aria-label="' + placeholder + '" />' +
        '<button type="button" class="dv-cp-search-clear" aria-label="清空搜索">×</button>' +
        '<span class="dv-cp-search-handle" aria-hidden="true"></span>' +
      '</div>';

    var box = el.querySelector(".dv-cp-search");
    var input = el.querySelector(".dv-cp-search-input");
    var clearBtn = el.querySelector(".dv-cp-search-clear");
    var handle = el.querySelector(".dv-cp-search-handle");
    var isOpen = false;

    var spW = createSpring1D(44, function (w) {
      var clamped = Math.max(38, w);
      box.style.width = clamped.toFixed(1) + "px";
      var sy = (!isOpen && clamped < 46) ? (1 + Math.max(0, (44 - clamped) * 0.018)) : 1;
      box.style.transform = "scaleY(" + sy.toFixed(3) + ")";
      var t = Math.max(0, Math.min(1, (clamped - 44) / 60));
      handle.style.opacity = (1 - t).toFixed(3);
      handle.style.transform = "rotate(45deg) scaleX(" + (1 - t * 0.8).toFixed(3) + ")";
    }, 240, 17);

    function setOpen(next) {
      if (isOpen === next) return;
      isOpen = next;
      box.classList.toggle("is-open", isOpen);
      spW.set(isOpen ? openWidth : 44, isOpen ? 220 : -260);
      foley.click(isOpen ? 580 : 380);
      if (isOpen) setTimeout(function () { input.focus(); }, 60);
      else input.blur();
    }

    function notify() {
      var q = input.value.trim();
      if (typeof opts.onInput === "function") opts.onInput(q);
      emit(el, "dv:cp-search", { query: q });
    }

    box.addEventListener("click", function (e) {
      if (e.target === clearBtn) return;
      if (!isOpen) setOpen(true);
    });

    clearBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (input.value) {
        input.value = "";
        notify();
        input.focus();
        foley.click(340);
      } else {
        setOpen(false);
      }
    });

    input.addEventListener("input", notify);
    input.addEventListener("blur", function () {
      if (!input.value.trim()) {
        setTimeout(function () {
          if (document.activeElement !== input && !input.value.trim()) setOpen(false);
        }, 120);
      }
    });

    var api = {
      open: function () { setOpen(true); },
      close: function () { setOpen(false); },
      clear: function (closeAfter) {
        input.value = "";
        notify();
        if (closeAfter) setOpen(false);
      },
      getValue: function () { return input.value; },
      input: input
    };
    el._dvCpSearch = api;
    return api;
  }

  /* ========================================================================
     64. 5D Spring 3-Tier Stacked Slam Deck Counter
     ======================================================================== */
  function mountDeckCounter(el, opts) {
    if (!el || el._dvCpDeck) return el && el._dvCpDeck;
    opts = opts || {};
    var min = parseInt(opts.min !== undefined ? opts.min : (el.getAttribute("data-min") || "0"), 10) || 0;
    var max = parseInt(opts.max !== undefined ? opts.max : (el.getAttribute("data-max") || "99"), 10) || 99;
    var count = Math.max(min, Math.min(max, parseInt(opts.value !== undefined ? opts.value : (el.getAttribute("data-value") || "0"), 10) || 0));

    el.classList.add("dv-cp-deck-counter");
    el.innerHTML =
      '<button type="button" class="dv-cp-deck-btn" data-cp-op="-1" aria-label="减少叠卡">−</button>' +
      '<div class="dv-cp-deck-stage"><span class="dv-cp-deck-zero">0</span></div>' +
      '<button type="button" class="dv-cp-deck-btn" data-cp-op="1" aria-label="增加叠卡">+</button>';

    var minus = el.querySelector('[data-cp-op="-1"]');
    var plus = el.querySelector('[data-cp-op="1"]');
    var stage = el.querySelector(".dv-cp-deck-stage");
    var zeroEl = el.querySelector(".dv-cp-deck-zero");

    var ANGLE_PATTERN = [4.5, -5.8, 4.8, -5.2, 5.2, -4.6];
    var stack = [];

    function cardAngleFor(val) {
      return ANGLE_PATTERN[Math.abs(val - 1) % ANGLE_PATTERN.length];
    }
    function layerPose(depthFromTop, restRot) {
      if (depthFromTop === 0) return [0, 0, restRot, 1, 1];
      if (depthFromTop === 1) return [4.0, 7.0, restRot, 0.98, 1];
      return [-1.5, 12.5, restRot, 0.96, 1];
    }
    function makeCardSpring(cardEl, initArr, isDrop) {
      return createSpringND(initArr, function (u) {
        var op = isDrop ? Math.max(0, Math.min(1, u[4] * 1.8)) : Math.max(0, Math.min(1, u[4]));
        var sc = Math.max(0.84, Math.min(1.18, u[3]));
        cardEl.style.opacity = op.toFixed(3);
        cardEl.style.transform =
          "translate3d(" + u[0].toFixed(2) + "px," + u[1].toFixed(2) + "px,0) rotate(" +
          u[2].toFixed(2) + "deg) scale(" + sc.toFixed(4) + ")";
      }, 255, 17.0);
    }

    function syncDepth() {
      zeroEl.style.opacity = count === 0 ? "0.55" : "0";
      minus.disabled = count <= min;
      plus.disabled = count >= max;

      while (stack.length > 3) {
        var old = stack.shift();
        old.spring.stop();
        old.el.remove();
      }
      for (var i = 0; i < stack.length; i++) {
        var depthFromTop = stack.length - 1 - i;
        var entry = stack[i];
        entry.el.style.zIndex = String(10 + i);
        entry.el.classList.toggle("is-under-1", depthFromTop === 1);
        entry.el.classList.toggle("is-under-2", depthFromTop >= 2);
        if (depthFromTop > 0) {
          entry.spring.setParams(250, 21);
          entry.spring.set(layerPose(depthFromTop, entry.restRot));
        }
      }
    }

    if (count > 0) {
      var initLayers = Math.min(3, count);
      for (var k = initLayers - 1; k >= 0; k--) {
        var v = count - k;
        var r = cardAngleFor(v);
        var card = document.createElement("span");
        card.className = "dv-cp-deck-card";
        card.textContent = String(v);
        stage.appendChild(card);
        var pose = layerPose(k, r);
        var sp = makeCardSpring(card, pose, false);
        sp.set(pose, true);
        stack.push({ val: v, el: card, spring: sp, restRot: r });
      }
    }
    syncDepth();

    function increment() {
      if (count >= max) return;
      count += 1;
      foley.slam();
      var card = document.createElement("span");
      card.className = "dv-cp-deck-card";
      card.textContent = String(count);
      stage.appendChild(card);

      var restRot = cardAngleFor(count);
      var sp = makeCardSpring(card, [0, -34, restRot * 1.85, 1.06, 0], true);
      sp.set([0, -34, restRot * 1.85, 1.06, 0], true);
      sp.set([0, 0, restRot, 1, 1]);
      sp.impulse([0, 92, -restRot * 12, -0.32, 4.5]);

      stack.push({ val: count, el: card, spring: sp, restRot: restRot });
      syncDepth();
      if (stack.length >= 2) {
        stack[stack.length - 2].spring.impulse([12, 36, 0, -0.1, 0]);
      }
      if (typeof opts.onChange === "function") opts.onChange(count, 1);
      emit(el, "dv:cp-deck", { value: count, delta: 1 });
    }

    function decrement() {
      if (count <= min) return;
      count -= 1;
      foley.click(310);

      var top = stack.pop();
      if (top) {
        top.el.style.zIndex = "30";
        top.spring.setParams(235, 22);
        top.spring.set([0, -44, top.restRot * 2.0, 1.04, 0]);
        top.spring.impulse([0, -85, top.restRot * 14, 0.12, -1.6]);
        setTimeout(function () {
          top.spring.stop();
          top.el.remove();
        }, Math.round(380 / effScale()));
      }

      if (stack.length > 0) {
        var nextTop = stack[stack.length - 1];
        nextTop.spring.setParams(260, 17.5);
        nextTop.spring.set([0, 0, nextTop.restRot, 1, 1]);
        nextTop.spring.impulse([-11, -28, 0, 0.2, 0]);
      }

      if (count >= 3 && stack.length < 3) {
        var underVal = count - 2;
        var underRot = cardAngleFor(underVal);
        var uEl = document.createElement("span");
        uEl.className = "dv-cp-deck-card is-under-2";
        uEl.textContent = String(underVal);
        stage.insertBefore(uEl, stack[0] ? stack[0].el : null);
        var uPose = layerPose(2, underRot);
        var uSp = makeCardSpring(uEl, uPose, false);
        uSp.set(uPose, true);
        stack.unshift({ val: underVal, el: uEl, spring: uSp, restRot: underRot });
      }

      syncDepth();
      if (typeof opts.onChange === "function") opts.onChange(count, -1);
      emit(el, "dv:cp-deck", { value: count, delta: -1 });
    }

    plus.addEventListener("click", increment);
    minus.addEventListener("click", decrement);

    var api = {
      increment: increment,
      decrement: decrement,
      getValue: function () { return count; }
    };
    el._dvCpDeck = api;
    return api;
  }

  function autoWire(root) {
    var scope = root || (typeof document !== "undefined" ? document : null);
    if (!scope || !scope.querySelectorAll) return;
    Array.prototype.forEach.call(scope.querySelectorAll("[data-dv-cp-pager]"), function (el) { mountPager(el); });
    Array.prototype.forEach.call(scope.querySelectorAll("[data-dv-cp-stepnav]"), function (el) { mountStepNav(el); });
    Array.prototype.forEach.call(scope.querySelectorAll("[data-dv-cp-toggle]"), function (el) { mountToggle(el); });
    Array.prototype.forEach.call(scope.querySelectorAll("[data-dv-cp-pm]"), function (el) { mountPlusMinus(el); });
    Array.prototype.forEach.call(scope.querySelectorAll("[data-dv-cp-search]"), function (el) { mountSearch(el); });
    Array.prototype.forEach.call(scope.querySelectorAll("[data-dv-cp-deck]"), function (el) { mountDeckCounter(el); });
  }

  global.DVClassicPhysics = {
    version: "1.0.0",
    config: cfg,
    effScale: effScale,
    setBasePace: function (p) { cfg.basePace = Number(p) || 0.58; },
    setSpeed: function (s) { cfg.speed = Number(s) || 1.0; },
    setFeel: function (f) { cfg.feel = f === "calm" ? "calm" : "expressive"; },
    setSfx: function (on) { cfg.sfx = !!on; },
    createSpring1D: createSpring1D,
    createSpringND: createSpringND,
    foley: foley,
    mountPager: mountPager,
    mountStepNav: mountStepNav,
    mountToggle: mountToggle,
    mountPlusMinus: mountPlusMinus,
    mountSearch: mountSearch,
    mountDeckCounter: mountDeckCounter,
    autoWire: autoWire
  };
})(typeof window !== "undefined" ? window : this);
