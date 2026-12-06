#!/usr/bin/env python3
"""Assemble the 15 per-chunk Remotion JPEG sequences into one global 0-1735 sequence.

Chunk scheme (1736 frames, LOCKED 2026-12-06 from Whisper VO):
    chunks 0-13: 116 frames each (14 x 116 = 1624)
    chunk 14: 112 frames (1624-1735)
    total: 1736 frames.

Adapted from candisukuh-render-staging/candisukuh/scripts/assemble.py
(same logic, Ijen numbers and artifact names).

Input layout (from actions/download-artifact, merge-multiple off):
    <frames_dir>/ijen-frames-chunk-<N>/element-*.jpeg
Output:
    <out_dir>/frame-0000.jpeg ... frame-1735.jpeg

Frames are ordered by sorted filename within each chunk and indexed globally as
(cumulative offset of the chunk) + position, so the result is correct whether
Remotion names files by global frame number or 0-based within the rendered
range. Exits non-zero unless exactly 1736 frames are found.
"""

import os
import shutil
import sys

CHUNK_SIZES = [116] * 14 + [112]
CHUNKS = 15
TOTAL_FRAMES = 1736


def main(frames_dir: str, out_dir: str) -> None:
    os.makedirs(out_dir, exist_ok=True)
    total = 0
    offset = 0
    for chunk in range(CHUNKS):
        chunk_dir = os.path.join(frames_dir, f"ijen-frames-chunk-{chunk}")
        files = sorted(f for f in os.listdir(chunk_dir) if f.endswith(".jpeg"))
        if len(files) != CHUNK_SIZES[chunk]:
            print(
                f"chunk {chunk}: expected {CHUNK_SIZES[chunk]} frames, "
                f"found {len(files)} in {chunk_dir}",
                file=sys.stderr,
            )
            sys.exit(1)
        for i, name in enumerate(files):
            global_index = offset + i
            shutil.copyfile(
                os.path.join(chunk_dir, name),
                os.path.join(out_dir, f"frame-{global_index:04d}.jpeg"),
            )
            total += 1
        offset += CHUNK_SIZES[chunk]
    if total != TOTAL_FRAMES:
        print(f"expected {TOTAL_FRAMES} frames, got {total}", file=sys.stderr)
        sys.exit(1)
    print(f"assembled {total} frames into {out_dir} (frame-0000.jpeg .. frame-1735.jpeg)")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
