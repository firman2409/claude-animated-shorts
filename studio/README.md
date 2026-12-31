# Studio CERITA MARKET

Studio produksi video animasi vertikal (1080x1920, 30 fps): karakter kartun 2D di dunia 3D, dibuat dengan Remotion, React, dan Three.js.
Mesin gambarnya berasal dari skill `cartoon-3d-short` di repository ini. File asli skill tidak diubah; `src/mesin/skill/` adalah salinannya.

## Mulai

```bash
cd studio
npm run siapkan      # sekali per mesin / sesi cloud baru: npm ci, Python venv, pemeriksaan
```

Butuh Node.js 20+, Python 3, dan ffmpeg. Di cloud Claude Code ketiganya sudah ada.

| Perintah | Fungsi |
|---|---|
| `npm run studio` | Pratinjau interaktif di http://localhost:3000 (paling cocok di komputer sendiri) |
| `npm run cek` | Periksa TypeScript dan data semua episode |
| `npm run gambar -- uji-coba 40,130 --draf` | Gambar diam frame tertentu; tanpa `--draf` = 1080x1920 |
| `npm run draf -- uji-coba` | Video 540x960 untuk meninjau gerakan |
| `npm run video -- uji-coba` | Video 1080x1920 |
| `npm run audio -- uji-coba` | Buat efek suara + musik, campur dengan narasi bila ada |
| `npm run audio:cek -- uji-coba` | Ukur file audio yang benar-benar ada |

Tambahan: `--dari N --sampai N` (sebagian frame), `--panduan` (garis area aman), `--paralel N`. Hasil masuk ke `out/` (tidak ikut Git).
Variabel `CERITA_BROWSER` (path Chrome) dan `CERITA_GL` (`angle` untuk GPU, `swangle` tanpa GPU) menimpa deteksi otomatis.

## Struktur

```
src/mesin/skill/   salinan mesin skill (tinta, blur, cahaya, cat, gambar tokoh); tambahan kita ditandai [CM]
src/sistem/        tipe data, karakter, latar, kamera + gerakan, dunia 3D, merek, pemeriksa
src/overlay/       subtitle, judul, kartu angka, grafik batang, efek transisi
src/templat/       6 templat adegan
src/episode/       satu folder per episode, didaftarkan di index.ts
scripts/           pemasangan, render, pemeriksaan, audio
public/episode/    audio tiap episode
contoh/            hasil render uji
```

## Membuat episode

1. Salin `src/episode/uji-coba/` ke folder baru, ganti `id`, lalu daftarkan di `src/episode/index.ts`.
2. Pilih 1-3 karakter dan susun adegan dari templat. Semua `f`, `a`, `b` adalah frame dari awal adegan (30 = 1 detik).
3. `npm run cek`, tinjau dengan `gambar --draf`, lalu `draf`, dan `video` hanya di akhir.

**Templat** (`src/templat/adegan.ts`): `pembuka`, `dialog`, `sorotan`, `berjalan`, `penjelasan`, `penutup`. Hasilnya data biasa, jadi bisa ditimpa: `{ ...dialog({...}), guncang: [{ f: 20 }] }`.

**Logo dan CTA:** tulisan CERITA MARKET selalu tampil di tengah atas (posisi: `MEREK.logo` di `src/sistem/merek.ts`). Adegan terakhir wajib punya overlay `cta`; `npm run cek` menolak episode tanpa CTA, kecuali yang bertanda `uji: true`.

**Karakter** (`src/sistem/karakter.ts`): `sari`, `danu`, `raka`, `nisa`. Tambah tokoh dengan menambah satu entri.

| Pilihan | Isi |
|---|---|
| Ekspresi | netral, serius, senyum, senyumLebar, senang, tertawa, bersiul, cemas, kaget, lega, pusing, meringis |
| Gestur | diam, jelaskan, tunjuk, tunjukAtas, angkatTangan, pikir, pegang, lambai, tolakPinggang, pasrah |
| Benda | uang, koin, belanja, ponsel, dompet, mangkuk, catatan |
| Kamera | lebar, sedang, dekat, data (+ sudut, geser, miring, dorong, blur, guncang) |
| Transisi | potong, silang, geser, iris, kilat |
| Latar | pasar, kampung; cahaya `day` (siang) atau `golden` (senja) |
| Efek suara | wus, pop, koin, langkah, dentum, tepuk |

Kedip, napas, gerak mulut, dan langkah kaki berjalan otomatis. Gestur dan benda hanya tampil saat karakter menghadap kamera, tidak saat berjalan menyamping.

## Narasi dan subtitle

Studio **tidak membuat suara narasi**. Siapkan rekaman sendiri, atau minta Claude membuatnya lewat konektor suara yang terhubung, lalu simpan:

- `public/episode/<id>/audio/narasi.wav` (atau `.mp3` / `.m4a`), dimulai dari detik 0 video
- `public/episode/<id>/audio/kata.json` (opsional): `[{ "word": "Pagi", "start": 0.2, "end": 0.5 }, ...]` dalam detik

Render final: `npm run final -- <id>`. Prosesnya per 5 detik dan bisa dilanjutkan kalau terputus.

Kalau narasi terdiri dari beberapa suara, simpan rekamannya di `audio/sumber/<suara>.mp3` dan waktunya di `src/episode/<id>/suara.json` (contoh: `inflasi-bakso`), lalu `npm run narasi -- <id>` menyusun `narasi.wav` dan `kata.json`.

Jalankan `npm run audio -- <id>` lagi. Tanpa `kata.json`, waktu subtitle hanya perkiraan dari teks `narasi` di data adegan.
Durasi adegan sebaiknya disesuaikan dengan narasi yang sudah jadi, bukan sebaliknya.

## Penyimpanan dan lisensi

- `node_modules/`, `.venv/`, dan `out/` tidak masuk Git; `npm run siapkan` memasang ulang dari versi yang terkunci. Commit dan push setiap selesai bekerja.
- Kode skill: MIT (lihat `../LICENSE`). Font Baloo 2: OFL. Remotion punya lisensi sendiri, berbayar untuk sebagian perusahaan: https://remotion.dev/license
- `../references/frames` dan `../references/sheets` hanya untuk studi gaya, jangan dipublikasikan.
