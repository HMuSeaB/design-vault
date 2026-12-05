# Adding a design from X

## What to send

Paste the X post link and, if it is an image post, the image. Say what you like about it in one line if it is not obvious: the colours, the layout, the type, the mood.

## How a new style is added

1. Pick a slug: lowercase, hyphenated, for example `tamaken-01-blue-pink-navy`.
2. Read the source image and extract tokens only: colour hex values, type sizes and weights, spacing, radii, component rules, and a Never list.
3. Write `styles/<slug>/DESIGN.md` in the same format as the existing ones, with YAML front matter and a source link plus author credit at the top.
4. Add one row to `styles/index.tsv`: slug, tier (S for a favourite, A for a solid one), mode (light, dark, or light+dark), kind, mood, source.
5. Add a card to `gallery/index.html` using the same gradient or colours, so it shows up in the picker.
6. Do not copy the source image, screenshot, or post into the repo. Link to it instead.

## What does not belong here

- A design you do not have a source link for.
- A full copy of someone else's paid asset, font, or image.
- A style with no usable tokens, for example a screenshot too blurry to read colour values from.
