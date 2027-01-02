# Design Vault Scripts Index

All automation scripts live in `scripts/` and fall into three clear lifecycles.

## 1. Core Build & Quality Gates (run routinely / in CI)

| Script | Purpose | Dependencies |
| :--- | :--- | :--- |
| `check_all.py` | Single-command gatekeeper: bundle sync, VM smoke, demo/index SOT, `dv-motion`, `## Learned` ratchet, portable paths, and optional sibling sync | stdlib + `PyYAML` + `node` |
| `build_controls.py` | Builds Core & Full bundles from `skills/design-vault/src/` into `assets/` (`--check` for read-only verify) | stdlib |
| `check_controls.py` | 4-gate verifier for micro-controls (bundle sync, JS syntax + Core/Full/Classic-Physics VM smoke, HTML balance, 4-layer CSS discipline) | stdlib + `node` |
| `generate_demos.py` | Generates managed `gallery/demo/<slug>.html` from `styles/index.tsv` + `DESIGN.md` (skips `HAND_BUILT_DEMOS`) | `PyYAML` |
| `audit_demos.py` | Verifies token drift, i18n coverage, 4-way index alignment, and `AGENTS.md` `dv-motion` compliance | `PyYAML` |
| `build_demo_manifest.py` | Rebuilds `gallery/demo/demo-manifest.js` from `styles/index.tsv` and `gallery/demo/*.html` | `PyYAML` |
| `sync_experiments.py` | Syncs standalone experiments/worlds from sibling `../design` (`DV_DESIGN_SRC` env override, `--check` for SHA-256 verify) | stdlib |

## 2. Source Ports & Hand-Written Demo Data Modules (run only when upstream changes)

| Script | Purpose |
| :--- | :--- |
| `port_repo_demos.py` -> `repo_demos.py` | Ports `yui540/css-animations` (MIT) demos into Python data module |
| `port_chocolatecake.py` -> `chocolatecake_demos.py` | Ports `yui540/ChocolateCake` (MIT) demos into Python data module |
| `port_sakuga.py` -> `sakuga_controls.py` | Ports `finktheartist/sakuga-vfx` (MIT) controls into Python data module |
| `yui_pages.py` | Hand-written layout preview generators imported by `generate_demos.py` |
| `sig_builders/*.py` | Modular signature stage builders split by style family (`guanmo`, `yu1dot_sets`, `yu1dot_motions`, `stringers`, `physics_panache`) |
| `signatures/*.html` | Externalized HTML/CSS/JS signature fragments loaded by `generate_demos.py` (inline `<script>` syntax-checked by `check_all.py`) |
| `generate_styles.py` | Historical style scaffold helper |
| `unpack_motions.mjs` / `verify_motion.mjs` | Source-unpack and Playwright motion timing verifier (uses `PLAYWRIGHT_CORE` / `PLAYWRIGHT_CHROME` env overrides) |

## 3. Offline Media & Visual LookDev Tools (local authoring only, not needed in CI)

| Script | Purpose | Optional Dependencies |
| :--- | :--- | :--- |
| `cinemagraph.py` (+ `cinemagraph_presets.json`) | Interactive ROI annotator and seamless 10s loop generator for `window/` | `opencv-python`, `numpy`, `ffmpeg` |
| `living_scene.py` | Generates control maps and scene metadata for `eaves/` | `Pillow`, `opencv-python`, `numpy` |
| `build_stage3d_assets.py` | Chroma-keyed multi-plane foliage/boat extractor for `eaves/` | `Pillow`, `opencv-python`, `numpy` |
| `analyze_optical_video.py` | Optical focus, roll, vorticity, and exposure analyzer | `opencv-python`, `numpy` |
| `drift_composite.py` | AI image-edit pixel drift detector and feathered ROI compositor | `Pillow`, `numpy` |
