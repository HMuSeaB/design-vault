---
name: design-vault
description: "A personal design vault: curated design systems collected from X, each with a full numerical DESIGN.md, a visual picker, and an anti-AI-slop craft floor. Use when designing a web page, poster, or app screen, picking a visual style, or making a page look less AI-generated. Triggers: use my design vault, pick a style from my vault, redesign this page with one of my designs, make it look less AI-generated."
version: 0.1.0
user-invocable: true
---

# Design Vault

A personal collection of designs the user liked on X, saved as exact numerical specs so an AI can reuse them instead of inventing a purple-blue gradient.

## Routing (load ONLY the track you need)

| User intent | Load | Notes |
|---|---|---|
| Designing a new web page, poster, or screen, redesigning an ugly or AI-looking page, choosing a visual style | [references/design.md](references/design.md) | Works from `styles/index.tsv` and the style's `DESIGN.md` only. |
| Checking a page against the anti-AI-slop rules | [references/craft-floor.md](references/craft-floor.md) | Read silently before editing UI code. Never print the checklist to the user. |

## Non-negotiable restraint

- Never interrupt routine edits. If the project already has a `DESIGN.md` and the user asks for a small tweak, inherit the existing style silently. Do not launch a style picker unless the user explicitly asks to redesign or switch styles.
- Never copy a source image, screenshot, or post wholesale into the repo. Store tokens only: colours, type sizes, spacing, radii, component rules, plus a source link and author credit.
- Never mix stops or tokens across styles. One style per page, unless the user explicitly asks to pair two, for example a Tamaken gradient hero with a Flexoki paper body.
- The user's brief always wins over a `DESIGN.md`. Record a short `## Project overrides` block at the top of the project's `DESIGN.md` when they ask for a change.
