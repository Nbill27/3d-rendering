#!/usr/bin/env python3
"""Project checks for NAGARAKRETAGAMA: KITAB MAJAPAHIT HAMPIR TERBAKAR
DI LOMBOK 1894, 19-shot board (INFOIN AJA, 65.73 s LOCKED).

Adapted from proj_blambangan.py. VO Kira wowo (audio/vo_raw.wav,
65.27 detik); Whisper audio/whisper_vo.json, 19 segmen, 142 kata.
Frame table, words.ts dan locked_table.json LOCKED dari Whisper
(lock_frames_nagarakretagama.py, 2026-12-11). beats.ts TETAP ESTIMASI
100 BPM (mix audio final belum ada; librosa menyusul).

Checks:
1. Frame table (parsed from story.ts, the source of truth): shots
   contiguous, sum 1972, each 1.2-6.0 s, no band exceptions (S11
   lama 6.33 s dipecah 2026-12-11 jadi S11a 2.27 s + S11b 4.07 s,
   batas baru f1029); S19 4.83 s incl. CTA tail 21 frame (bagian
   VO-nya 4.13 s); mid-shot still frames inside their shot and
   inside a spoken word (never in a silence gap); boundaries match
   locked_table.json exactly.
2. words.ts: 142 words, sorted, inside [0, 65.02], last word ends
   65.02 (f1951); word lists per shot match locked_table.json shots;
   marked LOCKED (Whisper), not ESTIMASI.
3. Phase windows inside their shots (locked_table.json phases, offsets
   from shot start): explosionPhase S04 9-35, fadePhase S11b (shot 12)
   11-117, goldPhase S15 14-128, returnPhase S18 11-70; story.ts phase
   functions carry the same shot ids and offsets.
4. Pose keys: every pose used in charSlots is a member of the CharPose
   union in story.ts; every role used is a member of CharRole; every
   CharPose member is used.
5. Beats + overlays: beats.ts is the ESTIMATED file (110 beats, BEAT_BPM
   100.0, beatPulse exported, not a stub, marked ESTIMASI);
   Nagarakretagama.tsx shows the place label LOMBOK 1894 only f0-134
   and fades the CTA in at f1951 (first frame after the last word ends
   f1950); silence gap 57.80-58.52 s (f1734-1756) straddles the S17/S18
   boundary f1745, never inside a shot.
6. No em dash / en dash: zero U+2014/U+2013 code points in every source
   file (remotion/src, config files, locked_table.json, workflow).
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
PROJ = ROOT
STORY = ROOT + "/remotion/src/videos/nagarakretagama/story.ts"
WORDS = ROOT + "/remotion/src/videos/nagarakretagama/words.ts"
NAGA = ROOT + "/remotion/src/videos/nagarakretagama/Nagarakretagama.tsx"
BEATS = ROOT + "/remotion/src/videos/nagarakretagama/beats.ts"
LOCKED = ROOT + "/locked_table.json"
WORKFLOW = ROOT + "/workflows/render-nagarakretagama-stills-batch1.yml"
TOTAL = 1972
VO_END_FRAME = 1951

FAILURES = []


def check(name, ok, detail=""):
    print(("PASS " if ok else "FAIL ") + name + ((" :: " + detail) if detail else ""))
    if not ok:
        FAILURES.append(name)


story = open(STORY).read()
words_src = open(WORDS).read()
naga_src = open(NAGA).read()
beats_src = open(BEATS).read()
locked = json.load(open(LOCKED))

# ---------------- 1. frame table (parsed from story.ts) ----------------
shots = []
for m in re.finditer(r"\{\s*id:\s*(\d+),\s*a:\s*(\d+),\s*b:\s*(\d+),", story):
    shots.append((int(m.group(1)), int(m.group(2)), int(m.group(3))))
shots.sort()
check("shots: 19 shots", len(shots) == 19, f"found {len(shots)}")
ok = True
for i, (sid, a, b) in enumerate(shots):
    if sid != i + 1:
        ok = False
    if i == 0 and a != 0:
        ok = False
    if i > 0 and a != shots[i - 1][2]:
        ok = False
check("shots: contiguous, ids 1-19", ok)
exceptions = {e["shot"]: e for e in locked.get("band_exceptions", [])}
ok = True
for sid, a, b in shots:
    dur = (b - a) / 30
    if sid in exceptions:
        if abs(dur - exceptions[sid]["dur_s"]) > 0.011:
            ok = False
            print(f"  shot {sid} exception dur mismatch: {dur:.2f} vs locked {exceptions[sid]['dur_s']}")
    elif not (1.2 <= dur <= 6.0):
        ok = False
        print(f"  shot {sid} duration {dur:.2f}s out of band 1.2-6.0 (and not a recorded exception)")
check("shots: each 1.2-6.0 s, no band exceptions (split S11)", ok)
check("shots: sum 1972", shots[-1][2] == TOTAL and sum(b - a for _, a, b in shots) == TOTAL,
      f"last b={shots[-1][2]}, sum={sum(b - a for _, a, b in shots)}")
bounds = [shots[0][1]] + [b for _, _, b in shots]
check("shots: boundaries match locked_table.json", bounds == locked["boundaries"],
      f"story={bounds} locked={locked['boundaries']}")
mids = {1: 55, 2: 157, 3: 253, 4: 360, 5: 425, 6: 477, 7: 590, 8: 699, 9: 803, 10: 908,
       11: 1010, 12: 1081, 13: 1240, 14: 1364, 15: 1475, 16: 1583, 17: 1705, 18: 1786, 19: 1877}
ok = all(a <= mids[sid] < b for sid, a, b in shots)
check("shots: mid still frames inside their shot", ok)
locked_mids = {s["id"]: s["mid"] for s in locked["shots"]}
check("shots: mids match locked_table.json",
      mids == locked_mids, f"proj={mids} locked={locked_mids}")
check("shots: no band exceptions in locked_table.json (split S11 resolved)",
      len(exceptions) == 0,
      f"exceptions={locked.get('band_exceptions')}")
check("shots: CTA tail 21 frames (1972 - 1951)",
      TOTAL - VO_END_FRAME == 21 and locked["cta_tail_frames"] == 21
      and locked["vo_end_frame"] == VO_END_FRAME and locked["cta_fade_in_frame"] == VO_END_FRAME,
      f"vo_end={locked['vo_end_frame']} cta={locked['cta_fade_in_frame']}")

# ---------------- 2. words.ts ----------------
words = re.findall(r"\[\s*([0-9.]+),\s*([0-9.]+),\s*\"([^\"]*)\"\]", words_src)
check("words: 142 words", len(words) == 142, f"found {len(words)}")
starts = [float(a) for a, _, _ in words]
ends = [float(b) for _, b, _ in words]
check("words: sorted, inside [0, 65.02]", starts == sorted(starts) and starts[0] >= 0 and ends[-1] <= 65.02,
      f"first={starts[0] if starts else None} last_end={ends[-1] if ends else None}")
check("words: last word ends 65.02 (f1951)", abs(ends[-1] - 65.02) < 0.005 and round(ends[-1] * 30) == VO_END_FRAME,
      f"last_end={ends[-1]}")
locked_words = [w for s in locked["shots"] for w in s["words"]]
check("words: match locked_table.json word list",
      [w for _, _, w in words] == locked_words,
      f"words.ts={len(words)} locked={len(locked_words)}")
check("words: match locked_table.json timings",
      [[float(a), float(b), w] for a, b, w in words] == locked["words"])
check("words: marked LOCKED (Whisper), not ESTIMASI",
      "LOCKED" in words_src and "Whisper" in words_src and "ESTIMASI" not in words_src)
# every mid falls inside a spoken word of its own shot (never in a silence gap)
ok = True
for s in locked["shots"]:
    mid = s["mid"]
    t = mid / 30
    spoken = [w for w in locked["words"] if w[2] in s["words"] and w[0] <= t < w[1]]
    if not spoken:
        ok = False
        print(f"  shot {s['id']} mid f{mid} (t={t:.2f}) falls in silence, no word spoken")
check("mids: every mid inside a spoken word of its shot", ok)
# silence gap 57.80-58.52 straddles the S17/S18 boundary, never inside a shot
sil_a, sil_b = round(57.80 * 30), round(58.52 * 30)
b17 = bounds[17]
check("silence: gap 57.80-58.52 (f1734-1756) straddles S17/S18 boundary",
      sil_a < b17 < sil_b, f"boundary f{b17} vs gap f{sil_a}-{sil_b}")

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
# every role in the union is actually used
check("roles: every CharRole member is used in charSlots",
      role_union <= used_roles, f"unused={sorted(role_union - used_roles)}")

# ---------------- 5. beats + overlays ----------------
arr = re.search(r"export const BEAT_TIMES: number\[\] = \[(.*?)\];", beats_src, re.S)
n_beats = len(re.findall(r"[0-9]+\.[0-9]+", arr.group(1))) if arr else 0
check("beats: estimated file, 110 beats", n_beats == 110, f"found {n_beats}")
m = re.search(r"export const BEAT_BPM = ([0-9.]+)", beats_src)
check("beats: BEAT_BPM 100.0 (estimasi)", m is not None and abs(float(m.group(1)) - 100.0) < 0.01)
check("beats: beatPulse exported, not a stub",
      "export const beatPulse" in beats_src and "return 0" not in beats_src)
check("beats: marked ESTIMASI, not librosa", "ESTIMASI" in beats_src and "bukan librosa" in beats_src)
check("overlays: place label LOMBOK 1894 f0-134",
      "LOMBOK" in naga_src and "1894" in naga_src and "if (f > 134) return null" in naga_src)
check("overlays: CTA fades in at f1951",
      "(f - 1951) / 20" in naga_src and "if (f < 1827) return null" in naga_src)
check("overlays: CTA text Tulis di komentar.", "Tulis di komentar." in naga_src)
check("overlays: comment question on screen",
      "Kitab atau naskah apa lagi yang pantas diselamatkan?" in naga_src)
check("overlays: total frames 1972 in Root.tsx",
      "durationInFrames={1972}" in open(ROOT + "/remotion/src/Root.tsx").read())

# ---------------- 6. no em dash / en dash in any source file ----------------
src_files = []
for base in [ROOT + "/remotion/src", ROOT + "/remotion"]:
    for dirpath, _dirnames, filenames in os.walk(base):
        if "node_modules" in dirpath:
            continue
        for fn in filenames:
            if fn.endswith((".ts", ".tsx", ".css", ".mjs", ".json", ".py")):
                src_files.append(os.path.join(dirpath, fn))
src_files.append(LOCKED)
if os.path.exists(WORKFLOW):
    src_files.append(WORKFLOW)
bad = []
for path in sorted(set(src_files)):
    text = open(path, encoding="utf-8").read()
    n_em = text.count("\u2014")
    n_en = text.count("\u2013")
    if n_em or n_en:
        bad.append((path, n_em, n_en))
check("dashes: zero U+2014/U+2013 in all source files", not bad,
      f"{len(src_files)} files checked; bad={bad}")

print()
if FAILURES:
    print(f"{len(FAILURES)} CHECK(S) FAILED: {FAILURES}")
    sys.exit(1)
print("ALL CHECKS PASS")
