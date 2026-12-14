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

      for (var i = 0; i < n; i++) {
        var a = (t[i] - v[i]) * kArr[i] - u[i] * cArr[i];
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

  global.DVMicroControls = {
    isMotionMuted: isMotionMuted,
    createSpring: createSpring,
    bindElasticButtons: bindElasticButtons,
    runRefreshFlywheel: runRefreshFlywheel,
    triggerCopyConfirm: triggerCopyConfirm,
    initSegmented: initSegmented,
    initVerticalNav: initVerticalNav,
    bindThemeToggle: bindThemeToggle,
    syncThemeToggle: syncThemeToggle,
    setStatusDot: setStatusDot
  };
})(typeof window !== "undefined" ? window : this);
