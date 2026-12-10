# MOTION QA FIX 1 - Surabaya 1945 (story_video_studio test, Day 1)
# 2 s around each changed cut, 10 fps, 20 frames per cut (340 frames,
# rendered locally). Metric: mean abs frame-to-frame diff on a 135x240
# grayscale downscale. The cut sits between the frame just before the cut
# time and the first frame at/after it, so the cut diff index is 9 or 10
# depending on the fractional part of the cut time (round-1 report assumed
# 9 always; the boundary convention is corrected here). A pop is a spike
# away from the cut boundary; the cut itself must be one single-frame spike.
# Caption changes, sticker pops, the shell flash and the end-card spring
# are scheduled events, not pops.

## Results (pre med/max | CUT | post med/max)
- cut 01 @ 4.76s hook->job: 0.60/2.20 | CUT 10.1 | 1.60/10.1. Post spike at
  diff 18 is the NEXT cut (5.54s) inside the window. Clean.
- cut 02 @ 26.52s rule4->empty street: 1.60/5.10 | CUT 9.6 | 0.50/0.70.
  Clean hard cut (round-1 called diff 10 a caption change; with the
  corrected boundary it IS the cut).
- cut 03 @ 28.42s empty->patrol: 0.65/2.40 | CUT 9.9 | 0.55/1.00. Clean.
- cut 04 @ 36.95s siren->square run: 0.45/2.80 | CUT 11.1 | 0.40/0.60.
  Clean. This is the D1 fix: the black lamp shot is gone, hard cut from
  the look-up shot straight to the run; no dark frame anywhere.
- cut 05 @ 41.48s run->shell: 0.50/4.40 | CUT 130.0 | 10.70/12.00.
  Huge cut diff is the shell flash (full-screen warm overlay) + camera
  shake; post diffs stay high while the flash decays. Intended. Clean.
- cut 06 @ 49.54s brother->clock run: 0.40/2.40 | CUT 3.7 | 0.50/2.50.
  Calmer than round 1 (8.03/12.27): run shot 2 now uses a fixed camera
  on the square set instead of tracking, so the hero traverses the frame
  instead of pumping in place. Clean.
- cut 07 @ 58.80s officer->rule4 repeat: 1.15/3.30 | CUT 10.3 | 4.70/9.10.
  Post elevation 0.5 s is the RULE #4 sticker popping in (it appears one
  10-fps frame after the cut) plus the caption cycle and the hero walking.
  Frames f00588/f00590 viewed by eye: hero continuous, mid-stride, no
  jump. Clean.
- cut 08 @ 63.19s street->room: 1.55/4.30 | CUT 38.4 | 0.45/1.60. Clean.
- cut 09 @ 71.76s paper->twist close: 0.45/1.10 | CUT 59.8 | 2.30/3.60.
  Clean.
- cut 10 @ 82.49s room->post: 3.30/7.60 | CUT 48.0 | 1.05/3.10.
  Elevated pre diffs are the rule-2 sticker fading out (81.55-82.05s).
  Clean. This is the D3 fix: hero now walks RIGHT toward the door.
- cut 11 @ 88.47s siren stops: 0.95/3.00 | CUT 20.6 | 0.45/0.60. Clean.
- cut 12 @ 97.14s post->end card: 1.10/27.70 | CUT 22.9 | 1.35/17.20.
  Pre spike at diff 2 is the lighter-shot cut (96.27s) inside the window;
  post spike at diff 12 is the end-card spring mid-flight. Intended. Clean.
- cut 21 @ 53.94s run2->brother (extra, fix1): 0.50/2.80 | CUT 9.3 |
  0.90/1.10. Clean.
- cut 22 @ 73.50s twist (extra, fix1): 3.20/3.50 | CUT 80.1 | 0.90/2.30.
  Clean.
- cut 23 @ 79.05s room->rule2 repeat (extra, fix1, OLD camera): 0.85/2.60
  | CUT 45.2 | 4.60/6.30. Post elevation is the RULE #2 sticker popping
  in plus caption cycle. Frames f00791/f00792 viewed by eye: identical
  composition, no jump. SUPERSEDED by cut 32 below: the shot camera was
  changed after this render (hero head was cut off at the right edge).
- cut 24 @ 92.85s post walk 2 (extra, fix1): 0.55/1.90 | CUT 22.3 |
  0.85/2.90. Clean. D3 fix: hero walks RIGHT toward the door.
- cut 25 @ 96.27s post->lighter (extra, fix1): 1.00/3.40 | CUT 27.7 |
  1.15/3.10. Post spike at diff 19 is the end-card spring (97.14s)
  inside the window. Clean.
- cut 31 @ 67.03s room->paper open (extra, fix1 re-render): 0.55/2.60 |
  CUT 21.7 | 0.60/0.70. Clean. Camera pulled back, hero moved left,
  lean reduced; hero now fully in frame.
- cut 32 @ 79.05s room->rule2 repeat (extra, fix1 re-render, NEW camera):
  0.85/2.60 | CUT 38.0 | 4.60/6.40. Same sticker-pop + caption pattern
  as cut 23. Clean. Hero head now fully in frame (verified at 80.5s).

## Verdict: 19/19 cuts clean (17 original + 2 re-renders), no unexpected pops.
Every flagged spike traces to a scheduled event (next cut, caption change,
sticker pop, shell flash, end-card spring), never to a frozen frame, a
teleport, or a pose snap. The two room shots re-framed after the first
motion pass (67.03, 79.05) were re-rendered and re-checked (cut 31, 32).
