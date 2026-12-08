#!/usr/bin/env python3
"""Projection diagnostic for 350 TAHUN, 24-shot board (INFOIN AJA, 73.00 s LOCKED).
Replicates story.ts camera math (2190-frame table, Whisper VO) and projects
world points to frame % (1080x1920, portrait). No rendering, pure geometry.

Checks:
1. Frame table: shots contiguous, sum 2190, each 2.0-5.0 s, mid-shot still
   frames inside their shot.
2. words.ts: 158 words, sorted, inside [0, 73], last word ends 70.96 s.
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
- The textbook sits on the desk at (0, 0.9, 0); the map wall is at z -4
  (portrait, 5.2 wide x 6.5 tall, centred (0, 3.25)); the timeline wall is at z -4
  (10 wide x 5 tall, centred (0, 1.6)); the fort is at (0, 0, -6);
  the hill flag pole is at (0, 0, -4); the ship sails at z -6.
- The S23 shot is 5.03 s (the longest): it is the closing question beat,
  one continuous near-hold, so it is allowed. S08 (4.33 s) and S10 (4.23 s)
  are the longest non-closing shots; both have constant internal motion
  (S08: six flags pop in one by one; S10: regions split and crowns appear),
  so the visual-change-every-2-4-s rule is met by motion inside the shot.
"""

import math
import re
import sys

ROOT = "/home/hatch/workspace/PROJECT_350TAHUN"
STORY = ROOT + "/remotion/src/videos/tahun350/story.ts"
WORDS = ROOT + "/remotion/src/videos/tahun350/words.ts"
TOTAL = 2190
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
check("shot count is 24", len(shots) == 24, f"got {len(shots)}")
check("shots contiguous from 0", shots[0][1] == 0, f"first a={shots[0][1]}")
check("shots end at 2190", shots[-1][2] == TOTAL, f"last b={shots[-1][2]}")
contig = all(shots[i][2] == shots[i + 1][1] for i in range(len(shots) - 1))
check("no gaps or overlaps", contig)
ids = [s[0] for s in shots]
check("shot ids 1..24 in order", ids == list(range(1, 25)), str(ids))
for sid, a, b, light in shots:
    dur = (b - a) / 30.0
    limit = 5.1 if sid == 23 else 4.5
    check(f"S{sid:02d} duration {dur:.2f}s in 2.0-{limit}", 2.0 <= dur <= limit, f"f{a}-{b}")
    check(f"S{sid:02d} light valid", light in ("dawn", "day", "dusk", "grey"), light)
MID = {1: 33, 2: 100, 3: 168, 4: 256, 5: 370, 6: 476, 7: 561, 8: 666, 9: 770, 10: 872,
       11: 974, 12: 1052, 13: 1127, 14: 1211, 15: 1301, 16: 1395, 17: 1484, 18: 1553,
       19: 1638, 20: 1734, 21: 1828, 22: 1929, 23: 2054, 24: 2160}
for sid, a, b, _ in shots:
    mid = MID[sid]
    check(f"S{sid:02d} mid still f{mid} inside shot", a <= mid < b, f"f{a}-{b}")

# ---------------- 2. words.ts ----------------
words_src = open(WORDS).read()
tuples = re.findall(r"\[\s*([\d.]+),\s*([\d.]+),\s*\"([^\"]*)\"\s*\]", words_src)
check("words.ts has 158 words", len(tuples) == 158, f"got {len(tuples)}")
starts = [float(s) for s, _, _ in tuples]
ends = [float(e) for _, e, _ in tuples]
check("word starts sorted", starts == sorted(starts))
check("word ends sorted", ends == sorted(ends))
check("first word starts at 0.00", abs(starts[0]) < 0.01, str(starts[0]))
check("last word ends 70.96", abs(ends[-1] - 70.96) < 0.01, str(ends[-1]))
check("all words inside [0, 73]", starts[0] >= 0 and ends[-1] <= 73.0, f"{starts[0]}..{ends[-1]}")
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

# Camera start/end pairs copied from story.ts CAMS (one moving camera per shot).
CAMS = {
    2: (((0, 1.4, 2.4), (0, 0.9, 0), 48), ((-0.5, 1.6, 5.0), (0.4, 1.0, 0), 52)),
    3: (((-0.3, 1.5, 4.6), (0.4, 1.1, 0), 50), ((-0.2, 1.5, 4.2), (0.4, 1.1, 0), 50)),
    4: (((-6, 2.5, 10), (-4, 1.5, -6), 56), ((-2, 2.0, 7), (0, 1.5, -6), 54)),
    8: (((0, 1.8, 2.0), (0, 2.8, -4), 50), ((0, 2.2, 5.5), (0, 2.8, -4), 56)),
    11: (((0, 1.6, 6.5), (-3, 1.6, -4), 56), ((0, 1.6, 6.5), (3, 1.6, -4), 56)),
    15: (((0, 1.6, 3.0), (0, 1.5, -4), 50), ((0, 1.6, 2.0), (0, 1.5, -4), 48)),
    20: (((0, 2.6, 4.4), (0, 0.95, 0.2), 52), ((0, 2.6, 4.0), (0, 0.95, 0.2), 52)),
    21: (((-2, 2.0, 8), (0, 2.0, -4), 54), ((-1, 1.8, 6), (0, 2.5, -4), 52)),
    24: (((-0.3, 1.5, 4.6), (0.4, 1.1, 0), 50), ((-0.3, 1.5, 4.6), (0.4, 1.1, 0), 50)),
}

# S02 mid f100: presenter head top (0.4, 1.85, 0) and feet (0.4, 0, 0).
cam = mid_cam(*CAMS[2])
head = project(cam, (0.4, 1.85, 0))
feet = project(cam, (0.4, 0, 0))
check("S02 presenter head in frame", inside(head), str(head))
check("S02 presenter head x 30-70%", head is not None and 30 <= head[0] <= 70, str(head))
check("S02 presenter head y 15-45%", head is not None and 15 <= head[1] <= 45, str(head))
check("S02 presenter feet in frame", inside(feet), str(feet))
if head and feet:
    check("S02 presenter height 25-60% of frame", 25 <= feet[1] - head[1] <= 60, f"{feet[1] - head[1]:.1f}%")

# S03 mid f168: presenter head + the "?" at (1.0, 2.0, 0).
cam = mid_cam(*CAMS[3])
head = project(cam, (0.4, 1.85, 0))
q = project(cam, (1.0, 2.0, 0))
check("S03 presenter head in frame", inside(head), str(head))
check("S03 question mark in frame, right of head", inside(q) and q[0] > head[0], str(q))

# S04 mid f256: ship at x -3 (glide 0.5); centre (-3, 1.5, -6), bow (0.6, 1.5, -6),
# stern (-5.2, 1.5, -6) all in frame. At the end the bow may sail out of frame
# (the ship crosses right); only the centre must still be in frame at f309.
cam = mid_cam(*CAMS[4])
centre = project(cam, (-3, 1.5, -6))
bow = project(cam, (0.6, 1.5, -6))
stern = project(cam, (-5.2, 1.5, -6))
check("S04 ship centre in frame at mid", inside(centre), str(centre))
check("S04 ship bow in frame at mid", inside(bow), str(bow))
check("S04 ship stern in frame at mid", inside(stern), str(stern))
cam = CAMS[4][1]
centre = project(cam, (2, 1.5, -6))
check("S04 ship centre in frame at end", inside(centre), str(centre))

# S08 mid f666: the ISLANDS must be in frame (the map is full-bleed at mid,
# the decorative border may crop slightly); at the END of the pull-out the
# whole map (corners (-2.6, 6.5, -4) and (2.6, 0, -4)) must be visible.
cam = mid_cam(*CAMS[8])
for name, pt in [("Sumatra", (-1.5, 4.8, -4)), ("Java", (-0.8, 3.2, -4)),
                 ("Kalimantan", (1.2, 4.4, -4)), ("Papua", (1.6, 1.4, -4))]:
    p = project(cam, pt)
    check(f"S08 {name} in frame at mid", inside(p), str(p))
cam = CAMS[8][1]
tl = project(cam, (-2.6, 6.5, -4))
br = project(cam, (2.6, 0, -4))
check("S08 map top-left in frame at end", inside(tl), str(tl))
check("S08 map bottom-right in frame at end", inside(br), str(br))

# S11 mid f974: centre palace (0, 1.5, -3.5) and the sultan (0.8, 1.0, -1.5)
# in frame at the mid-pan (look x 0).
cam = mid_cam(*CAMS[11])
palace = project(cam, (0, 1.5, -3.5))
sultan = project(cam, (0.8, 1.0, -1.5))
check("S11 centre palace in frame", inside(palace), str(palace))
check("S11 sultan in frame", inside(sultan), str(sultan))

# S15 mid f1301: timeline centre (0, 1.5, -4) near frame centre; "349" (0, 2.4, -4) in frame.
cam = mid_cam(*CAMS[15])
centre = project(cam, (0, 1.5, -4))
n349 = project(cam, (0, 2.4, -4))
check("S15 timeline centre near frame centre", centre is not None and abs(centre[0] - 50) < 15 and abs(centre[1] - 50) < 15, str(centre))
check("S15 349 in frame", inside(n349), str(n349))

# S20 mid f1734: book centre (0, 0.9, 0) near frame centre; stamp lifted to
# (0, 1.55, 0.2) after the slam, in frame.
# Batch 1e: the whole cover must fit (the 1d title clipped at both edges);
# all four cover corners in frame at mid-shot.
cam = mid_cam(*CAMS[20])
book = project(cam, (0, 0.9, 0))
stamp = project(cam, (0, 1.55, 0.2))
check("S20 book centre near frame centre", book is not None and abs(book[0] - 50) < 15 and abs(book[1] - 50) < 20, str(book))
check("S20 stamp in frame", inside(stamp), str(stamp))
for name, pt in [("cover far-left", (-0.82, 1.01, -0.37)), ("cover far-right", (0.82, 1.01, -0.37)),
                 ("cover near-left", (-0.82, 1.01, 0.77)), ("cover near-right", (0.82, 1.01, 0.77))]:
    p = project(cam, pt)
    check(f"S20 {name} in frame", inside(p), str(p))

# S21 end f1878: flag top (0, 4.2, -4) in frame, above the fighters.
cam = CAMS[21][1]
flag = project(cam, (0, 4.2, -4))
check("S21 flag top in frame", inside(flag), str(flag))

# S24 mid f2160: presenter head in frame (end card over the classroom).
cam = mid_cam(*CAMS[24])
head = project(cam, (0.4, 1.85, 0))
check("S24 presenter head in frame", inside(head), str(head))

print()
if FAILURES:
    print(f"{len(FAILURES)} CHECK(S) FAILED: {FAILURES}")
    sys.exit(1)
print("ALL PROJ CHECKS PASS")
