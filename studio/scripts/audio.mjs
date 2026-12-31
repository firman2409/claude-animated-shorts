// npm run audio -- <episode>       buat public/episode/<id>/audio/campuran.wav
// npm run audio:cek -- <episode>   ukur file audio yang benar-benar ada
import { spawnSync } from "node:child_process";
import fs from "node:fs"; import path from "node:path";
import { AKAR, muat } from "./data.mjs";
const [mode, id] = process.argv.slice(2), { EPISODE, periksa, totalFrame, awalAdegan } = await muat(), e = EPISODE[id];
if (!e) { console.error(`Episode tidak dikenal: ${id}. Pilihan: ${Object.keys(EPISODE).join(", ")}`); process.exit(1); }
const salah = periksa(e); if (salah.length) { console.error(salah.join("\n")); process.exit(1); }
const di = path.join(AKAR, "public/episode", id, "audio"), durasi = totalFrame(e) / 30;
const narasi = ["narasi.wav", "narasi.mp3", "narasi.m4a"].map((x) => path.join(di, x)).find((x) => fs.existsSync(x)) ?? null;
/** file milik pengguna di audio/pengguna/ dipakai kalau ada; tidak ikut Git */
const milik = (n) => { const p = path.join(di, "pengguna", n); return fs.existsSync(p) ? p : null; };
if (mode === "cek") {
  console.log(`${id}: video ${durasi.toFixed(2)} dtk`);
  for (const [n, p] of [["narasi", narasi], ["campuran", path.join(di, "campuran.wav")]]) {
    if (!p || !fs.existsSync(p)) { console.log(`  ${n}: BELUM ADA`); continue; }
    const d = spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], { encoding: "utf8" });
    const l = spawnSync("ffmpeg", ["-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], { encoding: "utf8" });
    if (d.status || l.status) { console.log(`  ${n}: RUSAK atau ffmpeg gagal: ${(d.stderr || l.stderr).trim().slice(-200)}`); process.exitCode = 1; continue; }
    const r = l.stderr.slice(l.stderr.lastIndexOf("Summary:"));
    console.log(`  ${n}: ada, ${Number(d.stdout).toFixed(2)} dtk, ${/I:\s+(\S+ LUFS)/.exec(r)?.[1]}, puncak ${/Peak:\s+(\S+ dBFS)/.exec(r)?.[1]}`);
  }
  console.log(`  kata.json: ${fs.existsSync(path.join(di, "kata.json")) ? "ada (subtitle memakai waktu asli)" : "BELUM ADA (waktu subtitle diperkirakan)"}`);
} else {
  const aw = awalAdegan(e), kerja = path.join(AKAR, "out", id), rencana = path.join(kerja, "rencana_audio.json");
  fs.mkdirSync(di, { recursive: true }); fs.mkdirSync(kerja, { recursive: true });
  fs.writeFileSync(rencana, JSON.stringify({ durasi, narasi, musik: e.musik ? { ...e.musik, file: milik("musik.wav") } : null, klik: milik("klik.wav"), keluar: path.join(di, "campuran.wav"),
    sfx: e.adegan.flatMap((a, i) => (a.sfx ?? []).map((s) => ({ t: (aw[i] + s.f) / 30, jenis: s.jenis, db: s.db ?? 0 }))) }, null, 1));
  const venv = path.join(AKAR, ".venv/bin/python");
  const r = spawnSync(fs.existsSync(venv) ? venv : "python3", [path.join(AKAR, "scripts/audio/buat_audio.py"), rencana], { stdio: "inherit" });
  process.exit(r.status ?? 1);
}
