# STILLS QA FIX 1 - Surabaya 1945 (ronde perbaikan 1, 2026-12-10)
# Rendered locally with engine/render.py (Playwright + Chromium, swiftshader).
# Checklist (skill): subject near aim point, light on every figure, set light
# and shadow readable, no text over text, counters/clocks show spoken numbers.
# Caption chunks: 93 (was 94: "siapa pun" digabung jadi "siapapun"),
# 0 ending on a function word (render.py check).
# All times from timing.js (voice_end 97.14, TOTAL 100.64, unchanged).

## Diagnostic stills (film LAMA, sebelum perbaikan, stills/diag/)
# Dipakai untuk membuktikan hipotesis akar masalah dari piksel, bukan dugaan.
- 24.0s rule 4: HERO TIDAK ADA. Frame hanya jalan + stiker RULE #4.
  Hero x=1.83 sudah di dalam gedung (koridor hanya x -1.1 sampai 1.1).
- 62.8s rule 4 ulang: HERO TIDAK ADA. Jalan gelap kosong, tanpa caption.
  Hero x=2.1 di dalam gedung.
- 35.0s siren lamp: frame hampir hitam total, hanya HUD + caption
  "MERAUNG ARTINYA". Shot close-up lampu membidik dinding gelap (D1).
- 51.0s lari 2: hero ADA (x=-0.46, masih di koridor) tapi telanjang
  satu warna + topi merah (D2). Lubang gelap D5 datang setelah x>1.1.
- 83.5s jalan kantor pos 1: HERO TIDAK ADA, hanya pintu. Hero jalan
  facing -1 keluar tepi kiri (D3). Tanda "KANTOR POS" tidak terlihat.
- 94.0s jalan kantor pos 2: HERO TIDAK ADA, hanya pintu (D3).

## Ronde fix1 (stills/fix1/, 15 stills) - 6 kunci + 9 verifikasi
- 0.5s hook: PASS. Hero besar di tengah, kemeja khaki + celana gelap +
  topi merah, jalan + jendela menyala. Caption menabrak leher/torso
  (format, diterima seperti ronde 1).
- 7.0s pesan close-up: FAIL ronde 1, diperbaiki di fix1b. Kartu biru
  menutupi wajah (handPaper krem polos kena cahaya dingin biru).
- 13.5s rule 1: PASS. Hero terlihat, berpakaian, berjalan; stiker
  RULE #1 jelas. Dulu hero di sini sempat hilang di tepi.
- 24.0s rule 4: PASS. Hero TERLIHAT (dulu hilang), kemeja khaki +
  celana gelap, caption "JANGAN PERCAYA SIAPAPUN" (D9 selesai,
  tidak ada lagi token "PUN" yatim).
- 29.5s patroli: PASS. Hero (topi merah, kemeja khaki) menempel
  dinding, 2 patroli berseragam abu-abu terlihat, semua di frame.
- 35.0s siren: PASS. D1 SELESAI. Hero terlihat (kemeja khaki,
  celana gelap, topi merah), jalan + jendela menyala, lampu sirene
  merah di kanan atas. Tidak ada lagi frame hitam total.
- 40.0s lari 1: PASS. D4 SELESAI. Kamera diam, hero melintasi frame
  (x -2.4 ke 1.68), pose lari kaki terbelah, bendera + api + karung
  pasir terlihat. Scene atas gelap (langit malam alun-alun).
- 51.0s lari 2: PASS. D5 SELESAI. Shot pindah ke alun-alun, hero
  terlihat dari awal shot, berlari kiri ke kanan, bendera di belakang.
- 55.0s officer: PASS. Hero terlihat di kiri berjalan ke officer
  (pita emas, tangan melambai) di kanan. Keduanya di frame, berpakaian.
- 62.8s rule 4 ulang: PASS. Hero TERLIHAT (dulu hilang), berjalan
  di kanan frame, berpakaian. Tanpa caption di detik ini (antar baris).
- 74.0s twist: PASS ronde 1, kertas masih biru-abu (D11), diperbaiki
  di fix1b. Caption "INI TERBAKAR." tidak lagi menabrak wajah (D6).
- 83.5s jalan kantor pos 1: PASS. D3 SELESAI. Hero TERLIHAT berjalan
  ke KANAN menuju pintu, berpakaian. "KANTOR POS" terbaca penuh.
  Nit: bola lampu merah menutupi huruf O di tanda (diperbaiki fix1b).
- 94.0s jalan kantor pos 2: PASS. D3 SELESAI. Hero TERLIHAT berjalan
  ke kanan menuju pintu. Nit lampu sama seperti 83.5s.
- 96.6s korek api: PASS. Korek terbaca sebagai korek: badan baja
  abu-abu + api oranye kecil di tangan kanan terangkat (D11 korek
  selesai, bukan lagi kartu kuning).
- 99.0s end card: PASS. "KAMU ANTAR, ATAU KAMU BAKAR?" + ANTAR hijau
  / BAKAR merah + "TULIS DI KOMENTAR / IKUTI UNTUK HARI KE-2".

## Ronde fix1b (stills/fix1b/, 6 stills)
- 7.0s pesan close-up: PASS. Wajah hero JELAS (topi merah), kartu
  lipat krem kecil di dada/samping, bukan lagi kartu biru menutupi wajah.
- 9.0s pesan 2: PASS. Hero memegang kartu krem di samping, wajah jelas.
- 17.0s rule 2: PASS. Kartu krem kecil terlihat di tangan hero,
  stiker RULE #2 jelas, wajah hero bersih.
- 74.0s twist: PASS. Kertas di meja sekarang KREM dengan teks merah
  "MENYERAH SEBELUM JAM 6, ATAU KOTA INI TERBAKAR." terbaca penuh (D11
  warna kertas selesai; D7 stiker sudah pindah ke y=1500).
- 83.5s kantor pos 1: PASS. Tanda "KANTOR POS" terbaca, bola lampu
  pindah ke ujung kanan tanda, masih menyentuh ekor huruf S.
- 94.0s kantor pos 2: PASS. Sama seperti 83.5s.

## Ronde fix1c (stills/fix1c/, 3 stills)
- 56.0s officer: PASS. Hero + officer terlihat, berpakaian. Caption
  "BERSIH MELAMBAIKAN TANGAN" tanpa apostrof. (Chunk "NAK" di 55.2s
  memakai jalur strip yang sama dengan 71.9s yang terbukti bersih.)
- 71.9s kertas close-up: PASS. D8 SELESAI. Caption "MENYERAH" tanpa
  apostrof depan. Kertas krem + teks merah terbaca penuh.
- 83.5s kantor pos 1: PASS. Tanda "KANTOR POS" 100% bersih, bola lampu
  merah di kanan tanda, tidak menyentuh huruf apa pun.

## Hasil akhir QA stills fix 1
- 6 kunci: 6/6 PASS (0.5, 13.5, 29.5, 40.0, 55.0, 99.0).
- 9 verifikasi: 9/9 PASS setelah ronde fix1b + fix1c
  (7.0, 24.0, 35.0, 51.0, 62.8, 74.0, 83.5, 94.0, 96.6).
- D1 hitam 3 detik: SELESAI (shot lampu dihapus, look-up diperpanjang).
- D2 hero tanpa baju: SELESAI (kemeja/celana/sepatu di semua figur).
- D3 jalan menjauhi pintu: SELESAI (facing +1, hero di frame penuh).
- D4 lari jalan di tempat + beku 6.4-7.9: SELESAI (kamera diam, hero
  melintasi frame; breathe() di semua pose statis).
- D5 lubang gelap 51.7-53.8: SELESAI (lari 2 pindah ke alun-alun).
- D6 caption menabrak wajah: SELESAI (kamera twist ditarik mundur).
- D7 stiker menutupi kertas: SELESAI (ruleY 700 ke 1500).
- D8 apostrof: SELESAI (strip display-only di chunkCaptions).
- D9 "PUN" yatim: SELESAI ("siapapun" satu kata, timing diregenerasi).
- D10 tepi frame: SELESAI (semua jalan dibatasi koridor / frame).
- D11 "KANTOR" terpotong + korek kartu kuning + kertas biru: SELESAI
  (tanda y 4.3 ke 3.8, korek baja + api, kertas emissive krem).
- D12 durasi 100.63 detik: tidak ada aksi (wowo sudah menerima 97 detik).
- Catatan: suara dan mix tidak berubah (narration.wav sha tidak berubah,
  timing.js + lines.json berubah karena "siapapun").

## Ronde fix1d/1e/1f (ditemukan saat analisis motion check, bukan dari stills)
- Motion check 17 cut menemukan 2 shot ruang yang framingnya salah, tidak
  terlihat di QA stills karena detiknya tidak masuk daftar 6 kunci:
  - 79.05-82.49 (rule 2 ulang): hero setengah keluar tepi kanan, kepala
    tidak terlihat (frame f00791/f00792 motion). Kamera ditarik mundur
    (z 2.2 ke 2.6) dan target digeser ke hero (x 0 ke 0.2).
  - 67.03-71.76 (buka kertas): hero TIDAK TERLIHAT SAMA SEKALI selama
    4.7 detik (frame at_69.00 fix1d). Kamera ditarik mundur (z 1.9 ke
    2.5), target ke hero; lalu hero digeser x 0.6 ke 0.2 dan lean 0.4
    ke 0.25, karena lean 0.4 mengayun kepala ~0.5 m ke kanan.
- stills/fix1d/ (3 stills): 65.0 PASS (shot 63.19, hero penuh di frame,
  kertas terbaca); 69.0 FAIL (hero tidak terlihat, shot 67.03);
  80.5 PASS (shot 79.05 setelah perbaikan kamera, hero penuh di frame,
  kertas terbaca, stiker RULE #2 di bawah caption).
- stills/fix1e/ (1 still): 69.0 masih FAIL (hero hanya lengan + kaki di
  tepi kanan, kepala keluar frame; kamera saja tidak cukup).
- stills/fix1f/ (1 still): 69.0 PASS (hero x 0.2, lean 0.25: kepala
  bertopi merah, kemeja kaki, lengan menjangkau kertas, komposisi
  sesuai beat "dia buka kertas, baca dua kali").
- D10 tepi frame: SELESAI juga untuk shot ruang 67.03 dan 79.05
  (tambahan dari ronde ini).
- Total stills fix 1: 6/6 kunci + 12/12 verifikasi (9 lama + 3 baru:
  65.0, 69.0, 80.5).
