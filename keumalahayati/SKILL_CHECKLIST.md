# SKILL CHECKLIST - KEUMALAHAYATI (Perempuan Aceh yang Mengalahkan Armada Belanda 1599)

Engine: Remotion + three.js, copy dari PROJECT_SEJARAH_10/01-ratu-shima (cast/toon/world/lights/paint/ink/
grade/lensblur/shade/cardshade/build). Composition KeumalahayatiShort, 1080x1920, 30 fps,
2190 frame (73,00 detik, frame table LOCKED 2026-12-04 dari timing kata terukur VO). SCOPE 2026-12-03 (wowo: "untuk cht ini pake kaya papua, Majapahit
gtu"): 10 video sejarah di chat ini di-rebuild gaya Papua/Majapahit (Remotion kartun-3D); stills
HyperFrames (114, semua >=7,5) jadi arsip di hyperframes/, naskah/fakta tidak berubah.
Rebuild satu per satu; video 01 Ratu Shima SELESAI dan terverifikasi 2026-12-04 00:43.
Video 02 Keumalahayati adalah yang kedua.

## VO (DITERIMA 2026-12-04, diukur faster-whisper)
- Naskah 147 kata, 8 baris. VO wowo (Google TTS Kira) audio/mix.wav 71,73 detik,
  24 kHz mono; whisper_mix.json 20 segmen, 150 kata Whisper vs 147 kata naskah,
  semua 8 baris cocok dan berurutan; kata pertama "Tahun" mulai 0,00, kata
  terakhir "Hayati." berakhir 71,52. Artefak transkripsi Whisper (bukan kesalahan
  VO): "Komala Hayati" = Keumalahayati, "Inongbale" = Inong Balee, "Plout Inggris"
  = pelaut Inggris, "laksa mana" = laksamana, "Tengah 11 September" = Tanggal
  11 September, "Kornelis The Hot Man" = Cornelis de Houtman, "gelada kapal yang
  sendiri" = geladak kapalnya sendiri, "kelimat" = kalimat, "Malah Hayati" =
  Malahayati; angka "1000"/"2000"/"2017" ditulis digit padahal VO mengucap
  "seribu"/"dua ribu"/"dua ribu tujuh belas".
- Frame table DIKUNCI ULANG 2026-12-04 dari timing kata terukur: 2190 frame /
  73,00 detik, hold CTA 1,48 detik (pola Ratu Shima). Audio mix + karaoke ASS
  dibangun dari timing terukur (audio/build_audio.py, build_karaoke_ass.py).
- ATURAN WOWO (2026-12-03, WAJIB): setiap shot menggambarkan PERSIS kata VO di detik
  itu. story.ts SHOTS mencantumkan baris VO tiap shot; STORYBOARD.md memuat tabelnya.
- JANGAN buat VO ElevenLabs. JANGAN pakai Google TTS (403 blocked).

## Fakta (facts.md, terverifikasi 2026-12-03)
- Keumalahayati (Malahayati), laksamana Inong Balee di masa Sultan Alauddin Riayat Syah
  (1589-1604). Inong Balee: pasukan para janda, semula ~1.000 lalu ~2.000; pangkalan
  Teluk Lamreh-Krueng Raya. Suami gugur melawan Portugis (versi Teluk Haru).
- Dua kapal Belanda (Cornelis + Frederik de Houtman) tiba di Aceh 21 Juni 1599
  (kalender John Davis) / 30 Juni (catatan Belanda). Cornelis tewas 11 September 1599;
  Frederik ditawan sampai 1601.
- CATATAN HISTORIOGRAFI: John Davis (sumber sezaman) membenarkan laksamana Aceh seorang
  perempuan TAPI tidak menyebut nama Malahayati dan tidak mengaitkannya dengan kematian
  Cornelis. Naskah memakai fakta Davis sebagai jangkar, jangan klaim lebih. Nama suami
  TIDAK diketahui pasti, TIDAK disebut di naskah. Tidak ada klaim "laksamana perempuan
  pertama di dunia" di VO.
- Pahlawan Nasional 2017 (Keppres 115/TK/2017). Nama diabadikan pada KRI Malahayati (362).

## Motion skills (urutan per video, dicentang saat dipakai)
- [x] cartoon_3d_short (diorama 3D + karakter 2D dari kode)
- [x] motion_design (glide, hard cut, pose snaps)
- [x] remotion_best_practices (router)
- [ ] ffmpeg_skill (burn karaoke, saat audio sudah ada)
- [ ] auto_editor_transcribe (ukur timing VO dari audio nanti)

## Setup
- [x] Copy proyek Ratu Shima ke PROJECT_SEJARAH_10/02-keumalahayati/remotion/ (src,
  package.json, remotion.config.ts, tsconfig.json, public, node_modules SYMLINK ke
  Majapahit). Hyperframes lama DIBIARKAN di hyperframes/ (arsip, jangan diubah).
- [x] CHARACTER_BIBLE.md: MALAHAYATI (jilbab marun + selendang emas + rencong, scale 1.08),
  INONG x3 (jilbab teal/hijau/cokelat), SULTAN (sorban putih + janggut abu-abu, scale 1.12),
  CORNELIS (topi lebar gelap + kumis, scale 1.06), FREDERIK (biru muda, tanpa kumis),
  DAVIS (janggut cokelat pendek + jurnal), PELAUT x2, RAKYAT ACEH (songkok hitam + jilbab tanah).
- [x] ENVIRONMENT_BIBLE.md: laut + pantai pasir + 2 kapal Belanda + kapal Aceh + dermaga
  kayu + benteng Inong Balee + istana putih kubah emas + rumah panggung + palem kelapa.
- [x] STORYBOARD.md: 19 shot, 1800 frame PROVISIONAL, tabel VO per shot.
- [ ] toon.ts: topi baru "jilbab" + "widebrim"; outfit baru MALAHAYATI, INONG_1/2/3,
  SULTAN, CORNELIS, FREDERIK, DAVIS, PELAUT_1/2, RAKYAT_ACEH, IBU_ACEH.
- [ ] lights.ts: fase dusk + night (reuse Ratu Shima).
- [ ] story.ts: 19 shot (frame table PROVISIONAL 1800 frame), kamera shot 1-19, VO 8
  segmen estimasi, DOF close-up shot 2/8/13/16, teks layar per shot.
- [ ] world.ts: laut + pantai + kapal Belanda x2 + kapal Aceh + dermaga + benteng +
  meriam + istana putih kubah emas + rumah panggung + batu peringatan + karung lada
  (shot 15 saja). TIDAK ADA kantong emas, persimpangan, kios pasar.
- [ ] cast.ts: staging shot 1-19 (pelabuhan, pantai, takhta, berkabung, barisan,
  pasukan, jurnal Davis, geladak Aceh, penyerbuan, duel, tawanan, berlayar pergi,
  payoff, peringatan, loop, end card).
- [ ] Keumalahayati.tsx + Root.tsx (label ACEH • 1599, durasi 1800, COMMENT_Q shot 19:
  "Siapa pahlawan perempuan dari daerahmu?").
- [ ] tsc exit 0

## Batch 1 - Scene 1-2 (shot 1-6)
- [x] Stills batch 1 (6): S1 f51, S2 f141, S3 f234, S4 f342, S5 f432, S6 f504.
- [x] Skor parent (SCORES.md): rata-rata 7,58; 5 dari 6 lolos; shot 03 di bawah bar (7,0).

## Fix round 1 (2026-12-04, staging ~/workspace/keumalahayati-fix1-push-staging/)
- Shot 03 (7,0, wajib): Malahayati berlutut hanya puncak jilbabnya terlihat di
  tepi bawah frame. Akar: staged di y 0 padahal anak tangga pertama tingginya
  0,3 (terkubur 0,3 m) + kamera z 7,5 look y 2,6 mengarah ke atas melewati dia
  (proyeksi: kepala 91,6%, lutut 133,8% di luar frame). Fix: staged ke y 0,3
  (cast.ts audience3 + blob) + kamera ditarik mundur ke z 5,0-5,8, look y 1,6
  (story.ts sultanA/B). Proyeksi terverifikasi: Malahayati 55-74%, Sultan 36-56%,
  finial + kubah tetap terbaca di atas, lintel gapura di luar frame.
- Shot 01 (7,5): pelepah palem menyentuh label "ACEH • 1599". Fix: palem global
  (world.ts, lihat bawah).
- Palem global: 4 palem dipindah dari (x +-2.5..3, z -1..1, h 5-6,5) ke
  (x +-4.5, z -3, h 4-4,5) dan (x +-5, z 2, h 3,5-4), di luar setengah-fov
  horizontal ~16 derajat semua kamera pantai/pelabuhan; pelepah dipendekkan
  2,3 ke 1,9 m dan lebih menunduk (-0,55 ke -0,7 rad). Proyeksi terverifikasi:
  shot 1 tidak ada pelepah di frame sama sekali; shot 5/6/7 pelepah tertinggi
  29-32% dari atas, hanya di tepi frame. Pasangan z 2 juga menjauhi kamera
  shot 17, yang sebelumnya duduk tepat di atas batang palem (3, -1).
- Re-render fix 1: frame 51, 234, 432, 504 (shot 01, 03, 05, 06). Shot 05 ikut
  berubah karena palem pindah dari atas frame ke tepi tengah; shot 06 karena
  scaffolding hilang. Shot 02 dan 04 tidak berubah (palem di belakang kamera).
- [ ] Stills fix 1 (4): S1 f51, S3 f234, S5 f432, S6 f504.
- [ ] Skor + perbaikan, persetujuan parent.

## Batch 2 - Scene 3-5 (shot 7-12)
- [ ] Stills batch 2 (6): S7 f594, S8 f702, S9 f798, S10 f894, S11 f990, S12 f1086.
- [ ] Skor + perbaikan, persetujuan parent.

## Batch 3 - Scene 6-8 (shot 13-19)
- [ ] Stills batch 3 (7): S13 f1188, S14 f1254, S15 f1326, S16 f1446, S17 f1566, S18 f1674, S19 f1764.
- [ ] Skor + perbaikan, persetujuan parent.

## Aturan baru (pelajaran Ratu Shima + Majapahit + Singhasari)
- (a) SideOpts mode HARUS diisi eksplisit untuk karakter side-view (default "march").
- (b) Karakter diam butuh { mode: "stand" } di front DAN side opts.
- (c) Setiap penempatan objek hand-placed HARUS dicek terhadap SEMUA shot yang
  kameranya melihat area itu; setiap batch WAJIB me-render ulang satu still per
  batch lama yang berbagi area.
- (d) Frame portrait 9:16 sempit: kerumunan lebar tidak muat; kerumunan harus
  dikelompokkan dekat tengah frame (x +-2,5 di kedalaman 6-8 m) atau di belakang
  subjek, bukan garis lebar.
- (e) Dua kapal Belanda di (-8, -28) dan (8, -30) di SEMUA shot laut/pantai; kapal
  Aceh di (4, -22) (digeser dari x 0 supaya sampan shot 12 bisa lewat di x 0);
  takhta emas di (0, 1.2, 14.5) di SEMUA shot istana.
- (f) Shot 18 framing SAMA PERSIS dengan shot 1 (satu-satunya pengulangan yang
  disengaja: loop kembali ke kalimat pertama); kedua kapal kembali di posisi
  berlabuh karena ini pengulangan gambar pembuka, bukan kelanjutan waktu setelah
  shot 15 (kapal 1 berlayar pergi).
- (g) Zona karaoke (y346-450 dari atas) HARUS kosong di semua still.
- (h) JANGAN PERNAH pakai karakter em dash di kode, komentar, maupun teks layar.
- (i) Label atas tempat/tahun HANYA frame 0-120 (aturan wowo 2026-12-03 22:21:
  teks pendek = 4 detik), lalu hilang selamanya.
- (j) Kapal bergoyang HANYA di shot laut lebar (1, 12, 15, 18); di shot geladak
  kapal DIAM. Karakter di geladak berdiri di koordinat dunia (y = tinggi geladak),
  bukan parented ke kapal.
- (k) Figur "sit" (berlutut) HARUS diletakkan DI ATAS permukaan tempatnya berlutut
  (y = tinggi permukaan), bukan y 0 di atas anak tangga (pelajaran fix-round 3
  Ratu Shima: figur terkubur sampai dagu).
- (l) Frame table PROVISIONAL: begitu VO diukur, kunci ulang (pola Ratu Shima) dan
  QA ulang still yang frame-nya bergeser.
- (m) Geometri visibilitas frame portrait: semua kamera menghadap +-z, jadi prop
  di |x| > ~4 m dekat pantai berada di luar SEMUA frame (sudut > 17 derajat).
  Prop di luar frustum semua kamera TIDAK dibangun (benteng/dermaga/kampung
  dihapus 2026-12-04 saat coding world.ts; alasannya dicatat di ENVIRONMENT_BIBLE.md).
- (n) Zona aksi geladak: tiang HARUS di utara zona aksi (local z -1.5/-3.3),
  karakter di local z +1..+2.5, kamera geladak duduk di ujung haluan; tiang di
  antara kamera dan subjek memblokir shot. Geladak Belanda y 1.6, Aceh y 1.4;
  sampan y 0.4 (lambung atas = geladak).
- (o) HATI-HATI saat memotong cast.ts hasil copy Ratu Shima: definisi WHO
  (SHIMA_WHO/warga/dll) berada SETELAH marker "// ---------------- per-shot
  staging ----------------", bukan sebelum. Memotong dari marker akan menghapus
  WHO dan tsc gagal (terjadi 2026-12-04: definisi WHO harus disisipkan ulang
  setelah `export type Stage`).
- (p) Prop DI ANTARA kamera dan subjek adalah oklusi, bukan latar (fix round 2,
  2026-12-04, shot 09/10): tiang haluan (stem) kapal Aceh, tiang vertikal
  0,14 m di (4, -17,65) puncak y 2,7, duduk 0,5-1 m di depan kamera geladak
  tepat di sumbu tengah kapal, sehingga mengisi 30-67% lebar frame sebagai
  kotak foreground (emas atas + cokelat depan) dan menutupi Malahayati dari
  pinggang/dada ke bawah. Identifikasi dengan proyeksi (bukan tebakan):
  puncak tiang f798 y 49,3% x 35,2%/64,8%, f894 y 30,4% x 16,5%/83,5%,
  cocok dengan tepi kotak di still. Perbaikan di sumbernya: tiang
  dipendekkan (puncak deckY+0,4), kamera 09/10 tidak diubah. Pelajaran:
  prop kecil yang SANGAT DEKAT dengan kamera tampak BESAR; selalu proyeksikan
  setiap prop di antara kamera dan subjek, sekecil apapun, ke frame %.
- (q) Group prop yang isinya sudah memakai tinggi absolut HARUS di y 0
  (fix round 2, shot 08): group meja Davis di y 1,6 (tinggi geladak)
  membuat meja melayang di y 3,88, di atas kepala Davis, tak terlihat di
  still. Pola benar: group y 0, isi group memakai tinggi absolut (kaki
  1,6, meja 2,28). Sama seperti memorial (group y 0, isi di atas tanah).
  Kalau sebuah prop "hilang" dari still padahal visible = true, cek dulu
  offset y group-nya sebelum mengubah kamera.
- (r) Kamera close-up HARUS dihitung, bukan ditebak (fix round 2, shot 08):
  jarak 1,7 m dengan fov 44 hanya menampilkan tinggi 1,4 m di kedalaman
  subjek, jadi kepala Davis (puncak 3,28 m) terpotong di -35%. Rumus:
  tinggi terlihat = 2 x jarak x tan(fov/2); kepala subjek harus di 25-27%
  (di bawah zona karaoke 18-23%), kaki di 85-90%. Shot 08 baru: jarak
  ~3,0 m, look y 2,65, fov 50/48 (kepala 26%, kaki 85%, meja 74%).
  Fokus DOF juga harus ikut: fokus lama z -28,5 duduk 1,7 m di belakang
  Davis (blur ~6 px); fokus baru (-8, 2,4, -26,5) di antara Davis dan jurnal.
- (s) Duel dua figur butuh jarak jauh lebih besar dari close-up satu figur
  (batch 3, shot 13/14): dua figur yang berjarak 1,2 m secara lateral tidak
  muat di kamera 1,7 m + fov 46, kepala keduanya terpotong DAN terlempar ke
  kiri/kanan frame (Malahayati x -49%, Cornelis x 112%). Rumus lebar: lebar
  terlihat = 2 x jarak x tan(fov/2) x 9/16; untuk rentang 1,8 m (duel +
  pelaut) butuh jarak ~4 m dengan fov 58-60. Shot 13 baru: jarak ~4,2-4,6 m
  melewati haluan kapal, look y 2,6, fov 58-60, sumbu x -8,0 (kepala 31-37%,
  kaki 65-75%, ujung rencong 24%). Shot 14 baru: jarak ~3,6-4,0 m, look y 2,4,
  sumbu x -7,6 (di antara Frederik dan penjaga), fov 54-56 (kepala Frederik
  42%, penjaga 27%). Kamera boleh melayang melewati haluan: tutup haluan
  (puncak 1,95 m) jatuh di bawah frame (y 142%), tidak menghalangi subjek.
  Fokus DOF ikut digeser ke titik tengah duel (-8, 2,6, -27,2).
- (t) Look point harus mencakup SELURUH kelompok prop, bukan hanya subjek
  utama (batch 3, shot 17): kamera lama memusatkan batu memorial (x 4) tapi
  bendera merah-putih berdiri 2,08 m di kanannya, jadi bendera keluar frame
  penuh (x 128-148%). Perbaikan: look x 4,9 (titik tengah batu-bendera),
  jarak ~6,8 m, fov 56-58 (batu 26%, tiang 71%, bendera 83%, tepi kanan 94%).
- (u) Fungsi staging yang dipakai ulang antar shot HARUS memakai frame lokal
  shot, bukan frame absolut (batch 3, shot 18): rakyatBeach1 menghitung x
  pejalan dari f absolut (-3 + f x 0,05); di shot 18 (f1620+) ketiga rakyat
  jadi 48-81 m dari sumbu kamera, tak terlihat (x 1174% / -1288%). Perbaikan:
  rakyatBeach1 menerima startF (0 untuk shot 1, 1620 untuk shot 18) dan
  memakai lf = f - startF, jadi shot 18 mengulang posisi shot 1 di tengah
  frame (kepala 56-60%, kaki 69-79%). Aturan umum: rumus posisi yang memakai
  f HARUS memakai frame lokal shot (f - batas awal shot).
- (v) Proyeksi kamera HARUS memeriksa LEBAR SUDUT objek dekat kamera, bukan
  hanya posisi titik-titiknya (fix round 3, 2026-12-04, shot 17): proyeksi
  batch 3 memverifikasi puncak tiang bendera (24%) dan bendera (29%) tapi
  tidak pernah memeriksa lebar tiang dan tidak pernah memasukkan palem ke
  daftar titik. Kolom cokelat raksasa di still (x 62-78%, setinggi frame
  penuh) ternyata BUKAN tiang bendera, melainkan batang palem di (4,5, -3):
  radius 0,12-0,17 m pada jarak hanya 3,2 m dari kamera memorial, tepat di
  garis pandang kamera ke batu memorial, sehingga lebar sudutnya ~15% lebar
  frame (batang bawah x 58,8-75,2%, tengah 67,3-82,3%, puncak y -32,3% di
  luar frame atas) dan menutupi tiang bendera tipis (radius 0,05-0,06 m pada
  6,15 m, hanya 3,2% lebar frame) yang bersembunyi di belakangnya. Bukti
  penentu: puncak tiang bendera di y 24%, tapi kolom berlanjut sampai y 0%,
  jadi kolom itu bukan tiang; batang palem juga miring sedikit ke kanan di
  atas (lean -0,06 rad), persis seperti kolom di still. Perbaikan: palem
  dipindah ke (7,5, -3) (batang + ujung pelepah terbarat di x 122-211% pada
  kedua key kamera shot 17; sweep 19 still frame membuktikan palem tetap di
  luar semua shot lain). Kamera memorial dan staging batu/bendera TIDAK
  diubah. Aturan umum: untuk SETIAP objek di antara kamera dan subjek,
  proyeksikan KEDUA tepi siluetnya (pusat +- radius sepanjang sumbu kanan
  kamera) dan hitung lebar sudutnya sebagai % lebar frame; objek yang lebar
  sudutnya > ~5% dan dekat kamera adalah kandidat oklusi, betapapun tipisnya
  di dunia nyata. Asumsi lama (m) "|x| > 4 m di luar semua frame" SALAH
  untuk kamera yang menghadap diagonal: aturan itu hanya berlaku untuk kamera
  yang menghadap +-z; kamera memorial menghadap tenggara, jadi frustumnya
  memotong x 4,5 di z -3.
- (w) Kamera yang MENGIKUTI subjek (tracking) TIDAK BOLEH melintasi prop
  tetap di antara kamera dan subjek (fix round 1 relock, 2026-12-04, shot 6):
  kamera march mengikuti marchX6(f) (-2,5 -> -0,35 sepanjang shot) dan
  obor pantai barat berdiri di (-1,5, -10), tepat di garis pandang kamera:
  kamera melintasi x obor di f603, 2 frame sebelum still tengah f605, jadi
  tiang obor (2,2 m, radius 0,06-0,078 m, hanya ~2,3 m di depan lensa)
  mengisi x 52-63% setinggi frame penuh dan menutupi setengah Malahayati
  (skor relock 6,5, di bawah bar). Di tabel provisional (shot 6 f468-540)
  kamera tidak pernah mendekati x -1,5 di frame still, jadi defect ini
  HANYA muncul sesudah relock: relock yang menggeser frame tengah WAJIB
  memicu proyeksi ulang, bukan hanya render ulang. Perbaikan: obor dipindah
  ke (-3,5, -10), di luar sapuan kamera (-2,5..-0,35) dengan margin 0,64 m
  (obor di luar frame shot 6 di semua frame 583-626, x 107-298%); sweep 19
  still frame (proj_fix_relock06.py) membuktikan obor tetap di frame di
  shot 1/15/18/19 (x 34% -> 13%, 50% -> 29%) dan di luar semua shot lain,
  jadi still shot 1/4/15/18/19 ikut di-render ulang dan di-QA ulang bersama
  shot 6 (6 still). Aturan umum: untuk kamera tracking, proyeksikan prop
  tetap di antara kamera dan subjek di SELURUH rentang shot (bukan hanya
  frame still), dan prop harus >= 0,64 m di luar sapuan sumbu kamera
  (setengah lebar frame pada jarak prop, ~2,3 m di sini). Menggeser kamera
  dengan offset x konstan TIDAK BISA memperbaiki ini: frame hanya ~3,5 m
  lebar pada jarak subjek 6,4 m sementara barisan berbaris 3 m, jadi offset
  yang cukup besar untuk mengusir obor mendorong barisan keluar frame.

## Relock frame table (SELESAI 2026-12-04, coordinator penyelesaian video 02)
- [x] VO diterima dari wowo, diukur faster-whisper (whisper_mix.json).
- [x] Frame table DIKUNCI ULANG dari timing kata terukur: 2190 frame / 73,00 detik
  (batas shot di midpoint jeda antar kata; dua batas zero-gap 25,84 dan 51,64
  memakai floor, pola Ratu Shima). SHOTS, CAMS (glide key 20 f sebelum frame
  tengah baru; shot 14 di start + 3 seperti tabel provisional), DOF, dan staging
  yang memakai frame absolut digeser ke batas baru (story.ts boatZ12 f-1262,
  ship1Z15 f-1549, marchX6 f-583; cast.ts headTilt f-263, swordUp f-448, march
  startF 583, rakyatBeach1 shot 18 startF 1950; Root.tsx durationInFrames 2190).
  tsc exit 0, eslint exit 0.
- [x] Audio mix + karaoke ASS dibangun (audio/build_audio.py, build_karaoke_ass.py;
  detail di audio/PIPELINE.md).
- [x] Stills relock (19) di-QA parent 2026-12-04 (remotion/stills/relock/SCORES.md):
  18/19 LOLOS (rata-rata 7,92), 1 DI BAWAH BAR: shot 06 f605 skor 6,5 (tiang
  obor pantai barat di tengah frame menutupi Malahayati; akar penyebab lesson
  (w) di atas). Label rule OK: label "ACEH • 1599" hanya di shot 01.
- [ ] Fix round 1 relock (shot 06 + 5 still yang ikut berubah): obor pantai
  barat dipindah (-1,5, -10) -> (-3,5, -10) di world.ts (satu baris; kamera
  shot 06, staging march, frame table TIDAK diubah). Workflow:
  render-keumalahayati-stills-fixrelock1.yml, 6 still (S1 f75, S4 f386,
  S6 f605, S15 f1633, S18 f2028, S19 f2148, batch "fixrelock1"), staging
  ~/workspace/keumalahayati-fixrelock1-push-staging/ (push via browser oleh
  parent). Proyeksi terverifikasi (proj_fix_relock06.py): obor di luar frame
  shot 6 di semua frame 583-626; Malahayati 50%, Inong1 79% di f605; obor
  tetap di frame shot 1/15/18/19 (posisi bergeser, skor ulang), shot 4
  kehilangan selubung 1% di tepi kiri (skor ulang).
- [ ] Skor fixrelock1 + persetujuan parent. Baru setelah itu render penuh
  (staging ~/workspace/keumalahayati-render-staging/, 15 chunk x 146 frame).
