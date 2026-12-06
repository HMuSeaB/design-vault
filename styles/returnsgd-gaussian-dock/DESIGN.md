---
version: 1
name: Gaussian Dock
slug: returnsgd-gaussian-dock
kind: motion
mode: light
mood: gaussian falloff, neighbours share one wave
source: "returnSGD frontend-design-handbook, physics lab 4 高斯 Dock (Gaussian Dock), https://github.com/returnSGD/frontend-design-handbook — ideas and described principles only; the implementation here is an original rebuild, not copied code (the handbook has no licence file)"
colors:
  background: "#e5eadc"
  card: "#FFFFFF"
  element: "#425638"
  element-dim: "#49573f"
  element-faint: "#93998c"
  accent: "#566e3f"
  icon-1: "#425638"
  icon-2: "#714527"
  icon-3: "#375b7a"
  icon-4: "#654374"
  icon-5: "#425638"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 13px, fontWeight: 400, lineHeight: 1.3 }
spacing:
  grid-gap: 8px
  card-padding: 16px
rounded:
  card: 8px
  element: 9999px
---

# Design System: Gaussian Dock

Source: returnSGD, "设计有迹：前端设计快速手册" (frontend-design-handbook), physics lab 4, 高斯 Dock. The handbook has no licence file, so its code is not copyable: this style is an original rebuild from the described principles (Gaussian falloff, shared wave, baseline centres), written in vault-native vanilla CSS/JS. The handbook's good/bad example toggle is not rebuilt; the failure mode is recorded in the Never list below instead.

## 1. Visual Theme

A warm pale field (#e8ddcd to #e5eadc to #d6decd) with one glass toolbar: five icons in a row on a translucent white bar (radius 20px, soft shadow, 8px gaps). Each icon is a 42px rounded square (radius 25%) with a two-stop gradient and a small label underneath in #49573f; the selected one carries a 4px dot. Icon colours: green #425638, orange #714527, blue #375b7a, purple #654374, green #425638. The palette is the handbook's own.

## 2. Motion Principles

- What grows is a neighbourhood, not one button. Park the pointer between two icons and both should be nearly the same size; slide on and the peak hands over gradually, with no hard switch. influence = exp(-distance squared / (2 x sigma squared)). Sigma sets how wide the wave is; amplitude sets how much the biggest icon grows (24px).
- The icon widths change, not just their scale. The outer width of each item grows with its influence, so neighbours make room instead of overlapping. Layout change has a cost, so this belongs on a toolbar of a few icons, never on a list of hundreds of rows.
- Measure against baseline centres. The pointer position is mapped back to the stage's stable baseline layout; distance is computed from the un-animated centres. If the width after animation were used to compute the next distance, the centre would move the distance, the distance would move the centre, and the whole bar would hunt back and forth at one pointer position.
- Widths follow one spring (stiffness 220, damping 24) with five values, one per icon. On a 320px viewport the wave is fit-scaled to the stage so the largest possible wave stays inside.
- Selection and focus are two different states. Clicking selects a tool (aria-pressed, dot, status line); keyboard focus highlights the current item without selecting it. The selected tool keeps its text label and dot — size alone never carries the selection.

## 3. Parameters

| Parameter | Default | Range | Effect |
|---|---|---|---|
| Spread sigma | 70px | 30-120px | How wide the wave is; small sigma makes a sharp peak, large sigma makes every icon nearly equal |
| Growth amplitude | 24px | 8-40px | How much the largest icon grows |

## 4. Keyboard and reduced motion

The bar is a toolbar of five buttons. Tab reaches each one, arrow keys move between them, Home/End jump to the ends, Enter selects. Touch selects directly. Under reduced motion the icons stay at base size and selection still works. Labels are always visible; nothing depends on hover to be named.

## 5. Never

- Never grow only the nearest icon. Crossing the midpoint then snaps the peak from one icon to the next, and the bar shudders.
- Never compute distance from animated widths. The feedback loop makes the bar oscillate at a fixed pointer position.
- Never hide all destinations behind labelless icons. A toolbar is not a place to save space by deleting names.
- Never let the wave overflow sideways on a narrow screen. Fit-scale it to the stage.

## Learned

这套教了我什么：放大的是整片邻域不是一个图标，用高斯衰减让最大值平滑换手，基准中心必须在动画前定死。
