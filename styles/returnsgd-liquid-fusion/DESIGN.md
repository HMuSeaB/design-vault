---
version: 1
name: Liquid Fusion
slug: returnsgd-liquid-fusion
kind: motion
mode: light
mood: goo filter bridge, capsule and state ball, spring progress
source: "returnSGD frontend-design-handbook, physics lab 1 液态融合 (liquid fusion), https://github.com/returnSGD/frontend-design-handbook — ideas and described principles only; the implementation here is an original rebuild, not copied code (the handbook has no licence file)"
colors:
  background: "#eff2e9"
  card: "#FFFFFF"
  element: "#263525"
  element-dim: "#65715d"
  element-faint: "#93998c"
  accent: "#566e3f"
  goo: "#1e2820"
  symbol: "#c4db9d"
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

# Design System: Liquid Fusion

Source: returnSGD, "设计有迹：前端设计快速手册" (frontend-design-handbook), physics lab 1, 液态融合. The handbook has no licence file, so its code is not copyable: this style is an original rebuild from the described principles (goo filter, spring progress, two stable states), written in vault-native vanilla CSS/JS. The handbook's good/bad example toggle is not rebuilt; the failure mode is recorded in the Never list below instead.

## 1. Visual Theme

A pale green-grey field (#eff2e9) with one dark capsule and one state ball. The capsule is 245 x 64, radius 32, filled #1e2820; the ball is radius 27, same fill, resting inside the capsule's right end. A check mark in light green (#c4db9d) sits on the ball; the capsule carries a label in pale text (#f4f7ef). The stage caption reads "状态中心 / 本地演示". The palette is the handbook's own: field #eff2e9, ink #263525, working green #566e3f.

## 2. Motion Principles

- Two stable states, modelled before any animation: fused (the ball is收纳 in the capsule) and separated (the ball stands alone, still related to the main task). Animation only describes the path between them.
- The bridge is a filter, not a drawn line. Shapes go through an SVG goo filter: feGaussianBlur stdDeviation 9, then feColorMatrix with the alpha row `0 0 0 24 -10`. Blurred alpha regions overlap and cross the threshold, so a thin bridge forms; as the distance grows the bridge narrows and breaks. Returning reverses the process.
- Text lives outside the filter layer. The label and the check mark are separate SVG text elements, so the outline can soften while the content stays sharp.
- Progress is a spring, not a timer. One value, 0 to 1, driven by the shared spring (stiffness 220, damping 24, snaps when |target - value| <= 0.01 and |velocity| <= 0.03). Ball x = 315 + separation x progress. Rapid re-clicks continue from the current position and velocity; they never restart from zero.
- Softness is a parameter, not a look. Lower stdDeviation reads as hard parts; higher reads as sticky liquid. There is no universal best value: a short notification needs fast recognition, a brand demo has room to show the connection.

## 3. Parameters

| Parameter | Default | Range | Effect |
|---|---|---|---|
| Separation distance | 96px | 60-125px | How far the ball travels; at max, watch when the bridge disappears |
| Bridge softness (blur stdDeviation) | 9 | 4-14 | 4 reads as hard parts, 14 as sticky liquid |

## 4. Keyboard and reduced motion

The toggle button is a real button with aria-pressed; the sliders are native range inputs. Under reduced motion the spring snaps to its final state immediately — the state still changes, the travel does not play. The demo is local only: nothing is uploaded, nothing is deleted.

## 5. Never

- Never jump the ball straight to its end point with no bridge. The state stays readable, but the sudden position change raises tracking cost.
- Never blur the text together with the shapes. Reading the state must not wait for an effect to finish.
- Never hide an important action inside a ball that can only be found by hovering. The real control is the button outside the SVG.

## Learned

这套教了我什么：状态先建模再做动画，形状层与文字层分开，桥接靠模糊加阈值而不是画出来的连线。
