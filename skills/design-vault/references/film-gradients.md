# Film gradients （电影胶片渐变）

Collected 2026-12-16 from one X post by @guanmo_ai （观默）
(https://x.com/guanmo_ai/status/2132777694077010273, 2026-12-15):
「直接抄作业，10 组顶尖电影胶片级渐变」. Ten poster images, each a
full-bleed gradient with a film-stock label and four annotated hex stops.
Hex values below are transcribed from the annotations on the images
themselves, not sampled or guessed. This is a scene-palette reference,
not a style: nothing here enters `styles/index.tsv`, and the posters
themselves are not copied into the repo — only the token values, names,
and a source link.

## Structure (the reusable part)

Every set follows the same four-stop anatomy, top to bottom:

1. **近白高光** — a tinted near-white (never pure `#FFFFFF`); the tint
   carries the scene's colour temperature.
2. **饱和中段** — one saturated colour that names the scene （钠灯橙、
   朱红、桃橙、玫瑰粉）.
3. **沉降色** — a deep, desaturated partner hue （翡翠绿、暮紫、钴蓝）;
   this is where the gradient turns from light to dark.
4. **近黑** — a tinted near-black (never pure `#000000`); the tint
   matches the沉降色 so the bottom reads as the same air, darker.

The light source sits high and slightly off-axis, so the falloff is a
soft diagonal wash, not a vertical band. Four stops are enough: adding
a fifth mid-tone is what makes gradients look like default CSS.

Usage discipline (same rule as 暮色纸船）: gradient only enters the hero
/ main visual; UI chrome, cards, and text surfaces stay flat token
colours. One set per page — do not mix stops across sets.

## The ten sets

| # | Name | Film label | Stops (highlight → near-black) |
|---|---|---|---|
| 01 | Tokyo Midnight | RAINY NEON · KODAK 500T | `#F4E6D2` `#E59654` `#1F6E6A` `#0A1114` |
| 02 | California Haze | GOLDEN HOUR · PORTRA 400 | `#FCE3C4` `#E08266` `#6A587B` `#181722` |
| 03 | Hong Kong 1962 | WONG KAR-WAI · TUNGSTEN | `#F7DFC2` `#B23532` `#265952` `#120A0A` |
| 04 | Parisian Dawn | NOUVELLE VAGUE · MORNING | `#F8F2EC` `#D6A4A8` `#5E758E` `#171C24` |
| 05 | Arrakis Gold | DESERT IMAX · SOLAR DUST | `#FAF0DC` `#E2AF6F` `#9E5B34` `#1A130F` |
| 06 | Seoul Afterglow | MIDNIGHT RAIN · ANAMORPHIC | `#F2EDF6` `#D47B9E` `#3A589C` `#0C1020` |
| 07 | Nordic Winter | WINTER SILENCE · 5600K | `#EFF4F6` `#9CB8C6` `#335B5E` `#0D171C` |
| 08 | Roman Afternoon | ITALIAN SUMMER · KODACHROME | `#FAF1E1` `#D97B54` `#5E6B47` `#1C1612` |
| 09 | Ocean Solitude | COASTAL DRAMA · DEEP BLUE | `#EAF3F5` `#78B0BE` `#244A73` `#07111F` |
| 10 | Silver Gelatin | DOUBLE-X 5222 · SILVER | `#F4F3EE` `#BAB8B1` `#545558` `#0D0E10` |

One-line scene notes, as captioned on the posters:

- **01 Tokyo Midnight** — Sodium streetlamp warmth diffused in wet
  emerald rain.
- **02 California Haze** — Sun-bleached coast dissolving into twilight
  violet.
- **03 Hong Kong 1962** — Hallway amber bleeding into crimson and jade
  shadow.
- **04 Parisian Dawn** — Pale limestone mist warmed by muted rose
  skylight.
- **05 Arrakis Gold** — Sun-scorched ivory sinking into bronze desert
  ochre.
- **06 Seoul Afterglow** — Frosted street haze reflecting rose neon and
  cobalt.
- **07 Nordic Winter** — Overcast snow glare drifting over slate and
  pine.
- **08 Roman Afternoon** — Warm travertine light meeting terracotta and
  olive.
- **09 Ocean Solitude** — Moonlit sea fog descending into Prussian
  depth.
- **10 Silver Gelatin** — Luminous silver-halide highlight dissolving
  into noir.

## Fit with this vault

- **California Haze (02)** is the closest to 暮色纸船 — peach-orange
  dissolving into dusk violet is the same last-minute-of-light band;
  usable as the scene palette when the dusk hero needs a ready-made
  four-stop ramp instead of hand-mixed stops.
- **Hong Kong 1962 (03)** and **Tokyo Midnight (01)** suit the night
  version: tungsten amber / sodium orange against jade-emerald shadow,
  warm light source over a dark field.
- **Silver Gelatin (10)** is the monochrome fallback when a hero needs
  depth without hue.

## Learned

这套教了我什么：胶片感不在噪点和漏光，在四段式色温行程——高光带
温度、近黑带色相，中间只放一个饱和色命名场景。渐变做不好通常是
中段塞了两个饱和色互相打架。

## Dark Horizon （暗夜弥散） — the night counterpart

Collected 2026-12-16 from a second @guanmo_ai post
(https://x.com/guanmo_ai/status/2132810019481776323, 2026-12-15):
「怎一个『美』字了得，10 组暗夜弥散高级渐变」, a 16-second video
cycling ten "Dark Horizon" colour-study cards. Hex values below are
transcribed from the annotations shown under each card in the video
frames, not sampled or guessed. Same discipline as above: scene
palette only, no frames or artwork copied into the repo.

### How it pairs with the film sets

The film sets are light falling from above — near-white highlight at
the top dissolving down into tinted near-black. Dark Horizon inverts
the light source: the card is near-black overall and the glow rises
from the bottom horizon edge, diffusing upward. In the video each
card carries a percentage (7% → 99%) and the horizon glow climbs as
the number grows — gradient intensity is a tunable parameter, not a
fixed ramp. The four-stop anatomy is mirrored too: tinted near-black
base, pale luminous tint, one saturated naming colour, deep partner
hue. Use the film sets for day heroes, Dark Horizon for night heroes
and dark-mode main visuals; do not mix stops across the two families
on one page.

### The ten sets

| # | Name | Stops (near-black / pale tint / naming colour / deep partner) |
|---|---|---|
| 01 | Wonder Horizon | `#0D0614` `#D7B7A6` `#C64A9E` `#4F6A7E` |
| 02 | Aurora Slate | `#060B10` `#BBE9F4` `#2B8B84` `#243D78` |
| 03 | Keynote Solar | `#08080B` `#F4D5A6` `#D6652E` `#212D52` |
| 04 | Velvet Eclipse | `#0A070A` `#CFA06A` `#9A2E4B` `#3E254D` |
| 05 | Glacier Violet | `#080912` `#DDE4F4` `#7C6EB8` `#2A436E` |
| 06 | Opera Rose | `#0D080B` `#F0D5D4` `#B55B72` `#493148` |
| 07 | Copper Mirage | `#0B0807` `#EDD4BA` `#B5633A` `#472B24` |
| 08 | Emerald Nocturne | `#060D0C` `#D4EAE0` `#2E7D6B` `#18364A` |
| 09 | Kyoto Dusk | `#0A0D0E` `#E8D5B8` `#5B8A85` `#273852` |
| 10 | Titanium Mist | `#07080A` `#E6E4DF` `#8E8B86` `#3A4654` |

### Fit with this vault

- **Kyoto Dusk (09)** and **Copper Mirage (07)** are the closest to
  暮色纸船's night version: warm pale tint over deep blue-green /
  bronze shadow is the same last light, after it has gone.
- **Opera Rose (06)** is a ready-made dark ground for gouache's dark
  coral (`#FEA182`): rose naming colour on a plum-black base.
- **Titanium Mist (10)** is the monochrome night fallback, pairing
  with Silver Gelatin on the day side.

### Learned

这套教了我什么：暗色渐变的高级感不在颜色多，在光源位置——光从
底部地平线漫上来，画面就有了「夜幕之后」的叙事；辉光强度做成
百分比参数，同一组色就能从微光调到满溢。
