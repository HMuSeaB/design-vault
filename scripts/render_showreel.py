#!/usr/bin/env python3
"""
Design Vault 2026 Showreel — Automated 1080p60 Capture & Film Assembler.

Zero extra downloads: reuses local Chromium 149 (ANGLE D3D11 WebGL2),
Python Playwright, numpy (procedural cinematic soundscape + foley),
and FFmpeg 8.0 to produce a polished 1920x1080 @ 60fps MP4 showreel.

Usage:
  py -3.12 scripts/render_showreel.py
  py -3.12 scripts/render_showreel.py --only shot04e_north
  py -3.12 scripts/render_showreel.py --assemble-only
  py -3.12 scripts/render_showreel.py --assemble-only --bgm "path/to/track.mp3"
"""

from __future__ import annotations

import argparse
import base64
import functools
import http.server
import json
import math
import os
import shutil
import socketserver
import subprocess
import sys
import threading
import time
import wave
from dataclasses import dataclass
from pathlib import Path
from typing import Callable, Optional

import numpy as np
from playwright.sync_api import Page, sync_playwright

# ---------------------------------------------------------------------------
# Paths & Constants
# ---------------------------------------------------------------------------

REPO_ROOT = Path(__file__).resolve().parent.parent
OUT_ROOT = REPO_ROOT / ".antigravity_docs" / "scratch" / "showreel"
CLIPS_DIR = OUT_ROOT / "clips"
FRAMES_DIR = OUT_ROOT / "frames"
BADGES_DIR = OUT_ROOT / "badges"
QA_DIR = OUT_ROOT / "qa_frames"
FINAL_MP4 = OUT_ROOT / "design-vault-2026-showreel.mp4"

WIDTH = 1920
HEIGHT = 1080
FPS = 60

CHROMIUM_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]

NO_WINDOW = subprocess.CREATE_NO_WINDOW if sys.platform == "win32" else 0


def find_chromium() -> str:
    for env_key in ("SHOWREEL_CHROME", "PLAYWRIGHT_CHROME"):
        env_path = os.environ.get(env_key)
        if env_path and Path(env_path).is_file():
            return env_path
    pw_root = Path.home() / "AppData" / "Local" / "ms-playwright"
    if pw_root.is_dir():
        for exe in sorted(pw_root.glob("chromium-*/chrome-win64/chrome.exe"), reverse=True):
            if exe.is_file():
                return str(exe)
    for p in CHROMIUM_CANDIDATES:
        if Path(p).is_file():
            return p
    raise FileNotFoundError("No Chromium/Chrome/Edge executable found.")


def run_ffmpeg(args: list[str], label: str = "ffmpeg") -> None:
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *args]
    res = subprocess.run(
        cmd,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        creationflags=NO_WINDOW,
    )
    if res.returncode != 0:
        raise RuntimeError(f"[{label}] ffmpeg failed:\n{res.stderr}")


def probe_duration(path: Path) -> float:
    res = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "default=noprint_wrappers=1:nokey=1",
            str(path),
        ],
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        creationflags=NO_WINDOW,
    )
    if res.returncode != 0:
        return 0.0
    try:
        return float(res.stdout.strip())
    except ValueError:
        return 0.0


# ---------------------------------------------------------------------------
# Local Static Server (Zero External Deps)
# ---------------------------------------------------------------------------

class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format: str, *args) -> None:  # noqa: A002
        pass


class ThreadedServer(socketserver.ThreadingMixIn, http.server.HTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def start_static_server(root: Path) -> tuple[ThreadedServer, str]:
    handler = functools.partial(QuietHandler, directory=str(root))
    srv = ThreadedServer(("127.0.0.1", 0), handler)
    port = srv.server_address[1]
    t = threading.Thread(target=srv.serve_forever, daemon=True)
    t.start()
    return srv, f"http://127.0.0.1:{port}"


# ---------------------------------------------------------------------------
# Cinema Cursor Overlay & Smooth Pointer Choreography
# ---------------------------------------------------------------------------

CURSOR_OVERLAY_JS = r"""
() => {
  if (document.getElementById('__sr_cursor')) return;
  const style = document.createElement('style');
  style.id = '__sr_cursor_style';
  style.textContent = `
    #__sr_cursor {
      position: fixed;
      left: 0; top: 0;
      width: 28px; height: 28px;
      margin: -14px 0 0 -14px;
      border-radius: 50%;
      border: 1.8px solid rgba(255, 252, 240, 0.92);
      background: rgba(16, 15, 15, 0.24);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.28), inset 0 0 0 1px rgba(16, 15, 15, 0.35);
      pointer-events: none;
      z-index: 2147483647;
      transform: translate3d(-100px, -100px, 0) scale(1);
      transition: transform 0.12s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.25s ease, background 0.15s ease;
      opacity: 0;
      backdrop-filter: blur(2px);
    }
    #__sr_cursor::after {
      content: '';
      position: absolute;
      left: 50%; top: 50%;
      width: 5px; height: 5px;
      margin: -2.5px 0 0 -2.5px;
      border-radius: 50%;
      background: #FFFCF0;
      box-shadow: 0 0 4px rgba(0,0,0,0.45);
    }
    #__sr_cursor.is-visible { opacity: 1; }
    #__sr_cursor.is-down {
      background: rgba(232, 106, 88, 0.42);
      border-color: #FFFCF0;
    }
    #__sr_ripple {
      position: fixed;
      left: 0; top: 0;
      width: 46px; height: 46px;
      margin: -23px 0 0 -23px;
      border-radius: 50%;
      border: 1.5px solid rgba(232, 106, 88, 0.85);
      pointer-events: none;
      z-index: 2147483646;
      opacity: 0;
      transform: translate3d(-100px, -100px, 0) scale(0.35);
    }
  `;
  document.documentElement.appendChild(style);
  const el = document.createElement('div');
  el.id = '__sr_cursor';
  const rp = document.createElement('div');
  rp.id = '__sr_ripple';
  document.documentElement.appendChild(el);
  document.documentElement.appendChild(rp);

  window.__srCursor = {
    x: -100, y: -100, down: false,
    set(x, y, visible = true) {
      this.x = x; this.y = y;
      el.classList.toggle('is-visible', visible);
      const sc = this.down ? 0.78 : 1;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc})`;
    },
    setDown(isDown) {
      this.down = isDown;
      el.classList.toggle('is-down', isDown);
      const sc = isDown ? 0.78 : 1;
      el.style.transform = `translate3d(${this.x.toFixed(1)}px, ${this.y.toFixed(1)}px, 0) scale(${sc})`;
      if (isDown) {
        rp.style.transition = 'none';
        rp.style.opacity = '0.9';
        rp.style.transform = `translate3d(${this.x.toFixed(1)}px, ${this.y.toFixed(1)}px, 0) scale(0.35)`;
        void rp.offsetWidth;
        rp.style.transition = 'transform 0.42s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.42s ease';
        rp.style.opacity = '0';
        rp.style.transform = `translate3d(${this.x.toFixed(1)}px, ${this.y.toFixed(1)}px, 0) scale(1.35)`;
      }
    },
    hide() {
      el.classList.remove('is-visible');
    }
  };
}
"""


def pump_wait(page: Page, seconds: float) -> None:
    """Non-blocking Playwright wait that continuously pumps CDP screencastFrame callbacks."""
    ms = int(round(seconds * 1000))
    if ms > 0:
        page.wait_for_timeout(ms)


class SmoothCursor:
    """Drives real mouse events + optional cinema ring overlay along cubic eased paths."""

    def __init__(self, page: Page, visible: bool = True, start_xy: tuple[float, float] = (960, 540)):
        self.page = page
        self.visible = visible
        self.x, self.y = start_xy
        if visible:
            page.evaluate(CURSOR_OVERLAY_JS)
            page.evaluate("([x, y]) => window.__srCursor?.set(x, y, true)", [self.x, self.y])

    def _sync_overlay(self, x: float, y: float) -> None:
        if self.visible:
            self.page.evaluate("([x, y]) => window.__srCursor?.set(x, y, true)", [x, y])

    def move_to(self, tx: float, ty: float, duration: float = 0.65, arc: float = 0.0) -> None:
        sx, sy = self.x, self.y
        steps = max(10, int(duration * 50))
        mx = (sx + tx) * 0.5
        my = (sy + ty) * 0.5 + arc
        t0 = time.perf_counter()
        for i in range(1, steps + 1):
            u = i / steps
            e = 4 * u * u * u if u < 0.5 else 1 - pow(-2 * u + 2, 3) / 2
            inv = 1 - e
            cx = inv * inv * sx + 2 * inv * e * mx + e * e * tx
            cy = inv * inv * sy + 2 * inv * e * my + e * e * ty
            self.page.mouse.move(cx, cy)
            self._sync_overlay(cx, cy)
            self.x, self.y = cx, cy
            target_t = t0 + duration * u
            rem = target_t - time.perf_counter()
            if rem > 0.004:
                pump_wait(self.page, rem)

    def click_at(self, tx: float, ty: float, move_dur: float = 0.6, hold: float = 0.08, arc: float = -18.0) -> None:
        self.move_to(tx, ty, duration=move_dur, arc=arc)
        self.page.mouse.down()
        if self.visible:
            self.page.evaluate("() => window.__srCursor?.setDown(true)")
        pump_wait(self.page, hold)
        self.page.mouse.up()
        if self.visible:
            self.page.evaluate("() => window.__srCursor?.setDown(false)")

    def click_selector(self, selector: str, move_dur: float = 0.6, hold: float = 0.08, index: int = 0) -> bool:
        loc = self.page.locator(selector).nth(index)
        box = loc.bounding_box()
        if not box:
            return False
        cx = box["x"] + box["width"] * 0.5
        cy = box["y"] + box["height"] * 0.5
        self.click_at(cx, cy, move_dur=move_dur, hold=hold)
        return True

    def drag(
        self,
        x1: float,
        y1: float,
        x2: float,
        y2: float,
        move_dur: float = 0.55,
        drag_dur: float = 0.7,
        hold_before_up: float = 0.12,
    ) -> None:
        self.move_to(x1, y1, duration=move_dur, arc=-14.0)
        self.page.mouse.down()
        if self.visible:
            self.page.evaluate("() => window.__srCursor?.setDown(true)")
        pump_wait(self.page, 0.06)
        self.move_to(x2, y2, duration=drag_dur, arc=0.0)
        pump_wait(self.page, hold_before_up)
        self.page.mouse.up()
        if self.visible:
            self.page.evaluate("() => window.__srCursor?.setDown(false)")

    def hide(self) -> None:
        if self.visible:
            self.page.evaluate("() => window.__srCursor?.hide()")


# ---------------------------------------------------------------------------
# High-Quality CDP Screencast Recorder -> True 60fps MP4
# ---------------------------------------------------------------------------

class ScreencastRecorder:
    """
    Captures crisp 1920x1080 JPEG frames via CDP Page.startScreencast with
    wall-clock timestamps, then converts them via FFmpeg concat demuxer to a
    constant-framerate 60fps H.264 clip with exact duration.
    """

    def __init__(self, page: Page, work_dir: Path, quality: int = 94):
        self.page = page
        self.work_dir = work_dir
        self.quality = quality
        self.cdp = page.context.new_cdp_session(page)
        self.frames: list[tuple[float, Path]] = []
        self.t0: float = 0.0
        self.recording = False
        self._lock = threading.Lock()

    def _on_frame(self, params: dict) -> None:
        sid = params.get("sessionId")
        try:
            self.cdp.send("Page.screencastFrameAck", {"sessionId": sid})
        except Exception:
            pass
        if not self.recording:
            return
        now = time.perf_counter()
        data = base64.b64decode(params["data"])
        with self._lock:
            idx = len(self.frames)
            fpath = self.work_dir / f"f_{idx:05d}.jpg"
            fpath.write_bytes(data)
            self.frames.append((now - self.t0, fpath))

    def start(self) -> None:
        if self.work_dir.exists():
            shutil.rmtree(self.work_dir)
        self.work_dir.mkdir(parents=True, exist_ok=True)
        self.frames.clear()
        self.cdp.on("Page.screencastFrame", self._on_frame)
        self.t0 = time.perf_counter()
        self.recording = True
        self.cdp.send(
            "Page.startScreencast",
            {
                "format": "jpeg",
                "quality": self.quality,
                "maxWidth": WIDTH,
                "maxHeight": HEIGHT,
                "everyNthFrame": 1,
            },
        )
        # Ensure at least one initial frame is guaranteed even on quiet pages
        first = self.work_dir / "f_init.jpg"
        self.page.screenshot(path=str(first), type="jpeg", quality=self.quality)
        with self._lock:
            if not self.frames:
                self.frames.append((0.0, first))

    def stop_and_encode(self, out_mp4: Path, target_duration: float, badge_png: Optional[Path] = None) -> None:
        elapsed = time.perf_counter() - self.t0
        if elapsed < target_duration:
            pump_wait(self.page, target_duration - elapsed)
        final_t = time.perf_counter() - self.t0
        # Grab a crisp closing frame so ending state never truncates
        end_frame = self.work_dir / "f_end.jpg"
        try:
            self.page.screenshot(path=str(end_frame), type="jpeg", quality=self.quality)
        except Exception:
            end_frame = None

        self.recording = False
        try:
            self.cdp.send("Page.stopScreencast")
        except Exception:
            pass
        try:
            self.cdp.detach()
        except Exception:
            pass

        with self._lock:
            frames = list(self.frames)
            if end_frame and end_frame.exists():
                frames.append((final_t, end_frame))

        if not frames:
            raise RuntimeError(f"No frames captured for {out_mp4.name}")

        # Build FFmpeg concat list using exact inter-frame durations
        concat_file = self.work_dir / "frames.txt"
        lines: list[str] = []
        total_written = 0.0
        for i, (ts, fpath) in enumerate(frames):
            if i + 1 < len(frames):
                dt = frames[i + 1][0] - ts
            else:
                dt = max(0.05, target_duration - total_written)
            dt = max(0.008, min(dt, 1.5))
            total_written += dt
            posix = fpath.resolve().as_posix()
            lines.append(f"file '{posix}'")
            lines.append(f"duration {dt:.6f}")
        # FFmpeg concat quirk: repeat last file line
        lines.append(f"file '{frames[-1][1].resolve().as_posix()}'")
        concat_file.write_text("\n".join(lines) + "\n", encoding="utf-8")

        out_mp4.parent.mkdir(parents=True, exist_ok=True)
        # Scale & pad cleanly to 1920x1080 @ 60fps, trim to exact target_duration
        if badge_png and badge_png.exists():
            fade_out_start = max(0.5, target_duration - 0.45)
            fc = (
                f"[0:v]scale={WIDTH}:{HEIGHT}:force_original_aspect_ratio=decrease,"
                f"pad={WIDTH}:{HEIGHT}:(ow-iw)/2:(oh-ih)/2:color=#100F0F,"
                f"fps={FPS},trim=duration={target_duration:.3f},setpts=PTS-STARTPTS[base];"
                f"[1:v]format=rgba,"
                f"fade=t=in:st=0.25:d=0.35:alpha=1,"
                f"fade=t=out:st={fade_out_start:.3f}:d=0.35:alpha=1[ov];"
                f"[base][ov]overlay=0:0:shortest=1,format=yuv420p[v]"
            )
            run_ffmpeg(
                [
                    "-f", "concat", "-safe", "0", "-i", str(concat_file),
                    "-loop", "1", "-t", f"{target_duration:.3f}", "-i", str(badge_png),
                    "-filter_complex", fc,
                    "-map", "[v]",
                    "-c:v", "libx264", "-preset", "medium", "-crf", "16",
                    "-r", str(FPS), "-pix_fmt", "yuv420p",
                    str(out_mp4),
                ],
                label=out_mp4.stem,
            )
        else:
            vf = (
                f"scale={WIDTH}:{HEIGHT}:force_original_aspect_ratio=decrease,"
                f"pad={WIDTH}:{HEIGHT}:(ow-iw)/2:(oh-ih)/2:color=#100F0F,"
                f"fps={FPS},trim=duration={target_duration:.3f},setpts=PTS-STARTPTS,format=yuv420p"
            )
            run_ffmpeg(
                [
                    "-f", "concat", "-safe", "0", "-i", str(concat_file),
                    "-vf", vf,
                    "-c:v", "libx264", "-preset", "medium", "-crf", "16",
                    "-r", str(FPS), "-pix_fmt", "yuv420p",
                    str(out_mp4),
                ],
                label=out_mp4.stem,
            )

        print(
            f"  [ok] {out_mp4.name:<28} {len(frames):4d} raw frames -> "
            f"{probe_duration(out_mp4):.2f}s @ 60fps"
        )


# ---------------------------------------------------------------------------
# Typography Assets: Bilingual Title Cards & Corner Micro-Badges (via Chromium)
# ---------------------------------------------------------------------------

def render_title_card_clip(
    page: Page,
    out_mp4: Path,
    *,
    kicker: str,
    title: str,
    subtitle: str,
    footer: str = "",
    theme: str = "dark",
    duration: float = 1.4,
) -> None:
    """Render an ultra-clean Flexoki/editorial bilingual title card via Chromium -> 60fps MP4."""
    bg = "#100F0F" if theme == "dark" else "#FFFCF0"
    fg = "#FFFCF0" if theme == "dark" else "#100F0F"
    muted = "rgba(255,252,240,0.56)" if theme == "dark" else "rgba(16,15,15,0.52)"
    rule = "rgba(255,252,240,0.16)" if theme == "dark" else "rgba(16,15,15,0.14)"
    accent = "#E86A58"

    html = f"""<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8"><style>
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  html, body {{
    width: 1920px; height: 1080px; overflow: hidden;
    background: {bg}; color: {fg};
    font-family: "Segoe UI Variable Display", "PingFang SC", "Microsoft YaHei UI", system-ui, sans-serif;
    display: flex; align-items: center; justify-content: center;
  }}
  .grain {{
    position: fixed; inset: 0; opacity: 0.035; pointer-events: none;
    background-image: radial-gradient({fg} 0.7px, transparent 0.7px);
    background-size: 18px 18px;
  }}
  .wrap {{
    width: 1120px;
    display: flex; flex-direction: column; align-items: center; text-align: center;
    gap: 24px;
  }}
  .kicker {{
    font-family: "Cascadia Mono", "Consolas", monospace;
    font-size: 15px; letter-spacing: 0.34em; text-transform: uppercase;
    color: {muted};
    display: inline-flex; align-items: center; gap: 14px;
  }}
  .kicker::before, .kicker::after {{
    content: ""; width: 32px; height: 1px; background: {rule};
  }}
  .dot {{
    width: 6px; height: 6px; border-radius: 50%; background: {accent};
    display: inline-block;
  }}
  h1 {{
    font-size: 62px; font-weight: 300; letter-spacing: 0.24em;
    line-height: 1.18; padding-left: 0.24em;
  }}
  .sub {{
    font-size: 22px; font-weight: 400; letter-spacing: 0.16em;
    color: {muted};
  }}
  .foot {{
    margin-top: 26px;
    padding-top: 22px;
    border-top: 1px solid {rule};
    font-family: "Cascadia Mono", "Consolas", monospace;
    font-size: 15px; letter-spacing: 0.22em;
    color: {muted};
  }}
</style></head>
<body>
  <div class="grain"></div>
  <div class="wrap">
    <div class="kicker"><span class="dot"></span>{kicker}</div>
    <h1>{title}</h1>
    <div class="sub">{subtitle}</div>
    {f'<div class="foot">{footer}</div>' if footer else ''}
  </div>
</body></html>"""

    page.set_content(html, wait_until="load")
    png_path = BADGES_DIR / f"{out_mp4.stem}.png"
    BADGES_DIR.mkdir(parents=True, exist_ok=True)
    page.screenshot(path=str(png_path))

    fade_in = min(0.38, duration * 0.28)
    fade_out = min(0.45, duration * 0.30)
    fade_out_st = max(0.2, duration - fade_out)
    bg_hex = "0x100F0F" if theme == "dark" else "0xFFFCF0"
    # Subtle 1.00 -> 1.022 cinematic slow breathing scale via zoompan/scale
    vf = (
        f"fps={FPS},format=yuv420p,"
        f"fade=t=in:st=0:d={fade_in:.2f}:color={bg_hex},"
        f"fade=t=out:st={fade_out_st:.2f}:d={fade_out:.2f}:color={bg_hex}"
    )
    run_ffmpeg(
        [
            "-loop", "1", "-t", f"{duration:.3f}", "-i", str(png_path),
            "-vf", vf,
            "-c:v", "libx264", "-preset", "medium", "-crf", "16",
            "-r", str(FPS), "-pix_fmt", "yuv420p",
            str(out_mp4),
        ],
        label=out_mp4.stem,
    )
    print(f"  [card] {out_mp4.name:<27} {duration:.2f}s ({theme})")


def render_corner_badge_png(
    page: Page,
    out_png: Path,
    *,
    index_code: str,
    title_zh: str,
    title_en: str,
    dark_pill: bool = True,
) -> Path:
    """Render a 1920x1080 transparent PNG with a restrained bottom-left cinema badge."""
    bg = "rgba(16, 15, 15, 0.62)" if dark_pill else "rgba(255, 252, 240, 0.78)"
    fg = "#FFFCF0" if dark_pill else "#100F0F"
    sub = "rgba(255, 252, 240, 0.64)" if dark_pill else "rgba(16, 15, 15, 0.56)"
    border = "rgba(255, 252, 240, 0.16)" if dark_pill else "rgba(16, 15, 15, 0.14)"

    html = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
  * {{ box-sizing: border-box; margin: 0; padding: 0; }}
  html, body {{
    width: 1920px; height: 1080px; background: transparent; overflow: hidden;
    font-family: "Segoe UI Variable Display", "PingFang SC", "Microsoft YaHei UI", sans-serif;
  }}
  .badge {{
    position: fixed;
    left: 40px; bottom: 34px;
    display: inline-flex; align-items: center; gap: 14px;
    padding: 10px 18px;
    border-radius: 999px;
    background: {bg};
    border: 1px solid {border};
    backdrop-filter: blur(12px);
    box-shadow: 0 8px 28px rgba(0, 0, 0, 0.18);
  }}
  .idx {{
    font-family: "Cascadia Mono", "Consolas", monospace;
    font-size: 13px; font-weight: 600; letter-spacing: 0.16em;
    color: #E86A58;
  }}
  .sep {{
    width: 1px; height: 13px; background: {border};
  }}
  .zh {{
    font-size: 14px; font-weight: 500; letter-spacing: 0.08em; color: {fg};
  }}
  .en {{
    font-family: "Cascadia Mono", "Consolas", monospace;
    font-size: 12px; letter-spacing: 0.14em; text-transform: uppercase;
    color: {sub};
  }}
</style></head>
<body>
  <div class="badge">
    <span class="idx">{index_code}</span>
    <span class="sep"></span>
    <span class="zh">{title_zh}</span>
    <span class="en">{title_en}</span>
  </div>
</body></html>"""

    page.set_content(html, wait_until="load")
    out_png.parent.mkdir(parents=True, exist_ok=True)
    page.screenshot(path=str(out_png), omit_background=True)
    return out_png


# ---------------------------------------------------------------------------
# Helpers for Clean Motion & Smooth Scroll
# ---------------------------------------------------------------------------

def smooth_scroll_to(page: Page, target_y: float, duration: float = 1.4) -> None:
    page.evaluate(
        """([targetY, dur]) => new Promise(resolve => {
          const startY = window.scrollY;
          const diff = targetY - startY;
          const t0 = performance.now();
          function step(now) {
            const u = Math.min(1, (now - t0) / (dur * 1000));
            const e = u < 0.5 ? 4*u*u*u : 1 - Math.pow(-2*u + 2, 3) / 2;
            window.scrollTo(0, startY + diff * e);
            if (u < 1) requestAnimationFrame(step);
            else resolve();
          }
          requestAnimationFrame(step);
        })""",
        [target_y, duration],
    )


def prepare_page(page: Page, url: str, wait_ms: int = 700, pre_js: Optional[str] = None) -> None:
    page.add_init_script("localStorage.setItem('dv-motion', 'full');")
    page.goto(url, wait_until="domcontentloaded", timeout=25000)
    page.evaluate("localStorage.setItem('dv-motion', 'full'); document.documentElement.dataset.motion = 'full';")
    if pre_js:
        try:
            page.evaluate(pre_js)
        except Exception:
            pass
    page.wait_for_timeout(wait_ms)


# ---------------------------------------------------------------------------
# Scene Choreographies (5 Acts, 12 Live Shots + 5 Editorial Cards)
# ---------------------------------------------------------------------------

def shot_01a_showcase(page: Page, base_url: str, rec: ScreencastRecorder) -> None:
    """Split Horn Curtain reveal -> clean glide into Motion Primitives."""
    page.add_init_script("localStorage.setItem('dv-motion', 'full');")
    rec.start()
    page.goto(f"{base_url}/showcase/index.html", wait_until="domcontentloaded", timeout=25000)
    page.wait_for_timeout(2400)
    smooth_scroll_to(page, 620, duration=1.6)
    page.wait_for_timeout(400)


def shot_01b_portfolio_tactile(page: Page, base_url: str, rec: ScreencastRecorder) -> None:
    """Portfolio Hero: open Dialkit spring oscilloscope, pluck TEST puck, then pull cord to Dark Mode."""
    prepare_page(
        page,
        f"{base_url}/portfolio/index.html",
        wait_ms=850,
        pre_js="localStorage.removeItem('pf-theme'); localStorage.removeItem('dv-theme');",
    )
    cursor = SmoothCursor(page, visible=True, start_xy=(520, 480))
    rec.start()
    pump_wait(page, 0.55)

    cursor.click_selector("#pf-dial-drawer-toggle", move_dur=0.75)
    pump_wait(page, 0.65)

    cursor.click_selector('.pf-preset-btn[data-preset="crisp"]', move_dur=0.55)
    pump_wait(page, 0.35)
    cursor.click_selector("#pf-pluck-puck", move_dur=0.55, hold=0.14)
    pump_wait(page, 0.75)
    cursor.click_selector('.pf-preset-btn[data-preset="bouncy"]', move_dur=0.5)
    pump_wait(page, 0.25)
    cursor.click_selector("#pf-pluck-puck", move_dur=0.45, hold=0.14)
    pump_wait(page, 0.75)

    page.keyboard.press("Escape")
    pump_wait(page, 0.45)

    bead = page.locator("#pf-theme-toggle").bounding_box()
    if bead:
        bx = bead["x"] + bead["width"] * 0.5
        by = bead["y"] + bead["height"] * 0.5
        cursor.drag(bx, by, bx, by + 56, move_dur=0.75, drag_dur=0.55, hold_before_up=0.14)
    pump_wait(page, 1.3)


def shot_02a_gallery(page: Page, base_url: str, rec: ScreencastRecorder) -> None:
    """Design Vault Gallery: pigment mixer recolour -> chromatic hue sort & 14-hue filter."""
    prepare_page(page, f"{base_url}/gallery/index.html", wait_ms=1100)
    cursor = SmoothCursor(page, visible=True, start_xy=(760, 420))
    rec.start()
    pump_wait(page, 0.55)

    swatches = page.locator("#galleryPigmentMixer button, #galleryPigmentMixer [role='button']")
    cnt = swatches.count()
    if cnt >= 2:
        cursor.click_selector("#galleryPigmentMixer button", move_dur=0.7, index=min(1, cnt - 1))
        pump_wait(page, 0.55)
        if cnt >= 4:
            cursor.click_selector("#galleryPigmentMixer button", move_dur=0.45, index=min(3, cnt - 1))
            pump_wait(page, 0.55)

    smooth_scroll_to(page, 920, duration=1.5)
    pump_wait(page, 0.35)

    cursor.click_selector("#dvColorSortBtn", move_dur=0.75)
    pump_wait(page, 0.75)

    dots = page.locator("#dvHueDots .dv-hue-dot")
    if dots.count() >= 6:
        cursor.click_selector("#dvHueDots .dv-hue-dot", move_dur=0.55, index=2)
        pump_wait(page, 0.75)
        cursor.click_selector("#dvHueDots .dv-hue-dot", move_dur=0.5, index=7 if dots.count() > 7 else 4)
        pump_wait(page, 0.75)
        cursor.click_selector("#dvHueDots .dv-hue-dot", move_dur=0.45, index=0)
    pump_wait(page, 0.5)


def shot_02b_controls(page: Page, base_url: str, rec: ScreencastRecorder) -> None:
    """64-Control Workbench: zoomed-in 2D/3D tape peel & grand wax stamp, then Blocks (14-21)."""
    prepare_page(page, f"{base_url}/gallery/controls.html", wait_ms=900)
    page.evaluate("document.documentElement.style.zoom = '1.18'")
    page.wait_for_timeout(150)
    cursor = SmoothCursor(page, visible=True, start_xy=(340, 420))

    # Pre-open "画室实验机关 (22-34)" panel so tape peel & stamp are visible
    lab_tab = page.locator('#studioSideNav button[data-value="lab"]').first
    if lab_tab.count():
        lab_tab.click()
        pump_wait(page, 0.35)

    peel_loc = page.locator("[data-dv-peel]").first
    if peel_loc.count() and peel_loc.is_visible():
        py_top = peel_loc.evaluate("el => el.getBoundingClientRect().top + window.scrollY - 240")
        page.evaluate("y => window.scrollTo(0, Math.max(0, y))", py_top)
        pump_wait(page, 0.3)

    rec.start()
    pump_wait(page, 0.45)

    # 1. Peel masking tape across 2D/3D angle!
    pbox = peel_loc.bounding_box() if (peel_loc.count() and peel_loc.is_visible()) else None
    if pbox:
        cursor.drag(
            pbox["x"] + 28,
            pbox["y"] + pbox["height"] * 0.55,
            pbox["x"] + pbox["width"] * 0.88,
            pbox["y"] + pbox["height"] * 0.32,
            move_dur=0.65,
            drag_dur=1.15,
            hold_before_up=0.22,
        )
    pump_wait(page, 0.55)

    # 2. Long-press Vermilion / Gouache Ink Stamp (650ms) for the grand "★ 精选" seal!
    stamp_btn = page.locator("[data-dv-stamp]").first
    sbox = stamp_btn.bounding_box() if (stamp_btn.count() and stamp_btn.is_visible()) else None
    if sbox and 40 < sbox["y"] < HEIGHT - 40:
        cursor.click_at(
            sbox["x"] + sbox["width"] * 0.5,
            sbox["y"] + sbox["height"] * 0.5,
            move_dur=0.55,
            hold=0.68,
        )
        pump_wait(page, 0.65)

    # 3. Switch sidebar to Signature & Composite Blocks (14-21) & trigger Dynamic Action Island
    blocks_tab = page.locator('#studioSideNav button[data-value="blocks"]').first
    bbox = blocks_tab.bounding_box() if (blocks_tab.count() and blocks_tab.is_visible()) else None
    if bbox:
        cursor.click_at(bbox["x"] + bbox["width"] * 0.5, bbox["y"] + bbox["height"] * 0.5, move_dur=0.65)
        pump_wait(page, 0.45)
        page.evaluate("window.scrollTo(0, 100)")
        pump_wait(page, 0.3)
        island_btn = page.locator('.studio-panel[data-panel="blocks"] button').first
        ibox = island_btn.bounding_box() if (island_btn.count() and island_btn.is_visible()) else None
        if ibox and 40 < ibox["y"] < HEIGHT - 40:
            cursor.click_at(ibox["x"] + ibox["width"] * 0.5, ibox["y"] + ibox["height"] * 0.5, move_dur=0.55)
            pump_wait(page, 0.8)
    pump_wait(page, 0.5)


def shot_03a_qishi(page: Page, base_url: str, rec: ScreencastRecorder) -> None:
    """Qishi Four-Seasons Suite: dismiss onboarding modal first, then cycle Spring -> Summer -> Autumn -> Winter live."""
    prepare_page(page, f"{base_url}/qishi/index.html", wait_ms=950)
    # Dismiss first-run character onboarding modal before recording
    enter_btn = page.locator("button", has_text="进入我的手帐").first
    if enter_btn.count() and enter_btn.is_visible():
        enter_btn.click(timeout=4000)
        pump_wait(page, 0.65)
    else:
        close_btn = page.locator("button", has_text="×").first
        if close_btn.count() and close_btn.is_visible():
            close_btn.click(timeout=3000)
            pump_wait(page, 0.5)

    cursor = SmoothCursor(page, visible=True, start_xy=(960, 520))
    rec.start()
    pump_wait(page, 0.55)

    # Locate season switcher buttons cleanly by visible Chinese label
    season_labels = ["春", "夏", "秋", "冬"]
    for lbl in season_labels:
        btn = page.locator("button").filter(has_text=lbl).first
        if btn.count() and btn.is_visible():
            box = btn.bounding_box()
            if box and box["width"] > 10 and box["height"] > 10 and 0 <= box["y"] < HEIGHT:
                cursor.click_at(box["x"] + box["width"] * 0.5, box["y"] + box["height"] * 0.5, move_dur=0.55)
                pump_wait(page, 0.72)
    pump_wait(page, 0.45)


def shot_03b_solari(page: Page, base_url: str, rec: ScreencastRecorder) -> None:
    """SOLARI 1966 Mechanical Split-Flap Board: cascade mechanical board flips."""
    prepare_page(page, f"{base_url}/portfolio/experiments/solari-1966.html", wait_ms=700)
    cursor = SmoothCursor(page, visible=True, start_xy=(700, 540))
    rec.start()
    pump_wait(page, 0.45)
    cursor.click_selector("#cycleBtn", move_dur=0.65)
    pump_wait(page, 1.45)
    cursor.click_selector("#cycleBtn", move_dur=0.35)
    pump_wait(page, 1.25)


def shot_03c_celadon(page: Page, base_url: str, rec: ScreencastRecorder) -> None:
    """Moon in Celadon v2: gentle touch ripples across water and celadon rim."""
    prepare_page(page, f"{base_url}/portfolio/experiments/moon-in-celadon.html", wait_ms=750)
    cursor = SmoothCursor(page, visible=True, start_xy=(760, 420))
    rec.start()
    pump_wait(page, 0.45)
    cursor.click_at(960, 535, move_dur=0.65, hold=0.10)
    pump_wait(page, 0.65)
    cursor.drag(860, 500, 1080, 565, move_dur=0.45, drag_dur=0.85, hold_before_up=0.08)
    pump_wait(page, 0.95)


def shot_04a_paper(page: Page, base_url: str, rec: ScreencastRecorder) -> None:
    """A Sheet of Paper (hidden cursor): organic watercolor blooms spreading on warm paper."""
    prepare_page(page, f"{base_url}/paper/index.html", wait_ms=750)
    cursor = SmoothCursor(page, visible=False, start_xy=(680, 520))
    rec.start()
    pump_wait(page, 0.3)
    page.keyboard.press("1")
    cursor.drag(600, 580, 880, 440, move_dur=0.15, drag_dur=0.75, hold_before_up=0.08)
    page.keyboard.press("3")
    cursor.drag(960, 420, 1280, 560, move_dur=0.15, drag_dur=0.75, hold_before_up=0.08)
    page.keyboard.press("5")
    cursor.click_at(940, 570, move_dur=0.15, hold=0.35)
    pump_wait(page, 1.1)


def shot_04b_window(page: Page, base_url: str, rec: ScreencastRecorder) -> None:
    """A Window (hidden cursor): seamless cinemagraph + atmospheric sky shift."""
    prepare_page(page, f"{base_url}/window/index.html", wait_ms=950)
    rec.start()
    pump_wait(page, 1.85)
    sky = page.locator("#skyBtn").first
    if sky.count() and sky.is_visible():
        sky.click(timeout=4000)
    pump_wait(page, 2.35)


def shot_04c_eaves(page: Page, base_url: str, rec: ScreencastRecorder) -> None:
    """Eaves (hidden cursor): WebGL2 Auto-LookDev slow cinematic glide across Jiangnan rain eaves."""
    prepare_page(page, f"{base_url}/eaves/index.html", wait_ms=1100)
    rec.start()
    pump_wait(page, 1.8)
    canal = page.locator('button[data-node="canal_eave"]').first
    if canal.count() and canal.is_visible():
        canal.click(timeout=4000)
    pump_wait(page, 1.3)
    lamp = page.locator("#btnLampAll").first
    if lamp.count() and lamp.is_visible():
        lamp.click(timeout=4000)
    pump_wait(page, 1.9)


def shot_04d_tide(page: Page, base_url: str, rec: ScreencastRecorder) -> None:
    """TIDE (hidden cursor): pure WebGL2 night ocean waves & sweeping lighthouse beam."""
    prepare_page(page, f"{base_url}/tide/index.html", wait_ms=1100)
    rec.start()
    pump_wait(page, 5.0)


def shot_04e_north(page: Page, base_url: str, rec: ScreencastRecorder) -> None:
    """North (hidden cursor): continuous 3-tier camera ascent h=0 -> h=1 -> h=2 Sky City + Dreamcore shift."""
    prepare_page(page, f"{base_url}/north/index.html", wait_ms=1100)
    # Collapse bottom-left whisper card so the 3D vista fills the frame cleanly
    wclose = page.locator("#whisperCloseBtn").first
    if wclose.count() and wclose.is_visible():
        wclose.click(timeout=3000)
        pump_wait(page, 0.25)

    rec.start()
    # Tier 0: Human eaves
    pump_wait(page, 1.35)
    # Tier 1: Literary Road map
    alt1 = page.locator('button[data-alt="1"]').first
    if alt1.count() and alt1.is_visible():
        alt1.click(timeout=4000)
    pump_wait(page, 1.45)
    # Tier 2: Crystalline Sky City above clouds
    alt2 = page.locator('button[data-alt="2"]').first
    if alt2.count() and alt2.is_visible():
        alt2.click(timeout=4000)
    pump_wait(page, 1.35)
    # Switch to Dreamcore pastel sky & gentle camera pan
    style_btn = page.locator("#styleBtn").first
    if style_btn.count() and style_btn.is_visible():
        style_btn.click(timeout=4000)
    cursor = SmoothCursor(page, visible=False, start_xy=(960, 540))
    cursor.drag(960, 540, 1220, 520, move_dur=0.1, drag_dur=1.45, hold_before_up=0.05)
    pump_wait(page, 0.5)


def shot_05a_finale_compass(page: Page, base_url: str, rec: ScreencastRecorder) -> None:
    """Finale: Portfolio Vernier Scroll Ruler glide -> Live Worlds gallery -> Cross-site Radial Compass."""
    prepare_page(page, f"{base_url}/portfolio/index.html", wait_ms=850)
    cursor = SmoothCursor(page, visible=True, start_xy=(960, 520))
    rec.start()
    pump_wait(page, 0.45)
    smooth_scroll_to(page, 840, duration=1.65)
    pump_wait(page, 0.55)
    orb = page.locator(".dvc-orb").first
    if orb.count():
        obox = orb.bounding_box()
        if obox:
            cursor.click_at(obox["x"] + obox["width"] * 0.5, obox["y"] + obox["height"] * 0.5, move_dur=0.75)
    pump_wait(page, 1.6)


# ---------------------------------------------------------------------------
# Shot Manifest
# ---------------------------------------------------------------------------

@dataclass
class ShotSpec:
    id: str
    kind: str  # "card" | "live"
    duration: float
    xfade_after: float = 0.35
    # Card options
    kicker: str = ""
    title: str = ""
    subtitle: str = ""
    footer: str = ""
    theme: str = "dark"
    # Live shot options
    fn: Optional[Callable[[Page, str, ScreencastRecorder], None]] = None
    badge_idx: str = ""
    badge_zh: str = ""
    badge_en: str = ""
    badge_dark: bool = True


SHOTS: list[ShotSpec] = [
    ShotSpec(
        id="card00_open",
        kind="card",
        duration=2.4,
        xfade_after=0.4,
        kicker="HMuSeaB · ARCHIVE 2026",
        title="DESIGN VAULT",
        subtitle="个人视觉宇宙 · 量化设计系统与可触物理界面",
        theme="dark",
    ),
    ShotSpec(
        id="shot01a_showcase",
        kind="live",
        duration=4.5,
        xfade_after=0.35,
        fn=shot_01a_showcase,
        badge_idx="01",
        badge_zh="分裂号角幕帘",
        badge_en="YUI-BLOG-MOTION SHOWCASE",
        badge_dark=True,
    ),
    ShotSpec(
        id="shot01b_portfolio",
        kind="live",
        duration=9.0,
        xfade_after=0.4,
        fn=shot_01b_portfolio_tactile,
        badge_idx="01",
        badge_zh="物理调参台 × 拉绳切夜",
        badge_en="PORTFOLIO · DIALKIT & CORD",
        badge_dark=True,
    ),
    ShotSpec(
        id="card01_vault",
        kind="card",
        duration=1.4,
        xfade_after=0.35,
        kicker="ACT II · SYSTEM & TACTILE",
        title="THE VAULT",
        subtitle="119 套量化规范 · 14 色相标本箱 · 64 弹簧微控件",
        theme="light",
    ),
    ShotSpec(
        id="shot02a_gallery",
        kind="live",
        duration=8.5,
        xfade_after=0.35,
        fn=shot_02a_gallery,
        badge_idx="02",
        badge_zh="水粉混色 × 14 色相画廊",
        badge_en="DESIGN VAULT GALLERY",
        badge_dark=True,
    ),
    ShotSpec(
        id="shot02b_controls",
        kind="live",
        duration=8.5,
        xfade_after=0.4,
        fn=shot_02b_controls,
        badge_idx="02",
        badge_zh="64 弹簧物理微控件",
        badge_en="SPRING PHYSICS WORKBENCH",
        badge_dark=True,
    ),
    ShotSpec(
        id="card02_seasons",
        kind="card",
        duration=1.4,
        xfade_after=0.35,
        kicker="ACT III · SEASONS & SKETCHES",
        title="TIME & LIGHT",
        subtitle="四季色温流转 · 机械翻牌与青瓷微光实验",
        theme="dark",
    ),
    ShotSpec(
        id="shot03a_qishi",
        kind="live",
        duration=5.5,
        xfade_after=0.35,
        fn=shot_03a_qishi,
        badge_idx="03",
        badge_zh="栖时 · 四季手帐",
        badge_en="QISHI FOUR-SEASONS SUITE",
        badge_dark=True,
    ),
    ShotSpec(
        id="shot03b_solari",
        kind="live",
        duration=4.0,
        xfade_after=0.35,
        fn=shot_03b_solari,
        badge_idx="03",
        badge_zh="机械翻牌公告板",
        badge_en="SOLARI 1966 SPLIT-FLAP",
        badge_dark=True,
    ),
    ShotSpec(
        id="shot03c_celadon",
        kind="live",
        duration=4.0,
        xfade_after=0.4,
        fn=shot_03c_celadon,
        badge_idx="03",
        badge_zh="一盂月色 v2",
        badge_en="MOON IN CELADON",
        badge_dark=True,
    ),
    ShotSpec(
        id="card03_worlds",
        kind="card",
        duration=1.4,
        xfade_after=0.4,
        kicker="ACT IV · IMMERSIVE WEBGL2",
        title="LIVE WORLDS",
        subtitle="一张纸 · 一扇窗 · 一檐雨 · 潮汐 · 旧城以北",
        theme="dark",
    ),
    ShotSpec(
        id="shot04a_paper",
        kind="live",
        duration=3.8,
        xfade_after=0.4,
        fn=shot_04a_paper,
        badge_idx="04",
        badge_zh="一张纸",
        badge_en="A SHEET OF PAPER · WATERCOLOR",
        badge_dark=True,
    ),
    ShotSpec(
        id="shot04b_window",
        kind="live",
        duration=4.2,
        xfade_after=0.4,
        fn=shot_04b_window,
        badge_idx="04",
        badge_zh="一扇窗",
        badge_en="A WINDOW · CINEMAGRAPH",
        badge_dark=True,
    ),
    ShotSpec(
        id="shot04c_eaves",
        kind="live",
        duration=5.0,
        xfade_after=0.4,
        fn=shot_04c_eaves,
        badge_idx="04",
        badge_zh="一檐雨",
        badge_en="EAVES · WEBGL2 AUTO-LOOKDEV",
        badge_dark=True,
    ),
    ShotSpec(
        id="shot04d_tide",
        kind="live",
        duration=5.0,
        xfade_after=0.4,
        fn=shot_04d_tide,
        badge_idx="04",
        badge_zh="潮汐",
        badge_en="TIDE · WEBGL2 LIGHTHOUSE",
        badge_dark=True,
    ),
    ShotSpec(
        id="shot04e_north",
        kind="live",
        duration=6.2,
        xfade_after=0.45,
        fn=shot_04e_north,
        badge_idx="04",
        badge_zh="旧城以北",
        badge_en="NORTH · 3-TIER SKY SANCTUARY",
        badge_dark=True,
    ),
    ShotSpec(
        id="shot05a_finale",
        kind="live",
        duration=5.0,
        xfade_after=0.5,
        fn=shot_05a_finale_compass,
        badge_idx="05",
        badge_zh="实景画廊 × 跨站罗盘",
        badge_en="LIVE WORLDS & RADIAL COMPASS",
        badge_dark=True,
    ),
    ShotSpec(
        id="card04_end",
        kind="card",
        duration=3.6,
        xfade_after=0.0,
        kicker="ZERO-BUILD · ZERO AI SLOP",
        title="HMuSeaB · 2026",
        subtitle="119 Design Specs · 64 Spring Controls · 15 Live Worlds",
        footer="github.com/HMuSeaB/design-vault",
        theme="dark",
    ),
]


# ---------------------------------------------------------------------------
# Procedural Stereo Cinema Soundscape + Foley Generator (48kHz, Pure Numpy)
# ---------------------------------------------------------------------------

def generate_procedural_soundscape(
    out_wav: Path,
    total_sec: float,
    cue_times: dict[str, float],
    sr: int = 48000,
) -> Path:
    """
    Synthesize a restrained, warm editorial ambient soundscape synced to the
    exact shot timeline:
      - Warm slow-breathing harmonic pad (Cadd9 -> Fmaj7 -> Am9 -> G6)
      - Delicate pentatonic bell harmonics on act transitions & Sky City ascent
      - Subtle organic pink-noise ocean swell during Act IV (Eaves / Tide / North)
      - Crisp low-volume mechanical foley pulses on tactile interactions
    """
    n = int(math.ceil(total_sec * sr))
    t = np.arange(n, dtype=np.float64) / sr
    L = np.zeros(n, dtype=np.float64)
    R = np.zeros(n, dtype=np.float64)

    # 1. Warm Editorial Harmonic Pad (gentle detuned sine+triangle cluster)
    chords = [
        # (start_ratio, end_ratio, freqs_hz)
        (0.00, 0.23, [130.81, 196.00, 246.94, 293.66, 392.00]),  # Cadd9
        (0.20, 0.48, [174.61, 220.00, 261.63, 329.63, 392.00]),  # Fmaj9
        (0.45, 0.74, [110.00, 164.81, 196.00, 246.94, 329.63]),  # Am9
        (0.71, 1.00, [146.83, 196.00, 246.94, 293.66, 392.00]),  # G6/D -> calm resolve
    ]
    for s_r, e_r, freqs in chords:
        s0 = s_r * total_sec
        s1 = e_r * total_sec
        fade = min(4.5, (s1 - s0) * 0.28)
        env = np.clip((t - s0) / fade, 0.0, 1.0) * np.clip((s1 - t) / fade, 0.0, 1.0)
        env = env * env * (3.0 - 2.0 * env)  # smoothstep
        # Gentle breathing LFO
        breath = 0.86 + 0.14 * np.sin(2 * math.pi * 0.11 * t + s0)
        for k, f in enumerate(freqs):
            det = 0.0022 * (k - 2)
            amp = (0.042 if k == 0 else 0.028) / (1.0 + 0.12 * k)
            ph_l = 2 * math.pi * f * (1.0 - det) * t + k * 0.7
            ph_r = 2 * math.pi * f * (1.0 + det) * t + k * 1.1
            sig_l = np.sin(ph_l) + 0.16 * np.sin(2.0 * ph_l)
            sig_r = np.sin(ph_r) + 0.16 * np.sin(2.0 * ph_r)
            L += amp * env * breath * sig_l
            R += amp * env * breath * sig_r

    # Helper to add crystalline glass-chime note with soft stereo spread
    def add_chime(start_s: float, freq: float, amp: float = 0.10, decay: float = 2.6, pan: float = 0.0) -> None:
        i0 = int(start_s * sr)
        dur_s = min(decay * 2.4, total_sec - start_s)
        if i0 < 0 or dur_s <= 0.05:
            return
        m = int(dur_s * sr)
        tt = np.arange(m, dtype=np.float64) / sr
        attack = np.minimum(1.0, tt / 0.018)
        env = attack * np.exp(-tt / decay)
        tone = (
            np.sin(2 * math.pi * freq * tt)
            + 0.32 * np.sin(2 * math.pi * freq * 2.0 * tt) * np.exp(-tt / (decay * 0.55))
            + 0.12 * np.sin(2 * math.pi * freq * 3.003 * tt) * np.exp(-tt / (decay * 0.35))
        )
        gl = amp * math.cos((pan + 1.0) * math.pi * 0.25)
        gr = amp * math.sin((pan + 1.0) * math.pi * 0.25)
        end_i = min(n, i0 + m)
        seg = env[: end_i - i0] * tone[: end_i - i0]
        L[i0:end_i] += gl * seg
        R[i0:end_i] += gr * seg

    # Helper for crisp tactile click / ratchet pulse
    def add_click(start_s: float, freq: float = 1650.0, amp: float = 0.075, pan: float = 0.0) -> None:
        i0 = int(start_s * sr)
        m = int(0.032 * sr)
        if i0 < 0 or i0 + m >= n:
            return
        tt = np.arange(m, dtype=np.float64) / sr
        env = np.exp(-tt / 0.0045)
        pulse = np.sin(2 * math.pi * freq * tt) * env
        gl = amp * math.cos((pan + 1.0) * math.pi * 0.25)
        gr = amp * math.sin((pan + 1.0) * math.pi * 0.25)
        L[i0 : i0 + m] += gl * pulse
        R[i0 : i0 + m] += gr * pulse

    # 2. Chime accents on act cards & signature reveals
    chime_map = [
        ("card00_open", [(0.15, 523.25, 0.08, -0.2), (0.55, 659.25, 0.07, 0.2), (1.05, 783.99, 0.06, 0.0)]),
        ("card01_vault", [(0.10, 587.33, 0.075, -0.25), (0.45, 783.99, 0.065, 0.25)]),
        ("card02_seasons", [(0.10, 659.25, 0.075, 0.2), (0.45, 880.00, 0.06, -0.2)]),
        ("card03_worlds", [(0.10, 392.00, 0.085, 0.0), (0.55, 523.25, 0.07, -0.3), (0.95, 659.25, 0.065, 0.3)]),
        ("shot04e_north", [(2.80, 783.99, 0.075, -0.25), (3.45, 987.77, 0.065, 0.25), (4.20, 1174.66, 0.055, 0.0)]),
        ("card04_end", [(0.15, 523.25, 0.08, -0.15), (0.65, 659.25, 0.07, 0.15), (1.25, 1046.50, 0.05, 0.0)]),
    ]
    for shot_id, notes in chime_map:
        base_t = cue_times.get(shot_id)
        if base_t is None:
            continue
        for dt, f, a, p in notes:
            add_chime(base_t + dt, f, amp=a, decay=2.9, pan=p)

    # 3. Tactile foley ticks on Dialkit / Solari / Finale Vernier
    if "shot01b_portfolio" in cue_times:
        bt = cue_times["shot01b_portfolio"]
        for dt, fq in [(1.4, 1500), (2.5, 1900), (3.7, 1750), (6.5, 1100), (7.1, 2100)]:
            add_click(bt + dt, freq=fq, amp=0.06, pan=0.15)
    if "shot03b_solari" in cue_times:
        bt = cue_times["shot03b_solari"]
        for k in range(10):
            add_click(bt + 0.85 + k * 0.065, freq=1250 + (k % 3) * 180, amp=0.05, pan=-0.2 + 0.04 * k)
        for k in range(8):
            add_click(bt + 2.65 + k * 0.065, freq=1300 + (k % 3) * 160, amp=0.045, pan=0.2 - 0.04 * k)
    if "shot05a_finale" in cue_times:
        bt = cue_times["shot05a_finale"]
        for k in range(12):
            add_click(bt + 0.55 + k * 0.12, freq=1450 + k * 35, amp=0.032, pan=0.35)

    # 4. Soft Ocean / Rain Atmospheric Swell across Act IV (Eaves + Tide + North)
    w_start = cue_times.get("shot04c_eaves", total_sec * 0.62)
    w_end = cue_times.get("shot05a_finale", total_sec * 0.90)
    if w_end > w_start + 1.0:
        rng = np.random.default_rng(2026)
        white = rng.standard_normal(n)
        # Simple 1-pole lowpass -> warm rain/ocean noise
        alpha = 0.025
        ocean = np.zeros(n, dtype=np.float64)
        # Fast vectorized approximation via FFT lowpass (< 520 Hz)
        spec = np.fft.rfft(white)
        freqs_fft = np.fft.rfftfreq(n, 1.0 / sr)
        lpf = 1.0 / (1.0 + (freqs_fft / 340.0) ** 2)
        hpf = np.clip(freqs_fft / 48.0, 0.0, 1.0)
        ocean = np.fft.irfft(spec * lpf * hpf, n=n)
        ocean /= np.max(np.abs(ocean)) + 1e-9

        fade_w = 2.2
        w_env = np.clip((t - w_start) / fade_w, 0.0, 1.0) * np.clip((w_end - t) / fade_w, 0.0, 1.0)
        swell = 0.65 + 0.35 * np.sin(2 * math.pi * 0.16 * (t - w_start))
        L += 0.055 * w_env * swell * ocean
        R += 0.055 * w_env * (1.0 - 0.18 * np.sin(2 * math.pi * 0.16 * (t - w_start))) * np.roll(ocean, 320)

    # 5. Subtle stereo hall tail (two clean feedback-free multi-tap delays)
    for delay_ms, g in [(118, 0.22), (247, 0.14), (412, 0.08)]:
        d = int(sr * delay_ms / 1000)
        L_copy = L.copy()
        R_copy = R.copy()
        L[d:] += g * R_copy[:-d]
        R[d:] += g * L_copy[:-d]

    # Master fade-in (1.0s) & fade-out (2.8s)
    master_env = np.clip(t / 1.0, 0.0, 1.0) * np.clip((total_sec - t) / 2.8, 0.0, 1.0)
    L *= master_env
    R *= master_env

    # Soft limiter & normalize to -2.0 dBFS
    peak = max(np.max(np.abs(L)), np.max(np.abs(R)), 1e-9)
    target_peak = 0.78
    L = np.tanh((L / peak) * 1.15) * target_peak
    R = np.tanh((R / peak) * 1.15) * target_peak

    stereo = np.empty(n * 2, dtype=np.int16)
    stereo[0::2] = np.clip(L * 32767.0, -32767, 32767).astype(np.int16)
    stereo[1::2] = np.clip(R * 32767.0, -32767, 32767).astype(np.int16)

    out_wav.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(stereo.tobytes())

    return out_wav


# ---------------------------------------------------------------------------
# Final FFmpeg Assembly (Smooth xfade transitions + Audio Mux + QA Frames)
# ---------------------------------------------------------------------------

def assemble_final_video(bgm_path: Optional[Path] = None) -> tuple[Path, float, dict[str, float]]:
    clip_paths: list[tuple[ShotSpec, Path, float]] = []
    for spec in SHOTS:
        p = CLIPS_DIR / f"{spec.id}.mp4"
        if not p.exists():
            raise FileNotFoundError(f"Missing clip: {p}. Run capture first.")
        d = probe_duration(p)
        clip_paths.append((spec, p, d))

    # Compute exact timeline offset of each shot after xfade overlaps
    cue_times: dict[str, float] = {}
    inputs: list[str] = []
    fc_parts: list[str] = []

    cursor_t = 0.0
    for idx, (spec, p, dur) in enumerate(clip_paths):
        inputs.extend(["-i", str(p)])
        fc_parts.append(f"[{idx}:v]fps={FPS},format=yuv420p,settb=1/60000[v{idx}]")
        if idx == 0:
            cue_times[spec.id] = 0.0
            cursor_t = dur
        else:
            prev_spec = clip_paths[idx - 1][0]
            xf = min(prev_spec.xfade_after, dur * 0.4, cursor_t * 0.4)
            offset = max(0.0, cursor_t - xf)
            cue_times[spec.id] = offset
            in_a = f"[v0]" if idx == 1 else f"[vx{idx - 1}]"
            out_lbl = f"[vout]" if idx == len(clip_paths) - 1 else f"[vx{idx}]"
            fc_parts.append(
                f"{in_a}[v{idx}]xfade=transition=fade:duration={xf:.3f}:offset={offset:.3f}{out_lbl}"
            )
            cursor_t = offset + dur

    total_sec = cursor_t
    video_only = OUT_ROOT / "_video_master.mp4"
    print(f"\n[assemble] Stitching {len(clip_paths)} clips -> {total_sec:.2f}s master video...")
    run_ffmpeg(
        [
            *inputs,
            "-filter_complex", ";".join(fc_parts),
            "-map", "[vout]",
            "-c:v", "libx264", "-preset", "medium", "-crf", "16",
            "-r", str(FPS), "-pix_fmt", "yuv420p",
            str(video_only),
        ],
        label="xfade-master",
    )

    # Audio generation or custom BGM mux
    soundscape_wav = OUT_ROOT / "_soundscape.wav"
    generate_procedural_soundscape(soundscape_wav, total_sec, cue_times)

    if bgm_path and bgm_path.exists():
        print(f"[audio] Mixing custom BGM: {bgm_path}")
        fade_out_st = max(0.5, total_sec - 3.0)
        run_ffmpeg(
            [
                "-i", str(video_only),
                "-stream_loop", "-1", "-i", str(bgm_path),
                "-i", str(soundscape_wav),
                "-filter_complex",
                f"[1:a]atrim=0:{total_sec:.3f},asetpts=PTS-STARTPTS,"
                f"afade=t=in:st=0:d=1.2,afade=t=out:st={fade_out_st:.3f}:d=2.8,volume=0.85[bgm];"
                f"[2:a]volume=0.22[amb];"
                f"[bgm][amb]amix=inputs=2:duration=first:normalize=0[aout]",
                "-map", "0:v", "-map", "[aout]",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "256k",
                "-movflags", "+faststart",
                str(FINAL_MP4),
            ],
            label="mux-bgm",
        )
    else:
        print("[audio] Muxing procedural stereo soundscape + foley...")
        run_ffmpeg(
            [
                "-i", str(video_only),
                "-i", str(soundscape_wav),
                "-map", "0:v", "-map", "1:a",
                "-c:v", "copy", "-c:a", "aac", "-b:a", "256k",
                "-shortest",
                "-movflags", "+faststart",
                str(FINAL_MP4),
            ],
            label="mux-procedural",
        )

    final_dur = probe_duration(FINAL_MP4)
    # Save manifest & extract QA contact sheet + key frames
    meta = {
        "output": str(FINAL_MP4),
        "duration_sec": round(final_dur, 2),
        "resolution": f"{WIDTH}x{HEIGHT}",
        "fps": FPS,
        "bgm": str(bgm_path) if bgm_path else "procedural_soundscape",
        "timeline": {k: round(v, 2) for k, v in cue_times.items()},
    }
    (OUT_ROOT / "manifest.json").write_text(json.dumps(meta, indent=2, ensure_ascii=False), encoding="utf-8")

    # Extract 12 evenly spaced QA snapshots + 4x3 contact sheet
    if QA_DIR.exists():
        shutil.rmtree(QA_DIR)
    QA_DIR.mkdir(parents=True, exist_ok=True)
    contact_sheet = QA_DIR / "contact_sheet.jpg"
    sample_times = [round(t0 + 1.5, 2) for sid, t0 in cue_times.items() if sid.startswith("shot")]
    for idx, st in enumerate(sample_times[:12]):
        st_clamped = min(st, max(0.5, final_dur - 0.5))
        run_ffmpeg(
            ["-ss", f"{st_clamped:.2f}", "-i", str(FINAL_MP4), "-frames:v", "1", "-q:v", "3",
             str(QA_DIR / f"qa_{idx+1:02d}_{st_clamped:.1f}s.jpg")],
            label=f"qa-{idx+1}",
        )
    run_ffmpeg(
        [
            "-i", str(FINAL_MP4),
            "-vf", "fps=12/80,scale=480:270,tile=4x3:padding=6:margin=6:color=#100F0F",
            "-frames:v", "1", "-q:v", "3",
            str(contact_sheet),
        ],
        label="qa-contact-sheet",
    )
    print(f"\n[done] Showreel exported -> {FINAL_MP4} ({final_dur:.2f}s, {FINAL_MP4.stat().st_size / (1024*1024):.1f} MB)")
    return FINAL_MP4, final_dur, cue_times


# ---------------------------------------------------------------------------
# Main Runner
# ---------------------------------------------------------------------------

def main() -> None:
    parser = argparse.ArgumentParser(description="Render Design Vault 2026 Showreel (1080p60 MP4)")
    parser.add_argument("--only", nargs="*", help="Only re-capture specific shot IDs (e.g. shot04e_north)")
    parser.add_argument("--force", action="store_true", help="Re-capture clips even if they already exist")
    parser.add_argument("--assemble-only", action="store_true", help="Skip capture and re-assemble from existing clips")
    parser.add_argument("--bgm", type=str, default=None, help="Optional local MP3/WAV BGM file to mix in")
    args = parser.parse_args()

    OUT_ROOT.mkdir(parents=True, exist_ok=True)
    CLIPS_DIR.mkdir(parents=True, exist_ok=True)

    if not args.assemble_only:
        chrome_exe = find_chromium()
        srv, base_url = start_static_server(REPO_ROOT)
        only_set = set(args.only) if args.only else None
        print(f"[server] Static root {REPO_ROOT} at {base_url}")
        print(f"[browser] Launching {chrome_exe} (ANGLE D3D11 WebGL2)...")

        with sync_playwright() as p:
            browser = p.chromium.launch(
                executable_path=chrome_exe,
                headless=True,
                args=[
                    "--use-gl=angle",
                    "--use-angle=d3d11",
                    "--enable-webgl",
                    "--ignore-gpu-blocklist",
                    "--autoplay-policy=no-user-gesture-required",
                    "--hide-scrollbars",
                    "--no-sandbox",
                ],
            )
            try:
                # 1. Render title cards & corner badges on a lightweight utility page
                util_ctx = browser.new_context(viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=1)
                util_page = util_ctx.new_page()

                for spec in SHOTS:
                    if only_set and spec.id not in only_set:
                        continue
                    out_clip = CLIPS_DIR / f"{spec.id}.mp4"
                    if not only_set and not args.force and out_clip.exists() and probe_duration(out_clip) > 0.5:
                        print(f"  [skip] {out_clip.name:<27} already captured ({probe_duration(out_clip):.2f}s)")
                        continue
                    if spec.kind == "card":
                        render_title_card_clip(
                            util_page,
                            out_clip,
                            kicker=spec.kicker,
                            title=spec.title,
                            subtitle=spec.subtitle,
                            footer=spec.footer,
                            theme=spec.theme,
                            duration=spec.duration,
                        )
                        continue

                    # Pre-render transparent corner badge PNG
                    badge_png = None
                    if spec.badge_zh:
                        badge_png = render_corner_badge_png(
                            util_page,
                            BADGES_DIR / f"badge_{spec.id}.png",
                            index_code=spec.badge_idx,
                            title_zh=spec.badge_zh,
                            title_en=spec.badge_en,
                            dark_pill=spec.badge_dark,
                        )

                    # Fresh isolated browser context per live shot so localStorage/WebGL stay pristine
                    ctx = browser.new_context(
                        viewport={"width": WIDTH, "height": HEIGHT},
                        device_scale_factor=1,
                        reduced_motion="no-preference",
                    )
                    page = ctx.new_page()
                    rec = ScreencastRecorder(page, FRAMES_DIR / spec.id, quality=94)
                    print(f"[capture] {spec.id} ({spec.duration:.1f}s)...")
                    try:
                        assert spec.fn is not None
                        spec.fn(page, base_url, rec)
                        rec.stop_and_encode(out_clip, spec.duration, badge_png=badge_png)
                    finally:
                        ctx.close()

                util_ctx.close()
            finally:
                browser.close()
                srv.shutdown()

    bgm_file = Path(args.bgm).resolve() if args.bgm else None
    assemble_final_video(bgm_path=bgm_file)


if __name__ == "__main__":
    main()
