# STORYBOARD - KEUMALAHAYATI (Perempuan Aceh yang Mengalahkan Armada Belanda 1599)

Format: YouTube Shorts, 1080x1920, 30 fps, 2190 frame = 73,00 detik (LOCKED 2026-12-04).
Judul: "Perempuan Aceh yang Mengalahkan Armada Belanda 1599" (94/100).
Hook: "Tahun 1599, dua kapal Belanda datang ke Aceh. Mereka pulang tanpa komandannya,
dibunuh seorang perempuan."

## FRAME TABLE (LOCKED 2026-12-04 dari timing kata terukur faster-whisper)
VO asli (audio/mix.wav, 71,73 detik, 20 segmen, kata terakhir berakhir 71,52)
diukur dengan faster-whisper (remotion/whisper_mix.json). Total LOCKED 2190 frame
= 73,00 detik (pola Ratu Shima: VO 68,56 detik jadi 2100 frame / 70,00 detik;
hold CTA 71,52-73,00 = 1,48 detik setelah kata terakhir). Potongan antar shot
jatuh di jeda antar kata VO (midpoint tiap jeda, dibulatkan ke frame terdekat;
dua batas zero-gap 25,84 dan 51,64 memakai floor, sama seperti Ratu Shima
frame 820). Setiap shot memuat beat VO-nya utuh, diverifikasi per kata.
Still batch 1/2/3 di frame provisional TIDAK LAGI BERLAKU: semua 19 frame tengah
bergeser (+24 sampai +384 frame) dan 17 dari 19 frame still lama jatuh DI LUAR
shot-nya di tabel baru; still relock di-render ulang di frame tengah baru dan
di-QA terpisah (remotion/stills/relock/).

## Aturan wowo (WAJIB)
- Setiap shot menggambarkan PERSIS kata VO di detik itu.
- Satu beat narasi = satu cut; framing berubah hanya lewat hard cut; kamera
  gliding 90% waktu; min 3 gerakan bermakna per shot; latar dan prop bergerak
  dari detik pertama. Tidak ada cross-dissolve, tidak ada goyangan acak.
- Karakter min 40% tinggi frame (kecuali wide shot yang storyboard sebut wide).
- Top label HANYA 4 detik pertama video (aturan wowo 2026-12-03 22:21):
  "ACEH • 1599" (44px Poppins ExtraBold, putih di atas pill hitam transparan,
  atas tengah). Label ini teks pendek (11 karakter) = 4 detik = frame 0-120,
  lalu hilang dan tidak muncul lagi di sepanjang video.
- Big text per beat: Anton, putih + outline hitam tebal + drop shadow, bawah tengah.
- Tidak ada em dash di teks mana pun.
- Fakta yang dijaga: sumber sezaman John Davis (1599) membenarkan laksamana Aceh
  seorang perempuan TAPI tidak menyebut nama Malahayati dan tidak mengaitkannya
  dengan kematian de Houtman; naskah memakai fakta Davis sebagai jangkar, jangan
  klaim lebih. Nama suami TIDAK disebut. Tidak ada klaim "laksamana perempuan
  pertama di dunia" di VO.
- Kapal bergoyang pelan HANYA di shot laut lebar (1, 12, 15, 18); di shot geladak
  (8, 9, 10, 11, 13, 14) kapal DIAM supaya kaki karakter tidak melayang/terbenam.

## Tabel shot (19 shot, 2190 frame LOCKED)

| # | Frame | Detik | Cahaya | VO | Beat / visual | Karakter | Gerakan (min 3) | Teks |
|---|-------|-------|--------|----|---------------|----------|-----------------|------|
| 1 | 0-149 | 0,0-4,97 | dusk | SEG01 | Wide pelabuhan dari pantai menghadap laut: dua kapal Belanda berlabuh, kapal Aceh lebih dekat, laut + langit sore | RAKYAT x3 (latar pantai) | kamera glide mendekat; layar bergoyang; ombak; awan bergerak | DUA KAPAL BELANDA DATANG |
| 2 | 149-263 | 4,97-8,77 | dusk | SEG01 | Malahayati di pantai menatap kapal Belanda, rencong di pinggang, jilbab tertiup angin | MALAHAYATI | kamera push-in; jilbab bergerak; ombak; kapal bergoyang | DIBUNUH SEORANG PEREMPUAN |
| 3 | 263-324 | 8,77-10,80 | dusk | SEG02 | Malahayati berlutut di anak tangga pertama DI DEPAN takhta (0, 0.3, 10.9), memohon izin; Sultan di takhta, satu penjaga di sisi | MALAHAYATI + SULTAN + PENJAGA x1 | kamera ditarik mundur (z 5,0-5,8, look y 1,6, fov 60/58) + push-in; Malahayati menunduk lalu menengadah; obor berkedip; panji berkibar | NAMANYA KEUMALAHAYATI |
| 4 | 324-448 | 10,80-14,93 | night | SEG02 | Malahayati sendiri di tepi laut malam, kepala menunduk berkabung; para janda di belakangnya dari jauh | MALAHAYATI + INONG x2 (latar) | kamera push-in pelan; ombak; jilbab bergerak; obor pantai | TIDAK MAU BERKABUNG |
| 5 | 448-583 | 14,93-19,43 | dusk | SEG02 | Malahayati mengangkat rencong, para janda berkumpul di belakangnya | MALAHAYATI + INONG x3 | rencong terangkat; janda berkumpul; kamera push-in; panji berkibar | PASUKAN PARA JANDA |
| 6 | 583-626 | 19,43-20,87 | dusk | SEG03 | Para janda berbaris di pantai, berbaris masuk dari barat, Malahayati memimpin di depan | MALAHAYATI + INONG x4 (berbaris) | janda berbaris (kanan lalu kiri); kamera mengikuti (tracking marchX6); ombak; pasir. FIX RELOCK 1: obor pantai barat di (-3,5, -10), di luar sapuan kamera (dulu (-1,5, -10) tepat di sumbu kamera, tiang memenuhi tengah frame f605 dan menutupi Malahayati, skor relock 6,5) | SERIBU JANDA IKUT |
| 7 | 626-775 | 20,87-25,83 | dusk | SEG03 | Pasukan Inong Balee utuh di pantai, Malahayati di depan, panji merah | MALAHAYATI + INONG x6 | kamera push-in; panji berkibar; pasukan diam tegak; ombak | JADI DUA RIBU / INONG BALEE |
| 8 | 775-905 | 25,83-30,17 | dusk | SEG04 | John Davis di geladak kapal Belanda, menulis jurnal di meja, pena bulu; pantai Aceh di latar | DAVIS + PELAUT x1 (latar) | Davis menulis; kamera ditarik mundur (fix round 2: davisA/B (-8, 3.4/-23.7, look y 2.65, fov 50/48), jarak ~3,0 m supaya kepala + meja + jurnal terbaca; kamera lama jarak 1,7 m hanya torso, meja melayang tak terlihat karena bug group y 1.6) | CATATAN INGGRIS 1599 |
| 9 | 905-1058 | 30,17-35,27 | dusk | SEG04 | Malahayati di geladak kapal Aceh, memegang komando, panji merah berkibar | MALAHAYATI + INONG x2 | kamera push-in; panji berkibar; laut bergerak; tiang bergoyang (fix round 2: tiang haluan dipendekkan, lihat catatan kamera) | LAKSAMANA SEORANG PEREMPUAN |
| 10 | 1058-1199 | 35,27-39,97 | dusk | SEG05 | Malahayati memberi perintah di geladak, anak buah mendayung/bekerja | MALAHAYATI + INONG x3 | Malahayati menunjuk; anak buah bekerja; kamera push-in; ombak (fix round 2: tiang haluan dipendekkan, lihat catatan kamera) | JARANG DISEBUT DALAM CATATAN |
| 11 | 1199-1262 | 39,97-42,07 | dusk | SEG05 | Malahayati mengangkat rencong tinggi, armada di belakangnya | MALAHAYATI + INONG x2 | rencong terangkat (swordUp); kamera ditarik mundur + fov 50 (fix round 2: acehDeckE/F look y 2.4, fov 50; kamera lama fov 44 memotong kepala (-2,8%) dan kepalan terangkat di tepi kanan; baru: kepala 16%, kepalan (85%, 18%) di f990) | DIA MEMEGANG KOMANDO |
| 12 | 1262-1429 | 42,07-47,63 | dusk | SEG06 | Perahu-perahu Inong Balee menyerbu ke arah kapal Belanda, mendayung cepat | INONG x4 (mendayung) + MALAHAYATI (perahu depan) | perahu melaju; dayung bergerak; ombak; kamera mengikuti (fix round 2 VERIFIKASI: staging benar, tidak diubah; jalur serbuan x 0 mengarah ke kapal Belanda (x +-8, z -28/-30), kapal Aceh di (4, -22) 4 m di luar sumbu serbuan, Malahayati menghadap kiri ke kapal Belanda; kapal Aceh menonjol di kanan karena dekat, tapi bukan target) | 11 SEPTEMBER 1599 |
| 13 | 1429-1514 | 47,63-50,47 | night | SEG06 | Duel di geladak kapal Belanda: Malahayati vs Cornelis, rencong terangkat, obor | MALAHAYATI + CORNELIS + PELAUT x1 | rencong terangkat; Cornelis mundur; kamera push-in; obor berkedip | CORNELIS TEWAS |
| 14 | 1514-1549 | 50,47-51,63 | dusk | SEG06 | Frederik berlutut di geladak, tangan terikat, ditawan | FREDERIK + INONG x1 | Frederik berlutut; kamera push-in; layar; laut | ADIKNYA DITAWAN |
| 15 | 1549-1717 | 51,63-57,23 | dusk | SEG07 | Kapal Belanda berlayar pergi ke selatan, layar penuh, karung lada di geladak | (tanpa karakter) | kapal bergerak menjauh; layar penuh; ombak; kamera mengikuti | PULANG DENGAN KABAR |
| 16 | 1717-1815 | 57,23-60,50 | dusk | SEG07 | Malahayati di pantai, angin, panji merah, payoff melambat; jeda hening setengah detik sebelum "Seorang janda dari Aceh" | MALAHAYATI | kamera push-in pelan; jilbab bergerak; ombak; panji | SEORANG JANDA DARI ACEH |
| 17 | 1815-1950 | 60,50-65,00 | dusk | SEG08 | Batu peringatan + bendera merah putih di pantai; tahun 2017 | (tanpa karakter) | kamera push-in; bendera berkibar; ombak; awan | PAHLAWAN NASIONAL 2017 |
| 18 | 1950-2106 | 65,00-70,20 | dusk | SEG08 | Loop: framing SAMA seperti shot 1, dua kapal di senja | RAKYAT x3 (latar) | kamera glide; layar bergoyang; ombak; awan | DUA KAPAL DATANG |
| 19 | 2106-2190 | 70,20-73,00 | dusk | SEG08 | End card: jawaban + logo INFOIN AJA di atas pelabuhan; pertanyaan komentar kecil di bawah logo | (tanpa karakter) | kamera push-in pelan; logo muncul; ombak; awan | ITULAH MALAHAYATI / INFOIN AJA |

## Segmen VO (TERUKUR faster-whisper, whisper_mix.json, 147 kata, VO 71,73 detik)
- SEG01 (0,00-8,34): "Tahun 1599, dua kapal Belanda datang ke Aceh. Mereka pulang tanpa komandannya, dibunuh seorang perempuan."
- SEG02 (9,16-19,12): "Namanya Keumalahayati. Suaminya gugur melawan Portugis, dan dia tidak mau berkabung selamanya. Dia minta izin sultan membentuk pasukan dari para janda prajurit yang gugur."
- SEG03 (19,72-25,84): "Seribu janda ikut. Lalu jadi dua ribu. Mereka menamai diri Inong Balee, pasukan para janda."
- SEG04 (25,84-34,98): "Dan catatan pelaut Inggris tahun 1599 membenarkan satu hal: laksamana Aceh waktu itu memang seorang perempuan."
- SEG05 (35,56-41,78): "Bayangkan, di zaman ketika perempuan bahkan jarang disebut dalam catatan perang, dialah yang memegang komando armada."
- SEG06 (42,38-51,64): "Tanggal 11 September 1599, Inong Balee menyerbu kapal Belanda. Cornelis de Houtman tewas di geladak kapalnya sendiri, dan adiknya ditawan."
- SEG07 (51,64-60,14): "Belanda yang datang untuk berdagang lada pulang dengan kabar yang menggemparkan Eropa. Seorang janda dari Aceh baru saja mengalahkan mereka."
- SEG08 (60,86-71,52): "Tahun 2017, Indonesia mengangkatnya jadi Pahlawan Nasional. Tapi coba ingat kalimat pertama tadi: dua kapal datang, komandannya tidak pulang. Itulah Malahayati."
- Hold CTA 71,52-73,00 (1,48 detik, tanpa VO): end card shot 19 ditahan sampai akhir video.

## Frame still mid-shot (RELOCK, untuk QA ulang)
S1 f75, S2 f206, S3 f294, S4 f386, S5 f516, S6 f605, S7 f701, S8 f840, S9 f982,
S10 f1129, S11 f1231, S12 f1346, S13 f1472, S14 f1532, S15 f1633, S16 f1766,
S17 f1883, S18 f2028, S19 f2148.
Relock: semua 19 shot di-render ulang di frame tengah baru (workflow
render-keumalahayati-stills-relock.yml), karena semua frame tengah bergeser
dari frame still provisional yang sudah lolos (+24 sampai +384 frame) dan
17 dari 19 frame lama jatuh di luar shot-nya di tabel LOCKED. Frame
provisional lama (batch 1-3) hanya berlaku sebagai arsip desain:
Batch 1: shot 1-6 (f51, f141, f234, f342, f432, f504).
Batch 2: shot 7-12 (f594, f702, f798, f894, f990, f1086).
Batch 3: shot 13-19 (f1188, f1254, f1326, f1446, f1566, f1674, f1764).

## Kamera (tata bahasa dari Ratu Shima/story.ts)
- Setiap gerakan glide smootherstep simetris 18-40 frame; hold selalu creep push-in
  (tidak ada hold statis >= 4 frame); perubahan framing hanya lewat hard cut.
- Shot pelabuhan (1, 18): kamera dari pantai menghadap selatan ke laut, kapal di
  tengah frame; shot 18 framing SAMA PERSIS dengan shot 1 (loop yang disengaja:
  cerita kembali ke kalimat pertama).
- Shot takhta (3): kamera ditarik mundur ke selatan (z 5,0-5,8, look y 1,6,
  fov 60/58) supaya Malahayati yang berlutut di anak tangga pertama (0, 0.3, 10.9)
  terbaca penuh di bawah dan Sultan tetap terbaca di belakang (fix round 1:
  kamera lama z 7,5 look y 2,6 membuat Malahayati jatuh di bawah frame).
- Shot geladak (8, 9, 10, 11, 13, 14): kamera DI ATAS geladak, melihat sepanjang
  geladak ke arah tiang/buritan; kapal diam di shot ini (tidak bergoyang).
- Fix round 2 (2026-12-04, shot 09/10): kotak foreground yang menutupi
  Malahayati adalah TIANG HALUAN (stem) kapal Aceh, tiang vertikal 0,14 m di
  (4, -17,65) dengan puncak y 2,7. Kamera geladak duduk 0,5-1 m di depannya
  tepat di sumbu tengah kapal, jadi tiang mungil itu mengisi 30-67% lebar
  frame (proyeksi: puncak tiang f798 y 49,3%, tepi x 35,2%/64,8%; f894 y
  30,4%, x 16,5%/83,5%). Perbaikan di sumbernya: tiang dipendekkan di
  world.ts mkShip (tinggi 1,4 m jadi 0,6 m, puncak deckY+0,4 = 1,8 m Aceh /
  2,0 m Belanda), puncak baru di bawah frame di shot 09 (134%) dan 10
  (202%); kamera 09/10 TIDAK diubah. Tiang pendek ini juga melindungi shot
  13/14 dari oklusi yang sama.
- Fix round 2 (shot 08): dua akar masalah. (1) Kamera davisA/B terlalu dekat
  (jarak 1,7 m, look y 2,2, fov 44): kepala Davis di -34,9% (terpotong),
  hanya torso yang terbaca. Ditarik mundur ke jarak ~3,0 m (look y 2,65,
  fov 50/48): kepala 26%, kaki 85%, meja 74%, jurnal 73% di f702. (2) Bug
  meja Davis di world.ts: group meja di y 1,6 padahal isi group sudah
  memakai tinggi absolut (kaki di 1,6, meja di 2,28), jadi meja melayang di
  y 3,88 di atas kepala Davis dan tak terlihat; group dipindah ke y 0.
  Fokus DOF shot 8 juga diperbaiki: fokus lama (-8, 2,2, -28,5) duduk 1,7 m
  di belakang Davis sehingga Davis blur ~6 px; fokus baru (-8, 2,4, -26,5)
  di antara Davis dan jurnal (CoC Davis 0,5 px, jurnal 1,4 px).
- Fix round 2 (shot 11): kamera acehDeckE/F terlalu dekat (fov 44, jarak
  2,25 m): kepala Malahayati terpotong di tepi atas (-2,8%) dan kepalan
  terangkat terpotong di tepi kanan (x 92%, y 1,5%). Ditarik mundur +
  fov 50 + look y 2,4: kepala 16%, kepalan (85%, 18%), kaki 88% di f990.
- Fix round 2 (shot 12, verifikasi saja): lihat baris shot 12 di tabel.
- Shot 12 (penyerbuan): kamera mengikuti perahu dari pantai ke arah kapal.
- Shot 15 (berlayar pergi): kamera mengikuti kapal 1 yang bergerak ke selatan
  (world.ts: kapal 1 z membesar sepanjang shot).
- Shot 17 (peringatan): medium shot batu peringatan + bendera, pantai + laut di latar.
- Fix round 3 (2026-12-04, shot 17): kolom cokelat raksasa di still (x 62-78%,
  setinggi frame penuh) ternyata BUKAN tiang bendera, melainkan batang palem di
  (4,5, -3) yang berdiri tepat di garis pandang kamera memorial (kamera
  (3,36, 2,17, 0,05) ke memorial (4, 0, -6); palem hanya 3,2 m dari kamera,
  radius batang 0,12-0,17 m, lebar sudut ~15% lebar frame; tepi batang bawah
  x 58,8-75,2%, tengah 67,3-82,3%, puncak y -32,3% di luar frame atas).
  Tiang bendera (radius 0,05-0,06 m pada 6,15 m, hanya 3,2% lebar frame)
  tersembunyi di belakang batang itu. Perbaikan: palem dipindah ke (7,5, -3)
  (batang + ujung pelepah terbarat di x 122-211% pada kedua key kamera;
  sweep 19 still frame di proj_fix3.py membuktikan palem tetap di luar
  semua shot lain). Kamera memorial dan staging batu/bendera TIDAK diubah.
  Pelajaran: proyeksi harus memeriksa lebar sudut objek dekat kamera
  (kedua tepi siluet), bukan hanya posisi titik-titiknya.
- Shot 19 (end card): jawaban "ITULAH MALAHAYATI" + logo "INFOIN AJA" + pertanyaan
  komentar "Siapa pahlawan perempuan dari daerahmu?" (Poppins ExtraBold 34px,
  putih + shadow) di bawahnya.

## Sistem teks (sama seperti Ratu Shima)
- Top label: "ACEH • 1599", 44px Poppins ExtraBold, putih di atas pill hitam
  transparan, atas tengah, HANYA frame 0-120 (4 detik pertama), lalu hilang
  selamanya (aturan wowo 2026-12-03 22:21).
- Big text: Anton, putih + outline hitam tebal + drop shadow, bawah tengah,
  dua baris dipisah " / " di story.ts.
- Shot 19: baris 1 "ITULAH MALAHAYATI" (84px) + baris 2 "INFOIN AJA" (62px) +
  pertanyaan komentar "Siapa pahlawan perempuan dari daerahmu?" (Poppins
  ExtraBold 34px, putih + shadow) di bawahnya.
- Zona karaoke (y346-450 dari atas) HARUS kosong di semua still (subtitel karaoke
  dibakar belakangan, bukan bagian dari render ini).
