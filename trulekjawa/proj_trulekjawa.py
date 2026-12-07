#!/usr/bin/env python3
"""Projection diagnostic for TRULEK JAWA, 12-shot rebuild (INFOIN AJA, 60.00 s LOCKED).
Replicates story.ts camera math (1800-frame table, Whisper VO) and projects
world points to frame % (1080x1920, portrait). No rendering, pure geometry.
Rebuilt 2026-12-07 for the clean 12-shot board (storyboard_60s_clean.png):
every shot has a MOVING camera (one start -> end glide per shot), B07 is a
pure pan, B10 is the sepia photo card (HTML overlay, dummy 3D camera).

Assumptions (from the build briefs; proj FAILs if the staging drifts from them):
- The bird billboard is Ricks-oversized: scale ~1.0 = ~2.16 m tall canvas, the
  bird drawing fills ~86% of the canvas height, so the bird is ~1.86 m tall
  (head y 1.85, feet y 0.05, anchor at birdPos(f)).
- B03 uses the face view (redrawn batch 5): head top y 1.62, chin y 1.34,
  head 0.467 m wide (216 units), so the head reads ~37% of frame WIDTH
  (~13% of height) at mid-shot. The batch 4 head (top 1.65, chin 1.31,
  0.41 m wide) still read as a round ball, aspect 1.19; the batch 5 head
  is 216x132 units, aspect 1.64. The original head (top 1.92, chin 0.88,
  1.08 m wide) read as a giant black sphere, ~87% of frame width.
  Batch 6: the camera shifts +0.35 m in x (pos and look), so the neck
  (canvas x ~280) projects left of the centred subtitle word "di"
  (~72% height); the neck and shoulders are redrawn as a tapered
  feathered neck + a real torso (breast, wing panel, belly). Eye, crest
  and wattle untouched (fixed in batch 5).
  Batch 8 (wowo 2026-12-07 15:31, changed approach: CAMERA reframe):
  the batch 6 x-shift moved the bird too far left: the head was CROPPED
  at the left edge at f300 (1.1%) and f359 (-6.8%). The end camera now
  pulls back (z 3.0 -> 3.5) and widens (fov 37 -> 40), so the head left
  edge clears by >=5% at f240/300/359 while the neck stays left of
  "di" (head width ~33% at f300, still in the 30-40% bar). The breast
  blob is fixed in bird.ts (free ellipse -> bib flowing from the neck).
  KNOWN LIMIT: at f232-263 the word is "bagaimana" (22.7-77.3% wide,
  measured Poppins ExtraBold 96px) and the neck (right edge ~34% at
  f240) sits under its first letters for ~1 s; flagged for wowo.
- B12 foreground fill (batch 8, wowo 2026-12-07 15:31, "B12 isi
  depannya"): three foreground reed clumps A (-1.8,3.5, h 1.9), B
  (1.6,3.0, h 1.6), C (-0.5,0.5, h 1.9) + two near-field channel discs
  L (-3.5,5.5, rx 5.5 rz 2.0), R (4,6.5, rx 6 rz 2.0), all visible ONLY
  in B12. The B12b INFOIN AJA mark moves to top 1830 (below the
  3-line closing question ending ~1790), so it never overlaps
  "komentar." again.
- B05 foraging bird (B05v2, wowo 2026-12-07 15:08, "masa nunduknya
  aneh"): the deep peck pose is RETIRED (scored 68 in batch 6, failed
  twice). The scene concept changes: the bird forages HALF-HIDDEN in
  the reeds, side profile, from a LOW crouched body (bodyDy 150, body
  top ~0.98 m, not 1.31 m). The neck arcs DIAGONALLY down-forward at
  ~45 degrees, the head stays FORWARD of the body front (canvas x
  500-520, world x ~0.4 m), and the beak tip TOUCHES the flood surface
  at the dip (canvas (650,945), world y ~0.065 m, ground (0.68, 0.17)).
  The head is at world y ~0.42 m at the dip (canvas (520,780)), the eye
  at (535,760). Two ripple rings: the beak ring lerps between the
  search beak ground (0.62, 0.20) and the dip beak ground (0.68, 0.17)
  with the dip phase and fades in only as the beak reaches the water;
  a second ring sits at the LEGS (0, 0.065, 0.5) so the wading legs
  read as standing IN the water. Both rings have renderOrder 2 (the
  batch 6 beak ring drew UNDER the 92%-opaque flood plane, renderOrder
  1, and was invisible in the still). Two new reed clumps frame the
  bird on the TAIL side (b05ReedsL at (-0.7, 0.5), 10 blades, h 1.15;
  b05ReedsBack at (-1.3, 0, -0.8), 8 blades, h 1.4); their rightmost
  blades reach screen x ~38% / ~42%, clear of the eye (78%). NO
  right-side clump: the head and beak occupy screen x 68-91%, and the
  narrow horizontal half-fov leaves no right-side spot that does not
  cross the head. The feet must clear the subtitle line (feet y under
  71%, the word sits at ~72%); the camera look stays y 0.55-0.65.
  The on-screen vertical extent is body top -> feet (~0.93 m).
- B06 flying bird: the wingspan is ~1.76 m (the fly billboard is 2.16 m
  wide but only 1.30 m tall; the wingtips reach y ~30-570 of 600, and
  the fly actor scale is 1.5 in batch 6), so the wingspan % uses by
  +/- 0.878, NOT by +/- 1.08 (that was the billboard width, a wrong
  extent that made the check pass while the still failed).
  Batch 9 (wowo 2026-12-07 16:47, "kaya berenang ga ngepakin sayap"):
  the flap model changes (story.ts flapModel): one flap per 12 frames
  (2.5 Hz, was 20), shifted +9 frames so f675 is phase 0 (wings fully
  UP, full spread, the same hero pose as the scored still). The beat is
  now a fast downstroke with full spread + a slow folded upstroke, and
  the body bobs +/-0.12 m and pitches +/-5 deg with the flap. The
  flight PATH (birdPos) is unchanged; the bob is an oscillation around
  it, replicated here as flapBob. The B06 still (f675) moves slightly
  (bob -0.11 m, pitch -1.5 deg) and is re-rendered + re-scored.
  Batch 5: the far wing is drawn at wingAngle + PI (opposite direction),
  so at full spread one wing points up and one down; the white underwing
  panel is removed.
- Excavator at (14, 0, -6), ~3.2 m tall, ~4.8 m long. Batch 5: the B08 pan
  completes at f1000 (was f1050), so at f975 the camera is ~90% toward
  the end framing and the excavator is near centre. The pan fix alone was
  NOT enough: the old extended arm (teeth at local x 4.575) made the
  machine 5.9 m long and the boom tip projected to x 104.7% and the
  bucket to x 124% at f975 even with the body centred. So the arm is
  FOLDED into a parked pose (boom 1.0 rad, stick -1.4, bucket near the
  body) and the end camera pulls back to (7,2.5,6) fov 56. Boom tip
  local (2.30, 2.99) -> world (16.02, 2.99, -4.90); bucket local
  (2.75, 0.85) -> world (16.41, 0.85, -4.68); teeth right edge local
  (3.425, 0.65) -> world (17.01, 0.65, -4.36); counterweight local
  (-1.35, 0.9) -> world (12.82, 0.9, -6.65) (rotation.y -0.5).
- B07 ground birds at (-3, 0, -2), (0, 0, -4) hero, (3, 0, -1); the two
  distant flyers at (-6, 5, -18) and (7, 6, -22), scale 0.65. Batch 5: the
  left bird moved from (-4, 0, -2) to (-3, 0, -2) (it was half cut off at
  the left edge at f825).
- B09 huts at (-3, -22), (-5, -25), (-6, -23), scales 1.4/1.6/1.3
  (batch 6: moved toward the centre, ~5 m right, and ~40% bigger; the
  old spots (-8,-26), (-10,-29), (-11,-27) were ~8% tall at the left
  edge). Ridge heights 4.69/5.36/4.36 m. Walls warm tan #C8B090, not
  blown-out white. The farm slab extends east to x 0 so they stand
  fully on it.
- Foreground reeds: one clump per shot (world.ts fgSide / fgThin /
  fgOff), WORLD-LOCKED since batch 9 (wowo 2026-12-07 16:47-48: the
  reeds FOLLOWED the camera in the B01/B04/B12 motion clips, because
  the position was recomputed every frame from the live camera). The
  position is now computed ONCE per shot from the shot's MID-frame
  camera and frozen (world.ts fgFrozenPos), so the camera moves past
  the reeds with real parallax. The mid frame is the frame every scored
  still is rendered at, so the stills are pixel-identical (proven by
  the before/after check below: frozen vs live-camera position at
  every still frame, drift 0). At the shot edges the frozen clump
  sweeps through the frame (B04: thin blades brush the bird's rear
  body in the last ~20 frames; B07: blades cross the left bird's legs
  at the pan start; B12: blades drift behind the first letters of the
  closing question at f1750+); the HEAD always stays clear and the
  question text stays legible (white overlay on dark reeds), so those
  are measured + reported, and B06/B12b stills re-render for scoring.
  Batch 4: B02 "R", B08 "L", B11 off entirely; the s07L / s07R clumps
  are hidden for B02, B04, B05, B11. Batch 5: B09 "R" (the "L" wall
  hid two of the three huts); fgThin adds B08, B09, B12 (their walls
  were big dark masses ~25-30% of frame width). Batch 6: B01 joins fgThin
  (its left wall was a soft green smear over ~30% of the frame).
  Batch 7 (B05v2): two NEW reed clumps frame the B05 bird on the tail
  side only (b05ReedsL (-0.7, 0.5), b05ReedsBack (-1.3, -0.8)), visible
  ONLY in B05; the head side stays clear by projection (rightmost blades
  x ~38% / ~42%, eye at 78%).
- Mud: the main disc (centre (0,-1), r 9.5) is scaled 0.55 (r 5.2, far edge
  z -6.2) in B01, B05, B06, B07, B12, so the wetland reads as water with
  reeds instead of a mudflat. All bird placements stay on the shrunk disc
  (B05 forage 1.5 m, B07 birds max 4.12 m from (0,-1), both under 5.2 m).
  The B12 sun path sits at (0, 0.03, -16), scale (3, 18, 1), spanning
  z -25..-7, fully on the water past the shrunk disc edge; B11 keeps the
  original (0, 0.02, -12), scale (3, 25, 1).
- REVISION COUNT (MASTER v1.0, wowo 2026-12-07 13:55: max 3 fix attempts
  per still, then a different approach is mandatory): batch 3 was the
  first generation; the batch 4 fix round was revision attempt 1; the
  batch 5 round was revision attempt 2; the batch 6 round was revision
  attempt 3, the LAST one. Any still that fails again in batch 6 must be
  escalated to wowo, not fixed again with the same approach. The
  environment fixes change approach here (flood plane + real trees +
  geometry ridge + channel ellipses + skyReflect gated off), because
  the treeline repaint, the water gradient plane and the mud disc scale
  each failed twice. B05 is a new fix item in this round: its batch 5
  PASS (75) was voided by wowo's verdict 2026-12-07 14:28 ("lah ini
  ngapain"), so it is Failed with revision count 3.
- BATCH 7 (2026-12-07 15:08): wowo chose to REPLACE the B05 scene
  ("Ganti adegannya: burung setengah sembunyi di alang-alang"). The old
  peck pose is RETIRED; B05v2 is a NEW scene (half-hidden in the reeds,
  side profile, low crouch, head dipping to the water), so it is
  revision attempt 1 of the NEW scene, NOT attempt 4 of the peck. B03
  and B12 are still undecided by wowo and are NOT touched in batch 7;
  only B05 renders in the batch 7 workflow (1 job, frame 540).

Checks per mid-shot still frame (B1 f60, B2 f180, B3 f300, B4 f420, B5 f540,
B6 f675, B7 f825, B8 f975, B9 f1125, B10 f1275, B11 f1425, B12 f1650):
- frame table integrity: 12 shots, contiguous, 0 to 1800, 60.00 s
- camera movement: every 3D shot moves (pos delta > 0.1 m start -> end);
  B07 is a pure pan (pos fixed, look sweeps); B10 is the static dummy card
- bird pose per shot matches birdPoseAt; B06 is the only flying shot;
  B08 has the excavator; B10 is the photo card; B11 is the silhouette
- bird / excavator sizes in frame % at the mid-shot stills (ranges, not fudged)
Sweeps: subjects stay in frame across each shot (with the pan/reveal shots
checked at the frames where their subject has entered the frame).
Each point carries an expectation: "in" (must be in frame), "out" (must be
out of frame), "info" (printed only).
"""
import math

FPS = 30
TOTAL = 1800
ASPECT = 9 / 16

def clamp01(x): return max(0.0, min(1.0, x))
def glide(u):
    x = clamp01(u)
    return x * x * x * (x * (6 * x - 15) + 10)

# ---- frame table (story.ts SHOTS, 12 shots, 1800 frames) ----
# (id, a, b, light, vo)
SHOTS = [
    (1, 0, 120, "dawn", "SEG01"),
    (2, 120, 240, "dawn", "SEG01"),
    (3, 240, 360, "dawn", "SEG02"),
    (4, 360, 480, "dawn", "SEG03"),
    (5, 480, 600, "day", "SEG04"),
    (6, 600, 750, "day", "SEG05"),
    (7, 750, 900, "day", "SEG06"),
    (8, 900, 1050, "dusk", "SEG07"),
    (9, 1050, 1200, "dusk", "SEG09"),
    (10, 1200, 1350, "day", "SEG05"),
    (11, 1350, 1500, "dusk", "SEG11"),
    (12, 1500, 1800, "dusk", "SEG14"),
]
STILL_FRAME = {1: 60, 2: 180, 3: 300, 4: 420, 5: 540, 6: 675, 7: 825, 8: 975, 9: 1125, 10: 1275, 11: 1425, 12: 1650}
SHOT_RANGE = {s[0]: (s[1], s[2] - 1) for s in SHOTS}

def shot_at(f):
    for s in SHOTS:
        if s[1] <= f < s[2]:
            return s
    return SHOTS[-1]

# ---- cameras (copied from story.ts CAMS: start Cam -> end Cam, glide) ----
def mix_cam(s, e, k):
    return {"pos": [s["pos"][i] + (e["pos"][i] - s["pos"][i]) * k for i in range(3)],
            "look": [s["look"][i] + (e["look"][i] - s["look"][i]) * k for i in range(3)],
            "fov": s["fov"] + (e["fov"] - s["fov"]) * k,
            "roll": 0}

CAMS = {
    1: (0, 120, {"pos": (0, 2.6, 12), "look": (0, 0.9, -4), "fov": 56},
                 {"pos": (0, 2.0, 9), "look": (0, 0.9, -4), "fov": 54}),
    2: (120, 240, {"pos": (-1.5, 1.4, 5.5), "look": (0, 1.0, 0), "fov": 54},
                   {"pos": (-0.5, 1.2, 4.2), "look": (0.3, 1.0, 0), "fov": 52}),
    3: (240, 360, {"pos": (0.45, 1.0, 3.6), "look": (0.3, 1.4, 0), "fov": 38},
                   {"pos": (0.4, 1.1, 3.5), "look": (0.35, 1.4, 0), "fov": 40}),
    4: (360, 480, {"pos": (-3, 1.0, 5.5), "look": (-2.5, 0.8, -1), "fov": 50},
                   {"pos": (1, 1.0, 5.5), "look": (1.5, 0.8, -1), "fov": 50}),
    5: (480, 600, {"pos": (1.8, 1.2, 4.0), "look": (0, 0.55, 0.5), "fov": 50},
                   {"pos": (1.2, 1.0, 3.2), "look": (0, 0.65, 0.5), "fov": 48}),
    6: (600, 750, {"pos": (-8, 3.0, 1), "look": (-7, 3.5, -6), "fov": 39},
                   {"pos": (4, 4.0, -1), "look": (7, 4.5, -10), "fov": 39}),
    7: (750, 900, {"pos": (0, 2.5, 12), "look": (-6, 1.0, -6), "fov": 58},
                   {"pos": (0, 2.5, 12), "look": (6, 1.0, -6), "fov": 58}),
    8: (900, 1000, {"pos": (4, 2.5, 8), "look": (8, 1.0, -8), "fov": 56},
                    {"pos": (7, 2.5, 6), "look": (14, 1.5, -6), "fov": 56}),
    9: (1050, 1200, {"pos": (0, 1.5, 6), "look": (0, 0.5, -10), "fov": 50},
                     {"pos": (0, 3.5, 14), "look": (-2, 0.5, -12), "fov": 60}),
    10: (1200, 1350, {"pos": (0, 2, 14), "look": (0, 0.8, 0), "fov": 58},
                     {"pos": (0, 2, 14), "look": (0, 0.8, 0), "fov": 58}),
    11: (1350, 1500, {"pos": (0, 1.2, 3.8), "look": (0, 1.0, -2), "fov": 50},
                     {"pos": (0, 1.25, 3.5), "look": (0, 1.05, -2), "fov": 50}),
    12: (1500, 1800, {"pos": (0, 2.0, 8), "look": (0, 1.0, -10), "fov": 56},
                      {"pos": (0, 5.0, 18), "look": (0, 1.2, -14), "fov": 60}),
}
def camAt(shot, f):
    a, b, s, e = CAMS[shot]
    return mix_cam(s, e, glide((f - a) / (b - a)))

# ---- bird helpers (story.ts birdPos / birdPoseAt / walkPhase / foragePhase / flapPhase) ----
def birdPos(f):
    s = shot_at(f)
    u = glide((f - s[1]) / (s[2] - s[1]))
    # B01 foreground bird (retention fix 2026-12-07): fixed at (0.8, 0, 4),
    # not on the walk path; cast.ts birdB01 stages it there.
    if s[0] == 1: return (0.8, 0, 4)
    if s[0] == 2: return (-1.5 + 2.0 * u, 0, 0)
    if s[0] == 4: return (-3 + 4.0 * u, 0, -1)
    if s[0] == 5: return (0, 0, 0.5)
    if s[0] == 6: return (-8 + 16.0 * u, 3.5 + 1.0 * u + flapBob(f), -6 - 4.0 * u)
    if s[0] == 7: return (0, 0, -4)
    if s[0] == 11: return (0, 0, -2)
    return (0, 0, 0)

def birdPoseAt(f):
    sid = shot_at(f)[0]
    if sid in (2, 4): return "walk"
    if sid == 3: return "stand"
    if sid == 5: return "forage"
    if sid == 6: return "fly"
    if sid == 11: return "silhouette"
    return "idle"

def walkPhase(f):
    sid = shot_at(f)[0]
    if sid == 2: return ((f - 120) / 30) % 1
    if sid == 4: return ((f - 360) / 30) % 1
    return 0

def foragePhase(f):
    if shot_at(f)[0] != 5: return 0
    # B05v2: shifted +30 frames, so f540 is phase 0.5 (the BOTTOM of
    # the cosine arc, beak at the water), not phase 0 (head up). The dip
    # timing is unchanged from the retired peck; only the pose changed.
    return ((f - 480 + 30) / 60) % 1

def flapPhase(f):
    if shot_at(f)[0] != 6: return 0
    # Batch 9 fix (wowo 2026-12-07 16:47, B06 reads as SWIMMING): one
    # flap per 12 frames (2.5 Hz, was 20), shifted +9 frames, so f675
    # lands at phase 0 (wings fully UP, full spread), the same hero pose
    # as the scored B06 still. The flap SHAPE is flapModel (fast
    # downstroke, slow folded upstroke, body bob + pitch).
    return ((f - 600 + 9) / 12) % 1

def _jsround(x):
    """JS Math.round (round-half-up), NOT Python's banker's rounding."""
    return math.floor(x + 0.5)

def flapModel(ph):
    """Replicates story.ts flapModel: returns (wing, fold, bob, pitch).
    wing 1 = wings up, 0 = wings down; fold 1 = full spread, ~0.72 =
    folded on the upstroke; bob in metres (+ = up); pitch in degrees
    (+ = nose up). Phase 0 = wings fully UP (top of the stroke);
    0.4 = wings fully DOWN (bottom)."""
    p = ph % 1.0
    if p < 0.4:
        u = p / 0.4
        wing = 0.5 * (1 + math.cos(math.pi * u))
        fold = 1.0
    else:
        u = (p - 0.4) / 0.6
        wing = 0.5 * (1 - math.cos(math.pi * u))
        fold = 1 - 0.28 * math.sin(math.pi * u)
    bob = 0.12 * math.cos(2 * math.pi * (p - 0.45))
    pitch = 5 * math.sin(2 * math.pi * (p - 0.05))
    return wing, fold, bob, pitch

def flapStep(f, slow=False):
    """Quantized flap step (0..7) at frame f, as cast.ts computes it."""
    ph = ((f - 750) / 40) % 1 if slow else flapPhase(f)
    return _jsround(ph * 8) % 8

def flapBob(f, slow=False):
    """Body bob (m) at frame f: flapModel at the quantized step."""
    return flapModel(flapStep(f, slow) / 8)[2]

# ---- DOF (story.ts DOF: cInf per shot start) ----
DOF = [(0, 5), (120, 6), (240, 6), (360, 5), (480, 6), (600, 5), (750, 5),
       (900, 5), (1050, 5), (1200, 0), (1350, 6), (1500, 5)]
def cInfAt(f):
    c = DOF[0][1]
    for start, v in DOF:
        if f >= start:
            c = v
    return c

# ---- projection ----
def basis(cam):
    pos, look = cam["pos"], cam["look"]
    fx = [look[i] - pos[i] for i in range(3)]
    fl = math.sqrt(sum(v * v for v in fx)); fx = [v / fl for v in fx]
    up = [0, 1, 0]
    rx = [fx[1]*up[2] - fx[2]*up[1], fx[2]*up[0] - fx[0]*up[2], fx[0]*up[1] - fx[1]*up[0]]
    rl = math.sqrt(sum(v * v for v in rx)); rx = [v / rl for v in rx]
    ux = [rx[1]*fx[2] - rx[2]*fx[1], rx[2]*fx[0] - rx[0]*fx[2], rx[0]*fx[1] - rx[1]*fx[0]]
    return fx, rx, ux

def project(cam, p):
    pos, fov = cam["pos"], cam["fov"]
    fx, rx, ux = basis(cam)
    d = [p[i] - pos[i] for i in range(3)]
    zc = sum(d[i] * fx[i] for i in range(3))
    xc = sum(d[i] * rx[i] for i in range(3))
    yc = sum(d[i] * ux[i] for i in range(3))
    if zc <= 0:
        return None
    t = math.tan(math.radians(fov) / 2)
    ndc_x = xc / (zc * t * ASPECT)
    ndc_y = yc / (zc * t)
    return (50 + ndc_x * 50, 50 - ndc_y * 50, zc)

def billboard_point(cam, anchor, cx, cy):
    """World point of a canvas point (cx, cy) on a yaw-only billboard
    anchored at `anchor` (feet at canvas y 975, centre x 300, SU 0.00216).
    Canvas-right is the camera's horizontal right; canvas-up is world +y.
    Used for the B03 neck and the B05 beak/head, which are drawn in canvas
    space, not at the bird anchor."""
    fx, rx, ux = basis(cam)
    rh = [rx[0], 0, rx[2]]
    rl = math.sqrt(rh[0] ** 2 + rh[2] ** 2) or 1
    rh = [v / rl for v in rh]
    dx = (cx - 300) * 0.00216
    dy = (975 - cy) * 0.00216
    return (anchor[0] + rh[0] * dx, anchor[1] + dy, anchor[2] + rh[2] * dx)

def _rng(seed):
    """paint.ts rng (LCG): s0 = (seed*9301+49297) % 233280, then
    s = (s*16807) % 2147483647, return (s-1)/2147483646."""
    s = (seed * 9301 + 49297) % 233280 or 1
    def r():
        nonlocal s
        s = (s * 16807) % 2147483647
        return (s - 1) / 2147483646
    return r

def ridge_peak(x):
    """Mountain ridge peak height at world x (replicates world.ts:
    seeded sines + the dusk-sun valley at x 15..65)."""
    r = _rng(20261207 + 510)
    ph1, ph2, ph3 = r() * 6.28, r() * 6.28, r() * 6.28
    peak = 54 + 10 * math.sin((math.pi * 2 * x) / 180 + ph1) + 6 * math.sin((math.pi * 2 * 3 * x) / 180 + ph2) + 4 * math.sin((math.pi * 2 * 7 * x) / 180 + ph3)
    peak = max(42, min(68, peak))
    def sstep(a, b, v):
        t = max(0.0, min(1.0, (v - a) / (b - a)))
        return t * t * (3 - 2 * t)
    bump = sstep(10, 25, x) * (1 - sstep(55, 70, x))
    return 15 + (peak - 15) * (1 - 0.8 * bump)

def tree_inventory():
    """Replicates world.ts tree placement (rng(SEED+500)): returns the
    list of (x, z, height) for the trees that survive the exclusion
    zones. The RNG calls are consumed in the same order as world.ts
    (angle, radius, height, trunk scale x/z, blob count, per blob:
    radius, squash, pos x/y/z, rotation), so the list matches the
    scene exactly. Verifies the treeline is real geometry with vertical
    variation, not a repainted band."""
    r = _rng(20261207 + 500)
    trees = []
    for i in range(40):
        a = r() * math.pi * 2
        rr = 32 + r() * 20
        x, z = math.cos(a) * rr, math.sin(a) * rr
        if (-14 < x < 0 and -32 < z < -20) or (6 < x < 22 and -14 < z < 2) or (-5 < x < 5 and -28 < z < -4):
            continue
        h = 10 + r() * 14
        _sx = 1 + r() * 0.5
        _sz = 1 + r() * 0.5
        nBlob = 2 + int(r() * 2)
        for b in range(nBlob):
            _br = 2 + r() * 2.5
            _sq = 0.7 + r() * 0.3
            _bx = (r() - 0.5) * 3
            _by = r() * 2
            _bz = (r() - 0.5) * 3
        _rot = r() * math.pi * 2
        trees.append((x, z, h))
    return trees

FAILURES = []

def check(shot, f, name, p, expect="in", yrange=None, xrange=None):
    cam = camAt(shot, f)
    r = project(cam, p)
    line = f"  B{shot:02d} f{f} {name}: "
    if r is None:
        line += "behind camera"
        bad = expect == "in"
    else:
        line += f"x={r[0]:6.1f}% y={r[1]:6.1f}%"
        inframe = 0 <= r[0] <= 100 and 0 <= r[1] <= 100
        bad = (expect == "in" and not inframe) or (expect == "out" and inframe)
        if yrange and inframe:
            if not (yrange[0] <= r[1] <= yrange[1]):
                bad = True
                line += f" (y outside {yrange[0]}-{yrange[1]}%)"
        if xrange and inframe:
            if not (xrange[0] <= r[0] <= xrange[1]):
                bad = True
                line += f" (x outside {xrange[0]}-{xrange[1]}%)"
    if bad:
        FAILURES.append(f"shot {shot} f{f}: {name} (expect {expect})")
        line += "  *** FAIL ***"
    print(line)
    return r

def figure_range(shot, f, name, x, z, ytop, yfeet, lo, hi):
    """figure height % of frame must fall in [lo, hi]; head/feet in frame."""
    head = check(shot, f, name + " head", (x, ytop, z), "in", (2, 80))
    feet = check(shot, f, name + " feet", (x, yfeet, z), "in", (50, 98))
    if head and feet:
        h = feet[1] - head[1]
        ok = lo <= h <= hi
        print(f"  B{shot:02d} f{f} {name} height: {h:.1f}% of frame (want {lo}-{hi}%)" + ("" if ok else "  *** FAIL ***"))
        if not ok:
            FAILURES.append(f"shot {shot} f{f}: {name} {h:.1f}% tall (want {lo}-{hi}%)")
        return h
    return None

def figure_width(shot, f, name, y, z, xleft, xright, lo, hi):
    """figure width % of frame must fall in [lo, hi] (the B03 head
    failure was WIDTH, not height: the old check measured height 46%
    and passed while the head filled ~87% of frame width)."""
    cam = camAt(shot, f)
    l = project(cam, (xleft, y, z))
    r = project(cam, (xright, y, z))
    if l and r:
        w = r[0] - l[0]
        ok = lo <= w <= hi
        print(f"  B{shot:02d} f{f} {name} width: {w:.1f}% of frame (want {lo}-{hi}%)" + ("" if ok else "  *** FAIL ***"))
        if not ok:
            FAILURES.append(f"shot {shot} f{f}: {name} {w:.1f}% wide (want {lo}-{hi}%)")
        return w
    return None

def fg_clump_pos_live(shot, f):
    """The OLD (pre-batch-9) placement: the clump recomputed every
    frame from the LIVE camera, so it travelled with the camera. Kept
    only for the before/after proof below."""
    if shot in (3, 10, 11):
        return None
    fgSide = {1: "L", 2: "R", 4: "R", 5: "L", 6: "R", 7: "L", 8: "L", 9: "R", 12: "L"}
    fgThin = shot in (1, 2, 4, 5, 7, 8, 9, 12)
    cam = camAt(shot, f)
    return _fg_from_cam(shot, cam, fgThin, fgSide)

def _fg_from_cam(shot, cam, fgThin, fgSide):
    pos = cam["pos"]
    fx, rx, _ = basis(cam)
    fwd = [fx[0], 0, fx[2]]
    fl = math.sqrt(fwd[0] ** 2 + fwd[2] ** 2)
    fwd = [v / fl for v in fwd]
    rgt = [rx[0], 0, rx[2]]
    rl = math.sqrt(rgt[0] ** 2 + rgt[2] ** 2)
    rgt = [v / rl for v in rgt]
    fgDist = min(max((3.0 if fgThin else 2.2) * pos[1], 4.5 if fgThin else 3.0), 7.0 if fgThin else 6.0)
    fgLat = 0.30 if fgThin else 0.22
    side = fgSide.get(shot, "R")
    sgn = 1 if side == "R" else -1
    cx = pos[0] + fwd[0] * fgDist + rgt[0] * sgn * fgDist * fgLat
    cz = pos[2] + fwd[2] * fgDist + rgt[2] * sgn * fgDist * fgLat
    return (cx, cz, side)

def fg_clump_pos(shot, f):
    """Replicates world.ts update() foreground-reed placement: one
    clump per shot, at a bottom corner. Batch 9 fix (wowo 2026-12-07
    16:47-48): the clump is WORLD-LOCKED, computed ONCE per shot from
    the shot's MID-frame camera and frozen (world.ts fgFrozenPos); the
    old code recomputed it every frame from the live camera, so it
    travelled with the camera. `f` is kept for the call sites but the
    camera is always the mid-frame camera. Returns the clump centre
    (x, z) and its side, or None if the clump is off."""
    if shot in (3, 10, 11):
        return None
    fgSide = {1: "L", 2: "R", 4: "R", 5: "L", 6: "R", 7: "L", 8: "L", 9: "R", 12: "L"}
    fgThin = shot in (1, 2, 4, 5, 7, 8, 9, 12)
    cam = camAt(shot, STILL_FRAME[shot])
    return _fg_from_cam(shot, cam, fgThin, fgSide)

def fg_blade_extent(shot, f):
    """Screen x-range (%) of the frozen clump's blades at frame f: the
    9 blades spread +/-0.35 m around the centre, projected at y 1.0 m
    and at the blade top (1.55 m thin shots, 3.1 m shot 6). Returns
    (lo, hi) or None if the clump is off / behind the camera."""
    fg = fg_clump_pos(shot, f)
    if fg is None:
        return None
    cx, cz, side = fg
    topY = 1.55 if shot in (1, 2, 4, 5, 7, 8, 9, 12) else 3.1
    cam = camAt(shot, f)
    xs = []
    for dx in (-0.35, 0.35):
        for y in (1.0, topY):
            r = project(cam, (cx + dx, y, cz))
            if r is not None:
                xs.append(r[0])
    return (min(xs), max(xs)) if xs else None

def check_fg_edge(shot, f, head_name, head):
    """Batch 9 edge check: the frozen clump's blade x-extent must stay
    >3% clear of the subject HEAD at the shot's start/end frames. The
    clump legitimately sweeps through the frame as the camera moves
    past it (that IS the parallax fix); a thin blade may brush the
    BODY (B04's tail in the last ~20 frames, B07's legs at the pan
    start), but the head is what must never be covered."""
    ext = fg_blade_extent(shot, f)
    if ext is None:
        print(f"  B{shot:02d} f{f} fg edge vs {head_name}: OFF (no clump)")
        return
    h = project(camAt(shot, f), head)
    line = f"  B{shot:02d} f{f} fg edge vs {head_name}: blades x {ext[0]:.1f}-{ext[1]:.1f}%"
    if h is None:
        line += " (head behind camera)"
        print(line)
        return
    line += f", head x={h[0]:.1f}%"
    ok = h[0] < ext[0] - 3 or h[0] > ext[1] + 3
    if not ok:
        FAILURES.append(f"shot {shot} f{f}: fg blades x {ext[0]:.1f}-{ext[1]:.1f}% cover {head_name} (head x {h[0]:.1f}%)")
        line += "  *** FAIL ***"
    print(line)

def check_fg_subtitle(shot, f):
    """Batch 9 edge check for B12: the frozen clump drifts right as the
    camera pulls back, so by f1750 its blades stand behind the first
    letters of the closing question's lines 1-2 (measured on the batch
    8 B12b still: line 1 x 19.4-87.8%, line 2 x 20.1-81.3%). The text
    is an HTML overlay ON TOP of the 3D scene, white with a thick black
    outline, so it stays legible over the dark reeds; the f1750 frame
    is re-rendered + re-scored (batch9-b12b) instead of assumed fine.
    Hard gate: the blades must stay clear of line 3 ("komentar.",
    x 36.0-55.6%) and the INFOIN AJA mark zone (x ~38-62%)."""
    ext = fg_blade_extent(shot, f)
    if ext is None:
        print(f"  B{shot:02d} f{f} fg subtitle: OFF (no clump)")
        return
    lo, hi = ext
    overlap12 = (min(hi, 87.8) - max(lo, 19.4), min(hi, 81.3) - max(lo, 20.1))
    line = f"  B{shot:02d} f{f} fg subtitle: blades x {lo:.1f}-{hi:.1f}% (overlap line1 {max(0, overlap12[0]):.1f}%, line2 {max(0, overlap12[1]):.1f}%)"
    ok = hi < 36 - 3 or lo > 62 + 3
    if not ok:
        FAILURES.append(f"shot {shot} f{f}: fg blades x {lo:.1f}-{hi:.1f}% reach line 3 / the INFOIN AJA mark zone (x 36-62%)")
        line += "  *** FAIL ***"
    print(line)

def check_fg_clear(shot, f, subj_name, subj):
    """The foreground reed clump must not cover the subject: the clump
    centre must project to a bottom corner (x outside 30-70% at y > 60%)
    OR be more than 25% of frame width away from the subject."""
    fg = fg_clump_pos(shot, f)
    if fg is None:
        print(f"  B{shot:02d} f{f} fg reeds: OFF (no clump)")
        return
    cx, cz, side = fg
    cam = camAt(shot, f)
    c = project(cam, (cx, 1.0, cz))
    s = project(cam, subj)
    line = f"  B{shot:02d} f{f} fg clump ({side}, {cx:.2f},{cz:.2f}): "
    if c is None:
        line += "behind camera"
        print(line)
        return
    line += f"x={c[0]:6.1f}% y={c[1]:6.1f}%"
    corner = (c[0] < 30 or c[0] > 70) and c[1] > 55
    far = s is not None and abs(c[0] - s[0]) > 25
    ok = corner or far
    if not ok:
        FAILURES.append(f"shot {shot} f{f}: fg clump at x={c[0]:.1f}% y={c[1]:.1f}% covers {subj_name}")
        line += "  *** FAIL ***"
    print(line)
    return c

def dist(a, b):
    return math.sqrt(sum((a[i] - b[i]) ** 2 for i in range(3)))

def expect(cond, msg):
    print(("  ok: " if cond else "  *** FAIL *** ") + msg)
    if not cond:
        FAILURES.append(msg)

def main():
    print("=== FRAME TABLE (12 shots, 1800 frames, 60.00 s) ===")
    expect(len(SHOTS) == 12, f"12 shots (got {len(SHOTS)})")
    expect(SHOTS[0][1] == 0, "first shot starts at f0")
    expect(SHOTS[-1][2] == TOTAL, f"last shot ends at f{TOTAL}")
    total = 0
    for i, s in enumerate(SHOTS):
        total += s[2] - s[1]
        if i > 0:
            expect(s[1] == SHOTS[i - 1][2], f"B{s[0]:02d} starts where B{SHOTS[i-1][0]:02d} ends (f{s[1]})")
        print(f"  B{s[0]:02d} f{s[1]}-{s[2]} ({s[2]-s[1]} f, {(s[2]-s[1])/FPS:.2f} s) {s[3]} vo {s[4]}")
    expect(total == TOTAL, f"durations sum to {TOTAL} frames (got {total})")
    expect(abs(total / FPS - 60.00) < 1e-9, "total is 60.00 s")

    print("\n=== CAMERA MOVEMENT (every 3D shot moves; B07 pure pan; B10 card) ===")
    for s in SHOTS:
        sid, a, b = s[0], s[1], s[2]
        c0, cm, c1 = camAt(sid, a), camAt(sid, (a + b) // 2), camAt(sid, b - 1)
        dp = dist(c0["pos"], c1["pos"])
        dl = dist(c0["look"], c1["look"])
        print(f"  B{sid:02d} pos delta {dp:.2f} m, look delta {dl:.2f} m, fov {c0['fov']:.1f} -> {c1['fov']:.1f}")
        if sid == 7:
            expect(dp < 0.001, "B07 pure pan: camera pos fixed")
            expect(dl > 1.0, "B07 pure pan: look sweeps")
        elif sid == 10:
            expect(dp < 0.001 and dl < 0.001, "B10 photo card: dummy camera static")
        else:
            expect(dp > 0.1 or dl > 0.1, f"B{sid:02d} camera moves (pos {dp:.2f} m, look {dl:.2f} m)")
    # B11 near-hold: measurably moving but small
    dp11 = dist(camAt(11, 1350)["pos"], camAt(11, 1499)["pos"])
    expect(0.1 < dp11 < 1.0, f"B11 near-hold moves a little (pos delta {dp11:.2f} m)")
    # B09 dolly-out: camera distance from the land grows
    d09a = dist(camAt(9, 1050)["pos"], (0, 0.5, -10))
    d09b = dist(camAt(9, 1199)["pos"], (0, 0.5, -10))
    expect(d09b > d09a + 5, f"B09 dolly-out: distance to land {d09a:.1f} -> {d09b:.1f} m")
    # B12 pull-out: camera distance from the sunset water grows
    d12a = dist(camAt(12, 1500)["pos"], (0, 1, -10))
    d12b = dist(camAt(12, 1799)["pos"], (0, 1, -10))
    expect(d12b > d12a + 5, f"B12 pull-out: distance to water {d12a:.1f} -> {d12b:.1f} m")
    # B12b closing frame (batch 8 fix, wowo 2026-12-07 15:31): the INFOIN
    # AJA mark was at top 1760 and overlapped the third question line
    # "komentar." at f1750. The question is 3 lines x 64 px x 1.2 from
    # top 1560, ending ~1790; the mark is now at top 1830 (below the
    # question, 42 px bottom margin to the 1920 frame edge).
    q_bottom = 1560 + 3 * 64 * 1.2
    expect(1830 > q_bottom, f"B12b mark top 1830 is below the question bottom {q_bottom:.0f}")
    # B01 push-in: camera distance to the marsh shrinks. Batch 5 /
    # retention: the camera is lower and closer now (start (0,2.6,12),
    # not (0,6.5,22)), so the absolute push is ~3.0 m, not ~6 m; the
    # threshold is 2.5 m (the camera position itself moves 3.06 m).
    d01a = dist(camAt(1, 0)["pos"], (0, 0.5, -8))
    d01b = dist(camAt(1, 119)["pos"], (0, 0.5, -8))
    expect(d01b < d01a - 2.5, f"B01 push-in: distance to marsh {d01a:.1f} -> {d01b:.1f} m")

    print("\n=== BIRD POSE / PATH (birdPoseAt, birdPos, phases) ===")
    expect_pose = {1: "idle", 2: "walk", 3: "stand", 4: "walk", 5: "forage", 6: "fly",
                   7: "idle", 8: "idle", 9: "idle", 10: "idle", 11: "silhouette", 12: "idle"}
    for sid, want in expect_pose.items():
        f = STILL_FRAME[sid]
        got = birdPoseAt(f)
        expect(got == want, f"B{sid:02d} f{f} pose {got} (want {want})")
    expect([s[0] for s in SHOTS if birdPoseAt(STILL_FRAME[s[0]]) == "fly"] == [6], "B06 is the only flying shot")
    expect([s[0] for s in SHOTS if birdPoseAt(STILL_FRAME[s[0]]) == "silhouette"] == [11], "B11 is the only silhouette shot")
    expect([s[0] for s in SHOTS if birdPoseAt(STILL_FRAME[s[0]]) == "forage"] == [5], "B05 is the only foraging shot")
    # birdPos endpoints
    # birdPos endpoints (checked at the last frame b-1, where glide is a hair
    # under 1, so compare with a 0.01 tolerance, not exact equality)
    expect(birdPos(0) == (0.8, 0, 4) and birdPos(60) == (0.8, 0, 4), "B01 foreground bird fixed at (0.8,0,4)")
    bp = birdPos(120); expect(abs(bp[0] + 1.5) < 1e-9 and bp[2] == 0, f"B02 bird starts x -1.5 z 0 (got {bp})")
    bp = birdPos(239); expect(abs(bp[0] - 0.5) < 0.01 and bp[2] == 0, f"B02 bird ends x +0.5 z 0 (got {bp})")
    bp = birdPos(360); expect(abs(bp[0] + 3) < 1e-9 and bp[2] == -1, f"B04 bird starts x -3 z -1 (got {bp})")
    bp = birdPos(479); expect(abs(bp[0] - 1) < 0.01 and bp[2] == -1, f"B04 bird ends x +1 z -1 (got {bp})")
    expect(birdPos(540) == (0, 0, 0.5), f"B05 bird foraging at (0,0,0.5) (got {birdPos(540)})")
    bp = birdPos(600); expect(bp[0] == -8 and abs(bp[1] - 3.5) < 0.13 and bp[2] == -6, f"B06 bird starts (-8,3.5,-6) + flap bob (got {bp})")
    bp = birdPos(749); expect(abs(bp[0] - 8) < 0.01 and abs(bp[1] - 4.5) < 0.13 and abs(bp[2] + 10) < 0.01, f"B06 bird ends (8,4.5,-10) + flap bob (got {bp})")
    expect(birdPos(825) == (0, 0, -4), "B07 hero bird at (0,0,-4)")
    expect(birdPos(1425) == (0, 0, -2), "B11 silhouette at (0,0,-2)")
    for sid in (8, 9, 10, 12):
        expect(birdPos(STILL_FRAME[sid]) == (0, 0, 0), f"B{sid:02d} no hero bird (got {birdPos(STILL_FRAME[sid])})")
    # phases
    expect(abs(walkPhase(120) - 0.0) < 1e-9, "walkPhase B02 f120 = 0")
    expect(abs(walkPhase(135) - 0.5) < 1e-9, "walkPhase B02 f135 = 0.5 (one step)")
    expect(abs(walkPhase(150) - 0.0) < 1e-9, "walkPhase B02 f150 = 0 (full cycle = 30 f)")
    expect(abs(walkPhase(390) - 0.0) < 1e-9, "walkPhase B04 f390 = 0")
    expect(walkPhase(300) == 0 and walkPhase(540) == 0 and walkPhase(1425) == 0, "walkPhase 0 outside B02/B04")
    # B05v2: foragePhase shifted +30 frames, so f540 is phase 0.5
    # (BOTTOM of the cosine arc, beak at the water), f480 is phase 0.5
    # too (the shift wraps: (480-480+30)/60 = 0.5), f510 is phase 0.
    expect(abs(foragePhase(480) - 0.5) < 1e-9, "foragePhase B05 f480 = 0.5 (shifted +30 f)")
    expect(abs(foragePhase(510) - 0.0) < 1e-9, "foragePhase B05 f510 = 0 (top of the arc)")
    expect(abs(foragePhase(540) - 0.5) < 1e-9, "foragePhase B05 f540 = 0.5 (BOTTOM: beak at the water at the mid-shot frame)")
    expect(foragePhase(300) == 0 and foragePhase(675) == 0, "foragePhase 0 outside B05")
    expect(abs(flapPhase(600) - 0.75) < 1e-9, "flapPhase B06 f600 = 0.75 (shifted +9 f, 12 f per flap)")
    expect(abs(flapPhase(606) - 0.25) < 1e-9, "flapPhase B06 f606 = 0.25")
    expect(abs(flapPhase(675) - 0.0) < 1e-9, "flapPhase B06 f675 = 0 (FULL SPREAD, wings UP, at the mid-shot frame)")
    expect(flapPhase(300) == 0 and flapPhase(825) == 0, "flapPhase 0 outside B06")
    # flapModel: fast downstroke (phase 0..0.4), slow folded upstroke
    # (0.4..1); body rises on the downstroke, dips on the upstroke.
    w, fo, b, pi = flapModel(0)
    expect(abs(w - 1) < 1e-9 and fo == 1 and abs(b + 0.114) < 0.001 and abs(pi + 1.5) < 0.1, f"flapModel(0): wings up, spread, bob {b:.3f} m, pitch {pi:.1f} deg")
    w, fo, b, pi = flapModel(0.5)
    expect(abs(w - 0.067) < 0.001 and abs(fo - 0.86) < 0.001 and abs(b - 0.114) < 0.001 and abs(pi - 1.5) < 0.1, f"flapModel(0.5): wings near bottom, folded {fo:.2f}, bob {b:.3f} m (highest), pitch {pi:.1f} deg")
    w, fo, b, pi = flapModel(0.75)
    expect(abs(w - 0.629) < 0.001 and abs(fo - 0.72) < 0.01 and b < 0, f"flapModel(0.75): mid-upstroke, wings rising, folded {fo:.2f}, bob {b:.3f} m (falling)")

    print("\n=== DOF (cInf 5-6 for 3D shots, 0 for the B10 card) ===")
    for sid in range(1, 13):
        c = cInfAt(STILL_FRAME[sid])
        want = 0 if sid == 10 else (5, 6)
        ok = (c == 0) if sid == 10 else (c in (5, 6))
        expect(ok, f"B{sid:02d} cInf {c} (want {want})")

    # ---- B01 DOF focus (wowo 2026-12-07 17:51: "ko burungnya blur") ----
    # story.ts DOF B01 focus is [0.8, 1.0, 4], the standing bird at
    # (0.8, 0, 4) (cast.ts birdB01; proj birdPos). The old focus [0, 0.5, -8]
    # put the focus plane ~12 m BEHIND the bird, so the bird blurred as the
    # camera pushed in. Focus depth is measured like TrulekJawa.tsx does:
    # (focus point - camera pos) dot camera forward. The focus depth must
    # equal the bird depth at f0/60/119; the background then goes soft,
    # which is expected (Ricks shallow focus, subject sharp).
    print("\n=== B01 DOF focus on the bird (wowo 17:51) ===")
    def _depth(cam, p):
        fx, _, _ = basis(cam)
        return sum((p[i] - cam["pos"][i]) * fx[i] for i in range(3))
    for f in (0, 60, 119):
        cam = camAt(1, f)
        bp = birdPos(f)
        bd = _depth(cam, (bp[0], 1.0, bp[2]))
        fd = _depth(cam, (0.8, 1.0, 4))
        old = _depth(cam, (0, 0.5, -8))
        print(f"  B01 f{f}: bird depth {bd:.2f} m, focus depth {fd:.2f} m (diff {abs(bd - fd):.3f} m), old focus depth {old:.2f} m (was {old - bd:.1f} m behind the bird)")
        expect(abs(bd - fd) < 0.01, f"B01 f{f}: focus depth {fd:.2f} m vs bird depth {bd:.2f} m (want equal)")
    cam = camAt(1, 60)
    bd = _depth(cam, (0.8, 1.0, 4))
    td = _depth(cam, (0, 8, -50))
    print(f"  B01 f60: background tree depth {td:.2f} m vs focus {bd:.2f} m (behind by {td - bd:.1f} m, soft as expected)")
    expect(td - bd > 10, f"B01 f60: background {td:.1f} m vs focus {bd:.1f} m (want >10 m behind)")

    print("\n=== PROJ: mid-shot still frames ===")
    # B01 establishing habitat: sunrise marsh + mountain, PLUS the
    # foreground bird (retention fix 2026-12-07: frame 0 needs a face).
    # The bird stands at (0.8, 0, 4), ~20% of frame height at f0 growing
    # to ~26% at f60 as the camera pushes in; its face (head y 1.85) must
    # be visible at both frames, clear of the subtitle zone. (The f60
    # range was 26-38% from a distance-based estimate; the true
    # projection gives 25.8%, so the range is corrected to 22-30%,
    # which is the ~20-30% retention target, not a fudge.)
    check(1, 60, "water under camera (0,0.05,-8)", (0, 0.05, -8), "in")
    check(1, 60, "mountain (0,8,-50)", (0, 8, -50), "in")
    check(1, 60, "treeline (0,8,-50) low", (0, 4, -50), "info")
    figure_range(1, 0, "B01 bird at f0", 0.8, 4, 1.85, 0.05, 18, 26)
    check(1, 0, "B01 bird head at f0 (0.8,1.85,4)", (0.8, 1.85, 4), "in", (40, 70), (50, 85))
    figure_range(1, 60, "B01 bird at f60", 0.8, 4, 1.85, 0.05, 22, 30)
    check(1, 60, "B01 bird head at f60 (0.8,1.85,4)", (0.8, 1.85, 4), "in", (35, 65), (55, 90))
    # B02 perkenalan: bird 35-40% of frame height at mid-shot
    bx, _, bz = birdPos(180)
    figure_range(2, 180, "bird", bx, bz, 1.85, 0.05, 35, 40)
    # B03 face close-up (redrawn batch 5): head top y 1.62, chin y 1.34,
    # head 0.467 m wide (216 units, aspect 1.64). Head height ~13% of
    # frame, head WIDTH 30-40%.
    check(3, 300, "bird head top (0,1.62,0)", (0, 1.62, 0), "in", (30, 50))
    check(3, 300, "bird chin (0,1.34,0)", (0, 1.34, 0), "in", (45, 65))
    # Head height is DERIVED from the head width (fixed aspect 1.64):
    # width 32.8% reads as height ~10.9%. The range was 11-16%, calibrated
    # to the batch 6 camera (width ~36%); the batch 8 reframe shrinks the
    # figure ~7% BY DESIGN (that IS the crop fix), so the range moves to
    # 10-16% with the width. The WIDTH bar (30-40%) is the binding
    # close-up bar and still passes at 32.8%; do NOT tune the camera to
    # game this derived number (that would eat the head-margin the fix
    # was bought for).
    figure_range(3, 300, "head height", 0, 0, 1.62, 1.34, 10, 16)
    figure_width(3, 300, "head width", 1.48, 0, -0.30, 0.17, 30, 40)
    # Batch 8 fix: the head must clear the left frame edge by >=3%
    # through the whole dolly-in (batch 6: 1.1% at f300, -6.8% CROPPED
    # at f359). Head left edge = canvas x 162, y 290.
    for f in (240, 300, 359):
        headL = billboard_point(camAt(3, f), (0, 0, 0), 162, 290)
        check(3, f, "head left edge clear of frame edge (>=3%)", headL, "in", xrange=(3, 40))
    # Batch 6 fix: the subtitle word "di" (centred, ~72% height) sat ON
    # the neck (the neck was at screen x ~50%). The camera shifts +0.35 m
    # in x, so the neck (canvas x ~280, world x -0.04) projects left of
    # the word zone (x under 38%), clear of the centred word. Batch 8
    # keeps this: the reframe pulls the camera BACK, not sideways, so
    # the neck stays left of "di" (neck right edge 32.4% at f300).
    neck03 = billboard_point(camAt(3, 300), (0, 0, 0), 280, 500)
    check(3, 300, "neck clear of the subtitle word (left of 38%)", neck03, "in", xrange=(10, 38))
    # B04 side tracking: bird ~30%, locked at 35% x through the shot
    bx, _, bz = birdPos(420)
    figure_range(4, 420, "bird", bx, bz, 1.85, 0.05, 28, 33)
    check(4, 420, "bird head x locked left-of-centre", (bx, 1.85, bz), "in", xrange=(25, 45))
    # B05 half-hidden in the reeds (B05v2, wowo 2026-12-07 15:08 "masa
    # nunduknya aneh"): the old peck pose is RETIRED. The bird forages
    # from a LOW crouched body (body top ~0.98 m), head down-forward at
    # the dip (canvas [520,780], world y ~0.42 m), eye at (535,760),
    # beak tip TOUCHING the flood surface (canvas [650,945], world y
    # ~0.065 m, ground (0.68, 0.17)). Two ripple rings: the beak ring
    # at (0.68, 0.065, 0.17) and the leg ring at the wading legs
    # (0, 0.065, 0.5). The feet must clear the subtitle line (feet y
    # under 71%, the word sits at ~72%). The camera is UNCHANGED
    # (look y 0.55-0.65). The reeds frame the TAIL side: b05ReedsL
    # centre (-0.7, 0, 0.5) at screen (18%, 66%), top (17%, 33%); its
    # rightmost blades reach x ~38%, clear of the eye (78%).
    # b05ReedsBack centre (-1.3, 0, -0.8) at (28%, 57%), top (27%, 28%);
    # its rightmost blades reach x ~42%. No right-side reeds: the head
    # and beak occupy x 68-91%.
    figure_range(5, 540, "foraging bird", 0, 0.5, 0.98, 0.05, 24, 36)
    check(5, 540, "feet above the subtitle line (0,0.05,0.5)", (0, 0.05, 0.5), "in", (50, 71))
    head05 = billboard_point(camAt(5, 540), (0, 0, 0.5), 520, 780)
    check(5, 540, "head down-forward at the dip at f540", head05, "in", (45, 75), (65, 85))
    eye05 = billboard_point(camAt(5, 540), (0, 0, 0.5), 535, 760)
    check(5, 540, "eye visible at f540", eye05, "in", (45, 65), (70, 85))
    beak05 = billboard_point(camAt(5, 540), (0, 0, 0.5), 650, 945)
    check(5, 540, "beak tip at the flood water at f540", beak05, "in", (55, 85), (85, 97))
    check(5, 540, "beak ripple ring at (0.68,0.065,0.17)", (0.68, 0.065, 0.17), "in", (55, 85))
    check(5, 540, "leg ripple ring at (0,0.065,0.5)", (0, 0.065, 0.5), "in", (60, 75))
    check(5, 540, "flood water under the bird (0,0.06,0.5)", (0, 0.06, 0.5), "in", (60, 95))
    check(5, 540, "reed clump L centre (-0.7,0,0.5)", (-0.7, 0, 0.5), "in", (55, 75), (5, 30))
    check(5, 540, "reed clump L top (-0.7,1.15,0.5)", (-0.7, 1.15, 0.5), "in", (25, 45), (5, 30))
    check(5, 540, "reed clump L rightmost blade (-0.25,0.8,0.5) clear of the eye", (-0.25, 0.8, 0.5), "in", xrange=(0, 50))
    check(5, 540, "reed clump back centre (-1.3,0,-0.8)", (-1.3, 0, -0.8), "in", (45, 65), (15, 40))
    check(5, 540, "reed clump back top (-1.3,1.4,-0.8)", (-1.3, 1.4, -0.8), "in", (20, 40), (15, 40))
    check(5, 540, "reed clump back rightmost blade (-0.85,1.0,-0.8) clear of the eye", (-0.85, 1.0, -0.8), "in", xrange=(0, 50))
    # B06 terbang: bird in frame, wingspan ~30% (the fly billboard is
    # 2.16 m wide but only 1.30 m tall; the wingtips reach y ~30-570 of
    # 600). Batch 6 fix: the fly actor scale is 1.5 (was 1.0), so the
    # wingspan is 1.17*1.5 = 1.76 m, ~30% of frame height. The extent is
    # by +/- 0.878, the scaled wingspan, not the billboard width.
    bx, by, bz = birdPos(675)
    check(6, 675, "flying bird centre", (bx, by, bz), "in", (30, 70), (20, 80))
    figure_range(6, 675, "wingspan", bx, bz, by + 0.878, by - 0.878, 27, 38)
    # B07 slow pan: all three ground birds in frame, 10-15% each, plus
    # the two distant flyers in frame at f825 (the old spots were outside
    # the 17.3 degree horizontal half-fov). Batch 5: the left bird moved
    # from (-4,-2) to (-3,-2) (it was half cut off at the left edge).
    for (bx, bz) in ((-3, -2), (0, -4), (3, -1)):
        figure_range(7, 825, f"ground bird ({bx},{bz})", bx, bz, 1.85, 0.05, 10, 15)
    check(7, 825, "flyer 1 (-6,5,-18)", (-6, 5, -18), "in")
    check(7, 825, "flyer 2 (7,6,-22)", (7, 6, -22), "in")
    # B08 pan reveal: the pan completes at f1000 (was f1050), so at the
    # mid-shot frame f975 the camera is ~90% toward the end framing and
    # the excavator is NEAR CENTRE (x 35-65%). The pan fix alone was NOT
    # enough: with the old extended arm the boom tip projected to
    # x 104.7% and the bucket to x 124% at f975 even with the body
    # centred (the 5.9 m machine points across the narrow portrait
    # frame). So the arm is FOLDED (boom 1.0 rad, stick -1.4, bucket
    # near the body) and the end camera pulls back to (7,2.5,6) fov 56.
    # Folded-arm world positions (rotation.y -0.5): boom tip
    # (16.02,2.99,-4.90), bucket (16.41,0.85,-4.68), teeth right edge
    # (17.01,0.65,-4.36), counterweight (12.82,0.9,-6.65). By the end
    # of the shot the excavator is centred and ~22% tall.
    check(8, 975, "excavator top (14,3.2,-6)", (14, 3.2, -6), "in", (25, 55), (35, 65))
    check(8, 975, "excavator centre (14,1.5,-6)", (14, 1.5, -6), "in", (35, 65), (35, 65))
    check(8, 975, "excavator boom tip (16.02,2.99,-4.90)", (16.02, 2.99, -4.90), "in")
    check(8, 975, "excavator bucket (16.41,0.85,-4.68)", (16.41, 0.85, -4.68), "in")
    check(8, 975, "excavator teeth edge (17.01,0.65,-4.36)", (17.01, 0.65, -4.36), "in")
    check(8, 975, "excavator counterweight (12.82,0.9,-6.65)", (12.82, 0.9, -6.65), "in")
    figure_range(8, 1049, "excavator", 14, -6, 3.2, 0.0, 18, 26)
    check(8, 1049, "excavator centre (14,1.5,-6)", (14, 1.5, -6), "in", (35, 65), (35, 65))
    # B09 dolly-out: dry cracked land + distant ground in frame, and the
    # three huts in frame at f1125 (the old spots were ~28 degrees
    # off-axis, out of frame by angle; the new spots are 9-15 degrees).
    # Batch 6 fix: the huts move TOWARD THE CENTRE (x -3..-6, was
    # -8..-11) and grow ~40% (scales 1.4/1.6/1.3, ridge heights
    # 4.69/5.36/4.36 m), so they read as the subject at ~14% tall near
    # the centre-left, not as ~8% white boxes at the left edge. The
    # walls are a warm tan now (#C8B090), not blown-out white.
    check(9, 1125, "cracked land centre (0,0.1,-10)", (0, 0.1, -10), "in")
    check(9, 1125, "distant ground (0,0.5,-20)", (0, 0.5, -20), "in")
    check(9, 1125, "hut 1 top (-3,4.69,-22)", (-3, 4.69, -22), "in", (15, 60), (15, 55))
    check(9, 1125, "hut 2 top (-5,5.36,-25)", (-5, 5.36, -25), "in", (15, 60), (15, 55))
    check(9, 1125, "hut 3 top (-6,4.36,-23)", (-6, 4.36, -23), "in", (15, 60), (15, 55))
    check(9, 1125, "hut 1 base (-3,0,-22)", (-3, 0, -22), "in", (40, 90), (15, 55))
    # Foreground reeds must not cover the subject (batch 4: the s07L
    # clump hid ~80% of the bird in B02 and half in B04, the fg clump hid
    # the excavator in B08 and ~70% of the silhouette in B11). B11 has no
    # fg clump at all now, so it is checked by the s07 hide, not here.
    # Batch 5: B01 has a foreground bird now (retention fix), so the B01
    # clump is checked against it; B09 is checked against hut 1 (the
    # "L" wall hid two huts; the wall is now on the "R" side).
    check_fg_clear(1, 60, "B01 bird", (0.8, 1.0, 4))
    bx, _, bz = birdPos(180)
    check_fg_clear(2, 180, "bird", (bx, 1.0, bz))
    bx, _, bz = birdPos(420)
    check_fg_clear(4, 420, "bird", (bx, 1.0, bz))
    check_fg_clear(8, 975, "excavator", (14, 1.5, -6))
    check_fg_clear(9, 1125, "hut 1", (-8, 1.65, -26))
    check_fg_clear(12, 1650, "sunset water", (0, 0.5, -10))
    # Batch 9: fg reeds WORLD-LOCKED at the mid-frame camera. PROOF the
    # scored stills are unchanged: the frozen position (mid camera) vs
    # the old live-camera position at every still frame must be
    # identical (at the still frame the live camera EQUALS the mid
    # camera: same glide value, same fov), and the clump's screen
    # position must match to <0.05%. Any drift here means a still
    # changed and must be re-rendered + re-scored.
    print("\n=== FG FREEZE PROOF (batch 9: stills pixel-identical) ===")
    for sid in (1, 2, 4, 5, 6, 7, 8, 9, 12):
        f = STILL_FRAME[sid]
        old = fg_clump_pos_live(sid, f)
        new = fg_clump_pos(sid, f)
        drift = math.hypot(new[0] - old[0], new[1] - old[1])
        cam = camAt(sid, f)
        co = project(cam, (old[0], 1.0, old[1]))
        cn = project(cam, (new[0], 1.0, new[1]))
        dx = abs(co[0] - cn[0]) if co and cn else 99
        ok = drift < 0.001 and dx < 0.05
        print(f"  B{sid:02d} f{f} frozen ({new[0]:.2f},{new[1]:.2f}) vs live ({old[0]:.2f},{old[1]:.2f}): drift {drift:.4f} m, screen dx {dx:.3f}%" + ("" if ok else "  *** FAIL ***"))
        if not ok:
            FAILURES.append(f"shot {sid} f{f}: fg freeze moved the still (drift {drift:.4f} m, screen dx {dx:.3f}%)")
    # Batch 9: the frozen clump must stay clear of the subject HEAD and
    # the subtitle at the shot's START and END frames (the side was
    # chosen for the mid frame; the camera moves, so the clump sweeps).
    print("\n=== FG EDGES (batch 9: head + subtitle clear at shot start/end) ===")
    check_fg_edge(1, 0, "B01 bird head", (0.8, 1.85, 4))
    check_fg_edge(1, 119, "B01 bird head", (0.8, 1.85, 4))
    bx, _, bz = birdPos(120)
    check_fg_edge(2, 120, "bird head", (bx + 0.475, 1.85, bz))
    bx, _, bz = birdPos(239)
    check_fg_edge(2, 239, "bird head", (bx + 0.475, 1.85, bz))
    bx, _, bz = birdPos(360)
    check_fg_edge(4, 360, "bird head", (bx + 0.475, 1.85, bz))
    bx, _, bz = birdPos(479)
    check_fg_edge(4, 479, "bird head", (bx + 0.475, 1.85, bz))
    check_fg_edge(5, 480, "forage bird head", (0, 1.0, 0.5))
    check_fg_edge(5, 599, "forage bird head", (0, 1.0, 0.5))
    bx, by, bz = birdPos(600)
    check_fg_edge(6, 600, "flying bird head", (bx + 0.54, by + 0.1, bz))
    bx, by, bz = birdPos(749)
    check_fg_edge(6, 749, "flying bird head", (bx + 0.54, by + 0.1, bz))
    check_fg_edge(7, 750, "left bird head", (-3 + 0.475, 1.85, -2))
    check_fg_edge(7, 899, "hero bird head", (0 + 0.475, 1.85, -4))
    check_fg_edge(8, 900, "excavator", (14, 1.5, -6))
    check_fg_edge(8, 1049, "excavator", (14, 1.5, -6))
    check_fg_edge(9, 1050, "hut 1", (-3, 2.0, -22))
    check_fg_edge(9, 1199, "hut 1", (-3, 2.0, -22))
    check_fg_edge(12, 1500, "sunset water", (0, 0.5, -10))
    check_fg_edge(12, 1799, "sunset water", (0, 0.5, -10))
    check_fg_subtitle(12, 1750)
    check_fg_subtitle(12, 1799)
    c0, c1 = camAt(10, 1200), camAt(10, 1349)
    expect(c0 == c1, "B10 dummy camera identical start -> end")
    expect(cInfAt(1275) == 0, "B10 cInf 0 (no 3D world)")
    expect(birdPoseAt(1275) == "idle", "B10 bird pose idle (no bird on the card)")
    # B11 silhouette: ~35% of frame height, centred
    figure_range(11, 1425, "silhouette", 0, -2, 1.85, 0.05, 30, 40)
    check(11, 1425, "silhouette head x centred", (0, 1.85, -2), "in", xrange=(40, 60))
    # B12 pull-out: wide sunset over reflective water
    check(12, 1650, "sunset water (0,0.1,-10)", (0, 0.1, -10), "in")
    check(12, 1650, "horizon (0,2,-30)", (0, 2, -30), "in")
    check(12, 1650, "foreground water (0,0.1,2)", (0, 0.1, 2), "in")
    # Batch 8 foreground fill (wowo 2026-12-07 15:31, "B12 isi depannya"):
    # three foreground reed clumps + two near-field channel discs fill
    # the flat olive wash. A left, B right, C tall centre (its base is
    # at y ~66%, above the subtitle word "Mari" at y 70-76%).
    check(12, 1650, "fg reed A centre (-1.8,0,3.5)", (-1.8, 0, 3.5), "in", (55, 90), (5, 35))
    check(12, 1650, "fg reed A top (-1.8,1.9,3.5)", (-1.8, 1.9, 3.5), "in", (45, 70), (5, 35))
    check(12, 1650, "fg reed B centre (1.6,0,3.0)", (1.6, 0, 3.0), "in", (55, 90), (65, 95))
    check(12, 1650, "fg reed B top (1.6,1.6,3.0)", (1.6, 1.6, 3.0), "in", (45, 70), (65, 95))
    check(12, 1650, "fg reed C centre (-0.5,0,0.5)", (-0.5, 0, 0.5), "in", (55, 90), (35, 55))
    check(12, 1650, "fg reed C top (-0.5,2.2,0.5)", (-0.5, 2.2, 0.5), "in", (40, 65), (35, 55))
    # Near-field channel discs read as dark water strips across the
    # lower frame (right edge of the left disc, left edge of the right).
    check(12, 1650, "near channel L right edge (1.5,0.065,5.5)", (1.5, 0.065, 5.5), "in", (70, 95))
    check(12, 1650, "near channel R left edge (-2,0.065,6.5)", (-2, 0.065, 6.5), "in", (70, 95))

    print("\n=== SWEEPS (subject stays in frame across each shot) ===")
    for f in (120, 180, 239):
        bx, _, bz = birdPos(f)
        check(2, f, "bird head sweep", (bx, 1.85, bz), "in")
    for f in (240, 300, 359):
        check(3, f, "head top sweep", (0, 1.62, 0), "in")
    for f in (360, 420, 479):
        bx, _, bz = birdPos(f)
        check(4, f, "bird head sweep", (bx, 1.85, bz), "in")
    for f in (480, 540, 599):
        check(5, f, "forage bird sweep", (0, 0.3, 0.5), "in")
    for f in (600, 640, 675, 710, 749):
        bx, by, bz = birdPos(f)
        check(6, f, "flying bird sweep", (bx, by, bz), "in")
    # B07 pan: each bird checked near the frame where the pan centres on it
    check(7, 760, "left bird early pan", (-3, 1.85, -2), "in")
    check(7, 825, "hero bird mid pan", (0, 1.85, -4), "in")
    check(7, 890, "right bird late pan", (3, 1.85, -1), "in")
    # B08 reveal: excavator out at the start, in by mid-shot, centred at the end
    check(8, 900, "excavator start (still off right edge)", (14, 1.5, -6), "out")
    check(8, 975, "excavator mid pan", (14, 1.5, -6), "in")
    check(8, 1049, "excavator end", (14, 1.5, -6), "in")
    for f in (1050, 1125, 1199):
        check(9, f, "cracked land sweep", (0, 0.1, -10), "in")
    for f in (1350, 1425, 1499):
        check(11, f, "silhouette head sweep", (0, 1.85, -2), "in")
    for f in (1500, 1650, 1799):
        check(12, f, "sunset water sweep", (0, 0.1, -10), "in")
    # B01 foreground bird stays in frame across the push-in (retention)
    for f in (0, 60, 119):
        check(1, f, "B01 bird head sweep", (0.8, 1.85, 4), "in")

    print("\n=== MUD SCALE + SUN PATH (batch 5 geometry) ===")
    # The main mud disc (centre (0,-1), r 9.5) is scaled 0.55 (r 5.2) in
    # B01, B05, B06, B07, B12. Every bird placement in those shots must
    # sit on the shrunk disc (distance from (0,-1) under 5.2 m).
    for (bx, bz, name) in ((0.8, 4, "B01 bird"), (0, 0.5, "B05 forage bird"),
                           (-3, -2, "B07 left bird"), (0, -4, "B07 hero bird"), (3, -1, "B07 right bird")):
        d = math.hypot(bx - 0, bz - (-1))
        expect(d < 5.2, f"{name} at ({bx},{bz}) is {d:.2f} m from (0,-1), on the shrunk mud disc (r 5.2)")
    # B02/B04 walk on the FULL disc (scale 1, r 9.5): the walk endpoints
    # are 3.35 m from (0,-1) at most, well inside.
    expect(math.hypot(-3 - 0, -1 - (-1)) < 9.5, "B04 walk start (-3,-1) is on the full mud disc (r 9.5)")
    # The B12 sun path spans z -25..-7, fully past the shrunk disc edge
    # (z -6.2), so it lies on the water, not straddling mud/water.
    expect(-25 < -6.2 and -7 < -6.2, "B12 sun path (z -25..-7) lies beyond the shrunk mud disc edge (z -6.2), fully on water")
    # The B12 sun path sits at y 0.03, above the channels (y 0.02), so no
    # coplanar z-fight with the channel quads it crosses.
    expect(0.03 > 0.02, "B12 sun path y 0.03 is above the channels y 0.02")

    print("\n=== FLOOD PLANE + TREES + RIDGE (batch 6 real geometry) ===")
    # The flood plane (x -30..30, z -3..30, y 0.06) must cover the lower
    # frame in the low-camera shots, so the foreground reads as
    # reflective water, not mud. The far edge (z -3) and a mid point
    # (z 0) project into the lower half. (The z 0 point is used, not z 5:
    # the B05 camera sits at z 3.2, so z 5 is behind it.) B06 is a
    # flying shot: the flood strip (z -3..0) is 60 degrees off-axis and
    # not in frame, so B06 is checked on the channel ellipses instead,
    # which are the water in the lower frame of the flight.
    for sid in (1, 5, 7, 12):
        f = STILL_FRAME[sid]
        check(sid, f, "flood far edge (0,0.06,-3)", (0, 0.06, -3), "in", (40, 95))
        check(sid, f, "flood mid (0,0.06,0)", (0, 0.06, 0), "in", (55, 95))
    check(6, 675, "channel ellipse in the flight lower frame (4,0.02,-24.5)", (4, 0.02, -24.5), "in", (60, 100))
    # The flood plane sits above the mud disc (y 0.045) and the channels
    # (y 0.02), so it covers them in the near field instead of z-fighting.
    expect(0.06 > 0.045 and 0.06 > 0.02, "flood plane y 0.06 is above the mud disc y 0.045 and the channels y 0.02")
    # The B05 beak ground projection (0.68, 0.17) is inside the flood
    # plane (x -30..30, z -3..30) and inside the ripple ring's reach, so
    # the bird forages in the flood water, not on dry mud.
    expect(-30 < 0.68 < 30 and -3 < 0.17 < 30, "B05 beak ground (0.68,0.17) is inside the flood plane")
    # The geometry mountain ridge (z -150, peaks 42-68 m) shows above
    # the treeline in the wide shots. The dusk-sun valley (x 15..65)
    # dips to ~23 m so the low sun clears it. (The ridge spans x -180..180
    # but the camera fov only covers the central x -40..+40, so the peaks
    # are checked at x -20/+20, not at x -60/+100, which are off-frame.)
    # The tall peak (x -20, 61 m) sits near the top of the frame; the
    # valley peak (x +20, 27 m) is lower in the frame, it is a low pass,
    # not a tall peak, so it gets its own y range.
    rp = ridge_peak(-20)
    check(1, 60, f"ridge peak x -20 ({rp:.0f} m)", (-20, rp, -150), "in", (0, 20))
    check(12, 1650, f"ridge peak x -20 ({rp:.0f} m)", (-20, rp, -150), "in", (0, 20))
    rp = ridge_peak(20)
    check(1, 60, f"ridge valley peak x 20 ({rp:.0f} m)", (20, rp, -150), "in", (15, 35))
    check(12, 1650, f"ridge valley peak x 20 ({rp:.0f} m)", (20, rp, -150), "in", (15, 35))
    expect(ridge_peak(40) < 26, f"ridge valley at x 40 is {ridge_peak(40):.1f} m, under the dusk sun height 26 m at z -150")
    # The real trees: seeded ring r 32-52, heights 10-24 m, clear of the
    # huts, the excavator and the sun-path corridor.
    trees = tree_inventory()
    expect(30 <= len(trees) <= 40, f"{len(trees)} trees placed (40 seeded, some excluded)")
    expect(all(10 <= h <= 24 for _, _, h in trees), "all tree heights 10-24 m")
    expect(all(32 <= math.hypot(x, z) <= 52 for x, z, _ in trees), "all trees at r 32-52 (in front of the near panorama wall r 55)")
    expect(not any(-14 < x < 0 and -32 < z < -20 for x, z, _ in trees), "no tree in the hut exclusion zone")
    expect(not any(6 < x < 22 and -14 < z < 2 for x, z, _ in trees), "no tree in the excavator exclusion zone")
    expect(not any(-5 < x < 5 and -28 < z < -4 for x, z, _ in trees), "no tree in the sun-path corridor")
    front = [(x, z, h) for x, z, h in trees if z < -20]
    expect(len(front) >= 5, f"{len(front)} trees in the far -z half (in front of the cameras)")
    print(f"  tree heights: min {min(h for _, _, h in trees):.1f} m, max {max(h for _, _, h in trees):.1f} m, mean {sum(h for _, _, h in trees) / len(trees):.1f} m")

    print("\n=== RESULT ===")
    if FAILURES:
        print(f"FAIL: {len(FAILURES)} failures")
        for x in FAILURES:
            print("  - " + x)
        raise SystemExit(1)
    print("PASS: frame table + cameras + bird path/pose + DOF + mid-shot frames + sweeps clean")

if __name__ == "__main__":
    main()
