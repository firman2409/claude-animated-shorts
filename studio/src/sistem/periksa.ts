// Pemeriksaan naskah data: salah ketik frame atau karakter ketahuan sebelum render yang lama.
import type { Episode } from "./tipe";
import { MAKS_KARAKTER } from "./tipe";
import { KARAKTER } from "./karakter";
export const periksa = (e: Episode): string[] => {
  const s: string[] = [], n = e.karakter.length;
  if (!/^[a-z0-9-]+$/.test(e.id)) s.push(`id "${e.id}" harus huruf kecil, angka, atau tanda hubung`);
  if (n < 1 || n > MAKS_KARAKTER) s.push(`jumlah karakter ${n}; harus 1-${MAKS_KARAKTER}`);
  if (new Set(e.karakter).size !== n) s.push("karakter ganda di daftar episode");
  for (const k of e.karakter) if (!(k in KARAKTER)) s.push(`karakter "${k}" tidak dikenal`);
  if (!e.adegan.length) s.push("episode tidak punya adegan");
  if (!e.uji && !e.adegan.at(-1)?.overlay?.some((o) => o.jenis === "cta")) s.push("adegan terakhir belum punya CTA (overlay jenis \"cta\")");
  if (new Set(e.adegan.map((a) => a.id)).size !== e.adegan.length) s.push("id adegan ganda");
  e.adegan.forEach((a, i) => {
    const di = `adegan "${a.id}":`, urut = (x: { f: number }[], nama: string) => { if (x.some((v, j) => j && v.f < x[j - 1].f)) s.push(`${di} ${nama} tidak urut`); };
    if (!Number.isInteger(a.durasi) || a.durasi < 15) s.push(`${di} durasi harus bilangan bulat minimal 15 frame`);
    if (!a.kamera.length) s.push(`${di} belum ada kamera`);
    urut(a.kamera, "kamera");
    if (new Set(a.pemain.map((p) => p.siapa)).size !== a.pemain.length) s.push(`${di} pemain ganda`);
    for (const p of a.pemain) {
      if (!e.karakter.includes(p.siapa)) s.push(`${di} "${p.siapa}" tidak ada di daftar karakter episode`);
      if (!p.rute.length) s.push(`${di} "${p.siapa}" tidak punya posisi`);
      urut(p.rute, `rute ${p.siapa}`); urut(p.aksi, `aksi ${p.siapa}`);
    }
    for (const k of a.kamera) for (const t of k.target ?? []) if (!a.pemain.some((p) => p.siapa === t)) s.push(`${di} kamera membidik "${t}" yang tidak tampil`);
    for (const o of [...(a.overlay ?? []), ...(a.narasi ?? [])]) if (o.a < 0 || o.b > a.durasi || o.b <= o.a) s.push(`${di} rentang ${o.a}-${o.b} di luar durasi ${a.durasi}`);
    (a.narasi ?? []).forEach((x, j, l) => {
      if (j && x.a < l[j - 1].b) s.push(`${di} baris narasi ${j + 1} menimpa baris sebelumnya`);
      const cps = x.teks.length / ((x.b - x.a) / 30);
      if (cps > 21) s.push(`${di} narasi terlalu cepat (${cps.toFixed(0)} huruf/detik, maks 21): "${x.teks.slice(0, 40)}"`);
    });
    for (const x of a.sfx ?? []) if (x.f < 0 || x.f >= a.durasi) s.push(`${di} sfx f${x.f} di luar durasi`);
    const d = a.transisi?.dur ?? 0;
    if (i && d > Math.min(a.durasi, e.adegan[i - 1].durasi)) s.push(`${di} transisi lebih panjang dari adegan`);
  });
  return s;
};
