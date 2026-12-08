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
    5: (((-3.5, 1.2, 5.5), (-2, 0.9, 0), 52), ((0.5, 1.2, 5.5), (1.5, 0.9, 0), 52)),
    6: (((-0.5, 1.2, 4.8), (0, 0.9, 0), 52), ((-0.4, 1.2, 4.4), (0, 0.9, 0), 52)),
    9: (((-0.8, 1.2, 5.0), (-0.4, 0.9, 0), 54), ((-0.7, 1.2, 4.6), (-0.4, 0.9, 0), 54)),
    18: (((3.5, 1.2, 5.5), (2, 0.9, 0), 52), ((-0.5, 1.2, 5.5), (-1.5, 0.9, 0), 52)),
    21: (((-0.5, 1.2, 6.5), (0, 0.9, 0), 54), ((-0.4, 1.2, 6.2), (0, 0.9, 0), 54)),
    22: (((0.6, 1.6, 2.2), (1.2, 1.6, 0), 42), ((0.6, 1.6, 2.0), (1.2, 1.6, 0), 42)),
    25: (((-0.4, 1.2, 4.6), (0.3, 0.9, 0), 54), ((-0.3, 1.2, 4.3), (0.3, 0.9, 0), 54)),
    28: (((-0.5, 1.2, 5.0), (0.5, 0.9, 0), 52), ((-0.4, 1.2, 4.6), (0.5, 0.9, 0), 52)),
    32: (((0, 1.4, 4.5), (0, 1.0, 0), 52), ((0, 1.9, 7.0), (0, 1.1, -1), 56)),
    35: (((0, 1.5, 6.0), (0, 1.0, 0), 52), ((0, 1.5, 6.0), (0, 1.0, 0), 52)),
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

# S05 mid f370: Ujangkeju walks x -2.5 -> +1, at mid x -0.75; head in frame.
cam = mid_cam(*CAMS[5])
head = project(cam, (-0.75, 1.85, 0))
feet = project(cam, (-0.75, 0, 0))
check("S05 Ujangkeju head in frame", inside(head), str(head))
check("S05 Ujangkeju feet in frame", inside(feet), str(feet))

# S06 mid f452: pede medium shot, head + KDM chest (0, 0.9, 0) in frame.
cam = mid_cam(*CAMS[6])
head = project(cam, (0, 1.85, 0))
chest = project(cam, (0, 0.9, 0))
check("S06 Ujangkeju head in frame", inside(head), str(head))
check("S06 KDM chest in frame", inside(chest), str(chest))

# S09 mid f711: two-shot, both heads in frame (Ujangkeju 0, tetangga -1.2).
cam = mid_cam(*CAMS[9])
h1 = project(cam, (0, 1.85, 0))
h2 = project(cam, (-1.2, 1.85, -0.5))
check("S09 Ujangkeju head in frame", inside(h1), str(h1))
check("S09 tetangga head in frame", inside(h2), str(h2))
check("S09 tetangga left of Ujangkeju", h1 is not None and h2 is not None and h2[0] < h1[0], f"{h2} vs {h1}")

# S18 mid f1429: Ujangkeju trudges x 2.5 -> -1, at mid x 0.75; head in frame.
cam = mid_cam(*CAMS[18])
head = project(cam, (0.75, 1.85, 0))
check("S18 Ujangkeju head in frame", inside(head), str(head))

# S21 mid f1680: wide shot, both heads in frame (Ujangkeju -1.2, janda 1.2).
cam = mid_cam(*CAMS[21])
h1 = project(cam, (-1.2, 1.85, 0))
h2 = project(cam, (1.2, 1.85, 0))
check("S21 Ujangkeju head in frame", inside(h1), str(h1))
check("S21 janda head in frame", inside(h2), str(h2))

# S22 mid f1752: janda close-up, head (1.2, 1.85, 0) in frame, centred.
# Fix round 1b: tightened to head + shoulders only, face ~55-65% of frame height.
cam = mid_cam(*CAMS[22])
head = project(cam, (1.2, 1.85, 0))
neck = project(cam, (1.2, 0.9, 0))
check("S22 janda head in frame", inside(head), str(head))
check("S22 head x 30-70%", head is not None and 30 <= head[0] <= 70, str(head))
check("S22 face span 50-70% of frame height", head is not None and neck is not None and 50 <= neck[1] - head[1] <= 70, f"{head} vs {neck}")

# S25 mid f2019: Ujangkeju at (0, 0, 0), janda moved in-frame to (1.1, 0, -0.3);
# batch 1 cut her off at the right edge. Both heads in frame, janda right of him.
cam = mid_cam(*CAMS[25])
h1 = project(cam, (0, 1.85, 0))
h2 = project(cam, (1.1, 1.85, -0.3))
check("S25 Ujangkeju head in frame", inside(h1), str(h1))
check("S25 janda head in frame", inside(h2), str(h2))
check("S25 janda head x under 90%", h2 is not None and h2[0] < 90, str(h2))
check("S25 janda right of Ujangkeju", h1 is not None and h2 is not None and h2[0] > h1[0], f"{h2} vs {h1}")

# S28 mid f2284: wedding couple, both heads in frame.
cam = mid_cam(*CAMS[28])
h1 = project(cam, (0.4, 1.85, 0))
h2 = project(cam, (1.2, 1.85, 0))
check("S28 Ujangkeju head in frame", inside(h1), str(h1))
check("S28 janda head in frame", inside(h2), str(h2))

# S32 mid f2581: pull-out wide, house centre (0, 1.5, 0) near frame centre,
# both heads in frame.
cam = mid_cam(*CAMS[32])
house = project(cam, (0, 1.5, 0))
h1 = project(cam, (0, 1.85, 0))
h2 = project(cam, (1.2, 1.85, 0))
check("S32 house centre near frame centre", house is not None and abs(house[0] - 50) < 20 and abs(house[1] - 50) < 20, str(house))
check("S32 Ujangkeju head in frame", inside(h1), str(h1))
check("S32 janda head in frame", inside(h2), str(h2))

# S35 mid f2864: end card, house centre (0, 1.1, 0) in frame.
cam = mid_cam(*CAMS[35])
house = project(cam, (0, 1.1, 0))
check("S35 house centre in frame", inside(house), str(house))

print()
if FAILURES:
    print(f"{len(FAILURES)} CHECK(S) FAILED: {FAILURES}")
    sys.exit(1)
print("ALL PROJ CHECKS PASS")
