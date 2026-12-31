// npm run narasi -- <episode>   susun narasi.wav dan kata.json dari rekaman di audio/sumber/ dan daftar potongan src/episode/<id>/suara.json
import { spawnSync } from "node:child_process";
import fs from "node:fs"; import path from "node:path";
import { AKAR, muat } from "./data.mjs";
const id = process.argv[2], { EPISODE, periksa, totalFrame, awalAdegan } = await muat(), e = EPISODE[id];
if (!e) { console.error(`Episode tidak dikenal: ${id}`); process.exit(1); }
const salah = periksa(e); if (salah.length) { console.error(salah.join("\n")); process.exit(1); }
const di = path.join(AKAR, "public/episode", id, "audio"), S = JSON.parse(fs.readFileSync(path.join(AKAR, "src/episode", id, "suara.json"), "utf8"));
const aw = awalAdegan(e), baris = e.adegan.flatMap((a, i) => (a.narasi ?? []).map((n) => ({ f: aw[i] + n.a, teks: n.teks })));
if (baris.length !== S.length) throw new Error(`Naskah ${baris.length} baris, suara.json ${S.length} baris`);
S.forEach((s, i) => { const t = s.kata.map((k) => k[0]).join(" "); if (t !== baris[i].teks) throw new Error(`Baris ${i + 1} berbeda:\n  adegan: ${baris[i].teks}\n  suara : ${t}`); });
const ff = (a) => { const r = spawnSync("ffmpeg", ["-hide_banner", "-nostats", ...a], { encoding: "utf8" }); if (r.status) throw new Error(r.stderr.slice(-500)); return r.stderr; };
const nama = [...new Set(S.map((s) => s.suara))], file = (n) => path.join(di, "sumber", n + ".mp3");
// tiap suara disamakan kerasnya ke -20 LUFS sebelum digabung
const gain = nama.map((n) => { const r = ff(["-i", file(n), "-af", "ebur128", "-f", "null", "-"]); return -20 - Number(/I:\s+(-?[\d.]+) LUFS/.exec(r.slice(r.lastIndexOf("Summary:")))[1]); });
const f = S.map((s, i) => { const d = s.b - s.a; return `[${nama.indexOf(s.suara)}:a]atrim=${s.a}:${s.b},asetpts=PTS-STARTPTS,volume=${gain[nama.indexOf(s.suara)].toFixed(2)}dB,afade=t=in:d=0.02,afade=t=out:st=${(d - 0.05).toFixed(3)}:d=0.05,aresample=48000,adelay=${Math.round((baris[i].f / 30) * 48000)}S:all=1[b${i}]`; });
ff(["-y", "-v", "error", ...nama.flatMap((n) => ["-i", file(n)]), "-filter_complex", [...f, `${S.map((_, i) => `[b${i}]`).join("")}amix=inputs=${S.length}:normalize=0:duration=longest,apad,atrim=0:${totalFrame(e) / 30}[k]`].join(";"), "-map", "[k]", "-ac", "1", "-c:a", "pcm_s16le", path.join(di, "narasi.wav")]);
const kata = S.flatMap((s, i) => s.kata.map(([word, a, b]) => ({ word, start: +(baris[i].f / 30 + a - s.a).toFixed(3), end: +(baris[i].f / 30 + b - s.a).toFixed(3) })));
fs.writeFileSync(path.join(di, "kata.json"), "[\n" + kata.map((k) => JSON.stringify(k)).join(",\n") + "\n]\n");
console.log(`narasi: ${S.length} baris, ${kata.length} kata, video ${(totalFrame(e) / 30).toFixed(2)} dtk`);
