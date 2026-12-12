# Design Vault 计划

更新：2026-12-07

## 现状

- 仓库：https://github.com/HMuSeaB/design-vault，演示站 https://hmuseab.github.io/design-vault/
- 规模：101 套风格 / 100 页演示（含全站 zh/ja/en 切换与 `scripts/audit_demos.py` 静态 i18n 校验）
- PR #3（motions 第 2 页 10 套）：已合并
- PR #4（elastic-ui Batch 1 重建，分支 `elastic-ui-rebuild`）：已关闭、未合并；`main` 中 `elastic-ui` 为用户版本（Tabs 用 standalone 弹跳 + i18n + 计数）
- PR #5（Batch 2 5 套视频风格重建，5 个签名已拆入 `scripts/signatures/`）：已合并（含合入后滑轨回流与窄屏高度微调）
- PR #6（本计划文档）：已合并
- PR #7（`press-mechanisms` 边界反馈与自动播放让位于点击）：已合并

## 下一步（按顺序）

1. 核查 `main` 里 `elastic-ui` 除 Tabs 外其余 7 个组件（下载、摇杆、指示器、按钮、信号灯、日期、Radio），对照帧文档逐个核对并补齐差异
2. 清理已废弃远程分支（`elastic-ui-rebuild`、`batch-2-rebuild`、`add-plan`）
3. Batch 3：motions 第 3 页已完成（#48、#45、#44、#52、#62、#63、#64、#65、#67、#68，PR #9 待审）；第 4 页已完成（#69、#76、#60、#59、#58、#57、#55、#53、#56、#28，本地已建未推，待审）；第 5–8 页还剩 36 个，一页一批（先看后做，标明目测时长）
4. 未定的事：`yuidot.net` 黑白切换那两个选项。设计技能已定：`hallmark` + `jakubkrehel` 三个（better-motion / better-typography / better-ui）已装（2026-12-07，MIT，仅供 Muse 用，不进项目）；`taste-skill`、`diagram-design` 未装

## 新来源（待评估，2026-12-07）

### topinspo.design

- Ian 运营的设计灵感策展站，聚合 X/Twitter 上的优秀设计，不是只放他自己的作品
- 分类：All、Web、Branding、Product、Motion、Illustration、3D、Print；中英文切换
- 三列瀑布流卡片，图片或循环视频，标题 + 原作者 @ + 分类
- 点卡片开弹窗看详情，分享链接形如 https://topinspo.design/?post=nickpyl-leverage-close-drag-slider，弹窗里有 View source 回原帖
- 用法：长期挑设计的新来源；按 Motion / Product / Web 筛，喜欢的先找原帖，再按 CONTRIBUTING 流程收 tokens
- 首页顶部例子：Leverage Close Drag Slider（@nickpyl，Product）、Textured Space Cards Carousel（@rakshaa_t，Motion）、Brink Podcast Tunnel Onboarding（@gow88_，Product）、Gallery 24 Editorial Grid（@rronberishagrit，Web）、Liquid Glass Refractor Orb（@jiiwonlee，3D）

### heydamir 帖子（https://x.com/heydamir/status/2128111955277717590，2026-12-02）

- 接活广告 + 16 秒作品集短片（1920x1080，60fps），556 赞
- 4 个网页待定收不收、按什么形式收（整页风格，不是微动效）：
- Beacon：蓝色蚀刻版画风灯塔落地页，衬线大标题 "Catch every incident before your users do"
- margin：落地页做成一本翻开的书，七章，紫色点缀，quiet editor
- LaunchBlitz：黑底 + 粉色圆点闪电，打币应用落地页 + 仪表盘
- Ember：深色发票 SaaS，"Invoices that chase themselves"，圆点拼成的纸飞机
- 27 毫米硬件小玩意（"What fits inside 27 millimeters"）与网页无关，不收

## 规则（硬的）

- 6 份逐帧细节文档是重建的唯一依据，不按旧审计报告；细节不到位不重建
- 禁用的弹簧曲线、transition: all、宽动画、平台 emoji 都不许出现在代码与演示文件里
- 新分支 + PR 审阅，绝不直接推 main
- Tabs 最终结论：关是激活块向左滑盖过原地不动的左标签；加是新标签从灰面板后面向上弹出来（左下角为原点整体缩放 0 → 1.09 → 0.985 → 1，约 220ms）
- 动效两套体系不可统一：yu1dot 纯 CSS 时间线，观默 JS 弹簧物理
