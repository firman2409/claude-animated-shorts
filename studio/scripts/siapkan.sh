#!/usr/bin/env bash
# Memasang semua kebutuhan studio dari nol. Aman dijalankan berulang.
set -euo pipefail
cd "$(dirname "$0")/.."
command -v node >/dev/null || { echo "Node.js 20+ belum terpasang"; exit 1; }
command -v python3 >/dev/null || { echo "Python 3 belum terpasang"; exit 1; }
command -v ffmpeg >/dev/null || echo "PERINGATAN: ffmpeg tidak ada; render gambar tetap bisa, pemeriksaan audio dan narasi tidak"
npm ci --no-audit --no-fund
[ -x .venv/bin/python ] || python3 -m venv .venv
.venv/bin/python -m pip install -q --disable-pip-version-check -r scripts/audio/requirements.txt
npm run -s cek
echo "Studio siap."
