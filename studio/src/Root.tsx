import React from "react";
import { Composition, getStaticFiles, staticFile, type CalculateMetadataFunction } from "remotion";
import { Video, type PropsVideo } from "./Video";
import { EPISODE } from "./episode";
import { totalFrame } from "./sistem/hitung";
import { periksa } from "./sistem/periksa";
import { FPS, LEBAR, TINGGI, type Kata } from "./sistem/tipe";

/** audio dan waktu kata hanya dipakai kalau filenya memang ada di public/episode/<id>/audio/ */
const lengkapi: CalculateMetadataFunction<PropsVideo> = async ({ props }) => {
  const e = EPISODE[props.episode], salah = periksa(e);
  if (salah.length) throw new Error(`Episode ${e.id}:\n- ${salah.join("\n- ")}`);
  const di = `episode/${e.id}/audio/`;
  const ada = (n: string) => getStaticFiles().some((x) => x.name.replaceAll("\\", "/") === di + n), wav = ada("campuran.wav");
  const mentah = ada("kata.json") ? ((await (await fetch(staticFile(di + "kata.json"))).json()) as Record<string, string | number>[]) : null;
  const kata = mentah?.map((k): Kata => ({ word: String(k.word ?? k.w), start: Number(k.start ?? k.s), end: Number(k.end ?? k.e) })) ?? null;
  return { durationInFrames: totalFrame(e), props: { ...props, audio: wav ? di + "campuran.wav" : null, kata } };
};
export const Root: React.FC = () => (
  <>{Object.values(EPISODE).map((e) => (
    <Composition key={e.id} id={e.id} component={Video} width={LEBAR} height={TINGGI} fps={FPS} durationInFrames={totalFrame(e)}
      defaultProps={{ episode: e.id, kualitas: "penuh", panduan: false, audio: null, kata: null } as PropsVideo} calculateMetadata={lengkapi} />
  ))}</>
);
