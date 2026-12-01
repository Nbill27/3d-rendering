#!/bin/bash
# Full local render of PapuaShort (1800 frames, 1080x1920, 30fps) in 15 chunks x 120 frames.
# Resumable: a chunk whose 120 frames already exist on disk is skipped.
# Run from ~/workspace/PROJECT_API_DI_PAPUA/remotion with TEMP/TMP pointed at ~/workspace/remotion-tmp.
set -u
cd "$(dirname "$0")"
export TEMP=~/workspace/remotion-tmp TMP=~/workspace/remotion-tmp
LOG="renders/render.log"
mkdir -p renders
echo "=== render-all started $(date -u '+%Y-%m-%d %H:%M:%S UTC') ===" | tee -a "$LOG"
for chunk in $(seq 0 14); do
  start=$((chunk * 120))
  end=$((start + 119))
  dir=$(printf "renders/chunk-%02d" "$chunk")
  mkdir -p "$dir"
  # count existing frames for this range (filenames are zero-padded, width varies)
  have=$(ls "$dir"/element-*.jpeg 2>/dev/null | wc -l)
  if [ "$have" -eq 120 ]; then
    echo "chunk $chunk ($start-$end): already complete, skipping" | tee -a "$LOG"
    continue
  fi
  echo "chunk $chunk ($start-$end): starting $(date -u '+%H:%M:%S UTC') (have $have/120)" | tee -a "$LOG"
  npx remotion render src/index.ts PapuaShort "$dir" --sequence --image-format=jpeg --jpeg-quality=85 --frames="$start-$end" --timeout=300000 --concurrency=1 >> "$LOG" 2>&1
  rc=$?
  have2=$(ls "$dir"/element-*.jpeg 2>/dev/null | wc -l)
  echo "chunk $chunk ($start-$end): exit=$rc frames=$have2/120 finished $(date -u '+%H:%M:%S UTC')" | tee -a "$LOG"
  if [ "$rc" -ne 0 ] || [ "$have2" -ne 120 ]; then
    echo "CHUNK $chunk FAILED (exit=$rc, frames=$have2/120) — stopping driver" | tee -a "$LOG"
    exit 1
  fi
done
echo "=== render-all DONE $(date -u '+%H:%M:%S UTC') ===" | tee -a "$LOG"
total=$(ls renders/chunk-*/element-*.jpeg 2>/dev/null | wc -l)
echo "total frames on disk: $total / 1800" | tee -a "$LOG"
