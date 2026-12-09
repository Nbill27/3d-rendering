#!/usr/bin/env python3
"""Assemble the 15 per-chunk Remotion JPEG sequences into one global 0-2909 sequence.

Chunk scheme (2910 frames, LOCKED 2026-12-08 from wowo's Kira VO Whisper timings):
    chunks 0-14: 194 frames each (15 x 194 = 2910)
    total: 2910 frames.

Adapted from PROJECT_350TAHUN/remotion/scripts/assemble.py (350 numbers
2190 / 15x146). Re-locked 2026-12-09 for the full render: the phase-1
estimate was 3090 / 15x206, which is WRONG for the locked frame table
(TOTAL 2910 in story.ts). Do not revert to 3090.

Input layout (from actions/download-artifact, merge-multiple off):
    <frames_dir>/ujangkeju-frames-chunk-<N>/element-*.jpeg
Output:
    <out_dir>/frame-0000.jpeg ... frame-2909.jpeg

Frames are ordered by sorted filename within each chunk and indexed globally as
(cumulative offset of the chunk) + position, so the result is correct whether
Remotion names files by global frame number or 0-based within the rendered
range. Exits non-zero unless exactly 2910 frames are found.
"""

import os
import shutil
import sys

CHUNK_SIZES = [194] * 15
CHUNKS = 15
TOTAL_FRAMES = 2910


def main(frames_dir: str, out_dir: str) -> None:
    os.makedirs(out_dir, exist_ok=True)
    total = 0
    offset = 0
    for chunk in range(CHUNKS):
        chunk_dir = os.path.join(frames_dir, f"ujangkeju-frames-chunk-{chunk}")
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
