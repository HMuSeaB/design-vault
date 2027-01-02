#!/usr/bin/env python3
"""Sync standalone single-file design experiments and worlds from the sibling
`design` workspace into `design-vault` with SHA-256 drift verification.

Usage:
  python scripts/sync_experiments.py          # copy changed files
  python scripts/sync_experiments.py --check  # exit 1 if any file drifted
"""

from __future__ import annotations

import hashlib
import os
import shutil
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC_ROOT = Path(os.environ.get("DV_DESIGN_SRC") or (ROOT.parent / "design"))
DST_ROOT = ROOT / "portfolio" / "experiments"

MANIFEST: list[tuple[str, str]] = [
    ("moon-in-celadon.html", "moon-in-celadon.html"),
    ("perforated-silence.html", "perforated-silence.html"),
    ("solari-1966.html", "solari-1966.html"),
    ("prose-rhythm-xray.html", "prose-rhythm-xray.html"),
    ("promptc-proof.html", "promptc-proof.html"),
    ("eaves-3d/index.html", "eaves-3d.html"),
]

# Top-level interactive worlds synced from sibling `design` with vault-compass mounted
WORLD_COMPASS_SNIPPET = (
    '<style>@media (max-width:880px){.dvc-orb{bottom:92px!important;left:14px!important;}}</style>\n'
    '<script src="../skills/design-vault/assets/vault-compass.js"></script>\n'
    '</body>'
)

WORLD_MANIFEST: list[tuple[str, Path]] = [
    ("seasons-atelier/standalone.html", ROOT / "qishi" / "index.html"),
]


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_file(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            h.update(chunk)
    return h.hexdigest()


def render_world_html(src: Path) -> bytes:
    text = src.read_text(encoding="utf-8")
    if "vault-compass.js" not in text and "</body>" in text:
        text = text.replace("</body>", WORLD_COMPASS_SNIPPET, 1)
    return text.encode("utf-8")


def main(argv: list[str]) -> int:
    check_only = "--check" in argv
    if not SRC_ROOT.exists():
        print(f"Sibling workspace not found: {SRC_ROOT}", file=sys.stderr)
        return 2

    DST_ROOT.mkdir(parents=True, exist_ok=True)
    drifted: list[str] = []
    updated: list[str] = []

    for rel_src, dst_name in MANIFEST:
        src = SRC_ROOT / rel_src
        dst = DST_ROOT / dst_name
        if not src.exists():
            print(f"MISSING source: {src}", file=sys.stderr)
            drifted.append(dst_name)
            continue
        src_hash = sha256_file(src)
        dst_hash = sha256_file(dst) if dst.exists() else ""
        if src_hash == dst_hash:
            print(f"OK      {dst_name} ({src_hash[:10]})")
            continue
        if check_only:
            print(f"DRIFT   {dst_name} (src={src_hash[:10]} != dst={dst_hash[:10] or 'missing'})")
            drifted.append(dst_name)
        else:
            shutil.copy2(src, dst)
            size_kb = dst.stat().st_size / 1024
            print(f"SYNCED  {dst_name} <- {rel_src} ({size_kb:.1f} KB, {src_hash[:10]})")
            updated.append(dst_name)

    for rel_src, dst in WORLD_MANIFEST:
        src = SRC_ROOT / rel_src
        label = str(dst.relative_to(ROOT)).replace("\\", "/")
        if not src.exists():
            print(f"MISSING source: {src}", file=sys.stderr)
            drifted.append(label)
            continue
        rendered = render_world_html(src)
        src_hash = sha256_bytes(rendered)
        dst_hash = sha256_file(dst) if dst.exists() else ""
        if src_hash == dst_hash:
            print(f"OK      {label} ({src_hash[:10]})")
            continue
        if check_only:
            print(f"DRIFT   {label} (src={src_hash[:10]} != dst={dst_hash[:10] or 'missing'})")
            drifted.append(label)
        else:
            dst.parent.mkdir(parents=True, exist_ok=True)
            dst.write_bytes(rendered)
            size_kb = len(rendered) / 1024
            print(f"SYNCED  {label} <- {rel_src} ({size_kb:.1f} KB, {src_hash[:10]})")
            updated.append(label)

    total = len(MANIFEST) + len(WORLD_MANIFEST)
    if check_only and drifted:
        print(f"\n{len(drifted)} target(s) drifted. Run: python scripts/sync_experiments.py", file=sys.stderr)
        return 1
    if not check_only:
        print(f"\nSync complete: {len(updated)} updated, {total - len(updated)} already up to date.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
