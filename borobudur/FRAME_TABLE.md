# FRAME TABLE - Borobudur (TERKUNCI)

Video: 84.00 detik = 2520 frame @ 30 fps.
VO wowo terukur faster-whisper: 82.49 dtk, 24 kHz mono, 30 segmen, 144 token
Whisper, 146 kata naskah. Kata terakhir "sana?" berakhir 82.12 dtk.
Hold CTA 1.88 dtk (preseden Orangutan 1.78, Komodo 1.66, Toba 1.90).
VO penuh dipakai, tanpa potong baris penutup.

## Batas scene (awal segmen VO terukur)

| Scene | Detik | Frame | Durasi | Isi |
|---|---|---|---|---|
| S1 | 0.00 - 10.34 | 0 - 310 | 10.34 dtk, 310 frame | Hook: candi hilang 800 tahun |
| S2 | 10.34 - 26.42 | 310 - 793 | 16.08 dtk, 483 frame | Seberapa megah + macro-loop |
| S3 | 26.42 - 50.46 | 793 - 1514 | 24.04 dtk, 721 frame | Twist: pindah, Merapi, hutan |
| S4 | 50.46 - 66.76 | 1514 - 2003 | 16.30 dtk, 489 frame | Ditemukan 1814, restorasi |
| S5 | 66.76 - 84.00 | 2003 - 2520 | 17.24 dtk, 517 frame | Payoff + CTA + loop-back |

## Beat internal (kata VO terukur, waktu global)

S1 (lokal = global):
- 0.00 "Candi terbesar di dunia ini hilang" / 2.32 "800" (count-up 0.5-2.3, thud 2.5)
- 3.66 "tertutup hutan dan abu vulkanik" (chip TERTUTUP HUTAN DAN ABU 3.66)
- 6.30 "Ini Borobudur," (nama BOROBUDUR 6.7)
- 7.88 "Candi Buddha terbesar di dunia." (judul 7.9, sub 8.6)

S2 (lokal = global - 10.34):
- 10.34 "Dibangun abad ke-9" / 14.86 "825." (fill garis waktu selesai 14.84)
- 16.72 "Isinya 2.672 panel relief" (counter 2.672 mulai 17.04, "2672" 17.10-18.96)
- 20.38 "504 arca Buddha." (sub-b 17.84)
- 22.46 "Lalu kenapa ditinggalkan?" (pertanyaan 22.44)
- 24.42 "Tapi ada yang ketinggalan." (micro-loop 1, 24.34)

S3 (lokal = global - 26.42):
- 26.42 "Sekitar abad ke-10, pusat kerajaan pindah ke Jawa Timur." (peta 0-3.96)
- 30.82 "Mpu Sindok pindah ibu kota tahun 928." (chip 928, 30.62; "928." 32.74-33.90)
- 33.90-34.72 HENING 0.82 dtk (musik turun, tanpa VO)
- 34.72 "Abu Merapi jatuh berkali-kali," (judul ABU MERAPI 34.62, rumble 34.7)
- 36.52 "tapi tidak ada letusan yang menguburnya sekaligus." (chip 36.42)
- 39.38 "Sejarawan sampai hari ini masih memperdebatkan" (stempel 40.92, "memperdebatkan" 40.94-41.76)
- 43.32 "Yang ketiga mengubah semuanya." (micro-loop 2, 43.32)
- 45.50 "Hutan tumbuh, batu tertutup tanah." (tumbuh 45.62, pohon tumbuh 44.62-48.2)
- 48.22 "Candi ini hilang dari ingatan." (teks HILANG DARI INGATAN 48.22)

S4 (lokal = global - 50.46):
- 50.46 "Delapan ratus tahun kemudian, 1814," ("1814" 52.02-53.38, boom 52.1)
- 53.38 "Raffles mengirim insinyur Cornelius."
- 56.46 "Dua ratus pekerja menebang pohon 45 hari." (pohon tumbang 56.36-57.6, "menebang" 57.62-58.28, chip 45 HARI 58.66)
- 60.16 "UNESCO memugarnya besar-besaran,"
- 62.36 "1973 sampai 1983." (restore 62.06, fill 62.26-65.26)

S5 (lokal = global - 66.76):
- 66.76 "Tahun 1991," (stempel 1991, 67.26)
- 69.18 "Borobudur resmi jadi Situs Warisan Dunia."
- 71.78-72.34 HENING 0.56 dtk (musik turun, tanpa VO)
- 72.34 "Jadi jawabannya," (ding 72.4)
- 73.74 "pusat kekuasaan pindah," (chip 1, 73.66)
- 75.32 "lalu alam menutupnya perlahan." (chip 2, 75.26)
- 77.28 "Candi yang hilang 800 tahun, sekarang berdiri lagi." (end card 77.16, pertanyaan teks 77.66, logo 79.06, CTA 80.06)
- 81.14 "Kamu sudah pernah ke sana?" (kata terakhir berakhir 82.12)
- 82.12-84.00 Loop-back: kabut pagi + 800 TAHUN (frame pertama)

## Cek durasi klip (media-start + durasi <= panjang klip)

- S1 kabut pagi 10.0 dtk: video-a 0.5+6.3=6.8 OK; video-b sunrise 8.0 dtk: 4.04 OK
- S2 teras 12.7 dtk: 6.3 OK; relief 14.0 dtk: 5.4 OK; stupa 9.0 dtk: 4.38 OK
- S3 aerial 15.6 dtk: 4.0+3.52=7.52 OK; Merapi 12.1 dtk: 4.98 OK; kabut 10.0 dtk: 2.0+3.7=5.7 OK, 2.0+7.88=9.88 OK
- S4 aerial 15.6 dtk: 4.0+3.72=7.72 OK; teras 12.7 dtk: 2.0+7.06=9.06 OK
- S5 aerial 15.6 dtk: 0+15.36=15.36 OK; kabut loop 10.0 dtk: 0.5+1.88=2.38 OK

## Koreksi kata (naskah 146, Whisper 144 token)

Naskah 146 kata (header lama 144 salah). Whisper 144 token karena:
800 -> Delapan ratus (hanya di "Delapan ratus tahun kemudian", seg 17),
200 -> Dua ratus (seg 19), arcabuda -> arca Buddha (seg 6),
1973 + -1983 -> 1973 sampai 1983 (seg 21),
berkali + -kali -> berkali-kali (seg 11), besar + -besaran -> besar-besaran (seg 20).
Artefak transkripsi (bukan kesalahan VO): Inti -> Ini, Empu -> Mpu,
Ravlas -> Raffles, membugarnya -> memugarnya, Kesembilan -> ke-9,
Kesepuluh -> ke-10, Shailendra -> Syailendra, 18014 -> 1814, 2672 -> 2.672.
Karaoke memakai kata naskah yang benar.
