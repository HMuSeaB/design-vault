/* ==========================================================================
   Design Vault — Shared Collapsible Blueprint Skin & Navigation Switcher
   Keeps blueprint headers uncluttered by tucking all 11 skins + feel + dark
   mode into one clean popover triggered from a compact topbar button.
   ========================================================================== */
(function (global) {
  "use strict";

  var SKINS = [
    { id: "gouache",  label: "Gouache 水粉", dot: "#FEA182", prefer: "light" },
    { id: "flexoki",  label: "Flexoki 暖纸", dot: "#24837B", prefer: "light" },
    { id: "ceramic",  label: "Ceramic 软陶", dot: "#E05D3E", prefer: "light" },
    { id: "glass",    label: "Spatial 透光", dot: "#60A5FA", prefer: "dark"  },
    { id: "mint",     label: "Mint 暗室",    dot: "#4CE09D", prefer: "dark"  },
    { id: "titanium", label: "Titanium 黑钛", dot: "#C4DB9D", prefer: "dark"  },
    { id: "stompbox", label: "Stompbox 海报", dot: "#FFD21F", prefer: "light" },
    { id: "swiss",    label: "Swiss 网格",   dot: "#E12D39", prefer: "light" },
    { id: "butter",   label: "Butter 手账",  dot: "#F8E098", prefer: "light" },
    { id: "iris",     label: "Panache 紫藤", dot: "#8B6DB5", prefer: "light" },
    { id: "coral",    label: "Panache 玫瑰", dot: "#924E56", prefer: "light" }
  ];

  var BLUEPRINTS = [
    { id: "ai",      label: "AI 对话工作流", href: "./ai-workspace.html" },
    { id: "saas",    label: "SaaS 运维台",   href: "./saas-console.html" },
    { id: "creator", label: "创作者写作间",  href: "./creator-studio.html" }
  ];

  function injectStyles() {
    if (document.getElementById("dv-bp-shell-css")) return;
    var style = document.createElement("style");
    style.id = "dv-bp-shell-css";
    style.textContent =
      ".dv-bp-switcher{position:relative;display:inline-flex;align-items:center;gap:8px;}" +
      ".dv-bp-popover{position:fixed;top:54px;right:18px;z-index:80;width:232px;padding:10px;border-radius:var(--dv-radius-card);background:var(--dv-surface);border:var(--dv-border-w) solid var(--dv-border);box-shadow:0 16px 38px rgba(0,0,0,0.16);backdrop-filter:var(--dv-backdrop);-webkit-backdrop-filter:var(--dv-backdrop);display:flex;flex-direction:column;gap:8px;transform-origin:top right;opacity:0;pointer-events:none;visibility:hidden;will-change:transform,opacity;}" +
      ".dv-bp-popover.is-open{pointer-events:auto;visibility:visible;}" +
      "[data-skin=\"gouache\"] .dv-bp-popover::before{content:\"\";position:absolute;top:-7px;right:24px;width:40px;height:12px;border-radius:3px;background:rgba(245,212,145,0.88);transform:rotate(-2.5deg);box-shadow:0 2px 5px rgba(45,45,43,0.12);pointer-events:none;}" +
      ".dv-bp-skin-grid{display:grid;grid-template-columns:1fr 1fr;gap:4px;}" +
      ".dv-bp-skin-btn{display:flex;align-items:center;gap:6px;padding:5px 7px;border-radius:var(--dv-radius-sm);border:1px solid transparent;background:transparent;color:var(--dv-fg);font-family:inherit;font-size:11.5px;cursor:pointer;text-align:left;transition:background-color 140ms ease,border-color 140ms ease;}" +
      ".dv-bp-skin-btn:hover{background:var(--dv-surface-hover);}" +
      ".dv-bp-skin-btn.is-active{background:var(--dv-accent-subtle);border-color:var(--dv-accent-border);color:var(--dv-accent-ink);font-weight:600;}" +
      ".dv-bp-dot{width:8px;height:8px;border-radius:50%;flex-shrink:0;}" +
      ".dv-bp-links{display:flex;align-items:center;gap:4px;padding-top:8px;border-top:1px solid var(--dv-border);flex-wrap:wrap;}" +
      ".dv-bp-link{padding:3px 7px;border-radius:var(--dv-radius-sm);color:var(--dv-fg-muted);font-size:11px;text-decoration:none;transition:color 140ms ease,background-color 140ms ease;}" +
      ".dv-bp-link:hover{color:var(--dv-fg);background:var(--dv-surface-hover);}" +
      ".dv-bp-link.is-current{color:var(--dv-accent-ink);background:var(--dv-accent-subtle);font-weight:600;}";
    document.head.appendChild(style);
  }

  function mountBlueprintSwitcher(opts) {
    injectStyles();
    var anchor = document.getElementById(opts.anchorId || "bpSwitcherMount");
    if (!anchor) return;

    var currentBp = opts.blueprint || "ai";
    var initSkin = document.documentElement.dataset.skin || "flexoki";
    var initDark = document.documentElement.dataset.theme === "dark";

    /* 1. Direct 1-click signature Sun / Moon Morph Toggle right on the topbar */
    var themeBtn = document.createElement("button");
    themeBtn.type = "button";
    themeBtn.className = "dv-theme-toggle";
    themeBtn.setAttribute("role", "switch");
    themeBtn.setAttribute("aria-checked", initDark ? "true" : "false");
    themeBtn.setAttribute("aria-label", "切换日夜模式");
    themeBtn.title = "切换日夜模式";
    themeBtn.innerHTML =
      '<span class="dv-theme-thumb"><span class="dv-theme-thumb-inner">' +
        '<svg class="dv-theme-svg" viewBox="0 0 16 16" fill="none" aria-hidden="true">' +
          '<g class="dv-sun-rays" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">' +
            '<line x1="8" y1="1.6" x2="8" y2="3.1"/><line x1="8" y1="12.9" x2="8" y2="14.4"/>' +
            '<line x1="1.6" y1="8" x2="3.1" y2="8"/><line x1="12.9" y1="8" x2="14.4" y2="8"/>' +
            '<line x1="3.47" y1="3.47" x2="4.53" y2="4.53"/><line x1="11.47" y1="11.47" x2="12.53" y2="12.53"/>' +
            '<line x1="12.53" y1="3.47" x2="11.47" y2="4.53"/><line x1="4.53" y1="11.47" x2="3.47" y2="12.53"/>' +
          '</g>' +
          '<circle class="dv-sun-core" cx="8" cy="8" r="3" fill="currentColor"/>' +
          '<path class="dv-moon-crescent" d="M10.8 10.6A4.4 4.4 0 0 1 5.4 5.2a4.6 4.6 0 1 0 5.4 5.4Z" fill="currentColor"/>' +
        '</svg>' +
      '</span></span>';
    anchor.appendChild(themeBtn);

    if (global.DVMicroControls && global.DVMicroControls.bindThemeToggle) {
      global.DVMicroControls.bindThemeToggle(themeBtn, function (isDark) {
        document.documentElement.dataset.theme = isDark ? "dark" : "light";
      });
      global.DVMicroControls.syncThemeToggle(themeBtn, initDark, false);
    }

    /* 2. Minimal Skin Picker Pill (only skins + compact blueprint jump strip) */
    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "dv-btn";
    trigger.setAttribute("aria-expanded", "false");
    trigger.innerHTML = '<span class="dv-bp-dot" id="bpActiveDot" style="background:var(--dv-accent)"></span><span id="bpActiveName">皮肤</span>';
    anchor.appendChild(trigger);

    var pop = document.createElement("div");
    pop.className = "dv-bp-popover";
    pop.innerHTML =
      '<div class="dv-bp-skin-grid" id="bpSkinGrid"></div>' +
      '<div class="dv-bp-links">' +
        BLUEPRINTS.map(function (b) {
          return '<a class="dv-bp-link' + (b.id === currentBp ? ' is-current' : '') + '" href="' + b.href + '">' + b.label + '</a>';
        }).join("") +
        '<a class="dv-bp-link" href="../controls.html">控件库 ↗</a>' +
      '</div>';
    document.body.appendChild(pop);

    var grid = pop.querySelector("#bpSkinGrid");
    var activeNameEl = trigger.querySelector("#bpActiveName");

    function renderSkins() {
      var active = document.documentElement.dataset.skin || initSkin;
      grid.innerHTML = "";
      SKINS.forEach(function (s) {
        if (s.id === active && activeNameEl) activeNameEl.textContent = s.label.split(" ")[0];
        var b = document.createElement("button");
        b.type = "button";
        b.className = "dv-bp-skin-btn" + (s.id === active ? " is-active" : "");
        b.innerHTML = '<span class="dv-bp-dot" style="background:' + s.dot + '"></span><span>' + s.label + '</span>';
        b.addEventListener("click", function () {
          document.documentElement.dataset.skin = s.id;
          document.documentElement.dataset.theme = s.prefer;
          if (global.DVMicroControls && global.DVMicroControls.syncThemeToggle) {
            global.DVMicroControls.syncThemeToggle(themeBtn, s.prefer === "dark", false);
          }
          renderSkins();
          popApi.setOpen(false);
        });
        grid.appendChild(b);
      });
    }

    /* Reusable interruptible spring-unfold popover anchored to trigger corner */
    var popApi = bindSpringPopover(trigger, pop, { origin: "top right", offsetY: -10 });

    renderSkins();
    return popApi;
  }

  function bindSpringPopover(trigger, pop, opts) {
    var createSpring = global.DVMicroControls && global.DVMicroControls.createSpring;
    var origin = (opts && opts.origin) || "top right";
    var offsetY = (opts && opts.offsetY !== undefined) ? opts.offsetY : -10;
    var onToggle = opts && opts.onToggle;
    var isOpen = false;

    pop.style.transformOrigin = origin;
    pop.style.visibility = "hidden";
    pop.style.pointerEvents = "none";
    pop.style.opacity = "0";

    var sp = createSpring ? createSpring([0], function (v, u) {
      var p = v[0];
      var clampedOp = Math.max(0, Math.min(1, p * 1.15));
      var sx = 0.84 + p * 0.16;
      var sy = 0.72 + p * 0.28 + Math.max(-0.04, Math.min(0.06, u[0] * 0.008));
      var ty = (1 - p) * offsetY;
      pop.style.opacity = clampedOp.toFixed(3);
      pop.style.transform = "translate3d(0," + ty.toFixed(2) + "px,0) scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
      if (!isOpen && p <= 0.02) {
        pop.style.visibility = "hidden";
      }
    }, { k: 340, c: 22 }) : null;

    function setOpen(next) {
      isOpen = !!next;
      pop.classList.toggle("is-open", isOpen);
      trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
      if (isOpen) {
        pop.style.visibility = "visible";
        pop.style.pointerEvents = "auto";
        if (sp) { sp.impulse([0.8]); sp.set([1]); }
        else { pop.style.opacity = "1"; pop.style.transform = "none"; }
      } else {
        pop.style.pointerEvents = "none";
        if (sp) { sp.set([0]); }
        else { pop.style.opacity = "0"; pop.style.visibility = "hidden"; }
      }
      if (onToggle) onToggle(isOpen);
    }

    trigger.addEventListener("click", function (e) {
      e.stopPropagation();
      setOpen(!isOpen);
    });
    document.addEventListener("click", function (e) {
      if (isOpen && !pop.contains(e.target) && e.target !== trigger) {
        setOpen(false);
      }
    });
    document.addEventListener("keydown", function (e) {
      if (isOpen && e.key === "Escape") setOpen(false);
    });

    return { setOpen: setOpen, isOpen: function () { return isOpen; } };
  }

  function bindSpringDrawer(drawer, backdrop) {
    var createSpring = global.DVMicroControls && global.DVMicroControls.createSpring;
    var isOpen = false;
    drawer.style.transition = "none";
    drawer.style.transform = "translate3d(104%,0,0)";

    var sp = createSpring ? createSpring([104], function (v, u) {
      var x = v[0];
      var lean = Math.max(-1.6, Math.min(1.6, u[0] * 0.0022));
      drawer.style.transform = "translate3d(" + x.toFixed(2) + "%,0,0) skewX(" + lean.toFixed(2) + "deg)";
    }, { k: 290, c: 24 }) : null;

    function setOpen(next) {
      isOpen = !!next;
      drawer.classList.toggle("is-open", isOpen);
      if (backdrop) backdrop.classList.toggle("is-open", isOpen);
      if (sp) sp.set([isOpen ? 0 : 104]);
      else drawer.style.transform = isOpen ? "translate3d(0,0,0)" : "translate3d(104%,0,0)";
    }

    return { setOpen: setOpen, isOpen: function () { return isOpen; } };
  }

  global.DVBlueprintShell = {
    mount: mountBlueprintSwitcher,
    bindSpringPopover: bindSpringPopover,
    bindSpringDrawer: bindSpringDrawer
  };
})(window);
