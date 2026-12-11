#!/usr/bin/env python3
"""Final mix pinjol: VO Kira asli + musik bed + SFX prosedural (numpy).
VO dominan 15-20 dB di atas bed. SFX ditempatkan dari timing kata
terkunci (audio/locked_timing.json), bukan tebakan."""
import json, subprocess, pathlib
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parent.parent
SR = 48000
timing = json.loads((ROOT / "audio/locked_timing.json").read_text())
TOTAL = timing["totalSeconds"]
N = int(TOTAL * SR)
rng = np.random.default_rng(20261211)

# VO asli 24kHz mono -> 48kHz, gain 1.0, stereo
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(ROOT / "audio/vo_raw.wav"),
                      "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                     capture_output=True, check=True).stdout
vo = np.frombuffer(raw, dtype=np.float32).astype(np.float64)
vo_full = np.zeros(N); vo_full[:len(vo)] = vo[:N]

def env(n, a=0.005, d=0.12):
    e = np.ones(n); na, nd = int(a*SR), int(d*SR)
    if na: e[:na] = np.linspace(0, 1, na)
    if nd and n > nd: e[-nd:] *= np.linspace(1, 0, nd)
    return e

def tone(freq, dur, vol=0.2, kind="sine", slide=0.0):
    n = int(dur*SR); t = np.arange(n)/SR
    f = freq * (1 + slide*t/max(dur, 1e-6))
    ph = 2*np.pi*np.cumsum(f)/SR
    if kind == "sine": s = np.sin(ph)
    elif kind == "tri": s = 2*np.abs(2*(ph/(2*np.pi) % 1) - 1) - 1
    elif kind == "square": s = np.sign(np.sin(ph)) * 0.6
    else: s = np.sin(ph) + 0.4*np.sin(2*ph) + 0.15*np.sin(3*ph)
    return s * vol * env(n)

def noise(dur, vol=0.15, lp=0.2):
    n = int(dur*SR); s = rng.standard_normal(n)
    k = max(1, int(lp*SR/1000))
    s = np.convolve(s, np.ones(k)/k, mode="same")
    return s / (np.max(np.abs(s)) + 1e-9) * vol * env(n, 0.01, dur*0.6)

bed = np.zeros(N); sfx = np.zeros(N)
def place(track, sig, at, pan=0.0):
    i = int(at*SR)
    if i >= N: return
    j = min(N, i+len(sig)); track[i:j] += sig[:j-i]

# Musik bed: progresi C-Am-F-G pluck + bass, arc mengikuti cerita.
# 0-48s playful, 48-92s gelisah (minor, tempo sama), 92-108s sepi piano,
# 108s-akhir hangat menutup. Hening setengah detik di twist P27.
CHORDS_PLAY = [(261.6, 329.6, 392.0), (220.0, 261.6, 329.6),
               (174.6, 220.0, 261.6), (196.0, 246.9, 293.7)]
CHORDS_TENSE = [(220.0, 261.6, 329.6), (174.6, 220.0, 261.6),
                (164.8, 196.0, 246.9), (146.8, 220.0, 293.7)]
beat = 60/112
t = 0.0; bar = 0
while t < TOTAL - 4:
    if t < 48: chords, vol, kind = CHORDS_PLAY, 0.055, "pluck"
    elif t < 91.9: chords, vol, kind = CHORDS_TENSE, 0.05, "pluck"
    elif t < 108: chords, vol, kind = CHORDS_TENSE, 0.035, "piano"
    else: chords, vol, kind = CHORDS_PLAY, 0.05, "piano"
    if 91.9 <= t < 92.45:  # hening twist
        t += beat; continue
    chord = chords[bar % 4]
    place(bed, tone(chord[0]/2, beat*2, vol*1.5, "tri"), t)
    for k, f in enumerate(chord):
        place(bed, tone(f*2, beat*0.9, vol, "pluck" if kind == "pluck" else "sine"),
              t + k*beat/2)
    if kind == "pluck":
        place(bed, noise(0.03, 0.012, 0.05), t + beat)
    t += beat*2; bar += 1
# ekor end card
for k, f in enumerate([261.6, 329.6, 392.0, 523.3]):
    place(bed, tone(f, 2.6, 0.045, "sine"), TOTAL-4 + k*0.28)

def word_time(text, occurrence=0):
    hits = [w for w in timing["words"]
            if w["word"].strip(".,?").lower() == text.lower()]
    return hits[occurrence]["start"] if len(hits) > occurrence else None

def shot_time(sid):
    return next(s["start"] for s in timing["finalShots"] if s["id"] == sid)

def ding(v=0.16):
    a = tone(1318, 0.28, v); b = tone(1760, 0.22, v*0.7)
    out = np.zeros(len(a)); out += a
    out[int(0.02*SR):int(0.02*SR)+len(b)] += b[:len(a)-int(0.02*SR)]
    return out
def notif():
    a = tone(988, 0.12, 0.15); b = tone(1319, 0.16, 0.15)
    out = np.zeros(int(0.1*SR) + len(b)); out[:len(a)] += a; out[int(0.1*SR):] += b
    return out
# SFX per beat dari storyboard
for k in range(3): place(sfx, notif(), shot_time("P01A") + 0.4 + k*0.55)
place(sfx, tone(880, 0.15, 0.12, "tri"), word_time("Ujangkeju.") or 5.5)
for sid in ("P04", "P05", "P06"):
    place(sfx, ding(), shot_time(sid) + 0.75)
place(sfx, tone(1568, 0.4, 0.14), shot_time("P08") + 2.6)          # disetujui
place(sfx, ding(0.18), shot_time("P08") + 3.15)                     # transfer
place(sfx, noise(0.09, 0.12, 0.08), shot_time("P09") + 1.6)         # klik casing
place(sfx, notif(), shot_time("P10") + 0.3); place(sfx, ding(), shot_time("P10") + 1.7)
place(sfx, notif(), shot_time("P11") + 0.3)
for k in range(4): place(sfx, noise(0.22, 0.13, 0.5), shot_time("P12A") + 0.3 + k*1.15)  # sekop
place(sfx, tone(1047, 0.12, 0.11, "tri"), shot_time("P13A") + 0.8)
place(sfx, tone(1047, 0.12, 0.11, "tri"), shot_time("P13B") + 0.4)
for k in range(3):  # dering penagih P14-P15
    place(sfx, tone(1175, 0.32, 0.13, "square"), shot_time("P14") + k*0.45)
for k in range(5): place(sfx, notif(), shot_time("P15") + 0.25 + k*0.62)
place(sfx, noise(0.3, 0.1, 0.3), shot_time("P17") + 0.5)            # kursi bergeser
place(sfx, tone(784, 0.3, 0.1, "tri", slide=0.5), shot_time("P18") + 1.4)  # grafik naik
place(sfx, ding(0.1), word_time("pintar") or shot_time("P19"))
for k in range(4): place(sfx, tone(880 + k*110, 0.14, 0.1), shot_time("P20A") + 0.4 + k*0.5)
for k in range(3): place(sfx, noise(0.18, 0.11, 0.15), shot_time("P22") + 0.4 + k*0.7)  # kertas
place(sfx, tone(110, 1.8, 0.16, "saw", slide=-0.45), shot_time("P24") + 0.3)  # motor pergi
place(sfx, ding(0.12), shot_time("P25") + 2.4)                      # like posting
place(sfx, tone(196, 0.5, 0.18, "square"), shot_time("P27") + 1.9)  # ditolak
for k in range(3):
    place(sfx, tone(220 - k*30, 0.35, 0.14, "square"), shot_time("P28A") + 0.35 + k*0.95)
place(sfx, ding(0.07), shot_time("P32") + 1.15)                     # kangen, sangat pelan
for k in range(3): place(sfx, noise(0.35, 0.09, 0.2), shot_time("P33") + 0.5 + k*0.9)  # kertas beterbangan
place(sfx, ding(0.14), shot_time("P34") + 3.4)
_ch = np.zeros(int(1.4*SR)); _a = tone(1047, 1.4, 0.1); _b = tone(1568, 1.2, 0.07)
_ch[:len(_a)] += _a; _ch[int(0.18*SR):int(0.18*SR)+len(_b)] += _b
place(sfx, _ch, shot_time("P35") + 0.5)                                       # chime penutup

# Level: VO dominan. Ukur RMS VO aktif vs bed, skala bed ke -17.5 dB relatif.
active = vo_full[np.abs(vo_full) > 0.01]
vo_rms = np.sqrt(np.mean(active**2))
bed_rms = np.sqrt(np.mean(bed[np.abs(bed) > 0.001]**2))
target = vo_rms / (10 ** (17.5/20))
bed *= target / bed_rms
sfx *= 0.8
mix = vo_full + bed + sfx
peak = np.max(np.abs(mix))
if peak > 0.89: mix *= 0.89/peak
stereo = np.stack([mix, mix], axis=1)
pcm = (np.clip(stereo, -1, 1) * 32767).astype(np.int16)
out = ROOT / "audio/final_mix.wav"
subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "s16le", "-ar", str(SR),
                "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", str(out)],
               input=pcm.tobytes(), check=True)
print(f"VO RMS aktif {vo_rms:.4f}, bed diskala ke -17.5 dB relatif VO")
print(f"final_mix.wav {out.stat().st_size} byte, {TOTAL:.2f}s, peak {peak:.3f}")
