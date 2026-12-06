/* ==========================================================================
   deco.js — hero 兩側塗鴉牆：生成 + 點擊反應
   ========================================================================== */
(function () {
  "use strict";

  const chars = function (text, varName) {
    return Array.from(text)
      .map(function (c, i) {
        return '<i style="--' + varName + ":" + i + '">' + c + "</i>";
      })
      .join("");
  };

  /* 每種小方塊的內容 ------------------------------------------------ */
  const KINDS = {
    loading: function () {
      return '<span class="dc-loading">' + chars("LOADING", "i") + "</span>";
    },
    stack: function () {
      return '<span class="dc-stack"><b>LOADING</b><b>LOADING</b><b>LOADING</b></span>';
    },
    thanks: function () {
      return '<span class="dc-thanks">' + chars("ありがとう", "i") + "</span>";
    },
    dots: function () {
      return '<span class="dc-ellipsis"><i></i><i></i><i></i></span>';
    },
    grid: function () {
      let cells = "";
      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 3; x++) {
          cells += '<i style="--x:' + x + ";--y:" + y + '"></i>';
        }
      }
      return '<span class="dc-grid">' + cells + "</span>";
    },
    spinner: function () {
      let spokes = "";
      for (let i = 0; i < 12; i++) spokes += '<i style="--i:' + i + '"></i>';
      return '<span class="dc-spinner">' + spokes + "</span>";
    },
    arc: function () {
      return '<span class="dc-arc"></span>';
    },
    ring: function () {
      return '<span class="dc-ring"></span>';
    },
    plus: function () {
      return '<span class="dc-plus"></span>';
    },
    cross: function () {
      return '<span class="dc-cross"></span>';
    },
    half: function () {
      return '<span class="dc-half"></span>';
    },
    spark: function () {
      return '<span class="dc-spark">✦</span>';
    },
    bars: function () {
      let bars = "";
      for (let i = 0; i < 5; i++) bars += '<i style="--i:' + i + '"></i>';
      return '<span class="dc-bars">' + bars + "</span>";
    },
    wave: function () {
      return (
        '<span class="dc-wave"><svg viewBox="0 0 60 26">' +
        '<path d="M3 18 C 13 2, 22 2, 30 13 S 47 24, 57 8"/></svg></span>'
      );
    },
    slide: function () {
      return (
        '<span class="dc-slide"><span class="track">' +
        "<b>NOW</b><b>LOADING</b><b>NOW</b><b>LOADING</b>" +
        "</span></span>"
      );
    },
    pill: function () {
      return '<span class="dc-pill"><i class="bar"></i><b>LOADAD</b></span>';
    },
    discs: function () {
      return (
        '<span class="dc-discs">' +
        '<i style="--i:0"></i><i style="--i:1"></i><i style="--i:2"></i>' +
        "</span>"
      );
    },
    chat: function () {
      return '<span class="dc-chat"><i></i><i></i><i></i></span>';
    },
    note: function (letter) {
      return '<span class="dc-note">' + (letter || "A") + "</span>";
    },
    pencil: function () {
      return (
        '<span class="dc-pencil"><span class="tip"></span>' +
        '<svg class="line" viewBox="0 0 60 10">' +
        '<path pathLength="1" d="M3 7c7-5 12 3 19 0s12-5 19 0" />' +
        "</svg></span>"
      );
    },
    tag: function (text) {
      return '<span class="dc-tag">' + (text || "A") + "</span>";
    }
  };

  /* 兩側的排列（span 為佔用的列數） --------------------------------- */
  const LEFT = [
    { k: "stack", span: 2 },
    { k: "spinner" },
    { k: "dots" },
    { k: "discs" },
    { k: "pill" },
    { k: "thanks", span: 2 },
    { k: "note", arg: "A" },
    { k: "arc" },
    { k: "grid" },
    { k: "pencil", span: 2 },
    { k: "half" },
    { k: "tag", arg: "A" }
  ];

  const RIGHT = [
    { k: "loading" },
    { k: "ring" },
    { k: "chat" },
    { k: "bars", span: 2 },
    { k: "spark" },
    { k: "cross" },
    { k: "note", arg: "B" },
    { k: "wave", span: 2 },
    { k: "slide" },
    { k: "plus" },
    { k: "tag", arg: "B" }
  ];

  /* ------------------------------------------------------------ 點擊反應 */
  function poke(el, kind) {
    el.classList.remove("is-poked");
    void el.offsetWidth;
    el.classList.add("is-poked");

    /* 聊天泡泡：點一下換成「!」 */
    if (kind === "chat") {
      const chat = el.querySelector(".dc-chat");
      if (!chat || chat.dataset.busy) return;
      chat.dataset.busy = "1";
      chat.innerHTML = '<span class="dc-bang">!</span>';
      setTimeout(function () {
        chat.innerHTML = "<i></i><i></i><i></i>";
        delete chat.dataset.busy;
      }, 900);
    }
  }

  function buildSide(container, plan) {
    const frag = document.createDocumentFragment();

    plan.forEach(function (item, index) {
      const tile = document.createElement("button");
      tile.type = "button";
      tile.className = "tile";
      tile.tabIndex = -1;
      tile.setAttribute("aria-hidden", "true");
      if (item.span) tile.style.gridRow = "span " + item.span;
      tile.style.setProperty("--d", 120 + index * 55 + "ms");
      tile.innerHTML = KINDS[item.k](item.arg);

      tile.addEventListener("pointerdown", function () {
        poke(tile, item.k);
      });
      tile.addEventListener("animationend", function (e) {
        if (e.animationName === "tileSquish") tile.classList.remove("is-poked");
      });

      frag.appendChild(tile);
    });

    container.appendChild(frag);
  }

  function boot() {
    const left = document.querySelector(".deco--left");
    const right = document.querySelector(".deco--right");
    if (left) buildSide(left, LEFT);
    if (right) buildSide(right, RIGHT);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
