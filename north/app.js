(function () {
  "use strict";

  var IS_WALK_MODE = window.NORTH_MODE === "walk";

  /* =====================================================================
     1. SIX BOOK CITIES & SANCTUARY METADATA (Zero copyrighted prose)
     ===================================================================== */
  var CITIES = [
    {
      id: "lijiang",
      name: "丽江",
      spot: "高处檐下 · 冰火酒吧",
      lat: 26.87,
      lon: 100.23,
      elevM: 2418,
      crafted: true,
      bookHint: "我的郁金香小姐",
      note: "俯身可见整座古城，屋檐下悬着竹片与随风摇曳的灯笼。"
    },
    {
      id: "nanjing",
      name: "南京",
      spot: "莫愁路 · 郁金香路小院",
      lat: 32.06,
      lon: 118.80,
      elevM: 22,
      crafted: true,
      bookHint: "我的26岁女房客 / 我的郁金香小姐",
      note: "黄昏玻璃窗外的余晖，与夏夜月光落下的小院。"
    },
    {
      id: "suzhou",
      name: "苏州",
      spot: "护城河 · 空城里与第五个季节",
      lat: 31.30,
      lon: 120.62,
      elevM: 12,
      crafted: true,
      bookHint: "我的26岁女房客",
      note: "晚风吹过护城河，霓虹的倒影在水面轻轻晃动。"
    },
    {
      id: "xitang",
      name: "西塘",
      spot: "河埠 · 我在西塘等你",
      lat: 30.94,
      lon: 120.89,
      elevM: 8,
      crafted: true,
      bookHint: "我的26岁女房客",
      note: "等一阵风，等一场雪，等一个走过廊棚的人。"
    },
    {
      id: "xuzhou",
      name: "徐州",
      spot: "老城区 · 旧城以西与铁轨雨夜",
      lat: 34.26,
      lon: 117.18,
      elevM: 36,
      crafted: true,
      bookHint: "我的26岁女房客",
      note: "路口两盏风化的煤油灯，不加糖的苦咖啡，与雨夜远去的火车。"
    },
    {
      id: "qingdao",
      name: "青岛",
      spot: "海岸 · 夜海与城市灯火",
      lat: 36.07,
      lon: 120.38,
      elevM: 18,
      crafted: true,
      bookHint: "我的青岛姑娘",
      note: "海水折射的光飞向夜空，身后是有温度的万家灯火。"
    }
  ];

  var CITY_MAP = {};
  CITIES.forEach(function (c) { CITY_MAP[c.id] = c; });

  /* Literary Road connections on h=1 map */
  var ROAD_EDGES = [
    ["qingdao", "xuzhou"],
    ["xuzhou", "nanjing"],
    ["nanjing", "suzhou"],
    ["suzhou", "xitang"],
    ["nanjing", "lijiang"]
  ];

  /* =====================================================================
     2. ASTRONOMICAL SOLAR FORMULA & ATMOSPHERIC SKY PALETTE ENGINE
     ===================================================================== */
  var DEG = Math.PI / 180;
  var RAD = 180 / Math.PI;

  function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smoothstep(e0, e1, x) {
    var t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function dayOfYearFromDate(d) {
    var start = Date.UTC(d.getUTCFullYear(), 0, 0);
    var now = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
    return Math.floor((now - start) / 86400000);
  }

  /* NOAA solar position (accurate to < 1.5 min for sunrise/sunset) */
  function computeSolar(dateObj, lat, lon) {
    var doy = dayOfYearFromDate(dateObj);
    var utcHours = dateObj.getUTCHours() + dateObj.getUTCMinutes() / 60 + dateObj.getUTCSeconds() / 3600;
    var gamma = (2 * Math.PI / 365) * (doy - 1 + (utcHours - 12) / 24);

    var eqTime = 229.18 * (
      0.000075 +
      0.001868 * Math.cos(gamma) -
      0.032077 * Math.sin(gamma) -
      0.014615 * Math.cos(2 * gamma) -
      0.040849 * Math.sin(2 * gamma)
    );

    var decl =
      0.006918 -
      0.399912 * Math.cos(gamma) +
      0.070257 * Math.sin(gamma) -
      0.006758 * Math.cos(2 * gamma) +
      0.000907 * Math.sin(2 * gamma) -
      0.002697 * Math.cos(3 * gamma) +
      0.001480 * Math.sin(3 * gamma);

    var utcMinutes = utcHours * 60;
    var trueSolarMin = ((utcMinutes + 4 * lon + eqTime) % 1440 + 1440) % 1440;
    var hourAngleDeg = trueSolarMin / 4 - 180;
    var ha = hourAngleDeg * DEG;
    var latR = lat * DEG;

    var sinAlt = Math.sin(latR) * Math.sin(decl) + Math.cos(latR) * Math.cos(decl) * Math.cos(ha);
    var alt = Math.asin(clamp(sinAlt, -1, 1)) * RAD;

    /* Sunrise / sunset in China Standard Time (UTC+8 minutes from 00:00) */
    var cosH0 = (Math.cos(90.833 * DEG) - Math.sin(latR) * Math.sin(decl)) / (Math.cos(latR) * Math.cos(decl));
    var sunriseCST = null, sunsetCST = null;
    if (cosH0 >= -1 && cosH0 <= 1) {
      var h0Deg = Math.acos(cosH0) * RAD;
      var noonUTC = 720 - 4 * lon - eqTime;
      sunriseCST = ((noonUTC - 4 * h0Deg + 480) % 1440 + 1440) % 1440;
      sunsetCST = ((noonUTC + 4 * h0Deg + 480) % 1440 + 1440) % 1440;
    }

    var cstMin = ((utcMinutes + 480) % 1440 + 1440) % 1440;
    return {
      alt: alt,
      isMorning: trueSolarMin < 720,
      trueSolarMin: trueSolarMin,
      cstMin: cstMin,
      sunriseCST: sunriseCST,
      sunsetCST: sunsetCST,
      doy: doy,
      utcMin: utcMinutes,
      eqTime: eqTime,
      decl: decl
    };
  }

  function hexToRgb(hex) {
    var v = parseInt(hex.slice(1), 16);
    return [(v >> 16) & 255, (v >> 8) & 255, v & 255];
  }

  function lerpRgb(a, b, t) {
    return [
      Math.round(a[0] + (b[0] - a[0]) * t),
      Math.round(a[1] + (b[1] - a[1]) * t),
      Math.round(a[2] + (b[2] - a[2]) * t)
    ];
  }

  function rgbStr(c, alpha) {
    if (alpha === undefined) return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")";
    return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + alpha.toFixed(3) + ")";
  }

  function parseSkyStops(list) {
    return list.map(function (s) {
      return {
        alt: s.alt,
        z: hexToRgb(s.z), m: hexToRgb(s.m), h: hexToRgb(s.h), g: hexToRgb(s.g),
        rf: hexToRgb(s.rf), rn: hexToRgb(s.rn), ev: hexToRgb(s.ev),
        lamp: s.lamp, star: s.star
      };
    });
  }

  /* Style A (Default): Original Moody Literary Slate & Twilight Ink ("旧城墨灰") */
  var SKY_STOPS_SLATE = parseSkyStops([
    { alt: -22, z: "#060a14", m: "#0e172a", h: "#17253f", g: "#223252", rf: "#10192c", rn: "#090e1a", ev: "#05070e", lamp: 1.00, star: 0.95 },
    { alt: -11, z: "#0b1326", m: "#192846", h: "#2d3d5e", g: "#484d6e", rf: "#17223a", rn: "#0d1424", ev: "#070a12", lamp: 0.94, star: 0.62 },
    { alt: -5.5, z: "#162647", m: "#32496f", h: "#756778", g: "#b07466", rf: "#27334c", rn: "#161e30", ev: "#0b101b", lamp: 0.80, star: 0.22 },
    { alt: -1.2, z: "#233c66", m: "#596a88", h: "#cc7d57", g: "#e89c66", rf: "#3c4359", rn: "#232838", ev: "#121520", lamp: 0.56, star: 0.03 },
    { alt: 3.2,  z: "#305482", m: "#788ea8", h: "#e2a66f", g: "#f2c385", rf: "#556075", rn: "#343c4d", ev: "#1b202b", lamp: 0.22, star: 0.00 },
    { alt: 12.0, z: "#356696", m: "#7ca3c2", h: "#d8cfc0", g: "#efe3cd", rf: "#6a839c", rn: "#45586e", ev: "#232d3a", lamp: 0.00, star: 0.00 },
    { alt: 34.0, z: "#2a5d90", m: "#6b9ac0", h: "#c6d7e2", g: "#e3ecf0", rf: "#718fa9", rn: "#4b647b", ev: "#253240", lamp: 0.00, star: 0.00 },
    { alt: 65.0, z: "#225285", m: "#5f92bc", h: "#bcd0de", g: "#dde9f0", rf: "#6c8ba6", rn: "#476178", ev: "#23303d", lamp: 0.00, star: 0.00 }
  ]);

  /* Style B (Toggle): Dreamcore Eye-Spa Cerulean, Shallow Aqua & Milk-Mist ("梦核晴澜") */
  var SKY_STOPS_DREAM = parseSkyStops([
    { alt: -22, z: "#091224", m: "#162642", h: "#293d5f", g: "#3a5073", rf: "#172640", rn: "#0f1a2d", ev: "#080e1a", lamp: 1.00, star: 0.95 },
    { alt: -11, z: "#0f1c36", m: "#203356", h: "#3b4f72", g: "#576285", rf: "#20304d", rn: "#142036", ev: "#0a1120", lamp: 0.94, star: 0.62 },
    { alt: -5.5, z: "#1c3158", m: "#3c5680", h: "#827488", g: "#bc8174", rf: "#31425f", rn: "#1e2a40", ev: "#101828", lamp: 0.80, star: 0.22 },
    { alt: -1.2, z: "#2d4c78", m: "#667c9c", h: "#d48d6b", g: "#f0ab7a", rf: "#4c5870", rn: "#313b4f", ev: "#1a2232", lamp: 0.56, star: 0.03 },
    { alt: 3.2,  z: "#46709c", m: "#89a5c0", h: "#e8ba8c", g: "#f6d4a4", rf: "#6f8399", rn: "#4d5e73", ev: "#2c394a", lamp: 0.22, star: 0.00 },
    { alt: 12.0, z: "#5d90ba", m: "#95bcd8", h: "#dfeaf2", g: "#f5efe6", rf: "#9bb6cb", rn: "#7493ac", ev: "#48627a", lamp: 0.00, star: 0.00 },
    { alt: 34.0, z: "#689cc5", m: "#9fc5e0", h: "#e6f1f7", g: "#f5f9fc", rf: "#a5c0d5", rn: "#7d9cb5", ev: "#4e6981", lamp: 0.00, star: 0.00 },
    { alt: 65.0, z: "#6095c0", m: "#98c0de", h: "#e3eff6", g: "#f3f8fb", rf: "#a0bcd2", rn: "#7999b3", ev: "#4b667e", lamp: 0.00, star: 0.00 }
  ]);

  function evalStopSet(stops, a, cloud, isDream) {
    var s0 = stops[0], s1 = stops[stops.length - 1], t = 0;
    for (var i = 0; i < stops.length - 1; i++) {
      if (a >= stops[i].alt && a <= stops[i + 1].alt) {
        s0 = stops[i];
        s1 = stops[i + 1];
        t = (a - s0.alt) / (s1.alt - s0.alt);
        break;
      }
    }
    var z = lerpRgb(s0.z, s1.z, t);
    var m = lerpRgb(s0.m, s1.m, t);
    var h = lerpRgb(s0.h, s1.h, t);
    var g = lerpRgb(s0.g, s1.g, t);
    var rf = lerpRgb(s0.rf, s1.rf, t);
    var rn = lerpRgb(s0.rn, s1.rn, t);
    var ev = lerpRgb(s0.ev, s1.ev, t);

    if (cloud > 0.05) {
      if (isDream) {
        var dayMix = smoothstep(-3.0, 12.0, a);
        var pearlMist = lerpRgb([34, 48, 72], [218, 231, 240], dayMix);
        var dPull = cloud * 0.18;
        z = lerpRgb(z, pearlMist, dPull * 0.55);
        m = lerpRgb(m, pearlMist, dPull * 0.65);
        h = lerpRgb(h, pearlMist, dPull * 0.45);
      } else {
        var lum = Math.round((m[0] * 0.3 + m[1] * 0.5 + m[2] * 0.2));
        var overcast = [lum, lum + 2, lum + 6];
        var sPull = cloud * 0.42;
        z = lerpRgb(z, overcast, sPull * 0.65);
        m = lerpRgb(m, overcast, sPull * 0.75);
        h = lerpRgb(h, overcast, sPull * 0.82);
      }
    }
    return {
      z: z, m: m, h: h, g: g, rf: rf, rn: rn, ev: ev,
      lamp: lerp(s0.lamp, s1.lamp, t),
      star: lerp(s0.star, s1.star, t)
    };
  }

  function evaluateSkyPalette(solar, weather, dreamMixOpt, moodMixOpt) {
    var a = clamp(solar.alt, -22, 65);
    var dm = dreamMixOpt !== undefined ? clamp(dreamMixOpt, 0, 1) : (state && state.dreamMix ? state.dreamMix : 0);
    var rainM = moodMixOpt ? clamp(moodMixOpt.rain || 0, 0, 1) : (state && state.rainMix ? state.rainMix : 0);
    var snowM = moodMixOpt ? clamp(moodMixOpt.snow || 0, 0, 1) : (state && state.snowMix ? state.snowMix : 0);
    var windM = moodMixOpt ? clamp(moodMixOpt.wind || 0, 0, 1) : (state && state.windMix ? state.windMix : 0);
    var cloud = weather ? clamp((weather.cloud || 0) / 100, 0, 1) : 0.18;
    var pS = evalStopSet(SKY_STOPS_SLATE, a, cloud, false);
    var pD = evalStopSet(SKY_STOPS_DREAM, a, cloud, true);

    var z  = dm <= 0.001 ? pS.z  : (dm >= 0.999 ? pD.z  : lerpRgb(pS.z,  pD.z,  dm));
    var m  = dm <= 0.001 ? pS.m  : (dm >= 0.999 ? pD.m  : lerpRgb(pS.m,  pD.m,  dm));
    var h  = dm <= 0.001 ? pS.h  : (dm >= 0.999 ? pD.h  : lerpRgb(pS.h,  pD.h,  dm));
    var g  = dm <= 0.001 ? pS.g  : (dm >= 0.999 ? pD.g  : lerpRgb(pS.g,  pD.g,  dm));
    var rf = dm <= 0.001 ? pS.rf : (dm >= 0.999 ? pD.rf : lerpRgb(pS.rf, pD.rf, dm));
    var rn = dm <= 0.001 ? pS.rn : (dm >= 0.999 ? pD.rn : lerpRgb(pS.rn, pD.rn, dm));
    var ev = dm <= 0.001 ? pS.ev : (dm >= 0.999 ? pD.ev : lerpRgb(pS.ev, pD.ev, dm));

    /* Subtle morning cool rose vs evening warm amber shift */
    if (solar.isMorning && a > -7 && a < 8) {
      var mw = 1 - Math.abs(a - 0.5) / 7.5;
      h = lerpRgb(h, [210, 160, 176], mw * 0.27);
      g = lerpRgb(g, [235, 195, 203], mw * 0.24);
    }

    var lamp = lerp(pS.lamp, pD.lamp, dm);
    var star = lerp(pS.star, pD.star, dm) * (1 - cloud * 0.75);
    var mist = 0.16 + cloud * 0.28 + (solar.isMorning && a > -4 && a < 14 ? 0.14 : 0);
    var dayK = smoothstep(-4, 14, a);

    /* Rain mood: deep ink-green silhouettes + misty Jiangnan blue-grey horizon + warm lantern contrast */
    if (rainM > 0.001) {
      z  = lerpRgb(z,  lerpRgb([7, 15, 16],  [58, 76, 82],  dayK), rainM * 0.62);
      m  = lerpRgb(m,  lerpRgb([14, 27, 26], [84, 108, 112], dayK), rainM * 0.60);
      h  = lerpRgb(h,  lerpRgb([30, 50, 48], [118, 142, 144], dayK), rainM * 0.58);
      g  = lerpRgb(g,  lerpRgb([56, 86, 86], [148, 168, 170], dayK), rainM * 0.52);
      rf = lerpRgb(rf, lerpRgb([16, 28, 25], [64, 82, 84],  dayK), rainM * 0.55);
      rn = lerpRgb(rn, lerpRgb([9, 19, 15],  [42, 56, 56],  dayK), rainM * 0.58);
      ev = lerpRgb(ev, lerpRgb([5, 12, 8],   [24, 34, 30],  dayK), rainM * 0.64);
      lamp = clamp(lamp + rainM * (0.28 - 0.16 * dayK), 0, 1.35);
      star *= (1 - rainM * 0.92);
      mist += rainM * 0.28;
    }

    /* Night snow mood: keep sky & buildings dark silhouettes, never wash out night sky */
    if (snowM > 0.001) {
      z  = lerpRgb(z,  lerpRgb([5, 6, 9],    [92, 102, 116], dayK), snowM * 0.72);
      m  = lerpRgb(m,  lerpRgb([10, 11, 15], [116, 128, 142], dayK), snowM * 0.70);
      h  = lerpRgb(h,  lerpRgb([17, 19, 24], [146, 156, 168], dayK), snowM * 0.68);
      g  = lerpRgb(g,  lerpRgb([24, 28, 36], [164, 174, 186], dayK), snowM * 0.64);
      rf = lerpRgb(rf, lerpRgb([12, 13, 16], [84, 92, 104],  dayK), snowM * 0.68);
      rn = lerpRgb(rn, lerpRgb([8, 9, 11],   [54, 60, 68],   dayK), snowM * 0.72);
      ev = lerpRgb(ev, lerpRgb([4, 4, 6],    [32, 36, 42],   dayK), snowM * 0.76);
      star *= (1 - snowM * 0.94);
      mist += snowM * 0.14;
    }

    /* Evening wind mood: slightly lower, heavier brooding cloud horizon */
    if (windM > 0.001) {
      z  = lerpRgb(z,  lerpRgb([10, 15, 24], [62, 76, 94],  dayK), windM * 0.34);
      h  = lerpRgb(h,  lerpRgb([28, 38, 52], [118, 134, 150], dayK), windM * 0.28);
      mist += windM * 0.08;
    }

    var phase = "夜深";
    if (a >= 16) phase = solar.isMorning ? "晴昼" : "午后";
    else if (a >= 4) phase = solar.isMorning ? "晨光" : "斜阳";
    else if (a >= -1.5) phase = solar.isMorning ? "日出" : "余晖";
    else if (a >= -6.5) phase = solar.isMorning ? "微亮" : "暮色";
    else if (a >= -13) phase = solar.isMorning ? "破晓前" : "初夜";

    return {
      zenith: z,
      mid: m,
      horizon: h,
      glow: g,
      ridgeFar: rf,
      ridgeNear: rn,
      eaves: ev,
      lamp: lamp,
      star: star,
      mist: mist,
      isDaylight: a > 5.5,
      phase: phase
    };
  }

  /* Optional Open-Meteo weather cache (graceful fallback if offline) */
  var WEATHER_KEY = "north.weather.v1";
  var weatherMap = {};
  try {
    var cachedW = JSON.parse(localStorage.getItem(WEATHER_KEY) || "null");
    if (cachedW && cachedW.ts && (Date.now() - cachedW.ts < 35 * 60 * 1000)) {
      weatherMap = cachedW.data || {};
    }
  } catch (e) {}

  function fetchOptionalWeather() {
    if (Object.keys(weatherMap).length >= CITIES.length) return;
    var lats = CITIES.map(function (c) { return c.lat.toFixed(2); }).join(",");
    var lons = CITIES.map(function (c) { return c.lon.toFixed(2); }).join(",");
    var url = "https://api.open-meteo.com/v1/forecast?latitude=" + lats +
      "&longitude=" + lons + "&current=cloud_cover,precipitation,snowfall,wind_speed_10m&timezone=Asia%2FShanghai";
    fetch(url).then(function (r) { return r.ok ? r.json() : null; }).then(function (data) {
      if (!data) return;
      var list = Array.isArray(data) ? data : [data];
      list.forEach(function (item, idx) {
        if (!CITIES[idx] || !item || !item.current) return;
        weatherMap[CITIES[idx].id] = {
          cloud: item.current.cloud_cover || 0,
          rain: item.current.precipitation || 0,
          snow: item.current.snowfall || 0,
          wind: item.current.wind_speed_10m || 6
        };
      });
      try {
        localStorage.setItem(WEATHER_KEY, JSON.stringify({ ts: Date.now(), data: weatherMap }));
      } catch (e) {}
    }).catch(function () { /* offline is expected & fine */ });
  }

  /* =====================================================================
     3. BOOKMARK MARKDOWN PARSER, CHAPTER CAUSAL ATTRIBUTION & SANITIZER
     ===================================================================== */
  var STORE_KEY = "north.bookmarks.v1";
  var TARGET_BOOKS = ["我的26岁女房客", "我的郁金香小姐", "我的青岛姑娘"];

  var CITY_MATCHERS = [
    { id: "lijiang", re: /丽江|冰火酒吧/ },
    { id: "xitang",  re: /西塘/ },
    { id: "xuzhou",  re: /徐州|旧城以西|水宿山行|板爹/ },
    { id: "nanjing", re: /南京|莫愁|郁金香.{0,2}路|弄堂/ },
    { id: "suzhou",  re: /苏州|第五个季节|空城里|护城河|卓美/ },
    { id: "qingdao", re: /青岛/ }
  ];

  var ATMO_RE = /(夜|风|灯|雨|雪|夕阳|黄昏|余晖|日落|天色|天空|月|星|云|雾|海|河|湖|街|巷|弄堂|院|屋檐|灯笼|竹|藤编|铁轨|火车|煤油灯|咖啡|酒|烟|茶|安静|孤独|失神|开阔|远方|古城|微亮|霓虹|潮|晚)/;
  var NOISY_RE = /(微信朋友圈|老板娘|多少钱|滚蛋|傻逼|卧槽|他妈的|离婚|怀孕|急诊|手术|\u26b9)/;
  var CLEAN_STARTER_RE = /^([\u201c"「『]|我|你|她|他|这|那|在|当|从|天|夜|晚|风|雨|雪|月|阳|春|夏|秋|冬|今|昨|次|片|许|沉|安|也|可|但|只|是|因|如|虽|尽|原|终|忽|渐|没|不|有|离|走|看|听|吹|吃|回|来|坐|站)/;

  function looksBrokenHead(s) {
    var openQ = (s.match(/[\u201c"「『]/g) || []).length;
    var closeQ = (s.match(/[\u201d"」』]/g) || []).length;
    if (closeQ > openQ) return true;
    if (/^[，、：；。！？…）)\u201d"」』]/.test(s)) return true;
    if (s.length < 7) return true;
    if (!CLEAN_STARTER_RE.test(s) && s.length < 24) return true;
    if (/^(的|了|着|过|吗|呢|吧|啊|地|得|[个只条张杯盏座片阵声口句段双份种点些次][^\u201c，。]{1,8})/.test(s)) return true;
    return false;
  }

  function cleanBookmarkPassage(rawBody) {
    var cleanedRaw = rawBody.replace(/\ua537/g, "");
    var rawLines = cleanedRaw.split(/\n+/).filter(function (s) { return s.trim().length > 0; });
    if (!rawLines.length) return { cleaned: "", complete: false };

    /* In Legado exports, line 0 starts with single space (screen top cut), while line 1+ starts with \u3000\u3000 (true paragraph head) */
    var firstIsScreenCut = !/^\u3000/.test(rawLines[0]) && rawLines.length > 1 && /^\u3000/.test(rawLines[1]);
    var paras = rawLines.map(function (s) { return s.replace(/^[\s\u3000]+/, "").trim(); }).filter(Boolean);

    if (paras.length > 1 && (looksBrokenHead(paras[0]) || (firstIsScreenCut && !CLEAN_STARTER_RE.test(paras[0])))) {
      paras.shift();
    }

    var full = paras.join("\n");
    var tokens = full.match(/[^。！？…\n]+[。！？…]+[\u201d"\u2019」』]?|[^。！？…\n]+$/g) || [full];
    var start = 0, end = tokens.length - 1;
    if (tokens.length > 1 && looksBrokenHead(tokens[0].trim())) {
      start = 1;
    }

    var tailTruncated = false;
    if (end >= start) {
      var lastTok = tokens[end].trim();
      if (!/[。！？…\u201d"」』]$/.test(lastTok)) {
        tailTruncated = true;
        if (end > start) end--;
      }
    }

    var kept = tokens.slice(start, end + 1).map(function (s) { return s.trim(); }).filter(Boolean);
    var out = kept.join("");

    /* Balance unclosed opening quote if tail cut happened mid-dialogue */
    var oq = (out.match(/\u201c/g) || []).length;
    var cq = (out.match(/\u201d/g) || []).length;
    if (oq > cq) out += "\u201d";

    var complete = !tailTruncated || end < tokens.length - 1;
    return {
      cleaned: complete ? out : (out + "…"),
      complete: complete
    };
  }

  function parseMarkdownBookmarks(mdText) {
    var lines = mdText.split(/\r?\n/);
    var book = "", author = "", chap = "", mode = "", buf = [];
    var allEntries = [];
    var bookCatalog = {};

    function flush() {
      if (book && chap && buf.length) {
        var rawBody = buf.join("\n").replace(/^\n+|\n+$/g, "");
        if (rawBody.trim()) {
          var key = book + "||" + author;
          if (!bookCatalog[key]) {
            var isKobe = author.indexOf("超级大坦克科比") !== -1 || TARGET_BOOKS.indexOf(book) !== -1;
            bookCatalog[key] = { key: key, book: book, author: author, count: 0, enabled: isKobe };
          }
          bookCatalog[key].count++;
          allEntries.push({ bookKey: key, book: book, author: author, chap: chap, raw: rawBody });
        }
      }
      buf = [];
    }

    for (var i = 0; i < lines.length; i++) {
      var line = lines[i];
      if (line.indexOf("## ") === 0) {
        flush();
        var rest = line.slice(3).trim();
        var idx = rest.lastIndexOf(" ");
        book = idx > 0 ? rest.slice(0, idx).trim() : rest;
        author = idx > 0 ? rest.slice(idx + 1).trim() : "";
        chap = ""; mode = "";
      } else if (line.indexOf("#### ") === 0) {
        flush();
        chap = line.slice(5).trim();
        mode = "";
      } else if (line.indexOf("###### 原文") === 0) {
        flush();
        mode = "text";
      } else if (line.indexOf("###### ") === 0) {
        flush();
        mode = "other";
      } else if (mode === "text") {
        buf.push(line);
      }
    }
    flush();

    var booksArr = Object.keys(bookCatalog).map(function (k) { return bookCatalog[k]; });
    /* Fallback: if user imported a file with zero Kobe books, enable all books in that file */
    if (booksArr.length && !booksArr.some(function (b) { return b.enabled; })) {
      booksArr.forEach(function (b) { b.enabled = true; });
    }
    booksArr.sort(function (a, b) {
      if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
      return b.count - a.count;
    });

    return { books: booksArr, rawEntries: allEntries };
  }

  function buildActiveEntries(rawEntries, enabledBookKeys, userEdits, userStars) {
    var enabledSet = {};
    enabledBookKeys.forEach(function (k) { enabledSet[k] = true; });
    var filtered = rawEntries.filter(function (e) { return !!enabledSet[e.bookKey]; });

    var prevNum = 0, vol = 1, lastBook = "";
    filtered.forEach(function (e, idx) {
      if (e.book !== lastBook) { vol = 1; prevNum = 0; lastBook = e.book; }
      var m = e.chap.match(/第(\d+)章/);
      var num = m ? parseInt(m[1], 10) : prevNum;
      if (num < prevNum - 50) vol++;
      prevNum = num;
      e.vol = vol;
      e.cnum = num;
      e.uid = e.book + "#" + vol + "#" + idx;
      e.sky = /天空之城|天空的城池|天空里的城/.test(e.chap + " " + e.raw);

      var hit = null;
      for (var r = 0; r < CITY_MATCHERS.length; r++) {
        if (CITY_MATCHERS[r].re.test(e.chap)) { hit = CITY_MATCHERS[r].id; break; }
      }
      if (!hit) {
        for (var r2 = 0; r2 < CITY_MATCHERS.length; r2++) {
          if (CITY_MATCHERS[r2].re.test(e.raw)) { hit = CITY_MATCHERS[r2].id; break; }
        }
      }
      if (!hit && e.book.indexOf("青岛") !== -1) hit = "qingdao";
      e.directCity = hit;
    });

    /* Causal chapter propagation so atmospheric chapters without city name stay in that city */
    filtered.forEach(function (e, i) {
      if (e.directCity) { e.city = e.directCity; return; }
      for (var j = Math.max(0, i - 10); j <= Math.min(filtered.length - 1, i + 10); j++) {
        var s = filtered[j];
        if (s.book === e.book && s.vol === e.vol && s.cnum === e.cnum && s.directCity) {
          e.city = s.directCity; return;
        }
      }
      for (var p = i - 1; p >= Math.max(0, i - 35); p--) {
        var prev = filtered[p];
        if (prev.book !== e.book || prev.vol !== e.vol) break;
        if (prev.directCity && (e.cnum - prev.cnum) >= 0 && (e.cnum - prev.cnum) <= 10) {
          e.city = prev.directCity; return;
        }
      }
      if (e.book.indexOf("郁金香") !== -1) e.city = "nanjing";
      else if (e.book.indexOf("青岛") !== -1) e.city = "qingdao";
      else e.city = "suzhou";
    });

    return filtered.map(function (e, idx) {
      var res = cleanBookmarkPassage(e.raw);
      var customText = userEdits && userEdits[e.uid];
      var text = customText ? customText : res.cleaned;
      var complete = customText ? true : res.complete;
      var quotePairs = (text.match(/[\u201c"]/g) || []).length;
      var isWindow = complete && text.length >= 22 && text.length <= 168 &&
        quotePairs <= 1 && ATMO_RE.test(text) && !NOISY_RE.test(text);
      return {
        idx: idx,
        uid: e.uid,
        book: e.book,
        chap: e.chap,
        city: e.city,
        sky: e.sky,
        text: text,
        complete: complete,
        isWindow: isWindow,
        starred: !!(userStars && userStars[e.uid])
      };
    });
  }

  /* =====================================================================
     4. DETERMINISTIC PRNG & PROCEDURAL SCENE GEOMETRY (Lijiang & Sky City)
     ===================================================================== */
  function mulberry32(seed) {
    return function () {
      var t = seed += 0x6D2B79F5;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* Stars for plateau night sky */
  var STARS = (function () {
    var rnd = mulberry32(20261225);
    var arr = [];
    for (var i = 0; i < 150; i++) {
      arr.push({
        x: rnd(),
        y: Math.pow(rnd(), 1.35) * 0.56,
        r: 0.45 + rnd() * 1.15,
        phase: rnd() * Math.PI * 2,
        speed: 0.4 + rnd() * 1.1
      });
    }
    return arr;
  })();

  /* Distant Yulong / plateau mountain ridge profiles */
  function buildRidgeProfile(seed, points, baseH, amp1, amp2) {
    var rnd = mulberry32(seed);
    var p1 = rnd() * 6.28, p2 = rnd() * 6.28, p3 = rnd() * 6.28;
    var pts = [];
    for (var i = 0; i <= points; i++) {
      var u = i / points;
      var y = baseH
        - Math.sin(u * Math.PI) * amp1 * (0.6 + 0.4 * Math.sin(u * 4.2 + p1))
        - Math.sin(u * 9.5 + p2) * amp2
        - Math.cos(u * 21.0 + p3) * (amp2 * 0.36);
      pts.push({ u: u, y: y });
    }
    return pts;
  }

  var FAR_MOUNTAIN = buildRidgeProfile(12401, 72, 0.50, 0.085, 0.018);
  var MID_MOUNTAIN = buildRidgeProfile(12402, 64, 0.535, 0.055, 0.014);

  /* Lijiang Ancient Town: 5 receding tiers of pitched Naxi tile roofs + 195 warm lamps */
  var LIJIANG_TIERS = (function () {
    var rnd = mulberry32(49706);
    var tiers = [];
    for (var t = 0; t < 5; t++) {
      var depth = t / 4; // 0 = far valley, 1 = closer slope below terrace
      var baseY = 0.555 + Math.pow(depth, 1.18) * 0.34;
      var count = Math.round(34 - depth * 15);
      var roofs = [];
      var lamps = [];
      var cursor = -0.04;
      for (var i = 0; i < count + 4; i++) {
        var w = (0.036 + rnd() * 0.032) * (0.72 + depth * 0.85);
        var h = w * (0.28 + rnd() * 0.14);
        var x = cursor + (rnd() - 0.35) * w * 0.42;
        var y = baseY + (rnd() - 0.5) * (0.016 + depth * 0.024);
        var tilt = (rnd() - 0.5) * 0.08;
        roofs.push({ x: x, y: y, w: w, h: h, tilt: tilt, ribs: 4 + Math.floor(rnd() * 4) });

        /* Courtyard & window lights nestled beneath eaves */
        var lampCount = 1 + Math.floor(rnd() * 3);
        for (var k = 0; k < lampCount; k++) {
          if (rnd() < 0.76) {
            lamps.push({
              x: x + w * (0.20 + rnd() * 0.60),
              y: y + h * (0.48 + rnd() * 0.65),
              size: (1.0 + rnd() * 1.4) * (0.75 + depth * 0.85),
              threshold: 0.12 + rnd() * 0.72,
              warmth: rnd(),
              phase: rnd() * Math.PI * 2
            });
          }
        }
        cursor += w * (0.72 + rnd() * 0.25);
      }
      tiers.push({ depth: depth, baseY: baseY, roofs: roofs, lamps: lamps });
    }
    return tiers;
  })();

  /* 5 hanging wish bamboo slips under the foreground eaves */
  var BAMBOO_SLIPS = [
    { u: 0.105, cord: 0.052, w: 13, h: 58, freq: 1.34, phase: 0.2 },
    { u: 0.138, cord: 0.068, w: 14, h: 66, freq: 1.19, phase: 1.1 },
    { u: 0.172, cord: 0.046, w: 12, h: 54, freq: 1.47, phase: 2.0 },
    { u: 0.208, cord: 0.074, w: 14, h: 64, freq: 1.11, phase: 2.8 },
    { u: 0.240, cord: 0.056, w: 13, h: 58, freq: 1.29, phase: 3.7 }
  ];

  /* Crystalline Sky City spires (h = 2): "一座晶莹剔透却总是沉默的城市" */
  var SKY_SPIRES = (function () {
    var rnd = mulberry32(30869);
    var spires = [];
    for (var i = 0; i < 25; i++) {
      var norm = (i / 24) * 2 - 1; // -1 .. 1
      var centerBias = 1 - Math.abs(norm);
      var w = 0.018 + rnd() * 0.028 + centerBias * 0.016;
      var h = 0.08 + Math.pow(centerBias, 1.5) * 0.23 + rnd() * 0.07;
      spires.push({
        x: 0.5 + norm * 0.31 + (rnd() - 0.5) * 0.02,
        baseY: 0.52 + (1 - centerBias) * 0.045 + (rnd() - 0.5) * 0.02,
        w: w,
        h: h,
        crown: 0.22 + rnd() * 0.25,
        alpha: 0.14 + centerBias * 0.18 + rnd() * 0.08,
        phase: rnd() * Math.PI * 2
      });
    }
    spires.sort(function (a, b) { return a.h - b.h; });
    return spires;
  })();

  /* Rain / snow ambient particles */
  var WEATHER_DROPS = (function () {
    var rnd = mulberry32(9912);
    var arr = [];
    for (var i = 0; i < 90; i++) {
      arr.push({ x: rnd(), y: rnd(), len: 0.015 + rnd() * 0.022, spd: 0.45 + rnd() * 0.55, drift: rnd() * 6.28 });
    }
    return arr;
  })();

  /* =====================================================================
     5. PROCEDURAL WEB AUDIO ENGINE (Plateau Wind, Bamboo Clack, Sky Drone)
     ===================================================================== */
  var soundEngine = (function () {
    var ctx = null;
    var enabled = false;
    var master = null;
    var windGain = null, windFilter1 = null, windFilter2 = null, windSnowLp = null;
    var rainGain = null, rainBp = null;
    var skyGain = null, skyOscs = [];
    var lastClackAt = 0;
    var lastPingAt = 0;
    var nextDripAt = 0;

    function init() {
      if (ctx) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.0001;
      master.connect(ctx.destination);

      /* Pink-ish noise buffer for organic plateau wind */
      var len = ctx.sampleRate * 4;
      var buf = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = buf.getChannelData(0);
      var b0 = 0, b1 = 0, b2 = 0;
      for (var i = 0; i < len; i++) {
        var white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.0990460;
        b1 = 0.96300 * b1 + white * 0.2965164;
        b2 = 0.57000 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.08;
      }

      var noise = ctx.createBufferSource();
      noise.buffer = buf;
      noise.loop = true;

      windFilter1 = ctx.createBiquadFilter();
      windFilter1.type = "bandpass";
      windFilter1.frequency.value = 310;
      windFilter1.Q.value = 1.6;

      windFilter2 = ctx.createBiquadFilter();
      windFilter2.type = "bandpass";
      windFilter2.frequency.value = 980;
      windFilter2.Q.value = 2.8;

      windGain = ctx.createGain();
      windGain.gain.value = 0.22;

      windSnowLp = ctx.createBiquadFilter();
      windSnowLp.type = "lowpass";
      windSnowLp.frequency.value = 3200;

      var g2 = ctx.createGain();
      g2.gain.value = 0.35;

      noise.connect(windFilter1);
      noise.connect(windFilter2);
      windFilter1.connect(windGain);
      windFilter2.connect(g2);
      g2.connect(windGain);
      windGain.connect(windSnowLp);
      windSnowLp.connect(master);
      noise.start();

      /* Soft distant rain hiss bed (filtered white-pink noise, zero external audio) */
      var rainNoise = ctx.createBufferSource();
      rainNoise.buffer = buf;
      rainNoise.loop = true;
      var rainHp = ctx.createBiquadFilter();
      rainHp.type = "highpass";
      rainHp.frequency.value = 1150;
      rainBp = ctx.createBiquadFilter();
      rainBp.type = "lowpass";
      rainBp.frequency.value = 4600;
      rainGain = ctx.createGain();
      rainGain.gain.value = 0.0001;
      rainNoise.connect(rainHp);
      rainHp.connect(rainBp);
      rainBp.connect(rainGain);
      rainGain.connect(master);
      rainNoise.start();

      /* Sky City silent crystalline fifth + ninth harmonic pad */
      skyGain = ctx.createGain();
      skyGain.gain.value = 0.0001;
      var skyLp = ctx.createBiquadFilter();
      skyLp.type = "lowpass";
      skyLp.frequency.value = 920;
      skyGain.connect(skyLp);
      skyLp.connect(master);

      var freqs = [146.83, 220.00, 329.63, 440.00]; // D3, A3, E4, A4 open crystalline ninth
      freqs.forEach(function (f, idx) {
        var osc = ctx.createOscillator();
        osc.type = idx < 2 ? "sine" : "triangle";
        osc.frequency.value = f;
        var og = ctx.createGain();
        og.gain.value = idx < 2 ? 0.09 : 0.028;
        osc.connect(og);
        og.connect(skyGain);
        osc.start();
        skyOscs.push(osc);
      });
    }

    function setEnabled(on) {
      enabled = !!on;
      if (enabled) {
        init();
        if (ctx && ctx.state === "suspended") ctx.resume();
      }
      if (ctx && master) {
        var now = ctx.currentTime;
        master.gain.cancelScheduledValues(now);
        master.gain.setTargetAtTime(enabled ? 0.65 : 0.0001, now, 0.42);
      }
      return enabled;
    }

    function playRainDrip(intensity) {
      if (!enabled || !ctx) return;
      var now = ctx.currentTime;
      var f0 = 620 + Math.random() * 760;
      var dur = 0.052 + Math.random() * 0.036;
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      var lp = ctx.createBiquadFilter();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f0, now);
      osc.frequency.exponentialRampToValueAtTime(f0 * (1.38 + Math.random() * 0.22), now + dur);
      lp.type = "lowpass";
      lp.frequency.value = 2600;
      var amp = clamp(intensity, 0.1, 1) * (0.012 + Math.random() * 0.018);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(amp, now + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.025);
      osc.connect(lp);
      lp.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + dur + 0.04);
    }

    function updateFrame(altitudeH, gustStrength, solarAlt, moodEnv) {
      if (!enabled || !ctx) return;
      var now = ctx.currentTime;
      var rMix = moodEnv ? clamp(moodEnv.rain || 0, 0, 1) : 0;
      var sMix = moodEnv ? clamp(moodEnv.snow || 0, 0, 1) : 0;
      var wMix = moodEnv ? clamp(moodEnv.wind || 0, 0, 1) : 0;
      var groundMix = clamp(1 - altitudeH * 0.88, 0.03, 1);
      var weatherGround = clamp(1 - altitudeH * 1.25, 0, 1);
      var skyMix = smoothstep(0.55, 1.85, altitudeH);

      /* Snow hushes wind via acoustic absorption; Evening Wind deepens low-frequency breath */
      var windAmp = (0.14 + gustStrength * (0.22 + wMix * 0.16)) * (1 - sMix * 0.68);
      var gVal = groundMix * windAmp;
      windGain.gain.setTargetAtTime(Math.max(0.0001, gVal), now, 0.22);
      var f1 = (250 - wMix * 75 - sMix * 85) + gustStrength * (210 - wMix * 55 - sMix * 120);
      var f2 = (820 - wMix * 240 - sMix * 360) + gustStrength * (520 - wMix * 160 - sMix * 280);
      windFilter1.frequency.setTargetAtTime(Math.max(95, f1), now, 0.24);
      windFilter2.frequency.setTargetAtTime(Math.max(240, f2), now, 0.24);
      if (windSnowLp) {
        windSnowLp.frequency.setTargetAtTime(lerp(3200, 420, sMix), now, 0.32);
      }

      /* Distant rain hiss & occasional irregular eave puddle drips (silenced at Sky City h=2) */
      if (rainGain) {
        var rLevel = 0.0001 + rMix * weatherGround * (0.16 + gustStrength * 0.05);
        rainGain.gain.setTargetAtTime(rLevel, now, 0.28);
      }
      if (rMix > 0.12 && weatherGround > 0.08) {
        var nowMs = performance.now();
        if (nowMs >= nextDripAt) {
          playRainDrip(rMix * weatherGround);
          nextDripAt = nowMs + (240 + Math.random() * 820) / Math.max(0.35, rMix);
        }
      }

      skyGain.gain.setTargetAtTime(0.0001 + skyMix * 0.42, now, 0.25);

      /* Subtle pitch warmth shift by solar altitude */
      var shift = 1 + clamp(solarAlt, -20, 40) * 0.0012;
      var baseFreqs = [146.83, 220.00, 329.63, 440.00];
      for (var i = 0; i < skyOscs.length; i++) {
        skyOscs[i].frequency.setTargetAtTime(baseFreqs[i] * shift, now, 0.6);
      }
    }

    /* Hollow woody clack when two hanging bamboo slips brush in the breeze */
    function playBambooClack(vel) {
      if (!enabled || !ctx) return;
      var nowMs = performance.now();
      if (nowMs - lastClackAt < 2600) return;
      lastClackAt = nowMs;

      var now = ctx.currentTime;
      var modes = [690 + Math.random() * 45, 1460 + Math.random() * 80];
      modes.forEach(function (freq, idx) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 0.86, now + 0.055);
        var amp = clamp(vel, 0.15, 1) * (idx === 0 ? 0.055 : 0.028);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(amp, now + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
        osc.connect(g);
        g.connect(master);
        osc.start(now);
        osc.stop(now + 0.075);
      });
    }

    /* Delicate glass-crystal harmonic ping when hovering/opening a bookmark light in Sky City */
    var PENTA = [587.33, 659.25, 739.99, 880.00, 987.77, 1174.66];
    function playCrystalPing(seedIdx) {
      if (!enabled || !ctx) return;
      var nowMs = performance.now();
      if (nowMs - lastPingAt < 130) return;
      lastPingAt = nowMs;

      var now = ctx.currentTime;
      var freq = PENTA[(seedIdx || 0) % PENTA.length];
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.036, now + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 1.2);
    }

    /* Soft first-person footsteps on courtyard bluestone pavers vs cedar veranda planks */
    function playFootstep(surface, vel) {
      if (!enabled || !ctx) return;
      var now = ctx.currentTime;
      var v = clamp(vel || 0.6, 0.25, 1.0);
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      var isWood = surface === "wood";
      osc.type = isWood ? "triangle" : "sine";
      osc.frequency.setValueAtTime(isWood ? (168 + Math.random() * 18) : (124 + Math.random() * 16), now);
      osc.frequency.exponentialRampToValueAtTime(isWood ? 86 : 64, now + (isWood ? 0.075 : 0.052));
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime((isWood ? 0.048 : 0.032) * v, now + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, now + (isWood ? 0.085 : 0.058));
      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.095);
    }

    /* Aged wooden courtyard gate hinge creak & soft latch */
    function playGateCreak() {
      if (!enabled || !ctx) return;
      var now = ctx.currentTime;
      var osc = ctx.createOscillator();
      var lp = ctx.createBiquadFilter();
      var g = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(146, now);
      osc.frequency.linearRampToValueAtTime(118, now + 0.20);
      osc.frequency.linearRampToValueAtTime(134, now + 0.42);
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(340, now);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.032, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      osc.connect(lp);
      lp.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + 0.48);
    }

    /* Gentle woven rattan lounge-chair settle or porcelain tea-lamp chime */
    function playRattanSit() {
      if (!enabled || !ctx) return;
      var now = ctx.currentTime;
      [240, 315].forEach(function (f, idx) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, now + idx * 0.035);
        osc.frequency.exponentialRampToValueAtTime(f * 0.72, now + idx * 0.035 + 0.11);
        g.gain.setValueAtTime(0.0001, now + idx * 0.035);
        g.gain.linearRampToValueAtTime(0.026, now + idx * 0.035 + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.035 + 0.13);
        osc.connect(g);
        g.connect(master);
        osc.start(now + idx * 0.035);
        osc.stop(now + idx * 0.035 + 0.15);
      });
    }

    function playTeaLamp() {
      if (!enabled || !ctx) return;
      var now = ctx.currentTime;
      [1174.66, 1760.0].forEach(function (f, idx) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, now + idx * 0.025);
        g.gain.setValueAtTime(0.0001, now + idx * 0.025);
        g.gain.linearRampToValueAtTime(idx === 0 ? 0.028 : 0.014, now + idx * 0.025 + 0.008);
        g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.025 + 0.42);
        osc.connect(g);
        g.connect(master);
        osc.start(now + idx * 0.025);
        osc.stop(now + idx * 0.025 + 0.45);
      });
    }

    /* Warm fingerpicked acoustic folk guitar chords on the veranda ("廊下旧木吉他") */
    var GUITAR_CHORDS = [
      [146.83, 220.00, 293.66, 329.63, 369.99], /* Dadd9 */
      [123.47, 185.00, 220.00, 293.66, 369.99], /* Bm7   */
      [98.00,  146.83, 220.00, 246.94, 293.66], /* Gadd9 */
      [110.00, 164.81, 220.00, 293.66, 329.63]  /* Asus4 */
    ];
    function pluckString(freq, t0, dur, vol) {
      if (!ctx || !master) return;
      var osc = ctx.createOscillator();
      var sub = ctx.createOscillator();
      var lp = ctx.createBiquadFilter();
      var g = ctx.createGain();
      osc.type = "triangle";
      sub.type = "sine";
      osc.frequency.setValueAtTime(freq, t0);
      sub.frequency.setValueAtTime(freq * 2.0, t0);
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(1550, t0);
      lp.frequency.exponentialRampToValueAtTime(420, t0 + Math.min(dur, 1.9));
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(vol, t0 + 0.011);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      var subG = ctx.createGain();
      subG.gain.value = 0.22;
      osc.connect(lp);
      sub.connect(subG);
      subG.connect(lp);
      lp.connect(g);
      g.connect(master);
      osc.start(t0);
      sub.start(t0);
      osc.stop(t0 + dur + 0.05);
      sub.stop(t0 + dur + 0.05);
    }

    var guitarChordIdx = 0;
    function playFolkGuitar() {
      if (!enabled) setEnabled(true);
      if (!ctx) return;
      var chord = GUITAR_CHORDS[guitarChordIdx % GUITAR_CHORDS.length];
      guitarChordIdx++;
      var now = ctx.currentTime;
      chord.forEach(function (freq, sIdx) {
        pluckString(freq, now + sIdx * 0.052, 2.15, 0.042);
      });
    }

    /* Full 8-bar tender fingerpicked folk song (Dadd9 -> Bm7 -> Gadd9 -> Asus4 x2) */
    var SONG_BARS = [
      { bass: 146.83, arp: [220.00, 293.66, 369.99, 293.66], mel: [587.33, 0, 554.37, 493.88] },
      { bass: 123.47, arp: [185.00, 220.00, 293.66, 220.00], mel: [440.00, 0, 493.88, 369.99] },
      { bass: 98.00,  arp: [146.83, 220.00, 246.94, 220.00], mel: [392.00, 0, 440.00, 493.88] },
      { bass: 110.00, arp: [164.81, 220.00, 293.66, 220.00], mel: [440.00, 0, 0, 0] },
      { bass: 146.83, arp: [220.00, 293.66, 369.99, 293.66], mel: [587.33, 0, 659.25, 587.33] },
      { bass: 123.47, arp: [185.00, 220.00, 293.66, 220.00], mel: [554.37, 0, 493.88, 440.00] },
      { bass: 98.00,  arp: [146.83, 220.00, 246.94, 220.00], mel: [493.88, 0, 440.00, 392.00] },
      { bass: 146.83, arp: [220.00, 293.66, 369.99, 440.00], mel: [587.33, 0, 0, 0] }
    ];
    var songTimer = null;
    var songBarIdx = 0;
    function stopFolkSong() {
      if (songTimer) {
        clearInterval(songTimer);
        songTimer = null;
      }
      songBarIdx = 0;
    }
    function playFolkSong(autoEnable) {
      if (autoEnable && !enabled) setEnabled(true);
      if (!ctx || !enabled) return false;
      stopFolkSong();
      songBarIdx = 0;
      function scheduleBar() {
        if (!enabled || !ctx) { stopFolkSong(); return; }
        var bar = SONG_BARS[songBarIdx % SONG_BARS.length];
        songBarIdx++;
        var now = ctx.currentTime;
        var beat = 0.42;
        pluckString(bar.bass, now, 2.2, 0.048);
        bar.arp.forEach(function (f, i) {
          pluckString(f, now + (i + 0.5) * beat * 0.85, 1.45, 0.028);
        });
        bar.mel.forEach(function (f, i) {
          if (f > 0) pluckString(f, now + i * beat, 1.65, 0.046);
        });
      }
      scheduleBar();
      songTimer = setInterval(scheduleBar, 1680);
      return true;
    }
    function isFolkSongPlaying() { return !!songTimer; }

    return {
      setEnabled: setEnabled,
      updateFrame: updateFrame,
      playBambooClack: playBambooClack,
      playCrystalPing: playCrystalPing,
      playFootstep: playFootstep,
      playGateCreak: playGateCreak,
      playRattanSit: playRattanSit,
      playTeaLamp: playTeaLamp,
      playFolkGuitar: playFolkGuitar,
      playFolkSong: playFolkSong,
      stopFolkSong: stopFolkSong,
      isFolkSongPlaying: isFolkSongPlaying
    };
  })();

  /* =====================================================================
     6. STATE, LOCAL STORAGE PERSISTENCE & BOOKMARK CRYSTAL LAYOUT
     ===================================================================== */
  var dvMotionPref = "";
  try {
    dvMotionPref = localStorage.getItem("dv-motion") || "";
    if (dvMotionPref === "full" || dvMotionPref === "off") {
      document.documentElement.dataset.motion = dvMotionPref;
    }
  } catch (e) {}
  var reducedMotionQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  function resolveReducedMotion() {
    if (dvMotionPref === "full") return false;
    if (dvMotionPref === "off") return true;
    return !!(reducedMotionQuery && reducedMotionQuery.matches);
  }
  var prefersReducedMotion = resolveReducedMotion();
  if (reducedMotionQuery && reducedMotionQuery.addEventListener) {
    reducedMotionQuery.addEventListener("change", function () { prefersReducedMotion = resolveReducedMotion(); });
  }

  var state = {
    cityId: "lijiang",
    styleMode: "slate",
    dreamMix: 0,
    moodMode: "live",
    rainMix: 0,
    snowMix: 0,
    windMix: 0,
    timeOffsetMin: 0,
    rawScroll: 0,
    targetH: 0,
    h: 0,
    skyFilter: "all",
    pointerX: 0.5,
    pointerY: 0.5,
    books: [],
    rawEntries: [],
    entries: [],
    userEdits: {},
    userStars: {},
    crystals: [],
    roadScreenNodes: [],
    hoveredCrystal: null,
    hoveredRoadCity: null,
    activeWhisperEntry: null,
    activeAnchorId: null,
    walkHud: null,
    whisperIdxByCity: {},
    whisperIdxByAnchor: {}
  };

  /* Map rawScroll [0 .. 2.22] -> camera altitude [0 .. 2] with generous ground dwell zone to prevent accidental lift-off */
  function rawToAltitude(raw) {
    var dwell = 0.28;
    if (raw <= dwell) return 0;
    return clamp(((raw - dwell) / (2.22 - dwell)) * 2.0, 0, 2);
  }
  function altitudeToRaw(alt) {
    var dwell = 0.28;
    if (alt <= 0.001) return 0;
    return dwell + (clamp(alt, 0, 2) / 2.0) * (2.22 - dwell);
  }

  function loadStoredBookmarks() {
    try {
      var savedStyle = localStorage.getItem("north.style.v1");
      if (savedStyle === "dream" || savedStyle === "slate") {
        setStyleMode(savedStyle, true);
      }
      var savedMood = localStorage.getItem("north.mood.v1");
      if (savedMood === "live" || savedMood === "rain" || savedMood === "snow" || savedMood === "wind") {
        setMoodMode(savedMood, true);
      }
      var savedTimeOff = parseInt(localStorage.getItem("north.timeOffset.v1") || "0", 10);
      if (isFinite(savedTimeOff)) state.timeOffsetMin = savedTimeOff;
      var savedCity = localStorage.getItem("north.city.v1");
      if (savedCity && CITY_MAP[savedCity]) state.cityId = savedCity;
      var urlParams = new URLSearchParams(window.location.search || "");
      var qCity = urlParams.get("city");
      if (qCity && CITY_MAP[qCity]) state.cityId = qCity;
      var qMood = urlParams.get("mood");
      if (qMood === "live" || qMood === "rain" || qMood === "snow" || qMood === "wind") {
        setMoodMode(qMood, true);
      }
      var rawJson = localStorage.getItem(STORE_KEY);
      if (!rawJson) return;
      var parsed = JSON.parse(rawJson);
      if (!parsed || !Array.isArray(parsed.rawEntries)) return;
      state.books = parsed.books || [];
      state.rawEntries = parsed.rawEntries || [];
      state.userEdits = parsed.userEdits || {};
      state.userStars = parsed.userStars || {};
      rebuildBookmarkState();
    } catch (e) {}
  }

  function saveStoredBookmarks() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({
        books: state.books,
        rawEntries: state.rawEntries,
        userEdits: state.userEdits,
        userStars: state.userStars
      }));
    } catch (e) {}
  }

  var CITY_CRYSTAL_TINT = {
    lijiang: [236, 182, 122],
    nanjing: [214, 172, 198],
    suzhou:  [158, 202, 224],
    xitang:  [174, 214, 204],
    xuzhou:  [230, 166, 126],
    qingdao: [142, 194, 238]
  };

  function rebuildCrystalPositions() {
    var list = state.entries;
    if (!list.length) {
      /* 7 quiet guiding 3D seed crystals before user drops bookmark-*.md */
      state.crystals = CITIES.map(function (c, idx) {
        var ang = (idx / CITIES.length) * Math.PI * 2 - Math.PI / 2;
        return {
          seed: true,
          city: c.id,
          label: c.name + " · " + c.spot,
          nx: 0.5 + Math.cos(ang) * 0.20,
          ny: 0.45 + Math.sin(ang) * 0.11,
          size: 3.0,
          size3D: 1.95,
          orbitAngle: ang,
          orbitRad: 62,
          orbitY: 14 + (idx % 2) * 5,
          orbitSpeed: 0.032,
          tiltX: 0.12,
          tiltZ: -0.08,
          rgb: CITY_CRYSTAL_TINT[c.id] || [190, 215, 240],
          phase: idx * 1.1
        };
      });
      state.crystals.push({
        seed: true,
        city: "lijiang",
        label: "拖入书签 .md · 点亮属于你的天空之城",
        nx: 0.5,
        ny: 0.34,
        size: 4.2,
        size3D: 2.75,
        orbitAngle: 0,
        orbitRad: 0.2,
        orbitY: 75,
        orbitSpeed: 0.02,
        tiltX: 0,
        tiltZ: 0,
        rgb: [224, 238, 255],
        phase: 0
      });
      return;
    }

    var rnd = mulberry32(8421999);
    state.crystals = list.map(function (e, i) {
      var u = i / Math.max(1, list.length - 1);
      var nx, ny, orbitAngle, orbitRad, orbitY, orbitSpeed, tiltX, tiltZ, size3D;
      if (e.sky) {
        /* Sky City core mentions crown the highest central crystal spire */
        orbitAngle = rnd() * Math.PI * 2;
        orbitRad = 9 + rnd() * 20;
        orbitY = 54 + rnd() * 28;
        orbitSpeed = 0.036 * (i % 2 ? 1 : -1);
        tiltX = 0.06;
        tiltZ = -0.05;
        size3D = 1.48;
        nx = 0.5 + (rnd() - 0.5) * 0.13;
        ny = 0.22 + rnd() * 0.15;
      } else {
        /* Three inclined orbital constellations around the floating citadel (rune-sight ORB rings) */
        var bSector = 0;
        if (e.book.indexOf("郁金香") !== -1) bSector = 1;
        else if (e.book.indexOf("青岛") !== -1) bSector = 2;

        orbitAngle = u * Math.PI * 14 + rnd() * 0.85;
        if (bSector === 0) {
          orbitRad = 50 + Math.pow(rnd(), 0.72) * 44;
          orbitY = -2 + (rnd() - 0.35) * 28;
          orbitSpeed = 0.020 + (i % 5) * 0.002;
          tiltX = 0.17;
          tiltZ = 0.09;
        } else if (bSector === 1) {
          orbitRad = 68 + Math.pow(rnd(), 0.72) * 48;
          orbitY = 4 + (rnd() - 0.35) * 30;
          orbitSpeed = -(0.016 + (i % 5) * 0.002);
          tiltX = -0.15;
          tiltZ = -0.12;
        } else {
          orbitRad = 94 + rnd() * 24;
          orbitY = -6 + (rnd() - 0.5) * 18;
          orbitSpeed = 0.014;
          tiltX = 0.08;
          tiltZ = -0.19;
        }
        size3D = 0.92 + (i % 5) * 0.14;

        var bandCenter = bSector === 0 ? -0.15 : (bSector === 1 ? 0.16 : 0.0);
        var spreadX = bSector === 2 ? 0.08 : 0.21;
        var rad2 = Math.pow(rnd(), 0.62);
        nx = 0.5 + bandCenter + Math.cos(orbitAngle) * spreadX * rad2;
        ny = 0.44 + (bSector === 2 ? 0.11 : 0) + Math.sin(orbitAngle) * 0.16 * rad2 - (1 - rad2) * 0.04;
      }
      return {
        seed: false,
        entry: e,
        nx: clamp(nx, 0.11, 0.89),
        ny: clamp(ny, 0.18, 0.72),
        size: e.starred ? 3.4 : (e.sky ? 2.9 : (1.55 + (i % 5) * 0.24)),
        size3D: e.starred ? 1.55 : size3D,
        orbitAngle: orbitAngle,
        orbitRad: orbitRad,
        orbitY: orbitY,
        orbitSpeed: orbitSpeed,
        tiltX: tiltX,
        tiltZ: tiltZ,
        rgb: e.sky ? [226, 242, 255] : (CITY_CRYSTAL_TINT[e.city] || [196, 216, 238]),
        phase: rnd() * Math.PI * 2
      };
    });
  }

  function doesCrystalMatchFilter(c) {
    if (c.seed) return true;
    var f = state.skyFilter;
    if (f === "all") return true;
    if (f === "sky") return !!c.entry.sky;
    if (f === "starred") return !!c.entry.starred;
    return c.entry.city === f;
  }

  /* =====================================================================
     7. WEBGL2 3D ENGINE INITIALIZATION (with graceful 2D Canvas fallback)
     ===================================================================== */
  var canvas = document.getElementById("stage");
  var engine3d = (window.NorthWorld3D && window.NorthWorld3D.createEngine)
    ? window.NorthWorld3D.createEngine(canvas, CITIES, ROAD_EDGES)
    : null;
  var ctx = engine3d ? null : canvas.getContext("2d");
  var W = window.innerWidth, H = window.innerHeight, DPR = 1, baseDpr = 1, perfScale = 1.0;

  function resizeCanvas() {
    W = Math.max(1, window.innerWidth);
    H = Math.max(1, window.innerHeight);
    var rawDpr = window.devicePixelRatio || 1;
    if (engine3d) {
      /* Pixel-budget cap (~1.85M px) so 2K/4K HiDPI displays stay razor-sharp at locked 60fps+ */
      var budgetDpr = Math.sqrt(1850000 / (W * H));
      baseDpr = clamp(Math.min(rawDpr, 1.35, budgetDpr), 0.75, 1.35);
      DPR = baseDpr * perfScale;
    } else {
      DPR = Math.min(rawDpr, 2);
      if (ctx) {
        canvas.width = Math.round(W * DPR);
        canvas.height = Math.round(H * DPR);
        ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      }
    }
  }
  window.addEventListener("resize", resizeCanvas);
  resizeCanvas();

  function currentSimDate() {
    return new Date(Date.now() + state.timeOffsetMin * 60000);
  }

  function formatCSTClock(cstMin) {
    var m = Math.round(cstMin) % 1440;
    if (m < 0) m += 1440;
    var hh = Math.floor(m / 60);
    var mm = m % 60;
    return (hh < 10 ? "0" + hh : "" + hh) + ":" + (mm < 10 ? "0" + mm : "" + mm);
  }

  function drawRidgePolygon(pts, yOffset, scaleY, fillStyle, strokeStyle) {
    ctx.beginPath();
    for (var i = 0; i < pts.length; i++) {
      var px = pts[i].u * W;
      var py = yOffset + (pts[i].y - 0.5) * H * scaleY;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.lineTo(W, H + 40);
    ctx.lineTo(0, H + 40);
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
    if (strokeStyle) {
      ctx.beginPath();
      for (var j = 0; j < pts.length; j++) {
        var sx = pts[j].u * W;
        var sy = yOffset + (pts[j].y - 0.5) * H * scaleY;
        if (j === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function drawMistBand(yCenter, bandH, rgb, alpha, timeSec, driftSpeed) {
    if (alpha <= 0.004) return;
    var shift = prefersReducedMotion ? 0 : Math.sin(timeSec * driftSpeed) * W * 0.035;
    var g = ctx.createLinearGradient(0, yCenter - bandH, 0, yCenter + bandH);
    g.addColorStop(0, rgbStr(rgb, 0));
    g.addColorStop(0.5, rgbStr(rgb, alpha));
    g.addColorStop(1, rgbStr(rgb, 0));
    ctx.save();
    ctx.translate(shift, 0);
    ctx.fillStyle = g;
    ctx.fillRect(-W * 0.06, yCenter - bandH, W * 1.12, bandH * 2);
    ctx.restore();
  }

  /* Lijiang High Terrace (h = 0 flagship handcrafted multi-tier silhouette) */
  function drawLijiangSanctuary(pal, solar, timeSec, groundAlpha, sinkY, eavesLiftY, gust) {
    ctx.save();
    ctx.globalAlpha = groundAlpha;

    var rimStrength = smoothstep(-5.5, 4.5, solar.alt) * (1 - smoothstep(14, 32, solar.alt));
    var rimColor = rgbStr(pal.glow, 0.16 + rimStrength * 0.36);

    /* 1. Far plateau mountains (Yulong silhouette + mist) */
    var farRgb = lerpRgb(pal.horizon, pal.ridgeFar, 0.62);
    var midMtnRgb = lerpRgb(pal.ridgeFar, pal.ridgeNear, 0.35);
    drawRidgePolygon(FAR_MOUNTAIN, H * 0.50 + sinkY * 0.42, 1.0, rgbStr(farRgb, 0.92), rimStrength > 0.05 ? rgbStr(pal.glow, rimStrength * 0.25) : null);
    drawMistBand(H * 0.52 + sinkY * 0.46, H * 0.045, pal.horizon, pal.mist * 0.45, timeSec, 0.11);
    drawRidgePolygon(MID_MOUNTAIN, H * 0.54 + sinkY * 0.54, 1.0, rgbStr(midMtnRgb, 0.96), null);

    /* 2. Five receding tiers of pitched Naxi roofs ("俯身可见整座丽江古城") */
    for (var t = 0; t < LIJIANG_TIERS.length; t++) {
      var tier = LIJIANG_TIERS[t];
      var d = tier.depth;
      var tierShiftY = sinkY * (0.65 + d * 0.65);
      var roofRgb = lerpRgb(pal.ridgeFar, pal.ridgeNear, 0.28 + d * 0.72);
      var wallRgb = lerpRgb(roofRgb, pal.eaves, 0.45);

      /* Valley mist ribbon between roof tiers */
      drawMistBand(tier.baseY * H + tierShiftY - H * 0.012, H * (0.024 + d * 0.015), pal.horizon, pal.mist * (0.34 - d * 0.04), timeSec + t * 1.7, 0.08 + t * 0.02);

      /* Base slope under tier so no sky holes peek below roofs */
      ctx.fillStyle = rgbStr(wallRgb, 0.98);
      ctx.fillRect(0, tier.baseY * H + tierShiftY + H * 0.018, W, H);

      for (var r = 0; r < tier.roofs.length; r++) {
        var rf = tier.roofs[r];
        var rx = rf.x * W;
        var ry = rf.y * H + tierShiftY;
        var rw = rf.w * W;
        var rh = rf.h * W * 0.52;
        var peakX = rx + rw * (0.5 + rf.tilt);
        var peakY = ry - rh;

        /* Lower courtyard wall shadow */
        ctx.fillStyle = rgbStr(wallRgb, 0.96);
        ctx.fillRect(rx + rw * 0.08, ry, rw * 0.84, rh * 1.45);

        /* Pitched Naxi roof with subtle upturned eaves tips */
        ctx.beginPath();
        ctx.moveTo(rx - rw * 0.05, ry - rh * 0.07);
        ctx.quadraticCurveTo(rx + rw * 0.22, ry - rh * 0.48, peakX, peakY);
        ctx.quadraticCurveTo(rx + rw * 0.78, ry - rh * 0.48, rx + rw * 1.05, ry - rh * 0.07);
        ctx.lineTo(rx + rw * 0.96, ry + rh * 0.08);
        ctx.lineTo(rx + rw * 0.04, ry + rh * 0.08);
        ctx.closePath();
        ctx.fillStyle = rgbStr(roofRgb, 0.98);
        ctx.fill();

        /* Subtle slate-tile ribs on closer tiers during twilight/day */
        if (d > 0.4 && pal.isDaylight) {
          ctx.strokeStyle = rgbStr(pal.horizon, 0.10);
          ctx.lineWidth = 0.75;
          for (var rb = 1; rb < rf.ribs; rb++) {
            var u = rb / rf.ribs;
            var lx = lerp(rx + rw * 0.06, rx + rw * 0.94, u);
            ctx.beginPath();
            ctx.moveTo(lerp(peakX, lx, 0.25), lerp(peakY, ry, 0.25));
            ctx.lineTo(lx, ry + rh * 0.04);
            ctx.stroke();
          }
        }

        /* Dusk / Dawn rim catchlight along upper ridge */
        if (rimStrength > 0.03) {
          ctx.beginPath();
          ctx.moveTo(rx - rw * 0.03, ry - rh * 0.05);
          ctx.quadraticCurveTo(rx + rw * 0.24, ry - rh * 0.46, peakX, peakY);
          ctx.quadraticCurveTo(rx + rw * 0.76, ry - rh * 0.46, rx + rw * 1.03, ry - rh * 0.05);
          ctx.strokeStyle = rimColor;
          ctx.lineWidth = 0.9 + d * 0.6;
          ctx.stroke();
        }
      }

      /* Warm amber courtyard & window lights across the ancient town */
      if (pal.lamp > 0.05) {
        for (var l = 0; l < tier.lamps.length; l++) {
          var lp = tier.lamps[l];
          if (pal.lamp < lp.threshold) continue;
          var localOn = clamp((pal.lamp - lp.threshold) / 0.22, 0, 1);
          var breathe = prefersReducedMotion ? 1 : (0.84 + 0.16 * Math.sin(timeSec * 1.3 + lp.phase));
          var la = localOn * breathe;
          var lx2 = lp.x * W;
          var ly2 = lp.y * H + tierShiftY;
          var coreRgb = lp.warmth > 0.3 ? [246, 188, 112] : [255, 216, 158];

          var glowR = lp.size * (4.2 + d * 3.2);
          var lg = ctx.createRadialGradient(lx2, ly2, 0, lx2, ly2, glowR);
          lg.addColorStop(0, rgbStr(coreRgb, la * 0.48));
          lg.addColorStop(0.45, rgbStr([226, 142, 74], la * 0.16));
          lg.addColorStop(1, "rgba(226,142,74,0)");
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(lx2, ly2, glowR, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = rgbStr([255, 234, 192], la * 0.92);
          ctx.beginPath();
          ctx.arc(lx2, ly2, lp.size * 0.78, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    /* 3. Foreground high-terrace wooden eaves, hanging bamboo slips & swaying lantern */
    ctx.save();
    ctx.translate(0, -eavesLiftY);

    var eavesRgb = pal.eaves;
    var lanternX = W * 0.325;
    var lanternAnchorY = H * 0.082;
    var lanternSwing = prefersReducedMotion ? 0 : (Math.sin(timeSec * 1.06 + 0.5) * 0.055 + gust * 0.085);
    var lanternCordLen = Math.min(H * 0.105, 86);
    var lcx = lanternX + Math.sin(lanternSwing) * lanternCordLen;
    var lcy = lanternAnchorY + Math.cos(lanternSwing) * lanternCordLen;

    /* Soft warm lantern wash onto eaves underside & bamboo when lit */
    if (pal.lamp > 0.06) {
      var washR = Math.min(W, H) * 0.34;
      var wg = ctx.createRadialGradient(lcx, lcy + 18, 4, lcx, lcy + 18, washR);
      wg.addColorStop(0, rgbStr([244, 172, 96], pal.lamp * 0.32));
      wg.addColorStop(0.45, rgbStr([218, 128, 62], pal.lamp * 0.10));
      wg.addColorStop(1, "rgba(218,128,62,0)");
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, W * 0.68, H * 0.55);
    }

    /* Hanging wish bamboo slips ("挂在屋檐上的竹片") */
    var prevAngle = null;
    for (var b = 0; b < BAMBOO_SLIPS.length; b++) {
      var bs = BAMBOO_SLIPS[b];
      var ax = W * bs.u;
      var ay = H * (0.048 + bs.u * 0.135);
      var cordL = H * bs.cord;
      var wave = prefersReducedMotion ? 0 : (
        Math.sin(timeSec * bs.freq + bs.phase) * 0.06 +
        Math.sin(timeSec * 0.53 + bs.phase * 0.7) * 0.04 +
        gust * (0.11 + (b % 2) * 0.03)
      );
      if (prevAngle !== null && !prefersReducedMotion && groundAlpha > 0.7) {
        if (Math.abs(wave - prevAngle) > 0.115 && gust > 0.55) {
          soundEngine.playBambooClack(gust);
        }
      }
      prevAngle = wave;

      var bx = ax + Math.sin(wave) * cordL;
      var by = ay + Math.cos(wave) * cordL;

      /* Fine hemp cord */
      ctx.strokeStyle = rgbStr(lerpRgb(eavesRgb, pal.horizon, 0.35), 0.78);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(ax, ay - 6);
      ctx.lineTo(bx, by);
      ctx.stroke();

      /* Bamboo plaque rotated softly by wind */
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(wave * 1.25);
      var slipBase = lerpRgb(eavesRgb, pal.horizon, 0.18);
      var slipLit = lerpRgb(slipBase, [232, 168, 98], pal.lamp * 0.36 + rimStrength * 0.28);
      ctx.fillStyle = rgbStr(slipLit, 0.96);
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(-bs.w / 2, 0, bs.w, bs.h, 2) : ctx.rect(-bs.w / 2, 0, bs.w, bs.h);
      ctx.fill();

      /* Warm rim edge facing the lantern */
      ctx.strokeStyle = rgbStr([244, 188, 120], 0.14 + pal.lamp * 0.36 + rimStrength * 0.24);
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.moveTo(bs.w / 2, 2);
      ctx.lineTo(bs.w / 2, bs.h - 2);
      ctx.stroke();

      /* Subtle vertical brush-ink wish marks */
      ctx.strokeStyle = rgbStr(eavesRgb, 0.52);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, 11);
      ctx.lineTo(0, bs.h - 13);
      ctx.stroke();
      ctx.restore();
    }

    /* Swaying eaves lantern ("随着风摇曳的灯笼") */
    ctx.strokeStyle = rgbStr(lerpRgb(eavesRgb, pal.horizon, 0.3), 0.85);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(lanternX, lanternAnchorY - 8);
    ctx.lineTo(lcx, lcy);
    ctx.stroke();

    ctx.save();
    ctx.translate(lcx, lcy);
    ctx.rotate(lanternSwing * 0.92);
    var lw = 22, lh = 31;

    /* Lantern parchment body */
    var bodyUnlit = lerpRgb(pal.ridgeNear, [186, 166, 144], 0.42);
    var lgBody = ctx.createRadialGradient(0, lh * 0.48, 2, 0, lh * 0.48, lw * 1.1);
    if (pal.lamp > 0.08) {
      lgBody.addColorStop(0, rgbStr(lerpRgb(bodyUnlit, [255, 228, 174], pal.lamp), 0.97));
      lgBody.addColorStop(0.65, rgbStr(lerpRgb(bodyUnlit, [232, 152, 78], pal.lamp), 0.95));
      lgBody.addColorStop(1, rgbStr(lerpRgb(bodyUnlit, [168, 92, 46], pal.lamp), 0.94));
    } else {
      lgBody.addColorStop(0, rgbStr(lerpRgb(bodyUnlit, pal.horizon, 0.25), 0.94));
      lgBody.addColorStop(1, rgbStr(bodyUnlit, 0.94));
    }
    ctx.fillStyle = lgBody;
    ctx.beginPath();
    ctx.moveTo(-lw * 0.36, 0);
    ctx.bezierCurveTo(-lw * 0.72, lh * 0.24, -lw * 0.72, lh * 0.76, -lw * 0.36, lh);
    ctx.lineTo(lw * 0.36, lh);
    ctx.bezierCurveTo(lw * 0.72, lh * 0.76, lw * 0.72, lh * 0.24, lw * 0.36, 0);
    ctx.closePath();
    ctx.fill();

    /* Horizontal bamboo ribs & wooden caps */
    ctx.strokeStyle = rgbStr(eavesRgb, 0.38);
    ctx.lineWidth = 0.75;
    for (var rbi = 1; rbi <= 3; rbi++) {
      var ry2 = (lh * rbi) / 4;
      ctx.beginPath();
      ctx.moveTo(-lw * 0.56, ry2);
      ctx.lineTo(lw * 0.56, ry2);
      ctx.stroke();
    }
    ctx.fillStyle = rgbStr(eavesRgb, 0.96);
    ctx.fillRect(-lw * 0.38, -2.5, lw * 0.76, 3.5);
    ctx.fillRect(-lw * 0.34, lh - 1, lw * 0.68, 3.2);

    /* Delicate tassel below lantern */
    ctx.rotate(lanternSwing * 0.35);
    ctx.strokeStyle = rgbStr(lerpRgb(eavesRgb, [214, 134, 78], 0.45 + pal.lamp * 0.35), 0.82);
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, lh + 2);
    ctx.lineTo(Math.sin(lanternSwing) * 4, lh + 21);
    ctx.stroke();
    ctx.restore();

    /* Diagonal wooden terrace eaves beam & upturned corner rafter */
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W * 0.56, 0);
    ctx.quadraticCurveTo(W * 0.50, H * 0.042, W * 0.44, H * 0.068);
    ctx.lineTo(W * 0.465, H * 0.052);
    ctx.quadraticCurveTo(W * 0.24, H * 0.105, 0, H * 0.082);
    ctx.closePath();
    ctx.fillStyle = rgbStr(eavesRgb, 0.98);
    ctx.fill();

    /* Subtle warm underside highlight on eaves beam */
    if (pal.lamp > 0.08 || rimStrength > 0.05) {
      ctx.beginPath();
      ctx.moveTo(0, H * 0.082);
      ctx.quadraticCurveTo(W * 0.24, H * 0.105, W * 0.45, H * 0.058);
      ctx.strokeStyle = rgbStr([236, 174, 106], pal.lamp * 0.26 + rimStrength * 0.22);
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    ctx.restore();
    ctx.restore();
  }

  /* Lightweight poetic atmospheric horizon for the other 5 cities in Phase 1 */
  function drawOtherCityHorizon(cityId, pal, solar, timeSec, groundAlpha, sinkY) {
    ctx.save();
    ctx.globalAlpha = groundAlpha;
    var baseH = H * 0.68 + sinkY * 0.7;

    /* Distant silhouette */
    drawRidgePolygon(MID_MOUNTAIN, baseH - H * 0.03, 0.45, rgbStr(pal.ridgeFar, 0.85), null);
    ctx.fillStyle = rgbStr(pal.ridgeNear, 0.96);
    ctx.fillRect(0, baseH, W, H - baseH + 40);

    if (cityId === "suzhou" || cityId === "xitang" || cityId === "qingdao") {
      /* Water reflection plane (moat / water-town canal / night sea) */
      var wg = ctx.createLinearGradient(0, baseH, 0, H);
      wg.addColorStop(0, rgbStr(lerpRgb(pal.horizon, pal.ridgeNear, 0.55), 0.92));
      wg.addColorStop(1, rgbStr(pal.eaves, 0.98));
      ctx.fillStyle = wg;
      ctx.fillRect(0, baseH, W, H - baseH + 20);

      if (pal.lamp > 0.1) {
        var cols = cityId === "qingdao" ? 14 : 9;
        for (var i = 0; i < cols; i++) {
          var lx = W * (0.12 + (i / (cols - 1)) * 0.76);
          var tint = (cityId === "suzhou" && i % 3 === 0) ? [216, 136, 152] : [242, 186, 116];
          for (var s = 0; s < 10; s++) {
            var sy = baseH + 8 + s * ((H - baseH) * 0.065);
            var jit = prefersReducedMotion ? 0 : Math.sin(timeSec * 2.1 + i * 1.4 + s * 0.8) * (3 + s * 1.2);
            ctx.fillStyle = rgbStr(tint, pal.lamp * (0.26 - s * 0.022));
            ctx.fillRect(lx + jit - (6 + s * 1.3) / 2, sy, 6 + s * 1.3, 1.8);
          }
        }
      }
    } else if (cityId === "xuzhou") {
      /* Old City West: two weathered warm kerosene lamps glowing softly in the mist */
      var lampsX = [W * 0.42, W * 0.53];
      lampsX.forEach(function (lx, idx) {
        var ly = baseH - 22;
        ctx.fillStyle = rgbStr(pal.eaves, 0.95);
        ctx.fillRect(lx - 1.5, ly, 3, 24);
        var on = Math.max(0.28, pal.lamp);
        var flicker = prefersReducedMotion ? 1 : (0.9 + 0.1 * Math.sin(timeSec * 3.1 + idx * 2.2));
        var rg = ctx.createRadialGradient(lx, ly, 1, lx, ly, 58);
        rg.addColorStop(0, rgbStr([248, 192, 116], on * flicker * 0.65));
        rg.addColorStop(1, "rgba(248,192,116,0)");
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(lx, ly, 58, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (cityId === "nanjing") {
      /* Courtyard wall & gentle tree canopy silhouette */
      ctx.fillStyle = rgbStr(pal.eaves, 0.94);
      ctx.fillRect(0, baseH - 12, W * 0.36, 14);
      if (pal.lamp > 0.1) {
        var ng = ctx.createRadialGradient(W * 0.22, baseH - 14, 2, W * 0.22, baseH - 14, 90);
        ng.addColorStop(0, rgbStr([244, 192, 128], pal.lamp * 0.42));
        ng.addColorStop(1, "rgba(244,192,128,0)");
        ctx.fillStyle = ng;
        ctx.beginPath();
        ctx.arc(W * 0.22, baseH - 14, 90, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    drawMistBand(baseH, H * 0.05, pal.horizon, pal.mist * 0.45, timeSec, 0.09);
    ctx.restore();
  }

  /* Mid-air Layer (h = 1): The Literary Road ("文艺之路" across 6 cities' live skies) */
  function drawLiteraryRoadLayer(simDate, roadAlpha, hOffset, timeSec) {
    if (roadAlpha <= 0.01) {
      state.roadScreenNodes = [];
      return;
    }
    ctx.save();
    ctx.globalAlpha = roadAlpha;

    /* Project [lon 99..122, lat 25..37] cleanly into center 68% of viewport */
    var padX = W * 0.17, spanX = W * 0.66;
    var padY = H * 0.24 + hOffset, spanY = H * 0.50;

    var nodes = {};
    var nodeList = CITIES.map(function (c) {
      var nx = padX + ((c.lon - 99.2) / (122.2 - 99.2)) * spanX;
      var ny = padY + (1 - (c.lat - 25.8) / (37.0 - 25.8)) * spanY;
      var sol = computeSolar(simDate, c.lat, c.lon);
      var pal = evaluateSkyPalette(sol, weatherMap[c.id]);
      var count = 0;
      for (var i = 0; i < state.entries.length; i++) {
        if (state.entries[i].city === c.id) count++;
      }
      var obj = { city: c, x: nx, y: ny, solar: sol, pal: pal, count: count };
      nodes[c.id] = obj;
      return obj;
    });
    state.roadScreenNodes = nodeList;

    /* Subtle longitude / latitude graticule */
    ctx.strokeStyle = "rgba(220, 228, 240, 0.045)";
    ctx.lineWidth = 1;
    for (var gx = 0; gx <= 4; gx++) {
      var xx = padX + (gx / 4) * spanX;
      ctx.beginPath(); ctx.moveTo(xx, padY - 20); ctx.lineTo(xx, padY + spanY + 20); ctx.stroke();
    }

    /* Connecting luminous threads ("文艺之路") */
    ROAD_EDGES.forEach(function (pair, idx) {
      var a = nodes[pair[0]], b = nodes[pair[1]];
      if (!a || !b) return;
      var lg = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
      lg.addColorStop(0, rgbStr(a.pal.glow, 0.42));
      lg.addColorStop(1, rgbStr(b.pal.glow, 0.42));
      ctx.strokeStyle = lg;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      var mx = (a.x + b.x) * 0.5;
      var my = (a.y + b.y) * 0.5 - 16;
      ctx.moveTo(a.x, a.y);
      ctx.quadraticCurveTo(mx, my, b.x, b.y);
      ctx.stroke();

      /* Slow traveling light pulse */
      if (!prefersReducedMotion) {
        var u = ((timeSec * 0.11 + idx * 0.23) % 1);
        var px = (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * mx + u * u * b.x;
        var py = (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * my + u * u * b.y;
        ctx.fillStyle = "rgba(244, 224, 192, 0.68)";
        ctx.beginPath();
        ctx.arc(px, py, 2.0, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    /* Six living sky-halo orbs */
    nodeList.forEach(function (n) {
      var isCur = n.city.id === state.cityId;
      var isHov = state.hoveredRoadCity && state.hoveredRoadCity.city.id === n.city.id;
      var r = isCur ? 18 : (isHov ? 16 : 13);

      /* Outer live horizon glow */
      var halo = ctx.createRadialGradient(n.x, n.y, r * 0.4, n.x, n.y, r * 3.1);
      halo.addColorStop(0, rgbStr(n.pal.horizon, 0.52));
      halo.addColorStop(1, rgbStr(n.pal.horizon, 0));
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r * 3.1, 0, Math.PI * 2);
      ctx.fill();

      /* Inner live zenith -> horizon sky disc */
      var orb = ctx.createLinearGradient(n.x, n.y - r, n.x, n.y + r);
      orb.addColorStop(0, rgbStr(n.pal.zenith, 0.98));
      orb.addColorStop(0.58, rgbStr(n.pal.mid, 0.98));
      orb.addColorStop(1, rgbStr(n.pal.glow, 0.98));
      ctx.fillStyle = orb;
      ctx.beginPath();
      ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isCur ? "rgba(244, 206, 152, 0.92)" : "rgba(238, 234, 226, 0.36)";
      ctx.lineWidth = isCur ? 1.6 : 1;
      ctx.stroke();

      /* Label placement avoiding overlap among Jiangnan cluster (Suzhou / Xitang / Nanjing) */
      var align = "left", dx = r + 10, dy = -2;
      if (n.city.id === "nanjing") { align = "right"; dx = -r - 10; dy = -4; }
      else if (n.city.id === "xitang") { dy = 14; }
      else if (n.city.id === "suzhou") { dy = -12; }

      ctx.textAlign = align;
      ctx.fillStyle = isCur ? "rgba(248, 242, 232, 0.98)" : "rgba(238, 234, 226, 0.86)";
      ctx.font = "500 13.5px 'Noto Serif SC', 'Songti SC', serif";
      ctx.fillText(n.city.name + " · " + n.pal.phase, n.x + dx, n.y + dy);

      ctx.fillStyle = "rgba(238, 234, 226, 0.52)";
      ctx.font = "11.5px 'Noto Serif SC', 'Songti SC', serif";
      var sub = n.city.spot.split(" · ")[1] || n.city.spot;
      if (n.count > 0) sub += " · " + n.count + " 处记忆";
      ctx.fillText(sub, n.x + dx, n.y + dy + 16);
    });

    ctx.restore();
  }

  /* High-Altitude Layer (h = 2): Cloud Sea & Crystalline Sky City ("天空之城") */
  function drawSkyCityLayer(pal, skyAlpha, descendOffset, timeSec) {
    if (skyAlpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = skyAlpha;

    var pxOff = (state.pointerX - 0.5) * 18;
    var pyOff = (state.pointerY - 0.5) * 10;

    /* 1. Refractive geometric crystalline citadel spires */
    for (var i = 0; i < SKY_SPIRES.length; i++) {
      var sp = SKY_SPIRES[i];
      var floatY = prefersReducedMotion ? 0 : Math.sin(timeSec * 0.55 + sp.phase) * 3.5;
      var cx = sp.x * W + pxOff * 0.45;
      var baseY = sp.baseY * H + descendOffset + floatY + pyOff * 0.35;
      var sw = sp.w * W;
      var sh = sp.h * H;
      var topY = baseY - sh;
      var shoulderY = topY + sh * sp.crown;

      /* Left lit crystal facet */
      var gLeft = ctx.createLinearGradient(cx - sw * 0.5, topY, cx, baseY);
      gLeft.addColorStop(0, "rgba(214, 236, 255, " + (sp.alpha * 1.15).toFixed(3) + ")");
      gLeft.addColorStop(0.65, "rgba(140, 184, 228, " + (sp.alpha * 0.55).toFixed(3) + ")");
      gLeft.addColorStop(1, "rgba(86, 126, 178, 0)");

      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.lineTo(cx - sw * 0.5, shoulderY);
      ctx.lineTo(cx - sw * 0.38, baseY);
      ctx.lineTo(cx, baseY);
      ctx.closePath();
      ctx.fillStyle = gLeft;
      ctx.fill();

      /* Right refracted shadow facet */
      var gRight = ctx.createLinearGradient(cx, topY, cx + sw * 0.5, baseY);
      gRight.addColorStop(0, "rgba(170, 208, 246, " + (sp.alpha * 0.72).toFixed(3) + ")");
      gRight.addColorStop(0.7, "rgba(92, 132, 184, " + (sp.alpha * 0.32).toFixed(3) + ")");
      gRight.addColorStop(1, "rgba(50, 82, 132, 0)");

      ctx.beginPath();
      ctx.moveTo(cx, topY);
      ctx.lineTo(cx + sw * 0.5, shoulderY);
      ctx.lineTo(cx + sw * 0.38, baseY);
      ctx.lineTo(cx, baseY);
      ctx.closePath();
      ctx.fillStyle = gRight;
      ctx.fill();

      /* Razor-thin specular crystal ridge */
      ctx.strokeStyle = "rgba(226, 242, 255, " + (sp.alpha * 0.95).toFixed(3) + ")";
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(cx - sw * 0.5, shoulderY);
      ctx.lineTo(cx, topY);
      ctx.lineTo(cx + sw * 0.5, shoulderY);
      ctx.moveTo(cx, topY);
      ctx.lineTo(cx, baseY - sh * 0.15);
      ctx.stroke();
    }

    /* 2. Cloud sea drifting softly below the floating citadel */
    drawMistBand(H * 0.66 + descendOffset, H * 0.11, [168, 194, 226], 0.16, timeSec, 0.07);
    drawMistBand(H * 0.76 + descendOffset, H * 0.13, [126, 156, 198], 0.14, timeSec + 2.4, -0.05);

    /* 3. 842 floating bookmark crystal lights */
    for (var c = 0; c < state.crystals.length; c++) {
      var cr = state.crystals[c];
      var match = doesCrystalMatchFilter(cr);
      var bob = prefersReducedMotion ? 0 : Math.sin(timeSec * 0.9 + cr.phase) * 2.4;
      var sx = cr.nx * W + pxOff * (0.65 + (c % 3) * 0.15);
      var sy = cr.ny * H + descendOffset + bob + pyOff * 0.55;
      cr.screenX = sx;
      cr.screenY = sy;

      var isHov = state.hoveredCrystal === cr;
      var alpha = match ? (isHov ? 1.0 : 0.84) : 0.10;
      var rad = cr.size * (isHov ? 1.65 : 1.0);
      var col = (cr.entry && cr.entry.starred) ? [248, 204, 136] : cr.rgb;

      if (match && (isHov || cr.seed || cr.size > 2.4 || (c % 3 === 0))) {
        var gr = rad * (isHov ? 5.2 : 3.4);
        var cg = ctx.createRadialGradient(sx, sy, 0, sx, sy, gr);
        cg.addColorStop(0, rgbStr(col, alpha * 0.45));
        cg.addColorStop(1, rgbStr(col, 0));
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.arc(sx, sy, gr, 0, Math.PI * 2);
        ctx.fill();
      }

      /* Diamond crystal core */
      ctx.fillStyle = rgbStr(isHov ? [255, 252, 244] : col, alpha);
      ctx.beginPath();
      ctx.moveTo(sx, sy - rad * 1.35);
      ctx.lineTo(sx + rad, sy);
      ctx.lineTo(sx, sy + rad * 1.35);
      ctx.lineTo(sx - rad, sy);
      ctx.closePath();
      ctx.fill();
    }

    /* Seed prompt label if bookmarks not yet imported */
    if (!state.entries.length) {
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(232, 238, 248, 0.72)";
      ctx.font = "13.5px 'Noto Serif SC', 'Songti SC', serif";
      ctx.fillText("把阅读 App 导出的 bookmark-*.md 拖进城里，点亮那 842 盏夜晚的微光", W * 0.5, H * 0.79 + descendOffset);
    }

    ctx.restore();
  }

  /* Optional subtle rain / snow overlay when live weather reports precipitation */
  function drawPrecipitation(cityId, pal, groundAlpha, timeSec) {
    var w = weatherMap[cityId];
    if (!w || groundAlpha < 0.15) return;
    var isSnow = (w.snow || 0) > 0;
    var isRain = (w.rain || 0) > 0.05;
    if (!isSnow && !isRain) return;

    ctx.save();
    ctx.globalAlpha = groundAlpha * 0.45;
    for (var i = 0; i < WEATHER_DROPS.length; i++) {
      var d = WEATHER_DROPS[i];
      var prog = prefersReducedMotion ? d.y : ((d.y + timeSec * d.spd * (isSnow ? 0.14 : 0.75)) % 1);
      var x = ((d.x + prog * (isSnow ? 0.05 : -0.09) + (isSnow ? Math.sin(timeSec + d.drift) * 0.015 : 0)) % 1 + 1) % 1 * W;
      var y = prog * H;
      if (isSnow) {
        ctx.fillStyle = "rgba(240, 244, 252, 0.75)";
        ctx.beginPath(); ctx.arc(x, y, 1.5, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.strokeStyle = "rgba(200, 216, 236, 0.42)";
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + d.len * H); ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* =====================================================================
     8. UI SYNCHRONIZATION, SLIDING PILLS, WHISPERS & MODALS
     ===================================================================== */
  var cityTitleEl = document.getElementById("cityTitleText");
  var clockTextEl = document.getElementById("clockText");
  var solarPhaseEl = document.getElementById("solarPhaseText");
  var resetTimeBtn = document.getElementById("resetTimeBtn");
  var companionLineEl = document.getElementById("companionLine");
  var whisperStageEl = document.getElementById("whisperStage");
  var whisperCardEl = document.getElementById("whisperCard");
  var whisperTextEl = document.getElementById("whisperText");
  var whisperCiteEl = document.getElementById("whisperCite");
  var skyFilterWrapEl = document.getElementById("skyFilterWrap");
  var hoverTipEl = document.getElementById("hoverTip");
  var importBtnEl = document.getElementById("importBtn");
  var soundBtnEl = document.getElementById("soundBtn");

  /* Dual-layer Sliding Jelly Pill helper */
  function attachSlidingPill(containerSel, itemSel) {
    var container = document.querySelector(containerSel);
    if (!container || container.dataset.slidingReady === "1") return null;
    container.dataset.slidingReady = "1";

    var pill = document.createElement("span");
    pill.className = "sliding-pill";
    pill.setAttribute("aria-hidden", "true");
    var body = document.createElement("span");
    body.className = "sliding-pill-body";
    pill.appendChild(body);
    container.classList.add("has-sliding-pill");
    container.prepend(pill);

    var initialized = false, lastX = null;
    body.addEventListener("animationend", function () { body.classList.remove("is-stretch-x"); });

    function sync(animate) {
      var active = container.querySelector(itemSel + ".is-active");
      if (!active || active.offsetWidth === 0) {
        pill.style.opacity = "0";
        initialized = false;
        return;
      }
      var x = active.offsetLeft, y = active.offsetTop;
      var instant = !animate || !initialized;
      var dx = lastX === null ? 0 : x - lastX;
      if (instant) pill.classList.add("is-instant");
      pill.style.width = active.offsetWidth + "px";
      pill.style.height = active.offsetHeight + "px";
      pill.style.transform = "translate3d(" + x + "px," + y + "px,0)";
      pill.style.opacity = "1";
      if (instant) {
        void pill.offsetWidth;
        pill.classList.remove("is-instant");
      } else if (Math.abs(dx) > 6 && !prefersReducedMotion) {
        body.classList.remove("is-stretch-x");
        void body.offsetWidth;
        body.classList.add("is-stretch-x");
      }
      initialized = true;
      lastX = x;
    }

    var mo = new MutationObserver(function (records) {
      if (records.every(function (r) { return pill.contains(r.target); })) return;
      sync(true);
    });
    mo.observe(container, { attributes: true, subtree: true, attributeFilter: ["class"] });
    window.addEventListener("resize", function () { sync(false); });
    setTimeout(function () { sync(false); }, 30);
    return sync;
  }

  /* Three-beat elastic press & release */
  (function initElasticRelease() {
    var pressedEl = null;
    document.addEventListener("pointerdown", function (e) {
      if (e.button !== 0) return;
      var t = e.target && e.target.closest ? e.target.closest(".ui-btn") : null;
      pressedEl = t && !t.disabled ? t : null;
    });
    function release() {
      var el = pressedEl;
      pressedEl = null;
      if (!el || !el.isConnected || el.disabled) return;
      el.classList.remove("is-elastic-release");
      void el.offsetWidth;
      el.classList.add("is-elastic-release");
      el.addEventListener("animationend", function () {
        el.classList.remove("is-elastic-release");
      }, { once: true });
    }
    document.addEventListener("pointerup", release);
    document.addEventListener("pointercancel", release);
  })();

  var syncCityPill = attachSlidingPill("#cityBar", ".dock-btn");
  var syncFilterPill = attachSlidingPill("#skyFilterBar", "button");

  var whisperHeadEl = document.getElementById("whisperHead");
  var whisperSpotEl = document.getElementById("whisperSpot");

  function isWalkableGroundActive() {
    if (!IS_WALK_MODE) return false;
    return !!(engine3d && engine3d.isCityWalkable && engine3d.isCityWalkable(state.cityId) && state.h < 0.42);
  }

  /* Spatialized Bookmark Memory: match real book highlights to courtyard corners (rattan chair, tea lamp, study guitar, gate, Mochou street bench) */
  function refreshAnchorWhisper(anchor, advance, fade) {
    if (!anchor) return;
    var city = CITY_MAP[state.cityId] || CITIES[0];
    var kwRe = anchor.keywords ? new RegExp(anchor.keywords) : null;
    var CITY_BOOK_RE = {
      nanjing: /郁金香小姐/,
      qingdao: /青岛姑娘/
    };
    var bookRe = CITY_BOOK_RE[city.id] || null;
    var tulipPool = bookRe ? state.entries.filter(function (e) { return bookRe.test(e.book || ""); }) : [];
    var cityPool = tulipPool.length ? tulipPool : state.entries.filter(function (e) { return e.city === city.id; });
    var matched = kwRe ? cityPool.filter(function (e) { return kwRe.test(e.text); }) : [];
    if (!matched.length && kwRe && !tulipPool.length) {
      matched = state.entries.filter(function (e) { return e.isWindow && kwRe.test(e.text); });
    }
    if (!matched.length) matched = cityPool;

    function applyAnchor() {
      state.activeAnchorId = anchor.id;
      if (whisperSpotEl) {
        whisperSpotEl.textContent = anchor.title;
        whisperSpotEl.hidden = false;
      }
      if (whisperHeadEl) whisperHeadEl.hidden = false;
      if (matched.length) {
        var cur = state.whisperIdxByAnchor[anchor.id];
        var next = (cur === undefined) ? 0 : (advance ? ((cur + 1) % matched.length) : (cur % matched.length));
        state.whisperIdxByAnchor[anchor.id] = next;
        var item = matched[next];
        state.activeWhisperEntry = item;
        whisperTextEl.textContent = item.text;
        whisperCiteEl.textContent = "《" + item.book + "》 · " + item.chap;
      } else {
        state.activeWhisperEntry = null;
        whisperTextEl.textContent = anchor.fallback || city.note;
        whisperCiteEl.textContent = anchor.title + " · 拖入书签 .md 后将在此浮现你划下的原句";
      }
    }

    if (fade) {
      whisperStageEl.classList.add("is-hidden");
      setTimeout(function () {
        applyAnchor();
        if (state.h < 0.45) whisperStageEl.classList.remove("is-hidden");
      }, 220);
    } else {
      applyAnchor();
    }
  }

  /* Pick next atmospheric bookmark whisper for current city (or poetic factual fallback if none imported) */
  function refreshCityWhisper(fade) {
    if (state.walkHud && state.walkHud.active && state.walkHud.nearest && state.cityId === "nanjing") {
      refreshAnchorWhisper(state.walkHud.nearest.anchor, true, fade);
      return;
    }
    var city = CITY_MAP[state.cityId] || CITIES[0];
    state.activeAnchorId = null;
    if (whisperSpotEl) whisperSpotEl.hidden = true;
    if (whisperHeadEl && state.cityId !== "nanjing") whisperHeadEl.hidden = true;
    var CITY_BOOK_RE_W = {
      nanjing: /郁金香小姐/,
      qingdao: /青岛姑娘/
    };
    var baseBookRe = CITY_BOOK_RE_W[city.id] || null;
    var basePool = baseBookRe
      ? state.entries.filter(function (e) { return baseBookRe.test(e.book || ""); })
      : state.entries.filter(function (e) { return e.city === city.id; });
    if (!basePool.length) basePool = state.entries.filter(function (e) { return e.city === city.id; });
    var pool = basePool.filter(function (e) { return e.isWindow; });
    if (!pool.length) {
      pool = basePool.filter(function (e) { return e.complete; });
    }
    if (!pool.length) pool = basePool;

    function applyContent() {
      if (pool.length) {
        var cur = state.whisperIdxByCity[city.id];
        var next = (cur === undefined) ? 0 : ((cur + 1) % pool.length);
        /* Prefer iconic rattan-chair passage first when entering Lijiang */
        if (cur === undefined && city.id === "lijiang") {
          for (var i = 0; i < pool.length; i++) {
            if (pool[i].text.indexOf("藤编的椅子") !== -1) { next = i; break; }
          }
        }
        state.whisperIdxByCity[city.id] = next;
        var item = pool[next];
        state.activeWhisperEntry = item;
        whisperTextEl.textContent = item.text;
        whisperCiteEl.textContent = "《" + item.book + "》 · " + item.chap;
      } else {
        state.activeWhisperEntry = null;
        whisperTextEl.textContent = city.note;
        whisperCiteEl.textContent = city.name + " · 拖入书签 .md 后将在此浮现你划下的原句";
      }
    }

    if (fade) {
      whisperStageEl.classList.add("is-hidden");
      setTimeout(function () {
        applyContent();
        if (state.h < 0.45) whisperStageEl.classList.remove("is-hidden");
      }, 280);
    } else {
      applyContent();
    }
  }

  var bootReady = false;
  function selectCity(cityId, descendToGround) {
    if (!CITY_MAP[cityId]) return;
    state.cityId = cityId;
    if (engine3d && engine3d.resetWalkForCity) {
      engine3d.resetWalkForCity(cityId);
      if (typeof syncAutoTourBtn === "function") syncAutoTourBtn(false);
    }
    try { localStorage.setItem("north.city.v1", cityId); } catch (e) {}
    var btns = document.querySelectorAll("#cityBar .dock-btn");
    for (var i = 0; i < btns.length; i++) {
      btns[i].classList.toggle("is-active", btns[i].dataset.city === cityId);
    }
    refreshCityWhisper(bootReady);
    bootReady = true;
    updateHudLabels(true);
    if (descendToGround) {
      setTargetAltitude(0);
    }
  }

  function setTargetAltitude(alt) {
    state.targetH = clamp(alt, 0, 2);
    state.rawScroll = altitudeToRaw(state.targetH);
    state.hoveredRoadCity = null;
    state.hoveredCrystal = null;
    if (hoverTipEl) hoverTipEl.classList.remove("is-visible");
  }

  var lastHudUpdate = 0;
  function updateHudLabels(force) {
    var nowMs = performance.now();
    if (!force && nowMs - lastHudUpdate < 1500) return;
    lastHudUpdate = nowMs;

    var simDate = currentSimDate();
    var city = CITY_MAP[state.cityId] || CITIES[0];
    var sol = computeSolar(simDate, city.lat, city.lon);
    var pal = evaluateSkyPalette(sol, weatherMap[city.id]);

    /* Daylight theme adaptation across h=0 & h=1 daytime sky, switching to stratospheric night glass near h=2 */
    var useDayTheme = pal.isDaylight && state.h < 1.28;
    if (useDayTheme) document.documentElement.setAttribute("data-daylight", "true");
    else document.documentElement.removeAttribute("data-daylight");

    if (state.h < 0.55) {
      cityTitleEl.textContent = city.name + " · " + (city.spot.split(" · ")[0]);
    } else if (state.h < 1.45) {
      cityTitleEl.textContent = "半空 · 文艺之路";
    } else {
      cityTitleEl.textContent = "云上 · 天空之城";
    }

    clockTextEl.textContent = formatCSTClock(sol.cstMin);
    solarPhaseEl.textContent = pal.phase;
    resetTimeBtn.hidden = (state.timeOffsetMin === 0);

    /* Companion factual line in 1999-inspired calm tone */
    if (state.h >= 1.45) {
      if (state.entries.length) {
        companionLineEl.textContent = "城中亮着 " + state.entries.length + " 盏你读过的夜晚。它总是沉默，却替你记着每一次停留。";
      } else {
        companionLineEl.textContent = "那座晶莹剔透却总是沉默的城市，正等着收下你读过的那些夜晚。";
      }
    } else if (state.h >= 0.55) {
      var qdSol = computeSolar(simDate, CITY_MAP.qingdao.lat, CITY_MAP.qingdao.lon);
      var ljSol = computeSolar(simDate, CITY_MAP.lijiang.lat, CITY_MAP.lijiang.lon);
      var diffMin = Math.round((ljSol.sunsetCST || 1080) - (qdSol.sunsetCST || 1000));
      companionLineEl.textContent = "六座城此刻在同一片天空下呼吸；丽江的日落比东边的青岛晚约 " + Math.abs(diffMin) + " 分钟。";
    } else {
      var sunsetStr = sol.sunsetCST !== null ? formatCSTClock(sol.sunsetCST) : "--:--";
      var sunriseStr = sol.sunriseCST !== null ? formatCSTClock(sol.sunriseCST) : "--:--";
      if (city.id === "nanjing" && engine3d && engine3d.isCityWalkable && engine3d.isCityWalkable("nanjing")) {
        var routineLine = "";
        if (sol.cstMin >= 300 && sol.cstMin < 570) {
          routineLine = "清晨院里茶烟正温，梧桐叶上还带着露气。";
        } else if (sol.cstMin >= 570 && sol.cstMin < 990) {
          routineLine = "午后阳光穿过老梧桐，树影正落在青石板与藤椅上。";
        } else if (sol.cstMin >= 990 && sol.cstMin < 1160) {
          routineLine = "黄昏余晖斜穿过西墙漏窗，门外莫愁路的路灯快亮了。";
        } else {
          routineLine = "夜深了，院里落着月光，书房木格窗后还亮着一盏暖台灯。";
        }
        companionLineEl.textContent = routineLine + "（今日日落 " + sunsetStr + "）";
      } else if (sol.alt > 0 && sol.sunsetCST !== null) {
        var rem = Math.max(1, Math.round(sol.sunsetCST - sol.cstMin));
        companionLineEl.textContent = rem < 120
          ? ("今天 " + city.name + " 的日落在 " + sunsetStr + "，还有 " + rem + " 分钟。")
          : (city.name + " 此刻太阳高度 " + sol.alt.toFixed(1) + "°，日落在 " + sunsetStr + "。");
      } else {
        companionLineEl.textContent = city.name + " 今日日落在 " + sunsetStr + "，明早 " + sunriseStr + " 天色微亮。谢谢你今晚来坐一会儿。";
      }
    }
  }

  function rebuildBookmarkState() {
    var enabledKeys = state.books.filter(function (b) { return b.enabled; }).map(function (b) { return b.key; });
    state.entries = buildActiveEntries(state.rawEntries, enabledKeys, state.userEdits, state.userStars);
    rebuildCrystalPositions();
    if (state.entries.length) {
      importBtnEl.textContent = "书签 · " + state.entries.length + " 盏";
    } else {
      importBtnEl.textContent = "书签 · 未点亮";
    }
    refreshCityWhisper(false);
    updateFilterCounts();
    updateHudLabels(true);
  }

  function updateFilterCounts() {
    var btns = document.querySelectorAll("#skyFilterBar button");
    for (var i = 0; i < btns.length; i++) {
      var f = btns[i].dataset.filter;
      var base = {
        all: "全部", sky: "天空之城", lijiang: "丽江", nanjing: "南京",
        suzhou: "苏州", xuzhou: "徐州", xitang: "西塘", qingdao: "青岛", starred: "偏爱"
      }[f] || f;
      if (!state.entries.length) {
        btns[i].textContent = base;
        continue;
      }
      var n = 0;
      if (f === "all") n = state.entries.length;
      else if (f === "sky") n = state.entries.filter(function (e) { return e.sky; }).length;
      else if (f === "starred") n = state.entries.filter(function (e) { return e.starred; }).length;
      else n = state.entries.filter(function (e) { return e.city === f; }).length;
      btns[i].textContent = n > 0 ? (base + " " + n) : base;
    }
    if (syncFilterPill) setTimeout(function () { syncFilterPill(false); }, 20);
  }

  /* =====================================================================
     9. INTERACTION HANDLERS (Wheel, Touch, Pointer Hit-Test, Modals)
     ===================================================================== */
  var memoryModalEl = document.getElementById("memoryModal");
  var importModalEl = document.getElementById("importModal");
  var modalOpenEntry = null;

  function isAnyModalOpen() {
    return !memoryModalEl.hidden || !importModalEl.hidden;
  }

  window.addEventListener("wheel", function (e) {
    if (isAnyModalOpen()) return;
    if (e.target && e.target.closest && e.target.closest(".sky-filter-wrap, .dock")) return;
    e.preventDefault();
    if (IS_WALK_MODE) {
      /* Dedicated h = 0 walkable module: keep feet on the ground (never lift into sky) */
      state.rawScroll = 0;
      state.targetH = 0;
    } else {
      /* Smooth seamless wheel journey: ground cinema vignettes -> h=1 road -> h=2 sky city */
      var rawDelta = clamp(e.deltaY, -160, 160) * 0.0021;
      state.rawScroll = clamp(state.rawScroll + rawDelta, 0, 2.22);
      state.targetH = rawToAltitude(state.rawScroll);
    }
  }, { passive: false });

  /* Touch vertical drag + Left/Right mouse look, hold-to-stroll & PointerLock FPS look on canvas */
  var touchStartY = null, touchStartRaw = 0, touchMoved = false;
  var orbitDragId = null, orbitDragBtn = 0, orbitLastX = 0, orbitLastY = 0, orbitMoved = 0, rightDragMoved = 0;
  var holdWalkTimer = null, holdWalkActive = false, mouseButtonsMask = 0;
  function stopHoldWalk() {
    if (holdWalkTimer) { clearTimeout(holdWalkTimer); holdWalkTimer = null; }
    if (holdWalkActive) {
      holdWalkActive = false;
      if (engine3d && engine3d.setCruiseWalk) engine3d.setCruiseWalk(false);
    }
  }

  canvas.addEventListener("contextmenu", function (e) {
    if (isWalkableGroundActive() || rightDragMoved > 4) {
      e.preventDefault();
    }
  });

  canvas.addEventListener("pointerdown", function (e) {
    if (e.pointerType === "touch") {
      if (isWalkableGroundActive()) {
        orbitDragId = e.pointerId;
        orbitDragBtn = 0;
        orbitLastX = e.clientX;
        orbitLastY = e.clientY;
        orbitMoved = 0;
        return;
      }
      touchStartY = e.clientY;
      touchStartRaw = state.rawScroll;
      touchMoved = false;
      return;
    }
    mouseButtonsMask = e.buttons || 0;
    if ((e.button === 0 || e.button === 2) && engine3d && !isAnyModalOpen()) {
      orbitDragId = e.pointerId;
      orbitDragBtn = e.button;
      orbitLastX = e.clientX;
      orbitLastY = e.clientY;
      orbitMoved = 0;
      if (e.button === 2) rightDragMoved = 0;
      if (isWalkableGroundActive() && engine3d.setCruiseWalk) {
        /* Both mouse buttons held -> immediate effortless stroll along gaze */
        if ((mouseButtonsMask & 3) === 3) {
          if (holdWalkTimer) { clearTimeout(holdWalkTimer); holdWalkTimer = null; }
          holdWalkActive = true;
          engine3d.setCruiseWalk(true);
        } else if (e.button === 0) {
          /* Long-press left button steadily (280ms) -> gentle stroll forward */
          if (holdWalkTimer) clearTimeout(holdWalkTimer);
          holdWalkTimer = setTimeout(function () {
            holdWalkTimer = null;
            if (orbitDragId !== null && orbitMoved <= 6 && isWalkableGroundActive() && engine3d && engine3d.setCruiseWalk) {
              holdWalkActive = true;
              engine3d.setCruiseWalk(true);
            }
          }, 280);
        }
      }
    }
  });

  window.addEventListener("mousemove", function (e) {
    if (document.pointerLockElement === canvas && engine3d && !isAnyModalOpen()) {
      engine3d.addOrbitDelta(e.movementX || 0, e.movementY || 0, state.h, true);
    }
  });

  window.addEventListener("pointermove", function (e) {
    if (document.pointerLockElement === canvas) return;
    state.pointerX = clamp(e.clientX / Math.max(1, W), 0, 1);
    state.pointerY = clamp(e.clientY / Math.max(1, H), 0, 1);

    if (orbitDragId === e.pointerId && engine3d) {
      var odx = e.clientX - orbitLastX;
      var ody = e.clientY - orbitLastY;
      orbitLastX = e.clientX;
      orbitLastY = e.clientY;
      var stepM = Math.hypot(odx, ody);
      orbitMoved += stepM;
      if (orbitDragBtn === 2) rightDragMoved += stepM;
      if (orbitMoved > 1.5) {
        engine3d.addOrbitDelta(odx, ody, state.h, orbitDragBtn === 2);
        canvas.style.cursor = "grabbing";
        hoverTipEl.classList.remove("is-visible");
        return;
      }
    }

    if (touchStartY !== null && e.pointerType === "touch") {
      var dy = touchStartY - e.clientY;
      if (Math.abs(dy) > 8) touchMoved = true;
      state.rawScroll = clamp(touchStartRaw + (dy / Math.max(300, H)) * 2.1, 0, 2.22);
      state.targetH = rawToAltitude(state.rawScroll);
      return;
    }

    if (isAnyModalOpen()) {
      hoverTipEl.classList.remove("is-visible");
      return;
    }

    /* Hit test Sky City 3D crystals when h >= 1.45 */
    if (state.h >= 1.45) {
      var best = null, bestD = 24;
      for (var i = 0; i < state.crystals.length; i++) {
        var cr = state.crystals[i];
        if (cr.screenVisible === false || !doesCrystalMatchFilter(cr)) continue;
        var dx = e.clientX - (cr.screenX || -999);
        var dy2 = e.clientY - (cr.screenY || -999);
        var dist = Math.sqrt(dx * dx + dy2 * dy2);
        if (dist < bestD) { bestD = dist; best = cr; }
      }
      if (best !== state.hoveredCrystal) {
        state.hoveredCrystal = best;
        if (best) soundEngine.playCrystalPing(best.entry ? best.entry.idx : 0);
      }
      state.hoveredRoadCity = null;
      canvas.style.cursor = best ? "pointer" : "grab";
      if (best) {
        hoverTipEl.textContent = best.seed
          ? best.label
          : ("《" + best.entry.book + "》 · " + best.entry.chap);
        hoverTipEl.style.left = Math.min(W - 280, e.clientX + 14) + "px";
        hoverTipEl.style.top = Math.max(16, e.clientY - 34) + "px";
        hoverTipEl.classList.add("is-visible");
      } else {
        hoverTipEl.classList.remove("is-visible");
      }
      return;
    }

    /* Hit test Literary Road 3D city beacons when 0.52 <= h < 1.45 */
    if (state.h >= 0.52) {
      var bestCity = null, bestCD = 38;
      for (var j = 0; j < state.roadScreenNodes.length; j++) {
        var rn = state.roadScreenNodes[j];
        var cdx = e.clientX - rn.x, cdy = e.clientY - rn.y;
        var cd = Math.sqrt(cdx * cdx + cdy * cdy);
        if (cd < bestCD) { bestCD = cd; bestCity = rn; }
      }
      state.hoveredRoadCity = bestCity;
      state.hoveredCrystal = null;
      canvas.style.cursor = bestCity ? "pointer" : "default";
      if (bestCity) {
        hoverTipEl.textContent = bestCity.city.name + " · 点击穿云落回" + (bestCity.city.spot.split(" · ")[0]);
        hoverTipEl.style.left = Math.min(W - 260, e.clientX + 14) + "px";
        hoverTipEl.style.top = Math.max(16, e.clientY - 34) + "px";
        hoverTipEl.classList.add("is-visible");
      } else {
        hoverTipEl.classList.remove("is-visible");
      }
      return;
    }

    state.hoveredCrystal = null;
    state.hoveredRoadCity = null;
    canvas.style.cursor = "default";
    hoverTipEl.classList.remove("is-visible");
  });

  window.addEventListener("pointerup", function (e) {
    touchStartY = null;
    if (orbitDragId === e.pointerId) {
      orbitDragId = null;
      if (!state.hoveredCrystal && !state.hoveredCity) canvas.style.cursor = "grab";
    }
    stopHoldWalk();
  });
  window.addEventListener("pointercancel", function () {
    touchStartY = null;
    orbitDragId = null;
    stopHoldWalk();
  });

  canvas.addEventListener("dblclick", function (e) {
    if (isAnyModalOpen() || !engine3d) return;
    if (isWalkableGroundActive() && engine3d.walkToScreenPoint) {
      engine3d.walkToScreenPoint(e.clientX, e.clientY, W, H);
    } else if (typeof engine3d.resetOrbit === "function") {
      engine3d.resetOrbit();
    }
  });

  function triggerWalkRitual(anchor) {
    if (!engine3d || !engine3d.performAnchorAction || !anchor) return;
    var res = engine3d.performAnchorAction(anchor.id);
    if (res) {
      if (res.sound === "guitar") {
        if (res.action === "sit_veranda" || res.action === "listen_stage") {
          soundEngine.playFolkSong(true);
          soundBtnEl.setAttribute("aria-pressed", "true");
          soundBtnEl.textContent = "声音 · 开";
        } else {
          soundEngine.stopFolkSong();
        }
      } else if (res.sound === "gate") {
        soundEngine.playGateCreak();
      } else if (res.sound === "tea_lamp") {
        soundEngine.playTeaLamp();
      } else if (res.sound === "rattan") {
        soundEngine.playRattanSit();
      } else if (res.sound === "bamboo") {
        soundEngine.playBambooClack(0.82);
      }
    }
    refreshAnchorWhisper(anchor, false, true);
  }

  canvas.addEventListener("click", function (e) {
    if (document.pointerLockElement === canvas) {
      if (document.exitPointerLock) document.exitPointerLock();
      return;
    }
    if (touchMoved || orbitMoved > 6 || isAnyModalOpen()) return;
    if (state.h >= 1.45 && state.hoveredCrystal) {
      if (state.hoveredCrystal.seed) openImportModal();
      else openMemoryModal(state.hoveredCrystal.entry);
    } else if (state.h >= 0.52 && state.h < 1.45 && state.hoveredRoadCity) {
      selectCity(state.hoveredRoadCity.city.id, true);
    } else if (IS_WALK_MODE && isWalkableGroundActive() && engine3d.walkToScreenPoint) {
      engine3d.walkToScreenPoint(e.clientX, e.clientY, W, H);
    } else if (!IS_WALK_MODE && state.h < 0.35 && engine3d && engine3d.nextCinemaShot) {
      engine3d.nextCinemaShot();
    }
  });

  /* Keyboard navigation & First-Person Walkable Sanctuary WASD / Q / E / Tab controls */
  var activeMoveKeys = { fwd: 0, back: 0, left: 0, right: 0, turnL: 0, turnR: 0, sprint: 0 };
  function syncMoveKey(e, down) {
    var code = e.code || "";
    var key = (e.key || "").toLowerCase();
    var hit = false;
    if (code === "KeyW" || key === "w") { activeMoveKeys.fwd = down; hit = true; }
    else if (code === "KeyS" || key === "s") { activeMoveKeys.back = down; hit = true; }
    else if (code === "KeyA" || key === "a") { activeMoveKeys.left = down; hit = true; }
    else if (code === "KeyD" || key === "d") { activeMoveKeys.right = down; hit = true; }
    else if ((code === "KeyQ" || key === "q") && isWalkableGroundActive()) { activeMoveKeys.turnL = down; hit = true; }
    else if (key === "shift") { activeMoveKeys.sprint = down; hit = true; }
    else if (e.key === "ArrowUp" && isWalkableGroundActive()) { activeMoveKeys.fwd = down; hit = true; }
    else if (e.key === "ArrowDown" && isWalkableGroundActive()) { activeMoveKeys.back = down; hit = true; }
    else if (e.key === "ArrowLeft" && isWalkableGroundActive()) { activeMoveKeys.turnL = down; hit = true; }
    else if (e.key === "ArrowRight" && isWalkableGroundActive()) { activeMoveKeys.turnR = down; hit = true; }
    if (hit && engine3d && engine3d.setMoveKeys) {
      engine3d.setMoveKeys(activeMoveKeys);
    }
    return hit;
  }

  window.addEventListener("keydown", function (e) {
    if (e.target && (e.target.tagName === "TEXTAREA" || e.target.tagName === "INPUT")) return;
    if (e.key === "Escape") {
      memoryModalEl.hidden = true;
      importModalEl.hidden = true;
      return;
    }
    if (isAnyModalOpen()) return;
    if (isWalkableGroundActive()) {
      if (e.key === "Tab") {
        e.preventDefault();
        if (document.pointerLockElement === canvas) {
          if (document.exitPointerLock) document.exitPointerLock();
        } else if (canvas.requestPointerLock) {
          canvas.requestPointerLock();
        }
        return;
      }
      if (syncMoveKey(e, 1)) {
        if (e.key.indexOf("Arrow") === 0) e.preventDefault();
        return;
      }
      if (e.code === "Space" && !e.repeat && engine3d && engine3d.triggerJump) {
        e.preventDefault();
        engine3d.triggerJump();
        return;
      }
      if ((e.code === "KeyE" || e.key === "e" || e.key === "E") && !e.repeat) {
        if (state.walkHud && state.walkHud.nearest) {
          e.preventDefault();
          triggerWalkRitual(state.walkHud.nearest.anchor);
          return;
        }
      }
      if ((e.code === "KeyR" || e.key === "r" || e.key === "R") && !e.repeat && engine3d.resetWalkPosition) {
        engine3d.resetWalkPosition();
        return;
      }
    }
    if (e.key === "1") setTargetAltitude(0);
    else if (e.key === "2") setTargetAltitude(1);
    else if (e.key === "3") setTargetAltitude(2);
    else if (e.key === "PageUp" || e.key === "ArrowUp") setTargetAltitude(state.targetH + 0.35);
    else if (e.key === "PageDown" || e.key === "ArrowDown") setTargetAltitude(state.targetH - 0.35);
  });

  window.addEventListener("keyup", function (e) {
    syncMoveKey(e, 0);
  });
  window.addEventListener("blur", function () {
    for (var k in activeMoveKeys) activeMoveKeys[k] = 0;
    if (engine3d && engine3d.setMoveKeys) engine3d.setMoveKeys(activeMoveKeys);
  });

  /* Altitude rail clicks */
  document.querySelectorAll(".alt-node").forEach(function (btn) {
    btn.addEventListener("click", function () {
      setTargetAltitude(parseFloat(btn.dataset.alt || "0"));
    });
  });

  /* City dock clicks */
  document.querySelectorAll("#cityBar .dock-btn").forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectCity(btn.dataset.city, state.h > 0.3 && state.h < 1.45);
    });
  });

  /* Sky City filter bar */
  document.querySelectorAll("#skyFilterBar button").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.skyFilter = btn.dataset.filter || "all";
      document.querySelectorAll("#skyFilterBar button").forEach(function (b) {
        b.classList.toggle("is-active", b === btn);
      });
    });
  });

  /* Top-left clock time-preview shift (+3 hours per click) & reset */
  document.getElementById("skyClockBtn").addEventListener("click", function () {
    state.timeOffsetMin = (state.timeOffsetMin + 180) % 1440;
    try { localStorage.setItem("north.timeOffset.v1", String(state.timeOffsetMin)); } catch (e) {}
    updateHudLabels(true);
  });
  resetTimeBtn.addEventListener("click", function () {
    state.timeOffsetMin = 0;
    try { localStorage.setItem("north.timeOffset.v1", "0"); } catch (e) {}
    updateHudLabels(true);
  });

  /* Whisper card interactions */
  whisperCardEl.addEventListener("click", function () {
    refreshCityWhisper(true);
  });
  whisperCardEl.addEventListener("contextmenu", function (e) {
    if (state.activeWhisperEntry) {
      e.preventDefault();
      openMemoryModal(state.activeWhisperEntry);
    }
  });
  whisperCardEl.addEventListener("dblclick", function () {
    if (state.activeWhisperEntry) openMemoryModal(state.activeWhisperEntry);
    else openImportModal();
  });

  /* Dual-style toggle: "slate" (旧城墨灰, default) <-> "dream" (梦核晴澜) */
  var styleBtnEl = document.getElementById("styleBtn");
  function setStyleMode(mode, instant) {
    var isDream = mode === "dream";
    state.styleMode = isDream ? "dream" : "slate";
    if (instant) state.dreamMix = isDream ? 1 : 0;
    document.documentElement.setAttribute("data-style", state.styleMode);
    if (styleBtnEl) {
      styleBtnEl.setAttribute("aria-pressed", isDream ? "true" : "false");
      styleBtnEl.textContent = isDream ? "风格 · 梦核" : "风格 · 墨灰";
    }
    try { localStorage.setItem("north.style.v1", state.styleMode); } catch (e) {}
    updateHudLabels(true);
  }
  if (styleBtnEl) {
    styleBtnEl.addEventListener("click", function () {
      setStyleMode(state.styleMode === "dream" ? "slate" : "dream", false);
    });
  }

  /* Weather mood toggle: "live" (实时) -> "rain" (听雨) -> "snow" (夜雪) -> "wind" (晚风) */
  var MOOD_ORDER = ["live", "rain", "snow", "wind"];
  var MOOD_LABELS = { live: "心境 · 实时", rain: "心境 · 听雨", snow: "心境 · 夜雪", wind: "心境 · 晚风" };
  var moodBtnEl = document.getElementById("moodBtn");
  function getMoodTargets(mode, cityId) {
    if (mode === "rain") return { rain: 1.0, snow: 0.0, wind: 0.28 };
    if (mode === "snow") return { rain: 0.0, snow: 1.0, wind: 0.12 };
    if (mode === "wind") return { rain: 0.0, snow: 0.0, wind: 1.0 };
    /* "live": preserve exact original specimen when dry; honor live precipitation if present */
    var w = weatherMap[cityId];
    var liveRain = (w && w.rain > 0.1) ? clamp(w.rain / 3.5, 0.35, 1.0) : 0.0;
    var liveSnow = (w && w.snow > 0.05) ? clamp(w.snow / 1.5, 0.45, 1.0) : 0.0;
    return { rain: liveRain, snow: liveSnow, wind: 0.0 };
  }
  function setMoodMode(mode, instant) {
    var next = MOOD_LABELS[mode] ? mode : "live";
    state.moodMode = next;
    document.documentElement.setAttribute("data-mood", next);
    if (instant) {
      var t = getMoodTargets(next, state.cityId);
      state.rainMix = t.rain;
      state.snowMix = t.snow;
      state.windMix = t.wind;
    }
    if (moodBtnEl) {
      moodBtnEl.setAttribute("aria-pressed", next !== "live" ? "true" : "false");
      moodBtnEl.textContent = MOOD_LABELS[next];
    }
    try { localStorage.setItem("north.mood.v1", next); } catch (e) {}
    updateHudLabels(true);
  }
  if (moodBtnEl) {
    moodBtnEl.addEventListener("click", function () {
      var idx = MOOD_ORDER.indexOf(state.moodMode);
      setMoodMode(MOOD_ORDER[(idx + 1) % MOOD_ORDER.length], false);
    });
  }

  /* Sound toggle */
  soundBtnEl.addEventListener("click", function () {
    var next = soundBtnEl.getAttribute("aria-pressed") !== "true";
    var on = soundEngine.setEnabled(next);
    if (!on) soundEngine.stopFolkSong();
    soundBtnEl.setAttribute("aria-pressed", on ? "true" : "false");
    soundBtnEl.textContent = on ? "声音 · 开" : "声音 · 关";
  });

  /* Cinema shot controls + seamless handoff to walk.html */
  var cinemaVeilEl = document.getElementById("cinemaVeil");
  var cinemaShotBtnEl = document.getElementById("cinemaShotBtn");
  var cinemaLockBtnEl = document.getElementById("cinemaLockBtn");
  var walkEntryBtnEl = document.getElementById("walkEntryBtn");
  var lastCinemaLabel = "";
  function syncCinemaUi(ch) {
    if (cinemaVeilEl) {
      var op = (ch && state.h < 0.45) ? ch.fadeAlpha : 0;
      cinemaVeilEl.style.opacity = op > 0.004 ? op.toFixed(3) : "0";
    }
    if (cinemaShotBtnEl && ch) {
      var lbl = "镜 " + (ch.idx + 1) + "/" + ch.total + " · " + ch.title;
      if (lbl !== lastCinemaLabel) {
        lastCinemaLabel = lbl;
        cinemaShotBtnEl.textContent = lbl;
      }
      cinemaShotBtnEl.hidden = state.h > 0.48;
    }
    if (cinemaLockBtnEl && ch) {
      cinemaLockBtnEl.setAttribute("aria-pressed", ch.locked ? "true" : "false");
      cinemaLockBtnEl.textContent = ch.locked ? "定" : "巡";
      cinemaLockBtnEl.hidden = state.h > 0.48;
    }
  }
  if (cinemaShotBtnEl) {
    cinemaShotBtnEl.addEventListener("click", function () {
      if (engine3d && engine3d.nextCinemaShot) {
        syncCinemaUi(engine3d.nextCinemaShot());
      }
    });
    cinemaShotBtnEl.addEventListener("contextmenu", function (ev) {
      ev.preventDefault();
      if (engine3d && engine3d.toggleCinemaLock) {
        syncCinemaUi(engine3d.toggleCinemaLock());
      }
    });
  }
  if (cinemaLockBtnEl) {
    cinemaLockBtnEl.addEventListener("click", function () {
      if (engine3d && engine3d.toggleCinemaLock) {
        syncCinemaUi(engine3d.toggleCinemaLock());
      }
    });
  }
  if (walkEntryBtnEl) {
    walkEntryBtnEl.addEventListener("click", function () {
      try {
        localStorage.setItem("north.city.v1", state.cityId);
        localStorage.setItem("north.style.v1", state.styleMode);
        localStorage.setItem("north.mood.v1", state.moodMode);
        localStorage.setItem("north.timeOffset.v1", String(state.timeOffsetMin));
      } catch (e) {}
    });
  }

  /* Walk speed & look sensitivity popover (persisted locally) */
  var WALK_TUNE_KEY = "north.walkTune.v1";
  var walkTuneBtnEl = document.getElementById("walkTuneBtn");
  var walkTunePanelEl = document.getElementById("walkTunePanel");
  var walkTuneResetBtnEl = document.getElementById("walkTuneResetBtn");
  var walkSpeedRangeEl = document.getElementById("walkSpeedRange");
  var walkSensRangeEl = document.getElementById("walkSensRange");
  var walkSpeedValEl = document.getElementById("walkSpeedVal");
  var walkSensValEl = document.getElementById("walkSensVal");
  var walkTuneState = { moveSpeed: 1.0, lookSens: 1.0 };

  function applyWalkTune(save) {
    walkTuneState.moveSpeed = clamp(Number(walkTuneState.moveSpeed) || 1.0, 0.5, 2.5);
    walkTuneState.lookSens = clamp(Number(walkTuneState.lookSens) || 1.0, 0.4, 2.5);
    if (walkSpeedRangeEl) walkSpeedRangeEl.value = walkTuneState.moveSpeed.toFixed(1);
    if (walkSensRangeEl) walkSensRangeEl.value = walkTuneState.lookSens.toFixed(1);
    if (walkSpeedValEl) walkSpeedValEl.textContent = walkTuneState.moveSpeed.toFixed(1) + "×";
    if (walkSensValEl) walkSensValEl.textContent = walkTuneState.lookSens.toFixed(1) + "×";
    if (engine3d && engine3d.setWalkTuning) engine3d.setWalkTuning(walkTuneState);
    if (save) {
      try { localStorage.setItem(WALK_TUNE_KEY, JSON.stringify(walkTuneState)); } catch (e) {}
    }
  }
  try {
    var savedTune = JSON.parse(localStorage.getItem(WALK_TUNE_KEY) || "null");
    if (savedTune && typeof savedTune === "object") {
      if (typeof savedTune.moveSpeed === "number") walkTuneState.moveSpeed = savedTune.moveSpeed;
      if (typeof savedTune.lookSens === "number") walkTuneState.lookSens = savedTune.lookSens;
    }
  } catch (e) {}
  applyWalkTune(false);

  if (walkTuneBtnEl && walkTunePanelEl) {
    walkTuneBtnEl.addEventListener("click", function (ev) {
      ev.stopPropagation();
      var open = walkTunePanelEl.hidden;
      walkTunePanelEl.hidden = !open;
      walkTuneBtnEl.setAttribute("aria-expanded", open ? "true" : "false");
    });
    walkTunePanelEl.addEventListener("click", function (ev) { ev.stopPropagation(); });
    walkTunePanelEl.addEventListener("pointerdown", function (ev) { ev.stopPropagation(); });
    walkTunePanelEl.addEventListener("wheel", function (ev) { ev.stopPropagation(); });
    document.addEventListener("click", function () {
      if (!walkTunePanelEl.hidden) {
        walkTunePanelEl.hidden = true;
        walkTuneBtnEl.setAttribute("aria-expanded", "false");
      }
    });
  }
  if (walkSpeedRangeEl) {
    walkSpeedRangeEl.addEventListener("input", function () {
      walkTuneState.moveSpeed = parseFloat(walkSpeedRangeEl.value) || 1.0;
      applyWalkTune(true);
    });
  }
  if (walkSensRangeEl) {
    walkSensRangeEl.addEventListener("input", function () {
      walkTuneState.lookSens = parseFloat(walkSensRangeEl.value) || 1.0;
      applyWalkTune(true);
    });
  }
  if (walkTuneResetBtnEl) {
    walkTuneResetBtnEl.addEventListener("click", function () {
      walkTuneState.moveSpeed = 1.0;
      walkTuneState.lookSens = 1.0;
      applyWalkTune(true);
    });
  }

  /* 360° Courtyard Overview / Diorama Orbit toggle */
  var overviewBtnEl = document.getElementById("overviewBtn");
  function syncOverviewBtn(on) {
    if (!overviewBtnEl) return;
    overviewBtnEl.setAttribute("aria-pressed", on ? "true" : "false");
    overviewBtnEl.textContent = on ? "俯瞰 · 开" : "俯瞰 · 关";
  }
  if (overviewBtnEl) {
    overviewBtnEl.addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (!engine3d || !engine3d.setOverviewMode) return;
      var next = !(engine3d.isOverviewActive && engine3d.isOverviewActive());
      if (next && !isWalkableGroundActive()) {
        selectCity("nanjing", true);
        setTargetAltitude(0);
      }
      var on = engine3d.setOverviewMode(next);
      if (on) syncAutoTourBtn(false);
      syncOverviewBtn(on);
    });
  }

  /* Auto-showcase camera tour toggle */
  var autoTourBtnEl = document.getElementById("autoTourBtn");
  function syncAutoTourBtn(on) {
    if (!autoTourBtnEl) return;
    autoTourBtnEl.setAttribute("aria-pressed", on ? "true" : "false");
    autoTourBtnEl.textContent = on ? "巡游 · 开" : "巡游 · 关";
  }
  if (autoTourBtnEl) {
    autoTourBtnEl.addEventListener("click", function (ev) {
      ev.stopPropagation();
      if (!engine3d || !engine3d.setAutoTour) return;
      var active = engine3d.isAutoTourActive && engine3d.isAutoTourActive();
      if (active) {
        engine3d.setAutoTour(false);
        syncAutoTourBtn(false);
      } else {
        /* Support all six walkable cities directly without forcing back to Nanjing */
        if (state.h > 0.35) setTargetAltitude(0);
        if (engine3d.setOverviewMode) {
          engine3d.setOverviewMode(false);
          syncOverviewBtn(false);
        }
        var ok = engine3d.setAutoTour(true, function () {
          syncAutoTourBtn(false);
        }, function (nextAlt) {
          setTargetAltitude(nextAlt);
        });
        syncAutoTourBtn(!!ok);
      }
    });
  }

  /* Memory Detail Modal */
  var memBookEl = document.getElementById("memBook");
  var memChapEl = document.getElementById("memChapter");
  var memPassEl = document.getElementById("memPassage");
  var memEditArea = document.getElementById("memEditArea");
  var memStarBtn = document.getElementById("memStarBtn");
  var memEditBtn = document.getElementById("memEditBtn");
  var memSaveEditBtn = document.getElementById("memSaveEditBtn");
  var memDescendBtn = document.getElementById("memDescendBtn");

  function openMemoryModal(entry) {
    if (!entry) return;
    modalOpenEntry = entry;
    var c = CITY_MAP[entry.city] || CITIES[0];
    memBookEl.textContent = "《" + entry.book + "》 · " + c.name;
    memChapEl.textContent = entry.chap;
    memPassEl.textContent = entry.text;
    memPassEl.hidden = false;
    memEditArea.hidden = true;
    memEditBtn.hidden = false;
    memSaveEditBtn.hidden = true;
    memStarBtn.textContent = entry.starred ? "已偏爱 ★" : "偏爱";
    memStarBtn.classList.toggle("is-starred", !!entry.starred);
    memDescendBtn.textContent = "穿云落回" + c.name;
    memoryModalEl.hidden = false;
    hoverTipEl.classList.remove("is-visible");
  }

  document.getElementById("memCloseBtn").addEventListener("click", function () { memoryModalEl.hidden = true; });
  memoryModalEl.addEventListener("click", function (e) { if (e.target === memoryModalEl) memoryModalEl.hidden = true; });

  memStarBtn.addEventListener("click", function () {
    if (!modalOpenEntry) return;
    var uid = modalOpenEntry.uid;
    var next = !state.userStars[uid];
    if (next) state.userStars[uid] = true;
    else delete state.userStars[uid];
    saveStoredBookmarks();
    rebuildBookmarkState();
    var updated = state.entries.find(function (x) { return x.uid === uid; });
    if (updated) openMemoryModal(updated);
  });

  memEditBtn.addEventListener("click", function () {
    if (!modalOpenEntry) return;
    memEditArea.value = modalOpenEntry.text;
    memPassEl.hidden = true;
    memEditArea.hidden = false;
    memEditBtn.hidden = true;
    memSaveEditBtn.hidden = false;
    memEditArea.focus();
  });

  memSaveEditBtn.addEventListener("click", function () {
    if (!modalOpenEntry) return;
    var val = memEditArea.value.trim();
    if (val) {
      state.userEdits[modalOpenEntry.uid] = val;
      saveStoredBookmarks();
      rebuildBookmarkState();
      var updated = state.entries.find(function (x) { return x.uid === modalOpenEntry.uid; });
      if (updated) openMemoryModal(updated);
    }
  });

  memDescendBtn.addEventListener("click", function () {
    if (!modalOpenEntry) return;
    var targetCity = modalOpenEntry.city;
    var chosenEntry = modalOpenEntry;
    memoryModalEl.hidden = true;
    selectCity(targetCity, true);
    setTimeout(function () {
      state.activeWhisperEntry = chosenEntry;
      whisperTextEl.textContent = chosenEntry.text;
      whisperCiteEl.textContent = "《" + chosenEntry.book + "》 · " + chosenEntry.chap;
    }, 320);
  });

  /* Bookmark Import & Book Filter Modal */
  var bookFilterSec = document.getElementById("bookFilterSection");
  var bookListBox = document.getElementById("bookListBox");
  var importSummaryEl = document.getElementById("importSummaryText");
  var fileInputEl = document.getElementById("bookmarkFileInput");

  function renderBookChecklist() {
    bookListBox.textContent = "";
    if (!state.books.length) {
      bookFilterSec.hidden = true;
      return;
    }
    bookFilterSec.hidden = false;
    state.books.forEach(function (b) {
      var label = document.createElement("label");
      label.className = "book-item";
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = !!b.enabled;
      cb.addEventListener("change", function () {
        b.enabled = cb.checked;
        saveStoredBookmarks();
        rebuildBookmarkState();
        importSummaryEl.textContent = "已点亮 " + state.entries.length + " 条书签";
      });
      var titleSpan = document.createElement("span");
      titleSpan.className = "book-item-title";
      titleSpan.textContent = "《" + b.book + "》" + (b.author ? (" · " + b.author) : "");
      var metaSpan = document.createElement("span");
      metaSpan.className = "book-item-meta";
      metaSpan.textContent = b.count + " 条";
      label.appendChild(cb);
      label.appendChild(titleSpan);
      label.appendChild(metaSpan);
      bookListBox.appendChild(label);
    });
    importSummaryEl.textContent = "已点亮 " + state.entries.length + " 条书签";
  }

  function openImportModal() {
    renderBookChecklist();
    importModalEl.hidden = false;
  }

  importBtnEl.addEventListener("click", openImportModal);
  document.getElementById("importCloseBtn").addEventListener("click", function () { importModalEl.hidden = true; });
  importModalEl.addEventListener("click", function (e) { if (e.target === importModalEl) importModalEl.hidden = true; });
  document.getElementById("importDropZone").addEventListener("click", function () { fileInputEl.click(); });
  var reuploadBtnEl = document.getElementById("reuploadBookmarksBtn");
  if (reuploadBtnEl) {
    reuploadBtnEl.addEventListener("click", function () { fileInputEl.click(); });
  }
  document.getElementById("goSkyCityBtn").addEventListener("click", function () {
    importModalEl.hidden = true;
    setTargetAltitude(2);
  });

  /* Whisper card close / restore toggle (persisted locally) */
  var WHISPER_HIDDEN_KEY = "north.whisperHidden.v1";
  var whisperStageEl = document.getElementById("whisperStage");
  var whisperCloseBtnEl = document.getElementById("whisperCloseBtn");
  var whisperReuploadBtnEl = document.getElementById("whisperReuploadBtn");
  var whisperRestoreBtnEl = document.getElementById("whisperRestoreBtn");
  function setWhisperHidden(hidden) {
    if (whisperStageEl) whisperStageEl.hidden = !!hidden;
    if (whisperRestoreBtnEl) whisperRestoreBtnEl.hidden = !hidden;
    try { localStorage.setItem(WHISPER_HIDDEN_KEY, hidden ? "1" : "0"); } catch (e) {}
  }
  try {
    if (localStorage.getItem(WHISPER_HIDDEN_KEY) === "1") setWhisperHidden(true);
  } catch (e) {}
  if (whisperCloseBtnEl) {
    whisperCloseBtnEl.addEventListener("click", function (ev) {
      ev.stopPropagation();
      setWhisperHidden(true);
    });
  }
  if (whisperReuploadBtnEl) {
    whisperReuploadBtnEl.addEventListener("click", function (ev) {
      ev.stopPropagation();
      openImportModal();
    });
  }
  if (whisperRestoreBtnEl) {
    whisperRestoreBtnEl.addEventListener("click", function (ev) {
      ev.stopPropagation();
      setWhisperHidden(false);
    });
  }
  document.getElementById("clearBookmarksBtn").addEventListener("click", function () {
    state.books = [];
    state.rawEntries = [];
    state.entries = [];
    state.userEdits = {};
    state.userStars = {};
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    rebuildBookmarkState();
    renderBookChecklist();
  });

  function ingestMarkdownFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var text = String(reader.result || "");
      var parsed = parseMarkdownBookmarks(text);
      if (!parsed.rawEntries.length) return;
      setWhisperHidden(false);
      state.books = parsed.books;
      state.rawEntries = parsed.rawEntries;
      saveStoredBookmarks();
      rebuildBookmarkState();
      renderBookChecklist();
      soundEngine.playCrystalPing(2);
    };
    reader.readAsText(file, "utf-8");
  }

  fileInputEl.addEventListener("change", function () {
    if (fileInputEl.files && fileInputEl.files[0]) {
      ingestMarkdownFile(fileInputEl.files[0]);
      fileInputEl.value = "";
    }
  });

  /* Full-window drag & drop */
  var dropVeilEl = document.getElementById("dropVeil");
  var dragDepth = 0;
  window.addEventListener("dragenter", function (e) {
    e.preventDefault();
    dragDepth++;
    dropVeilEl.classList.add("is-active");
  });
  window.addEventListener("dragover", function (e) { e.preventDefault(); });
  window.addEventListener("dragleave", function () {
    dragDepth = Math.max(0, dragDepth - 1);
    if (dragDepth === 0) dropVeilEl.classList.remove("is-active");
  });
  window.addEventListener("drop", function (e) {
    e.preventDefault();
    dragDepth = 0;
    dropVeilEl.classList.remove("is-active");
    if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
      ingestMarkdownFile(e.dataTransfer.files[0]);
    }
  });

  /* =====================================================================
     10. MAIN ANIMATION LOOP & 3D BEACON OVERLAY LABELS
     ===================================================================== */
  var altButtons = Array.prototype.slice.call(document.querySelectorAll(".alt-node"));
  var roadLabelsLayerEl = document.getElementById("roadLabelsLayer");
  var walkAnchorsLayerEl = document.getElementById("walkAnchorsLayer");
  var walkStepRingEl = document.getElementById("walkStepRing");
  var walkQuickActBtnEl = document.getElementById("walkQuickActBtn");
  var skySeedBannerEl = document.getElementById("skySeedBanner");
  var roadLabelEls = {};
  var walkPinEls = {};

  function describeAnchorVerb(anchorId, wh) {
    if (anchorId === "rattan_chair") return wh.posture === "rattan_chair" ? "从藤椅起身" : "坐下看天";
    if (anchorId === "tea_lamp") return wh.oilLampLit ? "吹熄风灯" : "点亮风灯";
    if (anchorId === "study_guitar") return wh.posture === "veranda_bench" ? "放下吉他 · 起身" : "拿起吉他 · 弹一首歌";
    if (anchorId === "courtyard_gate") return wh.gateOpen ? "合上院门" : "推开院门";
    if (anchorId === "street_bench") return wh.posture === "street_bench" ? "从长椅起身" : "坐下回望小院";
    if (anchorId === "wall_xiaoai") return "抬头看墙上";
    if (anchorId === "lj_rattan") return wh.posture === "lj_rattan" ? "从藤椅起身" : "坐下俯瞰古城";
    if (anchorId === "lj_stage") return "驻足听歌";
    if (anchorId === "lj_veranda") return "抬头听竹牌";
    if (anchorId === "qd_bench") return wh.posture === "qd_bench" ? "从长椅起身" : "坐下看灯塔";
    if (anchorId === "qd_pier") return "走到栈桥尽头";
    return "互动";
  }

  walkQuickActBtnEl.addEventListener("click", function (ev) {
    ev.stopPropagation();
    if (state.walkHud && state.walkHud.nearest) {
      triggerWalkRitual(state.walkHud.nearest.anchor);
    }
  });

  function syncWalkDomOverlay(wh) {
    state.walkHud = wh;
    if (!walkAnchorsLayerEl) return;
    if (!wh || !wh.active || wh.alpha <= 0.02) {
      walkAnchorsLayerEl.style.opacity = "0";
      walkAnchorsLayerEl.style.pointerEvents = "none";
      whisperStageEl.classList.remove("is-walking");
      walkQuickActBtnEl.hidden = true;
      if (state.activeAnchorId && state.cityId !== "nanjing") {
        state.activeAnchorId = null;
        if (whisperSpotEl) whisperSpotEl.hidden = true;
        if (whisperHeadEl) whisperHeadEl.hidden = true;
      }
      return;
    }

    walkAnchorsLayerEl.style.opacity = wh.alpha.toFixed(3);
    walkAnchorsLayerEl.style.pointerEvents = "none";
    whisperStageEl.classList.toggle("is-walking", !!wh.moving);

    /* Ground click destination ripple ring */
    if (walkStepRingEl) {
      if (wh.targetScreen) {
        var pulse = 0.85 + 0.25 * Math.sin(wh.targetScreen.age * 5.0);
        walkStepRingEl.style.opacity = "0.86";
        walkStepRingEl.style.transform = "translate3d(" + Math.round(wh.targetScreen.x) + "px, " + Math.round(wh.targetScreen.y) + "px, 0) scale(" + pulse.toFixed(2) + ")";
      } else {
        walkStepRingEl.style.opacity = "0";
      }
    }

    /* Auto-surface spatialized bookmark memory when walking up to a new courtyard corner */
    if (wh.nearest && wh.nearest.anchor.id !== state.activeAnchorId) {
      refreshAnchorWhisper(wh.nearest.anchor, false, true);
    }

    if (wh.nearest) {
      var actVerb = describeAnchorVerb(wh.nearest.anchor.id, wh);
      walkQuickActBtnEl.textContent = actVerb + " · E";
      walkQuickActBtnEl.hidden = false;
      if (whisperHeadEl) whisperHeadEl.hidden = false;
    } else {
      walkQuickActBtnEl.hidden = true;
      if (whisperHeadEl && (!whisperSpotEl || whisperSpotEl.hidden)) whisperHeadEl.hidden = true;
    }

    for (var i = 0; i < wh.anchors.length; i++) {
      var item = wh.anchors[i];
      var aid = item.anchor.id;
      var dom = walkPinEls[aid];
      if (!dom) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "walk-anchor-pin";
        var dot = document.createElement("span");
        dot.className = "walk-anchor-dot";
        var titleSpan = document.createElement("span");
        titleSpan.className = "walk-anchor-label";
        var actSpan = document.createElement("span");
        actSpan.className = "walk-anchor-act";
        btn.appendChild(dot);
        btn.appendChild(titleSpan);
        btn.appendChild(actSpan);
        (function (boundId) {
          btn.addEventListener("click", function (ev) {
            ev.stopPropagation();
            if (!state.walkHud) return;
            var found = null;
            for (var k = 0; k < state.walkHud.anchors.length; k++) {
              if (state.walkHud.anchors[k].anchor.id === boundId) { found = state.walkHud.anchors[k]; break; }
            }
            if (!found) return;
            if (found.inReach) {
              triggerWalkRitual(found.anchor);
            } else if (engine3d && engine3d.walkToPoint) {
              /* One-click walk-and-perform: auto-open gate if crossing threshold, stroll over with natural head turn, then execute ritual! */
              if (boundId === "street_bench" && !state.walkHud.outside && !state.walkHud.gateOpen) {
                triggerWalkRitual({ id: "courtyard_gate", title: "郁金香路 17 号 · 小院木门", keywords: "门", fallback: "" });
              }
              var tx = found.anchor.pos[0], tz = found.anchor.pos[2];
              if (boundId === "study_guitar") { tx = 2.45; tz = -3.95; }
              else if (boundId === "rattan_chair") { tx = -1.78; tz = -0.12; }
              else if (boundId === "tea_lamp") { tx = -0.78; tz = 0.25; }
              else if (boundId === "courtyard_gate") { tx = 0.0; tz = state.walkHud.outside ? 8.15 : 6.10; }
              else if (boundId === "street_bench") { tx = 4.65; tz = 12.70; }
              else if (boundId === "wall_xiaoai") { tx = 3.25; tz = 4.65; }
              refreshAnchorWhisper(found.anchor, false, true);
              engine3d.walkToPoint(tx, tz, boundId, function () {
                triggerWalkRitual(found.anchor);
              });
            }
          });
        })(aid);
        walkAnchorsLayerEl.appendChild(btn);
        dom = walkPinEls[aid] = { root: btn, title: titleSpan, act: actSpan };
      }

      var isSelfSeat = (wh.posture === "rattan_chair" && aid === "rattan_chair")
                    || (wh.posture === "veranda_bench" && aid === "study_guitar")
                    || (wh.posture === "street_bench" && aid === "street_bench");
      if (!item.visible || isSelfSeat) {
        if (dom._vis !== false) {
          dom._vis = false;
          dom.root.style.opacity = "0";
          dom.root.style.pointerEvents = "none";
        }
        continue;
      }
      dom._vis = true;

      var isNear = !!(wh.nearest && wh.nearest.anchor.id === aid);
      var distFade = 1.0 - smoothstep(10.0, 16.5, item.dist);
      var opStr = (distFade * (isNear ? 0.96 : 0.76)).toFixed(2);
      if (dom._op !== opStr) {
        dom._op = opStr;
        dom.root.style.opacity = opStr;
      }
      var peStr = distFade > 0.15 ? "auto" : "none";
      if (dom._pe !== peStr) {
        dom._pe = peStr;
        dom.root.style.pointerEvents = peStr;
      }
      /* Zero-reflow DOM diffing: mutate classes & textContent ONLY on state transitions, NEVER read offsetWidth! */
      if (dom._isNear !== isNear) {
        dom._isNear = isNear;
        dom.root.classList.toggle("is-nearest", isNear);
        dom.root.classList.toggle("is-compact", !isNear);
      }
      var shortName = item.anchor.title.split(" · ")[1] || item.anchor.title;
      var actStr = "· " + describeAnchorVerb(aid, wh) + (isNear ? " [E]" : "");
      if (dom._t !== shortName) {
        dom._t = shortName;
        dom.title.textContent = shortName;
      }
      if (dom._a !== actStr) {
        dom._a = actStr;
        dom.act.textContent = actStr;
      }

      var sx = clamp(Math.round(item.x), 24, Math.max(24, W - 96));
      var sy = clamp(Math.round(item.y - 12), 58, Math.max(58, H - 104));
      dom.root.style.transform = "translate3d(" + sx + "px, " + sy + "px, 0) translate(-50%, -50%)";
    }
  }

  CITIES.forEach(function (c) {
    var el = document.createElement("div");
    el.className = "road-node-label";
    var pip = document.createElement("span");
    pip.className = "road-orb-pip";
    var txt = document.createElement("div");
    txt.className = "road-node-text";
    var t1 = document.createElement("span");
    t1.className = "road-node-title";
    var t2 = document.createElement("span");
    t2.className = "road-node-sub";
    txt.appendChild(t1);
    txt.appendChild(t2);
    el.appendChild(pip);
    el.appendChild(txt);
    roadLabelsLayerEl.appendChild(el);
    roadLabelEls[c.id] = { root: el, pip: pip, title: t1, sub: t2 };
  });

  function syncRoadDomLabels(simDate, nodes, surveyAlpha) {
    if (!nodes || !nodes.length || surveyAlpha <= 0.03) {
      roadLabelsLayerEl.style.opacity = "0";
      return;
    }
    roadLabelsLayerEl.style.opacity = surveyAlpha.toFixed(3);
    for (var i = 0; i < nodes.length; i++) {
      var rn = nodes[i];
      var dom = roadLabelEls[rn.city.id];
      if (!dom) continue;
      if (!rn.visible) {
        dom.root.style.opacity = "0";
        continue;
      }
      var cSol = computeSolar(simDate, rn.city.lat, rn.city.lon);
      var cPal = evaluateSkyPalette(cSol, weatherMap[rn.city.id]);
      var memCount = 0;
      for (var m = 0; m < state.entries.length; m++) {
        if (state.entries[m].city === rn.city.id) memCount++;
      }
      dom.root.style.opacity = "1";
      dom.root.classList.toggle("is-current", rn.city.id === state.cityId);
      dom.root.classList.toggle("is-hovered", !!(state.hoveredRoadCity && state.hoveredRoadCity.city.id === rn.city.id));
      dom.pip.style.background = "linear-gradient(180deg, " + rgbStr(cPal.zenith) + " 0%, " + rgbStr(cPal.glow) + " 100%)";
      dom.title.textContent = rn.city.name + " · " + cPal.phase;
      var spotShort = rn.city.spot.split(" · ")[1] || rn.city.spot;
      dom.sub.textContent = memCount > 0 ? (spotShort + " · " + memCount + " 盏") : spotShort;

      /* Offset crowded Jiangnan trio cleanly in 3D screen projection & guarantee clearance from right altitude rail */
      var ox = 10, oy = -34;
      if (rn.city.id === "nanjing") { ox = -184; oy = -42; }
      else if (rn.city.id === "suzhou") { ox = 16; oy = -52; }
      else if (rn.city.id === "xitang") { ox = 16; oy = 10; }
      else if (rn.city.id === "xuzhou") { ox = -142; oy = -38; }
      else if (rn.city.id === "qingdao") { ox = -146; oy = -38; }
      var badgeW = dom.root.offsetWidth || 176;
      var railReserve = W <= 760 ? 52 : 134;
      var safeX = clamp(Math.round(rn.x + ox), 14, Math.max(14, W - badgeW - railReserve));
      var safeY = clamp(Math.round(rn.y + oy), 66, Math.max(66, H - 82));
      dom._safeX = safeX;
      dom._safeY = safeY;
      dom._badgeW = badgeW;
      dom.root.style.transform = "translate3d(" + safeX + "px, " + safeY + "px, 0)";
    }
    /* Explicit anti-overlap guard for Nanjing & Suzhou badges */
    var njDom = roadLabelEls.nanjing, szDom = roadLabelEls.suzhou;
    if (njDom && szDom && njDom._safeX !== undefined && szDom._safeX !== undefined) {
      if (Math.abs(njDom._safeY - szDom._safeY) < 40 && (njDom._safeX + njDom._badgeW + 10 > szDom._safeX)) {
        njDom._safeX = Math.max(14, szDom._safeX - njDom._badgeW - 10);
        njDom.root.style.transform = "translate3d(" + njDom._safeX + "px, " + njDom._safeY + "px, 0)";
      }
    }
  }

  var lastLoopMs = 0;
  function renderLoop(nowMs) {
    requestAnimationFrame(renderLoop);
    var dtSec = lastLoopMs ? Math.min(0.05, Math.max(0.001, (nowMs - lastLoopMs) * 0.001)) : 0.016;
    lastLoopMs = nowMs;
    var timeSec = nowMs * 0.001;

    /* Smooth spring-like damping toward targetH, style dreamMix & weather mood (~1s gentle transition) */
    var diff = state.targetH - state.h;
    state.h += Math.abs(diff) < 0.0005 ? diff : diff * 0.088;
    var targetDream = state.styleMode === "dream" ? 1 : 0;
    var dDiff = targetDream - state.dreamMix;
    state.dreamMix += Math.abs(dDiff) < 0.001 ? dDiff : dDiff * (prefersReducedMotion ? 1.0 : 0.095);

    var moodT = getMoodTargets(state.moodMode, state.cityId);
    var moodRate = prefersReducedMotion ? 1.0 : (1 - Math.exp(-dtSec * 2.4));
    state.rainMix += Math.abs(moodT.rain - state.rainMix) < 0.001 ? (moodT.rain - state.rainMix) : (moodT.rain - state.rainMix) * moodRate;
    state.snowMix += Math.abs(moodT.snow - state.snowMix) < 0.001 ? (moodT.snow - state.snowMix) : (moodT.snow - state.snowMix) * moodRate;
    state.windMix += Math.abs(moodT.wind - state.windMix) < 0.001 ? (moodT.wind - state.windMix) : (moodT.wind - state.windMix) * moodRate;

    var simDate = currentSimDate();
    var city = CITY_MAP[state.cityId] || CITIES[0];
    var solar = computeSolar(simDate, city.lat, city.lon);
    var moodEnv = { rain: state.rainMix, snow: state.snowMix, wind: state.windMix };
    var pal = evaluateSkyPalette(solar, weatherMap[city.id], state.dreamMix, moodEnv);

    /* Organic plateau wind gust (coprime harmonic sum + traveling gust wave envelope in wind mood) */
    var baseGust = prefersReducedMotion ? 0.2 : clamp(
      0.32 + 0.28 * Math.sin(timeSec * 0.41) + 0.22 * Math.sin(timeSec * 0.97 + 1.3) + 0.18 * Math.sin(timeSec * 1.73 + 2.6),
      0, 1
    );
    var windWave = prefersReducedMotion ? 0.45 : (0.5 + 0.5 * Math.sin(timeSec * 0.62) * Math.cos(timeSec * 0.29 + 0.7));
    var gust = clamp(baseGust * (1 - state.snowMix * 0.55) + state.windMix * (0.34 + 0.44 * windWave), 0, 1);

    if (engine3d) {
      var res3d = engine3d.renderFrame({
        timeSec: timeSec,
        width: W,
        height: H,
        dpr: DPR,
        altitudeH: state.h,
        dwellRatio: clamp(state.rawScroll / 0.22, 0, 1),
        pointerX: state.pointerX,
        pointerY: state.pointerY,
        city: city,
        solar: solar,
        astro: { utcMin: solar.utcMin, eqTime: solar.eqTime, decl: solar.decl },
        palette: pal,
        dreamMode: state.dreamMix,
        rain: state.rainMix,
        snow: state.snowMix,
        wind: state.windMix,
        cinemaMode: !IS_WALK_MODE,
        gust: gust,
        reducedMotion: prefersReducedMotion,
        crystals: state.crystals,
        hoveredCrystal: state.hoveredCrystal,
        matchFilter: doesCrystalMatchFilter,
        onBambooClack: function (vel) { soundEngine.playBambooClack(vel); },
        onFootstep: function (surf, vel) { soundEngine.playFootstep(surf, vel); },
        onGateCreak: function () { soundEngine.playGateCreak(); },
        onGuitarSong: function (play) {
          if (play) {
            soundEngine.playFolkSong(true);
            soundBtnEl.setAttribute("aria-pressed", "true");
            soundBtnEl.textContent = "声音 · 开";
          } else {
            soundEngine.stopFolkSong();
          }
        }
      });
      state.roadScreenNodes = res3d.roadScreenNodes || [];
      syncRoadDomLabels(simDate, state.roadScreenNodes, res3d.surveyAlpha);
      syncWalkDomOverlay(res3d.walkHud || null);
      if (!IS_WALK_MODE) syncCinemaUi(res3d.cinemaHud || null);
    } else if (ctx) {
      syncRoadDomLabels(simDate, null, 0);
      syncWalkDomOverlay(null);
      /* 2D Canvas graceful fallback when WebGL2 is disabled */
      var highMix = smoothstep(0.65, 1.85, state.h);
      var zTop = lerpRgb(pal.zenith, [7, 12, 26], highMix * 0.85);
      var mMid = lerpRgb(pal.mid, [15, 25, 48], highMix * 0.80);
      var hBot = lerpRgb(pal.horizon, [26, 40, 70], highMix * 0.78);

      var skyGrad = ctx.createLinearGradient(0, 0, 0, H);
      skyGrad.addColorStop(0, rgbStr(zTop));
      skyGrad.addColorStop(0.54, rgbStr(mMid));
      skyGrad.addColorStop(1, rgbStr(hBot));
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, W, H);

      var sunAzU = clamp(0.15 + ((solar.trueSolarMin - 360) / 720) * 0.70, 0.12, 0.88);
      var glowAlpha = (1 - highMix * 0.7) * (0.28 + smoothstep(-8, 6, solar.alt) * 0.34);
      var sunGlow = ctx.createRadialGradient(W * sunAzU, H * 0.56, 10, W * sunAzU, H * 0.56, Math.max(W, H) * 0.62);
      sunGlow.addColorStop(0, rgbStr(pal.glow, glowAlpha));
      sunGlow.addColorStop(1, rgbStr(pal.glow, 0));
      ctx.fillStyle = sunGlow;
      ctx.fillRect(0, 0, W, H);

      var groundAlpha = 1 - smoothstep(0.32, 0.92, state.h);
      if (groundAlpha > 0.005) {
        var dwellTilt = clamp(state.rawScroll / 0.22, 0, 1) * 14;
        var sinkY = dwellTilt + smoothstep(0.0, 0.95, state.h) * H * 0.36;
        var eavesLiftY = smoothstep(0.02, 0.72, state.h) * H * 0.26;
        if (city.id === "lijiang") drawLijiangSanctuary(pal, solar, timeSec, groundAlpha, sinkY, eavesLiftY, gust);
        else drawOtherCityHorizon(city.id, pal, solar, timeSec, groundAlpha, sinkY);
        drawPrecipitation(city.id, pal, groundAlpha, timeSec);
      }

      var roadAlpha = smoothstep(0.38, 0.82, state.h) * (1 - smoothstep(1.18, 1.62, state.h));
      drawLiteraryRoadLayer(simDate, roadAlpha, (1 - state.h) * H * 0.22, timeSec);
      var skyCityAlpha = smoothstep(1.12, 1.68, state.h);
      drawSkyCityLayer(pal, skyCityAlpha, (2.0 - state.h) * H * 0.24, timeSec);
    }

    /* Sync HUD visibility & altitude indicator */
    whisperStageEl.classList.toggle("is-hidden", state.h > 0.36);
    skyFilterWrapEl.classList.toggle("is-hidden", state.h < 1.52);
    skySeedBannerEl.classList.toggle("is-hidden", state.h < 1.52 || state.entries.length > 0);

    var activeBand = state.h < 0.55 ? "0" : (state.h < 1.45 ? "1" : "2");
    for (var ab = 0; ab < altButtons.length; ab++) {
      altButtons[ab].classList.toggle("is-active", altButtons[ab].dataset.alt === activeBand);
    }

    var shouldUseDay = pal.isDaylight && state.h < 1.28;
    if (shouldUseDay !== (document.documentElement.getAttribute("data-daylight") === "true")) {
      if (shouldUseDay) document.documentElement.setAttribute("data-daylight", "true");
      else document.documentElement.removeAttribute("data-daylight");
    }

    soundEngine.updateFrame(state.h, gust, solar.alt, moodEnv);
    updateHudLabels(false);
  }

  /* Expose lightweight diagnostic handle for verification & visual inspection */
  window.northApp = {
    get state() { return state; },
    get has3D() { return !!engine3d; },
    get engine3d() { return engine3d; },
    setAltitude: setTargetAltitude,
    selectCity: selectCity,
    setStyle: setStyleMode,
    setMood: setMoodMode,
    triggerRitual: function (id) {
      if (!state.walkHud) return;
      for (var i = 0; i < state.walkHud.anchors.length; i++) {
        if (state.walkHud.anchors[i].anchor.id === id) {
          triggerWalkRitual(state.walkHud.anchors[i].anchor);
          return true;
        }
      }
      return false;
    },
    parseBookmarks: function (mdText) {
      var parsed = parseMarkdownBookmarks(mdText);
      if (parsed.rawEntries.length) {
        state.books = parsed.books;
        state.rawEntries = parsed.rawEntries;
        rebuildBookmarkState();
      }
      return state.entries.length;
    }
  };

  /* Initialize */
  rebuildCrystalPositions();
  loadStoredBookmarks();
  selectCity(state.cityId, false);
  fetchOptionalWeather();
  requestAnimationFrame(renderLoop);
})();
