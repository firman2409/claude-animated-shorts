// Kanvas 3D satu adegan. Urutan pasca-proses sama dengan skill: tinta -> blur lensa -> bloom -> tone map -> grade.
// kualitas "draf" (separuh resolusi, tanpa MSAA dan pra-blur) untuk meninjau gerakan di mesin tanpa GPU.
import React, { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import { EffectComposer } from "@react-three/postprocessing";
import { BlendFunction, BloomEffect, ToneMappingEffect, ToneMappingMode } from "postprocessing";
import { InkPass, noInkFallback } from "../mesin/skill/ink";
import { LensBlur } from "../mesin/skill/lensblur";
import { GradeEffect, GRADES, GRADE_STRENGTH, gradeFor } from "../mesin/skill/grade";
import { Dunia } from "./dunia";
import { LEBAR, TINGGI, type Adegan } from "./tipe";

export type Kualitas = "draf" | "penuh";
const bloom = () => {
  const b = new BloomEffect({ blendFunction: BlendFunction.ADD, intensity: 0.5, luminanceThreshold: 1.0, luminanceSmoothing: 0.2, mipmapBlur: true, levels: 6, radius: 0.6 });
  const mip = b.mipmapBlurPass, set = mip.setSize.bind(mip);
  mip.setSize = (w: number, h: number) => set(Math.round((1920 * w) / Math.max(h, 1)), 1920);
  return b;
};
const Isi: React.FC<{ ad: Adegan; f: number; draf: boolean }> = ({ ad, f, draf }) => {
  const { camera, scene } = useThree(), cam = camera as THREE.PerspectiveCamera;
  const dunia = useMemo(() => new Dunia(), []);
  const fx = useMemo(() => ({
    tinta: new InkPass(scene, cam), lensa: new LensBlur({ maxCoC: 24, nearScale: 1.2 }), bloom: bloom(),
    nada: new ToneMappingEffect({ mode: ToneMappingMode.NEUTRAL }), grade: new GradeEffect(GRADES.day, GRADE_STRENGTH.day),
  }), [cam, scene]);
  useEffect(() => () => fx.tinta.dispose(), [fx]);
  const pasca = useMemo(() => (
    <EffectComposer multisampling={draf ? 0 : 4}>
      <primitive object={fx.tinta} dispose={null} />
      {draf ? <></> : <primitive object={fx.lensa.pre} dispose={null} />}
      <primitive object={fx.lensa.main} dispose={null} />
      <primitive object={fx.bloom} dispose={null} />
      <primitive object={fx.nada} dispose={null} />
      <primitive object={fx.grade} dispose={null} />
    </EffectComposer>
  ), [fx, draf]);
  const r = dunia.update(ad, f, cam, scene);
  noInkFallback(dunia.root);
  fx.lensa.focus = r.fokus; fx.lensa.cInf = r.blur; gradeFor(fx.grade, ad.cahaya);
  return <><primitive object={dunia.root} dispose={null} />{pasca}</>;
};
export const Kanvas: React.FC<{ ad: Adegan; f: number; kualitas: Kualitas }> = ({ ad, f, kualitas }) => (
  <ThreeCanvas width={LEBAR} height={TINGGI} {...(kualitas === "draf" ? { dpr: 0.5 } : {})} shadows
    gl={{ antialias: false, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1 }} camera={{ fov: 32, near: 0.2, far: 1500 }}>
    <Isi ad={ad} f={f} draf={kualitas === "draf"} />
  </ThreeCanvas>
);
