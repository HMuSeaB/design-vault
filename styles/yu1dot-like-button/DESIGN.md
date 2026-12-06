---
version: 1
name: yu1dot Like Button
slug: yu1dot-like-button
kind: motion
mode: light
mood: bright yellow, six thumbs-up buttons, code poster
source: "yui. / ゆいどっと (@yu1dot) X post 2026-12-05, https://x.com/yu1dot/status/2129038090744504806 - 'いいね👍.css', 0:21 video. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#FEDC01"
  card: "#FFFFFF"
  element: "#111111"
  like-red: "#DC2D44"
  like-green: "#77D961"
  like-orange: "#FD7929"
  like-blue: "#7275F9"
  like-gold: "#FEC429"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 13px, fontWeight: 400, lineHeight: 1.3 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 20px, fontWeight: 700, lineHeight: 1.2 }
spacing:
  grid-gap: 16px
  card-padding: 24px
rounded:
  card: 24px
  button: 9999px
  pill: 9999px
---

# Design System: yu1dot Like Button

Source: yui. / ゆいどっと (@yu1dot), 2026-12-05. A like button demo where the code is the poster: a code window in the middle shows the exact CSS, and thumbs-up buttons in coloured circles wobble around it. The video itself is not redistributed here. All six thumb colours were measured from the video frames with PIL (stable ±2 across 5 frames): field #FEDC01, red #DC2D44, orange #FD7929, green #77D961, blue #7275F9, gold #FEC429 (two gold thumbs, top-centre and bottom-centre).

## 1. Visual Theme

A bright yellow field, a white code window in the centre, and round thumbs-up buttons in red, orange, green, and blue circles floating around it. A small chibi girl mascot on the right says いいね! (Like!). A red pill at the top reads いいね👍.css. The whole thing is a poster for one small interaction, not a full page.

## 2. Motion Principles

- Small wobble, never a big bounce. The thumb swings a few degrees around its bottom-left corner and bobs a few percent up and down, then settles. The motion is continuous and gentle, like a hand waving.
- Two animations, one element. The swing rotates the thumb; the bounce moves the whole hand up and down. They run together at different speeds, which is what makes it feel alive instead of mechanical.
- The code is the design. The keyframes shown on screen are the whole spec, copied below as read from the frame:

```css
.thumbs-up {
  transform-origin: left bottom;
  animation: swing 1s ease-in-out 0.1s both;
}
.hand {
  animation: bounce 1s ease-in-out 0s both;
}
@keyframes swing {
  from, to { transform: rotate(0deg); }
  10% { transform: rotate(-12deg); }
  40% { transform: rotate(3deg); }
  60% { transform: rotate(-6deg); }
  80% { transform: rotate(1.5deg); }
}
@keyframes bounce {
  from, to { transform: translateY(0); }
  10% { transform: translateY(-6%); }
  40% { transform: translateY(6%); }
  60% { transform: translateY(-3%); }
  80% { transform: translateY(3%); }
}
```

Note: the 1fps frames of the video look nearly identical, because the wobble is small and fast. The motion above is taken from the code visible in the frames, not from comparing frame phases.

## 3. Colour Palette and Roles

- Background #FFDF01: the whole field, bright yellow.
- Card #FFFFFF: the code window in the centre.
- Element #111111: code text and the mascot outlines.
- Like red #EC294B: one thumbs-up circle, the いいね.css pill.
- Like green #72E262: one thumbs-up circle.
- Orange and blue: the other two thumbs-up circles, colour only, no hex measured.

## 4. Components

- Like button: a white thumbs-up glyph inside a solid coloured circle. On press it squashes, on release it swings and bounces once, then rests.
- Code window: a white rounded card with a macOS-style traffic-light header, showing the CSS that drives the button. The window is part of the design, not documentation after the fact.
- Mascot reaction: a small chibi face that says いいね! when the button is liked. The character reacts; the button itself stays simple.

## 5. Never

- Never make the wobble big. A few degrees of rotation and a few percent of travel is enough; more reads as shaking.
- Never use a hard jump between states. The thumb swings and bounces, it does not snap.
- Never add colour outside the buttons and the pill. The yellow field and the white window carry everything else.
- Never copy the video frames as stills and call it the design. The design is the motion and the code; open the original post to see it move.

## 6. Use for

Like, favourite, and reaction buttons on web or mobile, wherever a tap should feel cheerful instead of flat. Copy the swing and bounce keyframes above onto one button only, on a bright yellow field if the page can take it, or on white with the coloured circles kept. Pairs with styles/yu1dot-elastic-ui/DESIGN.md: same toy-like world, same one-overshoot spring.

## Learned

这套教了我什么：点赞的爽感不在按下去，在按完之后——六个拇指先摇摆，五颗心再飞出来，欢呼还要再响第二遍。
