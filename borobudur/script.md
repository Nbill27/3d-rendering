# SCRIPT - Kenapa Candi Borobudur Ditinggalkan Ratusan Tahun?

- Channel: INFOIN AJA
- Format: YouTube Shorts 9:16, 84 detik (VO terukur 82,49 dtk)
- Gaya: dokumenter sinematik + motion graphics (HyperFrames, footage asli + grafis), seperti video Gunung Berapi dan Komodo. BUKAN kartun Remotion, BUKAN TechOver.
- VO: Google TTS, voice Kira (lihat ~/workspace/INFOIN_AJA_VOICE_DIRECTION.md)
- Terukur: 146 kata (koreksi: header lama 144 salah, hitung ulang 146), 82,49 detik (faster-whisper)
- REVISI PLAYBOOK RETENSI 2026-12-03 (perintah wowo, laporan di ~/workspace/research_notes/retention-animations-youtube-shorts-20261203-0841/report.md): struktur 4 babak TERUKUR (hook 0-9.9, mekanisme 10.34-26.42, twist 26.42-49.84, payoff 50.46-76.8, loop 82.12-84); macro-loop "Lalu kenapa ditinggalkan?" dibuka detik 22.46 dan dijawab di payoff detik 72.34; micro-loop detik ~24.4 ("Tapi ada yang ketinggalan.") dan ~43.3 ("Yang ketiga mengubah semuanya."); payoff melambat dengan hening sebelum jawaban; frame terakhir = frame pertama (loop-back). Dua baris naskah baru ditambah, dua baris dipangkas, total kata 146 (koreksi dari 144).

## Hook yang menang (yt_script, hookscore.py)

Peringkat hook (skor dibaca sebagai ranking saja, karena word list hookscore berbahasa Inggris):
1. "Candi terbesar di dunia ini hilang 800 tahun, tertutup hutan dan abu vulkanik." - 39 (tertinggi), formula The Statistic, spesifisitas 56.
2. "Di akhir video ini kamu bakal tahu siapa yang menemukan kembali candi yang hilang 800 tahun ini." - 38, formula The Open Loop.
3. "Kenapa candi sebesar Borobudur bisa hilang begitu saja selama ratusan tahun?" - 36, formula The Question.
4. "Semua orang kira Borobudur terkubur gara-gara letusan besar Merapi. Itu belum tentu benar." - 36, formula The Myth-Buster.
5. "Tiga alasan kenapa Borobudur ditinggalkan, dan yang ketiga masih diperdebatkan sampai hari ini." - 34, formula The List.

Hook pemenang: The Statistic. Alasannya: angka "800 tahun" yang tidak diketahui penonton langsung di kalimat pertama, dan mengonfirmasi judul. Hook nomor 2 (The Open Loop) disimpan sebagai cadangan.

## Judul yang diusulkan (yt_package, title.py)

Peringkat judul:
1. "Borobudur Hilang 800 Tahun: Kenapa Ditinggalkan?" - 98/100, 48 karakter, ada angka konkret (800), ada pertanyaan terbuka. Catatan tool: di feed mobile judul terpotong jadi "Borobudur Hilang 800 Tahun: Kenapa...", subjek tetap selamat.
2. "Borobudur 825-1814: Candi yang Hilang 800 Tahun" - 94/100, 47 karakter, tiga angka konkret, tanpa pertanyaan terbuka.
3. "Kenapa Borobudur Ditinggalkan Ratusan Tahun?" - 80/100, 44 karakter, ada pertanyaan terbuka, tanpa angka (kekurangan utama menurut tool).

Judul pemenang: **Borobudur Hilang 800 Tahun: Kenapa Ditinggalkan?**

Thumbnail (tidak boleh mengulang kata judul, maksimal 3 kata):
- Teks: CANDI YANG HILANG
- Visual: Borobudur setengah tertutup hutan dan kabut, satu stupa berlubang close-up di depan, latar gelap supaya kontras di feed.

## Naskah VO (146 kata)

Struktur 4 babak playbook (terukur Whisper): hook 0-9.9, mekanisme 10.34-26.42, twist 26.42-49.84, payoff 50.46-76.8, loop 82.12-84.
Macro-loop: "Lalu kenapa ditinggalkan?" (detik 22.46) dijawab di payoff (detik 72.34).
Micro-loop 1 (detik 24.42-26.42): "Tapi ada yang ketinggalan." Micro-loop 2 (detik 43.32-44.86): "Yang ketiga mengubah semuanya."
Hening 0,56 dtk sebelum payoff (71.78-72.34): tanpa VO, musik turun. Satu lagi hening 0,82 dtk sebelum twist Merapi (33.90-34.72).
Visual hook (angka besar 800 TAHUN) muncul di 2 detik pertama, sebelum kalimat hook selesai diucapkan.
Frame terakhir (82.12-84) = frame pertama: footage kabut pagi + angka 800 TAHUN, supaya replay mulus.

| Detik | Babak | VO |
|---|---|---|
| 0.00-5.82 | Hook | Candi terbesar di dunia ini hilang 800 tahun, tertutup hutan dan abu vulkanik. |
| 6.30-9.90 | Hook | Ini Borobudur, candi Buddha terbesar di dunia. |
| 10.34-15.96 | Mekanisme | Dibangun abad ke-9, masa Wangsa Syailendra, selesai sekitar tahun 825. |
| 16.72-21.92 | Mekanisme | Isinya 2.672 panel relief dan 504 arca Buddha. |
| 22.46-23.88 | Mekanisme | Lalu kenapa ditinggalkan? |
| 24.42-26.42 | Micro-loop 1 | Tapi ada yang ketinggalan. |
| 26.42-30.38 | Twist | Sekitar abad ke-10, pusat kerajaan pindah ke Jawa Timur. |
| 30.82-33.90 | Twist | Mpu Sindok pindah ibu kota tahun 928. |
| 34.72-38.88 | Twist | Abu Merapi jatuh berkali-kali, tapi tidak ada letusan yang menguburnya sekaligus. |
| 39.38-42.58 | Twist | Sejarawan sampai hari ini masih memperdebatkan alasan pastinya. |
| 43.32-44.86 | Micro-loop 2 | Yang ketiga mengubah semuanya. |
| 45.50-49.84 | Twist | Hutan tumbuh, batu tertutup tanah, candi ini hilang dari ingatan. |
| 50.46-55.98 | Payoff | Delapan ratus tahun kemudian, 1814, Raffles mengirim insinyur Cornelius. |
| 56.46-59.70 | Payoff | Dua ratus pekerja menebang pohon 45 hari. |
| 60.16-65.98 | Payoff | UNESCO memugarnya besar-besaran, 1973 sampai 1983. |
| 66.76-71.78 | Payoff | Tahun 1991, Borobudur resmi jadi Situs Warisan Dunia. |
| 71.78-72.34 | Hening | (hening 0,56 detik, musik turun, frame ditahan) |
| 72.34-76.80 | Payoff | Jadi jawabannya: pusat kekuasaan pindah, lalu alam menutupnya perlahan. |
| 77.28-82.12 | Payoff | Candi yang hilang 800 tahun, sekarang berdiri lagi. Kamu sudah pernah ke sana? |
| 82.12-84.00 | Loop | (tanpa VO, frame kembali ke kabut pagi + 800 TAHUN seperti frame pertama) |

Catatan: timing di atas TERUKUR dengan faster-whisper dari VO wowo (82,49 dtk, 30 segmen). VO penuh dipakai, video 84 detik (82,12 + 1,88 dtk hold CTA), di bawah batas 2 menit.

Perubahan naskah dari revisi playbook (2026-12-03):
- DITAMBAH: "Tapi ada yang ketinggalan." (micro-loop 1, detik 16.4-18).
- DITAMBAH: "Yang ketiga mengubah semuanya." (micro-loop 2, detik 32-33.6).
- DIPANGKAS: "Mpu Sindok pindah ibu kota tahun 928, Borobudur pelan-pelan sepi." menjadi "Mpu Sindok pindah ibu kota tahun 928." (visual peta + footage membawa nuansa sepinya).
- DIPANGKAS: "Dua ratus pekerja menebang pohon 45 hari sampai candinya kelihatan lagi." menjadi "Dua ratus pekerja menebang pohon 45 hari." (visual pohon tumbang + siluet candi muncul membawa lanjutannya).
- Total: 145 kata menjadi 144 kata, estimasi tetap ~58 detik.

## Catatan produksi

- "Selesai sekitar tahun 825" memakai kata "sekitar" karena 825 adalah perkiraan dari relief dan prasasti, bukan tanggal prasasti pembangunan.
- "800 tahun hilang" adalah pembulatan dari sekitar abad ke-10 sampai 1814, bukan angka dari satu sumber. Lihat facts.md.
- Kalimat "tidak ada letusan yang menguburnya sekaligus" adalah koreksi atas mitos populer: teori letusan kataklismik Merapi dibantah penelitian UNESCO (Bahar, Voûte, Nossin). Jangan ganti kalimat ini dengan versi "Merapi meletus besar dan mengubur Borobudur", karena itu tidak terbukti.
- Alasan pasti ditinggalkan TIDAK DIKETAHUI. Naskah tidak mengklaim satu penyebab tunggal; payoff menyebut perpindahan pusat kekuasaan sebagai fakta, dan perdebatan sejarawan disebut eksplisit di detik 39.38-42.58.
- Istilah kunci untuk pengucapan TTS: Syailendra, Mpu Sindok, Medang, Cornelius, Raffles, UNESCO, Nagarakretagama (tidak dipakai di naskah ini).
- Subtitle: karaoke gaya V1 (Poppins ExtraBold, kata satu per satu, posisi atas), seperti video Gunung Berapi v2 dan Komodo. Periksa tabrakan dengan judul scene sebelum render penuh.
- Audio: VO + music bed + SFX. Standar playbook: musik 15-20 dB di bawah VO (bed gain 0.65 di build_audio_v2.py, VO terukur 10-13 dB di atas bed), SFX -20 sampai -25 dB di bawah VO (satu SFX per transisi, maksimal dua), hening sebelum payoff (71.78-72.34) dan sekali sebelum twist (33.90-34.72), musik turun di 20% akhir (67.2-84 dtk).
- Counter hanya untuk 2 angka utama: 800 TAHUN (scene 1) dan 2.672 PANEL RELIEF (scene 2). Angka lain (825, 504, 200, 1814, 1973-1983, 1991) tampil sebagai teks statis, bukan counter.
- Peta locator Jawa hanya 2-4 detik (scene 3 beat peta, 3.6 detik).
- TIDAK ADA progress bar. TIDAK ADA fade to black di akhir (diganti loop-back ke frame pertama).
