// Pilihan adegan untuk pratinjau. Data dibaca dari ../studio dan disalin di memori; sumber utama tidak diubah.
import { inflasiBakso as utama } from "../../studio/src/episode/inflasi-bakso";
import type { Episode } from "../../studio/src/sistem/tipe";

const PILIHAN = ["kait", "inti", "ajakan"], POTONG = 6; // POTONG = jeda di akhir adegan yang dibuang (frame)
export const pratinjau: Episode = {
  ...utama, id: "pratinjau",
  adegan: PILIHAN.map((id) => {
    const a = utama.adegan.find((x) => x.id === id);
    if (!a) throw new Error(`Adegan "${id}" tidak ada di episode ${utama.id}`);
    const durasi = a.durasi - POTONG, batas = <T extends { a: number; b: number }>(x: T): T => ({ ...x, b: Math.min(x.b, durasi) });
    return { ...a, durasi, overlay: a.overlay?.map(batas), narasi: a.narasi?.map(batas), sfx: a.sfx?.filter((s) => s.f < durasi) };
  }),
};
