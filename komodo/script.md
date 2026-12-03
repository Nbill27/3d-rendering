# SCRIPT — Kenapa Komodo Bisa Sebesar Itu?

- Channel: INFOIN AJA
- Format: YouTube Shorts 9:16, 60 detik
- Gaya: dokumenter sinematik + motion graphics (HyperFrames, footage asli + grafis), seperti video Gunung Berapi. BUKAN kartun Remotion, BUKAN TechOver.
- VO: wowo, Google TTS (seperti video-video sebelumnya)
- Estimasi: 142 kata, ~150 kata per menit = ~57 detik

## Hook yang menang (yt_script, hookscore.py)

Peringkat hook (skor dibaca sebagai ranking saja, karena word list hookscore berbahasa Inggris):
1. "Kadal ini bisa sepanjang tiga meter, seberat 166 kilo, dan cuma ada di Indonesia." — 40 (tertinggi), formula The Statistic, spesifisitas 68.
2. "Kenapa kadal ini bisa sebesar buaya, padahal sepupunya cuma sebesar lenganmu?" — 36, formula The Question.
3. "Semua orang bilang komodo membunuh pakai bakteri. Itu salah." — 34.
4. "Tiga alasan kenapa komodo bisa sebesar ini, dan yang ketiga paling mengejutkan." — 34.
5. "Di akhir video ini kamu bakal tahu kenapa komodo tidak bisa hidup di tempat lain." — 33.

Hook pemenang: The Statistic. Alasannya: angka spesifik yang tidak diketahui penonton (3 meter, 166 kilo) langsung di kalimat pertama, dan mengonfirmasi judul.

## Judul yang diusulkan (yt_package, title.py)

Peringkat judul:
1. "Komodo 3 Meter: Kenapa Bisa Sebesar Itu?" — 100/100, 40 karakter, ada angka konkret, ada pertanyaan terbuka.
2. "Kenapa Komodo Bisa Sebesar Itu?" — 94/100, 31 karakter.
3. "Kenapa Komodo Sebesar Buaya?" — 94/100, 28 karakter.

Judul pemenang: **Komodo 3 Meter: Kenapa Bisa Sebesar Itu?**

Thumbnail (tidak boleh mengulang kata judul, maksimal 3 kata):
- Teks: KADAL 3 METER
- Visual: close-up kepala komodo memenuhi frame, siluet manusia kecil di sampingnya untuk skala, latar gelap supaya kontras di feed.

## Naskah VO (142 kata)

Open loop: "Kenapa bisa sebesar itu?" dibuka di detik 17, dijawab di payoff detik 51. Visual hook (angka besar 3 METER / 166 KILO) muncul di 2 detik pertama, sebelum kalimat hook selesai diucapkan.

| Detik | VO |
|---|---|
| 0-5 | Kadal ini bisa sepanjang tiga meter, seberat 166 kilo, dan cuma ada di Indonesia. |
| 5-9 | Ini komodo, kadal terbesar di dunia yang masih hidup. |
| 9-13 | Biawak biasa panjangnya sekitar satu meter. Komodo? Tiga kali lipat. |
| 13-17 | Beratnya setara dua orang dewasa. Larinya 20 kilometer per jam. |
| 17-19 | Kenapa bisa sebesar itu? |
| 19-23 | Karena di pulau-pulau kecil ini, tidak ada predator besar lain. |
| 23-27 | Tidak ada singa, tidak ada harimau. Komodo jadi rajanya. |
| 27-30 | Makanannya melimpah: rusa, babi hutan, bahkan kerbau. |
| 30-34 | Sekali makan, dia menelan sampai 80 persen berat badannya. |
| 34-38 | Dan dia bisa mencium bangkai dari jarak 4 kilometer. |
| 38-42 | Anak komodo hidup di pohon, supaya tidak dimakan komodo dewasa. |
| 42-47 | Dan ini yang orang salah kira: komodo tidak membunuh pakai bakteri. |
| 47-51 | Gigitannya berbisa. Bisanya bikin darah tidak membeku, tekanan darah jatuh. |
| 51-56 | Jadi jawabannya: pulau tanpa pesaing, makanan melimpah, waktu yang lama. |
| 56-58 | Raksasa yang cuma ada di Indonesia. |
| 58-60 | Kamu berani ketemu komodo? |

Catatan: timing di atas estimasi dari jumlah kata. Setelah VO direkam, ukur timing sebenarnya dengan faster-whisper sebelum membangun subtitle dan frame table. Kalau VO melebihi 60 detik, potong kalimat "Kamu berani ketemu komodo?" menjadi end card teks saja.

## Catatan produksi

- Kata "166 kilo" dan "tiga meter" adalah ukuran spesimen terbesar yang terverifikasi, bukan rata-rata. Rata-rata jantan dewasa 2,59 m dan 79-91 kg. Naskah memakai kata "bisa" supaya akurat.
- "Biawak biasa sekitar satu meter" adalah perbandingan umum, bukan angka penelitian.
- Fakta yang tidak masuk naskah (populasi, umur, penciuman) disimpan di facts.md untuk video lanjutan.
- Subtitle: karaoke gaya V1 (Poppins ExtraBold, kata satu per satu, posisi atas), seperti video Gunung Berapi v2. Periksa tabrakan dengan judul scene sebelum render penuh.
- Audio: VO + music bed + SFX (langkah berat, desis, denting saat reveal bisa), seperti pipeline audio Gunung Berapi.
