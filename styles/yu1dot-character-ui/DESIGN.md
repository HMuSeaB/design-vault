---
version: 1
name: yu1dot Character UI
slug: yu1dot-character-ui
kind: motion
mode: light
mood: warm brown on cream, two pages of character controls, 9-second loop
source: "yui. / ゆいどっと (@yu1dot) X post 2026-11-21, https://x.com/yu1dot/status/2123969712036196696 - 'UIにキャラクターを取り入れると生きてる感じ出て好き。' (I like how putting a character into a UI makes it feel alive), 0:20 video. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#FFFFFF"
  card: "#FFFFFF"
  element: "#2C2C2C"
  character-brown: "#9D8770"
  track-fill: "#C5B5A6"
  track-base: "#E5E0DA"
  stamp-bar: "#E0D9CF"
  window-cream: "#EDEDE5"
  iris: "#D5A664"
  blush: "#FDEADA"
  hair: "#BEB2A6"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 13px, fontWeight: 400, lineHeight: 1.3 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 20px, fontWeight: 700, lineHeight: 1.2 }
spacing:
  grid-gap: 16px
  card-padding: 24px
rounded:
  card: 28px
  button: 16px
  pill: 9999px
---

# Design System: yu1dot Character UI

Source: yui. / ゆいどっと (@yu1dot), 2026-11-21. One sentence, one demo: putting a character into a UI makes it feel alive. The video is a long horizontal strip of two pages, four cards each, sliding sideways on a 9.0-second loop, with a fixed "yei." top bar and a fixed "yuidot" bottom bar. The video itself is not redistributed here. The brown (#9D8770) was sampled from the cat fill in the video frames.

## 1. Visual Theme

White field, warm brown outlines, a chibi girl with grey-brown hair and one round brown cat. The cat is a hand-drawn flat blob: a horizontal ellipse body, two small triangle ears with cream inners, a short curved tail, five eye variants, and a small white w mouth. The signature "yei." sits at the top in a handwritten brown script, and a small cat-head mascot with "yuidot" sits at the bottom; both bars are fixed and never slide with the card strip. Cards are white with a thick brown rounded border (about 19px at the 1662px video canvas, corner radius about 110px by estimate).

## 2. Motion Principles

- The character is the control, not a decoration. The cat is the progress knob, the stamp, and the switch. Remove the cat and the control has nothing left; that is the test.
- One master clock. Every card runs on the same 9.0-second loop: page 1 visible 0-3.1s, slide out 3.1-4.3s, page 2 visible 4.3-7.6s, slide back 7.6-8.8s. All motion is a pure CSS timeline with fast-start gentle-settle ease-outs; overshoot lives in multi-stop keyframes, not in the easing.
- The character reacts to state. Loading shows the cat waiting, done shows the cat sparkling, a tap shows the cat saying something. Every state has a face.
- Whole-blob motion only. The cat never moves an ear, a tail, or a claw on its own. All cat motion is the whole blob translating, scaling, or rotating, or an eye-shape swap. The tail only tilts with the body.
- Speech is part of the UI. The character speaks in small bubbles: ここをタップ！ (tap here!), 読み込み中… (loading…), できた！ (done!). The words are the feedback, not an extra label.

## 3. The 8 Cards

Two pages, 2 by 2 each, sliding horizontally as one strip. The strip translates; it is not a camera push. After settling, cards land back at exactly the same screen positions.

Page 1:
| # | Name (Japanese) | What moves |
|---|---|---|
| 01 | Moving icon (動くアイコン) | a round chibi girl avatar, essentially still, blinking twice per 9s (at 200ms and 2400ms) |
| 02 | Mouse follow (マウス追従) | a brown cat leaning about 3px sideways and 8px up toward a fake cursor, with about 0.2-0.8s lag, never following it |
| 03 | Progress bar (プログレスバー) | an inchworm crawl: stretch, contract, hold, twice to the right end, then a hard jump back to the left in one frame |
| 04 | Stamp, relaxed (スタンプ だら〜ん) | a ring stamp that fades out, re-lands small, overshoots, and shatters a grey bar into fragments flying diagonally outward |

Page 2:
| # | Name (Japanese) | What moves |
|---|---|---|
| 05 | Loading (読み込み中) | a segmented bar (21%, 44%, 52%+) with three text states and one cat climbing the card's border corners |
| 06 | Stamp, failed (スタンプ だめだ〜) | a ring stamp with x x eyes and four crosses around it; lands about 4600ms out of phase with the relaxed stamp |
| 07 | Character switch (キャラクター切り替え) | a window whose shutters close, the cat swaps behind frosted glass, and the shutters reopen on an awake cat |
| 08 | Narrator (画面の解説役) | a large cropped cat typing three bubble lines, eyes switching dots to closed lines to stars, squashing down then springing up on each line change |

## 4. Colour Palette and Roles

- Background #FFFFFF: the whole field.
- Card #FFFFFF: each control sits on a white card with a thick #9D8770 border.
- Element #2C2C2C: outlines, near-black.
- Character brown #9D8770: the cat fill, sampled from the frames.
- Track fill #C5B5A6: the filled part of the progress track.
- Track base #E5E0DA: the unfilled part of the progress track.
- Stamp bar #E0D9CF: the grey bar behind the landing stamp, and the pale crosses.
- Window cream #EDEDE5: the window interior and the cats' inner ears.
- Iris #D5A664: the girl's amber irises.
- Blush #FDEADA: the girl's pale pink blush.
- Hair #BEB2A6: the girl's grey-brown hair.
- The amber, pink, and cream are part of the character and its window, not decoration added on top; the palette is still only brown, white, and those three warm accents.

## 5. Components

- Avatar: a black thick-outline circle with a Q-version girl head inside: grey-brown bob with straight bangs, one small black bow on the left, cream face, amber irises with black pupils, thin black upper eyeliner, pale pink blush, small o mouth. The head is essentially still (about 2px of drift, no tilt); the only motion is two blinks per 9s, 2200ms apart, each closing for about 100ms and fully closed for about one frame.
- Follower: a brown blob cat (triangle ears with cream inners, two white vertical-ellipse eyes, short curved tail, no mouth) and a fake cursor, a brown-outlined hollow triangle arrow pointing down-right. The cursor travels left-middle, up-left, top (holds 1000-1800ms), down-left, back to left-middle over 0-3000ms. The cat barely moves: about 3px sideways and 8px up over 3s, a slight lean toward the cursor with lag, its body stretching about 5% mid-segment. Eyes, ears, and tail have no independent motion.
- Progress bar: a horizontal track, pale grey #E5E0DA base, mid-brown #C5B5A6 fill running from the left end to the slider's left edge, no percentage digits anywhere. The slider is one dark-brown #9D8770 soft blob with two white dot eyes at its front-right. Inchworm crawl, two steps per cycle: stretch (front edge extends right), contract (rear edge catches up, becomes round, holds), stretch, contract, stop at the right end, then a hard jump back to the left end in one frame, no slide. Fill zeroes instantly on the jump.
- Stamp, relaxed: a thin brown ring with bold brown だら〜ん on top and half a brown blob cat below (small triangle ears, closed-line eyes, white small w mouth). The stamp never rotates; it scales from its centre only. Cycle: normal, fade out 700-800ms, gone until 1100ms, reappear as a tiny dot at 1200ms, back to normal size at 1300ms, overshoot bigger than normal at 1400ms while a pale grey horizontal bar appears behind it, settle at 1500-1600ms with the bar spanning behind, then the bar shatters into 2-3 curved fragments flying diagonally outward and fading over 1600-2400ms.
- Stamp, failed: the same-size ring with だめだ〜 and a cat with white x x eyes and a white small w mouth, plus four crosses around it (small top-left, small top-right, large bottom-left, small bottom-right, dark brown and pale grey). Cycle, about 4600ms out of phase with the relaxed stamp: shown with crosses, crosses fade, stamp fades, gone, reappears, overshoots, a large soft pale-grey halo ring appears behind it and fades while the four crosses reappear bigger than the first round (the top two especially large, top edges clipped by the card), halo gone, crosses shrink and fade 4 to 2 to 1 bottom-left, stamp still with no crosses.
- Loading: a small horizontal bar (pale grey #E5E0DA base, dark brown #9D8770 fill from the left) with one line of brown text above it, and one brown blob cat peeking from the card border's corners (triangle ears with cream inners, two white vertical-ellipse eyes), most of its body hidden outside the border. Segmented loading, not uniform: 4400-5200ms text 読み込み中, fill 21%, cat peeks from the bottom-right corner tilted; 5100-5400ms text fades, fill eases 21% to 44%, cat disappears; 5400-7000ms text あと半分, fill 44% still, cat hangs upside-down from the top-left corner sliding slowly right along the top edge; 7000-7400ms text fades, fill grows again toward 52%, cat disappears; 7400ms onward text もうちょっと, fill about 52% and still growing, cat at the bottom-left corner with only ears and top of head showing. What happens past 7600ms is unobservable: the card slides out, so the rebuild stops at about 52% with no invented 100% state and no invented top-right cat.
- Window: a window with a brown border, cream #EDEDE5 interior, one shutter on each side (each split into upper and lower panes), hinges on the outside, the cat inside with its tail sticking out on the right. Open with the cat asleep (closed-line eyes, "Z z" floating upper-left, tail visible); shutters swing inward to close over 5500-5800ms; closed 5800-6900ms as a four-pane window with the cat visible only as a blurred brown shadow through frosted glass, roughly centred, basically still; reopen 6900-7200ms; fully open with the cat awake (two white vertical-ellipse eyes, no "Z z", tail still on the right). The swap itself happens behind the frosted glass and is never directly visible. This card has no speech bubble.
- Narrator: one very large brown blob cat, only head and shoulders visible, bottom cropped by the card's lower edge, triangle ears with cream inners, white w mouth; above its head a rounded bubble (brown outline, white fill, small tail pointing down at the cat); the card's label 画面の解説役 sits at the top of the card. Three lines, typing, eye switches, and squash-bounce bound together, each line change about 300-400ms: ここをタップ! with two small white dot eyes; the cat squashes down then springs up, eyes switch to closed lines, the bubble width swaps instantly to the new text width, and 読み込み中… types out character by character; then できた! with two white four-point star eyes, the same squash-then-spring and typing.

## 6. Never

- Never put a character next to a control and call it character UI. The character must be the knob, the stamp, or the switch itself.
- Never use a cat emoji. The cat is a drawn flat brown blob with five eye variants; the platform emoji is the wrong shape and the wrong idea.
- Never let a state go faceless. Loading, done, and failed each get a face or a word.
- Never show a percentage on the progress bar. The video has no digits anywhere on the track.
- Never make the follower actually follow the cursor. It leans about 3px and 8px with lag; following it would be a different control.
- Never give the window card a speech bubble, and never show the cat swap directly. The swap hides behind frosted glass.
- Never invent the loading bar's 100% state. It stops at about 52% with the bottom-left cat; what comes after is unobserved.
- Never copy the video frames as stills and call it the design. The design is the motion; open the original post to see it move.

## 7. Use for

Avatars, progress bars, loading states, stamps, and switches on web or mobile, wherever the interface should feel alive instead of mechanical. Pick one control, put the character inside it, and give every state a face or a word. Pairs with styles/yu1dot-elastic-ui/DESIGN.md for the spring, and with styles/yu1dot-character-animations/DESIGN.md for the same author's creature animations.

## 8. Notes and approximations

- The cursor's path during 3100-8900ms is unobservable (the card is off screen); the rebuild holds it at its left-middle rest pose there.
- Whether the loading bar reaches 100%, what its text and cat become then, and whether the cat appears at the top-right corner are all unobservable; the rebuild stops at about 52%.
- The slide distance has no exact value (about two card-column widths, about 1600px in the video, about 100px of motion-blur error); the rebuild slides one page width of its own strip.
- The card corner radius, about 110px, is estimated from the border curve, not exact.
- Whether the two stamps are one component with two instances or two independent components cannot be told from the video; the rebuild treats them as two independent cards with a 4600ms phase offset.
- The narrator cat's slow sink during 5400-7000ms is a few pixels, near measurement noise; the rebuild omits it. The avatar's about 2px drift is likewise omitted; the head is treated as still.
- The progress slider's motion past 3000ms was never measured (the card slides out at 3100ms); the rebuild continues the inchworm pattern in three further rounds of the same shape and returns to the 0ms state at the 9s wrap so the loop is seamless.
- The loading cat's exact corner positions and the window shutters' swing angles are eyeballed from the frames, not measured; the cat's slide along the top edge is scaled from the measured 60px.
- The 1fps overview frames carry about a 0.4s selection offset; all times here follow the 10fps set.

## Learned

这套教了我什么：角色不用大，缩进控件里当一个小动作，界面立刻就活了。

## Motion Anatomy & Engineering Recipe

以下参数均直接提取自 [yu1dot-character-ui.html](file:///d:/4rchive/Code/design-vault/gallery/demo/yu1dot-character-ui.html) 实测源码。

### 实测动作拆解表

| 卡片 / 控件 | 驱动机制 | 核心原语 / 关键帧（全部绑定 `9s` 单主时钟） | 关键帧窗口（占 `9000ms` 比例） | 曲线 | 支点 & 状态机触发 |
|---|---|---|---|---|---|
| 两页横滑长带 `.cu-strip` | CSS `@keyframes` | `cu-track`：3 页宽（`width: 300%`，第 3 页复制第 1 页实现无缝首尾衔接）`translateX(0 → -30.7% → -33.333% → -64% → -66.667%)` | P1 停留 `0–34.4%`，滑出 `35.6–47.8%`，P2 停留 `47.8–84.4%`，滑回 `85.6–97.8%` | `cubic-bezier(0.87, 0.05, 0.02, 0.97) infinite` | 视口左对齐；Play/Pause 切换 `.cu-live`，Page 1/2 按钮暂停并锁定 `translateX` |
| 01 動くアイコン（头像） | CSS `@keyframes` | `cu-av-open` / `cu-av-closed`：仅双目开合 `opacity` 切换，头部完全静止 | 两次眨眼：`2.2%`（`~198ms`）与 `26.7%`（`~2403ms`），每次闭眼约 `1.1%–2.2%`（`100–200ms`） | `linear infinite` | SVG 图层原地切换 |
| 02 マウス追従（跟随猫） | CSS `@keyframes` | `cu-cursor` 5 点路径 `(30,80)→(50,30)→(100,18)→(40,100)→(30,80)`；`cu-lean` 滞后微倾 `translate(-2px,-5px) scale(1.03)`（绝不追着指针跑） | 光标运动 `0–33.3%`（顶部停留 `11.1%–20%`）；猫体滞后倾斜峰值在 `20%` | `linear infinite` | 元素中心；整体团块微移，耳/尾无独立动画 |
| 03 プログレスバー（尺蠖） | CSS `@keyframes` | `cu-prog-slide` 交替拉伸 `scaleX(1 / 0.99)` 与收缩 `scaleX(0.548→0.507→0.497)` 推进 `left: 26.3%→50.6%→75.9%`，再单帧硬跳回 `1.0%`；`cu-prog-fill` 同步 `scaleX` 并归零 | 第 1 轮跳回在 `24.4% → 25%`（约 `54ms` 瞬回），后续按相同尺蠖节拍循环至 `100%` 首尾闭合 | `linear infinite` | 轨道与滑块均为 `transform-origin: left center` |
| 04 スタンプ だら〜ん | CSS `@keyframes` | `cu-stamp-relaxed`：淡出→消失→极小重现 `scale(0.05)`→`scale(1)`→单次过冲 `scale(1.1)`→落定 `scale(1)`；`cu-stamp-bar` 闪现后 3 块碎片 `cu-frag1/2/3` 斜向飞散 | 消失 `8.9–12.2%`，落地过冲 `13.3–17.8%`，碎片飞散 `17.8–26.7%`（最大位移 `±30px, ∓22px, ±30°`） | `linear infinite` | 印章中心（仅缩放，零旋转） |
| 05 読み込み中（分段加载） | CSS `@keyframes` | `cu-load-fill` 分段推进 `scaleX(0.21 → 0.44 → 0.47 → 0.52)`；3 段文案 `t1/t2/t3` 切换；`cu-load-cat` 在 3 个边角闪现（右下 `-18°` → 左上倒挂 `180°` 横滑 `left: 4.9%→12.8%` → 左下 `0°`） | `48.9–57.8%` (`21%`) → `65.6–77.8%` (`44%`) → `83.3–100%` (`52%`，不编造 `100%`) | 进度条 `cubic-bezier(0.87, 0.05, 0.02, 0.97)`；文案/猫 `linear` | 进度条 `transform-origin: left center`；猫身超出卡片被 `overflow: hidden` 裁切 |
| 06 スタンプ だめだ〜 | CSS `@keyframes` | `cu-stamp-fail` 与放松印章相位错开约 `50%`（`4.5s`）；落地后 `cu-halo` 柔光圈扩散淡出，四周 4 枚叉号 `cu-cross-tl/tr/bl/br` 放大（上 `1.5×`、下 `1.2×`）后逐个消退 | 消失 `58.9–63.3%`，落地过冲 `64.4–71.1%`，光圈 `66.7–75.6%`，叉号依次在 `78% / 80% / 82.2%` 消失 | `linear infinite` | 印章中心；与 04 形成错峰节奏 |
| 07 キャラクター切り替え | CSS 3D `@keyframes` | `perspective: 320px`；左右百叶窗 `cu-shut-l/r` 3D 翻合 `rotateY(∓155deg ↔ 0deg)`；关窗期 `cu-win-shadow`（`blur(2px)`, `opacity: 0.4`）显现，睡猫切醒猫 | 关窗 `61.1–64.4%`（`~300ms`），闭窗保持 `64.4–76.7%`，开窗 `76.7–80%` | 窗扇 `cubic-bezier(0.87, 0.05, 0.02, 0.97)`；角色/剪影 `linear` | 左扇 `transform-origin: left center`；右扇 `right center`（外侧合页） |
| 08 画面の解説役（解说猫） | CSS `@keyframes` | `cu-nar-squash` 每次换台词先压扁 `scale(1.06, 0.88)` 再弹起 `scale(0.97, 1.05)` 回正；同步切换三套眼型（点/闭眼/星）与气泡，文本用 `clip-path: inset(0 100% 0 0 → 0)` 打字显现 | 两次切词分别在 `56.7–60%` 与 `78.9–82.2%`（各约 `300ms`） | `linear infinite` | 猫体 `transform-origin: bottom center`（贴底弹跳） |

### 核心物理 / 曲线公式

- **零 JS `rAF` 单主时钟架构**：全部 30+ 条 `@keyframes` 统一绑定 `9s infinite` 周期，仅用 JS 切换 `.cu-live` 类或执行 `offsetWidth` 强制回流重播，确保 8 张卡片与翻页长带永不失步。
- **主缓动与节点过冲分工**：
  - 宏观位移与机械合页（翻页长带 `cu-track`、分段加载条 `cu-load-fill`、百叶窗 `cu-shut-l/r`）使用 `cubic-bezier(0.87, 0.05, 0.02, 0.97)`。
  - 角色微表情、印章落地（`0.05 → 1 → 1.1 → 1`）、尺蠖伸缩与解说猫挤压（`1 → 1.06×0.88 → 0.97×1.05 → 1`）使用 `linear` 搭配高密度百分比节点精确卡帧。
- **无缝循环长带公式**：3 列等宽容器（`width: 300%`，单页 `flex: 0 0 33.333%`）在 `0% → -33.333% → -66.667%` 走完 P1→P2→P1 克隆页后瞬回 `0%`，消除反向回拉感。

### 何时复用 / 何时禁用边界

- **推荐复用**：品牌 IP 化控件（加载页、空状态、签章反馈、新手引导气泡、状态切换开关），当需要角色“直接充当控件本体”并用纯 CSS 零脚本开销同步多状态时直接套用对应 `@keyframes`。
- **严禁使用**：
  - **把角色当成静态贴纸摆在标准按钮旁边**：若删掉角色控件依然完整，即不符合本体系“角色即控件”的设计准则。
  - **给角色拆出独立肢体骨骼动画**（如单独甩尾巴、独立抖耳朵）：本体系坚持“整体团块形变 + 眼型切换”的低成本表达。
  - **强行补全未观测状态或堆砌数字**：如给尺蠖进度条加百分比文字，或为 05 加载条编造 100% 庆祝态，都会破坏原设计的克制留白。
