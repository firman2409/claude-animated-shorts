// Matematika murni: posisi, sikap, bidikan kamera, dan lapisan transisi. Semuanya fungsi dari nomor frame,
// jadi frame yang sama selalu menghasilkan gambar yang sama (syarat render paralel Remotion).
import type { Adegan, Aksi, Bidikan, Episode, JenisBidikan, Kata, Pemain, V3 } from "./tipe";
import { tinggiMata } from "./karakter";

export const jepit = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
/** smootherstep simetris, sama dengan luncuran kamera di skill */
export const luncur = (u: number) => { const x = jepit(u); return x * x * x * (x * (6 * x - 15) + 10); };
export const acak = (i: number, s = 0) => { const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return v - Math.floor(v); };

// ---------------- jalur waktu ----------------
export const totalFrame = (e: Episode) => e.adegan.reduce((s, a) => s + a.durasi, 0);
export const awalAdegan = (e: Episode) => { let s = 0; return e.adegan.map((a) => { const x = s; s += a.durasi; return x; }); };
export type Lapisan = { i: number; f: number; alpha: number; geser: number };
/** adegan yang digambar pada frame f; saat "silang" / "geser" ada dua lapisan */
export const lapisan = (e: Episode, f: number): Lapisan[] => {
  const aw = awalAdegan(e);
  let i = aw.length - 1; while (i > 0 && f < aw[i]) i--;
  for (const j of [i, i + 1]) {
    const t = e.adegan[j]?.transisi;
    if (j < 1 || !t || (t.jenis !== "silang" && t.jenis !== "geser")) continue;
    const d = t.dur ?? 12, u = (f - (aw[j] - d / 2) + 1) / (d + 1);
    if (u <= 0 || u >= 1) continue;
    const g = t.jenis === "geser";
    return [{ i: j - 1, f: f - aw[j - 1], alpha: 1, geser: g ? -luncur(u) : 0 }, { i: j, f: f - aw[j], alpha: g ? 1 : u, geser: g ? 1 - luncur(u) : 0 }];
  }
  return [{ i, f: f - aw[i], alpha: 1, geser: 0 }];
};
/** iris: 1 = terbuka penuh, 0 = tertutup; kilat: kekuatan putih */
export const efekLayar = (e: Episode, f: number) => {
  let iris = 1, kilat = 0;
  awalAdegan(e).forEach((a, i) => {
    const t = e.adegan[i].transisi;
    if (!i || !t) return;
    if (t.jenis === "iris") { const h = (t.dur ?? 20) / 2; if (Math.abs(f + 0.5 - a) < h) iris = luncur(Math.abs(f + 0.5 - a) / h); }
    if (t.jenis === "kilat" && f >= a && f < a + 4) kilat = [1, 0.75, 0.45, 0.2][f - a];
  });
  return { iris, kilat };
};

// ---------------- pemain ----------------
export type Posisi = { x: number; z: number; /** kecepatan m/frame */ vx: number; vz: number; /** jarak tempuh (m) */ jarak: number; jalan: boolean };
export const posisi = (p: Pemain, f: number): Posisi => {
  const r = p.rute;
  let jarak = 0;
  for (let i = 1; i < r.length; i++) {
    const a = r[i - 1], b = r[i], n = Math.max(1, b.f - a.f), l = Math.hypot(b.x - a.x, b.z - a.z);
    if (f < a.f) break;
    if (f < b.f) {
      const u = (f - a.f) / n;
      return { x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u, vx: (b.x - a.x) / n, vz: (b.z - a.z) / n, jarak: jarak + l * u, jalan: l > 0.01 };
    }
    jarak += l;
  }
  const t = f < r[0].f ? r[0] : r[r.length - 1];
  return { x: t.x, z: t.z, vx: 0, vz: 0, jarak, jalan: false };
};
export type Sikap = Required<Omit<Aksi, "f">>;
export const LAMA_GESTUR = 8;
/** sikap sekarang dan sebelumnya, plus kemajuan perpindahan gestur 0..1 */
export const sikap = (p: Pemain, f: number) => {
  let kini: Sikap = { ekspresi: "senyum", gestur: "diam", benda: null, hadap: 0, balik: false }, lalu = kini, mulai = -999;
  for (const a of p.aksi) {
    if (a.f > f) break;
    lalu = kini; const { f: ff, ...x } = a; kini = { ...kini, ...x }; mulai = ff;
  }
  if (kini.balik !== lalu.balik) lalu = { ...lalu, gestur: "diam" };
  return { kini, lalu, u: mulai <= 0 ? 1 : luncur((f - mulai + 1) / LAMA_GESTUR), mulai };
};

// ---------------- kamera ----------------
export type Kam = { pos: V3; lihat: V3; fov: number; miring: number; blur: number };
const FOV = 32;
const BAWAAN: Record<JenisBidikan, { bidang: number; dy: number; naik: number; blur: number }> = {
  lebar: { bidang: 6.0, dy: 0.45, naik: 0.35, blur: 3 },   // semua pemain + latar, latar tetap terbaca
  sedang: { bidang: 3.3, dy: -0.3, naik: 0.1, blur: 9 },   // pinggang ke atas
  dekat: { bidang: 1.75, dy: -0.16, naik: 0.04, blur: 13 }, // wajah
  data: { bidang: 4.8, dy: 0.5, naik: 0.15, blur: 11 },    // karakter di bawah, ruang atas untuk grafik
};
const bidik = (ad: Adegan, k: Bidikan, f: number): Kam => {
  const b = BAWAAN[k.jenis ?? "sedang"], para = ad.pemain.filter((p) => !k.target?.length || k.target.includes(p.siapa));
  let x = 0, z = 0, y = 0;
  for (const p of para) { const q = posisi(p, f); x += q.x / para.length; z += q.z / para.length; y = Math.max(y, tinggiMata(p.siapa)); }
  if (!para.length) y = 1.4;
  const g = k.geser ?? [0, 0, 0], lihat: V3 = [x + g[0], y + b.dy + g[1], z + g[2]];
  const dorong = Math.max(0.75, 1 - (k.dorong ?? 0.0022) * Math.max(0, f - k.f));
  const d = ((k.bidang ?? b.bidang) / (2 * Math.tan((FOV * Math.PI) / 360))) * dorong, az = ((k.sudut ?? 0) * Math.PI) / 180;
  return { pos: [lihat[0] + Math.sin(az) * d, Math.max(0.35, lihat[1] + (k.naik ?? b.naik)), lihat[2] + Math.cos(az) * d], lihat, fov: FOV, miring: ((k.miring ?? 0) * Math.PI) / 180, blur: k.blur ?? b.blur };
};
const campur = (a: Kam, b: Kam, u: number): Kam => {
  const m = (p: number, q: number) => p + (q - p) * u;
  return { pos: a.pos.map((v, i) => m(v, b.pos[i])) as V3, lihat: a.lihat.map((v, i) => m(v, b.lihat[i])) as V3, fov: m(a.fov, b.fov), miring: m(a.miring, b.miring), blur: m(a.blur, b.blur) };
};
export const kameraPada = (ad: Adegan, f: number): Kam => {
  const ks = ad.kamera;
  let c = bidik(ad, ks[0], f);
  for (const k of ks.slice(1)) {
    if (f < k.f) break;
    c = k.potong ? bidik(ad, k, f) : campur(c, bidik(ad, k, f), luncur((f - k.f) / (k.dur ?? 24)));
  }
  for (const g of ad.guncang ?? []) { // tanda berganti tiap frame, mereda dalam 7 frame
    const n = f - g.f;
    if (n >= 0 && n < 7) { const s = (n % 2 ? -1 : 1) * (1 - n / 7) * (g.kuat ?? 1); c = { ...c, pos: [c.pos[0], c.pos[1] + 0.05 * s, c.pos[2]], miring: c.miring + 0.012 * s }; }
  }
  return c;
};

// ---------------- subtitle ----------------
export type Potongan = { a: number; b: number; kata: { teks: string; a: number; b: number }[] };
/** pecah kata berwaktu (frame) menjadi potongan pendek; putus di tanda baca */
const potong = (ks: { teks: string; a: number; b: number }[]): Potongan[] => {
  const out: Potongan[] = []; let isi: typeof ks = [];
  const tutup = () => { if (isi.length) out.push({ a: isi[0].a, b: isi[isi.length - 1].b, kata: isi }); isi = []; };
  ks.forEach((k, i) => {
    const huruf = isi.reduce((s, x) => s + x.teks.length + 1, 0) + k.teks.length;
    if (isi.length && (isi.length >= 4 || huruf > 24)) tutup();
    isi.push(k);
    if (/[.,!?:;…]$/.test(k.teks) || (ks[i + 1] && ks[i + 1].a - k.b > 9)) tutup();
  });
  tutup();
  return out.map((p, i) => ({ ...p, b: out[i + 1] && out[i + 1].a - p.b < 9 ? out[i + 1].a : p.b }));
};
/** dari waktu kata asli bila ada; kalau tidak, waktu diperkirakan merata menurut panjang kata dalam tiap baris */
export const subtitleEpisode = (e: Episode, kata: Kata[] | null, fps = 30): Potongan[] => {
  if (kata?.length) return potong(kata.map((k) => ({ teks: k.word.trim(), a: Math.round(k.start * fps), b: Math.round(k.end * fps) })));
  const aw = awalAdegan(e);
  return e.adegan.flatMap((ad, i) => (ad.narasi ?? []).flatMap((n) => {
    const w = n.teks.trim().split(/\s+/), bobot = w.map((x) => x.length + 2), tot = bobot.reduce((s, x) => s + x, 0);
    let s = 0;
    return potong(w.map((teks, j) => { const a = s; s += bobot[j]; const F = (v: number) => Math.round(aw[i] + n.a + ((n.b - n.a) * v) / tot); return { teks, a: F(a), b: F(s) }; }));
  }));
};
