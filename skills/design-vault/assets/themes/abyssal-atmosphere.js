/* ==========================================================================
   Abyssal Atmosphere Controller (Zero-dependency, Auto-sleep)
   - Mounts backdrop rays + sparse marine snow (< 22 particles) + left depth gauge.
   - Only runs animation loop while html[data-skin="abyssal"] and atmosphere is ON.
   - Exposes window.DVAbyssal = { setTint(color), toggleAtmosphere(), refresh() }
   ========================================================================== */
(function (global) {
  "use strict";

  var root = document.documentElement;
  var STORAGE_KEY = "dv-abyss-atmosphere";
  var rafId = 0;
  var particles = [];
  var canvas = null;
  var ctx = null;
  var readoutEl = null;
  var stopButtons = [];
  var atmoBtn = null;

  function isAbyssal() {
    return root.dataset.skin === "abyssal";
  }

  function isAtmosphereOn() {
    return root.dataset.atmosphere !== "off";
  }

  function isReducedMotion() {
    if (root.dataset.motion === "off") return true;
    return !!(global.matchMedia && global.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  function restorePref() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "off" || saved === "on") {
        root.dataset.atmosphere = saved;
      } else if (!root.dataset.atmosphere) {
        root.dataset.atmosphere = "on";
      }
    } catch (_) {
      if (!root.dataset.atmosphere) root.dataset.atmosphere = "on";
    }
  }

  function mountBackdrop() {
    if (document.querySelector(".dv-abyss-backdrop")) return;
    var wrap = document.createElement("div");
    wrap.className = "dv-abyss-backdrop";
    wrap.setAttribute("aria-hidden", "true");
    wrap.innerHTML =
      '<div class="dv-abyss-rays"></div>' +
      '<canvas class="dv-abyss-snow"></canvas>';
    document.body.insertBefore(wrap, document.body.firstChild);
    canvas = wrap.querySelector(".dv-abyss-snow");
    ctx = canvas ? canvas.getContext("2d") : null;
  }

  function mountGauge() {
    if (document.querySelector(".dv-depth-gauge") || root.dataset.abyssGauge === "off") return;
    var gauge = document.createElement("aside");
    gauge.className = "dv-depth-gauge";
    gauge.setAttribute("aria-label", "阅读深度标尺");

    var stops = [
      { depth: "0m", ratio: 0 },
      { depth: "170m", ratio: 0.25 },
      { depth: "500m", ratio: 0.58 },
      { depth: "10994m", ratio: 1 }
    ];

    var stopsHtml = stops.map(function (s, idx) {
      return '<button type="button" class="dv-depth-stop' + (idx === 0 ? " is-active" : "") +
        '" data-ratio="' + s.ratio + '">' + s.depth + "</button>";
    }).join("");

    gauge.innerHTML =
      '<div class="dv-depth-ticks" aria-hidden="true"></div>' +
      '<div class="dv-depth-stops">' + stopsHtml + "</div>" +
      '<div class="dv-depth-needle" aria-hidden="true">' +
        '<span class="dv-depth-bar"></span>' +
        '<span class="dv-depth-readout">0m</span>' +
      "</div>";

    document.body.appendChild(gauge);
    readoutEl = gauge.querySelector(".dv-depth-readout");
    stopButtons = Array.prototype.slice.call(gauge.querySelectorAll(".dv-depth-stop"));

    stopButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var ratio = parseFloat(btn.dataset.ratio || "0");
        var maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        window.scrollTo({ top: Math.round(maxScroll * ratio), behavior: isReducedMotion() ? "auto" : "smooth" });
      });
    });
  }

  function updateDepth() {
    var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
    root.style.setProperty("--dv-depth", ratio.toFixed(4));

    if (readoutEl) {
      /* Non-linear ocean dive scale: 0m -> 170m -> 500m -> 10994m */
      var meters = ratio < 0.5
        ? Math.round(ratio * 2 * 500)
        : Math.round(500 + Math.pow((ratio - 0.5) * 2, 2.35) * 10494);
      readoutEl.textContent = meters + "m";
    }

    if (stopButtons.length) {
      var bestIdx = 0;
      var bestDist = 99;
      stopButtons.forEach(function (btn, idx) {
        var r = parseFloat(btn.dataset.ratio || "0");
        var d = Math.abs(r - ratio);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });
      stopButtons.forEach(function (btn, idx) {
        btn.classList.toggle("is-active", idx === bestIdx);
      });
    }
  }

  function resizeCanvas() {
    if (!canvas) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = window.innerWidth;
    var h = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(w * dpr));
    canvas.height = Math.max(1, Math.floor(h * dpr));
    if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    /* Keep marine snow ultra-sparse (<= 22 particles) and mostly near outer edges */
    var count = w < 720 ? 10 : 20;
    particles = [];
    for (var i = 0; i < count; i++) {
      var side = i % 2 === 0 ? Math.random() * 0.24 : 0.76 + Math.random() * 0.24;
      particles.push({
        x: side * w,
        y: Math.random() * h,
        r: 0.9 + Math.random() * 1.4,
        vy: 0.12 + Math.random() * 0.22,
        vx: (Math.random() - 0.5) * 0.12,
        phase: Math.random() * Math.PI * 2,
        a: 0.16 + Math.random() * 0.26
      });
    }
  }

  function tick() {
    if (!isAbyssal() || !isAtmosphereOn() || isReducedMotion() || document.hidden || !ctx || !canvas) {
      rafId = 0;
      return;
    }
    var w = window.innerWidth;
    var h = window.innerHeight;
    ctx.clearRect(0, 0, w, h);
    var isDark = root.dataset.theme === "dark";
    var fillRgb = isDark ? "183, 230, 238" : "26, 107, 120";
    for (var i = 0; i < particles.length; i++) {
      var p = particles[i];
      p.phase += 0.012;
      p.y -= p.vy;
      p.x += p.vx + Math.sin(p.phase) * 0.08;
      if (p.y < -8) p.y = h + 8;
      if (p.x < -8) p.x = w + 8;
      if (p.x > w + 8) p.x = -8;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(" + fillRgb + "," + p.a.toFixed(3) + ")";
      ctx.fill();
    }
    rafId = requestAnimationFrame(tick);
  }

  function syncAnimation() {
    var shouldRun = isAbyssal() && isAtmosphereOn() && !isReducedMotion() && !document.hidden;
    if (shouldRun && !rafId) {
      resizeCanvas();
      rafId = requestAnimationFrame(tick);
    } else if (!shouldRun && rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
      if (ctx && canvas) ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
    syncButton();
  }

  function syncButton() {
    if (!atmoBtn) return;
    var on = isAtmosphereOn();
    atmoBtn.setAttribute("aria-pressed", on ? "true" : "false");
    var lbl = atmoBtn.querySelector(".dv-atmo-label");
    if (lbl) lbl.textContent = on ? "氛围：开" : "氛围：静";
  }

  function toggleAtmosphere() {
    var next = isAtmosphereOn() ? "off" : "on";
    root.dataset.atmosphere = next;
    try { localStorage.setItem(STORAGE_KEY, next); } catch (_) {}
    syncAnimation();
    return next;
  }

  function bindAtmoButton(btn) {
    if (!btn) return;
    atmoBtn = btn;
    btn.addEventListener("click", toggleAtmosphere);
    syncButton();
  }

  function init() {
    restorePref();
    mountBackdrop();
    mountGauge();
    updateDepth();

    var existingBtn = document.querySelector("[data-dv-atmo-toggle]");
    if (existingBtn) bindAtmoButton(existingBtn);

    var scrollScheduled = false;
    window.addEventListener("scroll", function () {
      if (scrollScheduled) return;
      scrollScheduled = true;
      requestAnimationFrame(function () {
        scrollScheduled = false;
        updateDepth();
      });
    }, { passive: true });

    window.addEventListener("resize", function () {
      updateDepth();
      if (isAbyssal() && isAtmosphereOn()) resizeCanvas();
    }, { passive: true });

    document.addEventListener("visibilitychange", syncAnimation);

    var mo = new MutationObserver(syncAnimation);
    mo.observe(root, { attributes: true, attributeFilter: ["data-skin", "data-theme", "data-atmosphere", "data-motion"] });

    syncAnimation();
  }

  global.DVAbyssal = {
    setTint: function (color) {
      root.style.setProperty("--dv-ocean-tint", color || "transparent");
    },
    toggleAtmosphere: toggleAtmosphere,
    bindToggle: bindAtmoButton,
    refresh: syncAnimation
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
