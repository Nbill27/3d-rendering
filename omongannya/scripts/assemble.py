#!/usr/bin/env python3
"""Assemble the 15 per-chunk Remotion JPEG sequences into one global 0-4423 sequence.

Chunk scheme (4424 frames, HYBRID v3 LOCKED FROM WHISPER, LOCKED_TIMING.md):
    chunks 0-13: 295 frames each
    chunk 14:    294 frames
    total: 14 x 295 + 294 = 4424 frames, 147.48 s at 30 fps.

4424 does not divide evenly by 15 (4424 / 15 = 294.93), so the last chunk
is one frame shorter. Do NOT "fix" this to 15 x 295 (4425) or 15 x 294
(4410): the locked total is 4424 frames (story.ts TOTAL, Root.tsx
durationInFrames 4424, frames 0-4423).

Adapted from PROJECT_VOC/remotion/scripts/assemble.py (2280 / 15x152),
which was adapted from PROJECT_UJANGKEJU/remotion/scripts/assemble.py
(2910 / 15x194). Same 15-parallel pattern, already proved on run
48205305942 (Ujangkeju 15/15) and the VOC full render.

Input layout (from actions/download-artifact, merge-multiple off):
    <frames_dir>/omongannya-frames-chunk-<N>/element-*.jpeg
Output:
    <out_dir>/frame-0000.jpeg ... frame-4423.jpeg

Frames are ordered by sorted filename within each chunk and indexed globally as
(cumulative offset of the chunk) + position, so the result is correct whether
Remotion names files by global frame number or 0-based within the rendered
range. Exits non-zero unless exactly 4424 frames are found.
"""

import os
import shutil
import sys

CHUNK_SIZES = [295] * 14 + [294]
CHUNKS = 15
TOTAL_FRAMES = 4424


def main(frames_dir: str, out_dir: str) -> None:
    os.makedirs(out_dir, exist_ok=True)
    total = 0
    offset = 0
    for chunk in range(CHUNKS):
        chunk_dir = os.path.join(frames_dir, f"omongannya-frames-chunk-{chunk}")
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
