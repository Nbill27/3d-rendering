# FRAME TABLE - Danau Toba (TERUKUR, 2026-12-03)

- VO wowo: `audio/vo.wav`, 62.38 dtk, 17 segmen, 141 kata (faster-whisper `audio/whisper_vo.json`), kata terakhir berakhir 62.10 dtk.
- Total video: **64.0 dtk = 1920 frame** (30 fps). 62.38 dtk VO + 1.62 dtk hold (CTA + pertanyaan penutup tampil >= 2 dtk, preseden Komodo 70 dtk).
- Closing line "Kamu pernah ke Danau Toba?" TETAP sebagai VO (bukan end-card).
- Batas scene = awal kalimat VO terukur (bukan estimasi script.md v2).
- Beat internal scene di-retime ke kata VO terukur di mana drift > 1 dtk (scene 3 hujan/Samosir, scene 5 chip/payoff/loop); beat lain dipertahankan (pola Komodo: batas scene di-retime, beat internal dipertahankan kecuali dead-tail).
- Perbaikan dead-tail: scene 2 fade akhir 11.2 -> 12.5 lokal, scene 3 fade akhir 20.7 -> 22.8 lokal (sebelum retime, 1.6-2.1 dtk frame gelap kosong di akhir scene).

| Scene | Mulai (dtk) | Selesai (dtk) | Durasi (dtk) | Frame mulai | Frame selesai | Kalimat VO pembuka |
|---|---|---|---|---|---|---|
| S1 Hook | 0.00 | 6.92 | 6.92 | 0 | 208 | 74.000 tahun lalu... (0.00) |
| S2 Seberapa besar | 6.92 | 19.72 | 12.80 | 208 | 592 | Kenapa danau ini bisa sebesar itu? (6.92) |
| S3 Kawah runtuh | 19.72 | 43.02 | 23.30 | 592 | 1291 | Tapi yang bikin danau ini bukan letusannya. (19.72) |
| S4 Hampir punah? | 43.02 | 52.08 | 9.06 | 1291 | 1562 | Abu letusannya sampai ke India... (43.02) |
| S5 Payoff + loop | 52.08 | 64.00 | 11.92 | 1562 | 1920 | Jadi jawabannya... (52.08) |

Kalimat VO terukur (awal tiap segmen, detik): 0.00, 6.92, 9.24, 12.70, 16.30,
19.72, 21.98, 25.18, 30.36, 33.76, 37.78, 43.02, 46.64, 49.26, 52.08, 57.78, 61.00.
Akhir segmen terakhir: 62.10. File VO: 62.38.

Audio: `hyperframes/assets/audio/final_mix.wav` (VO + bed + SFX, 64.00 dtk, peak 0.89).
Karaoke: `audio/subtitles_karaoke.ass` (timing kata terukur, MarginV 346).
