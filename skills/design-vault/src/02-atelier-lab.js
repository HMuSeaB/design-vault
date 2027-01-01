  /* ==========================================================================
     22. Pigment Mixer (Fly-Up Orb + Dynamic Swirl Blend Theme Icon)
     ========================================================================== */
  function hexToRgb(hex) {
    var h = String(hex || "#4996CA").replace("#", "").trim();
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var num = parseInt(h, 16);
    if (isNaN(num)) return { r: 73, g: 150, b: 202 };
    return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
  }

  function rgbToHex(r, g, b) {
    function c(v) {
      var n = Math.max(0, Math.min(255, Math.round(v)));
      return (n < 16 ? "0" : "") + n.toString(16);
    }
    return "#" + c(r) + c(g) + c(b);
  }

  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var h = 0, s = 0, l = (max + min) / 2;
    if (max !== min) {
      var d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    return { h: h * 360, s: s, l: l };
  }

  function hslToRgb(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    if (s === 0) {
      var v = Math.round(l * 255);
      return { r: v, g: v, b: v };
    }
    function hue2rgb(p, q, t) {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    }
    var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    var p = 2 * l - q;
    return {
      r: Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
      g: Math.round(hue2rgb(p, q, h) * 255),
      b: Math.round(hue2rgb(p, q, h - 1 / 3) * 255)
    };
  }

  function describePigmentHex(hex) {
    var rgb = hexToRgb(hex);
    var hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    var h = hsl.h, s = hsl.s, l = hsl.l;
    if (l < 0.16) return "玄墨";
    if (l > 0.90 && s < 0.18) return "素白";
    if (s < 0.12) return l > 0.62 ? "银灰" : "烟灰";
    if (h < 12 || h >= 346) return l > 0.68 ? "绯粉" : "朱红";
    if (h < 28) return l > 0.64 ? "珊瑚" : "陶红";
    if (h < 44) return l > 0.66 ? "暖杏" : "琥珀";
    if (h < 64) return l > 0.68 ? "鹅黄" : "姜黄";
    if (h < 95) return "嫩芽";
    if (h < 152) return l > 0.60 ? "薄荷" : "抹茶";
    if (h < 188) return "青岚";
    if (h < 222) return l > 0.62 ? "晴空" : "空蓝";
    if (h < 252) return "靛青";
    if (h < 286) return l > 0.64 ? "紫藤" : "鸢尾";
    if (h < 322) return "梅紫";
    return l > 0.64 ? "樱粉" : "玫瑰";
  }

  function blendPigmentHex(hexA, hexB, ratio) {
    var t = ratio === undefined ? 0.5 : ratio;
    var a = hexToRgb(hexA);
    var b = hexToRgb(hexB);
    var mr = a.r * (1 - t) + b.r * t;
    var mg = a.g * (1 - t) + b.g * t;
    var mb = a.b * (1 - t) + b.b * t;
    var hsl = rgbToHsl(mr, mg, mb);
    /* Keep gouache pigment lively so complementary mixes do not turn muddy gray */
    var hslA = rgbToHsl(a.r, a.g, a.b);
    var hslB = rgbToHsl(b.r, b.g, b.b);
    var avgSat = (hslA.s + hslB.s) * 0.5;
    if (avgSat > 0.18 && hsl.s < avgSat * 0.78) {
      hsl.s = Math.min(0.84, avgSat * 0.84);
    }
    var vivid = hslToRgb(hsl.h, hsl.s, Math.max(0.24, Math.min(0.76, hsl.l)));
    return rgbToHex(vivid.r, vivid.g, vivid.b);
  }

  function buildPaletteTokens(primaryHex, secondaryHex, blendedHex) {
    var rgb = hexToRgb(blendedHex);
    var hsl = rgbToHsl(rgb.r, rgb.g, rgb.b);
    var inkRgb = hslToRgb(hsl.h, Math.min(0.86, hsl.s * 1.05), Math.max(0.24, hsl.l * 0.72));
    var darkAccentRgb = hslToRgb(hsl.h, Math.min(0.88, Math.max(0.45, hsl.s)), Math.min(0.78, Math.max(0.62, hsl.l + 0.14)));
    return {
      primary: primaryHex,
      secondary: secondaryHex,
      blended: blendedHex,
      ink: rgbToHex(inkRgb.r, inkRgb.g, inkRgb.b),
      darkAccent: rgbToHex(darkAccentRgb.r, darkAccentRgb.g, darkAccentRgb.b),
      subtle: "rgba(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ", 0.16)",
      border: "rgba(" + rgb.r + ", " + rgb.g + ", " + rgb.b + ", 0.38)"
    };
  }


  function initPigmentMixer(mount, opts) {
    if (!mount) return null;
    opts = opts || {};
    var storageKey = opts.storageKey || ("dv-pigment-mixer:" + (typeof location !== "undefined" ? location.pathname : "default"));
    var themes = Array.isArray(opts.themes) && opts.themes.length ? opts.themes : [
      { id: "gouache", name: "夕阳海岸", shortName: "夕阳", sub: "Gouache · 空色与珊瑚", color: "#4996CA", secondary: "#FEA182" },
      { id: "matcha",  name: "抹茶春山", shortName: "抹茶", sub: "Botanical · 青岚与嫩芽", color: "#5F8D6B", secondary: "#D8DF2F" },
      { id: "lily",    name: "莫奈睡莲", shortName: "睡莲", sub: "Impression · 紫藤与湖蓝", color: "#8B6DB5", secondary: "#7B97AD" },
      { id: "berry",   name: "暮色莓果", shortName: "莓果", sub: "Atelier · 玫瑰与暖金", color: "#C85A6E", secondary: "#F5D491" }
    ];

    var savedPresets = [];
    var persistedState = null;
    function loadPersisted() {
      try {
        var raw = localStorage.getItem(storageKey);
        if (!raw) return;
        var data = JSON.parse(raw);
        if (data && Array.isArray(data.presets)) savedPresets = data.presets.slice(0, 8);
        if (data && data.lastState) persistedState = data.lastState;
      } catch (_) {}
    }
    function savePersisted() {
      try {
        localStorage.setItem(storageKey, JSON.stringify({
          presets: savedPresets,
          lastState: {
            activeId: state.activeId,
            mixWithId: state.mixWithId,
            isMixed: state.isMixed,
            c1: state.c1,
            c2: state.c2,
            blended: state.blended,
            mixCount: state.mixCount,
            customPresetId: state.customPresetId || null,
            customMixName: state.customMixName || null
          }
        }));
      } catch (_) {}
    }
    loadPersisted();

    var state = {
      activeId: opts.activeId || themes[0].id,
      mixWithId: null,
      isMixed: false,
      c1: themes[0].color,
      c2: themes[0].secondary || themes[0].color,
      blended: themes[0].color,
      swirlAngle: 0.4,
      mixCount: 0,
      customPresetId: null
    };

    function findTheme(id) {
      for (var i = 0; i < themes.length; i++) {
        if (themes[i].id === id) return themes[i];
      }
      for (var j = 0; j < savedPresets.length; j++) {
        if (savedPresets[j].id === id) return savedPresets[j];
      }
      return themes[0];
    }

    var initTheme = findTheme(state.activeId);
    state.c1 = initTheme.color;
    state.c2 = initTheme.secondary || initTheme.color;
    state.blended = initTheme.color;

    /* Build DOM */
    mount.classList.add("dv-mixer");
    mount.innerHTML = "";

    var trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "dv-mixer-trigger";
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("aria-haspopup", "true");
    trigger.title = opts.triggerTitle || "点击选色 · 长按随机混搭 · 悬停滚轮切色";
    trigger.innerHTML =
      '<span class="dv-mixer-orb-wrap">' +
        '<canvas class="dv-mixer-canvas" width="44" height="44" aria-hidden="true"></canvas>' +
      '</span>' +
      '<span class="dv-mixer-label"></span>' +
      '<svg class="dv-mixer-caret" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 4.5 6 7.5 9 4.5"/></svg>';
    mount.appendChild(trigger);

    var orbWrap = trigger.querySelector(".dv-mixer-orb-wrap");
    var canvas = trigger.querySelector(".dv-mixer-canvas");
    var ctx = canvas.getContext("2d");
    var labelEl = trigger.querySelector(".dv-mixer-label");

    var popover = document.createElement("div");
    popover.className = "dv-mixer-popover";
    popover.innerHTML =
      '<div class="dv-mixer-head">' +
        '<div class="dv-mixer-mode" role="group" aria-label="调色模式">' +
          '<span class="dv-mixer-mode-pill" aria-hidden="true"></span>' +
          '<button type="button" class="dv-mixer-mode-btn is-active" data-mode="pick">选色</button>' +
          '<button type="button" class="dv-mixer-mode-btn" data-mode="mix">混色</button>' +
        '</div>' +
        '<div class="dv-mixer-head-actions">' +
          (typeof opts.onEyedropper === "function"
            ? '<button type="button" class="dv-mixer-icon-btn" data-mixer-eyedropper title="画笔蘸色 · 点击任意卡片提取主色" aria-label="画笔蘸色">' +
                '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18.4 3.6a2.1 2.1 0 0 1 3 3L11.5 16.5l-4.2 1.2 1.2-4.2L18.4 3.6z"/><path d="M15.6 6.4l2 2"/></svg>' +
              '</button>'
            : '') +
        '</div>' +
      '</div>' +
      '<div class="dv-mixer-bowl-stage" data-mixer-bowl-stage>' +
        '<div class="dv-mixer-bowl-wrap" data-mixer-bowl-wrap title="按住画圈搅动颜料">' +
          '<canvas class="dv-mixer-bowl-canvas" data-mixer-bowl-canvas width="112" height="112" aria-hidden="true"></canvas>' +
        '</div>' +
        '<div class="dv-mixer-bowl-meta">' +
          '<div class="dv-mixer-bowl-top">' +
            '<span class="dv-mixer-bowl-title" data-bowl-title></span>' +
            '<span class="dv-mixer-bowl-hex" data-bowl-hex></span>' +
          '</div>' +
          '<div class="dv-mixer-ratio-row">' +
            '<span class="dv-mixer-ratio-dot" data-ratio-c1></span>' +
            '<input type="range" class="dv-mixer-ratio-slider" data-ratio-slider min="15" max="85" value="50" aria-label="混色比例">' +
            '<span class="dv-mixer-ratio-dot" data-ratio-c2></span>' +
          '</div>' +
          '<div class="dv-mixer-bowl-sub"><span>画圈搅动颜料</span><span data-ratio-pct>50 / 50</span></div>' +
        '</div>' +
      '</div>' +
      '<div class="dv-mixer-recipe" data-mixer-recipe>' +
        '<div class="dv-mixer-recipe-top">' +
          '<div class="dv-mixer-recipe-info">' +
            '<span class="dv-mixer-recipe-bar" data-recipe-bar></span>' +
            '<span class="dv-mixer-recipe-name" data-recipe-name></span>' +
          '</div>' +
          '<span class="dv-mixer-recipe-hex" data-recipe-hex></span>' +
        '</div>' +
        '<div class="dv-mixer-recipe-btns">' +
          '<button type="button" class="dv-mixer-mini-btn" data-mixer-save title="存为自定义混色预设（刷新不丢）">★ 存为预设</button>' +
          '<button type="button" class="dv-mixer-mini-btn" data-mixer-copy title="复制混色 CSS 变量">复制 CSS</button>' +
          '<button type="button" class="dv-mixer-mini-btn" data-mixer-reset title="还原为单色主题">↺</button>' +
        '</div>' +
      '</div>' +
      '<div class="dv-mixer-list" data-mixer-list></div>' +
      '<div class="dv-mixer-hint" data-mixer-hint>单击切色 · 右键色卡可直接飞入混色</div>' +
      '<div class="dv-mixer-presets-wrap" data-mixer-presets-wrap>' +
        '<div class="dv-mixer-section-label"><span>★ 已存混色预设</span><span data-presets-count></span></div>' +
        '<div class="dv-mixer-presets-grid" data-mixer-presets-grid></div>' +
      '</div>' +
      (opts.footerHtml ? '<div class="dv-mixer-footer">' + opts.footerHtml + '</div>' : '') +
      '<div class="dv-mixer-cord" data-mixer-cord role="button" tabindex="0" aria-label="下拉拉绳随机混色" title="向下轻拽松手，甩出随机混色">' +
        '<span class="dv-mixer-cord-line" data-cord-line></span>' +
        '<span class="dv-mixer-cord-bead" data-cord-bead>✦</span>' +
        '<span class="dv-mixer-cord-tip" data-cord-tip>下拉随混</span>' +
      '</div>';
    document.body.appendChild(popover);

    var listEl = popover.querySelector("[data-mixer-list]");
    var hintEl = popover.querySelector("[data-mixer-hint]");
    var modeBtns = Array.prototype.slice.call(popover.querySelectorAll("[data-mode]"));
    var mixMode = false;
    var presetsWrapEl = popover.querySelector("[data-mixer-presets-wrap]");
    var presetsGridEl = popover.querySelector("[data-mixer-presets-grid]");
    var presetsCountEl = popover.querySelector("[data-presets-count]");
    var recipeEl = popover.querySelector("[data-mixer-recipe]");
    var recipeNameEl = popover.querySelector("[data-recipe-name]");
    var recipeBarEl = popover.querySelector("[data-recipe-bar]");
    var recipeHexEl = popover.querySelector("[data-recipe-hex]");
    var cordEl = popover.querySelector("[data-mixer-cord]");
    var cordLineEl = popover.querySelector("[data-cord-line]");
    var cordBeadEl = popover.querySelector("[data-cord-bead]");
    var cordTipEl = popover.querySelector("[data-cord-tip]");
    var eyedropperBtn = popover.querySelector("[data-mixer-eyedropper]");
    var saveBtn = popover.querySelector("[data-mixer-save]");
    var copyBtn = popover.querySelector("[data-mixer-copy]");
    var resetBtn = popover.querySelector("[data-mixer-reset]");
    var bowlWrap = popover.querySelector("[data-mixer-bowl-wrap]");
    var bowlCanvas = popover.querySelector("[data-mixer-bowl-canvas]");
    var bowlCtx = bowlCanvas ? bowlCanvas.getContext("2d") : null;
    var bowlTitleEl = popover.querySelector("[data-bowl-title]");
    var bowlHexEl = popover.querySelector("[data-bowl-hex]");
    var ratioSlider = popover.querySelector("[data-ratio-slider]");
    var ratioC1El = popover.querySelector("[data-ratio-c1]");
    var ratioC2El = popover.querySelector("[data-ratio-c2]");
    var ratioPctEl = popover.querySelector("[data-ratio-pct]");
    var mixRatio = 0.5;
    var bowlSwirlAngle = 0.4;
    var bowlVel = 0;
    var bowlInertiaRaf = 0;
    var stirStick = { active: false, x: 56, y: 56 };
    var bowlRipple = { active: false, x: 56, y: 56, t0: 0 };

    function drawBowl(c1, c2, blended, phase, progress, isMixed) {
      if (!bowlCtx) return;
      var w = 112, h = 112, cx = 56, cy = 56, r = 54;
      bowlCtx.clearRect(0, 0, w, h);
      bowlCtx.save();
      bowlCtx.beginPath();
      bowlCtx.arc(cx, cy, r, 0, Math.PI * 2);
      bowlCtx.clip();

      /* Dynamic base responds directly to mixRatio */
      var baseCol = blendPigmentHex(c1, c2 || c1, isMixed ? mixRatio : 0.15);
      bowlCtx.fillStyle = baseCol;
      bowlCtx.fillRect(0, 0, w, h);

      /* Thick gouache marble ribbons whose tightness reacts to swirl velocity */
      var tight = 2.2 + Math.min(1.6, Math.abs(bowlVel) * 4.5);
      bowlCtx.save();
      bowlCtx.translate(cx, cy);
      bowlCtx.rotate(phase);
      for (var arm = 0; arm < 3; arm++) {
        bowlCtx.save();
        bowlCtx.rotate(arm * (Math.PI * 2 / 3));
        bowlCtx.beginPath();
        for (var s = 0; s <= 28; s++) {
          var frac = s / 28;
          var ang = frac * Math.PI * tight;
          var rad = frac * (r + 4);
          var px = Math.cos(ang) * rad;
          var py = Math.sin(ang) * rad;
          if (s === 0) bowlCtx.moveTo(px, py);
          else bowlCtx.lineTo(px, py);
        }
        bowlCtx.strokeStyle = arm % 2 === 0 ? (c2 || c1) : c1;
        bowlCtx.globalAlpha = isMixed ? 0.78 : 0.42;
        bowlCtx.lineWidth = arm === 0 ? 15 : 11;
        bowlCtx.lineCap = "round";
        bowlCtx.stroke();
        bowlCtx.restore();
      }
      bowlCtx.restore();

      /* Stirrer tip & wake ring when user stirs inside the bowl */
      if (stirStick.active) {
        bowlCtx.beginPath();
        bowlCtx.arc(stirStick.x, stirStick.y, 11, 0, Math.PI * 2);
        bowlCtx.strokeStyle = "rgba(255,255,255,0.65)";
        bowlCtx.lineWidth = 2.5;
        bowlCtx.stroke();

        bowlCtx.beginPath();
        bowlCtx.arc(stirStick.x, stirStick.y, 6.5, 0, Math.PI * 2);
        bowlCtx.fillStyle = "#FAF6EE";
        bowlCtx.fill();
        bowlCtx.strokeStyle = "#2E2A27";
        bowlCtx.lineWidth = 2.5;
        bowlCtx.stroke();
      }

      /* Tap plop ripple ring inside the bowl */
      if (bowlRipple.active) {
        var rp = (performance.now() - bowlRipple.t0) / 420;
        if (rp < 1) {
          var ease = 1 - Math.pow(1 - rp, 3);
          bowlCtx.beginPath();
          bowlCtx.arc(bowlRipple.x, bowlRipple.y, 8 + ease * 42, 0, Math.PI * 2);
          bowlCtx.strokeStyle = "rgba(255,255,255," + ((1 - rp) * 0.82).toFixed(2) + ")";
          bowlCtx.lineWidth = 3.2 * (1 - rp * 0.6);
          bowlCtx.stroke();
        } else {
          bowlRipple.active = false;
        }
      }

      /* Specular impasto wet highlight */
      var gl = bowlCtx.createRadialGradient(34, 30, 3, 40, 36, 36);
      gl.addColorStop(0, "rgba(255,255,255,0.44)");
      gl.addColorStop(1, "rgba(255,255,255,0)");
      bowlCtx.fillStyle = gl;
      bowlCtx.fillRect(0, 0, w, h);
      bowlCtx.restore();
    }

    function syncBowlUI() {
      var lbl = currentLabel();
      if (bowlTitleEl) bowlTitleEl.textContent = lbl;
      if (bowlHexEl) bowlHexEl.textContent = String(state.blended || "").toUpperCase();
      if (ratioC1El) ratioC1El.style.background = state.c1 || "#4996CA";
      if (ratioC2El) ratioC2El.style.background = state.c2 || "#E86A58";
      var p2 = Math.round(mixRatio * 100);
      var p1 = 100 - p2;
      if (ratioSlider) ratioSlider.value = String(p2);
      if (ratioPctEl) ratioPctEl.textContent = p1 + " / " + p2;
      drawBowl(state.c1, state.c2, state.blended, bowlSwirlAngle, state.isMixed ? 1 : 0, state.isMixed);
    }

    function runBowlInertia() {
      cancelAnimationFrame(bowlInertiaRaf);
      function tick() {
        bowlVel *= 0.91;
        bowlSwirlAngle += bowlVel;
        drawBowl(state.c1, state.c2, state.blended, bowlSwirlAngle, 1, state.isMixed);
        drawOrb(state.c1, state.c2, state.blended, bowlSwirlAngle, 1, state.isMixed);
        if (Math.abs(bowlVel) > 0.008 || bowlRipple.active) {
          bowlInertiaRaf = requestAnimationFrame(tick);
        } else {
          bowlVel = 0;
        }
      }
      if (Math.abs(bowlVel) > 0.012 || bowlRipple.active) bowlInertiaRaf = requestAnimationFrame(tick);
    }

    /* Interactive stir-in-bowl gesture + crisp tap plop ripple & spin impulse */
    if (bowlWrap) {
      var stirPrevAng = null;
      var stirAccum = 0;
      var stirTotalMove = 0;
      bowlWrap.addEventListener("pointerdown", function (ev) {
        cancelAnimationFrame(bowlInertiaRaf);
        bowlWrap.classList.add("is-stirring");
        try { bowlWrap.setPointerCapture(ev.pointerId); } catch (_) {}
        var r = bowlWrap.getBoundingClientRect();
        stirPrevAng = Math.atan2(ev.clientY - (r.top + r.height / 2), ev.clientX - (r.left + r.width / 2));
        stirTotalMove = 0;
        stirStick.active = true;
        stirStick.x = Math.max(18, Math.min(94, ((ev.clientX - r.left) / r.width) * 112));
        stirStick.y = Math.max(18, Math.min(94, ((ev.clientY - r.top) / r.height) * 112));
        drawBowl(state.c1, state.c2, state.blended, bowlSwirlAngle, 1, state.isMixed);
      });
      bowlWrap.addEventListener("pointermove", function (ev) {
        if (stirPrevAng === null) return;
        var r = bowlWrap.getBoundingClientRect();
        var ang = Math.atan2(ev.clientY - (r.top + r.height / 2), ev.clientX - (r.left + r.width / 2));
        var d = ang - stirPrevAng;
        if (d > Math.PI) d -= Math.PI * 2;
        if (d < -Math.PI) d += Math.PI * 2;
        stirPrevAng = ang;

        stirStick.x = Math.max(18, Math.min(94, ((ev.clientX - r.left) / r.width) * 112));
        stirStick.y = Math.max(18, Math.min(94, ((ev.clientY - r.top) / r.height) * 112));
        bowlVel = d * 1.15;
        bowlSwirlAngle += d * 1.35;
        stirAccum += Math.abs(d);
        stirTotalMove += Math.abs(d);

        /* Turning clockwise/counter-clockwise directly shifts real mixRatio & live colors! */
        mixRatio = Math.max(0.15, Math.min(0.85, mixRatio + d * 0.095));
        var c2eff = state.c2 || state.c1;
        state.isMixed = true;
        state.blended = blendPigmentHex(state.c1, c2eff, mixRatio);

        drawBowl(state.c1, c2eff, state.blended, bowlSwirlAngle, 1, true);
        drawOrb(state.c1, c2eff, state.blended, bowlSwirlAngle, 1, true);
        syncBowlUI();
        emitApply(false, true);

        if (stirAccum > 1.1) {
          stirAccum = 0;
          foley.droplet();
        }
      });
      function endStir() {
        if (stirPrevAng !== null) {
          stirPrevAng = null;
          stirStick.active = false;
          bowlWrap.classList.remove("is-stirring");
          if (stirTotalMove < 0.14) {
            /* Crisp tap plop: ripple from click point + spin impulse + squash bounce */
            bowlRipple.active = true;
            bowlRipple.x = stirStick.x;
            bowlRipple.y = stirStick.y;
            bowlRipple.t0 = performance.now();
            bowlVel = 0.28;
            if (!state.isMixed && state.c2 && state.c2 !== state.c1) {
              state.isMixed = true;
              state.blended = blendPigmentHex(state.c1, state.c2, mixRatio);
              syncBowlUI();
              emitApply(false, true);
            }
            bowlWrap.classList.remove("is-plop");
            void bowlWrap.offsetWidth;
            bowlWrap.classList.add("is-plop");
            setTimeout(function () { bowlWrap.classList.remove("is-plop"); }, 400);
            foley.droplet();
          }
          runBowlInertia();
        }
      }
      bowlWrap.addEventListener("pointerup", endStir);
      bowlWrap.addEventListener("pointercancel", endStir);
    }

    /* Live mix ratio slider (15% - 85%) */
    if (ratioSlider) {
      ratioSlider.addEventListener("input", function () {
        mixRatio = Math.max(0.15, Math.min(0.85, Number(ratioSlider.value) / 100));
        var c2eff = state.c2 || state.c1;
        state.blended = blendPigmentHex(state.c1, c2eff, mixRatio);
        state.isMixed = true;
        bowlSwirlAngle += 0.22;
        drawOrb(state.c1, c2eff, state.blended, bowlSwirlAngle, 1, true);
        syncBowlUI();
        emitApply(false, true);
      });
    }

    /* Draw the circular pigment orb on retina 44x44 canvas */
    function drawOrb(c1, c2, blended, swirlPhase, mixProgress, isMixed) {
      if (!ctx) return;
      drawBowl(c1, c2, blended, swirlPhase, mixProgress, isMixed);
      var w = 44, h = 44, cx = 22, cy = 22, r = 21;
      ctx.clearRect(0, 0, w, h);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      /* Base pigment fill */
      if (!isMixed && mixProgress <= 0.01) {
        var g0 = ctx.createRadialGradient(15, 14, 3, cx, cy, r + 2);
        g0.addColorStop(0, c1);
        g0.addColorStop(0.76, c1);
        g0.addColorStop(1, c2 || c1);
        ctx.fillStyle = g0;
        ctx.fillRect(0, 0, w, h);
      } else {
        /* Dynamic blended base */
        var baseColor = blendPigmentHex(c1, blended, Math.min(1, mixProgress));
        ctx.fillStyle = baseColor;
        ctx.fillRect(0, 0, w, h);

        /* Two organic swirling pigment ribbons (gouache marble swirl) */
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(swirlPhase);

        var ribbonAlpha = 0.88 - Math.min(0.42, mixProgress * 0.34);
        var ribbonWidth = 10.5 - Math.min(3.5, mixProgress * 2.6);

        for (var arm = 0; arm < 2; arm++) {
          ctx.save();
          ctx.rotate(arm * Math.PI);
          ctx.beginPath();
          for (var step = 0; step <= 26; step++) {
            var frac = step / 26;
            var ang = frac * Math.PI * (2.15 + mixProgress * 0.9);
            var rad = frac * (r + 3);
            var px = Math.cos(ang) * rad;
            var py = Math.sin(ang) * rad;
            if (step === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = arm === 0 ? c2 : c1;
          ctx.globalAlpha = ribbonAlpha;
          ctx.lineWidth = ribbonWidth;
          ctx.lineCap = "round";
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();
      }

      /* Soft wet gouache specular highlight */
      var hi = ctx.createRadialGradient(14, 13, 1, 15, 14, 12);
      hi.addColorStop(0, "rgba(255,255,255,0.56)");
      hi.addColorStop(0.55, "rgba(255,255,255,0.14)");
      hi.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = hi;
      ctx.fillRect(0, 0, w, h);

      ctx.restore();
    }

    /* Spring physics for Orb squash-and-stretch on impact */
    var orbSpring = createSpring([1, 1, 0], function (v) {
      orbWrap.style.transform =
        "scale(" + v[0].toFixed(4) + "," + v[1].toFixed(4) + ") rotate(" + v[2].toFixed(2) + "deg)";
    }, { k: 380, c: 17 });

    /* Spring physics for Popover unfold */
    var isOpen = false;
    var popSpring = createSpring([0], function (v, u) {
      var p = v[0];
      var op = Math.max(0, Math.min(1, p * 1.18));
      var sx = 0.86 + p * 0.14;
      var sy = 0.74 + p * 0.26 + Math.max(-0.04, Math.min(0.05, u[0] * 0.008));
      var ty = (1 - p) * -10;
      popover.style.opacity = op.toFixed(3);
      popover.style.transform =
        "translate3d(0," + ty.toFixed(2) + "px,0) scale(" + sx.toFixed(4) + "," + sy.toFixed(4) + ")";
      if (!isOpen && p <= 0.02) {
        popover.style.visibility = "hidden";
      }
    }, { k: 360, c: 23 });

    function positionPopover() {
      var rect = trigger.getBoundingClientRect();
      var popW = 276;
      var left = Math.max(10, Math.min(window.innerWidth - popW - 10, rect.right - popW));
      var top = rect.bottom + 8;
      popover.style.left = left.toFixed(1) + "px";
      popover.style.top = top.toFixed(1) + "px";
      var originX = Math.max(20, Math.min(popW - 16, rect.left + rect.width / 2 - left));
      popover.style.transformOrigin = originX.toFixed(0) + "px top";
    }

    function setOpen(next) {
      isOpen = !!next;
      popover.classList.toggle("is-open", isOpen);
      trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
      if (isOpen) {
        renderList();
        positionPopover();
        popover.style.visibility = "visible";
        popover.style.pointerEvents = "auto";
        if (isMotionMuted()) {
          popover.style.opacity = "1";
          popover.style.transform = "none";
        } else {
          popSpring.impulse([0.75]);
          popSpring.set([1]);
        }
      } else {
        popover.style.pointerEvents = "none";
        if (isMotionMuted()) {
          popover.style.opacity = "0";
          popover.style.visibility = "hidden";
        } else {
          popSpring.set([0]);
        }
      }
    }

    function buildCssSnippet(tokens, label) {
      return (
        "/* Design Vault · Mixed Pigment: " + label + " */\n" +
        ":root {\n" +
        "  --dv-accent: " + tokens.blended + ";\n" +
        "  --dv-accent-ink: " + tokens.ink + ";\n" +
        "  --dv-accent-subtle: " + tokens.subtle + ";\n" +
        "  --dv-accent-border: " + tokens.border + ";\n" +
        "}"
      );
    }

    function setAnimatedText(el, text, animate) {
      if (!el) return;
      if (!animate || isMotionMuted()) {
        el.textContent = text;
        return;
      }
      el.innerHTML = "";
      var chars = Array.from(String(text || ""));
      chars.forEach(function (ch, idx) {
        if (ch === " ") {
          el.appendChild(document.createTextNode(" "));
          return;
        }
        var span = document.createElement("span");
        span.className = (ch === "×" || ch === "+") ? "dv-mixer-char-x" : "dv-mixer-char";
        span.style.setProperty("--char-delay", (idx * 42) + "ms");
        span.textContent = ch;
        el.appendChild(span);
      });
    }

    function mergeMixLabel(baseName, mixName) {
      var parts = [];
      String(baseName || "").split(/\s*[×+]\s*/).concat(String(mixName || "").split(/\s*[×+]\s*/))
        .forEach(function (s) {
          var t = s.trim();
          if (t && parts.indexOf(t) === -1) parts.push(t);
        });
      return parts.slice(0, 3).join(" × ");
    }

    function currentLabel() {
      var baseT = findTheme(state.activeId);
      if (state.customPresetId) {
        var cp = findTheme(state.customPresetId);
        if (cp && cp.isCustom) return cp.shortName || cp.name;
      }
      var mixT = state.mixWithId ? findTheme(state.mixWithId) : null;
      var mixName = state.customMixName || (mixT ? (mixT.shortName || mixT.name) : null);
      return state.isMixed && mixName
        ? mergeMixLabel(baseT.shortName || baseT.name, mixName)
        : (baseT.shortName || baseT.name);
    }

    function emitApply(silent, continuous) {
      var baseT = findTheme(state.activeId);
      var mixT = state.mixWithId ? findTheme(state.mixWithId) : null;
      var tokens = buildPaletteTokens(state.c1, state.c2, state.blended);
      var label = currentLabel();

      if (continuous) {
        if (labelEl && labelEl.textContent !== label) labelEl.textContent = label;
      } else {
        setAnimatedText(labelEl, label, !silent);
      }
      trigger.classList.toggle("is-mixed", state.isMixed);

      if (state.isMixed && (mixT || state.customPresetId || state.customMixName)) {
        recipeEl.classList.add("is-visible");
        if (continuous) {
          if (recipeNameEl && recipeNameEl.textContent !== label) recipeNameEl.textContent = label;
        } else {
          setAnimatedText(recipeNameEl, label, !silent);
        }
        if (recipeBarEl) {
          recipeBarEl.style.background = "linear-gradient(90deg, " + state.c1 + " 0%, " + state.blended + " 52%, " + state.c2 + " 100%)";
        }
        if (recipeHexEl) {
          recipeHexEl.textContent = String(state.blended || "").toUpperCase();
        }
      } else {
        recipeEl.classList.remove("is-visible");
      }

      savePersisted();
      syncBowlUI();

      if (!silent && !continuous && !isMotionMuted()) {
        /* Tactile pulse + clean single-wave droplet burst + sheen only on discrete theme/mix apply */
        trigger.classList.remove("is-pulse");
        void trigger.offsetWidth;
        trigger.classList.add("is-pulse");
        setTimeout(function () { trigger.classList.remove("is-pulse"); }, 440);

        if (orbWrap) {
          orbWrap.querySelectorAll(".dv-mixer-dab").forEach(function (n) { n.remove(); });
          var dabColors = [state.c1 || "#4996CA", state.blended || "#E86A58", state.c2 || "#F5D491"];
          var dabDirs = [
            [-14, -13, -20, 4.5, 4],
            [13, -14, 24, 4, 3.5],
            [-16, 4, -10, 4, 3.5],
            [12, 13, 30, 4.5, 4]
          ];
          dabDirs.forEach(function (d, idx) {
            var dot = document.createElement("span");
            dot.className = "dv-mixer-dab";
            dot.style.setProperty("--dx", d[0] + "px");
            dot.style.setProperty("--dy", d[1] + "px");
            dot.style.setProperty("--dr", d[2] + "deg");
            dot.style.setProperty("--ds", d[3] + "px");
            dot.style.setProperty("--dh", d[4] + "px");
            dot.style.setProperty("--dc", dabColors[idx % dabColors.length]);
            orbWrap.appendChild(dot);
            setTimeout(function () { if (dot.parentNode) dot.parentNode.removeChild(dot); }, 480);
          });
        }

        var oldClip = trigger.querySelector(".dv-mixer-sheen-clip");
        if (oldClip && oldClip.parentNode) oldClip.parentNode.removeChild(oldClip);
        var sheenClip = document.createElement("span");
        sheenClip.className = "dv-mixer-sheen-clip";
        sheenClip.innerHTML = '<span class="dv-mixer-sheen-bar"></span>';
        trigger.appendChild(sheenClip);
        setTimeout(function () { if (sheenClip.parentNode) sheenClip.parentNode.removeChild(sheenClip); }, 520);
      }

      if (!silent && typeof opts.onApply === "function") {
        opts.onApply({
          isMixed: state.isMixed,
          activeId: state.activeId,
          mixWithId: state.mixWithId,
          baseTheme: baseT,
          mixTheme: mixT,
          colors: tokens,
          label: label,
          cssText: buildCssSnippet(tokens, label)
        });
      }
    }

    function applyCustomPreset(preset, silent) {
      cancelAnimationFrame(swirlRaf);
      state.activeId = preset.baseId || themes[0].id;
      state.mixWithId = preset.mixWithId || null;
      state.customPresetId = preset.id;
      state.isMixed = true;
      state.mixCount = preset.mixCount || 1;
      state.c1 = preset.c1 || preset.color;
      state.c2 = preset.secondary || preset.color;
      state.blended = preset.color;
      drawOrb(state.c1, state.c2, state.blended, 2.2, 1, true);
      if (!silent && !isMotionMuted()) {
        orbSpring.impulse([2.6, -2.4, -36]);
        orbSpring.set([1, 1, 0]);
        foley.droplet();
      }
      renderList();
      emitApply(!!silent);
    }

    function setMixMode(next) {
      mixMode = !!next;
      popover.classList.toggle("is-mix-mode", mixMode);
      modeBtns.forEach(function (b) {
        b.classList.toggle("is-active", (b.getAttribute("data-mode") === "mix") === mixMode);
      });
      if (hintEl) {
        hintEl.textContent = mixMode
          ? "混色模式已开启：点击任意大色卡直接飞入搅拌"
          : "单击切色 · 右键色卡可直接飞入混色";
      }
    }

    modeBtns.forEach(function (b) {
      b.addEventListener("click", function (e) {
        e.stopPropagation();
        foley.tap();
        setMixMode(b.getAttribute("data-mode") === "mix");
      });
    });

    function renderRow(t, idx) {
      var isAct = t.id === state.activeId && !state.isMixed;
      var card = document.createElement("button");
      card.type = "button";
      card.className = "dv-mixer-card" + (isAct ? " is-active" : "");
      card.style.setProperty("--row-delay", (idx * 22) + "ms");
      card.title = mixMode
        ? ("点击将「" + t.name + "」飞入混色")
        : (t.name + "（右键或 Shift+点击可直接混色）");
      card.innerHTML =
        '<span class="dv-mixer-swatch" style="background:radial-gradient(circle at 32% 30%, ' + t.color + ' 62%, ' + (t.secondary || t.color) + ' 100%)"></span>' +
        '<span class="dv-mixer-row-text">' +
          '<span class="dv-mixer-row-name">' + t.name + '</span>' +
          (t.sub ? '<span class="dv-mixer-row-sub">' + t.sub.split("·")[0].trim() + '</span>' : '') +
        '</span>' +
        '<span class="dv-mixer-card-badge" aria-hidden="true">+ 混</span>';

      function fireMixFromCard() {
        var sw = card.querySelector(".dv-mixer-swatch");
        var r = (sw || card).getBoundingClientRect();
        mixWith(t.id, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
      }

      card.addEventListener("click", function (e) {
        e.stopPropagation();
        if (!isMotionMuted()) {
          var cr = card.getBoundingClientRect();
          var rip = document.createElement("span");
          rip.className = "dv-mixer-card-ripple";
          rip.style.left = (e.clientX ? (e.clientX - cr.left) : cr.width * 0.25) + "px";
          rip.style.top = (e.clientY ? (e.clientY - cr.top) : cr.height * 0.5) + "px";
          rip.style.setProperty("--rc", t.color);
          card.appendChild(rip);
          setTimeout(function () { if (rip.parentNode) rip.parentNode.removeChild(rip); }, 460);
        }
        if (mixMode || e.shiftKey) {
          fireMixFromCard();
        } else {
          setTimeout(function () {
            setTheme(t.id, false);
            setOpen(false);
          }, 150);
        }
      });

      card.addEventListener("contextmenu", function (e) {
        e.preventDefault();
        e.stopPropagation();
        fireMixFromCard();
      });

      return card;
    }

    function renderList() {
      listEl.innerHTML = "";
      themes.forEach(function (t, idx) {
        listEl.appendChild(renderRow(t, idx));
      });
      if (presetsWrapEl && presetsGridEl) {
        presetsGridEl.innerHTML = "";
        if (savedPresets.length) {
          presetsWrapEl.classList.add("is-visible");
          if (presetsCountEl) presetsCountEl.textContent = savedPresets.length + "/8";
          savedPresets.forEach(function (p) {
            var chip = document.createElement("div");
            chip.className = "dv-mixer-preset-chip" + (state.customPresetId === p.id && state.isMixed ? " is-active" : "");
            chip.setAttribute("role", "button");
            chip.tabIndex = 0;
            chip.title = p.name + " · " + String(p.color || "").toUpperCase();
            chip.innerHTML =
              '<span class="dv-mixer-preset-swatch" style="background:linear-gradient(135deg, ' + (p.c1 || p.color) + ' 0%, ' + p.color + ' 52%, ' + (p.secondary || p.color) + ' 100%)"></span>' +
              '<span class="dv-mixer-preset-name">' + p.name + '</span>';
            chip.addEventListener("click", function () {
              applyCustomPreset(p, false);
              setOpen(false);
            });
            chip.addEventListener("keydown", function (e) {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                applyCustomPreset(p, false);
                setOpen(false);
              }
            });

            var delBtn = document.createElement("button");
            delBtn.type = "button";
            delBtn.className = "dv-mixer-del-btn";
            delBtn.title = "删除该预设";
            delBtn.textContent = "×";
            delBtn.addEventListener("click", function (e) {
              e.stopPropagation();
              savedPresets = savedPresets.filter(function (item) { return item.id !== p.id; });
              if (state.customPresetId === p.id) state.customPresetId = null;
              savePersisted();
      syncBowlUI();
              renderList();
            });
            chip.appendChild(delBtn);
            presetsGridEl.appendChild(chip);
          });
        } else {
          presetsWrapEl.classList.remove("is-visible");
        }
      }
    }

    function spawnDroplets(cx, cy, colorA, colorB) {
      if (isMotionMuted()) return;
      var count = 6;
      for (var i = 0; i < count; i++) {
        (function (idx) {
          var el = document.createElement("span");
          el.className = "dv-mixer-droplet";
          var size = 3 + Math.random() * 3.5;
          el.style.width = size.toFixed(1) + "px";
          el.style.height = size.toFixed(1) + "px";
          el.style.left = cx.toFixed(1) + "px";
          el.style.top = cy.toFixed(1) + "px";
          el.style.background = idx % 2 === 0 ? colorB : colorA;
          document.body.appendChild(el);

          var angle = (Math.PI * 2 * idx) / count + (Math.random() - 0.5) * 0.5;
          var dist = 20 + Math.random() * 20;
          var vx = Math.cos(angle) * dist;
          var vy = Math.sin(angle) * dist - 8;
          var t0 = performance.now();
          var dur = 680 + Math.random() * 220;

          function step(now) {
            var p = Math.min(1, (now - t0) / dur);
            var ease = 1 - Math.pow(1 - p, 3);
            var dx = vx * ease;
            var dy = vy * ease + p * p * 18;
            var sc = 1 - p * 0.65;
            el.style.transform = "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0) scale(" + sc.toFixed(2) + ")";
            el.style.opacity = (1 - p).toFixed(3);
            if (p < 1) requestAnimationFrame(step);
            else el.remove();
          }
          requestAnimationFrame(step);
        })(i);
      }
    }

    function spawnPigmentWave(cx, cy, hexColor) {
      if (isMotionMuted()) return;
      var rgb = hexToRgb(hexColor);
      var wave = document.createElement("div");
      wave.className = "dv-mixer-wave";
      var maxR = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy));
      var dia = maxR * 2;
      wave.style.left = cx.toFixed(1) + "px";
      wave.style.top = cy.toFixed(1) + "px";
      wave.style.width = dia.toFixed(0) + "px";
      wave.style.height = dia.toFixed(0) + "px";
      wave.style.background = "radial-gradient(circle, rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + ",0.26) 0%, rgba(" + rgb.r + "," + rgb.g + "," + rgb.b + ",0.11) 52%, transparent 72%)";
      document.body.appendChild(wave);

      var t0 = performance.now();
      var dur = 980;
      function step(now) {
        var p = Math.min(1, (now - t0) / dur);
        var ease = 1 - Math.pow(1 - p, 2.8);
        wave.style.transform = "translate(-50%, -50%) scale(" + ease.toFixed(4) + ")";
        wave.style.opacity = (1 - p * p).toFixed(3);
        if (p < 1) requestAnimationFrame(step);
        else wave.remove();
      }
      requestAnimationFrame(step);
    }

    var swirlRaf = 0;
    function runSwirlAnimation(prevColor, incomingColor, newBlended) {
      cancelAnimationFrame(swirlRaf);
      var rect = orbWrap.getBoundingClientRect();
      var cx = rect.left + rect.width / 2;
      var cy = rect.top + rect.height / 2;

      /* Squash & stretch catch impulse */
      orbSpring.impulse([5.4, -5.8, 240]);
      orbSpring.set([1, 1, 0]);
      spawnDroplets(cx, cy, prevColor, incomingColor);

      if (isMotionMuted()) {
        drawOrb(prevColor, incomingColor, newBlended, 2.2, 1, true);
        emitApply(false);
        return;
      }

      var t0 = performance.now();
      var dur = 1380;
      var startAngle = state.swirlAngle;
      var totalSpin = Math.PI * 6.8; /* 3.4 lush viscous turns */
      var applied = false;

      function tick(now) {
        var p = Math.min(1, (now - t0) / dur);
        /* Lush viscous swirl: lively start, lingering smooth settle */
        var spinEase = 1 - Math.pow(1 - p, 3.0);
        var ang = startAngle + totalSpin * spinEase;
        state.swirlAngle = ang;
        drawOrb(prevColor, incomingColor, newBlended, ang, p, true);

        if (!applied && p >= 0.44) {
          applied = true;
          spawnPigmentWave(cx, cy, newBlended);
          emitApply(false);
        }

        if (p < 1) {
          swirlRaf = requestAnimationFrame(tick);
        } else {
          drawOrb(prevColor, incomingColor, newBlended, ang, 1, true);
          if (!applied) emitApply(false);
        }
      }
      swirlRaf = requestAnimationFrame(tick);
    }

    function spawnTrailDot(x, y, color, size) {
      var dot = document.createElement("span");
      dot.className = "dv-mixer-trail";
      dot.style.width = size + "px";
      dot.style.height = size + "px";
      dot.style.margin = (-size / 2) + "px 0 0 " + (-size / 2) + "px";
      dot.style.left = x.toFixed(1) + "px";
      dot.style.top = y.toFixed(1) + "px";
      dot.style.background = color;
      dot.style.opacity = "0.55";
      document.body.appendChild(dot);

      var t0 = performance.now();
      var dur = 320;
      function fade(now) {
        var p = Math.min(1, (now - t0) / dur);
        dot.style.opacity = (0.55 * (1 - p)).toFixed(3);
        dot.style.transform = "scale(" + (1 - p * 0.72).toFixed(2) + ")";
        if (p < 1) requestAnimationFrame(fade);
        else dot.remove();
      }
      requestAnimationFrame(fade);
    }

    function launchFlyOrb(fromPt, incomingColor, onImpact) {
      var targetRect = orbWrap.getBoundingClientRect();
      var tx = targetRect.left + targetRect.width / 2;
      var ty = targetRect.top + targetRect.height / 2;
      var sx = fromPt ? fromPt.x : tx - 40;
      var sy = fromPt ? fromPt.y : ty + 140;

      if (isMotionMuted()) {
        onImpact();
        return;
      }

      var orb = document.createElement("div");
      orb.className = "dv-mixer-fly-orb";
      orb.style.background = "radial-gradient(circle at 32% 30%, #ffffff 0%, " + incomingColor + " 46%, " + incomingColor + " 100%)";
      orb.style.left = "0px";
      orb.style.top = "0px";
      document.body.appendChild(orb);

      /* Wide graceful arc bowing outward so user clearly enjoys the upward flight */
      var ctrlX = (sx + tx) * 0.5 + (sx > tx ? 64 : -64);
      var ctrlY = Math.min(sy, ty) - 48;

      var t0 = performance.now();
      var dur = 680;
      var lastTrail = 0;

      function step(now) {
        var p = Math.min(1, (now - t0) / dur);
        /* Gentle anticipation pop then smooth arc into the topbar orb */
        var u = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        var inv = 1 - u;
        var x = inv * inv * sx + 2 * inv * u * ctrlX + u * u * tx;
        var y = inv * inv * sy + 2 * inv * u * ctrlY + u * u * ty;

        var scaleX = 1 + Math.sin(u * Math.PI) * 0.36;
        var scaleY = 1 - Math.sin(u * Math.PI) * 0.16;
        var dx = 2 * inv * (ctrlX - sx) + 2 * u * (tx - ctrlX);
        var dy = 2 * inv * (ctrlY - sy) + 2 * u * (ty - ctrlY);
        var deg = Math.atan2(dy, dx) * 180 / Math.PI;

        orb.style.transform =
          "translate3d(" + x.toFixed(1) + "px," + y.toFixed(1) + "px,0) rotate(" + deg.toFixed(1) + "deg) scale(" + scaleX.toFixed(2) + "," + scaleY.toFixed(2) + ")";
        orb.style.opacity = p > 0.9 ? ((1 - p) / 0.1).toFixed(2) : "1";

        if (now - lastTrail > 44 && p > 0.06 && p < 0.9) {
          lastTrail = now;
          spawnTrailDot(x, y, incomingColor, 7 + Math.sin(u * Math.PI) * 4);
        }

        if (p < 1) {
          requestAnimationFrame(step);
        } else {
          orb.remove();
          onImpact();
        }
      }
      requestAnimationFrame(step);
    }

    function setTheme(id, silent) {
      cancelAnimationFrame(swirlRaf);
      var t = findTheme(id);
      if (t && t.isCustom) {
        applyCustomPreset(t, silent);
        return;
      }
      state.activeId = t.id;
      state.mixWithId = null;
      state.customPresetId = null;
      state.customMixName = null;
      state.isMixed = false;
      state.mixCount = 0;
      state.c1 = t.color;
      state.c2 = t.secondary || t.color;
      state.blended = t.color;

      drawOrb(state.c1, state.c2, state.blended, 0, 0, false);
      if (!silent && !isMotionMuted()) {
        orbSpring.impulse([2.6, -2.4, -36]);
        orbSpring.set([1, 1, 0]);
        foley.detent();
      }
      renderList();
      emitApply(!!silent);
    }

    function mixWith(id, fromPt) {
      var target = findTheme(id);
      var prevColor = state.blended;
      var incomingColor = target.color;
      /* If mixing with the same single theme, mix its primary & secondary instead! */
      if (!state.isMixed && target.id === state.activeId && target.secondary && target.secondary !== target.color) {
        incomingColor = target.secondary;
      }
      var newBlended = blendPigmentHex(prevColor, incomingColor, 0.5);

      state.mixWithId = target.id;
      state.customPresetId = null;
      state.customMixName = null;
      state.isMixed = true;
      state.mixCount += 1;
      state.c1 = prevColor;
      state.c2 = incomingColor;
      state.blended = newBlended;

      setOpen(false);
      renderList();

      launchFlyOrb(fromPt, incomingColor, function () {
        foley.droplet();
        runSwirlAnimation(prevColor, incomingColor, newBlended);
      });
    }

    function mixCustomColor(hexColor, nameLabel, fromPt) {
      if (!hexColor) return;
      var prevColor = state.blended;
      var incomingColor = hexColor;
      var newBlended = blendPigmentHex(prevColor, incomingColor, 0.5);

      state.mixWithId = null;
      state.customPresetId = null;
      state.customMixName = describePigmentHex(incomingColor);
      state.isMixed = true;
      state.mixCount += 1;
      state.c1 = prevColor;
      state.c2 = incomingColor;
      state.blended = newBlended;

      setOpen(false);
      renderList();

      launchFlyOrb(fromPt, incomingColor, function () {
        foley.droplet();
        runSwirlAnimation(prevColor, incomingColor, newBlended);
      });
    }

    function triggerRandomMix(fromPt) {
      var candidates = themes.filter(function (t) { return t.id !== state.activeId && t.id !== state.mixWithId; });
      var pick = candidates.length ? candidates[Math.floor(Math.random() * candidates.length)] : themes[0];
      mixWith(pick.id, fromPt);
    }

    /* Events: Tap to toggle popover, Long-press (>=450ms) to random-mix */
    var holdTimer = 0;
    var holdFired = false;
    var holdStartX = 0, holdStartY = 0;

    function cancelTriggerHold() {
      if (holdTimer) {
        clearTimeout(holdTimer);
        holdTimer = 0;
      }
      trigger.classList.remove("is-charging");
    }

    trigger.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      holdFired = false;
      holdStartX = e.clientX;
      holdStartY = e.clientY;
      cancelTriggerHold();
      holdTimer = setTimeout(function () {
        trigger.classList.add("is-charging");
        holdTimer = setTimeout(function () {
          holdFired = true;
          cancelTriggerHold();
          foley.stamp();
          var r = trigger.getBoundingClientRect();
          triggerRandomMix({ x: r.left + r.width / 2, y: r.bottom + 72 });
        }, 300);
      }, 150);
    });

    trigger.addEventListener("pointermove", function (e) {
      if (!holdTimer) return;
      if (Math.hypot(e.clientX - holdStartX, e.clientY - holdStartY) > 10) {
        cancelTriggerHold();
      }
    });

    trigger.addEventListener("pointerup", cancelTriggerHold);
    trigger.addEventListener("pointercancel", cancelTriggerHold);
    trigger.addEventListener("pointerleave", cancelTriggerHold);

    trigger.addEventListener("click", function (e) {
      e.stopPropagation();
      if (holdFired) {
        holdFired = false;
        return;
      }
      setOpen(!isOpen);
    });

    trigger.addEventListener("dblclick", function (e) {
      e.preventDefault();
      e.stopPropagation();
      cancelTriggerHold();
      setOpen(false);
      foley.detent();
      var r = trigger.getBoundingClientRect();
      triggerRandomMix({ x: r.left + r.width / 2, y: r.bottom + 64 });
    });

    /* Hover wheel dial to step through themes like a camera mode wheel */
    var lastWheelAt = 0;
    trigger.addEventListener("wheel", function (e) {
      e.preventDefault();
      var now = performance.now();
      if (now - lastWheelAt < 180) return;
      lastWheelAt = now;
      var all = themes.concat(savedPresets);
      if (all.length < 2) return;
      var curId = state.customPresetId || state.activeId;
      var idx = 0;
      for (var i = 0; i < all.length; i++) {
        if (all[i].id === curId) { idx = i; break; }
      }
      var dir = e.deltaY > 0 ? 1 : -1;
      var next = all[(idx + dir + all.length) % all.length];
      setTheme(next.id, false);
    }, { passive: false });

    document.addEventListener("click", function (e) {
      if (isOpen && !popover.contains(e.target) && !trigger.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener("keydown", function (e) {
      if (isOpen && e.key === "Escape") setOpen(false);
    });

    window.addEventListener("resize", function () {
      if (isOpen) positionPopover();
    }, { passive: true });

    if (eyedropperBtn && typeof opts.onEyedropper === "function") {
      eyedropperBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        setOpen(false);
        foley.tap();
        opts.onEyedropper();
      });
    }

    if (cordEl && cordLineEl && cordBeadEl) {
      var cordDragging = false;
      var cordArmed = false;
      var cordStartX = 0, cordStartY = 0;
      var cordPullY = 0;

      var cordSpring = createSpring([0, 0], function (v) {
        var py = Math.max(-6, v[0]);
        var px = v[1];
        var scaleY = Math.max(0.55, (18 + py) / 18);
        cordLineEl.style.transform = "scaleY(" + scaleY.toFixed(3) + ")";
        cordBeadEl.style.transform =
          "translate3d(" + px.toFixed(1) + "px," + py.toFixed(1) + "px,0) rotate(" + (px * 1.4).toFixed(1) + "deg)";
      }, { k: 300, c: 14 });

      function fireCordMix() {
        var r = cordBeadEl.getBoundingClientRect();
        var origin = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
        cordSpring.impulse([-12, (Math.random() - 0.5) * 6]);
        cordSpring.set([0, 0]);
        foley.stamp();
        triggerRandomMix(origin);
      }

      cordEl.addEventListener("pointerdown", function (e) {
        if (e.button !== 0) return;
        e.stopPropagation();
        cordDragging = true;
        cordArmed = false;
        cordPullY = 0;
        cordStartX = e.clientX;
        cordStartY = e.clientY;
        if (cordEl.setPointerCapture) { try { cordEl.setPointerCapture(e.pointerId); } catch (_) {} }
      });

      cordEl.addEventListener("pointermove", function (e) {
        if (!cordDragging) return;
        var dy = Math.max(0, e.clientY - cordStartY);
        var dx = e.clientX - cordStartX;
        /* Nonlinear rubber resistance */
        cordPullY = (dy * 54) / (dy + 42);
        var swayX = (dx * 16) / (Math.abs(dx) + 26);
        cordSpring.set([cordPullY, swayX], true);
        var nowArmed = cordPullY >= 24;
        if (nowArmed !== cordArmed) {
          cordArmed = nowArmed;
          cordEl.classList.toggle("is-armed", cordArmed);
          if (cordTipEl) cordTipEl.textContent = cordArmed ? "松手甩出惊喜色 ✦" : "下拉随混";
          if (cordArmed) foley.detent();
        }
      });

      function endCord(e) {
        if (!cordDragging) return;
        cordDragging = false;
        var moved = Math.hypot((e.clientX || cordStartX) - cordStartX, (e.clientY || cordStartY) - cordStartY);
        cordEl.classList.remove("is-armed");
        if (cordTipEl) cordTipEl.textContent = "下拉随混";
        if (cordArmed || moved < 6) {
          cordArmed = false;
          if (moved < 6) {
            /* Gentle click tug animation before firing */
            cordSpring.set([20, 0], true);
          }
          fireCordMix();
        } else {
          cordSpring.set([0, 0]);
        }
      }

      cordEl.addEventListener("pointerup", endCord);
      cordEl.addEventListener("pointercancel", function () {
        cordDragging = false;
        cordArmed = false;
        cordEl.classList.remove("is-armed");
        cordSpring.set([0, 0]);
      });
      cordEl.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          fireCordMix();
        }
      });
    }

    if (saveBtn) {
      saveBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (!state.isMixed) return;
        var label = currentLabel();
        var existing = null;
        for (var i = 0; i < savedPresets.length; i++) {
          if (savedPresets[i].color === state.blended && savedPresets[i].secondary === state.c2) {
            existing = savedPresets[i];
            break;
          }
        }
        if (!existing) {
          var preset = {
            id: "mix-" + Date.now().toString(36),
            isCustom: true,
            baseId: state.activeId,
            mixWithId: state.mixWithId,
            name: label,
            shortName: label,
            sub: "自定义混色 · " + state.blended.toUpperCase(),
            color: state.blended,
            c1: state.c1,
            secondary: state.c2,
            mixCount: state.mixCount
          };
          savedPresets.unshift(preset);
          if (savedPresets.length > 8) savedPresets.length = 8;
          state.customPresetId = preset.id;
          savePersisted();
      syncBowlUI();
          renderList();
        }
        foley.stamp();
        var old = saveBtn.textContent;
        saveBtn.textContent = "已存 ★";
        setTimeout(function () { saveBtn.textContent = old; }, 1400);
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        setTheme(state.activeId, false);
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        var tokens = buildPaletteTokens(state.c1, state.c2, state.blended);
        var css = buildCssSnippet(tokens, labelEl.textContent);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(css).catch(function () {});
        }
        foley.tap();
        var old = copyBtn.textContent;
        copyBtn.textContent = "已复制 ✓";
        setTimeout(function () { copyBtn.textContent = old; }, 1400);
      });
    }

    /* Initial paint — restore persisted mixed/theme state if available */
    if (persistedState && persistedState.isMixed && persistedState.blended) {
      state.activeId = persistedState.activeId || state.activeId;
      state.mixWithId = persistedState.mixWithId || null;
      state.customPresetId = persistedState.customPresetId || null;
      state.customMixName = persistedState.customMixName
        ? (persistedState.customMixName.length > 4 ? describePigmentHex(persistedState.c2 || persistedState.blended) : persistedState.customMixName)
        : null;
      state.isMixed = true;
      state.mixCount = persistedState.mixCount || 1;
      state.c1 = persistedState.c1 || state.c1;
      state.c2 = persistedState.c2 || state.c2;
      state.blended = persistedState.blended;
      drawOrb(state.c1, state.c2, state.blended, 2.2, 1, true);
      renderList();
      emitApply(false);
    } else if (persistedState && persistedState.activeId && findTheme(persistedState.activeId).id === persistedState.activeId) {
      setTheme(persistedState.activeId, false);
    } else {
      setTheme(state.activeId, true);
    }

    return {
      setTheme: setTheme,
      mixWith: mixWith,
      mixCustomColor: mixCustomColor,
      reset: function () { setTheme(state.activeId, false); },
      setOpen: setOpen,
      getState: function () { return Object.assign({}, state); },
      getPresets: function () { return savedPresets.slice(); }
    };
  }

  /* ==========================================================================
     27. Phase 4A Engineering Micro-Interaction Primitives
     ========================================================================== */
  var _wiredHold = new WeakMap();
  var _wiredRipple = new WeakMap();
  var _wiredFold = new WeakMap();
  var _wiredMorph = new WeakMap();

  function spawnInkRipple(el, clientX, clientY) {
    if (!el || isMotionMuted()) return;
    var rect = el.getBoundingClientRect();
    var x = typeof clientX === "number" ? clientX - rect.left : rect.width / 2;
    var y = typeof clientY === "number" ? clientY - rect.top : rect.height / 2;
    var dia = Math.max(rect.width, rect.height) * 2.2;
    var span = document.createElement("span");
    span.className = "dv-ink-ripple";
    span.style.width = dia.toFixed(0) + "px";
    span.style.height = dia.toFixed(0) + "px";
    span.style.left = x.toFixed(1) + "px";
    span.style.top = y.toFixed(1) + "px";
    el.appendChild(span);
    setTimeout(function () { if (span.parentNode) span.remove(); }, 560);
  }

  function bindInkRipple(root) {
    var scope = root || document;
    var list = scope.matches && scope.matches("[data-dv-ripple]")
      ? [scope]
      : Array.prototype.slice.call(scope.querySelectorAll("[data-dv-ripple]"));
    list.forEach(function (el) {
      if (_wiredRipple.has(el)) return;
      el.classList.add("dv-ripple-host");
      function onDown(e) {
        if (e.button !== undefined && e.button !== 0) return;
        spawnInkRipple(el, e.clientX, e.clientY);
      }
      el.addEventListener("pointerdown", onDown);
      _wiredRipple.set(el, {
        destroy: function () { el.removeEventListener("pointerdown", onDown); _wiredRipple.delete(el); }
      });
    });
  }

  /* Multi-stage Press Duration Engine (Tap 0~160ms | Charge 160~holdMs | Hold >= holdMs) */
  function initHoldAction(el, opts) {
    if (!el) return null;
    if (_wiredHold.has(el)) return _wiredHold.get(el);
    opts = opts || {};
    var holdMs = Number(opts.holdMs || el.getAttribute("data-dv-hold")) || 650;
    var tapThreshold = Number(opts.tapMs) || 160;

    el.classList.add("dv-hold-action");
    var svgNS = "http://www.w3.org/2000/svg";
    var ring = document.createElementNS(svgNS, "svg");
    ring.setAttribute("class", "dv-hold-ring");
    ring.setAttribute("aria-hidden", "true");
    var rectEl = document.createElementNS(svgNS, "rect");
    ring.appendChild(rectEl);
    el.appendChild(ring);

    var perimeter = 200;
    function syncRingGeometry() {
      var w = el.offsetWidth + 6;
      var h = el.offsetHeight + 6;
      var cs = getComputedStyle(el);
      var r = Math.min(h / 2, (parseFloat(cs.borderTopLeftRadius) || 10) + 2);
      ring.setAttribute("viewBox", "0 0 " + w + " " + h);
      rectEl.setAttribute("x", "1.5");
      rectEl.setAttribute("y", "1.5");
      rectEl.setAttribute("width", String(Math.max(4, w - 3)));
      rectEl.setAttribute("height", String(Math.max(4, h - 3)));
      rectEl.setAttribute("rx", String(r));
      rectEl.setAttribute("ry", String(r));
      perimeter = 2 * ((w - 3) + (h - 3) - 2 * r) + 2 * Math.PI * r;
      rectEl.style.strokeDasharray = perimeter.toFixed(1);
      rectEl.style.strokeDashoffset = perimeter.toFixed(1);
    }

    var active = false;
    var fired = false;
    var t0 = 0;
    var startX = 0, startY = 0;
    var rafId = 0;
    var pointerId = null;

    function setStage(stage, progress) {
      el.setAttribute("data-hold-stage", stage);
      if (typeof opts.onProgress === "function") opts.onProgress(progress, stage);
    }

    function resetHold() {
      cancelAnimationFrame(rafId);
      active = false;
      pointerId = null;
      el.removeAttribute("data-pressing");
      setStage("idle", 0);
      rectEl.style.strokeDashoffset = perimeter.toFixed(1);
    }

    function tick(now) {
      if (!active) return;
      var elapsed = now - t0;
      if (elapsed >= holdMs) {
        fired = true;
        active = false;
        el.removeAttribute("data-pressing");
        rectEl.style.strokeDashoffset = "0";
        setStage("triggered", 1);
        foley.stamp();
        if (typeof opts.onHold === "function") opts.onHold({ target: el });
        el.dispatchEvent(new CustomEvent("dv:hold", { bubbles: true }));
        setTimeout(function () {
          if (!active) resetHold();
        }, 420);
        return;
      }
      if (elapsed >= tapThreshold) {
        var frac = Math.min(1, (elapsed - tapThreshold) / Math.max(1, holdMs - tapThreshold));
        setStage("charging", frac);
        rectEl.style.strokeDashoffset = (perimeter * (1 - frac)).toFixed(1);
      }
      rafId = requestAnimationFrame(tick);
    }

    function startPress(x, y, pid) {
      syncRingGeometry();
      active = true;
      fired = false;
      startX = x;
      startY = y;
      pointerId = pid;
      t0 = performance.now();
      el.setAttribute("data-pressing", "true");
      spawnInkRipple(el, x, y);

      if (isMotionMuted()) {
        /* Reduced-motion / off: keep functional timing without rAF frames */
        setStage("charging", 0.5);
        rafId = setTimeout(function () {
          if (!active) return;
          fired = true;
          active = false;
          el.removeAttribute("data-pressing");
          setStage("triggered", 1);
          if (typeof opts.onHold === "function") opts.onHold({ target: el });
          el.dispatchEvent(new CustomEvent("dv:hold", { bubbles: true }));
          setTimeout(resetHold, 220);
        }, holdMs);
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    function finishPress(allowTap) {
      if (!active) return;
      var elapsed = performance.now() - t0;
      if (isMotionMuted()) clearTimeout(rafId);
      resetHold();
      if (allowTap && !fired && elapsed < holdMs) {
        foley.tap();
        if (typeof opts.onTap === "function") opts.onTap({ target: el });
        el.dispatchEvent(new CustomEvent("dv:tap", { bubbles: true }));
      }
    }

    function onPointerDown(e) {
      if (e.button !== 0 || el.disabled) return;
      if (el.setPointerCapture) {
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      }
      startPress(e.clientX, e.clientY, e.pointerId);
    }
    function onPointerMove(e) {
      if (!active || (pointerId !== null && e.pointerId !== pointerId)) return;
      if (Math.hypot(e.clientX - startX, e.clientY - startY) > 10) {
        finishPress(false);
      }
    }
    function onPointerUp(e) {
      if (pointerId !== null && e.pointerId !== pointerId) return;
      finishPress(true);
    }
    function onPointerCancel() { finishPress(false); }
    function onKeyDown(e) {
      if ((e.key === " " || e.key === "Enter") && !e.repeat && !active && !el.disabled) {
        e.preventDefault();
        var r = el.getBoundingClientRect();
        startPress(r.left + r.width / 2, r.top + r.height / 2, null);
      }
    }
    function onKeyUp(e) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        finishPress(true);
      }
    }

    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerCancel);
    el.addEventListener("keydown", onKeyDown);
    el.addEventListener("keyup", onKeyUp);

    var api = {
      reset: resetHold,
      destroy: function () {
        resetHold();
        el.removeEventListener("pointerdown", onPointerDown);
        el.removeEventListener("pointermove", onPointerMove);
        el.removeEventListener("pointerup", onPointerUp);
        el.removeEventListener("pointercancel", onPointerCancel);
        el.removeEventListener("keydown", onKeyDown);
        el.removeEventListener("keyup", onKeyUp);
        if (ring.parentNode) ring.remove();
        _wiredHold.delete(el);
      }
    };
    _wiredHold.set(el, api);
    return api;
  }

  /* Paper Corner Fold Border Morph */
  function initCornerFold(el, opts) {
    if (!el) return null;
    if (_wiredFold.has(el)) return _wiredFold.get(el);
    opts = opts || {};
    el.classList.add("dv-corner-fold");

    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "dv-corner-fold-btn";
    btn.setAttribute("aria-label", opts.ariaLabel || "折起或展开卡片纸角");
    btn.innerHTML = '<span class="dv-corner-fold-under"></span><span class="dv-corner-fold-flap"></span>';
    el.appendChild(btn);

    var folded = el.getAttribute("data-folded") === "true" || !!opts.folded;
    function setFolded(next, silent) {
      folded = !!next;
      el.setAttribute("data-folded", folded ? "true" : "false");
      btn.setAttribute("aria-pressed", folded ? "true" : "false");
      if (!silent) {
        foley.paper();
        if (typeof opts.onChange === "function") opts.onChange(folded);
        el.dispatchEvent(new CustomEvent("dv:fold", { bubbles: true, detail: { folded: folded } }));
      }
    }
    setFolded(folded, true);

    function onClick(e) {
      e.stopPropagation();
      setFolded(!folded, false);
    }
    btn.addEventListener("click", onClick);

    var api = {
      setFolded: function (v) { setFolded(v, false); },
      isFolded: function () { return folded; },
      destroy: function () {
        btn.removeEventListener("click", onClick);
        if (btn.parentNode) btn.remove();
        _wiredFold.delete(el);
      }
    };
    _wiredFold.set(el, api);
    return api;
  }

  /* 4 Continuous Morph SVG Icons (menu | lock | bookmark | plane) */
  var MORPH_SVGS = {
    menu:
      '<svg class="dv-morph-svg dv-morph-svg--menu" viewBox="0 0 24 24" aria-hidden="true">' +
        '<line class="m-top" x1="4" y1="7" x2="20" y2="7"/>' +
        '<line class="m-mid" x1="4" y1="12" x2="20" y2="12"/>' +
        '<line class="m-bot" x1="4" y1="17" x2="20" y2="17"/>' +
      '</svg>',
    lock:
      '<svg class="dv-morph-svg dv-morph-svg--lock" viewBox="0 0 24 24" aria-hidden="true">' +
        '<path class="l-shackle" d="M8 10V7.5a4 4 0 0 1 8 0V10"/>' +
        '<rect class="l-body" x="5.5" y="10" width="13" height="10" rx="2.5"/>' +
        '<circle cx="12" cy="15" r="1.2" fill="currentColor" stroke="none"/>' +
      '</svg>',
    bookmark:
      '<svg class="dv-morph-svg dv-morph-svg--bookmark" viewBox="0 0 24 24" aria-hidden="true">' +
        '<path class="bm-ribbon" d="M6.5 4.5h11a1 1 0 0 1 1 1v14.8l-6.5-4.1-6.5 4.1V5.5a1 1 0 0 1 1-1z"/>' +
      '</svg>',
    plane:
      '<svg class="dv-morph-svg dv-morph-svg--plane" viewBox="0 0 24 24" aria-hidden="true">' +
        '<g class="p-craft">' +
          '<path d="M21 3 10.5 13.5"/>' +
          '<path d="M21 3 14.5 21 10.5 13.5 3 9.5 21 3z"/>' +
        '</g>' +
      '</svg>'
  };

  function initMorphIcon(el, opts) {
    if (!el) return null;
    if (_wiredMorph.has(el)) return _wiredMorph.get(el);
    opts = opts || {};
    var kind = opts.kind || el.getAttribute("data-dv-morph-icon") || "menu";
    if (!MORPH_SVGS[kind]) kind = "menu";

    el.classList.add("dv-morph-btn");
    var slot = el.querySelector("[data-morph-slot]");
    if (slot) {
      slot.innerHTML = MORPH_SVGS[kind];
    } else if (!el.querySelector(".dv-morph-svg")) {
      el.insertAdjacentHTML("afterbegin", MORPH_SVGS[kind]);
    }

    var cycles = {
      menu: ["menu", "back", "close"],
      lock: ["unlocked", "locked"],
      bookmark: ["idle", "saved"],
      plane: ["idle", "flying"]
    };
    var seq = cycles[kind];
    var cur = el.getAttribute("data-morph-state") || seq[0];
    el.setAttribute("data-morph-state", cur);

    function setState(next, silent) {
      cur = next;
      el.setAttribute("data-morph-state", cur);
      if (!silent) {
        if (kind === "lock") foley.detent();
        else if (kind === "bookmark") foley.droplet();
        else if (kind === "plane") foley.paper();
        else foley.tap();
        if (typeof opts.onChange === "function") opts.onChange(cur);
        el.dispatchEvent(new CustomEvent("dv:morph", { bubbles: true, detail: { kind: kind, state: cur } }));
      }
      if (kind === "plane" && cur === "flying") {
        setTimeout(function () {
          cur = "idle";
          el.setAttribute("data-morph-state", "idle");
        }, isMotionMuted() ? 60 : 700);
      }
    }

    function onClick() {
      if (opts.autoCycle === false) return;
      if (kind === "plane") {
        if (cur === "flying") return;
        setState("flying", false);
        return;
      }
      var idx = seq.indexOf(cur);
      setState(seq[(idx + 1) % seq.length], false);
    }
    el.addEventListener("click", onClick);

    var api = {
      setState: function (s) { setState(s, false); },
      getState: function () { return cur; },
      destroy: function () {
        el.removeEventListener("click", onClick);
        _wiredMorph.delete(el);
      }
    };
    _wiredMorph.set(el, api);
    return api;
  }

  /* ==========================================================================
     28. Phase 4B: Zero-Reflow Micro-Type, Rinse Cup Reset & Eyedropper Mix
     ========================================================================== */
  var _wiredDigits = new WeakMap();
  var _wiredSlot = new WeakMap();
  var _wiredRinse = new WeakMap();

  /* Zero-Reflow Tabular Digit Roll */
  function initDigitRoll(el, opts) {
    if (!el) return null;
    if (_wiredDigits.has(el)) return _wiredDigits.get(el);
    opts = opts || {};
    el.classList.add("dv-digit-roll");

    var initial = opts.value !== undefined ? Number(opts.value) : (parseInt(el.textContent, 10) || 0);
    var cols = [];
    var curVal = null;

    function buildCol(d) {
      var col = document.createElement("span");
      col.className = "dv-digit-col";
      var strip = document.createElement("span");
      strip.className = "dv-digit-strip";
      for (var i = 0; i <= 9; i++) {
        var s = document.createElement("span");
        s.textContent = String(i);
        strip.appendChild(s);
      }
      col.appendChild(strip);
      var sp = createSpring([d], function (v) {
        strip.style.transform = "translate3d(0," + (-v[0] * 10).toFixed(3) + "%,0)";
      }, { k: 340, c: 24 });
      strip.style.transform = "translate3d(0," + (-d * 10) + "%,0)";
      return { col: col, strip: strip, spring: sp, digit: d };
    }

    function setValue(nextVal, silent) {
      var n = Math.max(0, Math.round(Number(nextVal) || 0));
      if (n === curVal) return;
      curVal = n;
      var str = String(n);
      while (cols.length < str.length) {
        var c = buildCol(0);
        el.insertBefore(c.col, cols.length ? cols[0].col : null);
        cols.unshift(c);
      }
      while (cols.length > str.length) {
        var removed = cols.shift();
        if (removed && removed.col.parentNode) removed.col.remove();
      }
      for (var i = 0; i < str.length; i++) {
        var target = parseInt(str.charAt(i), 10) || 0;
        cols[i].digit = target;
        if (silent || isMotionMuted()) {
          cols[i].spring.set([target], true);
        } else {
          cols[i].spring.set([target]);
        }
      }
    }

    el.textContent = "";
    setValue(initial, true);

    var api = {
      setValue: function (v) { setValue(v, false); },
      getValue: function () { return curVal; },
      destroy: function () { _wiredDigits.delete(el); }
    };
    _wiredDigits.set(el, api);
    return api;
  }

  /* Zero-Reflow Dual-Slot Label Flip (supports CJK / Latin seamlessly) */
  function initSlotLabel(el, opts) {
    if (!el) return null;
    if (_wiredSlot.has(el)) return _wiredSlot.get(el);
    opts = opts || {};
    el.classList.add("dv-slot-label");
    var curText = opts.text !== undefined ? String(opts.text) : String(el.textContent || "").trim();
    el.textContent = "";

    var slotA = document.createElement("span");
    var slotB = document.createElement("span");
    slotA.textContent = curText;
    slotB.style.opacity = "0";
    slotB.style.transform = "translate3d(0,110%,0)";
    el.appendChild(slotA);
    el.appendChild(slotB);

    var activeSlot = slotA;
    var idleSlot = slotB;
    var animDir = 1;

    var sp = createSpring([1], function (v) {
      var p = v[0];
      var outY = -p * 110 * animDir;
      var inY = (1 - p) * 110 * animDir;
      idleSlot.style.transform = "translate3d(0," + outY.toFixed(1) + "%,0)";
      idleSlot.style.opacity = Math.max(0, 1 - p * 1.4).toFixed(3);
      activeSlot.style.transform = "translate3d(0," + inY.toFixed(1) + "%,0)";
      activeSlot.style.opacity = Math.min(1, p * 1.35).toFixed(3);
    }, { k: 340, c: 24 });

    function setText(nextText, dir) {
      var next = String(nextText == null ? "" : nextText);
      if (next === curText) return;
      curText = next;
      animDir = dir === -1 ? -1 : 1;
      var prev = activeSlot;
      activeSlot = idleSlot;
      idleSlot = prev;
      activeSlot.textContent = next;
      if (isMotionMuted()) {
        idleSlot.style.opacity = "0";
        activeSlot.style.opacity = "1";
        activeSlot.style.transform = "translate3d(0,0,0)";
        return;
      }
      sp.set([0], true);
      sp.set([1]);
    }

    var api = {
      setText: setText,
      getText: function () { return curText; },
      destroy: function () { _wiredSlot.delete(el); }
    };
    _wiredSlot.set(el, api);
    return api;
  }

  /* Rinse Brush Water Cup Reset Button (1D Spring Wave + Ink Cloud Clear) */
  function initRinseReset(el, opts) {
    if (!el) return null;
    if (_wiredRinse.has(el)) return _wiredRinse.get(el);
    opts = opts || {};
    el.classList.add("dv-rinse-btn");
    el.type = el.type || "button";
    el.setAttribute("aria-label", opts.ariaLabel || "洗笔水杯 · 清空全部筛选");
    el.title = opts.title || "洗笔水杯 · 点此清空全部筛选";
    el.innerHTML = '<canvas class="dv-rinse-canvas" width="56" height="56" aria-hidden="true"></canvas>';

    var canvas = el.querySelector("canvas");
    var ctx = canvas.getContext("2d");
    var N = 12;
    var h = new Float32Array(N);
    var v = new Float32Array(N);
    var cloudAlpha = 0;
    var cloudColor = { r: 73, g: 150, b: 202 };
    var rafId = 0;

    function getWaterColors() {
      var cs = getComputedStyle(document.documentElement);
      var accent = (cs.getPropertyValue("--dv-accent") || "#4996CA").trim();
      var rgb = accent.charAt(0) === "#" ? hexToRgb(accent) : { r: 73, g: 150, b: 202 };
      return rgb;
    }

    function drawCup() {
      var w = 56, ch = 56, cx = 28, cy = 28, rad = 25;
      ctx.clearRect(0, 0, w, ch);
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.clip();

      var baseRgb = getWaterColors();
      var waterY = 30;
      ctx.beginPath();
      ctx.moveTo(0, ch);
      for (var i = 0; i < N; i++) {
        var x = (i / (N - 1)) * w;
        var y = waterY + h[i];
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, ch);
      ctx.closePath();

      var waterGrad = ctx.createLinearGradient(0, waterY - 6, 0, ch);
      waterGrad.addColorStop(0, "rgba(" + baseRgb.r + "," + baseRgb.g + "," + baseRgb.b + ",0.34)");
      waterGrad.addColorStop(1, "rgba(" + baseRgb.r + "," + baseRgb.g + "," + baseRgb.b + ",0.62)");
      ctx.fillStyle = waterGrad;
      ctx.fill();

      /* Ink cloud bloom when rinsing */
      if (cloudAlpha > 0.01) {
        var cg = ctx.createRadialGradient(cx, waterY + 6, 2, cx, waterY + 8, 22);
        cg.addColorStop(0, "rgba(" + cloudColor.r + "," + cloudColor.g + "," + cloudColor.b + "," + (cloudAlpha * 0.78).toFixed(3) + ")");
        cg.addColorStop(1, "rgba(" + cloudColor.r + "," + cloudColor.g + "," + cloudColor.b + ",0)");
        ctx.fillStyle = cg;
        ctx.fillRect(0, 0, w, ch);
      }

      /* Surface meniscus highlight */
      ctx.beginPath();
      for (var j = 0; j < N; j++) {
        var sx = (j / (N - 1)) * w;
        var sy = waterY + h[j];
        if (j === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = "rgba(255,255,255,0.72)";
      ctx.lineWidth = 1.6;
      ctx.stroke();

      /* Glass rim highlight */
      ctx.beginPath();
      ctx.arc(20, 17, 7, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.16)";
      ctx.fill();

      ctx.restore();
    }

    function step() {
      var energy = cloudAlpha;
      for (var i = 0; i < N; i++) {
        var force = -0.18 * h[i];
        if (i > 0) force += 0.22 * (h[i - 1] - h[i]);
        if (i < N - 1) force += 0.22 * (h[i + 1] - h[i]);
        v[i] = (v[i] + force) * 0.9;
      }
      for (var j = 0; j < N; j++) {
        h[j] += v[j];
        energy += Math.abs(h[j]) + Math.abs(v[j]);
      }
      if (cloudAlpha > 0) cloudAlpha = Math.max(0, cloudAlpha - 0.022);
      drawCup();
      if (energy > 0.04) {
        rafId = requestAnimationFrame(step);
      } else {
        rafId = 0;
      }
    }

    function wake() {
      if (!rafId && !isMotionMuted()) rafId = requestAnimationFrame(step);
    }

    function splash(strength, hex) {
      if (hex && hex.charAt(0) === "#") cloudColor = hexToRgb(hex);
      else cloudColor = getWaterColors();
      var mid = Math.floor(N / 2);
      v[mid] += strength;
      if (mid > 0) v[mid - 1] += strength * 0.55;
      if (mid < N - 1) v[mid + 1] += strength * 0.55;
      if (strength > 2.5) cloudAlpha = 1;
      if (isMotionMuted()) {
        drawCup();
        return;
      }
      wake();
    }

    function spawnFallingDrops(colors) {
      if (isMotionMuted()) return;
      var rect = el.getBoundingClientRect();
      var tx = rect.left + rect.width / 2;
      var ty = rect.top + rect.height / 2;
      var palette = Array.isArray(colors) && colors.length ? colors : ["#4996CA", "#FEA182", "#5F8D6B"];
      palette.slice(0, 3).forEach(function (col, idx) {
        var dot = document.createElement("span");
        dot.className = "dv-rinse-drop";
        dot.style.background = col;
        var sx = tx + (idx - 1) * 16;
        var sy = ty - 28 - idx * 6;
        dot.style.left = sx.toFixed(1) + "px";
        dot.style.top = sy.toFixed(1) + "px";
        document.body.appendChild(dot);
        var t0 = performance.now() + idx * 55;
        var dur = 240;
        function fall(now) {
          if (now < t0) { requestAnimationFrame(fall); return; }
          var p = Math.min(1, (now - t0) / dur);
          var ease = p * p;
          dot.style.transform = "translate3d(" + ((tx - sx) * ease).toFixed(1) + "px," + ((ty - sy) * ease).toFixed(1) + "px,0) scale(" + (1 - p * 0.4).toFixed(2) + ")";
          dot.style.opacity = (1 - p * 0.6).toFixed(2);
          if (p < 1) requestAnimationFrame(fall);
          else {
            dot.remove();
            if (idx === 0) splash(6.2, col);
          }
        }
        requestAnimationFrame(fall);
      });
    }

    function onEnter() { splash(1.8); }
    function onClick() {
      foley.droplet();
      var dropColors = typeof opts.getColors === "function" ? opts.getColors() : null;
      spawnFallingDrops(dropColors);
      if (isMotionMuted()) splash(4.5);
      if (typeof opts.onReset === "function") opts.onReset();
      el.dispatchEvent(new CustomEvent("dv:rinse", { bubbles: true }));
    }

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("click", onClick);
    drawCup();

    var api = {
      setDirty: function (dirty) {
        el.classList.toggle("is-dirty", !!dirty);
        if (dirty) splash(1.6);
      },
      rinse: onClick,
      destroy: function () {
        cancelAnimationFrame(rafId);
        el.removeEventListener("pointerenter", onEnter);
        el.removeEventListener("click", onClick);
        _wiredRinse.delete(el);
      }
    };
    _wiredRinse.set(el, api);
    return api;
  }

  /* Eyedropper Pigment Mix: Pick any [data-dv-pigment] card & fly orb into topbar mixer */
  function initEyedropperMix(mixerApi, opts) {
    if (!mixerApi || typeof mixerApi.mixCustomColor !== "function") return null;
    opts = opts || {};
    var selector = opts.selector || "[data-dv-pigment]";
    var active = false;

    var hud = document.createElement("div");
    hud.className = "dv-eyedropper-hud";
    hud.innerHTML =
      '<span class="dv-eyedropper-dot" data-eye-dot></span>' +
      '<span data-eye-text>画笔蘸色中：点击任意风格卡片蘸取主色</span>' +
      '<button type="button" class="dv-eyedropper-cancel" data-eye-cancel>Esc 取消</button>';
    document.body.appendChild(hud);

    var cursorEl = document.createElement("div");
    cursorEl.className = "dv-eyedropper-cursor";
    cursorEl.innerHTML =
      '<span class="dv-eyedropper-cursor-tip" data-cur-tip></span>' +
      '<svg class="dv-eyedropper-cursor-brush" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M18.4 3.6a2.1 2.1 0 0 1 3 3L11.5 16.5l-4.2 1.2 1.2-4.2L18.4 3.6z" fill="#fff" stroke="#222"/>' +
        '<path d="M15.6 6.4l2 2" stroke="#222"/>' +
        '<path d="M7.3 17.7c-1.5.4-2.8 1.5-3.3 2.8 1.6.1 3.4-.4 4.4-1.5" fill="var(--dv-accent)" stroke="#222"/>' +
      '</svg>';
    document.body.appendChild(cursorEl);

    var dotEl = hud.querySelector("[data-eye-dot]");
    var textEl = hud.querySelector("[data-eye-text]");
    var cancelBtn = hud.querySelector("[data-eye-cancel]");
    var curTipEl = cursorEl.querySelector("[data-cur-tip]");

    function setActive(next) {
      active = !!next;
      document.body.classList.toggle("dv-eyedropper-active", active);
      hud.classList.toggle("is-open", active);
      cursorEl.classList.toggle("is-visible", active);
      if (active) {
        textEl.textContent = "画笔蘸色中：点击任意风格卡片蘸取主色";
      } else {
        cursorEl.classList.remove("is-picking");
        /* Clear HUD text/dot so no stale eyedropper state lingers in the DOM
           (visible on reopen / screen-reader) after exit or refresh. */
        textEl.textContent = "";
        dotEl.style.background = "";
        curTipEl.style.background = "";
      }
    }

    function onPointerMove(e) {
      if (!active) return;
      cursorEl.style.transform = "translate3d(" + e.clientX.toFixed(1) + "px," + e.clientY.toFixed(1) + "px,0)";
      var card = e.target && e.target.closest ? e.target.closest(selector) : null;
      if (card) {
        var col = card.getAttribute("data-dv-pigment");
        if (col) {
          var zhColor = describePigmentHex(col);
          dotEl.style.background = col;
          curTipEl.style.background = col;
          cursorEl.classList.add("is-picking");
          textEl.textContent = "蘸取「" + zhColor + "」(" + col.toUpperCase() + ")";
        }
      } else {
        cursorEl.classList.remove("is-picking");
      }
    }

    function onClickCapture(e) {
      if (!active) return;
      if (hud.contains(e.target)) return;
      var card = e.target && e.target.closest ? e.target.closest(selector) : null;
      if (!card) {
        setActive(false);
        return;
      }
      e.preventDefault();
      e.stopPropagation();
      var col = card.getAttribute("data-dv-pigment");
      setActive(false);
      if (col) {
        mixerApi.mixCustomColor(col, describePigmentHex(col), { x: e.clientX, y: e.clientY });
      }
    }

    function onKeyDown(e) {
      if (!active || e.key !== "Escape") return;
      /* Capture phase + stopPropagation: Esc must exit eyedropper mode even
         when focus sits in the mixer/search and other Esc handlers exist. */
      e.preventDefault();
      e.stopPropagation();
      setActive(false);
    }

    /* pointerdown (not click) so the cancel button responds before any
       capture-phase click handling or overlay can swallow the tap. */
    cancelBtn.addEventListener("pointerdown", function (e) {
      e.preventDefault();
      e.stopPropagation();
      setActive(false);
    });
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("click", onClickCapture, true);
    document.addEventListener("keydown", onKeyDown, true);

    return {
      start: function () { setActive(true); },
      stop: function () { setActive(false); },
      isActive: function () { return active; },
      destroy: function () {
        setActive(false);
        document.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("click", onClickCapture, true);
        document.removeEventListener("keydown", onKeyDown, true);
        if (hud.parentNode) hud.remove();
        if (cursorEl.parentNode) cursorEl.remove();
      }
    };
  }

  /* ==========================================================================
     29. Phase 4C: Masking Tape Peel, Ink Stamp, Selection Highlighter & Topbar
     ========================================================================== */
  var _wiredPeel = new WeakMap();
  var _wiredStamp = new WeakMap();

  /* 1. Masking Tape Peel Reveal — Physical 2D Fold-Back & Torn Fiber Flecks */
  function initPeelReveal(el, opts) {
    if (!el) return null;
    if (_wiredPeel.has(el)) return _wiredPeel.get(el);
    opts = opts || {};
    var label = opts.label || el.getAttribute("data-peel-label") || "向右撕开美纹纸胶带 →";
    var secretHtml = el.innerHTML;

    el.classList.add("dv-peel-wrap");
    el.innerHTML =
      '<div class="dv-peel-stage">' +
        '<div class="dv-peel-secret">' + secretHtml + '</div>' +
        '<div class="dv-peel-residue" aria-hidden="true"></div>' +
        '<div class="dv-peel-stub" aria-hidden="true"></div>' +
        '<div class="dv-peel-tape" role="button" tabindex="0" aria-label="' + label + '">' +
          '<span class="dv-peel-tab" aria-hidden="true"></span>' +
          '<span class="dv-peel-label">' + label + '</span>' +
          '<span class="dv-peel-right" aria-hidden="true">' +
            '<span class="dv-peel-hint-chip">52%</span>' +
            '<span class="dv-peel-arrow">⇢</span>' +
          '</span>' +
        '</div>' +
        '<div class="dv-peel-shadow" aria-hidden="true"></div>' +
        '<div class="dv-peel-flap" aria-hidden="true"><span class="dv-peel-flap-crease"></span></div>' +
        '<button type="button" class="dv-peel-reapply">重新贴上</button>' +
      '</div>';

    var secret = el.querySelector(".dv-peel-secret");
    var tape = el.querySelector(".dv-peel-tape");
    var hintChip = el.querySelector(".dv-peel-hint-chip");
    var shadow = el.querySelector(".dv-peel-shadow");
    var flap = el.querySelector(".dv-peel-flap");
    var reapplyBtn = el.querySelector(".dv-peel-reapply");

    var peeled = false;
    var dragging = false;
    var startX = 0;
    var startY = 0;
    var width = 260;
    var curFrac = 0;
    var curSkew = 0;
    var lastTickBucket = 0;

    function spawnFiberFlecks() {
      if (isMotionMuted()) return;
      var r = el.getBoundingClientRect();
      for (var i = 0; i < 4; i++) {
        (function (idx) {
          var fleck = document.createElement("span");
          fleck.className = "dv-peel-fleck";
          var w = 3 + Math.random() * 4;
          var h = 2 + Math.random() * 2.5;
          var x0 = r.left + r.width * (0.58 + idx * 0.1);
          var y0 = r.top + r.height * (0.2 + Math.random() * 0.6);
          fleck.style.width = w.toFixed(1) + "px";
          fleck.style.height = h.toFixed(1) + "px";
          fleck.style.left = x0.toFixed(1) + "px";
          fleck.style.top = y0.toFixed(1) + "px";
          document.body.appendChild(fleck);
          var dx = 22 + Math.random() * 34;
          var dy = 12 + Math.random() * 26;
          var rot = (Math.random() - 0.5) * 160;
          var anim = fleck.animate([
            { transform: "translate3d(0,0,0) rotate(0deg)", opacity: 0.92 },
            { transform: "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0) rotate(" + rot.toFixed(1) + "deg)", opacity: 0 }
          ], { duration: 420 + idx * 55, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "forwards" });
          anim.onfinish = function () { if (fleck.parentNode) fleck.parentNode.removeChild(fleck); };
        })(i);
      }
    }

    function renderPeel(p, skew) {
      var clamped = Math.max(0, Math.min(1.18, p));
      var pVis = Math.min(1, clamped);
      var skewAmt = Math.max(-1, Math.min(1, skew));

      /* Progressive secret unblur so peeking halfway reveals a soft glimpse */
      var blurPx = Math.max(0, (1 - pVis * 1.15) * 3.5);
      secret.style.filter = blurPx > 0.08 ? "blur(" + blurPx.toFixed(2) + "px)" : "none";
      secret.style.opacity = (0.45 + 0.55 * pVis).toFixed(3);

      /* Angled tear crease polygon: pulling up/down leads top/bottom corner ahead */
      var tiltPct = skewAmt * 7.5 * Math.sin(Math.min(1, pVis) * Math.PI);
      var topPct = Math.max(0, Math.min(100, pVis * 100 + tiltPct));
      var botPct = Math.max(0, Math.min(100, pVis * 100 - tiltPct));
      if (pVis <= 0.004) {
        tape.style.clipPath = "";
      } else {
        tape.style.clipPath =
          "polygon(" + topPct.toFixed(2) + "% 0%, 100% 0%, 98.8% 14%, 100% 30%, 98.6% 50%, 100% 72%, 98.9% 100%, " +
          botPct.toFixed(2) + "% 100%)";
      }
      tape.style.opacity = pVis > 0.88 ? Math.max(0, (1 - pVis) / 0.12).toFixed(3) : "1";

      /* 3D folded-back adhesive flap + dynamic cast shadow ahead of the fold */
      var flapActive = clamped > 0.015 && clamped < 1.15;
      var creaseX = clamped * width;
      var flapW = Math.min(clamped * width * 0.88, width * 0.54);
      var flyAlpha = clamped > 0.92 ? Math.max(0, 1 - (clamped - 0.92) / 0.24) : 1;
      var rotDeg = skewAmt * 6.5 + (clamped > 0.85 ? (clamped - 0.85) * 42 : 0);
      var liftY = skewAmt * 5 - Math.sin(pVis * Math.PI) * 3;

      flap.style.opacity = flapActive ? flyAlpha.toFixed(3) : "0";
      flap.style.width = flapW.toFixed(1) + "px";
      flap.style.transform =
        "translate3d(" + creaseX.toFixed(1) + "px," + liftY.toFixed(1) + "px,0) rotate(" + rotDeg.toFixed(2) + "deg)";

      shadow.style.opacity = (pVis > 0.02 && pVis < 0.94) ? (Math.sin(pVis * Math.PI) * 0.95).toFixed(3) : "0";
      shadow.style.transform =
        "translate3d(" + (creaseX + Math.min(flapW * 0.35, 22)).toFixed(1) + "px,0,0) scaleX(" + (0.7 + pVis * 0.8).toFixed(2) + ")";

      el.classList.toggle("is-armed", dragging && pVis >= 0.52);
      if (hintChip) {
        if (dragging && pVis > 0.04) {
          hintChip.textContent = pVis >= 0.52 ? "松手撕下" : Math.round(pVis * 100) + "%";
        } else {
          hintChip.textContent = "拉起撕开";
        }
      }
    }

    var peelSpring = createSpring([0, 0], function (v) {
      renderPeel(v[0], v[1]);
    }, { k: 310, c: 21 });

    renderPeel(0, 0);

    function setPeeled(next, silent) {
      peeled = !!next;
      el.classList.toggle("is-peeled", peeled);
      el.classList.remove("is-armed");
      if (isMotionMuted() || silent) {
        peelSpring.set([peeled ? 1.16 : 0, 0], true);
      } else {
        peelSpring.set([peeled ? 1.16 : 0, peeled ? (curSkew || 0.28) : 0]);
        if (peeled) {
          foley.paper();
          spawnFiberFlecks();
        } else {
          foley.tap();
        }
      }
      if (!silent) {
        if (typeof opts.onChange === "function") opts.onChange(peeled);
        el.dispatchEvent(new CustomEvent("dv:peel", { bubbles: true, detail: { peeled: peeled } }));
      }
    }

    function onDown(e) {
      if (peeled || (e.button !== undefined && e.button !== 0)) return;
      dragging = true;
      var rect = el.getBoundingClientRect();
      width = Math.max(100, rect.width);
      startX = e.clientX;
      startY = e.clientY;
      curFrac = 0.05;
      curSkew = 0;
      lastTickBucket = 0;
      peelSpring.set([curFrac, 0], true);
      if (tape.setPointerCapture) {
        try { tape.setPointerCapture(e.pointerId); } catch (_) {}
      }
    }

    function onMove(e) {
      if (!dragging) return;
      var dx = Math.max(0, e.clientX - startX);
      var dy = e.clientY - startY;
      curFrac = Math.min(1.02, 0.05 + dx / (width * 0.82));
      curSkew = Math.max(-1, Math.min(1, dy / 46));
      peelSpring.set([curFrac, curSkew], true);

      var bucket = Math.floor(curFrac * 9);
      if (bucket > lastTickBucket && bucket <= 8) {
        lastTickBucket = bucket;
        foley.detent();
      }
    }

    function onUp(e) {
      if (!dragging) return;
      dragging = false;
      var dx = Math.abs(e.clientX - startX);
      if (dx < 6 || curFrac >= 0.52) {
        setPeeled(true, false);
      } else {
        curSkew = 0;
        setPeeled(false, false);
      }
    }

    tape.addEventListener("pointerdown", onDown);
    tape.addEventListener("pointermove", onMove);
    tape.addEventListener("pointerup", onUp);
    tape.addEventListener("pointercancel", function () { if (dragging) { dragging = false; curSkew = 0; setPeeled(false, false); } });
    tape.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setPeeled(true, false);
      }
    });
    reapplyBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      curSkew = 0;
      setPeeled(false, false);
    });

    var api = {
      setPeeled: function (v) { setPeeled(v, false); },
      isPeeled: function () { return peeled; },
      destroy: function () { _wiredPeel.delete(el); }
    };
    _wiredPeel.set(el, api);
    return api;
  }

  /* 2. Vermilion / Gouache Ink Stamp Action (Tap = stamp, Hold >= 600ms = grand stamp) */
  function initInkStampAction(el, opts) {
    if (!el) return null;
    if (_wiredStamp.has(el)) return _wiredStamp.get(el);
    opts = opts || {};
    var stampText = opts.text || el.getAttribute("data-stamp-text") || "已赞";
    var grandText = opts.grandText || el.getAttribute("data-stamp-grand") || "★ 精选";

    el.classList.add("dv-stamp-btn");
    var mark = document.createElement("span");
    mark.className = "dv-stamp-mark";
    mark.textContent = stampText;
    el.appendChild(mark);

    var state = "none"; /* "none" | "stamped" | "grand" */

    function spawnSplatter() {
      if (isMotionMuted()) return;
      var r = el.getBoundingClientRect();
      var cx = r.left + r.width * 0.72;
      var cy = r.top + r.height * 0.5;
      var cs = getComputedStyle(document.documentElement);
      var col = (cs.getPropertyValue("--dv-accent") || "#4996CA").trim();
      for (var i = 0; i < 4; i++) {
        (function (idx) {
          var dot = document.createElement("span");
          dot.className = "dv-mixer-droplet";
          var sz = 3 + Math.random() * 2.5;
          dot.style.width = sz + "px";
          dot.style.height = sz + "px";
          dot.style.left = cx + "px";
          dot.style.top = cy + "px";
          dot.style.background = col;
          document.body.appendChild(dot);
          var ang = (Math.PI * 2 * idx) / 4 + (Math.random() - 0.5) * 0.6;
          var dist = 14 + Math.random() * 14;
          var vx = Math.cos(ang) * dist;
          var vy = Math.sin(ang) * dist - 6;
          var t0 = performance.now();
          function step(now) {
            var p = Math.min(1, (now - t0) / 420);
            var ease = 1 - Math.pow(1 - p, 3);
            dot.style.transform = "translate3d(" + (vx * ease).toFixed(1) + "px," + (vy * ease + p * p * 10).toFixed(1) + "px,0) scale(" + (1 - p * 0.6).toFixed(2) + ")";
            dot.style.opacity = (1 - p).toFixed(3);
            if (p < 1) requestAnimationFrame(step);
            else dot.remove();
          }
          requestAnimationFrame(step);
        })(i);
      }
    }

    function applyState(next) {
      state = next;
      var rot = (Math.random() * 10 - 5).toFixed(1) + "deg";
      mark.style.setProperty("--stamp-rot", rot);
      if (state === "none") {
        el.removeAttribute("data-stamped");
        foley.paper();
      } else if (state === "grand") {
        mark.textContent = grandText;
        el.setAttribute("data-stamped", "grand");
        foley.stamp();
        spawnSplatter();
      } else {
        mark.textContent = stampText;
        el.setAttribute("data-stamped", "true");
        foley.stamp();
        spawnSplatter();
      }
      if (typeof opts.onChange === "function") opts.onChange(state);
      el.dispatchEvent(new CustomEvent("dv:stamp", { bubbles: true, detail: { state: state } }));
    }

    initHoldAction(el, {
      holdMs: 600,
      onTap: function () {
        applyState(state === "none" ? "stamped" : "none");
      },
      onHold: function () {
        applyState("grand");
      }
    });

    var api = {
      setState: applyState,
      getState: function () { return state; },
      destroy: function () { _wiredStamp.delete(el); }
    };
    _wiredStamp.set(el, api);
    return api;
  }

  /* 3. Selection Gouache Highlighter Toolbar */
  function initSelectionHighlighter(root, opts) {
    if (!root) return null;
    opts = opts || {};
    var swatches = opts.colors || [
      { name: "空色", bg: "rgba(73, 150, 202, 0.28)", dot: "#4996CA" },
      { name: "珊瑚", bg: "rgba(254, 161, 130, 0.34)", dot: "#FEA182" },
      { name: "抹茶", bg: "rgba(95, 141, 107, 0.30)", dot: "#5F8D6B" }
    ];

    var bar = document.createElement("div");
    bar.className = "dv-hl-bar";
    bar.setAttribute("role", "toolbar");
    bar.setAttribute("aria-label", "划选文字荧光笔");
    swatches.forEach(function (sw) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "dv-hl-swatch";
      b.style.background = sw.dot;
      b.title = "用" + sw.name + "荧光笔划亮";
      b.addEventListener("pointerdown", function (e) { e.preventDefault(); });
      b.addEventListener("click", function () {
        applyHighlight(sw.bg);
      });
      bar.appendChild(b);
    });

    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "dv-hl-copy";
    copyBtn.textContent = "摘录";
    copyBtn.addEventListener("pointerdown", function (e) { e.preventDefault(); });
    copyBtn.addEventListener("click", function () {
      var sel = window.getSelection();
      var txt = sel ? sel.toString().trim() : "";
      if (txt && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).catch(function () {});
      }
      foley.tap();
      copyBtn.textContent = "已复制 ✓";
      setTimeout(function () { copyBtn.textContent = "摘录"; hideBar(); }, 900);
    });
    bar.appendChild(copyBtn);
    document.body.appendChild(bar);

    var savedRange = null;

    function hideBar() {
      bar.classList.remove("is-open");
      savedRange = null;
    }

    function applyHighlight(bg) {
      if (!savedRange) return;
      try {
        var mark = document.createElement("mark");
        mark.className = "dv-hl-mark";
        mark.style.background = bg;
        mark.title = "点击清除这条荧光笔高亮";
        savedRange.surroundContents(mark);
        foley.paper();
      } catch (_) {
        /* Cross-node selection fallback: wrap cleanly or copy */
        foley.tap();
      }
      var sel = window.getSelection();
      if (sel) sel.removeAllRanges();
      hideBar();
    }

    function checkSelection() {
      var sel = window.getSelection();
      if (!sel || sel.isCollapsed || !sel.rangeCount) {
        hideBar();
        return;
      }
      var text = sel.toString().trim();
      if (text.length < 2) { hideBar(); return; }
      var range = sel.getRangeAt(0);
      if (!root.contains(range.commonAncestorContainer)) {
        hideBar();
        return;
      }
      savedRange = range.cloneRange();
      var rect = range.getBoundingClientRect();
      bar.style.left = Math.max(70, Math.min(window.innerWidth - 70, rect.left + rect.width / 2)).toFixed(1) + "px";
      bar.style.top = Math.max(12, rect.top - 42).toFixed(1) + "px";
      bar.classList.add("is-open");
    }

    root.addEventListener("click", function (e) {
      var mark = e.target && e.target.closest ? e.target.closest(".dv-hl-mark") : null;
      if (mark && root.contains(mark)) {
        var parent = mark.parentNode;
        while (mark.firstChild) parent.insertBefore(mark.firstChild, mark);
        parent.removeChild(mark);
        foley.tap();
      }
    });

    document.addEventListener("pointerup", function (e) {
      if (bar.contains(e.target)) return;
      setTimeout(checkSelection, 10);
    });
    document.addEventListener("scroll", hideBar, { passive: true });

    return {
      hide: hideBar,
      destroy: function () { if (bar.parentNode) bar.remove(); }
    };
  }

  /* 4. Scroll-Morphing Sticky Topbar + Zero-Reflow Reading Progress Line */
  function initMorphTopbar(el, opts) {
    if (!el) return null;
    opts = opts || {};
    var threshold = Number(opts.threshold) || 72;
    el.classList.add("dv-morph-topbar");

    var bar = el.querySelector(".dv-morph-progress");
    if (!bar) {
      bar = document.createElement("div");
      bar.className = "dv-morph-progress";
      bar.setAttribute("aria-hidden", "true");
      el.appendChild(bar);
    }

    var ticking = false;
    function sync() {
      ticking = false;
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      el.classList.toggle("is-floating", y > threshold);
      var maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var frac = Math.max(0, Math.min(1, y / maxScroll));
      bar.style.transform = "scaleX(" + frac.toFixed(4) + ")";
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(sync);
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    sync();

    return {
      sync: sync,
      destroy: function () {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("resize", onScroll);
      }
    };
  }

  /* ==========================================================================
     30. Phase 5: Paint Tube Squeeze Slider, 3D Origami Fold & Magnetic Deck Fan
     ========================================================================== */
  var _wiredTube = new WeakMap();
  var _wiredOrigami = new WeakMap();
  var _wiredDeck = new WeakMap();

  /* 1. Paint Tube Squeeze Slider (e.g. AI Temperature: Cool Sky -> Warm Coral) */
  function initTubeSqueezeSlider(el, opts) {
    if (!el) return null;
    if (_wiredTube.has(el)) return _wiredTube.get(el);
    opts = opts || {};
    var min = opts.min !== undefined ? Number(opts.min) : 0;
    var max = opts.max !== undefined ? Number(opts.max) : 1;
    var step = opts.step !== undefined ? Number(opts.step) : 0.05;
    var value = opts.value !== undefined ? Number(opts.value) : 0.7;
    var label = opts.label || el.getAttribute("data-tube-label") || "Temperature";
    var coolHex = opts.coolColor || "#4996CA";
    var warmHex = opts.warmColor || "#FEA182";
    var format = typeof opts.format === "function" ? opts.format : function (v) { return v.toFixed(2); };

    el.classList.add("dv-tube-slider");
    el.innerHTML =
      '<div class="dv-tube-meta">' +
        '<span class="dv-tube-label">' + label + '</span>' +
        '<span class="dv-tube-val" data-tube-val></span>' +
      '</div>' +
      '<div class="dv-tube-track" role="slider" tabindex="0" aria-label="' + label + '" aria-valuemin="' + min + '" aria-valuemax="' + max + '">' +
        '<div class="dv-tube-body">' +
          '<div class="dv-tube-extrude" data-tube-extrude></div>' +
        '</div>' +
        '<div class="dv-tube-nozzle" aria-hidden="true"></div>' +
        '<div class="dv-tube-thumb" data-tube-thumb aria-hidden="true"></div>' +
      '</div>';

    var track = el.querySelector(".dv-tube-track");
    var body = el.querySelector(".dv-tube-body");
    var extrude = el.querySelector("[data-tube-extrude]");
    var thumb = el.querySelector("[data-tube-thumb]");
    var valEl = el.querySelector("[data-tube-val]");
    var lastDetent = -1;

    function clampVal(v) {
      var clamped = Math.max(min, Math.min(max, v));
      return Math.round(clamped / step) * step;
    }

    function fracOf(v) {
      return Math.max(0, Math.min(1, (v - min) / Math.max(0.0001, max - min)));
    }

    value = clampVal(value);
    var curFrac = fracOf(value);

    /* Continuous spring physics: [frac, rubberOverflowPx, pressScale] */
    var tubeSpring = createSpring([curFrac, 0, 1], function (v, u) {
      var f = Math.max(0, Math.min(1, v[0]));
      var over = v[1];
      var pScale = v[2];
      var vel = u[0] || 0;
      var tilt = Math.max(-18, Math.min(18, vel * 9));
      var bulgeY = 1 + Math.min(0.26, Math.abs(vel) * 0.14);
      var col = blendPigmentHex(coolHex, warmHex, f);

      extrude.style.transform = "scaleX(" + Math.max(0.03, f).toFixed(4) + ") scaleY(" + bulgeY.toFixed(3) + ")";
      extrude.style.background = "linear-gradient(90deg, " + coolHex + " 0%, " + col + " 100%)";

      var bw = body.offsetWidth || 180;
      thumb.style.transform =
        "translate3d(" + (f * bw + over * 0.35).toFixed(1) + "px,-50%,0) rotate(" + tilt.toFixed(1) + "deg) scale(" + pScale.toFixed(3) + ")";
      thumb.style.borderColor = col;

      if (Math.abs(over) > 0.05) {
        var stretchX = 1 + Math.min(0.045, Math.abs(over) * 0.003);
        track.style.transform = "translate3d(" + (over * 0.45).toFixed(1) + "px,0,0) scaleX(" + stretchX.toFixed(4) + ")";
      } else {
        track.style.transform = "none";
      }
    }, { k: 380, c: 24 });

    function commitQuantized(rawFrac, silent) {
      var col = blendPigmentHex(coolHex, warmHex, rawFrac);
      var qVal = clampVal(min + rawFrac * (max - min));
      valEl.textContent = format(qVal);
      track.setAttribute("aria-valuenow", String(qVal));
      if (qVal !== value) {
        value = qVal;
        var detent = Math.round(rawFrac * 4);
        if (!silent && detent !== lastDetent) {
          lastDetent = detent;
          foley.detent();
        }
        if (!silent && typeof opts.onChange === "function") opts.onChange(value, col);
        if (!silent) el.dispatchEvent(new CustomEvent("dv:tube", { bubbles: true, detail: { value: value, color: col } }));
      }
    }

    function updateFromClientX(cx) {
      var r = body.getBoundingClientRect();
      var raw = (cx - r.left) / Math.max(1, r.width);
      var clamped = Math.max(0, Math.min(1, raw));
      var over = 0;
      if (raw < 0) over = (raw * r.width * 14) / (Math.abs(raw * r.width) + 28);
      else if (raw > 1) over = ((raw - 1) * r.width * 14) / (Math.abs((raw - 1) * r.width) + 28);

      curFrac = clamped;
      tubeSpring.set([curFrac, over, 0.88]);
      commitQuantized(clamped, false);
    }

    var dragging = false;
    track.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      dragging = true;
      if (track.setPointerCapture) { try { track.setPointerCapture(e.pointerId); } catch (_) {} }
      foley.tap();
      updateFromClientX(e.clientX);
    });
    track.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });
    function releaseDrag() {
      if (!dragging) return;
      dragging = false;
      tubeSpring.set([curFrac, 0, 1]);
    }
    track.addEventListener("pointerup", releaseDrag);
    track.addEventListener("pointercancel", releaseDrag);
    track.addEventListener("keydown", function (e) {
      if (e.key === "ArrowRight" || e.key === "ArrowUp") {
        e.preventDefault();
        var nextR = clampVal(value + step);
        curFrac = fracOf(nextR);
        tubeSpring.set([curFrac, 0, 1]);
        commitQuantized(curFrac, false);
      } else if (e.key === "ArrowLeft" || e.key === "ArrowDown") {
        e.preventDefault();
        var nextL = clampVal(value - step);
        curFrac = fracOf(nextL);
        tubeSpring.set([curFrac, 0, 1]);
        commitQuantized(curFrac, false);
      }
    });

    valEl.textContent = format(value);
    track.setAttribute("aria-valuenow", String(value));
    requestAnimationFrame(function () { tubeSpring.set([curFrac, 0, 1], true); });

    var api = {
      setValue: function (v) {
        var q = clampVal(Number(v));
        curFrac = fracOf(q);
        tubeSpring.set([curFrac, 0, 1]);
        commitQuantized(curFrac, false);
      },
      getValue: function () { return value; },
      destroy: function () { _wiredTube.delete(el); }
    };
    _wiredTube.set(el, api);
    return api;
  }

  /* 2. 3D Origami Fold Accordion (interruptible rotateX + crease shadow) */
  function initOrigamiFold(el, opts) {
    if (!el) return null;
    if (_wiredOrigami.has(el)) return _wiredOrigami.get(el);
    opts = opts || {};
    var title = opts.title || el.getAttribute("data-origami-title") || "展开思考链";
    var bodyHtml = el.innerHTML;
    var open = el.getAttribute("data-open") === "true" || !!opts.open;

    el.classList.add("dv-origami");
    el.innerHTML =
      '<button type="button" class="dv-origami-trigger" aria-expanded="' + (open ? "true" : "false") + '">' +
        '<span>' + title + '</span>' +
        '<svg class="dv-origami-caret" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>' +
      '</button>' +
      '<div class="dv-origami-stage"><div class="dv-origami-sheet">' + bodyHtml + '</div></div>';

    var trigger = el.querySelector(".dv-origami-trigger");
    function setOpen(next, silent) {
      open = !!next;
      el.classList.toggle("is-open", open);
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
      if (!silent) {
        foley.paper();
        if (typeof opts.onChange === "function") opts.onChange(open);
        el.dispatchEvent(new CustomEvent("dv:origami", { bubbles: true, detail: { open: open } }));
      }
    }
    setOpen(open, true);

    trigger.addEventListener("click", function () { setOpen(!open, false); });

    var api = {
      setOpen: function (v) { setOpen(v, false); },
      isOpen: function () { return open; },
      destroy: function () { _wiredOrigami.delete(el); }
    };
    _wiredOrigami.set(el, api);
    return api;
  }

  /* 3. Magnetic Fan Deck (Stacked inspiration cards, hover fans out, click cycles) */
  function initDeckFan(el, opts) {
    if (!el) return null;
    if (_wiredDeck.has(el)) return _wiredDeck.get(el);
    opts = opts || {};
    var cards = Array.isArray(opts.cards) && opts.cards.length ? opts.cards.slice() : [
      { tag: "水粉画室", text: "给页面设计一组 90% 留白 + 10% 物理微机关的阅读页", meta: "点击换下一张 ↻" },
      { tag: "动效工程", text: "用自休眠弹簧重写一个零回流的等宽数字滚筒", meta: "点击换下一张 ↻" },
      { tag: "色彩系统", text: "把空蓝与珊瑚橘混出低饱和度暖纸配色令牌", meta: "点击换下一张 ↻" }
    ];

    el.classList.add("dv-deck-fan");
    el.innerHTML = "";
    var cardEls = cards.map(function (c, i) {
      var div = document.createElement("div");
      div.className = "dv-deck-card";
      div.setAttribute("data-rank", String(Math.min(3, i)));
      div.innerHTML =
        '<div>' +
          '<span class="dv-deck-tag">' + (c.tag || "灵感") + '</span>' +
          '<div class="dv-deck-text">' + (c.text || "") + '</div>' +
        '</div>' +
        '<div class="dv-deck-foot"><span>' + (c.meta || "点击切下一张") + '</span><span>' + (i + 1) + '/' + cards.length + '</span></div>';
      el.appendChild(div);
      return { el: div, data: c };
    });

    var order = cardEls.map(function (_, i) { return i; });
    var busy = false;

    function syncRanks() {
      order.forEach(function (cardIdx, rank) {
        cardEls[cardIdx].el.setAttribute("data-rank", String(Math.min(3, rank)));
      });
    }

    function nextCard() {
      if (busy || order.length < 2) return;
      busy = true;
      var topIdx = order[0];
      var topEl = cardEls[topIdx].el;
      foley.paper();
      if (typeof opts.onSelect === "function") opts.onSelect(cardEls[topIdx].data);
      el.dispatchEvent(new CustomEvent("dv:deck", { bubbles: true, detail: cardEls[topIdx].data }));

      if (isMotionMuted()) {
        order.push(order.shift());
        syncRanks();
        busy = false;
        return;
      }

      topEl.classList.add("is-flying");
      setTimeout(function () {
        topEl.classList.remove("is-flying");
        order.push(order.shift());
        syncRanks();
        busy = false;
      }, 260);
    }

    el.addEventListener("click", nextCard);

    var api = {
      next: nextCard,
      getTop: function () { return cardEls[order[0]].data; },
      destroy: function () { el.removeEventListener("click", nextCard); _wiredDeck.delete(el); }
    };
    _wiredDeck.set(el, api);
    return api;
  }

  /* ==========================================================================
     31. Phase 6 (v1.1): Magnetic Eraser Todo Strike & Night Studio Lamp Glow
     ========================================================================== */
  var _wiredEraser = new WeakMap();

  /* 1. Magnetic Eraser Todo Strike (scrub horizontally or tap/Space to erase) */
  function initEraserStrike(el, opts) {
    if (!el) return null;
    if (_wiredEraser.has(el)) return _wiredEraser.get(el);
    opts = opts || {};
    var text = opts.text || el.textContent.trim();
    var erased = el.getAttribute("data-erased") === "true" || !!opts.erased;

    el.classList.add("dv-eraser-item");
    el.setAttribute("role", "checkbox");
    el.setAttribute("tabindex", "0");
    el.innerHTML =
      '<span class="dv-eraser-text">' +
        '<span>' + text + '</span>' +
        '<svg class="dv-eraser-stroke" viewBox="0 0 200 10" preserveAspectRatio="none" aria-hidden="true">' +
          '<path d="M2 6 C 46 2, 92 9, 138 4 C 164 2, 182 7, 198 5"/>' +
        '</svg>' +
      '</span>' +
      '<span class="dv-eraser-hint" data-eraser-hint>涂抹或点击擦除</span>';

    var hintEl = el.querySelector("[data-eraser-hint]");

    function spawnCrumbs(cx, cy) {
      if (isMotionMuted()) return;
      for (var i = 0; i < 4; i++) {
        (function (idx) {
          var crumb = document.createElement("span");
          crumb.className = "dv-eraser-crumb";
          var sz = 3 + Math.random() * 2.6;
          crumb.style.width = sz.toFixed(1) + "px";
          crumb.style.height = (sz * 0.72).toFixed(1) + "px";
          crumb.style.left = (cx + (Math.random() - 0.5) * 36).toFixed(1) + "px";
          crumb.style.top = (cy + (Math.random() - 0.5) * 6).toFixed(1) + "px";
          document.body.appendChild(crumb);

          var vx = (Math.random() - 0.5) * 26;
          var vy = -6 - Math.random() * 10;
          var rot = (Math.random() - 0.5) * 240;
          var t0 = performance.now() + idx * 35;
          var dur = 520 + Math.random() * 180;
          function fall(now) {
            if (now < t0) { requestAnimationFrame(fall); return; }
            var p = Math.min(1, (now - t0) / dur);
            var dx = vx * p;
            var dy = vy * p + p * p * 38;
            crumb.style.transform = "translate3d(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px,0) rotate(" + (rot * p).toFixed(0) + "deg)";
            crumb.style.opacity = (1 - p).toFixed(3);
            if (p < 1) requestAnimationFrame(fall);
            else crumb.remove();
          }
          requestAnimationFrame(fall);
        })(i);
      }
    }

    function setErased(next, silent, pt) {
      erased = !!next;
      el.classList.toggle("is-erased", erased);
      el.setAttribute("aria-checked", erased ? "true" : "false");
      el.setAttribute("data-erased", erased ? "true" : "false");
      if (hintEl) hintEl.textContent = erased ? "已擦除 · 点此复原" : "涂抹或点击擦除";
      if (!silent) {
        if (erased) {
          foley.paper();
          var r = el.getBoundingClientRect();
          spawnCrumbs(pt ? pt.x : r.left + r.width * 0.45, pt ? pt.y : r.top + r.height * 0.5);
        } else {
          foley.tap();
        }
        if (typeof opts.onChange === "function") opts.onChange(erased);
        el.dispatchEvent(new CustomEvent("dv:erase", { bubbles: true, detail: { erased: erased } }));
      }
    }
    setErased(erased, true);

    var scrubbing = false;
    var scrubDist = 0;
    var lastX = 0;
    var scrubFired = false;

    el.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      scrubbing = true;
      scrubDist = 0;
      scrubFired = false;
      lastX = e.clientX;
    });
    el.addEventListener("pointermove", function (e) {
      if (!scrubbing || scrubFired || erased) return;
      var dx = Math.abs(e.clientX - lastX);
      lastX = e.clientX;
      scrubDist += dx;
      if (scrubDist >= 42) {
        scrubFired = true;
        scrubbing = false;
        setErased(true, false, { x: e.clientX, y: e.clientY });
      }
    });
    el.addEventListener("pointerup", function (e) {
      if (!scrubbing) return;
      scrubbing = false;
      if (!scrubFired && scrubDist < 10) {
        setErased(!erased, false, { x: e.clientX, y: e.clientY });
      }
    });
    el.addEventListener("pointercancel", function () { scrubbing = false; });
    el.addEventListener("keydown", function (e) {
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setErased(!erased, false);
      }
    });

    var api = {
      setErased: function (v) { setErased(v, false); },
      isErased: function () { return erased; },
      destroy: function () { _wiredEraser.delete(el); }
    };
    _wiredEraser.set(el, api);
    return api;
  }

  /* 2. Night Studio Desk Lamp Ambient Glow (Dark Mode Only, 0% Idle CPU, Strict Motion Mute) */
  var _studioLampInstance = null;
  function initStudioLamp(opts) {
    if (typeof document === "undefined") return null;
    if (_studioLampInstance) return _studioLampInstance;
    opts = opts || {};

    var lamp = document.createElement("div");
    lamp.className = "dv-studio-lamp";
    lamp.setAttribute("aria-hidden", "true");
    document.body.appendChild(lamp);

    var visible = false;
    var lampSpring = createSpring([window.innerWidth * 0.5, window.innerHeight * 0.3], function (v) {
      lamp.style.transform = "translate3d(" + v[0].toFixed(1) + "px," + v[1].toFixed(1) + "px,0)";
    }, { k: 120, c: 20 });

    function canShow() {
      return document.documentElement.dataset.theme === "dark" && !isMotionMuted();
    }

    function syncVisibility() {
      if (!canShow()) {
        visible = false;
        lamp.classList.remove("is-active");
        lampSpring.stop();
      }
    }

    function onPointerMove(e) {
      if (e.pointerType === "touch" || !canShow()) {
        if (visible) syncVisibility();
        return;
      }
      if (!visible) {
        visible = true;
        lampSpring.set([e.clientX, e.clientY], true);
        lamp.classList.add("is-active");
      } else {
        lampSpring.set([e.clientX, e.clientY]);
      }
    }

    function onLeave() {
      visible = false;
      lamp.classList.remove("is-active");
    }

    var obs = new MutationObserver(syncVisibility);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-motion"] });

    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onLeave, { passive: true });
    window.addEventListener("blur", onLeave, { passive: true });

    _studioLampInstance = {
      destroy: function () {
        obs.disconnect();
        lampSpring.stop();
        document.removeEventListener("pointermove", onPointerMove);
        document.removeEventListener("pointerleave", onLeave);
        window.removeEventListener("blur", onLeave);
        if (lamp.parentNode) lamp.remove();
        _studioLampInstance = null;
      }
    };
    return _studioLampInstance;
  }


  /* Register Layer 02 (Controls 22-34) exports & autoWire hooks */
  autoWireHooks.push(function (scope) {
    bindInkRipple(scope);
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-hold]")).forEach(function (el) { initHoldAction(el); });
    Array.prototype.slice.call(scope.querySelectorAll('[data-dv-border="corner-fold"]')).forEach(function (el) { initCornerFold(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-morph-icon]")).forEach(function (el) { initMorphIcon(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-digits]")).forEach(function (el) { initDigitRoll(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-peel]")).forEach(function (el) { initPeelReveal(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-stamp]")).forEach(function (el) { initInkStampAction(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-origami]")).forEach(function (el) { initOrigamiFold(el); });
    Array.prototype.slice.call(scope.querySelectorAll("[data-dv-eraser]")).forEach(function (el) { initEraserStrike(el); });
  });
  exportsObj.initPigmentMixer = initPigmentMixer;
  exportsObj.bindInkRipple = bindInkRipple;
  exportsObj.initHoldAction = initHoldAction;
  exportsObj.initCornerFold = initCornerFold;
  exportsObj.initMorphIcon = initMorphIcon;
  exportsObj.initDigitRoll = initDigitRoll;
  exportsObj.initSlotLabel = initSlotLabel;
  exportsObj.initRinseReset = initRinseReset;
  exportsObj.initEyedropperMix = initEyedropperMix;
  exportsObj.initPeelReveal = initPeelReveal;
  exportsObj.initInkStampAction = initInkStampAction;
  exportsObj.initSelectionHighlighter = initSelectionHighlighter;
  exportsObj.initMorphTopbar = initMorphTopbar;
  exportsObj.initTubeSqueezeSlider = initTubeSqueezeSlider;
  exportsObj.initOrigamiFold = initOrigamiFold;
  exportsObj.initDeckFan = initDeckFan;
  exportsObj.initEraserStrike = initEraserStrike;
  exportsObj.initStudioLamp = initStudioLamp;
