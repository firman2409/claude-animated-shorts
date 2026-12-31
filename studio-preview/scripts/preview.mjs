// npm run preview     MP4 540x960 dari beberapa adegan, dengan musik dan efek suara
// Semua yang ditulis ada di studio-preview/{tmp,public,out}. Folder ../studio hanya dibaca.
import { createRequire } from "node:module";
import { spawnSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import fs from "node:fs"; import path from "node:path";

const SINI = path.resolve(import.meta.dirname, ".."), UTAMA = path.resolve(SINI, "../studio"), NM = path.join(UTAMA, "node_modules");
if (!fs.existsSync(NM)) { console.error("Dependensi belum ada. Jalankan dulu: cd studio && npm run siapkan"); process.exit(1); }
const di = (...x) => path.join(SINI, ...x), TMP = di("tmp", String(process.pid));
fs.mkdirSync(TMP, { recursive: true }); fs.mkdirSync(di("public"), { recursive: true }); fs.mkdirSync(di("out"), { recursive: true });
process.env.TMPDIR = TMP; // file sementara Remotion, Chromium, dan ffmpeg ikut masuk ke sini
const butuh = createRequire(path.join(UTAMA, "package.json")), ambil = (n) => import(pathToFileURL(butuh.resolve(n)).href);
const jalan = (cmd, args) => { const r = spawnSync(cmd, args, { encoding: "utf8", env: { ...process.env, PYTHONDONTWRITEBYTECODE: "1" } }); if (r.status !== 0) throw new Error(`${cmd} gagal: ${(r.stderr || r.error?.message || "").slice(-600)}`); return r.stdout.trim(); };
const cari = (d) => { for (const e of fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }) : []) { const p = path.join(d, e.name); if (e.isDirectory()) { const r = cari(p); if (r) return r; } else if (/^(chrome-)?headless[-_]shell$/.test(e.name)) return p; } return null; };

try {
  const { build } = await ambil("esbuild"), { bundle } = await ambil("@remotion/bundler"), { ensureBrowser, renderMedia, selectComposition } = await ambil("@remotion/renderer");
  // 1. data + pemeriksaan
  const js = await build({ stdin: { contents: `export { pratinjau } from "./src/pratinjau"; export * from "../studio/src/sistem/hitung"; export * from "../studio/src/sistem/periksa";`, resolveDir: SINI }, bundle: true, write: false, format: "esm", platform: "node", nodePaths: [NM], logLevel: "error" });
  const { pratinjau: e, periksa, totalFrame, awalAdegan } = await import("data:text/javascript;base64," + Buffer.from(js.outputFiles[0].text).toString("base64"));
  const salah = periksa(e), n = totalFrame(e); if (n < 300 || n > 450) salah.push(`durasi ${(n / 30).toFixed(1)} dtk; harus 10-15 dtk`);
  if (salah.length) throw new Error(salah.join("\n"));
  // 2. audio sendiri, sepanjang pratinjau
  const aw = awalAdegan(e), rencana = path.join(TMP, "rencana_audio.json"), venv = path.join(UTAMA, ".venv/bin/python");
  fs.writeFileSync(rencana, JSON.stringify({ durasi: n / 30, narasi: null, musik: e.musik ?? null, keluar: di("public/campuran.wav"), sfx: e.adegan.flatMap((a, i) => (a.sfx ?? []).map((s) => ({ t: (aw[i] + s.f) / 30, jenis: s.jenis, db: s.db ?? 0 }))) }));
  console.log(jalan(fs.existsSync(venv) ? venv : "python3", [path.join(UTAMA, "scripts/audio/buat_audio.py"), rencana]));
  // 3. render
  const pw = "/opt/pw-browsers", shell = fs.existsSync(pw) ? fs.readdirSync(pw).filter((x) => x.startsWith("chromium_headless_shell-")).map((x) => cari(path.join(pw, x))).find(Boolean) : null;
  const browserExecutable = process.env.CERITA_BROWSER ?? shell ?? null, gl = process.env.CERITA_GL ?? (shell ? "swangle" : "angle");
  if (!browserExecutable) await ensureBrowser();
  const serveUrl = await bundle({ entryPoint: di("src/index.tsx"), publicDir: di("public"), outDir: path.join(TMP, "bundel"), enableCaching: false, // tembolok webpack dipakai proyek utama
    webpackOverride: (c) => ({ ...c, resolve: { ...c.resolve, modules: [NM, "node_modules"] } }) });
  const umum = { logLevel: "error", serveUrl, browserExecutable, chromiumOptions: { gl }, timeoutInMilliseconds: 240000, onBrowserLog: (l) => { if (l.type === "error") console.log("[browser]", l.text.slice(0, 300)); } };
  const composition = await selectComposition({ ...umum, id: "pratinjau", inputProps: {} }), mentah = path.join(TMP, "mentah.mp4");
  console.log(`${n} frame (${(n / 30).toFixed(1)} dtk): ${e.adegan.map((a) => a.id).join(", ")}`);
  const t = Date.now(); let pct = -1;
  await renderMedia({ ...umum, composition, inputProps: composition.props, codec: "h264", crf: 18, scale: 0.5, concurrency: Number(process.env.CERITA_PARALEL) || 4, outputLocation: mentah, jpegQuality: 90,
    onProgress: ({ progress, renderedFrames }) => { const p = Math.floor(progress * 10); if (p !== pct) { pct = p; console.log(`${p * 10}% (${renderedFrames}/${n}) ${((Date.now() - t) / 1000).toFixed(0)} dtk`); } } });
  // 4. format aman untuk Android: H.264 Main 3.1, yuv420p, AAC-LC, indeks di awal file
  const siap = path.join(TMP, "siap.mp4"), hasil = di("out/preview_540x960.mp4");
  jalan("ffmpeg", ["-v", "error", "-y", "-i", mentah, "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-profile:v", "main", "-level", "3.1", "-crf", "21", "-preset", "medium", "-g", "60", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-color_range", "tv", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", "-ac", "2", "-movflags", "+faststart", siap]);
  jalan("ffmpeg", ["-v", "error", "-xerror", "-i", siap, "-f", "null", "-"]); // dekode penuh sebelum menggantikan hasil lama
  fs.renameSync(siap, hasil);
  console.log(`SELESAI ${path.relative(SINI, hasil)} | render ${((Date.now() - t) / 1000).toFixed(0)} dtk`);
} finally { fs.rmSync(TMP, { recursive: true, force: true }); }
