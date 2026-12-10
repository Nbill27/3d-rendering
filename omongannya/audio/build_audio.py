#!/usr/bin/env python3
r"""Judol / "Omongannya Miliaran, Tapi Hidupnya Dikejar Tagihan?" (INFOIN AJA):
procedural music bed + SFX + VO mix. 147.48 s, 48 kHz stereo.
VO wowo (audio/vo_raw.wav, 24 kHz mono, 143.70 s, Whisper-verified
audio/whisper_vo.json): 47 segmen, kata pertama mulai 0.00 s, kata
terakhir "komentar." berakhir 143.48 s. Total video 147.48 s (4424 frame,
30 fps); 143.48-147.48 s end card, musik resolve + chime penutup.
Semua timestamp SFX dan busur musik mengikuti timing Whisper yang terukur.
VO dipakai apa adanya (hanya resample 24 kHz mono ke 48 kHz, gain 1.0,
tanpa gate, tanpa normalisasi, tanpa atempo). Ducking 0.42 di bawah segmen
VO terukur. Musik 15-20 dB di bawah VO, SFX -20 sampai -25 dB (retention
playbook). Loudness target -16 LUFS (diukur dengan ffmpeg loudnorm,
bukan diklaim), true peak di bawah -1.5 dBTP (alimiter guard).
Suasana: LIGHT COMEDIC, bukan muram arsip. Kunci mayor terang C/G/F,
pluck bouncy, string ringan, busur mengikuti cerita:
hook 0-8, nama + Kake zeus 8-24, kalah 2/3 juta 24-30, bisnis 30-38,
gajian/pinjam 38-46, WA diblokir + pinjol 46-56, situs judi hilang 56-62,
nongkrong boast 62-80, server/curang/menang 80-96, ibu bosan 96-102,
tetangga nagih + gengsi 102-110, isi saldo + omongan langit 110-118,
utang + pinjol menelepon + teman menjauh 118-128, bakal berubah 128-136,
CTA 136-143.48, end card resolve 143.48-147.48.
Semua musik dan SFX prosedural (sintesis numpy/scipy, pola Ujangkeju
build_audio.py). Tidak ada sampel berlisensi, tidak ada musik unduhan,
tidak ada ElevenLabs. Subtitle Full Ricks sudah burnt-in di render
Remotion (words.ts, 340 kata); audio ini hanya di-mux sesudahnya.
"""
import base64, hashlib, json, os, subprocess, numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt
from scipy.ndimage import uniform_filter1d

def smooth1d(x, k):
    return uniform_filter1d(x, size=int(k), mode='nearest')

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "audio")
SR = 48000
DUR = 147.48
N = int(DUR * SR)
rng = np.random.default_rng(20261210)

def midi(m): return 440.0 * 2**((m-69)/12)

def env_ad(t, a, d, peak=1.0):
    e = np.zeros_like(t)
    on = t < a
    e[on] = t[on]/a*peak
    off = ~on
    e[off] = peak*np.exp(-(t[off]-a)/max(d, 1e-3))
    return e

def piano_note(buf, t0, dur, m, vel=0.3):
    i0 = int(t0*SR); i1 = min(N, int((t0+dur)*SR))
    if i1 <= i0: return
    t = np.arange(i1-i0)/SR
    f = midi(m)
    sig = np.zeros_like(t)
    for h, g in ((1, 1.0), (2, 0.45), (3, 0.22), (4, 0.10)):
        sig += g*np.sin(2*np.pi*f*h*t)
    sig *= env_ad(t, 0.008, dur*0.45)
    buf[i0:i1] += vel*sig/1.7

def strings(buf, t0, dur, midis, vel=0.10):
    i0 = int(t0*SR); i1 = min(N, int((t0+dur)*SR))
    if i1 <= i0: return
    t = np.arange(i1-i0)/SR
    sig = np.zeros_like(t)
    for m in midis:
        f = midi(m)
        for det in (-0.15, 0.15):
            sig += np.sin(2*np.pi*f*(1+det/100)*t)
        sig += 0.4*np.sin(2*np.pi*f*2*t)
    a = np.minimum(1, t/0.6) * np.minimum(1, (dur-t)/0.8)
    a = np.clip(a, 0, 1)
    buf[i0:i1] += vel*sig*a/len(midis)

def bell(buf, t0, dur, f0, vel=0.25):
    i0 = int(t0*SR); i1 = min(N, int((t0+dur)*SR))
    if i1 <= i0: return
    t = np.arange(i1-i0)/SR
    sig = (np.sin(2*np.pi*f0*t) * np.exp(-t/0.9)
           + 0.6*np.sin(2*np.pi*f0*2.76*t) * np.exp(-t/0.5)
           + 0.25*np.sin(2*np.pi*f0*5.40*t) * np.exp(-t/0.25))
    buf[i0:i1] += vel*sig

def lowpass(x, cutoff=400.0):
    sos = butter(2, cutoff, fs=SR, output='sos')
    return sosfilt(sos, x)

def bandpass(x, lo, hi):
    sos = butter(2, [lo, hi], btype='band', fs=SR, output='sos')
    return sosfilt(sos, x)

tt = np.arange(N)/SR

# ---------------------------------------------------------------- music
# Bar 2 dtk, 74 bar (0-73); bar 73 hanya 1.48 dtk (146.00-147.48).
# Busur mengikuti timing Whisper terukur (47 segmen, whisper_vo.json).
music = np.zeros(N)
CH = {'C': [48, 55, 64], 'G': [55, 59, 62], 'F': [53, 57, 60],
      'Am': [57, 60, 64], 'Dm': [50, 57, 62], 'Em': [52, 55, 59]}
SECTIONS = [
    (0, 4,   ['C', 'G', 'C', 'G'],           0.10, 0.16),  # 0-8 s hook playful
    (4, 7,   ['C', 'F', 'G'],                0.10, 0.16),  # 8-14 s nama + Kake zeus
    (7, 12,  ['G', 'Am', 'G', 'Am', 'Dm'],   0.10, 0.17),  # 14-24 s aplikasi + jackpot
    (12, 15, ['Am', 'Dm', 'Am'],             0.11, 0.18),  # 24-30 s kalah 2/3 juta
    (15, 19, ['F', 'C', 'F', 'G'],           0.10, 0.14),  # 30-38 s bisnis
    (19, 23, ['C', 'G', 'C', 'G'],           0.10, 0.16),  # 38-46 s gajian/pinjam
    (23, 28, ['Am', 'G', 'Am', 'G', 'Dm'],   0.10, 0.17),  # 46-56 s WA blokir + pinjol
    (28, 31, ['Am', 'Dm', 'Am'],             0.11, 0.18),  # 56-62 s situs judi hilang
    (31, 36, ['C', 'F', 'G', 'C', 'F'],      0.10, 0.16),  # 62-72 s nongkrong boast
    (36, 40, ['F', 'G', 'F', 'G'],           0.10, 0.15),  # 72-80 s rumah/mobil/umrah
    (40, 45, ['Am', 'C', 'Am', 'G', 'C'],    0.10, 0.16),  # 80-90 s server/curang/menang
    (45, 48, ['G', 'Am', 'G'],               0.10, 0.17),  # 90-96 s menang 500rb + deposit
    (48, 51, ['F', 'Am', 'F'],               0.09, 0.12),  # 96-102 s modal habis + ibu bosan
    (51, 55, ['C', 'Am', 'C', 'G'],          0.10, 0.15),  # 102-110 s tetangga nagih
    (55, 59, ['G', 'C', 'G', 'C'],           0.10, 0.16),  # 110-118 s isi saldo + langit
    (59, 64, ['Am', 'Dm', 'Am', 'Dm', 'Am'], 0.10, 0.15),  # 118-128 s utang + pinjol telp
    (64, 68, ['F', 'C', 'F', 'G'],           0.10, 0.15),  # 128-136 s bakal berubah
    (68, 72, ['C', 'G', 'C', 'G'],           0.10, 0.16),  # 136-144 s CTA
    (72, 74, ['C'],                          0.04, 0.06),  # 144-147.48 s end card resolve
]
PATTERNS = {
    'hook':   [72, 0, 76, 0, 79, 0, 76, 0],
    'hook2':  [76, 0, 79, 0, 81, 0, 79, 0],
    'bounce': [72, 74, 76, 74, 79, 76, 74, 72],
    'bounce2':[76, 79, 76, 74, 72, 74, 76, 0],
    'rise':   [69, 72, 74, 76, 79, 81, 79, 76],
    'rise2':  [72, 74, 76, 79, 81, 84, 81, 79],
    'tense':  [76, 0, 76, 0, 79, 0, 81, 0],
    'wise':   [72, 0, 0, 0, 67, 0, 0, 0],
    'wise2':  [67, 0, 0, 0, 72, 0, 0, 0],
    'wist':   [69, 0, 67, 0, 64, 0, 0, 0],
    'hope':   [72, 0, 74, 0, 76, 0, 79, 0],
    'romant': [76, 0, 79, 0, 81, 0, 79, 0],
    'romant2':[79, 0, 81, 0, 84, 0, 81, 0],
    'sneak':  [67, 0, 67, 0, 69, 0, 67, 0],
    'sneak2': [69, 0, 69, 0, 71, 0, 69, 0],
    'gold':   [72, 0, 76, 0, 79, 0, 76, 0],
    'sting':  [79, 76, 72, 67, 72, 76, 79, 84],
    'close':  [84, 0, 79, 0, 76, 0, 72, 0],
}
BAR_MEL = {}
for b in range(0, 4): BAR_MEL[b] = 'hook' if b % 2 == 0 else 'hook2'
for b in range(4, 7): BAR_MEL[b] = 'bounce' if b % 2 else 'bounce2'
for b in range(7, 12): BAR_MEL[b] = 'rise' if b % 2 else 'rise2'
for b in range(12, 15): BAR_MEL[b] = 'tense'
for b in range(15, 19): BAR_MEL[b] = 'wise' if b % 2 else 'wise2'
for b in range(19, 23): BAR_MEL[b] = 'bounce' if b % 2 else 'bounce2'
for b in range(23, 28): BAR_MEL[b] = 'sneak' if b % 2 else 'sneak2'
for b in range(28, 31): BAR_MEL[b] = 'tense'
for b in range(31, 36): BAR_MEL[b] = 'hope'
for b in range(36, 40): BAR_MEL[b] = 'romant' if b % 2 else 'romant2'
for b in range(40, 45): BAR_MEL[b] = 'rise' if b % 2 else 'rise2'
for b in range(45, 48): BAR_MEL[b] = 'tense'
for b in range(48, 51): BAR_MEL[b] = 'wist'
for b in range(51, 55): BAR_MEL[b] = 'sneak' if b % 2 else 'sneak2'
for b in range(55, 59): BAR_MEL[b] = 'rise' if b % 2 else 'rise2'
for b in range(59, 64): BAR_MEL[b] = 'tense'
for b in range(64, 68): BAR_MEL[b] = 'wise' if b % 2 else 'wise2'
for b in range(68, 72): BAR_MEL[b] = 'gold'
for b in range(72, 74): BAR_MEL[b] = 'close'
for b0, b1, chords, svel, pvel in SECTIONS:
    for bar in range(b0, b1):
        t0 = bar*2.0
        name = chords[(bar - b0) % len(chords)]
        strings(music, t0, 2.0, [c-12 for c in CH[name]], vel=svel)
        for beat, m in enumerate(CH[name]):
            piano_note(music, t0+beat*0.5, 1.6, m, vel=pvel)
        if bar < 72:
            piano_note(music, t0, 0.4, CH[name][0]-12, vel=0.08)
            piano_note(music, t0+1.0, 0.4, CH[name][0]-12, vel=0.08)
        if bar in BAR_MEL:
            for k, m in enumerate(PATTERNS[BAR_MEL[bar]]):
                if m: piano_note(music, t0+k*0.25, 0.5, m, vel=0.10)
# drone rendah: C2 hangat, G1 judol, F2 suara bijak, C2 golden
for t0, dur, f, vel in ((0.0, 14.0, 65.41, 0.04), (14.0, 10.0, 49.0, 0.045),
                        (24.0, 14.0, 87.31, 0.04), (38.0, 18.0, 65.41, 0.04),
                        (56.0, 16.0, 55.0, 0.04), (72.0, 18.0, 65.41, 0.04),
                        (90.0, 12.0, 49.0, 0.04), (102.0, 16.0, 65.41, 0.04),
                        (118.0, 10.0, 55.0, 0.04), (128.0, 16.0, 65.41, 0.04),
                        (144.0, 3.48, 65.41, 0.04)):
    i0 = int(t0*SR); i1 = min(N, int((t0+dur)*SR))
    t = np.arange(i1-i0)/SR
    a = np.minimum(1, t/1.5) * np.minimum(1, (dur-t)/1.5)
    music[i0:i1] += vel*np.sin(2*np.pi*f*t)*a + vel*0.5*np.sin(2*np.pi*f*1.5*t)*a
# gain envelope per busur (breakpoint = batas segmen Whisper terukur)
BREAKS = [(0.0, 1.0), (7.44, 1.0), (14.52, 0.90), (23.58, 0.95),
          (28.68, 1.00), (32.00, 0.85), (38.24, 0.85), (45.46, 0.90),
          (55.58, 0.95), (62.56, 0.90), (70.54, 0.85), (80.32, 0.95),
          (89.56, 0.95), (94.74, 0.80), (98.98, 0.70), (101.12, 0.75),
          (109.82, 0.90), (113.26, 0.90), (117.86, 0.80), (120.16, 0.85),
          (124.00, 0.80), (127.96, 0.85), (132.48, 0.75), (135.72, 0.90),
          (139.32, 0.90), (143.48, 0.90), (147.48, 0.15)]
GX = [b[0] for b in BREAKS]
GY = [b[1] for b in BREAKS]
mgain = np.interp(tt, GX, GY)
mgain = smooth1d(mgain, 2400)
# jeda hening singkat sebelum twist "berubah" (127.96): musik ke 0.15
# selama 127.6-127.9, ramp 0.15 dtk (retention playbook, pola Ujangkeju)
for a, b in ((127.6, 127.9),):
    i0 = int(a*SR); i1 = int(b*SR)
    r = int(0.15*SR)
    mgain[i0-r:i0] = np.linspace(mgain[i0-r], 0.15, r)
    mgain[i0:i1] = 0.15
    mgain[i1:i1+r] = np.linspace(0.15, mgain[i1], r)
music *= mgain

# ---------------------------------------------------------------- SFX
# Semua timestamp = waktu kata Whisper yang terukur (whisper_vo.json).
sfx = np.zeros(N)
noise = rng.standard_normal(N)
# ambience: angin lembut, lowpass 400 Hz, sepanjang video, sangat pelan
wind = lowpass(noise, 400.0)
sfx += wind * 0.03

def thud(t0, vel=0.5, f=55.0, dur=0.35):
    i0 = int(t0*SR); ln = int(dur*SR)
    t = np.arange(ln)/SR
    seg = vel*np.sin(2*np.pi*f*t)*np.exp(-t/0.10)
    seg += vel*0.4*lowpass(rng.standard_normal(ln), 180.0)*np.exp(-t/0.08)
    sfx[i0:i0+ln] += seg

def whoosh(t0, dur=1.2, vel=0.06):
    i0 = int(t0*SR); i1 = min(N, int((t0+dur)*SR))
    seg = bandpass(rng.standard_normal(i1-i0), 300, 1200)
    seg *= np.sin(np.pi*np.arange(i1-i0)/(i1-i0))**2
    sfx[i0:i1] += seg * vel

def phone_ring(t0, vel=0.10):
    """Nada dering telepon klasik: dua burst trill 1250/950 Hz."""
    for k in range(2):
        i0 = int((t0 + k*0.55)*SR); ln = int(0.35*SR)
        t = np.arange(ln)/SR
        trem = 0.6 + 0.4*np.sin(2*np.pi*25*t)
        seg = (np.sin(2*np.pi*1250*t) + 0.7*np.sin(2*np.pi*950*t)) * trem
        seg *= np.minimum(1, t/0.02) * np.exp(-t/0.35)
        sfx[i0:i0+ln] += vel*seg

def tile_click(t0, vel=0.12):
    """Klik cangkir warung: ping 2400 Hz + burst noise singkat."""
    i0 = int(t0*SR); ln = int(0.06*SR)
    t = np.arange(ln)/SR
    seg = np.sin(2*np.pi*2400*t)*np.exp(-t/0.012)
    seg += 0.5*bandpass(rng.standard_normal(ln), 3000, 6000)*np.exp(-t/0.008)
    sfx[i0:i0+ln] += vel*seg

def blip(t0, f0, f1, dur=0.15, vel=0.12):
    """Blip naik/turun (sweep sinus f0 ke f1)."""
    i0 = int(t0*SR); ln = int(dur*SR)
    t = np.arange(ln)/SR
    ph = 2*np.pi*(f0*t + (f1-f0)*t*t/(2*dur))
    seg = np.sin(ph)*np.exp(-t/0.08)
    sfx[i0:i0+ln] += vel*seg

def ding(t0, vel=0.10):
    """Ding notifikasi HP: E6 lalu B6, decay cepat."""
    bell(sfx, t0, 0.8, 1318.51, vel=vel)
    bell(sfx, t0+0.12, 0.8, 1975.53, vel=vel*0.7)

# klik cangkir warung: gajian 38.92, investasi 66.48, cicilan 79.06
for t0 in (38.92, 66.48, 79.06):
    tile_click(t0)
# blip slot Kake zeus di kata "Zeus": 13.32 dan 19.20
for t0 in (13.32, 19.20):
    for k, f in enumerate((1046.50, 1318.51, 1567.98)):
        bell(sfx, t0 + k*0.10, 0.5, f, vel=0.08)
# jackpot naik di kata "jackpot" (22.22)
blip(22.22, 880.0, 1320.0, dur=0.15, vel=0.12)
for t0, f in ((22.42, 1318.51), (22.62, 1567.98), (22.82, 1975.53)):
    bell(sfx, t0, 0.5, f, vel=0.10)
# WA diblokir: pop pelan di kata "blokir" (48.00)
thud(48.00, vel=0.25, f=90.0, dur=0.20)
blip(48.00, 660.0, 440.0, dur=0.15, vel=0.08)
# pinjol disetujui: ding di kata "daftar" (51.04)
ding(51.04)
# transfer 500.000 masuk: ding di awal kalimat N20 (57.84)
ding(57.84)
# sting kalah deflate di "kalah" (80.62) dan "kalah lagi" (83.10)
for t0 in (80.62, 83.10):
    for k, m in enumerate((76, 74, 71, 67)):
        piano_note(sfx, t0 + k*0.12, 0.4, m, vel=0.10)
# thud cicilan di kata "cicilan" (79.06)
thud(79.06, vel=0.4, f=55.0, dur=0.35)
# menang 100 ribu: ding + blip di kata "menang" (85.48)
ding(85.48)
blip(85.48, 880.0, 1760.0, dur=0.20, vel=0.12)
# menang 500 ribu: ding + blip di kata "menang" (90.22)
ding(90.22)
blip(90.22, 880.0, 1760.0, dur=0.20, vel=0.12)
# deposit lagi: blip turun di kata "deposit" (93.68)
blip(93.68, 660.0, 440.0, dur=0.15, vel=0.10)
# ibu bosan: sting turun pelan di kata "bosan" (99.60)
for k, m in enumerate((72, 69, 67)):
    piano_note(sfx, 99.60 + k*0.15, 0.5, m, vel=0.08)
# dering pinjol: "Pinjol menelepon" (120.16)
phone_ring(120.16)
# twist "berubah": blip naik (129.82), blip turun (131.74)
blip(129.82, 660.0, 1320.0, dur=0.20, vel=0.12)
blip(131.74, 1320.0, 660.0, dur=0.20, vel=0.12)
# whoosh transisi (di jeda antar segmen terukur Whisper)
for t0 in (7.60, 13.80, 19.80, 23.30, 28.90, 37.60, 45.30, 52.20, 55.30,
           62.30, 70.30, 79.80, 89.30, 94.50, 98.80, 101.00, 109.60,
           117.60, 124.00, 127.30, 135.00, 139.00, 143.60):
    whoosh(t0)
# chime penutup D6 (1174.66 Hz) setelah kata terakhir (143.48)
bell(sfx, 143.60, 1.8, 1174.66, vel=0.12)
# jeda hening juga untuk SFX (127.6-127.9, sebelum twist "berubah")
for a, b in ((127.6, 127.9),):
    i0 = int(a*SR); i1 = int(b*SR)
    r = int(0.15*SR)
    sfx[i0-r:i0] *= np.linspace(1.0, 0.15, r)
    sfx[i0:i1] *= 0.15
    sfx[i1:i1+r] *= np.linspace(0.15, 1.0, r)

# ---------------------------------------------------------------- VO + ducking + mix
# VO wowo: audio/vo_raw.wav (24 kHz mono, 143.70 s) -> 48 kHz mono.
# DIPAKAI APA ADANYA: gain 1.0, tanpa gate, tanpa normalisasi, tanpa atempo.
vo48 = os.path.join(OUT, "vo48.wav")
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i",
                os.path.join(OUT, "vo_raw.wav"),
                "-ar", "48000", "-ac", "1", vo48], check=True)
sr, data = wavfile.read(vo48)
assert sr == SR, sr
x = data.astype(np.float64)/32768.0
vo_track = np.zeros(N)
vo_track[:len(x)] += x
act = x[np.abs(x) > 0.01]
vo_rms = np.sqrt((act**2).mean()) if len(act) else 0.08
vo_peak = np.max(np.abs(x))
print(f"VO: {len(x)/SR:.2f} s, active RMS {vo_rms:.4f}, peak {vo_peak:.4f} (dipakai apa adanya, gain 1.0)")

# duck bed under VO lines (+0.15 s ramps), segmen terukur whisper_vo.json
with open(os.path.join(OUT, "whisper_vo.json")) as f:
    wdata = json.load(f)
VO_SEGS = [(s["start"], s["end"]) for s in wdata["segments"]]
print(f"VO segments: {len(VO_SEGS)}, last word ends {VO_SEGS[-1][1]:.2f} s")
duck = np.ones(N)
for a, b in VO_SEGS:
    i0 = int(a*SR); i1 = min(N, int(b*SR))
    d0 = max(0, i0-int(0.15*SR)); d1 = min(N, i1+int(0.2*SR))
    duck[d0:i0] = np.linspace(1.0, 0.45, i0-d0)
    duck[i0:i1] = 0.42
    duck[i1:d1] = np.linspace(0.42, 1.0, d1-i1)
duck = smooth1d(duck, 1200)
bed = (music + sfx) * duck

# Bed gain: target VO 17.5 dB di atas bed (playbook: musik 15-20 dB di bawah VO).
mask = np.abs(vo_track) > 0.01
vo_db = 20*np.log10(np.sqrt((vo_track[mask]**2).mean()) + 1e-12)
bed_db_1 = 20*np.log10(np.sqrt((bed[mask]**2).mean()) + 1e-12)
BED_GAIN = 10**((vo_db - bed_db_1 - 17.5)/20)
bed_mix = bed * BED_GAIN
bed_db = 20*np.log10(np.sqrt((bed_mix[mask]**2).mean()) + 1e-12)
print(f"VO {vo_db:.1f} dBFS vs ducked bed in mix {bed_db:.1f} dBFS -> "
      f"VO {vo_db-bed_db:.1f} dB above bed (target 15-20 dB), BED_GAIN {BED_GAIN:.3f}")

mix = bed_mix + vo_track*1.0
mix = np.tanh(mix*1.1)*0.9
peak = np.max(np.abs(mix))
mix = mix/peak*0.89
stereo = np.stack([mix, mix], axis=1)
os.makedirs(OUT, exist_ok=True)
pre = os.path.join(OUT, "final_mix_pre_loudnorm.wav")
wavfile.write(pre, SR, (stereo*32767).astype(np.int16))
wavfile.write(os.path.join(OUT, "music.wav"), SR,
              (np.stack([music, music], 1)*32767*0.5).astype(np.int16))
wavfile.write(os.path.join(OUT, "sfx.wav"), SR,
              (np.stack([sfx, sfx], 1)*32767*0.5).astype(np.int16))
print(f"pre-loudnorm written, peak normalised to 0.89, duration {DUR:.4f} s")
print(f"music peak {np.max(np.abs(music)):.4f}  sfx peak {np.max(np.abs(sfx)):.4f}  bed peak {np.max(np.abs(bed)):.4f}")

# ---------------------------------------------------------------- loudness to -16 LUFS
def measure_lufs(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-i", path,
                        "-vn", "-af", "loudnorm=print_format=json",
                        "-f", "null", "-"], capture_output=True, text=True)
    out = r.stderr + r.stdout
    i = out.find("{")
    j = out.rfind("}")
    if i < 0 or j < 0:
        raise RuntimeError(f"loudnorm parse gagal: {out[:500]}")
    return json.loads(out[i:j+1])

final = os.path.join(OUT, "final_mix.wav")
gain_db = 0.0
for attempt in range(3):
    m = measure_lufs(pre if attempt == 0 else final)
    cur = float(m["input_i"])
    delta = -16.0 - cur
    gain_db += delta
    print(f"attempt {attempt}: measured {cur:.2f} LUFS, TP {float(m['input_tp']):.2f} dBTP, "
          f"applying cumulative gain {gain_db:+.2f} dB")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", pre,
                    "-af", f"volume={gain_db:.2f}dB,alimiter=limit=0.70:level=false",
                    "-ar", "48000", "-ac", "2", final], check=True)
    m2 = measure_lufs(final)
    lufs = float(m2["input_i"]); tp = float(m2["input_tp"])
    print(f"final check: integrated {lufs:.2f} LUFS, true peak {tp:.2f} dBTP, LRA {m2['input_lra']}")
    if abs(lufs + 16.0) <= 0.4 and tp < -1.5:
        break
    if attempt == 2:
        print("WARNING: gates not fully met after 3 attempts, see values above")
m2 = measure_lufs(final)
print(f"FINAL: integrated {float(m2['input_i']):.2f} LUFS, true peak {float(m2['input_tp']):.2f} dBTP, "
      f"LRA {m2['input_lra']}, gain {gain_db:+.2f} dB")

# ---------------------------------------------------------------- base64 parts (pola Trulek: chunk 1,482,108 byte)
PARTS_DIR = os.path.join(OUT, "final_mix_parts")
os.makedirs(PARTS_DIR, exist_ok=True)
for old in os.listdir(PARTS_DIR):
    os.remove(os.path.join(PARTS_DIR, old))
with open(final, "rb") as f:
    raw = f.read()
sha = hashlib.sha256(raw).hexdigest()
b64 = base64.b64encode(raw)
CHUNK = 1482108  # kelipatan 4, pola Trulek ijen, jauh di bawah batas 21.5 MB/commit
parts = []
for k in range(0, len(b64), CHUNK):
    name = f"final_mix.wav.b64.part{k//CHUNK:02d}"
    with open(os.path.join(PARTS_DIR, name), "wb") as f:
        f.write(b64[k:k+CHUNK])
    parts.append((name, len(b64[k:k+CHUNK])))
print(f"parts: {len(parts)}, total b64 {len(b64)} byte, sha256 {sha}")
for name, size in parts:
    print(f"  {name}: {size} byte")
# verifikasi re-assemble
re = b"".join(open(os.path.join(PARTS_DIR, n), "rb").read() for n, _ in parts)
assert hashlib.sha256(base64.b64decode(re)).hexdigest() == sha, "re-assemble sha mismatch"
print("re-assemble OK: sha256 match")
