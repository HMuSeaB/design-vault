# Motion Primitives Reference (Source-Extracted)

This file distills exact CSS/DOM motion mechanisms extracted from Next.js builds and runtime CSSOM (`yui540.com` shell and `/motions/{40,41,32,42,82}`). All artwork/copy is excluded; only geometry, DOM nesting skeletons, `transform-origin` pivots, curves, and keyframe stop tables are recorded.

Do NOT approximate these with generic `ease-out` or eyeball guesses. Assemble the **DOM skeleton first** (clippers, pivots, pseudo-elements), then wire the **exact timing and keyframe stops**.

---

## 1. Core Architectural Engine: `useToggle` Multi-Phase Replay

Instead of cramming complex enter + hold + exit choreography into one `infinite` CSS `@keyframes` rule, `yui540.com/motions` cells use a per-cell React `key` remount loop:

- **Mechanism**: Each cell runs an independent `setInterval(..., periodMs)` hook that toggles a boolean state (`flag`) and passes `key={String(flag)}` to the cell's inner wrapper.
- **Why it matters**: Remounting resets every child's **chained CSS animations** (`animation: enter 0.6s ease-in-out 0.2s both, exit 0.6s ease-in-out 1.5s forwards`) cleanly on independent clocks (`1400ms`, `2500ms`, `2000ms`, `3800ms`, `7200ms`, `3300ms`), avoiding synchronization across the grid and avoiding awkward percentage math inside `infinite` keyframes.
- **Static fallback**: When building single-shot or pure-HTML/CSS pages without React, attach a lightweight `setInterval(() => el.replaceChildren(...))` or toggle a replay class (`void el.offsetWidth`) with the cell's exact `periodMs`.

---

## 2. Easing & Overshoot Families (Never Unify Under One Curve)

1. **60% / 40% Keyframe Overshoot (`ease-in-out`) — yui.'s Primary Toy Signature**
   - Easing stays `ease-in-out` (`0.4s`–`0.8s`); overshoot lives explicitly at `60%` (arrival) or `40%` (anticipation before exit):
     - Arrival overshoot: `from { A } 60% { A + 10–15% overshoot } to { B }`
     - Anticipation exit: `from { B } 40% { B - recoil } to { A }`
   - Never move this overshoot into `cubic-bezier(x, >1.45, ...)` — doing so distorts intermediate holds and breaks multi-stop physics.
2. **Page Shell & Title Curves (`cubic-bezier`)**
   - Curtain center seam: `cubic-bezier(0.93, 0, 0.1, 1.01)` (`0.4s`)
   - Character roll-up & clip-wipe ghost: `cubic-bezier(0.91, 0.02, 0.12, 0.99)` (`0.9s`)
   - Dual-layer `clip-path` wipe: `cubic-bezier(1, 0.02, 0, 0.97)` (`0.7s`)
   - Card image hover zoom: `cubic-bezier(0, 0.15, 0.25, 0.99)` (`0.55s`)
   - Card caption fade: `cubic-bezier(0, 0, 0.28, 1)` (`0.4s`)
   - Magnet spark / fast wipe: `cubic-bezier(0.76, 0, 0.25, 0.97)` (`0.7s`)
3. **CSS `linear(...)` Spring Table (Icon Morph `#82`)**
   - 101-point symmetric anticipation-overshoot curve over `0.75s`: dips to `-0.0499` around 21%, crosses `0.5` at midpoint, overshoots to `1.0499` around 79%, settles at `1`.
   - Use for morphing structural dimensions (`width`, `height`, `rotate(0deg -> 90deg)`) where symmetric pre-recoil + post-overshoot reads like a mechanical detent:
     ```css
     linear(0, -0.0003, -0.0013, -0.0028, -0.0047, -0.0071, -0.0099, -0.013, -0.0162, -0.0197, -0.0232, -0.0268, -0.0303, -0.0337, -0.037, -0.04, -0.0428, -0.0452, -0.0472, -0.0487, -0.0496, -0.0499, -0.0496, -0.0485, -0.0465, -0.0437, -0.04, -0.0353, -0.0295, -0.0225, -0.0144, -0.005, 0.0057, 0.0179, 0.0314, 0.0465, 0.0632, 0.0816, 0.1017, 0.1235, 0.1472, 0.1728, 0.2004, 0.23, 0.2617, 0.2957, 0.3318, 0.3702, 0.411, 0.4543, 0.5, 0.5457, 0.589, 0.6298, 0.6682, 0.7044, 0.7383, 0.77, 0.7996, 0.8272, 0.8528, 0.8765, 0.8983, 0.9184, 0.9368, 0.9535, 0.9686, 0.9821, 0.9943, 1.005, 1.0144, 1.0225, 1.0295, 1.0353, 1.04, 1.0438, 1.0465, 1.0485, 1.0496, 1.0499, 1.0496, 1.0487, 1.0472, 1.0452, 1.0428, 1.0401, 1.037, 1.0337, 1.0303, 1.0268, 1.0232, 1.0197, 1.0162, 1.013, 1.0099, 1.0072, 1.0047, 1.0028, 1.0013, 1.0003, 1)
     ```
4. **Guanmo Spring System** (separate author; never mix with yu1dot):
   - Tokens: spring `cubic-bezier(0.3, 1.45, 0.5, 1)`, ease `cubic-bezier(0.16, 1, 0.3, 1)`, press `45ms cubic-bezier(0.2, 0.8, 0.2, 1)` (`scale(0.95–0.96)`, `opacity: 0.78`), return `130ms cubic-bezier(0.2, 0.9, 0.34, 1.16)`, or JS `springValue` (`exp(-15t)`, `omega = 13 rad/s`).

---

## 3. Page Shell & Title Primitives (`yui540.com`)

### Primitive A: Split Horn Opening Curtain (`PageTransition`)
- **Why it looks flared ("horn shape")**: The wrapper is `141% × 141%` centered (`translate(-50%, -50%)`), so each `50%` half is `70.5%` of the viewport. Rounding `border-bottom-right-radius` / `border-bottom-left-radius` from `0%` to `100%` creates an elliptical curve spanning the entire half-width; combined with horizontal `translateX(±101%)`, the gap opens narrow at the top and wide at the bottom.
- **DOM Skeleton**:
  ```html
  <div class="veil" style="--delay: 0.2s">
    <div class="veil-box"></div> <!-- ::before = left half, ::after = right half -->
    <span class="veil-seam"></span> <!-- 3px center line -->
  </div>
  ```
- **Exact Timeline**:
  1. `0.2s` (`0.4s`, `cubic-bezier(0.93, 0, 0.1, 1.01)`): `.veil-seam` (`width: 3px; height: 100%; background: #333`) translates `translateX(-50%) translateY(0 -> -101%)`.
  2. `0.6s` (`0.45s`, `ease-out`): `.veil-box::before` rounds `border-bottom-right-radius: 0% -> 100%`; `::after` rounds `border-bottom-left-radius: 0% -> 100%`.
  3. `0.7s` (`0.9s`, `ease-in-out`): `::before` slides `translateX(0 -> -101%)`; `::after` slides `translateX(0 -> 101%)`.
  4. `1.6s`: `onAnimationEnd` on the right slide unmounts `.veil` from the DOM (`pointer-events: none` during opening so clicks pass through).

### Primitive B: Dual-Layer `clip-path` Wipe Heading
- **DOM Skeleton**: Two stacked copies (`nth-child(1)` solid `#333` bg + white text on top; `nth-child(2)` plain `#333` text underneath).
- **Exact Timeline**: Front copy `clip-path` sweeps left-to-right in `0.7s cubic-bezier(1, 0.02, 0, 0.97) 0s both`, then fades (`0.1s ease-out 1.2s forwards`) revealing the plain copy; ghost/subtitle sweeps at `+0.5s`.

### Primitive C: Per-Character Clip Roll-Up & 5-Stop Squash-Bounce
- **Roll-Up**: Each character sits inside an `overflow: hidden` span; inner glyph translates `translateY(0% -> -100%)` over `0.9s cubic-bezier(0.91, 0.02, 0.12, 0.99)` with `50ms` per-character stagger (`0.1s`, `0.15s`, `0.2s`...).
- **5-Stop Squash-Bounce Subtitle**: `0.8s ease-in-out`, `50ms` per-char stagger; `opacity: 0 -> 1` from 50%; `scale(1,1) -> (1.5,0.7) -> (0.8,1.4) -> (1.3,0.7) -> (1,1)`.

### Primitive D: SVG Signature Draw & Mascot Breath
- **Signature**: Main strokes `stroke-dasharray: 0 L -> L L` over `1.6s ease-in-out` (delay `0.5s`/`0.6s`); dot `opacity: 0 -> 1` in `0.1s` at `2.1s`.
- **Mascot**: Squash-land `0.7s ease-in-out 2.5s` (`translateY(55%) scale(1.2,0.9) -> translateY(-10%) scale(0.85,1.16) -> scale(1,1)`), then infinite `2s ease-in-out` breath `scale(1,1) -> scale(1.05,1.02)`.

---

## 4. Toy & Stage Primitives (`/motions/{40,41,32,42,82}`)

### Primitive E: 640×640 Responsive Scaled Stage
- Never try to recalculate pixel coordinates per breakpoint; lock internal geometry to `--size: 640px; --gap: 24px` and scale uniformly:
  ```css
  position: absolute; top: 50%; left: 50%;
  width: 640px; height: 640px;
  transform: translate(-50%, -50%) scale(calc(min(100vw, 640px) / 640px));
  overflow: hidden;
  ```
- Grid cells: 2×3 (`grid-template-columns: repeat(2, 1fr); grid-template-rows: repeat(3, 1fr); inset: 24px; gap: 24px; border-radius: 25px`) or 2×2 (`inset: 98px 24px 97px 24px; border-radius: 50px` in `#82`, `264×211px` at `top/bottom: 98px, left/right: 44px; border-radius: 30px` in `#32`).

### Primitive F: Damped Pendulum & Pin-Hole Pivot
- **DOM Skeleton**: Outer position wrapper (`top`, `left`, `filter: drop-shadow(...)`) + inner suspended tag (`transform-origin: center 18px`, NOT `top center` — the pin sits 18px below the top edge!).
- **Exact Stops (`#41` Tag, `2900ms` cycle)**:
  - Outer drift+tilt (`1.6s ease-in-out 0s both`): `0% translate(-150%,-60%) rotate(20deg)` -> `25% (50%,10%) rotate(-10deg)` -> `50% (-20%,-5%) rotate(5deg)` -> `75% (5%,2%) rotate(-2.5deg)` -> `100% (0,0) rotate(0deg)`.
  - Outer anticipation exit (`0.7s ease-in-out 2s forwards`): `from translateY(0)` -> `40% translateY(20%)` -> `to translateY(-140%)`.
  - Inner swing (`1.6s ease-in-out`): `0% 80deg -> 25% -30deg -> 50% 10deg -> 75% -5deg -> 100% 0deg`.

### Primitive G: 3D Perspective Hinge + Frosted Glass (`#41` Window, `#42` Locker)
- **DOM Skeleton**: Frame (`border: 8px solid`) -> Left/Right leaf (`width: 50%`, `background: rgba(255,255,255,0.5); backdrop-filter: blur(8px)`, `transform-origin: left center` / `right center`).
- **Exact Stops**: Open `0.6s ease-in-out 0.3s both`: `perspective(600px) rotateY(0deg) -> 60% rotateY(±140deg) -> to rotateY(±130deg)`. Close `0.4s ease-in-out 2.5s forwards`: `rotateY(±130deg -> 0deg)`.
- **Locker front/back swap (`#42`)**: When a door rotates past `90deg` (`perspective(600px) rotateY(0 -> 160deg -> 150deg)`), toggle an inner `::after` back-face cover (`opacity: 0 -> 1` in `0.1s` delayed `0.15s` after rotation start) to fake double-sided thickness cleanly without `backface-visibility` flicker.

### Primitive H: Magnetic Pull -> Violent Snap -> Parent Impact Recoil (`#41` Magnets)
- **4-Stage Choreography (`4500ms` cycle)**:
  1. Enter (`0.6s ease-in-out 0.2s`): `(-60%, 20%) rotate(-15deg) -> 60% (-40%, -5%) rotate(4deg) -> (-40%, 0%) rotate(0deg)`.
  2. Creep (`1.6s ease-in 1s`): `-40% -> -15%` (accelerating attraction).
  3. Snap (`0.1s ease-out 2.5s`): `-15% -> 0%` (instant impact).
  4. Impact reaction: Parent wrapper shakes (`0.5s ease-in-out 2.55s`: `40% translateY(-6%) rotate(-4deg) -> 60% 0 -> 80% translateY(-2.5%) rotate(2deg) -> 100% 0`) while clipped spark bars wipe across (`0.7s cubic-bezier(0.76, 0, 0.25, 0.97) 2.3s`).
  5. Spring apart (`0.65s ease-in-out 3.7s`).

### Primitive I: Surface-to-Solid Morphing via Shared Grid & Pseudo-Parts (`#82`)
- **Rule**: Never swap two unrelated `<svg>` files. Build one `45×45px` or `54×42px` CSS box of `6px` rounded bars (`border-radius: 18px`) with explicit joint pivots (`transform-origin: center calc(100% - 3px)` so a `6px` thick bar rotates around its rounded endcap center!).
- **Example (Home)**: Base U-frame draws width `0 -> 110% -> 100%` (`0.4s`), grows height `6px -> 34px -> 30px` (`0.4s`), roof rafters rotate down from `±90deg -> ±44deg -> ±53deg` (`0.5s` around endcap `calc(100% - 3px)`), door pops up `height: 0 -> 25px -> 18px -> 20px` (`0.7s`).

---

## 5. Engineering Pitfalls (Verified in Headless Chrome)

1. **Blocking Google Fonts stalls CSS intro animations**: `<link rel="stylesheet" href="https://fonts.googleapis.com/...">` blocks First Contentful Paint. On slow/offline networks, CSS animations sit frozen for 5+ seconds until fonts time out. Always load external fonts non-blocking:
   ```html
   <link rel="stylesheet" href="..." media="print" onload="this.media='all'">
   <noscript><link rel="stylesheet" href="..."></noscript>
   ```
2. **Pre-render content behind curtains**: Never delay `.site-header` or `.hero` fade-in past curtain opening (`1.6s`), or the parting curtain reveals a blank white void instead of content peeking through the gap.
3. **Never synchronize independent toy clocks**: If all 6 cells share one `setInterval` period, the grid feels mechanical and lifeless. Stagger periods deliberately (e.g. `1400 / 2500 / 2000 / 3800 / 7200 / 3300 ms`).
4. **Animate `transform`, `opacity`, `clip-path`, and `border-radius` (for curtain) — avoid `box-shadow` / `filter` animations** except where explicitly specified (`drop-shadow` glow on candy/ribbon).
5. **Respect `border-radius` clipping on `overflow: hidden` + `transform`**: Add `transform: translateZ(0)` on rounded overflow-clipping containers (`border-radius: 30px; overflow: hidden`) so child animations do not bleed past rounded corners in WebKit/Blink.
