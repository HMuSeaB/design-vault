---
version: 1
name: Gouache Micro Icons
slug: gouache-micro-icons
kind: motion
mode: light
mood: "2x2 warm gouache paper stage with four original atelier micro-interactions: impasto splash heart, tri-color palette knife ribbon, brush dip stroke, and 3-beat pigment pill sweep"
source: "Original (HMuSeaB, Design Vault Gouache series · combining Gouache wet impasto palette with 60fps energy-verified beat pauses)"
colors:
  background: "#FAF6EE"
  card: "#FFFFFF"
  element: "#2E2A27"
  element-dim: "#8A8178"
  element-faint: "#EFE8DC"
  accent: "#E86A58"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "Noto Sans JP, system sans, sans-serif", fontSize: 14px, fontWeight: 700, lineHeight: 1 }
spacing:
  stage-size: 640px
  grid-gap: 24px
  card-padding: 24px
rounded:
  card: 36px
  button: 9999px
  pill: 9999px
---

# Design System: Gouache Micro Icons (2×2)

Original Gouache Atelier 2×2 micro-interaction set on a `640px × 640px` warm gouache paper stage (`#FAF6EE`). Synthesizes Design Vault's signature wet impasto palette (`#4996CA` sky cerulean, `#F5D491` warm ochre, `#E86A58` coral vermilion) with high-craft motion mechanics: anticipation holds, true-pivot strokes, clipped top-anchored reveals, and radial 3-beat sweeps.

## 1. Stage & 2×2 Grid Geometry

- **Stage**: `640px × 640px` (`#FAF6EE`), responsive container-query scaling `scale(calc(100cqi / 640px))`.
- **2×2 Card Grid**: `inset: 32px`, `gap: 24px`, each card `276px × 276px`, `border-radius: 36px`, warm white paper fill `#FFFFFF`, subtle ambient shadow `0 4px 20px rgba(46, 42, 39, 0.06)`.
- **Clipping Discipline**:
  - Cell 1 (Impasto Heart): `overflow: visible` so paint droplets and watercolour rings breathe past the card edge.
  - Cell 2 (Palette Knife Ribbon): `overflow: hidden` so the top-anchored ribbon retracts above the top edge and drops cleanly in 3 layers.
  - Cell 3 & Cell 4: `overflow: hidden` with generous internal stage room and crisp corner labels.

## 2. Colour Palette and Roles

- `#FAF6EE`: warm cold-press gouache paper stage ground.
- `#FFFFFF`: clean artboard card ground.
- `#E86A58` / `#FEA182`: coral vermilion primary impasto fill & warm highlight.
- `#4996CA`: cerulean sky blue secondary pigment (splashes, ribbon layer 1, brush dip ink, pill gradient).
- `#F5D491`: warm Naples yellow ochre (splashes, ribbon layer 2, 4-point sparkles).
- `#2E2A27`: charcoal ink for brush silhouette, capsule resting border, and captions.

## 3. Four-Cell Motion Choreography

| Cell | Mechanism | Clock | Key Beats & Holds |
|---|---|---|---|
| **1. Impasto Heart** | Outline recoil + coral pop + 3-color directional paint droplets + cerulean wash ring | `2600ms` | `0–140ms` outline shrink → `160–780ms` coral solid `1.42×` overshoot pop → directional gouache droplets (`#4996CA`, `#F5D491`, `#FEA182`) + soft cerulean halo ring |
| **2. Palette Knife Ribbon** | Top-anchored tug-hold + retract + 3-color impasto cascade + knife sheen + sparkles | `3000ms` | `0–180ms` downward tug hold → `420ms` retract above top edge → cerulean (`500ms`), ochre (`640ms`), coral (`780ms`) drop in sequence → diagonal knife sheen (`1180ms`) + 3 gold sparkles |
| **3. Brush Dip & Stroke** | True-pivot brush dips into cerulean dish (90ms hold) + sweeps impasto arc | `2800ms` | `0–360ms` brush tilts down into dish → `360–460ms` 90ms dip hold (tip tints cerulean + dish ripple) → `460–1150ms` sweeps a thick gradient stroke across paper and springs upright |
| **4. 3-Beat Pigment Pill** | Left circular droplet swells (`clip-path: circle`) → 95ms hold → sweeps full pill | `2900ms` | `0–260ms` left `30px` coral circle swells to `r=42px` → `260–360ms` 95ms anticipation hold → `360–880ms` expands radially across full capsule, inverting label and rotating `+` to `✓` |
