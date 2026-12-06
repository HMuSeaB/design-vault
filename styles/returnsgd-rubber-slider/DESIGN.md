---
version: 1
name: Rubber Slider
slug: returnsgd-rubber-slider
kind: motion
mode: light
mood: velocity tilts the bubble, overflow stretches, value stays clamped
source: "returnSGD frontend-design-handbook, physics lab 2 橡皮筋滑块 (rubber-band slider), https://github.com/returnSGD/frontend-design-handbook — ideas and described principles only; the implementation here is an original rebuild, not copied code (the handbook has no licence file)"
colors:
  background: "#e9edde"
  card: "#FFFFFF"
  element: "#263525"
  element-dim: "#68785c"
  element-faint: "#93998c"
  accent: "#566e3f"
  track: "#cdd7c0"
  bubble: "#263525"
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

# Design System: Rubber Slider

Source: returnSGD, "设计有迹：前端设计快速手册" (frontend-design-handbook), physics lab 2, 橡皮筋滑块. The handbook has no licence file, so its code is not copyable: this style is an original rebuild from the described principles (three separate inputs, velocity tilt, overflow stretch, clamped value), written in vault-native vanilla CSS/JS. The handbook's good/bad example toggle is not rebuilt; the failure mode is recorded in the Never list below instead.

## 1. Visual Theme

A soft green field (#e9edde to #f6f8f0) with one volume slider. The track is 12px high, #cdd7c0, radius 8px; the fill is the working green #566e3f. The thumb is a 30px dark circle (#263525) with a 5px pale ring (#f8fbf2) and a soft shadow. Above it floats a dark bubble (#263525, white text, radius 10px, small tail) showing the current value in monospace. The scale reads 0 / 50 / 100 in #68785c. The palette is the handbook's own.

## 2. Motion Principles

- Position, velocity, and overflow are three separate inputs, each driving a different visual feedback. Position sets the value. Velocity tilts the bubble. Overflow stretches the thumb. Mixing them makes the feedback contradict itself.
- Tilt comes from velocity, not position. Velocity is the pointer delta divided by the time delta, smoothed (0.55 old + 0.45 new) and clamped: tilt = clamp(velocity x 12, -maxTilt, maxTilt), maxTilt 18 degrees. Drag slowly to the right and the bubble stays upright; flick back and forth and the tilt follows the motion. 110ms after movement stops, the tilt returns to zero — stillness must read as stillness.
- Overflow is visual only. Past either end of the track the value stays clamped to 0-100; the extra pointer distance becomes thumb offset and deformation: offset = clamp(overflow x resistance / 100, -45, 45)px, stretch = 1 + min(|offset| / 120, 0.35), scaleY is the reciprocal of scaleX. Never show 117% unless the business really allows exceeding the limit.
- The thumb follows a spring. Offset, tilt, and stretch are one spring target (stiffness 220, damping 24), so release is a springy return, not a jump cut.
- Pointer capture keeps the drag alive when the finger leaves the thumb; a cancelled gesture releases and restores the shape.

## 3. Parameters

| Parameter | Default | Range | Effect |
|---|---|---|---|
| Boundary resistance | 0.35 | 0.10-0.60 | How much extra pointer distance becomes visible offset; too much makes the control feel imprecise |
| Max tilt | 18 degrees | 0-30 degrees | How far the bubble leans at full flick speed |

## 4. Keyboard and reduced motion

The track is a real slider (role=slider, aria-valuemin 0, aria-valuemax 100, aria-valuenow, aria-valuetext). Arrow keys step 5, PageUp/PageDown step 10, Home/End jump to the ends — no gesture simulation needed. Under reduced motion the thumb snaps to its resting shape; the value still changes. Touch keeps vertical page scroll (touch-action: pan-y); only horizontal intent goes to the slider.

## 5. Never

- Never bind tilt to position. A thumb parked on the right must not stay leaning as if it were still moving.
- Never hard-clip overflow. The pointer stopping dead while the shape claims to be moving is a contradiction.
- Never let the displayed value exceed the real range. Visual softness must not change the business constraint; validation is independent of animation state.

## Learned

这套教了我什么：位置、速度、越界量是三个不同的输入，分别控制数值、倾角和拉伸，混在一起反馈就会自相矛盾。
