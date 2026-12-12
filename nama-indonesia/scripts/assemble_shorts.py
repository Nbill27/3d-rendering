#!/usr/bin/env python3
"""Assemble 8 per-chunk Remotion JPEG sequences into 0-1626.
Chunk plan: chunks 0-6 = 204 frames each, chunk 7 = 199 frames
(7 * 204 + 199 = 1627 frames, 54.233 s at 30 fps LOCKED).
Input: <frames_dir>/nama-indonesia-shorts-frames-chunk-<N>/element-*.jpeg
Output: <out_dir>/frame-00000.jpeg ... frame-01626.jpeg (5 digit).
Exits non-zero unless every chunk count matches and total is 1627."""
import os, shutil, sys

CHUNK_SIZES = [204] * 7 + [199]
CHUNKS = 8
TOTAL_FRAMES = 1627


def main(frames_dir, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    total = 0
    offset = 0
    for chunk in range(CHUNKS):
        chunk_dir = os.path.join(frames_dir, f"nama-indonesia-shorts-frames-chunk-{chunk}")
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
    if len(written) != TOTAL_FRAMES or written[0] != "frame-00000.jpeg" or written[-1] != "frame-01626.jpeg":
        print(f"output check failed: {len(written)} files", file=sys.stderr)
        sys.exit(1)
    print(f"assembled {total} frames -> {out_dir}")


if __name__ == "__main__":
    if len(sys.argv) != 3:
        print("usage: assemble_shorts.py <frames_dir> <out_dir>", file=sys.stderr)
        sys.exit(2)
    main(sys.argv[1], sys.argv[2])
