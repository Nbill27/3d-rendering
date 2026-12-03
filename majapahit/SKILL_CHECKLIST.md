# SKILL CHECKLIST - KENAPA MAJAPAHIT RUNTUH?

Engine: Remotion + three.js, copy dari PROJECT_SINGHASARI (cast/toon/world/lights/paint/ink/
grade/lensblur/shade/cardshade/build). Composition MajapahitShort, 1080x1920, 30 fps,
2245 frame (74.84 detik, frame table DIKUNCI 2026-12-03 dari VO terukur faster-whisper).
REDIRECT 2026-12-03 (wowo: "skip garuda fokus ke Majapahit runtuh, buat visualnya
kaya Singhasari runtuh sebelum Mongol tiba tapi bedain tampilan setiap karakter"):
visual pindah dari HyperFrames (peta + garis waktu, diarsipkan di STORYBOARD-hyperframes.md)
ke Remotion cartoon-3D gaya Singhasari. Naskah VO TETAP (143 kata, script.md).

## VO (menunggu wowo)
- VO belum direkam (Google TTS, seperti video-video sebelumnya). Setelah diterima:
  ukur dengan faster-whisper (audio/cues.md, remotion/whisper_mix.json), kunci
  frame table, lalu audio mix + karaoke ASS.
- ATURAN WOWO (2026-12-03, WAJIB): setiap shot menggambarkan PERSIS kata VO di detik
  itu. story.ts SHOTS mencantumkan baris VO tiap shot; STORYBOARD.md memuat tabelnya.
- JANGAN buat VO ElevenLabs. JANGAN tunggu voice note (wowo yang kirim).

## Fakta (facts.md, terverifikasi 2026-12-03)
- Majapahit berdiri 1293 (Raden Wijaya); Sumpah Palapa 1336; Gajah Mada wafat 1364;
  Hayam Wuruk wafat 1389; Perang Paregreg 1404-1406 (barat Wikramawardhana vs timur
  Bhre Wirabhumi); Demak bangkit (Raden Patah, putra Brawijaya V); 1527 Sultan
  Trenggana menaklukkan Daha, akhir Majapahit.
- Perdebatan 1478 vs 1527 TIDAK masuk video; naskah memakai 1527. Sumpah Palapa
  1336 vs 1331: naskah memakai 1336. Berdiri 1293 vs 1294: naskah memakai 1293.

## Motion skills (urutan per video, dicentang saat dipakai)
- [ ] cartoon_3d_short (diorama 3D + karakter 2D dari kode)
- [ ] motion_design (glide, hard cut, pose snaps)
- [ ] remotion_best_practices (router)
- [ ] ffmpeg_skill (burn karaoke, saat audio sudah ada)
- [ ] auto_editor_transcribe (ukur timing VO dari audio Google TTS nanti)

## Setup (selesai 2026-12-03)
- [x] Copy proyek Singhasari ke PROJECT_MAJAPAHIT/remotion/ (src, package.json,
  remotion.config.ts, tsconfig.json, public, node_modules). HyperFrames lama
  DIBIARKAN di hyperframes/ (builder lain masih menulis di sana saat redirect;
  parent yang mengarsipkan setelah builder itu selesai).
- [x] CHARACTER_BIBLE.md: 7 tokoh utama + 5 prajurit generik + pejabat, masing-masing
  palet + penutup kepala + prop + ciri wajah sendiri (aturan wowo: tidak boleh kembar).
- [x] ENVIRONMENT_BIBLE.md: istana Trowulan bata merah, pelabuhan Demak hijau-emas,
  medan Paregreg dua kubu, Daha, Hutan Tarik, peta Jawa + Nusantara.
- [x] STORYBOARD.md: 22 shot, 2245 frame, tabel VO per shot (frame table FINAL,
  DIKUNCI 2026-12-03 dari VO terukur). Versi HyperFrames
  diarsipkan di STORYBOARD-hyperframes.md.
- [ ] toon.ts: outfit baru (GAJAHMADA, HAYAMWURUK, WIKRAMA, WIRABHUMI, RADENPATAH,
  TRENGGANA, PRAJURIT_MAJAPAHIT/BARAT/TIMUR/DEMAK, PEJABAT) + topi baru
  ("udeng", "udeng_tall", "sorban") + field beard (janggut abu-abu Gajah Mada).
- [ ] lights.ts: fase dusk + night (reuse Singhasari).
- [x] story.ts: 22 shot (frame table FINAL, DIKUNCI 2026-12-03 dari VO terukur),
  kamera shot 1-22, VO segments terukur, DOF close-up, teks layar shot 9
  "TANPA DUA TOKOH ITU, / PUSAT MELEMAH" (kalimat dipotong dari VO).
- [ ] world.ts: istana bata merah Trowulan, panji biru/merah Paregreg, bendera
  hijau-emas Demak, label peta Majapahit (MAJAPAHIT, DAHA, DEMAK, PALEMBANG,
  BRUNEI, SULU, SUMATRA, MALUKU), panah wilayah menyala/padam.
- [ ] cast.ts: staging shot 1-22 (kingCourt varian, duel dua raja, battleGate
  biru vs merah, march, coronation tidak dipakai, takhta kosong, close-up).
- [x] Majapahit.tsx + Root.tsx (label MAJAPAHIT • 1293-1527, durasi 2245).
- [x] tsc exit 0

## Batch 1 - Scene 1-2 (shot 1-6)
- [ ] Stills batch 1 (6): S1 f45, S2 f120, S3 f195, S4 f285, S5 f375, S6 f450.
- [ ] Skor + perbaikan, persetujuan parent.

## Batch 2 - Scene 3-4 (shot 7-12)
- [ ] Stills batch 2 (6): S7 f525, S8 f600, S9 f667, S10 f742, S11 f825, S12 f915.

## Batch 3 - Scene 4-5 (shot 13-18)
- [ ] Stills batch 3 (6): S13 f1005, S14 f1080, S15 f1155, S16 f1245, S17 f1335, S18 f1410.

## Batch 4 - Scene 6 (shot 19-22)
- [ ] Stills batch 4 (4): S19 f1485, S20 f1560, S21 f1650, S22 f1755.

## Aturan baru (pelajaran Singhasari + Garuda)
- (a) SideOpts mode HARUS diisi eksplisit untuk karakter side-view (default "march").
- (b) Karakter diam butuh { mode: "stand" } di front DAN side opts.
- (c) Setiap penempatan objek hand-placed HARUS dicek terhadap SEMUA shot yang
  kameranya melihat area itu; setiap batch WAJIB me-render ulang satu still per
  batch lama yang berbagi area.
- (d) Panah peta mengikuti pemetaan canvas->world yang TERBALIK (flip 180):
  world x = 52 - cx*12/512, world z = 16 - cy*24/1024. Geografi layar:
  +z = atas layar, +x = kiri layar.
- (e) Label peta digambar TERANG (tinta terang di atas laut gelap).
- (f) Spanduk = dressing shot lebar saja; di shot ketat karakter disembunyikan.
- (g) Takhta butuh trim emas unlit + bantal terang supaya terbaca di malam hari.
- (h) Teks besar (ShotDef.text) TIDAK BOLEH tertutup elemen dunia (pelajaran Garuda:
  stempel "17 AGUSTUS 1945" tertutup perisai). Teks besar selalu di overlay HTML,
  bukan di dunia 3D.
- (i) Jangan biarkan 35-50% bawah frame kosong (pelajaran Garuda): geser komposisi
  ke tengah atau tambah elemen pengisi.

## Audio mix + karaoke ASS (setelah VO diterima + diukur)
- [ ] Render GitHub Actions 15 job + burn karaoke + verifikasi frame
