#!/usr/bin/env python3
"""Gabung frame chunk render pinjol jadi urutan frame-0000..frame-3623."""
import pathlib, shutil, sys
TOTAL = 3624
src = pathlib.Path("chunks"); dst = pathlib.Path("frames")
dst.mkdir(exist_ok=True)
files = []
for chunk in sorted(src.glob("chunk-*")):
    files += sorted(chunk.rglob("*.jpeg")) + sorted(chunk.rglob("*.jpg"))
files = sorted(set(files), key=lambda p: (p.parent.name, p.name))
if len(files) != TOTAL:
    print(f"GAGAL: {len(files)} frame, harus {TOTAL}"); sys.exit(1)
for i, f in enumerate(files):
    shutil.copy(f, dst / f"frame-{i:04d}.jpg")
print(f"OK {TOTAL} frame")
