// Properti 3D selain koin: mangkuk bakso, gerobak, papan tulisan, dan meja berlaci uang.
// Tiap properti dibuat sekali per adegan, lalu ditata ulang sebagai fungsi dari frame.
import * as THREE from "three";
import { Batch, V, boxGeo, lam } from "../mesin/skill/build";
import { ctex } from "../mesin/skill/paint";
import { MEREK } from "./merek";
import { jepit, luncur } from "./hitung";
import type { Adegan, Properti } from "./tipe";

const polos = (hex: string) => lam("polos" + hex, () => ({ color: hex }));
/** tulisan harus terbaca di tempat teduh juga, jadi tidak ikut cahaya */
const terang = (map: THREE.Texture) => new THREE.MeshBasicMaterial({ map, fog: false });
const nilai = (k: [number, number][], f: number) => {
  let n = k[0][1];
  for (let j = 1; j < k.length; j++) { const [a, x] = k[j - 1], [b, y] = k[j]; if (f >= a) n = x + (y - x) * jepit((f - a) / Math.max(1, b - a)); }
  return n;
};
const lenting = (u: number) => { const x = jepit(u); return Math.max(0.001, 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2); };
const bayangan = (g: THREE.Object3D) => { g.traverse((o) => { if (o instanceof THREE.Mesh) { o.castShadow = o.receiveShadow = true; o.frustumCulled = false; } }); return g; };

const LANGKAH = 0.1, MAKS = 40;
const profil = (r: [number, number][]) => new THREE.LatheGeometry(r.map(([x, y]) => new THREE.Vector2(x, y)), 28);
const MANGKUK = profil([[0.001, 0], [0.1, 0], [0.1, 0.03], [0.17, 0.09], [0.21, 0.19], [0.195, 0.19], [0.155, 0.1], [0.001, 0.05]]);
const PITA = profil([[0.187, 0.115], [0.213, 0.165], [0.205, 0.165]]);
const isiMangkuk = () => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.012, 28).translate(0, 0.168, 0), polos("#d99a4e")));
  for (const [x, z, r] of [[-0.08, 0.03, 0.062], [0.07, 0.06, 0.058], [0.01, -0.07, 0.066]]) g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12).translate(x, 0.185, z), polos("#a8714f")));
  for (const [x, z] of [[-0.02, 0.1], [0.12, -0.03], [-0.12, -0.05]]) g.add(new THREE.Mesh(boxGeo(V(x - 0.022, 0.175, z - 0.012), V(x + 0.022, 0.187, z + 0.012)), polos("#5fa345")));
  return g;
};
type Rakit = { g: THREE.Object3D; tata: (f: number) => void };

const mangkuk = (p: Extract<Properti, { jenis: "mangkuk" }>): Rakit => {
  const g = new THREE.Group(), isi = isiMangkuk(), m = new THREE.Matrix4();
  const badan = [new THREE.InstancedMesh(MANGKUK, lam("mangkuk", () => ({ color: "#f7f2e6", side: THREE.DoubleSide })), MAKS), new THREE.InstancedMesh(PITA, lam("pitaMangkuk", () => ({ color: "#d8503a", side: THREE.DoubleSide })), MAKS)];
  g.add(...badan, isi); g.position.set(p.x, p.y ?? 0, p.z);
  return { g, tata: (f) => {
    const n = nilai(p.tinggi, f), utuh = Math.min(MAKS, Math.ceil(n - 1e-6)), sisa = n - Math.floor(n);
    for (let j = 0; j < utuh; j++) m.identity().setPosition(0.012 * Math.sin(j * 2.3 + p.x * 9), LANGKAH * j, 0.012 * Math.cos(j * 3.1)), badan.forEach((b) => b.setMatrixAt(j, m));
    badan.forEach((b) => { b.count = utuh; b.instanceMatrix.needsUpdate = true; });
    isi.position.set(0.012 * Math.sin((utuh - 1) * 2.3 + p.x * 9), LANGKAH * (utuh - 1), 0.012 * Math.cos((utuh - 1) * 3.1));
    g.visible = utuh > 0; g.scale.setScalar((p.skala ? nilai(p.skala, f) : 1) * (utuh === 1 && sisa > 1e-6 ? 0.4 + 0.6 * luncur(sisa) : 1));
  } };
};

const papan = (p: Extract<Properti, { jenis: "papan" }>): Rakit => {
  const g = new THREE.Group(), w = p.lebar ?? 0.86, h = 0.44;
  const muka = (naik: boolean) => new THREE.Mesh(new THREE.PlaneGeometry(w - 0.05, h - 0.05).translate(0, 0, 0.031), terang(ctex(`papan|${p.teks}|${w}|${naik}`, Math.round(w * 600), Math.round(h * 600), (c) => {
    const W = Math.round(w * 600), H = Math.round(h * 600), ruang = naik ? 84 : 0;
    c.fillStyle = naik ? "#d8503a" : MEREK.krem; c.fillRect(0, 0, W, H);
    c.fillStyle = naik ? "#ffffff" : MEREK.teks; c.textAlign = "center"; c.textBaseline = "middle";
    let s = 120; do { s -= 4; c.font = `800 ${s}px ${MEREK.font}`; } while (c.measureText(p.teks).width > W - 50 - ruang && s > 30);
    c.fillText(p.teks, (W - ruang) / 2, H / 2 + s * 0.06);
    if (naik) { const x = W - 66, y = H / 2; c.beginPath(); for (const [a, b] of [[0, -72], [46, -14], [18, -14], [18, 66], [-18, 66], [-18, -14], [-46, -14]]) c.lineTo(x + a, y + b); c.fill(); }
  })));
  const biasa = muka(false), merah = muka(true);
  g.add(new THREE.Mesh(boxGeo(V(-w / 2, -h / 2, -0.03), V(w / 2, h / 2, 0.03)), polos("#8a5a38")), biasa, merah);
  return { g, tata: (f) => {
    const a = p.a ?? -99, naik = p.naik ?? Infinity, u = f - naik, sudah = u >= 0;
    g.visible = f >= a; biasa.visible = !sudah; merah.visible = sudah;
    g.scale.setScalar(lenting((f - a + 1) / 9) * (sudah ? 1 + 0.16 * Math.max(0, 1 - u / 12) : 1));
    g.position.set(p.x, p.y + (sudah ? 0.12 * luncur(u / 8) : 0), p.z);
  } };
};

const gerobak = (p: Extract<Properti, { jenis: "gerobak" }>): Rakit => {
  const g = new THREE.Group(), b = new Batch(), m = new THREE.Matrix4();
  b.add(boxGeo(V(-0.8, 0.38, -0.36), V(0.8, 1.0, 0.36)), polos("#2f8f83"), m); b.add(boxGeo(V(-0.86, 1.0, -0.42), V(0.86, 1.07, 0.42)), polos("#f2dfb6"), m);
  for (const x of [-0.76, 0.76]) for (const z of [-0.34, 0.34]) b.add(boxGeo(V(x - 0.03, 1.07, z - 0.03), V(x + 0.03, 2.12, z + 0.03)), polos("#7a4f33"), m);
  b.add(boxGeo(V(-0.98, 2.12, -0.55), V(0.98, 2.2, 0.55)), polos("#d8503a"), m); b.add(boxGeo(V(-0.98, 1.9, 0.52), V(0.98, 2.14, 0.56)), polos("#f7efdd"), m);
  b.add(new THREE.CylinderGeometry(0.22, 0.22, 0.36, 24).translate(-0.42, 1.25, 0), polos("#aeb9c4"), m); b.add(new THREE.CylinderGeometry(0.24, 0.24, 0.04, 24).translate(-0.42, 1.45, 0), polos("#8a97a6"), m); b.add(new THREE.SphereGeometry(0.04, 12, 8).translate(-0.42, 1.5, 0), polos("#33414f"), m);
  for (const x of [-0.5, 0.5]) for (const z of [-0.42, 0.42]) { b.add(new THREE.CylinderGeometry(0.28, 0.28, 0.06, 24).rotateX(Math.PI / 2).translate(x, 0.28, z), polos("#4a3a34"), m); b.add(new THREE.CylinderGeometry(0.1, 0.1, 0.08, 16).rotateX(Math.PI / 2).translate(x, 0.28, z), polos("#f0b52e"), m); }
  b.build(g);
  const teks = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.46).translate(0, 0.69, 0.365), terang(ctex("teksGerobak", 780, 276, (c) => {
    c.fillStyle = MEREK.krem; c.fillRect(0, 0, 780, 276); c.fillStyle = "#d8503a"; c.textAlign = "center"; c.textBaseline = "middle"; c.font = `800 200px ${MEREK.font}`; c.fillText("BAKSO", 390, 150);
  })));
  g.add(teks); g.position.set(p.x, 0, p.z); g.rotation.y = p.putar ?? 0;
  return { g, tata: () => {} };
};

/** meja kecil dengan laci yang meluncur terbuka berisi uang */
const laci = (p: Extract<Properti, { jenis: "laci" }>): Rakit => {
  const g = new THREE.Group(), b = new Batch(), m = new THREE.Matrix4(), kayu = polos("#b98552"), tua = polos("#8a5a38");
  b.add(boxGeo(V(-0.75, 0.82, -0.32), V(0.75, 0.9, 0.32)), kayu, m); b.add(boxGeo(V(-0.7, 0.5, -0.3), V(0.7, 0.54, 0.28)), tua, m);
  for (const x of [-0.7, 0.64]) b.add(boxGeo(V(x, 0, -0.3), V(x + 0.06, 0.82, 0.28)), tua, m);
  b.build(g);
  const l = new THREE.Group(), bl = new Batch();
  bl.add(boxGeo(V(-0.6, 0.55, 0.26), V(0.6, 0.8, 0.32)), kayu, m); bl.add(boxGeo(V(-0.6, 0.55, -0.24), V(0.6, 0.58, 0.26)), tua, m);
  for (const x of [-0.6, 0.57]) bl.add(boxGeo(V(x, 0.58, -0.24), V(x + 0.03, 0.74, 0.26)), tua, m);
  bl.add(new THREE.SphereGeometry(0.04, 14, 10).translate(0, 0.68, 0.35), polos("#f0b52e"), m);
  for (const [i, x] of [-0.34, 0, 0.34].entries()) { bl.add(boxGeo(V(x - 0.15, 0.58, -0.1), V(x + 0.15, 0.79, 0.2)), polos("#6fbf73"), m); bl.add(boxGeo(V(x - 0.04, 0.58, -0.104), V(x + 0.04, 0.797 + i * 1e-3, 0.206)), polos("#f7efdd"), m); }
  bl.build(l); g.add(l); g.position.set(p.x, 0, p.z);
  return { g, tata: (f) => { l.position.z = 0.5 * luncur((f - p.buka) / 16); } };
};

export class LapisProperti {
  private isi = new Map<Adegan, Rakit[]>();
  constructor(private induk: THREE.Object3D) {}
  tata(ad: Adegan, f: number) {
    if (!this.isi.has(ad)) this.isi.set(ad, (ad.properti ?? []).flatMap((p) => {
      const r = p.jenis === "mangkuk" ? mangkuk(p) : p.jenis === "papan" ? papan(p) : p.jenis === "gerobak" ? gerobak(p) : p.jenis === "laci" ? laci(p) : null;
      if (!r) return [];
      const luar = new THREE.Group(); luar.add(bayangan(r.g)); this.induk.add(luar); return [{ g: luar, tata: r.tata }];
    }));
    for (const [a, rs] of this.isi) for (const r of rs) { r.g.visible = a === ad; if (a === ad) r.tata(f); }
  }
}
