#!/usr/bin/env python3
"""
Living Scene 2.5D Asset & Four-Channel Control Map Compiler (Python + OpenCV + Pillow)
Companion to scripts/cinemagraph.py for outdoor / eave-framed depth scenes:
- Compresses source 16:9 artwork into lightweight WebP albedo (~140-220 KB at 1600x900).
- Compiles an exact lossless RGBA 4-channel control texture (*_ctrl.webp at 800x450, ~20-55 KB):
    R = Depth (255 = nearest eave/pillar/parapet, 0 = far sky/mist; edge-hugged via luminance)
    G = Water & Wetness (180..255 = open canal water ripples; 45..135 = wet stone/wood sheen)
    B = Warm Emitters (exact lantern & lattice-window warm pixels for day/night relighting & toggle)
    A = Breeze Sway (feathered willow tips, hanging lantern tassel, umbrella rim)
- Outputs optional 2x2 diagnostic overlay (*_ctrl_preview.jpg) to verify zero mask bleed on pillars/boats.
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import Any

import cv2
import numpy as np
from PIL import Image


ROOT_DIR = Path(__file__).resolve().parent.parent


def imread_unicode(path: Path) -> np.ndarray:
    data = np.fromfile(str(path), dtype=np.uint8)
    img = cv2.imdecode(data, cv2.IMREAD_COLOR)
    if img is None:
        raise FileNotFoundError(f"Cannot decode image: {path}")
    return img


def imwrite_unicode(path: Path, img: np.ndarray, quality: int = 90) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    ext = path.suffix.lower() or ".jpg"
    params: list[int] = []
    if ext in (".jpg", ".jpeg"):
        params = [int(cv2.IMWRITE_JPEG_QUALITY), quality]
    elif ext == ".webp":
        params = [int(cv2.IMWRITE_WEBP_QUALITY), quality]
    ok, buf = cv2.imencode(ext, img, params)
    if not ok:
        raise RuntimeError(f"Failed to encode image: {path}")
    buf.tofile(str(path))


def poly_mask(h: int, w: int, polys: list[list[list[float]]], feather: float = 0.0) -> np.ndarray:
    if not polys:
        return np.zeros((h, w), dtype=np.float32)
    m = np.zeros((h, w), dtype=np.uint8)
    for poly in polys:
        pts = np.array([[int(round(u * w)), int(round(v * h))] for u, v in poly], dtype=np.int32)
        cv2.fillPoly(m, [pts], 255)
    mf = m.astype(np.float32) / 255.0
    if feather > 0:
        mf = cv2.GaussianBlur(mf, (0, 0), feather)
    return np.clip(mf, 0.0, 1.0)


def compile_control_channels(bgr_ctrl: np.ndarray, cfg: dict[str, Any]) -> np.ndarray:
    """Build (H, W, 4) uint8 RGBA array [Depth, Water/Wet, WarmLight, Breeze]."""
    h, w = bgr_ctrl.shape[:2]
    b_ch = bgr_ctrl[..., 0].astype(np.float32)
    g_ch = bgr_ctrl[..., 1].astype(np.float32)
    r_ch = bgr_ctrl[..., 2].astype(np.float32)
    luma = np.maximum(np.maximum(r_ch, g_ch), b_ch)

    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    u_grid = xx / max(1.0, float(w - 1))
    v_grid = yy / max(1.0, float(h - 1))

    horizon_v = float(cfg.get("horizon_v", 0.50))

    # 1. Foreground occluder mask (dark eaves, pillars, left tavern wall, bridge lion/parapet)
    fg_coarse = poly_mask(h, w, cfg.get("foreground_polygons") or [], feather=2.2)
    fg_strict = poly_mask(h, w, cfg.get("solid_foreground_polygons") or [], feather=1.8)
    fg_luma_max = cfg.get("foreground_luma_max", 125)
    # Dark structural pixels inside coarse eave zones hug exact roof-tile teeth & pillar edges
    dark_keep = np.clip((float(fg_luma_max) + 22.0 - luma) / 32.0, 0.0, 1.0)
    fg_mask = np.maximum(fg_strict, fg_coarse * dark_keep)
    fg_mask = cv2.GaussianBlur(fg_mask, (0, 0), 1.6)

    # Sky mask (bright overcast sky region stays at far depth = 0)
    sky_coarse = poly_mask(h, w, cfg.get("sky_polygons") or [[[0, 0], [1, 0], [1, horizon_v + 0.06], [0, horizon_v + 0.06]]], feather=2.5)
    sky_luma_min = float(cfg.get("sky_luma_min", 132.0))
    sky_bright = np.clip((luma - sky_luma_min) / 28.0, 0.0, 1.0)
    sky_mask = sky_coarse * sky_bright * (1.0 - np.clip(fg_mask * 1.6, 0.0, 1.0))

    # Base perspective depth: 0 at/above horizon -> ~0.72 at bottom floor, overridden by mid/fg layers
    ground_t = np.clip((v_grid - horizon_v) / max(0.08, 1.0 - horizon_v), 0.0, 1.0)
    depth = 0.14 * (1.0 - sky_mask) + 0.58 * (ground_t ** 1.15)
    for layer in cfg.get("depth_layers") or []:
        lm = poly_mask(h, w, [layer["poly"]], feather=float(layer.get("feather", 4.0)))
        d_val = float(layer["depth"])
        depth = depth * (1.0 - lm) + d_val * lm

    depth = depth * (1.0 - sky_mask) + 0.02 * sky_mask
    fg_depth_val = float(cfg.get("foreground_depth", 0.94))
    depth = np.maximum(depth, fg_mask * fg_depth_val)
    # Smooth slightly to guarantee tear-free POM raymarching while keeping silhouette contrast
    depth_smooth = cv2.GaussianBlur(depth, (0, 0), 3.0)
    depth_final = np.clip(np.maximum(depth_smooth, fg_mask * 0.88) * 255.0, 0.0, 255.0).astype(np.uint8)

    # 2. G Channel: Water (180..255) & Wet Bluestone/Timber Sheen (45..135)
    water_m = poly_mask(h, w, cfg.get("water_polygons") or [], feather=2.0)
    exclude_m = poly_mask(h, w, cfg.get("water_exclude_polygons") or [], feather=1.5)
    # Subtract solid foreground pillars/parapets & very dark boat hulls
    boat_luma_min = float(cfg.get("water_luma_min", 26.0))
    water_valid = np.clip((luma - boat_luma_min) / 16.0, 0.0, 1.0)
    water_m = water_m * (1.0 - np.clip(fg_mask * 1.4, 0.0, 1.0)) * (1.0 - exclude_m) * water_valid

    wet_m = poly_mask(h, w, cfg.get("wet_polygons") or [], feather=2.6)
    wet_m = wet_m * (1.0 - np.clip(water_m * 1.2, 0.0, 1.0))
    # Modulate wet stone sheen slightly by local stone puddle brightness so joints/cracks look organic
    puddle_mod = 0.58 + 0.42 * np.clip((luma - 20.0) / 110.0, 0.0, 1.0)
    g_val = np.maximum(water_m * 238.0, wet_m * puddle_mod * 118.0)
    g_final = np.clip(g_val, 0.0, 255.0).astype(np.uint8)

    # 3. B Channel: Warm Light Emitters (Lanterns & Lattice Window Panes)
    warm_index = (r_ch - b_ch) * 0.75 + (r_ch - g_ch) * 0.35
    warm_auto = np.clip((warm_index - float(cfg.get("warm_delta", 22.0))) / 42.0, 0.0, 1.0) * np.clip((r_ch - 65.0) / 95.0, 0.0, 1.0)
    lamp_zones = cfg.get("warm_polygons")
    if lamp_zones:
        lz_m = poly_mask(h, w, lamp_zones, feather=3.0)
        warm_m = warm_auto * lz_m
    else:
        warm_m = warm_auto * (1.0 - sky_mask)
    for pt in cfg.get("warm_spots") or []:
        du = (u_grid - float(pt["u"])) / max(0.005, float(pt.get("ru", 0.03)))
        dv = (v_grid - float(pt["v"])) / max(0.005, float(pt.get("rv", 0.045)))
        spot = np.exp(-(du * du + dv * dv) * 1.6) * float(pt.get("strength", 0.7))
        # Respect dark wooden mullions inside window panes via r_ch weighting
        pane_keep = np.clip((r_ch - float(pt.get("min_r", 42.0))) / 55.0, 0.15, 1.0)
        warm_m = np.maximum(warm_m, spot * pane_keep)
    warm_halo = cv2.GaussianBlur(warm_m, (0, 0), 3.2) * 0.42
    b_final = np.clip(np.maximum(warm_m, warm_halo) * 255.0, 0.0, 255.0).astype(np.uint8)

    # 4. A Channel: Encoded as High-Opacity [127..255] = 255 - breeze*128
    #    Guarantees Alpha is NEVER 0 so browser Canvas 2D premultiplied-alpha never zeroes out R/G/B!
    sway = np.zeros((h, w), dtype=np.float32)
    for bz in cfg.get("breeze_zones") or []:
        du = (u_grid - float(bz["u"])) / max(0.008, float(bz.get("ru", 0.06)))
        dv = (v_grid - float(bz["v"])) / max(0.008, float(bz.get("rv", 0.09)))
        w_zone = np.clip(1.0 - np.sqrt(du * du + dv * dv), 0.0, 1.0) ** 1.4
        sway = np.maximum(sway, w_zone * float(bz.get("weight", 0.85)))
    sway = np.clip(sway * (1.0 - sky_mask * 0.85), 0.0, 1.0)
    a_final = np.clip(np.round(255.0 - cv2.GaussianBlur(sway, (0, 0), 2.4) * 128.0), 127.0, 255.0).astype(np.uint8)

    return np.stack([depth_final, g_final, b_final, a_final], axis=-1)


def save_diagnostic_preview(bgr_ctrl: np.ndarray, rgba: np.ndarray, out_path: Path) -> None:
    base = (bgr_ctrl.astype(np.float32) * 0.55).astype(np.uint8)
    d_vis = cv2.applyColorMap(rgba[..., 0], cv2.COLORMAP_INFERNO)
    p1 = cv2.addWeighted(base, 0.45, d_vis, 0.55, 0)
    cv2.putText(p1, "R: Depth (Bright=Near)", (14, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.68, (255, 255, 255), 2, cv2.LINE_AA)

    p2 = base.copy()
    g = rgba[..., 1].astype(np.float32) / 255.0
    is_water = (rgba[..., 1] > 150).astype(np.float32)[..., None]
    is_wet = ((rgba[..., 1] > 15) & (rgba[..., 1] <= 150)).astype(np.float32)[..., None]
    p2 = np.clip(p2 + is_water * np.array([210, 195, 30]) * 0.65 + is_wet * np.array([190, 95, 30]) * 0.65, 0, 255).astype(np.uint8)
    cv2.putText(p2, "G: Cyan=Water / Blue=WetStone", (14, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.68, (255, 255, 255), 2, cv2.LINE_AA)

    p3 = base.copy()
    wm = (rgba[..., 2].astype(np.float32) / 255.0)[..., None]
    p3 = np.clip(p3 + wm * np.array([25, 165, 255]) * 0.9, 0, 255).astype(np.uint8)
    cv2.putText(p3, "B: Warm Emitters (Lantern/Window)", (14, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.68, (255, 255, 255), 2, cv2.LINE_AA)

    p4 = base.copy()
    sw = np.clip((255.0 - rgba[..., 3].astype(np.float32)) / 128.0, 0.0, 1.0)[..., None]
    p4 = np.clip(p4 + sw * np.array([60, 235, 95]) * 0.85, 0, 255).astype(np.uint8)
    cv2.putText(p4, "A: Breeze Sway Zones", (14, 28), cv2.FONT_HERSHEY_SIMPLEX, 0.68, (255, 255, 255), 2, cv2.LINE_AA)

    grid = np.vstack([np.hstack([p1, p2]), np.hstack([p3, p4])])
    imwrite_unicode(out_path, grid, quality=88)


def build_scene(node_cfg: dict[str, Any], base_dir: Path, preview_dir: Path | None = None) -> None:
    src_path = Path(node_cfg["source_image"])
    if not src_path.is_absolute():
        src_path = (ROOT_DIR / src_path).resolve()
    bgr = imread_unicode(src_path)

    target_w = int(node_cfg.get("width", 1600))
    target_h = int(node_cfg.get("height", 900))
    # Center-crop to exact 16:9 if source aspect ratio differs slightly
    sh, sw = bgr.shape[:2]
    target_aspect = target_w / float(target_h)
    src_aspect = sw / float(sh)
    if abs(src_aspect - target_aspect) > 0.01:
        if src_aspect > target_aspect:
            nw = int(round(sh * target_aspect))
            x0 = (sw - nw) // 2
            bgr = bgr[:, x0:x0 + nw]
        else:
            nh = int(round(sw / target_aspect))
            y0 = (sh - nh) // 2
            bgr = bgr[y0:y0 + nh, :]

    albedo_out = (base_dir / node_cfg["albedo"]).resolve()
    if src_path.resolve() == albedo_out and bgr.shape[1] == target_w and bgr.shape[0] == target_h:
        albedo_bgr = bgr
    else:
        albedo_bgr = cv2.resize(bgr, (target_w, target_h), interpolation=cv2.INTER_AREA)
        imwrite_unicode(albedo_out, albedo_bgr, quality=int(node_cfg.get("albedo_quality", 84)))

    ctrl_w = target_w // 2
    ctrl_h = target_h // 2
    ctrl_bgr = cv2.resize(albedo_bgr, (ctrl_w, ctrl_h), interpolation=cv2.INTER_AREA)
    rgba = compile_control_channels(ctrl_bgr, node_cfg.get("channels") or {})

    ctrl_out = (base_dir / node_cfg["control"]).resolve()
    ctrl_out.parent.mkdir(parents=True, exist_ok=True)
    # Lossless + exact=True guarantees zero RGB zeroing where Alpha (Breeze) == 0
    Image.fromarray(rgba).save(str(ctrl_out), format="WEBP", lossless=True, exact=True)

    if preview_dir is not None:
        prev_out = preview_dir / f"{node_cfg['id']}_ctrl_preview.jpg"
        save_diagnostic_preview(ctrl_bgr, rgba, prev_out)

    print(
        f"[living_scene] {node_cfg['id']}: albedo={albedo_out.stat().st_size // 1024}KB, "
        f"ctrl={ctrl_out.stat().st_size // 1024}KB"
    )


def main() -> None:
    ap = argparse.ArgumentParser(description="Compile 2.5D Living Scene WebP albedo & RGBA 4-channel control maps.")
    ap.add_argument("--manifest", default="eaves/assets/scenes_build.json", help="Path to build manifest JSON.")
    ap.add_argument("--preview-dir", default=".antigravity_docs/scratch/eaves_previews", help="Optional diagnostic preview dir.")
    args = ap.parse_args()

    manifest_path = (ROOT_DIR / args.manifest).resolve()
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    out_base = (ROOT_DIR / manifest.get("asset_dir", "eaves/assets")).resolve()
    prev_dir = (ROOT_DIR / args.preview_dir).resolve() if args.preview_dir else None

    for node in manifest["nodes"]:
        build_scene(node, out_base, prev_dir)


if __name__ == "__main__":
    main()
