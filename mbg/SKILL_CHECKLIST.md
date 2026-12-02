# SKILL CHECKLIST - "MBG" (Makan Bergizi Gratis, 148 s)

Project: ~/workspace/PROJECT_MBG/. Motion skills applied in order,
checked off as each step is done. Do not skip ahead: stills first,
scored one by one, render only when approved.

## Checklist (in order)

- [x] Facts first: 50.059 orang terdampak dugaan keracunan dalam 560
  kejadian, 36 provinsi, 245 kab/kota, data surveilans Kemenkes per
  2 September 2026 dikutip rapat DPR 3 September 2026. Nuance locked:
  orang terdampak (bukan hanya anak), dugaan (bukan terkonfirmasi lab).
  APBN 2026 MBG Rp335 triliun = pagu Rp268 triliun + standby Rp67
  triliun, target 82,9 juta penerima. No other figures, no company or
  kitchen named. See script.md.
- [x] Script + VO timed: 30 sentences, VO audio/mix.wav 148.11 s,
  wowo's own voice, source
  Generated_Audio_December_02__2026_-_2_41PM.wav, 24 kHz mono. No TTS.
  Whisper timings live in remotion/whisper_mix.json and audio/cues.md;
  the script wins over Whisper mishearings. Note: sentence 26
  "Pajak rakyat" corrects the VO slip "Pajak raykat".
- [x] Shot list: 40 content shots + closing card, STORYBOARD.md and
  remotion/SHOTLIST.md. Frame ranges MEASURED from audio/cues.md
  (faster-whisper word timestamps, 39 segments, 337 words): TOTAL 4514
  frames (150.47 s), last word ends f4433, closing card f4444-4514.
  Splits: VO09 at "335" (f1504), VO24/VO25 at "tapi" (f3717), VO26 at
  "dan" (f3854).
- [x] Scenes coded in Remotion (story.ts, toon.ts, lights.ts, world):
  new cast (CHAR_NARATOR_WARGA teal-green, CHAR_ANAK_SD red-white,
  CHAR_ANAK_2 pramuka khaki, CHAR_IBU mustard, CHAR_GURU batik,
  CHAR_PETUGAS_DAPUR background only), new school world (school,
  kitchen, clinic, lunch table, number board, dilapidated block),
  light phases morning / midday / golden. No fire, no smoke, no GLB,
  no pasted images, no generative AI.
- [ ] Stills first, 4-6 per batch, scored one by one (batches in
  remotion/SHOTLIST.md). Render only when approved.
- [ ] Render in GitHub Actions, 15 parallel jobs. NOT YET.
- [ ] Assemble + subtitles: karaoke subtitles at the top, max 3 words
  visible, per-word-state events (NO \k tags), timing measured from
  audio with Whisper. NOT YET.
- [ ] Final frame-by-frame check before delivery. NOT YET.

## Build log

- 2026-12-02: Scaffold + docs drafted (script.md, CHARACTER_BIBLE.md,
  ENVIRONMENT_BIBLE.md, STORYBOARD.md, remotion/SHOTLIST.md,
  remotion/SKILL_CHECKLIST.md). Shot list and storyboard use placeholder
  even-split timings (TIMING TBD); exact frame boundaries pending
  whisper timings from remotion/whisper_mix.json and audio/cues.md.
  No code written, no stills rendered, no render triggered.
- 2026-12-02: VO measured (whisper_mix.json, 39 segments, 337 words,
  duration 148.11 s, last word "tepat." ends 147.78 s). audio/cues.md
  written with the 30-sentence alignment; Whisper mishearings noted
  ("dugan" for "dugaan", "pacak" for "Pajak", "sepember", "Wangnya"),
  script wins. Frame table replaced with measured boundaries in
  STORYBOARD.md and remotion/SHOTLIST.md. Code written: story.ts
  (41 shots, TOTAL 4514, cameras for shots 1-6, generic placeholders
  for 7-41), toon.ts (6 new MBG outfits), lights.ts (morning/midday/
  golden), world.ts (school complex: school + terrace + desks,
  kitchen + steam, clinic + bench, old block, lunch table, two number
  boards, gate, road, houses, hills), cast.ts (staging shots 1-6,
  placeholder narrator for 7-41), Mbg.tsx + Root.tsx (MbgShort, 4514 f,
  top label "INDONESIA • 2026", closing card #GENERASIEMAS proposed).
  tsc --noEmit exit 0. No em dash anywhere in src. Batch 1 stills
  rendering (shots 01-06, f36/f132/f257/f375/f459/f554).
- 2026-12-02: Batch 1 first pass QC (scores 6, 4, 5, 5, 6, 4/10).
  ENGINE BUG: Fx.bind() in cast.ts never assigned the multiply blob
  material, so every contact/shadow blob rendered as an opaque white
  quad under every character. Fixed by copying the 4K Fx.bind()
  (|blob| key -> this.blob material, renderOrder 0.5, no mipmaps).
  WORLD: school sign font 84px overflowed its 1024px texture, so the
  text read cut at both edges; now 62px. Kitchen shade tree moved from
  (22, 8.5) to (38, 8.5) so it no longer hides the kitchen door, sign
  and staff. West foreground bush moved (-14, -1.5) -> (-17, -2.5).
  Terrace desks (-8, -5, -2) -> (-7, -5, -3). CAMERAS (verified with
  scripts/proj_check_mbg.py): shot 1 closer (narrator 0.36 -> 0.43 of
  frame height); shot 2 pulled back, narrator moved to (-27.5, 6) so he
  is no longer cut at the left edge and the clinic sign/door/bench fit;
  shot 3 reframed to a lower high angle, teacher at the third desk
  (-3, 11.6), children at (-7, -5, 11.1); shot 4 look shifted east,
  narrator at (17, 2), kitchen sign/door/staff in frame; shot 5 camera
  moved east so the data board stays out of frame behind the face
  close-up; shot 6 rebuilt as a tracking shot from the north-east
  (camera z = kidZ + 3) so all four people and the west gate pillar
  fit, mother at (-3.5, 0.5). STAGING: shot 1 passerby tophat (2) ->
  bonnet (5); queue citizen tophat (8) -> bonnet (7); shot 1 kid1
  (-8, 6.3) -> (-7, 6.3). Docs updated (ENVIRONMENT_BIBLE batch 1 fix
  log, STORYBOARD/SHOTLIST shot 3 teacher at the third desk). Batch 1
  re-rendering after the fixes.
- 2026-12-02: Batch 1 fix round 2 (parent feedback, wowo chose "fix the
  defects first", first-version scores 6, 5, 5, 6, 6, 7/10, avg 5.8).
  TIMING VERIFIED FIRST: whisper_mix.json is real faster-whisper output
  on audio/mix.wav (39 segments, 337 words, 148.11 s); STORYBOARD.md
  frame table is the measured one (matches story.ts 41/41); the stale
  "TIMING TBD / placeholder" header note was removed. WORLD: clinic
  path x -31.5..-28.5, z -2..9.5 added; kitchen crate (35, 9.3) ->
  (33.5, 9.3); terrace column -8 -> -10, then the column at x 0 removed
  (it stood in front of the door and hid part of the school sign);
  school sign x 0 -> 1. CAMERAS: shot 3 rebuilt low (y 1.2, look down,
  sign above the frame); shot 4 moved north (z 1, look 21.5, 7); shot 5
  from the north looking south (boards behind the camera); shot 6
  reverted to the east profile (the north-east tracking shot lost the
  school, flag and budget board). STAGING: shot 3 narrator added at
  (-4, 7) pointing at the children, kid1 (-6.5, 11.1), kid2 (-6, 11.1),
  teacher (-3.5, 11.6); shot 4 narrator (19, 5) facing left, point arm
  removed (it extends to the image's right, away from the kitchen, and
  read as a wave), staff in the doorway (29.5, 9.5); shot 5 expression
  stern from f448 (never a smile), passerby on the road east (10, -4);
  shot 6 mother in the yard (-6, 2). SCORES after round 2: 8, 7, 7, 7,
  8, 8/10, avg 7.5, no shot below 7, no cut signs, no narrator out of
  frame. Dark share 3.5-10.8% (all under 25%). tsc --noEmit exit 0.
  Batch 1 ready for wowo's check; batch 2 only after approval.
- 2026-12-02: Character differentiation pass (wowo: "karakternya samaa
  semuanya", chose "bedakan karakternya dulu"). CHARACTER_BIBLE.md
  rewritten with silhouette rules (1-second test, relative heights,
  head shapes, hair, one big accessory per character). TOON: new builds
  tall/slim/round/kidSmall/kidTall in BUILD; Outfit fields headWide,
  headTall, hairStyle (sidepart/bun/bob), browW, glasses, backpack,
  scarf, apron, pattern (batik); head scaling in bodyFront/bodySide;
  glasses in faceFront/faceSide; hairnet + sidepart fringe + top bun +
  bob panels + straw wide-brim hat in hatOn; backpack straps + side
  peeks (front) and back pack (side), neckerchief triangle, apron
  clipped to torso, batik diamonds; bodySide torso width now
  Bd.tw * 0.4 * W; townsfolk rewritten to 3 silhouettes, all skin
  #8A5A3B (straw-hat stout man, slim cap man, bonnet round woman).
  Outfits: NARATOR_WARGA tall 1.84 m sidepart browW 1.7; ANAK_SD
  kidSmall 1.13 m blue backpack; ANAK_2 kidTall 1.19 m neckerchief +
  green backpack; IBU_MBG round 1.58 m top bun browW 0.8; GURU slim
  1.73 m bob + glasses + batik; PETUGAS_DAPUR stout blue-grey + white
  apron + hairnet. CAST: kidEat/terrace scoop target 460 -> 565 (new
  kid mouth height); shot-1 passerby (-7, 6) -> (-8, 6.5) (sx 0.83,
  clear of narrator's head); kitchenStaff (29.5, 9.5) -> (27, 8.0) in
  front of the counter (32.8 projected off the left edge: this camera
  maps east to screen-left). proj_check_mbg.py heights updated to the
  new values. tsc --noEmit exit 0. Stills re-rendered (shot 5 needs
  --timeout=120000, DOF close-up ~40 s). SCORES after differentiation:
  7, 7, 8, 7, 8, 8/10, avg 7.5, no shot below 7. Empty foreground
  shots 01-04 (35-45%) STILL PENDING, not part of this pass.
- 2026-12-02: Empty-foreground fix, two rounds (wowo chose "perbaiki dulu
  yang kosong"). STORY: shot 1 camera closer + lower (narrator 0.36 ->
  0.44); shot 2 camera to the EAST side of the clinic path (-26, 2),
  narrator 0.15 -> 0.41 (2D cards always face the camera, so the side
  change shows no backs); shot 3 camera pushed in to z 2.5, tilted up
  (narrator 0.35 -> 0.49, lunch table fills the lower frame); shot 4
  camera closer, look east, fov 56 (narrator 0.31 -> 0.42); shot 5 small
  dolly-in (narrator 0.43 -> 0.48); shot 6 unchanged. WORLD: lunch-table
  dressing (jug, book stack, fruit), two wall posters (JADWAL PIKET,
  PENGUMUMAN / UPACARA SENIN), clinic flower cluster, two yard crates.
  Round 1 scored 7, 6, 6, 6, 8, 8: the clinic bush (3 m from the camera)
  and the yard crates (3.2 m) overshot as giant blobs/blocks, and the new
  framings hid a child in shots 2 and 3; NOT accepted. Round 2: clinic
  bush REMOVED (no in-frame bush spot in the narrow portrait FOV that
  does not hide someone's legs); crates moved to (21, 5.5) / (22.5, 6.5),
  ~6 m away; posters shrunk to 0.8x0.5 and moved inward (neither cut);
  clinic kid (-28.5, 8.0) -> (-29.0, 7.2), same person/order (also
  shot 19); shot-3 pramuka kid (-6, 11.1) -> (-5, 11.1), behind the
  second desk. FOUND: the six school front-wall windows were at z 11.98,
  embedded INSIDE the front wall (11.9..12.1), so they never rendered;
  moved to z 11.88 (in front of the wall face, like the sign) and now
  show in shots 1, 3, 6. proj_check_mbg.py kept in sync (cameras +
  kid positions). tsc --noEmit exit 0. Stills re-rendered (shot 5 needs
  --timeout=120000). SCORES after empty-foreground fix: 7, 7, 8, 7, 8,
  8/10, avg 7.5, no shot below 7, empty max ~25% in every shot (shots
  01, 04, 05 at ~23-25%, borderline), 3 layers read in every shot.
  Batch 1 ready for wowo's check; batch 2 only after approval.
- 2026-12-02: Batch 2 (shots 07-12) implemented, two fix rounds.
  STORY: real cameras for 7-12 (generic placeholders replaced; loop now
  fills 13-40 only), glide keys 20 f before each mid-shot still frame
  (S7 f711, S8 f860, S9 f1027, S10 f1175, S11 f1251, S12 f1323); DOF
  entry for shot 10 (cInf 10, focus [10, 1.4, 5], f1139-1211), like
  shot 5. WORLD: data board texture gained a 4th line "SEPTEMBER 2026"
  (px 80; lines now 100/95/95/80), so shot 09 reads the date fully;
  also affects shots 26, 34. ENVIRONMENT_BIBLE.md updated. CAST: new
  kidQuiet helper (arms hang, head bowed, nervous, no scoop); shot 7
  child on the SOUTH side of the table (-6, 4.2, full body visible),
  narrator (-5, 3.2) leaning in, teacher (-3.5, 6.3); shot 8 narrator
  (10, 1) + passerby (8, 10); shot 9 narrator (10.2, 5.5) at the
  board's west edge; shot 10 narrator (10, 5) close-up, passerby
  (10.15, 8); shot 11 narrator (51, 4), camera EAST of the block
  (55, -3) -> (55, -2), look (48, 2.2, 10), fov 48 -> 46; shot 12
  narrator (-12, 1) + passerby (-12.9, 10). Cameras verified first
  with scripts/proj_check_b2.py (projection replica of story.ts).
  FOUND in round 1: hold targets inside the torso's edge read as a
  hanging arm / hand on the belly; targets must clear the torso edge
  ([500, 470] right arm, [100, 470] left arm) to read as a reach.
  FOUND in round 1: from any south-west camera the shade tree at
  (43, 8.5) covers the old block's crack and front wall; the east
  camera puts the tree out of frame. First pass scored 5, 7, 7, 7, 4,
  7 (avg 6.5, not accepted); round 1 fixed shot 7 and the holds but
  shot 11 got worse (tree bigger); round 2 fixed the holds and shot
  11. tsc --noEmit exit 0. Stills re-rendered (shot 10 needs
  --timeout=120000). SCORES after fix round 2: 8, 8, 8, 8, 7, 8/10,
  avg 7.8, no shot below 7. Residuals: bottom ~35% empty paving in
  shots 08, 09, 12 (board needs ~11 m to fit whole, ground band
  inherent, same defect class as approved batch-1 shots 01/04/05);
  shot 11 grass field ~30%, crack partly behind the narrator's head,
  door cut at the right edge; shot 07 green "RI" sign edge cut at the
  top-left, ~25% empty paving. Batch 2 ready for wowo's check; batch 3
  only after approval.

## Batch 2 fix round 3 (2026-12-02, after parent scores 7, 7, 7, 8, 6, 7, avg 7.0)
- story.ts: shot 07 cameras look -5 -> -5.9 (sign's west end exits the frame); trio
  re-staged west (narrator -5.8, child -6.9, teacher -4.6). Shot 11 cameras look
  48 -> 47.3 (toward the door, ~2 deg).
- world.ts: shot 07 fruit spheres to the table's east end (x -2.9/-2.75/-3.0);
  hopscotch courts at (-6.4, 2.0) lunch yard, (11.0, 1.6) data board yard,
  (-14.2, 1.6) budget board yard; yard lines (11.8, 1.2), (-13.8, 1.2); potted
  shrubs (12.5, 5.0), (-13.5, 5.0). Shot 11 crack (46, 2.2) -> (45.3, 1.4),
  0.08 -> 0.16 m wide, #3A322A -> #241C14, rot 0.5 -> 0.6. Shot 11 grass fill:
  bushes (52, 2), (52.5, 3), then re-spread to (51, 2), (52.5, 3), (49, 6.5).
- cast.ts: shot 08 passerby x0 8 -> 8.4 (head sx 0.686 at f860); shot 10 passerby
  x0 10.15 -> 10.5 (head sx 0.238 at f1175). Shot 12 passerby unchanged.
- FOUND in round 3: the shot-11 black rod WAS the wall crack itself (0.08 m wide
  crack at (46, 2.2, 9.96) projected behind the narrator's head, lower half hidden
  so the upper half stuck out like an antenna). Moving it to (45.3, 1.4) puts it
  fully visible, clear of the head and the door.
- FOUND in round 3b: two bushes at (52, 2) and (52.5, 3) merged into one green wall
  and hid the narrator's feet, because the probe used the wrong camera height
  (y 0.7 instead of 1.8). Re-probed with the real s11B camera (pos [55, 1.8, -2],
  look [47.3, 2.2, 10], fov 46); feet sx 0.537, sy 0.829. Bushes re-spread so a
  gap stays open around the feet; the (49, 6.5) bush sits BEHIND the narrator.
- FOUND in round 3: `remotion still MbgShort <frame> <out.jpg>` does NOT work:
  it treats the frame number as the output path and writes a PNG named after the
  frame, leaving the still untouched. Correct form is
  `remotion still MbgShort <out.jpg> --frame <n> --timeout=120000`.
- tsc --noEmit exit 0. All six stills re-rendered with the correct syntax.
  SCORES after fix round 3: 8, 8, 8, 8, 7, 8/10, avg 7.8, no shot below 7.
  Paving under 25% in shots 08, 09, 12 (16-18%); shot 07 sign out, no yellow
  balls; shot 11 rod gone, crack reads, door in frame, feet visible; passerby
  clear in shots 08 and 10. Batch 2 ready for wowo's check; batch 3 only after
  approval.

## Batch 2 fix round 4 (2026-12-02, after parent scores 8, 8, 7, 8, 6, 8, avg 7.5)
- world.ts: shot-11 crack rebuilt as a zigzag of 7 thin tapering segments
  (0.05 -> 0.03 m) + 2 branches, #5A4632, flush with the wall (z 9.99),
  sx 0.67..0.79, sy 0.37..0.64, clear of the narrator's head and the door.
  Shot-11 mkTree("bush", 0.9) bushes replaced by low dark shrubs (0.45 m
  tall, 0.8 m wide, flattened lobes, #4F7038), same three positions.
  Flower beds (soil slab + 8 tiny petal flowers) at (12, 6.2) data yard
  and (-13, 6.2) budget yard, plus a second yard line at z 7.0 in both
  yards, filling the middle band in shots 08/09/12. Same dressing will
  show in later board shots (13, 14, 26, 34).
- cast.ts: shot 12 passerby (-12.9, 10) -> (-16.59, 5): the old spot
  projected to sx 0.19, dead-centre behind the narrator's head. Now he
  walks the south paving; at f1323 x -14.7, sx ~0.87, fully visible.
- tsc --noEmit exit 0. Re-rendered shots 08 (f860), 09 (f1027),
  11 (f1251), 12 (f1323) with the correct still syntax. SCORES after
  fix round 4: 8, 8, 8, 8 for the re-rendered shots (07 and 10 unchanged
  at 8); batch 2 average 8.0/10, no shot below 7. Batch 3 only after
  wowo approves batch 2.

## Batch 3 (2026-12-02): shots 13-18, first pass + fix round
- story.ts: walk lanes narWalk16X (x 34 -> 42 over f1649-1738, z 2) and
  roadWalkX (x -22 -> -2 over f1822-2010, z -5). Cameras: shot 13 reuses
  budgetBoardA/B; shot 14 budgetBoardCloseA/B (same position, fov 54 -> 44
  onto the board centre, mirror of shot 9); shot 15 wideGestureA/B (crane up
  y 1.9 -> 2.6, fov 54 -> 52); shot 16 oldWalkA/B (tracking, fov 54 -> 52);
  shot 17 oldBlockCloseA/B (fov 54 -> 52, look 47.8); shot 18 roadWalkCamA/B
  (camera looks WEST along the road from 6 m east of the lead child, fov
  48 -> 46). CAMS 13-18 added; the genKeys loop now starts at 19.
- cast.ts: shot 13 narrator points (point 0.8) + north passerby (x0 -19,
  z 10); shot 14 narrator at (-12.2, 5.5) points (point 0.5); shot 15
  narrator wide gesture (hold left [100, 470] + point 0.8) at (-4.5, 3),
  kids eat at (-5.5, 6.3) and (-4.5, 6.3); shot 16 narWalk(narWalk16X);
  shot 17 narrator at (51, 4) points at the crack (point 0.9); shot 18
  new roadWalk helper (march +x at z -5): KID1 at roadWalkX, KID2 1.5 m
  behind, IBU 3 m behind. Placeholder staging now 19-40 only.
- Framing verified with scripts/proj_check_b3.py (new) before rendering.
  All cameras verified in frame at the mid still; shot 15 kid1 seat moved
  (-7 -> -6 -> -5.5, 6.3) after the checker showed him off the right edge.
- FIRST PASS scores (all below 7, fixed before reporting): 6, 6, 6, 6, 6, 5,
  avg 5.8. Defects: shot 13 south passerby covered the "H" of "RUPIAH";
  shot 14 left hold arm cut by the left frame edge; shot 15 school sign cut
  to "LAH DASAR NEGERI" and kid2 half hidden behind the narrator's head;
  shot 16 shade tree dominated the centre, grass foreground ~40%; shot 17
  old door cut ~28% at the right edge; shot 18 fence top face filled the
  foreground as a giant beige slab.
- FOUND in fix round: the beige slab in shot 18 IS the low yard fence
  (world.ts: solid box V(-22, 0.9, -6.2) to V(-4.35, 1.1, -5.8), cream
  #C8BFA8). The camera at z -7 was 0.24 m south of it, so its 0.4 m top face
  filled the foreground. Moving the camera NORTH of the fence (z -4.5) puts
  the fence behind the group as a thin background line. A south camera at
  z -7.5 would NOT work: the 1.1 m wall sits between the camera and the
  children and hides their legs (ray to a child's foot passes below the
  fence top). Only a camera on the children's side of the fence clears it.
- FOUND in fix round: rotating the shot-17 look east (47.8 -> 48.2) moved
  the door FURTHER out of frame (1.003 -> 1.057), not in: the door is west
  of the camera, so rotating the view east pushes westward objects right.
  Widening the fov (50 -> 52) is what brings the door in (west jamb 1.003).
- tsc --noEmit exit 0. All six stills re-rendered with the correct still
  syntax. SCORES after fix round: 8, 8, 8, 7, 8, 8/10, avg 7.8, no shot
  below 7. Remaining: shot 16 tree still centre-dominant + grass ~40%;
  shot 15 sign "S" just at the left edge; shot 18 road cracks prominent,
  mother partly occluded by kid2. Batch 3 ready for wowo's check; batch 4
  only after approval.

## Batch 4 (2026-12-02): shots 19-24, first pass + fix round

- Cameras: shot 19 reuses clinicA/B (same queue as shot 2). Shot 20 new
  siagaA/B (look 7 deg west of due north so the big north hill ridge sits
  left of the old block). Shot 21 new lunchHappyA/B (shot 15's wideGesture
  position, look east -3.4 -> -2.8, fov 56/54). Shot 22 reuses kitchenLookA/B
  (same as shot 4). Shot 23 new kitchenDoorA/B (x 17, z 0, looking east at
  the door). Shot 24 new cratesA/B: east-side camera (x 40, looking west
  along the front wall). The genKeys loop now starts at id 25.
- Cast: staging for 19-24 written in cast.ts; placeholder now covers 25-40
  only. Shot 19: clinicQueue() (same people/order as shot 2) + narrator
  (-27.5, 6) nervous, same pose as shot 2. Shot 20: narrator (43, 2). Shot
  21: narrator (-4.5, 3) smile + nod, KID1 (-5.5, 6.3) and KID2 (-4.5, 6.3)
  eat, GURU_W (-3.2, 6.3) smile + wave 0.55. Shot 22: narrator (19, 5) open
  hands + point 0.8, kitchenStaff() (27, 8.0) behind the counter. Shot 23:
  narrator (21, 5), DAPUR (30.3, 9.7) in the doorway. Shot 24: narrator
  (35, 6), DAPUR (32, 8.8) by the east crates.
- World: two low dark shrubs added for the shot 20 foreground at (43, -0.5)
  and (45.5, 0.5), existing shrub() helper, seeds SEED+864/865.
- Framing verified with scripts/proj_check_b4.py (new) before rendering:
  replicates camera math from story.ts, projects 3D points to screen space.
  For NE-looking cameras east (+x) maps to screen-left. Verified every
  batch-4 camera, including rejected candidates. Key checks: shot 20 look
  44 (due north) puts the big north hill behind the old block; look 42
  centres the ridge left of the block. Shot 21 look -3.4 -> -2.8 moves the
  school sign "S" from sx 0.03 (half cut) to 0.05 (whole). Shot 24 opt2
  west-side camera: narrator's feet hidden by the yard crate at (22.5,
  6.5); opt3 east-side camera: narrator sx 0.79, crates E sx 0.14, sign,
  door, counter all in frame, yard crates out of frame.
- FIRST PASS scores: 8, 6, 8, 8, 5, 5, avg 6.7. Defects: shot 20 hills
  did not read (thin fog band, only at the right edge) and the tree
  dominated; shot 23 staff hid behind the lunch boxes (hairnet only) and
  the narrator's feet hid behind the yard crates; shot 24 (west-side)
  narrator's feet hid behind the yard crate at (22.5, 6.5) and the east
  crates read small.
- FOUND in fix round: the shot 23 narrator at (22.5, 6) stood 0.5 m behind
  the yard crate at (21, 5.5), which hid his feet; moving him to (21, 5)
  puts both yard crates behind him. The staff at (29, 9.6) stood directly
  behind the lunch boxes; (30.3, 9.7) is east of the boxes and reads.
  For shot 24 the pull-back camera (z -6, fov 60) gave ~45% empty grass
  and tiny crates; the west-side camera (x 16) had the yard crate on the
  camera-to-narrator sightline. Only the east-side camera (x 40, looking
  west) clears the yard crates and shows the narrator's feet.
- tsc --noEmit exit 0. All six stills rendered with the correct still
  syntax. SCORES after fix round: 8, 7, 8, 8, 8, 7/10, avg 7.7, no shot
  below 7. Remaining: shot 20 hills read as a pale fog-washed band and the
  tree is centre-dominant; shot 21 kid1 slightly cut at the right edge;
  shot 24 bottom ~30% textured grass and the west crates hide behind the
  narrator. Batch 4 ready for wowo's check; batch 5 only after approval.
- FIX ROUND 2 (batch 4, 2026-12-02, after wowo chose "Perbaiki dulu yang cacat"):
  parent scores were 8, 6, 8, 7, 8, 6, avg 7.2. Three defects fixed in world.ts
  only (no camera or staging changes), tsc --noEmit exit 0, stills 20/22/24
  re-rendered and viewed one by one.
  - Shot 20 hills: root cause was fog, not distance: the Lambert hills at
    235-335 m sat past fog far 300 and were ~80% fogged to pale #b8d0ec.
    Fixed by switching to flat MeshBasicMaterial fog:false in two darker
    greens, closer (200-290 m) and taller (scale y 38-70). Hills now read as
    solid layered hills in every horizon shot (18, 20, 22, 24).
  - Shot 20 tree: the shade tree at (43, 8.5, 4.6) sat dead centre of the
    shot-20 view axis. Moved west to (39, 8.5) and shrunk to 3.2 m: left of
    centre in shot 20, and azimuth-checked out of frame in shots 11/16/17
    (removes the canopy-edge residual there too).
  - Shot 22 yellow frame: the shot-4 delivery zone (pale tint + darker
    border) read as a big empty yellow frame. Replaced by a hopscotch court
    in the same footprint (17.9, 3.95, 4x2). Shot 4 shares the cameras and
    the spot: verified with a /tmp render (f375), its foreground now shows
    the court and everything else still reads; batch-1 still not overwritten.
  - Shot 24 grass + sky chevron: flower bed at (35.5, 7) fills the middle
    foreground (empty grass ~15-20%, under the limit). The black chevron was
    a bird (12 dark chevron birds flying +x); all birds removed, sky clean.
    A potted shrub at (36.5, 5) was tried first and removed again: it sat
    17 deg off axis, just outside the right edge, and only a cut dark blob
    poked into the corner.
  - SCORES after fix round 2: 8, 8, 8, 8, 8, 7/10, avg 7.8, no shot below 7.
    Remaining: shot 20 sky ~30% and far-layer hill pale at the left edge;
    shot 22 tiny yellow sliver at the top-right edge; shot 24 flower bed
    reads as a brown slab with small dark stems from this distance.

## Batch 5 (2026-12-02): shots 25-30, first pass + fix round

- NOTE: the task brief's shot descriptions do not match the project docs.
  The brief mentions "papan standar dapur", "nampan dari atas DOF",
  "dinding sekolah close-up 1.5x" and VO19a/VO19b/VO20a/VO20b; none of those
  exist in STORYBOARD.md / SHOTLIST.md / story.ts (41 shots, all three agree).
  The project docs were followed as the single source of truth; the brief's
  mid-shot still frames were still used (all fall inside the correct ranges).
  The discrepancy is reported to the parent agent for confirmation with wowo.
- Cameras: shot 25 new roadTrack25A/B (fov 48/46, look z -5.0). Shot 26
  reuses budgetBoardA/B (shot 12) for keys 1-2, then new face26 (fov 40,
  camera (-12, 1.6, -2.2), look (-12, 1.4, 1)) with a DOF entry at f2861
  (focus [-12, 1.4, 1], cleared at f2919). Shot 27 new schoolPointA/B
  (fov 56/54). Shot 28 reuses lunchQuietA/B (shot 7). Shot 29 new glide29A/B
  (fov 54/52, camera tracks 7 m east of the narrator, look 5 m west) with new
  walk lane narWalk29X (f3164-3272, x 8 to -22, z 3). Shot 30 new
  roadTrack30A/B (fov 58/56, look z -4.2) with walk lane walk30X (f3272-3414,
  x -26 to -36, z -5). Second keys start 20 f before each still (Konda rule).
  The generic loop now starts at id 31.
- Cast: staging for 25-30 written in cast.ts; placeholder now covers 31-40
  only. New helpers: narWalkWest (walks -x in profile), staffWalk (DAPUR
  outfit, front view, prop "basket"), roadWalkWest (mirror of roadWalk,
  facing -x; mother cannot wave in profile, SideOpts has no wave). Shot 25:
  narrator (-12, -4) neutral, one staff member only. Shot 26: narrator
  (-12, 1) stern, passerby x0 -13.03, z 5. Shot 27: narrator (-4.5, 3) left
  hold + point 0.8; kidEat KID1 (-5.2, 6.3), KID2 (-4.5, 6.3); teacher
  (-3.2, 6.3) wave 0.55. Shot 28: narrator (-5.8, 3.2) facing 1, hold;
  kidEat KID1 (-6.9, 4.2), KID2 (-5.5, 6.3); teacher (-4.6, 6.3). Shot 29:
  narWalkWest at z 3; terrace group staged whole shot (KID1 (-6.5, 11.1)
  eating, KID2 (-5, 11.1) wave 0.85, teacher (-3.5, 11.6) wave 0.55); yard
  kids KID1 (-24, 5) wave 0.5, KID2 (-22, 6.5). Shot 30: roadWalkWest KID1,
  KID2, IBU on walk30X; narrator (-38, -1.5) neutral, headTilt 4.
- World: LINGKUNGAN AMAN sign added for shot 30 at x -42 (was -40), rotated
  to face east (rotation.y = PI/2 + 0.03) so the west-looking camera reads it
  whole, Poppins ExtraBold like the data/budget boards. Shot 29 foreground:
  hopCourt(-20, 0.3, 4, 4) (fix round, see below).
- Framing verified with scripts/proj_check_b5.py (new, copied from b4) and
  proj_check_b5_search.py (brute-force camera search) before rendering.
  Key checks: shot 25 narrator (-12, -4), look z -5.0 -> narrator sx 0.27,
  staff 0.63. Shot 27 camera (-8.5, -2.0), look (-2.8, 6.5), fov 54 ->
  narrator 0.34, kid1 0.95 (kid1 moved east to (-5.2, 6.3) to land ~0.90),
  sign 0.19..0.86. Shot 30 camera look z -4.2, fov 56 -> narrator 0.12,
  sign 0.33..0.62, group 0.66..0.76. A south walk lane (z -6.5) was rejected:
  the group lands out of frame right at sx ~1.24.
- FIRST PASS scores: 7, 8, 8, 8, 6.5, 6, avg 7.25. Defects: shot 29
  foreground yard paving ~35% empty (sy ~0.65..1.0 plain cream); shot 30 the
  three walkers shared one sightline (all z -5) and stacked into one blob,
  the mother ~70% hidden behind the two children.
- FIX ROUND (batch 5, 2026-12-02): two fixes, tsc --noEmit exit 0, stills
  29/30 re-rendered and viewed one by one.
  - Shot 29: hopCourt(-20, 0.3, 4, 4) in world.ts fills the bottom band
    (sx 0.24..1.0, sy 0.74..0.89 at the still). The first placement
    (-18, 0.9) was rejected: only a slice entered the frame at the left edge
    (SE corner sx -0.22). The court sits 1 m south of the narrator's walk
    lane (z 3), so his feet stay clear; verified out of frame in shots
    18/25/26/27/28/30.
  - Shot 30: the walkers are staggered in z (lead -5.4, kid2 -5.5, mother
    -5.2) via a new z parameter on roadWalkWest. A 1 m z offset moves a
    walker ~0.2 in sx, so a small stagger separates them: at f3345 they land
    at sx 0.89 / 0.80 / 0.68, separated and clear of the sign (south end
    0.61). A north stagger (z -4.0) was rejected: the walker lands inside
    the sign span (sx 0.41..0.50).
  - SCORES after fix round: 7, 8, 8, 8, 8, 7/10, avg 7.7, no shot below 7.
    Remaining: shot 25 ~30-35% empty sky and a big hill mass top-left;
    shot 26 white pillar cut at the left edge; shot 27 left hold reads as
    hanging, plain grey wall band; shot 28 kid2 mostly hidden behind the
    table; shot 29 big tree dominates the left third, sky ~25%; shot 30
    narrator small (0.14 height), road + sky dominate, houses out of frame
    (same accepted limitation as shot 20). Batch 5 ready for wowo's check;
    batch 6 only after approval.

## Batch 6 (shots 31-36) - 2026-12-02
- Implementation (story.ts / cast.ts / world.ts): shot 31/33 lunch table
  with tray stack at (-4, 5.45), narrator counting on fingers (31) and
  calm nod + smile (33); shot 32 narrator turns to the old block, counting
  stops; shot 34 face close-up with DOF to the APBN board (keys 1-2 reuse
  budgetBoardA/B, key 3 face26, DOF from f3731); shot 35 street outside
  the gate, worker walking east with boxes/bucket + one citizen (a second
  citizen stacked into one blob at the right edge and was removed);
  shot 36 face close-up (face5A/B, DOF from f3854). Cameras: 31/33 reuse
  lunchHappyA/B, 32 reuses oldBlockA/B, 35 new street35A/B (pos (-12.5,
  1.75, -1.5), look (-7, 1.35, -4), fov 54/52; two earlier cameras rejected:
  west camera put the narrator out of frame sx 1.07, north-side camera put
  him at sx 0.149 with the citizens stacked). genKeys loop starts at 37.
  Passerby placements verified with scripts/proj_check_b6.py: shot 34
  passerby x0 -14.83 (lands x -13 at f3751, sx ~0.84); shot 36 passerby x0
  11.8 (lands x 12.97 at f3909, sx ~0.77; x0 10 landed dead-centre behind
  the narrator's head). tsc --noEmit exit 0.
- Stills rendered: stills/batch6/shot31.jpg f3486, shot32.jpg f3613,
  shot33.jpg f3692, shot34.jpg f3751, shot35.jpg f3820, shot36.jpg f3909.
- FIRST PASS scores: 8, 8, 8, 7, 6, 8, avg 7.5. Defects: shot 35 gate sign
  read as an empty black frame (single-sided plane faces north only, shot
  35 camera is south of the gate); tray stack in shots 31/33 read as one
  flat white box (all four trays one white material).
- FIX ROUND (batch 6, 2026-12-02): two fixes, tsc --noEmit exit 0, stills
  31/33/35 re-rendered and viewed one by one.
  - Shot 35: second gate-sign plane facing +z (south) at z -5.99, same
    SEKOLAH texture, in world.ts; the north plane stays for shot 6.
    SEKOLAH now reads whole (foreshortened but legible).
  - Shots 31/33: tray layers alternate white (#F4F1EA) and pale grey-blue
    (#C9D2D8, new trayM2 material) so the stack reads as stacked trays.
  - SCORES after fix round: 8, 8, 8, 7, 7, 8/10, avg 7.7, no shot below 7.
    Remaining: shot 31/33 teacher's raised arm partly behind the
    narrator's head, flat grey wall band; shot 32 shrub peeks between the
    narrator's legs, sky ~30%; shot 34 APBN board cut at the right edge
    (same framing as approved shot 26); shot 35 road foreground ~30% plain
    grey asphalt, sign foreshortened; shot 36 big bright-green bush blob at
    the left edge. Batch 6 ready for wowo's check; batch 7 (shots 37-41)
    only after approval.

## Batch 7 (shots 37-41) - 2026-12-02
- Implementation (story.ts / cast.ts): shots 37-40 replace the placeholder
  staging (narrator alone at (0, 2)) and the generic genKeys cameras.
  Shot 37 golden yard, narrator + two kids beside him, smiling and nodding
  (headTilt 4), cameras reuse schoolPointA/B (shot 27, proven: sign sx
  0.19..0.86). Shot 38 golden lunch table, same seats as shot 21/33,
  teacher serves and waves, kids eat, narrator smiles and nods, cameras
  reuse lunchHappyA/B (shot 21, proven). Shot 39 tray close, golden,
  narrator points past the tray toward the school (point 0.8), new
  trayCloseA/B (camera (-6.5, 1.7, -2) look (-4.8, 1.2, 5.5) fov 50, B
  (-6, 1.65, -1) fov 48; first try (camera (-5.74, 1.53, 0.5)) was
  rejected, narrator projected sx 1.19 out of frame right). Shot 40 wide
  golden yard, slow crane up, narrator + two kids standing tall, new
  wideGoldenA/B (camera (-8, 1.9, -2.5) look (-3, 1.6, 7) fov 56, B
  (-8, 2.6, -3) fov 54; first try at (-9, 2.0, -3) gave narrator 0.23,
  too small). GEN / genAt / genKeys and the genKeys loop for 37-40 were
  removed from story.ts (noUnusedLocals is on); shot 41 keeps a static
  camera since the black card covers the frame. DOF list ends at f3964,
  so shots 37-40 are sharp (correct). All placements verified with
  scripts/proj_check_b7.py. The golden phase (lights.ts / grade.ts
  GRADE_GOLDEN2) applies automatically for light "golden" and reads
  clearly in all four stills. tsc --noEmit exit 0.
- Stills rendered: stills/batch7/shot37.jpg f4015, shot38.jpg f4165,
  shot39.jpg f4323, shot40.jpg f4412, shot41.jpg f4479.
- FIRST PASS scores: 8, 8, 7, 8, 9, avg 8.0. Defect: shot 39 narrator at
  (-4.5, 3), sx 0.13, left hand cut by the left frame edge.
- FIX ROUND (batch 7, 2026-12-02): shot 39 narrator (-4.5, 3) ->
  (-5.2, 3), sx 0.47, and kid2 (-4.5, 6.3) -> (-6.0, 6.3), sx 0.88,
  because kid2 would have sat directly behind the moved narrator
  (sx 0.46). Verified with proj_check_b7.py (narrator 0.47, tray 0.26,
  kid1 0.65, kid2 0.88, all separated), re-rendered and viewed.
  - SCORES after fix round: 8, 8, 8, 8, 9/10, avg 8.2, no shot below 7.
    Remaining: shots 37/40 flag out of frame (flag + full sign cannot
    share one portrait frame; sign kept whole); shot 39 school sign cut
    to "...NEGERI" (tray close-up cannot hold the whole sign, same
    accepted class as face close-ups 26/34), tray stack reads small;
    shot 38 teacher's raised arm partly behind the narrator's head;
    "JADWAL PIKET" poster cut at the right edge in shots 37/39; pot half
    cut at the bottom-right corner in shots 37/40. Shot 41 black card
    with "#GENERASIEMAS" (PROPOSED hashtag, not locked) reads fully.
    Batch 7 ready for wowo's check. All 41 shots done once batch 7 is
    approved. Still open after approval: wowo's hashtag decision, music /
    SFX build, full render via GitHub Actions 15 parallel jobs, karaoke
    subtitle burn with Whisper-measured timings, final frame-by-frame
    check before delivery.

- CLOSING CARD DELETED (2026-12-02, wowo: "Hapus kartu penutup, video
  berakhir di shot 40"): shot 41 removed from the SHOTS table in story.ts
  (TOTAL 4514 -> 4444, 148.13 s), its CAMS entry removed, Root.tsx
  durationInFrames 4514 -> 4444. Trap avoided: Mbg.tsx LAST_SHOT_ID()
  is gone, the black-card branch in ShotText is gone, and Overlays no
  longer hides the top label for the last shot, so shot 40 keeps
  "INDONESIA • 2026" on top. tsc --noEmit exit 0. Verified with stills
  f4400 and f4443 (golden yard, label on top, not black). Docs updated:
  SHOTLIST.md, STORYBOARD.md, ENVIRONMENT_BIBLE.md, audio/cues.md,
  audio/build_audio.py, AUDIO_AND_KARAOKE.md. Mix 148.11 s now matches
  the 4444 f video; no silent tail. The old stills/batch7/shot41.jpg
  was removed (stale, shot no longer exists).
