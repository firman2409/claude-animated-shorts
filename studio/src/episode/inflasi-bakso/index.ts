// "Kenapa Bakso Makin Mahal?" Naskah dan sumber: NASKAH.md
import type { Adegan, BarisNarasi, Episode, Pemain, Properti } from "../../sistem/tipe";
import { WAKTU } from "./waktu";

const D = WAKTU.map((d) => Math.round(d * 30)), JEDA = 6; // jeda napas antar baris (frame)
/** frame pada pecahan u dari baris ke-n */
const p = (n: number, u: number) => Math.round(D[n - 1] * u);
const baris = (n: number, teks: string, mulai = 0): BarisNarasi => ({ a: mulai, b: mulai + D[n - 1], teks });
const lama = (...n: number[]) => n.reduce((s, x) => s + D[x - 1] + JEDA, 0);
const orang = (siapa: string, x: number, z: number, aksi: Pemain["aksi"], bicara?: Pemain["bicara"]): Pemain => ({ siapa, rute: [{ f: 0, x, z }], aksi, bicara });
/** sepuluh tumpuk x sepuluh mangkuk = tepat seratus */
const TUMPUK: [number, number][] = [[-0.62, -0.5], [0.62, -0.5], [-1.08, -0.45], [1.08, -0.45], [-1.54, -0.4], [1.54, -0.4], [-0.85, -1.0], [0.85, -1.0], [-1.31, -0.95], [1.31, -0.95]];
const OJK = "Contoh harga: OJK, 2023";

const kait: Adegan = { id: "kait", durasi: lama(1), latar: "pasar", cahaya: "day", narasi: [baris(1, "Rp20.000 dulu bisa membeli 100 mangkuk bakso. Sekarang? Cuma satu.")],
  pemain: [orang("danu", 0, 0, [{ f: 0, ekspresi: "senang", gestur: "pegang", benda: "uang" }, { f: p(1, 0.68), ekspresi: "kaget" }, { f: p(1, 0.86), ekspresi: "cemas" }])],
  properti: TUMPUK.map(([x, z], i): Properti => i === 1 ? { jenis: "mangkuk", x, z: 0, tinggi: [[p(1, 0.66), 10], [p(1, 0.74), 1]] } : { jenis: "mangkuk", x, z, tinggi: [[p(1, 0.62) + i, 10], [p(1, 0.7) + i, 0]] }),
  kamera: [{ f: 0, jenis: "lebar", bidang: 7.6, sudut: -8, geser: [0, -0.2, 0] }, { f: 2, dur: p(1, 0.55), jenis: "lebar", bidang: 7, sudut: 2, geser: [0, -0.2, 0] }, { f: p(1, 0.74), dur: 18, jenis: "sedang", bidang: 3.6, geser: [0.25, -0.2, 0], sudut: 4 }],
  guncang: [{ f: p(1, 0.7) }], sfx: [{ f: 2, jenis: "wus" }, { f: p(1, 0.68), jenis: "dentum" }] };

const th1990: Adegan = { id: "th-1990", durasi: lama(2), latar: "kampung", cahaya: "golden", transisi: { jenis: "iris", dur: 14 },
  narasi: [baris(2, "Tahun 1990, semangkuk bakso harganya Rp200. Pak Danu bisa mentraktir satu kampung.")],
  overlay: [{ jenis: "angka", a: 10, b: lama(2), dari: 200, ke: 200, awalan: "Rp", label: "Semangkuk bakso, 1990", catatan: OJK }],
  pemain: [orang("danu", 0, 0, [{ f: 0, ekspresi: "senyumLebar", gestur: "tolakPinggang" }, { f: p(2, 0.62), ekspresi: "tertawa", gestur: "angkatTangan" }]),
    orang("sari", -1, -0.1, [{ f: 0, ekspresi: "senyum", gestur: "pegang", benda: "mangkuk" }, { f: p(2, 0.66), ekspresi: "senang" }]), orang("raka", 1, -0.1, [{ f: 0, ekspresi: "senyum", gestur: "pegang", benda: "mangkuk" }, { f: p(2, 0.7), ekspresi: "tertawa" }])],
  kamera: [{ f: 0, jenis: "data", bidang: 5.9, sudut: -6 }, { f: 4, dur: p(2, 0.9), jenis: "data", bidang: 5.5, sudut: 5 }], sfx: [{ f: 10, jenis: "pop" }, { f: p(2, 0.64), jenis: "tepuk" }] };

const th2000: Adegan = { id: "th-2000", durasi: lama(3), latar: "kampung", cahaya: "day", transisi: { jenis: "geser", dur: 12 },
  narasi: [baris(3, "Tahun 2000, harganya jadi Rp2.000. Uang yang sama tinggal cukup untuk 10 mangkuk.")],
  overlay: [{ jenis: "angka", a: 8, b: lama(3), dari: 200, ke: 2000, awalan: "Rp", label: "Semangkuk bakso, 2000", catatan: OJK }],
  pemain: [orang("danu", -0.55, 0, [{ f: 0, ekspresi: "senyum", gestur: "pegang", benda: "uang" }, { f: p(3, 0.45), ekspresi: "cemas", gestur: "pikir", benda: null, hadap: 1 }])],
  properti: [{ jenis: "mangkuk", x: 0.62, z: 0, tinggi: [[p(3, 0.45), 0], [p(3, 0.85), 10]] }],
  kamera: [{ f: 0, jenis: "data", sudut: 6, geser: [0.5, 0, 0] }, { f: 4, dur: p(3, 0.9), jenis: "data", bidang: 4.5, sudut: -4, geser: [0.5, 0, 0] }], sfx: [{ f: 14, jenis: "koin" }, { f: 26, jenis: "koin" }, { f: p(3, 0.5), jenis: "pop" }] };

const th2022: Adegan = { id: "th-2022", durasi: lama(4), latar: "pasar", cahaya: "day", transisi: { jenis: "geser", dur: 12 },
  narasi: [baris(4, "Tahun 2022, Rp20.000. Pak Danu sekarang makannya pelan-pelan.")],
  overlay: [{ jenis: "angka", a: 8, b: lama(4), dari: 2000, ke: 20000, awalan: "Rp", label: "Semangkuk bakso, 2022", catatan: OJK }],
  pemain: [orang("danu", 0, 0, [{ f: 0, ekspresi: "kaget", gestur: "pegang", benda: "mangkuk" }, { f: p(4, 0.42), ekspresi: "serius", hadap: 1 }, { f: p(4, 0.8), ekspresi: "pusing", hadap: 0 }])],
  kamera: [{ f: 0, jenis: "data", bidang: 4.4, sudut: -5 }, { f: p(4, 0.4), dur: 40, jenis: "data", bidang: 3.3, geser: [0, -0.08, 0], sudut: 3 }], sfx: [{ f: 14, jenis: "koin" }, { f: 24, jenis: "koin" }, { f: 34, jenis: "koin" }] };

const m6 = D[4] + JEDA;
const tanya: Adegan = { id: "tanya", durasi: lama(5, 6), latar: "pasar", cahaya: "day",
  narasi: [baris(5, "Bu, berarti baksonya 100 kali lebih enak, ya?"), baris(6, "Rasanya sama, Nak. Uangnya yang beda.", m6)],
  pemain: [orang("raka", -0.62, 0, [{ f: 0, ekspresi: "senyumLebar", gestur: "jelaskan", hadap: 1 }, { f: m6, ekspresi: "netral", gestur: "diam" }], [[0, D[4]]]),
    orang("sari", 0.62, 0, [{ f: 0, ekspresi: "netral", gestur: "tolakPinggang", hadap: -1 }, { f: m6, ekspresi: "serius", gestur: "pasrah", hadap: 0 }], [[m6, m6 + D[5]]])],
  properti: [{ jenis: "gerobak", x: 0.1, z: -1.1 }],
  kamera: [{ f: 0, jenis: "sedang", bidang: 4.3, sudut: -6 }, { f: m6, potong: true, jenis: "dekat", target: ["sari"], bidang: 2.1, sudut: -8 }], sfx: [{ f: m6, jenis: "pop" }] };

const NAIK = [0.12, 0.52, 0.6, 0.7];
const arti: Adegan = { id: "arti", durasi: lama(7), latar: "pasar", cahaya: "day", transisi: { jenis: "silang", dur: 10 },
  narasi: [baris(7, "Nah, kalau cuma bakso yang naik, itu belum inflasi. Tapi kalau daging, beras, dan ongkos ikut naik terus-menerus, itulah inflasi.")],
  pemain: [orang("sari", 0, 0, [{ f: 0, ekspresi: "senyum", gestur: "tunjukAtas" }, { f: p(7, 0.28), gestur: "tolakPinggang" }, { f: p(7, 0.5), ekspresi: "cemas", gestur: "pasrah" }, { f: p(7, 0.84), gestur: "jelaskan", ekspresi: "serius" }])],
  properti: (["BAKSO", "DAGING", "BERAS", "ONGKOS"] as const).map((teks, i): Properti => ({ jenis: "papan", teks, x: i % 2 ? 0.52 : -0.52, y: i < 2 ? 3.0 : 2.45, z: -0.2, lebar: 0.98, a: 4 + i * 3, naik: p(7, NAIK[i]) })),
  overlay: [],
  kamera: [{ f: 0, jenis: "data", bidang: 4.9, sudut: -5, geser: [0, 0.1, 0] }, { f: 4, dur: p(7, 0.9), jenis: "data", bidang: 4.7, sudut: 4, geser: [0, 0.1, 0] }], sfx: NAIK.map((u) => ({ f: p(7, u), jenis: "pop" as const })) };

const sebab: Adegan = { id: "sebab", durasi: lama(8), latar: "pasar", cahaya: "day", transisi: { jenis: "geser", dur: 12 },
  narasi: [baris(8, "Pemicunya bisa biaya yang naik, atau pembeli yang lebih banyak daripada barangnya.")],
  pemain: [orang("danu", -0.85, 0, [{ f: 0, ekspresi: "netral", hadap: 1 }, { f: p(8, 0.45), ekspresi: "meringis", gestur: "tunjuk" }]), orang("raka", 0.85, 0, [{ f: 0, ekspresi: "netral", hadap: -1, balik: true }, { f: p(8, 0.5), ekspresi: "serius", gestur: "tunjuk" }])],
  properti: [{ jenis: "gerobak", x: 0, z: -0.95 }, { jenis: "mangkuk", x: 0.3, y: 1.07, z: -0.75, tinggi: [[p(8, 0.4), 3], [p(8, 0.62), 1]] },
    { jenis: "papan", teks: "BIAYA", x: -0.55, y: 2.75, z: -0.2, lebar: 1.02, a: p(8, 0.1), naik: p(8, 0.26) }, { jenis: "papan", teks: "PEMBELI", x: 0.55, y: 2.75, z: -0.2, lebar: 1.02, a: p(8, 0.44), naik: p(8, 0.6) }],
  kamera: [{ f: 0, jenis: "data", bidang: 5.1, sudut: 5 }, { f: 4, dur: p(8, 0.9), jenis: "data", bidang: 4.8, sudut: -4 }], sfx: [{ f: p(8, 0.26), jenis: "pop" }, { f: p(8, 0.6), jenis: "pop" }] };

const depan: Adegan = { id: "depan", durasi: lama(9), latar: "kampung", cahaya: "day", transisi: { jenis: "silang", dur: 10 },
  narasi: [baris(9, "Sekarang inflasi kita sekitar 3% setahun. Kelihatannya kecil. Tapi kalau bakso naik secepat itu, 10 tahun lagi harganya hampir Rp27.000.")],
  overlay: [{ jenis: "angka", a: 6, b: p(9, 0.44), dari: 0, ke: 3, awalan: "± ", akhiran: "%", label: "Inflasi setahun", catatan: "3,01%: BPS, November 2026" },
    { jenis: "grafik", a: p(9, 0.46), b: lama(9), judul: "Kalau bakso naik 3% per tahun", awalan: "Rp", data: [{ label: "Harga awal", nilai: 20000 }, { label: "10 tahun lagi", nilai: 26900 }], catatan: "Simulasi, bukan ramalan" }],
  pemain: [orang("danu", 0, 0, [{ f: 0, ekspresi: "netral", gestur: "tunjukAtas" }, { f: p(9, 0.28), ekspresi: "lega", gestur: "pasrah" }, { f: p(9, 0.5), ekspresi: "netral", gestur: "pikir" }, { f: p(9, 0.84), ekspresi: "kaget", gestur: "angkatTangan" }])],
  kamera: [{ f: 0, jenis: "data", sudut: -5 }, { f: 4, dur: p(9, 0.9), jenis: "data", sudut: 4 }], sfx: [{ f: 6, jenis: "pop" }, { f: p(9, 0.46), jenis: "wus" }, { f: p(9, 0.84), jenis: "dentum" }] };

const inti: Adegan = { id: "inti", durasi: lama(10), latar: "kampung", cahaya: "golden", transisi: { jenis: "geser", dur: 12 },
  narasi: [baris(10, "Jadi, uang yang diam di laci jumlahnya tetap. Yang menyusut baksonya.")],
  pemain: [orang("danu", -0.95, -0.1, [{ f: 0, ekspresi: "senyum", gestur: "tunjuk", hadap: 1 }, { f: p(10, 0.62), ekspresi: "cemas", gestur: "pasrah" }])],
  properti: [{ jenis: "laci", x: 0.45, z: 0, buka: p(10, 0.14) }, { jenis: "mangkuk", x: 0.45, y: 0.9, z: 0, tinggi: [[0, 1]], skala: [[p(10, 0.6), 1.7], [p(10, 0.92), 0.5]] }],
  kamera: [{ f: 0, jenis: "sedang", bidang: 4.9, geser: [1.0, -0.1, 0], sudut: 6 }, { f: 6, dur: p(10, 0.55), jenis: "sedang", bidang: 4.8, geser: [0.95, -0.25, 0], naik: 2.3, sudut: 2 }], sfx: [{ f: p(10, 0.14), jenis: "wus" }, { f: p(10, 0.62), jenis: "pop" }] };

const m12 = D[10] + JEDA, akhir = m12 + D[11];
const tutup: Adegan = { id: "tutup", durasi: akhir + 26, latar: "pasar", cahaya: "day", transisi: { jenis: "silang", dur: 10 },
  narasi: [baris(11, "Kalau begitu, saya pesan untuk 10 tahun lagi, Bu!"), baris(12, "Boleh. Bayarnya harga 10 tahun lagi, ya.", m12)],
  pemain: [orang("raka", -0.62, 0, [{ f: 0, ekspresi: "senang", gestur: "tunjukAtas" }, { f: m12, ekspresi: "senyum", gestur: "diam", hadap: 1 }, { f: akhir - 4, ekspresi: "kaget", gestur: "angkatTangan", hadap: 0 }], [[0, D[10]]]),
    orang("sari", 0.62, 0, [{ f: 0, ekspresi: "netral", hadap: -1 }, { f: m12, ekspresi: "senyumLebar", gestur: "jelaskan", hadap: 0 }], [[m12, akhir]])],
  properti: [{ jenis: "gerobak", x: 0.1, z: -1.1 }],
  kamera: [{ f: 0, jenis: "sedang", bidang: 4.2, sudut: 5 }, { f: m12, potong: true, jenis: "dekat", target: ["sari"], bidang: 2.1, sudut: -8 }, { f: akhir - 6, potong: true, jenis: "data", bidang: 4.6, sudut: 0 }],
  guncang: [{ f: akhir - 4 }], sfx: [{ f: m12, jenis: "pop" }, { f: akhir - 4, jenis: "dentum" }]};

/** CTA: pertanyaan yang mudah dijawab + ajakan mengikuti */
const ajakan: Adegan = { id: "ajakan", durasi: D[12] + 24, latar: "kampung", cahaya: "golden", transisi: { jenis: "geser", dur: 12 },
  narasi: [baris(13, "Dulu semangkuk bakso berapa di kotamu? Tulis di komentar, dan ikuti Cerita Market!")],
  overlay: [{ jenis: "cta", a: 6, b: D[12] + 24, tanya: "Dulu semangkuk bakso berapa di kotamu?" }],
  pemain: [orang("danu", -0.98, 0.1, [{ f: 0, ekspresi: "senyum", gestur: "pegang", benda: "mangkuk" }]), orang("sari", 0, -0.2, [{ f: 0, ekspresi: "senyumLebar", gestur: "tunjukAtas" }, { f: p(13, 0.6), ekspresi: "senang", gestur: "lambai" }]),
    orang("raka", 0.98, 0.1, [{ f: 0, ekspresi: "senang", gestur: "tunjukAtas" }, { f: p(13, 0.6), ekspresi: "tertawa", gestur: "angkatTangan" }])],
  kamera: [{ f: 0, jenis: "data", bidang: 5.6, sudut: -5, geser: [0, 0.3, 0] }, { f: 4, dur: p(13, 0.9), jenis: "data", bidang: 5.4, sudut: 4, geser: [0, 0.3, 0] }], sfx: [{ f: 6, jenis: "pop" }, { f: 28, jenis: "koin" }, { f: p(13, 0.62), jenis: "tepuk" }] };

export const inflasiBakso: Episode = { id: "inflasi-bakso", judul: "Kenapa Bakso Makin Mahal?", karakter: ["danu", "raka", "sari"], musik: { suasana: "hangat", db: -3 },
  // adegan di sini panjang, jadi dorongan kamera bawaan dikecilkan supaya tokoh tidak terpotong
  adegan: [kait, th1990, th2000, th2022, tanya, arti, sebab, depan, inti, tutup, ajakan].map((a) => ({ ...a, kamera: a.kamera.map((k) => ({ dorong: 0.0004, ...k })) })) };
