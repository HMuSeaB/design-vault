---
version: 1
name: yu1dot Press Mechanisms
slug: yu1dot-press-mechanisms
kind: motion
mode: light
mood: black and white controls, every press does something delightful
source: "yui. / ゆいどっと (@yu1dot) X post 2026-11-04, https://x.com/yu1dot/status/2117891954877051213 - '押すと楽しい仕掛けのCSSアニメーションを作る活動しております' (I make CSS animations with fun mechanisms when you press them), 0:20 video. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#FFFFFF"
  card: "#F3F3F3"
  element: "#111111"
  element-dim: "#9A9A9A"
  element-faint: "#D9D9D9"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 13px, fontWeight: 400, lineHeight: 1.3 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 20px, fontWeight: 700, lineHeight: 1.2 }
spacing:
  grid-gap: 16px
  card-padding: 24px
rounded:
  card: 24px
  button: 16px
  pill: 9999px
---

# Design System: yu1dot Press Mechanisms

Source: yui. / ゆいどっと (@yu1dot), 2026-11-04. A catalogue of ordinary controls, each with a small fun mechanism when pressed: a tab slides, a follow button wipes to followed, a menu grows out of its own button, a D-pad key stretches outward, a search box collapses into a real magnifier. The video cycles through groups of four controls by camera pan (group 1 0-2800ms, pan 2800-3400, group 2 3400-7300, pan 7300-7900, group 3 7900-11800, pan back 11800-12700, group 1 again 12700-16300, group 2 again 16300-20000 truncated; about a 13.5s cycle). The video itself is not redistributed here.

## 1. Visual Theme

White field, light grey cards, black controls. The signature "yei." sits at the top in a handwritten script, and a small mascot with "yuidot" sits at the bottom. Red appears exactly once, on the word 消去 (delete) in the menu popup; everything else is black, white, and grey. The whole set is flat: no shadows anywhere.

## 2. Motion Principles

- Press is the whole point. Every control in this set is designed around being pressed: it slides, rolls, wipes, morphs, or pops, and the press is rewarded with a visible change.
- One press, one mechanism. Each control has its own timing and its own physics. There is no generic squash: nothing in the video scales down on press. Timings run 33-500ms per mechanism.
- The control stays in place. A tab pill slides inside its bar, a counter steps, a menu opens where it is. Nothing flies in from off screen.
- One press, one change. Press once and exactly one thing happens: the tab moves, the follow state flips, the menu opens. No extra effects piled on.
- The change is the feedback. There is no separate toast or checkmark; the control itself showing its new state is the confirmation.

## 3. The 12 Controls

| # | Name (Japanese) | What happens on press |
|---|---|---|
| 01 | Tab (タブ) | a black pill slides between A and B in about 100ms; both labels grey out mid-slide, then fade to final colours in 66-100ms |
| 02 | Counter (個数) | − and + step the number 0, 1, 2 by vertical roll, 90-120ms; the pressed button goes grey for about 300ms; at 0 the two buttons merge into one black circle with a white + |
| 03 | Pagination (ページネーション) | four arches over a black baseline; the old arch sinks into the baseline while the new one rises out of it, about 165ms (about 250ms for 3 to 4 and the 4 to 1 wrap); the new digit turns white before its arch reaches full height |
| 04 | Back and forward (戻る・進む) | ← and → arrows; the pressed arrow stretches along its own direction to about 1.5-2x its resting length, holds 165-260ms, retracts in 66-100ms; the buttons never change colour, size, or position |
| 05 | View format (表示形式) | one icon morphs, not two swapping: list (3 bars + リスト) to grid (2x2 squares + カラム) in two steps with a 100-250ms pause between them; the label rolls vertically |
| 06 | Follow (フォロー) | + フォロー flips to ✓ フォロー中: the black pill wipes out of the left circle, about 180ms to follow, about 150ms to unfollow; + and ✓ swap within about 30ms at the wipe ends |
| 07 | Toggle switch (トグルスイッチ) | two switches in one card, flipping together about every 1.1s; three stages, about 360-430ms: the old colour drains to a hollow outline, the knob slides squashed into an ellipse, the new colour fills in only after the knob lands |
| 08 | Menu (メニュー) | a white round … button; the card grows out of the button itself, open about 460ms (size first, about 290ms, then content fades in, about 170ms), close about 230-260ms (size and fade together); 消去 is red #B20217, appearing pale pink first, then deepening |
| 09 | Select box (セレクトボックス) | a dropdown with カテゴリ1, カテゴリ2, カテゴリ3; the chevron rotates 180 degrees in about 130ms, always passing through the right-pointing intermediate; the trigger text rolls vertically in about 130ms; the panel slides down in about 130-200ms, rows top to bottom, and retracts upward in about 100ms, rows bottom to top |
| 10 | Hover (ホバー) | a link card for https://yui540.com, labelled ポートフォリオ; the grey pill never moves and never lifts: the white URL pill slides out from behind it in about 260ms and back in in about 130-160ms; the link icon rides with the URL pill |
| 11 | Search box (検索ボックス) | a pill input with the placeholder キーワード, left-aligned; it collapses into a real magnifier icon (outline circle + short diagonal handle) in about 450-460ms and expands back in about 380ms, with a tall-oval squash-stretch overshoot |
| 12 | D-pad (十字キー) | a cross of four black pentagon keys with white V chevrons; a pressed key stretches outward along its own direction, about 31-41px over about 200ms, holds briefly, retracts in about 200ms with a 7-9px overshoot past rest |

## 4. Colour Palette and Roles

- Background #FFFFFF: the whole field.
- Card #F3F3F3: each control sits on a light grey rounded card.
- Element #111111: the controls and the labels.
- Dim #9A9A9A: secondary labels and inactive marks. Used where the video shows a grey but no hex was measured (pressed-button grey, mid-slide label grey, placeholder grey).
- Faint #D9D9D9: tracks and inactive areas. Used where the video shows a light grey surface but no hex was measured (unselected arch, nav buttons, toggle OFF track, select highlight).
- Red appears once, on 消去 in the menu: #B20217, measured from the video frame (median #AF0218, mean #B20417). It is the only colour in the demo, and it means delete.

## 5. Components

- Tab: two labels, one black pill. The pill slides between them in about 100ms, pure translation, no squash. While sliding, both labels are grey at once; after the pill lands, the labels fade to final colours in 66-100ms (selected white, unselected black).
- Counter: black round − and + buttons with a number between them. The digit changes by vertical roll, 90-120ms: the new digit slides in from above, the old slides down out. The pressed button turns grey for about 300ms. At 0 the mechanism merges: both buttons rotate 45 degrees (glyphs: − becomes a slash, + becomes a cross), slide toward the centre over about 155ms, − hides behind +, and a single black circle with a white + remains for about 800ms. Pressing + reverses the merge in about 160ms, then the digit rolls 0 to 1.
- Pagination: a black baseline bar with four arches above it. Unselected: a short light-grey arch, black digit. Selected: a tall black arch, white digit. There is no horizontal sliding pill. Each step, the old arch sinks vertically into the baseline while the new arch rises vertically out of it; mid-step two black half-arches are visible at once. The new digit turns white before the black arch reaches full height; the old digit sinks with its arch and is clipped by the baseline.
- Back and forward: two side-by-side light-grey rounded-rectangle buttons with thick round-headed arrows. The buttons never change colour, size, or position. The pressed direction's arrow stretches along its own direction to about 1.5-2x its resting length (tail anchored, head moving outward, head reaching near the button edge), holds 165-260ms, retracts in 66-100ms; the whole press is about 300-360ms.
- View toggle: one white rounded bar, one icon, one label. A single icon morphs; there are not two icons. List state: 3 bars + リスト. Grid state: 2x2 squares + カラム. Every switch passes through a 2-bar intermediate. List to grid: the 3rd bar shrinks away (about 165ms) while the label rolls vertically (old up out, new in from below, about 100-160ms), the 2 bars hold about 250ms (bars thinning slightly), then each bar splits vertically into two squares in about 33ms, and the squares settle, shrinking about 25% over about 132ms. Grid to list is the reverse: squares grow slightly, merge into 2 bars in about 33ms, the 2 bars hold about 250ms, the 3rd bar grows from below in about 150ms while the label rolls.
- Follow: unfollowed is a light-grey long pill: a black circle at the left containing a white +, black フォロー text on the grey bar. Followed is a solid black pill, white text ✓ フォロー中. A single-direction wipe, not a fade. Unfollow: the black pill retracts right-to-left into the circle in about 150ms. Follow: the black circle expands rightward into the full pill in about 180ms. The grey-bar フォロー text never moves; it is covered and uncovered by the black pill. + and ✓ swap within about 30ms at the wipe ends.
- Toggle: two switches in one card, flipping synchronously about every 1.1s. Left: a standard pill, black pill with a white knob. Right: a thin track with a large white knob (not a standard pill). Every flip is three stages, total about 360-430ms: the old colour drains so the track becomes a hollow outline; the knob slides, squashed horizontally into an ellipse mid-slide; the new colour fills in only after the knob arrives. Left knob slide about 165-200ms; right knob slide about 100-170ms (faster). On the right track, the black fill segment follows the knob, its left edge fixed at the track's left, its right edge glued to the knob.
- Menu: closed is a white round button with three black dots. Open is a white rounded card (not grey), two left-column rows 編集 (black) and 消去 (red #B20217), X at the top-right. The card expands outward from the … button's own position and shrinks back to it. Open is about twice as slow as close: open about 460ms, close about 230-260ms. Open is two steps: size first (the button stretches horizontally into a pill, then grows tall to full size, about 290ms), then content fades in (about 170ms); 消去 appears pale pink first, then deepens to red. Close: size shrink and content fade together. … and X crossfade at the top-right corner.
- Select: a white trigger pill (text カテゴリN + V chevron) above a white dropdown panel, three rows カテゴリ1/2/3, the selected row with a light-grey highlight. Three things, each with its own timing: the chevron rotates 180 degrees in about 130ms, always passing through the right-pointing (>) intermediate; the trigger text rolls vertically in about 130ms (old up out, new in from below); the panel slides down from under the trigger in about 130-200ms with rows appearing top-to-bottom, and retracts upward in about 100ms with rows disappearing bottom-to-top. Picking a row rolls the trigger text, then the panel retracts.
- Hover card: expanded is two stacked pills: a white pill above (link icon + https://yui540.com), a light-grey pill below (ポートフォリオ). Collapsed is one light-grey pill only (link icon + ポートフォリオ). The grey pill never moves. No lift. The URL pill slides out from and into behind the grey pill: expand about 260ms (the icon rises first, then the pill grows rightward, the URL text appears left-to-right), collapse about 130-160ms (the URL pill narrows right-to-left and slides down behind the grey pill, the text clipped right-to-left). The link icon is shared: on the URL pill when expanded, landing at the grey pill's left when collapsed.
- Search: expanded is a horizontal long pill, thick black outline, grey placeholder キーワード left-aligned. Collapsed is a real magnifier icon: an outline circle with a short diagonal handle at the bottom-right. Collapse is about 450-460ms, expand about 380ms, classic squash-stretch: collapse, the pill narrows right-to-left over about 200ms (the placeholder clipped right-to-left), then a near-circle for about 96ms, then a tall vertical oval overshoot for about 100ms (taller than wide, past the final circle), then settles to the circle in about 33ms. Expand is the reverse: the circle stretches horizontally into an oval for about 115ms, then the pill grows rightward with the text appearing character by character over about 265ms as the handle disappears. The placeholder is always left-aligned and clipped from the right when the pill is too narrow.
- D-pad: four black pentagon keys (pointed end toward the centre) in a cross, each with a white V chevron (up, down, left, right). A pressed key stretches outward along its own direction; it does not press in. Per press, about 450-500ms: extend about 200ms, brief hold, retract about 200ms, overshooting past the resting position by about 7-9px before settling. Extension: down about 36px, left about 41px, up about 31px, right about 41px. The other three keys never move. Press order in the video: down, left, down, up, left, right. Entrance: before the presses, the whole cross does a about 560ms horizontal breath (width 362px to about 403px, +11%, height unchanged), then back to rest.

## 6. Never

- Never add an effect that is not the state change. The press is the animation; no confetti, no extra bounce.
- Never use a hard jump between states, except where the video itself jumps: the counter digit rolls, the tab pill slides, the menu grows in place.
- Never add colour outside the delete row. Black, white, and grey carry everything else.
- Never copy the video frames as stills and call it the design. The design is the motion; open the original post to see it move.
- Never apply one generic press scale to every control. Only Counter and D-pad use exactly 0.85 in the old audit, and the video itself scales nothing down on press.
- Never invent a control the video does not have, and never invent a press behaviour the video never shows: the hover pill is never lifted, the end pill in moving-ui is never pressed, and the search magnifier is real.

## 7. Use for

Tabs, counters, pagination, follow buttons, toggles, menus, dropdowns, search boxes, and D-pads on web or mobile, wherever an ordinary control should feel fun to press. Pick one control, give its press one clear change, and keep the red for delete only. Pairs with styles/yu1dot-ui-transitions/DESIGN.md, which covers the same controls from the morph side, and with styles/yu1dot-elastic-ui/DESIGN.md for the spring.

## 8. Notes and approximations

The frame document marks these as unresolvable; the rebuild picks a visually matching implementation and says so here, rather than presenting it as frame-verified:

- D-pad right key rebound: the camera starts panning at about 11800ms, so the right key's rebound was not filmed. The rebuild mirrors the left key's rebound (7px toward the centre).
- D-pad entrance breath: the cross widens +11% with height unchanged; the frames cannot distinguish a whole-cross horizontal stretch from both side keys extending at once. The rebuild stretches the whole cross.
- Pagination layer order mid-step: at 33ms sampling the grey-versus-black arch order is not fully resolvable; only the digit turning white early is certain.
- Toggle right-track fill staging: the black fill segment follows the knob with its left edge fixed; the exact mid-slide staging of the fill colour is not fully resolved at 33ms sampling.
- Pagination 3 to 4 and 4 to 1 step durations (about 250ms) and the counter pressed-grey duration (about 300ms) come from the 10fps grid, precision about 100ms.
- Grey hexes that the video shows but the document never measured (pressed-button grey, mid-slide label grey, unselected-arch grey, follow grey bar, toggle OFF grey, select highlight grey, nav-button grey, placeholder grey) use the nearest vault tokens, dim #9A9A9A for text greys and faint #D9D9D9 for surface greys.

## Learned

这套教了我什么：每个控件按下去都得有一个小机关，哪怕只是翻个面，用户才会想再按一次。

## Motion Anatomy & Engineering Recipe

以下全部参数直接提取自 [yu1dot-press-mechanisms.html](file:///d:/4rchive/Code/design-vault/gallery/demo/yu1dot-press-mechanisms.html) 源码，未做任何估算补造。

### 实测动作拆解表

| # 控件 | 核心动效原语 | 曲线 / 关键帧 | 时长与锁态 (ms) | `transform-origin` / 支点 | 状态机与触发机制 |
|---|---|---|---|---|---|
| 01 Tab (`.pm-tab`) | 黑胶囊纯平移 `translateX(idx * 56px)` + 双标签中段置灰再复色 | `ease-out` | 胶囊 `100ms`；文字变色 `80ms`；总锁 `180ms` | 默认居中 | `pointerdown` 触发 `tabGo`；先给双按钮挂 `.mid` (`#9A9A9A`)，180ms 后切 `.is-active`；自动轮播 `2000ms` |
| 02 Counter (`.pm-counter`) | 数字滚轮 `translateY(-v * 26px)` + 按钮闪灰 + 归零双钮旋 `45deg` 居中合并 | `ease-out` | 滚轮 `110ms`；按钮闪灰 `300ms`（过渡 `100ms`）；合并/展开 `155ms`（锁 `160ms`） | 默认居中 | `n ∈ {0,1,2}`；边界点击仍闪灰 `300ms` 避免死按感；`n===0` 时延 `120ms` 触发 `.merging`+`.merged`（`−` 移 `+44px` 隐去，`+` 移 `-44px`） |
| 03 Pagination (`.pm-pages`) | 拱门垂直沉入/升出黑底线 `translateY(20px) <-> 0` | `ease-out` | 常规步进 `165ms`；`3→4` 与 `4→1` 回绕 `250ms`；锁 `dur + 40ms` | `overflow: hidden` 槽底对齐 | `pageCur ∈ 0..3`；JS 动态写 `transitionDuration`；自动轮播 `1100ms` |
| 04 Back/Fwd (`.pm-nav`) | 箭杆沿方向拉长 `scaleX(1.55)` + 箭头同步外移 `±13px` 停顿收回 | `ease-out` + `@keyframes pm-nav-shaft` / `pm-nav-head-*` | `360ms`（`55%–78%` 停顿）；清理 `380ms` | 箭杆 `transform-box: fill-box`；前进 `left center`、后退 `right center` | 按钮本体零变化；`pointerdown` 重排挂 `.go`；自动轮播 `1400ms` (`fwd/back/fwd`) |
| 05 View format (`.pm-view`) | 两阶段变形：3 条隐藏第 3 条 → 停顿 → 4 方块过冲弹出 + 标签纵滚 | `ease-out` + `@keyframes pm-vsq-in` | 条隐 `165ms`；中段停顿 `415ms`；方块 `165ms`（`20%: scale(1.33) -> 1`）；标签 `130ms` | 默认居中 | `grid <-> list` 二态，经 `.mid` 过渡；解锁延迟 `200ms` |
| 06 Follow (`.pm-follow`) | 黑胶囊从左侧圆钮向右横扫 `scaleX(0 <-> 1)` + 符号 `+ ↔ ✓` 端点切换 | `ease-out` | 关注 `180ms`；取关 `150ms`；`+ → ✓` 延迟 `150ms` 切换，取关即刻切回 `+` | `.pm-follow-black`: `left center` | `followOn` 布尔切换，未完成时 `clearTimeout` 防错乱 |
| 07 Toggle (`.pm-tgl` / `.pm-thin`) | 三阶段同步翻转：退色成空心框 → 滑块横向挤压 `scale(1.3, 0.8)` 滑行 → 落位填色 | `ease-out` + `@keyframes pm-knob-r/l` / `pm-knob-thin-r/l` | 退色 `165ms`(开)/`130ms`(关)；滑行 `180ms`(标准)/`140ms`(细轨)；填色锁 `100ms`(开)/`200ms`(关) | `.pm-thin-fill`: `left center` | 两个开关共享 `tglFlip` 状态机，同步更新 `aria-checked`；自动轮播 `1150ms` |
| 08 Menu (`.pm-menu-wrap`) | 卡片从 `…` 圆钮原地先横拉后纵展；关闭时同步缩回淡出 | `ease-out` + `@keyframes pm-menu-open/close/fade/del` | 展开 `460ms`（容器 `290ms` + 内容淡入 `170ms`；`消去 #B20217` 延 `340ms` 从 `0.35` 加深）；关闭 `250ms` | `.pm-menu-card`: `top right` | `pointerdown` 切换，点击外部或菜单项触发 `menuClose`（`260ms` 清 `.closing`） |
| 09 Select (`.pm-sel-wrap`) | 箭头必经 `90deg` 转 `180deg` + 触发字纵滚 + 面板下拉与行错峰反转 | `ease-out` + `@keyframes pm-chev` / `pm-chev-rev` | 箭头与触发字 `130ms`；面板开 `150ms` / 关 `100ms`；行 `120ms`（开 `0/50/100ms`，关 `100/50/0ms`） | 默认居中 | 点击触发器开关，选行滚字并 `selClose`（`140ms` 清 `.closing`） |
| 10 Hover card (`.pm-hover-wrap`) | 灰胶囊纹丝不动，白 URL 胶囊从其背后 `translateY(44px) -> 0` 滑出 + 文本横移 `12px` | `ease-out` | 展开 `260ms`；收起 `150ms`（清理 `200ms`）；灰钮图标淡隐 `150ms` | 默认居中 | 同时绑定 `mouseenter`/`mouseleave` 与 `pointerdown` 点击切换 |
| 11 Search (`.pm-search-wrap`) | `clip-path: inset(0 160px 0 0)` 右向裁切 + 放大镜竖椭圆过冲落位 | `ease-out` + `@keyframes pm-pill-out/in`、`pm-mag-in/out` | 收起 `460ms`（锁 `470ms`）；展开 `380ms`（锁 `390ms`） | 放大镜柄 `left center` (`rotate(45deg)`) | `searchCollapsed` 切换；收起时放大镜 `scale(.55, 1.3) -> (.85, 1.12) -> (1, 1)`；展开时先 `scale(1.5, .75)`；自动轮播 `3200ms` |
| 12 D-pad (`.pm-dpad`) | 入场整体横呼 `scaleX(1.11)` + 四向五边形键**向外**拉伸并越过原位回弹 | `ease-out` + `@keyframes pm-dpad-breath` / `pm-dpad-up/down/left/right` | 入场 `560ms`；单键 `480ms`（`42%–54%` 达峰停顿，`84%` 反向越界回弹）；清理 `500ms` | 默认居中（键体用 `clip-path: polygon`） | `down +36/-8px`、`up -31/+9px`、`left -41/+7px`、`right +41/-7px`；自动轮播 `900ms` |

### 核心物理 / 曲线公式

- **统一 `ease-out` + 差异化时间锚点**：12 个控件全部采用纯 `ease-out`，不依赖复杂自定义贝塞尔或 JS 弹簧，而是靠 **多阶段时间编排** 与 **非对称开关时长**（如 Menu 开 `460ms` / 关 `250ms`、Hover 开 `260ms` / 关 `150ms`、Search 收 `460ms` / 开 `380ms`、Follow 开 `180ms` / 关 `150ms`）做出清晰机关手感。
- **典型机关关键帧摘录**：
  ```css
  /* 07 开关滑块中段横向挤压 */
  @keyframes pm-knob-r {
    0%   { transform: translateX(0)    scale(1, 1); }
    50%  { transform: translateX(11px) scale(1.3, 0.8); }
    100% { transform: translateX(22px) scale(1, 1); }
  }
  /* 08 菜单先横拉再纵展 */
  @keyframes pm-menu-open {
    0%   { opacity: 1; transform: scale(0.25); }
    30%  { transform: scale(1, 0.3); }
    63%, 100% { opacity: 1; transform: scale(1, 1); }
  }
  /* 12 十字键向外拉伸 + 84% 处越界回弹 */
  @keyframes pm-dpad-left {
    0%        { transform: translateX(0); }
    42%, 54%  { transform: translateX(-41px); }
    84%       { transform: translateX(7px); }
    100%      { transform: translateX(0); }
  }
  ```
- **交互接管协议（Auto-Play Yield）**：所有带自动演示的控件都在首次 `pointerdown` 时调用 `stopAuto(timer)` 永久停掉该控件自己的 `setInterval`，保证演示绝不与用户点击抢态。

### 何时复用 / 何时禁用边界

- **何时复用**：
  - 常规表单/导航控件（Tab、计数器、分页、关注按钮、下拉选单、搜索框折叠）想做出“一次点击、一个明确机关”的记忆点时，直接按需摘取单个控件配方。
  - 需要纯 CSS 实现带停顿与回弹的微交互且不引入物理库时，复用 `42%–54%` 峰值停顿 + `84%` 回弹越界的关键帧节奏。
- **何时禁用**：
  - 严禁把所有按钮统一套上 `scale(0.92)` 通用按压缩放来替代上述专属机关（会彻底抹掉本套风格的核心价值）。
  - Counter、Toggle、View format、Search 均带有 `busy` 状态锁（`160ms–470ms`），**不适合**要求高频连点零阻塞的金融交易/游戏连发按钮（若需连点须改写为可中断的状态机）。
  - 严禁在菜单删除项（`#B20217`）以外给其他控件随意加彩色。
