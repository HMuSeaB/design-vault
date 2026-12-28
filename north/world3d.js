/* ============================================================================
   north/world3d.js — Zero-Dependency WebGL2 3D World & Continuous Camera Engine
   Implements:
     - Single-mesh Kit geometry builder (concrete-core world.ts + isles.ts)
     - 6 handcrafted 3D literary city sanctuaries at h = 0 (flagship Lijiang
       6-tier Naxi pitched roofs, timber eaves, swaying lantern & 5 bamboo slips;
       plus Suzhou moat, Xitang arched bridge, Nanjing courtyard, Xuzhou kerosene
       lamps & steel rails, Qingdao night sea)
     - h = 1 Cartographic survey continent (uMapTex + guilloche astrolabe dials +
       live astronomical twilight terminator + 6 3D beacons & Bezier threads)
     - h = 2 Silent Crystalline Sky City (inverted floating archipelago, counter-
       rotating broken guardian rings, uBehind RGB chromatic crystal refraction,
       rune-sight 1px lit-silver / inner-ink dual hairlines, 842 instanced 3D
       bookmark crystals, and 0.15s transient facet glints)
   ============================================================================ */
(function () {
  "use strict";

  var TAU = Math.PI * 2;
  var KIND = {
    roofTile: 1,
    timber: 2,
    bamboo: 3,
    lantern: 4,
    wall: 5,
    lampGlow: 6,
    mountain: 7,
    water: 8,
    stoneArch: 9,
    citadelStone: 10,
    mirrorGround: 11,
    portalGlow: 12,
    foliage: 13,
    limeWall: 14,
    rattan: 15,
    citadelGlass: 16,
    citadelRune: 18,
    ceramic: 19,
    teaSteam: 20
  };

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(e0, e1, x) {
    var t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function mulberry32(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) | 0;
      var t = Math.imul(s ^ (s >>> 15), 1 | s);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* -------------------------------------------------------------------------
     1. COMPACT COLUMN-MAJOR MAT4 & PROJECTION UTILITIES
     ------------------------------------------------------------------------- */
  function mat4Identity(out) {
    out = out || new Float32Array(16);
    out.fill(0);
    out[0] = out[5] = out[10] = out[15] = 1;
    return out;
  }

  function mat4Perspective(out, fovRad, aspect, near, far) {
    var f = 1.0 / Math.tan(fovRad * 0.5);
    var nf = 1.0 / (near - far);
    out.fill(0);
    out[0] = f / aspect;
    out[5] = f;
    out[10] = (far + near) * nf;
    out[11] = -1;
    out[14] = (2 * far * near) * nf;
    return out;
  }

  function mat4Ortho(out, left, right, bottom, top, near, far) {
    var lr = 1.0 / (left - right);
    var bt = 1.0 / (bottom - top);
    var nf = 1.0 / (near - far);
    out.fill(0);
    out[0] = -2.0 * lr;
    out[5] = -2.0 * bt;
    out[10] = 2.0 * nf;
    out[12] = (left + right) * lr;
    out[13] = (top + bottom) * bt;
    out[14] = (far + near) * nf;
    out[15] = 1.0;
    return out;
  }

  function mat4LookAt(out, eye, target, up) {
    var zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
    var zLen = Math.hypot(zx, zy, zz) || 1;
    zx /= zLen; zy /= zLen; zz /= zLen;

    var xx = up[1] * zz - up[2] * zy;
    var xy = up[2] * zx - up[0] * zz;
    var xz = up[0] * zy - up[1] * zx;
    var xLen = Math.hypot(xx, xy, xz) || 1;
    xx /= xLen; xy /= xLen; xz /= xLen;

    var yx = zy * xz - zz * xy;
    var yy = zz * xx - zx * xz;
    var yz = zx * xy - zy * xx;

    out[0] = xx; out[1] = yx; out[2] = zx;  out[3] = 0;
    out[4] = xy; out[5] = yy; out[6] = zy;  out[7] = 0;
    out[8] = xz; out[9] = yz; out[10] = zz; out[11] = 0;
    out[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
    out[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
    out[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
    out[15] = 1;
    return out;
  }

  function mat4Mul(out, a, b) {
    for (var c = 0; c < 4; c++) {
      var b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
      out[c * 4]     = a[0] * b0 + a[4] * b1 + a[8]  * b2 + a[12] * b3;
      out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9]  * b2 + a[13] * b3;
      out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
      out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
    }
    return out;
  }

  function mat4PivotEuler(out, px, py, pz, rx, ry, rz, tx, ty, tz) {
    var cx = Math.cos(rx), sx = Math.sin(rx);
    var cy = Math.cos(ry), sy = Math.sin(ry);
    var cz = Math.cos(rz), sz = Math.sin(rz);

    var r00 = cy * cz, r01 = cy * sz, r02 = -sy;
    var r10 = sx * sy * cz - cx * sz, r11 = sx * sy * sz + cx * cz, r12 = sx * cy;
    var r20 = cx * sy * cz + sx * sz, r21 = cx * sy * sz - sx * cz, r22 = cx * cy;

    out[0] = r00; out[1] = r01; out[2] = r02; out[3] = 0;
    out[4] = r10; out[5] = r11; out[6] = r12; out[7] = 0;
    out[8] = r20; out[9] = r21; out[10] = r22; out[11] = 0;
    out[12] = px - (r00 * px + r10 * py + r20 * pz) + (tx || 0);
    out[13] = py - (r01 * px + r11 * py + r21 * pz) + (ty || 0);
    out[14] = pz - (r02 * px + r12 * py + r22 * pz) + (tz || 0);
    out[15] = 1;
    return out;
  }

  function projectToScreen(vp, x, y, z, w, h) {
    var cx = vp[0] * x + vp[4] * y + vp[8]  * z + vp[12];
    var cy = vp[1] * x + vp[5] * y + vp[9]  * z + vp[13];
    var cw = vp[3] * x + vp[7] * y + vp[11] * z + vp[15];
    if (cw <= 0.1) return { x: -9999, y: -9999, w: cw, visible: false };
    var ndcX = cx / cw;
    var ndcY = cy / cw;
    return {
      x: (ndcX * 0.5 + 0.5) * w,
      y: (0.5 - ndcY * 0.5) * h,
      w: cw,
      visible: ndcX > -1.15 && ndcX < 1.15 && ndcY > -1.15 && ndcY < 1.15
    };
  }

  /* Map geographic (lon, lat) -> 3D survey plane (x, z) */
  function geoToWorldXZ(lon, lat) {
    return [(lon - 111.0) * 20.0, (31.5 - lat) * 22.5];
  }

  /* -------------------------------------------------------------------------
     2. KIT SINGLE-BUFFER 3D GEOMETRY & HAIRLINE CREASE BUILDER
     ------------------------------------------------------------------------- */
  function Kit(recordHairlines) {
    this.pos = [];
    this.nor = [];
    this.uv = [];
    this.dat = [];
    this.bon = [];
    this.idx = [];
    this.transIdx = [];
    this.transMode = false;
    this.hPos = [];
    this.hNor = [];
    this.hBon = [];
    this.bone = 0;
    this.hair = !!recordHairlines;
    this.tx = 0; this.ty = 0; this.tz = 0;
    this.ry = 0; this.rz = 0;
  }

  Kit.prototype.at = function (x, y, z, ry, rz) {
    this.tx = x || 0;
    this.ty = y || 0;
    this.tz = z || 0;
    this.ry = ry || 0;
    this.rz = rz || 0;
  };

  Kit.prototype.resetAt = function () {
    this.tx = this.ty = this.tz = this.ry = this.rz = 0;
  };

  Kit.prototype._xf = function (p) {
    var x = p[0], y = p[1], z = p[2];
    if (this.rz) {
      var cz = Math.cos(this.rz), sz = Math.sin(this.rz);
      var nx = x * cz - y * sz;
      y = x * sz + y * cz;
      x = nx;
    }
    if (this.ry) {
      var cy = Math.cos(this.ry), sy = Math.sin(this.ry);
      var rx = x * cy + z * sy;
      z = -x * sy + z * cy;
      x = rx;
    }
    return [x + this.tx, y + this.ty, z + this.tz];
  };

  Kit.prototype.line = function (p0, p1, n) {
    if (!this.hair) return;
    var a = this._xf(p0), b = this._xf(p1);
    this.hPos.push(a[0], a[1], a[2], b[0], b[1], b[2]);
    this.hNor.push(n[0], n[1], n[2], n[0], n[1], n[2]);
    this.hBon.push(this.bone, this.bone);
  };

  Kit.prototype.quad = function (p0, p1, p2, p3, opt, customUv, emitEdges) {
    var P0 = this._xf(p0), P1 = this._xf(p1), P2 = this._xf(p2), P3 = this._xf(p3);
    var ax = P2[0] - P0[0], ay = P2[1] - P0[1], az = P2[2] - P0[2];
    var bx = P3[0] - P1[0], by = P3[1] - P1[1], bz = P3[2] - P1[2];
    var nx = ay * bz - az * by;
    var ny = az * bx - ax * bz;
    var nz = ax * by - ay * bx;
    var nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;

    var w = Math.hypot(P1[0] - P0[0], P1[1] - P0[1], P1[2] - P0[2]);
    var h = Math.hypot(P2[0] - P1[0], P2[1] - P1[1], P2[2] - P1[2]);
    var uv = customUv || [0, 0, w, 0, w, h, 0, h];
    var base = this.pos.length / 3;
    var pts = [P0, P1, P2, P3];
    var k = opt.kind || 1, d = opt.depth || 0, t = opt.tone !== undefined ? opt.tone : 0.5, ao = opt.ao !== undefined ? opt.ao : 1;

    for (var i = 0; i < 4; i++) {
      this.pos.push(pts[i][0], pts[i][1], pts[i][2]);
      this.nor.push(nx, ny, nz);
      this.uv.push(uv[i * 2], uv[i * 2 + 1]);
      this.dat.push(k, d, t, ao);
      this.bon.push(this.bone);
    }
    var targetIdx = this.transMode ? this.transIdx : this.idx;
    targetIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);

    if (this.hair && emitEdges !== false) {
      var n = [nx, ny, nz];
      this.hPos.push(
        P0[0], P0[1], P0[2], P1[0], P1[1], P1[2],
        P1[0], P1[1], P1[2], P2[0], P2[1], P2[2],
        P2[0], P2[1], P2[2], P3[0], P3[1], P3[2],
        P3[0], P3[1], P3[2], P0[0], P0[1], P0[2]
      );
      for (var e = 0; e < 8; e++) {
        this.hNor.push(n[0], n[1], n[2]);
        this.hBon.push(this.bone);
      }
    }
  };

  Kit.prototype.tri = function (p0, p1, p2, opt) {
    var P0 = this._xf(p0), P1 = this._xf(p1), P2 = this._xf(p2);
    var ax = P1[0] - P0[0], ay = P1[1] - P0[1], az = P1[2] - P0[2];
    var bx = P2[0] - P0[0], by = P2[1] - P0[1], bz = P2[2] - P0[2];
    var nx = ay * bz - az * by;
    var ny = az * bx - ax * bz;
    var nz = ax * by - ay * bx;
    var nl = Math.hypot(nx, ny, nz) || 1;
    nx /= nl; ny /= nl; nz /= nl;

    var base = this.pos.length / 3;
    var pts = [P0, P1, P2];
    var k = opt.kind || 1, d = opt.depth || 0, t = opt.tone !== undefined ? opt.tone : 0.5, ao = opt.ao !== undefined ? opt.ao : 1;
    for (var i = 0; i < 3; i++) {
      this.pos.push(pts[i][0], pts[i][1], pts[i][2]);
      this.nor.push(nx, ny, nz);
      this.uv.push(i === 1 ? 1 : 0, i === 2 ? 1 : 0);
      this.dat.push(k, d, t, ao);
      this.bon.push(this.bone);
    }
    var targetTriIdx = this.transMode ? this.transIdx : this.idx;
    targetTriIdx.push(base, base + 1, base + 2);

    if (this.hair) {
      this.hPos.push(
        P0[0], P0[1], P0[2], P1[0], P1[1], P1[2],
        P1[0], P1[1], P1[2], P2[0], P2[1], P2[2],
        P2[0], P2[1], P2[2], P0[0], P0[1], P0[2]
      );
      for (var e = 0; e < 6; e++) {
        this.hNor.push(nx, ny, nz);
        this.hBon.push(this.bone);
      }
    }
  };

  Kit.prototype.box = function (x, y, z, w, h, d, opt) {
    opt = opt || {};
    var tx = opt.tx !== undefined ? opt.tx : 1;
    var tz = opt.tz !== undefined ? opt.tz : 1;
    var sx = opt.sx || 0, sz = opt.sz || 0;
    function P(ix, iy, iz) {
      return [
        x + ix * (w * 0.5) * (iy ? tx : 1) + iy * sx,
        y + iy * h,
        z + iz * (d * 0.5) * (iy ? tz : 1) + iy * sz
      ];
    }
    var u0 = (x * 0.37 + z * 0.61);
    this.quad(P(-1, 0, 1),  P(1, 0, 1),  P(1, 1, 1),  P(-1, 1, 1),  opt, [u0, y, u0 + w, y, u0 + w, y + h, u0, y + h]);
    this.quad(P(1, 0, -1),  P(-1, 0, -1),P(-1, 1, -1),P(1, 1, -1),  opt, [u0, y, u0 + w, y, u0 + w, y + h, u0, y + h]);
    this.quad(P(1, 0, 1),   P(1, 0, -1), P(1, 1, -1), P(1, 1, 1),   opt, [u0, y, u0 + d, y, u0 + d, y + h, u0, y + h]);
    this.quad(P(-1, 0, -1), P(-1, 0, 1), P(-1, 1, 1), P(-1, 1, -1), opt, [u0, y, u0 + d, y, u0 + d, y + h, u0, y + h]);
    if (opt.top !== false) {
      this.quad(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), opt);
    }
    if (opt.bottom) {
      this.quad(P(-1, 0, -1), P(1, 0, -1), P(1, 0, 1), P(-1, 0, 1), {
        kind: opt.kind, depth: opt.depth, tone: opt.tone, ao: 0.45
      });
    }
  };

  /* Pitched Naxi / Jiangnan Chinese gable house with curved eave overhang */
  Kit.prototype.gableHouse = function (x, y, z, w, wallH, roofH, d, ry, opt) {
    this.at(x, y, z, ry || 0, 0);
    var wallOpt = { kind: KIND.wall, depth: opt.depth, tone: opt.tone, ao: 0.85, top: false };
    this.box(0, 0, 0, w, wallH, d, wallOpt);

    var ow = w * 0.58, od = d * 0.62;
    var ridgeY = wallH + roofH;
    var eaveY = wallH - roofH * 0.12;
    var midY = wallH + roofH * 0.38;
    var midZ = od * 0.52;
    var roofOpt = { kind: KIND.roofTile, depth: opt.depth, tone: opt.tone, ao: 1.0 };

    /* Front two-segment concave curved Chinese tile slope */
    this.quad([-ow, midY, midZ], [ow, midY, midZ], [ow * 0.96, ridgeY, 0], [-ow * 0.96, ridgeY, 0], roofOpt, [0, 0.5, w * 1.1, 0.5, w * 1.1, 1, 0, 1]);
    this.quad([-ow * 1.04, eaveY, od], [ow * 1.04, eaveY, od], [ow, midY, midZ], [-ow, midY, midZ], roofOpt, [0, 0, w * 1.1, 0, w * 1.1, 0.5, 0, 0.5]);

    /* Back two-segment concave curved slope */
    this.quad([ow, midY, -midZ], [-ow, midY, -midZ], [-ow * 0.96, ridgeY, 0], [ow * 0.96, ridgeY, 0], roofOpt, [0, 0.5, w * 1.1, 0.5, w * 1.1, 1, 0, 1]);
    this.quad([ow * 1.04, eaveY, -od], [-ow * 1.04, eaveY, -od], [-ow, midY, -midZ], [ow, midY, -midZ], roofOpt, [0, 0, w * 1.1, 0, w * 1.1, 0.5, 0, 0.5]);

    /* Gable end triangles */
    var gableOpt = { kind: KIND.wall, depth: opt.depth, tone: opt.tone * 0.9, ao: 0.8 };
    this.tri([w * 0.5, wallH, d * 0.5], [w * 0.5, wallH, -d * 0.5], [w * 0.5, ridgeY * 0.98, 0], gableOpt);
    this.tri([-w * 0.5, wallH, -d * 0.5], [-w * 0.5, wallH, d * 0.5], [-w * 0.5, ridgeY * 0.98, 0], gableOpt);

    /* Upturned ridge beam with flying tips */
    this.box(0, ridgeY - 0.08, 0, w * 1.16, 0.22, 0.26, { kind: KIND.roofTile, depth: opt.depth, tone: Math.min(1, opt.tone + 0.15), ao: 1.0 });
    this.resetAt();
  };

  /* Polygonal prism / faceted crystal spire */
  Kit.prototype.prismSpire = function (cx, y0, cz, sides, rBase, shoulderH, crownH, opt) {
    var y1 = y0 + shoulderH;
    var y2 = y1 + crownH;
    var rMid = rBase * 0.82;
    for (var i = 0; i < sides; i++) {
      var a0 = (i / sides) * TAU;
      var a1 = ((i + 1) / sides) * TAU;
      var c0 = Math.cos(a0), s0 = Math.sin(a0);
      var c1 = Math.cos(a1), s1 = Math.sin(a1);
      var facetOpt = {
        kind: opt.kind,
        depth: opt.depth || 0,
        tone: clamp((opt.tone || 0.5) + ((i % 3) - 1) * 0.12, 0.05, 0.98),
        ao: opt.ao !== undefined ? opt.ao : 1.0
      };
      this.quad(
        [cx + c0 * rBase, y0, cz + s0 * rBase],
        [cx + c1 * rBase, y0, cz + s1 * rBase],
        [cx + c1 * rMid,  y1, cz + s1 * rMid],
        [cx + c0 * rMid,  y1, cz + s0 * rMid],
        facetOpt
      );
      this.tri(
        [cx + c0 * rMid, y1, cz + s0 * rMid],
        [cx + c1 * rMid, y1, cz + s1 * rMid],
        [cx, y2, cz],
        facetOpt
      );
    }
  };

  /* Arc ring block (for guardian rings & arched bridges; when xyPlane=true, ang=0 is +Y bridge crown) */
  Kit.prototype.arcBlock = function (cx, cy, cz, r0, r1, z0, z1, a0, a1, segs, opt, xyPlane) {
    for (var i = 0; i < segs; i++) {
      var t0 = a0 + (a1 - a0) * (i / segs);
      var t1 = a0 + (a1 - a0) * ((i + 1) / segs);
      var P = function (ang, r, h) {
        if (xyPlane) return [cx + Math.sin(ang) * r, cy + Math.cos(ang) * r, cz + h];
        return [cx + Math.sin(ang) * r, cy + h, cz + Math.cos(ang) * r];
      };
      var emit = (i === 0 || i === segs - 1);
      this.quad(P(t0, r1, z0), P(t1, r1, z0), P(t1, r1, z1), P(t0, r1, z1), opt, null, emit);
      this.quad(P(t1, r0, z0), P(t0, r0, z0), P(t0, r0, z1), P(t1, r0, z1), opt, null, emit);
      this.quad(P(t0, r0, z1), P(t0, r1, z1), P(t1, r1, z1), P(t1, r0, z1), opt, null, emit);
      this.quad(P(t1, r0, z0), P(t1, r1, z0), P(t0, r1, z0), P(t0, r0, z0), opt, null, false);
    }
  };

  /* Smooth-normal 3D mountain ridge massif (zero flat-shaded low-poly facets) */
  Kit.prototype.mountainRange = function (zCenter, width, depthSpan, baseY, peakH, seed, depthT) {
    var rnd = mulberry32(seed);
    var cols = 76, rows = 16;
    var p1 = rnd() * TAU, p2 = rnd() * TAU, p3 = rnd() * TAU;
    var grid = [];
    for (var r = 0; r <= rows; r++) {
      var v = r / rows;
      var ridgeEnv = Math.sin(Math.pow(v, 0.85) * Math.PI);
      var row = [];
      for (var c = 0; c <= cols; c++) {
        var u = c / cols;
        var x = (u - 0.5) * width;
        var z = zCenter - v * depthSpan + Math.sin(u * 9.0 + p2) * 3.2;
        var env = 0.30 + 0.70 * Math.sin(u * Math.PI);
        var h = ridgeEnv * env * peakH * (
          0.58 + 0.26 * Math.sin(u * 5.2 + p1)
               + 0.14 * Math.sin(u * 12.4 + p2 + v * 2.1)
               + 0.06 * Math.cos(u * 23.0 + p3)
        );
        row.push([x, baseY + Math.max(0, h), z]);
      }
      grid.push(row);
    }

    var base = this.pos.length / 3;
    for (var r2 = 0; r2 <= rows; r2++) {
      for (var c2 = 0; c2 <= cols; c2++) {
        var P = grid[r2][c2];
        var PL = grid[r2][Math.max(0, c2 - 1)];
        var PR = grid[r2][Math.min(cols, c2 + 1)];
        var PF = grid[Math.max(0, r2 - 1)][c2];
        var PB = grid[Math.min(rows, r2 + 1)][c2];
        var ax = PR[0] - PL[0], ay = PR[1] - PL[1], az = PR[2] - PL[2];
        var bx = PB[0] - PF[0], by = PB[1] - PF[1], bz = PB[2] - PF[2];
        var nx = ay * bz - az * by;
        var ny = az * bx - ax * bz;
        var nz = ax * by - ay * bx;
        var nl = Math.hypot(nx, ny, nz) || 1;
        this.pos.push(P[0], P[1], P[2]);
        this.nor.push(nx / nl, ny / nl, nz / nl);
        this.uv.push(c2 / cols, r2 / rows);
        this.dat.push(KIND.mountain, depthT, 0.42 + 0.18 * Math.sin(c2 * 0.37 + r2), 0.94);
        this.bon.push(this.bone);
      }
    }
    var stride = cols + 1;
    for (var r3 = 0; r3 < rows; r3++) {
      for (var c3 = 0; c3 < cols; c3++) {
        var i0 = base + r3 * stride + c3;
        var i1 = i0 + 1;
        var i2 = i0 + stride + 1;
        var i3 = i0 + stride;
        this.idx.push(i0, i1, i2, i0, i2, i3);
      }
    }
  };

  /* Connected tapered 3D tree limb + smooth multi-lobe dreamcore foliage canopy (zero floating sticks) */
  Kit.prototype.limb = function (a, b, r0, r1, opt) {
    var dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2];
    var len = Math.hypot(dx, dy, dz) || 1;
    var ux = dx / len, uy = dy / len, uz = dz / len;
    var refX = Math.abs(uy) > 0.92 ? 1 : 0, refY = Math.abs(uy) > 0.92 ? 0 : 1;
    var sx = uy * 0 - uz * refY, sy = uz * refX - ux * 0, sz = ux * refY - uy * refX;
    var sl = Math.hypot(sx, sy, sz) || 1;
    sx /= sl; sy /= sl; sz /= sl;
    var tx = sy * uz - sz * uy, ty = sz * ux - sx * uz, tz = sx * uy - sy * ux;
    var sides = 6;
    for (var i = 0; i < sides; i++) {
      var a0 = (i / sides) * TAU, a1 = ((i + 1) / sides) * TAU;
      var c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
      var p0 = [a[0] + (sx * c0 + tx * s0) * r0, a[1] + (sy * c0 + ty * s0) * r0, a[2] + (sz * c0 + tz * s0) * r0];
      var p1 = [a[0] + (sx * c1 + tx * s1) * r0, a[1] + (sy * c1 + ty * s1) * r0, a[2] + (sz * c1 + tz * s1) * r0];
      var p2 = [b[0] + (sx * c1 + tx * s1) * r1, b[1] + (sy * c1 + ty * s1) * r1, b[2] + (sz * c1 + tz * s1) * r1];
      var p3 = [b[0] + (sx * c0 + tx * s0) * r1, b[1] + (sy * c0 + ty * s0) * r1, b[2] + (sz * c0 + tz * s0) * r1];
      this.quad(p0, p1, p2, p3, opt);
    }
  };

  Kit.prototype.foliageLobe = function (cx, cy, cz, rx, ry, rz, opt) {
    var rings = 6, segs = 10;
    var base = this.pos.length / 3;
    for (var r = 0; r <= rings; r++) {
      var phi = (r / rings) * Math.PI;
      var sp = Math.sin(phi), cp = Math.cos(phi);
      for (var s = 0; s <= segs; s++) {
        var th = (s / segs) * TAU;
        var nx = sp * Math.cos(th), ny = cp, nz = sp * Math.sin(th);
        this.pos.push(cx + nx * rx, cy + ny * ry, cz + nz * rz);
        this.nor.push(nx, ny, nz);
        this.uv.push(s / segs, r / rings);
        this.dat.push(opt.kind || KIND.foliage, opt.depth || 0.5, opt.tone || 0.5, opt.ao || 0.92);
        this.bon.push(this.bone);
      }
    }
    var stride = segs + 1;
    for (var r2 = 0; r2 < rings; r2++) {
      for (var s2 = 0; s2 < segs; s2++) {
        var i0 = base + r2 * stride + s2;
        this.idx.push(i0, i0 + stride, i0 + stride + 1, i0, i0 + stride + 1, i0 + 1);
      }
    }
  };

  /* Architectural layered tree: mottled bark trunk, 2-stage limbs & airy flattened leaf-cloud pads (zero giant spheres) */
  Kit.prototype.courtyardTree = function (x, y0, z, scale, rnd, depthT) {
    this.resetAt();
    var s = scale || 1.0;
    var barkOpt = { kind: KIND.timber, depth: depthT || 0.72, tone: 0.94, ao: 0.90 };
    var root = [x, y0 - 0.12, z];
    var leanX = (rnd() - 0.5) * 0.34 * s, leanZ = (rnd() - 0.5) * 0.30 * s;
    var knee = [x + leanX * 0.55, y0 + 1.65 * s, z + leanZ * 0.55];
    var fork = [x + leanX, y0 + 3.05 * s, z + leanZ];
    this.limb(root, knee, 0.21 * s, 0.16 * s, barkOpt);
    this.limb(knee, fork, 0.16 * s, 0.125 * s, barkOpt);

    var dirs = [
      [-1.35, 1.45,  0.85],
      [ 1.38, 1.55,  0.72],
      [-0.92, 1.62, -1.25],
      [ 1.05, 1.50, -1.10]
    ];
    for (var i = 0; i < dirs.length; i++) {
      var d = dirs[i];
      var mid = [
        fork[0] + d[0] * 0.58 * s + (rnd() - 0.5) * 0.22 * s,
        fork[1] + d[1] * 0.56 * s,
        fork[2] + d[2] * 0.58 * s + (rnd() - 0.5) * 0.22 * s
      ];
      var tipA = [
        fork[0] + d[0] * 1.12 * s,
        fork[1] + d[1] * 1.05 * s,
        fork[2] + d[2] * 1.12 * s
      ];
      var tipB = [
        mid[0] + d[2] * 0.42 * s,
        mid[1] + 0.88 * s,
        mid[2] - d[0] * 0.42 * s
      ];
      this.limb(fork, mid, 0.105 * s, 0.062 * s, barkOpt);
      this.limb(mid, tipA, 0.060 * s, 0.028 * s, barkOpt);
      this.limb(mid, tipB, 0.052 * s, 0.024 * s, barkOpt);

      /* Layered thin horizontal leaf-cloud pads (ry = 0.28..0.36 * s) with airy gaps */
      var tBase = 0.36 + (i % 3) * 0.16;
      this.foliageLobe(tipA[0], tipA[1] + 0.16 * s, tipA[2], 1.12 * s, 0.32 * s, 1.04 * s, {
        kind: KIND.foliage, depth: depthT || 0.72, tone: tBase + rnd() * 0.18, ao: 0.96
      });
      this.foliageLobe(tipB[0], tipB[1] + 0.18 * s, tipB[2], 0.94 * s, 0.28 * s, 0.88 * s, {
        kind: KIND.foliage, depth: depthT || 0.72, tone: tBase + 0.14 + rnd() * 0.14, ao: 0.97
      });
    }
    /* Upper crown skylight pads */
    this.foliageLobe(fork[0] - 0.35 * s, fork[1] + 2.05 * s, fork[2] + 0.20 * s, 1.28 * s, 0.34 * s, 1.18 * s, {
      kind: KIND.foliage, depth: depthT || 0.72, tone: 0.76, ao: 0.99
    });
    this.foliageLobe(fork[0] + 0.48 * s, fork[1] + 2.28 * s, fork[2] - 0.28 * s, 1.10 * s, 0.30 * s, 1.02 * s, {
      kind: KIND.foliage, depth: depthT || 0.72, tone: 0.84, ao: 1.0
    });
  };

  /* -------------------------------------------------------------------------
     2B. LIVING-CITY STREETSCAPE HELPERS (Roads, Pedestrians, Bicycles, Cars, Boats)
     ------------------------------------------------------------------------- */
  Kit.prototype.roadStrip = function (cx, y, cz, len, width, alongZ, depthVal, withCrosswalk) {
    var d = depthVal || 0.78;
    var asph = { kind: KIND.stoneArch, depth: d, tone: 0.26, ao: 0.86 };
    var curb = { kind: KIND.stoneArch, depth: d, tone: 0.66, ao: 0.94 };
    var mark = { kind: KIND.limeWall,  depth: d, tone: 0.82, ao: 0.96 };
    var ww = alongZ ? width : len;
    var dd = alongZ ? len : width;
    this.box(cx, y, cz, ww, 0.05, dd, asph);
    /* Crisp stone sidewalk curbs flanking the carriageway */
    if (alongZ) {
      this.box(cx - width * 0.5 - 0.14, y, cz, 0.28, 0.11, len, curb);
      this.box(cx + width * 0.5 + 0.14, y, cz, 0.28, 0.11, len, curb);
      for (var zD = cz - len * 0.44; zD <= cz + len * 0.44; zD += 6.2) {
        this.box(cx, y + 0.045, zD, 0.14, 0.015, 2.4, mark);
      }
      if (withCrosswalk) {
        for (var xs = -width * 0.36; xs <= width * 0.36; xs += 0.72) {
          this.box(cx + xs, y + 0.048, cz, 0.34, 0.015, 2.6, mark);
        }
      }
    } else {
      this.box(cx, y, cz - width * 0.5 - 0.14, len, 0.11, 0.28, curb);
      this.box(cx, y, cz + width * 0.5 + 0.14, len, 0.11, 0.28, curb);
      for (var xD = cx - len * 0.44; xD <= cx + len * 0.44; xD += 6.2) {
        this.box(xD, y + 0.045, cz, 2.4, 0.015, 0.14, mark);
      }
      if (withCrosswalk) {
        for (var zs = -width * 0.36; zs <= width * 0.36; zs += 0.72) {
          this.box(cx, y + 0.048, cz + zs, 2.6, 0.015, 0.34, mark);
        }
      }
    }
  };

  Kit.prototype.pedestrian = function (x, y, z, yaw, opts) {
    var o = opts || {};
    var d = o.depth || 0.90;
    var coatTone = o.coatTone !== undefined ? o.coatTone : 0.32;
    var coatKind = o.lightCoat ? KIND.limeWall : KIND.timber;
    var legOpt  = { kind: KIND.stoneArch, depth: d, tone: 0.22, ao: 0.86, bottom: true };
    var coatOpt = { kind: coatKind,       depth: d, tone: coatTone, ao: 0.90, bottom: true };
    var headOpt = { kind: KIND.limeWall,  depth: d, tone: 0.74, ao: 0.94, bottom: true };
    this.at(x, y, z, yaw || 0, 0);
    /* Slender human-scale silhouette (~1.68m tall) */
    this.box(-0.08, 0.0,  0.03, 0.11, 0.78, 0.12, legOpt);
    this.box( 0.08, 0.0, -0.03, 0.11, 0.78, 0.12, legOpt);
    this.box( 0.0,  0.76, 0.0,  0.34, 0.62, 0.20, coatOpt);
    this.box( 0.0,  1.40, 0.0,  0.17, 0.21, 0.17, headOpt);
    if (o.umbrella) {
      var uOpt = { kind: KIND.roofTile, depth: d, tone: o.umbTone || 0.44, ao: 0.92, bottom: true };
      this.box(0.14, 1.15, 0.05, 0.025, 0.76, 0.025, legOpt);
      this.prismSpire(0.14, 1.84, 0.05, 8, 0.56, 0.20, 0.04, uOpt);
    }
    this.resetAt();
  };

  Kit.prototype.bicycle = function (x, y, z, yaw, depthVal) {
    var d = depthVal || 0.90;
    var frm = { kind: KIND.stoneArch, depth: d, tone: 0.26, ao: 0.88 };
    var whl = { kind: KIND.timber,    depth: d, tone: 0.22, ao: 0.84 };
    this.at(x, y, z, yaw || 0, 0);
    this.box(-0.56, 0.02, 0, 0.54, 0.54, 0.06, whl);
    this.box( 0.56, 0.02, 0, 0.54, 0.54, 0.06, whl);
    this.box( 0.0,  0.54, 0, 1.06, 0.06, 0.06, frm);
    this.box(-0.18, 0.46, 0, 0.06, 0.42, 0.06, frm);
    this.box(-0.20, 0.86, 0, 0.24, 0.06, 0.14, whl);
    this.box( 0.44, 0.44, 0, 0.06, 0.56, 0.06, frm);
    this.box( 0.44, 0.98, 0, 0.06, 0.05, 0.48, frm);
    this.resetAt();
  };

  Kit.prototype.cityVehicle = function (x, y, z, yaw, type, depthVal) {
    var d = depthVal || 0.82;
    var isBus = (type === "bus");
    var bodyOpt = { kind: isBus ? KIND.limeWall : KIND.stoneArch, depth: d, tone: isBus ? 0.74 : 0.42, ao: 0.90, bottom: true };
    var cabOpt  = { kind: KIND.roofTile, depth: d, tone: 0.28, ao: 0.88, bottom: true };
    var whlOpt  = { kind: KIND.timber,   depth: d, tone: 0.18, ao: 0.82, bottom: true };
    var headOpt = { kind: KIND.lantern,  depth: d, tone: 0.54, ao: 1.0 };
    var tailOpt = { kind: KIND.lantern,  depth: d, tone: 0.34, ao: 0.96 };
    this.at(x, y, z, yaw || 0, 0);
    if (isBus) {
      this.box(0, 0.36, 0, 2.25, 2.15, 7.6, bodyOpt);
      this.box(0, 1.48, 0, 2.29, 0.72, 6.8, { kind: KIND.lantern, depth: d, tone: 0.30, ao: 0.90 });
      this.box(0, 2.50, 0, 2.15, 0.16, 7.4, cabOpt);
      for (var bz = -2.3; bz <= 2.3; bz += 4.6) {
        this.box(-1.08, 0.0, bz, 0.24, 0.66, 0.66, whlOpt);
        this.box( 1.08, 0.0, bz, 0.24, 0.66, 0.66, whlOpt);
      }
      this.box(-0.78, 0.68, 3.82, 0.30, 0.20, 0.05, headOpt);
      this.box( 0.78, 0.68, 3.82, 0.30, 0.20, 0.05, headOpt);
      this.box(-0.78, 0.68, -3.82, 0.28, 0.18, 0.05, tailOpt);
      this.box( 0.78, 0.68, -3.82, 0.28, 0.18, 0.05, tailOpt);
    } else {
      this.box(0, 0.28, 0, 1.78, 0.68, 4.15, bodyOpt);
      this.box(0, 0.94, -0.18, 1.54, 0.56, 2.15, cabOpt);
      for (var cz = -1.25; cz <= 1.25; cz += 2.5) {
        this.box(-0.86, 0.0, cz, 0.22, 0.54, 0.54, whlOpt);
        this.box( 0.86, 0.0, cz, 0.22, 0.54, 0.54, whlOpt);
      }
      this.box(-0.62, 0.56, 2.09, 0.24, 0.15, 0.05, headOpt);
      this.box( 0.62, 0.56, 2.09, 0.24, 0.15, 0.05, headOpt);
      this.box(-0.62, 0.56, -2.09, 0.24, 0.14, 0.05, tailOpt);
      this.box( 0.62, 0.56, -2.09, 0.24, 0.14, 0.05, tailOpt);
    }
    this.resetAt();
  };

  Kit.prototype.canalBoat = function (x, y, z, yaw, style, depthVal) {
    var d = depthVal || 0.80;
    var hullOpt = { kind: KIND.timber,   depth: d, tone: 0.28, ao: 0.86, bottom: true };
    var roofOpt = { kind: KIND.roofTile, depth: d, tone: 0.34, ao: 0.92, bottom: true };
    var lampOpt = { kind: KIND.lantern,  depth: d, tone: 0.44, ao: 0.98, bottom: true };
    this.at(x, y, z, yaw || 0, 0);
    if (style === "sailboat") {
      this.box(0, 0.0, 0, 1.65, 0.52, 5.4, { kind: KIND.limeWall, depth: d, tone: 0.82, ao: 0.94, bottom: true });
      this.box(0, 0.52, -0.3, 0.10, 5.2, 0.10, hullOpt);
      /* Crisp triangular white canvas sail */
      this.quad([0.04, 1.0, -0.22], [0.04, 1.0, 2.15], [0.04, 5.5, -0.22], [0.04, 5.5, -0.22],
        { kind: KIND.limeWall, depth: d, tone: 0.92, ao: 0.98 });
      this.quad([-0.04, 1.0, 2.15], [-0.04, 1.0, -0.22], [-0.04, 5.5, -0.22], [-0.04, 5.5, -0.22],
        { kind: KIND.limeWall, depth: d, tone: 0.88, ao: 0.96 });
    } else {
      /* Suzhou painted pleasure boat ("姑苏画舫") with warm glowing cabin & bow lantern */
      this.box(0, 0.0, 0, 2.2, 0.48, 7.4, hullOpt);
      this.box(0, 0.48, -0.2, 1.85, 1.22, 4.2, { kind: KIND.lantern, depth: d, tone: 0.34, ao: 0.92 });
      this.box(0, 1.68, -0.2, 2.35, 0.22, 4.8, roofOpt);
      this.box(0, 0.52, 3.2, 0.05, 0.65, 0.05, hullOpt);
      this.box(0, 1.06, 3.2, 0.28, 0.36, 0.28, lampOpt);
    }
    this.resetAt();
  };

  /* -------------------------------------------------------------------------
     3. BUILD ALL 6 LITERARY CITIES' 3D h = 0 SANCTUARIES
     ------------------------------------------------------------------------- */
  /* -------------------------------------------------------------------------
     Phase 1: 丽江 · 高处「冰火酒吧」露台（严格忠于原句 L49706 / L49707 / L49716）
     - 高处木构露台 (y = 6.20)：俯身即见山谷里起伏的丽江古城灯火
     - 身后暖灯木屋 + 小驻唱台 (CC 驻唱的冰火酒吧) + 檐下 5 块竹片与摇曳灯笼
     - 露台上藤编椅子 + 小茶几暖灯，零凭空溪水小桥，零浮空穿模幕布
     ------------------------------------------------------------------------- */
  function buildLijiangWalkable3D() {
    var k = new Kit(false);
    var rnd = mulberry32(49706);
    var TER_Y = 6.20;

    /* 0. Far misty Jade Dragon ridges & valley floor (y = 0.0) */
    k.mountainRange(-275, 680, 120, -10, 56, 49711, 0.20);
    k.mountainRange(-185, 540, 80,  -12, 30, 49712, 0.36);
    k.quad([-420, 0.0, 420], [420, 0.0, 420], [420, 0.0, -420], [-420, 0.0, -420], {
      kind: KIND.mirrorGround, depth: 0.68, tone: 0.42, ao: 0.94
    });

    var wallOpt   = { kind: KIND.timber,    depth: 0.92, tone: 0.34, ao: 0.86, bottom: true };
    var copingOpt = { kind: KIND.roofTile,  depth: 0.92, tone: 0.30, ao: 0.86, bottom: true };
    var beamOpt   = { kind: KIND.timber,    depth: 0.94, tone: 0.26, ao: 0.84, bottom: true };
    var deckOpt   = { kind: KIND.timber,    depth: 0.92, tone: 0.38, ao: 0.88, bottom: true };
    var stoneOpt  = { kind: KIND.stoneArch, depth: 0.88, tone: 0.50, ao: 0.90, bottom: true };
    var ratOpt    = { kind: KIND.rattan,    depth: 0.96, tone: 0.60, ao: 0.92, bottom: true };

    /* 1. SOLID HILLTOP STONE PLINTH & ELEVATED CEDAR BAR TERRACE (zero Z-fighting: plinth stops 0.16m under wood deck!) */
    k.box(0, 0.0, -1.6, 17.6, TER_Y - 0.16, 12.2, stoneOpt);
    k.box(0, TER_Y - 0.16, -0.6, 16.8, 0.16, 10.2, deckOpt);

    /* Low carved timber balustrade overlooking the Lijiang valley (z = 4.25), open on east x in [5.2, 7.5] for stone stairs */
    k.box(-1.55, TER_Y + 0.94, 4.25, 13.5, 0.09, 0.16, beamOpt);
    k.box(-1.55, TER_Y + 0.44, 4.25, 13.5, 0.05, 0.08, beamOpt);
    for (var rp = -11; rp <= 7; rp++) {
      k.box(rp * 0.72, TER_Y, 4.25, 0.08, 0.94, 0.08, beamOpt);
    }
    /* Stone staircase descending east slope from high terrace (z=4.2, y=6.20) to old-town street (z=23.4, y=0.06) */
    var ljSteps = 24;
    for (var ls = 0; ls < ljSteps; ls++) {
      var stT = (ls + 0.5) / ljSteps;
      var stZ = lerp(4.2, 23.4, stT);
      var stY = lerp(TER_Y - 0.12, 0.08, stT);
      k.box(6.35, stY - 0.32, stZ, 2.55, 0.42, 0.92, stoneOpt);
      k.box(5.12, stY + 0.10, stZ, 0.14, 0.78, 0.88, stoneOpt);
      k.box(7.58, stY + 0.10, stZ, 0.14, 0.78, 0.88, stoneOpt);
      if (ls === 5 || ls === 13 || ls === 20) {
        k.box(7.58, stY + 0.88, stZ, 0.08, 1.35, 0.08, beamOpt);
        k.box(7.58, stY + 2.22, stZ, 0.24, 0.32, 0.24, { kind: KIND.lantern, depth: 0.86, tone: 0.46, ao: 0.96, bottom: true });
      }
    }
    /* Side rails closing the terrace naturally */
    for (var rs = -1; rs <= 1; rs += 2) {
      k.box(rs * 8.2, TER_Y + 0.94, 0.8, 0.16, 0.09, 6.9, beamOpt);
      for (var sr = 0; sr < 8; sr++) {
        k.box(rs * 8.2, TER_Y, -2.2 + sr * 0.92, 0.08, 0.94, 0.08, beamOpt);
      }
    }

    /* 2. "冰火酒吧" TIMBER HALL BEHIND TERRACE + SOFT AMBER LATTICE WINDOWS & DOOR (using KIND.lantern, never blinding lampGlow!) */
    k.box(0, TER_Y, -4.15, 16.0, 3.25, 0.36, wallOpt);
    var softWinOpt = { kind: KIND.lantern, depth: 0.72, tone: 0.42, ao: 0.90 };
    var softDoorOpt = { kind: KIND.lantern, depth: 0.76, tone: 0.38, ao: 0.88 };
    k.box(-4.2, TER_Y + 0.95, -3.95, 2.8, 1.48, 0.05, softWinOpt);
    k.box( 0.0, TER_Y,        -3.95, 2.0, 2.38, 0.05, softDoorOpt);
    k.box( 4.2, TER_Y + 0.95, -3.95, 2.8, 1.48, 0.05, softWinOpt);
    /* Crisp dark cedar frames & Naxi lattice mullions over both windows & doorway */
    for (var wIdx = -1; wIdx <= 1; wIdx += 2) {
      var wxL = wIdx * 4.2;
      k.box(wxL, TER_Y + 0.93, -3.90, 2.94, 0.09, 0.09, beamOpt);
      k.box(wxL, TER_Y + 2.41, -3.90, 2.94, 0.09, 0.09, beamOpt);
      k.box(wxL - 1.42, TER_Y + 0.93, -3.90, 0.10, 1.56, 0.09, beamOpt);
      k.box(wxL + 1.42, TER_Y + 0.93, -3.90, 0.10, 1.56, 0.09, beamOpt);
      k.box(wxL - 0.48, TER_Y + 0.95, -3.91, 0.05, 1.48, 0.05, beamOpt);
      k.box(wxL + 0.48, TER_Y + 0.95, -3.91, 0.05, 1.48, 0.05, beamOpt);
      k.box(wxL, TER_Y + 1.44, -3.91, 2.82, 0.05, 0.05, beamOpt);
      k.box(wxL, TER_Y + 1.94, -3.91, 2.82, 0.05, 0.05, beamOpt);
    }
    /* Bar double doorway frame & lattice bars */
    k.box(-1.04, TER_Y, -3.90, 0.10, 2.44, 0.10, beamOpt);
    k.box( 1.04, TER_Y, -3.90, 0.10, 2.44, 0.10, beamOpt);
    k.box( 0.0,  TER_Y + 2.38, -3.90, 2.18, 0.10, 0.10, beamOpt);
    k.box( 0.0,  TER_Y, -3.90, 0.07, 2.38, 0.07, beamOpt);
    k.box( 0.0,  TER_Y + 1.18, -3.91, 2.02, 0.06, 0.06, beamOpt);
    k.box( 0.0,  TER_Y + 1.78, -3.91, 2.02, 0.05, 0.05, beamOpt);
    /* Timber veranda columns holding up the deep eaves */
    var colXs = [-7.2, -3.8, -1.6, 1.6, 3.8, 7.2];
    for (var ci = 0; ci < colXs.length; ci++) {
      k.box(colXs[ci], TER_Y, -1.15, 0.24, 3.22, 0.24, beamOpt);
    }
    k.box(0, TER_Y + 3.16, -1.15, 16.6, 0.24, 0.30, beamOpt);
    /* Pitched Naxi slate-tile roof & dark cedar soffit */
    k.quad([-8.8, TER_Y + 3.04, 0.15], [8.8, TER_Y + 3.04, 0.15], [8.4, TER_Y + 5.25, -4.2], [-8.4, TER_Y + 5.25, -4.2], copingOpt, [0, 0, 14, 0, 14, 4, 0, 4]);
    k.quad([8.8, TER_Y + 3.04, -7.8], [-8.8, TER_Y + 3.04, -7.8], [-8.4, TER_Y + 5.25, -4.2], [8.4, TER_Y + 5.25, -4.2], copingOpt, [0, 0, 14, 0, 14, 4, 0, 4]);
    k.quad([8.6, TER_Y + 2.96, 0.08], [-8.6, TER_Y + 2.96, 0.08], [-8.2, TER_Y + 5.10, -4.2], [8.2, TER_Y + 5.10, -4.2], beamOpt);
    k.box(0, TER_Y + 5.22, -4.2, 17.0, 0.22, 0.26, copingOpt);

    /* 5 Hanging Bamboo Slips (bones 2..6) & Swaying Mulberry-Paper Lantern (bone 1) under the real beam */
    var bambooPivots = [];
    for (var b = 0; b < 5; b++) {
      var bx = -4.2 + b * 0.78;
      var by = TER_Y + 3.16, bz = -0.65;
      var cordL = 0.42 + (b % 3) * 0.12;
      var slipH = 0.62 + (b % 2) * 0.10;
      bambooPivots.push({ bone: 2 + b, x: bx, y: by, z: bz, freq: 1.15 + b * 0.11, phase: b * 0.92 });
      k.bone = 2 + b;
      k.box(bx, by - cordL, bz, 0.022, cordL, 0.022, beamOpt);
      k.box(bx, by - cordL - slipH, bz, 0.16, slipH, 0.032, { kind: KIND.bamboo, depth: 0.96, tone: 0.25 + b * 0.14, ao: 0.96, bottom: true });
    }
    var lx0 = 1.95, ly0 = TER_Y + 3.16, lz0 = -0.65;
    var lanternPivot = { bone: 1, x: lx0, y: ly0, z: lz0, bodyY: ly0 - 0.74 };
    k.bone = 1;
    k.box(lx0, ly0 - 0.36, lz0, 0.028, 0.36, 0.028, beamOpt);
    k.box(lx0, ly0 - 0.96, lz0, 0.36, 0.58, 0.36, { kind: KIND.lantern, depth: 0.96, tone: 0.66, ao: 1.0, bottom: true });
    k.box(lx0, ly0 - 1.32, lz0, 0.032, 0.36, 0.032, { kind: KIND.bamboo, depth: 0.96, tone: 0.72, ao: 0.95 });
    k.bone = 0;

    /* 3. TERRACE SEATING: RATTAN CHAIRS FACING THE OLD TOWN + LOW TABLE + CC'S SMALL SINGING STAGE */
    for (var chS = -1; chS <= 1; chS += 2) {
      var cxL = -2.2 + chS * 1.18, czL = 2.05;
      k.at(cxL, TER_Y, czL, chS * 0.32, 0);
      k.box(0, 0.36, 0, 0.74, 0.08, 0.70, ratOpt);
      k.box(0, 0.44, -0.30, 0.74, 0.58, 0.08, ratOpt);
      k.box(-0.33, 0.44, 0, 0.08, 0.20, 0.66, ratOpt);
      k.box( 0.33, 0.44, 0, 0.08, 0.20, 0.66, ratOpt);
      k.box(-0.29, 0, -0.27, 0.06, 0.36, 0.06, beamOpt);
      k.box( 0.29, 0, -0.27, 0.06, 0.36, 0.06, beamOpt);
      k.box(-0.29, 0,  0.27, 0.06, 0.36, 0.06, beamOpt);
      k.box( 0.29, 0,  0.27, 0.06, 0.36, 0.06, beamOpt);
      k.resetAt();
    }
    k.box(-2.2, TER_Y + 0.46, 2.25, 0.88, 0.06, 0.66, beamOpt);
    k.box(-2.2, TER_Y,        2.25, 0.24, 0.46, 0.24, beamOpt);
    k.box(-2.2, TER_Y + 0.52, 2.25, 0.16, 0.22, 0.16, { kind: KIND.lampGlow, depth: 0.38, tone: 0.36, ao: 0.94, bottom: true });
    /* Small wooden singing stage for CC (mic stand + stool) on east end of terrace */
    k.box(4.6, TER_Y, 0.8, 3.4, 0.22, 2.8, deckOpt);
    k.limb([4.2, TER_Y + 0.22, 1.45], [4.2, TER_Y + 1.56, 1.45], 0.018, 0.014, { kind: KIND.stoneArch, depth: 0.94, tone: 0.32, ao: 0.92 });
    k.limb([4.2, TER_Y + 1.56, 1.45], [4.2, TER_Y + 1.58, 1.72], 0.016, 0.024, { kind: KIND.stoneArch, depth: 0.94, tone: 0.48, ao: 0.94 });
    k.box(4.9, TER_Y + 0.22, 0.95, 0.42, 0.52, 0.42, beamOpt);
    /* Slender plateau flower pots flanking the bar doorway & railing */
    var ljPots = [-6.4, -5.2, 6.2, 7.1];
    var ljPotOpt = { kind: KIND.timber, depth: 0.90, tone: 0.56, ao: 0.90, bottom: true };
    for (var pi = 0; pi < ljPots.length; pi++) {
      var pxL = ljPots[pi], pzL = 3.55;
      k.limb([pxL, TER_Y, pzL], [pxL, TER_Y + 0.28, pzL], 0.17, 0.22, ljPotOpt);
      for (var stI = 0; stI < 4; stI++) {
        var sa = stI * 1.57 + pi * 0.6;
        var txP = pxL + Math.cos(sa) * 0.12, tzP = pzL + Math.sin(sa) * 0.12;
        k.limb([pxL, TER_Y + 0.28, pzL], [txP, TER_Y + 0.62, tzP], 0.012, 0.008, { kind: KIND.foliage, depth: 0.92, tone: 0.58, ao: 0.96 });
        k.foliageLobe(txP, TER_Y + 0.65, tzP, 0.044, 0.056, 0.044, { kind: KIND.ceramic, depth: 0.95, tone: 0.94, ao: 0.98 });
      }
    }

    /* 4. ORGANIC LIJIANG OLD TOWN NAXI COURTYARD VALLEY (replaces uniform grid rows!) */
    /* Stepped Lion-Hill stone terraces descending smoothly from the bar plinth into the valley */
    k.box(0, 0.0, -28.0, 180.0, TER_Y - 0.30, 44.0, { kind: KIND.stoneArch, depth: 0.62, tone: 0.44, ao: 0.88 });
    k.box(0, 0.0, 4.5, 160.0, 2.2, 16.0, { kind: KIND.stoneArch, depth: 0.66, tone: 0.46, ao: 0.88 });
    function naxiHall(cx, cy, cz, w, d, wallH, rot90, depthVal) {
      var ww = rot90 ? d : w, dd = rot90 ? w : d;
      var wOpt = { kind: KIND.timber, depth: depthVal, tone: 0.34 + rnd() * 0.14, ao: 0.88, bottom: true };
      var rOpt = { kind: KIND.roofTile, depth: depthVal, tone: 0.28 + rnd() * 0.10, ao: 0.92, bottom: true };
      k.box(cx, cy, cz, ww, wallH, dd, wOpt);
      var rH = Math.min(2.3, Math.max(1.25, (rot90 ? ww : dd) * 0.32));
      var ov = 0.65;
      var yE = cy + wallH - 0.10, yR = cy + wallH + rH;
      if (!rot90) {
        var hw = ww * 0.5 + ov, hd = dd * 0.5 + ov;
        k.quad([cx - hw, yE, cz + hd], [cx + hw, yE, cz + hd], [cx + hw, yR, cz], [cx - hw, yR, cz], rOpt, [0, 0, 5, 0, 5, 3, 0, 3]);
        k.quad([cx + hw, yE, cz - hd], [cx - hw, yE, cz - hd], [cx - hw, yR, cz], [cx + hw, yR, cz], rOpt, [0, 0, 5, 0, 5, 3, 0, 3]);
      } else {
        var hw2 = ww * 0.5 + ov, hd2 = dd * 0.5 + ov;
        k.quad([cx + hw2, yE, cz + hd2], [cx + hw2, yE, cz - hd2], [cx, yR, cz - hd2], [cx, yR, cz + hd2], rOpt, [0, 0, 5, 0, 5, 3, 0, 3]);
        k.quad([cx - hw2, yE, cz - hd2], [cx - hw2, yE, cz + hd2], [cx, yR, cz + hd2], [cx, yR, cz - hd2], rOpt, [0, 0, 5, 0, 5, 3, 0, 3]);
      }
    }
    function naxiCompound(cx, cy, cz, variant, depthVal) {
      var wallL = { kind: KIND.limeWall, depth: depthVal, tone: 0.72 + rnd() * 0.10, ao: 0.90, bottom: true };
      if (variant === 0) {
        /* Naxi "三坊一照壁" (3 timber wings + 1 white screen wall enclosing a courtyard tree) */
        naxiHall(cx, cy, cz - 4.6, 11.4, 4.8, 3.8 + rnd() * 1.1, false, depthVal);
        naxiHall(cx - 5.0, cy, cz + 1.4, 7.6, 4.0, 3.0 + rnd() * 0.6, true, depthVal);
        naxiHall(cx + 5.0, cy, cz + 1.2, 7.4, 4.0, 3.1 + rnd() * 0.6, true, depthVal);
        k.box(cx, cy, cz + 5.6, 11.2, 2.4, 0.36, wallL);
        k.courtyardTree(cx + (rnd() - 0.5) * 1.8, cy, cz + 1.2, 0.84 + rnd() * 0.16, rnd, depthVal);
      } else if (variant === 1) {
        /* Staggered L-wing Naxi inn with glowing lantern eaves */
        naxiHall(cx - 1.5, cy, cz - 3.6, 10.6, 4.8, 4.2 + rnd() * 0.9, false, depthVal);
        naxiHall(cx + 4.4, cy, cz + 2.2, 8.6, 4.2, 3.3 + rnd() * 0.7, true, depthVal);
        k.courtyardTree(cx - 2.8, cy, cz + 2.4, 0.90, rnd, depthVal);
      } else {
        /* Clustered alley rooftops with mixed orientations & warm amber alley lanterns */
        naxiHall(cx - 3.4, cy, cz - 2.0, 7.8, 4.6, 3.4 + rnd() * 0.8, false, depthVal);
        naxiHall(cx + 3.8, cy, cz + 2.4, 8.6, 4.6, 4.1 + rnd() * 0.9, true, depthVal);
        k.courtyardTree(cx + 3.6, cy, cz - 3.2, 0.78, rnd, depthVal);
      }
      if (rnd() > 0.35) {
        k.box(cx + (rnd() - 0.5) * 4.0, cy + 2.6, cz + 4.4, 0.34, 0.44, 0.34, {
          kind: KIND.lantern, depth: depthVal, tone: 0.46, ao: 0.96
        });
      }
    }
    var ljValleyClusters = [
      /* Mid-slope compounds below the terrace railing */
      [-34, 0.0, 17, 0, 0.70], [-14, 0.0, 16, 1, 0.72], [8, 0.0, 18, 2, 0.72], [29, 0.0, 16, 0, 0.68], [52, 0.0, 19, 1, 0.62], [-56, 0.0, 20, 2, 0.62],
      /* Flanking Lion-Hill ridge compounds beside & behind Binghuo Bar (360° full backdrop) */
      [-24, TER_Y - 0.3, -4, 1, 0.76], [24, TER_Y - 0.3, -3, 0, 0.76], [-44, TER_Y - 0.3, -6, 2, 0.68], [44, TER_Y - 0.3, -5, 1, 0.68],
      [-64, TER_Y - 0.3, -8, 0, 0.60], [64, TER_Y - 0.3, -8, 2, 0.60], [-82, TER_Y - 0.3, -10, 1, 0.52], [82, TER_Y - 0.3, -10, 0, 0.52]
    ];
    for (var lvc = 0; lvc < ljValleyClusters.length; lvc++) {
      var lc = ljValleyClusters[lvc];
      naxiCompound(lc[0], lc[1], lc[2], lc[3], lc[4]);
    }
    /* Dense interlocking sea of Naxi courtyards filling the lower valley & rear hillside (zero bare slabs) */
    for (var vz = 32; vz <= 116; vz += 16.5) {
      var vDepth = clamp(0.62 - (vz - 32) * 0.0045, 0.22, 0.62);
      for (var vx = -96; vx <= 96; vx += 18.5) {
        if (Math.abs(vx + 2) < 6 && vz < 56) continue;
        var jx = vx + (rnd() - 0.5) * 3.0;
        var jz = vz + (rnd() - 0.5) * 2.6;
        naxiCompound(jx, 0.0, jz, Math.floor(rnd() * 3), vDepth);
      }
    }
    for (var bz = -22; bz >= -44; bz -= 16) {
      for (var bx = -82; bx <= 82; bx += 19.0) {
        naxiCompound(bx + (rnd() - 0.5) * 2.5, TER_Y - 0.3, bz + (rnd() - 0.5) * 2.0, Math.floor(rnd() * 3), 0.54);
      }
    }
    /* Lijiang flagstone pedestrian streets, strolling visitors & parked old-town bicycles */
    k.roadStrip(0, 0.02, 25.5, 130, 3.8, false, 0.64, false);
    k.roadStrip(-2.0, 0.02, 34.0, 48, 3.4, true, 0.62, false);
    k.pedestrian(-5.4, TER_Y, 3.2, 0.25, { coatTone: 0.36 });
    k.pedestrian(-4.7, TER_Y, 3.4, -0.35, { lightCoat: true, coatTone: 0.78 });
    k.pedestrian(3.2, TER_Y, 2.9, -0.5, { coatTone: 0.42 });
    k.pedestrian(-10.5, 0.06, 25.0, 1.4, { lightCoat: true, coatTone: 0.76, depth: 0.68 });
    k.pedestrian(-9.4, 0.06, 25.6, 1.6, { coatTone: 0.30, depth: 0.68 });
    k.pedestrian(12.2, 0.06, 24.8, -1.5, { coatTone: 0.44, depth: 0.66 });
    k.bicycle(-6.8, TER_Y, -2.5, 0.45, 0.90);
    k.bicycle(-3.6, 0.06, 23.4, 0.15, 0.68);

    var anchors = [
      {
        id: "lj_rattan",
        pos: [-2.20, TER_Y + 0.85, 2.05],
        title: "高处藤椅 · 俯瞰丽江古城",
        reach: 9.0,
        keywords: "藤椅|藤编|椅子|丽江|古城|俯身|秀气|壮阔",
        fallback: "仰靠在藤编的椅子上，抬头是挂在屋檐上的竹片和摇曳的灯笼，俯身就是整座丽江古城的万家灯火。"
      },
      {
        id: "lj_stage",
        pos: [4.60, TER_Y + 1.35, 1.25],
        title: "冰火驻唱台 · 听一首歌",
        reach: 9.0,
        keywords: "冰火|CC|歌|唱|音乐|酒吧|吉他",
        fallback: "这是开在高处的冰火酒吧。晚风吹乱鬓发，木台上的暖灯和歌声陪安静的人坐一会儿。"
      },
      {
        id: "lj_veranda",
        pos: [-2.80, TER_Y + 2.45, -0.65],
        title: "屋檐竹片 · 随风摇曳灯笼",
        reach: 9.0,
        keywords: "竹|屋檐|灯笼|风|夜|安静",
        fallback: "屋檐上的竹片随晚风轻轻相碰，灯笼的暖光晃在木栏杆上。"
      }
    ];

    return {
      kit: k,
      walkable: true,
      anchors: anchors,
      bambooPivots: bambooPivots,
      lanternPivot: lanternPivot,
      cityKind: 2
    };
  }

  /* -------------------------------------------------------------------------
     Phase 2: 青岛 · 海滨石堤栈桥与灯塔（保留原版弯弧海岸与灯塔灵魂，零套用南京/丽江模板）
     ------------------------------------------------------------------------- */
  function buildQingdaoWalkable3D() {
    var k = new Kit(false);
    var rnd = mulberry32(532100);
    var PROM_Y = 2.0;

    /* 0. Wide shimmering Yellow Sea (y = 0.0) & far coastal mist */
    k.quad([-420, 0.0, 420], [420, 0.0, 420], [420, 0.0, -420], [-420, 0.0, -420], {
      kind: KIND.water, depth: 0.90, tone: 0.62, ao: 1.0
    });

    var stoneOpt = { kind: KIND.stoneArch, depth: 0.90, tone: 0.56, ao: 0.90, bottom: true };
    var deckOpt  = { kind: KIND.timber,    depth: 0.92, tone: 0.42, ao: 0.88, bottom: true };
    var postOpt  = { kind: KIND.timber,    depth: 0.92, tone: 0.28, ao: 0.84, bottom: true };
    var wallOpt  = { kind: KIND.limeWall,  depth: 0.90, tone: 0.78, ao: 0.92, bottom: true };

    /* 1. CONTINUOUS COASTAL STONE PROMENADE (y = 2.0) EXTENDING ALONG THE BAY (no floating island!) */
    k.box(0, 0.0, 36.0, 340.0, PROM_Y - 0.14, 77.2, { kind: KIND.stoneArch, depth: 0.74, tone: 0.54, ao: 0.88, bottom: true });
    k.box(0, PROM_Y - 0.14, 2.2, 340.0, 0.14, 9.8, { kind: KIND.stoneArch, depth: 0.92, tone: 0.62, ao: 0.94, bottom: true });
    /* Stone seawall parapet with wide opening at x in [-2.0, 2.0] for the wooden pier */
    for (var sS = -1; sS <= 1; sS += 2) {
      k.box(sS * 7.0, PROM_Y, -2.55, 10.0, 0.92, 0.28, stoneOpt);
      k.box(sS * 7.0, PROM_Y + 0.92, -2.55, 10.2, 0.09, 0.36, { kind: KIND.stoneArch, depth: 0.92, tone: 0.68, ao: 0.94 });
      /* Extending coastal seawall beyond the walkable promenade */
      k.box(sS * 91.0, PROM_Y, -2.55, 158.0, 0.78, 0.30, { kind: KIND.stoneArch, depth: 0.72, tone: 0.56, ao: 0.90 });
    }

    /* 2. WOODEN PIER EXTENDING OUT OVER THE SEA TOWARD THE LIGHTHOUSE (-z) */
    k.box(0, PROM_Y - 0.12, -11.5, 3.8, 0.14, 18.2, deckOpt);
    for (var zp = -3.6; zp >= -19.8; zp -= 3.2) {
      k.box(-1.62, 0.0, zp, 0.26, PROM_Y - 0.06, 0.26, postOpt);
      k.box( 1.62, 0.0, zp, 0.26, PROM_Y - 0.06, 0.26, postOpt);
      /* Timber pier rail posts */
      k.box(-1.82, PROM_Y, zp, 0.09, 0.88, 0.09, postOpt);
      k.box( 1.82, PROM_Y, zp, 0.09, 0.88, 0.09, postOpt);
    }
    k.box(-1.82, PROM_Y + 0.88, -11.5, 0.12, 0.07, 18.2, postOpt);
    k.box( 1.82, PROM_Y + 0.88, -11.5, 0.12, 0.07, 18.2, postOpt);
    /* Pier-end octagonal lookout platform */
    k.box(0, 0.0, -21.2, 6.2, PROM_Y - 0.12, 3.6, stoneOpt);
    k.box(0, PROM_Y - 0.12, -21.2, 6.4, 0.14, 3.8, deckOpt);
    /* Warm seaside pier lamps (soft KIND.lantern so they never blind!) */
    var lampZs = [-6.8, -13.2, -19.8];
    for (var li = 0; li < lampZs.length; li++) {
      for (var ls = -1; ls <= 1; ls += 2) {
        var lx = ls * 1.82, lz = lampZs[li];
        k.box(lx, PROM_Y + 0.88, lz, 0.07, 1.48, 0.07, postOpt);
        k.box(lx, PROM_Y + 2.34, lz, 0.26, 0.34, 0.26, { kind: KIND.lantern, depth: 0.72, tone: 0.44, ao: 0.94, bottom: true });
      }
    }

    /* 3. TWO SEASIDE WOODEN BENCHES + LOW COASTAL PLANTERS */
    for (var bs = -1; bs <= 1; bs += 2) {
      var bx = bs * 5.2, bz = -0.95;
      k.box(bx, PROM_Y + 0.38, bz, 1.85, 0.08, 0.56, deckOpt);
      k.box(bx, PROM_Y + 0.46, bz + 0.26, 1.85, 0.44, 0.08, deckOpt);
      k.box(bx - 0.78, PROM_Y, bz, 0.09, 0.38, 0.48, postOpt);
      k.box(bx + 0.78, PROM_Y, bz, 0.09, 0.38, 0.48, postOpt);
    }
    var qdPots = [-8.6, -2.8, 2.8, 8.6];
    for (var qp = 0; qp < qdPots.length; qp++) {
      var qpx = qdPots[qp];
      k.box(qpx, PROM_Y, 4.2, 1.4, 0.38, 0.95, stoneOpt);
      k.foliageLobe(qpx - 0.25, PROM_Y + 0.56, 4.2, 0.42, 0.22, 0.38, { kind: KIND.foliage, depth: 0.92, tone: 0.50, ao: 0.94 });
      k.foliageLobe(qpx + 0.28, PROM_Y + 0.52, 4.18, 0.36, 0.18, 0.34, { kind: KIND.foliage, depth: 0.92, tone: 0.56, ao: 0.94 });
    }

    /* 4. ORIGINAL CURVING COASTAL HEADLAND, LIGHTHOUSE & HILLSIDE HOUSES (preserved!) */
    var capeSegs = 16;
    for (var cs = 0; cs < capeSegs; cs++) {
      var u0 = cs / capeSegs, u1 = (cs + 1) / capeSegs;
      var a0 = u0 * 1.48, a1 = u1 * 1.48;
      var x0 = -28 - (1 - Math.cos(a0)) * 185, z0 = -78 - Math.sin(a0) * 145;
      var x1 = -28 - (1 - Math.cos(a1)) * 185, z1 = -78 - Math.sin(a1) * 145;
      var back0 = 18 + u0 * 68, back1 = 18 + u1 * 68;
      k.quad([x1, 1.25, z1], [x0, 1.25, z0], [x0 - back0 * 0.68, 3.6 + u0 * 8.5, z0 - back0], [x1 - back1 * 0.68, 3.6 + u1 * 8.5, z1 - back1], {
        kind: KIND.stoneArch, depth: 0.55 - u0 * 0.25, tone: 0.48 + (cs % 2) * 0.06, ao: 0.88
      });
    }
    k.prismSpire(-28, 1.1, -80, 10, 8.2, 2.4, 0.8, { kind: KIND.stoneArch, depth: 0.55, tone: 0.52, ao: 0.92 });
    k.prismSpire(-28, 3.0, -79, 10, 2.2, 12.4, 2.6, { kind: KIND.stoneArch, depth: 0.55, tone: 0.92, ao: 0.98 });
    k.box(-28, 15.0, -79, 1.5, 1.4, 1.5, { kind: KIND.lantern, depth: 0.28, tone: 0.58, ao: 1.0 });
    /* Helper: Qingdao cream-wall terracotta-roof coastal villa ("红瓦绿树" hillside villas) */
    function qingdaoVilla(vx, vy, vz, w, d, h, rot90, depthVal, hasTower) {
      var ww = rot90 ? d : w, dd = rot90 ? w : d;
      var vWall = { kind: KIND.limeWall, depth: depthVal, tone: 0.78 + rnd() * 0.12, ao: 0.92, bottom: true };
      var vRoof = { kind: KIND.timber,   depth: depthVal, tone: 0.48 + rnd() * 0.10, ao: 0.92, bottom: true };
      k.box(vx, vy, vz, ww, h, dd, vWall);
      var rH = Math.min(2.6, Math.max(1.5, Math.min(ww, dd) * 0.36));
      var yE = vy + h - 0.08, yR = vy + h + rH;
      var hw = ww * 0.5 + 0.45, hd = dd * 0.5 + 0.45;
      if (!rot90) {
        k.quad([vx - hw, yE, vz + hd], [vx + hw, yE, vz + hd], [vx + hw * 0.85, yR, vz], [vx - hw * 0.85, yR, vz], vRoof);
        k.quad([vx + hw, yE, vz - hd], [vx - hw, yE, vz - hd], [vx - hw * 0.85, yR, vz], [vx + hw * 0.85, yR, vz], vRoof);
      } else {
        k.quad([vx + hw, yE, vz + hd], [vx + hw, yE, vz - hd], [vx, yR, vz - hd * 0.85], [vx, yR, vz + hd * 0.85], vRoof);
        k.quad([vx - hw, yE, vz - hd], [vx - hw, yE, vz + hd], [vx, yR, vz + hd * 0.85], [vx, yR, vz - hd * 0.85], vRoof);
      }
      if (hasTower) {
        var tx = vx + ww * 0.34, tz = vz - dd * 0.30;
        k.box(tx, vy, tz, 2.2, h + 1.8, 2.2, vWall);
        k.prismSpire(tx, vy + h + 1.8, tz, 6, 1.55, 2.4, 0.08, vRoof);
      }
      /* Warm coastal window glow */
      k.box(vx, vy + h * 0.52, vz - dd * 0.5 - 0.04, ww * 0.34, 0.82, 0.06, {
        kind: KIND.lantern, depth: depthVal, tone: 0.36, ao: 0.92
      });
    }
    for (var q = 0; q < 24; q++) {
      var uQ = (q + 0.5) / 24;
      var ang = 0.14 + uQ * 1.24;
      var tier = q % 3;
      var baseX = -28 - (1 - Math.cos(ang)) * 185;
      var baseZ = -78 - Math.sin(ang) * 145;
      var backOff = 14 + tier * 16 + rnd() * 6;
      var qx = baseX - backOff * 0.65;
      var qz = baseZ - backOff;
      var qy = 2.0 + uQ * 4.5 + tier * 2.0;
      qingdaoVilla(qx, qy, qz, 6.4 + rnd() * 2.8, 4.8 + rnd() * 1.6, 3.8 + rnd() * 2.0, (q % 3 === 0), 0.44, (q % 5 === 0));
      if (q % 2 === 0) k.courtyardTree(qx + 4.8, qy, qz + 3.2, 0.92, rnd, 0.46);
    }
    /* Stepped coastal green hillside behind the promenade packed with Qingdao villas & pines (zero bare slope!) */
    k.box(0, 0.0, 26.0, 320.0, 4.4, 24.0, { kind: KIND.stoneArch, depth: 0.64, tone: 0.46, ao: 0.88 });
    k.box(0, 0.0, 52.0, 320.0, 7.6, 32.0, { kind: KIND.stoneArch, depth: 0.54, tone: 0.42, ao: 0.86 });
    k.roadStrip(0, 4.42, 30.5, 290, 5.4, false, 0.60, false);
    for (var qx1 = -146; qx1 <= 146; qx1 += 17.5) {
      var jx1 = qx1 + (rnd() - 0.5) * 3.0;
      var jz1 = 20.5 + (rnd() - 0.5) * 3.2;
      var d1 = clamp(0.70 - Math.abs(qx1) * 0.0018, 0.34, 0.70);
      qingdaoVilla(jx1, 4.4, jz1, 8.2 + rnd() * 2.4, 5.2 + rnd() * 1.2, 4.0 + rnd() * 1.6, (rnd() > 0.66), d1, (rnd() > 0.68));
      k.courtyardTree(jx1 - 5.2, 4.4, jz1 - 3.6, 0.94 + rnd() * 0.16, rnd, d1);
      if (rnd() > 0.45) k.courtyardTree(jx1 + 5.6, 4.4, jz1 + 3.2, 0.88 + rnd() * 0.14, rnd, d1);
    }
    for (var qz2 = 41.5; qz2 <= 61.5; qz2 += 16.5) {
      for (var qx2 = -144; qx2 <= 144; qx2 += 19.5) {
        var jx2 = qx2 + (rnd() - 0.5) * 3.6;
        var jz2 = qz2 + (rnd() - 0.5) * 2.8;
        var d2 = clamp(0.56 - Math.abs(qx2) * 0.0016, 0.24, 0.56);
        qingdaoVilla(jx2, 7.6, jz2, 8.8 + rnd() * 2.6, 5.4 + rnd() * 1.2, 4.4 + rnd() * 1.8, (rnd() > 0.6), d2, (rnd() > 0.72));
        k.courtyardTree(jx2 + 5.8, 7.6, jz2 - 3.4, 0.96 + rnd() * 0.18, rnd, d2);
      }
    }
    /* Seafront pines lining the extending promenade */
    for (var spx = -142; spx <= 142; spx += 16) {
      if (Math.abs(spx) < 14) continue;
      k.courtyardTree(spx, PROM_Y, 5.2, 0.98, rnd, 0.72);
    }
    /* Qingdao coastal avenue ("滨海大道"), coastal bus, cars, sailboats & strolling citizens */
    k.roadStrip(0, PROM_Y + 0.01, 9.6, 220, 6.4, false, 0.78, true);
    k.cityVehicle(-18.0, PROM_Y + 0.06, 8.2, Math.PI * 0.5, "bus", 0.78);
    k.cityVehicle(14.5,  PROM_Y + 0.06, 11.0, -Math.PI * 0.5, "car", 0.80);
    k.cityVehicle(-42.0, PROM_Y + 0.06, 11.0, -Math.PI * 0.5, "car", 0.72);
    k.cityVehicle(48.0,  PROM_Y + 0.06, 8.2, Math.PI * 0.5, "car", 0.70);
    k.canalBoat(-16.5, 0.02, -32.0, 0.42, "sailboat", 0.74);
    k.canalBoat(22.0,  0.02, -46.0, -0.35, "sailboat", 0.66);
    k.pedestrian(-1.1, PROM_Y, -19.8, 0.15, { coatTone: 0.30 });
    k.pedestrian(-0.4, PROM_Y, -20.1, -0.22, { lightCoat: true, coatTone: 0.80 });
    k.pedestrian(6.4,  PROM_Y, -1.3, 0.4, { coatTone: 0.40 });
    k.pedestrian(-9.2, PROM_Y, 2.2, 1.35, { lightCoat: true, coatTone: 0.76 });
    k.bicycle(9.4, PROM_Y, 4.6, 0.32, 0.88);
    k.bicycle(-11.2, PROM_Y, 4.8, -0.25, 0.86);

    var anchors = [
      {
        id: "qd_bench",
        pos: [-5.2, PROM_Y + 0.85, -0.95],
        title: "滨海长椅 · 坐下看灯塔",
        reach: 10.0,
        keywords: "青岛|海|灯塔|风|长椅|沙滩|海浪|留|停",
        fallback: "海风从栈桥尽头吹过来，对岸岬角上的灯塔安静地亮着。"
      },
      {
        id: "qd_pier",
        pos: [0.0, PROM_Y + 1.15, -18.5],
        title: "木栈桥尽头 · 走进海风里",
        reach: 12.0,
        keywords: "栈桥|海边|海|浪|走|远处|转身|夜",
        fallback: "脚下是黄海的微光，栈桥两侧的灯盏一直延伸进海雾里。"
      },
      {
        id: "qd_slope",
        pos: [-11.5, PROM_Y + 0.95, 7.2],
        title: "坡巷望海 · 深夜湿巷看灯火",
        reach: 11.0,
        keywords: "坡|巷|灯火|青岛|海|夜|雨|路灯",
        fallback: "踩着打湿的青石坡往下走，两侧暖灯拉出长影，坡尽头豁然看见远海与灯火。"
      }
    ];

    return {
      kit: k,
      walkable: true,
      anchors: anchors,
      bambooPivots: [],
      lanternPivot: null,
      cityKind: 6
    };
  }

  /* -----------------------------------------------------------------------
     XITANG WALKABLE 3D: Misty Jiangnan Canal, Covered Corridors ("烟雨长廊"),
     Walkable Single-Arch Stone Bridge, Black-Awning Boats & "我在西塘等你" Bar
     ----------------------------------------------------------------------- */
  function buildXitangWalkable3D() {
    var k = new Kit(false);
    var rnd = mulberry32(409400);
    var QUAY_Y = 2.0;

    /* 0. Distant Jiangnan misty hills (preserved from original Xitang) & canal water plane */
    k.mountainRange(-345, 680, 95, -14, 20, 3094, 0.3);
    k.quad([-380, 0.0, 48], [380, 0.0, 48], [420, 0.0, -340], [-420, 0.0, -340], {
      kind: KIND.water, depth: 0.85, tone: 0.52, ao: 1.0
    });

    var stoneOpt = { kind: KIND.stoneArch, depth: 0.90, tone: 0.54, ao: 0.90, bottom: true };
    var slabOpt  = { kind: KIND.stoneArch, depth: 0.92, tone: 0.60, ao: 0.94, bottom: true };
    var woodOpt  = { kind: KIND.timber,    depth: 0.92, tone: 0.34, ao: 0.86, bottom: true };
    var darkWood = { kind: KIND.timber,    depth: 0.92, tone: 0.24, ao: 0.82, bottom: true };
    var roofOpt  = { kind: KIND.roofTile,  depth: 0.92, tone: 0.40, ao: 0.92, bottom: true };
    var wallOpt  = { kind: KIND.limeWall,  depth: 0.90, tone: 0.80, ao: 0.94, bottom: true };

    /* 1. EAST & WEST WALKABLE BLUESTONE QUAYS (canal occupies x in [-6.5, 0.5], center x = -3.0) */
    /* East walkable quay: x in [0.5, 9.5], z in [-28, 12] (default spawn x=1.55, z=5.10 lands cleanly here) */
    k.box(5.0, 0.0, -8.0, 9.0, QUAY_Y - 0.14, 40.0, stoneOpt);
    k.box(5.0, QUAY_Y - 0.14, -8.0, 9.1, 0.14, 40.2, slabOpt);
    /* West walkable quay: x in [-15.5, -6.5], z in [-28, 12] */
    k.box(-11.0, 0.0, -8.0, 9.0, QUAY_Y - 0.14, 40.0, stoneOpt);
    k.box(-11.0, QUAY_Y - 0.14, -8.0, 9.1, 0.14, 40.2, slabOpt);

    /* Low stone riverside curbs with openings at the bridge (z in [-14.2, -10.2]) and wharf steps (z in [-2.6, 0.6]) */
    var eastCurbs = [[-21.2, 13.6], [-6.4, 7.6], [6.3, 11.4]];
    for (var ec = 0; ec < eastCurbs.length; ec++) {
      k.box(0.68, QUAY_Y, eastCurbs[ec][0], 0.26, 0.36, eastCurbs[ec][1], stoneOpt);
    }
    var westCurbs = [[-21.2, 13.6], [0.9, 22.2]];
    for (var wc = 0; wc < westCurbs.length; wc++) {
      k.box(-6.68, QUAY_Y, westCurbs[wc][0], 0.26, 0.36, westCurbs[wc][1], stoneOpt);
    }

    /* East riverside stone landing steps ("河埠头") descending gently to the water */
    for (var st = 0; st < 4; st++) {
      var stepW = 0.52 + st * 0.14;
      k.box(0.5 - stepW * 0.5, QUAY_Y - 0.38 * (st + 1), -1.0, stepW, 0.38, 3.0, stoneOpt);
    }

    /* 2. COVERED TIMBER CORRIDORS ("烟雨长廊") ALONG BOTH BANKS */
    function buildCorridorBank(isEast) {
      var edgeX = isEast ? 0.85 : -6.85;
      var innerX = isEast ? 4.85 : -10.85;
      var midX = (edgeX + innerX) * 0.5;
      /* Continuous dark-timber eave beam & pitched Jiangnan tile roof canopy */
      k.box(edgeX, QUAY_Y + 3.10, -8.0, 0.24, 0.26, 38.0, darkWood);
      k.box(innerX, QUAY_Y + 4.05, -8.0, 0.24, 0.26, 38.0, darkWood);
      var roofX0 = isEast ? 0.35 : -11.15;
      var roofX1 = isEast ? 5.15 : -6.35;
      var y0 = isEast ? (QUAY_Y + 3.16) : (QUAY_Y + 4.28);
      var y1 = isEast ? (QUAY_Y + 4.28) : (QUAY_Y + 3.16);
      k.quad([roofX0, y0, 11.2], [roofX1, y1, 11.2], [roofX1, y1, -27.2], [roofX0, y0, -27.2],
        roofOpt, [0, 0, 5, 0, 5, 36, 0, 36]);
      k.quad([roofX1, y1 - 0.14, 11.2], [roofX0, y0 - 0.14, 11.2], [roofX0, y0 - 0.14, -27.2], [roofX1, y1 - 0.14, -27.2],
        darkWood, [0, 0, 5, 0, 5, 36, 0, 36]);

      /* Grounded corridor columns, cross-tie beams & soft warm eaves lanterns (KIND.lantern) */
      for (var pz = 9.2; pz >= -25.8; pz -= 4.4) {
        /* Leave bridge entrance clear at z in [-14.4, -10.0] */
        if (pz > -14.4 && pz < -10.0) continue;
        k.box(edgeX, QUAY_Y, pz, 0.22, 3.18, 0.22, woodOpt);
        k.box(midX, QUAY_Y + 3.45, pz, Math.abs(innerX - edgeX), 0.16, 0.16, darkWood);
        /* Wooden benches tucked between alternating pillars */
        if (Math.abs(pz - 5.1) > 2.2 && Math.abs(pz + 1.0) > 2.2 && Math.round(pz) % 2 === 0) {
          k.box(edgeX + (isEast ? 0.18 : -0.18), QUAY_Y + 0.44, pz - 2.1, 0.42, 0.08, 2.2, woodOpt);
        }
        /* Soft eaves lantern every second bay (skip pivot bay on east side) */
        if (Math.abs(Math.round((pz + 26) / 4.4)) % 2 === 0 && !(isEast && Math.abs(pz - 0.4) < 2.2)) {
          var lx = edgeX + (isEast ? -0.16 : 0.16);
          k.box(lx, QUAY_Y + 2.86, pz, 0.03, 0.32, 0.03, darkWood);
          k.box(lx, QUAY_Y + 2.42, pz, 0.34, 0.48, 0.34, {
            kind: KIND.lantern, depth: 0.86, tone: 0.44, ao: 0.96, bottom: true
          });
        }
      }
    }
    buildCorridorBank(true);
    buildCorridorBank(false);

    /* Gently swaying hero eaves lantern on east corridor (bone 1) */
    var lanternPivot = { bone: 1, x: 0.72, y: QUAY_Y + 3.08, z: 0.8, bodyY: QUAY_Y + 2.52 };
    k.bone = 1;
    k.box(0.72, QUAY_Y + 2.78, 0.8, 0.035, 0.34, 0.035, darkWood);
    k.box(0.72, QUAY_Y + 2.26, 0.8, 0.42, 0.56, 0.42, {
      kind: KIND.lantern, depth: 0.94, tone: 0.48, ao: 1.0, bottom: true
    });
    k.bone = 0;

    /* 3. EAST BANK "我在西塘等你" RIVERSIDE BAR FACADE & ROW HOUSES (soft latticed windows) */
    /* Main bar storefront facing the corridor at x = 5.2, z in [-0.5, 6.5] */
    k.box(7.4, QUAY_Y, 3.0, 4.4, 6.2, 7.6, wallOpt);
    k.gableHouse(7.4, QUAY_Y + 3.2, 3.0, 5.2, 3.0, 2.2, 8.2, Math.PI * 0.5, { depth: 0.92, tone: 0.44 });
    /* Timber doorway & two warm wood-latticed bar windows (soft KIND.lantern, never glaring) */
    var winZs = [1.2, 4.8];
    for (var wi = 0; wi < winZs.length; wi++) {
      var wz = winZs[wi];
      k.box(5.18, QUAY_Y + 1.08, wz, 0.06, 1.38, 1.56, { kind: KIND.lantern, depth: 0.92, tone: 0.34, ao: 0.92 });
      k.box(5.12, QUAY_Y + 1.06, wz, 0.09, 0.08, 1.66, darkWood);
      k.box(5.12, QUAY_Y + 2.44, wz, 0.09, 0.08, 1.66, darkWood);
      k.box(5.12, QUAY_Y + 1.75, wz, 0.08, 0.05, 1.58, darkWood);
      for (var wg = -1; wg <= 1; wg++) {
        k.box(5.12, QUAY_Y + 1.08, wz + wg * 0.52, 0.08, 1.38, 0.05, darkWood);
      }
    }
    /* Recessed timber bar doorway at z = 3.0 */
    k.box(5.18, QUAY_Y, 3.0, 0.06, 2.32, 1.32, { kind: KIND.lantern, depth: 0.92, tone: 0.30, ao: 0.90 });
    k.box(5.12, QUAY_Y, 2.34, 0.12, 2.38, 0.10, darkWood);
    k.box(5.12, QUAY_Y, 3.66, 0.12, 2.38, 0.10, darkWood);
    k.box(5.12, QUAY_Y + 2.34, 3.0, 0.12, 0.12, 1.46, darkWood);
    /* Horizontal wooden signboard ("我在西塘等你") over doorway */
    k.box(5.05, QUAY_Y + 2.58, 3.0, 0.10, 0.42, 1.92, darkWood);
    /* Small wooden tea/wine table & stools tucked inside corridor by the bar */
    k.box(3.85, QUAY_Y + 0.64, 1.2, 0.88, 0.07, 0.88, woodOpt);
    k.box(3.85, QUAY_Y, 1.2, 0.14, 0.64, 0.14, darkWood);
    k.box(3.85, QUAY_Y + 0.72, 1.2, 0.16, 0.24, 0.16, { kind: KIND.lantern, depth: 0.94, tone: 0.36, ao: 0.94, bottom: true });

    /* Neighboring Jiangnan white-wall black-tile houses lining both walkable corridors */
    var nearHouseZs = [-22.5, -15.5, -8.5, -2.5, 9.2];
    for (var nh = 0; nh < nearHouseZs.length; nh++) {
      var nhz = nearHouseZs[nh];
      if (nhz !== -2.5) {
        k.gableHouse(8.4, QUAY_Y, nhz, 6.2, 4.4 + (nh % 2) * 0.8, 2.1, 6.4, Math.PI * 0.5, {
          depth: 0.86, tone: 0.46 + (nh % 3) * 0.12
        });
      }
      k.gableHouse(-14.4, QUAY_Y, nhz, 6.2, 4.6 + ((nh + 1) % 2) * 0.7, 2.1, 6.4, -Math.PI * 0.5, {
        depth: 0.86, tone: 0.48 + ((nh + 1) % 3) * 0.12
      });
    }

    /* 4. WALKABLE SINGLE-ARCH JIANGNAN STONE BRIDGE AT z = -12.2 (x from -7.4 to +1.4) */
    var BR_Z = -12.2;
    /* Solid stone abutments seated into both quays */
    k.box(-6.9, 0.0, BR_Z, 1.6, QUAY_Y + 0.18, 4.2, stoneOpt);
    k.box( 0.9, 0.0, BR_Z, 1.6, QUAY_Y + 0.18, 4.2, stoneOpt);
    /* Curved single-arch stone vault */
    k.arcBlock(-3.0, -3.55, BR_Z, 5.85, 6.72, -1.95, 1.95, -0.70, 0.70, 18, slabOpt, true);
    /* Stepped bridge deck slabs & low carved stone parapets matching evalWalkFloorY */
    var bSteps = 14;
    for (var bi = 0; bi < bSteps; bi++) {
      var bx0 = -7.2 + (bi + 0.5) * (8.4 / bSteps);
      var bt = clamp(1.0 - Math.abs(bx0 + 3.0) / 4.4, 0, 1);
      var bArchY = QUAY_Y + 1.35 * (bt * bt * (3.0 - 2.0 * bt));
      k.box(bx0, bArchY - 0.22, BR_Z, 0.72, 0.22, 3.85, slabOpt);
      /* Stone bridge parapet walls on north & south edges */
      k.box(bx0, bArchY, BR_Z - 1.88, 0.70, 0.78, 0.20, stoneOpt);
      k.box(bx0, bArchY, BR_Z + 1.88, 0.70, 0.78, 0.20, stoneOpt);
      if (bi === 0 || bi === 6 || bi === 7 || bi === bSteps - 1) {
        k.box(bx0, bArchY, BR_Z - 1.88, 0.28, 0.94, 0.28, slabOpt);
        k.box(bx0, bArchY, BR_Z + 1.88, 0.28, 0.94, 0.28, slabOpt);
      }
    }

    /* 5. TWO BLACK-AWNING WOODEN BOATS ("乌篷船") ON THE CANAL */
    function buildWupengBoat(bx, bz, yaw) {
      var cY = Math.cos(yaw), sY = Math.sin(yaw);
      function bp(lx, ly, lz) {
        return [bx + lx * cY - lz * sY, ly, bz + lx * sY + lz * cY];
      }
      /* Hull planks */
      k.box(bx, 0.02, bz, 1.32, 0.34, 4.4, darkWood);
      /* Arched black bamboo canopy ("乌篷") */
      k.box(bx, 0.36, bz - 0.15, 1.18, 0.68, 2.25, roofOpt);
      /* Soft bow lantern */
      var bow = bp(0, 0.44, 1.95);
      k.box(bow[0], 0.34, bow[2], 0.04, 0.36, 0.04, darkWood);
      k.box(bow[0], 0.62, bow[2], 0.22, 0.28, 0.22, { kind: KIND.lantern, depth: 0.88, tone: 0.46, ao: 0.98, bottom: true });
    }
    buildWupengBoat(-1.55, -2.2, 0.04);
    /* Bone 6: Gliding black-awning boat ("乌篷船") rowing slowly under the single-arch stone bridge */
    k.bone = 6;
    buildWupengBoat(-3.0, 0.0, 0.0);
    k.bone = 0;

    /* 6. DEEP WATER-TOWN NEIGHBORHOODS ON BOTH BANKS + SECOND BRIDGE & WILLOWS (fully packed, zero bare slabs!) */
    /* Town ground planes tightly fitted to the 5-tier dense Jiangnan roof fabric */
    k.box(38.0, 0.0, -56, 72.0, QUAY_Y - 0.12, 162.0, { kind: KIND.stoneArch, depth: 0.62, tone: 0.48, ao: 0.88 });
    k.box(-44.0, 0.0, -56, 72.0, QUAY_Y - 0.12, 162.0, { kind: KIND.stoneArch, depth: 0.62, tone: 0.48, ao: 0.88 });
    function xitangHouse(cx, cy, cz, w, d, wallH, rot90, depthVal) {
      var ww = rot90 ? d : w, dd = rot90 ? w : d;
      var wOpt = { kind: KIND.limeWall, depth: depthVal, tone: 0.78 + rnd() * 0.12, ao: 0.92, bottom: true };
      var rOpt = { kind: KIND.roofTile, depth: depthVal, tone: 0.32 + rnd() * 0.10, ao: 0.92, bottom: true };
      k.box(cx, cy, cz, ww, wallH, dd, wOpt);
      var rH = Math.min(2.2, Math.max(1.2, (rot90 ? ww : dd) * 0.34));
      var yE = cy + wallH - 0.10, yR = cy + wallH + rH;
      var hw = ww * 0.5 + 0.45, hd = dd * 0.5 + 0.45;
      if (!rot90) {
        k.quad([cx - hw, yE, cz + hd], [cx + hw, yE, cz + hd], [cx + hw, yR, cz], [cx - hw, yR, cz], rOpt);
        k.quad([cx + hw, yE, cz - hd], [cx - hw, yE, cz - hd], [cx - hw, yR, cz], [cx + hw, yR, cz], rOpt);
      } else {
        k.quad([cx + hw, yE, cz + hd], [cx + hw, yE, cz - hd], [cx, yR, cz - hd], [cx, yR, cz + hd], rOpt);
        k.quad([cx - hw, yE, cz - hd], [cx - hw, yE, cz + hd], [cx, yR, cz + hd], [cx, yR, cz - hd], rOpt);
      }
    }
    for (var bank = -1; bank <= 1; bank += 2) {
      var farEdgeX = bank === 1 ? 1.8 : -7.8;
      k.box(farEdgeX + bank * 1.4, QUAY_Y + 3.25, -96, 2.8, 0.24, 132, { kind: KIND.roofTile, depth: 0.56, tone: 0.40, ao: 0.90, bottom: true });
      /* 5 packed back-alley tiers filling the entire town slab edge-to-edge */
      var tierOffsets = [6.4, 19.8, 31.5, 44.5, 58.0];
      for (var fj = 0; fj < 14; fj++) {
        var fz = 18 - fj * 11.2 + (rnd() - 0.5) * 1.8;
        var dVal = clamp(0.76 - fj * 0.036, 0.24, 0.78);
        for (var ti = 0; ti < tierOffsets.length; ti++) {
          if (ti === 0 && fz >= -28) continue;
          var fx = farEdgeX + bank * (tierOffsets[ti] + (fj % 2) * 1.6);
          xitangHouse(fx, QUAY_Y, fz + (ti % 2) * 2.2, 8.2 + rnd() * 2.4, 5.4 + rnd() * 1.0, 4.0 + ((fj + ti) % 3) * 0.85, ((fj + ti) % 2 === 0), dVal * (1 - ti * 0.06));
          if (ti === 0) {
            k.box(farEdgeX + bank * 0.3, QUAY_Y + 2.55, fz, 0.34, 0.46, 0.34, {
              kind: KIND.lantern, depth: dVal, tone: 0.44, ao: 0.96
            });
          }
        }
        if (fj % 2 === 0) {
          k.courtyardTree(farEdgeX + bank * (25.0 + (fj % 3) * 11.0), QUAY_Y, fz + 3.6, 0.86 + rnd() * 0.16, rnd, dVal * 0.86);
        }
      }
    }
    /* Second distant stone arch bridge framing the deep canal perspective */
    k.arcBlock(-3.0, -7.2, -52, 11.4, 12.8, -2.2, 2.2, -0.82, 0.82, 18, {
      kind: KIND.stoneArch, depth: 0.52, tone: 0.62, ao: 0.92
    }, true);
    /* Canal-side weeping trees */
    k.courtyardTree(-9.8, QUAY_Y, -22.5, 0.92, rnd, 0.72);
    k.courtyardTree(4.6, QUAY_Y, -24.5, 0.88, rnd, 0.68);
    k.courtyardTree(-10.2, QUAY_Y, 7.6, 0.86, rnd, 0.78);
    /* Xitang stone back-alleys, umbrella walkers, bridge onlookers, bicycles & extra boats */
    k.roadStrip(16.0, QUAY_Y + 0.01, -36, 110, 3.2, true, 0.72, false);
    k.roadStrip(-22.0, QUAY_Y + 0.01, -36, 110, 3.2, true, 0.72, false);
    k.pedestrian(-2.4, QUAY_Y + 1.32, -11.4, -0.25, { umbrella: true, lightCoat: true, coatTone: 0.78 });
    k.pedestrian(-3.5, QUAY_Y + 1.32, -12.6, 0.35, { coatTone: 0.32 });
    k.pedestrian(2.6,  QUAY_Y, -4.8, 0.1, { umbrella: true, coatTone: 0.38 });
    k.pedestrian(-8.8, QUAY_Y, 2.4, 2.9, { lightCoat: true, coatTone: 0.74 });
    k.pedestrian(-9.4, QUAY_Y, 1.8, 3.1, { coatTone: 0.28 });
    k.bicycle(4.5, QUAY_Y, 6.2, 0.18, 0.90);
    k.bicycle(-10.4, QUAY_Y, -4.6, -0.12, 0.88);
    buildWupengBoat(-2.8, -36.5, 0.06);

    var anchors = [
      {
        id: "xt_bar",
        pos: [3.85, QUAY_Y + 1.05, 2.4],
        title: "我在西塘等你 · 临河廊棚酒馆",
        reach: 9.0,
        keywords: "西塘|等|风|雪|酒吧|吉他|故事|过客|客栈",
        fallback: "我们这个酒吧的主题是：我在西塘等你，可以等一阵风、等一场雪，也可能只是等一个人。"
      },
      {
        id: "xt_wharf",
        pos: [1.1, QUAY_Y + 0.85, -1.2],
        title: "青石河埠头 · 乌篷船泊岸",
        reach: 8.5,
        keywords: "河|船|水|雨|廊棚|离开|过客|微风",
        fallback: "河埠头的石阶一直探进水里，乌篷船头的暖灯在水面摇出细碎的光。"
      },
      {
        id: "xt_bridge",
        pos: [-3.0, QUAY_Y + 2.25, -12.2],
        title: "单孔石拱桥 · 望两岸烟雨长廊",
        reach: 10.5,
        keywords: "桥|江南|西塘|灯|夜|回忆|走|古镇",
        fallback: "站在石拱桥顶往下看，两岸烟雨长廊的灯笼连成两道温热的线。"
      }
    ];

    return {
      kit: k,
      walkable: true,
      anchors: anchors,
      bambooPivots: [],
      lanternPivot: lanternPivot,
      cityKind: 4
    };
  }

  /* -----------------------------------------------------------------------
     SUZHOU WALKABLE 3D: Ancient Moat Promenade, Waterside Stone Pier,
     Preserved City Gatehouse & Willow Islet Arch, and "第五个季节" Music Bar
     ----------------------------------------------------------------------- */
  function buildSuzhouWalkable3D() {
    var k = new Kit(false);
    var rnd = mulberry32(313000);
    var PROM_Y = 2.0;

    /* 0. Distant Suzhou misty hills & wide twilight moat water plane */
    k.mountainRange(-345, 720, 105, -14, 28, 3130, 0.25);
    k.quad([-440, 0.0, 220], [440, 0.0, 220], [460, 0.0, -360], [-460, 0.0, -360], {
      kind: KIND.water, depth: 0.86, tone: 0.52, ao: 1.0
    });

    var stoneOpt = { kind: KIND.stoneArch, depth: 0.90, tone: 0.54, ao: 0.90, bottom: true };
    var slabOpt  = { kind: KIND.stoneArch, depth: 0.92, tone: 0.62, ao: 0.94, bottom: true };
    var darkWood = { kind: KIND.timber,    depth: 0.92, tone: 0.24, ao: 0.82, bottom: true };
    var wallOpt  = { kind: KIND.limeWall,  depth: 0.90, tone: 0.82, ao: 0.94, bottom: true };
    var roofOpt  = { kind: KIND.roofTile,  depth: 0.92, tone: 0.36, ao: 0.92, bottom: true };

    /* Helper: authentic Suzhou white-wall black-tile house ("粉墙黛瓦 + 马头墙") */
    function suzhouHall(cx, cy, cz, w, d, wallH, rot90, depthVal, wallTone) {
      var ww = rot90 ? d : w;
      var dd = rot90 ? w : d;
      var wt = wallTone || (0.78 + rnd() * 0.12);
      var wOpt = { kind: KIND.limeWall, depth: depthVal, tone: wt, ao: 0.93, bottom: true };
      var rOpt = { kind: KIND.roofTile, depth: depthVal, tone: 0.32 + rnd() * 0.10, ao: 0.92, bottom: true };
      var cOpt = { kind: KIND.timber,   depth: depthVal, tone: 0.24, ao: 0.86, bottom: true };
      /* Whitewashed stucco body */
      k.box(cx, cy, cz, ww, wallH, dd, wOpt);
      /* Pitched double-slope dark tile roof with overhang */
      var ridgeH = Math.min(2.6, Math.max(1.35, (rot90 ? ww : dd) * 0.34));
      var ov = 0.55;
      if (!rot90) {
        var hw = ww * 0.5 + ov, hd = dd * 0.5 + ov, yE = cy + wallH - 0.12, yR = cy + wallH + ridgeH;
        k.quad([cx - hw, yE, cz + hd], [cx + hw, yE, cz + hd], [cx + hw, yR, cz], [cx - hw, yR, cz], rOpt, [0, 0, 6, 0, 6, 3, 0, 3]);
        k.quad([cx + hw, yE, cz - hd], [cx - hw, yE, cz - hd], [cx - hw, yR, cz], [cx + hw, yR, cz], rOpt, [0, 0, 6, 0, 6, 3, 0, 3]);
        /* Stepped Suzhou horse-head gable walls ("马头墙") at left & right ends */
        for (var side = -1; side <= 1; side += 2) {
          var gx = cx + side * (ww * 0.5 - 0.08);
          k.box(gx, cy + wallH, cz, 0.28, ridgeH * 0.55, dd + 0.35, wOpt);
          k.box(gx, cy + wallH + ridgeH * 0.55, cz, 0.28, ridgeH * 0.48, dd * 0.56, wOpt);
          k.box(gx, cy + wallH + ridgeH * 0.55, cz, 0.42, 0.14, dd + 0.50, rOpt);
          k.box(gx, cy + wallH + ridgeH * 1.03, cz, 0.42, 0.14, dd * 0.62, rOpt);
        }
        /* Subtle dark timber window band on front face */
        k.box(cx, cy + wallH * 0.56, cz + dd * 0.5 + 0.03, ww * 0.52, Math.min(0.9, wallH * 0.26), 0.06, cOpt);
      } else {
        var hw2 = ww * 0.5 + ov, hd2 = dd * 0.5 + ov, yE2 = cy + wallH - 0.12, yR2 = cy + wallH + ridgeH;
        k.quad([cx + hw2, yE2, cz + hd2], [cx + hw2, yE2, cz - hd2], [cx, yR2, cz - hd2], [cx, yR2, cz + hd2], rOpt, [0, 0, 6, 0, 6, 3, 0, 3]);
        k.quad([cx - hw2, yE2, cz - hd2], [cx - hw2, yE2, cz + hd2], [cx, yR2, cz + hd2], [cx, yR2, cz - hd2], rOpt, [0, 0, 6, 0, 6, 3, 0, 3]);
        for (var side2 = -1; side2 <= 1; side2 += 2) {
          var gz = cz + side2 * (dd * 0.5 - 0.08);
          k.box(cx, cy + wallH, gz, ww + 0.35, ridgeH * 0.55, 0.28, wOpt);
          k.box(cx, cy + wallH + ridgeH * 0.55, gz, ww * 0.56, ridgeH * 0.48, 0.28, wOpt);
          k.box(cx, cy + wallH + ridgeH * 0.55, gz, ww + 0.50, 0.14, 0.42, rOpt);
          k.box(cx, cy + wallH + ridgeH * 1.03, gz, ww * 0.62, 0.14, 0.42, rOpt);
        }
        k.box(cx + ww * 0.5 + 0.03, cy + wallH * 0.56, cz, 0.06, Math.min(0.9, wallH * 0.26), dd * 0.52, cOpt);
      }
    }

    /* Helper: organic Suzhou courtyard cluster (L-shaped, U-shaped, or walled garden compound with trees) */
    function suzhouCompound(cx, cy, cz, variant, depthVal) {
      var wWall = { kind: KIND.limeWall, depth: depthVal, tone: 0.80, ao: 0.92, bottom: true };
      var rCap  = { kind: KIND.roofTile, depth: depthVal, tone: 0.36, ao: 0.90, bottom: true };
      if (variant === 0) {
        /* Traditional 3-wing Suzhou courtyard ("三合院") enclosing a green patio */
        suzhouHall(cx, cy, cz - 5.2, 13.0, 5.4, 4.6 + rnd() * 1.2, false, depthVal);
        suzhouHall(cx - 5.6, cy, cz + 1.8, 8.6, 4.4, 3.4 + rnd() * 0.7, true, depthVal);
        suzhouHall(cx + 5.6, cy, cz + 1.6, 8.0, 4.4, 3.6 + rnd() * 0.6, true, depthVal);
        k.box(cx, cy, cz + 6.4, 13.6, 2.3, 0.38, wWall);
        k.box(cx, cy + 2.3, cz + 6.4, 14.0, 0.20, 0.66, rCap);
        k.courtyardTree(cx + (rnd() - 0.5) * 2.4, cy, cz + 1.4, 0.86 + rnd() * 0.18, rnd, depthVal);
      } else if (variant === 1) {
        /* L-shaped riverside mansion with walled garden & double trees */
        suzhouHall(cx - 1.4, cy, cz - 4.0, 11.8, 5.2, 5.0 + rnd() * 1.0, false, depthVal);
        suzhouHall(cx + 5.0, cy, cz + 2.4, 9.6, 4.6, 3.8 + rnd() * 0.8, true, depthVal);
        k.box(cx - 7.0, cy, cz + 2.2, 0.38, 2.5, 9.2, wWall);
        k.box(cx - 1.2, cy, cz + 6.8, 12.0, 2.5, 0.38, wWall);
        k.box(cx - 1.2, cy + 2.5, cz + 6.8, 12.4, 0.20, 0.66, rCap);
        k.courtyardTree(cx - 2.6, cy, cz + 2.6, 0.94, rnd, depthVal);
      } else {
        /* Compact twin-gable alley block with staggered ridge heights & courtyard foliage */
        suzhouHall(cx - 3.6, cy, cz - 2.4, 8.4, 5.0, 3.9 + rnd() * 0.9, false, depthVal);
        suzhouHall(cx + 4.2, cy, cz + 2.6, 9.4, 4.8, 4.8 + rnd() * 1.1, false, depthVal);
        suzhouHall(cx - 4.4, cy, cz + 3.6, 6.2, 4.2, 3.2 + rnd() * 0.5, true, depthVal);
        k.courtyardTree(cx + 3.8, cy, cz - 3.6, 0.82, rnd, depthVal);
      }
    }

    /* 1. CONTINUOUS SOUTH MOAT BANK & EXTENDING OLD-TOWN NEIGHBORHOOD (eliminates floating-island look!) */
    /* Continuous south embankment extending left/right into mist (x in [-190, 190], z in [-2.2, 130]) */
    k.box(0, 0.0, 63.9, 380.0, PROM_Y - 0.14, 132.2, { kind: KIND.stoneArch, depth: 0.72, tone: 0.50, ao: 0.88, bottom: true });
    k.box(0, PROM_Y - 0.14, 3.0, 380.0, 0.14, 10.6, slabOpt);
    /* Darker bluestone street lanes framing the walkable promenade & side alleys */
    k.box(0, PROM_Y - 0.13, 28.0, 380.0, 0.13, 39.4, { kind: KIND.stoneArch, depth: 0.68, tone: 0.44, ao: 0.86, bottom: true });

    /* Carved stone moat balustrade along z = -2.15 with central opening x in [-2.2, 2.2] */
    for (var sS = -1; sS <= 1; sS += 2) {
      k.box(sS * 7.85, PROM_Y, -2.15, 11.3, 0.84, 0.26, stoneOpt);
      k.box(sS * 7.85, PROM_Y + 0.84, -2.15, 11.5, 0.09, 0.34, slabOpt);
      for (var bp = 2.2; bp <= 13.2; bp += 3.6) {
        k.box(sS * bp, PROM_Y, -2.15, 0.30, 1.04, 0.30, slabOpt);
      }
      /* Extending low riverside stone curb beyond the walkable area */
      k.box(sS * 96.0, PROM_Y, -2.15, 165.0, 0.56, 0.28, { kind: KIND.stoneArch, depth: 0.70, tone: 0.52, ao: 0.88 });
    }

    /* Central waterside stone viewing pier ("石矶挑台") jutting over the moat (z in [-8.4, -2.2]) */
    k.box(0, 0.0, -5.3, 4.4, PROM_Y - 0.14, 6.2, stoneOpt);
    k.box(0, PROM_Y - 0.14, -5.3, 4.6, 0.14, 6.4, slabOpt);
    k.box(-2.15, PROM_Y, -5.3, 0.22, 0.68, 6.2, stoneOpt);
    k.box( 2.15, PROM_Y, -5.3, 0.22, 0.68, 6.2, stoneOpt);
    k.box( 0.0,  PROM_Y, -8.32, 4.5, 0.68, 0.22, stoneOpt);
    k.box(-2.15, PROM_Y, -8.32, 0.30, 0.88, 0.30, slabOpt);
    k.box( 2.15, PROM_Y, -8.32, 0.30, 0.88, 0.30, slabOpt);

    /* Classical Suzhou lakeside lamp posts (soft KIND.lantern) */
    var szLamps = [[-19.0, -1.75], [-8.5, -1.75], [-2.15, -8.32], [2.15, -8.32], [8.5, -1.75], [19.0, -1.75]];
    for (var sl = 0; sl < szLamps.length; sl++) {
      var lx = szLamps[sl][0], lz = szLamps[sl][1];
      var baseH = (lz < -5.0) ? (PROM_Y + 0.88) : PROM_Y;
      var postH = (lz < -5.0) ? 1.55 : 2.35;
      k.box(lx, baseH, lz, 0.09, postH, 0.09, darkWood);
      k.box(lx, baseH + postH, lz, 0.30, 0.38, 0.30, {
        kind: KIND.lantern, depth: 0.86, tone: 0.44, ao: 0.96, bottom: true
      });
      k.box(lx, baseH + postH + 0.38, lz, 0.42, 0.08, 0.42, roofOpt);
    }

    /* Two riverside stone benches & avenue of weeping willows along the south bank */
    for (var sb = -1; sb <= 1; sb += 2) {
      var sbx = sb * 6.2, sbz = 0.2;
      k.box(sbx, PROM_Y + 0.42, sbz, 1.95, 0.10, 0.54, slabOpt);
      k.box(sbx - 0.68, PROM_Y, sbz, 0.22, 0.42, 0.46, stoneOpt);
      k.box(sbx + 0.68, PROM_Y, sbz, 0.22, 0.42, 0.46, stoneOpt);
      k.courtyardTree(sb * 10.6, PROM_Y, 0.6, 0.96, rnd, 0.82);
      k.courtyardTree(sb * 26.5, PROM_Y, 1.2, 1.02, rnd, 0.74);
      k.courtyardTree(sb * 48.0, PROM_Y, 1.5, 0.98, rnd, 0.66);
      k.courtyardTree(sb * 74.0, PROM_Y, 1.8, 1.04, rnd, 0.58);
    }

    /* 2. SOUTH SIDE "第五个季节" MUSIC BAR & EXTENDING SUZHOU WHITE-WALL NEIGHBORHOOD */
    k.box(0, PROM_Y, 9.6, 30.0, 3.6, 0.52, wallOpt);
    k.box(0, PROM_Y + 3.6, 9.6, 30.4, 0.26, 0.90, roofOpt);
    /* "第五个季节" 2-story white-stucco & dark-tile barhouse centered at x = 2.6, z = 12.2 */
    suzhouHall(2.6, PROM_Y, 12.2, 9.4, 5.2, 5.4, false, 0.92, 0.85);
    /* Warm wood-latticed bar windows & recessed wooden door facing the moat (-z) */
    var barWins = [0.2, 5.0];
    for (var bw = 0; bw < barWins.length; bw++) {
      var bwx = barWins[bw];
      k.box(bwx, PROM_Y + 1.05, 9.28, 1.62, 1.38, 0.06, { kind: KIND.lantern, depth: 0.92, tone: 0.34, ao: 0.92 });
      k.box(bwx, PROM_Y + 1.02, 9.22, 1.72, 0.08, 0.09, darkWood);
      k.box(bwx, PROM_Y + 2.42, 9.22, 1.72, 0.08, 0.09, darkWood);
      k.box(bwx, PROM_Y + 1.72, 9.22, 1.66, 0.05, 0.08, darkWood);
      for (var bg = -1; bg <= 1; bg++) {
        k.box(bwx + bg * 0.54, PROM_Y + 1.05, 9.22, 0.05, 1.38, 0.08, darkWood);
      }
    }
    k.box(2.6, PROM_Y, 9.28, 1.36, 2.34, 0.06, { kind: KIND.lantern, depth: 0.92, tone: 0.30, ao: 0.90 });
    k.box(1.92, PROM_Y, 9.22, 0.12, 2.40, 0.12, darkWood);
    k.box(3.28, PROM_Y, 9.22, 0.12, 2.40, 0.12, darkWood);
    k.box(2.6, PROM_Y + 2.36, 9.22, 1.50, 0.12, 0.12, darkWood);
    k.box(2.6, PROM_Y + 2.66, 9.14, 2.20, 0.44, 0.10, darkWood);
    /* Decorative Suzhou lattice leaky window ("花窗") on west garden wall */
    k.box(-5.8, PROM_Y + 1.35, 9.30, 1.48, 1.48, 0.08, darkWood);
    k.box(-5.8, PROM_Y + 1.45, 9.26, 1.24, 1.24, 0.08, { kind: KIND.lantern, depth: 0.88, tone: 0.28, ao: 0.88 });
    k.box(-5.8, PROM_Y + 2.07, 9.22, 1.32, 0.05, 0.08, darkWood);
    k.box(-5.8, PROM_Y + 1.45, 9.22, 0.05, 1.28, 0.08, darkWood);
    /* Flanking & deep south-bank Suzhou courtyards filling the entire south bank densely */
    suzhouHall(-9.8, PROM_Y, 13.0, 8.2, 5.2, 4.2, false, 0.86, 0.82);
    suzhouHall(12.2, PROM_Y, 13.4, 7.6, 5.0, 4.0, true,  0.86, 0.80);
    for (var sbZ = 18; sbZ <= 96; sbZ += 20.5) {
      if (Math.abs(sbZ - 29.5) < 7.0) continue;
      for (var sbX = -158; sbX <= 158; sbX += 21.5) {
        if (sbZ < 24 && Math.abs(sbX) < 22) continue;
        if (sbZ < 30 && Math.abs(sbX + 16) < 6) continue;
        suzhouCompound(sbX + (rnd() - 0.5) * 2.6, PROM_Y, sbZ + (rnd() - 0.5) * 2.4, Math.floor(rnd() * 3), clamp(0.76 - sbZ * 0.003, 0.42, 0.76));
      }
    }

    /* 3. NORTH BANK OLD CITY: WATER-ALLEY WARDS, ANCIENT GATEHOUSE, PAGODA & DENSE COURTYARD FABRIC */
    /* Three canal-separated city wards packed edge-to-edge with zero bare grey slab tails */
    var wards = [
      { cx: -112, cz: -144, w: 126, d: 196 },
      { cx: 0,    cz: -144, w: 78,  d: 196 },
      { cx: 112,  cz: -144, w: 126, d: 196 }
    ];
    for (var wi = 0; wi < wards.length; wi++) {
      var wd = wards[wi];
      k.box(wd.cx, 0.0, wd.cz, wd.w, 1.55, wd.d, { kind: KIND.stoneArch, depth: 0.56, tone: 0.48, ao: 0.88 });
    }
    /* Six single-arch bridges aligned strictly with the three east-west avenues (z = -76.5, -118, -182) */
    var canalXs = [-44, 44];
    var bridgeZs = [-76.5, -118.0, -182.0];
    for (var ci = 0; ci < canalXs.length; ci++) {
      var bCx = canalXs[ci];
      for (var bi = 0; bi < bridgeZs.length; bi++) {
        var bCz = bridgeZs[bi];
        var bDep = clamp(0.60 - bi * 0.12, 0.32, 0.62);
        k.box(bCx - 5.2, 0.0, bCz, 2.2, 1.9, 5.8, { kind: KIND.stoneArch, depth: bDep, tone: 0.56, ao: 0.90 });
        k.box(bCx + 5.2, 0.0, bCz, 2.2, 1.9, 5.8, { kind: KIND.stoneArch, depth: bDep, tone: 0.56, ao: 0.90 });
        k.arcBlock(bCx, -5.6, bCz, 8.6, 9.6, -2.5, 2.5, -0.78, 0.78, 16, { kind: KIND.stoneArch, depth: bDep, tone: 0.64, ao: 0.94 }, true);
      }
    }

    /* Ancient Suzhou city wall along the moat with crenelated parapet & double-eave gatehouse */
    k.box(-112, 1.5, -48, 126, 4.8, 3.4, { kind: KIND.stoneArch, depth: 0.58, tone: 0.46, ao: 0.84 });
    k.box(0,    1.5, -48, 78,  4.8, 3.4, { kind: KIND.stoneArch, depth: 0.58, tone: 0.46, ao: 0.84 });
    k.box(112,  1.5, -48, 126, 4.8, 3.4, { kind: KIND.stoneArch, depth: 0.58, tone: 0.46, ao: 0.84 });
    /* Double-tiered Suzhou ancient gatehouse ("古城门楼") centered at x = 0, z = -48 */
    k.box(0, 6.2, -48, 18.0, 1.2, 6.4, { kind: KIND.stoneArch, depth: 0.60, tone: 0.52, ao: 0.88 });
    suzhouHall(0, 7.4, -48, 15.6, 6.4, 3.4, false, 0.62, 0.74);
    suzhouHall(0, 11.4, -48, 11.4, 4.6, 2.4, false, 0.62, 0.78);

    /* Proper continuous north-south arched stone bridge spanning the moat at x = -22 (cleanly connects south bank to north bank!) */
    var mbX = -22.0;
    k.box(mbX, 0.0, -5.8,  5.6, 2.1, 7.6, { kind: KIND.stoneArch, depth: 0.72, tone: 0.56, ao: 0.90 });
    k.box(mbX, 0.0, -42.5, 5.6, 2.1, 8.2, { kind: KIND.stoneArch, depth: 0.66, tone: 0.56, ao: 0.90 });
    /* Three-arch stone moat causeway bridge from z = -9.6 to z = -38.4 */
    k.box(mbX, 0.0, -19.2, 5.4, 2.4, 2.6, { kind: KIND.stoneArch, depth: 0.70, tone: 0.52, ao: 0.88 });
    k.box(mbX, 0.0, -28.8, 5.4, 2.4, 2.6, { kind: KIND.stoneArch, depth: 0.68, tone: 0.52, ao: 0.88 });
    k.box(mbX, 2.2, -24.0, 5.2, 0.45, 30.2, { kind: KIND.stoneArch, depth: 0.70, tone: 0.64, ao: 0.94 });
    k.box(mbX - 2.45, 2.65, -24.0, 0.24, 0.85, 36.8, { kind: KIND.stoneArch, depth: 0.70, tone: 0.58, ao: 0.92 });
    k.box(mbX + 2.45, 2.65, -24.0, 0.24, 0.85, 36.8, { kind: KIND.stoneArch, depth: 0.70, tone: 0.58, ao: 0.92 });
    for (var mbl = -12; mbl >= -36; mbl -= 8) {
      k.box(mbX - 2.45, 3.5, mbl, 0.26, 0.34, 0.26, { kind: KIND.lantern, depth: 0.70, tone: 0.44, ao: 0.96 });
      k.box(mbX + 2.45, 3.5, mbl, 0.26, 0.34, 0.26, { kind: KIND.lantern, depth: 0.70, tone: 0.44, ao: 0.96 });
    }
    /* Natural willow green islet tucked peacefully on the west moat (no dead-end bridge) */
    k.box(-74.0, 0.0, -24.0, 16.0, 1.45, 9.5, { kind: KIND.stoneArch, depth: 0.64, tone: 0.54, ao: 0.90 });
    k.courtyardTree(-77.5, 1.45, -24.2, 1.05, rnd, 0.64);
    k.courtyardTree(-70.2, 1.45, -23.6, 0.88, rnd, 0.64);

    /* Iconic 5-tier tapering Suzhou Pagoda ("北寺塔 / 瑞光塔" skyline focal landmark) */
    var pagX = 24.0, pagZ = -102.0, pagY = 1.6;
    for (var pt = 0; pt < 5; pt++) {
      var pR = 4.6 - pt * 0.62;
      var pH = 4.2 - pt * 0.35;
      k.prismSpire(pagX, pagY, pagZ, 8, pR, pH, pR * 0.90, { kind: KIND.limeWall, depth: 0.46, tone: 0.80, ao: 0.92 });
      k.prismSpire(pagX, pagY + pH - 0.35, pagZ, 8, pR + 1.15, 0.95, pR * 0.78, { kind: KIND.roofTile, depth: 0.46, tone: 0.34, ao: 0.94 });
      pagY += pH + 0.25;
    }
    k.prismSpire(pagX, pagY, pagZ, 8, 0.36, 4.2, 0.06, { kind: KIND.timber, depth: 0.46, tone: 0.40, ao: 0.96 });

    /* Segmented east-west avenues strictly within each ward (never floating across water canals!) */
    var aveZs = [-76.5, -118.0, -182.0];
    for (var ai = 0; ai < aveZs.length; ai++) {
      var az = aveZs[ai];
      var aDep = clamp(0.56 - ai * 0.11, 0.32, 0.56);
      k.roadStrip(-112.0, 1.57, az, 122, 5.4, false, aDep, false);
      k.roadStrip(   0.0, 1.57, az,  74, 5.4, false, aDep, ai < 2);
      k.roadStrip( 112.0, 1.57, az, 122, 5.4, false, aDep, false);
    }
    k.roadStrip(-108.0, 1.57, -144.0, 188, 4.6, true, 0.44, false);
    k.roadStrip( 108.0, 1.57, -144.0, 188, 4.6, true, 0.44, false);
    var wardRows = [-62, -96, -138, -162, -204, -228];
    var wardXs = [-160, -138, -86, -64, -25, -3, 22, 64, 86, 138, 160];
    for (var wr = 0; wr < wardRows.length; wr++) {
      var wz = wardRows[wr];
      var wDep = clamp(0.60 - wr * 0.065, 0.22, 0.60);
      for (var wx = 0; wx < wardXs.length; wx++) {
        var cxW = wardXs[wx];
        /* Keep pagoda plaza & gatehouse entry clear */
        if (Math.abs(cxW - pagX) < 12 && Math.abs(wz - pagZ) < 16) continue;
        if (Math.abs(cxW) < 10 && wz > -68) continue;
        suzhouCompound(cxW + (rnd() - 0.5) * 2.4, 1.55, wz + (rnd() - 0.5) * 2.2, (wr + wx) % 3, wDep);
      }
    }
    /* Lush street-side willow & camphor trees along the north-bank avenues */
    for (var txN = -162; txN <= 162; txN += 24) {
      if (Math.abs(Math.abs(txN) - 44) < 9) continue;
      k.courtyardTree(txN, 1.55, -72.0, 0.88 + rnd() * 0.16, rnd, 0.52);
      k.courtyardTree(txN + 8, 1.55, -124.0, 0.90 + rnd() * 0.14, rnd, 0.42);
      k.courtyardTree(txN - 6, 1.55, -176.0, 0.86 + rnd() * 0.14, rnd, 0.32);
    }

    /* Warm waterfront wall lanterns & weeping willows lining the ancient moat wall */
    for (var wl = -114; wl <= 114; wl += 16) {
      if (Math.abs(Math.abs(wl) - 44) < 7) continue;
      k.box(wl, 3.6, -46.0, 0.42, 0.56, 0.42, {
        kind: KIND.lantern, depth: 0.56, tone: 0.48, ao: 0.98
      });
    }
    var moatWillows = [-92, -70, -28, 18, 34, 62, 86, 110];
    for (var mw = 0; mw < moatWillows.length; mw++) {
      k.courtyardTree(moatWillows[mw], 1.55, -44.2, 0.95 + (mw % 3) * 0.12, rnd, 0.58);
    }
    /* Suzhou moat avenues, crosswalks, painted pleasure boats ("画舫"), buses, cars & strolling locals */
    k.roadStrip(0, PROM_Y + 0.01, 29.5, 240, 6.6, false, 0.74, true);
    k.roadStrip(-22.0, PROM_Y + 0.01, 16.0, 28, 4.8, true, 0.76, false);
    k.cityVehicle(-26.0, PROM_Y + 0.06, 28.0, Math.PI * 0.5, "bus", 0.74);
    k.cityVehicle(18.0,  PROM_Y + 0.06, 31.0, -Math.PI * 0.5, "car", 0.74);
    k.cityVehicle(-14.0, 1.62, -75.2, Math.PI * 0.5, "car", 0.56);
    k.cityVehicle(32.0,  1.62, -77.8, -Math.PI * 0.5, "bus", 0.54);
    k.canalBoat(-11.5, 0.02, -21.5, Math.PI * 0.5 + 0.08, "huafang", 0.76);
    k.canalBoat(22.0,  0.02, -27.0, -Math.PI * 0.5 - 0.05, "huafang", 0.70);
    k.pedestrian(-0.75, PROM_Y, -7.1, 0.15, { coatTone: 0.30 });
    k.pedestrian( 0.05, PROM_Y, -7.2, -0.20, { lightCoat: true, coatTone: 0.78 });
    k.pedestrian(-5.4,  PROM_Y, 1.4, 1.2, { coatTone: 0.38 });
    k.pedestrian( 6.8,  PROM_Y, 3.8, -1.6, { lightCoat: true, coatTone: 0.76 });
    k.pedestrian( 3.9,  PROM_Y, 7.9, 2.8, { coatTone: 0.28 });
    k.bicycle(-3.6, PROM_Y, 8.2, 0.22, 0.90);
    k.bicycle( 8.6, PROM_Y, 8.1, -0.18, 0.88);

    var anchors = [
      {
        id: "sz_moat",
        pos: [0.0, PROM_Y + 1.05, -7.2],
        title: "护城河石矶挑台 · 望古城门楼与古塔",
        reach: 10.5,
        keywords: "苏州|护城河|晚风|霓虹|水|桥|城|倒影|夜",
        fallback: "晚风吹过苏州护城河，对岸粉墙黛瓦、古城门楼与远塔的倒影在水面轻轻晃动。"
      },
      {
        id: "sz_bar",
        pos: [2.6, PROM_Y + 1.15, 7.6],
        title: "第五个季节 · 临河音乐酒馆",
        reach: 9.0,
        keywords: "第五个季节|酒吧|音乐|米彩|苏州|留|等|生活",
        fallback: "粉墙黛瓦后面是「第五个季节」的暖窗，一转身就能听见老城里的吉他声。"
      },
      {
        id: "sz_bench",
        pos: [-6.2, PROM_Y + 0.85, 0.2],
        title: "垂柳青石凳 · 隔水望柳岛石桥",
        reach: 9.0,
        keywords: "柳|桥|散步|归来|停留|回忆|空城|风",
        fallback: "坐在护城河边的青石凳上，左侧柳岛与单孔石拱桥在暮色里安静舒展。"
      }
    ];

    return {
      kit: k,
      walkable: true,
      anchors: anchors,
      bambooPivots: [],
      lanternPivot: null,
      cityKind: 3
    };
  }

  /* -------------------------------------------------------------------------
     Phase 5: 徐州 · 旧城以西、铁路站台与「水宿山行后」
     ------------------------------------------------------------------------- */
  function buildXuzhouWalkable3D() {
    var k = new Kit(false);
    var rnd = mulberry32(342600);
    var PLAT_Y = 2.0;

    /* 0. Distant hills & rain-sheen old-town ground plane */
    k.mountainRange(-345, 720, 100, -13, 28, 3426, 0.3);
    k.quad([-440, 1.5, 240], [440, 1.5, 240], [480, 1.5, -430], [-480, 1.5, -430], {
      kind: KIND.mirrorGround, depth: 0.72, tone: 0.72, ao: 0.94
    });

    var stoneOpt = { kind: KIND.stoneArch, depth: 0.90, tone: 0.50, ao: 0.88, bottom: true };
    var slabOpt  = { kind: KIND.stoneArch, depth: 0.92, tone: 0.58, ao: 0.94, bottom: true };
    var woodOpt  = { kind: KIND.timber,    depth: 0.92, tone: 0.34, ao: 0.86, bottom: true };
    var darkWood = { kind: KIND.timber,    depth: 0.92, tone: 0.24, ao: 0.82, bottom: true };
    var brickOpt = { kind: KIND.limeWall,  depth: 0.88, tone: 0.64, ao: 0.90, bottom: true };
    var roofOpt  = { kind: KIND.roofTile,  depth: 0.90, tone: 0.36, ao: 0.92, bottom: true };

    /* 1. WALKABLE OLD-TOWN STATION PLATFORM (y = 2.0) & CROSSING RAILWAY TRACKS */
    k.box(-1.5, 1.5, 3.0, 22.0, PLAT_Y - 1.5 - 0.10, 15.0, stoneOpt);
    k.box(-1.5, PLAT_Y - 0.10, 3.0, 22.4, 0.10, 15.2, slabOpt);
    /* Simple weathered station shelter canopy on the west side of the platform */
    k.box(-6.8, PLAT_Y, 1.2, 0.22, 3.1, 0.22, darkWood);
    k.box(-2.4, PLAT_Y, 1.2, 0.22, 3.1, 0.22, darkWood);
    k.box(-4.6, PLAT_Y + 3.05, 1.2, 6.2, 0.16, 2.8, roofOpt);
    /* Weathered wooden waiting bench under the shelter */
    k.box(-4.6, PLAT_Y + 0.42, 1.45, 2.4, 0.08, 0.52, woodOpt);
    k.box(-4.6, PLAT_Y + 0.50, 1.72, 2.4, 0.42, 0.08, woodOpt);
    k.box(-5.5, PLAT_Y, 1.45, 0.10, 0.42, 0.46, darkWood);
    k.box(-3.7, PLAT_Y, 1.45, 0.10, 0.42, 0.46, darkWood);

    /* Two iconic weathered kerosene streetlamps glowing gently by the crossing ("路口两盏风化的煤油灯") */
    var lampSpots = [[-6.8, -3.8], [3.6, -3.8]];
    for (var kl = 0; kl < lampSpots.length; kl++) {
      var kx = lampSpots[kl][0], kz = lampSpots[kl][1];
      k.box(kx, PLAT_Y, kz, 0.20, 4.6, 0.20, darkWood);
      k.box(kx + 0.45, PLAT_Y + 4.45, kz, 1.05, 0.14, 0.16, darkWood);
      k.box(kx + 0.88, PLAT_Y + 3.92, kz, 0.36, 0.50, 0.36, {
        kind: KIND.lantern, depth: 0.90, tone: 0.50, ao: 1.0, bottom: true
      });
    }
    var lanternPivot = { bone: 0, x: -5.92, y: PLAT_Y + 4.1, z: -3.8, bodyY: PLAT_Y + 4.1, fixed: true };

    /* East-West railway embankment, wooden sleepers & gleaming steel rails right beyond the platform (z = -7.2) */
    k.box(0, 1.5, -7.2, 340.0, 0.34, 4.8, { kind: KIND.stoneArch, depth: 0.72, tone: 0.40, ao: 0.84 });
    k.box(0, 1.88, -6.1, 340.0, 0.12, 0.14, { kind: KIND.stoneArch, depth: 0.86, tone: 0.92, ao: 1.0 });
    k.box(0, 1.88, -8.3, 340.0, 0.12, 0.14, { kind: KIND.stoneArch, depth: 0.86, tone: 0.92, ao: 1.0 });
    for (var sl = -42; sl <= 42; sl++) {
      k.box(sl * 2.4, 1.80, -7.2, 0.32, 0.08, 3.1, { kind: KIND.timber, depth: 0.76, tone: 0.30, ao: 0.78 });
    }
    /* Railway crossing gate bar & keeper's booth on the east side */
    k.box(5.8, PLAT_Y, -4.2, 0.22, 1.25, 0.22, darkWood);
    k.box(8.8, PLAT_Y + 0.95, -4.2, 6.2, 0.10, 0.10, { kind: KIND.limeWall, depth: 0.88, tone: 0.84, ao: 0.94 });
    k.box(13.5, 1.5, -2.2, 3.2, 3.2, 3.2, brickOpt);
    k.box(13.5, 4.7, -2.2, 3.8, 0.24, 3.8, roofOpt);

    /* Distant gliding night train light ribbon (bone 7, preserved from original Xuzhou) */
    k.bone = 7;
    for (var car = 0; car < 7; car++) {
      k.box(-18 + car * 5.2, 3.8, -118, 4.2, 0.85, 1.2, { kind: KIND.lantern, depth: 0.26, tone: 0.56, ao: 1.0 });
    }
    k.bone = 0;

    /* 2. SOUTH SIDE "水宿山行后" RAILWAY INN & BITTER COFFEE HOUSE (behind spawn at z = 10.6) */
    k.box(-0.5, PLAT_Y, 12.0, 11.4, 5.2, 5.6, brickOpt);
    k.box(-0.5, PLAT_Y + 5.2, 12.0, 12.0, 0.30, 6.2, roofOpt);
    /* Warm wood-latticed coffee-bar windows & doorway facing the railway (-z) */
    var xzWins = [-3.2, 2.2];
    for (var xw = 0; xw < xzWins.length; xw++) {
      var xwx = xzWins[xw];
      k.box(xwx, PLAT_Y + 1.05, 9.18, 1.72, 1.38, 0.06, { kind: KIND.lantern, depth: 0.92, tone: 0.34, ao: 0.92 });
      k.box(xwx, PLAT_Y + 1.02, 9.12, 1.82, 0.08, 0.09, darkWood);
      k.box(xwx, PLAT_Y + 2.42, 9.12, 1.82, 0.08, 0.09, darkWood);
      k.box(xwx, PLAT_Y + 1.72, 9.12, 1.76, 0.05, 0.08, darkWood);
      k.box(xwx, PLAT_Y + 1.05, 9.12, 0.05, 1.38, 0.08, darkWood);
    }
    k.box(-0.5, PLAT_Y, 9.18, 1.42, 2.34, 0.06, { kind: KIND.lantern, depth: 0.92, tone: 0.30, ao: 0.90 });
    k.box(-1.22, PLAT_Y, 9.12, 0.12, 2.40, 0.12, darkWood);
    k.box( 0.22, PLAT_Y, 9.12, 0.12, 2.40, 0.12, darkWood);
    k.box(-0.5, PLAT_Y + 2.36, 9.12, 1.56, 0.12, 0.12, darkWood);
    k.box(-0.5, PLAT_Y + 2.68, 9.04, 2.40, 0.44, 0.10, darkWood);

    /* 3. REALISTIC NORTHERN OLD-TOWN STREETS, BRICK BLOCKS, VEHICLES & WAITING PASSENGERS */
    /* Main old-town avenues north & south of the railway + crossing road */
    k.roadStrip(9.2,  1.54, 18.0, 96, 6.4, true,  0.76, true);
    k.roadStrip(0.0,  1.54, -22.5, 220, 6.6, false, 0.68, true);
    k.roadStrip(0.0,  1.54, 26.5,  220, 6.2, false, 0.72, false);

    /* Northern brick buildings & courtyards with varied heights and orientations (no uniform grid!) */
    function oldBrickBlock(cx, cz, w, d, h, rot90, depthVal, flatRoof) {
      var ww = rot90 ? d : w, dd = rot90 ? w : d;
      var bWall = { kind: KIND.limeWall, depth: depthVal, tone: 0.56 + rnd() * 0.16, ao: 0.90, bottom: true };
      var bRoof = { kind: KIND.roofTile, depth: depthVal, tone: 0.32 + rnd() * 0.10, ao: 0.92, bottom: true };
      k.box(cx, 1.5, cz, ww, h, dd, bWall);
      if (flatRoof) {
        k.box(cx, 1.5 + h, cz, ww + 0.35, 0.32, dd + 0.35, bRoof);
      } else {
        var rH = Math.min(2.2, Math.max(1.2, Math.min(ww, dd) * 0.30));
        var yE = 1.5 + h - 0.08, yR = 1.5 + h + rH;
        var hw = ww * 0.5 + 0.4, hd = dd * 0.5 + 0.4;
        if (!rot90) {
          k.quad([cx - hw, yE, cz + hd], [cx + hw, yE, cz + hd], [cx + hw, yR, cz], [cx - hw, yR, cz], bRoof);
          k.quad([cx + hw, yE, cz - hd], [cx - hw, yE, cz - hd], [cx - hw, yR, cz], [cx + hw, yR, cz], bRoof);
        } else {
          k.quad([cx + hw, yE, cz + hd], [cx + hw, yE, cz - hd], [cx, yR, cz - hd], [cx, yR, cz + hd], bRoof);
          k.quad([cx - hw, yE, cz - hd], [cx - hw, yE, cz + hd], [cx, yR, cz + hd], [cx, yR, cz - hd], bRoof);
        }
      }
      if (rnd() > 0.35) {
        k.box(cx, 1.5 + h * 0.52, cz + dd * 0.5 + 0.04, ww * 0.36, 0.72, 0.06, {
          kind: KIND.lantern, depth: depthVal, tone: 0.34, ao: 0.92
        });
      }
    }
    /* Dense northern old-town brick blocks & tree-lined streets filling both sides of the railway */
    k.roadStrip(0.0, 1.54, -74.0, 260, 5.8, false, 0.46, false);
    k.roadStrip(-52.0, 1.54, -66.0, 120, 5.2, true, 0.50, false);
    k.roadStrip( 56.0, 1.54, -66.0, 120, 5.2, true, 0.50, false);
    for (var xzZ = -36; xzZ >= -112; xzZ -= 18.5) {
      if (Math.abs(xzZ + 74) < 7.5) continue;
      var xzDep = clamp(0.64 - (-36 - xzZ) * 0.004, 0.24, 0.64);
      for (var xzX = -112; xzX <= 112; xzX += 18.0) {
        if (Math.abs(xzX + 52) < 7.5 || Math.abs(xzX - 56) < 7.5) continue;
        oldBrickBlock(xzX + (rnd() - 0.5) * 3.0, xzZ + (rnd() - 0.5) * 2.5, 10.6 + rnd() * 3.2, 5.8 + rnd() * 1.0, 4.6 + rnd() * 3.0, (rnd() > 0.72), xzDep, (rnd() > 0.42));
        if (rnd() > 0.52) k.courtyardTree(xzX + 6.4, 1.5, xzZ + 4.4, 0.90 + rnd() * 0.16, rnd, xzDep);
      }
    }
    for (var szZ = 14; szZ <= 68; szZ += 19.0) {
      if (Math.abs(szZ - 26.5) < 7.0) continue;
      for (var szX = -104; szX <= 104; szX += 18.5) {
        if (szZ < 22 && szX > -16 && szX < 18) continue;
        if (Math.abs(szX - 9.2) < 8.5) continue;
        oldBrickBlock(szX + (rnd() - 0.5) * 2.8, szZ + (rnd() - 0.5) * 2.2, 10.4 + rnd() * 3.0, 5.8, 4.8 + rnd() * 2.4, (rnd() > 0.7), 0.66, (rnd() > 0.45));
        if (rnd() > 0.55) k.courtyardTree(szX - 6.0, 1.5, szZ - 3.8, 0.88, rnd, 0.66);
      }
    }

    /* Old-town cars waiting at the crossing, bus on the north avenue, bicycles & waiting passengers */
    k.cityVehicle(7.8,   1.60, 4.8,  Math.PI, "car", 0.82);
    k.cityVehicle(7.8,   1.60, 12.2, Math.PI, "car", 0.78);
    k.cityVehicle(-16.0, 1.60, -21.0, Math.PI * 0.5, "bus", 0.68);
    k.cityVehicle(22.0,  1.60, -24.0, -Math.PI * 0.5, "car", 0.66);
    k.pedestrian(-5.1, PLAT_Y, -2.6, 0.15, { umbrella: true, coatTone: 0.30 });
    k.pedestrian(-3.8, PLAT_Y, 0.2,  0.25, { lightCoat: true, coatTone: 0.74 });
    k.pedestrian( 2.8, PLAT_Y, -2.4, -0.35, { umbrella: true, coatTone: 0.38 });
    k.pedestrian( 4.6, PLAT_Y, 4.8,  1.4,  { coatTone: 0.28 });
    k.bicycle(-8.2, PLAT_Y, 4.4, 0.25, 0.90);
    k.bicycle( 3.8, PLAT_Y, 8.2, -0.20, 0.90);

    var anchors = [
      {
        id: "xz_lamps",
        pos: [-3.2, PLAT_Y + 1.05, -3.4],
        title: "旧城铁道口 · 风化煤油灯与雨夜铁轨",
        reach: 10.5,
        keywords: "徐州|铁轨|火车|煤油灯|雨|夜|路口|远去|离开",
        fallback: "路口两盏风化的煤油灯在雨雾里亮着，铁轨尽头有一列缓缓远去的夜车。"
      },
      {
        id: "xz_inn",
        pos: [-0.5, PLAT_Y + 1.15, 7.6],
        title: "水宿山行后 · 不加糖的苦咖啡",
        reach: 9.0,
        keywords: "水宿山行|咖啡|客栈|酒吧|徐州|家|平凡|回来|低谷",
        fallback: "长途跋涉之后，「水宿山行后」的暖窗与一杯不加糖的苦咖啡，是旧城里最踏实的停靠。"
      },
      {
        id: "xz_platform",
        pos: [-4.6, PLAT_Y + 0.95, 1.2],
        title: "老城西站台 · 候车长椅",
        reach: 9.0,
        keywords: "站台|等|回家|父母|选择|苏州|徐州|风",
        fallback: "坐在雨棚下的木长椅上，看对面道口栏杆缓缓落下，等下一班车经过。"
      }
    ];

    return {
      kit: k,
      walkable: true,
      anchors: anchors,
      bambooPivots: [],
      lanternPivot: lanternPivot,
      cityKind: 5
    };
  }

  function buildLijiang3D() {
    var k = new Kit(false);
    var rnd = mulberry32(49706);

    /* 1. Far Yulong Snow Mountain massif & mid valley ridges */
    k.mountainRange(-355, 760, 120, -24, 96, 12401, 0.0);
    k.mountainRange(-235, 560, 80,  -26, 46, 12402, 0.42);

    /* 2. Smooth amphitheater valley terrain mesh (every Naxi house sits 100% flush on this exact surface) */
    function valleyY(x, z) {
      var zNorm = clamp((28 - z) / 113, 0, 1);
      var basin = -7.2 - 12.6 * Math.sin(zNorm * Math.PI * 0.5);
      if (z < -85) {
        basin = lerp(-19.8, -24.5, smoothstep(0, 1, clamp((-85 - z) / 155, 0, 1)));
      }
      var dishFade = 1.0 - smoothstep(-145, -245, z);
      var dish = Math.pow(Math.min(Math.abs(x) / 168, 1.45), 1.65) * 9.2 * dishFade;
      return basin + dish;
    }
    (function buildValleyTerrain() {
      var vCols = 28, vRows = 14;
      var baseV = k.pos.length / 3;
      var zStops = [28, 14, 0, -16, -34, -56, -82, -112, -146, -184, -225, -270, -330, -400, -465];
      for (var r = 0; r <= vRows; r++) {
        var zz = zStops[r];
        var halfW = lerp(310, 520, r / vRows);
        var dT = clamp(0.90 - (r / vRows) * 0.72, 0.18, 0.90);
        for (var c = 0; c <= vCols; c++) {
          var u = c / vCols - 0.5;
          var xx = u * halfW * 2;
          var yy = valleyY(xx, zz);
          var dx = 2.0, dz = 2.0;
          var sx = valleyY(xx + dx, zz) - valleyY(xx - dx, zz);
          var sz = valleyY(xx, zz - dz) - valleyY(xx, zz + dz);
          var nx = -sx, ny = 2 * dx, nz = sz;
          var nl = Math.hypot(nx, ny, nz) || 1;
          k.pos.push(xx, yy, zz);
          k.nor.push(nx / nl, ny / nl, nz / nl);
          k.uv.push((xx + 520) * 0.05, (28 - zz) * 0.05);
          k.dat.push(KIND.mirrorGround, dT, 0.36, 0.92);
          k.bon.push(0);
        }
      }
      var st = vCols + 1;
      for (var r2 = 0; r2 < vRows; r2++) {
        for (var c2 = 0; c2 < vCols; c2++) {
          var i0 = baseV + r2 * st + c2;
          k.idx.push(i0, i0 + 1, i0 + st + 1, i0, i0 + st + 1, i0 + st);
        }
      }
    })();

    /* 3. Non-overlapping 3D Naxi pitched-roof courtyard houses anchored flush into valleyY(hx, hz) */
    var tiersZ = [10, -5, -22, -43, -70, -106, -152];
    var tiersN = [10, 13, 17, 20, 22, 21, 19];
    var placedHouses = [];

    for (var t = 0; t < tiersZ.length; t++) {
      var depthT = 1.0 - t / (tiersZ.length - 1);
      var zBase = tiersZ[t];
      var count = tiersN[t];
      var spanX = 44 + t * 25;
      var slotW = (spanX * 2) / count;
      for (var i = 0; i < count; i++) {
        var u = (i + 0.5) / count - 0.5;
        var hx = u * spanX * 2 + (rnd() - 0.5) * Math.min(slotW * 0.24, 2.2);
        var hz = zBase + (rnd() - 0.5) * (2.2 + t * 1.3);
        var sc = (t === 0 ? 0.80 : 0.84) + rnd() * 0.32 + (1 - depthT) * 0.30;
        var hw = Math.min((3.2 + rnd() * 1.7) * sc, slotW * 0.72);
        var hd = Math.min((2.5 + rnd() * 1.3) * sc, hw * 0.88);
        var ry = (rnd() - 0.5) * 0.32 + (i % 4 === 0 ? Math.PI * 0.5 : 0);
        var footR = Math.max(hw, hd) * 0.62 + 0.55;

        var collides = false;
        for (var pi = 0; pi < placedHouses.length; pi++) {
          var ph = placedHouses[pi];
          if (Math.hypot(hx - ph[0], hz - ph[1]) < footR + ph[2]) {
            collides = true;
            break;
          }
        }
        if (collides) continue;
        placedHouses.push([hx, hz, footR]);

        var groundH = valleyY(hx, hz);
        var wallH = (2.1 + rnd() * 1.25) * sc + 0.45;
        var roofH = (1.30 + rnd() * 0.55) * sc;

        /* Tuck base 0.45m into hillside so downhill corners never hover above sloped ground */
        k.gableHouse(hx, groundH - 0.45, hz, hw, wallH, roofH, hd, ry, {
          depth: depthT,
          tone: 0.25 + rnd() * 0.55
        });

        /* Warm amber courtyard / street lantern nestled beside eaves */
        if (rnd() < 0.82) {
          var lx = hx + (rnd() - 0.5) * hw * 0.82;
          var lz = hz + hd * 0.54;
          var ly = groundH - 0.45 + wallH * (0.70 + rnd() * 0.22);
          var ls = 0.24 + (1 - depthT) * 0.22 + rnd() * 0.12;
          k.box(lx, ly, lz, ls, ls * 1.25, ls, {
            kind: KIND.lampGlow,
            depth: rnd(),
            tone: rnd() * 0.78,
            ao: 1.0,
            bottom: true
          });
        }
      }
    }

    /* 4. Architectural Foreground Cedar Veranda Corner, Pitched Roof Overhang, Bamboo Slips & Lantern
          (Extends past top & left viewport edges so upward dwell glance never reveals a floating detached beam) */
    k.bone = 9;
    k.box(-4.0, 9.1, 27.2, 44, 0.38, 0.48, { kind: KIND.timber, depth: 1.0, tone: 0.42, ao: 0.85 });
    k.box(-4.0, 1.6, 27.35, 44, 5.6, 0.58, { kind: KIND.stoneArch, depth: 1.0, tone: 0.44, ao: 0.82 });
    for (var post = -8; post <= 6; post++) {
      k.box(post * 2.4, 7.2, 27.2, 0.24, 1.95, 0.24, { kind: KIND.timber, depth: 1.0, tone: 0.35, ao: 0.75 });
    }

    k.bone = 8;
    var eaveSlope = -0.036;
    function eaveYAt(x) { return 22.52 + (x + 2.0) * eaveSlope; }

    /* Left cedar veranda corner pillar & carved bracket connecting lower terrace to upper roof eave */
    var colX = -15.2, colTopY = eaveYAt(colX);
    k.box(colX, 8.8, 26.25, 0.62, colTopY - 8.6, 0.62, { kind: KIND.timber, depth: 1.0, tone: 0.34, ao: 0.80 });
    k.box(colX + 0.85, colTopY - 0.75, 26.15, 1.5, 0.34, 0.42, { kind: KIND.timber, depth: 1.0, tone: 0.40, ao: 0.78, bottom: true });

    /* Main eave purlin beam spanning far-left (-26.5) to flying right corner (+5.4) */
    var xL = -26.5, xR = 5.4;
    var yL = eaveYAt(xL), yR = eaveYAt(xR);
    k.quad([xL, yL, 26.35], [xR, yR, 26.35], [xR, yR + 0.54, 26.35], [xL, yL + 0.54, 26.35], { kind: KIND.timber, depth: 1.0, tone: 0.38, ao: 0.82 });
    k.quad([xL, yL, 25.55], [xR, yR, 25.55], [xR, yR, 26.35], [xL, yL, 26.35], { kind: KIND.timber, depth: 1.0, tone: 0.32, ao: 0.58 });
    k.quad([xR, yR, 25.55], [xL, yL, 25.55], [xL, yL + 0.54, 25.55], [xR, yR + 0.54, 25.55], { kind: KIND.timber, depth: 1.0, tone: 0.36, ao: 0.76 });

    /* Projecting rafter tails under the eave + full pitched roof canopy rising above top edge of screen */
    for (var rf = -18; rf <= 4; rf++) {
      var rx = rf * 1.18;
      var ry0 = eaveYAt(rx);
      k.box(rx, ry0 - 0.16, 25.75, 0.19, 0.22, 1.85, { kind: KIND.timber, depth: 1.0, tone: 0.30 + (rf & 1) * 0.14, ao: 0.72, bottom: true });
    }
    /* Upper pitched tile roof slope & dark cedar ceiling soffit rising to y ~ 30, z = 36 (seals top of viewport) */
    k.quad([xL, yL + 0.52, 24.85], [xR + 0.45, yR + 0.52, 24.85], [xR - 0.85, yR + 7.2, 36.5], [xL, yL + 7.2, 36.5],
      { kind: KIND.roofTile, depth: 1.0, tone: 0.38, ao: 0.94 }, [0, 0, 26, 0, 26, 9, 0, 9]);
    k.quad([xR + 0.45, yR + 0.36, 24.95], [xL, yL + 0.36, 24.95], [xL, yL + 6.95, 36.5], [xR - 0.85, yR + 6.95, 36.5],
      { kind: KIND.timber, depth: 1.0, tone: 0.26, ao: 0.56 }, [0, 0, 24, 0, 24, 8, 0, 8]);
    /* Front eave fascia lip & clean closed cedar gable bargeboard on the right edge (no detached protruding tab) */
    k.quad([xL, yL + 0.34, 24.85], [xR + 0.45, yR + 0.34, 24.85], [xR + 0.45, yR + 0.56, 24.85], [xL, yL + 0.56, 24.85],
      { kind: KIND.roofTile, depth: 1.0, tone: 0.36, ao: 0.90 });
    k.quad([xR + 0.45, yR + 0.22, 24.85], [xR - 0.85, yR + 6.85, 36.5], [xR - 0.85, yR + 7.22, 36.5], [xR + 0.45, yR + 0.56, 24.85],
      { kind: KIND.timber, depth: 1.0, tone: 0.34, ao: 0.84 });
    k.bone = 0;

    /* 5 Hanging Wish Bamboo Slips anchored flush into eaveYAt(bx) (bones 2..6) */
    var bambooPivots = [];
    for (var b = 0; b < 5; b++) {
      var bx = -6.35 + b * 1.42;
      var by = eaveYAt(bx) + 0.04;
      var bz = 25.95;
      var cordL = 1.35 + (b % 3) * 0.34;
      var slipH = 1.72 + (b % 2) * 0.24;
      bambooPivots.push({ bone: 2 + b, x: bx, y: by, z: bz, freq: 1.15 + b * 0.11, phase: b * 0.92 });

      k.bone = 2 + b;
      k.box(bx, by - cordL, bz, 0.032, cordL, 0.032, { kind: KIND.timber, depth: 1.0, tone: 0.6, ao: 0.9 });
      k.box(bx, by - cordL - slipH, bz, 0.36, slipH, 0.055, { kind: KIND.bamboo, depth: 1.0, tone: 0.2 + b * 0.16, ao: 0.96, bottom: true });
    }

    /* Swaying Mulberry-Paper & Cedar Lantern anchored flush into eaveYAt(lx0) (bone 1) */
    var lx0 = 1.85, ly0 = eaveYAt(lx0) + 0.04, lz0 = 25.95;
    var lCord = 1.75, lBodyH = 1.68;
    var lanternPivot = { bone: 1, x: lx0, y: ly0, z: lz0, bodyY: ly0 - lCord - lBodyH * 0.5 };
    k.bone = 1;
    k.box(lx0, ly0 - lCord, lz0, 0.045, lCord, 0.045, { kind: KIND.timber, depth: 1.0, tone: 0.5, ao: 0.9 });
    /* Top & bottom octagonal wooden caps */
    k.prismSpire(lx0, ly0 - lCord - 0.14, lz0, 8, 0.48, 0.14, 0.10, { kind: KIND.timber, depth: 1.0, tone: 0.35, ao: 0.9 });
    /* Translucent paper lantern cylinder/octagon */
    var lTop = ly0 - lCord - 0.12, lBot = lTop - lBodyH;
    for (var s = 0; s < 8; s++) {
      var a0 = (s / 8) * TAU, a1 = ((s + 1) / 8) * TAU;
      var rMid = 0.62, rCap = 0.44;
      var ym = (lTop + lBot) * 0.5;
      var pOpt = { kind: KIND.lantern, depth: 1.0, tone: 0.5, ao: 1.0 };
      k.quad(
        [lx0 + Math.cos(a0) * rMid, ym, lz0 + Math.sin(a0) * rMid],
        [lx0 + Math.cos(a1) * rMid, ym, lz0 + Math.sin(a1) * rMid],
        [lx0 + Math.cos(a1) * rCap, lTop, lz0 + Math.sin(a1) * rCap],
        [lx0 + Math.cos(a0) * rCap, lTop, lz0 + Math.sin(a0) * rCap],
        pOpt, [0, 0.5, 1, 0.5, 1, 1, 0, 1]
      );
      k.quad(
        [lx0 + Math.cos(a0) * rCap, lBot, lz0 + Math.sin(a0) * rCap],
        [lx0 + Math.cos(a1) * rCap, lBot, lz0 + Math.sin(a1) * rCap],
        [lx0 + Math.cos(a1) * rMid, ym, lz0 + Math.sin(a1) * rMid],
        [lx0 + Math.cos(a0) * rMid, ym, lz0 + Math.sin(a0) * rMid],
        pOpt, [0, 0, 1, 0, 1, 0.5, 0, 0.5]
      );
    }
    k.box(lx0, lBot - 0.12, lz0, 0.72, 0.12, 0.72, { kind: KIND.timber, depth: 1.0, tone: 0.32, ao: 0.9, bottom: true });
    /* Delicate hanging tassel */
    k.box(lx0, lBot - 1.15, lz0, 0.055, 1.03, 0.055, { kind: KIND.bamboo, depth: 1.0, tone: 0.75, ao: 0.95 });
    k.bone = 0;

    /* 5. FOREGROUND "冰火酒吧" TIMBER TERRACE (attached to bone 9 directly behind the real railing at z = 27.2, y = 7.2 — zero floating deck!) */
    k.bone = 9;
    var terY = 7.20, terZ = 28.9;
    var deckOpt = { kind: KIND.timber, depth: 1.0, tone: 0.28, ao: 0.80, bottom: true };
    var railOpt = { kind: KIND.timber, depth: 1.0, tone: 0.36, ao: 0.88, bottom: true };
    /* Flush cedar deck connecting directly from existing railing (z = 27.2) back under the veranda */
    k.box(-1.5, terY - 0.18, terZ + 0.55, 36.0, 0.18, 4.6, deckOpt);
    /* Iconic pair of rattan chairs & small wooden table with warm lantern glow */
    var ljChairOpt = { kind: KIND.rattan, depth: 1.0, tone: 0.56, ao: 0.90, bottom: true };
    for (var chS = -1; chS <= 1; chS += 2) {
      var cxL = chS * 2.15, czL = terZ + 0.15;
      k.at(cxL, terY, czL, -chS * 0.42, 0);
      k.box(0, 0.38, 0, 0.86, 0.09, 0.82, ljChairOpt);
      k.box(0, 0.46, 0.34, 0.86, 0.68, 0.10, ljChairOpt);
      k.box(-0.38, 0.46, 0, 0.10, 0.24, 0.78, ljChairOpt);
      k.box( 0.38, 0.46, 0, 0.10, 0.24, 0.78, ljChairOpt);
      k.box(-0.34, 0, -0.32, 0.08, 0.38, 0.08, railOpt);
      k.box( 0.34, 0, -0.32, 0.08, 0.38, 0.08, railOpt);
      k.box(-0.34, 0,  0.32, 0.08, 0.38, 0.08, railOpt);
      k.box( 0.34, 0,  0.32, 0.08, 0.38, 0.08, railOpt);
      k.resetAt();
    }
    /* Low timber coffee table + glowing warm table lantern + two porcelain cups */
    k.box(0, terY + 0.48, terZ + 0.05, 0.96, 0.06, 0.72, railOpt);
    k.box(-0.36, terY, terZ - 0.20, 0.06, 0.48, 0.06, railOpt);
    k.box( 0.36, terY, terZ - 0.20, 0.06, 0.48, 0.06, railOpt);
    k.box(-0.36, terY, terZ + 0.30, 0.06, 0.48, 0.06, railOpt);
    k.box( 0.36, terY, terZ + 0.30, 0.06, 0.48, 0.06, railOpt);
    k.box(0, terY + 0.54, terZ + 0.02, 0.18, 0.24, 0.18, { kind: KIND.lampGlow, depth: 0.14, tone: 0.68, ao: 1.0, bottom: true });
    k.limb([-0.24, terY + 0.54, terZ + 0.10], [-0.24, terY + 0.63, terZ + 0.10], 0.045, 0.052, { kind: KIND.ceramic, depth: 0.94, tone: 0.94, ao: 0.98 });
    k.limb([ 0.24, terY + 0.54, terZ + 0.12], [ 0.24, terY + 0.63, terZ + 0.12], 0.045, 0.052, { kind: KIND.ceramic, depth: 0.94, tone: 0.94, ao: 0.98 });

    /* Terracotta pots with slender plateau cosmos & tulip stems along the railing (no puffball mushrooms) */
    var ljPots = [-5.4, -4.1, -3.3, 3.4, 4.3, 5.6];
    var ljPotOpt = { kind: KIND.timber, depth: 0.92, tone: 0.56, ao: 0.90, bottom: true };
    var ljSoilOpt = { kind: KIND.timber, depth: 0.90, tone: 0.18, ao: 0.82 };
    for (var lpi = 0; lpi < ljPots.length; lpi++) {
      var lxP = ljPots[lpi], lzP = 27.95;
      var pR = 0.22 + (lpi % 2) * 0.04, pH = 0.30 + (lpi % 2) * 0.06;
      k.limb([lxP, terY, lzP], [lxP, terY + pH, lzP], pR * 0.78, pR, ljPotOpt);
      k.limb([lxP, terY + pH - 0.02, lzP], [lxP, terY + pH + 0.01, lzP], pR * 0.88, pR * 0.88, ljSoilOpt);
      for (var lf = 0; lf < 4; lf++) {
        var fA = lf * 1.57 + lpi * 0.6;
        var bxF = lxP + Math.cos(fA) * (pR * 0.32), bzF = lzP + Math.sin(fA) * (pR * 0.32);
        var fh = 0.38 + (lf % 2) * 0.14;
        var txF = bxF + Math.cos(fA) * 0.10, tzF = bzF + Math.sin(fA) * 0.10;
        k.limb([bxF, terY + pH, bzF], [txF, terY + pH + fh, tzF], 0.015, 0.009, { kind: KIND.foliage, depth: 0.94, tone: 0.58, ao: 0.96 });
        k.foliageLobe(txF, terY + pH + fh + 0.03, tzF, 0.055, 0.072, 0.055, { kind: KIND.ceramic, depth: 0.96, tone: 0.94 + (lf % 2) * 0.03, ao: 0.98 });
      }
    }
    k.bone = 0;

    return { kit: k, bambooPivots: bambooPivots, lanternPivot: lanternPivot, cityKind: 1 };
  }

  /* -------------------------------------------------------------------------
     3B. FLAGSHIP WALKABLE 1:1 HUMAN-SCALE SANCTUARY:
         南京 · 郁金香路 17 号小院 & 莫愁路梧桐老街 (360° Enclosed Living World)
     ------------------------------------------------------------------------- */
  function buildNanjingWalkable3D() {
    var k = new Kit(false);
    var rnd = mulberry32(32061188);

    /* 0. 360° Misty Nanjing Hills (Purple Mountain 紫金山 to NE + distant river ridges) & Bluestone Ground */
    k.mountainRange(-310, 760, 110, -10, 38, 32061, 0.24);
    (function addSouthWestHills() {
      var cols = 48, rows = 8, base = k.pos.length / 3;
      for (var r = 0; r <= rows; r++) {
        var v = r / rows, envR = Math.sin(Math.pow(v, 0.85) * Math.PI);
        for (var c = 0; c <= cols; c++) {
          var u = c / cols;
          var x = (0.5 - u) * 720;
          var z = 295 + v * 95;
          var h = envR * (0.35 + 0.65 * Math.sin(u * Math.PI)) * 24 * (0.62 + 0.25 * Math.sin(u * 6.1 + 1.2) + 0.13 * Math.cos(u * 13.0));
          k.pos.push(x, -10 + Math.max(0, h), z);
          k.nor.push(0, 0.85, -0.52);
          k.uv.push(u, v);
          k.dat.push(KIND.mountain, 0.22, 0.45, 0.94);
          k.bon.push(0);
        }
      }
      var st = cols + 1;
      for (var r2 = 0; r2 < rows; r2++) {
        for (var c2 = 0; c2 < cols; c2++) {
          var i0 = base + r2 * st + c2;
          k.idx.push(i0, i0 + 1, i0 + st + 1, i0, i0 + st + 1, i0 + st);
        }
      }
    })();

    /* Continuous running-bond bluestone courtyard & neighborhood ground plane (y = 0.0) */
    k.quad([-420, 0.0, 420], [420, 0.0, 420], [420, 0.0, -420], [-420, 0.0, -420], {
      kind: KIND.mirrorGround, depth: 0.75, tone: 0.52, ao: 0.98
    });

    /* 1. NORTH MAIN HOUSE (北侧正房) & VERANDA WITH MEIRENKAO (美人靠木廊, y = 0.24m) */
    /* Bluestone house plinth + two wide central entrance steps */
    k.box(0, 0.0, -7.15, 16.5, 0.24, 7.80, { kind: KIND.stoneArch, depth: 0.82, tone: 0.52, ao: 0.90 });
    k.box(-0.25, 0.0, -2.96, 3.85, 0.12, 0.62, { kind: KIND.stoneArch, depth: 0.84, tone: 0.60, ao: 0.92 });
    k.box(-0.25, 0.12, -3.14, 3.65, 0.12, 0.36, { kind: KIND.stoneArch, depth: 0.84, tone: 0.64, ao: 0.94 });
    /* Warm aged cedar veranda floor planks */
    k.box(0, 0.24, -4.26, 16.0, 0.025, 1.96, { kind: KIND.timber, depth: 0.85, tone: 0.44, ao: 0.88 });

    /* 4 Veranda cedar columns + carved stone bases (柱础) + front eave purlin & brackets (雀替) */
    var vColsX = [-7.72, -2.42, 1.95, 7.72];
    for (var vc = 0; vc < vColsX.length; vc++) {
      var cx = vColsX[vc];
      k.box(cx, 0.24, -3.38, 0.34, 0.11, 0.34, { kind: KIND.stoneArch, depth: 0.85, tone: 0.62, ao: 0.90 });
      k.box(cx, 0.35, -3.38, 0.21, 2.74, 0.21, { kind: KIND.timber, depth: 0.88, tone: 0.34, ao: 0.86 });
      if (vc > 0 && vc < 3) {
        k.box(cx - 0.36, 2.86, -3.38, 0.52, 0.18, 0.14, { kind: KIND.timber, depth: 0.88, tone: 0.42, ao: 0.82, bottom: true });
        k.box(cx + 0.36, 2.86, -3.38, 0.52, 0.18, 0.14, { kind: KIND.timber, depth: 0.88, tone: 0.42, ao: 0.82, bottom: true });
      }
    }
    k.box(0, 3.02, -3.38, 16.1, 0.20, 0.22, { kind: KIND.timber, depth: 0.88, tone: 0.36, ao: 0.82, bottom: true });

    /* Jiangnan curved backrest veranda bench "美人靠" along East veranda (x: 2.08 .. 7.60) */
    k.box(4.84, 0.24, -3.38, 5.46, 0.38, 0.08, { kind: KIND.timber, depth: 0.85, tone: 0.32, ao: 0.78 });
    k.box(4.84, 0.62, -3.40, 5.54, 0.055, 0.42, { kind: KIND.timber, depth: 0.86, tone: 0.52, ao: 0.92, bottom: true });
    k.box(4.84, 1.06, -3.22, 5.54, 0.065, 0.11, { kind: KIND.timber, depth: 0.86, tone: 0.48, ao: 0.94, bottom: true });
    for (var mr = 0; mr <= 9; mr++) {
      var mx = 2.22 + mr * 0.58;
      k.box(mx, 0.67, -3.36, 0.055, 0.40, 0.055, { kind: KIND.timber, depth: 0.86, tone: 0.40, ao: 0.86, sz: 0.14 });
    }
    /* West veranda low wooden balustrade (x: -7.60 .. -2.55) */
    k.box(-5.08, 0.92, -3.38, 5.02, 0.07, 0.10, { kind: KIND.timber, depth: 0.85, tone: 0.44, ao: 0.90, bottom: true });
    k.box(-5.08, 0.38, -3.38, 5.02, 0.06, 0.08, { kind: KIND.timber, depth: 0.85, tone: 0.36, ao: 0.82 });
    for (var wb = 0; wb <= 8; wb++) {
      k.box(-7.45 + wb * 0.59, 0.44, -3.38, 0.05, 0.48, 0.05, { kind: KIND.timber, depth: 0.85, tone: 0.38, ao: 0.85 });
    }

    /* Main house front whitewashed lime-plaster wall (z = -5.25) segmented cleanly around doors & windows */
    var houseWallOpt = { kind: KIND.limeWall, depth: 0.24, tone: 0.58, ao: 0.92 };
    /* Left pier (-8.0 .. -6.2), mid-left pier (-3.7 .. -1.45), mid-right pier (0.95 .. 2.45), right pier (5.85 .. 8.0) */
    k.box(-7.10, 0.24, -5.25, 1.80, 3.32, 0.28, houseWallOpt);
    k.box(-2.575, 0.24, -5.25, 2.25, 3.32, 0.28, houseWallOpt);
    k.box(1.70, 0.24, -5.25, 1.50, 3.32, 0.28, houseWallOpt);
    k.box(6.925, 0.24, -5.25, 2.15, 3.32, 0.28, houseWallOpt);
    /* Under-window aprons & over-opening headers */
    k.box(-4.95, 0.24, -5.25, 2.50, 0.92, 0.28, houseWallOpt);
    k.box(-4.95, 2.38, -5.25, 2.50, 1.18, 0.28, houseWallOpt);
    k.box(-0.25, 2.52, -5.25, 2.40, 1.04, 0.28, houseWallOpt);
    k.box(4.15, 0.24, -5.25, 3.40, 0.84, 0.28, houseWallOpt);
    k.box(4.15, 2.46, -5.25, 3.40, 1.10, 0.28, houseWallOpt);

    /* Main house back & side walls + interior study room alcove behind study window */
    k.box(0, 0.24, -10.85, 16.0, 3.32, 0.30, houseWallOpt);
    k.box(-8.0, 0.24, -8.05, 0.30, 3.32, 5.60, houseWallOpt);
    k.box(8.0, 0.24, -8.05, 0.30, 3.32, 5.60, houseWallOpt);

    /* Central Double Walnut-Lattice French Doors (堂屋双扇木格玻璃门, x: -1.45 .. 0.95) */
    k.box(-0.25, 0.24, -5.22, 2.44, 0.08, 0.34, { kind: KIND.timber, depth: 0.85, tone: 0.32, ao: 0.85 });
    k.box(-1.41, 0.32, -5.22, 0.10, 2.20, 0.32, { kind: KIND.timber, depth: 0.85, tone: 0.30, ao: 0.85 });
    k.box( 0.91, 0.32, -5.22, 0.10, 2.20, 0.32, { kind: KIND.timber, depth: 0.85, tone: 0.30, ao: 0.85 });
    k.box(-0.25, 0.32, -5.21, 0.08, 2.20, 0.24, { kind: KIND.timber, depth: 0.85, tone: 0.32, ao: 0.85 });
    k.box(-0.25, 2.46, -5.22, 2.44, 0.10, 0.32, { kind: KIND.timber, depth: 0.85, tone: 0.30, ao: 0.85 });
    k.quad([-1.36, 0.32, -5.23], [0.86, 0.32, -5.23], [0.86, 2.46, -5.23], [-1.36, 2.46, -5.23],
      { kind: KIND.portalGlow, depth: 0.85, tone: 0.55, ao: 0.95 }, [0, 0, 2.2, 0, 2.2, 2.1, 0, 2.1]);

    /* East Study Lattice Window (书房亮灯木格窗, x: 2.45 .. 5.85, y: 1.08 .. 2.46) + Interior Desk Lamp */
    k.box(4.15, 1.02, -5.15, 3.56, 0.08, 0.38, { kind: KIND.stoneArch, depth: 0.86, tone: 0.64, ao: 0.92, bottom: true });
    k.box(2.49, 1.10, -5.22, 0.09, 1.36, 0.30, { kind: KIND.timber, depth: 0.85, tone: 0.32, ao: 0.86 });
    k.box(5.81, 1.10, -5.22, 0.09, 1.36, 0.30, { kind: KIND.timber, depth: 0.85, tone: 0.32, ao: 0.86 });
    k.box(4.15, 2.42, -5.22, 3.44, 0.09, 0.30, { kind: KIND.timber, depth: 0.85, tone: 0.32, ao: 0.86 });
    /* Small celadon potted plant resting on the study windowsill */
    k.prismSpire(5.25, 1.10, -5.06, 8, 0.11, 0.14, 0.01, { kind: KIND.ceramic, depth: 0.9, tone: 0.48, ao: 0.92 });
    k.foliageLobe(5.25, 1.32, -5.06, 0.17, 0.14, 0.16, { kind: KIND.foliage, depth: 0.9, tone: 0.62, ao: 0.95 });
    /* Warm glowing study window panes (tone 0.92 -> stays softly lit deep into the night) */
    k.quad([2.54, 1.10, -5.24], [5.76, 1.10, -5.24], [5.76, 2.42, -5.24], [2.54, 2.42, -5.24],
      { kind: KIND.portalGlow, depth: 0.85, tone: 0.92, ao: 1.0 }, [0, 0, 3.2, 0, 3.2, 1.3, 0, 1.3]);

    /* West Parlor Lattice Window (x: -6.20 .. -3.70) */
    k.box(-4.95, 1.10, -5.16, 2.60, 0.07, 0.34, { kind: KIND.stoneArch, depth: 0.85, tone: 0.60, ao: 0.90 });
    k.quad([-6.16, 1.17, -5.24], [-3.74, 1.17, -5.24], [-3.74, 2.38, -5.24], [-6.16, 2.38, -5.24],
      { kind: KIND.portalGlow, depth: 0.85, tone: 0.48, ao: 0.95 }, [0, 0, 2.4, 0, 2.4, 1.2, 0, 1.2]);

    /* Acoustic Wooden Guitar leaning beside the study window on the veranda (廊下木吉他, x = 1.66, z = -4.98) */
    k.at(1.66, 0.25, -4.96, -0.22, 0.0);
    k.box(0, 0.02, 0, 0.36, 0.24, 0.10, { kind: KIND.timber, depth: 0.92, tone: 0.84, ao: 0.94, sz: -0.04, tx: 0.78 });
    k.box(0, 0.25, -0.04, 0.27, 0.21, 0.095, { kind: KIND.timber, depth: 0.92, tone: 0.84, ao: 0.95, sz: -0.035, tx: 0.86 });
    k.box(0, 0.22, 0.012, 0.10, 0.10, 0.02, { kind: KIND.timber, depth: 0.92, tone: 0.08, ao: 0.45 });
    k.box(0, 0.45, -0.08, 0.052, 0.46, 0.032, { kind: KIND.timber, depth: 0.92, tone: 0.30, ao: 0.92, sz: -0.08 });
    k.box(0, 0.90, -0.16, 0.072, 0.14, 0.028, { kind: KIND.timber, depth: 0.92, tone: 0.26, ao: 0.92, sz: -0.03 });
    k.resetAt();

    /* Swaying Veranda Mulberry-Paper Lantern (bone 1) */
    var lxV = -2.18, lyV = 2.98, lzV = -3.38;
    var lanternPivot = { bone: 1, x: lxV, y: lyV, z: lzV, bodyY: 2.34 };
    k.bone = 1;
    k.box(lxV, 2.62, lzV, 0.024, 0.36, 0.024, { kind: KIND.timber, depth: 0.95, tone: 0.35, ao: 0.9 });
    k.prismSpire(lxV, 2.54, lzV, 8, 0.20, 0.07, 0.05, { kind: KIND.timber, depth: 0.95, tone: 0.32, ao: 0.9 });
    for (var ls = 0; ls < 8; ls++) {
      var la0 = (ls / 8) * TAU, la1 = ((ls + 1) / 8) * TAU, lR = 0.22;
      k.quad(
        [lxV + Math.cos(la0) * lR, 2.14, lzV + Math.sin(la0) * lR],
        [lxV + Math.cos(la1) * lR, 2.14, lzV + Math.sin(la1) * lR],
        [lxV + Math.cos(la1) * lR * 0.86, 2.54, lzV + Math.sin(la1) * lR * 0.86],
        [lxV + Math.cos(la0) * lR * 0.86, 2.54, lzV + Math.sin(la0) * lR * 0.86],
        { kind: KIND.lantern, depth: 0.95, tone: 0.65, ao: 1.0 }, [0, 0, 1, 0, 1, 1, 0, 1]
      );
    }
    k.box(lxV, 2.09, lzV, 0.28, 0.05, 0.28, { kind: KIND.timber, depth: 0.95, tone: 0.32, ao: 0.9, bottom: true });
    k.box(lxV, 1.82, lzV, 0.025, 0.27, 0.025, { kind: KIND.bamboo, depth: 0.95, tone: 0.72, ao: 0.95 });
    k.bone = 0;

    /* Main House Concave Curved Pitched Tile Roof + Exposed Veranda Rafters + Horse-Head Gables (马头墙) */
    var rX0 = -8.22, rX1 = 8.22;
    var roofOptMain = { kind: KIND.roofTile, depth: 0.85, tone: 0.44, ao: 0.98 };
    /* Front concave roof slope (ridge z=-7.4, y=5.28 -> mid z=-5.1, y=3.92 -> eave z=-2.74, y=2.86) */
    k.quad([rX0, 3.92, -5.10], [rX1, 3.92, -5.10], [rX1, 5.28, -7.40], [rX0, 5.28, -7.40], roofOptMain, [0, 2.5, 16.4, 2.5, 16.4, 5.2, 0, 5.2]);
    k.quad([rX0, 2.86, -2.74], [rX1, 2.86, -2.74], [rX1, 3.92, -5.10], [rX0, 3.92, -5.10], roofOptMain, [0, 0, 16.4, 0, 16.4, 2.5, 0, 2.5]);
    /* Dark cedar ceiling soffit, solid eave drip fascia & 24 exposed rafters under veranda overhang */
    k.box(0, 2.78, -2.74, 16.46, 0.09, 0.08, { kind: KIND.timber, depth: 0.88, tone: 0.26, ao: 0.84, bottom: true });
    k.quad([rX1, 2.80, -2.78], [rX0, 2.80, -2.78], [rX0, 3.84, -5.15], [rX1, 3.84, -5.15],
      { kind: KIND.timber, depth: 0.85, tone: 0.28, ao: 0.62 }, [0, 0, 16.4, 0, 16.4, 2.5, 0, 2.5]);
    for (var rfI = -11; rfI <= 11; rfI++) {
      var rfx = rfI * 0.70;
      k.limb([rfx, 3.82, -5.22], [rfx, 2.76, -2.70], 0.048, 0.042, { kind: KIND.timber, depth: 0.88, tone: 0.34, ao: 0.74 });
    }
    /* Back roof slope */
    k.quad([rX1, 3.50, -11.25], [rX0, 3.50, -11.25], [rX0, 5.28, -7.40], [rX1, 5.28, -7.40], roofOptMain, [0, 0, 16.4, 0, 16.4, 4.5, 0, 4.5]);
    k.box(0, 5.22, -7.40, 16.7, 0.24, 0.28, { kind: KIND.roofTile, depth: 0.88, tone: 0.58, ao: 1.0 });

    /* Authentic Stepped Jiangnan Horse-Head Gable Walls (东西两侧马头墙) */
    for (var mhSide = -1; mhSide <= 1; mhSide += 2) {
      var mxG = mhSide * 8.15;
      k.box(mxG, 0.24, -9.2, 0.34, 5.25, 3.8, houseWallOpt);
      k.box(mxG, 5.49, -9.2, 0.52, 0.14, 4.0, roofOptMain);
      k.box(mxG, 0.24, -6.1, 0.34, 4.48, 2.5, houseWallOpt);
      k.box(mxG, 4.72, -6.1, 0.52, 0.14, 2.7, roofOptMain);
      k.box(mxG, 0.24, -4.0, 0.34, 3.56, 1.8, houseWallOpt);
      k.box(mxG, 3.80, -4.0, 0.52, 0.14, 2.0, roofOptMain);
    }

    /* 2. 360° COURTYARD ENCLOSURE WALLS (粉墙黛瓦围墙), LEAK WINDOWS, WATER BASIN & BAMBOO/HYDRANGEA */
    var cyWallOpt = { kind: KIND.limeWall, depth: 0.0, tone: 0.62, ao: 0.94 };
    var copingOpt = { kind: KIND.roofTile, depth: 0.82, tone: 0.42, ao: 0.96, bottom: true };

    /* East Wall (x = 8.15, z: -3.1 .. 7.25) */
    k.box(8.15, 0.0, 2.08, 0.32, 2.72, 10.36, cyWallOpt);
    k.box(8.15, 2.72, 2.08, 0.62, 0.16, 10.55, copingOpt);
    /* East garden low stone planter + graceful segmented bamboo culms with willow-leaf sprays (bone 5) + delicate hydrangeas */
    k.box(7.46, 0.0, 1.35, 1.08, 0.24, 5.40, { kind: KIND.stoneArch, depth: 0.85, tone: 0.54, ao: 0.90 });
    var bambooPivots = [{ bone: 5, x: 7.45, y: 0.24, z: 1.20, freq: 0.85, phase: 0.4 }];
    k.bone = 5;
    function addBambooLeafSpray(lx, ly, lz, yawB, toneB) {
      k.at(lx, ly, lz, yawB, 0);
      var lOpt = { kind: KIND.foliage, depth: 0.90, tone: toneB, ao: 0.98 };
      /* 3 slender pointed bamboo-leaf blades fanning outward (zero spheres!) */
      k.tri([0, 0, 0], [-0.26, 0.05,  0.07], [-0.34, -0.04, 0.0], lOpt);
      k.tri([0, 0, 0], [-0.34, -0.04, 0.0],  [-0.24, 0.04, -0.07], lOpt);
      k.tri([0, 0.02, 0], [-0.18, 0.11, 0.16], [-0.26, 0.03, 0.11], lOpt);
      k.tri([0, 0.02, 0], [-0.18, 0.09, -0.15], [-0.25, 0.01, -0.10], lOpt);
      k.resetAt();
    }
    for (var bm = 0; bm < 13; bm++) {
      var bmx = 7.22 + (bm % 3) * 0.18 + (rnd() - 0.5) * 0.08;
      var bmz = -1.05 + bm * 0.39;
      var bmH = 2.45 + (bm % 4) * 0.38;
      var leanX = -0.22 - (bm % 3) * 0.09;
      var leanZ = (rnd() - 0.5) * 0.24;
      var midP = [bmx + leanX * 0.42, 0.24 + bmH * 0.52, bmz + leanZ * 0.42];
      var tipP = [bmx + leanX, 0.24 + bmH, bmz + leanZ];
      var culmOpt = { kind: KIND.bamboo, depth: 0.88, tone: 0.92, ao: 0.96 };
      k.limb([bmx, 0.22, bmz], midP, 0.024, 0.017, culmOpt);
      k.limb(midP, tipP, 0.017, 0.009, culmOpt);
      addBambooLeafSpray(midP[0], midP[1] + 0.18, midP[2], 0.35 + (bm % 3) * 0.4, 0.68);
      addBambooLeafSpray(tipP[0] + 0.04, tipP[1] - 0.24, tipP[2], -0.45 + (bm % 2) * 0.5, 0.76);
      addBambooLeafSpray(tipP[0], tipP[1], tipP[2], 0.12 + (bm % 4) * 0.3, 0.84);
    }
    k.bone = 0;
    /* Delicate garden-scale Hydrangea clusters tucked along the stone planter */
    var hydZ = [-1.10, 0.25, 2.25, 3.35];
    for (var hzI = 0; hzI < hydZ.length; hzI++) {
      var hzz = hydZ[hzI];
      k.foliageLobe(7.24, 0.34, hzz, 0.28, 0.12, 0.28, { kind: KIND.foliage, depth: 0.88, tone: 0.48, ao: 0.92 });
      k.foliageLobe(7.14, 0.32, hzz + 0.12, 0.22, 0.10, 0.22, { kind: KIND.foliage, depth: 0.88, tone: 0.56, ao: 0.94 });
      var flOffsets = [[-0.06, 0.44, -0.05, 0.085, 0.91], [0.06, 0.46, 0.04, 0.092, 0.95], [-0.02, 0.42, 0.12, 0.076, 0.97]];
      for (var flI = 0; flI < flOffsets.length; flI++) {
        var fo = flOffsets[flI];
        k.foliageLobe(7.20 + fo[0], fo[1], hzz + fo[2], fo[3], fo[3] * 0.78, fo[3], {
          kind: KIND.ceramic, depth: 0.90, tone: fo[4], ao: 0.98
        });
      }
    }

    /* West Wall with Real Open-Cut Geometric Lattice Leak-Windows (真镂空十字漏窗) & Stone Water Basin */
    /* North solid section (-3.1 .. 1.4), mid pier (2.5 .. 3.7), south pier (4.8 .. 7.25) */
    k.box(-8.15, 0.0, -0.85, 0.32, 2.86, 4.50, cyWallOpt);
    k.box(-7.62, 2.68, -0.85, 1.25, 0.14, 4.55, copingOpt);
    k.box(-8.15, 0.0, 3.10, 0.32, 2.72, 1.20, cyWallOpt);
    k.box(-8.15, 0.0, 6.02, 0.32, 2.72, 2.45, cyWallOpt);
    /* Two open-cut leak windows at z = [1.4..2.5] and z = [3.7..4.8] */
    var lwCenters = [1.95, 4.25];
    for (var lw = 0; lw < 2; lw++) {
      var lwz = lwCenters[lw];
      k.box(-8.15, 0.0, lwz, 0.32, 1.12, 1.10, cyWallOpt);
      k.box(-8.15, 2.08, lwz, 0.32, 0.64, 1.10, cyWallOpt);
      /* Carved stone frame & open lattice mullions (sunlight shines directly through!) */
      k.box(-8.15, 1.10, lwz, 0.36, 0.05, 1.10, { kind: KIND.stoneArch, depth: 0.85, tone: 0.52, ao: 0.9 });
      k.box(-8.15, 2.04, lwz, 0.36, 0.05, 1.10, { kind: KIND.stoneArch, depth: 0.85, tone: 0.52, ao: 0.9 });
      k.box(-8.15, 1.15, lwz, 0.12, 0.90, 0.045, { kind: KIND.stoneArch, depth: 0.85, tone: 0.45, ao: 0.88 });
      k.box(-8.15, 1.58, lwz, 0.12, 0.045, 1.08, { kind: KIND.stoneArch, depth: 0.85, tone: 0.45, ao: 0.88 });
      k.box(-8.15, 1.36, lwz - 0.26, 0.10, 0.44, 0.038, { kind: KIND.stoneArch, depth: 0.85, tone: 0.45, ao: 0.88 });
      k.box(-8.15, 1.36, lwz + 0.26, 0.10, 0.44, 0.038, { kind: KIND.stoneArch, depth: 0.85, tone: 0.45, ao: 0.88 });
    }
    k.box(-8.15, 2.72, 4.32, 0.62, 0.16, 5.88, copingOpt);

    /* Carved Bluestone Courtyard Water Basin (西墙青石方水池, x = -6.75, z = -1.35) */
    var bxW = -6.75, bzW = -1.35, bwW = 2.05, bdW = 1.52;
    k.box(bxW, 0.0, bzW - bdW * 0.5, bwW, 0.52, 0.16, { kind: KIND.stoneArch, depth: 0.86, tone: 0.54, ao: 0.92 });
    k.box(bxW, 0.0, bzW + bdW * 0.5, bwW, 0.52, 0.16, { kind: KIND.stoneArch, depth: 0.86, tone: 0.54, ao: 0.92 });
    k.box(bxW - bwW * 0.5 + 0.08, 0.0, bzW, 0.16, 0.52, bdW - 0.16, { kind: KIND.stoneArch, depth: 0.86, tone: 0.54, ao: 0.92 });
    k.box(bxW + bwW * 0.5 - 0.08, 0.0, bzW, 0.16, 0.52, bdW - 0.16, { kind: KIND.stoneArch, depth: 0.86, tone: 0.54, ao: 0.92 });
    k.quad([bxW - 0.88, 0.45, bzW + 0.68], [bxW + 0.88, 0.45, bzW + 0.68],
           [bxW + 0.88, 0.45, bzW - 0.68], [bxW - 0.88, 0.45, bzW - 0.68],
           { kind: KIND.water, depth: 0.88, tone: 0.65, ao: 1.0 });

    /* 3. SOUTH COURTYARD WALL, GATEHOUSE (门楼) & INTERACTIVE DOUBLE WOODEN DOORS (bones 2 & 3) */
    k.box(-4.72, 0.0, 7.20, 7.16, 2.72, 0.34, cyWallOpt);
    k.box( 4.72, 0.0, 7.20, 7.16, 2.72, 0.34, cyWallOpt);
    k.box(-4.85, 2.72, 7.20, 6.95, 0.16, 0.64, copingOpt);
    k.box( 4.85, 2.72, 7.20, 6.95, 0.16, 0.64, copingOpt);

    /* Central Gatehouse Frame, Bluestone Threshold, Drum-Stones (抱鼓石) & Pitched Tile Canopy */
    k.box(0, 0.0, 7.20, 2.36, 0.06, 0.48, { kind: KIND.stoneArch, depth: 0.88, tone: 0.64, ao: 0.92 });
    k.box(-1.26, 0.0, 7.20, 0.36, 2.95, 0.46, cyWallOpt);
    k.box( 1.26, 0.0, 7.20, 0.36, 2.95, 0.46, cyWallOpt);
    k.box(0, 2.44, 7.20, 2.20, 0.52, 0.40, cyWallOpt);
    /* Walnut timber gate jambs & lintel beam */
    k.box(-1.09, 0.06, 7.20, 0.09, 2.38, 0.38, { kind: KIND.timber, depth: 0.90, tone: 0.30, ao: 0.86 });
    k.box( 1.09, 0.06, 7.20, 0.09, 2.38, 0.38, { kind: KIND.timber, depth: 0.90, tone: 0.30, ao: 0.86 });
    k.box(0, 2.38, 7.20, 2.26, 0.11, 0.40, { kind: KIND.timber, depth: 0.90, tone: 0.32, ao: 0.86, bottom: true });
    /* Pair of carved stone drum-stones (抱鼓石) outside the gate */
    for (var ds = -1; ds <= 1; ds += 2) {
      k.box(ds * 1.24, 0.08, 7.60, 0.28, 0.36, 0.54, { kind: KIND.stoneArch, depth: 0.90, tone: 0.56, ao: 0.90 });
      k.arcBlock(ds * 1.24, 0.56, 7.66, 0.02, 0.26, -0.14, 0.14, -Math.PI, Math.PI, 12,
        { kind: KIND.stoneArch, depth: 0.90, tone: 0.62, ao: 0.94 }, true);
    }
    /* Overhanging Double-Slope Gatehouse Tile Canopy + Cedar Soffit, Eave Fascias & Gable Bargeboards (zero paper-thin edges!) */
    var gateSoffitOpt = { kind: KIND.timber, depth: 0.88, tone: 0.28, ao: 0.72 };
    k.quad([-1.82, 2.88, 8.12], [1.82, 2.88, 8.12], [1.76, 3.54, 7.20], [-1.76, 3.54, 7.20], copingOpt, [0, 0, 3.6, 0, 3.6, 1.2, 0, 1.2]);
    k.quad([1.82, 2.88, 6.28], [-1.82, 2.88, 6.28], [-1.76, 3.54, 7.20], [1.76, 3.54, 7.20], copingOpt, [0, 0, 3.6, 0, 3.6, 1.2, 0, 1.2]);
    /* Solid undersides & drip fascias */
    k.quad([1.80, 2.81, 8.08], [-1.80, 2.81, 8.08], [-1.74, 3.46, 7.20], [1.74, 3.46, 7.20], gateSoffitOpt);
    k.quad([-1.80, 2.81, 6.32], [1.80, 2.81, 6.32], [1.74, 3.46, 7.20], [-1.74, 3.46, 7.20], gateSoffitOpt);
    k.box(0, 2.80, 8.10, 3.64, 0.08, 0.06, { kind: KIND.timber, depth: 0.88, tone: 0.26, ao: 0.86, bottom: true });
    k.box(0, 2.80, 6.30, 3.64, 0.08, 0.06, { kind: KIND.timber, depth: 0.88, tone: 0.26, ao: 0.86, bottom: true });
    k.tri([-1.78, 2.84, 6.32], [-1.78, 2.84, 8.08], [-1.74, 3.48, 7.20], gateSoffitOpt);
    k.tri([ 1.78, 2.84, 8.08], [ 1.78, 2.84, 6.32], [ 1.74, 3.48, 7.20], gateSoffitOpt);
    k.box(0, 3.48, 7.20, 3.64, 0.16, 0.20, copingOpt);
    /* Warm Gatehouse Wall Lamp & Brass Plaque ("郁金香路 17 号") */
    k.box(1.66, 1.62, 7.38, 0.22, 0.14, 0.02, { kind: KIND.ceramic, depth: 0.9, tone: 0.78, ao: 0.95 });

    /* Lush Courtyard Garden: 26 terracotta pots (tulips, succulents, herbs) + blooming flowerbeds + tree-planter wildflowers */
    var potSpots = [
      /* South wall — east of gate */
      [1.72, 0.0, 6.62, 0.21, 0.24, "tulip"],
      [2.16, 0.0, 6.68, 0.16, 0.18, "succulent"],
      [2.58, 0.0, 6.58, 0.22, 0.26, "herb"],
      [3.12, 0.0, 6.66, 0.17, 0.19, "succulent"],
      [3.65, 0.0, 6.62, 0.20, 0.23, "tulip"],
      [4.22, 0.0, 6.66, 0.18, 0.20, "hydrangea"],
      [4.72, 0.0, 6.62, 0.22, 0.25, "tulip"],
      [5.28, 0.0, 6.68, 0.17, 0.18, "herb"],
      [5.86, 0.0, 6.60, 0.24, 0.28, "hydrangea"],
      [6.42, 0.0, 6.66, 0.19, 0.22, "tulip"],
      /* South wall — west of gate */
      [-1.78, 0.0, 6.64, 0.20, 0.22, "tulip"],
      [-2.32, 0.0, 6.60, 0.17, 0.19, "succulent"],
      [-2.86, 0.0, 6.66, 0.22, 0.25, "hydrangea"],
      [-3.48, 0.0, 6.62, 0.18, 0.20, "herb"],
      [-4.12, 0.0, 6.68, 0.21, 0.24, "tulip"],
      [-4.76, 0.0, 6.60, 0.23, 0.26, "hydrangea"],
      [-5.45, 0.0, 6.65, 0.18, 0.21, "succulent"],
      [-6.12, 0.0, 6.62, 0.20, 0.23, "tulip"],
      /* Flanking the north veranda bluestone steps */
      [-2.42, 0.0, -2.35, 0.22, 0.26, "tulip"],
      [-2.88, 0.0, -2.42, 0.17, 0.19, "succulent"],
      [ 1.88, 0.0, -2.32, 0.22, 0.25, "tulip"],
      [ 2.38, 0.0, -2.40, 0.19, 0.22, "hydrangea"],
      [ 3.12, 0.0, -2.42, 0.20, 0.24, "herb"],
      /* West wall under the open-cut lattice windows */
      [-7.28, 0.0, 1.35, 0.21, 0.24, "hydrangea"],
      [-7.22, 0.0, 2.25, 0.18, 0.20, "tulip"],
      [-7.26, 0.0, 3.35, 0.20, 0.23, "herb"],
      [-7.20, 0.0, 4.35, 0.22, 0.25, "tulip"],
      [-7.28, 0.0, 5.25, 0.19, 0.22, "hydrangea"]
    ];
    var potOpt = { kind: KIND.timber, depth: 0.88, tone: 0.56, ao: 0.90, bottom: true };
    var soilOpt = { kind: KIND.timber, depth: 0.88, tone: 0.18, ao: 0.82 };
    for (var pi = 0; pi < potSpots.length; pi++) {
      var ps = potSpots[pi];
      var pxP = ps[0], pyP = ps[1], pzP = ps[2], pR = ps[3], pH = ps[4], pType = ps[5];
      k.limb([pxP, pyP, pzP], [pxP, pyP + pH, pzP], pR * 0.76, pR, potOpt);
      k.limb([pxP, pyP + pH - 0.03, pzP], [pxP, pyP + pH + 0.005, pzP], pR * 1.04, pR * 1.06, potOpt);
      k.limb([pxP, pyP + pH - 0.015, pzP], [pxP, pyP + pH + 0.008, pzP], pR * 0.88, pR * 0.88, soilOpt);
      if (pType === "tulip") {
        for (var ti = 0; ti < 4; ti++) {
          var tAng = ti * 1.58 + pi * 0.65;
          var tx = pxP + Math.cos(tAng) * (pR * 0.36);
          var tz = pzP + Math.sin(tAng) * (pR * 0.36);
          var th = 0.22 + (ti % 2) * 0.08;
          k.limb([tx, pyP + pH, tz], [tx + Math.cos(tAng) * 0.04, pyP + pH + th, tz + Math.sin(tAng) * 0.04], 0.012, 0.008, { kind: KIND.foliage, depth: 0.92, tone: 0.56, ao: 0.96 });
          k.foliageLobe(tx + Math.cos(tAng) * 0.04, pyP + pH + th + 0.025, tz + Math.sin(tAng) * 0.04, 0.040, 0.056, 0.040, { kind: KIND.ceramic, depth: 0.94, tone: 0.96 - (ti % 3) * 0.05, ao: 0.98 });
        }
      } else if (pType === "hydrangea") {
        k.foliageLobe(pxP, pyP + pH + 0.11, pzP, pR * 1.25, 0.14, pR * 1.25, { kind: KIND.foliage, depth: 0.90, tone: 0.48, ao: 0.94 });
        k.foliageLobe(pxP - 0.06, pyP + pH + 0.22, pzP + 0.04, 0.095, 0.078, 0.095, { kind: KIND.ceramic, depth: 0.94, tone: 0.95, ao: 0.98 });
        k.foliageLobe(pxP + 0.07, pyP + pH + 0.24, pzP - 0.05, 0.088, 0.072, 0.088, { kind: KIND.ceramic, depth: 0.94, tone: 0.91, ao: 0.98 });
        k.foliageLobe(pxP + 0.01, pyP + pH + 0.20, pzP + 0.08, 0.076, 0.064, 0.076, { kind: KIND.ceramic, depth: 0.94, tone: 0.97, ao: 0.98 });
      } else if (pType === "succulent") {
        for (var si = 0; si < 5; si++) {
          var sAng = si * (Math.PI * 2 / 5) + pi * 0.4;
          k.foliageLobe(pxP + Math.cos(sAng) * (pR * 0.36), pyP + pH + 0.02, pzP + Math.sin(sAng) * (pR * 0.36), 0.062, 0.042, 0.062, { kind: KIND.foliage, depth: 0.90, tone: 0.62 + (si % 2) * 0.08, ao: 0.96 });
        }
        k.foliageLobe(pxP, pyP + pH + 0.045, pzP, 0.052, 0.044, 0.052, { kind: KIND.foliage, depth: 0.92, tone: 0.68, ao: 0.98 });
      } else {
        k.foliageLobe(pxP, pyP + pH + 0.11, pzP, pR * 1.12, 0.13, pR * 1.12, { kind: KIND.foliage, depth: 0.90, tone: 0.50, ao: 0.94 });
        k.foliageLobe(pxP + 0.05, pyP + pH + 0.18, pzP - 0.03, pR * 0.78, 0.10, pR * 0.78, { kind: KIND.foliage, depth: 0.92, tone: 0.58, ao: 0.96 });
      }
    }
    /* Groundcover ferns & scattered white wildflowers tucked inside the Old Wutong tree planter curb */
    for (var fi = 0; fi < 10; fi++) {
      var fAng = (fi / 10) * TAU + 0.25;
      var fRad = 0.42 + (fi % 2) * 0.18;
      var fxG = -3.65 + Math.cos(fAng) * fRad;
      var fzG = 1.35 + Math.sin(fAng) * fRad;
      k.foliageLobe(fxG, 0.22, fzG, 0.18, 0.09, 0.18, { kind: KIND.foliage, depth: 0.90, tone: 0.48 + (fi % 3) * 0.07, ao: 0.94 });
      if (fi % 2 === 0) {
        k.foliageLobe(fxG + 0.03, 0.31, fzG - 0.02, 0.042, 0.038, 0.042, { kind: KIND.ceramic, depth: 0.94, tone: 0.96, ao: 0.98 });
      }
    }

    /* Stubborn tuft of wild grass on the south-east wall coping (墙头杂草) */
    var gxW = 3.24, gyW = 2.88, gzW = 7.10;
    for (var gi = 0; gi < 6; gi++) {
      var gAng = gi * 1.05 + 0.2;
      var gLen = 0.16 + (gi % 3) * 0.055;
      k.limb(
        [gxW + Math.cos(gAng) * 0.025, gyW, gzW + Math.sin(gAng) * 0.02],
        [gxW + Math.cos(gAng) * 0.08, gyW + gLen, gzW + Math.sin(gAng) * 0.07],
        0.010, 0.004,
        { kind: KIND.foliage, depth: 0.94, tone: 0.60 + (gi % 2) * 0.10, ao: 0.98 }
      );
    }

    /* Tiny white wildflower blossoms beside the stubborn coping grass tuft */
    var blossomOpt = { kind: KIND.ceramic, depth: 0.96, tone: 0.96, ao: 0.98 };
    k.foliageLobe(gxW - 0.06, gyW + 0.15, gzW - 0.03, 0.024, 0.024, 0.024, blossomOpt);
    k.foliageLobe(gxW + 0.07, gyW + 0.19, gzW + 0.02, 0.020, 0.020, 0.020, blossomOpt);
    k.box(-1.62, 2.08, 7.46, 0.08, 0.08, 0.24, { kind: KIND.timber, depth: 0.9, tone: 0.26, ao: 0.9 });
    k.box(-1.62, 1.92, 7.56, 0.20, 0.28, 0.20, { kind: KIND.lampGlow, depth: 0.12, tone: 0.65, ao: 1.0, bottom: true });

    /* Helper: Framed & Recessed-Panel Jiangnan Walnut Gate Leaf (门框梃枨 + 竖纹门芯板 + 铺首铜环) */
    function buildWoodenGateLeaf(sign) {
      var cx = sign * 0.53;
      var frameOpt = { kind: KIND.timber, depth: 0.92, tone: 0.28, ao: 0.90, bottom: true };
      var panelOpt = { kind: KIND.timber, depth: 0.92, tone: 0.44, ao: 0.94, bottom: true };
      /* Recessed inner door panel */
      k.box(cx, 0.09, 7.20, 0.88, 2.24, 0.042, panelOpt);
      /* Outer vertical stiles (边梃) */
      k.box(sign * 0.97, 0.07, 7.20, 0.13, 2.30, 0.074, frameOpt);
      k.box(sign * 0.08, 0.07, 7.20, 0.13, 2.30, 0.074, frameOpt);
      /* Top, mid-waist & bottom horizontal rails (上抹头、腰枨、下抹头) */
      k.box(cx, 2.25, 7.20, 1.02, 0.12, 0.074, frameOpt);
      k.box(cx, 1.06, 7.20, 1.02, 0.11, 0.072, frameOpt);
      k.box(cx, 0.07, 7.20, 1.02, 0.14, 0.074, frameOpt);
      /* Aged brass door escutcheon & knocker ring on both sides */
      k.box(sign * 0.14, 1.18, 7.244, 0.065, 0.085, 0.022, { kind: KIND.ceramic, depth: 0.95, tone: 0.24, ao: 0.95 });
      k.box(sign * 0.14, 1.18, 7.156, 0.065, 0.085, 0.022, { kind: KIND.ceramic, depth: 0.95, tone: 0.24, ao: 0.95 });
    }
    k.bone = 2;
    buildWoodenGateLeaf(-1);
    k.bone = 3;
    buildWoodenGateLeaf(1);
    k.bone = 0;

    /* 4. HEART OF THE COURTYARD: OLD FRENCH WUTONG TREE (老法国梧桐), RATTAN CHAIRS & TEA TABLE */
    var txW = -3.65, tzW = 1.35;
    /* Low bluestone tree planter curb */
    k.box(txW, 0.0, tzW - 0.78, 1.72, 0.20, 0.16, { kind: KIND.stoneArch, depth: 0.86, tone: 0.52, ao: 0.90 });
    k.box(txW, 0.0, tzW + 0.78, 1.72, 0.20, 0.16, { kind: KIND.stoneArch, depth: 0.86, tone: 0.52, ao: 0.90 });
    k.box(txW - 0.78, 0.0, tzW, 0.16, 0.20, 1.40, { kind: KIND.stoneArch, depth: 0.86, tone: 0.52, ao: 0.90 });
    k.box(txW + 0.78, 0.0, tzW, 0.16, 0.20, 1.40, { kind: KIND.stoneArch, depth: 0.86, tone: 0.52, ao: 0.90 });

    /* Gnarled leaning French Wutong trunk with mottled silver-ash / olive Platanus bark (tone 0.95) */
    var barkOpt = { kind: KIND.timber, depth: 0.90, tone: 0.95, ao: 0.92 };
    var wRoot = [txW, -0.05, tzW];
    var wKnee = [txW + 0.26, 1.62, tzW - 0.14];
    var wCrown = [txW + 0.56, 3.02, tzW - 0.28];
    k.limb(wRoot, wKnee, 0.34, 0.26, barkOpt);
    k.limb(wKnee, wCrown, 0.26, 0.20, barkOpt);

    var boughs = [
      [[-1.30, 4.45, 0.52], [ 0.35, 5.42, 0.18], [-0.80, 5.62, 1.92]],
      [[-2.50, 4.65, 3.30], [-1.35, 5.48, 4.42], [-3.85, 5.30, 4.10]],
      [[-5.30, 4.40, 0.45], [-6.20, 5.20, -0.65], [-5.60, 5.32, 1.95]],
      [[-2.95, 4.78, -1.25], [-1.55, 5.58, -2.08], [-4.15, 5.45, -2.15]]
    ];
    for (var bi = 0; bi < boughs.length; bi++) {
      var bMid = boughs[bi][0];
      k.limb(wCrown, bMid, 0.16, 0.095, barkOpt);
      k.limb(bMid, boughs[bi][1], 0.092, 0.042, barkOpt);
      k.limb(bMid, boughs[bi][2], 0.084, 0.038, barkOpt);
    }

    /* Airy multi-tier sun-dappled Wutong leaf-cloud pads (bone 4 -> ry = 0.28..0.42m with open sky gaps!) */
    k.bone = 4;
    var canopyPads = [
      [-1.15, 5.38,  0.42, 1.38, 0.34, 1.28, 0.58],
      [ 0.42, 5.54,  0.18, 1.24, 0.30, 1.15, 0.72],
      [ 1.18, 5.72, -0.35, 0.96, 0.26, 0.92, 0.80],
      [-0.78, 5.74,  1.95, 1.28, 0.32, 1.22, 0.62],
      [ 0.28, 5.88,  1.65, 1.02, 0.28, 0.96, 0.76],
      [-2.35, 5.52,  3.42, 1.36, 0.34, 1.26, 0.64],
      [-1.30, 5.62,  4.45, 1.12, 0.28, 1.08, 0.78],
      [-3.88, 5.42,  4.05, 1.22, 0.30, 1.14, 0.54],
      [-5.35, 5.28,  0.48, 1.34, 0.32, 1.25, 0.50],
      [-6.18, 5.36, -0.68, 1.12, 0.28, 1.08, 0.60],
      [-5.58, 5.45,  1.98, 1.15, 0.28, 1.08, 0.56],
      [-2.90, 5.66, -1.32, 1.38, 0.34, 1.26, 0.66],
      [-1.50, 5.72, -2.10, 1.18, 0.30, 1.12, 0.74],
      [-4.18, 5.58, -2.15, 1.18, 0.30, 1.12, 0.56],
      [-2.45, 6.22,  0.65, 1.52, 0.36, 1.42, 0.80],
      [-3.55, 6.38,  1.55, 1.38, 0.34, 1.28, 0.84],
      [-1.65, 6.48, -0.45, 1.26, 0.32, 1.18, 0.88]
    ];
    for (var cl = 0; cl < canopyPads.length; cl++) {
      var cb = canopyPads[cl];
      k.foliageLobe(cb[0], cb[1], cb[2], cb[3], cb[4], cb[5], {
        kind: KIND.foliage, depth: 0.90, tone: cb[6], ao: 0.97
      });
    }
    k.bone = 0;

    /* Helper: Handcrafted Woven Rattan Courtyard Lounge Chair (藤编靠背躺椅) */
    function addRattanLoungeChair(cx, cz, ry) {
      k.at(cx, 0.0, cz, ry, 0);
      var fOpt = { kind: KIND.timber, depth: 0.92, tone: 0.56, ao: 0.90 };
      var rOpt = { kind: KIND.rattan, depth: 0.94, tone: 0.58, ao: 0.95, bottom: true };
      /* 4 solid wooden legs & side stretchers */
      k.box(-0.28, 0.0,  0.26, 0.045, 0.36, 0.045, fOpt);
      k.box( 0.28, 0.0,  0.26, 0.045, 0.36, 0.045, fOpt);
      k.box(-0.28, 0.0, -0.28, 0.045, 0.54, 0.045, fOpt);
      k.box( 0.28, 0.0, -0.28, 0.045, 0.54, 0.045, fOpt);
      k.box(-0.28, 0.14, -0.01, 0.038, 0.04, 0.54, fOpt);
      k.box( 0.28, 0.14, -0.01, 0.038, 0.04, 0.54, fOpt);
      /* Woven rattan seat cushion */
      k.box(0.0, 0.34, 0.01, 0.58, 0.048, 0.58, rOpt);
      /* Reclined woven rattan backrest & top wooden crest rail */
      k.box(0.0, 0.38, -0.26, 0.54, 0.56, 0.042, { kind: KIND.rattan, depth: 0.94, tone: 0.66, ao: 0.96, sz: -0.17, bottom: true });
      k.box(-0.28, 0.38, -0.26, 0.042, 0.58, 0.048, { kind: KIND.timber, depth: 0.92, tone: 0.52, ao: 0.92, sz: -0.175 });
      k.box( 0.28, 0.38, -0.26, 0.042, 0.58, 0.048, { kind: KIND.timber, depth: 0.92, tone: 0.52, ao: 0.92, sz: -0.175 });
      k.box(0.0, 0.94, -0.43, 0.60, 0.048, 0.055, fOpt);
      /* Wide curved armrests */
      k.box(-0.29, 0.53, -0.03, 0.068, 0.036, 0.62, fOpt);
      k.box( 0.29, 0.53, -0.03, 0.068, 0.036, 0.62, fOpt);
      k.box(-0.28, 0.36,  0.24, 0.042, 0.17, 0.042, fOpt);
      k.box( 0.28, 0.36,  0.24, 0.042, 0.17, 0.042, fOpt);
      k.resetAt();
    }
    addRattanLoungeChair(-2.34, 0.38, 0.54);
    addRattanLoungeChair(-0.68, 1.42, -2.08);

    /* Carved Bluestone Courtyard Tea Table + Yixing Teapot, 2 Porcelain Cups, Open Book & Oil Lamp */
    var tbX = -1.50, tbZ = 0.88;
    k.prismSpire(tbX, 0.0, tbZ, 8, 0.24, 0.56, 0.01, { kind: KIND.stoneArch, depth: 0.90, tone: 0.48, ao: 0.86 });
    k.prismSpire(tbX, 0.56, tbZ, 12, 0.54, 0.075, 0.005, { kind: KIND.stoneArch, depth: 0.92, tone: 0.66, ao: 0.96 });
    var topY = 0.64;
    /* Yixing Purple-Clay Teapot (紫砂壶) */
    k.prismSpire(tbX - 0.12, topY, tbZ - 0.08, 10, 0.078, 0.085, 0.032, { kind: KIND.ceramic, depth: 0.95, tone: 0.16, ao: 0.95 });
    k.limb([tbX - 0.06, topY + 0.05, tbZ - 0.08], [tbX + 0.01, topY + 0.095, tbZ - 0.06], 0.016, 0.009, { kind: KIND.ceramic, depth: 0.95, tone: 0.16, ao: 0.95 });
    /* Two Celadon-White Porcelain Teacups filled with warm amber tea (ao < 0.68 marks liquid top) */
    k.prismSpire(tbX - 0.24, topY, tbZ + 0.08, 8, 0.038, 0.046, 0.0, { kind: KIND.ceramic, depth: 0.95, tone: 0.46, ao: 0.60 });
    k.prismSpire(tbX + 0.08, topY, tbZ + 0.16, 8, 0.038, 0.046, 0.0, { kind: KIND.ceramic, depth: 0.95, tone: 0.46, ao: 0.60 });
    /* Open Paperback Book resting on the stone table */
    k.at(tbX - 0.14, topY, tbZ + 0.24, 0.36, 0);
    k.box(-0.075, 0.0, 0, 0.145, 0.016, 0.20, { kind: KIND.ceramic, depth: 0.95, tone: 0.74, ao: 0.96 });
    k.box( 0.075, 0.0, 0, 0.145, 0.016, 0.20, { kind: KIND.ceramic, depth: 0.95, tone: 0.76, ao: 0.96 });
    k.resetAt();
    /* Brass & Glass Courtyard Oil Wind-Lamp (小风灯) */
    var olX = tbX + 0.16, olZ = tbZ - 0.14;
    k.prismSpire(olX, topY, olZ, 8, 0.062, 0.035, 0.01, { kind: KIND.timber, depth: 0.95, tone: 0.26, ao: 0.92 });
    k.prismSpire(olX, topY + 0.04, olZ, 8, 0.048, 0.13, 0.02, { kind: KIND.lantern, depth: 0.95, tone: 0.75, ao: 1.0 });
    k.box(olX, topY + 0.06, olZ, 0.036, 0.065, 0.036, { kind: KIND.lampGlow, depth: 0.05, tone: 0.89, ao: 1.0 });

    /* 5. OUTSIDE THE GATE: 莫愁路 · 郁金香路梧桐老街 (360° Walkable Tree-Lined Old Street, z: 7.25 .. 24) */
    /* North & South raised bluestone sidewalks + street curbs */
    k.box(0, 0.0, 8.05, 42.0, 0.08, 1.56, { kind: KIND.stoneArch, depth: 0.82, tone: 0.56, ao: 0.94 });
    k.box(0, 0.0, 13.95, 42.0, 0.08, 2.20, { kind: KIND.stoneArch, depth: 0.80, tone: 0.54, ao: 0.94 });

    /* Vintage Cast-Iron Mochou Road Streetlamp & Old Wooden Street Bench (x = 3.8..4.8, z = 13.45) */
    var slX = 3.72, slZ = 13.38;
    k.prismSpire(slX, 0.08, slZ, 8, 0.14, 0.42, 0.06, { kind: KIND.timber, depth: 0.85, tone: 0.14, ao: 0.88 });
    k.box(slX, 0.50, slZ, 0.085, 3.35, 0.085, { kind: KIND.timber, depth: 0.85, tone: 0.14, ao: 0.90 });
    k.limb([slX, 3.78, slZ], [slX, 4.06, slZ - 0.58], 0.042, 0.032, { kind: KIND.timber, depth: 0.85, tone: 0.14, ao: 0.90 });
    k.prismSpire(slX, 3.72, slZ - 0.58, 8, 0.18, 0.28, 0.08, { kind: KIND.lampGlow, depth: 0.08, tone: 0.76, ao: 1.0 });

    /* Street Bench under the Wutong & Streetlamp (facing North toward our courtyard gatehouse) */
    var bnX = 4.78, bnZ = 13.56;
    k.box(bnX - 0.62, 0.08, bnZ, 0.07, 0.38, 0.46, { kind: KIND.timber, depth: 0.85, tone: 0.20, ao: 0.86 });
    k.box(bnX + 0.62, 0.08, bnZ, 0.07, 0.38, 0.46, { kind: KIND.timber, depth: 0.85, tone: 0.20, ao: 0.86 });
    k.box(bnX, 0.45, bnZ - 0.02, 1.52, 0.05, 0.46, { kind: KIND.timber, depth: 0.86, tone: 0.52, ao: 0.94, bottom: true });
    k.box(bnX, 0.62, bnZ + 0.20, 1.52, 0.34, 0.045, { kind: KIND.timber, depth: 0.86, tone: 0.48, ao: 0.94, sz: 0.08, bottom: true });

    /* Avenue of Tall Nanjing French Wutong Street Trees forming an overhead leafy tunnel */
    var streetTrees = [
      [-11.2, 8.25, 1.38], [-5.35, 8.25, 1.44], [5.45, 8.25, 1.42], [11.4, 8.25, 1.36],
      [-8.6, 13.45, 1.46], [-1.65, 13.45, 1.40], [7.85, 13.45, 1.45]
    ];
    for (var stI = 0; stI < streetTrees.length; stI++) {
      var stT = streetTrees[stI];
      k.courtyardTree(stT[0], 0.08, stT[1], stT[2], rnd, 0.78);
    }

    /* 360° Surrounding Jiangnan & Republic-Era Neighborhood (closes all 4 directions seamlessly) */
    /* South side across Mochou/Tulip street (z: 15.1 .. 26.0) */
    k.box(-7.5, 0.08, 15.05, 13.2, 2.75, 0.32, cyWallOpt);
    k.box(-7.5, 2.83, 15.05, 13.5, 0.16, 0.58, copingOpt);
    k.box( 7.8, 0.08, 15.05, 13.6, 2.75, 0.32, cyWallOpt);
    k.box( 7.8, 2.83, 15.05, 13.9, 0.16, 0.58, copingOpt);
    for (var sh = -2; sh <= 2; sh++) {
      k.gableHouse(sh * 9.2 + (sh % 2) * 1.1, 0.0, 18.8 + Math.abs(sh) * 1.2, 7.6, 4.8 + (Math.abs(sh) % 2) * 1.4, 2.2, 5.8, 0, {
        depth: 0.66, tone: 0.46 + rnd() * 0.34
      });
    }
    /* Neighboring East & West courtyard compounds + curved lane end walls at x = ±16.8 */
    for (var ew = -1; ew <= 1; ew += 2) {
      k.gableHouse(ew * 14.2, 0.0, -3.5, 7.4, 4.5, 2.2, 6.2, ew * Math.PI * 0.5, { depth: 0.72, tone: 0.52 });
      k.gableHouse(ew * 14.6, 0.0,  4.2, 7.0, 4.1, 2.1, 5.8, 0, { depth: 0.74, tone: 0.48 });
      /* Angled lane bend wall closing the far street vista naturally */
      k.at(ew * 16.8, 0.0, 11.0, ew * 0.28, 0);
      k.box(0, 0, 0, 0.36, 3.1, 9.4, cyWallOpt);
      k.box(0, 3.1, 0, 0.64, 0.18, 9.6, copingOpt);
      k.resetAt();
      k.gableHouse(ew * 21.5, 0.0, 11.2, 7.8, 5.2, 2.3, 6.4, -ew * 0.22, { depth: 0.62, tone: 0.50 });
    }
    /* Real orthogonal Nanjing old-town lane grid fading seamlessly into distant city mist */
    var northRows = [
      { z: -13.2, xs: [-33.0, -24.0, -15.2, -6.4, 2.4, 11.2, 20.0, 29.0], ry: 0, hBase: 4.1, d: 0.62 },
      { z: -22.8, xs: [-37.5, -28.5, -19.5, -10.5, -1.5, 7.5, 16.5, 25.5, 34.5], ry: 0, hBase: 4.6, d: 0.48 },
      { z: -33.6, xs: [-42.0, -32.0, -22.0, -12.0, -2.0, 8.0, 18.0, 28.0, 38.0], ry: 0, hBase: 5.0, d: 0.34 },
      { z: -45.2, xs: [-46.0, -34.5, -23.0, -11.5, 0.0, 11.5, 23.0, 34.5, 46.0], ry: 0, hBase: 5.4, d: 0.22 }
    ];
    for (var nri = 0; nri < northRows.length; nri++) {
      var nRow = northRows[nri];
      for (var xi = 0; xi < nRow.xs.length; xi++) {
        var hxN = nRow.xs[xi];
        k.gableHouse(hxN, 0.0, nRow.z, 8.4 + ((xi + nri) % 2) * 0.8, nRow.hBase + ((xi * 3 + nri) % 3) * 0.65, 2.0, 6.2, nRow.ry, {
          depth: nRow.d, tone: 0.42 + ((xi * 7 + nri * 3) % 5) * 0.06
        });
      }
      /* Continuous low back-lane courtyard wall tying each inner row cleanly together */
      if (nri < 2) {
        k.box(-1.5, 0.0, nRow.z + 3.6, 76.0, 2.25, 0.30, cyWallOpt);
        k.box(-1.5, 2.25, nRow.z + 3.6, 76.2, 0.14, 0.46, copingOpt);
      }
    }
    /* Secondary east & west parallel alley rows extending outward to dissolve hard block edges */
    for (var sideS = -1; sideS <= 1; sideS += 2) {
      var sideCols = [23.4, 33.6];
      var sideZs = [-22.0, -13.0, -4.0, 4.4, 18.8, 28.0];
      for (var sci = 0; sci < sideCols.length; sci++) {
        var sxR = sideS * sideCols[sci];
        var dSide = sci === 0 ? 0.48 : 0.30;
        for (var szi = 0; szi < sideZs.length; szi++) {
          k.gableHouse(sxR, 0.0, sideZs[szi], 7.8 + (szi % 2) * 0.8, 4.1 + ((szi + sci) % 3) * 0.75, 2.0, 6.4, sideS * Math.PI * 0.5, {
            depth: dSide, tone: 0.42 + ((szi + sci) % 3) * 0.06
          });
        }
      }
    }
    /* Gentle warm alley wall lanterns along Mochou Road & the back lane for lived-in neighborhood warmth */
    var laneLanterns = [
      [-8.6, 2.28, 14.82],
      [ 9.2, 2.28, 14.82],
      [-10.8, 2.18, -9.42],
      [ 9.8, 2.18, -9.42]
    ];
    for (var lli = 0; lli < laneLanterns.length; lli++) {
      var ll = laneLanterns[lli];
      k.box(ll[0], ll[1] + 0.16, ll[2], 0.08, 0.06, 0.18, { kind: KIND.timber, depth: 0.76, tone: 0.24, ao: 0.88 });
      k.box(ll[0], ll[1], ll[2] + (ll[2] > 0 ? -0.06 : 0.06), 0.18, 0.24, 0.18, { kind: KIND.lampGlow, depth: 0.16, tone: 0.58, ao: 1.0, bottom: true });
    }

    /* 6. TRANSLUCENT TAIL: RISING WARM TEA STEAM WISPS ABOVE TEAPOT & PORCELAIN CUPS */
    k.transMode = true;
    var steamSpots = [
      [tbX - 0.24, topY + 0.05, tbZ + 0.08, 0.11, 0.26, 0.17],
      [tbX + 0.08, topY + 0.05, tbZ + 0.16, 0.11, 0.25, 0.53],
      [tbX + 0.01, topY + 0.10, tbZ - 0.06, 0.09, 0.22, 0.81]
    ];
    for (var ss = 0; ss < steamSpots.length; ss++) {
      var sp0 = steamSpots[ss];
      var sw = sp0[3] * 0.5, sh2 = sp0[4], stOpt = { kind: KIND.teaSteam, depth: 1.0, tone: sp0[5], ao: 0.92 };
      k.quad([sp0[0] - sw, sp0[1], sp0[2]], [sp0[0] + sw, sp0[1], sp0[2]],
             [sp0[0] + sw * 1.35, sp0[1] + sh2, sp0[2]], [sp0[0] - sw * 1.35, sp0[1] + sh2, sp0[2]],
             stOpt, [0, 0, 1, 0, 1, 1, 0, 1]);
      k.quad([sp0[0], sp0[1], sp0[2] - sw], [sp0[0], sp0[1], sp0[2] + sw],
             [sp0[0], sp0[1] + sh2, sp0[2] + sw * 1.35], [sp0[0], sp0[1] + sh2, sp0[2] - sw * 1.35],
             stOpt, [0, 0, 1, 0, 1, 1, 0, 1]);
    }
    k.transMode = false;

    /* 7. LIVING SPATIAL ANCHORS (For Daily Rituals & Spatialized Novel Memories) */
    var anchors = [
      {
        id: "rattan_chair",
        pos: [-2.30, 0.88, 0.40],
        title: "梧桐树下 · 藤编躺椅",
        reach: 3.6,
        keywords: "院|藤|椅|树|梧桐|茶|阳光|月光|夏|风|安静",
        fallback: "梧桐叶影落在藤椅扶手上。茶还温着，风从院墙外慢慢吹进来。"
      },
      {
        id: "tea_lamp",
        pos: [olX, topY + 0.24, olZ],
        title: "青石茶几 · 风灯与热茶",
        reach: 3.2,
        keywords: "茶|灯|烟|杯|夜|桌|酒|温暖",
        fallback: "紫砂壶口的白雾散进风里，玻璃罩里的灯芯轻轻跳了一下。"
      },
      {
        id: "study_guitar",
        pos: [2.15, 1.48, -4.55],
        title: "美人靠木廊 · 书房窗与吉他",
        reach: 3.8,
        keywords: "窗|吉他|歌|琴|屋|台灯|书|郁金香|爸爸",
        fallback: "屋里的台灯隔着木格窗亮着，廊角那把旧木吉他还留着黄昏的余温。"
      },
      {
        id: "courtyard_gate",
        pos: [0.0, 1.36, 7.12],
        title: "郁金香路 17 号 · 小院木门",
        reach: 3.6,
        keywords: "门|钥匙|巷|回来|离开|转身|院门|站在",
        fallback: "老木门轴轻响了一声。门里是安静的院子，门外是长满梧桐的街。"
      },
      {
        id: "street_bench",
        pos: [bnX, 0.96, bnZ - 0.10],
        title: "门外老街 · 莫愁路长椅",
        reach: 4.2,
        keywords: "莫愁|街|路灯|黄昏|背影|南京|车|夕阳|晚风",
        fallback: "坐在街对面的梧桐树下回望，自家门楼的暖灯在暮色里格外安静。"
      },
      {
        id: "wall_xiaoai",
        pos: [4.26, 3.38, 6.96],
        title: "东侧南墙头 · 肖艾与墙头杂草",
        reach: 10.5,
        keywords: "院墙|墙上|杂草|花花草草|花草|种花|多肉|瓦盆|郁金香|肖艾|照片",
        fallback: "院墙压顶的砖缝里长着一撮倔强的小草。风从梧桐梢头吹过，她坐在墙头上晃着脚尖，笑着望向院子里的阳光。"
      }
    ];

    return {
      kit: k,
      walkable: true,
      anchors: anchors,
      bambooPivots: bambooPivots,
      lanternPivot: lanternPivot,
      cityKind: 2
    };
  }

  function buildOtherCity3D(cityId) {
    var k = new Kit(false);
    var rnd = mulberry32(cityId.charCodeAt(0) * 977 + cityId.charCodeAt(1) * 31);
    var lanternPivot = null, bambooPivots = [], cityKind = 2;

    if (cityId === "suzhou") {
      cityKind = 3;
      k.mountainRange(-345, 720, 105, -14, 28, 3130, 0.25);
      /* Luminous shallow-aqua / twilight-indigo moat water plane */
      k.quad([-420, 1.5, 28], [420, 1.5, 28], [460, 1.5, -360], [-460, 1.5, -360], { kind: KIND.water, depth: 0.5, tone: 0.5, ao: 1.0 });
      /* Foreground stone canal parapet (glides cleanly past lens on ascent via bone 9) */
      k.bone = 9;
      k.box(0, 1.2, 27.0, 38, 8.35, 0.75, { kind: KIND.stoneArch, depth: 1.0, tone: 0.56, ao: 0.88 });
      k.bone = 0;

      /* Grounded stone embankment quay terrace & ancient moat gatehouse */
      k.box(0, 1.1, -112, 250, 1.35, 132, { kind: KIND.stoneArch, depth: 0.52, tone: 0.52, ao: 0.88 });
      k.box(0, 2.4, -48, 224, 5.2, 3.6, { kind: KIND.stoneArch, depth: 0.58, tone: 0.48, ao: 0.84 });
      k.gableHouse(0, 7.6, -48, 15.5, 3.8, 3.0, 7.6, 0, { depth: 0.58, tone: 0.55 });
      /* Willow stone islet & causeway pier connected by a symmetrical Jiangnan single-arch stone bridge */
      k.box(-53.5, 1.1, -32, 13.5, 1.45, 11.5, { kind: KIND.stoneArch, depth: 0.66, tone: 0.56, ao: 0.90 });
      k.courtyardTree(-55.0, 2.5, -32.5, 1.05, rnd, 0.66);
      k.box(-24.5, 1.1, -39, 7.5, 1.45, 18.0, { kind: KIND.stoneArch, depth: 0.64, tone: 0.56, ao: 0.90 });
      k.arcBlock(-39.0, -7.8, -32, 13.6, 15.0, -2.1, 2.1, -0.88, 0.88, 18, { kind: KIND.stoneArch, depth: 0.66, tone: 0.64, ao: 0.94 }, true);

      for (var i = 0; i < 38; i++) {
        var row = Math.floor(i / 13);
        var colIdx = i % 13;
        var hx = (colIdx / 12 - 0.5) * 188 + (row % 2) * 5.5 + (rnd() - 0.5) * 3.2;
        if (Math.abs(hx) < 12 && row === 0) continue;
        var hz = -59 - row * 24 - (rnd() - 0.5) * 5.0;
        k.gableHouse(hx, 2.45, hz, 6.2 + rnd() * 3.4, 3.4 + rnd() * 2.4, 2.0 + rnd() * 0.7, 5.2, (rnd() - 0.5) * 0.14, {
          depth: 0.48 - row * 0.1,
          tone: 0.42 + rnd() * 0.45
        });
        if (i % 2 === 0) {
          k.box(hx, 4.1, -45.6, 0.52, 0.72, 0.52, { kind: KIND.lampGlow, depth: rnd() * 0.45, tone: (i % 3 === 0) ? 0.92 : 0.45, ao: 1.0 });
        }
      }
      for (var sw = -3; sw <= 3; sw++) {
        if (sw === 0) continue;
        k.courtyardTree(sw * 24 + (rnd() - 0.5) * 4, 2.4, -44.2, 0.95 + rnd() * 0.2, rnd, 0.58);
      }
    } else if (cityId === "xitang") {
      cityKind = 4;
      k.mountainRange(-345, 680, 95, -14, 20, 3094, 0.3);
      k.quad([-380, 2.0, 28], [380, 2.0, 28], [420, 2.0, -340], [-420, 2.0, -340], { kind: KIND.water, depth: 0.5, tone: 0.5, ao: 1.0 });

      /* Covered corridor roof overhang ("烟雨长廊", complete pitched roof canopy sealing top-left viewport) */
      k.bone = 8;
      var xtL = -26.5, xtR = 2.6, xtY = 22.35;
      k.quad([xtL, xtY + 0.38, 24.9], [xtR, xtY + 0.38, 24.9], [xtR - 1.0, xtY + 7.0, 36.5], [xtL, xtY + 7.0, 36.5],
        { kind: KIND.roofTile, depth: 1.0, tone: 0.42, ao: 0.92 }, [0, 0, 24, 0, 24, 8, 0, 8]);
      k.quad([xtR, xtY + 0.20, 25.0], [xtL, xtY + 0.20, 25.0], [xtL, xtY + 6.75, 36.5], [xtR - 1.0, xtY + 6.75, 36.5],
        { kind: KIND.timber, depth: 1.0, tone: 0.28, ao: 0.56 }, [0, 0, 24, 0, 24, 8, 0, 8]);
      k.box((xtL + xtR) * 0.5, xtY - 0.18, 25.95, xtR - xtL, 0.42, 0.65, { kind: KIND.timber, depth: 1.0, tone: 0.36, ao: 0.80, bottom: true });
      k.box(-10.5, 8.0, 26.2, 0.48, 14.3, 0.48, { kind: KIND.timber, depth: 1.0, tone: 0.38, ao: 0.85 });
      k.bone = 9;
      k.box(-8.5, 1.4, 26.8, 28, 6.8, 0.8, { kind: KIND.stoneArch, depth: 1.0, tone: 0.52, ao: 0.86 });
      k.bone = 0;

      lanternPivot = { bone: 1, x: -1.8, y: xtY - 0.15, z: 25.95, bodyY: 19.6 };
      k.bone = 1;
      k.box(-1.8, 20.6, 26.0, 0.04, 1.6, 0.04, { kind: KIND.timber, depth: 1.0, tone: 0.5, ao: 0.9 });
      k.box(-1.8, 19.2, 26.0, 0.82, 1.4, 0.82, { kind: KIND.lantern, depth: 1.0, tone: 0.5, ao: 1.0, bottom: true });
      k.bone = 0;

      /* Grounded stone canal quays, river landing steps ("河埠头") & covered verandas on both banks */
      for (var bank = -1; bank <= 1; bank += 2) {
        k.box(bank * 62, 1.2, -92, 98, 1.45, 204, { kind: KIND.stoneArch, depth: 0.55, tone: 0.52, ao: 0.88 });
        /* Covered veranda roof & grounded pillars along the water's edge */
        k.box(bank * 14.4, 5.55, -86, 2.8, 0.28, 168, { kind: KIND.roofTile, depth: 0.58, tone: 0.42, ao: 0.92, bottom: true });
        for (var pIdx = 0; pIdx < 16; pIdx++) {
          var pz = -8 - pIdx * 10.5;
          k.box(bank * 13.3, 2.6, pz, 0.24, 3.0, 0.24, { kind: KIND.timber, depth: 0.58, tone: 0.36, ao: 0.82 });
        }
        for (var j = 0; j < 15; j++) {
          var zz = -10 - j * 11.2;
          var xx = bank * (19.2 + (j % 2) * 1.4);
          k.gableHouse(xx, 2.62, zz, 6.6, 4.2 + (j % 3) * 0.85, 2.25, 5.8, bank * Math.PI * 0.5, {
            depth: clamp(0.65 - j * 0.03, 0.2, 0.7),
            tone: 0.45 + rnd() * 0.42
          });
          k.box(bank * 13.5, 4.65, zz, 0.40, 0.56, 0.40, { kind: KIND.lampGlow, depth: rnd() * 0.55, tone: 0.42, ao: 1.0 });
        }
      }
      /* Single-arch Jiangnan stone bridge seated solidly on both canal quay abutments */
      k.box(-13.8, 1.5, -46, 4.0, 2.4, 6.8, { kind: KIND.stoneArch, depth: 0.65, tone: 0.56, ao: 0.9 });
      k.box(13.8,  1.5, -46, 4.0, 2.4, 6.8, { kind: KIND.stoneArch, depth: 0.65, tone: 0.56, ao: 0.9 });
      k.arcBlock(0, -9.2, -46, 15.8, 17.6, -2.8, 2.8, -0.88, 0.88, 20, { kind: KIND.stoneArch, depth: 0.65, tone: 0.64, ao: 0.94 }, true);
      k.courtyardTree(-25, 2.6, -24, 1.05, rnd, 0.62);
      k.courtyardTree(26, 2.6, -58, 1.10, rnd, 0.48);
    } else if (cityId === "nanjing") {
      return buildNanjingWalkable3D();
    } else if (cityId === "xuzhou") {
      cityKind = 5;
      k.mountainRange(-345, 720, 100, -13, 28, 3426, 0.3);
      k.quad([-440, 1.5, 28], [440, 1.5, 28], [480, 1.5, -430], [-480, 1.5, -430], { kind: KIND.mirrorGround, depth: 0.72, tone: 0.80, ao: 0.94 });
      /* Receding railway embankment, sleepers & two gleaming steel rails */
      k.box(2.0, 1.5, -95, 8.2, 1.05, 244, { kind: KIND.stoneArch, depth: 0.7, tone: 0.42, ao: 0.82 });
      k.box(0.5, 2.58, -95, 0.16, 0.18, 244, { kind: KIND.stoneArch, depth: 0.8, tone: 0.96, ao: 1.0 });
      k.box(3.5, 2.58, -95, 0.16, 0.18, 244, { kind: KIND.stoneArch, depth: 0.8, tone: 0.96, ao: 1.0 });
      for (var sl = 0; sl < 56; sl++) {
        k.box(2.0, 2.48, 22 - sl * 4.1, 4.6, 0.10, 0.42, { kind: KIND.timber, depth: 0.75, tone: 0.32, ao: 0.75 });
      }
      /* Low weathered stone platform beside the tracks */
      k.box(-9.2, 1.5, -36, 7.2, 0.85, 84, { kind: KIND.stoneArch, depth: 0.72, tone: 0.56, ao: 0.88 });
      /* Old City West: Two weathered kerosene streetlamps glowing in the mist */
      var lampSpots = [[-5.0, 12.0], [-6.0, -16.0]];
      for (var kl = 0; kl < 2; kl++) {
        var kx = lampSpots[kl][0], kz = lampSpots[kl][1];
        k.box(kx, 1.5, kz, 0.26, 8.6, 0.26, { kind: KIND.timber, depth: 0.9, tone: 0.34, ao: 0.85 });
        k.box(kx + 0.55, 9.9, kz, 1.3, 0.18, 0.22, { kind: KIND.timber, depth: 0.9, tone: 0.34, ao: 0.85 });
        k.box(kx + 1.05, 9.15, kz, 0.52, 0.72, 0.52, { kind: KIND.lampGlow, depth: 0.05, tone: 0.95, ao: 1.0, bottom: true });
      }
      lanternPivot = { bone: 0, x: -3.95, y: 9.4, z: 12.0, bodyY: 9.4, fixed: true };
      /* Distant gliding night train light ribbon (bone 7) */
      k.bone = 7;
      for (var car = 0; car < 7; car++) {
        k.box(-18 + car * 5.2, 4.2, -138, 4.2, 0.85, 1.2, { kind: KIND.lampGlow, depth: 0.2, tone: 0.65, ao: 1.0 });
      }
      k.bone = 0;
      for (var xSide2 = -1; xSide2 <= 1; xSide2 += 2) {
        for (var xr = 0; xr < 5; xr++) {
          for (var xc = 0; xc < 3; xc++) {
            var bx2 = xSide2 * (21 + xc * 18 + (xr % 2) * 3);
            var bz2 = -8 - xr * 24 - (xc % 2) * 5;
            k.gableHouse(bx2, 1.5, bz2, 6.8 + (xc % 2) * 1.8, 3.8 + ((xr + xc) % 2) * 2.0, 1.75, 5.6, 0, {
              depth: clamp(0.68 - xr * 0.11, 0.22, 0.72),
              tone: 0.38 + rnd() * 0.42
            });
          }
          k.courtyardTree(xSide2 * 14.8, 1.5, -10 - xr * 25, 0.98 + rnd() * 0.18, rnd, 0.64 - xr * 0.08);
        }
      }
    } else {
      /* Qingdao: Dreamcore coastal bay, seawall promenade, smooth rocky headland & stepped hillside villas */
      cityKind = 6;
      k.mountainRange(-370, 760, 115, -14, 40, 3607, 0.25);
      k.quad([-440, 1.2, 28], [440, 1.2, 28], [480, 1.2, -440], [-480, 1.2, -440], { kind: KIND.water, depth: 0.5, tone: 0.5, ao: 1.0 });
      k.bone = 9;
      k.box(0, 1.2, 26.8, 38, 8.25, 0.75, { kind: KIND.stoneArch, depth: 1.0, tone: 0.56, ao: 0.88 });
      k.bone = 0;
      /* Organic multi-segment curving coastal headland & hillside promenade terraces */
      var capeSegs = 16;
      for (var cs = 0; cs < capeSegs; cs++) {
        var u0 = cs / capeSegs, u1 = (cs + 1) / capeSegs;
        var a0 = u0 * 1.48, a1 = u1 * 1.48;
        var x0 = -28 - (1 - Math.cos(a0)) * 185, z0 = -78 - Math.sin(a0) * 145;
        var x1 = -28 - (1 - Math.cos(a1)) * 185, z1 = -78 - Math.sin(a1) * 145;
        var back0 = 18 + u0 * 68, back1 = 18 + u1 * 68;
        k.quad([x1, 1.25, z1], [x0, 1.25, z0], [x0 - back0 * 0.68, 3.6 + u0 * 8.5, z0 - back0], [x1 - back1 * 0.68, 3.6 + u1 * 8.5, z1 - back1], {
          kind: KIND.stoneArch,
          depth: 0.55 - u0 * 0.25,
          tone: 0.48 + (cs % 2) * 0.06,
          ao: 0.88
        });
      }
      k.prismSpire(-28, 1.1, -80, 10, 8.2, 2.4, 0.8, { kind: KIND.stoneArch, depth: 0.55, tone: 0.52, ao: 0.92 });
      k.prismSpire(-28, 3.0, -79, 10, 2.2, 12.4, 2.6, { kind: KIND.stoneArch, depth: 0.55, tone: 0.92, ao: 0.98 });
      k.box(-28, 15.0, -79, 1.5, 1.4, 1.5, { kind: KIND.lampGlow, depth: 0.02, tone: 0.96, ao: 1.0 });
      var qPlaced = [];
      for (var q = 0; q < 34; q++) {
        var uQ = (q + 0.5) / 34;
        var ang = 0.14 + uQ * 1.26;
        var tier = q % 3;
        var baseX = -28 - (1 - Math.cos(ang)) * 185;
        var baseZ = -78 - Math.sin(ang) * 145;
        var backOff = 11 + tier * 15 + rnd() * 5;
        var qx = baseX - backOff * 0.65;
        var qz = baseZ - backOff;
        var qHit = false;
        for (var qi = 0; qi < qPlaced.length; qi++) {
          if (Math.hypot(qx - qPlaced[qi][0], qz - qPlaced[qi][1]) < 9.6) { qHit = true; break; }
        }
        if (qHit) continue;
        qPlaced.push([qx, qz]);
        var qy = 2.0 + uQ * 4.5 + tier * 1.8;
        if (q % 3 === 2) {
          var qh = 6.8 + rnd() * 6.2;
          k.box(qx, qy, qz, 5.2, qh, 5.2, { kind: KIND.wall, depth: 0.42, tone: 0.48 + rnd() * 0.42, ao: 0.88 });
        } else {
          k.gableHouse(qx, qy, qz, 6.2 + rnd() * 2.0, 4.0 + rnd() * 1.8, 2.2, 5.4, ang * 0.5, {
            depth: 0.44, tone: 0.52 + rnd() * 0.4
          });
        }
        if (q % 2 === 0) {
          k.box(qx, qy + 3.4, qz + 2.8, 0.58, 0.58, 0.58, { kind: KIND.lampGlow, depth: rnd() * 0.55, tone: 0.52, ao: 1.0 });
        }
      }
    }

    return { kit: k, bambooPivots: bambooPivots, lanternPivot: lanternPivot, cityKind: cityKind };
  }

  /* -------------------------------------------------------------------------
     4. h = 1 CARTOGRAPHIC SURVEY TEXTURE + 3D BEACONS & BEZIER LIGHT TUBES
     ------------------------------------------------------------------------- */
  function buildSurveyTextureCanvas(cities, roadEdges) {
    var N = 2048;
    var cv = document.createElement("canvas");
    cv.width = cv.height = N;
    var g = cv.getContext("2d");
    g.fillStyle = "#000";
    g.fillRect(0, 0, N, N);

    function toPx(lon, lat) {
      var xz = geoToWorldXZ(lon, lat);
      return [
        (xz[0] / 1040 + 0.5) * N,
        (xz[1] / 760 + 0.5) * N
      ];
    }

    /* Blue channel = East China Sea / Yellow Sea / Bohai coastline */
    var coast = [
      [124.5, 40.2], [121.3, 38.9], [122.1, 39.8], [119.5, 40.0], [117.7, 39.0],
      [118.9, 37.8], [120.8, 37.8], [122.7, 37.4], [120.38, 36.07], [119.3, 35.1],
      [120.9, 33.2], [121.9, 31.5], [121.2, 30.6], [122.1, 29.9], [121.5, 28.4],
      [119.8, 26.1], [118.2, 24.4], [116.5, 23.2], [114.2, 22.3], [138.0, 22.0], [138.0, 41.0]
    ];
    g.globalCompositeOperation = "lighter";
    g.fillStyle = "rgb(0, 0, 255)";
    g.beginPath();
    coast.forEach(function (pt, idx) {
      var p = toPx(pt[0], pt[1]);
      if (idx === 0) g.moveTo(p[0], p[1]);
      else g.lineTo(p[0], p[1]);
    });
    g.closePath();
    g.fill();

    /* Red channel = fine cartographic graticules, Yangtze/Yellow rivers & guilloche dials */
    g.strokeStyle = "rgba(255, 0, 0, 0.24)";
    g.lineWidth = 1.2;
    for (var lon = 90; lon <= 134; lon += 2) {
      var pA = toPx(lon, 41), pB = toPx(lon, 22);
      g.beginPath(); g.moveTo(pA[0], pA[1]); g.lineTo(pB[0], pB[1]); g.stroke();
    }
    for (var lat = 24; lat <= 40; lat += 2) {
      var lA = toPx(88, lat), lB = toPx(134, lat);
      g.beginPath(); g.moveTo(lA[0], lA[1]); g.lineTo(lB[0], lB[1]); g.stroke();
    }

    /* Yangtze River delicate survey trace passing Lijiang -> Nanjing -> Suzhou */
    var yangtze = [
      [99.6, 27.2], [100.3, 26.9], [101.8, 26.6], [104.6, 28.7], [106.5, 29.6],
      [111.3, 30.7], [114.3, 30.6], [117.0, 30.5], [118.8, 32.1], [120.4, 31.9], [121.8, 31.5]
    ];
    g.strokeStyle = "rgba(255, 0, 0, 0.42)";
    g.lineWidth = 1.8;
    g.beginPath();
    yangtze.forEach(function (pt, idx) {
      var p = toPx(pt[0], pt[1]);
      if (idx === 0) g.moveTo(p[0], p[1]);
      else g.lineTo(p[0], p[1]);
    });
    g.stroke();

    /* rune-sight wheel.ts style concentric ticks & guilloche around each of the 6 cities */
    var cityMap = {};
    cities.forEach(function (c) {
      cityMap[c.id] = c;
      var cp = toPx(c.lon, c.lat);
      var R = c.id === "lijiang" ? 72 : 44;
      g.strokeStyle = "rgba(255, 0, 0, 0.78)";
      g.lineWidth = 1.6;
      g.beginPath(); g.arc(cp[0], cp[1], R, 0, TAU); g.stroke();
      g.strokeStyle = "rgba(255, 0, 0, 0.42)";
      g.lineWidth = 1.0;
      g.beginPath(); g.arc(cp[0], cp[1], R * 0.66, 0, TAU); g.stroke();

      /* Degree ticks */
      var ticks = c.id === "lijiang" ? 48 : 32;
      for (var t = 0; t < ticks; t++) {
        var a = (t / ticks) * TAU;
        var len = (t % 4 === 0) ? 9 : 4.5;
        g.beginPath();
        g.moveTo(cp[0] + Math.cos(a) * R, cp[1] + Math.sin(a) * R);
        g.lineTo(cp[0] + Math.cos(a) * (R + len), cp[1] + Math.sin(a) * (R + len));
        g.stroke();
      }
    });

    /* Green channel = luminous Literary Road ground traces */
    g.strokeStyle = "rgba(0, 255, 0, 0.75)";
    g.lineWidth = 2.6;
    roadEdges.forEach(function (pair) {
      var a = cityMap[pair[0]], b = cityMap[pair[1]];
      if (!a || !b) return;
      var pa = toPx(a.lon, a.lat), pb = toPx(b.lon, b.lat);
      var mx = (pa[0] + pb[0]) * 0.5, my = (pa[1] + pb[1]) * 0.5 - 24;
      g.beginPath();
      g.moveTo(pa[0], pa[1]);
      g.quadraticCurveTo(mx, my, pb[0], pb[1]);
      g.stroke();
    });

    return cv;
  }

  function buildRoadBeaconsKit(cities, roadEdges) {
    var k = new Kit(true);
    var cityMap = {};
    cities.forEach(function (c, idx) {
      cityMap[c.id] = c;
      var xz = geoToWorldXZ(c.lon, c.lat);
      var y0 = -185;
      var h = c.id === "lijiang" ? 24 : 17;
      k.prismSpire(xz[0], y0, xz[1], 6, 4.2, h * 0.68, h * 0.45, {
        kind: KIND.lampGlow,
        depth: 0.02,
        tone: 0.35 + (idx % 3) * 0.22,
        ao: 1.0
      });
      /* Rotating outer astrolabe ring on bone 8 + idx */
      k.bone = 8 + (idx % 6);
      k.arcBlock(xz[0], y0 + 1.2, xz[1], 11.5, 13.2, -0.5, 0.5, 0, TAU, 28, {
        kind: KIND.stoneArch,
        depth: 0.2,
        tone: 0.92,
        ao: 1.0
      }, false);
      k.bone = 0;
    });

    /* 3D Arched Bezier light threads connecting the 6 literary cities */
    roadEdges.forEach(function (pair) {
      var a = cityMap[pair[0]], b = cityMap[pair[1]];
      if (!a || !b) return;
      var p0 = geoToWorldXZ(a.lon, a.lat);
      var p2 = geoToWorldXZ(b.lon, b.lat);
      var dist = Math.hypot(p2[0] - p0[0], p2[1] - p0[1]);
      var archH = 14 + dist * 0.095;
      var segs = 26;
      for (var s = 0; s < segs; s++) {
        var u0 = s / segs, u1 = (s + 1) / segs;
        var x0 = lerp(p0[0], p2[0], u0), z0 = lerp(p0[1], p2[1], u0), y0 = -181 + Math.sin(u0 * Math.PI) * archH;
        var x1 = lerp(p0[0], p2[0], u1), z1 = lerp(p0[1], p2[1], u1), y1 = -181 + Math.sin(u1 * Math.PI) * archH;
        var w = 0.55;
        k.quad([x0, y0, z0 - w], [x1, y1, z1 - w], [x1, y1 + 0.7, z1 + w], [x0, y0 + 0.7, z0 + w], {
          kind: KIND.lampGlow,
          depth: 0.05,
          tone: 0.65,
          ao: 1.0
        }, null, false);
      }
    });

    return k;
  }

  /* -------------------------------------------------------------------------
     5. h = 2 SILENT CRYSTALLINE SKY CITY ("一座晶莹剔透却总是沉默的城市")
     ------------------------------------------------------------------------- */
  var CITADEL_CENTER = [0, 458, -110];

  function addInvertedIsland(stoneKit, glassKit, rnd, cx, cy, cz, radius, depthScale, spireCount) {
    var sides = 11;
    var prof = [[0, 0.92], [-0.09, 1.05], [-0.32, 0.84], [-0.70, 0.54], [-1.14, 0.32], [-1.68, 0.07]];
    var wob = [];
    for (var w = 0; w < sides; w++) wob.push(0.76 + rnd() * 0.44);
    var tipX = (rnd() - 0.5) * 0.28, tipZ = (rnd() - 0.5) * 0.28;

    var rings = prof.map(function (pr, j) {
      var yr = pr[0], rr = pr[1];
      var pts = [];
      for (var i = 0; i < sides; i++) {
        var a = ((i + (j % 2) * 0.32) / sides) * TAU;
        var e = radius * rr * (wob[i] * 0.82 + 0.18 + (rnd() - 0.5) * 0.16);
        var d = -yr / 1.68;
        pts.push([
          cx + Math.cos(a) * e + tipX * d * radius,
          cy + yr * radius * depthScale,
          cz + Math.sin(a) * e * 0.88 + tipZ * d * radius
        ]);
      }
      return pts;
    });

    /* Faceted stone + occasional crystal mirror facets on island underbelly */
    for (var j = 0; j < rings.length - 1; j++) {
      for (var i = 0; i < sides; i++) {
        var e2 = (i + 1) % sides;
        var isCrystalFacet = j >= 1 && rnd() < 0.28;
        var targetKit = isCrystalFacet ? glassKit : stoneKit;
        targetKit.quad(rings[j][i], rings[j][e2], rings[j + 1][e2], rings[j + 1][i], {
          kind: isCrystalFacet ? KIND.citadelGlass : KIND.citadelStone,
          depth: 0.5,
          tone: 0.22 + rnd() * 0.62,
          ao: 0.92 - j * 0.06
        });
      }
    }

    /* Flat terraced island top deck */
    for (var t = 0; t < sides; t++) {
      var te = (t + 1) % sides;
      stoneKit.tri(rings[0][te], rings[0][t], [cx, cy + 0.4, cz], {
        kind: KIND.citadelStone,
        depth: 0.5,
        tone: 0.45 + rnd() * 0.3,
        ao: 1.0
      });
    }

    /* Refractive crystalline citadel towers rising silently from the island */
    for (var s = 0; s < spireCount; s++) {
      var isMain = (s === 0 && radius > 30);
      var ang = isMain ? 0 : (s / Math.max(1, spireCount - 1)) * TAU + rnd() * 0.35;
      var dist = isMain ? 0 : Math.pow(rnd(), 0.62) * radius * 0.66;
      var sx = cx + Math.cos(ang) * dist;
      var sz = cz + Math.sin(ang) * dist * 0.86;
      var rSpire = isMain ? 7.8 : (1.8 + rnd() * 3.4) * (radius / 42);
      var hBody = isMain ? 48.0 : (11.0 + Math.pow(rnd(), 1.4) * 32.0) * (radius / 42);
      var hCrown = isMain ? 22.0 : (5.0 + rnd() * 11.0) * (radius / 42);
      var nSides = isMain ? 8 : (s % 2 === 0 ? 6 : 4);

      glassKit.prismSpire(sx, cy + 0.2, sz, nSides, rSpire, hBody, hCrown, {
        kind: KIND.citadelGlass,
        tone: 0.15 + rnd() * 0.78,
        ao: 1.0
      });

      /* Stepped crystal buttresses on main & larger spires */
      if (isMain || hBody > 22) {
        for (var b = 0; b < 4; b++) {
          var ba = (b / 4) * TAU + 0.39;
          glassKit.prismSpire(
            sx + Math.cos(ba) * rSpire * 1.15,
            cy + 0.2,
            sz + Math.sin(ba) * rSpire * 1.15,
            4,
            rSpire * 0.42,
            hBody * 0.58,
            hCrown * 0.45,
            { kind: KIND.citadelGlass, tone: 0.3 + b * 0.15, ao: 0.95 }
          );
        }
      }
    }
  }

  function buildSkyCity3D() {
    var stoneKit = new Kit(true);
    var glassKit = new Kit(true);
    var rnd = mulberry32(30869);
    var cx = CITADEL_CENTER[0], cy = CITADEL_CENTER[1], cz = CITADEL_CENTER[2];

    /* 1. Central monumental floating crystal citadel */
    addInvertedIsland(stoneKit, glassKit, rnd, cx, cy, cz, 44, 0.72, 24);

    /* 2. Six satellite floating islands encircling the silent citadel */
    var satDefs = [
      [-68, 8, -18, 14, 5],
      [72, 12, -24, 15, 6],
      [-52, -14, 34, 11, 4],
      [56, -10, 30, 12, 4],
      [-86, 22, -56, 12, 4],
      [88, 18, -52, 13, 5]
    ];
    satDefs.forEach(function (sd) {
      addInvertedIsland(stoneKit, glassKit, rnd, cx + sd[0], cy + sd[1], cz + sd[2], sd[3], 0.82, sd[4]);
    });

    /* 3. Two slow counter-rotating broken outer guardian rings (bones 14 & 15) */
    var ringDefs = [
      { bone: 14, r0: 96, r1: 103, z0: -2.4, z1: 2.4, n: 28, gap: 0.18 },
      { bone: 15, r0: 122, r1: 131, z0: -3.5, z1: 3.5, n: 36, gap: 0.24 }
    ];
    ringDefs.forEach(function (rd) {
      stoneKit.bone = rd.bone;
      var step = TAU / rd.n;
      for (var i = 0; i < rd.n; i++) {
        if (rnd() < rd.gap) continue;
        var a0 = i * step + 0.014, a1 = (i + 1) * step - 0.014;
        stoneKit.arcBlock(cx, cy + 6, cz, rd.r0, rd.r1, rd.z0, rd.z1, a0, a1, 2, {
          kind: KIND.citadelStone,
          tone: 0.25 + rnd() * 0.55,
          ao: 0.92
        }, false);
        if (rnd() < 0.36) {
          stoneKit.arcBlock(cx, cy + 6, cz, rd.r0 - 0.8, rd.r0 - 0.2, -0.5, 0.5, a0 + 0.02, a1 - 0.02, 1, {
            kind: KIND.citadelRune,
            tone: rnd(),
            ao: 1.0
          }, false);
        }
      }
      stoneKit.bone = 0;
    });

    return { stoneKit: stoneKit, glassKit: glassKit };
  }

  /* -------------------------------------------------------------------------
     6. WEBGL2 ENGINE INITIALIZATION & MULTI-PASS RENDER PIPELINE
     ------------------------------------------------------------------------- */
  function createEngine(canvas, cities, roadEdges) {
    var gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false
    });
    if (!gl) return null;

    var Sh = window.NorthShaders;
    if (!Sh) return null;

    var hasFloatFBO = !!gl.getExtension("EXT_color_buffer_float");
    gl.getExtension("OES_texture_float_linear");

    function compileShader(type, src) {
      var s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error("[North3D shader error]", gl.getShaderInfoLog(s), src);
        gl.deleteShader(s);
        return null;
      }
      return s;
    }

    function createProgram(vsSrc, fsSrc) {
      var vs = compileShader(gl.VERTEX_SHADER, vsSrc);
      var fs = compileShader(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      var p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        console.error("[North3D link error]", gl.getProgramInfoLog(p));
        return null;
      }
      var uniforms = {};
      var count = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (var i = 0; i < count; i++) {
        var info = gl.getActiveUniform(p, i);
        if (!info) continue;
        var name = info.name.replace(/\[0\]$/, "");
        uniforms[name] = gl.getUniformLocation(p, info.name);
        if (name !== info.name) uniforms[info.name] = uniforms[name];
      }
      return { prog: p, u: uniforms };
    }

    var progs = {
      sky:       createProgram(Sh.SKY_V, Sh.SKY_F),
      shadow:    createProgram(Sh.SHADOW_V, Sh.SHADOW_F),
      sanctuary: createProgram(Sh.SANCTUARY_V, Sh.SANCTUARY_F),
      survey:    createProgram(Sh.SURVEY_V, Sh.SURVEY_F),
      cloud:     createProgram(Sh.CLOUD_V, Sh.CLOUD_F),
      puff:      createProgram(Sh.PUFF_V, Sh.PUFF_F),
      cStone:    createProgram(Sh.SANCTUARY_V, Sh.CITADEL_STONE_F),
      cGlass:    createProgram(Sh.SANCTUARY_V, Sh.CITADEL_GLASS_F),
      hairline:  createProgram(Sh.HAIRLINE_V, Sh.HAIRLINE_F),
      swarm:     createProgram(Sh.CRYSTAL_SWARM_V, Sh.CRYSTAL_SWARM_F),
      glint:     createProgram(Sh.GLINT_V, Sh.GLINT_F),
      copy:      createProgram(Sh.QUAD_V, Sh.COPY_F),
      bright:    createProgram(Sh.QUAD_V, Sh.BRIGHT_F),
      blur:      createProgram(Sh.QUAD_V, Sh.BLUR_F),
      post:      createProgram(Sh.QUAD_V, Sh.POST_F),
      sprite:    createProgram(Sh.SPRITE_V, Sh.SPRITE_F),
      precip:    createProgram(Sh.PRECIP_V, Sh.PRECIP_F)
    };
    for (var pk in progs) {
      if (!progs[pk]) return null;
    }

    /* Illustrated 2.5D character sprite setup for Xiao Ai on the Nanjing south-east courtyard wall */
    var spriteVao = gl.createVertexArray();
    gl.bindVertexArray(spriteVao);
    var spriteData = new Float32Array([
      0, 0, 0, 1,
      1, 0, 1, 1,
      1, 1, 1, 0,
      0, 0, 0, 1,
      1, 1, 1, 0,
      0, 1, 0, 0
    ]);
    var spriteBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, spriteBuf);
    gl.bufferData(gl.ARRAY_BUFFER, spriteData, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
    gl.bindVertexArray(null);

    var xiaoaiTex = gl.createTexture();
    var xiaoaiReady = false;
    var xiaoaiImg = new Image();
    xiaoaiImg.onload = function () {
      try {
        gl.bindTexture(gl.TEXTURE_2D, xiaoaiTex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, xiaoaiImg);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.generateMipmap(gl.TEXTURE_2D);
        xiaoaiReady = true;
      } catch (err) {
        console.error("[North3D] Xiao Ai texture upload failed:", err);
      }
    };
    xiaoaiImg.src = (window.NORTH_XIAOAI_DATA_URL) ? window.NORTH_XIAOAI_DATA_URL : "./assets/xiaoai.png";

    /* Procedural high-DPI 3D wooden/lacquer shop signboards for all 6 cities (zero external assets) */
    function createSignboardTexture(title, sub, palette) {
      var c = document.createElement("canvas");
      c.width = 512;
      c.height = 160;
      var ctx = c.getContext("2d");
      var bg0 = (palette && palette.bg0) || "#241913";
      var bg1 = (palette && palette.bg1) || "#160e0a";
      var border = (palette && palette.border) || "#c89f5d";
      var ink = (palette && palette.ink) || "#f5e3b8";
      var subInk = (palette && palette.subInk) || "#c9ae7a";

      var grad = ctx.createLinearGradient(0, 0, 0, c.height);
      grad.addColorStop(0, bg0);
      grad.addColorStop(1, bg1);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, c.width, c.height);

      /* Subtle horizontal wood-grain lines */
      ctx.strokeStyle = "rgba(255,235,200,0.045)";
      ctx.lineWidth = 1;
      for (var y = 10; y < c.height; y += 9) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(c.width, y);
        ctx.stroke();
      }

      /* Classic double-ruled gold/brass plaque frame */
      ctx.strokeStyle = border;
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, c.width - 20, c.height - 20);
      ctx.lineWidth = 1.5;
      ctx.globalAlpha = 0.65;
      ctx.strokeRect(18, 18, c.width - 36, c.height - 36);
      ctx.globalAlpha = 1.0;

      /* Crisp serif/calligraphy shop title & atmospheric subtitle */
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = "rgba(0,0,0,0.65)";
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 2;
      ctx.fillStyle = ink;
      var mainSize = title.length >= 6 ? 48 : 56;
      ctx.font = "700 " + mainSize + "px 'Noto Serif SC','Songti SC','STSong','KaiTi',serif";
      ctx.fillText(title, c.width * 0.5, sub ? 68 : 82);

      if (sub) {
        ctx.shadowBlur = 3;
        ctx.fillStyle = subInk;
        ctx.font = "500 20px 'Noto Serif SC','PingFang SC','Microsoft YaHei',sans-serif";
        ctx.fillText(sub, c.width * 0.5, 118);
      }

      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      return tex;
    }

    var CITY_SIGNBOARDS = {
      lijiang: [
        {
          tex: createSignboardTexture("冰 火 酒 吧", "BINGHUO BAR · 丽江古城", { bg0: "#2b1912", bg1: "#180d09", border: "#d6a45c", ink: "#fde9be" }),
          pos: [0.0, 6.20 + 2.54, -3.86],
          right: [1.0, 0.0, 0.0],
          size: [2.60, 0.72]
        }
      ],
      xitang: [
        {
          tex: createSignboardTexture("我在西塘等你", "烟雨长廊 · 临河酒馆", { bg0: "#1e1a17", bg1: "#120f0d", border: "#c7a36b", ink: "#f7e7c4" }),
          pos: [4.95, 2.0 + 2.48, 3.0],
          right: [0.0, 0.0, 1.0],
          size: [2.15, 0.62]
        }
      ],
      suzhou: [
        {
          tex: createSignboardTexture("第五个季节", "姑苏护城河 · 音乐酒馆", { bg0: "#1b2128", bg1: "#101419", border: "#c9a86a", ink: "#f6e7c6" }),
          pos: [2.6, 2.0 + 2.58, 9.04],
          right: [-1.0, 0.0, 0.0],
          size: [2.42, 0.66]
        }
      ],
      xuzhou: [
        {
          tex: createSignboardTexture("水宿山行后", "旧城以西 · 苦咖啡与酒馆", { bg0: "#281b16", bg1: "#160e0b", border: "#c5985b", ink: "#f4dfb8" }),
          pos: [-0.5, 2.0 + 2.60, 8.95],
          right: [-1.0, 0.0, 0.0],
          size: [2.56, 0.68]
        }
      ],
      qingdao: [
        {
          tex: createSignboardTexture("海风栈桥", "青岛海岸 · 观海灯塔", { bg0: "#1b2733", bg1: "#101821", border: "#b8c7d4", ink: "#edf3f8", subInk: "#b8cad8" }),
          pos: [2.55, 2.0 + 1.02, -2.35],
          right: [1.0, 0.0, 0.0],
          size: [1.75, 0.52]
        }
      ],
      nanjing: [
        {
          tex: createSignboardTexture("郁金香路 17 号", "莫愁路 · 小院", { bg0: "#1f2429", bg1: "#13171b", border: "#c8a974", ink: "#f5e7c9" }),
          pos: [0.0, 2.66, 7.64],
          right: [1.0, 0.0, 0.0],
          size: [1.72, 0.48]
        }
      ]
    };

    /* Tileable 256x256 multi-octave FBM texture (concrete-core noiseTex) */
    var noiseTex = (function () {
      var N = 256, data = new Uint8Array(N * N * 4), r = mulberry32(5);
      function lat(n) {
        var arr = new Float32Array(n * n);
        for (var i = 0; i < arr.length; i++) arr[i] = r();
        return arr;
      }
      function fbm(n0, oct) {
        var layers = [];
        for (var o = 0; o < oct; o++) layers.push([n0 << o, lat(n0 << o)]);
        return function (x, y) {
          var s = 0, a = 0.5, tot = 0;
          for (var l = 0; l < layers.length; l++) {
            var n = layers[l][0], g = layers[l][1];
            var u = x * n, v = y * n;
            var i = Math.floor(u), j = Math.floor(v);
            var fx = smoothstep(0, 1, u - i), fy = smoothstep(0, 1, v - j);
            var i0 = ((i % n) + n) % n, i1 = (i0 + 1) % n;
            var j0 = ((j % n) + n) % n, j1 = (j0 + 1) % n;
            var v00 = g[j0 * n + i0], v10 = g[j0 * n + i1];
            var v01 = g[j1 * n + i0], v11 = g[j1 * n + i1];
            s += a * ((v00 * (1 - fx) + v10 * fx) * (1 - fy) + (v01 * (1 - fx) + v11 * fx) * fy);
            tot += a;
            a *= 0.55;
          }
          return s / tot;
        };
      }
      var fA = fbm(4, 5), fB = fbm(9, 4);
      for (var y = 0; y < N; y++) {
        for (var x = 0; x < N; x++) {
          var idx = (y * N + x) * 4;
          var u = x / N, v = y / N;
          data[idx]     = clamp((fA(u, v) - 0.5) * 1.7 + 0.5, 0, 1) * 255;
          data[idx + 1] = clamp((fB(u, v) - 0.5) * 1.8 + 0.5, 0, 1) * 255;
          data[idx + 2] = r() * 255;
          data[idx + 3] = 255;
        }
      }
      var t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      return t;
    })();

    /* Cartographic survey map texture */
    var mapTex = (function () {
      var cv = buildSurveyTextureCanvas(cities, roadEdges);
      var t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.generateMipmap(gl.TEXTURE_2D);
      return t;
    })();

    /* Upload a Kit instance to VAO (plus optional Hairline VAO) */
    function uploadKit(kit) {
      var vao = gl.createVertexArray();
      gl.bindVertexArray(vao);

      function bindAttr(loc, arr, size) {
        var b = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
        return b;
      }
      bindAttr(0, kit.pos, 3);
      bindAttr(1, kit.nor, 3);
      bindAttr(2, kit.uv,  2);
      bindAttr(3, kit.dat, 4);
      bindAttr(4, kit.bon, 1);

      var opaqueCount = kit.idx.length;
      var transCount = (kit.transIdx && kit.transIdx.length) ? kit.transIdx.length : 0;
      var allIdx = new Uint32Array(opaqueCount + transCount);
      allIdx.set(kit.idx, 0);
      if (transCount) allIdx.set(kit.transIdx, opaqueCount);

      var ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, allIdx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);

      var hairVao = null, hairCount = 0;
      if (kit.hair && kit.hPos.length) {
        hairVao = gl.createVertexArray();
        gl.bindVertexArray(hairVao);
        bindAttr(0, kit.hPos, 3);
        bindAttr(1, kit.hNor, 3);
        bindAttr(2, kit.hBon, 1);
        hairCount = kit.hPos.length / 3;
        gl.bindVertexArray(null);
      }
      return {
        vao: vao,
        count: opaqueCount,
        transCount: transCount,
        transOffset: opaqueCount * 4,
        hairVao: hairVao,
        hairCount: hairCount
      };
    }

    /* Fullscreen quad VAO + Sky cube VAO + Survey/Cloud plane VAO */
    var quadVao = (function () {
      var vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      var b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
      return vao;
    })();

    var skyCube = (function () {
      var vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      var v = new Float32Array([
        -1,-1,-1,  1,-1,-1,  1, 1,-1, -1, 1,-1,
        -1,-1, 1,  1,-1, 1,  1, 1, 1, -1, 1, 1
      ]);
      var idx = new Uint16Array([
        0,2,1, 0,3,2,  4,5,6, 4,6,7,  0,1,5, 0,5,4,
        2,3,7, 2,7,6,  0,4,7, 0,7,3,  1,2,6, 1,6,5
      ]);
      var b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
      var ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return { vao: vao, count: 36 };
    })();

    var surveyPlane = (function () {
      var vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      var W2 = 520, D2 = 380, Y = -185;
      var v = new Float32Array([
        -W2, Y, -D2,  0, 0,
         W2, Y, -D2,  1, 0,
         W2, Y,  D2,  1, 1,
        -W2, Y,  D2,  0, 1
      ]);
      var b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
      var ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 2, 1, 0, 3, 2]), gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return vao;
    })();

    var cloudUnitPlane = (function () {
      var vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      var v = new Float32Array([
        -1, 0, -1,  0, 0,
         1, 0, -1,  1, 0,
         1, 0,  1,  1, 1,
        -1, 0,  1,  0, 1
      ]);
      var b = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b);
      gl.bufferData(gl.ARRAY_BUFFER, v, gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
      var ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 2, 1, 0, 3, 2]), gl.STATIC_DRAW);
      gl.bindVertexArray(null);
      return vao;
    })();

    /* Build & cache 3D meshes for cities, road beacons, and Sky City */
    var cityMeshes = {};
    function getCityMesh(cityId) {
      if (!cityMeshes[cityId]) {
        var built = cityId === "lijiang"
          ? buildLijiangWalkable3D()
          : (cityId === "nanjing"
            ? buildNanjingWalkable3D()
            : (cityId === "qingdao"
              ? buildQingdaoWalkable3D()
              : (cityId === "xitang"
                ? buildXitangWalkable3D()
                : (cityId === "suzhou"
                  ? buildSuzhouWalkable3D()
                  : (cityId === "xuzhou" ? buildXuzhouWalkable3D() : buildOtherCity3D(cityId))))));
        cityMeshes[cityId] = {
          gpu: uploadKit(built.kit),
          walkable: !!built.walkable,
          anchors: built.anchors || [],
          bambooPivots: built.bambooPivots,
          lanternPivot: built.lanternPivot,
          cityKind: built.cityKind
        };
      }
      return cityMeshes[cityId];
    }
    getCityMesh("lijiang");

    var roadBeaconsGpu = uploadKit(buildRoadBeaconsKit(cities, roadEdges));
    var skyCityBuilt = buildSkyCity3D();
    var citadelStoneGpu = uploadKit(skyCityBuilt.stoneKit);
    var citadelGlassGpu = uploadKit(skyCityBuilt.glassKit);

    /* Cloud strata definitions between h = 1 and h = 2 */
    var CLOUD_DECKS = [
      { x: 0,    y: 265, z: -90,  scale: 420, seed: 0.12, alpha: 0.42 },
      { x: -110, y: 295, z: -130, scale: 360, seed: 1.37, alpha: 0.36 },
      { x: 125,  y: 322, z: -70,  scale: 380, seed: 2.81, alpha: 0.38 },
      { x: -40,  y: 352, z: -115, scale: 450, seed: 4.19, alpha: 0.44 },
      { x: 65,   y: 378, z: -145, scale: 520, seed: 5.63, alpha: 0.35 }
    ];

    /* Fuwafuwa 3D Sculptural Cumulus Cloud Clusters (Dreamcore h=0 horizon + h=2 Sky City pillows) */
    var FUWAFUWA_LOBES = (function () {
      var list = [];
      var rnd = mulberry32(213637);
      function addCluster(cx, cy, cz, sc, group, asymDir) {
        /* 5 flat misty base lobes + 5 plump body lobes + 3 rising cauliflower crown domes */
        var spec = [
          [-1.25, 0.00,  0.10, 0.92, 0.10, 1.48, 0.82],
          [-0.62, -0.02, -0.14, 1.04, 0.12, 1.42, 0.88],
          [ 0.02, -0.03,  0.08, 1.12, 0.14, 1.46, 0.92],
          [ 0.66, -0.01, -0.10, 1.02, 0.12, 1.40, 0.88],
          [ 1.24, 0.02,  0.12, 0.88, 0.10, 1.44, 0.80],
          [-0.82, 0.38,  0.04, 0.94, 0.48, 1.18, 0.92],
          [-0.24, 0.46, -0.08, 1.08, 0.54, 1.16, 0.95],
          [ 0.34, 0.48,  0.06, 1.06, 0.56, 1.15, 0.95],
          [ 0.86, 0.36, -0.05, 0.90, 0.46, 1.18, 0.90],
          [ 0.05 * asymDir, 0.56, -0.18, 0.98, 0.62, 1.12, 0.92],
          [-0.36 + 0.22 * asymDir, 0.78, 0.02, 0.86, 0.86, 1.04, 0.95],
          [ 0.22 + 0.26 * asymDir, 0.94, -0.04, 0.94, 0.98, 1.02, 0.96],
          [ 0.62 * asymDir, 0.72, 0.08, 0.76, 0.82, 1.05, 0.90]
        ];
        var phase = rnd() * TAU;
        for (var i = 0; i < spec.length; i++) {
          var s = spec[i];
          list.push({
            x: cx + s[0] * sc,
            y: cy + s[1] * sc,
            z: cz + s[2] * sc,
            r: s[3] * sc * (0.94 + rnd() * 0.12),
            hRatio: s[4],
            seed: rnd() * 10.0,
            sx: s[5],
            weight: s[6],
            group: group,
            phase: phase,
            dist2: 0
          });
        }
      }
      /* Group 0: Serene horizon fuwafuwa clouds visible from h = 0 across all 6 cities */
      addCluster(-136, 30, -205, 11.5, 0,  1.0);
      addCluster( -64, 35, -218, 12.8, 0,  0.8);
      addCluster(  22, 37, -225, 13.4, 0, -0.9);
      addCluster(  84, 31, -208, 11.8, 0,  0.7);
      addCluster( 148, 34, -215, 12.2, 0, -1.0);

      /* Group 1: High-altitude fuwafuwa cloud pillows cradling Sky City floating island tips (below guardian rings) */
      addCluster(-104, 404, -138, 20.0, 1,  1.0);
      addCluster( 110, 408, -130, 21.0, 1, -1.0);
      addCluster( -66, 386,  -56, 16.5, 1,  0.8);
      addCluster(  72, 388,  -58, 17.0, 1, -0.7);
      addCluster(   0, 382, -185, 24.0, 1,  0.5);
      addCluster(-148, 414,  -92, 18.0, 1, -0.9);
      addCluster( 150, 412,  -88, 18.5, 1,  0.9);
      return list;
    })();

    var puffInstanceData = new Float32Array(FUWAFUWA_LOBES.length * 8);
    var puffInstanceBuf = gl.createBuffer();
    var puffVao = (function () {
      var vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      var qb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, qb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, puffInstanceBuf);
      gl.bufferData(gl.ARRAY_BUFFER, puffInstanceData.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0);
      gl.vertexAttribDivisor(1, 1);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16);
      gl.vertexAttribDivisor(2, 1);
      gl.bindVertexArray(null);
      return vao;
    })();

    /* 3D Depth-Tested Precipitation Instanced VAOs (Rain Streaks, Snowflakes & Eave Drips) */
    function buildPrecipVao(instanceFloats) {
      var vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      var qb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, qb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      var ib = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, ib);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(instanceFloats), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 32, 0);
      gl.vertexAttribDivisor(1, 1);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 32, 16);
      gl.vertexAttribDivisor(2, 1);
      gl.bindVertexArray(null);
      return { vao: vao, count: instanceFloats.length / 8 };
    }

    var precipRainGpu = (function () {
      var rnd = mulberry32(918273);
      var arr = [];
      for (var i = 0; i < 860; i++) {
        arr.push(rnd(), rnd(), rnd(), rnd(), 0.0, rnd(), rnd(), 0.0);
      }
      return buildPrecipVao(arr);
    })();

    var precipSnowGpu = (function () {
      var rnd = mulberry32(516273);
      var arr = [];
      for (var i = 0; i < 620; i++) {
        arr.push(rnd(), rnd(), rnd(), rnd(), 2.0, rnd(), rnd(), 0.0);
      }
      return buildPrecipVao(arr);
    })();

    var precipEavesByCity = (function () {
      var rnd = mulberry32(314159);
      function makeLineEaves(segments) {
        var arr = [];
        for (var s = 0; s < segments.length; s++) {
          var seg = segments[s];
          for (var i = 0; i < seg.count; i++) {
            var t = (i + rnd() * 0.8) / seg.count;
            var ex = lerp(seg.x0, seg.x1, t);
            var ez = lerp(seg.z0, seg.z1, t);
            arr.push(ex, rnd(), ez, rnd(), 1.0, seg.yTop, seg.spanH, 0.0);
          }
        }
        return buildPrecipVao(arr);
      }
      return {
        xitang: makeLineEaves([
          { x0: 0.92, z0: -22.0, x1: 0.92, z1: 7.5, yTop: 5.05, spanH: 3.15, count: 44 },
          { x0: -6.92, z0: -22.0, x1: -6.92, z1: 7.5, yTop: 5.05, spanH: 3.15, count: 36 }
        ]),
        lijiang: makeLineEaves([
          { x0: -5.8, z0: 2.35, x1: 5.8, z1: 2.35, yTop: 9.15, spanH: 3.0, count: 34 }
        ]),
        nanjing: makeLineEaves([
          { x0: -7.4, z0: -2.72, x1: 7.4, z1: -2.72, yTop: 3.68, spanH: 3.55, count: 38 }
        ])
      };
    })();

    /* 842 Instanced Octahedral Bookmark Crystals VAO */
    var MAX_CRYSTALS = 2400;
    var swarmInstanceData = new Float32Array(MAX_CRYSTALS * 14);
    var swarmInstanceBuf = gl.createBuffer();
    var swarmVao = (function () {
      /* Flat-shaded 8-face octahedron (24 vertices so each face has crisp flat normal) */
      var top = [0, 1, 0], bot = [0, -1, 0];
      var ring = [[1, 0, 0], [0, 0, 1], [-1, 0, 0], [0, 0, -1]];
      var pos = [], nor = [];
      function pushTri(a, b, c) {
        var ax = b[0] - a[0], ay = b[1] - a[1], az = b[2] - a[2];
        var bx = c[0] - a[0], by = c[1] - a[1], bz = c[2] - a[2];
        var nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
        var l = Math.hypot(nx, ny, nz) || 1;
        nx /= l; ny /= l; nz /= l;
        pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
        nor.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
      }
      for (var i = 0; i < 4; i++) {
        var r0 = ring[i], r1 = ring[(i + 1) % 4];
        pushTri(top, r1, r0);
        pushTri(bot, r0, r1);
      }

      var vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      var pb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, pb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);

      var nb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, nb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(nor), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, swarmInstanceBuf);
      gl.bufferData(gl.ARRAY_BUFFER, swarmInstanceData.byteLength, gl.DYNAMIC_DRAW);
      var stride = 14 * 4;
      /* loc 2: iPos (3), loc 3: iRotSeed (4), loc 4: iColor (3), loc 5: iMeta (4) */
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 3, gl.FLOAT, false, stride, 0);
      gl.vertexAttribDivisor(2, 1);

      gl.enableVertexAttribArray(3);
      gl.vertexAttribPointer(3, 4, gl.FLOAT, false, stride, 12);
      gl.vertexAttribDivisor(3, 1);

      gl.enableVertexAttribArray(4);
      gl.vertexAttribPointer(4, 3, gl.FLOAT, false, stride, 28);
      gl.vertexAttribDivisor(4, 1);

      gl.enableVertexAttribArray(5);
      gl.vertexAttribPointer(5, 4, gl.FLOAT, false, stride, 40);
      gl.vertexAttribDivisor(5, 1);

      gl.bindVertexArray(null);
      return vao;
    })();

    /* 0.15s Transient Facet Glints Instanced Sprites (rune-sight glint system) */
    var MAX_GLINTS = 32;
    var glints = [];
    for (var gi = 0; gi < MAX_GLINTS; gi++) {
      glints.push({ x: 0, y: 0, z: 0, life: 0, dur: 0.15, peak: 2.2 });
    }
    var glintData = new Float32Array(MAX_GLINTS * 5);
    var glintBuf = gl.createBuffer();
    var glintVao = (function () {
      var vao = gl.createVertexArray();
      gl.bindVertexArray(vao);
      var qb = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, qb);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, glintBuf);
      gl.bufferData(gl.ARRAY_BUFFER, glintData.byteLength, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 20, 0);
      gl.vertexAttribDivisor(1, 1);
      gl.enableVertexAttribArray(2);
      gl.vertexAttribPointer(2, 1, gl.FLOAT, false, 20, 16);
      gl.vertexAttribDivisor(2, 1);
      gl.bindVertexArray(null);
      return vao;
    })();

    /* -----------------------------------------------------------------------
       7. FRAMEBUFFER OBJECTS (1536px PCF Shadow + R11F_G11F_B10F Fast HDR + Bloom)
       ----------------------------------------------------------------------- */
    var SHADOW_RES = 1536;
    var shadowFrameTick = 0, lastShadowCity = "", lastShadowGate = -1, lastShadowAlt = -999;
    var shadowFbo = (function () {
      var depthTex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, depthTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHADOW_RES, SHADOW_RES, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);

      var fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depthTex, 0);
      gl.drawBuffers([gl.NONE]);
      gl.readBuffer(gl.NONE);
      var ok = (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { fbo: fbo, depthTex: depthTex, res: SHADOW_RES, ok: ok };
    })();

    var fbos = {};
    var fbW = 2, fbH = 2;

    function makeFBO(w, h, withDepth) {
      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      /* Prefer 32-bit R11F_G11F_B10F (50% less VRAM bandwidth than 64-bit RGBA16F!) with automatic fallback */
      var internalFmt = hasFloatFBO ? gl.R11F_G11F_B10F : gl.RGBA8;
      var fmt = hasFloatFBO ? gl.RGB : gl.RGBA;
      var type = hasFloatFBO ? gl.UNSIGNED_INT_10F_11F_11F_REV : gl.UNSIGNED_BYTE;
      gl.texImage2D(gl.TEXTURE_2D, 0, internalFmt, w, h, 0, fmt, type, null);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      var fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

      var depthRb = null;
      if (withDepth) {
        depthRb = gl.createRenderbuffer();
        gl.bindRenderbuffer(gl.RENDERBUFFER, depthRb);
        gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
        gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthRb);
      }

      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE && hasFloatFBO) {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
          hasFloatFBO = false;
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        }
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      return { fbo: fbo, tex: tex, depthRb: depthRb, w: w, h: h };
    }

    function disposeFBO(o) {
      if (!o) return;
      gl.deleteFramebuffer(o.fbo);
      gl.deleteTexture(o.tex);
      if (o.depthRb) gl.deleteRenderbuffer(o.depthRb);
    }

    function resize(cssW, cssH, dpr) {
      var w = Math.max(2, Math.round(cssW * dpr));
      var h = Math.max(2, Math.round(cssH * dpr));
      if (w === fbW && h === fbH && fbos.main) return;
      fbW = w; fbH = h;
      canvas.width = w;
      canvas.height = h;

      disposeFBO(fbos.main);
      disposeFBO(fbos.behind);
      disposeFBO(fbos.b1);
      disposeFBO(fbos.b1t);
      disposeFBO(fbos.b2);
      disposeFBO(fbos.b2t);

      fbos.main   = makeFBO(w, h, true);
      fbos.behind = makeFBO(Math.max(2, w >> 1), Math.max(2, h >> 1), false);
      fbos.b1     = makeFBO(Math.max(2, w >> 2), Math.max(2, h >> 2), false);
      fbos.b1t    = makeFBO(Math.max(2, w >> 2), Math.max(2, h >> 2), false);
      fbos.b2     = makeFBO(Math.max(2, Math.ceil(w / 10)), Math.max(2, Math.ceil(h / 10)), false);
      fbos.b2t    = makeFBO(Math.max(2, Math.ceil(w / 10)), Math.max(2, Math.ceil(h / 10)), false);
    }

    /* -----------------------------------------------------------------------
       8. CONTINUOUS 3D HERMITE CAMERA RAIL (h = 0 -> h = 1 -> h = 2)
       ----------------------------------------------------------------------- */
    var RAIL_KEYS = [
      { h: 0.00, eye: [0, 18.0, 44.0],    look: [0, 9.5,   -135.0] },
      { h: 0.48, eye: [4, 128.0, 178.0],  look: [6, -68.0, -102.0] },
      { h: 1.00, eye: [10, 304.0, 288.0], look: [12, -182.0, -76.0] },
      { h: 1.48, eye: [0, 362.0, 224.0],  look: [0, 388.0, -110.0] },
      { h: 2.00, eye: [0, 480.0, 174.0],  look: [0, 466.0, -110.0] }
    ];

    function evalCameraRail(altH, outEye, outLook) {
      var h = clamp(altH, 0, 2);
      var i = 0;
      while (i < RAIL_KEYS.length - 2 && h > RAIL_KEYS[i + 1].h) i++;
      var a = RAIL_KEYS[Math.max(0, i - 1)];
      var b = RAIL_KEYS[i];
      var c = RAIL_KEYS[i + 1];
      var d = RAIL_KEYS[Math.min(RAIL_KEYS.length - 1, i + 2)];
      var span = c.h - b.h;
      var f = clamp((h - b.h) / span, 0, 1);
      var f2 = f * f, f3 = f2 * f;

      function hermite(prop, dst) {
        for (var k = 0; k < 3; k++) {
          var m0 = i === 0 ? 0 : ((c[prop][k] - a[prop][k]) / (c.h - a.h)) * span;
          var m1 = c === d ? 0 : ((d[prop][k] - b[prop][k]) / (d.h - b.h)) * span;
          dst[k] = (2 * f3 - 3 * f2 + 1) * b[prop][k]
                 + (f3 - 2 * f2 + f) * m0
                 + (-2 * f3 + 3 * f2) * c[prop][k]
                 + (f3 - f2) * m1;
        }
      }
      hermite("eye", outEye);
      hermite("look", outLook);
    }

    /* Preallocated matrices, shadow buffers, local light arrays & bone uniform buffer */
    var mProj = new Float32Array(16);
    var mView = new Float32Array(16);
    var mViewRot = new Float32Array(16);
    var mVP = new Float32Array(16);
    var mShadowProj = new Float32Array(16);
    var mShadowView = new Float32Array(16);
    var mShadowVP = new Float32Array(16);
    var pointLightsFlat = new Float32Array(16);
    var pointColorsFlat = new Float32Array(12);
    var zeroPointLights = new Float32Array(16);
    var bonesFlat = new Float32Array(16 * 16);
    var tmpBone = new Float32Array(16);
    for (var bi = 0; bi < 16; bi++) {
      mat4Identity(tmpBone);
      bonesFlat.set(tmpBone, bi * 16);
    }

    var camEye = [0, 18, 44], camLook = [0, 9.5, -135], camUp = [0, 1, 0];
    var railEye = [0, 18, 44], railLook = [0, 9.5, -135];
    var lastFovRad = 42 * Math.PI / 180, lastAspect = 1.6;
    var orbitYaw = 0, orbitPitch = 0, targetYaw = 0, targetPitch = 0;
    var sceneYaw = 0, scenePitch = 0, targetSceneYaw = 0, targetScenePitch = 0;
    var activeCityId = "lijiang";
    var lastFrameSec = 0;

    /* -----------------------------------------------------------------------
       8B. 1:1 HUMAN-SCALE FIRST-PERSON LIVING CONTROLLER (Nanjing Courtyard)
       ----------------------------------------------------------------------- */
    var STAND_EYE = 1.68;
    var walkKeys = { fwd: 0, back: 0, left: 0, right: 0, turnL: 0, turnR: 0, sprint: 0 };
    var walkTune = { moveSpeed: 1.0, lookSens: 1.0 };
    var cruiseWalkActive = false;

    /* Per-city open starting viewpoints so switching cities never traps camera inside walls */
    var CITY_SPAWNS = {
      nanjing: { x: 1.55, z: 5.10, yaw: 0.24, pitch: 0.03 },
      lijiang: { x: 0.0,  z: 1.80, yaw: Math.PI, pitch: -0.08 },
      qingdao: { x: 0.0,  z: 1.60, yaw: 0.06, pitch: 0.02 },
      xitang:  { x: 2.35, z: 4.40, yaw: 0.18, pitch: 0.02 },
      suzhou:  { x: 0.0,  z: 1.40, yaw: 0.02, pitch: 0.02 },
      xuzhou:  { x: -1.2, z: 3.40, yaw: 0.12, pitch: 0.02 }
    };

    /* Six-city director-framed cinematic slow-dolly vignettes for main index.html (h = 0) */
    var CITY_CINEMA_SHOTS = {
      xitang: [
        { title: "廊檐听雨", from: [2.45, 3.68, 4.8],  to: [2.35, 3.68, -0.6],  lookFrom: [-2.8, 2.3, -12.0], lookTo: [-3.2, 2.2, -16.0] },
        { title: "桥头乌篷", from: [-3.0, 5.15, -11.5], to: [-3.0, 5.15, -12.8], lookFrom: [-3.0, 1.4, -2.5],  lookTo: [-3.0, 1.2, -26.0] },
        { title: "深廊孤灯", from: [-8.3, 3.68, -21.5], to: [-8.3, 3.68, -16.0], lookFrom: [-2.4, 2.5, -11.0], lookTo: [-1.8, 2.4, -5.0] }
      ],
      qingdao: [
        { title: "湿巷望海", from: [-11.4, 3.72, 9.2],  to: [-7.2, 3.70, 4.2],   lookFrom: [-3.5, 2.8, -18.0], lookTo: [-2.0, 2.6, -26.0] },
        { title: "栈桥海雾", from: [0.0, 3.68, -5.2],   to: [0.0, 3.68, -13.2],  lookFrom: [-10.0, 3.4, -46.0], lookTo: [-14.0, 3.6, -54.0] },
        { title: "海堤微光", from: [14.5, 3.70, 0.8],   to: [8.8, 3.70, 0.2],    lookFrom: [-18.0, 3.2, -48.0], lookTo: [-20.0, 3.0, -56.0] }
      ],
      xuzhou: [
        { title: "雪巷无灯", from: [-5.5, 3.22, -22.5], to: [-14.0, 3.22, -22.5], lookFrom: [-28.0, 3.0, -22.5], lookTo: [-38.0, 3.1, -22.5] },
        { title: "道口夜灯", from: [-4.2, 3.68, 1.6],   to: [-1.8, 3.68, -1.2],   lookFrom: [0.5, 3.4, -14.0],   lookTo: [1.5, 3.5, -18.0] },
        { title: "铁道远车", from: [8.6, 3.48, 2.8],    to: [8.6, 3.48, -4.2],    lookFrom: [-4.0, 3.6, -28.0],  lookTo: [-8.0, 3.8, -36.0] }
      ],
      lijiang: [
        { title: "飞檐竹牌", from: [-1.4, 7.88, 0.7],   to: [0.8, 7.88, 2.6],     lookFrom: [0.2, 5.4, 24.0],    lookTo: [1.2, 5.0, 28.0] },
        { title: "青石古巷", from: [6.35, 6.2, 7.4],    to: [6.35, 3.7, 15.2],    lookFrom: [4.2, 1.6, 26.0],    lookTo: [1.2, 1.4, 30.0] }
      ],
      nanjing: [
        { title: "梧桐雨池", from: [-1.8, 1.96, -3.3],  to: [-0.4, 1.82, -1.6],   lookFrom: [-0.8, 1.35, 3.2],   lookTo: [0.4, 1.45, 5.4] },
        { title: "半掩院门", from: [1.5, 1.68, 3.4],    to: [0.5, 1.68, 5.4],     lookFrom: [0.2, 1.75, 12.0],   lookTo: [0.0, 1.80, 14.5] },
        { title: "莫愁晚街", from: [-9.2, 1.76, 10.6],  to: [-3.2, 1.76, 10.6],   lookFrom: [3.2, 2.2, 8.2],     lookTo: [6.5, 2.1, 8.6] }
      ],
      suzhou: [
        { title: "柳影长堤", from: [5.4, 3.68, 1.2],    to: [-1.2, 3.68, -1.0],   lookFrom: [-4.0, 2.8, -32.0],  lookTo: [-6.0, 3.2, -38.0] },
        { title: "三孔古桥", from: [-22.0, 4.35, -13.5], to: [-22.0, 4.35, -25.0], lookFrom: [-8.0, 3.4, -46.0],  lookTo: [-2.0, 4.0, -48.0] },
        { title: "城门水光", from: [-12.0, 3.25, -42.5], to: [-3.5, 3.25, -42.5],  lookFrom: [2.0, 2.6, -16.0],   lookTo: [6.0, 2.6, -12.0] }
      ]
    };
    var CINEMA_SHOT_DUR = 14.5;
    var cinemaState = { cityId: "", idx: 0, age: 0, locked: false, fade: 0 };
    function getCinemaShots(cid) {
      return CITY_CINEMA_SHOTS[cid] || CITY_CINEMA_SHOTS.lijiang;
    }
    function nextCinemaShot() {
      var shots = getCinemaShots(activeCityId);
      cinemaState.idx = (cinemaState.idx + 1) % shots.length;
      cinemaState.age = 0;
      return { idx: cinemaState.idx, total: shots.length, title: shots[cinemaState.idx].title, locked: cinemaState.locked };
    }
    function toggleCinemaLock() {
      cinemaState.locked = !cinemaState.locked;
      var shots = getCinemaShots(activeCityId);
      return { idx: cinemaState.idx, total: shots.length, title: shots[cinemaState.idx % shots.length].title, locked: cinemaState.locked };
    }

    /* Six-city cinematic first-person stroll choreographies */
    var CITY_STORY_STEPS = {
      nanjing: [
        { type: "look", dur: 3.0, yaw: 0.42, pitch: 0.08, alt: 0.0 },
        { type: "look", dur: 2.6, yaw: -0.22, pitch: 0.14, alt: 0.0 },
        { type: "walk", x: 0.85, z: 1.45, spd: 1.75 },
        { type: "walk", x: 0.65, z: -0.15, spd: 1.65 },
        { type: "walk", x: -1.68, z: -0.45, spd: 1.55 },
        { type: "look", dur: 2.8, yaw: 0.92, pitch: 0.52, alt: 0.0 },
        { type: "walk", x: -1.78, z: -0.12, spd: 1.45 },
        { type: "sit_rattan", dur: 4.2 },
        { type: "stand", dur: 0.8 },
        { type: "walk", x: -0.20, z: -2.00, spd: 1.70 },
        { type: "walk", x: -0.20, z: -3.78, spd: 1.65 },
        { type: "walk", x: 2.35, z: -3.78, spd: 1.55 },
        { type: "play_guitar", dur: 11.0 },
        { type: "stand", dur: 0.8 },
        { type: "walk", x: -0.20, z: -3.78, spd: 1.75 },
        { type: "walk", x: -0.10, z: -1.95, spd: 1.75 },
        { type: "walk", x: 0.95, z: 1.45, spd: 1.85 },
        { type: "walk", x: 0.0, z: 5.55, spd: 1.80 },
        { type: "open_gate", dur: 2.0, yaw: Math.PI, pitch: 0.02 },
        { type: "walk", x: 0.0, z: 8.65, spd: 1.75 },
        { type: "walk", x: -8.5, z: 10.65, spd: 1.95 },
        { type: "look", dur: 3.0, yaw: -0.42, pitch: 0.14, alt: 0.0 }
      ],
      qingdao: [
        { type: "walk", x: -11.5, z: 7.0, spd: 2.4 },
        { type: "look", dur: 2.4, yaw: -0.35, pitch: -0.04, alt: 0.0 },
        { type: "walk", x: -3.2, z: 2.4, spd: 2.2 },
        { type: "walk", x: 0.0, z: -3.2, spd: 2.1 },
        { type: "walk", x: 0.0, z: -12.8, spd: 2.0 },
        { type: "walk", x: 0.0, z: -20.6, spd: 1.8 },
        { type: "look", dur: 3.6, yaw: 0.36, pitch: 0.02, alt: 0.0 },
        { type: "look", dur: 3.2, yaw: -0.45, pitch: 0.05, alt: 0.0 },
        { type: "walk", x: 0.0, z: -2.0, spd: 2.2 },
        { type: "walk", x: 14.0, z: 1.2, spd: 2.2 },
        { type: "look", dur: 3.0, yaw: 0.55, pitch: 0.03, alt: 0.0 }
      ],
      xitang: [
        { type: "walk", x: 2.4, z: 1.8, spd: 1.75 },
        { type: "look", dur: 2.4, yaw: 0.85, pitch: -0.04, alt: 0.0 },
        { type: "walk", x: 2.4, z: -11.8, spd: 1.85 },
        { type: "walk", x: -3.0, z: -12.2, spd: 1.65 },
        { type: "look", dur: 4.0, yaw: Math.PI, pitch: -0.22, alt: 0.0 },
        { type: "look", dur: 3.4, yaw: 0.05, pitch: -0.18, alt: 0.0 },
        { type: "walk", x: -8.6, z: -12.2, spd: 1.70 },
        { type: "walk", x: -8.6, z: -26.5, spd: 1.95 },
        { type: "look", dur: 3.2, yaw: -2.4, pitch: 0.02, alt: 0.0 }
      ],
      xuzhou: [
        { type: "look", dur: 2.4, yaw: 0.25, pitch: 0.04, alt: 0.0 },
        { type: "walk", x: 5.2, z: 1.8, spd: 1.85 },
        { type: "walk", x: 8.6, z: -2.2, spd: 1.85 },
        { type: "walk", x: 8.8, z: -12.5, spd: 1.85 },
        { type: "walk", x: 8.8, z: -22.2, spd: 2.1 },
        { type: "walk", x: -12.0, z: -22.2, spd: 2.15 },
        { type: "look", dur: 3.6, yaw: 2.65, pitch: 0.03, alt: 0.0 },
        { type: "walk", x: -28.0, z: -22.2, spd: 2.1 },
        { type: "look", dur: 3.2, yaw: -0.6, pitch: 0.05, alt: 0.0 }
      ],
      lijiang: [
        { type: "look", dur: 2.6, yaw: Math.PI + 0.28, pitch: -0.10, alt: 0.0 },
        { type: "walk", x: -1.8, z: 2.9, spd: 1.65 },
        { type: "look", dur: 3.6, yaw: Math.PI - 0.15, pitch: -0.18, alt: 0.0 },
        { type: "walk", x: 6.3, z: 3.2, spd: 1.85 },
        { type: "walk", x: 6.35, z: 14.5, spd: 1.95 },
        { type: "walk", x: 6.35, z: 24.8, spd: 1.95 },
        { type: "walk", x: -6.0, z: 25.4, spd: 2.1 },
        { type: "look", dur: 3.5, yaw: 0.22, pitch: 0.14, alt: 0.0 }
      ],
      suzhou: [
        { type: "walk", x: 0.0, z: -6.4, spd: 1.85 },
        { type: "look", dur: 3.2, yaw: 0.15, pitch: 0.04, alt: 0.0 },
        { type: "walk", x: 0.0, z: 1.6, spd: 1.95 },
        { type: "walk", x: -22.0, z: 1.6, spd: 2.4 },
        { type: "walk", x: -22.0, z: -24.0, spd: 2.2 },
        { type: "look", dur: 3.0, yaw: -1.25, pitch: 0.03, alt: 0.0 },
        { type: "walk", x: -22.0, z: -42.5, spd: 2.2 },
        { type: "walk", x: -4.0, z: -42.5, spd: 2.2 },
        { type: "look", dur: 3.6, yaw: 0.0, pitch: 0.14, alt: 0.0 }
      ]
    };
    var autoTour = { active: false, step: 0, stepTime: 0, onStop: null, onAlt: null };
    function stopAutoTour() {
      if (!autoTour.active) return;
      autoTour.active = false;
      autoTour.step = 0;
      autoTour.stepTime = 0;
      var cb = autoTour.onStop;
      autoTour.onStop = null;
      autoTour.onAlt = null;
      if (cb) cb();
    }
    function setAutoTour(on, onStopCb, onAltCb) {
      if (!on) {
        stopAutoTour();
        return false;
      }
      standUpFromSeat();
      walkState.walkTarget = null;
      walkState.pendingAnchorId = null;
      walkState.onPendingArrive = null;
      autoTour.active = true;
      autoTour.step = 0;
      autoTour.stepTime = 0;
      autoTour.onStop = onStopCb || null;
      autoTour.onAlt = onAltCb || null;
      if (onAltCb) onAltCb(0.0);
      return true;
    }
    function isAutoTourActive() { return !!autoTour.active; }
    /* Dedicated 360° Courtyard Overview / Diorama Orbit mode (no awkward FPS walking required) */
    var overview = {
      active: false,
      blend: 0.0,
      yaw: 0.48,
      targetYaw: 0.48,
      pitch: 0.56,
      targetPitch: 0.56,
      radius: 17.5,
      targetRadius: 17.5
    };
    function setOverviewMode(on) {
      overview.active = !!on;
      if (overview.active) stopAutoTour();
      return overview.active;
    }
    function isOverviewActive() { return !!overview.active; }
    var walkState = {
      x: 1.55,
      z: 5.10,
      yFloor: 0.0,
      jumpY: 0.0,
      jumpVy: 0.0,
      vx: 0,
      vz: 0,
      yaw: 0.24,
      pitch: 0.03,
      targetYaw: 0.24,
      targetPitch: 0.03,
      manualLookUntil: 0,
      bobPhase: 0,
      bobAmp: 0,
      stepDist: 0,
      walkTarget: null,
      pendingAnchorId: null,
      onPendingArrive: null,
      posture: "stand",
      seatBlend: 0,
      seatEye: [1.55, 1.68, 5.10],
      gateOpen: 0.24,
      gateTarget: 0.24,
      oilLampUser: null,
      lastOilAuto: false,
      steamBoost: 0
    };

    function isCityWalkable(cityId) {
      return !!getCityMesh(cityId || activeCityId).walkable;
    }

    function evalWalkFloorY(x, z) {
      if (activeCityId === "lijiang") {
        if (z <= 4.2) return 6.20;
        if (z < 23.4) {
          var stT = clamp((z - 4.2) / (23.4 - 4.2), 0, 1);
          return lerp(6.20, 0.06, stT);
        }
        return 0.06;
      }
      if (activeCityId === "qingdao") return 2.0;
      if (activeCityId === "suzhou") {
        /* Three-arch moat bridge at x = -22 connects south bank (y=2.0) to north gate plaza (y=1.55) */
        if (z < -39.0) return 1.55;
        if (Math.abs(x + 22.0) <= 3.2 && z < -2.0) {
          if (z > -9.6) return lerp(2.0, 2.65, clamp((-2.0 - z) / 7.6, 0, 1));
          if (z >= -36.0) return 2.65;
          return lerp(2.65, 1.55, clamp((-36.0 - z) / 3.2, 0, 1));
        }
        return 2.0;
      }
      if (activeCityId === "xuzhou") {
        /* Platform (y=2.0) smoothly ramps down at east crossing (x > 6.4) to street & railway level (y=1.54..1.84) */
        if (z >= -4.8 && z <= 9.2 && x >= -12.8 && x <= 7.2) {
          if (x > 5.4) return lerp(2.0, 1.54, clamp((x - 5.4) / 1.8, 0, 1));
          return 2.0;
        }
        if (z >= -9.8 && z <= -4.8) return 1.84;
        return 1.54;
      }
      if (activeCityId === "xitang") {
        if (z >= -14.0 && z <= -10.4 && x >= -7.4 && x <= 1.4) {
          var bt = clamp(1.0 - Math.abs(x + 3.0) / 4.4, 0, 1);
          return 2.0 + 1.35 * (bt * bt * (3.0 - 2.0 * bt));
        }
        /* Wharf steps dipping gently toward canal */
        if (x < 1.05 && x > 0.5 && z > -2.6 && z < 0.4) return 1.68;
        return 2.0;
      }
      if (z < -3.26 && x > -8.1 && x < 8.1) return 0.265;
      if (z >= -3.26 && z < -2.62 && x > -2.18 && x < 1.68) {
        return lerp(0.265, 0.0, clamp((z - (-3.26)) / 0.64, 0, 1));
      }
      if ((z >= 7.25 && z <= 8.85) || (z >= 12.85 && z <= 15.0)) return 0.08;
      return 0.0;
    }

    var WALK_CIRCLES = [
      /* Old French Wutong tree planter, stone tea table & 2 rattan lounge chairs */
      { x: -3.65, z: 1.35, r: 1.18 },
      { x: -1.50, z: 0.88, r: 0.84 },
      { x: -2.34, z: 0.38, r: 0.56 },
      { x: -0.68, z: 1.42, r: 0.56 },
      /* Gatehouse carved drum-stones & 4 veranda columns */
      { x: -1.24, z: 7.60, r: 0.46 },
      { x:  1.24, z: 7.60, r: 0.46 },
      { x: -2.42, z: -3.38, r: 0.32 },
      { x:  1.95, z: -3.38, r: 0.32 },
      /* Outside Mochou Road Wutong avenue trunks, streetlamp & wooden bench */
      { x: -11.2, z: 8.25, r: 0.56 },
      { x: -5.35, z: 8.25, r: 0.56 },
      { x:  5.45, z: 8.25, r: 0.56 },
      { x: 11.4,  z: 8.25, r: 0.56 },
      { x: -8.6,  z: 13.45, r: 0.56 },
      { x: -1.65, z: 13.45, r: 0.56 },
      { x:  7.85, z: 13.45, r: 0.56 },
      { x:  3.72, z: 13.38, r: 0.38 },
      { x:  4.78, z: 13.56, r: 0.60 }
    ];

    function resolveWalkCollision(prevX, prevZ, nx, nz, onAutoGate) {
      if (activeCityId === "qingdao") {
        /* Wide coastal stone promenade [-98, 98] x [-2.1, 13.5] + wooden pier & octagonal sea lookout */
        nz = clamp(nz, -22.75, 13.5);
        if (nz < -2.1) {
          if (nz < -19.2) {
            /* Octagonal lookout platform at pier end */
            nx = clamp(nx, -2.85, 2.85);
          } else if (Math.abs(prevX) <= 1.95 || prevZ < -2.1) {
            /* Walking along wooden pier over Yellow Sea */
            nx = clamp(nx, -1.55, 1.55);
          } else {
            nz = -2.1;
            nx = clamp(nx, -98.0, 98.0);
          }
        } else {
          nx = clamp(nx, -98.0, 98.0);
        }
        return [nx, nz];
      }

      if (activeCityId === "lijiang") {
        /* High terrace [-7.8, 7.8] x [-3.65, 3.85] + east stone staircase x in [5.4, 7.3] -> old-town streets */
        nz = clamp(nz, -3.65, 52.0);
        if (nz <= 3.95) {
          nx = clamp(nx, -7.8, 7.8);
        } else if (nz < 23.2) {
          /* Inside east slope stone staircase descending to old town */
          if ((prevX >= 4.8 && prevX <= 7.8) || prevZ > 3.95) {
            nx = clamp(nx, 5.45, 7.25);
          } else {
            nz = 3.95;
            nx = clamp(nx, -7.8, 7.8);
          }
        } else if (nz <= 28.2) {
          /* Old-town main east-west flagstone street */
          nx = clamp(nx, -62.0, 62.0);
        } else {
          /* North-south old-town branch alley */
          if ((prevX >= -4.2 && prevX <= 0.4) || prevZ > 28.2) {
            nx = clamp(nx, -3.7, -0.3);
          } else {
            nz = 28.2;
            nx = clamp(nx, -62.0, 62.0);
          }
        }
        return [nx, nz];
      }

      if (activeCityId === "xuzhou") {
        /* Station platform + east railway crossing road + north & south old-town avenues */
        nz = clamp(nz, -26.5, 29.8);
        if (nz < -10.0) {
          if (nz > -18.8) {
            if ((prevX >= 5.2 && prevX <= 12.8) || prevZ > -18.8) {
              nx = clamp(nx, 5.6, 12.4);
            } else {
              nz = -18.8;
              nx = clamp(nx, -68.0, 68.0);
            }
          } else {
            nx = clamp(nx, -68.0, 68.0);
          }
        } else if (nz < -4.2) {
          /* Crossing over the steel railway tracks at east level-crossing */
          if ((prevX >= 5.2 && prevX <= 12.8) || prevZ < -4.2) {
            nx = clamp(nx, 5.6, 12.4);
          } else {
            nz = -4.2;
            nx = clamp(nx, -12.0, 12.4);
          }
        } else if (nz <= 8.6) {
          /* Main old station platform & east crossing approach */
          nx = clamp(nx, -12.0, 12.4);
        } else if (nz < 22.8) {
          /* East street passing south of the railway inn */
          if ((prevX >= 5.6 && prevX <= 12.8) || prevZ > 8.6) {
            nx = clamp(nx, 6.0, 12.4);
          } else {
            nz = 8.6;
            nx = clamp(nx, -12.0, 12.4);
          }
        } else {
          /* South old-town street */
          nx = clamp(nx, -68.0, 68.0);
        }
        return [nx, nz];
      }

      if (activeCityId === "suzhou") {
        /* South moat promenade + central waterside pier + west 3-arch bridge (x=-22) + north gatehouse plaza */
        nz = clamp(nz, -45.6, 32.5);
        if (nz < -39.2) {
          /* North bank ancient gatehouse plaza */
          nx = clamp(nx, -42.0, 42.0);
        } else if (nz < -1.8) {
          var onWestBridge = (Math.abs(prevX + 22.0) <= 3.0) || (prevZ < -8.2);
          var onCenterPier = (Math.abs(prevX) <= 2.15 && prevZ >= -8.4 && nz >= -8.0);
          if (onWestBridge) {
            nx = clamp(nx, -24.1, -19.9);
          } else if (onCenterPier) {
            nx = clamp(nx, -1.85, 1.85);
            nz = Math.max(nz, -7.85);
          } else {
            nz = -1.8;
            nx = clamp(nx, -72.0, 72.0);
          }
        } else {
          nx = clamp(nx, -72.0, 72.0);
        }
        /* Keep clear of the two promenade willow trunks */
        var szTrees = [[-10.6, 0.6], [10.6, 0.6]];
        for (var st = 0; st < szTrees.length; st++) {
          var sdx = nx - szTrees[st][0], sdz = nz - szTrees[st][1];
          var sd = Math.hypot(sdx, sdz);
          if (sd < 0.85) {
            var sinv = sd > 0.0001 ? (0.85 / sd) : 1.0;
            nx = szTrees[st][0] + (sd > 0.0001 ? sdx * sinv : 0);
            nz = szTrees[st][1] + (sd > 0.0001 ? sdz * sinv : 0.85);
          }
        }
        return [nx, nz];
      }

      if (activeCityId === "xitang") {
        /* Extended east & west covered riverside corridors down toward far arch bridge + cross-canal stone bridge */
        nz = clamp(nz, -50.0, 12.0);
        var onBridgeZ = (nz >= -13.85 && nz <= -10.55);
        if (onBridgeZ) {
          nx = clamp(nx, -11.0, 5.05);
        } else {
          if (prevX >= -3.0) {
            var eastMinX = (nz > -2.6 && nz < 0.4) ? 0.62 : 1.05;
            nx = clamp(nx, eastMinX, 5.05);
          } else {
            nx = clamp(nx, -11.0, -7.05);
          }
        }
        /* Keep clear of the small wine table outside the bar */
        var tx = nx - 3.85, tz = nz - 1.2;
        var td = Math.hypot(tx, tz);
        if (td < 0.72) {
          var tinv = td > 0.0001 ? (0.72 / td) : 1.0;
          nx = 3.85 + (td > 0.0001 ? tx * tinv : -0.72);
          nz = 1.2 + (td > 0.0001 ? tz * tinv : 0);
        }
        return [nx, nz];
      }

      /* Nanjing: fine courtyard walls & doorway, plus extended Mochou Road east-west avenue [-46, 46] */
      var inDoorX = Math.abs(nx) < 0.74;
      if (inDoorX && ((prevZ < 7.15 && nz > 6.25) || (prevZ > 7.25 && nz < 8.15)) && walkState.gateTarget < 0.85) {
        walkState.gateTarget = 1.0;
        if (onAutoGate) onAutoGate();
      }
      var gatePassable = inDoorX && walkState.gateOpen > 0.48;
      if (!gatePassable) {
        if (prevZ <= 6.60 && nz > 6.32) nz = 6.32;
        if (prevZ >= 7.80 && nz < 8.08) nz = 8.08;
      } else if (nz > 6.28 && nz < 8.12) {
        nx = clamp(nx, -0.68, 0.68);
      }

      if (nz < 7.20) {
        nx = clamp(nx, -7.12, 7.12);
        nz = clamp(nz, -4.36, 7.19);
        var inStepsX = (nx > -1.96 && nx < 1.48);
        if (!inStepsX) {
          if (prevZ >= -2.72 && nz < -2.62) nz = -2.62;
          if (prevZ <= -3.72 && nz > -3.82) nz = -3.82;
        }
        if (nz > -1.72 && nz < 4.42 && nx > 6.28) nx = 6.28;
        if (nz > -2.42 && nz < -0.28 && nx < -5.28) {
          if (prevX >= -5.28) nx = -5.28;
          else nz = (prevZ < -1.35) ? -2.42 : -0.28;
        }
      } else {
        nx = clamp(nx, -46.0, 46.0);
        nz = clamp(nz, 7.20, 14.60);
      }

      for (var ci = 0; ci < WALK_CIRCLES.length; ci++) {
        var c = WALK_CIRCLES[ci];
        var dx = nx - c.x, dz = nz - c.z;
        var d = Math.hypot(dx, dz);
        if (d < c.r) {
          var inv = d > 0.0001 ? (c.r / d) : 1.0;
          nx = c.x + (d > 0.0001 ? dx * inv : 0);
          nz = c.z + (d > 0.0001 ? dz * inv : c.r);
        }
      }
      return [nx, nz];
    }

    function setMoveKeys(nextKeys) {
      if (!nextKeys) return;
      var anyActive = false;
      for (var k in walkKeys) {
        if (nextKeys[k] !== undefined) {
          walkKeys[k] = nextKeys[k] ? 1 : 0;
          if (walkKeys[k]) anyActive = true;
        }
      }
      if (anyActive && autoTour.active) stopAutoTour();
    }

    function setWalkTuning(next) {
      if (!next) return;
      if (typeof next.moveSpeed === "number" && isFinite(next.moveSpeed)) {
        walkTune.moveSpeed = clamp(next.moveSpeed, 0.4, 3.0);
      }
      if (typeof next.lookSens === "number" && isFinite(next.lookSens)) {
        walkTune.lookSens = clamp(next.lookSens, 0.3, 3.0);
      }
    }

    function standUpFromSeat() {
      if (walkState.posture !== "stand") {
        walkState.posture = "stand";
      }
    }

    function shortestYawTarget(curYaw, desiredYaw) {
      var diff = ((desiredYaw - curYaw + Math.PI) % TAU + TAU) % TAU - Math.PI;
      return curYaw + diff;
    }

    function walkToScreenPoint(clientX, clientY, W, H) {
      if (!isCityWalkable(activeCityId)) return false;
      var fx = camLook[0] - camEye[0], fy = camLook[1] - camEye[1], fz = camLook[2] - camEye[2];
      var fLen = Math.hypot(fx, fy, fz) || 1;
      fx /= fLen; fy /= fLen; fz /= fLen;
      var rx = fy * camUp[2] - fz * camUp[1];
      var ry = fz * camUp[0] - fx * camUp[2];
      var rz = fx * camUp[1] - fy * camUp[0];
      var rLen = Math.hypot(rx, ry, rz) || 1;
      rx /= rLen; ry /= rLen; rz /= rLen;
      var ux = ry * fz - rz * fy, uy = rz * fx - rx * fz, uz = rx * fy - ry * fx;

      var ndcX = (clientX / Math.max(1, W)) * 2.0 - 1.0;
      var ndcY = 1.0 - (clientY / Math.max(1, H)) * 2.0;
      var tanH = Math.tan(lastFovRad * 0.5);
      var dx = fx + rx * (ndcX * lastAspect * tanH) + ux * (ndcY * tanH);
      var dy = fy + ry * (ndcX * lastAspect * tanH) + uy * (ndcY * tanH);
      var dz = fz + rz * (ndcX * lastAspect * tanH) + uz * (ndcY * tanH);
      var dLen = Math.hypot(dx, dy, dz) || 1;
      dx /= dLen; dy /= dLen; dz /= dLen;

      if (dy > -0.008) return false;
      /* Ray-march against city terrain/bridge/stair heights up to 76m so long avenues & piers are one-click reachable */
      var hitT = -1;
      var prevErr = camEye[1] - evalWalkFloorY(camEye[0], camEye[2]);
      for (var st = 0.6; st <= 76.0; st += (st < 14.0 ? 0.45 : 1.15)) {
        var sx = camEye[0] + dx * st;
        var sy = camEye[1] + dy * st;
        var sz = camEye[2] + dz * st;
        var err = sy - evalWalkFloorY(sx, sz);
        if (err <= 0) {
          var stepLen = (st < 14.0 ? 0.45 : 1.15);
          var frac = prevErr / Math.max(0.0001, prevErr - err);
          hitT = st - stepLen * (1.0 - clamp(frac, 0, 1));
          break;
        }
        prevErr = err;
      }
      if (hitT < 0.35 || hitT > 76.0) return false;
      var rawHx = camEye[0] + dx * hitT;
      var rawHz = camEye[2] + dz * hitT;
      /* Keep click destination inside active city walkable envelope */
      var hx = rawHx, hz = rawHz;
      if (activeCityId === "nanjing") {
        hx = clamp(rawHx, -46.0, 46.0);
        hz = clamp(rawHz, -4.35, 14.60);
      } else {
        hx = clamp(rawHx, -98.0, 98.0);
        hz = clamp(rawHz, -56.0, 56.0);
      }
      standUpFromSeat();
      stopAutoTour();
      walkState.pendingAnchorId = null;
      walkState.onPendingArrive = null;
      walkState.walkTarget = { x: hx, z: hz, born: lastFrameSec };
      return true;
    }

    function walkToPoint(tx, tz, pendingAnchorId, onArriveCb) {
      standUpFromSeat();
      stopAutoTour();
      walkState.pendingAnchorId = pendingAnchorId || null;
      walkState.onPendingArrive = onArriveCb || null;
      walkState.walkTarget = { x: tx, z: tz, born: lastFrameSec };
    }

    function performAnchorAction(anchorId) {
      walkState.pendingAnchorId = null;
      walkState.onPendingArrive = null;
      if (anchorId === "rattan_chair") {
        if (walkState.posture === "rattan_chair") {
          walkState.posture = "stand";
          return { action: "stand", sound: "rattan" };
        }
        walkState.walkTarget = null;
        /* Keep stand (x, z) steady so sitting/standing interpolates smoothly with ZERO teleport jump! */
        if (Math.hypot(walkState.x - (-1.78), walkState.z - (-0.12)) > 2.6) {
          walkState.x = -1.78;
          walkState.z = -0.12;
        }
        walkState.posture = "rattan_chair";
        walkState.seatEye = [-2.22, 1.10, 0.42];
        walkState.targetYaw = shortestYawTarget(walkState.targetYaw, -0.42);
        walkState.targetPitch = 0.14;
        return { action: "sit_rattan", sound: "rattan" };
      }
      if (anchorId === "tea_lamp") {
        var curLit = walkState.oilLampUser !== null ? walkState.oilLampUser : !!walkState.lastOilAuto;
        walkState.oilLampUser = !curLit;
        walkState.steamBoost = 1.0;
        return { action: walkState.oilLampUser ? "lamp_on" : "lamp_off", sound: "tea_lamp" };
      }
      if (anchorId === "study_guitar") {
        if (walkState.posture === "veranda_bench") {
          walkState.posture = "stand";
          return { action: "stand", sound: "guitar" };
        }
        walkState.walkTarget = null;
        if (Math.hypot(walkState.x - 2.65, walkState.z - (-3.95)) > 2.8) {
          walkState.x = 2.65;
          walkState.z = -3.95;
        }
        walkState.posture = "veranda_bench";
        walkState.seatEye = [3.35, 1.36, -3.52];
        walkState.targetYaw = shortestYawTarget(walkState.targetYaw, 2.82);
        walkState.targetPitch = -0.02;
        return { action: "sit_veranda", sound: "guitar" };
      }
      if (anchorId === "courtyard_gate") {
        var nextOpen = walkState.gateTarget > 0.55 ? 0.0 : 1.0;
        walkState.gateTarget = nextOpen;
        return { action: nextOpen > 0.5 ? "gate_open" : "gate_close", sound: "gate" };
      }
      if (anchorId === "street_bench") {
        if (walkState.posture === "street_bench") {
          walkState.posture = "stand";
          return { action: "stand", sound: "rattan" };
        }
        walkState.walkTarget = null;
        if (Math.hypot(walkState.x - 4.65, walkState.z - 12.75) > 2.8) {
          walkState.x = 4.65;
          walkState.z = 12.75;
        }
        walkState.posture = "street_bench";
        walkState.seatEye = [4.78, 1.18, 13.42];
        walkState.targetYaw = shortestYawTarget(walkState.targetYaw, 0.32);
        walkState.targetPitch = 0.05;
        return { action: "sit_street", sound: "rattan" };
      }
      if (anchorId === "wall_xiaoai") {
        stopAutoTour();
        standUpFromSeat();
        walkState.manualLookUntil = (lastFrameSec || 0) + 2.5;
        var wx = 3.78 - walkState.x;
        var wz = 7.02 - walkState.z;
        var wy = 3.35 - (walkState.yFloor + STAND_EYE);
        var wH = Math.hypot(wx, wz) || 1;
        walkState.targetYaw = shortestYawTarget(walkState.targetYaw, Math.atan2(-wx, -wz));
        walkState.targetPitch = clamp(Math.atan2(wy, wH), -0.45, 0.72);
        return { action: "look_xiaoai", sound: null };
      }
      if (anchorId === "lj_rattan") {
        if (walkState.posture === "lj_rattan") {
          walkState.posture = "stand";
          return { action: "stand", sound: "rattan" };
        }
        walkState.walkTarget = null;
        walkState.posture = "lj_rattan";
        walkState.seatEye = [-2.20, 7.32, 2.05];
        walkState.targetYaw = shortestYawTarget(walkState.targetYaw, Math.PI);
        walkState.targetPitch = -0.18;
        return { action: "sit_rattan", sound: "rattan" };
      }
      if (anchorId === "lj_stage") {
        stopAutoTour();
        walkState.targetYaw = shortestYawTarget(walkState.targetYaw, -0.65);
        walkState.targetPitch = 0.02;
        return { action: "listen_stage", sound: "guitar" };
      }
      if (anchorId === "lj_veranda") {
        stopAutoTour();
        walkState.targetYaw = shortestYawTarget(walkState.targetYaw, 0.42);
        walkState.targetPitch = 0.24;
        return { action: "chime", sound: "bamboo" };
      }
      if (anchorId === "lj_arch") {
        stopAutoTour();
        walkState.targetYaw = shortestYawTarget(walkState.targetYaw, Math.PI);
        walkState.targetPitch = 0.04;
        return { action: "look_arch", sound: null };
      }
      if (anchorId === "qd_bench") {
        if (walkState.posture === "qd_bench") {
          walkState.posture = "stand";
          return { action: "stand", sound: "rattan" };
        }
        walkState.walkTarget = null;
        walkState.posture = "qd_bench";
        walkState.seatEye = [-5.2, 3.12, -0.95];
        walkState.targetYaw = shortestYawTarget(walkState.targetYaw, 0.26);
        walkState.targetPitch = 0.04;
        return { action: "sit_qd", sound: "rattan" };
      }
      if (anchorId === "qd_pier") {
        stopAutoTour();
        standUpFromSeat();
        walkState.x = 0.0;
        walkState.z = -18.5;
        walkState.targetYaw = shortestYawTarget(walkState.targetYaw, 0.28);
        walkState.targetPitch = 0.04;
        return { action: "look_pier", sound: null };
      }
      if (anchorId === "qd_slope") {
        stopAutoTour();
        standUpFromSeat();
        walkState.walkTarget = null;
        walkState.x = -11.5;
        walkState.z = 7.2;
        walkState.targetYaw = shortestYawTarget(walkState.targetYaw, -0.34);
        walkState.targetPitch = -0.05;
        return { action: "look_slope", sound: null };
      }
      if (anchorId === "xt_bridge") {
        stopAutoTour();
        standUpFromSeat();
        walkState.walkTarget = null;
        walkState.x = -3.0;
        walkState.z = -12.2;
        walkState.targetYaw = shortestYawTarget(walkState.targetYaw, Math.PI);
        walkState.targetPitch = -0.22;
        return { action: "look_bridge", sound: null };
      }
      if (anchorId === "xt_wharf") {
        stopAutoTour();
        standUpFromSeat();
        walkState.walkTarget = null;
        walkState.x = 1.45;
        walkState.z = -1.2;
        walkState.targetYaw = shortestYawTarget(walkState.targetYaw, 1.25);
        walkState.targetPitch = -0.08;
        return { action: "look_wharf", sound: null };
      }
      if (anchorId === "xt_bar") {
        stopAutoTour();
        standUpFromSeat();
        walkState.walkTarget = null;
        walkState.x = 2.85;
        walkState.z = 2.4;
        walkState.targetYaw = shortestYawTarget(walkState.targetYaw, -1.35);
        walkState.targetPitch = 0.02;
        return { action: "look_bar", sound: null };
      }
      return null;
    }

    function triggerJump() {
      if (!isCityWalkable(activeCityId)) return false;
      stopAutoTour();
      if (walkState.posture !== "stand") standUpFromSeat();
      if (walkState.jumpY <= 0.02 && walkState.jumpVy <= 0.01) {
        walkState.jumpVy = 4.8;
        return true;
      }
      return false;
    }

    function addOrbitDelta(dx, dy, altH, isDirectLook) {
      if (overview.active && isCityWalkable(activeCityId)) {
        overview.targetYaw -= dx * 0.0055 * walkTune.lookSens;
        overview.targetPitch = clamp(overview.targetPitch + dy * 0.0042 * walkTune.lookSens, 0.22, 1.18);
        return;
      }
      if (altH !== undefined && altH < 0.85 && isCityWalkable(activeCityId)) {
        if (autoTour.active && (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5)) stopAutoTour();
        walkState.manualLookUntil = (lastFrameSec || 0) + 1.4;
        if (isDirectLook) {
          /* PointerLock / Right-button FPS look: mouse right turns head right, mouse up tilts head up */
          walkState.targetYaw -= dx * 0.0024 * walkTune.lookSens;
          walkState.targetPitch = clamp(walkState.targetPitch - dy * 0.0020 * walkTune.lookSens, -0.68, 0.85);
        } else {
          /* Left-button canvas grab-pan: pull scenery naturally with smooth inertia */
          walkState.targetYaw += dx * 0.0032 * walkTune.lookSens;
          walkState.targetPitch = clamp(walkState.targetPitch + dy * 0.0024 * walkTune.lookSens, -0.68, 0.85);
        }
        return;
      }
      if (altH !== undefined && altH < 1.25) {
        var yawLimit = altH < 0.7 ? 0.50 : 0.62;
        var pitchMin = altH < 0.7 ? -0.14 : -0.22;
        var pitchMax = altH < 0.7 ? 0.28 : 0.26;
        targetSceneYaw = clamp(targetSceneYaw - dx * 0.0036, -yawLimit, yawLimit);
        targetScenePitch = clamp(targetScenePitch + dy * 0.0024, pitchMin, pitchMax);
        return;
      }
      targetYaw = clamp(targetYaw - dx * 0.0042, -1.65, 1.65);
      targetPitch = clamp(targetPitch + dy * 0.0030, -0.36, 0.48);
    }

    function resetOrbit() {
      targetYaw = 0; targetPitch = 0;
      targetSceneYaw = 0; targetScenePitch = 0;
      if (isCityWalkable(activeCityId)) {
        standUpFromSeat();
        walkState.targetPitch = 0.02;
      }
    }

    function setCruiseWalk(on) {
      cruiseWalkActive = !!on;
      if (cruiseWalkActive) {
        if (autoTour.active) stopAutoTour();
        standUpFromSeat();
        walkState.walkTarget = null;
      }
    }

    function resetWalkForCity(cityId) {
      var cid = cityId || activeCityId;
      activeCityId = cid;
      stopAutoTour();
      var sp = CITY_SPAWNS[cid] || CITY_SPAWNS.nanjing;
      walkState.posture = "stand";
      walkState.seatBlend = 0;
      walkState.walkTarget = null;
      walkState.pendingAnchorId = null;
      walkState.onPendingArrive = null;
      walkState.x = sp.x;
      walkState.z = sp.z;
      walkState.yFloor = evalWalkFloorY(sp.x, sp.z);
      walkState.vx = 0;
      walkState.vz = 0;
      walkState.yaw = sp.yaw;
      walkState.pitch = sp.pitch;
      walkState.targetYaw = sp.yaw;
      walkState.targetPitch = sp.pitch;
      walkState.blockedSec = 0;
    }

    function resetWalkPosition() {
      resetWalkForCity(activeCityId);
    }

    /* Bind shared atmospheric & sky uniforms to any active program */
    function bindAirUniforms(p, env) {
      var u = p.u;
      if (u.uNoise) {
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, noiseTex);
        gl.uniform1i(u.uNoise, 0);
      }
      if (u.uTime)         gl.uniform1f(u.uTime, env.timeSec);
      if (u.uCamPos)       gl.uniform3f(u.uCamPos, camEye[0], camEye[1], camEye[2]);
      if (u.uSkyZenith)    gl.uniform3fv(u.uSkyZenith, env.skyZenith);
      if (u.uSkyMid)       gl.uniform3fv(u.uSkyMid, env.skyMid);
      if (u.uSkyHorizon)   gl.uniform3fv(u.uSkyHorizon, env.skyHorizon);
      if (u.uSkyGlow)      gl.uniform3fv(u.uSkyGlow, env.skyGlow);
      if (u.uSunDir)       gl.uniform3fv(u.uSunDir, env.sunDir);
      if (u.uSolarAlt)     gl.uniform1f(u.uSolarAlt, env.solarAlt);
      if (u.uStarStrength) gl.uniform1f(u.uStarStrength, env.starStrength);
      if (u.uMistStrength) gl.uniform1f(u.uMistStrength, env.mistStrength);
      if (u.uHighMix)      gl.uniform1f(u.uHighMix, env.highMix);
      if (u.uDreamMode)    gl.uniform1f(u.uDreamMode, env.dreamMode);
      if (u.uRain)         gl.uniform1f(u.uRain, env.rain);
      if (u.uSnow)         gl.uniform1f(u.uSnow, env.snow);
      if (u.uWind)         gl.uniform1f(u.uWind, env.wind);
    }

    function blitPass(progObj, targetFbo, srcTex, extraFn) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, targetFbo ? targetFbo.fbo : null);
      gl.viewport(0, 0, targetFbo ? targetFbo.w : fbW, targetFbo ? targetFbo.h : fbH);
      gl.useProgram(progObj.prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, srcTex);
      gl.uniform1i(progObj.u.uTex, 0);
      if (extraFn) extraFn(progObj.u);
      gl.bindVertexArray(quadVao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    /* -----------------------------------------------------------------------
       9. MAIN FRAME RENDER & 3D -> 2D SCREEN PROJECTION FOR UI PICKING
       ----------------------------------------------------------------------- */
    function renderFrame(params) {
      var timeSec = params.timeSec;
      var dt = Math.min(0.05, Math.max(0.001, timeSec - (lastFrameSec || timeSec)));
      lastFrameSec = timeSec;

      var W = params.width, H = params.height;
      resize(W, H, params.dpr);

      var altH = params.altitudeH;
      var pal = params.palette;
      var solar = params.solar;
      var gust = params.gust;
      var reduced = params.reducedMotion;
      activeCityId = params.city.id;
      var activeCityMesh = getCityMesh(activeCityId);
      var isWalkable = !!activeCityMesh.walkable;
      var isCinema = !!params.cinemaMode;
      var walkMix = isWalkable ? (1.0 - smoothstep(0.02, 0.58, altH)) : 0.0;
      var cinemaHud = null;

      /* Smooth orbit damping */
      orbitYaw += (targetYaw - orbitYaw) * (1 - Math.exp(-dt * 6.5));
      orbitPitch += (targetPitch - orbitPitch) * (1 - Math.exp(-dt * 6.5));
      sceneYaw += (targetSceneYaw - sceneYaw) * (1 - Math.exp(-dt * 6.5));
      scenePitch += (targetScenePitch - scenePitch) * (1 - Math.exp(-dt * 6.5));
      if (altH < 1.25) {
        targetYaw *= Math.exp(-dt * 1.8);
        targetPitch *= Math.exp(-dt * 1.8);
      } else {
        targetSceneYaw *= Math.exp(-dt * 1.8);
        targetScenePitch *= Math.exp(-dt * 1.8);
      }

      /* Update First-Person Walking & Daily Ritual Physics when in Walkable City (skipped in Cinema Vignette mode) */
      if (isWalkable && !isCinema) {
        /* Story Auto-Tour Director: six-city effortless stroll choreography */
        var citySteps = CITY_STORY_STEPS[activeCityId] || CITY_STORY_STEPS.nanjing;
        if (autoTour.active && autoTour.step < citySteps.length) {
          var st = citySteps[autoTour.step];
          autoTour.stepTime += dt;
          if (st.type === "walk") {
            if (walkState.posture !== "stand") standUpFromSeat();
            var wdx = st.x - walkState.x, wdz = st.z - walkState.z;
            var wDist = Math.hypot(wdx, wdz);
            /* Auto-open Nanjing courtyard gate smoothly if walking toward doorway */
            if (activeCityId === "nanjing" && Math.abs(st.x) < 0.7 && ((walkState.z < 7.0 && st.z > 7.2) || (walkState.z > 7.4 && st.z < 6.8))) {
              if (walkState.gateTarget < 0.9) {
                walkState.gateTarget = 1.0;
                if (params.onGateCreak) params.onGateCreak();
              }
            }
            if (wDist < 0.35 || autoTour.stepTime > 16.0) {
              autoTour.step++;
              autoTour.stepTime = 0;
            } else {
              walkState.walkTarget = { x: st.x, z: st.z, born: timeSec, spd: st.spd || 2.0 };
              walkState.manualLookUntil = 0;
              var tourHeading = Math.atan2(-wdx, -wdz);
              var tYaw = shortestYawTarget(walkState.targetYaw, tourHeading);
              walkState.targetYaw += (tYaw - walkState.targetYaw) * (1.0 - Math.exp(-dt * 2.6));
              walkState.targetPitch += (0.02 - walkState.targetPitch) * (1.0 - Math.exp(-dt * 2.0));
            }
          } else if (st.type === "look") {
            walkState.walkTarget = null;
            var lYaw = shortestYawTarget(walkState.targetYaw, st.yaw);
            walkState.targetYaw += (lYaw - walkState.targetYaw) * (1.0 - Math.exp(-dt * 1.9));
            walkState.targetPitch += (st.pitch - walkState.targetPitch) * (1.0 - Math.exp(-dt * 1.8));
            if (autoTour.stepTime >= st.dur) {
              autoTour.step++;
              autoTour.stepTime = 0;
            }
          } else if (st.type === "sit_rattan") {
            if (walkState.posture !== "rattan_chair") {
              performAnchorAction("rattan_chair");
            }
            var sPan = Math.sin(autoTour.stepTime * 0.75) * 0.28;
            walkState.targetYaw = shortestYawTarget(walkState.targetYaw, -0.42 + sPan);
            walkState.targetPitch = 0.12 + Math.sin(autoTour.stepTime * 0.52) * 0.08;
            if (autoTour.stepTime >= st.dur) {
              autoTour.step++;
              autoTour.stepTime = 0;
            }
          } else if (st.type === "play_guitar") {
            if (walkState.posture !== "veranda_bench") {
              performAnchorAction("study_guitar");
              if (params.onGuitarSong) params.onGuitarSong(true);
            }
            /* Gently sway gaze across courtyard & Xiao Ai on the south-east wall while playing */
            var gPan = Math.sin(autoTour.stepTime * 0.42) * 0.32;
            walkState.targetYaw = shortestYawTarget(walkState.targetYaw, 2.95 + gPan);
            walkState.targetPitch = 0.06 + Math.sin(autoTour.stepTime * 0.35) * 0.06;
            if (autoTour.stepTime >= st.dur) {
              if (params.onGuitarSong) params.onGuitarSong(false);
              autoTour.step++;
              autoTour.stepTime = 0;
            }
          } else if (st.type === "stand") {
            standUpFromSeat();
            if (autoTour.stepTime >= st.dur) {
              autoTour.step++;
              autoTour.stepTime = 0;
            }
          } else if (st.type === "open_gate") {
            walkState.walkTarget = null;
            if (walkState.gateTarget < 0.95) {
              walkState.gateTarget = 1.0;
              if (params.onGateCreak) params.onGateCreak();
            }
            var gYaw = shortestYawTarget(walkState.targetYaw, st.yaw);
            walkState.targetYaw += (gYaw - walkState.targetYaw) * (1.0 - Math.exp(-dt * 3.0));
            walkState.targetPitch += (st.pitch - walkState.targetPitch) * (1.0 - Math.exp(-dt * 2.4));
            if (autoTour.stepTime >= st.dur && walkState.gateOpen > 0.72) {
              autoTour.step++;
              autoTour.stepTime = 0;
            }
          } else if (st.type === "ascend") {
            walkState.walkTarget = null;
            var aFrac = clamp(autoTour.stepTime / Math.max(0.5, st.dur), 0, 1);
            var aEase = aFrac * aFrac * (3.0 - 2.0 * aFrac);
            if (autoTour.onAlt) autoTour.onAlt(lerp(0.0, st.alt, aEase));
            if (aFrac >= 1.0) {
              stopAutoTour();
            }
          }
        } else if (autoTour.active && autoTour.step >= citySteps.length) {
          /* Cleanly conclude stroll route */
          stopAutoTour();
        }

        if (altH < 0.45 && (walkKeys.turnL || walkKeys.turnR)) {
          walkState.targetYaw += (walkKeys.turnL - walkKeys.turnR) * 1.55 * walkTune.lookSens * dt;
          walkState.manualLookUntil = timeSec + 0.6;
        }
        var lookLerp = 1.0 - Math.exp(-dt * 11.5);
        walkState.yaw += (walkState.targetYaw - walkState.yaw) * lookLerp;
        walkState.pitch += (walkState.targetPitch - walkState.pitch) * lookLerp;
        walkState.gateOpen += (walkState.gateTarget - walkState.gateOpen) * (1.0 - Math.exp(-dt * 3.8));
        if (walkState.steamBoost > 0) walkState.steamBoost = Math.max(0, walkState.steamBoost - dt * 0.04);

        var moveF = (altH < 0.42 && !overview.active) ? ((walkKeys.fwd || cruiseWalkActive ? 1 : 0) - walkKeys.back) : 0;
        var moveR = (altH < 0.42 && !overview.active) ? (walkKeys.right - walkKeys.left) : 0;
        if (overview.active && altH < 0.65) {
          /* Effortless diorama orbit controls: A/D orbit 360°, W/S zoom closer/farther */
          overview.targetYaw += (walkKeys.right - walkKeys.left) * 1.45 * walkTune.lookSens * dt;
          overview.targetRadius = clamp(overview.targetRadius - (walkKeys.fwd - walkKeys.back) * 9.5 * walkTune.moveSpeed * dt, 9.5, 29.0);
          overview.targetYaw += (walkKeys.turnL - walkKeys.turnR) * 1.45 * dt;
        }
        overview.blend += ((overview.active ? 1.0 : 0.0) - overview.blend) * (1.0 - Math.exp(-dt * 4.5));
        overview.yaw += (overview.targetYaw - overview.yaw) * (1.0 - Math.exp(-dt * 8.5));
        overview.pitch += (overview.targetPitch - overview.pitch) * (1.0 - Math.exp(-dt * 8.5));
        overview.radius += (overview.targetRadius - overview.radius) * (1.0 - Math.exp(-dt * 7.5));
        if (moveF !== 0 || moveR !== 0) {
          walkState.walkTarget = null;
          walkState.pendingAnchorId = null;
          walkState.onPendingArrive = null;
          standUpFromSeat();
        }

        var desVx = 0, desVz = 0;
        var maxSpd = (walkKeys.sprint ? 6.2 : 3.65) * walkTune.moveSpeed;
        if (moveF !== 0 || moveR !== 0) {
          var fwdX = -Math.sin(walkState.yaw), fwdZ = -Math.cos(walkState.yaw);
          var rgtX =  Math.cos(walkState.yaw), rgtZ = -Math.sin(walkState.yaw);
          var mx = fwdX * moveF + rgtX * moveR;
          var mz = fwdZ * moveF + rgtZ * moveR;
          var mLen = Math.hypot(mx, mz) || 1;
          desVx = (mx / mLen) * maxSpd;
          desVz = (mz / mLen) * maxSpd;
        } else if (walkState.walkTarget && altH < 0.42 && walkState.posture === "stand") {
          var tdx = walkState.walkTarget.x - walkState.x;
          var tdz = walkState.walkTarget.z - walkState.z;
          var tDist = Math.hypot(tdx, tdz);
          if (tDist < 0.28) {
            var arrivedCb = walkState.onPendingArrive;
            walkState.walkTarget = null;
            walkState.pendingAnchorId = null;
            walkState.onPendingArrive = null;
            walkState.blockedSec = 0;
            if (arrivedCb) arrivedCb();
          } else {
            var targetCap = (walkState.walkTarget.spd || 3.85) * walkTune.moveSpeed;
            var arriveSpd = Math.min(targetCap, 1.35 + tDist * 1.55);
            desVx = (tdx / tDist) * arriveSpd;
            desVz = (tdz / tDist) * arriveSpd;
            /* Naturally turn head toward walking destination (unless user is actively looking around!) */
            if (timeSec > walkState.manualLookUntil && tDist > 0.45) {
              var walkHeadingYaw = Math.atan2(-tdx, -tdz);
              var desiredYaw = shortestYawTarget(walkState.targetYaw, walkHeadingYaw);
              walkState.targetYaw += (desiredYaw - walkState.targetYaw) * (1.0 - Math.exp(-dt * 4.2));
              walkState.targetPitch += (0.01 - walkState.targetPitch) * (1.0 - Math.exp(-dt * 2.4));
            }
          }
        }

        var isAccelerating = (desVx !== 0 || desVz !== 0);
        var velLerp = 1.0 - Math.exp(-dt * (isAccelerating ? 15.0 : 14.0));
        walkState.vx += (desVx - walkState.vx) * velLerp;
        walkState.vz += (desVz - walkState.vz) * velLerp;
        var spd = Math.hypot(walkState.vx, walkState.vz);

        if (spd > 0.012 && walkState.posture === "stand") {
          var prevX = walkState.x, prevZ = walkState.z;
          var candX = prevX + walkState.vx * dt;
          var candZ = prevZ + walkState.vz * dt;
          var resXZ = resolveWalkCollision(prevX, prevZ, candX, candZ, params.onGateCreak);
          var moved = Math.hypot(resXZ[0] - prevX, resXZ[1] - prevZ);
          walkState.x = resXZ[0];
          walkState.z = resXZ[1];
          if (walkState.walkTarget) {
            if (moved < spd * dt * 0.16) {
              walkState.blockedSec = (walkState.blockedSec || 0) + dt;
              if (walkState.blockedSec > 0.35) {
                var blockedCb = walkState.onPendingArrive;
                walkState.walkTarget = null;
                walkState.pendingAnchorId = null;
                walkState.onPendingArrive = null;
                walkState.blockedSec = 0;
                if (blockedCb) blockedCb();
              }
            } else {
              walkState.blockedSec = 0;
            }
          }
          walkState.stepDist += moved;
          if (walkState.stepDist >= 1.28) {
            walkState.stepDist = 0;
            if (params.onFootstep) {
              var onWood = (walkState.z < -3.22 && Math.abs(walkState.x) < 8.1);
              params.onFootstep(onWood ? "wood" : "stone", clamp(spd / 3.2, 0.28, 0.9));
            }
          }
        }

        var floorTarget = evalWalkFloorY(walkState.x, walkState.z);
        walkState.yFloor += (floorTarget - walkState.yFloor) * (1.0 - Math.exp(-dt * 12.0));
        if (walkState.jumpY > 0 || walkState.jumpVy > 0) {
          walkState.jumpY += walkState.jumpVy * dt;
          walkState.jumpVy -= 13.8 * dt;
          if (walkState.jumpY <= 0) {
            walkState.jumpY = 0;
            if (walkState.jumpVy < -2.0 && params.onFootstep) {
              var landWood = (walkState.z < -3.22 && Math.abs(walkState.x) < 8.1);
              params.onFootstep(landWood ? "wood" : "stone", 0.62);
            }
            walkState.jumpVy = 0;
          }
        }
        var targetBobAmp = (!reduced && walkState.posture === "stand" && walkState.jumpY < 0.02) ? clamp(spd / 3.0, 0, 1) : 0;
        walkState.bobAmp += (targetBobAmp - walkState.bobAmp) * (1.0 - Math.exp(-dt * 9.0));
        walkState.bobPhase += dt * (4.2 + spd * 1.15);
        var targetSeat = walkState.posture === "stand" ? 0.0 : 1.0;
        walkState.seatBlend += (targetSeat - walkState.seatBlend) * (1.0 - Math.exp(-dt * 4.2));
      }

      /* Compute continuous Hermite rail camera position & look target */
      evalCameraRail(altH, railEye, railLook);
      camEye[0] = railEye[0]; camEye[1] = railEye[1]; camEye[2] = railEye[2];
      camLook[0] = railLook[0]; camLook[1] = railLook[1]; camLook[2] = railLook[2];

      var aspect = Math.max(0.2, W / Math.max(1, H));
      /* Aspect-adaptive pullback so square/narrow viewports (~980px or portrait) never clip Lijiang..Qingdao or guardian rings */
      var narrowPull = clamp(1.54 / Math.max(0.56, aspect), 1.0, 1.92);
      var pullMix = smoothstep(0.24, 0.86, altH);
      if (narrowPull > 1.001 && pullMix > 0.001) {
        var kPull = lerp(1.0, narrowPull, pullMix);
        camEye[0] = camLook[0] + (camEye[0] - camLook[0]) * kPull;
        camEye[1] = camLook[1] + (camEye[1] - camLook[1]) * kPull;
        camEye[2] = camLook[2] + (camEye[2] - camLook[2]) * kPull;
      }

      /* Dwell upward glance in h = 0 + subtle pointer parallax */
      var pxOff = (params.pointerX - 0.5) * 2.0;
      var pyOff = (params.pointerY - 0.5) * 2.0;
      var groundWeight = 1.0 - smoothstep(0.0, 0.75, altH);
      var skyWeight = smoothstep(1.35, 1.95, altH);

      if (!isWalkable) {
        camLook[1] += params.dwellRatio * 5.2 * groundWeight;
        camEye[0] += pxOff * (1.8 * groundWeight + 8.0 * (1 - groundWeight - skyWeight));
        camEye[1] -= pyOff * (1.0 * groundWeight + 4.0 * (1 - groundWeight));
      } else {
        camEye[0] += pxOff * 8.0 * (1 - groundWeight - skyWeight);
        camEye[1] -= pyOff * 4.0 * (1 - groundWeight);
      }

      /* Bounded scenic orbit for non-walkable ground (h = 0) & solar survey map (h = 1) */
      if (skyWeight < 0.99 && (!isWalkable || altH > 0.35) && (Math.abs(sceneYaw) > 0.0005 || Math.abs(scenePitch) > 0.0005)) {
        var sceneMix = (1.0 - skyWeight) * (isWalkable ? (1.0 - walkMix) : 1.0);
        var mapWeight = 1.0 - groundWeight - skyWeight;
        var sYaw = sceneYaw * sceneMix * (0.92 * groundWeight + 0.72 * Math.max(0, mapWeight) + 0.55 * (1 - groundWeight - Math.max(0, mapWeight)));
        var sPitch = scenePitch * sceneMix;
        var pivX = lerp(0, 12, smoothstep(0.35, 1.0, altH));
        var pivY = lerp(11.0, -140.0, smoothstep(0.35, 1.0, altH));
        var pivZ = lerp(-34.0, -76.0, smoothstep(0.35, 1.0, altH));
        var sdx = camEye[0] - pivX;
        var sdy = camEye[1] - pivY;
        var sdz = camEye[2] - pivZ;
        var sRad = Math.hypot(sdx, sdz);
        var sBaseAng = Math.atan2(sdx, sdz) + sYaw;
        camEye[0] = pivX + Math.sin(sBaseAng) * sRad;
        camEye[2] = pivZ + Math.cos(sBaseAng) * sRad;
        camEye[1] = pivY + sdy + sPitch * lerp(42.0, 150.0, smoothstep(0.35, 1.0, altH));
        if (groundWeight > 0.5 && camEye[1] < 9.0) camEye[1] = 9.0;
        camLook[0] += Math.sin(sYaw) * lerp(26.0, 48.0, smoothstep(0.35, 1.0, altH));
        camLook[1] -= sPitch * lerp(14.0, 42.0, smoothstep(0.35, 1.0, altH));
      }

      /* Seamless Steadicam First-Person Eye / Cinema Vignette <-> High-Altitude Hermite Rail Blend */
      if (walkMix > 0.001 && isCinema) {
        if (cinemaState.cityId !== activeCityId) {
          cinemaState.cityId = activeCityId;
          cinemaState.idx = 0;
          cinemaState.age = 0;
        }
        var cShots = getCinemaShots(activeCityId);
        if (cinemaState.idx >= cShots.length) cinemaState.idx = 0;
        if (!reduced && altH < 0.35) {
          cinemaState.age += dt;
          if (!cinemaState.locked && cinemaState.age >= CINEMA_SHOT_DUR) {
            cinemaState.age = 0;
            cinemaState.idx = (cinemaState.idx + 1) % cShots.length;
          }
        }
        var sh = cShots[cinemaState.idx];
        var rawT = reduced ? 0.38 : (cinemaState.locked
          ? (0.5 - 0.5 * Math.cos(cinemaState.age * 0.22))
          : clamp(cinemaState.age / CINEMA_SHOT_DUR, 0, 1));
        /* Gentle ease-in/out only at very ends so middle 85% is calm steady dolly */
        var dollyT = lerp(rawT, rawT * rawT * (3.0 - 2.0 * rawT), 0.32);
        var cEyeX = lerp(sh.from[0], sh.to[0], dollyT);
        var cEyeY = lerp(sh.from[1], sh.to[1], dollyT) + (reduced ? 0 : Math.sin(timeSec * 0.85) * 0.012);
        var cEyeZ = lerp(sh.from[2], sh.to[2], dollyT);
        var cLookX = lerp(sh.lookFrom[0], sh.lookTo[0], dollyT);
        var cLookY = lerp(sh.lookFrom[1], sh.lookTo[1], dollyT);
        var cLookZ = lerp(sh.lookFrom[2], sh.lookTo[2], dollyT);

        /* Subtle +-3 deg breathing parallax from pointer when motion enabled */
        if (!reduced) {
          var ldx = cLookX - cEyeX, ldy = cLookY - cEyeY, ldz = cLookZ - cEyeZ;
          var lLen = Math.hypot(ldx, ldy, ldz) || 1;
          var yawOff = -pxOff * 0.052;
          var pitchOff = -pyOff * 0.036;
          var cosY = Math.cos(yawOff), sinY = Math.sin(yawOff);
          var rdx = ldx * cosY - ldz * sinY;
          var rdz = ldx * sinY + ldz * cosY;
          cLookX = cEyeX + rdx;
          cLookY = cEyeY + ldy + pitchOff * lLen;
          cLookZ = cEyeZ + rdz;
        }
        camEye[0] = lerp(camEye[0], cEyeX, walkMix);
        camEye[1] = lerp(camEye[1], cEyeY, walkMix);
        camEye[2] = lerp(camEye[2], cEyeZ, walkMix);
        camLook[0] = lerp(camLook[0], cLookX, walkMix);
        camLook[1] = lerp(camLook[1], cLookY, walkMix);
        camLook[2] = lerp(camLook[2], cLookZ, walkMix);
        /* Keep walkState synced near camera so shadow frustum & floor height track cinema shot */
        walkState.x = cEyeX;
        walkState.z = cEyeZ;
        walkState.yFloor = evalWalkFloorY(cEyeX, cEyeZ);

        /* Soft mist/black transition veil near shot boundaries (0 in reduced motion or locked) */
        var fadeIn = smoothstep(0.0, 1.15, cinemaState.age);
        var fadeOut = cinemaState.locked ? 1.0 : (1.0 - smoothstep(CINEMA_SHOT_DUR - 1.15, CINEMA_SHOT_DUR, cinemaState.age));
        var veilAlpha = (reduced || altH > 0.35) ? 0.0 : clamp(1.0 - Math.min(fadeIn, fadeOut), 0, 1) * 0.62 * walkMix;
        cinemaHud = {
          idx: cinemaState.idx,
          total: cShots.length,
          title: sh.title,
          locked: cinemaState.locked,
          fadeAlpha: veilAlpha
        };
      } else if (walkMix > 0.001) {
        var breatheY = reduced ? 0 : Math.sin(timeSec * 1.18) * 0.005;
        var bobY = reduced ? 0 : (Math.sin(walkState.bobPhase) * 0.019 * walkState.bobAmp);
        var bobSway = reduced ? 0 : (Math.cos(walkState.bobPhase * 0.5) * 0.007 * walkState.bobAmp);
        var standEyeX = walkState.x + Math.cos(walkState.yaw) * bobSway;
        var standEyeY = walkState.yFloor + walkState.jumpY + STAND_EYE + breatheY + bobY;
        var standEyeZ = walkState.z - Math.sin(walkState.yaw) * bobSway;

        var sCurve = walkState.seatBlend * walkState.seatBlend * (3.0 - 2.0 * walkState.seatBlend);
        var fpEyeX = lerp(standEyeX, walkState.seatEye[0], sCurve);
        var fpEyeY = lerp(standEyeY, walkState.seatEye[1] + breatheY * 0.5, sCurve);
        var fpEyeZ = lerp(standEyeZ, walkState.seatEye[2], sCurve);

        var effPitch = clamp(walkState.pitch, -0.72, 0.88);
        var effYaw = walkState.yaw;
        var cp = Math.cos(effPitch), sp2 = Math.sin(effPitch);
        var lookDist = 14.0;
        var fpLookX = fpEyeX - Math.sin(effYaw) * cp * lookDist;
        var fpLookY = fpEyeY + sp2 * lookDist;
        var fpLookZ = fpEyeZ - Math.cos(effYaw) * cp * lookDist;

        camEye[0] = lerp(camEye[0], fpEyeX, walkMix);
        camEye[1] = lerp(camEye[1], fpEyeY, walkMix);
        camEye[2] = lerp(camEye[2], fpEyeZ, walkMix);
        camLook[0] = lerp(camLook[0], fpLookX, walkMix);
        camLook[1] = lerp(camLook[1], fpLookY, walkMix);
        camLook[2] = lerp(camLook[2], fpLookZ, walkMix);

        if (overview.blend > 0.002) {
          var ovCx = (activeCityId === "xitang" ? -3.0 : (activeCityId === "xuzhou" ? -1.5 : 0.0));
          var ovCy = (activeCityId === "lijiang" ? 6.8 : (activeCityId === "qingdao" ? 2.4 : (activeCityId === "xitang" || activeCityId === "suzhou" || activeCityId === "xuzhou" ? 2.6 : 1.15)));
          var ovCz = (activeCityId === "lijiang" ? 2.6 : (activeCityId === "qingdao" ? -6.5 : (activeCityId === "xitang" ? -5.5 : (activeCityId === "suzhou" ? -4.0 : (activeCityId === "xuzhou" ? -2.5 : 1.10)))));
          var cpO = Math.cos(overview.pitch), spO = Math.sin(overview.pitch);
          var ovEyeX = ovCx + Math.sin(overview.yaw) * cpO * overview.radius;
          var ovEyeY = ovCy + spO * overview.radius;
          var ovEyeZ = ovCz + Math.cos(overview.yaw) * cpO * overview.radius;
          var ob = overview.blend * walkMix;
          camEye[0] = lerp(camEye[0], ovEyeX, ob);
          camEye[1] = lerp(camEye[1], ovEyeY, ob);
          camEye[2] = lerp(camEye[2], ovEyeZ, ob);
          camLook[0] = lerp(camLook[0], ovCx, ob);
          camLook[1] = lerp(camLook[1], ovCy, ob);
          camLook[2] = lerp(camLook[2], ovCz, ob);
        }
      }

      /* Full 3D spherical orbit around CITADEL_CENTER when in Sky City (h -> 2) */
      if (skyWeight > 0.01) {
        var idleSpin = reduced ? 0 : Math.sin(timeSec * 0.09) * 0.08;
        var yaw = (orbitYaw + pxOff * 0.14 + idleSpin) * skyWeight;
        var pitch = (orbitPitch + pyOff * 0.09) * skyWeight;
        var dx = camEye[0] - CITADEL_CENTER[0];
        var dy = camEye[1] - CITADEL_CENTER[1];
        var dz = camEye[2] - CITADEL_CENTER[2];
        var rad = Math.hypot(dx, dz);
        var baseAng = Math.atan2(dx, dz) + yaw;
        camEye[0] = CITADEL_CENTER[0] + Math.sin(baseAng) * rad * Math.cos(pitch);
        camEye[2] = CITADEL_CENTER[2] + Math.cos(baseAng) * rad * Math.cos(pitch);
        camEye[1] = CITADEL_CENTER[1] + dy + Math.sin(pitch) * rad * 0.65;
      }

      var railFovDeg = aspect < 0.85 ? 54 : 42;
      /* Cinematic 48° natural human-eye lens (eliminates wide-angle distortion & wall crowding) */
      var walkFovDeg = aspect < 0.85 ? 58 : 48;
      var fovDeg = lerp(railFovDeg, walkFovDeg, walkMix);
      var nearClip = lerp(1.2, 0.18, walkMix);
      lastFovRad = fovDeg * Math.PI / 180;
      lastAspect = aspect;
      mat4Perspective(mProj, lastFovRad, aspect, nearClip, 2400.0);
      mat4LookAt(mView, camEye, camLook, camUp);
      mViewRot.set(mView);
      mViewRot[12] = mViewRot[13] = mViewRot[14] = 0;
      mat4Mul(mVP, mProj, mView);

      /* Convert RGB [0..255] palette -> linear-ish normalized [0..1] floats */
      var n3 = function (rgb) { return [rgb[0] / 255, rgb[1] / 255, rgb[2] / 255]; };
      var sunEl = solar.alt * Math.PI / 180;
      var legacyAz = ((solar.trueSolarMin / 1440) * TAU) - Math.PI;
      var legacySunDir = [
        Math.sin(legacyAz) * Math.cos(sunEl),
        Math.sin(sunEl),
        -Math.cos(legacyAz) * Math.cos(sunEl)
      ];
      /* True Northern-Hemisphere Southern Solar Arc for 360° Walkable Jiangnan Courtyard (+X=East, +Z=South, -X=West) */
      var southAz = ((solar.trueSolarMin - 720) / 1440) * TAU;
      var compassSunDir = [
        -Math.sin(southAz) * Math.cos(sunEl),
        Math.sin(sunEl),
        Math.cos(southAz) * Math.cos(sunEl)
      ];
      var sDx = lerp(legacySunDir[0], compassSunDir[0], walkMix);
      var sDy = lerp(legacySunDir[1], compassSunDir[1], walkMix);
      var sDz = lerp(legacySunDir[2], compassSunDir[2], walkMix);
      var sDL = Math.hypot(sDx, sDy, sDz) || 1;
      var sunDir = [sDx / sDL, sDy / sDL, sDz / sDL];
      var cityLatRad = (params.city.lat || 26.87) * Math.PI / 180;
      var poleDir = [0, Math.sin(cityLatRad), -Math.cos(cityLatRad)];
      var moonDir = walkMix > 0.5 ? [-0.38, 0.58, 0.72] : [0.44, 0.56, -0.70];

      var dreamMode = clamp(params.dreamMode || 0, 0, 1);
      var env = {
        timeSec: timeSec,
        skyZenith: n3(pal.zenith),
        skyMid: n3(pal.mid),
        skyHorizon: n3(pal.horizon),
        skyGlow: n3(pal.glow),
        sunDir: sunDir,
        solarAlt: solar.alt,
        starStrength: pal.star,
        mistStrength: pal.mist,
        highMix: smoothstep(0.68, 1.88, altH),
        dreamMode: dreamMode,
        rain: clamp(params.rain || 0, 0, 1),
        snow: clamp(params.snow || 0, 0, 1),
        wind: clamp(params.wind || 0, 0, 1)
      };

      /* Foreground close window-frame retreat as camera flies out of the h = 0 window (disabled in 1:1 walkable courtyard) */
      var frameRetreat = isWalkable ? 0.0 : smoothstep(0.03, 0.24, altH);
      var eaveShiftY = frameRetreat * 38.0;
      var sillShiftY = -frameRetreat * 24.0;
      var frameShiftZ = frameRetreat * 82.0;

      /* Update dynamic 3D bones (lantern, bamboo, courtyard wooden doors, Wutong canopy, Xuzhou train, astrolabes & guardian rings) */
      var lanternWorldPos = [1.85, 19.5, 25.95];
      var lanternPower = 0;

      if (activeCityMesh.lanternPivot) {
        var lp = activeCityMesh.lanternPivot;
        if (lp.fixed) {
          lanternWorldPos = [lp.x, lp.y, lp.z];
          lanternPower = Math.max(0.35, pal.lamp) * 1.4;
        } else {
          var swZ = reduced ? 0 : (Math.sin(timeSec * 1.08 + 0.5) * 0.055 + gust * 0.088);
          var swX = reduced ? 0 : (Math.cos(timeSec * 0.83 + 1.1) * 0.028);
          mat4PivotEuler(tmpBone, lp.x, lp.y, lp.z, swX, swZ * 0.4, swZ, 0, eaveShiftY, frameShiftZ);
          bonesFlat.set(tmpBone, lp.bone * 16);
          var drop = lp.y - lp.bodyY;
          lanternWorldPos = [lp.x + Math.sin(swZ) * drop, lp.bodyY + eaveShiftY, lp.z + frameShiftZ];
          lanternPower = pal.lamp * (isWalkable ? 1.15 : (1.65 * (1.0 - frameRetreat)));
        }
      }

      if (isWalkable) {
        /* Bones 2 & 3: Double wooden courtyard doors swinging smoothly inward (±1.42 rad) */
        var gateAng = walkState.gateOpen * 1.42;
        mat4PivotEuler(tmpBone, -1.05, 0.0, 7.20, 0,  gateAng, 0, 0, 0, 0);
        bonesFlat.set(tmpBone, 2 * 16);
        mat4PivotEuler(tmpBone,  1.05, 0.0, 7.20, 0, -gateAng, 0, 0, 0, 0);
        bonesFlat.set(tmpBone, 3 * 16);

        /* Bone 4: Wind-breathing French Wutong umbrella canopy (casts swaying dappled shadows!) */
        var windEnv4 = 0.65 + 0.35 * Math.sin(timeSec * 1.45 - 0.8);
        var canSwayZ = reduced ? 0 : (Math.sin(timeSec * 0.68 + 0.3) * 0.018 + (gust + env.wind * 0.55 * windEnv4) * 0.032);
        var canSwayX = reduced ? 0 : (Math.cos(timeSec * 0.52 + 1.2) * 0.014 + env.wind * 0.016 * windEnv4);
        mat4PivotEuler(tmpBone, -3.10, 4.85, 1.15, canSwayX, canSwayZ * 0.5, canSwayZ, 0, 0, 0);
        bonesFlat.set(tmpBone, 4 * 16);
      } else {
        mat4Identity(tmpBone);
        bonesFlat.set(tmpBone, 2 * 16);
        bonesFlat.set(tmpBone, 3 * 16);
        bonesFlat.set(tmpBone, 4 * 16);
      }

      var prevWave = null;
      for (var bi2 = 0; bi2 < activeCityMesh.bambooPivots.length; bi2++) {
        var bp = activeCityMesh.bambooPivots[bi2];
        var waveAmp = isWalkable ? 0.38 : 1.0;
        /* Traveling gust front across bamboo slips */
        var travelGust = 1.0 + env.wind * (0.45 + 0.55 * Math.sin(bp.x * 0.28 + bp.z * 0.16 - timeSec * 1.85));
        var wave = reduced ? 0 : (
          Math.sin(timeSec * bp.freq + bp.phase) * 0.065 +
          Math.sin(timeSec * 0.53 + bp.phase * 0.7) * 0.042 +
          gust * (0.115 + (bi2 % 2) * 0.032) * travelGust
        ) * waveAmp;
        if (!isWalkable && prevWave !== null && !reduced && altH < 0.35 && Math.abs(wave - prevWave) > 0.115 && gust > 0.56) {
          if (params.onBambooClack) params.onBambooClack(gust);
        }
        prevWave = wave;
        mat4PivotEuler(tmpBone, bp.x, bp.y, bp.z, wave * 0.32, wave * 1.35, wave, 0, eaveShiftY, frameShiftZ);
        bonesFlat.set(tmpBone, bp.bone * 16);
      }

      /* Bone 6: Xitang black-awning boat ("乌篷船") gliding slowly under the stone arch bridge */
      if (activeCityId === "xitang") {
        var boatT = reduced ? 0.48 : (((timeSec * 0.0125 + 0.36) % 1.0));
        var boatZ = lerp(-44.0, 10.0, boatT);
        var boatSwayX = reduced ? 0.0 : (Math.sin(timeSec * 0.72) * 0.14);
        var boatRoll = reduced ? 0.0 : (Math.sin(timeSec * 1.15) * 0.026);
        var boatPitch = reduced ? 0.0 : (Math.cos(timeSec * 0.92) * 0.014);
        var boatYaw = reduced ? 0.0 : (Math.cos(timeSec * 0.72) * 0.035);
        mat4PivotEuler(tmpBone, -3.0, 0.25, 0.0, boatPitch, boatYaw, boatRoll, boatSwayX, 0.0, boatZ);
        bonesFlat.set(tmpBone, 6 * 16);
      } else {
        mat4Identity(tmpBone);
        bonesFlat.set(tmpBone, 6 * 16);
      }

      /* Bone 7: Xuzhou night train gliding smoothly across distant misty horizon */
      var trainCycle = ((timeSec * 0.045) % 1.0);
      var trainX = (trainCycle < 0.42) ? lerp(-180, 180, trainCycle / 0.42) : -9999;
      mat4PivotEuler(tmpBone, 0, 4.2, -138, 0, 0, 0, trainX, 0, 0);
      bonesFlat.set(tmpBone, 7 * 16);

      /* Bones 8..13: h = 1 rotating city astrolabe rings */
      cities.forEach(function (c, idx) {
        var xz = geoToWorldXZ(c.lon, c.lat);
        var spin = reduced ? 0 : timeSec * (idx % 2 ? -0.22 : 0.26);
        mat4PivotEuler(tmpBone, xz[0], -183.8, xz[1], 0, spin, 0, 0, 0, 0);
        bonesFlat.set(tmpBone, (8 + idx) * 16);
      });

      /* Bones 14 & 15: Sky City counter-rotating inclined guardian rings */
      var gSpin1 = reduced ? 0 : timeSec * 0.024;
      var gSpin2 = reduced ? 0 : -timeSec * 0.015;
      mat4PivotEuler(tmpBone, CITADEL_CENTER[0], CITADEL_CENTER[1] + 6, CITADEL_CENTER[2], 0.16, gSpin1, -0.09, 0, 0, 0);
      bonesFlat.set(tmpBone, 14 * 16);
      mat4PivotEuler(tmpBone, CITADEL_CENTER[0], CITADEL_CENTER[1] + 6, CITADEL_CENTER[2], -0.21, gSpin2, 0.14, 0, 0, 0);
      bonesFlat.set(tmpBone, 15 * 16);

      /* Layer visibility weights */
      var sanctuaryAlpha = 1.0 - smoothstep(0.28, 0.84, altH);
      var surveyAlpha    = smoothstep(0.26, 0.76, altH) * (1.0 - smoothstep(1.18, 1.66, altH));
      var cloudAlpha     = smoothstep(0.62, 1.15, altH);
      var citadelAlpha   = smoothstep(1.10, 1.66, altH);
      var worldOffY      = -altH * 28.0;

      /* Set bones 8 (upper window eave) & 9 (lower window sill) BEFORE shadow pass */
      mat4PivotEuler(tmpBone, 0, 0, 0, 0, 0, 0, 0, eaveShiftY, frameShiftZ);
      bonesFlat.set(tmpBone, 8 * 16);
      mat4PivotEuler(tmpBone, 0, 0, 0, 0, 0, 0, 0, sillShiftY, frameShiftZ);
      bonesFlat.set(tmpBone, 9 * 16);

      /* Compute directional Sun / Moon shadow light vector & texel-stabilized orthographic shadow frustum */
      var dayShadowK = smoothstep(-2.0, 5.5, solar.alt);
      var nightShadowK = smoothstep(-3.0, -9.5, solar.alt);
      var useMoonLight = (solar.alt < -2.5);
      var rawLx = useMoonLight ? moonDir[0] : sunDir[0];
      var rawLy = useMoonLight ? Math.max(0.38, moonDir[1]) : Math.max(0.24, sunDir[1]);
      var rawLz = useMoonLight ? moonDir[2] : sunDir[2];
      var rawLLen = Math.hypot(rawLx, rawLy, rawLz) || 1;
      var shadowLightDir = [rawLx / rawLLen, rawLy / rawLLen, rawLz / rawLLen];
      var shadowStrength = shadowFbo.ok
        ? clamp(dayShadowK * 0.86 + nightShadowK * 0.44, 0.0, 0.88) * sanctuaryAlpha
        : 0.0;

      var orthoHalf = isWalkable ? 19.5 : 84.0;
      var shFocusX = isWalkable ? Math.round(walkState.x * 0.25) * 4.0 : 0.0;
      var shFocusY = isWalkable ? 1.2 + worldOffY : 6.0 + worldOffY;
      var shFocusZ = isWalkable ? Math.round(walkState.z * 0.25) * 4.0 : -34.0;
      var shDist = isWalkable ? 44.0 : 128.0;
      var shEye = [
        shFocusX + shadowLightDir[0] * shDist,
        shFocusY + shadowLightDir[1] * shDist,
        shFocusZ + shadowLightDir[2] * shDist
      ];
      mat4LookAt(mShadowView, shEye, [shFocusX, shFocusY, shFocusZ], camUp);
      /* Snap light-space XY translation to shadow texel grid to eliminate walking shimmer */
      var shTexel = (orthoHalf * 2.0) / SHADOW_RES;
      mShadowView[12] = Math.round(mShadowView[12] / shTexel) * shTexel;
      mShadowView[13] = Math.round(mShadowView[13] / shTexel) * shTexel;
      mat4Ortho(mShadowProj, -orthoHalf, orthoHalf, -orthoHalf, orthoHalf, 1.0, isWalkable ? 98.0 : 280.0);
      mat4Mul(mShadowVP, mShadowProj, mShadowView);

      /* Populate 4 warm spatial living lights per city for humid mist halos & wet streetlamp reflections */
      pointLightsFlat.fill(0);
      var oilAuto = pal.lamp > 0.28;
      walkState.lastOilAuto = oilAuto;
      var oilLampLit = walkState.oilLampUser !== null ? walkState.oilLampUser : oilAuto;
      if (isWalkable && sanctuaryAlpha > 0.01) {
        var flkOil = 0.92 + 0.08 * Math.sin(timeSec * 4.3 + 1.1);
        var studyGlow = clamp(pal.lamp * 1.15 + (1.0 - smoothstep(-2.0, 14.0, solar.alt)) * 0.42, 0.0, 1.15);
        var lPwr = pal.lamp * sanctuaryAlpha;
        function setPtLight(idx, x, y, z, pwr, r, g, b) {
          pointLightsFlat[idx * 4] = x; pointLightsFlat[idx * 4 + 1] = y + worldOffY;
          pointLightsFlat[idx * 4 + 2] = z; pointLightsFlat[idx * 4 + 3] = pwr;
          pointColorsFlat[idx * 3] = r; pointColorsFlat[idx * 3 + 1] = g; pointColorsFlat[idx * 3 + 2] = b;
        }
        if (activeCityId === "nanjing") {
          setPtLight(0, -1.62, 1.95,  7.56, lPwr * 0.95, 1.15, 0.72, 0.36);
          setPtLight(1,  4.15, 1.68, -4.65, studyGlow * 1.05 * sanctuaryAlpha, 1.24, 0.82, 0.42);
          setPtLight(2, -1.34, 0.86,  0.74, (oilLampLit ? 1.08 * flkOil : 0.0) * sanctuaryAlpha, 1.32, 0.84, 0.38);
          setPtLight(3,  3.72, 3.58, 12.80, lPwr * 1.35, 1.18, 0.78, 0.44);
        } else if (activeCityId === "xitang") {
          setPtLight(0,  4.85, 3.65,  3.00, lPwr * 1.25 * flkOil, 1.28, 0.80, 0.38);
          setPtLight(1,  0.95, 4.45, -6.50, lPwr * 1.15, 1.22, 0.72, 0.34);
          setPtLight(2, -6.95, 4.45, -12.2, lPwr * 1.15, 1.22, 0.74, 0.36);
          setPtLight(3,  0.95, 4.45, -18.5, lPwr * 1.10, 1.20, 0.72, 0.34);
        } else if (activeCityId === "qingdao") {
          setPtLight(0, -1.82, 4.35, -6.80, lPwr * 1.35, 1.26, 0.84, 0.42);
          setPtLight(1,  1.82, 4.35, -13.2, lPwr * 1.35, 1.26, 0.84, 0.42);
          setPtLight(2, -1.82, 4.35, -19.8, lPwr * 1.40, 1.28, 0.86, 0.44);
          setPtLight(3, -10.5, 4.80,  7.20, lPwr * 1.30, 1.22, 0.78, 0.38);
        } else if (activeCityId === "lijiang") {
          setPtLight(0,  1.95, 8.65, -0.65, lPwr * 1.25 * flkOil, 1.28, 0.78, 0.36);
          setPtLight(1, -4.20, 7.80, -3.50, lPwr * 1.15, 1.24, 0.80, 0.40);
          setPtLight(2,  4.20, 7.80, -3.50, lPwr * 1.15, 1.24, 0.80, 0.40);
          setPtLight(3,  7.58, 5.20, 13.50, lPwr * 1.15, 1.22, 0.76, 0.36);
        } else if (activeCityId === "suzhou") {
          setPtLight(0,  0.00, 3.60, -6.50, lPwr * 1.15, 1.24, 0.80, 0.40);
          setPtLight(1, -22.0, 4.20, -12.0, lPwr * 1.30, 1.24, 0.78, 0.38);
          setPtLight(2, -22.0, 4.20, -28.0, lPwr * 1.30, 1.24, 0.78, 0.38);
          setPtLight(3,  0.00, 5.20, -45.5, lPwr * 1.35, 1.26, 0.80, 0.40);
        } else if (activeCityId === "xuzhou") {
          setPtLight(0, -5.92, 5.95, -3.80, lPwr * 1.45 * flkOil, 1.28, 0.78, 0.34);
          setPtLight(1,  4.48, 5.95, -3.80, lPwr * 1.45 * flkOil, 1.28, 0.78, 0.34);
          setPtLight(2, -0.50, 3.85,  8.80, lPwr * 1.15, 1.22, 0.76, 0.38);
          setPtLight(3,  9.20, 4.40, -20.5, lPwr * 1.20, 1.18, 0.74, 0.36);
        }
      }

      /* ==================== PASS 0: 1536px REAL-TIME SHADOW MAP (30Hz amortized) ==================== */
      shadowFrameTick++;
      var needShadowRefresh = (shadowFrameTick % 2 === 1)
                           || (lastShadowCity !== activeCityId)
                           || (Math.abs(walkState.gateOpen - lastShadowGate) > 0.008)
                           || (Math.abs(solar.alt - lastShadowAlt) > 0.05);
      if (shadowStrength > 0.008 && sanctuaryAlpha > 0.01 && needShadowRefresh) {
        lastShadowCity = activeCityId;
        lastShadowGate = walkState.gateOpen;
        lastShadowAlt = solar.alt;
        gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFbo.fbo);
        gl.viewport(0, 0, SHADOW_RES, SHADOW_RES);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LESS);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
        gl.enable(gl.POLYGON_OFFSET_FILL);
        gl.polygonOffset(1.6, 3.2);
        gl.clear(gl.DEPTH_BUFFER_BIT);

        gl.useProgram(progs.shadow.prog);
        gl.uniformMatrix4fv(progs.shadow.u.uShadowVP, false, mShadowVP);
        gl.uniformMatrix4fv(progs.shadow.u.uBones, false, bonesFlat);
        gl.uniform3f(progs.shadow.u.uWorldOffset, 0, worldOffY, 0);
        gl.bindVertexArray(activeCityMesh.gpu.vao);
        gl.drawElements(gl.TRIANGLES, activeCityMesh.gpu.count, gl.UNSIGNED_INT, 0);
        gl.disable(gl.POLYGON_OFFSET_FILL);
      }

      /* ==================== PASS 1: OPAQUE & BACKGROUND INTO mainFBO ==================== */
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbos.main.fbo);
      gl.viewport(0, 0, fbos.main.w, fbos.main.h);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.clearColor(0.03, 0.05, 0.09, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      function drawPuffGroup(targetGroup, groupAlpha) {
        if (groupAlpha <= 0.006) return;
        var activeLobes = [];
        for (var pi = 0; pi < FUWAFUWA_LOBES.length; pi++) {
          var lb = FUWAFUWA_LOBES[pi];
          if (lb.group !== targetGroup) continue;
          var driftX = reduced ? 0 : Math.sin(timeSec * 0.075 + lb.phase) * (targetGroup === 0 ? 3.2 : 5.5);
          var bobY   = reduced ? 0 : Math.cos(timeSec * 0.14 + lb.phase * 1.3) * (targetGroup === 0 ? 0.85 : 1.6) - (targetGroup === 0 ? altH * 28.0 : 0);
          var wxP = lb.x + driftX;
          var wyP = lb.y + bobY;
          var wzP = lb.z;
          var ddx = wxP - camEye[0], ddy = wyP - camEye[1], ddz = wzP - camEye[2];
          lb._wx = wxP; lb._wy = wyP; lb._wz = wzP;
          lb.dist2 = ddx * ddx + ddy * ddy + ddz * ddz;
          activeLobes.push(lb);
        }
        if (!activeLobes.length) return;
        activeLobes.sort(function (a, b) { return b.dist2 - a.dist2; });
        for (var ai = 0; ai < activeLobes.length; ai++) {
          var al = activeLobes[ai];
          var ob = ai * 8;
          puffInstanceData[ob]     = al._wx;
          puffInstanceData[ob + 1] = al._wy;
          puffInstanceData[ob + 2] = al._wz;
          puffInstanceData[ob + 3] = al.r;
          puffInstanceData[ob + 4] = al.hRatio;
          puffInstanceData[ob + 5] = al.seed;
          puffInstanceData[ob + 6] = al.sx;
          puffInstanceData[ob + 7] = al.weight * groupAlpha;
        }
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LESS);
        gl.depthMask(false);
        gl.useProgram(progs.puff.prog);
        bindAirUniforms(progs.puff, env);
        gl.uniformMatrix4fv(progs.puff.u.uProj, false, mProj);
        gl.uniformMatrix4fv(progs.puff.u.uView, false, mView);
        gl.uniform1f(progs.puff.u.uPuffAlpha, 1.0);
        gl.bindBuffer(gl.ARRAY_BUFFER, puffInstanceBuf);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, puffInstanceData.subarray(0, activeLobes.length * 8));
        gl.bindVertexArray(puffVao);
        gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, activeLobes.length);
      }

      function drawSkyDome() {
        gl.depthFunc(gl.LEQUAL);
        gl.depthMask(false);
        gl.disable(gl.BLEND);
        gl.useProgram(progs.sky.prog);
        bindAirUniforms(progs.sky, env);
        gl.uniformMatrix4fv(progs.sky.u.uProj, false, mProj);
        gl.uniformMatrix4fv(progs.sky.u.uViewRot, false, mViewRot);
        gl.uniform3fv(progs.sky.u.uPoleDir, poleDir);
        gl.uniform3fv(progs.sky.u.uMoonDir, moonDir);
        gl.bindVertexArray(skyCube.vao);
        gl.drawElements(gl.TRIANGLES, skyCube.count, gl.UNSIGNED_SHORT, 0);
      }

      var horizonPuffAlpha = (1.0 - smoothstep(0.32, 0.80, altH)) * 0.94 * dreamMode;
      /* Early-Z Fast Path: when Sanctuary is 100% opaque and no horizon cloud puffs need behind-mountain sorting,
         draw Opaque Sanctuary FIRST and Sky Dome SECOND (z=w) so Hardware Early-Z skips ~88% of SKY_F fragments! */
      var earlyZSky = (sanctuaryAlpha >= 0.995 && horizonPuffAlpha <= 0.006 && surveyAlpha <= 0.004);

      if (!earlyZSky) {
        drawSkyDome();
        drawPuffGroup(0, horizonPuffAlpha);
        gl.disable(gl.BLEND);
      }

      /* 1B. h = 1 Cartographic Survey Continent + Live Solar Terminator */
      if (surveyAlpha > 0.004) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthFunc(gl.LESS);
        gl.depthMask(false);
        gl.useProgram(progs.survey.prog);
        bindAirUniforms(progs.survey, env);
        gl.uniformMatrix4fv(progs.survey.u.uProj, false, mProj);
        gl.uniformMatrix4fv(progs.survey.u.uView, false, mView);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, mapTex);
        gl.uniform1i(progs.survey.u.uMapTex, 1);
        gl.uniform1f(progs.survey.u.uSurveyAlpha, surveyAlpha);
        gl.uniform1f(progs.survey.u.uUtcMin, params.astro.utcMin);
        gl.uniform1f(progs.survey.u.uEqTime, params.astro.eqTime);
        gl.uniform1f(progs.survey.u.uSolarDecl, params.astro.decl);
        gl.bindVertexArray(surveyPlane.vao || surveyPlane);
        gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);

        /* 6 3D City Beacons & Bezier Light Threads */
        gl.depthMask(true);
        gl.useProgram(progs.sanctuary.prog);
        bindAirUniforms(progs.sanctuary, env);
        gl.uniformMatrix4fv(progs.sanctuary.u.uProj, false, mProj);
        gl.uniformMatrix4fv(progs.sanctuary.u.uView, false, mView);
        gl.uniformMatrix4fv(progs.sanctuary.u.uBones, false, bonesFlat);
        gl.uniform3f(progs.sanctuary.u.uWorldOffset, 0, 0, 0);
        gl.uniform1f(progs.sanctuary.u.uAlpha, surveyAlpha);
        gl.uniform1f(progs.sanctuary.u.uLamp, 1.0);
        gl.uniform3fv(progs.sanctuary.u.uRidgeFar, n3(pal.ridgeFar));
        gl.uniform3fv(progs.sanctuary.u.uRidgeNear, n3(pal.ridgeNear));
        gl.uniform3fv(progs.sanctuary.u.uEavesCol, n3(pal.eaves));
        gl.uniform3f(progs.sanctuary.u.uLanternPos, 0, -500, 0);
        gl.uniform1f(progs.sanctuary.u.uLanternPower, 0.0);
        gl.uniform1f(progs.sanctuary.u.uCityKind, 0.0);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, shadowFbo.depthTex);
        gl.uniform1i(progs.sanctuary.u.uShadowMap, 2);
        gl.uniformMatrix4fv(progs.sanctuary.u.uShadowVP, false, mShadowVP);
        gl.uniform3fv(progs.sanctuary.u.uLightDir, shadowLightDir);
        gl.uniform1f(progs.sanctuary.u.uShadowStrength, 0.0);
        if (progs.sanctuary.u.uPointLights) gl.uniform4fv(progs.sanctuary.u.uPointLights, zeroPointLights);
        if (progs.sanctuary.u.uPointColors) gl.uniform3fv(progs.sanctuary.u.uPointColors, pointColorsFlat);
        gl.bindVertexArray(roadBeaconsGpu.vao);
        gl.drawElements(gl.TRIANGLES, roadBeaconsGpu.count, gl.UNSIGNED_INT, 0);
      }

      /* 1C. h = 0 Active Literary City 3D Sanctuary (+ Real-Time Shadows & Rising Tea Steam) */
      if (sanctuaryAlpha > 0.004) {
        gl.depthFunc(gl.LESS);
        gl.depthMask(true);
        if (sanctuaryAlpha < 0.995) {
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        } else {
          gl.disable(gl.BLEND);
        }
        gl.useProgram(progs.sanctuary.prog);
        bindAirUniforms(progs.sanctuary, env);
        gl.uniformMatrix4fv(progs.sanctuary.u.uProj, false, mProj);
        gl.uniformMatrix4fv(progs.sanctuary.u.uView, false, mView);
        gl.uniformMatrix4fv(progs.sanctuary.u.uBones, false, bonesFlat);
        gl.uniform3f(progs.sanctuary.u.uWorldOffset, 0, worldOffY, 0);
        gl.uniform1f(progs.sanctuary.u.uAlpha, sanctuaryAlpha);
        gl.uniform1f(progs.sanctuary.u.uLamp, pal.lamp);
        gl.uniform3fv(progs.sanctuary.u.uRidgeFar, n3(pal.ridgeFar));
        gl.uniform3fv(progs.sanctuary.u.uRidgeNear, n3(pal.ridgeNear));
        gl.uniform3fv(progs.sanctuary.u.uEavesCol, n3(pal.eaves));
        gl.uniform3f(progs.sanctuary.u.uLanternPos, lanternWorldPos[0], lanternWorldPos[1] + worldOffY, lanternWorldPos[2]);
        gl.uniform1f(progs.sanctuary.u.uLanternPower, lanternPower * sanctuaryAlpha);
        gl.uniform1f(progs.sanctuary.u.uCityKind, activeCityMesh.cityKind);
        gl.activeTexture(gl.TEXTURE2);
        gl.bindTexture(gl.TEXTURE_2D, shadowFbo.depthTex);
        gl.uniform1i(progs.sanctuary.u.uShadowMap, 2);
        gl.uniformMatrix4fv(progs.sanctuary.u.uShadowVP, false, mShadowVP);
        gl.uniform3fv(progs.sanctuary.u.uLightDir, shadowLightDir);
        gl.uniform1f(progs.sanctuary.u.uShadowStrength, shadowStrength);
        if (progs.sanctuary.u.uPointLights) gl.uniform4fv(progs.sanctuary.u.uPointLights, pointLightsFlat);
        if (progs.sanctuary.u.uPointColors) gl.uniform3fv(progs.sanctuary.u.uPointColors, pointColorsFlat);
        gl.bindVertexArray(activeCityMesh.gpu.vao);
        gl.drawElements(gl.TRIANGLES, activeCityMesh.gpu.count, gl.UNSIGNED_INT, 0);

        if (earlyZSky) {
          drawSkyDome();
        }

        /* Illustrated 2.5D Xiao Ai seated gently on the Nanjing south-east courtyard wall coping */
        if (activeCityId === "nanjing" && xiaoaiReady && sanctuaryAlpha > 0.02) {
          var sxO = 3.78, syO = 2.40 + worldOffY, szO = 6.90;
          var tcX = camEye[0] - sxO, tcZ = camEye[2] - szO;
          var tcL = Math.hypot(tcX, tcZ) || 1;
          var spRx = tcZ / tcL, spRz = -tcX / tcL;
          var dayT = smoothstep(-4.0, 18.0, solar.alt);
          var tintR = lerp(0.68, 1.00, dayT);
          var tintG = lerp(0.72, 0.98, dayT);
          var tintB = lerp(0.84, 0.94, dayT);
          gl.useProgram(progs.sprite.prog);
          gl.bindVertexArray(spriteVao);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, xiaoaiTex);
          gl.uniform1i(progs.sprite.u.uTex, 0);
          gl.uniformMatrix4fv(progs.sprite.u.uVP, false, mVP);
          gl.uniform3f(progs.sprite.u.uOrigin, sxO, syO, szO);
          gl.uniform3f(progs.sprite.u.uRight, spRx, 0.0, spRz);
          gl.uniform3f(progs.sprite.u.uUp, 0.0, 1.0, 0.0);
          gl.uniform2f(progs.sprite.u.uSize, 0.86, 1.38);
          gl.uniform1f(progs.sprite.u.uTime, reduced ? 0.0 : timeSec);
          gl.uniform3f(progs.sprite.u.uTint, tintR, tintG, tintB);
          gl.uniform1f(progs.sprite.u.uAlpha, sanctuaryAlpha);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          gl.depthFunc(gl.LESS);
          gl.depthMask(true);
          gl.disable(gl.CULL_FACE);
          gl.drawArrays(gl.TRIANGLES, 0, 6);
          gl.enable(gl.CULL_FACE);
        }

        /* 3D Shop & Venue Signboards for the active walkable city */
        var citySigns = CITY_SIGNBOARDS[activeCityId];
        if (citySigns && citySigns.length && sanctuaryAlpha > 0.02) {
          var sDayT = smoothstep(-4.0, 18.0, solar.alt);
          /* Keep plaques warmly legible at night without blowing out HDR bloom */
          var sTintR = lerp(0.86, 1.00, sDayT);
          var sTintG = lerp(0.82, 0.98, sDayT);
          var sTintB = lerp(0.74, 0.95, sDayT);
          gl.useProgram(progs.sprite.prog);
          gl.bindVertexArray(spriteVao);
          gl.activeTexture(gl.TEXTURE0);
          gl.uniform1i(progs.sprite.u.uTex, 0);
          gl.uniformMatrix4fv(progs.sprite.u.uVP, false, mVP);
          gl.uniform3f(progs.sprite.u.uUp, 0.0, 1.0, 0.0);
          gl.uniform1f(progs.sprite.u.uTime, 0.0);
          gl.uniform3f(progs.sprite.u.uTint, sTintR, sTintG, sTintB);
          gl.uniform1f(progs.sprite.u.uAlpha, sanctuaryAlpha);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          gl.depthFunc(gl.LESS);
          gl.depthMask(true);
          gl.disable(gl.CULL_FACE);
          for (var sgi = 0; sgi < citySigns.length; sgi++) {
            var sg = citySigns[sgi];
            gl.bindTexture(gl.TEXTURE_2D, sg.tex);
            gl.uniform3f(progs.sprite.u.uOrigin, sg.pos[0], sg.pos[1] + worldOffY, sg.pos[2]);
            gl.uniform3f(progs.sprite.u.uRight, sg.right[0], sg.right[1], sg.right[2]);
            gl.uniform2f(progs.sprite.u.uSize, sg.size[0], sg.size[1]);
            gl.drawArrays(gl.TRIANGLES, 0, 6);
          }
          gl.enable(gl.CULL_FACE);
        }

        /* Translucent sanctuary tail (KIND 20 curling morning/evening tea steam above porcelain cups) */
        if (activeCityMesh.gpu.transCount > 0) {
          var isMorningCool = (solar.trueSolarMin >= 300 && solar.trueSolarMin <= 580) ? 1.28 : 0.86;
          var steamAlpha = clamp(sanctuaryAlpha * (isMorningCool + walkState.steamBoost * 0.65), 0, 1.45);
          gl.useProgram(progs.sanctuary.prog);
          gl.bindVertexArray(activeCityMesh.gpu.vao);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          gl.depthFunc(gl.LESS);
          gl.depthMask(false);
          gl.uniform1f(progs.sanctuary.u.uAlpha, steamAlpha);
          gl.drawElements(gl.TRIANGLES, activeCityMesh.gpu.transCount, gl.UNSIGNED_INT, activeCityMesh.gpu.transOffset);
          gl.depthMask(true);
        }

        /* 1C-2. 3D Depth-Tested Rain Streaks, Eave Drips & Quiet Snowflakes (retreats smoothly above clouds h -> 1/2) */
        var precipAltFade = sanctuaryAlpha * (1.0 - smoothstep(0.24, 0.72, altH));
        if ((env.rain > 0.008 || env.snow > 0.008) && precipAltFade > 0.005) {
          gl.useProgram(progs.precip.prog);
          gl.uniformMatrix4fv(progs.precip.u.uProj, false, mProj);
          gl.uniformMatrix4fv(progs.precip.u.uView, false, mView);
          gl.uniform3f(progs.precip.u.uCamPos, camEye[0], camEye[1], camEye[2]);
          gl.uniform3f(progs.precip.u.uCamRight, mView[0], mView[4], mView[8]);
          gl.uniform3f(progs.precip.u.uCamUp, mView[1], mView[5], mView[9]);
          gl.uniform1f(progs.precip.u.uTime, reduced ? 0.0 : timeSec);
          gl.uniform1f(progs.precip.u.uRain, env.rain);
          gl.uniform1f(progs.precip.u.uSnow, env.snow);
          gl.uniform1f(progs.precip.u.uWind, env.wind + gust * 0.35);
          gl.uniform1f(progs.precip.u.uPrecipAlpha, precipAltFade);
          gl.uniform1f(progs.precip.u.uCityKind, activeCityMesh.cityKind);
          gl.uniform1f(progs.precip.u.uFloorY, isWalkable ? evalWalkFloorY(walkState.x, walkState.z) : 0.0);
          gl.uniform1f(progs.precip.u.uWorldOffY, worldOffY);
          gl.uniform1f(progs.precip.u.uSolarAlt, env.solarAlt);
          gl.uniform3fv(progs.precip.u.uSkyHorizon, env.skyHorizon);
          gl.enable(gl.BLEND);
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          gl.depthFunc(gl.LESS);
          gl.depthMask(false);
          gl.disable(gl.CULL_FACE);
          if (env.rain > 0.008) {
            gl.bindVertexArray(precipRainGpu.vao);
            gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, precipRainGpu.count);
            var cityEaves = precipEavesByCity[activeCityId];
            if (cityEaves) {
              gl.bindVertexArray(cityEaves.vao);
              gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, cityEaves.count);
            }
          }
          if (env.snow > 0.008) {
            gl.bindVertexArray(precipSnowGpu.vao);
            gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, precipSnowGpu.count);
          }
          gl.enable(gl.CULL_FACE);
          gl.depthMask(true);
        }
      }

      /* 1D. Sky City Opaque Stone Islands, Guardian Rings & Stone Hairlines (drawn BEFORE transparent clouds!) */
      if (citadelAlpha > 0.004) {
        gl.depthMask(true);
        gl.depthFunc(gl.LESS);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.useProgram(progs.cStone.prog);
        bindAirUniforms(progs.cStone, env);
        gl.uniformMatrix4fv(progs.cStone.u.uProj, false, mProj);
        gl.uniformMatrix4fv(progs.cStone.u.uView, false, mView);
        gl.uniformMatrix4fv(progs.cStone.u.uBones, false, bonesFlat);
        gl.uniform3f(progs.cStone.u.uWorldOffset, 0, 0, 0);
        gl.uniform1f(progs.cStone.u.uCitadelAlpha, citadelAlpha);
        gl.bindVertexArray(citadelStoneGpu.vao);
        gl.drawElements(gl.TRIANGLES, citadelStoneGpu.count, gl.UNSIGNED_INT, 0);

        if (citadelStoneGpu.hairVao) {
          gl.depthMask(false);
          gl.useProgram(progs.hairline.prog);
          gl.uniformMatrix4fv(progs.hairline.u.uProj, false, mProj);
          gl.uniformMatrix4fv(progs.hairline.u.uView, false, mView);
          gl.uniformMatrix4fv(progs.hairline.u.uBones, false, bonesFlat);
          gl.uniform1f(progs.hairline.u.uCitadelAlpha, citadelAlpha);
          gl.bindVertexArray(citadelStoneGpu.hairVao);
          gl.uniform1f(progs.hairline.u.uIsInk, 1.0);
          gl.uniform1f(progs.hairline.u.uInset, 0.055);
          gl.drawArrays(gl.LINES, 0, citadelStoneGpu.hairCount);
          gl.uniform1f(progs.hairline.u.uIsInk, 0.0);
          gl.uniform1f(progs.hairline.u.uInset, -0.018);
          gl.drawArrays(gl.LINES, 0, citadelStoneGpu.hairCount);
        }
      }

      /* 1E. 3D Cloud Sea Strata + Dreamcore Fuwafuwa Sculptural Cumulus Clusters */
      if (cloudAlpha > 0.004) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        gl.useProgram(progs.cloud.prog);
        bindAirUniforms(progs.cloud, env);
        gl.uniformMatrix4fv(progs.cloud.u.uProj, false, mProj);
        gl.uniformMatrix4fv(progs.cloud.u.uView, false, mView);
        gl.bindVertexArray(cloudUnitPlane);

        var sortedClouds = CLOUD_DECKS.slice().sort(function (a, b) {
          return Math.abs(b.y - camEye[1]) - Math.abs(a.y - camEye[1]);
        });
        for (var ci = 0; ci < sortedClouds.length; ci++) {
          var cd = sortedClouds[ci];
          gl.uniform3f(progs.cloud.u.uCloudOffset, cd.x, cd.y, cd.z);
          gl.uniform1f(progs.cloud.u.uCloudScale, cd.scale);
          gl.uniform1f(progs.cloud.u.uCloudAlpha, cd.alpha * cloudAlpha);
          gl.uniform1f(progs.cloud.u.uCloudSeed, cd.seed);
          gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
        }
      }

      var skyPuffAlpha = smoothstep(0.96, 1.56, altH) * 0.90 * dreamMode;
      drawPuffGroup(1, skyPuffAlpha);

      /* ==================== PASS 2: SNAPSHOT uBehind & DRAW REFRACTIVE CRYSTALS ==================== */
      if (citadelAlpha > 0.004) {
        gl.disable(gl.DEPTH_TEST);
        gl.disable(gl.BLEND);
        blitPass(progs.copy, fbos.behind, fbos.main.tex);

        /* Rebind mainFBO with intact depth buffer */
        gl.bindFramebuffer(gl.FRAMEBUFFER, fbos.main.fbo);
        gl.viewport(0, 0, fbos.main.w, fbos.main.h);
        gl.enable(gl.DEPTH_TEST);
        gl.depthFunc(gl.LESS);
        gl.depthMask(true);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        /* 2A. Refractive Crystal Citadel Spires sampling uBehind with RGB dispersion */
        gl.useProgram(progs.cGlass.prog);
        bindAirUniforms(progs.cGlass, env);
        gl.uniformMatrix4fv(progs.cGlass.u.uProj, false, mProj);
        gl.uniformMatrix4fv(progs.cGlass.u.uView, false, mView);
        gl.uniformMatrix4fv(progs.cGlass.u.uBones, false, bonesFlat);
        gl.uniform3f(progs.cGlass.u.uWorldOffset, 0, 0, 0);
        gl.uniform2f(progs.cGlass.u.uRes, fbos.main.w, fbos.main.h);
        gl.uniform1f(progs.cGlass.u.uCitadelAlpha, citadelAlpha);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, fbos.behind.tex);
        gl.uniform1i(progs.cGlass.u.uBehind, 1);
        gl.bindVertexArray(citadelGlassGpu.vao);
        gl.drawElements(gl.TRIANGLES, citadelGlassGpu.count, gl.UNSIGNED_INT, 0);

        /* 2B. rune-sight Dual 1px Edge Hairlines (inner ink crease + outer lit silver line) */
        gl.depthMask(false);
        gl.useProgram(progs.hairline.prog);
        gl.uniformMatrix4fv(progs.hairline.u.uProj, false, mProj);
        gl.uniformMatrix4fv(progs.hairline.u.uView, false, mView);
        gl.uniformMatrix4fv(progs.hairline.u.uBones, false, bonesFlat);
        gl.uniform1f(progs.hairline.u.uCitadelAlpha, citadelAlpha);

        var hairTargets = [citadelGlassGpu];
        for (var ht = 0; ht < hairTargets.length; ht++) {
          var hg = hairTargets[ht];
          if (!hg.hairVao) continue;
          gl.bindVertexArray(hg.hairVao);
          gl.uniform1f(progs.hairline.u.uIsInk, 1.0);
          gl.uniform1f(progs.hairline.u.uInset, 0.055);
          gl.drawArrays(gl.LINES, 0, hg.hairCount);

          gl.uniform1f(progs.hairline.u.uIsInk, 0.0);
          gl.uniform1f(progs.hairline.u.uInset, -0.018);
          gl.drawArrays(gl.LINES, 0, hg.hairCount);
        }

        /* 2C. 842 Instanced 3D Bookmark Crystals + Screen Picking Projection */
        var crystals = params.crystals || [];
        var cCount = Math.min(crystals.length, MAX_CRYSTALS);
        var activeIndices = [];

        for (var i = 0; i < cCount; i++) {
          var cr = crystals[i];
          var match = params.matchFilter(cr);
          var isHov = (params.hoveredCrystal === cr);
          var isStar = !!(cr.entry && cr.entry.starred);

          /* Compute 3D orbital coordinates in three inclined book constellations */
          var ang = cr.orbitAngle + (reduced ? 0 : timeSec * cr.orbitSpeed);
          var ox = Math.cos(ang) * cr.orbitRad;
          var oz = Math.sin(ang) * cr.orbitRad;
          var oy = cr.orbitY + (reduced ? 0 : Math.sin(timeSec * 0.95 + cr.phase) * 1.45);

          /* Apply orbital plane tilt */
          var tiltX = cr.tiltX, tiltZ = cr.tiltZ;
          var wy = CITADEL_CENTER[1] + oy + ox * Math.sin(tiltZ) + oz * Math.sin(tiltX);
          var wx = CITADEL_CENTER[0] + ox * Math.cos(tiltZ);
          var wz = CITADEL_CENTER[2] + oz * Math.cos(tiltX);

          cr.worldX = wx; cr.worldY = wy; cr.worldZ = wz;
          var proj = projectToScreen(mVP, wx, wy, wz, W, H);
          cr.screenX = proj.x;
          cr.screenY = proj.y;
          cr.screenVisible = proj.visible;
          if (match) activeIndices.push(i);

          var base = i * 14;
          var spinT = reduced ? 0 : timeSec * 0.45;
          var col = isStar ? [0.98, 0.80, 0.48] : [cr.rgb[0] / 255, cr.rgb[1] / 255, cr.rgb[2] / 255];
          var sc = cr.size3D * (isHov ? 1.65 : (isStar ? 1.25 : 1.0));

          swarmInstanceData[base]     = wx;
          swarmInstanceData[base + 1] = wy;
          swarmInstanceData[base + 2] = wz;
          swarmInstanceData[base + 3] = cr.phase + spinT * 0.7;
          swarmInstanceData[base + 4] = cr.orbitAngle + spinT;
          swarmInstanceData[base + 5] = cr.tiltZ;
          swarmInstanceData[base + 6] = (i % 97) * 0.13;
          swarmInstanceData[base + 7] = col[0];
          swarmInstanceData[base + 8] = col[1];
          swarmInstanceData[base + 9] = col[2];
          swarmInstanceData[base + 10] = sc;
          swarmInstanceData[base + 11] = match ? (isHov ? 1.0 : 0.90) : 0.11;
          swarmInstanceData[base + 12] = isStar ? 1.0 : 0.0;
          swarmInstanceData[base + 13] = isHov ? 1.0 : 0.0;
        }

        if (cCount > 0) {
          gl.depthMask(true);
          gl.useProgram(progs.swarm.prog);
          gl.uniformMatrix4fv(progs.swarm.u.uProj, false, mProj);
          gl.uniformMatrix4fv(progs.swarm.u.uView, false, mView);
          gl.uniform3f(progs.swarm.u.uCamPos, camEye[0], camEye[1], camEye[2]);
          gl.uniform1f(progs.swarm.u.uCitadelAlpha, citadelAlpha);
          gl.bindBuffer(gl.ARRAY_BUFFER, swarmInstanceBuf);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, swarmInstanceData.subarray(0, cCount * 14));
          gl.bindVertexArray(swarmVao);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, 24, cCount);
        }

        /* 2D. 0.15s Transient Facet Glint Sprites (~5 glints/sec across active crystals) */
        if (!reduced && activeIndices.length && Math.random() < dt * 5.5) {
          var slot = null;
          for (var gs = 0; gs < MAX_GLINTS; gs++) {
            if (glints[gs].life <= 0) { slot = glints[gs]; break; }
          }
          if (slot) {
            var pickCr = crystals[activeIndices[Math.floor(Math.random() * activeIndices.length)]];
            slot.x = pickCr.worldX;
            slot.y = pickCr.worldY + 0.6;
            slot.z = pickCr.worldZ;
            slot.dur = 0.12 + Math.random() * 0.12;
            slot.life = slot.dur;
            slot.peak = 2.2 + Math.random() * 2.4;
          }
        }

        var activeGlints = 0;
        for (var g2 = 0; g2 < MAX_GLINTS; g2++) {
          var glt = glints[g2];
          if (glt.life <= 0) continue;
          glt.life -= dt;
          if (glt.life <= 0) continue;
          var gk = Math.sin(Math.PI * clamp(glt.life / glt.dur, 0, 1));
          var gb = activeGlints * 5;
          glintData[gb]     = glt.x;
          glintData[gb + 1] = glt.y;
          glintData[gb + 2] = glt.z;
          glintData[gb + 3] = glt.peak * (0.35 + 0.65 * gk);
          glintData[gb + 4] = gk * citadelAlpha;
          activeGlints++;
        }

        if (activeGlints > 0) {
          gl.depthMask(false);
          gl.blendFunc(gl.ONE, gl.ONE);
          gl.useProgram(progs.glint.prog);
          gl.uniformMatrix4fv(progs.glint.u.uProj, false, mProj);
          gl.uniformMatrix4fv(progs.glint.u.uView, false, mView);
          gl.bindBuffer(gl.ARRAY_BUFFER, glintBuf);
          gl.bufferSubData(gl.ARRAY_BUFFER, 0, glintData.subarray(0, activeGlints * 5));
          gl.bindVertexArray(glintVao);
          gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, activeGlints);
        }
      }

      /* Project 6 Literary Road 3D beacons & Walkable Sanctuary Living Anchors to 2D screen */
      var roadScreenNodes = [];
      if (surveyAlpha > 0.02) {
        cities.forEach(function (c) {
          var xz = geoToWorldXZ(c.lon, c.lat);
          var beaconTopY = -185 + (c.id === "lijiang" ? 27 : 20);
          var pr = projectToScreen(mVP, xz[0], beaconTopY, xz[1], W, H);
          roadScreenNodes.push({
            city: c,
            x: pr.x,
            y: pr.y,
            visible: pr.visible,
            alpha: surveyAlpha
          });
        });
      }

      var walkHud = null;
      if (isWalkable && altH < 0.42 && activeCityMesh.anchors && activeCityMesh.anchors.length) {
        var projAnchors = [];
        var nearest = null, bestScore = 1e9;
        var lookDirX = -Math.sin(walkState.yaw), lookDirZ = -Math.cos(walkState.yaw);
        for (var ai2 = 0; ai2 < activeCityMesh.anchors.length; ai2++) {
          var anc = activeCityMesh.anchors[ai2];
          var adx = anc.pos[0] - camEye[0], adz = anc.pos[2] - camEye[2];
          var dist = Math.hypot(adx, adz);
          var prA = projectToScreen(mVP, anc.pos[0], anc.pos[1] + worldOffY, anc.pos[2], W, H);
          var inReach = dist <= anc.reach;
          var dotFwd = dist > 0.05 ? ((adx / dist) * lookDirX + (adz / dist) * lookDirZ) : 1.0;
          var itemA = {
            anchor: anc,
            x: prA.x,
            y: prA.y,
            visible: prA.visible && dist < 16.5,
            dist: dist,
            inReach: inReach,
            dotFwd: dotFwd
          };
          projAnchors.push(itemA);
          /* Prefer seated anchor if sitting, otherwise closest in-reach anchor weighted gently by gaze */
          var isSeatedHere = (walkState.posture === "rattan_chair" && anc.id === "rattan_chair")
                          || (walkState.posture === "veranda_bench" && anc.id === "study_guitar")
                          || (walkState.posture === "street_bench" && anc.id === "street_bench");
          if (isSeatedHere) {
            nearest = itemA;
            bestScore = -100;
          } else if (inReach) {
            var score = dist - dotFwd * 0.85;
            if (score < bestScore) {
              bestScore = score;
              nearest = itemA;
            }
          }
        }
        var targetScreen = null;
        if (walkState.walkTarget) {
          var wtFloor = evalWalkFloorY(walkState.walkTarget.x, walkState.walkTarget.z);
          var prT = projectToScreen(mVP, walkState.walkTarget.x, wtFloor + 0.02 + worldOffY, walkState.walkTarget.z, W, H);
          if (prT.visible) {
            targetScreen = { x: prT.x, y: prT.y, age: Math.max(0, timeSec - (walkState.walkTarget.born || timeSec)) };
          }
        }
        walkHud = {
          active: true,
          alpha: 1.0 - smoothstep(0.18, 0.38, altH),
          x: walkState.x,
          z: walkState.z,
          moving: Math.hypot(walkState.vx, walkState.vz) > 0.14,
          outside: walkState.z > 7.25,
          posture: walkState.posture,
          gateOpen: walkState.gateTarget > 0.55,
          oilLampLit: oilLampLit,
          targetScreen: targetScreen,
          anchors: projAnchors,
          nearest: nearest
        };
      }

      /* ==================== PASS 3: 2-CASCADE BLOOM & FILMIC POST ==================== */
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.depthMask(false);

      blitPass(progs.bright, fbos.b1, fbos.main.tex);

      function blurPingPong(a, b, radius) {
        blitPass(progs.blur, b, a.tex, function (u) { gl.uniform2f(u.uDir, radius / a.w, 0); });
        blitPass(progs.blur, a, b.tex, function (u) { gl.uniform2f(u.uDir, 0, radius / a.h); });
      }
      /* Single wide-kernel hardware-bilinear separable pass per cascade (cuts 4 fullscreen FBO passes/frame!) */
      blurPingPong(fbos.b1, fbos.b1t, 1.55);
      blitPass(progs.copy, fbos.b2, fbos.b1.tex);
      blurPingPong(fbos.b2, fbos.b2t, 1.85);

      /* Final composite to default screen framebuffer */
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, fbW, fbH);
      gl.useProgram(progs.post.prog);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, fbos.main.tex);
      gl.uniform1i(progs.post.u.uTex, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, fbos.b1.tex);
      gl.uniform1i(progs.post.u.uBloom1, 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, fbos.b2.tex);
      gl.uniform1i(progs.post.u.uBloom2, 2);
      gl.bindVertexArray(quadVao);
      gl.drawArrays(gl.TRIANGLES, 0, 6);

      return {
        roadScreenNodes: roadScreenNodes,
        surveyAlpha: surveyAlpha,
        walkHud: isCinema ? null : walkHud,
        cinemaHud: cinemaHud
      };
    }

    return {
      renderFrame: renderFrame,
      addOrbitDelta: addOrbitDelta,
      resetOrbit: resetOrbit,
      isCityWalkable: isCityWalkable,
      setMoveKeys: setMoveKeys,
      setCruiseWalk: setCruiseWalk,
      setWalkTuning: setWalkTuning,
      setAutoTour: setAutoTour,
      isAutoTourActive: isAutoTourActive,
      setOverviewMode: setOverviewMode,
      isOverviewActive: isOverviewActive,
      walkToScreenPoint: walkToScreenPoint,
      walkToPoint: walkToPoint,
      performAnchorAction: performAnchorAction,
      triggerJump: triggerJump,
      resetWalkForCity: resetWalkForCity,
      resetWalkPosition: resetWalkPosition,
      nextCinemaShot: nextCinemaShot,
      toggleCinemaLock: toggleCinemaLock,
      getWalkState: function () { return walkState; }
    };
  }

  window.NorthWorld3D = {
    createEngine: createEngine,
    geoToWorldXZ: geoToWorldXZ
  };
})();
