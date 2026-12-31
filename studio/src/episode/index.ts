// Daftar episode. Tiap episode baru: buat folder, lalu daftarkan di sini.
import type { Episode } from "../sistem/tipe";
import { ujiCoba } from "./uji-coba";
import { ujiTemplat } from "./uji-templat";
export const EPISODE: Record<string, Episode> = Object.fromEntries([ujiCoba, ujiTemplat].map((e) => [e.id, e]));
