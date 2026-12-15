// Prambanan.tsx - 218 Candi Prambanan Masih Runtuh, Kenapa?
// 14 shots, 1910 frames, 1080x1920, 30 fps. Video 2 of the
// 5-video same-format test. Frame 1 Siwa plus hero plus 218
// plate, counter 224 to 6 in S04. Part-rigged living characters,
// 3D envs from assetlib3d.ts, plates from main-assets PNGs.
// Full Ricks subtitles one word at 72 percent. Shot boundaries
// from Whisper word starts (142 words, atempo 1.05, VO 63.65 s).
// Audio: prambanan-audio/mix.flac (VO plus ducked bed plus SFX).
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
  makeEnvGempa, makeEnvPemugaran1918, makeEnvPenjarahanBatu,
  makeEnvPerwaraPugar, makeEnvPerwaraRuntuh, makeEnvPrambananUtama,
  makeEnvRestorasi2026, makePerwaraCounter,
  makePropArca, makePropBatuPuzzle, makePropGerobakBatu,
  makePropPerancah,
} from "./assetlib3d";
import {
  CHAR_IDS, animateRig, attachHandProp, billboardRig, buildRig,
  loadPartTextures, texturesFor,
  type CharId, type GestureKind, type Locomotion, type Rig,
} from "./rig";
import { SUBTITLE_WORDS } from "./subtitleWords";

export const PRAMBANAN_FRAMES = 1910;
export const SHOT_MIDS = [76,195,286,407,525,633,759,864,944,1064,1183,1331,1514,1752];
export const MOTION_FRAMES = 240;

const PROP_META: Record<string, { size: [number, number]; pivot: [number, number]; h: number }> = {
  PROP_PAHAT: { size: [420, 900], pivot: [0.5, 0.8], h: 0.44 },
  PROP_BATU: { size: [920, 720], pivot: [0.5, 0.5], h: 0.52 },
  PROP_ARCA: { size: [700, 920], pivot: [0.5, 0.55], h: 0.72 },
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
  { id: "S01", start: 0, end: 152, plate: "PROP_PELAT_218", plate2: "PROP_PELAT_6", plate2At: 0.65,
    segs: [{ until: 1, env: makeEnvPrambananUtama, bg: "#DCE8D8",
      camFrom: [0.4, 2.6, 12.3], camTo: [0.05, 2.45, 11.5], target: [-0.2, 2.5, 0],
      cast: [
        { char: "CHAR_ARKEOLOG", x: -0.65, z: 3.4, h: 3.05, seed: 11, gesture: "point", gu: hold, propL: "PROP_PAHAT", lookFrom: -1, lookAt: 0 },
        { char: "CHAR_PEKERJA_1", x: 1.15, z: 1.6, h: 2.3, seed: 12, mode: "walk", move: [-1.3, 0.5], propR: "PROP_BATU", amp: 0.85 },
        { char: "CHAR_ARKEOLOG_2", x: -1.7, z: 0.4, h: 2.25, seed: 13, mode: "walk", move: [1.2, 0.5], amp: 0.8 },
      ] }] },
  { id: "S02", start: 153, end: 237, label: "Prambanan",
    segs: [{ until: 1, env: makeEnvPerwaraRuntuh, bg: "#E4DCC4",
      camFrom: [-0.3, 2.2, 9.9], camTo: [0.05, 2.1, 9.3], target: [0, 1.9, 0.4],
      cast: [
        { char: "CHAR_ARKEOLOG", x: -0.35, z: 2.4, h: 2.95, seed: 21, gesture: "surprise", gu: win(0.1, 0.95), lookAt: 0.7 },
        { char: "CHAR_ARKEOLOG_2", x: 1.1, z: 1.0, h: 2.35, seed: 22, gesture: "point", gu: win(0.4, 1), facing: -1, lookAt: -0.8 },
      ] }] },
  { id: "S03", start: 238, end: 333, plate: "PROP_PELAT_240",
    segs: [{ until: 1, env: makeEnvPrambananUtama, bg: "#F0E2BC",
      camFrom: [-0.5, 2.7, 13.1], camTo: [0.1, 2.55, 12.1], target: [0, 2.6, 0],
      cast: [
        { char: "CHAR_RAJA_MATARAM", x: -0.55, z: 3.2, h: 2.95, seed: 31, gesture: "orate", gu: (u) => 0.15 + 0.6 * u, lookAt: 0.6 },
        { char: "CHAR_PUNGGAWA_1", x: 1.05, z: 1.7, h: 2.4, seed: 32, gesture: "bow", gu: hold, facing: -1 },
        { char: "CHAR_PUNGGAWA_2", x: -1.65, z: 1.2, h: 2.35, seed: 33, mode: "walk", move: [1.1, 0.4], amp: 0.8 },
      ] }] },
  { id: "S04", start: 334, end: 480, plate: "PROP_PELAT_224", plate2: "PROP_PELAT_6", plate2At: 0.58,
    segs: [
      { until: 0.58, env: () => makePerwaraCounter(0), bg: "#DCE8D8",
        camFrom: [0.5, 5.2, 10.6], camTo: [0.1, 4.9, 10.0], target: [0, 1.0, 0],
        cast: [
          { char: "CHAR_ARKEOLOG", x: -0.8, z: 4.2, h: 2.9, seed: 41, gesture: "point", gu: hold, lookAt: 0.8 },
        ] },
      { until: 1, env: () => makePerwaraCounter(1), bg: "#DCE8D8",
        camFrom: [0.1, 4.9, 10.0], camTo: [-0.3, 4.6, 9.4], target: [0, 1.0, 0],
        cast: [
          { char: "CHAR_ARKEOLOG", x: -0.8, z: 4.2, h: 2.9, seed: 41, gesture: "surprise", gu: win(0.6, 1), lookAt: 0.8 },
          { char: "CHAR_ARKEOLOG_2", x: 1.15, z: 3.4, h: 2.35, seed: 42, mode: "walk", move: [-0.9, 0.4], amp: 0.85 },
        ] },
    ] },
  { id: "S05", start: 481, end: 568, label: "Reruntuhan",
    segs: [{ until: 1, env: makeEnvPerwaraRuntuh, bg: "#E0D6BA",
      camFrom: [0.3, 2.15, 9.5], camTo: [0, 2.05, 8.9], target: [-0.1, 1.85, 0.4],
      cast: [
        { char: "CHAR_ARKEOLOG", x: -0.55, z: 2.5, h: 2.95, seed: 51, gesture: "point", gu: hold, propR: "PROP_BATU", lookAt: 0.8 },
        { char: "CHAR_PEKERJA_2", x: 1.1, z: 1.2, h: 2.35, seed: 52, mode: "walk", move: [-1.2, 0.5], propR: "PROP_BATU", amp: 0.85 },
      ] }] },
  { id: "S06", start: 569, end: 696, label: "Trimurti",
    segs: [{ until: 1, env: makeEnvPrambananUtama, bg: "#F2E4C0",
      camFrom: [0.4, 2.65, 12.7], camTo: [0, 2.5, 11.9], target: [0, 2.6, 0],
      cast: [
        { char: "CHAR_PUNGGAWA_1", x: -0.7, z: 3.1, h: 2.85, seed: 61, gesture: "orate", gu: (u) => 0.15 + 0.6 * u, lookAt: 0.7 },
        { char: "CHAR_PUNGGAWA_2", x: 1.0, z: 1.8, h: 2.4, seed: 62, gesture: "bow", gu: hold, facing: -1 },
        { char: "CHAR_WARGA_1", x: -1.7, z: 1.0, h: 2.3, seed: 63, mode: "walk", move: [1.2, 0.4], amp: 0.8 },
      ] }] },
  { id: "S07", start: 697, end: 820, label: "Jawa Timur",
    segs: [{ until: 1, env: makeEnvPrambananUtama, bg: "#E8D9B8",
      camFrom: [-0.4, 2.5, 12.1], camTo: [0.2, 2.4, 11.5], target: [0, 2.4, 0],
      cast: [
        { char: "CHAR_RAJA_MATARAM", x: -1.15, z: 2.9, h: 2.85, seed: 71, mode: "walk", move: [1.9, 0.35], gesture: "point", gu: win(0.1, 0.8), lookAt: 0.9 },
        { char: "CHAR_PUNGGAWA_1", x: -1.7, z: 1.4, h: 2.4, seed: 72, mode: "walk", move: [1.8, 0.4], amp: 0.85 },
        { char: "CHAR_PUNGGAWA_2", x: -1.45, z: 0.2, h: 2.3, seed: 73, mode: "walk", move: [1.7, 0.45], amp: 0.8 },
      ] }] },
  { id: "S08", start: 821, end: 907, label: "Gempa",
    segs: [{ until: 1, env: makeEnvGempa, bg: "#D8C8A8", sunI: 1.9,
      camFrom: [0.3, 2.5, 11.9], camTo: [-0.1, 2.35, 11.2], target: [0, 2.4, 0],
      cast: [
        { char: "CHAR_WARGA_1", x: -0.85, z: 3.0, h: 2.8, seed: 81, mode: "run", move: [1.5, 0.4], gesture: "surprise", gu: hold },
        { char: "CHAR_WARGA_2", x: 1.05, z: 1.7, h: 2.4, seed: 82, mode: "run", move: [-1.5, 0.5], gesture: "surprise", gu: hold, facing: -1 },
      ] }] },
  { id: "S09", start: 908, end: 990,
    segs: [{ until: 1, env: makeEnvPerwaraRuntuh, bg: "#4A4038", sun: "#FFC890", sunI: 1.5,
      camFrom: [0, 2.1, 9.1], camTo: [0, 2.05, 8.5], target: [0, 1.85, 0.4],
      cast: [
        { char: "CHAR_ARKEOLOG", x: -0.3, z: 2.5, h: 3.0, seed: 91, gesture: "surprise", gu: win(0.15, 1), lookFrom: 0.8, lookAt: 0 },
        { char: "CHAR_ARKEOLOG_2", x: 1.05, z: 1.1, h: 2.35, seed: 92, gesture: "point", gu: hold, facing: -1, lookAt: -0.8 },
      ] }] },
  { id: "S10", start: 991, end: 1136, label: "Batu Dijarah",
    segs: [{ until: 1, env: makeEnvPenjarahanBatu, bg: "#E4D4AC",
      camFrom: [-0.35, 2.2, 10.3], camTo: [0.05, 2.1, 9.7], target: [0, 1.9, 0.4],
      cast: [
        { char: "CHAR_WARGA_1", x: -1.15, z: 2.6, h: 2.75, seed: 101, mode: "walk", move: [1.6, 0.35], propR: "PROP_BATU" },
        { char: "CHAR_WARGA_2", x: -1.6, z: 1.1, h: 2.4, seed: 102, mode: "walk", move: [1.7, 0.4], propR: "PROP_ARCA", amp: 0.85 },
        { char: "CHAR_PEKERJA_1", x: 1.15, z: 1.5, h: 2.4, seed: 103, gesture: "holdProp", gu: hold, propR: "PROP_BATU", facing: -1 },
      ] }] },
  { id: "S11", start: 1137, end: 1229, plate: "PROP_PELAT_1918",
    segs: [{ until: 1, env: makeEnvPemugaran1918, bg: "#E8DCBE",
      camFrom: [0.35, 2.35, 10.9], camTo: [0, 2.25, 10.3], target: [0, 2.15, 0.2],
      cast: [
        { char: "CHAR_PEKERJA_1", x: -0.8, z: 2.8, h: 2.85, seed: 111, gesture: "holdProp", gu: hold, propR: "PROP_BATU" },
        { char: "CHAR_PEKERJA_2", x: 0.95, z: 1.6, h: 2.4, seed: 112, mode: "walk", move: [-1.2, 0.45], propR: "PROP_BATU", amp: 0.85 },
        { char: "CHAR_ARKEOLOG_2", x: -1.65, z: 0.9, h: 2.3, seed: 113, gesture: "point", gu: win(0.3, 1), lookAt: 0.8 },
      ] }] },
  { id: "S12", start: 1230, end: 1432, label: "10-30%",
    segs: [{ until: 1, env: makeEnvPerwaraRuntuh, bg: "#E0D2B0",
      camFrom: [-0.3, 2.15, 9.7], camTo: [0.05, 2.05, 9.1], target: [-0.05, 1.85, 0.4],
      extra: [{ build: makePropBatuPuzzle, x: 1.15, z: 0.6, s: 0.8 }],
      cast: [
        { char: "CHAR_ARKEOLOG", x: -0.6, z: 2.5, h: 2.95, seed: 121, gesture: "point", gu: win(0.35, 1), propL: "PROP_PAHAT", lookAt: 0.9 },
        { char: "CHAR_ARKEOLOG_2", x: 0.55, z: 1.7, h: 2.45, seed: 122, gesture: "holdProp", gu: hold, propR: "PROP_BATU", facing: -1, lookAt: -0.7 },
      ] }] },
  { id: "S13", start: 1433, end: 1594, label: "Puzzle Raksasa",
    segs: [{ until: 1, env: makeEnvPerwaraPugar, bg: "#DCE4C8",
      camFrom: [0.35, 2.25, 10.5], camTo: [0, 2.15, 9.9], target: [0, 1.95, 0.3],
      extra: [{ build: makePropBatuPuzzle, x: -1.25, z: 0.8, s: 0.85 },
              { build: makePropArca, x: 1.3, z: 0.2, s: 0.8 }],
      cast: [
        { char: "CHAR_ARKEOLOG", x: -0.45, z: 2.6, h: 2.95, seed: 131, gesture: "orate", gu: (u) => 0.15 + 0.6 * u, propR: "PROP_BATU", lookAt: 0.7 },
        { char: "CHAR_PEKERJA_2", x: 1.05, z: 1.4, h: 2.4, seed: 132, mode: "walk", move: [-1.1, 0.45], propR: "PROP_BATU", amp: 0.85 },
      ] }] },
  { id: "S14", start: 1595, end: 1909, plate: "PROP_PELAT_2026", plate2: "PROP_PELAT_218", plate2At: 0.44,
    segs: [
      { until: 0.44, env: makeEnvRestorasi2026, bg: "#D8E8DC",
        camFrom: [-0.35, 2.45, 11.5], camTo: [0.05, 2.35, 10.9], target: [0, 2.3, 0.2],
        extra: [{ build: makePropPerancah, x: 1.35, z: -0.6, s: 0.75 }],
        cast: [
          { char: "CHAR_ARKEOLOG", x: -0.7, z: 2.9, h: 2.9, seed: 141, gesture: "point", gu: hold, lookAt: 0.8 },
          { char: "CHAR_ARKEOLOG_2", x: 0.95, z: 1.8, h: 2.45, seed: 142, gesture: "greet", gu: win(0.2, 0.95), facing: -1 },
          { char: "CHAR_PEKERJA_1", x: -1.6, z: 1.2, h: 2.35, seed: 143, mode: "walk", move: [1.3, 0.4], propR: "PROP_BATU", amp: 0.85 },
        ] },
      { until: 1, env: makeEnvPrambananUtama, bg: "#DCE8D8",
        camFrom: [0.05, 2.45, 11.5], camTo: [0.4, 2.6, 12.3], target: [-0.2, 2.5, 0],
        cast: [
          { char: "CHAR_ARKEOLOG", x: -0.65, z: 3.4, h: 3.05, seed: 151, gesture: "point", gu: (u) => 0.42 * (1 - u * 0.6), propL: "PROP_PAHAT", lookAt: 0 },
          { char: "CHAR_PEKERJA_1", x: -1.8, z: 0.6, h: 2.3, seed: 152, mode: "walk", move: [2.4, 0.5], propR: "PROP_BATU", amp: 0.85 },
          { char: "CHAR_ARKEOLOG_2", x: 1.5, z: 0.2, h: 2.25, seed: 153, mode: "walk", move: [-2.2, 0.5], amp: 0.8 },
        ] },
    ] },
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
  const [handle] = useState(() => delayRender("Loading Prambanan part and prop PNGs"));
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

const PrambananScene: React.FC<{ frame: number; audio: boolean }> = ({ frame, audio }) => {
  const tex = useAssets();
  const { shot, seg, segIdx, segU } = shotAt(frame);
  const local = frame - shot.start;
  const shotU = local / Math.max(1, shot.end - shot.start);
  const showPlate2 = shot.plate2 && shotU >= (shot.plate2At ?? 0.6);
  return (
    <AbsoluteFill style={{ background: seg.bg }}>
      {audio ? <Audio src={staticFile("prambanan-audio/mix.flac")} /> : null}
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

export const Prambanan: React.FC = () => {
  const frame = useCurrentFrame();
  return <PrambananScene frame={frame} audio />;
};

export const PrambananStills: React.FC = () => {
  const frame = useCurrentFrame();
  const mid = SHOT_MIDS[Math.min(frame, SHOT_MIDS.length - 1)];
  return <PrambananScene frame={mid} audio={false} />;
};

// Static camera motion gate: jalan bawa batu, orasi arkeolog,
// gempa lari, angkat batu perancah. 60 frame each, camera fixed.
const MOTION_SEGS: Array<{ label: string; seg: Seg }> = [
  { label: "1 JALAN BATU", seg: {
      until: 1, env: makeEnvPerwaraRuntuh, bg: "#E4DCC4",
      camFrom: [0, 2.2, 8.6], camTo: [0, 2.2, 8.6], target: [0, 1.9, 0.4],
      cast: [
        { char: "CHAR_PEKERJA_1", x: -1.2, z: 2.2, h: 2.8, seed: 201, mode: "walk", move: [2.4, 0], propR: "PROP_BATU" },
        { char: "CHAR_ARKEOLOG", x: -1.35, z: 0.2, h: 2.35, seed: 202, gesture: "point", gu: win(0.2, 0.9) },
        { char: "CHAR_PEKERJA_2", x: 1.35, z: 0.2, h: 2.35, seed: 203, facing: -1, propR: "PROP_BATU" },
      ] } },
  { label: "2 ORASI", seg: {
      until: 1, env: makeEnvPrambananUtama, bg: "#DCE8D8",
      camFrom: [0, 2.5, 10.4], camTo: [0, 2.5, 10.4], target: [0, 2.4, 0],
      cast: [
        { char: "CHAR_ARKEOLOG", x: 0, z: 3.0, h: 2.9, seed: 211, gesture: "orate", gu: (u) => 0.12 + 0.76 * u, propL: "PROP_PAHAT" },
        { char: "CHAR_PEKERJA_1", x: -1.35, z: 0.8, h: 2.35, seed: 212, gesture: "greet", gu: win(0.5, 1) },
        { char: "CHAR_ARKEOLOG_2", x: 1.35, z: 0.8, h: 2.35, seed: 213, gesture: "point", gu: win(0.3, 0.9), facing: -1 },
      ] } },
  { label: "3 GEMPA LARI", seg: {
      until: 1, env: makeEnvGempa, bg: "#D8C8A8",
      camFrom: [0, 2.45, 10.0], camTo: [0, 2.45, 10.0], target: [0, 2.35, 0],
      cast: [
        { char: "CHAR_WARGA_1", x: -1.3, z: 2.8, h: 2.8, seed: 221, mode: "run", move: [2.6, 0], gesture: "surprise", gu: hold },
        { char: "CHAR_WARGA_2", x: 1.3, z: 1.2, h: 2.4, seed: 222, mode: "run", move: [-2.2, 0.4], gesture: "surprise", gu: hold, facing: -1 },
      ] } },
  { label: "4 ANGKAT BATU", seg: {
      until: 1, env: makeEnvPemugaran1918, bg: "#E8DCBE",
      camFrom: [0, 2.3, 9.2], camTo: [0, 2.3, 9.2], target: [0, 2.1, 0.2],
      extra: [{ build: makePropGerobakBatu, x: 1.25, z: 0.4, s: 0.7 }],
      cast: [
        { char: "CHAR_PEKERJA_1", x: -0.9, z: 2.6, h: 2.85, seed: 231, gesture: "holdProp", gu: (u) => u, propR: "PROP_BATU" },
        { char: "CHAR_PEKERJA_2", x: 0.9, z: 1.4, h: 2.4, seed: 232, mode: "walk", move: [-1.4, 0.4], propR: "PROP_BATU" },
        { char: "CHAR_ARKEOLOG_2", x: -1.5, z: 0.6, h: 2.3, seed: 233, gesture: "point", gu: win(0.25, 0.9) },
      ] } },
];

export const PrambananMotionTest: React.FC = () => {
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
