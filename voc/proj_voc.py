#!/usr/bin/env python3
"""Project checks for VOC DAGANG ATAU MENJAJAH?, 21-shot board (INFOIN AJA, 76.00 s LOCKED).

Simplified from proj_ujangkeju.py: no camera projection (stills QA judges
framing visually in batch 1); the checks here are the lock invariants.

Checks:
1. Frame table (parsed from story.ts, the source of truth): shots
   contiguous, sum 2280, each 1.2-6.0 s, mid-shot still frames inside
   their shot; boundaries match locked_table.json exactly.
2. words.ts: 157 words, sorted, inside [0, 76], last word ends 75.24 s;
   word lists per shot match locked_table.json shots.
3. Phase windows inside their shots (locked_table.json phases, offsets
   from shot start): sealPhase S07 5-20, counterPhase S14 10-106,
   cannonPhase S16 54-65, stampPhase S18 91-139; story.ts phase
   functions carry the same shot ids and offsets.
4. Pose keys: every pose used in charSlots is a member of the CharPose
   union in story.ts; every role used is a member of CharRole.
5. Beats + overlays: beats.ts is the real librosa file (180 beats,
   BEAT_BPM 143.55, beatPulse exported, not a stub); Voc.tsx shows the
   place label MALUKU 1602 only f0-134 and fades the CTA in at f2258
   (one frame after the last word ends f2257).
"""
import json
import re
import sys

ROOT = "/home/hatch/workspace/PROJECT_VOC"
STORY = ROOT + "/remotion/src/videos/voc/story.ts"
WORDS = ROOT + "/remotion/src/videos/voc/words.ts"
VOC = ROOT + "/remotion/src/videos/voc/Voc.tsx"
BEATS = ROOT + "/remotion/src/videos/voc/beats.ts"
LOCKED = ROOT + "/locked_table.json"
TOTAL = 2280

FAILURES = []


def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + ((" :: " + detail) if detail else ""))
    if not ok:
        FAILURES.append(name)


story = open(STORY).read()
words_src = open(WORDS).read()
voc_src = open(VOC).read()
beats_src = open(BEATS).read()
locked = json.load(open(LOCKED))

# ---------------- 1. frame table (parsed from story.ts) ----------------
shots = []
for m in re.finditer(r"\{\s*id:\s*(\d+),\s*a:\s*(\d+),\s*b:\s*(\d+),", story):
    shots.append((int(m.group(1)), int(m.group(2)), int(m.group(3))))
shots.sort()
check("shots: 21 shots", len(shots) == 21, f"found {len(shots)}")
ok = True
for i, (sid, a, b) in enumerate(shots):
    if sid != i + 1:
        ok = False
    if i == 0 and a != 0:
        ok = False
    if i > 0 and a != shots[i - 1][2]:
        ok = False
    dur = (b - a) / 30
    if not (1.2 <= dur <= 6.0):
        ok = False
        print(f"  shot {sid} duration {dur:.2f}s out of band 1.2-6.0")
check("shots: contiguous, ids 1-21, each 1.2-6.0 s", ok)
check("shots: sum 2280", shots[-1][2] == TOTAL and sum(b - a for _, a, b in shots) == TOTAL,
      f"last b={shots[-1][2]}, sum={sum(b - a for _, a, b in shots)}")
bounds = [shots[0][1]] + [b for _, _, b in shots]
check("shots: boundaries match locked_table.json", bounds == locked["boundaries"],
      f"story={bounds} locked={locked['boundaries']}")
mids = {1: 42, 2: 131, 3: 252, 4: 398, 5: 527, 6: 643, 7: 729, 8: 825, 9: 912, 10: 1021,
       11: 1169, 12: 1262, 13: 1335, 14: 1457, 15: 1579, 16: 1664, 17: 1797, 18: 1949,
       19: 2068, 20: 2173, 21: 2273}
ok = all(a <= mids[sid] < b for sid, a, b in shots)
check("shots: locked mid still frames inside their shot", ok)
locked_mids = {s["id"]: s["mid"] for s in locked["shots"]}
check("shots: mids match locked_table.json (batch 1b: S08 825, S13 1335, S21 2273)",
      mids == locked_mids, f"proj={mids} locked={locked_mids}")

# ---------------- 2. words.ts ----------------
words = re.findall(r"\[\s*([0-9.]+),\s*([0-9.]+),\s*\"([^\"]*)\"\]", words_src)
check("words: 157 words", len(words) == 157, f"found {len(words)}")
starts = [float(a) for a, _, _ in words]
ends = [float(b) for _, b, _ in words]
check("words: sorted, inside [0, 76]", starts == sorted(starts) and starts[0] >= 0 and ends[-1] <= 76,
      f"first={starts[0] if starts else None} last_end={ends[-1] if ends else None}")
check("words: last word ends 75.24", abs(ends[-1] - 75.24) < 0.005, f"last_end={ends[-1]}")
locked_words = [w for s in locked["shots"] for w in s["words"]]
check("words: match locked_table.json word list",
      [w for _, _, w in words] == locked_words,
      f"words.ts={len(words)} locked={len(locked_words)}")

# ---------------- 3. phase windows inside their shots ----------------
phases = locked["phases"]
shot_by_id = {sid: (a, b) for sid, a, b in shots}
for name, p in phases.items():
    a, b = shot_by_id[p["shot"]]
    dur = b - a
    ok = 0 <= p["from"] < p["to"] <= dur
    check(f"phase {name}: offsets {p['from']}-{p['to']} inside shot {p['shot']} (len {dur})", ok)
    m = re.search(name + r"[\s\S]{0,400}?s\.id !== (\d+)", story)
    check(f"phase {name}: story.ts function guards shot {p['shot']}",
          m is not None and int(m.group(1)) == p["shot"])
    m2 = re.search(name + r"[\s\S]{0,600}?\(f - \(s\.a \+ (\d+)\)\) / (\d+)", story)
    check(f"phase {name}: story.ts offsets {p['from']}/{(p['to'] - p['from'])}",
          m2 is not None and int(m2.group(1)) == p["from"] and int(m2.group(2)) == p["to"] - p["from"])

# ---------------- 4. pose / role keys ----------------
pose_union = set(re.findall(r"export type CharPose = ((?:\"[a-zA-Z]+\"(?: \| )?)+)", story)[0].replace('"', "").split(" | "))
role_union = set(re.findall(r"export type CharRole = ((?:\"[a-zA-Z]+\"(?: \| )?)+)", story)[0].replace('"', "").split(" | "))
used_poses = set(re.findall(r"pose:\s*\"([a-zA-Z]+)\"", story))
used_roles = set(re.findall(r"role:\s*\"([a-zA-Z]+)\"", story))
check("poses: every charSlots pose is in CharPose union",
      used_poses <= pose_union, f"used={sorted(used_poses)} union={sorted(pose_union)}")
check("roles: every charSlots role is in CharRole union",
      used_roles <= role_union, f"used={sorted(used_roles)} union={sorted(role_union)}")
# every pose in the union is actually used (no dead pose keys in the union)
check("poses: every CharPose member is used in charSlots",
      pose_union <= used_poses, f"unused={sorted(pose_union - used_poses)}")

# ---------------- 5. beats + overlays ----------------
arr = re.search(r"export const BEAT_TIMES: number\[\] = \[(.*?)\];", beats_src, re.S)
n_beats = len(re.findall(r"[0-9]+\.[0-9]+", arr.group(1))) if arr else 0
check("beats: real librosa file, 180 beats", n_beats == 180, f"found {n_beats}")
m = re.search(r"export const BEAT_BPM = ([0-9.]+)", beats_src)
check("beats: BEAT_BPM 143.55", m is not None and abs(float(m.group(1)) - 143.55) < 0.01)
check("beats: beatPulse exported, not a stub",
      "export const beatPulse" in beats_src and "return 0" not in beats_src)
check("overlays: place label MALUKU 1602 f0-134",
      "MALUKU" in voc_src and "1602" in voc_src and "if (f > 134) return null" in voc_src)
check("overlays: CTA fades in at f2258",
      "(f - 2258) / 15" in voc_src and "if (f < 2231) return null" in voc_src)
check("overlays: CTA text Tulis di komentar.", "Tulis di komentar." in voc_src)

print()
if FAILURES:
    print(f"{len(FAILURES)} CHECK(S) FAILED: {FAILURES}")
    sys.exit(1)
print("ALL CHECKS PASS")
