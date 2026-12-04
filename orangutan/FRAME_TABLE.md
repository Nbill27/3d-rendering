# FRAME TABLE - Orangutan 97% Manusia: Kenapa Cuma Ada di Dua Pulau? (TERUKUR, 2026-12-04)

- VO wowo: `audio/mix.wav`, 67.11 dtk, 19 segmen, 151 kata Whisper / 147 kata naskah (faster-whisper `remotion/whisper_mix.json`), kata terakhir berakhir 66.72 dtk.
- Total video: **68.5 dtk = 2055 frame** (30 fps). 67.11 dtk VO + 1.78 dtk hold CTA (preseden Komodo 1.66 dtk, Toba 1.90 dtk).
- Closing line per keputusan wowo 2026-12-04 21:45 (chat stikman): baris terakhir VO "Kamu mau jadi orang utan?" (65.62-66.72 dtk) adalah modifikasi wowo sendiri, sudah benar, dipakai sebagai penutup. Naskah + end card CTA mengikuti VO yang terucap: "KAMU MAU JADI ORANGUTAN?".
- Batas scene = celah antar segmen VO terukur (bukan estimasi script.md).
- Beat internal scene di-retime ke kata VO terukur (retime_orangutan.py, 109 edit): S2 peta 3.0 -> 4.5 lokal, chip 7.2/7.9/8.6 -> 9.5/10.4/11.3, pertanyaan 10.0 -> 12.6; S3 bump 90% 2.5 -> 3.4, band kanopi 5.4/6.4/7.4 -> 7.0/8.0/8.8, seed drop 10.4 -> 12.9; S4 stempel TERLAMA 7.3 -> 8.2, montage ancaman 12.0/13.33/14.66 -> 13.4/14.4/15.4; S5 chip jawaban 0.8/2.0/3.2 -> 1.0/2.2/3.4, close lines 5.6/6.4 -> 9.9/11.2, CTA 11.0 -> 12.76 lokal.
- Jeda hening: 34.76-35.26 (sebelum "Tapi...") dan 52.36-52.86 (sebelum payoff). Musik turun di 20% akhir (54.8-68.5 dtk).
- CTA end card tampil 65.62-68.50 = 2.88 dtk (>= 2 dtk, lolos aturan line_unread yang dulu gagal di 60 dtk).

| Scene | Mulai (dtk) | Selesai (dtk) | Durasi (dtk) | Frame mulai | Frame selesai | Kalimat VO pembuka |
|---|---|---|---|---|---|---|
| S1 Hook 97% | 0.00 | 6.30 | 6.30 | 0 | 189 | Kera ini 97 persen sama dengan manusia... (0.00) |
| S2 Siapa + di mana | 6.30 | 19.95 | 13.65 | 189 | 599 | Ini orangutan. Namanya saja berarti orang hutan. (6.54) |
| S3 Hidup di pohon | 19.95 | 35.04 | 15.09 | 599 | 1051 | Karena orangutan kera paling arboreal di dunia... (20.20) |
| S4 Lambat pulih | 35.04 | 52.86 | 17.82 | 1051 | 1586 | Tapi ada yang bikin orangutan susah pulih. (35.26) |
| S5 Payoff + CTA | 52.86 | 68.50 | 15.64 | 1586 | 2055 | Jadi jawabannya... (52.86) |

Awal segmen VO terukur (detik): 0.00, 6.54, 10.80, 14.74, 18.90, 20.20, 25.68,
30.28, 31.84, 35.26, 38.38, 42.06, 45.24, 48.40, 51.50, 52.86, 58.38, 61.76, 65.62.
Akhir segmen terakhir: 66.72. File VO: 67.11.

Audio: `hyperframes/assets/audio/final_mix.wav` (VO + bed + SFX, 68.50 dtk, 48 kHz stereo, peak 0.89, VO 12.9 dB di atas bed, 0 jendela hening > 0.5 dtk).
Karaoke: `audio/subtitles_karaoke.ass` (57 grup kata -> 147 event, timing kata terukur, MarginV 346, nol \k, nol em dash).
