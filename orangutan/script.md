# SCRIPT - Orangutan 97% Manusia: Kenapa Cuma Ada di Dua Pulau?

- Channel: INFOIN AJA
- Format: YouTube Shorts 9:16, 68,5 detik (2055 frame @ 30 fps)
- Gaya: dokumenter sinematik + motion graphics (HyperFrames, footage asli + grafis), seperti video Gunung Berapi dan Komodo. BUKAN kartun Remotion, BUKAN TechOver.
- VO: wowo, Google TTS voice Kira, TERUKUR faster-whisper 67,11 dtk (remotion/whisper_mix.json), 19 segmen, kata terakhir berakhir 66,72 dtk; video 68,5 dtk = 2055 frame (hold CTA 1,78 dtk)
- Estimasi awal: 148 kata, ~150 kata per menit = ~59 detik (estimasi awal; naskah akhir terhitung 147 kata, VO terukur 67,11 dtk)

## Hook yang menang (yt_script, hookscore.py)

Peringkat hook (skor dibaca sebagai ranking saja, karena word list hookscore berbahasa Inggris):
1. "Kera ini 97 persen sama dengan manusia, dan cuma hidup di dua pulau di dunia." - 39 (tertinggi, seri), formula The Statistic, spesifisitas 56.
2. "Ini kera paling arboreal di dunia. 90 persen hidupnya di atas pohon." - 39 (seri), formula The Superlative, spesifisitas 56.
3. "Kenapa orangutan cuma ada di dua pulau, padahal hutan tropis ada di mana-mana?" - 36, formula The Question.
4. "Tiga alasan kenapa orangutan cuma ada di dua pulau, dan yang ketiga bikin populasinya susah pulih." - 34.
5. "Semua orang bilang orangutan itu monyet. Itu salah." - 33.

Hook pemenang: The Statistic. Alasannya: angka spesifik yang tidak diketahui penonton (97 persen) langsung di kalimat pertama, dipasangkan dengan klaim eksklusivitas ("cuma hidup di dua pulau"), dan mengonfirmasi judul. Hook peringkat 2 (The Superlative) disimpan sebagai re-hook di tengah naskah (beat 6).

## Judul yang diusulkan (yt_package, title.py)

Peringkat judul:
1. "Orangutan 97% Manusia: Kenapa Cuma Ada di Dua Pulau?" - 98/100 (skor tool untuk varian lama "Kenapa Cuma Ada di Indonesia?"; judul baru mengganti frasa terakhir agar akurat, karena orangutan Kalimantan juga hidup di Malaysia), 52 karakter, ada angka konkret, ada pertanyaan terbuka. Catatan tool: di feed mobile judul terpotong jadi "Orangutan 97% Manusia: Kenapa Cuma Ada..." tapi subjeknya tetap selamat.
2. "Kenapa Orangutan Hanya Ada di Dua Pulau?" - 94/100, 40 karakter, pertanyaan terbuka, tanpa angka.
3. "Orangutan: 97% Sama Seperti Kita, Cuma di Dua Pulau" - 94/100, 51 karakter, ada angka konkret, tanpa pertanyaan terbuka.

Judul pemenang: **Orangutan 97% Manusia: Kenapa Cuma Ada di Dua Pulau?**

Thumbnail (tidak boleh mengulang kata judul, maksimal 3 kata):
- Teks: ORANG HUTAN
- Visual: close-up wajah orangutan memenuhi frame, mata menatap kamera, latar hutan gelap supaya kontras di feed.

## Struktur 4 babak + loop (playbook retensi, wowo 2026-12-03)

- Babak 1 TARUHAN 0-3 dtk: frame pertama = wajah orangutan close-up + counter "97%" (klaim paling mengejutkan, 3-5 kata di layar). Tanpa logo, tanpa sapaan, tanpa fade-in.
- Babak 2 MEKANISME 3-20 dtk: siapa dia (orang hutan), peta locator Sumatra dan Borneo 9-13 dtk (maksimal 4 dtk, lalu keluar), tiga spesies, lalu micro-loop 1 di 16-18 dtk ("Kenapa cuma di sini?").
- Babak 3 TWIST 20-40 dtk: hidup 90% di atas pohon, diagram kanopi, tukang kebun hutan, lalu micro-loop 2 di 35,26 dtk ("Tapi ada yang bikin orangutan susah pulih.") dengan jeda hening 0,5 dtk sebelumnya (34,76-35,26 dtk). Interval lahir 7-8 tahun + stempel TERLAMA adalah detail kontraintuitif yang jadi re-hook tengah video.
- Babak 4 PAYOFF 40-55 dtk: ancaman (tebang, bakar, kebun) lalu JAWABAN macro-loop di 52,86-58,00 dtk ("mereka berevolusi di hutan yang cuma ada di dua pulau ini"), ditahan besar di layar, payoff MELAMBAT, satu beat hening sebelum reveal, musik turun di 20% akhir (54,8-68,5 dtk).
- LOOP 65,62-68,50 dtk: end card kembali ke wajah close-up yang SAMA dengan frame pertama (klip dan crop yang sama dengan scene 1) + pertanyaan CTA di atasnya, supaya replay mulus. Frame terakhir cocok dengan frame pertama.
- Satu perbandingan skala per video: DNA 97% (manusia vs orangutan). Counter hanya untuk 2 angka utama: 97% dan 90%. Peta locator 2-4 dtk saja. Tanpa progress bar. Hard cut/punch-in, tanpa transisi acak. Perubahan visual tiap ide baru (2-4 dtk di bagian energik, 4-6 dtk di penjelasan), tapi jangan overcut sampai penonton tidak bisa mengulang poin utama setelah sekali tonton.
- Pertanyaan pembuka ("Kenapa cuma di sini?") DIJAWAB di payoff (52,86-58,00 dtk), tidak dibiarkan menggantung.

## Naskah VO (147 kata; timing TERUKUR dari faster-whisper, remotion/whisper_mix.json)

Baris terakhir naskah mengikuti VO yang terucap, per keputusan wowo 2026-12-04 21:45 (chat stikman): "Kamu mau jadi orang utan?" (65,62-66,72 dtk) adalah modifikasi wowo sendiri, sudah benar, dipakai sebagai penutup. End card CTA: "KAMU MAU JADI ORANGUTAN?".

Open loop: "Kenapa cuma di sini?" dibuka di detik 18,90, dijawab di payoff detik 52,86. Visual hook (angka besar 97%) muncul di 2 detik pertama, sebelum kalimat hook selesai diucapkan.

| Detik (terukur) | VO | [ON SCREEN] |
|---|---|---|
| 0,00-6,04 | Kera ini 97 persen sama dengan manusia, dan cuma hidup di dua pulau di dunia. | Angka besar "97%" count-up; teks "ORANG HUTAN" |
| 6,54-10,22 | Ini orangutan. Namanya saja berarti orang hutan. | Close-up wajah orangutan; teks "ORANG = MANUSIA, HUTAN = HUTAN" |
| 10,80-14,32 | Di seluruh dunia, orangutan liar cuma ada di Sumatra dan Borneo. | Peta Sumatra dan Borneo menyala |
| 14,74-18,26 | Tiga spesies: Kalimantan, Sumatra, dan Tapanuli. | Tiga chip spesies muncul satu per satu |
| 18,90-19,70 | Kenapa cuma di sini? | Teks besar "KENAPA CUMA DI SINI?" [MICRO-LOOP 1, ~19 dtk: pertanyaan pembuka macro-loop, dijawab di payoff 52,86-58,00 dtk] |
| 20,20-25,68 | Karena orangutan kera paling arboreal di dunia. Sembilan puluh persen hidupnya di atas pohon. | Footage orangutan berayun di kanopi; angka "90%" membesar |
| 25,68-29,74 | Hutan hujan tropis jadi rumah, dapur, dan jalan tolnya. | Diagram kanopi: rumah, buah, jalur ayun |
| 30,28-34,82 | Mereka tukang kebun hutan. Makan buah, buang biji, hutan tumbuh lagi. | Animasi biji jatuh lalu tumbuh jadi pohon |
| 35,26-37,94 | Tapi ada yang bikin orangutan susah pulih. | Transisi gelap; teks "TAPI..." [MICRO-LOOP 2, ~35 dtk: jeda hening 0,5 dtk (34,76-35,26) + musik turun sebelum kata "Tapi"] |
| 38,38-41,50 | Betina melahirkan cuma sekali tiap tujuh sampai delapan tahun. | Ibu dan anak di pohon; timeline "7-8 TAHUN" |
| 42,06-44,70 | Itu interval melahirkan terlama di antara mamalia. | Stempel "TERLAMA DI ANTARA MAMALIA" |
| 45,24-47,86 | Sekali hutan hilang, populasinya susah kembali. | Pohon tumbang, angka populasi memudar |
| 48,40-52,86 | Hutan ditebang, dibakar, jadi kebun. Ketiga spesies sekarang kritis. | Montage cepat: tebang, api, kebun; label "KRITIS" x3 |
| 52,86-58,00 | Jadi jawabannya: mereka berevolusi di hutan yang cuma ada di dua pulau ini. | Tiga chip jawaban muncul satu per satu: "HANYA DI DUA PULAU" / "HIDUP DI POHON" / "TUMBUH SANGAT LAMBAT" [PAYOFF: jeda hening 0,5 dtk (52,36-52,86) + musik turun sebelum "Jadi jawabannya"; jawaban DITAHAN besar di layar, payoff melambat] |
| 58,38-65,02 | Dan hidup mereka sepenuhnya bergantung pada pohon. Orang hutan, kalau hutannya hilang, orangnya ikut hilang. | Orangutan menatap kamera; hutan di belakang memudar [PAYOFF MELAMBAT: beat hening, gerakan minimal, musik sudah turun] |
| 65,62-66,72 | Kamu mau jadi orang utan? | End card LOOP-BACK: wajah close-up yang SAMA dengan frame pertama (klip dan crop yang sama dengan scene 1) + logo INFOIN AJA + pertanyaan "KAMU MAU JADI ORANGUTAN?" + CTA komentar. Frame terakhir cocok dengan frame pertama supaya replay mulus. |

Catatan: timing di atas TERUKUR dari VO wowo dengan faster-whisper (remotion/whisper_mix.json), bukan estimasi. Video 68,5 dtk = 2055 frame; kata terakhir berakhir 66,72 dtk, hold CTA 1,78 dtk.

## Catatan produksi

- Kata "97 persen" adalah pembulatan umum; angka presisi dari sekuensing genom adalah 96,4 persen (SOS). Naskah memakai 97 persen karena itu angka yang dipakai IFAW dan sumber populer.
- Naskah sengaja memakai "dua pulau: Sumatra dan Borneo", bukan "hanya di Indonesia", karena orangutan Kalimantan juga hidup di Sabah dan Sarawak, Malaysia. Lihat facts.md bagian nuansa.
- "90 persen hidupnya di atas pohon": sumber (Britannica) menyebut lebih dari 90 persen jam bangun di pohon.
- "Tiga spesies: Kalimantan, Sumatra, dan Tapanuli" memakai nama umum Indonesia untuk Pongo pygmaeus, Pongo abelii, dan Pongo tapanuliensis.
- "Interval melahirkan terlama di antara mamalia": Britannica menyebut "the longest breeding interval of any mammal".
- Fakta yang tidak masuk naskah (populasi per spesies, umur, sarang tiap malam) disimpan di facts.md untuk video lanjutan.
- Subtitle: karaoke gaya V1 (Poppins ExtraBold, kata satu per satu, posisi atas), seperti video Gunung Berapi v2 dan Komodo. Periksa tabrakan dengan judul scene sebelum render penuh.
- Audio: VO + music bed + SFX (suara hutan, ayunan dahan, denting saat stempel "TERLAMA", whoosh tiap transisi scene), seperti pipeline audio Gunung Berapi. Target playbook retensi: musik 15-20 dB di bawah VO (naik dari standar lama 10-13 dB), SFX -20 sampai -25 dB, satu SFX per transisi (maksimal dua), hening 0,5 detik sebelum payoff (52,36-52,86 dtk) dan sekali di tengah video (sebelum "Tapi..." 34,76-35,26 dtk), musik turun di 20% akhir (54,8-68,5 dtk).

## Istilah kunci untuk pengucapan TTS

Orangutan, arboreal, Pongo pygmaeus, Pongo abelii, Pongo tapanuliensis, Kalimantan, Tapanuli, kanopi, mamalia.
