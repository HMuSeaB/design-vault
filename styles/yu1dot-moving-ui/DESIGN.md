---
version: 1
name: yu1dot Moving UI
slug: yu1dot-moving-ui
kind: motion
mode: light
mood: monochrome grey, quiet settings panel, gentle panel motion
source: "yui. / ゆいどっと (@yu1dot) X post 2026-12-03, https://x.com/yu1dot/status/2128433103203184988 - '程よく動くUIを作るの好き' (I like UI that moves just the right amount), 0:24 video, screen recording. Portfolio: https://yuidot.net . Practice repo: https://github.com/yui540/css-animations"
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

# Design System: yu1dot Moving UI

Source: yui. / ゆいどっと (@yu1dot), 2026-12-03. A screen recording of a monochrome settings panel, titled モノクロ世界にようこそ (Welcome to the monochrome world), by @yui540. The point of the post is the title sentence: UI that moves just the right amount. The video itself is not redistributed here.

Note on what could be verified: the recording pans and zooms across the panel, so several frames are partial crops and the panel edges could not be fully read. What follows is only what is clearly visible in the frames.

## 1. Visual Theme

White and light grey, black text, no colour at all. A small bunny mascot appears in the loading states. The panel is a plain settings list: language, toggles, a direction dropdown, and a slider, ending in one black pill button. Nothing decorates; the motion is the design.

## 2. Motion Principles

- Panels slide, controls do not jump. The settings panel opens and its rows settle into place; each toggle and slider moves in its own track.
- Loading has a face. The bunny mascot shows 読み込み中… (loading…) and 読み込みに失敗… (failed to load…), so a waiting state is a small character moment instead of a bare spinner.
- One strong action at the end. After the quiet grey list, a single black pill button, 自動再生を開始 (start autoplay), is the only dark shape on the panel. The eye lands there because everything else is grey.

## 3. The Panel, As Seen

- Header: モノクロ世界にようこそ, @yui540, with a menu icon and a close X.
- ページ一覧 (page list) and キーボードショートカット (keyboard shortcuts), each a row with a chevron.
- Language: 日本語 dropdown.
- 表示あり (show) toggle, ON.
- ページ移動方向 (page move direction): 左 (left) dropdown.
- ページ移動アニメーション (page move animation) toggle, OFF in some frames, ON in others.
- 自動再生の秒数 (autoplay seconds): a slider set to 10秒.
- Footer button: 自動再生を開始, a black pill.

## 4. Colour Palette and Roles

- Background #FFFFFF: the whole field.
- Card #F3F3F3: the panel and the grey rows.
- Element #111111: text, the close X, and the action pill.
- Dim #9A9A9A: secondary labels and inactive marks.
- Faint #D9D9D9: tracks and inactive areas.
- No colour anywhere. The monochrome is the point of the post.

## 5. Components

- Settings row: a label on the left, a control on the right, a chevron where it opens a sub-page. Rows are quiet; the control is the only moving part.
- Toggle: a small pill switch, ON is dark, OFF is grey. It slides, it does not snap.
- Slider: a thin track with a round knob, used for seconds. The value sits at the end of the row in plain text.
- Action pill: one black pill button at the bottom of the panel, the only dark shape. Press squashes it slightly, release springs it back.

## 6. Never

- Never add colour to a monochrome panel. The whole idea is grey, white, and black.
- Never animate everything at once. One panel slides, one toggle slides; the rest stays still.
- Never use a bare spinner for loading. Give the waiting state a small character or a word, the way the bunny does here.
- Never copy the video frames as stills and call it the design. The design is the motion; open the original post to see it move.

## 7. Use for

Settings panels, onboarding screens, and preference pages on web or mobile, wherever a list of controls should feel calm and a little alive. Pick one panel, keep it monochrome, give loading a small mascot, and put exactly one black pill at the bottom. Pairs with styles/yu1dot-elastic-ui/DESIGN.md for the toggle and slider springs.

## Learned

这套教了我什么：单色世界里动效不能多，一块面板轻轻挪一下位置，就够了。
