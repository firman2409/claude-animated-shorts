import { muat } from "./data.mjs";
const { EPISODE, periksa, totalFrame } = await muat();
let gagal = 0;
for (const e of Object.values(EPISODE)) {
  const s = periksa(e), n = totalFrame(e);
  console.log(`${s.length ? "GAGAL" : "OK   "} ${e.id}: ${e.adegan.length} adegan, ${n} frame (${(n / 30).toFixed(1)} detik), karakter: ${e.karakter.join(", ")}`);
  for (const x of s) console.log("   - " + x);
  gagal += s.length;
}
process.exit(gagal ? 1 : 0);
