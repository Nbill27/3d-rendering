# SKILL CHECKLIST - RATU SHIMA (Emas 3 Tahun di Jalan, Tak Ada yang Berani Ambil)

Engine: Remotion + three.js, copy dari PROJECT_MAJAPAHIT (cast/toon/world/lights/paint/ink/
grade/lensblur/shade/cardshade/build). Composition RatuShimaShort, 1080x1920, 30 fps,
2100 frame (70,00 detik, frame table LOCKED dari VO terukur, whisper_mix.json:
68,56 detik, 148 kata, kata terakhir berakhir 68,48 detik). SCOPE 2026-12-03 (wowo: "untuk cht ini pake kaya papua, Majapahit gtu"): 10 video
sejarah di chat ini di-rebuild gaya Papua/Majapahit (Remotion kartun-3D); stills
HyperFrames (114, semua >=7,5) jadi arsip di hyperframes/, naskah/fakta tidak berubah.
Rebuild satu per satu, mulai 01 Ratu Shima.

## VO (selesai, terukur 2026-12-03)
- VO final diterima dari wowo (Google TTS Kira), diukur faster-whisper
  (whisper_mix.json): 68,56 detik, 148 kata, kata terakhir berakhir 68,48 detik,
  17 segmen kata cocok dengan naskah. Frame table DIKUNCI ULANG dari timing kata
  terukur (total 2100 frame = 70,00 detik; lihat "Relock frame table" di bawah),
  lalu audio mix + karaoke ASS.
- ATURAN WOWO (2026-12-03, WAJIB): setiap shot menggambarkan PERSIS kata VO di detik
  itu. story.ts SHOTS mencantumkan baris VO tiap shot; STORYBOARD.md memuat tabelnya.
- JANGAN buat VO ElevenLabs.

## Fakta (facts.md, terverifikasi 2026-12-03)
- Ratu Shima memerintah Kalingga 674-695; hukum keras anti pencurian (ketahuan mencuri,
  tangan dipotong). Raja Arab (raja asing penguji) menaruh sekantong emas di persimpangan
  jalan; tidak ada yang menyentuh selama tiga tahun; putra mahkota Narayana tidak sengaja
  MENGINJAK kantong dengan kaki; hukuman mati DIRINGANKAN jadi potong kaki setelah para
  menteri memohon. BUKAN Shima yang menaruh emas. Kisah kantong emas adalah tradisi
  (Soekmono 1973 hlm. 37), bukan catatan sezaman.

## Motion skills (urutan per video, dicentang saat dipakai)
- [x] cartoon_3d_short (diorama 3D + karakter 2D dari kode)
- [x] motion_design (glide, hard cut, pose snaps)
- [x] remotion_best_practices (router)
- [ ] ffmpeg_skill (burn karaoke, saat audio sudah ada)
- [ ] auto_editor_transcribe (ukur timing VO dari audio Google TTS nanti)

## Setup (selesai 2026-12-03)
- [x] Copy proyek Majapahit ke PROJECT_SEJARAH_10/01-ratu-shima/remotion/ (src,
  package.json, remotion.config.ts, tsconfig.json, public, node_modules SYMLINK ke
  Majapahit). Hyperframes lama DIBIARKAN di hyperframes/ (arsip, jangan diubah).
- [x] CHARACTER_BIBLE.md: SHIMA (ungu tua + mahkota emas tinggi + dress panjang),
  PANGERAN (hijau zamrud + udeng emas + keris), RAJAARAB (putih-emas + sorban putih +
  janggut hitam tebal, scale 1.12), MENTERI x3 (teal/cokelat/ungu muda, udeng cokelat),
  rakyat WARGA_1/WARGA_2/IBU, penjaga PRAJURIT_JAWA.
- [x] ENVIRONMENT_BIBLE.md: istana Kalingga batu pasir #C8A878 + kayu jati + atap ijuk
  (BUKAN bata merah Majapahit), persimpangan jalan (0,0,-2) + KANTONG EMAS posisi tetap,
  pasar kios atap garis, alun-alun, palem/bambu, obor di semua shot istana/jalan.
- [x] STORYBOARD.md: 20 shot, 2100 frame, tabel VO per shot (frame table LOCKED dari VO terukur).
- [x] toon.ts: outfit baru SHIMA, PANGERAN, RAJAARAB, MENTERI_1/2/3 (topi "crown" /
  "udeng" / "sorban" + field beard sudah ada dari Majapahit).
- [x] lights.ts: fase dusk + night (reuse Majapahit).
- [x] story.ts: 20 shot (frame table LOCKED 2100 frame), kamera shot 1-20, VO 8 segmen
  terukur, DOF close-up shot 5/13/19 (cInf 6), teks layar per shot.
- [x] world.ts: istana batu pasir + kayu + ijuk, takhta emas, gapura kayu, kantong emas
  (glow berdenyut, posisi tetap (0,0,-2), penyok di shot 13-14, redup di shot 10-11),
  meja batu + koin + keris (shot 5 saja), kios pasar atap garis, daun gugur (shot 9),
  hujan + genangan (shot 10), rumput liar (shot 11). TIDAK ADA meja peta, pelabuhan,
  kapal, benteng.
- [x] cast.ts: staging shot 1-20 (takhta low-hero, dekrit, tangan + keris, raja Arab,
  kerumunan, pangeran berjalan + menginjak, vonis, menteri berlutut, keringanan,
  Shima di tepi jalan).
- [x] RatuShima.tsx + Root.tsx (label KALINGGA • JAWA TENGAH • 674, durasi 2100,
  COMMENT_Q shot 20: "Beranikah kamu menyentuh emas yang bukan milikmu?").
- [x] Bersihkan sisa Majapahit: whisper_mix.json, run_whisper.py, edit_cast.py,
  edit_world.py, scripts/build_karaoke_ass_v2.py dihapus. script.md, facts.md,
  hooks.txt, titles.txt, hyperframes/ TIDAK disentuh.
- [x] tsc exit 0

## Batch 1 - Scene 1-2 (shot 1-6)
- [ ] Stills batch 1 (6): S1 f51, S2 f147, S3 f298, S4 f438, S5 f508, S6 f606.
- [ ] Skor + perbaikan, persetujuan parent.

## Batch 2 - Scene 3-5 (shot 7-12)
- [ ] Stills batch 2 (6): S7 f715, S8 f791, S9 f847, S10 f900, S11 f1002, S12 f1136.
- [ ] Skor + perbaikan, persetujuan parent.

## Batch 3 - Scene 5-7 (shot 13-20)
- [ ] Stills batch 3 (8): S13 f1247, S14 f1323, S15 f1407, S16 f1500, S17 f1628, S18 f1776, S19 f1880, S20 f2015.
- [ ] Skor + perbaikan, persetujuan parent.

## Aturan baru (pelajaran Majapahit + Singhasari)
- (a) SideOpts mode HARUS diisi eksplisit untuk karakter side-view (default "march").
- (b) Karakter diam butuh { mode: "stand" } di front DAN side opts.
- (c) Setiap penempatan objek hand-placed HARUS dicek terhadap SEMUA shot yang
  kameranya melihat area itu; setiap batch WAJIB me-render ulang satu still per
  batch lama yang berbagi area.
- (d) Frame portrait 9:16 sempit: kerumunan lebar tidak muat; kerumunan harus
  dikelompokkan dekat tengah frame (x +-2,5 di kedalaman 6-8 m) atau di belakang
  subjek, bukan garis lebar.
- (e) Kantong emas di (0, 0, -2) di SEMUA shot jalan; takhta emas di (0, 1.2, 14.5)
  di SEMUA shot istana; obor menyala di semua shot istana dan jalan.
- (f) Shot 9-11 framing SAMA PERSIS dengan shot 1 (satu-satunya pengulangan yang
  disengaja: waktu berlalu, tempat tidak berubah); hanya langit/cuaca/vegetasi
  yang berubah.
- (g) Zona karaoke (y346-450 dari atas) HARUS kosong di semua still.
- (h) JANGAN PERNAH pakai karakter em dash di kode, komentar, maupun teks layar.
- (i) Label atas tempat/tahun HANYA frame 0-150 (aturan wowo 2026-12-03 22:21:
  teks panjang = 5 detik, teks pendek = 4 detik), lalu hilang selamanya.

## Relock frame table + fix-round 2 (2026-12-03, VO terukur 68,56 detik)
- [x] Frame table DIKUNCI ULANG dari VO terukur (whisper_mix.json): TOTAL 1776
  menjadi 2100 frame (70,00 detik); VO 8 segmen diganti timing terukur; SHOTS,
  CAMS (kunci kedua = still - 20), DOF, princeZ12, princeStep13,
  walkerHesitate2, thiefTable5, mercy17, traveller18 digeser ke batas baru;
  shot 19/20 DIBALIK (19 = pertanyaan "Beranikah kamu...?", 20 = jawaban +
  end card) supaya visual mengikuti urutan kata yang diucapkan.
- [x] Shot 05: figur di balik meja diganti ke PANGERAN_WHO (tunik hijau zamrud
  #1E6B4A + udeng emas + keris, seperti shot 12); keris dibuat ulang: bilah
  1,05 x 0,096 perak terang #E8ECF0, diagonal di-bake ke geometri (rotation.y
  0,5 lama ternyata menundukkan ujung bilah 0,37 m menembus meja), ujung
  terangkat ~0,06 dari meja (rotation.x -PI/2 + 0,12), gagang dirampingkan
  (r 0,022/0,03, panjang 0,12). STORYBOARD.md shot 5 diperbarui (figur =
  pangeran). CHARACTER_BIBLE.md tidak menyebut shot 5, tidak diubah.
- [x] Shot 07: raja Arab digeser ke x 1,2 (timur), z tetap -3,4; target tangan
  hold [420, 880] menjadi [180, 880] (tangan menjangkau ke barat-bawah, ke
  arah kantong); pemisahan sudut min 5,0 derajat di still f715 (kantong
  bersih dari siluet raja). Kantong tetap di (0, 0, -2).
- [x] Shot 08: sumber cucian cahaya = sprite glow kantong (skala 1,6, aditif,
  radius 5,4 derajat) + bloom; glow diperkecil di shot 8 saja (shot8K 0,65,
  radius 3,5 derajat) dan dua figur tengah belakang pindah dari (±0,8, z 1,2)
  ke (±1,2, z 1,9) (6,8 derajat dari pusat kantong, bersih dari halo); dua
  figur tepi masuk ke x ±2,1 (bearing 13,9 derajat vs half-fov horizontal
  16,7 derajat, tepi luar siluet 15,8 derajat, masuk penuh).
- [x] Shot 12: kamera follow digeser ke barat (pos x 0 menjadi -0,9, look x
  tetap 0) di followA dan followB; kantong tampil di samping badan pangeran
  (pemisahan sudut min 0,9 derajat di still f1136, kantong utuh terlihat).
- [x] Staging batch 3 siap: workflow matrix 12 frame (batch 3 shot 13-20 +
  fix shot 05/07/08/12), FRAMES_BATCH3.md + PUSH_CHECKLIST.md ditulis ulang
  (tsc exit 0, eslint exit 0, nol em dash, staging src byte-identik).

## Fix-round 3 (2026-12-03, skor parent batch 3: shot 16 6,5 DI BAWAH BAR, shot 17 7,5)
- [x] Akar masalah shot 16 + 17 (sama): figur "sit" (0,09..0,76 m) diletakkan
  di y 0 di atas anak tangga (world.ts: tangga z 10,5..14, y 0..1,2; anak
  tangga i=1 z 11,4..12,3 atasnya y 0,6), sehingga badan terkubur sampai
  dagu dan hanya kepala yang terlihat di atas batu.
- [x] Shot 16 (6,5, wajib): menteri pindah ke ATAS anak tangga kedua
  (x -0,8/0/0,8, y 0,9, z 12,5; blob ikut y 0,9); kamera kneelA/B ditarik
  mundur (z 8,0/8,5) + fov 62/60, look (0, 1,45/1,4, 12,5): ketiga menteri
  utuh di 44-61% tinggi frame, jaket teal/cokelat/ungu muda terbedakan,
  tepi luar siluet 15,7 derajat vs half-fov horizontal 18,0 derajat,
  cakram matahari di ~6%, takhta menjulang di belakang, foreground tangga
  bertekstur (bukan halaman kosong).
- [x] Shot 17 (7,5): pangeran pindah ke ATAS anak tangga pertama
  (0,7, 0,6, 11,8; blob ikut y 0,6); kamera mercyA/B ditarik mundur
  (z 7,4/7,6) + look diturunkan ke y 1,75/1,7 dan digeser timur
  (x 0,35, ke arah pangeran), fov 58/56: pangeran utuh di 57-74% tinggi
  frame, bersih dari pita teks besar, Shima tetap tengah-kanan (kepala
  ~36%, tadinya 42%), cakram matahari di ~15%.
- [x] Staging fix round 3 siap: workflow matrix 2 frame (16 f1500, 17 f1628,
  batch3), FRAMES_FIX3.md + PUSH_CHECKLIST.md ditulis ulang (tsc exit 0,
  eslint exit 0, nol em dash, staging src byte-identik).
- [ ] CATATAN (di luar scope ronde ini, untuk parent): animasi "tangan Shima
  turun" di shot 17 tidak benar-benar menurunkan lengan: toon.ts wave
  (wave 0,8 ke 0) hanya menggeser tangan ~10u ke samping, lengan tetap
  terangkat di samping kepala di f1628. Kalau beat "tangan turun" harus
  terbaca dalam gerak, perlu ubah penanganan wave di toon.ts (berdampak ke
  shot 4, 15, 17); JANGAN diubah diam-diam di ronde ini.

## Fix-round batch 1 (2026-12-03, skor parent batch 1: 7,5/7,5/7,5/8/7,0/7,5)
- [x] Label atas hanya frame 0-150 (LABEL_FRAMES di story.ts, gate di Overlays).
- [x] Shot 5 (7,0, wajib): glow meja diperkecil (skala 0,6, opasitas 0,5, y 1,05);
  keris dibuat ulang: bilah bergelombang terang #E8ECF0 (unlit) + gagang kayu
  gelap + cincin emas; outline dan warna jubah pangeran kembali terbaca.
- [x] Shot 1/2/6: kamera dirapatkan (kantong ~65% tinggi frame); pool emas
  r 0,7 opasitas 0,4 (shot 2 x0,7); props foreground jalan (6 batu, 3 rumput
  kering, 1 pot pecah) di tepi jalan z -8..-5.
- [x] Shot 3: penjaga x +-0,8, z 14,3 (masuk frame penuh); cakram matahari
  r 0,2, y 4,35 (tier atas, di atas mahkota). Perubahan bersama ini juga
  memperbaiki cacat kecil shot 4 (cakram dekat mahkota); shot 4 tidak
  di-render ulang di ronde ini (sudah 8, matrix parent 12 frame tanpa f340).
- [x] Bible diperbarui mengikuti kode: warna kain kantong #9A7040 + emissive
  #4A3010, posisi penjaga, aturan label 4-5 detik, props foreground, cakram.
- [x] Workflow stills diperbarui: matrix 12 frame (fix 37/133/246/412/492 +
  batch 2 590/686/766/830/892/967 + smoke 1206), staging siap di-push
  (tsc exit 0, eslint exit 0, nol em dash, staging src byte-identik).
