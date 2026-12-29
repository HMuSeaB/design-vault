#!/usr/bin/env python3
"""
Optical & Motion Video Deconstructor (逐帧光学、虚实对焦、镜头微旋与光比量化拆解工具)
Analyzes reference cinema / Live 2.5D / Web 3D videos across 5 dimensions:
  1. Shot segmentation (hard/soft scene cuts & shot durations)
  2. Focus / DoF dynamics (Laplacian sharpness timeline, rack-focus ratio, center-vs-edge DoF)
  3. Camera & local kinematics (affine pan/zoom/camera-roll deg/s + optical-flow curl vorticity for spinning objects like umbrellas)
  4. Natural LookDev exposure & colour tokens (Dark% / Mid% / Highlight%, P95/P10 contrast, 4-stop perceptual hex ramp)
  5. Visual X-Ray diagnostic strip (Keyframe | Motion X-Ray | Focus Sharpness Map & Flow Vorticity)

Usage:
  python scripts/analyze_optical_video.py <video_or_dir> [--out-dir .antigravity_docs/guides/living-scene-refs/xray]
"""

from __future__ import annotations

import argparse
import json
import math
from pathlib import Path

import cv2
import numpy as np


def bgr_to_hex(bgr: np.ndarray) -> str:
    b, g, r = [int(np.clip(round(float(v)), 0, 255)) for v in bgr]
    return f"#{r:02X}{g:02X}{b:02X}"


def analyze_single_video(video_path: Path, out_dir: Path) -> dict:
    cap = cv2.VideoCapture(str(video_path))
    if not cap.isOpened():
        raise RuntimeError(f"Cannot open video: {video_path}")

    fps = float(cap.get(cv2.CAP_PROP_FPS) or 30.0)
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT) or 0)
    orig_w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH) or 0)
    orig_h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT) or 0)
    duration_s = total_frames / max(1.0, fps)

    # Sample at ~6 fps (max 150 sampled frames) for fast, accurate temporal curves
    step = max(1, int(round(fps / 6.0)))
    if total_frames // step > 150:
        step = max(1, total_frames // 150)

    aw = 384
    ah = max(64, int(round(orig_h * (aw / max(1, orig_w)))))

    sharpness_series: list[float] = []
    center_edge_dof_ratios: list[float] = []
    roll_deg_per_sec: list[float] = []
    zoom_pct_per_sec: list[float] = []
    pan_speed_series: list[float] = []
    vorticity_peaks: list[float] = []
    cut_times: list[float] = []
    hist_diffs: list[float] = []

    prev_gray: np.ndarray | None = None
    prev_hist: np.ndarray | None = None
    mid_bgr: np.ndarray | None = None
    peak_motion_pair: tuple[np.ndarray, np.ndarray, float] | None = None
    max_motion_score = -1.0

    idx = 0
    sampled = 0
    dt = step / max(1.0, fps)

    while True:
        cap.set(cv2.CAP_PROP_POS_FRAMES, idx)
        ok, frame = cap.read()
        if not ok or frame is None:
            break

        small = cv2.resize(frame, (aw, ah), interpolation=cv2.INTER_AREA)
        gray = cv2.cvtColor(small, cv2.COLOR_BGR2GRAY)
        gray_f = gray.astype(np.float32)

        # 1. Scene-cut detection via HSV histogram correlation jump
        hsv = cv2.cvtColor(small, cv2.COLOR_BGR2HSV)
        hist = cv2.calcHist([hsv], [0, 1], None, [24, 16], [0, 180, 0, 256])
        cv2.normalize(hist, hist)
        is_cut = False
        if prev_hist is not None:
            h_dist = float(cv2.compareHist(prev_hist, hist, cv2.HISTCMP_BHATTACHARYYA))
            hist_diffs.append(h_dist)
            if h_dist > 0.42:
                cut_times.append(round(idx / max(1.0, fps), 2))
                is_cut = True
        prev_hist = hist

        # 2. Optical sharpness & Center-vs-Peripheral DoF ratio (Laplacian energy)
        lap = cv2.Laplacian(gray_f, cv2.CV_32F, ksize=3)
        lap_abs = np.abs(lap)
        sharp_val = float(np.percentile(lap_abs, 92))
        sharpness_series.append(sharp_val)

        cy0, cy1 = int(ah * 0.25), int(ah * 0.75)
        cx0, cx1 = int(aw * 0.25), int(aw * 0.75)
        c_sharp = float(np.mean(lap_abs[cy0:cy1, cx0:cx1]))
        border_mask = np.ones_like(lap_abs, dtype=bool)
        border_mask[cy0:cy1, cx0:cx1] = False
        e_sharp = float(np.mean(lap_abs[border_mask]))
        center_edge_dof_ratios.append(c_sharp / max(0.5, e_sharp))

        # 3. Dense Optical Flow -> Camera Roll, Zoom, Pan & Local Rotational Vorticity (e.g. spinning umbrella!)
        if prev_gray is not None and not is_cut:
            flow = cv2.calcOpticalFlowFarneback(
                prev_gray, gray, None, 0.5, 2, 15, 2, 5, 1.1, 0
            )
            fx = flow[..., 0]
            fy = flow[..., 1]

            # Fit global similarity transform (pan + zoom + camera roll) on grid points
            gy, gx = np.mgrid[16:ah - 16:12, 16:aw - 16:12]
            p0 = np.stack([gx.ravel(), gy.ravel()], axis=-1).astype(np.float32)
            p1 = p0 + np.stack([fx[16:ah - 16:12, 16:aw - 16:12].ravel(), fy[16:ah - 16:12, 16:aw - 16:12].ravel()], axis=-1).astype(np.float32)
            M, _ = cv2.estimateAffinePartial2D(p0, p1, method=cv2.RANSAC, ransacReprojThreshold=3.0)
            if M is not None:
                cos_s = float(M[0, 0])
                sin_s = float(M[1, 0])
                scale = math.hypot(cos_s, sin_s)
                angle_deg = math.degrees(math.atan2(sin_s, max(1e-6, cos_s)))
                roll_deg_per_sec.append(abs(angle_deg) / dt)
                zoom_pct_per_sec.append(abs(scale - 1.0) * 100.0 / dt)
                pan_norm = math.hypot(float(M[0, 2]) / aw, float(M[1, 2]) / ah) * 100.0 / dt
                pan_speed_series.append(pan_norm)

            # Local rotational vorticity: curl(F) = d(fy)/dx - d(fx)/dy (detects spinning umbrella, swirling water/petals)
            dfy_dx = cv2.Sobel(fy, cv2.CV_32F, 1, 0, ksize=3) / 8.0
            dfx_dy = cv2.Sobel(fx, cv2.CV_32F, 0, 1, ksize=3) / 8.0
            curl = np.abs(dfy_dx - dfx_dy)
            vorticity_peaks.append(float(np.percentile(curl, 98.5)))

            m_score = float(np.mean(np.hypot(fx, fy)))
            if m_score > max_motion_score:
                max_motion_score = m_score
                peak_motion_pair = (prev_small.copy(), small.copy(), float(np.max(curl)))

        prev_gray = gray
        prev_small = small
        if sampled == max(1, (total_frames // step) // 2) or mid_bgr is None:
            mid_bgr = small.copy()

        sampled += 1
        idx += step
        if idx >= total_frames:
            break

    cap.release()
    if mid_bgr is None:
        raise RuntimeError(f"No readable frames in {video_path}")

    # 4. Exposure & Perceptual 4-Stop Colour Ramp on representative mid-frame
    luma = (
        0.114 * mid_bgr[..., 0].astype(np.float32)
        + 0.587 * mid_bgr[..., 1].astype(np.float32)
        + 0.299 * mid_bgr[..., 2].astype(np.float32)
    ) / 255.0
    dark_pct = round(float(np.mean(luma < 0.20) * 100.0), 1)
    mid_pct = round(float(np.mean((luma >= 0.20) & (luma <= 0.72)) * 100.0), 1)
    high_pct = round(float(np.mean(luma > 0.72) * 100.0), 1)
    p10, p50, p95 = [round(float(np.percentile(luma, q)), 3) for q in (10, 50, 95)]

    flat_bgr = mid_bgr.reshape(-1, 3).astype(np.float32)
    flat_luma = luma.ravel()
    ramp_hex = []
    for q_lo, q_hi in [(4.0, 22.0), (38.0, 58.0), (76.0, 90.0), (96.5, 99.8)]:
        v_lo = float(np.percentile(flat_luma, q_lo))
        v_hi = float(np.percentile(flat_luma, q_hi))
        mask = (flat_luma >= v_lo) & (flat_luma <= v_hi + 1e-5)
        med = np.median(flat_bgr[mask], axis=0) if np.any(mask) else flat_bgr[int(np.argmax(flat_luma))]
        ramp_hex.append(bgr_to_hex(med))

    # 5. Save X-Ray visual diagnostic strip (Representative Frame | Motion X-Ray | Sharpness Focus Heatmap)
    out_dir.mkdir(parents=True, exist_ok=True)
    if peak_motion_pair is not None:
        fa, fb, _ = peak_motion_pair
        xray_diff = cv2.convertScaleAbs(cv2.absdiff(fa, fb), alpha=3.8)
    else:
        xray_diff = np.zeros_like(mid_bgr)

    mid_gray = cv2.cvtColor(mid_bgr, cv2.COLOR_BGR2GRAY).astype(np.float32)
    focus_energy = np.abs(cv2.Laplacian(mid_gray, cv2.CV_32F, ksize=3))
    focus_norm = np.clip(focus_energy / max(8.0, float(np.percentile(focus_energy, 98))), 0.0, 1.0)
    focus_heat = cv2.applyColorMap((focus_norm * 255.0).astype(np.uint8), cv2.COLORMAP_TURBO)

    panel_h = 216
    panel_w = max(120, int(round(panel_h * (aw / max(1, ah)))))
    strip = np.hstack([
        cv2.resize(mid_bgr, (panel_w, panel_h)),
        cv2.resize(xray_diff, (panel_w, panel_h)),
        cv2.resize(focus_heat, (panel_w, panel_h)),
    ])
    xray_file = out_dir / f"{video_path.stem}_xray.jpg"
    cv2.imwrite(str(xray_file), strip, [int(cv2.IMWRITE_JPEG_QUALITY), 88])

    s_arr = np.array(sharpness_series, dtype=np.float32)
    rack_focus_ratio = round(float(np.percentile(s_arr, 95) / max(0.5, float(np.percentile(s_arr, 5)))), 2) if len(s_arr) > 2 else 1.0

    return {
        "name": video_path.stem,
        "resolution": f"{orig_w}x{orig_h}",
        "fps": round(fps, 1),
        "duration_s": round(duration_s, 2),
        "shots": len(cut_times) + 1,
        "cut_timestamps_s": cut_times,
        "focus": {
            "rack_focus_ratio_p95_p05": rack_focus_ratio,
            "has_rack_focus_shift": bool(rack_focus_ratio >= 1.45),
            "center_vs_edge_dof": round(float(np.median(center_edge_dof_ratios)), 2) if center_edge_dof_ratios else 1.0,
        },
        "kinematics": {
            "camera_roll_deg_s_p90": round(float(np.percentile(roll_deg_per_sec, 90)), 2) if roll_deg_per_sec else 0.0,
            "camera_zoom_pct_s_p90": round(float(np.percentile(zoom_pct_per_sec, 90)), 2) if zoom_pct_per_sec else 0.0,
            "camera_pan_pct_s_p90": round(float(np.percentile(pan_speed_series, 90)), 2) if pan_speed_series else 0.0,
            "local_spin_vorticity_p90": round(float(np.percentile(vorticity_peaks, 90)), 3) if vorticity_peaks else 0.0,
            "local_spin_vorticity_max": round(float(np.max(vorticity_peaks)), 3) if vorticity_peaks else 0.0,
        },
        "lookdev_exposure": {
            "dark_shadow_pct": dark_pct,
            "midtone_pct": mid_pct,
            "highlight_accent_pct": high_pct,
            "luma_p10_p50_p95": [p10, p50, p95],
            "four_stop_ramp_hex": ramp_hex,
        },
        "xray_strip": str(xray_file.as_posix()),
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Analyze optical, focus, rotation, and LookDev metrics from videos.")
    parser.add_argument("target", help="Path to a .mp4 video or directory of .mp4 videos")
    parser.add_argument("--out-dir", default=".antigravity_docs/guides/living-scene-refs/xray", help="Output directory for X-Ray strips & JSON")
    args = parser.parse_args()

    target = Path(args.target)
    out_dir = Path(args.out_dir)
    videos = sorted(target.glob("*.mp4")) if target.is_dir() else [target]
    results = [analyze_single_video(vp, out_dir) for vp in videos]

    report_json = out_dir / "optical_metrics.json"
    report_json.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")
    for r in results:
        fk = r["focus"]
        km = r["kinematics"]
        ld = r["lookdev_exposure"]
        print(
            f"[{r['name']}] {r['resolution']} {r['duration_s']}s | shots={r['shots']} | "
            f"rackFocus={fk['rack_focus_ratio_p95_p05']}x dofC/E={fk['center_vs_edge_dof']} | "
            f"roll={km['camera_roll_deg_s_p90']}deg/s zoom={km['camera_zoom_pct_s_p90']}%/s spinMax={km['local_spin_vorticity_max']} | "
            f"dark={ld['dark_shadow_pct']}% high={ld['highlight_accent_pct']}% ramp={ld['four_stop_ramp_hex']}"
        )


if __name__ == "__main__":
    main()
