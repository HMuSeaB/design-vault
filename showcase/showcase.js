(() => {
  'use strict';

  /* ========================================================================
     1. Opening Split Horn Curtain: auto-unmount on animationend + replay
     ======================================================================== */
  function attachCurtainUnmount(veilEl) {
    if (!veilEl) return;
    let removed = false;
    let fallbackTimer = null;
    const cleanup = () => {
      if (removed) return;
      removed = true;
      if (fallbackTimer) window.clearTimeout(fallbackTimer);
      if (veilEl.parentNode) {
        veilEl.parentNode.removeChild(veilEl);
      }
    };

    veilEl.addEventListener('animationend', (e) => {
      if (veilEl.classList.contains('is-closing')) return;
      if (e.animationName === 'veil-slide-right' || e.animationName === 'veil-slide-left') {
        cleanup();
      }
    });

    fallbackTimer = window.setTimeout(cleanup, 2100);
  }

  let replayTimer = null;

  function replayFullCurtain() {
    if (replayTimer) {
      window.clearTimeout(replayTimer);
      replayTimer = null;
    }
    const existing = document.getElementById('opening-veil');
    if (existing && existing.parentNode) {
      existing.parentNode.removeChild(existing);
    }
    const veil = document.createElement('div');
    veil.className = 'veil is-closing veil--force';
    veil.id = 'opening-veil';
    veil.setAttribute('aria-hidden', 'true');
    veil.innerHTML = '<div class="veil-box"></div><span class="veil-seam"></span>';
    document.body.appendChild(veil);

    // Close smoothly over 520ms, pause 120ms, then unzip + horn-curl + split open
    replayTimer = window.setTimeout(() => {
      replayTimer = null;
      if (!veil.parentNode) return;
      veil.classList.remove('is-closing');
      void veil.offsetWidth;
      attachCurtainUnmount(veil);
    }, 640);
  }

  const initialVeil = document.getElementById('opening-veil');
  if (initialVeil) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      initialVeil.remove();
    } else {
      attachCurtainUnmount(initialVeil);
    }
  }

  ['header-curtain-btn', 'playground-curtain-btn', 'footer-curtain-btn'].forEach((id) => {
    const btn = document.getElementById(id);
    if (btn) btn.addEventListener('click', replayFullCurtain);
  });

  /* ========================================================================
     2. Per-Char Roll-Up & 5-Stop Squash-Bounce Split + Scroll Observer
     ======================================================================== */
  function splitTextForChars(el, wrapInCell) {
    if (!el) return;
    const raw = el.getAttribute('data-text') || el.textContent || '';
    const frag = document.createDocumentFragment();
    Array.from(raw).forEach((ch, idx) => {
      const displayCh = ch === ' ' ? '\u00A0' : ch;
      if (wrapInCell) {
        const cell = document.createElement('span');
        cell.className = 'char-cell';
        const glyph = document.createElement('span');
        glyph.className = 'char-glyph';
        glyph.style.setProperty('--i', String(idx));
        glyph.textContent = displayCh;
        cell.appendChild(glyph);
        frag.appendChild(cell);
      } else {
        const glyph = document.createElement('span');
        glyph.className = 'sub-glyph';
        glyph.style.setProperty('--i', String(idx));
        glyph.textContent = displayCh;
        frag.appendChild(glyph);
      }
    });
    el.textContent = '';
    el.appendChild(frag);
  }

  document.querySelectorAll('.title-rollup').forEach((el) => splitTextForChars(el, true));
  document.querySelectorAll('.subtitle-bounce').forEach((el) => splitTextForChars(el, false));

  const revealNodes = Array.from(document.querySelectorAll('.reveal-target, .reveal-card'));

  function revealIfInView() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    revealNodes.forEach((node) => {
      if (node.classList.contains('is-revealed')) return;
      const rect = node.getBoundingClientRect();
      if (rect.top < vh + 40 && rect.bottom > -40) {
        node.classList.add('is-revealed');
      }
    });
  }

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px 0px 80px 0px' }
    );
    revealNodes.forEach((node) => io.observe(node));
    let scrollTick = false;
    window.addEventListener(
      'scroll',
      () => {
        if (scrollTick) return;
        scrollTick = true;
        window.requestAnimationFrame(() => {
          revealIfInView();
          scrollTick = false;
        });
      },
      { passive: true }
    );
    revealIfInView();
  } else {
    revealNodes.forEach((node) => node.classList.add('is-revealed'));
  }

  /* ========================================================================
     3. Blog Posts Grid Category Filter Pills
     ======================================================================== */
  const filterPills = document.querySelectorAll('.filter-pill');
  const journalCards = document.querySelectorAll('.journal-card');

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      const cat = pill.getAttribute('data-filter') || 'all';
      filterPills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle('is-active', active);
        p.setAttribute('aria-pressed', active ? 'true' : 'false');
      });

      journalCards.forEach((card) => {
        const cardCat = card.getAttribute('data-category');
        const show = cat === 'all' || cardCat === cat;
        card.hidden = !show;
        if (show) {
          card.classList.add('is-revealed');
        }
      });
    });
  });

  /* ========================================================================
     4. Clipboard Helper (Sync Fallback + Clipboard API)
     ======================================================================== */
  function copyToClipboard(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    ta.remove();

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    return ok;
  }

  function showCopyFeedback(btn) {
    if (!btn) return;
    const prevLabel = btn.textContent.trim();
    const copiedLabel = (typeof I18N_SHOWCASE !== 'undefined' && I18N_SHOWCASE[currentLang])
      ? I18N_SHOWCASE[currentLang].copied
      : '已复制 ✓';
    btn.dataset.defaultLabel = prevLabel;
    btn.classList.add('is-copied');
    btn.textContent = copiedLabel;
    btn.setAttribute('data-copied', 'true');
    window.clearTimeout(Number(btn.dataset.timerId || 0));
    const tid = window.setTimeout(() => {
      btn.classList.remove('is-copied');
      const fallbackLabel = (typeof I18N_SHOWCASE !== 'undefined' && I18N_SHOWCASE[currentLang])
        ? (btn.id === 'modal-copy-btn' ? I18N_SHOWCASE[currentLang].modalCopy : I18N_SHOWCASE[currentLang].copyCode)
        : btn.dataset.defaultLabel;
      btn.textContent = fallbackLabel;
      btn.removeAttribute('data-copied');
    }, 1800);
    btn.dataset.timerId = String(tid);
  }

  /* ========================================================================
     5. Playground Primitives (DOM Templates, Independent Clocks, Snippets)
     ======================================================================== */
  const SPRING_101 = `linear(
  0, -0.0003, -0.0013, -0.0028, -0.0047, -0.0071, -0.0099, -0.013, -0.0162, -0.0197,
  -0.0232, -0.0268, -0.0303, -0.0337, -0.037, -0.04, -0.0428, -0.0452, -0.0472, -0.0487,
  -0.0496, -0.0499, -0.0496, -0.0485, -0.0465, -0.0437, -0.04, -0.0353, -0.0295, -0.0225,
  -0.0144, -0.005, 0.0057, 0.0179, 0.0314, 0.0465, 0.0632, 0.0816, 0.1017, 0.1235,
  0.1472, 0.1728, 0.2004, 0.23, 0.2617, 0.2957, 0.3318, 0.3702, 0.411, 0.4543,
  0.5, 0.5457, 0.589, 0.6298, 0.6682, 0.7044, 0.7383, 0.77, 0.7996, 0.8272,
  0.8528, 0.8765, 0.8983, 0.9184, 0.9368, 0.9535, 0.9686, 0.9821, 0.9943, 1.005,
  1.0144, 1.0225, 1.0295, 1.0353, 1.04, 1.0438, 1.0465, 1.0485, 1.0496, 1.0499,
  1.0496, 1.0487, 1.0472, 1.0452, 1.0428, 1.0401, 1.037, 1.0337, 1.0303, 1.0268,
  1.0232, 1.0197, 1.0162, 1.013, 1.0099, 1.0072, 1.0047, 1.0028, 1.0013, 1.0003, 1
)`;

  const PRIMITIVES = {
    seesaw: {
      period: 1400,
      mountId: 'mount-seesaw',
      html: `<div class="toy-seesaw">
  <div class="ss-board">
    <div class="ss-ball ss-ball--left"></div>
    <div class="ss-ball ss-ball--right"></div>
  </div>
  <div class="ss-fulcrum"></div>
</div>`,
      snippet: `<!-- #40 Seesaw (1400ms cycle) -->
<div class="toy-seesaw">
  <div class="ss-board">
    <div class="ss-ball ss-ball--left"></div>
    <div class="ss-ball ss-ball--right"></div>
  </div>
  <div class="ss-fulcrum"></div>
</div>
<style>
.toy-seesaw { position: relative; width: 200px; height: 110px; }
.ss-fulcrum { position: absolute; bottom: 10px; left: 50%; width: 35px; height: 26px; transform: translateX(-50%); background: #8AD6FF; clip-path: polygon(50% 0, 100% 100%, 0% 100%); }
.ss-board { position: absolute; bottom: 36px; left: 0; width: 200px; height: 16px; border-radius: 8px; background: #BEE4FF; transform-origin: bottom center; animation: ss-tilt-right 0.3s ease-out 0.25s both, ss-tilt-left 0.3s ease-out 1.05s forwards; }
.ss-ball { position: absolute; bottom: 100%; width: 30px; height: 28px; }
.ss-ball--left { left: 10px; } .ss-ball--right { right: 10px; }
.ss-ball::after { content: ""; position: absolute; top: 50%; left: 50%; width: 30px; height: 28px; border-radius: 12px; background: #A3E8FF; transform: translate(-50%, -50%); }
.ss-ball--left::after { animation: ss-up 0.3s ease-out 0.5s both, ss-down 0.3s ease-in 0.8s forwards; }
.ss-ball--right::after { animation: ss-up 0.3s ease-out 0s both, ss-down 0.3s ease-in 1.1s forwards; }
@keyframes ss-tilt-right { from { transform: rotate(-15deg); } to { transform: rotate(15deg); } }
@keyframes ss-tilt-left { from { transform: rotate(15deg); } to { transform: rotate(-15deg); } }
@keyframes ss-up { from { width: 33px; height: 28px; transform: translate(-50%,-50%); } to { width: 25px; height: 33px; transform: translate(-50%,-50%) translateY(-200%); } }
@keyframes ss-down { from { width: 25px; height: 33px; transform: translate(-50%,-50%) translateY(-200%); } to { width: 33px; height: 28px; transform: translate(-50%,-50%); } }
</style>`
    },

    knob: {
      period: 2500,
      mountId: 'mount-knob',
      html: `<div class="toy-knob">
  <div class="kn-halo"></div>
  <svg class="kn-arc" viewBox="0 0 112 112" aria-hidden="true">
    <circle cx="56" cy="56" r="51"></circle>
  </svg>
  <div class="kn-dial"><div class="kn-bar"></div></div>
</div>`,
      snippet: `<!-- #40 Knob (2500ms, 60% / 40% overshoot) -->
<div class="toy-knob">
  <div class="kn-halo"></div>
  <svg class="kn-arc" viewBox="0 0 112 112"><circle cx="56" cy="56" r="51"/></svg>
  <div class="kn-dial"><div class="kn-bar"></div></div>
</div>
<style>
.toy-knob { position: relative; width: 112px; height: 112px; display: grid; place-items: center; }
.kn-halo { position: absolute; width: 102px; height: 102px; border-radius: 999px; background: #CFEDFF; opacity: 0.5; animation: kn-halo-in 0.6s ease-in-out 0.4s both, kn-halo-out 0.6s ease-in-out 1.5s forwards; }
.kn-arc { position: absolute; width: 112px; height: 112px; transform: rotate(-145deg); }
.kn-arc circle { fill: none; stroke: #8AD6FF; stroke-width: 10px; stroke-linecap: round; animation: kn-arc-in 0.4s ease-in-out 0.2s both, kn-arc-out 0.4s ease-in-out 1.5s forwards; }
.kn-dial { position: relative; width: 80px; height: 80px; border-radius: 999px; background: #CFEDFF; display: grid; place-items: center; animation: kn-dial-in 0.7s ease-in-out 0.2s both, kn-dial-out 0.7s ease-in-out 1.5s forwards; }
.kn-bar { position: relative; width: 18px; height: 60px; border-radius: 999px; background: #8AD6FF; }
.kn-bar::after { content: ""; position: absolute; top: 6px; left: 50%; width: 8px; height: 8px; border-radius: 999px; background: #fff; transform: translateX(-50%); animation: kn-led-on 0.2s ease-out 0.4s both, kn-led-off 0.2s ease-out 1.6s forwards; }
@keyframes kn-dial-in { from { transform: rotate(-45deg); } 60% { transform: rotate(55deg); } to { transform: rotate(45deg); } }
@keyframes kn-dial-out { from { transform: rotate(45deg); } 60% { transform: rotate(-55deg); } to { transform: rotate(-45deg); } }
@keyframes kn-halo-in { from { transform: scale(0.78); } 60% { transform: scale(1.06); } to { transform: scale(1); } }
@keyframes kn-halo-out { from { transform: scale(1); } 40% { transform: scale(1.06); } to { transform: scale(0.78); } }
@keyframes kn-led-on { from { background: #fff; } to { background: #FFEF08; box-shadow: 0 0 8px 0 #FFEF08; } }
@keyframes kn-led-off { from { background: #FFEF08; box-shadow: 0 0 8px 0 #FFEF08; } to { background: #fff; } }
@keyframes kn-arc-in { from { stroke-dasharray: 0 9999px; } to { stroke-dasharray: 110px 9999px; } }
@keyframes kn-arc-out { from { stroke-dasharray: 110px 9999px; } to { stroke-dasharray: 0 9999px; } }
</style>`
    },

    pcphone: {
      period: 2400,
      mountId: 'mount-pcphone',
      html: `<div class="mono-tile">
  <div class="toy-pcphone">
    <div class="pp-screen"></div>
    <div class="pp-stand"></div>
  </div>
</div>`,
      snippet: `<!-- #82 PC <-> Phone (2400ms, 101-point linear() spring) -->
<div class="toy-pcphone">
  <div class="pp-screen"></div>
  <div class="pp-stand"></div>
</div>
<style>
:root { --spring-101: ${SPRING_101}; }
.toy-pcphone { position: relative; width: 54px; height: 42px; }
.pp-screen { position: absolute; top: 0; left: 0; width: 54px; height: 32px; border: 6px solid #333; border-radius: 10px; background: #fff; animation: pp-to-phone 0.75s var(--spring-101) 0s both, pp-to-pc 0.75s var(--spring-101) 1.2s forwards; }
.pp-stand { position: absolute; bottom: 0; left: 50%; width: 25px; height: 6px; border-radius: 18px; background: #333; transform: translate(-50%, 0); animation: pp-stand-phone 0.75s var(--spring-101) 0s both, pp-stand-pc 0.75s var(--spring-101) 1.2s forwards; }
@keyframes pp-to-phone { from { height: 32px; transform: translateY(0) rotate(0deg); } to { height: 37px; transform: translateY(3px) rotate(90deg); } }
@keyframes pp-to-pc { from { height: 37px; transform: translateY(3px) rotate(90deg); } to { height: 32px; transform: translateY(0) rotate(0deg); } }
@keyframes pp-stand-phone { from { width: 25px; transform: translate(-50%, 0); } to { width: 13px; transform: translate(-50%, -31px); } }
@keyframes pp-stand-pc { from { width: 13px; transform: translate(-50%, -31px); } to { width: 25px; transform: translate(-50%, 0); } }
</style>`
    },

    home: {
      period: 2200,
      mountId: 'mount-home',
      html: `<div class="mono-tile">
  <div class="toy-home">
    <div class="hm-base"></div>
    <div class="hm-rafter hm-rafter--left"></div>
    <div class="hm-rafter hm-rafter--right"></div>
    <div class="hm-door"></div>
  </div>
</div>`,
      snippet: `<!-- #82 Home (2200ms, endcap pivot calc(100% - 3px)) -->
<div class="toy-home">
  <div class="hm-base"></div>
  <div class="hm-rafter hm-rafter--left"></div>
  <div class="hm-rafter hm-rafter--right"></div>
  <div class="hm-door"></div>
</div>
<style>
.toy-home { position: relative; width: 45px; height: 45px; }
.hm-base { position: absolute; bottom: 0; left: 50%; width: 0; height: 6px; border: 6px solid #333; border-top: none; border-radius: 0 0 8px 8px; transform: translateX(-50%); animation: hm-widen 0.4s ease-in-out 0.1s both, hm-rise 0.4s ease-in-out 0.5s forwards; }
.hm-rafter { position: absolute; top: 0; left: calc(50% - 3px); width: 6px; height: 24px; border-radius: 18px; background: #333; transform-origin: center calc(100% - 3px); }
.hm-rafter--left { animation: hm-l 0.5s ease-in-out 0.7s both; }
.hm-rafter--right { animation: hm-r 0.5s ease-in-out 0.7s both; }
.hm-door { position: absolute; bottom: 0; left: 50%; width: 20px; height: 0; border: 6px solid #333; border-bottom: none; border-radius: 6px 6px 0 0; transform: translateX(-50%); animation: hm-door 0.7s ease-in-out 0.8s both; }
@keyframes hm-widen { from { width: 0; } 60% { width: 110%; } to { width: 100%; } }
@keyframes hm-rise { from { height: 6px; } 60% { height: 34px; } to { height: 30px; } }
@keyframes hm-l { from { height: 24px; transform: translateY(-2px) rotate(-90deg); opacity: 0; } 20% { opacity: 1; } 60% { height: 33px; transform: translateY(-13px) rotate(-44deg); } to { height: 30px; transform: translateY(-11px) rotate(-53deg); } }
@keyframes hm-r { from { height: 24px; transform: translateY(-2px) rotate(90deg); opacity: 0; } 20% { opacity: 1; } 60% { height: 33px; transform: translateY(-13px) rotate(44deg); } to { height: 30px; transform: translateY(-11px) rotate(53deg); } }
@keyframes hm-door { 0% { width: 20px; height: 0; opacity: 0; } 20% { opacity: 1; } 50% { width: 17px; height: 25px; } 75% { width: 22px; height: 18px; } 100% { width: 20px; height: 20px; } }
</style>`
    },

    window: {
      period: 3500,
      mountId: 'mount-window',
      html: `<div class="toy-window">
  <div class="win-shutter win-shutter--left"></div>
  <div class="win-shutter win-shutter--right"></div>
</div>`,
      snippet: `<!-- #41 3D Frosted Hinge Window (3500ms) -->
<div class="toy-window">
  <div class="win-shutter win-shutter--left"></div>
  <div class="win-shutter win-shutter--right"></div>
</div>
<style>
.toy-window { position: relative; width: 172px; height: 118px; border: 8px solid #C7CBFF; border-radius: 8px; display: flex; }
.win-shutter { width: 50%; height: 100%; border: 8px solid #A6ACFF; background: rgba(255,255,255,0.5); backdrop-filter: blur(8px); }
.win-shutter--left { transform-origin: left center; animation: win-ol 0.6s ease-in-out 0.3s both, win-cl 0.4s ease-in-out 2.5s forwards; }
.win-shutter--right { transform-origin: right center; animation: win-or 0.6s ease-in-out 0.3s both, win-cr 0.4s ease-in-out 2.5s forwards; }
@keyframes win-ol { from { transform: perspective(600px) rotateY(0deg); } 60% { transform: perspective(600px) rotateY(-140deg); } to { transform: perspective(600px) rotateY(-130deg); } }
@keyframes win-cl { from { transform: perspective(600px) rotateY(-130deg); } to { transform: perspective(600px) rotateY(0deg); } }
@keyframes win-or { from { transform: perspective(600px) rotateY(0deg); } 60% { transform: perspective(600px) rotateY(140deg); } to { transform: perspective(600px) rotateY(130deg); } }
@keyframes win-cr { from { transform: perspective(600px) rotateY(130deg); } to { transform: perspective(600px) rotateY(0deg); } }
</style>`
    },

    magnet: {
      period: 4500,
      mountId: 'mount-magnet',
      html: `<div class="mag-recoil-wrap">
  <div class="mag-slot mag-slot--left"><div class="mag-body"></div></div>
  <div class="mag-slot mag-slot--right"><div class="mag-body"></div></div>
  <div class="mag-sparks">
    <span class="mag-spark-bar mag-spark-bar--top"></span>
    <span class="mag-spark-bar mag-spark-bar--bot"></span>
  </div>
</div>`,
      snippet: `<!-- #41 Magnetic Snap + Parent Impact Recoil (4500ms) -->
<div class="mag-recoil-wrap">
  <div class="mag-slot mag-slot--left"><div class="mag-body"></div></div>
  <div class="mag-slot mag-slot--right"><div class="mag-body"></div></div>
  <div class="mag-sparks">
    <span class="mag-spark-bar mag-spark-bar--top"></span>
    <span class="mag-spark-bar mag-spark-bar--bot"></span>
  </div>
</div>
<style>
.mag-recoil-wrap { position: relative; width: 196px; height: 110px; display: flex; align-items: center; justify-content: center; transform-origin: bottom center; animation: mag-shake 0.5s ease-in-out 2.55s both; }
.mag-slot { width: 90px; height: 75px; display: flex; align-items: center; justify-content: flex-end; }
.mag-slot--right { transform: scaleX(-1); }
.mag-body { width: 58px; height: 50px; border: 14px solid #787CAC; border-right: none; border-radius: 25px 0 0 25px; position: relative; animation: mag-enter 0.6s ease-in-out 0.2s both, mag-creep 1.6s ease-in 1s forwards, mag-snap 0.1s ease-out 2.5s forwards, mag-apart 0.65s ease-in-out 3.7s forwards; }
@keyframes mag-enter { from { transform: translate(-60%, 20%) rotate(-15deg); } 60% { transform: translate(-40%, -5%) rotate(4deg); } to { transform: translate(-40%, 0%); } }
@keyframes mag-creep { from { transform: translate(-40%, 0%); } to { transform: translate(-15%, 0%); } }
@keyframes mag-snap { from { transform: translate(-15%, 0%); } to { transform: translate(0%, 0%); } }
@keyframes mag-apart { from { transform: translate(0%, 0%); } 60% { transform: translate(-46%, -4%) rotate(-6deg); } to { transform: translate(-40%, 0%); } }
@keyframes mag-shake { 0%,100% { transform: translateY(0) rotate(0deg); } 40% { transform: translateY(-6%) rotate(-4deg); } 60% { transform: translateY(0); } 80% { transform: translateY(-2.5%) rotate(2deg); } }
</style>`
    },

    curtain: {
      period: 2800,
      mountId: 'mount-curtain',
      html: `<div class="mini-curtain-frame">
  <span class="mini-curtain-label">HORN REVEAL</span>
  <div class="mini-veil-box"></div>
  <span class="mini-veil-seam"></span>
</div>`,
      snippet: `<!-- Split Horn Curtain (141% box, 3px seam, auto-unmount) -->
<div class="veil" id="opening-veil" aria-hidden="true">
  <div class="veil-box"></div>
  <span class="veil-seam"></span>
</div>
<style>
.veil { position: fixed; inset: 0; z-index: 2000; pointer-events: none; overflow: hidden; }
.veil-box { position: absolute; top: 50%; left: 50%; width: 141%; height: 141%; transform: translate(-50%, -50%); }
.veil-box::before, .veil-box::after { content: ""; display: block; position: absolute; top: 0; width: 50%; height: 100%; background: #333; }
.veil-box::before { left: -1px; animation: curl-l 0.45s ease-out 0.6s both, slide-l 0.9s ease-in-out 0.7s forwards; }
.veil-box::after { right: -1px; animation: curl-r 0.45s ease-out 0.6s both, slide-r 0.9s ease-in-out 0.7s forwards; }
.veil-seam { position: absolute; top: 0; left: 50%; width: 3px; height: 100%; background: #333; transform: translateX(-50%); animation: seam-rise 0.4s cubic-bezier(0.93, 0, 0.1, 1.01) 0.2s both; }
@keyframes seam-rise { from { transform: translateX(-50%) translateY(0); } to { transform: translateX(-50%) translateY(-101%); } }
@keyframes curl-l { from { border-bottom-right-radius: 0%; } to { border-bottom-right-radius: 100%; } }
@keyframes curl-r { from { border-bottom-left-radius: 0%; } to { border-bottom-left-radius: 100%; } }
@keyframes slide-l { from { transform: translateX(0); } to { transform: translateX(-101%); } }
@keyframes slide-r { from { transform: translateX(0); } to { transform: translateX(101%); } }
</style>`
    }
  };

  const intervals = {};

  function remountPrimitive(key) {
    const cfg = PRIMITIVES[key];
    if (!cfg) return;
    const mount = document.getElementById(cfg.mountId);
    if (!mount) return;
    mount.replaceChildren();
    void mount.offsetWidth;
    mount.innerHTML = cfg.html;
  }

  function startPrimitiveClock(key) {
    const cfg = PRIMITIVES[key];
    if (!cfg) return;
    if (intervals[key]) {
      window.clearInterval(intervals[key]);
    }
    remountPrimitive(key);
    intervals[key] = window.setInterval(() => remountPrimitive(key), cfg.period);
  }

  Object.keys(PRIMITIVES).forEach(startPrimitiveClock);

  document.querySelectorAll('[data-replay]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-replay');
      if (key) startPrimitiveClock(key);
    });
  });

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-copy');
      const cfg = PRIMITIVES[key];
      if (!cfg) return;
      copyToClipboard(cfg.snippet);
      showCopyFeedback(btn);
    });
  });

  /* ========================================================================
     6. Journal Article Modal Reader
     ======================================================================== */
  const ARTICLES = {
    'horn-curtain': {
      kicker: 'CURTAIN · PAGE TRANSITION',
      title: '141% 号角开幕幕帘：中心缝线与底角圆弧的力学',
      paragraphs: [
        '分裂号角幕帘（Split Horn Curtain）的关键不在于复杂 SVG 遮罩，而在于把容器扩大为 141% × 141% 并居中定位，使左右半幅各占 70.5% 视口宽度。',
        '在 0.2s 延迟后，3px 中缝先以 cubic-bezier(0.93, 0, 0.1, 1.01) 在 0.4s 内干脆抽离；随后 0.6s 处左右底角开始由 0% 圆化至 100%，并在 0.7s 同步向 ±101% 分裂展开，形成上窄下阔的号角开口。',
        '右侧滑出动画触发 animationend 后即从 DOM 卸载节点，确保底层页面（如 62px 固定顶栏与 Hero）在开幕过程中早已就绪透出。'
      ],
      code: PRIMITIVES.curtain.snippet
    },
    'overshoot-stops': {
      kicker: 'SPRING · #40 OVERSHOOT',
      title: '60% / 40% 关键帧过冲：比超高贝塞尔更可控的玩具弹性',
      paragraphs: [
        '在 yui540.com/motions #40 的旋钮（Knob）与伸缩机械臂中，缓动函数始终保持平稳的 ease-in-out，而把「到达过冲」显式写在 60% 关键帧，「退场蓄力」写在 40% 关键帧。',
        '这种写法避免了 cubic-bezier(x, >1.45, ...) 在多段串联动画中扭曲停留时间的问题，让 LED 点亮（0.4s）与 SVG 弧线描边可以精确卡点。'
      ],
      code: PRIMITIVES.knob.snippet
    },
    'linear-spring': {
      kicker: 'SPRING · #82 LINEAR()',
      title: '101 点 linear() 弹簧函数：纯 CSS 实现 PC 与手机原位变形',
      paragraphs: [
        'PC ↔ Phone 变形没有切换两张 SVG，而是让同一组 6px 实线矩形与底座栏在原位执行旋转与宽高重塑。',
        '101 点对称 linear() 曲线在 21% 处先向反方向回撤至 -0.0499（蓄力），于 50% 精准过半，在 79% 处冲过目标至 +1.0499 后收束为 1，赋予纯几何线框机械棘轮般的阻尼手感。'
      ],
      code: PRIMITIVES.pcphone.snippet
    },
    'frosted-hinge': {
      kicker: 'DEPTH · #41 HINGE',
      title: '3D 透视铰链与毛玻璃遮叶：perspective(600px) 空间分层',
      paragraphs: [
        '双开磨砂窗将外框锁定为 8px solid #C7CBFF，左右窗扇各自设置 transform-origin: left center 与 right center，并配以 rgba(255,255,255,0.5) 与 backdrop-filter: blur(8px)。',
        '开窗时在 perspective(600px) 下从 0deg 甩至 60% 处的 ±140deg 过冲，再回落稳定在 ±130deg，留出清晰的半透明层次。'
      ],
      code: PRIMITIVES.window.snippet
    },
    'magnetic-snap': {
      kicker: 'DEPTH · #41 CHOREOGRAPHY',
      title: '四段式磁吸编排：潜行加速、0.1s 急停撞击与父级后坐力',
      paragraphs: [
        '磁铁动画把单一移动拆解为四段：0.6s 倾斜入场 → 1.6s ease-in 加速潜行拉近 → 0.1s ease-out 瞬间吸附归零。',
        '撞击瞬间由外层 .mag-recoil-wrap 在 2.55s 触发 translateY(-6%) rotate(-4deg) 震荡，配合裁剪框内的 #DCDFFF 火花擦除条，形成极强的物理打击感。'
      ],
      code: PRIMITIVES.magnet.snippet
    },
    'usetoggle-perf': {
      kicker: 'PERF · USETOGGLE & FONTS',
      title: 'useToggle 独立时钟与非阻塞字体：零卡顿首屏实践',
      paragraphs: [
        '如果六个动效格子共用同一个 infinite 周期，整面网格会显得呆板同步。为每个原语分配交错周期（1400 / 2500 / 2400 / 2200 / 3500 / 4500 ms）并在回调中重挂载子节点，可以让多段串联动画每次都干净重置。',
        '外部 Google Fonts 使用 media="print" onload="this.media=\'all\'" 异步加载，配合圆角裁剪容器上的 transform: translateZ(0)，避免弱网下首屏动效冻结或圆角溢出。'
      ],
      code: `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;700;900&display=swap" media="print" onload="this.media='all'">`
    }
  };

  const modal = document.getElementById('article-modal');
  const modalKicker = document.getElementById('modal-kicker');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalCode = document.getElementById('modal-code');
  const modalClose = document.getElementById('modal-close');
  const modalBackdrop = document.getElementById('modal-backdrop');
  const modalCopyBtn = document.getElementById('modal-copy-btn');
  let activeModalSnippet = '';

  function openArticle(id) {
    const langDict = I18N_SHOWCASE[currentLang] || I18N_SHOWCASE.zh;
    const base = ARTICLES[id];
    const localized = langDict.articles && langDict.articles[id];
    if (!base || !modal) return;
    const data = localized ? { ...base, ...localized } : base;
    modalKicker.textContent = data.kicker;
    modalTitle.textContent = data.title;
    modalBody.innerHTML = data.paragraphs.map((p) => `<p>${p}</p>`).join('');
    activeModalSnippet = data.code;
    modalCode.textContent = data.code;
    modal.hidden = false;
  }

  function closeArticle() {
    if (modal) modal.hidden = true;
  }

  journalCards.forEach((card) => {
    const id = card.getAttribute('data-article-id');
    card.addEventListener('click', () => openArticle(id));
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openArticle(id);
      }
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeArticle);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeArticle);
  if (modalCopyBtn) {
    modalCopyBtn.addEventListener('click', () => {
      if (!activeModalSnippet) return;
      copyToClipboard(activeModalSnippet);
      showCopyFeedback(modalCopyBtn);
    });
  }
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.hidden) {
      closeArticle();
    }
  });

  /* ========================================================================
     7. Day / Night Dark Mode & ZH / JA / EN Switcher (shared dv-theme/dv-lang)
     ======================================================================== */
  const I18N_SHOWCASE = {
    zh: {
      htmlLang: 'zh-CN',
      pageTitle: 'yui-blog-motion · 静谧网格与机械动效展示站',
      nav: ['笔记', '实验室', '归档'],
      replayCurtainBtn: '重播幕帘',
      galleryPill: 'GALLERY',
      themeLabel: '切换昼夜模式',
      heroHeadline: '静谧骨架与机械玩具动效系统',
      heroLead: '<strong>一间白室，一件灰器，与七组精密机械动效。</strong>页面维持近黑文字与纯粹留白，以 100px 呼吸间距划分节奏；当视线穿过 62px 渐隐顶栏，由 60%/40% 过冲曲线与 101 点 <code>linear()</code> 弹簧驱动的交互原语逐一苏醒。',
      heroSub: 'Zero-build standalone showcase verifying the measured <code>yu1dot-page-shell</code>, <code>yu1dot-card-grid</code>, and <code>motions/{40,41,82}</code> primitives with clean-room geometric graphics.',
      journalSub: '动效原理解析与博客文章 · DESIGN NOTES',
      filters: ['全部 All (6)', '转场幕帘 Curtain', '弹簧过冲 Spring', '透视质感 Depth', '工程性能 Perf'],
      cards: [
        ['141% 号角开幕幕帘：中心缝线与底角圆弧的力学', '转场幕帘'],
        ['60% / 40% 关键帧过冲：比超高贝塞尔更可控的玩具弹性', '弹簧过冲'],
        ['101 点 linear() 弹簧函数：纯 CSS 实现 PC 与手机原位变形', '弹簧过冲'],
        ['3D 透视铰链与毛玻璃遮叶：perspective(600px) 空间分层', '透视质感'],
        ['四段式磁吸编排：潜行加速、0.1s 急停撞击与父级后坐力', '透视质感'],
        ['useToggle 独立时钟与非阻塞字体：零卡顿首屏实践', '工程性能']
      ],
      playgroundTitle: 'PRIMITIVES',
      playgroundSub: 'PLAYABLE·MOTION·LAB',
      playgroundHint: '每张组件卡片保持独立的 <code>setInterval</code> 重挂载时钟，点击「重播」立即触发单次周期，点击「复制代码」获取独立可用的 HTML + CSS 片段。',
      playCards: [
        ['Seesaw 跷跷板', '35×26px 三角支点搭配 200×16px 跷板倾斜 ±15deg，双球经 <code>::after</code> 垂直形变弹射。'],
        ['Knob 阻尼旋钮', '80px 旋钮盘由 -45deg 旋转至 60% 处 55deg 过冲再回落 45deg，同步点亮 #FFEF08 LED 与弧形轨道。'],
        ['PC ↔ Phone 原位变形', '6px 等宽圆角边框直接执行 101 点 <code>linear()</code> 机械弹簧曲线（-0.0499 回撤至 +1.0499 过冲）。'],
        ['Home 端盖支点筑家', '屋檐斜梁以半圆端盖圆心 <code>center calc(100% - 3px)</code> 为轴心从 ±90deg 扣合至 ±53deg。'],
        ['3D Frosted Hinge 磨砂窗', '双开毛玻璃窗扇沿左右边缘在 <code>perspective(600px)</code> 下甩开至 ±140deg 过冲后停稳 ±130deg。'],
        ['Magnetic Snap 磁吸震荡', '入场倾斜 → 1.6s 加速潜行 → 0.1s 猛烈吸附 → 父容器受冲击震荡与火花擦除。'],
        ['Split Horn Curtain 分裂号角开幕幕帘', '141% 居中画布先由 3px 中缝在 <code>0.4s cubic-bezier(0.93,0,0.1,1.01)</code> 上抽，左右半幅底角圆弧由 0% 卷至 100% 后向两侧 ±101% 分裂展开，并于 <code>animationend</code> 自动卸载。']
      ],
      replay: '重播',
      replayPreview: '重播预览',
      replayFull: '全屏重播幕帘',
      copyCode: '复制代码',
      copied: '已复制 ✓',
      modalCopy: '复制示例片段',
      vaultSub: '设计库原始演示与技能规范 · VAULT INDEX',
      vaultDescs: [
        '640×640 天蓝玩具六宫格 · Seesaw / Knob / Candy / Bottle / Gears / Stretch',
        '薰衣草紫悬吊与透视系列 · Spotlight / Ornaments / Tag / Magnets / Window / Swap',
        '8.8s 四幕加载叙事 · 4-Beat Loading Storyboard',
        '储物柜双面厚度翻门 · Locker 160deg → 150deg & Back-Face Swap',
        '6px 单色线性变形图标 · Home / Down-Up / PC-Phone / Battery',
        '可复用技能规范 · Blog Shell Tokens, Motion Recipes & Runtime Assets'
      ],
      footerCta: '重播开幕分裂幕帘 · REPLAY CURTAIN',
      footerNote: 'Clean-room geometric implementation of <code>yu1dot-page-shell</code>, <code>yu1dot-card-grid</code> &amp; <code>motions/{40,41,32,42,82}</code>.<br>Zero third-party build step · Original geometric SVG artwork only.',
      articles: {}
    },
    ja: {
      htmlLang: 'ja',
      pageTitle: 'yui-blog-motion · 静謐な骨格と機械玩具モーション',
      nav: ['ノート', '実験室', 'アーカイブ'],
      replayCurtainBtn: '幕を再再生',
      galleryPill: 'GALLERY',
      themeLabel: '昼夜モード切替',
      heroHeadline: '静謐な骨格と機械玩具モーションシステム',
      heroLead: '<strong>白い部屋、ひとつの器、そして七つの精密モーション。</strong>黒に近い文字と広い余白を 100px の呼吸で区切り、62px のマスク付きヘッダーをくぐるたびに 60%/40% オーバーシュートと 101 点 <code>linear()</code> バネが目覚めます。',
      heroSub: '計測済み <code>yu1dot-page-shell</code>、<code>yu1dot-card-grid</code>、<code>motions/{40,41,82}</code> プリミティブを幾何図形のみで新規再構成したビルド不要ショーケース。',
      journalSub: 'モーション原理ノート · DESIGN NOTES',
      filters: ['すべて All (6)', '開幕カーテン Curtain', 'バネ・過走 Spring', '立体・摩擦 Depth', '実装・性能 Perf'],
      cards: [
        ['141% ラッパ型開幕カーテン：3px 縫い目と底角アールの力学', '開幕カーテン'],
        ['60% / 40% オーバーシュート：イージング曲線に頼らない制御則', 'バネ・過走'],
        ['101 点 linear() スプリング：純 CSS による PC↔スマホ変形', 'バネ・過走'],
        ['3D すりガラス蝶番：perspective(600px) と両面パネル表現', '立体・摩擦'],
        ['4 段階マグネット吸着：加速接近・0.1s 衝突・親要素反動', '立体・摩擦'],
        ['useToggle 独立クロックと非ブロッキング Web フォント設計', '実装・性能']
      ],
      playgroundTitle: 'PRIMITIVES',
      playgroundSub: 'PLAYABLE·MOTION·LAB',
      playgroundHint: '各カードは独立した <code>setInterval</code> 再マウント時計で駆動します。「再再生」で単発リプレイ、「コピー」で独立 HTML+CSS スニペットを取得できます。',
      playCards: [
        ['Seesaw シーソー', '35×26px 三角支点と 200×16px ボードが ±15deg 傾き、両側の球が <code>::after</code> 伸縮とともに弾みます。'],
        ['Knob ノブつまみ', '80px ダイヤルが -45deg から 60% で 55deg へ過走し 45deg に着地。同時に #FFEF08 LED と弧が点灯。'],
        ['PC ↔ Phone モーフ', '6px 等幅ボーダーのまま 101 点 <code>linear()</code> バネ（-0.0499 反動 → +1.0499 過走）で変形します。'],
        ['Home 端キャップ支点', '屋根の垂木が半円端の中心 <code>center calc(100% - 3px)</code> を軸に ±90deg から ±53deg へ閉じます。'],
        ['3D 磨りガラス窓', '両開き窓が <code>perspective(600px)</code> 下で ±140deg まで勢いよく開き、±130deg で静止します。'],
        ['Magnet 吸着インパクト', '斜め入場 → 1.6s 加速接近 → 0.1s 急吸着 → 親コンテナの反動揺れと火花ワイプ。'],
        ['Split Horn Curtain ラッパ型開幕幕', '141% 中央ボックスの 3px 縫目が <code>0.4s cubic-bezier(0.93,0,0.1,1.01)</code> で上へ抜け、左右パネルが底角 100% へ丸まりながら ±101% へ割れます。']
      ],
      replay: '再再生',
      replayPreview: 'プレビュー',
      replayFull: '全画面で幕を再再生',
      copyCode: 'コードコピー',
      copied: 'コピー済 ✓',
      modalCopy: 'スニペットをコピー',
      vaultSub: '実測デモと再利用スキル仕様 · VAULT INDEX',
      vaultDescs: [
        '640×640 水色 6 セル玩具 · Seesaw / Knob / Candy / Bottle / Gears / Stretch',
        'ラベンダー吊り下げ＆すりガラス · Spotlight / Ornaments / Tag / Magnets / Window / Swap',
        '8.8 秒 4 幕ロード物語 · 4-Beat Loading Storyboard',
        'ロッカー両面扉トリック · Locker 160deg → 150deg & Back-Face Swap',
        '6px モノクロ線形アイコン変形 · Home / Down-Up / PC-Phone / Battery',
        'ブログ向け再利用スキル · Blog Shell Tokens, Motion Recipes & Runtime Assets'
      ],
      footerCta: '開幕カーテンを再再生 · REPLAY CURTAIN',
      footerNote: '<code>yu1dot-page-shell</code>・<code>yu1dot-card-grid</code>・<code>motions/{40,41,32,42,82}</code> の実測値に基づく新規幾何実装。<br>ビルド不要・完全オリジナル SVG 構成。',
      articles: {
        'horn-curtain': {
          title: '141% ラッパ型開幕カーテン：3px 縫い目と底角アールの力学',
          paragraphs: [
            '141% × 141% の中央ボックスにより左右パネルはビューポート幅の 70.5% を占めます。底角の border-radius が 0%→100% へ丸まることで、上は細く下へ行くほど大きく開くラッパ形状が生まれます。',
            '0.2s 後に 3px 中縫が 0.4s で上へ抜け、0.6s から底角が丸まり、0.7s から ±101% へ滑走して animationend で DOM から自動削除されます。'
          ]
        },
        'overshoot-stops': {
          title: '60% / 40% オーバーシュート：イージング曲線に頼らない制御則',
          paragraphs: [
            '#40 のつまみや伸縮バーでは ease-in-out のまま 60%（到着過走）と 40%（退場前の溜め）に明示値を置くことで、多段直列アニメーションのタイミングを破綻させずに弾性を出しています。'
          ]
        },
        'linear-spring': {
          title: '101 点 linear() スプリング：純 CSS による PC↔スマホ変形',
          paragraphs: [
            '2 枚の SVG を差し替えるのではなく、6px 線の枠と台座が 101 点対称 linear() カーブ（-0.0499 反動→+1.0499 過走）でその場で変形します。'
          ]
        },
        'frosted-hinge': {
          title: '3D すりガラス蝶番：perspective(600px) と両面パネル表現',
          paragraphs: [
            '8px solid #C7CBFF の外枠に左右の半透明扉（backdrop-filter: blur(8px)）を組み合わせ、±140deg 過走後に ±130deg へ落ち着かせます。'
          ]
        },
        'magnetic-snap': {
          title: '4 段階マグネット吸着：加速接近・0.1s 衝突・親要素反動',
          paragraphs: [
            '斜め入場 → 1.6s ease-in 接近 → 0.1s 急吸着の直後に親ラッパーが 2.55s で反動揺れを起こし、火花ラインが走ります。'
          ]
        },
        'usetoggle-perf': {
          title: 'useToggle 独立クロックと非ブロッキング Web フォント設計',
          paragraphs: [
            '1400/2500/2400/2200/3500/4500ms の非同期周期で再マウントし、Google Fonts は media="print" onload="this.media=\'all\'" で初フレーム停止を防ぎます。'
          ]
        }
      }
    },
    en: {
      htmlLang: 'en',
      pageTitle: 'yui-blog-motion · Quiet Shell & Mechanical Motion Showcase',
      nav: ['Journal', 'Playground', 'Vault'],
      replayCurtainBtn: 'Replay Curtain',
      galleryPill: 'GALLERY',
      themeLabel: 'Toggle day/night theme',
      heroHeadline: 'Quiet Portfolio Shell & Mechanical Toy Motion',
      heroLead: '<strong>A calm room, one grey object, and seven precision motion primitives.</strong> Near-black ink and 100px breathing rhythm cross a 62px masked bar while 60%/40% keyframe overshoots and a 101-point <code>linear()</code> spring wake on scroll.',
      heroSub: 'Zero-build standalone showcase verifying the measured <code>yu1dot-page-shell</code>, <code>yu1dot-card-grid</code>, and <code>motions/{40,41,82}</code> primitives with clean-room geometric graphics.',
      journalSub: 'MECHANICS & DESIGN NOTES',
      filters: ['All (6)', 'Curtain', 'Spring', 'Depth', 'Perf'],
      cards: [
        ['141% Split Horn Curtain: 3px Seam & Bottom-Radius Geometry', 'Curtain'],
        ['60% / 40% Keyframe Overshoot: Controlled Toy Elasticity', 'Spring'],
        ['101-Point linear() Spring: In-Place PC ↔ Phone Morph', 'Spring'],
        ['3D Frosted Hinge: perspective(600px) & Translucent Depth', 'Depth'],
        ['4-Stage Magnetic Snap: Creep, 0.1s Impact & Parent Recoil', 'Depth'],
        ['useToggle Independent Clocks & Non-Blocking Font Loading', 'Perf']
      ],
      playgroundTitle: 'PRIMITIVES',
      playgroundSub: 'PLAYABLE·MOTION·LAB',
      playgroundHint: 'Each card runs on an independent <code>setInterval</code> remount clock. Click Replay to trigger one cycle, or Copy Code for a standalone HTML + CSS snippet.',
      playCards: [
        ['Seesaw', '35×26px fulcrum with 200×16px board tilting ±15deg while both balls squash and launch via <code>::after</code>.'],
        ['Damped Knob', '80px dial sweeps -45deg to 55deg overshoot at 60%, settles at 45deg, and lights the #FFEF08 LED + arc.'],
        ['PC ↔ Phone Morph', '6px rounded outline morphs in-place via the 101-point <code>linear()</code> spring (-0.0499 recoil to +1.0499 overshoot).'],
        ['Home Endcap Pivot', 'Roof rafters pivot around semicircular endcap centers <code>center calc(100% - 3px)</code> from ±90deg to ±53deg.'],
        ['3D Frosted Hinge', 'Translucent shutters swing under <code>perspective(600px)</code> past ±140deg before settling at ±130deg.'],
        ['Magnetic Snap', 'Tilted entry → 1.6s ease-in creep → 0.1s violent snap → parent recoil shake and spark wipe.'],
        ['Split Horn Curtain', '141% centered box unzips its 3px center seam in <code>0.4s cubic-bezier(0.93,0,0.1,1.01)</code>, curls bottom corners 0%→100%, splits ±101%, and auto-unmounts.']
      ],
      replay: 'Replay',
      replayPreview: 'Replay',
      replayFull: 'Replay Full Curtain',
      copyCode: 'Copy Code',
      copied: 'Copied ✓',
      modalCopy: 'Copy Snippet',
      vaultSub: 'SOURCE-MEASURED DEMOS & SKILL SPEC · VAULT INDEX',
      vaultDescs: [
        '640×640 sky-blue 6-cell toy grid · Seesaw / Knob / Candy / Bottle / Gears / Stretch',
        'Lavender hanging & perspective set · Spotlight / Ornaments / Tag / Magnets / Window / Swap',
        '8.8s four-beat loading narrative · 4-Beat Loading Storyboard',
        'Double-sided locker door flip · Locker 160deg → 150deg & Back-Face Swap',
        '6px monochrome line morph icons · Home / Down-Up / PC-Phone / Battery',
        'Reusable blog UI & motion skill · Blog Shell Tokens, Motion Recipes & Runtime Assets'
      ],
      footerCta: 'REPLAY SPLIT HORN CURTAIN',
      footerNote: 'Clean-room geometric implementation of <code>yu1dot-page-shell</code>, <code>yu1dot-card-grid</code> &amp; <code>motions/{40,41,32,42,82}</code>.<br>Zero third-party build step · Original geometric SVG artwork only.',
      articles: {
        'horn-curtain': {
          title: '141% Split Horn Curtain: 3px Seam & Bottom-Radius Geometry',
          paragraphs: [
            'Centering a 141% × 141% box makes each 50% half span 70.5% of the viewport. Curling bottom corners from 0% to 100% while sliding ±101% opens a narrow top slit that flares wide at the bottom.',
            'At 0.2s the 3px seam shoots up in 0.4s (revealing the 2px center slit), corners curl at 0.6s, halves split at 0.7s, and animationend removes the curtain node.'
          ]
        },
        'overshoot-stops': {
          title: '60% / 40% Keyframe Overshoot: Controlled Toy Elasticity',
          paragraphs: [
            'Keeping the easing curve as ease-in-out while writing arrival overshoot at 60% and exit recoil at 40% prevents timing distortion in multi-phase chained animations.'
          ]
        },
        'linear-spring': {
          title: '101-Point linear() Spring: In-Place PC ↔ Phone Morph',
          paragraphs: [
            'Instead of swapping two SVGs, one 6px outline and stand morph in-place along a symmetric 101-point linear() curve (-0.0499 anticipation to +1.0499 overshoot).'
          ]
        },
        'frosted-hinge': {
          title: '3D Frosted Hinge: perspective(600px) & Translucent Depth',
          paragraphs: [
            'An 8px solid #C7CBFF frame pairs with rgba(255,255,255,0.5) + backdrop-filter: blur(8px) shutters swinging to ±140deg and settling at ±130deg.'
          ]
        },
        'magnetic-snap': {
          title: '4-Stage Magnetic Snap: Creep, 0.1s Impact & Parent Recoil',
          paragraphs: [
            'Tilted entry, 1.6s ease-in creep, and a 0.1s snap trigger a 0.5s parent wrapper shake at 2.55s paired with clipped spark bars.'
          ]
        },
        'usetoggle-perf': {
          title: 'useToggle Independent Clocks & Non-Blocking Font Loading',
          paragraphs: [
            'Staggered setInterval remount periods (1400–4500ms) keep cells unsynchronized, while media="print" onload="this.media=\'all\'" prevents web fonts from stalling intro CSS animations.'
          ]
        }
      }
    }
  };

  function getInitialShowcaseLang() {
    const q = new URLSearchParams(location.search).get('lang');
    if (q && I18N_SHOWCASE[q]) return q;
    try {
      const saved = localStorage.getItem('dv-lang');
      if (saved && I18N_SHOWCASE[saved]) return saved;
    } catch (_) {}
    return 'zh';
  }

  let currentLang = getInitialShowcaseLang();

  function applyShowcaseTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.dataset.theme = isDark ? 'dark' : 'light';
    try { localStorage.setItem('dv-theme', isDark ? 'dark' : 'light'); } catch (_) {}
    const btn = document.getElementById('theme-toggle');
    if (btn) btn.setAttribute('aria-checked', String(isDark));
  }

  function applyShowcaseLang(lang, isInteractive) {
    if (!I18N_SHOWCASE[lang]) return;
    currentLang = lang;
    const t = I18N_SHOWCASE[lang];
    document.documentElement.lang = t.htmlLang;
    document.title = t.pageTitle;
    try { localStorage.setItem('dv-lang', lang); } catch (_) {}

    const langBox = document.getElementById('lang-switch');
    const langIdx = ['zh', 'ja', 'en'].indexOf(lang);
    if (langBox && langIdx >= 0) langBox.style.setProperty('--lang-idx', String(langIdx));
    document.querySelectorAll('#lang-switch [data-lang]').forEach((b) => {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-lang') === lang));
    });

    document.querySelectorAll('.site-nav .nav-link').forEach((el, i) => {
      if (t.nav[i]) el.textContent = t.nav[i];
    });
    const replayHeader = document.querySelector('#header-curtain-btn .btn-text');
    if (replayHeader) replayHeader.textContent = t.replayCurtainBtn;
    const pillLabel = document.querySelector('.contact-pill .pill-label');
    if (pillLabel) pillLabel.textContent = t.galleryPill;
    const themeToggle = document.getElementById('theme-toggle');
    if (themeToggle) themeToggle.setAttribute('aria-label', t.themeLabel);

    const headline = document.querySelector('.hero-headline');
    if (headline) headline.textContent = t.heroHeadline;
    const lead = document.querySelector('.profile-lead');
    if (lead) lead.innerHTML = t.heroLead;
    const sub = document.querySelector('.profile-sub');
    if (sub) sub.innerHTML = t.heroSub;

    const jSub = document.querySelector('#journal .section-subtitle');
    if (jSub) jSub.textContent = t.journalSub;
    document.querySelectorAll('.filter-pill').forEach((el, i) => {
      if (t.filters[i]) el.textContent = t.filters[i];
    });
    document.querySelectorAll('.journal-card').forEach((card, i) => {
      if (!t.cards[i]) return;
      const titleEl = card.querySelector('.card-title');
      const tagEl = card.querySelector('.card-tags span:first-child');
      if (titleEl) titleEl.textContent = t.cards[i][0];
      if (tagEl) tagEl.textContent = t.cards[i][1];
    });

    const pTitle = document.querySelector('#playground .title-rollup');
    const pSub = document.querySelector('#playground .subtitle-bounce');
    if (pTitle) {
      pTitle.setAttribute('data-text', t.playgroundTitle);
      if (isInteractive) splitTextForChars(pTitle, true);
    }
    if (pSub) {
      pSub.setAttribute('data-text', t.playgroundSub);
      if (isInteractive) splitTextForChars(pSub, false);
    }
    const pHint = document.querySelector('.playground-hint');
    if (pHint) pHint.innerHTML = t.playgroundHint;

    document.querySelectorAll('.play-card').forEach((card, i) => {
      if (!t.playCards[i]) return;
      const h3 = card.querySelector('.play-head h3');
      const desc = card.querySelector('.play-desc');
      if (h3) h3.textContent = t.playCards[i][0];
      if (desc) desc.innerHTML = t.playCards[i][1];
    });
    document.querySelectorAll('[data-replay]').forEach((btn) => {
      const isCurtain = btn.getAttribute('data-replay') === 'curtain';
      btn.textContent = isCurtain ? t.replayPreview : t.replay;
    });
    const fullBtn = document.getElementById('playground-curtain-btn');
    if (fullBtn) fullBtn.textContent = t.replayFull;
    document.querySelectorAll('[data-copy]').forEach((btn) => {
      if (!btn.hasAttribute('data-copied')) btn.textContent = t.copyCode;
    });
    if (modalCopyBtn && !modalCopyBtn.hasAttribute('data-copied')) {
      modalCopyBtn.textContent = t.modalCopy;
    }

    const vSub = document.querySelector('#vault .section-subtitle');
    if (vSub) vSub.textContent = t.vaultSub;
    document.querySelectorAll('.vault-link-card .vault-info p').forEach((p, i) => {
      if (t.vaultDescs[i]) p.textContent = t.vaultDescs[i];
    });
    const fCta = document.getElementById('footer-curtain-btn');
    if (fCta) fCta.textContent = t.footerCta;
    const fNote = document.querySelector('.footer-note');
    if (fNote) fNote.innerHTML = t.footerNote;
  }

  const showcaseThemeBtn = document.getElementById('theme-toggle');
  if (showcaseThemeBtn) {
    applyShowcaseTheme(document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light');
    showcaseThemeBtn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      applyShowcaseTheme(next);
    });
  }
  document.querySelectorAll('#lang-switch [data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const order = ['zh', 'ja', 'en'];
      const compact = window.matchMedia && window.matchMedia('(max-width: 768px)').matches;
      const next = compact
        ? order[(order.indexOf(currentLang) + 1) % order.length]
        : btn.getAttribute('data-lang');
      applyShowcaseLang(next, true);
    });
  });
  applyShowcaseLang(currentLang, false);
})();
