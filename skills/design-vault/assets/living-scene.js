/**
 * LivingScene — Zero-Dependency WebGL2 2.5D Depth Living-Scroll Engine
 * (with automatic Canvas 2D fallback when WebGL2 is unavailable)
 *
 * Four-Channel RGBA Control Map Protocol:
 *   R = Depth (1.0 = nearest eave/pillar/parapet, 0.0 = far sky/mist)
 *   G = Water & Wetness (0.60..1.0 = open water ripples; 0.15..0.55 = wet stone sheen)
 *   B = Warm Light Emitters (lanterns, lattice windows; toggled & relit by time-of-day)
 *   A = Breeze Sway (willow tips, hanging lantern tassel, umbrella rim)
 *
 * Single-line mount:
 *   const scene = LivingScene.create(canvas, { manifest, initialNodeId });
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.LivingScene = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var MAX_LAMPS = 8;
  var MAX_RIPPLES = 16;
  var CTRL_DEFAULT_W = 800;
  var CTRL_DEFAULT_H = 450;

  var SKY_PRESETS = {
    dawn:  { grade: [0.98, 1.01, 1.04], mistCol: [0.68, 0.75, 0.80], mistMul: 1.05, lampAuto: 0.58, exposure: 1.04, nightDark: 0.10 },
    day:   { grade: [1.00, 1.04, 1.02], mistCol: [0.74, 0.81, 0.82], mistMul: 0.92, lampAuto: 0.28, exposure: 1.12, nightDark: 0.02 },
    dusk:  { grade: [0.94, 0.98, 0.97], mistCol: [0.46, 0.55, 0.58], mistMul: 1.08, lampAuto: 0.98, exposure: 0.95, nightDark: 0.22 },
    night: { grade: [0.70, 0.82, 0.90], mistCol: [0.14, 0.22, 0.26], mistMul: 1.14, lampAuto: 1.28, exposure: 0.76, nightDark: 0.44 }
  };

  var WEATHER_PRESETS = {
    rain:  { rain: 1.0, snow: 0.0, wind: 0.55, mist: 1.00, ripple: 1.00 },
    snow:  { rain: 0.0, snow: 1.0, wind: 0.35, mist: 0.85, ripple: 0.18 },
    wind:  { rain: 0.22, snow: 0.0, wind: 1.35, mist: 0.52, ripple: 0.65 },
    clear: { rain: 0.0, snow: 0.0, wind: 0.20, mist: 0.26, ripple: 0.08 }
  };

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(edge0, edge1, x) {
    var t = clamp((x - edge0) / (edge1 - edge0 || 1), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  function resolveAutoSky() {
    var h = new Date().getHours();
    if (h >= 5 && h < 8) return "dawn";
    if (h >= 8 && h < 17) return "day";
    if (h >= 17 && h < 20) return "dusk";
    return "night";
  }

  function loadImage(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      if (/^https?:/i.test(src)) img.crossOrigin = "anonymous";
      img.onload = function () {
        if (typeof img.decode === "function") {
          img.decode().then(function () { resolve(img); }, function () { resolve(img); });
        } else {
          resolve(img);
        }
      };
      img.onerror = function (err) { reject(err || new Error("Image load failed: " + src)); };
      img.src = src;
    });
  }

  /* -------------------------------------------------------------------------
     Synthesize RGBA 4-Channel Control Canvas when no external control map
     is provided (or for custom user-dropped images).
     ------------------------------------------------------------------------- */
  function synthesizeControlCanvas(node, albedoImg) {
    var w = CTRL_DEFAULT_W;
    var h = CTRL_DEFAULT_H;
    var c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    var ctx = c.getContext("2d", { willReadFrequently: true });
    var imgData = ctx.createImageData(w, h);
    var d = imgData.data;

    var horizonV = typeof node.horizon_v === "number" ? clamp(node.horizon_v, 0.15, 0.88) : 0.56;
    var ch = node.channels || {};
    var lamps = Array.isArray(node.lamps) ? node.lamps : [];

    // Optional luminance sampling from albedo for smarter sky/warm heuristics
    var srcPixels = null;
    if (albedoImg) {
      try {
        var tmp = document.createElement("canvas");
        tmp.width = w;
        tmp.height = h;
        var tctx = tmp.getContext("2d", { willReadFrequently: true });
        tctx.drawImage(albedoImg, 0, 0, w, h);
        srcPixels = tctx.getImageData(0, 0, w, h).data;
      } catch (_e) {
        srcPixels = null;
      }
    }

    // Helper: polygon rasterizer into alpha buffer
    function rasterPolys(polys) {
      if (!polys || !polys.length) return null;
      var pc = document.createElement("canvas");
      pc.width = w;
      pc.height = h;
      var pctx = pc.getContext("2d", { willReadFrequently: true });
      pctx.fillStyle = "#fff";
      for (var i = 0; i < polys.length; i++) {
        var poly = polys[i];
        if (!poly || poly.length < 3) continue;
        pctx.beginPath();
        pctx.moveTo(poly[0][0] * w, poly[0][1] * h);
        for (var j = 1; j < poly.length; j++) {
          pctx.lineTo(poly[j][0] * w, poly[j][1] * h);
        }
        pctx.closePath();
        pctx.fill();
      }
      return pctx.getImageData(0, 0, w, h).data;
    }

    var fgBuf = rasterPolys(ch.solid_foreground_polygons || ch.foreground_polygons);
    var waterBuf = rasterPolys(ch.water_polygons);
    var wetBuf = rasterPolys(ch.wet_polygons);
    var hasExplicitWater = !!(ch.water_polygons && ch.water_polygons.length);

    for (var y = 0; y < h; y++) {
      var v = y / (h - 1);
      var groundT = clamp((v - horizonV) / Math.max(0.08, 1 - horizonV), 0, 1);
      // Natural depth: far sky above horizon -> gentle foreground near bottom
      var baseDepth = v < horizonV
        ? lerp(0.06, 0.22, clamp(v / Math.max(0.05, horizonV), 0, 1))
        : 0.22 + 0.62 * Math.pow(groundT, 1.15);

      for (var x = 0; x < w; x++) {
        var u = x / (w - 1);
        var idx = (y * w + x) * 4;

        var depth = baseDepth;
        var water = 0;
        var warm = 0;
        var breeze = 0;

        if (fgBuf && fgBuf[idx + 3] > 12) {
          depth = Math.max(depth, 0.92 * (fgBuf[idx + 3] / 255));
        }

        if (hasExplicitWater) {
          if (waterBuf && waterBuf[idx + 3] > 12) water = 0.93 * (waterBuf[idx + 3] / 255);
          if (wetBuf && wetBuf[idx + 3] > 12) water = Math.max(water, 0.42 * (wetBuf[idx + 3] / 255));
        } else if (node._isCustomAuto && v > horizonV + 0.04) {
          // Gentle wet sheen near bottom so freshly dropped photos respond subtly even before painting
          water = 0.36 * smoothstep(horizonV + 0.04, horizonV + 0.26, v);
        }

        if (srcPixels) {
          var sr = srcPixels[idx];
          var sg = srcPixels[idx + 1];
          var sb = srcPixels[idx + 2];
          var luma = Math.max(sr, sg, sb);
          // Heuristic dark top eaves/vignette frame -> slightly closer depth
          if (v < 0.22 && luma < 52) {
            depth = Math.max(depth, 0.80 * (1 - luma / 52));
          }
          // Subtle warm pixel detection for unmasked photos
          var warmIdx = (sr - sb) * 0.72 + (sr - sg) * 0.32;
          if (warmIdx > 34 && sr > 130 && v > 0.12 && v < 0.85) {
            warm = Math.max(warm, clamp((warmIdx - 34) / 60, 0, 0.85));
          }
        }

        for (var li = 0; li < lamps.length; li++) {
          var lp = lamps[li];
          var du = (u - lp.u) / Math.max(0.015, (lp.r || 0.05) * 0.65);
          var dv = (v - lp.v) / Math.max(0.02, (lp.r || 0.05) * 0.85);
          var dist2 = du * du + dv * dv;
          if (dist2 < 3.5) {
            warm = Math.max(warm, Math.exp(-dist2 * 1.4));
          }
        }

        if (ch.breeze_zones) {
          for (var bi = 0; bi < ch.breeze_zones.length; bi++) {
            var bz = ch.breeze_zones[bi];
            var bdu = (u - bz.u) / Math.max(0.01, bz.ru || 0.06);
            var bdv = (v - bz.v) / Math.max(0.01, bz.rv || 0.09);
            var bd = Math.sqrt(bdu * bdu + bdv * bdv);
            if (bd < 1) {
              breeze = Math.max(breeze, Math.pow(1 - bd, 1.4) * (bz.weight || 0.8));
            }
          }
        }

        d[idx]     = Math.round(clamp(depth, 0, 1) * 255);
        d[idx + 1] = Math.round(clamp(water, 0, 1) * 255);
        d[idx + 2] = Math.round(clamp(warm, 0, 1) * 255);
        // High-opacity encoding [127..255]: 255 = still, 127 = max breeze (immune to Canvas2D premultiply zeroing)
        d[idx + 3] = Math.round(255 - clamp(breeze, 0, 1) * 128);
      }
    }

    ctx.putImageData(imgData, 0, 0);
    return c;
  }

  /* -------------------------------------------------------------------------
     GLSL Shaders (WebGL2)
     ------------------------------------------------------------------------- */
  var VERT_SRC = [
    "#version 300 es",
    "precision highp float;",
    "const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));",
    "out vec2 vScreenUV;",
    "void main() {",
    "  vec2 p = POS[gl_VertexID];",
    "  vScreenUV = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);",
    "  gl_Position = vec4(p, 0.0, 1.0);",
    "}"
  ].join("\n");

  var FRAG_SRC = [
    "#version 300 es",
    "precision highp float;",
    "in vec2 vScreenUV;",
    "out vec4 outColor;",
    "",
    "uniform sampler2D uAlbedo;",
    "uniform sampler2D uControl;",
    "uniform sampler2D uAlbedoPrev;",
    "uniform sampler2D uControlPrev;",
    "",
    "uniform vec2 uResolution;",
    "uniform float uImgAspect;",
    "uniform float uTime;",
    "uniform float uMotionScale;",
    "",
    "// Current & previous camera (center.xy, zoom, parallaxAmp)",
    "uniform vec4 uCamCurr;",
    "uniform vec4 uCamPrev;",
    "uniform vec2 uPointer;",
    "uniform float uDollyAmp;",
    "uniform float uHorizonV;",
    "uniform float uHorizonPrev;",
    "",
    "// Transition state",
    "uniform float uTrans;",
    "uniform vec2 uPortalUV;",
    "uniform int uHasPrev;",
    "",
    "// Atmosphere & weather",
    "uniform vec3 uSkyGrade;",
    "uniform vec3 uMistCol;",
    "uniform float uMistStrength;",
    "uniform float uExposure;",
    "uniform float uNightDark;",
    "uniform float uRainAmt;",
    "uniform float uSnowAmt;",
    "uniform float uWindAmt;",
    "uniform float uRippleAmt;",
    "uniform float uLampAuto;",
    "",
    "// Eave drips: vec4(u0, u1, vTopLeft, vTopRight), count",
    "uniform vec4 uEaveDripBox;",
    "uniform float uEaveDripCount;",
    "",
    "// Interactive lamps: pos=(u, v, radius, reflV), state=0..1, reflU",
    "uniform int uLampCount;",
    "uniform vec4 uLampPos[" + MAX_LAMPS + "];",
    "uniform float uLampState[" + MAX_LAMPS + "];",
    "uniform float uLampReflU[" + MAX_LAMPS + "];",
    "",
    "// Interactive water ripples: (u, v, birthTime, strength)",
    "uniform int uActiveRipples;",
    "uniform vec4 uRipples[" + MAX_RIPPLES + "];",
    "",
    "// Studio overlay mode: 0=none, 1=all, 2=water, 3=lamp, 4=depth, 5=breeze",
    "uniform int uOverlayMode;",
    "uniform float uShowHorizonGuide;",
    "",
    "float hash12(vec2 p) {",
    "  vec3 p3 = fract(vec3(p.xyx) * 0.1031);",
    "  p3 += dot(p3, p3.yzx + 33.33);",
    "  return fract((p3.x + p3.y) * p3.z);",
    "}",
    "",
    "vec2 hash22(vec2 p) {",
    "  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));",
    "  p3 += dot(p3, p3.yzx + 33.33);",
    "  return fract((p3.xx + p3.yz) * p3.zy);",
    "}",
    "",
    "vec2 screenToBaseUV(vec2 sUV, vec4 cam, float dolly) {",
    "  float viewAspect = uResolution.x / max(1.0, uResolution.y);",
    "  vec2 cover = sUV - 0.5;",
    "  if (viewAspect > uImgAspect) {",
    "    cover.y *= uImgAspect / viewAspect;",
    "  } else {",
    "    cover.x *= viewAspect / uImgAspect;",
    "  }",
    "  float z = max(0.5, cam.z) * (1.0 + dolly);",
    "  return cam.xy + cover / z;",
    "}",
    "",
    "// Smooth 2D value noise & FBM for drifting valley mist and continuous capillary water waves",
    "float vnoise(vec2 p) {",
    "  vec2 i = floor(p);",
    "  vec2 f = fract(p);",
    "  vec2 u = f * f * (3.0 - 2.0 * f);",
    "  float a = hash12(i);",
    "  float b = hash12(i + vec2(1.0, 0.0));",
    "  float c = hash12(i + vec2(0.0, 1.0));",
    "  float d = hash12(i + vec2(1.0, 1.0));",
    "  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);",
    "}",
    "",
    "// Analytic value-noise height + gradient vec3(h, dh/dx, dh/dy) for physical water normal field",
    "vec3 vnoiseGrad(vec2 p) {",
    "  vec2 i = floor(p);",
    "  vec2 f = fract(p);",
    "  vec2 u = f * f * (3.0 - 2.0 * f);",
    "  vec2 du = 6.0 * f * (1.0 - f);",
    "  float a = hash12(i);",
    "  float b = hash12(i + vec2(1.0, 0.0));",
    "  float c = hash12(i + vec2(0.0, 1.0));",
    "  float d = hash12(i + vec2(1.0, 1.0));",
    "  float k0 = b - a;",
    "  float k1 = c - a;",
    "  float k2 = a - b - c + d;",
    "  float val = a + k0 * u.x + k1 * u.y + k2 * u.x * u.y;",
    "  vec2 grad = du * vec2(k0 + k2 * u.y, k1 + k2 * u.x);",
    "  return vec3(val, grad);",
    "}",
    "",
    "// 1. Continuous 2D Capillary Water Wave Normal Field (makes the whole canal surface breathe & shimmer like real video)",
    "vec2 capillaryWaterNormal(vec2 uv, float horizonV, float t, float windAmt, float rainAmt) {",
    "  float dy = max(0.012, uv.y - horizonV);",
    "  float depthT = clamp(dy / max(0.08, 1.0 - horizonV), 0.0, 1.0);",
    "  // Perspective frequency: fine dense ripples near far bridge, broader supple waves in foreground",
    "  float freqX = mix(42.0, 13.0, pow(max(0.0001, depthT), 0.65));",
    "  float squash = mix(4.6, 2.4, depthT);",
    "  vec2 wp = vec2(uv.x * uImgAspect * freqX, dy * freqX * squash);",
    "  vec3 n1 = vnoiseGrad(wp + vec2(t * 0.48, -t * 0.32));",
    "  vec3 n2 = vnoiseGrad(wp * 2.05 + vec2(-t * 0.64, -t * 0.41) + vec2(17.3, 9.1));",
    "  vec3 n3 = vnoiseGrad(wp * 4.10 + vec2(t * 0.92, t * 0.36) + vec2(31.7, 23.4));",
    "  vec2 g = n1.yz * 0.55 + n2.yz * 0.32 + n3.yz * (0.14 + 0.14 * rainAmt);",
    "  float energy = (0.45 + 0.40 * windAmt + 0.35 * rainAmt) * smoothstep(horizonV + 0.004, horizonV + 0.055, uv.y);",
    "  return g * energy;",
    "}",
    "",
    "// 2. Physical Raindrop Impact Normal Perturbation (true 2D slope waves instead of fake white circles!)",
    "vec2 raindropRingNormal(vec2 uv, float horizonV, float t, float amt) {",
    "  if (amt < 0.02 || uv.y <= horizonV + 0.006) return vec2(0.0);",
    "  float depthT = clamp((uv.y - horizonV) / max(0.08, 1.0 - horizonV), 0.0, 1.0);",
    "  vec2 normAcc = vec2(0.0);",
    "  for (int layer = 0; layer < 3; layer++) {",
    "    float fl = float(layer);",
    "    float bandW = (layer == 0) ? (1.0 - smoothstep(0.16, 0.46, depthT))",
    "                : ((layer == 1) ? (smoothstep(0.12, 0.40, depthT) * (1.0 - smoothstep(0.56, 0.86, depthT)))",
    "                                : smoothstep(0.50, 0.82, depthT));",
    "    if (bandW < 0.02) continue;",
    "    float cellFreqX = (layer == 0) ? 24.0 : ((layer == 1) ? 13.0 : 7.4);",
    "    float squash = (layer == 0) ? 3.3 : ((layer == 1) ? 2.6 : 2.15);",
    "    vec2 p = vec2(uv.x * uImgAspect * cellFreqX, (uv.y - horizonV) * cellFreqX * squash) + vec2(fl * 11.3, fl * 5.7);",
    "    vec2 cell = floor(p);",
    "    vec2 f = fract(p);",
    "    for (int oy = -1; oy <= 1; oy++) {",
    "      for (int ox = -1; ox <= 1; ox++) {",
    "        vec2 nCell = cell + vec2(float(ox), float(oy));",
    "        vec2 rnd = hash22(nCell + fl * 31.1);",
    "        float period = 1.35 + rnd.x * 1.25;",
    "        float cycle = floor((t + rnd.y * 19.0) / period);",
    "        float gate = step(1.0 - clamp(amt * 0.68, 0.0, 0.80), hash12(nCell + cycle * 7.1));",
    "        if (gate < 0.5) continue;",
    "        float age = fract((t + rnd.y * 19.0) / period);",
    "        vec2 center = vec2(float(ox), float(oy)) + 0.20 + rnd * 0.60;",
    "        vec2 d = f - center;",
    "        float dist = length(d);",
    "        float radius = 0.04 + (1.0 - pow(max(0.0001, 1.0 - age), 1.25)) * 0.62;",
    "        float delta = dist - radius;",
    "        float bw = 0.036 + age * 0.032;",
    "        float rw = delta / bw;",
    "        if (abs(rw) > 2.8) continue;",
    "        // Multi-ring capillary wave packet derivative (bright crest + dark trough relief!)",
    "        float waveSlope = sin(delta * 46.0) * exp(-rw * rw);",
    "        float invAge = 1.0 - age;",
    "        float env = smoothstep(0.0, 0.06, age) * invAge * invAge * bandW;",
    "        vec2 dir = d / (dist + 0.012);",
    "        normAcc += dir * (waveSlope * env);",
    "      }",
    "    }",
    "  }",
    "  float horizonFade = smoothstep(horizonV + 0.008, horizonV + 0.06, uv.y);",
    "  return normAcc * (1.35 * horizonFade * amt);",
    "}",
    "",
    "// Wet bluestone / veranda floor raindrop micro-splashes & wet film shimmer",
    "float wetStoneSplash(vec2 uv, float horizonV, float t, float amt) {",
    "  if (amt < 0.04 || uv.y <= horizonV) return 0.0;",
    "  vec2 p = vec2(uv.x * uImgAspect * 30.0, (uv.y - horizonV) * 64.0);",
    "  vec2 cell = floor(p);",
    "  vec2 rnd = hash22(cell);",
    "  float period = 0.95 + rnd.x * 1.25;",
    "  float cycle = floor((t + rnd.y * 13.0) / period);",
    "  float gate = step(0.72, hash12(cell + cycle * 5.3));",
    "  if (gate < 0.5) return 0.0;",
    "  float age = fract((t + rnd.y * 13.0) / period);",
    "  float d = length(fract(p) - (0.24 + rnd * 0.52));",
    "  // Tiny quick crown flash + subtle wet ring",
    "  float crown = exp(-d * d * 95.0) * smoothstep(0.18, 0.0, age) * 1.2;",
    "  float rw = (d - age * 0.34) / 0.045;",
    "  float ring = exp(-rw * rw) * (1.0 - age) * 0.65;",
    "  return (crown + ring) * amt;",
    "}",
    "",
    "// 3. Physical interactive pointer ripples integrated directly into the 2D water normal field",
    "vec2 interactiveRippleNormal(vec2 uv, float horizonV) {",
    "  if (uActiveRipples <= 0) return vec2(0.0);",
    "  vec2 normalAcc = vec2(0.0);",
    "  float depthT = smoothstep(horizonV, 1.0, uv.y);",
    "  float foreshorten = mix(3.2, 2.05, depthT);",
    "  for (int i = 0; i < " + MAX_RIPPLES + "; i++) {",
    "    if (i >= uActiveRipples) break;",
    "    vec4 rp = uRipples[i];",
    "    float nAge = rp.z / 1.85;",
    "    if (nAge <= 0.0 || nAge >= 1.0) continue;",
    "    vec2 d = vec2((uv.x - rp.x) * uImgAspect, (uv.y - rp.y) * foreshorten);",
    "    float dist = length(d);",
    "    float rpDepth = smoothstep(horizonV, 1.0, rp.y);",
    "    float maxR = mix(0.040, 0.110, rpDepth);",
    "    float radius = 0.005 + (1.0 - pow(max(0.0001, 1.0 - nAge), 1.35)) * maxR;",
    "    float bandW = 0.012 + nAge * 0.016;",
    "    float delta = dist - radius;",
    "    float rw = delta / bandW;",
    "    if (abs(rw) > 3.0) continue;",
    "    float wave = sin(delta * (175.0 - rpDepth * 45.0)) * exp(-rw * rw);",
    "    float invN = 1.0 - nAge;",
    "    float env = smoothstep(0.0, 0.06, nAge) * invN * invN * rp.w;",
    "    vec2 dir = d / (dist + 0.007);",
    "    normalAcc += dir * (wave * env * 1.45);",
    "  }",
    "  return clamp(normalAcc, vec2(-2.2), vec2(2.2));",
    "}",
    "",
    "// 4. Continuous camera-shutter motion-blurred rain streaks (no short grid chopping!)",
    "float shutterRainLayer(vec2 baseUV, float t, float cols, float streakLen, float speed, float slant, float density) {",
    "  vec2 aUV = vec2(baseUV.x * uImgAspect, baseUV.y);",
    "  float shearedX = (aUV.x - aUV.y * slant) * cols;",
    "  float colId = floor(shearedX);",
    "  float fx = fract(shearedX);",
    "  float h1 = hash12(vec2(colId, 13.7));",
    "  float h2 = hash12(vec2(colId, 71.3));",
    "  float xCenter = 0.20 + h1 * 0.60;",
    "  // Crisp 1px sub-pixel thread core",
    "  float lateral = smoothstep(0.24, 0.0, abs(fx - xCenter));",
    "  if (lateral <= 0.001) return 0.0;",
    "  // Continuous vertical stream along column",
    "  float colSpeed = speed * (0.82 + 0.36 * h2);",
    "  float streamY = aUV.y / max(0.03, streakLen) - t * colSpeed + h1 * 37.0;",
    "  float segId = floor(streamY);",
    "  if (hash12(vec2(colId, segId)) > density) return 0.0;",
    "  float fy = fract(streamY);",
    "  // Realistic shutter exposure tail: bright leading drop head fading smoothly upward",
    "  float longitudinal = smoothstep(0.02, 0.78, fy) * smoothstep(0.99, 0.80, fy);",
    "  return lateral * longitudinal * (0.45 + 0.55 * hash12(vec2(colId * 1.7, segId)));",
    "}",
    "",
    "// 5. Eave overhang bead condensation + gravity-accelerated streak + stone landing micro-splash",
    "float eaveDrips(vec2 baseUV, float t, vec4 box, float count, float rainAmt) {",
    "  if (count < 0.5 || rainAmt < 0.15) return 0.0;",
    "  if (baseUV.x < box.x - 0.02 || baseUV.x > box.y + 0.02) return 0.0;",
    "  float acc = 0.0;",
    "  int maxN = int(min(count, 16.0));",
    "  for (int i = 0; i < 16; i++) {",
    "    if (i >= maxN) break;",
    "    float fi = float(i);",
    "    float fracU = (fi + 0.5) / max(1.0, count);",
    "    float jitter = (hash12(vec2(fi, 9.1)) - 0.5) * 0.035;",
    "    float duPos = mix(box.x, box.y, fracU) + jitter;",
    "    float dx = abs(baseUV.x - duPos) * uImgAspect;",
    "    if (dx > 0.014) continue;",
    "    float vStart = mix(box.z, box.w, fracU);",
    "    float vEnd = 0.89 + hash12(vec2(fi, 27.5)) * 0.08;",
    "    float period = 1.45 + hash12(vec2(fi, 3.7)) * 1.55;",
    "    float phase = fract((t + hash12(vec2(fi, 19.4)) * 7.0) / period);",
    "    if (phase < 0.24) {",
    "      // Bead gathering & trembling right at the tile eave tip",
    "      float grow = phase / 0.24;",
    "      float bd = length(vec2(dx, baseUV.y - (vStart + 0.002 * grow)));",
    "      acc += smoothstep(0.0026 * grow + 0.0008, 0.0002, bd) * (0.45 + 0.55 * grow);",
    "    } else if (phase < 0.90) {",
    "      // Gravity-accelerated falling shutter streak",
    "      float fp = (phase - 0.24) / 0.66;",
    "      float dropV = vStart + fp * fp * (vEnd - vStart);",
    "      float tailLen = 0.008 + fp * 0.036;",
    "      float dy = baseUV.y - dropV;",
    "      float streak = smoothstep(0.0012, 0.00015, dx) * smoothstep(-tailLen, 0.0, dy) * smoothstep(0.004, -0.001, dy);",
    "      acc += streak * 0.88;",
    "    } else {",
    "      // Tiny splash flash upon hitting bluestone / water below",
    "      float sp = (phase - 0.90) / 0.10;",
    "      float sd = length(vec2(dx * 0.85, (baseUV.y - vEnd) * 2.4));",
    "      float srw = (sd - sp * 0.011) / 0.0032;",
    "      float sRing = exp(-srw * srw) * (1.0 - sp);",
    "      acc += sRing * 0.65;",
    "    }",
    "  }",
    "  return clamp(acc * rainAmt, 0.0, 1.0);",
    "}",
    "",
    "// Gentle depth-occluded night snow (aspect-corrected crisp round flakes)",
    "float snowLayer(vec2 uv, float t, float scale, float speed, float wind) {",
    "  vec2 aspectUV = vec2(uv.x * uImgAspect, uv.y);",
    "  vec2 p = vec2(aspectUV.x * scale + sin(t * 0.55 + uv.y * 5.0) * 0.38 - t * wind * 0.32, aspectUV.y * scale - t * speed);",
    "  vec2 cell = floor(p);",
    "  vec2 f = fract(p);",
    "  vec2 rnd = hash22(cell);",
    "  if (rnd.x > 0.22) return 0.0;",
    "  vec2 center = 0.24 + rnd * 0.52;",
    "  float d = length(f - center);",
    "  float flake = smoothstep(0.115, 0.015, d);",
    "  return flake * (0.42 + 0.58 * rnd.y);",
    "}",
    "",
    "vec3 renderPlate(sampler2D albTex, sampler2D ctlTex, vec2 baseUV, float parallaxAmp, float horizonV, float t) {",
    "  vec2 cUV = clamp(baseUV, 0.002, 0.998);",
    "  // Wide-kernel low-frequency depth for rigid-body parallax (prevents lantern bending & pillar edge smearing)",
    "  float dC = texture(ctlTex, cUV).r;",
    "  float dL = texture(ctlTex, clamp(cUV + vec2(-0.032, 0.0), 0.002, 0.998)).r;",
    "  float dR = texture(ctlTex, clamp(cUV + vec2( 0.032, 0.0), 0.002, 0.998)).r;",
    "  float dU = texture(ctlTex, clamp(cUV + vec2(0.0, -0.045), 0.002, 0.998)).r;",
    "  float dD = texture(ctlTex, clamp(cUV + vec2(0.0,  0.045), 0.002, 0.998)).r;",
    "  float parallaxDepth = (dC * 2.0 + dL + dR + dU + dD) / 6.0;",
    "  float edgeGrad = abs(dR - dL) + abs(dD - dU);",
    "  float edgeDamp = 1.0 - smoothstep(0.12, 0.45, edgeGrad) * 0.65;",
    "  // Organic handheld cinema breathing even when pointer is resting",
    "  vec2 camBreath = vec2(sin(t * 0.37) * 0.24 + sin(t * 0.61) * 0.10, cos(t * 0.29) * 0.18) * uMotionScale;",
    "  vec2 effPointer = clamp(uPointer + camBreath, vec2(-1.15), vec2(1.15));",
    "  vec2 pOff = effPointer * min(parallaxAmp, 0.0085) * edgeDamp * uMotionScale;",
    "  vec2 uv = clamp(baseUV - (parallaxDepth - 0.45) * pOff, 0.002, 0.998);",
    "  vec4 ctrl = texture(ctlTex, uv);",
    "  // Sharp high-frequency depth kept strictly for crisp mist & rain occlusion!",
    "  float depth = ctrl.r;",
    "",
    "  // A-channel subtle foliage breeze (kept strictly away from rigid lanterns/architecture)",
    "  float breezeW = clamp((1.0 - ctrl.a) * 2.0, 0.0, 1.0);",
    "  if (breezeW > 0.01 && uMotionScale > 0.01) {",
    "    float gust = sin(t * 1.35 + uv.x * 8.0 - uv.y * 3.0) * 0.65 + sin(t * 2.4 + uv.x * 14.0) * 0.35;",
    "    float gustEnv = 0.65 + 0.35 * sin(t * 0.42 + uv.x * 2.1);",
    "    vec2 sway = vec2(gust * 0.0011, abs(gust) * 0.0004) * breezeW * uWindAmt * gustEnv * uMotionScale;",
    "    uv = clamp(uv + sway, 0.002, 0.998);",
    "    ctrl = texture(ctlTex, uv);",
    "    depth = ctrl.r;",
    "    breezeW = clamp((1.0 - ctrl.a) * 2.0, 0.0, 1.0);",
    "  }",
    "",
    "  float gMask = ctrl.g;",
    "  float waterMask = smoothstep(0.56, 0.78, gMask);",
    "  float wetMask = smoothstep(0.12, 0.36, gMask) * (1.0 - waterMask);",
    "  float warmMask = ctrl.b;",
    "",
    "  // Unified 2D Physical Water Normal Field (capillary FBM + raindrop wave derivatives + pointer ripples)",
    "  vec2 waterN = vec2(0.0);",
    "  float waterNear = smoothstep(horizonV + 0.015, 1.0, uv.y);",
    "  vec2 sampleUV = uv;",
    "  if (waterMask > 0.01) {",
    "    if (uMotionScale > 0.01) {",
    "      waterN += capillaryWaterNormal(uv, horizonV, t, uWindAmt, uRainAmt);",
    "      waterN += raindropRingNormal(uv, horizonV, t, uRippleAmt);",
    "    }",
    "    waterN += interactiveRippleNormal(uv, horizonV);",
    "    // Physical water reflection refraction: shoreline-damped via waterMask^2 so boat/pillar edges never bleed!",
    "    float shoreSafe = waterMask * waterMask;",
    "    vec2 refractAmp = vec2(0.0016 + 0.0022 * waterNear, 0.0007 + 0.0011 * waterNear);",
    "    sampleUV = clamp(uv + waterN * refractAmp * shoreSafe, 0.002, 0.998);",
    "    // Verify refracted tap stays inside water; fall back to unrefracted uv near solid boat hulls",
    "    float tapWater = smoothstep(0.45, 0.70, texture(ctlTex, sampleUV).g);",
    "    sampleUV = mix(uv, sampleUV, tapWater);",
    "  }",
    "",
    "  vec3 col = texture(albTex, sampleUV).rgb;",
    "  float rawLuma = dot(col, vec3(0.299, 0.587, 0.114));",
    "",
    "  // Moody Jiangnan emerald-ink cinema grading (aligned to v2/v5 reference footage palette #030A05 / #112119)",
    "  float nonEmitter = 1.0 - smoothstep(0.22, 0.76, warmMask);",
    "  col = col * mix(vec3(1.0), uSkyGrade * uExposure, 0.84 * nonEmitter + 0.16);",
    "  float luma = dot(col, vec3(0.299, 0.587, 0.114));",
    "  col *= mix(1.0, 1.0 - uNightDark * (1.0 - smoothstep(0.14, 0.82, luma)), nonEmitter);",
    "  // Subtle film shadow toe with cool pine-ink depth",
    "  vec3 filmToe = pow(max(col, vec3(0.0001)), vec3(1.06, 1.03, 1.01));",
    "  col = mix(col, filmToe, 0.55 * nonEmitter);",
    "",
    "  // Wet bluestone / timber film darkening & overcast sky sheen (damp surfaces look darker & slicker!)",
    "  if (wetMask > 0.01) {",
    "    float puddleDetail = smoothstep(0.08, 0.48, rawLuma);",
    "    col *= mix(1.0, 0.86, wetMask * 0.65);",
    "    col += uMistCol * (0.055 * wetMask * puddleDetail * (0.5 + 0.5 * uRainAmt));",
    "  }",
    "",
    "  // Per-lamp toggle & warm atmospheric halo + broken water wave gold ribbons",
    "  float localLampLit = uLampAuto;",
    "  float explicitCover = 0.0;",
    "  vec3 haloAccum = vec3(0.0);",
    "  vec3 reflAccum = vec3(0.0);",
    "  float flicker = 0.965 + 0.035 * sin(t * 3.8 + uv.x * 11.0) * uMotionScale;",
    "",
    "  for (int i = 0; i < " + MAX_LAMPS + "; i++) {",
    "    if (i >= uLampCount) break;",
    "    vec4 lp = uLampPos[i];",
    "    float st = uLampState[i];",
    "    vec2 d = (uv - lp.xy) / vec2(lp.z, lp.z * 1.35);",
    "    float dist2 = dot(d, d);",
    "    float cover = exp(-dist2 * 1.35);",
    "    explicitCover = max(explicitCover, cover);",
    "    if (cover > 0.01) {",
    "      localLampLit = mix(localLampLit, st * (0.65 + 0.55 * uLampAuto), cover);",
    "    }",
    "    // Dual-stage Tyndall humid rain-mist glow around lit lantern (tight core + wide soft bloom)",
    "    float hDist = length((uv - lp.xy) * vec2(uImgAspect, 1.0));",
    "    float coreBloom = exp(-hDist / max(0.024, lp.z * 0.95)) * 0.24;",
    "    float wideHalo = exp(-hDist / max(0.055, lp.z * 2.45)) * (0.14 + 0.20 * uMistStrength);",
    "    haloAccum += vec3(1.00, 0.69, 0.30) * (coreBloom + wideHalo) * st * flicker;",
    "",
    "    // Broken specular gold ribbons on water & stone-joint-aware wet sheen",
    "    if ((waterMask + wetMask) > 0.02 && st > 0.01) {",
    "      float rU = uLampReflU[i] + waterN.x * 0.018 * waterMask;",
    "      float rV = lp.w + waterN.y * 0.024 * waterMask;",
    "      float rdx = (uv.x - rU) / max(0.020, lp.z * (0.58 + 0.35 * waterNear));",
    "      float rdy = (uv.y - rV) / max(0.085, lp.z * 2.6);",
    "      float column = exp(-(rdx * rdx * 2.4 + rdy * rdy * 0.90));",
    "      // Water wave crests slice the reflection into shimmering horizontal gold ribbons",
    "      float waveFacet = pow(clamp(0.54 + waterN.y * 1.45, 0.0001, 1.0), 2.3);",
    "      float stoneFilm = smoothstep(0.06, 0.42, rawLuma);",
    "      float wetBoost = waterMask * (0.14 + 0.56 * waveFacet) + wetMask * (0.12 + 0.24 * stoneFilm);",
    "      reflAccum += vec3(1.00, 0.68, 0.28) * column * wetBoost * st * flicker;",
    "    }",
    "  }",
    "",
    "  // Apply warm emitter boost when lit, or cool/dim cleanly when lamp is blown out",
    "  if (warmMask > 0.015) {",
    "    float litVal = mix(uLampAuto, localLampLit, clamp(explicitCover * 2.3, 0.0, 1.0));",
    "    vec3 cooled = vec3(luma * 0.22, luma * 0.26, luma * 0.34);",
    "    vec3 litCol = col * (0.94 + 0.64 * litVal * flicker) + vec3(0.40, 0.21, 0.04) * warmMask * litVal * flicker;",
    "    float maskBlend = clamp(warmMask * 1.35, 0.0, 1.0);",
    "    col = mix(col, mix(cooled, litCol, smoothstep(0.02, 0.52, litVal)), maskBlend);",
    "  }",
    "",
    "  if (warmMask > 0.08 && explicitCover < 0.25) {",
    "    col += vec3(0.45, 0.24, 0.06) * warmMask * uLampAuto * 0.35 * flicker;",
    "  }",
    "",
    "  // Physical Fresnel water relief: wave crests catch cool sky light, wave troughs darken subtly!",
    "  if (waterMask > 0.01) {",
    "    float skyCatch = dot(waterN, vec2(0.14, -1.0));",
    "    float crest = clamp(skyCatch, 0.0, 1.0);",
    "    float trough = clamp(-skyCatch, 0.0, 1.0);",
    "    // Darken troughs into deep canal teal",
    "    col *= 1.0 - trough * waterMask * 0.16;",
    "    // Subtle sky & warm-lamp Fresnel sheen on crests (never opaque white circles)",
    "    vec3 specTint = mix(uMistCol * 1.15 + vec3(0.12, 0.16, 0.17), vec3(0.98, 0.84, 0.62), clamp(length(reflAccum) * 2.2, 0.0, 0.75));",
    "    col += specTint * pow(max(0.0001, crest), 1.25) * waterMask * (0.14 + 0.08 * uRainAmt);",
    "  }",
    "",
    "  // Slowly drifting river-valley rain mist wisps (only in far/mid distance; foreground eaves stay ink-black!)",
    "  float farness = smoothstep(0.70, 0.06, depth);",
    "  if (farness > 0.01) {",
    "    vec2 mUV1 = vec2(uv.x * uImgAspect * 2.4 - t * 0.024 * uMotionScale, uv.y * 4.2 - t * 0.006 * uMotionScale);",
    "    vec2 mUV2 = vec2(uv.x * uImgAspect * 5.1 - t * 0.042 * uMotionScale + 11.7, uv.y * 7.8 + t * 0.009 * uMotionScale);",
    "    float wisps = vnoise(mUV1) * 0.65 + vnoise(mUV2) * 0.35;",
    "    // Concentrate drifting vapour near river surface & distant roofs",
    "    float vdy = (uv.y - horizonV) / 0.18;",
    "    float valleyBand = 0.55 + 0.65 * exp(-vdy * vdy);",
    "    float mistAmt = farness * farness * (0.04 + (0.10 + 0.22 * wisps) * valleyBand * uMistStrength);",
    "    col = mix(col, uMistCol, clamp(mistAmt, 0.0, 0.42));",
    "  }",
    "",
    "  // Add warm lantern Tyndall mist halo & broken water/wet gold reflections",
    "  col += haloAccum * (0.52 + 0.48 * farness);",
    "  col += reflAccum;",
    "",
    "  // Wet bluestone / timber veranda micro raindrop splashes",
    "  if (wetMask > 0.01 && uRainAmt > 0.05 && uMotionScale > 0.01) {",
    "    float splash = wetStoneSplash(uv, horizonV * 0.85, t * 1.15, uRainAmt);",
    "    col += (uMistCol * 0.95 + vec3(0.14)) * splash * wetMask * 0.14;",
    "  }",
    "",
    "  // 3D Depth-occluded continuous camera-shutter rain streaks (lit warmly near lanterns!)",
    "  if (uRainAmt > 0.01 && uMotionScale > 0.01) {",
    "    float slant = 0.055 + uWindAmt * 0.065;",
    "    float rFar  = shutterRainLayer(baseUV, t, 145.0, 0.048, 9.5,  slant,        0.34) * smoothstep(0.46, 0.22, depth);",
    "    float rMid  = shutterRainLayer(baseUV, t, 88.0,  0.082, 12.5, slant * 1.08, 0.24) * smoothstep(0.80, 0.56, depth);",
    "    float rNear = shutterRainLayer(baseUV, t, 48.0,  0.135, 16.0, slant * 1.16, 0.13);",
    "    float rainVal = (rFar * 0.22 + rMid * 0.34 + rNear * 0.44) * uRainAmt;",
    "    vec3 rainTint = mix(vec3(0.72, 0.81, 0.85), vec3(1.00, 0.82, 0.54), clamp(length(haloAccum) * 2.4, 0.0, 0.72));",
    "    col += rainTint * rainVal * 0.25;",
    "  }",
    "",
    "  // Roof eave condensing beads, falling silver threads & stone landing splashes",
    "  if (uEaveDripCount > 0.5 && uRainAmt > 0.15 && uMotionScale > 0.01) {",
    "    float drips = eaveDrips(baseUV, t, uEaveDripBox, uEaveDripCount, uRainAmt);",
    "    vec3 dripTint = mix(vec3(0.80, 0.88, 0.92), vec3(1.00, 0.84, 0.58), clamp(length(haloAccum) * 2.0, 0.0, 0.65));",
    "    col += dripTint * drips * 0.36;",
    "  }",
    "",
    "  // Depth-occluded night snow",
    "  if (uSnowAmt > 0.01 && uMotionScale > 0.01) {",
    "    float sFar = snowLayer(uv, t, 46.0, 0.45, uWindAmt) * smoothstep(0.50, 0.25, depth);",
    "    float sMid = snowLayer(uv, t, 28.0, 0.72, uWindAmt * 1.15) * smoothstep(0.80, 0.60, depth);",
    "    float sNear = snowLayer(uv, t, 17.5, 1.02, uWindAmt * 1.3);",
    "    col += vec3(0.90, 0.94, 0.99) * (sFar * 0.28 + sMid * 0.40 + sNear * 0.48) * uSnowAmt;",
    "  }",
    "",
    "  // Studio diagnostic overlay",
    "  if (uOverlayMode > 0) {",
    "    vec3 ov = vec3(0.0);",
    "    float oa = 0.0;",
    "    if (uOverlayMode == 1) {",
    "      ov = vec3(waterMask * 0.18 + warmMask * 0.95, waterMask * 0.86 + breezeW * 0.82 + warmMask * 0.55, waterMask * 0.95 + wetMask * 0.85);",
    "      oa = clamp(max(max(waterMask, wetMask * 0.7), max(warmMask, breezeW)) * 0.48, 0.0, 0.52);",
    "    } else if (uOverlayMode == 2) {",
    "      ov = mix(vec3(0.18, 0.52, 0.95), vec3(0.18, 0.92, 0.86), waterMask);",
    "      oa = clamp((waterMask + wetMask * 0.75) * 0.52, 0.0, 0.55);",
    "    } else if (uOverlayMode == 3) {",
    "      ov = vec3(1.0, 0.68, 0.22);",
    "      oa = warmMask * 0.62;",
    "    } else if (uOverlayMode == 4) {",
    "      ov = mix(vec3(0.12, 0.20, 0.45), vec3(0.95, 0.42, 0.22), depth);",
    "      oa = 0.48;",
    "    } else if (uOverlayMode == 5) {",
    "      ov = vec3(0.32, 0.92, 0.52);",
    "      oa = breezeW * 0.58;",
    "    }",
    "    col = mix(col, ov, oa);",
    "  }",
    "",
    "  // Subtle dashed horizon guide while adjusting studio horizon slider",
    "  if (uShowHorizonGuide > 0.01) {",
    "    float hd = abs(uv.y - horizonV);",
    "    float dash = step(0.45, fract(uv.x * 48.0));",
    "    float line = smoothstep(0.0026, 0.0006, hd) * dash * uShowHorizonGuide;",
    "    col = mix(col, vec3(0.98, 0.86, 0.58), line * 0.85);",
    "  }",
    "",
    "  return col;",
    "}",
    "",
    "// Fast outgoing transition sampler: preserves 2.5D depth zoom, sky grade, warm glow & mist",
    "// without doubling 27-tap water rings and rain streaks during the 0.75s crossfade.",
    "vec3 renderOutgoingPlate(sampler2D albTex, sampler2D ctlTex, vec2 baseUV, float parallaxAmp) {",
    "  vec2 cUV = clamp(baseUV, 0.002, 0.998);",
    "  vec4 ctrl0 = texture(ctlTex, cUV);",
    "  vec2 pOff = uPointer * min(parallaxAmp, 0.0085) * 0.5 * uMotionScale;",
    "  vec2 uv = clamp(baseUV - (ctrl0.r - 0.45) * pOff, 0.002, 0.998);",
    "  vec4 ctrl = texture(ctlTex, uv);",
    "  vec3 col = texture(albTex, uv).rgb;",
    "  float warmMask = ctrl.b;",
    "  float nonEmitter = 1.0 - smoothstep(0.25, 0.78, warmMask);",
    "  col *= mix(vec3(1.0), uSkyGrade * uExposure, 0.82 * nonEmitter + 0.18);",
    "  float luma = dot(col, vec3(0.299, 0.587, 0.114));",
    "  col *= mix(1.0, 1.0 - uNightDark * (1.0 - smoothstep(0.15, 0.85, luma)), nonEmitter);",
    "  if (warmMask > 0.02) {",
    "    col = col * (0.88 + 0.42 * uLampAuto) + vec3(0.28, 0.14, 0.03) * warmMask * uLampAuto;",
    "  }",
    "  float farness = smoothstep(0.70, 0.06, ctrl.r);",
    "  float mistAmt = farness * farness * (0.07 + 0.24 * uMistStrength);",
    "  return mix(col, uMistCol, clamp(mistAmt, 0.0, 0.38));",
    "}",
    "",
    "void main() {",
    "  float dolly = sin(uTime * 0.28) * uDollyAmp * uMotionScale;",
    "  vec2 baseUV = screenToBaseUV(vScreenUV, uCamCurr, dolly);",
    "",
    "  if (uHasPrev == 1 && uTrans < 0.999) {",
    "    // Depth Zoom-Through transition: outgoing zooms toward portal + soft mist veil",
    "    float t = uTrans;",
    "    vec4 prevCam = uCamPrev;",
    "    prevCam.xy = mix(uCamPrev.xy, uPortalUV, t * 0.38);",
    "    prevCam.z = uCamPrev.z * (1.0 + t * 0.22);",
    "    vec2 prevUV = screenToBaseUV(vScreenUV, prevCam, 0.0);",
    "",
    "    vec4 nextCam = uCamCurr;",
    "    nextCam.z = uCamCurr.z * (0.95 + 0.05 * t);",
    "    vec2 nextUV = screenToBaseUV(vScreenUV, nextCam, dolly);",
    "",
    "    vec3 colPrev = renderOutgoingPlate(uAlbedoPrev, uControlPrev, prevUV, uCamPrev.w);",
    "    vec3 colNext = renderPlate(uAlbedo, uControl, nextUV, uCamCurr.w, uHorizonV, uTime);",
    "    float mistVeil = sin(t * 3.14159265) * 0.24;",
    "    vec3 blended = mix(colPrev, colNext, smoothstep(0.06, 0.94, t));",
    "    blended = mix(blended, uMistCol * 1.06, mistVeil);",
    "    outColor = vec4(clamp(blended, 0.0, 1.0), 1.0);",
    "  } else {",
    "    vec3 col = renderPlate(uAlbedo, uControl, baseUV, uCamCurr.w, uHorizonV, uTime);",
    "    // Subtle film grain to keep organic ink-wash texture alive",
    "    float grain = (hash12(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.016;",
    "    outColor = vec4(clamp(col + grain, 0.0, 1.0), 1.0);",
    "  }",
    "}"
  ].join("\n");

  function compileShader(gl, type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      var info = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error("LivingScene shader compile error: " + info);
    }
    return sh;
  }

  function createProgram(gl, vsSrc, fsSrc) {
    var vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
    var fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
    var prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      var info = gl.getProgramInfoLog(prog);
      gl.deleteProgram(prog);
      throw new Error("LivingScene program link error: " + info);
    }
    return prog;
  }

  function createTexture(gl) {
    var tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    return tex;
  }

  function uploadTexture(gl, tex, source) {
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  }

  /* -------------------------------------------------------------------------
     Main Engine Factory
     ------------------------------------------------------------------------- */
  function create(canvas, options) {
    if (!canvas) throw new Error("LivingScene.create requires a canvas element");
    var opts = options || {};

    var listeners = {};
    function emit(ev, payload) {
      var arr = listeners[ev];
      if (!arr) return;
      for (var i = 0; i < arr.length; i++) {
        try { arr[i](payload); } catch (_e) { /* isolate listener errors */ }
      }
    }

    var state = {
      manifest: null,
      nodesById: {},
      nodeOrder: [],
      currentNode: null,
      skyMode: opts.sky || "auto",
      weatherMode: opts.weather || "rain",
      reducedMotion: !!opts.reducedMotion,
      overlayMode: 0,
      showHorizonGuide: 0,
      imgAspect: 16 / 9,
      pointerTarget: { x: 0, y: 0 },
      pointerCurr: { x: 0, y: 0 },
      lamps: [],           // { id, label, u, v, r, reflectionU, reflectionV, lit, current }
      ripples: [],         // ring buffer of MAX_RIPPLES
      rippleCursor: 0,
      trans: 1.0,
      transElapsed: 0,
      transDuration: 0.72,
      portalUV: [0.5, 0.5],
      hasPrev: false,
      prevCam: [0.5, 0.5, 1.0, 0.015],
      prevHorizon: 0.56,
      // Smoothly interpolated atmosphere values
      atm: {
        grade: [1.0, 1.0, 1.0],
        mistCol: [0.56, 0.58, 0.68],
        mistStrength: 1.0,
        exposure: 1.0,
        nightDark: 0.18,
        rain: 1.0,
        snow: 0.0,
        wind: 0.55,
        ripple: 1.0,
        lampAuto: 0.9
      }
    };

    for (var ri = 0; ri < MAX_RIPPLES; ri++) {
      state.ripples.push({ u: 0, v: 0, t: -10, s: 0 });
    }

    // Asset & Pre-uploaded GPU Texture Cache (0ms pointer-swap node transitions)
    var imageCache = {};
    var nodeEntryCache = {};
    var prewarmTimer = 0;
    var currentNodeEntry = null;
    var currentAlbedoImg = null;
    var currentControlCanvas = null;
    var currentControlCtx = null;
    var currentControlPixels = null;

    // Pre-allocated uniform typed arrays (zero per-frame GC churn)
    var lampPosArr = new Float32Array(MAX_LAMPS * 4);
    var lampStateArr = new Float32Array(MAX_LAMPS);
    var lampReflUArr = new Float32Array(MAX_LAMPS);
    var ripArr = new Float32Array(MAX_RIPPLES * 4);

    // WebGL2 setup (with graceful Canvas 2D fallback)
    var gl = null;
    var ctx2d = null;
    var useWebGL = false;
    var prog = null;
    var vao = null;
    var uLoc = {};
    var texAlbedo = null;
    var texControl = null;
    var texAlbedoPrev = null;
    var texControlPrev = null;

    // Optional 3D Multi-Plane Living Stage sub-engine sharing the same WebGL2 context
    var stage3d = null;

    try {
      gl = canvas.getContext("webgl2", {
        alpha: false,
        antialias: true,
        depth: true,
        stencil: false,
        preserveDrawingBuffer: false,
        powerPreference: "high-performance"
      });
      if (gl) {
        prog = createProgram(gl, VERT_SRC, FRAG_SRC);
        vao = gl.createVertexArray();
        texAlbedo = createTexture(gl);
        texControl = createTexture(gl);
        texAlbedoPrev = texAlbedo;
        texControlPrev = texControl;

        var uniformNames = [
          "uAlbedo", "uControl", "uAlbedoPrev", "uControlPrev",
          "uResolution", "uImgAspect", "uTime", "uMotionScale",
          "uCamCurr", "uCamPrev", "uPointer", "uDollyAmp", "uHorizonV", "uHorizonPrev",
          "uTrans", "uPortalUV", "uHasPrev",
          "uSkyGrade", "uMistCol", "uMistStrength", "uExposure", "uNightDark",
          "uRainAmt", "uSnowAmt", "uWindAmt", "uRippleAmt", "uLampAuto",
          "uEaveDripBox", "uEaveDripCount",
          "uLampCount", "uLampPos", "uLampState", "uLampReflU",
          "uActiveRipples", "uRipples", "uOverlayMode", "uShowHorizonGuide"
        ];
        for (var ui = 0; ui < uniformNames.length; ui++) {
          uLoc[uniformNames[ui]] = gl.getUniformLocation(prog, uniformNames[ui]);
        }
        var gRoot = typeof globalThis !== "undefined" ? globalThis : (typeof window !== "undefined" ? window : null);
        if (gRoot && gRoot.LivingStage3D && typeof gRoot.LivingStage3D.create === "function") {
          try {
            stage3d = gRoot.LivingStage3D.create(gl);
          } catch (s3Err) {
            console.warn("[LivingScene] Stage3D init failed:", s3Err);
            stage3d = null;
          }
        }
        useWebGL = true;
      }
    } catch (err) {
      console.warn("[LivingScene] WebGL2 unavailable, falling back to 2D Canvas:", err);
      gl = null;
      useWebGL = false;
    }

    if (!useWebGL) {
      ctx2d = canvas.getContext("2d");
    }

    var rafId = 0;
    var destroyed = false;
    var startTime = performance.now();
    var lastFrameTime = startTime;
    var simTime = 0;
    var wallTime = 0;
    var width = 1;
    var height = 1;
    var cssWidth = 1;
    var cssHeight = 1;
    var cssLeft = 0;
    var cssTop = 0;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = canvas.getBoundingClientRect();
      cssLeft = rect.left;
      cssTop = rect.top;
      cssWidth = Math.max(1, rect.width || window.innerWidth);
      cssHeight = Math.max(1, rect.height || window.innerHeight);
      var cw = Math.max(1, Math.round(cssWidth * dpr));
      var ch = Math.max(1, Math.round(cssHeight * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      width = cw;
      height = ch;
      if (useWebGL && gl) {
        gl.viewport(0, 0, cw, ch);
      }
    }

    function getCachedImage(url) {
      if (!url) return Promise.resolve(null);
      if (imageCache[url]) return Promise.resolve(imageCache[url]);
      var p = loadImage(url).then(function (img) {
        imageCache[url] = img;
        return img;
      });
      imageCache[url] = p;
      return p;
    }

    function copyImageToControlCanvas(img) {
      var c = document.createElement("canvas");
      c.width = img.naturalWidth || img.width || CTRL_DEFAULT_W;
      c.height = img.naturalHeight || img.height || CTRL_DEFAULT_H;
      var ctx = c.getContext("2d");
      ctx.clearRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      return c;
    }

    function syncControlTexture() {
      if (useWebGL && gl && currentControlCanvas && currentNodeEntry && currentNodeEntry.texControl) {
        uploadTexture(gl, currentNodeEntry.texControl, currentControlCanvas);
      }
    }

    function buildNodeEntry(cacheKey, node, albImg, ctrlCanvas, rawCtrlImg) {
      var ctx = ctrlCanvas.getContext("2d");
      var pixels = ctx.getImageData(0, 0, ctrlCanvas.width, ctrlCanvas.height).data;
      var entry = {
        key: cacheKey,
        albedoImg: albImg,
        ctrlCanvas: ctrlCanvas,
        ctrlCtx: ctx,
        ctrlPixels: pixels,
        cw: ctrlCanvas.width,
        ch: ctrlCanvas.height,
        texAlbedo: null,
        texControl: null
      };
      if (useWebGL && gl) {
        entry.texAlbedo = createTexture(gl);
        entry.texControl = createTexture(gl);
        uploadTexture(gl, entry.texAlbedo, albImg);
        // Upload directly from decoded image element when available to bypass any 2D canvas quantization
        uploadTexture(gl, entry.texControl, rawCtrlImg || ctrlCanvas);
      }
      if (cacheKey) {
        nodeEntryCache[cacheKey] = entry;
      }
      return entry;
    }

    function ensureNodeEntry(node) {
      var albSrc = node.albedo || (node.stage3d && node.stage3d.backdrop) || "";
      var cacheKey = node.id + "::" + albSrc + "::" + (node.control || "") + "::" + (node.stage3d ? "3d" : "2d");
      var s3Promise = (node.stage3d && stage3d) ? stage3d.prepareNode(node) : Promise.resolve(null);
      if (!node._isCustomAuto && nodeEntryCache[cacheKey]) {
        return s3Promise.then(function () { return nodeEntryCache[cacheKey]; });
      }
      var albedoPromise = getCachedImage(albSrc);
      var ctrlPromise = node.control
        ? getCachedImage(node.control).catch(function () { return null; })
        : Promise.resolve(null);
      return Promise.all([albedoPromise, ctrlPromise, s3Promise]).then(function (res) {
        if (!node._isCustomAuto && nodeEntryCache[cacheKey]) {
          return nodeEntryCache[cacheKey];
        }
        var albImg = res[0];
        var ctrlImg = res[1];
        var ctrlCanvas = ctrlImg ? copyImageToControlCanvas(ctrlImg) : synthesizeControlCanvas(node, albImg);
        return buildNodeEntry(node._isCustomAuto ? "" : cacheKey, node, albImg, ctrlCanvas, ctrlImg);
      });
    }

    function scheduleNeighborPrewarm(excludeId) {
      clearTimeout(prewarmTimer);
      var queue = state.nodeOrder.filter(function (id) { return id !== excludeId; });
      function stepNext() {
        if (destroyed || !queue.length) return;
        var nextId = queue.shift();
        var nextNode = state.nodesById[nextId];
        if (!nextNode) {
          stepNext();
          return;
        }
        ensureNodeEntry(nextNode).then(function () {
          prewarmTimer = setTimeout(stepNext, 65);
        }, function () {
          prewarmTimer = setTimeout(stepNext, 65);
        });
      }
      prewarmTimer = setTimeout(stepNext, 80);
    }

    function getNodeCam(node) {
      var cam = (node && node.camera) || {};
      var ctr = Array.isArray(cam.center) ? cam.center : [0.5, 0.5];
      return {
        cx: typeof ctr[0] === "number" ? ctr[0] : 0.5,
        cy: typeof ctr[1] === "number" ? ctr[1] : 0.5,
        zoom: typeof cam.zoom === "number" ? cam.zoom : 1.0,
        dollyAmp: typeof cam.dollyAmp === "number" ? cam.dollyAmp : 0.022,
        parallaxAmp: typeof cam.parallaxAmp === "number" ? cam.parallaxAmp : 0.016
      };
    }

    function initNodeLamps(node) {
      var list = (node && Array.isArray(node.lamps)) ? node.lamps : [];
      state.lamps = list.slice(0, MAX_LAMPS).map(function (lp) {
        var lit = lp.defaultLit !== false;
        return {
          id: lp.id || ("lamp_" + Math.random().toString(36).slice(2, 6)),
          label: lp.label || "暖灯",
          u: typeof lp.u === "number" ? lp.u : 0.5,
          v: typeof lp.v === "number" ? lp.v : 0.4,
          r: lp.r || 0.055,
          reflectionU: typeof lp.reflectionU === "number" ? lp.reflectionU : (lp.u || 0.5),
          reflectionV: typeof lp.reflectionV === "number" ? lp.reflectionV : Math.min(0.92, (lp.v || 0.4) + 0.42),
          worldPos: Array.isArray(lp.worldPos) ? lp.worldPos.slice() : null,
          panoUV: Array.isArray(lp.panoUV) ? lp.panoUV.slice() : null,
          attach: lp.attach || null,
          strength: typeof lp.strength === "number" ? lp.strength : 1.0,
          hitRadiusPx: typeof lp.hitRadiusPx === "number" ? lp.hitRadiusPx : 48,
          lit: lit,
          current: lit ? 1.0 : 0.0
        };
      });
    }

    function applyNodeEntry(node, entry, transitionOpts) {
      var isTrans = !!(transitionOpts && transitionOpts.animate && currentNodeEntry && currentAlbedoImg);
      if (isTrans) {
        var pCam = getNodeCam(state.currentNode);
        state.prevCam = [pCam.cx, pCam.cy, pCam.zoom, pCam.parallaxAmp];
        state.prevHorizon = (state.currentNode && typeof state.currentNode.horizon_v === "number")
          ? state.currentNode.horizon_v : 0.56;
        state.portalUV = (transitionOpts.portalUV && transitionOpts.portalUV.length === 2)
          ? transitionOpts.portalUV.slice()
          : [0.5, 0.5];
        state.trans = 0.0;
        state.transElapsed = 0.0;
        state.transDuration = transitionOpts.duration || 0.72;
        state.hasPrev = true;
        if (useWebGL && gl) {
          // Zero-upload GPU handle swap: previous textures are already resident in VRAM
          texAlbedoPrev = texAlbedo;
          texControlPrev = texControl;
        }
      } else {
        state.hasPrev = false;
        state.trans = 1.0;
      }

      // Release previous uncached custom entry textures if replacing a custom studio drop
      if (currentNodeEntry && !currentNodeEntry.key && currentNodeEntry !== entry && useWebGL && gl) {
        if (!isTrans) {
          if (currentNodeEntry.texAlbedo) gl.deleteTexture(currentNodeEntry.texAlbedo);
          if (currentNodeEntry.texControl) gl.deleteTexture(currentNodeEntry.texControl);
        }
      }

      currentNodeEntry = entry;
      currentAlbedoImg = entry.albedoImg;
      currentControlCanvas = entry.ctrlCanvas;
      currentControlCtx = entry.ctrlCtx;
      currentControlPixels = entry.ctrlPixels;
      state.currentNode = node;
      state.imgAspect = (currentAlbedoImg.naturalWidth || currentAlbedoImg.width || 1600) /
                        Math.max(1, (currentAlbedoImg.naturalHeight || currentAlbedoImg.height || 900));

      initNodeLamps(node);
      if (node.stage3d && stage3d) {
        stage3d.resetForNode(node);
      }

      if (useWebGL && gl) {
        texAlbedo = entry.texAlbedo;
        texControl = entry.texControl;
        if (!isTrans) {
          texAlbedoPrev = texAlbedo;
          texControlPrev = texControl;
        }
      }

      emit("nodechange", { node: node, lamps: getLamps() });
    }

    function goToNode(nodeId, transitionOpts) {
      var node = state.nodesById[nodeId];
      if (!node) return Promise.reject(new Error("Unknown node: " + nodeId));
      return ensureNodeEntry(node).then(function (entry) {
        applyNodeEntry(node, entry, transitionOpts);
        return node;
      });
    }

    function loadScene(manifest, initialNodeId) {
      state.manifest = manifest;
      state.nodesById = {};
      state.nodeOrder = [];
      var nodes = Array.isArray(manifest.nodes) ? manifest.nodes : [];
      for (var i = 0; i < nodes.length; i++) {
        state.nodesById[nodes[i].id] = nodes[i];
        state.nodeOrder.push(nodes[i].id);
      }
      var targetId = initialNodeId || manifest.defaultNode || (nodes[0] && nodes[0].id);
      if (!targetId) return Promise.reject(new Error("LivingScene manifest has no nodes"));
      return goToNode(targetId, { animate: false }).then(function (loadedNode) {
        scheduleNeighborPrewarm(targetId);
        return loadedNode;
      });
    }

    /* -----------------------------------------------------------------------
       Coordinate Transforms (Screen <-> Image UV, Zero Layout Thrashing)
       ----------------------------------------------------------------------- */
    function getCurrentDolly() {
      var cam = getNodeCam(state.currentNode);
      var ms = state.reducedMotion ? 0.0 : 1.0;
      return Math.sin(simTime * 0.28) * cam.dollyAmp * ms;
    }

    function screenToImageUV(clientX, clientY) {
      var sx = (clientX - cssLeft) / cssWidth;
      var sy = (clientY - cssTop) / cssHeight;
      var viewAspect = cssWidth / cssHeight;
      var cx = sx - 0.5;
      var cy = sy - 0.5;
      if (viewAspect > state.imgAspect) {
        cy *= state.imgAspect / viewAspect;
      } else {
        cx *= viewAspect / state.imgAspect;
      }
      var cam = getNodeCam(state.currentNode);
      var z = Math.max(0.5, cam.zoom) * (1 + getCurrentDolly());
      return {
        u: clamp(cam.cx + cx / z, 0, 1),
        v: clamp(cam.cy + cy / z, 0, 1)
      };
    }

    function isActiveStage3D() {
      return !!(useWebGL && stage3d && state.currentNode && state.currentNode.stage3d && state.overlayMode === 0);
    }

    function imageUVToScreen(u, v, worldPos) {
      if (isActiveStage3D() && Array.isArray(worldPos)) {
        return stage3d.projectNodeAnchor({ worldPos: worldPos }, state.currentNode.stage3d, cssWidth, cssHeight);
      }
      var viewAspect = cssWidth / cssHeight;
      var cam = getNodeCam(state.currentNode);
      var z = Math.max(0.5, cam.zoom) * (1 + getCurrentDolly());
      var dx = (u - cam.cx) * z;
      var dy = (v - cam.cy) * z;
      if (viewAspect > state.imgAspect) {
        dy *= viewAspect / state.imgAspect;
      } else {
        dx *= state.imgAspect / viewAspect;
      }
      return {
        x: (dx + 0.5) * cssWidth,
        y: (dy + 0.5) * cssHeight,
        inView: dx > -0.48 && dx < 0.48 && dy > -0.48 && dy < 0.48
      };
    }

    function projectAnchorToScreen(anchor) {
      if (!anchor) return { x: -9999, y: -9999, inView: false };
      if (isActiveStage3D() && (Array.isArray(anchor.worldPos) || anchor.attach)) {
        return stage3d.projectNodeAnchor(anchor, state.currentNode.stage3d, cssWidth, cssHeight);
      }
      return imageUVToScreen(anchor.u || 0.5, anchor.v || 0.5);
    }

    function sampleControlAt(u, v) {
      if (!currentControlPixels || !currentControlCanvas) {
        return { depth: 0.4, water: 0, wet: 0, warm: 0, breeze: 0 };
      }
      var cw = currentControlCanvas.width;
      var ch = currentControlCanvas.height;
      var px = clamp(Math.round(u * (cw - 1)), 0, cw - 1);
      var py = clamp(Math.round(v * (ch - 1)), 0, ch - 1);
      var base = (py * cw + px) * 4;
      var g = currentControlPixels[base + 1] / 255;
      return {
        depth: currentControlPixels[base] / 255,
        water: g >= 0.56 ? g : 0,
        wet: (g >= 0.14 && g < 0.56) ? g : 0,
        warm: currentControlPixels[base + 2] / 255,
        breeze: clamp((255 - currentControlPixels[base + 3]) / 128, 0, 1)
      };
    }

    function hitTest(clientX, clientY) {
      if (isActiveStage3D()) {
        var lx = clientX - cssLeft;
        var ly = clientY - cssTop;
        var hit3DLamp = null;
        var bestDist = 1e9;
        for (var li = 0; li < state.lamps.length; li++) {
          var slp = state.lamps[li];
          if (!slp.worldPos && !slp.attach) continue;
          var proj = stage3d.projectNodeAnchor(slp, state.currentNode.stage3d, cssWidth, cssHeight);
          if (!proj.inView) continue;
          var d = Math.hypot(lx - proj.x, ly - proj.y);
          var rad = slp.hitRadiusPx || 48;
          if (d <= rad && d < bestDist) {
            bestDist = d;
            hit3DLamp = slp;
          }
        }
        var wHit = stage3d.screenToWaterXZ(clientX, clientY, {
          left: cssLeft, top: cssTop, width: cssWidth, height: cssHeight
        });
        return {
          u: clamp(lx / Math.max(1, cssWidth), 0, 1),
          v: clamp(ly / Math.max(1, cssHeight), 0, 1),
          depth: wHit ? clamp(1.0 - wHit.dist / 40.0, 0.05, 0.95) : 0.2,
          water: wHit ? 0.92 : 0.0,
          wet: 0.0,
          warm: hit3DLamp ? 1.0 : 0.0,
          breeze: 0.0,
          worldWater: wHit,
          hitLamp: hit3DLamp,
          hitPortal: null
        };
      }
      var uv = screenToImageUV(clientX, clientY);
      var ctl = sampleControlAt(uv.u, uv.v);
      var hitLamp = null;
      for (var i = 0; i < state.lamps.length; i++) {
        var lp = state.lamps[i];
        var du = (uv.u - lp.u) / Math.max(0.032, lp.r * 1.15);
        var dv = (uv.v - lp.v) / Math.max(0.042, lp.r * 1.35);
        if (du * du + dv * dv <= 1.0) {
          hitLamp = lp;
          break;
        }
      }
      var hitPortal = null;
      var portals = (state.currentNode && state.currentNode.portals) || [];
      for (var pi = 0; pi < portals.length; pi++) {
        var p = portals[pi];
        var pdu = uv.u - p.u;
        var pdv = uv.v - p.v;
        if (pdu * pdu + pdv * pdv <= 0.055 * 0.055) {
          hitPortal = p;
          break;
        }
      }
      return {
        u: uv.u,
        v: uv.v,
        depth: ctl.depth,
        water: ctl.water,
        wet: ctl.wet,
        warm: ctl.warm,
        breeze: ctl.breeze,
        hitLamp: hitLamp,
        hitPortal: hitPortal
      };
    }

    /* -----------------------------------------------------------------------
       Interactive Water Ripples & Lamps
       ----------------------------------------------------------------------- */
    function addRippleAtScreen(clientX, clientY, strength) {
      if (isActiveStage3D()) {
        var wHit = stage3d.screenToWaterXZ(clientX, clientY, {
          left: cssLeft, top: cssTop, width: cssWidth, height: cssHeight
        });
        if (!wHit) return false;
        stage3d.addWorldRipple(wHit.x, wHit.z, strength || 0.88);
        return true;
      }
      var uv = screenToImageUV(clientX, clientY);
      return addRipple(uv.u, uv.v, strength);
    }

    function addRipple(u, v, strength) {
      if (isActiveStage3D()) {
        return addRippleAtScreen(cssLeft + u * cssWidth, cssTop + v * cssHeight, strength);
      }
      var ctl = sampleControlAt(u, v);
      if (ctl.water < 0.35 && ctl.wet < 0.18) return false;
      var slot = state.ripples[state.rippleCursor % MAX_RIPPLES];
      slot.u = u;
      slot.v = v;
      slot.t = wallTime;
      slot.s = clamp(strength || 0.85, 0.2, 1.2) * (ctl.water >= 0.35 ? 1.0 : 0.45);
      state.rippleCursor++;
      return true;
    }

    function setLamp(lampId, lit) {
      for (var i = 0; i < state.lamps.length; i++) {
        if (state.lamps[i].id === lampId) {
          state.lamps[i].lit = !!lit;
          emit("lampchange", { lamp: state.lamps[i], lamps: getLamps() });
          return state.lamps[i];
        }
      }
      return null;
    }

    function toggleLamp(lampId) {
      for (var i = 0; i < state.lamps.length; i++) {
        if (state.lamps[i].id === lampId) {
          state.lamps[i].lit = !state.lamps[i].lit;
          emit("lampchange", { lamp: state.lamps[i], lamps: getLamps() });
          return state.lamps[i];
        }
      }
      return null;
    }

    function getLamps() {
      return state.lamps.map(function (lp) {
        return { id: lp.id, label: lp.label, u: lp.u, v: lp.v, r: lp.r, lit: lp.lit };
      });
    }

    /* -----------------------------------------------------------------------
       Studio Live Painting (0ms Real-Time Control Map Mutation)
       ----------------------------------------------------------------------- */
    function loadCustomImage(imgOrUrl, customOpts) {
      var co = customOpts || {};
      var promise = (typeof imgOrUrl === "string") ? loadImage(imgOrUrl) : Promise.resolve(imgOrUrl);
      return promise.then(function (img) {
        var customNode = {
          id: co.id || "custom_scene",
          title: co.title || "自选画卷",
          subtitle: co.subtitle || "活画卷工坊 · 实时涂抹",
          whispers: [
            "涂一笔水面，点一盏暖灯，静止的画卷当场就活了过来。",
            "拉动地平线让雨圈贴合透视，随时可导出成独立配方。"
          ],
          albedo: typeof imgOrUrl === "string" ? imgOrUrl : "custom_image",
          control: null,
          horizon_v: typeof co.horizon_v === "number" ? co.horizon_v : 0.56,
          acoustic: co.acoustic || "eave_shelter",
          camera: { zoom: 1.0, center: [0.5, 0.5], dollyAmp: 0.024, parallaxAmp: 0.016 },
          lamps: [],
          eaveDrips: null,
          portals: [],
          _isCustomAuto: true
        };
        var ctrlCanvas = synthesizeControlCanvas(customNode, img);
        var customEntry = buildNodeEntry("", customNode, img, ctrlCanvas);
        applyNodeEntry(customNode, customEntry, { animate: false });
        return customNode;
      });
    }

    function paintControl(brushType, u, v, radiusUV, strength) {
      if (!currentControlCtx || !currentControlCanvas) return;
      var cw = currentControlCanvas.width;
      var ch = currentControlCanvas.height;
      var rPx = Math.max(4, Math.round((radiusUV || 0.045) * cw));
      var cx = Math.round(u * (cw - 1));
      var cy = Math.round(v * (ch - 1));
      var x0 = clamp(cx - rPx, 0, cw - 1);
      var y0 = clamp(cy - rPx, 0, ch - 1);
      var x1 = clamp(cx + rPx, 0, cw - 1);
      var y1 = clamp(cy + rPx, 0, ch - 1);
      var bw = x1 - x0 + 1;
      var bh = y1 - y0 + 1;
      if (bw <= 0 || bh <= 0) return;

      var imgData = currentControlCtx.getImageData(x0, y0, bw, bh);
      var d = imgData.data;
      var str = clamp(strength || 0.85, 0.05, 1.0);

      for (var py = 0; py < bh; py++) {
        for (var px = 0; px < bw; px++) {
          var dx = (x0 + px - cx) / rPx;
          var dy = (y0 + py - cy) / rPx;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist >= 1.0) continue;
          var falloff = Math.pow(1.0 - dist, 1.35) * str;
          var idx = (py * bw + px) * 4;

          if (brushType === "water") {
            d[idx + 1] = Math.round(Math.max(d[idx + 1], 240 * Math.min(1, falloff * 1.6)));
          } else if (brushType === "wet") {
            d[idx + 1] = Math.round(lerp(d[idx + 1], 112, falloff));
          } else if (brushType === "lamp") {
            d[idx + 2] = Math.round(Math.max(d[idx + 2], 255 * Math.min(1, falloff * 1.45)));
          } else if (brushType === "breeze") {
            d[idx + 3] = Math.round(Math.min(d[idx + 3], 255 - 120 * Math.min(1, falloff * 1.5)));
          } else if (brushType === "depth_near") {
            d[idx] = Math.round(lerp(d[idx], 242, falloff));
          } else if (brushType === "depth_far") {
            d[idx] = Math.round(lerp(d[idx], 18, falloff));
          } else if (brushType === "erase") {
            d[idx + 1] = Math.round(d[idx + 1] * (1 - falloff));
            d[idx + 2] = Math.round(d[idx + 2] * (1 - falloff));
            d[idx + 3] = Math.round(255 - (255 - d[idx + 3]) * (1 - falloff));
          }

          if (currentControlPixels) {
            var gIdx = ((y0 + py) * cw + (x0 + px)) * 4;
            currentControlPixels[gIdx]     = d[idx];
            currentControlPixels[gIdx + 1] = d[idx + 1];
            currentControlPixels[gIdx + 2] = d[idx + 2];
            currentControlPixels[gIdx + 3] = d[idx + 3];
          }
        }
      }

      currentControlCtx.putImageData(imgData, x0, y0);
      if (useWebGL && gl && currentNodeEntry && currentNodeEntry.texControl) {
        gl.bindTexture(gl.TEXTURE_2D, currentNodeEntry.texControl);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
        gl.texSubImage2D(gl.TEXTURE_2D, 0, x0, y0, bw, bh, gl.RGBA, gl.UNSIGNED_BYTE, imgData);
      } else {
        syncControlTexture();
      }

      // If painting a lamp, register/merge an interactive lamp anchor so it gets instant mist halo + water reflection!
      if (brushType === "lamp") {
        var merged = false;
        for (var i = 0; i < state.lamps.length; i++) {
          var lp = state.lamps[i];
          var ldu = lp.u - u;
          var ldv = lp.v - v;
          if (ldu * ldu + ldv * ldv < 0.065 * 0.065) {
            lp.u = lerp(lp.u, u, 0.25);
            lp.v = lerp(lp.v, v, 0.25);
            lp.r = Math.max(lp.r, radiusUV || 0.05);
            lp.lit = true;
            merged = true;
            break;
          }
        }
        if (!merged && state.lamps.length < MAX_LAMPS) {
          var hz = (state.currentNode && state.currentNode.horizon_v) || 0.56;
          var reflV = clamp(hz + (hz - v) * 0.85 + 0.16, hz + 0.06, 0.94);
          var newLamp = {
            id: "studio_lamp_" + (state.lamps.length + 1),
            label: "手作暖灯 " + (state.lamps.length + 1),
            u: Number(u.toFixed(3)),
            v: Number(v.toFixed(3)),
            r: Number((radiusUV || 0.055).toFixed(3)),
            reflectionU: Number(u.toFixed(3)),
            reflectionV: Number(reflV.toFixed(3)),
            lit: true,
            current: 1.0
          };
          state.lamps.push(newLamp);
          emit("lampchange", { lamp: newLamp, lamps: getLamps() });
        }
      }
    }

    function setHorizon(v) {
      if (!state.currentNode) return;
      state.currentNode.horizon_v = clamp(v, 0.12, 0.88);
    }

    function setControlPreview(mode) {
      var map = { none: 0, all: 1, water: 2, lamp: 3, depth: 4, breeze: 5 };
      state.overlayMode = typeof mode === "number" ? mode : (map[mode] || 0);
    }

    function setHorizonGuide(visible) {
      state.showHorizonGuide = visible ? 1.0 : 0.0;
    }

    function exportControlDataURL() {
      if (!currentControlCanvas) return "";
      return currentControlCanvas.toDataURL("image/png");
    }

    function exportRecipe() {
      var n = state.currentNode || {};
      var cam = getNodeCam(n);
      return {
        version: 1,
        title: n.title || "活画卷配方",
        defaultNode: n.id || "scene_1",
        nodes: [
          {
            id: n.id || "scene_1",
            title: n.title || "自选画卷",
            subtitle: n.subtitle || "LivingScene 2.5D",
            albedo: (typeof n.albedo === "string" && n.albedo.indexOf("data:") !== 0 && n.albedo.indexOf("blob:") !== 0)
              ? n.albedo : "./assets/scene.webp",
            control: "./assets/scene_ctrl.png",
            horizon_v: Number((typeof n.horizon_v === "number" ? n.horizon_v : 0.56).toFixed(3)),
            acoustic: n.acoustic || "eave_shelter",
            camera: {
              zoom: Number(cam.zoom.toFixed(2)),
              center: [Number(cam.cx.toFixed(3)), Number(cam.cy.toFixed(3))],
              dollyAmp: Number(cam.dollyAmp.toFixed(3)),
              parallaxAmp: Number(cam.parallaxAmp.toFixed(3))
            },
            lamps: state.lamps.map(function (lp) {
              return {
                id: lp.id,
                label: lp.label,
                u: Number(lp.u.toFixed(3)),
                v: Number(lp.v.toFixed(3)),
                r: Number(lp.r.toFixed(3)),
                defaultLit: !!lp.lit,
                reflectionU: Number(lp.reflectionU.toFixed(3)),
                reflectionV: Number(lp.reflectionV.toFixed(3))
              };
            }),
            eaveDrips: n.eaveDrips || null,
            portals: Array.isArray(n.portals) ? n.portals : []
          }
        ]
      };
    }

    function exportPostcard(cardOpts) {
      var co = cardOpts || {};
      var outW = co.width || 1280;
      var outH = co.height || 860;
      var pad = 38;
      var footH = 128;
      var imgW = outW - pad * 2;
      var imgH = outH - pad - footH;

      var oc = document.createElement("canvas");
      oc.width = outW;
      oc.height = outH;
      var octx = oc.getContext("2d");

      // Warm paper border matching 一张纸 & 一扇窗
      octx.fillStyle = "#f6eedd";
      octx.fillRect(0, 0, outW, outH);

      // Render fresh synchronous frame right before reading back (allows preserveDrawingBuffer: false)
      if (useWebGL) {
        renderWebGL();
      } else {
        renderFallback2D();
      }

      // Draw current live WebGL2 / 2D frame centered-cover into postcard window
      var srcW = canvas.width || 1;
      var srcH = canvas.height || 1;
      var srcAsp = srcW / srcH;
      var dstAsp = imgW / imgH;
      var sx = 0, sy = 0, sw = srcW, sh = srcH;
      if (srcAsp > dstAsp) {
        sw = srcH * dstAsp;
        sx = (srcW - sw) * 0.5;
      } else {
        sh = srcW / dstAsp;
        sy = (srcH - sh) * 0.5;
      }
      octx.drawImage(canvas, sx, sy, sw, sh, pad, pad, imgW, imgH);

      // Hairline frame
      octx.strokeStyle = "rgba(43, 37, 32, 0.16)";
      octx.lineWidth = 1;
      octx.strokeRect(pad + 0.5, pad + 0.5, imgW - 1, imgH - 1);

      // Footer typography
      octx.fillStyle = "#2b2520";
      octx.font = '500 24px "Noto Serif SC", "Songti SC", Georgia, serif';
      octx.fillText(co.title || (state.currentNode && state.currentNode.title) || "一檐雨", pad, outH - 68);

      octx.fillStyle = "rgba(43, 37, 32, 0.62)";
      octx.font = '15px "Noto Serif SC", "Songti SC", Georgia, serif';
      octx.fillText(co.meta || "", pad, outH - 36);

      if (co.stamp) {
        octx.save();
        octx.strokeStyle = "rgba(164, 72, 58, 0.72)";
        octx.fillStyle = "rgba(164, 72, 58, 0.84)";
        octx.lineWidth = 1.5;
        var stW = 86, stH = 34;
        var stX = outW - pad - stW;
        var stY = outH - 82;
        octx.strokeRect(stX, stY, stW, stH);
        octx.font = '500 14px "Noto Serif SC", "Songti SC", Georgia, serif';
        octx.textAlign = "center";
        octx.textBaseline = "middle";
        octx.fillText(co.stamp, stX + stW * 0.5, stY + stH * 0.5 + 1);
        octx.restore();
      }

      return oc.toDataURL("image/jpeg", 0.90);
    }

    /* -----------------------------------------------------------------------
       Render Loop (WebGL2 + Canvas 2D Fallback)
       ----------------------------------------------------------------------- */
    function stepAtmosphere(dt) {
      var effSky = state.skyMode === "auto" ? resolveAutoSky() : state.skyMode;
      var sp = SKY_PRESETS[effSky] || SKY_PRESETS.dusk;
      var wp = WEATHER_PRESETS[state.weatherMode] || WEATHER_PRESETS.rain;
      var k = 1.0 - Math.exp(-dt * 2.8);

      for (var i = 0; i < 3; i++) {
        state.atm.grade[i] = lerp(state.atm.grade[i], sp.grade[i], k);
        state.atm.mistCol[i] = lerp(state.atm.mistCol[i], sp.mistCol[i], k);
      }
      state.atm.mistStrength = lerp(state.atm.mistStrength, sp.mistMul * wp.mist, k);
      state.atm.exposure = lerp(state.atm.exposure, sp.exposure, k);
      state.atm.nightDark = lerp(state.atm.nightDark, sp.nightDark, k);
      state.atm.rain = lerp(state.atm.rain, wp.rain, k);
      state.atm.snow = lerp(state.atm.snow, wp.snow, k);
      state.atm.wind = lerp(state.atm.wind, wp.wind, k);
      state.atm.ripple = lerp(state.atm.ripple, wp.ripple, k);
      state.atm.lampAuto = lerp(state.atm.lampAuto, sp.lampAuto, k);

      var pk = 1.0 - Math.exp(-dt * 5.2);
      state.pointerCurr.x = lerp(state.pointerCurr.x, state.pointerTarget.x, pk);
      state.pointerCurr.y = lerp(state.pointerCurr.y, state.pointerTarget.y, pk);

      var lk = 1.0 - Math.exp(-dt * 6.5);
      for (var li = 0; li < state.lamps.length; li++) {
        var lp = state.lamps[li];
        lp.current = lerp(lp.current, lp.lit ? 1.0 : 0.0, lk);
      }

      if (state.hasPrev && state.trans < 1.0) {
        state.transElapsed += dt;
        var dur = state.reducedMotion ? 0.18 : Math.max(0.15, state.transDuration);
        var raw = clamp(state.transElapsed / dur, 0, 1);
        state.trans = easeInOutCubic(raw);
        if (raw >= 1.0) {
          state.hasPrev = false;
          state.trans = 1.0;
        }
      }
    }

    function renderWebGL() {
      if (isActiveStage3D()) {
        var rendered3D = stage3d.render({
          node: state.currentNode,
          width: width,
          height: height,
          simTime: simTime,
          wallTime: wallTime,
          pointerX: state.pointerCurr.x,
          pointerY: state.pointerCurr.y,
          reducedMotion: state.reducedMotion,
          atm: state.atm,
          lamps: state.lamps
        });
        if (rendered3D) return;
      }
      if (!currentAlbedoImg || !currentControlCanvas) return;

      var cam = getNodeCam(state.currentNode);
      var hz = (state.currentNode && typeof state.currentNode.horizon_v === "number")
        ? state.currentNode.horizon_v : 0.56;

      gl.useProgram(prog);
      gl.bindVertexArray(vao);

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texAlbedo);
      gl.uniform1i(uLoc.uAlbedo, 0);

      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texControl);
      gl.uniform1i(uLoc.uControl, 1);

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, texAlbedoPrev);
      gl.uniform1i(uLoc.uAlbedoPrev, 2);

      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, texControlPrev);
      gl.uniform1i(uLoc.uControlPrev, 3);

      gl.uniform2f(uLoc.uResolution, width, height);
      gl.uniform1f(uLoc.uImgAspect, state.imgAspect);
      gl.uniform1f(uLoc.uTime, simTime);
      gl.uniform1f(uLoc.uMotionScale, state.reducedMotion ? 0.0 : 1.0);

      gl.uniform4f(uLoc.uCamCurr, cam.cx, cam.cy, cam.zoom, cam.parallaxAmp);
      gl.uniform4f(uLoc.uCamPrev, state.prevCam[0], state.prevCam[1], state.prevCam[2], state.prevCam[3]);
      gl.uniform2f(uLoc.uPointer, state.pointerCurr.x, state.pointerCurr.y);
      gl.uniform1f(uLoc.uDollyAmp, cam.dollyAmp);
      gl.uniform1f(uLoc.uHorizonV, hz);
      gl.uniform1f(uLoc.uHorizonPrev, state.prevHorizon);

      gl.uniform1f(uLoc.uTrans, state.trans);
      gl.uniform2f(uLoc.uPortalUV, state.portalUV[0], state.portalUV[1]);
      gl.uniform1i(uLoc.uHasPrev, state.hasPrev ? 1 : 0);

      gl.uniform3fv(uLoc.uSkyGrade, state.atm.grade);
      gl.uniform3fv(uLoc.uMistCol, state.atm.mistCol);
      gl.uniform1f(uLoc.uMistStrength, state.atm.mistStrength);
      gl.uniform1f(uLoc.uExposure, state.atm.exposure);
      gl.uniform1f(uLoc.uNightDark, state.atm.nightDark);
      gl.uniform1f(uLoc.uRainAmt, state.atm.rain);
      gl.uniform1f(uLoc.uSnowAmt, state.atm.snow);
      gl.uniform1f(uLoc.uWindAmt, state.atm.wind);
      gl.uniform1f(uLoc.uRippleAmt, state.atm.ripple);
      gl.uniform1f(uLoc.uLampAuto, state.atm.lampAuto);

      var drips = state.currentNode && state.currentNode.eaveDrips;
      if (drips && drips.count > 0) {
        gl.uniform4f(uLoc.uEaveDripBox, drips.u0, drips.u1, drips.vTop[0], drips.vTop[1]);
        gl.uniform1f(uLoc.uEaveDripCount, drips.count);
      } else {
        gl.uniform4f(uLoc.uEaveDripBox, 0, 0, 0, 0);
        gl.uniform1f(uLoc.uEaveDripCount, 0);
      }

      var lCount = Math.min(state.lamps.length, MAX_LAMPS);
      for (var li = 0; li < lCount; li++) {
        var lp = state.lamps[li];
        lampPosArr[li * 4]     = lp.u;
        lampPosArr[li * 4 + 1] = lp.v;
        lampPosArr[li * 4 + 2] = lp.r;
        lampPosArr[li * 4 + 3] = lp.reflectionV;
        lampStateArr[li] = lp.current;
        lampReflUArr[li] = lp.reflectionU;
      }
      gl.uniform1i(uLoc.uLampCount, lCount);
      gl.uniform4fv(uLoc.uLampPos, lampPosArr);
      gl.uniform1fv(uLoc.uLampState, lampStateArr);
      gl.uniform1fv(uLoc.uLampReflU, lampReflUArr);

      var activeRipCount = 0;
      for (var ri = 0; ri < MAX_RIPPLES; ri++) {
        var rp = state.ripples[ri];
        var rAge = wallTime - rp.t;
        if (rp.s > 0.001 && rAge >= 0.0 && rAge <= 1.85) {
          ripArr[activeRipCount * 4]     = rp.u;
          ripArr[activeRipCount * 4 + 1] = rp.v;
          ripArr[activeRipCount * 4 + 2] = rAge;
          ripArr[activeRipCount * 4 + 3] = rp.s;
          activeRipCount++;
        }
      }
      gl.uniform1i(uLoc.uActiveRipples, activeRipCount);
      if (activeRipCount > 0) {
        gl.uniform4fv(uLoc.uRipples, ripArr);
      }
      gl.uniform1i(uLoc.uOverlayMode, state.overlayMode);
      gl.uniform1f(uLoc.uShowHorizonGuide, state.showHorizonGuide);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function renderFallback2D() {
      if (!ctx2d || !currentAlbedoImg) return;
      ctx2d.clearRect(0, 0, width, height);
      var imgW = currentAlbedoImg.naturalWidth || currentAlbedoImg.width || 1600;
      var imgH = currentAlbedoImg.naturalHeight || currentAlbedoImg.height || 900;
      var cam = getNodeCam(state.currentNode);
      var viewAsp = width / Math.max(1, height);
      var imgAsp = imgW / Math.max(1, imgH);

      var drawW = width, drawH = height;
      if (viewAsp > imgAsp) {
        drawH = width / imgAsp;
      } else {
        drawW = height * imgAsp;
      }
      drawW *= cam.zoom;
      drawH *= cam.zoom;
      var ox = (0.5 - cam.cx) * drawW + (width - drawW) * 0.5 - state.pointerCurr.x * 14;
      var oy = (0.5 - cam.cy) * drawH + (height - drawH) * 0.5 - state.pointerCurr.y * 10;
      ctx2d.drawImage(currentAlbedoImg, ox, oy, drawW, drawH);

      // Gentle night tint + rain streaks fallback
      if (state.atm.nightDark > 0.05) {
        ctx2d.fillStyle = "rgba(12, 20, 36, " + (state.atm.nightDark * 0.65).toFixed(3) + ")";
        ctx2d.fillRect(0, 0, width, height);
      }
      if (state.atm.rain > 0.08 && !state.reducedMotion) {
        ctx2d.strokeStyle = "rgba(210, 224, 236, " + (0.22 * state.atm.rain).toFixed(3) + ")";
        ctx2d.lineWidth = 1;
        ctx2d.beginPath();
        for (var i = 0; i < 65; i++) {
          var rx = ((i * 197.3 + simTime * 110) % width);
          var ry = ((i * 313.7 + simTime * 920) % height);
          ctx2d.moveTo(rx, ry);
          ctx2d.lineTo(rx - 5, ry + 24);
        }
        ctx2d.stroke();
      }
    }

    function frame(now) {
      if (destroyed) return;
      var dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;
      wallTime += dt;
      if (!state.reducedMotion) simTime += dt;

      stepAtmosphere(dt);
      var walkInfo = null;
      if (isActiveStage3D()) {
        walkInfo = stage3d.step(dt, state.currentNode, state.reducedMotion);
      }
      if (useWebGL) {
        renderWebGL();
      } else {
        renderFallback2D();
      }
      emit("frame", { time: simTime, dt: dt, walk: walkInfo });
      rafId = requestAnimationFrame(frame);
    }

    resize();
    rafId = requestAnimationFrame(frame);

    var onResize = function () { resize(); };
    window.addEventListener("resize", onResize);

    if (opts.manifest) {
      loadScene(opts.manifest, opts.initialNodeId).catch(function (err) {
        emit("error", err);
      });
    }

    return {
      isWebGL2: function () { return useWebGL; },
      loadScene: loadScene,
      goToNode: goToNode,
      loadCustomImage: loadCustomImage,
      setSky: function (mode) {
        if (mode === "auto" || SKY_PRESETS[mode]) {
          state.skyMode = mode;
          emit("skychange", { sky: mode });
        }
      },
      setWeather: function (mode) {
        if (WEATHER_PRESETS[mode]) {
          state.weatherMode = mode;
          emit("weatherchange", { weather: mode });
        }
      },
      setPointer: function (nx, ny) {
        state.pointerTarget.x = clamp(nx, -1, 1);
        state.pointerTarget.y = clamp(ny, -1, 1);
      },
      setReducedMotion: function (flag) {
        state.reducedMotion = !!flag;
      },
      addRipple: addRipple,
      addRippleAtScreen: addRippleAtScreen,
      setLamp: setLamp,
      toggleLamp: toggleLamp,
      getLamps: getLamps,
      paintControl: paintControl,
      setHorizon: setHorizon,
      setHorizonGuide: setHorizonGuide,
      setControlPreview: setControlPreview,
      exportControlDataURL: exportControlDataURL,
      exportRecipe: exportRecipe,
      exportPostcard: exportPostcard,
      screenToImageUV: screenToImageUV,
      imageUVToScreen: imageUVToScreen,
      projectAnchorToScreen: projectAnchorToScreen,
      isStage3D: isActiveStage3D,
      getWalkState: function () {
        if (!isActiveStage3D()) return { isStage3D: false, progress: 0, autoDolly: false, yaw: 0, pitch: 0 };
        var ws = stage3d.getWalkState();
        ws.isStage3D = true;
        return ws;
      },
      setAutoDolly: function (flag) {
        return stage3d ? stage3d.setAutoDolly(flag) : false;
      },
      nudgeWalk: function (delta) {
        if (isActiveStage3D()) stage3d.nudgeWalk(delta);
      },
      setWalkProgress: function (s, manual) {
        if (isActiveStage3D()) stage3d.setWalkProgress(s, manual);
      },
      setHoldWalk: function (speed) {
        if (stage3d) stage3d.setHoldWalk(speed);
      },
      nudgeLook: function (dYaw, dPitch) {
        if (isActiveStage3D()) stage3d.nudgeLook(dYaw, dPitch);
      },
      resetLook: function () {
        if (stage3d) stage3d.resetLook();
      },
      hitTest: hitTest,
      resize: resize,
      getState: function () {
        return {
          node: state.currentNode,
          sky: state.skyMode,
          weather: state.weatherMode,
          lamps: getLamps(),
          isWebGL2: useWebGL
        };
      },
      on: function (ev, fn) {
        if (!listeners[ev]) listeners[ev] = [];
        listeners[ev].push(fn);
      },
      off: function (ev, fn) {
        if (!listeners[ev]) return;
        listeners[ev] = listeners[ev].filter(function (f) { return f !== fn; });
      },
      destroy: function () {
        destroyed = true;
        clearTimeout(prewarmTimer);
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", onResize);
        if (useWebGL && gl) {
          var seenTex = [];
          function safeDel(t) {
            if (t && seenTex.indexOf(t) === -1) {
              seenTex.push(t);
              gl.deleteTexture(t);
            }
          }
          safeDel(texAlbedo);
          safeDel(texControl);
          safeDel(texAlbedoPrev);
          safeDel(texControlPrev);
          var keys = Object.keys(nodeEntryCache);
          for (var ki = 0; ki < keys.length; ki++) {
            var ent = nodeEntryCache[keys[ki]];
            if (ent) {
              safeDel(ent.texAlbedo);
              safeDel(ent.texControl);
            }
          }
          gl.deleteVertexArray(vao);
          gl.deleteProgram(prog);
        }
      }
    };
  }

  return {
    create: create,
    SKY_PRESETS: SKY_PRESETS,
    WEATHER_PRESETS: WEATHER_PRESETS
  };
});
