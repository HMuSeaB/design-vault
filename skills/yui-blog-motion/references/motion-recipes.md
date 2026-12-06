# Motion Recipes (Copy-Pasteable HTML + CSS + JS)

Source-measured DOM skeletons, `transform-origin` pivots, curves, and keyframe stops. All visual motifs use strictly original geometric primitives (no copied mascot artwork or brand text).

> **Rule of thumb**: Build the DOM nesting (`overflow: hidden` + `transform: translateZ(0)`, `::before`/`::after` layers, explicit `transform-origin` pivots) first, then attach the exact curve and stop percentages below.

---

## 1. Split Horn Opening Curtain (`PageTransition`)

Why the gap flares like a horn: `.yui-veil-box` is `141% × 141%` centered (`translate(-50%, -50%)`), making each `50%` half `70.5%` of the viewport width. Rounding `border-bottom-right-radius` / `border-bottom-left-radius` from `0% -> 100%` carves a full-panel-width ellipse; paired with `translateX(±101%)`, the opening stays narrow at the top and sweeps wide at the bottom. Unmounts itself at `1.6s` on `animationend`.

```html
<div class="yui-veil" style="--yui-veil-delay: 0.2s;">
  <div class="yui-veil-box"></div>
  <span class="yui-veil-seam"></span>
</div>
```

```css
.yui-veil {
  position: fixed;
  inset: 0;
  z-index: 90;
  pointer-events: none;
  overflow: hidden;
  --yui-veil-delay: 0.2s;
  --yui-veil-d: 0s;
}

.yui-veil-box {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 141%;
  height: 141%;
  transform: translate(-50%, -50%);
}

.yui-veil-box::before,
.yui-veil-box::after {
  content: "";
  display: block;
  position: absolute;
  top: 0;
  width: 50%;
  height: 100%;
  background-color: #333333;
}

.yui-veil-box::before {
  left: -1px;
  animation:
    yuiVeilRoundR 0.45s ease-out calc(var(--yui-veil-d) + var(--yui-veil-delay) + 0.4s) both,
    yuiVeilOutL 0.9s ease-in-out calc(var(--yui-veil-d) + var(--yui-veil-delay) + 0.5s) forwards;
}

.yui-veil-box::after {
  right: -1px;
  animation:
    yuiVeilRoundL 0.45s ease-out calc(var(--yui-veil-d) + var(--yui-veil-delay) + 0.4s) both,
    yuiVeilOutR 0.9s ease-in-out calc(var(--yui-veil-d) + var(--yui-veil-delay) + 0.5s) forwards;
}

.yui-veil-seam {
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: 3px;
  height: 100%;
  background-color: #333333;
  animation: yuiVeilSeamUp 0.4s cubic-bezier(0.93, 0, 0.1, 1.01) calc(var(--yui-veil-d) + var(--yui-veil-delay)) both;
}

@keyframes yuiVeilSeamUp {
  from { transform: translateX(-50%) translateY(0); }
  to   { transform: translateX(-50%) translateY(-101%); }
}
@keyframes yuiVeilRoundR {
  from { border-bottom-right-radius: 0%; }
  to   { border-bottom-right-radius: 100%; }
}
@keyframes yuiVeilRoundL {
  from { border-bottom-left-radius: 0%; }
  to   { border-bottom-left-radius: 100%; }
}
@keyframes yuiVeilOutL {
  from { transform: translateX(0); }
  to   { transform: translateX(-101%); }
}
@keyframes yuiVeilOutR {
  from { transform: translateX(0); }
  to   { transform: translateX(101%); }
}
```

```js
const veil = document.querySelector(".yui-veil");
if (veil) {
  veil.addEventListener("animationend", (e) => {
    if (e.animationName === "yuiVeilOutR") veil.remove();
  });
}
```

---

## 2. Dual-Layer `clip-path` Wipe Title

Two stacked copies: front carries `#333333` background + `#FFFFFF` ink and sweeps open left-to-right in `0.7s cubic-bezier(1, 0.02, 0, 0.97)`, then fades out at `1.2s` to leave the plain `#333333` text underneath. Set `--yui-wipe-delay: 0.5s` on a ghost/subtitle layer.

```html
<h2 class="yui-title yui-title-wipe" style="--yui-wipe-delay: 0s;">
  <span class="yui-title-wipe__back">ARCHIVE</span>
  <span class="yui-title-wipe__front" aria-hidden="true">ARCHIVE</span>
</h2>
```

```css
.yui-title-wipe {
  position: relative;
  display: inline-block;
}

.yui-title-wipe__back {
  color: #333333;
}

.yui-title-wipe__front {
  position: absolute;
  inset: 0;
  background-color: #333333;
  color: #FFFFFF;
  clip-path: polygon(0 0, 0 0, 0 100%, 0 100%);
  animation:
    yuiWipeReveal 0.7s cubic-bezier(1, 0.02, 0, 0.97) var(--yui-wipe-delay, 0s) both,
    yuiFadeOut 0.1s ease-out calc(var(--yui-wipe-delay, 0s) + 1.2s) forwards;
}

@keyframes yuiWipeReveal {
  from { clip-path: polygon(0 0, 0 0, 0 100%, 0 100%); }
  to   { clip-path: polygon(0 0, 100% 0, 100% 100%, 0 100%); }
}
@keyframes yuiFadeOut {
  from { opacity: 1; }
  to   { opacity: 0; }
}
```

---

## 3. Per-Character Clip Roll-Up & 5-Stop Squash-Bounce

Alternate with Wipe across sections so adjacent headings never share the same entrance.

```html
<h2 class="yui-title yui-title-roll" data-yui-roll>MOTION</h2>
<p class="yui-subtitle yui-subtitle-bounce" data-yui-bounce>GEOMETRY</p>
```

```css
.yui-char-clip {
  display: inline-block;
  overflow: hidden;
  vertical-align: bottom;
}

.yui-char-inner {
  display: inline-block;
  animation: yuiCharRollUp 0.9s cubic-bezier(0.91, 0.02, 0.12, 0.99)
    calc(var(--yui-roll-delay, 0.1s) + var(--i, 0) * 50ms) both;
}

@keyframes yuiCharRollUp {
  from { transform: translateY(101%); }
  to   { transform: translateY(0%); }
}

/* Variant: dual-stack exit/enter uses translateY(0% -> -100%) on the inner glyph */

.yui-bounce-char {
  display: inline-block;
  transform-origin: center bottom;
  animation: yuiSquashBounce 0.8s ease-in-out
    calc(var(--yui-bounce-delay, 0.2s) + var(--i, 0) * 50ms) both;
}

@keyframes yuiSquashBounce {
  0%   { opacity: 0; transform: scale(1, 1); }
  25%  { transform: scale(1.5, 0.7); }
  50%  { opacity: 0; transform: scale(0.8, 1.4); }
  75%  { transform: scale(1.3, 0.7); }
  100% { opacity: 1; transform: scale(1, 1); }
}
```

```js
function splitCharacters(el, variant = "roll") {
  const text = el.textContent || "";
  el.setAttribute("aria-label", text.trim());
  el.textContent = "";
  [...text].forEach((ch, idx) => {
    if (variant === "roll") {
      const clip = document.createElement("span");
      clip.className = "yui-char-clip";
      clip.setAttribute("aria-hidden", "true");
      const inner = document.createElement("span");
      inner.className = "yui-char-inner";
      inner.style.setProperty("--i", String(idx));
      inner.textContent = ch === " " ? "\u00A0" : ch;
      clip.appendChild(inner);
      el.appendChild(clip);
    } else {
      const span = document.createElement("span");
      span.className = "yui-bounce-char";
      span.setAttribute("aria-hidden", "true");
      span.style.setProperty("--i", String(idx));
      span.textContent = ch === " " ? "\u00A0" : ch;
      el.appendChild(span);
    }
  });
}
```

---

## 4. `useToggle` Independent-Clock Replay Engine

Instead of cramming enter + hold + exit choreography into an `infinite` `@keyframes` loop, remount/retrigger each cell on its own prime/staggered `periodMs` (`1400`, `2000`, `2500`, `3300`, `3800`, `7200` ms).

### React Hook
```jsx
import { useEffect, useState } from "react";

export function useToggle(periodMs) {
  const [flag, setFlag] = useState(true);
  useEffect(() => {
    const id = setInterval(() => setFlag((v) => !v), periodMs);
    return () => clearInterval(id);
  }, [periodMs]);
  return flag;
}

// Usage: <div className="cell-inner" key={String(useToggle(2500))}>...</div>
```

### Vanilla JS (`createToggleLoop`)
```js
export function createToggleLoop(el, periodMs) {
  const template = el.innerHTML;
  const replay = () => {
    el.innerHTML = "";
    void el.offsetWidth;
    el.innerHTML = template;
  };
  const id = setInterval(replay, periodMs);
  return () => clearInterval(id);
}
```

---

## 5. 60% / 40% Overshoot Toys (640×640 Stage)

### Responsive 640×640 Scaled Stage
```css
.yui-stage-host {
  position: relative;
  width: 100%;
  min-height: min(100vw, 640px);
  background: #F5F5F5;
  overflow: hidden;
}

.yui-stage-640 {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 640px;
  height: 640px;
  transform: translate(-50%, -50%) scale(calc(min(100vw, 640px) / 640px));
  overflow: hidden;
}
```

### Arrival Overshoot (`60%`) & Anticipation Exit (`40%`) Pattern
```css
@keyframes toyKnobDialIn {
  0%   { transform: rotate(-45deg); }
  60%  { transform: rotate(55deg); }
  100% { transform: rotate(45deg); }
}

@keyframes toyKnobDialOut {
  0%   { transform: rotate(45deg); }
  40%  { transform: rotate(-55deg); }
  100% { transform: rotate(-45deg); }
}

.toy-dial {
  /* Chained enter + exit inside a 2500ms createToggleLoop cell */
  animation:
    toyKnobDialIn  0.7s ease-in-out 0.2s both,
    toyKnobDialOut 0.7s ease-in-out 1.5s forwards;
}
```

### Damped Pendulum & Pin-Hole Pivot (`2900ms` cycle)
Notice `transform-origin: center 18px` — the pin sits `18px` below the top edge, NOT `top center`.

```html
<div class="toy-tag-wrap" data-yui-loop="2900">
  <div class="toy-tag-drift">
    <div class="toy-tag-body">
      <span class="toy-tag-pin"></span>
    </div>
  </div>
</div>
```

```css
.toy-tag-drift {
  width: 80px;
  height: 118px;
  filter: drop-shadow(0 0 8px rgba(138, 158, 255, 0.2));
  animation:
    toyTagDriftIn 1.6s ease-in-out 0s both,
    toyTagExitOut 0.7s ease-in-out 2s forwards;
}

.toy-tag-body {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 16px;
  background: #A6ACFF;
  transform-origin: center 18px;
  animation: toyTagSwing 1.6s ease-in-out 0.1s both;
}

.toy-tag-pin {
  position: absolute;
  top: 14px;
  left: 50%;
  width: 8px;
  height: 8px;
  border-radius: 999px;
  background: #FFFFFF;
  transform: translateX(-50%);
}

@keyframes toyTagDriftIn {
  0%   { transform: translate(-150%, -60%) rotate(20deg); }
  25%  { transform: translate(50%, 10%) rotate(-10deg); }
  50%  { transform: translate(-20%, -5%) rotate(5deg); }
  75%  { transform: translate(5%, 2%) rotate(-2.5deg); }
  100% { transform: translate(0, 0) rotate(0deg); }
}

@keyframes toyTagExitOut {
  0%   { transform: translateY(0); }
  40%  { transform: translateY(20%); }
  100% { transform: translateY(-140%); }
}

@keyframes toyTagSwing {
  0%   { transform: rotate(80deg); }
  25%  { transform: rotate(-30deg); }
  50%  { transform: rotate(10deg); }
  75%  { transform: rotate(-5deg); }
  100% { transform: rotate(0deg); }
}
```

### Magnetic Snap + Parent Impact Recoil (`4500ms` cycle)
```css
.toy-magnet-stage {
  position: relative;
  width: 180px;
  height: 90px;
  transform-origin: bottom center;
  animation: toyMagnetShake 0.5s ease-in-out 2.55s both;
}

.toy-magnet-arm {
  width: 90px;
  height: 75px;
  transform-origin: bottom right;
  animation:
    toyMagEnter 0.6s ease-in-out 0.2s both,
    toyMagCreep 1.6s ease-in 1s forwards,
    toyMagSnap  0.1s ease-out 2.5s forwards,
    toyMagSplit 0.65s ease-in-out 3.7s forwards;
}

.toy-spark-bar {
  animation: toySparkWipe 0.7s cubic-bezier(0.76, 0, 0.25, 0.97) 2.3s both;
}

@keyframes toyMagEnter {
  0%   { transform: translate(-60%, 20%) rotate(-15deg); }
  60%  { transform: translate(-40%, -5%) rotate(4deg); }
  100% { transform: translate(-40%, 0%) rotate(0deg); }
}
@keyframes toyMagCreep { from { transform: translateX(-40%); } to { transform: translateX(-15%); } }
@keyframes toyMagSnap  { from { transform: translateX(-15%); } to { transform: translateX(0%); } }
@keyframes toyMagSplit {
  0%   { transform: translate(0, 0) rotate(0deg); }
  60%  { transform: translate(-65%, 24%) rotate(-18deg); }
  100% { transform: translate(-60%, 20%) rotate(-15deg); }
}
@keyframes toyMagnetShake {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  40%      { transform: translateY(-6%) rotate(-4deg); }
  60%      { transform: translateY(0) rotate(0deg); }
  80%      { transform: translateY(-2.5%) rotate(2deg); }
}
@keyframes toySparkWipe {
  from { transform: translateX(101%); }
  to   { transform: translateX(-101%); }
}
```

---

## 6. 101-Point `linear()` Icon Morphs (`#82`)

Built from `6px` rounded bars (`#333333`, `border-radius: 10px` or `18px`) in a shared `54×42px` or `45×45px` CSS box — never by swapping unrelated `<svg>` files.

```css
:root {
  --yui-linear-spring: linear(
    0, -0.0003, -0.0013, -0.0028, -0.0047, -0.0071, -0.0099, -0.013, -0.0162, -0.0197,
    -0.0232, -0.0268, -0.0303, -0.0337, -0.037, -0.04, -0.0428, -0.0452, -0.0472, -0.0487,
    -0.0496, -0.0499, -0.0496, -0.0485, -0.0465, -0.0437, -0.04, -0.0353, -0.0295, -0.0225,
    -0.0144, -0.005, 0.0057, 0.0179, 0.0314, 0.0465, 0.0632, 0.0816, 0.1017, 0.1235,
    0.1472, 0.1728, 0.2004, 0.23, 0.2617, 0.2957, 0.3318, 0.3702, 0.411, 0.4543,
    0.5, 0.5457, 0.589, 0.6298, 0.6682, 0.7044, 0.7383, 0.77, 0.7996, 0.8272,
    0.8528, 0.8765, 0.8983, 0.9184, 0.9368, 0.9535, 0.9686, 0.9821, 0.9943, 1.005,
    1.0144, 1.0225, 1.0295, 1.0353, 1.04, 1.0438, 1.0465, 1.0485, 1.0496, 1.0499,
    1.0496, 1.0487, 1.0472, 1.0452, 1.0428, 1.0401, 1.037, 1.0337, 1.0303, 1.0268,
    1.0232, 1.0197, 1.0162, 1.013, 1.0099, 1.0072, 1.0047, 1.0028, 1.0013, 1.0003, 1
  );
}
```

### PC ↔ Phone Morph (`2400ms` cycle)
```html
<div class="morph-device" data-yui-loop="2400">
  <span class="morph-device__screen"></span>
  <span class="morph-device__stand"></span>
</div>
```

```css
.morph-device {
  position: relative;
  width: 54px;
  height: 42px;
}

.morph-device__screen {
  position: absolute;
  top: 0;
  left: 50%;
  box-sizing: border-box;
  width: 54px;
  height: 32px;
  border: 6px solid #333333;
  border-radius: 10px;
  transform: translate(-50%, 0);
  animation:
    morphScreenToPhone 0.75s var(--yui-linear-spring) 0s both,
    morphScreenToPc    0.75s var(--yui-linear-spring) 1.2s forwards;
}

.morph-device__stand {
  position: absolute;
  bottom: 0;
  left: 50%;
  width: 25px;
  height: 6px;
  border-radius: 10px;
  background: #333333;
  transform: translate(-50%, 0);
  animation:
    morphStandToPhone 0.75s var(--yui-linear-spring) 0s both,
    morphStandToPc    0.75s var(--yui-linear-spring) 1.2s forwards;
}

@keyframes morphScreenToPhone {
  from { width: 54px; height: 32px; transform: translate(-50%, 0) rotate(0deg); }
  to   { width: 54px; height: 37px; transform: translate(-50%, 3px) rotate(90deg); }
}
@keyframes morphScreenToPc {
  from { width: 54px; height: 37px; transform: translate(-50%, 3px) rotate(90deg); }
  to   { width: 54px; height: 32px; transform: translate(-50%, 0) rotate(0deg); }
}
@keyframes morphStandToPhone {
  from { width: 25px; transform: translate(-50%, 0); }
  to   { width: 13px; transform: translate(-50%, -31px); }
}
@keyframes morphStandToPc {
  from { width: 13px; transform: translate(-50%, -31px); }
  to   { width: 25px; transform: translate(-50%, 0); }
}
```

### Endcap Joint Pivot (`transform-origin: center calc(100% - 3px)`)
For `6px`-thick rafters (`border-radius: 18px`), centering the pivot `3px` inside the rounded tip prevents corner gaps at the apex:

```css
.morph-rafter {
  width: 6px;
  height: 30px;
  border-radius: 18px;
  background: #333333;
  transform-origin: center calc(100% - 3px);
}
```

---

## 7. Frosted 3D Hinges (`#41` Window & `#42` Double-Sided Locker)

Pairs `perspective(600px) rotateY(...)` with `rgba(255, 255, 255, 0.5); backdrop-filter: blur(8px)`. For rotations past `90deg` (`150deg–160deg`), toggle an inner `::after` back-face cover `0.15s` after rotation begins instead of relying on `backface-visibility`.

```html
<div class="hinge-frame" data-yui-loop="3500">
  <div class="hinge-leaf hinge-leaf--left"></div>
  <div class="hinge-leaf hinge-leaf--right"></div>
</div>
```

```css
.hinge-frame {
  display: flex;
  width: 172px;
  height: 118px;
  border: 8px solid #C7CBFF;
  border-radius: 8px;
}

.hinge-leaf {
  position: relative;
  width: 50%;
  height: 100%;
  border: 8px solid #A6ACFF;
  background: rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(8px);
}

.hinge-leaf--left {
  transform-origin: left center;
  animation:
    hingeOpenL  0.6s ease-in-out 0.3s both,
    hingeCloseL 0.4s ease-in-out 2.5s forwards;
}

.hinge-leaf--right {
  transform-origin: right center;
  animation:
    hingeOpenR  0.6s ease-in-out 0.3s both,
    hingeCloseR 0.4s ease-in-out 2.5s forwards;
}

/* Double-sided back-face cover for >90deg locker doors */
.hinge-leaf::after {
  content: "";
  position: absolute;
  inset: 0;
  background: #FFCFD9;
  opacity: 0;
  animation:
    hingeBackShow 0.1s linear 0.45s forwards,
    hingeBackHide 0.1s linear 2.65s forwards;
}

@keyframes hingeOpenL {
  0%   { transform: perspective(600px) rotateY(0deg); }
  60%  { transform: perspective(600px) rotateY(-140deg); }
  100% { transform: perspective(600px) rotateY(-130deg); }
}
@keyframes hingeCloseL {
  from { transform: perspective(600px) rotateY(-130deg); }
  to   { transform: perspective(600px) rotateY(0deg); }
}
@keyframes hingeOpenR {
  0%   { transform: perspective(600px) rotateY(0deg); }
  60%  { transform: perspective(600px) rotateY(140deg); }
  100% { transform: perspective(600px) rotateY(130deg); }
}
@keyframes hingeCloseR {
  from { transform: perspective(600px) rotateY(130deg); }
  to   { transform: perspective(600px) rotateY(0deg); }
}
@keyframes hingeBackShow { from { opacity: 0; } to { opacity: 1; } }
@keyframes hingeBackHide { from { opacity: 1; } to { opacity: 0; } }
```
