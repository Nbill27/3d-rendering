# STORYBOARD - RATU SHIMA (Emas 3 Tahun di Jalan, Tak Ada yang Berani Ambil)

Format: YouTube Shorts, 1080x1920, 30 fps, 2100 frame = 70,00 detik.
Judul: "Emas 3 Tahun di Jalan, Tak Ada yang Berani Ambil" (94/100).
Hook: "Emas tergeletak di tengah jalan selama tiga tahun. Tidak ada satu orang
pun yang berani menyentuhnya."

## FRAME TABLE (LOCKED dari VO terukur, 2026-12-03)
VO final diukur faster-whisper (whisper_mix.json: 68,56 detik, 148 kata, kata
terakhir berakhir 68,48 detik). Frame table DIKUNCI dari timing kata terukur:
total 2100 frame = 70,00 detik. Potongan antar shot jatuh di jeda antar kata.
Shot 19/20 DIBALIK dari tabel provisional: pertanyaan "Beranikah kamu
menyentuh emas yang bukan milikmu?" diucapkan 61,62-64,06 detik (shot 19),
BARU LALU "Ratu Shima sudah menjawabnya, lebih dari 1300 tahun lalu"
64,54-68,48 detik (shot 20), karena visual WAJIB mengikuti urutan kata yang
diucapkan (aturan wowo). Tabel provisional lama (1776 frame / 59,2 detik,
estimasi @150 kata/menit) sudah tidak berlaku; still batch 1/2 lama di-frame
lama, still baru di-render dari frame baru (mapping frame fix di
FRAMES_BATCH3.md).

## Aturan wowo (WAJIB)
- Setiap shot menggambarkan PERSIS kata VO di detik itu.
- Satu beat narasi = satu cut; framing berubah hanya lewat hard cut; kamera
  gliding 90% waktu; min 3 gerakan bermakna per shot; latar dan prop bergerak
  dari detik pertama. Tidak ada cross-dissolve, tidak ada goyangan acak.
- Karakter min 40% tinggi frame (kecuali wide shot yang storyboard sebut wide).
- Top label HANYA 4-5 detik pertama video (aturan wowo 2026-12-03 22:21):
  "KALINGGA • JAWA TENGAH • 674" (44px Poppins ExtraBold, putih di atas pill
  hitam transparan, atas tengah). Label ini teks panjang (26 karakter) = 5
  detik = frame 0-150, lalu hilang dan tidak muncul lagi di sepanjang video.
  Berlaku untuk semua 10 video sejarah (masing-masing dengan panjang teksnya).
- Big text per beat: Anton, putih + outline hitam tebal + drop shadow, bawah tengah.
- Tidak ada em dash di teks mana pun. Tidak ada kata "dongeng" yang divisualkan
  sebagai buku dongeng; baris "Ini bukan dongeng" divisualkan sebagai Ratu Shima
  nyata di takhta (bukan ilustrasi).
- Fakta yang dijaga: BUKAN Shima yang menaruh emas (raja Arab penguji); pangeran
  MENGINJAK (bukan mengambil) kantong; hukuman mati DIRINGANKAN jadi potong kaki.

## Tabel shot (20 shot, 2100 frame)

| # | Frame | Detik | Cahaya | VO | Beat / visual | Karakter | Gerakan (min 3) | Teks |
|---|-------|-------|--------|----|---------------|----------|-----------------|------|
| 1 | 0-102 | 0,0-3,4 | dusk | SEG00 hook | Wide persimpangan jalan; kantong emas berkilau di tengah; rakyat lewat dari jauh | RAKYAT x4 (latar) | kamera glide mendekat; kilau emas berdenyut; rakyat berjalan; awan bergerak | EMAS DI TENGAH JALAN |
| 2 | 102-192 | 3,4-6,4 | dusk | SEG00 hook | Lebih dekat ke kantong; kaki pejalan berhenti, ragu, lalu berbalik pergi | RAKYAT x1 (pejalan) | kamera push-in ke kantong; kaki berhenti lalu berbalik; kilau emas; rumput berayun | TAK ADA YANG BERANI AMBIL |
| 3 | 192-403 | 6,4-13,4 | dusk | SEG01 | Ratu Shima di takhta istana, dua penjaga di sisi; istana batu pasir + kayu (shot panjang 7,0 detik: push-in kontinu + Shima menoleh + obor bergerak) | SHIMA + PENJAGA x2 | kamera push-in low-hero; Shima menoleh ke kamera; obor berkedip; banner berkibar | TAHUN 674 |
| 4 | 403-472 | 13,4-15,7 | dusk | SEG01 | Shima mengangkat tangan berdekrit; dua menteri menunduk mendengarkan | SHIMA + MENTERI x2 | tangan Shima terangkat; menteri menunduk; kamera push-in; obor berkedip | HUKUM PALING KERAS |
| 5 | 472-543 | 15,7-18,1 | dusk | SEG01 | Close-up: tangan PANGERAN meraih koin emas di meja batu, keris tergeletak melintang, tangan menarik diri (figur di balik meja = pangeran, tunik hijau zamrud + udeng emas, sama seperti shot 12; BUKAN pencuri generik) | PANGERAN (figur di balik meja) | tangan meraih lalu menarik diri; keris melintang; kamera push-in; kilau koin | TANGAN DIPOTONG |
| 6 | 543-669 | 18,1-22,3 | dusk | SEG02 | Raja Arab membungkuk ke depan, tidak percaya, tangan terangkat ragu | RAJAARAB | kamera push-in; raja menggeleng pelan; jubah bergerak; obor berkedip | DIA TIDAK PERCAYA |
| 7 | 669-761 | 22,3-25,4 | dusk | SEG02 | Raja Arab menaruh kantong emas di persimpangan, di depan mata semua orang; rakyat menonton dari sisi (raja di x 1,2 timur, kantong penuh terlihat di barat badannya) | RAJAARAB + RAKYAT x4 | raja membungkuk menaruh kantong; rakyat menoleh; kamera glide; kilau emas | (tanpa teks besar) |
| 8 | 761-820 | 25,4-27,3 | dusk | SEG02 | Kerumunan rakyat menatap kantong dari jarak, tidak ada yang bergerak (shot pendek 1,97 detik, beat reaksi cepat) | RAKYAT x6 | kamera glide menyusuri kerumunan; kepala menoleh ke kantong; kilau emas; daun jatuh | (tanpa teks besar) |
| 9 | 820-873 | 27,3-29,1 | dusk | SEG03 | Framing sama seperti shot 1; langit bergeser, daun gugur, kantong tetap | (tanpa karakter) | langit berubah; daun gugur; kamera creep push-in; kilau emas | BERBULAN-BULAN LEWAT |
| 10 | 873-926 | 29,1-30,9 | night | SEG03 | Framing sama; hujan turun, genangan di jalan, kantong basah tetap di tempat | (tanpa karakter) | hujan jatuh; genangan berkilau; kamera creep; kilau emas redup | SETAHUN LEWAT |
| 11 | 926-1077 | 30,9-35,9 | dusk | SEG03 | Framing sama; rumput liar tumbuh di sekeliling kantong, debu menempel, tetap tak bergeser | (tanpa karakter) | rumput berayun; kamera creep; debu beterbangan; kilau emas | TIGA TAHUN LEWAT |
| 12 | 1077-1194 | 35,9-39,8 | dusk | SEG04 | Pangeran berjalan di jalan menuju persimpangan, mendekati kantong (kamera follow 0,9 m di barat pangeran, kantong tampil di samping badannya) | PANGERAN | pangeran berjalan (kanan lalu kiri bergantian); kamera mengikuti; obor; rumput | (tanpa teks besar) |
| 13 | 1194-1300 | 39,8-43,3 | dusk | SEG04 | Close-up: kaki pangeran menginjak kantong emas | PANGERAN (kaki + bawah tubuh) | kaki melangkah lalu menginjak; kantong sedikit penyok; kamera push-in; debu | ANAK KANDUNG SANG RATU |
| 14 | 1300-1346 | 43,3-44,9 | dusk | SEG04 | Kaki menyelesaikan injakan di ~0,5 detik pertama shot ini, lalu pangeran membeku, menatap kakinya di atas kantong; rakyat di sisi terperanjat | PANGERAN + RAKYAT x3 | pangeran membeku lalu menunduk; rakyat tangan ke mulut; kamera push-in | (tanpa teks besar) |
| 15 | 1346-1467 | 44,9-48,9 | night | SEG05 | Shima di takhta, dingin dan diam, mengangkat satu tangan menjatuhkan vonis | SHIMA + PENJAGA x2 | kamera push-in; tangan Shima terangkat; obor meredup; banner diam | HUKUMAN MATI |
| 16 | 1467-1533 | 48,9-51,1 | dusk | SEG06 | Para menteri berlutut memohon, tangan terangkat ke arah takhta | MENTERI x3 | menteri berlutut; tangan memohon terangkat; kamera push-in; obor berkedip | (tanpa teks besar) |
| 17 | 1533-1722 | 51,1-57,4 | dusk | SEG06 | Tangan Shima turun memberi keringanan; pangeran berlutut, kepala menunduk, kaki ke depan (shot panjang 6,3 detik: tangan Shima turun + pangeran berlutut yang menggerakkannya) | SHIMA + PANGERAN | tangan Shima turun; pangeran berlutut; kamera push-in; obor berkedip | BUKAN DIBEBASKAN / KAKI DIPOTONG |
| 18 | 1722-1830 | 57,4-61,0 | dusk | SEG07 | Kembali ke persimpangan; kantong emas; seorang pengembara lewat, melirik, terus berjalan | RAKYAT x1 (pengembara) | pengembara berjalan lalu melirik; kamera glide; kilau emas; daun jatuh | (tanpa teks besar) |
| 19 | 1830-1929 | 61,0-64,3 | dusk | SEG07 | Shima berdiri di tepi jalan, menatap ke arah penonton/kamera, tenang, selagi pertanyaan diucapkan | SHIMA | kamera push-in pelan; Shima menatap kamera; jubah bergerak; obor | BERANIKAH KAMU? |
| 20 | 1929-2100 | 64,3-70,0 | dusk | SEG07 | End card: jawaban + logo INFOIN AJA di atas persimpangan; pertanyaan komentar kecil di bawah logo | (tanpa karakter) | kamera push-in pelan; logo muncul; kilau emas; awan bergerak | LEBIH DARI 1300 TAHUN LALU / INFOIN AJA |

## Segmen VO (TERUKUR faster-whisper, whisper_mix.json, 68,56 detik)
- SEG00 (0,00-5,88): "Emas tergeletak di tengah jalan selama tiga tahun. Tidak ada satu orang pun yang berani menyentuhnya."
- SEG01 (6,60-17,78): "Ini bukan dongeng. Tahun 674, di Kerajaan Kalingga, Jawa Tengah, Ratu Shima bikin hukum paling keras se-Jawa: ketahuan mencuri, tangan dipotong."
- SEG02 (18,34-27,34): "Seorang raja Arab dengar kabar itu, dan dia tidak percaya. Jadi dia taruh sekantong emas di persimpangan jalan, persis di depan mata semua orang."
- SEG03 (27,34-35,50): "Berbulan-bulan lewat. Setahun lewat. Tiga tahun lewat. Kantong itu tetap di sana, tidak bergeser sejengkal pun."
- SEG04 (36,04-44,32): "Sampai suatu hari, yang menyentuhnya justru putra mahkota. Anak kandung sang ratu sendiri. Kakinya tidak sengaja menginjak kantong itu."
- SEG05 (44,86-48,72): "Ratu Shima tidak ragu. Anak sendiri tetap dihukum mati."
- SEG06 (49,32-57,22): "Seluruh menteri berlutut memohon. Akhirnya hukuman itu diringankan. Bukan dibebaskan, kakinya yang menyentuh emas itu dipotong."
- SEG07 (57,54-68,48): "Jadi kalau kamu lewat jalan itu hari ini, tanya dirimu sendiri: beranikah kamu menyentuh emas yang bukan milikmu? Ratu Shima sudah menjawabnya, lebih dari 1300 tahun lalu."

## Frame still mid-shot (untuk QA batch)
S1 f51, S2 f147, S3 f298, S4 f438, S5 f508, S6 f606, S7 f715, S8 f791, S9 f847,
S10 f900, S11 f1002, S12 f1136, S13 f1247, S14 f1323, S15 f1407, S16 f1500,
S17 f1628, S18 f1776, S19 f1880, S20 f2015.
Batch 1: shot 1-6 (f51, f147, f298, f438, f508, f606).
Batch 2: shot 7-12 + 15 (f715, f791, f847, f900, f1002, f1136, f1407).
Batch 3: shot 13-20 (f1247, f1323, f1407, f1500, f1628, f1776, f1880, f2015)
+ fix round 2: shot 05 f508, 07 f715, 08 f791, 12 f1136.
Fix round 3: shot 16 f1500, 17 f1628 (frame sama, tabel LOCKED).

## Kamera (tata bahasa dari Majapahit/story.ts)
- Setiap gerakan glide smootherstep simetris 18-40 frame; hold selalu creep push-in
  (tidak ada hold statis >= 4 frame); perubahan framing hanya lewat hard cut.
- Shot jalan (1, 2, 9, 10, 11, 18, 20): kamera dari selatan menghadap utara ke
  persimpangan, kantong emas di tengah frame; shot 9-11 framing SAMA PERSIS
  (satu-satunya pengulangan yang disengaja: waktu berlalu, tempat tidak berubah).
  FIX fix-round batch 1: kamera jalan dirapatkan (kamera lebih rendah, look
  lebih datar) supaya kantong duduk di ~65% tinggi frame dan jalan kosong di
  bawahnya menyusut; ditambah props foreground (batu datar, rumput kering, pot
  pecah) di tepi jalan z -8..-5. Shot 6: look digeser ke kantong + fov 50
  supaya kantong masuk frame penuh di tepi kanan.
- Shot takhta (3, 4, 15): low-hero dari selatan, menengadah ke takhta.
  FIX fix-round batch 1: penjaga di x +-0,8, z 14,3 (masuk frame penuh);
  cakram matahari takhta diperkecil (r 0,2) dan dinaikkan ke tier atas
  (y 4,35) supaya tidak bersaing dengan mahkota Shima.
- Shot 16 (menteri berlutut): kamera ditarik mundur (z 8,5) + fov 60, look
  ke (0, 1,4, 12,5); menteri berlutut DI ATAS anak tangga kedua (y 0,9,
  z 12,5, x -0,8/0/0,8), takhta menjulang di belakang, cakram matahari di
  ~6% tinggi frame. FIX fix-round 3: staging lama (x, 0, 11,5) menenggelamkan
  figur "sit" (0,09..0,76 m) ke dalam anak tangga pertama (atas y 0,6)
  sampai sebatas dagu, hanya kepala yang terlihat; kamera lama juga terlalu
  dekat sehingga menteri tepi terpotong tepi frame.
- Shot 17 (keringanan): Shima di takhta + pangeran berlutut DI ATAS anak
  tangga pertama (0,7, 0,6, 11,8), kaki ke depan; kamera ditarik mundur
  (z 7,6) + look diturunkan ke y 1,7 dan digeser ke timur (x 0,35, ke arah
  pangeran), pangeran utuh di 57-74% tinggi frame, bersih dari pita teks
  besar, Shima tetap di tengah-kanan (kepala ~36%). FIX fix-round 3:
  staging lama (0,7, 0, 11,8) menenggelamkan pangeran ke dalam anak tangga
  pertama (atas y 0,6) dan kamera lama menengadah ke takhta (look y 2,2)
  sehingga hanya kepalanya yang terlihat di sudut kiri bawah.
- Shot 5 (tangan pangeran + keris): close-up meja + tangan, kamera dekat.
  FIX fix-round 2: figur di balik meja = PANGERAN (tunik hijau zamrud +
  udeng emas + keris, sama seperti shot 12); keris dibuat ulang (bilah 1,05
  x 0,096, perak terang #E8ECF0, ujung terangkat ~0,06 dari meja).
- Shot 7: raja Arab di x 1,2 (timur), kantong penuh terlihat di barat badannya
  (pemisahan sudut min 5,0 derajat di still f715).
- Shot 8: figur tepi di x +-2,1 (masuk frame penuh); dua figur tengah belakang
  di (±1,2, z 1,9) + glow kantong diperkecil di shot ini (0,65) supaya tidak
  tercuci cahaya emas.
- Shot 12: kamera follow 0,9 m di barat pangeran (pos x -0,9, look x 0),
  kantong tampil di samping badan pangeran (pemisahan sudut min 0,9 derajat
  di still f1136, kantong utuh terlihat).
- Shot 13 (kaki menginjak): close-up rendah di permukaan jalan, kaki + kantong
  mengisi frame.
- Shot 14: kaki menyelesaikan injakan di ~0,5 detik pertama shot, lalu pangeran
  membeku menatap kakinya.
- Shot 19 (Shima menatap): medium shot, Shima ~45% tinggi frame, jalan + kantong
  di latar belakang bawah; pertanyaan "BERANIKAH KAMU?" diucapkan di shot ini.
- Shot 20 (end card): jawaban "LEBIH DARI 1300 TAHUN LALU" + logo "INFOIN AJA"
  + pertanyaan komentar kecil di bawahnya. Tumpukan teks: baris 1 84px +
  baris 2 62px + jeda 28px + komentar 34px = 232px, atas tumpukan di y1488,
  kantong di ~y1248, jadi tidak bertabrakan (jarak 240px).

## Sistem teks (sama seperti Majapahit)
- Top label: "KALINGGA • JAWA TENGAH • 674", 44px Poppins ExtraBold, putih di
  atas pill hitam transparan, atas tengah, HANYA frame 0-150 (5 detik pertama),
  lalu hilang selamanya (aturan wowo 2026-12-03 22:21).
- Big text: Anton, putih + outline hitam tebal + drop shadow, bawah tengah,
  dua baris dipisah " / " di story.ts.
- Shot 20: baris 1 "LEBIH DARI 1300 TAHUN LALU" (84px) + baris 2 "INFOIN AJA"
  (62px) + pertanyaan komentar "Beranikah kamu menyentuh emas yang bukan
  milikmu?" (Poppins ExtraBold 34px, putih + shadow) di bawahnya.
- Zona karaoke (y346-450 dari atas) HARUS kosong di semua still (subtitel karaoke
  dibakar belakangan, bukan bagian dari render ini).
