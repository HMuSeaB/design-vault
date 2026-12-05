#!/usr/bin/env python3
"""Generate styles/<slug>/DESIGN.md seed entries for design-vault.
Sources are designs the user collected from X, with attribution in each file.
Only tokens extracted from the source are stored, not the source images.
"""
import os

BASE = os.path.expanduser("~/workspace/design-vault/styles")

STYLES = [
    {
        "slug": "tamaken-01-blue-pink-navy",
        "name": "Tamaken 01 Blue Pink Navy",
        "source": "Tamaken Design, Gradient Colors poster 01, shared by the user 2026-12-05 (WeChat: Qichang IP Digital Marketing)",
        "kind": "gradient-poster",
        "mode": "light+dark",
        "mood": "calm blue with a pink highlight",
        "stops": ["#FFCEE3", "#678EC9", "#262277"],
        "css": "linear-gradient(135deg, #FFCEE3 0%, #678EC9 50%, #262277 100%)",
        "text": "White headings on the gradient. Dark text only on the light pink end.",
        "use_for": "Hero background, poster background, card background",
    },
    {
        "slug": "tamaken-02-sunset-navy",
        "name": "Tamaken 02 Sunset Navy",
        "source": "Tamaken Design, Gradient Colors poster 02, shared by the user 2026-12-05",
        "kind": "gradient-poster",
        "mode": "light+dark",
        "mood": "warm sunset over a near-black navy base",
        "stops": ["#FFE28D", "#FAC1A8", "#13193D"],
        "css": "linear-gradient(135deg, #FFE28D 0%, #FAC1A8 50%, #13193D 100%)",
        "text": "White headings on the gradient. Dark text only on the warm yellow end.",
        "use_for": "Hero background, poster background, card background",
    },
    {
        "slug": "tamaken-03-teal-pink",
        "name": "Tamaken 03 Teal Pink",
        "source": "Tamaken Design, Gradient Colors poster 03, shared by the user 2026-12-05",
        "kind": "gradient-poster",
        "mode": "light+dark",
        "mood": "fresh teal with a pink highlight",
        "stops": ["#F9D2E4", "#67C9B5", "#007E79"],
        "css": "linear-gradient(135deg, #F9D2E4 0%, #67C9B5 50%, #007E79 100%)",
        "text": "White headings on the gradient. Dark text only on the light pink end.",
        "use_for": "Hero background, poster background, card background",
    },
    {
        "slug": "tamaken-04-cyan-yellow",
        "name": "Tamaken 04 Cyan Yellow",
        "source": "Tamaken Design, Gradient Colors poster 04, shared by the user 2026-12-05",
        "kind": "gradient-poster",
        "mode": "light",
        "mood": "bright cyan with a sunny yellow highlight",
        "stops": ["#FFE28D", "#21A7CF", "#D4FEFA"],
        "css": "linear-gradient(135deg, #FFE28D 0%, #21A7CF 50%, #D4FEFA 100%)",
        "text": "White headings on the blue area. Dark text may sit on the pale ice end at bottom right.",
        "use_for": "Hero background, poster background, card background",
    },
    {
        "slug": "tamaken-05-deep-green-pink",
        "name": "Tamaken 05 Deep Green Pink",
        "source": "Tamaken Design, Gradient Colors poster 05, shared by the user 2026-12-05",
        "kind": "gradient-poster",
        "mode": "light+dark",
        "mood": "deep green with cream and pink highlights",
        "stops": ["#FEDFCB", "#106816", "#FCC2EB"],
        "css": "linear-gradient(135deg, #FEDFCB 0%, #106816 50%, #FCC2EB 100%)",
        "text": "White headings on the gradient. Dark text only on the cream end.",
        "use_for": "Hero background, poster background, card background",
    },
    {
        "slug": "tamaken-06-deep-purple-pink",
        "name": "Tamaken 06 Deep Purple Pink",
        "source": "Tamaken Design, Gradient Colors poster 06, shared by the user 2026-12-05",
        "kind": "gradient-poster",
        "mode": "light+dark",
        "mood": "deep purple with cream and pink highlights",
        "stops": ["#FEDFCB", "#391A77", "#FCC2EB"],
        "css": "linear-gradient(135deg, #FEDFCB 0%, #391A77 50%, #FCC2EB 100%)",
        "text": "White headings on the gradient. Dark text only on the cream end.",
        "use_for": "Hero background, poster background, card background",
    },
]

TEMPLATE = """---
version: 1
name: {name}
slug: {slug}
kind: {kind}
mode: {mode}
mood: {mood}
source: "{source}"
colors:
  stop-0: "{s0}"
  stop-50: "{s1}"
  stop-100: "{s2}"
  text-on-gradient: "#FFFFFF"
typography:
  hero-title: {{ fontFamily: "system sans, sans-serif", fontSize: 96px, fontWeight: 700, lineHeight: 1.0 }}
  number: {{ fontFamily: "system sans, sans-serif", fontSize: 48px, fontWeight: 500, lineHeight: 1.1 }}
  body: {{ fontFamily: "system sans, sans-serif", fontSize: 16px, fontWeight: 400, lineHeight: 1.5 }}
spacing:
  margin: 48px
  section-gap: 32px
rounded:
  card: 12px
  pill: 9999px
---

# Design System: {name}

Source: {source}. Only the colour tokens were extracted. The source image is not redistributed here.

## 1. Visual Theme

A soft three-stop diagonal gradient, with a light highlight at one end, a mid tone in the middle, and a deep tone at the other end. The poster look adds a faint grain overlay. {text}

Mood: {mood}.

## 2. Color Palette

- Stop 0%: `{s0}` - light highlight
- Stop 50%: `{s1}` - mid transition
- Stop 100%: `{s2}` - deep base

CSS:

```css
background: {css};
```

## 3. Typography

- Hero title: huge white sans, weight 700, tight leading, sentence case.
- Number label: medium white sans, for example "01" / "02" above the title.
- Small supporting text: white, regular weight, for example Japanese or English captions.
- Body copy on the gradient: white with a slight shadow when it sits on a busy part.

## 4. Components

- Hero: full-bleed gradient, white title left aligned, small number above it.
- Card: gradient background, 12px radius, white text, no border, no shadow.
- Button: darkest stop as the fill, white label, pill or 12px radius.
- Footer: darkest stop as the background, white text.

## 5. Never

- Never mix stops from different Tamaken gradients.
- Never invent a new middle stop.
- Never use the gradient for small text or thin lines.
- Never use pure white as a page background with this gradient; use the gradient itself, or pair it with Flexoki paper #FFFCF0 for the text area.

## 6. Use for

{use_for}. Pairs with Flexoki (styles/flexoki-paper/DESIGN.md) when a page needs a plain paper text area.
"""

for s in STYLES:
    d = os.path.join(BASE, s["slug"])
    os.makedirs(d, exist_ok=True)
    with open(os.path.join(d, "DESIGN.md"), "w", encoding="utf-8") as f:
        f.write(TEMPLATE.format(
            name=s["name"], slug=s["slug"], kind=s["kind"], mode=s["mode"],
            mood=s["mood"], source=s["source"], s0=s["stops"][0], s1=s["stops"][1],
            s2=s["stops"][2], css=s["css"], text=s["text"], use_for=s["use_for"],
        ))
    print("wrote", s["slug"])

# index.tsv
rows = [
    ("slug", "tier", "mode", "kind", "mood", "source"),
]
for s in STYLES:
    rows.append((s["slug"], "A", s["mode"], s["kind"], s["mood"], "Tamaken Design"))
rows.append(("flexoki-paper", "S", "light+dark", "color-system", "warm paper, calm, no AI purple-blue", "Flexoki / Steph Ango, via Leo @double_burger_2"))
with open(os.path.join(BASE, "index.tsv"), "w", encoding="utf-8") as f:
    for r in rows:
        f.write("\t".join(r) + "\n")
print("wrote index.tsv, styles:", len(STYLES) + 1)
