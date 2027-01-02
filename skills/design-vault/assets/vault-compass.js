/* ==========================================================================
   Design Vault — Cross-Site Radial Compass / Sonar Portal + View Transitions
   Zero-dependency floating corner orb linking all top-level visual worlds.
   Adapts seamlessly: rotating cyan sonar radar under Abyssal/dark ocean pages,
   or warm brass vernier compass under Flexoki / Gouache / Paper skins.
   Shortcut: Alt+K (or Escape to close).
   ========================================================================== */
(function (global) {
  "use strict";

  if (global.__DV_COMPASS_MOUNTED__) return;
  global.__DV_COMPASS_MOUNTED__ = true;

  /* Resolve vault root from this script's own URL so it works at any depth */
  var currentScript = document.currentScript || (function () {
    var scripts = document.getElementsByTagName("script");
    for (var i = scripts.length - 1; i >= 0; i--) {
      if ((scripts[i].src || "").indexOf("vault-compass.js") !== -1) return scripts[i];
    }
    return null;
  })();

  var rootBase = "../";
  if (currentScript && currentScript.src) {
    try {
      var u = new URL(currentScript.src, location.href);
      rootBase = u.href.replace(/skills\/design-vault\/assets\/vault-compass\.js(?:\?.*)?$/, "");
    } catch (_) {}
  }

  var INNER_NODES = [
    { id: "gallery",  label: "GALLERY",  zh: "设计系统画廊", sub: "117 套规范 · 5 套蓝图", href: "gallery/index.html", angle: -135 },
    { id: "controls", label: "CONTROLS", zh: "微控件工作台", sub: "64 件连续弹簧控件",     href: "gallery/controls.html", angle: -45 },
    { id: "blog",     label: "BLOG",     zh: "深海博客皮肤", sub: "Abyssal 阅读蓝图",       href: "gallery/blueprints/blog-reader.html?skin=abyssal", angle: 45 },
    { id: "showcase", label: "SHOWCASE", zh: "动效博客展站", sub: "分裂幕帘 · 双态博客",    href: "showcase/index.html?skin=abyssal", angle: 135 }
  ];

  var OUTER_NODES = [
    { id: "window", label: "WINDOW", zh: "一扇窗",     sub: "三幕 Cinemagraph 实景",         href: "window/index.html",  angle: -154 },
    { id: "paper",  label: "PAPER",  zh: "一张纸",     sub: "水彩混色情绪画纸",               href: "paper/index.html",   angle: -103 },
    { id: "north",  label: "NORTH",  zh: "旧城以北",   sub: "三层 3D 文学天色空间",           href: "north/index.html",   angle: -51 },
    { id: "qishi",  label: "QISHI",  zh: "栖时 · 四季", sub: "四季晨昏手帐 · 拾字博客 · 动画图标", href: "qishi/index.html",   angle: 0 },
    { id: "eaves",  label: "EAVES",  zh: "一檐雨",     sub: "檐下光学雨水调律",               href: "eaves/index.html",   angle: 51 },
    { id: "box",    label: "BOX",    zh: "9格标本箱",  sub: "拖拽策展 · 拼图导出",            href: "gallery/box.html",   angle: 103 },
    { id: "tide",   label: "TIDE",   zh: "潮汐灯塔",   sub: "WebGL2 24h 海面潮汐",           href: "tide/index.html",    angle: 154 }
  ];

  function injectStyle() {
    if (document.getElementById("dvc-portal-css")) return;
    var style = document.createElement("style");
    style.id = "dvc-portal-css";
    style.textContent =
      "@view-transition{navigation:auto;}" +
      "::view-transition-old(root){animation:dvc-vt-out 260ms cubic-bezier(.4,0,.2,1) both;}" +
      "::view-transition-new(root){animation:dvc-vt-in 320ms cubic-bezier(.16,1,.3,1) both;}" +
      "@keyframes dvc-vt-out{from{opacity:1;transform:translateY(0);}to{opacity:0;transform:translateY(-8px);}}" +
      "@keyframes dvc-vt-in{from{opacity:0;transform:translateY(10px);}to{opacity:1;transform:translateY(0);}}" +
      "@keyframes dvc-sweep{from{transform:translate(-50%,-50%) rotate(0deg);}to{transform:translate(-50%,-50%) rotate(360deg);}}" +
      ".dvc-orb{position:fixed;left:20px;bottom:20px;z-index:2147483000;width:46px;height:46px;border-radius:999px;border:1px solid rgba(16,15,15,0.2);background:rgba(255,252,240,0.88);color:#100F0F;box-shadow:0 8px 24px rgba(16,15,15,0.16);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);display:grid;place-items:center;cursor:pointer;padding:0;transition:transform 220ms cubic-bezier(.16,1,.3,1),border-color 180ms ease,box-shadow 220ms ease;}" +
      ".dvc-orb:hover{transform:scale(1.07);border-color:#24837B;}" +
      ".dvc-orb:active{transform:scale(0.95);}" +
      "html[data-theme='dark'] .dvc-orb,html[data-skin='abyssal'] .dvc-orb,html[data-tone='night'] .dvc-orb{background:rgba(4,17,31,0.88);color:#8FC8CC;border-color:rgba(173,223,245,0.26);box-shadow:0 10px 28px rgba(1,5,11,0.52);}" +
      "html[data-skin='abyssal'] .dvc-orb:hover{border-color:#8FC8CC;box-shadow:0 0 18px rgba(143,200,204,0.34);}" +
      ".dvc-panel{position:fixed;inset:0;z-index:2147483001;display:grid;place-items:center;background:rgba(247,243,227,0.95);color:#100F0F;backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);opacity:0;pointer-events:none;transition:opacity 240ms ease;font-family:-apple-system,BlinkMacSystemFont,'PingFang SC','Noto Sans SC',sans-serif;}" +
      ".dvc-panel.is-open{opacity:1;pointer-events:auto;}" +
      "html[data-theme='dark'] .dvc-panel,html[data-skin='abyssal'] .dvc-panel,html[data-tone='night'] .dvc-panel{background:rgba(3,14,24,0.96);color:#E7F3F9;}" +
      ".dvc-stage{position:relative;width:min(82vmin,580px);height:min(82vmin,580px);}" +
      ".dvc-ring{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);border-radius:50%;border:1px solid rgba(16,15,15,0.12);pointer-events:none;}" +
      "html[data-theme='dark'] .dvc-ring,html[data-skin='abyssal'] .dvc-ring,html[data-tone='night'] .dvc-ring{border-color:rgba(173,223,245,0.14);}" +
      ".dvc-ring-1{width:38%;height:38%;}.dvc-ring-2{width:68%;height:68%;}.dvc-ring-3{width:96%;height:96%;}" +
      ".dvc-axis-h,.dvc-axis-v{position:absolute;background:rgba(16,15,15,0.08);pointer-events:none;}" +
      "html[data-theme='dark'] .dvc-axis-h,html[data-theme='dark'] .dvc-axis-v,html[data-skin='abyssal'] .dvc-axis-h,html[data-skin='abyssal'] .dvc-axis-v,html[data-tone='night'] .dvc-axis-h,html[data-tone='night'] .dvc-axis-v{background:rgba(173,223,245,0.10);}" +
      ".dvc-axis-h{left:2%;right:2%;top:50%;height:1px;}" +
      ".dvc-axis-v{top:2%;bottom:2%;left:50%;width:1px;}" +
      ".dvc-sweep{position:absolute;left:50%;top:50%;width:96%;height:96%;border-radius:50%;background:conic-gradient(from 290deg,transparent 0deg 290deg,rgba(36,131,123,0.14) 360deg);animation:dvc-sweep 8s linear infinite;pointer-events:none;}" +
      "html[data-theme='dark'] .dvc-sweep,html[data-skin='abyssal'] .dvc-sweep,html[data-tone='night'] .dvc-sweep{background:conic-gradient(from 290deg,transparent 0deg 290deg,rgba(143,200,204,0.18) 360deg);}" +
      "@media (prefers-reduced-motion:reduce){html:not([data-motion='full']) .dvc-sweep{animation:none;}}" +
      "html[data-motion='off'] .dvc-sweep{animation:none;}" +
      ".dvc-center{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:104px;height:104px;border-radius:50%;border:1px solid rgba(36,131,123,0.42);background:rgba(255,252,240,0.92);color:#100F0F;text-decoration:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-weight:700;font-size:12px;letter-spacing:0.1em;transition:transform 220ms cubic-bezier(.16,1,.3,1),box-shadow 220ms ease;}" +
      ".dvc-center:hover{transform:translate(-50%,-50%) scale(1.06);box-shadow:0 0 0 6px rgba(36,131,123,0.14);}" +
      "html[data-theme='dark'] .dvc-center,html[data-skin='abyssal'] .dvc-center,html[data-tone='night'] .dvc-center{background:rgba(7,29,48,0.92);color:#E7F3F9;border-color:rgba(143,200,204,0.48);}" +
      "html[data-skin='abyssal'] .dvc-center:hover{box-shadow:0 0 24px rgba(143,200,204,0.34);}" +
      ".dvc-center small{font-size:10px;font-weight:500;opacity:0.7;letter-spacing:0.04em;}" +
      ".dvc-blip{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);text-decoration:none;color:inherit;display:inline-flex;align-items:center;gap:7px;padding:6px 10px;border-radius:999px;transition:transform 200ms cubic-bezier(.16,1,.3,1),background-color 180ms ease;white-space:nowrap;}" +
      ".dvc-blip:hover{background:rgba(36,131,123,0.12);}" +
      "html[data-theme='dark'] .dvc-blip:hover,html[data-skin='abyssal'] .dvc-blip:hover,html[data-tone='night'] .dvc-blip:hover{background:rgba(143,200,204,0.14);}" +
      ".dvc-blip-dot{width:10px;height:10px;border-radius:50%;background:#24837B;box-shadow:0 0 0 3px rgba(36,131,123,0.2);flex-shrink:0;}" +
      "html[data-theme='dark'] .dvc-blip-dot,html[data-skin='abyssal'] .dvc-blip-dot,html[data-tone='night'] .dvc-blip-dot{background:#8FC8CC;box-shadow:0 0 10px rgba(143,200,204,0.55);}" +
      ".dvc-blip--outer .dvc-blip-dot{width:7px;height:7px;background:#C96842;box-shadow:0 0 0 3px rgba(201,104,66,0.2);}" +
      "html[data-theme='dark'] .dvc-blip--outer .dvc-blip-dot,html[data-skin='abyssal'] .dvc-blip--outer .dvc-blip-dot,html[data-tone='night'] .dvc-blip--outer .dvc-blip-dot{background:#FFB38A;box-shadow:0 0 8px rgba(255,179,138,0.55);}" +
      ".dvc-blip-label{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:13px;font-weight:700;letter-spacing:0.06em;}" +
      ".dvc-blip--outer .dvc-blip-label{font-size:11.5px;font-weight:600;opacity:0.88;}" +
      ".dvc-blip.is-current{outline:1px solid currentColor;}" +
      ".dvc-close{position:fixed;right:24px;top:24px;width:44px;height:44px;border-radius:50%;border:1px solid currentColor;background:transparent;color:inherit;font-size:22px;cursor:pointer;opacity:0.75;transition:opacity 160ms ease,transform 160ms ease;}" +
      ".dvc-close:hover{opacity:1;transform:rotate(90deg);}" +
      ".dvc-readout{position:fixed;bottom:28px;left:50%;transform:translateX(-50%);padding:8px 16px;border-radius:999px;border:1px solid rgba(16,15,15,0.16);background:rgba(255,252,240,0.88);font-size:12.5px;letter-spacing:0.03em;display:inline-flex;align-items:center;gap:10px;white-space:nowrap;}" +
      "html[data-theme='dark'] .dvc-readout,html[data-skin='abyssal'] .dvc-readout,html[data-tone='night'] .dvc-readout{background:rgba(7,29,48,0.92);border-color:rgba(173,223,245,0.22);}" +
      ".dvc-readout strong{font-weight:600;}.dvc-readout span{opacity:0.72;}";
    document.head.appendChild(style);
  }

  function makeBlip(node, radiusPct, isOuter) {
    var rad = (node.angle * Math.PI) / 180;
    var x = 50 + Math.cos(rad) * radiusPct;
    var y = 50 + Math.sin(rad) * radiusPct;
    var a = document.createElement("a");
    a.className = "dvc-blip" + (isOuter ? " dvc-blip--outer" : "");
    a.href = rootBase + node.href;
    a.style.left = x.toFixed(2) + "%";
    a.style.top = y.toFixed(2) + "%";
    if (location.href.indexOf(node.href.split("?")[0]) !== -1) {
      a.classList.add("is-current");
    }
    a.innerHTML = '<span class="dvc-blip-dot" aria-hidden="true"></span><span class="dvc-blip-label">' + node.label + "</span>";
    a.dataset.zh = node.zh;
    a.dataset.sub = node.sub;
    return a;
  }

  function mount() {
    /* Don't nest a floating compass inside an iframe preview */
    if (window.self !== window.top) return;
    injectStyle();

    var orb = document.createElement("button");
    orb.type = "button";
    orb.className = "dvc-orb";
    orb.setAttribute("aria-label", "打开 Design Vault 跨场景罗盘 (Alt+K)");
    orb.title = "Design Vault 跨场景罗盘 (Alt+K)";
    orb.innerHTML =
      '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
        '<circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.5"/>' +
        '<circle cx="12" cy="12" r="4.5" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2.5 2.5"/>' +
        '<path d="M12 3v3M12 18v3M3 12h3M18 12h3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>' +
        '<circle cx="12" cy="12" r="1.6" fill="currentColor"/>' +
      "</svg>";

    var panel = document.createElement("div");
    panel.className = "dvc-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-label", "Design Vault 跨场景传送罗盘");
    panel.innerHTML =
      '<button type="button" class="dvc-close" aria-label="关闭罗盘">×</button>' +
      '<div class="dvc-stage">' +
        '<div class="dvc-ring dvc-ring-1"></div>' +
        '<div class="dvc-ring dvc-ring-2"></div>' +
        '<div class="dvc-ring dvc-ring-3"></div>' +
        '<div class="dvc-axis-h"></div>' +
        '<div class="dvc-axis-v"></div>' +
        '<div class="dvc-sweep"></div>' +
      "</div>" +
      '<div class="dvc-readout"><strong>Design Vault</strong><span>Alt+K · 选择任意实景或博客皮肤直达</span></div>';

    var stage = panel.querySelector(".dvc-stage");
    var readout = panel.querySelector(".dvc-readout");
    var closeBtn = panel.querySelector(".dvc-close");

    var center = document.createElement("a");
    center.className = "dvc-center";
    center.href = rootBase + "portfolio/index.html";
    center.innerHTML = "<span>PORTFOLIO</span><small>作品总览</small>";
    center.dataset.zh = "2026 作品集总入口";
    center.dataset.sub = "实景画廊 · 7 件代表作 · Dialkit";
    stage.appendChild(center);

    var allLinks = [center];
    INNER_NODES.forEach(function (n) {
      var el = makeBlip(n, 33, false);
      stage.appendChild(el);
      allLinks.push(el);
    });
    OUTER_NODES.forEach(function (n) {
      var el = makeBlip(n, 48, true);
      stage.appendChild(el);
      allLinks.push(el);
    });

    allLinks.forEach(function (link) {
      link.addEventListener("mouseenter", function () {
        readout.innerHTML = "<strong>" + link.dataset.zh + "</strong><span>" + link.dataset.sub + "</span>";
      });
      link.addEventListener("focus", function () {
        readout.innerHTML = "<strong>" + link.dataset.zh + "</strong><span>" + link.dataset.sub + "</span>";
      });
    });

    function setOpen(open) {
      panel.classList.toggle("is-open", open);
      orb.setAttribute("aria-expanded", open ? "true" : "false");
    }

    orb.addEventListener("click", function () { setOpen(!panel.classList.contains("is-open")); });
    closeBtn.addEventListener("click", function () { setOpen(false); });
    panel.addEventListener("click", function (e) { if (e.target === panel) setOpen(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && panel.classList.contains("is-open")) setOpen(false);
      if (e.altKey && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        setOpen(!panel.classList.contains("is-open"));
      }
    });

    document.body.appendChild(orb);
    document.body.appendChild(panel);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", mount);
  } else {
    mount();
  }
})(window);
