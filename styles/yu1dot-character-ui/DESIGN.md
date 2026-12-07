---
version: 1
name: yu1dot Character UI
slug: yu1dot-character-ui
kind: motion
mode: light
mood: warm brown on cream, two pages of character controls, 9-second loop
source: "yui. / ゆいどっと (@yu1dot) X post 2026-11-21, https://x.com/yu1dot/status/2123969712036196696 - 'UIにキャラクターを取り入れると生きてる感じ出て好き。' (I like how putting a character into a UI makes it feel alive), 0:20 video. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#FFFFFF"
  card: "#FFFFFF"
  element: "#2C2C2C"
  character-brown: "#9D8770"
  track-fill: "#C5B5A6"
  track-base: "#E5E0DA"
  stamp-bar: "#E0D9CF"
  window-cream: "#EDEDE5"
  iris: "#D5A664"
  blush: "#FDEADA"
  hair: "#BEB2A6"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 13px, fontWeight: 400, lineHeight: 1.3 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 20px, fontWeight: 700, lineHeight: 1.2 }
spacing:
  grid-gap: 16px
  card-padding: 24px
rounded:
  card: 28px
  button: 16px
  pill: 9999px
---

# Design System: yu1dot Character UI

Source: yui. / ゆいどっと (@yu1dot), 2026-11-21. One sentence, one demo: putting a character into a UI makes it feel alive. The video is a long horizontal strip of two pages, four cards each, sliding sideways on a 9.0-second loop, with a fixed "yei." top bar and a fixed "yuidot" bottom bar. The video itself is not redistributed here. The brown (#9D8770) was sampled from the cat fill in the video frames.

## 1. Visual Theme

White field, warm brown outlines, a chibi girl with grey-brown hair and one round brown cat. The cat is a hand-drawn flat blob: a horizontal ellipse body, two small triangle ears with cream inners, a short curved tail, five eye variants, and a small white w mouth. The signature "yei." sits at the top in a handwritten brown script, and a small cat-head mascot with "yuidot" sits at the bottom; both bars are fixed and never slide with the card strip. Cards are white with a thick brown rounded border (about 19px at the 1662px video canvas, corner radius about 110px by estimate).

## 2. Motion Principles

- The character is the control, not a decoration. The cat is the progress knob, the stamp, and the switch. Remove the cat and the control has nothing left; that is the test.
- One master clock. Every card runs on the same 9.0-second loop: page 1 visible 0-3.1s, slide out 3.1-4.3s, page 2 visible 4.3-7.6s, slide back 7.6-8.8s. All motion is a pure CSS timeline with fast-start gentle-settle ease-outs; overshoot lives in multi-stop keyframes, not in the easing.
- The character reacts to state. Loading shows the cat waiting, done shows the cat sparkling, a tap shows the cat saying something. Every state has a face.
- Whole-blob motion only. The cat never moves an ear, a tail, or a claw on its own. All cat motion is the whole blob translating, scaling, or rotating, or an eye-shape swap. The tail only tilts with the body.
- Speech is part of the UI. The character speaks in small bubbles: ここをタップ！ (tap here!), 読み込み中… (loading…), できた！ (done!). The words are the feedback, not an extra label.

## 3. The 8 Cards

Two pages, 2 by 2 each, sliding horizontally as one strip. The strip translates; it is not a camera push. After settling, cards land back at exactly the same screen positions.

Page 1:
| # | Name (Japanese) | What moves |
|---|---|---|
| 01 | Moving icon (動くアイコン) | a round chibi girl avatar, essentially still, blinking twice per 9s (at 200ms and 2400ms) |
| 02 | Mouse follow (マウス追従) | a brown cat leaning about 3px sideways and 8px up toward a fake cursor, with about 0.2-0.8s lag, never following it |
| 03 | Progress bar (プログレスバー) | an inchworm crawl: stretch, contract, hold, twice to the right end, then a hard jump back to the left in one frame |
| 04 | Stamp, relaxed (スタンプ だら〜ん) | a ring stamp that fades out, re-lands small, overshoots, and shatters a grey bar into fragments flying diagonally outward |

Page 2:
| # | Name (Japanese) | What moves |
|---|---|---|
| 05 | Loading (読み込み中) | a segmented bar (21%, 44%, 52%+) with three text states and one cat climbing the card's border corners |
| 06 | Stamp, failed (スタンプ だめだ〜) | a ring stamp with x x eyes and four crosses around it; lands about 4600ms out of phase with the relaxed stamp |
| 07 | Character switch (キャラクター切り替え) | a window whose shutters close, the cat swaps behind frosted glass, and the shutters reopen on an awake cat |
| 08 | Narrator (画面の解説役) | a large cropped cat typing three bubble lines, eyes switching dots to closed lines to stars, squashing down then springing up on each line change |

## 4. Colour Palette and Roles

- Background #FFFFFF: the whole field.
- Card #FFFFFF: each control sits on a white card with a thick #9D8770 border.
- Element #2C2C2C: outlines, near-black.
- Character brown #9D8770: the cat fill, sampled from the frames.
- Track fill #C5B5A6: the filled part of the progress track.
- Track base #E5E0DA: the unfilled part of the progress track.
- Stamp bar #E0D9CF: the grey bar behind the landing stamp, and the pale crosses.
- Window cream #EDEDE5: the window interior and the cats' inner ears.
- Iris #D5A664: the girl's amber irises.
- Blush #FDEADA: the girl's pale pink blush.
- Hair #BEB2A6: the girl's grey-brown hair.
- The amber, pink, and cream are part of the character and its window, not decoration added on top; the palette is still only brown, white, and those three warm accents.

## 5. Components

- Avatar: a black thick-outline circle with a Q-version girl head inside: grey-brown bob with straight bangs, one small black bow on the left, cream face, amber irises with black pupils, thin black upper eyeliner, pale pink blush, small o mouth. The head is essentially still (about 2px of drift, no tilt); the only motion is two blinks per 9s, 2200ms apart, each closing for about 100ms and fully closed for about one frame.
- Follower: a brown blob cat (triangle ears with cream inners, two white vertical-ellipse eyes, short curved tail, no mouth) and a fake cursor, a brown-outlined hollow triangle arrow pointing down-right. The cursor travels left-middle, up-left, top (holds 1000-1800ms), down-left, back to left-middle over 0-3000ms. The cat barely moves: about 3px sideways and 8px up over 3s, a slight lean toward the cursor with lag, its body stretching about 5% mid-segment. Eyes, ears, and tail have no independent motion.
- Progress bar: a horizontal track, pale grey #E5E0DA base, mid-brown #C5B5A6 fill running from the left end to the slider's left edge, no percentage digits anywhere. The slider is one dark-brown #9D8770 soft blob with two white dot eyes at its front-right. Inchworm crawl, two steps per cycle: stretch (front edge extends right), contract (rear edge catches up, becomes round, holds), stretch, contract, stop at the right end, then a hard jump back to the left end in one frame, no slide. Fill zeroes instantly on the jump.
- Stamp, relaxed: a thin brown ring with bold brown だら〜ん on top and half a brown blob cat below (small triangle ears, closed-line eyes, white small w mouth). The stamp never rotates; it scales from its centre only. Cycle: normal, fade out 700-800ms, gone until 1100ms, reappear as a tiny dot at 1200ms, back to normal size at 1300ms, overshoot bigger than normal at 1400ms while a pale grey horizontal bar appears behind it, settle at 1500-1600ms with the bar spanning behind, then the bar shatters into 2-3 curved fragments flying diagonally outward and fading over 1600-2400ms.
- Stamp, failed: the same-size ring with だめだ〜 and a cat with white x x eyes and a white small w mouth, plus four crosses around it (small top-left, small top-right, large bottom-left, small bottom-right, dark brown and pale grey). Cycle, about 4600ms out of phase with the relaxed stamp: shown with crosses, crosses fade, stamp fades, gone, reappears, overshoots, a large soft pale-grey halo ring appears behind it and fades while the four crosses reappear bigger than the first round (the top two especially large, top edges clipped by the card), halo gone, crosses shrink and fade 4 to 2 to 1 bottom-left, stamp still with no crosses.
- Loading: a small horizontal bar (pale grey #E5E0DA base, dark brown #9D8770 fill from the left) with one line of brown text above it, and one brown blob cat peeking from the card border's corners (triangle ears with cream inners, two white vertical-ellipse eyes), most of its body hidden outside the border. Segmented loading, not uniform: 4400-5200ms text 読み込み中, fill 21%, cat peeks from the bottom-right corner tilted; 5100-5400ms text fades, fill eases 21% to 44%, cat disappears; 5400-7000ms text あと半分, fill 44% still, cat hangs upside-down from the top-left corner sliding slowly right along the top edge; 7000-7400ms text fades, fill grows again toward 52%, cat disappears; 7400ms onward text もうちょっと, fill about 52% and still growing, cat at the bottom-left corner with only ears and top of head showing. What happens past 7600ms is unobservable: the card slides out, so the rebuild stops at about 52% with no invented 100% state and no invented top-right cat.
- Window: a window with a brown border, cream #EDEDE5 interior, one shutter on each side (each split into upper and lower panes), hinges on the outside, the cat inside with its tail sticking out on the right. Open with the cat asleep (closed-line eyes, "Z z" floating upper-left, tail visible); shutters swing inward to close over 5500-5800ms; closed 5800-6900ms as a four-pane window with the cat visible only as a blurred brown shadow through frosted glass, roughly centred, basically still; reopen 6900-7200ms; fully open with the cat awake (two white vertical-ellipse eyes, no "Z z", tail still on the right). The swap itself happens behind the frosted glass and is never directly visible. This card has no speech bubble.
- Narrator: one very large brown blob cat, only head and shoulders visible, bottom cropped by the card's lower edge, triangle ears with cream inners, white w mouth; above its head a rounded bubble (brown outline, white fill, small tail pointing down at the cat); the card's label 画面の解説役 sits at the top of the card. Three lines, typing, eye switches, and squash-bounce bound together, each line change about 300-400ms: ここをタップ! with two small white dot eyes; the cat squashes down then springs up, eyes switch to closed lines, the bubble width swaps instantly to the new text width, and 読み込み中… types out character by character; then できた! with two white four-point star eyes, the same squash-then-spring and typing.

## 6. Never

- Never put a character next to a control and call it character UI. The character must be the knob, the stamp, or the switch itself.
- Never use a cat emoji. The cat is a drawn flat brown blob with five eye variants; the platform emoji is the wrong shape and the wrong idea.
- Never let a state go faceless. Loading, done, and failed each get a face or a word.
- Never show a percentage on the progress bar. The video has no digits anywhere on the track.
- Never make the follower actually follow the cursor. It leans about 3px and 8px with lag; following it would be a different control.
- Never give the window card a speech bubble, and never show the cat swap directly. The swap hides behind frosted glass.
- Never invent the loading bar's 100% state. It stops at about 52% with the bottom-left cat; what comes after is unobserved.
- Never copy the video frames as stills and call it the design. The design is the motion; open the original post to see it move.

## 7. Use for

Avatars, progress bars, loading states, stamps, and switches on web or mobile, wherever the interface should feel alive instead of mechanical. Pick one control, put the character inside it, and give every state a face or a word. Pairs with styles/yu1dot-elastic-ui/DESIGN.md for the spring, and with styles/yu1dot-character-animations/DESIGN.md for the same author's creature animations.

## 8. Notes and approximations

- The cursor's path during 3100-8900ms is unobservable (the card is off screen); the rebuild holds it at its left-middle rest pose there.
- Whether the loading bar reaches 100%, what its text and cat become then, and whether the cat appears at the top-right corner are all unobservable; the rebuild stops at about 52%.
- The slide distance has no exact value (about two card-column widths, about 1600px in the video, about 100px of motion-blur error); the rebuild slides one page width of its own strip.
- The card corner radius, about 110px, is estimated from the border curve, not exact.
- Whether the two stamps are one component with two instances or two independent components cannot be told from the video; the rebuild treats them as two independent cards with a 4600ms phase offset.
- The narrator cat's slow sink during 5400-7000ms is a few pixels, near measurement noise; the rebuild omits it. The avatar's about 2px drift is likewise omitted; the head is treated as still.
- The progress slider's motion past 3000ms was never measured (the card slides out at 3100ms); the rebuild continues the inchworm pattern in three further rounds of the same shape and returns to the 0ms state at the 9s wrap so the loop is seamless.
- The loading cat's exact corner positions and the window shutters' swing angles are eyeballed from the frames, not measured; the cat's slide along the top edge is scaled from the measured 60px.
- The 1fps overview frames carry about a 0.4s selection offset; all times here follow the 10fps set.

## Learned

这套教了我什么：角色不用大，缩进控件里当一个小动作，界面立刻就活了。
