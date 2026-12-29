/**
 * LivingStage3D — Zero-Dependency WebGL2 3D Multi-Plane Living Stage Engine
 * Powers true 3D walkable mirror-wet wooden piers, physical storm lake / canal water,
 * Z-layered chroma-keyed foliage boughs, subdivided wind-billowing calligraphy cloth,
 * gliding Wupeng boat with Kelvin bow wake, and roof-occluded 3D volumetric rain.
 *
 * Designed to share the host WebGL2RenderingContext seamlessly with LivingScene.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.LivingStage3D = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var MAX_STAGE_LAMPS = 8;
  var MAX_STAGE_RIPPLES = 12;

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }
  function lerp(a, b, t) {
    return a + (b - a) * t;
  }
  function smoothstep(e0, e1, x) {
    var t = clamp((x - e0) / (e1 - e0 || 1), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function loadImg(src) {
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
      img.onerror = function (e) { reject(e || new Error("Stage3D load failed: " + src)); };
      img.src = src;
    });
  }

  /* -------------------------------------------------------------------------
     Minimal 4x4 Column-Major Matrix & Ray Math
     ------------------------------------------------------------------------- */
  function mat4Perspective(out, fovyRad, aspect, near, far) {
    var f = 1.0 / Math.tan(fovyRad * 0.5);
    var nf = 1.0 / (near - far);
    out[0] = f / aspect; out[1] = 0; out[2] = 0; out[3] = 0;
    out[4] = 0; out[5] = f; out[6] = 0; out[7] = 0;
    out[8] = 0; out[9] = 0; out[10] = (far + near) * nf; out[11] = -1;
    out[12] = 0; out[13] = 0; out[14] = (2 * far * near) * nf; out[15] = 0;
    return out;
  }

  function mat4LookDir(out, eyeX, eyeY, eyeZ, yaw, pitch, roll) {
    // Camera forward along -Z when yaw=0, pitch=0; positive yaw turns right
    var cy = Math.cos(yaw), sy = Math.sin(yaw);
    var cp = Math.cos(pitch), sp = Math.sin(pitch);
    var fx = sy * cp;
    var fy = sp;
    var fz = -cy * cp;

    // Right = normalize(cross(f, worldUp))
    var rx = cy;
    var ry = 0;
    var rz = sy;

    // Up = cross(r, f)
    var ux = ry * fz - rz * fy;
    var uy = rz * fx - rx * fz;
    var uz = rx * fy - ry * fx;

    if (Math.abs(roll) > 1e-5) {
      var cr = Math.cos(roll), sr = Math.sin(roll);
      var nrx = rx * cr + ux * sr;
      var nry = ry * cr + uy * sr;
      var nrz = rz * cr + uz * sr;
      ux = ux * cr - rx * sr;
      uy = uy * cr - ry * sr;
      uz = uz * cr - rz * sr;
      rx = nrx; ry = nry; rz = nrz;
    }

    out[0] = rx;  out[1] = ux;  out[2] = -fx;  out[3] = 0;
    out[4] = ry;  out[5] = uy;  out[6] = -fy;  out[7] = 0;
    out[8] = rz;  out[9] = uz;  out[10] = -fz; out[11] = 0;
    out[12] = -(rx * eyeX + ry * eyeY + rz * eyeZ);
    out[13] = -(ux * eyeX + uy * eyeY + uz * eyeZ);
    out[14] = (fx * eyeX + fy * eyeY + fz * eyeZ);
    out[15] = 1;
    return out;
  }

  function mat4Mul(out, a, b) {
    for (var c = 0; c < 4; c++) {
      var b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
      out[c * 4]     = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
      out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
      out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
      out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
    }
    return out;
  }

  function projectWorld(vp, wx, wy, wz, viewW, viewH) {
    var cx = vp[0] * wx + vp[4] * wy + vp[8] * wz + vp[12];
    var cy = vp[1] * wx + vp[5] * wy + vp[9] * wz + vp[13];
    var cz = vp[2] * wx + vp[6] * wy + vp[10] * wz + vp[14];
    var cw = vp[3] * wx + vp[7] * wy + vp[11] * wz + vp[15];
    if (cw <= 0.05) return { x: -9999, y: -9999, inView: false, w: cw };
    var ndcX = cx / cw;
    var ndcY = cy / cw;
    var sx = (ndcX * 0.5 + 0.5) * viewW;
    var sy = (0.5 - ndcY * 0.5) * viewH;
    var inView = cz / cw > -1.02 && cz / cw < 1.02 && ndcX > -0.96 && ndcX < 0.96 && ndcY > -0.94 && ndcY < 0.94;
    return { x: sx, y: sy, inView: inView, w: cw };
  }

  function screenRay(ndcX, ndcY, fovyRad, aspect, yaw, pitch) {
    var tanHalf = Math.tan(fovyRad * 0.5);
    var vx = ndcX * aspect * tanHalf;
    var vy = ndcY * tanHalf;
    var vz = -1.0;

    var cy = Math.cos(yaw), sy = Math.sin(yaw);
    var cp = Math.cos(pitch), sp = Math.sin(pitch);
    var fx = sy * cp, fy = sp, fz = -cy * cp;
    var rx = cy, ry = 0, rz = sy;
    var ux = ry * fz - rz * fy, uy = rz * fx - rx * fz, uz = rx * fy - ry * fx;

    var dx = rx * vx + ux * vy - fx * vz;
    var dy = ry * vx + uy * vy - fy * vz;
    var dz = rz * vx + uz * vy - fz * vz;
    var len = Math.hypot(dx, dy, dz) || 1;
    return { x: dx / len, y: dy / len, z: dz / len };
  }

  /* -------------------------------------------------------------------------
     GLSL Shaders (WebGL2 #version 300 es)
     ------------------------------------------------------------------------- */

  // 1. Curved Horizon Panorama Backdrop + Drifting Valley Mist + Bank Lamp Glow
  var PANO_VS = [
    "#version 300 es",
    "precision highp float;",
    "precision highp int;",
    "layout(location=0) in vec3 aPos;",
    "layout(location=1) in vec2 aUV;",
    "uniform mat4 uVP;",
    "out vec2 vUV;",
    "out vec3 vWorldPos;",
    "void main() {",
    "  vUV = aUV;",
    "  vWorldPos = aPos;",
    "  gl_Position = uVP * vec4(aPos, 1.0);",
    "}"
  ].join("\n");

  var PANO_FS = [
    "#version 300 es",
    "precision highp float;",
    "precision highp int;",
    "in vec2 vUV;",
    "in vec3 vWorldPos;",
    "out vec4 outColor;",
    "uniform sampler2D uTex;",
    "uniform float uTime;",
    "uniform float uHorizonV;",
    "uniform vec3 uSkyGrade;",
    "uniform vec3 uMistCol;",
    "uniform float uMistAmt;",
    "uniform float uExposure;",
    "uniform float uNightDark;",
    "uniform float uLampAuto;",
    "uniform int uLampCount;",
    "uniform vec4 uLampWorld[8];", // xyz = worldPos, w = intensity * radius
    "uniform vec2 uLampPanoUV[8];", // xy = uv on panorama if > 0
    "",
    "float hash21(vec2 p) {",
    "  p = fract(p * vec2(123.34, 456.21));",
    "  p += dot(p, p + 45.32);",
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
    "void main() {",
    "  vec2 uv = clamp(vUV, vec2(0.002), vec2(0.998));",
    "  vec3 col = texture(uTex, uv).rgb;",
    "  col *= uSkyGrade * uExposure;",
    "  col *= (1.0 - uNightDark * 0.72);",
    "",
    "  // Drifting valley rain-mist ribbons near shoreline / ancient roofs",
    "  float band1 = exp(-pow((uv.y - (uHorizonV - 0.075)) / 0.095, 2.0));",
    "  float band2 = exp(-pow((uv.y - (uHorizonV - 0.175)) / 0.130, 2.0));",
    "  float n1 = fbm(vec2(uv.x * 5.2 - uTime * 0.018, uv.y * 8.5 + 1.7));",
    "  float n2 = fbm(vec2(uv.x * 3.4 + uTime * 0.011 + 4.1, uv.y * 6.0));",
    "  float mist = (band1 * smoothstep(0.34, 0.84, n1) * 0.44 + band2 * smoothstep(0.38, 0.88, n2) * 0.30) * uMistAmt;",
    "  col = mix(col, uMistCol * (0.88 + 0.14 * uExposure) * (1.0 - uNightDark * 0.58), clamp(mist, 0.0, 0.68));",
    "",
    "  // Distant bank / bridge warm paper-lantern glow on panorama",
    "  for (int i = 0; i < 8; i++) {",
    "    if (i >= uLampCount) break;",
    "    vec2 luv = uLampPanoUV[i];",
    "    float pwr = uLampWorld[i].w * (0.65 + 0.55 * uLampAuto);",
    "    if (luv.x > 0.0 && pwr > 0.001) {",
    "      vec2 d = (uv - luv) * vec2(1.78, 1.0);",
    "      float r2 = dot(d, d);",
    "      float core = exp(-r2 / 0.00055) * 1.15;",
    "      float halo = exp(-r2 / 0.0075) * 0.42;",
    "      col += vec3(1.00, 0.64, 0.24) * (core + halo) * pwr;",
    "    }",
    "  }",
    "  outColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  // 2. True 3D Storm Lake & Canal Physical Water Plane (y = 0)
  var WATER_VS = [
    "#version 300 es",
    "precision highp float;",
    "precision highp int;",
    "layout(location=0) in vec3 aPos;",
    "uniform mat4 uVP;",
    "out vec3 vWorldPos;",
    "void main() {",
    "  vWorldPos = aPos;",
    "  gl_Position = uVP * vec4(aPos, 1.0);",
    "}"
  ].join("\n");

  var WATER_FS = [
    "#version 300 es",
    "precision highp float;",
    "precision highp int;",
    "in vec3 vWorldPos;",
    "out vec4 outColor;",
    "",
    "uniform sampler2D uPanoTex;",
    "uniform vec3 uCamPos;",
    "uniform float uTime;",
    "uniform float uPanoRadius;",
    "uniform float uPanoCenterZ;",
    "uniform float uPanoHalfAng;",
    "uniform float uPanoTopY;",
    "uniform float uHorizonV;",
    "uniform int uSceneKind;", // 0 = forest_pier (v7), 1 = canal_eave (v2)
    "",
    "uniform vec3 uDeepWaterCol;",
    "uniform vec3 uSkyGrade;",
    "uniform vec3 uMistCol;",
    "uniform float uMistAmt;",
    "uniform float uExposure;",
    "uniform float uNightDark;",
    "uniform float uRainAmt;",
    "uniform float uWindAmt;",
    "uniform float uRippleAmt;",
    "uniform float uLampAuto;",
    "",
    "uniform int uLampCount;",
    "uniform vec4 uLampWorld[8];", // xyz = worldPos, w = state * strength
    "uniform int uRippleCount;",
    "uniform vec4 uRipples[12];",  // x = worldX, y = worldZ, z = age, w = strength
    "uniform vec4 uBoatState;",    // x = boatX, y = boatZ, z = boatHalfLen, w = active(1/0)
    "",
    "vec2 hash22(vec2 p) {",
    "  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));",
    "  p3 += dot(p3, p3.yzx + 33.33);",
    "  return fract((p3.xx + p3.yz) * p3.zy);",
    "}",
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
    "  for (int i = 0; i < 4; i++) { s += a * vnoise(p); p *= 2.04; a *= 0.5; }",
    "  return s;",
    "}",
    "",
    "// World-space cellular raindrop expanding ring slope + splash crown flash (razor-thin capillary rings)",
    "vec3 rainRingLayer(vec2 xz, float scale, float t, float seedOff, float distFade) {",
    "  if (distFade <= 0.001) return vec3(0.0);",
    "  vec2 p = xz * scale;",
    "  vec2 cell = floor(p);",
    "  vec2 slope = vec2(0.0);",
    "  float crown = 0.0;",
    "  for (int j = -1; j <= 1; j++) {",
    "    for (int i = -1; i <= 1; i++) {",
    "      vec2 cid = cell + vec2(float(i), float(j));",
    "      vec2 rnd = hash22(cid + seedOff);",
    "      float life = fract(t * (0.72 + 0.36 * rnd.x) + rnd.y * 7.13);",
    "      vec2 center = cid + 0.18 + 0.64 * hash22(cid + seedOff + 19.7);",
    "      vec2 diff = p - center;",
    "      float r = length(diff);",
    "      float radius = life * 1.12;",
    "      float band = abs(r - radius);",
    "      if (band < 0.17 && r > 0.002) {",
    "        float env = exp(-band * 26.0) * pow(1.0 - life, 1.35) * smoothstep(0.0, 0.05, life);",
    "        float osc = cos((r - radius) * 48.0);",
    "        slope += (diff / r) * (osc * env);",
    "      }",
    "      if (life < 0.07 && r < 0.09) {",
    "        crown += (1.0 - life / 0.07) * exp(-r * r * 480.0);",
    "      }",
    "    }",
    "  }",
    "  return vec3(slope * distFade, crown * distFade);",
    "}",
    "",
    "vec2 samplePanoDir(vec3 orig, vec3 dir) {",
    "  // Intersect reflected ray with panorama cylinder centered at (0, *, uPanoCenterZ), R = uPanoRadius",
    "  vec2 oc = vec2(orig.x, orig.z - uPanoCenterZ);",
    "  vec2 d2 = vec2(dir.x, dir.z);",
    "  float a = max(1e-5, dot(d2, d2));",
    "  float b = dot(oc, d2);",
    "  float c = dot(oc, oc) - uPanoRadius * uPanoRadius;",
    "  float disc = max(0.0, b * b - a * c);",
    "  float t = (-b + sqrt(disc)) / a;",
    "  vec3 hit = orig + dir * max(0.1, t);",
    "  float ang = atan(hit.x, -(hit.z - uPanoCenterZ));",
    "  float u = 0.5 + ang / (2.0 * uPanoHalfAng);",
    "  float v = uHorizonV - (hit.y / max(1.0, uPanoTopY)) * uHorizonV;",
    "  return clamp(vec2(u, v), vec2(0.003), vec2(0.997));",
    "}",
    "",
    "void main() {",
    "  vec2 xz = vWorldPos.xz;",
    "  float camDist = length(vWorldPos - uCamPos);",
    "  vec3 V = normalize(vWorldPos - uCamPos);", // eye -> water
    "",
    "  // 1. Organic non-periodic FBM capillary surface micro-undulation (eliminates regular sine stripes!)",
    "  float wAmp = (0.0075 + 0.011 * uWindAmt) * (0.45 + 0.55 * uRippleAmt);",
    "  vec2 windDir = normalize(vec2(0.42, -0.91));",
    "  vec2 wp1 = xz * vec2(1.45, 2.10) - windDir * (uTime * 0.75);",
    "  vec2 wp2 = xz * vec2(3.10, 4.30) + vec2(uTime * 0.48, -uTime * 0.62);",
    "  float h0 = fbm(wp1) * 0.65 + vnoise(wp2) * 0.35;",
    "  float hx = fbm(wp1 + vec2(0.06, 0.0)) * 0.65 + vnoise(wp2 + vec2(0.06, 0.0)) * 0.35;",
    "  float hzN = fbm(wp1 + vec2(0.0, 0.06)) * 0.65 + vnoise(wp2 + vec2(0.0, 0.06)) * 0.35;",
    "  vec2 grad = vec2(hx - h0, hzN - h0) * (12.0 * wAmp);",
    "",
    "  // 2. v7 Signature: Traveling Wind-Driven Rain Squall Sheets ('沸腾发白的鱼鳞暴雨风阵')",
    "  float gustNoise = fbm(xz * 0.13 - windDir * (uTime * (0.58 + 0.45 * uWindAmt)));",
    "  float detailChop = vnoise(xz * vec2(7.2, 11.4) - windDir * (uTime * 5.6));",
    "  float squall = smoothstep(0.45, 0.79, gustNoise) * (0.45 + 0.55 * uWindAmt) * max(uRainAmt, uWindAmt * 0.55);",
    "  grad += (vec2(detailChop - 0.5, fract(detailChop * 7.3) - 0.5)) * (0.095 * squall);",
    "",
    "  // 3. True 3D World-Meter Photographic Raindrop Capillary Rings + White Impact Crowns",
    "  float nearFade = 1.0 - smoothstep(2.5, 13.5, camDist);",
    "  float midFade  = 1.0 - smoothstep(6.0, 25.0, camDist);",
    "  vec3 rNear = rainRingLayer(xz, 4.10, uTime, 0.0, nearFade * uRainAmt);",
    "  vec3 rMid  = rainRingLayer(xz, 1.95, uTime * 0.92, 37.2, midFade * uRainAmt);",
    "  grad += (rNear.xy * 0.030 + rMid.xy * 0.022) * uRippleAmt;",
    "  float splashCrowns = (rNear.z * 0.90 + rMid.z * 0.50) * uRainAmt;",
    "",
    "  // 4. Interactive Pointer Water Ripples in World (hitX, hitZ) Meters",
    "  for (int i = 0; i < 12; i++) {",
    "    if (i >= uRippleCount) break;",
    "    vec4 rp = uRipples[i];",
    "    vec2 d = xz - rp.xy;",
    "    float r = length(d);",
    "    float front = rp.z * 2.45;",
    "    float band = abs(r - front);",
    "    if (band < 0.85 && r > 0.01) {",
    "      float env = exp(-band * 4.2) * exp(-rp.z * 1.25) * rp.w;",
    "      float wave = sin((r - front) * 16.5);",
    "      grad += (d / r) * (wave * env * 0.14);",
    "    }",
    "  }",
    "",
    "  // 5. Moving Wupeng Boat 3D Kelvin V-Wake & Hull Shadow (canal_eave)",
    "  float boatShadow = 0.0;",
    "  if (uBoatState.w > 0.5) {",
    "    vec2 bd = xz - uBoatState.xy;",
    "    // Boat moves toward +X / +Z slightly along canal; local coords (along=-Z/+Z)",
    "    float hullEll = length(vec2(bd.x / 1.95, bd.y / 0.68));",
    "    boatShadow = smoothstep(1.35, 0.42, hullEll);",
    "    // Kelvin V-wake trailing behind stern (bd.x > 0)",
    "    float sternX = bd.x - 0.6;",
    "    if (sternX > -0.5 && sternX < 9.5) {",
    "      float wakeW = 0.28 + max(0.0, sternX) * 0.34;",
    "      float wakeBand = abs(abs(bd.y) - wakeW);",
    "      if (wakeBand < 0.75) {",
    "        float wEnv = exp(-wakeBand * 4.6) * exp(-max(0.0, sternX) * 0.24) * smoothstep(-0.5, 0.4, sternX);",
    "        float sgn = bd.y >= 0.0 ? 1.0 : -1.0;",
    "        grad.y += sgn * sin((abs(bd.y) - wakeW) * 15.0 - uTime * 3.5) * wEnv * 0.085;",
    "      }",
    "    }",
    "  }",
    "",
    "  vec3 N = normalize(vec3(-grad.x, 1.0, -grad.y));",
    "  vec3 R = reflect(V, N);",
    "  R.y = max(0.008, R.y);", // keep reflection above waterline
    "",
    "  vec2 reflUV = samplePanoDir(vWorldPos, R);",
    "  vec3 reflCol = texture(uPanoTex, reflUV).rgb * uSkyGrade * uExposure * (1.0 - uNightDark * 0.70);",
    "",
    "  // Schlick Fresnel: steep near look -> deep ink-emerald abyss (#030E08); grazing far look -> glowing silver sky mirror!",
    "  float cosTheta = clamp(dot(-V, N), 0.0, 1.0);",
    "  float fresnel = 0.05 + 0.93 * pow(1.0 - cosTheta, 3.85);",
    "  if (uSceneKind == 0) {",
    "    // Boost v7 center-lake silver-cyan sky reflection contrast against ink-emerald shore shadow",
    "    float centerGlow = exp(-pow(vWorldPos.x / 8.5, 2.0)) * smoothstep(2.5, 14.0, -vWorldPos.z);",
    "    fresnel = clamp(fresnel + centerGlow * 0.16, 0.04, 0.96);",
    "  }",
    "",
    "  vec3 deep = uDeepWaterCol * uExposure * (1.0 - uNightDark * 0.62);",
    "  vec3 col = mix(deep, reflCol, fresnel);",
    "",
    "  // Pier / Pavilion under-deck contact shadow & dark piling reflection",
    "  if (uSceneKind == 0) {",
    "    float halfW = (vWorldPos.z < -4.35 && vWorldPos.z > -7.75) ? 1.26 : 0.84;",
    "    if (vWorldPos.z < 1.9 && vWorldPos.z > -7.85) {",
    "      float underPier = smoothstep(halfW + 0.55, halfW - 0.10, abs(vWorldPos.x));",
    "      col *= (1.0 - underPier * 0.68);",
    "    }",
    "  } else {",
    "    if (vWorldPos.z > -2.75) {",
    "      float nearEdge = smoothstep(-2.75, -1.95, vWorldPos.z);",
    "      col *= (1.0 - nearEdge * 0.62);",
    "    }",
    "    col *= (1.0 - boatShadow * 0.58);",
    "  }",
    "",
    "  // Squall silver-white surface shimmer + raindrop splash crowns",
    "  float fishScale = smoothstep(0.46, 0.82, detailChop) * squall;",
    "  vec3 rainSilver = mix(vec3(0.62, 0.72, 0.71), uMistCol, 0.4) * uExposure * (1.0 - uNightDark * 0.55);",
    "  col += rainSilver * (fishScale * 0.24 + squall * 0.075 + splashCrowns * 0.34);",
    "",
    "  // 3D Warm Lantern Wave-Perturbed Golden Reflection Trails",
    "  for (int i = 0; i < 8; i++) {",
    "    if (i >= uLampCount) break;",
    "    vec4 lw = uLampWorld[i];",
    "    float pwr = lw.w * (0.62 + 0.58 * uLampAuto);",
    "    if (pwr <= 0.002) continue;",
    "    vec3 L = normalize(lw.xyz - vWorldPos);",
    "    vec3 H = normalize(L - V);",
    "    float ndh = max(0.0, dot(N, H));",
    "    float distL = length(lw.xz - xz);",
    "    float specTight = pow(ndh, 95.0) * 1.65;",
    "    float specWide  = pow(ndh, 16.0) * 0.24;",
    "    float atten = 1.0 / (1.0 + distL * 0.11 + distL * distL * 0.006);",
    "    col += vec3(1.00, 0.62, 0.22) * (specTight + specWide) * pwr * atten;",
    "  }",
    "",
    "  // Distance atmospheric rain-mist horizon fusion so z=-45m blends 100% seamlessly into curved panorama",
    "  float farFog = smoothstep(18.0, 43.5, camDist) * (0.55 + 0.45 * uMistAmt);",
    "  vec2 directUV = samplePanoDir(uCamPos, V);",
    "  vec3 horizonPano = texture(uPanoTex, directUV).rgb * uSkyGrade * uExposure * (1.0 - uNightDark * 0.72);",
    "  col = mix(col, horizonPano, clamp(farFog, 0.0, 1.0));",
    "  float edgeAlpha = 1.0 - smoothstep(42.5, 45.8, length(vec2(vWorldPos.x, vWorldPos.z - uPanoCenterZ)));",
    "  outColor = vec4(col, clamp(edgeAlpha, 0.0, 1.0));",
    "}"
  ].join("\n");

  // 3. True 3D Wet Cedar Pier / Waterside Pavilion / Pillars / Eave / Hazard Stripes
  var TIMBER_VS = [
    "#version 300 es",
    "precision highp float;",
    "precision highp int;",
    "layout(location=0) in vec3 aPos;",
    "layout(location=1) in vec3 aNormal;",
    "layout(location=2) in vec2 aUV;",
    "layout(location=3) in vec4 aMeta;", // x = matKind (0=plankDeck, 1=darkPost/Eave, 2=hazardStripe, 3=warmLanternBody), yzw = baseTint
    "uniform mat4 uVP;",
    "out vec3 vWorldPos;",
    "out vec3 vNormal;",
    "out vec2 vUV;",
    "out vec4 vMeta;",
    "void main() {",
    "  vWorldPos = aPos;",
    "  vNormal = aNormal;",
    "  vUV = aUV;",
    "  vMeta = aMeta;",
    "  gl_Position = uVP * vec4(aPos, 1.0);",
    "}"
  ].join("\n");

  var TIMBER_FS = [
    "#version 300 es",
    "precision highp float;",
    "precision highp int;",
    "in vec3 vWorldPos;",
    "in vec3 vNormal;",
    "in vec2 vUV;",
    "in vec4 vMeta;",
    "out vec4 outColor;",
    "",
    "uniform sampler2D uWoodTex;",
    "uniform sampler2D uPanoTex;",
    "uniform vec3 uCamPos;",
    "uniform float uTime;",
    "uniform float uPanoRadius;",
    "uniform float uPanoCenterZ;",
    "uniform float uPanoHalfAng;",
    "uniform float uPanoTopY;",
    "uniform float uHorizonV;",
    "uniform vec3 uSkyGrade;",
    "uniform float uExposure;",
    "uniform float uNightDark;",
    "uniform float uRainAmt;",
    "uniform float uLampAuto;",
    "uniform int uLampCount;",
    "uniform vec4 uLampWorld[8];",
    "",
    "vec2 hash22(vec2 p) {",
    "  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));",
    "  p3 += dot(p3, p3.yzx + 33.33);",
    "  return fract((p3.xx + p3.yz) * p3.zy);",
    "}",
    "vec2 samplePanoDir(vec3 orig, vec3 dir) {",
    "  vec2 oc = vec2(orig.x, orig.z - uPanoCenterZ);",
    "  vec2 d2 = vec2(dir.x, dir.z);",
    "  float a = max(1e-5, dot(d2, d2));",
    "  float b = dot(oc, d2);",
    "  float c = dot(oc, oc) - uPanoRadius * uPanoRadius;",
    "  float disc = max(0.0, b * b - a * c);",
    "  float t = (-b + sqrt(disc)) / a;",
    "  vec3 hit = orig + dir * max(0.1, t);",
    "  float ang = atan(hit.x, -(hit.z - uPanoCenterZ));",
    "  float u = 0.5 + ang / (2.0 * uPanoHalfAng);",
    "  float v = uHorizonV - (hit.y / max(1.0, uPanoTopY)) * uHorizonV;",
    "  return clamp(vec2(u, v), vec2(0.003), vec2(0.997));",
    "}",
    "",
    "void main() {",
    "  float kind = vMeta.x;",
    "  vec3 N = normalize(vNormal);",
    "  vec3 V = normalize(vWorldPos - uCamPos);",
    "",
    "  // Kind 3: Warm glowing mulberry-paper / glass storm lantern body",
    "  if (kind > 2.5) {",
    "    float lit = vMeta.y;", // dynamically modulated via uLampWorld[0]
    "    float lampPwr = (uLampCount > 0 ? uLampWorld[0].w : 0.0) * (0.68 + 0.45 * uLampAuto);",
    "    vec3 unlitPaper = vec3(0.20, 0.19, 0.17) * uExposure * (1.0 - uNightDark * 0.5);",
    "    float rib = 0.88 + 0.12 * sin(vUV.y * 28.0);",
    "    vec3 warmGlow = vec3(1.05, 0.72, 0.32) * rib * (0.75 + 0.55 * lampPwr);",
    "    vec3 c = mix(unlitPaper * rib, warmGlow, clamp(lampPwr, 0.0, 1.0));",
    "    outColor = vec4(c, 1.0);",
    "    return;",
    "  }",
    "",
    "  vec4 woodSample = texture(uWoodTex, vUV);",
    "  vec3 baseCol = woodSample.rgb * vMeta.yzw;",
    "  float puddle = clamp((woodSample.a - 0.25) / 0.72, 0.0, 1.0);",
    "",
    "  // Kind 2: v7 Weathered yellow-black step hazard stripes on wet boardwalk threshold",
    "  if (kind > 1.5 && kind < 2.5) {",
    "    float diag = fract((vWorldPos.x * 5.5 + vWorldPos.z * 5.5));",
    "    float yellowBand = smoothstep(0.44, 0.48, diag) * (1.0 - smoothstep(0.92, 0.96, diag));",
    "    float wear = smoothstep(0.22, 0.75, puddle);",
    "    vec3 paintCol = mix(vec3(0.05, 0.06, 0.05), vec3(0.76, 0.64, 0.11), yellowBand);",
    "    baseCol = mix(paintCol, baseCol, wear * 0.38);",
    "  }",
    "",
    "  // Plank grooves & per-plank variation on horizontal wooden deck (kind == 0)",
    "  float groove = 1.0;",
    "  if (kind < 0.5 && N.y > 0.7) {",
    "    float plankCoord = vWorldPos.z / 0.215;",
    "    float pid = floor(plankCoord);",
    "    float pf = fract(plankCoord);",
    "    groove = smoothstep(0.0, 0.065, pf) * smoothstep(1.0, 0.935, pf);",
    "    float plankVar = 0.86 + 0.28 * fract(sin(pid * 91.7) * 43758.5);",
    "    baseCol *= plankVar * (0.22 + 0.78 * groove);",
    "  }",
    "",
    "  baseCol *= uSkyGrade * uExposure * (1.0 - uNightDark * 0.68);",
    "  // Directional overcast top sky bounce",
    "  float skyLight = 0.42 + 0.58 * clamp(N.y * 0.5 + 0.5, 0.0, 1.0);",
    "  vec3 col = baseCol * skyLight;",
    "",
    "  // Standing rainwater puddle mirror reflection on upward-facing planks (high-contrast v7 wet wood mirror!)",
    "  if (N.y > 0.75) {",
    "    col *= 0.66;", // rain-darkened wet cedar fibers around mirror puddles
    "    float centerPool = 1.0 - smoothstep(0.15, 1.05, abs(vWorldPos.x));",
    "    float wetFilm = clamp((puddle * 0.82 + centerPool * 0.28) * (0.55 + 0.45 * uRainAmt), 0.08, 0.97) * groove;",
    "    vec2 p = vWorldPos.xz * 4.2;",
    "    vec2 cid = floor(p);",
    "    vec2 rnd = hash22(cid);",
    "    float life = fract(uTime * (0.85 + 0.3 * rnd.x) + rnd.y * 5.7);",
    "    vec2 diff = p - (cid + 0.25 + 0.5 * rnd);",
    "    float r = length(diff);",
    "    vec2 pGrad = vec2(0.0);",
    "    float splash = 0.0;",
    "    if (abs(r - life * 0.95) < 0.18 && r > 0.002) {",
    "      float env = exp(-abs(r - life * 0.95) * 24.0) * (1.0 - life) * uRainAmt;",
    "      pGrad = (diff / r) * cos((r - life * 0.95) * 40.0) * env * 0.032;",
    "    }",
    "    if (life < 0.07 && r < 0.09) splash = (1.0 - life / 0.07) * exp(-r * r * 420.0) * uRainAmt;",
    "",
    "    vec3 Nw = normalize(vec3(-pGrad.x, 1.0, -pGrad.y));",
    "    vec3 R = reflect(V, Nw);",
    "    R.y = max(0.035, R.y);",
    "    vec2 ruv = samplePanoDir(vWorldPos, R);",
    "    vec3 skyMirror = texture(uPanoTex, ruv).rgb * uSkyGrade * uExposure * (1.0 - uNightDark * 0.65);",
    "    float cosT = clamp(dot(-V, Nw), 0.0, 1.0);",
    "    float fres = (0.14 + 0.86 * pow(1.0 - cosT, 2.75)) * wetFilm;",
    "    col = mix(col, skyMirror * 1.14, clamp(fres, 0.0, 0.92));",
    "    col += vec3(0.70, 0.78, 0.77) * splash * 0.28 * uExposure;",
    "  } else if (kind < 1.5) {",
    "    // Wet vertical rim sheen on wooden stakes & pavilion pillars (keep overhead ceiling ink-dark!)",
    "    float isSide = 1.0 - abs(N.y);",
    "    float rim = pow(1.0 - clamp(abs(dot(-V, N)), 0.0, 1.0), 3.4) * isSide;",
    "    col += vec3(0.16, 0.22, 0.21) * rim * (0.30 + 0.40 * uRainAmt) * uExposure * (1.0 - uNightDark * 0.6);",
    "  }",
    "",
    "  // 3D Warm Point-Light Illumination on Wet Wood Planks & Pillars (keep dark roof ceiling moody!)",
    "  float ceilingMask = N.y < -0.5 ? 0.16 : 1.0;",
    "  for (int i = 0; i < 8; i++) {",
    "    if (i >= uLampCount) break;",
    "    vec4 lw = uLampWorld[i];",
    "    float pwr = lw.w * (0.58 + 0.55 * uLampAuto) * ceilingMask;",
    "    if (pwr <= 0.002) continue;",
    "    vec3 toL = lw.xyz - vWorldPos;",
    "    float dist = length(toL);",
    "    vec3 L = toL / max(0.001, dist);",
    "    float ndl = max(0.0, dot(N, L)) * 0.78 + 0.22;",
    "    float atten = 1.0 / (1.0 + dist * 0.55 + dist * dist * 0.24);",
    "    vec3 H = normalize(L - V);",
    "    float spec = pow(max(0.0, dot(N, H)), 32.0) * (0.35 + 0.65 * puddle);",
    "    col += vec3(1.00, 0.62, 0.20) * (ndl * 0.48 + spec * 0.92) * pwr * atten;",
    "  }",
    "",
    "  outColor = vec4(col, 1.0);",
    "}"
  ].join("\n");

  // 4. Multi-Z Chroma-Keyed Foliage Boughs, Wind-Billowing 3D Calligraphy Cloths & Gliding Wupeng Boat
  var SPRITE_VS = [
    "#version 300 es",
    "precision highp float;",
    "precision highp int;",
    "layout(location=0) in vec3 aPos;",
    "layout(location=1) in vec2 aUV;",
    "layout(location=2) in vec3 aNormal;",
    "uniform mat4 uVP;",
    "uniform float uTime;",
    "uniform float uWindAmt;",
    "uniform float uRainAmt;",
    "uniform int uSpriteKind;", // 0 = overhanging foliage, 1 = 3D wind cloth banner, 2 = Wupeng boat
    "uniform float uPhase;",
    "out vec2 vUV;",
    "out vec3 vWorldPos;",
    "out vec3 vNormal;",
    "void main() {",
    "  vec3 p = aPos;",
    "  vec3 n = aNormal;",
    "  if (uSpriteKind == 0) {",
    "    // Anchored at top/corners; hanging leaf tips sway in gusts + tremble under raindrop hits",
    "    float hang = smoothstep(0.04, 0.65, aUV.y);",
    "    float gust = sin(uTime * 1.15 + p.x * 0.85 + uPhase) * 0.65 + sin(uTime * 2.35 + p.z * 0.7 + uPhase * 1.7) * 0.35;",
    "    float tremble = sin(uTime * 17.5 + p.x * 9.0 + aUV.y * 12.0 + uPhase) * 0.006 * uRainAmt;",
    "    p.x += gust * 0.048 * hang * (0.4 + 0.8 * uWindAmt) + tremble * hang;",
    "    p.y += (cos(uTime * 1.6 + p.x * 1.3 + uPhase) * 0.016 * (0.4 + 0.7 * uWindAmt) - abs(tremble) * 0.8) * hang;",
    "    p.z += sin(uTime * 1.35 + uPhase) * 0.032 * hang * uWindAmt;",
    "  } else if (uSpriteKind == 1) {",
    "    // Subdivided 3D Ramie-Linen Calligraphy Cloth Banner pinned at top wooden rod (aUV.y == 0)",
    "    float free = pow(clamp(aUV.y, 0.0, 1.0), 1.25);",
    "    float wave1 = sin(uTime * 1.85 - aUV.y * 4.4 + uPhase);",
    "    float wave2 = sin(uTime * 3.25 - aUV.y * 7.8 + aUV.x * 2.6 + uPhase * 1.4) * 0.42;",
    "    float billow = (0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * 0.72 + uPhase))) * (0.38 + 0.75 * uWindAmt);",
    "    float disp = (wave1 + wave2) * 0.085 * free * billow + 0.045 * free * billow;",
    "    p += n * disp;",
    "    p.x += sin(uTime * 1.42 - aUV.y * 3.1 + uPhase) * 0.032 * free * billow;",
    "    // Perturb cloth normal for silky wet-linen shading",
    "    float dWave = cos(uTime * 1.85 - aUV.y * 4.4 + uPhase) * (-4.4) * 0.085 * free * billow;",
    "    n = normalize(n + vec3(0.0, -dWave * 0.35, dWave * 0.25));",
    "  }",
    "  vUV = aUV;",
    "  vWorldPos = p;",
    "  vNormal = n;",
    "  gl_Position = uVP * vec4(p, 1.0);",
    "}"
  ].join("\n");

  var SPRITE_FS = [
    "#version 300 es",
    "precision highp float;",
    "precision highp int;",
    "in vec2 vUV;",
    "in vec3 vWorldPos;",
    "in vec3 vNormal;",
    "out vec4 outColor;",
    "",
    "uniform sampler2D uTex;",
    "uniform vec3 uCamPos;",
    "uniform int uSpriteKind;",
    "uniform vec3 uSkyGrade;",
    "uniform vec3 uMistCol;",
    "uniform float uMistAmt;",
    "uniform float uExposure;",
    "uniform float uNightDark;",
    "uniform float uLampAuto;",
    "uniform float uBoatLampState;",
    "uniform int uLampCount;",
    "uniform vec4 uLampWorld[8];",
    "uniform float uOpacity;",
    "",
    "void main() {",
    "  vec4 texel = texture(uTex, vUV);",
    "  if (texel.a < 0.025) discard;",
    "  vec3 col = texel.rgb;",
    "",
    "  if (uSpriteKind == 2) {",
    "    // Wupeng boat: modulate bow oil lantern at local UV ~(0.463, 0.365)",
    "    vec2 dLamp = (vUV - vec2(0.463, 0.365)) * vec2(2.88, 1.0);",
    "    float r2 = dot(dLamp, dLamp);",
    "    float lampZone = exp(-r2 / 0.0042);",
    "    // Darken baked lantern when user extinguishes it, or add warm halo when lit!",
    "    col *= mix(1.0, mix(0.18, 1.0, uBoatLampState), lampZone);",
    "    col *= uSkyGrade * uExposure * (1.0 - uNightDark * 0.66);",
    "    float pwr = uBoatLampState * (0.68 + 0.55 * uLampAuto);",
    "    col += vec3(1.00, 0.64, 0.22) * (exp(-r2 / 0.0018) * 0.85 + exp(-r2 / 0.018) * 0.22) * pwr;",
    "  } else {",
    "    col *= uSkyGrade * uExposure * (1.0 - uNightDark * 0.68);",
    "    if (uSpriteKind == 1) {",
    "      // Wet linen cloth shading + translucent misty canal backlight",
    "      vec3 N = normalize(vNormal);",
    "      float wrap = 0.72 + 0.28 * abs(N.z);",
    "      col *= wrap;",
    "    }",
    "  }",
    "",
    "  // 3D Warm Point-Light Illumination on nearby cloth banners & overhanging leaves",
    "  for (int i = 0; i < 8; i++) {",
    "    if (i >= uLampCount) break;",
    "    vec4 lw = uLampWorld[i];",
    "    float pwr = lw.w * (0.55 + 0.55 * uLampAuto);",
    "    if (pwr <= 0.002) continue;",
    "    float dist = length(lw.xyz - vWorldPos);",
    "    float atten = 1.0 / (1.0 + dist * 0.55 + dist * dist * 0.22);",
    "    col += vec3(1.00, 0.64, 0.24) * (0.34 * pwr * atten);",
    "  }",
    "",
    "  // Subtle atmospheric rain mist over distant gliding Wupeng boat",
    "  float camDist = length(vWorldPos - uCamPos);",
    "  float fog = smoothstep(7.0, 29.0, camDist) * 0.58 * uMistAmt;",
    "  col = mix(col, uMistCol * (0.86 + 0.14 * uExposure) * (1.0 - uNightDark * 0.58), clamp(fog, 0.0, 0.62));",
    "",
    "  outColor = vec4(col, texel.a * uOpacity);",
    "}"
  ].join("\n");

  // 5. True 3D Roof-Occluded Volumetric Rain Streaks, Snowflakes & Eave Drip Strings
  var RAIN_VS = [
    "#version 300 es",
    "precision highp float;",
    "precision highp int;",
    "layout(location=0) in vec4 aSeed;", // xyz = normalized seed [0..1], w = cornerId (0..3)
    "layout(location=1) in vec2 aQuad;", // x = -1..+1 width, y = 0..1 along streak
    "uniform mat4 uVP;",
    "uniform vec3 uCamPos;",
    "uniform float uTime;",
    "uniform float uRainAmt;",
    "uniform float uSnowAmt;",
    "uniform float uWindAmt;",
    "uniform vec4 uShelterBox;", // x = halfWidthX, y = minZ (roof edge), z = maxZ, w = active(1/0)
    "uniform int uMode;",        // 0 = volumetric rain/snow, 1 = eave drip strings
    "out vec2 vQuad;",
    "out float vAlpha;",
    "void main() {",
    "  vQuad = aQuad;",
    "  bool isSnow = (uSnowAmt > uRainAmt && uMode == 0);",
    "  float amt = uMode == 1 ? uRainAmt : max(uRainAmt, uSnowAmt);",
    "  if (amt <= 0.02) {",
    "    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);",
    "    vAlpha = 0.0;",
    "    return;",
    "  }",
    "",
    "  vec3 basePos;",
    "  vec3 vel;",
    "  float halfW;",
    "  if (uMode == 1) {",
    "    // Eave water drip strings falling right along the pavilion roof eave edge (z = uShelterBox.y)!",
    "    float spanX = uShelterBox.x * 1.92;",
    "    float x = (aSeed.x - 0.5) * 2.0 * spanX;",
    "    float speed = 3.2 + 1.4 * aSeed.y;",
    "    float cycle = fract(uTime * (0.55 + 0.35 * aSeed.z) + aSeed.y * 11.3);",
    "    float yTop = 1.88;",
    "    float y = yTop - cycle * 2.05;",
    "    basePos = vec3(x, y, uShelterBox.y - 0.04 + (aSeed.z - 0.5) * 0.06);",
    "    vel = vec3(0.02 * uWindAmt, -0.22 - 0.14 * cycle, 0.0);",
    "    halfW = 0.0048;",
    "    vAlpha = amt * 0.52 * smoothstep(0.0, 0.08, cycle) * (1.0 - smoothstep(0.86, 1.0, cycle));",
    "  } else if (isSnow) {",
    "    vec3 box = vec3(13.0, 6.5, 16.0);",
    "    vec3 local;",
    "    local.x = fract(aSeed.x + uTime * 0.035 * (0.5 + uWindAmt) + sin(uTime * 0.8 + aSeed.y * 6.28) * 0.02) * box.x - box.x * 0.5;",
    "    local.y = (1.0 - fract(aSeed.y + uTime * (0.16 + 0.08 * aSeed.z))) * box.y - 1.2;",
    "    local.z = -0.7 - fract(aSeed.z) * box.z;",
    "    basePos = vec3(uCamPos.x + local.x, local.y + uCamPos.y * 0.3, uCamPos.z + local.z);",
    "    vel = vec3(0.026, -0.028, 0.0);",
    "    halfW = 0.015;",
    "    vAlpha = uSnowAmt * 0.62;",
    "  } else {",
    "    // True 3D World-Space Rain Volume wrapped around camera forward view",
    "    vec3 box = vec3(15.0, 8.2, 19.0);",
    "    float fallSpeed = 1.35 + 0.45 * aSeed.z;",
    "    vec3 local;",
    "    local.x = fract(aSeed.x + uTime * 0.085 * uWindAmt) * box.x - box.x * 0.5;",
    "    local.y = (1.0 - fract(aSeed.y + uTime * fallSpeed)) * box.y - 1.6;",
    "    local.z = -0.65 - aSeed.z * box.z;",
    "    basePos = vec3(uCamPos.x + local.x, local.y + 1.2, uCamPos.z + local.z);",
    "    vel = vec3(0.085 * uWindAmt, -0.44 - 0.14 * aSeed.z, -0.02);",
    "    halfW = 0.0036;",
    "    float d = length(basePos - uCamPos);",
    "    vAlpha = uRainAmt * 0.34 * smoothstep(0.55, 1.6, d) * (1.0 - smoothstep(12.0, 19.5, d));",
    "  }",
    "",
    "  // Physical 3D Pavilion Roof Occlusion: never rain inside the dry shelter roof!",
    "  if (uMode == 0 && uShelterBox.w > 0.5) {",
    "    if (abs(basePos.x) < uShelterBox.x && basePos.z > uShelterBox.y && basePos.z < uShelterBox.z && basePos.y < 2.25) {",
    "      vAlpha = 0.0;",
    "      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);",
    "      return;",
    "    }",
    "  }",
    "  if (basePos.y < -0.05) {",
    "    vAlpha = 0.0;",
    "    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);",
    "    return;",
    "  }",
    "",
    "  vec3 toCam = normalize(uCamPos - basePos);",
    "  vec3 side = normalize(cross(vel, toCam));",
    "  vec3 worldVert = basePos + vel * aQuad.y + side * (aQuad.x * halfW);",
    "  gl_Position = uVP * vec4(worldVert, 1.0);",
    "}"
  ].join("\n");

  var RAIN_FS = [
    "#version 300 es",
    "precision highp float;",
    "precision highp int;",
    "in vec2 vQuad;",
    "in float vAlpha;",
    "out vec4 outColor;",
    "uniform vec3 uMistCol;",
    "uniform float uExposure;",
    "uniform float uNightDark;",
    "void main() {",
    "  if (vAlpha <= 0.002) discard;",
    "  float radial = 1.0 - abs(vQuad.x);",
    "  float taper = sin(clamp(vQuad.y, 0.0, 1.0) * 3.14159265);",
    "  float a = vAlpha * radial * radial * taper;",
    "  vec3 c = mix(vec3(0.76, 0.85, 0.86), uMistCol, 0.35) * (0.85 + 0.25 * uExposure) * (1.0 - uNightDark * 0.45);",
    "  outColor = vec4(c, a);",
    "}"
  ].join("\n");

  /* -------------------------------------------------------------------------
     Mesh Builders
     ------------------------------------------------------------------------- */
  function compileProg(gl, vsSrc, fsSrc, uniformNames) {
    function sh(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        var log = gl.getShaderInfoLog(s);
        gl.deleteShader(s);
        throw new Error("Stage3D shader error: " + log);
      }
      return s;
    }
    var vs = sh(gl.VERTEX_SHADER, vsSrc);
    var fs = sh(gl.FRAGMENT_SHADER, fsSrc);
    var p = gl.createProgram();
    gl.attachShader(p, vs);
    gl.attachShader(p, fs);
    gl.linkProgram(p);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      var plog = gl.getProgramInfoLog(p);
      gl.deleteProgram(p);
      throw new Error("Stage3D link error: " + plog);
    }
    var u = {};
    for (var i = 0; i < uniformNames.length; i++) {
      u[uniformNames[i]] = gl.getUniformLocation(p, uniformNames[i]);
    }
    return { prog: p, u: u };
  }

  function createPanoramaMesh(gl, radius, centerZ, halfAngleRad, topY, horizonV) {
    var segs = 44;
    var botY = -topY * ((1.0 - horizonV) / Math.max(0.1, horizonV));
    var verts = [];
    var indices = [];
    for (var i = 0; i <= segs; i++) {
      var t = i / segs;
      var ang = lerp(-halfAngleRad, halfAngleRad, t);
      var x = Math.sin(ang) * radius;
      var z = centerZ - Math.cos(ang) * radius;
      verts.push(x, topY, z, t, 0.0);
      verts.push(x, botY, z, t, 1.0);
    }
    for (var j = 0; j < segs; j++) {
      var b = j * 2;
      indices.push(b, b + 1, b + 2, b + 2, b + 1, b + 3);
    }
    var vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    var vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
    var ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao: vao, vbo: vbo, ibo: ibo, count: indices.length };
  }

  function createWaterMesh(gl) {
    // Subdivided water plane y = 0 covering [-46..46] x [+3..-47]
    var nx = 32, nz = 36;
    var verts = [];
    var indices = [];
    for (var iz = 0; iz <= nz; iz++) {
      var tz = iz / nz;
      // Denser near camera for crisp horizon & perspective precision
      var z = 3.0 - Math.pow(tz, 1.25) * 49.5;
      for (var ix = 0; ix <= nx; ix++) {
        var tx = (ix / nx) * 2.0 - 1.0;
        var x = tx * 46.0;
        verts.push(x, 0.0, z);
      }
    }
    var row = nx + 1;
    for (var jz = 0; jz < nz; jz++) {
      for (var jx = 0; jx < nx; jx++) {
        var a = jz * row + jx;
        var b = a + 1;
        var c = a + row;
        var d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    var vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    var vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 12, 0);
    var ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao: vao, vbo: vbo, ibo: ibo, count: indices.length };
  }

  function TimberBuilder() {
    this.verts = [];
    this.indices = [];
  }
  TimberBuilder.prototype.addQuad = function (p0, p1, p2, p3, nx, ny, nz, u0, v0, u1, v1, kind, r, g, b) {
    var base = this.verts.length / 12;
    this.verts.push(
      p0[0], p0[1], p0[2], nx, ny, nz, u0, v0, kind, r, g, b,
      p1[0], p1[1], p1[2], nx, ny, nz, u1, v0, kind, r, g, b,
      p2[0], p2[1], p2[2], nx, ny, nz, u1, v1, kind, r, g, b,
      p3[0], p3[1], p3[2], nx, ny, nz, u0, v1, kind, r, g, b
    );
    this.indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  };
  TimberBuilder.prototype.addBox = function (cx, cy, cz, sx, sy, sz, kind, r, g, b, uvScale, topKind) {
    var hx = sx * 0.5, hy = sy * 0.5, hz = sz * 0.5;
    var x0 = cx - hx, x1 = cx + hx;
    var y0 = cy - hy, y1 = cy + hy;
    var z0 = cz - hz, z1 = cz + hz;
    var us = uvScale || 1.0;
    var tk = typeof topKind === "number" ? topKind : kind;
    // Top (+Y)
    this.addQuad([x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], 0, 1, 0, 0, 0, sx * us, sz * us, tk, r, g, b);
    // Front (+Z facing camera)
    this.addQuad([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], 0, 0, 1, 0, 0, sx * us, sy * us, kind, r * 0.78, g * 0.78, b * 0.78);
    // Back (-Z)
    this.addQuad([x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], 0, 0, -1, 0, 0, sx * us, sy * us, kind, r * 0.72, g * 0.72, b * 0.72);
    // Left (-X)
    this.addQuad([x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], -1, 0, 0, 0, 0, sz * us, sy * us, kind, r * 0.80, g * 0.80, b * 0.80);
    // Right (+X)
    this.addQuad([x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], 1, 0, 0, 0, 0, sz * us, sy * us, kind, r * 0.82, g * 0.82, b * 0.82);
    // Bottom (-Y, for overhead eaves/beams)
    this.addQuad([x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], 0, -1, 0, 0, 0, sx * us, sz * us, kind, r * 0.62, g * 0.62, b * 0.62);
  };
  TimberBuilder.prototype.upload = function (gl) {
    var vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    var vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.verts), gl.STATIC_DRAW);
    var stride = 48;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, stride, 32);
    var ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(this.indices), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao: vao, vbo: vbo, ibo: ibo, count: this.indices.length };
  };

  function buildForestPierTimber(gl) {
    var tb = new TimberBuilder();
    // 1. Upper approach boardwalk (z = +2.0m .. -1.45m, width 1.54m, top y = 0.27m)
    tb.addBox(0.0, 0.21, 0.275, 1.54, 0.12, 3.45, 1, 0.88, 0.94, 0.90, 0.72, 0);
    // Two v7 weathered yellow-black wet hazard warning strips on the threshold step at z = -1.45m!
    tb.addBox(-0.34, 0.273, -1.39, 0.36, 0.012, 0.11, 2, 1.0, 1.0, 1.0, 1.0, 2);
    tb.addBox(0.34, 0.273, -1.39, 0.36, 0.012, 0.11, 2, 1.0, 1.0, 1.0, 1.0, 2);

    // 2. Main boardwalk stretching out over storm lake (z = -1.45m .. -4.45m, width 1.50m, top y = 0.23m)
    tb.addBox(0.0, 0.175, -2.95, 1.50, 0.11, 3.00, 1, 0.90, 0.96, 0.92, 0.72, 0);

    // 3. Lake-center viewing wooden platform (z = -4.45m .. -7.55m, width 2.34m, top y = 0.22m, exact v7 frame 1 & 3!)
    tb.addBox(0.0, 0.165, -6.00, 2.34, 0.11, 3.10, 1, 0.92, 0.98, 0.94, 0.72, 0);

    // Low wet cedar edge curbs along boardwalk
    tb.addBox(-0.73, 0.255, -2.95, 0.065, 0.055, 2.96, 1, 0.58, 0.64, 0.60, 1.1);
    tb.addBox(0.73, 0.255, -2.95, 0.065, 0.055, 2.96, 1, 0.58, 0.64, 0.60, 1.1);

    // 4. Slender weathered dark wood/bamboo side stakes & submerged pilings along pier (exact v7 frame 1 silhouette!)
    var stakeZs = [-0.45, -1.55, -2.85, -4.15, -4.58, -6.00, -7.45];
    for (var i = 0; i < stakeZs.length; i++) {
      var sz = stakeZs[i];
      var halfX = sz < -4.42 ? 1.20 : 0.79;
      var hLeft = 0.62 + ((i * 37) % 17) * 0.011;
      var hRight = 0.60 + ((i * 53) % 19) * 0.011;
      tb.addBox(-halfX, (hLeft - 0.35) * 0.5, sz, 0.055, hLeft + 0.35, 0.055, 1, 0.42, 0.48, 0.44, 1.4);
      tb.addBox(halfX, (hRight - 0.35) * 0.5, sz, 0.055, hRight + 0.35, 0.055, 1, 0.42, 0.48, 0.44, 1.4);
    }

    // 5. Rustic storm post lantern hanging on front-right pier stake (z = -4.15m, x = +0.74m, y = 0.68m)
    tb.addBox(0.75, 0.77, -4.15, 0.14, 0.025, 0.04, 1, 0.35, 0.38, 0.36, 1.0); // bracket arm
    tb.addBox(0.70, 0.72, -4.15, 0.13, 0.03, 0.13, 1, 0.25, 0.28, 0.26, 1.0);  // rain hood cap
    tb.addBox(0.70, 0.63, -4.15, 0.088, 0.14, 0.088, 3, 1.0, 1.0, 1.0, 1.0);   // lantern glass/paper core (kind=3)

    return tb.upload(gl);
  }

  function buildCanalPavilionTimber(gl) {
    var tb = new TimberBuilder();
    // 1. Waterside Pavilion Wet Dark Cedar Floor Deck (z = +2.4m .. -2.35m, width 4.6m, top y = 0.33m)
    tb.addBox(0.0, 0.26, 0.02, 4.60, 0.14, 4.75, 1, 0.85, 0.90, 0.88, 0.68, 0);
    // Wet bluestone dock steps descending into canal water at z = -2.35m .. -2.85m
    tb.addBox(0.0, 0.15, -2.50, 2.35, 0.12, 0.30, 1, 0.56, 0.64, 0.64, 0.9, 0);
    tb.addBox(0.0, 0.04, -2.76, 2.35, 0.10, 0.26, 1, 0.46, 0.54, 0.54, 0.9, 0);

    // 2. Four sturdy dark rain-blackened pavilion wooden pillars
    var pillars = [
      [-1.58, 0.18], [1.58, 0.18],
      [-1.58, -2.22], [1.58, -2.22]
    ];
    for (var i = 0; i < pillars.length; i++) {
      tb.addBox(pillars[i][0], 1.15, pillars[i][1], 0.17, 2.30, 0.17, 1, 0.34, 0.38, 0.36, 0.8);
    }

    // 3. Waterside low timber bench & balustrade ('美人靠') on left and right, leaving 1.96m central canal vista open
    tb.addBox(-1.79, 0.54, -2.22, 1.62, 0.06, 0.26, 1, 0.52, 0.56, 0.54, 0.9, 0);
    tb.addBox(1.79, 0.54, -2.22, 1.62, 0.06, 0.26, 1, 0.52, 0.56, 0.54, 0.9, 0);
    tb.addBox(-1.79, 0.84, -2.28, 1.62, 0.065, 0.09, 1, 0.42, 0.46, 0.45, 0.9);
    tb.addBox(1.79, 0.84, -2.28, 1.62, 0.065, 0.09, 1, 0.42, 0.46, 0.45, 0.9);

    // 4. Overhead Pitch-Dark Weathered Ink-Charcoal Roof Eave & Extended Cantilever (v2 dark top eave frame!)
    tb.addBox(0.0, 2.22, -0.35, 5.60, 0.22, 5.55, 1, 0.045, 0.055, 0.052, 0.5); // deep ink roof ceiling
    tb.addBox(0.0, 2.00, -2.22, 5.20, 0.14, 0.18, 1, 0.08, 0.095, 0.09, 0.7);   // front tie-beam
    tb.addBox(0.0, 1.94, -2.92, 5.50, 0.085, 0.22, 1, 0.035, 0.042, 0.040, 0.8); // extended dripping tile valance (frames view even at s=1!)
    for (var rx = -2.25; rx <= 2.30; rx += 0.45) {
      tb.addBox(rx, 2.08, -1.45, 0.075, 0.085, 3.15, 1, 0.06, 0.07, 0.068, 0.8); // dark exposed rafters
    }

    // 5. Hanging Mulberry-Paper Warm Pavilion Lantern (x = -0.94m, y = 1.54m, z = -1.96m)
    tb.addBox(-0.94, 1.82, -1.96, 0.022, 0.30, 0.022, 1, 0.20, 0.20, 0.20, 1.0); // cord
    tb.addBox(-0.94, 1.67, -1.96, 0.22, 0.03, 0.22, 1, 0.22, 0.20, 0.18, 1.0);   // top wood rim
    tb.addBox(-0.94, 1.53, -1.96, 0.19, 0.25, 0.19, 3, 1.0, 1.0, 1.0, 1.0);      // glowing mulberry paper core (kind=3)
    tb.addBox(-0.94, 1.39, -1.96, 0.20, 0.028, 0.20, 1, 0.22, 0.20, 0.18, 1.0);  // bottom wood rim

    return tb.upload(gl);
  }

  function createPlaneSpriteMesh(gl, cx, cy, cz, w, h, yawRad, u0, v0, u1, v1, subX, subY) {
    var sx = subX || 1;
    var sy = subY || 1;
    var cosY = Math.cos(yawRad || 0), sinY = Math.sin(yawRad || 0);
    var nx = sinY, nz = cosY;
    var verts = [];
    var indices = [];
    for (var iy = 0; iy <= sy; iy++) {
      var ty = iy / sy;
      var py = cy + (0.5 - ty) * h;
      var vv = lerp(v0, v1, ty);
      for (var ix = 0; ix <= sx; ix++) {
        var tx = ix / sx;
        var lx = (tx - 0.5) * w;
        var px = cx + lx * cosY;
        var pz = cz - lx * sinY;
        var uu = lerp(u0, u1, tx);
        verts.push(px, py, pz, uu, vv, nx, 0.0, nz);
      }
    }
    var row = sx + 1;
    for (var jy = 0; jy < sy; jy++) {
      for (var jx = 0; jx < sx; jx++) {
        var a = jy * row + jx;
        var b = a + 1;
        var c = a + row;
        var d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
    var vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    var vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 32, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 32, 20);
    var ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao: vao, vbo: vbo, ibo: ibo, count: indices.length };
  }

  function createRainBatchMesh(gl, dropCount) {
    var verts = [];
    var indices = [];
    // Deterministic Halton-like pseudo-random seeds
    var s = 1337;
    function rnd() {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    }
    for (var i = 0; i < dropCount; i++) {
      var rx = rnd(), ry = rnd(), rz = rnd();
      var base = i * 4;
      verts.push(
        rx, ry, rz, 0, -1.0, 0.0,
        rx, ry, rz, 1,  1.0, 0.0,
        rx, ry, rz, 2,  1.0, 1.0,
        rx, ry, rz, 3, -1.0, 1.0
      );
      indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
    }
    var vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    var vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 24, 16);
    var ibo = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao: vao, vbo: vbo, ibo: ibo, count: indices.length };
  }

  function uploadTex2D(gl, img, repeat) {
    var t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    var wrap = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, repeat ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    if (repeat) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }

  /* -------------------------------------------------------------------------
     Main LivingStage3D Attachment Factory
     ------------------------------------------------------------------------- */
  function create(gl) {
    var pPano = compileProg(gl, PANO_VS, PANO_FS, [
      "uVP", "uTex", "uTime", "uHorizonV", "uSkyGrade", "uMistCol", "uMistAmt",
      "uExposure", "uNightDark", "uLampAuto", "uLampCount", "uLampWorld", "uLampPanoUV"
    ]);
    var pWater = compileProg(gl, WATER_VS, WATER_FS, [
      "uVP", "uPanoTex", "uCamPos", "uTime", "uPanoRadius", "uPanoCenterZ", "uPanoHalfAng",
      "uPanoTopY", "uHorizonV", "uSceneKind", "uDeepWaterCol", "uSkyGrade", "uMistCol",
      "uMistAmt", "uExposure", "uNightDark", "uRainAmt", "uWindAmt", "uRippleAmt", "uLampAuto",
      "uLampCount", "uLampWorld", "uRippleCount", "uRipples", "uBoatState"
    ]);
    var pTimber = compileProg(gl, TIMBER_VS, TIMBER_FS, [
      "uVP", "uWoodTex", "uPanoTex", "uCamPos", "uTime", "uPanoRadius", "uPanoCenterZ",
      "uPanoHalfAng", "uPanoTopY", "uHorizonV", "uSkyGrade", "uExposure", "uNightDark",
      "uRainAmt", "uLampAuto", "uLampCount", "uLampWorld"
    ]);
    var pSprite = compileProg(gl, SPRITE_VS, SPRITE_FS, [
      "uVP", "uTime", "uWindAmt", "uRainAmt", "uSpriteKind", "uPhase", "uTex", "uCamPos",
      "uSkyGrade", "uMistCol", "uMistAmt", "uExposure", "uNightDark", "uLampAuto",
      "uBoatLampState", "uLampCount", "uLampWorld", "uOpacity"
    ]);
    var pRain = compileProg(gl, RAIN_VS, RAIN_FS, [
      "uVP", "uCamPos", "uTime", "uRainAmt", "uSnowAmt", "uWindAmt", "uShelterBox",
      "uMode", "uMistCol", "uExposure", "uNightDark"
    ]);

    var waterMesh = createWaterMesh(gl);
    var forestTimber = buildForestPierTimber(gl);
    var canalTimber = buildCanalPavilionTimber(gl);
    var rainMesh = createRainBatchMesh(gl, 420);
    var dripMesh = createRainBatchMesh(gl, 46);

    // Multi-Z Overhanging Wet Emerald Canopy Boughs spanning full frustum width (zero mid-air cut edges!)
    var canopyLayers = [
      // Near full-arch bough framing initial view (z = -0.38m, wide 4.35m so trunks root outside left/right frame!)
      { mesh: createPlaneSpriteMesh(gl, 0.0, 1.58, -0.38, 4.35, 2.12, 0.0, 0.0, 0.0, 1.0, 1.0, 12, 6), phase: 0.0 },
      // Mid-depth full-arch bough over the boardwalk (z = -2.05m, wide 6.40m so u=0 and u=1 sit outside frustum!)
      { mesh: createPlaneSpriteMesh(gl, -0.18, 1.78, -2.05, 6.40, 2.38, 0.04, 0.0, 0.0, 1.0, 1.0, 12, 6), phase: 2.3 }
    ];

    // Two Distinct Asymmetric 3D Wind-Billowing Calligraphy Cloth Banners (Left = u[0..0.5], Right = u[0.5..1.0])
    var clothLayers = [
      { mesh: createPlaneSpriteMesh(gl, -1.18, 1.24, -0.62, 0.54, 1.18, 0.34, 0.0, 0.0, 0.5, 1.0, 12, 22), phase: 0.4 },
      { mesh: createPlaneSpriteMesh(gl, 1.28, 1.32, -1.48, 0.47, 1.04, -0.38, 0.5, 0.0, 1.0, 1.0, 12, 22), phase: 2.7 }
    ];

    // Dynamic Wupeng Boat quad (re-positioned in world space via simple dynamic VBO update each frame)
    var boatVao = gl.createVertexArray();
    var boatVbo = gl.createBuffer();
    var boatIbo = gl.createBuffer();
    var boatVertBuf = new Float32Array(4 * 8);
    gl.bindVertexArray(boatVao);
    gl.bindBuffer(gl.ARRAY_BUFFER, boatVbo);
    gl.bufferData(gl.ARRAY_BUFFER, boatVertBuf.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 32, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 32, 20);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, boatIbo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 2, 1, 1, 2, 3]), gl.STATIC_DRAW);
    gl.bindVertexArray(null);

    var panoCache = {};
    var texCache = {};

    function ensureTex(url, repeat) {
      if (texCache[url]) return Promise.resolve(texCache[url]);
      return loadImg(url).then(function (img) {
        var tex = uploadTex2D(gl, img, !!repeat);
        texCache[url] = tex;
        return tex;
      });
    }

    function prepareNode(node) {
      var cfg = node.stage3d;
      if (!cfg) return Promise.resolve(null);
      var key = node.id;
      if (!panoCache[key]) {
        var hz = typeof cfg.horizonV === "number" ? cfg.horizonV : 0.485;
        panoCache[key] = createPanoramaMesh(gl, 46.0, -2.0, 1.18, 22.5, hz);
      }
      var jobs = [
        ensureTex(cfg.backdrop, false),
        ensureTex(cfg.woodTex || "./assets/stage_wet_wood.webp?v=1", true)
      ];
      if (cfg.canopyTex) jobs.push(ensureTex(cfg.canopyTex, false));
      if (cfg.clothTex) jobs.push(ensureTex(cfg.clothTex, false));
      if (cfg.boatTex) jobs.push(ensureTex(cfg.boatTex, false));
      return Promise.all(jobs);
    }

    // Camera & Interactive Walk State
    var walk = {
      s: 0.0,           // smoothed progress [0..1] along pier / pavilion
      targetS: 0.0,     // target progress
      autoDolly: true,  // default: serene cinema slow-push just like the reference video!
      autoDir: 1,
      yaw: 0.0,         // smoothed free head-turn yaw (rad)
      targetYaw: 0.0,
      pitch: 0.0,       // smoothed free head-turn pitch (rad)
      targetPitch: 0.0,
      holdSpeed: 0.0,   // continuous W/S or hold-button walk velocity
      stepDistAcc: 0.0,
      boatT: 0.18       // normalized boat progress along canal
    };

    var ripples3D = [];
    for (var ri = 0; ri < MAX_STAGE_RIPPLES; ri++) {
      ripples3D.push({ x: 0, z: -5, t: -99, s: 0 });
    }
    var rippleCursor = 0;

    var matProj = new Float32Array(16);
    var matView = new Float32Array(16);
    var matVP = new Float32Array(16);
    var lampWorldArr = new Float32Array(MAX_STAGE_LAMPS * 4);
    var lampPanoArr = new Float32Array(MAX_STAGE_LAMPS * 2);
    var ripUniformArr = new Float32Array(MAX_STAGE_RIPPLES * 4);

    var lastCam = { x: 0, y: 1.48, z: 1.15, yaw: 0, pitch: -0.14, fovy: 0.86, aspect: 1.77 };

    function resetForNode(node) {
      var cfg = (node && node.stage3d) || {};
      walk.s = typeof cfg.initialWalk === "number" ? cfg.initialWalk : 0.0;
      walk.targetS = walk.s;
      walk.yaw = 0.0;
      walk.targetYaw = 0.0;
      walk.pitch = 0.0;
      walk.targetPitch = 0.0;
      walk.autoDir = 1;
      walk.stepDistAcc = 0.0;
    }

    function getBoatWorldPos(cfg) {
      // Smooth continuous glide across the misty Jiangnan canal (right-far -> center-mid -> left)
      var ph = walk.boatT % 1.0;
      var bx = lerp(5.4, -5.8, ph);
      var bz = lerp(-21.5, -10.8, Math.sin(ph * Math.PI) * 0.85 + ph * 0.15);
      var fade = smoothstep(0.0, 0.10, ph) * (1.0 - smoothstep(0.88, 1.0, ph));
      return { x: bx, y: 0.56, z: bz, opacity: fade };
    }

    function computeCamera(node, pointerX, pointerY, simTime, reducedMotion) {
      var cfg = node.stage3d;
      var kind = cfg.kind === "canal_eave" ? 1 : 0;
      var z0 = typeof cfg.walkZ0 === "number" ? cfg.walkZ0 : (kind === 0 ? 1.15 : 1.65);
      var z1 = typeof cfg.walkZ1 === "number" ? cfg.walkZ1 : (kind === 0 ? -5.15 : -1.68);
      var y0 = typeof cfg.eyeY0 === "number" ? cfg.eyeY0 : (kind === 0 ? 1.48 : 1.46);
      var y1 = typeof cfg.eyeY1 === "number" ? cfg.eyeY1 : (kind === 0 ? 1.25 : 1.38);
      var basePitch0 = kind === 0 ? -0.135 : -0.045;
      var basePitch1 = kind === 0 ? -0.185 : -0.075;

      var s = walk.s;
      var cz = lerp(z0, z1, s);
      var cy = lerp(y0, y1, s);
      var cx = 0.0;

      if (!reducedMotion) {
        // Gentle organic human breathing + subtle footstep cadence while moving
        var speedMag = Math.abs(walk.targetS - walk.s);
        var stepBob = Math.sin(walk.stepDistAcc * 6.8) * clamp(speedMag * 16.0, 0.0, 1.0) * 0.014;
        var breath = Math.sin(simTime * 0.72) * 0.008;
        cy += stepBob + breath;
        cx += Math.cos(simTime * 0.46) * 0.014;
      }

      // Combine free drag lookYaw/lookPitch with subtle hover micro-parallax
      var hoverYaw = pointerX * 0.068;
      var hoverPitch = -pointerY * 0.042;
      var totalYaw = clamp(walk.yaw + hoverYaw, -0.62, 0.62);
      var totalPitch = clamp(lerp(basePitch0, basePitch1, s) + walk.pitch + hoverPitch, -0.44, 0.28);
      var fovy = kind === 0 ? 0.86 : 0.84; // ~49 deg vertical FOV (35mm wide cinema lens)
      return { x: cx, y: cy, z: cz, yaw: totalYaw, pitch: totalPitch, fovy: fovy };
    }

    function step(dt, node, reducedMotion) {
      if (!node || !node.stage3d) return null;
      var cfg = node.stage3d;
      var prevS = walk.s;

      if (Math.abs(walk.holdSpeed) > 0.001) {
        walk.autoDolly = false;
        walk.targetS = clamp(walk.targetS + walk.holdSpeed * dt, 0.0, 1.0);
      } else if (walk.autoDolly && !reducedMotion) {
        // Serene cinema gimbal push-in along the wet boardwalk / waterside pavilion
        var rate = cfg.kind === "canal_eave" ? 0.024 : 0.028;
        walk.targetS += rate * walk.autoDir * dt;
        if (walk.targetS >= 0.92) {
          walk.targetS = 0.92;
          walk.autoDir = -1;
        } else if (walk.targetS <= 0.04) {
          walk.targetS = 0.04;
          walk.autoDir = 1;
        }
      }

      var kWalk = 1.0 - Math.exp(-dt * 4.6);
      var kLook = 1.0 - Math.exp(-dt * 7.5);
      walk.s = lerp(walk.s, walk.targetS, kWalk);
      walk.yaw = lerp(walk.yaw, walk.targetYaw, kLook);
      walk.pitch = lerp(walk.pitch, walk.targetPitch, kLook);

      var zSpan = Math.abs((cfg.walkZ1 || -5.15) - (cfg.walkZ0 || 1.15));
      walk.stepDistAcc += Math.abs(walk.s - prevS) * zSpan;

      if (!reducedMotion && cfg.kind === "canal_eave") {
        walk.boatT = (walk.boatT + dt * 0.021) % 1.0;
      }

      return {
        walkProgress: walk.s,
        autoDolly: walk.autoDolly,
        acousticBlend: smoothstep(0.32, 0.68, walk.s) // 0 = sheltered under canopy/eave, 1 = open lake/canal!
      };
    }

    function addWorldRipple(wx, wz, strength) {
      var slot = ripples3D[rippleCursor];
      rippleCursor = (rippleCursor + 1) % MAX_STAGE_RIPPLES;
      slot.x = wx;
      slot.z = wz;
      slot.t = lastWallTime;
      slot.s = clamp(strength || 0.85, 0.15, 1.3);
    }

    var lastWallTime = 0;

    function screenToWaterXZ(clientX, clientY, rect) {
      var ndcX = ((clientX - rect.left) / Math.max(1, rect.width)) * 2.0 - 1.0;
      var ndcY = 1.0 - ((clientY - rect.top) / Math.max(1, rect.height)) * 2.0;
      var ray = screenRay(ndcX, ndcY, lastCam.fovy, lastCam.aspect, lastCam.yaw, lastCam.pitch);
      if (ray.y >= -0.012) return null;
      var t = -lastCam.y / ray.y;
      if (t <= 0.2 || t > 44.0) return null;
      return {
        x: lastCam.x + ray.x * t,
        z: lastCam.z + ray.z * t,
        dist: t
      };
    }

    function resolveLampWorld(lp, cfg, boatPos) {
      if (lp.attach === "boat" && boatPos) {
        return [boatPos.x - 0.15, 0.72, boatPos.z + 0.08];
      }
      if (Array.isArray(lp.worldPos)) {
        return lp.worldPos;
      }
      return [0, 1.5, -3.0];
    }

    function projectNodeAnchor(anchor, cfg, viewW, viewH) {
      var boatPos = cfg && cfg.kind === "canal_eave" ? getBoatWorldPos(cfg) : null;
      var wp = anchor.worldPos;
      if (anchor.attach === "boat" && boatPos) {
        wp = [boatPos.x - 0.15, 0.72, boatPos.z + 0.08];
      }
      if (!wp) return { x: viewW * 0.5, y: viewH * 0.5, inView: false };
      return projectWorld(matVP, wp[0], wp[1], wp[2], viewW, viewH);
    }

    function render(params) {
      var node = params.node;
      var cfg = node && node.stage3d;
      if (!cfg) return false;
      var texPano = texCache[cfg.backdrop];
      var texWood = texCache[cfg.woodTex || "./assets/stage_wet_wood.webp?v=1"];
      var panoMesh = panoCache[node.id];
      if (!texPano || !texWood || !panoMesh) return false;

      var w = params.width;
      var h = params.height;
      var simTime = params.simTime;
      lastWallTime = params.wallTime;
      var atm = params.atm;
      var lamps = params.lamps || [];
      var kind = cfg.kind === "canal_eave" ? 1 : 0;
      var hz = typeof cfg.horizonV === "number" ? cfg.horizonV : (kind === 0 ? 0.485 : 0.555);

      var cam = computeCamera(node, params.pointerX, params.pointerY, simTime, params.reducedMotion);
      var aspect = w / Math.max(1, h);
      lastCam.x = cam.x; lastCam.y = cam.y; lastCam.z = cam.z;
      lastCam.yaw = cam.yaw; lastCam.pitch = cam.pitch;
      lastCam.fovy = cam.fovy; lastCam.aspect = aspect;

      mat4Perspective(matProj, cam.fovy, aspect, 0.12, 90.0);
      var camRoll = params.reducedMotion ? 0.0 : Math.sin(simTime * 0.42) * 0.004;
      mat4LookDir(matView, cam.x, cam.y, cam.z, cam.yaw, cam.pitch, camRoll);
      mat4Mul(matVP, matProj, matView);

      var boatPos = kind === 1 ? getBoatWorldPos(cfg) : null;
      var boatLampState = 1.0;

      // Pack 3D world lamps
      var lCount = Math.min(lamps.length, MAX_STAGE_LAMPS);
      for (var li = 0; li < lCount; li++) {
        var lp = lamps[li];
        var wp = resolveLampWorld(lp, cfg, boatPos);
        var strength = typeof lp.strength === "number" ? lp.strength : 1.0;
        if (lp.attach === "boat" && boatPos) {
          boatLampState = lp.current;
          strength *= boatPos.opacity;
        }
        lampWorldArr[li * 4]     = wp[0];
        lampWorldArr[li * 4 + 1] = wp[1];
        lampWorldArr[li * 4 + 2] = wp[2];
        lampWorldArr[li * 4 + 3] = lp.current * strength;
        if (Array.isArray(lp.panoUV)) {
          lampPanoArr[li * 2]     = lp.panoUV[0];
          lampPanoArr[li * 2 + 1] = lp.panoUV[1];
        } else {
          lampPanoArr[li * 2]     = -1.0;
          lampPanoArr[li * 2 + 1] = -1.0;
        }
      }

      // Pack active 3D ripples
      var actRip = 0;
      for (var rIdx = 0; rIdx < MAX_STAGE_RIPPLES; rIdx++) {
        var rp = ripples3D[rIdx];
        var age = params.wallTime - rp.t;
        if (rp.s > 0.01 && age >= 0.0 && age < 3.2) {
          ripUniformArr[actRip * 4]     = rp.x;
          ripUniformArr[actRip * 4 + 1] = rp.z;
          ripUniformArr[actRip * 4 + 2] = age;
          ripUniformArr[actRip * 4 + 3] = rp.s;
          actRip++;
        }
      }

      gl.viewport(0, 0, w, h);
      gl.clearColor(0.012, 0.035, 0.024, 1.0);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      // PASS 1: Curved 3D Horizon Panorama Backdrop
      gl.useProgram(pPano.prog);
      gl.bindVertexArray(panoMesh.vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texPano);
      gl.uniform1i(pPano.u.uTex, 0);
      gl.uniformMatrix4fv(pPano.u.uVP, false, matVP);
      gl.uniform1f(pPano.u.uTime, simTime);
      gl.uniform1f(pPano.u.uHorizonV, hz);
      gl.uniform3fv(pPano.u.uSkyGrade, atm.grade);
      gl.uniform3fv(pPano.u.uMistCol, atm.mistCol);
      gl.uniform1f(pPano.u.uMistAmt, atm.mistStrength);
      gl.uniform1f(pPano.u.uExposure, atm.exposure);
      gl.uniform1f(pPano.u.uNightDark, atm.nightDark);
      gl.uniform1f(pPano.u.uLampAuto, atm.lampAuto);
      gl.uniform1i(pPano.u.uLampCount, lCount);
      gl.uniform4fv(pPano.u.uLampWorld, lampWorldArr);
      gl.uniform2fv(pPano.u.uLampPanoUV, lampPanoArr);
      gl.drawElements(gl.TRIANGLES, panoMesh.count, gl.UNSIGNED_SHORT, 0);

      // PASS 2: True 3D Storm Lake / Jiangnan Canal Physical Water Plane (y = 0)
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(pWater.prog);
      gl.bindVertexArray(waterMesh.vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texPano);
      gl.uniform1i(pWater.u.uPanoTex, 0);
      gl.uniformMatrix4fv(pWater.u.uVP, false, matVP);
      gl.uniform3f(pWater.u.uCamPos, cam.x, cam.y, cam.z);
      gl.uniform1f(pWater.u.uTime, simTime);
      gl.uniform1f(pWater.u.uPanoRadius, 46.0);
      gl.uniform1f(pWater.u.uPanoCenterZ, -2.0);
      gl.uniform1f(pWater.u.uPanoHalfAng, 1.18);
      gl.uniform1f(pWater.u.uPanoTopY, 22.5);
      gl.uniform1f(pWater.u.uHorizonV, hz);
      gl.uniform1i(pWater.u.uSceneKind, kind);
      if (kind === 0) {
        gl.uniform3f(pWater.u.uDeepWaterCol, 0.012, 0.048, 0.030); // #030E08 deep emerald lake abyss
      } else {
        gl.uniform3f(pWater.u.uDeepWaterCol, 0.020, 0.068, 0.052); // deep jade Jiangnan canal
      }
      gl.uniform3fv(pWater.u.uSkyGrade, atm.grade);
      gl.uniform3fv(pWater.u.uMistCol, atm.mistCol);
      gl.uniform1f(pWater.u.uMistAmt, atm.mistStrength);
      gl.uniform1f(pWater.u.uExposure, atm.exposure);
      gl.uniform1f(pWater.u.uNightDark, atm.nightDark);
      gl.uniform1f(pWater.u.uRainAmt, atm.rain);
      gl.uniform1f(pWater.u.uWindAmt, atm.wind);
      gl.uniform1f(pWater.u.uRippleAmt, atm.ripple);
      gl.uniform1f(pWater.u.uLampAuto, atm.lampAuto);
      gl.uniform1i(pWater.u.uLampCount, lCount);
      gl.uniform4fv(pWater.u.uLampWorld, lampWorldArr);
      gl.uniform1i(pWater.u.uRippleCount, actRip);
      if (actRip > 0) gl.uniform4fv(pWater.u.uRipples, ripUniformArr);
      if (kind === 1 && boatPos) {
        gl.uniform4f(pWater.u.uBoatState, boatPos.x, boatPos.z, 2.0, boatPos.opacity > 0.05 ? 1.0 : 0.0);
      } else {
        gl.uniform4f(pWater.u.uBoatState, 0, 0, 0, 0);
      }
      gl.drawElements(gl.TRIANGLES, waterMesh.count, gl.UNSIGNED_SHORT, 0);

      // PASS 3: True 3D Wet Wooden Pier / Waterside Timber Pavilion & Pillars
      gl.disable(gl.BLEND);
      var tMesh = kind === 0 ? forestTimber : canalTimber;
      gl.useProgram(pTimber.prog);
      gl.bindVertexArray(tMesh.vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texWood);
      gl.uniform1i(pTimber.u.uWoodTex, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, texPano);
      gl.uniform1i(pTimber.u.uPanoTex, 1);
      gl.uniformMatrix4fv(pTimber.u.uVP, false, matVP);
      gl.uniform3f(pTimber.u.uCamPos, cam.x, cam.y, cam.z);
      gl.uniform1f(pTimber.u.uTime, simTime);
      gl.uniform1f(pTimber.u.uPanoRadius, 46.0);
      gl.uniform1f(pTimber.u.uPanoCenterZ, -2.0);
      gl.uniform1f(pTimber.u.uPanoHalfAng, 1.18);
      gl.uniform1f(pTimber.u.uPanoTopY, 22.5);
      gl.uniform1f(pTimber.u.uHorizonV, hz);
      gl.uniform3fv(pTimber.u.uSkyGrade, atm.grade);
      gl.uniform1f(pTimber.u.uExposure, atm.exposure);
      gl.uniform1f(pTimber.u.uNightDark, atm.nightDark);
      gl.uniform1f(pTimber.u.uRainAmt, atm.rain);
      gl.uniform1f(pTimber.u.uLampAuto, atm.lampAuto);
      gl.uniform1i(pTimber.u.uLampCount, lCount);
      gl.uniform4fv(pTimber.u.uLampWorld, lampWorldArr);
      gl.drawElements(gl.TRIANGLES, tMesh.count, gl.UNSIGNED_SHORT, 0);

      // PASS 4: Transparent Multi-Z Actors (Sorted Back-to-Front: Boat -> Far/Mid/Near Foliage or Wind Cloths)
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(pSprite.prog);
      gl.uniformMatrix4fv(pSprite.u.uVP, false, matVP);
      gl.uniform1f(pSprite.u.uTime, simTime);
      gl.uniform1f(pSprite.u.uWindAmt, atm.wind);
      gl.uniform1f(pSprite.u.uRainAmt, atm.rain);
      gl.uniform3f(pSprite.u.uCamPos, cam.x, cam.y, cam.z);
      gl.uniform3fv(pSprite.u.uSkyGrade, atm.grade);
      gl.uniform3fv(pSprite.u.uMistCol, atm.mistCol);
      gl.uniform1f(pSprite.u.uMistAmt, atm.mistStrength);
      gl.uniform1f(pSprite.u.uExposure, atm.exposure);
      gl.uniform1f(pSprite.u.uNightDark, atm.nightDark);
      gl.uniform1f(pSprite.u.uLampAuto, atm.lampAuto);
      gl.uniform1f(pSprite.u.uBoatLampState, boatLampState);
      gl.uniform1i(pSprite.u.uLampCount, lCount);
      gl.uniform4fv(pSprite.u.uLampWorld, lampWorldArr);
      gl.activeTexture(gl.TEXTURE0);
      gl.uniform1i(pSprite.u.uTex, 0);

      if (kind === 0) {
        var texCanopy = texCache[cfg.canopyTex];
        if (texCanopy) {
          gl.bindTexture(gl.TEXTURE_2D, texCanopy);
          gl.uniform1i(pSprite.u.uSpriteKind, 0);
          gl.uniform1f(pSprite.u.uOpacity, 1.0);
          // Back-to-front Z order (-3.25m -> -2.15m -> -0.35m)
          for (var ci = canopyLayers.length - 1; ci >= 0; ci--) {
            var cl = canopyLayers[ci];
            gl.bindVertexArray(cl.mesh.vao);
            gl.uniform1f(pSprite.u.uPhase, cl.phase);
            gl.drawElements(gl.TRIANGLES, cl.mesh.count, gl.UNSIGNED_SHORT, 0);
          }
        }
      } else {
        // 4A: Gliding Wupeng Boat on the canal (with gentle wave roll & pitch!)
        var texBoat = texCache[cfg.boatTex];
        if (texBoat && boatPos && boatPos.opacity > 0.01) {
          var roll = params.reducedMotion ? 0.0 : Math.sin(simTime * 1.45) * 0.028;
          var bob = params.reducedMotion ? 0.0 : Math.sin(simTime * 1.9 + 0.6) * 0.020;
          var hw = 2.05, hh = 0.71;
          var by = boatPos.y + bob;
          var dyRoll = hw * Math.sin(roll);
          // Facing slightly left-forward down the canal
          var yawB = 0.14;
          var cb = Math.cos(yawB), sb = Math.sin(yawB);
          var corners = [
            [-hw,  hh - dyRoll, 0.0, 0.0],
            [ hw,  hh + dyRoll, 1.0, 0.0],
            [-hw, -hh - dyRoll, 0.0, 1.0],
            [ hw, -hh + dyRoll, 1.0, 1.0]
          ];
          for (var vi = 0; vi < 4; vi++) {
            var lx = corners[vi][0];
            var off = vi * 8;
            boatVertBuf[off]     = boatPos.x + lx * cb;
            boatVertBuf[off + 1] = by + corners[vi][1];
            boatVertBuf[off + 2] = boatPos.z - lx * sb;
            boatVertBuf[off + 3] = corners[vi][2];
            boatVertBuf[off + 4] = corners[vi][3];
            boatVertBuf[off + 5] = 0.0;
            boatVertBuf[off + 6] = 0.0;
            boatVertBuf[off + 7] = 1.0;
          }
          gl.bindTexture(gl.TEXTURE_2D, texBoat);
          gl.bindVertexArray(boatVao);
          gl.bindBuffer(gl.ARRAY_BUFFER, boatVbo);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, boatVertBuf);
          gl.uniform1i(pSprite.u.uSpriteKind, 2);
          gl.uniform1f(pSprite.u.uPhase, 0.0);
          gl.uniform1f(pSprite.u.uOpacity, boatPos.opacity);
          gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
        }

        // 4B: Subdivided 3D Wind-Billowing Calligraphy Cloth Banners inside Pavilion
        var texCloth = texCache[cfg.clothTex];
        if (texCloth) {
          gl.bindTexture(gl.TEXTURE_2D, texCloth);
          gl.uniform1i(pSprite.u.uSpriteKind, 1);
          gl.uniform1f(pSprite.u.uOpacity, 0.94);
          for (var bi = clothLayers.length - 1; bi >= 0; bi--) {
            var bl = clothLayers[bi];
            gl.bindVertexArray(bl.mesh.vao);
            gl.uniform1f(pSprite.u.uPhase, bl.phase);
            gl.drawElements(gl.TRIANGLES, bl.mesh.count, gl.UNSIGNED_SHORT, 0);
          }
        }
      }

      // PASS 5: True 3D Roof-Occluded Volumetric Rain Streaks & Pavilion Eave Drip Strings
      gl.depthMask(false);
      gl.useProgram(pRain.prog);
      gl.uniformMatrix4fv(pRain.u.uVP, false, matVP);
      gl.uniform3f(pRain.u.uCamPos, cam.x, cam.y, cam.z);
      gl.uniform1f(pRain.u.uTime, simTime);
      gl.uniform1f(pRain.u.uRainAmt, atm.rain);
      gl.uniform1f(pRain.u.uSnowAmt, atm.snow);
      gl.uniform1f(pRain.u.uWindAmt, atm.wind);
      gl.uniform3fv(pRain.u.uMistCol, atm.mistCol);
      gl.uniform1f(pRain.u.uExposure, atm.exposure);
      gl.uniform1f(pRain.u.uNightDark, atm.nightDark);
      if (kind === 1) {
        gl.uniform4f(pRain.u.uShelterBox, 2.65, -2.90, 2.55, 1.0);
      } else {
        gl.uniform4f(pRain.u.uShelterBox, 0.0, 0.0, 0.0, 0.0);
      }
      // 5A: 3D Volumetric Rain / Snow around camera
      gl.uniform1i(pRain.u.uMode, 0);
      gl.bindVertexArray(rainMesh.vao);
      gl.drawElements(gl.TRIANGLES, rainMesh.count, gl.UNSIGNED_SHORT, 0);

      // 5B: Glistening Eave Water Drip Strings falling right along the pavilion roof edge!
      if (kind === 1 && atm.rain > 0.08) {
        gl.uniform1i(pRain.u.uMode, 1);
        gl.bindVertexArray(dripMesh.vao);
        gl.drawElements(gl.TRIANGLES, dripMesh.count, gl.UNSIGNED_SHORT, 0);
      }

      // Restore clean WebGL2 state for LivingScene 2.5D nodes / Studio
      gl.depthMask(true);
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.bindVertexArray(null);
      return true;
    }

    return {
      prepareNode: prepareNode,
      resetForNode: resetForNode,
      step: step,
      render: render,
      screenToWaterXZ: screenToWaterXZ,
      addWorldRipple: addWorldRipple,
      projectNodeAnchor: projectNodeAnchor,
      getWalkState: function () {
        return {
          progress: walk.s,
          targetProgress: walk.targetS,
          autoDolly: walk.autoDolly,
          yaw: walk.yaw,
          pitch: walk.pitch
        };
      },
      setAutoDolly: function (flag) {
        walk.autoDolly = !!flag;
        if (walk.autoDolly) walk.holdSpeed = 0.0;
        return walk.autoDolly;
      },
      nudgeWalk: function (delta) {
        walk.autoDolly = false;
        walk.targetS = clamp(walk.targetS + delta, 0.0, 1.0);
      },
      setWalkProgress: function (s, manual) {
        if (manual) walk.autoDolly = false;
        walk.targetS = clamp(s, 0.0, 1.0);
      },
      setHoldWalk: function (speed) {
        walk.holdSpeed = clamp(speed || 0, -1.5, 1.5);
        if (Math.abs(walk.holdSpeed) > 0.001) walk.autoDolly = false;
      },
      nudgeLook: function (dYaw, dPitch) {
        walk.targetYaw = clamp(walk.targetYaw + dYaw, -0.58, 0.58);
        walk.targetPitch = clamp(walk.targetPitch + dPitch, -0.26, 0.24);
      },
      resetLook: function () {
        walk.targetYaw = 0.0;
        walk.targetPitch = 0.0;
      }
    };
  }

  return { create: create };
});
