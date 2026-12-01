# SKILL CHECKLIST — "API DI PAPUA SELATAN" (Remotion + three.js rebuild)

Project: `~/workspace/PROJECT_API_DI_PAPUA/remotion/` — composition `PapuaShort` (1080x1920, 30 fps, 1800 f, 60.00 s).
World: code-built 3D diorama (three.js, no GLB, no pasted images, no generative AI).
Characters: 2D from code (bridge `toon.ts` Pen API, cast system, camera-facing billboards).

## Skills used, in order

### 1. `cartoon_3d_short` (primary — the whole build follows it)
- Read `SKILL.md` + all `templates/bridge/` files in full (story.ts, world.ts, build.ts, cast.ts, toon.ts, lights.ts, shade.ts, paint.ts, ink.ts, lensblur.ts, grade.ts, cardshade.ts, Bridge.tsx).
- Reused as-is: `shade.ts` (two-tone), `ink.ts` (world outline pass, NOINK layer), `lensblur.ts` (DOF), `cardshade.ts`, `paint.ts` (Canvas2D textures).
- Reused adapted: `build.ts` (Batch/Strand/boxGeo, `addVeg`/`vegRad` exported), `toon.ts` (Pen API + Papua outfits WARGA_1/WARGA_2/IBU/ANAK/PETUGAS, cloth-over-nose, bucket/hose props, helmet), `grade.ts` (GRADE_FIRE/SMOKE/CHARRED/HOPE added), `lights.ts` (5 Papua phases), `cast.ts` (Pool/Actor/Fx + Papua staging), `Papua.tsx` (ThreeCanvas + post chain ink → lens → bloom → NEUTRAL → grade).
- Deliberately NOT reused: the bridge GLB kit loader (`loadKit` / Kenney GLB) — user spec forbids GLB props. Every prop is code-built (boxGeometry, cylinders, icosahedrons, canvas-painted textures).

### 2. `remotion_best_practices` (router — applied where it fits)
- Composition registered in `src/Root.tsx` (`PapuaShort`, 1080x1920, 30 fps, 1800 f).
- Stills-first workflow: `npx remotion still src/index.ts PapuaShort <out> --frame=<f> --image-format=jpeg` per shot, mid-shot frames, `--timeout=300000` (the 30 s default page-function timeout is too short for the DOF lens gather in headless SwiftShader).
- Full render discipline: **no full 60 s render without the user's explicit ask** (stills stage only, batches 1–2). No GitHub Actions setup in batch 1–2.
- Studio preview NOT used (headless subagent, no live browser).

### 3. `motion_design` (principles actually applied)
- **Never linear**: every camera move is a symmetric smootherstep glide (`glide()` in `story.ts`, 18–40 f keys); every hold creeps push-in (`pushK`, 0.15–0.35 %/f); no static hold ≥ 4 f; no random shake.
- **Three motion layers per shot** (primary / secondary / ambient): primary = camera + hero action (walk, point, fire wall); secondary = props (bucket swing, flame flicker + lean +x, shutter, hose spray); ambient = clouds drift +x, grass sway, birds fly +x, smoke/embers/ash drift +x, water shimmer — running from the first second of every shot.
- **Choreography**: hero leads (character / fire front), background layers follow at lower amplitude; hard cuts only, one narrative beat = one cut, no cross-dissolves.
- **Disney principles**: anticipation (villager stops before pointing, f210), follow-through (flame lean −0.18 rad +x, smoke drift +x, ember streams), squash/stretch (flame flicker scale 0.85–1.15), arcs (bird flight, ember rise, water arc).
- **State changes are snaps, not morphs**: expression snaps neutral → nervous (f210) → shock (f330); lids blink in 4-frame swaps (`lidAt` + SWAPS).
- **1/3 rule**: no camera move travels more than ~1/3 of the screen without a keyframe change (glides broken into 18–40 f keys with push-in creep between them).

## VO hook / open-loop gap (flagged, audio NOT changed)
- VO01 (0.00 s) is a gentle statement, NOT a 3-second hook; the open loop ("diduga dibakar", VO02 at 5.56 s) is only answered at VO07/VO08 (40.88 s / 49.96 s).
- Compensation (visual only): striking opening aerial dive (shot 1) + spreading-fire escalation (shots 3–9: small flame → wall of fire → smoke → charred land) keeps the loop alive until the answer lands. Flag also recorded in `src/videos/papua/story.ts` header.

## Locked facts (FACT_CHECK.md)
Merauke, Papua Selatan, to 8 Nov 2026: 427 hotspots, 830 ha burned (BNPB via ANTARA 9 Nov 2026); indication of land clearing by burning (unverified); Polres Merauke still investigating (per 10 Nov 2026); NO company/individual names. VO: approved ElevenLabs Riri Rida mix (60.00 s) — do not re-record.

## Full shot list (19 shots, `src/videos/papua/story.ts`)
| # | Frames | Light | VO | Beat |
|---|--------|-------|----|------|
| 1 | 0–89 | morning | VO01 | Aerial dive over green savanna + wetland, then low close-up by the water: villager strolls toward camera with a bucket, reeds + puddle behind (rounds 8–12 reframe) |
| 2 | 90–179 | morning | VO01 | Low glide, villager walks +x with bucket, village behind |
| 3 | 180–269 | fire | VO02 | Villager stops, points at a small flame in dry grass |
| 4 | 270–359 | fire | VO02 | Fire CU, then cut to worried face CU (expression snap) |
| 5 | 360–449 | fire | VO03 | Aerial pullback, burning savanna + "427 TITIK PANAS / 830 HEKTARE" |
| 6 | 450–539 | fire | VO03 | Tracking the fire wall from the front side: villager flees toward camera, flame wall behind him (rounds 8–12 reframe) |
| 7 | 540–613 | fire | VO03 | Smoke columns thicken, trees darken, birds leave |
| 8 | 614–704 | fire | VO04 | Fire front advances: tight low shot, villager flees toward camera, charred trunks + embers at the burn edge (rounds 8–12 rebuild) |
| 9 | 705–811 | fire | VO04 | Wide — scale of the burn, charred ground behind the front |
| 10 | 812–905 | smoke | VO05 | Settlement in smoke — mother closes the window, child beside her |
| 11 | 906–1018 | smoke | VO05 | CU: child covers nose with white cloth, mother holds his hand |
| 12 | 1019–1112 | smoke | VO06 | Officer + villagers advance with hose and bucket |
| 13 | 1113–1226 | smoke | VO06 | Water sprays onto embers, steam rises |
| 14 | 1227–1320 | charred | VO07 | Aerial pullback over blackened land, thin smoke wisps |
| 15 | 1321–1410 | charred | VO07 | Ground level: charred trunks, ash, one fallen branch |
| 16 | 1411–1498 | charred | VO07 | Embers cooling in grey light, last smoke thread |
| 17 | 1499–1619 | hope | VO08 | CU: one small green sprout in the ash, warm light shaft |
| 18 | 1620–1709 | hope | VO08 | Crane up from the sprout: green returning at the burn edge |
| 19 | 1710–1799 | hope | VO08 | Wide hopeful sky + "CEGAH PEMBAKARAN LAHAN — USUT BERDASARKAN BUKTI" |

## Batch log
- **Batch 1** (2026-12-01): shots 1–5, stills in `stills/batch1/` (f45/135/225/315/405). Scores in `stills/batch1/SCORES.md`. `tsc --noEmit` passes.
- **Batch 2** (2026-12-01): shots 6–10, stills in `stills/batch2/` (f495/577/660/758/859). Scores in `stills/batch2/SCORES.md`. `tsc --noEmit` passes.
- **Fix pass, rounds 1–7** (2026-12-01, "Perbaiki batch 1+2 dulu"): thick limbs in `toon.ts` (leg/arm tubes 20u/15u, colour mix 0.35); opaque layered flames (`transparent: false` + `alphaTest: 0.5`, 2 cards per slot); smoke rebuilt as rising columns; corridor trees moved to z ≥ 15 behind the flame line; characters in every shot (S01 villager by the wetland, S06/S08/S09 runner, S07 watcher, S10 family re-staged + bigger); mother's dress → bell, child's mask → curved with straps, windows → frame + warm glass + shine, shutter → framed panel; label box → flat cream with thick black outline; reframes (S02 closer, S04 full-body, S09 look at the front, S10 closer); camera-key timing rule (a glide key starts 20 f BEFORE the mid-shot still frame, so the still shows the intended second framing). Round 7 re-rendered S08 only. Scores after this pass (parent): S01 6, S06 5, S08 4 — the other seven shots were not re-scored by the parent.
- **Fix shots 01/06/08, rounds 8–12** (2026-12-01, batch 3 held): ONLY shots 01, 06, 08 re-rendered (same mid-shot frames f45/495/660, same folders). `tsc --noEmit` passes. New scores: S01 7, S06 8, S08 7 (see SCORES.md files). What changed:
  - **Front-side camera grammar (S06/S08 core fix):** the old west-side cameras looked ALONG the fire line, so the wall was edge-on (one flame at a time, cut off) and runner/flames were ~30° apart in a 26° portrait frame. Cameras now stand EAST of the runner and look WEST — the runner sits between camera and flames, centred at 52–55%, and the wall fills the background. S1b likewise re-shot from the east: the villager strolls toward camera at 43%.
  - **Flame colour:** HDR multiplier 1.8/1.2/0.5 → 1.3/0.85/0.35 (front), 1.35/0.75/0.3 → 1.0/0.55/0.22 (back); outer texture #D93A08 → #C22E05 — the old values bloomed the whole flame white-pink.
  - **Flame density:** 40 slots @ 1.4 m → 64 slots @ 0.85 m (the front-side wedge only caught ~2 slots before).
  - **Dry grass burns where the flames stand** (`x < frontX`, was `x < charX`) — brown cones in the flame band are gone.
  - **Hero charred trunks (S08):** 2 tall trees in the flame band at (48,4) and (49,5.5), green until the front reaches them (`frontX > x − 1`), then `mkCharTree` trunks with branches.
  - **S01 tree line:** near-zone cluster pushed out to 40–50 m (x −48..−38, z 30..36, 4–6 m tall) after two nearer spots still filled the top 34% — the cluster kept landing on the low camera's view axis; S1b wedge exclusion widened to x −55..−6, z 10..45. Reeds by the puddle removed (read as grey fence poles).
  - **Foreground tufts:** 150 → 310 total (S6/S8 strip densified + extended to x 56; 40 big hero tufts 0.42–0.7 m in the S08 wedge; 80 tufts along the S1b camera axis). East-camera lane exclusion (x 30..65, z −6..0); fire-corridor exclusion widened z < 13 → z < 16 (a savanna tree at ~(32,14) blobbed S08's top-left corner in round 11).
  - **Run-phase alignment for stills:** front-march lift peaks at phase 0.25, feet together at 0/0.5 — the runner now takes a `ph0` offset so the mid-shot stills land on phase 0.25 (S06 +0.75, S08 +0.65); the S01 stroll likewise shifted (+0.86) so f45 lands on 0.25. S09's runner is untouched (its still already catches a stride).
- **Batch 3** (2026-12-01): shots 11–19, stills in `stills/batch3/` (f962/1066/1170/1274/1366/1455/1560/1665/1755). Scores in `stills/batch3/SCORES.md`. `tsc --noEmit` passes. Round-1 viewing scores (provisional, agent-scored): S11 4–5, S12 4, S13 5, S14 4, S15 4, S16 4, S17 3–4, S18 4, S19 6.
- **Batch 3 fix, rounds 1–4** (2026-12-01, user verdict 17:12 WIB option A — fix the scorched/hope arc first, do NOT go to full render). Final scores: S11 8, S12 7, S13 7, S14 7, S15 7, S16 7, S17 9, S18 7, S19 8 (average 7.4/10, was ~4.4/10). What changed:
  - **System-level fire-phase fix (`story.ts`):** `fireU` no longer decays (0→1 over f180–810, stays 1 — the old decay let the front retreat 63→38.25 and the char shrink 58.6→33.85, so burned land "un-burned"). New `flameU(f)`: 1 for f180–1112, decays 1→0 over f1113–1226 (shot 13, the hose shot), 0 from f1227. New `smokeU(f)`: 1 until f1227, 0.35 charred, 0.15 hope. Embers cool by phase (220 + 7 m rise / 70 + 1.2 m + 0.6 opacity / 25 + 0.8 m + 0.4 opacity).
  - **Charred ground (`world.ts`):** depth 13→20→36 m (proportional: `cd = min(36, cw*0.55+6)`, z −12..24 at full spread); 4 secondary char blobs; 3 fallen branches ([26,4], [30,8], [38,2]); 2 burn-zone charred trunks at (22,9) and (27,11); char texture reworked to grey-black ash (#211E1C + 1400 ash-grey speckles + 60 ember glints). **Grass burns:** green grass + tufts + dry grass are consumed inside the char strip (f≥180, x in [8, frontX−2], z in [6−cd/2, 6+cd/2]) — the old code never burned green grass, so green cones poked through the ash. **Scorch trees (round 3):** savanna trees just north of the burn (x 8–63, z 16–30) char when the front passes them (green/charred pairs, same swap as the corridor trees) — the round-2 S15/S16 stills still had a green tree wall directly behind the char strip.
  - **Ember/ash points:** the old `PointsMaterial` had NO map, so every ember rendered as a hard-edged SQUARE (S15's floating orange tiles) at size 0.14. Now a soft radial disc texture + half the size (0.07 / 0.05).
  - **Sprout rebuilt from scratch (`world.ts`):** short stem, two POINTED bezier leaves, centre bud (the old one was 3 flattened spheres on a pale stem — read as a mushroom/table); leaves deepened to #357A26; glow 3→2.2→1.2→0.7 m with `haloTex` (the old `discTex` gradient only falls off in the outer 10%, so it rendered as a hard pale disc/moon in S18) and HDR colour (1.2,0.85,0.4); warm light beam added (0.9×7 m additive plane at (34,3.5,4), opacity 0.55). Sprout scale 1.35×, turns to face the camera (`rotation.y = atan2(cam.x−34, cam.z−4)`).
  - **Steam + wisp (`world.ts`):** 3 white smokeTex billboards at the spray impact (31.5, 0, 4), f1113–1226; one narrow smoke thread at (35.5, 2.0, 5.5), f1411–1619, opacity 0.7 (charred) / 0.4 (hope), pale #d8d8dc — still faint against the grey sky (known limitation).
  - **Hand-hold (`toon.ts` + `cast.ts`):** new `FrontOpts.hold` — a reaching arm whose hand lands on a target in final canvas units (undoes the lean rotation like `SideOpts.hand`). `family()` in shot 11: mother (side −1) and child (side +1) both reach for the same world point M = (−33.6, 0.65, −11.15) via a `canvasTarget` helper (projects a world point onto a character's card using `cam.right` and `SU`). The S11 fov-42 reframe was VERIFIED in the render (mother + child + feet all in frame, hands meeting) — the round-1 still had been rendered before the reframe landed, so the fix never showed.
  - **Crew (`cast.ts`):** tightened then re-staggered in depth — officer IN FRONT (z 1.2, closest to the south camera), warga1 (x−1.0, z 2.4), warga2 (x−2.0, z 3.0) — the round-1 officer was half-hidden behind warga1's head. Flat ground-hose fx trailing west from the officer. S12 tuft cluster 50→90 (z −6..0).
  - **Spray (`cast.ts`):** `fxSpray` rewritten as a continuous thick gradient arc (nozzle canvas-right → impact canvas-left) with a splash burst — the old one was 46 separate dots travelling from the embers toward the officer (reversed). Card shrunk 3.4×2.3 → 1.9×1.2 m centred on the officer-hands → embers midpoint (30, 0.7, 3.25): the old 3.4 m card subtended 22° while the officer→embers line only subtends 8°, so the nozzle floated 1.6 m north of the officer's hands. S13 cameras pulled 5 m further back (camera (21,1.8,−6), look (27.9,0.9,2.5)) — the round-1 embers were OFF-frame left (15° left of the old look, outside the 24° horizontal fov).
  - **Cameras (`story.ts`):** S12 south of the crew looking north; S14 lower (y 6/9); S15 looks EAST down the strip's long axis, then raised + tilted down (y 2.0/1.8, look y 0.3/0.2); S16 tilted down (look y 0.15/0.1); S17 pulled back to ~3.2–4.1 m (the round-1 leaves spanned 82% of the frame width and the right leaf was cut off); S18b closer (3.1 m, fov 40 — the round-1 sprout was ~9% of frame height); S19 tilted up (look y 2.5). Clouds 9→14→24 on two rings (350–450 / 500–650 m), bigger (170–290 m).
  - **Flame shape (`world.ts`):** `flame()` rewritten — wavy asymmetric tongues with a FORKED tip (two peaks, main leaning +x with the wind) and a side notch; lean params outer 0.1, mid −0.06, inner 0.05, side tongues 0.15/0.12.
- Render note: always `export TEMP=~/workspace/remotion-tmp TMP=~/workspace/remotion-tmp` (never /tmp — 512 MB only) and pass `--timeout=300000` to `remotion still` (DOF shots exceed the 30 s default page-function timeout in headless SwiftShader).

## Known issues carried forward (see SCORES.md files for detail)
- **Green rim artifact (S16/S18, batch 3):** a thin bright-green jagged line at the char's edge (bottom-left in S16, left edge in S18), ~5–8% of the frame. Likely the ink-outline pass on a secondary char blob's edge where it overhangs the main char ground and the grass shows through. Not diagnosed to a fix — needs a texture/geometry diagnosis, not another opacity change.
- **Wisp (S16 "last smoke thread", batch 3):** still faint after four attempts (opacity 0.7, pale #d8d8dc, 1.2 m wide). The soft smoke texture against the grey charred sky has almost no contrast. The shot reads without it.
- **S14/S15 green far side (batch 3):** the unburned savanna beyond the burn (z>30) is green by continuity; the scorch zone only covers z 16–30. Charring further out would break continuity (those trees are 6–20 m from the burn's edge).
- **Dark foreground char (S13/S15/S16/S17/S18, batch 3):** the near ground in the charred/hope shots is very dark (the char texture is dark-on-dark at close range under the dim charred light). It frames the subject but the bottom 30–40% is featureless black in S13/S15/S18.
- **S12/S19 sky (batch 3):** 1–2 clouds per frame; the middle of the sky is still empty beige (~20–30%). The 24-cloud two-ring setup gives ~1.6 clouds per 24° portrait fov.
- **S11 top wall (batch 3):** the house wall + dark door slab still fill the top ~35% (flat brown).
- **S13 jet (batch 3):** the spray arc is thin and spans only ~25% of the frame width; the steam is a subtle smudge rather than a clear billow.
- **Smoke readability (S07/S09, not re-rendered in rounds 8–12):** smoke columns were rebuilt and their opacity/density raised, but in round 6 they still did not read against the orange sky. Unresolved — needs a texture/mesh diagnosis (not another opacity raise) before batch 3.
- **Flames cut at the frame edges (S06/S08):** a continuous 26 m wall is wider than a portrait frame, so edge flames are always cut — that is the wall continuing, not a cut-off prop (the old failure was a SINGLE isolated flame card cut off). If the parent still reads the edge cut as a failure, the only remedies are a wider fov (runner drops below 40%) or a narrower wall (breaks the fire model).
- **Charred ground not visible in S08's still:** it sits behind the flame wall from the low front-side angle (occluded), and the foreground east of the front is unburned green grass by continuity — a literal charred foreground is geometrically impossible with a runner fleeing ahead of the front. The char reads in the wide shots (S05/S09) instead.
- **Front-view pose is 1/4 (S01/S06/S08):** in a head-on view the arm swing doesn't read and there is no lean/head turn — only the knee bend (stride) shows. The run/stroll still reads via stride + bob + expression, but the 2/4 pose check fails for all three front-facing walkers/runners.
- **S04 face-size trade-off:** full-body medium makes the face tiny and the worried expression unreadable; the alternative (face CU) cut the feet off. Unresolved.
- **S03 flame size:** the small flame reads small in the two-shot; the 64-slot densification may have grown it slightly, but the still was not re-rendered to confirm.
- **S01 clear sky:** the top ~30% is clear blue sky with no clouds/birds in the f45 frame — reads as normal establishing sky, but it is empty.
- Batch-1 note: shot 3's framing fix is in code and verified in stills (two-shot works); batch-1 `shot03.jpg` on disk is the re-rendered fix-pass still, not the stale baseline.

- **Full render, GitHub Actions 15 parallel (2026-12-01, in progress — BLOCKED on push approval):** repo Nbill27/3d-rendering (public Remotion render farm), branch `remotion-api-papua` (head 1f0f3e43, created from main via browser; main untouched). Papua project goes in `papua/` subfolder (own package.json/lock, Remotion 4.0.548 / React 18 / three 0.169 — NOT merged into repo root: repo root is Remotion 4.0.546 / React 19 / three 0.187). Workflow `.github/workflows/render-papua-remotion.yml`: 15-job matrix (chunk 0-14 x 120 frames, `npx remotion render src/index.ts PapuaShort frames --sequence --image-format=jpeg --jpeg-quality=85 --frames=START-END --timeout=300000 --concurrency=1`, node 20, `npx remotion browser install`), artifacts `papua-frames-chunk-N`; assemble job decodes VO, runs `papua/scripts/assemble.py`, ffmpeg encodes + muxes `audio/mix.wav`, uploads `FINAL_API_DI_PAPUA_remotion` (30-day retention). Trigger: push of the workflow file to the branch (+ workflow_dispatch); no MCP workflow-run tools exist, so the run is push-triggered. VO mix (11.5 MB WAV, binary) cannot go through push_files (text-only, and MCP 413s above ~4 MB/request): stored as 8 base64 parts `papua/audio/mix.wav.b64.part0-7` (~1.92 MB each), decoded in the assemble job. Staging: `~/workspace/papua-push-staging/`, manifests `~/workspace/papua-push-manifest-a{0..3}.txt` (audio pairs) + `papua-push-manifest-b.txt` (28 code/workflow files). Push A0 (audio parts 0-1) SUCCEEDED 2026-12-01, head 459ae6e9. Push A1 (parts 2-3) approval EXPIRED (30 min, not performed, head still 459ae6e9) — retry needs fresh user approval. Remaining: A1, A2, A3, then B (code+workflow, triggers the run), then monitor run, download MP4, verify 60.00 s / 1800 frames / audio, spot-check frames.
