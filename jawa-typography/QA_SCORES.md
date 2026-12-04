# JAWA Typography Lyric Video - Contact Sheet QA

Project: `~/workspace/PROJECT_JAWA_TYPOGRAPHY/` - "Menungso Ora Toto" by Tekomlaku,
Claude typography style (reference: TikTok @repan.cc00 template, 20s, 8 segments).
Choreography: `choreography.js` (31.5s, 3780 frames @120fps, 8 segments + outro).
Linter: `lint_typography.mjs` - **ALL QUALITY GATES PASSED, 0 errors, 0 warnings**
(final run after fix round 2, 2026-12-04).

Ground truth: line timings measured from the reference TikTok's karaoke highlight
(see `~/workspace/PROJECT_JAWA/LYRICS.md`). Word timings derived by
`derive_word_timings.mjs`: karaoke-highlight anchors + syllable-weighted splits
snapped to vocal-envelope onsets (25 of 44 words snapped, 19 kept proportional).
faster-whisper NOT used (hallucinates on this track). 8 lyric lines (lines 2-9);
line 1 is not sung in the clip and is NOT in the video.

## Scores (self-QA bar: avg 8.0, minimum 7.5)

| # | Time | Moment | Score | Notes |
|---|------|--------|-------|-------|
| 1 | 1.20s | S1 NGANCANI (pop + grid) | 8.5 | Hero fully readable, final I kisses right edge; synthwave grid, chrome, small line all present |
| 2 | 4.00s | S2 WINGI (pan) | 8.5 | Pan line reads: PAS "S" peeks left, KOWE "KI" peeks right; small line clean |
| 3 | 6.30s | S2 JANJI (pan, keyword) | 9 | Cyan JANJI fully readable with glow; strongest pan frame |
| 4 | 8.20s | S3 JO (motif zoom) | 8 | Motif rows read as texture ("TAK TANG..."), JO giant; short word leaves void, style-consistent |
| 5 | 10.20s | S3 GONDELI (motif, keyword) | 8.5 | Cyan GONDELI fully readable over zoomed motif rows |
| 6 | 12.20s | S4 ATI (ticker) | 8.5 | Giant ATI, marquee top + bottom legible, cleanest frame |
| 7 | 15.00s | S5 KOWE (chroma) | 8.5 | RGB split on motif rows strong, hero fully readable, RANDUE cyan in small line |
| 8 | 19.80s | S6 MBOK (outline) | 8.5 | Outline-only hero over solid word reads clearly (keyword SEPELEKE lands 20.17s) |
| 9 | 23.50s | S7 SING (glitch) | 8.5 | Glitch slices visible, SING readable |
| 10 | 26.50s | S8 NCEN (loud maroon) | 8 | Maroon + red echo strong; NCEN smaller than other heroes (short word, fit-width sizing), more void |
| 11 | 27.45s | S8 TOTO (white flash) | 9 | Dark TOTO on white with red echo, fully readable; the money shot lands |
| 12 | 29.80s | Outro (circles) | 8.5 | MENUNGSO / ORA TOTO fully readable, TEKOMLAKU cyan, circles visible, visualizer faded out |

Average 8.5, minimum 8.0. **QA bar met.**

Extra frames verified (not in the 12):
- 25.45s dark beat: pure black + ONLY the thick vertical white bar, exactly as specified.
- 27.60s post-flash maroon TOTO: cyan TOTO with red echo + glow on maroon, fully
  readable, edges kissing the frame; strongest frame of the set.

## Fix rounds

Fix round 1 (hero over-crop, batch 1 avg ~7.3):
- Root cause: `heroFontSize` clamped font size to a 250px floor, so long words
  (NGANCANI, GONDELI, TOTO) rendered wider than the 1250px target and were
  cropped to unreadable fragments ("GANCA", "OTO"). Pan used 300px type, so
  the active word alone filled the frame and neighbours vanished.
- Fix: fit-width sizing with a 120px floor, target width 1000px, grow 0.26 to
  0.12, loud pop easeOutBack to easeOutCubic, pan type 300px to 210px,
  motif rows 185px to 150px. All heroes now read fully with at most an
  edge-kiss; the deliberate crop survives only as a slight edge touch.

Fix round 2 (outro + visualizer, batch 2 re-check):
- Outro title "MENUNGSO" at 190px was cropped both sides (1197px wide).
  Reduced to 150px (945px), now fully readable.
- Visualizer flatlined to a dotted row during the silent outro (rms ~ 0).
  Visualizer now fades out 27.85-28.60s.

## Notes
- No console/WebGL errors during any capture run.
- Dark beat (25.30-25.65) hides chrome and visualizer by design: only the bar.
- White flash (27.38-27.53) inverts the loud frame: white bg, dark hero, red echo.
- NCEN (frame 10) is the honest weak spot: fit-width sizing makes short words
  smaller than long ones, so the loud segment's early words feel less huge than
  TOTO. Accepted: TOTO is the climax and lands at full size; forcing a fixed
  font size would re-break MENUNGSO (630px at 100px, the longest loud word).
- No full render run (per brief: stills approval first). `render_120fps.mjs`
  and `tiktok_prep.mjs` are ready and mirror the VS Code project.
