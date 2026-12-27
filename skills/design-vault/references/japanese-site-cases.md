# Japanese site cases — designnokoto pipeline

Source: designnokoto.com （デザインのこと）, ~4201 real Japanese official
sites, each with a one-sentence Japanese visual description, a mood tag
and a colour tag. This file is the intake layer of the vault pipeline,
not a link dump:

1. 收录卡 (this file): thumbnail + original-site link + site/author
   credit + mood/colour tags + description in our own words + 内核一句话
   + six-layer teardown. Gallery-style curation; no full-resolution
   asset dumps, no lifted illustration/copy, no site source.
2. 提炼 (styles/): a case whose core is reusable gets extracted into
   `styles/<name>/` with tokens/spec, registered in `styles/index.tsv`,
   credited to the original. Precedents: tamaken-01..06, panache-*.
3. 可运行 (gallery/): extracted styles ship a demo/control that can be
   operated by hand before it counts as done.

扒内核不扒皮：先整站后局部。Teardown order per case:

- 整体布局 layout: page skeleton, nav position, first-screen cut,
  section rhythm, scroll narrative, grid strict or deliberately offset.
- 画风系统 art style: line hand, flat vs watercolour bleed, character
  proportion and faces, paper-grain/texture layer.
- 构图逻辑 composition: where whitespace pushes the eye, vertical vs
  horizontal type division of labour.
- 配色比例 colour proportion: base share, where the accent is allowed,
  who gets the saturation.
- 字体层级 type hierarchy: mincho / handwriting / heavy gothic roles.
- 动效机制 motion: what moves, what deliberately does not, rhythm breaks.

If 内核一句话 cannot be written, only the skin was seen — do not file.

Mood word mapping for filtering: 温柔=やさしい 复古=レトロ 手绘=手描き
清爽=さわやか 时髦=おしゃれ 酷=クール 可爱=かわいい 简洁=シンプル
活泼=ポップ. Filter mood 1-2 + palette 1 + page type, pick 3-5.

Prompt package: HMuSeaB/prompt-compiler examples/designnokoto-reference.

## Cases

（尚无收录。第一批从真实 UI 任务的筛选结果里进，不为收而收。）
