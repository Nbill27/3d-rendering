# SKILL CHECKLIST - SINGHASARI: RUNTUH SEBELUM MONGOL TIBA?

Engine: Remotion + three.js, copy dari PROJECT_4K (cast/toon/world/lights/paint/ink/
grade/lensblur/shade/cardshade/build). Composition SinghasariShort, 1080x1920, 30 fps,
3183 frame (106.10 detik, struktur scene VO v2 terukur; frame table DIKUNCI 2026-12-03).

## VO (UPDATE 2026-12-03)
- VO v2 FINAL (Google TTS, dibuat parent atas permintaan wowo, audio/mix.wav, 106.10 s,
  40 segmen, 233 kata), diukur dengan faster-whisper (audio/cues.md,
  remotion/whisper_mix.json). Batas scene v2: S1 0-11.08, S2 11.08-29.12,
  S3 29.12-46.30, S4 46.30-64.02, S5 64.02-82.02, S6 82.02-106.10.
- VO v2 MEMPERBAIKI 2 cacat v1: kalimat pembuka "Mongol datang ke Jawa..." ada di 0.00
  (tanpa judul dibacakan) dan tahun yang diucapkan 1293 (VO34, 85.68-88.78).
  Backup v1: audio/mix_v1.wav (105.81 s, 42 segmen, 230 kata).
- Frame table DIKUNCI dari VO v2, 2026-12-03: TOTAL 3183 frame (106.10 s), 34 shot
  (shot 35 kartu hitam dihapus atas permintaan wowo). Script lock_frame_table_v2.py
  di remotion/scripts/ (geser batas frame + lane + panah peta, visual shot 1-34
  dipertahankan; spot-check stills v2: shot 5 f360, shot 13 f991, shot 32 f2829).
- Keputusan wowo: pakai durasi yang ada, komposisi final ~106 detik (3183 frame).
- ATURAN WOWO (2026-12-03, WAJIB): setiap shot menggambarkan PERSIS kata VO di detik
  itu. story.ts SHOTS mencantumkan segmen VO tiap shot; STORYBOARD.md memuat tabelnya.
- JANGAN buat VO ElevenLabs. JANGAN tunggu voice note.

## Fakta (research/FACTS.md, terverifikasi 2026-12-03)
- Utusan Meng Chi dilukai 1289; Jayakatwang serang Singhasari 1292, Kertanegara tewas;
  Mongol tiba awal 1293; Wijaya + Mongol kalahkan Jayakatwang, dieksekusi akhir Mei 1293;
  Mongol cabut 31 Mei 1293; Majapahit berdiri, Wijaya dinobatkan 10 November 1293.
- KOREKSI: naskah asli menulis 1294 - SALAH. Yang benar 1293, sudah dikoreksi di
  script.md dan teks layar "1293 / MAJAPAHIT" (tanpa em dash, per aturan wowo).

## Motion skills (urutan per video, dicentang saat dipakai)
- [x] cartoon_3d_short (diorama 3D + karakter 2D dari kode)
- [x] motion_design (glide, hard cut, pose snaps)
- [x] remotion_best_practices (router)
- [ ] ffmpeg_skill (burn karaoke, saat audio sudah ada)
- [ ] auto_editor_transcribe (ukur timing VO dari audio Google TTS nanti)

## Batch 1 - Scene 1-2 (shot 1-11)
- [x] Setup proyek + bible/storyboard/shotlist/checklist
- [x] toon.ts: topi crown/mongol/helm + outfit baru + scar Mengchi
- [x] lights.ts: fase night (bulan) + dusk (senja)
- [x] story.ts: 34 shot (frame table VO v2, DIKUNCI 2026-12-03), kamera shot 1-11 final, shot 12-34 kamera placeholder lebar
- [x] world.ts: istana + peta + dataran + obor + kuda siluet
- [x] cast.ts: staging shot 1-11 (fight shot 3 = penyerang Jawa, kingReacts shot 8)
- [x] Singhasari.tsx + Root.tsx (label JAWA TIMUR • 1293, durasi 3183)
- [x] tsc exit 0
- [x] Stills batch 1 (8): S1 f37, S2 f105, S3 f165, S5 f326, S6 f404, S7 f505, S8 f600,
  S10 f765 (S8 ditambah untuk verifikasi staging kingReacts yang baru)
- [x] Skor + perbaikan, persetujuan parent (laporan batch 1 ke parent, 2026-12-03;
  rata-rata 7.8: S1 8, S2 7, S3 7, S5 8, S6 8, S7 8, S8 8, S10 8)

## Perbaikan fix round 3-5 (batch 1, sudah diterapkan + terverifikasi di stills v1)
- Shot 2 kavaleri, round 3: pohon raksasa menutupi frame -> koridor kamera
  dibersihkan (pohon + semak di x -35..-5, z -30..-8 dipindah ke selatan).
  Round 3 pertama terlalu sempit (z -28..-16 saja); pohon di z ~-15 masih
  menutupi separuh frame, jadi koridor diperlebar (round 3b).
- Shot 2, round 4-5: kuda hitam tak terbaca + hanya kepala penunggang terlihat.
  Badan kuda #332A30 -> #4A3A3A + emissive hangat; selimut krem unlit (round 4)
  malah terbaca seperti meja putih, dikembalikan ke Lambert + emissive (round 5);
  penunggang 0.55 -> 0.65; formasi hanya 2 dari 4 yang masuk frame (frame cuma
  5.2 m lebar di jarak 10 m) -> kamera ditarik mundur z -22 -> -30 + naik y 3.4
  supaya keempat penunggang masuk frame. Hasil: formasi utuh terbaca, skor 7.
- Shot 5: foreground gelap ~30% -> kamera wide palace direndahkan + didekatkan
  (y 6 -> 4.5, z -14 -> -10), foreground gelap tinggal ~8%.
- Shot 7 + 10: spanduk raksasa blur menutupi mahkota raja -> kamera envoy/scar
  dipindah ke sisi timur Mengchi (kamera barat menatap lurus ke spanduk);
  spanduk dipindah x ±2 -> ±4 supaya raja (x 0) bersih dari spanduk. Hasil:
  shot 7 raja + utusan satu frame, mahkota terlihat; shot 10 raja terlihat
  di belakang Mengchi (komposisi dua karakter yang bercerita).

## Perbaikan fix batch 1 (wowo: "Perbaiki dulu yang cacat", 2026-12-03; skor parent v1 rata-rata 7.4)
Semua di source, diverifikasi di stills baru (stills lama di stills/batch1/before/).
Ronde 1 + ronde 2 + ronde 3 (label SINGHASARI). tsc exit 0. Timing/frame table TIDAK diubah.
- PETA (shot 1, 9, 11): pulau digambar ulang membujur TIMUR-BARAT (dulu tegak);
  Daha di BARAT Singhasari; label laut (LAUT JAWA / YUAN / SAMUDRA HINDIA) digambar
  TERANG (dulu tinta gelap di atas laut gelap, hilang di shot 11); SAMUDRA HINDIA
  naik ke cy 820 supaya tidak terpotong tepi bawah; material peta diberi emissive
  hangat (emissiveMap = tekstur yang sama) supaya terbaca di senja; kamera peta
  ditarik 5 m ke selatan (46,13,-14) look (46,0.5,0) fov 52 (ronde 1 di (46,13,-9)
  masih memotong ujung pulau + SINGHASARI + SAMUDRA); label SINGHASARI digeser ke
  x 360 + font 26 px (ronde 3) karena dolly push-in shot 11 masih memotong huruf
  terakhir. Panah digambar ulang mengikuti peta baru: Yuan dari label YUAN TURUN
  ke pantai utara pulau (arah -z), Kediri Daha -> Singhasari (arah -x), Mongol
  pulang ke utara (+z). Panah Yuan juga tumbuh di shot 9 (dulu hanya shot 1 + 11).
  Hasil: semua label utuh di ketiga shot peta, termasuk mode gelap shot 11.
- SHOT 2: badan kuda #4A3A3A -> #6E5646 + emissive #4A3428 (masih gelap di malam);
  penunggang 0.65 -> 0.8, jarak formasi 2.4 -> 2.0 (kuda paling kiri tidak terpotong);
  140 tufts rumput kering di foreground (z -22..-14, x -30..-12, di luar jalur kuda);
  tufts ronde 1 terbaca seperti DURI HITAM -> warna #9A8A4A + emissive #4A3A18,
  lebih pendek (0.5-0.9), kini terbaca rumput kering keemasan; tekstur dataran
  #4A3A2A -> #54432E.
- SHOT 3: penyerang Kediri kini PRAJURIT_KEDIRI (jaket abu-biru + selempang MERAH)
  vs penjaga PRAJURIT_JAWA (jaket cokelat + selempang EMAS, baru ditambahkan);
  kamera ditarik mundur + look digeser ke tengah gerbang (ronde 2) supaya kedua
  spanduk lolos dari pilar gerbang; spanduk dipindah ke ±4.2 (dulu ±4, spanduk kanan
  terhalang pilar kanan dari kamera diagonal).
- SHOT 4, 5, 6: pintu kuil kini tekstur kayu ukir (papan + pita besi + stud emas +
  celah cahaya hangat) bukan bidang gelap datar; batu gelap #8A7A62 -> #9A8A72;
  walkway batu 8 lempeng dari gerbang (z 10) ke selatan (z -12) mengisi foreground
  shot 4/5; spanduk disembunyikan di shot 6 (close-up raja, tidak ada ruang).
- POHON NEON: palet LEAF digelapkan + saturasi turun (#4e9a36 -> #3a6a2a dst.),
  highlight daun 0.22 -> 0.15; awan senja diredam (#fdf0d8 -> #eec9a0 dst.,
  brightness 1.1 -> 0.95); lift senja 0.08 -> 0.11; elevasi matahari senja 18 -> 22.
- SHOT 7, 8: spanduk disembunyikan (kamera envoy dari timur membuat spanduk kiri
  jadi panel raksasa di shot 7, selisih di kiri atas shot 8); pintu kayu terbaca
  di belakang raja; kamera kingReact diturunkan + fov dilebarkan (ronde 2) supaya
  kaki Mengchi punya margin dari tepi bawah.
- SHOT 10: tidak diubah (bekas luka + jahitan sudah terbaca jelas, kaki masuk frame).
- Skor builder setelah perbaikan: rata-rata 8.0 (semua shot 8/10; shot 6 dan 10
  tidak di-render ulang karena tidak berubah). Cacat sisa: lihat SCORES.md.
- Aturan baru: spanduk = dressing shot lebar (3, 4, 5) saja; di shot ketat karakter
  (6, 7, 8, 10) spanduk disembunyikan. Panah peta mengikuti pemetaan canvas->world
  yang TERBALIK (flip 180): world x = 52 - cx*12/512, world z = 16 - cy*24/1024
  (komentar lama yang memakai rumus tanpa flip itu SALAH dan pernah membuat panah
  Yuan muncul di posisi cermin).

## Perbaikan fix round 1 (sudah diterapkan, terverifikasi di stills lama)
- Peta terbalik 180 derajat -> tekstur diputar (repeat -1, offset 1); label SINGHASARI
  dipindah (round 2) supaya tidak terpotong tepi kanan; panah tersembunyi tidak lagi
  menggambar outline (visible=false saat opacity 0); panah Yuan juga tumbuh di shot 1.
- Tangga terbalik (anak tangga melayang, menutupi raja/Mengchi) -> tangga penuh
  menanjak ke teras; takhta yang terkubur di teras 2/3 dipindah ke z 14.2-15.0.
- Spanduk hitam (Lambert tak kena cahaya) -> tekstur kanvas merah + matahari emas,
  material unlit; bukit peach (Lambert kena matahari senja) -> siluet gelap unlit.
- Kuda hitam tak terlihat di dataran malam -> badan lebih terang + selimut krem besar;
  formasi kavaleri dirapatkan (jarak 2.4) + kamera ditarik mundur.
- Raja terkubur di teras (hanya kepala terlihat) -> berdiri DI ATAS teras 1 (y 1.2);
  kamera raja jadi frontal (round 2) karena kamera diagonal membuat spanduk blur
  raksasa menutupi sepertiga frame.
- Awan malam terlalu terang -> warna awan digelapkan per fase; burung diperkecil +
  dinaikkan; obor peta dipindah ke tepi utara meja.

## Batch 2 - Scene 3 (shot 12-17) - SELESAI 2026-12-03, skor builder rata-rata 7.8
- Shot 12 (peta + panah Kediri): 8. Shot 13 (kolom Jayakatwang berbaris): 7 (foreground
  dataran masih luas/kosong, sudah diperbaiki 2x). Shot 14 (pertempuran di gerbang): 8.
  Shot 15 (teks "1292 M" di atas pertempuran): 8. Shot 16 (Kertanegara gugur di teras): 8.
  Shot 17 (tahta kosong + mahkota jatuh): 8. Detail + cacat di stills/batch2/SCORES.md.
- Baru di batch 2: march13 (kolom satu file, Jayakatwang memimpin), battleGate (7
  petarung, Kediri biru/merah vs Singhasari cokelat/emas), kingFalls (roll -1.45,
  kepala ke barat), fallenTorch (api tegak, shot 16-17), fallenCrown (shot 17),
  arrowKediri dipendekkan (kepala di dot Singhasari), grassDry 90 -> 200.
- Checker proyeksi baru: scripts/proj_batch2.py (3 putaran perbaikan kamera).
- Frame table tetap PROVISIONAL (menunggu VO v2); timing tidak diubah. tsc exit 0,
  em dash 0. Stills lama v1 di stills/batch2/before/.

## Perbaikan fix batch 2 (wowo: "Perbaiki dulu yang cacat", 2026-12-03; skor parent v1 rata-rata 7.2)
Semua di source, diverifikasi di stills baru (stills lama v1 di stills/batch2/before/).
tsc exit 0 (3x). Timing/frame table TIDAK diubah. Skor builder setelah perbaikan:
rata-rata 8.0 (semua shot 8/10; shot 12 tidak di-render ulang karena tidak disentuh).
- SHOT 13 (parent 6 -> 8): kamera marchA/marchB jadi TRACKING dekat + rendah
  (mengikuti jayaMarchX, pos z -16/-14.5, look y 2.4/2.3, fov 52/50; leader 46-79%
  tinggi frame, tanah di bawah kaki 21%, di bawah batas 25%); jalan tanah
  (x -25..15, z -8..-4, #7A5A38) + 14 batu di tepinya mengisi foreground;
  grassDry 200 -> 260 (60 bilah di lajur baris) + emissive #2E2410; Jayakatwang
  mahkota emas + permata merah (dulu helm), skala 1.25, jubah olive, paling depan;
  kolom mode "run" (condong 12 deg, lutut tinggi) + baris kedua 3 prajurit (z -3.5).
  Checker proj_fix2.py memverifikasi semua titik kunci di frame.
- SHOT 14 (parent 7 -> 8): swordUp baru di toon.ts (pedang dari tangan terangkat,
  bilah diagonal ~30 deg dari vertikal) menggantikan wave di battleGate; tidak ada
  lagi pose melambai. clearPath() di world.ts memindahkan rumput dari lempeng jalan
  batu (|x| < 2.2) dan dari jalan tanah, jadi tidak ada lagi duri menembus jalan.
- SHOT 15 (parent 8 -> 8): tidak ada perubahan staging; ikut swordUp + walkway
  bersih; "1292 M" tetap terbaca penuh.
- SHOT 16 (parent 7 -> 8): fallA/fallB lebih dekat (fov 44/42), raja 26-74% lebar
  frame; DOF cInf 8 -> 3; api obor diganti lathe teardrop + api dalam kuning
  (bukan segitiga cone), mangkuk kuningan #A67C2E, tiang kayu terang #9A7A52 +
  emissive #3A2410; obor jatuh origin x 2.2 -> 1.8 (posisi grup JUGA diubah,
  tadinya position.set(2.2) menimpa origin mkTorch dan api tetap terpotong tepi kiri).
- SHOT 17 (parent 7 -> 8): mahkota jatuh dibangun ulang (cincin r 0.20 + 5 duri
  0.30 + permata 0.07, emissive #B07A18, skala 1.8, hampir tegak, posisi tengah
  anak tangga teratas, tidak menumpuk obor); throneA/throneB lebih dekat
  (fov 46/44); obor jatuh ikut perbaikan api + tiang terang.
- Aturan baru: mkTorch api = lathe teardrop + api dalam (child, ikut flicker);
  mangkuk obor kuningan; tiang obor selalu punya emissive hangat supaya tidak
  terbaca hitam di senja. Posisi grup obor jatuh harus diubah di DUA tempat
  (argumen mkTorch DAN position.set) atau perubahan tidak berpengaruh.
- Cacat sisa: lihat stills/batch2/SCORES.md (jalan tanah shot 13 sangat jenuh;
  api shot 17 menyentuh ujung duri kiri mahkota sedikit; tiang obor masuk dari
  tepi kiri di shot 16-17).

## Batch 3 (selesai v1, menunggu penilaian parent + pilihan wowo)
- Batch 3: shot 18-22 (scene 4, pesisir + kapal + takhta kosong) - v1 selesai.
  tsc exit 0. Checker scripts/proj_batch3.py lolos semua titik kunci setelah 2
  ronde perbaikan kamera (shot 18: kamera mundur ke ~50 m, look ke pusat armada;
  shot 19: kamera due west sepanjang jalur pendaratan; shot 22: grup digeser
  timur). Stills di stills/batch3/ (frame tengah: 18 f1438, 19 f1515, 20 f1620,
  21 f1740, 22 f1864). Skor builder v1 di stills/batch3/SCORES.md: rata-rata 6.8
  (18: 7, 19: 7, 20: 7, 21: 6, 22: 7).
- SHOT 18 (builder 7): kapal jung terbaca (lambung + layar + tiang + bendera),
  prajurit di dek kapal A, pantai + buih + laut terbaca. Cacat: kerucut rumput
  raksasa di tengah bawah foreground; blob hijau neon terpotong pojok kanan
  bawah; buritan kapal C terpotong tepi kanan; pasir sangat jenuh oranye.
- SHOT 19 (builder 7): 3 prajurit Mongol terbaca jelas, kapal A di belakang,
  laut + buih + senja. Cacat: kerucut rumput raksasa yang sama di tengah bawah;
  kapal terpotong kedua tepi; prajurit tidak mengarungi air (landX mulai x -40,
  pasir kering; laut di x < -52).
- SHOT 20 (builder 7): peta + panah emas Singhasari -> Daha terbaca, semua label
  legible (SAMUDRA HINDIA kini terbaca). Cacat: ~45% bawah frame laut gelap
  kosong; glow obor di pojok atas.
- SHOT 21 (builder 6, terlemah): mahkota + api obor terbaca, TAPI takhta tidak
  terbaca sebagai takhta (batu gelap menyatu dengan dinding candi di malam hari,
  tidak ada trim emas terlihat). Tiang obor terpotong tepi kiri (residual batch 2).
- SHOT 22 (builder 7): staging cocok (menunggu di halaman kosong), TAPI kaki
  prajurit merentang seperti berbaris, bukan berdiri. Penyebab: person() tidak
  mewariskan mode depan ke SideOpts, bodySide default "march". Fix satu baris:
  { mode: "stand" } di SideOpts mongolWait22. Cacat lain: spanduk kiri terpotong
  tepi; ~30% bawah tanah gelap + kerucut rumput; blob hijau lewat gerbang.
- Aturan baru (batch 3): kamera pesisir - kapal harus muat penuh di frame
  (cek buritan, bukan cuma haluan + tiang); rumput/pohon di koridor depan lensa
  pantai harus dibersihkan (coastFold saja tidak cukup, bilah di jalur pendaratan
  z -5 tepat di depan kamera land); SideOpts mode HARUS diisi eksplisit untuk
  karakter side-view (default bodySide = "march", person() tidak mewarisi mode
  depan); takhta butuh aksen emas yang terbaca di malam hari.
- Nomor shot: tugas menyebut 18-23, tapi frame table menempatkan shot 23 di
  f1928-2010 (scene 5, batch 4). Batch ini = 18-22 saja.
## Perbaikan fix batch 3 (wowo: "Perbaiki dulu yang cacat", 2026-12-03; skor parent v1 rata-rata 6.8)
Semua di source, diverifikasi di stills baru (stills lama v1 di stills/batch3/before/).
tsc exit 0. Timing/frame table TIDAK diubah. Skor builder setelah perbaikan: (diisi
setelah stills dinilai; lihat stills/batch3/SCORES.md).
- SHOT 22 (parent 7): SideOpts mongolWait22 kini { mode: "stand" } (cast.ts),
  kaki prajurit tidak lagi merentang seperti berbaris.
- SHOT 18/19 (parent 7): clearPath() di world.ts kini melipat rumput dari jalur
  pendaratan shot 19 (z -9..-1, x -36..-20, ke z -10.5) dan dari wedge foreground
  shot 18 (x -35..-17, z -34..-15, ke z -15..-10, tersebar). Pohon/semak di
  koridor kamera pesisir dilewati (inCoastClear, world.ts): kotak kamera shot 18
  (x -27..-13, z -37..-24) + jalur shot 19 (x -48..-28, z -9..-1). Stream rng
  TIDAK berubah (skip, bukan hapus; rot/h tetap ditarik sebelum kondisi).
  BUKTI DIAGNOSIS: diff still v1 vs render tanpa pohon menunjukkan blob pojok
  kanan bawah shot 18 adalah SATU pohon (tree 17, fat h 6.3, di (-20.6, -32.0),
  1.8 m dari kamera shot 18) - kotak parent semula (x -16..-6, z -28..-16) ada di
  belakang kamera dan tidak mencakup pohon ini, jadi kotak digeser ke sekitar
  kamera. Koridor rumput parent shot 18 (x -29..-18, z -34..-22) juga tidak
  mencakup bilah foreground yang terlihat (x -30..-34, z -17..-27), jadi kotak
  diperluas ke barat + utara. Checker proj_blades.py memverifikasi koridor
  shot 19 mencakup keempat bilah kerucut raksasa (termasuk G356 di (-31.8, -4.6)).
- SHOT 18 (parent 7): kapal C (-70, -16) -> (-68, -15), buritan kini masuk frame
  (checker: bow sx 0.805, mast sx 0.856; stern ~0.95, tepi kanan).
- SHOT 19 (parent 7): landX mulai -54.5 (story.ts, dulu -40), jadi di still
  f1515 prajurit di x -50, di garis air; kapal A (-56, -5) -> (-60, -5) supaya
  haluan (-52.9) tidak menabrak prajurit di x -50. Prajurit dek shot 18 tetap di
  atas dek (di -54.5 dan -57, haluan -52.9, buritan -64.9). PERHATIAN: dengan
  kamera yang ikut ke barat, tiang kapal A (y 9.6) kini terpotong tepi atas frame
  shot 19 (checker: mast top sy -0.144) - dinilai dari still, dilaporkan ke parent.
- SHOT 19 tindak lanjut opsi (a) (2026-12-03 09:44): kamera land ditarik mundur
  2 m (landA x+8 ke x+10, landB x+7.5 ke x+9.5). HASIL SEBAGIAN: tiang sy -0.144
  ke -0.057 di f1515, MASIH terpotong; prajurit di render mengecil ~25% ke ~20%
  tinggi frame (checker: 0.310 ke 0.246; checker pakai kepala y 2.2 padahal model
  orang ~1.75 m). Geometri: tiang baru masuk dengan margin di pullback ~5 m,
  tapi prajurit tinggal ~15-19%. TIDAK ADA pullback yang memenuhi tiang masuk +
  prajurit >= 30% sekaligus. Efek samping: lambung kapal A mendominasi tengah
  frame, prajurit kiri menyatu dengan lambung gelap. Skor shot 19 tetap 7.
  Aturan baru: kapal yang digeser harus dicek tiangnya juga, bukan cuma
  haluan/buritan; dan tinggi prajurit di render ~0.8x angka checker (kepala
  checker y 2.2 vs model ~1.75 m).
- SHOT 19 tindak lanjut geser kapal (2026-12-03 09:48): pullback opsi (a)
  DIKEMBALIKAN (landA x+10 ke x+8, landB x+9.5 ke x+7.5); kapal A (-60,-5) ke
  (-73,-5), delta 13, terkecil yang memenuhi tiang + layar sy >= 0.07 di
  f1470/f1515/f1559 (tiang 0.075/0.113/0.148). Prajurit di render ~25% di f1515
  (checker 0.310, ukur piksel ~24%); di f1470 hanya ~22%, tidak bisa diperbaiki
  dengan menggeser kapal. Skor shot 19 naik ke 8. EFEK SAMPING: prajurit dek
  shot 18 (deckCrew18, koordinat tetap x -54.5/-57) tidak lagi berdiri di atas
  dek kapal A (dek kini x -79..-67) - melayang di atas air di shot 18, perlu
  tindak lanjut parent (geser deckCrew18 mengikuti kapal).
- SHOT 18 tindak lanjut deck crew (2026-12-03): deckCrew18 dihitung dari SHIP_A
  (story.ts, single source of truth x -73, z -5, yaw -0.15; dipakai juga ships
  loop di world.ts) + offset lokal +5.5/+3 sepanjang lunas, dirotasi yaw kapal,
  jadi kru mengikuti kapal ke mana pun kapal digeser. Checker proj_batch3.py:
  kedua prajurit ON DECK (kaki sx 0.554/0.598, di antara haluan 0.544 dan
  buritan 0.734) + utuh di frame. Still lama di
  stills/batch3/before/shot-18-fix1.png. Skor shot 18 tetap 8. Aturan baru:
  posisi kru/karakter di atas objek yang bisa digeser HARUS dihitung relatif
  terhadap objek itu, jangan hardcode koordinat dunia.
- SHOT 21 (parent 6): takhta kini punya trim emas unlit #D9A441 (rel atas
  sandaran + tepi depan dudukan, throneGoldM) + bantal merah lebih terang
  (#8A2A2A -> #B03A30). Shot 17 dicek ulang (framing sama, takhta juga muncul
  di sana; still batch 2 tidak ditimpa, re-check di /tmp/shot-17-recheck.png).
- SHOT 20: tidak diubah (laut selatan kosong = residual yang diterima).
- Aturan baru: SideOpts mode HARUS diisi eksplisit untuk karakter side-view;
  koridor kamera pesisir harus mencakup posisi kamera ITU SENDIRI (pohon 1.8 m
  dari lensa sudah cukup mengisi pojok frame); kapal yang digeser harus dicek
  tiangnya juga, bukan cuma haluan/buritan (tiang kapal A terpotong di shot 19).
- [x] Batch 4 v1: shot 23-28 (scene 5) dirender 2026-12-03, tsc exit 0, 0 em dash.
  Skor builder v1 avg 6.7 (23: 6, 24: 8, 25: 6, 26: 6, 27: 7, 28: 7) di
  stills/batch4/SCORES.md. Checker round 4 bersih kecuali yang diketahui OK.
  Cacat utama: foreground bawah gelap/kosong 35-40% di shot 23/25/26/27;
  label YUAN tertutup kepala panah shot 28; Mongol shot 26 berdiri di atas
  walkway (terbaca panggung); layar kapal C shot 27 tidak terlihat.
  Perbaikan sudah didiagnosis di SCORES.md, menunggu keputusan parent/wowo.
- Aturan baru batch 4: (a) kamera konfrontasi harus tracking titik tengah
  kedua pihak (turnMidX), bukan satu karakter saja; (b) karakter yang berdiri
  di walkway/ubin harus dicek apakah posisinya masuk akal; (c) wajah pucat
  Mongol = desain (MONGOL_SKIN #E8C8A0 vs Jawa #8A5A3B), bukan cacat.
  (d) Kamera shot 23 berdiri barat-daya melihat timur-laut (bukan sebaliknya);
  shot 25 tanpa pejuang latar (duel + sungai + benteng saja); shot 26 kamera
  dari utara (pembalikan terbaca di framing).
- [x] Batch 4 fix round (wowo pilih "Perbaiki dulu yang cacat", 2026-12-03 10:14).
  Shot 24 TIDAK disentuh (skor 8). Semua perbaikan di source, tsc exit 0,
  0 em dash, checker proj_batch4.py diperbarui + lolos, still lama di
  stills/batch4/before/.
  - SHOT 23 (6 -> ): kamera maju 2-3 m ke utara (forestA -31,2.6,-30 ke
    -30,2.5,-28; forestB -30.5,2.5,-29 ke -29.5,2.3,-27; look 1.8 -> 1.9)
    supaya pusat bayangan bulan pohon Tarik (z -26..-24) jatuh di bawah tepi
    bawah frame (checker sy > 1.0) dan Wijaya membesar 25% -> ~34%. Rim daun
    digelapkan GLOBAL di build.ts leafTex: top gradient +0.08 -> +0.02, dab
    terang alpha 0.15 -> 0.07 (neon hijau hilang). Regresi dicek: shot 13
    re-render ke /tmp/shot-13-recheck.png, bandingkan dengan batch 2.
    Aturan baru: jangan ubah preset light malam global untuk satu shot (akan
    mengubah still batch 1-3 yang sudah disetujui) - perbaiki lewat kamera.
  - SHOT 25 (6 -> ): kamera TURUN ke y 2.4 + look naik ke 2.0 (foreground
    kosong menyusut), kamera geser BARAT ke x 14-14.5 (paralaks: benteng jauh
    masuk frame, duelir dekat hampir tidak bergerak) - menara timur benteng
    kini sx 0.134 (v1 -0.218, terpotong), Wijaya sx 0.784, Jayakatwang 0.506.
    Geser look ke timur SAJA tidak bisa: Wijaya terdorong keluar frame kanan
    (sx 1.07, sweep 2026-12-03). Air Kali Mas diterangkan (tekstur
    #2E5A7A -> #3D6E8C + stroke lebih terang/banyak, material #9AB8CC ->
    #B8D0E0 + emissive #24404F + emissiveMap) supaya terbaca sebagai sungai.
  - SHOT 26 (6 -> ): kedua Mongol pindah barat keluar walkway (86: x -1 ->
    -2.5; 87: x 0 -> -1.9, di jalan tanah, bukan ubin; -1.5 adalah tepi ubin
    persis, jadi -1.9 supaya kaki jelas di luar batu). turnMidX ikut berubah
    jadi (turnX - 2.5) / 2. Kamera 1 m lebih dekat (turnA z 6 -> 5, turnB
    7 -> 6): karakter 13% -> ~18%, walkway sepenuhnya keluar frame (kedua
    tepi ubin sx 1.078/2.069 OFF FRAME), Mongol 87 tetap in frame sx 0.759.
  - SHOT 28 (7 -> ): panah leave digeser 1.5 m ke selatan (mkArrow z 10 ->
    8.5): kepala panah kini berhenti z 12.4 (ujung 12.875), ~1.25 m dari
    tepi selatan label YUAN (z 14.13). Label YUAN posisi dunia yang benar:
    canvas (430,80) -> x 40.5..41.9, z 14.13..14.64; titik checker lama
    (46.1, 14.7) SALAH, sudah diperbaiki di proj_batch4.py.
  - SHOT 27 (7 -> ): layar kapal C tidak terlihat karena dari kamera retreat
    (arah barat) bidang layar hampir tepat edge-on (lebar proyeksi ~3%,
    ~6 px). Kapal C dirotasi yaw -0.25 -> -0.45: layar kini terbaca strip
    sx 0.913-0.963 (~54 px); di shot 18 layar tetap terbaca ~73% dan buritan
    menjauh dari tepi kanan (dicek via proj_batch3.py + re-render shot 18 ke
    /tmp). Kamera retreat 2 m lebih dekat (retreatA x+8 -> x+6, retreatB
    x+7.5 -> x+5.5): prajurit depan 30% -> ~42%, band tanah kosong menyusut.
  - Aturan baru: (a) layar kapal harus dicek lebar proyeksinya dari kamera
    shot itu sendiri, bukan cuma "layar ada di model" - layar edge-on =
    tidak terlihat; (b) posisi label di peta harus dihitung dari canvas
    (world x = 52 - cx*12/512, z = 16 - cy*24/1024), jangan tebak koordinat;
    (c) geser look saja untuk memasukkan objek jauh bisa mendorong karakter
    dekat keluar frame - pakai paralaks (geser kamera) dan cek keduanya.
  - REGRESI TARIK (ditemukan saat re-check shot 18, 2026-12-03): klaster
    Hutan Tarik batch 4 (10 pohon, z -28..-14) MERUSAK shot yang sudah
    disetujui wowo - shot 2 (dua pohon raksasa menutupi penunggang, persis
    kegagalan batch 1) dan shot 18 (pohon (-38,-20) di tengah frame +
    kanopi mengintip di kedua tepi). Penyebab: spot hand-placed BYPASS
    inCoastClear dan aturan koridor kavaleri, dan batch 4 tidak me-render
    ulang shot lama. Shot 13/19/22 dicek dan AMAN; shot 5 aman (pohon di
    belakang kamera). PERBAIKAN: semua 10 spot pindah utara ke z -12..-9
    (tepat di belakang jalur penunggang, di selatan jalan tanah): di shot 2
    jadi pohon latar (tidak pernah penghalang), di shot 18 keluar frame
    (di timur kamera pesisir), di shot 23 tetap membingkai Wijaya sebagai
    garis pohon (5 di frame, zona gerbang sx 0.42-0.62 kosong) - semua
    diverifikasi proyeksi sebelum dipindah. Hanya koordinat berubah, urutan
    rng (jenis/tinggi/rotasi per indeks) utuh. CATATAN PENTING: pohon Tarik
    kini menjadi GARIS POHON di latar belakang shot 2 (bukan lagi bukit ungu
    bersih seperti versi yang disetujui wowo di 8); penunggang tetap terbaca
    penuh dan komposisi koheren, tapi ini perubahan dari gambar yang
    disetujui. Tradeoff tidak bisa dihindari: pohon yang membingkai Wijaya
    di shot 23 selalu berada di koridor kamera shot 2. Parent harus
    menunjukkan /tmp/shot-2-fixed.png ke wowo dan minta keputusan: terima
    garis pohon di latar shot 2, atau hapus klaster Tarik (shot 23
    kehilangan pembingkaian hutan). Shot 18 pulih sempurna (identik dengan
    yang disetujui, /tmp/shot-18-fixed.png). Aturan baru: SETIAP
    penempatan objek hand-placed HARUS dicek terhadap SEMUA shot yang
    kameranya melihat area itu (bukan cuma shot yang dituju), dan setiap
    batch WAJIB me-render ulang satu still per batch lama yang berbagi area
    (shot 2/13/18/19/22 untuk area selatan/pesisir).
- [x] Batch 5: shot 29-35 (scene 6, Majapahit + 1293 + INFOIN AJA) - SELESAI
  2026-12-03, fix round selesai, skor builder (setelah fix) rata-rata 7.4
  (29: 7, 30: 8, 31: 8, 32: 7, 33: 7, 34: 7, 35: 8), detail di
  stills/batch5/SCORES.md. Menunggu penilaian + presentasi parent ke wowo.
  - DEVIASI ENVIRONMENT_BIBLE (dicatat, disengaja): lokasi situs yang tertulis
    di ENVIRONMENT_BIBLE (x -40..-10, z -30..-15) TIDAK BISA dipakai - persis
    di koridor kamera shot 2 (kavaleri, kamera z -30 melihat utara) dan shot 23,
    akan merusak shot yang sudah disetujui seperti klaster Tarik. Situs
    dipindah ke TENGGARA x 34..58, z -46..-12 (timur Kali Mas x 26..34,
    selatan meja peta x 39..53, z -9..17), menghadap selatan: gapura candi
    bentar z -30, teras naik ke utara z -16, candi di atasnya. Checker
    proj_batch5.py membuktikan situs OFF FRAME di 11 kamera yang sudah
    disetujui (shot 1, 2, 13, 18, 19, 22, 23, 24, 25, 26, 27) + re-render
    regresi shot 1/2/13/26 ke /tmp.
  - Isi situs (world.ts, semua dari kode): plaza x 35..58, z -46..-12; candi
    bata merah 3 teras (T1 x 41..51 z -23..-15 y 0..1.2; T2 x 43..49 z -22..-16
    y 1.2..2.4; T3 x 44.5..47.5 z -21..-17 y 2.4..3.6) + trim emas di tiap tepi
    selatan; candi di atas (y 3.6..7.6) + pintu kayu; gapura candi bentar
    z -30 (dua belahan, TANPA lintel, celah 3 m x 44.5..47.5); candi samping
    x 36..40 / 52..56; spanduk matahari merah di gapura; 6 obor; reruntuhan
    abu-abu (shot 29 saja); 4 kios pasar (shot 33 saja); 2 batu plaza rendah
    (fix round). Plaza ditambahkan ke inCoastClear + clearPath (pohon/semak
    tidak tumbuh di plaza; draw rng tetap jalan dulu jadi posisi pohon lain
    tidak berubah).
  - Karakter (cast.ts): WIJAYA_KING (WIJAYA + crown, tanpa ubah toon.ts);
    coronation30: Wijaya + 2 kneeler PRAJURIT_JAWA (mode sit, headTilt 4);
    market33: Wijaya + 2 guard + 5 warga pasar (WARGA_1, WARGA_2, IBU,
    PEKERJA, WARGA_2 aisle). Shot 31/32/34 tanpa karakter. Shot 35 kartu hitam
    DIHAPUS (wowo, 2026-12-03); video berakhir di shot 34 yang menampilkan
    COMMENT_Q di atas candi (Singhasari.tsx, ShotText).
  - ATURAN BARU (pelajaran fix round batch 5): (a) karakter JANGAN berdiri
    di atas teras yang TERTUTUP teras lain di depannya dari arah kamera -
    Wijaya di teras 1 (y 1.2, z -21) di dalam footprint teras 2 (z -22..-16)
    tersembunyi seluruh badan di balik dinding depan teras 2 (y s.d. 2.4),
    hanya kepala + mahkota terlihat; pindahkan ke teras yang lebih tinggi
    (teras 2, y 2.4, z -21.5) atau ke tepi selatan teras yang ditempati;
    (b) gerbang/gapura JANGAN lebih tinggi dari bangunan utama di frame -
    gapura 6 m mendominasi shot lebar (31% tinggi frame) sementara candi
    terbaca kecil/gelap; turunkan ke 4.5 m (candi 7.6 m kini lebih tinggi di
    frame) + terangkan bata (#A85A3A -> #C06A44, gelap #8A4A30 -> #A85A3A);
    (c) reruntuhan JANGAN simetris - dua pilar + kolom lurus membentuk
    persegi seperti gerbang kedua; buat asimetris (tinggi/posisi beda) +
    kolom diagonal (rotY 0.3, boxGeo tidak punya rotasi - pakai THREE.Mesh
    BoxGeometry + rotation.y); (d) batu plaza rendah (0.5-0.6 m) di foreground
    mengisi paving kosong di shot lebar, tapi HARUS dicek terhadap kios
    (counter 2.0 m lebar), warga, dan reruntuhan - jangan taruh di tengah
    aisle (x 44..48) karena bertabrakan dengan kolom reruntuhan/kios.
  - FIX ROUND v1 (2026-12-03, skor v1: 29: 5, 30: 4, 31: 8, 32: 5, 33: 6,
    34: 7, 35: 8): (1) gapura 6 m -> 4.5 m, lebar 2.5 m -> 2 m, spanduk ke
    x 43.5/48.5; (2) bata diterangkan; (3) reruntuhan asimetris + kolom
    diagonal; (4) Wijaya + guard pindah ke teras 2 (46/44.5/47.5, 2.4, -21.5);
    (5) kamera coronation mundur 2 m + naik 0.4 m (coronaA (46,3.6,-35),
    coronaB (46,3.4,-34), look (46,3.2,-20)); (6) 2 batu plaza rendah.
    Checker proj_batch5.py lolos semua: shot 30 Wijaya sy 0.350..0.583 (23%),
    kneeler sx 0.265/0.735; shot 29 puncak candi sy 0.331 di atas puncak
    gapura sy 0.450; shot 33 Wijaya + guard terlihat (sy 0.443..0.518);
    REGRESI CLEAN 11/11. tsc exit 0, em dash 0. Stills v1 disimpan di
    stills/batch5/before/.
- [ ] Audio mix + karaoke ASS (setelah VO v2 diterima + diukur)
- [ ] Audio mix + karaoke ASS (setelah VO v2 diterima + diukur)
- [ ] Render GitHub Actions 15 job + burn karaoke + verifikasi frame
