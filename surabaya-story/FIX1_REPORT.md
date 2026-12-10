# FIX 1 REPORT - Surabaya 1945 (story_video_studio test, Day 1)
# 2026-12-10, koordinator ronde perbaikan

Verifikasi final v1: 73/100 FAIL (bar 75), rater kit 93/120 ASS.
Wowo menemukan sendiri 2 cacat: hero tidak pakai baju, jalan di tempat
dan mundur. Fix 1 memperbaiki semua cacat kritis + minor D1-D11.
D12 (durasi 100.63 detik) tidak ada aksi, wowo sudah menerima 97 detik.

## Yang diubah
- engine/stage.js: Stickman kini punya kemeja, celana, sepatu (opsi
  shirt/pants/shoes; pose() menggambar torso+lengan warna kemeja,
  kaki warna celana, elips sepatu di kaki). chunkCaptions men-strip
  apostrof di kata tampil (display-only, timing dan sfx tidak berubah).
- part1/film.html: shot lampu sirene hitam dihapus, look-up diperpanjang
  32.46-36.95 lalu hard cut; semua jalan di jalan dibatasi koridor
  x dalam [-0.7, 0.9] (akar hilang di dalam gedung); dua shot lari
  kamera diam, hero melintasi frame; breathe() di pose statis; dua shot
  kantor pos facing +1 ke kanan menuju pintu; kamera twist, ruang,
  dan kantor pos ditarik mundur; stiker rule 2 ke y=1500; tanda
  "KANTOR POS" y 3.8, bola lampu ke x=1.65; korek baja + api oranye;
  kertas emissive krem; kartu lipat turun ke dada.
- build_timing.py + part1/timing.js + part1/lines.json: "siapa pun"
  digabung "siapapun", timing diregenerasi, 93 chunk, 0 berakhir kata
  fungsi. narration.wav sha TIDAK berubah, jadi tidak di-push ulang.
- Room shots 67.03 dan 79.05 (ditemukan dari motion check): hero
  tidak terlihat / kepala terpotong; kamera ditarik, hero digeser,
  lean dikurangi. Keduanya PASS di stills fix1d/fix1f.

## QA
- Stills: 6/6 kunci PASS + 12/12 verifikasi PASS
  (stills/QA_STILLS_FIX1.md). Hero berpakaian di semua still, hero di
  dalam frame dan bergerak ke arah yang benar di shot kantor pos dan
  shot lari, tidak ada frame hitam total.
- Motion: 19/19 cut BERSIH (motion/MOTION_QA_FIX1.md), 2 detik per cut
  @10fps, tidak ada pop. Dua cut ruang yang framingnya diubah di-render
  ulang dan dicek lagi (cut 31, 32).
- Suara dan mix tidak berubah (VO wowo utuh, narration.wav sama).

## Push
PUSH_LIST_FIX1.json: 10 file (5 kode/timing + 4 dokumen + workflow).
Workflow di-push TERAKHIR; comment-only edit di header workflow
memicu re-run (tidak ada tombol Run untuk workflow di branch non-default).
Run yang diharapkan: Render Surabaya 1945 (3 parallel), 3019 frame,
artifacts FINAL_SURABAYA + SURABAYA_MASTER + SURABAYA_SHEET.
JANGAN upload ke mana pun (test-only).
