(function () {
  "use strict";

  var STORAGE_MOTION_KEY = "dv-motion";
  var STORAGE_LANTERNS_KEY = "tide-lanterns-v1";
  var MAX_LANTERNS = 12;

  var DEFAULT_STATE = {
    timeOfDay: 19.2,
    tideLevel: 0.58,
    fogDensity: 0.35,
    windSpeed: 0.42
  };

  var state = {
    timeOfDay: DEFAULT_STATE.timeOfDay,
    tideLevel: DEFAULT_STATE.tideLevel,
    fogDensity: DEFAULT_STATE.fogDensity,
    windSpeed: DEFAULT_STATE.windSpeed,
    autoTime: false,
    quiet: false,
    dialCollapsed: false,
    lanterns: []
  };

  var engine = null;
  var audio = null;
  var rafId = 0;
  var isScrubbingTime = false;
  var foghornPulseTimer = 0;

  var pointerState = {
    down: false,
    startX: 0,
    startY: 0,
    moved: false,
    lastTrailAt: 0
  };

  var dom = {
    canvas: document.getElementById("tide-canvas"),
    captionLayer: document.getElementById("caption-layer"),
    fallback: document.getElementById("webgl-fallback"),
    fallbackReason: document.getElementById("fallback-reason"),
    btnRetryWebgl: document.getElementById("btn-retry-webgl"),
    phaseLabel: document.getElementById("phase-label"),
    readoutTime: document.getElementById("readout-time"),
    readoutTide: document.getElementById("readout-tide"),
    readoutMoon: document.getElementById("readout-moon"),
    readoutLanterns: document.getElementById("readout-lanterns"),
    btnSound: document.getElementById("btn-sound"),
    btnFoghorn: document.getElementById("btn-foghorn"),
    btnMotion: document.getElementById("btn-motion"),
    btnQuiet: document.getElementById("btn-quiet"),
    tideDial: document.getElementById("tide-dial"),
    btnPlayTime: document.getElementById("btn-play-time"),
    playTimeLabel: document.getElementById("play-time-label"),
    sliderTime: document.getElementById("slider-time"),
    presetButtons: Array.prototype.slice.call(document.querySelectorAll(".preset-btn")),
    btnCollapseDial: document.getElementById("btn-collapse-dial"),
    collapseLabel: document.getElementById("collapse-label"),
    sliderTide: document.getElementById("slider-tide"),
    valTide: document.getElementById("val-tide"),
    sliderFog: document.getElementById("slider-fog"),
    valFog: document.getElementById("val-fog"),
    btnReleaseLantern: document.getElementById("btn-release-lantern"),
    btnClearLanterns: document.getElementById("btn-clear-lanterns"),
    lanternPopover: document.getElementById("lantern-popover"),
    lanternNoteInput: document.getElementById("lantern-note-input"),
    btnClosePopover: document.getElementById("btn-close-popover")
  };

  var reducedMotionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : null;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function wrapHours(h) {
    var mod = h % 24;
    return mod < 0 ? mod + 24 : mod;
  }

  function formatTime(hours) {
    var wrapped = wrapHours(hours);
    var totalMinutes = Math.round(wrapped * 60) % (24 * 60);
    var hh = Math.floor(totalMinutes / 60);
    var mm = totalMinutes % 60;
    return (hh < 10 ? "0" : "") + hh + ":" + (mm < 10 ? "0" : "") + mm;
  }

  function getPhaseLabel(hours) {
    var h = wrapHours(hours);
    if (h < 4.5) return "子夜守灯";
    if (h < 6.4) return "拂晓微光";
    if (h < 9.5) return "晨潮初升";
    if (h < 14.5) return "海天正午";
    if (h < 17.5) return "午后盐风";
    if (h < 18.6) return "暮色潮平";
    if (h < 20.2) return "蓝调时刻";
    return "守灯夜";
  }

  function getMoonPhaseLabel(tideLevel) {
    if (tideLevel < 0.14) return "朔月";
    if (tideLevel < 0.30) return "眉月";
    if (tideLevel < 0.46) return "上弦";
    if (tideLevel < 0.64) return "盈凸";
    if (tideLevel < 0.80) return "望月";
    if (tideLevel < 0.92) return "亏凸";
    return "下弦";
  }

  function computeTideMeters(tideLevel, hours) {
    var semiDiurnal = Math.sin((hours / 12.42) * Math.PI * 2) * 0.28;
    var meters = 0.65 + tideLevel * 2.55 + semiDiurnal;
    return clamp(meters, 0.30, 3.65).toFixed(2) + " m";
  }

  function isDaytime(hours) {
    var h = wrapHours(hours);
    return h >= 6.8 && h <= 17.6;
  }

  /* ---- Motion Preference (AGENTS.md compliant) ---- */
  function readStoredMotion() {
    try {
      var v = localStorage.getItem(STORAGE_MOTION_KEY);
      if (v === "full" || v === "off") return v;
    } catch (_e) {}
    return null;
  }

  function isReducedMotion() {
    var attr = document.documentElement.dataset.motion;
    if (attr === "full") return false;
    if (attr === "off") return true;
    return !!(reducedMotionQuery && reducedMotionQuery.matches);
  }

  function applyMotionPreference(pref) {
    if (pref === "full" || pref === "off") {
      document.documentElement.dataset.motion = pref;
      try {
        localStorage.setItem(STORAGE_MOTION_KEY, pref);
      } catch (_e) {}
    } else {
      delete document.documentElement.dataset.motion;
    }
    syncMotionUI();
    if (engine) {
      engine.setState({ reducedMotion: isReducedMotion() });
    }
  }

  function syncMotionUI() {
    var reduced = isReducedMotion();
    var labelEl = dom.btnMotion.querySelector(".btn-label");
    if (labelEl) {
      labelEl.textContent = reduced ? "静帧" : "动效";
    }
    dom.btnMotion.setAttribute("aria-pressed", reduced ? "false" : "true");
    dom.btnMotion.title = reduced ? "已减弱动效，点击恢复完整动效" : "完整动效中，点击切换静帧";
  }

  /* ---- Lantern Persistence (tide-lanterns-v1) ---- */
  function loadStoredLanterns() {
    try {
      var raw = localStorage.getItem(STORAGE_LANTERNS_KEY);
      if (!raw) return [];
      var parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(function (item) {
          return item && typeof item.u === "number" && typeof item.v === "number";
        })
        .slice(-MAX_LANTERNS)
        .map(function (item, idx) {
          return {
            id: typeof item.id === "string" && item.id ? item.id : "l-" + Date.now() + "-" + idx,
            u: clamp(item.u, 0.06, 0.94),
            v: clamp(item.v, 0.50, 0.92),
            note: typeof item.note === "string" ? item.note.slice(0, 36) : "",
            hueOffset: typeof item.hueOffset === "number" ? item.hueOffset : ((idx * 0.17) % 1) - 0.5
          };
        });
    } catch (_e) {
      return [];
    }
  }

  function saveLanterns() {
    try {
      localStorage.setItem(STORAGE_LANTERNS_KEY, JSON.stringify(state.lanterns.slice(-MAX_LANTERNS)));
    } catch (_e) {}
  }

  function restoreLanternsToEngine() {
    if (!engine) return;
    engine.clearLanterns();
    for (var i = 0; i < state.lanterns.length; i++) {
      var item = state.lanterns[i];
      engine.addLantern({
        id: item.id,
        u: item.u,
        v: item.v,
        note: item.note,
        hueOffset: item.hueOffset
      });
    }
    syncLanternUI();
  }

  function syncLanternUI() {
    var count = state.lanterns.length;
    if (engine && typeof engine.getState === "function") {
      var engState = engine.getState();
      if (engState && typeof engState.lanternCount === "number") {
        count = engState.lanternCount;
      }
    }
    dom.readoutLanterns.textContent = count + "/" + MAX_LANTERNS;
    dom.btnClearLanterns.hidden = count === 0;
  }

  function showFloatingCaption(text, clientX, clientY) {
    if (!text || !dom.captionLayer) return;
    var el = document.createElement("div");
    el.className = "floating-caption";
    el.textContent = text;
    var safeX = clamp(clientX, 80, window.innerWidth - 80);
    var safeY = clamp(clientY - 12, 90, window.innerHeight - 110);
    el.style.left = safeX + "px";
    el.style.top = safeY + "px";
    dom.captionLayer.appendChild(el);
    window.setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
    }, 4600);
  }

  function releaseLantern(u, v, noteText) {
    var clampedU = clamp(u, 0.08, 0.92);
    var clampedV = clamp(v, 0.52, 0.90);
    var cleanNote = typeof noteText === "string" ? noteText.trim().slice(0, 36) : "";
    var id = "lantern-" + Date.now() + "-" + Math.floor(Math.random() * 10000);
    var hueOffset = (Math.random() - 0.5) * 0.14;

    var entry = {
      id: id,
      u: clampedU,
      v: clampedV,
      note: cleanNote,
      hueOffset: hueOffset
    };

    if (state.lanterns.length >= MAX_LANTERNS) {
      state.lanterns.shift();
      state.lanterns.push(entry);
      if (engine) {
        restoreLanternsToEngine();
      }
    } else {
      state.lanterns.push(entry);
      if (engine) {
        engine.addLantern(entry);
      }
    }

    if (engine) {
      engine.addRipple(clampedU, clampedV, 1.0);
    }

    if (audio && typeof audio.playLanternChime === "function") {
      audio.playLanternChime(state.lanterns.length - 1);
    }

    saveLanterns();
    syncLanternUI();

    if (cleanNote) {
      showFloatingCaption(cleanNote, clampedU * window.innerWidth, clampedV * window.innerHeight);
    }
  }

  function clearAllLanterns() {
    state.lanterns = [];
    saveLanterns();
    if (engine) {
      engine.clearLanterns();
    }
    syncLanternUI();
  }

  /* ---- HUD & State Synchronization (dirty-checked to avoid redundant DOM writes) ---- */
  var lastHud = {
    tone: null,
    timeText: null,
    phaseText: null,
    tideText: null,
    moonText: null,
    sliderTimeVal: null,
    valTideText: null,
    valFogText: null,
    activePresetIdx: -2
  };

  function syncTelemetryAndTone() {
    var h = wrapHours(state.timeOfDay);
    var tone = isDaytime(h) ? "day" : "night";
    if (lastHud.tone !== tone) {
      document.documentElement.dataset.tone = tone;
      lastHud.tone = tone;
    }

    var timeText = formatTime(h);
    if (lastHud.timeText !== timeText) {
      dom.readoutTime.textContent = timeText;
      lastHud.timeText = timeText;
    }

    var phaseText = getPhaseLabel(h);
    if (lastHud.phaseText !== phaseText) {
      dom.phaseLabel.textContent = phaseText;
      lastHud.phaseText = phaseText;
    }

    var tideText = computeTideMeters(state.tideLevel, h);
    if (lastHud.tideText !== tideText) {
      dom.readoutTide.textContent = tideText;
      lastHud.tideText = tideText;
    }

    var moonText = getMoonPhaseLabel(state.tideLevel);
    if (lastHud.moonText !== moonText) {
      dom.readoutMoon.textContent = moonText;
      lastHud.moonText = moonText;
    }

    if (!isScrubbingTime) {
      var sliderVal = h.toFixed(2);
      if (lastHud.sliderTimeVal !== sliderVal) {
        dom.sliderTime.value = sliderVal;
        lastHud.sliderTimeVal = sliderVal;
      }
    }

    var valTideText = Math.round(state.tideLevel * 100) + "%";
    if (lastHud.valTideText !== valTideText) {
      dom.valTide.textContent = valTideText;
      lastHud.valTideText = valTideText;
    }

    var valFogText = Math.round(state.fogDensity * 100) + "%";
    if (lastHud.valFogText !== valFogText) {
      dom.valFog.textContent = valFogText;
      lastHud.valFogText = valFogText;
    }

    var activeIdx = -1;
    for (var i = 0; i < dom.presetButtons.length; i++) {
      var presetHour = parseFloat(dom.presetButtons[i].dataset.time);
      var diff = Math.abs(h - presetHour);
      var circularDiff = Math.min(diff, 24 - diff);
      if (circularDiff < 0.35) {
        activeIdx = i;
        break;
      }
    }
    if (lastHud.activePresetIdx !== activeIdx) {
      for (var j = 0; j < dom.presetButtons.length; j++) {
        dom.presetButtons[j].classList.toggle("is-active", j === activeIdx);
      }
      lastHud.activePresetIdx = activeIdx;
    }
  }

  function pushStateToEngine() {
    if (!engine) return;
    state.windSpeed = clamp(0.26 + state.tideLevel * 0.24 + state.fogDensity * 0.14, 0.18, 0.78);
    engine.setState({
      timeOfDay: state.timeOfDay,
      tideLevel: state.tideLevel,
      fogDensity: state.fogDensity,
      windSpeed: state.windSpeed,
      reducedMotion: isReducedMotion()
    });
  }

  function setAutoTime(enabled) {
    state.autoTime = !!enabled;
    dom.btnPlayTime.setAttribute("aria-pressed", state.autoTime ? "true" : "false");
    dom.playTimeLabel.textContent = state.autoTime ? "驻留" : "流转";
    if (engine && typeof engine.setAutoTime === "function") {
      engine.setAutoTime(state.autoTime);
    }
  }

  function setQuietMode(quiet) {
    state.quiet = !!quiet;
    document.body.classList.toggle("is-quiet", state.quiet);
    dom.btnQuiet.setAttribute("aria-pressed", state.quiet ? "true" : "false");
    var labelEl = dom.btnQuiet.querySelector(".btn-label");
    if (labelEl) {
      labelEl.textContent = state.quiet ? "显" : "隐";
    }
    if (state.quiet) {
      setPopoverOpen(false);
    }
  }

  function setDialCollapsed(collapsed) {
    state.dialCollapsed = !!collapsed;
    dom.tideDial.classList.toggle("is-collapsed", state.dialCollapsed);
    dom.btnCollapseDial.setAttribute("aria-expanded", state.dialCollapsed ? "false" : "true");
    dom.collapseLabel.textContent = state.dialCollapsed ? "展开" : "收起";
    if (state.dialCollapsed) {
      setPopoverOpen(false);
    }
  }

  function setPopoverOpen(open) {
    var shouldOpen = !!open;
    dom.lanternPopover.hidden = !shouldOpen;
    dom.btnReleaseLantern.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
    if (shouldOpen) {
      if (state.dialCollapsed) {
        setDialCollapsed(false);
      }
      window.setTimeout(function () {
        dom.lanternNoteInput.focus();
      }, 20);
    }
  }

  function syncSoundUI(enabled) {
    var isOn = !!enabled;
    dom.btnSound.setAttribute("aria-pressed", isOn ? "true" : "false");
    var labelEl = dom.btnSound.querySelector(".btn-label");
    if (labelEl) {
      labelEl.textContent = isOn ? "声" : "静";
    }
  }

  function triggerFoghorn() {
    if (engine && typeof engine.triggerFoghornPulse === "function") {
      engine.triggerFoghornPulse();
    }
    if (audio && typeof audio.playFoghorn === "function") {
      audio.playFoghorn();
    }
    dom.btnFoghorn.classList.add("is-pulsing");
    window.clearTimeout(foghornPulseTimer);
    foghornPulseTimer = window.setTimeout(function () {
      dom.btnFoghorn.classList.remove("is-pulsing");
    }, 900);
  }

  /* ---- Engine & Audio Bootstrap ---- */
  function showFallback(message) {
    if (dom.fallbackReason && message) {
      dom.fallbackReason.textContent = message;
    }
    dom.fallback.hidden = false;
  }

  function hideFallback() {
    dom.fallback.hidden = true;
  }

  function initAudio() {
    if (audio || !window.TideAudio || typeof window.TideAudio.create !== "function") {
      return;
    }
    try {
      audio = window.TideAudio.create();
      syncSoundUI(audio.isEnabled && audio.isEnabled());
    } catch (_e) {
      audio = null;
    }
  }

  function initEngine() {
    if (!window.TideEngine || typeof window.TideEngine.create !== "function") {
      showFallback("未能加载海面渲染引擎（TideEngine）。请刷新页面重试。");
      return false;
    }
    try {
      engine = window.TideEngine.create(dom.canvas, {
        timeOfDay: state.timeOfDay,
        tideLevel: state.tideLevel,
        fogDensity: state.fogDensity,
        windSpeed: state.windSpeed,
        reducedMotion: isReducedMotion()
      });
      hideFallback();
      restoreLanternsToEngine();
      return true;
    } catch (err) {
      var msg = (err && err.message)
        ? "当前环境无法初始化 WebGL2（" + err.message + "）。请开启硬件加速或更换现代浏览器。"
        : "当前浏览器未启用 WebGL2 渲染上下文。请开启硬件加速，或在支持 WebGL2 的现代浏览器中重新打开此页。";
      showFallback(msg);
      return false;
    }
  }

  function startFrameLoop() {
    if (rafId) cancelAnimationFrame(rafId);

    var lastTelemetryAt = 0;
    var lastAudioAt = 0;
    var audioParams = {
      tideLevel: state.tideLevel,
      windSpeed: state.windSpeed,
      wavePhase: 0,
      timeOfDay: state.timeOfDay
    };

    function tick(now) {
      var needTelemetry = state.autoTime && !isScrubbingTime && (now - lastTelemetryAt >= 200);
      var needAudio = !!(audio && audio.isEnabled && audio.isEnabled() && (now - lastAudioAt >= 50));

      if ((needTelemetry || needAudio) && engine && typeof engine.getState === "function") {
        var engState = engine.getState();
        if (engState) {
          if (needTelemetry && typeof engState.timeOfDay === "number") {
            lastTelemetryAt = now;
            state.timeOfDay = wrapHours(engState.timeOfDay);
            syncTelemetryAndTone();
          }
          if (needAudio && typeof audio.update === "function") {
            lastAudioAt = now;
            audioParams.tideLevel = state.tideLevel;
            audioParams.windSpeed = state.windSpeed;
            audioParams.wavePhase = typeof engState.wavePhase === "number" ? engState.wavePhase : 0;
            audioParams.timeOfDay = state.timeOfDay;
            audio.update(audioParams);
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    }

    rafId = requestAnimationFrame(tick);
  }

  /* ---- Event Bindings ---- */
  function bindEvents() {
    dom.btnRetryWebgl.addEventListener("click", function () {
      if (initEngine()) {
        startFrameLoop();
      }
    });

    dom.btnSound.addEventListener("click", function () {
      if (!audio) initAudio();
      if (!audio || typeof audio.toggle !== "function") return;
      Promise.resolve(audio.toggle()).then(function (enabled) {
        syncSoundUI(enabled);
      }).catch(function () {
        syncSoundUI(false);
      });
    });

    dom.btnFoghorn.addEventListener("click", triggerFoghorn);

    dom.btnMotion.addEventListener("click", function () {
      var next = isReducedMotion() ? "full" : "off";
      applyMotionPreference(next);
    });

    dom.btnQuiet.addEventListener("click", function () {
      setQuietMode(!state.quiet);
    });

    dom.btnPlayTime.addEventListener("click", function () {
      setAutoTime(!state.autoTime);
    });

    dom.btnCollapseDial.addEventListener("click", function () {
      setDialCollapsed(!state.dialCollapsed);
    });

    dom.sliderTime.addEventListener("pointerdown", function () {
      isScrubbingTime = true;
    });
    window.addEventListener("pointerup", function () {
      isScrubbingTime = false;
    });
    dom.sliderTime.addEventListener("input", function () {
      var val = parseFloat(dom.sliderTime.value);
      if (!isNaN(val)) {
        state.timeOfDay = wrapHours(val);
        pushStateToEngine();
        syncTelemetryAndTone();
      }
    });

    dom.presetButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = parseFloat(btn.dataset.time);
        if (!isNaN(target)) {
          state.timeOfDay = wrapHours(target);
          pushStateToEngine();
          syncTelemetryAndTone();
        }
      });
    });

    dom.sliderTide.addEventListener("input", function () {
      var val = parseFloat(dom.sliderTide.value);
      if (!isNaN(val)) {
        state.tideLevel = clamp(val, 0, 1);
        pushStateToEngine();
        syncTelemetryAndTone();
      }
    });

    dom.sliderFog.addEventListener("input", function () {
      var val = parseFloat(dom.sliderFog.value);
      if (!isNaN(val)) {
        state.fogDensity = clamp(val, 0, 1);
        pushStateToEngine();
        syncTelemetryAndTone();
      }
    });

    dom.btnReleaseLantern.addEventListener("click", function () {
      setPopoverOpen(dom.lanternPopover.hidden);
    });

    dom.btnClosePopover.addEventListener("click", function () {
      setPopoverOpen(false);
    });

    dom.lanternPopover.addEventListener("submit", function (e) {
      e.preventDefault();
      var note = dom.lanternNoteInput.value;
      var u = 0.20 + Math.random() * 0.60;
      var v = 0.58 + Math.random() * 0.26;
      releaseLantern(u, v, note);
      dom.lanternNoteInput.value = "";
      setPopoverOpen(false);
    });

    dom.btnClearLanterns.addEventListener("click", clearAllLanterns);

    /* Canvas Pointer Interactions */
    dom.canvas.addEventListener("pointerdown", function (e) {
      if (e.button !== 0 && e.pointerType === "mouse") return;
      pointerState.down = true;
      pointerState.startX = e.clientX;
      pointerState.startY = e.clientY;
      pointerState.moved = false;
    });

    window.addEventListener("pointermove", function (e) {
      var w = window.innerWidth || 1;
      var h = window.innerHeight || 1;
      var nx = clamp((e.clientX / w) * 2 - 1, -1, 1);
      var ny = clamp((e.clientY / h) * 2 - 1, -1, 1);

      if (engine && typeof engine.setPointer === "function") {
        engine.setPointer(nx, ny);
      }

      if (pointerState.down) {
        var dx = e.clientX - pointerState.startX;
        var dy = e.clientY - pointerState.startY;
        if (dx * dx + dy * dy > 36) {
          pointerState.moved = true;
        }
        var now = performance.now();
        if (pointerState.moved && now - pointerState.lastTrailAt > 65) {
          pointerState.lastTrailAt = now;
          if (engine && typeof engine.addRipple === "function") {
            engine.addRipple(clamp(e.clientX / w, 0, 1), clamp(e.clientY / h, 0, 1), 0.38);
          }
        }
      }
    });

    dom.canvas.addEventListener("pointerup", function (e) {
      var wasClick = pointerState.down && !pointerState.moved;
      pointerState.down = false;
      pointerState.moved = false;
      if (!wasClick) return;

      var rect = dom.canvas.getBoundingClientRect();
      var u = clamp((e.clientX - rect.left) / (rect.width || 1), 0, 1);
      var v = clamp((e.clientY - rect.top) / (rect.height || 1), 0, 1);
      var pendingNote = dom.lanternNoteInput.value;
      releaseLantern(u, v, pendingNote);
      if (pendingNote) {
        dom.lanternNoteInput.value = "";
        setPopoverOpen(false);
      }
    });

    window.addEventListener("pointercancel", function () {
      pointerState.down = false;
      pointerState.moved = false;
    });

    /* Keyboard Shortcuts */
    window.addEventListener("keydown", function (e) {
      var tag = e.target && e.target.tagName ? e.target.tagName.toUpperCase() : "";
      var isTyping = tag === "INPUT" || tag === "TEXTAREA" || (e.target && e.target.isContentEditable);

      if (e.key === "Escape") {
        if (!dom.lanternPopover.hidden) {
          setPopoverOpen(false);
        } else if (state.quiet) {
          setQuietMode(false);
        }
        return;
      }

      if (isTyping || e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.code === "Space") {
        e.preventDefault();
        setAutoTime(!state.autoTime);
      } else if (e.key === "l" || e.key === "L") {
        e.preventDefault();
        var u = 0.18 + Math.random() * 0.64;
        var v = 0.58 + Math.random() * 0.26;
        releaseLantern(u, v, dom.lanternNoteInput.value);
      } else if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        dom.btnSound.click();
      } else if (e.key === "f" || e.key === "F") {
        e.preventDefault();
        triggerFoghorn();
      } else if (e.key === "h" || e.key === "H") {
        e.preventDefault();
        setQuietMode(!state.quiet);
      }
    });

    /* System Motion Preference Listener */
    if (reducedMotionQuery && typeof reducedMotionQuery.addEventListener === "function") {
      reducedMotionQuery.addEventListener("change", function () {
        syncMotionUI();
        if (engine) {
          engine.setState({ reducedMotion: isReducedMotion() });
        }
      });
    }

    window.addEventListener("resize", function () {
      if (engine && typeof engine.resize === "function") {
        engine.resize();
      }
    });

    window.addEventListener("beforeunload", function () {
      if (rafId) cancelAnimationFrame(rafId);
      if (engine && typeof engine.destroy === "function") {
        engine.destroy();
      }
      if (audio && typeof audio.destroy === "function") {
        audio.destroy();
      }
    });
  }

  /* ---- Boot ---- */
  function boot() {
    var storedMotion = readStoredMotion();
    if (storedMotion) {
      document.documentElement.dataset.motion = storedMotion;
    }
    syncMotionUI();

    state.lanterns = loadStoredLanterns();
    syncTelemetryAndTone();
    syncLanternUI();

    initAudio();
    bindEvents();

    if (initEngine()) {
      startFrameLoop();
    }
  }

  boot();
})();
