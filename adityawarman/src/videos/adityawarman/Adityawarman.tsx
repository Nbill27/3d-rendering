// Adityawarman.tsx - rombak gaya lama INFOIN AJA: kartun 2D part-rig
// di dunia 3D code-built, sama pipeline Prambanan/Trunajaya.
// 12 shots, 1469 frames, VO sama 48.5s, Full Ricks subtitles.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import {
  AbsoluteFill, Audio, Img, continueRender, delayRender, interpolate,
  staticFile, useCurrentFrame,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  type Asset3D,
  makeEnvGerbangMajapahit, makeEnvHutanPerjalanan, makeEnvIstanaPagaruyung,
  makeEnvPasarEmas, makeEnvRumahGadang, makeEnvSungaiEmas,
  makePropPerahu, makePropTimbangan, makePropTumpukanEmas,
} from "./assetlib3d";
import {
  CHAR_IDS, animateRig, attachHandProp, billboardRig, buildRig,
  loadPartTextures, texturesFor,
  type CharId, type GestureKind, type Locomotion, type Rig,
} from "./rig";
import { SUBTITLE_WORDS } from "./subtitleWords";

export const ADITYA_FRAMES = 1469;
export const SHOT_MIDS = [33,102,161,234,344,421,484,596,747,855,906,1025,1134,1280,1393];
export const MOTION_FRAMES = 240;

const PROP_META: Record<string, { size: [number, number]; pivot: [number, number]; h: number }> = {
  PROP_EMAS: { size: [800, 600], pivot: [0.5, 0.5], h: 0.55 },
  PROP_KERIS: { size: [420, 900], pivot: [0.5, 0.75], h: 0.5 },
  PROP_KARUNG_EMAS: { size: [760, 900], pivot: [0.5, 0.55], h: 0.65 },
};
type TexMap = Map<string, THREE.Texture>;
let propPromise: Promise<TexMap> | null = null;
const loadPropTextures = (): Promise<TexMap> => {
  if (!propPromise) {
    const loader = new THREE.TextureLoader();
    propPromise = Promise.all(
      Object.keys(PROP_META).map((id) =>
        loader.loadAsync(staticFile(`main-assets/${id}.png`)).then((tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 8;
          return [id, tex] as [string, THREE.Texture];
        }),
      ),
    ).then((entries) => new Map(entries));
  }
  return propPromise;
};
const propPlane = (tex: THREE.Texture, id: string, height: number): THREE.Mesh => {
  const meta = PROP_META[id];
  const w = height * (meta.size[0] / meta.size[1]);
  const geo = new THREE.PlaneGeometry(w, height);
  geo.translate((0.5 - meta.pivot[0]) * w, (meta.pivot[1] - 0.5) * height, 0);
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    map: tex, alphaTest: 0.1, side: THREE.DoubleSide, roughness: 0.92,
    emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.16,
  }));
  mesh.castShadow = true;
  mesh.position.z = 0.02;
  return mesh;
};

type Cast = {
  char: CharId; x: number; z: number; y?: number; h: number; seed: number;
  mode?: Locomotion; gesture?: GestureKind;
  gu?: (u: number) => number; gw?: number; facing?: 1 | -1; amp?: number;
  lookAt?: number; lookFrom?: number; move?: [number, number];
  propR?: string; propL?: string;
};
type Seg = {
  until: number; env: () => Asset3D; cast: Cast[]; floorY?: number;
  camFrom: [number, number, number]; camTo: [number, number, number];
  target: [number, number, number]; bg: string; sun?: string; sunI?: number;
  extra?: Array<{ build: () => Asset3D; x: number; y?: number; z: number; s?: number; ry?: number }>;
};
type Shot = {
  id: string; start: number; end: number; segs: Seg[];
  plate?: string; plate2?: string; plate2At?: number; label?: string;
};
const hold = (u: number) => 0.5 * Math.min(1, u * 3);
const win = (a: number, b: number) => (u: number) =>
  Math.min(1, Math.max(0, (u - a) / (b - a)));

const SHOTS: Shot[] = [
  { id: "S01", start: 0, end: 66, plate: "PROP_PELAT_1347", label: "MAJAPAHIT",
    segs: [{ until: 1, env: makeEnvGerbangMajapahit, bg: "#E8D9B0",
      camFrom: [0.4, 2.5, 11.8], camTo: [0.05, 2.35, 10.9], target: [-0.2, 2.4, 0],
      cast: [
        { char: "CHAR_ADITYA", x: -0.65, z: 3.4, h: 3.05, seed: 11, gesture: "point", gu: hold, propL: "PROP_KERIS", lookFrom: -1, lookAt: 0 },
        { char: "CHAR_UTUSAN", x: 1.15, z: 1.6, h: 2.3, seed: 12, mode: "walk", move: [-1.3, 0.5], amp: 0.85 },
        { char: "CHAR_PENGAWAL", x: -1.7, z: 0.4, h: 2.3, seed: 13, mode: "walk", move: [1.2, 0.5], amp: 0.8 },
      ] }] },
  { id: "S02", start: 67, end: 136, label: "TIDAK PULANG",
    segs: [{ until: 1, env: makeEnvHutanPerjalanan, bg: "#CFE0C0",
      camFrom: [-0.5, 2.2, 9.6], camTo: [0.3, 2.1, 8.9], target: [0, 2.0, 0.4],
      cast: [
        { char: "CHAR_ADITYA", x: -1.25, z: 2.9, h: 2.95, seed: 21, mode: "walk", move: [2.5, 0.2], propR: "PROP_KARUNG_EMAS" },
        { char: "CHAR_UTUSAN", x: 1.25, z: 1.0, h: 2.35, seed: 22, mode: "walk", move: [-1.8, 0.4], facing: -1 },
        { char: "CHAR_PENGAWAL", x: -1.55, z: 0.5, h: 2.3, seed: 23, gesture: "point", gu: win(0.3, 0.9) },
      ] }] },
  { id: "S03", start: 137, end: 184, label: "ADITYAWARMAN",
    segs: [{ until: 1, env: makeEnvGerbangMajapahit, bg: "#E8D9B0",
      camFrom: [0, 2.3, 9.2], camTo: [0, 2.2, 8.5], target: [0, 2.15, 0.6],
      cast: [
        { char: "CHAR_ADITYA", x: 0, z: 3.1, h: 3.1, seed: 31, gesture: "orate", gu: (u) => 0.15 + 0.7 * u, propL: "PROP_KERIS" },
        { char: "CHAR_UTUSAN", x: -1.4, z: 1.0, h: 2.35, seed: 32, gesture: "greet", gu: win(0.4, 1) },
        { char: "CHAR_PENGAWAL", x: 1.4, z: 1.0, h: 2.35, seed: 33, facing: -1, gesture: "greet", gu: win(0.5, 1) },
      ] }] },
  { id: "S04", start: 185, end: 282, label: "WILAYAH MELAYU",
    segs: [{ until: 1, env: makeEnvSungaiEmas, bg: "#D8E8D0",
      camFrom: [0.6, 2.6, 11.2], camTo: [-0.2, 2.4, 10.3], target: [0, 2.3, 0],
      extra: [{ build: makePropPerahu, x: 1.7, z: -0.6, s: 0.9, ry: -0.4 }],
      cast: [
        { char: "CHAR_ADITYA", x: -0.7, z: 3.2, h: 3.0, seed: 41, gesture: "point", gu: hold },
        { char: "CHAR_PEDAGANG", x: 1.2, z: 1.4, h: 2.3, seed: 42, mode: "walk", move: [-1.6, 0.5], propR: "PROP_KARUNG_EMAS" },
        { char: "CHAR_WARGA_MINANG", x: -1.65, z: 0.6, h: 2.25, seed: 43, mode: "walk", move: [1.5, 0.4] },
      ] }] },
  { id: "S05", start: 283, end: 405, plate: "PROP_PELAT_EMAS", label: "SUMATERA",
    segs: [{ until: 1, env: makeEnvSungaiEmas, bg: "#E4EBC8",
      camFrom: [-0.6, 2.4, 10.6], camTo: [0.2, 2.25, 9.7], target: [0, 2.2, 0.2],
      cast: [
        { char: "CHAR_ADITYA", x: -0.55, z: 3.3, h: 3.05, seed: 51, gesture: "surprise", gu: win(0.55, 1), propR: "PROP_EMAS" },
        { char: "CHAR_PENAMBANG", x: 1.25, z: 1.5, h: 2.35, seed: 52, gesture: "holdProp", gu: (u) => u, propR: "PROP_EMAS" },
        { char: "CHAR_PEDAGANG", x: -1.7, z: 0.5, h: 2.25, seed: 53, mode: "walk", move: [1.7, 0.4], propR: "PROP_KARUNG_EMAS" },
      ] }] },
  { id: "S06", start: 406, end: 436, plate: "PROP_PELAT_EMAS",
    segs: [{ until: 1, env: makeEnvSungaiEmas, bg: "#F0E4B8",
      camFrom: [0, 2.1, 8.2], camTo: [0, 2.05, 7.6], target: [0, 2.0, 0.8],
      extra: [{ build: makePropTumpukanEmas, x: 0.95, z: 1.7, s: 1.1 }],
      cast: [
        { char: "CHAR_ADITYA", x: -0.75, z: 3.0, h: 3.15, seed: 61, gesture: "holdProp", gu: hold, propR: "PROP_EMAS" },
        { char: "CHAR_PENAMBANG", x: 1.35, z: 1.1, h: 2.35, seed: 62, facing: -1, gesture: "point", gu: hold },
      ] }] },
  { id: "S07", start: 437, end: 530, label: "BUKIT BARISAN",
    segs: [{ until: 1, env: makeEnvSungaiEmas, bg: "#D8E8D0",
      camFrom: [0.7, 2.9, 12.2], camTo: [-0.3, 2.6, 11.0], target: [0, 2.5, -0.4],
      cast: [
        { char: "CHAR_PENAMBANG", x: -1.15, z: 2.8, h: 2.85, seed: 71, mode: "walk", move: [2.2, 0.2], propR: "PROP_EMAS" },
        { char: "CHAR_ADITYA", x: 0.85, z: 1.7, h: 2.6, seed: 72, gesture: "point", gu: hold },
        { char: "CHAR_WARGA_MINANG", x: -1.65, z: 0.7, h: 2.25, seed: 73, mode: "walk", move: [1.9, 0.4], propR: "PROP_KARUNG_EMAS" },
      ] }] },
  { id: "S08", start: 531, end: 660, label: "JALUR EMAS",
    segs: [{ until: 1, env: makeEnvPasarEmas, bg: "#EAD9AE",
      camFrom: [-0.5, 2.4, 10.4], camTo: [0.3, 2.25, 9.5], target: [0, 2.15, 0.3],
      extra: [{ build: makePropTimbangan, x: 1.45, z: 0.9, s: 0.95 }, { build: makePropTumpukanEmas, x: -1.55, z: 1.2, s: 0.9 }],
      cast: [
        { char: "CHAR_ADITYA", x: -0.6, z: 3.2, h: 3.0, seed: 81, gesture: "orate", gu: (u) => 0.15 + 0.7 * u },
        { char: "CHAR_PEDAGANG", x: 1.2, z: 1.5, h: 2.35, seed: 82, facing: -1, gesture: "greet", gu: win(0.3, 0.9), propL: "PROP_KARUNG_EMAS" },
        { char: "CHAR_PENAMBANG", x: -1.7, z: 0.6, h: 2.25, seed: 83, mode: "walk", move: [1.6, 0.4], propR: "PROP_EMAS" },
      ] }] },
  { id: "S09", start: 661, end: 832, plate: "PROP_PELAT_PAGARUYUNG", label: "PAGARUYUNG",
    segs: [{ until: 1, env: makeEnvRumahGadang, bg: "#E2E4C4",
      camFrom: [0.5, 2.6, 11.6], camTo: [-0.1, 2.4, 10.6], target: [-0.1, 2.45, 0],
      cast: [
        { char: "CHAR_ADITYA", x: -0.65, z: 3.4, h: 3.05, seed: 91, gesture: "point", gu: hold, propL: "PROP_KERIS" },
        { char: "CHAR_WARGA_MINANG", x: 1.2, z: 1.6, h: 2.3, seed: 92, mode: "walk", move: [-1.5, 0.5], propR: "PROP_KARUNG_EMAS" },
        { char: "CHAR_PENGAWAL", x: -1.75, z: 0.5, h: 2.3, seed: 93, mode: "walk", move: [1.4, 0.4] },
      ] }] },
  { id: "S10", start: 833, end: 976, label: "MENGAMBIL ALIH",
    segs: [{ until: 1, env: makeEnvIstanaPagaruyung, bg: "#EAD9AE",
      camFrom: [-0.4, 2.5, 11.0], camTo: [0.2, 2.35, 10.1], target: [0, 2.35, 0.2],
      cast: [
        { char: "CHAR_ADITYA", x: -0.6, z: 3.3, h: 3.05, seed: 101, gesture: "orate", gu: (u) => 0.1 + 0.8 * u, propL: "PROP_KERIS" },
        { char: "CHAR_UTUSAN", x: 1.25, z: 1.4, h: 2.3, seed: 102, facing: -1, gesture: "greet", gu: win(0.4, 1) },
        { char: "CHAR_WARGA_MINANG", x: -1.7, z: 0.6, h: 2.25, seed: 103, gesture: "greet", gu: win(0.5, 1) },
      ] }] },
  { id: "S11", start: 977, end: 1057, label: "HARUS LEWAT DIA",
    segs: [{ until: 1, env: makeEnvPasarEmas, bg: "#EAD9AE",
      camFrom: [0.4, 2.35, 10.0], camTo: [-0.2, 2.2, 9.2], target: [0, 2.1, 0.4],
      extra: [{ build: makePropTimbangan, x: -1.5, z: 1.0, s: 0.95 }, { build: makePropTumpukanEmas, x: 1.55, z: 1.1, s: 1.0 }],
      cast: [
        { char: "CHAR_ADITYA", x: 0, z: 3.1, h: 3.05, seed: 111, gesture: "point", gu: hold },
        { char: "CHAR_PEDAGANG", x: -1.4, z: 1.2, h: 2.3, seed: 112, mode: "walk", move: [1.5, 0.4], propR: "PROP_KARUNG_EMAS" },
        { char: "CHAR_PEDAGANG", x: 1.45, z: 0.8, h: 2.25, seed: 113, facing: -1, gesture: "greet", gu: win(0.3, 0.9) },
      ] }] },
  { id: "S12", start: 1058, end: 1210, plate: "PROP_PELAT_28", label: "28 TAHUN",
    segs: [{ until: 1, env: makeEnvIstanaPagaruyung, bg: "#E8D9B0",
      camFrom: [0.6, 2.7, 12.0], camTo: [0, 2.5, 11.0], target: [-0.1, 2.5, 0],
      cast: [
        { char: "CHAR_ADITYA", x: -0.65, z: 3.4, h: 3.05, seed: 121, gesture: "orate", gu: (u) => 0.15 + 0.7 * u, propL: "PROP_KERIS" },
        { char: "CHAR_PENGAWAL", x: 1.2, z: 1.5, h: 2.3, seed: 122, mode: "walk", move: [-1.6, 0.5] },
        { char: "CHAR_WARGA_MINANG", x: -1.75, z: 0.5, h: 2.25, seed: 123, mode: "walk", move: [1.7, 0.4], propR: "PROP_KARUNG_EMAS" },
      ] }] },
  { id: "S13", start: 1211, end: 1317, plate: "PROP_PELAT_EMAS", label: "RAJA EMAS",
    segs: [{ until: 1, env: makeEnvIstanaPagaruyung, bg: "#F0E0AC",
      camFrom: [0, 2.4, 10.2], camTo: [0, 2.3, 9.4], target: [0, 2.25, 0.5],
      extra: [{ build: makePropTumpukanEmas, x: 1.35, z: 1.5, s: 1.15 }, { build: makePropTumpukanEmas, x: -1.45, z: 1.2, s: 0.9 }],
      cast: [
        { char: "CHAR_ADITYA", x: 0, z: 3.2, h: 3.15, seed: 131, gesture: "orate", gu: (u) => 0.1 + 0.8 * u, propL: "PROP_KERIS", propR: "PROP_EMAS" },
        { char: "CHAR_WARGA_MINANG", x: -1.45, z: 1.0, h: 2.3, seed: 132, gesture: "greet", gu: win(0.3, 0.9) },
        { char: "CHAR_PEDAGANG", x: 1.45, z: 0.9, h: 2.3, seed: 133, facing: -1, gesture: "greet", gu: win(0.4, 1) },
      ] }] },
  { id: "S14", start: 1318, end: 1468, plate: "PROP_PELAT_1347", label: "PENGKHIANAT?",
    segs: [{ until: 1, env: makeEnvGerbangMajapahit, bg: "#E8D9B0",
      camFrom: [0.05, 2.35, 10.9], camTo: [0.4, 2.5, 11.8], target: [-0.2, 2.4, 0],
      cast: [
        { char: "CHAR_ADITYA", x: -0.65, z: 3.4, h: 3.05, seed: 141, gesture: "point", gu: (u) => 0.42 * (1 - u * 0.6), propL: "PROP_KERIS" },
        { char: "CHAR_UTUSAN", x: 1.15, z: 1.6, h: 2.3, seed: 142, mode: "walk", move: [-1.3, 0.5] },
        { char: "CHAR_PENGAWAL", x: -1.7, z: 0.4, h: 2.3, seed: 143, mode: "walk", move: [1.2, 0.5] },
      ] }] },
];

// ------------------------------------------------------------------ scene
type Built = {
  key: string; env: Asset3D; extras: Asset3D[];
  rigs: Array<{ rig: Rig; cast: Cast }>;
};
const buildSeg = (key: string, seg: Seg, partTex: TexMap, propTex: TexMap): Built => {
  const env = seg.env();
  const extras = (seg.extra ?? []).map((e) => {
    const a = e.build();
    a.g.position.set(e.x, e.y ?? 0, e.z);
    if (e.s) a.g.scale.setScalar(e.s);
    if (e.ry) a.g.rotation.y = e.ry;
    return a;
  });
  const rigs = seg.cast.map((cast) => {
    const rig = buildRig(cast.char, texturesFor(partTex, cast.char), cast.h, cast.seed);
    if (cast.propR && propTex.get(cast.propR)) {
      attachHandProp(rig, "R", propPlane(propTex.get(cast.propR)!, cast.propR, PROP_META[cast.propR].h));
    }
    if (cast.propL && propTex.get(cast.propL)) {
      attachHandProp(rig, "L", propPlane(propTex.get(cast.propL)!, cast.propL, PROP_META[cast.propL].h));
    }
    return { rig, cast };
  });
  return { key, env, extras, rigs };
};

const CameraRig: React.FC<{ pos: THREE.Vector3; target: [number, number, number] }> = ({ pos, target }) => {
  const camera = useThree((s) => s.camera);
  camera.position.copy(pos);
  camera.lookAt(target[0], target[1], target[2]);
  camera.updateProjectionMatrix();
  return null;
};

const glide = (a: [number, number, number], b: [number, number, number], u: number) => {
  const k = u * u * (3 - 2 * u);
  return new THREE.Vector3(
    a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k,
  );
};

const Stage: React.FC<{
  seg: Seg; segKey: string; u: number; frame: number;
  partTex: TexMap; propTex: TexMap; staticCam?: boolean;
}> = ({ seg, segKey, u, frame, partTex, propTex, staticCam }) => {
  const built = useMemo(
    () => buildSeg(segKey, seg, partTex, propTex),
    // seg identity is fixed per segKey in the locked storyboard
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [segKey, partTex, propTex],
  );
  const t = frame / 30;
  built.env.update(t);
  for (const e of built.extras) e.update(t);
  const camPos = staticCam
    ? new THREE.Vector3(...seg.camFrom)
    : glide(seg.camFrom, seg.camTo, u);
  for (const { rig, cast } of built.rigs) {
    const dx = (cast.move?.[0] ?? 0) * u;
    const dz = (cast.move?.[1] ?? 0) * u;
    rig.root.position.set(cast.x + dx, (seg.floorY ?? 0) + (cast.y ?? 0), cast.z + dz);
    const travelled = Math.hypot(dx, dz);
    const stride = (cast.mode === "run" ? 0.95 : 0.62) * cast.h;
    const look = cast.lookFrom !== undefined
      ? cast.lookFrom + ((cast.lookAt ?? 0) - cast.lookFrom) * Math.min(1, u * 4)
      : cast.lookAt;
    animateRig(rig, {
      frame, mode: cast.mode ?? "stand",
      phase: cast.move ? travelled / stride + cast.seed * 0.37 : undefined,
      amp: cast.amp ?? 1,
      gesture: cast.gesture,
      gestureU: cast.gu ? cast.gu(u) : 0.5,
      gestureWeight: cast.gw ?? 1,
      facing: cast.facing ?? ((cast.move?.[0] ?? 0) < -0.2 ? -1 : 1),
      lookAt: look,
    });
    billboardRig(rig, camPos);
  }
  const sunI = seg.sunI ?? 2.15;
  return (
    <>
      <primitive object={built.env.g} />
      {built.extras.map((e, i) => <primitive key={i} object={e.g} />)}
      {built.rigs.map(({ rig }, i) => <primitive key={i} object={rig.root} />)}
      <hemisphereLight args={["#FFF6E0", "#6E6250", 1.0]} />
      <directionalLight position={[6, 10, 7]} intensity={sunI} color={seg.sun ?? "#FFF1D8"} castShadow
        shadow-mapSize-width={2048} shadow-mapSize-height={2048}
        shadow-camera-left={-8} shadow-camera-right={8}
        shadow-camera-top={8} shadow-camera-bottom={-8}
        shadow-camera-near={1} shadow-camera-far={45} shadow-bias={-0.0004} />
      <directionalLight position={[-7, 5, -4]} intensity={0.5} color="#DCE8F4" />
      <CameraRig pos={camPos} target={seg.target} />
    </>
  );
};

// ------------------------------------------------------------------ overlays
const Subtitle: React.FC<{ frame: number }> = ({ frame }) => {
  const t = frame / 30;
  let idx = -1;
  for (let i = 0; i < SUBTITLE_WORDS.length; i++) {
    if (t >= SUBTITLE_WORDS[i][0]) idx = i; else break;
  }
  if (idx < 0) return null;
  const [start, end, word] = SUBTITLE_WORDS[idx];
  const nextStart = idx + 1 < SUBTITLE_WORDS.length ? SUBTITLE_WORDS[idx + 1][0] : end + 0.6;
  if (t >= nextStart) return null;
  const pop = interpolate(frame, [start * 30, start * 30 + 5], [1.22, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  return (
    <div style={{
      position: "absolute", top: "72%", left: 0, right: 0, textAlign: "center",
      fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 96,
      color: "#FFFFFF", lineHeight: 1.05, transform: `scale(${pop})`,
      WebkitTextStroke: "10px #000000", paintOrder: "stroke fill",
      textShadow: "0 6px 0 rgba(0,0,0,0.55)",
    }}>
      {word}
    </div>
  );
};

const Plate: React.FC<{ file: string; localFrame: number; small?: boolean; fadeInAt?: number }> = (
  { file, localFrame, small, fadeInAt },
) => {
  const pop = interpolate(localFrame, [0, 7, 12], [0.72, 1.08, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const opacity = fadeInAt !== undefined
    ? interpolate(localFrame, [fadeInAt, fadeInAt + 14], [0, 1], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
    })
    : 1;
  return (
    <Img src={staticFile(`main-assets/${file}.png`)} alt="" style={{
      position: "absolute", top: small ? 452 : 56,
      left: small ? 64 : "50%", width: small ? 330 : 600,
      transform: small ? `scale(${pop})` : `translateX(-50%) scale(${pop})`,
      transformOrigin: small ? "left top" : "center top",
      opacity, filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.35))",
    }} />
  );
};


// ------------------------------------------------------------------ comps
const useAssets = () => {
  const [tex, setTex] = useState<{ part: TexMap; prop: TexMap } | null>(null);
  const [handle] = useState(() => delayRender("Loading Adityawarman part and prop PNGs"));
  useEffect(() => {
    Promise.all([
      loadPartTextures(CHAR_IDS), loadPropTextures(),
      document.fonts.load('800 96px "Poppins"'),
    ]).then(([part, prop]) => {
      setTex({ part, prop });
      continueRender(handle);
    }).catch((err) => {
      continueRender(handle);
      throw err;
    });
  }, [handle]);
  return tex;
};

const shotAt = (frame: number): { shot: Shot; seg: Seg; segIdx: number; segU: number } => {
  const shot = SHOTS.find((s) => frame >= s.start && frame <= s.end) ?? SHOTS[SHOTS.length - 1];
  const u = Math.min(1, Math.max(0, (frame - shot.start) / Math.max(1, shot.end - shot.start)));
  let segIdx = shot.segs.findIndex((s) => u <= s.until);
  if (segIdx < 0) segIdx = shot.segs.length - 1;
  const segStart = segIdx === 0 ? 0 : shot.segs[segIdx - 1].until;
  const segU = Math.min(1, Math.max(0, (u - segStart) / Math.max(0.001, shot.segs[segIdx].until - segStart)));
  return { shot, seg: shot.segs[segIdx], segIdx, segU };
};

const PlaceLabel: React.FC<{ text: string; localFrame: number; belowPlate?: boolean }> = ({ text, localFrame, belowPlate }) => {
  const opacity = interpolate(localFrame, [0, 10, 120, 145], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  return (
    <div style={{
      position: "absolute", top: belowPlate ? 438 : 56, left: 48, opacity,
      fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 52,
      color: "#FFFFFF", letterSpacing: 2,
      WebkitTextStroke: "6px #000000", paintOrder: "stroke fill",
      textShadow: "0 4px 0 rgba(0,0,0,0.5)",
    }}>
      {text}
    </div>
  );
};

const AdityawarmanScene: React.FC<{ frame: number; audio: boolean }> = ({ frame, audio }) => {
  const tex = useAssets();
  const { shot, seg, segIdx, segU } = shotAt(frame);
  const local = frame - shot.start;
  const shotU = local / Math.max(1, shot.end - shot.start);
  const showPlate2 = shot.plate2 && shotU >= (shot.plate2At ?? 0.6);
  return (
    <AbsoluteFill style={{ background: seg.bg }}>
      {audio ? <Audio src={staticFile("aditya-audio/mix.flac")} /> : null}
      {tex ? (
        <ThreeCanvas width={1080} height={1920} shadows
          gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
          camera={{ fov: 42, near: 0.1, far: 140 }}>
          <Stage seg={seg} segKey={`${shot.id}-${segIdx}`} u={segU} frame={frame}
            partTex={tex.part} propTex={tex.prop} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {shot.label ? <PlaceLabel text={shot.label} localFrame={local} belowPlate={Boolean(shot.plate)} /> : null}
        {shot.plate && !showPlate2 ? <Plate file={shot.plate} localFrame={local} /> : null}
        {showPlate2 ? (
          <Plate file={shot.plate2!} localFrame={Math.max(0, local - Math.floor((shot.plate2At ?? 0.6) * (shot.end - shot.start)))} />
        ) : null}
        <Subtitle frame={frame} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Adityawarman: React.FC = () => {
  const frame = useCurrentFrame();
  return <AdityawarmanScene frame={frame} audio />;
};

export const AdityawarmanStills: React.FC = () => {
  const frame = useCurrentFrame();
  const mid = SHOT_MIDS[Math.min(frame, SHOT_MIDS.length - 1)];
  return <AdityawarmanScene frame={mid} audio={false} />;
};

// Static camera motion gate: jalan bawa batu, orasi arkeolog,
// gempa lari, angkat batu perancah. 60 frame each, camera fixed.
const MOTION_SEGS: Array<{ label: string; seg: Seg }> = [
  { label: "1 JALAN EMAS", seg: {
      until: 1, env: makeEnvSungaiEmas, bg: "#D8E8D0",
      camFrom: [0, 2.2, 8.6], camTo: [0, 2.2, 8.6], target: [0, 1.9, 0.4],
      cast: [
        { char: "CHAR_PENAMBANG", x: -1.2, z: 2.2, h: 2.8, seed: 201, mode: "walk", move: [2.4, 0], propR: "PROP_EMAS" },
        { char: "CHAR_ADITYA", x: -1.35, z: 0.2, h: 2.35, seed: 202, gesture: "point", gu: win(0.2, 0.9) },
        { char: "CHAR_PEDAGANG", x: 1.35, z: 0.2, h: 2.35, seed: 203, facing: -1, propR: "PROP_KARUNG_EMAS" },
      ] } },
  { label: "2 ORASI RAJA", seg: {
      until: 1, env: makeEnvIstanaPagaruyung, bg: "#E8D9B0",
      camFrom: [0, 2.5, 10.4], camTo: [0, 2.5, 10.4], target: [0, 2.4, 0],
      cast: [
        { char: "CHAR_ADITYA", x: 0, z: 3.0, h: 2.9, seed: 211, gesture: "orate", gu: (u) => 0.12 + 0.76 * u, propL: "PROP_KERIS" },
        { char: "CHAR_WARGA_MINANG", x: -1.35, z: 0.8, h: 2.35, seed: 212, gesture: "greet", gu: win(0.5, 1) },
        { char: "CHAR_PEDAGANG", x: 1.35, z: 0.8, h: 2.35, seed: 213, gesture: "point", gu: win(0.3, 0.9), facing: -1 },
      ] } },
  { label: "3 LARI HUTAN", seg: {
      until: 1, env: makeEnvHutanPerjalanan, bg: "#CFE0C0",
      camFrom: [0, 2.45, 10.0], camTo: [0, 2.45, 10.0], target: [0, 2.35, 0],
      cast: [
        { char: "CHAR_UTUSAN", x: -1.3, z: 2.8, h: 2.8, seed: 221, mode: "run", move: [2.6, 0], gesture: "surprise", gu: hold },
        { char: "CHAR_PENGAWAL", x: 1.3, z: 1.2, h: 2.4, seed: 222, mode: "run", move: [-2.2, 0.4], gesture: "surprise", gu: hold, facing: -1 },
      ] } },
  { label: "4 ANGKAT EMAS", seg: {
      until: 1, env: makeEnvPasarEmas, bg: "#EAD9AE",
      camFrom: [0, 2.3, 9.2], camTo: [0, 2.3, 9.2], target: [0, 2.1, 0.2],
      extra: [{ build: makePropTimbangan, x: 1.25, z: 0.4, s: 0.8 }],
      cast: [
        { char: "CHAR_PENAMBANG", x: -0.9, z: 2.6, h: 2.85, seed: 231, gesture: "holdProp", gu: (u) => u, propR: "PROP_EMAS" },
        { char: "CHAR_PEDAGANG", x: 0.9, z: 1.4, h: 2.4, seed: 232, mode: "walk", move: [-1.4, 0.4], propR: "PROP_KARUNG_EMAS" },
        { char: "CHAR_ADITYA", x: -1.5, z: 0.6, h: 2.3, seed: 233, gesture: "point", gu: win(0.25, 0.9) },
      ] } },
];


export const AdityawarmanMotionTest: React.FC = () => {
  const frame = useCurrentFrame();
  const tex = useAssets();
  const idx = Math.min(3, Math.floor(frame / 60));
  const local = frame - idx * 60;
  const { label, seg } = MOTION_SEGS[idx];
  return (
    <AbsoluteFill style={{ background: seg.bg }}>
      {tex ? (
        <ThreeCanvas width={1080} height={1920} shadows
          gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
          camera={{ fov: 42, near: 0.1, far: 140 }}>
          <Stage seg={seg} segKey={`motion-${idx}`} u={local / 59} frame={frame}
            partTex={tex.part} propTex={tex.prop} staticCam />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <div style={{
          position: "absolute", top: 110, left: 0, right: 0, textAlign: "center",
          fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 64,
          color: "#FFFFFF", WebkitTextStroke: "7px #000000", paintOrder: "stroke fill",
        }}>
          {label} - {local}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
