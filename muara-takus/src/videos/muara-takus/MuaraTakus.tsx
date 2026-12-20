// MuaraTakus.tsx - gaya lama INFOIN AJA: kartun 2D part-rig hidup
// di dunia 3D code-built, pipeline sama Adityawarman/Prambanan.
// 14 shot, 1750 frame, VO asisten 57,83 detik + ekor 0,5 detik,
// subtitle Full Ricks satu kata timing Whisper kata asli.
// Batas shot dikunci ke awal kalimat Whisper (lihat subtitleWords).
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
  makeEnvDebatAhli, makeEnvGarisWaktu, makeEnvHutanMenelan,
  makeEnvKompleks, makeEnvPencatatan1860, makeEnvPerahuKampar,
  makeEnvStupa14, makeEnvStupaTepiSungai, makeEnvSungaiSriwijaya,
  makePropMapBoard, makePropPerahu, makePropTripod, makePropTumpukanBata,
} from "./assetlib3d";
import {
  CHAR_IDS, animateRig, attachHandProp, billboardRig, buildRig,
  loadPartTextures, texturesFor,
  type CharId, type GestureKind, type Locomotion, type Rig,
} from "./rig";
import { SUBTITLE_WORDS } from "./subtitleWords";

export const MUARA_FRAMES = 1750;
export const SHOT_MIDS = [50, 144, 239, 321, 421, 562, 704, 826, 967, 1134, 1248, 1388, 1545, 1673];
export const MOTION_FRAMES = 240;

const PROP_META: Record<string, { size: [number, number]; pivot: [number, number]; h: number }> = {
  PROP_DAYUNG: { size: [300, 1100], pivot: [0.5, 0.145], h: 0.58 },
  PROP_KITAB: { size: [700, 560], pivot: [0.5, 0.5], h: 0.21 },
  PROP_BATA: { size: [640, 420], pivot: [0.5, 0.5], h: 0.17 },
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
type Extra = {
  build: () => Asset3D; x: number; y?: number; z: number;
  s?: number; ry?: number; move?: [number, number];
};
type Seg = {
  until: number; env: () => Asset3D; cast: Cast[]; floorY?: number;
  camFrom: [number, number, number]; camTo: [number, number, number];
  target: [number, number, number]; bg: string; sun?: string; sunI?: number;
  extra?: Extra[];
};
type Shot = {
  id: string; start: number; end: number; segs: Seg[];
  plate?: string; label?: string;
};
const hold = (u: number) => 0.5 * Math.min(1, u * 3);
const win = (a: number, b: number) => (u: number) =>
  Math.min(1, Math.max(0, (u - a) / (b - a)));

const SHOTS: Shot[] = [
  // S01 hook: Seribu tiga ratus tahun. Atau sembilan ratus?
  { id: "S01", start: 0, end: 100, plate: "PROP_PELAT_1300_900",
    segs: [{ until: 1, env: makeEnvStupaTepiSungai, bg: "#CFE4DA", floorY: 0.34,
      camFrom: [0.4, 2.5, 11.8], camTo: [0.05, 2.35, 10.9], target: [-0.2, 2.6, 0],
      cast: [
        { char: "CHAR_BIKSU", x: -0.95, z: 3.4, h: 3.0, seed: 11, gesture: "point", gu: hold, lookFrom: -1, lookAt: 0 },
        { char: "CHAR_BIKSU2", x: 1.5, z: 1.5, h: 2.3, seed: 12, mode: "walk", move: [-0.75, 0.45], amp: 0.85 },
        { char: "CHAR_PENDAYUNG", x: -1.85, z: 0.6, h: 2.3, seed: 13, mode: "walk", move: [1.3, 0.5], amp: 0.8, propR: "PROP_DAYUNG" },
      ] }] },
  // S02: Umur candi ini, ahli saja masih debat.
  { id: "S02", start: 101, end: 188, label: "AHLI MASIH DEBAT",
    segs: [{ until: 1, env: makeEnvDebatAhli, bg: "#D8E8DC", floorY: 0.3,
      camFrom: [-0.5, 2.3, 10.4], camTo: [0.3, 2.2, 9.6], target: [0, 2.3, 0.2],
      cast: [
        { char: "CHAR_AHLI1", x: -0.74, z: 3.1, h: 2.6, seed: 21, gesture: "scratch", gu: (u) => 0.25 + 0.55 * u },
        { char: "CHAR_AHLI2", x: 0.9, z: 2.2, h: 2.4, seed: 22, facing: -1, gesture: "point", gu: win(0.35, 0.95), propL: "PROP_BATA" },
        { char: "CHAR_BIKSU", x: -1.85, z: 0.9, h: 2.3, seed: 23, mode: "walk", move: [1.5, 0.4] },
      ] }] },
  // S03: Namanya Muara Takus. Di Kampar, Riau.
  { id: "S03", start: 189, end: 289, label: "MUARA TAKUS",
    segs: [{ until: 1, env: makeEnvKompleks, bg: "#CFE4DA", floorY: 0.32,
      camFrom: [0.6, 2.55, 11.4], camTo: [-0.1, 2.4, 10.5], target: [0, 2.5, 0],
      cast: [
        { char: "CHAR_BIKSU", x: -0.6, z: 3.3, h: 3.05, seed: 31, gesture: "orate", gu: (u) => 0.15 + 0.7 * u },
        { char: "CHAR_BIKSU2", x: 1.25, z: 1.6, h: 2.35, seed: 32, mode: "walk", move: [-1.5, 0.5] },
        { char: "CHAR_PENDAYUNG", x: -1.8, z: 0.8, h: 2.3, seed: 33, mode: "walk", move: [1.6, 0.4], propR: "PROP_DAYUNG" },
      ] }] },
  // S04: Satu-satunya candi di provinsi ini.
  { id: "S04", start: 290, end: 353, label: "KAMPAR, RIAU",
    segs: [{ until: 1, env: makeEnvKompleks, bg: "#D4E6D2", floorY: 0.32,
      camFrom: [-0.3, 2.3, 10.4], camTo: [0.1, 2.2, 9.7], target: [0, 2.25, 0.4],
      extra: [{ build: makePropMapBoard, x: -0.78, y: 0.32, z: 2.25, s: 0.74, ry: 0.03 }],
      cast: [
        { char: "CHAR_AHLI1", x: 0.68, z: 3.1, h: 2.7, seed: 41, facing: -1, gesture: "point", gu: hold },
        { char: "CHAR_AHLI2", x: 1.34, z: 1.9, h: 2.35, seed: 42, facing: -1, gesture: "surprise", gu: win(0.3, 0.9) },
        { char: "CHAR_BIKSU2", x: 1.75, z: 0.8, h: 2.3, seed: 43, mode: "walk", move: [-1.7, 0.4], facing: -1 },
      ] }] },
  // S05: Stupa Mahligainya empat belas meter, bentuknya teratai raksasa.
  { id: "S05", start: 354, end: 489, plate: "PROP_PELAT_14M",
    segs: [{ until: 1, env: makeEnvStupa14, bg: "#C8E2E2", floorY: 0.32,
      camFrom: [0.3, 1.95, 11.6], camTo: [-0.1, 3.3, 10.8], target: [-0.3, 3.4, -1],
      cast: [
        { char: "CHAR_BIKSU", x: -0.95, z: 3.3, h: 3.0, seed: 51, gesture: "point", gu: (u) => 0.2 + 0.5 * u, lookAt: 1 },
        { char: "CHAR_AHLI1", x: 1.08, z: 1.7, h: 2.35, seed: 52, mode: "walk", move: [-0.9, 0.45], propR: "PROP_BATA" },
        { char: "CHAR_BIKSU2", x: -2.0, z: 0.7, h: 2.3, seed: 53, gesture: "greet", gu: win(0.4, 1) },
      ] }] },
  // S06: Di Indonesia tidak ada duanya. Miripnya justru di Thailand dan Myanmar.
  { id: "S06", start: 490, end: 635, label: "THAILAND - MYANMAR",
    segs: [{ until: 1, env: makeEnvStupa14, bg: "#CFE4DA", floorY: 0.32,
      camFrom: [-0.6, 2.7, 11.8], camTo: [0.4, 2.55, 11.0], target: [0, 2.9, -1.2],
      cast: [
        { char: "CHAR_BIKSU2", x: -0.7, z: 3.3, h: 3.0, seed: 61, gesture: "orate", gu: (u) => 0.15 + 0.7 * u },
        { char: "CHAR_BIKSU", x: 1.15, z: 1.8, h: 2.45, seed: 62, facing: -1, gesture: "point", gu: win(0.45, 1) },
        { char: "CHAR_PENDAYUNG", x: -1.95, z: 0.8, h: 2.3, seed: 63, mode: "walk", move: [1.7, 0.4], propR: "PROP_DAYUNG" },
      ] }] },
  // S07: Tapi tunggu. Siapa yang membangun sebesar ini, di pedalaman sungai?
  { id: "S07", start: 636, end: 773, label: "TAPI TUNGGU",
    segs: [{ until: 1, env: makeEnvPerahuKampar, bg: "#CFE4DA", floorY: 0,
      camFrom: [0.25, 2.55, 10.9], camTo: [-0.1, 2.4, 10.2], target: [0, 1.95, 0.2],
      extra: [{ build: makePropPerahu, x: 0.05, y: 0.10, z: 2.2, s: 0.94, ry: -0.06, move: [-0.4, 0.2] }],
      cast: [
        { char: "CHAR_BIKSU", x: -0.28, z: 2.35, y: 1.02, h: 2.65, seed: 71, mode: "sit", gesture: "surprise", gu: win(0.05, 0.55), move: [-0.4, 0.2] },
        { char: "CHAR_PENDAYUNG", x: 0.82, z: 2.2, y: 1.02, h: 2.5, seed: 72, mode: "sit", gesture: "paddle", gu: (u) => 0.45 * (1 - u) + 0.1, propR: "PROP_DAYUNG", move: [-0.4, 0.2] },
        { char: "CHAR_BIKSU2", x: -1.08, z: 2.55, y: 1.02, h: 2.35, seed: 73, mode: "sit", gesture: "point", gu: win(0.4, 1), move: [-0.4, 0.2] },
      ] }] },
  // S08: Biksu Buddha menyusuri Sungai Kampar pada masa Sriwijaya.
  { id: "S08", start: 774, end: 878, label: "MASA SRIWIJAYA",
    segs: [{ until: 1, env: makeEnvSungaiSriwijaya, bg: "#DCEAD8", floorY: 0,
      camFrom: [-0.35, 2.55, 11.0], camTo: [0.15, 2.4, 10.3], target: [0, 1.95, 0.1],
      extra: [{ build: makePropPerahu, x: -0.45, y: 0.10, z: 2.15, s: 0.96, ry: 0.05, move: [0.8, 0.25] }],
      cast: [
        { char: "CHAR_BIKSU", x: -1.02, z: 2.25, y: 1.04, h: 2.65, seed: 81, mode: "sit", gesture: "orate", gu: (u) => 0.2 + 0.6 * u, move: [0.8, 0.25] },
        { char: "CHAR_PENDAYUNG", x: 0.58, z: 2.1, y: 1.04, h: 2.5, seed: 82, mode: "sit", gesture: "paddle", gu: () => 0.5, propR: "PROP_DAYUNG", move: [0.8, 0.25] },
        { char: "CHAR_BIKSU2", x: -0.22, z: 2.5, y: 1.04, h: 2.35, seed: 83, mode: "sit", gesture: "greet", gu: win(0.3, 0.95), move: [0.8, 0.25] },
      ] }] },
  // S09: Penelitian karbon 2022 bilang, pembangunannya mulai abad ketujuh.
  { id: "S09", start: 879, end: 1055, label: "KARBON 2022",
    segs: [{ until: 1, env: makeEnvGarisWaktu, bg: "#D8E8DC", floorY: 0.3,
      camFrom: [-0.7, 2.35, 10.8], camTo: [-0.1, 2.25, 10.0], target: [-0.4, 2.3, 0],
      cast: [
        { char: "CHAR_AHLI1", x: -0.94, z: 3.05, h: 2.6, seed: 91, gesture: "point", gu: win(0.25, 0.9), propL: "PROP_KITAB" },
        { char: "CHAR_AHLI2", x: 0.98, z: 2.1, h: 2.35, seed: 92, facing: -1, gesture: "scratch", gu: (u) => 0.3 + 0.45 * u },
        { char: "CHAR_BIKSU", x: 2.0, z: 0.9, h: 2.3, seed: 93, mode: "walk", move: [-1.8, 0.4], facing: -1 },
      ] }] },
  // S10: Masalahnya, ahli lain bilang bangunan tersisa baru abad kesebelas.
  { id: "S10", start: 1056, end: 1213, label: "MASALAHNYA",
    segs: [{ until: 1, env: makeEnvGarisWaktu, bg: "#E2E4C4", floorY: 0.3,
      camFrom: [0.7, 2.35, 10.8], camTo: [0.1, 2.25, 10.0], target: [0.4, 2.3, 0],
      cast: [
        { char: "CHAR_AHLI2", x: 0.94, z: 3.05, h: 2.6, seed: 101, facing: -1, gesture: "point", gu: win(0.2, 0.9), propR: "PROP_BATA" },
        { char: "CHAR_AHLI1", x: -0.98, z: 2.1, h: 2.35, seed: 102, gesture: "surprise", gu: win(0.35, 0.9) },
        { char: "CHAR_BIKSU2", x: -2.05, z: 0.9, h: 2.3, seed: 103, mode: "walk", move: [1.8, 0.4] },
      ] }] },
  // S11: Selisihnya empat ratus tahun.
  { id: "S11", start: 1214, end: 1282, plate: "PROP_PELAT_400",
    segs: [{ until: 1, env: makeEnvGarisWaktu, bg: "#E8D9B0", floorY: 0.3,
      camFrom: [0, 2.25, 10.2], camTo: [0, 2.2, 9.6], target: [0, 2.2, 0.2],
      cast: [
        { char: "CHAR_AHLI1", x: -0.86, z: 3.0, h: 2.55, seed: 111, gesture: "scratch", gu: (u) => 0.35 + 0.4 * u },
        { char: "CHAR_AHLI2", x: 0.86, z: 2.95, h: 2.5, seed: 112, facing: -1, gesture: "scratch", gu: (u) => 0.3 + 0.45 * u },
        { char: "CHAR_BIKSU", x: 0, z: 1.35, h: 2.3, seed: 113, gesture: "surprise", gu: win(0.3, 0.9) },
      ] }] },
  // S12: Dibangun bertahap, dipakai, ditinggalkan, hilang dari catatan.
  { id: "S12", start: 1283, end: 1494, label: "HILANG DARI CATATAN",
    segs: [{ until: 1, env: makeEnvHutanMenelan, bg: "#A8C4B4", floorY: 0.3, sunI: 1.75,
      camFrom: [0.5, 2.45, 11.2], camTo: [-0.2, 2.3, 10.3], target: [-0.2, 2.5, -0.6],
      cast: [
        { char: "CHAR_BIKSU", x: -0.95, z: 3.2, h: 2.95, seed: 121, mode: "walk", move: [1.9, 0.25], amp: 0.8 },
        { char: "CHAR_BIKSU2", x: 1.35, z: 1.9, h: 2.45, seed: 122, facing: -1, gesture: "bow", gu: win(0.45, 1) },
        { char: "CHAR_PENDAYUNG", x: -2.0, z: 1.0, h: 2.3, seed: 123, mode: "walk", move: [1.7, 0.4], propR: "PROP_DAYUNG" },
      ] }] },
  // S13: Baru dicatat lagi tahun seribu delapan ratus enam puluh.
  { id: "S13", start: 1495, end: 1596, plate: "PROP_PELAT_1860",
    segs: [{ until: 1, env: makeEnvPencatatan1860, bg: "#DCE8D4", floorY: 0.3,
      camFrom: [-0.5, 2.4, 11.0], camTo: [0.1, 2.3, 10.2], target: [0, 2.4, -0.2],
      extra: [{ build: makePropTumpukanBata, x: -1.9, y: 0.3, z: 2.6, s: 0.62 }],
      cast: [
        { char: "CHAR_PENCATAT", x: -0.65, z: 3.25, h: 3.0, seed: 131, gesture: "write", gu: (u) => 0.25 + 0.55 * u, propL: "PROP_KITAB" },
        { char: "CHAR_AHLI1", x: 1.42, z: 1.8, h: 2.4, seed: 132, facing: -1, gesture: "point", gu: win(0.35, 0.95) },
        { char: "CHAR_BIKSU", x: -2.05, z: 0.9, h: 2.3, seed: 133, mode: "walk", move: [1.6, 0.4] },
      ] }] },
  // S14 penutup loop frame 1: pusat Sriwijaya atau tempat singgah?
  { id: "S14", start: 1597, end: 1749, plate: "PROP_PELAT_1300_900",
    segs: [{ until: 1, env: makeEnvStupaTepiSungai, bg: "#CFE4DA", floorY: 0.34,
      camFrom: [0.05, 2.35, 10.9], camTo: [0.4, 2.5, 11.8], target: [-0.2, 2.6, 0],
      cast: [
        { char: "CHAR_BIKSU", x: -0.95, z: 3.4, h: 3.0, seed: 141, gesture: "point", gu: (u) => 0.42 * (1 - u * 0.55) },
        { char: "CHAR_BIKSU2", x: 1.5, z: 1.5, h: 2.3, seed: 142, mode: "walk", move: [-0.75, 0.45], amp: 0.85 },
        { char: "CHAR_PENDAYUNG", x: -1.85, z: 0.6, h: 2.3, seed: 143, mode: "walk", move: [1.3, 0.5], amp: 0.8, propR: "PROP_DAYUNG" },
      ] }] },
];

// ------------------------------------------------------------------ scene
type Built = {
  key: string; env: Asset3D;
  extras: Array<{ asset: Asset3D; extra: Extra }>;
  rigs: Array<{ rig: Rig; cast: Cast }>;
};
const buildSeg = (key: string, seg: Seg, partTex: TexMap, propTex: TexMap): Built => {
  const env = seg.env();
  const extras = (seg.extra ?? []).map((extra) => {
    const a = extra.build();
    a.g.position.set(extra.x, extra.y ?? 0, extra.z);
    if (extra.s) a.g.scale.setScalar(extra.s);
    if (extra.ry) a.g.rotation.y = extra.ry;
    return { asset: a, extra };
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
  built.env.update(t, u);
  for (const { asset: a, extra } of built.extras) {
    a.update(t, u);
    // Update asset menulis bob y relatif (perahu), posisi dasar dari extra.
    const bobY = a.g.position.y;
    a.g.position.set(
      extra.x + (extra.move?.[0] ?? 0) * u,
      (extra.y ?? 0) + bobY,
      extra.z + (extra.move?.[1] ?? 0) * u,
    );
  }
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
      {built.extras.map(({ asset: a }, i) => <primitive key={i} object={a.g} />)}
      {built.rigs.map(({ rig }, i) => <primitive key={i} object={rig.root} />)}
      <hemisphereLight args={["#FFF6E0", "#5E6A4E", 1.0]} />
      <directionalLight position={[6, 10, 7]} intensity={sunI} color={seg.sun ?? "#FFF1D8"} castShadow
        shadow-mapSize-width={2048} shadow-mapSize-height={2048}
        shadow-camera-left={-9} shadow-camera-right={9}
        shadow-camera-top={9} shadow-camera-bottom={-9}
        shadow-camera-near={1} shadow-camera-far={48} shadow-bias={-0.0004} />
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

const PLATE_WIDTH: Record<string, number> = {
  PROP_PELAT_1300_900: 780,
  PROP_PELAT_14M: 580,
  PROP_PELAT_400: 620,
  PROP_PELAT_1860: 560,
};
const Plate: React.FC<{ file: string; localFrame: number }> = ({ file, localFrame }) => {
  const pop = interpolate(localFrame, [0, 7, 12], [0.72, 1.08, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  return (
    <Img src={staticFile(`main-assets/${file}.png`)} alt="" style={{
      position: "absolute", top: 52, left: "50%",
      width: PLATE_WIDTH[file] ?? 600,
      transform: `translateX(-50%) scale(${pop})`,
      transformOrigin: "center top",
      filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.35))",
    }} />
  );
};

// ------------------------------------------------------------------ comps
const useAssets = () => {
  const [tex, setTex] = useState<{ part: TexMap; prop: TexMap } | null>(null);
  const [handle] = useState(() => delayRender("Loading Muara Takus part and prop PNGs"));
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

const PlaceLabel: React.FC<{ text: string; localFrame: number }> = ({ text, localFrame }) => {
  const opacity = interpolate(localFrame, [0, 10, 120, 145], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  return (
    <div style={{
      position: "absolute", top: 48, left: 42, opacity,
      fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: 64,
      color: "#FFFFFF", letterSpacing: 1,
      WebkitTextStroke: "6px #000000", paintOrder: "stroke fill",
      textShadow: "0 4px 0 rgba(0,0,0,0.5)",
    }}>
      {text}
    </div>
  );
};

const MuaraScene: React.FC<{ frame: number; audio: boolean }> = ({ frame, audio }) => {
  const tex = useAssets();
  const { shot, seg, segIdx, segU } = shotAt(frame);
  const local = frame - shot.start;
  return (
    <AbsoluteFill style={{ background: seg.bg }}>
      {audio ? <Audio src={staticFile("muara-audio/mix.flac")} /> : null}
      {tex ? (
        <ThreeCanvas width={1080} height={1920} shadows
          gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
          camera={{ fov: 42, near: 0.1, far: 160 }}>
          <Stage seg={seg} segKey={`${shot.id}-${segIdx}`} u={segU} frame={frame}
            partTex={tex.part} propTex={tex.prop} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {shot.label ? <PlaceLabel text={shot.label} localFrame={local} /> : null}
        {shot.plate ? <Plate file={shot.plate} localFrame={local} /> : null}
        <Subtitle frame={frame} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const MuaraTakus: React.FC = () => {
  const frame = useCurrentFrame();
  return <MuaraScene frame={frame} audio />;
};

export const MuaraTakusStills: React.FC = () => {
  const frame = useCurrentFrame();
  const mid = SHOT_MIDS[Math.min(frame, SHOT_MIDS.length - 1)];
  return <MuaraScene frame={mid} audio={false} />;
};

// Static camera motion gate: jalan biksu, garuk kepala ahli,
// dayung perahu, tulis pencatat. 60 frame each, camera fixed.
const MOTION_SEGS: Array<{ label: string; seg: Seg }> = [
  { label: "1 JALAN BIKSU", seg: {
      until: 1, env: makeEnvKompleks, bg: "#CFE4DA", floorY: 0.32,
      camFrom: [0, 2.3, 9.4], camTo: [0, 2.3, 9.4], target: [0, 2.1, 0.4],
      cast: [
        { char: "CHAR_BIKSU", x: -1.25, z: 2.4, h: 2.9, seed: 201, mode: "walk", move: [2.5, 0] },
        { char: "CHAR_BIKSU2", x: -1.4, z: 0.4, h: 2.35, seed: 202, gesture: "point", gu: win(0.2, 0.9) },
        { char: "CHAR_PENDAYUNG", x: 1.4, z: 0.4, h: 2.35, seed: 203, facing: -1, propR: "PROP_DAYUNG" },
      ] } },
  { label: "2 GARUK AHLI", seg: {
      until: 1, env: makeEnvDebatAhli, bg: "#D8E8DC", floorY: 0.3,
      camFrom: [0, 2.4, 9.8], camTo: [0, 2.4, 9.8], target: [0, 2.3, 0],
      cast: [
        { char: "CHAR_AHLI1", x: -0.7, z: 2.9, h: 2.95, seed: 211, gesture: "scratch", gu: (u) => 0.25 + 0.55 * u },
        { char: "CHAR_AHLI2", x: 1.05, z: 1.6, h: 2.5, seed: 212, facing: -1, gesture: "point", gu: win(0.3, 0.95), propL: "PROP_BATA" },
      ] } },
  { label: "3 DAYUNG KAMPAR", seg: {
      until: 1, env: makeEnvPerahuKampar, bg: "#CFE4DA", floorY: 0,
      camFrom: [0, 2.5, 9.4], camTo: [0, 2.5, 9.4], target: [0, 2.15, 0.4],
      extra: [{ build: makePropPerahu, x: -0.5, y: 0.10, z: 2.3, s: 0.94, ry: -0.06, move: [1.0, 0.15] }],
      cast: [
        { char: "CHAR_PENDAYUNG", x: 0.35, z: 2.25, y: 1.02, h: 2.6, seed: 221, mode: "sit", gesture: "paddle", gu: () => 0.5, propR: "PROP_DAYUNG", move: [1.0, 0.15] },
        { char: "CHAR_BIKSU", x: -1.05, z: 2.4, y: 1.02, h: 2.7, seed: 222, mode: "sit", gesture: "orate", gu: (u) => 0.2 + 0.6 * u, move: [1.0, 0.15] },
      ] } },
  { label: "4 TULIS 1860", seg: {
      until: 1, env: makeEnvPencatatan1860, bg: "#DCE8D4", floorY: 0.3,
      camFrom: [0, 2.35, 9.8], camTo: [0, 2.35, 9.8], target: [0, 2.2, 0.2],
      extra: [{ build: makePropTripod, x: 1.5, y: 0.3, z: 1.2, s: 0.95 }],
      cast: [
        { char: "CHAR_PENCATAT", x: -0.6, z: 2.9, h: 2.95, seed: 231, gesture: "write", gu: (u) => 0.25 + 0.55 * u, propL: "PROP_KITAB" },
        { char: "CHAR_AHLI1", x: 1.15, z: 1.5, h: 2.45, seed: 232, facing: -1, mode: "walk", move: [-1.2, 0.4] },
      ] } },
];

export const MuaraTakusMotionTest: React.FC = () => {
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
          camera={{ fov: 42, near: 0.1, far: 160 }}>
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
