// Waktu dari rekaman narasi: satu entri per baris NASKAH.md, detik di file public/episode/inflasi-bakso/audio/sumber/<suara>.mp3
import SUARA from "./suara.json";
/** lama tiap baris (detik) */
export const WAKTU = SUARA.map((s) => s.b - s.a);
/** frame saat sebuah kata mulai terdengar, dihitung dari awal baris ke-n */
export const kata = (n: number, teks: string, geser = 0) => {
  const s = SUARA[n - 1], k = s.kata.find((x) => x[0] === teks);
  if (!k) throw new Error(`Kata "${teks}" tidak ada di baris ${n}`);
  return Math.max(0, Math.round((Number(k[1]) - s.a) * 30) + geser);
};
