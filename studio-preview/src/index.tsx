// Pintu masuk Remotion khusus pratinjau: satu komposisi, kualitas draf.
import React from "react";
import { Composition, registerRoot } from "remotion";
import { Video, type PropsVideo } from "../../studio/src/Video";
import { EPISODE } from "../../studio/src/episode";
import { totalFrame } from "../../studio/src/sistem/hitung";
import { FPS, LEBAR, TINGGI } from "../../studio/src/sistem/tipe";
import { pratinjau } from "./pratinjau";

EPISODE[pratinjau.id] = pratinjau; // hanya di memori bundel ini
const Root: React.FC = () => (
  <Composition id="pratinjau" component={Video} width={LEBAR} height={TINGGI} fps={FPS} durationInFrames={totalFrame(pratinjau)}
    defaultProps={{ episode: pratinjau.id, kualitas: "draf", panduan: false, audio: "campuran.wav", kata: null } as PropsVideo} />
);
registerRoot(Root);
