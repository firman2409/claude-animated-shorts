// Templat adegan: fungsi yang mengembalikan data Adegan lengkap. Hasilnya bisa ditimpa: { ...dialog({...}), guncang: [...] }.
import type { Adegan, Aksi, BarisNarasi, Benda, Cahaya, Ekspresi, Gestur, NamaLatar, Overlay, Pemain, Properti, Transisi } from "../sistem/tipe";

type Dasar = { id: string; durasi: number; latar: NamaLatar; cahaya?: Cahaya; transisi?: Transisi; narasi?: BarisNarasi[]; overlay?: Overlay[]; sfx?: Adegan["sfx"] };
type Sikap = { ekspresi?: Ekspresi; gestur?: Gestur; benda?: Benda | null; hadap?: -1 | 0 | 1; balik?: boolean };
const dasar = ({ cahaya = "day", ...d }: Dasar) => ({ ...d, cahaya });
/** posisi berjajar untuk 1, 2, atau 3 karakter; yang di tengah sedikit mundur */
export const jajar = (n: number): [number, number][] => (n === 1 ? [[0, 0]] : n === 2 ? [[-0.62, 0], [0.62, 0]] : [[-0.98, 0.1], [0, -0.25], [0.98, 0.1]]);
const berdiri = (siapa: string, x: number, z: number, aksi: Aksi[], bicara?: [number, number][]): Pemain => ({ siapa, rute: [{ f: 0, x, z }], aksi, bicara });

/** 1. PEMBUKA: bidikan lebar yang mendekat, 1-3 karakter, judul opsional */
export const pembuka = (o: Dasar & { pemain: (Sikap & { siapa: string })[]; judul?: string; kecil?: string }): Adegan => {
  const { pemain, judul, kecil, ...d } = o, t = jajar(pemain.length);
  return { ...dasar(d), pemain: pemain.map(({ siapa, ...s }, i) => berdiri(siapa, ...t[i], [{ f: 0, ...s }])),
    kamera: [{ f: 0, jenis: "lebar", sudut: -10, bidang: 7.2 }, { f: 4, dur: 34, jenis: "lebar", sudut: 0, bidang: 6 }],
    overlay: [...(judul ? [{ jenis: "judul" as const, a: 6, b: d.durasi - 4, teks: judul, kecil }] : []), ...(d.overlay ?? [])] };
};

export type Giliran = Sikap & { siapa: string; a: number; b: number; teks?: string; dekat?: boolean; /** sikap lawan bicara */ reaksi?: Sikap };
/** 2. DIALOG: 2-3 karakter bergantian bicara; giliran `dekat` memotong ke wajah, kalau tidak kembali ke bidikan bersama */
export const dialog = (o: Omit<Dasar, "narasi"> & { pemain: string[]; giliran: Giliran[]; benda?: Record<string, Benda> }): Adegan => {
  const { pemain, giliran, benda = {}, ...d } = o, t = jajar(pemain.length);
  const arah = (dari: string, ke: string) => Math.sign(pemain.indexOf(ke) - pemain.indexOf(dari)) as -1 | 0 | 1;
  return { ...dasar(d),
    pemain: pemain.map((siapa, i) => berdiri(siapa, ...t[i], giliran.map((g): Aksi => {
      if (g.siapa === siapa) { const h = pemain.length === 2 ? arah(siapa, pemain[1 - i]) : 0; const { siapa: _s, a, b: _b, teks: _t, dekat: _d, reaksi: _r, ...s } = g; return { f: a, gestur: "jelaskan", hadap: h, balik: h < 0, benda: benda[siapa] ?? null, ...s }; }
      return { f: g.a, gestur: benda[siapa] ? "pegang" : "diam", ekspresi: "netral", hadap: arah(siapa, g.siapa), balik: arah(siapa, g.siapa) < 0, benda: benda[siapa] ?? null, ...g.reaksi };
    }), giliran.filter((g) => g.siapa === siapa).map((g) => [g.a, g.b]))),
    kamera: giliran.map((g, i) => g.dekat
      ? { f: i ? g.a : 0, potong: true, jenis: "dekat", target: [g.siapa], sudut: arah(g.siapa, pemain.find((p) => p !== g.siapa)!) * 14 }
      : { f: i ? g.a : 0, potong: !!giliran[i - 1]?.dekat, jenis: "sedang", bidang: pemain.length === 3 ? 4.9 : 3.9, sudut: i % 2 ? 5 : -5 }),
    narasi: giliran.filter((g) => g.teks).map((g) => ({ a: g.a, b: g.b, teks: g.teks! })) };
};

/** 3. SOROTAN: satu karakter, reaksi atau kalimat penting; meluncur dari sedang ke dekat pada frame `tekan` */
export const sorotan = (o: Dasar & { siapa: string; awal: Sikap; akhir?: Sikap; tekan?: number; bicara?: boolean; hentak?: boolean }): Adegan => {
  const { siapa, awal, akhir, tekan = Math.round(o.durasi * 0.4), bicara, hentak, ...d } = o;
  return { ...dasar(d), pemain: [berdiri(siapa, 0, 0, [{ f: 0, ...awal }, ...(akhir ? [{ f: tekan, ...akhir }] : [])], bicara ? (d.narasi ?? []).map((n) => [n.a, n.b]) : undefined)],
    kamera: [{ f: 0, jenis: "sedang", sudut: 8 }, { f: Math.max(0, tekan - 9), dur: 18, jenis: "dekat", sudut: -4, bidang: 2.1, miring: hentak ? 3 : 0 }], guncang: hentak ? [{ f: tekan }] : undefined };
};

/** 4. BERJALAN: 1-3 karakter berjalan menyamping diikuti kamera, lalu berhenti pada frame `sampai` */
export const berjalan = (o: Dasar & { pemain: string[]; arah?: -1 | 1; sampai?: number; tiba?: Sikap }): Adegan => {
  const { pemain, arah = 1, sampai = Math.round(o.durasi * 0.75), tiba, ...d } = o, L = (1.5 / 30) * sampai; // 1,5 m/detik
  return { ...dasar(d), pemain: pemain.map((siapa, i) => { const x = (i - (pemain.length - 1) / 2) * 1.05; return { siapa, rute: [{ f: 0, x: x - arah * L, z: 0 }, { f: sampai, x, z: 0 }], aksi: [{ f: 0, ekspresi: "senyum" }, { f: sampai, ...tiba }] }; }),
    kamera: [{ f: 0, jenis: "lebar", bidang: 4.6, sudut: arah * 12, blur: 5 }, { f: Math.max(0, sampai - 14), dur: 28, jenis: "sedang", bidang: pemain.length > 2 ? 4.9 : 3.8 }] };
};

/** 5. PENJELASAN: satu karakter di bawah, grafik atau angka di ruang atas; tumpukan koin 3D opsional */
export const penjelasan = (o: Dasar & { siapa: string; aksi: Aksi[]; bicara?: boolean; koin?: Properti[] }): Adegan => {
  const { siapa, aksi, bicara = true, koin, ...d } = o;
  return { ...dasar(d), pemain: [berdiri(siapa, koin ? -0.5 : 0, 0, aksi, bicara ? (d.narasi ?? []).map((n) => [n.a, n.b]) : undefined)], properti: koin,
    kamera: [{ f: 0, jenis: "data", sudut: -5, geser: koin ? [0.5, 0, 0] : undefined }, { f: 2, dur: 40, jenis: "data", sudut: 3, geser: koin ? [0.5, 0, 0] : undefined }] };
};

/** 6. PENUTUP: semua karakter, ajakan atau pelajaran; kamera mundur perlahan */
export const penutup = (o: Dasar & { pemain: (Sikap & { siapa: string })[]; judul?: string; kecil?: string }): Adegan => {
  const { pemain, judul, kecil, ...d } = o, t = jajar(pemain.length);
  return { ...dasar({ cahaya: "golden", ...d }), pemain: pemain.map(({ siapa, ...s }, i) => berdiri(siapa, ...t[i], [{ f: 0, ...s }])),
    kamera: [{ f: 0, jenis: "sedang", bidang: 4.2 }, { f: 2, dur: 40, jenis: "lebar", bidang: 5.6 }],
    overlay: [...(judul ? [{ jenis: "judul" as const, a: 8, b: d.durasi, teks: judul, kecil }] : []), ...(d.overlay ?? [])] };
};
