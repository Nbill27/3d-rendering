#!/usr/bin/env python3
"""Assemble 15 per-chunk Remotion JPEG sequences into 0-3048.
Chunk sizes [204, 204, 204, 204, 203 x11] = 3049 frame (101,63 detik @30fps terkunci).
Input: <frames_dir>/rohman-frames-chunk-<N>/element-*.jpeg
Output: <out_dir>/frame-0000.jpeg ... frame-3048.jpeg
Keluar non-zero kecuali tepat 3049 frame ditemukan."""
import os, shutil, sys

CHUNK_SIZES = [204, 204, 204, 204] + [203] * 11
CHUNKS = 15
TOTAL_FRAMES = 3049

def main(frames_dir, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    total = 0
    offset = 0
    for chunk in range(CHUNKS):
        chunk_dir = os.path.join(frames_dir, f"rohman-frames-chunk-{chunk}")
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
