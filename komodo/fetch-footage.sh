#!/usr/bin/env bash
# fetch-footage.sh — Unduh 8 klip footage Komodo dari CDN Pexels + gabung
# klip ke-9 (komodo_vertical_lush.mp4) dari 2 part yang di-push ke repo.
#
# Dijalankan oleh workflow GitHub Actions SEBELUM render (tiap chunk job
# berjalan di runner baru, jadi tiap job menjalankan script ini).
# Semua file diverifikasi sha256 — script gagal keras kalau ada yang tidak cocok.
#
# Cara pakai:  bash komodo/fetch-footage.sh   (dari root repo)
#              atau: cd komodo && bash fetch-footage.sh
set -euo pipefail

# Pindah ke folder komodo/ (folder tempat script ini berada).
cd "$(dirname "$0")"

DEST="hyperframes/assets/footage"
mkdir -p "$DEST"

UA="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36"

# Unduh satu file + verifikasi sha256. Gagal keras kalau HTTP error atau hash beda.
fetch_one() {
  local name="$1" url="$2" sha="$3"
  local out="$DEST/$name"
  if [ -f "$out" ]; then
    echo "== $name sudah ada, verifikasi sha256..."
  else
    echo "== unduh $name"
    echo "   $url"
    curl -fL --retry 3 --retry-delay 5 -A "$UA" -o "$out" "$url"
  fi
  echo "$sha  $out" | sha256sum -c -
  ls -lh "$out"
}

# 8 klip Pexels — URL direct videos.pexels.com, sudah diverifikasi 2026-12-03:
# HEAD 200 + Content-Length sama PERSIS (byte-exact) dengan file lokal.
fetch_one "babi_hutan.mp4" \
  "https://videos.pexels.com/video-files/5608099/5608099-hd_1920_1080_24fps.mp4" \
  "c13f571173ff67dc1ce12c1af5854d5deb7fcdb0b634a9918e60670c81adf43f"

fetch_one "kerbau_4k.mp4" \
  "https://videos.pexels.com/video-files/11372405/11372405-hd_1920_1080_25fps.mp4" \
  "ba76f4c94061f2dad87b528b542827ac093388e259b5625431101496db038938"

fetch_one "komodo_closeup_forest.mp4" \
  "https://videos.pexels.com/video-files/18705452/18705452-hd_1920_1080_30fps.mp4" \
  "2fcd6a6824653216a4bb4bcd939f1c70cd7f07ceca20421df2703dd958cb772f"

fetch_one "komodo_closeup_sand.mp4" \
  "https://videos.pexels.com/video-files/12715039/12715039-uhd_4096_2160_50fps.mp4" \
  "47f513f51cee47a126984665fdbefe5834a98e573b3a3061b9d8f4b9fe2755d2"

fetch_one "komodo_habitat_a.mp4" \
  "https://videos.pexels.com/video-files/7715015/7715015-hd_1920_1080_25fps.mp4" \
  "200c1bb28bc9f6424188cbc44cc5444093b05680fcd69a3bd612165f2dc61cbf"

fetch_one "komodo_lizard_tree_b.mp4" \
  "https://videos.pexels.com/video-files/7715028/7715028-hd_1920_1080_25fps.mp4" \
  "db2a38a4d2e9e0ecf66d0e007a63175e536d24b156742e1b3ef96050dc80cc9e"

fetch_one "pulau_sunset_drone.mp4" \
  "https://videos.pexels.com/video-files/14569703/14569703-hd_1920_1080_25fps.mp4" \
  "71eed90bf15bb1e2beae6f91261891283294c9fa3041055880c562e824f54a62"

fetch_one "rusa_timor_herd.mp4" \
  "https://videos.pexels.com/video-files/7723416/7723416-hd_1920_1080_25fps.mp4" \
  "03277bf8d416a6665120545ec18ba0c4ec9a6c57f3e8b7f4b6f806c963fc6b6f"

# Klip ke-9: komodo_vertical_lush.mp4 (Pexels 37685038, Anselma I).
# Direct URL-nya TIDAK berhasil di-resolve (semua pola nama file 404; halaman
# Pexels diblokir Cloudflare untuk curl dan tidak menampilkan link file).
# Solusi: file lokal di-split jadi 2 part (<25 MB, batas upload website GitHub)
# dan di-push ke repo; di sini digabung kembali + verifikasi sha256.
echo "== gabung komodo_vertical_lush.mp4 dari 2 part repo"
cat "footage/komodo_vertical_lush.mp4.partaa" "footage/komodo_vertical_lush.mp4.partab" > "$DEST/komodo_vertical_lush.mp4"
echo "7f54e431fcfd15518ff52538ec89e862cbb0f1f8a7b128d986bd1af65c180bee  $DEST/komodo_vertical_lush.mp4" | sha256sum -c -
ls -lh "$DEST/komodo_vertical_lush.mp4"

echo
echo "SEMUA 9 KLIP SIAP:"
ls -lh "$DEST/"
echo "Total: $(du -sh "$DEST" | cut -f1)"
