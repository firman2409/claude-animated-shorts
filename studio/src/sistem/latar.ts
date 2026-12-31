// Latar 3D yang bisa dipakai ulang. Panggung pemain: x -2..2, z -1..1; kamera datang dari z positif,
// jadi jangan menaruh benda di x -3..3, z 1.5..14. Semua bahan lewat lam() supaya memakai cahaya dua nada milik skill.
import * as THREE from "three";
import { Batch, V, boxGeo, lam, quad, tri, prop } from "../mesin/skill/build";
import { cobbleHD, facadeHD, grassHD, roofHD, beam, ctex } from "../mesin/skill/paint";
import type { NamaLatar } from "./tipe";

const M4 = () => new THREE.Matrix4();
const polos = (hex: string) => lam("polos" + hex, () => ({ color: hex }));
const kayu = () => lam("wood", () => ({ map: beam() }));
const bidang = (x0: number, x1: number, z0: number, z1: number, ubin: number, y = 0) =>
  quad(V(x0, y, z1), V(x1, y, z1), V(x1, y, z0), V(x0, y, z0), (x1 - x0) / ubin, (z1 - z0) / ubin);

/** rumah satu lantai beratap limasan; muka menghadap +z lokal */
const GAYA = [
  { wall: "#efdcb8", shutter: "#2f7f86", atap: "#c9684a" }, { wall: "#bcd3c2", shutter: "#8a5332", atap: "#b85c44" },
  { wall: "#e9b98a", shutter: "#3f6fb5", atap: "#c9684a" }, { wall: "#e6d3a4", shutter: "#b8503f", atap: "#a9563f" },
];
export const rumah = (b: Batch, x: number, z: number, yaw: number, w: number, d: number, gaya: number, h = 3.3) => {
  const g = GAYA[gaya % GAYA.length], m = M4().makeRotationY(yaw).setPosition(x, 0, z), hw = w / 2, hd = d / 2, o = 0.75, rh = 1.9;
  const muka = lam(`muka${gaya % 4}_${w}`, () => ({ map: facadeHD(`muka${gaya % 4}_${w}`, w, h, { wall: g.wall, shutter: g.shutter, door: true }) }));
  const sisi = lam(`sisi${gaya % 4}_${d}`, () => ({ map: facadeHD(`sisi${gaya % 4}_${d}`, d, h, { wall: g.wall, shutter: g.shutter }) }));
  const atap = lam("atap" + g.atap, () => ({ map: roofHD(g.atap), side: THREE.DoubleSide }));
  b.add(quad(V(-hw, 0, hd), V(hw, 0, hd), V(hw, h, hd), V(-hw, h, hd)), muka, m);
  b.add(quad(V(-hw, 0, -hd), V(-hw, 0, hd), V(-hw, h, hd), V(-hw, h, -hd)), sisi, m);
  b.add(quad(V(hw, 0, hd), V(hw, 0, -hd), V(hw, h, -hd), V(hw, h, hd)), sisi, m);
  const X = hw + o, Z = hd + o, y = h - 0.2, r = Math.max(0.3, hw - hd), A = V(-X, y, Z), B = V(X, y, Z), C = V(X, y, -Z), D = V(-X, y, -Z), P = V(-r, h + rh, 0), Q = V(r, h + rh, 0);
  b.add(quad(A, B, Q, P, w / 4, 1), atap, m); b.add(quad(C, D, P, Q, w / 4, 1), atap, m);
  b.add(tri(B, C, Q), atap, m); b.add(tri(D, A, P), atap, m);
  b.add(boxGeo(V(-X, y - 0.14, Z - 0.1), V(X, y + 0.02, Z + 0.02)), polos("#f2e6cc"), m); // lisplang
  b.add(boxGeo(V(-hw - 0.1, 0, hd), V(hw + 0.1, 0.16, hd + 0.9)), polos("#c9bba4"), m);   // teras
  for (const s of [-1, 1]) b.add(new THREE.CylinderGeometry(0.09, 0.09, h - 0.3, 10).translate(s * (hw - 0.2), (h - 0.3) / 2 + 0.1, hd + 0.6), polos("#f2e6cc"), m);
};

const kainGaris = (col: string) => ctex("kain" + col, 512, 128, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f7efdd" : col; g.fillRect(i * 64, 0, 64, 128); }
  g.fillStyle = "rgba(60,30,30,0.14)"; g.fillRect(0, 100, 512, 28);
});
const rumbai = (col: string) => ctex("rumbai" + col, 512, 64, (g) => {
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#f7efdd" : col; g.fillRect(i * 64, 0, 64, 34); g.beginPath(); g.arc(i * 64 + 32, 34, 31, 0, Math.PI); g.fill(); }
});
const bola = new THREE.SphereGeometry(1, 12, 9);
const buah = (b: Batch, m: THREE.Matrix4, x: number, y: number, z: number, w: number, d: number, col: string, r = 0.085) => {
  const mat = polos(col);
  for (let i = 0; i * r * 1.9 < w; i++) for (let j = 0; j * r * 1.9 < d; j++)
    b.add(bola, mat, m.clone().multiply(M4().makeScale(r, r, r).setPosition(x + (i + 0.5) * r * 1.9 - w / 2, y + r * 0.4 + ((i + j) % 2) * r * 0.35, z + (j + 0.5) * r * 1.9 - d / 2)));
};
/** kios pasar beratap kain garis, meja, dan dagangan */
export const kios = (b: Batch, x: number, z: number, warna: string, isi: string[], yaw = 0) => {
  const m = M4().makeRotationY(yaw).setPosition(x, 0, z), w = 2.9, hw = w / 2;
  for (const sx of [-1, 1]) for (const [zz, h] of [[0.75, 2.35], [-0.75, 2.8]] as const) b.add(new THREE.CylinderGeometry(0.05, 0.05, h, 8).translate(sx * (hw - 0.08), h / 2, zz), polos("#7a4f33"), m);
  const kain = lam("kain" + warna, () => ({ map: kainGaris(warna), side: THREE.DoubleSide }));
  b.add(quad(V(-hw - 0.15, 2.3, 1.05), V(hw + 0.15, 2.3, 1.05), V(hw + 0.15, 2.95, -0.95), V(-hw - 0.15, 2.95, -0.95)), kain, m);
  b.add(quad(V(-hw - 0.15, 1.98, 1.06), V(hw + 0.15, 1.98, 1.06), V(hw + 0.15, 2.32, 1.06), V(-hw - 0.15, 2.32, 1.06)), lam("rumbai" + warna, () => ({ map: rumbai(warna), side: THREE.DoubleSide, alphaTest: 0.5 })), m);
  b.add(boxGeo(V(-hw + 0.1, 0, -0.35), V(hw - 0.1, 0.82, 0.5)), polos("#e3b57c"), m);
  for (const t of [0.27, 0.54]) b.add(boxGeo(V(-hw + 0.1, t, 0.5), V(hw - 0.1, t + 0.03, 0.52)), polos("#a8744a"), m);
  b.add(boxGeo(V(-hw, 0.82, -0.45), V(hw, 0.9, 0.62)), polos("#b98552"), m);
  const n = isi.length, lw = (w - 0.3) / n;
  isi.forEach((c, i) => {
    const cx = -hw + 0.15 + lw * (i + 0.5);
    b.add(boxGeo(V(cx - lw / 2 + 0.05, 0.9, -0.3), V(cx + lw / 2 - 0.05, 1.06, 0.45)), polos("#d3a56a"), m);
    buah(b, m, cx, 1.08, 0.08, lw - 0.16, 0.62, c);
  });
};
const karung = (b: Batch, x: number, z: number, s = 1) => {
  b.add(bola, polos("#dcc8a0"), M4().makeScale(0.3 * s, 0.4 * s, 0.27 * s).setPosition(x, 0.36 * s, z));
  b.add(new THREE.CylinderGeometry(0.2 * s, 0.23 * s, 0.12 * s, 14), polos("#c9b184"), M4().setPosition(x, 0.72 * s, z));
  b.add(bola, polos("#fbf7ec"), M4().makeScale(0.18 * s, 0.09 * s, 0.18 * s).setPosition(x, 0.78 * s, z));
};
const lampu = (b: Batch, x: number, z: number) => {
  b.add(new THREE.CylinderGeometry(0.05, 0.08, 3.4, 10).translate(x, 1.7, z), polos("#3d5a60"));
  b.add(new THREE.CylinderGeometry(0.2, 0.12, 0.38, 8).translate(x, 3.55, z), polos("#ffe7a8"));
  b.add(new THREE.ConeGeometry(0.3, 0.2, 8).translate(x, 3.84, z), polos("#3d5a60"));
};
const pohon = (b: Batch, jenis: string, x: number, z: number, h: number) => prop(b, {}, jenis, x, 0, z, h);

const pasar = (b: Batch) => {
  b.add(bidang(-60, 60, -9, 40, 4), lam("cobbleHD", () => ({ map: cobbleHD() })));
  b.add(bidang(-400, 400, -400, -9, 8, -0.01), lam("grassHD", () => ({ map: grassHD() })));
  kios(b, -3.5, -3.4, "#d8503a", ["#d8412f", "#6aa83c", "#f0a030"], 0.12);
  kios(b, 0.1, -4.0, "#2f7f86", ["#f2c53d", "#8d4a9e", "#7fb84a"]);
  kios(b, 3.7, -3.4, "#e09a2b", ["#e07a2c", "#d8412f", "#5e9c3a"], -0.12);
  kios(b, -7.4, -2.6, "#4f8a5a", ["#f0a030", "#6aa83c"], 0.35); kios(b, 7.6, -2.6, "#c9506b", ["#6aa83c", "#d8412f"], -0.35);
  karung(b, -1.75, -2.5); karung(b, -1.2, -2.75, 0.85); karung(b, 2.0, -2.5, 0.95);
  rumah(b, -11, -13, 0.1, 9, 6, 0); rumah(b, -0.6, -14.5, 0, 9, 6, 2); rumah(b, 10.5, -13, -0.1, 9, 6, 1);
  rumah(b, -21, -9, 0.6, 9, 6, 3); rumah(b, 21, -9, -0.6, 9, 6, 0);
  for (const [j, x, z, h] of [["tree_oak", -5.8, -11, 6.5], ["tree_fat", 5.0, -11.5, 6], ["tree_oak", 15.5, -14, 7.5], ["tree-high-round", -16.4, -13, 8]] as const) pohon(b, j, x, z, h);
};
const kampung = (b: Batch) => {
  b.add(bidang(-400, 400, -400, 60, 6, -0.01), lam("grassHD", () => ({ map: grassHD() })));
  b.add(bidang(-60, 60, -1.9, 4.2, 4, 0.005), lam("cobbleHD", () => ({ map: cobbleHD() })));
  b.add(boxGeo(V(-60, 0, -2.15), V(60, 0.14, -1.9)), polos("#d9cdb8"));
  rumah(b, -6.6, -9.5, 0.05, 8, 6, 1); rumah(b, 4.4, -10, -0.03, 9, 6, 0); rumah(b, 16, -9, -0.15, 8, 6, 2); rumah(b, -17.5, -9, 0.15, 8, 6, 3);
  for (const x of [-10.5, -7, -3.5, 3.5, 7, 10.5]) prop(b, {}, "hedge", x, 0, -3.6, 0.85);
  for (const [j, x, z, h] of [["tree_oak", -1.4, -8.5, 6.2], ["tree_fat", 10.4, -7.5, 5.4], ["tree-high-round", -12, -7, 7.5], ["tree_oak", 22.5, -12, 8]] as const) pohon(b, j, x, z, h);
  pohon(b, "plant_bush", -1.6, -4.0, 0.9); pohon(b, "plant_bush", 1.5, -4.1, 0.75);
  lampu(b, -2.7, -2.6); lampu(b, 6.4, -2.6);
  // bangku taman
  b.add(boxGeo(V(2.0, 0.42, -2.95), V(3.9, 0.5, -2.45)), kayu()); b.add(boxGeo(V(2.0, 0.68, -3.0), V(3.9, 1.0, -2.93)), kayu());
  for (const x of [2.15, 3.68]) b.add(boxGeo(V(x, 0, -2.95), V(x + 0.09, 0.95, -2.5)), polos("#3d5a60"));
};
const PEMBUAT: Record<NamaLatar, (b: Batch) => void> = { pasar, kampung };
/** matahari senja (derajat relatif kamera): cukup tinggi supaya deretan rumah tidak menutup semua cahaya */
export const MATAHARI: Record<NamaLatar, Partial<Record<"day" | "golden", { az: number; el: number }>>> = {
  pasar: { golden: { az: -112, el: 24 } }, kampung: { golden: { az: -112, el: 24 } },
};
export const buatLatar = (n: NamaLatar) => { const g = new THREE.Group(), b = new Batch(); PEMBUAT[n](b); b.build(g); return g; };
