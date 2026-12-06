---
version: 1
name: ChocolateCake Color Kit
slug: chocolatecake-color-kit
kind: style
mode: light
mood: a complete colour UI kit — catalog, loading, modal, profile, people, message form, friend request
source: "yui540 / ChocolateCake (2018), https://github.com/yui540/ChocolateCake (MIT, Copyright (c) 2018 yui540). Components in src/color-*/style.js and index.js"
colors:
  background: "#FFFFFF"
  card: "#FFFFFF"
  element: "#111111"
  element-dim: "#666666"
  element-faint: "#E5E5E5"
  accent: "#C45C66"
  gradient-start: "#6F9BD9"
  gradient-end: "#8FF8DF"
  teal: "#00ACA5"
  pink: "#BC678A"
  result: "#4AA9A4"
  loading-pink: "#FF66CC"
  loading-yellow: "#FFCC73"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 15px, fontWeight: 500, lineHeight: 1.4 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 21px, fontWeight: 700, lineHeight: 1.1 }
spacing:
  grid-gap: 16px
  card-padding: 24px
rounded:
  card: 12px
  button: 9999px
  pill: 9999px
---

# Design System: ChocolateCake Color Kit

Source: yui540, ChocolateCake (2018), https://github.com/yui540/ChocolateCake (MIT, Copyright (c) 2018 yui540). Seven components from the color-kit series, read as plain text from src/color-*/style.js and index.js: color-catalog, color-loading, color-modal, color-profile, color-people, color-message-form, color-tomodati. The React state machines (modal open/close, message-form send flow, profile panel) are re-implemented in vanilla JS with the author's own timings and colours; the CSS mount sequences are the author's (catalog frame sweep, loading 4x4 pulse, people stagger). Photos are not copied: the catalog thumb and all avatars are gradient discs/blocks labelled as placeholders. The modal card is shown at 320px instead of the original 500px so it fits the stage.

## 1. Visual Theme

White cards on a white page, colour carried by gradients and two strong button colours: OK red #C45C66, Cancel teal #00ACA5. The gradients do the talking: catalog #6F9BD9 to #8FF8DF, loading result #FF66CC to #FFCC73, friend request #6699DE to #66FFDE, people cards #A58EED to #5599ED and #0DDBAD to #CDDC39.

## 2. Motion Principles

- Catalog: jacket mounts itself — gradient scales in, four frame lines sweep in with stagger, thumb pops, textbox expands 0 to 320px, title タイトルがど〜ん。 sits on the gradient, date 2018/12/03.
- Loading: sixteen white blocks scale-pulse on a diagonal stagger (1.8s), LOADING fades in letter by letter, the frame draws around, then "complete" with a hue-rotating gradient. Click the card to replay.
- Modal: OK opens the message — header shrinks 200 to 70px, the article opens 3 to 300px, Cancel hides, OK slides +77.5px. Cancel closes the card. Buttons animate in at 1.2s and 1.3s. The OK/Cancel icons are the author's own tiny vector icons (circle outline, X), inlined as SVG.
- Message form: open button 気持ちを伝える。 (#BC678A) opens the form; 届ける sends it and the result curtain #4AA9A4 slides down with あなたの気持ちを伝えました。; やめる goes back.
- People: four cards mount in stagger (0, 0.2, 0.4, 0.6s) — 原作/staff, 原作イラスト/staff, 主人公/cast, ヒロイン/cast, name yui540.
- Profile: click the avatar (wave ring, flashing Click!) and the panel pops — four balls fly in from the corners, the icon rotates in, the name wipes in under #A092E7, description 「JavaScriptとCSSと可愛いのがすこ。 1996/11/09 yui540.graphics」, links #BD6AD4.
- Friend request: frame lines sweep in over the gradient; いいよ #00ACA5 / だめ #E48089 with a hover slide.

## 3. Colour Palette and Roles

- Background #FFFFFF, card #FFFFFF: the white page.
- Element #111111: ink. Element-dim #666666: secondary text. Element-faint #E5E5E5: hairlines.
- Accent #C45C66: modal OK.
- Gradient start #6F9BD9, gradient end #8FF8DF: catalog jacket.
- Teal #00ACA5: modal Cancel, friend-request accept. Pink #BC678A: message-form open/send.
- Result #4AA9A4: message-form result curtain. Loading pink #FF66CC, loading yellow #FFCC73: loading result gradient.

## 4. Components

- Catalog card, loading, modal, message form, people (4 cards), profile, friend request — seven cells, all interactive or replayable.

## 5. Rules

- Port the author's colours and timings as-is; only re-implement the state machines in vanilla JS.
- Never copy a photo: thumb and avatars are gradient placeholders, labelled as such.
- The friend-request accept/decline status lines (ともだちになりました / また今度ね) are a demo addition — the original only styles the buttons.

## 6. Source Note

yui540/ChocolateCake, https://github.com/yui540/ChocolateCake, MIT, Copyright (c) 2018 yui540. Components read from src/color-*/style.js and index.js as plain text; the demo page is hand-built from those files, not generated. Works built around copyrighted character art were left out entirely. No source images are copied into the repo.

## Learned

这套教了我什么：配色套件不是一堆色值，是一组状态机——弹窗会开会合、表单会发会回，颜色才有地方落脚。
