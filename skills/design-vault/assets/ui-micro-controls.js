/* ==========================================================================
   Design Vault - Production UI Micro-Controls Runtime (Zero-dependency)
   Exposes window.DVMicroControls for drop-in wiring or standalone snippet copy.
   ========================================================================== */

(function (global) {
  "use strict";

  function isMotionMuted() {
    var mode = document.documentElement.dataset.motion;
    if (mode === "off") return true;
    if (mode === "full") return false;
    return Boolean(
      global.matchMedia &&
      global.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  /* 1. Elastic Release Overshoot wiring (pointerup single bounce) */
  function bindElasticButtons(root) {
    var scope = root || document;
    scope.addEventListener("pointerdown", function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest(".dv-btn") : null;
      if (!btn || btn.disabled || btn.classList.contains("is-refreshing")) return;
      btn.classList.remove("is-elastic-release");
      btn._dvPressed = true;
    });

    scope.addEventListener("pointerup", function (ev) {
      var btn = ev.target && ev.target.closest ? ev.target.closest(".dv-btn") : null;
      if (!btn || !btn._dvPressed) return;
      btn._dvPressed = false;
      if (btn.disabled || btn.classList.contains("is-refreshing") || isMotionMuted()) return;
      btn.classList.remove("is-elastic-release");
      void btn.offsetWidth;
      btn.classList.add("is-elastic-release");
      btn.addEventListener(
        "animationend",
        function () {
          btn.classList.remove("is-elastic-release");
        },
        { once: true }
      );
    });
  }

  /* 2. Flywheel Refresh Button: full-turn guarantee + 360deg snap settle */
  function runRefreshFlywheel(btn, asyncTaskFn) {
    var svg = btn && btn.querySelector ? btn.querySelector(".dv-refresh-icon") : null;
    if (!btn || btn.classList.contains("is-refreshing")) return Promise.resolve();

    var clearClasses = function () {
      btn.classList.remove("is-refreshing", "is-spin-once", "is-spin-cruise", "is-spin-decel");
    };

    if (!svg || isMotionMuted()) {
      btn.classList.add("is-refreshing");
      return Promise.resolve()
        .then(function () {
          return typeof asyncTaskFn === "function" ? asyncTaskFn() : null;
        })
        .finally(clearClasses);
    }

    var finished = false;
    var phase = "once";
    var fallbackTimer = 0;

    var cleanup = function () {
      if (fallbackTimer) clearTimeout(fallbackTimer);
      fallbackTimer = 0;
      svg.removeEventListener("animationend", onEnd);
      svg.removeEventListener("animationiteration", onIter);
      clearClasses();
    };

    var armFallback = function (ms) {
      if (fallbackTimer) clearTimeout(fallbackTimer);
      fallbackTimer = setTimeout(cleanup, ms);
    };

    var onEnd = function (ev) {
      if (ev.target !== svg) return;
      if (phase === "once") {
        if (finished) {
          cleanup();
        } else {
          phase = "cruise";
          btn.classList.remove("is-spin-once");
          btn.classList.add("is-spin-cruise");
          armFallback(15000);
        }
      } else if (phase === "decel") {
        cleanup();
      }
    };

    var onIter = function (ev) {
      if (ev.target !== svg) return;
      if (phase === "cruise" && finished) {
        phase = "decel";
        btn.classList.remove("is-spin-cruise");
        void svg.offsetWidth;
        btn.classList.add("is-spin-decel");
        armFallback(520);
      }
    };

    svg.addEventListener("animationend", onEnd);
    svg.addEventListener("animationiteration", onIter);
    clearClasses();
    void svg.offsetWidth;
    btn.classList.add("is-refreshing", "is-spin-once");
    armFallback(15000);

    return Promise.resolve()
      .then(function () {
        return typeof asyncTaskFn === "function" ? asyncTaskFn() : null;
      })
      .finally(function () {
        finished = true;
        if (phase === "once") armFallback(600);
        else if (phase === "cruise") armFallback(960);
      });
  }

  /* 3. Copy -> Check Confirm Button (Guanmo spring glyph swap + debounce) */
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
      if (labelEl) labelEl.textContent = copiedLabel;
      if (btn._dvCopyTimer) clearTimeout(btn._dvCopyTimer);
      btn._dvCopyTimer = setTimeout(function () {
        btn.dataset.copied = "false";
        if (labelEl) labelEl.textContent = btn.dataset.defaultLabel || defaultLabel;
        btn._dvCopyTimer = 0;
      }, holdMs);
      return ok;
    });
  }

  /* 4. Dual-Layer Sliding Pill Segmented Control (transform-only glider) */
  function initSegmented(container) {
    if (!container) return null;
    var buttons = Array.prototype.slice.call(container.querySelectorAll(".dv-seg-btn"));
    if (!buttons.length) return null;

    var glider = container.querySelector(".dv-seg-glider");
    var body = glider ? glider.querySelector(".dv-seg-glider-body") : null;
    if (!glider) {
      glider = document.createElement("span");
      glider.className = "dv-seg-glider is-instant";
      glider.setAttribute("aria-hidden", "true");
      body = document.createElement("span");
      body.className = "dv-seg-glider-body";
      glider.appendChild(body);
      container.insertBefore(glider, container.firstChild);
    }

    var positionTo = function (activeBtn, animate) {
      if (!activeBtn) return;
      var cRect = container.getBoundingClientRect();
      var bRect = activeBtn.getBoundingClientRect();
      if (!cRect.width || !bRect.width) return;
      var x = bRect.left - cRect.left - container.clientLeft;
      glider.style.width = bRect.width.toFixed(1) + "px";

      if (!animate || isMotionMuted()) {
        glider.classList.add("is-instant");
        glider.style.transform = "translate3d(" + x.toFixed(2) + "px, 0, 0)";
        glider.style.opacity = "1";
        void glider.offsetWidth;
        glider.classList.remove("is-instant");
        return;
      }

      glider.classList.remove("is-instant");
      glider.style.transform = "translate3d(" + x.toFixed(2) + "px, 0, 0)";
      glider.style.opacity = "1";
      if (body) {
        body.classList.remove("is-stretch-x");
        void body.offsetWidth;
        body.classList.add("is-stretch-x");
      }
    };

    var initial =
      container.querySelector('.dv-seg-btn[aria-selected="true"], .dv-seg-btn.is-active') ||
      buttons[0];
    positionTo(initial, false);

    buttons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var wasSelected = btn.getAttribute("aria-selected") === "true" || btn.classList.contains("is-active");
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

    return { refresh: function () {
      var cur = container.querySelector('.dv-seg-btn[aria-selected="true"], .dv-seg-btn.is-active');
      positionTo(cur, false);
    }};
  }

  /* 5. Sun / Moon Morph Toggle */
  function bindThemeToggle(btn, onToggle) {
    if (!btn) return;
    btn.addEventListener("click", function () {
      var nextDark = btn.getAttribute("aria-checked") !== "true";
      btn.setAttribute("aria-checked", nextDark ? "true" : "false");
      if (!isMotionMuted()) {
        btn.classList.remove("is-morphing");
        void btn.offsetWidth;
        btn.classList.add("is-morphing");
      }
      if (typeof onToggle === "function") {
        onToggle(nextDark, btn);
      }
    });
  }

  /* 6. Status Dot single pulse on state transition */
  function setStatusDot(dotEl, nextStatus, labelEl, nextText) {
    if (!dotEl) return;
    var prev = dotEl.dataset.status || "";
    dotEl.dataset.status = nextStatus;
    if (labelEl && nextText !== undefined) {
      labelEl.textContent = nextText;
    }
    if (prev !== nextStatus && !isMotionMuted()) {
      dotEl.classList.remove("is-pulsing");
      void dotEl.offsetWidth;
      dotEl.classList.add("is-pulsing");
    }
  }

  /* 7. Vertical Dual-Track Sidebar Nav (matte plate Y-slide + 3px rail scaleY) */
  function initVerticalNav(container) {
    if (!container) return null;
    var items = Array.prototype.slice.call(container.querySelectorAll(".dv-nav-item"));
    if (!items.length) return null;

    var glider = container.querySelector(".dv-nav-glider");
    if (!glider) {
      glider = document.createElement("span");
      glider.className = "dv-nav-glider is-instant";
      glider.setAttribute("aria-hidden", "true");
      var body = document.createElement("span");
      body.className = "dv-nav-glider-body";
      glider.appendChild(body);
      container.insertBefore(glider, container.firstChild);
    }
    container.classList.add("has-glider");

    var positionTo = function (activeBtn, animate) {
      if (!activeBtn) return;
      var cRect = container.getBoundingClientRect();
      var bRect = activeBtn.getBoundingClientRect();
      if (!cRect.height || !bRect.height) return;
      var y = bRect.top - cRect.top - container.clientTop;
      glider.style.height = bRect.height.toFixed(1) + "px";

      if (!animate || isMotionMuted()) {
        glider.classList.add("is-instant");
        glider.classList.remove("is-rail-glide");
        glider.style.transform = "translate3d(0, " + y.toFixed(2) + "px, 0)";
        glider.style.opacity = "1";
        void glider.offsetHeight;
        glider.classList.remove("is-instant");
        return;
      }

      glider.classList.remove("is-instant", "is-rail-glide");
      void glider.offsetHeight;
      glider.style.transform = "translate3d(0, " + y.toFixed(2) + "px, 0)";
      glider.style.opacity = "1";
      glider.classList.add("is-rail-glide");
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
    bindElasticButtons: bindElasticButtons,
    runRefreshFlywheel: runRefreshFlywheel,
    triggerCopyConfirm: triggerCopyConfirm,
    initSegmented: initSegmented,
    initVerticalNav: initVerticalNav,
    bindThemeToggle: bindThemeToggle,
    setStatusDot: setStatusDot
  };
})(typeof window !== "undefined" ? window : this);
