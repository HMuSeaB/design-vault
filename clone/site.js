/* ===========================================================================
   Full clone of yui540.com — shared behaviour.

   Four things, all measured from the original before being rewritten:
   the opening curtain (0.4s line, 0.45s curl, 0.9s split), the reveal pass
   (IntersectionObserver, rootMargin 0 0 -200px, once), the click mark that
   cycles five shapes, and the to-top button that appears once the hero leaves.

   Own artwork only: the five marks below are this clone's shapes.
   =========================================================================== */

document.body.classList.add("js");

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- curtain ---------------------------------------------------- */
(function curtain() {
  const el = document.querySelector(".curtain");
  const ready = () => document.body.classList.add("is-ready");
  if (!el || reduce.matches) {
    ready();
    if (el) el.remove();
    return;
  }
  const line = el.firstElementChild;
  if (line) line.addEventListener("animationend", () => setTimeout(ready, 100), { once: true });
  setTimeout(ready, 700);                       // fallback if the event is missed
  setTimeout(() => { if (el.isConnected) el.remove(); }, 1500);
})();

/* ---------- reveals ---------------------------------------------------- */
(function reveals() {
  const targets = [...document.querySelectorAll("[data-reveal], .card")];
  if (!("IntersectionObserver" in window)) {
    targets.forEach(t => t.classList.add("in"));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in");
      io.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -200px", threshold: 0 });
  targets.forEach(t => io.observe(t));
})();

/* ---------- mascot: a short line on click ------------------------------ */
(function mascot() {
  const face = document.querySelector(".mascot");
  const bubble = document.querySelector(".bubble");
  if (!face || !bubble) return;
  const lines = [
    "这里所有东西都是自己画的。",
    "点开卡片能进对应的风格演示。",
    "幕布是先卷角、再往两边分开的。",
    "这套版面参考自 yui540.com。",
    "下面还有四个子页面。"
  ];
  let n = 0;
  face.addEventListener("click", (e) => {
    e.stopPropagation();
    bubble.textContent = lines[n++ % lines.length];
    bubble.classList.remove("on");
    void bubble.offsetWidth;                    // restart the pop
    bubble.classList.add("on");
  });
})();

/* ---------- click marks: five shapes, cycled --------------------------- */
(function stamps() {
  if (reduce.matches) return;
  const shapes = [
    '<svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18"/></svg>',
    '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="7"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M12 2l2.6 7.4H22l-6 4.6 2.3 7.4L12 16.8 5.7 21.4 8 14 2 9.4h7.4z"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M4 20C4 10 10 4 20 4"/></svg>',
    '<svg viewBox="0 0 24 24"><path d="M4 12h16M12 4v16"/><circle cx="12" cy="12" r="8" stroke-width="1.4"/></svg>'
  ];
  const host = document.createElement("div");
  host.className = "stamps";
  host.setAttribute("aria-hidden", "true");
  document.querySelector(".page").appendChild(host);
  let n = 0;
  document.addEventListener("click", (e) => {
    const el = document.createElement("div");
    el.className = "stamp s" + (n % shapes.length);
    el.innerHTML = shapes[n++ % shapes.length];
    el.style.left = e.clientX + "px";
    el.style.top = (window.scrollY + e.clientY) + "px";
    host.appendChild(el);
    setTimeout(() => el.remove(), 700);
  }, { passive: true });
})();

/* ---------- to top ------------------------------------------------------ */
(function toTop() {
  const btn = document.querySelector(".to-top");
  if (!btn) return;
  btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  const hero = document.getElementById("profile") || document.querySelector(".sub-head");
  if (!hero || !("IntersectionObserver" in window)) { btn.classList.add("on"); return; }
  new IntersectionObserver((entries) => {
    entries.forEach(e => btn.classList.toggle("on", !e.isIntersecting));
  }, { rootMargin: "0px" }).observe(hero);
})();

/* ---------- nav: mark the item whose section is on screen --------------- */
(function navState() {
  const links = [...document.querySelectorAll(".nav a[href^='#']")];
  if (!links.length || !("IntersectionObserver" in window)) return;
  const map = new Map();
  links.forEach(a => {
    const id = a.getAttribute("href").slice(1);
    const sec = document.getElementById(id);
    if (sec) map.set(sec, a);
  });
  const io = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const link = map.get(e.target);
      if (!link) return;
      links.forEach(a => a.removeAttribute("aria-current"));
      link.setAttribute("aria-current", "true");
    });
  }, { rootMargin: "-45% 0px -45% 0px", threshold: 0 });
  map.forEach((_, sec) => io.observe(sec));
})();

/* ---------- pager: one page of twelve, client side --------------------- */
(function pager() {
  const cells = [...document.querySelectorAll("[data-page]")];
  const buttons = [...document.querySelectorAll(".pager button")];
  if (!cells.length || !buttons.length) return;
  const show = (page) => {
    cells.forEach(c => {
      const on = c.getAttribute("data-page") === String(page);
      c.hidden = !on;
      if (on) c.style.removeProperty("display");
    });
    buttons.forEach(b => {
      const on = b.textContent.trim() === String(page);
      b.setAttribute("aria-current", on ? "page" : "false");
    });
  };
  buttons.forEach(b => b.addEventListener("click", () => show(b.textContent.trim())));
  show(1);
})();
