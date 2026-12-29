/* global window, requestAnimationFrame, cancelAnimationFrame */
(function (global) {
  'use strict';

  var TAU = Math.PI * 2.0;
  var MAX_RIPPLES = 10;
  var MAX_LANTERNS = 12;
  var MAX_DPR = 1.5;
  var MIN_RENDER_SCALE = 0.75;
  var MAX_RENDER_SCALE = 1.0;
  var RIPPLE_LIFETIME = 6.5;

  // Shared camera constants (must match tide/shaders.js)
  var CAM_FOV_TAN = 0.56;
  var CAM_BASE_Y = 2.45;
  var CAM_BASE_PITCH = -0.055;

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function wrapHours(h) {
    var r = h % 24.0;
    return r < 0 ? r + 24.0 : r;
  }

  function computeSunElevation(timeOfDay) {
    var hour = wrapHours(timeOfDay);
    var dayAngle = ((hour - 12.25) / 24.0) * TAU;
    var raw = Math.cos(dayAngle) + 0.15;
    return clamp(raw * 0.78, -0.82, 0.92);
  }

  function compileShader(gl, type, source) {
    var shader = gl.createShader(type);
    if (!shader) {
      throw new Error('TideEngine: Failed to allocate WebGL2 shader object.');
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      var log = gl.getShaderInfoLog(shader) || 'Unknown shader compile error';
      gl.deleteShader(shader);
      throw new Error('TideEngine: Shader compilation failed:\n' + log);
    }
    return shader;
  }

  function createProgram(gl, vertSrc, fragSrc) {
    var vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
    var fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
    var prog = gl.createProgram();
    if (!prog) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      throw new Error('TideEngine: Failed to allocate WebGL2 program.');
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      var log = gl.getProgramInfoLog(prog) || 'Unknown program link error';
      gl.deleteProgram(prog);
      throw new Error('TideEngine: Shader program link failed:\n' + log);
    }
    return prog;
  }

  function createEngine(canvas, initialOptions) {
    if (!canvas || typeof canvas.getContext !== 'function') {
      throw new Error('TideEngine: A valid HTMLCanvasElement is required.');
    }

    var shaders = global.TideShaders;
    if (!shaders || !shaders.vertex || !shaders.fragment) {
      throw new Error('TideEngine: window.TideShaders not found. Load shaders.js before ocean-engine.js.');
    }

    var gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: false
    });

    if (!gl) {
      throw new Error('TideEngine: WebGL2 is unavailable in this browser or device.');
    }

    var program = createProgram(gl, shaders.vertex, shaders.fragment);
    var vao = gl.createVertexArray();

    // Uniform locations
    var loc = {
      uResolution: gl.getUniformLocation(program, 'uResolution'),
      uTime: gl.getUniformLocation(program, 'uTime'),
      uWavePhase: gl.getUniformLocation(program, 'uWavePhase'),
      uTimeOfDay: gl.getUniformLocation(program, 'uTimeOfDay'),
      uSunElevation: gl.getUniformLocation(program, 'uSunElevation'),
      uTideLevel: gl.getUniformLocation(program, 'uTideLevel'),
      uFogDensity: gl.getUniformLocation(program, 'uFogDensity'),
      uWindSpeed: gl.getUniformLocation(program, 'uWindSpeed'),
      uBeamAngle: gl.getUniformLocation(program, 'uBeamAngle'),
      uFoghornPulse: gl.getUniformLocation(program, 'uFoghornPulse'),
      uPointer: gl.getUniformLocation(program, 'uPointer'),
      uRipples: gl.getUniformLocation(program, 'uRipples[0]'),
      uActiveRipples: gl.getUniformLocation(program, 'uActiveRipples'),
      uLanterns: gl.getUniformLocation(program, 'uLanterns[0]'),
      uLanternCount: gl.getUniformLocation(program, 'uLanternCount')
    };

    var opts = initialOptions || {};
    var state = {
      timeOfDay: typeof opts.timeOfDay === 'number' ? wrapHours(opts.timeOfDay) : 19.2,
      tideLevel: typeof opts.tideLevel === 'number' ? clamp(opts.tideLevel, 0.0, 1.0) : 0.58,
      fogDensity: typeof opts.fogDensity === 'number' ? clamp(opts.fogDensity, 0.0, 1.0) : 0.35,
      windSpeed: typeof opts.windSpeed === 'number' ? clamp(opts.windSpeed, 0.0, 1.0) : 0.42,
      reducedMotion: Boolean(opts.reducedMotion),
      autoTime: Boolean(opts.autoTime)
    };

    // Dynamic simulation state
    var simTime = 0.0;
    var wavePhase = 0.0;
    var beamAngle = 2.65; // Start sweeping gently across the bay
    var foghornPulse = 0.0;
    var pointerTargetX = 0.0;
    var pointerTargetY = 0.0;
    var pointerX = 0.0;
    var pointerY = 0.0;

    // Flat typed arrays for zero-GC uniform uploads
    var rippleData = new Float32Array(MAX_RIPPLES * 4);
    var activeRippleCount = 0;

    var lanternList = [];
    var lanternData = new Float32Array(MAX_LANTERNS * 4);
    var lanternCounter = 1;
    var lanternDirty = true;

    // Cached layout & adaptive resolution scaling state
    var cssW = 1;
    var cssH = 1;
    var baseDpr = 1;
    var renderScale = 1.0;
    var width = 1;
    var height = 1;
    var emaFrameMs = 16.6;
    var slowFrames = 0;
    var fastFrames = 0;
    var lastScaleChangeAt = 0;

    var destroyed = false;
    var rafId = 0;
    var lastNow = 0;

    // Pre-bind program & VAO once
    gl.useProgram(program);
    gl.bindVertexArray(vao);

    function syncLanternBuffer() {
      var count = lanternList.length;
      for (var i = 0; i < count; i++) {
        var L = lanternList[i];
        var base = i * 4;
        lanternData[base] = L.worldX;
        lanternData[base + 1] = L.worldZ;
        lanternData[base + 2] = L.spawnTime;
        lanternData[base + 3] = L.hueOffset;
      }
      lanternDirty = true;
    }

    function applyCanvasSize() {
      var effDpr = baseDpr * renderScale;
      var targetW = Math.max(1, Math.round(cssW * effDpr));
      var targetH = Math.max(1, Math.round(cssH * effDpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      width = targetW;
      height = targetH;
      gl.viewport(0, 0, width, height);
    }

    function pruneExpiredRipples() {
      if (activeRippleCount === 0) return;
      var writeIdx = 0;
      for (var i = 0; i < activeRippleCount; i++) {
        var src = i * 4;
        var age = simTime - rippleData[src + 2];
        if (age >= 0.0 && age < RIPPLE_LIFETIME && rippleData[src + 3] > 0.001) {
          if (writeIdx !== i) {
            var dst = writeIdx * 4;
            rippleData[dst] = rippleData[src];
            rippleData[dst + 1] = rippleData[src + 1];
            rippleData[dst + 2] = rippleData[src + 2];
            rippleData[dst + 3] = rippleData[src + 3];
          }
          writeIdx++;
        }
      }
      activeRippleCount = writeIdx;
    }

    // Project normalized screen UV (u: 0..1 left-to-right, v: 0..1 top-to-bottom) onto ocean plane
    function screenToOcean(u, v, minDist, maxDist) {
      var cu = clamp(typeof u === 'number' ? u : 0.5, 0.02, 0.98);
      var cv = clamp(typeof v === 'number' ? v : 0.68, 0.02, 0.98);

      var ndcX = cu * 2.0 - 1.0;
      var ndcY = 1.0 - cv * 2.0;
      var aspect = width / Math.max(height, 1);

      var waterY = (state.tideLevel - 0.5) * 0.65;
      var roX = pointerX * 1.15;
      var roY = CAM_BASE_Y + waterY + pointerY * 0.28;
      var roZ = 0.0;

      var yaw = pointerX * 0.055;
      var pitch = CAM_BASE_PITCH + pointerY * 0.032;

      var cosP = Math.cos(pitch);
      var fx = Math.sin(yaw) * cosP;
      var fy = Math.sin(pitch);
      var fz = Math.cos(yaw) * cosP;

      // right = normalize(cross((0,1,0), forward)) = normalize(fz, 0, -fx)
      var rLen = Math.hypot(fz, fx) || 1.0;
      var rx = fz / rLen;
      var ry = 0.0;
      var rz = -fx / rLen;

      // up = cross(forward, right)
      var ux = fy * rz - fz * ry;
      var uy = fz * rx - fx * rz;
      var uz = fx * ry - fy * rx;

      var dx = fx + rx * (ndcX * aspect * CAM_FOV_TAN) + ux * (ndcY * CAM_FOV_TAN);
      var dy = fy + ry * (ndcX * aspect * CAM_FOV_TAN) + uy * (ndcY * CAM_FOV_TAN);
      var dz = fz + rz * (ndcX * aspect * CAM_FOV_TAN) + uz * (ndcY * CAM_FOV_TAN);

      var dLen = Math.hypot(dx, dy, dz) || 1.0;
      dx /= dLen;
      dy /= dLen;
      dz /= dLen;

      // If clicked above horizon, clamp gently onto the water just below the horizon
      if (dy > -0.055) {
        dy = -0.068;
        var reLen = Math.hypot(dx, dy, dz) || 1.0;
        dx /= reLen;
        dy /= reLen;
        dz /= reLen;
      }

      var t = (waterY - roY) / dy;
      t = clamp(t, minDist, maxDist);

      return {
        x: roX + dx * t,
        z: roZ + dz * t
      };
    }

    function resize() {
      if (destroyed) return;
      baseDpr = Math.min(global.devicePixelRatio || 1, MAX_DPR);
      var rect = canvas.getBoundingClientRect();
      cssW = Math.max(1, Math.round(rect.width || canvas.clientWidth || global.innerWidth || 1));
      cssH = Math.max(1, Math.round(rect.height || canvas.clientHeight || global.innerHeight || 1));
      applyCanvasSize();
    }

    function setState(partial) {
      if (!partial || typeof partial !== 'object') return;
      if (typeof partial.timeOfDay === 'number' && isFinite(partial.timeOfDay)) {
        state.timeOfDay = wrapHours(partial.timeOfDay);
      }
      if (typeof partial.tideLevel === 'number' && isFinite(partial.tideLevel)) {
        state.tideLevel = clamp(partial.tideLevel, 0.0, 1.0);
      }
      if (typeof partial.fogDensity === 'number' && isFinite(partial.fogDensity)) {
        state.fogDensity = clamp(partial.fogDensity, 0.0, 1.0);
      }
      if (typeof partial.windSpeed === 'number' && isFinite(partial.windSpeed)) {
        state.windSpeed = clamp(partial.windSpeed, 0.0, 1.0);
      }
      if (typeof partial.reducedMotion === 'boolean') {
        state.reducedMotion = partial.reducedMotion;
      }
    }

    function getState() {
      return {
        timeOfDay: state.timeOfDay,
        tideLevel: state.tideLevel,
        fogDensity: state.fogDensity,
        windSpeed: state.windSpeed,
        reducedMotion: state.reducedMotion,
        wavePhase: wavePhase,
        beamAngle: beamAngle,
        sunElevation: computeSunElevation(state.timeOfDay),
        lanternCount: lanternList.length,
        autoTime: state.autoTime,
        renderScale: renderScale
      };
    }

    function setPointer(nx, ny) {
      if (typeof nx === 'number' && isFinite(nx)) {
        pointerTargetX = clamp(nx, -1.0, 1.0);
      }
      if (typeof ny === 'number' && isFinite(ny)) {
        pointerTargetY = clamp(ny, -1.0, 1.0);
      }
    }

    function addRipple(uvx, uvy, strength) {
      var str = typeof strength === 'number' && isFinite(strength) ? clamp(strength, 0.05, 2.0) : 1.0;
      var hit = screenToOcean(uvx, uvy, 3.2, 52.0);
      pruneExpiredRipples();
      var slot;
      if (activeRippleCount < MAX_RIPPLES) {
        slot = activeRippleCount++;
      } else {
        // Shift out oldest ripple (index 0) and append at end
        rippleData.copyWithin(0, 4, MAX_RIPPLES * 4);
        slot = MAX_RIPPLES - 1;
      }
      var base = slot * 4;
      rippleData[base] = hit.x;
      rippleData[base + 1] = hit.z;
      rippleData[base + 2] = simTime;
      rippleData[base + 3] = str;
    }

    function addLantern(options) {
      var o = options || {};
      var id = (o.id !== undefined && o.id !== null && String(o.id).length > 0)
        ? String(o.id)
        : 'lantern-' + (lanternCounter++);

      var u = typeof o.u === 'number' && isFinite(o.u) ? o.u : (0.28 + Math.random() * 0.44);
      var v = typeof o.v === 'number' && isFinite(o.v) ? o.v : (0.60 + Math.random() * 0.24);
      var hit = screenToOcean(u, v, 5.5, 42.0);

      var hueOffset = typeof o.hueOffset === 'number' && isFinite(o.hueOffset)
        ? o.hueOffset
        : ((lanternCounter * 0.37) % 1.0) - 0.5;

      // Replace existing lantern if same id is passed, otherwise FIFO cap at MAX_LANTERNS
      var existingIdx = -1;
      for (var i = 0; i < lanternList.length; i++) {
        if (lanternList[i].id === id) {
          existingIdx = i;
          break;
        }
      }

      var entry = {
        id: id,
        worldX: hit.x,
        worldZ: hit.z,
        spawnTime: simTime,
        hueOffset: hueOffset,
        note: typeof o.note === 'string' ? o.note : ''
      };

      if (existingIdx >= 0) {
        lanternList[existingIdx] = entry;
      } else {
        if (lanternList.length >= MAX_LANTERNS) {
          lanternList.shift();
        }
        lanternList.push(entry);
      }

      syncLanternBuffer();
      return id;
    }

    function clearLanterns() {
      lanternList.length = 0;
      lanternData.fill(0.0);
      lanternDirty = true;
    }

    function setAutoTime(enabled) {
      state.autoTime = Boolean(enabled);
    }

    function triggerFoghornPulse() {
      foghornPulse = 1.0;
    }

    function handleContextLost(e) {
      e.preventDefault();
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }

    function renderFrame(now) {
      if (destroyed) return;
      rafId = requestAnimationFrame(renderFrame);

      if (global.document && global.document.hidden) {
        lastNow = now;
        return;
      }

      if (!lastNow) lastNow = now;
      var frameMs = now - lastNow;
      var rawDt = Math.min(frameMs * 0.001, 0.05);
      lastNow = now;

      // Hysteresis-based adaptive resolution scaling (never calls getBoundingClientRect)
      if (frameMs > 4.0 && frameMs < 100.0) {
        emaFrameMs = emaFrameMs * 0.88 + frameMs * 0.12;
        if (emaFrameMs > 22.0) {
          slowFrames++;
          fastFrames = 0;
          if (slowFrames >= 20 && renderScale > MIN_RENDER_SCALE && (now - lastScaleChangeAt) > 1200) {
            renderScale = Math.max(MIN_RENDER_SCALE, Math.round((renderScale - 0.08) * 100) / 100);
            slowFrames = 0;
            lastScaleChangeAt = now;
            applyCanvasSize();
          }
        } else if (emaFrameMs < 13.0) {
          fastFrames++;
          slowFrames = 0;
          if (fastFrames >= 35 && renderScale < MAX_RENDER_SCALE && (now - lastScaleChangeAt) > 2000) {
            renderScale = Math.min(MAX_RENDER_SCALE, Math.round((renderScale + 0.08) * 100) / 100);
            fastFrames = 0;
            lastScaleChangeAt = now;
            applyCanvasSize();
          }
        } else {
          slowFrames = 0;
          fastFrames = 0;
        }
      }

      // Calm breathing slowdown in reducedMotion mode
      var motionScale = state.reducedMotion ? 0.14 : 1.0;
      var dt = rawDt * motionScale;

      simTime += dt;
      // Swell breathing cadence synchronized with audio surf envelope
      wavePhase += dt * (0.68 + state.windSpeed * 0.42);
      // Lighthouse Fresnel optic rotation (~1 revolution per 16s)
      beamAngle = (beamAngle + dt * 0.38) % TAU;

      if (state.autoTime) {
        // Gentle real-time progression (~0.24 hours/sec)
        state.timeOfDay = wrapHours(state.timeOfDay + rawDt * (state.reducedMotion ? 0.06 : 0.24));
      }

      if (foghornPulse > 0.001) {
        foghornPulse = Math.max(0.0, foghornPulse - rawDt * 0.30);
      }

      // Smooth critically-damped pointer parallax
      var damp = 1.0 - Math.exp(-rawDt * (state.reducedMotion ? 2.5 : 5.5));
      pointerX += (pointerTargetX - pointerX) * damp;
      pointerY += (pointerTargetY - pointerY) * damp;

      pruneExpiredRipples();

      var sunEl = computeSunElevation(state.timeOfDay);

      gl.uniform2f(loc.uResolution, width, height);
      gl.uniform1f(loc.uTime, simTime);
      gl.uniform1f(loc.uWavePhase, wavePhase);
      gl.uniform1f(loc.uTimeOfDay, state.timeOfDay);
      gl.uniform1f(loc.uSunElevation, sunEl);
      gl.uniform1f(loc.uTideLevel, state.tideLevel);
      gl.uniform1f(loc.uFogDensity, state.fogDensity);
      gl.uniform1f(loc.uWindSpeed, state.windSpeed);
      gl.uniform1f(loc.uBeamAngle, beamAngle);
      gl.uniform1f(loc.uFoghornPulse, foghornPulse);
      gl.uniform2f(loc.uPointer, pointerX, pointerY);
      gl.uniform1i(loc.uActiveRipples, activeRippleCount);
      if (activeRippleCount > 0) {
        gl.uniform4fv(loc.uRipples, rippleData);
      }
      if (lanternDirty) {
        gl.uniform4fv(loc.uLanterns, lanternData);
        gl.uniform1i(loc.uLanternCount, lanternList.length);
        lanternDirty = false;
      }

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    canvas.addEventListener('webglcontextlost', handleContextLost, false);
    resize();
    rafId = requestAnimationFrame(renderFrame);

    function destroy() {
      if (destroyed) return;
      destroyed = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      canvas.removeEventListener('webglcontextlost', handleContextLost, false);
      if (vao) {
        gl.deleteVertexArray(vao);
        vao = null;
      }
      if (program) {
        gl.deleteProgram(program);
        program = null;
      }
    }

    return {
      setState: setState,
      getState: getState,
      setPointer: setPointer,
      addRipple: addRipple,
      addLantern: addLantern,
      clearLanterns: clearLanterns,
      setAutoTime: setAutoTime,
      triggerFoghornPulse: triggerFoghornPulse,
      resize: resize,
      destroy: destroy
    };
  }

  global.TideEngine = {
    create: createEngine
  };
})(window);
