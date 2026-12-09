"""Align script words (340) to faster-whisper word timings (344 tokens).

Source of truth for timing: audio/whisper_vo.json (VO 24 kHz file, decoded
to 16 kHz before Whisper, duration 143.7 s, 47 segments).
Source of truth for spelling: script.md VO text (wowo edit 2026-12-09
13:23 WIB). Subtitles use SCRIPT words, never Whisper mishearings
(hubungannya, KK Zeus, kebalikin, Bukanya, dipake, lagi utang,
kelekuannya, umruh, property).

Method: global dynamic-programming alignment (edit distance) over
normalized tokens. difflib was tried first and misaligned the two
near-identical "Kalau kalah" sentences, shifting every word after them
~0.6 s early. DP with match cost 0, substitution/gap cost 1 finds the
global optimum, so repeated phrases anchor on their neighbours
("server" vs "bandar"). The script phrase "lima ratus" is one unit
(Whisper hears one token "500"); its span is split by character length.
Whisper-only tokens (the extra "Ha," before "bisnis apaan?") are
skipped: no subtitle word is created for them. Equal pairs keep the
Whisper token's exact start/end; substitution blocks distribute the
span across the script words by character length.
Output: src/videos/omongannya/words.ts
"""
import json
import re
from pathlib import Path

ROOT = Path("/home/hatch/workspace/PROJECT_UJANGKEJU_JUDOL")
SCRIPT = ROOT / "script.md"
WHISPER = ROOT / "audio" / "whisper_vo.json"
OUT = ROOT / "remotion" / "src" / "videos" / "omongannya" / "words.ts"


def norm(tok: str) -> str:
    return re.sub(r"[^a-z0-9]", "", tok.lower())


NUM = {"dua": "2", "tiga": "3", "seratus": "100"}

script_text = SCRIPT.read_text().split("## Naskah VO", 1)[1].strip()
script_words = script_text.split()
whisper = json.loads(WHISPER.read_text())
wtokens = []
for seg in whisper["segments"]:
    wtokens.extend(seg["words"])

# Alignment units: (output words, match key)
# Merge script phrases Whisper hears as one token, and merge Whisper
# tokens split from one script word, so DP never has to choose between
# a zero-length gap fill and a wrong substitution for them:
#   script "kagak mau" / "ke luar" / "ke mana-mana." = one Whisper token
#   Whisper "Ujang"+"Keju." / "Ujung"+"-ujungnya" / "Teman"+"-temannya" /
#   "kemana"+"-mana." / "di"+"blokir." = one script word.
SCRIPT_MERGES = {  # keys are norm() of each word
    ("kagak", "mau"): "kagamau",
    ("ke", "luar"): "keluar",
    ("ke", "manamana"): "kemanamana",
}
WHISPER_MERGES = {  # keys are norm() of each token
    ("ujang", "keju"): "ujangkeju",
    ("ujung", "ujungnya"): "ujungujungnya",
    ("teman", "temannya"): "temantemannya",
    ("kemana", "mana"): "kemanamana",
    ("di", "blokir"): "diblokir",
}


def merge_units(words, merges):
    """words: list of (text, start, end). Returns units (texts, key, s, e)."""
    out = []
    i = 0
    while i < len(words):
        if i + 1 < len(words):
            key = merges.get((norm(words[i][0]), norm(words[i + 1][0])))
            if key:
                out.append(([words[i][0], words[i + 1][0]], key,
                            words[i][1], words[i + 1][2]))
                i += 2
                continue
        out.append(([words[i][0]], norm(words[i][0]), words[i][1],
                    words[i][2]))
        i += 1
    return out


units = []
i = 0
while i < len(script_words):
    if (i + 1 < len(script_words)
            and norm(script_words[i]) == "lima"
            and norm(script_words[i + 1]) == "ratus"):
        units.append((["lima", "ratus"], "500"))
        i += 2
    else:
        pair = (norm(script_words[i]),
                norm(script_words[i + 1]) if i + 1 < len(script_words) else "")
        key = SCRIPT_MERGES.get(pair)
        if key:
            units.append(([script_words[i], script_words[i + 1]], key))
            i += 2
        else:
            w = script_words[i]
            units.append(([w], NUM.get(norm(w), norm(w))))
            i += 1
# Whisper tokens as (text, start, end), merged the same way.
w_raw = [(w["word"], w["start"], w["end"]) for w in wtokens]
w_units = merge_units(w_raw, WHISPER_MERGES)
# Rebuild wtokens in merged form for the DP: each unit is one token.
wtokens = [{"word": " ".join(t), "start": s, "end": e}
           for t, _, s, e in w_units]
u_key = [k for _, k in units]
w_key = [norm(w["word"].replace(" ", "")) if " " in w["word"]
         else norm(w["word"]) for w in wtokens]
# Merged whisper keys are already the merged form; normalise them via
# the merge table value: recompute directly from the merged units.
w_key = []
for (texts, key, _, _) in w_units:
    w_key.append(key)

# --- DP alignment ---
n, m = len(units), len(wtokens)
INF = float("inf")
dp = [[0.0] * (m + 1) for _ in range(n + 1)]
bt = [[None] * (m + 1) for _ in range(n + 1)]
for a in range(1, n + 1):
    dp[a][0] = a
    bt[a][0] = "up"  # script unit with no whisper token
for b in range(1, m + 1):
    dp[0][b] = b
    bt[0][b] = "left"  # whisper-only token
for a in range(1, n + 1):
    for b in range(1, m + 1):
        cost = 0 if u_key[a - 1] == w_key[b - 1] else 1
        options = [
            (dp[a - 1][b - 1] + cost, "diag"),
            (dp[a - 1][b] + 1, "up"),
            (dp[a][b - 1] + 1, "left"),
        ]
        dp[a][b], bt[a][b] = min(options, key=lambda x: x[0])
pairs = []  # (unit_idx or None, whisper_idx or None, tag)
a, b = n, m
while a > 0 or b > 0:
    op = bt[a][b]
    if op == "diag":
        pairs.append((a - 1, b - 1, "equal" if u_key[a - 1] == w_key[b - 1]
                      else "sub"))
        a -= 1
        b -= 1
    elif op == "up":
        pairs.append((a - 1, None, "del"))
        a -= 1
    else:
        pairs.append((None, b - 1, "ins"))
        b -= 1
pairs.reverse()

# --- Build subtitle words from the alignment ---
aligned = []
mismatches = []
k = 0
while k < len(pairs):
    ui, wi, tag = pairs[k]
    if tag == "ins":
        w = wtokens[wi]
        mismatches.append(f"whisper-only skipped: {w['word']!r} "
                          f"{w['start']}-{w['end']}")
        k += 1
        continue
    if tag == "del":
        # Script unit with no whisper token: fill the gap between the
        # previous and next aligned whisper times.
        prev_end = aligned[-1][1] if aligned else 0.0
        nxt = next((wtokens[p[1]] for p in pairs[k + 1:] if p[1] is not None),
                   None)
        nxt_start = nxt["start"] if nxt else 143.48
        toks = units[ui][0]
        span = max(0.0, nxt_start - prev_end)
        cursor = prev_end
        for j, tok in enumerate(toks):
            end = nxt_start if j == len(toks) - 1 else round(
                cursor + span / len(toks), 2)
            aligned.append((round(cursor, 2), round(end, 2), tok))
            mismatches.append(f"script-only, gap-filled: {tok!r} "
                              f"{cursor}-{end}")
            cursor = end
        k += 1
        continue
    if tag == "equal":
        w = wtokens[wi]
        toks = units[ui][0]
        if len(toks) > 1:
            # Merged unit (lima ratus) shares one whisper token: split it.
            total = w["end"] - w["start"]
            ws = [max(1, len(norm(t))) for t in toks]
            ssum = sum(ws)
            cur = w["start"]
            for j, tok in enumerate(toks):
                end = w["end"] if j == len(toks) - 1 else round(
                    cur + total * ws[j] / ssum, 2)
                aligned.append((round(cur, 2), round(end, 2), tok))
                cur = end
        else:
            aligned.append((round(w["start"], 2), round(w["end"], 2), toks[0]))
        k += 1
        continue
    # "sub": a run of consecutive substitution pairs shares one span.
    j = k
    span_w = []
    span_u = []
    while j < len(pairs) and pairs[j][2] == "sub":
        span_u.append(pairs[j][0])
        span_w.append(pairs[j][1])
        j += 1
    span_s = wtokens[span_w[0]]["start"]
    span_e = wtokens[span_w[-1]]["end"]
    toks = [w for ui2 in span_u for w in units[ui2][0]]
    weights = [max(1, len(norm(t))) for t in toks]
    total_w = sum(weights)
    total_t = span_e - span_s
    cursor = span_s
    for t_i, tok in enumerate(toks):
        end = span_e if t_i == len(toks) - 1 else round(
            cursor + total_t * weights[t_i] / total_w, 2)
        aligned.append((round(cursor, 2), end, tok))
        mismatches.append(
            f"replace {tok!r} <- whisper "
            f"{[wtokens[x]['word'] for x in span_w]} {span_s}-{span_e}")
        cursor = end
    k = j

assert len(aligned) == len(script_words), (len(aligned), len(script_words))
for a_, b_ in zip(aligned, aligned[1:]):
    assert b_[0] >= a_[0] and b_[1] >= a_[1], (a_, b_)
assert aligned[0][0] == 0.0, aligned[0]
assert aligned[-1][1] == 143.48, aligned[-1]

lines = [
    "// Word-by-word subtitle timing (LOCKED from Whisper, hybrid v3).",
    "// Timing: audio/whisper_vo.json (VO 24 kHz file, decoded to 16 kHz",
    "// before Whisper, 143.7 s, 47 segments, 344 Whisper tokens aligned",
    "// to 340 script words by remotion/scripts/align_words.py.",
    "// Alignment is global dynamic programming, not difflib: difflib",
    "// misaligned the two near-identical \"Kalau kalah\" sentences and",
    "// shifted every later word ~0.6 s early.",
    "// Spelling: script.md (wowo edit 2026-12-09 13:23 WIB). Whisper",
    "// mishearings are NEVER shown: hubungannya, KK Zeus, kebalikin,",
    "// Bukanya, dipake, lagi utang, kelekuannya, umruh, property.",
    "// The extra Whisper \"Ha,\" before \"bisnis apaan?\" has no subtitle",
    "// word. One entry per spoken word: [start seconds, end seconds,",
    "// word as in the script, punctuation included]. No em dash.",
    "export const WORDS: [number, number, string][] = [",
]
for s, e, w in aligned:
    lines.append(f"  [{s:.2f}, {e:.2f}, {json.dumps(w, ensure_ascii=False)}],")
lines.append("];")
OUT.write_text("\n".join(lines) + "\n")

print(f"script words: {len(script_words)}")
print(f"whisper tokens: {len(wtokens)}")
print(f"aligned subtitle words: {len(aligned)}")
print(f"first: {aligned[0]}")
print(f"last: {aligned[-1]}")
print(f"DP edit cost: {dp[n][m]}")
print("mismatches / skips:")
for mm in mismatches:
    print(" -", mm)
print(f"wrote {OUT}")
