// UJI COBA TEKNIS, bukan video final. Angka di grafik hanya ilustrasi untuk menguji tampilan.
import type { Episode } from "../../sistem/tipe";
import { dialog, pembuka, penjelasan, penutup, sorotan } from "../../templat/adegan";

export const ujiCoba: Episode = {
  id: "uji-coba", judul: "Uji coba studio", uji: true, karakter: ["sari", "danu", "raka"],
  musik: { suasana: "hangat" },
  adegan: [
    pembuka({ id: "pembuka", durasi: 60, latar: "pasar", judul: "Kenapa harga naik?", kecil: "UJI COBA",
      pemain: [{ siapa: "danu", ekspresi: "senyum", gestur: "pegang", benda: "dompet" }, { siapa: "sari", ekspresi: "senyumLebar", gestur: "lambai" }, { siapa: "raka", ekspresi: "senang", gestur: "pegang", benda: "belanja" }],
      narasi: [{ a: 6, b: 56, teks: "Pagi di pasar, semua biasa saja." }], sfx: [{ f: 4, jenis: "wus" }] }),
    dialog({ id: "tawar", durasi: 84, latar: "pasar", pemain: ["raka", "sari"], benda: { raka: "uang" },
      giliran: [
        { siapa: "raka", a: 0, b: 38, ekspresi: "senyum", gestur: "pegang", teks: "Bu, segini dapat apa?", reaksi: { ekspresi: "senyumLebar" } },
        { siapa: "sari", a: 42, b: 80, ekspresi: "cemas", gestur: "pasrah", dekat: true, teks: "Sekarang dapat sedikit." },
      ], sfx: [{ f: 42, jenis: "pop" }] }),
    sorotan({ id: "kaget", durasi: 36, latar: "pasar", transisi: { jenis: "kilat" }, siapa: "raka", awal: { ekspresi: "netral", gestur: "pegang", benda: "uang" },
      akhir: { ekspresi: "kaget", gestur: "angkatTangan", benda: null }, tekan: 10, hentak: true, sfx: [{ f: 10, jenis: "dentum" }] }),
    penjelasan({ id: "data", durasi: 78, latar: "kampung", transisi: { jenis: "silang", dur: 10 }, siapa: "danu",
      aksi: [{ f: 0, ekspresi: "senyum", gestur: "jelaskan" }, { f: 34, ekspresi: "serius", gestur: "tunjukAtas" }],
      koin: [{ jenis: "koin", x: 0.42, z: 0, tinggi: [[14, 0], [40, 9]] }, { jenis: "koin", x: 0.95, z: 0, tinggi: [[14, 0], [40, 5]] }],
      narasi: [{ a: 8, b: 74, teks: "Uangnya sama, tapi belanjaan berkurang." }],
      overlay: [{ jenis: "grafik", a: 6, b: 78, judul: "Harga semangkuk bakso", awalan: "Rp", data: [{ label: "Dulu", nilai: 10000 }, { label: "Kemarin", nilai: 13000 }, { label: "Kini", nilai: 18000 }], catatan: "Angka ilustrasi untuk uji tampilan, bukan data nyata" }],
      sfx: [{ f: 16, jenis: "koin" }, { f: 26, jenis: "koin" }, { f: 36, jenis: "koin" }] }),
    penutup({ id: "penutup", durasi: 42, latar: "kampung", transisi: { jenis: "iris", dur: 16 }, judul: "CERITA MARKET", kecil: "UJI COBA",
      pemain: [{ siapa: "danu", ekspresi: "senang", gestur: "tolakPinggang" }, { siapa: "sari", ekspresi: "senang", gestur: "lambai" }, { siapa: "raka", ekspresi: "tertawa", gestur: "angkatTangan" }],
      sfx: [{ f: 0, jenis: "wus" }] }),
  ],
};
