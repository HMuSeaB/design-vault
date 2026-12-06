/* ==========================================================================
   learn.js — 「原理」页：8 個機制，demo 與展示代碼是同一份
   ========================================================================== */
(function () {
  "use strict";

  const CAT_PATH =
    '<path pathLength="1" d="M78 56 C66 84 58 112 60 134 C62 156 78 160 92 144 C104 130 110 98 112 66' +
    '       C112 112 112 148 108 172 C102 198 74 202 66 182 C59 165 76 157 94 162"/>' +
    '<path pathLength="1" d="M126 74 C124 100 124 128 132 142 C140 154 158 150 164 132 C170 114 168 88 168 72' +
    '       C166 96 168 122 176 134 C182 143 190 140 196 130 C202 120 204 100 204 80"/>' +
    '<path pathLength="1" d="M222 82 C222 104 222 124 224 140"/>';

  const CH = [
    {
      no: "01",
      title: "逐字上滾",
      en: "LETTER ROLL",
      lead: "每個字包兩層：外層 overflow:hidden，內層 translateY(120%)。進場時內層回到 0，用 --i 做錯位。",
      html: '<div class="roll is-in">' +
        "MOTION".split("").map(function (c, i) {
          return '<span class="ch"><span style="--i:' + i + '">' + c + "</span></span>";
        }).join("") +
        "</div>",
      css: `
.c1 .roll{
  display:flex;
  justify-content:center;
  gap:.1em;
  font-size:26px;
  font-weight:300;
  letter-spacing:.16em;
  color:#333;
}
.c1 .ch{
  display:inline-block;
  overflow:hidden;      /* 只露出「窗口」那一行 */
  line-height:1.3;
}
.c1 .ch > span{
  display:inline-block;
  transform:translateY(120%);   /* 先落到窗口下方 */
  transition:transform .9s cubic-bezier(.91, 0, .24, 1);
  transition-delay:calc(var(--i) * 50ms);   /* 逐字錯位 */
}
.c1 .roll.is-in .ch > span{transform:none;}
`,
      js: `
/* 進到視野就加 is-in；disconnect 避免重複觸發 */
const io = new IntersectionObserver(function (entries) {
  entries.forEach(function (e) {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    io.unobserve(e.target);
  });
}, { rootMargin: '0px 0px -12% 0px' });

io.observe(document.querySelector('.c1 .roll'));
`,
      note: [
        "為什麼是 120% 而不是 100%：行高（line-height 1.3）大於字身，100% 會在頂端露出一條筆畫。多留 20% 就乾淨了。",
        "數值是從原站 CSSOM 解出來的：0.9s、每字 +50ms、`cubic-bezier(.91, 0, ·, 1)`（前段幾乎不動、末段快速收尾）。",
        "只動 `transform`，不碰 top/height，所以不會觸發 layout。"
      ]
    },

    {
      no: "02",
      title: "描邊疊字",
      en: "GHOST ECHO",
      lead: "同一句話放兩層：底層放大、鏤空描邊、往上錯開；上層是正常的實心標題。",
      html: '<div class="stack"><span class="ghost">WEB SITE</span><h3 class="front">WEB SITE</h3></div>',
      css: `
.c2 .stack{
  position:relative;
  display:grid;
  place-items:center;
  width:100%;
  height:96px;
}
.c2 .ghost{
  position:absolute;             /* 不佔位，所以不會推開標題 */
  font-size:46px;
  font-weight:300;
  letter-spacing:.16em;
  color:transparent;             /* 只要描邊 */
  -webkit-text-stroke:1px rgba(51,51,51,.22);
  transform:translateY(-30px);   /* 往上錯開，只留下半截 */
  white-space:nowrap;
}
.c2 .front{
  position:relative;
  font-size:20px;
  font-weight:300;
  letter-spacing:.4em;           /* 日式標題的空氣感 */
  padding-left:.4em;             /* 補掉最後一個字右側多出的字距 */
  color:#333;
}
`,
      js: "",
      note: [
        "`letter-spacing` 會在每個字右邊加空隙，最後一個字也不例外 → 整體看起來偏左。`padding-left` 等於字距就置中了。",
        "描邊透明度 0.22、粗細 1px 是上限；再重就會跟標題搶注意力。",
        "虛影用 `translateY` 而不是 `margin-top`：絕對定位 + transform 不影響佈局。"
      ]
    },

    {
      no: "03",
      title: "手寫簽名",
      en: "STROKE DRAW",
      lead: "用 `pathLength=\"1\"` 把路徑長度歸一化，`stroke-dasharray:1` 配 `stroke-dashoffset:1→0` 就有筆順感。",
      html: '<svg viewBox="0 0 430 206"><g class="drawing">' + CAT_PATH + "</g></svg>",
      css: `
.c3 svg{width:230px;overflow:visible;color:#333;}
.c3 path{
  fill:none;
  stroke:currentColor;
  stroke-width:7;
  stroke-linecap:round;
  stroke-linejoin:round;
  stroke-dasharray:1;      /* 虛線：實 1 空 1（整條長度為 1） */
  stroke-dashoffset:1;     /* 整條先推出去 → 看不見 */
}
.c3 .drawing path{animation:learnDraw 1.5s cubic-bezier(0, 0, .28, 1) forwards;}
.c3 .drawing path:nth-child(2){animation-delay:.9s;animation-duration:.6s;}
.c3 .drawing path:nth-child(3){animation-delay:1.2s;animation-duration:.3s;}
@keyframes learnDraw{to{stroke-dashoffset:0;}}
`,
      js: "",
      note: [
        "不量長度也能畫：`pathLength=\"1\"` 把任意路徑的「總長」定義成 1，之後 dasharray / dashoffset 都在 0～1 之間算。",
        "多段筆畫用 `nth-child` 排延遲，模擬「一筆一筆寫」的節奏；每段用 `forwards` 停在完成狀態。",
        "`stroke-linecap:round` + `stroke-linejoin:round` 是手寫感的關鍵，方頭會像製圖。",
        "主頁的簽名是同一組筆畫畫兩遍：橙色那層提早 90ms（`--lag:-.09s`），深色壓在上面。寫的瞬間邊緣會露出一小段暖色＝筆尖拖尾，寫完就只剩深色。"
      ]
    },

    {
      no: "04",
      title: "滾動揭示",
      en: "SCROLL REVEAL",
      lead: "進場前 opacity:0 + translateY，進場後歸零；延遲用 `--i` 做瀑布錯位。",
      html: '<div class="grid is-in">' +
        Array.from({ length: 9 }, function (_, i) {
          return '<span class="box" style="--i:' + i + '"></span>';
        }).join("") +
        "</div>",
      css: `
.c4 .grid{
  display:grid;
  grid-template-columns:repeat(3, 1fr);
  gap:8px;
  width:100%;
}
.c4 .box{
  aspect-ratio:1;
  border-radius:8px;
  background:#3a3a3a;
  opacity:0;
  transform:translateY(14px);
  transition:opacity .6s cubic-bezier(0, 0, .28, 1),
             transform .6s cubic-bezier(0, 0, .28, 1);
  transition-delay:calc(var(--i) * 70ms);
}
.c4 .grid.is-in .box{opacity:1;transform:none;}
`,
      js: `
const io = new IntersectionObserver(function (entries) {
  entries.forEach(function (e) {
    if (!e.isIntersecting) return;
    e.target.classList.add('is-in');
    io.unobserve(e.target);
  });
}, {
  rootMargin: '0px 0px -12% 0px',   // 真正進入視野 12% 才觸發
  threshold: 0.12
});
io.observe(document.querySelector('.c4 .grid'));
`,
      note: [
        "`rootMargin` 負值＝把觀察框往內縮，避免元素剛碰到螢幕邊就開始動。",
        "卡片多時要 `--i % 6`：不然第 20 張要等 20×55ms，使用者早滑過去了。",
        "記得 `unobserve`，否則每次滾動都會重跑，反而更耗效能。"
      ]
    },

    {
      no: "05",
      title: "懸停放大",
      en: "HOVER ZOOM",
      lead: "只放大裡面的圖層，容器 overflow:hidden 裁掉多出來的部分；底部再壓一層漸層字幕。",
      html: '<div class="mini"><span class="shot"></span><span class="cap">だにまる</span></div>',
      css: `
.c5 .mini{
  position:relative;
  width:100%;
  aspect-ratio:16 / 9;
  border-radius:12px;
  overflow:hidden;     /* 裁掉 scale 出來的部分 */
  background:#dfe4ea;
}
.c5 .shot{
  position:absolute;
  inset:0;
  background:linear-gradient(120deg, #9ab6e8, #7fc7c4 55%, #f2c46f);
  transform:scale(1.01);      /* 先預留 1% 避免邊緣露出白線 */
  transition:transform .55s cubic-bezier(0, .15, .25, .99);
}
.c5 .mini:hover .shot{transform:scale(1.06);}
.c5 .cap{
  position:absolute;
  left:0;right:0;bottom:0;
  height:60%;
  display:flex;
  align-items:flex-end;
  padding:10px 12px;
  color:#fff;
  font-size:11px;
  background:linear-gradient(to top, rgba(0,0,0,.6), rgba(0,0,0,0));
}
`,
      js: "",
      note: [
        "放大 1.06 就夠；超過 1.1 在低解析圖片上會明顯糊。",
        "容器初始 `scale(1.01)`：避免瀏覽器在非整數像素下裁切邊緣出現 1px 白線。",
        "字幕用 60% 高的線性漸層，比整張壓暗更透氣，也不會影響點擊。"
      ]
    },

    {
      no: "06",
      title: "無縫跑馬燈",
      en: "SEAMLESS MARQUEE",
      lead: "把同一段內容複製一份，整條往左推 50%（剛好是一份的寬度），接縫就看不出來。",
      html: '<div class="win"><div class="track">' +
        '<span class="chip">LOADING</span><span class="chip">ありがとう</span><span class="chip">LOADAD</span>' +
        '<span class="chip">LOADING</span><span class="chip">ありがとう</span><span class="chip">LOADAD</span>' +
        "</div></div>",
      css: `
.c6 .win{
  width:100%;
  overflow:hidden;
  -webkit-mask:linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
  mask:linear-gradient(90deg, transparent, #000 12%, #000 88%, transparent);
}
.c6 .track{
  display:flex;
  gap:10px;
  width:max-content;      /* 讓內容自己決定寬度 */
  animation:learnMarquee 7s linear infinite;
}
.c6 .win:hover .track{animation-play-state:paused;}
@keyframes learnMarquee{to{transform:translateX(-50%);}}
`,
      js: "",
      note: [
        "內容要「整份複製」，且兩份之間不能有額外間距，否則 -50% 對不齊。",
        "`width:max-content` 是必須的，flex 預設會把子元素壓縮。",
        "`linear` 是關鍵：其他 easing 會在接縫處頓一下。滑鼠移上去 `paused` 就能停住讀。"
      ]
    },

    {
      no: "07",
      title: "彈性按壓",
      en: "SQUASH & STRETCH",
      lead: "厚底靠兩層 box-shadow 疊出來；按下去把 Y 位移吃掉、同時橫向拉寬、縱向壓扁。",
      html: '<button class="btn">ぷにっと</button>',
      css: `
.c7 .btn{
  padding:15px 26px;
  border-radius:999px;
  background:#333;
  color:#fff;
  font-size:13px;
  /* 第一層是「厚度」，第二層是投影 */
  box-shadow:0 6px 0 #17171a, 0 14px 20px rgba(0,0,0,.16);
  transform:translateY(0);
  transition:transform .18s cubic-bezier(.34, 1.56, .64, 1),
             box-shadow .18s cubic-bezier(.34, 1.56, .64, 1);
}
.c7 .btn:hover{
  transform:translateY(-2px);
  box-shadow:0 8px 0 #17171a, 0 18px 24px rgba(0,0,0,.18);
}
.c7 .btn:active{
  transform:translateY(6px) scale(1.06, .88);   /* 往下沉 + 壓扁 */
  box-shadow:0 0 0 #17171a, 0 2px 6px rgba(0,0,0,.22);  /* 厚度消失 */
}
`,
      js: "",
      note: [
        "`cubic-bezier(.34, 1.56, .64, 1)` 的第二個值 > 1，代表會「超過終點再回彈」，這就是 Q 彈感的來源。",
        "厚度用 solid shadow 而不是 border：border 會改變盒子尺寸，shadow 不會。",
        "壓扁時橫向要 `>1`（1.06）縱向 `<1`（.88）——面積守恆的錯覺，看起來才像橡膠。"
      ]
    },

    {
      no: "08",
      title: "點擊波紋",
      en: "RIPPLE MATH",
      lead: "波紋是絕對定位在按鈕裡的圓，位置＝點擊座標減掉按鈕左上角，半徑取長邊兩倍才蓋得滿。",
      html: '<button class="btn">ぽちゃん</button>',
      css: `
.c8 .btn{
  position:relative;     /* 讓 .ink 以按鈕為座標系 */
  overflow:hidden;       /* 把出界的圓裁掉 */
  padding:15px 28px;
  border-radius:999px;
  background:#333;
  color:#fff;
  font-size:13px;
}
.c8 .ink{
  position:absolute;
  border-radius:50%;
  background:rgba(255,255,255,.42);
  transform:translate(-50%, -50%) scale(0);   /* 圓心對齊座標點 */
  pointer-events:none;
  animation:learnInk .6s cubic-bezier(0, .15, .25, .99) forwards;
}
@keyframes learnInk{
  to{transform:translate(-50%, -50%) scale(1);opacity:0;}
}
`,
      js: `
const btn = document.querySelector('.c8 .btn');

btn.addEventListener('pointerdown', function (e) {
  const r = btn.getBoundingClientRect();       // 按鈕在視窗中的位置
  const size = Math.max(r.width, r.height) * 2.2;  // 直徑要夠大

  const ink = document.createElement('span');
  ink.className = 'ink';
  ink.style.width = ink.style.height = size + 'px';
  /* 關鍵：換成按鈕內部座標 */
  ink.style.left = (e.clientX - r.left) + 'px';
  ink.style.top  = (e.clientY - r.top) + 'px';

  btn.appendChild(ink);
  ink.addEventListener('animationend', function () { ink.remove(); });
});
`,
      note: [
        "不用 `offsetX`：那是相對「實際觸發元素」的座標，點到按鈕裡的文字就會偏。`getBoundingClientRect()` 最穩。",
        "半徑 = `max(寬, 高) × 2.2`：從任意角落出發都要蓋滿，直徑至少是對角線。",
        "動畫結束就 `remove()`，不然連點十次會疊十個節點。`pointer-events:none` 讓圓不擋後續點擊。"
      ]
    }
  ];

  function codeOf(ch) {
    const parts = ["<!-- HTML -->\n" + ch.html, "/* CSS */\n" + ch.css.trim()];
    if (ch.js.trim()) parts.push("// JS\n" + ch.js.trim());
    return parts.join("\n\n");
  }

  function build() {
    const root = document.querySelector(".chapters");
    if (!root) return;

    CH.forEach(function (ch, index) {
      const scoped = "c" + (index + 1);
      const style = document.createElement("style");
      style.textContent = ch.css;
      document.head.appendChild(style);

      const card = document.createElement("article");
      card.className = "chapter " + scoped;
      card.id = "ch-" + ch.no;

      card.innerHTML =
        '<header class="ch-head">' +
        '<span class="ch-no">' + ch.no + "</span>" +
        "<div>" +
        '<h2 class="ch-title">' + ch.title + "<small>" + ch.lead + "</small></h2>" +
        "</div>" +
        '<span class="ch-tag">' + ch.en + "</span>" +
        "</header>" +
        '<div class="ch-body">' +
        '<div class="ch-demo"><div class="stage">' + ch.html + "</div></div>" +
        '<div class="ch-code"><pre></pre></div>' +
        "</div>" +
        '<div class="ch-note"><b>パラメータの理由</b>' +
        ch.note.map(function (t) { return "<p>" + t + "</p>"; }).join("") +
        "</div>";

      card.querySelector("pre").textContent = codeOf(ch);

      /* 複製 */
      const copy = document.createElement("button");
      copy.className = "ch-copy";
      copy.type = "button";
      copy.textContent = "コピー";
      copy.addEventListener("click", function () {
        if (navigator.clipboard) navigator.clipboard.writeText(codeOf(ch));
        copy.textContent = "コピー済";
        setTimeout(function () { copy.textContent = "コピー"; }, 1200);
      });
      card.querySelector(".ch-code").appendChild(copy);

      /* 重播按鈕（只對有 is-in 這類狀態的章節有意義） */
      if (index === 0 || index === 3) {
        const replay = document.createElement("button");
        replay.className = "replay";
        replay.type = "button";
        replay.textContent = "もう一度";
        replay.addEventListener("click", function () {
          const target = card.querySelector(index === 0 ? ".roll" : ".grid");
          target.classList.remove("is-in");
          void target.offsetWidth;
          target.classList.add("is-in");
        });
        card.querySelector(".ch-demo").appendChild(replay);
      }

      root.appendChild(card);

      /* 演示自跑 */
      if (ch.js.trim()) {
        try {
          new Function(ch.js)(card);
        } catch (err) {
          console.warn("chapter demo failed", ch.no, err);
        }
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
