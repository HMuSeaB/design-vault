/**
 * yui-blog-motion Starter Kit (Zero-dependency runtime helpers)
 * Works as a plain <script src="yui-motion.js" defer></script> or CommonJS module.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  root.YuiMotion = api;
})(typeof globalThis !== "undefined" ? globalThis : window, function () {
  "use strict";

  const DEFAULT_REVEAL_ROOT_MARGIN = "0px -200px";

  function prefersReducedMotion() {
    return (
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  /**
   * Unmount .yui-veil cleanly once the right curtain finishes sliding (1.6s).
   * @param {HTMLElement | null} [veilEl]
   * @param {{ fallbackMs?: number }} [options]
   */
  function mountVeil(veilEl, options) {
    const el = veilEl || (typeof document !== "undefined" ? document.querySelector(".yui-veil") : null);
    if (!el) return function noop() {};

    if (prefersReducedMotion()) {
      el.remove();
      return function noop() {};
    }

    let removed = false;
    const cleanup = function () {
      if (removed) return;
      removed = true;
      clearTimeout(fallbackTimer);
      el.remove();
    };

    const onAnimEnd = function (e) {
      if (el.classList.contains("is-closing")) return;
      if (e.animationName === "yuiVeilOutR") {
        cleanup();
      }
    };

    el.addEventListener("animationend", onAnimEnd);
    const fallbackMs = (options && options.fallbackMs) || 2200;
    const fallbackTimer = setTimeout(cleanup, fallbackMs);

    return cleanup;
  }

  /**
   * Smoothly close the curtain over the current view, then unzip and part open.
   * @param {{ closeMs?: number }} [options]
   */
  function replayVeil(options) {
    if (typeof document === "undefined") return function noop() {};
    const existing = document.querySelector(".yui-veil");
    if (existing) existing.remove();

    const veil = document.createElement("div");
    veil.className = "yui-veil is-closing yui-veil--force";
    veil.setAttribute("aria-hidden", "true");
    veil.innerHTML = '<div class="yui-veil-box"></div><span class="yui-veil-seam"></span>';
    document.body.appendChild(veil);

    const closeMs = (options && options.closeMs) || 640;
    let cancelOpen = null;
    const openTimer = setTimeout(function () {
      if (!veil.parentNode) return;
      veil.classList.remove("is-closing");
      void veil.offsetWidth;
      cancelOpen = mountVeil(veil);
    }, closeMs);

    return function cancel() {
      clearTimeout(openTimer);
      if (cancelOpen) cancelOpen();
      veil.remove();
    };
  }

  /**
   * Split heading or subtitle text into per-character animated cells with 50ms stagger.
   * @param {HTMLElement} el
   * @param {"roll" | "bounce"} [mode]
   */
  function splitMotionText(el, mode) {
    if (!el || el.dataset.yuiSplitDone === "true") return;
    const kind = mode || (el.classList.contains("yui-subtitle-bounce") ? "bounce" : "roll");
    const raw = el.textContent || "";

    el.setAttribute("aria-label", raw.trim());
    el.dataset.yuiSplitDone = "true";
    el.textContent = "";

    Array.from(raw).forEach(function (ch, idx) {
      const charText = ch === " " ? "\u00A0" : ch;
      if (kind === "roll") {
        const clip = document.createElement("span");
        clip.className = "yui-char-clip";
        clip.setAttribute("aria-hidden", "true");

        const inner = document.createElement("span");
        inner.className = "yui-char-inner";
        inner.style.setProperty("--i", String(idx));
        inner.textContent = charText;

        clip.appendChild(inner);
        el.appendChild(clip);
      } else {
        const span = document.createElement("span");
        span.className = "yui-bounce-char";
        span.setAttribute("aria-hidden", "true");
        span.style.setProperty("--i", String(idx));
        span.textContent = charText;
        el.appendChild(span);
      }
    });
  }

  /**
   * One-shot IntersectionObserver scroll reveal matching source rootMargin ("0px -200px").
   * @param {string | NodeListOf<Element> | Element[]} [targets]
   * @param {{ rootMargin?: string, threshold?: number, visibleClass?: string }} [options]
   */
  function observeReveals(targets, options) {
    if (typeof document === "undefined") return function noop() {};

    const opts = options || {};
    const visibleClass = opts.visibleClass || "is-visible";
    const elements =
      typeof targets === "string"
        ? Array.from(document.querySelectorAll(targets))
        : targets
          ? Array.from(targets)
          : Array.from(document.querySelectorAll(".yui-reveal, [data-yui-reveal]"));

    if (!elements.length) return function noop() {};

    if (prefersReducedMotion() || typeof IntersectionObserver === "undefined") {
      elements.forEach(function (el) {
        el.classList.add(visibleClass);
      });
      return function noop() {};
    }

    // Source spec uses rootMargin: "0px -200px"; narrow mobile viewports (< 440px) fall back to 0px horizontal margin
    const narrowViewport = typeof window !== "undefined" && window.innerWidth <= 440;
    const rootMargin = opts.rootMargin || (narrowViewport ? "0px" : DEFAULT_REVEAL_ROOT_MARGIN);

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add(visibleClass);
          observer.unobserve(entry.target);
        });
      },
      {
        rootMargin: rootMargin,
        threshold: typeof opts.threshold === "number" ? opts.threshold : 0,
      }
    );

    elements.forEach(function (el) {
      observer.observe(el);
    });

    return function disconnect() {
      observer.disconnect();
    };
  }

  /**
   * Independent-clock CSS replay engine (vanilla JS equivalent of React useToggle key remount).
   * Restarts chained multi-phase animations cleanly every `periodMs` without synchronizing sibling cells.
   * @param {HTMLElement} el
   * @param {number} periodMs
   * @returns {() => void} stop function
   */
  function createToggleLoop(el, periodMs) {
    if (!el || typeof periodMs !== "number" || periodMs <= 0) {
      return function noop() {};
    }
    if (prefersReducedMotion()) {
      return function noop() {};
    }

    const template = el.innerHTML;
    const replay = function () {
      if (typeof document !== "undefined" && document.hidden) return;
      el.innerHTML = "";
      void el.offsetWidth;
      el.innerHTML = template;
    };

    const timerId = setInterval(replay, periodMs);
    return function stop() {
      clearInterval(timerId);
    };
  }

  /**
   * Stop click bubbling on nested card anchor links.
   * @param {ParentNode} [scope]
   */
  function bindCardLinkIsolation(scope) {
    const rootNode = scope || (typeof document !== "undefined" ? document : null);
    if (!rootNode) return;
    rootNode.querySelectorAll(".yui-card__dot, [data-yui-stop-propagation]").forEach(function (link) {
      link.addEventListener("click", function (e) {
        e.stopPropagation();
      });
    });
  }

  /**
   * Initialize Day/Night theme toggle (`[data-theme="dark"]`, stored under `storageKey`).
   * @param {HTMLElement | null} [buttonEl]
   * @param {{ storageKey?: string, onChange?: (theme: "light"|"dark") => void }} [options]
   */
  function initThemeToggle(buttonEl, options) {
    if (typeof document === "undefined") return function noop() {};
    const opts = options || {};
    const storageKey = opts.storageKey || "dv-theme";

    function resolveInitial() {
      try {
        const saved = localStorage.getItem(storageKey);
        if (saved === "dark" || saved === "light") return saved;
      } catch (_) {}
      if (typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
        return "dark";
      }
      return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    }

    function apply(theme) {
      const next = theme === "dark" ? "dark" : "light";
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem(storageKey, next); } catch (_) {}
      if (buttonEl) buttonEl.setAttribute("aria-checked", String(next === "dark"));
      if (typeof opts.onChange === "function") opts.onChange(next);
    }

    apply(resolveInitial());
    if (!buttonEl) return function noop() {};

    const onClick = function () {
      apply(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
    };
    buttonEl.addEventListener("click", onClick);
    return function destroy() {
      buttonEl.removeEventListener("click", onClick);
    };
  }

  /**
   * Initialize segmented ZH / JA / EN language switcher (`data-yui-i18n` nodes + `dict`).
   * @param {HTMLElement | null} containerEl
   * @param {Record<string, Record<string, string>>} dict
   * @param {{ storageKey?: string, defaultLang?: string, onChange?: (lang: string) => void }} [options]
   */
  function initLangSwitch(containerEl, dict, options) {
    if (typeof document === "undefined" || !dict) return function noop() {};
    const opts = options || {};
    const storageKey = opts.storageKey || "dv-lang";
    const def = opts.defaultLang || "zh";

    function resolveLang() {
      try {
        const q = new URLSearchParams(window.location.search).get("lang");
        if (q && dict[q]) return q;
        const saved = localStorage.getItem(storageKey);
        if (saved && dict[saved]) return saved;
      } catch (_) {}
      return dict[def] ? def : Object.keys(dict)[0];
    }

    if (containerEl && !containerEl.querySelector(".yui-lang-pill")) {
      const pill = document.createElement("span");
      pill.className = "yui-lang-pill";
      pill.setAttribute("aria-hidden", "true");
      containerEl.insertBefore(pill, containerEl.firstChild);
    }

    const order = Object.keys(dict);

    function apply(lang) {
      const table = dict[lang];
      if (!table) return;
      document.documentElement.lang = lang === "zh" ? "zh-CN" : lang;
      try { localStorage.setItem(storageKey, lang); } catch (_) {}
      if (containerEl) {
        const idx = order.indexOf(lang);
        if (idx >= 0) containerEl.style.setProperty("--lang-idx", String(idx));
        containerEl.querySelectorAll("[data-lang]").forEach(function (btn) {
          btn.setAttribute("aria-pressed", String(btn.getAttribute("data-lang") === lang));
        });
      }
      document.querySelectorAll("[data-yui-i18n]").forEach(function (node) {
        const key = node.getAttribute("data-yui-i18n");
        if (key && typeof table[key] === "string") node.textContent = table[key];
      });
      if (typeof opts.onChange === "function") opts.onChange(lang, table);
    }

    let current = resolveLang();
    apply(current);
    if (!containerEl) return function noop() {};

    const onClick = function (e) {
      const btn = e.target.closest && e.target.closest("[data-lang]");
      if (!btn) return;
      const compact = typeof window !== "undefined" && window.matchMedia && window.matchMedia("(max-width: 768px)").matches;
      const next = compact && order.length
        ? order[(order.indexOf(current) + 1) % order.length]
        : btn.getAttribute("data-lang");
      current = next;
      apply(next);
    };
    containerEl.addEventListener("click", onClick);
    return function destroy() {
      containerEl.removeEventListener("click", onClick);
    };
  }

  /**
   * Auto-initialize all declarative yui-blog-motion primitives inside `scope`.
   * @param {ParentNode} [scope]
   */
  function initYuiMotion(scope) {
    const rootNode = scope || (typeof document !== "undefined" ? document : null);
    if (!rootNode) return { destroy: function () {} };

    const cleanups = [];
    cleanups.push(mountVeil(rootNode.querySelector(".yui-veil")));
    const themeBtn = rootNode.querySelector(".yui-theme-toggle");
    if (themeBtn) cleanups.push(initThemeToggle(themeBtn));

    rootNode.querySelectorAll(".yui-title-roll, [data-yui-roll]").forEach(function (el) {
      splitMotionText(el, "roll");
    });

    rootNode.querySelectorAll(".yui-subtitle-bounce, [data-yui-bounce]").forEach(function (el) {
      splitMotionText(el, "bounce");
    });

    cleanups.push(observeReveals(rootNode.querySelectorAll(".yui-reveal, [data-yui-reveal]")));

    rootNode.querySelectorAll("[data-yui-loop]").forEach(function (el) {
      const period = Number(el.getAttribute("data-yui-loop"));
      if (Number.isFinite(period) && period > 0) {
        cleanups.push(createToggleLoop(el, period));
      }
    });

    bindCardLinkIsolation(rootNode);

    return {
      destroy: function () {
        cleanups.forEach(function (fn) {
          if (typeof fn === "function") fn();
        });
      },
    };
  }

  if (typeof document !== "undefined") {
    const isManual = document.currentScript && document.currentScript.hasAttribute("data-yui-manual");
    if (!isManual) {
      if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", function () {
          initYuiMotion(document);
        });
      } else {
        initYuiMotion(document);
      }
    }
  }

  return {
    DEFAULT_REVEAL_ROOT_MARGIN: DEFAULT_REVEAL_ROOT_MARGIN,
    mountVeil: mountVeil,
    replayVeil: replayVeil,
    splitMotionText: splitMotionText,
    observeReveals: observeReveals,
    createToggleLoop: createToggleLoop,
    bindCardLinkIsolation: bindCardLinkIsolation,
    initThemeToggle: initThemeToggle,
    initLangSwitch: initLangSwitch,
    initYuiMotion: initYuiMotion,
  };
});
