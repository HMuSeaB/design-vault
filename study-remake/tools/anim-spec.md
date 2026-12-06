# 解码出的动效参数表

来源：`tools/unpack.mjs`（静态产物）+ `tools/anim-probe.mjs`（运行时 CSSOM）。

首次使用先装依赖（约 10MB，只需一次）：

```bash
cd tools && npm install
```
下面只有**数值与属性名**，不含对方的样式源码；想重跑自己生成完整 CSSOM：

```bash
node tools/unpack.mjs https://yuidot.net/ --dir tools/unpacked
node tools/anim-probe.mjs https://yuidot.net/ --out tools/probe-orig
# 产物：tools/probe-orig.css（运行时全量 CSSOM，含所有 @keyframes）
```

## 时间轴（首屏）

| 对象 | 时长 | 延迟 | 缓动 | 位移/缩放 |
|---|---|---|---|---|
| 页面容器淡入 | 0.4s / 1.5s | 0s / 0.5s | ease-in-out | opacity 0→1 |
| 装饰块淡入（80 个） | 0.4s | 0s | ease-in-out | opacity 0→1 |
| 装饰块内部滑动条 | 1.4s | 0.5s | ease-out | translateX(-100% → 80%)，infinite |
| 签名主笔 | 1.6s | 0.5/0.6s（双层） | ease-in-out | stroke-dasharray: 0 L → L L |
| 签名圆点 | 0.1s | 2.1s（+delay） | ease-in-out | opacity 0→1 |
| 吉祥物入场 | 0.7s | 2.5s | ease-in-out | translateY(55%) scale(1.2,.9) → translateY(-10%) scale(.85,1.16) → scale(1,1) |
| 吉祥物呼吸 | 2s | 0s | ease-in-out | scale(1,1) → scale(1.05,1.02)，infinite |
| 吉祥物耳朵 | 0.4s ×2 | 0.5s | ease-in-out | rotate(0) → ±14deg scale(1.18) |
| 提示文字 | 0.5s | 0.5s | ease-in-out | opacity + translate |

## 标题

| 对象 | 时长 | 延迟 | 缓动 | 关键帧 |
|---|---|---|---|---|
| 大标题字母（MOTION） | 0.9s | 逐字 +0.05s | cubic-bezier(0.91, 0, …) | translateY(0% → -100%)，父层 overflow:hidden |
| 堆叠标题（WEB SITE 等） | 0.7s | 前层 0s，虚影 +0.5s | cubic-bezier(1, 0, …) | clip-path polygon 左边 0 → 全宽 |
| 日文小标题（擦出） | 0.9s | 0.2s | cubic-bezier(1, 0, …) | 同上 clip-path |
| 日文小标题（回弹） | 0.8s | 逐字 +0.05s | ease-in-out | opacity 0→1（50% 起）；scale (1,1)→(1.5,.7)→(.8,1.4)→(1.3,.7)→(1,1) |

## 卡片与交互

| 对象 | 时长 | 缓动 | 属性 |
|---|---|---|---|
| 卡片图内部缩放 | 0.55s | cubic-bezier(0, .15, .25, .99) | transform |
| 卡片字幕淡入 | 0.4s | cubic-bezier(0, 0, .28, 1) | opacity |
| 圆形按钮 hover | 0.16s | ease-out | all |
| 翻转角（付箋） | — | linear | border-bottom-left/right-radius 0% → 100% |
| 上下滑字 | — | linear | translateY(0 → -101%) |

## 和我的实现对齐后的结果

| 项目 | 原站 | 我（已对齐） |
|---|---|---|
| 大标题字母 | 0.9s / 50ms / bezier(.91,0,·) | 同 |
| 堆叠标题 | clip-path 0.7s，虚影 +0.5s | 同（原来是逐字上滚，错了） |
| 日文小标题 | 回弹（MOTION）／clip-path（其余） | 同 |
| 签名 | 1.6s 起笔 0.8s，点 2.5s | 0.8s 起笔，2.52s 收点 |
| 吉祥物 | 入场 0.7s@2.5s + 呼吸 2s | 同（耳朵摇摆未做） |
| 装饰块 | 0.4s 淡入 + 内部条 1.4s 循环 | 0.4s 淡入 + 各自循环 |

## 開幕の幕（PageTransition）— 解包した実ソース

出どころ：`tools/unpacked/site/_next/static/chunks/pages/index-b85513da9d6280a5.pretty.js`
の module `4477`。styled-jsx のテンプレート文字列がビルド成果物にそのまま残っているので、
数値は全部そこから写せる（推測ゼロ）。

### コンポーネント

```js
function D() {
  let [n, t] = useState(true);
  return n
    ? <Host onAnimationEnd={e => { e.animationName === rightSlide.name && t(false) }}>
        <Box /> <Seam />
      </Host>
    : null;
}
```

- `useState(true)` → **マウントのたびに走る**（初回ロードでも、クライアント遷移でも）
- `onAnimationEnd` で **右パネルの滑り出し（translateX 0→+101%）が終わった瞬間に自分を DOM から外す**
- 幕の寿命はちょうど 1.6s。以後レイヤーとして残らない

### スタイル（styled-jsx の生文字列）

```css
/* Host */
--delay: 0.2s;
position: fixed; top: 0; left: 0;
width: 100%; height: 100%;
z-index: 3;                       /* 原站 header は z-index:2 → 幕が header を覆う */

/* Box */
position: absolute; top: 50%; left: 50%;
width: 141%; height: 141%;
transform: translate(-50%, -50%);

/* Box ::before / ::after */
content: ""; display: block; position: absolute; top: 0;
width: 50%; height: 100%;
background-color: #333;

/* ::before */ left: -1px;
animation:
  <roundR> 0.45s ease-out    calc(var(--d,0s) + var(--delay,0s) + 0.4s) both,
  <outL>   0.9s  ease-in-out calc(var(--d,0s) + var(--delay,0s) + 0.5s) forwards;

/* ::after */ right: -1px;
animation:
  <roundL> 0.45s ease-out    calc(var(--d,0s) + var(--delay,0s) + 0.4s) both,
  <outR>   0.9s  ease-in-out calc(var(--d,0s) + var(--delay,0s) + 0.5s) forwards;

/* Seam */
position: absolute; top: 0; left: 50%;
transform: translateX(-50%);
width: 3px; height: 100%;
background-color: #333;
animation: <seamUp> 0.4s cubic-bezier(0.93, 0, 0.1, 1.01)
           calc(var(--d,0s) + var(--delay,0s)) both;
```

```css
@keyframes roundR { from { border-bottom-right-radius: 0% } to { border-bottom-right-radius: 100% } }
@keyframes roundL { from { border-bottom-left-radius:  0% } to { border-bottom-left-radius:  100% } }
@keyframes outL   { from { transform: translateX(0) }     to { transform: translateX(-101%) } }
@keyframes outR   { from { transform: translateX(0) }     to { transform: translateX(101%) } }
@keyframes seamUp { from { transform: translateX(-50%) translateY(0) }
                    to   { transform: translateX(-50%) translateY(-101%) } }
```

`--d` はこのコンポーネントでは設定されないので常に `0s`。実効タイムライン：

| 時刻 | 何が起きる |
|---|---|
| 0.0s | 画面は #333 で完全に覆われている（左右パネルが中央で接している） |
| 0.2s | 中央の 3px の線が上へ抜ける（0.4s） |
| 0.6s | 左右パネルの**下側の角**が丸まり始める（0.45s、0%→100%） |
| 0.7s | 左右パネルが外へ滑り出す（0.9s、ease-in-out） |
| 1.6s | 右パネルが抜け切る → `animationend` → 幕が DOM から消える |

### なぜ「ラッパ形」に見えるか

パネル幅は viewport の 70.5%（141% の半分）。`border-bottom-*-radius: 100%` は
**横半径 = パネル幅ぶん**の楕円なので、下側の角が丸まると内側の辺が下へ行くほど大きく削られる。
滑り出しと重なると、開いた隙間は **上は細い帯 → 下へ行くほど大きく開く**。例のスクショの形はこれ。

### こちらの実装との対応

| 原站 | ここ（`.veil` in `assets/css/style.css` / `assets/js/veil.js`） |
|---|---|
| Host `z-index:3`（header は 2） | `.veil` は `z-index:90`（こちらの header は 30。関係は同じで幕が header を覆う） |
| Host に pointer-events 指定なし | `.veil` は `pointer-events:none`（見た目は同一、開幕中のクリックが吸われない） |
| `onAnimationEnd` で自分を unmount | `animationend`（`veilOutR`）で `#veil` を `remove()` |
| クライアント遷移で毎回再生 | 4 ページとも初回ロードで再生 ＋ 内部リンクで「閉じ」を挟んでから遷移 |
| `--d` / `--delay` の calc 式 | 同じ式（`--d:0s`, `--delay:.2s`） |
| keyframes 名はハッシュ | `veilRoundR/L`, `veilOutL/R`, `veilSeamUp`（数値は同一） |

### 落とし穴：Google Fonts が首帧を止める

`<link rel="stylesheet" href="https://fonts.googleapis.com/...">` は**描画ブロック**。
回線が遅い／届かない環境だと首帧が 5 秒以上遅れ、CSS アニメは「首帧の瞬間」から
始まるので、幕は数秒後にやっと動き出す＝ユーザーは「出てこない」と感じる。

実測（このマシン、headless Chrome）:
- ブロッキングのまま: FCP 5200ms → 幕の滑り出しも 5.7s 付近
- `media="print" onload="this.media='all'"` に変更: FCP 248〜432ms → 滑り出し 1.3〜1.5s

4 ページとも非ブロッキングに変更済み（`<noscript>` フォールバック付き）。

### 幕の下の中身は最初から描く

`.site-header/.hero-card/.profile-body` の `introFade` を 1.6s 以降に遅らせると、
幕が開いた瞬間が**白紙**になる（原站は中身が既に描かれていて、隙間から見える）。
よって遅延は 0s / .1s / .5s のまま。幕が覆っている間は見えないので二重演出にならない。

検算：`node tools/veil-test.mjs`（期待値は上の解包ソースから写したもの、46 項目）

## 还没做的

- 吉祥物**耳朵单独摇摆**：需要把耳朵从身体轮廓里拆成两个独立 path，`transform-origin` 放在耳根。
- 装饰块里的「付箋翻转」「上下滑字」目前用别的写法代替。
- 作品卡片的 hover 是 0.16s all，我的 pill 是 0.3s，可再压到 0.16s。

## JS 部分（解码自 `pages/index-*.js`）

统计（grep 计数，事实层面）：

| API | 次数 | 含义 |
|---|---|---|
| `onClick` | 16 | 真正的交互只有点击 |
| `onMouseEnter` / `onMouseLeave` / `onPointerMove` | **0** | 悬停效果 100% 是 CSS，没有 JS |
| `setInterval` 定时器 | 1 | 吉祥物每 **2000ms** 自增一次 |
| `IntersectionObserver` | 2（含自写 `useInView`） | `rootMargin:"0px -200px"`, `triggerOnce:true` |
| `useState` / `useEffect` / `useRef` | 13 / 9 / 3 | React 状态驱动 |
| `setTimeout` | 2 | 短状态锁 |
| `matchMedia` | 1 | 设备判断 |

行为：

1. **吉祥物**：`useState(true)`(feeding) + `useState(0)`(index) + `useState(false)`(busy)。
   `setInterval(() => setIndex(i => i + 1), 2000)`；点击时 `if (busy) return; busy = true; feeding = false; onClick()`。
   渲染 `face: 数据[index].face`、`message: 数据[index].message`。
   → 表情是**数组循环**，2 秒自动换一张，点击推进一位并锁 600ms。不是随机台词。
2. **卡片/社交**：全是真外链 `<a href target="_blank" rel="noopener noreferrer">`，
   只挂 `onClick={e => e.stopPropagation()}`，防止冒泡到外层卡片。没有弹窗、没有粒子。
3. **回顶**：`isVisible` 状态 + `scrollIntoView({behavior:"smooth"})`，点击回到 `#profile`。
4. **视频/动效卡**：`useInView` 触发后才加载/播放（`triggerOnce`）。
5. 页面没有任何 hover JS —— 也就是说"像不像"取决于 **CSS 的时序**，不取决于脚本。

## JS 部分（解码自 `pages/index-*.js`）

统计（grep 计数，事实层面）：

| API | 次数 | 含义 |
|---|---|---|
| `onClick` | 16 | 真正的交互只有点击 |
| `onMouseEnter` / `onMouseLeave` / `onPointerMove` | **0** | 悬停效果 100% 是 CSS，没有 JS |
| `setInterval` 定时器 | 1 | 吉祥物每 **2000ms** 自增一次 |
| `IntersectionObserver` | 2（含自写 `useInView`） | `rootMargin:"0px -200px"`, `triggerOnce:true` |
| `useState` / `useEffect` / `useRef` | 13 / 9 / 3 | React 状态驱动 |
| `setTimeout` | 2 | 短状态锁 |
| `matchMedia` | 1 | 设备判断 |

行为：

1. **吉祥物**：`useState(true)`(feeding) + `useState(0)`(index) + `useState(false)`(busy)。
   `setInterval(() => setIndex(i => i + 1), 2000)`；点击时 `if (busy) return; busy = true; feeding = false; onClick()`。
   渲染 `face: 数据[index].face`、`message: 数据[index].message`。
   → 表情是**数组循环**，2 秒自动换一张，点击推进一位并锁 600ms。不是随机台词。
2. **卡片/社交**：全是真外链 `<a href target="_blank" rel="noopener noreferrer">`，
   只挂 `onClick={e => e.stopPropagation()}`，防止冒泡到外层卡片。没有弹窗、没有粒子。
3. **回顶**：`isVisible` 状态 + `scrollIntoView({behavior:"smooth"})`，点击回到 `#profile`。
4. **视频/动效卡**：`useInView` 触发后才加载/播放（`triggerOnce`）。
5. 页面没有任何 hover JS —— 也就是说"像不像"取决于 **CSS 的时序**，不取决于脚本。
