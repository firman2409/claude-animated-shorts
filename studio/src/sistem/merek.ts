// Identitas visual CERITA MARKET. Usulan awal: ubah di sini, seluruh overlay ikut berubah.
import { continueRender, delayRender, cancelRender } from "remotion";
import b7 from "@fontsource/baloo-2/files/baloo-2-latin-700-normal.woff2";
import b8 from "@fontsource/baloo-2/files/baloo-2-latin-800-normal.woff2";
export const MEREK = {
  nama: "CERITA MARKET", tinta: "#241726", krem: "#fff6e3", teks: "#2b1f2e", teksRedup: "#6d5f6b",
  utama: "#1f8a70", redup: "#c9bfae", sorot: "#ffd35c", font: "'Baloo Cerita', sans-serif",
  /** logo = jarak logo dari tepi atas; isi overlay mulai di bawahnya (aman.atas). Batas aman 1080x1920: tombol dan keterangan Shorts / Reels / TikTok menutupi tepi */ logo: 146, aman: { atas: 256, bawah: 380, sisi: 90 },
};
let mulai = false;
/** font dibundel dari npm (OFL), jadi render tidak butuh internet */
export const muatFont = () => {
  if (mulai || typeof document === "undefined") return; mulai = true;
  const h = delayRender("memuat font Baloo 2");
  Promise.all(([[b7, "700"], [b8, "800"]] as const).map(async ([u, weight]) => { document.fonts.add(await new FontFace("Baloo Cerita", `url(${u})`, { weight }).load()); }))
    .then(() => continueRender(h)).catch((e) => cancelRender(e));
};
