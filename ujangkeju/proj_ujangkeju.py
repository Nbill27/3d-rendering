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
    3: (((-0.2, 1.6, 2.2), (0.4, 1.6, 0), 42), ((-0.2, 1.6, 2.0), (0.4, 1.6, 0), 42)),
    5: (((-3.5, 1.2, 5.5), (-2, 0.9, 0), 52), ((0.5, 1.2, 5.5), (1.5, 0.9, 0), 52)),
    6: (((-0.5, 1.2, 4.2), (0, 0.9, 0), 52), ((-0.4, 1.2, 3.9), (0, 0.9, 0), 52)),
    9: (((-0.8, 1.2, 4.6), (-0.4, 0.9, 0), 54), ((-0.7, 1.2, 4.2), (-0.4, 0.9, 0), 54)),
    12: (((-0.3, 1.2, 4.0), (0, 0.9, 0), 50), ((-0.2, 1.2, 3.7), (0, 0.9, 0), 50)),
    14: (((-0.3, 1.2, 4.0), (0, 0.9, 0), 50), ((-0.2, 1.2, 3.7), (0, 0.9, 0), 50)),
    17: (((-0.3, 1.2, 4.0), (0, 0.9, 0), 50), ((-0.2, 1.2, 3.7), (0, 0.9, 0), 50)),
    18: (((3.5, 1.2, 5.5), (2, 0.9, 0), 52), ((-0.5, 1.2, 5.5), (-1.5, 0.9, 0), 52)),
    21: (((-0.5, 1.2, 6.2), (0, 0.9, 0), 54), ((-0.4, 1.2, 5.9), (0, 0.9, 0), 54)),
    22: (((0.6, 1.6, 2.2), (1.2, 1.6, 0), 42), ((0.6, 1.6, 2.0), (1.2, 1.6, 0), 42)),
    24: (((-0.3, 1.2, 4.2), (0.5, 0.9, 0), 52), ((-0.2, 1.2, 3.9), (0.5, 0.9, 0), 52)),
    25: (((-0.4, 1.2, 4.6), (0.3, 0.9, 0), 54), ((-0.3, 1.2, 4.3), (0.3, 0.9, 0), 54)),
    26: (((-0.2, 1.6, 2.6), (0, 1.6, 0), 46), ((-0.2, 1.6, 2.4), (0, 1.6, 0), 46)),
    28: (((-0.5, 1.2, 5.0), (0.5, 0.9, 0), 52), ((-0.4, 1.2, 4.6), (0.5, 0.9, 0), 52)),
    32: (((0, 1.4, 4.5), (0, 1.0, 0), 52), ((0, 1.9, 6.5), (0, 0.9, -1), 56)),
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
cam = mid_cam(*CAMS[5])
head = project(cam, (-0.75, 1.85, 0))
feet = project(cam, (-0.75, 0, 0))
check("S05 Ujangkeju head in frame", inside(head), str(head))
check("S05 Ujangkeju feet in frame", inside(feet), str(feet))

# S06 mid f452: pede medium shot, head + KDM chest (0, 0.9, 0) in frame.
# Fix round 2: tightened (z 4.8/4.4 to 4.2/3.9); feet must stay in frame.
cam = mid_cam(*CAMS[6])
head = project(cam, (0, 1.85, 0))
chest = project(cam, (0, 0.9, 0))
feet = project(cam, (0, 0, 0))
check("S06 Ujangkeju head in frame", inside(head), str(head))
check("S06 KDM chest in frame", inside(chest), str(chest))
check("S06 Ujangkeju feet in frame", inside(feet), str(feet))
check("S06 feet below 70% (tightened, less empty mud)", feet is not None and feet[1] > 70, str(feet))

# S09 mid f711: two-shot, both heads in frame (Ujangkeju 0, tetangga -1.2).
# Fix round 2: tightened (z 5.0/4.6 to 4.6/4.2); both feet in frame.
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

# S12 mid f1015: listening medium shot at (0, 0, 0).
# Fix round 2: tightened (z 4.6/4.2 to 4.0/3.7); head + feet in frame.
cam = mid_cam(*CAMS[12])
head = project(cam, (0, 1.85, 0))
feet = project(cam, (0, 0, 0))
check("S12 Ujangkeju head in frame", inside(head), str(head))
check("S12 Ujangkeju feet in frame", inside(feet), str(feet))
check("S12 feet below 70% (tightened, less empty mud)", feet is not None and feet[1] > 70, str(feet))

# S14 mid f1165: wise medium shot at (0, 0, 0), hand raised.
# Fix round 2: tightened (z 4.6/4.2 to 4.0/3.7); head + feet in frame.
cam = mid_cam(*CAMS[14])
head = project(cam, (0, 1.85, 0))
feet = project(cam, (0, 0, 0))
check("S14 Ujangkeju head in frame", inside(head), str(head))
check("S14 Ujangkeju feet in frame", inside(feet), str(feet))
check("S14 feet below 70% (tightened, less empty mud)", feet is not None and feet[1] > 70, str(feet))

# S17 mid f1354: hang-up medium shot at (0, 0, 0).
# Fix round 2: tightened (z 4.6/4.2 to 4.0/3.7); head + feet in frame.
cam = mid_cam(*CAMS[17])
head = project(cam, (0, 1.85, 0))
feet = project(cam, (0, 0, 0))
check("S17 Ujangkeju head in frame", inside(head), str(head))
check("S17 Ujangkeju feet in frame", inside(feet), str(feet))
check("S17 feet below 70% (tightened, less empty mud)", feet is not None and feet[1] > 70, str(feet))

# S18 mid f1429: Ujangkeju trudges x 2.5 -> -1, at mid x 0.75; head in frame.
cam = mid_cam(*CAMS[18])
head = project(cam, (0.75, 1.85, 0))
check("S18 Ujangkeju head in frame", inside(head), str(head))

# S21 mid f1680: wide shot, both heads in frame (Ujangkeju -1.2, janda 1.2).
# Fix round 2: tightened (z 6.5/6.2 to 6.2/5.9); both feet in frame, heads keep side margin.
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

# S25 mid f2019: Ujangkeju at (0, 0, 0), janda moved in-frame to (1.1, 0, -0.3);
# batch 1 cut her off at the right edge. Both heads in frame, janda right of him.
cam = mid_cam(*CAMS[25])
h1 = project(cam, (0, 1.85, 0))
h2 = project(cam, (1.1, 1.85, -0.3))
check("S25 Ujangkeju head in frame", inside(h1), str(h1))
check("S25 janda head in frame", inside(h2), str(h2))
check("S25 janda head x under 90%", h2 is not None and h2[0] < 90, str(h2))
check("S25 janda right of Ujangkeju", h1 is not None and h2 is not None and h2[0] > h1[0], f"{h2} vs {h1}")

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

# S28 mid f2284: wedding couple, both heads in frame.
cam = mid_cam(*CAMS[28])
h1 = project(cam, (0.4, 1.85, 0))
h2 = project(cam, (1.2, 1.85, 0))
check("S28 Ujangkeju head in frame", inside(h1), str(h1))
check("S28 janda head in frame", inside(h2), str(h2))

# S32 mid f2581: pull-out wide, house centre (0, 1.5, 0) near frame centre,
# both SEATED heads in frame. Fix round 2: worker A rebuilt the sit, head
# centre is 220 px lower than standing (220 * 0.00216 = 0.475 m): Ujangkeju
# head centre y 1.23, head top y 1.43; janda at scale 0.95, head centre y 1.17,
# head top y 1.36. The old standing head height (1.85) no longer applies.
# End framing (f2660) is checked too: the pull-out must end readable.
cam = mid_cam(*CAMS[32])
house = project(cam, (0, 1.5, 0))
h1 = project(cam, (0, 1.23, 0))
h2 = project(cam, (1.2, 1.17, 0))
check("S32 house centre near frame centre", house is not None and abs(house[0] - 50) < 20 and abs(house[1] - 50) < 20, str(house))
check("S32 Ujangkeju seated head in frame", inside(h1), str(h1))
check("S32 janda seated head in frame", inside(h2), str(h2))
end = lerp_cam(*CAMS[32], 1.0)
house_e = project(end, (0, 1.5, 0))
h1e = project(end, (0, 1.23, 0))
h2e = project(end, (1.2, 1.17, 0))
check("S32 end: house centre near frame centre", house_e is not None and abs(house_e[0] - 50) < 20 and abs(house_e[1] - 50) < 20, str(house_e))
check("S32 end: Ujangkeju seated head in frame", inside(h1e), str(h1e))
check("S32 end: janda seated head in frame", inside(h2e), str(h2e))
check("S32 end: seated heads in the middle band (y 35-60%)",
      h1e is not None and h2e is not None and 35 <= h1e[1] <= 60 and 35 <= h2e[1] <= 60, f"{h1e} vs {h2e}")

# S35 mid f2864: end card, house centre (0, 1.1, 0) in frame.
cam = mid_cam(*CAMS[35])
house = project(cam, (0, 1.1, 0))
check("S35 house centre in frame", inside(house), str(house))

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

# ---------------- 5. S29 flash peak is not on any mid still frame ----------------
# Worker C fix round 2: flash peak moved f2354 to f2370, window +/-6 (f2364-2376).
FLASH_PEAK = 2370
FLASH_HALF = 6
check("S29 flash peak f2370 is not a mid still frame", FLASH_PEAK not in MID.values(),
      f"nearest mids: {sorted(v for v in MID.values() if abs(v - FLASH_PEAK) < 60)}")
check("no mid still inside the flash window f2364-2376",
      all(not (FLASH_PEAK - FLASH_HALF <= v <= FLASH_PEAK + FLASH_HALF) for v in MID.values()),
      f"mids in window: {[v for v in MID.values() if FLASH_PEAK - FLASH_HALF <= v <= FLASH_PEAK + FLASH_HALF]}")

# ---------------- 6. S05/S18 foreground sits outside the central 60% ----------------
# Worker C fix round 2 positions (world.ts): S05 reeds at (+/-2.7, 2.6) and
# (+/-2.9, 3.1), stalks 0.7-1.0 m; S18 road bushes at (+/-2.4, 2.9), height 0.5,
# dirt mounds at (+/-2.4, 3.2). Base and top of each tuft must project outside
# the central 60% of frame width (screen x under 20 or over 80) at the mid still.
def outside_central(p):
    return p is not None and (p[0] < 20 or p[0] > 80)

cam05 = mid_cam(*CAMS[5])
for x, z, top in [(-2.7, 2.6, 0.85), (2.7, 2.6, 0.85), (-2.9, 3.1, 0.85), (2.9, 3.1, 0.85)]:
    pb = project(cam05, (x, 0, z))
    pt = project(cam05, (x, top, z))
    check(f"S05 reed x={x} z={z} base outside central 60%", outside_central(pb), str(pb))
    check(f"S05 reed x={x} z={z} top outside central 60%", outside_central(pt), str(pt))
cam18 = mid_cam(*CAMS[18])
for x, z, top in [(-2.4, 2.9, 0.5), (2.4, 2.9, 0.5), (-2.4, 3.2, 0.3), (2.4, 3.2, 0.3)]:
    pb = project(cam18, (x, 0, z))
    pt = project(cam18, (x, top, z))
    check(f"S18 bush/mound x={x} z={z} base outside central 60%", outside_central(pb), str(pb))
    check(f"S18 bush/mound x={x} z={z} top outside central 60%", outside_central(pt), str(pt))

print()
if FAILURES:
    print(f"{len(FAILURES)} CHECK(S) FAILED: {FAILURES}")
    sys.exit(1)
print("ALL PROJ CHECKS PASS")
