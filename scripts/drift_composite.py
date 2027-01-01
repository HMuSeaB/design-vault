#!/usr/bin/env python3
"""
AI Image Edit Drift Detector & Feathered Regional Compositor
Faithful to @shironagasu_ai's "ドリフト検証と部分合成" workflow:
- Keeps base.png strictly immutable (always compare multi-round edits against original base.png).
- Measures max-channel RGB pixel diff (> threshold, default 10) globally and outside ROI(s).
- If outside-ROI drift < max_outside_pct (default 1.0%), accepts edit as-is; otherwise composites
  only the rounded-rect + Gaussian-feathered ROI(s) from edit onto base.
- Re-verifies final output against base and prints a mandatory numeric audit report.
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


def parse_roi(raw: str, width: int, height: int) -> tuple[int, int, int, int]:
    """Parse 'x0,y0,x1,y1' as normalized [0..1] ratios or absolute pixels."""
    parts = [p.strip() for p in raw.split(",")]
    if len(parts) != 4:
        raise ValueError(f"ROI must have 4 comma-separated numbers (x0,y0,x1,y1), got: {raw!r}")
    vals = [float(p) for p in parts]
    if all(0.0 <= v <= 1.0 for v in vals):
        x0 = int(round(vals[0] * width))
        y0 = int(round(vals[1] * height))
        x1 = int(round(vals[2] * width))
        y1 = int(round(vals[3] * height))
    else:
        x0, y0, x1, y1 = (int(round(v)) for v in vals)

    x0 = max(0, min(width, x0))
    x1 = max(0, min(width, x1))
    y0 = max(0, min(height, y0))
    y1 = max(0, min(height, y1))
    if x0 >= x1 or y0 >= y1:
        raise ValueError(f"Invalid empty/inverted ROI {raw!r} -> ({x0}, {y0}, {x1}, {y1})")
    return (x0, y0, x1, y1)


def build_roi_and_mask(
    width: int,
    height: int,
    rois: list[tuple[int, int, int, int]],
    radius: int,
    blur: float,
) -> tuple[np.ndarray, Image.Image, np.ndarray]:
    """Return hard ROI boolean array, feathered L-mode PIL mask, and mask support boolean array."""
    hard_img = Image.new("L", (width, height), 0)
    hard_draw = ImageDraw.Draw(hard_img)
    for x0, y0, x1, y1 in rois:
        hard_draw.rectangle([x0, y0, x1, y1], fill=255)
    roi_bool = np.asarray(hard_img, dtype=np.uint8) > 0

    mask = Image.new("L", (width, height), 0)
    mask_draw = ImageDraw.Draw(mask)
    for x0, y0, x1, y1 in rois:
        r = max(0, min(radius, (x1 - x0) // 2, (y1 - y0) // 2))
        mask_draw.rounded_rectangle([x0, y0, x1, y1], radius=r, fill=255)
    if blur > 0:
        mask = mask.filter(ImageFilter.GaussianBlur(radius=blur))
    mask_support = np.asarray(mask, dtype=np.uint8) > 0
    return roi_bool, mask, mask_support


def measure_drift(
    base_arr: np.ndarray,
    cand_arr: np.ndarray,
    threshold: int,
    roi_bool: np.ndarray | None,
    mask_support: np.ndarray | None = None,
) -> dict[str, Any]:
    diff = np.abs(base_arr.astype(np.int16) - cand_arr.astype(np.int16)).max(axis=2)
    changed = diff > threshold
    total_px = int(changed.size)
    changed_px = int(changed.sum())
    result: dict[str, Any] = {
        "changed_px": changed_px,
        "changed_pct": round(changed_px * 100.0 / total_px, 4),
        "max_rgb_diff": int(diff.max()) if total_px else 0,
    }
    if roi_bool is not None:
        outside_changed = changed & (~roi_bool)
        inside_changed = changed & roi_bool
        roi_px = int(roi_bool.sum())
        outside_px = int(outside_changed.sum())
        result["outside_roi_changed_px"] = outside_px
        result["outside_roi_changed_pct"] = round(outside_px * 100.0 / total_px, 4)
        result["inside_roi_changed_pct"] = round(
            (int(inside_changed.sum()) * 100.0 / roi_px) if roi_px else 0.0, 4
        )
    if mask_support is not None:
        outside_mask_px = int((changed & (~mask_support)).sum())
        result["outside_mask_changed_px"] = outside_mask_px
        result["outside_mask_changed_pct"] = round(outside_mask_px * 100.0 / total_px, 4)
    return result


def save_diff_map(
    base_img: Image.Image,
    edit_arr: np.ndarray,
    base_arr: np.ndarray,
    threshold: int,
    rois: list[tuple[int, int, int, int]],
    roi_bool: np.ndarray | None,
    out_path: Path,
) -> None:
    """Save visual diagnostic overlay: red = drift outside ROI, green = change inside ROI."""
    diff = np.abs(base_arr.astype(np.int16) - edit_arr.astype(np.int16)).max(axis=2)
    changed = diff > threshold
    vis = (base_arr.astype(np.float32) * 0.45).astype(np.uint8)
    if roi_bool is not None:
        drift = changed & (~roi_bool)
        intended = changed & roi_bool
        vis[drift] = np.clip(vis[drift].astype(np.int16) + np.array([185, 20, 20]), 0, 255).astype(np.uint8)
        vis[intended] = np.clip(vis[intended].astype(np.int16) + np.array([20, 175, 70]), 0, 255).astype(np.uint8)
    else:
        vis[changed] = np.clip(vis[changed].astype(np.int16) + np.array([185, 60, 20]), 0, 255).astype(np.uint8)

    diag = Image.fromarray(vis, mode="RGB")
    draw = ImageDraw.Draw(diag)
    for x0, y0, x1, y1 in rois:
        draw.rectangle([x0, y0, x1, y1], outline=(255, 215, 64), width=2)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    diag.save(out_path)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        description="Verify AI image-edit pixel drift against immutable base.png and composite feathered ROI if needed."
    )
    parser.add_argument("--base", required=True, type=Path, help="Original immutable base image (never overwritten)")
    parser.add_argument("--edit", required=True, type=Path, help="AI-edited candidate image")
    parser.add_argument("--out", type=Path, help="Output final image path (required unless --check-only)")
    parser.add_argument(
        "--roi",
        action="append",
        default=[],
        help="Target edit box 'x0,y0,x1,y1' (normalized 0..1 or pixels; repeatable for multiple regions)",
    )
    parser.add_argument("--threshold", type=int, default=10, help="RGB max-channel diff threshold (default: 10)")
    parser.add_argument(
        "--max-outside-pct",
        type=float,
        default=1.0,
        help="Auto-composite if outside-ROI drift >= this %% of total pixels (default: 1.0)",
    )
    parser.add_argument("--radius", type=int, default=24, help="Rounded-rect corner radius in px (default: 24)")
    parser.add_argument("--blur", type=float, default=6.0, help="Gaussian blur feather radius in px (default: 6.0)")
    parser.add_argument("--note", default="", help="Short description of the edit for the audit report")
    parser.add_argument("--diff-map", type=Path, help="Optional diagnostic diff overlay image output path")
    parser.add_argument("--force-composite", action="store_true", help="Always composite ROI onto base even if drift < threshold")
    parser.add_argument("--check-only", action="store_true", help="Only measure drift; do not write output image")
    parser.add_argument("--json", action="store_true", help="Output structured JSON report")
    args = parser.parse_args(argv)

    base_path = args.base.resolve()
    edit_path = args.edit.resolve()
    if not base_path.is_file():
        print(f"Error: base image not found: {base_path}", file=sys.stderr)
        return 2
    if not edit_path.is_file():
        print(f"Error: edit image not found: {edit_path}", file=sys.stderr)
        return 2

    if not args.check_only:
        if args.out is None:
            print("Error: --out is required unless --check-only is set", file=sys.stderr)
            return 2
        if args.out.resolve() == base_path:
            print("Error: refusing to overwrite immutable --base image; choose a distinct --out path", file=sys.stderr)
            return 2

    with Image.open(base_path) as im_b:
        base_img = im_b.convert("RGB")
    with Image.open(edit_path) as im_e:
        raw_edit_size = im_e.size
        edit_img = im_e.convert("RGB")

    resized = edit_img.size != base_img.size
    if resized:
        edit_img = edit_img.resize(base_img.size, Image.Resampling.LANCZOS)

    w, h = base_img.size
    try:
        rois = [parse_roi(r, w, h) for r in args.roi]
    except ValueError as exc:
        print(f"Error: {exc}", file=sys.stderr)
        return 2

    roi_bool: np.ndarray | None = None
    mask: Image.Image | None = None
    mask_support: np.ndarray | None = None
    if rois:
        roi_bool, mask, mask_support = build_roi_and_mask(w, h, rois, args.radius, args.blur)

    base_arr = np.asarray(base_img, dtype=np.uint8)
    edit_arr = np.asarray(edit_img, dtype=np.uint8)
    raw_metrics = measure_drift(base_arr, edit_arr, args.threshold, roi_bool, mask_support)

    if args.diff_map:
        save_diff_map(base_img, edit_arr, base_arr, args.threshold, rois, roi_bool, args.diff_map)

    outside_pct = raw_metrics.get("outside_roi_changed_pct", raw_metrics["changed_pct"])
    needs_composite = bool(rois) and (args.force_composite or outside_pct >= args.max_outside_pct)

    composited = False
    final_metrics: dict[str, Any] | None = None
    out_str = ""

    if not args.check_only and args.out is not None:
        if needs_composite and mask is not None:
            final_img = Image.composite(edit_img, base_img, mask)
            composited = True
        else:
            final_img = edit_img
        args.out.parent.mkdir(parents=True, exist_ok=True)
        final_img.save(args.out)
        out_str = str(args.out)
        final_arr = np.asarray(final_img, dtype=np.uint8)
        final_metrics = measure_drift(base_arr, final_arr, args.threshold, roi_bool, mask_support)

    report = {
        "note": args.note or "(unspecified)",
        "base": str(base_path),
        "edit": str(edit_path),
        "size": [w, h],
        "edit_resized_from": list(raw_edit_size) if resized else None,
        "threshold": args.threshold,
        "max_outside_pct": args.max_outside_pct,
        "rois_px": [list(r) for r in rois],
        "raw_edit": raw_metrics,
        "composited": composited,
        "final": final_metrics,
        "output": out_str or None,
        "diff_map": str(args.diff_map) if args.diff_map else None,
    }

    if args.json:
        print(json.dumps(report, ensure_ascii=False, indent=2))
    else:
        raw_out_info = (
            f"（ROI外 {raw_metrics['outside_roi_changed_pct']:.2f}% / {raw_metrics['outside_roi_changed_px']}px）"
            if rois
            else "（未指定 ROI）"
        )
        print(
            f"- 编辑内容：{report['note']} ／ AI 改图原版差分：{raw_metrics['changed_pct']:.2f}%{raw_out_info} ／ 合成：{'有' if composited else '无'}"
        )
        if final_metrics is not None:
            fin_out_info = (
                f"（ROI外 {final_metrics['outside_roi_changed_px']}px，羽化蒙版外 {final_metrics['outside_mask_changed_px']}px）"
                if rois
                else ""
            )
            print(f"- 最终版差分：{final_metrics['changed_pct']:.2f}%{fin_out_info}")
            print(f"- 最终文件：{out_str}")
        elif args.check_only:
            print("- 模式：check-only（未写入输出文件）")
        if resized:
            print(f"- 提示：edit 原尺寸 {raw_edit_size[0]}x{raw_edit_size[1]} 已重采样对齐至 base {w}x{h}")
        if args.diff_map:
            print(f"- 差分诊断图：{args.diff_map}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
