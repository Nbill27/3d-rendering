# SCRIPT - Kenapa Danau Toba Bisa Jadi Danau Vulkanik Terbesar di Dunia?

- Channel: INFOIN AJA
- Format: YouTube Shorts 9:16, 60 detik
- Gaya: dokumenter sinematik + motion graphics (HyperFrames, footage asli + grafis), seperti video Gunung Berapi dan Komodo. BUKAN kartun Remotion, BUKAN TechOver.
- VO: Google TTS, voice Kira (per INFOIN_AJA_VOICE_DIRECTION.md)
- Estimasi: 141 kata, ~150 kata per menit = ~56 detik
- REVISI v2 (2026-12-03): naskah direvisi mengikuti RETENTION PLAYBOOK (research 2026-12-03, ~/workspace/research_notes/retention-animations-youtube-shorts-20261203-0841/report.md). Perubahan: pertanyaan macro-loop dipindah ke detik 5,6 (dari 17), dua micro-loop baru ("Tapi yang bikin danau ini bukan letusannya" ~17 dtk, "Tapi langkah ketigalah yang mengubah semuanya" ~27 dtk), kalimat Samosir dan bottleneck dipadatkan, "Manusia tetap bertahan" dipindah dari VO ke stempel visual, total 143 kata jadi 141 kata. Struktur 4 babak: taruhan 0-3, mekanisme 3-20, twist 20-40, payoff 40-55, loop 55-60 (frame terakhir = frame pertama).

## Hook yang menang (yt_script, hookscore.py)

Peringkat hook (skor dibaca sebagai ranking saja, karena word list hookscore berbahasa Inggris):
1. "74.000 tahun lalu, satu gunung di Sumatra meledak dan meninggalkan danau sepanjang 100 kilometer." - 42 (tertinggi), formula The Statistic (spesifisitas 84, brevity 100).
2. "Kenapa danau terbesar di Indonesia ini sebenarnya bekas ledakan gunung?" - 36, formula The Question.
3. "Semua orang kira Danau Toba itu danau biasa. Padahal ini kawah letusan terbesar dalam sejarah manusia." - 36, formula Contrarian Flip.
4. "Tiga fakta soal Danau Toba yang bikin kamu tidak akan melihat danau ini sama lagi." - 35, formula The List.
5. "Di tengah danau ini ada sebuah pulau. Pulau itu sebenarnya dasar danau yang terangkat kembali ke permukaan." - 34, formula The Reveal.

Hook pemenang: The Statistic. Alasannya: angka spesifik yang tidak diketahui penonton (74.000 tahun, 100 kilometer) langsung di kalimat pertama, dan mengonfirmasi judul.

## Judul yang diusulkan (yt_package, title.py)

Peringkat judul:
1. "Danau Toba 74.000 Tahun: Danau dari Letusan Raksasa" - 94/100, 51 karakter, ada angka konkret (74.000).
2. "Kenapa Danau Toba Jadi Danau Vulkanik Terbesar di Dunia?" - 80/100, 56 karakter, pertanyaan terbuka, tanpa angka.
3. "Danau Toba: Bekas Letusan Terbesar dalam Sejarah Manusia" - 76/100, 56 karakter, tanpa angka.

Judul pemenang: **Danau Toba 74.000 Tahun: Danau dari Letusan Raksasa**

Thumbnail (tidak boleh mengulang kata judul, maksimal 3 kata):
- Teks: LETUSAN TERBESAR
- Visual: aerial Danau Toba memenuhi frame, kawah/kaldera terlihat dari atas, asap tipis di kejauhan untuk kesan vulkanik, latar biru danau supaya kontras di feed.

## Naskah VO v2 (141 kata)

Open loop (macro-loop): "Kenapa danau ini bisa sebesar itu?" dibuka di detik 5,6, dijawab di payoff detik 48 ("Jadi jawabannya: letusan raksasa, kawah runtuh, lalu air mengisinya"). Micro-loop 1 di ~17 dtk ("Tapi yang bikin danau ini bukan letusannya"), micro-loop 2 di ~27 dtk ("Tapi langkah ketigalah yang mengubah semuanya"). Visual hook (angka besar 74.000 TAHUN LALU / 100 KM) muncul di 2 detik pertama, sebelum kalimat hook selesai diucapkan.

| Detik | VO | [ON SCREEN] |
|---|---|---|
| 0-5,6 | 74.000 tahun lalu, satu gunung di Sumatra meledak dan meninggalkan danau sepanjang 100 kilometer. | Angka besar "74.000 TAHUN LALU" count-up (SATU-SATUNYA count-up di video), lalu "100 KM" pop |
| 5,6-8 | Kenapa danau ini bisa sebesar itu? | Teks pertanyaan besar di tengah frame (macro-loop dibuka) |
| 8-11,2 | Ini Danau Toba, danau vulkanik terbesar di dunia. | Peta locator Sumatra + Danau Toba, maks 3,2 detik |
| 11,2-13,6 | Panjangnya 100 kilometer, dalamnya setengah kilometer. | Garis ukur "100 KM" x "30 KM", angka "505 M" pop (BUKAN count-up) |
| 13,6-17,2 | Letusannya 1.000 kali lebih kuat dari Gunung St. Helens. | Perbandingan "1.000X ST. HELENS" (SATU-SATUNYA perbandingan skala di video) |
| 17,2-20 | Tapi yang bikin danau ini bukan letusannya. | Kartu micro-loop 1: "BUKAN LETUSANNYA" + "LALU APA?" |
| 20-23,6 | Ini bukan danau biasa. Ini kawah gunung yang runtuh. | Footage letusan + diagram gunung berubah jadi kawah |
| 23,6-27,2 | Magma keluar sekitar 2.800 kilometer kubik, lalu atapnya ambruk. | Pop "2.800 KM KUBIK", atap magma ambruk |
| 27,2-29,6 | Tapi langkah ketigalah yang mengubah semuanya. | Kartu micro-loop 2: "LANGKAH KETIGA?" + "YANG MENGUBAH SEMUANYA" |
| 29,6-33,2 | Lubang itu lalu terisi air hujan, selama ribuan tahun. | Animasi hujan mengisi kawah, permukaan air naik |
| 33,2-38,4 | Dan di tengahnya, ada Pulau Samosir, dasar danau yang terangkat kembali ke permukaan. | Peta danau + Samosir muncul, lalu animasi dasar danau terangkat jadi pulau |
| 38,4-42 | Abu letusannya sampai ke India, langit dunia sempat menggelap. | Peta dunia, rute abu Sumatra ke India tergambar mengikuti narasi |
| 42-44,8 | Dulu orang kira ini hampir memusnahkan manusia. | Teks "HAMPIR PUNAH?" besar, lalu dicoret X merah |
| 44,8-48 | Tapi riset terbaru bilang dampaknya tidak sebesar itu. | Stempel "MANUSIA BERTAHAN" menghantam layar (kalimat "Manusia tetap bertahan" hanya di stempel, bukan di VO) |
| 48-51,6 | Jadi jawabannya: letusan raksasa, kawah runtuh, lalu air mengisinya. | Tiga chip jawaban muncul satu per satu (macro-loop TERJAWAB) |
| 51,6-54,4 | Danau terbesar yang lahir dari ledakan terbesar. | Kalimat payoff ditahan di layar, tempo melambat, jeda hening sebelum reveal |
| 54,4-56,4 | Kamu pernah ke Danau Toba? | LOOP-BACK: kembali ke aerial pembuka yang sama persis dengan frame 1 + pertanyaan CTA |

Catatan: timing di atas estimasi dari jumlah kata. Setelah VO direkam, ukur timing sebenarnya dengan faster-whisper sebelum membangun subtitle dan frame table. Kalau VO melebihi 60 detik, potong kalimat "Kamu pernah ke Danau Toba?" menjadi end card teks saja (tanpa VO).

## Catatan produksi

- Kata "sekitar" dipakai untuk angka 2.800 km kubik dan 74.000 tahun, karena sumber memakai rentang yang sedikit berbeda (UNESCO memakai sekitar 75.000 tahun; Smithsonian GVP mengutip estimasi volume 3.800 km kubik DRE, lihat facts.md).
- "Danau vulkanik terbesar di dunia" terverifikasi (Geographical 2024, UNESCO).
- "Letusannya 1.000 kali lebih kuat dari Gunung St. Helens" terverifikasi (UNESCO, halaman Geopark Toba).
- Twist bottleneck disampaikan sebagai perdebatan, bukan fakta pasti: "Dulu orang kira" lalu "riset terbaru bilang". Jangan ubah jadi klaim manusia hampir punah karena Toba.
- Istilah kunci untuk TTS: Toba, Samosir, Sumatra, kaldera, supererupsi, St. Helens, vulkanik, magma, kilometer kubik.
- Subtitle: karaoke gaya V1 (Poppins ExtraBold, kata satu per satu, posisi atas), seperti video Gunung Berapi v2 dan Komodo. Periksa tabrakan dengan judul scene sebelum render penuh.
- Audio (standar playbook baru, naik dari standar lama): musik 15-20 dB di bawah VO, SFX -20 sampai -25 dB, satu SFX per transisi (maksimal dua), hening setengah detik sebelum payoff (~47,5 dtk) dan sekali di tengah video sebelum twist (~19,5 dtk), musik turun di 20% akhir (48-60 dtk).
- Counter: HANYA "74.000 TAHUN LALU" yang count-up. Angka lain (100 KM, 505 M, 2.800 KM KUBIK, 1.000X) muncul sebagai pop, bukan count-up.
- Loop-back ending: frame terakhir (54,4-60 dtk) memakai footage aerial yang sama persis dengan frame pertama (toba_paddle_drone, media-start 2,5) supaya replay mulus. TIDAK ADA end card hitam dan TIDAK ADA fade to black (diganti playbook loop).
- TANPA progress bar. Potongan 2,4-3,6 detik per ide, jangan lebih cepat sampai penonton tidak bisa mengulang poin utama setelah sekali tonton.

## Catatan kejujuran

- Angka 2.800 km kubik adalah angka yang paling umum dikutip, tapi estimasi modern (Costa et al. 2014 via Smithsonian GVP) menyebut sekitar 3.800 km kubik abu DRE ditambah 1.500 km kubik endapan PDC. Naskah memakai kata "sekitar" supaya aman.
- Kedalaman maks. danau 505 m adalah angka yang paling umum dikutip; database ILEC mencatat 529 m. Tidak dipakai selisih ini di naskah.
- Volume air danau TIDAK dipakai di naskah karena sumber saling bertentangan (Wikipedia 244 km kubik vs ILEC 1.258 km kubik).
- "Lubang raksasa itu lalu terisi air hujan" adalah penyederhanaan: kaldera terisi air dari hujan dan air tanah selama ribuan tahun.
- Fakta yang tidak masuk naskah (status Geopark UNESCO 2020, budaya Batak, Sungai Asahan) disimpan di facts.md untuk video lanjutan.
