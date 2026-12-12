#!/usr/bin/env python3
"""Assemble 15 per-chunk Remotion JPEG sequences into 0-2827.
Chunk sizes [189, 189, 189, 189, 189, 189, 189, 189, 188, 188, 188, 188, 188, 188, 188] = 2828 frame (94,27 detik @30fps terkunci).
Input: <frames_dir>/bowo-frames-chunk-<N>/element-*.jpeg
Output: <out_dir>/frame-0000.jpeg ... frame-2827.jpeg
Keluar non-zero kecuali tepat 2828 frame ditemukan."""
import os, shutil, sys

CHUNK_SIZES = [189, 189, 189, 189, 189, 189, 189, 189, 188, 188, 188, 188, 188, 188, 188]
CHUNKS = 15
TOTAL_FRAMES = 2828

def main(frames_dir, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    total = 0
    offset = 0
    for chunk in range(CHUNKS):
        chunk_dir = os.path.join(frames_dir, f"bowo-frames-chunk-{chunk}")
        files = sorted(f for f in os.listdir(chunk_dir) if f.endswith(".jpeg"))
        if len(files) != CHUNK_SIZES[chunk]:
            print(f"chunk {chunk}: expected {CHUNK_SIZES[chunk]}, found {len(files)}", file=sys.stderr)
            sys.exit(1)
        for i, name in enumerate(files):
            shutil.copyfile(os.path.join(chunk_dir, name),
                            os.path.join(out_dir, f"frame-{offset + i:04d}.jpeg"))
            total += 1
        offset += CHUNK_SIZES[chunk]
    if total != TOTAL_FRAMES:
        print(f"expected {TOTAL_FRAMES}, got {total}", file=sys.stderr)
        sys.exit(1)
    print(f"assembled {total} frames -> {out_dir}")

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
