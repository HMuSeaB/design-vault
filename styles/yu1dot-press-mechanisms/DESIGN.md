---
version: 1
name: yu1dot Press Mechanisms
slug: yu1dot-press-mechanisms
kind: motion
mode: light
mood: black and white controls, every press does something delightful
source: "yui. / ゆいどっと (@yu1dot) X post 2026-11-04, https://x.com/yu1dot/status/2117891954877051213 - '押すと楽しい仕掛けのCSSアニメーションを作る活動しております' (I make CSS animations with fun mechanisms when you press them), 0:20 video. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
colors:
  background: "#FFFFFF"
  card: "#F3F3F3"
  element: "#111111"
  element-dim: "#9A9A9A"
  element-faint: "#D9D9D9"
typography:
  title: { fontFamily: "system sans, sans-serif", fontSize: 28px, fontWeight: 700, lineHeight: 1.1 }
  label: { fontFamily: "system sans, sans-serif", fontSize: 13px, fontWeight: 400, lineHeight: 1.3 }
  number: { fontFamily: "system sans, sans-serif", fontSize: 20px, fontWeight: 700, lineHeight: 1.2 }
spacing:
  grid-gap: 16px
  card-padding: 24px
rounded:
  card: 24px
  button: 16px
  pill: 9999px
---

# Design System: yu1dot Press Mechanisms

Source: yui. / ゆいどっと (@yu1dot), 2026-11-04. A catalogue of ordinary controls, each with a small fun mechanism when pressed: a tab slides, a follow button flips to followed, a menu pops open, a D-pad presses in. The video cycles through groups of four controls. The video itself is not redistributed here.

## 1. Visual Theme

White field, light grey cards, black controls. The signature "yei." sits at the top in a handwritten script, and a small mascot with "yuidot" sits at the bottom. Red appears exactly once, on the word 消去 (delete) in the menu popup; everything else is black, white, and grey.

## 2. Motion Principles

- Press is the whole point. Every control in this set is designed around being pressed: it squashes, slides, flips, or pops, and the press is rewarded with a visible change.
- The control stays in place. A tab pill slides inside its bar, a counter steps, a menu opens where it is. Nothing flies in from off screen.
- One press, one change. Press once and exactly one thing happens: the tab moves, the follow state flips, the menu opens. No extra effects piled on.
- The change is the feedback. There is no separate toast or checkmark; the control itself showing its new state is the confirmation.

## 3. The 12 Controls

| # | Name (Japanese) | What happens on press |
|---|---|---|
| 01 | Tab (タブ) | a black pill slides between A and B |
| 02 | Counter (個数) | − and + step the number, 0, 1, 2 |
| 03 | Pagination (ページネーション) | a black pill slides across 1, 2, 3, 4 |
| 04 | Back and forward (戻る・進む) | ← and → arrows, the active one darkens |
| 05 | View format (表示形式) | toggles between a grid (カラム) and a list (リスト) |
| 06 | Follow (フォロー) | + フォロー flips to ✓ フォロー中, a black pill |
| 07 | Toggle switch (トグルスイッチ) | the knob slides, off grey, on dark |
| 08 | Menu (メニュー) | … opens a small card with 編集 (edit) and 消去 (delete, in red #B20217) and an X |
| 09 | Select box (セレクトボックス) | a dropdown opens with カテゴリ1, カテゴリ2, カテゴリ3 |
| 10 | Hover (ホバー) | a link card for https://yui540.com, labelled ポートフォリオ |
| 11 | Search box (検索ボックス) | a pill input with the placeholder キーワード, no magnifier icon |
| 12 | D-pad (十字キー) | a cross of four arrows, each direction presses in |

## 4. Colour Palette and Roles

- Background #FFFFFF: the whole field.
- Card #F3F3F3: each control sits on a light grey rounded card.
- Element #111111: the controls and the labels.
- Dim #9A9A9A: secondary labels and inactive marks.
- Faint #D9D9D9: tracks and inactive areas.
- Red appears once, on 消去 in the menu: #B20217, measured from the video frame (median #AF0218, mean #B20417). It is the only colour in the demo, and it means delete.

## 5. Components

- Tab: two labels, one black pill. The pill slides between them; the labels never move.
- Counter: black round − and + buttons with a number between them. Press squashes the button.
- Pagination: numbers in a row with a black pill on the current one. The pill slides to the next number.
- Back and forward: two grey arrow buttons. The pressed one darkens briefly.
- View toggle: a grid icon and a list icon. Pressing swaps which one is dark.
- Follow: a pill that reads + フォロー. Pressing slides a black pill in left to right, revealing ✓ フォロー中 — a wipe, not a fade.
- Toggle: a small pill switch. The knob slides from one end to the other.
- Menu: a … button that opens a small white card with two rows, 編集 and 消去, and an X to close. Delete is red (#B20217); nothing else is.
- Select: a dropdown labelled with a category. Opening shows three options; picking one closes it.
- Hover card: a link card with a URL and a label. Hovering lifts it slightly.
- Search: a pill input with the placeholder キーワード and a thick black outline, centred. No magnifier icon: the video frames show none, correcting the first draft of this file, which said otherwise. Focus darkens the outline.
- D-pad: four arrows in a cross. Each direction presses in and springs back.

## 6. Never

- Never add an effect that is not the state change. The press is the animation; no confetti, no extra bounce.
- Never use a hard jump between states. The pill slides, the knob slides, the menu opens in place.
- Never add colour outside the delete row. Black, white, and grey carry everything else.
- Never copy the video frames as stills and call it the design. The design is the motion; open the original post to see it move.

## 7. Use for

Tabs, counters, pagination, follow buttons, toggles, menus, dropdowns, search boxes, and D-pads on web or mobile, wherever an ordinary control should feel fun to press. Pick one control, give its press one clear change, and keep the red for delete only. Pairs with styles/yu1dot-ui-transitions/DESIGN.md, which covers the same controls from the morph side, and with styles/yu1dot-elastic-ui/DESIGN.md for the spring.

## Learned

这套教了我什么：每个控件按下去都得有一个小机关，哪怕只是翻个面，用户才会想再按一次。
