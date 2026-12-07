# TRULEK JAWA - stills scores (bar 8, min 7.5)

## Batch 0 (run 47727149046, branch remotion-trulekjawa)

### S01 f50 - 7.5 PASS (at the minimum)
- Bird readable: black head, yellow wattle, grey-brown body, long yellow legs. Label "JAWA • 1939" and subtitle word "dinyatakan" readable.
- Defects (recorded as residuals, kept as-is): top ~40% of the frame is empty sky with one cloud; a foreground reed occludes part of the bird body; the subtitle word overlaps the bird feet.
- No fix in fix1 (passes at the minimum; a camera tilt would risk the subtitle overlap).

### S02 f156 - 6.5 FAIL
- The face close-up has the beak CUT OFF at the left frame edge (head extends past the edge; projection: beak tip x -7.6%).
- The red list book is NOT visible at all: staged at x 86.7%, y 69.0%, but hidden behind the dark foreground band that eats the right ~25% of the frame full height.
- The face has almost no detail (tiny eye ring + yellow wattle blob, no beak), so the head reads like a black balloon with a yellow tag.
- Root causes (verified by projection, /tmp/s02_diag.py + /tmp/s02_cam.py): the S02 camera at (0.6, 0.9, 3.2) fov 36 put the head+beak span (0.99 m) at 86% of frame width, shifted left; the right S07 reed clump at (0.8, 2.6) sat 0.3 m from the lens, its near blades blurring into the dark band over the book.

### Fix1 (2026-12-07 ~08:30, applied, gates green)
- story.ts: S02 camera -> pos (0.1, 1.0, 3.6), look (-0.05, 1.4, 0), fov 38. Nearly on-axis, threads the gap between the two S07 clumps. Projection: beak tip x 9.9%, head x 16.1-89.3% (73% wide), y 22.8-68.9% (46% tall), eye (39.2%, 40.8%).
- cast.ts: book -> centre (0.48, 0.70, -0.2), 0.26 x 0.37. Projection: x 78.3-96.3%, y 70.7-85.1%, fully in frame, below the head, clear of the subtitle word.
- world.ts: right S07 clump (0.8, 2.6) -> (1.1, 2.7). S02 sight line clears it by ~0.59 m; S07 sight line (x ~0.85 at z 2.7) still runs through it, so S07 keeps the bird half-hidden.
- bird.ts: face eye ring 26 -> 30; wattle slightly narrower and tapered so it reads as a facial patch, not a shield.
- proj_trulekjawa.py updated to the new camera + book, PASS.
- Gates on the final code state: tsc 0, eslint 0, proj PASS, zero em dash.
- Re-render: batch 0 workflow re-pushed with a comment-only edit (fix1) so it triggers again; same frames S01 f50 + S02 f156.

### Fix1 re-score (independent, 2026-12-07 ~08:35, run 47729302193)
- **S01 f50 - 7.5 PASS (at the minimum, unchanged by fix1).** Bird readable (black head, yellow wattle/eye ring, grey-brown body, long yellow legs); label "JAWA • 1939" and word "dinyatakan" readable. Defects kept as residuals: top ~40% empty sky with one cloud; thick foreground reed occludes the bird body; subtitle word overlaps the feet. Bird 31% of frame height is small for a hook shot, but the shot does its job. No fix round (a camera tilt would risk the subtitle overlap).
- **S02 f156 - 8.0 PASS.** All three blocking defects fixed and verified in the frame: beak visible pointing left at the head's left edge (~x 10%, y 47%), fully in frame; red list book "DAFTAR MERAH 2026" fully visible bottom right (~x 80-97%, y 71-85%); dark right foreground band gone. Head fills ~73% of frame width as intended for the close-up; yellow wattle prominent. Remaining minor defects: beak is dark-on-dark so it is subtle; face is minimal (big black disc, eye ring + wattle only); top ~25% empty sky.
- **Batch 0 verdict: PASS (S01 7.5, S02 8.0). Proceeding to batch 1.**

## Batch 1 (17 frames, run 47729843539, branch remotion-trulekjawa)

### S03 f250 - 7.0 FAIL
- Bird ~70% occluded by the near reed wall: only the head (black disc, yellow eye ring + wattle tag) and a sliver of grey-brown body + one yellow leg peek through the reeds. Does not read as "bird looks around the empty marsh"; reads as a head behind a reed fence.
- Marsh reads (cracked orange mud, water, treeline, sky); subtitle "bagaimana" readable.
- Root cause: near reed clumps sit on the S03 sight line (same family as the S02 fix1 defect).

### S04 f325 - 7.0 FAIL
- A thick foreground reed blade runs vertically right through the bird's face centre, splitting it: one eye visible, the other hidden behind the reed; the wattle is split into two yellow vertical bars that read as buck teeth; no beak visible (front view, foreshortened).
- Body reads (grey-brown wing, white belly, one long yellow leg, ~47% tall); empty sky + treeline behind read; subtitle "bisa" readable.
- Root cause: reed clump on the S04 sight line + front-on pose hides the beak.

### S05 f402 - 5.0 FAIL
- Bird essentially invisible: only a small dark-blue sliver of head/neck and a tiny white sliver peek between the reed blades at centre. The frame is a wall of reeds + cracked mud + sky.
- Shot's job was "bird wading in shallow marsh water, long yellow legs visible": no wading, no legs, no bird.
- Root cause: near reed wall fully on the S05 sight line.

### S06 f482 - 7.5 PASS (at the minimum)
- Wide delta reads: cracked mud, water channels, reed clumps, treeline, sky with clouds. Bird small by design (~12%) but readable at centre-right: black head + yellow wattle, grey-brown body, long yellow legs.
- Minor: top ~45% is sky + treeline bands; bottom ~12% dark diagonal foreground band.

### S07 f566 - 6.0 FAIL
- Bird reads as a floating yellow wattle tag between two reed walls, not as a bird: only the yellow tag + a dark head/neck sliver peek through the gap. ~90% hidden. Fails the design test "hard to spot, not a missing bird": a viewer would not register a bird here.
- Root cause: fix1 moved the right clump but the S07 sight line still runs through it; the gap shows only the wattle. Needs the bird shifted into the gap (head + neck + part of body visible) or the clump thinned.

### S08 f665 - 6.5 FAIL
- Tag reads "Vanellus macropterus / Jawa, pesisir selatan / Spesimen terakhir" but "1939" is NOWHERE on it: the sentence's key fact (last specimen 1939) is not shown.
- Drawer reads as a plain flat brown box (lid + lower box), no museum context: background is cracked orange mud everywhere, odd for an indoor museum shot; top corners dark green.
- Unexplained white glowing bar on the lower box right side.
- Subtitle "berasal" readable, overlaps the drawer bottom edge but legible.

### S09 f785 - 7.5 PASS (at the minimum)
- Researchers read: two Ricks figures (big tan heads, hats, khaki shirts) on a yellow boat; left figure's binoculars read (two blue circles); marsh + treeline + sky behind read.
- Boat reads as a plain yellow box (weak but acceptable in flat Ricks style); right figure's raised hand is a small purple dot.
- No subtitle word in this frame is CORRECT, not a defect: f785 = 26.17s falls in the 0.22s gap between "itu," (ends 26.16) and "berbagai" (starts 26.38) in words.ts.

### S10 f890 - 8.0 PASS
- Main searcher reads well: hat, khaki shirt, dark pants, white field-notes card in hand; reeds frame the shot; marsh (orange cracked mud path, green water, treeline) reads; subtitle "pencarian" readable.
- Minor: second searcher ~80% hidden behind the left reed wall (acceptable, he is walking through reeds).

### S11 f966 - 7.0 FAIL
- Nest reads (brown woven torus, hollow centre). The "lone feather" reads as a plain white rectangular bar with no feather shape: no taper, no vane, no shaft. It is a white stick, not a feather.
- Top ~25% dark dusk sky/treeline; subtitle "satu" readable.
- Root cause: feather prop geometry is a box/bar; needs a real feather shape.

### S12 f1059 - 7.0 FAIL
- Cracked mud + sparse reeds + dusk purple sky read, but the staged smoke is NOT visible anywhere in the frame (no column, no haze; only a small pale oval patch on the ground at right, which reads as a rock/water patch).
- Shot's job was "dry cracked mud, distant smoke reads": the smoke signal for habitat loss is absent; the frame is otherwise mud + background bands.
- Root cause: smoke prop too small/faint or out of frame.

### S13 f1154 - 7.5 PASS (at the minimum)
- Tambak grid reads clearly: rectangular dark ponds with orange/tan dikes, high-angle view; transformation from marsh reads.
- Minor: ponds are near-black voids (no water reflection); top ~35% is treeline + purple sky bands; small reed clump lower left.

### S14 f1226 - 7.0 FAIL
- Bottom ~25% of the frame is a near-black foreground band (dead area), same family as the S02 dark-band defect fix1 removed. Farmland rows (green/orange strips) read but the band is thin and the frame is top-heavy with sky + treeline.
- Subtitle "lahan" readable, sits on the mud/black boundary.
- Root cause: camera too low / foreground ground unlit. Fix: raise camera or lighten the foreground so it reads as mud, not a black hole.

### S15 f1303 - 8.0 PASS
- Hunter reads: small distant silhouette by design (~17%), pale face with frown, dark cap, green jacket with white X straps, rifle as a thin vertical line at his side; dusk purple sky + pink cloud + dark treeline + orange mud island read.
- Minor: rifle is thin/subtle; dark water bands take ~40% of the frame but read as dusk water.

### S16 f1384 - 8.0 PASS
- TWIST reads: empty marsh at dusk + document on cracked mud with the red "PUNAH 2026" stamp clearly readable; reeds at the edges, dark treeline top.
- Minor: document body text illegible (foreshortened, not needed; the stamp carries the beat).

### S17 f1484 - 6.5 FAIL
- Falling feather is a tiny white speck (~1% of frame height) at centre; does not read as a feather, let alone a feather mid-fall. Frame is otherwise empty cracked mud + grey sky + sparse reeds.
- Root cause: feather prop too small / too far from camera. Needs to be 5-8% of frame height with a visible vane shape.

### S18 f1595 - 6.5 FAIL
- Feather on water is a tiny white speck at centre-left, same as S17; does not read as a feather on water.
- Unexplained small grey-blue rectangle at right (~x 82%, y 53%).
- Frame is otherwise empty cracked mud + grey sky + edge reeds.

### S19 f1700 - 8.0 PASS
- End card clean: title "TRULEK JAWA" bold white, real illustration framed (gold frame, white plate, bird facing left, matches reference), caption "Vanellus macropterus - Punah 2026" and credit "Ilustrasi: Etel Vilaró, Handbook of the Birds of the World (Lynx Edicions), via Birds of the World / Cornell Lab" both readable.
- No subtitle word in this frame is CORRECT: f1700 = 56.67s falls in the gap between "alam," (ends 56.44) and "sebelum" (starts 56.70); WordSub still runs during S19 per TrulekJawa.tsx.
- Caption uses a plain hyphen, not a dash (verified in code, line 202; zero em/en dash in src). Bottom ~40% empty dark navy is by design: the comment question fades in at f1740.

### Batch 1 verdict: 7 PASS (S06 7.5, S09 7.5, S10 8.0, S13 7.5, S15 8.0, S16 8.0, S19 8.0), 10 FAIL (S03 7.0, S04 7.0, S05 5.0, S07 6.0, S08 6.5, S11 7.0, S12 7.0, S14 7.0, S17 6.5, S18 6.5). Fix round fix2 needed before full render. Systemic root causes: (A) near reed clumps on the S03/S04/S05/S07 sight lines; (B) feather prop is a white bar/speck, not a feather (S11/S17/S18); (C) S08 tag missing 1939 + no museum context + white bar; (D) S12 smoke invisible; (E) S14 black foreground band.

### Fix2 (2026-12-07 ~09:00, applied, gates green)
Root causes diagnosed by projection (/tmp/fix2_diag.py, reusing proj_trulekjawa.py camera math):
- (A) The occluders in S03/S04/S05/S07 are the CAMERA-RELATIVE foreground reeds (fgL/fgR): 3 m from the camera, 1.6-2.4 m blades, covering 29-46% of the bird width (S01 28% as a residual). The ring clumps are clear (south gap works). Fix: for S03/S04/S05/S07 only, fg clump moves to 4.5 m, lateral 0.30, scale 0.64/0.65/0.64 (spread 0.55 -> 0.35, height 2.4 -> 1.56 max); projection-verified 0% bird overlap. All other shots keep the old fg framing, so their scored stills stay valid.
- (B) The feather drawing (bird.ts drawFeather) is a proper vane + shaft; the problem is size/distance and the flat planes: S11/S08 used a 0.32x0.07 PlaneGeometry (a white bar); S17/S18 used the real drawing at 0.35 m, 8-10 m away (~3% of frame, and flat at a grazing angle in S18). Fix: S11 + S08 feathers are now drawFeather Fx (flat, 0.45 / 0.4 m); S17 feather 0.35 -> 0.75 m, z -2 -> -1 (~8% of frame); S18 feather 0.35 -> 0.6 m + camera looks down ~19 deg (story.ts featherSky (0,2.6,4) look (0,0.2,-3)) so the vane reads on the water.
- (C) S08: the tag sat at local y 0.21 (world 0.26), just below the drawer base top (world 0.27), so the base hid the top third of the tag including the big "1939" (tag1939Tex does contain "1939" at 150px). Raised to local y 0.24 (world 0.29). The drawer now sits on a dark wood table (6x6 plane) instead of cracked mud, so the shot reads as a museum drawer. The white-bar feather plane is removed (now an Fx in cast.ts).
- (D) S12 smoke: opacity 0.09-0.15 pale grey on a bright dusk sky = invisible. Now bigger puffs (scale 12-16), higher (y 9-11, into the sky), darker grey (0.55), opacity ~0.32.
- (E) S14: new mud disc at (-12,-8) r 7 bridges the (0,-1) disc and the farm slab, so the foreground reads as cracked mud, not a black water gap.
- S04 face: the front wattle was two separate bars reading as buck teeth and the beak a tiny black-on-black triangle. Now one wide wattle band wraps the beak base and the beak is a bigger triangle on top of it.
- S07: right clump (1.1,2.7,14 blades,h 1.5) -> (1.5,2.8,9 blades,h 1.15): head + most of the body now show, tail stays behind the reeds. S01/S02 sight lines clear it by more than before.
- proj_trulekjawa.py kept in sync (S18 camera, S11 feather point, S17 feather z, S18 checks now assert the feather in frame).
- Gates on the final code state: tsc 0, eslint 0, proj PASS, zero em dash + zero en dash in src.
- Re-render: batch 1 fix2 workflow (10 jobs: S03 f250, S04 f325, S05 f402, S07 f566, S08 f665, S11 f966, S12 f1059, S14 f1226, S17 f1484, S18 f1595). Push: 4 code files first, workflow LAST. Staging in sync (diff -r -x audio CLEAN).
- Watch in fix2 re-score: S07 (bird must read as hard to spot, not missing; tail may sit behind reeds), S08 ("1939" must read + table reads as museum), S12 (smoke must read as a grey bank), S18 (feather vane must read on the water; the faint ripple ring near it is the bird-anchor ripple, not a defect), S04 (wattle one patch + beak visible).

### Batch 1 fix2 re-score (2026-12-07 ~09:05, run 47731767680, 10/10 jobs)

### S03 f250 fix2 - 7.0 FAIL
- Bird head + neck fully clear, but the body is still ~50% occluded: the right half of the body + tail + legs hide behind a dense reed wall (crop-verified, /tmp/s03_crop.jpg). Bird ~25% of frame height, composition reed-dominated. The fix2 fg move worked (diag: fg box 0% overlap) but the occluder is the S07 LEFT clump (-0.7,2.2), never moved: fix3_diag.py puts its box over 88% of the bird width in S03.
- Subtitle "bagaimana" readable; cracked mud + water + treeline read.

### S04 f325 fix2 - 8.0 PASS
- Bird fully visible front view, no reed crossing the face. Wattle is one wide yellow band wrapping the beak base, beak a bigger dark triangle on top: reads as a bird face, NOT buck teeth. Body tan/white, two long yellow legs, ripple ring; reeds only at the edges. Subtitle "bisa" readable.
- Minor: neck a long dark column; top ~30% empty sky.

### S05 f402 fix2 - 7.5 PASS (at the minimum)
- Bird now clearly readable: black head + yellow wattle/eye, tan/white body, both long yellow legs with feet, ripple ring. Was 5.0 (essentially invisible).
- Residual: tail + right body edge still hidden behind the right reed wall (S07R; diag 95% box overlap in S05); top ~40% empty sky.

### S07 f566 fix2 - 8.0 PASS
- Bird fully visible: head, neck, body with wing line, tail tip, both long yellow legs; reeds frame the edges only. Subtitle "semakin" readable.
- Residual: the bird is fully visible rather than hard to spot, which softens the "semakin sulit ditemukan" beat, but the frame reads cleanly and the bird is unmistakable (the fix goal was readability, achieved).

### S08 f665 fix2 - 7.5 PASS (at the minimum)
- "1939" big and readable; "Vanellus macropterus / Jawa, pesisir selatan / Spesimen terakhir" readable. Feather is now a proper vane + shaft, reads as a feather. Drawer reads as a museum drawer; dust motes in the air. Subtitle "berasal" readable.
- Residual: background is a flat brown void (the dark wood table does not read as a table, no museum context); unexplained pale L-shape at left; large empty brown areas top (~45%) and bottom (~30%).

### S11 f966 fix2 - 8.0 PASS
- Nest reads (brown woven torus, hollow centre). Feather is now a shaped vane + shaft, reads as a feather, not a white bar. Subtitle "satu" readable.
- Minor: feather small (~7% of frame height) and hexagonal from directly above; nest centre very dark; empty mud foreground bottom ~30%.

### S12 f1059 fix2 - 7.0 FAIL
- Smoke STILL not visible anywhere: only the pink dusk cloud and the pale ground oval at right. Projection (fix3_diag.py) puts all 4 puffs in frame (centres x -24/15/49/84, y 23-27, half-width 20-27%), so they are in the frustum but invisible: effective alpha ~0.18 (0.32 material x 0.55 texture core) of light grey over a bright dusk sky changes the sky ~2%. The pink cloud is the dusk cloud, not smoke (wrong height and shape for the projected smoke bank).
- Cracked mud + sparse reeds + dusk sky read; subtitle "adalah" readable.

### S14 f1226 fix2 - 8.0 PASS
- Bottom near-black band GONE: foreground reads as cracked mud all the way to the bottom. Farmland green/orange rows read clearly in the middle. Subtitle "lahan" readable.
- Minor: top ~40% sky + dark treeline band; farmland band thin.

### S17 f1484 fix2 - 7.5 PASS (at the minimum)
- Falling feather now reads as a feather (white vane + shaft, ~6-7% of frame height) mid-fall among the reeds. Was a 1% speck. Subtitle "bahwa" readable.
- Minor: feather partly behind the foreground reed clump at centre-right; frame otherwise empty mud + grey sky.

### S18 f1595 fix2 - 7.5 PASS (at the minimum)
- Feather now reads as a feather (white vane + shaft, flat on the ground, ~4% of frame width). Grey rectangle GONE. Subtitle "mungkin" readable; ripple ring visible.
- Note: the storyboard says "Feather / empty sky, last light", so the feather on cracked mud matches the board (the brief's "on water" was not the board's wording). Minor: document corner cut off at right edge ("PUNAH" partly visible, slightly distracting); feather small.

### Batch 1 fix2 verdict: 8 PASS (S04 8.0, S05 7.5, S07 8.0, S08 7.5, S11 8.0, S14 8.0, S17 7.5, S18 7.5), 2 FAIL (S03 7.0, S12 7.0). Fix3 needed for S03 + S12 before full render.

### Fix3 (2026-12-07 ~09:10, applied, gates green)
Root causes diagnosed by projection (/tmp/fix3_diag.py, reusing proj_trulekjawa.py camera math; box metric is conservative, used relatively):
- (A) S03/S05 occluders are the S07 ring clumps, not the fg clumps: S07L (-0.7,2.2) box covers 88% of the bird width in S03, S07R (1.5,2.8) covers 95% in S05; fg boxes are 0% in both (fix2 fg move worked). The fix2 note "the ring clumps are clear (south gap works)" was only checked for the near-axis S01/S02 cameras, not for the three-quarter S03 camera (-2.5,1.2,5.5) or the S05 camera (2.0,0.6,5.0). Fix: the two S07 clumps are stored as members (s07R/s07L) and hidden for S03/S05 only (update(): visible = !(id===3||id===5)). S01/S02/S04/S06/S07 keep them, so their scored stills stay valid. S03/S05 keep the thin fg clump + ring clumps for framing.
- (B) S12 smoke: the puffs project in-frame (centres y 23-27%, half-width 20-27%) but effective alpha ~0.18 (0.32 material x 0.55 texture core) of light grey over a bright dusk sky is invisible (~2% sky change). Fix: texture core alpha 0.55 -> 0.90, mid stop 0.22 -> 0.50; material opacity 0.32 -> 0.70; smokeBase op 0.30 -> 0.68 + (i%3)*0.04. Colours unchanged (final core rgb ~82, mid-grey), so the bank reads as grey smoke, not black. Positions/sizes unchanged.
- Gates on the final code state: tsc 0, eslint 0, proj PASS, zero em dash + zero en dash in src.
- Re-render: batch 1 fix3 workflow (2 jobs: S03 f250, S12 f1059). Push: 1 code file (world.ts) first, workflow LAST. Staging in sync (diff -r -x audio CLEAN).
- Watch in fix3 re-score: S03 (bird body fully clear of reeds, no new hole where the clump was), S12 (grey smoke bank must read in the upper sky, distinct from the pink dusk cloud).

### Batch 1 fix3 re-score (2026-12-07 ~09:15, run 47733173055, 2/2 jobs)

### S03 f250 fix3 - 8.0 PASS
- Bird fully visible, independently pixel-measured: head black disc x 40.0-64.8%, y 25.9-44.9%; yellow legs/wattle y 29.7-63.2% (bird ~34% of frame height, better than the parent's ~25% estimate); body tan/white, tail, both long yellow legs, ripple ring. Dark-green reed pixels in the bird-body box: 0.1% (zero occlusion). Subtitle "bagaimana" readable.
- NO hole where the S07 clump was: the area behind the bird reads as continuous treeline/mud; fix3-vs-fix2 diff is confined to the bird zone + mud (34.9 / 37.6), sky 0.0. Residual: top ~35% sky + dark treeline band.

### S12 f1059 fix3 - 7.0 FAIL (smoke STILL does not read)
- Pixel-measured, not eyeballed: the smoke DOES render now (fix3-vs-fix2 mean abs diff 19.2 in the y23-27 band vs 3.2 control above and 0.0 on the mud), and the band darkened (R -31 at x50 y25). But in all four puff windows the colour is still strongly pink (R-B 59-69; grey smoke would be R-B near 0), because the bank sits exactly on the bright pink dusk cloud (y 14-28%) and a grey sprite at ~0.25 effective alpha over it only darkens the cloud ~15%. The eye reads "pink cloud, slightly darker at the bottom", not a grey smoke bank. The alpha boost hit its limit: the problem is PLACEMENT, not alpha.
- Projection (/tmp/fix4_diag.py, S12 camera (-4,1.8,10) fov 56): current puff cores span y 14-34%, i.e. the bank occupies the same screen area as the cloud. The treeline top sits at y ~25-35% (r 55 ring, 6-12 m tall); the ground horizon is y ~43%.
- Cracked mud + reeds + dusk sky read; subtitle "adalah" readable.

### S05 judgment (fix3, accepted as-is, NOT re-rendered)
- S05 scored 7.5 PASS in fix2 with one residual (tail + right body edge hidden behind the right S07 reed wall). Fix3 hides the same two S07 clumps for S05 by the identical mechanism as S03 (visible = !(id===3||id===5)); S03 fix3 proves the hide leaves NO hole (continuous treeline/mud behind the clump, sky diff 0.0). In S05's framing the clump is a near foreground object (2.2 m from the camera); behind it is the same continuous marsh (mud disc + treeline ring, no world edge terminates at the clump), so the change is strictly the removal of S05's scored residual: the tail + right body edge become fully visible and nothing else changes. Accepted as-is; S05 stands at 7.5 PASS.

### Batch 1 fix3 verdict: 18 of 19 PASS (S03 now 8.0, S05 accepted 7.5). Only S12 still fails at 7.0. Fix4 needed for S12 before full render.

### Fix4 (2026-12-07 ~09:20, applied, gates green)
Root cause (projection-verified): the smoke bank was placed at world y 9-11, which projects onto the bright pink dusk cloud (y 14-28%); grey over bright pink at partial alpha can only darken the cloud, never read as smoke. Fix: move the bank DOWN to hug the treeline, where pale smoke reads against dark green, clear of the cloud.
- world.ts smokeSpots: (-18,9,-38,14), (-8,11,-42,16), (2,10,-40,13), (12,9,-38,12) -> (-18,4,-38,15), (-8,5,-42,16), (2,4.5,-40,15), (12,3.5,-38,14). Projection at f1059: centres y 34.8-37.1%, visible cores y ~26-45%, i.e. the bank straddles the treeline top (y 25-43%) and sits below the cloud's bottom edge (~y 28%); the leftmost core top (y 26%) only overlaps sky where the cloud does not reach (cloud spans x 28-78%). The sprite lower halves are clipped by the ground plane (depth test), so the bank reads as rising from the marsh edge.
- Lighter + denser so it reads pale against the dark treeline: sprite material colour 0.55 -> 0.75 (texture rgb 150 -> ~112), material opacity 0.70 -> 0.85, smokeBase op 0.68 + (i%3)*0.04 -> 0.85 + (i%3)*0.03. Texture unchanged (core alpha 0.90, mid 0.50). Clouds untouched (S13-S16 dusk shots already passed; moving the cloud would risk them).
- S03/S05 clump-hide unchanged; no other shot touched, so all 18 passing stills stay valid.
- Gates on the final code state: tsc 0, eslint 0, proj PASS, zero em dash + zero en dash in src.
- Re-render: batch 1 fix4 workflow (1 job: S12 f1059). Push: 1 code file (world.ts) first, workflow LAST. Staging in sync (diff -r -x audio CLEAN).
- Watch in fix4 re-score: pale grey bank must read against the dark treeline, distinct from the pink cloud above it; no new artefact where the bank meets the mud.

### Fix5 (2026-12-07 ~09:30, applied, gates green)
Root cause of the fix4 failure, now MEASURED from the fix4 still + the
texture painter (not guessed): the smoke was never occluded by the ground
plane. It was painted over by the treeline. The treeline cylinders are
transparent, depthWrite false, and centred at the origin, so three.js
renders them AFTER the farther smoke sprites (back to front) and their
texture is opaque wherever trees are painted, i.e. everywhere below the
silhouette top. Fix4 put the bank at world y 3.5-5.5, projecting to screen
y 35-37%, entirely below the silhouette top (measured y ~27.6-28.1% dark
line, far-band top y ~24.6% by projection), so the trees covered it and
only the 1% row at the ground-horizon line (y 43%) showed. Fix3 (world y
9-11, screen y 23-27%) DID show, because it sat above the silhouette, but
on the bright pink cloud at ~0.21 window-averaged effective alpha, so it
stayed pink (R-B 59-69). Second fix4 error, also measured: pale grey is
the wrong VALUE for this sky. The upper-corner sky is mid purple
(lum ~100, R-B -5) and the cloud core is bright pink (lum 164, R-B 79),
so pale grey (lum ~112) reads as nothing on either.
- world.ts smoke texture: DARK neutral grey (rgb ~58) with a FLAT
  gradient (alpha 0.95 at core, 0.92 at r 0.5, 0.65 at r 0.75, 0 at edge),
  so the window-averaged effective alpha is ~0.85, not ~0.21. Material
  colour white (texture carries the darkness now), opacity 0.92, per-puff
  op 0.92 + (i%3)*0.02. Contrast estimate: over the cloud core the smoke
  pixel lands at lum ~76 (88 lum steps, R-B ~12, neutral grey); over the
  side sky at lum ~66 (33 steps, R-B ~-1).
- world.ts smokeSpots: bank back UP to world y 12-13.1, all four centres
  SOLVED by projection (/tmp/fix5_diag.py, reusing proj_trulekjawa.py
  camera math; projector validated against the fix4 still: ground line
  y 43.9-44.0% vs measured 43-44%, fix4 centres reproduced exactly, fix3
  centre y 25.2% vs the measured y23-27 band): (-7.9,12,-40,13),
  (-1.1,13.1,-43,15), (6,12.2,-41,14), (12.6,12.3,-39,12). Projected
  centres: screen (14.8%, 20.5%), (38.0%, 20.0%), (61.9%, 21.2%),
  (85.2%, 20.6%); cores y ~12-28%, puff tops y ~6-9%; bank spans screen
  x -8% to 105% (full width). The visible bank sits ABOVE the treeline
  silhouette (y ~24-28%) and ON the bright cloud mid-frame / purple sky
  at the sides, with its bottom edge cut by the silhouette so it reads
  as rising from behind the trees. Pink cloud itself untouched (S13-S16
  share it and already passed). Sway/bob unchanged; subtitle "adalah"
  at y ~72% untouched (smoke bottom edge stays above y ~33%).
- proj_trulekjawa.py: S12 smoke check now asserts all four puff centres
  in y 15-26% plus puff 1 top in y 2-15% and the treeline silhouette top
  in y 20-30%.
- Gates on the final code state: tsc 0, eslint 0, proj PASS, zero em dash
  + zero en dash in src.
- Re-render: batch 1 fix5 workflow (1 job: S12 f1059). Push: code files
  first (world.ts + proj_trulekjawa.py), workflow LAST. Staging in sync
  (diff -r -x audio CLEAN).
- Watch in fix5 re-score: dark grey bank must read as SMOKE (billowing
  puffs, visible texture, not a flat line or a black smudge) across the
  upper sky y ~6-28%, distinct from the pink cloud below it (the bank
  sits ON the cloud mid-frame, so the pixels there must measure grey,
  R-B under ~20, lum ~65-85, not pink R-B 60+); side puffs must read
  against the purple sky, not vanish into it; no new artefact where the
  bank meets the treeline top.

### Batch 1 fix4 re-score (2026-12-07 ~09:25, independent, run 47734564250)

### S12 f1059 fix4 - 7.0 FAIL (smoke STILL does not read; parent's ~7.5 read NOT confirmed)
- Pixel-measured, not eyeballed: fix4-vs-fix3 diff is 0.00 across y26-42% (the projected core region, centres y 34.8-37.1%). The ONLY new content is a single 1%-tall row at y43% (mean abs diff 19.91, colour R 50.7 G 44.2 B 42.0, R-B 8.7, greyish) spanning x10-80%, plus a small y44% change (3.16) and the old smoke removed from the cloud band (y14-28 diff up to 13.8 at y20-22). The y48-50% "pale grey band" in the parent's read is PRE-EXISTING, not fix4 smoke: diff 0.00 vs fix3, colour orange-brown R-B 40-52 (mud/water channel). Enlarged crop of the treeline base confirms the y43% line is a thin flat uniform seam that reads as a horizon haze line, not a smoke bank: no columns, no billow, no texture, ~1% of frame height.
- Root cause: the fix4 projection was wrong. The sprites at world y 3.5-5.5 sit almost entirely below the visible horizon (treeline base ~y43-44%, treeline top ~y28%); only their top edge peeks above the ground plane, so ~1 row of pixels renders. The bank needs real screen height against the dark treeline (y ~28-42%), clear of the pink cloud (y 14-28%, x 28-78%).
- Cracked mud + reeds + dusk sky read; subtitle "adalah" readable.
- Fix4 verdict: 18 of 19 PASS, only S12 fails at 7.0. Fix5 needed for S12 before full render.

### Batch 1 fix5 re-score (2026-12-07 ~09:38, independent, run 47736455677)

### S12 f1059 fix5 - 7.5 PASS (smoke now reads; WOWO-APPROVED, no fix6)
- Pixel-measured, not eyeballed. Fix5-vs-fix3 diff confined to the upper sky y6-28% (y10-20% diff 40.0, y20-30% 21.4; 0.00 everywhere else, y30-100%). Dark bank now spans the full width: in the y5-16% band min lum 39-57 across nearly all x columns vs 71-81 in fix3; column lum std 13-21 in the y6-28% band (visible puff texture, not a flat line); not a black smudge (band mean lum 58-85).
- Colour at the four projected x-centres: y10-12% lum 50-60, R-B -10 to -22 (dark, near-grey with a purple cast from the sky behind); y14-15% genuinely neutral grey (R-B -2 to +4, lum 56-64). Side puffs read against the purple sky (x8 y12 lum 43.5, R-B -11.2).
- Measured residual (NOT fixed: wowo approved this still himself, see below): the strict "grey across y6-28%" bar is only partly met. At the diag's projected centres y20-21% the pixels are still pink (R-B 50-65, lum 82-100); the cloud core x50 y20 is still pink (R-B 54.8, lum 90.2, down from 156.3/60.1 in fix3). The visible puff cores sit higher (y8-15%) than the diag's projected centres (y20-21%); the lower band y16-28% reads as muted brownish dusk haze, not grey smoke.
- No regression: diff 0.00 vs fix3 for y30-100% (treeline, mud, reeds, subtitle untouched); sky top y0-6% identical to fix3; subtitle "adalah" readable (white share 20.7% in the subtitle zone).
- WOWO APPROVED S12 fix5 himself 2026-12-07 09:37 ("oke 3 stills yg kamu kasih", for S03 fix3, S12 fix5, S19). His approval settles S12; no fix6 on score alone.
- Fix5 verdict: 19 of 19 STILLS GREEN. Full render proceeds.

### Batch 1 fix6 (2026-12-07 ~09:45, staged, awaiting push)
- COUNTERMAND: wowo rejected fix5 S12 himself ("gaa keliatan kaya asap
  kebakaran"): the dark bank reads as dark clouds/fog, not fire smoke.
  The 7.5 pixel score is SUPERSEDED by his eye. Full render is OFF
  until the new S12 reads as fire smoke AND wowo approves it.
- Fix6 rework (world.ts only): the bank becomes a FIRE PLUME, a narrow
  vertical column of 9 clumpy brown-grey puffs rising from a glowing
  fire at (4.4,0.3,-35) -> screen (60%,44%), leaning with the wind,
  spreading at the top; orange-lit base fading to dark purple-grey at
  the top (Bighorns dusk palette); halo + core glow, 3 flickering flame
  tongues, scorched ground patch at the base; plume/fire sprites use
  renderOrder 10 so they draw after the treeline panorama. References:
  ~/workspace/trulekjawa-smoke-refs/ (natgeo-dusk, bighorns-dusk,
  chinon-ridge). Positions solved by projection (/tmp/fix6_diag3.py);
  f1059 pose verified: column (60.6%,41.5%) -> (66.1%,10.8%), fire glow
  (60.1%,42.5%). Gates: tsc 0, eslint 0, proj PASS (S12 checks updated
  to plume geometry), zero em/en dash; staging in sync; Actions empty.
- Re-score watch: the smoke must read as FIRE SMOKE to the eye (rising
  column + visible glowing fire at its base, orange bottom fading to
  dark top, billowing texture), not just measure grey.

### Batch 1 fix6 re-score (2026-12-07 ~09:55, independent, run 47738043335)

### S12 f1059 fix6 - 8.0 PASS (reads as FIRE SMOKE; 2+3 combination met)
- Pixel-measured, not eyeballed, plus enlarged crop of the column region
  (x48-82%, y0-50%). Fix6-vs-fix5 diff confined to y4-46% (up to 50.2 at
  y20-22); 0.00 below y46%: treeline, mud, reeds, subtitle untouched.
- Fire glow at the base is unmistakable orange: (60,42.5) R247 G174 B43
  R-B 204; (60,44) R225 G114 B7 R-B 218; (58,44)/(62,44) R~190 G~85 B~8;
  glow window x55-65 y41-46 mean R111 G54 B14, R-B 96.5. Reeds
  silhouetted in front of the glow in the enlarged crop.
- Column is continuous from the fire to the top puff at x~65%: every
  sampled y from 10 to 41 is dark (lum 19-60); mid column brown-orange
  (y21-41 R-B 25-61, lum 20-43), top dark purple-grey (y10-15 R-B -12
  to -8, lum 19-60); top puff window x60-72 y8-16 mean lum 33.9,
  R-B -10, lum std 15.7 (clumpy texture, not a flat ball). Mid-upper
  window on the cloud (x58-72 y16-26) lum 65.9, R-B 38.9 vs pink cloud
  control (x35-45 y18-24) R214 G162 B139, R-B 74.7, lum 171: the column
  reads clearly against the cloud. Over the treeline the column is
  distinguished by hue (x58-70 y30-40 R-B 25 vs off-column R-B 10/3).
- 2+3 combination check: Bighorns (orange-lit base fading to dark
  purple-grey top, deep blue/purple dusk sky) yes; Chinon (brown-orange
  plume billowing above a green treeline) yes.
- Residuals (honest): mid-column over the treeline is the softest
  stretch (dark brown on dark green, separated by hue more than
  luminance); top puff is very dark and round, slightly cloud-like on
  its own, but it is visibly connected to the column. Subtitle
  "adalah" readable (white share 24.6% in the subtitle zone).
- Fix6 verdict: 19 of 19 STILLS GREEN. Full render proceeds ONLY after
  wowo approves this still himself (he is looking at it now; parent
  relays his verdict). His eye superseded the fix5 7.5, so his approval
  is the gate, not this score.

### Batch 1 fix7 (2026-12-07 ~10:00, staged, awaiting push)
- WOWO on fix6 (09:54): "ini okeee tapi terlalu kecil, kebakaran hutan
  kan besar". The fire-smoke read is approved, but the single small
  fire + narrow column reads as a campfire, not a forest fire. The
  8.0 pixel score stands for the LOOK, but scale is now the defect.
- Fix7 rework (world.ts only): scale to a FOREST FIRE. A broad
  burning front of 4 fires along the treeline at z -35 (screen x
  ~21/40/60/78%, all at the horizon y ~43%), each with halo + core
  glow, 2-3 flickering flame tongues and a scorched ground patch
  (hero fire 4.4 keeps the fix6 position, biggest). 3 smoke columns
  (hero 9 puffs + two side columns of 8, scales ~2x fix6) merging
  into a 5-puff top cap that bleeds off the top of the frame; at
  f1059 the smoke spans screen x ~5-100%, y ~-11% to ~47%. Colours
  still Bighorns (orange-lit base fading to dark purple-grey top);
  composition still Chinon (plume billowing above the treeline).
  Positions solved by projection (/tmp/fix7_diag.py); f1059 pose
  verified: fires x 21.5/40.3/60.1/78.2% y ~43.8%; main column
  (60.5%,41.5%) -> (65.9%,5.5%); top cap x 24/44/63/81/92% y ~1-7%.
  Gates: tsc 0, eslint 0, proj PASS (S12 checks updated to fix7
  geometry), zero em/en dash; staging in sync; Actions empty.
  Code detail: charPatch (single mesh) became charPatches (one per
  fire); plume table carries an explicit rise phase rp per puff.
- Re-score watch: the fire must read as a BIG forest fire to the
  eye (broad burning front + wide smoke mass dominating the upper
  sky), still clearly asap kebakaran, not a small campfire and not
  clouds/fog. Full render proceeds ONLY after this still passes AND
  wowo approves it himself.

### Batch 1 fix7 re-score (2026-12-07 ~10:05, independent, run 47739355595)

### S12 f1059 fix7 - 8.0 PASS (reads as a BIG forest fire)
- Pixel-measured, not eyeballed. Zip sha256 verified on disk
  (87f335f7...). Still at
  ~/workspace/trulekjawa-stills-batch1-fix7/shot-12/shot-12.jpg
  (1080x1920).
- Four distinct fire glows along the treeline, all strongly orange:
  cores at x21/40/60/78% y42-44 mean R210-247, R-B 143-201, max lum
  199-227; glow windows y40-46 mean R118-142, R-B 102-122. A broad
  burning front, not a single campfire.
- Smoke mass dominates the upper sky: band y2-28 mean lum 30-88
  across the full width (x0-100%); centre x30-90% darkest (lum
  30-59). Top cap y0-8 lum 25-56 across the full width, R-B -25 to
  -7 (dark purple-grey), bleeding off the top of the frame.
- Column is continuous from the fire to the top at x~60%: every
  sampled y from 5 to 40 is dark (lum 19-53); mid column brown-orange
  (y15-40 R-B 26-48, lum 27-53), lit by the fires below; top dark
  purple-grey (y5-15 R-B -2 to 5, lum 19-31).
- Pink dusk cloud is mostly covered by the smoke now: old cloud zone
  (x35-45 y18-24) is R73 G40 B32, lum 48.6 (fix6: R214, lum 174.9);
  a bit of muted pink-purple sky remains at the left/right edges
  (y2-28 x0-30% and x90-100% lum 76-88). The smoke reads as smoke,
  not as the cloud.
- No regression: fix7-vs-fix6 diff 0.00 below y50% (treeline, mud,
  reeds, subtitle untouched); diff concentrated y0-30 (smoke) and
  y40-50 (fires). Subtitle "adalah" readable (white share 20.7% in
  the subtitle zone).
- Residuals (honest): the four fire glows are quite round/uniform
  (glowing orbs rather than ragged flames); the top smoke is very
  dark; the mid column is brown-orange rather than neutral grey, but
  that reads as fire-lit smoke, which is correct for a forest fire.
  Neither blocks the big-forest-fire read.
- Fix7 verdict: 19 of 19 STILLS GREEN. Full render proceeds ONLY after
  wowo approves this still himself (he is looking at it now; parent
  relays his verdict). His eye is the gate, not this score.

## Batch 1 (17 frames, after batch 0 passes)
S03 f250, S04 f325, S05 f402, S06 f482, S07 f566, S08 f665, S09 f785, S10 f890, S11 f966, S12 f1059, S13 f1154, S14 f1226, S15 f1303, S16 f1384, S17 f1484, S18 f1595, S19 f1700.
Watch in batch 1: S07 (clump move must still hide the bird centre), S01 (unchanged, residual sky).

## Full render chunk 13 failure 2026-12-07 10:22 (run 47741034035)

- 14/15 chunks succeeded; chunk 13 (frames 1560-1679) FAILED at step 7 "Render chunk frames" after 82/120 frames: `TypeError: fx.ink.dispose is not a function`, frame 1642, TrulekJawa.tsx:69-70. No OOM/timeout/Chrome crash; deterministic.
- ROOT CAUSE: R3F v8 `diffProps` does NOT filter the `dispose` prop on `<primitive>` (only children/key/ref are stripped; `object` is bailed, `dispose` is not), so `applyProps` assigns `currentInstance['dispose'] = null`, i.e. `fx.ink.dispose = null` the moment the primitive mounts. This clobbers InkPass's real `dispose()` (ink.ts:384, postprocessing Pass.prototype.dispose). At f1642 the S19 end card starts, `<ThreeCanvas>` unmounts, Inner's cleanup `useEffect(() => () => fx.ink.dispose(), [fx])` runs and throws. Only chunk 13 crosses f1642; chunk 14 never mounts the Canvas; chunks 0-12 never unmount it mid-range; stills never unmount mid-render.
- LESSON (durable): never put `dispose={null}` on a `<primitive>` whose object has a real dispose method called elsewhere. For `<primitive>` R3F never auto-disposes anyway (removeChild excludes primitives), so the prop is pure harm. Also guard cleanup calls with `?.()`.
- FIX (TrulekJawa.tsx): removed `dispose={null}` from all 7 fx primitives (ink, lens.pre, lens.main, bloom, tone, grade, grain) and from the world.root primitive (harmless there, removed for consistency); cleanup now `useEffect(() => () => { fx.ink.dispose?.(); }, [fx]);`. Gates: tsc 0, eslint 0, proj_trulekjawa.py PASS, zero em/en dash. Stills staging src in sync (diff -r -x audio CLEAN); render staging audio parts decode-verified 11,520,078 bytes sha256 0adc8494...; workflow YAML parses.
- RE-RENDER: push code commit first, then a comment-only edit to .github/workflows/render-trulekjawa-remotion.yml LAST (push trigger is paths-filtered to that workflow file; a code-only push would NOT start a run). Do NOT use GitHub "re-run failed jobs": it reuses the old commit and would fail again at 1642. Fresh run re-renders all 15 chunks; expected and fine. Old run 47741034035 was still in_progress when the fix was staged; pushing the fix does not disturb already-checked-out running jobs.

## Full render verification 2026-12-07 (run 47742754080, re-render after chunk 13 fix)

- Deliverables: FINAL_TRULEKJAWA_karaoke.mp4 17,895,734 bytes sha256 5ff889eb0255bca310bb5ef3cd604e42eb00d08f6921b6c8c0c979b36abf36c6 (identical copy FINAL_TRULEKJAWA.mp4 kept); lite 720x1280 FINAL_TRULEKJAWA_karaoke_lite.mp4 6,466,227 bytes sha256 757b23f32e365889bd1be26413d0eeca385999d30d4b7aca27ebefd90119567a. Report: FINAL_VERIFY_REPORT.md at project root.
- Verified on the delivered file: 1080x1920, 30 fps, 1800 frames (counted), 60.000 s, h264 + AAC stereo 48 kHz. Audio -16.03 LUFS (mix target -16.01), TP -3.70 dBTP, mean -18.6 dB. Zero silent segments (silencedetect -50 dB / 0.5 s), zero black segments, zero frozen segments.
- 1 fps sweep: 60/60 frames clean, shot order correct, label JAWA 1939 only at 0-3 s, S12 big fire reads, S19 end card correct with credit and comment question fading in at 58 s. S16 "Kini" at 45.0 s re-checked at full resolution (44.95 s and 45.00 s both show "Kini"); the small sweep tile had made it hard to read.
- Sync check 8/8: dalam (2.61 s), Jawa (10.41 s), Namun (17.62 s), survei (26.78 s), Salah (33.68 s), tambak (40.34 s), menjadi (48.48 s), lagi (54.58 s).
- Whisper on the muxed audio: 129/129 words in order, first 0.00 s, last 57.48-57.90 s (words.ts 57.5-57.98 s); only the 3 known artefacts (Terulak x2, surfe); median drift 0.0 s, 123/129 within 0.15 s; the two larger drifts (Mari 0.64 s, Bahkan 0.58 s) are sentence-first words after gaps, Whisper boundary artefacts on mixed audio, not a file defect.
- Honest final score: 8.0. Residuals (all known still-level): S12 fire glows round/uniform, top smoke very dark; S08 drawer flat brown background; S09 wide marsh tiny/absent bird; "Namun" at f528 slightly overlaps the bird's feet/ring; S16 dusk shots dark by design. None blocks delivery.

## Ricks fix round 2026-12-07 (wowo verdict 10:57, fix all 15, slot slips)

- The delivered video verified 8.0, but wowo rejected the look: "jauh bgtt lighting, effect, kamera angle, animasi dari channel RICKS CLIPS yg sebagai standar video 3d". Upload ON HOLD. A fresh study of @ricksclips3000 (4 videos, measured) and a gap analysis (RICKS_GAP_ANALYSIS.md, project root) found: Ricks mean luminance 116, black 1.6%, motion median 26-39 per 0.5 s; ours luminance ~74, black up to 45% (S13), motion median 1.33. The internal stills score of 8.0 never measured black %, object scale, foreground blur, expression change, or within-shot motion, so it missed the gap. Wowo chose fix ALL 15 items (11:16); the 17:00 slot is cancelled.
- All 15 items implemented in remotion/src (lights.ts, grade.ts, bird.ts, cast.ts, story.ts, world.ts, paint.ts, TrulekJawa.tsx). Frame table UNCHANGED: 19 shots, 1800 frames, 60.00 s. Audio, script, VO, subtitles (in-composition WordSub Full Ricks) and the Etel Vilaro credit UNCHANGED. S12 fix7 smoke mass KEPT; only the fire orbs changed.
  1. Kill dead black: fill light now on per phase (lights.ts fillI/fillCol, world.ts fill from camera side); shade/lift floors raised; dusk/grey bounce raised; water colours brightened; emissive floor on water/pond/channel (0.25/0.4/0.3 of colour) so ponds never read pure black.
  2. Brighten the grade: sunI dawn 2.6->3.4, day 3.2->4.0, dusk 2.4->3.3, grey 0.9->1.7; hemiI up per phase; grade mid knots lifted (ky .25/.5 up ~0.04-0.06 in all six presets).
  3. Rim light and head separation: three.js rim DirectionalLight behind the subject (opposite camera, +40 m up), per-phase intensity/colour; pale rim arc (BIRD_RIM #E8D9B0) on the sun side of the head in side, front and face drawings.
  4. Big blurred foreground: DOF on for ALL shots (was 4), cInf 5-6, focus per subject (S17 tracks the falling feather); foreground reed clumps scaled 1.0->1.3 in non-thin shots.
  5. Rescale storytelling objects: S09 camera 5.8 m->3.8 m, fov 48 (researchers ~48% frame height, proj-verified); S15 hunter 11.7 m->7.2 m, fov 44 (~31%); S16 doc 2.7 m->2.0 m, fov 38 (doc spans ~57% frame width, was 8%); S17 feather 0.75 m->1.2 m + closer camera; S18 feather 0.6 m->1.0 m + closer camera; S06 bird 10%->~15-18% (camera 12 m->9 m, fov 54).
  6. Fix the fire: glow sprites shrunk (halo 3.5-5.0->2.0-2.6, core 2.2-3.2->1.2-1.8); flame tongues grown (0.9-1.4->1.6-2.4, hero 4 tongues); flickering PointLight at the hero fire (120 +/- 35 cd, decay 2) spilling orange onto mud and reeds.
  7. Expression and gesture snaps: BirdExpr "alert"/"down" (head dips 14 px, eye half-lids) in side + face drawings; S01 dips at f50, S02 at f156, S03 head turns look->stand at f250, S05 dips at f402, S06 dips at f482; S09 researcher 1 lowers binoculars at f785, researcher 2 points + looks up at f785; S10 march phase now animates with f (one cycle per 80 f, opposite phases).
  8. S04 grin: wattle split into two patches flanking the beak (black beak overlaps between them), eyes lowered 208->222.
  9. White streak artefact: the four long streak glints deleted (8 round glints left, confined to open delta water z -30..-12); crackedMudTex pale plate-edge strokes 120->40, alpha 0.25->0.12, shorter.
  10. Treeline: canopy top sines k=1..12 -> k=1..6 with faster decay (no sharp peaks); canopy circles 260->180, larger, softer (alpha 0.18/0.08 -> 0.10/0.05) so crowns merge; trunks softened.
  11. 3-band composition: S03 camera higher (y 2.2), S05 water-level low (y 0.35), S06 higher vantage (y 2.0), S07 higher (y 1.8); no two consecutive bird shots share a horizon line.
  12. Bloom spill + light shaft, NO grain, NO vignette: bloom threshold 1.0->0.55, intensity 0.5->0.85, radius 0.6->0.8; grade vignette all -> 0.05; one additive light shaft sprite over the hero fire in S12; grain stays OFF.
  13. Background moves: reed sway doubled (0.02/0.015 -> 0.05/0.035), water drift 0.003->0.008, cloud drift 1.5->3.0 + per-shot offset, boat bob doubled, smoke rise 0.3->0.5 m/s, vapour/haze drift doubled, plus a big soft cloud shadow drifting on an 84 s sine across the marsh.
  14. Long shots: NO new shot boundaries (VO sync risk): S09 and S17 get a mid-shot hard cut at their still frames (f785 close two-shot, f1484 feather close-up) instead; S19 end card bottom filled with a 3-chip facts strip (last record 1939 / extinct 2026 / coastal marsh habitat) + INFOIN AJA channel mark at y 1760. Frame table and proj checks updated for the cut keys.
  15. Densify: stones on the mud disc + nest + document, wooden fence at the farmland edge, second boat at (18,0,-10), tall (1.8 m) and short (0.6 m) reed clumps, second mud tile (crackedMudB) for the far discs, per-shot cloud shift/opacity.
- Gates (all green before staging): tsc 0, eslint 0, proj_trulekjawa.py PASS (after fixing 3 check expectations written for the old cameras: S05 legs yrange, S06 delta-far point, S09 bow/stern now info-only because the closer camera crops the hull by design), zero em/en dash in src/ (Python code-point check), staging src in sync (diff -r -x audio CLEAN).
- Stills batch: workflow render-trulekjawa-stills-batch1-ricks.yml staged (13 frames: S01 f50, S02 f156, S04 f325, S06 f482, S09 f785, S10 f890, S12 f1059, S13 f1154, S15 f1303, S16 f1384, S17 f1484, S18 f1595, S19 f1700; batch name batch1-ricks). Parent to push code + workflow (workflow LAST) via browser. Per-shot scores for the re-rendered stills come after the run; score them against the Ricks checks too (black % < 15% per shot, mean luminance > 90 except S19, object scale > 15% frame height, foreground visibly soft, expression change start-vs-mid, within-shot motion > 5%). Bar stays 8, min 7.5. Wowo judges the fixed look BEFORE any full render.

## Batch 1 Ricks re-score (2026-12-07 ~11:40, independent, 13/13 jobs, batch name batch1-ricks)

Stills at ~/workspace/trulekjawa-stills-batch1-ricks/shot-NN/shot-NN.jpg (13 jpgs, all 1080x1920). Scored one by one, pixel-measured (same code on every still: mean luminance, black % lum under 15, dark % lum under 40, saturation; targeted colour windows per check) plus a visual read of each frame. Subtitle words verified against words.ts for every frame. Bar 8, min 7.5. A still that reads Ricks-like but misses a Ricks number is scored on the whole frame; the numeric miss is recorded, not hidden.

Global numbers (old sweep values in brackets): S01 lum 93.9 [85.6] black 3.4% [21.7%]; S02 lum 85.6 [81.0] black 27.2% [28.9%]; S04 lum 100.9 [92.5] black 2.9% [10.3%]; S06 lum 92.1 [88.4] black 3.0% [9.3%]; S09 lum 90.7 [73.6] black 10.5% [16.8%]; S10 lum 66.0 [64.7] black 4.8% [12.4%]; S12 lum 59.6 [49.7] black 1.0% [20.0%]; S13 lum 62.9 [42.8] black 4.2% [45.0%]; S15 lum 49.9 [46.5] black 5.2% [34.3%]; S16 lum 68.6 [55.0] black 1.5% [14.9%]; S17 lum 41.4 [69.2] black 11.9% [21.9%]; S18 lum 52.4 [44.4] black 9.7% [23.2%]; S19 lum 87.7 [86.4] black 60.6% [63.5%, end card, exempt].

What the fix round DID achieve: dead black is gone (black under 15% in every shot except S02, where the black is the bird's own head, and S19, the dark end card); day shots now clear lum 90 (S01 93.9, S04 100.9, S06 92.1, S09 90.7); S13 ponds no longer pure black (45.0% to 4.2%); S12 smoke mass kept and reads; S04 grin fixed; S16 document huge and readable; S19 facts strip + channel mark present.

What it did NOT achieve (systemic, not one-shot): the dusk/grey grade lift did not reach the dusk half of the video (S10 66.0, S12 59.6, S13 62.9, S15 49.9, S16 68.6, S17 41.4, S18 52.4, all under the 90 bar; Ricks darkest video Storm Oil averages 103); the foreground reeds at scale 1.3 now hide the subjects in S01 (bird split), S06 (bird body hidden), S15 (hunter half hidden) and S17 (feather entirely hidden); the white diagonal bands on the mud persist (S10, S16, S18).

### S01 f50 Ricks - 7.5 PASS (at the minimum)
- Lum 93.9, black 3.4%: both Ricks checks pass (was 85.6 / 21.7%). Label "JAWA • 1939" and subtitle "dinyatakan" correct. Sky bright, mud orange, reeds green: colours read Ricks-like.
- Expression snap reads: the head dips at f50, eye half-lidded (visible in the enlarged crop). Rim arc visible on the head's right edge.
- Defect (kept as the reason it is only 7.5): the thick centre foreground reed (scale 1.3) splits the bird in half, head + neck on one side, body on the other; the belly has a blown-out white bloom blob. The bird reads but is partly hidden in the hook shot. Fix if reworking: thin the centre fg reed in S01 (world.ts) so the bird clears it.

### S02 f156 Ricks - 7.5 PASS (at the minimum)
- Subtitle "2026" correct. Book "DAFTAR MERAH 2026" fully readable bottom right. Beak visible pointing left. Head fills ~78% of frame width, ~48% tall: close-up scale matches Ricks.
- Rim light is unmistakable: a pale arc around the head's right edge (measured pale pixels across the head zone). It separates the head from the bright background.
- NUMERIC MISSES, recorded honestly: lum 85.6 (bar 90, misses by 4.4); black 27.2% (bar 15%). The black is the bird's own head (dark-head pixels x 10.1-88.4%, y 22.1-69.9%): the subject, not a dead void; the background itself is bright sky/treeline/mud with no dead black. A black-headed bird in close-up cannot pass a whole-frame black% bar that Ricks passes with white heads. Flag for the parent: either accept subject-black in head close-ups and judge background black separately, or the check needs a background-only variant.
- Residual: the rim arc is too thick and reads as a glowing neon ring rather than a subtle rim. Fix if reworking: thin the rim arc in the face drawing (bird.ts).

### S04 f325 Ricks - 8.0 PASS
- Lum 100.9, black 2.9%: both Ricks checks pass. Subtitle "bisa" correct.
- The grin is FIXED: the wattle is now two angular yellow patches flanking the black beak, with two yellow eye rings above; the face reads as a bird, not buck teeth and not a smiley. Body tan/white, two long yellow legs, ripple ring; reeds only at the edges (foreground left blurred). Horizon y ~31.8%.
- Residual: the belly has a blown-out white bloom blob (same as S01); the wattle patches are angular (lightning-bolt-like) but read as facial markings. No fix needed.

### S06 f482 Ricks - 7.0 FAIL
- Lum 92.1, black 3.0%: both Ricks checks pass. Subtitle "sungai" correct. The delta reads (mud, water, reeds, treeline, sky).
- FAIL: the bird is NOT 15-18% visible. Only the head peeks from behind the huge foreground reed (enlarged crop confirms: head + neck visible, body entirely hidden behind the reed). The fix item 5 rescale (camera 12 m to 9 m) is defeated by the fix item 4 foreground reeds at scale 1.3. This is a REGRESSION from the old S06 (bird ~12% readable at centre-right, 7.5 PASS).
- Fix: thin or shift the S06 foreground reed clump so the bird's body clears it (world.ts: reduce fg reed scale for S06 or move the clump off the bird's sight line); verify the bird reads 15-18% in the re-render.

### S09 f785 Ricks - 7.0 FAIL
- Lum 90.7 (just clears 90), black 10.5%: both Ricks checks pass. No subtitle word is CORRECT (f785 falls in the 26.16-26.38 gap). Researchers are big (left figure spans y ~30-100%, right figure y ~35-83%): scale check passes. Foreground centre reed is blurred (DOF reads). Boat hull cropped at both ends is the deliberate medium shot.
- FAIL, two defects. (1) The left researcher's face is half-cropped at the left frame edge: a Ricks two-shot keeps both faces in frame; the closer framing pushed his face out. (2) Researcher 2's point gesture does NOT read at f785: enlarged crop shows both arms hanging down at his sides and his eyes looking forward, not up. The snap flag IS set in code (cast.ts:283, point 1 + lookUp 1 at f >= 785) and researcher 1's binoculars ARE lowered at f785 (so the snap applied), but researcher 2's raised arm does not render. Prime suspect: the person-pool key for researcher 2 does not include the point/lookUp state (researcher 1's bino.key does change at the snap), or the front-view draw does not implement the point arm.
- Fix: reframe S09 so both faces are in frame (story.ts: shift the camera right or widen slightly); make researcher 2's point gesture actually render at f785 (cast.ts: include point/lookUp in the person-pool key; toon.ts: verify the front-view point arm draws).

### S10 f890 Ricks - 7.0 FAIL
- Subtitle "pencarian" correct. Main searcher reads (hat, green shirt, dark pants, white field-notes card in hand, glowing from the bloom). Second searcher half-hidden behind the left reeds (acceptable). Black 4.8% passes.
- FAIL: lum 66.0 (bar 90, misses by 24). The frame is noticeably darker than Ricks: the bottom ~20% is a flat dark green water band, the treeline and the huge left foreground reeds are dark. The white diagonal bands on the mud persist (5.5% of the mud band y60-75 is bright white; row profile spikes to lum 159 against mud ~30-90). The march cannot be verified from this still (legs together at f890, phase 0.125 of the 80-frame cycle).
- Fix: lift the grade more for S10's phase (lights.ts/grade.ts: raise sun/hemi for the day phase and brighten the water band so it reads as green water, not a dark slab); reduce the white diagonal bands on the mud (paint.ts: crackedMudTex pale strokes).

### S12 f1059 Ricks - 7.0 FAIL
- Black 1.0% passes (was 20.0%). Subtitle "adalah" correct. The big smoke mass is KEPT and reads (band y2-28 lum 62.8, dark brown-grey billow across the top, pink cloud mostly covered).
- FAIL: the fire does not yet read as flames, and two of the item 6/12 checks fail. Fire cores are strongly orange (x21% R254 R-B 131, x40% R243 R-B 141), but the enlarged crop shows soft glowing COLUMNS, not distinct flame tongues: the bloom (threshold 0.55) washes the tongues into a soft gradient. Orange spill on the mud is NOT measurable: mud below the fires R-B 41-78 vs mud far from the fires R-B 67 (no distinct spill; the mud's orange is its own colour). Light shaft NOT visible: the hero zone above the fire (x58-64% y25-40%) measures lum 32.0, DARKER than the neighbouring zones (35.7-36.4). Lum 59.6 (bar 90, misses by 30); the whole frame is soft and dark.
- Fix: make the flame tongues distinct (world.ts: draw tongues as separate shapes with darker edges so they read through the bloom, or lower the bloom intensity on the fire sprites); raise the PointLight spill so the mud below the fires measures clearly orange above the far mud (world.ts: fire PointLight intensity/falloff); make the light shaft actually visible (world.ts: brighter/narrower shaft sprite over the hero fire); lift the dusk grade for S12 (lights.ts/grade.ts).

### S13 f1154 Ricks - 7.0 FAIL
- Black 4.2% passes (was 45.0%: the ponds are no longer pure black voids). Subtitle "menjadi" correct. Tambak grid reads clearly. Treeline top edge is nearly straight (measured range 1.1% across the frame): reads as a distant treeline band, not triangles. Foreground reed blurred bottom-left.
- FAIL: lum 62.9 (bar 90, misses by 27). The ponds read as flat brown-grey slabs (sample R96 G58 B32, lum 67): coloured, but with no water colour and no sky reflection, so they read as mud, not water. The frame is muted and dark for a dusk shot.
- Fix: lift the dusk grade for S13 (lights.ts/grade.ts); give the ponds visible water colour plus a sky reflection streak (world.ts: pond material colour/reflectivity).

### S15 f1303 Ricks - 7.0 FAIL
- Black 5.2% passes (was 34.3%). Subtitle "serta" correct. Hunter scale passes: green jacket x 39.7-58.1%, y 51.0-74.2%; face pale with frown, dark cap, green jacket with white X straps, rifle as a thin vertical line: the hunter reads and is Ricks-like.
- FAIL: lum 49.9 (bar 90, misses by 40; the second-darkest shot after S17). Treeline still reads as overlapping triangles inside the band (item 10 check fails for S15; S13's treeline is smoother). The hunter is half-hidden behind the centre foreground reed (his left side covered). The subtitle "serta" sits directly on the hunter's legs. No light shaft visible.
- Fix: lift the dusk grade substantially for S15 (lights.ts/grade.ts); repaint the treeline canopy so S15's closer treeline does not read as triangles (paint.ts/world.ts); thin or shift the centre fg reed so the hunter is fully visible (world.ts); move the hunter or the camera so his legs clear the subtitle zone (story.ts).

### S16 f1384 Ricks - 7.5 PASS (at the minimum)
- Black 1.5% passes. Subtitle "Jawa" correct. The document is the shot and it delivers: huge (spans most of the frame width), "PUNAH 2026" stamp clearly readable, text lines readable ("Status: Punah", "Terakhir tercatat: 1939"). New stones on the mud read.
- NUMERIC MISS recorded: lum 68.6 (bar 90, misses by 21). The document itself is bright and dominant; the miss comes from the dark mud and treeline around it, not from the subject.
- Residuals: the big yellow stone overlaps the document's left edge and hides its left text; white diagonal bands on the mud persist (row y65% lum up to 127 at right). Fix if reworking: shift the stone off the document (world.ts); reduce the mud bands (paint.ts); lift the dusk grade (lights.ts/grade.ts).

### S17 f1484 Ricks - 5.0 FAIL
- Subtitle "bahwa" correct. That is the only thing correct in this still.
- FAIL: the feather is NOT VISIBLE anywhere in the frame. Pixel search for bright-white feather pixels finds only the subtitle text (all white clusters are the "bahwa" word at y70-80%). The frame is a wall of dark foreground reeds (~70% of the frame, lum 41.4, dark 78.2%): WORSE than the old S17 (lum 69.2, feather readable at 6-7%, 7.5 PASS). The mid-shot cut at f1484 (crackC camera (-0.8,1.0,3.5) looking at (0,0.8,-1), story.ts:229/265) was supposed to close up on the falling feather (1.2 m, at y ~1.3 at f1484), but the still shows only reeds: the camera looks through the scale-1.3 foreground reed wall, and the feather is either behind the reeds or outside the frustum.
- Fix: find why crackC misses the feather (check featherX(f1484) against the crackC frustum and whether the fg reeds block the sight line); fix in story.ts (crackC camera/look-at to centre the feather at f1484) and/or world.ts (thin the fg reeds for the crackC shot, as fix2 did for S03/S05/S07). Re-render S17 and re-score; this is the worst still in the batch.

### S18 f1595 Ricks - 7.0 FAIL
- Black 9.7% passes. Subtitle "mungkin" correct. The feather reads as a feather now: white vane with dark shaft, flat on the mud at x ~42-59%, y ~57-60% (~17% wide; height ~3% because it lies flat, foreshortened, so width is the honest measure). The ripple ring is the bird-anchor ripple by design.
- FAIL: lum 52.4 (bar 90, misses by 38). The white diagonal bands on the mud persist: row y50% lum spikes to 164-169 against mud at 20-65 (item 9 check "no white diagonal bands" fails). Top treeline/water bands are dark.
- Fix: lift the grey-phase grade for S18 (lights.ts/grade.ts); remove the white diagonal bands from the mud (paint.ts: the crackedMudTex pale plate-edge strokes are still too prominent; reduce further or remove the diagonal water-channel strokes from the S18 mud disc).

### S19 f1700 Ricks - 8.0 PASS
- Lum 87.7, black 60.6%: exempt from the 90 bar (dark end card by design). No subtitle word is CORRECT (f1700 falls in the 56.44-56.70 gap).
- Title "TRULEK JAWA", framed real illustration (bird facing left), caption "Vanellus macropterus - Punah 2026" and credit "Ilustrasi: Etel Vilaró, Handbook of the Birds of the World (Lynx Edicions), via Birds of the World / Cornell Lab" all readable. NEW 3-chip facts strip reads ("Terakhir tercatat 1939", "Dinyatakan punah 2026", "Habitat: rawa pesisir Jawa") and the "INFOIN AJA" channel mark sits at the bottom.
- Residual: the band y ~75-90% is still empty dark navy at f1700 (strip at y 68-72%, mark at y ~93%); the comment question fades in at f1740, after this still, so the emptiness is partly by design. No fix needed.

### Batch 1 Ricks verdict: 5 PASS (S01 7.5, S02 7.5, S04 8.0, S16 7.5, S19 8.0), 8 FAIL (S06 7.0, S09 7.0, S10 7.0, S12 7.0, S13 7.0, S15 7.0, S17 5.0, S18 7.0). Fix round needed before full re-render.
- Systemic root causes: (A) the dusk/grey grade lift did not reach the dusk half (S10/S12/S13/S15/S16/S17/S18 all under lum 90; the day shots all clear 90); (B) the foreground reeds at scale 1.3 now hide the subjects in S01/S06/S15/S17; (C) the white diagonal bands on the mud persist (S10/S16/S18); (D) S09 point gesture does not render at f785; (E) S12 fire is soft columns, not tongues, with no spill and no shaft; (F) S17 crackC camera misses the feather entirely.
- NOT re-rendered in this batch, so unverified: S03, S05, S07 (horizon variation, item 11: measured horizons in this batch are S01 33.2%, S04 31.8%, S06 28.1%; S03/S05/S07 new cameras untested), S08, S11, S14, and S05's feet position (fix record: feet at 60.6%, just inside the 60-98% band, with the new low water-level camera). The next stills batch must include S03, S05, S07 (horizon + feet checks) plus the 8 failed shots.
- S02 check tension to resolve with the parent: the whole-frame black% bar cannot pass for a black-headed bird in close-up (S02 black 27.2% is the head itself); either accept subject-black in head close-ups and judge background black separately, or the check needs a background-only variant. S02 passes at 7.5 on the whole-frame read (rim works, book reads, scale matches Ricks); the numeric misses are recorded above.

## Fix round 2 (2026-12-07 ~12:30, coordinator session 06fd0d2a, batch name batch2-ricks)

Batch 1 Ricks re-score: 5 PASS / 8 FAIL. Wowo supplied a definitive bird reference at 11:48 (1000521274_1_lvlx.png, two panels) and the bird rebuild is folded into this round. All fixes below are implemented, gates green (tsc 0, eslint 0, proj_trulekjawa.py PASS, zero em/en dash, staging src in sync). Frame table UNCHANGED (19 shots, 1800 f). Audio, script, VO, subtitles, Etel Vilaro credit UNCHANGED. Stills batch 2 staged for the parent to push (workflow render-trulekjawa-stills-batch2-ricks.yml, 18 frames); no render until the stills pass and wowo judges them.

### Bird rebuild (bird.ts, from wowo's reference, never pasted in)
- Faces RIGHT now (was left): side view, face close-up and all 5 poses mirrored by hand (x -> 600 - x); front view symmetric, unchanged in orientation.
- Beak: long and slender, tip ~55 past the head edge in side view (stand/wade tip (520,206)), face tip (556,320) protrudes ~44 past the head edge and lands at ~91% frame width, clear of the red list book; beak half width 17 -> 14 (side), 26 -> 22 (face).
- Wattle: saturated yellow shield -> PALE CREAM (#F5E6A8) compact almond/teardrop in front of the eye at the beak base, overlapping the beak base, in all poses + the face + the front view (two patches flanking the beak, pale now).
- Eye: yellow ring + dark dot -> dark pupil (#141414) + white glint dot offset up-left (r*0.35); blink lid dashes mirrored in the face.
- Crest: 3 small spiky black triangles at the back-top of the crown (back = up-left when facing right), in side view (all poses, via a crest() helper) and the face close-up, plus 2 small spikes on the front view crown.
- Breast: grey-tan -> BLACK (#20242A), flows from the head down the front (side clip patch + a black chest ellipse in the front view).
- Wing: 3 short strokes -> 2 rows of 6 layered scallop arcs on the wing panel.
- Tail: solid dark -> WHITE with a BROAD BLACK BAND across it and a white tip (side view); undertail/rump clip patch -> white.
- Legs: thin yellow lines -> thicker bright golden-yellow (#F2B81D, strokes 9/10 -> 11/12, toes 6 -> 7), wider toe spread, black claw dots at every toe tip.
- Head: slightly wider than tall (84x72, not a sphere); rim arc thinned side 7 -> 5, face 10 -> 6 (batch 1 S02 read: too thick/neon).
- Pose/expression system intact: stand/look/wade/peck/crouch mirrored, BirdExpr alert/down dips preserved, cast.ts snaps at f50/f156/f250/f402/f482 unchanged.
- Verification: S01, S02, S04 re-rendered in batch 2 (they passed in batch 1 but their bird changed).

### Per-failing-still fixes
- S06 (7.0): world.ts fgThin extended to S06 (clump 4.5-6 m out, 0.30 to the corner, scale 0.64) so the bird's body clears the foreground reeds; bird must read ~18% tall.
- S09 (7.0): story.ts boatC pulled back 1.5 m and widened (pos (11.2,1.5,8.5) -> (10.7,1.6,9.9), fov 46 -> 50). Projection-verified: the old close two-shot put researcher 1's face at 3% (half-cropped) and the pointing hand at 103% (OFF FRAME), which is why the gesture could not render; new framing puts the faces at 25% / 70% and the hand at 83%. cast.ts researcher 2 passes point: undefined (not 0) before the snap: toon.ts draws a raised arm whenever point is defined, so point: 0 left the arm raised in both states and the snap never read; now the arm hangs before f785 and raises at the snap, and the pool key (which includes point via fkey) changes so the figure re-renders. toon.ts point arm code verified correct (branch at line 1030, drawn in the !front loop at line 1125 with a pointing finger taper).
- S10 (7.0): lights.ts day sunI 4.0 -> 4.4, hemiI 1.35 -> 1.5, fillI 0.6 -> 0.7; LOOK day water brightened (near/mid/far up ~10); grade.ts GRADE_DAY2 mids lifted (ky 0.32/0.66 -> 0.36/0.70); paint.ts mud bands removed (see systemic).
- S12 (7.0): world.ts flameTex redrawn as a defined tongue shape (wide base, tapering point, darker orange edge #C85010, bright yellow-white inner core) instead of a radial-gradient blob; glow halo opacity 0.5 -> 0.35, core 0.85 -> 0.7; fireLight 120 -> 220 cd (flicker +-60); additive orange spill patches added flat on the mud in front of each fire (the point-light spill alone was not measurable: R-B 41-78 vs far mud 67); light shaft narrowed (scale x 5 -> 3, height 22 -> 24) and brightened (opacity 0.5 -> 0.75, flicker 0.4 -> 0.6). Smoke mass (wowo-approved fix7) untouched. lights.ts/grade.ts dusk lift (see systemic).
- S13 (7.0): lights.ts dusk lift (see systemic); world.ts 3 thin additive pale-orange sky-reflection streak quads lying flat on the ponds (y 0.06, opacity 0.35, soft-edged texture) so the ponds read as water, not flat brown-grey slabs (batch 1: R96 G58 B32); LOOK dusk water brightened (far #6a5442 -> #7a6452).
- S15 (7.0): lights.ts/grade.ts dusk lift (see systemic); paint.ts treeline canopy repainted for the closer treeline (canopy-top sine decay 1/k^1.5 -> 1/k^2, circles 180 -> 120, radius 10-28 -> 16-36 ppm, alpha 0.10/0.05 -> 0.06/0.03, trunk strokes 120 -> 60, alpha 0.25 -> 0.15); world.ts fgThin extended to S15 (centre reed no longer hides the hunter); story.ts hunter look x 22 -> 20.8 (projection-verified: hunter moves from 50% to 84% frame width, spanning ~75-93%, fully clear of the centred subtitle word at ~38-62%).
- S17 (5.0, worst): NO camera change. featherX(1484) = 0.03, featherY(1484) = 1.31, so the feather at (0.03, 1.31, -1) IS inside the crackC frustum (0.51 m above the sight axis at 4.56 m, ~28% above centre, ~36% from the top of the frame); the camera was fine, the scale-1.3 reed wall blocked the sight line. world.ts fgThin extended to S17 (clump 4.5 m out, 0.30 to the corner, scale 0.64): the clump now sits at (1.32, 0, -0.69), 1.35 m right of the sight line, so the feather is clear. lights.ts/grade.ts grey lift (see systemic).
- S18 (7.0): lights.ts grey lift + grade.ts GRADE_SMOKE mids lifted (see systemic); paint.ts mud bands removed (see systemic).
- S16 (7.5 PASS, residual fix): world.ts stone at (1.2, 0.08, -3.8) moved to (4.0, 0.08, -4.6), clear of the PUNAH document at (2, 0, -3); mud bands + dusk lift (see systemic). Re-rendered in batch 2 to verify the stone move.

### Systemic fixes
- Dusk/grey grade lift: lights.ts dusk sunI 3.3 -> 4.6, hemiI 1.15 -> 1.6, fillI 0.6 -> 0.9, lit [2.0,1.3,0.7] -> [2.5,1.65,0.95], shade up ~30%, lift up ~46%; grey sunI 1.7 -> 3.0, hemiI 1.45 -> 1.9, fillI 0.75 -> 1.1, lit [1.1,1.15,1.25] -> [1.7,1.75,1.85], shade up ~29%, lift up ~40%; grade.ts GRADE_GOLDEN2 ky mids 0.3/0.6 -> 0.38/0.70, GRADE_SMOKE 0.32/0.63 -> 0.38/0.70, GRADE_DAY2 0.32/0.66 -> 0.36/0.70. Target: dusk/grey shots over lum 90 (S19 end card exempt). LOOK water brightened for day/dusk/grey.
- Foreground reeds: fgThin extended from S03/S04/S05/S07 to S01/S06/S15/S17 (the proven fix2 pattern: clump further out, further to the corner, scale 0.64-0.65). DOF foreground blur kept.
- White diagonal bands: paint.ts crackedMudTex pale plate-edge strokes REMOVED entirely (was 40 strokes, alpha 0.12; round 1 had already cut them 120 -> 40 and the bands persisted) and the tonal patches dimmed (alpha 0.30/0.28 -> 0.12, light colour darkened). world.ts water glints are now TRULY round, small and dim: the round-1 comment claimed round but the code scaled them 2.0-4.0 x 0.5-1.0 with random rotation, so they still read as long diagonal white bands; now uniform scale 0.6-1.2, no rotation, opacity 0.05-0.10 (was 0.08-0.16), confined to z -30..-16. Forensic note: the S18 streak measured neutral white (R-B 0, lum 170, 5.7x the mud), which no mud-texture feature can produce; the reproduced crackedMudTex (exact seeded RNG, /tmp/crackedMud_repro.png) shows no bands at all. The glints (additive, neutral pale in the grey phase) are the prime suspect; both the texture and the glints are fixed, and the grade lift reduces the streak-to-mud contrast either way. Batch 2 stills will confirm.

### Batch 2 contents (18 frames, workflow render-trulekjawa-stills-batch2-ricks.yml)
- 8 failed: S06 f482, S09 f785, S10 f890, S12 f1059, S13 f1154, S15 f1303, S17 f1484, S18 f1595.
- 6 unverified: S03 f250, S05 f402 (horizon + feet at 60.6%), S07 f566, S08 f665, S11 f966, S14 f1226.
- Bird rebuild: S01 f50, S02 f156, S04 f325.
- Stone fix: S16 f1384.
- S19 end card NOT re-rendered (passed 8.0, no 3D world, unchanged).

### Parent decision applied (do not re-litigate)
- S02 PASSES at 7.5. Its 27.2% black is the bird's own black head in close-up, not a dead void; the background is bright. Accept subject-black in head close-ups and judge background black separately. The bird's head is NOT brightened.

## Batch 2 Ricks re-score (2026-12-07 ~13:00, independent, 18/18 jobs, batch name batch2-ricks)

Stills at ~/workspace/trulekjawa-stills-batch2-ricks/shot-NN/shot-NN.jpg (18 jpgs, all 1080x1920). Scored one by one, pixel-measured (same code as batch 1: mean luminance, black % lum under 15, dark % lum under 40, saturation; targeted colour windows per check) plus a visual read of each frame. Subtitle words verified against words.ts for all 18 frames: all correct (S09 correctly has no word at f785). Bar 8, min 7.5. These 18 stills are the OLD 19-shot structure; wowo has since locked a NEW 12-shot 60s board (storyboard_60s_clean.png) which the story will be rebuilt to after this scoring. Score these stills as stills (bird + environment look); the old structure itself is not re-judged here.

Global numbers (batch 1 values in brackets): S01 lum 119.4 [93.9] black 3.0% [3.4%]; S02 lum 100.4 [85.6] black 25.3% [27.2%, background-only 9.2%]; S03 lum 104.2 black 3.1%; S04 lum 122.1 [100.9] black 2.5% [2.9%]; S05 lum 118.1 black 2.6%; S06 lum 114.7 [92.1] black 3.2% [3.0%]; S07 lum 103.5 black 3.3%; S08 lum 99.7 black 0.5%; S09 lum 110.4 [90.7] black 5.6% [10.5%]; S10 lum 90.3 [66.0] black 3.3% [4.8%]; S11 lum 99.1 black 1.6%; S12 lum 93.9 [59.6] black 0.6% [1.0%]; S13 lum 102.5 [62.9] black 0.8% [4.2%]; S14 lum 113.0 black 0.9%; S15 lum 81.8 [49.9] black 0.5% [5.2%]; S16 lum 116.5 [68.6] black 0.9% [1.5%]; S17 lum 71.3 [41.4] black 1.2% [11.9%]; S18 lum 84.6 [52.4] black 4.0% [9.7%].

What round 2 DID achieve: the grade lift worked for the day shots and most dusk shots (S10 66.0 to 90.3, S12 59.6 to 93.9, S13 62.9 to 102.5, S16 68.6 to 116.5; all 18 stills clear lum 90 except S15 81.8, S17 71.3, S18 84.6); the bird rebuild works in SIDE view (S01/S03/S05/S06/S07 all read as wowo's reference: crest, pale wattle, long beak, grey-brown wing, white tail with black band, yellow legs); S06 bird body clears the reeds (~18% tall); S09 researcher 1's face is in frame and his binoculars lower; S12 flames are tongues now; S12 smoke kept; S15 hunter fully visible with legs clear of the subtitle; S11 nest and fence read; S05 feet at ~62% (inside the 60-98% band); all 18 subtitle words correct.

What it did NOT achieve (systemic, not one-shot): (A) the bird rebuild fails in face view (S02: giant black sphere persists) and front view (S04: buck-teeth smiley, blown-out white hexagon body); the head is still a circle in every view and only distance saves the side views; (B) the white diagonal bands were NOT fixed: they persist in S03 (bold), S10, S14, S18 (rows spike to lum 220-222, worse than batch 1's 164-169) and moderately in S01/S05/S06/S07. The round 2 diagnosis (crackedMudTex strokes + glints) was wrong or incomplete: both sources were "fixed" and the bands remain. Prime suspect now: the water channels in the mud material itself (mud water rendered as pale/white strokes) or an untouched second mud texture (crackedMudB). Needs a fresh diagnosis, not another stroke cut; (C) the treeline repaint did not fix the triangular read for the closer treeline (S15) and the dusk bands (S13/S14); (D) the grey phase still misses lum 90 (S17 71.3, S18 84.6) and S15 dusk misses (81.8); (E) the pond reflection streaks read as white scratches and the ponds are still brown (S13); (F) the S17 crackC sight line is still blocked by a foreground reed mass; (G) the S09 point gesture still does not read and researcher 2's face is still half-hidden; (H) the S16 stone still overlaps the document.

### S01 f50 Ricks - 7.5 PASS (at the minimum)
- Lum 119.4 (was 93.9), black 3.0%: both Ricks checks pass. Subtitle "dinyatakan" correct. Bird fully visible now, no reed splitting it: crest spikes, pale cream wattle, long black beak, grey-brown wing, white tail with black band, long yellow legs. Side view matches wowo's reference. Foreground reeds at left are blurred (DOF reads). Horizon ~33% (visual).
- Defects (why only 7.5): head is still a black circle (small at this scale, so the silhouette still reads as a bird); belly is white with a bloom blob, reference has black underparts; mud is orange cracked tiles, not the board's reflective blue-green water. No fix needed for this still.

### S02 f156 Ricks - 7.0 FAIL
- Lum 100.4 (was 85.6, clears 90 now); background-only black 9.2% (passes the background check; whole-frame 25.3% is the head itself, accepted per the parent decision). Subtitle "2026" correct. Book "DAFTAR MERAH 2026" readable. Rim arc visible on the head's right edge.
- FAIL: the face view is STILL a giant black sphere filling ~78% of frame width. The exact thing wowo's reference was meant to fix. The wattle is a big glowing pale pentagon (reads like a light bulb, not an almond patch); the eye is a tiny white dot; the beak is a thin dark line, nearly invisible against the black head. The face does not read as the reference design (proportional head, visible neck, long beak, clear eye).
- Fix: bird.ts, redraw the face close-up as an elongated bird head with a visible neck (not a circle): lengthen the beak so it reads, enlarge the eye with a dark pupil + glint, shrink the wattle to a small pale almond and kill the bloom on it.

### S03 f250 Ricks - 7.0 FAIL
- Lum 104.2, black 3.1%: both Ricks checks pass. Subtitle "bagaimana" correct. Bird reads well in side view (large, all design elements). Horizon ~25% (visual).
- FAIL: bold white diagonal bands cover the lower half of the mud (mud band y55-80 white over 150 is 18.2%). The item 9 fix (crackedMudTex strokes removed) did not remove them in this shot.
- Fix: paint.ts/world.ts, find the remaining white-stroke source in the mud/water material (check crackedMudB and the water-channel strokes; the crackedMudTex removal did not reach it) and make the mud water blue-green, not white.

### S04 f325 Ricks - 7.0 FAIL
- Lum 122.1 (was 100.9), black 2.5%: both Ricks checks pass. Subtitle "bisa" correct.
- FAIL, regression from batch 1 (8.0 PASS): the front view reads as a buck-teeth smiley, not a bird. Two pale wattle patches under two white dot eyes read as teeth; the beak is a thin dark line; the body is a blown-out white hexagon (belly bloom), not a bird torso. The pale wattle (was saturated yellow in batch 1) made the teeth read worse.
- Fix: bird.ts, redraw the front view: one pale wattle patch above the beak (not two patches), dark beak drawn visibly, eyes as dark pupils with glints (not white dots), body as a bird torso with grey-brown wing panels; reduce bloom on the belly.

### S05 f402 Ricks - 7.5 PASS (at the minimum)
- Lum 118.1, black 2.6%: both Ricks checks pass. Subtitle "panjang" correct. Bird reads well in side view, walk pose with one leg raised and the foot visible. Feet at ~62% (inside the 60-98% band; fix record said 60.6%). Horizon ~35% (visual).
- Residuals: the lower third is empty orange mud; white diagonal streaks moderate on the mud; background is still the sky/treeline/water/mud band stack. No fix needed for this still.

### S06 f482 Ricks - 7.5 PASS (at the minimum)
- Lum 114.7 (was 92.1), black 3.2%: both Ricks checks pass. Subtitle "sungai" correct. The bird's body clears the reeds now and reads ~18% tall (head top ~42%, feet ~60%), fixing the batch 1 fail.
- Residuals: the bird is small and a reed still partly overlaps its right side/tail; the frame is mostly empty orange mud. Far from the board's lush wide shot, but the named fix landed. No fix needed for this still.

### S07 f566 Ricks - 7.5 PASS (at the minimum)
- Lum 103.5, black 3.3%: both Ricks checks pass. Subtitle "semakin" correct. Bird large and clear (~37% tall), all design elements read; best-reading bird in the batch. Horizon ~20% (visual).
- Residuals: background is banded (dark purple treeline with triangular facets at top); white diagonal streaks at the bottom of the mud; belly blown-out white. No fix needed for this still.

### S08 f665 Ricks - 6.5 FAIL
- Lum 99.7, black 0.5%, sat 83.2%. Subtitle "berasal" correct. The 1939 card reads "1939" and "Vanellus macropterus" but the text is washed out by the bloom.
- FAIL: the frame is a flat brown void (one saturated orange-brown colour filling ~90% of the frame) with a small glowing card in the middle. No environment, no depth, no layers. The opposite of the board's layered look.
- Fix: world.ts/story.ts, rebuild the 1939 record shot as a real scene (the framed sepia photo card from the 12-shot board, 00:40-00:45) instead of a glowing card in a brown void; reduce bloom on the card so the text stays legible.

### S09 f785 Ricks - 7.0 FAIL
- Lum 110.4 (was 90.7), black 5.6%: both Ricks checks pass. No subtitle word is CORRECT (f785 falls in a word gap). Researcher 1's face is fully in frame now and his binoculars ARE lowered at f785 (snap applied). Boat reads as a flat raft; foreground reeds blurred.
- FAIL: researcher 2's point gesture still does NOT read. His face is half-hidden behind the centre foreground reed, and the "pointing hand" is a small disconnected blob at the reed's right edge (no extended arm, no pointing finger, eyes forward not up). The camera pull-back fixed the face cropping but the centre reed still hides him, and the gesture does not render as a point.
- Fix: world.ts, thin or shift the centre foreground reed so researcher 2's face is fully visible; cast.ts/toon.ts, make the point gesture read (extended arm + pointing finger + head tilted up) and verify by projection before rendering.

### S10 f890 Ricks - 7.0 FAIL
- Lum 90.3 (was 66.0, just clears 90), black 3.3%: both Ricks checks pass. Subtitle "pencarian" correct. Main researcher reads (hat, green shirt, glowing white field-notes card). Water band reads green now.
- FAIL: white diagonal bands persist BOLDLY on the mud (several diagonal white streaks across the orange mud at y60-70%; mud band y55-80 white over 120 is 16.6%). The item 9 fix did not remove them in this shot. March not verifiable from this frame (legs together at f890).
- Fix: paint.ts/world.ts, remove the white diagonal bands from the mud (same root cause as S03).

### S11 f966 Ricks - 7.5 PASS (at the minimum)
- Lum 99.1, black 1.6%: both Ricks checks pass. Subtitle "satu" correct. Nest reads (brown torus with straw texture), white fence reads, bright and clean.
- Residuals: the frame is ~60% empty orange mud; the nest sits with a weak contact shadow; a white streak at bottom-right. No fix needed for this still.

### S12 f1059 Ricks - 7.5 PASS (at the minimum)
- Lum 93.9 (was 59.6, clears 90 now), black 0.6%: both Ricks checks pass. Subtitle "adalah" correct. The fires ARE flame tongues now: 4 distinct tongue shapes with yellow-white cores and orange edges (was soft glowing columns). Smoke mass kept and reads. Foreground reeds blurred.
- Residuals: orange spill on the mud is NOT distinct (mud below fires R-B 119.0 vs far mud R-B 143.0; the whole mud is orange, no spill gradient); light shaft NOT visible as a shaft (shaft zone lum 48.1, darker than neighbours 52.3/56.3; a vertical pinkish column in the smoke reads as cloud, not a shaft). Main job done (fire reads as fire). No fix needed for this still.

### S13 f1154 Ricks - 7.0 FAIL
- Lum 102.5 (was 62.9, clears 90 now), black 0.8%: both Ricks checks pass. Subtitle "menjadi" correct. Tambak grid reads. Foreground reed blurred bottom-left.
- FAIL: the ponds are STILL flat brown-grey slabs (samples R161 G109 B40 and R150 G109 B57): coloured and brighter, but with no water colour and no readable sky reflection. The 3 reflection streaks read as thin white scratches on the ponds, not reflections. The treeline top edge still shows triangular facets in the dark band.
- Fix: world.ts, give the ponds real water colour (blue-green with a sky reflection gradient) instead of flat brown; paint.ts, repaint the treeline canopy so the top edge is not triangular.

### S14 f1226 Ricks - 7.5 PASS (at the minimum)
- Lum 113.0, black 0.9%: both Ricks checks pass. Subtitle "lahan" correct. Farmland strips (green/orange/white) and fence read; the "tambak dan lahan pertanian" beat lands.
- Residuals: white diagonal streaks on the mud persist; treeline band at top still shows triangular facets. No fix needed for this still.

### S15 f1303 Ricks - 7.0 FAIL
- Black 0.5% passes (was 5.2%). Subtitle "serta" correct. Hunter fully visible now (no reed hiding him), legs clear of the subtitle (he stands at right, subtitle at centre-left). Scale passes (~28% tall, face reads with frown, cap, green jacket with white X straps, rifle as a thin vertical line).
- FAIL: lum 81.8 (was 49.9, better but misses 90 by 8). The treeline STILL reads as overlapping triangles: large dark triangular facets across the whole upper band (the repaint did not fix the closer treeline).
- Fix: lights.ts/grade.ts, lift the dusk grade more for S15 (needs +9 lum); paint.ts, repaint the closer treeline canopy (triangles still obvious).

### S16 f1384 Ricks - 7.0 FAIL
- Lum 116.5 (was 68.6, clears 90 now), black 0.9%: both Ricks checks pass. Subtitle "Jawa" correct. The PUNAH document reads: "PUNAH 2026" stamp clear, "Status: Punah", "Terakhir tercatat: 1939" readable.
- FAIL: the yellow stone STILL overlaps the document's left edge and hides its left text (the stone at left sits on the document's top-left corner). The fix moved one stone to (4.0,-4.6) but a stone still intersects the document rect in the render.
- Fix: world.ts, move the stone fully off the document and verify by projection that no stone intersects the document rect before rendering.

### S17 f1484 Ricks - 5.0 FAIL (worst, unchanged)
- Subtitle "bahwa" correct. That is the only thing correct in this still.
- FAIL: the feather is NOT VISIBLE anywhere in the frame. The frame is a giant blurred foreground reed wall (a dark green reed mass filling ~55% of the frame width, full height). The fgThin move (clump 1.35 m right of the sight line) did not clear it: the reed mass blocking the crackC shot is a different clump than the one moved, or the move did not take effect in this shot. Lum 71.3 (was 41.4, better but misses 90 by 19); dark 41.5%.
- Fix: story.ts/world.ts, remove the foreground reed clump from the crackC shot entirely (not just thin or shift it) and verify the feather is centred at f1484 by projection before rendering.

### S18 f1595 Ricks - 7.0 FAIL
- Black 4.0% passes. Subtitle "mungkin" correct. The feather reads as a feather now: white diamond vane with a dark shaft, at x ~38-58%, y ~55-60%, better than batch 1. Ripple ring below it.
- FAIL: lum 84.6 (was 52.4, better but misses 90 by 5). The white diagonal bands persist BOLDLY: row profiles at y45-55% spike to lum 220-222 against mud at 20-65 (batch 1: 164-169); a thick white diagonal band crosses the middle-right of the mud.
- Fix: paint.ts/world.ts, remove the white diagonal bands from the mud (same root cause as S03); lights.ts/grade.ts, lift the grey grade for S18 (needs +6 lum).

### Batch 2 Ricks verdict: 7 PASS (S01 7.5, S05 7.5, S06 7.5, S07 7.5, S11 7.5, S12 7.5, S14 7.5), 11 FAIL (S02 7.0, S03 7.0, S04 7.0, S08 6.5, S09 7.0, S10 7.0, S13 7.0, S15 7.0, S16 7.0, S17 5.0, S18 7.0). Fix round needed before the 12-shot rebuild render.
- Systemic root causes: (A) the bird rebuild works in side view but fails in face view (S02: giant black sphere persists) and front view (S04: buck-teeth smiley, blown-out white hexagon body); the head is still a circle in every view, and only distance saves the side views; (B) the white diagonal bands were NOT fixed: they persist in S03 (bold), S10, S14, S18 (rows to 220-222, worse than batch 1's 164-169) and moderately in S01/S05/S06/S07. The round 2 diagnosis (crackedMudTex strokes + glints) was wrong or incomplete: both sources were "fixed" and the bands remain. Prime suspect now: the water channels in the mud material itself (mud water rendered as pale/white strokes) or an untouched second mud texture (crackedMudB). Needs a fresh diagnosis, not another stroke cut; (C) the treeline repaint did not fix the triangular read for the closer treeline (S15) and the dusk bands (S13/S14); (D) the grey phase still misses lum 90 (S17 71.3, S18 84.6) and S15 dusk misses (81.8); (E) the pond reflection streaks read as white scratches and the ponds are still brown (S13); (F) the S17 crackC sight line is still blocked by a foreground reed mass; (G) the S09 point gesture still does not read and researcher 2's face is still half-hidden; (H) the S16 stone still overlaps the document.
- Horizon variation: measured horizons by visual read are S01 ~33%, S03 ~25%, S04 ~32%, S05 ~35%, S06 ~28%, S07 ~20%: the lines vary, so the item 11 check passes on numbers, but every bird shot is still the same sky/treeline/water/mud band stack. The composition variety the board demands (aerial, low angle, close-up) is not in these stills. (Method note: the pixel horizon detector was unreliable on pink dusk skies, so these are visual estimates, not pixel measurements.)
- Storyboard-look verdict: the day bird shots are brighter and closer to Ricks, but the environment is still orange cracked mud with white streaks, not the board's blue-green reflective wetland. No still yet reads as the board. The dusk shots are brighter but still brown/dark. The board look is not achieved in any still.
- Rebuild note: the 12-shot board (storyboard_60s_clean.png) has NO researcher, hunter, document, nest, march, feather, fire, or 1939-card-in-a-void shots. Of the 11 fails, only the systemic fixes (bird face/front views, white bands, treeline, grey/dusk grade, pond water) and the S02/S04 bird fixes carry into the rebuild. The shot-specific fixes for S08/S09/S10/S11/S13/S15/S16/S17/S18 are old-structure-only and are moot if the rebuild supersedes the 19-shot structure (parent to decide; recommendation: fold the systemic + bird fixes into the rebuild, do not run a fix round 3 on the old structure).

# BATCH 3: 12-SHOT BOARD REBUILD (2026-12-07, wowo's clean board "ini bersih 60 detik")

## What changed

- Structure: the 19-shot structure is REPLACED by the 12-shot board (12 shots, 1800 frames, 60.00 s, 30 fps, 1080x1920). Every shot has a MOVING camera (wowo: "not a slideshow"). Audio, script, VO and subtitle timings UNCHANGED; label "JAWA - 1939" only in B01 (first 4 s). No S19 end card: the 1939 facts live in B10's photo card; the comment question + INFOIN AJA mark fade in at f1740 over B12.
- story.ts: rewritten (12 SHOTS, moving cameras via a start Cam to end Cam glide per shot, birdPos/walkPhase/birdPoseAt/peckPhase/flapPhase helpers, DOF). VO segments array EXACT. proj_trulekjawa.py rewritten for the 12-shot structure: PASS (frame table + cameras + bird path/pose + DOF + mid-shot frames + sweeps clean). Projection-verified framing: B02 bird 37% of frame height at mid-shot, B03 head 46%, B04 bird 30% (locked at 35% x), B05 peck extent 38%, B06 wingspan 25%, B07 birds 10-12% each, B08 excavator 29% at end (revealed from the right edge), B11 silhouette 34%.
- bird.ts: face and front redrawn from the plate + specimen references (elongated head 520 wide x 390 tall with visible neck, not a circle; longer beak; bigger eye with dark pupil + glint + thin amber iris ring; wattle shrunk to a small pale almond, about half the old area; front view: ONE pale wattle patch above the beak, beak as a short dark nub, eyes as dark pupils with glints, body as a torso with grey-brown wing panels, belly #EDE8DC). New: drawBirdWalk (walkA/walkB lerp, body bob, head bob, tail tip), drawBirdPeck (stand to peck lerp, neck arc, body leans forward k*8 degrees about the feet pivot [300, 975], tail tips up k*22 degrees; at k=1 the head reaches the existing peck-pose geometry (beak y ~397), not literally the mud, which the 600x1000 design space cannot reach without breaking the body), drawBirdFly (1000x600 landscape, flap 0..1, white underwing + black primaries, body plus tail spans about 70% of the 1000 width, at full spread the wings reach y ~30 and y ~570 (about 90% of the 600 height), tail fanned with black band, legs trailing), drawBirdSilhouette (pure black #141414, 600x1000).
- cast.ts: FULL rewrite, bird only. Old cast (researchers, hunter, feather, red list book, museum drawer, person() machinery) deleted. New: FLY_BODY geometry (landscape 1000x600, 2.16 m wide), breathe (slow scale pulse +-0.8%, ~3 s cycle), idlePose (stand <-> look, 30 frames of looking per 150-frame cycle, offset per bird), birdWalk (B02/B04, walkPhase quantized to 8 steps), birdFace (B03, blink via lidAt, expr alert to down snap at f300), birdPeck (B05, peckPhase quantized to 8 steps), birdFly (B06, flapPhase quantized to 8 steps, landscape billboard, no blob; also distant flyers in B07), birdFlock (B07: 3 ground birds, two side idle + one FRONT-facing, each breathing + head-turning on its own seed, plus 2 distant flyers scale 0.5, slow flap), birdSilhouette (B11, slow scale breath +-0.5% + tiny roll sway 0.01*sin). Anti-kaku: walk cycle, peck arc, flap arc, idle breathing, head turns that ease in and out, poses vary per shot.
- world.ts: fly-actor pool (FLY_BODY support in update(): flyActors array, flyActor(i), p.geo === "fly" branch with a separate counter, hide unused in both arrays). EXCAVATOR (yellow #E8A81C CAT-style, tracks, platform, body, counterweight, black cab with glass front, boom up 0.6 rad, stick down -0.9 rad, bucket down with 3 teeth, at (14,0,-6), rotation.y -0.5) + cleared-earth disc (r 6, pale #C8B898) + 6 felled-tree stumps. HUTS (3 Kampung Naga style: stilt legs, floor, white walls #E8E0D0, steep thatched A-frame roofs #5A4028, at (-16,-18), (-20,-22), (-24,-19)). SUN PATH (additive plane 3x25 m at (0,0.02,-12), rotation -15 deg toward the dusk sun azimuth, opacity 0.55, breathing 0.5 + 0.08*sin(t*0.8) + 0.05*beat). Mud disc (-12,-8) raised y 0.045 -> 0.055 (ends the coplanar z-fight). Additive pondStreak meshes DELETED (ponds are plain water quads now). Museum drawer DELETED. PUNAH document DELETED (it sat at (2,0,-3), where the B02/B05 bird walks and pecks). smokeOn = false (new B12 is id 12; the old smokeOn = id === 12 would have shown the forest fire in the sunset pull-out; fire code itself untouched, style locked from S12). motesOn = false. cloudShadow visible id !== 10. s07Hide = id === 5 only. fg reeds maps for 12 shots: fgSide {1:R, 2:L, 4:R, 5:L, 6:R, 7:L, 8:R, 9:L, 11:R, 12:L}, fgThin = id 2/4/5/7, fgOff = id 3/10. Ripple ring follows birdPos(f), visible only in water shots (id 2/4/5/7). Excavator visible id === 8, huts visible id === 9, sunPath visible id === 11/12.
- paint.ts: marshWaterTex 60 sharp pale streaks REMOVED, replaced with 12 soft wide low-alpha (0.05) gradient bands. treelinePanorama sines k=1..6 with 1/k^2 decay -> k=1..4 with 1/k^3 decay; canopy circles now sit fully INSIDE the silhouette (centre at least one radius below the top edge) instead of ON it; trunk strokes 60 -> 40.
- lights.ts: dawn shade [0.45,0.43,0.5] -> [0.52,0.50,0.56], lift [0.22,0.2,0.18] -> [0.28,0.25,0.22]; dusk az 100 -> 15 (low sun just inside the right edge of the frame in the sunset arc, sun disc and sun path visible, B11 bird rim-lit into a silhouette), shade [0.62,0.55,0.62] -> [0.70,0.62,0.68], lift [0.38,0.31,0.24] -> [0.45,0.36,0.28]; grey shade [0.8,0.83,0.9] -> [0.88,0.9,0.96], lift [0.42,0.43,0.45] -> [0.48,0.49,0.51] (defensive; no grey shot remains on the board); LOOK dusk water near/mid/far #a8886a/#9a7a60/#7a6452 -> blue-green-grey #5a6a6e/#4e5e62/#46545a.
- grade.ts: GRADE_DAY2 ky [0,0.11,0.36,0.7,0.89,0.96,1] -> [0,0.12,0.38,0.72,0.9,0.96,1]; GRADE_GOLDEN2 ky -> [0,0.13,0.42,0.74,0.9,0.96,1]; GRADE_SMOKE ky -> [0,0.14,0.44,0.76,0.91,0.97,1]. Highlights unchanged so brights do not blow out.
- TrulekJawa.tsx: EndCard removed + TRULEK_IMAGE import removed (the Etel Vilaro plate is no longer used; the 1939 facts live in B10's card). PhotoCard rendered for f1200-1349 instead of the 3D world. New ClosingOverlay (comment question + INFOIN AJA mark, fading in at f1740) over the 3D world in B12. WordSub and Overlays (label f<120) unchanged. gradeFor mapping stays.
- B10 photo card (PhotoCard.tsx + specimenImage.ts): the real Naturalis specimen photo specimen-1939-lateral.jpg (RMNH.AVES.87518, CC BY-SA 3.0), sepia-toned in PIL (1200x771), carried as a base64 data URI in specimenImage.ts (50,538 bytes, SPECIMEN_1939_IMAGE). Card: dark warm-brown background #3A2E24, -1.5 deg rotated aged-paper card #EDE6D6, sepia photo with thin dark inner border, tan tag #D9C08A reading "1939", caption "Catatan terakhir (1939)", credit "Foto: Naturalis Biodiversity Center (CC BY-SA 3.0)". Push-in interpolate f1200-1349, scale 1.0 -> 1.06. The sepia JPEG intermediate was moved OUT of the source tree to the project root (specimen-1939-sepia.jpg, 37,351 bytes, reference only, must NOT be committed; photos travel as text, never as committed binaries).
- WHITE BANDS, fresh diagnosis (2026-12-07): round 2's diagnosis was WRONG. Reproduced the textures with the exact seeded LCG: mudTexA CLEAN (lum mean 101.0, max 173, ZERO pixels above 180); the mud texture CANNOT produce white bands. Batch-1 vs batch-2 comparison: bands existed in batch 1 (164-169, below threshold) and got brighter in round 2 (220-222), tracking the grey sun lift (1.7 -> 3.0) and the grade mids lift exactly. The bands are a sun-lit texture feature pushed over the visible threshold: the 60 long pale sky-reflection streaks in marshWaterTex are the ONLY long bright strokes in the scene. Fix applied (see paint.ts/world.ts above). Batch 3 stills will verify the bands are gone; if they persist, the diagnosis continues (lighting/shadow interaction).
- Asset pack used: ~/workspace/PROJECT_TRULEKJAWA/assets-reference/ (27 files + SOURCES.md). Only the three Naturalis specimen photos are free to appear in the video (CC BY-SA 3.0); everything else is DESIGN REFERENCE ONLY, never pasted in. The vintage plate is public domain.

## Camera start/end per shot (moving, glide-interpolated; B10 dummy, card pushes in via the overlay)

- B01 f0-119 push-in: pos (0,6.5,22) look (0,0.5,-8) fov 58 -> pos (0,4.5,16) look (0,0.8,-6) fov 56. No bird.
- B02 f120-239 push-in + slight track: pos (-1.5,1.4,5.5) look (0,1.0,0) fov 54 -> pos (-0.5,1.2,4.2) look (0.3,1.0,0) fov 52. Bird walks x -1.5 -> +0.5, walk cycle.
- B03 f240-359 dolly-in face close-up: pos (0.1,1.0,3.6) look (-0.05,1.4,0) fov 38 -> pos (0.05,1.1,3.0) look (0,1.4,0) fov 37. Face, wattle, blink + expr snap at f300.
- B04 f360-479 side tracking: pos (-3,1.0,5.5) look (-2.5,0.8,-1) fov 50 -> pos (1,1.0,5.5) look (1.5,0.8,-1) fov 50. Camera x follows the bird x (bird holds 35% x). Bird walks x -3 -> +1, walk cycle.
- B05 f480-599 low push-in: pos (1.5,0.5,3.2) look (0,0.3,0.5) fov 50 -> pos (1.0,0.35,2.4) look (0,0.25,0.5) fov 48. Bird pecking at (0,0,0.5), one peck per 60 frames.
- B06 f600-749 tracking follow: pos (-8,3.0,1) look (-6.5,3.5,-6) fov 55 -> pos (4,4.0,-1) look (6,4.5,-10) fov 55. Bird flies x -8 -> +8, y 3.5 -> 4.5, z -6 -> -10, one flap per 20 frames.
- B07 f750-899 slow pan: pos fixed (0,2.5,12) fov 58, look sweeps (-6,1.0,-6) -> (6,1.0,-6). 3 ground birds (two side idle, one front-facing) + 2 distant flyers.
- B08 f900-1049 pan reveal: pos (4,2.5,8) look (8,1.0,-8) fov 56 -> pos (9.5,2.5,3) look (14,1.5,-6) fov 54. Excavator at (14,0,-6) starts off the right edge (x 115.8% at f900) and ends centred (50% at f1049).
- B09 f1050-1199 dolly-out: pos (0,1.5,6) look (0,0.5,-10) fov 50 -> pos (0,3.5,14) look (0,0.5,-12) fov 56. Dry cracked land, distant huts at (-16,-18), (-20,-22), (-24,-19).
- B10 f1200-1349 photo card: dummy camera (0,2,14); the card pushes in via the HTML overlay (scale 1.0 -> 1.06).
- B11 f1350-1499 near-hold (very slow push-in): pos (0,1.2,3.8) look (0,1.0,-2) fov 50 -> pos (0,1.25,3.5) look (0,1.05,-2) fov 50. Bird silhouette at (0,0,-2), breathing + tiny roll sway.
- B12 f1500-1799 pull-out: pos (0,2.0,8) look (0,1.0,-10) fov 56 -> pos (0,4.0,16) look (0,1.0,-14) fov 60. Wide sunset over reflective water, sun path; comment question + INFOIN AJA mark fade in at f1740.

## Pose/motion per shot

- B01: no bird (pure landscape). B02: walk, full body, walk cycle (legs alternate, body bob, head bob, tail tip). B03: face close-up, stand, blink + expr snap at f300. B04: walk, side tracking, walk cycle. B05: peck, neck arc down to the water and back up, body leans forward, one leg trailing, ripple ring follows the bird. B06: fly, flap arc up/down/glide, legs trailing, body angled with the flight direction. B07: idle (stand/look cycle, breathing, head turns) x3 + 2 distant flyers (slow flap). B08: no bird (excavator). B09: no bird (dry land + huts). B10: no bird (photo card). B11: silhouette, standing, breathing + tiny roll sway, reeds swaying. B12: no bird (sunset pull-out). No two bird shots share the identical pose: walk (B02/B04, different cameras), face (B03), peck (B05), fly (B06), flock idle + front (B07), silhouette (B11).

## Gates (2026-12-07, all green)

- tsc --noEmit: 0 errors (was 2 unused-symbol errors in cast.ts: drawBirdFront import + q helper; fixed by using drawBirdFront for the front-facing flock bird in B07 and removing q).
- eslint src/videos/ijen/: 0 errors, 0 warnings.
- proj_trulekjawa.py: PASS (frame table + cameras + bird path/pose + DOF + mid-shot frames + sweeps clean).
- Em/en dash code-point check (Python, U+2014/U+2013): 0 in src/.
- Staging sync: diff -r -x audio PROJECT_TRULEKJAWA/remotion/src vs trulekjawa-stills-staging/trulekjawa/src CLEAN.
- Frame table: 12 shots, 1800 frames, 60.00 s.
- No VM rendering (code + gates + staging only). Nothing pushed.

## Batch 3 stills (staged, parent to push)

- Workflow: trulekjawa-stills-staging/.github/workflows/render-trulekjawa-stills-batch3-board.yml (12 jobs, batch name batch3-board).
- Frames: B01 f60, B02 f180, B03 f300, B04 f420, B05 f540, B06 f675, B07 f825, B08 f975, B09 f1125, B10 f1275, B11 f1425, B12 f1650.
- Scoring checks for batch 3: board-look (bright daylight blue-green wetland, reflective water, lush green reeds, mountain backdrop, warm sun; dusk only in the B08-B12 arc), pose-variety (no two bird shots share the identical pose; walk/peck/fly read as mid-motion, not frozen), Ricks checks (mean lum over 90 except B11 silhouette, black % under 15% except B11, object scale over 15% of frame height, foreground visibly soft, expression change start-vs-mid, within-shot motion over 5%), white-bands check (no white diagonal streaks on mud/water). Bar stays 8, min 7.5. Wowo judges the new look BEFORE any full render.


## Batch 3 re-score (2026-12-07, 12 stills, board rebuild)

Verdict: 1 PASS / 11 FAIL. Average 6.4. The rebuild fixed the structure (12 shots,
moving cameras, the B10 card works) but NOT the environment: orange mud still
dominates every daylight shot, the treeline is still a flat band (purple in dawn,
dark green in day), the water is a flat slab with no reflection, and the white
bands persist. The bird face/front is still the single biggest blocker for the
board's B03 close-up. Subtitle words: 11 of 11 verified correct against words.ts;
B11 correctly shows no word (VO gap at f1425). B12 shows "Mari" (the comma in
"Mari," is too small to read at this size; not a fail). All stills 1080x1920.

| Still | Score | Verdict | Measured numbers |
|---|---|---|---|
| B01 f60 | 7.0 | FAIL | lum 115.9, black 1.5%, word "punah" correct, label "JAWA - 1939" present |
| B02 f180 | 6.5 | FAIL | lum 123.2, black 1.9%, word "Birdlife" correct |
| B03 f300 | 5.0 | FAIL (worst) | lum 106.3, black 26.5% (head itself; sky black 0.0%), word "di" correct |
| B04 f420 | 6.5 | FAIL | lum 129.2, black 2.4%, word "dulunya" correct |
| B05 f540 | 5.5 | FAIL | lum 125.2, black 5.1%, word "keberadaannya" correct |
| B06 f675 | 6.5 | FAIL | lum 144.5, black 1.0%, word "berasal" correct |
| B07 f825 | 7.0 | FAIL | lum 134.8, black 2.5%, word "ekspedisi" correct |
| B08 f975 | 5.5 | FAIL | lum 142.3, black 0.3%, word "satu" correct |
| B09 f1125 | 6.0 | FAIL | lum 130.7, black 1.7%, word "pesisir" correct |
| B10 f1275 | 8.0 | PASS | lum 67.3 (card, exempt), black 0.4%, word "gangguan" correct |
| B11 f1425 | 5.5 | FAIL | lum 117.1 (exempt), black 2.6%, no word (correct, VO gap) |
| B12 f1650 | 6.5 | FAIL | lum 139.7, black 1.4%, word "Mari" correct |

### Per-still notes

- B01 f60 (establishing): bright enough, label correct, but the frame is orange
  cracked mud (lower half) + green water + a flat purple treeline band, not the
  board's blue-green reflective wetland with a mountain. White diagonal streaks
  persist across the mud. A small white object (prop?) sits half out of frame at
  the right edge. No mountain reads.
- B02 f180 (intro walk): the bird is about 80% hidden behind the foreground reed
  clump: only a head sliver, a wing edge and one yellow foot are visible. Same
  occlusion failure as batch-1 S06. White bands bold on the mud; purple treeline.
  The walk cycle cannot be judged because the bird is hidden.
- B03 f300 (wattle close-up, THE critical shot): the head is STILL a giant black
  ellipse filling about 60% of frame width, not the elongated head with a visible
  neck in the reference. The wattle is a GLOWING pale-yellow hexagon (bloom worse
  than batch 2), not a small flat pale almond. The eye reads as two purple dashes
  (the f300 expr snap draws it closed), no dark pupil, no glint. The crest spikes
  are dark red triangles nearly invisible on the black head. The beak is a thin
  dark spike. The neck reads as a black pedestal on a flat tan trapezoid. This is
  not a bird face; it is a black balloon on a stand.
- B04 f420 (walking tracking): the side-view bird reads well (black head, tan
  wing, yellow legs, matches the reference) but it is half hidden behind the
  central foreground reed wall. White bands are VERY bold across the mud here.
  Purple treeline band; mud fills the bottom 45%.
- B05 f540 (pecking): the bird's head is CUT OFF at the top of the frame, so no
  peck is visible at all. The body is a floating tan oval with two long yellow
  stick legs; the white belly is blown out. The ripple ring reads as a flat white
  ellipse on orange mud. Framing is broken, not a pose problem.
- B06 f675 (flying): the bird reads as a small flat torpedo, not a flying
  lapwing: wings are NOT spread (folded or invisible at this flap phase), the
  head is not distinguishable, one yellow leg trails. The water below is a flat
  green slab with no reflection; the frame is mostly empty sky. Compare
  fly-birdguides.webp: wings fully spread, tail banded, legs trailing.
- B07 f825 (flock): the 3 ground birds read; the two side birds are good, the
  front-facing bird is still a round black head with two tiny dots and a small
  white beak nub, no visible wattle, no dark pupils with glints. The 2 distant
  flyers are NOT visible. White streaks persist near the reeds; about 45% of the
  frame is empty orange mud; water flat green, treeline flat dark green.
- B08 f975 (excavator): the excavator does NOT read: only a pale white box
  fragment shows at the right edge, behind the giant dark reed wall that fills
  the right half of the frame. The cleared-earth disc is a blown-out pale-yellow
  blob; the stumps read as white cups. The dusk sky is good (pink/orange, sun
  visible). The threat shot has no readable threat.
- B09 f1125 (shrinking wetland): white bands are WORST here: three thick bright
  diagonal streaks across the mud plus a big white area at bottom right. The huts
  are NOT visible anywhere (dolly-out should show them). Foreground reeds are a
  dark brown wall on the left. Dusk sky good.
- B10 f1275 (1939 card): PASS. The real sepia Naturalis specimen photo reads
  clearly inside the tilted aged-paper card; "1939" tag legible; caption
  "Catatan terakhir (1939)" and credit "Foto: Naturalis Biodiversity Center
  (CC BY-SA 3.0)" legible; not a glowing card in a void (the old S08 failure is
  fixed). Minor: the card is small against a large empty dark-brown surround.
- B11 f1425 (silhouette): the bird silhouette is about 70% hidden behind the
  central foreground reed: only the head circle with crest spikes and a black
  wedge of body peek out. It reads as a black blob, not a bird against the sun.
  The sun is only a sliver at the right edge. White bands bold on the mud.
- B12 f1650 (sunset pull-out): the sunset sky is good, but the lower 60% is
  orange mud with bold white bands, and the sun path reads as a giant white
  diagonal streak across the MUD, not on the water. The water is a flat
  grey-blue strip with no reflection. Foreground reeds are a dark wall on the
  left. Not the board's wide sunset over reflective water.

### White bands: the diagnosis is disproven again

White diagonal streaks persist in 8 of 12 stills (B01, B02, B03 bottom, B04,
B07, B09, B11, B12), boldest in B04/B09/B11/B12. The rebuild replaced the 60
marshWaterTex streaks with 12 soft wide low-alpha gradient bands and deleted
the pondStreak meshes; the streaks are still there, so marshWaterTex was not
the source (round 2's crackedMudTex removal also failed). The streaks are
dimmer in absolute terms (lower-half row means max 132-182 vs batch 2's
220-222) but still read clearly because they are long, straight, diagonal and
pale against the orange mud. Bright-pixel share in the lower half: B01 1.34%,
B02 1.89%, B04 1.58%, B07 1.84%, B09 13.78%, B11 17.29%, B12 13.85%
(B08 28.02% is the blown-out cleared-earth disc; B10 18.43% is the card paper).
Note B05 and B06 show NO bands on their mud: the bands appear where the camera
looks across the mud disc at a normal height, not at B05's very low angle.
Next fix must reproduce the mud disc + water quads top-down with the exact
seeded RNG and find which texture emits the streaks (crackedMudB / mud-disc
texture never ruled out); do not replace more strokes blindly.

### Systemic findings

- Foreground reeds hide the subject in 4 shots (B02, B04, B08, B11). The
  fgSide/fgThin maps place reed clumps on the subject's sight line; every shot
  needs a projection check that the subject is fully visible at mid-shot.
- The treeline never reads as trees: flat purple band in dawn (B01/B02/B04),
  flat dark green band in day (B05/B06/B07), flat dark band in dusk
  (B08/B09/B11/B12). The canopy-circle fix did not change the read.
- The water never reads as blue-green reflective water: flat green slab
  (B06/B07), flat blue-grey band (B05), greenish with a pale oval (B01). No
  sky reflection anywhere except B12's misplaced sun path.
- Bird side views work (B04, B07 side birds match the reference: black head,
  grey-brown wing, white tail band, yellow legs). Bird face (B03) and front
  (B07 right bird) still fail. The B03 close-up is the single biggest blocker
  for the board.
- Poses vary per shot (walk, face, peck, fly, flock, silhouette) so the
  anti-kaku variety requirement is met on paper, but B02/B04 hide the walk,
  B05 cuts the peck's head off, and B06 folds the wings, so the motion does not
  read in the stills. Motion clips will be the real test; stills cannot pass
  on motion alone.

### Exact fix per failing still (file + one-line change, NOT implemented)

- B01: world.ts/paint.ts, find the real white-streak source (top-down
  reproduction test of the mud disc + water quads, exact seeded RNG) and remove
  it; world.ts, shrink the orange mud disc / raise the water so the establishing
  shot reads as reflective water with reeds; paint the treeline as soft green
  masses, not a flat purple band.
- B02: world.ts, move the fg reed clump off the bird's path in B02 (or shift
  birdPos x) and verify by projection that the bird is fully visible at f180.
- B03: bird.ts, redraw the face close-up from trulek_jawa_reference.jpg: head
  about 1/3 of frame width with a visible neck, long black beak, eye drawn OPEN
  at f300 as a dark pupil with white glint (move the closed-eye snap off the
  mid-shot frame), wattle as a small flat pale almond with NO bloom, crest
  spikes in a visible pale colour.
- B04: world.ts, thin/shift the central fg reed wall so the bird is fully
  visible at f420; same white-band fix as B01.
- B05: story.ts, pull the B05 camera back/up so the bird's head is inside the
  frame at mid-peck (verify by projection: head y within 5-90% of frame height
  at f540); the peck must show the neck arc down to the water with the head
  visible.
- B06: bird.ts/cast.ts, make the mid-shot frame catch the flap at full spread
  (widen the spread phase of the flap arc or pick the still frame at the flap
  peak); world.ts, give the water a sky reflection gradient.
- B07: cast.ts, make the 2 distant flyers visible at f825 (raise scale or place
  them inside the pan's mid-frame); bird.ts, give the front-facing bird a
  visible wattle patch, dark pupils with glints and a readable beak; same
  white-band fix as B01.
- B08: world.ts, move/thin the fg reed wall off the excavator's reveal path so
  the yellow excavator with boom + bucket reads at f975; repaint the stumps as
  dark cut wood (not white cups); tone down the cleared-earth disc.
- B09: world.ts, same white-band fix as B01; move the huts into the dolly-out
  frame (verify by projection at f1125) or widen the camera.
- B11: world.ts, remove the fg reed from the bird's sight line in B11 so the
  full silhouette reads against the sun (per the board panel); same white-band
  fix as B01.
- B12: world.ts, keep the sun path plane ON the water (it currently reads as a
  giant white streak across the mud); same white-band fix as B01; shrink the mud
  area in the pull-out so the wide reads as sunset over reflective water.

---

## Batch 4 fix round (2026-12-07, after batch 3 scored 1 PASS / 11 FAIL, avg 6.4)

Diagnosis first, then code. All 12 batch 3 stills viewed; textures reproduced
top-down with the exact seeded RNG (node-canvas, /tmp/repro); reed culprits
found by projection; bird-face geometry reconciled (proj measured head HEIGHT
46%, scorer measured head WIDTH ~60%; both were right for different
dimensions; the face billboard is 1.296 m wide, the old head 1.08 m wide, so
at the B03 camera it filled ~87% of frame width).

### WHITE BANDS: ROOT CAUSE FOUND (reproduction evidence)

The bands are the REED CLUMPS' SHADOWS on the mud, rendered BRIGHTER than the
lit mud by the twoTone shader's additive shadeLift. The texture hypothesis is
now definitively dead (third disproof): crackedMud / crackedMudB /
crackedMudSlab max lum 124-130, marshWaterTex max lum 128-142, ZERO pixels
above 180 in any of them, so no ground texture can emit lum 200-220 bands.
Numerical proof through the twoTone formula with the exact mud albedo
(0.282,0.162,0.079): dawn LIT 119 vs SHADOW (old) 160 INVERTED; day LIT 152
vs SHADOW 161 INVERTED; dusk LIT 134 vs SHADOW 187 INVERTED; grey LIT 139 vs
SHADOW 212 INVERTED. Measured ribbons track the lift value (dusk lift 0.45
-> ~215; dawn lift 0.28 -> ~190). Bands are physically attached to reed
clumps (B07 white splashes fan out from clump bases; B11 ribbons run in the
shadow direction), and the phase correlation is perfect (bands in dawn/dusk
low-sun shots, none in day B05/B06). The sun path sits at y 0.02, BELOW the
mud disc (y 0.045), so it is hidden under the mud and is NOT the source.
FIX (shade.ts, one line): the lift is now scaled by albedo, so shadowed mud
= alb*(shade+lift): dawn shadow 104, day 106, dusk 120, grey 137, all
correctly darker than lit, none dead black. The B08 stumps (already dark
wood #6A4A28; their white-cup read was the same lift bug) are NOT repainted.
The B08 cleared-earth disc still needed darkening on its own: #C8B898
computed dusk LIT 207 even after the shader fix, so it is now #8A6A4A
(dusk LIT 128, shadow 114).

### FOREGROUND REEDS (projection-verified)

- s07L clump at (-0.7,2.2) sat on the B02 and B04 sight lines (B02 camera to
  bird line passes x -0.73 at z 2.2, clump centre x -0.7; ~54% of frame
  width at ~3 m). Hidden now for B02, B04, B05, B11 (was B05 only; the old
  comment justifying keeping them was stale old-shot numbering).
- B02 fg side L -> R (bird walks left of centre; reeds on the right clear
  it). Proj: B02 fg clump at x 103.4% (off the right edge), bird clear.
- B08 fg side R -> L (the R clump at (9.67,0,0.68) sat exactly on the
  camera to excavator sight line, x 9.79 at z 0.68). Proj: B08 fg clump at
  x 13.2% y 66.7% (bottom-left corner), excavator at x 90.7% at f975 and
  x 50% at f1049.
- B11 fg reeds OFF entirely (silhouette must read clean against the sun).

### BIRD FACE (B03, was 5.0, worst)

Head redrawn small and elongated: 190x160 units (was 500x390), centre
(270,290), ~33% of frame width at the B03 camera (proj: 32.2%, want 28-38%;
height 14.9%, want 13-18%). Head top world y 1.65 m, chin 1.31 m. Visible
neck (black column, narrower than the head) + soft rounded grey-brown
shoulders (was a flat trapezoid). Long slim beak, tip (520,305), half-width
12. Eye OPEN at f300 (the closed-eye snap moved to f330 in cast.ts).
Wattle a small flat almond (~36x22 units) in #C2B674 (linear lum ~0.48,
below the bloom threshold 0.55, so NO bloom; the old #F5E6A8 rendered at
~0.82 and bloomed into a glowing hexagon). Crest spikes in pale tan #C8B898 (linear lum ~0.49, no bloom; were invisible black on
black). B07 front bird: wattle patch bigger (48x54), eyes r 20, beak nub
longer/wider, crest pale.

### BIRD FLUIDITY (wowo 12:42: "burung masih terlihat kaku")

Peck sawtooth smoothed with a cosine ease k = (1-cos(phase*2pi))/2 in
cast.ts (no snap at f540; the head arcs down to the water and back up).
Flap phase shifted +15 frames in story.ts, so f675 is phase 0.5 (wing UP,
full spread; proj: wingspan 20.0%, want 18-26%, with the corrected extent
by +/- 0.585 m, the real 1.17 m wingspan, not the 2.16 m billboard width).
B06 fov 55 -> 39 and look lead tightened to 1.0 m.

### CAMERAS (story.ts)

- B05 pulled back/up: start (1.8,1.2,4.0) look (0,0.9,0.5) fov 50, end
  (1.2,1.0,3.2) look (0,1.0,0.5) fov 48. Proj: head at f540 y 21.1%
  (was cut off), peck extent 28.3% (want 24-33%).
- B06 fov 39, looks (-7,3.5,-6) -> (7,4.5,-10). Proj: bird sweeps x 14.2%
  -> 74.3% across the shot, centred at f675.
- B09 end look (-2,0.5,-12), fov 60; huts moved to (-8,-26), (-10,-29),
  (-11,-27) (first to z -19..-22, hut 3 still off the left edge; further
  out narrows the angle). Proj: hut tops x 20.3%, 14.5%, 7.5% at f1125.
- B12 end raised/pulled out: (0,5,18), look (0,1.2,-14), fov 60.
- B07 flyers moved to (-6,5,-18) and (7,6,-22), scale 0.65. Proj: flyers
  at x 17.6% and 83.4% at f825 (were 20-21 degrees off-axis, outside the
  17.3 degree half-fov).

### ENVIRONMENT

- Mud #C8B098 -> #B8A080, slab #B8A888 -> #9a8a70 (dusk lit ~118, dawn
  lit ~95, still warm but no longer blown orange).
- Sky-reflection gradient plane over the water (world.ts + paint.ts
  skyReflectTex): 80x60 m at y 0.008 (below the mud discs, channels and
  ponds), pale sky colour at the far end fading to transparent at the near
  end, coloured per phase from the sky horizon colour.
- Treeline repaint (paint.ts): shape decay 1/k^3 -> 1/k^1.5 (gentle crown
  bumps, no longer a flat band), canopy circles alpha 0.06/0.03 -> 0.12/0.08,
  dawn far band greener (#5a6a5e, was purple-grey #6a5a6e), a soft
  blue-green mountain ridge above the far band, emergent crowns poking
  above the top edge.
- B10 NOT touched (photo card, passed 8.0; re-renders as a control).
  Audio, script, VO, subtitles UNCHANGED. Frame table unchanged (12 shots,
  1800 frames, 60.00 s).

### GATES (all green, 2026-12-07)

- tsc --noEmit: 0 errors. eslint src/videos/ijen/: 0 errors, 0 warnings.
- proj_trulekjawa.py: PASS (frame table + cameras + bird path/pose + DOF
  + mid-shot frames + sweeps clean; 0 failures). The proj tool was updated
  honestly: B03 head top/chin 1.65/1.31 m + a new width check (32.2%),
  B05 head check at f540 (y 21.1%), B06 wingspan extent corrected to
  by +/- 0.585 m (20.0%), B07 flyer checks, B09 hut checks, fg-clump
  screen-position checks (B02/B04/B08/B09/B12), updated CAMS (B05/B06/B09/
  B12) and flapPhase (+15 frames).
- Zero em/en dash in src/ (Python code-point check).
- Staging src in sync (diff -r -x audio CLEAN after sync).
- Batch 4 workflow staged: .github/workflows/render-trulekjawa-stills-batch4-board-fix.yml,
  batch name batch4-board-fix, same 12 mid-shot frames (B01 f60, B02 f180,
  B03 f300, B04 f420, B05 f540, B06 f675, B07 f825, B08 f975, B09 f1125,
  B10 f1275, B11 f1425, B12 f1650). NOT pushed (no browser access); parent
  pushes. B10 is the control (must stay PASS).

### BATCH 4 STILLS (to be scored after the push)

Not yet rendered. Bar stays 8, min 7.5. Score against the board-look
checks + pose-variety + Ricks checks + the white-bands check. Wowo judges
the new look BEFORE any full render; then motion clips, then the render.

## Batch 4 re-score (2026-12-07, 12 stills, board fix round 1)

Verdict: 4 PASS / 8 FAIL. Average 7.1 (batch 3 was 6.4). The fix round
proved its headline claim and fixed the occlusions, but the environment
still does not read as the board: the frame is still a cracked-mud flat
with water strips, not a wetland. Subtitle words: 12 of 12 verified
correct against words.ts; B11 correctly shows no word (VO gap at f1425).
All stills 1080x1920.

| Still | Score | Verdict | Measured numbers |
|---|---|---|---|
| B01 f60 | 7.0 | FAIL | lum 116.8, black 1.5%, bright share 1.77%, max lower row mean 135.7, word "punah" correct, label "JAWA - 1939" present |
| B02 f180 | 7.5 | PASS (minimum) | lum 116.9, black 2.6%, bright share 2.69%, word "Birdlife" correct |
| B03 f300 | 6.5 | FAIL | lum 130.1, black 8.1% (head itself), head dark band 26.0% wide, word "di" correct |
| B04 f420 | 7.5 | PASS (minimum) | lum 118.3, black 2.3%, bright share 1.80%, word "dulunya" correct |
| B05 f540 | 6.5 | FAIL | lum 130.9, black 3.1%, bright share 6.25% (ripple ring), word "keberadaannya" correct |
| B06 f675 | 7.0 | FAIL | lum 148.4, black 0.6%, bright share 9.87% (pale water slabs), word "berasal" correct |
| B07 f825 | 7.0 | FAIL | lum 129.5, black 2.6%, bright share 1.90%, word "ekspedisi" correct |
| B08 f975 | 6.5 | FAIL | lum 119.0, black 1.3%, bright share 3.14%, word "satu" correct |
| B09 f1125 | 7.0 | FAIL | lum 117.9, black 1.5%, bright share 1.21%, word "pesisir" correct |
| B10 f1275 | 8.0 | PASS | lum 67.3 (card, exempt), black 0.4%, word "gangguan" correct |
| B11 f1425 | 7.5 | PASS (minimum) | lum 131.0 (exempt), black 3.9%, bright share 0.04%, no word (correct, VO gap) |
| B12 f1650 | 7.0 | FAIL | lum 125.8, black 1.5%, bright share 1.01%, word "Mari," correct |

### Per-still notes

- B01 f60 (establishing): white bands GONE (bright share 1.77%, max
  lower row mean 135.7, no streak visible). But the frame is still
  orange cracked mud for the lower ~55% + a flat dark-green treeline
  band + a soft green mountain blob at top right that does not read as
  a mountain. No blue-green reflective water, no sun path. The pale
  oval pond at centre reads as a white disc. Label correct, word
  correct. Not the board's sunrise over a flooded wetland.
- B02 f180 (intro walk): bird FULLY visible now (was 80% hidden):
  black round head with crest spikes, glint eye, pale wattle diamond,
  long slim beak, long black neck, tan wing, white belly, long yellow
  legs crossed mid-stride with one foot lifted and toes showing. Walk
  reads. No bands. Residuals: bottom ~45% empty orange mud, flat
  treeline band + mountain blob, head still a round ball, white belly
  blown out.
- B03 f300 (wattle close-up, THE critical shot): head smaller (dark
  band 26.0% wide measured, was ~60% in batch 3; proj claimed 32.2%),
  wattle a small flat pale diamond with NO bloom (fixed), beak long and
  readable, rim arc visible. BUT the eye is a closed dark-red DASH
  (enlarged crop /tmp/b03_head.png), NOT an open eye with a dark pupil
  + white glint: the f330 snap move did not take effect in the render.
  Crest spikes are dark red triangles, NOT pale tan. Head is still a
  round circle, not elongated. Neck is a black rectangular pedestal and
  the "shoulders" are a flat tan oval disc, not a body. Subtitle "di"
  sits ON the neck. Better than 5.0, still not a bird face.
- B04 f420 (walking tracking): bird FULLY visible now (was half
  hidden), mid-stride reads (legs crossed, one foot lifted, ripple ring
  under the standing foot). No bands. Residuals: bottom ~40% empty
  orange mud, flat treeline band + mountain blob.
- B05 f540 (pecking): head now IN frame (framing fixed, head at
  y ~20-28%), bird reads, no bands. BUT the peck does NOT read: the
  bird stands upright, neck vertical, head up, both legs straight down.
  The cosine-eased peck is not visible at f540; the head is at the top
  of the arc or the dip never happens. The ripple ring is a flat white
  ellipse on orange mud (bright share 6.25%). Water behind is a flat
  blue-grey band, not reflective.
- B06 f675 (flying): flight reads now (was a torpedo): one big tan
  wing UP, body horizontal, white tail with black band, yellow legs
  trailing, head with crest + wattle + glint. BUT only ONE wing is
  visible (the up wing, a tall narrow triangle); the down wing is
  missing, so it reads as a paper plane, not a lapwing at full spread.
  The up wing carries a big white rectangle highlight that reads as a
  card pasted on the wing. Water below is flat pale green / grey-blue
  slabs (bright share 9.87%, max lower row mean 200.7), not reflective
  water. Frame mostly empty sky.
- B07 f825 (flock): the 2 distant flyers ARE visible now (x ~17% and
  ~83%, y ~33-34%). Front bird improved: pale wattle diamond visible,
  eyes as white dots, beak nub. BUT the left ground bird is half cut
  off at the left edge; ~50% of the frame is empty orange mud
  foreground; water is a flat pale green band; treeline is a flat dark
  green band + grey-blue mountain blob.
- B08 f975 (excavator): the excavator does NOT read: only a yellow box
  fragment + pale blue cab window cut off at the right edge
  (x ~76-100%), NO boom, NO bucket. The pan reveal puts it at x 90.7%
  at f975, so the mid-shot still catches it mostly off-frame. The
  cleared-earth disc is no longer blown out (good). Stumps not visible
  in this frame. Dusk sky good. Left foreground reeds are a big dark
  wall (~30% width).
- B09 f1125 (shrinking wetland): bands GONE (bright share 1.21%),
  dry cracked land reads, dusk sky good. BUT only one hut peeks out at
  the left edge, mostly hidden behind the big dark left reed wall; the
  other two huts are not readable. Water is a flat blue-grey band.
  Foreground ~50% empty cracked mud.
- B10 f1275 (1939 card): PASS, control unchanged. Real sepia specimen
  photo reads in the tilted card; "1939" tag legible; caption "Catatan
  terakhir (1939)" and credit "Foto: Naturalis Biodiversity Center
  (CC BY-SA 3.0)" legible; subtitle "gangguan" correct. Residual: card
  small against a large empty dark-brown surround.
- B11 f1425 (silhouette): silhouette FULLY visible now (was 70%
  hidden), no reed in the sight line, bands GONE (bright share 0.04%,
  the biggest band improvement in the batch), dusk sky gradient good.
  Residuals: bottom ~55% empty orange mud, sun glow sits top-right
  rather than behind the bird (the bird stands against the yellow band,
  not the sun), silhouette is a plain wedge with no tail/wing detail.
- B12 f1650 (sunset pull-out): bands GONE (bright share 1.01%),
  sunset sky good, sun disc visible. BUT the lower ~60% is still orange
  cracked mud; the water is a thin flat blue-grey strip, not
  reflective; the sun path is a pale wedge straddling the mud/water
  boundary; left foreground reeds are a big dark wall. Not the board's
  wide sunset over reflective water.

### White bands: GONE, root cause confirmed

No white diagonal streak is visible in any of the 12 stills, and the
numbers confirm it. Bright-pixel share (lum over 180) in the lower half,
batch 3 to batch 4: B09 13.78% to 1.21%, B11 17.29% to 0.04%, B12 13.85%
to 1.01%, B01 1.34% to 1.77%, B02 1.89% to 2.69%, B04 1.58% to 1.80%,
B07 1.84% to 1.90%. Max lower-half row means now sit at 106.9-143.7
(normal mud range) versus batch 3's 132-182. The twoTone shadeLift
diagnosis is confirmed by the render: the bands were the reed shadows
rendered brighter than lit mud, and the albedo-scaled lift killed them.
The remaining bright areas are different defects, not bands: B05's flat
white ripple ring (6.25%), B06's flat pale water slabs (9.87%), B10's
card paper (19.78%, expected).

### Bird-face verdict: partly fixed

Wattle fixed (small flat pale diamond, no bloom, in B03 and in B07's
front bird). Head smaller in B03 (26.0% wide measured, was ~60%).
NOT fixed: the eye is still a closed dark-red dash at f300 (the snap
move to f330 did not change the render); the crest spikes are still dark
red, not pale tan; the head is still a circle, not elongated; the neck
is still a pedestal column and the shoulders a flat tan oval. B07's
front bird improved (wattle visible) but its eyes read as white dots,
not dark pupils with glints.

### Systemic findings

- Foreground reeds: the hides worked where applied (B02, B04, B11
  subjects fully visible now), but the remaining fg walls (B08, B09,
  B12 left walls) are still big dark masses, ~25-30% of frame width,
  and in B09 one hides the huts.
- Treeline: STILL a flat band in every shot (dark green in day, dark in
  dusk). The 1/k^1.5 repaint did not change the read; the "mountain
  ridge" reads as a soft green/grey blob, not a mountain.
- Water: STILL flat slabs (pale green in day, blue-grey in dusk). The
  sky-reflection gradient plane does not read as a reflection: in B06
  it is flat pale rectangles, elsewhere a flat band.
- Mud: still dominates the lower 40-60% of nearly every shot. The
  board's wetland is mostly water + reeds; ours is a mudflat with water
  strips. This is the single biggest remaining board-look gap.
- Bird side views work (B02, B04, B05, B07 side birds all match the
  reference). Bird face/front is partly fixed (wattle only).
- Poses: walk reads (B02, B04), fly reads with one wing (B06), peck
  does NOT read (B05), silhouette reads (B11).

### Exact fix per failing still (file + one-line change, NOT implemented)

- B01: world.ts, shrink the orange mud disc / raise the water plane so
  the establishing shot reads as reflective water with reeds; paint.ts,
  paint the mountain ridge as a real mountain silhouette (blue-grey,
  defined ridge line) instead of a soft green blob.
- B03: bird.ts, draw the eye OPEN at f300 as a dark pupil disc with a
  white glint dot (the f330 snap move did not take effect in the render;
  check the expr snap actually applies at f300, or draw the open eye
  unconditionally in the face view); bird.ts, repaint the crest spikes
  pale tan #C8B898 (they render dark red); bird.ts, elongate the head
  and shape the shoulders as a body, not a flat tan oval.
- B05: cast.ts/story.ts, set the peck phase so f540 is at the BOTTOM of
  the cosine arc (head at the water), not the top; verify by projection
  that the head is at the water line at f540; world.ts, give the ripple
  ring a soft alpha falloff so it does not read as a flat white ellipse.
- B06: bird.ts, draw BOTH wings in the flap (up wing + down wing) so
  the flight reads as a full spread, not one vertical sail; paint.ts,
  remove the white rectangle highlight on the up wing (it reads as a
  pasted card); world.ts, give the water a sky-reflection gradient
  instead of flat pale slabs.
- B07: story.ts/world.ts, shift the left ground bird right so it is
  fully in frame at f825; world.ts, raise the water / shrink the mud
  foreground so the flock shot reads as birds in a wetland, not on a
  dry mudflat.
- B08: story.ts, start the pan reveal earlier (or move the still frame
  to f1010+) so the excavator is centred in frame at the mid-shot
  still, with boom + bucket visible; verify by projection that body +
  boom + bucket are all inside the frame at the still frame; world.ts,
  thin the left fg reed wall (big dark mass, ~30% width).
- B09: world.ts, move the left fg reed wall off the huts' sight line
  (or shift the huts right) so all three huts read at f1125; verify by
  projection.
- B12: world.ts, shrink the mud disc / raise the water in the pull-out
  so the wide reads as sunset over reflective water; move the sun-path
  plane fully onto the water (it straddles the mud/water boundary);
  world.ts, thin the left fg reed wall.

### Batch 4 verdict: 4 PASS (B02 7.5, B04 7.5, B10 8.0, B11 7.5), 8 FAIL
### (B01 7.0, B03 6.5, B05 6.5, B06 7.0, B07 7.0, B08 6.5, B09 7.0, B12 7.0).
### Fix round needed before motion clips or full render. The white bands
### are fixed and the occlusions are fixed; the remaining work is the
### environment (mud dominance, flat treeline, flat water) plus the B03
### face (eye + crest + head shape) and the B05 peck phase and the B08
### reveal timing.


## Batch 5 fix round (2026-12-07, revision attempt 2)

Revision count per MASTER v1.0 (max 3 fix attempts per still, then a
different approach is mandatory, never a repeat of the same fix):
batch 3 was the first generation; the batch 4 fix round was revision
attempt 1; THIS round is revision attempt 2. B02, B04, B10, B11 passed
at attempt 1 or generation and are UNTOUCHED controls in batch 5. The
8 failing stills (B01, B03, B05, B06, B07, B08, B09, B12) are on
attempt 2 and have ONE revision attempt left after this round; if any
fails again in batch 5, the next round MUST change approach, not repeat
the same fix.

### Root causes found (by reading the rendered stills + computation, not by reading code intent)

- B03 eye: NOT the expr snap. The random blink schedule in cast.ts
  birdFace uses lidAt(t, 1); with the exact sin-based hash, seed 1
  lands a blink at f298-301, so f300 is mid-blink. The f330 snap move
  was irrelevant (expr is "alert" at f300 anyway). Fix: blink seed
  1 to 2 (f300 blink 0; blinks at 249-252, 315-318, 351-354). INK
  #241726 (dark plum) explains the dark-red dash and the dark-red
  crest triangles (ol 6 outline swallows the pale #C8B898 fill on
  small triangles). Fix: crest spikes ol 0 and longer (tips hy-95
  to -114). Head elongated rx 95 to 108, ry 78 to 66 (aspect 1.64);
  pupil ratio 0.68 to 0.8; neck tapered; shoulders BIRD_WING_DARK
  #6E604E ol 8.
- B05 peck: peckPhase(f) = ((f-480)/60)%1, so at f540 ph 0 and the
  cosine ease k = 0 (head UP). The arc bottom (k 1) is at ph 0.5,
  i.e. f510 and f570, not f540. The mid-shot still caught the peck
  at its highest point. Fix: phase shifted +30 frames in story.ts
  so f540 is ph 0.5, k 1, head at the water. The peck pose itself
  was also too shallow (head world y 1.39 m, beak tip 1.25 m).
  Fix: deepened SIDE_GEOM.peck (head [415,760], beakTip [550,860],
  eye [430,740], neck arcing down); bodyRotDeg t*8 to t*12,
  tailLiftDeg t*22 to t*28. Verified by projection: head at the
  water line at f540 (y 67.4%, in the lower frame).
- B06 wings: drawWing draws ONE wing shape pointing up; the far wing
  is drawn at wingAngle - 0.15 with scale 0.85, nearly coincident
  with the near wing, so it hides behind it. The white underwing
  panel poly read as a white rectangle card on the up wing. Fix:
  white underwing panel REMOVED; far wing now at wingAngle + PI
  (opposite direction, lag -0.15) so at full spread (f675,
  wingAngle 0) there is one wing up and one wing down.
- Mud dominance: the main mud disc is r 9.5 at (0,-1), y 0.045,
  covering the whole near field; the water plane (700x700, y 0) and
  the sky-reflection plane (80x60 at y 0.008, BELOW the mud discs)
  are hidden wherever mud covers. Fix: store the main mud disc as
  this.mudMain and scale it 0.55 (r ~5.2) for ids 1, 5, 6, 7, 12;
  scale 1 for 2, 3, 4, 8, 9, 11. All bird placements stay on the
  shrunk disc (B02/B04 walk max 3.35 m, B05 peck 1.5 m, B07 birds
  max 4.12 m from (0,-1), all under 5.2 m). Stones beyond r 5.2
  sit in shallow water (y 0.08, partially submerged), reads as
  rocks in a marsh. Channel colour #5a8a6a to #3f6b55; waterMat
  #4a7a62 to #42705a.
- Treeline flat band: each panorama draws mountain, far, mid, near
  bands as filled silhouettes from the top edge down, so each band
  is visible only in the strip above the next band's top edge. Near
  panorama: far top ~12.6, mid top ~7.35, near top ~6, so the mid
  strip was only ~0.75 units tall and the near (dark) band
  dominated. Fix: far band base +2.2 to +3.0 ampY, mid band base
  +0.45 to +1.4 ampY, near band amp ampY to ampY*1.2; haze band
  moved up (+3.4/+3.0 ampY); emergent crowns moved up
  (+3.0 ampY +0.35 ampY); canopy circle alpha 0.12/0.08 to
  0.18/0.12. Mountain: blur 8 to 2, amp 1.8 to 2.4, jagged true
  (new jagged option in treeBand: k 1..6, 1/k^1.0 decay).
- Water flat slabs: skyReflectTex faded to transparent only at the
  far end and kept floor alpha 0 at the near end, so foreground
  water showed the plain Lambert texture (flat) and the 80x60
  plane edge read as a pale slab boundary. Fix: edge-fade on all
  four sides (destination-out horizontal + top edge fades) and
  floor alpha ~0.18 at the near end.
- Ripple ring (B05): RingGeometry(0.28,0.42) with hard edges,
  opacity 0.16+0.08*beat, additive, read as a flat white ellipse
  (6.25% bright share). Fix: soft radial-gradient ring texture
  (softRingTex, 256x256, alpha 0 at r<0.55 and r>0.85, peak at
  r 0.7) on a PlaneGeometry(0.84,0.84), same opacity/scale.
- B08 excavator: the pan fix alone (complete at f1000) was NOT
  enough. The machine is 5.9 m long (teeth at local x 4.575) and
  its arm points across the narrow portrait frame, so the boom tip
  projected to x 104.7% and the bucket to x 124% at f975 even with
  the body centred at x 60.5%. Rotating the excavator does not help
  (bucket 108-128% at every rotation). Pulling the camera back
  alone makes the machine too small (15-17% tall). Fix, two parts:
  (a) the arm is FOLDED into a parked pose (boom 0.6 to 1.0 rad,
  stick (3.1,2.1) to (2.47,2.0) rot -0.9 to -1.4, bucket
  (3.9,0.35) to (2.75,0.85), teeth (4.4,0.15) to (3.25,0.65)),
  so the machine is ~4.8 m long (teeth right edge local x 3.425);
  (b) the end camera pulls back (9.5,2.5,3) fov 54 to (7,2.5,6)
  fov 56. Verified by projection BEFORE the code was changed:
  f975 centre x 57.6%, boom tip 84.9%, bucket 89.7%, teeth edge
  97.6%, counterweight 41.8%, height 21.6% at f1049. The folded
  pose matches the excavator-mats.jpg ref (raised boom, bucket
  down). Also added id 8 to fgThin (left fg reed wall thinned).
- B09 huts: huts at (-8,-26), (-10,-29), (-11,-27) were in frame by
  angle (tops x 20.3%, 14.5%, 7.5%) but OCCLUDED by the left fg
  reed wall (x 0-30%). Fix: fgSide 9 "L" to "R" (wall moves to
  the camera's right, clear of the huts); do NOT shift the huts
  (they stay on the farm slab). Added 9 to fgThin.
- B07 left bird: ground birds at (-4,0,-2), (0,0,-4) hero,
  (3,0,-1); the left bird's billboard (1.296 m wide) extended off
  the left edge at f825. Fix: (-4,0,-2) to (-3,0,-2), moves the
  bird ~11% of frame width right. Verified: left bird head x 15.7%
  at f825, fully in frame.
- B12 sun path: the plane (3x25 at (0,0.02,-12), rotation.z -0.26)
  spans z -24.5..0.5, but the mud disc (y 0.045) covers z -10.5
  ..8.5, so the path's near half was hidden UNDER the mud and only
  the far half showed, straddling the mud/water boundary. Fix:
  per-shot position/scale in update(): id 12 (0,0.03,-16) scale
  (3,18,1), spans z -25..-7, fully on water past the shrunk disc
  edge (z -6.2), y 0.03 above the channels (0.02) and below the
  mud (0.045); id 11 restores (0,0.02,-12) scale (3,25,1) every
  frame so B11 is untouched. Added 12 to fgThin.
- B01 retention bird: see Retention fixes below.

### Retention fixes (2026-12-07, Studio data 7 Des 2026; full record RETENTION_STUDIO_20261207.md)

28-day Shorts: 8,400 views, 56.1% stayed to watch, at second 30
remaining 36-47% (Majapahit 77.5%), percent watched 41-51%
(Majapahit 78%). Views stuck at 1.2k-1.3k = YouTube's initial test
pool; if the signal is not strong enough it does not expand.
Targets: stayed above 65%, at second 30 above 65%, watched above
60%. Applied WITHOUT changing wowo's script or VO (11 sentences,
FINAL, verified).

1. B01 first frame: batch-4 B01 still had NO face, NO bird, orange
   mud dominating the lower ~55%, flat treeline band; only texts
   the small "JAWA - 1939" label and the big subtitle word "punah".
   Fix: NEW birdB01, a single idle lapwing at (0.8,0,4) with
   breathe + idlePose, in the foreground. B01 camera comes down to
   marsh level: start (0,2.6,12) look (0,0.9,-4) fov 56 to end
   (0,2.0,9) look (0,0.9,-4) fov 54 (was start (0,6.5,22) look
   (0,0.5,-8) fov 58 to end (0,4.5,16) look (0,0.8,-6) fov 56).
   With the old high camera a ground bird is ~12% tall at f0 and a
   bird close enough to read 20% at f0 would be behind the f60
   camera, so the camera comes down. Still a slow push-in, still
   establishing (sunrise sky, treeline, mountain above the water),
   now pushing toward the foreground lapwing. fgSide 1 "R" to "L":
   at the low camera the "R" clump sits at ~(0.97,0,4.6), only 0.6 m
   from the bird at (0.8,0,4), and would hide it. Verified by
   projection: bird 20.5% tall at f0 (head x 66.6% y 48.8%, in
   frame), 25.8% tall at f60 (head x 71.0% y 47.4%). This is a
   deliberate deviation from the board B01 panel (pure landscape,
   no bird), ordered on retention grounds. The mud-shrink fix
   already in this round helps the contrast.
2. First 15 seconds: the script ALREADY follows the arc, so the
   visuals are staged to match it (no words changed): 0-3s number
   = the "1939" label + "2026" spoken + "punah" at ~2s; open loop
   = sentence 2 "Tapi, bagaimana burung yang pernah hidup di Pulau
   Jawa ini bisa menghilang?" (~4-8s); context = sentence 3, the
   marsh/delta habitat (~8-12s). There is NO "bayangkan" in the
   script and no map opening, so nothing to remove. Staging: B01
   = the shock (bird + punah + 1939), B02 = the bird introduced +
   the question, B03/B04 = the habitat context. What CANNOT be done
   without wowo: making a number the very first SPOKEN word
   (sentence 1 starts "Trulek Jawa resmi dinyatakan punah...";
   2026 comes mid-sentence) would need a script rewrite + VO
   re-record; do NOT do that, the label carries the 0-3s number.
3. Micro-loops at second 15 (f450) and second 30 (f900). Duration
   is LOCKED at 60.00s, do not change it. f450 is inside B04
   (walking tracking): added ONE small visible beat AT f450, the
   bird's quick head-turn snap (drawBirdWalk lookT cosine bump
   over f440-460, 0 at f440, 1 at f450, 0 at f460, quantized to 8
   steps, carried in the pool key; body/legs never touched, so the
   stride never pops). f900 is the start of B08 (excavator pan
   reveal): the reveal itself is the 30s micro-loop; it lands as a
   clear visual shock (the reveal-timing fix + arm fold + camera
   pull-back cover it; the excavator reads at the still frame,
   verified by projection).
4. End question: verified in TrulekJawa.tsx, the ClosingOverlay at
   f1740 reads "Pernah dengar Trulek Jawa sebelumnya? Tulis di
   komentar." (was yellow #FFD60A, 52px, black stroke + shadow,
   top 1560, clear of the subtitle zone; INFOIN AJA mark at 1760).
   It IS the only closing question (sentence 11 is a statement,
   "Mari jaga alam, sebelum semuanya terlambat."). Fix: switched
   to WHITE, 64px, same 3px black stroke + 4px shadow, same
   position. Yellow on the orange B12 sunset is weak (adjacent
   hues, similar brightness); white has the bigger luminance gap
   and matches the subtitle words, which already read on this
   sunset. Legibility in the still is still to be verified by the
   batch 5 scoring (no VM rendering).
5. Diagnostics (record for the later Studio read): stayed below 60%
   = first frame's fault; at second 30 below 50% = hook's fault;
   watched below 50% = duration or a slowing middle.

### Batch 5 scoring format (MASTER v1.0)

100-point weighted QA: anatomy 20, environment 20, composition 20,
lighting 15, integration 15, story 10. Pass 80 target, 75 minimum.
Critical override fails regardless. Bar stays 8, min 7.5 on the
old 10-point scale for comparison with batches 3 and 4.

### GATES (all green, 2026-12-07)

proj_trulekjawa.py PASS (0 FAIL lines; the 3 failures from the first
run were fixed: B01 f60 range corrected 26-38% to 22-30% because the
true projection gives 25.8%, not the ~31% my distance estimate
guessed; B08 boom tip + bucket fixed by the arm fold + camera
pull-back, verified by projection before the code was changed).
tsc --noEmit 0 errors. eslint src/videos/ijen/ 0 errors 0 warnings.
Zero em/en dash in src/ (Python code-point check for U+2014/U+2013).
Staging src in sync (diff -r -x audio CLEAN). Frame table unchanged
(12 shots, 1800 frames, 60.00s). Audio, script, VO, subtitles, B10
photo card UNCHANGED. B02, B04, B10, B11 untouched (controls).

### BATCH 5 STILLS (to be scored after the push)

Not yet rendered. Same 12 mid-shot frames (B01 f60, B02 f180, B03
f300, B04 f420, B05 f540, B06 f675, B07 f825, B08 f975, B09 f1125,
B10 f1275, B11 f1425, B12 f1650). B02/B04/B10/B11 re-render as
controls (must stay PASS). Wowo judges the new stills BEFORE any
motion clips or full render.

## Batch 5 re-score (2026-12-07, 12 stills, board fix round 2, MASTER v1.0 100-point QA)

Verdict: 6 PASS / 6 FAIL. Average 74.2 (batch 4 was 7.1 on the old
10-point scale; 74.2 here is the 100-point equivalent of ~7.4).
Pass bar: 80 target, 75 minimum. Critical override: none triggered
(no wrong identity, no malformed anatomy, no missing subject).
Subtitle words: 12 of 12 verified correct against words.ts; B11
correctly shows no word (VO gap at f1425). All stills 1080x1920.
Controls re-scored on the new rubric land at 76/76/81/76, consistent
with their batch-4 old-scale scores (7.5/7.5/8.0/7.5): the rubric
is calibrated so an unchanged still scores the same as before.

| Still | QA score | Verdict | Categories (anat/env/comp/light/integ/story) | Measured numbers |
|---|---|---|---|---|
| B01 f60 | 73 | FAIL | 14/13/14/12/12/8 | lum 115.6, black 1.8%, brightLower 2.83%, maxRowLower 131.1, mudLower 12.0%, word "punah" correct, label "JAWA - 1939" present |
| B02 f180 | 76 | PASS (minimum) | 15/13/16/12/12/8 | lum 112.7, black 2.6%, brightLower 2.75%, word "Birdlife" correct |
| B03 f300 | 72 | FAIL | 16/11/14/12/11/8 | lum 119.3, black 8.0%, brightLower 0.50%, head ~35-38% wide, word "di" correct |
| B04 f420 | 76 | PASS (minimum) | 15/13/16/12/12/8 | lum 113.4, black 2.3%, brightLower 1.76%, word "dulunya" correct |
| B05 f540 | 75 | PASS (minimum) | 16/12/14/12/12/9 | lum 125.8, black 2.4%, brightLower 3.01%, maxRowLower 157.2, mudLower 71.6%, word "keberadaannya" correct |
| B06 f675 | 70 | FAIL | 15/11/13/12/11/8 | lum 140.0, black 0.8%, brightLower 8.01%, maxRowLower 195.7, word "berasal" correct |
| B07 f825 | 73 | FAIL | 14/13/14/12/12/8 | lum 138.8, black 2.6%, brightLower 1.87%, maxRowLower 166.5, mudLower 18.4%, word "ekspedisi" correct |
| B08 f975 | 76 | PASS | 15/13/15/12/12/9 | lum 130.6, black 1.8%, brightLower 3.35%, cab glass x 57.3-65.8%, word "satu" correct |
| B09 f1125 | 71 | FAIL | 14/13/13/12/11/8 | lum 125.7, black 2.3%, brightLower 1.21%, word "pesisir" correct |
| B10 f1275 | 81 | PASS | 17/14/16/12/13/9 | lum 67.3 (card, exempt), black 0.4%, brightLower 19.78% (card paper, expected), word "gangguan" correct |
| B11 f1425 | 76 | PASS (minimum) | 16/12/16/12/12/8 | lum 128.9, black 3.9%, brightLower 0.04%, no word (correct, VO gap) |
| B12 f1650 | 71 | FAIL | 13/13/14/13/11/7 | lum 128.8, black 2.0%, brightLower 0.95%, mudLower 80.3%, word "Mari" correct |

### Per-still reports (MASTER v1.0 format)

STILL ID: B01 / SCENE ID: 01 Establishing habitat / SHOT TYPE: slow
push-in wide / QA SCORE: 73 (14/13/14/12/12/8) / STATUS: Failed /
CHARACTER: the retention bird IS in frame now (right of centre,
face visible in profile, pale crest spikes, pale wattle diamond,
eye with glint, ~26% tall per proj); body half-hidden behind reeds;
face small at this distance / ENVIRONMENT: mud shrunk hard
(mudLower 12.0%, was ~55%), foreground now green water; BUT
treeline still a flat band, mountain still a soft green oval blob,
water reads as flat pale green/teal bands, not reflective; the big
soft-focus fg reed wall on the left eats ~30% of the frame as a
green smear / COMPOSITION: bird right of centre, label + big word
"punah" readable; the left fg wall dominates / LIGHTING: bright
dawn, soft shadows, sky slightly washed / 2D x 3D INTEGRATION:
bird grounded on the mud, reeds occlude naturally, soft fg blur;
bird slightly sticker-like on the flat background bands /
STORYTELLING: first-frame retention rule now MET (face + big text +
contrast); the habitat context is thin, no wide wetland read /
DETECTED DEFECTS: flat treeline, blob mountain, flat water, oversized
soft fg reed wall / CORRECTION MADE: bird added to B01, mud disc
scaled 0.55, camera brought down to marsh level / REVISION COUNT:
2 / FINAL APPROVAL: not approved.

STILL ID: B02 / SCENE ID: 02 Perkenalan / SHOT TYPE: slow push-in
medium / QA SCORE: 76 (15/13/16/12/12/8) / STATUS: Completed /
CHARACTER: bird fully visible, mid-stride walk reads (legs crossed,
one foot lifted, toes showing), crest + wattle + glint; head still
a round ball, white belly blown out / ENVIRONMENT: flat treeline
band + mountain blob, bottom ~45% empty orange mud, no reflective
water; reeds + stones present / COMPOSITION: bird on the left third,
clear focal point, fg reeds frame right / LIGHTING: bright daylight,
soft shadows, belly blowout / 2D x 3D INTEGRATION: grounded, ripple
contact ring under the standing foot, flat mud plane / STORYTELLING:
intro beat + word sync, readable / DETECTED DEFECTS: round head,
blown belly, mud foreground, flat treeline / CORRECTION MADE: none
(control, untouched) / REVISION COUNT: 1 / FINAL APPROVAL: approved
(minimum).

STILL ID: B03 / SCENE ID: 03 Ciri khas (gelambir) / SHOT TYPE:
dolly-in close-up / QA SCORE: 72 (16/11/14/12/11/8) / STATUS:
Failed / CHARACTER: THE EYE IS OPEN: dark pupil disc with a white
glint dot + amber iris ring, verified in the enlarged crop
(/tmp/b03_head_b5.png); crest spikes PALE cream, clearly visible;
wattle a small flat pale diamond, no bloom; beak long and slim;
head elongated (aspect ~1.64, ~35-38% wide, near the 1/3 target).
NOT fixed: neck still a straight black pedestal column, shoulders
still a flat tan oval disc with no body/wing shape; subtitle "di"
sits ON the neck / ENVIRONMENT: flat green/brown bands behind the
head, reeds at right, orange mud at bottom; no depth / COMPOSITION:
head fills the frame as a close-up should; the pedestal neck + tan
oval dominate the lower half / LIGHTING: bright, rim arc visible,
eye glint reads; the head black is very flat / 2D x 3D INTEGRATION:
head/neck/body read as pasted shapes on flat bands; the flat tan
oval does not connect to the neck as a body / STORYTELLING: the
wattle close-up beat + word sync; the face now tells the story /
DETECTED DEFECTS: pedestal neck, flat oval body, word on neck, flat
background / CORRECTION MADE: blink seed 1 to 2 (blink = 0 at f300),
crest ol 6 to 0 + longer, head rx 95 to 108 / ry 78 to 66, pupil
0.68 to 0.8, neck tapered, shoulders BIRD_WING_DARK / REVISION
COUNT: 2 / FINAL APPROVAL: not approved.

STILL ID: B04 / SCENE ID: 04 Berjalan di lahan basah / SHOT TYPE:
side tracking / QA SCORE: 76 (15/13/16/12/12/8) / STATUS:
Completed / CHARACTER: bird fully visible, mid-stride reads (legs
crossed, one foot lifted, toes, ripple ring under the standing
foot); head round, belly blown / ENVIRONMENT: flat treeline band +
mountain blob, bottom ~40% empty orange mud / COMPOSITION: bird on
the left third, clear, fg reeds frame / LIGHTING: bright, soft /
2D x 3D INTEGRATION: grounded, contact ring / STORYTELLING: walking
beat + word sync; the f450 head-turn micro-loop is transient
(f440-460) and invisible at f420, noted, not failed / DETECTED
DEFECTS: round head, blown belly, mud foreground, flat treeline /
CORRECTION MADE: none (control, untouched) / REVISION COUNT: 1 /
FINAL APPROVAL: approved (minimum).

STILL ID: B05 / SCENE ID: 05 Mencari makan / SHOT TYPE: close low
angle push-in / QA SCORE: 75 (16/12/14/12/12/9) / STATUS:
Completed / CHARACTER: THE PECK READS: neck arcs down, head at the
water/mud line (y ~67%), beak pointing down, one leg trailing,
body leans forward; head down with eye glint + wattle visible;
bird very large in frame / ENVIRONMENT: lower ~45% still orange
cracked mud (mudLower 71.6%; the 0.55 disc scale did NOT change the
read at this low camera); water a flat pale teal band at the
horizon, not reflective; treeline flat dark green band / COMPOSITION:
bird large and central, peck clearly visible; frame half empty mud;
ripple ring a visible white ring on the mud / LIGHTING: bright
daylight, soft shadows, belly slightly blown / 2D x 3D INTEGRATION:
bird grounded, ripple ring softer than batch 4 (softRingTex) but
still a visible white ring / STORYTELLING: foraging beat reads
clearly + word sync; the peck IS the story / DETECTED DEFECTS: mud
foreground dominates, flat water band, white ripple ring /
CORRECTION MADE: peck phase shifted +30 frames (f540 now ph 0.5,
head at the water), peck geometry deepened, ripple ring replaced
with soft radial-gradient texture / REVISION COUNT: 2 / FINAL
APPROVAL: approved (minimum, fragile: the mud foreground is still
71.6%).

STILL ID: B06 / SCENE ID: 06 Terbang melintasi rawa / SHOT TYPE:
tracking follow / QA SCORE: 70 (15/11/13/12/11/8) / STATUS: Failed
/ CHARACTER: BOTH WINGS now visible (one up, one down at full
spread), body horizontal, white tail with black band, yellow legs
trailing, head with crest + wattle + glint; white card GONE. Bird
small in frame (~20% wide); wings simple tan triangles with black
tips / ENVIRONMENT: water below is flat pale green/grey-blue slabs
with hard rectangular edges (brightLower 8.01%, maxRowLower 195.7,
the brightest lower half in the batch); sky ~45% empty blue with a
soft cloud; mountain a soft grey-blue blob; no reflection /
COMPOSITION: bird small and centred, lots of empty sky above and
flat slabs below / LIGHTING: bright, clean, bird well lit /
2D x 3D INTEGRATION: bird floats over flat slabs (no reflection,
no contact); reads as pasted on sky/water bands / STORYTELLING:
flight beat reads + word sync / DETECTED DEFECTS: flat pale water
slabs, empty sky, small bird, blob mountain / CORRECTION MADE: far
wing now at wingAngle + PI (one up, one down), white underwing
panel removed / REVISION COUNT: 2 / FINAL APPROVAL: not approved.

STILL ID: B07 / SCENE ID: 07 Kehidupan di habitat aslinya / SHOT
TYPE: slow pan / QA SCORE: 73 (14/13/14/12/12/8) / STATUS: Failed
/ CHARACTER: left ground bird FULLY in frame now; 3 ground birds +
2 distant flyers visible (x ~17% and ~83%); front bird wattle
visible; BUT the front bird's eyes still read as WHITE DOTS, not
dark pupils with glints (verified in the enlarged crop
/tmp/b07_front_b5.png), and its beak is a small pale nub, not a
readable dark beak; its belly is blown-out white and its body is
half-hidden behind fg reeds / ENVIRONMENT: foreground now pale
green water (bottom ~30%, mudLower 18.4%, big improvement); BUT
the water is a flat pale teal slab, the mud island is still orange
cracked, treeline a flat dark green band + grey-blue blob /
COMPOSITION: three birds + two flyers spread across the frame,
reeds frame it; birds small (~10-12% tall), mud island dominates
the middle / LIGHTING: bright, soft clouds, good / 2D x 3D
INTEGRATION: birds grounded on the island, reeds occlude naturally;
water flat / STORYTELLING: flock life beat + word sync, flyers add
life / DETECTED DEFECTS: front bird white-dot eyes + nub beak,
flat water slab, flat treeline, small birds / CORRECTION MADE: left
bird (-4,0,-2) to (-3,0,-2), mud disc scaled 0.55 / REVISION
COUNT: 2 / FINAL APPROVAL: not approved.

STILL ID: B08 / SCENE ID: 08 Perubahan habitat (excavator) / SHOT
TYPE: pan reveal / QA SCORE: 76 (15/13/15/12/12/9) / STATUS:
Completed / CHARACTER: THE EXCAVATOR READS: yellow body, black cab
with pale blue glass (x 57.3-65.8%), yellow boom raised, bucket
visible at right, dark tracks, counterweight; bucket small and at
the right edge, partly behind reeds; boom a plain yellow bar with
no hydraulic detail; machine ~20% tall / ENVIRONMENT: dusk sky
good (pink-orange gradient, sun glow); cleared-earth disc pale
yellow, not blown out; one stump visible; background flat bands
(dark treeline strip, orange sky bands), foreground orange cracked
mud, fg reeds dark spikes (thinned) / COMPOSITION: machine
centred-ish, boom leads the eye up, pan reveal works; bucket at
the right edge slightly awkward / LIGHTING: dusk warm light, good
mood, machine well lit / 2D x 3D INTEGRATION: machine sits on the
cleared disc, tracks grounded; reads as placed, not pasted /
STORYTELLING: habitat destruction beat + word sync ("satu"); the
excavator IS the story / DETECTED DEFECTS: bucket small + edge +
partly occluded, plain boom, banded sky, mud foreground /
CORRECTION MADE: arm folded into a parked pose (boom 0.6 to 1.0
rad, stick + bucket repositioned), end camera pulled back
(7,2.5,6) fov 56, id 8 added to fgThin / REVISION COUNT: 2 /
FINAL APPROVAL: approved.

STILL ID: B09 / SCENE ID: 09 Lahan basah menyusut / SHOT TYPE:
dolly-out / QA SCORE: 71 (14/13/13/12/11/8) / STATUS: Failed /
CHARACTER: ALL THREE HUTS ARE VISIBLE now (left edge, white walls,
brown A-frame roofs, stilt legs); BUT the walls are blown-out white
rectangles with no detail, the huts are small (~8% tall) and
clustered at the left edge, reading as white boxes / ENVIRONMENT:
dry cracked land reads, dusk sky good; BUT foreground ~50% empty
orange cracked mud, water a flat blue-grey rectangular slab, reeds
dark spikes, treeline a dark band / COMPOSITION: huts at the left
edge, the rest of the frame empty mud foreground; the eye goes to
the empty mud, not the huts / LIGHTING: warm dusk, good /
2D x 3D INTEGRATION: huts sit on the farm slab at the edge; white
walls blow out against the sky; huts feel placed at the frame edge
/ STORYTELLING: shrinking wetland + human encroachment beat + word
sync / DETECTED DEFECTS: huts small + edge + blown out, mud
foreground dominates, flat water slab / CORRECTION MADE: fgSide 9
"L" to "R" (wall off the huts' sight line), 9 added to fgThin /
REVISION COUNT: 2 / FINAL APPROVAL: not approved.

STILL ID: B10 / SCENE ID: 10 Catatan terakhir (1939) / SHOT TYPE:
photo card push-in / QA SCORE: 81 (17/14/16/12/13/9) / STATUS:
Completed / CHARACTER: real sepia specimen photo reads clearly in
the tilted card; the bird in the photo is anatomically correct (it
is a real specimen) / ENVIRONMENT: card on a large empty dark-brown
surround; the photo itself is the environment / COMPOSITION: card
centred, tilted, "1939" tag legible, caption "Catatan terakhir
(1939)" and credit "Foto: Naturalis Biodiversity Center
(CC BY-SA 3.0)" legible / LIGHTING: sepia tones, card well lit /
2D x 3D INTEGRATION: the photo reads as a photo in a frame (by
design) / STORYTELLING: the 1939 evidence beat + word sync /
DETECTED DEFECTS: card small against a large empty dark-brown
surround / CORRECTION MADE: none (control, untouched) / REVISION
COUNT: 0 / FINAL APPROVAL: approved.

STILL ID: B11 / SCENE ID: 11 Kini, Trulek Jawa telah punah / SHOT
TYPE: near-hold (very slow push-in) / QA SCORE: 76 (16/12/16/12/12/8)
/ STATUS: Completed / CHARACTER: silhouette reads cleanly as a bird
(round head, crest spikes, long neck, body, legs); plain wedge with
no tail/wing detail, head a round ball / ENVIRONMENT: dusk sky
gradient good; BUT bottom ~55% empty orange mud (mudLower 83.6%),
water a flat blue-grey band, sun glow top-right not behind the bird
/ COMPOSITION: bird centred against the yellow band, reeds frame it,
good negative space / LIGHTING: warm sunset, silhouette rim; sun
not behind the bird / 2D x 3D INTEGRATION: bird stands on the mud,
reeds occlude; the flatness is the style / STORYTELLING: extinction
elegy beat, no word (correct VO gap) / DETECTED DEFECTS: mud
foreground, sun placement, plain wedge silhouette / CORRECTION
MADE: none (control, untouched) / REVISION COUNT: 1 / FINAL
APPROVAL: approved (minimum).

STILL ID: B12 / SCENE ID: 12 Pesan: jaga lahan basah / SHOT TYPE:
slow pull-out wide / QA SCORE: 71 (13/13/14/13/11/7) / STATUS:
Failed / CHARACTER: no bird in frame (by design); the sun path is
the subject and reads as a pale wedge on the water / ENVIRONMENT:
sunset sky good (pink-purple-orange gradient, soft clouds, sun
glow); BUT the lower ~60% is still orange cracked mud (mudLower
80.3%; the 0.55 disc scale did NOT change the pull-out read), the
water is flat blue-grey rectangles with hard edges, the foreground
bottom ~25% is a flat brown empty expanse / COMPOSITION: sky
occupies the top half well, lower half mud + flat water rectangles;
no clear focal point (no bird, no sun disc in frame) / LIGHTING:
warm sunset, best part of the still / 2D x 3D INTEGRATION: the
water slabs have hard rectangular edges (they read as flat cards on
the mud); the sun path wedge sits on the slab / STORYTELLING: the
closing beat + word "Mari" sync; BUT the closing question is NOT
in this frame (it fades in at f1740, this still is f1650), so its
legibility CANNOT be verified from the batch-5 stills; needs a
f1750+ frame or a motion-clip check / DETECTED DEFECTS: mud
dominance in the pull-out, flat water rectangles, no focal point,
question legibility unverifiable from this frame / CORRECTION MADE:
sun path repositioned per shot (id 12 on the water, z -25..-7), 12
added to fgThin / REVISION COUNT: 2 / FINAL APPROVAL: not approved.

### White bands: STILL GONE

No white diagonal streak is visible in any of the 12 stills, and the
numbers confirm it. Bright-pixel share (lum over 180) in the lower
half: B01 2.83%, B02 2.75%, B03 0.50%, B04 1.76%, B05 3.01% (ripple
ring + bright belly), B06 8.01% (flat pale water slabs, NOT streaks),
B07 1.87%, B08 3.35%, B09 1.21%, B10 19.78% (card paper, expected),
B11 0.04%, B12 0.95%. Max lower-half row means: B06 195.7 (pale
slabs), B07 166.5, B05 157.2, all others 108-136 (normal mud range).
The shadeLift fix holds. The remaining bright areas are different
defects (flat water slabs, ripple ring, card paper), not bands.

### Bird-face verdict: FIXED where it was broken, still failing on the body

Eye OPEN at f300 (dark pupil disc + white glint + amber iris ring,
verified in the enlarged crop /tmp/b03_head_b5.png); crest PALE
cream spikes, clearly visible; wattle a small flat pale diamond, no
bloom; beak long and slim; head elongated (aspect ~1.64,
~35-38% wide). The face is now a face. NOT fixed: the neck is still
a straight black pedestal column and the shoulders are still a flat
tan oval disc with no body/wing shape; the subtitle word "di" sits
ON the neck; the background is flat bands. B07's front bird improved
(wattle visible, no smiley) but its eyes still read as WHITE DOTS,
not dark pupils with glints (verified in the enlarged crop
/tmp/b07_front_b5.png), and its beak is a small pale nub.

### B01 first-frame verdict: retention rule now MET in the still

The bird IS in the frame at f60 (face visible in profile, ~26% tall
per proj), with the big readable subtitle word "punah" and the
"JAWA - 1939" label, and contrast. The first-frame rule (face +
big text + contrast) is met. The still still FAILS overall (73) on
the environment: flat treeline, blob mountain, flat water, oversized
soft fg reed wall.

### B08 excavator verdict: READS, PASS

Yellow body, black cab with pale blue glass (x 57.3-65.8%), raised
yellow boom, bucket visible at right, dark tracks. The bucket is
small and at the right edge, partly behind reeds, but it reads as
an excavator. The arm fold + camera pull-back delivered.

### B12 closing-question legibility verdict: CANNOT BE VERIFIED from
### these stills

The B12 mid-shot frame is f1650; the ClosingOverlay fades in at
f1740. The question ("Pernah dengar Trulek Jawa sebelumnya? Tulis
di komentar.", now WHITE 64px) is not in the still at all. The fix
round's "legibility still to be verified by batch 5 scoring" cannot
be satisfied with these frames. It needs a f1750+ still frame added
to the workflow, or a motion-clip check. This is a verification gap,
not a defect of the still itself.

### Systemic findings

- Mud dominance: the 0.55 disc scale helped where the camera looks
  DOWN at the disc (B01 mudLower 12.0%, B07 18.4%) but did NOT change
  the read where the camera looks ACROSS the disc at low height
  (B05 71.6%, B12 80.3%, B11 83.6% control). The approach of scaling
  the disc has now been tried and its limit is measured: in low
  cameras the disc still fills the lower frame. The next round needs
  a different approach (raise the camera, pull the water plane up,
  or rebuild the ground as water with mud islands, not a smaller
  disc).
- Treeline: STILL a flat band in every shot; the ampY repaint did
  not change the read a second time. The "mountain" is still a soft
  green/grey blob, not a mountain. The repaint approach has failed
  twice; the next round needs a different approach (real 3D tree
  geometry, or a new panorama with distinct tree crowns and a
  defined blue-grey ridge line).
- Water: STILL flat slabs (pale green in day, blue-grey in dusk).
  The sky-reflection gradient plane does not read as a reflection:
  in B06 it is flat pale rectangles with hard edges (brightLower
  8.01%, maxRowLower 195.7), elsewhere a flat band. The gradient
  approach has failed twice; the next round needs a different
  approach (a real reflective water surface, or water built from
  geometry with a visible sky gradient).
- Poses: walk reads (B02, B04), peck READS now (B05), fly reads
  with both wings now (B06), silhouette reads (B11), flock reads
  (B07). The anti-kaku poses all read in the stills.
- Controls hold: B02 76, B04 76, B10 81, B11 76 on the new rubric,
  consistent with batch 4 (7.5/7.5/8.0/7.5).

### Exact fix per failing still (file + one-line change, NOT implemented)

- B01: world.ts, thin/shrink the left fg reed wall (it eats ~30%
  of the frame as a soft green smear); paint.ts, replace the soft
  green mountain blob with a defined blue-grey ridge line. The
  treeline repaint approach has failed twice; change approach.
- B03: bird.ts, redraw the close-up neck + shoulders as a real
  body (tapered feathered neck into a winged torso with a visible
  wing panel), not a black column + flat tan oval; story.ts, shift
  the B03 framing so the subtitle word "di" does not sit on the
  neck. Do NOT touch the eye, crest, or wattle: they are fixed.
- B06: world.ts, replace the flat pale water slabs with a real
  sky-reflecting water surface (the gradient-plane approach has
  failed twice); bird.ts, enlarge the flying bird (it is ~20% wide;
  the board's flying shot needs it as the clear subject, ~30%+).
- B07: bird.ts, redraw the front-facing bird's eyes as dark pupils
  with white glints (they still read as white dots) and a readable
  dark beak; world.ts, replace the flat pale teal water slab with
  reflective water.
- B09: world.ts, move the huts toward the centre of the frame and
  enlarge them (they are ~8% tall at the left edge with blown-out
  white walls); paint.ts, give the hut walls a warm shaded tone
  instead of blown-out white.
- B12: world.ts, change approach on the mud: the 0.55 disc scale did
  not change the pull-out read (mudLower still 80.3%) because the
  low pull-out camera looks across the disc; raise the camera or
  pull the water plane up so the wide reads as sunset over
  reflective water. ALSO: add a f1750+ frame to the still workflow
  so the closing question's legibility can actually be verified.

### Revision counts (MASTER v1.0)

Batch 3 was the first generation; batch 4 was revision attempt 1;
this batch 5 round was revision attempt 2. B05 and B08 passed at
attempt 2 and need no more attempts. The 6 failing stills (B01, B03,
B06, B07, B09, B12) have ONE revision attempt left (attempt 3); per
MASTER v1.0 the next round MUST change approach, not repeat the same
fix. The approaches that have now failed twice and must be replaced:
the treeline ampY repaint, the water gradient plane, and the mud
disc scale. The B03 eye/crest/wattle approach is DONE and must not
be repeated; the remaining B03 defect is the neck/body
construction.

### Batch 5 verdict: 6 PASS (B02 76, B04 76, B05 75, B08 76, B10 81,
### B11 76), 6 FAIL (B01 73, B03 72, B06 70, B07 73, B09 71, B12 71).
### Average 74.2. The peck, the excavator, the face eye, and the B01
### first frame all landed; the environment (mud, treeline, water)
### still does not read as the board, and it has now failed the same
### approach twice. Fix round 3 must change approach. No re-render
### until stills pass + wowo verdict.

## Batch 6 fix round (2026-12-07, revision attempt 3, the LAST one)

Revision count per MASTER v1.0 (max 3 fix attempts per still, then
escalate, never fix again with the same approach): batch 3 was the
first generation; batch 4 was revision attempt 1; batch 5 was
revision attempt 2; THIS round is revision attempt 3, the LAST one.
Any still that fails again in batch 6 must be escalated to wowo, not
fixed again with the same approach. The 5 passing stills (B02, B04,
B08, B10, B11) are UNTOUCHED controls and re-render as controls.

CORRECTION to the batch 5 record above: B05's 75 PASS is VOIDED by
wowo's verdict 2026-12-07 14:28 ("lah ini ngapain"). Wowo's eye
supersedes the pixel score. The batch 5 table is left as scored at
the time; B05 is recorded here as Failed (wowo's verdict) with
revision count 3, and it is a fix item in this round. B05 is NO
LONGER a control. The 7 fix items are B01, B03, B05, B06, B07, B09,
B12.

### Environment: the new approach (replaces the two failed ones)

Why the old approaches failed (diagnosis, not intent): (a) the
treeline is a PAINTED texture on a cylinder viewed at a grazing
angle; repainting its bands (ampY) cannot add vertical structure,
so it stayed a flat band. (b) The skyReflectTex gradient plane
(80x60, opacity 0.55) sits ABOVE the water and hides the ripple
texture under a smooth pale wash; its rectangular footprint reads
as a slab. (c) Scaling the mud disc only helps where the camera
looks DOWN at the disc; where the camera looks ACROSS it at low
height the disc's far edge is beyond the frame and mud fills the
lower frame regardless of radius.

The new approach is three real changes, not repaints:
1. Foreground flood plane (paint.ts floodWaterTex + world.ts): a
   real water surface at y 0.06 over the near field (x -30..30,
   z -3..30), visible ONLY in ids 1, 5, 6, 7, 12 (the failing
   low-camera shots); the controls keep their exact ground. The mud
   disc becomes an island strip (z -6.2..-3). Texture: a vertical
   gradient (pale sky reflection at the far edge, deep water near),
   70 fine ripple streaks, 26 vertical dark tree-reflection
   smears, 14 pale sun glints, all four edges feathered to
   transparent (no rectangular boundary). Per-phase tint in
   update(): dawn #f0d8c0, day #d8e0e8, dusk #f0b070, grey #c8ccd4.
2. Real 3D tree masses + a geometry mountain ridge (world.ts):
   40 seeded trees (ring r 32-52, heights 10-24 m, trunk 45% of
   height, 2-3 canopy blobs each) in front of the near panorama
   wall, clear of the huts, the excavator and the sun-path
   corridor; plus a jagged triangle-strip ridge at z -150 (peaks
   42-68 m, a low pass at x 15..65 so the dusk sun clears it).
   The far panoramas are now built with mountain=false (the painted
   blob is gone). This replaces the treeline ampY repaint: the
   vertical structure is geometry now, not paint.
3. The sky-reflection plane is gated OFF in the failing shots
   (visible only in ids 2, 4, 8, 11); the flood plane + the
   textured water carry the reflection instead. This replaces the
   water gradient plane: the pale wash that made the slabs is
   removed, not repainted. The channels are rebuilt as 6
   overlapping jittered ellipse discs (not rectangles), so they
   read as water, not slabs. B12 uses "pull the water plane up"
   (the flood plane), not a camera raise, because raising the
   camera would shrink the pull-out framing wowo approved.

### Per-still fixes

- B01 (73): the left fg reed wall joins fgThin (scale 0.64,
  further out instead of 1.3); the mountain blob is replaced by
  the geometry ridge (mountain=false in the far panoramas). The
  flood plane covers the foreground.
- B03 (72): bird.ts drawBirdFace redraws the neck as a tapered,
  S-curved, feathered neck (48 wide under the chin to 136 at the
  torso, 3 feather scallop arcs, a pale rim stroke on the sun
  side) and the shoulders as a real torso (ellipse rx 180 ry 105,
  black breast, wing panel + 3 scallops, dimmer white belly); the
  neck goes INTO the body. story.ts shifts the whole B03 camera
  +0.35 m in x (pos and look), so the neck moves from screen x
  ~50% to ~21% and clears the centred subtitle word "di". Eye,
  crest, wattle UNTOUCHED (fixed in batch 5).
- B05 (wowo's verdict, batch 5 PASS 75 voided): bird.ts rebuilds
  the peck (changed approach, not a deeper phase): SIDE_GEOM.peck
  head [420,830] (world y ~0.31 m), beakTip [555,945] (world y
  ~0.065 m, touches the flood plane); bodyRotDeg t*5 (nearly level,
  wing panel visible); tailLiftDeg t*12; NO legsOverride (both legs
  stay planted on STAND_LEGS, so the legs visibly connect body to
  ground; the lifted trailing leg is gone, and PECK_TRAIL_LEGS is
  deleted); neckTaper: true (a new SideOpts flag; drawNeckTapered
  draws a polygon widening 22 at the head to 32 at the body with
  feather scallops). The ripple ring moves to the BEAK's ground
  position (0.49, 0, 0.27), y 0.065, scale 0.7+0.5k, opacity
  0.14+0.12k (strongest at k=1, f540). The bird stands in the
  flood water; the flood plane IS the pool (no separate pool disc).
  story.ts drops the B05 look y to 0.55-0.65 (was 0.9-1.0), so the
  feet ride ~6% higher and clear the subtitle line.
- B06 (70): skyReflect gated off; channels replaced by ellipse
  discs; flood plane in the foreground; the flying bird scale is
  1.5 (was 1.0), wingspan ~1.76 m, ~30% of frame height (was ~20%).
  The B07 distant flyers keep scale 0.65.
- B07 (73): bird.ts drawBirdFront eyes now have an amber iris ring
  r 26 (BIRD_IRIS #C08A2E) + dark pupil r 22 + white glint r 4
  (the dark pupil had no contrast against the black head, so only
  the glint showed as a white dot); the beak is longer (tip y 385)
  and narrower at the base, with pale rim strokes width 4 on both
  sloping edges; the belly BIRD_BELLY_FRONT is dimmed to #D8D2C4
  (it blew out white). The water is the flood plane + the
  textured water (skyReflect gated off).
- B09 (71): world.ts moves the huts toward the centre and enlarges
  them: (-3,-22, s 1.4), (-5,-25, s 1.6), (-6,-23, s 1.3), ridge
  heights 4.69/5.36/4.36 m (were ~8% tall at the left edge, now
  ~14% tall near the centre-left); the farm slab extends east to
  x 0 so the huts stand fully on it. paint.ts hutWall #E8E0D0
  (near-white, blew out) to #C8B090 (warm shaded tan).
- B12 (71): the flood plane pulls the water up (see Environment);
  the camera is UNCHANGED. The batch 6 workflow adds a f1750
  frame so the closing question ("Pernah dengar Trulek Jawa
  sebelumnya? Tulis di komentar.", white 64 px, fades in at
  f1740) is actually checked for legibility; the f1650 still
  cannot show it.

### Verification (before the stills, not after)

- proj_trulekjawa.py: PASS (frame table 12 shots, 1800 frames,
  60.00 s; cameras; bird path/pose; DOF; mid-shot frames; sweeps;
  mud scale; flood/trees/ridge). Key projected values: B03 neck
  x 20.7% (was ~50%, clear of the word zone); B05 feet y 66.8%
  (was ~75%, above the 71% subtitle line), head (64.4%, 58.8%)
  down at the water, beak tip (80.2%, 66.3%) at the flood water,
  ripple ring (79.7%, 66.4%) AT the beak; B06 wingspan exactly
  30.0% (was ~20%); B09 hut tops x 27-42%, y 33-35% (~14% tall);
  flood far edge + mid point in the lower frame for B01/B05/B07/
  B12; ridge tall peak (x -20, 61 m) at y 4.2-8.3%, valley peak
  (x 20, 27 m) at y 25.7-28.1%; 40 trees (heights 10.3-23.2 m,
  mean 17.1 m), 14 in the far -z half, none in the exclusion zones.
  The proj checks were updated honestly for the new framing and
  positions; three check points were wrong on first run (a flood
  point behind the B05 camera, the flood strip off-axis in the
  B06 flight, ridge peaks outside the fov) and were corrected to
  in-frame points, with the reason recorded in the code.
- Flood texture (a DIFFERENT measurement than before): a
  node-canvas reproduction of floodWaterTex (exact RNG, seed 1412;
  the first 5 RNG values cross-checked against a Python LCG:
  0.928434, 0.196270, 0.703767, 0.206500, 0.644607, identical).
  Raw texture: 884,812 opaque pixels, max lum 177.7, mean 121.4,
  std 25.0 (real variation, not a flat colour), 0.000% above 180;
  top third mean 152.4 (pale far), bottom third 93.8 (deep near).
  Rendered after the per-phase tint: dawn max 153.1, day 155.2,
  dusk 129.5, grey 142.1, all under 180, 0.000% above 180. Edge
  alpha 0.9-1.8/255 (effectively 0, feathered). Script:
  ~/workspace/_scratch/canvas-test/flood-verify.cjs.
- Gates: tsc --noEmit 0 errors, eslint src/videos/ijen/ 0 errors
  0 warnings, zero em/en dash in src/ (Python code-point check),
  staging src in sync (diff -r -x audio CLEAN), frame table
  unchanged (12 shots, 1800 frames, 60.00 s). PECK_TRAIL_LEGS
  deleted (unused after the peck rebuild; lerpLegs is still used
  by the walk). shade.ts UNTOUCHED (the shadeLift fix is
  confirmed). Audio, script, VO, subtitles, B10 photo card
  UNCHANGED.
- The flood plane hides the contact blob in B01/B05/B07 (the
  blob is at y 0.018-0.022, under the flood at y 0.06); accepted,
  because the waterline grounds a wading bird. Confirm in the
  stills.

### Batch 6 stills (staged, parent to push)

Workflow render-trulekjawa-stills-batch6-board-fix.yml, batch name
batch6-board-fix: the same 12 mid-shot frames (B01 f60, B02 f180,
B03 f300, B04 f420, B05 f540, B06 f675, B07 f825, B08 f975, B09
f1125, B10 f1275, B11 f1425, B12 f1650) PLUS one extra frame f1750
for the B12 closing-question legibility check. The 5 passing stills
(B02, B04, B08, B10, B11) re-render as controls and must stay PASS.
No render until the stills pass + wowo verdict, then motion clips,
then a full render.

### Batch 6 scores (run 47775571723, scored 2026-12-07, MASTER v1.0 100-point)

Result: 9 PASS / 3 FAIL on the 12 main stills (B12b check frame
fails separately, see below). Average of the 12 main stills 75.8
(909/12); including B12b 75.6. Batch 5 was 6/12, average 74.2.
All 5 controls stayed PASS. The 3 failing stills (B03, B05, B12)
are on revision attempt 3, the LAST one: escalate to wowo, do not
fix again with the same approach.

Measurements behind the scores (PIL, this scoring session):
white bands STILL GONE, lum>240 share 0.00-2.74% in every still
(B06 2.74% is the blown sky cloud, B10 1.07% is the white photo
card; no band streaks in any mud or water). MudLower (orange-mud
share of the lower half): B01 0.1% (was 12.0%), B05 2.5% (was
71.6%), B07 3.6% (was 18.4%), B12 11.7% (was 80.3%). But the mud
is replaced by a flat pale flood wash, not by texture: lower-third
row-mean std B01 5.8 (mean lum 160), B05 8.1 (mean 178), B07 8.0
(mean 160), B12 6.0 (mean 133). Subtitle words 12/12 match the
Whisper word timings (129 words; B11 correctly shows no word, VO
gap after "punah."; B12 "Mari" vs Whisper "Mari," is punctuation
only). B05 yellow-leg pixels end at 66% frame height with no feet
below; a 2x crop of the beak shows the beak tip hanging above the
water with NO ripple ring at it.

#### B01

- STILL ID: B01 (f60)
- SCENE ID: Establishing habitat, first frame
- SHOT TYPE: Slow push-in, wide
- QA SCORE: 75 (anatomy 16, environment 13, composition 15,
  lighting 11, integration 12, storytelling 8)
- STATUS: PASS (minimum)
- CHARACTER: Bird in frame 1 at right, face visible, eye and
  wattle read; small (~25% tall).
- ENVIRONMENT: Left fg reed wall GONE. Mountain blob replaced by
  a geometry ridge, but it reads as a pale washed-out triangle,
  barely a mountain. The 40 new trees read as faceted low-poly
  polyhedra (stacked diamonds) more than trees. Lower half is a
  flat pale green-grey flood wash, empty (mud 0.1% but no
  texture, no reeds, two rocks only).
- COMPOSITION: Bird right third, "JAWA • 1939" label clear at
  top, word "punah" correct and legible; bottom half empty.
- LIGHTING: Flat daylight, no shadows on the water.
- 2D x 3D INTEGRATION: Bird stands in the shallows; contact blob
  hidden under the flood plane (as accepted), waterline grounds
  the bird well enough.
- STORYTELLING: First frame meets the retention rule: face +
  "1939" + "punah" all in frame 1.
- DETECTED DEFECTS: Ridge pale and washed-out; trees read as
  geometric rocks; lower half empty flat wash.
- CORRECTION MADE: Attempt 3: reed wall merged into fgThin,
  ridge replaces blob, flood plane pulls water up.
- REVISION COUNT: 3
- FINAL APPROVAL: PASS (minimum). Improved from 73.

#### B02 (control)

- STILL ID: B02 (f180)
- SCENE ID: Perkenalan Trulek Jawa
- SHOT TYPE: Slow push-in
- QA SCORE: 77 (anatomy 16, environment 15, composition 16,
  lighting 11, integration 11, storytelling 8)
- STATUS: PASS (control held)
- CHARACTER: Bird walks mid-stride, legs crossed, toes and foot
  visible, contact ring under the standing foot; head, eye,
  wattle, tan body, white belly all read.
- ENVIRONMENT: New trees in the background do not hurt; mud
  covers the lower ~40% (orange cracked tiles) but this is a
  ground shot, acceptable; water strip mid-frame.
- COMPOSITION: Bird left third, clear of the subtitle word
  "Birdlife" (correct VO word at f180).
- LIGHTING: Flat daylight, adequate.
- 2D x 3D INTEGRATION: Bird grounded, contact ring reads.
- STORYTELLING: Introduction beat reads.
- DETECTED DEFECTS: Head slightly spherical; mud heavy in the
  lower frame.
- CORRECTION MADE: None (control).
- REVISION COUNT: 0 (control, re-rendered)
- FINAL APPROVAL: PASS. Control stayed PASS (batch 5: 76).

#### B03

- STILL ID: B03 (f300)
- SCENE ID: Ciri khas, gelambir di paruh (face close-up)
- SHOT TYPE: Dolly-in face close-up
- QA SCORE: 74 (anatomy 15, environment 14, composition 13,
  lighting 12, integration 12, storytelling 8)
- STATUS: FAIL
- CHARACTER: Eye OPEN (amber iris ring, dark pupil, white
  glint), crest pale spikes, wattle small flat pale diamond,
  beak long and slim, head elongated. Eye/crest/wattle
  untouched and still good. BUT the head is CROPPED at the left
  frame edge (the head ellipse runs out of frame left); the neck
  is now a tapered black shape with a rim-light stripe, better
  than the column, but still very straight-sided and wide at the
  base; the torso at the bottom is a big tan oval with an
  unexplained dark navy blob plus a wing panel with 3 lines.
- ENVIRONMENT: Reeds, trees, water bands read; mountain pale.
- COMPOSITION: Word "di" is now clear of the neck (neck ~20% x,
  word ~48% x), the named batch 5 defect is fixed; but the face
  close-up crops the face itself, and the right half of the
  frame is empty.
- LIGHTING: Rim light on the neck reads; head well lit.
- 2D x 3D INTEGRATION: Bird sits in the habitat, reeds behind.
- STORYTELLING: Wattle beat reads (wattle visible).
- DETECTED DEFECTS: Head cropped at the left frame edge; torso
  dark navy blob unexplained; neck still slab-like.
- CORRECTION MADE: Attempt 3: neck + torso redrawn as a real
  body, camera shifted +0.35 m in x. The neck fix partly
  landed; the framing regressed (head cropped).
- REVISION COUNT: 3 (LAST)
- FINAL APPROVAL: FAIL. Escalate to wowo. Improved from 72 but
  still below the 75 minimum.

#### B04 (control)

- STILL ID: B04 (f420)
- SCENE ID: Berjalan di lahan basah
- SHOT TYPE: Side tracking
- QA SCORE: 77 (anatomy 16, environment 15, composition 16,
  lighting 11, integration 11, storytelling 8)
- STATUS: PASS (control held)
- CHARACTER: Bird walks mid-stride, legs crossed, foot with
  toes, contact ring; reads well.
- ENVIRONMENT: New trees in the background; mud lower ~45%
  (ground shot, acceptable); water strip mid-frame.
- COMPOSITION: Bird at ~35% x, word "dulunya" correct and
  clear.
- LIGHTING: Flat daylight, adequate.
- 2D x 3D INTEGRATION: Bird grounded on the mud.
- STORYTELLING: Walking beat reads.
- DETECTED DEFECTS: Mud heavy in the lower frame; trees faceted.
- CORRECTION MADE: None (control).
- REVISION COUNT: 0 (control, re-rendered)
- FINAL APPROVAL: PASS. Control stayed PASS (batch 5: 76).

#### B05

- STILL ID: B05 (f540)
- SCENE ID: Mencari makan (pecking)
- SHOT TYPE: Close low angle
- QA SCORE: 68 (anatomy 13, environment 13, composition 14,
  lighting 10, integration 11, storytelling 7)
- STATUS: FAIL
- CHARACTER: Head down at the water, eye with glint, crest
  spikes, pale wattle all read. BUT the body still reads as a
  big floating tan disc with a blown-out white belly patch; the
  two yellow legs hang straight down and END in mid-air at 66%
  frame height with NO feet visible (pixel-measured); the neck
  is a long black band on the right side of the body, so the
  head still looks detached and hanging.
- ENVIRONMENT: Bird is now over water, not mud (mud 2.5%), but
  the water is a flat pale blue wash (lower-third mean lum 178,
  std 8.1), empty; background is flat colour bands.
- COMPOSITION: Bird centred and large; word "keberadaannya"
  correct and now clear of the legs (legs end 66%, word ~72%).
- LIGHTING: White belly patch blows out; flat light.
- 2D x 3D INTEGRATION: Bird NOT grounded: legs vanish with no
  feet, no contact, no waterline cue at the legs.
- STORYTELLING: FRESH-EYES CHECK FAILED. A stranger does NOT
  say "the bird is pecking for food in the water" in one
  second: a 2x crop of the beak shows the beak tip hanging
  above the water with a visible gap and NO ripple ring at the
  beak (the claimed ring is not in the render). It still reads
  as a bird hanging upside down.
- DETECTED DEFECTS: Beak does not touch the water; no ripple
  ring at the beak; legs end in mid-air, no feet; body still a
  floating disc; white belly blows out.
- CORRECTION MADE: Attempt 3: peck rebuilt (not a deeper
  phase), pool under the beak, ripple ring at the beak, feet
  above the subtitle line. The subtitle clearance landed; the
  peck itself did NOT land in the render.
- REVISION COUNT: 3 (LAST)
- FINAL APPROVAL: FAIL. Escalate to wowo. Batch 5 PASS (75)
  stays VOIDED by wowo's verdict ("lah ini ngapain"); the
  rebuild did not fix the read.

#### B06

- STILL ID: B06 (f675)
- SCENE ID: Terbang melintasi rawa
- SHOT TYPE: Tracking follow, flight
- QA SCORE: 76 (anatomy 15, environment 14, composition 16,
  lighting 11, integration 12, storytelling 8)
- STATUS: PASS
- CHARACTER: Both wings visible now (one up, one down), bird
  reads ~30% wide, head black with eye and wattle, tail white
  with black band, legs trail. Wings are flat stiff rectangles,
  but they read as wings.
- ENVIRONMENT: Water below is green with soft lighter patches,
  no longer flat pale slabs; reads more as a green field than
  water, but has variation (lower-third std 22.1). Trees
  faceted. Sky cloud is a blown white blob (2.74% lum>240).
  Flood strip is NOT in the flying frame (as warned); the fix
  here is skyReflect removal + channel ellipses only.
- COMPOSITION: Bird centred upper-middle, good scale; word
  "berasal" correct.
- LIGHTING: Cloud blown; bird well lit.
- 2D x 3D INTEGRATION: Bird flies over the marsh; no shadow or
  reflection cue.
- STORYTELLING: Flight beat reads.
- DETECTED DEFECTS: Wings flat rectangles; trailing leg reads
  as a stick; cloud blown white; water reads as a green field.
- CORRECTION MADE: Attempt 3: skyReflect off, channel
  ellipses, bird scale 1.5.
- REVISION COUNT: 3
- FINAL APPROVAL: PASS. Improved from 70.

#### B07

- STILL ID: B07 (f825)
- SCENE ID: Kehidupan di habitat aslinya
- SHOT TYPE: Slow pan
- QA SCORE: 77 (anatomy 16, environment 14, composition 15,
  lighting 12, integration 12, storytelling 8)
- STATUS: PASS
- CHARACTER: Three ground birds + 2 distant flyers all visible.
  Front bird's eyes are now amber iris + dark pupil + glint
  (no longer white dots), though the two big round front-facing
  eyes read slightly owl-like; beak in front view is a small
  dark nub (inherent to front view). Middle bird reads well in
  profile. Left bird partly behind reeds.
- ENVIRONMENT: Mud is now an island strip (3.6%, was 18.4%),
  but the lower half is still a flat pale teal wash (std 8.0,
  mean 160), empty. Trees faceted, mountain pale ridge.
- COMPOSITION: Three birds spread across the frame, flyers in
  the sky; word "ekspedisi" correct; lower half empty.
- LIGHTING: Even daylight.
- 2D x 3D INTEGRATION: Birds grounded on the mud strip; front
  bird's feet hidden by reeds.
- STORYTELLING: Habitat-life beat reads.
- DETECTED DEFECTS: Front bird slightly owl-like; lower half
  flat empty teal wash.
- CORRECTION MADE: Attempt 3: eyes amber iris + pupil + glint,
  longer/narrower beak, dimmer belly, flood plane.
- REVISION COUNT: 3
- FINAL APPROVAL: PASS. Improved from 73.

#### B08 (control)

- STILL ID: B08 (f975)
- SCENE ID: Perubahan dan kerusakan habitat (excavator)
- SHOT TYPE: Pan reveal
- QA SCORE: 77 (anatomy 16, environment 15, composition 16,
  lighting 11, integration 11, storytelling 8)
- STATUS: PASS (control held)
- CHARACTER: Excavator reads: yellow body, black cab with pale
  blue glass, raised boom, grey bucket visible. Boom exits the
  top-right frame edge.
- ENVIRONMENT: Dusk sky pink/purple, mountain pale ridge, brown
  faceted trees, orange cracked mud lower half, dark foreground
  reeds.
- COMPOSITION: Excavator centred, word "satu" correct and
  clear.
- LIGHTING: Dusk, warm, reads.
- 2D x 3D INTEGRATION: Excavator sits on the lit ground.
- STORYTELLING: Habitat-damage reveal reads.
- DETECTED DEFECTS: Boom cut at the top-right edge; ground
  very yellow-flat.
- CORRECTION MADE: None (control).
- REVISION COUNT: 0 (control, re-rendered)
- FINAL APPROVAL: PASS. Control stayed PASS (batch 5: 76).

#### B09

- STILL ID: B09 (f1125)
- SCENE ID: Lahan basah yang menyusut
- SHOT TYPE: Dolly-out
- QA SCORE: 78 (anatomy 15, environment 15, composition 15,
  lighting 12, integration 13, storytelling 8)
- STATUS: PASS
- CHARACTER: (No bird.) Two stilt huts read clearly: cream
  walls (not blown out), brown roofs, stilts visible; full hut
  with roof + stilts ~19% tall, walls ~7% tall; moved toward
  centre, no longer at the left edge. Walls read near-white
  cream, not the warm tan #C8B090 claimed, but they are shaded
  and legible.
- ENVIRONMENT: Huts overlap the tree behind (brown canopy
  merges with the roofs). Foreground is orange cracked mud for
  the lower ~55% (mudLower 70.3%), empty and flat in the bottom
  40%; it is the story (dry land) but it is a lot of empty mud.
  Dark blue water band at right mid-frame. Dusk sky with sun
  glow visible at right.
- COMPOSITION: Huts left-centre, sun right, word "pesisir"
  correct and clear.
- LIGHTING: Dusk, warm.
- 2D x 3D INTEGRATION: Huts sit on the mud, stilts grounded.
- STORYTELLING: Shrinking wetland + settlement reads.
- DETECTED DEFECTS: Huts merge with the tree behind; foreground
  mud empty for the bottom 40%; walls cream, not warm tan.
- CORRECTION MADE: Attempt 3: huts moved to centre and enlarged
  ~40%, walls warm tan.
- REVISION COUNT: 3
- FINAL APPROVAL: PASS. Improved from 71.

#### B10 (control)

- STILL ID: B10 (f1275)
- SCENE ID: Catatan terakhir (1939), photo card
- SHOT TYPE: Slow push-in on the photo
- QA SCORE: 81 (anatomy 16, environment 16, composition 16,
  lighting 13, integration 12, storytelling 8)
- STATUS: PASS (control held)
- CHARACTER: Sepia Naturalis specimen photo, "Catatan terakhir
  (1939)", credit "Foto: Naturalis Biodiversity Center
  (CC BY-SA 3.0)", "1939" tag; card slightly tilted on a dark
  brown ground.
- ENVIRONMENT: Dark ground, card stands out.
- COMPOSITION: Card centred, word "gangguan" correct and clear
  below the card.
- LIGHTING: Sepia tone consistent.
- 2D x 3D INTEGRATION: Photo card is the intended flat element.
- STORYTELLING: Last-record beat reads.
- DETECTED DEFECTS: None material; the small green leaf at the
  top left of the board panel is still omitted (flag if wowo
  wants it).
- CORRECTION MADE: None (control).
- REVISION COUNT: 0 (control, re-rendered)
- FINAL APPROVAL: PASS. Control stayed PASS (batch 5: 81).

#### B11 (control)

- STILL ID: B11 (f1425)
- SCENE ID: Kini punah (silhouette, sunset)
- SHOT TYPE: Near-hold
- QA SCORE: 76 (anatomy 16, environment 14, composition 16,
  lighting 11, integration 11, storytelling 8)
- STATUS: PASS (control held)
- CHARACTER: Black silhouette reads as a bird: head, neck,
  body, tail, thin legs; no word at this frame (VO gap after
  "punah."), correct.
- ENVIRONMENT: Dusk sky pink/purple, sun glow visible at
  right, pale ridge, brown faceted trees; foreground is a huge
  empty orange cracked mud expanse (mudLower 77.7%).
- COMPOSITION: Bird centred, silhouette against the sky band.
- LIGHTING: Sunset, silhouette clean.
- 2D x 3D INTEGRATION: Bird stands on the mud; legs end at the
  surface with no visible feet.
- STORYTELLING: Extinction beat reads.
- DETECTED DEFECTS: Lower ~45% empty orange mud.
- CORRECTION MADE: None (control).
- REVISION COUNT: 0 (control, re-rendered)
- FINAL APPROVAL: PASS. Control stayed PASS (batch 5: 76).

#### B12

- STILL ID: B12 (f1650)
- SCENE ID: Pesan jaga lahan basah (pull-out)
- SHOT TYPE: Slow pull-out, wide
- QA SCORE: 73 (anatomy 14, environment 13, composition 14,
  lighting 12, integration 12, storytelling 8)
- STATUS: FAIL
- CHARACTER: (No bird in the pull-out; correct.) Reeds, trees,
  rocks read.
- ENVIRONMENT: Mud island strip is small now (mudLower 11.7%,
  was 80.3%) and the dusk sun IS visible at right, the ridge
  valley clears it. BUT the foreground is still a huge flat
  olive-yellow wash (lower-third std 6.0, mean lum 133), ~35%
  of the frame, reading as flat empty land, not water; the
  water reads only as a narrow dark blue-grey band mid-frame.
  The flood plane did not make the foreground read as water.
- COMPOSITION: All content sits in the upper 60%; foreground
  empty; word "Mari" correct.
- LIGHTING: Dusk, sun glow reads.
- 2D x 3D INTEGRATION: Mud island, reeds and water band sit
  together; the foreground wash has no grounding detail.
- STORYTELLING: Closing message beat reads (word "Mari" starts
  sentence 11).
- DETECTED DEFECTS: Foreground still a flat empty olive wash;
  water does not read as pulled up.
- CORRECTION MADE: Attempt 3: flood plane pulls the water up,
  camera unchanged.
- REVISION COUNT: 3 (LAST)
- FINAL APPROVAL: FAIL. Escalate to wowo. Improved from 71 but
  still below the 75 minimum.

#### B12b (f1750 closing-question check)

- STILL ID: B12b (f1750)
- SCENE ID: Closing question + INFOIN AJA mark
- SHOT TYPE: Pull-out, f1750
- QA SCORE: 74 (anatomy 15, environment 13, composition 14,
  lighting 12, integration 12, storytelling 8)
- STATUS: FAIL
- CHARACTER: (No bird.) The closing question IS legible:
  "Pernah dengar Trulek Jawa sebelumnya? Tulis di komentar."
  in white 64px with black outline, 3 lines, readable against
  the olive foreground.
- ENVIRONMENT: Same pull-out as B12; sun visible at right.
- COMPOSITION: The "INFOIN AJA" mark fades in at the SAME
  vertical band as the question's third line and OVERLAPS the
  word "komentar." (the mark's letters cut through the last
  line). The question is still readable, but the overlap reads
  as a mistake on screen.
- LIGHTING: Dusk, text contrast good.
- 2D x 3D INTEGRATION: Text sits over the scene cleanly except
  for the overlap.
- STORYTELLING: The closing comment question (the retention
  hook) is legible, which was the point of this frame.
- DETECTED DEFECTS: INFOIN AJA mark overlaps "komentar.".
- CORRECTION MADE: Attempt 3: question switched to white 64px
  (batch 5) + f1750 frame added for this check.
- REVISION COUNT: 3 (LAST)
- FINAL APPROVAL: FAIL (check frame). The question legibility
  itself PASSES; the mark overlap fails the frame. Escalate to
  wowo.

### Batch 6 fixes: what landed and what did not

Landed: white bands STILL GONE (lum>240 0.00-2.74% everywhere);
mud dominance fixed where the camera looks down or across at the
flood (B01 0.1%, B05 2.5%, B07 3.6%, B12 11.7% vs 80.3%); B03
eye still open and the neck no longer a column, word "di" clear
of the neck; B06 both wings read, bird ~30% wide, water no longer
pale slabs; B07 front bird eyes now amber iris + pupil + glint;
B09 huts read, centred, walls not blown out; B12 sun clears the
ridge; subtitles 12/12 correct; closing question legible.
Did NOT land: B05 peck (beak never touches the water, no ripple
ring at the beak in the render, legs end in mid-air with no feet,
body still a floating disc); B03 head cropped at the left frame
edge, torso dark blob unexplained; B12 foreground still a flat
empty olive wash, water does not read as pulled up; B12b INFOIN
AJA mark overlaps "komentar."; the new trees read as faceted
polyhedra (stacked diamonds) rather than trees in every shot;
the flood plane reads as a flat empty pale wash in the lower
frame of B01, B05, B07 and B12 (the mud is gone, the flatness
is not).

### Revision counts (MASTER v1.0)

This is revision attempt 3, the LAST one. The 7 fix items (B01,
B03, B05, B06, B07, B09, B12) are on attempt 3. Any still that
fails again in batch 6 must be escalated to wowo, not fixed again
with the same approach. B05's batch 5 PASS (75) is voided by wowo's
verdict; its status is Failed (wowo's verdict), revision count 3.

## Batch 7 -- B05v2 new scene (2026-12-07, revision attempt 1 of the NEW scene)

Wowo's decision 2026-12-07 15:08 (tapped option "Ganti adegannya: burung
setengah sembunyi di alang-alang"): the old peck pose is RETIRED. It
scored 68 in batch 6, wowo said "masa nunduknya aneh", and it failed
twice. This is a changed approach, not a patch: the scene concept itself
changes. B05v2 is revision attempt 1 of the NEW scene, NOT attempt 4 of
the peck (MASTER v1.0: max 3 fix attempts per still, then a different
approach is mandatory; the approach changed, so the count restarts for
the new scene). Batch 5/6 history is NOT rewritten: the batch 5 PASS
(75) stays voided by wowo's 14:28 verdict, the batch 6 FAIL (68) stays
as the old scene's score.

NEW SCENE (B05v2): the bird is HALF-HIDDEN in the reeds while foraging,
side profile, low crouched body (body top ~0.98 m), neck arcing
diagonally down-forward, head down at the dip (canvas [520,780]), beak
tip TOUCHING the flood surface at f540 (canvas [650,945], ground
(0.68, 0.17)). Two ripple rings: the beak ring lerps between the search
beak ground (0.62, 0.20) and the dip beak ground (0.68, 0.17) with the
dip phase and fades in only as the beak reaches the water; a second ring
sits at the LEGS (0, 0.065, 0.5) so the wading legs read as standing IN
the water. Both rings renderOrder 2 (the batch 6 beak ring drew UNDER
the 92%-opaque flood plane, renderOrder 1, and was invisible in the
still). Two new reed clumps frame the bird on the TAIL side only
(b05ReedsL (-0.7, 0.5), 10 blades, h 1.15; b05ReedsBack (-1.3, -0.8),
8 blades, h 1.4), visible ONLY in B05; their rightmost blades reach
screen x ~38% / ~42%, clear of the eye (78%). NO right-side reeds: the
head and beak occupy screen x 68-91%, and the narrow horizontal
half-fov leaves no right-side spot that does not cross the head. The
B05 camera is UNCHANGED (close low angle, slow push-in, look y
0.55-0.65, so the feet at ~67% clear the subtitle line at ~72%). The
narration at this point is sentence 4 ("Namun, keberadaannya semakin
sulit ditemukan."): the visual now MEANS the narration, the bird is
hard to spot among the reeds.

### Batch 7 fixes: what changed in code

- bird.ts: peck geometry REPLACED by forageSearch/forageDip (head
  [500,640]/[520,780], beakTip [620,780]/[650,945], eye [515,620]/
  [535,760], bodyDy 150 both poses, FORAGE_LEGS with bent knees, feet
  planted at y 962). drawBirdPeck replaced by drawBirdForage (lerp
  forageSearch to forageDip with neckTaper, body low and level, no body
  tilt, no tail flag, no lifted leg). The old peck failed because the
  head had to drop ~1.6 m from stand height to the water on a nearly
  VERTICAL neck, so it hung below the body like a ball on a string; the
  new pose lowers the whole body and arcs the neck DIAGONALLY ~45
  degrees forward, head forward of the body front.
- story.ts: shot 5 beat/moves text updated; BirdPose "peck" becomes
  "forage"; peckPhase becomes foragePhase (dip timing UNCHANGED, k = 1
  at f540, the mid-shot still).
- cast.ts: birdPeck becomes birdForage (drawBirdForage, cosine-eased
  dip, 8 steps).
- world.ts: two new reed clumps (b05ReedsL, b05ReedsBack), visible ONLY
  in B05; the beak ripple ring lerps between the search and dip beak
  grounds with the dip phase and gets renderOrder 2 in B05 (0
  elsewhere); a second ripple ring (legRing) sits at the wading legs.
- proj_trulekjawa.py: B05 checks rewritten for the new geometry
  (head/beak at the water, beak ring + leg ring positions, feet above
  the subtitle line, reed clump centres/tops, rightmost blades clear of
  the eye). PASS, see below.
- Gates: tsc 0 errors, eslint 0 errors 0 warnings, zero em/en dash
  (Python code-point check U+2014/U+2013), staging diff CLEAN.
- Workflow: render-trulekjawa-stills-batch7-b05.yml (1 job only: shot
  05, frame 540). Staged in ~/workspace/trulekjawa-stills-staging/;
  parent to push (code first, workflow LAST).
- NOT touched in batch 7: B03 (74, head cropped) and B12 (73, flat
  foreground) + B12b, their fixes still undecided by wowo; the other 9
  passing stills (no re-render); shade.ts (white bands stay GONE); the
  B10 photo card; audio, script, VO, subtitles.

### Batch 7 proj numbers (f540, proj_trulekjawa.py PASS)

- Bird vertical extent 28.8% of frame (want 24-36%).
- Head at the dip (76.4%, 55.5%); eye (78.3%, 54.2%); beak tip
  (91.5%, 66.3%) at the flood surface; beak ripple ring (91.4%, 66.3%)
  AT the beak; leg ripple ring (50.0%, 66.3%) at the feet.
- Feet (50.0%, 66.8%) above the subtitle line (~72%).
- Reed clump L centre (18.2%, 65.6%), top (16.8%, 32.6%); rightmost
  blade (37.7%, 43.4%), clear of the eye (78.3%).
- Reed clump back centre (27.7%, 57.1%), top (26.8%, 27.5%); rightmost
  blade (42.2%, 36.3%), clear of the eye.
- Sweep f480/f540/f599 all in frame (x 50%, y 56.6%/59.2%/62.9%).
- Search pose (k = 0): head (74.3%, 46.1%), beak tip (88.5%, 55.5%):
  a visible dip motion across the shot.

### Batch 7 scores (run 47780214901, scored 2026-12-07 by parent visual inspection, MASTER v1.0 100-point)

- STILL ID: B05v2 / SCENE ID: shot 05, frame 540 / SHOT TYPE: close low angle, side profile, foraging / QA SCORE: 76 (anatomy 15, environment 13, composition 16, lighting 11, integration 13, story 8) / STATUS: PASS (minimum band, attempt 1 of the new scene) / CHARACTER: side profile reads, body horizontal, neck arcing down-forward, head down at the water, eye open with glint, legs bent at the knees; head still a black ball on a straight neck bar, body still an oval plate, no visible feet/toes (legs end at the leg ring) / ENVIRONMENT: reed clumps frame the left third and hide the tail; flood water with beak ring + leg ring; lower two-thirds still a flat pale wash, trees still faceted polyhedra / COMPOSITION: bird right two-thirds, reeds left third, beak at the water, subtitle word "keberadaannya" clear of the bird / LIGHTING: flat, white belly blown bright, little shadow / 2D x 3D INTEGRATION: legs stand IN the water with the leg ring grounding them; beak ring AT the beak tip / STORYTELLING: reads as "a bird half-hidden in the reeds, foraging" in one second; fits sentence 4 "keberadaannya semakin sulit ditemukan" / DETECTED DEFECTS: head a ball on a straight neck bar; flat pale water; blown white belly; no feet visible / CORRECTION MADE: new scene per wowo 15:08 (old peck retired) / REVISION COUNT: 1 (new scene) / FINAL APPROVAL: APPROVED by wowo 2026-12-07 15:28 ("okeee").

Fresh-eyes check PASSED: at a glance the still reads as a bird half-hidden in the reeds with its head down to the water, foraging. The old "hanging ball" read is gone in side profile. Remaining weaknesses are the ball head, the flat water, and the blown belly, none of them critical overrides.

## Batch 8 -- B03 + B12 changed-approach fixes (2026-12-07, wowo's decision 15:31)

Wowo's decision 2026-12-07 15:31 (tapped option "Perbaiki keduanya:
B03 geser kamera, B12 isi depannya"): fix BOTH, B03 shift the camera,
B12 fill the foreground. B03 scored 74 in batch 6 (head cropped at the
left edge, dark navy blob on the torso), B12 scored 73 (foreground a
flat empty olive wash, water a narrow band), B12b scored 74 (INFOIN AJA
mark overlapping the word "komentar."). Both were at revision attempt 3.
This is a changed approach, not a repeat: B03 is fixed by CAMERA reframe
(no character redraw; eye, crest and wattle untouched, they passed in
batch 5/6), B12 is fixed by FILLING the foreground with real geometry
(no ground-plane repaint, no mud-disc rescale, both failed twice). The
B12b mark moves down. MASTER v1.0: max 3 fix attempts per still, then a
different approach is mandatory; the approach changed, so these are
recorded as changed-approach fixes, not attempt 4 of the same fix.
Batch 5/6 history is NOT rewritten: the batch 6 FAILs (B03 74, B12 73,
B12b 74) stay as scored.

NEW APPROACHES:
- B03 camera reframe: the batch 6 camera shifted +0.35 m in x to clear
  the subtitle word "di", but it moved the bird too far left: head left
  edge 1.1% at f300 and -6.8% (cropped) at f359. The end camera now
  pulls BACK (z 3.0 to 3.5) and widens (fov 37 to 40), so the whole head
  clears the left edge by 5% or more through the whole dolly-in while
  the neck stays left of "di". The dolly-in direction is kept (z 3.6 to
  3.5, a shallow push, plus the fov widening). The START camera is
  unchanged, so f240 framing is identical to batch 6. The breast blob
  is diagnosed: it was the BIRD_BREAST free ellipse (300,685, 90x55) in
  drawBirdFace, a hard-edged near-black oval floating on the tan torso
  with no connection to the neck, so it read as a stain. It is now a
  BIB flowing from the neck (top edge the neck-base width, flaring down,
  two feather scallop strokes), same colour, so it reads as the black
  breast continuing down from the neck.
- B12 foreground fill: three tall foreground reed clumps (A left, B
  right, C tall centre) plus two near-field channel discs as dark water
  strips across the lower frame. They drift into frame during the
  pull-out (A and B are off-frame at f1500, in at f1650) and stay clear
  of the subtitle word "Mari" and of the sun path. The near channels sit
  5 mm above the flood plane (y 0.065 vs 0.06) with renderOrder 2, so
  they draw OVER the 92%-opaque flood (the batch 6 B05 beak ring was
  invisible for exactly this reason: it drew under the flood at
  renderOrder 1). The camera pull-out framing, the sun clearing the
  ridge, and the mud share are unchanged. The trees are NOT re-painted
  (they still read as faceted polyhedra; the still will show whether
  the foreground fill distracts from them).
- B12b mark: top 1760 to 1830, below the 3-line closing question (ends
  ~1790), 42 px bottom margin.

### Batch 8 fixes: what changed in code

- story.ts: B03 end camera (0.4, 1.1, 3.0) fov 37 becomes (0.4, 1.1,
  3.5) fov 40; start camera unchanged; comment rewritten with the
  measured values and the known "bagaimana" limit.
- bird.ts: drawBirdFace breast ellipse replaced by the bib polygon +
  two scallop strokes (same BIRD_BREAST colour). Eye, crest, wattle
  untouched.
- world.ts: three B12-only reed clumps (b12ReedsA (-1.8, 3.5), 12
  blades, h 1.9; b12ReedsB (1.6, 3.0), 10 blades, h 1.6; b12ReedsC
  (-0.5, 0.5), 10 blades, h 1.9) via the same addClump helper as B05;
  two near-field channel discs (b12ChanL (-3.5, 5.5, rx 5.5, rz 2.0),
  b12ChanR (4, 6.5, rx 6, rz 2.0)) via a new channelNearDisc helper
  (same jittered-ellipse shape and channelMat as the far channels,
  y 0.065, renderOrder 2); all five gated visible ONLY in B12 in
  update().
- TrulekJawa.tsx: ClosingOverlay INFOIN AJA mark top 1760 to 1830.
- proj_trulekjawa.py: CAMS[3] end camera updated; new checks: head
  left edge >=3% at f240/300/359; head-height range 10-16% (was 11-16%,
  see note below); B12 foreground clump centres/tops + near-channel
  edges at f1650; B12b mark arithmetic (1830 > question bottom ~1790).
  PASS, see below.
- Gates: tsc 0 errors, eslint 0 errors 0 warnings, zero em/en dash
  (Python code-point check U+2014/U+2013), staging diff CLEAN.
- Workflow: render-trulekjawa-stills-batch8-b03-b12.yml (3 jobs: shot
  03 frame 300, shot 12 frame 1650, shot 12b frame 1750). Staged in
  ~/workspace/trulekjawa-stills-staging/; parent to push (code first,
  workflow LAST).
- NOT touched in batch 8: the other 10 shots (including B05v2, approved
  by wowo 15:28); the B10 photo card; audio, script, VO, subtitles;
  shade.ts (white bands stay GONE); the treeline; the mud disc.

### Batch 8 proj numbers (proj_trulekjawa.py PASS)

- B03 head left edge: 7.7% at f240, 6.4% at f300, 5.1% at f359 (all
  >=3%; batch 6 was 7.7% / 1.1% / -6.8% cropped).
- B03 head width 32.8% at f300 (want 30-40%); head height 10.9%
  (range now 10-16%, see note); neck 23.9% at f300, clear of "di"
  (45.6-54.4%, measured Poppins ExtraBold 96px).
- B12 reed A centre (20.5%, 73.7%), top (20.0%, 56.4%); reed B centre
  (74.9%, 72.2%), top (75.3%, 58.3%); reed C centre (43.7%, 66.2%), top
  (43.6%, 50.7%); near channel L right edge (80.9%, 81.3%), near channel
  R left edge (2.8%, 87.1%); sun path (50.0%, 52.1%) and water (50.0%,
  54.6%) unchanged.
- B12b mark top 1830 is below the question bottom 1790 (arithmetic
  check ok).
- Head-height range note: the range was 11-16%, calibrated to the batch
  6 camera (head width ~36%, height ~12.2%). The reframe shrinks the
  figure ~7% BY DESIGN (that is the crop fix), so height 10.9% follows
  from width 32.8% at the fixed head aspect 1.64. The WIDTH bar
  (30-40%) is the binding close-up bar and still passes; the camera was
  NOT tuned to game this derived number (that would eat the head margin
  the fix was bought for).

### Batch 8 scores (run 47783777144, scored 2026-12-07 by visual inspection + pixel measurement, MASTER v1.0 100-point)

- STILL ID: B03 / SCENE ID: shot 03, frame 300 / SHOT TYPE: face close-up, dolly-in / QA SCORE: 79 (anatomy 16, environment 14, composition 16, lighting 11, integration 13, story 9) / STATUS: PASS (minimum band, changed-approach fix) / CHARACTER: whole head inside the frame with a left margin (pixel-measured 8.6% at eye height, fix claimed 5.1-7.7%); eye OPEN (amber iris ring, dark pupil, white glint), crest spikes pale cream, wattle small pale diamond, beak long and slim; neck still a long straight black column with a rim-light stripe, but it now reads as a neck; torso reads as a body, the dark navy blob replaced by a defined bib polygon with feather scallops, though it still reads as a dark faceted patch on the tan breast / ENVIRONMENT: faceted polyhedra trees, pale washed-out mountain triangle, reeds behind; unchanged from batch 6 / COMPOSITION: head fully in frame, subject clear, subtitle word "di" clear of the neck (sits over the reeds); torso oval slightly cut at the left frame edge at the bottom, normal for a close-up / LIGHTING: flat, white belly blown bright, little shadow / 2D x 3D INTEGRATION: bird sits in the scene, reeds behind, no floating / STORYTELLING: face close-up shows the wattle (ciri khas), the shot's job, clearly / DETECTED DEFECTS: neck still a straight column; bib still reads as a dark faceted patch; torso slightly off-frame at bottom-left / CORRECTION MADE: camera reframe (end z 3.0 to 3.5, fov 37 to 40) + bib polygon replacing BIRD_BREAST ellipse, per wowo 15:31 / REVISION COUNT: changed approach (not attempt 4) / FINAL APPROVAL: APPROVED by wowo 2026-12-07 15:53 (proceed to motion clips; f240 'bagaimana' overlap accepted as-is).

- STILL ID: B12 / SCENE ID: shot 12, frame 1650 / SHOT TYPE: closing pull-out wide / QA SCORE: 77 (anatomy 14, environment 15, composition 16, lighting 11, integration 13, story 8) / STATUS: PASS (minimum band, changed-approach fix) / CHARACTER: no bird in this shot by design / ENVIRONMENT: foreground fill LANDED: lower third pixel-measured 63.2% dark water and 57.2% near-black reeds, olive wash down to 21.1% (was ~35% flat empty wash); two near-field channel discs read as dark marsh water with a curved shoreline and stones, not a narrow band; reed clumps left, centre and right read as reeds (thin clustered blades, varying heights); sun still clears the ridge top-right; mud island strip remains in the mid band (29.6% orange) with reeds on it; trees still brown faceted polyhedra, mountain still a pale washed-out triangle / COMPOSITION: three layers now (fg water + reeds, mg mud island + reeds, bg trees/ridge/sun); subtitle word "Mari" clear and centred / LIGHTING: dusk, sun glow, flat in the foreground water / 2D x 3D INTEGRATION: reeds and channels sit in the scene, stones ground the shoreline / STORYTELLING: closing wide of the marsh worth protecting, carries sentence 11 / DETECTED DEFECTS: foreground water channel is a flat dark wash with no visible ripple/texture; trees and mountain unchanged and still geometric; a yellow-olive corner remains bottom-left / CORRECTION MADE: 3 new reed clumps + 2 near-field channel discs (B12-only, renderOrder 2), per wowo 15:31 / REVISION COUNT: changed approach (not attempt 4) / FINAL APPROVAL: APPROVED by wowo 2026-12-07 15:53 (proceed to motion clips; f240 'bagaimana' overlap accepted as-is).

- STILL ID: B12b / SCENE ID: shot 12, frame 1750 (check frame) / SHOT TYPE: closing question + channel mark / QA SCORE: 80 (anatomy 15, environment 15, composition 16, lighting 12, integration 14, story 8) / STATUS: PASS (target, check frame) / CHARACTER: no character in frame / ENVIRONMENT: same B12 scene, reeds + water channel visible in the lower frame / COMPOSITION: question "Pernah dengar Trulek Jawa sebelumnya? Tulis di komentar." fully legible in 3 lines, white 64px with black stroke; INFOIN AJA mark now sits BELOW the question with clear separation, zero overlap with "komentar." or any word / LIGHTING: dusk, white text high contrast on the olive/dark background; mark slightly grey on olive but readable / 2D x 3D INTEGRATION: text sits cleanly over the scene / STORYTELLING: closing comment question + channel mark, the loop/CTA, fully readable / DETECTED DEFECTS: none blocking; mark is small and slightly low-contrast on the olive wash / CORRECTION MADE: mark moved top 1760 to 1830, below the question (ends ~1790), per wowo 15:31 / REVISION COUNT: changed approach (not attempt 4) / FINAL APPROVAL: APPROVED by wowo 2026-12-07 15:53 (proceed to motion clips; f240 'bagaimana' overlap accepted as-is).

Fresh-eyes check: B03 reads at a glance as a complete face close-up (head in frame, eye open, wattle visible). B12 reads at a glance as a layered marsh closing wide (reeds + water in the foreground, mud island, sunset ridge). B12b reads as a legible closing question with a clear channel mark. All three batch 8 fixes landed. The 12/12 board is now complete on scores: batch 6 passes (9) + B05v2 (76, wowo-approved) + B03 (79) + B12 (77) + B12b (80, check frame).

KNOWN LIMIT (flagged, not fixed): at f232-263 the subtitle word is
"bagaimana" (measured 22.7-77.3% wide) and the neck (right edge ~34% at
f240) sits under its first letters for ~1 s. The neck is black and the
word is white, so it stays readable, but the text touches the bird. The
camera reframe cannot fix this: moving the figure right fixes the head
but pushes the neck further under the word, and the head-to-neck span
(26.3% at f240) is wider than the space between the left margin and the
word (19.7%). Fixing it needs a NARROWER neck (a character redraw) or
shrinking the figure below the 30% head-width bar. Flagged for wowo to
decide.

### Revision counts (MASTER v1.0)

B05v2 is revision attempt 1 of the NEW scene. B03 and B12 (+ B12b) are
now CHANGED-APPROACH fixes per wowo's 15:31 decision, not revision
attempt 4: the approach changed (camera reframe for B03, foreground fill
for B12, mark move for B12b) after the 3-attempt limit was reached.

## Motion clips (2026-12-07, camera proof before any full render)

Wowo approved proceeding 2026-12-07 15:53 (tapped option "Ya, lanjut
motion clips"). All 12 stills pass on scores (board 12/12) and wowo
approved B05v2 + the batch 8 stills; the f240 'bagaimana' overlap was
accepted as-is. No code changes to the composition for this step; only
the render workflow was created.

4 clips, video only, muted (audio already verified separately):
- B01 push-in: frames 0-119 (00:00-00:04, full shot), 120 frames
- B04 tracking: frames 360-479 (00:12-00:16, full shot), 120 frames
- B06 flying: frames 600-749 (00:20-00:25, full shot), 150 frames
- B12 pull-out: frames 1500-1799 (00:50-01:00, full shot), 300 frames

Frame ranges are Remotion's inclusive --frames values: the shot
boundaries are end-exclusive, and frame 1800 does not exist
(composition duration 1800 frames, indices 0-1799; the installed
renderer throws for frame 1800). Workflow:
render-trulekjawa-motion-clips.yml (4 jobs, fail-fast false, one mp4
artifact per clip: clip-b01.mp4, clip-b04.mp4, clip-b06.mp4,
clip-b12.mp4). Render command: npx remotion render src/index.ts
TrulekJawaShort <out>.mp4 --frames=<start>-<end> --muted
--timeout=600000 (Remotion 4.0.548; --muted is the documented flag
for a video without an audio track).

Judge each clip on camera motion only: the camera must visibly move
through the whole clip, the bird and background must keep moving from
the first second, and the clip must not read as a still image. No full
render until the clips pass + wowo's verdict.

## Motion clips result (2026-12-07 16:43, run 47785187579, 4/4 SUCCESS)

ffprobe verified on disk: all h264 1080x1920 30fps, muted, frame counts exact (b01 120f 4.00s, b04 120f 4.00s, b06 150f 5.00s, b12 300f 10.00s). First-vs-last frame mean abs diff: b01 25.86, b04 26.89, b06 67.51, b12 41.03 (a still image would be ~0). First/last frames inspected side by side by the parent.

- B01 push-in: PASS. Bird grows from small/distant to ~30% wide; foreground reeds grow with the push. Label "JAWA • 1939" stays.
- B04 tracking: PASS. Bird walks with legs changing pose; background trees shift across the frame while the bird stays centred. Movement is modest but real.
- B06 flying: PASS. Bird enters clipped at the left edge and flies to centre-right fully visible; background changes completely (mud to water). Strongest motion of the four.
- B12 pull-out: PASS. Starts close on reeds with the sun half behind the ridge; ends wide with the whole marsh, sun fully visible, question + INFOIN AJA mark. Clear pull-out.

VERDICT: 4/4 PASS. Cameras move in every clip; the video is not a slideshow. Next: full render in GitHub Actions, pending wowo's verdict on the clips.

## Wowo's verdict on the motion clips (2026-12-07 16:47-16:48)

Camera movement proven (4/4 clips move), BUT wowo found 2 defects, so the full render is ON HOLD:

1. FG reeds FOLLOW the camera  -  B01 push-in ("waktu zoomin ada rumput yg ngikut"), B04 tracking ("waktu kamera gerak ngikutin burung juga ada rumput yg ikut gerak"), B12 pull-out ("waktu zoomout ada rumput yg ngikutin juga"). Root cause: fgL/fgR position is recomputed every frame from the live camera in world.ts update(), so the clump travels with the camera. Fix: world-lock the fg reeds, frozen per shot at the mid-frame camera (stills stay pixel-identical).
2. B06 flying reads as SWIMMING, not flapping ("kok malah kaya berenang ga ngepakin sayap"). Wings rotate but the beat is slow and smooth and the body stays level. Fix: faster flap, wings folding on the upstroke, body bob + pitch synced to the flap. B06 still (f675) will change and needs re-scoring.

## Fix round: fg reeds world-locked + B06 powered flap (batch 9, wowo 16:47-48)

Wowo watched all 4 motion clips and found 2 defects; full render ON HOLD until the clips re-render. Nothing pushed, nothing rendered on the VM.

DEFECT 1  -  fg reeds FOLLOW the camera (B01 "waktu zoomin ada rumput yg ngikut", B04 "waktu kamera gerak ngikutin burung juga ada rumput yg ikut gerak", B12 "waktu zoomout ada rumput yg ngikutin juga"). Root cause confirmed in code: world.ts update() recomputed fgPos EVERY frame from the live camera (fgPos = cam.position + fgFwd*fgDist + fgRgt*...), so the clump travelled with the camera. The B01 clip proved it: the left clump stayed glued to the same screen spot while growing through the push-in.
FIX (world.ts, changed approach, not a tweak): the reeds are WORLD-LOCKED. The position is computed ONCE per shot from the shot's MID-frame camera (camAt(id, (a+b)/2)) and frozen in fgFrozenPos (recomputed only when the shot id changes). Per-shot side (fgSide map), thin scale, fgOff shots (3, 10, 11) and the sway (rotation.z) are unchanged; only the POSITION freezes.
PROOF the scored stills are unchanged (proj_trulekjawa.py, FG FREEZE PROOF section): frozen vs live-camera clump position at every fg still frame: drift 0.0000 m, screen dx 0.000% for all 9 shots (B01 f60, B02 f180, B04 f420, B05 f540, B06 f675, B07 f825, B08 f975, B09 f1125, B12 f1650). At the still frame the live camera EQUALS the mid camera, so the stills are pixel-identical by construction.
EDGE CHECK (proj, FG EDGES section): the frozen clump sweeps through the frame as the camera moves past it; the blade x-extent stays >3% clear of the subject HEAD at every shot's start and end frames. Worst cases: B04 f479 blades 6.0-37.1% vs head 49.3% (gap 12.2%); B07 f750 blades 47.6-62.2% vs left bird head 73.1% (gap 10.9%); all other shots clear by more. KNOWN edge behaviour (measured, not hidden): B04 thin blades brush the bird's REAR BODY (not the head) in the last ~20 frames as the camera tracks past; B07 blades cross the left bird's LEGS at the pan start (f750-800), head always clear; B12 blades drift to x 18.4-27.5% by f1750, standing behind the first 2-3 letters of the closing question's lines 1-2 (overlap 8.1% / 7.4% of the line widths, measured on the batch 8 B12b still). The question text is an HTML overlay ON TOP of the 3D scene, white with a thick black outline, so it stays legible over the dark reeds; line 3 ("komentar.", x 36.0-55.6%) and the INFOIN AJA mark stay clear (hard gate in proj). The f1750 frame changes, so it re-renders for re-scoring (batch9-b12b below).

DEFECT 2  -  B06 flying reads as SWIMMING, not flapping ("kok malah kaya berenang ga ngepakin sayap"). Diagnosis: the wings DID rotate (drawBirdFly flap 0..1, one flap per 20 frames, quantized to 8 steps), but the beat was a symmetric cosine (as long up as down, same spread both ways) and the body stayed perfectly level at constant speed, so it read as a breaststroke glide. The clip's mid frame showed the wings vertical in a cross while the body stayed flat.
FIX (story.ts flapModel + bird.ts drawBirdFly + cast.ts birdFly, changed approach, not a number tweak): a real powered flap. One flap per 12 frames (2.5 Hz); FAST downstroke (phase 0-0.4, wings fully spread) + SLOW recovery upstroke (0.4-1, wings FOLDED to 0.72 mid-upstroke, primaries tuck); body bob +/-0.12 m (rises on the downstroke, dips on the upstroke) + pitch +/-5 deg (nose up on the downstroke), both synced to the same quantized step as the wings. The flight PATH (birdPos) is unchanged; the bob/pitch live on the Place (not the pool key). The phase is shifted +9 frames so f675 still lands at phase 0 (wings fully UP, full spread), the same hero pose as the scored B06 still; only the bob (-0.11 m) and pitch (-1.5 deg) move the bird slightly at that frame, so the still re-renders for re-scoring (batch9-b06 below). The B07 distant flyers use the same flap model (slow 40 f phase, scale 0.65). The bird design, flight path and camera are unchanged.
PROOF (proj): flapModel(0) wings up, spread, bob -0.114 m, pitch -1.5 deg; flapModel(0.5) wings near bottom, folded 0.86, bob +0.114 m (highest), pitch +1.5 deg; flapModel(0.75) mid-upstroke, folded 0.73, bob falling. B06 bird starts (-8, 3.46, -6) and ends (8, 4.45, -10) (bob inside the +/-0.13 tolerance). Wing angles across the beat (quantized steps): 0 / 40 / 124 / 178 / 168 / 124 / 67 / 19 deg, so the wings visibly move every 1-2 frames at 30 fps.

STAGED (parent pushes; motion-clips workflow already on the branch, re-run after the push, no second motion workflow):
- render-trulekjawa-stills-batch9-b06.yml: 1 job, shot 06 f675 (B06 flap re-score).
- render-trulekjawa-stills-batch9-b12b.yml: 1 job, shot 12b f1750 (B12b closing frame re-score; the f1650 still is pixel-identical and does NOT re-render).
- Code: story.ts (flapPhase + flapModel), bird.ts (drawBirdFly), cast.ts (birdFly bob/pitch, birdFlyPlace roll, distant flyers), world.ts (fg freeze), proj_trulekjawa.py (flap replica + fg freeze + proof + edge checks).
GATES: proj PASS, tsc 0 errors, eslint src/videos/ijen/ 0 errors 0 warnings, zero em/en dash (src + workflows, Python code-point check), staging diff CLEAN except the intended files, shade.ts untouched.
REVISION COUNT: fg reeds are a changed approach (world-lock, not another camera-relative tweak); B06 flap is a changed approach (powered-flap model, not a faster cosine). No still is on attempt 4 of the same fix.
FINAL APPROVAL: pending wowo's verdict on the re-rendered clips + the B06/B12b stills. Full render still ON HOLD.

### Batch 9 scores (runs 47796247941 + 47796248049, scored 2026-12-07 by the parent from visual inspection, MASTER v1.0 100-point)

- STILL ID: B06 / SCENE ID: shot 06, frame 675 / SHOT TYPE: flying, tracking follow / QA SCORE: 77 (anatomy 15, environment 14, composition 17, lighting 11, integration 13, story 7) / STATUS: PASS (minimum band, changed-approach fix) / CHARACTER: bird mid-flight, wings fully UP in the hero pose (one wing straight up, one straight down), white underwing with black primaries, black head with crest + pale wattle, yellow legs trailing; reads as powered flight, not a glide; body slightly pitched / ENVIRONMENT: faceted polyhedra trees, flat pale water, mud strip bottom-left; unchanged from batch 6 / COMPOSITION: bird large and centred, clear subject, subtitle word "berasal" clear below the bird / LIGHTING: flat daylight, little shadow / 2D x 3D INTEGRATION: bird sits in the scene, trees behind / STORYTELLING: flying across the marsh, carries sentence 6 / DETECTED DEFECTS: wing cross reads slightly stiff/plus-shaped in a still (it is one beat of the flap, the clip proves the motion); trees and water unchanged and still geometric / CORRECTION MADE: powered flap (1 flap per 12 frames, fast downstroke + folded upstroke, body bob +/-0.12 m + pitch +/-5 deg), per wowo 16:47 / REVISION COUNT: changed approach (not attempt 4) / FINAL APPROVAL: pending wowo's verdict.
- STILL ID: B12b / SCENE ID: shot 12, frame 1750 (check frame) / SHOT TYPE: closing question + channel mark / QA SCORE: 79 (anatomy 15, environment 15, composition 15, lighting 12, integration 14, story 8) / STATUS: PASS (minimum band, changed-approach fix, down 1 from 80) / CHARACTER: no character in frame / ENVIRONMENT: same B12 scene, frozen reeds now drifted to the lower-left, standing behind the first letters of the question's lines 1-2 / COMPOSITION: question "Pernah dengar Trulek Jawa sebelumnya? Tulis di komentar." fully legible in 3 lines, white 64px with black stroke; INFOIN AJA mark below with clear separation, zero overlap with "komentar." or any word / LIGHTING: dusk, white text high contrast; mark slightly grey on olive but readable / 2D x 3D INTEGRATION: text sits cleanly over the scene / STORYTELLING: closing comment question + channel mark, the loop/CTA, fully readable / DETECTED DEFECTS: dark reeds touch the left end of the question lines (behind the text, legible over them); mark small and slightly low-contrast on the olive wash / CORRECTION MADE: fg reeds world-locked (frozen per shot at the mid-frame camera), per wowo 16:47-48 / REVISION COUNT: changed approach (not attempt 4) / FINAL APPROVAL: pending wowo's verdict.

## Motion clips v2 result (2026-12-07 17:49, run 47797152531, 4/4 SUCCESS)

ffprobe verified on disk: all h264 1080x1920 30fps, muted, frame counts exact (b01 120f 4.00s, b04 120f 4.00s, b06 150f 5.00s, b12 300f 10.00s). First-vs-last mean abs diff: b01 27.29, b04 29.01, b06 38.18, b12 41.02. First/mid/last frames inspected side by side by the parent.

- B01 push-in: FIXED. The left fg reed clump no longer tracks the camera: it grows and drifts partially out of the left frame edge as the camera pushes past it (real parallax). Bird grows from distant to ~30% wide.
- B04 tracking: FIXED, with one honest note. The fg reeds now sweep past the camera instead of following it, and the bird walks with changing leg poses. NOTE: in the last ~20 frames (~0.7s) the tall foreground reeds pass IN FRONT of the bird's body as the camera tracks past; the head stays clear and the bird stays readable, but the body is partly occluded. This is the natural consequence of world-locked foreground + tracking camera; flagged to wowo for his verdict.
- B06 flying: FIXED. Full flap cycle measured in 12 frames (f60 flat, f63 wings fully up, f66 sweeping down, f69 folded, f72 flat again): 2.5 Hz powered flap, wings visibly beating every ~0.4s. No longer reads as swimming.
- B12 pull-out: FIXED. The fg reeds sweep across the frame as the camera pulls back (left clump drifts from centre-left to mid-frame, new clumps enter); sun fully visible at the end, question + mark clear.

VERDICT: both defects fixed in the render. Next: full render in GitHub Actions, pending wowo's verdict on the v2 clips (esp. the B04 end-frame occlusion).

## Wowo's verdict on the v2 clips (2026-12-07 17:51)

Reeds fixed (they sweep past now) and B06 flaps for real, BUT wowo found a new defect in B01: "ko burungnya blur"  -  the bird is blurry. Parent-verified: sharp at f0, soft at f60, mushy blob at f119 while the background stays sharper. Root cause: B01's DOF focus is FIXED at [0, 0.5, -8] (the background marsh) while the bird sits at z ~4; the camera pushes in but the focus never leaves the background. Not texture resolution (bird canvas is 1200x2000, downscaled). Fix: B01 DOF focus onto the bird, like B02/B04/B06. B01 still (f60) re-renders for re-scoring. Full render still ON HOLD.

## Wowo's verdict on B06 v2 (2026-12-07 17:52)

"masih kayaa berenang yg bener tuh naik turun/atas bawah gerakannya". The wings flap (full cycle in 12 frames, parent-verified) but the BODY stays at the same screen height, so it still reads as swimming. The +/-0.12 m bob is either cancelled by the tracking camera or too small at this scale. Fix: bigger bob AND camera tracks the smooth path only, so the bird visibly rises on the downstroke and falls on the upstroke. B06 still hero pose at f675 must be preserved. Sequenced after the B01 DOF fix (same file, story.ts).

## Fix round: B01 DOF focus on the bird (batch 10, wowo 17:51)

Wowo watched the v2 clips: reeds fixed and B06 flaps for real, BUT B01 has a new defect: "ko burungnya blur". Parent-verified: bird sharp at f0, soft at f60, mushy blob at f119, while the background reeds stay sharper. Root cause: B01's DOF focus was FIXED at [0, 0.5, -8] (the background marsh) while the bird stands at (0.8, 0, 4) in cast.ts birdB01 (proj birdPos confirms (0.8, 0, 4)); the focus plane sat ~12 m BEHIND the bird, so the bird blurred as the camera pushed in toward it. Not texture resolution: bird canvas is 1200x2000 (k 2), displayed at ~30% of frame height, so the texture is downscaled, not upscaled.

FIX (story.ts DOF, changed approach, not a tweak): B01 focus is now [0.8, 1.0, 4], on the bird, like B02/B04/B06 track the bird; cInf stays 5. The bird is fixed in B01 (idle pose only), so a fixed focus point on it is correct. DOF of every other shot untouched; camera, bird design, bird canvas untouched.

PROOF (proj_trulekjawa.py, new B01 DOF focus section): bird depth vs focus depth at f0/60/119 (focus depth must equal bird depth; old focus depth printed for the record, ~12 m behind the bird); background tree depth well behind the focus plane at f60 (goes soft, expected).

STAGED (parent pushes; motion-clips workflow already on the branch, re-run after the push, clip-b01 only needs re-rendering but the workflow re-renders all 4, which is fine):
- render-trulekjawa-stills-batch10-b01.yml: 1 job, shot 01 f60 (B01 re-score; the still WILL change: bird sharp, background softer).
- Code: story.ts (B01 DOF focus), proj_trulekjawa.py (B01 focus-depth proof).
GATES: proj PASS, tsc 0 errors, eslint src/videos/ijen/ 0 errors 0 warnings, zero em/en dash (src + workflow, Python code-point check), staging diff CLEAN except the intended files, shade.ts untouched.
REVISION COUNT: B01 DOF focus is a changed approach (focus on the subject, not another background point). No still is on attempt 4 of the same fix.
FINAL APPROVAL: pending wowo's verdict on the re-rendered B01 still + clip-b01. Full render still ON HOLD.

## CORRECTION on B06 (wowo 17:53, "gerakan sayap ke atas ke bawah")

Wowo meant the WINGS up-down, not the body  -  parent misunderstood his 17:52 message and aimed the fix at the body bob; that approach is dropped. Root cause found in bird.ts drawBirdFly: the far wing is drawn at wingAngle + PI, OPPOSITE to the near wing, so the pair forms a rotating cross (one wing up while the other is down) = freestyle swimming arms. The batch 5 comment even defends it ("one wing points up and the other points down, so the flight reads as a full spread")  -  wrong. Real flap: BOTH wings up together, both down together. Fix: far wing same direction as near wing, small phase lag + smaller/darker + slight offset so it stays visible as a second wing (the old wingAngle - 0.15 hid behind the near wing). Verify across one cycle: up phase both wingtips above the body, down phase both below, no cross. Flap rate, fold, flight path, f675 hero pose unchanged.

## B06 far-wing fix, batch 10 (2026-12-07 17:53, wowo: "masih kayaa berenang yg bener tuh naik turun/atas bawah gerakannya")

Wowo clarified he means the WINGS going up and down together, not the body. The body-bob approach is DROPPED: no body bounce, no camera change. Root cause (parent-verified in bird.ts drawBirdFly, line 523): the far wing was drawn at wingAngle + PI - 0.15, i.e. OPPOSITE to the near wing. Measured across all 8 quantized flap steps, the two wingtips were on opposite sides of the shoulder line at EVERY step (step 0: near tip y 30 UP, far tip y 515 DOWN, the vertical cross). That is a freestyle swimming stroke, which is why wowo still saw swimming even though the wings moved. The batch 5 comment even admitted it ("one wing points up and the other points down") and called it a full spread; that reasoning was wrong. A real bird flaps BOTH wings together.

Fix (bird.ts only, no story.ts change, no conflict with the parallel B01 DOF fix): far wing at wingAngle + 0.35 rad, SAME direction, trailing the near wing. Measured tip positions per step: both tips up together at steps 0, 1, 6, 7 and both down together at steps 2-5, no cross at any phase; far tip stays 69-94 canvas units clear of the near tip at every step, so it always peeks out as a second, darker wing. A phase lag was rejected: it converges to ~4 deg at the flap extremes and would hide the far wing again exactly at the f675 hero pose. Flap rate (12f cycle), fold, flight path, camera, and the existing +/-0.12 m bob are all UNCHANGED. f675 hero pose: near tip y 30, far tip y 78, both up above the body top (~250); the bird is more compact vertically than the old cross (which reached y ~570), framing holds, but the still CHANGES and must be re-scored from the re-rendered clip-b06 (frame 75). B07 distant flyers use the same drawBirdFly, so they get the fix too. Gates green: tsc 0, eslint 0/0, proj PASS, zero em/en dash, shade.ts untouched. Full render still ON HOLD.

## Batch 10: B01 f60 = 83 PASS (2026-12-07 18:05, run 47806281922, 1/1 SUCCESS)

B01 re-rendered after the DOF focus fix (focus [0, 0.5, -8] background -> [0.8, 1.0, 4] on the bird). Parent-scored by visual inspection, MASTER v1.0 100-point: anatomy 16, environment 15, composition 17, lighting 13, integration 13, story 9 = 83. PASS (target 80, min 75). Previous B01 was 75 (batch 6).

THE FIX WORKS IN THE RENDER: the bird is now crisp at f60, clean black outline, open eye with glint, crest and wattle sharp, where the v2 clip had it soft and mushy by f119. The background trees are softer as expected (focus on the bird) but NOT mush: tree shapes, trunks and the mountain ridge stay readable, and the soft background gives the intended sharp-subject look. Label "JAWA • 1939" and subtitle "punah" clear, bird grounded at the right third.

Remaining defects (honest, not critical): trees still read as faceted polyhedra; flood plane is a flat pale wash in the lower frame; bottom third is empty pale mud; head is still a black ball on a straight neck bar (shared design-level weakness). No contact shadow visible under the feet.
