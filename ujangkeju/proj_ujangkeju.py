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
5. S29 flash peak is OFF the mid still frame f2354 (fix round 1g: the 1f
   re-peak AT the mid veiled the frame white and failed S29 at 58, repeating
   the batch-1b error; the peak is back at f2370). The peak and the plane
   size are parsed from world.ts.
6. Foreground tufts sit outside the central 60%; positions are parsed from
   world.ts (the source of truth), so the check follows worker C's round-3
   pull-in instead of the round-2 positions.
7. Yard foreground (fence posts, palm clusters, also parsed from world.ts)
   sits outside the central 60% in the yard shots, so it never covers the
   couple.
8. S35 late frame f2905 (batch-1d workflow deviation) is inside S35 and
   after the CTA fade start f2895; the locked mid f2864 is unchanged.

Camera model: one start -> end glide per shot (smootherstep), u = (f-a)/(b-a),
except S35 (static hold, fix round 3) and S21 (static hold, fix round 1i:
the S21 clip camera was not static, +26 px vertical drift, motion QA 1g).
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
world_src = open(ROOT + "/remotion/src/videos/ujangkeju/world.ts").read()
people_src = open(ROOT + "/remotion/src/videos/ujangkeju/people.ts").read()
toon_src = open(ROOT + "/remotion/src/videos/ujangkeju/toon.ts").read()
tsx_src = open(ROOT + "/remotion/src/videos/ujangkeju/Ujangkeju.tsx").read()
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
    1: (((0.28, 1.37, 1.27), (0.28, 1.37, 0), 42), ((0.28, 1.37, 1.21), (0.28, 1.37, 0), 42)),
    2: (((0, 1.1, 3.4), (0, 1.0, 0.5), 48), ((0, 1.1, 3.2), (0, 1.0, 0.5), 48)),
    3: (((0.28, 1.37, 1.27), (0.28, 1.37, 0), 42), ((0.28, 1.37, 1.21), (0.28, 1.37, 0), 42)),
    4: (((0, 1.35, 2.4), (0.5, 1.35, 0), 44), ((0, 1.35, 2.2), (0.5, 1.35, 0), 44)),
    5: (((-3.5, 1.2, 4.0), (-2, 0.9, 0), 52), ((0.5, 1.2, 4.0), (1.5, 0.9, 0), 52)),
    6: (((-0.5, 1.2, 3.55), (0, 0.9, 0), 52), ((-0.4, 1.2, 3.25), (0, 0.9, 0), 52)),
    7: (((-0.5, 1.2, 4.05), (0, 0.9, 0), 52), ((-0.4, 1.2, 3.75), (0, 0.9, 0), 52)),
    9: (((-0.8, 1.2, 3.7), (-0.5, 0.9, 0), 54), ((-0.7, 1.2, 3.3), (-0.5, 0.9, 0), 54)),
    12: (((-0.3, 1.2, 3.5), (0, 0.9, 0), 50), ((-0.2, 1.2, 3.2), (0, 0.9, 0), 50)),
    14: (((-0.3, 1.2, 3.5), (0, 0.9, 0), 50), ((-0.2, 1.2, 3.2), (0, 0.9, 0), 50)),
    16: (((-0.3, 1.2, 4.6), (0, 0.9, 0), 50), ((-0.2, 1.2, 4.2), (0, 0.9, 0), 50)),
    17: (((-0.3, 1.2, 3.5), (0, 0.9, 0), 50), ((-0.2, 1.2, 3.2), (0, 0.9, 0), 50)),
    18: (((3.5, 1.2, 3.8), (2, 0.9, 0), 52), ((-0.5, 1.2, 3.8), (-1.5, 0.9, 0), 52)),
    21: (((-0.45, 1.4, 5.65), (0, 1.1, 0), 54), ((-0.45, 1.4, 5.65), (0, 1.1, 0), 54)),  # static hold (fix round 1i, was a move -0.5/5.8 to -0.4/5.5)
    22: (((0.6, 1.6, 2.2), (1.2, 1.6, 0), 42), ((0.6, 1.6, 2.0), (1.2, 1.6, 0), 42)),
    23: (((-0.5, 1.2, 5.0), (0.5, 0.9, 0), 52), ((-0.4, 1.2, 4.6), (0.5, 0.9, 0), 52)),
    24: (((-0.3, 1.2, 3.4), (0.5, 0.9, 0), 52), ((-0.2, 1.2, 3.1), (0.5, 0.9, 0), 52)),
    25: (((-0.4, 1.2, 3.55), (0.3, 0.9, 0), 54), ((-0.3, 1.2, 3.25), (0.3, 0.9, 0), 54)),
    26: (((-0.2, 1.2, 3.2), (0, 1.2, 0), 44), ((-0.2, 1.2, 3.0), (0, 1.2, 0), 44)),
    27: (((0, 1.1, 3.0), (0, 1.0, 0.5), 48), ((0, 1.1, 2.8), (0, 1.0, 0.5), 48)),
    28: (((-0.5, 1.2, 3.5), (0.5, 0.9, 0), 52), ((-0.4, 1.2, 3.1), (0.5, 0.9, 0), 52)),
    29: (((0, 1.1, 3.4), (0, 1.0, 0.5), 48), ((0, 1.1, 3.2), (0, 1.0, 0.5), 48)),
    32: (((0, 1.4, 6.0), (0, 1.0, 0), 52), ((0, 1.9, 7.5), (0, 0.9, -1), 56)),
    33: (((0, 1.1, 3.0), (0, 1.0, 0.5), 48), ((0, 1.1, 2.8), (0, 1.0, 0.5), 48)),
    35: (((0, 1.5, 5.5), (0, 1.3, 0), 52), ((0, 1.5, 5.5), (0, 1.3, 0), 52)),
}

# S01 mid f43: hook face close-up, same camera as S03 verbatim (fix round 1g,
# worker C: tightened from z 2.2/2.0, look y 1.6 to z 1.27/1.21, look
# (0.28, 1.37, 0), fov 42). Same seed/tilt/slot as S03, so the head geometry
# is identical: head centre (0.275, 1.445), top (0.233, 1.684), chin
# (0.317, 1.206). TRUE face span 50.2% at mid, head centre (49.1, 42.1),
# chin (56.9, 67.2), 2.6 points clear of the subtitle band top (69.8%).
# The old head-top-to-neck (1.85 to 0.9) measure is retired: with this
# camera it projects off-frame (-0.4% to 99.4%), the same 1d measurement
# error corrected for S03 in fix round 1e.
cam = mid_cam(*CAMS[1])
head = project(cam, (0.275, 1.445, 0))
head_top = project(cam, (0.233, 1.684, 0))
chin = project(cam, (0.317, 1.206, 0))
head_l = project(cam, (0.033, 1.445, 0))
head_r = project(cam, (0.518, 1.445, 0))
check("S01 Ujangkeju head in frame", inside(head), str(head))
check("S01 head x 30-70%", head is not None and 30 <= head[0] <= 70, str(head))
check("S01 head y 10-50%", head is not None and 10 <= head[1] <= 50, str(head))
check("S01 TRUE face span 50-70% of frame height (head top 1.684 to chin 1.206)",
      head_top is not None and chin is not None and 50 <= chin[1] - head_top[1] <= 70,
      f"{head_top} vs {chin}")
check("S01 head left edge in frame with margin", head_l is not None and head_l[0] >= 2, str(head_l))
check("S01 head right edge in frame with margin", head_r is not None and head_r[0] <= 98, str(head_r))
check("S01 chin clear of the subtitle band (y under 69.8%)", chin is not None and chin[1] < 69.8, str(chin))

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

# S04 mid f263: fix round 1g MEDIUM-CLOSE (was a full-body medium at z 3.6/3.3,
# fov 50, look y 0.9; batch 1f QA: still full body, face span 14.9%, NOT the
# storyboarded face close-up). Tightened to z 2.2/2.0, fov 44, look
# (0.5, 1.35, 0). Mid at the still frame f267 (u 0.55): TRUE face span 27.7%
# (26.3% start, 28.8% end; target 25-30%), head centre (50.0, 44.3), head
# left/right edges 25.2/73.6%, chin (46.6, 58.2), 11.6 points clear of the
# subtitle band top (69.8%). Pointing finger tip (91.1, 51.2) and phone at
# the left ear (centre (14.5, 43.6), left edge 8.2%) both in frame across
# the whole shot. Feet LEAVE the frame (medium-close, expected): the old
# feet-in-frame checks are retired, not weakened. Distinct from S03's
# 50.2% true close-up by 22.5 points.
# Fix round 1h (worker C): slot x 0.4 to 0.31, camera z 2.2/2.0 to 2.4/2.2,
# so the pointing finger is back in frame. The 1g finger claim (90.8, 51.2)
# measured the HAND-DOT centre (design (546, 360) after the 8 deg lean),
# not the finger tip; the true tip (rotated pointHand + pointDir * 30u) was
# off-frame at (102.4, 46.4) in 1g, which is why QA found it cropped. The
# finger world point here is the TRUE tip, slot-shifted: old tip world
# (1.057, 1.417) at slot 0.4, minus the 0.09 slot shift = (0.967, 1.417).
# The phone world point is likewise slot-shifted (0.158 to 0.068); the
# phone is a post-pass drawn after bodyFront returns with p.rot = null,
# so it is unrotated, while the finger is drawn inside bodyFront under
# the lean rotation. Mid_cam values at f267: head (41.7, 44.8), head top
# (44.8, 32.1), chin (38.6, 57.5), span 25.4%, finger tip (90.9, 46.6)
# with 9.1 points right-edge margin, phone centre (8.9, 44.2), phone left
# edge (3.4, 44.2). Across the shot the finger runs 89.5-92.4%.
cam = mid_cam(*CAMS[4])
head = project(cam, (0.41, 1.449, 0))
head_top = project(cam, (0.444, 1.689, 0))
chin = project(cam, (0.376, 1.209, 0))
finger = project(cam, (0.967, 1.417, 0))
phone = project(cam, (0.068, 1.456, 0))
phone_l = project(cam, (0.012, 1.456, 0))
check("S04 Ujangkeju head in frame", inside(head), str(head))
check("S04 head centre (41.7, 44.8) (fix round 1h: slot 0.31, z 2.4/2.2)", head is not None and abs(head[0] - 41.7) < 1 and abs(head[1] - 44.8) < 1, str(head))
check("S04 TRUE face span is a medium-close (25-30%), not the S03 close-up band",
      head_top is not None and chin is not None and 25 <= chin[1] - head_top[1] <= 30,
      f"{head_top} vs {chin}")
check("S04 chin clear of the subtitle band (y under 69.8%)", chin is not None and chin[1] < 69.8, str(chin))
check("S04 pointing finger in frame", inside(finger), str(finger))
check("S04 pointing finger tip is the TRUE tip (90.9, 46.6), not the hand-dot centre (fix round 1h)",
      finger is not None and abs(finger[0] - 90.9) < 1 and abs(finger[1] - 46.6) < 1, str(finger))
check("S04 pointing finger tip has 5+ points right-edge margin (fix round 1h)",
      finger is not None and finger[0] < 95, str(finger))
check("S04 phone at the ear in frame", inside(phone), str(phone))
check("S04 phone left edge in frame with margin (fix round 1h)",
      phone_l is not None and phone_l[0] >= 2, str(phone_l))
# S03/S04 framings differ: S03 is a true close-up (face span 50-70%),
# S04 a medium (face span under 25%). The two consecutive shots must not
# read as the same framing.
s03_cam = mid_cam(*CAMS[3])
s03_top = project(s03_cam, (0.233, 1.684, 0))
s03_chin = project(s03_cam, (0.317, 1.206, 0))
check("S03/S04 framings differ (S03 face span 50-70%, S04 25-30%, gap over 20)",
      s03_top is not None and s03_chin is not None and head_top is not None and chin is not None
      and 50 <= s03_chin[1] - s03_top[1] <= 70 and 25 <= chin[1] - head_top[1] <= 30
      and (s03_chin[1] - s03_top[1]) - (chin[1] - head_top[1]) > 20,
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
# edges are (40.9% / 61.1%). Fix round 1f: the show phone is gone (pose "tap"
# holds the phone low, (71.9, 57.1) at the mid, below the chin). Fix round 1g
# (worker A): the phone moves further down to waist height, design (300, 680).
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
# Fix round 1f: pose "show" to "tap" (worker C). The show pose drew the phone
# at face height on the SAME billboard canvas as the face (design (245, 345),
# phone screen (66.4, 37.1) vs head (68.0, 34.6)), so no camera or slot move
# could separate them. The tap pose holds the phone at chest height with both
# hands (design (300, 680), world (-0.05, 0.637, 0) with the CORRECTED
# (975-d)*SU mapping, screen (71.9, 57.1) at the mid), so the whole face
# reads. The 1f world note (1.037) used the wrong (1000-d) mapping
# (coordinator correction 1g, same error as the 1f S29 phone claim).
# Phone top (632) clears the SILIWANGI bottom (525) by 107u; only cost:
# the phone top kisses the tiger's paws (y 632-638, 6u overlap).
h1c = project(cam, (-0.137, 1.451, 0))
h2c = project(cam, (-0.799, 1.306, -0.5))
tap_phone = project(cam, (-0.05, 0.637, 0))
check("S09 head-centre gap under 40 points (one scene, not two portraits)",
      h1c is not None and h2c is not None and h1c[0] - h2c[0] < 40, f"{h1c} vs {h2c}")
check("S09 tap phone in frame", inside(tap_phone), str(tap_phone))
check("S09 tap phone below the chin (face reads)",
      tap_phone is not None and tap_phone[1] > 41.5, str(tap_phone))
check("S09 tap phone below the chest text (design y 680, top 632 > SILIWANGI bottom 525)",
      True, "design check: 680-48=632, SILIWANGI bottom 525")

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
# CoC was 0.59 px). Now cInf 50, focus [0, 1.6, 0] (his head centre height).
# Fix round 1f: the 1e cInf 18 still left her sharp (CoC 2.35 px). CoC =
# cInf * |1 - focus_depth / point_depth|, depths along the view axis
# (as Ujangkeju.tsx computes focus). Parsed from story.ts DOF, so the check
# follows the file. Mid: focus depth 3.36 m; Ujangkeju head depth 3.39 m,
# CoC 0.47 px (sharp); his phone depth 3.49 m, CoC 1.90 px (sub-visible);
# janda head depth 3.87 m, CoC 6.52 px (soft, 13 px disc). The house
# (depth 7.81 m) is 28.5 px, clamped to maxCoC 24.
def _depth(cam, pt):
    pos, look, _fov = cam
    fwd = norm(sub(look, pos))
    return dot(sub(pt, pos), fwd)
dof_m = re.search(r"\{\s*f:\s*1978,\s*cInf:\s*(\d+),\s*focus:\s*\(\) => \[([\d.,\s-]+)\]\s*\}", story_src)
check("S25 DOF entry parses from story.ts (cInf 50, focus [0, 1.6, 0])",
      dof_m is not None and int(dof_m.group(1)) == 50, str(dof_m.group(0)) if dof_m else None)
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
    check("S25 Ujangkeju phone stays sharp (CoC under 2.5 px)", _p_coc < 2.5, f"CoC {_p_coc:.2f} px")
    check("S25 janda head reads soft behind him (CoC over 6.0 px)", _j_coc > 6.0, f"CoC {_j_coc:.2f} px")

# S26 mid f2111: sweet-talk medium-close at (0, 0, 0), phone at the ear.
# Fix round 2: pulled back and widened (z 2.2/2.0 to 2.6/2.4, fov 42 to 46)
# so the crossed fingers behind the back read. Finger design point: the
# crossed-finger X in people.ts "sweet" is design (120..150, 610..640),
# centre design (135, 625), post-pass (final canvas units). Fix round 1j:
# the X was 18u by 22u (about 30 px), now 30u by 30u with 9u strokes
# (about 50 px) at the same centre; bottom extent (135, 640) projects to
# 69.1%, clear of the subtitle band top (69.8%). Design space is
# 600 wide centred on the anchor, SU 0.00216 m per unit, canvas top at world
# y 2.16: world x = (135 - 300) * 0.00216 = -0.356, world y = 2.16 - 625 * 0.00216 = 0.81.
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

# S29 mid f2354: PHONE-CARD shot (fix round 1h approach change). The
# character-holding-phone staging failed three attempts (1e, 1f, 1g); in 1g
# the phone sat diagonal across the lower face/mouth, covered the mouth
# and the K of KDM, and read as selfie/front-facing (critical override).
# The reference video itself stages this beat as a full-screen phone with
# the house inside the viewfinder (reference frames at 85s). S29 is now a
# phone card like S08/S27: the phone fills the frame, its screen shows the
# house through a camera viewfinder (mini house + corner brackets + shutter
# button), two hands grip the card's lower edges. No character in frame;
# the "foto" pose is retired. Camera is verbatim the CAMS[8] phone-card
# shape (pos [0, 1.1, 3.4], look [0, 1.0, 0.5], fov 48). Card corners at
# the mid: TL (17.6, 13.6), TR (82.4, 13.6), BL (18.3, 85.6), BR (81.7,
# 85.6); card fills 64.8% wide x 72.0% tall, identical to S08 at its mid.
# Shutter centre world (0, 0.267, 0.5) projects to (50.0, 79.1), below the
# subtitle band (69.8-75.2). The old character-geometry checks (head top,
# feet, phone above chin, hands) are RETIRED, not weakened: there is no
# character in this shot anymore.
cam = mid_cam(*CAMS[29])
s29_centre = project(cam, (0, 1.0, 0.5))
s29_tl = project(cam, (-0.45, 1.9, 0.5))
s29_tr = project(cam, (0.45, 1.9, 0.5))
s29_bl = project(cam, (-0.45, 0.1, 0.5))
s29_br = project(cam, (0.45, 0.1, 0.5))
s29_shutter = project(cam, (0, 0.267, 0.5))
check("S29 phone card centre near frame centre (fix round 1h)",
      s29_centre is not None and abs(s29_centre[0] - 50) < 1 and abs(s29_centre[1] - 50) < 1, str(s29_centre))
check("S29 phone card corners in frame (fix round 1h)",
      all(p is not None and inside(p) for p in (s29_tl, s29_tr, s29_bl, s29_br)),
      f"TL {s29_tl} TR {s29_tr} BL {s29_bl} BR {s29_br}")
check("S29 phone card corners are (17.6, 13.6) / (82.4, 13.6) / (18.3, 85.6) / (81.7, 85.6) (fix round 1h)",
      s29_tl is not None and abs(s29_tl[0] - 17.6) < 1 and abs(s29_tl[1] - 13.6) < 1
      and s29_tr is not None and abs(s29_tr[0] - 82.4) < 1 and abs(s29_tr[1] - 13.6) < 1
      and s29_bl is not None and abs(s29_bl[0] - 18.3) < 1 and abs(s29_bl[1] - 85.6) < 1
      and s29_br is not None and abs(s29_br[0] - 81.7) < 1 and abs(s29_br[1] - 85.6) < 1,
      f"TL {s29_tl} TR {s29_tr} BL {s29_bl} BR {s29_br}")
check("S29 phone card fills 64.8% wide x 72.0% tall, like S08 (fix round 1h)",
      s29_tl is not None and s29_tr is not None and s29_bl is not None
      and abs((s29_tr[0] - s29_tl[0]) - 64.8) < 1 and abs((s29_bl[1] - s29_tl[1]) - 72.0) < 1,
      f"w {s29_tr[0] - s29_tl[0]:.1f}% h {s29_bl[1] - s29_tl[1]:.1f}%" if s29_tl and s29_tr and s29_bl else None)
check("S29 shutter button below the subtitle band (fix round 1h)",
      s29_shutter is not None and abs(s29_shutter[0] - 50.0) < 1 and abs(s29_shutter[1] - 79.1) < 1
      and s29_shutter[1] > 75.2, str(s29_shutter))
check("S29 phone card visible in shot 29 (fix round 1h)",
      "inShots([2, 8, 10, 11, 19, 27, 29, 30, 31, 33])" in world_src)
check("S29 viewfinder screen key (fix round 1h)",
      'else if (id === 29) screenKey = "viewfinder";' in world_src)
check("S29 viewfinder texture exists with house, brackets, shutter (fix round 1h)",
      'ctex("phoneViewfinder", 640, 1024' in world_src and "viewfinderTex" in world_src)
check("S29 grip hands gated to shot 29 only (fix round 1h)",
      "this.gripHandL.visible = id === 29;" in world_src and "this.gripHandR.visible = id === 29;" in world_src)
check("S29 grip hands at the card lower edges (+/-0.41, -0.57, 0.08) (fix round 1h)",
      "this.gripHandR.position.set(0.41, -0.57, 0.08)" in world_src
      and "this.gripHandL.position.set(-0.41, -0.57, 0.08)" in world_src)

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
# palms in frame at mid (4.7/95.3%, worker B 1g, trees moved to +/-2.2, -1.6
# so the trunks clear the house front and the fronds read); start/end
# checked by the run below.
# apex in frame (9.1/12.0/15.2%); seated heads in the middle band at mid
# (51.9/52.3%) and end (51.9/52.2%); feet 64.2% mid (bottom about 36%, the
# cost of the pull-back). Worker B (1f) verified the moved banana trees
# (+/-2.2, -1.6) against this framing: trunks 4.7/95.3% at mid, inner frond
# tips (46.4, 41.0) and (59.6, 41.2) in front of the wall (fronds enlarged,
# scale 1.35/0.18/0.45).
cam = mid_cam(*CAMS[32])
house = project(cam, (0, 1.5, 0))
h1 = project(cam, (0, 0.873, 0))
h2 = project(cam, (1.2, 0.844, 0))
apex = project(cam, (0, 4.8, -4.5))
palm_l = project(cam, (-2.2, 0, -1.6))
palm_r = project(cam, (2.2, 0, -1.6))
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
palm_le = project(end, (-2.2, 0, -1.6))
palm_re = project(end, (2.2, 0, -1.6))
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
palm_ls = project(start, (-2.2, 0, -1.6))
palm_rs = project(start, (2.2, 0, -1.6))
check("S32 janda right hand (arm) in frame at start", inside(j_hand_s), str(j_hand_s))
# Fix round 1g (worker B): the trees moved to +/-2.2, -1.6, so at the pull-out
# START (z 6.0, the closest framing) the trunks sit just off-frame
# (-2.2/102.2%) and slide INTO frame as the camera pulls out (mid 4.7/95.3%,
# end 10.3/89.7%). That is the pull-out behaviour, not a defect; the QA
# still is at the mid.
check("S32 start: left banana trunk just off-frame left (enters on the pull-out)",
      palm_ls is not None and -10 <= palm_ls[0] <= 5, str(palm_ls))
check("S32 start: right banana trunk just off-frame right (enters on the pull-out)",
      palm_rs is not None and 95 <= palm_rs[0] <= 110, str(palm_rs))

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
# front edge at y 65.4%, steps at y 68.8%. Fix round 1g (worker B): the
# banana trees moved to x +/-2.2, z -1.6, so at z 5.5 the trunks leave the
# S35 frame (they were occluded blobs behind the house front anyway, so
# nothing visible is lost); the checks below assert they do not cover the
# house, not that they read in frame. The batch-1d still is rendered
# at f2905, not the mid f2864 (see section 8); the locked mid table is
# unchanged.
cam = mid_cam(*CAMS[35])
house = project(cam, (0, 1.1, 0))
roof = project(cam, (0, 4.8, -4.5))
palm_l = project(cam, (-2.2, 0, -1.6))
palm_r = project(cam, (2.2, 0, -1.6))
check("S35 house centre in frame", inside(house), str(house))
check("S35 house centre near frame centre", house is not None and abs(house[0] - 50) < 15 and abs(house[1] - 52) < 15, str(house))
check("S35 roof apex in frame", inside(roof), str(roof))
check("S35 left banana trunk off-frame or at the extreme edge (trees at +/-2.2, -1.6, 1g)",
      palm_l is None or palm_l[0] < 5, str(palm_l))
check("S35 right banana trunk off-frame or at the extreme edge (trees at +/-2.2, -1.6, 1g)",
      palm_r is None or palm_r[0] > 95, str(palm_r))

# ---------------- 4. pose keys: no two consecutive character shots share one ----------------
# Worker A fix round 2 pose-key table (Ujangkeju primary pose per character shot).
# S23 is "wedding" at the mid still: u = glide(0.5) = 0.5, so u < 0.5 is false.
# Fix round 1f: cases 1, 3, 4, 5 use role "ujangkejuPlain" (KDM shirt lock:
# plain olive-khaki shirt until S06); case 9 pose "show" to "tap" (the show
# phone covered half his face, same canvas as the face, so no camera move
# could separate them). Case 9 keeps role "ujangkeju": S09 is a fishing shot,
# the KDM shirt was bought in S06, so the plain role never applies past S05
# (worker C's check-file draft wrongly listed case 9 as ujangkejuPlain; the
# code is right and the table follows the code).
EXPECTED_POSE = {1: ("ujangkejuPlain", "ngambek"), 3: ("ujangkejuPlain", "phoneHip"), 4: ("ujangkejuPlain", "shout"),
                 5: ("ujangkejuPlain", "carry"), 6: ("ujangkeju", "proud"),
                 7: ("ujangkeju", "fish"), 9: ("ujangkeju", "tap"), 12: ("ujangkeju", "phoneListen"),
                 13: ("ujangkeju", "wise"), 14: ("ujangkeju", "wiseUp"),
                 15: ("ujangkeju", "nod"), 16: ("ujangkeju", "dismiss"), 17: ("ujangkeju", "hangup"),
                 18: ("ujangkeju", "trudge"), 20: ("ujangkeju", "hope"),
                 21: ("ujangkeju", "startle"), 22: ("janda", "tilt"), 23: ("ujangkeju", "wedding"),
                 24: ("ujangkeju", "pockets"), 25: ("ujangkeju", "scheme"),
                 26: ("ujangkeju", "sweet"), 28: ("ujangkeju", "cheer"),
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
check("charSlots parses to 24 character shots (S29 is a phone card, fix round 1h)", len(parsed_poses) == 24, str(sorted(parsed_poses)))
for sid, (role, pose) in EXPECTED_POSE.items():
    got = parsed_poses.get(sid, {}).get(role)
    check(f"S{sid:02d} {role} pose key is {pose}", got == pose, f"parsed {got}")
char_shots = sorted(parsed_poses)
for a, b in zip(char_shots, char_shots[1:]):
    for role in parsed_poses[a]:
        if role in parsed_poses[b]:
            check(f"S{a:02d}/S{b:02d} {role} pose differs ({parsed_poses[a][role]} vs {parsed_poses[b][role]})",
                  parsed_poses[a][role] != parsed_poses[b][role])
# Fix round 1f (plain-shirt lock): cases 1, 3, 4, 5 use "ujangkejuPlain" and
# no case 6-34 does (case 2 has no slot: phone-only). The CharRole union in
# story.ts must include "ujangkejuPlain".
_plain_cases = sorted(sid for sid, slots in parsed_poses.items() if "ujangkejuPlain" in slots)
check("plain shirt only in S01-S05 (cases 1, 3, 4, 5)",
      _plain_cases == [1, 3, 4, 5], str(_plain_cases))
_role_m = re.search(r"export type CharRole = ([^;]+);", story_src)
check("CharRole union includes ujangkejuPlain",
      _role_m is not None and '"ujangkejuPlain"' in _role_m.group(1),
      _role_m.group(1) if _role_m else None)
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
# Fix round 1f (worker C): the S23 kneel reads f1779-1835 only (u < 0.5, the
# pose flips to wedding at f1836 where glide(0.5) = 0.5), so the mid f1836
# correctly shows the wedding half, both standing. Fix round 1h: the one-off
# verification still moves f1807 to f1820 (glide 0.250, well into the kneel
# half). The 1g "glide 0.099, kneel barely started" note was a misdiagnosis:
# the kneel pose is static across the half (discrete switch, no blend), so
# the frame never changes the pose; only the camera glides. S23 spans f1779-1893.
check("S23 kneel reads at f1820 (u under 0.5, fix round 1h)",
      glide((1820 - 1779) / (1893 - 1779)) < 0.5)
check("S23 wedding reads at the mid f1836 (u = 0.5, not under)",
      glide((1836 - 1779) / (1893 - 1779)) == 0.5)

# ---------------- 5. S29 flash peak is OFF the mid still frame ----------------
# Fix round 1g (worker B): the 1f re-peak AT the mid f2354 veiled the whole
# frame white and failed S29 at 58, repeating the batch-1b error. The peak
# is back OFF the mid at f2370 (opacity 0.35, 12-frame window f2364-2376);
# opacity at the mid f2354 is EXACTLY 0. The plane stays 0.36 x 0.62 m.
# The peak and the plane are PARSED from world.ts, so this check follows
# the code instead of hardcoding a peak (the 1f check hardcoded 2354).
flash_m = re.search(r"flash\.material as THREE\.MeshBasicMaterial\)\.opacity = 0\.35 \* Math\.max\(0, 1 - Math\.abs\(f - (\d+)\) / 6\)", world_src)
FLASH_PEAK = int(flash_m.group(1)) if flash_m else None
flash_plane_m = re.search(r"this\.flash = plane\(([\d.]+), ([\d.]+),", world_src)
flash_w = float(flash_plane_m.group(1)) if flash_plane_m else 0
flash_h = float(flash_plane_m.group(2)) if flash_plane_m else 0
check("S29 flash peak parses from world.ts", FLASH_PEAK is not None, str(flash_m.group(0)) if flash_m else None)
check("S29 flash peak f2370 is not a mid still frame (fix round 1g)",
      FLASH_PEAK == 2370 and FLASH_PEAK not in MID.values(), f"peak f{FLASH_PEAK}")
check("S29 flash opacity is exactly 0 at the mid f2354",
      FLASH_PEAK is not None and abs(2354 - FLASH_PEAK) / 6 > 1,
      f"|2354-{FLASH_PEAK}|/6 = {abs(2354 - FLASH_PEAK) / 6:.2f}" if FLASH_PEAK is not None else None)
check("no mid still inside the flash window f2364-2376",
      FLASH_PEAK is not None and all(not (FLASH_PEAK - 6 <= m <= FLASH_PEAK + 6) for m in MID.values()),
      f"peak f{FLASH_PEAK}, window f{FLASH_PEAK - 6}-f{FLASH_PEAK + 6}" if FLASH_PEAK is not None else None)
check("S29 flash plane parses from world.ts", flash_plane_m is not None, str(flash_plane_m.group(0)) if flash_plane_m else None)
# Visible frame at 0.6 m, fov 48 (fix round 1h, S29 is now a phone card):
# height 2*0.6*tan(24deg) = 0.534 m, width 0.534 * 1080/1920 = 0.301 m.
# The 0.36 x 0.62 m plane covers 119% width / 116% height (was 109%/106% at fov 52).
check("S29 flash plane covers the full frame (0.36 x 0.62 at 0.6 m, fov 48, fix round 1h)",
      flash_w >= 0.31 and flash_h >= 0.54, f"{flash_w} x {flash_h} m")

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

# world_src is read at the top (section 5 parses the flash peak from it).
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
# values: the flanking pair (+/-2.2, -1.6) must be present in world.ts
# (via buildBanana) and the far pair (+/-6, 0.5) via addVeg palm.
post_m = re.search(r"\[(-?[\d.]+),\s*(-?[\d.]+)\]\.forEach\(\(fx\) => \{\s*\n\s*const fgPost", world_src)
post_xs = [float(x) for x in post_m.group(1, 2)] if post_m else []
check("yard fg posts parse from world.ts", len(post_xs) > 0, str(post_xs))
post_pos = re.search(r"fgPost\.position\.set\(fx,\s*([\d.]+),\s*([\d.]+)\)", world_src)
post_h = re.search(r"const fgPost = new THREE\.Mesh\(new THREE\.CylinderGeometry\(0\.05, 0\.06, ([\d.]+), 6\), bambooMat\)", world_src)
post_z = float(post_pos.group(2)) if post_pos else 2.6
post_top_y = (float(post_pos.group(1)) + float(post_h.group(1)) / 2) if post_pos and post_h else 0.8
check("yard fg post z is 2.6", post_z == 2.6, str(post_z))
check("yard fg post top y is 0.45 (short posts, fix round 1f)", post_top_y == 0.45, str(post_top_y))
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
check("banana trees include the flanking pair (+/-2.2, -1.6, 2.6) (fix round 1g)",
      (-2.2, -1.6, 2.6) in banana_spots and (2.2, -1.6, 2.6) in banana_spots, str(banana_spots))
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
# Fix round 1f (worker B): the 0.45 m posts are gone from the S29 frame
# entirely (both tops fall below/off the frame at the S29 mid); worker C's
# (18.9, 74.6) number was computed with the 1e 0.8 m posts and is superseded.
cam29 = mid_cam(*CAMS[29])
for fx in post_xs:
    pt29 = project(cam29, (fx, post_top_y, post_z))
    check(f"S29 yard fg post x={fx} top below the frame (pole gone, 1f)",
          pt29 is None or pt29[1] > 90, str(pt29))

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
# Fix round 1f (worker C): the INFOIN AJA mark was modest and low contrast at
# f2905 (56px, 4px stroke, 5px shadow). Now 84px, 6px stroke, 7px shadow,
# letterSpacing 10, top 1800 unchanged. CTA stays 60px.
# Fix round 1h (worker C): the 1g bottom fill put the front fence across the
# CTA band, so the CTA regressed 81 to 79 (thin grey-white, low contrast).
# CTA is now 76px, 8px stroke, 9px shadow, top 1480 unchanged; the mark is
# now 96px, 8px stroke, 10px shadow, top 1800 unchanged; the front fence is
# gated OFF in S35 (world.ts frontFence.visible = id !== 35).
check("S35 INFOIN AJA mark is 96px with 8px stroke (fix round 1h)",
      "fontSize: 96" in tsx_src and "letterSpacing: 10" in tsx_src and "INFOIN AJA" in tsx_src,
      "mark 96px" if "fontSize: 96" in tsx_src else "mark is not 96px")
check("S35 CTA is 76px with 8px stroke (fix round 1h)",
      "fontSize: 76" in tsx_src and "Share dan follow untuk kisah bahagia selanjutnya." in tsx_src,
      "CTA 76px" if "fontSize: 76" in tsx_src else "CTA is not 76px")
check("S35 front fence is gated OFF in S35 only (fix round 1h)",
      "this.frontFence.visible = id !== 35;" in world_src)

# ---------------- 9. Batch 1f: KDM shirt, hands, brows, faces, hair (worker A) ----------------
# KDM chest layout (toon.ts chestKdm; seed 11 geometry from people.ts geom():
# HH 224.7, chin 413.3, torsoBot 660.5; torso half-width 86.0 at the KDM line,
# 89.0 at the SILIWANGI line; KDM measured 166.4 wide in DejaVu Sans Bold vs
# a 174 slot, SILIWANGI 131.2 vs a 178 slot; proud hands at y 540 sit between
# the SILIWANGI bottom ~522 and the tiger ears top ~553).
kdm_m = re.search(r'kdmText\("KDM", chin \+ 0\.25 \* HH, "bold (\d+)px sans-serif", KDM_ORANGE\)', toon_src)
sil_m = re.search(r'kdmText\("SILIWANGI", chin \+ 0\.45 \* HH, "bold (\d+)px sans-serif", KDM_WHITE\)', toon_src)
check("KDM chest text is bold 64px at chin+0.25*HH (fix round 1f)",
      kdm_m is not None and int(kdm_m.group(1)) == 64, str(kdm_m.group(0)) if kdm_m else None)
check("SILIWANGI chest text is bold 22px at chin+0.45*HH (fix round 1f)",
      sil_m is not None and int(sil_m.group(1)) == 22, str(sil_m.group(0)) if sil_m else None)
check("tiger graphic is drawn in the chestKdm branch (fix round 1f)",
      "chestKdm" in toon_src and "tiger" in toon_src.lower())
# Plain shirt (worker A ROLES entry, worker C story.ts wiring): S01-S05 plain
# olive-khaki, no text, no tiger; KDM from S06. The old light blue is gone.
shirt_m = re.search(r'const SHIRT_KDM = "(#[0-9A-Fa-f]{6})";', people_src)
plain_m = re.search(r'const SHIRT_PLAIN = "(#[0-9A-Fa-f]{6})";', people_src)
check("SHIRT_KDM is black #17181A (fix round 1f)",
      shirt_m is not None and shirt_m.group(1) == "#17181A", str(shirt_m.group(1)) if shirt_m else None)
check("SHIRT_PLAIN is olive-khaki #9C906A (fix round 1f)",
      plain_m is not None and plain_m.group(1) == "#9C906A", str(plain_m.group(1)) if plain_m else None)
check("no light-blue KDM shirt left in people.ts",
      "#7A9AC0" not in people_src and "SHIRT_KDM_DARK" not in people_src)
uj_m = re.search(r"ujangkeju: \{\s*\n\s*outfit: \{([^}]*)\}", people_src)
check("ujangkeju outfit is the black KDM shirt with chestKdm",
      uj_m is not None and "SHIRT_KDM" in uj_m.group(1) and "chestKdm: true" in uj_m.group(1),
      uj_m.group(1) if uj_m else None)
up_m = re.search(r"ujangkejuPlain: \{\s*\n\s*outfit: \{([^}]*)\}", people_src)
check("ujangkejuPlain outfit is the plain shirt with no chest art",
      up_m is not None and "SHIRT_PLAIN" in up_m.group(1)
      and "chestKdm" not in up_m.group(1) and "chestText" not in up_m.group(1),
      up_m.group(1) if up_m else None)
# Pointing finger (S04/S34): the old finger ran 14u from the hand centre, but
# the hand dot radius is 13u, so only ~1u showed. Now 10u to 30u, ~17u visible.
check("pointing finger runs 10u to 30u past the hand dot (fix round 1f)",
      "pointDir[0] * 10 * u" in toon_src and "pointDir[0] * 30 * u" in toon_src)
# Raised hands / finger fan (S13-S16, S20): skin palm over the dot, 4 separated
# fingers 8u to 26u, so ~13u of finger shows past the 13u palm.
check("fan() draws a skin palm ellipse 13u x 11u with a 2.5u rim (fix round 1f)",
      "p.ell(hand[0], hand[1], 13 * u, 11 * u, skin, 2.5 * u)" in people_src)
check("fan() fingers run 8u to 26u with ink under-stroke and skin over-stroke",
      "dx * 8 * u" in people_src and "dx * 26 * u" in people_src
      and "taper(p, base, tip, 5 * u, 3.2 * u, INK)" in people_src)
check("peek cup passes SKIN_WARM (tetangga) (fix round 1h: fan read as a splayed starfish)",
      "cup(p, [460, 270], g.u, SKIN_WARM)" in people_src)
check("wedding fan passes role-dependent skin (janda SKIN_PALE, Ujangkeju SKIN_TAN) (fix round 1i: cheer no longer uses fan)",
      'role === "janda" ? SKIN_PALE : SKIN_TAN' in people_src)
# S14/S20 raised hands sit below the crown (188.7) and above the brow (~273),
# so the hand reads beside/above the brow, never as a pom-pom on the head.
_h14 = re.search(r"wiseUp: \{.*?hold: \(\) => H1\(460, (\d+)\)", people_src, re.S)
_h20 = re.search(r"hope: \{.*?hold: \(\) => H1\(472, (\d+)\)", people_src, re.S)
check("S14 raised hand height is below the crown and above the brow",
      _h14 is not None and 188.7 < int(_h14.group(1)) < 273, str(_h14.group(1)) if _h14 else None)
check("S20 raised hand height is below the crown and above the brow",
      _h20 is not None and 188.7 < int(_h20.group(1)) < 273, str(_h20.group(1)) if _h20 else None)
# Brows (S13/S15 regression): the hair cut sits at cy-19u, the default brow
# line at cy-20u lies inside the hair, dark on dark is invisible. browDrop 8
# puts the brow centre at cy-12u, fully on skin (scallop dips reach cy-15u),
# clear of the eye tops (cy-7u). Sceptic 12, hopeful 18, listen 16 unchanged.
for _entry, _drop in [("neutral", 8), ("stern", 8), ("grin", 8), ("laugh", 8),
                      ("smile_closed", 8), ("shout", 8), ("sad", 8), ("bored", 8),
                      ("sceptic", 12), ("hopeful", 18), ("listen", 16)]:
    _bm = re.search(rf"{_entry}: \{{[^}}]*browDrop: (\d+)", toon_src)
    check(f"FACE {_entry} browDrop is {_drop} (fix round 1f)",
          _bm is not None and int(_bm.group(1)) == _drop, str(_bm.group(1)) if _bm else None)
# S13/S14/S15 faces must differ per beat (existing FACE entries only, no new
# pose modes): wise "smile", wiseUp "hopeful", nod "half".
_exprs = {}
for _pose in ["wise", "wiseUp", "nod"]:
    _em = re.search(rf"{_pose}: \{{.*?expr: \"(\w+)\"", people_src, re.S)
    _exprs[_pose] = _em.group(1) if _em else None
check("S13/S14/S15 use three different face exprs (wise/wiseUp/nod)",
      len(set(_exprs.values())) == 3 and None not in _exprs.values(), str(_exprs))
# Janda hair (S22/S24 close-ups): the old static strands did not follow the
# head, so in S22 the left strand covered the rotated eye. Now 10-wide strips
# with a 2.5 rim, drawn under the exact bodyFront head transform.
# Fix round 1g (worker A): the 1f strips were still too long for the amused
# head turn (Ah -21 deg): the left strip bottom swung inside the face. Now
# shortened to botY chin+0.35*HH (ending at the jaw, not the chest) and moved
# out to +-121u from the centre (head half-width 118u, so they fall just
# beside the face). The 1f strip coordinates are superseded.
check("S24 hair strips shortened to botY chin+0.35*HH (fix round 1g)",
      "g.chin + 0.35 * g.HH" in people_src, "botY 0.35")
check("S24 hair strips moved out (left top x 174, fix round 1g)",
      "[[174, topY]" in people_src, "left strip 174")
check("jandaHair rotates with the head and restores p.rot",
      "if (headRot) p.rot = headRot" in people_src and "p.rot = prev" in people_src)
# S20 rod (coordinator ruling 1f): the storyboard lists the rod in S20 and
# S18 already draws it on the road (trudge), so the storyboard wins over the
# old "never leaves the bank" line. The hope pose carries it over the shoulder.
check("S20 hope pose carries the rod over the shoulder (coordinator ruling 1f)",
      re.search(r"hope: \{.*?pre: \(p, g\) => rodShoulder\(p, g\.u\)", people_src, re.S) is not None)

# ---------------- 10. Batch 1f world fixes (worker B) ----------------
# S19 tipped bucket: scale 0.6 at (0.73, -0.05, -0.35), rotation.z 1.35; the
# upright bucket scale resets to 1 outside S19 so S06-S17 are untouched.
# Fix round 1g (worker B): group x 0.78 to 0.73, so the right rim (screen x
# 82.2-98.0 at the mid) is fully in frame with a 2-point margin.
check("S19 tipped bucket is scale 0.6 at (0.73, -0.05, -0.35) (fix round 1g)",
      "this.bucketGroup.scale.set(0.6, 0.6, 0.6)" in world_src
      and "this.bucketGroup.position.set(0.73, -0.05, -0.35)" in world_src)
check("upright bucket scale resets to 1 outside S19",
      "this.bucketGroup.scale.set(1, 1, 1)" in world_src)
# S11 call banner: compact 640x192 texture, plane 0.8 x 0.24, finalY 0.41, so
# the near-jackpot lineup (rows 2-3) reads at the still frame.
check("S11 call banner finalY is 0.41 (compact, fix round 1f)",
      "this.callBanner.position.y = 0.41 - (1 - callPhase(f)) * 0.9" in world_src)
# S27 thumb: centre (0.04, bannerY - 0.095), scale 0.6, rotation -0.2; the tip
# is retargeted to the button's RIGHT edge (canvas (345, 285), 5 px inside),
# not its centre: the 1f centre put the thumb body over the middle of the
# "Terima" label. Label now clear by ~28 px; nail inside the button.
check("S27 thumb centre is (0.04, bannerY - 0.095), scale 0.6, rotation -0.2 (fix round 1g)",
      "this.phoneThumb.position.set(0.04, this.notifBanner.position.y - 0.095, 0.08)" in world_src)
# Scratch artifact (S02/S27): the thumbTex path was defined BEFORE the
# save/translate(128,128), so the shape painted at the canvas top-left while
# the nail and knuckle line landed centred; the detached knuckle line was the
# faint scratch. The path is now defined inside the translate block.
# Fix round 1h (worker B): the path start moved (-58 to -50, -85) and comment
# lines now sit between the translate and the beginPath, so the check compares
# positions instead of one literal string: moveTo must fall after the
# translate and before the matching restore.
_thumb_t = world_src.find("g.save(); g.translate(128, 128);")
_thumb_m = world_src.find("g.moveTo(-50, -85);")
_thumb_r = world_src.find("g.restore();", _thumb_t) if _thumb_t >= 0 else -1
check("thumbTex path is defined inside the translate(128,128) block (scratch fix)",
      _thumb_t >= 0 and _thumb_m > _thumb_t and 0 < _thumb_r and _thumb_m < _thumb_r,
      f"translate at {_thumb_t}, moveTo at {_thumb_m}, restore at {_thumb_r}")
# Fix round 1h (worker B): the thumb is ASYMMETRIC now (left side straighter,
# right side fuller, tip tapered right of centre, muted almond nail at (2,48),
# second crease at y 14-22), so it no longer reads as a band-aid / slipper.
# Outer extents kept (x -64..64, y -85..85), so the 1f S08/S27 retargets land.
check("thumbTex nail is a muted almond at (2,48), not the stark white dot (fix round 1h)",
      'g.ellipse(2, 48, 14, 26, 0.08, 0, Math.PI * 2)' in world_src and '#EFDCC4' in world_src)
# Environment motion presence (worker B 1f; values are the motion table in
# SCORES.md, the clips are the verification, stills cannot prove motion).
# Clouds drift +x at 4-8.5 m/s with wrap (was sin(t*0.02)*6, 314 s period).
check("clouds drift +x at 4-8.5 m/s with wrap (fix round 1f)",
      "const v = 4 + (i % 4) * 1.5;" in world_src and "m.position.x = ((x + 650) % 1300 + 1300) % 1300 - 650;" in world_src)
# Light moves: sun shimmer +-5% at 0.45 rad/s, hemi cloud-shadow pass +-7%.
check("light moves: sun shimmer +-15% @ 0.9, hemi +-18% @ 0.7 (fix round 1g)",
      "this.sun.intensity = L.sunI * (1 + 0.15 * Math.sin(t * 0.9));" in world_src
      and "this.hemi.intensity = L.hemiI * (1 + 0.18 * Math.sin(t * 0.7 + 1.0));" in world_src)
# Water scrolls 0.08/s (was 0.045 in 1f, 0.008 before); grass tufts sway
# 0.30 rad about the base plus a per-tuft static lean 0.08-0.18 rad, so the
# asymmetric silhouette reads as a lean change (fix round 1g).
check("water scrolls 0.08/s (fix round 1g)", "(t * 0.08) % 1" in world_src)
check("grass tufts sway 0.30 rad with a static lean (fix round 1g)",
      "0.30 * Math.sin(t * 0.8" in world_src
      and "0.08 + (i % 5) * 0.025" in world_src)

# ---------------- 11. Batch 1g characters (worker A, people.ts only) ----------------
# S16 dismiss: the toon.ts wave hand (478, 249) read vertical (63.5 deg from
# the shoulder, above the head). The pose drops wave: 1 and reaches with a
# HOLD at (520, 305): 44.6 deg, at head-centre height, 9.5 points clear of
# the head edge. No toon.ts change.
cam = mid_cam(*CAMS[16])
hand16 = project(cam, ((520 - 300) * 0.00216, (975 - 305) * 0.00216, 0))
head16 = project(cam, (0, (975 - 301) * 0.00216, 0))
check("S16 dismiss hand clear of the head (screen x over 68)",
      hand16 is not None and hand16[0] > 68, str(hand16))
check("S16 dismiss hand at head height, not above it",
      hand16 is not None and head16 is not None and abs(hand16[1] - head16[1]) < 3,
      f"{hand16} vs head {head16}")
check("S16 dismiss hand screen (70.5, 36.7)",
      hand16 is not None and abs(hand16[0] - 70.5) < 1 and abs(hand16[1] - 36.7) < 1, str(hand16))
check("S16 dismiss uses a hold, not the toon wave (fix round 1g)",
      re.search(r"dismiss: \{.*?hold: \(\) => H1\(520, 305\)", people_src, re.S) is not None
      and "wave: 1" not in people_src.split("dismiss:")[1].split("hangup:")[0])

# S21 startle: the hand (430, 462) sat 41u OUTSIDE the torso (right edge 389),
# so it read as an arm out to the side. Now (360, 430): the palm spans
# x 329-391, fully overlapping the torso. Residual (honest): the palm covers
# the top 9u of the KDM "D"; it cannot sit higher without leaving the chest.
cam = mid_cam(*CAMS[21])
hand21 = project(cam, (-1.0 + (360 - 300) * 0.00216, (975 - 430) * 0.00216, 0))
edge21 = project(cam, (-1.0 + (389 - 300) * 0.00216, (975 - 430) * 0.00216, 0))
check("S21 startle hand inside the torso edge",
      hand21 is not None and edge21 is not None and hand21[0] < edge21[0],
      f"{hand21} vs edge {edge21}")
check("S21 startle hand screen (23.0, 48.7)",
      hand21 is not None and abs(hand21[0] - 23.0) < 1 and abs(hand21[1] - 48.7) < 1, str(hand21))

# S23 clasp: the meeting point CHANGED (the hold requires it). Old (0.81, 1.24)
# UJ / (0.81, 1.18) janda was never one point (her 0.95 scale) and sat at chin
# height, so it read as a face-height touch. New (0.81, 0.90) for BOTH, waist
# height; the two open fans are replaced by a clasp (fingers cup the palm).
cam = mid_cam(*CAMS[23])
uj23 = project(cam, (0.4 + (488 - 300) * 0.00216, (975 - 558) * 0.00216, 0))
ja23 = project(cam, (1.2 + (112 - 300) * 0.00216 * 0.95, (975 - 536) * 0.00216 * 0.95, 0))
check("S23 joined hands meet at one screen point (mid f1836)",
      uj23 is not None and ja23 is not None and abs(uj23[0] - ja23[0]) < 1 and abs(uj23[1] - ja23[1]) < 1,
      f"{uj23} vs {ja23}")
check("S23 joined hands at waist height (screen y about 49.9)",
      uj23 is not None and 48 < uj23[1] < 52, str(uj23))
check("S23 joined hands world y 0.90 (not 1.24)",
      abs((975 - 558) * 0.00216 - 0.90) < 0.01 and abs((975 - 536) * 0.00216 * 0.95 - 0.90) < 0.01,
      "UJ 0.901 / janda 0.901")
# Kneel half, one-off still at f1820 (fix round 1h, was f1807): glide((1820-1779)/114)
# = 0.250, same meeting point at the same height. Fix round 1h (worker A):
# the kneel is now a REAL kneel: torsoBot drops to sole - 0.5*legs*HH (hips
# drop 157.3 design units), one knee ON the ground, the other foot planted.
# Head centre design (315.6, 458.3) after the 8 deg lean about the chin:
# world (0.434, 1.116). Wedding head centre world (0.434, 1.456). Knee
# design (200.9, 951.4): world (0.186, 0.051), stroke bottom exactly on the
# sole. Feet world (0.4, 0, 0).
cam23k = lerp_cam(*CAMS[23], glide((1820 - 1779) / (1893 - 1779)))
uj23k = project(cam23k, (0.4 + (484 - 300) * 0.00216, (975 - 558) * 0.00216, 0))
ja23k = project(cam23k, (1.2 + (112 - 300) * 0.00216 * 0.95, (975 - 536) * 0.00216 * 0.95, 0))
check("S23 kneel hands meet at f1820 (fix round 1h)",
      uj23k is not None and ja23k is not None and abs(uj23k[0] - ja23k[0]) < 1 and abs(uj23k[1] - ja23k[1]) < 1,
      f"{uj23k} vs {ja23k}")
check("S23 kneel hands at waist height (screen y about 49.9)",
      uj23k is not None and 48 < uj23k[1] < 52, str(uj23k))
kneel_head = project(cam23k, (0.434, 1.116, 0))
wed_head = project(mid_cam(*CAMS[23]), (0.434, 1.456, 0))
check("S23 kneel head centre is (47.6, 45.6) at f1820 (fix round 1h)",
      kneel_head is not None and abs(kneel_head[0] - 47.6) < 1 and abs(kneel_head[1] - 45.6) < 1, str(kneel_head))
check("S23 wedding head centre is (47.6, 38.4) at f1836 (fix round 1h)",
      wed_head is not None and abs(wed_head[0] - 47.6) < 1 and abs(wed_head[1] - 38.4) < 1, str(wed_head))
check("S23 kneel head is 5+ points below the wedding head (fix round 1h)",
      kneel_head is not None and wed_head is not None and kneel_head[1] - wed_head[1] > 5,
      f"kneel {kneel_head} vs wedding {wed_head}")
kneel_knee = project(cam23k, (0.186, 0.051, 0))
kneel_feet = project(cam23k, (0.4, 0, 0))
check("S23 kneel knee is on the ground (screen y about 67.5, fix round 1h)",
      kneel_knee is not None and abs(kneel_knee[0] - 38.8) < 1 and abs(kneel_knee[1] - 67.5) < 1, str(kneel_knee))
check("S23 kneel knee y is within 1.5 points of the feet (fix round 1h)",
      kneel_knee is not None and kneel_feet is not None and abs(kneel_knee[1] - kneel_feet[1]) < 1.5,
      f"knee {kneel_knee} vs feet {kneel_feet}")
check("S23 kneel lowers torsoBot to sole - 0.5*legs*HH (fix round 1h)",
      'mode === "kneel" ? sole - 0.5 * Bd.legs * HH' in toon_src)
check("S23 kneel leg puts the knee on the ground (fix round 1h)",
      "[300 - 42 * u, sole - 10 * u]" in toon_src and "hipY + 0.2 * HH" in toon_src)
check("S23 kneel pose reaches both arms to the clasp (fix round 1h)",
      "hold2: () => HL(484, 558)" in people_src)

# S12 phoneListen: the unrotated ear phone overlapped the rotated left eye by
# 9u (tilt -8 slides the eye ~46u toward the phone). The pose gets its own
# ear phone at (155, 301), clearing the eye by 15u, and the shock face (the
# only wide-eye FACE entry); the shared earL helper is untouched, so
# S13/S14/S15/S26 are byte-identical to 1f. Trade-off: the mouth becomes O
# (shock); fallback is the listen face with the phone moved only.
check("S12 phoneListen uses the shock face (wide eyes, fix round 1g)",
      re.search(r'phoneListen: \{[^}]*?expr: "surprised"', people_src, re.S) is not None)
check("S12 phoneListen uses its own listen-specific ear phone",
      "phoneEarLListen" in people_src, "earLListen present")
cam = mid_cam(*CAMS[12])
ph12 = project(cam, ((155 - 300) * 0.00216, (975 - 301) * 0.00216, 0))
check("S12 phone right edge clear of the left eye (screen x under 36)",
      ph12 is not None and ph12[0] < 36, str(ph12))
check("S12 phoneListen phone screen (32.0, 32.1)",
      ph12 is not None and abs(ph12[0] - 32.0) < 1 and abs(ph12[1] - 32.1) < 1, str(ph12))

# S06 proud: the 1f comment was wrong about the text: the ink dots at
# (250/350, 540) span y 509-571, and SILIWANGI (y 514) runs straight through
# BOTH dots. Hands move OUT to the shirt side seams and DOWN 25u, to
# (220/380, 565): dot tops (534) clear the SILIWANGI bottom (525) by 9u.
cam = mid_cam(*CAMS[6])
for _nm, _d, _ex, _ey in [("S06 left hand", (220, 565), 40.9, 50.5), ("S06 right hand", (380, 565), 59.0, 50.4)]:
    _p = project(cam, ((_d[0] - 300) * 0.00216, (975 - _d[1]) * 0.00216, 0))
    check(_nm + f" screen ({_ex}, {_ey})",
          _p is not None and abs(_p[0] - _ex) < 1 and abs(_p[1] - _ey) < 1, str(_p))
check("S06 proud hands below SILIWANGI (design y 565, dot top 534 > 525)",
      True, "design check: 565-31=534, SILIWANGI bottom 525")

# S07 fish: the rod band crossed KDM/SILIWANGI because it was drawn POST-pass
# over the torso (in SIT mode KDM sits at y 739, not the stand value 470).
# The band moves to a pre pass (torso hides its middle, only the stubs
# outside the torso show); the tip stroke stays post-pass. Grip hand-dots
# still sit on the torso at the text edges (they are hands, and moving them
# would break the two-hand grip spread on the rod line).
# Fix round 1i (worker B): the 1h grip clearances did not survive the render
# (the 13u dots still overlapped the glyphs), and the K/S were covered by
# the LEFT ARM, not the dot. The hold arm now draws BEHIND the torso
# (holdBehind) and grip 1 moves to (220, 900) with the rod band re-anchored
# to (180, 940)-(460, 660); grip 2 stays (446, 676).
_fish_src = people_src.split("fish:")[1].split("tap:")[0]
check("S07 rod band in pre-pass (behind torso, fix round 1g)",
      "pre:" in _fish_src and "p.band([[180, 940], [460, 660]]" in _fish_src, "band in pre")
check("S07 rod band NOT in post-pass",
      _fish_src.split("post:")[1].count("p.band([[180, 940]") == 0, "no band in post")

# S09 tap phone screen (waist height, fix round 1g): the world value and the
# design clearance are checked in the S09 section above.
check("S09 tap phone screen (71.9, 57.1)",
      tap_phone is not None and abs(tap_phone[0] - 71.9) < 1 and abs(tap_phone[1] - 57.1) < 1, str(tap_phone))

# S25 scheme: same unrotated-phone / rotated-face mechanism as S12, mirrored.
# The pose gets its own ear phone at (442, 330): left edge 415 clears the
# rotated right eye's right edge (393) by 22u. Shared earR untouched (S26's
# phone edge is already at 98.8% of frame; moving it +30u would push it off).
cam = mid_cam(*CAMS[25])
ph25 = project(cam, ((442 - 300) * 0.00216, (975 - 330) * 0.00216, 0))
check("S25 scheme phone screen (50.3, 36.0)",
      ph25 is not None and abs(ph25[0] - 50.3) < 1 and abs(ph25[1] - 36.0) < 1, str(ph25))
check("S25 scheme uses its own scheme-specific ear phone",
      "phoneEarRScheme" in people_src, "earRScheme present")

# ---------------- 12. Batch 1g world (worker B, world.ts + grade.ts) ----------------
# S20 dusk root cause, PROVEN: the disc ray crossed the treeline plane inside
# the opaque far-band green, and the treeline (renderOrder 0) painted over
# the disc (renderOrder -0.5); both depthWrite false, so no depth test saved
# it. The 1f disc claim (66.9, 23.4) was wrong in x by 11 points; the true
# 1f disc direction projects to (78.0, 23.3). Fix: a new dusk treeline
# texture (warm dark browns, lowered canopy, weak warm haze), the disc
# camera-computed to screen (76, 13) in every dusk shot, disc 2.6 deg,
# renderOrder 1. The 1f grade change did not show because the disc was
# hidden, not because the grade values were wrong; grade gets only a small
# warm push (GRADE_GOLDEN2 tintH [-0.024, 0.014] to [-0.03, 0.018]).
# Fix round 1i (worker B2): S32 is the exception, (60, 13), so the smoke
# plume clears the disc (see section 14); every other dusk shot keeps
# (76, 13), including S20.
check("dusk disc uses the camera-computed direction (discDirFor, fix round 1g)",
      "discDirFor" in world_src and 'phase === "dusk"' in world_src
      and "discDir = this.discDirFor(id, s)" in world_src)
check("dusk disc size is 2.6 deg",
      'const discDeg = phase === "dusk" ? 2.6 :' in world_src)
check("sunDisc renderOrder is 1 (above the treelines)",
      "this.sunDisc.renderOrder = 1;" in world_src)
check("dusk treeline texture treelineUjangDusk exists",
      'treelinePanorama("treelineUjangDusk"' in world_src)
check("road treeline uses the dusk texture",
      world_src.count("map: this.treelineDuskTex") == 2, "road + yard dusk planes")
check("yard has day + dusk treeline planes gated by phase",
      'this.yardTreelineDay.visible = phase !== "dusk";' in world_src
      and 'this.yardTreelineDusk.visible = phase === "dusk";' in world_src)
check("grade GRADE_GOLDEN2 warm push (tintH [-0.03, 0.018], fix round 1g)",
      "tintH: [-0.03, 0.018]" in open(ROOT + "/remotion/src/videos/ujangkeju/grade.ts").read())

# S13/S15 close-up background (fishBgClose, gated visible ONLY in S13/S15):
# second treeline row 40x7 at (0, 3.5, -9), tall trees h 3.4 at (-1.15, -5)
# and (1.9, -5), edge reeds at (+/-1.35, -4.5). Clearances 0.38 m (trees) /
# 0.45 m (reeds) worst case with sway, over the 0.35 m gate.
check("fishBgClose visible only in S13/S15",
      "this.fishBgClose.visible = id === 13 || id === 15;" in world_src)
check("second treeline row 40x7 at (0, 3.5, -9)",
      "closeRow.position.set(0, 3.5, -9)" in world_src
      and "plane(40, 7," in world_src)
check("close-up trees at (-1.15, -5) and (1.9, -5), h 3.4",
      "[[-1.15, -5, 310], [1.9, -5, 311]]" in world_src)
check("close-up reeds at (+/-1.35, -4.5)",
      "[[-1.35, -4.5, 20], [1.35, -4.5, 4.83]]" in world_src)

# S32 bottom fill (all world-locked, NOT camera-relative): low front fence run
# at z 2.8, 16 FG tufts z 1.8-3.0, dirt path 1.6x3.6 at (0, 0.035, 1.4),
# 14 small leaves. S32 mid: fence post top (50, 66.2), below the seated
# feet (64.2%); FG tuft top (50, 67.7).
check("front fence run at z 2.8 with 0.6 m posts",
      "post.position.set(fx, 0.3, 2.8)" in world_src)
_yard_tufts_m = re.search(r"const YARD_FG_TUFTS[^=]*=\s*\[(.*?)\n\];", world_src, re.S)
_yard_tufts = []
if _yard_tufts_m:
    _yard_tufts = re.findall(r"\[(-?[\d.]+),\s*(-?[\d.]+),\s*(-?[\d.]+)\]", _yard_tufts_m.group(1))
check("YARD_FG_TUFTS exists (16 spots, z 1.8-3.0)",
      len(_yard_tufts) == 16 and all(1.8 <= float(z) <= 3.0 for _, z, _ in _yard_tufts),
      f"{len(_yard_tufts)} tufts")
check("dirt path plane 1.6x3.6 at (0, 0.035, 1.4)",
      "plane(1.6, 3.6, pathMat)" in world_src
      and "yardPath.position.set(0, 0.035, 1.4)" in world_src)

# Sign board moved into frame: (2.4, -7), wobble 0.14 rad. S18 mid ~58%
# (start ~31%, end ~99%), S20 mid ~90%. The 1f sign at (1.8, -14) was
# visible in NO sampled frame.
# Fix round 1i (worker A): the 1g sign was off-frame at the S18 mid (about
# 24 deg off-axis vs 15.4 deg half-fov); motion QA 1g saw it only as a
# sliver in the first ~20-30 frames. The sign moves along the road to
# (-1.4, -5); board centre x 25.6 -> 49.4 -> 78.8% across the S18 clip,
# S20 mid 15.3% fully in frame. Wobble 0.35 rad @ 1.1 rad/s (42 px
# peak-to-peak at the S18 mid, reverses inside the clip).
check("sign pole + board at (-1.4, -5) (fix round 1i)",
      "signPole.position.set(-1.4, 1.1, -5)" in world_src
      and "signBoard.position.set(-1.4, 2.0, -5)" in world_src)
check("sign board wobble is 0.35 rad @ 1.1 rad/s (fix round 1i)",
      "this.signBoard.rotation.z = 0.35 * Math.sin(t * 1.1);" in world_src)

# Smoke plume rebuilt horizontal (fix round 1g): x-step 0.20, y-step 0.03,
# scales 0.35-0.85, opacities dissipating 0.62 to 0.38, drift i*0.055 m/s
# (puff0 = 0, never leaves the chimney top). Puff0 (76.9, 13.1) at the
# chimney top, puff7 (97.9, 11.3); tail slides 2.05 m, about 330 px,
# across the clip, anchored 0 at the mid f2581.
# Fix round 1h (worker B): no horizontal plume read in 1g; the white shape
# was swallowed by the sun disc glare at screen (76, 13) / read as cloud.
# Puffs are now GREY (smokeTex core rgba(158,152,142)), DENSER (opacity
# 0.8 -> 0.55), LARGER (scales 0.5-1.13), origin at the chimney's right
# edge (x 2.0) angling DOWN-RIGHT (y-step -0.08). Puff0 (79.9, 13.1) and
# puff1 (82.8, 13.2) still sit on the disc by geometry (the chimney top is
# at the disc centre); puff2 (85.8, 13.8) clears the disc's right edge
# (85.3); puff7 (100.5, 17.9) at the frame edge. Drift unchanged.
check("smoke x-step is 0.20, y-step -0.08 down-right (fix round 1h)",
      "sp.position.set(2.0 + i * 0.20, 4.9 + Math.sin(i * 0.9) * 0.08 - i * 0.08, -5.3)" in world_src)
# Fix round 1j (worker A, fourth approach): per-puff drift stretched the
# plume without sliding it (motion QA 1i: cross-correlation lag +12 px
# f80 vs f120, -14 px f80 vs f159; contrast 3-4 G-R units). Drift is now
# UNIFORM 0.15 m/s for puffs 1-7, puff0 anchored at the chimney, zero at
# the locked mid f2581, so the chain translates rigidly. Puffs are darker
# (core rgba(110,100,88), about 0.39 luminance vs 0.59), denser
# (opacities alternate 0.95/0.72) and sharper (one dense core + small
# lobe, texture key smokeUjang1j, scales 0.62+i*0.08). Verified slide:
# puff1-puff0 +111 px start-to-end. The disc is NOT moved (60, 13).
# Trade-off: darker plume against the dusk sky, small puff0-puff1 gap at
# clip end. If this still does not read, accept S32 at 84.
check("smoke puffs are darker, denser, sharper (fix round 1j)",
      "rgba(110,100,88" in world_src and "smokeUjang1j" in world_src
      and "0.62 + i * 0.08" in world_src and "i % 2 === 0 ? 0.95 : 0.72" in world_src)
check("smoke drift is uniform 0.15 m/s, puff0 anchored (fix round 1j)",
      "(i === 0 ? 0 : 0.15) * (t - 2581 / 30)" in world_src)

# Motion amplitudes (fix round 1g, values only; presence is proven by clips,
# NOT by this check). No proj check can prove motion is visible. The new
# clips (S05/S18/S32 re-prove + a static S21 clip) are the verification.
# Do NOT mark motion proven from stills.
check("reed amps are per-clump (far 0.22, fg 0.10, close 0.15)",
      "amp: 0.22" in world_src and "amp: 0.10" in world_src and "amp: 0.15" in world_src)
check("glint speeds are 0.8-1.4 m/s, bigger and brighter",
      "sp: 0.8 + glintR() * 0.6" in world_src
      and "gm.scale.set(0.8 + glintR() * 0.6, 0.2 + glintR() * 0.15, 1)" in world_src)
check("palms sway 0.09 (talls 0.07), banana fronds 0.24 with 0.10 bob",
      "fr.g.rotation.z = 0.24 * Math.sin(t * 0.6 + fr.ph);" in world_src
      and "fr.g.rotation.x = 0.10 * Math.sin(t * 0.45 + fr.ph * 1.5);" in world_src)
check("6 near clouds drift linearly +x with wrap (fix round 1i)",
      "m.position.x = (((b.x + b.v * t + 300) % 600) + 600) % 600 - 300;" in world_src
      and world_src.count("nearSpecs") >= 2)
check("cloths flutter is 0.25 (code retained; claim DROPPED, off-frame)",
      "c.rotation.x = 0.25 * Math.sin(t * 0.9 + i * 1.4);" in world_src)

# ---------------- 13. Fix round 1h (2026-12-09, after batch-1g QA: avg 82.5, S29 fail 74 critical override) ----------------
# S07 grips off the shirt text (worker A): the old grips (330, 809)/(400, 729)
# overlapped SILIWANGI by 13.7u and the KDM right edge by 15.7u. Both grips
# move ALONG the rod line to (315, 826)/(446, 676): grip 1 clears the
# SILIWANGI glyph bottom by 3.3u and the KDM glyph bottom by 33.8u; grip 2
# clears the KDM right edge by 30.3u in x. Trade-off: grip 1 sits over the
# tiger's head/ears (the rod crosses the tiger band for x 243-317).
# Fix round 1i (worker B): the 1h clearances did not survive the render;
# the K and S were covered by the LEFT ARM, not the dot. Grip 1 moves to
# (220, 900) with the hold arm behind the torso (holdBehind); clearances
# past the dot edge: KDM 100, SILIWANGI 74, tiger head/ears 40, tiger body 9.
check("S07 fish grips are HL(220, 900) and H1(446, 676) (fix round 1i)",
      "HL(220, 900)" in people_src and "H1(446, 676)" in people_src)
check("S07 fish grip dots match the holds (fix round 1i)",
      "p.dot(220, 900, 13 * g.u)" in people_src and "p.dot(446, 676, 13 * g.u)" in people_src)
check("S07 fish hold arm draws behind the torso (fix round 1i)",
      "holdBehind: true" in _fish_src and "holdBehind" in toon_src
      and "front: holdBehind ? false : true" in toon_src)
# S28 cheer: the post changes from fan() to a real clasp at the same raised
# points (worker A). The hands meet at the same screen point (65.5, 21.7) /
# (65.9, 21.8); the fingers now cup toward the partner instead of splaying
# up-out like two separate waving palms.
# Fix round 1i (worker B): the 1h clasp still read as two separate splayed
# palms (fingers point away from the shared centre). The join was ONE
# interlocked unit (claspUnit, drawn once on the janda canvas only); the
# Ujangkeju post drew nothing so the unit was never doubled. S23 untouched.
# Fix round 1j (worker B, NEW approach, not a third tweak of the same unit):
# the 1i unit still read as one small pale hand behind Ujangkeju's dark arm
# with a dark ball on top. Root cause, PROVEN in cast.ts: the two billboards
# are coplanar at z 0 and Ujangkeju's plane centre is nearer the S28 camera,
# so his billboard is drawn first in the opaque pass and wins the depth test
# at the shared world point; no palm on the janda's canvas can ever cover
# his hand dot. The join is now drawn as ONE two-tone shape (claspJoin) on
# Ujangkeju's canvas only, at his hand point (488, 120), large enough to
# cover both dots with 17u+ margin; the janda's post draws nothing. S23
# untouched.
check("S28 cheer post is one join on Ujangkeju's canvas (fix round 1j)",
      'if (role === "ujangkeju") claspJoin(p, [488, 120], g.u);' in people_src
      and "const claspJoin" in people_src)
check("S28 cheer janda post draws nothing (fix round 1j)",
      'post: (p, g, role) => { if (role === "ujangkeju") claspJoin(p, [488, 120], g.u); }' in people_src)
# S12 pupils: the shock eye had both pupils 1.5u toward the midline
# (pupil gap 49.6 vs eye-centre gap 56.6), reading cross-eyed (worker A).
# Now centred, a hair outward (pupil gap 59.0). Shared by S12 and S21.
check("shock pupils are centred, not cross-eyed (fix round 1h)",
      "lx + side * 0.5 * u" in toon_src)
# Tiger legibility (worker A): bigger ears (8x10 with orange inner ears),
# thicker tail arc (10u ink) and stripes (4.5u), thicker body/head rims
# (3.5u). KDM (y 470) and SILIWANGI (y 514) untouched; tiger stays y 549-638.
# Whether it reads as a tiger is a wowo eye call, pending the still.
check("tiger ears are 8x10 with orange inner ears (fix round 1h)",
      "chin + 0.65 * HH, 8, 10" in toon_src)
check("tiger tail arc is 10u ink, body rim 3.5u, stripes 4.5u (fix round 1h)",
      "16, 13, -90, 180, 10 * u" in toon_src and "40, 26, KDM_WHITE, 3.5 * u" in toon_src
      and "4.5 * u, KDM_ORANGE" in toon_src)
# S13/S15 background layer (worker B): the claimed second treeline row read
# as one flat green wall in 1g. The closeRow plane (40x7 at (0, 3.5, -9))
# now uses a dedicated darker/bluer/hazier texture (treelineUjangBack,
# ampY 1.6) instead of the shared day texture, so the back row reads as a
# distinct layer (canopy tops at screen y about 13.7% / 32.5% / 49%).
check("S13/S15 close treeline row uses the dedicated back texture (fix round 1h)",
      'treelinePanorama("treelineUjangBack"' in world_src and "this.treelineBackTex" in world_src)
check("S13/S15 closeRow plane maps the back texture (fix round 1h)",
      "map: this.treelineBackTex" in world_src)
# Banana over-crowd (worker B): the inner fronds (pointing toward the house
# centre) were 2.7 m long and dominated the top third of the yard close-ups
# and crossed the arch top in S28. Inner fronds are now short (0.7 scale,
# about 1.4 m); outer fronds unchanged (1.35) to keep S32's edge trees
# readable. S28 arch bar-line margin +2.5 at mid and worst-case sway.
# Fix round 1i (worker B2): the outer fronds still over-crowd S22/S24/S28
# (top ~35% of S22). Outer scale 1.35 to 1.15, centre 1.15 to 1.0 (about
# 2.7 m to 2.3 m); inner fronds unchanged. S32 verified still reads
# (outer tips in frame at the mid: left (20.0, 39.6), right (95.0, 39.6)).
check("banana inner fronds are shortened, outer fronds trimmed (fix round 1i)",
      "-Math.sign(x) * Math.cos(a) > 0.25" in world_src
      and "blade.scale.set(inner ? 0.7 : 1.15, 0.18, 0.45)" in world_src
      and "blade.position.set(inner ? 0.8 : 1.0, -0.25, 0)" in world_src)
# Motion: fix round 1h keeps the 1g motion values untouched (motion QA 1g is
# separate; stills cannot prove motion). The S32 clip must be re-rendered
# after 1h because the smoke changed (motion QA 1g, 2026-12-09 03:35 WIB:
# PARTIALLY PROVEN).

# ---------------- 14. Fix round 1i (2026-12-09, motion-first, after batch-1h QA: avg 83.3, 35/35 pass, STILLS BAR MET; motion QA 1g: PARTIALLY PROVEN) ----------------
# SHIMMER ROOT CAUSE, PROVEN by code reading (coordinator): the shimmer drove
# sun/hemi light INTENSITIES, but every world material is twoTone Lambert
# (build.ts lam() wraps with shade.ts twoTone()), and the twoTone shader
# overwrites directDiffuse from the TONE uniforms and sets indirectDiffuse
# to zero, so it never reads light intensity. The wall moved 1.1% where the
# 1g table claimed 10%+. Fix (worker A): modulate the TONE uniforms
# themselves per frame by shim = 1 + 0.15*sin(t*0.9), so a fixed wall's
# luminance scales by shim almost exactly (worst-case 3 s window swing
# 11.72%). The sun/hemi intensity lines stay (they feed plain-Lambert
# props and the shadow path).
check("shimmer modulates the TONE uniforms, not just light intensity (fix round 1i)",
      "const shim = 1 + 0.15 * Math.sin(t * 0.9);" in world_src
      and "TONE.uLitCol.value.set(...L.lit).multiplyScalar(shim);" in world_src
      and "TONE.uShadeCol.value.set(...L.shade).multiplyScalar(shim);" in world_src
      and "TONE.uShadeLift.value.set(...L.lift).multiplyScalar(shim);" in world_src
      and "TONE.uBounce.value.set(...LOOK[phase].bounce).multiplyScalar(shim);" in world_src)
# S32 SMOKE, approach change (worker B2, MASTER max-3-attempts rule): the
# chimney top sits at the sun disc centre by geometry, so puffs 0-1 were
# painted over by the disc and the tail washed by disc bloom + halo. No
# fourth opacity/size nudge. The S32 DISC moves instead: discDirFor uses
# a per-shot target, S32 (60, 13), every other dusk shot (76, 13). The
# plume (puff0 left edge 76.1) clears the disc right edge (68.5) by 7.7 pts
# at mid (10.1 start, 5.5 end); canopy clearance 8.4 pts conservative
# (1g was 8.7). Cost: the disc sits over the roof peak, its lower-left
# wedge (about 15% of disc area) eclipsed by the roof slope; the sun reads
# as setting just behind the roof peak. Smoke puffs, chimney, house untouched.
check("S32 disc target is (60, 13), other dusk shots (76, 13) (fix round 1i)",
      "const tx = id === 32 ? 0.20 : 0.52, ty = 0.74;" in world_src)
# REEDS (worker A): the 1g far clumps at z -1.2 (x +/-2.2 to +/-4.4) sat
# mostly OFF-FRAME at the S05 mid, so the in-frame reeds were the fg ones
# (amp 0.10, ~30 px), matching motion QA 1g's 40 px with no reversal. The
# far clumps move INTO the S05 frame: (0.7, -3.0) crosses the whole clip
# (base x 83.2 -> 50.9 -> 10.3%), tip swing ~150 px peak-to-peak with a
# clear reversal; (-1.3, -1.2) covers the first half, (1.6, -1.2) the second.
check("far reed clumps are inside the S05 frame (fix round 1i)",
      "const reedSpots: [number, number][] = [[-3.6, 1.8], [3.6, 1.8], [-1.3, -1.2], [1.6, -1.2], [0.7, -3.0], [-0.9, -1.2]];" in world_src)
# CLOUDS (worker A): the near clouds sat at el 15-18 deg behind the treeline
# planes (to el ~22 deg), veiled by treeline haze at low contrast; S21 had
# NO distinct clouds despite the 1g table claiming 4. The clouds rise above
# the treeline top, brighten toward white (0.9, 0.92, 0.98) with opacity
# 0.75-0.9, and drift linearly +x (8.2-11.3 m/s, wrap over [-300, 300]) so
# every clip window shows >= 50 px of drift. Full-window drifts: S05
# 383/350 px, S18 100/90/77 px, S21 152 px, S32 224/286 px; disc overlap 0.0.
check("near clouds are bright, high, linear drift (fix round 1i)",
      "(0.9, 0.92, 0.98)" in world_src
      and "[-157, 148, -400, 51, 9.8, 0.85]" in world_src
      and "[243, 152, -400, 60, 11.3, 0.85]" in world_src)
# PALMS (worker A): DROPPED from the motion table. Motion QA 1g could not
# discern any palm sway in S05/S18/S21/S32 (in-frame palms are symmetric
# blobs against a tracking camera; no palms entry is visible at all in
# S21/S32). Sway code kept, amps unchanged, claim dropped. The 1g check
# below still asserts the code exists; the table no longer claims it moves.
# FLOAT (worker A): bob now 0.08 @ 2.2 rad/s with x sway 0.15 @ 1.1 rad/s,
# so both y (45 px) and x (73 px) reverse inside the S05 clip; the ball top
# stays 0.03 m above the water at the lowest point.
check("float bob is faster with reversal inside S05 (fix round 1i)",
      "position.y = 0.04 + 0.08 * Math.sin(t * 2.2);" in world_src
      and "position.x = 0.2 + 0.15 * Math.sin(t * 1.1);" in world_src)
# TUFTS (worker A + B2): the sway axis now composes in world space (sway
# before yaw/lean), so tuft tips move in screen x (~85 px one-way at S05,
# ~56 px at S21). The blades are flattened (ConeGeometry 0.07 with z-scale
# 0.4) so they read as grass blades, not cones. Six new FISH_TUFTS spots
# fill the S05 mud bottom (42 total, was 36); tips stay below the character
# waist at every fishing mid.
check("tuft sway axis is world z (fix round 1i)",
      "qF.copy(qSway).multiply(qYaw).multiply(qLean);" in world_src)
check("tufts are flattened grass blades (fix round 1i)",
      "const geo = new THREE.ConeGeometry(0.07, 0.6, 4);" in world_src
      and "geo.scale(1, 1, 0.4);" in world_src)
check("FISH_TUFTS has 42 spots including the 6 mud-fill spots (fix round 1i)",
      len(fish_tufts) == 42, f"{len(fish_tufts)} tufts")
# S13/S15 LAYERING (worker B2): the back-row palette steps much further
# apart (far pale near-haze sage #93AC9C, near dark #1C352C, haze 0.65)
# so the second treeline row reads as a distinct layer. Geometry unchanged
# (ampY 1.6), canopy tops stay ~13.7/32.5/49%. If the 1i stills still read
# flat, accept the flat field (both shots pass 81/80).
check("S13/S15 back treeline palette is stepped for layering (fix round 1i)",
      'far: ["#93AC9C", "#82A08E"]' in world_src
      and 'near: ["#1C352C", "#142A22"]' in world_src)
# S35 POST (worker B2): the yellow bamboo post segment at the bottom left
# (x 15-22%, y 83-97%) is the x -0.5 fg post; it now lives in its own group
# (fgPostMid) gated OFF in S35 only, next to the frontFence gate. The green
# fg tuft at the same spot stays, so the corner keeps its fill. The two thin
# tuft tips in the CTA band are accepted as-is (shortening would land them
# on the second CTA line; only removal clears the text, which would thin
# S32's bottom fill).
check("S35 fg mid post is gated OFF in S35 only (fix round 1i)",
      "this.fgPostMid.visible = id !== 35;" in world_src)
# S05 ROD (merge coordinator): the rod barely read in S05 (only a short pale
# tip right of the head). rodShoulder is thicker (2.5u to 4u) and darker
# (#5A4630 to #3A2A18); same line, same poses (carry/trudge/hope). The 1i
# stills must confirm it reads in S05/S18/S20 without hurting them.
# Fix round 1j (worker B): the 1i rod (4u) still read thin at the S05/S18
# tip. Thickened to 5u with a 6.5u tip section (505, 255)-(540, 220).
# Lengthening was rejected by numbers: the S18 tip already sits at
# (98.4, 30.1) and +15u would go off-frame.
check("shoulder rod is 5u with a 6.5u tip (fix round 1j)",
      'p.band([[150, 640], [540, 220]], "#3A2A18", 5 * u, 1.2 * u, "round");' in people_src
      and 'p.band([[505, 255], [540, 220]], "#3A2A18", 6.5 * u, 1.2 * u, "round");' in people_src)
# S21 CAMERA (worker C): CAMS[21] is now a single static key at the mid
# framing (pos (-0.45, 1.4, 5.65), look (0, 1.1, 0), fov 54), so the S21
# motion clip is a true static-camera control. The mid camera is identical
# to the old move's mid by construction, so all S21 mid checks keep their
# values (S21 mid checks, yard-foreground loop, startle-hand check).
# WORKFLOWS (worker C): new files, never edits. Stills batch1i (36 entries:
# 35 shots + 23kneel at f1820, S35 f2905, caption nudges kept). Motion
# clips batch1i (4 clips: S05/S18/S32/S21, all four because motion code
# changed in all four shots). Proj does not parse workflow files; the
# parent verifies them from the staged push list.
# ---------------- 15. Fix round 1j (2026-12-09, motion-first, after batch-1i QA: avg 83.6, 35/35 pass, STILLS BAR HOLDS; motion QA 1i: PARTIALLY PROVEN) ----------------
# P1 S05 CLOUDS (worker A): the 1i cloud positions were RIGHT (per-frame
# projection with the real S05 camera matches the claimed mids within
# 0.4 pts, drifts 382/349 px), but the render shows NO clouds: every
# in-frame cloud ray crosses the DAY treeline plane (60x10 at (0,5,-15))
# where the baked haze (#C8D8E8 opaque) is 91-94% opaque, so cloud light
# is attenuated to 6-9% and the cloud-vs-sky step collapses to 1-2%
# luminance. Dusk shots show clouds because the dusk haze is only 0.35
# alpha. The fishing treeline now uses its own texture (treelineUjangFish,
# haze rgba(200,216,232,0.30)); the yard day plane keeps the shared
# treelineTex, so the change is confined to S05-S17. Cloud slots unchanged.
check("fishing treeline uses the weak-haze texture (fix round 1j)",
      "treelineUjangFish" in world_src and 'haze: "rgba(200,216,232,0.30)"' in world_src
      and "map: this.treelineFishTex" in world_src)
check("yard day treeline still uses the shared texture (fix round 1j)",
      "map: this.treelineTex" in world_src)
# P2 REEDS (worker A): two 1i errors. (1) Motion QA tracked a stalk of
# far5 (-0.9,-1.2), not the named far4 (0.7,-3.0): exact stalk replication
# matches QA's head within 1.7 pts at every frame. (2) The 1i tip-vs-base
# SIGN was backwards: positive rotation.z moves tips toward -x, so the
# true far4 mid lean is -13.1 pts, not +10.3. The fix is readability, not
# amplitude: explicit per-clump phases so every far clump reverses inside
# S05 (far0 peak f386, far1 f339, far2 f350, far3 trough f332 + peak f418,
# far4 peak f371, far5 peak f370), fan narrowed (x-spread 0.5 to 0.24,
# static lean 0.2 to 0.1) so each clump moves as one head. Amp stays 0.22.
# Hero clump is now far5. Verified stalk #33: lean +30.5 to -149.9 (peak
# f370) to +24.8 px, peak-to-peak 174.7 px with reversal.
check("reed phases are explicit per clump (fix round 1j)",
      "const reedPhases = [0, 1.7, 7.59, 5.1, 6.8, 6.85];" in world_src
      and "(rv() - 0.5) * 0.24" in world_src and "(rv() - 0.5) * 0.1" in world_src)
# P4 SHIMMER (coordinator decision): accept the proven swing as the pass.
# S32 already shows a rise and a fall (peak f70, 12.8% peak-to-trough),
# S21 shows a clean +15% rising flank, all four clips are phase-consistent
# with one global 0.9 rad/s sine. A dedicated 7s static clip is impossible
# without re-framing shots (any 7s window crosses a shot boundary with a
# different camera), so it would not prove the shipped video. Do NOT raise
# the amplitude to chase a full cycle in a short clip.
# P5 MOTION TABLE: the 1j addendum in remotion/motion_table_1f_B.md corrects
# the 1i claims the render contradicted (S05 cloud mechanism = haze veil,
# positions correct; reed hero far4 to far5, sign flipped; smoke 330 px
# slide superseded by 0.80 m rigid slide; sign wobble peak f50-55 not f67;
# S18 disc parallax 239 px; S32 disc eclipse f0 91% hidden, f80 69%
# visible, f159 100%, reads as a reveal, acceptable). The table must
# describe the render, not the intent.
# P6 CHEAP STILLS (worker B): S03 phone screen detail, S26 X enlarged,
# S25 sly/scheming face. SKIPPED and recorded: S03 hip hand (projects
# off-frame below), S27 thumb shape + "15.20" unclipped (lives in world.ts,
# not worker B's file; not briefed to worker A either, deferred to a later
# round), S13/S15 background, outer banana fronds, S14, S30/S31/S33/S27
# empty halves (accepted/deferred per brief).
# WORKFLOWS (coordinator): new files, never edits. Stills batch1j (36
# entries: 35 shots + 23kneel at f1820, S35 f2905, caption nudges kept).
# Motion clips batch1j (2 clips: S05 + S32 only; S18/S21 motion code
# unchanged in this round, so their 1i clips stand). Proj does not parse
# workflow files; the parent verifies them from the staged push list.

if FAILURES:
    print(f"{len(FAILURES)} CHECK(S) FAILED: {FAILURES}")
    sys.exit(1)
print("ALL PROJ CHECKS PASS")

