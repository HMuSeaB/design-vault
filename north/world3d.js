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
    citadelGlass: 16,
    citadelRune: 18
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
    this.idx.push(base, base + 1, base + 2, base, base + 2, base + 3);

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
    this.idx.push(base, base + 1, base + 2);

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

  /* Arc ring block (for guardian rings & arched bridges, from concrete-core Kit.arc) */
  Kit.prototype.arcBlock = function (cx, cy, cz, r0, r1, z0, z1, a0, a1, segs, opt, xyPlane) {
    for (var i = 0; i < segs; i++) {
      var t0 = a0 + (a1 - a0) * (i / segs);
      var t1 = a0 + (a1 - a0) * ((i + 1) / segs);
      var P = function (ang, r, h) {
        if (xyPlane) return [cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, cz + h];
        return [cx + Math.sin(ang) * r, cy + h, cz + Math.cos(ang) * r];
      };
      var emit = (i === 0 || i === segs - 1);
      this.quad(P(t0, r1, z0), P(t1, r1, z0), P(t1, r1, z1), P(t0, r1, z1), opt, null, emit);
      this.quad(P(t1, r0, z0), P(t0, r0, z0), P(t0, r0, z1), P(t1, r0, z1), opt, null, emit);
      this.quad(P(t0, r0, z1), P(t0, r1, z1), P(t1, r1, z1), P(t1, r0, z1), opt, null, emit);
      this.quad(P(t1, r0, z0), P(t1, r1, z0), P(t0, r1, z0), P(t0, r0, z0), opt, null, false);
    }
  };

  /* Triangulated 3D mountain ridge massif */
  Kit.prototype.mountainRange = function (zCenter, width, depthSpan, baseY, peakH, seed, depthT) {
    var rnd = mulberry32(seed);
    var cols = 38, rows = 8;
    var p1 = rnd() * TAU, p2 = rnd() * TAU, p3 = rnd() * TAU;
    var grid = [];
    for (var r = 0; r <= rows; r++) {
      var v = r / rows; // 0 = front foot, 1 = back foot, peak at v = 0.48
      var ridgeEnv = Math.sin(Math.pow(v, 0.85) * Math.PI);
      var row = [];
      for (var c = 0; c <= cols; c++) {
        var u = c / cols;
        var x = (u - 0.5) * width;
        var z = zCenter - v * depthSpan + (rnd() - 0.5) * 6;
        var env = 0.35 + 0.65 * Math.sin(u * Math.PI);
        var h = ridgeEnv * env * peakH * (
          0.56 + 0.28 * Math.sin(u * 5.2 + p1)
               + 0.16 * Math.sin(u * 13.7 + p2 + v * 2.1)
               + 0.09 * Math.cos(u * 27.0 + p3)
        ) + (rnd() - 0.5) * 2.6 * ridgeEnv;
        row.push([x, baseY + Math.max(0, h), z]);
      }
      grid.push(row);
    }
    for (var r2 = 0; r2 < rows; r2++) {
      for (var c2 = 0; c2 < cols; c2++) {
        var A = grid[r2][c2], B = grid[r2][c2 + 1], C = grid[r2 + 1][c2 + 1], D = grid[r2 + 1][c2];
        var opt = { kind: KIND.mountain, depth: depthT, tone: 0.3 + rnd() * 0.5, ao: 0.92 };
        this.tri(A, B, C, opt);
        this.tri(A, C, D, opt);
      }
    }
  };

  /* -------------------------------------------------------------------------
     3. BUILD ALL 6 LITERARY CITIES' 3D h = 0 SANCTUARIES
     ------------------------------------------------------------------------- */
  function buildLijiang3D() {
    var k = new Kit(false);
    var rnd = mulberry32(49706);

    /* 1. Far Yulong Snow Mountain massif & mid valley ridges */
    k.mountainRange(-355, 760, 120, -24, 96, 12401, 0.0);
    k.mountainRange(-235, 560, 80,  -26, 46, 12402, 0.42);

    /* 2. Valley & horizon skirt floor beneath Lijiang Ancient Town (seamless blend to mountain base) */
    k.quad([-280, -10, 28], [280, -10, 28], [320, -25, -80], [-320, -25, -80], { kind: KIND.mountain, depth: 0.88, tone: 0.32, ao: 0.86 });
    k.quad([-320, -25, -80], [320, -25, -80], [420, -14, -245], [-420, -14, -245], { kind: KIND.mountain, depth: 0.52, tone: 0.36, ao: 0.88 });
    k.quad([-420, -14, -245], [420, -14, -245], [520, -22, -460], [-520, -22, -460], { kind: KIND.mountain, depth: 0.22, tone: 0.40, ao: 0.90 });

    /* 3. 152 true 3D Naxi pitched-roof courtyard houses across 7 receding valley tiers */
    var tiersZ = [10, -4, -20, -42, -72, -112, -162];
    var tiersY = [2.2, -3.5, -8.8, -14.2, -18.5, -13.5, -6.5];
    var tiersN = [12, 16, 22, 26, 28, 26, 24];

    for (var t = 0; t < tiersZ.length; t++) {
      var depthT = 1.0 - t / (tiersZ.length - 1);
      var zBase = tiersZ[t];
      var yBase = tiersY[t];
      var count = tiersN[t];
      var spanX = 34 + t * 26;
      for (var i = 0; i < count; i++) {
        var u = (i + 0.5) / count - 0.5;
        var hx = u * spanX * 2 + (rnd() - 0.5) * (3.5 + t * 1.4);
        var hz = zBase + (rnd() - 0.5) * (4.5 + t * 2.2);
        var hy = yBase + Math.abs(u) * (3.0 + t * 1.8) + (rnd() - 0.5) * 1.2;
        var sc = 0.85 + rnd() * 0.45 + (1 - depthT) * 0.35;
        var hw = (3.4 + rnd() * 2.2) * sc;
        var hd = (2.6 + rnd() * 1.6) * sc;
        var wallH = (2.1 + rnd() * 1.4) * sc;
        var roofH = (1.35 + rnd() * 0.65) * sc;
        var ry = (rnd() - 0.5) * 0.48 + (i % 3 === 0 ? Math.PI * 0.5 : 0);

        k.gableHouse(hx, hy, hz, hw, wallH, roofH, hd, ry, {
          depth: depthT,
          tone: 0.25 + rnd() * 0.55
        });

        /* Warm amber courtyard / street lantern nestled beside eaves */
        if (rnd() < 0.82) {
          var lx = hx + (rnd() - 0.5) * hw * 0.85;
          var lz = hz + hd * 0.52;
          var ly = hy + wallH * (0.68 + rnd() * 0.24);
          var ls = 0.24 + (1 - depthT) * 0.24 + rnd() * 0.14;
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

    /* 4. Foreground High-Terrace Wooden Eaves, Rafters, Balustrade, Bamboo Slips & Lantern */
    /* Lower terrace balustrade sill */
    k.box(0, 9.1, 27.2, 34, 0.38, 0.45, { kind: KIND.timber, depth: 1.0, tone: 0.42, ao: 0.85 });
    for (var post = -6; post <= 6; post++) {
      k.box(post * 2.4, 7.2, 27.2, 0.24, 1.95, 0.24, { kind: KIND.timber, depth: 1.0, tone: 0.35, ao: 0.75 });
    }

    /* Diagonal cedar terrace eave beam & upturned flying corner rafter (top-left -> top-center) */
    k.at(-4.2, 22.8, 25.8, 0.08, -0.075);
    k.box(0, 0, 0, 17.5, 0.52, 0.75, { kind: KIND.timber, depth: 1.0, tone: 0.38, ao: 0.82, bottom: true });
    /* Carved projecting rafter tails under the eave */
    for (var rf = -7; rf <= 7; rf++) {
      k.box(rf * 1.08, -0.22, 0.55, 0.20, 0.22, 1.45, { kind: KIND.timber, depth: 1.0, tone: 0.3 + (rf & 1) * 0.15, ao: 0.72, bottom: true });
    }
    /* Pitched dark tile eave lip above rafters */
    k.box(0, 0.34, 0.22, 17.8, 0.24, 1.85, { kind: KIND.roofTile, depth: 1.0, tone: 0.36, ao: 0.92, bottom: true });
    /* Upturned flying corner tip on the right end of the eave */
    k.box(9.2, 0.42, 0.35, 1.8, 0.22, 0.65, { kind: KIND.roofTile, depth: 1.0, tone: 0.48, sx: 0.45, sz: 0.2, ao: 0.95, bottom: true });
    k.resetAt();

    /* 5 Hanging Wish Bamboo Slips (bones 2..6, framed inside narrow & wide viewports alike) */
    var bambooPivots = [];
    for (var b = 0; b < 5; b++) {
      var bx = -6.35 + b * 1.42;
      var by = 22.88 - b * 0.11;
      var bz = 26.15;
      var cordL = 1.35 + (b % 3) * 0.34;
      var slipH = 1.72 + (b % 2) * 0.24;
      bambooPivots.push({ bone: 2 + b, x: bx, y: by, z: bz, freq: 1.15 + b * 0.11, phase: b * 0.92 });

      k.bone = 2 + b;
      /* Hemp suspension cord */
      k.box(bx, by - cordL, bz, 0.032, cordL, 0.032, { kind: KIND.timber, depth: 1.0, tone: 0.6, ao: 0.9 });
      /* Aged bamboo wish plaque */
      k.box(bx, by - cordL - slipH, bz, 0.36, slipH, 0.055, { kind: KIND.bamboo, depth: 1.0, tone: 0.2 + b * 0.16, ao: 0.96, bottom: true });
    }

    /* Swaying Mulberry-Paper & Cedar Lantern (bone 1) */
    var lx0 = 1.85, ly0 = 22.15, lz0 = 25.95;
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

    return { kit: k, bambooPivots: bambooPivots, lanternPivot: lanternPivot, cityKind: 1 };
  }

  function buildOtherCity3D(cityId) {
    var k = new Kit(false);
    var rnd = mulberry32(cityId.charCodeAt(0) * 977 + cityId.charCodeAt(1) * 31);
    var lanternPivot = null, bambooPivots = [], cityKind = 2;

    if (cityId === "suzhou") {
      cityKind = 3;
      k.mountainRange(-340, 680, 90, -18, 32, 3130, 0.25);
      /* Moat water plane */
      k.quad([-280, 1.5, 28], [280, 1.5, 28], [280, 1.5, -240], [-280, 1.5, -240], { kind: KIND.water, depth: 0.5, tone: 0.5, ao: 1.0 });
      /* Foreground stone canal parapet */
      k.box(0, 8.8, 27.0, 36, 0.75, 0.65, { kind: KIND.stoneArch, depth: 1.0, tone: 0.45, ao: 0.85 });
      /* Ancient Suzhou crenellated moat wall + Jiangnan pitched houses & rose/amber neon */
      k.box(0, 1.5, -52, 220, 7.5, 4.5, { kind: KIND.wall, depth: 0.55, tone: 0.35, ao: 0.8 });
      k.gableHouse(0, 9.0, -52, 16, 4.2, 3.2, 8.5, 0, { depth: 0.55, tone: 0.45 });
      for (var i = 0; i < 36; i++) {
        var hx = (i / 35 - 0.5) * 190 + (rnd() - 0.5) * 5;
        var hz = -66 - rnd() * 85;
        k.gableHouse(hx, 1.8, hz, 5.5 + rnd() * 4, 3.5 + rnd() * 3, 2.0 + rnd(), 4.8, (rnd() - 0.5) * 0.3, { depth: 0.35, tone: 0.3 + rnd() * 0.5 });
        if (i % 2 === 0) {
          k.box(hx, 4.2, -48.5, 0.55, 0.75, 0.55, { kind: KIND.lampGlow, depth: rnd() * 0.5, tone: (i % 3 === 0) ? 0.92 : 0.45, ao: 1.0 });
        }
      }
    } else if (cityId === "xitang") {
      cityKind = 4;
      k.mountainRange(-340, 640, 80, -18, 22, 3094, 0.3);
      k.quad([-260, 2.0, 28], [260, 2.0, 28], [260, 2.0, -230], [-260, 2.0, -230], { kind: KIND.water, depth: 0.5, tone: 0.5, ao: 1.0 });
      /* Covered corridor roof overhang ("烟雨长廊") + swaying canal lantern */
      k.at(4.5, 22.7, 25.8, -0.06, 0.06);
      k.box(0, 0, 0, 18, 0.42, 1.9, { kind: KIND.roofTile, depth: 1.0, tone: 0.4, ao: 0.9, bottom: true });
      k.resetAt();
      k.box(8.8, 8.0, 26.2, 0.42, 14.8, 0.42, { kind: KIND.timber, depth: 1.0, tone: 0.35, ao: 0.85 });
      lanternPivot = { bone: 1, x: -1.8, y: 22.2, z: 26.0, bodyY: 19.6 };
      k.bone = 1;
      k.box(-1.8, 20.6, 26.0, 0.04, 1.6, 0.04, { kind: KIND.timber, depth: 1.0, tone: 0.5, ao: 0.9 });
      k.box(-1.8, 19.2, 26.0, 0.82, 1.4, 0.82, { kind: KIND.lantern, depth: 1.0, tone: 0.5, ao: 1.0, bottom: true });
      k.bone = 0;
      /* Single-arch Jiangnan stone bridge spanning the misty canal */
      k.arcBlock(0, -3.5, -46, 15.5, 18.2, -3.2, 3.2, -0.95, 0.95, 18, { kind: KIND.stoneArch, depth: 0.65, tone: 0.52, ao: 0.9 }, true);
      for (var xSide = -1; xSide <= 1; xSide += 2) {
        for (var j = 0; j < 14; j++) {
          var zz = -12 - j * 11;
          var xx = xSide * (18 + rnd() * 5);
          k.gableHouse(xx, 2.2, zz, 6.2, 4.2 + rnd() * 1.8, 2.2, 5.4, xSide * Math.PI * 0.5, { depth: 0.5, tone: 0.35 + rnd() * 0.4 });
          k.box(xx - xSide * 3.4, 4.8, zz, 0.42, 0.58, 0.42, { kind: KIND.lampGlow, depth: rnd() * 0.6, tone: 0.4, ao: 1.0 });
        }
      }
    } else if (cityId === "nanjing") {
      cityKind = 2;
      k.mountainRange(-330, 680, 95, -16, 38, 3206, 0.25);
      k.quad([-420, 1.0, 28], [420, 1.0, 28], [460, -12.0, -420], [-460, -12.0, -420], { kind: KIND.mountain, depth: 0.72, tone: 0.34, ao: 0.85 });
      /* Tulip Road small courtyard wall & plane-tree canopy silhouette */
      k.box(-5.5, 6.5, 23.5, 14, 4.2, 0.55, { kind: KIND.wall, depth: 0.95, tone: 0.44, ao: 0.85 });
      k.box(-5.5, 10.7, 23.5, 14.6, 0.32, 0.95, { kind: KIND.roofTile, depth: 0.95, tone: 0.4, ao: 0.9 });
      /* Expressive courtyard tree trunk & branches */
      k.at(6.8, 7.0, 22.0, 0, 0.12);
      k.box(0, 0, 0, 0.55, 8.5, 0.55, { kind: KIND.timber, depth: 0.95, tone: 0.3, ao: 0.8 });
      k.at(5.2, 14.6, 22.0, 0.2, 0.68);
      k.box(0, 0, 0, 0.32, 6.4, 0.32, { kind: KIND.timber, depth: 0.95, tone: 0.3, ao: 0.8 });
      k.resetAt();
      for (var n = 0; n < 34; n++) {
        var nx = (rnd() - 0.5) * 165;
        var nz = -16 - rnd() * 135;
        k.gableHouse(nx, 1.2, nz, 6.5 + rnd() * 4, 4.5 + rnd() * 3.5, 2.4, 5.8, (rnd() - 0.5) * 0.25, { depth: 0.45, tone: 0.3 + rnd() * 0.5 });
      }
    } else if (cityId === "xuzhou") {
      cityKind = 5;
      k.mountainRange(-340, 680, 90, -16, 30, 3426, 0.3);
      k.quad([-440, 1.5, 28], [440, 1.5, 28], [480, -12.0, -430], [-480, -12.0, -430], { kind: KIND.mountain, depth: 0.72, tone: 0.30, ao: 0.84 });
      /* Receding railway embankment, sleepers & two gleaming steel rails */
      k.box(2.0, 1.5, -95, 8.2, 1.1, 240, { kind: KIND.stoneArch, depth: 0.7, tone: 0.32, ao: 0.75 });
      k.box(0.5, 2.62, -95, 0.16, 0.18, 240, { kind: KIND.stoneArch, depth: 0.8, tone: 0.95, ao: 1.0 });
      k.box(3.5, 2.62, -95, 0.16, 0.18, 240, { kind: KIND.stoneArch, depth: 0.8, tone: 0.95, ao: 1.0 });
      for (var sl = 0; sl < 56; sl++) {
        k.box(2.0, 2.52, 22 - sl * 4.1, 4.6, 0.10, 0.42, { kind: KIND.timber, depth: 0.75, tone: 0.28, ao: 0.7 });
      }
      /* Old City West: Two weathered kerosene streetlamps glowing in the mist */
      var lampSpots = [[-4.8, 12.0], [-6.2, -16.0]];
      for (var kl = 0; kl < 2; kl++) {
        var kx = lampSpots[kl][0], kz = lampSpots[kl][1];
        k.box(kx, 1.5, kz, 0.26, 8.6, 0.26, { kind: KIND.timber, depth: 0.9, tone: 0.32, ao: 0.85 });
        k.box(kx + 0.55, 9.9, kz, 1.3, 0.18, 0.22, { kind: KIND.timber, depth: 0.9, tone: 0.32, ao: 0.85 });
        k.box(kx + 1.05, 9.15, kz, 0.52, 0.72, 0.52, { kind: KIND.lampGlow, depth: 0.05, tone: 0.95, ao: 1.0, bottom: true });
      }
      lanternPivot = { bone: 0, x: -3.75, y: 9.4, z: 12.0, bodyY: 9.4, fixed: true };
      /* Distant gliding night train light ribbon (bone 7) */
      k.bone = 7;
      for (var car = 0; car < 7; car++) {
        k.box(-18 + car * 5.2, 4.2, -138, 4.2, 0.85, 1.2, { kind: KIND.lampGlow, depth: 0.2, tone: 0.65, ao: 1.0 });
      }
      k.bone = 0;
      for (var xb = 0; xb < 28; xb++) {
        var bx2 = (xb % 2 ? 1 : -1) * (16 + rnd() * 75);
        var bz2 = -12 - rnd() * 145;
        k.gableHouse(bx2, 1.5, bz2, 6 + rnd() * 4, 3.8 + rnd() * 4, 1.6, 5.5, 0, { depth: 0.4, tone: 0.28 + rnd() * 0.45 });
      }
    } else {
      /* Qingdao: Coastal seawall, shimmering night sea & curving bay headland */
      cityKind = 6;
      k.mountainRange(-370, 760, 110, -18, 42, 3607, 0.25);
      k.quad([-420, 1.2, 28], [420, 1.2, 28], [460, 1.2, -440], [-460, 1.2, -440], { kind: KIND.water, depth: 0.5, tone: 0.5, ao: 1.0 });
      k.box(0, 8.6, 26.8, 38, 0.85, 0.75, { kind: KIND.stoneArch, depth: 1.0, tone: 0.48, ao: 0.88 });
      /* Organic multi-segment curving coastal headland & rocky lighthouse promontory */
      var capeSegs = 14;
      for (var cs = 0; cs < capeSegs; cs++) {
        var u0 = cs / capeSegs, u1 = (cs + 1) / capeSegs;
        var a0 = u0 * 1.48, a1 = u1 * 1.48;
        var x0 = -28 - (1 - Math.cos(a0)) * 185, z0 = -78 - Math.sin(a0) * 145;
        var x1 = -28 - (1 - Math.cos(a1)) * 185, z1 = -78 - Math.sin(a1) * 145;
        var back0 = 10 + u0 * 42, back1 = 10 + u1 * 42;
        k.quad([x1, 1.25, z1], [x0, 1.25, z0], [x0 - back0 * 0.65, 3.2 + u0 * 6.0, z0 - back0], [x1 - back1 * 0.65, 3.2 + u1 * 6.0, z1 - back1], {
          kind: KIND.mountain,
          depth: 0.55 - u0 * 0.25,
          tone: 0.34 + (cs % 3) * 0.08,
          ao: 0.85
        });
      }
      k.prismSpire(-28, 1.1, -80, 9, 7.5, 2.2, 0.8, { kind: KIND.mountain, depth: 0.55, tone: 0.42, ao: 0.90 });
      k.prismSpire(-28, 2.8, -79, 8, 2.2, 12.2, 2.6, { kind: KIND.wall, depth: 0.55, tone: 0.75, ao: 0.95 });
      k.box(-28, 14.8, -79, 1.5, 1.4, 1.5, { kind: KIND.lampGlow, depth: 0.02, tone: 0.96, ao: 1.0 });
      for (var q = 0; q < 40; q++) {
        var ang = (q / 39) * 1.35;
        var rad = 95 + rnd() * 95;
        var qx = -35 - Math.cos(ang) * rad;
        var qz = -78 - Math.sin(ang) * rad * 0.85;
        var qh = 4.0 + rnd() * 11.0;
        k.box(qx, 1.8, qz, 4.5 + rnd() * 3, qh, 4.5 + rnd() * 3, { kind: KIND.wall, depth: 0.4, tone: 0.35 + rnd() * 0.5, ao: 0.85 });
        if (q % 2 === 0) {
          k.box(qx, 2.8 + qh * 0.7, qz + 2.6, 0.6, 0.6, 0.6, { kind: KIND.lampGlow, depth: rnd() * 0.6, tone: 0.5, ao: 1.0 });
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
      sanctuary: createProgram(Sh.SANCTUARY_V, Sh.SANCTUARY_F),
      survey:    createProgram(Sh.SURVEY_V, Sh.SURVEY_F),
      cloud:     createProgram(Sh.CLOUD_V, Sh.CLOUD_F),
      cStone:    createProgram(Sh.SANCTUARY_V, Sh.CITADEL_STONE_F),
      cGlass:    createProgram(Sh.SANCTUARY_V, Sh.CITADEL_GLASS_F),
      hairline:  createProgram(Sh.HAIRLINE_V, Sh.HAIRLINE_F),
      swarm:     createProgram(Sh.CRYSTAL_SWARM_V, Sh.CRYSTAL_SWARM_F),
      glint:     createProgram(Sh.GLINT_V, Sh.GLINT_F),
      copy:      createProgram(Sh.QUAD_V, Sh.COPY_F),
      bright:    createProgram(Sh.QUAD_V, Sh.BRIGHT_F),
      blur:      createProgram(Sh.QUAD_V, Sh.BLUR_F),
      post:      createProgram(Sh.QUAD_V, Sh.POST_F)
    };
    for (var pk in progs) {
      if (!progs[pk]) return null;
    }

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

      var ib = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(kit.idx), gl.STATIC_DRAW);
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
      return { vao: vao, count: kit.idx.length, hairVao: hairVao, hairCount: hairCount };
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
        var built = cityId === "lijiang" ? buildLijiang3D() : buildOtherCity3D(cityId);
        cityMeshes[cityId] = {
          gpu: uploadKit(built.kit),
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
       7. FRAMEBUFFER OBJECTS (main HDR + behind refraction + 2-cascade Bloom)
       ----------------------------------------------------------------------- */
    var fbos = {};
    var fbW = 2, fbH = 2;

    function makeFBO(w, h, withDepth) {
      var tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      var internalFmt = hasFloatFBO ? gl.RGBA16F : gl.RGBA8;
      var type = hasFloatFBO ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE;
      gl.texImage2D(gl.TEXTURE_2D, 0, internalFmt, w, h, 0, gl.RGBA, type, null);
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
        hasFloatFBO = false;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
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

    /* Preallocated matrices & bone uniform buffer */
    var mProj = new Float32Array(16);
    var mView = new Float32Array(16);
    var mViewRot = new Float32Array(16);
    var mVP = new Float32Array(16);
    var bonesFlat = new Float32Array(16 * 16);
    var tmpBone = new Float32Array(16);
    for (var bi = 0; bi < 16; bi++) {
      mat4Identity(tmpBone);
      bonesFlat.set(tmpBone, bi * 16);
    }

    var camEye = [0, 18, 44], camLook = [0, 9.5, -135], camUp = [0, 1, 0];
    var orbitYaw = 0, orbitPitch = 0, targetYaw = 0, targetPitch = 0;
    var lastFrameSec = 0;

    function addOrbitDelta(dx, dy) {
      targetYaw = clamp(targetYaw - dx * 0.0042, -1.65, 1.65);
      targetPitch = clamp(targetPitch + dy * 0.0030, -0.36, 0.48);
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

      /* Smooth orbit damping */
      orbitYaw += (targetYaw - orbitYaw) * (1 - Math.exp(-dt * 6.5));
      orbitPitch += (targetPitch - orbitPitch) * (1 - Math.exp(-dt * 6.5));
      if (altH < 1.25) {
        /* Gently return Sky City orbit toward center when descending to ground/map */
        targetYaw *= Math.exp(-dt * 1.8);
        targetPitch *= Math.exp(-dt * 1.8);
      }

      /* Compute continuous camera position & look target */
      evalCameraRail(altH, camEye, camLook);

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

      camLook[1] += params.dwellRatio * 5.2 * groundWeight;
      camEye[0] += pxOff * (1.8 * groundWeight + 8.0 * (1 - groundWeight - skyWeight));
      camEye[1] -= pyOff * (1.0 * groundWeight + 4.0 * (1 - groundWeight));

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

      var fovDeg = aspect < 0.85 ? 54 : 42;
      mat4Perspective(mProj, fovDeg * Math.PI / 180, aspect, 1.2, 2400.0);
      mat4LookAt(mView, camEye, camLook, camUp);
      mViewRot.set(mView);
      mViewRot[12] = mViewRot[13] = mViewRot[14] = 0;
      mat4Mul(mVP, mProj, mView);

      /* Convert RGB [0..255] palette -> linear-ish normalized [0..1] floats */
      var n3 = function (rgb) { return [rgb[0] / 255, rgb[1] / 255, rgb[2] / 255]; };
      var sunAz = ((solar.trueSolarMin / 1440) * TAU) - Math.PI;
      var sunEl = solar.alt * Math.PI / 180;
      var sunDir = [
        Math.sin(sunAz) * Math.cos(sunEl),
        Math.sin(sunEl),
        -Math.cos(sunAz) * Math.cos(sunEl)
      ];
      var cityLatRad = (params.city.lat || 26.87) * Math.PI / 180;
      var poleDir = [0, Math.sin(cityLatRad), -Math.cos(cityLatRad)];
      var moonDir = [0.44, 0.56, -0.70];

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
        highMix: smoothstep(0.68, 1.88, altH)
      };

      /* Update dynamic 3D bones (lantern, 5 bamboo slips, Xuzhou train, astrolabe & guardian rings) */
      var activeCityMesh = getCityMesh(params.city.id);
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
          mat4PivotEuler(tmpBone, lp.x, lp.y, lp.z, swX, swZ * 0.4, swZ, 0, 0, 0);
          bonesFlat.set(tmpBone, lp.bone * 16);
          var drop = lp.y - lp.bodyY;
          lanternWorldPos = [lp.x + Math.sin(swZ) * drop, lp.bodyY, lp.z];
          lanternPower = pal.lamp * 1.65;
        }
      }

      var prevWave = null;
      for (var bi2 = 0; bi2 < activeCityMesh.bambooPivots.length; bi2++) {
        var bp = activeCityMesh.bambooPivots[bi2];
        var wave = reduced ? 0 : (
          Math.sin(timeSec * bp.freq + bp.phase) * 0.065 +
          Math.sin(timeSec * 0.53 + bp.phase * 0.7) * 0.042 +
          gust * (0.115 + (bi2 % 2) * 0.032)
        );
        if (prevWave !== null && !reduced && altH < 0.35 && Math.abs(wave - prevWave) > 0.115 && gust > 0.56) {
          if (params.onBambooClack) params.onBambooClack(gust);
        }
        prevWave = wave;
        mat4PivotEuler(tmpBone, bp.x, bp.y, bp.z, wave * 0.32, wave * 1.35, wave, 0, 0, 0);
        bonesFlat.set(tmpBone, bp.bone * 16);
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

      /* ==================== PASS 1: OPAQUE & BACKGROUND INTO mainFBO ==================== */
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbos.main.fbo);
      gl.viewport(0, 0, fbos.main.w, fbos.main.h);
      gl.enable(gl.DEPTH_TEST);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
      gl.clearColor(0.03, 0.05, 0.09, 1.0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      /* 1A. Sky Dome */
      gl.depthFunc(gl.LEQUAL);
      gl.depthMask(false);
      gl.useProgram(progs.sky.prog);
      bindAirUniforms(progs.sky, env);
      gl.uniformMatrix4fv(progs.sky.u.uProj, false, mProj);
      gl.uniformMatrix4fv(progs.sky.u.uViewRot, false, mViewRot);
      gl.uniform3fv(progs.sky.u.uPoleDir, poleDir);
      gl.uniform3fv(progs.sky.u.uMoonDir, moonDir);
      gl.bindVertexArray(skyCube.vao);
      gl.drawElements(gl.TRIANGLES, skyCube.count, gl.UNSIGNED_SHORT, 0);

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
        gl.bindVertexArray(roadBeaconsGpu.vao);
        gl.drawElements(gl.TRIANGLES, roadBeaconsGpu.count, gl.UNSIGNED_INT, 0);
      }

      /* 1C. h = 0 Active Literary City 3D Sanctuary */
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
        gl.uniform3f(progs.sanctuary.u.uWorldOffset, 0, -altH * 28.0, 0);
        gl.uniform1f(progs.sanctuary.u.uAlpha, sanctuaryAlpha);
        gl.uniform1f(progs.sanctuary.u.uLamp, pal.lamp);
        gl.uniform3fv(progs.sanctuary.u.uRidgeFar, n3(pal.ridgeFar));
        gl.uniform3fv(progs.sanctuary.u.uRidgeNear, n3(pal.ridgeNear));
        gl.uniform3fv(progs.sanctuary.u.uEavesCol, n3(pal.eaves));
        gl.uniform3f(progs.sanctuary.u.uLanternPos, lanternWorldPos[0], lanternWorldPos[1] - altH * 28.0, lanternWorldPos[2]);
        gl.uniform1f(progs.sanctuary.u.uLanternPower, lanternPower * sanctuaryAlpha);
        gl.uniform1f(progs.sanctuary.u.uCityKind, activeCityMesh.cityKind);
        gl.bindVertexArray(activeCityMesh.gpu.vao);
        gl.drawElements(gl.TRIANGLES, activeCityMesh.gpu.count, gl.UNSIGNED_INT, 0);
      }

      /* 1D. 3D Cloud Sea Strata (sorted back-to-front relative to camera Y) */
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

      /* 1E. Sky City Opaque Stone Islands & Guardian Rings (drawn BEFORE uBehind snapshot!) */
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
      }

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

        var hairTargets = [citadelGlassGpu, citadelStoneGpu];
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

      /* Project 6 Literary Road 3D beacons to 2D screen coordinates for labels & picking */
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

      /* ==================== PASS 3: 2-CASCADE BLOOM & FILMIC POST ==================== */
      gl.disable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.depthMask(false);

      blitPass(progs.bright, fbos.b1, fbos.main.tex);

      function blurPingPong(a, b, radius) {
        blitPass(progs.blur, b, a.tex, function (u) { gl.uniform2f(u.uDir, radius / a.w, 0); });
        blitPass(progs.blur, a, b.tex, function (u) { gl.uniform2f(u.uDir, 0, radius / a.h); });
      }
      blurPingPong(fbos.b1, fbos.b1t, 1.15);
      blurPingPong(fbos.b1, fbos.b1t, 1.85);
      blitPass(progs.copy, fbos.b2, fbos.b1.tex);
      blurPingPong(fbos.b2, fbos.b2t, 1.25);
      blurPingPong(fbos.b2, fbos.b2t, 2.15);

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
        surveyAlpha: surveyAlpha
      };
    }

    return {
      renderFrame: renderFrame,
      addOrbitDelta: addOrbitDelta
    };
  }

  window.NorthWorld3D = {
    createEngine: createEngine,
    geoToWorldXZ: geoToWorldXZ
  };
})();
