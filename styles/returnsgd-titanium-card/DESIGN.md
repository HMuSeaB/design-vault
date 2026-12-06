---
version: 1
name: Titanium Card
slug: returnsgd-titanium-card
kind: motion
mode: dark
mood: one pointer drives tilt, glare, and depth
source: "returnSGD frontend-design-handbook, physics lab 6 黑钛 3D 反光卡片 (black-titanium 3D card), https://github.com/returnSGD/frontend-design-handbook — ideas and described principles only; the implementation here is an original rebuild, not copied code (the handbook has no licence file)"
colors:
  background: "#1c211e"
  card: "#141819"
  element: "#e6eadd"
  element-dim: "#b8c4b3"
  element-faint: "#6d7771"
  accent: "#c4db9d"
  card-edge: "#6d7771"
  glare: "#e6f0e0"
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

# Design System: Titanium Card

Source: returnSGD, "设计有迹：前端设计快速手册" (frontend-design-handbook), physics lab 6, 黑钛 3D 反光卡片. The handbook has no licence file, so its code is not copyable: this style is an original rebuild from the described principles (normalised pointer, shared light model, stable perspective), written in vault-native vanilla CSS/JS. The handbook's good/bad example toggle is not rebuilt; the failure mode is recorded in the Never list below instead.

## 1. Visual Theme

A dark field (radial gradient #3a403b to #1c211e) with one black-titanium pass card, aspect ratio 1.63, radius 17px. The face is a 140-degree gradient (#363b3a, #141819 at 43%, #252a2a at 70%, #101415) with a 1px edge (#6d7771) and a deep shadow plus an inset top highlight. Three layers do three jobs: a fine grain (repeating-linear-gradient at 105 degrees, 2px/3px, opacity 0.21) says material; the edge says outline; a local mirror glare says light source. The content sits 18px forward in Z: a 9px monospace top row (FIELDNOTES / DESIGN PASS, #b8c4b3), a large mark (57px, #d6dfcb), and a bottom row with a small note (#b0bda7) and a 20px bold title ("Crafted to feel."). The card is a fictional design-pass pattern, not a real credential. The palette is the handbook's own.

## 2. Motion Principles

- One pointer coordinate drives tilt, glare, and depth. The pointer is normalised to -1..1 on each axis (nx, ny) against the stable outer box; rotateY = nx x maxAngle, rotateX = -ny x maxAngle, maxAngle 12 degrees. The glare centre is positioned by percentage: lightX = (nx + 1) x 50%, lightY = (ny + 1) x 50%. Move the pointer to the top right and the tilt and the highlight move together.
- The light has a cap. Glare alpha is 0.32 at most (adjustable 0.10-0.60), the radial gradient goes transparent at 62%, and it blends in screen mode. Light covers a local patch and keeps the dark areas — that is what gives the material thickness and direction.
- Perspective comes from a stable outer layer (900px). The card itself only rotates. Measuring the pointer against the tilted projection would feed the output back into the input.
- Tilt follows a spring (stiffness 220, damping 24). Leaving the area returns the card to face-on; the animation stops requesting frames once it settles.
- The text layer is lifted, not tilted away. translateZ(18px) gives the content depth without tilting it to unreadability.

## 3. Parameters

| Parameter | Default | Range | Effect |
|---|---|---|---|
| Max tilt angle | 12 degrees | 3-24 degrees | How far the card leans at the edge; try low light with high tilt, and high light with low tilt, and judge which one carries the depth |
| Glare strength | 0.32 | 0.10-0.60 | Peak alpha of the moving highlight |

## 4. Keyboard and reduced motion

The card is focusable (role=img, aria-label). Arrow keys tilt in 0.25 steps, Home returns to face-on; the status line reads the current tilt coordinates. Touch can tap different areas of the card to see the pose, or use the demo button for one sweep — no gyroscope permission needed. Under reduced motion the card stays face-on; the material and the information are still complete.

## 5. Never

- Never crank the tilt up while the glare moves the other way. Light and pose must agree on one cause, or the material falls apart into unrelated layers.
- Never spread the bright spot across the whole face. A full-face wash drowns the text and flattens the material.
- Never measure the pointer against the tilted card. Use the stable outer box.
- Never spend the effect on a form, a text list, or a dense action area. Material expression belongs on a few covers and cards; reading stays stable everywhere else.

## Learned

这套教了我什么：一个指针坐标同时驱动倾角、高光和深度，三个层次共享同一个空间模型，光才不会和形状各说各话。
