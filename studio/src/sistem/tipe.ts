// Model data satu episode. File ini murni data (tanpa three / DOM) supaya bisa diperiksa oleh scripts/cek.mjs.
// Semua `f` di dalam adegan dihitung dari awal adegan itu (30 fps).
import type { Benda } from "../mesin/skill/toon";
export type { Benda };
export const FPS = 30, LEBAR = 1080, TINGGI = 1920;
export const MAKS_KARAKTER = 3;

export type V3 = [number, number, number];
export type Cahaya = "day" | "golden"; // siang | senja (nama preset milik skill)
export type NamaLatar = "pasar" | "kampung";
export type Ekspresi = "netral" | "serius" | "senyum" | "senyumLebar" | "senang" | "tertawa" | "bersiul" | "cemas" | "kaget" | "lega" | "pusing" | "meringis";
export type Gestur = "diam" | "jelaskan" | "tunjuk" | "tunjukAtas" | "angkatTangan" | "pikir" | "pegang" | "lambai" | "tolakPinggang" | "pasrah";

/** perubahan sikap mulai frame f; nilai yang tidak ditulis diteruskan dari aksi sebelumnya */
export type Aksi = {
  f: number; ekspresi?: Ekspresi; gestur?: Gestur; benda?: Benda | null;
  /** arah wajah di layar: -1 kiri, 0 depan, 1 kanan */ hadap?: -1 | 0 | 1;
  /** gestur dan benda pindah ke tangan sisi kiri layar */ balik?: boolean;
};
export type Pemain<K extends string = string> = {
  siapa: K;
  /** titik jalan (meter): x kanan, z mendekati kamera. Satu titik = berdiri di tempat */
  rute: { f: number; x: number; z: number }[];
  aksi: Aksi[];
  /** rentang frame saat mulut bergerak */ bicara?: [number, number][];
};

export type JenisBidikan = "lebar" | "sedang" | "dekat" | "data";
export type Bidikan = {
  f: number;
  /** lama luncuran dari bidikan sebelumnya (frame); potong = langsung pindah */ dur?: number; potong?: boolean;
  jenis?: JenisBidikan;
  /** karakter yang dibidik; kosong = semua pemain */ target?: string[];
  /** derajat mengitari target (+ = kamera ke kanan) */ sudut?: number;
  /** tinggi kamera relatif titik bidik (m) */ naik?: number;
  /** geser titik bidik (m) */ geser?: V3;
  /** tinggi bidang pandang (m), menimpa nilai bawaan jenis */ bidang?: number;
  /** dorongan per frame saat menahan (0.0022 = 0,22 %) */ dorong?: number;
  miring?: number;
  /** kekuatan blur latar (px pada 1080) */ blur?: number;
};

export type Transisi = { jenis: "potong" | "silang" | "geser" | "iris" | "kilat"; dur?: number };
export type BarisNarasi = { a: number; b: number; teks: string };
export type Overlay =
  | { jenis: "judul"; a: number; b: number; teks: string; kecil?: string }
  /** ajakan penutup: pertanyaan untuk komentar + tombol ikuti; wajib ada di adegan terakhir */
  | { jenis: "cta"; a: number; b: number; tanya: string; komentar?: string; tombol?: string }
  | { jenis: "angka"; a: number; b: number; dari: number; ke: number; awalan?: string; akhiran?: string; label: string; catatan?: string }
  | { jenis: "grafik"; a: number; b: number; judul: string; data: { label: string; nilai: number }[]; awalan?: string; akhiran?: string; catatan: string };
/** tumpukan koin 3D; tinggi = [frame, jumlah koin] */
export type Properti =
  | { jenis: "koin"; x: number; z: number; tinggi: [number, number][] }
  /** tumpukan mangkuk bakso (maks 40); skala = [frame, ukuran] */
  | { jenis: "mangkuk"; x: number; z: number; y?: number; tinggi: [number, number][]; skala?: [number, number][] }
  /** papan tulisan; muncul di frame a, menjadi merah berpanah di frame naik */
  | { jenis: "papan"; x: number; y: number; z: number; teks: string; lebar?: number; a?: number; naik?: number }
  | { jenis: "gerobak"; x: number; z: number; putar?: number }
  | { jenis: "laci"; x: number; z: number; buka: number };
export type JenisSfx = "wus" | "pop" | "koin" | "langkah" | "dentum" | "tepuk" | "klik";

export type Adegan = {
  id: string; durasi: number; latar: NamaLatar; cahaya: Cahaya;
  /** transisi MASUK ke adegan ini */ transisi?: Transisi;
  pemain: Pemain[]; kamera: Bidikan[];
  /** hentakan kamera */ guncang?: { f: number; kuat?: number }[];
  properti?: Properti[]; overlay?: Overlay[]; narasi?: BarisNarasi[]; sfx?: { f: number; jenis: JenisSfx; db?: number }[];
};
export type Episode = {
  id: string; judul: string;
  /** 1 sampai 3 id karakter dari sistem/karakter.ts */ karakter: string[];
  adegan: Adegan[]; subtitle?: boolean;
  /** uji teknis, bukan untuk tayang: boleh tanpa CTA */ uji?: boolean;
  musik?: { suasana: "hangat" | "tegang"; db?: number } | null;
};
/** waktu per kata hasil transkripsi narasi (detik, dari awal video) */
export type Kata = { word: string; start: number; end: number };
