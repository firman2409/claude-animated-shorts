// UJI COBA TEKNIS untuk templat dan karakter yang tidak dipakai uji-coba: berjalan, Nisa, transisi geser, adegan 1 karakter.
import type { Episode } from "../../sistem/tipe";
import { berjalan, sorotan } from "../../templat/adegan";
export const ujiTemplat: Episode = {
  id: "uji-templat", judul: "Uji templat", uji: true, karakter: ["nisa", "danu"], musik: { suasana: "tegang" },
  adegan: [
    berjalan({ id: "jalan", durasi: 60, latar: "kampung", cahaya: "golden", pemain: ["danu", "nisa"], sampai: 44, tiba: { ekspresi: "senyumLebar", gestur: "lambai" }, sfx: [6, 22, 38].map((f) => ({ f, jenis: "langkah" as const })) }),
    sorotan({ id: "tanya", durasi: 45, latar: "pasar", transisi: { jenis: "geser", dur: 12 }, siapa: "nisa", awal: { ekspresi: "netral", gestur: "pikir" }, akhir: { ekspresi: "senang", gestur: "tunjukAtas" }, tekan: 20, bicara: true,
      narasi: [{ a: 10, b: 42, teks: "Inflasi itu apa?" }] }),
  ],
};
