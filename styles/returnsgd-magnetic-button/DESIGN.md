---
version: 1
name: Magnetic Button
slug: returnsgd-magnetic-button
kind: motion
mode: light
mood: gravity only nearby, button and text move in parallax
source: "returnSGD frontend-design-handbook, physics lab 3 磁吸视差按钮 (magnetic parallax button), https://github.com/returnSGD/frontend-design-handbook — ideas and described principles only; the implementation here is an original rebuild, not copied code (the handbook has no licence file)"
colors:
  background: "#f0f2e9"
  card: "#FFFFFF"
  element: "#253624"
  element-dim: "#65715d"
  element-faint: "#93998c"
  accent: "#566e3f"
  button: "#253624"
  button-edge: "#4c6440"
  button-shadow: "#cad5bd"
  star: "#c7de9c"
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

# Design System: Magnetic Button

Source: returnSGD, "设计有迹：前端设计快速手册" (frontend-design-handbook), physics lab 3, 磁吸视差按钮. The handbook has no licence file, so its code is not copyable: this style is an original rebuild from the described principles (distance field, parallax layers, stable anchor), written in vault-native vanilla CSS/JS. The handbook's good/bad example toggle is not rebuilt; the failure mode is recorded in the Never list below instead.

## 1. Visual Theme

A pale dotted field (#f0f2e9, dots #bdc8ac on a 17px grid) with one dark button at the centre. The button is 205 x 62, #253624, radius 12px, pale text (#edf6e5), a 1px edge (#4c6440), and a hard offset shadow: 0 8px 0 #cad5bd plus a soft 0 15px 25px shadow. A dashed circle (240px, #a2b28d) marks the gravity radius. Inside the button, the label reads "打开设计笔记" with a light-green star (#c7de9c, 24px). The palette is the handbook's own.

## 2. Motion Principles

- Gravity only happens nearby. Outside the dashed radius the button stays put. Inside, the pull grows smoothly — never a jump at the boundary. weight = max(0, 1 - distance / radius) squared. Near the centre the delta itself is small; near the edge the weight is small; the middle gets the clearest pull.
- Two layers share one pointer input. The button moves by delta x strength x weight (strength 0.24, clamped to +/-85px x, +/-60px y); the text inside moves 0.45x as far, on top of the button's own movement. Same input, two depths — not two competing animations. The label must never leave the button outline.
- The reference frame must be stable. Distance is measured from the unmoving anchor (the 205 x 62 slot), never from the button's new centre each frame — otherwise the input is fed by its own output and the button jitters. The button's transform is on the inner layer; the layout slot and the click target stay put.
- The button follows a spring (stiffness 220, damping 24). Leaving the area, ending a touch, or keyboard focus resets the target to zero.

## 3. Parameters

| Parameter | Default | Range | Effect |
|---|---|---|---|
| Gravity radius | 120px | 60-170px | How far away the pull starts; the dashed circle follows it |
| Pull strength | 0.24 | 0.08-0.42 | How far the button travels at full pull |

## 4. Keyboard and reduced motion

The button is a real button: Tab focuses it (which resets the offset, so the label is stable), Enter activates it. Touch has no hover, so a tap triggers the local feedback directly. Under reduced motion the button never moves; the click still works. The magnetic response is confined to the stage; it never affects page navigation.

## 5. Never

- Never follow the pointer across the whole stage with no radius. A button that runs away from the click it was supposed to receive is not delightful, it is unusable.
- Never give the button so much travel that its planned click position keeps changing.
- Never measure distance from the moved button. A feedback loop between input and output reads as shaking.
- Never intercept an ordinary click to simulate magnetism. The click is the point; the pull is decoration.

## Learned

这套教了我什么：距离要相对不动的锚点量，按钮动了就不能再拿它当尺子，否则输入会被自己的输出带偏。
