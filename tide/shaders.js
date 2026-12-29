/* global window */
(function (global) {
  'use strict';

  var VERTEX_SHADER = `#version 300 es
precision highp float;

out vec2 vUv;

void main() {
  // Full-screen triangle via gl_VertexID (no vertex buffer needed)
  vec2 pos = vec2(
    (gl_VertexID == 1) ? 3.0 : -1.0,
    (gl_VertexID == 2) ? 3.0 : -1.0
  );
  vUv = pos * 0.5 + 0.5;
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

  var FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vUv;
out vec4 fragColor;

uniform vec2 uResolution;
uniform float uTime;
uniform float uWavePhase;
uniform float uTimeOfDay;
uniform float uSunElevation;
uniform float uTideLevel;
uniform float uFogDensity;
uniform float uWindSpeed;
uniform float uBeamAngle;
uniform float uFoghornPulse;
uniform vec2 uPointer;

// Ripples: (worldX, worldZ, startTime, strength)
uniform vec4 uRipples[10];
uniform int uActiveRipples;
// Lanterns: (worldX, worldZ, spawnTime, hueOffset)
uniform vec4 uLanterns[12];
uniform int uLanternCount;

const float PI = 3.14159265359;
const float TAU = 6.28318530718;

// Shared camera constants (mirrored in ocean-engine.js for exact picking)
const float CAM_FOV_TAN = 0.56;
const float CAM_BASE_Y = 2.45;
const float CAM_BASE_PITCH = -0.055;

// Headland & Lighthouse world coordinates
const vec2 LH_XZ = vec2(21.5, 68.0);
const float LH_BASE_Y = 4.1;
const float LH_TOWER_H = 7.6;
const float LH_LANTERN_Y = LH_BASE_Y + LH_TOWER_H;

// Safe math helpers (GLSL ES 3.00 forbids smoothstep(hi, lo, x) and pow(neg, 2.0))
float sq(float x) {
  return x * x;
}

float invSmooth(float lo, float hi, float x) {
  return 1.0 - smoothstep(lo, hi, x);
}

// Convert sRGB color (0..1) to linear light space for physically accurate lighting & tone mapping
vec3 toLinear(vec3 c) {
  return pow(max(c, vec3(0.0)), vec3(2.2));
}

// --- Hashing & Procedural Noise ---
float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec2 hash22(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * vec3(0.1031, 0.1030, 0.0973));
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.xx + p3.yz) * p3.zy);
}

float noise2D(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Value noise + exact analytic partial derivatives: returns vec3(value, d/dx, d/dy)
vec3 noise2DGrad(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  vec2 du = 6.0 * f * (1.0 - f);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  float k1 = b - a;
  float k2 = c - a;
  float k3 = a - b - c + d;
  return vec3(
    a + k1 * u.x + k2 * u.y + k3 * u.x * u.y,
    (k1 + k3 * u.y) * du.x,
    (k2 + k3 * u.x) * du.y
  );
}

// Interleaved Gradient Noise (Jimenez 2014) for ultra-smooth low-step volumetric dithering
float ign(vec2 fragCoord) {
  return fract(52.9829189 * fract(dot(fragCoord, vec2(0.06711056, 0.00583715))));
}

float fbm2(vec2 p) {
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  float v = 0.5 * noise2D(p);
  p = rot * p * 2.03 + vec2(17.1, 31.7);
  v += 0.25 * noise2D(p);
  return v * 1.3333333;
}

float fbm3(vec2 p) {
  mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);
  float v = 0.5 * noise2D(p);
  p = rot * p * 2.03 + vec2(17.1, 31.7);
  v += 0.25 * noise2D(p);
  p = rot * p * 2.03 + vec2(17.1, 31.7);
  v += 0.125 * noise2D(p);
  return v * 1.1428571;
}

// --- Celestial & Atmosphere State (all colors in linear light space) ---
struct SkyState {
  vec3 sunDir;
  vec3 moonDir;
  vec3 zenithCol;
  vec3 midCol;
  vec3 horizonCol;
  vec3 sunCol;
  vec3 moonCol;
  vec3 fogCol;
  vec3 waterDeepCol;
  vec3 waterScatterCol;
  float dayFactor;
  float twilightFactor;
  float nightFactor;
  float beamStrength;
};

SkyState computeSkyState() {
  SkyState s;
  float el = uSunElevation;

  // Sun azimuth sweeps gently across the ocean horizon (west-left at dusk, east-right at dawn)
  float hourAngle = (uTimeOfDay - 12.25) / 24.0 * TAU;
  float sunAz = -sin(hourAngle) * 0.68 - 0.14;
  s.sunDir = normalize(vec3(sin(sunAz) * cos(el), sin(el), cos(sunAz) * cos(el)));

  // Moon hangs quietly in the upper-left coastal sky during dusk/night
  float moonEl = clamp(-el * 0.68 + 0.26, -0.35, 0.58);
  float moonAz = -0.36 + 0.12 * sin(hourAngle * 0.5);
  s.moonDir = normalize(vec3(sin(moonAz) * cos(moonEl), sin(moonEl), cos(moonAz) * cos(moonEl)));

  // Smooth atmospheric regime weights
  s.dayFactor = smoothstep(-0.02, 0.30, el);
  s.nightFactor = invSmooth(-0.28, -0.04, el);
  s.twilightFactor = clamp(1.0 - abs(el + 0.045) / 0.22, 0.0, 1.0);
  s.twilightFactor = s.twilightFactor * s.twilightFactor * (3.0 - 2.0 * s.twilightFactor);

  // Dawn vs Dusk palette nuance (dawn ~05:45 has cool celadon-slate zenith + soft rose-apricot horizon)
  float isDawn = invSmooth(6.5, 11.5, uTimeOfDay) * smoothstep(2.5, 5.2, uTimeOfDay);

  // --- Museum-grade coastal palette converted cleanly to linear space ---
  // Day: warm sea-salt paper horizon (#F2EFE8), celadon mist (#6B8388), serene coastal slate zenith
  vec3 dayZenith   = toLinear(vec3(0.46, 0.60, 0.66));
  vec3 dayMid      = toLinear(vec3(0.72, 0.80, 0.81));
  vec3 dayHorizon  = toLinear(vec3(0.949, 0.937, 0.910)); // #F2EFE8
  vec3 dayFog      = toLinear(vec3(0.76, 0.82, 0.81));

  // Blue Hour (default 19.2): deep indigo-slate zenith (#142230), warm apricot-amber horizon (#DF9E63)
  vec3 duskZenith  = toLinear(mix(vec3(0.078, 0.133, 0.188), vec3(0.24, 0.34, 0.42), isDawn)); // #142230 dusk / soft slate dawn
  vec3 duskMid     = toLinear(mix(vec3(0.145, 0.235, 0.320), vec3(0.46, 0.56, 0.60), isDawn));
  vec3 duskHorizon = toLinear(mix(vec3(0.875, 0.620, 0.388), vec3(0.910, 0.770, 0.640), isDawn)); // #DF9E63 dusk / warm alabaster-apricot dawn
  vec3 duskFog     = toLinear(mix(vec3(0.20, 0.26, 0.33), vec3(0.56, 0.63, 0.65), isDawn));

  // Night (23.5): deep ink sky & ocean (#08111A)
  vec3 nightZenith  = toLinear(vec3(0.025, 0.048, 0.082));
  vec3 nightMid     = toLinear(vec3(0.045, 0.082, 0.128));
  vec3 nightHorizon = toLinear(vec3(0.088, 0.145, 0.202));
  vec3 nightFog     = toLinear(vec3(0.062, 0.105, 0.148));

  // Blend regimes seamlessly
  vec3 baseZenith  = mix(nightZenith, dayZenith, s.dayFactor);
  vec3 baseMid     = mix(nightMid, dayMid, s.dayFactor);
  vec3 baseHorizon = mix(nightHorizon, dayHorizon, s.dayFactor);
  vec3 baseFog     = mix(nightFog, dayFog, s.dayFactor);

  s.zenithCol  = mix(baseZenith, duskZenith, s.twilightFactor * 0.92);
  s.midCol     = mix(baseMid, duskMid, s.twilightFactor * 0.88);
  s.horizonCol = mix(baseHorizon, duskHorizon, s.twilightFactor * 0.94);
  s.fogCol     = mix(baseFog, duskFog, s.twilightFactor * 0.85);

  // Subtle celadon coastal mist tint in daylight (#6B8388)
  s.fogCol = mix(s.fogCol, toLinear(vec3(0.420, 0.514, 0.533)), s.dayFactor * uFogDensity * 0.32);

  // Sun & moon light colors (linear)
  s.sunCol = toLinear(mix(vec3(0.95, 0.64, 0.36), vec3(1.0, 0.96, 0.89), smoothstep(-0.02, 0.36, el)));
  s.moonCol = toLinear(vec3(0.78, 0.86, 0.95));

  // Ocean body & subsurface scatter colors (linear)
  vec3 dayDeep   = toLinear(vec3(0.09, 0.22, 0.27));
  vec3 duskDeep  = toLinear(vec3(0.086, 0.165, 0.212)); // #162A36
  vec3 nightDeep = toLinear(vec3(0.031, 0.067, 0.102)); // #08111A
  s.waterDeepCol = mix(mix(nightDeep, dayDeep, s.dayFactor), duskDeep, s.twilightFactor * 0.92);

  vec3 dayScatter   = toLinear(vec3(0.16, 0.46, 0.48));
  vec3 duskScatter  = toLinear(vec3(0.11, 0.30, 0.34));
  vec3 nightScatter = toLinear(vec3(0.04, 0.11, 0.15));
  s.waterScatterCol = mix(mix(nightScatter, dayScatter, s.dayFactor), duskScatter, s.twilightFactor * 0.82);

  // Lighthouse beam: vivid at night & blue hour, gentle at dawn, subtle in day fog
  float darkVis = invSmooth(-0.06, 0.06, el);
  s.beamStrength = clamp(darkVis * 1.05 + uFogDensity * 0.14 * (1.0 - s.dayFactor * 0.6) + uFoghornPulse * 0.55, 0.06, 1.45);

  return s;
}

// --- Procedural Starfield (3 crisp scales for rich starry night sky) ---
vec3 renderStars(vec3 rd, float visibility) {
  if (visibility <= 0.001 || rd.y <= 0.015) return vec3(0.0);

  vec2 domeUv = rd.xz / (rd.y + 0.26);
  vec3 stars = vec3(0.0);

  for (int layer = 0; layer < 3; layer++) {
    float scale = (layer == 0) ? 58.0 : (layer == 1 ? 125.0 : 220.0);
    vec2 gv = domeUv * scale;
    vec2 id = floor(gv);
    vec2 f = fract(gv) - 0.5;

    vec2 rnd = hash22(id + float(layer) * 91.7);
    float prob = (layer == 0) ? 0.962 : (layer == 1 ? 0.966 : 0.972);
    if (rnd.x > prob) {
      vec2 offset = (rnd - 0.5) * 0.62;
      float d = length(f - offset);
      float size = (layer == 0) ? 0.062 : (layer == 1 ? 0.052 : 0.044);
      float core = invSmooth(0.0, size, d);
      float twinkle = 0.70 + 0.30 * sin(uTime * (1.1 + rnd.y * 2.6) + rnd.x * 47.0);
      // Warm ivory to pale steel-blue star temperatures (linear)
      vec3 starCol = toLinear(mix(vec3(0.99, 0.91, 0.78), vec3(0.78, 0.88, 1.0), rnd.y));
      float mag = (layer == 0) ? 1.85 : (layer == 1 ? 0.95 : 0.45);
      stars += starCol * core * core * twinkle * mag;
    }
  }

  float altMask = smoothstep(0.025, 0.26, rd.y);
  float mistFade = 1.0 - uFogDensity * 0.45;
  return stars * visibility * altMask * mistFade;
}

// --- Atmospheric Sky Evaluation (linear light space) ---
vec3 evalSky(vec3 rd, SkyState sky, bool includeDetails) {
  float y = clamp(rd.y, 0.0, 1.0);

  // Rayleigh-inspired vertical atmospheric gradient
  float hBand = pow(1.0 - y, 5.2);
  float midBand = pow(1.0 - y, 1.75);

  vec3 col = mix(sky.zenithCol, sky.midCol, midBand);
  col = mix(col, sky.horizonCol, hBand);

  // Azimuthal warm glow around sun direction near horizon (Mie forward scattering)
  float sunCos = max(dot(rd, sky.sunDir), 0.0);
  float sunAzDot = max(dot(normalize(vec3(rd.x, 0.0, rd.z)), normalize(vec3(sky.sunDir.x, 0.0, sky.sunDir.z))), 0.0);

  // Warm apricot-amber twilight ribbon along the horizon
  float horizonGlow = pow(1.0 - y, 10.0) * (0.35 + 0.65 * pow(sunAzDot, 2.4));
  col += sky.sunCol * horizonGlow * (sky.twilightFactor * 0.45 + sky.dayFactor * 0.12);

  // Solar aureole & disc
  float sunAbove = smoothstep(-0.03, 0.05, sky.sunDir.y);
  float mieHalo = pow(sunCos, 12.0) * 0.18 + pow(sunCos, 96.0) * 0.42;
  col += sky.sunCol * mieHalo * (0.20 * sky.twilightFactor + 0.75 * sunAbove);

  if (includeDetails) {
    float sunDisc = smoothstep(0.99935, 0.99972, sunCos) * sunAbove;
    col += sky.sunCol * sunDisc * 3.5;

    // Moon disc & soft silver halo (visible in blue hour & night)
    float moonVis = invSmooth(-0.03, 0.15, uSunElevation) * smoothstep(-0.02, 0.08, sky.moonDir.y);
    if (moonVis > 0.001) {
      float moonCos = max(dot(rd, sky.moonDir), 0.0);
      float moonHalo = pow(moonCos, 24.0) * 0.045 + pow(moonCos, 180.0) * 0.16;
      col += sky.moonCol * moonHalo * moonVis * (1.0 + uFogDensity * 0.35);

      float moonEdge = smoothstep(0.99945, 0.99964, moonCos);
      if (moonEdge > 0.001) {
        vec3 moonRight = normalize(cross(vec3(0.0, 1.0, 0.0), sky.moonDir));
        vec3 moonUp = cross(sky.moonDir, moonRight);
        vec2 mUv = vec2(dot(rd - sky.moonDir, moonRight), dot(rd - sky.moonDir, moonUp)) * 32.0;
        float maria = 0.82 + 0.18 * noise2D(mUv * 2.5 + 3.1);
        float phaseBias = mix(-0.42, 0.92, uTideLevel);
        float phaseShade = smoothstep(-0.22, 0.42, mUv.x + phaseBias);
        col = mix(col, sky.moonCol * 1.45 * maria * (0.28 + 0.72 * phaseShade), moonEdge * moonVis);
      }
    }

    // Procedural twinkling stars (skip entirely in daytime)
    if (sky.nightFactor > 0.01 || uSunElevation < -0.01) {
      float starVis = invSmooth(-0.22, -0.02, uSunElevation);
      if (starVis > 0.005) {
        col += renderStars(rd, starVis);
      }
    }

    // Subtle wispy high coastal clouds
    if (rd.y > 0.025) {
      vec2 cloudUv = rd.xz / (rd.y + 0.15) * 0.55;
      cloudUv += vec2(uTime * 0.007 * (0.4 + uWindSpeed), uTime * 0.0025);
      float c1 = fbm3(cloudUv * 1.4);
      float c2 = fbm2(cloudUv * 2.8 - vec2(uTime * 0.004, 0.0));
      float cloud = smoothstep(0.52, 0.84, c1 * 0.68 + c2 * 0.32);
      cloud *= smoothstep(0.025, 0.22, rd.y) * invSmooth(0.22, 0.84, rd.y);

      vec3 cloudLit = mix(sky.midCol * 1.15, sky.horizonCol * 0.95, 0.45 + 0.55 * pow(sunAzDot, 2.0));
      cloudLit = mix(cloudLit, toLinear(vec3(0.95, 0.94, 0.91)), sky.dayFactor * 0.42);
      cloudLit *= mix(1.0, 0.36, sky.nightFactor);
      col = mix(col, cloudLit, cloud * (0.26 + uFogDensity * 0.14));
    }
  }

  // Horizon atmospheric mist veil (subtle & calibrated so it never washes out the upper sky)
  float mistBand = exp(-y * mix(18.0, 8.0, uFogDensity));
  col = mix(col, sky.fogCol, mistBand * (0.18 + uFogDensity * 0.40));

  return col;
}

// --- Ocean Wave Field (Single-pass analytic height + gradient: 4x fewer ops than finite diff) ---
// Pre-normalized directional swell vectors
const vec2 SWELL_DIR0 = vec2( 0.159546,  0.987191);
const vec2 SWELL_DIR1 = vec2(-0.381762,  0.924261);
const vec2 SWELL_DIR2 = vec2( 0.622236,  0.782830);
const vec2 SWELL_DIR3 = vec2(-0.741222,  0.671260);
const vec2 SWELL_DIR4 = vec2( 0.319225,  0.947679);
const vec2 SWELL_DIR5 = vec2(-0.552375,  0.833596);

void addSwell(vec2 p, vec2 dir, float freq, float speed, float steep, float amp, float wp, inout float h, inout vec2 grad) {
  float x = dot(p, dir) * freq + wp * speed;
  float x2 = 2.0 * x - 0.55;
  float halfAmp = amp * 0.5;
  h += (sin(x) + steep * 0.20 * sin(x2)) * halfAmp;
  float dh = (cos(x) + steep * 0.40 * cos(x2)) * halfAmp * freq;
  grad += dir * dh;
}

// Lightweight primary swell height for near-camera ray refinement & lantern bobbing
float oceanSwellHeight(vec2 p) {
  float wind = mix(0.52, 1.32, uWindSpeed);
  float ampScale = mix(0.78, 1.18, uTideLevel) * wind;
  float wp = uWavePhase;
  float h = 0.0;
  float x0 = dot(p, SWELL_DIR0) * 0.36 + wp * 1.00;
  h += (sin(x0) + 0.48 * 0.20 * sin(2.0 * x0 - 0.55)) * 0.09;
  float x1 = dot(p, SWELL_DIR1) * 0.58 + wp * 1.26;
  h += (sin(x1) + 0.42 * 0.20 * sin(2.0 * x1 - 0.55)) * 0.065;
  float x2 = dot(p, SWELL_DIR2) * 0.94 + wp * 1.62;
  h += (sin(x2) + 0.35 * 0.20 * sin(2.0 * x2 - 0.55)) * 0.0425;
  float x3 = dot(p, SWELL_DIR3) * 1.48 + wp * 2.04;
  h += (sin(x3) + 0.28 * 0.20 * sin(2.0 * x3 - 0.55)) * 0.0275;
  return h * ampScale;
}

// Returns vec3(height, dH/dx, dH/dz) in a single analytic pass
vec3 oceanHeightAndGrad(vec2 p, float dist) {
  float wind = mix(0.52, 1.32, uWindSpeed);
  float ampScale = mix(0.78, 1.18, uTideLevel) * wind;
  float wp = uWavePhase;

  float h = 0.0;
  vec2 grad = vec2(0.0);

  // 6 multi-scale directional swells with exact analytic derivatives
  addSwell(p, SWELL_DIR0, 0.36, 1.00, 0.48, 0.18,  wp, h, grad);
  addSwell(p, SWELL_DIR1, 0.58, 1.26, 0.42, 0.13,  wp, h, grad);
  addSwell(p, SWELL_DIR2, 0.94, 1.62, 0.35, 0.085, wp, h, grad);
  addSwell(p, SWELL_DIR3, 1.48, 2.04, 0.28, 0.055, wp, h, grad);
  addSwell(p, SWELL_DIR4, 2.25, 2.48, 0.20, 0.032, wp, h, grad);
  addSwell(p, SWELL_DIR5, 3.40, 2.95, 0.15, 0.018, wp, h, grad);

  // Distance-attenuated capillary wind ripples with analytic noise gradients
  float detailAtten = 1.0 / (1.0 + dist * 0.038);
  if (detailAtten > 0.04) {
    float capScale = detailAtten * mix(0.68, 1.38, uWindSpeed);
    vec3 n1 = noise2DGrad(p * 0.95 + vec2(0.0, wp * 0.68));
    vec3 n2 = noise2DGrad(p * 2.15 + vec2(wp * 0.40, -wp * 0.92));
    float capH = (n1.x - 0.5) * 0.095 + (n2.x - 0.5) * 0.048;
    vec2 capG = n1.yz * (0.095 * 0.95) + n2.yz * (0.048 * 2.15);

    // 3rd high-frequency capillary octave only in near/mid-field where it resolves cleanly
    if (dist < 42.0) {
      float oct3Fade = invSmooth(24.0, 42.0, dist);
      vec3 n3 = noise2DGrad(p * 4.40 + vec2(-wp * 0.55, wp * 1.15));
      capH += (n3.x - 0.5) * 0.022 * oct3Fade;
      capG += n3.yz * (0.022 * 4.40 * oct3Fade);
    }

    h += capH * capScale;
    grad += capG * capScale;
  }

  h *= ampScale;
  grad *= ampScale;

  // Interactive expanding water ripples (guarded by uActiveRipples so 0 active costs 0)
  for (int i = 0; i < 10; i++) {
    if (i >= uActiveRipples) break;
    vec4 rp = uRipples[i];
    float age = uTime - rp.z;
    if (age > 0.0 && age < 6.5) {
      vec2 diff = p - rp.xy;
      float d = length(diff);
      float radius = age * 4.4;
      float dr = d - radius;
      if (abs(dr) < 8.5) {
        float env = exp(-abs(dr) * 0.72) * exp(-age * 0.58) * exp(-d * 0.035) * rp.w * 0.16;
        float phase = dr * 3.8;
        float sW = sin(phase);
        float cW = cos(phase);
        h += sW * env;
        float dHdd = (cW * 3.8 - sW * (0.72 * sign(dr) + 0.035)) * env;
        grad += (diff / max(d, 0.001)) * dHdd;
      }
    }
  }

  return vec3(h, grad);
}

// --- Headland & Lighthouse Geometry ---
float headlandProfile(float x) {
  // Coastal basalt promontory rising smoothly out of the sea around LH_XZ.x = 21.5
  float rel = x - LH_XZ.x;
  float mainRidge = exp(-sq((rel - 3.5) / 14.5)) * 4.65;
  float promontory = exp(-sq(rel / 6.2)) * 1.45;
  float farShoulder = exp(-sq((rel - 16.0) / 16.0)) * 3.4;
  float crag = (noise2D(vec2(x * 0.28, 4.2)) - 0.45) * 1.15
             + (noise2D(vec2(x * 0.85, 9.7)) - 0.5) * 0.35;
  float h = mainRidge + promontory + farShoulder + crag * smoothstep(-10.0, 4.0, rel);
  return h - (uTideLevel - 0.5) * 0.45;
}

// Evaluate headland + lighthouse silhouette for a ray (anchored all the way down to waterY!)
// Returns vec4(linearColor, alpha)
vec4 evalHeadlandAndLighthouse(vec3 ro, vec3 rd, SkyState sky, float waterY) {
  if (rd.z <= 0.05) return vec4(0.0);
  float tPlane = (LH_XZ.y - ro.z) / rd.z;
  if (tPlane <= 0.0) return vec4(0.0);

  vec3 hit = ro + rd * tPlane;
  float yAboveWater = hit.y - waterY;

  // Fast bounding-box early-out for rays nowhere near headland or lighthouse
  if (yAboveWater < -0.15 || yAboveWater > LH_TOWER_H + 2.2 || hit.x < -14.0) {
    return vec4(0.0);
  }

  // Atmospheric distance fog factor for headland (smooth, subtle)
  float fogAmt = 1.0 - exp(-tPlane * mix(0.0045, 0.014, uFogDensity));

  // 1. Rocky Headland Silhouette (extends cleanly down to yAboveWater = 0.0 so it sits IN the water)
  float cliffH = headlandProfile(hit.x);
  if (yAboveWater <= cliffH + 0.14 && yAboveWater >= -0.08 && cliffH > 0.08) {
    float topAA = invSmooth(cliffH - 0.08, cliffH + 0.14, yAboveWater);
    float waterContactAA = smoothstep(-0.08, 0.04, yAboveWater);
    float alpha = topAA * waterContactAA;

    float rockTex = noise2D(vec2(hit.x * 0.9, yAboveWater * 1.8));
    vec3 rockBase = mix(toLinear(vec3(0.055, 0.082, 0.105)), toLinear(vec3(0.18, 0.22, 0.24)), sky.dayFactor);
    rockBase = mix(rockBase, toLinear(vec3(0.085, 0.115, 0.142)), sky.twilightFactor * 0.7);
    rockBase *= (0.82 + 0.36 * rockTex);

    // Soft rim light on upper cliff edge facing sun
    float topRim = smoothstep(cliffH - 0.65, cliffH, yAboveWater);
    rockBase += sky.sunCol * topRim * (sky.twilightFactor * 0.12 + sky.dayFactor * 0.08);

    // Subtle warm spill from the lighthouse lantern onto the rocks directly below
    float dLantern = length(hit.xy - vec2(LH_XZ.x, waterY + LH_LANTERN_Y));
    rockBase += toLinear(vec3(0.96, 0.74, 0.42)) * exp(-dLantern * 0.24) * 0.12 * sky.beamStrength;

    // Shoreline whitewater / surf collar right at water contact (yAboveWater ~ 0..0.38)
    float surfWave = 0.16 + 0.10 * sin(hit.x * 0.9 + uWavePhase * 1.1) + 0.06 * sin(hit.x * 2.3 - uWavePhase * 1.7);
    float foamLine = invSmooth(surfWave - 0.04, surfWave + 0.18, yAboveWater) * smoothstep(-0.06, 0.03, yAboveWater);
    vec3 foamCol = mix(sky.fogCol * 1.15, toLinear(vec3(0.88, 0.89, 0.87)), 0.35 + 0.45 * sky.dayFactor);
    foamCol *= mix(0.28, 0.95, sky.dayFactor + sky.twilightFactor * 0.42);
    rockBase = mix(rockBase, foamCol, foamLine * 0.68);

    vec3 finalRock = mix(rockBase, sky.fogCol, fogAmt * 0.65);
    return vec4(finalRock, alpha);
  }

  // 2. Slender Lighthouse Tower at LH_XZ.x
  float dx = hit.x - LH_XZ.x;
  float towerY = yAboveWater - LH_BASE_Y;
  if (abs(dx) < 2.2 && towerY >= -0.6 && towerY <= LH_TOWER_H + 1.8) {
    float hNorm = clamp(towerY / (LH_TOWER_H - 0.9), 0.0, 1.0);
    float towerRadius = mix(0.68, 0.41, hNorm);

    // Main tapered masonry shaft
    if (towerY >= -0.5 && towerY <= LH_TOWER_H - 0.85) {
      float mask = invSmooth(towerRadius - 0.05, towerRadius + 0.06, abs(dx));
      if (mask > 0.001) {
        float nx = clamp(dx / max(towerRadius, 0.01), -1.0, 1.0);
        float nz = sqrt(max(0.0, 1.0 - nx * nx));
        vec3 nCyl = normalize(vec3(nx, 0.05, -nz));
        float sunLit = max(dot(nCyl, sky.sunDir), 0.0);

        vec3 stoneCol = mix(toLinear(vec3(0.14, 0.18, 0.23)), toLinear(vec3(0.88, 0.86, 0.81)), sky.dayFactor);
        stoneCol = mix(stoneCol, toLinear(vec3(0.26, 0.30, 0.35)), sky.twilightFactor * 0.65);
        stoneCol *= (0.55 + 0.55 * sunLit);
        stoneCol += toLinear(vec3(0.96, 0.76, 0.45)) * smoothstep(0.58, 1.0, hNorm) * 0.14 * sky.beamStrength;

        // Dark gallery band near top
        float band = smoothstep(0.90, 0.94, hNorm);
        stoneCol = mix(stoneCol, toLinear(vec3(0.06, 0.08, 0.10)), band * 0.82);

        vec3 finalTower = mix(stoneCol, sky.fogCol, fogAmt * 0.55);
        return vec4(finalTower, mask);
      }
    }

    // Gallery deck rim
    if (towerY > LH_TOWER_H - 0.92 && towerY <= LH_TOWER_H - 0.58) {
      float deckMask = invSmooth(0.52, 0.64, abs(dx));
      if (deckMask > 0.001) {
        vec3 deckCol = mix(toLinear(vec3(0.05, 0.07, 0.09)), sky.fogCol, fogAmt * 0.50);
        return vec4(deckCol, deckMask);
      }
    }

    // Glowing Glass Lantern Room (warm golden-amber core, never blown out to flat white)
    if (towerY > LH_TOWER_H - 0.58 && towerY <= LH_TOWER_H + 0.45) {
      float glassMask = invSmooth(0.33, 0.43, abs(dx));
      if (glassMask > 0.001) {
        vec3 warmCore = toLinear(vec3(1.0, 0.84, 0.52)) * (0.95 + sky.beamStrength * 1.15 + uFoghornPulse * 0.95);
        float mullion = invSmooth(0.015, 0.04, abs(abs(dx) - 0.18));
        warmCore *= (1.0 - mullion * 0.45);
        vec3 finalGlass = mix(warmCore, sky.fogCol, fogAmt * 0.18);
        return vec4(finalGlass, glassMask);
      }
    }

    // Conical Cupola Roof & Finial
    if (towerY > LH_TOWER_H + 0.45 && towerY <= LH_TOWER_H + 1.45) {
      float roofT = (towerY - (LH_TOWER_H + 0.45)) / 0.75;
      float roofR = max(0.04, mix(0.49, 0.02, clamp(roofT, 0.0, 1.0)));
      float roofMask = invSmooth(max(0.0, roofR - 0.04), roofR + 0.05, abs(dx));
      if (roofMask > 0.001) {
        vec3 roofCol = mix(toLinear(vec3(0.06, 0.08, 0.10)), sky.fogCol, fogAmt * 0.50);
        return vec4(roofCol, roofMask);
      }
    }
  }

  return vec4(0.0);
}

// --- Volumetric Rotating Lighthouse Beam (Crisp narrow warm-amber searchlight, zero clipping seam) ---
vec3 evalVolumetricBeam(vec3 ro, vec3 rd, float maxDist, float headlandAlpha, SkyState sky, float waterY) {
  vec3 lanternPos = vec3(LH_XZ.x, waterY + LH_LANTERN_Y, LH_XZ.y);
  // Dual-beam Fresnel optic rotating smoothly in XZ plane, pitched slightly downward toward the sea
  vec3 beamDir = normalize(vec3(cos(uBeamAngle), -0.045, sin(uBeamAngle)));

  vec3 toLantern = lanternPos - ro;
  float distToLantern = length(toLantern);
  vec3 dirToLantern = toLantern / distToLantern;
  float viewAlign = max(dot(rd, dirToLantern), 0.0);

  // Subtle lens pulse when beam sweeps toward camera
  float facingCam = max(dot(beamDir, -dirToLantern), 0.0);
  float facingCam2 = max(dot(-beamDir, -dirToLantern), 0.0) * 0.5;
  float flash = pow(facingCam, 18.0) + pow(facingCam2, 22.0);

  // Rich linear warm amber (#F6C87E -> linear gold-amber so it stays golden through ACES)
  vec3 amberCol = toLinear(vec3(0.965, 0.755, 0.425));
  vec3 coreCol  = toLinear(vec3(1.000, 0.875, 0.620));

  vec3 accum = vec3(0.0);

  // 1. Tight, refined Fresnel lantern glow (never swallows the tower, no discontinuous distance cutoff!)
  float haloTight = pow(viewAlign, 900.0) * 0.28 + pow(viewAlign, 6500.0) * 1.10;
  float flareTight = pow(viewAlign, 260.0) * flash * 0.24 + pow(viewAlign, 2400.0) * flash * 1.15;
  // Slightly attenuate halo if ray is hitting solid rock below the lantern
  float rockOcclude = 1.0 - headlandAlpha * 0.72;
  accum += mix(amberCol, coreCol, 0.45) * (haloTight + flareTight) * sky.beamStrength * rockOcclude;

  // Foghorn pulse: serene expanding luminous mist ring around the lantern
  if (uFoghornPulse > 0.005) {
    float pulseRadius = (1.0 - uFoghornPulse) * 0.14;
    float angDist = acos(clamp(viewAlign, -1.0, 1.0));
    float ring = exp(-sq((angDist - pulseRadius) * 32.0)) * uFoghornPulse;
    float corePulse = exp(-angDist * 26.0) * uFoghornPulse * 0.35;
    accum += amberCol * (ring * 0.45 + corePulse) * (0.55 + uFogDensity * 0.75);
  }

  // 2. Raymarched Narrow Volumetric Searchlight Cone in coastal mist
  // Analytic sphere + beam-axis bounding-cone early-out + 8 IGN-dithered steps
  float scatterDensity = mix(0.32, 1.05, uFogDensity) * sky.beamStrength;
  if (scatterDensity > 0.035) {
    // Bounding sphere around lantern (radius 76m)
    float proj = dot(toLantern, rd);
    float d2Sphere = dot(toLantern, toLantern) - proj * proj;
    if (d2Sphere < 5776.0) { // 76^2
      float halfChord = sqrt(5776.0 - d2Sphere);
      float tStart = max(6.0, proj - halfChord);
      float tEnd = min(maxDist, proj + halfChord);

      if (tEnd > tStart) {
        // Analytic ray-to-beam-axis closest approach for early-out & interval tightening
        vec3 w0 = ro - lanternPos;
        float bDot = dot(rd, beamDir);
        float denom = 1.0 - bDot * bDot;
        bool mayHitCone = true;

        if (denom > 0.04) {
          float dDot = dot(rd, w0);
          float eDot = dot(beamDir, w0);
          float tClosest = clamp((bDot * eDot - dDot) / denom, tStart, tEnd);
          float sClosest = clamp((eDot - bDot * dDot) / denom, -76.0, 76.0);
          vec3 sep = (w0 + rd * tClosest) - beamDir * sClosest;
          float coneBoundR = abs(sClosest) * 0.22 + 3.5;
          if (dot(sep, sep) > coneBoundR * coneBoundR) {
            mayHitCone = false;
          } else if (denom > 0.12) {
            float halfSpan = (abs(sClosest) * 0.22 + 4.5) * inversesqrt(denom);
            tStart = max(tStart, tClosest - halfSpan);
            tEnd = min(tEnd, tClosest + halfSpan);
          }
        }

        if (mayHitCone && tEnd > tStart) {
          float stepLen = (tEnd - tStart) * 0.125; // 8 steps
          float jitter = ign(gl_FragCoord.xy + fract(uTime * 11.3) * 37.0);
          float volSum = 0.0;

          for (int i = 0; i < 8; i++) {
            float t = tStart + (float(i) + jitter) * stepLen;
            vec3 p = ro + rd * t;
            vec3 rel = p - lanternPos;
            float r2 = dot(rel, rel);
            if (r2 > 0.64 && r2 < 5776.0) {
              float r = sqrt(r2);
              vec3 uRel = rel / r;
              float align = dot(uRel, beamDir);
              float cone1 = smoothstep(0.986, 0.9992, max(align, 0.0));
              float cone2 = smoothstep(0.990, 0.9994, max(-align, 0.0)) * 0.42;
              float cone = cone1 + cone2;

              if (cone > 0.001) {
                float atten = 1.0 / (1.0 + r * 0.048 + r2 * 0.0011);
                float mistTex = 0.74 + 0.26 * noise2D(p.xz * 0.07 + vec2(uTime * 0.05, -uTime * 0.03));
                float heightBias = exp(-max(p.y - waterY - 14.0, 0.0) * 0.05);
                volSum += cone * atten * mistTex * heightBias * stepLen;
              }
            }
          }
          accum += amberCol * volSum * scatterDensity * 0.058;
        }
      }
    }
  }

  return accum;
}

// --- Floating Paper Sea Lanterns (Warm Amber-Gold Paper Glow + Rich Golden Water Reflections) ---
vec3 lanternColor(float hueOffset) {
  // Rich linear honey-gold to warm persimmon-amber (stays warmly saturated through ACES)
  vec3 c1 = toLinear(vec3(0.99, 0.74, 0.34));
  vec3 c2 = toLinear(vec3(0.96, 0.56, 0.22));
  vec3 c3 = toLinear(vec3(0.99, 0.82, 0.46));
  float t = fract(hueOffset + 0.5);
  return (t < 0.5) ? mix(c1, c2, t * 2.0) : mix(c2, c3, (t - 0.5) * 2.0);
}

vec3 evalLanternsDirect(vec3 ro, vec3 rd, float maxDist, float waterY, SkyState sky) {
  if (uLanternCount <= 0) return vec3(0.0);
  vec3 col = vec3(0.0);
  float duskBoost = mix(0.65, 1.25, 1.0 - sky.dayFactor * 0.65);

  for (int i = 0; i < 12; i++) {
    if (i >= uLanternCount) break;
    vec4 L = uLanterns[i];
    float age = max(0.0, uTime - L.z);
    float fadeIn = smoothstep(0.0, 0.75, age);

    // Gentle tidal drift + bobbing on local swell
    vec2 lxz = L.xy + vec2(sin(uTime * 0.16 + float(i) * 1.7) * 0.20, cos(uTime * 0.12 + float(i) * 2.3) * 0.16);
    float waveY = oceanSwellHeight(lxz);
    vec3 lPos = vec3(lxz.x, waterY + waveY + 0.28, lxz.y);

    vec3 toL = lPos - ro;
    float tL = dot(toL, rd);
    if (tL > 0.5 && tL < maxDist + 1.5) {
      vec3 closest = ro + rd * tL;
      vec3 diff = closest - lPos;
      // Crisp floating paper lantern silhouette (slightly taller than wide)
      vec2 shape = vec2(length(diff.xz), diff.y * 0.76);
      float dBody = length(shape);

      float flicker = 0.93 + 0.07 * sin(uTime * 3.8 + float(i) * 5.3) * sin(uTime * 6.1 + float(i) * 2.1);
      vec3 lCol = lanternColor(L.w);

      // Crisp warm paper body (amber outer paper -> glowing honey-gold heart, never clipped to white)
      float coreRadius = 0.18;
      float bodyMask = invSmooth(coreRadius * 0.55, coreRadius * 1.15, dBody);
      float innerHeart = invSmooth(0.0, coreRadius * 0.72, dBody);
      vec3 bodyLight = mix(lCol * 0.95, lCol * 1.65 + toLinear(vec3(0.35, 0.20, 0.04)), innerHeart);

      // Tight, warm atmospheric glow halo (no wide pale blur)
      float halo = exp(-dBody * 4.8) * 0.22 + exp(-dBody * 1.8) * 0.045;

      float fogAtten = exp(-tL * mix(0.006, 0.018, uFogDensity));
      col += (bodyLight * bodyMask + lCol * halo) * flicker * fadeIn * duskBoost * fogAtten;
    }
  }
  return col;
}

vec3 evalLanternsWater(vec3 hitPos, vec3 N, vec3 V, float waterY, SkyState sky) {
  if (uLanternCount <= 0) return vec3(0.0);
  vec3 col = vec3(0.0);
  float duskBoost = mix(0.55, 1.35, 1.0 - sky.dayFactor * 0.70);
  vec3 R = reflect(-V, N);

  for (int i = 0; i < 12; i++) {
    if (i >= uLanternCount) break;
    vec4 L = uLanterns[i];
    float age = max(0.0, uTime - L.z);
    float fadeIn = smoothstep(0.0, 0.75, age);

    vec2 lxz = L.xy + vec2(sin(uTime * 0.16 + float(i) * 1.7) * 0.20, cos(uTime * 0.12 + float(i) * 2.3) * 0.16);
    vec3 lPos = vec3(lxz.x, waterY + 0.34, lxz.y);

    vec3 toL = lPos - hitPos;
    float d2 = dot(toL, toL);
    float d = sqrt(d2);
    vec3 lDir = toL / max(d, 0.001);

    float flicker = 0.93 + 0.07 * sin(uTime * 3.8 + float(i) * 5.3) * sin(uTime * 6.1 + float(i) * 2.1);
    vec3 lCol = lanternColor(L.w);

    // 1. Local warm golden pool on immediate ripples around the lantern base
    float localPool = 1.0 / (1.0 + d2 * 0.55);
    float ndl = max(dot(N, lDir), 0.0);
    col += lCol * localPool * (0.18 + 0.55 * ndl) * 0.55 * fadeIn * flicker * duskBoost;

    // 2. Elongated shimmering golden reflection column on foreground waves
    if (hitPos.z < lPos.z + 0.9) {
      float specAlign = max(dot(R, lDir), 0.0);
      float shimmer = pow(specAlign, 55.0) * 0.95 + pow(specAlign, 240.0) * 2.10;
      float colAtten = 1.0 / (1.0 + d * 0.11 + abs(hitPos.x - lPos.x) * 0.38);
      col += lCol * shimmer * colAtten * fadeIn * flicker * duskBoost;
    }
  }
  return col;
}

// --- Filmic ACES Tone Mapping ---
vec3 acesFilm(vec3 x) {
  float a = 2.51;
  float b = 0.03;
  float c = 2.43;
  float d = 0.59;
  float e = 0.14;
  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);
}

void main() {
  vec2 uv = vUv;
  vec2 ndc = uv * 2.0 - 1.0;
  float aspect = uResolution.x / max(uResolution.y, 1.0);

  // Camera basis (exact match with ocean-engine.js screenToOcean)
  float waterY = (uTideLevel - 0.5) * 0.65;
  vec3 ro = vec3(uPointer.x * 1.15, CAM_BASE_Y + waterY + uPointer.y * 0.28, 0.0);

  float yaw = uPointer.x * 0.055;
  float pitch = CAM_BASE_PITCH + uPointer.y * 0.032;

  vec3 forward = normalize(vec3(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)));
  vec3 right = normalize(cross(vec3(0.0, 1.0, 0.0), forward));
  vec3 up = cross(forward, right);

  vec3 rd = normalize(forward + right * (ndc.x * aspect * CAM_FOV_TAN) + up * (ndc.y * CAM_FOV_TAN));

  SkyState sky = computeSkyState();
  vec3 col = vec3(0.0);
  float sceneDist = 220.0;
  float headlandAlpha = 0.0;

  // Distance to headland plane z = LH_XZ.y
  float tHeadlandPlane = (rd.z > 0.05) ? ((LH_XZ.y - ro.z) / rd.z) : 1e6;

  if (rd.y >= 0.0) {
    // --- SKY & DISTANT HEADLAND ---
    col = evalSky(rd, sky, true);

    vec4 headland = evalHeadlandAndLighthouse(ro, rd, sky, waterY);
    if (headland.a > 0.001) {
      col = mix(col, headland.rgb, headland.a);
      headlandAlpha = headland.a;
    }

    // Volumetric rotating lighthouse beam across sky & coastal mist
    col += evalVolumetricBeam(ro, rd, 220.0, headlandAlpha, sky, waterY);
  } else {
    // --- OCEAN SURFACE ---
    float tBase = (waterY - ro.y) / rd.y;
    float tWater = min(tBase, 240.0);
    vec3 hitPos = ro + rd * tWater;

    // Smoothly damped height refinement so near-camera waves never bulge into a dome
    if (tWater < 60.0) {
      float nearDamp = smoothstep(3.5, 11.0, tBase);
      float h1 = oceanSwellHeight(hitPos.xz) * nearDamp * 0.72;
      tWater = (waterY + h1 - ro.y) / rd.y;
      hitPos = ro + rd * tWater;
    }
    sceneDist = tWater;

    // Single-pass analytic height + normal
    vec3 hg = oceanHeightAndGrad(hitPos.xz, tWater);
    float hFinal = hg.x;
    vec3 N = normalize(vec3(-hg.y, 1.0, -hg.z));
    float horizonFade = invSmooth(48.0, 220.0, tWater);
    N = normalize(mix(vec3(0.0, 1.0, 0.0), N, 0.28 + 0.72 * horizonFade));

    vec3 V = -rd;
    vec3 R = reflect(-V, N);
    R.y = max(R.y, 0.002);

    // Schlick Fresnel
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = 0.02 + 0.98 * pow(1.0 - ndv, 4.8);

    // Sky reflection + headland/lighthouse reflection in water
    vec3 skyRefl = evalSky(R, sky, false);
    vec4 hlRefl = evalHeadlandAndLighthouse(hitPos, R, sky, waterY);
    if (hlRefl.a > 0.001) {
      skyRefl = mix(skyRefl, hlRefl.rgb, hlRefl.a * 0.75);
    }

    // Deep water body + subsurface turquoise-teal scatter on wave crests
    vec3 waterBody = sky.waterDeepCol;
    float crestMask = smoothstep(0.02, 0.28, hFinal) * horizonFade;
    float sunBacklit = pow(max(dot(V, -sky.sunDir + N * 0.35), 0.0), 3.0);
    float sss = crestMask * (0.28 + 0.72 * sunBacklit) * (sky.dayFactor * 0.90 + sky.twilightFactor * 0.55 + 0.18);
    waterBody += sky.waterScatterCol * sss;

    col = mix(waterBody, skyRefl, clamp(fresnel * 0.88, 0.0, 0.92));

    // --- Shimmering Specular Glitter Path (Sun / Twilight / Moon) ---
    vec3 Hsun = normalize(sky.sunDir + V);
    float ndhSun = max(dot(N, Hsun), 0.0);
    float sunGlintStrength = smoothstep(-0.14, 0.12, uSunElevation);
    float specBroad = pow(ndhSun, 52.0) * 0.28;
    float specTight = pow(ndhSun, 440.0) * 2.4;

    // Grazing apricot-amber twilight glitter path at Blue Hour
    vec3 twilightDir = normalize(vec3(sky.sunDir.x, 0.065, sky.sunDir.z));
    float ndhTw = max(dot(N, normalize(twilightDir + V)), 0.0);
    float twilightGlitter = (pow(ndhTw, 68.0) * 0.32 + pow(ndhTw, 380.0) * 1.85) * sky.twilightFactor;

    vec3 glitterCol = toLinear(mix(vec3(0.96, 0.74, 0.48), vec3(1.0, 0.96, 0.88), sky.dayFactor));
    col += glitterCol * ((specBroad + specTight) * sunGlintStrength + twilightGlitter) * (0.35 + 0.65 * fresnel);

    // Moon silver-ivory glitter path at night & blue hour
    float moonVis = invSmooth(-0.04, 0.14, uSunElevation) * smoothstep(-0.02, 0.08, sky.moonDir.y);
    if (moonVis > 0.001) {
      vec3 Hmoon = normalize(sky.moonDir + V);
      float ndhMoon = max(dot(N, Hmoon), 0.0);
      float moonSpec = pow(ndhMoon, 60.0) * 0.22 + pow(ndhMoon, 400.0) * 1.65;
      col += sky.moonCol * moonSpec * moonVis * (0.30 + 0.70 * fresnel);
    }

    // --- Sweeping Lighthouse Beam Illuminating Ocean Waves ---
    vec3 lanternPos = vec3(LH_XZ.x, waterY + LH_LANTERN_Y, LH_XZ.y);
    vec3 beamDir = normalize(vec3(cos(uBeamAngle), -0.045, sin(uBeamAngle)));
    vec3 fromLantern = hitPos - lanternPos;
    float distL = length(fromLantern);
    vec3 uFromL = fromLantern / max(distL, 0.001);
    float beamHit1 = smoothstep(0.955, 0.997, max(dot(uFromL, beamDir), 0.0));
    float beamHit2 = smoothstep(0.968, 0.998, max(dot(uFromL, -beamDir), 0.0)) * 0.38;
    float beamOnWater = (beamHit1 + beamHit2) / (1.0 + distL * 0.022 + distL * distL * 0.0005);
    float waveCatch = 0.25 + 0.75 * max(dot(N, -uFromL), 0.0) + pow(max(dot(R, -uFromL), 0.0), 22.0) * 0.95;
    col += toLinear(vec3(0.965, 0.755, 0.425)) * beamOnWater * waveCatch * sky.beamStrength * 0.95;

    // --- Wind-driven Wave Crest & Reef Foam (only evaluate noise where foam can occur) ---
    float distHeadland = length((hitPos.xz - vec2(LH_XZ.x + 2.0, LH_XZ.y)) * vec2(0.075, 0.22));
    bool nearReef = distHeadland < 1.25;
    bool mayCrest = (uWindSpeed > 0.32 && horizonFade > 0.02 && hFinal > -0.08);
    if (nearReef || mayCrest) {
      float foamNoise = fbm2(hitPos.xz * 1.35 + vec2(0.0, uWavePhase * 0.35));
      float crestFoam = mayCrest
        ? smoothstep(0.20, 0.42, hFinal * 1.2 + foamNoise * 0.32) * smoothstep(0.32, 0.85, uWindSpeed) * horizonFade
        : 0.0;
      float reefFoam = nearReef
        ? invSmooth(0.55, 1.25, distHeadland) * smoothstep(0.42, 0.72, foamNoise + 0.15 * sin(uWavePhase * 1.2 - distHeadland * 6.0))
        : 0.0;
      float foam = clamp(crestFoam * 0.48 + reefFoam * 0.62, 0.0, 0.82);
      if (foam > 0.001) {
        vec3 foamCol = mix(sky.fogCol * 1.10, toLinear(vec3(0.90, 0.89, 0.86)), 0.32 + 0.48 * sky.dayFactor);
        foamCol += toLinear(vec3(0.965, 0.755, 0.425)) * beamOnWater * sky.beamStrength * 0.45;
        col = mix(col, foamCol, foam);
      }
    }

    // --- Floating Sea Lantern Reflections & Local Water Glow ---
    if (uLanternCount > 0) {
      col += evalLanternsWater(hitPos, N, V, waterY, sky);
    }

    // --- Distance Atmospheric Fog Blend into Horizon ---
    float waterFog = 1.0 - exp(-tWater * mix(0.0065, 0.019, uFogDensity));
    vec3 horizonRef = evalSky(normalize(vec3(rd.x, 0.001, rd.z)), sky, false);
    col = mix(col, horizonRef, clamp(waterFog, 0.0, 1.0));

    // Anchor Headland Base in the Ocean! (When ocean ray goes past z = LH_XZ.y, headland sits in front of far sea)
    if (tBase > tHeadlandPlane) {
      vec4 headlandWater = evalHeadlandAndLighthouse(ro, rd, sky, waterY);
      if (headlandWater.a > 0.001) {
        col = mix(col, headlandWater.rgb, headlandWater.a);
        headlandAlpha = headlandWater.a;
        sceneDist = min(sceneDist, tHeadlandPlane);
      }
    }

    // Volumetric lighthouse beam sweeping in front of distant water & headland
    col += evalVolumetricBeam(ro, rd, tWater, headlandAlpha, sky, waterY);
  }

  // --- Direct Floating Paper Sea Lanterns (over water & low mist) ---
  if (uLanternCount > 0) {
    col += evalLanternsDirect(ro, rd, sceneDist, waterY, sky);
  }

  // --- Filmic Tone Mapping, Subtle Vignette & Organic Film Grain ---
  float exposure = mix(1.08, 1.02, sky.dayFactor);
  col = acesFilm(col * exposure);

  // Single linear -> sRGB gamma encode
  col = pow(col, vec3(1.0 / 2.2));

  // Subtle museum-grade vignette
  vec2 vigUv = uv - 0.5;
  float vig = 1.0 - dot(vigUv, vigUv) * 0.34;
  col *= clamp(vig, 0.74, 1.0);

  // Fine anti-banding film grain
  float grain = (hash12(gl_FragCoord.xy + fract(uTime * 13.7) * 100.0) - 0.5) * 0.014;
  col = clamp(col + grain, 0.0, 1.0);

  fragColor = vec4(col, 1.0);
}
`;

  global.TideShaders = {
    vertex: VERTEX_SHADER,
    fragment: FRAGMENT_SHADER
  };
})(window);
