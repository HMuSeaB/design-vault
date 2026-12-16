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
