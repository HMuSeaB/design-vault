/* ==========================================================================
   buttons.js — 「ボタン図鑑」数据 + 渲染
   每个 demo 的 html / css / jsSrc 就是真实运行的那一份代码，
   原样输出到「コード」面板里，可以直接复制走。
   ========================================================================== */
(function () {
  "use strict";

  /* ---------------------------------------------------------------- demos */
  const DEMOS = [
    /* 01 ------------------------------------------------------------- jelly */
    {
      key: "jelly",
      name: "ぷにっと押し込み",
      tag: "SQUASH & STRETCH",
      cat: "click",
      note: "3D 的厚底 + 压缩回弹",
      html: '<button class="btn">ぷにっと<em class="dot"></em></button>',
      css: `
.b-jelly .btn{
  display:inline-flex;
  align-items:center;
  gap:10px;
  padding:15px 28px;
  border-radius:999px;
  background:#333;
  color:#fff;
  letter-spacing:.06em;
  box-shadow:0 6px 0 #17171a, 0 14px 22px rgba(0,0,0,.18);
  transform:translateY(0);
  transition:transform .18s cubic-bezier(.34,1.56,.64,1),
             box-shadow .18s cubic-bezier(.34,1.56,.64,1);
}
.b-jelly .btn:hover{
  transform:translateY(-2px);
  box-shadow:0 8px 0 #17171a, 0 18px 26px rgba(0,0,0,.2);
}
.b-jelly .btn:active{
  transform:translateY(6px) scale(1.06, .88);
  box-shadow:0 0 0 #17171a, 0 2px 6px rgba(0,0,0,.25);
}
.b-jelly .dot{
  width:8px;
  height:8px;
  border-radius:50%;
  background:#ffcf3f;
  transition:transform .18s;
}
.b-jelly .btn:active .dot{transform:scale(1.9, .6);}
`,
      jsSrc: ""
    },

    /* 02 ---------------------------------------------------------- magnetic */
    {
      key: "magnetic",
      name: "吸い寄せられる",
      tag: "MAGNETIC",
      cat: "hover",
      note: "光标越近，按钮越靠过去",
      html: '<button class="btn"><span>ちかづいて</span></button>',
      css: `
.b-magnetic .stage-inner{
  padding:34px 60px;
}
.b-magnetic .btn{
  padding:15px 30px;
  border-radius:999px;
  background:#fff;
  color:#333;
  box-shadow:0 2px 10px rgba(0,0,0,.09);
  transition:transform .28s cubic-bezier(.2,.8,.2,1),
             box-shadow .28s;
}
.b-magnetic .btn span{
  display:inline-block;
  transition:transform .28s cubic-bezier(.2,.8,.2,1);
}
.b-magnetic .btn:hover{
  box-shadow:0 8px 22px rgba(0,0,0,.14);
}
`,
      jsSrc: `
var btn = root.querySelector('.btn');
var label = btn.querySelector('span');
var wrap = root.querySelector('.stage-inner');

wrap.addEventListener('pointermove', function(e){
  var r = btn.getBoundingClientRect();
  var dx = e.clientX - (r.left + r.width / 2);
  var dy = e.clientY - (r.top + r.height / 2);
  btn.style.transform = 'translate(' + dx * 0.32 + 'px,' + dy * 0.42 + 'px)';
  label.style.transform = 'translate(' + dx * 0.12 + 'px,' + dy * 0.16 + 'px)';
});
wrap.addEventListener('pointerleave', function(){
  btn.style.transform = '';
  label.style.transform = '';
});
`
    },

    /* 03 ----------------------------------------------------------- sticker */
    {
      key: "sticker",
      name: "ステッカーを貼る",
      tag: "STICKER PEEL",
      cat: "hover",
      note: "每次悬停都像重新贴一次",
      html: '<button class="btn">ぺたっ</button>',
      css: `
.b-sticker .btn{
  padding:17px 30px;
  border-radius:14px;
  background:#fff;
  color:#333;
  transform:rotate(-4deg);
  box-shadow:0 8px 0 #e7e2d9, 0 14px 20px rgba(0,0,0,.08);
  transition:transform .25s cubic-bezier(.34,1.56,.64,1),
             box-shadow .25s,
             border-radius .25s;
}
.b-sticker .btn:hover{
  transform:rotate(3deg) translateY(-6px);
  border-radius:22px;
  box-shadow:0 14px 0 #e7e2d9, 0 22px 30px rgba(0,0,0,.12);
}
.b-sticker .btn:active{
  transform:rotate(0) translateY(4px);
  border-radius:18px;
  box-shadow:0 2px 0 #e7e2d9, 0 4px 8px rgba(0,0,0,.1);
}
`,
      jsSrc: ""
    },

    /* 04 ------------------------------------------------------------ ripple */
    {
      key: "ripple",
      name: "波紋がひろがる",
      tag: "RIPPLE",
      cat: "click",
      note: "从按下的那一点扩散出去",
      html: '<button class="btn">ぽちゃん</button>',
      css: `
.b-ripple .btn{
  position:relative;
  overflow:hidden;
  padding:15px 30px;
  border-radius:999px;
  background:#333;
  color:#fff;
  letter-spacing:.08em;
}
.b-ripple .ripple{
  position:absolute;
  border-radius:50%;
  background:rgba(255,255,255,.45);
  transform:translate(-50%, -50%) scale(0);
  pointer-events:none;
  animation:rippleOut .62s cubic-bezier(0,.15,.25,.99) forwards;
}
@keyframes rippleOut{
  to{
    transform:translate(-50%, -50%) scale(1);
    opacity:0;
  }
}
`,
      jsSrc: `
var btn = root.querySelector('.btn');

btn.addEventListener('pointerdown', function(e){
  var r = btn.getBoundingClientRect();
  var size = Math.max(r.width, r.height) * 2.2;
  var ink = document.createElement('span');
  ink.className = 'ripple';
  ink.style.width = size + 'px';
  ink.style.height = size + 'px';
  ink.style.left = (e.clientX - r.left) + 'px';
  ink.style.top = (e.clientY - r.top) + 'px';
  btn.appendChild(ink);
  ink.addEventListener('animationend', function(){ ink.remove(); });
});
`
    },

    /* 05 ------------------------------------------------------------ wiggle */
    {
      key: "wiggle",
      name: "ぷるぷる震える",
      tag: "WIGGLE",
      cat: "hover",
      note: "悬停时小幅摇摆，像撒娇",
      html: '<button class="btn">ゆれてる</button>',
      css: `
.b-wiggle .btn{
  padding:15px 28px;
  border-radius:999px;
  background:#fff4dc;
  color:#8a5a00;
  box-shadow:0 3px 0 #f0dcae;
}
.b-wiggle .btn:hover{
  animation:wig .5s ease-in-out;
}
.b-wiggle .btn:active{
  transform:translateY(3px);
  box-shadow:0 0 0 #f0dcae;
}
@keyframes wig{
  0%,100%{transform:rotate(0);}
  25%{transform:rotate(-5deg) translateY(-2px);}
  75%{transform:rotate(5deg) translateY(-2px);}
}
`,
      jsSrc: ""
    },

    /* 06 --------------------------------------------------------------- pop */
    {
      key: "pop",
      name: "はじけて飛び出す",
      tag: "PARTICLE BURST",
      cat: "click",
      note: "点一下就撒出一把小素材",
      html: '<button class="btn">はじける</button>',
      css: `
.b-pop .btn{
  position:relative;
  padding:15px 28px;
  border-radius:999px;
  background:#ffd9e6;
  color:#8a2b52;
  box-shadow:0 4px 0 #f3b8cd;
  transition:transform .12s, box-shadow .12s;
}
.b-pop .btn:active{
  transform:translateY(3px) scale(.97);
  box-shadow:0 1px 0 #f3b8cd;
}
.b-pop .bit{
  position:absolute;
  left:50%;
  top:50%;
  font-size:15px;
  pointer-events:none;
  animation:bitFly .72s cubic-bezier(.2,.8,.2,1) forwards;
}
@keyframes bitFly{
  to{
    transform:translate(calc(-50% + var(--x)), calc(-50% + var(--y)))
              scale(.3) rotate(var(--r));
    opacity:0;
  }
}
`,
      jsSrc: `
var btn = root.querySelector('.btn');
var bits = ['✨','💖','🎉','⭐','🍬','💫'];

btn.addEventListener('click', function(){
  for (var i = 0; i < 9; i++){
    var b = document.createElement('span');
    b.className = 'bit';
    b.textContent = bits[i % bits.length];
    var angle = (Math.PI * 2 * i) / 9 + Math.random() * 0.5;
    var dist = 46 + Math.random() * 26;
    b.style.setProperty('--x', Math.cos(angle) * dist + 'px');
    b.style.setProperty('--y', Math.sin(angle) * dist + 'px');
    b.style.setProperty('--r', (Math.random() * 120 - 60) + 'deg');
    b.style.animationDelay = (Math.random() * 80) + 'ms';
    btn.appendChild(b);
    b.addEventListener('animationend', function(){ this.remove(); });
  }
});
`
    },

    /* 07 -------------------------------------------------------------- roll */
    {
      key: "roll",
      name: "文字が入れ替わる",
      tag: "TEXT ROLL",
      cat: "hover",
      note: "两行文字上下滚动换位",
      html: '<button class="btn"><span class="line">クリックしてね</span><span class="line">ありがとう！</span></button>',
      css: `
.b-roll .btn{
  display:grid;
  padding:15px 30px;
  border-radius:999px;
  background:#333;
  color:#fff;
  overflow:hidden;
  letter-spacing:.04em;
}
.b-roll .line{
  grid-area:1 / 1;
  transition:transform .42s cubic-bezier(.2,.85,.2,1);
}
.b-roll .line:nth-child(2){
  transform:translateY(115%);
}
.b-roll .btn:hover .line:nth-child(1){
  transform:translateY(-115%);
}
.b-roll .btn:hover .line:nth-child(2){
  transform:translateY(0);
}
`,
      jsSrc: ""
    },

    /* 08 ------------------------------------------------------------- gooey */
    {
      key: "gooey",
      name: "ぐにゃっとくっつく",
      tag: "GOOEY FILTER",
      cat: "hover",
      note: "SVG 模糊 + 提高对比做出融合感",
      html:
        '<svg width="0" height="0" aria-hidden="true"><filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="g"/><feBlend in="SourceGraphic" in2="g"/></filter></svg>' +
        '<div class="goo-wrap"><span class="blob"></span><button class="btn">くっつく</button></div>',
      css: `
.b-gooey .goo-wrap{
  position:relative;
  display:grid;
  place-items:center;
  padding-left:24px;
  filter:url(#goo);
}
.b-gooey .blob{
  position:absolute;
  left:-16px;
  width:54px;
  height:54px;
  border-radius:50%;
  background:#333;
  transform:scale(0);
  transition:transform .45s cubic-bezier(.2,.8,.2,1);
}
.b-gooey .goo-wrap:hover .blob{
  transform:scale(1);
}
.b-gooey .btn{
  position:relative;
  padding:15px 28px;
  border-radius:999px;
  background:#333;
  color:#fff;
  letter-spacing:.06em;
}
`,
      jsSrc: ""
    },

    /* 09 ------------------------------------------------------------ arrowy */
    {
      key: "arrowy",
      name: "矢印がすべり込む",
      tag: "ICON SLIDE",
      cat: "hover",
      note: "圆形图标跟着手势往前推",
      html: '<button class="btn">もっと見る<em class="ico">↗</em></button>',
      css: `
.b-arrowy .btn{
  display:inline-flex;
  align-items:center;
  gap:10px;
  padding:12px 14px 12px 26px;
  border-radius:999px;
  background:#fff;
  color:#333;
  box-shadow:0 2px 9px rgba(0,0,0,.1);
}
.b-arrowy .ico{
  display:grid;
  place-items:center;
  width:28px;
  height:28px;
  border-radius:50%;
  background:#333;
  color:#fff;
  font-style:normal;
  font-size:13px;
  transition:transform .38s cubic-bezier(.2,.85,.2,1),
             background .3s;
}
.b-arrowy .btn:hover .ico{
  transform:translateX(6px) rotate(45deg);
  background:#ff8a00;
}
`,
      jsSrc: ""
    },

    /* 10 -------------------------------------------------------------- tilt */
    {
      key: "tilt",
      name: "3Dで傾く",
      tag: "TILT + GLARE",
      cat: "hover",
      note: "跟随光标做透视倾斜，再加一层反光",
      html: '<button class="btn">ころん</button>',
      css: `
.b-tilt .stage-inner{
  perspective:520px;
  padding:30px 46px;
}
.b-tilt .btn{
  position:relative;
  padding:17px 32px;
  border-radius:18px;
  background:#fff;
  color:#333;
  transform-style:preserve-3d;
  box-shadow:0 8px 20px rgba(0,0,0,.12);
  transition:transform .12s linear, box-shadow .3s;
}
.b-tilt .btn::after{
  content:"";
  position:absolute;
  inset:0;
  border-radius:inherit;
  background:radial-gradient(160px circle at var(--mx,50%) var(--my,50%),
             rgba(255,255,255,.9), transparent 62%);
  opacity:0;
  transition:opacity .25s;
}
.b-tilt .btn:hover::after{opacity:1;}
`,
      jsSrc: `
var btn = root.querySelector('.btn');
var wrap = root.querySelector('.stage-inner');

wrap.addEventListener('pointermove', function(e){
  var r = btn.getBoundingClientRect();
  var px = (e.clientX - r.left) / r.width;
  var py = (e.clientY - r.top) / r.height;
  btn.style.transform =
    'rotateY(' + (px - 0.5) * 24 + 'deg) rotateX(' + (0.5 - py) * 20 + 'deg)';
  btn.style.setProperty('--mx', px * 100 + '%');
  btn.style.setProperty('--my', py * 100 + '%');
});
wrap.addEventListener('pointerleave', function(){
  btn.style.transform = '';
});
`
    },

    /* 11 ------------------------------------------------------------- morph */
    {
      key: "morph",
      name: "かたちが変わる",
      tag: "SHAPE MORPH",
      cat: "click",
      note: "点一次变一次：胶囊 → 角丸 → 圆形",
      html: '<button class="btn">へんしん</button>',
      css: `
.b-morph .btn{
  padding:16px 30px;
  background:#333;
  color:#fff;
  border-radius:999px;
  transition:border-radius .45s cubic-bezier(.34,1.4,.64,1),
             width .35s cubic-bezier(.34,1.4,.64,1),
             background .35s,
             transform .25s;
}
.b-morph .btn:active{transform:scale(.94);}
.b-morph .btn.m2{
  border-radius:14px;
  background:#4b5cf0;
}
.b-morph .btn.m3{
  width:56px;
  height:56px;
  padding:0;
  border-radius:50%;
  background:#ff6f91;
  font-size:18px;
}
`,
      jsSrc: `
var btn = root.querySelector('.btn');
var labels = ['へんしん', 'へんしん！', '♡'];
var step = 0;

btn.addEventListener('click', function(){
  step = (step + 1) % 3;
  btn.classList.remove('m2', 'm3');
  if (step === 1) btn.classList.add('m2');
  if (step === 2) btn.classList.add('m3');
  btn.textContent = labels[step];
});
`
    },

    /* 12 ----------------------------------------------------------- loading */
    {
      key: "loading",
      name: "送信中 → 完了",
      tag: "STATE MACHINE",
      cat: "click",
      note: "一个按钮的三种状态，省掉弹窗",
      html:
        '<button class="btn"><span class="label">送信する</span>' +
        '<span class="dots"><i></i><i></i><i></i></span></button>',
      css: `
.b-loading .btn{
  position:relative;
  min-width:150px;
  padding:15px 26px;
  border-radius:999px;
  background:#333;
  color:#fff;
  overflow:hidden;
  transition:background .3s, transform .2s cubic-bezier(.34,1.56,.64,1);
}
.b-loading .btn:active{transform:scale(.96);}
.b-loading .label{
  display:inline-block;
  transition:opacity .2s, transform .2s;
}
.b-loading .btn.is-load .label{
  opacity:0;
  transform:translateY(-10px);
}
.b-loading .dots{
  position:absolute;
  inset:0;
  display:flex;
  align-items:center;
  justify-content:center;
  gap:5px;
  opacity:0;
  transition:opacity .2s .08s;
}
.b-loading .btn.is-load .dots{opacity:1;}
.b-loading .dots i{
  width:6px;
  height:6px;
  border-radius:50%;
  background:#fff;
  animation:dotHop .9s ease-in-out infinite;
}
.b-loading .dots i:nth-child(2){animation-delay:.12s;}
.b-loading .dots i:nth-child(3){animation-delay:.24s;}
.b-loading .btn.is-done{
  background:#3fae72;
}
@keyframes dotHop{
  0%,100%{transform:translateY(3px);opacity:.45;}
  50%{transform:translateY(-3px);opacity:1;}
}
`,
      jsSrc: `
var btn = root.querySelector('.btn');
var label = btn.querySelector('.label');
var busy = false;

btn.addEventListener('click', function(){
  if (busy) return;
  busy = true;
  btn.classList.add('is-load');

  setTimeout(function(){
    btn.classList.remove('is-load');
    btn.classList.add('is-done');
    label.textContent = '送信しました';
    label.style.transform = 'none';
    label.style.opacity = 1;

    setTimeout(function(){
      btn.classList.remove('is-done');
      label.textContent = '送信する';
      busy = false;
    }, 1400);
  }, 1500);
});
`
    },

    /* 13 -------------------------------------------------------------- like */
    {
      key: "like",
      name: "ハートが飛ぶ",
      tag: "MICRO REWARD",
      cat: "click",
      note: "点一下 +1，飘出小心心",
      html: '<button class="btn"><em class="ico">♡</em><span class="num">128</span></button>',
      css: `
.b-like .btn{
  position:relative;
  display:inline-flex;
  align-items:center;
  gap:8px;
  padding:12px 22px 12px 18px;
  border-radius:999px;
  background:#fff;
  color:#8a8a8a;
  box-shadow:0 2px 9px rgba(0,0,0,.1);
}
.b-like .ico{
  font-style:normal;
  font-size:16px;
  transition:transform .3s cubic-bezier(.34,1.8,.64,1);
}
.b-like .num{
  font-size:12px;
  letter-spacing:.04em;
  font-variant-numeric:tabular-nums;
}
.b-like .btn.is-liked{color:#e0446b;}
.b-like .btn.is-liked .ico{transform:scale(1.25);}
.b-like .heart{
  position:absolute;
  left:50%;
  top:50%;
  font-size:13px;
  pointer-events:none;
  animation:heartUp .8s ease-out forwards;
}
@keyframes heartUp{
  to{
    transform:translate(calc(-50% + var(--x)), calc(-50% - 58px))
              scale(.5) rotate(var(--r));
    opacity:0;
  }
}
`,
      jsSrc: `
var btn = root.querySelector('.btn');
var ico = btn.querySelector('.ico');
var num = btn.querySelector('.num');
var count = 128;

btn.addEventListener('click', function(){
  var liked = btn.classList.toggle('is-liked');
  count += liked ? 1 : -1;
  num.textContent = count;
  ico.textContent = liked ? '♥' : '♡';

  if (!liked) return;
  for (var i = 0; i < 4; i++){
    var h = document.createElement('span');
    h.className = 'heart';
    h.textContent = '♥';
    h.style.setProperty('--x', (Math.random() * 46 - 23) + 'px');
    h.style.setProperty('--r', (Math.random() * 50 - 25) + 'deg');
    h.style.animationDelay = (i * 60) + 'ms';
    btn.appendChild(h);
    h.addEventListener('animationend', function(){ this.remove(); });
  }
});
`
    },

    /* 14 ----------------------------------------------------------- marquee */
    {
      key: "marquee",
      name: "中で文字が流れる",
      tag: "INNER MARQUEE",
      cat: "idle",
      note: "悬停时流速变快，用来提示「NEW」",
      html:
        '<button class="btn"><span class="track">' +
        '<i>NEW</i><i>あたらしい</i><i>NEW</i><i>あたらしい</i>' +
        '</span><span class="track">' +
        '<i>NEW</i><i>あたらしい</i><i>NEW</i><i>あたらしい</i>' +
        "</span></button>",
      css: `
.b-marquee .btn{
  display:flex;
  width:220px;
  padding:14px 0;
  border-radius:999px;
  background:#333;
  color:#fff;
  overflow:hidden;
}
.b-marquee .track{
  display:flex;
  gap:18px;
  width:max-content;
  font-size:11px;
  font-style:normal;
  letter-spacing:.2em;
  animation:mq 6s linear infinite;
}
.b-marquee .track i{font-style:normal;}
.b-marquee .btn:hover .track{
  animation-duration:2.2s;
}
@keyframes mq{
  to{transform:translateX(-100%);}
}
`,
      jsSrc: ""
    },

    /* 15 ------------------------------------------------------------ switch */
    {
      key: "switch",
      name: "ぷにぷにスイッチ",
      tag: "SQUISHY TOGGLE",
      cat: "click",
      note: "按下时旋钮会被拉长，再弹回去",
      html: '<button class="sw" role="switch" aria-checked="false" aria-label="ぷにぷに"><span class="sr">ON</span></button>',
      css: `
.b-switch .sw{
  position:relative;
  width:78px;
  height:36px;
  border-radius:999px;
  background:#e9e9ee;
  transition:background .3s;
}
.b-switch .sw::after{
  content:"";
  position:absolute;
  top:4px;
  left:4px;
  width:28px;
  height:28px;
  border-radius:50%;
  background:#fff;
  box-shadow:0 2px 6px rgba(0,0,0,.18);
  transition:transform .35s cubic-bezier(.34,1.56,.64,1),
             width .16s;
}
.b-switch .sw:active::after{
  width:36px;
}
.b-switch .sw.on{
  background:#8ed4a9;
}
.b-switch .sw.on::after{
  transform:translateX(42px);
}
.b-switch .sr{
  position:absolute;
  width:1px;
  height:1px;
  overflow:hidden;
  clip-path:inset(50%);
}
`,
      jsSrc: `
var sw = root.querySelector('.sw');

sw.addEventListener('click', function(){
  var on = sw.classList.toggle('on');
  sw.setAttribute('aria-checked', on ? 'true' : 'false');
});
`
    }
  ];

  /* -------------------------------------------------------------- render */
  function codeFor(d) {
    const parts = [];
    parts.push("<!-- HTML -->\n" + d.html);
    parts.push("/* CSS */\n" + d.css.trim());
    if (d.jsSrc.trim()) parts.push("// JS\n" + d.jsSrc.trim());
    return parts.join("\n\n");
  }

  function build() {
    const grid = document.querySelector(".demo-grid");
    if (!grid) return;

    const frag = document.createDocumentFragment();

    DEMOS.forEach(function (d) {
      /* 抓样式：和展示的字符串是同一份 */
      const style = document.createElement("style");
      style.textContent = d.css;
      document.head.appendChild(style);

      const card = document.createElement("article");
      card.className = "demo b-" + d.key;
      card.dataset.cat = d.cat;

      card.innerHTML =
        '<div class="demo-head">' +
        '<h3 class="demo-name"></h3>' +
        '<span class="demo-tag"></span>' +
        "</div>" +
        '<div class="demo-stage"><div class="stage-inner">' + d.html + "</div></div>" +
        '<div class="demo-foot">' +
        '<p class="demo-note"></p>' +
        '<button class="demo-code-btn" type="button">コード</button>' +
        "</div>" +
        '<div class="demo-code"><pre></pre></div>';

      card.querySelector(".demo-name").textContent = d.name;
      card.querySelector(".demo-tag").textContent = d.tag;
      card.querySelector(".demo-note").textContent = d.note;
      card.querySelector("pre").textContent = codeFor(d);

      const stage = card.querySelector(".demo-stage");
      const root = stage;

      if (d.jsSrc.trim()) {
        try {
          new Function("root", d.jsSrc)(root);
        } catch (err) {
          console.warn("demo init failed:", d.key, err);
        }
      }

      card.querySelector(".demo-code-btn").addEventListener("click", function () {
        const open = card.classList.toggle("is-open");
        this.textContent = open ? "閉じる" : "コード";
      });

      frag.appendChild(card);
    });

    grid.appendChild(frag);

    /* 复制按钮 */
    document.querySelectorAll(".demo-code").forEach(function (panel) {
      const btn = document.createElement("button");
      btn.className = "demo-copy";
      btn.type = "button";
      btn.textContent = "コピー";
      btn.addEventListener("click", function () {
        const text = panel.querySelector("pre").textContent;
        if (navigator.clipboard) navigator.clipboard.writeText(text);
        btn.textContent = "コピーしました";
        setTimeout(function () { btn.textContent = "コピー"; }, 1200);
      });
      panel.appendChild(btn);
    });

    /* 分类筛选 */
    const filters = document.querySelectorAll(".lab-filters button");
    filters.forEach(function (f) {
      f.addEventListener("click", function () {
        const cat = f.dataset.filter;
        filters.forEach(function (x) { x.classList.toggle("is-on", x === f); });
        document.querySelectorAll(".demo").forEach(function (card) {
          const show = cat === "all" || card.dataset.cat === cat;
          card.style.display = show ? "" : "none";
        });
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }
})();
