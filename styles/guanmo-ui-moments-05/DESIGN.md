---
version: 1
name: Guanmo UI Moments 05
slug: guanmo-ui-moments-05
kind: motion
mode: dark
mood: monochrome black, gravity, light and shadow, subtle deformation
source: "观默 (@guanmo_ai) X post 2026-11-24, https://x.com/guanmo_ai/status/2125078202989048229 - UI micro-interactions collection ep. 05, 12s video, 36 animations in a 6x6 grid. Live gallery and source: https://github.com/guanmo-ai/ui-moments (MIT)"
colors:
  background: "#000000"
  card: "#111111"
  element: "#FFFFFF"
  element-dim: "#9A9A9A"
  element-faint: "#555555"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 13px, fontWeight: 400, lineHeight: 1.3 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 11px, fontWeight: 400, lineHeight: 1.2 }
spacing:
  grid-gap: 8px
  card-padding: 16px
rounded:
  card: 8px
  element: 9999px
---

# Design System: Guanmo UI Moments 05

Source: 观默 (@guanmo_ai), "全新顶级 UI 微交互动效合集（第 5 期）", 2026-11-24. The post names Pull Cord Lamp, Eclipse, Magnetic Button, and Hue Orbit; the video shows all 36. Only the motion principles and the catalogue were extracted. The video itself is not redistributed here. Live demos and copyable source live in the author's repo: https://github.com/guanmo-ai/ui-moments (MIT, 144 featured works plus 181 more).

## 1. Visual Theme

A black field with a 6x6 grid of dark cards, same as episode 04. Every animation is monochrome: white and grey shapes on black, no colour at all.

Where episode 04 was elastic and physical, episode 05 is gravity and light. The author's line: when gravity pulls and light fades in and out, even restrained black and white has a heartbeat. Subtle micro-deformation plus clear, transparent light-to-dark transitions, minimal lines holding deep tension.

## 2. Motion Principles

- Gravity pulls, light answers. A cord lamp swings and glows, an eclipse slides across a moon, a magnetic button leans toward the cursor, a hue orbit circles a centre. The motion has weight, and the brightness follows the weight.
- Small deformation, not big movement. A jelly wobbles, a volume bulges, a card tilts, a slider stretches a little. The shape changes by a few pixels and the eye reads it as alive.
- Light and dark do the talking. Brightness fades in and out cleanly: a breath orb glowing, a pull cord lamp lighting up, an eclipse dimming. No colour is needed when the light is right.
- The surprise is quiet. Good interaction design, in the author's words, is a surprise that arrives without a sound. Nothing flashes, nothing jumps, the control just responds the way a real object would.
- Keep it monochrome while prototyping. If the motion reads in black and white, it will read in colour too. Colour is added last, never as a substitute for motion.

## 3. The 36 Animations in Episode 05

| # | Name | What moves |
|---|---|---|
| 01 | Six Dot Orbit | six dots orbiting a centre |
| 02 | Bulge Volume | a volume bar bulging as it fills |
| 03 | Hue Orbit | coloured dots orbiting a grey centre (the one colour exception in the grid) |
| 04 | Jelly | a jelly blob wobbling |
| 05 | Chip Input | chips typing themselves into an input |
| 06 | Center Bars | bars growing from the centre |
| 07 | Magnetic Button | a button leaning toward the cursor |
| 08 | Pull to Refresh | a list pulling down to refresh |
| 09 | Tile Relay | tiles passing a state along |
| 10 | Copy Button | a copy button confirming the copy |
| 11 | Cart Badge | a cart badge popping with a count |
| 12 | Plan Picker | plan cards selecting with a check |
| 13 | Infinity Loop | an infinity loop drawing itself |
| 14 | Text Reveal | text revealing letter by letter |
| 15 | Quarter Ring | a quarter ring sweeping around |
| 16 | Align Switch | a switch aligning its marks |
| 17 | Bounce | a pill bouncing up |
| 18 | Pull Cord Lamp | a cord lamp swinging and lighting up |
| 19 | Notch Slider | a slider snapping into notches |
| 20 | Sweep Lines | lines sweeping across |
| 21 | Tilt Card | a card tilting with the pointer |
| 22 | Triple Pulse | three pulses rippling out |
| 23 | Elastic Slider | a slider stretching elastically |
| 24 | Code Shake | code digits shaking, then verifying |
| 25 | Breath Orb | an orb glowing as it breathes |
| 26 | Stagger Rows | rows staggering in one by one |
| 27 | Wi-Fi Signal | a Wi-Fi signal fanning out |
| 28 | Hold to Confirm | a hold filling, then confirming a delete |
| 29 | Cover Flow | covers flowing across |
| 30 | Strength Meter | a password strength meter filling |
| 31 | Three Dot Bounce | three dots bouncing in turn |
| 32 | Groove | a diamond grooving in place |
| 33 | Step Track | a stepper tracking progress |
| 34 | Elastic Accordion | an accordion stretching open |
| 35 | Tada | a star popping with a tada |
| 36 | Eclipse | a moon eclipsing |
Live in the demo (gallery/demo/guanmo-ui-moments-05.html): 13 of the episode's 36 cells — Pull Cord Lamp, Hue Orbit, Breath Orb, Hold to Confirm, Jelly, Chip Input, Pull to Refresh, Copy Button, Plan Picker, Notch Slider, Code Shake (correct code 2468), Strength Meter (default password "moments"), Step Track — ported from the author's own repo (guanmo-ai/ui-moments, MIT). The Magnetic Button has no repo implementation; the 40-dot Magnet Grid is live as its substitute, which makes 14 cells counting the substitute. The page also shows three episode-04 cells (Flip Coin, Ripple Pad, Bloom Toggle), which are not counted as episode-05 coverage. Two corrections: the repo has no magnetic button — the real control is the 40-dot Magnet Grid; Eclipse has no repo implementation, is video-only, and is not in the demo. The other 23 cells have no implementation in the author's public repo and are video-only; 13/36 is the ceiling (14 with the substitute).


## 4. Colour Palette and Roles

- Background #000000: the whole field.
- Card #111111: each cell in the grid, 8px radius.
- Element #FFFFFF: the moving shape, the toggle, the icon.
- Dim #9A9A9A: secondary shapes and resting states.
- Faint #555555: tracks, guides, and inactive marks.
- Hue Orbit is the exception: its orbiting dots carry colour against the grey centre. Every other cell stays monochrome.

Text on the grid is white for titles and grey for labels, small and quiet, so the motion stays the focus.

## 5. Components

- Button: one shape, one gesture, one resting state. Magnetic lean, jelly wobble, or copy confirm, but never two effects at once.
- Confirm: hold or swipe, fill as the finger moves, end with a clear state. Hold to Confirm is the pattern for destructive actions.
- Slider: snap into notches, stretch elastically, or bulge as it fills. The thumb always shows where the value is.
- Input: chips, code digits, and strength meters give feedback as the user types, not after.
- Lamp and orb: light is a state. Off is dim, on is glowing, and the transition between them is the animation.

## 6. Never

- Never add colour to make a dead control look alive. Fix the motion first.
- Never use a linear ease for a physical metaphor. Gravity, spring, or breath, or it will read as a slide.
- Never animate two metaphors on one control at the same time.
- Never copy the video frames as stills and call it the design. The design is the motion; use the live demo in the author's repo to see it move.

## 7. Use for

Micro-interactions on buttons, toggles, confirms, sliders, inputs, and menus on web or mobile. Pick one animation from the catalogue, open its live demo at https://github.com/guanmo-ai/ui-moments, copy its prompt or source, and apply it to one control only. Pairs with any colour style in this vault: the motion is monochrome, so it sits on a Tamaken gradient or a Flexoki paper page without clashing. Episode 04 (styles/guanmo-ui-moments-04/DESIGN.md) is the elastic companion set; episode 05 is the gravity and light companion set.

## Learned

这套教了我什么：重力和光影是一对，东西往下坠的时候影子得先到，变形才有重量。
