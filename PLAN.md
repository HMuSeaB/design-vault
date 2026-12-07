# Design Vault 计划

更新：2026-12-07

## 现状

- 仓库：https://github.com/HMuSeaB/design-vault，演示站 https://hmuseab.github.io/design-vault/
- main：dfc29452，81 套 / 80 页演示
- PR #3（motions 第 2 页 10 套）：已合并
- PR #4（elastic-ui Batch 1 重建，分支 elastic-ui-rebuild，commit d0180b9a）：已关闭、未合并；main 里 elastic-ui 是用户自己的版本（Tabs 用 standalone 弹跳 + i18n + 计数）
- PR #5（Batch 2，分支 batch-2-rebuild，commit b222b3ba，12 个文件）：待审
- 本地工作目录：main@dfc29452 + Batch 2（12 个文件）；PR #5 合并后重同步
- 用户本地只改 Tabs 的文件（workspace/user/files/yu1dot-elastic-ui.html）从未推送，不是 PR #4

## 下一步（按顺序）

1. PR #5 审阅/合并（用户）
2. 合并后从 main 重同步本地
3. 核 main 里 elastic-ui 除 Tabs 外其余 7 个组件（下载、摇杆、指示器、按钮、信号灯、日期、Radio），对照帧文档逐个核，没按文档改的按重建版补
4. 删掉 elastic-ui-rebuild 远程分支（已关闭未合并，内容被用户那版取代）
5. Batch 3：motions 第 3–8 页，还剩 56 个，一页一批（先看后做，标明目测时长）
6. 未定的两件事：10 个设计技能装哪几个（taste-skill、hallmark、jakubkrehel 三个、diagram-design 优先）；yuidot.net 黑白切换那两个选项
7. MEMORY.md 超预算，Design Vault 条目已瘦身，完整计划改放本文件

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
- 文件里不用；禁用的弹簧曲线、transition: all、宽动画、平台 emoji 都不许出现
- 新分支 + PR 审阅，绝不直接推 main
- Tabs 最终结论：关是激活块向左滑盖过原地不动的左标签；加是新标签从灰面板后面向上弹出来（左下角为原点整体缩放 0 → 1.09 → 0.985 → 1，约 220ms）
- 动效两套体系不可统一：yu1dot 纯 CSS 时间线，观默 JS 弹簧物理
