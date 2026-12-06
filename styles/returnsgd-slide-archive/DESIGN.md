---
version: 1
name: Slide to Archive
slug: returnsgd-slide-archive
kind: motion
mode: light
mood: drag is preview, release commits, undo restores
source: "returnSGD frontend-design-handbook, physics lab 5 滑动张力锁定与折叠 (slide-to-archive), https://github.com/returnSGD/frontend-design-handbook — ideas and described principles only; the implementation here is an original rebuild, not copied code (the handbook has no licence file)"
colors:
  background: "#e9eee2"
  card: "#FFFFFF"
  element: "#263525"
  element-dim: "#6b7660"
  element-faint: "#93998c"
  accent: "#607e43"
  reveal: "#607e43"
  reveal-armed: "#41682d"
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

# Design System: Slide to Archive

Source: returnSGD, "设计有迹：前端设计快速手册" (frontend-design-handbook), physics lab 5, 滑动张力锁定与折叠. The handbook has no licence file, so its code is not copyable: this style is an original rebuild from the described principles (threshold, armed state, fold, undo), written in vault-native vanilla CSS/JS. The handbook's good/bad example toggle is not rebuilt; the failure mode is recorded in the Never list below instead.

## 1. Visual Theme

A pale green field (#e9eee2) with a white inbox list (radius 8px, border #c7d2bb, three rows). Each row is a white card (min-height 83px, padding 18px 16px) with a 24px symbol in #6b8055, a bold title (14px) and a small grey note (11px, #6b7660). Under the dragged card a green reveal layer (#607e43, white text) shows the state: "继续拖动" before the threshold, "松开归档" once armed — armed darkens the reveal to #41682d and pops the badge (260ms, scale 0.8 to 1.12 to 1). The palette is the handbook's own.

## 2. Motion Principles

- Drag is preview; release commits. A short drag is often just exploring, sometimes a scroll mis-touch. Before the threshold the background says "继续拖动"; past it the badge says "松开归档". Drag back under the threshold before release and the armed state cancels. Only the release decides, by the progress at that moment.
- The threshold is a proportion, not a pixel count: 40% of the card width (adjustable 25-60%). progress = dragX / cardWidth; armed = progress >= threshold.
- Commit has two phases. First the card leaves (translates past its own width + 20px, on the spring); then the row itself folds: grid-template-rows 1fr to 0fr over 0.42s cubic-bezier(.22, 1, .36, 1), opacity fading over 0.28s, and the rows below rise to take the space. This is a real row folding — not the card turned transparent while its empty slot stays behind.
- The archived row leaves the keyboard order. It becomes inert and aria-hidden, and focus moves to the Undo button. Undo restores the same row and returns focus to the Archive button. Repeating Archive cannot reduce the count twice; a fast undo leaves no half-height behind.
- The archived state is the single source of truth. Display content and button availability both derive from it — the visual finish never changes the actual result.

## 3. Parameters

| Parameter | Default | Range | Effect |
|---|---|---|---|
| Commit threshold | 40% | 25-60% | Share of the card width the drag must pass; at 60% try dragging halfway and releasing, then past the threshold and pulling back |

## 4. Keyboard and reduced motion

The Archive button commits directly — no gesture simulation needed. The drag handle's button also archives on keyboard activation. Touch keeps vertical scrolling (touch-action: pan-y); a cancelled gesture restores the shape. Under reduced motion the fold has no transition; the row still archives and undoes. Archiving here is a local demo state change, never a real delete.

## 5. Never

- Never commit on any swipe at all. No threshold preview and no fold transition makes the result arrive too suddenly to confirm which row it was.
- Never fake the fold by hiding the card. An invisible card still holding its slot leaves a blank hole the list never fills.
- Never leave an archived row focusable off-screen. Hidden interactive content must exit the Tab order.
- Never use a swipe threshold alone to prove intent for an important delete, a payment, or anything irreversible.

## Learned

这套教了我什么：拖动只是预览，阈值加明确提示才是提交，提交后行容器要真折叠而不是只把卡片藏起来。
