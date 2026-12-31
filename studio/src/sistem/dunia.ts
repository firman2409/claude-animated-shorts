// Satu dunia three.js per kanvas: langit, cahaya, latar, properti, dan pemain. update() menata semuanya untuk satu frame.
// Langit, cahaya, dan bayangan kontak diadaptasi dari templates/bridge/world.ts dan cast.ts milik skill.
import * as THREE from "three";
import { LIGHTS, LOOK } from "../mesin/skill/lights";
import { TONE, CHAR, untone } from "../mesin/skill/shade";
import { NOINK } from "../mesin/skill/ink";
import { cardShade, blobMaterial, CARD_K } from "../mesin/skill/cardshade";
import { cloudHD } from "../mesin/skill/paint";
import { lam } from "../mesin/skill/build";
import { Pen, bodyFront, bodySide, fxShadow, fxContact, type Expr, type FrontOpts, type Lengan, type MulutBicara } from "../mesin/skill/toon";
import type { Adegan, Ekspresi, Gestur, NamaLatar, Pemain } from "./tipe";
import { FPS } from "./tipe";
import { karakter } from "./karakter";
import { acak, jepit, kameraPada, luncur, posisi, sikap } from "./hitung";
import { MATAHARI, buatLatar } from "./latar";
import { LapisProperti } from "./properti";

const EKSPRESI: Record<Ekspresi, Expr> = {
  netral: "neutral", serius: "stern", senyum: "smile", senyumLebar: "smile_closed", senang: "grin", tertawa: "laugh", bersiul: "whistle",
  cemas: "nervous", kaget: "shock", lega: "relief", pusing: "dazed", meringis: "pained",
};
const DIAM: Lengan = [0.12, 0.45, 0.14, 0.92];
/** [tangan kiri layar, tangan kanan layar]: siku lalu tangan, relatif bahu, satuan tinggi kepala */
const GESTUR: Record<Gestur, [Lengan, Lengan]> = {
  diam: [DIAM, DIAM],
  jelaskan: [[0.26, 0.42, 0.5, 0.3], [0.3, 0.38, 0.6, 0.1]],
  tunjuk: [DIAM, [0.38, 0.12, 0.74, -0.08]],
  tunjukAtas: [DIAM, [0.36, 0.0, 0.46, -0.52]],
  angkatTangan: [[0.4, -0.06, 0.52, -0.58], [0.4, -0.06, 0.52, -0.58]],
  pikir: [[0.14, 0.42, -0.36, 0.42], [0.22, 0.4, -0.2, 0.02]],
  pegang: [DIAM, [0.24, 0.44, 0.38, 0.16]],
  lambai: [DIAM, [0.4, -0.02, 0.5, -0.56]],
  tolakPinggang: [[0.42, 0.36, 0.08, 0.68], [0.42, 0.36, 0.08, 0.68]],
  pasrah: [[0.3, 0.42, 0.58, 0.3], [0.3, 0.42, 0.58, 0.3]],
};
const q = (v: number, n = 60) => Math.round(v * n) / n;
const SU = 0.00216; // meter per satuan gambar (600 x 1000)
const BADAN = (() => { const g = new THREE.PlaneGeometry(600 * SU, 1000 * SU); g.translate(0, (975 - 500) * SU, 0); return g; })();
const KARTU = new THREE.PlaneGeometry(1, 1);
const kosong = () => { const c = document.createElement("canvas"); c.width = c.height = 2; return new THREE.CanvasTexture(c); };

/** pemain = satu papan bergambar yang digambar ulang hanya saat posenya berubah */
class Papan {
  mesh: THREE.Mesh; private mat: THREE.MeshLambertMaterial; private dmat: THREE.MeshDepthMaterial;
  private cv = document.createElement("canvas"); private tex: THREE.CanvasTexture | null = null; private kunci = "";
  readonly tapak: THREE.Mesh; readonly ekor: THREE.Mesh;
  constructor(induk: THREE.Object3D, tapak: THREE.Material, ekor: THREE.Material) {
    const kos = kosong();
    this.mat = cardShade(new THREE.MeshLambertMaterial({ map: kos, alphaTest: 0.5, side: THREE.DoubleSide }));
    this.dmat = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: kos, alphaTest: 0.5, side: THREE.DoubleSide });
    this.mesh = new THREE.Mesh(BADAN, this.mat);
    this.mesh.customDepthMaterial = this.dmat; this.mesh.receiveShadow = true; this.mesh.renderOrder = 1; this.mesh.layers.set(NOINK);
    this.mesh.onBeforeRender = (r) => { const rt = r.getRenderTarget(); CARD_K.uPx.value = (rt ? rt.height : r.domElement.height) / 1920; };
    this.tapak = new THREE.Mesh(KARTU, tapak); this.ekor = new THREE.Mesh(KARTU, ekor);
    for (const m of [this.tapak, this.ekor]) { m.layers.set(NOINK); m.renderOrder = 0.5; }
    induk.add(this.mesh, this.tapak, this.ekor);
  }
  gambar(kunci: string, k: number, draw: (p: Pen) => void) {
    kunci = `${k}|${kunci}`;
    if (kunci === this.kunci) return;
    const w = Math.round(600 * k), h = Math.round(1000 * k);
    if (this.cv.width !== w || !this.tex) {
      this.cv.width = w; this.cv.height = h; this.tex?.dispose();
      this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 8;
      this.mat.map = this.dmat.map = this.tex;
    }
    const g = this.cv.getContext("2d")!;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(k, 0, 0, k, 0, 0);
    draw(new Pen(g)); this.tex.needsUpdate = true; this.kunci = kunci;
  }
  tampil(v: boolean) { this.mesh.visible = this.tapak.visible = this.ekor.visible = v; }
}
const texBayang = (w: number, h: number, draw: (p: Pen) => void) => {
  const c = document.createElement("canvas"); c.width = w; c.height = h; draw(new Pen(c.getContext("2d")!));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; return blobMaterial(t);
};

/** kelopak 0 buka .. 1 tutup: kedip 4 frame tiap 0,8-2,5 detik, plus kedip yang menutupi pergantian ekspresi */
const kelopak = (f: number, benih: number, ganti: number) => {
  const L = [0.5, 1, 1, 0.5], g = f - ganti + 1;
  if (ganti > 0 && g >= 0 && g < 4) return L[g];
  let s = Math.round(-60 * acak(benih, 9));
  for (let n = 0; s <= f && n < 400; n++) { const k = f - s; if (k >= 0 && k < 4) return L[k]; s += Math.round(24 + 50 * acak(benih * 31 + n, 13)); }
  return 0;
};
const mulut = (p: Pemain, f: number, benih: number): MulutBicara | undefined => {
  if (!p.bicara?.some(([a, b]) => f >= a && f < b)) return undefined;
  const M: MulutBicara[] = ["o", "grin", "dash", "grin", "o"];
  return M[Math.floor(acak(Math.floor(f / 3), benih) * M.length)];
};

const cakram = (r: number, halo: boolean) => {
  const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d")!, gr = g.createRadialGradient(128, 128, halo ? 0 : 116, 128, 128, 128);
  gr.addColorStop(0, `rgba(255,255,255,${r})`); if (halo) gr.addColorStop(0.35, `rgba(255,255,255,${r * 0.4})`); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
};

export class Dunia {
  root = new THREE.Group();
  private latar = new Map<NamaLatar, THREE.Group>();
  private papan: Papan[] = []; private koin: THREE.InstancedMesh[] = [];
  private sun = new THREE.DirectionalLight("#fff0d6", 2.6); private hemi = new THREE.HemisphereLight("#cfe6ff", "#6c5c8c", 1);
  private langit: THREE.Mesh; private mLangit: THREE.ShaderMaterial; private kabut = new THREE.Fog("#bccbec", 25, 420);
  private surya: THREE.Sprite; private halo: THREE.Sprite; private awan: THREE.Mesh[] = [];
  private petaAwan: Record<"day" | "golden", THREE.Texture[]>;
  private tapak: Record<"day" | "golden", THREE.Material>; private ekor: THREE.Material;
  private arah = new Map<string, THREE.Vector3>();
  private lapisProperti = new LapisProperti(this.root);

  constructor() {
    const R = this.root;
    this.mLangit = new THREE.ShaderMaterial({
      uniforms: { ...Object.fromEntries([0, 1, 2, 3, 4].map((i) => ["c" + i, { value: new THREE.Color() }])), e: { value: new THREE.Vector4() } },
      vertexShader: "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 c0, c1, c2, c3, c4; uniform vec4 e; varying vec3 vP;
        void main(){ float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(0.0, e.x, el)); c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el)); c = mix(c, c4, smoothstep(e.z, e.w, el)); gl_FragColor = vec4(c, 1.0); }`,
      side: THREE.BackSide, depthWrite: false, fog: false,
    });
    this.langit = new THREE.Mesh(new THREE.SphereGeometry(1100, 48, 24), this.mLangit);
    this.langit.renderOrder = -1; this.langit.frustumCulled = false; this.langit.layers.set(NOINK);
    this.surya = new THREE.Sprite(new THREE.SpriteMaterial({ map: cakram(1, false), color: new THREE.Color(6, 4.4, 2.4), fog: false, depthWrite: false }));
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: cakram(0.7, true), fog: false, depthWrite: false, transparent: true, blending: THREE.AdditiveBlending }));
    this.surya.renderOrder = -0.5; this.halo.renderOrder = 5;
    for (const m of [this.surya, this.halo]) { m.frustumCulled = false; m.layers.set(NOINK); }
    this.sun.castShadow = true; this.sun.shadow.mapSize.set(4096, 4096);
    R.add(this.langit, this.surya, this.halo, this.hemi, this.sun, this.sun.target);
    this.petaAwan = { day: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.day.cloud)), golden: [0, 1, 2, 3].map((k) => cloudHD(k, LOOK.golden.cloud)) };
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.3, d = 620 + (i % 3) * 60, w = 130 + (i % 4) * 30;
      const m = new THREE.Mesh(KARTU, new THREE.MeshBasicMaterial({ map: this.petaAwan.day[i % 4], color: new THREE.Color(1.1, 1.1, 1.1), transparent: true, depthWrite: false, fog: false }));
      m.position.set(Math.cos(a) * d, 110 + (i % 4) * 34, Math.sin(a) * d); m.scale.set(w, w / 2, 1); m.layers.set(NOINK); this.awan.push(m); R.add(m);
    }
    this.tapak = { day: texBayang(128, 128, (p) => fxContact(p, "#7c7f9c")), golden: texBayang(128, 128, (p) => fxContact(p, "#867c9c")) };
    this.ekor = texBayang(128, 256, (p) => fxShadow(p, "#aeb2ce"));
  }

  /** arah matahari relatif kamera, dikunci dari bidikan pertama adegan supaya bayangan tidak berputar */
  private matahari(ad: Adegan) {
    const id = `${ad.id}|${ad.cahaya}`;
    let v = this.arah.get(id);
    if (!v) {
      const c = kameraPada(ad, 0), L = MATAHARI[ad.latar][ad.cahaya] ?? LIGHTS[ad.cahaya], fx0 = c.lihat[0] - c.pos[0], fz0 = c.lihat[2] - c.pos[2], n = Math.hypot(fx0, fz0) || 1;
      const fx = fx0 / n, fz = fz0 / n, az = THREE.MathUtils.degToRad(L.az), el = THREE.MathUtils.degToRad(L.el);
      v = new THREE.Vector3((fx * Math.cos(az) - fz * Math.sin(az)) * Math.cos(el), Math.sin(el), (fz * Math.cos(az) + fx * Math.sin(az)) * Math.cos(el)).normalize();
      this.arah.set(id, v);
    }
    return v;
  }

  /** menata frame f; mengembalikan jarak fokus dan kekuatan blur */
  update(ad: Adegan, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene) {
    const c = kameraPada(ad, f), L = LIGHTS[ad.cahaya], K = LOOK[ad.cahaya], S = this.matahari(ad);
    cam.position.set(...c.pos); cam.up.set(0, 1, 0); cam.lookAt(...c.lihat); cam.rotateZ(c.miring);
    cam.fov = c.fov; cam.near = 0.2; cam.far = 1500; cam.updateProjectionMatrix(); cam.updateMatrixWorld(); cam.layers.enable(NOINK);
    const pusat = new THREE.Vector3(...c.lihat), jarak = cam.position.distanceTo(pusat), kanan = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 0);
    // cahaya
    this.hemi.color.set(L.sky); this.hemi.groundColor.set(L.ground); this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol); this.sun.intensity = L.sunI;
    const Rr = Math.max(ad.cahaya === "golden" ? 24 : 14, jarak * 1.15 + 7), sc = this.sun.shadow.camera;
    this.sun.position.copy(pusat).addScaledVector(S, 220); this.sun.target.position.copy(pusat);
    sc.left = sc.bottom = -Rr; sc.right = sc.top = Rr; sc.near = 20; sc.far = 480; sc.updateProjectionMatrix();
    this.sun.shadow.bias = L.bias; this.sun.shadow.normalBias = L.normalBias * (Rr / 12);
    // uniform ini dipakai bersama semua kanvas: diisi tepat sebelum tiap render, supaya transisi siang <-> senja tidak saling menimpa
    scene.onBeforeRender = () => {
    TONE.uLitCol.value.set(...L.lit); TONE.uShadeCol.value.set(...L.shade); TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert; TONE.uSideK.value = L.sideK; TONE.uTerm.value = L.term; TONE.uBounce.value.set(...K.bounce); TONE.uSat.value = K.sat;
    CHAR.uCharTint.value.set(...L.charTint); CHAR.uCharShade.value = L.charShade; CHAR.uGrad.value = L.charGrad; CHAR.uBodyGrad.value = L.bodyGrad; CHAR.uSideTint.value.set(...L.sideTint);
    };
    // langit
    const u = this.mLangit.uniforms, e = K.sky.e.map((d) => THREE.MathUtils.degToRad(d));
    K.sky.c.forEach((h, i) => untone(h, u["c" + i].value)); u.e.value.set(e[1], e[2], e[3], e[4]);
    this.langit.position.copy(cam.position);
    untone(L.fog, this.kabut.color); this.kabut.near = L.fogNear; this.kabut.far = L.fogFar; scene.fog = this.kabut; scene.background = null;
    this.surya.visible = this.halo.visible = ad.cahaya === "golden";
    this.surya.position.copy(cam.position).addScaledVector(S, 900); this.surya.scale.setScalar(54);
    this.halo.position.copy(this.surya.position); this.halo.scale.setScalar(800); this.halo.material.color.set(L.sunDisc);
    this.awan.forEach((m, i) => { m.lookAt(cam.position.x, m.position.y, cam.position.z); (m.material as THREE.MeshBasicMaterial).map = this.petaAwan[ad.cahaya][i % 4]; });
    // latar
    if (!this.latar.has(ad.latar)) { const g = buatLatar(ad.latar); this.latar.set(ad.latar, g); this.root.add(g); }
    for (const [n, g] of this.latar) g.visible = n === ad.latar;
    // pemain
    ad.pemain.forEach((p, i) => this.pemain(this.papan[i] ?? (this.papan[i] = new Papan(this.root, this.tapak.day, this.ekor)), p, f, ad, cam, kanan, S, c.fov));
    for (let i = ad.pemain.length; i < this.papan.length; i++) this.papan[i].tampil(false);
    this.tataKoin(ad, f); this.lapisProperti.tata(ad, f);
    const maju = cam.getWorldDirection(new THREE.Vector3());
    return { fokus: Math.max(0.3, pusat.sub(cam.position).dot(maju)), blur: c.blur };
  }

  private pemain(o: Papan, p: Pemain, f: number, ad: Adegan, cam: THREE.PerspectiveCamera, kanan: THREE.Vector3, S: THREE.Vector3, fov: number) {
    const k = karakter(p.siapa), pos = posisi(p, f), s = sikap(p, f), sk = k.skala ?? 1, bi = mulut(p, f, k.benih);
    const dx = cam.position.x - pos.x, dz = cam.position.z - pos.z, d = Math.hypot(dx, dz) || 1, v = Math.hypot(pos.vx, pos.vz) || 1;
    const depan = (dx * pos.vx + dz * pos.vz) / (d * v), samping = pos.jalan && depan < 0.57, lk = k.baju.build === "kid" ? 0.68 : 1, keKiri = pos.vx * kanan.x + pos.vz * kanan.z < 0;
    const cermin = samping ? keKiri : s.kini.balik, lid = kelopak(f, k.benih, s.kini.ekspresi !== s.lalu.ekspresi ? s.mulai : -99);
    const expr = EKSPRESI[(f < s.mulai + 1 ? s.lalu : s.kini).ekspresi];
    const light = Math.round(Math.atan2(-S.y, S.dot(kanan) * (cermin ? -1 : 1)) / (Math.PI / 4)) * (Math.PI / 4);
    const px = (1920 * SU * sk) / (2 * d * Math.tan((fov * Math.PI) / 360)); // piksel layar per satuan gambar
    const kk = [0.8, 1.4, 2.2, 3].find((x) => x >= px * 1.15) ?? 3;
    if (samping) {
      const fs = Math.sqrt(Math.max(0, 1 - depan * depan)), opt = { phase: q((pos.jarak / (1.6 * sk * lk)) % 1), expr, bicara: bi, blink: lid, stride: q(fs * lk, 20), light, seed: k.benih };
      o.gambar("S" + p.siapa + JSON.stringify(opt), kk, (pen) => bodySide(pen, k.baju, opt));
    } else {
      const a = GESTUR[s.lalu.gestur], b = GESTUR[s.kini.gestur], m = (i: 0 | 1) => a[i].map((x, j) => q(x + (b[i][j] - x) * s.u, 100)) as Lengan;
      const kiri = m(0), kan = m(1), fase = f / FPS + k.benih;
      if (s.kini.gestur === "lambai") kan[2] = q(kan[2] + 0.13 * Math.sin(fase * 11) * s.u, 100);
      if (bi && s.kini.gestur === "jelaskan") { kan[3] = q(kan[3] + 0.07 * Math.sin(fase * 6), 100); kiri[3] = q(kiri[3] + 0.05 * Math.sin(fase * 6 + 2), 100); }
      const pegang = s.kini.benda && s.kini.gestur !== "diam" || s.kini.benda === "belanja" || s.kini.benda === "dompet";
      const opt: FrontOpts = {
        expr, bicara: bi, blink: lid, light, seed: k.benih, facing: ((cermin ? -1 : 1) * s.kini.hadap || 0) as -1 | 0 | 1, look: (cermin ? -1 : 1) * s.kini.hadap || 0,
        headTilt: q((bi ? 2.2 * Math.sin(fase * 5) : 0.7 * Math.sin(fase * 1.6)) + (s.kini.gestur === "pikir" ? 4 * s.u : 0), 5),
        benda: pegang ? s.kini.benda : null, ...(pos.jalan ? { mode: "stroll", phase: q((pos.jarak / (1.6 * sk * lk)) % 1) } : { mode: "stand", kiri, kanan: kan }),
      };
      o.gambar("F" + p.siapa + JSON.stringify(opt), kk, (pen) => bodyFront(pen, k.baju, opt));
    }
    // napas halus + pantulan kecil saat gestur berganti
    const napas = pos.jalan ? 0 : 0.005 * Math.sin(f * 0.11 + k.benih * 2), g = f - s.mulai, lenting = s.mulai > 0 && g >= 0 && g < 10 ? 0.02 * Math.sin((g / 10) * Math.PI * 2) * (1 - g / 10) : 0;
    o.tampil(true);
    o.mesh.position.set(pos.x, 0, pos.z); o.mesh.rotation.set(0, Math.atan2(dx, dz), 0);
    o.mesh.scale.set((cermin ? -sk : sk) * (1 - lenting), sk * (1 + napas + lenting), sk);
    o.mesh.castShadow = LIGHTS[ad.cahaya].actorShadow;
    // bayangan kaki
    const hl = Math.hypot(S.x, S.z) || 1, ox = -S.x / hl, oz = -S.z / hl, rot = Math.atan2(-ox, -oz);
    o.tapak.material = this.tapak[ad.cahaya];
    o.tapak.position.set(pos.x + ox * 0.03, 0.03, pos.z + oz * 0.03); o.tapak.rotation.set(-Math.PI / 2, 0, rot); o.tapak.scale.set(0.62 * sk, 0.44 * sk, 1);
    const h = (Math.min(2.4, 1.6 / Math.tan(Math.asin(jepit(S.y, 0.1, 0.99)))) + 0.55) * sk;
    o.ekor.visible = ad.cahaya === "day";
    o.ekor.position.set(pos.x + ox * 0.3 * h, 0.025, pos.z + oz * 0.3 * h); o.ekor.rotation.set(-Math.PI / 2, 0, rot); o.ekor.scale.set(0.72 * sk, h, 1);
  }

  private tataKoin(ad: Adegan, f: number) {
    const ps = (ad.properti ?? []).filter((p) => p.jenis === "koin"), T = 0.075, MAKS = 40, m = new THREE.Matrix4();
    ps.forEach((p, i) => {
      let o = this.koin[i];
      if (!o) {
        o = this.koin[i] = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.21, 0.21, T * 0.92, 28), lam("koinEmas", () => ({ color: "#f0b52e" })), MAKS);
        o.castShadow = o.receiveShadow = true; o.frustumCulled = false; this.root.add(o);
      }
      let n = p.tinggi[0][1];
      for (let j = 1; j < p.tinggi.length; j++) { const [a, x] = p.tinggi[j - 1], [b, y] = p.tinggi[j]; if (f >= a) n = x + (y - x) * jepit((f - a) / Math.max(1, b - a)); }
      const utuh = Math.min(MAKS, Math.ceil(n - 1e-6)), sisa = n - Math.floor(n);
      for (let j = 0; j < utuh; j++) { // koin teratas jatuh ke tempatnya
        const jatuh = j === utuh - 1 && sisa > 1e-6 ? 0.5 * (1 - luncur(sisa)) : 0;
        o.setMatrixAt(j, m.makeRotationY(j * 1.7).setPosition(p.x + 0.018 * Math.sin(j * 2.3), T * (j + 0.5) + jatuh, p.z + 0.018 * Math.cos(j * 3.1)));
      }
      o.count = utuh; o.visible = utuh > 0; o.instanceMatrix.needsUpdate = true;
    });
    for (let i = ps.length; i < this.koin.length; i++) this.koin[i].visible = false;
  }
}
