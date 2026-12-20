---
version: 1
name: Stompbox Tactile 2×2
slug: stompbox-tactile-2x2
kind: motion
mode: light
mood: "2x2 cream newsprint stage with four flat-ink mechanical guitar pedal controls: snap toggle switch, 6-detent drive knob, spring footswitch, and damped VU meter with Web Audio foley"
source: "Original (HMuSeaB, built on Stompbox Gig palette & hard-shadow ink grammar with procedural Web Audio mechanical foley)"
colors:
  background: "#F4F0E4"
  card: "#FFFFFF"
  element: "#111111"
  element-dim: "#5A574F"
  element-faint: "#D9D9D9"
  accent: "#FFD21F"
typography:
  title: { fontFamily: "SF Pro Compressed, system sans, sans-serif", fontSize: 32px, fontWeight: 900, lineHeight: 1.05 }
  label: { fontFamily: "SF Pro, system sans, sans-serif", fontSize: 13px, fontWeight: 900, lineHeight: 1 }
spacing:
  stage-size: 640px
  grid-gap: 20px
  card-padding: 20px
rounded:
  card: 16px
  button: 6px
  pill: 9999px
---

# Design System: Stompbox Tactile 2×2

Mechanical guitar pedal micro-interaction showcase on a `640px × 640px` cream newsprint stage (`#F4F0E4`). Strictly adheres to Stompbox's flat-ink, zero-blur hard shadow (`5px 5px 0 #111111`) industrial grammar, paired with zero-dependency Web Audio procedural mechanical foley.

## 1. Stage & 2×2 Pedal Chassis

- **Stage**: `640px × 640px` (`#F4F0E4`), container-query scaled via `scale(calc(100cqi / 640px))`.
- **2×2 Grid**: `inset: 28px`, `gap: 22px`, four flat-colored pedal enclosures (`border: 3px solid #111111`, `border-radius: 16px`, `box-shadow: 5px 5px 0 #111111`, corner screw dots).
- **Four Enclosure Colours**: Tomato `#FF5A36` (Toggle), Electric Yellow `#FFD21F` (Drive Knob), Cobalt `#2743E8` (Footswitch), Emerald Green `#16C27A` (VU Meter).

## 2. Four Mechanical Controls & Procedural Foley

| Cell | Control | Mechanism | Procedural Web Audio Foley |
|---|---|---|---|
| **1. TOGGLE** | Heavy metal bat switch | Pivot-pinned lever (`-28deg ↔ +28deg`) with midpoint resistance pause and `+6deg` snap overshoot + LED burst | Crisp metallic snap (bandpass noise burst + 1850Hz click) |
| **2. DRIVE** | 6-detent rotary knob | `-125deg` to `+125deg` 6-step magnetic detent with overshoot settle, progressive LED arc (green → yellow → red) & readout | Pitched ratchet detent tick (`420Hz + step * 75Hz`) |
| **3. STOMP** | Steel footswitch | Deep `10px` spring depression (hard shadow compresses `6px → 1px`) + `85ms` bottom hold + latch pop & green engaged LED | Two-stage mechanical click (low thud on press + crisp latch at `85ms`) |
| **4. VU METER** | Analog needle meter | Bottom-pivoted needle whips into `+3dB` red peak zone (flashing red PEAK LED), then oscillates with 3-cycle damped decay | Warm analog pluck / coil thump |
