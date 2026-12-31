import { Config } from "@remotion/cli/config";
// Dipakai `npm run studio`. Render lewat scripts/render.mjs mengatur browser dan mode GL sendiri.
Config.setEntryPoint("src/index.ts");
Config.setVideoImageFormat("jpeg");
Config.setChromiumOpenGlRenderer(process.env.CERITA_GL === "swangle" ? "swangle" : "angle");
