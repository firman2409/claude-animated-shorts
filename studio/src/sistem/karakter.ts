// Pemeran CERITA MARKET (karakter asli kita). Tambah tokoh baru cukup dengan menambah satu entri.
import type { Outfit } from "../mesin/skill/toon";
export type Karakter = { nama: string; peran: string; baju: Outfit; /** benih bentuk kepala */ benih: number; skala?: number };

export const KARAKTER = {
  sari: { nama: "Bu Sari", peran: "pedagang pasar", benih: 3, skala: 0.96,
    baju: { jacket: "#c9506b", pants: "#4a3f63", boots: "#6b4530", hat: "hijab", hijab: "#e7b04a", apron: "#f3ead6", skin: "#ecbd92" } },
  danu: { nama: "Pak Danu", peran: "pembeli senior yang hemat", benih: 5,
    baju: { jacket: "#2f7f86", pants: "#3b3f52", boots: "#4a3426", hat: "peci", moustache: "#3a2a22", buttons: "#f0d9a0", skin: "#d9a274", build: "stout" } },
  raka: { nama: "Raka", peran: "anak muda yang baru mulai bekerja", benih: 2,
    baju: { jacket: "#ef8a34", pants: "#35507f", boots: "#f4f1ea", hat: "hair", hair: "#2a2028", skin: "#e3b083" } },
  nisa: { nama: "Nisa", peran: "anak sekolah yang serba ingin tahu", benih: 6,
    baju: { jacket: "#6c63c7", pants: "#8c3b4a", boots: "#f4f1ea", hat: "kuncir", hair: "#33232a", skin: "#efc49a", build: "kid" } },
} satisfies Record<string, Karakter>;
export type IdKarakter = keyof typeof KARAKTER;
export const karakter = (id: string): Karakter => {
  const k = (KARAKTER as Record<string, Karakter>)[id];
  if (!k) throw new Error(`Karakter "${id}" tidak ada di sistem/karakter.ts`);
  return k;
};
/** tinggi mata di atas tanah (m), dari proporsi gambar toon.ts */
export const tinggiMata = (id: string) => {
  const k = karakter(id), b = k.baju.build ?? "adult";
  return { adult: 1.44, stout: 1.42, kid: 1.07 }[b] * (k.skala ?? 1);
};
