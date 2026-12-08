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
  (hat top y ~1.85, feet y 0, anchor at charSlots(f)). The OLD-cast drawn
  head (worker A lift, fix round 1e) sits lower: Ujangkeju head top 1.684 m,
  chin 1.206 m, head centre 1.445 m; janda head top 1.641 m at scale 0.95;
  tetangga head top 1.532 m at scale 0.95; seated head centres 0.873/0.844 m
  (Ujangkeju/janda). The 1.85 point in the "head in frame" checks is the top
  of the person (hat top), so it stays as the conservative upper bound; the
  S03 face-span check measures the TRUE face (head top 1.684 to chin 1.206),
  corrected in fix round 1e after batch 1d QA measured the face at 32%, not
  the round-2 claim of 55% (which measured head-top-to-neck).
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
    3: (((0.28, 1.37, 1.27), (0.28, 1.37, 0), 42), ((0.28, 1.37, 1.21), (0.28, 1.37, 0), 42)),
    4: (((-0.3, 1.2, 3.6), (0.4, 0.9, 0), 50), ((-0.2, 1.2, 3.3), (0.4, 0.9, 0), 50)),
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
    24: (((-0.3, 1.2, 3.4), (0.5, 0.9, 0), 52), ((-0.2, 1.2, 3.1), (0.5, 0.9, 0), 52)),
    25: (((-0.4, 1.2, 3.55), (0.3, 0.9, 0), 54), ((-0.3, 1.2, 3.25), (0.3, 0.9, 0), 54)),
    26: (((-0.2, 1.2, 3.2), (0, 1.2, 0), 44), ((-0.2, 1.2, 3.0), (0, 1.2, 0), 44)),
    27: (((0, 1.1, 3.0), (0, 1.0, 0.5), 48), ((0, 1.1, 2.8), (0, 1.0, 0.5), 48)),
    28: (((-0.5, 1.2, 3.5), (0.5, 0.9, 0), 52), ((-0.4, 1.2, 3.1), (0.5, 0.9, 0), 52)),
    32: (((0, 1.4, 6.0), (0, 1.0, 0), 52), ((0, 1.9, 7.5), (0, 0.9, -1), 56)),
    33: (((0, 1.1, 3.0), (0, 1.0, 0.5), 48), ((0, 1.1, 2.8), (0, 1.0, 0.5), 48)),
    35: (((0, 1.5, 5.5), (0, 1.3, 0), 52), ((0, 1.5, 5.5), (0, 1.3, 0), 52)),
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

# S03 mid f182: fix round 1e TRUE close-up, Ujangkeju at (0.4, 0, 0).
# Batch 1d QA measured the face at about 32%, NOT the round-2 claim of 55%
# (that claim measured head-top-to-neck, 1.85 to 0.9). The check now measures
# the TRUE face: head top to chin. Old-cast geometry (worker A lift): the
# phoneHip pose tilts the head -10 deg, so the head centre is at world
# (0.275, 1.445), head top (0.233, 1.684), chin (0.317, 1.206). The camera
# was re-aimed at that head (look (0.28, 1.37, 0), z 1.27/1.21): TRUE face
# span 50.2% at mid (49.0% start, 51.4% end), head fully in frame
# (3.8/94.4% mid, 2.7/95.5% end), chin (57.0, 67.2) clear of the subtitle
# band (top 69.8%). The band stays 50-70%: this is a correction of a
# measurement 1d QA proved wrong, not a weakening. The phone at his right
# ear sat entirely off-frame in the true close-up (centre 117.6%, left edge
# 106.7%), so the phoneHip pose now tucks the close-up phone against the
# ear/jaw (design centre (370, hc + 30), coordinator addendum): left edge
# 89.8%, centre 100.6%, about half the phone reads at the right frame edge.
cam = mid_cam(*CAMS[3])
head = project(cam, (0.275, 1.445, 0))
head_top = project(cam, (0.233, 1.684, 0))
chin = project(cam, (0.317, 1.206, 0))
head_l = project(cam, (0.033, 1.445, 0))
head_r = project(cam, (0.518, 1.445, 0))
phone_l = project(cam, (0.493, 1.391, 0))
phone_c = project(cam, (0.551, 1.391, 0))
check("S03 Ujangkeju head in frame", inside(head), str(head))
check("S03 head x 30-70%", head is not None and 30 <= head[0] <= 70, str(head))
check("S03 head y 10-50%", head is not None and 10 <= head[1] <= 50, str(head))
check("S03 TRUE face span 50-70% of frame height (head top 1.684 to chin 1.206)",
      head_top is not None and chin is not None and 50 <= chin[1] - head_top[1] <= 70,
      f"{head_top} vs {chin}")
check("S03 head left edge in frame with margin", head_l is not None and head_l[0] >= 2, str(head_l))
check("S03 head right edge in frame with margin", head_r is not None and head_r[0] <= 98, str(head_r))
check("S03 chin clear of the subtitle band (y under 69.8%)", chin is not None and chin[1] < 69.8, str(chin))
check("S03 close-up phone left edge in frame (x under 98%)", phone_l is not None and phone_l[0] <= 98, str(phone_l))
check("S03 close-up phone centre at the right edge (x under 105%)", phone_c is not None and phone_c[0] <= 105, str(phone_c))

# S04 mid f263: fix round 1e, wider MEDIUM (was a face close-up identical to
# S03). The S03/S04 near-duplicate is broken by framing: S03 is a true 50%
# face close-up, S04 a medium at z 3.6/3.3, fov 50, look y 0.9. Mid
# (old-cast head: centre (0.5, 1.449), top (0.534, 1.689), chin (0.466, 1.209)):
# head top (57.2, 25.7), TRUE face span 14.9%, feet 76.7%, finger tip
# (77.8, 37.0), phone (36.8, 32.8), KDM text (52.6, 44.3), all in frame.
cam = mid_cam(*CAMS[4])
head = project(cam, (0.5, 1.449, 0))
head_top = project(cam, (0.534, 1.689, 0))
chin = project(cam, (0.466, 1.209, 0))
feet = project(cam, (0.4, 0, 0))
finger = project(cam, (0.931, 1.329, 0))
phone = project(cam, (0.158, 1.456, 0))
check("S04 Ujangkeju head in frame", inside(head), str(head))
check("S04 Ujangkeju feet in frame", inside(feet), str(feet))
check("S04 feet below 70% (medium, less empty room)", feet is not None and feet[1] > 70, str(feet))
check("S04 TRUE face span is a medium, not the close-up band (under 25%)",
      head_top is not None and chin is not None and chin[1] - head_top[1] < 25,
      f"{head_top} vs {chin}")
check("S04 pointing finger in frame", inside(finger), str(finger))
check("S04 phone at the ear in frame", inside(phone), str(phone))
# S03/S04 framings differ: S03 is a true close-up (face span 50-70%),
# S04 a medium (face span under 25%). The two consecutive shots must not
# read as the same framing.
s03_cam = mid_cam(*CAMS[3])
s03_top = project(s03_cam, (0.233, 1.684, 0))
s03_chin = project(s03_cam, (0.317, 1.206, 0))
check("S03/S04 framings differ (S03 face span 50-70%, S04 under 25%)",
      s03_top is not None and s03_chin is not None and head_top is not None and chin is not None
      and 50 <= s03_chin[1] - s03_top[1] <= 70 and chin[1] - head_top[1] < 25,
      f"S03 {s03_chin[1] - s03_top[1]:.1f}% vs S04 {chin[1] - head_top[1]:.1f}%")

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
# Fix round 1e: the bank bucket must read FULLY in frame, not just its centre.
# The bucket centre is (0.40, 0.16, 0.7), radius 0.22, top y 0.32, so its
# right edge / rim is at world x 0.62/0.645. Before the move (centre 0.85,
# right edge 1.07) the right top projected to (121.4, 71.8): CROPPED at the
# right edge (batch 1d). A camera pan is geometrically blocked (the right reed
# clump swings 2.5x faster than the bucket); the fix was world.ts moving the
# bucket group x 0.6 to 0.15 (centre 0.40), coordinator addendum.
# This check stays strict so a future crop is not encoded as passing.
bucket_rt = project(cam, (0.62, 0.32, 0.7))
bucket_rim = project(cam, (0.645, 0.32, 0.7))
check("S06 bank bucket right edge fully in frame (x under 98%)",
      bucket_rt is not None and bucket_rt[0] <= 98, str(bucket_rt))
check("S06 bank bucket rim fully in frame (x under 98%)",
      bucket_rim is not None and bucket_rim[0] <= 98, str(bucket_rim))

# S07 mid f530: seated on the bank at (0, 0, 0), head centre y 0.873 (old-cast
# sit, worker A lift; was 1.23 in the round-2 sit), head top y 1.108 (was 1.43),
# feet forward at (0, 0.08, 0.3). Fix round 3: tightened (z 4.6/4.3 to 4.05/3.75);
# head top 44.6%, feet 73.3%. The float (0.2, 0.04, -2.5) must stay in frame (he stares
# at it) and the bank bucket (0.40, 0.16, 0.7) must not be pushed off the
# right edge (its centre projects to x 99.6 at this framing; tighter would crop it).
cam = mid_cam(*CAMS[7])
head = project(cam, (0, 1.108, 0))
feet = project(cam, (0, 0.08, 0.3))
float_pt = project(cam, (0.2, 0.04, -2.5))
bucket = project(cam, (0.40, 0.16, 0.7))
check("S07 Ujangkeju seated head in frame", inside(head), str(head))
check("S07 Ujangkeju feet in frame", inside(feet), str(feet))
check("S07 feet below 70% (tightened, less empty mud)", feet is not None and feet[1] > 70, str(feet))
check("S07 float in frame", inside(float_pt), str(float_pt))
check("S07 bank bucket in frame (right edge)", inside(bucket), str(bucket))
# Fix round 1e: the bucket CENTRE check above passed at (99.6, 73.6) while the
# bucket was cropped: its old right edge (world x 1.07, top y 0.32) projected to
# (111.1, 68.7) and the rim (1.095) to about (112.6, 68.7). The round-3 note
# "stays in" measured only the centre. The bucket is now at centre x 0.40
# (world.ts group x 0.15, coordinator addendum), right edge 0.62.
bucket_rt = project(cam, (0.62, 0.32, 0.7))
bucket_rim = project(cam, (0.645, 0.32, 0.7))
check("S07 bank bucket right edge fully in frame (x under 98%)",
      bucket_rt is not None and bucket_rt[0] <= 98, str(bucket_rt))
check("S07 bank bucket rim fully in frame (x under 98%)",
      bucket_rim is not None and bucket_rim[0] <= 98, str(bucket_rim))

# S09 mid f711: two-shot, both heads in frame (Ujangkeju -0.05, tetangga -0.9).
# Fix round 2: tightened (z 5.0/4.6 to 4.6/4.2); both feet in frame.
# Fix round 3: tightened further (z 4.6/4.2 to 3.7/3.3), look x -0.4 to -0.5
# to centre the pair; Ujangkeju head (75.0, 23.2), tetangga head (17.1, 25.1).
# Fix round 1e: slots moved together (Ujangkeju -0.05, tetangga -0.9) so the
# pair reads as one scene, not two separate portraits. Mid (old-cast heads):
# Ujangkeju head centre (68.0, 34.6), tetangga head centre (35.3, 39.0), head
# gap 32.7 points (was 57.2). The middle foreground tuft (-0.69) that split
# the two-shot was REMOVED by worker B in 1e, so the gap is clean; the torso
# edges are (40.9% / 61.1%) and the show phone (66.4, 37.1) is in frame.
cam = mid_cam(*CAMS[9])
h1 = project(cam, (-0.05, 1.85, 0))
h2 = project(cam, (-0.9, 1.85, -0.5))
f1 = project(cam, (-0.05, 0, 0))
f2 = project(cam, (-0.9, 0, -0.5))
check("S09 Ujangkeju head in frame", inside(h1), str(h1))
check("S09 tetangga head in frame", inside(h2), str(h2))
check("S09 tetangga left of Ujangkeju", h1 is not None and h2 is not None and h2[0] < h1[0], f"{h2} vs {h1}")
check("S09 Ujangkeju feet in frame", inside(f1), str(f1))
check("S09 tetangga feet in frame", inside(f2), str(f2))
check("S09 tetangga head keeps 10% side margin", h2 is not None and h2[0] > 10, str(h2))
check("S09 Ujangkeju feet below 70% (tightened, less empty mud)", f1 is not None and f1[1] > 70, str(f1))
# Fix round 1e: the two-shot must read as one scene. The head-centre gap was
# 57.2 points in batch 1d (two separate portraits); after the slot move it is
# 32.7 points. The show phone (world (-0.219, 1.361)) must stay in frame.
h1c = project(cam, (-0.137, 1.451, 0))
h2c = project(cam, (-0.799, 1.306, -0.5))
show_phone = project(cam, (-0.169, 1.361, 0))
check("S09 head-centre gap under 40 points (one scene, not two portraits)",
      h1c is not None and h2c is not None and h1c[0] - h2c[0] < 40, f"{h1c} vs {h2c}")
check("S09 show phone in frame", inside(show_phone), str(show_phone))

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
# Fix round 1e: the bank bucket must read FULLY in frame. Its old right edge
# (world x 1.07, top y 0.32) projected to (125.9, 74.1) at this framing:
# CROPPED at the right edge (batch 1d). The bucket is now at centre x 0.40
# (world.ts group x 0.15, coordinator addendum), right edge 0.62.
bucket_rt = project(cam, (0.62, 0.32, 0.7))
check("S12 bank bucket right edge fully in frame (x under 98%)",
      bucket_rt is not None and bucket_rt[0] <= 98, str(bucket_rt))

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
# Fix round 1e: the bank bucket must read FULLY in frame. Its old right edge
# (world x 1.07, top y 0.32) projected to (125.9, 74.1) at this framing:
# CROPPED at the right edge (batch 1d). The bucket is now at centre x 0.40
# (world.ts group x 0.15, coordinator addendum), right edge 0.62.
bucket_rt = project(cam, (0.62, 0.32, 0.7))
check("S14 bank bucket right edge fully in frame (x under 98%)",
      bucket_rt is not None and bucket_rt[0] <= 98, str(bucket_rt))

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
# Fix round 1e: the bank bucket must read FULLY in frame. Its old right edge
# (world x 1.07, top y 0.32) projected to (125.9, 74.1) at this framing:
# CROPPED at the right edge (same defect as S12/S14). The bucket is now at
# centre x 0.40 (world.ts group x 0.15, coordinator addendum), right edge 0.62.
bucket_rt = project(cam, (0.62, 0.32, 0.7))
check("S17 bank bucket right edge fully in frame (x under 98%)",
      bucket_rt is not None and bucket_rt[0] <= 98, str(bucket_rt))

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

# S21 mid f1680: wide shot, both heads in frame (Ujangkeju -1.0, janda 1.2).
# Fix round 2: tightened (z 6.5/6.2 to 6.2/5.9); both feet in frame, heads keep side margin.
# Fix round 3: gentle only (z 6.2/5.9 to 5.8/5.5, camera raised pos y 1.2 to 1.4,
# look y 0.9 to 1.1); heads (12.3, 36.8) and (86.4, 37.1), feet 69.2/68.4%.
# A wider pull would push the heads past the side margins; the dirt bottom
# depends on the bamboo fence (worker C item 9), not the camera.
# Fix round 1e: Ujangkeju slot -1.2 to -1.0 so he reads fully in frame (batch 1d:
# head and torso cut at the left edge). Mid (old-cast heads, centres 1.448/1.401):
# Ujangkeju head left edge 7.8%, left hang hand 11.4%, torso left edge 11.7%;
# janda head right edge 90.0%; feet 69.1/68.4%. The startle pose has no
# outstretched left arm in the old code (the left arm is a hang arm); the
# leftmost extent is the tilted head.
cam = mid_cam(*CAMS[21])
h1 = project(cam, (-1.0, 1.85, 0))
h2 = project(cam, (1.2, 1.85, 0))
f1 = project(cam, (-1.0, 0, 0))
f2 = project(cam, (1.2, 0, 0))
check("S21 Ujangkeju head in frame", inside(h1), str(h1))
check("S21 janda head in frame", inside(h2), str(h2))
check("S21 heads keep 10% side margin", h1 is not None and h2 is not None and h1[0] > 10 and h2[0] < 90, f"{h1} vs {h2}")
check("S21 Ujangkeju feet in frame", inside(f1), str(f1))
check("S21 janda feet in frame", inside(f2), str(f2))
check("S21 feet below 65% (tightened, less empty dirt)", f1 is not None and f2 is not None and f1[1] > 65 and f2[1] > 65, f"{f1} vs {f2}")
# Fix round 1e: both heads FULLY in frame with side margins, measured at the
# tilt-aware head EDGES, not just the head-top point. Ujangkeju head left edge
# (world (-1.348, 1.448)) at 7.8%, his left hang hand (world (-1.244, 0.672))
# at 11.4%; janda head right edge (world (1.326, 1.397)) at 90.0%.
h1_left = project(cam, (-1.348, 1.448, 0))
h1_hand = project(cam, (-1.244, 0.672, 0))
h2_right = project(cam, (1.326, 1.397, 0))
check("S21 Ujangkeju head left edge in frame with margin (x over 5%)",
      h1_left is not None and h1_left[0] > 5, str(h1_left))
check("S21 Ujangkeju left hang hand in frame with margin (x over 5%)",
      h1_hand is not None and h1_hand[0] > 5, str(h1_hand))
check("S21 janda head right edge in frame with margin (x under 95%)",
      h2_right is not None and h2_right[0] < 95, str(h2_right))

# S22 mid f1752: janda close-up, head (1.2, 1.85, 0) in frame, centred.
# Fix round 1b: tightened to head + shoulders only, face ~55-65% of frame height.
cam = mid_cam(*CAMS[22])
head = project(cam, (1.2, 1.85, 0))
neck = project(cam, (1.2, 0.9, 0))
check("S22 janda head in frame", inside(head), str(head))
check("S22 head x 30-70%", head is not None and 30 <= head[0] <= 70, str(head))
check("S22 face span 50-70% of frame height", head is not None and neck is not None and 50 <= neck[1] - head[1] <= 70, f"{head} vs {neck}")

# S24 mid f1935: pockets medium shot, couple at (0.4, 0, 0) and (1.35, 0, -0.5).
# Fix round 2: tightened (z 4.8/4.4 to 4.2/3.9); both heads + feet in frame.
# Fix round 3: tightened further (z 4.2/3.9 to 3.6/3.3); Ujangkeju head (44.8, 21.9),
# feet 75.6%, janda head (75.7, 25.0), feet 70.3%.
# Fix round 1e: tightened further (z 3.6/3.3 to 3.4/3.1) and janda slot 1.2 to 1.35
# so she is no longer half hidden behind the back-fence post at x 0.85 (batch 1d).
# Mid (old-cast heads): Ujangkeju head (39.1, 32.9), feet 77.0%, janda head (76.7, 35.9),
# head right edge 86.8%, feet 70.9%; post right edge 63.8% vs her torso left edge
# 73.4% (9.6-point clearance); her basket (hang hand) at (72.3, 54.8) clears it too.
# Worker B also moved the whole fence run to z -1.2 (behind the characters) in 1e,
# so the post no longer cuts across her at all: at z -1.2 the posts project to
# (52.8, 38.5) and (84.5, 38.6), inside the characters' figure spans (occluded).
cam = mid_cam(*CAMS[24])
h1 = project(cam, (0.4, 1.85, 0))
h2 = project(cam, (1.35, 1.85, -0.5))
f1 = project(cam, (0.4, 0, 0))
f2 = project(cam, (1.35, 0, -0.5))
check("S24 Ujangkeju head in frame", inside(h1), str(h1))
check("S24 janda head in frame", inside(h2), str(h2))
check("S24 Ujangkeju feet in frame", inside(f1), str(f1))
check("S24 janda feet in frame", inside(f2), str(f2))
check("S24 feet below 70% (tightened, less empty dirt)", f1 is not None and f1[1] > 70, str(f1))
check("S24 Ujangkeju feet below 75% (fix round 3, bottom band under 25%)", f1 is not None and f1[1] > 75, str(f1))
# Fix round 1e: the back-fence post at x 0.85 must clear the janda's left side.
# Post right edge (world x 0.92, top y 1.0, z -0.5) at 63.8%; her torso left edge
# (world (1.137, 0.949, -0.5), the amused torso blob rotated -7 deg) at 73.4%;
# her basket (hang hand, world (1.117, 0.656, -0.5)) at (72.3, 54.8) clears it
# too. The fence run itself is now at z -1.2 (worker B), so the posts at
# (52.8, 38.5) and (84.5, 38.6) sit behind the characters (occluded), not across her.
post_r = project(cam, (0.92, 1.0, -0.5))
torso_l = project(cam, (1.137, 0.949, -0.5))
post_new = project(cam, (0.85, 1.3, -1.2))
check("S24 fence post right edge clear of the janda torso (9-point gap)",
      post_r is not None and torso_l is not None and torso_l[0] - post_r[0] > 5,
      f"{post_r} vs {torso_l}")
check("S24 janda head right edge in frame with margin (x under 90%)",
      h2 is not None and h2[0] < 90, str(h2))
check("S24 moved fence post (z -1.2) inside the character figure span (occluded)",
      post_new is not None and 20 <= post_new[0] <= 95, str(post_new))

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
# Fix round 1e: S25 DOF. The storyboard scripts the janda out of focus behind
# Ujangkeju, but batch 1d read her sharp (cInf 5, focus [0, 1.1, 0]: her head
# CoC was 0.59 px). Now cInf 18, focus [0, 1.6, 0] (his head centre height).
# CoC = cInf * |1 - focus_depth / point_depth|, depths along the view axis
# (as Ujangkeju.tsx computes focus). Parsed from story.ts DOF, so the check
# follows the file. Mid: focus depth 3.36 m; Ujangkeju head depth 3.39 m,
# CoC 0.15 px (sharp); his phone depth 3.49 m, CoC 0.68 px (sharp); janda
# head depth 3.86 m, CoC 2.33 px (soft). The house (depth 7.81 m) is 10.3 px.
def _depth(cam, pt):
    pos, look, _fov = cam
    fwd = norm(sub(look, pos))
    return dot(sub(pt, pos), fwd)
dof_m = re.search(r"\{\s*f:\s*1978,\s*cInf:\s*(\d+),\s*focus:\s*\(\) => \[([\d.,\s-]+)\]\s*\}", story_src)
check("S25 DOF entry parses from story.ts (cInf 18, focus [0, 1.6, 0])",
      dof_m is not None and int(dof_m.group(1)) == 18, str(dof_m.group(0)) if dof_m else None)
if dof_m:
    _cinf = int(dof_m.group(1))
    _focus = tuple(float(v) for v in dof_m.group(2).split(","))
    _fd = _depth(cam, _focus)
    _u_head = _depth(cam, (0.1, 1.449, 0))
    _u_phone = _depth(cam, (0.642, 1.456, 0))
    _j_head = _depth(cam, (0.997, 1.323, -0.3))
    _u_coc = _cinf * abs(1 - _fd / _u_head)
    _p_coc = _cinf * abs(1 - _fd / _u_phone)
    _j_coc = _cinf * abs(1 - _fd / _j_head)
    check("S25 Ujangkeju head stays sharp (CoC under 0.5 px)", _u_coc < 0.5, f"CoC {_u_coc:.2f} px")
    check("S25 Ujangkeju phone stays sharp (CoC under 1.0 px)", _p_coc < 1.0, f"CoC {_p_coc:.2f} px")
    check("S25 janda head reads soft behind him (CoC over 2.0 px)", _j_coc > 2.0, f"CoC {_j_coc:.2f} px")

# S26 mid f2111: sweet-talk medium-close at (0, 0, 0), phone at the ear.
# Fix round 2: pulled back and widened (z 2.2/2.0 to 2.6/2.4, fov 42 to 46)
# so the crossed fingers behind the back read. Finger design point: the
# crossed-finger X in people.ts "sweet" is design (122..140, 614..636),
# centre design (131, 625), post-pass (final canvas units). Design space is
# 600 wide centred on the anchor, SU 0.00216 m per unit, canvas top at world
# y 2.16: world x = (131 - 300) * 0.00216 = -0.365, world y = 2.16 - 625 * 0.00216 = 0.81.
# Fix round 1e: the old-cast sweet fingers are at design (131, 625) with the
# sleeve stub, world (-0.365, 0.756) (the old y 0.81 was the round-3 value;
# the old-cast crossed fingers sit at design y 625, world y 0.756). Pulled back
# further and lowered the camera (pos/look y 1.6 to 1.2, z 2.6/2.4 to 3.2/3.0,
# fov 46 to 44) so the LEGS read (batch 1d: body cropped, no legs in frame).
# Mid: head top (41.7, 30.4), chin (45.9, 49.6), feet (50.0, 97.8%),
# head-top-to-chest span 31.6%, crossed fingers (24.0, 67.8%) clear of the
# subtitle band, phone right edge 98.8% (in frame, thin margin).
cam = mid_cam(*CAMS[26])
head = project(cam, (0, 1.684, 0))
neck = project(cam, (0, 0.9, 0))
fingers = project(cam, (-0.365, 0.756, 0))
feet = project(cam, (0, 0, 0))
phone_r = project(cam, (0.700, 1.456, 0))
check("S26 Ujangkeju head in frame", inside(head), str(head))
check("S26 crossed fingers inside frame", inside(fingers), str(fingers))
check("S26 crossed fingers at left frame edge (x 5-40%)", fingers is not None and 5 <= fingers[0] <= 40, str(fingers))
check("S26 crossed fingers above bottom edge (y under 95%)", fingers is not None and fingers[1] < 95, str(fingers))
check("S26 crossed fingers clear of the subtitle band (y under 69.8%)",
      fingers is not None and fingers[1] < 69.8, str(fingers))
check("S26 face span is medium-close, not the close-up band (28-40%)",
      head is not None and neck is not None and 28 <= neck[1] - head[1] <= 40, f"{head} vs {neck}")
# Fix round 1e: the LEGS must read (batch 1d: body cropped, no legs in frame).
# Feet at (50.0, 97.8%) are in frame; the phone at his right ear must stay in
# frame too (right edge 98.8%, thin margin).
check("S26 legs in frame (feet y 90-99%)", feet is not None and 90 <= feet[1] <= 99, str(feet))
check("S26 phone right edge in frame (x under 100%)", phone_r is not None and phone_r[0] < 100, str(phone_r))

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
# Fix round 1e: tightened further (z 3.8/3.4 to 3.5/3.1). The old-cast joined
# hands MEET at world (0.806, 1.847) / (0.814, 1.847) (Ujangkeju right hand
# design (488, 120), janda left hand design (112, 75)); in round 3 the janda
# hand was 9 cm below his (the 1d S28 defect). Mid: Ujangkeju head (52.9, 34.0),
# feet 76.3%, janda head (77.0, 35.7), head right edge 87.8%, feet 74.2%,
# joined hands (65.7, 21.8), arch bar (48.2, 10.5) in frame.
cam = mid_cam(*CAMS[28])
h1 = project(cam, (0.4, 1.85, 0))
h2 = project(cam, (1.2, 1.85, 0))
f1 = project(cam, (0.4, 0, 0))
f2 = project(cam, (1.2, 0, 0))
hands = project(cam, (0.806, 1.847, 0))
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
# Fix round 1e (old-cast sit, worker A lift): the seated head centres are
# LOWER still, Ujangkeju 0.873 m and janda 0.844 m (about 270 px below the
# standing head centres), head tops 1.108/1.070 m. End framing (f2660) is
# checked too: the pull-out must end readable.
# Fix round 3: REVERTED to the round-2 framing (start z 4.5, end z 6.5, look x 0).
# The tighter candidate (4.3/5.9, look x 0.2) pushed worker C's banana palms
# (trunks at x +/-2.6, z -4.2) off-frame at mid (left trunk -4.8%) and the roof
# apex to y 3.6%. At this framing both trunks read in frame at mid (3.8/96.2%)
# and end (10.0/90.0%), apex at y 6.0%, janda head top 88.1% (inside the 90%
# margin). Mid: house (50.0, 40.0), Ujangkeju head top (50.0, 42.5), janda head
# top (88.1, 43.8), feet 67.4%; end: house (50.0, 40.9), heads (50.0, 44.3) and
# (80.8, 45.3).
# Fix round 1e: pulled back (start z 4.5 to 6.0, end z 6.5 to 7.5) so the janda
# arm reads: her right hand was at (99.2, 65.5) at mid, half cut by the frame
# edge (batch 1d). Now her right hand (world (1.528, 0.113), porch hold design
# (460, 920)) reads at start (95.9, 64.9), mid (88.8, 62.6) and end (83.4, 61.0);
# palms in frame at start (3.9/96.1%), mid (9.0/91.0%) and end (13.3/86.7%);
# apex in frame (9.1/12.0/15.2%); seated heads in the middle band at mid
# (51.9/52.3%) and end (51.9/52.2%); feet 64.2% mid (bottom about 36%, the
# cost of the pull-back). Worker B verified the new banana trees against this
# framing: trunks 9.0/91.0% at mid, inner frond tips 40.4/59.6% at y about 40%.
cam = mid_cam(*CAMS[32])
house = project(cam, (0, 1.5, 0))
h1 = project(cam, (0, 0.873, 0))
h2 = project(cam, (1.2, 0.844, 0))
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
# Fix round 1e: the janda arm must read at mid AND end (and start). Her right
# hand (world (1.528, 0.113)) was at (99.2, 65.5) at mid in batch 1d, half cut
# by the frame edge; now it reads at (88.8, 62.6) at mid.
j_hand = project(cam, (1.528, 0.113, 0))
check("S32 janda right hand (arm) in frame at mid", inside(j_hand), str(j_hand))
end = lerp_cam(*CAMS[32], 1.0)
house_e = project(end, (0, 1.5, 0))
h1e = project(end, (0, 0.873, 0))
h2e = project(end, (1.2, 0.844, 0))
palm_le = project(end, (-2.6, 0, -4.2))
palm_re = project(end, (2.6, 0, -4.2))
check("S32 end: house centre near frame centre", house_e is not None and abs(house_e[0] - 50) < 20 and abs(house_e[1] - 50) < 20, str(house_e))
check("S32 end: Ujangkeju seated head in frame", inside(h1e), str(h1e))
check("S32 end: janda seated head in frame", inside(h2e), str(h2e))
check("S32 end: seated heads in the middle band (y 35-60%)",
      h1e is not None and h2e is not None and 35 <= h1e[1] <= 60 and 35 <= h2e[1] <= 60, f"{h1e} vs {h2e}")
check("S32 end: left banana trunk in frame", inside(palm_le), str(palm_le))
check("S32 end: right banana trunk in frame", inside(palm_re), str(palm_re))
j_hand_e = project(end, (1.528, 0.113, 0))
check("S32 janda right hand (arm) in frame at end", inside(j_hand_e), str(j_hand_e))
start = lerp_cam(*CAMS[32], 0.0)
j_hand_s = project(start, (1.528, 0.113, 0))
palm_ls = project(start, (-2.6, 0, -4.2))
palm_rs = project(start, (2.6, 0, -4.2))
check("S32 janda right hand (arm) in frame at start", inside(j_hand_s), str(j_hand_s))
check("S32 start: left banana trunk in frame", inside(palm_ls), str(palm_ls))
check("S32 start: right banana trunk in frame", inside(palm_rs), str(palm_rs))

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
# here, so this check follows worker C's round-3 pull-in and worker B's fix
# round 1e changes: fgReedSpots are [x, z, w, n] 4-tuples (w = full clump
# spread, n = stalk count), stalk height 0.6-0.85 m with a small dark tip
# (r 0.028, h 0.18, top y about 1.03); the x -0.69 middle tuft was REMOVED
# in fix round 1e (it split the S09 two-shot), so the clumps are only at
# x -1.7 and +0.2. The low grass tufts (FISH_TUFTS, [x, z, height], band
# z 0.7-1.7) fill the lower frame at the fishing mids. Road bushes are
# addVeg "bush" (height 0.5), now at z 1.6-1.9 (worker B moved them from
# z 2.9); dirt mounds are [x, ...].forEach((mx) ...) at z 3.2, top y about 0.16.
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
# Standing head top 1.85 is the top of the person (hat top), the conservative
# upper bound; seated head tops are the old-cast values (worker A lift):
# Ujangkeju seated 1.108 m, janda seated 1.070 m at scale 0.95 (were 1.43/1.36
# in the round-2 sit). Slots updated for fix round 1e: S09 U -0.05 / T -0.9,
# S21 U -1.0, S24 janda 1.35.
CHARS = {
    5: [(-0.75, 0, 1.85, 0.9)],
    6: [(0, 0, 1.85, 0.9)],
    7: [(0, 0, 1.108, 0.7)],
    9: [(-0.05, 0, 1.85, 0.9), (-0.9, -0.5, 1.76, 0.9)],
    12: [(0, 0, 1.85, 0.9)],
    14: [(0, 0, 1.85, 0.9)],
    17: [(0, 0, 1.85, 0.9)],
    18: [(0.75, 0, 1.85, 0.9)],
    21: [(-1.0, 0, 1.85, 0.9), (1.2, 0, 1.76, 0.9)],
    24: [(0.4, 0, 1.85, 0.9), (1.35, -0.5, 1.76, 0.9)],
    25: [(0, 0, 1.85, 0.9), (1.1, -0.3, 1.67, 0.9)],
    28: [(0.4, 0, 1.85, 0.9), (1.2, 0, 1.76, 0.9)],
    32: [(0, 0, 1.108, 0.7), (1.2, 0, 1.070, 0.7)],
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
# clump sits at the edge. The x -0.69 middle tuft is GONE in fix round 1e
# (worker B removed it; it split the S09 two-shot), so it is no longer
# checked here; the grass tuft band fills the lower frame instead (below).
for sid in (5, 6, 7, 9, 12, 14, 17):
    camx = mid_cam(*CAMS[sid])
    for x, z, w, n in reed_spots:
        for edge in (x - w, x, x + w):
            pt = project(camx, (edge, 1.0, z))
            covered = any(covers_upper_body(camx, (edge, 1.0, z), ch) for ch in CHARS[sid])
            check(f"S{sid:02d} reed x={x} z={z} edge {edge:+.2f} top clear of upper body",
                  not covered, str(pt))
# S05 reads the reeds at both corners at mid (left clump right edge just in
# frame left); the right corner is now filled by the low grass tuft band
# (worker B, fix round 1e), not the removed -0.69 tuft. At the S05 mid 15
# tufts land in the lower frame, spanning x 4.7 to 96.4.
cam05 = mid_cam(*CAMS[5])
left_top = project(cam05, (-1.7 + 0.25, 1.0, 2.6))
check("S05 left reed clump right edge in frame at the left corner",
      left_top is not None and 0 <= left_top[0] <= 15, str(left_top))
tuft_m = re.search(r"const FISH_TUFTS:[^=]*=\s*\[(.*?)\n\];", world_src, re.S)
fish_tufts = []
if tuft_m:
    fish_tufts = [(float(x), float(z), float(h))
                  for x, z, h in re.findall(r"\[(-?[\d.]+),\s*(-?[\d.]+),\s*(-?[\d.]+)\]", tuft_m.group(1))]
check("FISH_TUFTS parse from world.ts", len(fish_tufts) > 0, f"{len(fish_tufts)} tufts")
tuft_pts = [project(cam05, (x, h, z)) for x, z, h in fish_tufts]
tuft_pts = [p for p in tuft_pts if p is not None and 60 <= p[1] <= 100]
check("S05 grass tuft band fills the lower-left frame (a tuft at x 0-33)",
      any(0 <= p[0] <= 33 for p in tuft_pts), str(sorted(tuft_pts)[:3]))
check("S05 grass tuft band fills the lower-right frame (a tuft at x 67-100)",
      any(67 <= p[0] <= 100 for p in tuft_pts), str(sorted(tuft_pts)[-3:]))
cam07 = mid_cam(*CAMS[7])
right_top = project(cam07, (0.2 - 0.15, 1.0, 2.6))
check("S07 right reed clump left edge in frame at the right edge",
      right_top is not None and 85 <= right_top[0] <= 100, str(right_top))
# Road bushes and mounds at the S18 mid: no bush/mound top covers the character.
# Fix round 1e (worker B): the bushes moved from z 2.9 to z 1.6-1.9 (they
# projected below frame at the S18 mid); now the (1.2, 1.6) bush top reads at
# (82.9, 74.6), in frame at the right edge below the waist, and the (-0.6, 1.6)
# bush at (-35.4, 68.1), off-frame left. The S18 bottom is fixed by the camera
# (feet 73.8%), and the bushes fill the corners during the track.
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
# 0.8 m tall with node rings (fix round 1e, worker B; was 1.4 m, which read as
# a full-height pale pole), parsed below, and the banana trees flanking the
# house at (+/-2.6, -4.2), built by buildBanana (thick pseudostem + broad
# paddle fronds, height 2.6; the round-2 addVeg "palm" flanking pair at
# (+/-2.6, -4.2, 5.0) was replaced, the far pair at (+/-6, 0.5) stays addVeg
# palm). The (-0.5) post reads in frame in the gap between the couple in S21
# and at the left edge in S32/S35; the (-1.2) post is a sliver off-frame left
# in most yard shots. The posts must not cover a character's upper body at
# any yard mid (or at the S32 end). The banana trees are background (z -4.2,
# behind the house), so they cannot cover the couple; they are checked
# in-frame in the S32/S35 sections above, and here the parse is tied to those
# values: the flanking pair (+/-2.6, -4.2) must be present in world.ts
# (via buildBanana) and the far pair (+/-6, 0.5) via addVeg palm.
post_m = re.search(r"\[(-?[\d.]+),\s*(-?[\d.]+)\]\.forEach\(\(fx\) => \{\s*\n\s*const fgPost", world_src)
post_xs = [float(x) for x in post_m.group(1, 2)] if post_m else []
check("yard fg posts parse from world.ts", len(post_xs) > 0, str(post_xs))
post_pos = re.search(r"fgPost\.position\.set\(fx,\s*([\d.]+),\s*([\d.]+)\)", world_src)
post_h = re.search(r"const fgPost = new THREE\.Mesh\(new THREE\.CylinderGeometry\(0\.05, 0\.06, ([\d.]+), 6\), bambooMat\)", world_src)
post_z = float(post_pos.group(2)) if post_pos else 2.6
post_top_y = (float(post_pos.group(1)) + float(post_h.group(1)) / 2) if post_pos and post_h else 0.8
check("yard fg post z is 2.6", post_z == 2.6, str(post_z))
check("yard fg post top y is 0.8 (short posts, fix round 1e)", post_top_y == 0.8, str(post_top_y))
palm_m = re.search(r"(\[\[[^\n]*?\]\])\.forEach\(\(\[x, z, h\], i\) => addVeg\(yardVeg, \"palm\"", world_src)
palm_spots = []
if palm_m:
    palm_spots = [(float(x), float(z), float(h))
                  for x, z, h in re.findall(r"\[(-?[\d.]+),\s*(-?[\d.]+),\s*(-?[\d.]+)\]", palm_m.group(1))]
banana_spots = [(float(x), float(z), float(h))
                for x, z, h in re.findall(r"this\.buildBanana\(yard,\s*(-?[\d.]+),\s*(-?[\d.]+),\s*(-?[\d.]+)\)", world_src)]
check("yardVeg palms parse from world.ts", len(palm_spots) > 0, str(palm_spots))
check("yardVeg palms include the far pair (+/-6, 0.5)",
      (-6, 0.5, 4.2) in palm_spots and (6, 0.5, 4.4) in palm_spots, str(palm_spots))
check("banana trees parse from world.ts (buildBanana)", len(banana_spots) > 0, str(banana_spots))
check("banana trees include the flanking pair (+/-2.6, -4.2, 2.6)",
      (-2.6, -4.2, 2.6) in banana_spots and (2.6, -4.2, 2.6) in banana_spots, str(banana_spots))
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

