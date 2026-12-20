---
version: 1
name: Gouache UI Kit 2×2
slug: gouache-ui-kit-2x2
kind: motion
mode: light
mood: "2x2 production-ready Gouache UI controls on warm paper: draggable impasto slider, droplet-burst switch, wax-seal submit button, and corner-fold pin card (backed directly by ui-micro-controls.core)"
source: "Original (HMuSeaB, Design Vault Gouache UI Kit · controls #51-#54 directly backed by ui-micro-controls.core.{css,js})"
colors:
  background: "#FAF6EE"
  card: "#FFFFFF"
  element: "#2E2A27"
  element-dim: "#8A8178"
  element-faint: "#EFE8DC"
  accent: "#E86A58"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "Noto Sans JP, system sans, sans-serif", fontSize: 13px, fontWeight: 700, lineHeight: 1 }
spacing:
  stage-size: 640px
  grid-gap: 24px
  card-padding: 24px
rounded:
  card: 32px
  button: 9999px
  pill: 9999px
---

# Design System: Gouache UI Kit 2×2

Production-ready Gouache UI controls in a `640px × 640px` 2×2 interactive showcase. Every control on the stage is powered directly by `skills/design-vault/assets/ui-micro-controls.core.{css,js}` (Controls `#51`–`#54`) and can be copied into any project with a single declarative `data-dv-*` attribute.

## 1. Four Production Controls

1. **Impasto Slider (`data-dv-gouache-slider`)**: real pointer-drag & keyboard (`ArrowLeft`/`ArrowRight`) slider with zero-reflow `clip-path: inset` tri-color impasto fill and floating value bubble.
2. **Pigment Switch (`data-dv-gouache-switch`)**: accessible `role="switch"` toggle with overshoot travel and 3-droplet pigment burst at the landing edge.
3. **Stamp Submit (`data-dv-gouache-stamp`)**: form submit / publish button that compresses, stamps a rotating gold `✓` seal, and transitions to a coral confirmed state.
4. **Corner-Fold Pin Card (`data-dv-gouache-fold`)**: article / task card that folds its top-right corner along a 45° diagonal to reveal a sunset gouache PIN corner.
