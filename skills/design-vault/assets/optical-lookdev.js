/**
 * OpticalLookDev — Zero-Dependency WebGL2 3-Pass Auto-LookDev & Cinematic Lens Engine
 *
 * Automatically measures any 2D illustration, concept art, or photograph (P10/P50/P95 luminance,
 * pseudo-depth, horizon reflection candidate, and chromatic balance) and applies 6 modular
 * optical stages at 60 FPS:
 *   1. exposure   — 75/22/3 Auto-Gamma, Chromatic Shadow Lift & AgX Filmic Highlight Roll-Off
 *   2. rim        — Sobel 2.5D Pseudo-Normal Starlight Rim Grazing + Half-Res Selective Kawase Bloom
 *   3. water      — 4-Stop Perceptual Iridescent Water Flow LUT & Voronoi Caustics
 *   4. air        — Slanted Volumetric Tyndall God-Rays, Depth Mist & 3-Focal-Plane Motes/Petals/Rain
 *   5. bokeh      — 16-Tap Golden-Angle Vogel Disk Bokeh DoF & Rack-Focus Breathing
 *   6. kinematics — Incommensurate Dual-Sine Wrist Roll (0.7 deg/s), Slow Dolly & Local Polar Spin Vortex
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.OpticalLookDev = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  // Source-measured 4-stop palettes from Mare Vesperum, Petals at Dusk & v1..v7 benchmarks
  var PALETTES = {
    mare: {
      id: "mare",
      label: "沉钟星海",
      shadowTint: [0.051, 0.075, 0.137], // #0D1323 midnight indigo
      rimCol: [0.64, 0.72, 1.00],        // #A3B8FF cool starlight silver-violet
      mistCol: [0.34, 0.40, 0.58],       // #576694 cathedral twilight haze
      rayCol: [0.78, 0.84, 1.00],
      waterRamp: [
        [0.078, 0.106, 0.176], // #141B2D deep slate trough
        [0.369, 0.424, 0.612], // #5E6C9C twilight periwinkle
        [0.604, 0.608, 0.894], // #9A9BE4 iridescent wisteria
        [0.824, 0.867, 0.980]  // #D2DDFA moonlit pearl caustic core
      ]
    },
    emerald: {
      id: "emerald",
      label: "雨林冷翠",
      shadowTint: [0.024, 0.068, 0.047], // #06110C deep rainforest emerald-ink
      rimCol: [0.68, 0.86, 0.84],        // #AEDBD6 wet leaf silver-cyan sheen
      mistCol: [0.46, 0.58, 0.57],       // #759491 valley rain vapour
      rayCol: [0.76, 0.89, 0.88],
      waterRamp: [
        [0.012, 0.055, 0.031], // #030E08 bottomless emerald abyss
        [0.094, 0.180, 0.149], // #182E26 dark jade mid
        [0.369, 0.525, 0.541], // #5E868A silver-teal rain squall
        [0.725, 0.894, 0.949]  // #B9E4F2 overcast sky caustic glint
      ]
    },
    sakura: {
      id: "sakura",
      label: "暮樱蓝调",
      shadowTint: [0.035, 0.082, 0.125], // #091520 Kyoto blue-hour shadow
      rimCol: [0.94, 0.74, 0.80],        // #F0BCCC backlit sakura coral-pink rim
      mistCol: [0.44, 0.53, 0.68],       // #7187AD dusk river mist
      rayCol: [0.96, 0.82, 0.86],
      waterRamp: [
        [0.047, 0.098, 0.149], // #0C1926 deep river blue
        [0.278, 0.365, 0.490], // #475D7D twilight slate
        [0.655, 0.635, 0.788], // #A7A2C9 lavender dusk reflection
        [0.918, 0.855, 0.898]  // #EADAE5 sakura petal shimmer
      ]
    },
    amber: {
      id: "amber",
      label: "夜巷琥珀",
      shadowTint: [0.075, 0.059, 0.035], // #130F09 warm charcoal umber
      rimCol: [1.00, 0.78, 0.46],        // #FFC775 warm lantern grazing gold
      mistCol: [0.45, 0.38, 0.28],       // #736147 warm damp mist
      rayCol: [1.00, 0.83, 0.56],
      waterRamp: [
        [0.055, 0.047, 0.027], // #0E0C07 wet bluestone dark
        [0.235, 0.180, 0.110], // #3C2E1C bronze reflection
        [0.680, 0.465, 0.215], // #AD7737 lantern amber ripple
        [0.965, 0.885, 0.740]  // #F6E2BD candle core glint
      ]
    }
  };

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
      img.onerror = function (e) { reject(e || new Error("Image load failed: " + src)); };
      img.src = src;
    });
  }

  /* -------------------------------------------------------------------------
     CPU Optical Analyzer (<1.5ms on 240x135 thumbnail)
     Computes raw exposure quantiles, auto-gamma for 75/22/3 natural anchor,
     pseudo-depth map (R), water candidate mask (G), emissive seeds (B), edges (A).
     ------------------------------------------------------------------------- */
  function analyzeImageOptics(img) {
    var aw = 240;
    var imgW = img.naturalWidth || img.width || 1280;
    var imgH = img.naturalHeight || img.height || 720;
    var ah = clamp(Math.round(aw * (imgH / Math.max(1, imgW))), 90, 240);

    var c = document.createElement("canvas");
    c.width = aw;
    c.height = ah;
    var ctx = c.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(img, 0, 0, aw, ah);
    var src = ctx.getImageData(0, 0, aw, ah).data;

    var count = aw * ah;
    var lumas = new Float32Array(count);
    var sorted = new Float32Array(count);
    var rSum = 0, gSum = 0, bSum = 0;
    var rawDark = 0, rawMid = 0, rawHigh = 0;

    for (var i = 0; i < count; i++) {
      var r = src[i * 4] / 255;
      var g = src[i * 4 + 1] / 255;
      var b = src[i * 4 + 2] / 255;
      var l = 0.299 * r + 0.587 * g + 0.114 * b;
      lumas[i] = l;
      sorted[i] = l;
      rSum += r; gSum += g; bSum += b;
      if (l < 0.20) rawDark++;
      else if (l <= 0.72) rawMid++;
      else rawHigh++;
    }
    sorted.sort();

    function pct(q) {
      return sorted[clamp(Math.floor((count - 1) * q), 0, count - 1)];
    }
    var p10 = pct(0.10);
    var p50 = pct(0.50);
    var p90 = pct(0.90);
    var p96 = pct(0.96);

    // Solve auto-gamma so median luminance settles into the 0.185..0.215 natural filmic sweet spot
    var targetMedian = 0.195;
    var autoGamma = clamp(Math.log(targetMedian) / Math.log(clamp(p50, 0.05, 0.92)), 0.72, 1.88);
    var autoExposure = p96 < 0.42 ? clamp(0.72 / Math.max(0.22, p96), 1.0, 1.38) : 1.0;

    // Auto-select harmonious chromatic mood from image RGB balance
    var rMean = rSum / count, gMean = gSum / count, bMean = bSum / count;
    var suggestedPalette = "mare";
    if (gMean > rMean * 1.05 && gMean >= bMean * 0.96) {
      suggestedPalette = "emerald";
    } else if (rMean > bMean * 1.18) {
      suggestedPalette = "amber";
    } else if (rMean > gMean * 1.03 && bMean > gMean * 1.02) {
      suggestedPalette = "sakura";
    }

    // Estimate local edge energy + horizontal streakiness to detect horizon & water candidate
    var edge = new Float32Array(count);
    var rowHorizScore = new Float32Array(ah);
    for (var y = 1; y < ah - 1; y++) {
      var hScore = 0;
      for (var x = 1; x < aw - 1; x++) {
        var idx = y * aw + x;
        var gx = Math.abs(lumas[idx + 1] - lumas[idx - 1]);
        var gy = Math.abs(lumas[idx + aw] - lumas[idx - aw]);
        edge[idx] = Math.min(1, Math.hypot(gx, gy) * 3.2);
        // Water ripples have stronger vertical gradient (horizontal wave lines) than vertical walls
        if (gy > gx * 1.15 && lumas[idx] < 0.78) hScore += 1;
      }
      rowHorizScore[y] = hScore / aw;
    }

    // Estimate horizon in [0.40 .. 0.66]
    var bestHzY = Math.round(ah * 0.54);
    var bestJump = -1;
    for (var hy = Math.round(ah * 0.38); hy < Math.round(ah * 0.68); hy++) {
      var upperL = 0, lowerW = 0;
      for (var k = 1; k <= 6; k++) {
        upperL += lumas[clamp(hy - k, 0, ah - 1) * aw + (aw >> 1)];
        lowerW += rowHorizScore[clamp(hy + k, 0, ah - 1)];
      }
      var score = (upperL / 6) * 0.45 + (lowerW / 6) * 1.55;
      if (score > bestJump) {
        bestJump = score;
        bestHzY = hy;
      }
    }
    var autoHorizonV = clamp(bestHzY / ah, 0.40, 0.66);

    // Check if lower half plausibly contains water / wet ground (cool or horizontally rippled)
    var lowerRippleMean = 0;
    var lowerRows = Math.max(1, ah - bestHzY);
    for (var wy = bestHzY; wy < ah; wy++) lowerRippleMean += rowHorizScore[wy];
    lowerRippleMean /= lowerRows;
    var hasLikelyWater = lowerRippleMean > 0.13 || bMean >= rMean * 0.88;

    // Build RGBA Auto-Optical Control Texture:
    // R = Smooth Pseudo-Depth (1.0 = near foreground/overhanging frame, 0.0 = far horizon/sky)
    // G = Water / Wet Reflective Zone
    // B = Emissive / Highlight Bokeh Seeds
    // A = Local Edge Structure
    var rawDepth = new Float32Array(count);
    for (var dy = 0; dy < ah; dy++) {
      var v = dy / (ah - 1);
      var groundT = v > autoHorizonV ? (v - autoHorizonV) / Math.max(0.1, 1 - autoHorizonV) : 0;
      var perspD = v < autoHorizonV ? lerp(0.08, 0.20, v / autoHorizonV) : (0.20 + 0.72 * Math.pow(groundT, 1.15));
      for (var dx = 0; dx < aw; dx++) {
        var u = dx / (aw - 1);
        var pi = dy * aw + dx;
        var dVal = perspD;
        // Overhanging dark/high-detail top-left or top-right canopy/eave framing (like Petals at Dusk & Eaves!)
        var cornerFrame = (1.0 - clamp(v / 0.42, 0, 1)) * (1.0 - clamp(Math.min(u, 1 - u) / 0.36, 0, 1) * 0.55);
        if (cornerFrame > 0.08 && (lumas[pi] < p50 * 0.92 || edge[pi] > 0.32)) {
          dVal = Math.max(dVal, clamp(0.62 + cornerFrame * 0.45, 0, 0.98));
        }
        rawDepth[pi] = clamp(dVal + edge[pi] * 0.12, 0, 1);
      }
    }

    // Smooth pseudo-depth with a fast 5x5 box pass so bokeh CoC transitions silkily
    var mapData = ctx.createImageData(aw, ah);
    var md = mapData.data;
    var tunedDark = 0, tunedMid = 0, tunedHigh = 0;

    for (var my = 0; my < ah; my++) {
      var mv = my / (ah - 1);
      for (var mx = 0; mx < aw; mx++) {
        var dAcc = 0, dCnt = 0;
        for (var ky = -2; ky <= 2; ky++) {
          var sy = clamp(my + ky, 0, ah - 1);
          for (var kx = -2; kx <= 2; kx++) {
            dAcc += rawDepth[sy * aw + clamp(mx + kx, 0, aw - 1)];
            dCnt++;
          }
        }
        var smoothD = dAcc / dCnt;
        var mIdx = my * aw + mx;

        var waterMask = 0;
        if (hasLikelyWater && mv > autoHorizonV) {
          var wt = clamp((mv - autoHorizonV) / 0.09, 0, 1);
          // Avoid masking bright solid foreground lanterns/pillars as water
          var notBrightSolid = 1.0 - clamp((lumas[mIdx] - 0.78) * 4.0, 0, 0.8);
          waterMask = wt * notBrightSolid * 0.88;
        }

        var emissive = clamp((lumas[mIdx] - Math.max(0.55, p90)) / Math.max(0.08, 1 - p90), 0, 1);

        md[mIdx * 4]     = Math.round(clamp(smoothD, 0, 1) * 255);
        md[mIdx * 4 + 1] = Math.round(clamp(waterMask, 0, 1) * 255);
        md[mIdx * 4 + 2] = Math.round(emissive * 255);
        md[mIdx * 4 + 3] = Math.round(clamp(edge[mIdx], 0, 1) * 255);

        // Predict post-tuned luminance distribution for live HUD telemetry
        var tl = Math.pow(clamp(lumas[mIdx] * autoExposure, 0, 1), autoGamma);
        tl = tl / (1.0 + Math.max(0, tl - 0.62) * 0.65); // AgX highlight shoulder estimate
        tl = 0.04 + tl * 0.92;
        if (tl < 0.20) tunedDark++;
        else if (tl <= 0.72) tunedMid++;
        else tunedHigh++;
      }
    }

    return {
      mapImageData: mapData,
      mapW: aw,
      mapH: ah,
      imgAspect: imgW / Math.max(1, imgH),
      autoGamma: Number(autoGamma.toFixed(3)),
      autoExposure: Number(autoExposure.toFixed(3)),
      autoHorizonV: Number(autoHorizonV.toFixed(3)),
      hasLikelyWater: hasLikelyWater,
      suggestedPalette: suggestedPalette,
      telemetry: {
        rawP50: Number(p50.toFixed(3)),
        rawDarkPct: Number(((rawDark / count) * 100).toFixed(1)),
        rawMidPct: Number(((rawMid / count) * 100).toFixed(1)),
        rawHighPct: Number(((rawHigh / count) * 100).toFixed(1)),
        tunedDarkPct: Number(((tunedDark / count) * 100).toFixed(1)),
        tunedMidPct: Number(((tunedMid / count) * 100).toFixed(1)),
        tunedHighPct: Number(((tunedHigh / count) * 100).toFixed(1))
      }
    };
  }

  /* -------------------------------------------------------------------------
     WebGL2 Shaders (3-Pass Auto-LookDev Pipeline)
     Remember Windows ANGLE GLSL ES 3.00 rule: explicit precision highp float & int!
     ------------------------------------------------------------------------- */
  var FULLSCREEN_VS = [
    "#version 300 es",
    "precision highp float;",
    "precision highp int;",
    "const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));",
    "out vec2 vUV;",
    "void main() {",
    "  vec2 p = POS[gl_VertexID];",
    "  vUV = p * 0.5 + 0.5;", // (0,0)=bottom-left, (1,1)=top-right in FBO space
    "  gl_Position = vec4(p, 0.0, 1.0);",
    "}"
  ].join("\n");

  // PASS 1: Kinematics + Multi-Band Iridescent Water + 75/22/3 Auto-Exposure + Sobel Starlight Rim + God-Rays
  var PASS1_FS = [
    "#version 300 es",
    "precision highp float;",
    "precision highp int;",
    "in vec2 vUV;",
    "out vec4 outColor;",
    "",
    "uniform sampler2D uSrcTex;",
    "uniform sampler2D uAutoMap;",
    "uniform vec2 uResolution;",
    "uniform float uImgAspect;",
    "uniform float uTime;",
    "uniform vec2 uPointer;",
    "",
    "// Auto-solved & user-tunable optical parameters",
    "uniform float uAutoGamma;",
    "uniform float uAutoExposure;",
    "uniform float uHorizonV;",
    "uniform float uRimStrength;",
    "uniform float uWaterStrength;",
    "uniform float uRayStrength;",
    "uniform float uRollStrength;",
    "",
    "// 6 Modular Stage Switches (0.0 .. 1.0)",
    "uniform float uModExposure;",
    "uniform float uModRim;",
    "uniform float uModWater;",
    "uniform float uModAir;",
    "uniform float uModKinematics;",
    "",
    "// Local Polar Spin Vortex (x=u, y=v, z=radius, w=angularSpeed)",
    "uniform vec4 uSpinVortex;",
    "",
    "// Palette Colours",
    "uniform vec3 uShadowTint;",
    "uniform vec3 uRimCol;",
    "uniform vec3 uMistCol;",
    "uniform vec3 uRayCol;",
    "uniform vec3 uWaterC0;",
    "uniform vec3 uWaterC1;",
    "uniform vec3 uWaterC2;",
    "uniform vec3 uWaterC3;",
    "",
    "float hash21(vec2 p) {",
    "  p = fract(p * vec2(127.1, 311.7));",
    "  p += dot(p, p + 34.23);",
    "  return fract(p.x * p.y);",
    "}",
    "float vnoise(vec2 p) {",
    "  vec2 i = floor(p), f = fract(p);",
    "  f = f * f * (3.0 - 2.0 * f);",
    "  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),",
    "             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);",
    "}",
    "float fbm(vec2 p) {",
    "  float s = 0.0, a = 0.5;",
    "  for (int i = 0; i < 4; i++) { s += a * vnoise(p); p *= 2.03; a *= 0.5; }",
    "  return s;",
    "}",
    "",
    "// Cellular Voronoi water caustics",
    "float caustics(vec2 p, float t) {",
    "  vec2 ip = floor(p), fp = fract(p);",
    "  float md = 8.0;",
    "  for (int j = -1; j <= 1; j++) {",
    "    for (int i = -1; i <= 1; i++) {",
    "      vec2 g = vec2(float(i), float(j));",
    "      float h = hash21(ip + g);",
    "      vec2 o = 0.5 + 0.42 * sin(t * 1.15 + 6.2831 * vec2(h, fract(h * 17.3)));",
    "      vec2 r = g + o - fp;",
    "      md = min(md, dot(r, r));",
    "    }",
    "  }",
    "  return pow(clamp(md, 0.0, 1.0), 1.65);",
    "}",
    "",
    "vec3 sampleWaterRamp(float e) {",
    "  e = clamp(e, 0.0, 1.0);",
    "  if (e < 0.36) return mix(uWaterC0, uWaterC1, e / 0.36);",
    "  if (e < 0.72) return mix(uWaterC1, uWaterC2, (e - 0.36) / 0.36);",
    "  return mix(uWaterC2, uWaterC3, (e - 0.72) / 0.28);",
    "}",
    "",
    "vec2 coverImageUV(vec2 screenTopDownUV) {",
    "  float viewAsp = uResolution.x / max(1.0, uResolution.y);",
    "  vec2 c = screenTopDownUV - 0.5;",
    "  if (viewAsp > uImgAspect) c.y *= uImgAspect / viewAsp;",
    "  else c.x *= viewAsp / uImgAspect;",
    "  return c + 0.5;",
    "}",
    "",
    "void main() {",
    "  // Convert FBO vUV (bottom-up) to image UV (top-down)",
    "  vec2 scrUV = vec2(vUV.x, 1.0 - vUV.y);",
    "  vec2 baseUV = coverImageUV(scrUV);",
    "",
    "  // Stage 6: Organic Wrist Roll (0.45deg sin + 0.25deg cos) + Breathing Dolly + Safe Parallax",
    "  vec2 uv = baseUV;",
    "  if (uModKinematics > 0.001) {",
    "    float rollRad = (0.0078 * sin(uTime * 0.37) + 0.0044 * cos(uTime * 0.61)) * uRollStrength * uModKinematics;",
    "    float dolly = 1.0 + (0.022 + 0.016 * sin(uTime * 0.29)) * uModKinematics;",
    "    vec2 d = uv - 0.5;",
    "    float cs = cos(rollRad), sn = sin(rollRad);",
    "    d = vec2(d.x * cs - d.y * sn, d.x * sn + d.y * cs) / dolly;",
    "    float preDepth = texture(uAutoMap, clamp(d + 0.5, 0.002, 0.998)).r;",
    "    vec2 par = uPointer * (preDepth - 0.35) * 0.013 * uModKinematics;",
    "    uv = d + 0.5 - par;",
    "",
    "    // Optional Local Polar Spin Vortex (e.g. spinning umbrella / astrolabe / water eddy)",
    "    if (uSpinVortex.z > 0.005 && abs(uSpinVortex.w) > 0.001) {",
    "      vec2 vd = (uv - uSpinVortex.xy) * vec2(uImgAspect, 1.0);",
    "      float vr = length(vd);",
    "      if (vr < uSpinVortex.z) {",
    "        float fall = smoothstep(uSpinVortex.z, uSpinVortex.z * 0.15, vr);",
    "        float ang = uTime * uSpinVortex.w * fall * uModKinematics;",
    "        float ca = cos(ang), sa = sin(ang);",
    "        vec2 rotVd = vec2(vd.x * ca - vd.y * sa, vd.x * sa + vd.y * ca);",
    "        uv = uSpinVortex.xy + rotVd / vec2(uImgAspect, 1.0);",
    "      }",
    "    }",
    "  }",
    "  uv = clamp(uv, vec2(0.002), vec2(0.998));",
    "",
    "  vec4 autoSample = texture(uAutoMap, uv);",
    "  float depth = autoSample.r;",
    "  float waterMask = autoSample.g;",
    "",
    "  // Stage 4A: Slanted Volumetric Tyndall God-Ray Field (from upper-left sky)",
    "  vec2 rayCoord = vec2(uv.x * 1.15 - uv.y * 0.58, uv.x * 0.35 + uv.y * 0.92);",
    "  float beamNoise = fbm(vec2(rayCoord.x * 4.8 - uTime * 0.025, rayCoord.y * 0.85 + 1.4));",
    "  float beamEnv = exp(-pow((uv.x - (0.30 + uv.y * 0.32)) / 0.34, 2.0)) * (1.0 - smoothstep(0.15, 0.98, uv.y) * 0.35);",
    "  float godRay = smoothstep(0.36, 0.82, beamNoise) * beamEnv * uRayStrength * uModAir;",
    "",
    "  // Stage 3: 4-Band Iridescent Water Flow & Perspective Capillary Ripples",
    "  vec2 sampleUV = uv;",
    "  float activeWater = 0.0;",
    "  vec3 waterIridescent = vec3(0.0);",
    "  if (uModWater > 0.001 && uv.y > uHorizonV) {",
    "    float perspY = max(0.018, uv.y - uHorizonV);",
    "    float worldZ = 1.0 / perspY;",
    "    float worldX = (uv.x - 0.5) * worldZ * uImgAspect;",
    "    vec2 wxz = vec2(worldX, worldZ);",
    "    float w n1 = fbm(wxz * vec2(0.85, 1.45) - vec2(uTime * 0.28, uTime * 0.52));".replace("w n1", "wn1"),
    "    float wn2 = vnoise(wxz * vec2(2.6, 3.8) + vec2(uTime * 0.41, -uTime * 0.65));",
    "    vec2 refractOff = vec2(wn1 - 0.5, (wn2 - 0.5) * 0.45) * (0.018 * perspY * uWaterStrength * uModWater);",
    "    activeWater = clamp(max(waterMask, smoothstep(uHorizonV, uHorizonV + 0.14, uv.y) * 0.65) * uWaterStrength * uModWater, 0.0, 0.92);",
    "    sampleUV = clamp(uv + refractOff * activeWater, vec2(0.002), vec2(0.998));",
    "",
    "    float caus = caustics(wxz * 0.72 + vec2(wn1 * 0.4, -uTime * 0.18), uTime);",
    "    float fresnel = pow(1.0 - clamp(perspY / max(0.15, 1.0 - uHorizonV), 0.0, 1.0), 1.65);",
    "    float flowEnergy = clamp(fresnel * 0.42 + wn1 * 0.24 + caus * 0.28 + godRay * 0.46, 0.0, 1.0);",
    "    waterIridescent = sampleWaterRamp(flowEnergy) + uWaterC3 * (pow(caus, 2.4) * (0.22 + 0.55 * godRay));",
    "  }",
    "",
    "  vec3 col = texture(uSrcTex, sampleUV).rgb;",
    "",
    "  // Stage 1: 75/22/3 Auto-Exposure, Chromatic Shadow Anchor & AgX Filmic Highlight Roll-Off",
    "  if (uModExposure > 0.001) {",
    "    vec3 exposed = clamp(col * mix(1.0, uAutoExposure, uModExposure), 0.0, 2.0);",
    "    vec3 gammaCol = pow(max(exposed, vec3(1e-4)), vec3(mix(1.0, uAutoGamma, uModExposure)));",
    "    // Chromatic shadow floor (never dead #000000!)",
    "    float l = dot(gammaCol, vec3(0.299, 0.587, 0.114));",
    "    vec3 lifted = gammaCol + uShadowTint * (1.0 - smoothstep(0.0, 0.45, l)) * 0.78;",
    "    // Soft filmic shoulder above luma 0.62",
    "    vec3 rolled = lifted / (vec3(1.0) + max(vec3(0.0), lifted - vec3(0.58)) * 0.68);",
    "    col = mix(col, rolled, uModExposure);",
    "  }",
    "",
    "  // Blend Multi-Band Iridescent Water Colour Flow over darkened water bed",
    "  if (activeWater > 0.001) {",
    "    col = mix(col, mix(col * 0.52 + waterIridescent * 0.64, waterIridescent, 0.45), activeWater);",
    "  }",
    "",
    "  // Stage 2A: 2D Sobel Pseudo-Normal Reconstruction -> '给每个物体都镀上星光'!",
    "  if (uModRim > 0.001) {",
    "    vec2 texel = 1.35 / max(vec2(64.0), uResolution);",
    "    float lL = dot(texture(uSrcTex, clamp(sampleUV - vec2(texel.x, 0.0), 0.001, 0.999)).rgb, vec3(0.299, 0.587, 0.114));",
    "    float lR = dot(texture(uSrcTex, clamp(sampleUV + vec2(texel.x, 0.0), 0.001, 0.999)).rgb, vec3(0.299, 0.587, 0.114));",
    "    float lU = dot(texture(uSrcTex, clamp(sampleUV - vec2(0.0, texel.y), 0.001, 0.999)).rgb, vec3(0.299, 0.587, 0.114));",
    "    float lD = dot(texture(uSrcTex, clamp(sampleUV + vec2(0.0, texel.y), 0.001, 0.999)).rgb, vec3(0.299, 0.587, 0.114));",
    "    vec2 grad = vec2(lR - lL, lD - lU);",
    "    float edgeMag = smoothstep(0.045, 0.28, length(grad));",
    "    vec2 n2d = normalize(grad + vec2(1e-5));",
    "    // Grazing light from upper-left god-ray direction (-0.58, -0.81) + top sky dust",
    "    vec2 lightDir2D = normalize(vec2(-0.58, -0.81));",
    "    float directionalRim = pow(max(0.0, dot(n2d, lightDir2D)), 1.65);",
    "    float topDust = max(0.0, -n2d.y) * 0.32;",
    "    // Suppress bright outline on distant hazy horizon treelines & already-bright sky borders!",
    "    float maxNb = max(max(lL, lR), max(lU, lD));",
    "    float skyBorderSuppress = 1.0 - smoothstep(0.48, 0.78, maxNb) * 0.78;",
    "    float fgWeight = smoothstep(0.12, 0.48, depth);",
    "    float rimMask = edgeMag * (directionalRim * 0.88 + topDust + 0.12) * fgWeight * skyBorderSuppress * (1.0 - activeWater * 0.72);",
    "    col += uRimCol * rimMask * (0.40 * uRimStrength * uModRim) * (1.0 + godRay * 0.85);",
    "  }",
    "",
    "  // Stage 4B: Depth Atmospheric Mist + Volumetric Tyndall Light Shaft Scatter",
    "  if (uModAir > 0.001) {",
    "    float farness = 1.0 - depth;",
    "    float mist = pow(clamp(farness, 0.0, 1.0), 1.6) * 0.26 * uModAir;",
    "    col = mix(col, uMistCol * 0.62, mist);",
    "    col += uRayCol * godRay * 0.28;",
    "  }",
    "",
    "  outColor = vec4(max(col, vec3(0.0)), depth);", // store depth in alpha for Pass 3 Bokeh DoF!
    "}"
  ].join("\n");

  // PASS 2: Half-Resolution High-Threshold Selective Soft Kawase Bloom
  var PASS2_BLOOM_FS = [
    "#version 300 es",
    "precision highp float;",
    "precision highp int;",
    "in vec2 vUV;",
    "out vec4 outColor;",
    "uniform sampler2D uSceneTex;",
    "uniform vec2 uTexelSize;",
    "",
    "vec3 extractBright(vec2 uv) {",
    "  vec3 c = texture(uSceneTex, clamp(uv, 0.002, 0.998)).rgb;",
    "  float l = dot(c, vec3(0.299, 0.587, 0.114));",
    "  float knee = smoothstep(0.46, 0.86, l);",
    "  return c * knee;",
    "}",
    "void main() {",
    "  vec2 d1 = uTexelSize * 1.75;",
    "  vec2 d2 = uTexelSize * 4.25;",
    "  vec3 acc = extractBright(vUV) * 0.20;",
    "  acc += extractBright(vUV + vec2( d1.x,  d1.y)) * 0.12;",
    "  acc += extractBright(vUV + vec2(-d1.x,  d1.y)) * 0.12;",
    "  acc += extractBright(vUV + vec2( d1.x, -d1.y)) * 0.12;",
    "  acc += extractBright(vUV + vec2(-d1.x, -d1.y)) * 0.12;",
    "  acc += extractBright(vUV + vec2( d2.x,  0.0 )) * 0.08;",
    "  acc += extractBright(vUV + vec2(-d2.x,  0.0 )) * 0.08;",
    "  acc += extractBright(vUV + vec2( 0.0,   d2.y)) * 0.08;",
    "  acc += extractBright(vUV + vec2( 0.0,  -d2.y)) * 0.08;",
    "  outColor = vec4(acc, 1.0);",
    "}"
  ].join("\n");

  // PASS 3: 16-Tap Golden-Angle Vogel Disk Bokeh DoF + Selective Bloom + 3-Plane Particles + Split Wipe
  var PASS3_FINAL_FS = [
    "#version 300 es",
    "precision highp float;",
    "precision highp int;",
    "in vec2 vUV;",
    "out vec4 outColor;",
    "",
    "uniform sampler2D uSceneTex;",
    "uniform sampler2D uBloomTex;",
    "uniform sampler2D uRawTex;",
    "uniform vec2 uResolution;",
    "uniform float uImgAspect;",
    "uniform float uTime;",
    "",
    "uniform float uModBokeh;",
    "uniform float uModRim;",
    "uniform float uModAir;",
    "uniform float uFocusDepth;",
    "uniform float uAperture;",
    "uniform int uParticleKind;", // 0 = starlight motes, 1 = sakura petals, 2 = rain streaks
    "uniform vec3 uRimCol;",
    "uniform vec3 uRayCol;",
    "uniform float uSplitX;",     // 0.0 = 100% tuned; >0 = left raw original, right Auto-LookDev
    "",
    "float hash11(float p) {",
    "  p = fract(p * 0.1031);",
    "  p *= p + 33.33;",
    "  p *= p + p;",
    "  return fract(p);",
    "}",
    "",
    "vec2 coverImageUV(vec2 screenTopDownUV) {",
    "  float viewAsp = uResolution.x / max(1.0, uResolution.y);",
    "  vec2 c = screenTopDownUV - 0.5;",
    "  if (viewAsp > uImgAspect) c.y *= uImgAspect / viewAsp;",
    "  else c.x *= viewAsp / uImgAspect;",
    "  return clamp(c + 0.5, vec2(0.002), vec2(0.998));",
    "}",
    "",
    "void main() {",
    "  // Raw comparison split-screen check",
    "  if (uSplitX > 0.002 && vUV.x < uSplitX) {",
    "    vec2 rawUV = coverImageUV(vec2(vUV.x, 1.0 - vUV.y));",
    "    vec3 rawCol = texture(uRawTex, rawUV).rgb;",
    "    // Subtle 1.5px divider hairline",
    "    float line = smoothstep(2.2 / uResolution.x, 0.0, abs(vUV.x - uSplitX));",
    "    outColor = vec4(mix(rawCol, vec3(0.95, 0.92, 0.86), line * 0.85), 1.0);",
    "    return;",
    "  }",
    "",
    "  vec4 centerSample = texture(uSceneTex, vUV);",
    "  vec3 col = centerSample.rgb;",
    "  float depth = centerSample.a;",
    "",
    "  // Stage 5: 16-Tap Golden-Angle Vogel Disk Bokeh DoF (turns out-of-focus glints into optical bokeh discs!)",
    "  if (uModBokeh > 0.001 && uAperture > 0.001) {",
    "    float coc = clamp(abs(depth - uFocusDepth) * uAperture * uModBokeh, 0.0, 1.0);",
    "    float maxRadiusPx = 9.5;",
    "    vec2 px = 1.0 / max(vec2(64.0), uResolution);",
    "    float rad = coc * maxRadiusPx;",
    "    if (rad > 0.45) {",
    "      vec3 acc = col * 1.0;",
    "      float wSum = 1.0;",
    "      const float GOLDEN_ANGLE = 2.39996323;",
    "      for (int i = 1; i <= 16; i++) {",
    "        float fi = float(i);",
    "        float r = sqrt(fi / 16.5) * rad;",
    "        float theta = fi * GOLDEN_ANGLE;",
    "        vec2 suv = clamp(vUV + vec2(cos(theta), sin(theta)) * r * px, vec2(0.002), vec2(0.998));",
    "        vec4 s = texture(uSceneTex, suv);",
    "        float sCoc = clamp(abs(s.a - uFocusDepth) * uAperture * uModBokeh, 0.0, 1.0) * maxRadiusPx;",
    "        // Prevent sharp foreground bleeding onto blurred background unless sample itself is blurred",
    "        float bleedGuard = s.a > depth + 0.12 ? smoothstep(0.4, 2.5, sCoc) : 1.0;",
    "        float sLuma = dot(s.rgb, vec3(0.299, 0.587, 0.114));",
    "        // Highlight bokeh disc boost: bright out-of-focus lights bloom into crisp Leica bokeh circles!",
    "        float bokehWeight = (1.0 + pow(clamp(sLuma, 0.0, 1.2), 3.6) * 7.5) * bleedGuard;",
    "        acc += s.rgb * bokehWeight;",
    "        wSum += bokehWeight;",
    "      }",
    "      col = acc / max(0.001, wSum);",
    "    }",
    "  }",
    "",
    "  // Stage 2B: Add Half-Res Selective Starlight & Lantern Soft Bloom",
    "  if (uModRim > 0.001) {",
    "    vec3 bloom = texture(uBloomTex, vUV).rgb;",
    "    col += bloom * (0.62 * uModRim);",
    "  }",
    "",
    "  // Stage 4C: 3-Focal-Plane Optical Particles (Near Bokeh Orbs + Mid Tumbling Petals/Motes + Far Mist Dust)",
    "  if (uModAir > 0.001) {",
    "    float asp = uResolution.x / max(1.0, uResolution.y);",
    "    vec2 pScreen = vec2(vUV.x * asp, vUV.y);",
    "    vec3 pAcc = vec3(0.0);",
    "    for (int i = 0; i < 34; i++) {",
    "      float fi = float(i);",
    "      float h1 = hash11(fi * 13.7 + 1.1);",
    "      float h2 = hash11(fi * 29.3 + 4.7);",
    "      float h3 = hash11(fi * 53.1 + 9.2);",
    "      // Plane 0: far (0..13), Plane 1: mid crisp (14..27), Plane 2: near bokeh (28..33)",
    "      int plane = i < 14 ? 0 : (i < 28 ? 1 : 2);",
    "",
    "      if (uParticleKind == 2) {",
    "        // Slanted fine 3-plane rain streaks",
    "        float spd = plane == 2 ? 1.65 : (plane == 1 ? 1.05 : 0.65);",
    "        float rx = fract(h1 + uTime * 0.14 * spd) * (asp + 0.3) - 0.15;",
    "        float ry = 1.15 - fract(h2 + uTime * (0.85 + 0.35 * h3) * spd) * 1.30;",
    "        vec2 d = pScreen - vec2(rx, ry);",
    "        // Rotate along rain slant",
    "        vec2 rd = vec2(d.x * 0.985 + d.y * 0.17, -d.x * 0.17 + d.y * 0.985);",
    "        float w = plane == 2 ? 0.0038 : 0.0016;",
    "        float len = plane == 2 ? 0.075 : (plane == 1 ? 0.045 : 0.026);",
    "        float streak = exp(-pow(rd.x / w, 2.0)) * exp(-pow(rd.y / len, 2.0));",
    "        pAcc += mix(uRimCol, vec3(0.85, 0.92, 0.95), 0.5) * streak * (plane == 2 ? 0.18 : 0.24);",
    "      } else {",
    "        // Floating starlight motes (0) or drifting 3D-tumbling sakura petals (1)",
    "        float fallDir = uParticleKind == 1 ? -1.0 : 1.0;",
    "        float spd = plane == 2 ? 0.085 : (plane == 1 ? 0.048 : 0.024);",
    "        float pxPos = fract(h1 + uTime * spd * (uParticleKind == 1 ? 0.55 : 0.18) + sin(uTime * 0.7 + fi) * 0.025) * (asp + 0.2) - 0.1;",
    "        float pyPos = fract(h2 + fallDir * uTime * spd * (0.7 + 0.5 * h3)) * 1.2 - 0.1;",
    "        vec2 d = pScreen - vec2(pxPos, pyPos);",
    "        float radius = plane == 2 ? 0.024 : (plane == 1 ? 0.0075 : 0.0038);",
    "        if (uParticleKind == 1 && plane != 2) {",
    "          // 3D tumbling sakura petal ellipse!",
    "          float spin = uTime * (1.8 + h3 * 1.5) + fi;",
    "          float cs = cos(spin), sn = sin(spin);",
    "          vec2 pd = vec2(d.x * cs - d.y * sn, (d.x * sn + d.y * cs) / max(0.28, abs(cos(uTime * 2.2 + fi))));",
    "          float petal = smoothstep(radius * 1.35, radius * 0.35, length(pd));",
    "          pAcc += mix(vec3(0.96, 0.72, 0.79), uRayCol, 0.35) * petal * 0.62;",
    "        } else {",
    "          float r = length(d);",
    "          float twinkle = 0.55 + 0.45 * sin(uTime * (2.1 + h3 * 2.0) + fi * 3.1);",
    "          // Near out-of-focus plane renders as a soft hollow-rimmed optical bokeh disc!",
    "          float shape = plane == 2",
    "            ? smoothstep(radius, radius * 0.72, r) * (0.55 + 0.45 * smoothstep(0.0, radius * 0.85, r)) * 0.22",
    "            : exp(-pow(r / radius, 2.0)) * (plane == 1 ? 0.68 : 0.36);",
    "          // Particles glow brightest when drifting through the upper-left-to-center Tyndall light beam!",
    "          float inBeam = 0.45 + 0.85 * exp(-pow((vUV.x - 0.45) / 0.38, 2.0));",
    "          pAcc += mix(uRimCol, uRayCol, 0.5) * (shape * twinkle * inBeam);",
    "        }",
    "      }",
    "    }",
    "    col += pAcc * uModAir;",
    "  }",
    "",
    "  if (uSplitX > 0.002) {",
    "    float line = smoothstep(2.2 / uResolution.x, 0.0, abs(vUV.x - uSplitX));",
    "    col = mix(col, vec3(0.95, 0.92, 0.86), line * 0.85);",
    "  }",
    "",
    "  outColor = vec4(clamp(col, 0.0, 1.0), 1.0);",
    "}"
  ].join("\n");

  /* -------------------------------------------------------------------------
     WebGL2 Helpers
     ------------------------------------------------------------------------- */
  function compile(gl, vsSrc, fsSrc, uniforms) {
    function makeShader(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        var log = gl.getShaderInfoLog(s);
        gl.deleteShader(s);
        throw new Error("OpticalLookDev shader compile error: " + log);
      }
      return s;
    }
    var vs = makeShader(gl.VERTEX_SHADER, vsSrc);
    var fs = makeShader(gl.FRAGMENT_SHADER, fsSrc);
    var p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      var plog = gl.getProgramInfoLog(p);
      gl.deleteProgram(p);
      throw new Error("OpticalLookDev program link error: " + plog);
    }
    var u = {};
    for (var i = 0; i < uniforms.length; i++) {
      u[uniforms[i]] = gl.getUniformLocation(p, uniforms[i]);
    }
    return { prog: p, u: u };
  }

  function makeTex(gl, w, h, dataOrImg) {
    var t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    if (dataOrImg) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, dataOrImg);
    } else {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    }
    return t;
  }

  function makeFBO(gl, w, h) {
    var tex = makeTex(gl, w, h, null);
    var fbo = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { fbo: fbo, tex: tex, w: w, h: h };
  }

  /* -------------------------------------------------------------------------
     Main Engine Factory
     ------------------------------------------------------------------------- */
  function create(canvas, opts) {
    var options = opts || {};
    var gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      preserveDrawingBuffer: false,
      powerPreference: "high-performance"
    });
    if (!gl) {
      throw new Error("WebGL2 is required for OpticalLookDev");
    }

    var vao = gl.createVertexArray();
    var p1 = compile(gl, FULLSCREEN_VS, PASS1_FS, [
      "uSrcTex", "uAutoMap", "uResolution", "uImgAspect", "uTime", "uPointer",
      "uAutoGamma", "uAutoExposure", "uHorizonV", "uRimStrength", "uWaterStrength",
      "uRayStrength", "uRollStrength", "uModExposure", "uModRim", "uModWater",
      "uModAir", "uModKinematics", "uSpinVortex", "uShadowTint", "uRimCol",
      "uMistCol", "uRayCol", "uWaterC0", "uWaterC1", "uWaterC2", "uWaterC3"
    ]);
    var p2 = compile(gl, FULLSCREEN_VS, PASS2_BLOOM_FS, ["uSceneTex", "uTexelSize"]);
    var p3 = compile(gl, FULLSCREEN_VS, PASS3_FINAL_FS, [
      "uSceneTex", "uBloomTex", "uRawTex", "uResolution", "uImgAspect", "uTime",
      "uModBokeh", "uModRim", "uModAir", "uFocusDepth", "uAperture", "uParticleKind",
      "uRimCol", "uRayCol", "uSplitX"
    ]);

    var texSrc = null;
    var texMap = null;
    var fboScene = null;
    var fboBloom = null;
    var width = 1, height = 1;
    var cssWidth = 1, cssHeight = 1, cssLeft = 0, cssTop = 0;

    var state = {
      loaded: false,
      title: "",
      imgAspect: 16 / 9,
      autoGamma: 1.25,
      autoExposure: 1.0,
      horizonV: 0.54,
      paletteId: "mare",
      particleKind: 0,      // 0 = starlight motes, 1 = sakura petals, 2 = rain streaks
      focusMode: "rack",    // "rack" | "near" | "manual"
      manualFocusDepth: 0.82,
      aperture: 0.82,
      rimStrength: 1.0,
      waterStrength: 0.85,
      rayStrength: 1.0,
      rollStrength: 1.0,
      splitX: 0.0,          // 0.0 = full tuned, 0.36 = split compare
      reducedMotion: !!options.reducedMotion,
      spinVortex: [0.5, 0.42, 0.0, 1.45], // radius=0 off by default; toggleable!
      modules: {
        exposure: true,
        rim: true,
        water: true,
        air: true,
        bokeh: true,
        kinematics: true
      },
      modCurr: { exposure: 1, rim: 1, water: 1, air: 1, bokeh: 1, kinematics: 1 },
      pointerTarget: { x: 0, y: 0 },
      pointerCurr: { x: 0, y: 0 },
      rackPulseT: 0,        // triggers smooth v1/v7-style 1.8s rack-focus pull on load/click
      telemetry: null
    };

    var listeners = {};
    function emit(ev, data) {
      var arr = listeners[ev];
      if (!arr) return;
      for (var i = 0; i < arr.length; i++) arr[i](data);
    }

    function ensureFBOs(w, h) {
      if (fboScene && fboScene.w === w && fboScene.h === h) return;
      if (fboScene) {
        gl.deleteFramebuffer(fboScene.fbo);
        gl.deleteTexture(fboScene.tex);
      }
      if (fboBloom) {
        gl.deleteFramebuffer(fboBloom.fbo);
        gl.deleteTexture(fboBloom.tex);
      }
      fboScene = makeFBO(gl, w, h);
      fboBloom = makeFBO(gl, Math.max(2, w >> 1), Math.max(2, h >> 1));
    }

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var rect = canvas.getBoundingClientRect();
      cssLeft = rect.left;
      cssTop = rect.top;
      cssWidth = Math.max(1, rect.width || window.innerWidth);
      cssHeight = Math.max(1, rect.height || window.innerHeight);
      var cw = Math.max(2, Math.round(cssWidth * dpr));
      var ch = Math.max(2, Math.round(cssHeight * dpr));
      if (canvas.width !== cw || canvas.height !== ch) {
        canvas.width = cw;
        canvas.height = ch;
      }
      width = cw;
      height = ch;
      ensureFBOs(cw, ch);
    }

    function loadSource(srcOrImg, meta) {
      var m = meta || {};
      var p = typeof srcOrImg === "string" ? loadImage(srcOrImg) : Promise.resolve(srcOrImg);
      return p.then(function (img) {
        var report = analyzeImageOptics(img);
        if (texSrc) gl.deleteTexture(texSrc);
        if (texMap) gl.deleteTexture(texMap);
        texSrc = makeTex(gl, 0, 0, img);
        texMap = makeTex(gl, report.mapW, report.mapH, report.mapImageData);

        state.loaded = true;
        state.title = m.title || "画幅样本";
        state.imgAspect = report.imgAspect;
        state.autoGamma = report.autoGamma;
        state.autoExposure = report.autoExposure;
        state.horizonV = typeof m.horizonV === "number" ? m.horizonV : report.autoHorizonV;
        state.paletteId = m.palette || report.suggestedPalette;
        if (typeof m.particleKind === "number") {
          state.particleKind = m.particleKind;
        } else {
          state.particleKind = state.paletteId === "sakura" ? 1 : (state.paletteId === "emerald" ? 2 : 0);
        }
        state.modules.water = typeof m.water === "boolean" ? m.water : report.hasLikelyWater;
        state.waterStrength = typeof m.waterStrength === "number" ? m.waterStrength : (report.hasLikelyWater ? 0.85 : 0.0);
        state.rackPulseT = 1.0; // play gentle cinematic blur -> sharp focus pull on entrance!
        state.telemetry = report.telemetry;

        emit("loaded", getState());
        return getState();
      });
    }

    var simTime = 0;
    var lastNow = performance.now();
    var rafId = 0;
    var destroyed = false;

    function computeFocusDepth() {
      if (state.focusMode === "near") return 0.82; // sharp foreground canopy, creamy distant city/lake bokeh!
      if (state.focusMode === "manual") return state.manualFocusDepth;
      // "rack": smooth organic breathing between near foreground (0.85) & mid-far vista (0.24)
      var base = 0.54 + 0.30 * Math.sin(simTime * 0.48);
      if (state.rackPulseT > 0.001) {
        // Entrance rack-focus sweep from soft bokeh (1.15) into crisp subject focus
        return lerp(base, 1.15, state.rackPulseT * state.rackPulseT);
      }
      return base;
    }

    function renderFrame() {
      if (!state.loaded || !texSrc || !texMap || !fboScene || !fboBloom) return;
      var pal = PALETTES[state.paletteId] || PALETTES.mare;
      var motionMul = state.reducedMotion ? 0.0 : 1.0;

      gl.bindVertexArray(vao);

      // PASS 1 -> fboScene
      gl.bindFramebuffer(gl.FRAMEBUFFER, fboScene.fbo);
      gl.viewport(0, 0, fboScene.w, fboScene.h);
      gl.useProgram(p1.prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texSrc);
      gl.uniform1i(p1.u.uSrcTex, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texMap);
      gl.uniform1i(p1.u.uAutoMap, 1);

      gl.uniform2f(p1.u.uResolution, width, height);
      gl.uniform1f(p1.u.uImgAspect, state.imgAspect);
      gl.uniform1f(p1.u.uTime, simTime);
      gl.uniform2f(p1.u.uPointer, state.pointerCurr.x, state.pointerCurr.y);

      gl.uniform1f(p1.u.uAutoGamma, state.autoGamma);
      gl.uniform1f(p1.u.uAutoExposure, state.autoExposure);
      gl.uniform1f(p1.u.uHorizonV, state.horizonV);
      gl.uniform1f(p1.u.uRimStrength, state.rimStrength);
      gl.uniform1f(p1.u.uWaterStrength, state.waterStrength);
      gl.uniform1f(p1.u.uRayStrength, state.rayStrength);
      gl.uniform1f(p1.u.uRollStrength, state.rollStrength);

      gl.uniform1f(p1.u.uModExposure, state.modCurr.exposure);
      gl.uniform1f(p1.u.uModRim, state.modCurr.rim);
      gl.uniform1f(p1.u.uModWater, state.modCurr.water);
      gl.uniform1f(p1.u.uModAir, state.modCurr.air);
      gl.uniform1f(p1.u.uModKinematics, state.modCurr.kinematics * motionMul);
      gl.uniform4fv(p1.u.uSpinVortex, state.spinVortex);

      gl.uniform3fv(p1.u.uShadowTint, pal.shadowTint);
      gl.uniform3fv(p1.u.uRimCol, pal.rimCol);
      gl.uniform3fv(p1.u.uMistCol, pal.mistCol);
      gl.uniform3fv(p1.u.uRayCol, pal.rayCol);
      gl.uniform3fv(p1.u.uWaterC0, pal.waterRamp[0]);
      gl.uniform3fv(p1.u.uWaterC1, pal.waterRamp[1]);
      gl.uniform3fv(p1.u.uWaterC2, pal.waterRamp[2]);
      gl.uniform3fv(p1.u.uWaterC3, pal.waterRamp[3]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // PASS 2 -> fboBloom (Half-res high-threshold Kawase bloom)
      gl.bindFramebuffer(gl.FRAMEBUFFER, fboBloom.fbo);
      gl.viewport(0, 0, fboBloom.w, fboBloom.h);
      gl.useProgram(p2.prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fboScene.tex);
      gl.uniform1i(p2.u.uSceneTex, 0);
      gl.uniform2f(p2.u.uTexelSize, 1.0 / fboBloom.w, 1.0 / fboBloom.h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // PASS 3 -> Default Screen Framebuffer (Vogel Golden-Angle Bokeh + Particles + Split Wipe)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, width, height);
      gl.useProgram(p3.prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fboScene.tex);
      gl.uniform1i(p3.u.uSceneTex, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, fboBloom.tex);
      gl.uniform1i(p3.u.uBloomTex, 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, texSrc);
      gl.uniform1i(p3.u.uRawTex, 2);

      gl.uniform2f(p3.u.uResolution, width, height);
      gl.uniform1f(p3.u.uImgAspect, state.imgAspect);
      gl.uniform1f(p3.u.uTime, simTime);
      gl.uniform1f(p3.u.uModBokeh, state.modCurr.bokeh);
      gl.uniform1f(p3.u.uModRim, state.modCurr.rim);
      gl.uniform1f(p3.u.uModAir, state.modCurr.air);
      gl.uniform1f(p3.u.uFocusDepth, computeFocusDepth());
      gl.uniform1f(p3.u.uAperture, state.aperture);
      gl.uniform1i(p3.u.uParticleKind, state.particleKind);
      gl.uniform3fv(p3.u.uRimCol, pal.rimCol);
      gl.uniform3fv(p3.u.uRayCol, pal.rayCol);
      gl.uniform1f(p3.u.uSplitX, state.splitX);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    }

    function tick(now) {
      if (destroyed) return;
      var dt = clamp((now - lastNow) / 1000, 0.001, 0.05);
      lastNow = now;
      if (!state.reducedMotion) {
        simTime += dt;
        if (state.rackPulseT > 0) {
          state.rackPulseT = Math.max(0, state.rackPulseT - dt * 0.58);
        }
      } else {
        state.rackPulseT = 0;
      }

      var kMod = 1.0 - Math.exp(-dt * 8.0);
      var keys = ["exposure", "rim", "water", "air", "bokeh", "kinematics"];
      for (var i = 0; i < keys.length; i++) {
        var k = keys[i];
        state.modCurr[k] = lerp(state.modCurr[k], state.modules[k] ? 1.0 : 0.0, kMod);
      }
      var kPtr = 1.0 - Math.exp(-dt * 5.5);
      state.pointerCurr.x = lerp(state.pointerCurr.x, state.pointerTarget.x, kPtr);
      state.pointerCurr.y = lerp(state.pointerCurr.y, state.pointerTarget.y, kPtr);

      renderFrame();
      rafId = requestAnimationFrame(tick);
    }

    function getState() {
      return {
        loaded: state.loaded,
        title: state.title,
        autoGamma: state.autoGamma,
        autoExposure: state.autoExposure,
        horizonV: state.horizonV,
        paletteId: state.paletteId,
        particleKind: state.particleKind,
        focusMode: state.focusMode,
        aperture: state.aperture,
        rimStrength: state.rimStrength,
        waterStrength: state.waterStrength,
        rayStrength: state.rayStrength,
        rollStrength: state.rollStrength,
        splitX: state.splitX,
        spinActive: state.spinVortex[2] > 0.005,
        modules: {
          exposure: state.modules.exposure,
          rim: state.modules.rim,
          water: state.modules.water,
          air: state.modules.air,
          bokeh: state.modules.bokeh,
          kinematics: state.modules.kinematics
        },
        telemetry: state.telemetry
      };
    }

    resize();
    rafId = requestAnimationFrame(tick);
    var onResize = function () { resize(); };
    window.addEventListener("resize", onResize);

    return {
      PALETTES: PALETTES,
      loadSource: loadSource,
      getState: getState,
      setModule: function (name, enabled) {
        if (Object.prototype.hasOwnProperty.call(state.modules, name)) {
          state.modules[name] = !!enabled;
          emit("change", getState());
        }
      },
      setAllModules: function (enabled) {
        var keys = Object.keys(state.modules);
        for (var i = 0; i < keys.length; i++) state.modules[keys[i]] = !!enabled;
        if (enabled) state.rackPulseT = 1.0;
        emit("change", getState());
      },
      setPalette: function (id) {
        if (PALETTES[id]) {
          state.paletteId = id;
          emit("change", getState());
        }
      },
      setParticleKind: function (kindIdx) {
        state.particleKind = clamp(Math.round(kindIdx), 0, 2);
        emit("change", getState());
      },
      setFocusMode: function (mode) {
        state.focusMode = mode;
        if (mode === "rack") state.rackPulseT = 1.0;
        emit("change", getState());
      },
      triggerRackFocus: function () {
        state.rackPulseT = 1.0;
      },
      focusAtScreen: function (clientX, clientY) {
        var nx = clamp((clientX - cssLeft) / Math.max(1, cssWidth), 0, 1);
        var ny = clamp((clientY - cssTop) / Math.max(1, cssHeight), 0, 1);
        // Approximate depth by vertical screen position + corner canopy heuristic
        var groundT = ny > state.horizonV ? (ny - state.horizonV) / Math.max(0.1, 1 - state.horizonV) : 0;
        var d = ny < state.horizonV ? lerp(0.10, 0.22, ny / state.horizonV) : (0.22 + 0.72 * groundT);
        if (ny < 0.35 && (nx < 0.35 || nx > 0.65)) d = 0.85;
        state.focusMode = "manual";
        state.manualFocusDepth = clamp(d, 0.05, 0.95);
        emit("change", getState());
      },
      toggleSpinVortex: function (active, u, v) {
        if (typeof u === "number") state.spinVortex[0] = clamp(u, 0.05, 0.95);
        if (typeof v === "number") state.spinVortex[1] = clamp(v, 0.05, 0.95);
        state.spinVortex[2] = active ? 0.22 : 0.0;
        emit("change", getState());
      },
      setParams: function (patch) {
        if (!patch) return;
        if (typeof patch.horizonV === "number") state.horizonV = clamp(patch.horizonV, 0.15, 0.88);
        if (typeof patch.aperture === "number") state.aperture = clamp(patch.aperture, 0.0, 1.5);
        if (typeof patch.rimStrength === "number") state.rimStrength = clamp(patch.rimStrength, 0.0, 2.2);
        if (typeof patch.waterStrength === "number") state.waterStrength = clamp(patch.waterStrength, 0.0, 1.5);
        if (typeof patch.rayStrength === "number") state.rayStrength = clamp(patch.rayStrength, 0.0, 2.0);
        if (typeof patch.rollStrength === "number") state.rollStrength = clamp(patch.rollStrength, 0.0, 2.2);
        if (typeof patch.splitX === "number") state.splitX = clamp(patch.splitX, 0.0, 0.96);
        emit("change", getState());
      },
      setPointer: function (nx, ny) {
        state.pointerTarget.x = clamp(nx, -1, 1);
        state.pointerTarget.y = clamp(ny, -1, 1);
      },
      setReducedMotion: function (flag) {
        state.reducedMotion = !!flag;
      },
      exportSnapshotDataURL: function () {
        var prevSplit = state.splitX;
        state.splitX = 0.0;
        renderFrame();
        var url = canvas.toDataURL("image/jpeg", 0.92);
        state.splitX = prevSplit;
        renderFrame();
        return url;
      },
      exportRecipe: function () {
        var st = getState();
        return {
          engine: "OpticalLookDev.v1",
          palette: st.paletteId,
          autoSolved: { gamma: st.autoGamma, exposure: st.autoExposure, telemetry: st.telemetry },
          horizonV: st.horizonV,
          focusMode: st.focusMode,
          aperture: st.aperture,
          particleKind: st.particleKind,
          strengths: {
            rim: st.rimStrength,
            water: st.waterStrength,
            godRay: st.rayStrength,
            wristRoll: st.rollStrength
          },
          modules: st.modules
        };
      },
      on: function (ev, fn) {
        if (!listeners[ev]) listeners[ev] = [];
        listeners[ev].push(fn);
      },
      destroy: function () {
        destroyed = true;
        cancelAnimationFrame(rafId);
        window.removeEventListener("resize", onResize);
      }
    };
  }

  return {
    create: create,
    PALETTES: PALETTES,
    analyzeImageOptics: analyzeImageOptics
  };
});
