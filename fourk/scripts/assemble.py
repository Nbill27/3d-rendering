#!/usr/bin/env python3
"""Assemble the 15 per-chunk Remotion JPEG sequences into one global 0-3299 sequence.

Input layout (from actions/download-artifact, merge-multiple off):
    <frames_dir>/fourk-frames-chunk-<N>/element-*.jpeg   (220 files per chunk)
Output:
    <out_dir>/frame-0000.jpeg ... frame-3299.jpeg

Frames are ordered by sorted filename within each chunk and indexed globally as
chunk*220 + position, so the result is correct whether Remotion names files by
global frame number or 0-based within the rendered range. Exits non-zero unless
exactly 3300 frames are found (220 per chunk).
"""

import os
import shutil
import sys

FRAMES_PER_CHUNK = 220
CHUNKS = 15
TOTAL_FRAMES = 3300


def main(frames_dir: str, out_dir: str) -> None:
    os.makedirs(out_dir, exist_ok=True)
    total = 0
    for chunk in range(CHUNKS):
        chunk_dir = os.path.join(frames_dir, f"fourk-frames-chunk-{chunk}")
        files = sorted(f for f in os.listdir(chunk_dir) if f.endswith(".jpeg"))
        if len(files) != FRAMES_PER_CHUNK:
            print(
                f"chunk {chunk}: expected {FRAMES_PER_CHUNK} frames, "
                f"found {len(files)} in {chunk_dir}",
                file=sys.stderr,
            )
            sys.exit(1)
        for i, name in enumerate(files):
            global_index = chunk * FRAMES_PER_CHUNK + i
            shutil.copyfile(
                os.path.join(chunk_dir, name),
                os.path.join(out_dir, f"frame-{global_index:04d}.jpeg"),
            )
            total += 1
    if total != TOTAL_FRAMES:
        print(f"expected {TOTAL_FRAMES} frames, got {total}", file=sys.stderr)
        sys.exit(1)
    print(f"assembled {total} frames into {out_dir} (frame-0000.jpeg .. frame-3299.jpeg)")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
