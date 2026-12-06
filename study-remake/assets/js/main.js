/* ==========================================================================
   main.js — 结构生成 + 滚动/交互逻辑
   ========================================================================== */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------ data */
  const WEBSITE = [
    { title: "だにまる", tags: ["Webデザイン", "アニメーション", "コーディング"] },
    { title: "佐倉おりこ", tags: ["Webデザイン", "アニメーション", "コーディング"] },
    { title: "KAROMIX", tags: ["Webデザイン", "アニメーション", "コーディング"] },
    { title: "ぱんのみみ", tags: ["Webデザイン", "アニメーション", "コーディング"] },
    { title: "陽向葵ゅか", tags: ["Webデザイン", "アニメーション", "コーディング"] },
    { title: "yudumoq.com", tags: ["Webデザイン", "アニメーション", "コーディング"] },
    { title: "伊ヶ崎綾香", tags: ["Webデザイン", "アニメーション", "コーディング"] },
    { title: "キラハピ2025 公式サイト", tags: ["アニメーション"] },
    { title: "karory & ぱん ふたり展 in 福岡", tags: ["Webデザイン", "アニメーション", "コーディング"] },
    { title: "ピノTV", tags: ["アニメーション", "コーディング"] },
    { title: "The CREATORS 2025 WINTER", tags: ["Webデザイン", "アニメーション", "コーディング"] },
    { title: "The CREATORS 2025 SPRING", tags: ["Webデザイン", "アニメーション", "コーディング"] },
    { title: "葬送のフリーレン × ZONe", tags: ["アニメーション", "コーディング"] },
    { title: "カップニャードル", tags: ["アニメーション", "コーディング"] },
    { title: "みんなでピノゲー", tags: ["アニメーション", "コーディング"] },
    { title: "カヤックアキバスタジオ", tags: ["アニメーション", "コーディング"] },
    { title: "SMARG", tags: ["アニメーション", "コーディング"] },
    { title: "PIXIV TECH FES.", tags: ["アニメーション", "コーディング"] },
    { title: "VRoid Studio 公式サイト", tags: ["アニメーション", "コーディング"] },
    { title: "iOSDC Japan 2023", tags: ["アニメーション", "コーディング"] },
    { title: "PHPerKaigi 2023", tags: ["Webデザイン", "アニメーション", "コーディング"] }
  ];

  const OSS = [
    { title: "comimi", tags: ["Web向け漫画ビューワーライブラリ"] },
    { title: "css-animations", tags: ["CSSアニメーションのコード置き場"] },
    { title: "reanimated-css-animations", tags: ["Reanimated版のコード置き場"] }
  ];

  const BLOG = [
    { title: "CSSアニメーションとの向き合い方", tags: ["note"] },
    { title: "「動き」のあるWebサイトを支える技術", tags: ["note"] },
    { title: "LPを支えるCSSアニメーションテクニック", tags: ["pixiv inside"] }
  ];

  const LOGOS = ["LUMI", "nino", "PACHI", "cotton", "moco", "yoru", "TAMO", "suzu", "haku", "popo", "iroha", "koma"];

  const MOTION_COUNT = 15;

  /* ---------------------------------------------------- 圖片接管（可替換） */
  /* 規則：assets/img/<section>/<nn>.webp 存在 → 用那張；不存在 → 用生成的海報。
     先只探測第一張，沒放圖就完全不會有多餘請求。 */
  function useLocalImages() {
    const probe = function (path) {
      return fetch(path, { method: "HEAD", cache: "no-store" })
        .then(function (r) { return r.ok; })
        .catch(function () { return false; });
    };

    probe("assets/img/website/01.webp").then(function (exists) {
      if (!exists) return;

      document.querySelectorAll("img[data-src]").forEach(function (img) {
        const path = img.dataset.src;
        img.removeAttribute("data-src");
        probe(path).then(function (ok) { if (ok) img.src = path; });
      });
    });
  }

  /* --------------------------------------------------------------- helpers */
  function el(tag, cls, html) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html != null) node.innerHTML = html;
    return node;
  }

  const ARROW_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 16L16 8M9.5 8H16v6.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ------------------------------------------------------- motion section */
  function buildMotion() {
    const grid = document.querySelector(".motion-grid");
    if (!grid) return;
    const frag = document.createDocumentFragment();

    const palettes = window.Posters.PALETTES;

    for (let i = 0; i < MOTION_COUNT; i++) {
      const stage = window.Posters.makeStage(i);
      const card = el("a", "motion-card");
      const pal = palettes[(i * 3) % palettes.length];
      card.href = "#";
      card.style.setProperty("--i", i % 6);
      card.style.background = pal[3];
      card.style.setProperty("--ink", pal[2]);
      card.style.setProperty("--accent", pal[1]);
      card.setAttribute("aria-label", "モーションサンプル " + (i + 1));
      card.innerHTML =
        '<span class="motion-stage">' + stage.html + "</span>" +
        '<span class="motion-label">' + String(i + 1).padStart(2, "0") + "</span>";
      frag.appendChild(card);
    }
    grid.appendChild(frag);
  }

  /* --------------------------------------------------------- works section */
  function buildWorks() {
    const map = { website: WEBSITE, oss: OSS, blog: BLOG };

    document.querySelectorAll("[data-works]").forEach(function (grid) {
      const key = grid.getAttribute("data-works");
      const list = map[key] || [];
      const frag = document.createDocumentFragment();

      list.forEach(function (item, i) {
        const card = el("a", "card");
        card.href = "#";
        card.style.setProperty("--i", i);

        const tags = item.tags
          .map(function (t) { return "<span>" + t + "</span>"; })
          .join("");
        const hasRole = key === "website";

        card.innerHTML =
          '<span class="card-media"><img alt="" width="1200" height="630" loading="lazy" ' +
          'data-src="assets/img/' + key + '/' + String(i + 1).padStart(2, "0") + '.webp" ' +
          'src="' + window.Posters.makePoster(i + key.length * 3) + '"></span>' +
          '<span class="card-body">' +
          '<span class="card-title">' + item.title + "</span>" +
          '<span class="card-meta">' +
          (hasRole ? "<span>担当：</span>" : "") +
          '<span class="card-tags">' + tags + "</span></span>" +
          "</span>" +
          '<span class="card-link">' + ARROW_SVG + "</span>";

        frag.appendChild(card);
      });
      grid.appendChild(frag);
    });
  }

  /* ----------------------------------------------------------- logo strip */
  function buildLogos() {
    const row = document.querySelector("[data-marquee]");
    if (!row) return;

    const make = function () {
      const frag = document.createDocumentFragment();
      LOGOS.forEach(function (name, i) {
        const card = el("span", "logo-card");
        card.innerHTML = '<img alt="' + name + '" src="' + window.Posters.makeLogo(i, name) + '">';
        frag.appendChild(card);
      });
      return frag;
    };

    row.appendChild(make());
    row.appendChild(make()); // 双份内容 → 无缝循环
  }

  /* ----------------------------------------------------- split headings */
  function splitHeading(node) {
    const text = node.getAttribute("data-split") || node.textContent.trim();
    node.textContent = "";
    const chars = Array.from(text);
    chars.forEach(function (ch, i) {
      const outer = el("span", "ch");
      const inner = el("span");
      inner.style.setProperty("--i", i);
      inner.textContent = ch === " " ? "\u00A0" : ch;
      if (ch === " ") outer.style.width = ".34em";
      outer.appendChild(inner);
      node.appendChild(outer);
    });
  }

  /* ------------------------------------------------------------ observers */
  function initReveal() {
    const targets = document.querySelectorAll(".reveal, .card, .motion-card");
    if (reduceMotion || !("IntersectionObserver" in window)) {
      targets.forEach(function (t) { t.classList.add("is-in"); });
      document.querySelectorAll(".sec-head").forEach(function (h) { h.classList.add("is-in"); });
      return;
    }

    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          const head = entry.target.closest(".sec-head") || entry.target.querySelector?.(".sec-head");
          if (entry.target.classList.contains("sec-head")) entry.target.classList.add("is-in");
          if (head) head.classList.add("is-in");
          io.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 }
    );

    targets.forEach(function (t) { io.observe(t); });
  }

  function initSectionSpy() {
    const links = Array.from(document.querySelectorAll(".site-nav a"));
    const sections = links
      .map(function (a) { return document.getElementById(a.getAttribute("data-nav")); })
      .filter(Boolean);

    if (!sections.length || !("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          const id = entry.target.id;
          links.forEach(function (a) {
            a.classList.toggle("is-active", a.getAttribute("data-nav") === id);
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );

    sections.forEach(function (s) { io.observe(s); });
  }

  /* --------------------------------------------------------------- header */
  function initHeader() {
    const header = document.getElementById("siteHeader");
    const onScroll = function () {
      header.classList.toggle("is-stuck", window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    /* smooth anchor scroll with fixed-header offset */
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener("click", function (e) {
        const id = link.getAttribute("href");
        if (!id || id === "#") return;
        const target = document.querySelector(id);
        if (!target) return;
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 72;
        window.scrollTo({ top: top, behavior: reduceMotion ? "auto" : "smooth" });
      });
    });
  }

  /* -------------------------------------------------------------- to top */
  function initToTop() {
    const btn = document.getElementById("toTop");
    if (!btn) return;

    const onScroll = function () {
      btn.classList.toggle("is-on", window.scrollY > 640);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    btn.addEventListener("click", function () {
      const top = document.getElementById("profile");
      if (top) top.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      else window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  function initToTopSpin() {
    const btn = document.getElementById("toTop");
    if (!btn) return;
    btn.addEventListener("click", function () {
      btn.classList.add("is-spin");
      setTimeout(function () { btn.classList.remove("is-spin"); }, 520);
    });
  }

  /* -------------------------------------------------------------- mascot */
  /* 原站逻辑：数组 + setInterval 2000ms 自增，点击时 busy 锁 600ms 后推进一位 */
  const FACES = [
    { face: "Smile", message: "あそびに来てくれて\nありがとう！" },
    { face: "Happy", message: "なでてくれて\nうれしい〜" },
    { face: "Sleep", message: "ゆっくりしていってね" },
    { face: "Happy", message: "また来てね！" }
  ];

  function initMascot() {
    const btn = document.querySelector(".mascot-btn");
    const speech = document.getElementById("speech");
    if (!btn || !speech) return;

    let index = 0;
    let busy = false;

    const render = function () {
      const item = FACES[index];
      btn.dataset.face = item.face;
      speech.innerHTML = item.message.replace("\n", "<br>");
    };

    render();
    setTimeout(function () { speech.classList.add("is-on"); }, reduceMotion ? 0 : 3000);

    /* 每 2 秒自己换一次表情/台词 */
    setInterval(function () {
      index = (index + 1) % FACES.length;
      render();
    }, 2000);

    btn.addEventListener("click", function () {
      if (busy) return;
      busy = true;
      index = (index + 1) % FACES.length;
      render();

      if (!reduceMotion) {
        btn.classList.remove("is-hop");
        void btn.offsetWidth;
        btn.classList.add("is-hop");
      }
      setTimeout(function () { busy = false; }, 600);
    });

    btn.addEventListener("animationend", function () {
      btn.classList.remove("is-hop");
    });
  }

  /* -------------------------------------------------------- 簽名重播 */
  /* 佔位連結：原站卡片是真外鏈，這裡只攔掉 # 的跳轉 */
  function initPlaceholderLinks() {
    document.querySelectorAll(".card, .socials a").forEach(function (a) {
      a.addEventListener("click", function (e) {
        if ((a.getAttribute("href") || "#") === "#") e.preventDefault();
      });
    });
  }

  function initSignatureReplay() {
    const sig = document.querySelector(".signature");
    if (!sig) return;
    sig.style.cursor = "pointer";
    sig.setAttribute("role", "button");
    sig.setAttribute("tabindex", "0");
    sig.setAttribute("aria-label", "サインをもう一度書く");

    const replay = function () {
      sig.classList.add("is-paused");
      void sig.offsetWidth;
      sig.classList.remove("is-paused");
    };
    sig.addEventListener("click", replay);
    sig.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); replay(); }
    });
  }

  /* ----------------------------------------------------------------- boot */
  function boot() {
    buildMotion();
    buildWorks();
    buildLogos();
    useLocalImages();

    document.querySelectorAll("[data-split]").forEach(splitHeading);

    initReveal();
    initSectionSpy();
    initHeader();
    initToTop();
    initToTopSpin();
    initMascot();
    initPlaceholderLinks();
    initSignatureReplay();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
