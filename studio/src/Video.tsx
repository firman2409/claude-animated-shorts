import React, { useMemo } from "react";
import { AbsoluteFill, Audio, staticFile, useCurrentFrame } from "remotion";
import { Kanvas, type Kualitas } from "./sistem/Kanvas";
import { efekLayar, lapisan, subtitleEpisode } from "./sistem/hitung";
import { muatFont } from "./sistem/merek";
import { FPS, LEBAR, type Kata } from "./sistem/tipe";
import { EfekLayar, LapisData, Logo, Panduan, Subtitle } from "./overlay/Overlay";
import { EPISODE } from "./episode";

export type PropsVideo = { episode: string; kualitas: Kualitas; panduan: boolean; /** diisi otomatis oleh Root */ audio: string | null; kata: Kata[] | null };
muatFont();
export const Video: React.FC<PropsVideo> = ({ episode, kualitas, panduan, audio, kata }) => {
  const f = useCurrentFrame(), e = EPISODE[episode], sub = useMemo(() => subtitleEpisode(e, kata, FPS), [e, kata]);
  const ls = lapisan(e, f), ef = efekLayar(e, f), utama = ls.length > 1 && (ls[1].geser ? ls[1].geser < 0.5 : ls[1].alpha > 0.5) ? ls[1] : ls[0];
  return (
    <AbsoluteFill style={{ background: "#cfe3f2", overflow: "hidden" }}>
      {ls.map((l, i) => (
        <AbsoluteFill key={i ? "atas" : "dasar"} style={{ opacity: l.alpha, transform: l.geser ? `translateX(${l.geser * LEBAR}px)` : undefined }}>
          <Kanvas ad={e.adegan[l.i]} f={l.f} kualitas={kualitas} />
        </AbsoluteFill>
      ))}
      <LapisData data={e.adegan[utama.i].overlay} f={utama.f} />
      <EfekLayar {...ef} />
      <Logo />
      {e.subtitle === false ? null : <Subtitle f={f} potongan={sub} />}
      {panduan ? <Panduan /> : null}
      {audio ? <Audio src={staticFile(audio)} /> : null}
    </AbsoluteFill>
  );
};
