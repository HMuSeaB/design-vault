---
version: 1
name: yu1dot.net Day / Night
slug: yu1dot-net-day-night
kind: motion
mode: light/dark
mood: white field, toy-like world, big MOTION type, one clickable blob; night is the same scene asleep
source: "Inspired by the look of yuidot.net (yui. / @yu1dot, https://yuidot.net). The site's source is not public and its footer forbids unauthorised reproduction, so this page is original code written from scratch — no code, text, image, or asset from that site was copied. Day palette measured from the site's public built files (#F9F9F9 / #F5F5F5 / #E9E9E9, Montserrat, 0.4em letter-spaced caps); the night palette is our own design, a deliberate inversion in the same spirit. Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#FFFFFF"
  card: "#F9F9F9"
  panel: "#F5F5F5"
  line: "#E9E9E9"
  element: "#111111"
  element-dim: "#9A9A9A"
  signal-red: "#F17D83"
  signal-yellow: "#EFC767"
  signal-green: "#7DE3B1"
  sun: "#F5C518"
  night-background: "#14141F"
  night-card: "#1E1E2E"
  night-panel: "#262638"
  night-line: "#2E2E44"
  night-element: "#F5F5F5"
  night-blob: "#3A3A52"
  moon: "#F5E9B8"
  star: "#FFFFFF"
  cap: "#7DE3B1"
typography:
  title: { fontFamily: "Montserrat, Helvetica Neue, Arial, sans-serif", fontSize: 56px, fontWeight: 800, lineHeight: 1.0, letterSpacing: "0.4em" }
  label: { fontFamily: "Montserrat, Helvetica Neue, Arial, sans-serif", fontSize: 12px, fontWeight: 700, lineHeight: 1.3, letterSpacing: "0.3em" }
  code: { fontFamily: "ui-monospace, SF Mono, Menlo, Consolas, monospace", fontSize: 12px, fontWeight: 400, lineHeight: 1.7 }
spacing:
  grid-gap: 16px
  card-padding: 24px
rounded:
  card: 32px
  button: 9999px
  pill: 9999px
---

# Design System: yu1dot.net Day / Night

Source: the look of yuidot.net (yui. / @yu1dot). The site is a Next.js portfolio with no public source and a footer that forbids unauthorised reproduction, so nothing was taken from it. What was taken is the impression: a white field, a toy-like world, one huge MOTION word, and a character you can poke. The page below is original code in that spirit, with a day/night toggle the original site does not have — the night side is our own design, the same scene gone to sleep.

Day palette and type were measured from the site's public built files: greys #F9F9F9, #F5F5F5, #E9E9E9, Montserrat, letter-spacing 0.4em on the big caps word. The character "Mochi" is an original CSS blob (round body, two dot eyes, small mouth, two feet), not the site's mascot.

## 1. Visual Theme

One square stage, one scene, two themes. Day: white field #FFFFFF, grey panels #F9F9F9 / #F5F5F5, black type #111111, a yellow sun with dashed rotating rays, two drifting clouds, and Mochi breathing on the ground. Night: the same layout inverted — deep indigo field #14141F, panels #1E1E2E / #262638, pale type #F5F5F5, a cratered moon with a soft glow, twinkling stars, an occasional shooting star, and Mochi asleep in a mint sleep cap, eyes closed, mouth a small round "o".

The toggle is a toy, not a switch: a 96×44 pill whose knob is a sun by day and a moon by night, sliding 52px with a squash on press. Switching themes cross-fades the whole scene in 0.6s — the sun sets as the moon rises, the stars fade in staggered, the cap slides onto Mochi's head.

## 2. Motion Principles

- Two systems, one page, kept separate. Day motion is yu1dot's ease-out family (cubic-bezier(0.87, 0.05, 0.02, 0.97) for entrances and slides, (0.64, 0.08, 1, 0.97) for floating deco, (0, 0.31, 0.18, 0.99) for soft drift), 0.6–0.8s. Night motion is the same family run slower (breathing 3s instead of 2s, sleepy hop 0.8s instead of 0.6s) — the scene is tired, not a different style.
- Overshoot lives in keyframes, not in the easing. The hop is four stops (rise, squash, tip) on plain ease-in-out, the same recipe as the fish flop in styles/yu1dot-character-animations/DESIGN.md.
- Split the jobs. The outer wrapper does the hop and rotation, the inner blob does the breathing. A creature animated with one flat transform is not cute.
- One press, one performance, then rest. Day: hop + five deco pieces flying out staggered 0.4–1.1s on two different easings (fly + move) + a "!" popping a second beat at 0.6s. Night: a slow heavy hop + three "Z" letters floating up staggered 0 / 0.35 / 0.7s.
- Ambient motion never stops, but it stays quiet. Day: breathing 2s, clouds drifting, sun rays rotating 14s. Night: stars twinkling 2.2s staggered, moon glow pulsing 3s, a shooting star every 7s (mostly idle, one streak).
- Transform and opacity only. No width, height, box-shadow, or filter animation anywhere.

## 3. The Scene

| # | Element | Day | Night |
|---|---|---|---|
| 01 | Field | #FFFFFF | #14141F |
| 02 | MOTION word | black, 56px, 0.4em tracking | pale #F5F5F5, same size |
| 03 | Sky body | yellow sun, dashed rays rotating | cratered moon #F5E9B8, glow pulsing |
| 04 | Sky extras | two drifting clouds | 8 twinkling stars, shooting star every 7s |
| 05 | Mochi | white-grey blob, open dot eyes, smile | slate blob #3A3A52, closed eyes, sleep cap, "o" mouth |
| 06 | Ground | soft grey ellipse shadow | darker ellipse shadow |
| 07 | Toggle | sun knob left | moon knob right, slid 52px |
| 08 | Code window | mochi-hop.css keyframes printed on the poster | same window, dark panels |

## 4. Colour Palette and Roles

- Background #FFFFFF: the whole day field, measured from the site.
- Card #F9F9F9 / panel #F5F5F5 / line #E9E9E9: panels, clouds, and the code window, measured from the site.
- Element #111111: type and Mochi's eyes and mouth by day.
- Dim #9A9A9A: labels, hints, and the toggle labels.
- Signal red #F17D83, yellow #EFC767, green #7DE3B1: the five deco pieces on a day poke, taken from the yu1dot-elastic-ui signal set so the page sits with the rest of the vault.
- Sun #F5C518: the day sun and the toggle knob by day.
- Night background #14141F, card #1E1E2E, panel #262638, line #2E2E44: the night inversion, our own choice.
- Night element #F5F5F5: type and Mochi's closed eyes at night.
- Night blob #3A3A52: Mochi asleep.
- Moon #F5E9B8: the moon, its glow, and the toggle knob at night.
- Cap #7DE3B1: the sleep cap, the signal green reused so the night still belongs to the same page.

## 5. Components

- Scene: a centred square stage (max 560px, aspect-ratio 1, 32px radius), one toy, nothing else above the fold. The stage is the poster.
- Mochi: a CSS blob, 120px, border-radius 50% 50% 46% 46% / 56% 56% 44% 44%, transform-origin bottom centre. Wrapper hops, inner body breathes. Press squashes, release springs back.
- Toggle: 96×44 pill, 36px knob, sun face by day (white highlight dot), moon face by night (two craters fading in). Knob slides 52px in 0.6s ease-out, squashes to 0.88 on press.
- Code window: macOS traffic-light header, filename mochi-hop.css, the hop keyframes printed where they can be copied — the code is part of the poster, as in the author's character posters.
- Hint line: "TAP MOCHI" under the scene, switching to "MOCHI IS SLEEPING" at night.

## 6. Never

- Never copy anything from yuidot.net — no code, no text, no image, no asset. The page is inspired by its look, not reproduced from it.
- Never make the night a different design. Same layout, same character, same motion family, only slower and darker.
- Never let the toggle be a plain switch. It is a toy: sun and moon faces, squash on press, 0.6s slide.
- Never animate a creature with one flat transform. Wrapper hops, inner body breathes.
- Never use a wobble that will not stop. One hop, one burst, then rest. Ambient motion is breathing and twinkling, not shaking.
- Never animate width, height, box-shadow, or filter. Transform and opacity only.
- Never add colour outside the signal set and the sun/moon. Black, white, and grey carry the scene; colour is a signal.

## 7. Use for

A portfolio-style landing scene, a day/night theme demo, or an empty state with a character. Pick the scene, swap in your own character, keep the hop under 0.8s and the toggle a toy. Pairs with styles/yu1dot-elastic-ui/DESIGN.md (the signal colours and the squash-and-stretch spring) and styles/yu1dot-character-animations/DESIGN.md (the hop recipe and the code-on-the-poster pattern).

## Learned

这套教了我什么：白天黑夜不用换场景，同一只团子闭上眼睛睡着，就是夜晚。
