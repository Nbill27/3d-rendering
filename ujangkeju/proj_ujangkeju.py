#!/usr/bin/env python3
"""Projection diagnostic for UJANGKEJU DAN BAJU KDM, 35-shot board (INFOIN AJA, 97.00 s LOCKED).
Replicates story.ts camera math (2910-frame table, LOCKED 2026-12-08 from wowo's VO Whisper timings)
and projects world points to frame % (1080x1920, portrait). No rendering, pure geometry.

Checks:
1. Frame table: shots contiguous, sum 2910, each 1.2-5.5 s, mid-shot still
   frames inside their shot. (Locked VO is faster than the phase-1 estimate:
   S31 is a 1.23 s quick phone beat, S03/S17/S22 are 1.6-1.8 s quick beats,
   S32 is a 5.33 s slow pull-out wide; all follow the VO, so the band is
   1.2-5.5, not 1.8-5.0.)
2. words.ts: 245 words, sorted, inside [0, 97], last word ends 96.46 s.
3. Framing by projection at mid-shot (or end) frames: the subject projects
   inside the frame with the claimed size/position.
4. Pose keys: no two consecutive character shots share one; every pose key
   used in charSlots is a member of the CharPose union in story.ts.
5. S29 flash peak is not on any mid still frame.
6. Foreground tufts sit outside the central 60%; positions are parsed from
   world.ts (the source of truth), so the check follows worker C's round-3
   pull-in instead of the round-2 positions.
7. Yard foreground (fence posts, palm clusters, also parsed from world.ts)
   sits outside the central 60% in the yard shots, so it never covers the
   couple.
8. S35 late frame f2905 (batch-1d workflow deviation) is inside S35 and
   after the CTA fade start f2895; the locked mid f2864 is unchanged.

Camera model: one start -> end glide per shot (smootherstep), u = (f-a)/(b-a).
At mid-shot u = 0.5 and glide(0.5) = 0.5, so the mid camera is the plain
average of start and end. Projection: forward = normalize(look - pos),
right = normalize(cross(forward, up)), up2 = cross(right, forward);
x_ndc = x / (z * tan(fov/2) * aspect), y_ndc = y / (z * tan(fov/2)).

Assumptions (from the build briefs; proj FAILs if the staging drifts):
- People are Ricks-oversized billboards: scale 1 = 2.16 m tall canvas, the
  drawing fills ~85% of the canvas height, so a person is ~1.85 m tall
  (head top y ~1.85, feet y 0, anchor at charSlots(f)).
- The phone card is at (0, 1.0, 0.5), 0.9 wide x 1.8 tall.
- The house exterior is at (0, 0, 0); the fishing bank is at (0, 0, 0);
  the road is at (0, 0, 0). Every environment is its own group at the
  origin, gated visible per shot in world.ts update().
- The longest shot is S32 (5.33 s, the slow pull-out); it is the closing
  wide beat, so it is allowed. S11 (3.8 s) and S07 (3.27 s) have constant
  internal motion (call banner slides in; float stares), so the
  visual-change-every-2-4-s rule is met by motion inside the shot.
- The shortest shots are quick VO beats: S31 (1.23 s, chat send),
  S17 (1.63 s, hang-up), S03 (1.73 s, dials), S22 (1.77 s, widow
  close-up). All follow wowo's faster delivery; the stills QA judges
  each still visually.
"""

import math
import re
import sys

ROOT = "/home/hatch/workspace/PROJECT_UJANGKEJU"
STORY = ROOT + "/remotion/src/videos/ujangkeju/story.ts"
WORDS = ROOT + "/remotion/src/videos/ujangkeju/words.ts"
TOTAL = 2910
W, H = 1080, 1920
ASPECT = W / H

FAILURES = []


def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + ((" :: " + detail) if detail else ""))
    if not ok:
        FAILURES.append(name)


def glide(u):
    u = max(0.0, min(1.0, u))
    return u * u * u * (u * (6 * u - 15) + 10)


# ---------------- 1. frame table (parsed from story.ts, the source of truth) ----
story_src = open(STORY).read()
shots = []
for m in re.finditer(r"\{\s*id:\s*(\d+),\s*a:\s*(\d+),\s*b:\s*(\d+),\s*light:\s*\"(\w+)\"", story_src):
    shots.append((int(m.group(1)), int(m.group(2)), int(m.group(3)), m.group(4)))
shots.sort()
check("shot count is 35", len(shots) == 35, f"got {len(shots)}")
check("shots contiguous from 0", shots[0][1] == 0, f"first a={shots[0][1]}")
check("shots end at 2910", shots[-1][2] == TOTAL, f"last b={shots[-1][2]}")
contig = all(shots[i][2] == shots[i + 1][1] for i in range(len(shots) - 1))
check("no gaps or overlaps", contig)
ids = [s[0] for s in shots]
check("shot ids 1..35 in order", ids == list(range(1, 36)), str(ids))
for sid, a, b, light in shots:
    dur = (b - a) / 30.0
    check(f"S{sid:02d} duration {dur:.2f}s in 1.2-5.5", 1.2 <= dur <= 5.5, f"f{a}-{b}")
    check(f"S{sid:02d} light valid", light in ("dawn", "day", "dusk", "grey"), light)
MID = {1: 43, 2: 121, 3: 182, 4: 263, 5: 370, 6: 452, 7: 530, 8: 625, 9: 711,
       10: 803, 11: 912, 12: 1015, 13: 1093, 14: 1165, 15: 1235, 16: 1297,
       17: 1354, 18: 1429, 19: 1521, 20: 1598, 21: 1680, 22: 1752, 23: 1836,
       24: 1935, 25: 2019, 26: 2111, 27: 2205, 28: 2284, 29: 2354, 30: 2426,
       31: 2482, 32: 2581, 33: 2691, 34: 2770, 35: 2864}
for sid, a, b, _ in shots:
    mid = MID[sid]
    check(f"S{sid:02d} mid still f{mid} inside shot", a <= mid < b, f"f{a}-{b}")

# ---------------- 2. words.ts ----------------
words_src = open(WORDS).read()
tuples = re.findall(r"\[\s*([\d.]+),\s*([\d.]+),\s*\"([^\"]*)\"\s*\]", words_src)
check("words.ts has 245 words", len(tuples) == 245, f"got {len(tuples)}")
starts = [float(s) for s, _, _ in tuples]
ends = [float(e) for _, e, _ in tuples]
check("word starts sorted", starts == sorted(starts))
check("word ends sorted", ends == sorted(ends))
check("first word starts at 0.00", abs(starts[0]) < 0.01, str(starts[0]))
check("last word ends 96.46", abs(ends[-1] - 96.46) < 0.01, str(ends[-1]))
check("all words inside [0, 97]", starts[0] >= 0 and ends[-1] <= 97.0, f"{starts[0]}..{ends[-1]}")
check("no em/en dash in words.ts", "\u2014" not in words_src and "\u2013" not in words_src)

# ---------------- 3. camera projection ----------------
def norm(v):
    n = math.sqrt(sum(x * x for x in v)) or 1.0
    return tuple(x / n for x in v)

def sub(a, b):
    return tuple(x - y for x, y in zip(a, b))

def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

def cross(a, b):
    return (a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0])

def project(cam, pt):
    pos, look, fov = cam
    fwd = norm(sub(look, pos))
    right = norm(cross(fwd, (0, 1, 0)))
    up2 = cross(right, fwd)
    d = sub(pt, pos)
    z = dot(d, fwd)
    if z <= 0:
        return None
    t = math.tan(math.radians(fov) / 2)
    x = dot(d, right) / (z * t * ASPECT)
    y = dot(d, up2) / (z * t)
    return ((x + 1) / 2 * 100, (1 - y) / 2 * 100)

def lerp_cam(c0, c1, k):
    pos = tuple(a + (b - a) * k for a, b in zip(c0[0], c1[0]))
    look = tuple(a + (b - a) * k for a, b in zip(c0[1], c1[1]))
    fov = c0[2] + (c1[2] - c0[2]) * k
    return (pos, look, fov)

def mid_cam(c0, c1):
    return lerp_cam(c0, c1, 0.5)

def inside(p, x0=0, x1=100, y0=0, y1=100):
    return p is not None and x0 <= p[0] <= x1 and y0 <= p[1] <= y1

# Camera start/end pairs copied from story.ts CAMS (one near-hold camera per shot).
CAMS = {
    1: (((-0.2, 1.6, 2.2), (0.4, 1.6, 0), 42), ((-0.2, 1.6, 2.0), (0.4, 1.6, 0), 42)),
    2: (((0, 1.1, 3.4), (0, 1.0, 0.5), 48), ((0, 1.1, 3.2), (0, 1.0, 0.5), 48)),
    3: (((-0.2, 1.6, 2.2), (0.4, 1.6, 0), 42), ((-0.2, 1.6, 2.0), (0.4, 1.6, 0), 42)),
    5: (((-3.5, 1.2, 4.0), (-2, 0.9, 0), 52), ((0.5, 1.2, 4.0), (1.5, 0.9, 0), 52)),
    6: (((-0.5, 1.2, 3.55), (0, 0.9, 0), 52), ((-0.4, 1.2, 3.25), (0, 0.9, 0), 52)),
    7: (((-0.5, 1.2, 4.05), (0, 0.9, 0), 52), ((-0.4, 1.2, 3.75), (0, 0.9, 0), 52)),
    9: (((-0.8, 1.2, 3.7), (-0.5, 0.9, 0), 54), ((-0.7, 1.2, 3.3), (-0.5, 0.9, 0), 54)),
    12: (((-0.3, 1.2, 3.5), (0, 0.9, 0), 50), ((-0.2, 1.2, 3.2), (0, 0.9, 0), 50)),
    14: (((-0.3, 1.2, 3.5), (0, 0.9, 0), 50), ((-0.2, 1.2, 3.2), (0, 0.9, 0), 50)),
    17: (((-0.3, 1.2, 3.5), (0, 0.9, 0), 50), ((-0.2, 1.2, 3.2), (0, 0.9, 0), 50)),
    18: (((3.5, 1.2, 3.8), (2, 0.9, 0), 52), ((-0.5, 1.2, 3.8), (-1.5, 0.9, 0), 52)),
    21: (((-0.5, 1.4, 5.8), (0, 1.1, 0), 54), ((-0.4, 1.4, 5.5), (0, 1.1, 0), 54)),
    22: (((0.6, 1.6, 2.2), (1.2, 1.6, 0), 42), ((0.6, 1.6, 2.0), (1.2, 1.6, 0), 42)),
    24: (((-0.3, 1.2, 3.6), (0.5, 0.9, 0), 52), ((-0.2, 1.2, 3.3), (0.5, 0.9, 0), 52)),
    25: (((-0.4, 1.2, 3.55), (0.3, 0.9, 0), 54), ((-0.3, 1.2, 3.25), (0.3, 0.9, 0), 54)),
    26: (((-0.2, 1.6, 2.6), (0, 1.6, 0), 46), ((-0.2, 1.6, 2.4), (0, 1.6, 0), 46)),
    27: (((0, 1.1, 3.0), (0, 1.0, 0.5), 48), ((0, 1.1, 2.8), (0, 1.0, 0.5), 48)),
    28: (((-0.5, 1.2, 3.8), (0.5, 0.9, 0), 52), ((-0.4, 1.2, 3.4), (0.5, 0.9, 0), 52)),
    32: (((0, 1.4, 4.5), (0, 1.0, 0), 52), ((0, 1.9, 6.5), (0, 0.9, -1), 56)),
    33: (((0, 1.1, 3.0), (0, 1.0, 0.5), 48), ((0, 1.1, 2.8), (0, 1.0, 0.5), 48)),
    35: (((0, 1.5, 5.5), (0, 1.2, 0), 52), ((0, 1.5, 5.5), (0, 1.2, 0), 52)),
}

# S01 mid f43: hook face close-up, Ujangkeju head (0.4, 1.85, 0) in frame, upper half.
# Fix round 1b: tightened to head + shoulders only, face ~55-65% of frame
# height (head top y 1.85 to neck y 0.9).
cam = mid_cam(*CAMS[1])
head = project(cam, (0.4, 1.85, 0))
neck = project(cam, (0.4, 0.9, 0))
check("S01 Ujangkeju head in frame", inside(head), str(head))
check("S01 head x 30-70%", head is not None and 30 <= head[0] <= 70, str(head))
check("S01 head y 10-50%", head is not None and 10 <= head[1] <= 50, str(head))
check("S01 face span 50-70% of frame height", head is not None and neck is not None and 50 <= neck[1] - head[1] <= 70, f"{head} vs {neck}")

# S02 mid f121: phone card centre (0, 1.0, 0.5) near frame centre; all four
# card corners in frame.
cam = mid_cam(*CAMS[2])
centre = project(cam, (0, 1.0, 0.5))
check("S02 phone centre near frame centre", centre is not None and abs(centre[0] - 50) < 15 and abs(centre[1] - 50) < 15, str(centre))
for name, pt in [("card top-left", (-0.45, 1.9, 0.5)), ("card top-right", (0.45, 1.9, 0.5)),
                 ("card bottom-left", (-0.45, 0.1, 0.5)), ("card bottom-right", (0.45, 0.1, 0.5))]:
    p = project(cam, pt)
    check(f"S02 {name} in frame", inside(p), str(p))

# S03 mid f182: fix round 2 close-up band (same as S01/S04), Ujangkeju at (0.4, 0, 0);
# face span 50-70% of frame height (head top y 1.85 to neck y 0.9).
cam = mid_cam(*CAMS[3])
head = project(cam, (0.4, 1.85, 0))
neck = project(cam, (0.4, 0.9, 0))
check("S03 Ujangkeju head in frame", inside(head), str(head))
check("S03 head x 30-70%", head is not None and 30 <= head[0] <= 70, str(head))
check("S03 head y 10-50%", head is not None and 10 <= head[1] <= 50, str(head))
check("S03 face span 50-70% of frame height", head is not None and neck is not None and 50 <= neck[1] - head[1] <= 70, f"{head} vs {neck}")

# S05 mid f370: Ujangkeju walks x -2.5 -> +1, at mid x -0.75; head in frame.
# Fix round 3: tightened (z 5.5 to 4.0); feet 72.6% (was 66.6), bottom band 27%.
# At z 3.8 the pulled-in reeds were off-frame at mid; at z 4.0 the left clump
# right edge (0.5, 57.8) and the middle tuft (85.7-95.8, 55.5) read at the corners.
cam = mid_cam(*CAMS[5])
head = project(cam, (-0.75, 1.85, 0))
feet = project(cam, (-0.75, 0, 0))
check("S05 Ujangkeju head in frame", inside(head), str(head))
check("S05 Ujangkeju feet in frame", inside(feet), str(feet))
check("S05 feet below 70% (tightened, less empty mud)", feet is not None and feet[1] > 70, str(feet))
check("S05 head top above 30% (character not cropped at top)", head is not None and head[1] < 30, str(head))
# Tracking shot: the head must stay in frame at the shot start (f318, x -2.5)
# and end (f423, x +1) too, not only at mid.
start = CAMS[5][0]
end = CAMS[5][1]
hs = project(start, (-2.5, 1.85, 0))
he = project(end, (1.0, 1.85, 0))
check("S05 start: Ujangkeju head in frame", inside(hs), str(hs))
check("S05 end: Ujangkeju head in frame", inside(he), str(he))

# S06 mid f452: pede medium shot, head + KDM chest (0, 0.9, 0) in frame.
# Fix round 2: tightened (z 4.8/4.4 to 4.2/3.9); feet must stay in frame.
# Fix round 3: tightened further (z 4.2/3.9 to 3.55/3.25); head 21.1%, feet 76.1%.
cam = mid_cam(*CAMS[6])
head = project(cam, (0, 1.85, 0))
chest = project(cam, (0, 0.9, 0))
feet = project(cam, (0, 0, 0))
check("S06 Ujangkeju head in frame", inside(head), str(head))
check("S06 KDM chest in frame", inside(chest), str(chest))
check("S06 Ujangkeju feet in frame", inside(feet), str(feet))
check("S06 feet below 70% (tightened, less empty mud)", feet is not None and feet[1] > 70, str(feet))
check("S06 feet below 75% (fix round 3, bottom band under 25%)", feet is not None and feet[1] > 75, str(feet))
check("S06 chest near 50% (subtitle band clear)", chest is not None and 45 <= chest[1] <= 55, str(chest))

# S07 mid f530: seated on the bank at (0, 0, 0), head centre y 1.23 (220 px
# lower than standing, worker A round 2), head top y 1.43, feet forward at
# (0, 0.08, 0.3). Fix round 3: tightened (z 4.6/4.3 to 4.05/3.75); head top
# 36.1%, feet 73.3%. The float (0.2, 0.04, -2.5) must stay in frame (he stares
# at it) and the bank bucket (0.85, 0.16, 0.7) must not be pushed off the
# right edge (it projects to x 99.6 at this framing; tighter would crop it).
cam = mid_cam(*CAMS[7])
head = project(cam, (0, 1.43, 0))
feet = project(cam, (0, 0.08, 0.3))
float_pt = project(cam, (0.2, 0.04, -2.5))
bucket = project(cam, (0.85, 0.16, 0.7))
check("S07 Ujangkeju seated head in frame", inside(head), str(head))
check("S07 Ujangkeju feet in frame", inside(feet), str(feet))
check("S07 feet below 70% (tightened, less empty mud)", feet is not None and feet[1] > 70, str(feet))
check("S07 float in frame", inside(float_pt), str(float_pt))
check("S07 bank bucket in frame (right edge)", inside(bucket), str(bucket))

# S09 mid f711: two-shot, both heads in frame (Ujangkeju 0, tetangga -1.2).
# Fix round 2: tightened (z 5.0/4.6 to 4.6/4.2); both feet in frame.
# Fix round 3: tightened further (z 4.6/4.2 to 3.7/3.3), look x -0.4 to -0.5
# to centre the pair; Ujangkeju head (75.0, 23.2), tetangga head (17.1, 25.1).
cam = mid_cam(*CAMS[9])
h1 = project(cam, (0, 1.85, 0))
h2 = project(cam, (-1.2, 1.85, -0.5))
f1 = project(cam, (0, 0, 0))
f2 = project(cam, (-1.2, 0, -0.5))
check("S09 Ujangkeju head in frame", inside(h1), str(h1))
check("S09 tetangga head in frame", inside(h2), str(h2))
check("S09 tetangga left of Ujangkeju", h1 is not None and h2 is not None and h2[0] < h1[0], f"{h2} vs {h1}")
check("S09 Ujangkeju feet in frame", inside(f1), str(f1))
check("S09 tetangga feet in frame", inside(f2), str(f2))
check("S09 tetangga head keeps 10% side margin", h2 is not None and h2[0] > 10, str(h2))
check("S09 Ujangkeju feet below 70% (tightened, less empty mud)", f1 is not None and f1[1] > 70, str(f1))

# S12 mid f1015: listening medium shot at (0, 0, 0).
# Fix round 2: tightened (z 4.6/4.2 to 4.0/3.7); head + feet in frame.
# Fix round 3: tightened further (z 4.0/3.7 to 3.5/3.2); head 19.1%, feet 77.8%.
cam = mid_cam(*CAMS[12])
head = project(cam, (0, 1.85, 0))
feet = project(cam, (0, 0, 0))
check("S12 Ujangkeju head in frame", inside(head), str(head))
check("S12 Ujangkeju feet in frame", inside(feet), str(feet))
check("S12 feet below 70% (tightened, less empty mud)", feet is not None and feet[1] > 70, str(feet))
check("S12 feet below 75% (fix round 3, bottom band under 25%)", feet is not None and feet[1] > 75, str(feet))

# S14 mid f1165: wise medium shot at (0, 0, 0), hand raised.
# Fix round 2: tightened (z 4.6/4.2 to 4.0/3.7); head + feet in frame.
# Fix round 3: tightened further (z 4.0/3.7 to 3.5/3.2); head 19.1%, feet 77.8%.
# The raised hand (worker A round 2: design y 188, world y 1.75, x about 0.35)
# must stay in frame at the tighter framing.
cam = mid_cam(*CAMS[14])
head = project(cam, (0, 1.85, 0))
feet = project(cam, (0, 0, 0))
hand = project(cam, (0.35, 1.75, 0))
check("S14 Ujangkeju head in frame", inside(head), str(head))
check("S14 Ujangkeju feet in frame", inside(feet), str(feet))
check("S14 feet below 70% (tightened, less empty mud)", feet is not None and feet[1] > 70, str(feet))
check("S14 feet below 75% (fix round 3, bottom band under 25%)", feet is not None and feet[1] > 75, str(feet))
check("S14 raised hand in frame", inside(hand), str(hand))

# S17 mid f1354: hang-up medium shot at (0, 0, 0).
# Fix round 2: tightened (z 4.6/4.2 to 4.0/3.7); head + feet in frame.
# Fix round 3: tightened further (z 4.0/3.7 to 3.5/3.2); head 19.1%, feet 77.8%.
cam = mid_cam(*CAMS[17])
head = project(cam, (0, 1.85, 0))
feet = project(cam, (0, 0, 0))
check("S17 Ujangkeju head in frame", inside(head), str(head))
check("S17 Ujangkeju feet in frame", inside(feet), str(feet))
check("S17 feet below 70% (tightened, less empty mud)", feet is not None and feet[1] > 70, str(feet))
check("S17 feet below 75% (fix round 3, bottom band under 25%)", feet is not None and feet[1] > 75, str(feet))

# S18 mid f1429: Ujangkeju trudges x 2.5 -> -1, at mid x 0.75; head in frame.
# Fix round 3: tightened (z 5.5 to 3.8); feet 73.8% (was 66.6), bottom band 26%.
cam = mid_cam(*CAMS[18])
head = project(cam, (0.75, 1.85, 0))
feet = project(cam, (0.75, 0, 0))
check("S18 Ujangkeju head in frame", inside(head), str(head))
check("S18 Ujangkeju feet in frame", inside(feet), str(feet))
check("S18 feet below 70% (tightened, less empty dirt)", feet is not None and feet[1] > 70, str(feet))
# Tracking shot: the head must stay in frame at the shot start (f1379, x 2.5)
# and end (f1480, x -1) too, not only at mid.
start = CAMS[18][0]
end = CAMS[18][1]
hs = project(start, (2.5, 1.85, 0))
he = project(end, (-1.0, 1.85, 0))
check("S18 start: Ujangkeju head in frame", inside(hs), str(hs))
check("S18 end: Ujangkeju head in frame", inside(he), str(he))

# S21 mid f1680: wide shot, both heads in frame (Ujangkeju -1.2, janda 1.2).
# Fix round 2: tightened (z 6.5/6.2 to 6.2/5.9); both feet in frame, heads keep side margin.
# Fix round 3: gentle only (z 6.2/5.9 to 5.8/5.5, camera raised pos y 1.2 to 1.4,
# look y 0.9 to 1.1); heads (12.3, 36.8) and (86.4, 37.1), feet 69.2/68.4%.
# A wider pull would push the heads past the side margins; the dirt bottom
# depends on the bamboo fence (worker C item 9), not the camera.
cam = mid_cam(*CAMS[21])
h1 = project(cam, (-1.2, 1.85, 0))
h2 = project(cam, (1.2, 1.85, 0))
f1 = project(cam, (-1.2, 0, 0))
f2 = project(cam, (1.2, 0, 0))
check("S21 Ujangkeju head in frame", inside(h1), str(h1))
check("S21 janda head in frame", inside(h2), str(h2))
check("S21 heads keep 10% side margin", h1 is not None and h2 is not None and h1[0] > 10 and h2[0] < 90, f"{h1} vs {h2}")
check("S21 Ujangkeju feet in frame", inside(f1), str(f1))
check("S21 janda feet in frame", inside(f2), str(f2))
check("S21 feet below 65% (tightened, less empty dirt)", f1 is not None and f2 is not None and f1[1] > 65 and f2[1] > 65, f"{f1} vs {f2}")

# S22 mid f1752: janda close-up, head (1.2, 1.85, 0) in frame, centred.
# Fix round 1b: tightened to head + shoulders only, face ~55-65% of frame height.
cam = mid_cam(*CAMS[22])
head = project(cam, (1.2, 1.85, 0))
neck = project(cam, (1.2, 0.9, 0))
check("S22 janda head in frame", inside(head), str(head))
check("S22 head x 30-70%", head is not None and 30 <= head[0] <= 70, str(head))
check("S22 face span 50-70% of frame height", head is not None and neck is not None and 50 <= neck[1] - head[1] <= 70, f"{head} vs {neck}")

# S24 mid f1935: pockets medium shot, couple at (0.4, 0, 0) and (1.2, 0, -0.5).
# Fix round 2: tightened (z 4.8/4.4 to 4.2/3.9); both heads + feet in frame.
# Fix round 3: tightened further (z 4.2/3.9 to 3.6/3.3); Ujangkeju head (44.8, 21.9),
# feet 75.6%, janda head (75.7, 25.0), feet 70.3%.
cam = mid_cam(*CAMS[24])
h1 = project(cam, (0.4, 1.85, 0))
h2 = project(cam, (1.2, 1.85, -0.5))
f1 = project(cam, (0.4, 0, 0))
f2 = project(cam, (1.2, 0, -0.5))
check("S24 Ujangkeju head in frame", inside(h1), str(h1))
check("S24 janda head in frame", inside(h2), str(h2))
check("S24 Ujangkeju feet in frame", inside(f1), str(f1))
check("S24 janda feet in frame", inside(f2), str(f2))
check("S24 feet below 70% (tightened, less empty dirt)", f1 is not None and f1[1] > 70, str(f1))
check("S24 Ujangkeju feet below 75% (fix round 3, bottom band under 25%)", f1 is not None and f1[1] > 75, str(f1))

# S25 mid f2019: Ujangkeju at (0, 0, 0), janda moved in-frame to (1.1, 0, -0.3);
# batch 1 cut her off at the right edge. Both heads in frame, janda right of him.
# Fix round 3: tightened (z 4.6/4.3 to 3.55/3.25); Ujangkeju head (34.6, 22.3),
# feet 75.3%, janda head (83.2, 24.8), feet 71.1%.
cam = mid_cam(*CAMS[25])
h1 = project(cam, (0, 1.85, 0))
h2 = project(cam, (1.1, 1.85, -0.3))
f1 = project(cam, (0, 0, 0))
f2 = project(cam, (1.1, 0, -0.3))
check("S25 Ujangkeju head in frame", inside(h1), str(h1))
check("S25 janda head in frame", inside(h2), str(h2))
check("S25 janda head x under 90%", h2 is not None and h2[0] < 90, str(h2))
check("S25 janda right of Ujangkeju", h1 is not None and h2 is not None and h2[0] > h1[0], f"{h2} vs {h1}")
check("S25 Ujangkeju feet in frame", inside(f1), str(f1))
check("S25 janda feet in frame", inside(f2), str(f2))
check("S25 feet below 70% (tightened, less empty dirt)", f1 is not None and f1[1] > 70, str(f1))

# S26 mid f2111: sweet-talk medium-close at (0, 0, 0), phone at the ear.
# Fix round 2: pulled back and widened (z 2.2/2.0 to 2.6/2.4, fov 42 to 46)
# so the crossed fingers behind the back read. Finger design point: the
# crossed-finger X in people.ts "sweet" is design (122..140, 614..636) plus
# lean 18, centre design (149, 625). Design space is 600 wide centred on the
# anchor, SU 0.00216 m per unit, canvas top at world y 2.16:
# world x = (149 - 300) * 0.00216 = -0.326, world y = 2.16 - 625 * 0.00216 = 0.81.
# Old close-up put it at screen (13.8, 99.5), cropped at the bottom edge.
cam = mid_cam(*CAMS[26])
head = project(cam, (0, 1.85, 0))
neck = project(cam, (0, 0.9, 0))
fingers = project(cam, (-0.326, 0.81, 0))
check("S26 Ujangkeju head in frame", inside(head), str(head))
check("S26 crossed fingers inside frame", inside(fingers), str(fingers))
check("S26 crossed fingers at left frame edge (x 5-40%)", fingers is not None and 5 <= fingers[0] <= 40, str(fingers))
check("S26 crossed fingers above bottom edge (y under 95%)", fingers is not None and fingers[1] < 95, str(fingers))
check("S26 face span is medium-close, not the close-up band (35-50%)",
      head is not None and neck is not None and 35 <= neck[1] - head[1] <= 50, f"{head} vs {neck}")

# S27 mid f2205: phone card centre (0, 1.0, 0.5) near frame centre; all four
# card corners in frame. Fix round 3: tightened (z 3.4/3.2 to 3.0/2.8) against
# the empty dark bottom; card now fills 76% width, 84% height (was 65%/72%).
cam = mid_cam(*CAMS[27])
centre = project(cam, (0, 1.0, 0.5))
check("S27 phone centre near frame centre", centre is not None and abs(centre[0] - 50) < 15 and abs(centre[1] - 50) < 15, str(centre))
for name, pt in [("card top-left", (-0.45, 1.9, 0.5)), ("card top-right", (0.45, 1.9, 0.5)),
                 ("card bottom-left", (-0.45, 0.1, 0.5)), ("card bottom-right", (0.45, 0.1, 0.5))]:
    p = project(cam, pt)
    check(f"S27 {name} in frame", inside(p), str(p))
check("S27 card bottom below 85% (tightened, less empty dark bottom)",
      project(cam, (-0.45, 0.1, 0.5)) is not None and project(cam, (-0.45, 0.1, 0.5))[1] > 85,
      str(project(cam, (-0.45, 0.1, 0.5))))

# S28 mid f2284: wedding couple, both heads in frame.
# Fix round 3: tightened (z 5.0/4.6 to 3.8/3.4); Ujangkeju head (45.2, 23.3),
# feet 74.4%, janda head (82.1, 24.3), feet 72.7%. The joined hands (world
# x about 0.8, y 1.90, worker A round 2) and the arch bar (0.8, 2.55, -1.2)
# must stay in frame at the tighter framing.
cam = mid_cam(*CAMS[28])
h1 = project(cam, (0.4, 1.85, 0))
h2 = project(cam, (1.2, 1.85, 0))
f1 = project(cam, (0.4, 0, 0))
f2 = project(cam, (1.2, 0, 0))
hands = project(cam, (0.8, 1.90, 0))
arch = project(cam, (0.8, 2.55, -1.2))
check("S28 Ujangkeju head in frame", inside(h1), str(h1))
check("S28 janda head in frame", inside(h2), str(h2))
check("S28 Ujangkeju feet in frame", inside(f1), str(f1))
check("S28 janda feet in frame", inside(f2), str(f2))
check("S28 feet below 70% (tightened, less empty dirt)", f1 is not None and f1[1] > 70, str(f1))
check("S28 joined hands in frame", inside(hands), str(hands))
check("S28 arch bar in frame", inside(arch), str(arch))
check("S28 janda head x under 90%", h2 is not None and h2[0] < 90, str(h2))

# S32 mid f2581: pull-out wide, house centre (0, 1.5, 0) near frame centre,
# both SEATED heads in frame. Fix round 2: worker A rebuilt the sit, head
# centre is 220 px lower than standing (220 * 0.00216 = 0.475 m): Ujangkeju
# head centre y 1.23, head top y 1.43; janda at scale 0.95, head centre y 1.17,
# head top y 1.36. The old standing head height (1.85) no longer applies.
# End framing (f2660) is checked too: the pull-out must end readable.
# Fix round 3: REVERTED to the round-2 framing (start z 4.5, end z 6.5, look x 0).
# The tighter candidate (4.3/5.9, look x 0.2) pushed worker C's banana palms
# (trunks at x +/-2.6, z -4.2) off-frame at mid (left trunk -4.8%) and the roof
# apex to y 3.6%. At this framing both trunks read in frame at mid (3.8/96.2%)
# and end (10.0/90.0%), apex at y 6.0%, janda head top 88.1% (inside the 90%
# margin). Mid: house (50.0, 40.0), Ujangkeju head top (50.0, 42.5), janda head
# top (88.1, 43.8), feet 67.4%; end: house (50.0, 40.9), heads (50.0, 44.3) and
# (80.8, 45.3).
cam = mid_cam(*CAMS[32])
house = project(cam, (0, 1.5, 0))
h1 = project(cam, (0, 1.23, 0))
h2 = project(cam, (1.2, 1.17, 0))
apex = project(cam, (0, 4.8, -4.5))
palm_l = project(cam, (-2.6, 0, -4.2))
palm_r = project(cam, (2.6, 0, -4.2))
check("S32 house centre near frame centre", house is not None and abs(house[0] - 50) < 20 and abs(house[1] - 50) < 20, str(house))
check("S32 Ujangkeju seated head in frame", inside(h1), str(h1))
check("S32 janda seated head in frame", inside(h2), str(h2))
check("S32 mid: janda head x under 90%", h2 is not None and h2[0] < 90, str(h2))
check("S32 roof apex in frame", inside(apex), str(apex))
check("S32 left banana trunk in frame at mid", inside(palm_l), str(palm_l))
check("S32 right banana trunk in frame at mid", inside(palm_r), str(palm_r))
end = lerp_cam(*CAMS[32], 1.0)
house_e = project(end, (0, 1.5, 0))
h1e = project(end, (0, 1.23, 0))
h2e = project(end, (1.2, 1.17, 0))
palm_le = project(end, (-2.6, 0, -4.2))
palm_re = project(end, (2.6, 0, -4.2))
check("S32 end: house centre near frame centre", house_e is not None and abs(house_e[0] - 50) < 20 and abs(house_e[1] - 50) < 20, str(house_e))
check("S32 end: Ujangkeju seated head in frame", inside(h1e), str(h1e))
check("S32 end: janda seated head in frame", inside(h2e), str(h2e))
check("S32 end: seated heads in the middle band (y 35-60%)",
      h1e is not None and h2e is not None and 35 <= h1e[1] <= 60 and 35 <= h2e[1] <= 60, f"{h1e} vs {h2e}")
check("S32 end: left banana trunk in frame", inside(palm_le), str(palm_le))
check("S32 end: right banana trunk in frame", inside(palm_re), str(palm_re))

# S33 mid f2691: phone card centre (0, 1.0, 0.5) near frame centre; all four
# card corners in frame. Fix round 3: tightened (z 3.4/3.2 to 3.0/2.8) against
# the empty dark bottom; card now fills 76% width, 84% height (was 65%/72%).
# The "Lihat detail" pill (worker C item 13) must sit clear above the subtitle
# band (top edge screen y 69.8%). The pill is canvas y 720-770 on the 0.8 x 1.62 m
# screen (world y 1.81 at canvas 0 to 0.19 at canvas 1024): pill top world y 0.671
# projects to screen y 65.7%, pill BOTTOM world y 0.592 to 69.4%, clear by 0.4.
# (At world y 0.43 it would project to 77.0%, inside the band.)
cam = mid_cam(*CAMS[33])
centre = project(cam, (0, 1.0, 0.5))
check("S33 phone centre near frame centre", centre is not None and abs(centre[0] - 50) < 15 and abs(centre[1] - 50) < 15, str(centre))
for name, pt in [("card top-left", (-0.45, 1.9, 0.5)), ("card top-right", (0.45, 1.9, 0.5)),
                 ("card bottom-left", (-0.45, 0.1, 0.5)), ("card bottom-right", (0.45, 0.1, 0.5))]:
    p = project(cam, pt)
    check(f"S33 {name} in frame", inside(p), str(p))
check("S33 card bottom below 85% (tightened, less empty dark bottom)",
      project(cam, (-0.45, 0.1, 0.5)) is not None and project(cam, (-0.45, 0.1, 0.5))[1] > 85,
      str(project(cam, (-0.45, 0.1, 0.5))))
check("S33 pill top y 0.67 projects clear of the subtitle band (y under 69.8%)",
      project(cam, (0, 0.67, 0.55)) is not None and project(cam, (0, 0.67, 0.55))[1] < 69.8,
      str(project(cam, (0, 0.67, 0.55))))
check("S33 pill bottom y 0.59 projects clear of the subtitle band (y under 69.8%)",
      project(cam, (0, 0.592, 0.55)) is not None and project(cam, (0, 0.592, 0.55))[1] < 69.8,
      str(project(cam, (0, 0.592, 0.55))))

# S35 mid f2864: end card, house centre (0, 1.1, 0) in frame.
# Fix round 3: tightened (z 6.0 to 5.5), look y 1.0 to 1.2; house centre
# (50.0, 44.4), roof apex (0, 4.8, -4.5) at (50.0, 9.9) in frame, porch
# front edge at y 65.4%, steps at y 68.8%. At z 5.0 the banana palms (worker C,
# trunks at x +/-2.6, z -4.2) projected just off-frame (-1.1/101.1%); at z 5.5
# they read in frame at the edges (1.5/98.5%). The batch-1d still is rendered
# at f2905, not the mid f2864 (see section 8); the locked mid table is
# unchanged.
cam = mid_cam(*CAMS[35])
house = project(cam, (0, 1.1, 0))
roof = project(cam, (0, 4.8, -4.5))
palm_l = project(cam, (-2.6, 0, -4.2))
palm_r = project(cam, (2.6, 0, -4.2))
check("S35 house centre in frame", inside(house), str(house))
check("S35 house centre near frame centre", house is not None and abs(house[0] - 50) < 15 and abs(house[1] - 52) < 15, str(house))
check("S35 roof apex in frame", inside(roof), str(roof))
check("S35 left banana trunk in frame", inside(palm_l), str(palm_l))
check("S35 right banana trunk in frame", inside(palm_r), str(palm_r))

# ---------------- 4. pose keys: no two consecutive character shots share one ----------------
# Worker A fix round 2 pose-key table (Ujangkeju primary pose per character shot).
# S23 is "wedding" at the mid still: u = glide(0.5) = 0.5, so u < 0.5 is false.
EXPECTED_POSE = {1: ("ujangkeju", "ngambek"), 3: ("ujangkeju", "phoneHip"), 4: ("ujangkeju", "shout"),
                 5: ("ujangkeju", "carry"), 6: ("ujangkeju", "proud"),
                 7: ("ujangkeju", "fish"), 9: ("ujangkeju", "show"), 12: ("ujangkeju", "phoneListen"),
                 13: ("ujangkeju", "wise"), 14: ("ujangkeju", "wiseUp"),
                 15: ("ujangkeju", "nod"), 16: ("ujangkeju", "dismiss"), 17: ("ujangkeju", "hangup"),
                 18: ("ujangkeju", "trudge"), 20: ("ujangkeju", "hope"),
                 21: ("ujangkeju", "startle"), 22: ("janda", "tilt"), 23: ("ujangkeju", "wedding"),
                 24: ("ujangkeju", "pockets"), 25: ("ujangkeju", "scheme"),
                 26: ("ujangkeju", "sweet"), 28: ("ujangkeju", "cheer"), 29: ("ujangkeju", "foto"),
                 32: ("ujangkeju", "porch"), 34: ("ujangkeju", "pointPhone")}
parsed_poses = {}
for m in re.finditer(r"case (\d+): return \[(.*?)\];", story_src, re.DOTALL):
    sid = int(m.group(1))
    slots = {}
    for sm in re.finditer(r'role:\s*"(\w+)",\s*pose:\s*([^,}\]]+)', m.group(2)):
        names = re.findall(r'"(\w+)"', sm.group(2))
        # Ternary pose (S23 kneel/wedding): the mid still is u = 0.5, so the else branch.
        slots[sm.group(1)] = names[-1] if names else sm.group(2).strip()
    if slots:
        parsed_poses[sid] = slots
check("charSlots parses to 25 character shots", len(parsed_poses) == 25, str(sorted(parsed_poses)))
for sid, (role, pose) in EXPECTED_POSE.items():
    got = parsed_poses.get(sid, {}).get(role)
    check(f"S{sid:02d} {role} pose key is {pose}", got == pose, f"parsed {got}")
char_shots = sorted(parsed_poses)
for a, b in zip(char_shots, char_shots[1:]):
    for role in parsed_poses[a]:
        if role in parsed_poses[b]:
            check(f"S{a:02d}/S{b:02d} {role} pose differs ({parsed_poses[a][role]} vs {parsed_poses[b][role]})",
                  parsed_poses[a][role] != parsed_poses[b][role])
# Fix round 3 (no worker A pose-key table on file yet, so the check is built
# from story.ts itself): every pose key used in charSlots must be a member of
# the CharPose union declared in story.ts, so a design-rebuild typo in a slot
# fails here instead of silently drawing the wrong pose.
union_m = re.search(r"export type CharPose = ([^;]+);", story_src)
union_poses = set(re.findall(r'"(\w+)"', union_m.group(1))) if union_m else set()
check("CharPose union parses non-empty", len(union_poses) > 0, str(sorted(union_poses)))
used_poses = {pose for slots in parsed_poses.values() for pose in slots.values()}
check("every charSlots pose key is in the CharPose union", used_poses <= union_poses,
      f"unknown: {sorted(used_poses - union_poses)}")

# ---------------- 5. S29 flash peak is not on any mid still frame ----------------
# Worker C fix round 2: flash peak moved f2354 to f2370, window +/-6 (f2364-2376).
FLASH_PEAK = 2370
FLASH_HALF = 6
check("S29 flash peak f2370 is not a mid still frame", FLASH_PEAK not in MID.values(),
      f"nearest mids: {sorted(v for v in MID.values() if abs(v - FLASH_PEAK) < 60)}")
check("no mid still inside the flash window f2364-2376",
      all(not (FLASH_PEAK - FLASH_HALF <= v <= FLASH_PEAK + FLASH_HALF) for v in MID.values()),
      f"mids in window: {[v for v in MID.values() if FLASH_PEAK - FLASH_HALF <= v <= FLASH_PEAK + FLASH_HALF]}")

# ---------------- 6. Foreground (fishing reeds, road bushes/mounds) ----------------
# The positions are parsed from world.ts (the source of truth), not hardcoded
# here, so this check follows worker C's round-3 pull-in: fgReedSpots are
# [x, z, w, n] 4-tuples (w = full clump spread, n = stalk count), stalk height
# 0.7-1.0 m (top y 1.0); roadFg bushes are addVeg "bush" (height 0.5); dirt
# mounds are [x, ...].forEach((mx) ...) at z 3.2, top y about 0.16.
# Cover rule (worker C, 0.40 m silhouette half-width): a foreground point covers
# a character only if it falls inside the character's UPPER-BODY screen box
# (head-top y down to waist y 0.9 standing / 0.7 seated, head x +- 0.40 m + 3).
# A stalk crossing the legs below the waist reads as depth, not a cover, and
# points off-frame are clear. Testing the top of a vertical stalk is enough:
# the whole stalk maps to one x on the character plane, highest at the top.
# A parse that finds no tufts FAILS loudly.
def covers_upper_body(cam, fg_pt, char):
    cx, cz, head_top_y, waist_y = char
    p = project(cam, fg_pt)
    if p is None:
        return False
    head = project(cam, (cx, head_top_y, cz))
    waist = project(cam, (cx, waist_y, cz))
    if head is None or waist is None:
        return False
    l = project(cam, (cx - 0.40, head_top_y - 0.20, cz))
    r = project(cam, (cx + 0.40, head_top_y - 0.20, cz))
    if l is None or r is None:
        return False
    hw = abs(r[0] - l[0]) / 2 + 3.0
    return abs(p[0] - head[0]) <= hw and (head[1] - 5) <= p[1] <= (waist[1] + 5)

# Character mid positions from story.ts charSlots: (x, z, head-top y, waist y).
# Standing head top 1.85 * scale; seated Ujangkeju 1.43, janda 1.36 (scale 0.95).
CHARS = {
    5: [(-0.75, 0, 1.85, 0.9)],
    6: [(0, 0, 1.85, 0.9)],
    7: [(0, 0, 1.43, 0.7)],
    9: [(0, 0, 1.85, 0.9), (-1.2, -0.5, 1.76, 0.9)],
    12: [(0, 0, 1.85, 0.9)],
    14: [(0, 0, 1.85, 0.9)],
    17: [(0, 0, 1.85, 0.9)],
    18: [(0.75, 0, 1.85, 0.9)],
    21: [(-1.2, 0, 1.85, 0.9), (1.2, 0, 1.76, 0.9)],
    24: [(0.4, 0, 1.85, 0.9), (1.2, -0.5, 1.76, 0.9)],
    25: [(0, 0, 1.85, 0.9), (1.1, -0.3, 1.67, 0.9)],
    28: [(0.4, 0, 1.85, 0.9), (1.2, 0, 1.76, 0.9)],
    32: [(0, 0, 1.43, 0.7), (1.2, 0, 1.36, 0.7)],
}

world_src = open(ROOT + "/remotion/src/videos/ujangkeju/world.ts").read()
reed_m = re.search(r"const fgReedSpots[^=]*=\s*\[(.*?)\];", world_src, re.S)
reed_spots = []
if reed_m:
    reed_spots = [(float(x), float(z), float(w), int(n))
                  for x, z, w, n in re.findall(r"\[(-?[\d.]+),\s*(-?[\d.]+),\s*(-?[\d.]+),\s*(\d+)\]", reed_m.group(1))]
check("fgReedSpots parses from world.ts", len(reed_spots) > 0, str(reed_spots))
bush_m = re.findall(r'addVeg\(roadFg, "bush",\s*(-?[\d.]+),\s*0,\s*(-?[\d.]+),\s*([\d.]+),', world_src)
bush_spots = [(float(x), float(z), float(h)) for x, z, h in bush_m]
check("road bushes parse from world.ts", len(bush_spots) > 0, str(bush_spots))
mound_m = re.search(r"\[(-?[\d.]+),\s*(-?[\d.]+)\]\.forEach\(\(mx\) => \{\s*\n\s*const mound", world_src)
mound_xs = [float(x) for x in mound_m.group(1, 2)] if mound_m else []
mound_z = 3.2
check("road mounds parse from world.ts", len(mound_xs) > 0, str(mound_xs))

# Fishing reeds at every fishing mid: no clump point (centre and both edges
# x +- w, top y 1.0) covers a character's upper body. The right anchor is +0.2,
# not 0.0: x 0.0 covered the character in the medium shots (worker C), so the
# clump sits at the edge. The S09 middle tuft (-0.69) sits in the gap between
# the two men; its right edge projects onto Ujangkeju's shin below the waist,
# which the upper-body rule allows.
for sid in (5, 6, 7, 9, 12, 14, 17):
    camx = mid_cam(*CAMS[sid])
    for x, z, w, n in reed_spots:
        for edge in (x - w, x, x + w):
            pt = project(camx, (edge, 1.0, z))
            covered = any(covers_upper_body(camx, (edge, 1.0, z), ch) for ch in CHARS[sid])
            check(f"S{sid:02d} reed x={x} z={z} edge {edge:+.2f} top clear of upper body",
                  not covered, str(pt))
# S05 reads the reeds at both corners at mid (left clump right edge just in
# frame left, middle tuft in frame right); S07 reads the right clump at the
# right edge. The medium shots (S06/S12/S14/S17) are fixed by the cameras
# alone (feet 76-78%); their reeds project off-frame right at mid.
cam05 = mid_cam(*CAMS[5])
left_top = project(cam05, (-1.7 + 0.25, 1.0, 2.6))
check("S05 left reed clump right edge in frame at the left corner",
      left_top is not None and 0 <= left_top[0] <= 15, str(left_top))
mid_top = project(cam05, (-0.69 - 0.05, 1.0, 2.6))
check("S05 middle tuft left edge in frame at the right corner",
      mid_top is not None and 80 <= mid_top[0] <= 100, str(mid_top))
cam07 = mid_cam(*CAMS[7])
right_top = project(cam07, (0.2 - 0.15, 1.0, 2.6))
check("S07 right reed clump left edge in frame at the right edge",
      right_top is not None and 85 <= right_top[0] <= 100, str(right_top))
# Road bushes and mounds at the S18 mid: no bush/mound top covers the character.
# At the S18 mid the three bushes and both mounds project off-frame or below
# the frame (the (1.2, 2.9) bush top is at screen y 115); the S18 bottom is
# fixed by the camera (feet 73.2%), and the bushes read only during the track.
cam18 = mid_cam(*CAMS[18])
for x, z, h in bush_spots:
    pt = project(cam18, (x, h, z))
    covered = any(covers_upper_body(cam18, (x, h, z), ch) for ch in CHARS[18])
    check(f"S18 bush x={x} z={z} top clear of upper body", not covered, str(pt))
for mx in mound_xs:
    pm = project(cam18, (mx, 0.16, mound_z))
    covered = any(covers_upper_body(cam18, (mx, 0.16, mound_z), ch) for ch in CHARS[18])
    check(f"S18 mound x={mx} z={mound_z} top clear of upper body", not covered, str(pm))
# Tracking shots: the reeds/bushes must not cover the character at the shot
# start and end either, not only at mid.
for tag, camx, chars, spots, top_y in [
    ("S05 start", CAMS[5][0], [(-2.5, 0, 1.85, 0.9)],
     [(x, z) for x, z, w, n in reed_spots], 1.0),
    ("S05 end", CAMS[5][1], [(1.0, 0, 1.85, 0.9)],
     [(x, z) for x, z, w, n in reed_spots], 1.0),
    ("S18 start", CAMS[18][0], [(2.5, 0, 1.85, 0.9)],
     [(x, z) for x, z, h in bush_spots], 0.5),
    ("S18 end", CAMS[18][1], [(-1.0, 0, 1.85, 0.9)],
     [(x, z) for x, z, h in bush_spots], 0.5),
]:
    for x, z in spots:
        pt = project(camx, (x, top_y, z))
        covered = any(covers_upper_body(camx, (x, top_y, z), ch) for ch in chars)
        check(f"{tag} fg x={x} z={z} top clear of upper body", not covered, str(pt))

# ---------------- 7. Yard foreground (S21-S28, S32, S35) ----------------
# Yard foreground (world.ts): two bamboo fence posts at x -1.2 / -0.5, z 2.6,
# 1.4 m tall (parsed below), and the banana palms flanking the house at
# (+/-2.6, -4.2), height 5.0, parsed from the yardVeg forEach (the round-2
# foreground palms at z 2.6 were REMOVED: a palm there covers a character at
# every visible position). The (-0.5) post reads in frame in the gap between
# the couple in S21 and at the left edge in S32/S35; the (-1.2) post is a sliver
# off-frame left in most yard shots. The posts must not cover a character's
# upper body at any yard mid (or at the S32 end). The palms are background
# (z -4.2, behind the house), so they cannot cover the couple; they are checked
# in-frame in the S32/S35 sections above, and here the parse is tied to those
# values: the flanking pair (+/-2.6, -4.2, 5.0) must be present in world.ts.
post_m = re.search(r"\[(-?[\d.]+),\s*(-?[\d.]+)\]\.forEach\(\(fx\) => \{\s*\n\s*const fgPost", world_src)
post_xs = [float(x) for x in post_m.group(1, 2)] if post_m else []
check("yard fg posts parse from world.ts", len(post_xs) > 0, str(post_xs))
post_pos = re.search(r"fgPost\.position\.set\(fx,\s*([\d.]+),\s*([\d.]+)\)", world_src)
post_h = re.search(r"new THREE\.CylinderGeometry\(0\.06, 0\.07, ([\d.]+), 6\), bambooMat\)", world_src)
post_z = float(post_pos.group(2)) if post_pos else 2.6
post_top_y = (float(post_pos.group(1)) + float(post_h.group(1)) / 2) if post_pos and post_h else 1.4
check("yard fg post z is 2.6", post_z == 2.6, str(post_z))
check("yard fg post top y is 1.4", post_top_y == 1.4, str(post_top_y))
palm_m = re.search(r"(\[\[[^\n]*?\]\])\.forEach\(\(\[x, z, h\], i\) => addVeg\(yardVeg, \"palm\"", world_src)
palm_spots = []
if palm_m:
    palm_spots = [(float(x), float(z), float(h))
                  for x, z, h in re.findall(r"\[(-?[\d.]+),\s*(-?[\d.]+),\s*(-?[\d.]+)\]", palm_m.group(1))]
check("yardVeg palms parse from world.ts", len(palm_spots) > 0, str(palm_spots))
check("yardVeg palms include the flanking pair (+/-2.6, -4.2, 5.0)",
      (-2.6, -4.2, 5.0) in palm_spots and (2.6, -4.2, 5.0) in palm_spots, str(palm_spots))
for sid in (21, 24, 25, 28):
    camx = mid_cam(*CAMS[sid])
    for fx in post_xs:
        pt = project(camx, (fx, post_top_y, post_z))
        covered = any(covers_upper_body(camx, (fx, post_top_y, post_z), ch) for ch in CHARS[sid])
        check(f"S{sid:02d} yard fg post x={fx} top clear of upper body", not covered, str(pt))
cam32m = mid_cam(*CAMS[32])
cam32e = lerp_cam(*CAMS[32], 1.0)
for tag, camx in [("mid", cam32m), ("end", cam32e)]:
    for fx in post_xs:
        pt = project(camx, (fx, post_top_y, post_z))
        covered = any(covers_upper_body(camx, (fx, post_top_y, post_z), ch) for ch in CHARS[32])
        check(f"S32 {tag}: yard fg post x={fx} top clear of upper body", not covered, str(pt))

# ---------------- 8. S35 late frame (batch-1d workflow deviation) ----------------
# The end card cannot be verified from the mid still f2864 (the CTA fade
# starts f2895). The batch-1d workflow renders the S35 still at f2905
# instead. The LOCKED frame table in story.ts / STORYBOARD.md is NOT changed
# (S35 mid stays f2864 there); this is a workflow-only deviation. f2905 must
# sit inside S35 (f2818-2910) and after the CTA fade start f2895.
CTA_FADE_START = 2895
LATE_S35 = 2905
s35 = [s for s in shots if s[0] == 35][0]
check("S35 late frame f2905 is inside S35", s35[1] <= LATE_S35 < s35[2], f"f{s35[1]}-{s35[2]}")
check("S35 late frame f2905 is after the CTA fade start f2895", LATE_S35 > CTA_FADE_START,
      f"fade starts f{CTA_FADE_START}")
check("S35 locked mid f2864 is unchanged in the frame table", MID[35] == 2864, str(MID[35]))

print()
if FAILURES:
    print(f"{len(FAILURES)} CHECK(S) FAILED: {FAILURES}")
    sys.exit(1)
print("ALL PROJ CHECKS PASS")

