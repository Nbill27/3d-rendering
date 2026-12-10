"""build_timing.py: lines.json + timing.js for the Surabaya 1945 test episode.

VO is wowo's own Indonesian recording (audio/vo_raw.wav). The kit's voice.py
is English-only (whisper-base.en, lang="en-us", Kokoro), so timing is built
DIRECTLY from audio/whisper_vo.json (faster-whisper base multilingual,
language="id", word timestamps), mapped back onto the script words.

Mapping: difflib SequenceMatcher on normalized words (like voice.py align()).
Equal blocks take the heard word times. Replace/insert/delete blocks share the
heard span by word length. Numbers: script spells them out ("enam", "seribu
sembilan ratus empat puluh lima") while Whisper hears digits ("6", "1945");
those fall in replace blocks and get shared times, which is exactly what
voice.py does for say/text mismatches.

Also writes part1/narration.wav (48 kHz mono, from vo_raw.wav) and runs the
kit's 120 ms caption check: every caption word must have voice energy within
120 ms of its start.
"""
import difflib
import json
import re
import subprocess
import sys

import numpy as np

ROOT = "."
SR = 48000

LINES = [
    ("Bayangkan jam setengah enam pagi, sepuluh November seribu sembilan ratus empat puluh lima.", {}),
    ("Kamu punya tiga puluh menit untuk menyeberangi Surabaya.", {}),
    ("Di tanganmu: selembar pesan terlipat. Kamu tidak tahu isinya.", {}),
    ("Aturan satu: jangan pernah lari di tempat terbuka.", {}),
    ("Aturan dua: pesan itu tidak pernah lepas dari tanganmu.", {}),
    ("Aturan tiga: kalau sirene berhenti, sembunyi.", {}),
    ("Aturan empat: jangan percaya siapa pun yang berseragam bersih.", {}),
    ("Jalannya kosong. Terlalu kosong.", {}),
    ("Patroli belok di ujung jalan. Kamu menempel ke pintu.", {}),
    ("Sirene masih meraung. Bagus. Meraung artinya masih ada waktu.", {}),
    ("Kamu lari. Menyeberangi alun-alun, menghitung setiap langkah.", {"Bom": "red"}),
    ("Bom jatuh di belakangmu. Pesan itu masih di tanganmu.", {"Bom": "red"}),
    ("Kakakmu membawa pesan ini kemarin. Dia tidak pernah kembali.", {}),
    ("Jam lima empat tujuh. Tiga belas menit lagi. Kakimu gemetar.", {}),
    ("Seorang pria berseragam bersih melambaikan tangan. 'Nak. Biar saya yang bawa.'", {}),
    ("Aturan empat. Kamu berjalan melewatinya. Kamu tidak menoleh.", {}),
    ("Kamu berhenti untuk bernapas. Kertasnya basah oleh keringat.", {}),
    ("Kamu membukanya. Hanya satu baris. Kamu membacanya dua kali.", {}),
    ("'Menyerah sebelum jam enam, atau kota ini terbakar.'", {"Menyerah": "red", "terbakar": "red"}),
    ("Ini bukan perintah bertempur. Ini perintah menyerah.", {"menyerah": "red"}),
    ("Aturan dua bilang pesan itu tidak pernah lepas dari tanganmu.", {}),
    ("Tapi kalau kamu antar, kota ini menyerah. Kalau kamu bakar, kota ini bertempur.", {"menyerah": "red", "bertempur": "green"}),
    ("Sirene berhenti. Jam lima lima delapan. Dua menit.", {}),
    ("Pos sudah di depan mata. Kamu pasti sampai.", {}),
    ("Korek api ada di sakumu.", {}),
]


def norm(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def clean(w):
    return w.strip(".,!?;:\"()[]").rstrip(".")


def sim(a, b):
    """fuzzy word similarity: exact match, or difflib ratio for ASR noise
    (jalannya/jalanya, bom/bomb, jatuh/jatoh, bagus/tagus, kota/kotak)."""
    na, nb = norm(a), norm(b)
    if na == nb:
        return 1.0
    if not na or not nb:
        return 0.0
    return difflib.SequenceMatcher(None, na, nb).ratio()


# Whisper segment -> script line mapping, verified by reading both lists
# (segments and lines are both chronological; 47 segments cover 25 lines).
SEG2LINE = {
    0: [0], 1: [1], 2: [2, 3], 3: [4], 4: [5], 5: [6], 6: [7],
    7: [8, 9], 8: [10, 11], 9: [12, 13, 14], 10: [15, 16, 17],
    11: [18, 19], 12: [20, 21], 13: [22, 23], 14: [24, 25],
    15: [26, 27, 28], 16: [29, 30], 17: [31, 32, 33],
    18: [34, 35], 19: [36, 37], 20: [38], 21: [39, 40],
    22: [41, 42, 43], 23: [44, 45], 24: [46],
}


def align_line(script, heard):
    """DP align one line's script words to its heard words.
    Returns list of (start, end) per script word, or None for unmatched
    (filled afterwards by sharing the neighbour span by word length).
    A match needs similarity >= 0.65. Gaps never cross the line's span,
    so no word time can land in inter-line silence."""
    n, m = len(script), len(heard)
    NEG = -1e9
    dp = [[NEG] * (m + 1) for _ in range(n + 1)]
    bt = [[None] * (m + 1) for _ in range(n + 1)]
    dp[0][0] = 0.0
    for i in range(n + 1):
        for j in range(m + 1):
            if dp[i][j] == NEG:
                continue
            if i < n and j < m:
                s = sim(script[i], heard[j][0])
                if s >= 0.65 and dp[i][j] + s > dp[i + 1][j + 1]:
                    dp[i + 1][j + 1] = dp[i][j] + s
                    bt[i + 1][j + 1] = ("match", i, j)
            if i < n and dp[i][j] - 0.5 > dp[i + 1][j]:      # skip a script word
                dp[i + 1][j] = dp[i][j] - 0.5
                bt[i + 1][j] = ("skip-s", i, j)
            if j < m and dp[i][j] - 0.5 > dp[i][j + 1]:      # skip a heard word
                dp[i][j + 1] = dp[i][j] - 0.5
                bt[i][j + 1] = ("skip-h", i, j)
    times = [None] * n
    hidx = [None] * n
    i, j = n, m
    while (i, j) != (0, 0):
        step = bt[i][j]
        if step is None:  # unreachable; should not happen
            break
        kind, pi, pj = step
        if kind == "match":
            times[pi] = (heard[pj][1], heard[pj][2])
            hidx[pi] = pj
        i, j = pi, pj
    # fill unmatched by sharing heard-token spans (never inter-token pauses).
    # Merge case: a heard token can be several script words glued together
    # ("Ditanganmu" = "Di" + "tanganmu", "disakum" = "di" + "sakumu"):
    # if the run + the neighbouring matched word concatenates to that
    # token, the whole group shares the token's span instead of getting
    # a zero-length slice. Otherwise the run's words are distributed over
    # the free heard tokens between the neighbouring matched tokens
    # (1:1 where counts allow, else grouped by word length), so no word
    # time can land in a pause between tokens.
    def concat_match(words, token):
        joined = "".join(norm(w) for w in words)
        return difflib.SequenceMatcher(None, joined, norm(token)).ratio() >= 0.85

    def share_span(group, span):
        wts = [len(script[g]) + 2 for g in group]
        tot = sum(wts)
        t = span[0]
        for g, wt in zip(group, wts):
            d = (span[1] - span[0]) * wt / tot
            times[g] = (t, t + d)
            filled[g] = True
            t += d

    filled = [t is not None for t in times]
    k = 0
    while k < n:
        if filled[k]:
            k += 1
            continue
        l = k
        while l < n and not filled[l]:
            l += 1
        run = list(range(k, l))
        prev_h = hidx[k - 1] if k > 0 else -1
        next_h = hidx[l] if l < n else len(heard)
        free = list(range(prev_h + 1, next_h))
        done = False
        if not free and l < n and concat_match([script[w] for w in run] + [script[l]], heard[next_h][0]):
            share_span(run + [l], times[l])
            filled[l] = True
            done = True
        elif not free and k > 0 and concat_match([script[k - 1]] + [script[w] for w in run], heard[prev_h][0]):
            share_span([k - 1] + run, times[k - 1])
            done = True
        if not done:
            if not free:  # line edge with no free tokens: fall back to the gap
                t0 = times[k - 1][1] if k > 0 else heard[0][1]
                t1 = times[l][0] if l < n else heard[-1][2]
                share_span(run, (t0, t1))
            elif len(free) >= len(run):
                for g, hi in zip(run, free):
                    times[g] = (heard[hi][1], heard[hi][2])
                    filled[g] = True
                if len(free) > len(run):  # extra tokens extend the last word
                    times[run[-1]] = (times[run[-1]][0], heard[free[-1]][2])
            else:
                # partition the run into len(free) contiguous groups with
                # near-equal word counts (extra words go to the last groups),
                # so each group maps to exactly one heard token
                ngroups = len(free)
                base, rem = divmod(len(run), ngroups)
                groups, idx = [], 0
                for gi in range(ngroups):
                    sz = base + (1 if gi >= ngroups - rem else 0)
                    groups.append(run[idx:idx + sz])
                    idx += sz
                for grp, hi in zip(groups, free):
                    share_span(grp, (heard[hi][1], heard[hi][2]))
        k = l
    return times


def refine_onsets(out_lines, narration_wav):
    """Whisper word starts run ~0.1-0.25 s early (they sit in the pause
    before the voice actually starts). For any word whose start sits in
    silence, move its start to the first 20 ms bin with real voice energy
    within the next 0.45 s. Words that already start in voice keep their
    Whisper time. Keeps times monotonic."""
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", narration_wav,
                          "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768

    def bin_rms(t0, t1):
        a = x[max(0, int(t0 * SR)):int(t1 * SR)]
        return float(np.sqrt(np.mean(a ** 2))) if len(a) else 0.0

    moved = 0
    for L in out_lines:
        prev_e = None
        for w in L["words"]:
            s, e = w["s"], w["e"]
            if bin_rms(s - 0.05, s + 0.05) < 0.004:
                onset = None
                t = s - 0.05
                while t < s + 0.45:
                    if bin_rms(t, t + 0.02) > 0.012:
                        onset = t
                        break
                    t += 0.02
                if onset is not None:
                    if prev_e is not None and onset < prev_e:
                        onset = prev_e
                    if onset >= e - 0.05:  # true onset is past the word's end:
                        e = onset + 0.12    # give the word a minimum duration
                        w["e"] = round(e, 3)
                    if onset != s:
                        w["s"] = round(onset, 3)
                        moved += 1
            prev_e = w["e"]
        L["start"] = round(L["words"][0]["s"], 3)
        L["end"] = round(L["words"][-1]["e"], 3)
    # final monotonicity sweep (an extended end may overlap the next start)
    for L in out_lines:
        prev_e = None
        for w in L["words"]:
            if prev_e is not None and w["s"] < prev_e:
                w["s"] = round(prev_e, 3)
            if w["e"] <= w["s"]:
                w["e"] = round(w["s"] + 0.05, 3)
            prev_e = w["e"]
        L["start"] = round(L["words"][0]["s"], 3)
        L["end"] = round(L["words"][-1]["e"], 3)
    return moved


def main():
    whisper = json.load(open("audio/whisper_vo.json", encoding="utf-8"))
    segs = whisper["segments_detail"]
    heard_all = [[(w["w"], float(w["start"]), float(w["end"])) for w in s["words"]] for s in segs]
    assert set(SEG2LINE) == set(range(len(LINES))), "SEG2LINE must cover all 25 lines"
    assert sorted(s for v in SEG2LINE.values() for s in v) == list(range(len(segs))), "SEG2LINE must cover all 47 segments"
    out_lines = []
    total_matched = total_script = 0
    for li, (text, key) in enumerate(LINES):
        script = [clean(w) for w in text.split()]
        heard = [h for si in SEG2LINE[li] for h in heard_all[si]]
        times = align_line(script, heard)
        total_script += len(script)
        total_matched += sum(1 for t in times if t is not None)
        words = [{"w": w, "s": round(s, 3), "e": round(e, 3)}
                 for w, (s, e) in zip(script, times)]
        out_lines.append({
            "i": li, "text": text,
            "start": round(words[0]["s"], 3), "end": round(words[-1]["e"], 3),
            "words": words, **({"key": key} if key else {}),
        })
    voice_end = round(out_lines[-1]["end"], 3)
    print(f"script words: {total_script}")
    # narration.wav at 48 kHz mono (sound.py reads part1/narration.wav)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", "audio/vo_raw.wav",
                    "-ac", "1", "-ar", str(SR), "part1/narration.wav"], check=True)
    moved = refine_onsets(out_lines, "part1/narration.wav")
    voice_end = round(out_lines[-1]["end"], 3)
    print(f"onset refinement moved {moved} word starts to true voice onsets")
    print(f"voice_end: {voice_end} (last heard word ends {heard_all[-1][-1][2]})")

    # lines.json (kit format; voice placeholder only, TTS is NOT used)
    spec = {"voice": "am_michael", "speed": 1.0, "engine": "wowo-human",
            "lines": [{"text": t, **({"key": k} if k else {})} for t, k in LINES]}
    with open("part1/lines.json", "w", encoding="utf-8") as f:
        json.dump(spec, f, indent=1, ensure_ascii=False)
    # timing.js (kit format)
    timing = {"voice_end": voice_end, "engine": "wowo-human", "lines": out_lines}
    with open("part1/timing.js", "w", encoding="utf-8") as f:
        f.write("window.TIMING = " + json.dumps(timing, ensure_ascii=False) + ";\n")
    # 120 ms caption check (same rule as voice.py, on the 48 kHz narration)
    raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", "part1/narration.wav",
                          "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"],
                         capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    bad = [w["w"] for l in out_lines for w in l["words"]
           if np.sqrt(np.mean(x[max(0, int((w["s"] - 0.12) * SR)):int((w["s"] + 0.12) * SR)] ** 2)) < 0.004]
    print("caption check: " + ("OK" if not bad else f"WARNING: no voice within 120 ms of: {', '.join(bad[:8])}"))
    n = sum(len(l["words"]) for l in out_lines)
    print(f"narration {voice_end:.2f} s, {n} words, {n / voice_end * 60:.0f} wpm")
    print(f"TOTAL (voice_end + 3.5 end card): {voice_end + 3.5:.2f} s, frames at 30fps: {int(round((voice_end + 3.5) * 30))}")


if __name__ == "__main__":
    main()
