/**
 * veil.js — 開幕の幕（PageTransition）
 *
 * 原站の実装（解包: chunks/pages/index-*.js, module 4477）をそのまま持ってきている:
 *
 *   function D() {
 *     let [n, t] = useState(true);
 *     return n ? <Host onAnimationEnd={e => { e.animationName === rightSlide.name && t(false) }}>
 *                 <Box /> <Seam />
 *               </Host>
 *            : null;
 *   }
 *
 *   → 毎回のマウントで幕が走り、**右パネルの滑り出しが終わった瞬間に自分を DOM から外す**。
 *     こちらも同じ: animationend（右パネル = veilOutR）で #veil を remove する。
 *
 * 差分（意図的）:
 *   - 原站の host は pointer-events 指定なし＝開幕中はクリックが吸われる。
 *     こちらは pointer-events:none（見た目は同じ、押しても素通りするだけ）。
 *   - 静的な複数ページなので「閉じ」を足した: 内部リンクを踏んだら幕を閉じ、
 *     閉じ切ってから location.href で飛ぶ。飛んだ先で CSS が自動的に開く。
 *   - 首屏は --d:.5s（CSS の .veil--intro）で 0.5s 見せてから開く。総尺 2.1s。
 */
(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) return;

  const HTML =
    '<div class="veil-box"></div><span class="veil-seam"></span>';

  const veil = document.getElementById("veil");
  if (!veil) return;

  /* --- 原站と同じ: 右パネルの滑り出しが終わったら幕を外す --- */
  const selfRemove = (e) => {
    if (e.animationName !== "veilOutR") return;
    veil.removeEventListener("animationend", selfRemove);
    veil.remove();
  };
  veil.addEventListener("animationend", selfRemove);

  /* --- 内部リンク: 幕を閉じてから遷移 --- */
  const CLOSE_MS = 520; // 閉じ 0.5s + 余白

  const ensureVeil = () => {
    if (document.getElementById("veil")) return document.getElementById("veil");
    const el = document.createElement("div");
    el.className = "veil";
    el.id = "veil";
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = HTML;
    document.body.prepend(el);
    return el;
  };

  document.addEventListener(
    "click",
    (e) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const a = e.target.closest && e.target.closest("a[href]");
      if (!a) return;
      if (a.target && a.target !== "_self") return;
      if (a.hasAttribute("download")) return;

      let url;
      try {
        url = new URL(a.href, location.href);
      } catch {
        return;
      }
      if (url.origin !== location.origin) return;       // 外部リンクは素通り
      if (!/\.html?$/i.test(url.pathname)) return;      // mailto: / ページ内 # も素通り
      if (url.pathname === location.pathname) return;   // 同一ページ内は幕を挟まない

      const v = ensureVeil();
      if (v.classList.contains("is-closing")) return;   // 二度押し対策
      e.preventDefault();
      v.classList.add("is-closing");
      setTimeout(() => {
        location.href = a.href;
      }, CLOSE_MS);
    },
    true
  );
})();
