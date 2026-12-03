#!/usr/bin/env bash
# fetch-footage.sh - Unduh 7 klip footage Toba dari CDN Pexels (REBUILD v2:
# v1 4 klip + 3 klip baru: toba_village_lake, erupt_active, crater_smoke).
#
# Dijalankan oleh workflow GitHub Actions SEBELUM render (tiap chunk job
# berjalan di runner baru, jadi tiap job menjalankan script ini).
# Semua file diverifikasi sha256 - script gagal keras kalau ada yang tidak cocok.
#
# Cara pakai:  bash toba/fetch-footage.sh   (dari root repo)
#              atau: cd toba && bash fetch-footage.sh
set -euo pipefail

# Pindah ke folder toba/ (folder tempat script ini berada).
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

# 7 klip Pexels - URL direct videos.pexels.com, sudah diverifikasi 2026-12-03:
# HEAD 200 + Content-Length sama PERSIS (byte-exact) dengan file lokal +
# sha256 file hasil unduh sama PERSIS dengan file lokal (diuji di VM).
# 3 klip baru v2 diverifikasi byte-exact oleh subagent URL-discovery
# 2026-12-03 12:39 WIB (semua sha256 unduh = lokal).
# Catatan pola nama file Pexels: prefix file BUKAN id video (mis. 16810293,
# bukan 39466247) - pola itu didapat dari link "Edit in Canva" di halaman
# Pexels (web_fetch Parallel MCP); menebak pola "<id>-hd_..." 404 semua.
fetch_one "toba_paddle_drone.mp4" \
  "https://videos.pexels.com/video-files/39466247/16810293_2560_1440_30fps.mp4" \
  "9405f958ba366cb61cb7d45aa5a67ea868bdf478e4e21310787fdf6d7a7c50b0"

fetch_one "toba_evening_boat.mp4" \
  "https://videos.pexels.com/video-files/35465360/15025388_1080_1920_30fps.mp4" \
  "200cb4107c0ebc39891a2764294cf0d85840a09b9f9e0f64ffe2ee93e81f76ac"

fetch_one "erupt_ash_plume.mp4" \
  "https://videos.pexels.com/video-files/3192166/3192166-uhd_2560_1440_25fps.mp4" \
  "726000dea3de5fbd03b11f77d969d6f7a8c5428379dd2ddb36fbe266985df37a"

fetch_one "erupt_etna_vertical.mp4" \
  "https://videos.pexels.com/video-files/29171249/12597259_1440_2560_24fps.mp4" \
  "8c42e4d9d32c780ef3a5428e97130862a3ff9cc60834551f26856e089c0c1adb"

# 3 klip baru REBUILD v2 (2026-12-03, terverifikasi byte-exact):
fetch_one "toba_village_lake.mp4" \
  "https://videos.pexels.com/video-files/11899667/11899667-hd_1920_1080_60fps.mp4" \
  "3638539dd82108227a6fab6f4b60b0978ac4664dcbf6587c83c812e4d49961b1"

fetch_one "erupt_active.mp4" \
  "https://videos.pexels.com/video-files/3192197/3192197-uhd_2560_1440_25fps.mp4" \
  "45f59ac5c4b1df579504012942c6cc9829d875f659a43d94500e16332908fe77"

fetch_one "crater_smoke.mp4" \
  "https://videos.pexels.com/video-files/41003478/17541251_1920_1080_30fps.mp4" \
  "c73ec648ed3044b5d7aa370dd8ba85c18c980694bf982b5b15d1531fa72522e0"

echo
echo "SEMUA 7 KLIP SIAP:"
ls -lh "$DEST/"
echo "Total: $(du -sh "$DEST" | cut -f1)"
