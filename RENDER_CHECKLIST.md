# RENDER CHECKLIST - Candi Sukuh full render (branch `remotion-candisukuh`)

Staging folder: `~/workspace/candisukuh-render-staging/` (~19.8 MB total).
Target repo: https://github.com/Nbill27/3d-rendering - EXISTING branch
`remotion-candisukuh` (head 8821d5d at time of writing, fix4 stills push).

## STATUS: READY TO PUSH - all 22 stills pass QA

- Fix4 QA DONE 2026-12-06 ~15:10 WIB: all 6 fix4 stills PASS (8.0 each, avg 8.00).
  Rectangles GONE in all 6 shots; S12 lingga column ~27% visible height.
  Batch 1 avg 7.86, batch 2 final avg 7.91, OVERALL 7.89. 22/22 shots pass.
  Scores: `PROJECT_SEJARAH_10/03-candi-sukuh/remotion/stills/fix4/SCORES.md`.
- Rectangles root cause (proven by elimination read): 11 moss triangles from 2
  tread-moss patches on the T3 tread floated in mid-air (tz=1.33 vs 1m-deep tread).
  Fix4 clamps tz to faceZ[i]-0.45 and depth. Evidence:
  `remotion/stills/elim/ELIM_READ.md`, `remotion/stills/noink/DIAGNOSIS.md`,
  `remotion/SKILL_CHECKLIST.md` (fix4 record appended).

## Re-sync + verification DONE 2026-12-06 ~15:15 WIB (after fix4)

- `candisukuh/src/` re-synced from the project `remotion/src/` (rm + cp -r);
  `diff -r` clean, byte-identical. Changed vs draft staging: build.ts, ink.ts,
  story.ts, world.ts (fix rounds 1-4). CandiSukuh.tsx byte-identical to draft
  staging after the debug props were removed (they were the only changes since
  batch 1). Snapshot hashes (first 16 chars): story.ts 8e4317dfa7dda3b6,
  world.ts 34186132e4bf73af, CandiSukuh.tsx 484e913a50e88639, cast.ts 590f9a34e2d41252.
- Debug props REMOVED from CandiSukuh.tsx for a clean render: `inkDebug` and
  `debugHide` prop readers + their useMemo + `world.setDebugHide(hide)` +
  `fx.ink.debug = dbg` all deleted. `InkPass.debug` defaults to 0, so removing
  the assignment is safe. NOTE: the dead `World.setDebugHide()` method still
  exists in world.ts:706 (never called, inert, harmless); left in place to avoid
  touching the fix4 world.ts. No `debugHide` / `inkDebug` string remains in
  staged src (grep exit 1).
- Project tsc 0, eslint 0, `proj_candisukuh.py` PASS (all 22 mid-shot frames +
  sweeps) after the removal. Staged-copy tsc 0, eslint 0 (temporary
  `node_modules` symlink to the project target, removed afterwards).
- Audio round-trip: `cat candisukuh/audio/final_mix.wav.b64.part* | base64 -d`
  decodes to sha256 `d340caa51d05eb5fbaa6aa3ca40a471025b18282bdd7aeaa8bc91194c49f3f08`,
  73.000 s, matching `PROJECT_SEJARAH_10/03-candi-sukuh/audio/final_mix.wav`
  (14,016,044 bytes; base64 split into 13 parts of 1,482,108 bytes, last
  part 902,764 bytes, same part size as Borobudur/Keumalahayati).
  The parts ARE the final mix (VO + bed + SFX), NOT the VO-only mix.
- Karaoke (`remotion/karaoke.ass`, 75 Dialogue lines, 158 words, zero `\k`,
  zero em dash) is NOT in staging: it is burned locally after the render.
- Workflow YAML parses (PyYAML): jobs render + assemble, 15 chunks 0-14,
  render timeout 300, assemble timeout 30.
- Chunk math: 15 chunks x 146 frames = 2190 frames exactly (composition
  CandiSukuhShort, 1080x1920, 30 fps, 73.00 s, frame table LOCKED,
  Root.tsx durationInFrames 2190, story.ts TOTAL 2190). No partial chunk.
  Render artifact per chunk: `candisukuh-frames-chunk-<N>` (146 JPEGs each).
  Final artifact: `FINAL_CANDISUKUH` (`FINAL_CANDISUKUH.mp4`, ffmpeg CRF 18,
  AAC 192k, faststart, muxed with final_mix.wav).
- `candisukuh/scripts/assemble.py` RE-TESTED with a synthetic 15-chunk run
  (dummy JPEGs, correct chunk dir names `candisukuh-frames-chunk-<N>`):
  assembled 2190 frames, `frame-0000.jpeg` .. `frame-2189.jpeg`, exit 0.
- 0 em dash characters in any staged file.
- Staging total ~19.8 MB: audio parts 18,688,060 + src ~366k + fonts 555,520 +
  configs. Push in SPLIT commits (Orangutan lesson, max ~21.5 MB per commit):
  (1) audio parts 00-06, (2) audio parts 07-12, (3) code + assemble script +
  design docs + configs + fonts, (4) workflow LAST (triggers the run).
  NOTE: unlike the draft plan, commit (3) now REPLACES existing files on the
  branch (candisukuh/src/ is already there from the stills pushes); GitHub web
  upload replaces files in place, one directory per upload. Combined content
  identical, no other branch touched.

## Chunk table (15 chunks x 146 frames)

| Chunk | Frames | Artifact |
|---|---|---|
| 0 | 0-145 | candisukuh-frames-chunk-0 |
| 1 | 146-291 | candisukuh-frames-chunk-1 |
| 2 | 292-437 | candisukuh-frames-chunk-2 |
| 3 | 438-583 | candisukuh-frames-chunk-3 |
| 4 | 584-729 | candisukuh-frames-chunk-4 |
| 5 | 730-875 | candisukuh-frames-chunk-5 |
| 6 | 876-1021 | candisukuh-frames-chunk-6 |
| 7 | 1022-1167 | candisukuh-frames-chunk-7 |
| 8 | 1168-1313 | candisukuh-frames-chunk-8 |
| 9 | 1314-1459 | candisukuh-frames-chunk-9 |
| 10 | 1460-1605 | candisukuh-frames-chunk-10 |
| 11 | 1606-1751 | candisukuh-frames-chunk-11 |
| 12 | 1752-1897 | candisukuh-frames-chunk-12 |
| 13 | 1898-2043 | candisukuh-frames-chunk-13 |
| 14 | 2044-2189 | candisukuh-frames-chunk-14 |

## After the run SUCCEEDS

Parent downloads the FINAL_CANDISUKUH artifact via browser, then re-dispatch
the coordinator for: karaoke burn (ffmpeg, Poppins ExtraBold), 1fps sweep,
sync check 8/8, lite version, FINAL_VERIFY_REPORT.md, delivery of final + lite.
