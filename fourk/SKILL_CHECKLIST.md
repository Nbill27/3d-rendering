# SKILL CHECKLIST - "Indonesia 4K" (satire, 110 s)

Project: ~/workspace/PROJECT_4K/ - Remotion cartoon-3D rebuild in the Konda style, new town world.
Style law: PRODUCTION SPEC + Karansebes text spec (see MEMORY.md). Never use the em dash character anywhere, including on-screen text.

## Facts

- 4K is a satire script by wowo: "Indonesia sebenarnya punya standar kualitas 4K: Kerja, Kerja, Kerja" vs "rakyat juga ingin melihat hasilnya". No real-world figures are claimed; the three examples (jalan rusak, pelayanan lambat, harga naik) are generic, no company names, no hectare/hotspot/date figures.
- VO: wowo's own voice note, audio/mix.wav, 108.28 s, 24 kHz mono. Script text in script.md is authoritative (Whisper mishearings corrected: "ga" for "nggak", "kalo" for "kalau", "sebenernya" for "sebenarnya", "udah" for "sudah", "setia pada" for "setiap ada", "sampe" for "sampai", "bukan kapan" for "bukankah").
- Closing hashtag "#HASILNYAMANA" is PROPOSED, not locked; wowo decides.
- The narrator is an ORDINARY CITIZEN, not an official. Government appears only as background (office building, counter, announcement board, signs), never as a main character.
- Hook decision is deferred ("nnti aja deh hooknya" was for Konda; for 4K no hook change has been decided). No new VO is to be made; the existing voice note stays in use.

## Motion skills used (in order, per the production spec)

- [x] facts first (script is satire, no invented figures; generic examples only)
- [x] script + VO timed (audio/cues.md, faster-whisper word timestamps, 27 sentences, all aligned)
- [x] shot list (remotion/SHOTLIST.md, 36 shots, frame table from STORYBOARD.md)
- [x] scenes coded in Remotion (src/videos/fourk/, FourKShort, 3300 frames, tsc exit 0)
- [x] stills first, scored one by one (stills/batch1/ - batch 1 done, scores in stills/batch1/SCORES.md, avg 8.0/10, none below 8; stills/batch2/ - batch 2 done, scores in stills/batch2/SCORES.md, avg 8.0/10, none below 8)
- [ ] render in GitHub Actions, 15 parallel jobs (NOT YET - no push, no full render)
- [ ] assemble + subtitles = exact VO words, timing from audio (NOT YET)
- [ ] final checked frame by frame (NOT YET)

## Build log

- 2026-12-02: scaffold copied from ~/workspace/PROJECT_KONDA/ remotion into ~/workspace/PROJECT_4K/remotion/ (src/videos/konda/ + scripts + public/fonts + package.json + package-lock.json + tsconfig + remotion.config.ts). node_modules was EXCLUDED from the copy, restored with `npm ci` (374 packages, exit 0). src/videos/konda/ copied to src/videos/fourk/, then src/videos/konda/ DELETED from PROJECT_4K (the new project carries no Konda video code). Root.tsx registers FourKShort, 3300 frames (110 s @ 30 fps), 1080x1920.
- toon.ts: new 4K outfits NARATOR (cream #E8E0D0, slate #3A4A5A, slim adult), IBU_PASAR (pink #C85A7A, dark skirt, basket prop - new "basket" prop drawn in bodyFront), ANTRE (olive #5A7A3A, brown cap #7A5A2A), PEKERJA (orange #D97A2E, cap, hammer prop), PETUGAS_LOKET (grey-blue #6A7A8A, background only). Konda outfits kept, unused. Bean-head system unchanged.
- lights.ts: Phase is now "day" | "dusk" only (hot midday bright blue sky + harsh sun; warm late light for the closing lead-in). Fire/smoke/charred/hope phases and their LIGHTS/LOOK entries DELETED.
- story.ts: REWRITTEN for 4K. VO array: 27 sentences with start times from audio/cues.md. SHOTS: 36 entries exactly per STORYBOARD.md frame table (TOTAL 3300). No keyword field, no text field except the closing card hashtag. Light "day" except shots 35-36 "dusk". Camera grammar kept from Konda (glide/dolly/pushK/run/mix/full/camAt/dofAt). No fire model anywhere. NOTE: the frame-table shot numbers win over the narrative beat list in STORYBOARD.md (e.g. the VO03 hand-on-chest beat is frame-table shot 5, not 4); the first draft mapped beats to the wrong shot ids and was rewritten before rendering.
- world.ts: REWRITTEN as the Indonesian town: cracked asphalt road (canvas texture with cracks; the texture pothole blobs were REMOVED after they rendered ~5 m wide and read as oil stains; 4 hero pothole discs at (5.5,2.5), (7,4), (10,1.5), (-9,5) - the first moved from x 4 to x 5.5 in the batch 2 fix pass 2 so the shot-8 narrator is clear of it), sidewalks, shophouses x -38..6 (row extended east from -6 after batch 1 stills showed grass field behind shots 2-5) with "KUALITAS 4K" billboard at (-14, 4.2, 8.9) and "JANJI" poster at (-30, 2.6, 8.9), infill house at (11,12) between the shophouse row and the office, service office x 16..36 with columns + counter + queue rail + announcement board + "PROGRAM BERHASIL" banner (flutters) + flag, market stalls x 40..58 with striped awnings (flutter) + crates + price tag boards (BERAS 15.000, MINYAK 38.000, GULA 17.500 as set dressing), "SEDANG DIPERBAIKI" A-frame sign at (5.2, 0.9, 1.0) facing west, "MOHON BERSABAR / DALAM PROSES EVALUASI" sign on the counter, houses west (-50,14) and east (66,14), laundry lines (sway), street lamps, shade trees, hills + far tree ring + clouds + birds. Engine kept (Batch/boxGeo/lam/paint textures, World.update, seeded layout, sun + shadows + fog + clouds). All fire/smoke/charred/ember/ash/sprout/flame code DELETED.
- cast.ts: REWRITTEN staging for shots 1-35: narrator walk/stroll/point/think/ironic smile/counting fingers/open hands; queue citizens (ANTRE + 3 townsfolk, SAME people in the SAME order in shots 9, 19, 26); market mother counting money with basket; worker sweeping/fixing roof with hammer; clerk stamping slowly (background only, lean cycles). Pool/Actor/Fx machinery, person(), blob(), lidAt() kept; expression snaps adapted to 4K (ironic smile shot 11 at f880, firm shot 29 at f2550, ironic smile shot 35 at f3150).
- FourK.tsx: copy of Konda.tsx, component FourKShort, same post chain (InkPass, LensBlur, Bloom, tone, grade; dusk maps to the golden grade preset). Top label "INDONESIA • 2026" (44px Poppins ExtraBold, white on transparent black pill, top centre, every shot except the closing card). Closing card: full black, only "#HASILNYAMANA" (proposed, not locked), centred, fade-in 12 f. NO big keyword overlays anywhere.
- `npx tsc --noEmit` exit 0. No em dash anywhere in src/videos/fourk/ (grep verified; the inherited Konda comments carried em dashes and were all replaced with "-").
- Batch 1 stills (shots 01-06, f35/f115/f205/f300/f400/f487), first render: scored 6, 6, 5, 5, 5, 6 (avg 5.5). Defects found: no town in the background of shots 2-5 (grass field only); the wave arm read as greeting in shots 2-4; hand-on-chest did not read in shot 5; dry grass tufts read as traffic cones; texture potholes read as black oil stains; shot 1 camera too low (bottom 45% dark road); shot 6 narrator too small (~22% of frame height); passersby out of frame in every shot.
- Batch 1 fix pass 1: world.ts shophouse row extended to 4 units (x -38..6) + infill house at (11,12); cast.ts wave removed in shot 2 (head turn only) and replaced with point: 1 in shots 3-4, hold target corrected to [322,545] (chest, from the toon design-space geometry: chin y ~420, chest centre y ~542, sole 975) with expr smile in shot 5, passersby x0 repositioned per shot (-7/-5.3/-3.3/4); story.ts shot 1 camera raised (y 1.8 to 2.4, look 1.1 to 1.5) and shot 6 camera moved closer (fov 44 to 42); dry tufts dulled (#A8934A), shrunk (0.5-1.0) and thinned (140 to 90); texture pothole blobs deleted. Re-rendered all 6: scores 7, 7, 6, 7, 8, 8 (avg 7.2).
- Batch 1 fix pass 3 (2026-12-02, wowo chose "fix the defects first"): dark road fixed at the source (asphalt texture base #4A4A4E to #8E8E94, key renamed asphalt4K2, speckles/cracks lightened, brighter centre dashes + edge lines + 6 repair patches; zebra crossing x -8.5..-3.5 + 10 debris flecks added); measured dark share (lum < 64) fell 49-57% to 8.8-12.0% whole frame, road renders ~145 luminance (was ~41), no camera tilt. Canopy vs label fixed (deep-band trees 5-10 m to 4-6.5 m, pushed north z 24..48; shade trees 4.6-5.0 m, x 6 tree moved to x 10.5; lamps shortened 4.2 m to 3.6 m); top label clear in all six stills. Windows fixed (frames + sills + varied glass: lit warm, cream curtains, dark with shine; all 12 shophouse windows). Shot 12 thinking hold corrected in cast.ts [330,530] to [330,420] (chin); not yet rendered, batch 2 verifies. tsc exit 0. Re-rendered all 6 stills (f35/f115/f205/f300/f400/f487); new scores 8, 8, 8, 8, 8, 8 (avg 8.0/10, was 7.3/10). Original stills in stills/batch1/before/. Remaining nits: flat dark door slabs (shots 02/04), dominant crossing stripes (shots 01-03), neighbour slightly overlaps narrator's head (shot 03), thin dark shadow strip at the sidewalk edge (shots 05-06), half-tree blob at the left edge (shot 06).

## Notes

- TEMP/TMP must be ~/workspace/remotion-tmp for all Remotion commands (never /tmp, 512 MB only).
- Fonts: public/fonts/ has Anton-Regular.ttf, ArchivoBlack-Regular.ttf, Poppins-ExtraBold.ttf (bundled via src/fonts.css, loaded with delayRender gate in FourK.tsx).
- Closing hashtag "#HASILNYAMANA" is PROPOSED, not locked. Confirm with wowo before the final render.
- No full render, no GitHub push, no subtitles burn, no audio mix in Phase 1. PROJECT_KONDA/ untouched.

## Batch 2 stills (shots 07-12) - 2026-12-02
- tsc --noEmit exit 0. Stills rendered at f565, f648, f727, f811, f885, f970 (shot07.jpg..shot12.jpg).
- Scores: S07 6, S08 4, S09 5, S10 4, S11 7, S12 7. Batch avg 5.5/10 (batch 1 fixed was 8.0).
- Dark share 5.8-11.9%, none over 25%. No keyword overlays, no em dash.
- Shot 12 thinking pose CONFIRMED at the chin (hand under chin at f970).
- Top label NOT clear in all six: collides with the red banner/sign in S09, S11, S12.
- BROKEN, need a fix pass before approval: S08 (narrator walks out of frame, "SEDANG DIPERBAIKI" sign never readable; verified f620/f675) and S10 (narrator absent the whole shot, tilt-up too aggressive; verified f780/f845).
- Fix list recorded in stills/batch2/SCORES.md. Alt verification frames in stills/batch2/alt/.
- Batch 2 fix pass 1 (2026-12-02): root causes found with the camera-projection checker
  (scripts/proj_check.py + proj_fix.py/proj_fix2.py/proj_fix3.py, which replicate the story.ts
  camera math and the paint.ts rng). Shot 7 camera now looks AT the narrator (was looking 1 m
  ahead, pushing him to the right edge); shot 8 camera moved west with a fixed x and a gentle
  push-in, sign moved to (5.2, 1.0); shot 9 diagonal south-west camera, office front wall
  recessed z 12 to 14.5, terrace extended, counter/rail/signs raised, announcement board moved
  onto the recessed wall, banner lowered to y 3.6 and narrowed to 6 m centred x 25; shot 10
  fixed-x low-tilt camera (was looking at [22, 4..5, 12]), form citizen staged (new "form"
  prop in toon.ts, white paper with ruled lines); potholes rebuilt with pit + rim + sunlit
  inner disc; 5 dry tufts in the low-camera lane moved to the north road edge; queue raised
  to y 0.4 (legs visible). tsc exit 0. Re-rendered all 6: pass-1 scores S07 8, S08 6, S09 6,
  S10 7, S11 8, S12 8 (avg 7.2). Pass-1 stills in stills/batch2/pass1/. Viewing found three
  remaining defects: the S08 sign was edge-on (a thin yellow line, text unreadable) and the
  narrator stood in the pothole at (4, 2.5); the S09 shade tree at x 18 occluded the board
  and the clerk hid behind the MOHON BERSABAR sign; the S10 form citizen exited the left
  edge by f845.
- Batch 2 fix pass 2 (2026-12-02, verified with scripts/proj_fix4.py): sign rotated to face
  west (rotation.y = -PI/2, the bisector of the narrator north-west and the camera
  south-west of it); shot-8 narrator moved x 4 to x 3 with camera look/DOF focus to the new
  midpoint [4.1, 1, 1.5] and FOV widened 50/49 to 54/53 (his body reached sx 0.997 at f686);
  first pothole moved x 4 to x 5.5 (narrator 1.65 m clear of the rim, was 0.22 m); shade tree
  moved x 18 to x 16 (fully out of the shot-9 frame, and out of shot 10 too); clerk moved
  x 24 to x 23 (x 24 hid behind the sign, x 26 still put him behind it from the diagonal
  camera, x 21.25 hid him behind ANTRE; x 23 sits in the on-screen gap between ANTRE and
  the next citizen, clear of the sign, and stays in frame in the shot 19/26 close-ups);
  form citizen start moved x 23 to x 21.5 (ends x 24.2, stays in frame; slowing him to
  0.02 m/f would make his feet slide since the leg cycle is fixed at 15 f). tsc exit 0.
  Re-rendered S07/S08/S09 + alt 8a/8b (S10/S11/S12 unchanged by the pothole/clerk moves
  except S10's tree, already verified in pass 2). Final scores: S07 8, S08 8, S09 8, S10 8,
  S11 8, S12 8 (avg 8.0/10, none below 8). Dark share 5.7-15.6%, none over 25%. Top label
  clear in all six. Narrator in frame for the whole of S08 (verified f620/f648/f675) and
  S10 (verified f780/f811/f845/f859). Shot 12 thinking pose still at the chin (no regression).
  Known limitations: S10 flag not in frame (pole at x 37, 17.75 m east of the narrator, cannot
  fit with a prominent narrator; flag still sways in shots 17, 23, 24, 28); S10 office sign
  fragmented by columns (only "NA" readable); S09 clerk's head covers the "08" of the board's
  "08.00 - 15.00"; S10 form citizen partially behind the narrator at f811 and exits the left
  edge in the last ~15 frames. Full scores and verdicts in stills/batch2/SCORES.md.
- Batch 3 stills (2026-12-02, shots 13-18, frames f1082/f1172/f1255/f1353/f1435/f1520, tsc exit 0):
  avg 4.8/10, FOUR of six BROKEN, all the same failure mode: narrator out of frame
  (camera/staging mismatch). S13 3/10 (narrator absent whole shot, camera starts behind an
  occluder, billboard cut off "KUALITAS"/"4K"); S14 7/10 (question beat reads, zebra dominates
  lower frame); S15 4/10 (narrator half out of right edge, finger-count gesture invisible);
  S16 7/10 (calm pause reads, zebra dominates lower frame, flat door); S17 4/10 (narrator a
  sliver at right edge at f1435 and f1465, crane-up town reads well but main character missing);
  S18 4/10 (narrator a sliver at right edge at f1520 and f1560, tracking glide outran him).
  Dark share 6.2-12.2%, none over 25%. Top label clear in all six. No keyword overlays, no
  em dash. Alt frames: 13a (f1030), 17b (f1465), 18b (f1560). Full verdicts in
  stills/batch3/SCORES.md.
- Batch 3 fix pass (2026-12-02, same frames + alt frames 13a f1030, 13b f1140, 17a f1399,
  17b f1465, 18a f1471, 18b f1560, tsc exit 0): avg 7.5/10 (was 4.8), none below 7, none broken.
  S13 3 to 8 (billboardA/B re-staged: camera south at x -11 centred on the billboard, gentle
  push rate 0.001 so feet stay in frame; narrator points with point: 1; shade tree x -16 to
  -20; laundry line x -20..-10 to -58..-48, its east cloth was the dark-brown occluder mass
  at f1030); S14 7 (unchanged); S15 4 to 8 (countA/B look AT the narrator from higher up;
  wave 0.6 to countSnap(f), hand snaps on the three "kerja" words f1237/f1258/f1279);
  S16 7 (unchanged); S17 4 to 7 (craneA/B look stays near the narrator, gentle east pan only;
  office sign and market out of frame, SEDANG DIPERBAIKI sign cut at left edge); S18 4 to 8
  (potholeA/B track narWalk18X from further back, look 2 m ahead; walk extended x 2 to 4.5
  so he reaches the potholes; sign whole for the whole shot; foreground bush x 2 to x 5, its
  canopy filled the bottom-left 35% by f1560). Narrator in frame for the whole of S13/S15/S17/S18
  (verified start/mid/end). Billboard fully readable in S13. Dark share 3.9-12.2%, none over 25%.
  Top label clear in all six. Broken stills in stills/batch3/before/. Checker:
  scripts/proj_fix5.cjs. Known follow-up: shot 35 (dusk billboard, batch 6) still uses the old
  broken billboardDuskA/B framing; fix it the same way when batch 6 is rendered.
- TV change (2026-12-02, user decision: "KUALITAS 4K" billboard becomes a television showing
  only "4K", tsc exit 0): world.ts billboard plane replaced by a wall-mounted TV at the same
  spot (x -14, z 8.9): dark bezel box 6.4 x 3.4 x 0.18, screen plane 5.9 x 2.9 with a canvas
  texture (dark navy gradient + diagonal sheen, big glowing white "4K" 300px, cyan glow),
  MeshBasicMaterial so the screen stays bright at dusk, red standby LED dot at the bezel's
  bottom-right corner. "KUALITAS" is gone. story.ts billboardA/B/DuskA/B renamed
  tvA/tvB/tvDuskA/tvDuskB; the dusk cameras (shot 35) now mirror the day cameras exactly
  (camera south at x -11, look [-14, 3.0, 9], push rate 0.001, fov 54/53). Checker:
  scripts/proj_fix6.cjs (TV corners + narrator at start/mid/end of shots 13 and 35, all IN).
  Shot 13 re-rendered (f1082 + alt f1030/f1140): score stays 8/10, TV fully readable, narrator
  in frame pointing at it, feet in, label clear; dark share 19.4% (up from 4.7%: the dark navy
  screen itself counts as dark pixels; glowing readable screen, not empty space; still under
  25%). Shot 35 check still (f3161, dusk): TV fully readable, narrator in frame waving with
  the ironic smile, warm orange dusk sky, label clear; dark share 47.9% is the dusk lighting.
  Old billboard stills backed up in stills/batch3/before/ (shot13-billboard.jpg,
  13a/13b-billboard.jpg). Full record in stills/batch3/SCORES.md (TV change section).
- Batch 4 first pass (2026-12-02, shots 19-24, frames f1608/f1690/f1776/f1877/f1978/f2062,
  tsc exit 0): avg 3.5/10, worst first pass yet. Five of six BROKEN, same family as batch 3:
  hero character out of frame + signs cut at edges. 19: 3/10, office column dead centre whole
  shot (f1580/f1608/f1635), queue split and cut, signs fragmented. 20: 5/10, market + "BERAS
  15.000" read, but narrator walks out right in the first seconds (sliver f1660, gone f1690/
  f1720) though the beat says he watches; mother does not count money. 21: 4/10, tracking
  outruns the narrator (in frame only at f1745, sliver at f1810); one small blue bag, not heavy
  bags. 22: 4/10, worker on roof visible only at f1830, legs only f1877, gone f1925 (push-in
  pushes him out); mother does not mend clothes; roof eave crosses the top label at f1830.
  23: 3/10, no narrator and no applauding citizen in ANY frame (f1945/f1978/f2010); banner "L"
  cut by the lamp pole; "MOHON BERSABAR" sign cut at right. 24: 2/10, worst in batch, no
  narrator anywhere, one citizen half in frame at f2030 only, banner cut at BOTH edges in every
  frame ("GRAM BERHASI"), sign cut at left. Dark share 5.3-12.6%, none over 25%. Top label
  readable in all six main stills but with collisions in alt frames (19a over red banner, 20b
  awning touches label, 22a roof eave crosses label). 12 alt frames in stills/batch4/alt/.
  Full record in stills/batch4/SCORES.md. Needs a fix pass before the user sees it; NOT fixed
  in this task, per the brief.
- Batch 4 fix pass (2026-12-02, shots 19-24, re-rendered same frames f1608/f1690/f1776/f1877/
  f1978/f2062 + 10 alt frames, tsc exit 0): avg 7.3/10 (was 3.5/10), none below 7.
  19: 3 to 7 (camera back on the south sidewalk at x 12, fov 56/55, queue19A/B; the column is
  now a thin stripe in the gap between q3 and q4, whole queue + board in frame; sabar sign
  still reads only "BERSABAR", "MOHON" behind the x 22 column, same as approved shot 9).
  20: 5 to 7 (marketFixA/B [38,2,2] look [44.5,1.4,11.5] fov 54/53; narrator watches in frame
  the whole shot; mother counts money with the new ["money", k] prop, basket still on her
  other hand; bottom layered, awning clear of the label; the money stack reads small).
  21: 4 to 8 (new narWalk21X x -9 to -6.5 over f1733-1819, 0.029 m/f; the old inline walk used
  start frame 1569 so it saturated and he marched in place; tracking bagsFixA/B follow it,
  narrator centred at start/mid/end; new "bags" prop, two grocery bags with baguette + greens).
  22: 4 to 8 (yardFixA/B [-53,2,3] look [-46.5,2.6/2.8,12] fov 50/49.5, look rises with the
  push-in so the worker's head stays at sy 0.09-0.12, below the label; worker raised to y 4.07,
  ON the roof slope at z 12, was y 3.4 under the slope and hidden by the front wall; mother
  mends with the new ["mend", k] prop, folded cloth + stitching needle).
  23: 3 to 7 (bannerFixA/B [19,2,-2] look [24.5,2.2,10] fov 56/55; narrator moved to (22,0,4)
  looking up at the banner + one applauding citizen at (24,0,6); banner whole including the
  "L"; lamp moved x 22 to x 20 in world.ts so its pole no longer sits on the "L").
  24: 2 to 7 (bannerCloseFixA/B [15,2,-4] look [25,1.8,9] fov 58/57, gentle push 0.0008;
  narrator moved to (20,0,2) with the new "sceptic" expression, citizens to (20,0,5) and
  (26,0,5.5); banner whole, push-in stops in time, lamp off the banner).
  Dark share 4.1-8.0%, none over 25%. Top label clear in all six main stills (bird crosses it
  briefly around f2030 in shot 24, label still readable). Heroes verified in frame for the
  whole shot via alt frames (19, 21, 22, 23, 24 early + late). Broken stills in
  stills/batch4/before/. Checker: scripts/proj_fix8.cjs (camAt start/mid/end; note it projects
  corners only and does not test column occlusion). Lamp regression check stills
  (stills/batch4/alt/check9.jpg f730, check10.jpg f810): lamp head clear of the label in both;
  the thin pole now stands in front of ANTRE's right shoulder in shot 9 (face clear) and
  crosses the board's middle in shot 10 (still readable). Still open: the sabar sign is not
  fully whole in shots 19/23/24 (ends hidden behind the x 22 / x 26 columns); fixing it means
  moving the sign or a column in world.ts, which would change shots 9, 10, 19, 23, 24, 26.
  Shot 28 (batch 5) still has the known pre-existing issue: narrator out of frame left
  (sxL -0.16 at f2450); fix it in batch 5.

- Fix 10 (2026-12-02, user: "Perbaiki papan MOHON BERSABAR dulu" + "kurang rame di short
  antriannya" + "waktu program berhasil buat agar wahhh"): the sabar sign, the board, the
  queue and the celebration, all at the source. New checker scripts/proj_fix10.cjs models
  every occluder fix 9 missed (queue citizens as boxes, the banner as an occluder for the
  board, the sabar sign as an occluder for the board, columns, lamp pole + head, rail) plus
  framing checks for the queue, the clerk and the celebration citizens; final search tot=0,
  main=0, reg=0. world.ts: sabar sign 2.0 x 1.0 to 1.8 x 0.9 at (26.4, 1.95, 12.6); board
  lowered y 2.8 to 2.5 at (25.5, 2.5, 14.4) so line 1 clears the banner; lamp x 18 to x 17;
  column already at 20.5 from fix 9; counter to x 28.5, rail to x 33. Celebration (shots
  23/24 only): banner glow plane (pulsing radial gradient), bunting + 10 flags, 3 balloons,
  36 falling confetti. Root cause found on the stills (fix 10b): the sign text was clipped
  by its own canvas, not by any occluder; "MOHON BERSABAR" at 110px measures 1076px in
  Liberation Sans Bold (the render font), 51px wider than the 1024px canvas, so the "M" and
  the final "R" were cut; now 96px (939px) / 64px (852px), and the office sign "KANTOR
  PELAYANAN" 110px (1163px, overflow +139) to 92px (973px). cast.ts: queue 5 to 7 people in
  two dense clusters with a gap x 22..27.5 for the sign/board (q14 + ANTRE + q3 at 18.5/20/21,
  q4/q5/q12/q13 at 27.5/29.5/31/32.5, same order in shots 9/19/26); shot 23 citizens to
  (24,6), (25,7), (27,8) and shot 24 citizens to (20,5), (23,6), (25,5.5), (26.5,5), all in
  frame. toon.ts: sceptic brow [-6, 1] to [-9, 2] plus new browDrop 12 (with lookUp the brows
  sat above the hairline where dark-on-black is invisible; dropped onto the skin they read).
  Re-scored: 19: 7 to 8, 23: 7 to 8, 24: 7 to 8 (batch average for the three 8.0/10). Sign
  whole in 19/23/24, board whole in 19/23/24, banner whole in 23/24, top label clear in all
  re-rendered stills, dark share 5.6-6.3%. Regressions PASS for shots 9, 10, 26 (sign and
  board now read whole there too) and shot 12. Still open: the office sign "KANTOR
  PELAYANAN" is still fragmented by the columns in every office shot (text no longer
  canvas-clipped, but the 7 m sign spans three columns); the queue is 7 (user asked +2-3,
  so +2; an 8th has no clean spot). Shot 28 (batch 5) still has the known pre-existing
  issue: narrator out of frame left (sxL -0.16 at f2450); fix it in batch 5.

Batch 5 stills (shots 25-30), first pass, 2026-12-02: tsc exit 0; stills at f2142, f2234,
f2345, f2457, f2572, f2684 plus 12 alt frames (start/end per shot) in stills/batch5/alt/.
Scores: 25: 5, 26: 6, 27: 3 BROKEN, 28: 4 BROKEN, 29: 7, 30: 5; batch average 5.0/10.
Dark share 8.9-24.1%, none over 25% (25 borderline at 24.1% from the pothole disc under the
narrator's feet). Top label clear in all 6 main stills and all 12 alts. No keyword overlays,
no em dash. Shot 27: narrator hidden behind the SEDANG DIPERBAIKI sign for the whole shot
(f2295/f2345/f2395, only the top of his head visible). Shot 28: flagged issue confirmed,
narrator drifts out left through the shot (arm cut at f2410, half out at f2457, ~95% out at
f2505). Shot 30: IBU_PASAR missing, no laundry, no child; ANTRE half out left at mid/end.
Shot 25: narrator stands on the pothole disc for the whole shot; tree canopy sits on his
head. Shot 26: queue split by the column (4-5 of 7 visible), clerk not visible, banner cut
at left. Shot 29 usable at 7 (no firm gesture, no passing neighbours). Fix pass needed
before the user sees them; see stills/batch5/SCORES.md. Note: the narrative beat list in
STORYBOARD.md is offset by 2 from the frame table / story.ts in this stretch (JANJI poster
is shot 31, not shot 29); verdicts follow the frame table.

Batch 5 fix pass (fix 11), 2026-12-02: tsc exit 0; checker remotion/scripts/proj_fix11.cjs
verified every hero character and sign across each fixed shot's full frame range before
re-rendering (S25 bad=0, S26 bad=6, S27 bad=6, S28 bad=0, S29 bad=0, S30 bad=0).
story.ts: new cameras face25A/B (SE camera, pos [10.5, 1.6, -1.5], look [7, 1.2, 2],
fov 42/40), queue26A/B (pos [10, 1.9, -4], look [24, 1.4, 12], fov 58/57, zoom-only B),
nodFixA/B (pos [4, 1.7, -3.5], look [8.5, 1.1, 2], fov 48/47), officeGestFixA/B
(pos [12, 1.8, -4], look [18, 1.4, 3], fov 52/51), togetherFixA/B (pos [-7, 1.9, -3.5],
look [-2.5, 1.2, 2.5], fov 50/48, zoom-only B). cast.ts: shot 25 narrator x 10 to 7;
shot 27 narrator x 6 to 8.5; shot 29 new sternPoint(f) (ramps in with the stern swap at
f2550) plus a formWalk passerby at z 7 from x 17.5; together() re-staged to narrator
(-2.5, 2), IBU_PASAR (-3.3, 2.6) with basket, ANTRE (-1.7, 1.4), plus new kidRun()
(KID outfit, mode run, +x from x -3 at 0.09 m/f on the north sidewalk z 6.5).
world.ts: third laundry line laundryLine(-2, 4, 8.5) (behind the shot-30 group); laundry
colour-index bug fixed: clothCols[(i + round(x0)) % 4] goes NEGATIVE for negative x0
(JS % keeps the sign), so every line had two cloths with colour undefined (white, reads
as flat grey in shadow, invisible against a dark window) and one cream cloth; index is
now clothCols[(((i + round(x0)) % 4) + 4) % 4], so all three lines cycle cream / pink /
blue-grey / yellow as intended. STORYBOARD.md: narrative beat list renumbered to match
the frame table (old 4 to 5, 5 to 6, 6 to 8, 7 to 9, 8 to 10, 9 to 11, 10 to 12, 11 to 13,
12 to 14, 13 to 15, 14 to 16, 15 to 17, 16 to 18, 17 to 19, 18 to 20, 19 to 21, 20 to 22,
21 to 23, 22 to 24, 23 to 25, 24 to 26, 25 to 27, 26 to 28, 27 to 29, 28 to 30, 29 to 31,
30 to 32, 31 to 34, 32 to 34, 33 to 35, 34 to 36); stale queue cross-references fixed
("same queue as shot 7" to "same queue as shot 9"; "The queue in shots 7, 17, 24" to
"The queue in shots 9, 19, 26"); the two pre-existing em dashes removed, em dash count 0.
Re-scored: 25: 5 to 7, 26: 6 to 7, 27: 3 to 7, 28: 4 to 7, 29: 7 to 8, 30: 5 to 8;
batch average 5.0 to 7.3/10, none below 7, none broken. Dark share 6.5-12.9%, none over
25% (25 dropped 24.1% to 12.9%). Top label clear in all 6 main stills and all 4 new alt
frames. Narrator visible for the whole of shots 27 (f2295/f2345/f2395) and 28
(f2410/f2457/f2505), confirmed in the alt frames. IBU_PASAR and ANTRE both fully in frame
in shot 30, with the child running past and the laundry hanging behind the group.
Regressions PASS for shots 3, 4, 14, 16 (re-rendered after the laundry line and colour
fix; the coloured laundry is an improvement, shot 3's storyboard explicitly wants it).
Still open after fix 11: shot 27 office sign + board cut at the left edge (least-bad
framing; a narrower fov makes the board worse, moving west brings the canopy back onto
his head); shot 26 clerk in frame but small and hard to read, office sign fragmented by
columns (known residual); shot 28 narrator small (~28%), no flag, no passing citizen;
shots 25/29 raised hand reads as a floating dark ball (thin pale arm of the wave/point
pose); shot 30 zebra still fills the lower ~35% as a foreground layer, cream cloth mostly
hidden behind the narrator's head; bottom ~35-45% plain road in 25/26/27/28.

Fix 12 + fix 13 (2026-12-02, wowo chose "Dua-duanya": both residuals in batch 5).
Defect 1, shot 27 office sign + board cut at the left edge: the x16 shade tree's canopy
blocked the board and the sign from the shot-27 camera, the x18 column blocked the sign's
west end, and the board's east corner sat at the frame edge (nx -0.98). The board (2.4 m)
cannot sit whole in the 1.53 m clear gap between the col18 and col20.5 shadows from this
camera (measured with the checker), and moving it west would take it out of frame in the
five approved office shots, so it is hidden in shot 27 only (gated in world.update(), same
pattern as the celebration dressing) and stays whole elsewhere; the x16 tree is hidden in
shot 27 only for the same reason. The office sign moved west 1 m, centre x 26 to 25 (still
7 m wide, same y, now aligned with the banner's centre x 25), so its west end clears the
x18 column. New nodFix camera: pos (5.3, 1.7, -2.8)/(5.5, 1.65, -2.5), look (9.5, 1.25, 2),
fov 50/49. The sign is no longer cut at the frame edge (reads "KA...R PELA...AN") but is
still fragmented by the x20.5 and x26 columns, the known residual in every office shot; the
checker only samples a sign's four corners, so it passed the sign while the stills show
the column fragmentation. Moving the x20.5 column was ruled out (fix 9 deliberately moved
it there from x 22 to clear the sabar sign and board). Narrowing the 7 m sign to fit
between two columns would shrink its text in all seven office shots; not done, needs
wowo's call. Regression on office shots 9/10/19/23/24/26 IDENTICAL to the old geometry
(49/2/39/8/12/18), zero regression from the sign move.
Defect 2, empty road at the bottom in shots 25/26/27/28: look y pitched up (face25 1.2 to
1.35, queue26 1.4 to 1.55, nodFix 1.1 to 1.25, officeGestFix 1.4 to 1.55; checker confirms
feet stay in frame) plus foreground fill built from code in world.ts: 14 traffic cones
(orange ConeGeometry + white band + square base) beside the SEDANG sign and the potholes,
a second zebra crossing in front of the office (x 12..17, same construction as the shop
crossing), 3 flat repair patches, 6 larger debris pieces. Props at z 0.5 fall below the
frame's bottom edge in the low close-up cameras, so the effective fill sits at z 1.5..3.
Road share (plain asphalt in the lower 45% band, measure_fix12.py) went 31.2/30.2/37.5/36.3%
to 25.4/15.8/25.1/21.2%; shots 26 and 28 are under the 25% target, shots 25 and 27 are a
hair over (0.4pp and 0.1pp, within the metric's noise). Dark share 9.2-15.4%, none over 25%.
Re-scored: 25: 7 (was 7), 26: 7 (was 7), 27: 7 (was 7), 28: 7 to 8; batch average 7.3/10,
none below 7, none broken. Narrator visible for the whole of shot 27 (f2295/f2345/f2395,
new alt frames 27a-fix12/27b-fix12), head clear of the x10.5 canopy (the checker's overlap
flag is conservative; the stills show the canopy beside his head). Top label clear in all
4 main stills and both new alt frames. Stills backed up: fix-11 versions in
stills/batch5/before/fix11/, fix-12 versions in before/fix12/.

Fix 13 (2026-12-02, wowo chose "Perkecil papan biar utuh": shrink the office sign so it
reads whole). Only the sign changed in world.ts: PlaneGeometry 7 x 1.75 m at (25, 4.6,
14.4) to 4.6 x 1.15 m at (23.75, 4.6, 14.4); same 1024x256 canvas and 92px font, text
verified 973px in Liberation Sans Bold with PIL (51px total margin; 110px would be 1163px
and overflow, the fix-10 lesson). Letters now 0.30 m cap height (was 0.45 m). Columns NOT
moved; sabar sign, board, banner, cameras, queue untouched. New checker
scripts/proj_fix13.cjs is sample-based (21 x-positions x 3 y-levels across the text band)
because the fix-9/10/12 checkers only test a rect's four corners and therefore PASSED a
sign whose middle was cut by columns. Result: best narrowing (centre x23.75, w 4.6) raises
mean text visibility across the seven office shots 36% to 48%, worst shot 19% to 33%;
no candidate reaches whole, because the PROGRAM BERHASIL banner (z 9.2) is the binding
occluder from the eastern cameras (shots 10/23/24) and the column shadows sweep across
each other as the cameras move (shot 27's x18 shadow reaches x 23.5 while shot 10's x20.5
shadow starts at x 21.6). HONEST RESULT, confirmed on the re-rendered stills: the sign
does NOT read whole in any of the seven office shots. 9: "KANTO...AYANAN", 10:
"...R PELAYA[N]", 19: "KANTOR...AYANAN", 23: "...AYANAN", 24: "...OR PELAY...", 26:
"KANT...ELAYAN..N", 27: "KANTOR P...NAN". More letters visible everywhere than before,
but still fragmented. Regression check (proj_fix12.cjs regress) IDENTICAL to the fix-12
baseline (49/2/39/8/12/18): sabar sign, board and banner still whole wherever they were
whole (board "PENGUMUM / JAM LAYANA" in shot 26 and sabar sign partly behind the narrator
in shot 10 are pre-existing, identical in the pre-fix13 stills, verified by comparison).
Dark share 7.3-14.9% in the seven stills, none over 25%; road share 26: 15.8% (unchanged),
27: 25.0% (was 25.1%). Re-scored: 26: 7 (was 7), 27: 7 (was 7); batch 5 average stays
7.3/10. Top label clear in all seven stills. Stills: fix13-shot09/10/19/23/24/26/27.jpg
in their batch folders, mains updated, pre-fix13 mains in before/fix13/. Making the sign
whole needs wowo's call on a bigger change: move the banner (re-stages the approved
celebration in 23/24), re-stage the seven office cameras, or mount the sign forward of
the colonnade. Narrowing alone has reached its geometric limit.
Still open after fix 12 + fix 13: office sign "KANTOR PELAYANAN" not whole in ANY of the
seven office shots (9, 10, 19, 23, 24, 26, 27) after narrowing; needs wowo's call on
moving the banner, re-staging the cameras, or mounting the sign forward (see Fix 13
above); shots 25/27 road a hair over 25%; shot 26 clerk small, board east letters
behind the column (pre-existing, identical in fix 11); shot 28 narrator small (~28-30%),
no flag, no passing citizen; shots 25/29 raised hand reads as a floating dark ball; shot
30 zebra fills the lower ~35% as a foreground layer, cream cloth hidden behind the
narrator's head.

Fix 14 (2026-12-02, wowo: "tempat kantor pelayanan dan program berhasil jangan satu
tempat buat beda tempat" - the office front and the PROGRAM BERHASIL celebration are TWO
different places). New town square / alun-alun on the south side of the street, opposite
the office (x 19..31, z -13..-4): warm sandstone paving (BoxGeometry 12 x 0.07 x 9, top
flush with the road at y 0.02 so the cast ground shadows still sit on it), terracotta
backdrop wall (12 x 5.5 x 0.9 at (25, 2.75, -13.05)), low planters with shrubs at the
wall's ends. No pennant poles (both spots put a pole in a foreground or crowding citizen3).
The banner (same 6 m, y 3.6, centre x 25, now rotation.y 0 facing north at z -12.5),
glow (z -12.35), bunting (z -12.3), balloons (z -11.5) and confetti (z -11.5..-10) moved
there; the banner is now gated to shots 23/24 only in update() (it used to hang at the
office front in every shot). Shots 23/24 re-staged at the square (narrator (22,-6) /
(20,-4), citizens (24,-8), (25.5,-7.5), (26.5,-8) / (21,-7), (24,-8), (25,-7.5), (26,-7);
narrator keeps `sceptic`) with new cameras plazaA/B (base (20,1.9,1), look (24.5,2,-9.5),
fov 56/55) and plazaCloseA/B (base (17,2,0), look (24,1.9,-9), fov 60/59) - three checker
rounds to get there (first cameras stood too close/west: narrator out left, citizens out
right, banner cut left). New checker scripts/proj_fix14.cjs (sample-based, like fix 13)
also models the balloons and the people at start/mid/end; end frames are f2014/f2098
because the boundary frames f2020/f2104 render as the NEXT shot in the stills (the
camera at the boundary is still the old shot's camera, so the checker is unaffected, but
the stills are not). First stills found three more defects, all fixed at the source:
red balloon half-cut at the left edge (x 21.5 -> 22.5); two shot-24 citizens hidden behind
the narrator's head ((22,-7) -> (21,-7), (23.5,-8) -> (24,-8)); a stray grass-tuft cone
in front of the narrator's legs (green tuft i 157 at (21.64,-4.22), scale 1.57, found by
replicating the rng(SEED+13) placement - any tuft in the square cameras' foreground lane
x 20..25, z -4.5..-3.5 is shifted 5 m west in world.ts, out of the square cameras' view
and behind the batch-1 street cameras). HONEST RESULT on the office sign: moving the
banner away helped (text visibility 9: 62%, 10: 71%, 19: 67-71%, 26: 51%, 27: 48-57%; was
36% mean / 33% worst in fix 13) but the sign does NOT read whole in any of the five
remaining office shots. The fix-13 claim that the banner was the binding occluder was
only half right: it was binding for the eastern cameras, but the x20.5 column fragments
the sign from every office camera too (plus x18 in shot 27, lamp/tree16 in shot 26).
Making it whole needs moving a column or the sign, which needs wowo's call. Re-scored:
23: 8, 24: 8 (both new place, banner whole, celebration festive, narrator sceptic and in
frame for the whole shot, all citizens in frame); 26: 7 (was 7), 27: 7 (was 7); 9/10/19:
PASS, no regression. Dark share 4.0-11.7% in the seven stills, none over 25%; top label
clear in all seven stills and all four alt frames. Stills: fix14-shot09/10/19/23/24/26/
27.jpg (+ alt 23a/23b/24a/24b) in their batch folders; pre-fix14 mains in
before/fix14-before/ (batch2/4/5). Docs updated: STORYBOARD.md beats 23/24,
ENVIRONMENT_BIBLE.md landmarks, SHOTLIST.md rows 23/24, SCORES.md (batch4 + batch5).
Still open after fix 14: office sign not whole in ANY of the five remaining office shots
(9, 10, 19, 26, 27); needs wowo's call on moving a column or the sign. Shot 23: banner
panel's left edge at the frame edge at the end frame (text whole); sceptic subtle at the
wide scale. Shot 24: citizen4 close to the right edge at the end frame (sx 0.95).

## Fix 15 (2026-12-02, wowo: "Geser kolom/papan biar utuh")
The office sign "KANTOR PELAYANAN" now reads WHOLE in all five office shots. Changes in world.ts only: x 20.5 column REMOVED (colonnade now [18, 26, 30, 34], the 18->26 bay a double-width entrance bay); office sign centre x 23.75 -> 26 (same 4.6 m width, y 4.6); street lamp x 17 -> 14 (its pole was the last blocker in shot 27). Checker scripts/proj_fix15.cjs (sample-based, columns as true cylinders r 0.30; also models citizens): office sign 100%, sabar 100%, board 100% in shots 9, 10, 19, 26, 27 (sabar 98% only at shot 27's end frame, pre-existing edge). Ruled out: column x 24 breaks the sabar (52%), x 28.5 hides queue citizen q12 in shots 19/26, x 31.5 crowds the x 30 column into a 1.5 m pair, x 15.5 stands off the office wall; sign cx 25 drops shot 27 to 76-81%. The checker's tree16 sphere over-blocks citizens (proved by the fix14-shot19 still: the canopy sits clear of their heads); its column results are accurate. tsc --noEmit exits 0. Re-rendered stills fix15-shot9/10/19/23/24/26/27.jpg; pre-fix15 mains backed up in stills/backup_fix14/. Scores: 26: 8 (was 7), 27: 7 (was 7); 9/10/19/23/24: PASS. Shots 23/24 pixel-identical to fix 14 (same sha256), celebration untouched. Dark share 5.0-14.0% in the seven stills, none over 25%; top label clear in all seven stills. Side effect: shot 26's board east letters now read whole (were behind the x26 column). Still open: shot 23 banner panel's left edge at the frame edge at the end frame (text whole); shot 24 citizen4 close to the right edge at the end frame (sx 0.95); shot 27's big flat grey office wall and the large dark pothole ellipse (14.0% dark share); shot 26's tree16 canopy crowding the top-right corner; clerk small and hard to read. Docs updated: ENVIRONMENT_BIBLE.md landmarks, SCORES.md (batch2 + batch4 + batch5).

## Batch 6 first pass (2026-12-02, LAST batch)
Rendered stills shot31-36.jpg (f2792, f2881, f2947, f3037, f3161, f3265) + 7 alt frames
(31a/31b f2740/f2840, 32a/32b f2860/f2905, 34a f3010, 35a/35b f3110/f3220).
`npx tsc --noEmit` exit 0 before rendering. Batch average 7.0/10 (31: 6, 32: 6, 33: 6,
34: 7, 35: 8, 36: 9), none broken: narrator in frame in every main still and every alt
frame, "4K" TV fully readable in shot 35 (all three frames), closing hashtag fits fully
in shot 36. Dark share 8.1-13.8% in shots 31-34; shot 35 is 47.9% (dusk lighting, dark
brown road + dark navy screen, not empty space); shot 36 is 96.0% (the black card itself).
Top label clear in all six main stills and all seven alt frames (a pixel-band dark-count
metric misread the pill over bright blue sky and orange dusk sky; corrected by direct
crop inspection of 31a, which shows the label present). Shot 35 still is identical to
the earlier TV check still (same sha256 as shot35-check.jpg). Fix candidates for the
parent: (1) shots 32-33 worker staging - staged at (4, 0, 3) but never in frame in shot
32 (three samples) and half-cut at the left edge in shot 33 with the broom unclear;
(2) shots 31-33 empty road at the bottom (~40-45% plain road); (3) shot 34 "open hands"
snap shows only one raised hand, reading as a floating dark ball (known residual).
Shots 35 and 36 usable as-is.

## Fix 16 (2026-12-02) - batch 6 worker, road fill, open hands
Fixed batch 6 before presentation. Changes in src/videos/fourk/: toon.ts (new SideOpts prop
"broom" - push-broom in the near hand, handle down-forward to a straw bristle fan on the
ground ahead of the front foot at +0.32*HH with 2 dust puffs, fan inside the 600-wide card;
new FrontOpts option openHands - BOTH arms spread wide, hands open at shoulder height
below the chin, plus 3 short finger strokes fanning up-out from each hand dot in the
behind-arm pass so the hand reads as an open palm, not a ball); cast.ts (workerSweep now
takes x as number or (f) => number and passes prop "broom"; shots 32/33 call it with
(ff) => narWalk32X(ff) + 2.5 / narWalk33X(ff) + 2.5, so the worker walks 2.5 m ahead of
the narrator and keeps pace; shot 15 keeps static x=2; shot 34 openHands: f < 3030 ?
undefined : 1, snap at f3030, arms down before); world.ts (new fill3133 group - 5 cones,
3 patches, 4 debris, reusing fix-12 materials, all at least 0.5 m south of the narrator's
path z 2 and the worker's path z 3, gated in update() to shots 31/32/33 only). Checker
scripts/proj_fix16.cjs (three.js lookAt projection): no STATIC worker x works (wx=0 clean
in shot 32 but 3/5 bad in shot 33; wx=4 old position 5/5 bad in shot 32); walking worker
wx = narWalkX(f) + 2 clean at all 10 sampled frames, d=2.5 also clean (bad 0/10, badBroom
0/10, overlap 0/10), d=3 fails the broom at 4/10; road-fill map: the visible road wedge is
narrow (~1-2 m wide per z-row) and tracks the look point, fill at sy > 0.8 sits below the
narrator's feet. d=2 was rendered first, but alt 33a showed the two heads touching, so
the gap was widened to 2.5 and the six worker stills re-rendered. tsc --noEmit exit 0
before and after the d=2.5 change. Re-rendered mains shot31 f2792, shot32 f2881, shot33
f2947, shot34 f3037 + alts 31a/31b, 32a/32b, 33a/33b (new), 34a, 34b (new, snap hold) +
regression shot15 f1255; pre-fix stills in stills/batch6/before/fix16/ and
stills/batch3/before/fix16/shot15.jpg. Scores: 31: 7 (was 6), 32: 8 (was 6), 33: 8 (was 6),
34: 8 (was 7), 35: 8 PASS (pixel-identical to pre-fix, same sha256), 36: 9 PASS
(pixel-identical); batch average 8.0 (was 7.0), none below 7, none broken. Dark share:
31: 10.2%, 32: 12.2%, 33: 13.5%, 34: 13.9%, 35: 47.9% (dusk), 36: 96.0% (black card).
Top label clear in all four mains and all eight alts. Worker visible sweeping behind the
narrator in shot 32 and fully in frame with a readable broom in shot 33 in all six sampled
frames, with a clear head gap at d=2.5; shot 34 snap shows both open hands with finger
fans, arms attached, snap holds at f3070, quiet beat arms down at f3010. Regression:
shot 15 visually unchanged (narrator centred, counting hand, lamp clear of his head,
worker not in frame, dark 9.2%) except two shophouse wall panels at the left edge now
render dark where the batch-3 still showed a lit yellow window; traced to the fix 12-15
era, not fix 16 (worker card projects to sx -0.97..-0.68, fully off-frame; fill gated off
in shot 15; shot 14 shows the same small difference, and fix 16 does not touch shot 14;
shot-15 re-render with current code is bit-identical). Still open: shot 31 narrator static
with arms hanging (head-turn beat does not read); shot 32/33 flat dark wall panels
(pre-existing) and the big foreground cone slightly dominating shot 32; shot 34 zebra
dominates the lower ~35% and the yellow stripe sits behind his head (both pre-existing);
the worker glides in his planted push-stance while walking (no walk cycle in push mode).
No em dash in any edited file (verified by grep).

## Final audio mix + karaoke subtitles (2026-12-02, after batch 6 approval)
- Final mix: audio/final_mix.wav, built by audio/build_audio.py (adapted from
  PROJECT_KONDA/audio/build_audio.py). 110.00 s exactly (3300 frames @ 30 fps),
  48 kHz stereo, peak 0.89 (no clipping). VO is wowo's voice note, cleaned
  (high-pass 120 Hz, expander gate) and levelled to RMS 0.085, same as Konda.
  Bed ducked to 0.45 under all 27 VO lines. Music: procedural piano + strings,
  2 s bars, sections follow the VO arc (gentle opening, light ironic "Tenang"
  x3, playful 4K lift, sparse turning point, steady three examples, full irony
  celebration, "Mohon bersabar" dip, rising argument, hopeful, sparse
  punchline, fade last 2 s). SFX: street traffic bed throughout, car whooshes
  at 8/32/52/84/100 s, birds 0-8 s and 88-92 s, market chatter 49-57 s
  (VO15) + stall clinks, office murmur 20-28 s and 72-76 s + paper rustles,
  footsteps at 30.5/31.7/32.9/49.5/50.7/99.5/100.7 s. Stems next to the mix:
  audio/music.wav, audio/sfx.wav, audio/vo48.wav (48 kHz mono decode).
  Verification: VO-line RMS 0.1063, gap (bed-only) RMS 0.0639, speech vs
  ducked bed 3.6x (11.0 dB) during VO, better than the Konda precedent
  (~2.5x, ~8 dB; Konda gap RMS 0.0905). VO correlation 0.970 vs the cleaned
  VO track at lag 0 ms (no offset). Tail 107.66-110.00 s RMS 0.0181, fading.
  Last word ends 107.66 s, inside the 110 s composition; mix padded to
  exactly 110.00 s. No timing mismatch found.
- Karaoke ASS: remotion/FINAL_4K_karaoke.ass, built by
  remotion/scripts/build_karaoke_ass_v2.py (adapted from the Konda v2
  builder; build_ass.py now holds the 4K 27-sentence plan, build_karaoke_ass.py
  the v1 mechanism, superseded). v2 mechanism: per-word-state events,
  alpha-hidden later words, ZERO \k tags (libass renders \k unswept parts as
  grey ghost text, proven in Konda). 80 word groups -> 210 events, one per
  script word; max 3 words per group; Poppins ExtraBold 90px shrinking to
  60px (38 groups shrunk), white + black outline, Alignment 8, MarginV 346
  (former big-keyword position). Verification: all 210 event starts equal the
  measured faster-whisper word starts; word sequence matches script.md
  exactly (spelling + order, all mishearings corrected: ga->nggak,
  kalo->kalau, sebenernya->sebenarnya, udah->sudah, setia pada->setiap ada,
  sampe->sampai, bukan kapan->bukankah; hyphen splits Lama-lama,
  terus-terusan, jangan-jangan, janji-janjinya); events ordered,
  non-overlapping, first starts 0.00 s, last ends 107.76 s, all within
  0-110 s; max group width 999 px (limit 1000). Burn test on a black clip
  (libass, ffmpeg ass filter): t=0.30 shows "Kalian pernah", t=0.45
  "Kalian pernah nggak", t=41.30 "Katanya... Kerja,", t=101.70 "Hasilnya",
  t=107.60 "saja?" (last group is a single word), zero ghost grey pixels in
  all five frames, hidden words fully invisible. No em dash in the ASS or
  any edited file. Phrase reference file remotion/FINAL_4K.ass also built
  (27 sentences, alignment check); note its long sentences exceed the 920 px
  phrase width at the 30 px floor, it is reference only, never burned.
- Both files ready for the GitHub push / full render. No video rendered,
  nothing pushed, no run triggered.
