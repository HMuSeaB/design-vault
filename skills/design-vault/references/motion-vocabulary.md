# 动效词汇表 Motion Vocabulary

描述动效时先读这份，用统一的词，不要只说「动态效果」「飞入」「丝滑」。
数值与曲线不在这里，在 [motion-primitives.md](motion-primitives.md) 与各样式的
`DESIGN.md`；这份只管命名：看到一个效果能说出它叫什么，给 AI 下指令时一句话说清。

## 总框架：三个问题

任何动效都在回答三个问题，描述时逐个答：

1. **去向**：元素从哪来到哪去，眼睛跟不跟得住。
2. **走法**：同一条路径，它以什么速度曲线走。
3. **排队**：一组元素一起动时，时间上怎么安排。

句式模板一（转场与入场）：**什么元素 + 哪种去向 + 怎么动 + 怎么排队**。

- 「任务卡点击后用共享元素转场展开为弹窗，弹簧物理，内容交错 40ms 入场。」
- 「选中的标签沿抛物线 fly-to 日程列表，落点轻微过冲，其余列表项用布局动画让位。」

句式模板二（手势反馈）：**什么手势 + 什么反馈 + 强度**。

- 「按钮按下按压缩放到 0.96，松手弹簧回弹。」
- 「滑杆拖过界橡皮筋阻尼，松手吸附到最近档位。」

## 去向类

### 共享元素转场 shared element transition / container transform

定义：同一个元素从一个形态连续长成另一个形态，眼睛全程跟得住；
Material 把卡片展开为弹窗的版本叫 container transform（容器变换）。
仓库例子：最接近的是 `initMorphIcon` 的图标互变（`assets/ui-micro-controls.js`）
与 `styles/yu1dot-ui-transitions`（一个图标变另一个图标）；
完整的卡片展开为弹窗仓库暂无实现，不要假装有。
对 AI 说：「卡片点击用共享元素转场展开为弹窗，不要旧元素消失、新元素弹出。」

### 飞入目标 fly-to（抛物线飞入 / fly-to-cart）

定义：元素飞向一个目标位置并落进去，暗示「它被收进那里了」；
路径通常是抛物线。电商里同款叫 fly-to-cart（飞入购物车）。
仓库例子：颜料调色器的 Fly-Up Orb（`assets/ui-micro-controls.js` 的 Pigment Mixer 节）。
对 AI 说：「选中标签沿抛物线 fly-to 目标列表，落点带轻微过冲。」

### 形变 morphing

定义：形状本身连续变成另一个形状，位置可以不动。
仓库例子：`initMorphIcon`（`assets/ui-micro-controls.js`）、
`gallery/demo/yu1dot-ui-transitions.html`。
对 AI 说：「图标状态切换用形变，路径逐点过渡，不要交叉淡入冒充。」

### 硬切（反面教材）

定义：旧元素直接消失、新元素直接出现，没有交代来历。
不是一种效果，是没做转场。看到它先问：这里该用共享元素、fly-to 还是形变。
对 AI 说：「不要硬切，给这个状态变化一个去向。」

## 走法类

### 缓动 easing

定义：速度曲线，决定同一条路径走得假不假。匀速最假；
先快后慢是 ease-out，是拟物界面的默认入场走法。
仓库例子：SKILL.md 的 Guanmo ease token `cubic-bezier(0.16, 1, 0.3, 1)`。
对 AI 说：「入场用 ease-out，不要 linear 匀速。」

### 弹簧物理 spring

定义：不用时长描述，用刚度 stiffness 与阻尼 damping 描述运动，
天然带过冲与回弹。「顺滑好玩」基本等于弹簧。
仓库例子：观默的 `springValue` 弹簧积分器与 `rubberBand`
（`gallery/demo/guanmo-ui-moments-04.html`、`guanmo-ui-moments-05.html`，
参数见 SKILL.md 的 Guanmo 节）。
对 AI 说：「全站弹簧物理，刚度高、阻尼低，带轻微过冲，不要用固定时长 transition 代替。」

### 过冲 overshoot

定义：冲过目标一点再回来，是弹簧的标志动作；量大了就廉价、抖。
仓库教训：旧单弹簧过冲 1.56 已被禁用（见 SKILL.md），
任何缓动的第二控制点不得超过 1.45。
对 AI 说：「过冲控制在目标的百分之几以内，不要弹过头。」

## 排队类

### 编排 choreography

定义：一组元素一起动时的时间安排总称，谁先谁后、间隔多少、谁等谁。
对 AI 说：「先编排顺序：幕布、标题、卡片依次进场，不要整页同时动。」

### 交错 stagger

定义：同组元素依次错开几十毫秒进场，像多米诺，不是整块一起出现。
仓库例子：标题逐字入场 50ms stagger（SKILL.md 的 Page Curtain & Title Reveals 节）。
对 AI 说：「列表入场交错 40ms，单个元素只做淡入上移。」

### 布局动画 layout animation / FLIP

定义：元素增删或重排时，其余元素滑过去让位，而不是瞬移到新位置。
FLIP 是实现技术名（First、Last、Invert、Play），效果名是布局动画。
仓库现状：暂无 FLIP 实现；最接近的排队感是观默的 Domino Row
（`gallery/demo/guanmo-ui-moments-04.html`）。新增列表增删时应补布局动画，不要瞬移。
对 AI 说：「列表增删用布局动画让位，不要直接重排跳变。」

## 反馈类

手势碰到界面时，界面怎么回话。句式：什么手势 + 什么反馈 + 强度。

### 按压缩放 squash

定义：按下时元素被压扁一点、松手弹回，像按橡皮。
仓库例子：控件库按压 45ms 压到 scale 0.955、130ms 回弹
（`assets/ui-micro-controls.css`），`bindElasticButtons`（`assets/ui-micro-controls.js`）。
对 AI 说：「按钮按压缩放到 0.96，弹簧回弹。」

### 橡皮筋 rubber band（过界阻尼）

定义：拖过头时阻力越来越大，松手弹回原位或吸附到最近档位。
仓库例子：`initRubberSlider`（`gallery/controls.html` 等）、
`styles/returnsgd-rubber-slider`、观默的 `rubberBand`。
对 AI 说：「滑杆过界橡皮筋阻尼，松手吸附最近档位。」

### 磁吸 magnetic

定义：元素被光标或手指吸住，靠近时主动靠过来，离开时弹回。
仓库例子：`styles/returnsgd-magnetic-button`（按钮与文字视差移动）、
观默的 Magnet Grid（`gallery/demo/guanmo-ui-moments-04.html`）。
对 AI 说：「按钮磁吸光标，位移不超过按钮宽度的三分之一，离开弹簧归位。」

### 数字滚筒 odometer

定义：数字像里程表一样逐位滚动变化，而不是直接跳变。
仓库例子：观默的 Odometer（`gallery/demo/guanmo-ui-moments-04.html`）、
控件库 `initDigitRoll`（`assets/ui-micro-controls.js`，`gallery/controls.html` 有演示）。
对 AI 说：「计数变化用数字滚筒逐位滚动，不要直接换数字。」

### 涟漪 ripple

定义：点击处扩散一圈波纹，确认「点到了这里」。Material 的招牌反馈。
仓库例子：观默的 Ripple Pad（`gallery/demo/guanmo-ui-moments-04.html`）；
墨印章 `initInkStampAction` 是它的水粉版变体。
对 AI 说：「点击反馈用涟漪或墨印，不要只改背景色。」

## 氛围类

### 揭幕 curtain reveal

定义：一层幕布拉开露出内容，入场有仪式感。
仓库例子：画廊 split-horn 幕布（`gallery/index.html` 的 curtain token，
曲线见 SKILL.md 的 Page Curtain 节）。
对 AI 说：「首屏用揭幕，幕布打开后标题再入场，不要同时。」

### 遮罩揭示 mask reveal

定义：内容被一个形状的窗口裁着，窗口扩大或移动，内容才露出来。
仓库例子：草地 Welcome 的字形掩膜（`styles/jonychen-grass-welcome`、
`gallery/demo/jonychen-grass-welcome.html`）；画廊 hero 笔刷书写标题同理。
对 AI 说：「标题用遮罩揭示逐字露出，不要整行淡入。」

### 视差 parallax

定义：滚动或移动时前后层速度不同，制造纵深。
仓库例子：`styles/returnsgd-magnetic-button` 的按钮与文字视差移动
（`styles/index.tsv` 的 mood 描述）。
对 AI 说：「背景层视差慢于前景，幅度小，不要晕。」

### 环境循环 ambient loop

定义：没人操作也自己动的氛围动画。它不回应任何人，
和反馈类的区别就在这里：最容易腻，也最该被减动效关掉。
仓库例子：yu1dot motions 的 Ambient Toys（SKILL.md 的 Motion systems 节，
`styles/yu1dot-motions-44` 等）。
对 AI 说：「环境循环只做氛围，幅度克制，减动效时停掉。」

### 微光扫过 shimmer

定义：骨架屏上流动的高光，意思是「在加载」。
仓库现状：只有 skeleton 色值（`gallery/demo/yu1dot-card-grid.html`），
暂无 shimmer 动画实现；需要加载态时按此名补，不要用转圈冒充。
对 AI 说：「加载态用骨架屏加微光扫过，不要空白加转圈。」

## 不用这些词：对照表

- 「动态效果」太笼统：先分清是去向、走法、排队、反馈还是氛围，再用上面的词。
- 「飞入」分三种：元素长成新形态是共享元素转场；飞向目标落进去是 fly-to；
  一组元素依次进来是交错入场。说清是哪一种。
- 「丝滑」是结果不是指令：翻译成弹簧参数（刚度、阻尼、过冲量）再下指令。
- 「弹一下」要给量：过冲多少、回弹几次。量大了廉价，参考过冲一节的上限。
- 「高级感动效」不存在：高级来自去向交代清楚、走法克制、编排有先后。

## 减动效处置

`prefers-reduced-motion` 开启时：环境循环停掉、大转场（揭幕、共享元素、fly-to）
直接落到终态、交错入场取消间隔。反馈类保留但减幅。
这是底线，不是可选项；仓库第一批审计修复已按此落地，后续新增动效照此办理。
