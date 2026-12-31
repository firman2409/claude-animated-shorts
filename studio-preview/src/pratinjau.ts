// Pilihan adegan untuk pratinjau. Data dibaca dari ../studio dan disalin di memori; sumber utama tidak diubah.
import { inflasiBakso as utama } from "../../studio/src/episode/inflasi-bakso";
import type { Episode } from "../../studio/src/sistem/tipe";

/** [adegan, jeda di akhir adegan yang dibuang (frame)] */
const PILIHAN: [string, number][] = [["kait", 6], ["inti", 6], ["ajakan", 24]];
export const pratinjau: Episode = {
  ...utama, id: "pratinjau",
  adegan: PILIHAN.map(([id, potong]) => {
    const a = utama.adegan.find((x) => x.id === id);
    if (!a) throw new Error(`Adegan "${id}" tidak ada di episode ${utama.id}`);
    const durasi = a.durasi - potong, batas = <T extends { a: number; b: number }>(x: T): T => ({ ...x, b: Math.min(x.b, durasi) });
    return { ...a, durasi, overlay: a.overlay?.map(batas), narasi: a.narasi?.map(batas), sfx: a.sfx?.filter((s) => s.f < durasi) };
  }),
};
