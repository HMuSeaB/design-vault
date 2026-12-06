/* ==========================================================================
   lab.js — 实验室页面（motions / buttons）共用的轻量脚本
   ========================================================================== */
(function () {
  "use strict";

  function initHeader() {
    const header = document.getElementById("siteHeader");
    if (!header) return;
    const onScroll = function () {
      header.classList.toggle("is-stuck", window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* 内容卡片依次浮现（实验室页面用） */
  function initReveal() {
    const items = document.querySelectorAll(".sheet, .lab-head, .lab-filters, .sheet-credit, .lab-switch, .lab-foot");
    if (!items.length) return;

    if (!("IntersectionObserver" in window)) return;

    items.forEach(function (el) {
      el.classList.add("reveal");
    });

    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add("is-in");
          io.unobserve(e.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    items.forEach(function (el) { io.observe(el); });
  }

  function boot() {
    initHeader();
    initReveal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
