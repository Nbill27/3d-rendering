# SKILL CHECKLIST - BOROBUDUR (Candi Buddha Terbesar di Dunia, Hilang 800 Tahun)

Engine: Remotion + three.js, copy dari PROJECT_SEJARAH_10/02-keumalahayati
(cast/toon/world/lights/paint/ink/grade/lensblur/shade/cardshade/build).
Composition BorobudurShort, 1080x1920, 30 fps, 2520 frame (84,00 detik,
frame table LOCKED 2026-12-04 dari timing kata terukur VO).
SCOPE 2026-12-04 (wowo 23:13): versi dokumenter Borobudur DIBATALKAN; video ini
dibikin ulang gaya kartun 3D Papua/Majapahit/Ratu Shima/Keumalahayati di chat
stikman. Branch BARU remotion-borobudur (JANGAN pakai hyperframes-borobudur;
staging dokumenter ~/workspace/borobudur-push-staging/ adalah arsip, jangan
dipakai). Video 03 dalam urutan kalender rebuild 10 video sejarah (01 Ratu
Shima + 02 Keumalahayati SELESAI dan terverifikasi).

## VO (DITERIMA 2026-12-04, diukur faster-whisper, JANGAN verifikasi ulang)
- Naskah 146 kata, 18 baris. VO wowo (Google TTS Kira) audio/mix.wav 82,49 detik,
  24 kHz mono; whisper_mix.json 30 segmen, 144 kata Whisper vs 146 kata naskah,
  semua 18 baris cocok dan berurutan; kata pertama "Candi" mulai 0,00, kata
  terakhir "sana?" berakhir 82,12. Artefak transkripsi Whisper (bukan kesalahan
  VO): "Inti" = Ini, "Empu" = Mpu, "Ravlas" = Raffles, "membugarnya" =
  memugarnya, "18014" = 1814, "arcabuda" = arca Buddha, "berkali"+"-kali",
  "besar"+"-besaran", "1973"+"-1983"; angka "2672"/"504"/"200"/"45"/"1991"/
  "800"/"825"/"928" dieja sesuai naskah.
- Frame table DIKUNCI 2026-12-04 dari timing kata terukur: 2520 frame / 84,00
  detik (batas shot di midpoint jeda antar kata; dua batas zero-gap 19,90 dan
  26,42 memakai floor, pola Ratu Shima). Batas diverifikasi ulang dari word
  timing: semua 27 batas cocok. Hold CTA 82,12-84,00 = 1,88 detik.
- Audio mix + karaoke ASS SELESAI (subagent 2026-12-04): audio/final_mix.wav
  84,000 detik, peak 0,89, -16,44 LUFS, VO 11,9 dB di atas bed, sha256
  31ed0bc8...; remotion/karaoke.ass 146 event, 57 grup, NOL \k, NOL em dash.
- ATURAN WOWO (2026-12-03, WAJIB): setiap shot menggambarkan PERSIS kata VO di
  detik itu. story.ts SHOTS mencantumkan baris VO tiap shot; STORYBOARD.md
  memuat tabelnya.
- JANGAN buat VO ElevenLabs. JANGAN pakai Google TTS (403 blocked).

## Fakta (facts.md, terverifikasi; ringkas di STORYBOARD.md)
- 825 adalah estimasi, bukan tanggal prasasti. Alasan ditinggalkan TIDAK
  DIKETAHUI dan masih diperdebatkan. Teori letusan kataklismik Merapi DIBANTAH
  UNESCO. Naskah tidak mengklaim letusan mengubur candi. "800 tahun" adalah
  pembulatan, bukan angka pasti.

## Motion skills (urutan per video, dicentang saat dipakai)
- [x] cartoon_3d_short (diorama 3D + karakter 2D dari kode)
- [x] motion_design (glide, hard cut, pose snaps)
- [x] remotion_best_practices (router)
- [ ] ffmpeg_skill (burn karaoke, saat render penuh selesai)
- [ ] auto_editor_transcribe (SUDAH dipakai: whisper_mix.json terverifikasi)

## Setup
- [x] Copy proyek Keumalahayati ke PROJECT_BOROBUDUR/remotion/ (engine files,
  package.json, remotion.config.ts, tsconfig.json, public, node_modules SYMLINK
  ke Keumalahayati). run_whisper.py + whisper_mix.json Borobudur dipertahankan.
- [x] Audio final + karaoke ASS (subagent, 2026-12-04, terverifikasi).
- [x] CHARACTER_BIBLE.md: SAMARATUNGGA, MPU_SINDOK, PEMBANGUN_1/2, PEMAHAT,
  SEJARAWAN_1/2, RAFFLES baru; reuse CORNELIS, PEKERJA, PETUGAS, WARGA_1, IBU,
  MENTERI_1, PRAJURIT_JAWA, PEJABAT. (MENTERI_2 didefinisikan di toon.ts tapi
  tidak dipakai di staging, dihapus dari S9, cek proyeksi 2026-12-04.)
- [x] ENVIRONMENT_BIBLE.md: candi 9 teras + 72 stupa + 6 arca + hutan + Merapi
  + kabut + perancah + prasasti + sulur + pohon tumbang.
- [x] STORYBOARD.md: 27 shot, frame table LOCKED, tabel VO per shot, kamera.
- [x] toon.ts: outfit baru SAMARATUNGGA, MPU_SINDOK, PEMBANGUN_1, PEMBANGUN_2,
  PEMAHAT, SEJARAWAN_1, SEJARAWAN_2, RAFFLES.
- [x] lights.ts: fase "day" + "mist" baru (LIGHTS + LOOK), reuse "dusk".
- [x] story.ts: 27 shot (frame table LOCKED 2520 frame), kamera shot 1-27,
  DOF close-up S4/S6/S10/S13/S18/S22, teks layar per shot.
- [x] world.ts: candi + 72 stupa + arca + hutan + Merapi + kabut + sulur +
  perancah + prasasti + blok batu + ramp + pohon tumbang + abu. TIDAK ADA
  kapal, laut, istana, obor, GLB. Sesaji S8 DIHAPUS (cek proyeksi: tidak
  terbaca di wide, di bawah frame).
- [x] cast.ts: staging shot 1-27 (pahat, raja, relief, arca, kosong, prosesi,
  Merapi, debat, sulur, Raffles, tebang, restorasi, prasasti, payoff, loop,
  end card).
- [x] Borobudur.tsx + Root.tsx (label MAGELANG • 825, durasi 2520,
  COMMENT_Q shot 27: "Kamu sudah pernah ke Borobudur?").
- [x] tsc exit 0, eslint exit 0 (2026-12-04, setelah fix round proyeksi).
- [x] proj_borobudur.py: proyeksi semua 27 frame tengah + sweep shot tracking
  (S9/S10) + sweep pohon tumbang (S19); LOLOS 2026-12-04 setelah 2 ronde
  perbaikan (15 cacat framing diperbaiki, tercatat di STORYBOARD.md).

## Stills (GitHub Actions SAJA, branch remotion-borobudur, JANGAN render di VM)
- [ ] Batch 1 (9): S1 f52, S2 f143, S3 f243, S4 f354, S5 f447, S6 f544, S7 f632,
  S8 f729, S9 f855. QA 2026-12-05: rata-rata 7,17, lolos 5/9 (S1 7,5, S3 7,5,
  S5 8,0, S6 7,5, S8 7,5); GAGAL S2 6,0, S4 7,0, S7 6,5, S9 7,0. FIX ROUND 1
  berjalan 2026-12-05 (S2/S4/S6/S7/S9, re-still penuh 9 frame: geometri arca
  + panel relief mengubah dunia bersama) + DIFERENSIASI wowo 2026-12-05
  00:20 (palet karakter baru, fase "dust" S4-S7, tanah hutan gelap).
- [x] Batch 2 (9): S10 f974, S11 f1061, S12 f1133, S13 f1232, S14 f1322,
  S15 f1399, S16 f1474, S17 f1531, S18 f1622. Cek proyeksi 2026-12-05 SEBELUM
  stills: 2 cacat ditemukan + diperbaiki (S10 kepala menteri di tepi kiri
  0,0%, sumbu kamera -0,15; S18 kepala pekerja di tepi kanan 99,2% +
  bertumpuk Cornelius 7%, grup disebar 0,5/2,0/2,7 + kamera z 19 fov 56);
  semua 27 frame + sweep S9-10 LOLOS. Staging batch 2 disiapkan 2026-12-05
  (workflow render-borobudur-stills-batch2.yml, 9 job). QA parent 2026-12-05:
  rata-rata 7,0, lolos 4/9 (S10 8,0, S13 7,5, S17 8,0, S18 7,5); GAGAL
  S11 5,0 (tidak ada Merapi), S12 7,0 (tidak ada abu), S14 6,0, S15 7,0,
  S16 7,0 (sulur tipis/tidak tumbuh). FIX ROUND 2 berjalan 2026-12-05
  (S11 kamera barat + uji oklusi, S12 abu + fase "ash", S14-16 sulur cascade
  + kabut osilasi, S13 gulungan naskah, S18 peta + pekerja 2,6; re-still
  7 frame: f1061/1133/1232/1322/1399/1474/1622).
- [ ] Batch 3 (9): S19 f1743, S20 f1831, S21 f1928, S22 f2026, S23 f2111,
  S24 f2184, S25 f2259, S26 f2369, S27 f2474. Cek proyeksi 2026-12-05 SEBELUM
  stills: 3 cacat ditemukan + diperbaiki (S22 prasasti + karakter DI DALAM
  teras 1, teroklusi total -> pindah ke (2,5, 0, 11,5)/(z 12) + kamera mundur
  z 18,2/17,7 + pushK 0,001; S22 tepi kepala -2,0%/101,9% terpotong, ikut
  diperbaiki kamera baru; S21 kepala pekerja 92,3% tepi 105,9% + hanyut ke
  105,1% di akhir shot -> kamera mundur z 16/15,5 + pushK 0,001; S19 debu
  di kaki pohon tumbang ditambahkan). Semua 27 frame tengah + sweep S9-10/
  S11/S19/S21/S22 LOLOS. Staging batch 3 disiapkan 2026-12-05 (workflow
  render-borobudur-stills-batch3.yml, 9 job). Hasil QA batch 3: 8/9 LOLOS
  (8,0), S19 GAGAL 7,0 (tajuk pohon jatuh ke dalam menutupi kepala pekerja
  2/3). FIX ROUND 4 (2026-12-05): sign error dir jatuh dibuktikan + pohon
  pindah z 12 -> 11 + debu ikut z 11; probe oklusi tajuk CLEAR semua frame
  f1687-1798; re-still f1743 saja (workflow render-borobudur-stills-fix4.yml).
- [ ] Skor + fix round sampai semua >= 7,5 (target 8). Skor jujur per shot ke parent.

## Render penuh (setelah semua still lolos)
- [ ] Staging: workflow + assemble.py + RENDER_CHECKLIST.md (17 chunk x 5 detik
  = 2520 frame, TANPA job check, pola Keumalahayati/Orangutan).
- [ ] Push via browser (parent, cloud Env 1), run Actions, unduh artifact.
- [ ] Bakar karaoke lokal (ffmpeg, remotion/karaoke.ass), verifikasi sync 8/8
  + sweep 1fps, buat lite 720x1280, serahkan final + lite ke parent.

## Aturan baru (pelajaran Ratu Shima + Majapahit + Keumalahayati + Orangutan)
- (a) SideOpts mode HARUS diisi eksplisit untuk karakter side-view (default "march").
- (b) Karakter diam butuh { mode: "stand" } di front DAN side opts.
- (c) Setiap penempatan objek hand-placed HARUS dicek terhadap SEMUA shot yang
  kameranya melihat area itu; setiap batch WAJIB me-render ulang satu still per
  batch lama yang berbagi area.
- (d) Frame portrait 9:16 sempit: kerumunan lebar tidak muat; kerumunan harus
  dikelompokkan dekat tengah frame (x +-2,5 di kedalaman 6-8 m) atau di belakang
  subjek, bukan garis lebar.
- (e) Candi di (0, 0, -4) di SEMUA shot; teras 1 wajah selatan di z 8; clearing
  z 8..20 adalah zona aksi darat; Merapi di (-70, 0, -130) di SEMUA shot
  barat laut.
- (f) Shot 27 framing SAMA PERSIS dengan shot 1 (satu-satunya pengulangan yang
  disengaja: loop kembali ke kalimat pertama); kabut kembali karena ini
  pengulangan gambar pembuka, bukan kelanjutan waktu setelah shot 26.
- (g) Zona karaoke (y346-450 dari atas) HARUS kosong di semua still.
- (h) JANGAN PERNAH pakai karakter em dash di kode, komentar, maupun teks layar.
- (i) Label atas tempat/tahun HANYA frame 0-120 (aturan wowo 2026-12-03 22:21:
  teks pendek = 4 detik), lalu hilang selamanya.
- (j) Pohon tumbang shot 19 HANYA jatuh di shot 19; di shot lain pohon berdiri.
  Sulur HANYA di shot 14-16; perancah HANYA di shot 20-21; prasasti HANYA
  shot 22-27; abu HANYA shot 11-12; kabut HANYA fase mist.
- (k) Figur "sit" (berlutut) HARUS diletakkan DI ATAS permukaan tempatnya
  berlutut (y = tinggi permukaan), bukan y 0 di atas anak tangga (pelajaran
  fix-round 3 Ratu Shima: figur terkubur sampai dagu).
- (l) Frame table PROVISIONAL: begitu VO diukur, kunci ulang (pola Ratu Shima)
  dan QA ulang still yang frame-nya bergeser. DI SINI frame table SUDAH
  DIKUNCI dari VO terukur; tidak ada tabel provisional.
- (m) Geometri visibilitas frame portrait: semua kamera menghadap +-z, jadi prop
  di |x| > ~4 m dekat clearing berada di luar SEMUA frame (sudut > 17 derajat).
  Prop di luar frustum semua kamera TIDAK dibangun.
- (n) Zona aksi darat: karakter di clearing z 8..20, kamera di selatan mereka;
  tidak ada prop tinggi di antara kamera dan subjek (tiang perancah, pohon)
  kecuali yang disengaja dan terproyeksi.
- (o) HATI-HATI saat memotong cast.ts hasil copy Keumalahayati: definisi WHO
  berada SETELAH marker "// ---------------- per-shot staging ----------------",
  bukan sebelum. Memotong dari marker akan menghapus WHO dan tsc gagal.
- (p) Prop DI ANTARA kamera dan subjek adalah oklusi, bukan latar: prop kecil
  yang SANGAT DEKAT dengan kamera tampak BESAR; selalu proyeksikan setiap prop
  di antara kamera dan subjek, sekecil apapun, ke frame %.
- (q) Group prop yang isinya sudah memakai tinggi absolut HARUS di y 0.
  Kalau sebuah prop "hilang" dari still padahal visible = true, cek dulu
  offset y group-nya sebelum mengubah kamera.
- (r) Kamera close-up HARUS dihitung, bukan ditebak: tinggi terlihat =
  2 x jarak x tan(fov/2); kepala subjek harus di 25-27% (di bawah zona
  karaoke 18-23%), kaki di 85-90%. Lebar terlihat =
  2 x jarak x tan(fov/2) x 9/16; dua figur berjarak 1,2 m lateral butuh
  jarak ~4 m dengan fov 58-60.
- (s) Look point harus mencakup SELURUH kelompok prop, bukan hanya subjek utama.
- (t) Fungsi staging yang dipakai ulang antar shot HARUS memakai frame lokal
  shot, bukan frame absolut (marchX9, rakyatBeach, dan semua rumus posisi yang
  memakai f HARUS memakai f - batas awal shot).
- (u) Proyeksi kamera HARUS memeriksa LEBAR SUDUT objek dekat kamera, bukan
  hanya posisi titik-titiknya: untuk SETIAP objek di antara kamera dan subjek,
  proyeksikan KEDUA tepi siluetnya (pusat +- radius sepanjang sumbu kanan
  kamera) dan hitung lebar sudutnya sebagai % lebar frame; objek yang lebar
  sudutnya > ~5% dan dekat kamera adalah kandidat oklusi. Asumsi "|x| > 4 m
  di luar semua frame" SALAH untuk kamera yang menghadap diagonal.
- (v) Kamera yang MENGIKUTI subjek (tracking) TIDAK BOLEH melintasi prop tetap
  di antara kamera dan subjek: untuk kamera tracking, proyeksikan prop tetap
  di antara kamera dan subjek di SELURUH rentang shot (bukan hanya frame
  still), dan prop harus >= 0,64 m di luar sapuan sumbu kamera.
- (w) Push GitHub via browser: satu commit MAKSIMAL ~21,5 MB total (web upload
  menolak commit 61-118 MB walau tiap file < 25 MB). Workflow TIDAK BISA
  di-push via API (403); pakai browser. Branch BARU remotion-borobudur.
- (x) Render penuh TANPA job check (preseden Komodo + check Toba v3 timeout 2x;
  Orangutan render 14 chunk + assemble sukses tanpa check).
- (y) Arca Buddha adalah PROP world.ts, bukan karakter cast.ts. Jangan stage
  arca sebagai Actor.
- (z) Dolly pushK menarik kamera ~0,5 m lebih dekat pada frame still dibanding
  posisi A: hitung jarak dan lebar frame dari posisi B yang SUDAH di-dolly
  pada frame still (glide selesai), bukan dari posisi A di awal shot.
  (Pelajaran S9 ronde 2: menteri di tepi frame karena kamera B sudah 1,5 m
  lebih dekat dari A.)
- (aa) Wide monumental: garis tanah di kaki subjek BOLEH jatuh di bawah frame
  (y > 100%) asal teras / wajah subjek terbaca sampai tepi bawah frame
  (teras 1 di ~91%) dan puncak di 3-10%. Yang TIDAK BOLEH terpotong adalah
  puncak struktur. Close-up / medium shot: puncak struktur BOLEH terpotong,
  yang harus di frame adalah subjek + kaki subjek.
- (ab) Kalau wide menaruh subjek manusia DI BAWAH frame seluruhnya, ubah shot
  jadi medium shot pada subjek dengan dinding / struktur sebagai latar
  (S5: raja dari wide z 16 jadi medium z 14), jangan paksa wide dengan
  menaikkan look point sampai struktur terpotong.
- (ac) Shot hutan BUTUH pohon di dalam frame: clearing tengah (x -14..14,
  z -18..22) sengaja bebas pohon agar tidak menghalangi kamera, jadi kamera
  di tengah clearing TIDAK BISA melihat hutan apa pun. Shot hutan harus
  ditarik mundur ke tepi clearing dan memakai pohon tepi hutan yang
  dipasang khusus (S2: pohon di ±3,6, 0, 12) + semak; pastikan pohon tepi
  aman untuk semua shot lain (cek sudut dari sumbu semua kamera).
- (ad) Arca Buddha harus MEMBACA sebagai Buddha: butuh lengan bersila +
  kepala + ushnisha + halo + relung + batu lebih gelap dari dinding. Arca
  tanpa lengan di dinding yang warnanya sama akan terbaca sebagai stupa
  mini / bidak catur. Arca adalah prop world.ts (aturan y) yang harus
  disembunyikan di shot close-up yang kameranya menatap dinding yang sama
  (S4/S6/S14/S15), atau arca menutupi subjek.
- (ae) Iring-iringan 3 orang: jarak lateral minimum ~0,9 m antar orang DAN
  kamera ditarik mundur (z 17,5+, fov 60) agar ketiganya tidak bertumpuk;
  pengawal HARUS di z yang sama dengan rombongan, bukan lebih dekat ke
  kamera (pengawal lebih dekat = lebih besar = menutupi wajah raja).
  Debu/panji mengisi ruang kosong atas, bukan dengan memperlebar barisan.
- (af) Kamera diagonal: hitung posisi B dari frame still (setelah dolly),
  BUKAN dari posisi A. Dolly pushK menarik kamera ke arah look point
  (k ~0,96 pada frame still), jadi B yang terlihat di still LEBIH DEKAT
  dari B nominal; subjek di tepi bisa keluar frame padahal dari A terlihat
  aman. (Pelajaran S7 fix round 1: diagonal pertama menaruh arca terdekat
  di x -39%: look point terlalu jauh ke kanan untuk kamera sedekat itu.
  Perbaiki dengan menarik kamera mundur + menggeser look ke kiri sampai
  seluruh baris masuk frame, lalu verifikasi dengan proyeksi pada frame
  still, bukan frame awal.)
- (ag) Jangan menggeser figur ke tepi untuk "pemisahan" tanpa cek proyeksi
  tepi tubuh: di close-up sempit, 0,15 m bisa mendorong tepi tubuh keluar
  frame. (Pelajaran S6 fix round 1: tukang 0,7 -> 0,85 mendorong tepi tubuh
  ke x 105,4%; pemisahan lengan datang dari tilt pemahat, bukan dari
  melebarkan pasangan.)
- (ah) Diferensiasi per video (wowo 2026-12-05): tiap karakter, tempat, dan
  suasana HARUS disesuaikan dengan judul + narasi video INI. Jaket cokelat
  generik #6A4A2A / #5A4A3A / #6B5A4A membuat tukang satu video bisa ditukar
  dengan tokoh video lain (menteri Kalingga, pelaut Aceh, prajurit
  Singhasari). Palet + headgear + prop harus khas per video (Borobudur:
  indigo/terakota/hijau hutan untuk pekerja, biru + kain merah + emas untuk
  Samaratungga, marun anggur untuk Sindok, perunggu untuk pengawal, putih
  kolonial untuk Raffles). Tanah juga harus khas: lantai hutan lembap gelap,
  bukan pasir oranye yang sama. Suasana per beat: fase cahaya sendiri untuk
  konstruksi ("dust": panas/debu), bukan "day" yang sama dengan reveal.
  Catat identitas di CHARACTER_BIBLE.md + ENVIRONMENT_BIBLE.md agar batch
  2/3 konsisten.
- (ai) Close-up: proyeksikan TEPI SILUET kepala/badan (pusat +- 0,3 m), bukan
  hanya pusat kepala. Pada kamera dekat (< 5 m), kepala selebar ~30% frame:
  pusat kepala di 15% berarti tepi kepala di 0% (menyentuh tepi frame).
  Cek tepi kepala + tepi badan di SETIAP close-up/medium shot (S10/S13/S18).
  (Pelajaran S10 batch 2: menteri pusat 15% tapi tepi kepala 0,0%.)
- (aj) Grup 3 orang: kepala butuh jarak lateral minimal ~0,7 m agar tidak
  bertumpuk di frame % (kepala selebar ~0,6 m). Kalau figur ketiga menyentuh
  tepi frame, tarik kamera mundur + sebar grup, JANGAN geser figur ke arah
  figur lain (badan bertumpuk) atau ke tepi (keluar frame). (Pelajaran S18
  batch 2: pekerja 0,3 m dari Cornelius = kepala bertumpuk 7% + tepi kanan
  99,2%; perbaikan: sebar ke 0,7 m + kamera z 19 / fov 56.)
- (ak) Komentar kamera yang menyebut prop "terbaca di tepi frame" HARUS
  diverifikasi dengan proyeksi (S11: komentar lama salah, candi tidak masuk
  frame sama sekali; diperbaiki jadi "out of frame by design").
- (al) Proyeksi titik (point projection) TANPA uji oklusi BOHONG untuk
  kamera yang melihat melewati struktur: proyeksi HARUS menguji ray-vs-AABB
  (ray dari kamera ke titik target vs kotak-kotak teras candi) untuk SETIAP
  subjek yang seharusnya terlihat, terutama wide + kamera diagonal. Titik
  "di frame" tapi di belakang dinding adalah TIDAK TERLIHAT. (Pelajaran
  S11 fix round 2: proyeksi klaim puncak Merapi 30,8% / 43% padahal teras 3
  menutupinya; kamera S11 lama di (0, 2,5, 12) melihat MELALUI candi,
  dolly hanya ~2% ke look point. Kamera yang melihat melewati struktur
  HARUS pindah sisi: S11 baru dari BARAT candi (-16, 2,5, 6), bukan dari
  selatan.)
- (am) Proyeksi HARUS memodelkan pertumbuhan animasi per objek, bukan
  panjang akhir: sistem sulur memakai vineGrow(f) bersama (0,12 di f1322),
  jadi proyeksi yang mengasumsikan panjang penuh klaim "menggantung sampai
  y ~95%" padahal render menampilkan tunggul 0,2 m. Setiap objek yang
  tumbuh/bergerak HARUS diproyeksikan pada frame still DENGAN nilai
  animasinya saat itu (per sulur: delay + durasinya sendiri). Dan sulur di
  teras atas yang menggantung di z = muka + 0,15 berada DI BELAKANG muka
  teras di bawahnya (muka mundur 1,5 m per teras): sulur cascade HARUS
  mengikuti undakan (segmen vertikal + konektor horizontal melintasi tapak),
  bukan garis lurus vertikal dari tepi atas.
- (an) Kabut/partikel yang DRIFT kumulatif (+t*konstanta) AKAN keluar frame
  di shot panjang: kabut S16 (t ~49) bergeser ~39 m ke timur; abu S12
  (t 37,77) bergeser +11,3 m ke timur. Gunakan OSILASI (sin(t*omega + ph)
  * amplitudo) untuk semua elemen atmosfer yang harus bertahan sepanjang
  shot. Dan titik dasar kabut HARUS di udara terbuka: dua titik lama
  ((0, 1,2, 6), (-6, 2,2, 0)) ada DI DALAM geometri candi yang padat
  sehingga tersembunyi; titik baru di selatan candi (z 11-13, y 1,5-5,5).
- (ao) Lengan karakter HARUS diverifikasi per prop: gambar prop di toon.ts
  hanya jalan di dalam loop lengan FRONT (if (a.front)). Prop yang
  karakternya mendapat dua lengan front:false TIDAK PERNAH tergambar,
  walaupun definisi prop + kode gambarnya ada. Saat menambah/mengubah prop,
  cek rantai pemilihan lengan (bodyFront) untuk prop itu dan pastikan SATU
  lengan front:true yang memegangnya, lalu verifikasi di still (bukan
  hanya dari kode). (Pelajaran S13 fix round 2: gulungan naskah
  SEJARAWAN_1 tidak tergambar karena dua lengannya front:false.)
- (ap) Mekanisme "hold" HANYA menggerakkan LENGAN ke titik target, TIDAK
  PERNAH menggambar objeknya: hold tanpa cabang gambar di loop prop
  lengan-depan berarti karakter memegang ANGIN. Setiap hold HARUS punya
  cabang gambar (peta, jurnal, dsb.) di loop prop, atau jangan pakai hold.
  (Pelajaran S18 fix round 2: Cornelius "memegang peta" tapi peta tidak
  tergambar; Raffles menunjuk ke ruang kosong.)
- (aq) Partikel kecil (0,07 m) di jarak 15 m TIDAK TERBACA (sekitar 5 px,
  kontras rendah terhadap dinding krem). Partikel atmosfer HARUS berukuran
  ~0,28 m di jarak 15 m (sekitar 50 px) dan ~1 m di jarak 150 m, warna
  lebih terang dari latar (#CFC9BC vs dinding krem), dan jumlahnya cukup
  (160, bukan 60) agar jatuhannya terbaca di still. Suasana beat "abu"
  HARUS berbeda dari "day" lewat fase cahaya sendiri ("ash": langit abu
  vulkanik + kabut pendek + matahari redup + batu digeser ke abu-abu),
  bukan hanya lewat partikel.
- (ar) Bidang kabut transparan yang BERTUMPUK di garis pandang BERKALI
  opasitasnya: 5 bidang x 0,14 = tirai 1-(1-0,14)^5 = 0,54, dan pada boost
  2,2x = ~0,78, ditambah fog fase mist (fogNear 12) = whiteout total.
  Kabut HARUS melembutkan, TIDAK PERNAH memutihkan: boost S15/S16 0,8 +
  hanya 3 bidang pertama (x 0/-7/+7) = tirai ~0,26. Yang membawa kesan
  "ditelan hutan" adalah SULUR (massa daun), bukan kabut. Kalau ragu
  antara dua nilai boost, pilih yang LEBIH RENDAH: shot yang sedikit
  terlalu jernih masih terbaca, shot yang sedikit terlalu putih tidak
  bisa dipakai. (Pelajaran S15/S16 fix round 3: x1,5 = tercuci pucat,
  x2,2 = whiteout; S14 band tinggi 1,0x lolos 8,0 karena bidangnya di
  atas frame, bukan di garis pandang.)
- (as) Partikel KOTAK Lambert yang dilihat kamera RENDAH ter-render GELAP:
  kamera di bawah partikel melihat sisi BAWAH kubus (normal -y, tidak kena
  matahari) + sisi yang membelakangi matahari, jadi kubus #CFC9BC terbaca
  hampir hitam walau warnanya abu terang. Partikel atmosfer yang harus
  terbaca terang dari SEMUA sudut kamera HARUS pakai MeshBasicMaterial
  (tidak kena cahaya, warna datar), sama seperti asap. (Pelajaran S11/S12
  fix round 3: abu Lambert -> Basic, satu baris; abu S2 ikut lebih terang,
  bukan regresi.)
- (at) Cek tepi kepala/badan (±0,3 m) di SETIAP close-up/medium shot, bukan
  hanya di shot yang pernah gagal: proyeksi S22 lama hanya memeriksa PUSAT
  kepala (PETUGAS 9,9%, PEJABAT 89,9%, kelihatan lolos) padahal tepi kepala
  jatuh di -2,0% / 101,9% (kedua kepala terpotong di tepi frame). Pusat yang
  "aman" di 10%/90% pada jarak ~5 m berarti tepi di luar frame. Aturan (ai)
  berlaku untuk semua shot 19-27, bukan hanya S10/S13/S18.
- (au) Still tengah-shot yang LOLOS tidak menjamin AKHIR shot: dolly pushK
  mengencangkan framing sepanjang shot (rate 0,002 selama 127 f = kamera
  ~22% lebih dekat di akhir shot), jadi subjek di tepi frame HANYUT keluar
  frame setelah still diambil. Proyeksikan tepi kepala/badan di AWAL +
  TENGAH + AKHIR shot untuk setiap shot panjang dengan dolly (sweep di
  proj_borobudur.py untuk S21/S22); kalau akhir shot tidak aman, turunkan
  rate pushK (0,002 -> 0,001) dan/atau tarik kamera mundur sampai akhir
  shot aman. (Pelajaran S21 batch 3: kepala pekerja 92,3% di still,
  105,1% di akhir shot; S22: kepala 9,9% di still, 7,6% di akhir shot.)
- (av) Prop dunia yang dipindah untuk satu shot HARUS dicek ulang di SEMUA
  shot lain yang menampilkannya: prasasti tampil di shot 22-27, jadi
  setelah dipindah ke (2,5, 0, 11,5) untuk S22, proyeksikan posisinya di
  S23/S24/S25/S26/S27 juga (harus di luar frame wide, atau tampil utuh
  tanpa terpotong tepi; potongan tepi = cacat). Aturan yang sama berlaku
  untuk prop shot-only yang berbagi area (pohon tumbang S19 vs prasasti
  S22-27: jarak 0,78 m tapi tidak pernah tampil bersama, jadi aman).
- (aw) Arah jatuh/rotasi HARUS diverifikasi terhadap matematika rotasi,
  bukan terhadap komentar kode: di three.js, rotasi +z sebesar t memetakan
  (0, y0, 0) ke (-y0 sin t, y0 cos t), jadi dir=+1 jatuh ke BARAT dan
  dir=-1 jatuh ke TIMUR, kebalikan dari intuisi "dir = arah x". Komentar
  mkFellTree yang terbalik lolos karena sweep proyeksi mengasumsikan
  geometri yang dimaksud, bukan geometri kode. Setiap animasi rotasi yang
  arahnya penting (pohon tumbang, pintu, ayunan) WAJIB diuji dengan satu
  frame render/probe yang menunjukkan ujungnya bergerak ke arah yang
  dimaksud, atau dengan sweep proyeksi yang memakai rumus rotasi yang
  SAMA dengan kode (bukan asumsi). (Pelajaran S19 fix round 4: sign error
  satu karakter membuat dua pohon jatuh ke dalam dan menutupi pekerja.)
- (ax) Proyeksi HARUS memodelkan VOLUME pohon/prop terhadap posisi subjek,
  bukan hanya AABB candi: uji ray-ellipsoid kamera->kepala terhadap setiap
  tajuk/prop besar di garis pandang (model lobe dari build.ts addVeg, h
  sesuai kode), dan sweep SELURUH shot (bukan hanya still tengah), karena
  prop bergerak bisa menutupi subjek di frame lain. Oklusi tajuk yang
  lolos di still tapi muncul di frame lain = cacat yang sama. (Pelajaran
  S19 fix round 4: proyeksi lama hanya menguji oklusi candi, jadi miss
  tajuk yang menutupi kepala pekerja 2/3; probe baru membuktikan oklusi
  di hampir semua frame kode lama.)
- (ay) Prop yang MENGGANTUNG di atas kepala subjek saat diam adalah cacat
  walau animasinya belum jalan: pohon berdiri di (±1,9, 0, 12) sudah
  menutupi kepala pekerja luar (±1,5, 1,65 m) di f1687, sebelum jatuh
  dimulai, karena lobe tajuk (r ~0,68-0,93 m) lebih lebar dari jarak
  horizontal pohon-pekerja (0,4 m). Cek frame AWAL shot untuk setiap prop
  yang berdiri di dekat subjek (bukan hanya still tengah). Perbaikan yang
  tahan: geser prop di sumbu z ke belakang bidang subjek (pohon z 12 -> 11,
  tajuk di belakang kartu pekerja z 12-12,5) supaya geometri prop TIDAK
  PERNAH bisa menutupi subjek, di frame mana pun; tukar arah animasi
  saja tidak cukup kalau posisi diamnya sudah menutupi. (Pelajaran S19
  fix round 4: dir swap saja masih menutupi kepala 1/4 di f1687-1722.)
