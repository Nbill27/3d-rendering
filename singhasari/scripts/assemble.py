#!/usr/bin/env python3
"""Assemble the 15 per-chunk Remotion JPEG sequences into one global 0-3182 sequence.

Chunk scheme (3183 frames do not divide evenly by 15):
    chunks 0-13: 212 frames each (14 x 212 = 2968)
    chunk 14:    215 frames (frames 2968-3182)
    total: 3183 frames.

Input layout (from actions/download-artifact, merge-multiple off):
    <frames_dir>/singhasari-frames-chunk-<N>/element-*.jpeg
Output:
    <out_dir>/frame-0000.jpeg ... frame-3182.jpeg

Frames are ordered by sorted filename within each chunk and indexed globally as
(cumulative offset of the chunk) + position, so the result is correct whether
Remotion names files by global frame number or 0-based within the rendered
range. Exits non-zero unless exactly 3183 frames are found.
"""

import os
import shutil
import sys

CHUNK_SIZES = [212] * 14 + [215]
CHUNKS = 15
TOTAL_FRAMES = 3183


def main(frames_dir: str, out_dir: str) -> None:
    os.makedirs(out_dir, exist_ok=True)
    total = 0
    offset = 0
    for chunk in range(CHUNKS):
        chunk_dir = os.path.join(frames_dir, f"singhasari-frames-chunk-{chunk}")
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
    print(f"assembled {total} frames into {out_dir} (frame-0000.jpeg .. frame-3182.jpeg)")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
