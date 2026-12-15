# Design vocabulary (Topinspo)

Collected 2026-12-15 from Ian (@ianneo_ai), Design Vocabulary on
Topinspo: https://www.topinspo.design/vocabulary
Verified on the live site that day: 105 terms (the site claims "about
100"; the newest five are tagged "最新"). The term table below is a
directory index — term names and group tags in site order. The
sections around it (what it solves, how the site is organised, how to
use it, relation to this vault) are original observations and usage
notes written for this vault, not text copied from the site. The
interactive demos and the "对 AI 说" (Say to AI) prompt sentences stay
on the original site and are not copied here; open the term there to
use them. Nothing here enters `styles/index.tsv`.

Licence boundary: the term names and group tags are third-party
material reproduced here only as a directory index for reference;
rights in them remain with their author, and no permission to
republish the site's prompts or demos is claimed or implied (none are
copied). This file does not change the repository MIT licence as it
applies to the vault's own content, and the third-party index material
is not offered under that MIT licence.

## What it solves

The moment where an interface clearly looks wrong but the complaint
will not turn into words AI can act on: "it looks crowded", "there is
no focus", "it feels floaty and dirty". Instead of classifying terms
by knowledge area, the site filters by symptom. Pick the symptom
first and the candidate terms surface; each term then shows the fix
as a two-state before/after demo with one copy-ready sentence to send
to an AI.

## How the site is organised

- One continuous term directory on the left, no category headings;
  search box on top (shortcut `/`), 中/EN toggle top-right, URL
  unchanged by language.
- The only grouping is the symptom filter row （先看 / "Jump to").
  Tags overlap — most terms carry two — so these are entry points,
  not a taxonomy:
  - 最新 New (`feel=new`) — 5 terms, the most recently added
  - 看着挤 Cramped (`feel=cramped`) — 40
  - 没重点 No focus (`feel=no-hierarchy`) — 40
  - 发飘发脏 Muddy (`feel=muddy`) — 33
  - 动效生硬 Stiff (`feel=stiff`) — 17
  - 常见组件 UI patterns (`feel=hard-to-name`) — 33
  - AI 界面 AI UI (`feel=ai-ui`) — 23
  - 191 tag assignments across 105 terms.
- No per-term pages: the URL is `?term=<english-slug>` (e.g.
  `?term=proportional-inputs`, `?term=popover-vs-tooltip`), combined
  with the filter as `?feel=cramped&term=proportional-inputs`.
- Each term's detail card: interactive demo with a two-state toggle
  top-right (e.g. 全部平铺 vs 按需展开 for progressive disclosure),
  one status line under the demo, the term name, one sentence of
  explanation, then 对 AI 说 with a copy button. There is no separate
  "easily confused" section; the vs-terms （浮层与提示， 弹窗与抽屉，
  标签页与分段器， 开关与复选框） do their contrasting inside the
  two-state demo itself.

## How to use it

1. Name the symptom, not the solution: crowded, no focus, muddy,
   stiff — filter by that chip.
2. Scan the surviving terms for the one that matches what your eye
   already noticed; open it and flip the two-state demo to confirm.
3. Copy the 对 AI 说 sentence into the instruction, adapted to the
   page at hand. The sentence carries the term, so the AI stops
   guessing which detail you meant.

Relation to this vault: the 17 动效生硬 terms （缓动曲线， 弹簧动效，
错峰出场， 按压反馈， 共享元素过渡， 原点缩放， 数字滚动， …) overlap
[motion-vocabulary.md](motion-vocabulary.md). Inside the vault,
motion naming still follows motion-vocabulary.md (it carries in-repo
examples and the three-question frame); this index is the fallback
for UI-pathology words the vault does not carry — spacing, hierarchy,
component choice, AI-UI patterns. When a term here proves itself in a
vault page, write the lesson back into the relevant reference instead
of re-deriving it from the site each time.

## The 105 terms (site order, verified 2026-12-15)

Chinese names from the site's Chinese mode, English from its English
mode; both modes list terms in the same order.

| # | 中文名 | English | 症状组 |
|---|---|---|---|
| 1 | 内边距 | Padding | 看着挤 |
| 2 | 条目间距 | Gap | 看着挤 |
| 3 | 行高 | Line Height | 看着挤 |
| 4 | 亲密性 | Proximity | 看着挤、没重点 |
| 5 | 留白 | Whitespace | 看着挤、没重点 |
| 6 | 分割线与留白 | Divider vs Whitespace | 没重点、发飘发脏 |
| 7 | 键值对齐 | Key-Value Alignment | 看着挤、没重点、AI 界面 |
| 8 | 卡片底对齐 | Card Footer Alignment | 看着挤、没重点 |
| 9 | 列表悬挂对齐 | Hanging Indent | 看着挤、没重点 |
| 10 | 按内容配框宽 | Proportional Inputs | 最新、看着挤、没重点 |
| 11 | 视觉层级 | Visual Hierarchy | 没重点 |
| 12 | 字重 | Font Weight | 看着挤、没重点 |
| 13 | 字距 | Letter Spacing | 发飘发脏 |
| 14 | 等宽数字 | Tabular Numbers | 发飘发脏 |
| 15 | 标题平衡断行 | Text Balance | 发飘发脏 |
| 16 | 多行截断 | Line Clamp | 看着挤、发飘发脏 |
| 17 | 基线对齐 | Baseline Alignment | 没重点、发飘发脏 |
| 18 | 快捷键徽标 | Kbd Badge | 没重点、发飘发脏 |
| 19 | 中间截断 | Middle Truncation | 看着挤、没重点 |
| 20 | 行内代码 | Inline Code | 没重点、常见组件 |
| 21 | 相对时间 | Relative Time | 看着挤、没重点 |
| 22 | 长数字分段 | Number Grouping | 最新、看着挤、发飘发脏 |
| 23 | 强调色 | Accent Color | 没重点、发飘发脏 |
| 24 | 对比度 | Contrast | 发飘发脏 |
| 25 | 弱化文字 | Muted Text | 没重点、发飘发脏 |
| 26 | 语义色 | Semantic Color | 没重点 |
| 27 | 同色明暗阶 | Tonal Scale | 没重点、发飘发脏 |
| 28 | 禁用态 | Disabled State | 没重点、发飘发脏 |
| 29 | 危险操作 | Destructive Action | 没重点、AI 界面 |
| 30 | 状态指示点 | Status Dot | 没重点、发飘发脏 |
| 31 | 圆角 | Border Radius | 发飘发脏 |
| 32 | 同心圆角 | Concentric Radius | 发飘发脏 |
| 33 | 卡片套娃 | Nested Cards | 看着挤、发飘发脏 |
| 34 | 极细描边 | Hairline Border | 发飘发脏 |
| 35 | 视觉对齐 | Optical Alignment | 发飘发脏 |
| 36 | 叠加头像组 | Avatar Stack | 看着挤、常见组件 |
| 37 | 图标容器 | Icon Container | 没重点、发飘发脏 |
| 38 | 数字角标 | Count Badge | 看着挤、发飘发脏 |
| 39 | 画幅比例 | Aspect Ratio | 看着挤、发飘发脏 |
| 40 | 分段占比条 | Segmented Bar | 看着挤、没重点 |
| 41 | 迷你趋势线 | Sparkline | 看着挤、没重点 |
| 42 | 标签折叠 +N | Tag Overflow +N | 最新、看着挤、没重点 |
| 43 | 多层阴影 | Layered Shadow | 发飘发脏 |
| 44 | 遮罩层 | Scrim / Overlay | 没重点、发飘发脏 |
| 45 | 边缘渐隐 | Edge Fade | 看着挤、发飘发脏 |
| 46 | 吸顶层级 | Sticky Stacking | 发飘发脏、常见组件 |
| 47 | 悬浮操作栏 | Floating Action Bar | 看着挤、常见组件 |
| 48 | 层叠堆叠 | Card Stack | 看着挤、发飘发脏 |
| 49 | 拖拽浮起 | Drag Lift | 发飘发脏、动效生硬 |
| 50 | 冻结首列 | Frozen Column | 没重点、常见组件 |
| 51 | 浮层贴边翻转 | Flip on Collision | 最新、看着挤、常见组件 |
| 52 | 缓动曲线 | Easing Curve | 动效生硬 |
| 53 | 方向过渡 | Directional Motion | 动效生硬 |
| 54 | 弹簧动效 | Spring Motion | 动效生硬 |
| 55 | 错峰出场 | Staggered Entrance | 动效生硬 |
| 56 | 按压反馈 | Press Feedback | 动效生硬 |
| 57 | 共享元素过渡 | Shared Element Transition | 动效生硬 |
| 58 | 原点缩放 | Origin-Aware Scale | 动效生硬 |
| 59 | 悬停显现 | Hover Reveal | 看着挤、动效生硬 |
| 60 | 加载态按钮 | Loading Button | 看着挤、动效生硬 |
| 61 | 退场动效 | Exit Animation | 动效生硬、AI 界面 |
| 62 | 滚动吸附 | Scroll Snap | 发飘发脏、动效生硬、AI 界面 |
| 63 | 数字滚动 | Number Ticker | 动效生硬 |
| 64 | 长按确认 | Hold to Confirm | 动效生硬、常见组件 |
| 65 | 按钮主次 | Primary vs Secondary | 没重点 |
| 66 | 点击热区 | Hit Area | 看着挤、常见组件 |
| 67 | 空状态 | Empty State | 常见组件 |
| 68 | 即时校验 | Inline Validation | 常见组件 |
| 69 | 骨架屏 | Skeleton Screen | 常见组件 |
| 70 | 浮层与提示 | Popover vs Tooltip | 常见组件 |
| 71 | 弹窗与抽屉 | Modal vs Drawer | 常见组件 |
| 72 | 标签页与分段器 | Tabs vs Segmented Control | 没重点、常见组件 |
| 73 | 开关与复选框 | Switch vs Checkbox | 常见组件 |
| 74 | 命令面板 | Command Palette | 常见组件 |
| 75 | 便当盒布局 | Bento Grid | 没重点、常见组件 |
| 76 | 渐进式披露 | Progressive Disclosure | 看着挤、没重点 |
| 77 | 可搜下拉框 | Combobox | 看着挤、常见组件 |
| 78 | 输入框前后缀 | Input Affix | 看着挤、常见组件 |
| 79 | 组合按钮 | Split Button | 看着挤、没重点、常见组件 |
| 80 | 面包屑导航 | Breadcrumbs | 没重点、常见组件 |
| 81 | 步骤条 | Stepper | 没重点、AI 界面 |
| 82 | 选项卡片 | Option Card | 没重点、常见组件、AI 界面 |
| 83 | 分格验证码 | OTP Input | 看着挤、常见组件、AI 界面 |
| 84 | 就地编辑 | Inline Edit | 看着挤、发飘发脏、常见组件 |
| 85 | 密钥脱敏框 | Masked Secret Field | 发飘发脏、常见组件 |
| 86 | 区间滑块 | Range Slider | 没重点、常见组件 |
| 87 | 文件投放区 | Dropzone | 看着挤、常见组件 |
| 88 | 分栏拖拽条 | Resizer / Splitter | 发飘发脏、常见组件 |
| 89 | 字数限制提示 | Character Limit | 没重点、常见组件 |
| 90 | AI 输入框 | AI Composer | 常见组件、AI 界面 |
| 91 | 流式输出 | Streaming Output | 动效生硬、AI 界面 |
| 92 | 折叠思考过程 | Thinking Disclosure | 看着挤、AI 界面 |
| 93 | 引用标注 | Citation Marker | 发飘发脏、AI 界面 |
| 94 | 斜杠指令 | Slash Command | 常见组件、AI 界面 |
| 95 | 行内对比 | Inline Diff | 没重点、AI 界面 |
| 96 | 可撤销提示 | Undo Toast | 动效生硬、AI 界面 |
| 97 | 推荐提问 | Suggested Prompts | 常见组件、AI 界面 |
| 98 | 工具调用步骤 | Tool Call Steps | 常见组件、AI 界面 |
| 99 | 上下文标签 | Context Chip | 看着挤、AI 界面 |
| 100 | 人工确认节点 | Human-in-the-Loop | 没重点、AI 界面 |
| 101 | 结构化输出 | Structured Output | 没重点、AI 界面 |
| 102 | 幽灵补全 | Ghost Text | 看着挤、AI 界面 |
| 103 | 生成版本切换 | Regenerate / Variants | 看着挤、AI 界面 |
| 104 | 语音输入波形 | Voice Waveform | 动效生硬、AI 界面 |
| 105 | 划词操作条 | Selection Toolbar | 最新、看着挤、AI 界面 |

## Notes

- 最新 5 条：按内容配框宽、长数字分段、标签折叠 +N、浮层贴边翻转、
  划词操作条 — the list is still growing, so re-verify the count
  before citing it.
- The AI 界面 tag also catches 7 non-AI terms: 键值对齐、危险操作、
  退场动效、滚动吸附、步骤条、选项卡片、分格验证码. Treat the tag
  as the author's judgement call, not a definition.
- Entry point that brought this in: @ianneo_ai's 渐进式披露 post,
  2026-12-15 (https://x.com/ianneo_ai/status/2132749138332877069) —
  five export options flattened vs two core options with three tucked
  into Advanced options, annotated "5 options upfront · noisy" vs
  "2 core · 3 tucked away".

## Learned

这套教了我什么：词汇表按毛病入口、不按知识分类，说不出哪不对的人
先选症状、词自己浮出来；每个词配两态对照 demo 和一句能直接发给 AI
的话，词才从"认识"变成"能用"。vault 自己的词汇文件以后补词条，
照这个结构写。
