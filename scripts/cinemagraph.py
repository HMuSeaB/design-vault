#!/usr/bin/env python3
"""
Local Cinemagraph Engine (Python + OpenCV + ffmpeg)
Faithful to @shironagasu_ai's code-composited cinemagraph workflow:
- 90%+ pixels stay 100% untouched original artwork.
- Feathered glass masks with automatic luminance foreground cutout (V < luma_max or V > luma_min).
- Strictly integer-period seamless 10s loops: 3-layer depth rain, droplets, bokeh, window bloom,
  aggregated Gaussian-blurred steam, sunlit clouds/beams, gentle warm lamp breath.
- 4-frame natural blink (half -> closed -> closed -> half, ~0.13s) with auto skin/lash synthesis
  or custom pre-painted half/closed eye frames.
- Outputs diagnostic mask preview image (*_mask_preview.jpg) and high-quality H.264 MP4 (-crf 17).
"""

from __future__ import annotations

import argparse
import json
import math
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Any

import cv2
import numpy as np


ROOT_DIR = Path(__file__).resolve().parent.parent
DEFAULT_PRESETS = Path(__file__).resolve().parent / "cinemagraph_presets.json"


def imread_unicode(path: Path) -> np.ndarray:
    """Read image safely on Windows even when path contains CJK characters."""
    data = np.fromfile(str(path), dtype=np.uint8)
    img = cv2.imdecode(data, cv2.IMREAD_COLOR)
    if img is None:
        raise FileNotFoundError(f"Cannot decode image: {path}")
    return img


def imwrite_unicode(path: Path, img: np.ndarray, quality: int = 92) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    ext = path.suffix.lower() or ".jpg"
    params = [int(cv2.IMWRITE_JPEG_QUALITY), quality] if ext in (".jpg", ".jpeg") else []
    ok, buf = cv2.imencode(ext, img, params)
    if not ok:
        raise RuntimeError(f"Failed to encode image: {path}")
    buf.tofile(str(path))


def ensure_even_size(img: np.ndarray, max_width: int | None = None) -> np.ndarray:
    h, w = img.shape[:2]
    if max_width and w > max_width:
        scale = max_width / float(w)
        w = int(round(w * scale))
        h = int(round(h * scale))
        img = cv2.resize(img, (w, h), interpolation=cv2.INTER_AREA)
    w2 = w - (w % 2)
    h2 = h - (h % 2)
    if w2 != w or h2 != h:
        img = img[:h2, :w2]
    return img


def build_glass_mask(base: np.ndarray, cfg: dict[str, Any]) -> np.ndarray:
    """Build [0..1] float32 feathered glass mask combining coarse polygons + luminance foreground cutout."""
    h, w = base.shape[:2]
    polys = cfg.get("glass_polygons") or []
    if not polys:
        # Default fallback for ad-hoc arbitrary images: upper-middle wide window area
        polys = [[[0.06, 0.08], [0.94, 0.08], [0.94, 0.68], [0.06, 0.68]]]

    mask = np.zeros((h, w), dtype=np.uint8)
    for poly in polys:
        pts = np.array([[int(round(u * w)), int(round(v * h))] for u, v in poly], dtype=np.int32)
        cv2.fillPoly(mask, [pts], 255)

    # Automatic luminance-based foreground cutout (e.g. V < 95 keeps dark night glass, drops bright curtains/lamps)
    val = base.max(axis=2)
    luma_max = cfg.get("luma_max")
    luma_min = cfg.get("luma_min")
    if luma_max is not None:
        keep = (val <= int(luma_max)).astype(np.uint8) * 255
        # Preserve small specular streetlights inside the dark glass via morphological closing
        k_close = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9))
        keep = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, k_close)
        mask = cv2.bitwise_and(mask, keep)
    if luma_min is not None:
        keep = (val >= int(luma_min)).astype(np.uint8) * 255
        k_close = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))
        keep = cv2.morphologyEx(keep, cv2.MORPH_CLOSE, k_close)
        mask = cv2.bitwise_and(mask, keep)

    # Gentle feathering so edges melt seamlessly into original artwork
    feather = float(cfg.get("mask_feather", 1.2))
    mask_f = mask.astype(np.float32) / 255.0
    if feather > 0:
        mask_f = cv2.GaussianBlur(mask_f, (0, 0), feather)
    return np.clip(mask_f, 0.0, 1.0)


def build_window_bloom(base_f: np.ndarray, glass_mask: np.ndarray, strength: float, blur_sigma: float) -> np.ndarray:
    """Subtle blur + highlight bloom strictly inside the window pane (matches article's rain-glass feel)."""
    if strength <= 0:
        return base_f.copy()
    soft = cv2.GaussianBlur(base_f, (0, 0), blur_sigma)
    # Extract bright night points (streetlights, neon windows) and bloom them softly
    luma = base_f.max(axis=2)
    bright = np.clip((luma - 140.0) / 115.0, 0.0, 1.0)[..., None] * base_f
    bloom = cv2.GaussianBlur(bright, (0, 0), blur_sigma * 3.2)
    glass_3 = glass_mask[..., None]
    out = base_f * (1.0 - glass_3 * (strength * 0.45)) + soft * (glass_3 * (strength * 0.45))
    out = np.clip(out + bloom * (glass_3 * strength * 0.85), 0.0, 255.0)
    return out


def prepare_blink_frames(base: np.ndarray, blink_cfg: dict[str, Any]) -> tuple[np.ndarray, np.ndarray, list[tuple[int, int, int, int]]] | None:
    """
    Prepare (half_closed, full_closed, rois) for 4-frame natural blink (~0.13s).
    Supports either custom pre-painted files or automatic local skin/eyelash synthesis.
    """
    if not blink_cfg or not blink_cfg.get("enabled"):
        return None
    h, w = base.shape[:2]

    closed_path = blink_cfg.get("closed_image")
    half_path = blink_cfg.get("half_image")
    if closed_path and half_path:
        c_img = cv2.resize(imread_unicode(Path(closed_path)), (w, h), interpolation=cv2.INTER_AREA)
        h_img = cv2.resize(imread_unicode(Path(half_path)), (w, h), interpolation=cv2.INTER_AREA)
        rois = [(0, 0, w, h)]
        return h_img.astype(np.float32), c_img.astype(np.float32), rois

    eyes = blink_cfg.get("eyes") or []
    if not eyes:
        return None

    closed = base.copy()
    half = base.copy()
    rois: list[tuple[int, int, int, int]] = []

    for eye in eyes:
        cx = int(round(eye["u"] * w))
        cy = int(round(eye["v"] * h))
        rx = max(4, int(round(eye["ru"] * w)))
        ry = max(3, int(round(eye["rv"] * h)))
        pad_x = int(rx * 1.8)
        pad_y = int(ry * 2.2)
        x0, y0 = max(0, cx - pad_x), max(0, cy - pad_y)
        x1, y1 = min(w, cx + pad_x), min(h, cy + pad_y)
        rois.append((x0, y0, x1, y1))

        # Sample clean skin tone right below the lower eyelid
        sy0 = min(h - 2, cy + int(ry * 1.15))
        sy1 = min(h, cy + int(ry * 2.0) + 2)
        sx0 = max(0, cx - int(rx * 0.7))
        sx1 = min(w, cx + int(rx * 0.7) + 1)
        patch = base[sy0:sy1, sx0:sx1]
        if patch.size == 0:
            skin = np.array([210, 220, 240], dtype=np.float32)
        else:
            skin = np.median(patch.reshape(-1, 3), axis=0).astype(np.float32)

        # Sample dark eyelash ink color from the upper eyelid region
        ey0 = max(0, cy - ry)
        ey1 = min(h, cy + ry)
        ex0 = max(0, cx - rx)
        ex1 = min(w, cx + rx)
        eye_patch = base[ey0:ey1, ex0:ex1]
        if eye_patch.size > 0:
            dark_idx = np.argmin(eye_patch.reshape(-1, 3).sum(axis=1))
            lash_col = tuple(int(v) for v in eye_patch.reshape(-1, 3)[dark_idx])
        else:
            lash_col = (36, 32, 30)

        # Build soft feathered masks for full-closed and half-closed lids
        roi_h, roi_w = y1 - y0, x1 - x0
        lcx, lcy = cx - x0, cy - y0

        # Full closed: fill eye ellipse with skin tone + draw delicate drooping curved lash line
        m_full = np.zeros((roi_h, roi_w), dtype=np.float32)
        cv2.ellipse(m_full, (lcx, lcy), (int(rx * 1.15), int(ry * 1.18)), 0, 0, 360, 1.0, -1, cv2.LINE_AA)
        m_full = cv2.GaussianBlur(m_full, (0, 0), max(1.0, ry * 0.28))[..., None]
        roi_closed = base[y0:y1, x0:x1].astype(np.float32)
        roi_closed = roi_closed * (1.0 - m_full) + skin * m_full
        roi_closed_u8 = np.clip(roi_closed, 0, 255).astype(np.uint8)
        lash_y = lcy + int(ry * 0.25)
        cv2.ellipse(
            roi_closed_u8,
            (lcx, lash_y - int(ry * 0.15)),
            (int(rx * 0.96), max(2, int(ry * 0.45))),
            0,
            18,
            162,
            lash_col,
            max(1, int(round(ry * 0.18))),
            cv2.LINE_AA,
        )
        closed[y0:y1, x0:x1] = roi_closed_u8

        # Half closed: cover upper 60% of the eye ellipse with skin + lowered upper lid curve
        m_half = np.zeros((roi_h, roi_w), dtype=np.float32)
        cv2.ellipse(m_half, (lcx, lcy - int(ry * 0.45)), (int(rx * 1.15), int(ry * 0.95)), 0, 0, 360, 1.0, -1, cv2.LINE_AA)
        m_half = cv2.GaussianBlur(m_half, (0, 0), max(1.0, ry * 0.24))[..., None]
        roi_half = base[y0:y1, x0:x1].astype(np.float32)
        roi_half = roi_half * (1.0 - m_half) + skin * m_half
        roi_half_u8 = np.clip(roi_half, 0, 255).astype(np.uint8)
        cv2.ellipse(
            roi_half_u8,
            (lcx, lcy + int(ry * 0.02)),
            (int(rx * 0.95), max(2, int(ry * 0.35))),
            0,
            195,
            345,
            lash_col,
            max(1, int(round(ry * 0.18))),
            cv2.LINE_AA,
        )
        half[y0:y1, x0:x1] = roi_half_u8

    return half.astype(np.float32), closed.astype(np.float32), rois


def save_mask_preview(
    base: np.ndarray,
    glass_mask: np.ndarray,
    cfg: dict[str, Any],
    out_path: Path,
) -> None:
    """Save diagnostic overlay preview (cyan=glass mask, green=steam path, coral=blink eye boxes)."""
    vis = base.astype(np.float32).copy()
    h, w = vis.shape[:2]

    # Cyan tint over glass mask
    cyan = np.array([245.0, 196.0, 72.0], dtype=np.float32)  # BGR
    vis = vis * (1.0 - glass_mask[..., None] * 0.42) + cyan * (glass_mask[..., None] * 0.42)

    out = np.clip(vis, 0, 255).astype(np.uint8)

    # Contour of glass mask
    cnts, _ = cv2.findContours((glass_mask > 0.35).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    cv2.drawContours(out, cnts, -1, (255, 225, 110), 2, cv2.LINE_AA)

    # Steam path indicator (green)
    steam_cfg = cfg.get("steam") or {}
    if steam_cfg.get("enabled"):
        sx = int(round(steam_cfg["u"] * w))
        sy = int(round(steam_cfg["v"] * h))
        drift_x = int(round(steam_cfg.get("drift_u", 0.03) * w))
        rise_y = int(round(steam_cfg.get("rise_v", 0.22) * h))
        cv2.circle(out, (sx, sy), 7, (110, 235, 130), -1, cv2.LINE_AA)
        cv2.arrowedLine(out, (sx, sy), (sx + drift_x, sy - rise_y), (110, 235, 130), 2, cv2.LINE_AA, tipLength=0.14)

    # Blink eye ellipses (coral red)
    blink_cfg = cfg.get("blink") or {}
    if blink_cfg.get("enabled"):
        for eye in blink_cfg.get("eyes") or []:
            cx = int(round(eye["u"] * w))
            cy = int(round(eye["v"] * h))
            rx = max(4, int(round(eye["ru"] * w)))
            ry = max(3, int(round(eye["rv"] * h)))
            cv2.ellipse(out, (cx, cy), (rx, ry), 0, 0, 360, (92, 112, 245), 2, cv2.LINE_AA)

    imwrite_unicode(out_path, out, quality=92)


def render_cinemagraph(
    image_path: Path,
    out_path: Path,
    cfg: dict[str, Any],
    duration: float = 10.0,
    fps: int = 30,
    max_width: int | None = 1920,
    crf: int = 17,
    preview_only: bool = False,
) -> Path:
    base_raw = imread_unicode(image_path)
    base = ensure_even_size(base_raw, max_width=max_width)
    h, w = base.shape[:2]
    total_frames = int(round(duration * fps))

    glass_mask = build_glass_mask(base, cfg)
    preview_path = out_path.with_name(out_path.stem + "_mask_preview.jpg")
    save_mask_preview(base, glass_mask, cfg, preview_path)
    print(f"[preview] {preview_path} ({w}x{h})")
    if preview_only:
        return preview_path

    ffmpeg_bin = shutil.which("ffmpeg")
    if not ffmpeg_bin:
        raise RuntimeError("ffmpeg not found on PATH. Please install ffmpeg first.")

    rng = np.random.default_rng(int(cfg.get("seed", 202612)))
    base_f = base.astype(np.float32)

    # Precompute static window bloom base
    bloom_cfg = cfg.get("window_bloom") or {}
    work_base = build_window_bloom(
        base_f,
        glass_mask,
        strength=float(bloom_cfg.get("strength", 0.0)),
        blur_sigma=float(bloom_cfg.get("sigma", 1.8)),
    )

    # Compute glass bounding box for tight integer-period rain & cloud tiling
    ys, xs = np.where(glass_mask > 0.05)
    if len(xs) > 0:
        gx0, gx1 = int(xs.min()), int(xs.max())
        gy0, gy1 = int(ys.min()), int(ys.max())
    else:
        gx0, gx1, gy0, gy1 = 0, w - 1, 0, h - 1
    gw = max(64, gx1 - gx0)
    gh = max(64, gy1 - gy0)

    # 0. Prepare train_window_cinema (true Opus 5.6 4-layer window-only cinemagraph:
    #    100% locked foreground + R->L town scroll + L->R reverse whale glide + catenary wires + blurred poles)
    twc_cfg = cfg.get("train_window_cinema") or {}
    twc_enabled = bool(twc_cfg.get("enabled", False))
    twc_state = None
    if twc_enabled:
        # (a) Replace sky inside glass_mask with clean watercolor sky asset (or fallback to Telea inpaint)
        clean_base = work_base.copy()
        clean_sky_rel = twc_cfg.get("clean_sky_image")
        repo_root = Path(__file__).resolve().parent.parent
        clean_sky_path = (Path(clean_sky_rel) if Path(clean_sky_rel).is_absolute() else (repo_root / clean_sky_rel)) if clean_sky_rel else None
        if clean_sky_path and clean_sky_path.exists():
            sky_img = cv2.imread(str(clean_sky_path), cv2.IMREAD_COLOR)
            if sky_img is not None:
                sky_img = cv2.resize(sky_img, (w, h), interpolation=cv2.INTER_AREA).astype(np.float32)
                # Blend clean sky strictly inside glass_mask above the town horizon so carriage & girl stay 100% original pixels
                sky_v1 = float(twc_cfg.get("town_v0", 0.415)) * h
                # Erase thin static pole tips protruding into upper sky (y in [0.28..town_v0+0.03]) so they don't double up with scrolling poles
                if twc_cfg.get("erase_static_pole_tips", True):
                    p_y0 = int(round(0.28 * h))
                    p_y1 = int(round(min(0.50, float(twc_cfg.get("town_v0", 0.415)) + 0.035) * h))
                    sky_u8 = np.clip(sky_img, 0, 255).astype(np.uint8)
                    sky_gray = cv2.cvtColor(sky_u8, cv2.COLOR_BGR2GRAY)
                    # Blackhat detects only thin dark strokes (poles & wires) without touching broad clouds or blue sky
                    bh_k = cv2.getStructuringElement(cv2.MORPH_RECT, (11, 11))
                    blackhat = cv2.morphologyEx(sky_gray, cv2.MORPH_BLACKHAT, bh_k)
                    pole_tip_mask = np.zeros((h, w), dtype=np.uint8)
                    pole_tip_mask[p_y0:p_y1, :] = ((blackhat[p_y0:p_y1, :] > 18) & (sky_gray[p_y0:p_y1, :] < 165)).astype(np.uint8) * 255
                    # Keep mask strictly inside glass_mask (never touch window mullion or girl)
                    pole_tip_mask = (pole_tip_mask & ((glass_mask > 0.7).astype(np.uint8) * 255))
                    pole_tip_mask = cv2.dilate(pole_tip_mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
                    if pole_tip_mask.any():
                        sky_img = cv2.inpaint(sky_u8, pole_tip_mask, 5, cv2.INPAINT_TELEA).astype(np.float32)
                sky_blend = np.clip((sky_v1 + h * 0.04 - np.arange(h, dtype=np.float32)[:, None]) / max(1.0, h * 0.08), 0.0, 1.0)
                sky_blend = (sky_blend * glass_mask)[..., None]
                clean_base = work_base * (1.0 - sky_blend) + sky_img * sky_blend
        else:
            erase_polys = twc_cfg.get("erase_whale_polygons") or []
            if erase_polys:
                er_mask = np.zeros((h, w), dtype=np.uint8)
                for poly in erase_polys:
                    pts = np.array([[int(round(p[0] * w)), int(round(p[1] * h))] for p in poly], dtype=np.int32)
                    cv2.fillPoly(er_mask, [pts], 255)
                er_mask = cv2.dilate(er_mask, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (15, 15)))
                inpainted = cv2.inpaint(np.clip(work_base, 0, 255).astype(np.uint8), er_mask, 16, cv2.INPAINT_TELEA).astype(np.float32)
                er_soft = cv2.GaussianBlur((er_mask.astype(np.float32) / 255.0), (0, 0), max(5.0, w * 0.005)) * glass_mask
                clean_base = work_base * (1.0 - er_soft[..., None]) + inpainted * er_soft[..., None]
        work_base = clean_base

        # (b) Build seamless horizontal town/rooftop scrolling strip from original image's own window town slices
        town_y0 = int(round(float(twc_cfg.get("town_v0", 0.44)) * h))
        town_y1 = int(round(float(twc_cfg.get("town_v1", 0.635)) * h))
        town_h = max(16, town_y1 - town_y0)
        slices_u = twc_cfg.get("town_slices_u") or [[0.515, 0.905], [0.355, 0.488], [0.090, 0.215]]
        parts = []
        for u0, u1 in slices_u:
            px0 = max(0, int(round(u0 * w)))
            px1 = min(w, int(round(u1 * w)))
            if px1 - px0 > 24:
                parts.append(base_f[town_y0:town_y1, px0:px1].copy())
        # Cross-fade stitch parts into a seamless cyclic strip
        blend_w = max(18, int(round(w * 0.025)))
        if len(parts) >= 2:
            strip = parts[0]
            for nxt in parts[1:]:
                bw = min(blend_w, strip.shape[1] // 3, nxt.shape[1] // 3)
                alpha_r = np.linspace(0.0, 1.0, bw, dtype=np.float32)[None, :, None]
                seam = strip[:, -bw:] * (1.0 - alpha_r) + nxt[:, :bw] * alpha_r
                strip = np.concatenate([strip[:, :-bw], seam, nxt[:, bw:]], axis=1)
        else:
            strip = parts[0] if parts else base_f[town_y0:town_y1, gx0:gx1].copy()
        # Ensure cyclic wrap seam between right end and left start is also seamless
        bw = min(blend_w, strip.shape[1] // 4)
        alpha_r = np.linspace(0.0, 1.0, bw, dtype=np.float32)[None, :, None]
        loop_seam = strip[:, -bw:] * (1.0 - alpha_r) + strip[:, :bw] * alpha_r
        town_strip = np.concatenate([loop_seam, strip[:, bw:-bw]], axis=1)
        # Repeat horizontally enough to cover full frame width cleanly
        while town_strip.shape[1] < w + 64:
            town_strip = np.concatenate([town_strip, town_strip], axis=1)
        # Vertical fade mask for town strip (soft blend at top sky horizon, full opaque down to window sill)
        town_v_mask = np.zeros((h, w), dtype=np.float32)
        fade_h = max(10, int(round(town_h * 0.22)))
        vy = np.ones((town_h, 1), dtype=np.float32)
        vy[:fade_h, 0] = np.linspace(0.0, 1.0, fade_h, dtype=np.float32) ** 1.3
        town_v_mask[town_y0:town_y1, :] = vy
        town_alpha_mask = (town_v_mask * glass_mask)[..., None]

        # (c) Load real hand-painted watercolor whale sprite (or fallback procedural)
        sp_w = int(round(w * float(twc_cfg.get("whale_width_frac", 0.46))))
        sp_h = int(round(sp_w * 0.34))
        sprite_rel = twc_cfg.get("whale_sprite_image")
        sprite_path = (Path(sprite_rel) if Path(sprite_rel).is_absolute() else (repo_root / sprite_rel)) if sprite_rel else None
        whale_bgr = None
        whale_a = None
        if sprite_path and sprite_path.exists():
            sp_raw = cv2.imread(str(sprite_path), cv2.IMREAD_UNCHANGED)
            if sp_raw is not None and sp_raw.ndim == 3 and sp_raw.shape[2] == 4:
                sp_h = max(32, int(round(sp_w * (sp_raw.shape[0] / float(sp_raw.shape[1])))))
                sp_rs = cv2.resize(sp_raw, (sp_w, sp_h), interpolation=cv2.INTER_AREA)
                whale_bgr = sp_rs[:, :, :3].astype(np.float32)
                whale_a = (sp_rs[:, :, 3].astype(np.float32) / 255.0) * float(twc_cfg.get("whale_opacity", 0.92))
        if whale_bgr is None or whale_a is None:
            whale_bgr = np.zeros((sp_h, sp_w, 3), dtype=np.float32)
            whale_a = np.zeros((sp_h, sp_w), dtype=np.float32)
            body_pts = np.array([
                [0.95, 0.52], [0.91, 0.42], [0.81, 0.31], [0.66, 0.23],
                [0.50, 0.22], [0.36, 0.26], [0.33, 0.21], [0.31, 0.27],
                [0.21, 0.36], [0.11, 0.45],
                [0.03, 0.28], [0.01, 0.34], [0.07, 0.49],
                [0.01, 0.64], [0.05, 0.69], [0.13, 0.54],
                [0.24, 0.55], [0.38, 0.59], [0.54, 0.63],
                [0.57, 0.78], [0.63, 0.77], [0.66, 0.63],
                [0.78, 0.62], [0.89, 0.58],
            ], dtype=np.float32)
            body_px = np.stack([body_pts[:, 0] * sp_w, body_pts[:, 1] * sp_h], axis=1).astype(np.int32)
            cv2.fillPoly(whale_a, [body_px], 1.0)
            whale_a = cv2.GaussianBlur(whale_a, (0, 0), max(1.8, sp_w * 0.004)) * float(twc_cfg.get("whale_opacity", 0.75))
            whale_bgr[:] = np.array([196.0, 148.0, 96.0], dtype=np.float32)

        # Sky-only mask for whale (whale stays ABOVE/BEHIND the scrolling rooftops, clipped by window & girl!)
        sky_only_mask = np.clip(glass_mask * (1.0 - town_v_mask * 0.92), 0.0, 1.0)

        twc_state = {
            "town_strip": town_strip,
            "town_y0": town_y0,
            "town_y1": town_y1,
            "town_alpha_mask": town_alpha_mask,
            "town_cycles": int(twc_cfg.get("town_cycles", 5)),
            "whale_bgr": whale_bgr,
            "whale_a": whale_a,
            "sky_only_mask": sky_only_mask,
            "whale_t0": float(twc_cfg.get("whale_t0", 0.20)),
            "whale_t1": float(twc_cfg.get("whale_t1", 0.72)),
            "pole_count": int(twc_cfg.get("pole_count", 6)),
            "pole_speed": float(twc_cfg.get("pole_speed", 0.028)),  # fraction of total loop to cross window
            "pole_alpha": float(twc_cfg.get("pole_alpha", 0.34)),
            "wire_cycles": int(twc_cfg.get("wire_cycles", 5)),
        }

    # 1. Prepare 3-layer seamless integer-period rain
    rain_cfg = cfg.get("rain") or {}
    rain_enabled = bool(rain_cfg.get("enabled", False))
    rain_layers = []
    rain_slant = float(rain_cfg.get("slant", -0.14))
    rain_color = np.array(rain_cfg.get("color_bgr", [250, 236, 224]), dtype=np.float32)
    rain_strength = float(rain_cfg.get("strength", 1.0))

    if rain_enabled:
        layer_defs = [
            # (count, length_frac, cycles_k_range, alpha_range, thickness)
            (int(rain_cfg.get("far_count", 95)), (0.032, 0.058), (2, 4), (0.09, 0.17), 1),
            (int(rain_cfg.get("mid_count", 75)), (0.062, 0.105), (4, 7), (0.16, 0.28), 1),
            (int(rain_cfg.get("near_count", 36)), (0.110, 0.175), (7, 11), (0.24, 0.40), 2),
        ]
        for count, len_r, k_r, a_r, thick in layer_defs:
            drops = []
            for _ in range(count):
                drops.append({
                    "x0": float(rng.uniform(-gw * 0.25, gw * 1.25)),
                    "y0": float(rng.uniform(0, gh)),
                    "length": float(rng.uniform(len_r[0], len_r[1]) * gh),
                    "k": int(rng.integers(k_r[0], k_r[1] + 1)),  # Integer cycles -> exact 0..T seamless loop!
                    "a": float(rng.uniform(a_r[0], a_r[1]) * rain_strength),
                    "thick": thick,
                })
            rain_layers.append(drops)

    # 2. Prepare static glass condensation droplets + integer-period sliding drops
    drops_cfg = cfg.get("droplets") or {}
    drops_enabled = bool(drops_cfg.get("enabled", rain_enabled))
    static_drops = []
    sliding_drops = []
    if drops_enabled:
        for _ in range(int(drops_cfg.get("static_count", 75))):
            static_drops.append((
                int(gx0 + rng.uniform(0, gw)),
                int(gy0 + rng.uniform(0, gh)),
                float(rng.uniform(1.2, 3.2)),
                float(rng.uniform(0.28, 0.55)),
            ))
        for _ in range(int(drops_cfg.get("sliding_count", 18))):
            sliding_drops.append({
                "x0": float(rng.uniform(0, gw)),
                "y0": float(rng.uniform(0, gh)),
                "k": int(rng.integers(1, 3)),  # 1 or 2 full falls in T seconds
                "r": float(rng.uniform(1.8, 3.6)),
                "wobble": float(rng.uniform(2.5, 7.0)),
                "phase": float(rng.uniform(0, 2 * math.pi)),
            })

    # 3. Prepare integer-period bokeh drift (night train / rainy room)
    bokeh_cfg = cfg.get("bokeh") or {}
    bokeh_enabled = bool(bokeh_cfg.get("enabled", False))
    bokehs = []
    if bokeh_enabled:
        palette_bgr = [
            (134, 206, 255),
            (128, 168, 255),
            (255, 208, 156),
            (184, 232, 255),
            (168, 146, 240),
        ]
        drift_k = int(bokeh_cfg.get("drift_cycles", 0))  # 0=stationary pulse, >=1=train moving past
        for i in range(int(bokeh_cfg.get("count", 20))):
            bokehs.append({
                "x0": float(rng.uniform(0, gw)),
                "y0": float(rng.uniform(gh * 0.25, gh * 0.92)),
                "r": int(max(8, round(rng.uniform(0.018, 0.048) * w))),
                "col": np.array(palette_bgr[i % len(palette_bgr)], dtype=np.float32),
                "k": drift_k * int(rng.integers(1, 3)) if drift_k > 0 else 0,
                "pulse_k": int(rng.integers(1, 3)),
                "phase": float(rng.uniform(0, 2 * math.pi)),
                "a": float(rng.uniform(0.10, 0.22) * float(bokeh_cfg.get("strength", 1.0))),
            })

    # 4. Prepare sunlit clouds + soft sunbeams (for daytime whale train)
    clouds_cfg = cfg.get("clouds") or {}
    clouds_enabled = bool(clouds_cfg.get("enabled", False))
    cloud_wisps = []
    if clouds_enabled:
        for _ in range(int(clouds_cfg.get("count", 9))):
            cloud_wisps.append({
                "x0": float(rng.uniform(0, gw)),
                "y0": float(rng.uniform(gh * 0.06, gh * 0.56)),
                "rx": int(max(24, round(rng.uniform(0.08, 0.16) * w))),
                "ry": int(max(12, round(rng.uniform(0.028, 0.055) * h))),
                "k": int(rng.integers(1, 2)),
                "a": float(rng.uniform(0.11, 0.20)),
            })

    sunbeams_cfg = cfg.get("sunbeams") or {}
    sunbeams_enabled = bool(sunbeams_cfg.get("enabled", False))
    sun_strength = float(sunbeams_cfg.get("strength", 1.0))
    sun_motes = []
    if sunbeams_enabled:
        for _ in range(int(sunbeams_cfg.get("motes_count", 42))):
            sun_motes.append({
                "x0": float(rng.uniform(0.08, 0.92) * w),
                "y0": float(rng.uniform(0.14, 0.88) * h),
                "rx": float(rng.uniform(0.008, 0.024) * w),
                "ry": float(rng.uniform(0.012, 0.032) * h),
                "r": float(rng.uniform(1.1, 2.6)),
                "k": int(rng.integers(1, 3)),
                "twinkle_k": int(rng.integers(2, 5)),
                "phase": float(rng.uniform(0, 2 * math.pi)),
                "a": float(rng.uniform(0.35, 0.82)),
            })

    # 5. Prepare aggregated Gaussian-blurred mug steam (exact article formula)
    steam_cfg = cfg.get("steam") or {}
    steam_enabled = bool(steam_cfg.get("enabled", False))
    steam_particles = []
    if steam_enabled:
        steam_div = int(steam_cfg.get("period_divisor", 3))  # P = T / steam_div divides T cleanly
        steam_x = float(steam_cfg["u"] * w)
        steam_y = float(steam_cfg["v"] * h)
        steam_rise = float(steam_cfg.get("rise_v", 0.22) * h)
        steam_drift = float(steam_cfg.get("drift_u", 0.03) * w)
        steam_spread = float(steam_cfg.get("spread_u", 0.018) * w)
        for _ in range(int(steam_cfg.get("count", 42))):
            steam_particles.append({
                "x0": steam_x + float(rng.uniform(-steam_spread, steam_spread)),
                "drift": steam_drift * float(rng.uniform(0.65, 1.35)),
                "sway": float(rng.uniform(0.008, 0.018) * w),
                "speed": steam_rise * float(rng.uniform(0.75, 1.25)),
                "r0": float(rng.uniform(0.006, 0.013) * w),
                "r_grow": float(rng.uniform(0.014, 0.026) * w),
                "a": float(rng.uniform(0.07, 0.14) * float(steam_cfg.get("strength", 1.0))),
                "phase": float(rng.uniform(0.0, 1.0)),
                "div": steam_div,
            })

    # 6. Prepare warm lamp breathing glows (precomputed radial maps for fast per-frame multiply)
    warm_lights = []
    for wl in cfg.get("warm_lights") or []:
        lx = int(round(wl["u"] * w))
        ly = int(round(wl["v"] * h))
        lr = max(24, int(round(wl["r"] * w)))
        yy, xx = np.ogrid[:h, :w]
        dist = np.sqrt((xx - lx) ** 2 + (yy - ly) ** 2) / float(lr)
        falloff = np.clip(1.0 - dist, 0.0, 1.0) ** 2
        warm_lights.append({
            "falloff": falloff.astype(np.float32)[..., None],
            "col": np.array(wl.get("color_bgr", [138, 210, 255]), dtype=np.float32),
            "amp": float(wl.get("amp", 0.06)),
            "k": int(wl.get("cycles", 2)),
            "phase": float(wl.get("phase", 0.0)),
        })

    # 7. Prepare organic micro-motion fields: swaying straps + hair/plant breeze (single fast cv2.remap)
    sway_straps = cfg.get("sway_straps") or []
    breeze_zones = cfg.get("breeze_zones") or []
    has_micro_warp = bool(sway_straps or breeze_zones)
    if has_micro_warp:
        grid_y, grid_x = np.mgrid[0:h, 0:w].astype(np.float32)
        strap_pre = []
        for st in sway_straps:
            px = float(st["pivot_u"] * w)
            py = float(st["pivot_v"] * h)
            hw = max(8.0, float(st.get("w_u", 0.032) * w))
            hh = max(14.0, float(st.get("h_v", 0.11) * h))
            x0 = max(0, int(px - hw * 1.35))
            x1 = min(w, int(px + hw * 1.35))
            y0 = max(0, int(py))
            y1 = min(h, int(py + hh * 1.25))
            if x1 <= x0 or y1 <= y0:
                continue
            ly, lx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
            dx = lx - px
            dy = ly - py
            # Smooth bell horizontally & zero-at-pivot vertically so strap swings gently with zero seam
            wx = np.exp(-0.5 * (dx / (hw * 0.58)) ** 2)
            wy = np.clip(dy / hh, 0.0, 1.0) * np.clip((hh * 1.25 - dy) / (hh * 0.30), 0.0, 1.0)
            weight = (wx * wy).astype(np.float32)
            strap_pre.append({
                "x0": x0, "x1": x1, "y0": y0, "y1": y1,
                "dx": dx, "dy": dy, "w": weight,
                "rad": math.radians(float(st.get("deg", 1.8))),
                "k": int(st.get("cycles", 2)),
                "phase": float(st.get("phase", 0.0)),
            })
        breeze_pre = []
        for bz in breeze_zones:
            cx = float(bz["u"] * w)
            cy = float(bz["v"] * h)
            rx = max(10.0, float(bz["ru"] * w))
            ry = max(10.0, float(bz["rv"] * h))
            x0 = max(0, int(cx - rx * 1.25))
            x1 = min(w, int(cx + rx * 1.25))
            y0 = max(0, int(cy - ry * 1.25))
            y1 = min(h, int(cy + ry * 1.25))
            if x1 <= x0 or y1 <= y0:
                continue
            ly, lx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
            nx_d = (lx - cx) / rx
            ny_d = (ly - cy) / ry
            r2 = nx_d * nx_d + ny_d * ny_d
            # Smooth radial falloff + stronger motion toward lower tips (root stays anchored)
            tip_bias = np.clip((ly - (cy - ry)) / (2.0 * ry), 0.0, 1.0) ** 1.15
            weight = (np.clip(1.0 - r2, 0.0, 1.0) ** 2 * tip_bias).astype(np.float32)
            breeze_pre.append({
                "x0": x0, "x1": x1, "y0": y0, "y1": y1,
                "ly": ly, "cy": cy, "ry": ry, "w": weight,
                "amp": float(bz.get("amp_px", 1.6)) * (w / 1440.0),
                "k": int(bz.get("cycles", 1)),
                "phase": float(bz.get("phase", 0.0)),
            })

    # 8. Prepare 4-frame natural blink schedule (half, closed, closed, half -> ~0.13s at 30fps)
    blink_data = prepare_blink_frames(base, cfg.get("blink") or {})
    blink_map: dict[int, str] = {}
    if blink_data is not None:
        starts = (cfg.get("blink") or {}).get("starts") or [
            int(total_frames * 0.16),
            int(total_frames * 0.53),
            int(total_frames * 0.58),
            int(total_frames * 0.84),
        ]
        for s in starts:
            for off, kind in ((0, "half"), (1, "closed"), (2, "closed"), (3, "half")):
                idx = (int(s) + off) % total_frames
                blink_map[idx] = kind

    # Launch ffmpeg H.264 encoder pipe (zero console popup on Windows)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    cmd = [
        ffmpeg_bin,
        "-y",
        "-loglevel", "error",
        "-f", "rawvideo",
        "-pix_fmt", "bgr24",
        "-s", f"{w}x{h}",
        "-r", str(fps),
        "-i", "-",
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", str(crf),
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        str(out_path),
    ]
    creationflags = subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, creationflags=creationflags)
    assert proc.stdin is not None

    glass_3 = glass_mask[..., None]

    try:
        for i in range(total_frames):
            t_norm = i / float(total_frames)  # [0, 1) exact seamless phase
            frame = work_base.copy()

            # A00. True Opus 5.6 4-layer window-only cinema (100% locked foreground, zero cabin shake!)
            if twc_state is not None:
                # Layer 1 (Far): Reverse L->R blue whale gliding along an arched curve behind rooftops & mullions
                wt0, wt1 = twc_state["whale_t0"], twc_state["whale_t1"]
                if wt0 <= t_norm <= wt1:
                    u_w = (t_norm - wt0) / max(1e-4, (wt1 - wt0))  # 0 -> 1 across active window
                    # Smooth cloud entry / dive exit opacity envelope (rich mid-glide visibility)
                    env_a = math.sin(math.pi * u_w) ** 0.35
                    # Arch trajectory: L->R across [gx0 - 0.20*gw .. gx1 + 0.18*gw], arching up in middle
                    wx_c = (gx0 - 0.14 * gw) + u_w * (gw * 1.28)
                    wy_c = (gy0 + 0.54 * gh) - math.sin(math.pi * u_w) * (0.28 * gh)
                    # Tangent pitch angle: climbs +22 deg on left, levels at apex, dives -22 deg on right
                    pitch_deg = -22.0 * math.cos(math.pi * u_w)

                    wbgr = twc_state["whale_bgr"]
                    wa = twc_state["whale_a"]
                    sh_s, sw_s = wa.shape
                    # Organic slow spine wave (0.32 Hz swimming flex, stronger toward tail on left)
                    sy_g, sx_g = np.mgrid[0:sh_s, 0:sw_s].astype(np.float32)
                    tail_flex = np.clip(1.0 - sx_g / max(1.0, float(sw_s)), 0.0, 1.0) ** 1.35
                    wave_amp = (sp_h * 0.068) * tail_flex
                    wave_phase = 2.0 * math.pi * (u_w * 2.4) - (sx_g / max(1.0, float(sw_s))) * 4.2
                    wy_map = sy_g + (wave_amp * np.sin(wave_phase)).astype(np.float32)
                    wbgr_w = cv2.remap(wbgr, sx_g, wy_map, interpolation=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0))
                    wa_w = cv2.remap(wa, sx_g, wy_map, interpolation=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)

                    # Rotate & place onto full-frame canvas via single warpAffine
                    M_rot = cv2.getRotationMatrix2D((sw_s * 0.5, sh_s * 0.5), -pitch_deg, 1.0)
                    M_rot[0, 2] += wx_c - sw_s * 0.5
                    M_rot[1, 2] += wy_c - sh_s * 0.5
                    w_canvas = cv2.warpAffine(wbgr_w, M_rot, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=(0, 0, 0))
                    a_canvas = cv2.warpAffine(wa_w, M_rot, (w, h), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_CONSTANT, borderValue=0)
                    a_eff = np.clip(a_canvas * env_a * twc_state["sky_only_mask"], 0.0, 0.85)[..., None]
                    frame = frame * (1.0 - a_eff) + w_canvas * a_eff

                # Layer 2 (Mid): R->L seamless scrolling Japanese town rooftops & utility poles
                strip = twc_state["town_strip"]
                sw_t = strip.shape[1]
                # Scroll R->L by advancing source x offset forward
                shift_x = int(round((t_norm * twc_state["town_cycles"] * sw_t) % sw_t))
                rolled = np.roll(strip, -shift_x, axis=1)[:, :w]
                ty0, ty1 = twc_state["town_y0"], twc_state["town_y1"]
                t_mask = twc_state["town_alpha_mask"][ty0:ty1, :]
                frame[ty0:ty1, :] = frame[ty0:ty1, :] * (1.0 - t_mask) + rolled * t_mask

                # Layer 3 (Mid-Near): R->L scrolling catenary overhead wires with gentle sag
                wire_buf = np.zeros((h, w), dtype=np.float32)
                wire_span = max(120.0, gw * 0.52)
                wire_shift = (t_norm * twc_state["wire_cycles"] * wire_span) % wire_span
                for wy_base, sag, w_alpha in ((0.445, 0.022, 0.44), (0.478, 0.018, 0.38), (0.512, 0.014, 0.30)):
                    pts_w = []
                    for k_seg in range(0, 65):
                        px = gx0 + (k_seg / 64.0) * gw
                        local_u = ((px + wire_shift) % wire_span) / wire_span
                        py = (wy_base + sag * 4.0 * local_u * (1.0 - local_u)) * h
                        pts_w.append([int(round(px)), int(round(py))])
                    cv2.polylines(wire_buf, [np.array(pts_w, dtype=np.int32)], False, w_alpha, 1, cv2.LINE_AA)
                w_a = np.clip(wire_buf * glass_mask, 0.0, 0.65)[..., None]
                frame = frame * (1.0 - w_a) + np.array([72.0, 66.0, 62.0], dtype=np.float32) * w_a

                # Layer 4 (Near): Fast motion-blurred overhead line poles zipping R->L across window
                p_cnt = twc_state["pole_count"]
                p_dur = twc_state["pole_speed"]
                pole_w = max(12, int(round(w * 0.024)))
                pole_buf = np.zeros((h, w), dtype=np.float32)
                has_pole = False
                for pk in range(p_cnt):
                    t_start = (pk + 0.15) / float(p_cnt)
                    dt_p = (t_norm - t_start) % 1.0
                    if dt_p < p_dur:
                        u_p = dt_p / p_dur  # 0 (right edge) -> 1 (left edge)
                        px_c = int(round((gx1 + pole_w * 2) - u_p * (gw + pole_w * 4)))
                        cv2.rectangle(pole_buf, (px_c - pole_w // 2, gy0), (px_c + pole_w // 2, gy1), twc_state["pole_alpha"], -1)
                        # Faint crossbar near top of pole
                        cv2.rectangle(pole_buf, (px_c - pole_w * 2, gy0 + int(gh * 0.18)), (px_c + pole_w * 2, gy0 + int(gh * 0.21)), twc_state["pole_alpha"] * 0.75, -1)
                        has_pole = True
                if has_pole:
                    # Horizontal motion blur kernel
                    k_mb = max(15, int(round(w * 0.025))) | 1
                    mb_kernel = np.zeros((1, k_mb), dtype=np.float32)
                    mb_kernel[0, :] = 1.0 / k_mb
                    pole_buf = cv2.filter2D(pole_buf, -1, mb_kernel)
                    p_a = np.clip(pole_buf * glass_mask, 0.0, 0.60)[..., None]
                    frame = frame * (1.0 - p_a) + np.array([54.0, 50.0, 48.0], dtype=np.float32) * p_a

            # A0. Organic micro-motion warp (swaying commuter straps + hair/vine breeze, 100% seamless)
            if has_micro_warp:
                map_x = grid_x.copy()
                map_y = grid_y.copy()
                for sp in strap_pre:
                    ang = sp["rad"] * math.sin(2.0 * math.pi * sp["k"] * t_norm + sp["phase"])
                    # Small-angle inverse rotation around top hook pivot
                    off_x = (sp["dy"] * ang) * sp["w"]
                    off_y = (-sp["dx"] * ang) * sp["w"]
                    map_x[sp["y0"]:sp["y1"], sp["x0"]:sp["x1"]] += off_x
                    map_y[sp["y0"]:sp["y1"], sp["x0"]:sp["x1"]] += off_y
                for bp in breeze_pre:
                    wave = np.sin(2.0 * math.pi * bp["k"] * t_norm + (bp["ly"] - bp["cy"]) / max(12.0, bp["ry"] * 0.65) + bp["phase"])
                    map_x[bp["y0"]:bp["y1"], bp["x0"]:bp["x1"]] += (bp["amp"] * wave * bp["w"]).astype(np.float32)
                    map_y[bp["y0"]:bp["y1"], bp["x0"]:bp["x1"]] += (bp["amp"] * 0.22 * wave * bp["w"]).astype(np.float32)
                frame = cv2.remap(frame, map_x, map_y, interpolation=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT_101)

            # A. Clouds inside glass (daytime scenes)
            if clouds_enabled:
                cloud_buf = np.zeros((h, w), dtype=np.float32)
                for cw in cloud_wisps:
                    cx = int(gx0 + ((cw["x0"] - cw["k"] * gw * t_norm) % gw))
                    cy = int(gy0 + cw["y0"])
                    cv2.ellipse(cloud_buf, (cx, cy), (cw["rx"], cw["ry"]), 0, 0, 360, cw["a"], -1, cv2.LINE_AA)
                    if cx + cw["rx"] > gx1:
                        cv2.ellipse(cloud_buf, (cx - gw, cy), (cw["rx"], cw["ry"]), 0, 0, 360, cw["a"], -1, cv2.LINE_AA)
                    elif cx - cw["rx"] < gx0:
                        cv2.ellipse(cloud_buf, (cx + gw, cy), (cw["rx"], cw["ry"]), 0, 0, 360, cw["a"], -1, cv2.LINE_AA)
                cloud_buf = cv2.GaussianBlur(cloud_buf, (0, 0), max(9.0, w * 0.014))
                a_cloud = np.clip(cloud_buf * glass_mask, 0.0, 0.55)[..., None]
                frame = frame + (np.array([248.0, 253.0, 255.0], dtype=np.float32) - frame) * a_cloud

            # B. Soft bokeh lights inside glass
            if bokeh_enabled:
                bk_layer = np.zeros((h, w, 3), dtype=np.float32)
                for bk in bokehs:
                    bx = int(gx0 + ((bk["x0"] - bk["k"] * gw * t_norm) % gw))
                    by = int(gy0 + bk["y0"])
                    pulse = 0.72 + 0.28 * math.sin(2.0 * math.pi * bk["pulse_k"] * t_norm + bk["phase"])
                    col = tuple(float(c * bk["a"] * pulse) for c in bk["col"])
                    cv2.circle(bk_layer, (bx, by), bk["r"], col, -1, cv2.LINE_AA)
                bk_layer = cv2.GaussianBlur(bk_layer, (0, 0), max(5.0, w * 0.008))
                frame = np.clip(frame + bk_layer * glass_3, 0.0, 255.0)

            # C. 3-Layer integer-period rain streaks strictly inside glass mask
            if rain_enabled:
                rain_buf = np.zeros((h, w), dtype=np.float32)
                for drops in rain_layers:
                    for d in drops:
                        dy_pos = (d["y0"] + d["k"] * gh * t_norm) % gh
                        y_end = gy0 + dy_pos
                        x_end = gx0 + ((d["x0"] + rain_slant * dy_pos) % gw)
                        y_beg = y_end - d["length"]
                        x_beg = x_end - rain_slant * d["length"]
                        cv2.line(
                            rain_buf,
                            (int(round(x_beg)), int(round(y_beg))),
                            (int(round(x_end)), int(round(y_end))),
                            d["a"],
                            d["thick"],
                            cv2.LINE_AA,
                        )
                a_rain = np.clip(rain_buf * glass_mask, 0.0, 0.85)[..., None]
                frame = frame + (rain_color - frame) * a_rain

            # D. Glass droplets (static micro-beads + sliding integer-period teardrops)
            if drops_enabled:
                drop_hi = np.zeros((h, w), dtype=np.float32)
                drop_sh = np.zeros((h, w), dtype=np.float32)
                for sx, sy, r, al in static_drops:
                    ri = max(1, int(round(r)))
                    cv2.circle(drop_sh, (sx, sy + 1), ri, al * 0.38, -1, cv2.LINE_AA)
                    cv2.circle(drop_hi, (sx, sy), ri, al * 0.45, -1, cv2.LINE_AA)
                    cv2.circle(drop_hi, (sx - max(1, ri // 3), sy - max(1, ri // 3)), max(1, ri // 2), al * 0.95, -1, cv2.LINE_AA)
                for sd in sliding_drops:
                    dy_pos = (sd["y0"] + sd["k"] * gh * t_norm) % gh
                    wx = sd["wobble"] * math.sin(2.0 * math.pi * (dy_pos / gh) * 3.0 + sd["phase"])
                    sx = int(round(gx0 + ((sd["x0"] + wx) % gw)))
                    sy = int(round(gy0 + dy_pos))
                    ri = max(2, int(round(sd["r"])))
                    # Faint trailing wet line behind falling drop
                    cv2.line(drop_hi, (sx, max(gy0, sy - ri * 8)), (sx, sy), 0.14, 1, cv2.LINE_AA)
                    cv2.circle(drop_sh, (sx, sy + 1), ri, 0.25, -1, cv2.LINE_AA)
                    cv2.circle(drop_hi, (sx, sy), ri, 0.46, -1, cv2.LINE_AA)
                    cv2.circle(drop_hi, (sx - 1, sy - 1), max(1, ri // 2), 0.86, -1, cv2.LINE_AA)
                frame = frame * (1.0 - np.clip(drop_sh * glass_mask, 0.0, 0.5)[..., None])
                frame = frame + (np.array([255.0, 248.0, 240.0], dtype=np.float32) - frame) * np.clip(drop_hi * glass_mask, 0.0, 0.85)[..., None]

            # E. Cinematic warm-gold sunbeams vs cool cabin shadow contrast + sunlit dust motes
            if sunbeams_enabled:
                beam_buf = np.zeros((h, w), dtype=np.float32)
                sway = math.sin(2.0 * math.pi * t_norm)
                pulse_a = 0.78 + 0.22 * math.sin(2.0 * math.pi * t_norm)
                pulse_b = 0.76 + 0.24 * math.sin(2.0 * math.pi * t_norm + 1.7)
                # Diagonal shafts aligned with the panoramic window panes sweeping across cabin & seats
                beam_specs = [
                    (0.24, 0.20, 0.78 * pulse_a, 0.032 * sway),
                    (0.56, 0.24, 0.85 * pulse_b, 0.036 * sway),
                    (0.86, 0.14, 0.65 * pulse_a, 0.024 * sway),
                ]
                slant_px = int(h * 0.42)
                for off, bw_f, al, dx_f in beam_specs:
                    x_top = int(w * (off + dx_f))
                    bw_px = int(w * bw_f)
                    poly = np.array([
                        [x_top, int(h * 0.14)],
                        [x_top + bw_px, int(h * 0.14)],
                        [x_top + bw_px - slant_px, h],
                        [x_top - slant_px, h],
                    ], dtype=np.int32)
                    cv2.fillPoly(beam_buf, [poly], float(al))
                beam_soft = cv2.GaussianBlur(beam_buf, (0, 0), max(7.0, w * 0.008))
                beam_norm = np.clip(beam_soft, 0.0, 1.0)[..., None]

                # 1) Subtle cool cabin shade OUTSIDE sunbeams (strictly inside cabin, never darkens blue sky!)
                cabin_mask = np.clip(1.0 - glass_mask * 0.85, 0.0, 1.0)[..., None]
                shadow_w = (1.0 - beam_norm) * cabin_mask * (0.14 * sun_strength)
                cool_shade = np.array([156.0, 134.0, 118.0], dtype=np.float32)  # Soft cool slate tint (BGR)
                frame = frame * (1.0 - shadow_w) + cool_shade * shadow_w

                # 2) Rich golden-amber sunlit shafts cutting across seats, coat & floor
                v_grad = np.linspace(0.65, 1.15, h, dtype=np.float32)[:, None, None]
                sun_w = np.clip(beam_norm * v_grad * (0.28 * sun_strength), 0.0, 0.55)
                gold_tint = np.array([112.0, 204.0, 255.0], dtype=np.float32)  # Warm golden-amber (BGR)
                screened = 255.0 - (255.0 - frame) * (1.0 - sun_w * (gold_tint / 255.0))
                # Slight warm golden boost on interior seats/fabric where sunlight lands directly
                frame = np.clip(screened + gold_tint * (sun_w * cabin_mask * 0.22), 0.0, 255.0)

                # 3) Sunlit dust motes glittering brightly inside the golden shafts
                if sun_motes:
                    mote_buf = np.zeros((h, w), dtype=np.float32)
                    for mt in sun_motes:
                        mx = int(round(mt["x0"] + mt["rx"] * math.sin(2.0 * math.pi * mt["k"] * t_norm + mt["phase"])))
                        my = int(round(mt["y0"] + mt["ry"] * math.cos(2.0 * math.pi * mt["k"] * t_norm + mt["phase"])))
                        if 0 <= mx < w and 0 <= my < h:
                            local_beam = float(beam_soft[my, mx])
                            tw = 0.4 + 0.6 * math.sin(2.0 * math.pi * mt["twinkle_k"] * t_norm + mt["phase"])
                            ma = mt["a"] * tw * min(1.0, 0.22 + local_beam * 1.1)
                            cv2.circle(mote_buf, (mx, my), max(1, int(round(mt["r"]))), float(ma), -1, cv2.LINE_AA)
                    mote_glow = cv2.GaussianBlur(mote_buf, (0, 0), 2.2)
                    m_a = np.clip(mote_buf * 0.9 + mote_glow * 0.7, 0.0, 0.92)[..., None]
                    frame = np.clip(frame + np.array([168.0, 232.0, 255.0], dtype=np.float32) * m_a, 0.0, 255.0)

            # F. Aggregated Gaussian-blurred mug steam (exact article formula)
            if steam_enabled:
                steam_buf = np.zeros((h, w), dtype=np.float32)
                for p in steam_particles:
                    age = (t_norm * p["div"] + p["phase"]) % 1.0
                    py = steam_y - age * p["speed"]
                    px = p["x0"] + p["drift"] * age + p["sway"] * math.sin(2.0 * math.pi * (age + p["phase"])) * age
                    al = p["a"] * (math.sin(math.pi * age) ** 1.5)
                    rad = max(2, int(round(p["r0"] + age * p["r_grow"])))
                    cv2.circle(steam_buf, (int(round(px)), int(round(py))), rad, float(al), -1, cv2.LINE_AA)
                steam_buf = cv2.GaussianBlur(steam_buf, (0, 0), max(4.0, w * 0.0055))
                steam_col = np.array([232.0, 244.0, 252.0], dtype=np.float32)
                a_st = np.clip(steam_buf, 0.0, 0.55)[..., None]
                frame = frame + (steam_col - frame) * a_st

            # G. Subtle warm lamp / cabin breathing glow
            for wl in warm_lights:
                mod = 0.5 + 0.5 * math.sin(2.0 * math.pi * wl["k"] * t_norm + wl["phase"])
                frame = np.clip(frame + wl["col"] * (wl["falloff"] * wl["amp"] * mod), 0.0, 255.0)

            # H. 4-frame natural blink replacement (half -> closed -> closed -> half)
            if blink_data is not None and i in blink_map:
                half_f, closed_f, rois = blink_data
                src_eye = half_f if blink_map[i] == "half" else closed_f
                for x0, y0, x1, y1 in rois:
                    frame[y0:y1, x0:x1] = src_eye[y0:y1, x0:x1]

            proc.stdin.write(np.clip(frame, 0.0, 255.0).astype(np.uint8).tobytes())

        proc.stdin.close()
        ret = proc.wait()
        if ret != 0:
            raise RuntimeError(f"ffmpeg exited with code {ret}")
    except Exception:
        try:
            proc.kill()
        except Exception:
            pass
        raise

    print(f"[done] {out_path} ({total_frames} frames @ {fps}fps, {duration:.1f}s)")
    return out_path


def run_interactive_picker(image_path: Path, base_cfg: dict[str, Any] | None = None) -> dict[str, Any] | None:
    """
    Visual OpenCV point-and-click annotator (--pick):
    - [W] Window polygon: left-click vertices, right-click or Space to close pane (supports multiple panes)
    - [S] Steam origin: left-click cup rim
    - [E] Eye blink: left-click left/right eye centers (+/- adjusts ellipse size)
    - [B] Breeze zone: left-click hair tips or hanging plants
    - [L] Cycle luminance foreground cutout (off / dark-rain<=110 / mid-rain<=165 / daylight>=85)
    - [Z] Undo last point or shape | [G] / [Enter] Save config & render | [Esc] Cancel
    """
    img = imread_unicode(image_path)
    ih, iw = img.shape[:2]
    max_disp_w, max_disp_h = 1280, 760
    scale = min(1.0, max_disp_w / float(iw), max_disp_h / float(ih))
    dw, dh = max(1, int(round(iw * scale))), max(1, int(round(ih * scale)))
    disp_base = cv2.resize(img, (dw, dh), interpolation=cv2.INTER_AREA)

    state: dict[str, Any] = {
        "mode": "W",
        "polys": [list(p) for p in (base_cfg or {}).get("glass_polygons", [])],
        "cur_poly": [],
        "steam": dict((base_cfg or {}).get("steam", {})) if (base_cfg or {}).get("steam", {}).get("enabled") else None,
        "eyes": list(((base_cfg or {}).get("blink") or {}).get("eyes", [])),
        "breeze": list((base_cfg or {}).get("breeze_zones", [])),
        "eye_ru": 0.020,
        "luma_idx": 1,  # 0=off, 1=luma_max 110, 2=luma_max 165, 3=luma_min 85
    }
    luma_modes = [
        ("OFF", None, None),
        ("DARK<=110", 110, None),
        ("MID<=165", 165, None),
        ("SKY>=85", None, 85),
    ]

    win_name = "Cinemagraph Picker  [W:Window  S:Steam  E:Eye  B:Breeze  L:Luma  Z:Undo  G/Enter:Render  Esc:Quit]"
    print(
        "\n=== Cinemagraph 交互标点器 ===\n"
        "  [W] 框窗户多边形：左键加点，右键或空格闭合当前窗格（可框多扇窗）\n"
        "  [S] 点杯口热气：左键点 1 下茶杯/咖啡杯口\n"
        "  [E] 点眨眼眼睛：左键点眼中心（按 + / - 调椭圆大小）\n"
        "  [B] 点发梢/绿萝微风：左键点需要轻拂的区域中心\n"
        "  [L] 切换亮度自动抠前景（关闭 / 暗雨窗 / 中雨窗 / 晴空窗）\n"
        "  [Z] 撤销  |  [G] 或 [Enter] 保存配置并直接导出 10s MP4  |  [Esc] 取消\n"
    )

    def redraw() -> np.ndarray:
        canvas = disp_base.copy()
        overlay = canvas.copy()
        # Completed glass polygons (cyan)
        for poly in state["polys"]:
            pts = np.array([[int(round(u * dw)), int(round(v * dh))] for u, v in poly], dtype=np.int32)
            cv2.fillPoly(overlay, [pts], (240, 196, 70))
            cv2.polylines(canvas, [pts], True, (255, 224, 110), 2, cv2.LINE_AA)
        canvas = cv2.addWeighted(canvas, 0.72, overlay, 0.28, 0)

        # In-progress polygon
        if state["cur_poly"]:
            pts = [(int(round(u * dw)), int(round(v * dh))) for u, v in state["cur_poly"]]
            for i, pt in enumerate(pts):
                cv2.circle(canvas, pt, 4, (80, 240, 255), -1, cv2.LINE_AA)
                if i > 0:
                    cv2.line(canvas, pts[i - 1], pt, (80, 240, 255), 2, cv2.LINE_AA)

        # Steam marker (green)
        if state["steam"]:
            sx = int(round(state["steam"]["u"] * dw))
            sy = int(round(state["steam"]["v"] * dh))
            cv2.circle(canvas, (sx, sy), 6, (100, 235, 130), -1, cv2.LINE_AA)
            cv2.arrowedLine(canvas, (sx, sy), (sx - int(dw * 0.02), sy - int(dh * 0.18)), (100, 235, 130), 2, cv2.LINE_AA)

        # Eyes (coral)
        for eye in state["eyes"]:
            cx, cy = int(round(eye["u"] * dw)), int(round(eye["v"] * dh))
            rx, ry = max(4, int(round(eye["ru"] * dw))), max(3, int(round(eye["rv"] * dh)))
            cv2.ellipse(canvas, (cx, cy), (rx, ry), 0, 0, 360, (90, 115, 248), 2, cv2.LINE_AA)

        # Breeze zones (lavender)
        for bz in state["breeze"]:
            cx, cy = int(round(bz["u"] * dw)), int(round(bz["v"] * dh))
            rx, ry = max(8, int(round(bz["ru"] * dw))), max(8, int(round(bz["rv"] * dh)))
            cv2.ellipse(canvas, (cx, cy), (rx, ry), 0, 0, 360, (235, 155, 215), 2, cv2.LINE_AA)

        # Minimal top HUD bar
        cv2.rectangle(canvas, (0, 0), (dw, 30), (18, 22, 32), -1)
        luma_label = luma_modes[state["luma_idx"]][0]
        hud = f"MODE:[{state['mode']}]  Windows:{len(state['polys'])}  Steam:{'Y' if state['steam'] else 'N'}  Eyes:{len(state['eyes'])}  Breeze:{len(state['breeze'])}  Luma:{luma_label}   (G/Enter=Render  Z=Undo)"
        cv2.putText(canvas, hud, (10, 20), cv2.FONT_HERSHEY_SIMPLEX, 0.50, (240, 236, 228), 1, cv2.LINE_AA)
        return canvas

    def on_mouse(event: int, x: int, y: int, _flags: int, _param: Any) -> None:
        u = round(max(0.0, min(1.0, x / float(dw))), 4)
        v = round(max(0.0, min(1.0, y / float(dh))), 4)
        if event == cv2.EVENT_LBUTTONDOWN:
            m = state["mode"]
            if m == "W":
                state["cur_poly"].append([u, v])
            elif m == "S":
                state["steam"] = {
                    "enabled": True, "u": u, "v": v, "rise_v": 0.19, "drift_u": -0.024,
                    "spread_u": 0.014, "count": 42, "period_divisor": 3, "strength": 1.05,
                }
            elif m == "E":
                ru = state["eye_ru"]
                state["eyes"].append({"u": u, "v": v, "ru": round(ru, 4), "rv": round(ru * 0.78, 4)})
            elif m == "B":
                state["breeze"].append({"u": u, "v": v, "ru": 0.048, "rv": 0.10, "amp_px": 1.7, "cycles": 1, "phase": round(len(state["breeze"]) * 1.1, 2)})
        elif event == cv2.EVENT_RBUTTONDOWN:
            if state["mode"] == "W" and len(state["cur_poly"]) >= 3:
                state["polys"].append(state["cur_poly"])
                state["cur_poly"] = []

    cv2.namedWindow(win_name, cv2.WINDOW_AUTOSIZE)
    cv2.setMouseCallback(win_name, on_mouse)

    try:
        while True:
            cv2.imshow(win_name, redraw())
            key = cv2.waitKey(30) & 0xFF
            if key == 255:
                if cv2.getWindowProperty(win_name, cv2.WND_PROP_VISIBLE) < 1:
                    return None
                continue
            if key == 27:  # Esc
                return None
            if key in (ord("w"), ord("W")):
                state["mode"] = "W"
            elif key in (ord("s"), ord("S")):
                state["mode"] = "S"
            elif key in (ord("e"), ord("E")):
                state["mode"] = "E"
            elif key in (ord("b"), ord("B")):
                state["mode"] = "B"
            elif key in (ord("l"), ord("L")):
                state["luma_idx"] = (state["luma_idx"] + 1) % len(luma_modes)
            elif key == ord(" "):
                if len(state["cur_poly"]) >= 3:
                    state["polys"].append(state["cur_poly"])
                    state["cur_poly"] = []
            elif key in (ord("+"), ord("=")):
                state["eye_ru"] = min(0.06, state["eye_ru"] + 0.004)
            elif key in (ord("-"), ord("_")):
                state["eye_ru"] = max(0.008, state["eye_ru"] - 0.004)
            elif key in (ord("z"), ord("Z")):
                if state["cur_poly"]:
                    state["cur_poly"].pop()
                elif state["mode"] == "W" and state["polys"]:
                    state["polys"].pop()
                elif state["mode"] == "S":
                    state["steam"] = None
                elif state["mode"] == "E" and state["eyes"]:
                    state["eyes"].pop()
                elif state["mode"] == "B" and state["breeze"]:
                    state["breeze"].pop()
            elif key in (13, 10, ord("g"), ord("G")):  # Enter or G
                if len(state["cur_poly"]) >= 3:
                    state["polys"].append(state["cur_poly"])
                    state["cur_poly"] = []
                break
    finally:
        cv2.destroyAllWindows()

    _, luma_max, luma_min = luma_modes[state["luma_idx"]]
    is_day = luma_min is not None
    cfg: dict[str, Any] = {
        "image": str(image_path),
        "seed": 202612,
        "glass_polygons": state["polys"],
        "mask_feather": 1.2,
        "window_bloom": {"strength": 0.28 if is_day else 0.36, "sigma": 1.7},
        "rain": {"enabled": not is_day, "slant": -0.14, "strength": 1.08},
        "droplets": {"enabled": not is_day, "static_count": 70, "sliding_count": 16},
        "bokeh": {"enabled": not is_day, "count": 12, "drift_cycles": 0, "strength": 0.55},
        "clouds": {"enabled": is_day, "count": 9},
        "sunbeams": {"enabled": is_day, "strength": 1.1, "motes_count": 42},
        "steam": state["steam"] or {"enabled": False},
        "breeze_zones": state["breeze"],
        "blink": {"enabled": bool(state["eyes"]), "eyes": state["eyes"]},
    }
    if luma_max is not None:
        cfg["luma_max"] = luma_max
    if luma_min is not None:
        cfg["luma_min"] = luma_min
    return cfg


def load_preset(preset_name: str, presets_file: Path) -> dict[str, Any]:
    data = json.loads(presets_file.read_text(encoding="utf-8"))
    if preset_name not in data:
        available = ", ".join(sorted(data.keys()))
        raise KeyError(f"Unknown preset '{preset_name}'. Available: {available}")
    return data[preset_name]


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Code-composited 10s seamless Cinemagraph MP4 generator (OpenCV + ffmpeg)."
    )
    parser.add_argument("--preset", help="Preset name from cinemagraph_presets.json (e.g. room, train, whale, author_room)")
    parser.add_argument("--image", help="Path to any static input image (overrides preset image)")
    parser.add_argument("--config", help="Path to a custom JSON config file")
    parser.add_argument("--out", help="Output MP4 path (default: .antigravity_docs/scratch/<stem>_cinemagraph.mp4)")
    parser.add_argument("--duration", type=float, default=10.0, help="Loop duration in seconds (default: 10.0)")
    parser.add_argument("--fps", type=int, default=30, help="Frame rate (default: 30)")
    parser.add_argument("--max-width", type=int, default=1920, help="Max output width (default: 1920)")
    parser.add_argument("--crf", type=int, default=17, help="H.264 CRF quality, lower=better (default: 17)")
    parser.add_argument("--luma-max", type=int, help="Override automatic dark-glass luminance cutout threshold (e.g. 90)")
    parser.add_argument("--pick", action="store_true", help="Open interactive mouse picker to draw windows, steam, eyes, and breeze zones")
    parser.add_argument("--preview-only", action="store_true", help="Only export *_mask_preview.jpg for alignment inspection")
    parser.add_argument("--list-presets", action="store_true", help="List built-in presets and exit")
    args = parser.parse_args()

    if args.list_presets:
        data = json.loads(DEFAULT_PRESETS.read_text(encoding="utf-8"))
        for k, v in data.items():
            print(f"  {k:<14} -> {v.get('image', '(custom)')} | {v.get('desc', '')}")
        return 0

    cfg: dict[str, Any] = {}
    if args.config:
        cfg = json.loads(Path(args.config).read_text(encoding="utf-8"))
    elif args.preset:
        cfg = load_preset(args.preset, DEFAULT_PRESETS)
    elif args.image:
        # Sensible ad-hoc rainy-window defaults for any arbitrary image
        cfg = {
            "luma_max": 105,
            "mask_feather": 1.4,
            "window_bloom": {"strength": 0.25, "sigma": 1.6},
            "rain": {"enabled": True, "slant": -0.14, "strength": 1.0},
            "droplets": {"enabled": True, "static_count": 65, "sliding_count": 16},
            "bokeh": {"enabled": True, "count": 16, "drift_cycles": 0, "strength": 0.7},
        }
    else:
        parser.print_help()
        return 1

    if args.luma_max is not None:
        cfg["luma_max"] = args.luma_max

    img_raw = args.image or cfg.get("image")
    if not img_raw:
        raise ValueError("Please specify --image or choose a preset with a default image.")
    image_path = Path(img_raw)
    if not image_path.is_absolute():
        image_path = (ROOT_DIR / image_path).resolve()

    if args.pick:
        picked = run_interactive_picker(image_path, cfg if (args.preset or args.config) else None)
        if picked is None:
            print("[cancel] Picker closed without rendering.")
            return 0
        cfg = picked
        saved_cfg = ROOT_DIR / ".antigravity_docs" / "scratch" / f"{image_path.stem}_cinemagraph.json"
        saved_cfg.parent.mkdir(parents=True, exist_ok=True)
        saved_cfg.write_text(json.dumps(cfg, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"[config] Saved picked config -> {saved_cfg}")

    if args.out:
        out_path = Path(args.out)
        if not out_path.is_absolute():
            out_path = (ROOT_DIR / out_path).resolve()
    else:
        tag = args.preset or image_path.stem
        out_path = ROOT_DIR / ".antigravity_docs" / "scratch" / f"{tag}_cinemagraph.mp4"

    render_cinemagraph(
        image_path=image_path,
        out_path=out_path,
        cfg=cfg,
        duration=args.duration,
        fps=args.fps,
        max_width=args.max_width,
        crf=args.crf,
        preview_only=args.preview_only,
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
