---
version: 1
name: yu1dot New Six (Template 3)
slug: yu1dot-new-six
kind: motion
mode: light+dark
mood: six minimalist monochrome interactive UI controls with Expressive and Calm feel themes, including the 3-beat radial follow sweep
source: "yui. (@yu1dot), 2026-12-16 six-control UI playground (rebuilt with dual Expressive/Calm feel themes)"
colors:
  background: "#EFEFEF"
  card: "#F7F7F7"
  element: "#262629"
  element-dim: "#76767C"
  element-faint: "#E6E6EA"
  accent: "#262629"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 22px, fontWeight: 700, lineHeight: 1.2 }
  label: { fontFamily: "Noto Sans JP, system sans, sans-serif", fontSize: 13px, fontWeight: 600, lineHeight: 1.2 }
spacing:
  grid-gap: 16px
  card-padding: 20px
rounded:
  card: 20px
  button: 9999px
  pill: 9999px
---

# Design System: yu1dot New Six (Template 3)

Six tactile monochrome UI micro-controls with dual theme modes (`Light / Dark`) and dual motion feel modes (`Expressive / Calm`), rebuilt with true-pivot mechanics and 60fps energy-verified beat pauses.

## 1. Dual Feel Architecture

- **Expressive (原作高能过渡)**: full anticipation, mid-beat holds (e.g., 95ms circular swell-and-hold before the Follow pill sweeps right), and crisp elastic settling.
- **Calm (克制微动)**: restrained direct transitions for dense productivity interfaces without losing structural clarity.

## 2. Six Interactive Controls

1. **Segmented View Toggle**: sliding pill highlight with smooth layout transitions.
2. **Grid / List Switch**: 2×2 squares morphing through a brief 2-bar beat into 3 list bars.
3. **Pagination / Stepper**: tactile dot/bar progress shift.
4. **Hinge / Card Action**: true-pivot rotation with layer handoff at angle threshold.
5. **Follow Capsule (`フォロー` → `フォロー中`)**: left 26px circular `+` button swells radially via `clip-path: circle(r at 24px 50%)`, pauses 95ms, then sweeps right to invert text and reveal `中`.
6. **Notification / Status Pill**: compact state morph with clean focus and keyboard accessibility.
