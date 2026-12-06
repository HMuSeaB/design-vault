/* ==========================================================================
   posters.js — 依需求程序化生成占位视觉素材（无外部图片）
   全部为 SVG data-URI，可离线运行。
   ========================================================================== */
(function (global) {
  "use strict";

  /* 固定种子伪随机，保证每次渲染一致 */
  function rng(seed) {
    let s = (seed * 2654435761) >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  const PALETTES = [
    ["#f6d7e4", "#e78ab5", "#5b3a4c", "#fff1f6"],
    ["#d9e7ff", "#7aa6f0", "#2f3c5c", "#eef4ff"],
    ["#ffe3c2", "#f4a259", "#5c3d2b", "#fff6ec"],
    ["#dcd7ff", "#9b8cf0", "#3b3266", "#f2f0ff"],
    ["#d3f0e6", "#58c2a3", "#28504a", "#eefbf6"],
    ["#ffd9d6", "#f0776f", "#5e3230", "#fff1f0"],
    ["#ece0d1", "#c8a679", "#4d3f31", "#fbf5ee"],
    ["#e6e6ee", "#8b8ba7", "#333340", "#f7f7fb"],
    ["#f9e7c4", "#e2b64f", "#4f3f28", "#fdf7e9"],
    ["#d8eef7", "#5fa8c4", "#294552", "#eefaff"]
  ];

  function pick(r, arr) {
    return arr[Math.floor(r() * arr.length)];
  }

  function svgWrap(inner, w, h) {
    return (
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '">' + inner + "</svg>"
      )
    );
  }

  /* ---------------------------------------------------------------- posters */
  function makePoster(seed) {
    const r = rng(seed + 7);
    const p = PALETTES[seed % PALETTES.length];
    const [c1, c2, ink, light] = p;
    const W = 1200, H = 630;
    const variant = seed % 4;

    let defs =
      '<defs>' +
      '<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + light + '"/>' +
      '<stop offset="1" stop-color="' + c1 + '"/>' +
      "</linearGradient>" +
      '<filter id="soft" x="-40%" y="-40%" width="180%" height="180%">' +
      '<feGaussianBlur stdDeviation="46"/></filter>' +
      "</defs>";

    let art = '<rect width="' + W + '" height="' + H + '" fill="url(#bg)"/>';

    /* 柔和色块 */
    art +=
      '<g filter="url(#soft)" opacity=".85">' +
      '<circle cx="' + (160 + r() * 200) + '" cy="' + (100 + r() * 120) + '" r="' + (170 + r() * 90) + '" fill="' + c2 + '"/>' +
      '<circle cx="' + (900 + r() * 220) + '" cy="' + (430 + r() * 150) + '" r="' + (200 + r() * 110) + '" fill="' + c2 + '" opacity=".7"/>' +
      "</g>";

    /* 装饰弧线 / 圆点 */
    art +=
      '<g fill="none" stroke="' + ink + '" stroke-opacity=".14" stroke-width="3">' +
      '<path d="M-30 ' + (200 + r() * 80) + ' C 220 ' + (60 + r() * 60) + ', 420 ' + (300 + r() * 100) + ', 700 ' + (200 + r() * 120) + '"/>' +
      '<path d="M520 ' + (560 + r() * 40) + ' C 760 ' + (470 + r() * 60) + ', 900 ' + (600 + r() * 20) + ', 1240 ' + (500 + r() * 90) + '"/>' +
      "</g>";

    art += '<g fill="' + ink + '" fill-opacity=".16">';
    for (let i = 0; i < 18; i++) {
      const cx = 40 + r() * 1120;
      const cy = 40 + r() * 550;
      art += '<circle cx="' + cx.toFixed(0) + '" cy="' + cy.toFixed(0) + '" r="2.6"/>';
    }
    art += "</g>";

    /* 模拟界面卡片 */
    const bw = 560 + r() * 120;
    const bh = 330 + r() * 60;
    const bx = variant === 0 ? 80 + r() * 40 : variant === 1 ? 560 + r() * 60 : variant === 2 ? 320 + r() * 60 : 120 + r() * 480;
    const by = variant === 3 ? 120 + r() * 40 : 150 + r() * 60;
    const sway = (r() * 8 - 4).toFixed(1);

    art +=
      '<g transform="translate(' + bx.toFixed(0) + " " + by.toFixed(0) + ") rotate(" + sway + ')">' +
      '<rect width="' + bw.toFixed(0) + '" height="' + bh.toFixed(0) + '" rx="26" fill="#fff" fill-opacity=".93"/>' +
      '<rect x="26" y="24" width="' + (bw * 0.42).toFixed(0) + '" height="18" rx="9" fill="' + ink + '" fill-opacity=".22"/>' +
      '<circle cx="' + (bw - 40).toFixed(0) + '" cy="33" r="9" fill="' + c2 + '"/>' +
      '<rect x="26" y="' + (bh * 0.26).toFixed(0) + '" width="' + (bw * 0.62).toFixed(0) + '" height="14" rx="7" fill="' + ink + '" fill-opacity=".14"/>' +
      '<rect x="26" y="' + (bh * 0.26 + 30).toFixed(0) + '" width="' + (bw * 0.44).toFixed(0) + '" height="14" rx="7" fill="' + ink + '" fill-opacity=".1"/>' +
      '<rect x="26" y="' + (bh * 0.62).toFixed(0) + '" width="' + (bw * 0.3).toFixed(0) + '" height="46" rx="23" fill="' + c2 + '"/>' +
      '<circle cx="' + (bw * 0.78).toFixed(0) + '" cy="' + (bh * 0.7).toFixed(0) + '" r="' + (bh * 0.2).toFixed(0) + '" fill="' + c2 + '" fill-opacity=".25"/>' +
      "</g>";

    return svgWrap(defs + art, W, H);
  }

  /* ------------------------------------------------------------- logo cards */
  function makeLogo(seed, label) {
    const r = rng(seed + 31);
    const p = PALETTES[(seed + 3) % PALETTES.length];
    const [c1, c2, ink, light] = p;
    const W = 520, H = 292;
    const shape = seed % 5;

    let defs =
      '<defs><linearGradient id="lb" x1="0" y1="1" x2="1" y2="0">' +
      '<stop offset="0" stop-color="' + light + '"/><stop offset="1" stop-color="' + c1 + '"/>' +
      "</linearGradient></defs>";

    let art = '<rect width="' + W + '" height="' + H + '" fill="url(#lb)"/>';

    const cx = 70 + r() * 30;
    const cy = H / 2;
    let mark = "";
    if (shape === 0) {
      mark =
        '<circle cx="' + cx + '" cy="' + cy + '" r="34" fill="' + c2 + '"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="13" fill="' + light + '"/>';
    } else if (shape === 1) {
      mark =
        '<rect x="' + (cx - 30) + '" y="' + (cy - 30) + '" width="60" height="60" rx="16" fill="' + c2 + '"/>' +
        '<rect x="' + (cx - 12) + '" y="' + (cy - 12) + '" width="24" height="24" rx="7" fill="' + light + '"/>';
    } else if (shape === 2) {
      mark =
        '<path d="M' + (cx - 34) + " " + (cy + 30) + " L" + cx + " " + (cy - 34) + " L" + (cx + 34) + " " + (cy + 30) + ' Z" fill="' + c2 + '"/>' +
        '<circle cx="' + cx + '" cy="' + (cy + 12) + '" r="10" fill="' + light + '"/>';
    } else if (shape === 3) {
      mark =
        '<path d="M' + cx + " " + (cy - 34) + " a34 34 0 1 1 0 68 a34 34 0 1 1 0 -68" + '" fill="' + c2 + '"/>' +
        '<path d="M' + cx + " " + (cy - 34) + " a34 34 0 0 0 0 68" + '" fill="' + ink + '" fill-opacity=".35"/>';
    } else {
      mark =
        '<path d="M' + (cx - 30) + " " + (cy - 26) +
        " q30 -18 60 0 v30 q0 34 -30 34 q-30 0 -30 -34 Z" +
        '" fill="' + c2 + '"/>' +
        '<circle cx="' + (cx - 10) + '" cy="' + (cy - 2) + '" r="4" fill="' + light + '"/>' +
        '<circle cx="' + (cx + 10) + '" cy="' + (cy - 2) + '" r="4" fill="' + light + '"/>';
    }

    art +=
      mark +
      '<text x="' + (cx + 62) + '" y="' + (cy + 12) + '" font-family="Noto Sans JP, sans-serif" ' +
      'font-size="30" font-weight="700" fill="' + ink + '" fill-opacity=".78">' + label + "</text>";

    return svgWrap(defs + art, W, H);
  }

  /* ------------------------------------------------------ motion card scenes */
  const CAT_BODY =
    '<path class="cat-body" d="M14 36c0-12 4-21 8-26 2-3 4-2 5 3l4 10h38l4-10c1-5 3-6 5-3 4 5 8 14 8 26v6c0 13-9 22-26 22H40C23 64 14 55 14 42v-6Z"/>';
  const CAT_FACE =
    '<circle class="cat-eye" cx="40" cy="40" r="4.6"/>' +
    '<circle class="cat-eye" cx="66" cy="40" r="4.6"/>' +
    '<path class="cat-mouth" d="M48 51c3.4 3.2 9.6 3.2 13 0"/>';
  const CAT_TAIL = '<path class="cat-tail" d="M84 56c6 0 10 4 9 9"/>';

  function cat(opts) {
    const o = opts || {};
    return (
      '<svg class="cat' + (o.cls ? " " + o.cls : "") + '" viewBox="0 4 110 72" aria-hidden="true">' +
      CAT_BODY +
      (o.tail === false ? "" : CAT_TAIL) +
      CAT_FACE +
      "</svg>"
    );
  }

  const SCENES = ["dance", "peek", "dot", "swing", "wag", "type", "sleep", "loading"];

  const SCENE_LABEL = {
    dance: "DANCE",
    peek: "PEEK",
    dot: "TWINKLE",
    swing: "SWING",
    wag: "TAIL WAG",
    type: "TYPING",
    sleep: "SLEEP",
    loading: "LOADING"
  };

  function scene(kind) {
    switch (kind) {
      case "dance":
        return '<div class="scene k-dance"><span class="cat-shadow"></span><div class="pair">' + cat() + cat() + "</div></div>";
      case "peek":
        return (
          '<div class="scene k-peek">' +
          cat({ cls: "peeker", tail: false }) +
          '<span class="dash"></span>' +
          '<svg class="curve" viewBox="0 0 40 24" aria-hidden="true">' +
          '<path d="M3 4c10 0 16 6 16 14" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>' +
          "</svg></div>"
        );
      case "dot":
        return '<div class="scene k-dot"><span class="cat-shadow"></span>' + cat() + '<span class="dot"></span></div>';
      case "swing":
        return (
          '<div class="scene k-swing">' +
          '<div class="swing">' +
          '<span class="rope rope--l"></span><span class="rope rope--r"></span>' +
          '<span class="seat"></span>' +
          cat({ tail: false }) +
          "</div>" +
          '<span class="note">♪</span><span class="note">♫</span><span class="note">♪</span>' +
          "</div>"
        );
      case "wag":
        return '<div class="scene k-wag"><span class="cat-shadow"></span>' + cat() + "</div>";
      case "type":
        return (
          '<div class="scene k-type">' +
          '<span class="row"><span class="line"></span><span class="caret"></span></span>' +
          cat({ tail: false }) +
          "</div>"
        );
      case "sleep":
        return (
          '<div class="scene k-sleep"><span class="cat-shadow"></span>' +
          cat({ tail: false }) +
          '<span class="zzz">z</span><span class="zzz">z</span><span class="zzz">Z</span>' +
          "</div>"
        );
      case "loading":
        return (
          '<div class="scene k-loading">' +
          cat({ cls: "cat--sm", tail: false }) +
          '<span class="ldots"><i></i><i></i><i></i></span>' +
          "</div>"
        );
      default:
        return '<div class="scene k-wag"><span class="cat-shadow"></span>' + cat() + "</div>";
    }
  }

  function makeStage(seed) {
    const kind = SCENES[seed % SCENES.length];
    return { kind: kind, label: SCENE_LABEL[kind], html: scene(kind) };
  }

  global.Posters = {
    PALETTES: PALETTES,
    makePoster: makePoster,
    makeLogo: makeLogo,
    makeStage: makeStage,
    SCENES: SCENES
  };
})(window);
