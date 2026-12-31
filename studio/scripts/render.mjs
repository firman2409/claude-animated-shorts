// npm run gambar -- <episode> <frame,frame,...> [--draf]   gambar diam JPEG
// npm run draf   -- <episode> [--dari N --sampai N]        video 540x960 cepat
// npm run video  -- <episode> [--dari N --sampai N]        video 1080x1920
// Opsi: --panduan (garis area aman), --paralel N. Variabel: CERITA_BROWSER (path Chrome), CERITA_GL (swangle | angle).
import { bundle } from "@remotion/bundler";
import { ensureBrowser, renderMedia, renderStill, selectComposition } from "@remotion/renderer";
import fs from "node:fs"; import path from "node:path";
import { AKAR } from "./data.mjs";

const [mode, ...sisa] = process.argv.slice(2), opsi = {}, posisi = [];
for (let i = 0; i < sisa.length; i++) {
  const x = sisa[i];
  if (["--draf", "--panduan"].includes(x)) opsi[x.slice(2)] = true;
  else if (["--dari", "--sampai", "--paralel"].includes(x)) { const v = Number(sisa[++i]); if (!Number.isInteger(v) || v < 0) throw new Error(`${x} butuh bilangan bulat`); opsi[x.slice(2)] = v; }
  else if (x.startsWith("--")) throw new Error(`Opsi tidak dikenal: ${x}`);
  else posisi.push(x);
}
const [id, daftar] = posisi;
if (!["gambar", "draf", "video"].includes(mode) || !id) { console.error("Pakai: npm run gambar|draf|video -- <episode> ..."); process.exit(1); }

/** Chromium bawaan cloud Claude Code; di komputer lain Remotion mengunduh browsernya sendiri */
const cari = (d) => { for (const e of fs.existsSync(d) ? fs.readdirSync(d, { withFileTypes: true }) : []) { const p = path.join(d, e.name); if (e.isDirectory()) { const r = cari(p); if (r) return r; } else if (/^(chrome-)?headless[-_]shell$/.test(e.name)) return p; } return null; };
const pw = "/opt/pw-browsers", shell = fs.existsSync(pw) ? fs.readdirSync(pw).filter((x) => x.startsWith("chromium_headless_shell-")).map((x) => cari(path.join(pw, x))).find(Boolean) : null;
const browserExecutable = process.env.CERITA_BROWSER ?? shell ?? null, gl = process.env.CERITA_GL ?? (shell ? "swangle" : "angle");
if (!browserExecutable) await ensureBrowser();

const draf = mode === "draf" || !!opsi.draf, inputProps = { kualitas: draf ? "draf" : "penuh", panduan: !!opsi.panduan };
const keluar = path.join(AKAR, "out", id); fs.mkdirSync(keluar, { recursive: true });
let t = Date.now(); const lama = () => ((Date.now() - t) / 1000).toFixed(1) + " dtk";
const serveUrl = await bundle({ entryPoint: path.join(AKAR, "src/index.ts"), publicDir: path.join(AKAR, "public") });
console.log(`bundel ${lama()} | browser ${browserExecutable ?? "bawaan Remotion"} | gl ${gl}`);
const umum = { logLevel: "error", serveUrl, browserExecutable, chromiumOptions: { gl }, timeoutInMilliseconds: 240000, onBrowserLog: (l) => { if (l.type === "error" && !/404/.test(l.text)) console.log("[browser]", l.text.slice(0, 400)); } };
try {
  const awal = await selectComposition({ ...umum, id, inputProps }), composition = { ...awal, props: { ...awal.props, ...inputProps } };
  console.log(`${id}: ${composition.width}x${composition.height}, ${composition.durationInFrames} frame | audio: ${composition.props.audio ?? "tidak ada"} | waktu kata: ${composition.props.kata ? "kata.json" : "perkiraan"}`);
  if (mode === "gambar") {
    for (const f of (daftar ?? "0").split(",").map(Number)) {
      if (!Number.isInteger(f) || f < 0 || f >= composition.durationInFrames) throw new Error(`Frame di luar rentang: ${f}`);
      t = Date.now(); const output = path.join(keluar, `${draf ? "draf_" : ""}${String(f).padStart(4, "0")}.jpg`);
      await renderStill({ ...umum, composition, inputProps: composition.props, frame: f, output, imageFormat: "jpeg", jpegQuality: 90, scale: draf ? 0.5 : 1 });
      console.log(`${path.relative(AKAR, output)} ${lama()}`);
    }
  } else {
    const a = opsi.dari ?? 0, b = Math.min(opsi.sampai ?? Infinity, composition.durationInFrames - 1), outputLocation = path.join(keluar, `${mode}.mp4`);
    t = Date.now(); let pct = -1;
    await renderMedia({ ...umum, composition, inputProps: composition.props, codec: "h264", crf: draf ? 23 : 16, scale: draf ? 0.5 : 1, frameRange: [a, b], concurrency: opsi.paralel || 2, outputLocation, jpegQuality: 95,
      onProgress: ({ progress, renderedFrames }) => { const p = Math.floor(progress * 10); if (p !== pct) { pct = p; console.log(`${p * 10}% (${renderedFrames}/${b - a + 1} frame) ${lama()}`); } } });
    console.log(`SELESAI ${path.relative(AKAR, outputLocation)} | ${b - a + 1} frame, ${lama()}, ${((Date.now() - t) / 1000 / (b - a + 1)).toFixed(2)} dtk/frame`);
  }
} finally { fs.rmSync(serveUrl, { recursive: true, force: true }); }
