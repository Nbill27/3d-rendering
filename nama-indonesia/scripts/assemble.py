#!/usr/bin/env python3
"""Assemble 24 per-chunk Remotion JPEG sequences into 0-8136.
Chunk plan: chunk 0 = 340 frames (0-339), chunks 1-23 = 339 frames
each (340 + 23 * 339 = 8137 frames, 271.233 s at 30 fps LOCKED).
Input: <frames_dir>/nama-indonesia-frames-chunk-<N>/element-*.jpeg
Output: <out_dir>/frame-00000.jpeg ... frame-08136.jpeg (5 digit).
Exits non-zero unless every chunk count matches and total is 8137."""
import os, shutil, sys

CHUNK_SIZES = [340] + [339] * 23
CHUNKS = 24
TOTAL_FRAMES = 8137


def main(frames_dir, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    total = 0
    offset = 0
    for chunk in range(CHUNKS):
        chunk_dir = os.path.join(frames_dir, f"nama-indonesia-frames-chunk-{chunk}")
        if not os.path.isdir(chunk_dir):
            print(f"chunk {chunk}: directory missing: {chunk_dir}", file=sys.stderr)
            sys.exit(1)
        files = sorted(f for f in os.listdir(chunk_dir) if f.endswith(".jpeg"))
        if len(files) != CHUNK_SIZES[chunk]:
            print(f"chunk {chunk}: expected {CHUNK_SIZES[chunk]}, found {len(files)}", file=sys.stderr)
            sys.exit(1)
        for i, name in enumerate(files):
            shutil.copyfile(os.path.join(chunk_dir, name),
                            os.path.join(out_dir, f"frame-{offset + i:05d}.jpeg"))
            total += 1
        print(f"chunk {chunk}: {len(files)} frames -> frame-{offset:05d}..frame-{offset + len(files) - 1:05d}")
        offset += CHUNK_SIZES[chunk]
    if total != TOTAL_FRAMES:
        print(f"expected {TOTAL_FRAMES}, got {total}", file=sys.stderr)
        sys.exit(1)
    written = sorted(f for f in os.listdir(out_dir) if f.endswith(".jpeg"))
    if len(written) != TOTAL_FRAMES or written[0] != "frame-00000.jpeg" or written[-1] != "frame-08136.jpeg":
        print(f"output check failed: {len(written)} files, "
              f"first={written[0] if written else None}, last={written[-1] if written else None}",
              file=sys.stderr)
        sys.exit(1)
    print(f"assembled {total} frames -> {out_dir}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("usage: assemble.py <frames_dir> <out_dir>", file=sys.stderr)
        sys.exit(2)
    main(sys.argv[1], sys.argv[2])
