# Animation repos for AI agents

Collected 2026-12-14 from one X post by @Hartdrawss
(https://x.com/Hartdrawss/status/2131758675211468849, 2026-12-12):
"GOATED open-source animation repos for AI agents", 14 repositories with a
demo video. Fetched main post only, no replies. This is a tooling index,
not a style: nothing here enters `styles/index.tsv`, and no repository was
individually audited at collection time. One-line descriptions below are
the collector's, recorded so an agent can pick a tool by job instead of
re-searching; verify licence, maintenance, and API against the repo itself
before adopting any of them.

## How to use this file

Pick by output type, not by fame. Programmatic video, web UI motion,
canvas/2D, and 3D are different jobs with different winners. The vault's
own motion systems (yu1dot, Guanmo) still govern demo pages; these repos
are for when a project needs an engine the vault does not carry, for
example rendering a video file or driving a canvas scene. Two entries are
genuinely incremental for this vault's owner: remotion-dev/skills (agent
skills for programmatic video) and motion-canvas (TypeScript explainer
animation). The rest mostly overlap ground the vault already covers and
are kept as a lookup list.

## Programmatic video

- [remotion-dev/skills](https://github.com/remotion-dev/skills) — Remotion's
  official agent skills for building videos in React. First choice when an
  agent has to produce an actual video file.
- [motion-canvas/motion-canvas](https://github.com/motion-canvas/motion-canvas)
  — TypeScript library for explainer-style animation, Manim's idea in the
  web stack, with a visual editor.
- [ManimCommunity/manim](https://github.com/ManimCommunity/manim) — the
  3Blue1Brown maths-animation engine, Python. Best for equation and
  geometry scenes.

## Web UI motion

- [motiondivision/motion](https://github.com/motiondivision/motion) — Motion,
  the successor to Framer Motion. The default React animation library.
- [juliangarnier/anime](https://github.com/juliangarnier/anime) — anime.js,
  small all-round tweening for DOM, SVG, and objects.
- [franciscop/ola](https://github.com/franciscop/ola) — minimal smooth-value
  interpolation; one job, tiny footprint.
- [jeremyckahn/shifty](https://github.com/jeremyckahn/shifty) — tweening
  engine with easing and interpolation primitives.
- [CreateJS/TweenJS](https://github.com/CreateJS/TweenJS) — older, stable
  tween library from the CreateJS suite; canvas-era heritage.

## Canvas, 2D, and export

- [jonobr1/two.js](https://github.com/jonobr1/two.js) — 2D drawing API over
  SVG, canvas, and WebGL with one scene graph.
- [konvajs/konva](https://github.com/konvajs/konva) — canvas framework for
  interactive 2D: drag, transform, layers. Editor-like UIs.
- [airbnb/lottie-web](https://github.com/airbnb/lottie-web) — plays
  After Effects exports (Lottie JSON) on the web.
- [mattdesl/gifenc](https://github.com/mattdesl/gifenc) — fast GIF encoder
  in JavaScript, for exporting canvas animation as GIF.

## 3D

- [lume/lume](https://github.com/lume/lume) — web 3D framework with
  declarative, DOM-like scene authoring.
- [blender/blender](https://github.com/blender/blender) — Blender itself.
  Listed for completeness; driving it from an agent is a project, not a
  library call.

## Learned

这套教了我什么：给 agent 的动画工具按产出物选（视频文件、UI 动效、画布、3D），名气排序帮不上忙；清单的价值在分工，不在数量。
