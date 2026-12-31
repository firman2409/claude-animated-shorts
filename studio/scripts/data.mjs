// Memuat daftar episode (TypeScript) ke Node lewat esbuild; dipakai cek.mjs dan audio.mjs.
import { build } from "esbuild";
import path from "node:path";
export const AKAR = path.resolve(import.meta.dirname, "..");
export const muat = async () => {
  const r = await build({ stdin: { contents: `export * from "./src/episode"; export * from "./src/sistem/hitung"; export * from "./src/sistem/periksa";`, resolveDir: AKAR }, bundle: true, write: false, format: "esm", platform: "node", logLevel: "error" });
  return import("data:text/javascript;base64," + Buffer.from(r.outputFiles[0].text).toString("base64"));
};
