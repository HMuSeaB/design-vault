/* ==========================================================================
   Design Vault - Production UI Micro-Controls Runtime (v2 · Spring Physics)
   Zero-dependency, auto-sleeping rAF spring physics (0% idle CPU).
   Exposes window.DVMicroControls for drop-in wiring or standalone snippet copy.
   ========================================================================== */

(function (global) {
  "use strict";

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  /* Tiered motion mute: only explicit [data-motion="off"] mutes micro-springs.
     System prefers-reduced-motion is handled gracefully in CSS for flourishes. */
  function isMotionMuted() {
    return document.documentElement.dataset.motion === "off";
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
        /* Subtle volume-conserving lateral bloom on fast upward rebound */
        var stretch = clamp(u[0] * 0.014, -0.025, 0.042);
        var sx = s + stretch;
        var sy = s - stretch * 0.65;
        btn.style.transform =
          "translate3d(0," + ty.toFixed(2) + "px,0) scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
      },
      { k: 460, c: 24, epsV: 0.0008, epsU: 0.008 }
    );
    btnSprings.set(btn, sp);
    return sp;
  }

  function bindElasticButtons(root) {
    var scope = root || document;
    if (scope._dvElasticBound) return;
    scope._dvElasticBound = true;

    var activeBtn = null;

    scope.addEventListener("pointerdown", function (ev) {
      if (ev.button !== 0) return;
      var btn = ev.target && ev.target.closest ? ev.target.closest(".dv-btn, .dv-copy-btn") : null;
      if (!btn || btn.disabled || btn.classList.contains("is-refreshing")) return;
      activeBtn = btn;
      if (isMotionMuted()) return;
      var sp = getBtnSpring(btn);
      sp.setConfig(560, 32);
      sp.set([0.928, 1.15]);
    });

    function releaseBtn() {
      var btn = activeBtn;
      activeBtn = null;
      if (!btn || !btn.isConnected) return;
      if (isMotionMuted()) {
        btn.style.transform = "";
        return;
      }
      var sp = getBtnSpring(btn);
      sp.setConfig(380, 19);
      sp.set([1, 0]);
      /* Velocity kick produces crisp tactile overshoot without keyframe restart */
      sp.impulse([0.85, -14]);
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
     3. Copy -> Check Confirm Button (SVG stroke-draw + smooth label swap)
     -------------------------------------------------------------------------- */
  function swapCopyLabel(labelEl, nextText) {
    if (!labelEl) return;
    if (labelEl.textContent === nextText) return;
    labelEl.textContent = nextText;
    if (isMotionMuted()) return;
    labelEl.classList.remove("is-swapping");
    void labelEl.offsetWidth;
    labelEl.classList.add("is-swapping");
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
      swapCopyLabel(labelEl, copiedLabel);
      if (btn._dvCopyTimer) clearTimeout(btn._dvCopyTimer);
      btn._dvCopyTimer = setTimeout(function () {
        btn.dataset.copied = "false";
        swapCopyLabel(labelEl, btn.dataset.defaultLabel || defaultLabel);
        btn._dvCopyTimer = 0;
      }, holdMs);
      return ok;
    });
  }

  /* --------------------------------------------------------------------------
     4. Dual-Layer Spring Jelly Segmented Control
     Both X and Width are spring-driven; real velocity drives area-conserving
     jelly stretch on inner body. Zero jump on rapid mid-flight clicks.
     -------------------------------------------------------------------------- */
  function initSegmented(container) {
    if (!container) return null;
    var buttons = Array.prototype.slice.call(container.querySelectorAll(".dv-seg-btn"));
    if (!buttons.length) return null;

    var glider = container.querySelector(".dv-seg-glider");
    var body = glider ? glider.querySelector(".dv-seg-glider-body") : null;
    if (!glider) {
      glider = document.createElement("span");
      glider.className = "dv-seg-glider";
      glider.setAttribute("aria-hidden", "true");
      body = document.createElement("span");
      body.className = "dv-seg-glider-body";
      glider.appendChild(body);
      container.insertBefore(glider, container.firstChild);
    }

    var spring = createSpring(
      [0, 0],
      function (v, u) {
        var x = v[0];
        var w = Math.max(0, v[1]);
        glider.style.transform = "translate3d(" + x.toFixed(2) + "px, 0, 0)";
        glider.style.width = w.toFixed(2) + "px";
        if (body) {
          var speed = Math.abs(u[0]);
          if (speed < 1.5) {
            body.style.transform = "";
          } else {
            var stretchX = 1 + clamp(speed * 0.00024, 0, 0.24);
            var stretchY = 1 / Math.sqrt(stretchX);
            body.style.transform =
              "scale(" + stretchX.toFixed(4) + "," + stretchY.toFixed(4) + ")";
          }
        }
      },
      { k: 360, c: 27, epsV: 0.08, epsU: 0.4 }
    );

    var initialized = false;

    var positionTo = function (activeBtn, animate) {
      if (!activeBtn) return;
      var cRect = container.getBoundingClientRect();
      var bRect = activeBtn.getBoundingClientRect();
      if (!cRect.width || !bRect.width) return;
      var x = bRect.left - cRect.left - container.clientLeft;
      var w = bRect.width;
      glider.style.opacity = "1";
      spring.set([x, w], !animate || !initialized);
      initialized = true;
    };

    var initial =
      container.querySelector('.dv-seg-btn[aria-selected="true"], .dv-seg-btn.is-active') ||
      buttons[0];
    positionTo(initial, false);

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var wasSelected =
          btn.getAttribute("aria-selected") === "true" || btn.classList.contains("is-active");
        buttons.forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
          b.setAttribute("aria-selected", b === btn ? "true" : "false");
        });
        positionTo(btn, !wasSelected);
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
     5. Sun / Moon Continuous Spring Morph Toggle
     Single spring progress p in [0, 1] drives thumb travel, velocity-based
     jelly squish, and reversible sun-rays / crescent morph in real time.
     -------------------------------------------------------------------------- */
  var toggleSprings = new WeakMap();

  function ensureToggleSpring(btn) {
    var sp = toggleSprings.get(btn);
    if (sp) return sp;

    var thumb = btn.querySelector(".dv-theme-thumb");
    var inner = btn.querySelector(".dv-theme-thumb-inner");
    var sunCore = btn.querySelector(".dv-sun-core");
    var sunRays = btn.querySelector(".dv-sun-rays");
    var moon = btn.querySelector(".dv-moon-crescent");
    var initP = btn.getAttribute("aria-checked") === "true" ? 1 : 0;

    btn.setAttribute("data-dv-toggle-spring", "1");

    sp = createSpring(
      [initP],
      function (v, u) {
        var p = v[0];
        var pc = clamp(p, 0, 1);
        var vel = Math.abs(u[0]);

        if (thumb) {
          thumb.style.transform = "translate3d(" + (p * 24).toFixed(2) + "px, 0, 0)";
        }
        if (inner) {
          if (vel < 0.05) {
            inner.style.transform = "";
          } else {
            var sx = 1 + clamp(vel * 0.042, 0, 0.28);
            var sy = 1 / Math.sqrt(sx);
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
      { k: 290, c: 22, epsV: 0.001, epsU: 0.008 }
    );

    sp.set([initP], true);
    toggleSprings.set(btn, sp);
    return sp;
  }

  function syncThemeToggle(btn, isDark, instant) {
    if (!btn) return;
    btn.setAttribute("aria-checked", isDark ? "true" : "false");
    var sp = ensureToggleSpring(btn);
    sp.set([isDark ? 1 : 0], !!instant);
  }

  function bindThemeToggle(btn, onToggle) {
    if (!btn) return;
    ensureToggleSpring(btn);
    btn.addEventListener("click", function () {
      var nextDark = btn.getAttribute("aria-checked") !== "true";
      syncThemeToggle(btn, nextDark, false);
      if (typeof onToggle === "function") {
        onToggle(nextDark, btn);
      }
    });
  }

  /* --------------------------------------------------------------------------
     6. Restrained Status Dot (elastic pulse + 1-shot ripple + slot-roll label)
     -------------------------------------------------------------------------- */
  function setStatusDot(dotEl, nextStatus, labelEl, nextText) {
    if (!dotEl) return;
    var prev = dotEl.dataset.status || "";
    dotEl.dataset.status = nextStatus;
    if (labelEl && nextText !== undefined) {
      labelEl.textContent = nextText;
      if (prev !== nextStatus && !isMotionMuted()) {
        labelEl.classList.remove("dv-status-text-roll");
        void labelEl.offsetWidth;
        labelEl.classList.add("dv-status-text-roll");
      }
    }
    if (prev !== nextStatus && !isMotionMuted()) {
      dotEl.classList.remove("is-pulsing");
      void dotEl.offsetWidth;
      dotEl.classList.add("is-pulsing");
    }
  }

  /* --------------------------------------------------------------------------
     7. Vertical Dual-Track Sidebar Nav (Liquid Dual-Edge Spring Rail)
     Matte plate glides cleanly on Y; 3px accent rail uses asymmetric leading/
     trailing spring stiffness so the front edge stretches out like liquid
     mercury and the tail snaps neatly into place.
     -------------------------------------------------------------------------- */
  function initVerticalNav(container) {
    if (!container) return null;
    var items = Array.prototype.slice.call(container.querySelectorAll(".dv-nav-item"));
    if (!items.length) return null;

    var glider = container.querySelector(".dv-nav-glider");
    if (!glider) {
      glider = document.createElement("span");
      glider.className = "dv-nav-glider";
      glider.setAttribute("aria-hidden", "true");
      var body = document.createElement("span");
      body.className = "dv-nav-glider-body";
      glider.appendChild(body);
      container.insertBefore(glider, container.firstChild);
    }

    var rail = container.querySelector(".dv-nav-rail");
    if (!rail) {
      rail = document.createElement("span");
      rail.className = "dv-nav-rail";
      rail.setAttribute("aria-hidden", "true");
      container.appendChild(rail);
    }

    container.classList.add("has-glider");

    /* Channels: [plateY, railTop, railBottom] */
    var spring = createSpring(
      [0, 0, 16],
      function (v) {
        var plateY = v[0];
        var topY = Math.min(v[1], v[2] - 4);
        var botY = Math.max(v[2], v[1] + 4);
        glider.style.transform = "translate3d(0," + plateY.toFixed(2) + "px,0)";
        rail.style.transform = "translate3d(0," + topY.toFixed(2) + "px,0)";
        rail.style.height = (botY - topY).toFixed(2) + "px";
      },
      { k: 340, c: 27, epsV: 0.08, epsU: 0.4 }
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
      var railH = 16;
      var railTop = y + (h - railH) / 2;
      var railBot = railTop + railH;

      glider.style.height = h.toFixed(1) + "px";
      glider.style.opacity = "1";
      rail.style.opacity = "1";

      if (animate && initialized) {
        var goingDown = y > lastPlateY;
        /* Leading edge sprints ahead; trailing edge follows for liquid stretch */
        spring.setConfig(
          [340, goingDown ? 175 : 490, goingDown ? 490 : 175],
          [27, goingDown ? 21 : 27, goingDown ? 27 : 21]
        );
      } else {
        spring.setConfig([340, 340, 340], [27, 27, 27]);
      }

      spring.set([y, railTop, railBot], !animate || !initialized);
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
      if (emit !== false) {
        container.dispatchEvent(
          new CustomEvent("dv:change", {
            bubbles: true,
            detail: { value: btn.dataset.value || btn.textContent.trim(), button: btn }
          })
        );
      }
    };

    items.forEach(function (btn) {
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
     8. Bubble Peek Pagination (Spring Rise + Gaussian Neighbor Lift)
     -------------------------------------------------------------------------- */
  function initBubblePagination(container, opts) {
    if (!container) return null;
    var options = opts || {};
    var total = Math.max(1, Number(options.total || container.dataset.total || 5));
    var current = clamp(Number(options.page || container.dataset.page || 1), 1, total);
    var hoverIdx = -1;
    var buttons = [];
    var spring = null;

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
      var initTargets = computeTargets();
      spring = createSpring(
        initTargets,
        function (v) {
          for (var j = 0; j < buttons.length; j++) {
            var lift = v[j];
            var scale = 1 + clamp(-lift * 0.008, 0, 0.09);
            buttons[j].style.transform =
              "translate3d(0," + lift.toFixed(2) + "px,0) scale(" + scale.toFixed(3) + ")";
          }
        },
        { k: 380, c: 22, epsV: 0.04, epsU: 0.25 }
      );
      spring.set(initTargets, true);

      buttons.forEach(function (btn, idx) {
        btn.addEventListener("pointerenter", function (ev) {
          if (ev.pointerType !== "mouse") return;
          hoverIdx = idx;
          spring.set(computeTargets());
        });
        btn.addEventListener("click", function () {
          setPage(idx + 1, true);
        });
      });
    }

    function computeTargets() {
      var arr = new Array(buttons.length);
      for (var i = 0; i < buttons.length; i++) {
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
        if (changed) {
          var imp = new Array(buttons.length).fill(0);
          imp[current - 1] = -90;
          spring.impulse(imp);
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
     9. Coupled Step Navigation (Back / Forward Push-Apart Mechanism)
     Pressing one key nudges the sibling away and kicks its own arrow.
     -------------------------------------------------------------------------- */
  function initStepNav(container, opts) {
    if (!container) return null;
    var options = opts || {};
    var prevBtn = container.querySelector('[data-dir="-1"]');
    var nextBtn = container.querySelector('[data-dir="1"]');
    if (!prevBtn || !nextBtn) return null;

    var prevArrow = prevBtn.querySelector(".dv-step-arrow");
    var nextArrow = nextBtn.querySelector(".dv-step-arrow");

    /* Channels: [prevX, nextX, prevArrowX, nextArrowX] */
    var sp = createSpring(
      [0, 0, 0, 0],
      function (v) {
        prevBtn.style.transform = Math.abs(v[0]) < 0.02 ? "" : "translate3d(" + v[0].toFixed(2) + "px,0,0)";
        nextBtn.style.transform = Math.abs(v[1]) < 0.02 ? "" : "translate3d(" + v[1].toFixed(2) + "px,0,0)";
        if (prevArrow) {
          prevArrow.style.transform = Math.abs(v[2]) < 0.02 ? "" : "translate3d(" + v[2].toFixed(2) + "px,0,0)";
        }
        if (nextArrow) {
          nextArrow.style.transform = Math.abs(v[3]) < 0.02 ? "" : "translate3d(" + v[3].toFixed(2) + "px,0,0)";
        }
      },
      { k: 420, c: 23, epsV: 0.03, epsU: 0.2 }
    );

    function wire(btn, dir) {
      btn.addEventListener("pointerdown", function (ev) {
        if (ev.button !== 0 || btn.disabled) return;
        if (dir < 0) sp.set([-3.5, 2.2, -3.5, 0]);
        else sp.set([-2.2, 3.5, 0, 3.5]);
      });

      function release() {
        sp.set([0, 0, 0, 0]);
      }
      btn.addEventListener("pointerup", release);
      btn.addEventListener("pointerleave", release);
      btn.addEventListener("pointercancel", release);

      btn.addEventListener("click", function () {
        if (btn.disabled) return;
        sp.set([0, 0, 0, 0]);
        sp.impulse(dir < 0 ? [-45, 28, -95, 0] : [-28, 45, 0, 95]);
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
     10. Drain Capsule Switch (yu1dot Mechanical Track-Drain Toggle)
     Single spring p in [0, 1] glides the knob, squishes it by real velocity,
     and drains the track thickness into a taut rail when active.
     -------------------------------------------------------------------------- */
  function initDrainSwitch(btn, onToggle) {
    if (!btn) return null;
    var track = btn.querySelector(".dv-drain-track");
    var knob = btn.querySelector(".dv-drain-knob");
    var initP = btn.getAttribute("aria-checked") === "true" ? 1 : 0;

    var sp = createSpring(
      [initP],
      function (v, u) {
        var p = v[0];
        var pc = clamp(p, 0, 1);
        var vel = Math.abs(u[0]);
        if (knob) {
          var tx = p * 26;
          var sx = 1 + clamp(vel * 0.045, 0, 0.30);
          var sy = 1 / Math.sqrt(sx);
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
      { k: 310, c: 22, epsV: 0.001, epsU: 0.008 }
    );

    sp.set([initP], true);

    function setChecked(next, emit) {
      var val = !!next;
      btn.setAttribute("aria-checked", val ? "true" : "false");
      sp.set([val ? 1 : 0], false);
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
     12. Morphing Search Box (Icon -> Expandable Input with Spring Width)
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

    var sp = createSpring(
      [isOpen ? openW : closedW],
      function (v, u) {
        var w = Math.max(closedW, v[0]);
        container.style.width = w.toFixed(2) + "px";
        if (iconSvg) {
          var progress = clamp((w - closedW) / Math.max(1, openW - closedW), 0, 1);
          var rot = progress * -12 + clamp(u[0] * 0.008, -10, 10);
          iconSvg.style.transform = "rotate(" + rot.toFixed(2) + "deg)";
        }
      },
      { k: 340, c: 25, epsV: 0.1, epsU: 0.5 }
    );
    sp.set([isOpen ? openW : closedW], true);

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
      sp.set([openW]);
      if (input) {
        setTimeout(function () { input.focus(); }, 40);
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
      sp.set([closedW]);
      if (input) input.blur();
    }

    if (trigger) {
      trigger.addEventListener("click", function () {
        if (!isOpen) open();
        else if (!input || !input.value) collapse(false);
        else input.focus();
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
     13. Wheel Digit Counter (Per-Digit Roll + Boundary Rubber-Band Nudge)
     -------------------------------------------------------------------------- */
  function initWheelCounter(container, opts) {
    if (!container) return null;
    var options = opts || {};
    var decBtn = container.querySelector('[data-action="dec"]');
    var incBtn = container.querySelector('[data-action="inc"]');
    var readout = container.querySelector(".dv-counter-readout");
    if (!readout) return null;

    var min = options.min !== undefined ? options.min : Number(container.dataset.min || 0);
    var max = options.max !== undefined ? options.max : Number(container.dataset.max || 99);
    var step = options.step !== undefined ? options.step : Number(container.dataset.step || 1);
    var value = clamp(
      options.value !== undefined ? options.value : Number(container.dataset.value || 0),
      min,
      max
    );
    var prevStr = "";

    /* Rubber-band shake spring on boundary hit */
    var shakeSp = createSpring(
      [0],
      function (v) {
        container.style.transform =
          Math.abs(v[0]) < 0.02 ? "" : "translate3d(" + v[0].toFixed(2) + "px,0,0)";
      },
      { k: 540, c: 20, epsV: 0.03, epsU: 0.2 }
    );

    function renderDigits(nextVal, dir) {
      var str = String(nextVal);
      var oldPadded = prevStr.padStart(str.length, " ");
      readout.innerHTML = "";

      for (var i = 0; i < str.length; i++) {
        var slot = document.createElement("span");
        slot.className = "dv-digit-slot";
        var span = document.createElement("span");
        span.className = "dv-digit-val";
        span.textContent = str[i];
        if (prevStr && oldPadded[i] !== str[i] && dir !== 0 && !isMotionMuted()) {
          span.classList.add(dir > 0 ? "is-up" : "is-down");
        }
        slot.appendChild(span);
        readout.appendChild(slot);
      }
      prevStr = str;
    }

    function setValue(nextVal, emit) {
      var clamped = clamp(Number(nextVal) || 0, min, max);
      var dir = clamped > value ? 1 : clamped < value ? -1 : 0;
      if (clamped === value && nextVal !== value) {
        /* Hit min/max boundary: tactile rubber-band kick */
        shakeSp.impulse([nextVal > max ? 95 : -95]);
        return;
      }
      value = clamped;
      container.dataset.value = String(value);
      renderDigits(value, dir);
      if (emit !== false && dir !== 0) {
        if (typeof options.onChange === "function") options.onChange(value);
        container.dispatchEvent(
          new CustomEvent("dv:change", { bubbles: true, detail: { value: value } })
        );
      }
    }

    function wireHold(btn, delta) {
      if (!btn) return;
      var holdTimer = 0;
      var repeatTimer = 0;

      function stopHold() {
        if (holdTimer) { clearTimeout(holdTimer); holdTimer = 0; }
        if (repeatTimer) { clearInterval(repeatTimer); repeatTimer = 0; }
      }

      btn.addEventListener("pointerdown", function (ev) {
        if (ev.button !== 0) return;
        setValue(value + delta, true);
        stopHold();
        holdTimer = setTimeout(function () {
          repeatTimer = setInterval(function () {
            setValue(value + delta, true);
          }, 85);
        }, 360);
      });

      ["pointerup", "pointerleave", "pointercancel"].forEach(function (evName) {
        btn.addEventListener(evName, stopHold);
      });
    }

    wireHold(decBtn, -step);
    wireHold(incBtn, step);
    renderDigits(value, 0);

    return {
      setValue: function (v) { setValue(v, false); },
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
      function (v) {
        el.style.width = Math.max(80, v[0]).toFixed(2) + "px";
        el.style.transform = Math.abs(v[1] - 1) < 0.001 ? "" : "scale(" + v[1].toFixed(4) + ")";
      },
      { k: 320, c: 24, epsV: 0.15, epsU: 0.6 }
    );

    function measureAndSpring(instant) {
      var prevW = el.style.width;
      el.style.width = "auto";
      var targetW = Math.ceil(el.getBoundingClientRect().width) + 2;
      el.style.width = prevW;
      widthSp.set([targetW, 1], !!instant);
      if (!instant) widthSp.impulse([0, 0.38]);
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
        if (cancelBtn) cancelBtn.addEventListener("click", function () {
          if (typeof p.onCancel === "function") p.onCancel();
          else setState("idle");
        });
        if (confirmBtn) confirmBtn.addEventListener("click", function () {
          if (typeof p.onConfirm === "function") p.onConfirm();
          else {
            setState("busy", { text: "正在保存…" });
            setTimeout(function () { setState("done", { text: "已保存" }); }, 650);
          }
        });
      } else if (nextState === "busy") {
        inner.innerHTML =
          '<span class="dv-island-spinner"></span>' +
          "<span>" + (p.text || "处理中…") + "</span>";
      } else if (nextState === "done") {
        inner.innerHTML =
          '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.2 8.4 6.5 11.7 12.8 4.8"/></svg>' +
          "<span>" + (p.text || "操作完成") + "</span>";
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
      if (toastExpanded) {
        el.style.transform = "translate3d(0," + (-offsetY) + "px,0) scale(1)";
        el.style.opacity = "1";
        el.style.zIndex = String(100 - i);
        offsetY += (el.offsetHeight || 58) + 8;
      } else {
        var y = i * -11;
        var s = Math.max(0.84, 1 - i * 0.055);
        el.style.transform = "translate3d(0," + y + "px,0) scale(" + s.toFixed(3) + ")";
        el.style.opacity = i > 3 ? "0" : String(Math.max(0.45, 1 - i * 0.18));
        el.style.zIndex = String(100 - i);
      }
    }
  }

  function removeToast(item) {
    var idx = toastItems.indexOf(item);
    if (idx === -1) return;
    if (item.timer) clearTimeout(item.timer);
    toastItems.splice(idx, 1);
    item.el.style.opacity = "0";
    item.el.style.transform = "translate3d(24px, 0, 0) scale(0.95)";
    layoutToasts();
    setTimeout(function () {
      if (item.el.parentNode) item.el.parentNode.removeChild(item.el);
    }, 240);
  }

  function pushToast(opts) {
    var o = typeof opts === "string" ? { title: opts } : (opts || {});
    var stack = ensureToastStack();
    var el = document.createElement("div");
    el.className = "dv-toast";
    el.dataset.tone = o.tone || "info";
    el.style.opacity = "0";
    el.style.transform = "translate3d(0, 22px, 0) scale(0.94)";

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

    var item = { el: el, timer: 0 };
    var actBtn = el.querySelector(".dv-toast-act");
    if (actBtn) {
      actBtn.addEventListener("click", function () {
        if (typeof o.onAction === "function") o.onAction();
        removeToast(item);
      });
    }
    el.querySelector(".dv-toast-close").addEventListener("click", function () {
      removeToast(item);
    });

    stack.appendChild(el);
    toastItems.unshift(item);
    while (toastItems.length > 4) removeToast(toastItems[toastItems.length - 1]);

    requestAnimationFrame(function () {
      layoutToasts();
    });

    if (o.duration !== 0) {
      item.timer = setTimeout(function () { removeToast(item); }, o.duration || 3600);
    }
    return { dismiss: function () { removeToast(item); } };
  }

  /* --------------------------------------------------------------------------
     18. Spring Custom Select (Block · Spring Menu + Keyboard Nav)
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

    var sp = createSpring(
      [0],
      function (v) {
        var p = v[0];
        var sy = 0.88 + p * 0.12;
        var ty = (1 - p) * -6;
        menu.style.transform = "translate3d(0," + ty.toFixed(2) + "px,0) scaleY(" + sy.toFixed(4) + ")";
        menu.style.opacity = String(clamp(p * 1.3, 0, 1).toFixed(3));
      },
      { k: 420, c: 26, epsV: 0.002, epsU: 0.01 }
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
      optionEls.forEach(function (o, idx) {
        var sel = o === optEl;
        o.setAttribute("aria-selected", sel ? "true" : "false");
        if (sel) focusIdx = idx;
      });
      if (valueEl) valueEl.textContent = optEl.textContent.trim();
      close();
      if (emit !== false) {
        var val = optEl.dataset.value || optEl.textContent.trim();
        if (typeof options.onChange === "function") options.onChange(val, optEl.textContent.trim());
        container.dispatchEvent(
          new CustomEvent("dv:change", { bubbles: true, detail: { value: val, label: optEl.textContent.trim() } })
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
      });
    });

    return { items: items };
  }

  global.DVMicroControls = {
    isMotionMuted: isMotionMuted,
    setFeel: setFeel,
    createSpring: createSpring,
    bindElasticButtons: bindElasticButtons,
    runRefreshFlywheel: runRefreshFlywheel,
    triggerCopyConfirm: triggerCopyConfirm,
    initSegmented: initSegmented,
    initVerticalNav: initVerticalNav,
    bindThemeToggle: bindThemeToggle,
    syncThemeToggle: syncThemeToggle,
    setStatusDot: setStatusDot,
    initBubblePagination: initBubblePagination,
    initStepNav: initStepNav,
    initDrainSwitch: initDrainSwitch,
    initPlusMinus: initPlusMinus,
    initMorphSearch: initMorphSearch,
    initWheelCounter: initWheelCounter,
    initActionIsland: initActionIsland,
    initHoldConfirm: initHoldConfirm,
    initCommandPalette: initCommandPalette,
    pushToast: pushToast,
    initSpringSelect: initSpringSelect,
    initRubberSlider: initRubberSlider,
    initTagInput: initTagInput,
    initAccordion: initAccordion
  };
})(typeof window !== "undefined" ? window : this);
