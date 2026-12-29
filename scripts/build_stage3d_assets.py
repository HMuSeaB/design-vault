#!/usr/bin/env python3
"""
Compile 3D Multi-Plane Living Stage Assets for Eaves (林间骤雨栈桥 & 古檐白幔行船)
Produces crisp, lightweight WebP / lossless-alpha WebP textures:
  1. stage_forest_bg.webp        — Clean distant rainy rainforest lake shore backdrop (v7 high-contrast grade)
  2. stage_forest_canopy.webp    — Chroma-key extracted photorealistic wet emerald overhanging branches (RGBA)
  3. stage_wet_wood.webp         — Seamless dark rain-soaked cedar grain + standing puddle wetness mask in Alpha
  4. stage_canal_bg.webp         — Clean moody Jiangnan rainstorm canal & distant stone arch bridge backdrop
  5. stage_wupeng_boat.webp      — Chroma-key extracted photorealistic Wupeng boat with bow lantern (RGBA)
  6. stage_cloth_banner.webp     — Translucent wet ramie-linen vertical ink calligraphy banner texture (RGBA)
"""

from __future__ import annotations

from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFont


ROOT_DIR = Path(__file__).resolve().parent.parent
ASSET_DIR = ROOT_DIR / "eaves" / "assets"
SRC_DIR = ROOT_DIR / ".antigravity_docs" / "scratch" / "eaves_sources"
PREVIEW_DIR = ROOT_DIR / ".antigravity_docs" / "scratch" / "eaves_previews"


def smoothstep_np(edge0: float, edge1: float, x: np.ndarray) -> np.ndarray:
    t = np.clip((x - edge0) / max(1e-5, edge1 - edge0), 0.0, 1.0)
    return t * t * (3.0 - 2.0 * t)


def save_rgba_webp(path: Path, rgba: np.ndarray, lossless: bool = False, quality: int = 88) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    im = Image.fromarray(rgba)
    if lossless:
        im.save(str(path), format="WEBP", lossless=True, exact=True)
    else:
        im.save(str(path), format="WEBP", quality=quality, method=4)
    return path.stat().st_size // 1024


def save_rgb_webp(path: Path, bgr: np.ndarray, quality: int = 86) -> int:
    path.parent.mkdir(parents=True, exist_ok=True)
    rgb = cv2.cvtColor(bgr, cv2.COLOR_BGR2RGB)
    Image.fromarray(rgb).save(str(path), format="WEBP", quality=quality, method=4)
    return path.stat().st_size // 1024


def chroma_key_magenta_rgba(
    bgr: np.ndarray,
    mode: str = "foliage",
    crop_tight: bool = False,
) -> np.ndarray:
    """
    Sub-pixel `#FF00FF` chroma-key extraction + linear color unmixing + JPEG 4:2:0 spill suppression.
    Preserves razor-sharp wet leaf tips, dangling raindrops, dark cedar hull, stern oar, and warm bow lantern
    with zero pink/magenta fringe.
    """
    h, w = bgr.shape[:2]
    b = bgr[..., 0].astype(np.float32)
    g = bgr[..., 1].astype(np.float32)
    r = bgr[..., 2].astype(np.float32)

    # Sample true background magenta key color from pure bottom-center patch
    patch = bgr[int(h * 0.90):int(h * 0.98), int(w * 0.45):int(w * 0.55)].astype(np.float32)
    kb, kg, kr = [float(np.median(patch[..., c])) for c in range(3)]
    k_mag = max(180.0, min(kr, kb) - kg)

    # Magenta excess: <= 0 on green leaves, bark, cedar wood, white raindrops, and warm amber lantern!
    mag_excess = np.minimum(r, b) - g
    gate = smoothstep_np(5.0, 24.0, mag_excess)

    k_green = 0.42 if mode == "foliage" else 0.72
    bg_frac = np.clip((np.minimum(r, b) - k_green * g) / k_mag, 0.0, 1.0) * gate
    alpha = np.clip(1.0 - bg_frac, 0.0, 1.0)

    # Clean tiny JPEG background noise (< 3% alpha) and slightly feather sub-pixel stairsteps
    alpha = np.where(alpha < 0.035, 0.0, alpha)
    alpha = np.where(alpha > 0.985, 1.0, alpha)

    # Linear foreground unmixing: F = (C - (1 - a) * K) / max(a, 0.14)
    safe_a = np.maximum(alpha, 0.14)
    uf_r = (r - (1.0 - alpha) * kr) / safe_a
    uf_g = (g - (1.0 - alpha) * kg) / safe_a
    uf_b = (b - (1.0 - alpha) * kb) / safe_a

    # Suppress JPEG 4:2:0 2-pixel chroma subsampling bleed near silhouette edges
    fg_bin = (alpha > 0.92).astype(np.uint8) * 255
    interior = cv2.erode(fg_bin, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))) > 0

    if mode == "foliage":
        # Foliage, dark mossy bark & silver raindrops never have purple (both R and B > G)
        is_purple_spill = (uf_r > uf_g) & (uf_b > uf_g)
        cap = uf_g * 0.96 + 3.0
        uf_r = np.where(is_purple_spill, np.minimum(uf_r, cap), uf_r)
        uf_b = np.where(is_purple_spill, np.minimum(uf_b, cap), uf_b)
        # Also clamp blue channel on non-interior leaf rims so dark twigs never show violet tint
        uf_b = np.where(~interior, np.minimum(uf_b, uf_g + 4.0), uf_b)
        uf_r = np.where(~interior, np.minimum(uf_r, uf_g * 1.12 + 8.0), uf_r)
    else:
        # Wupeng boat: wood, bamboo weave, wet grey highlights & amber lantern never have B > G + 4
        uf_b = np.minimum(uf_b, uf_g + 4.0)
        # On outer 3px boundary (away from interior warm lantern), prevent red magenta spill on dark wood/oar
        uf_r = np.where(~interior, np.minimum(uf_r, uf_g * 1.28 + 14.0), uf_r)

    # Zero RGB in fully transparent pixels to keep WebP clean
    zero_mask = alpha <= 0.001
    out_r = np.where(zero_mask, 0.0, np.clip(uf_r, 0.0, 255.0)).astype(np.uint8)
    out_g = np.where(zero_mask, 0.0, np.clip(uf_g, 0.0, 255.0)).astype(np.uint8)
    out_b = np.where(zero_mask, 0.0, np.clip(uf_b, 0.0, 255.0)).astype(np.uint8)
    out_a = np.clip(alpha * 255.0, 0.0, 255.0).astype(np.uint8)

    rgba = np.stack([out_r, out_g, out_b, out_a], axis=-1)

    if crop_tight:
        ys, xs = np.where(out_a > 8)
        if len(xs) > 0 and len(ys) > 0:
            pad = 10
            x0, x1 = max(0, int(xs.min()) - pad), min(w, int(xs.max()) + pad + 1)
            y0, y1 = max(0, int(ys.min()) - pad), min(h, int(ys.max()) + pad + 1)
            rgba = rgba[y0:y1, x0:x1]

    return rgba


def build_forest_backdrop(src_path: Path) -> np.ndarray:
    """Grade clean distant rainforest lake plate to high-contrast v7 storm cinema palette."""
    bgr = cv2.imread(str(src_path), cv2.IMREAD_COLOR)
    if bgr is None:
        raise FileNotFoundError(f"Missing {src_path}")
    bgr = cv2.resize(bgr, (1600, 900), interpolation=cv2.INTER_AREA)

    # Enhance moody v7 emerald-black shore contrast while preserving luminous silver-teal mist reflection
    norm = bgr.astype(np.float32) / 255.0
    # Slight S-curve contrast + deep emerald shadow tint (#030E08)
    graded = np.power(np.clip(norm, 0.0, 1.0), np.array([1.10, 1.04, 1.15], dtype=np.float32))
    graded *= np.array([0.96, 1.01, 0.93], dtype=np.float32)
    return np.clip(graded * 255.0, 0.0, 255.0).astype(np.uint8)


def build_canal_backdrop(src_path: Path) -> np.ndarray:
    """Grade clean Jiangnan rainstorm canal & distant stone arch bridge plate to v2 dark-jade cinema tone."""
    bgr = cv2.imread(str(src_path), cv2.IMREAD_COLOR)
    if bgr is None:
        raise FileNotFoundError(f"Missing {src_path}")
    bgr = cv2.resize(bgr, (1600, 900), interpolation=cv2.INTER_AREA)

    norm = bgr.astype(np.float32) / 255.0
    # Preserve warm amber corridor lanterns (where R > G + 0.08) while deepening dark jade shadows
    warm_mask = np.clip((norm[..., 2] - norm[..., 1] - 0.04) * 5.0, 0.0, 1.0)[..., None]
    cool_grade = np.power(np.clip(norm, 0.0, 1.0), np.array([1.12, 1.06, 1.16], dtype=np.float32))
    cool_grade *= np.array([0.95, 1.00, 0.91], dtype=np.float32)
    warm_boost = np.clip(norm * np.array([0.92, 1.04, 1.16], dtype=np.float32), 0.0, 1.0)
    out = cool_grade * (1.0 - warm_mask * 0.75) + warm_boost * (warm_mask * 0.75)
    return np.clip(out * 255.0, 0.0, 255.0).astype(np.uint8)


def build_wet_wood_rgba() -> np.ndarray:
    """
    Seamless 512x512 dark rain-soaked cedar boardwalk texture:
    RGB = wet dark timber grain (#0A0E0B .. #252E28),
    Alpha = puddle mirror-wetness map (high alpha = standing water film for crisp sky reflection).
    """
    s = 512
    rng = np.random.default_rng(881)
    # Periodic wrapping before resize so texture tiles seamlessly along planks
    def tile_resize(gh: int, gw: int, interp: int = cv2.INTER_CUBIC) -> np.ndarray:
        g = rng.random((gh, gw), dtype=np.float32)
        pad_g = np.pad(g, ((2, 2), (2, 2)), mode="wrap")
        up = cv2.resize(pad_g, (int(s * (gw + 4) / gw), int(s * (gh + 4) / gh)), interpolation=interp)
        ox = (up.shape[1] - s) // 2
        oy = (up.shape[0] - s) // 2
        return up[oy:oy + s, ox:ox + s]

    g1 = tile_resize(64, 12)
    g2 = tile_resize(160, 24)
    g3 = tile_resize(256, 64, cv2.INTER_LINEAR)
    fiber = np.clip(g1 * 0.45 + g2 * 0.35 + g3 * 0.20, 0.0, 1.0)
    rings = 0.5 + 0.5 * np.sin(fiber * 22.0)
    wood = 0.55 * fiber + 0.45 * rings

    p1 = tile_resize(10, 10)
    p2 = tile_resize(24, 24)
    wetness = np.clip((p1 * 0.65 + p2 * 0.35 - 0.18) * 1.55, 0.15, 0.98)

    r = np.clip(11.0 + wood * 26.0 * (1.0 - wetness * 0.32), 0, 255).astype(np.uint8)
    g = np.clip(14.0 + wood * 31.0 * (1.0 - wetness * 0.28), 0, 255).astype(np.uint8)
    b = np.clip(12.0 + wood * 28.0 * (1.0 - wetness * 0.25), 0, 255).astype(np.uint8)
    a = np.clip(64.0 + wetness * 188.0, 64, 252).astype(np.uint8)
    return np.stack([r, g, b, a], axis=-1)


def build_calligraphy_cloth_rgba() -> np.ndarray:
    """
    Build 768x768 2-panel translucent wet white ramie-linen calligraphy banner atlas:
      Left half  [u: 0.0..0.5] = Banner A ("听江南夜雨 / 一檐烟水深")
      Right half [u: 0.5..1.0] = Banner B ("清流穿古桥 / 风定水生纹")
    Eliminates duplicate banner repetition inside the 3D waterside pavilion.
    """
    pw, h = 384, 768
    rng = np.random.default_rng(512)

    font_candidates = [
        "C:/Windows/Fonts/STXINGKA.TTF",
        "C:/Windows/Fonts/simkai.ttf",
        "C:/Windows/Fonts/STKAITI.TTF",
        "C:/Windows/Fonts/simsun.ttc",
        "C:/Windows/Fonts/msyh.ttc",
    ]
    font_big = None
    font_mid = None
    for fp in font_candidates:
        if Path(fp).exists():
            try:
                font_big = ImageFont.truetype(fp, 84)
                font_mid = ImageFont.truetype(fp, 58)
                break
            except Exception:
                continue
    if font_big is None:
        font_big = ImageFont.load_default()
        font_mid = font_big

    def render_panel(col_r, col_l, seal_box, seed_off: int) -> np.ndarray:
        prng = np.random.default_rng(512 + seed_off)
        weave_x = cv2.resize(prng.random((h // 2, 96), dtype=np.float32), (pw, h), interpolation=cv2.INTER_LINEAR)
        weave_y = cv2.resize(prng.random((96, pw // 2), dtype=np.float32), (pw, h), interpolation=cv2.INTER_LINEAR)
        linen = 0.84 + 0.08 * weave_x + 0.08 * weave_y

        yy, xx = np.mgrid[0:h, 0:pw].astype(np.float32)
        u = xx / (pw - 1.0)
        v = yy / (h - 1.0)
        damp = np.clip((v - 0.52) / 0.48, 0.0, 1.0)
        base_rgb = np.stack([
            (204.0 - 30.0 * damp) * linen,
            (212.0 - 26.0 * damp) * linen,
            (207.0 - 24.0 * damp) * linen,
        ], axis=-1)

        pil_im = Image.fromarray(np.clip(base_rgb, 0, 255).astype(np.uint8))
        draw = ImageDraw.Draw(pil_im)
        for ch, cx, cy in col_r:
            draw.text((cx, cy), ch, fill=(20, 26, 24), font=font_big)
        for ch, cx, cy in col_l:
            draw.text((cx, cy), ch, fill=(36, 44, 41), font=font_mid)

        sx0, sy0, sx1, sy1 = seal_box
        draw.rectangle([sx0, sy0, sx1, sy1], outline=(126, 44, 40), width=3)
        mx, my = (sx0 + sx1) // 2, (sy0 + sy1) // 2
        draw.line([mx, sy0 + 4, mx, sy1 - 4], fill=(126, 44, 40), width=2)
        draw.line([sx0 + 6, my, sx1 - 6, my], fill=(126, 44, 40), width=2)

        cloth_arr = cv2.GaussianBlur(np.array(pil_im, dtype=np.float32), (3, 3), 0.7)
        edge_x = np.clip(np.minimum(u, 1.0 - u) / 0.055, 0.0, 1.0)
        edge_y = np.clip(np.minimum(v / 0.025, (1.0 - v) / 0.06), 0.0, 1.0)
        alpha = (0.85 - 0.17 * damp) * edge_x * edge_y
        return np.concatenate([
            np.clip(cloth_arr, 0, 255).astype(np.uint8),
            np.clip(alpha * 255.0, 0, 255).astype(np.uint8)[..., None],
        ], axis=-1)

    p_left = render_panel(
        [("听", 232, 72), ("江", 238, 196), ("南", 228, 324), ("夜", 236, 454), ("雨", 230, 580)],
        [("一", 94, 138), ("檐", 90, 240), ("烟", 96, 346), ("水", 88, 452), ("深", 94, 560)],
        (80, 56, 144, 116),
        0,
    )
    p_right = render_panel(
        [("清", 226, 86), ("流", 234, 214), ("穿", 228, 342), ("石", 232, 468), ("桥", 226, 592)],
        [("风", 96, 112), ("定", 92, 224), ("水", 94, 336), ("生", 90, 448)],
        (84, 548, 144, 606),
        17,
    )
    return np.hstack([p_left, p_right])


def main() -> None:
    ASSET_DIR.mkdir(parents=True, exist_ok=True)
    PREVIEW_DIR.mkdir(parents=True, exist_ok=True)

    # Remove obsolete raw intermediate if present
    old_raw = ASSET_DIR / "stage_forest_raw.webp"
    if old_raw.exists():
        old_raw.unlink()

    forest_bg = build_forest_backdrop(SRC_DIR / "forest_backdrop.jpg")
    kb1 = save_rgb_webp(ASSET_DIR / "stage_forest_bg.webp", forest_bg, quality=86)

    branches_src = cv2.imread(str(SRC_DIR / "forest_branches_key.jpg"), cv2.IMREAD_COLOR)
    if branches_src is None:
        raise FileNotFoundError("Missing forest_branches_key.jpg")
    canopy_full = chroma_key_magenta_rgba(branches_src, mode="foliage", crop_tight=False)
    canopy_1360 = cv2.resize(canopy_full, (1360, 765), interpolation=cv2.INTER_AREA)
    kb2 = save_rgba_webp(ASSET_DIR / "stage_forest_canopy.webp", canopy_1360, quality=88)

    wood_rgba = build_wet_wood_rgba()
    kb3 = save_rgba_webp(ASSET_DIR / "stage_wet_wood.webp", wood_rgba, lossless=True)

    canal_bg = build_canal_backdrop(SRC_DIR / "canal_backdrop.jpg")
    kb4 = save_rgb_webp(ASSET_DIR / "stage_canal_bg.webp", canal_bg, quality=86)

    boat_src = cv2.imread(str(SRC_DIR / "wupeng_boat_key.jpg"), cv2.IMREAD_COLOR)
    if boat_src is None:
        raise FileNotFoundError("Missing wupeng_boat_key.jpg")
    boat_full = chroma_key_magenta_rgba(boat_src, mode="boat", crop_tight=True)
    bh, bw = boat_full.shape[:2]
    target_bw = 720
    target_bh = max(1, int(round(bh * (target_bw / float(bw)))))
    boat_rgba = cv2.resize(boat_full, (target_bw, target_bh), interpolation=cv2.INTER_AREA)
    kb5 = save_rgba_webp(ASSET_DIR / "stage_wupeng_boat.webp", boat_rgba, quality=89)

    cloth_rgba = build_calligraphy_cloth_rgba()
    kb6 = save_rgba_webp(ASSET_DIR / "stage_cloth_banner.webp", cloth_rgba, quality=88)

    # Diagnostic composite check:
    # Left = clean forest_bg + shifted canopy_1360 (proving zero pink fringe & zero polygon seam!)
    p1 = cv2.resize(forest_bg, (800, 450)).astype(np.float32)
    can_rs = cv2.resize(canopy_1360, (800, 450), interpolation=cv2.INTER_AREA)
    ca = can_rs[..., 3:4].astype(np.float32) / 255.0
    cbgr = can_rs[..., 2::-1].astype(np.float32)
    p1[:, 36:] = np.clip(p1[:, 36:] * (1.0 - ca[:, :-36]) + cbgr[:, :-36] * ca[:, :-36], 0, 255)
    p1_u8 = p1.astype(np.uint8)

    # Right = clean canal_bg + despilled Wupeng boat floating in mid-canal + cloth banner on left
    p2 = cv2.resize(canal_bg, (800, 450)).astype(np.float32)
    bs = cv2.resize(boat_rgba, (280, int(round(280 * target_bh / target_bw))), interpolation=cv2.INTER_AREA)
    ba = bs[..., 3:4].astype(np.float32) / 255.0
    bbgr = bs[..., 2::-1].astype(np.float32)
    y0, x0 = 250, 260
    p2[y0:y0 + bs.shape[0], x0:x0 + bs.shape[1]] = np.clip(
        p2[y0:y0 + bs.shape[0], x0:x0 + bs.shape[1]] * (1.0 - ba) + bbgr * ba, 0, 255
    )
    cs = cv2.resize(cloth_rgba, (92, 184), interpolation=cv2.INTER_AREA)
    cla = cs[..., 3:4].astype(np.float32) / 255.0
    clbgr = cs[..., 2::-1].astype(np.float32)
    p2[20:20 + cs.shape[0], 34:34 + cs.shape[1]] = np.clip(
        p2[20:20 + cs.shape[0], 34:34 + cs.shape[1]] * (1.0 - cla) + clbgr * cla, 0, 255
    )
    p2_u8 = p2.astype(np.uint8)

    cv2.imwrite(str(PREVIEW_DIR / "stage3d_assets_check.jpg"), np.hstack([p1_u8, p2_u8]))
    print(
        f"[stage3d] forest_bg={kb1}KB, canopy={kb2}KB ({canopy_1360.shape[1]}x{canopy_1360.shape[0]}), "
        f"wet_wood={kb3}KB, canal_bg={kb4}KB, boat={kb5}KB ({boat_rgba.shape[1]}x{boat_rgba.shape[0]}), cloth={kb6}KB"
    )


if __name__ == "__main__":
    main()
