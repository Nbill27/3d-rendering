#!/usr/bin/env python3
"""Assemble the 17 per-chunk Remotion JPEG sequences into one global 0-1971 sequence.

Chunk scheme (1972 frames, LOCKED 2026-12-11 from wowo's Kira VO Whisper timings):
    chunks 0-16: 116 frames each (17 x 116 = 1972)
    total: 1972 frames, 65.7333 s at 30 fps.

Adapted from 04-blambangan/remotion/scripts/assemble.py (2355 / 15x157).
17 chunks because 1972 = 17 x 116 exactly, so no chunk is a different size;
the parallel-chunk pattern already proved itself (VOC/Blambangan runs).

Input layout (from actions/download-artifact, merge-multiple off):
    <frames_dir>/nagarakretagama-frames-chunk-<N>/element-*.jpeg
Output:
    <out_dir>/frame-0000.jpeg ... frame-1971.jpeg

Frames are ordered by sorted filename within each chunk and indexed globally as
(cumulative offset of the chunk) + position, so the result is correct whether
Remotion names files by global frame number or 0-based within the rendered
range. Exits non-zero unless exactly 1972 frames are found.
"""

import os
import shutil
import sys

CHUNK_SIZES = [116] * 17
CHUNKS = 17
TOTAL_FRAMES = 1972


def main(frames_dir: str, out_dir: str) -> None:
    os.makedirs(out_dir, exist_ok=True)
    total = 0
    offset = 0
    for chunk in range(CHUNKS):
        chunk_dir = os.path.join(frames_dir, f"nagarakretagama-frames-chunk-{chunk}")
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
    print(f"assembled {total} frames -> {out_dir}")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
