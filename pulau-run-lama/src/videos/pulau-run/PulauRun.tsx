// PulauRun.tsx - gaya lama INFOIN AJA: kartun 2D part-rig hidup
// di dunia 3D code-built, pola Krakatau dan Teuku Umar, bukan kit
// Ricks. 12 shot, 1800 frame, VO Helio 59,44 detik tanpa speed,
// kata terakhir 58,96 detik, subtitle Full Ricks satu kata timing
// Whisper asli. Frame 1: Run kiri, Manhattan kanan, biji pala
// fuli tengah, wajah Banda besar kaget, plate 3 KM utuh.
// Kamera glide semua shot dengan parallax, papan bertiang,
// kaki cast di dermaga atau darat, tidak di air, tidak nembus meja.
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
  makeEnvDermagaMuat, makeEnvFrame1, makeEnvGudang, makeEnvLautRun,
  makeEnvManhattanRun, makeEnvMejaBreda, makeEnvNewAmsterdam,
  makeEnvPetaBanda, makeEnvPetaDuo, makeEnvPohonPala,
  makeEnvRunBelanda, makeEnvTukarTanya,
} from "./assetlib3d";
import {
  CHAR_IDS, animateRig, attachHandProp, billboardRig, buildRig,
  loadPartTextures, texturesFor,
  type CharId, type GestureKind, type Locomotion, type Rig,
} from "./rig";
import { SUBTITLE_WORDS } from "./subtitleWords";

export const PULAU_RUN_FRAMES = 1800;
export const SHOT_MIDS = [83, 216, 303, 418, 534, 618, 800, 963, 1082, 1276, 1483, 1693];
export const MOTION_FRAMES = 360;

const PROP_META: Record<string, { size: [number, number]; pivot: [number, number]; h: number }> = {
  // Prop tangan unit rig (root diskala tinggi karakter), bukan world.
  PROP_KARUNG_PALA: { size: [560, 680], pivot: [0.5, 0.135], h: 0.52 },
  PROP_BIJI_PALA: { size: [520, 640], pivot: [0.5, 0.8], h: 0.42 },
  PROP_DOKUMEN: { size: [560, 680], pivot: [0.5, 0.824], h: 0.5 },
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
  target: [number, number, number]; targetTo?: [number, number, number]; bg: string; sun?: string; sunI?: number;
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
  // S01 frame 1: Pulau sepanjang tiga kilometer ini katanya
  // ditukar dengan Manhattan. Beneran? Run kiri, Manhattan kanan,
  // biji pala fuli tengah, Banda besar bawah kaget menoleh kanan.
  { id: "S01", start: 0, end: 166, plate: "PROP_PELAT_3KM",
    segs: [{ until: 1, env: makeEnvFrame1, bg: "#1E2A3A", floorY: 0.02, sun: "#FFD9A0", sunI: 1.75,
      camFrom: [-1.6, 2.95, 11.9], camTo: [0.9, 2.35, 9.8], target: [0.35, 3.05, -0.5], targetTo: [-0.3, 2.9, -0.5],
      cast: [
        { char: "CHAR_BANDA", x: -0.72, z: 3.0, h: 3.3, seed: 11, gesture: "surprise", gu: hold, lookAt: 1 },
        { char: "CHAR_VOC", x: 0.78, z: 2.85, h: 3.0, seed: 12, facing: -1, gesture: "point", gu: win(0.25, 0.95) },
        { char: "CHAR_KULI", x: -1.5, z: 1.0, h: 2.3, seed: 13, mode: "walk", move: [0.9, 0.45], propR: "PROP_KARUNG_PALA" },
      ] }] },
  // S02: Namanya Pulau Run, di Banda, Maluku. Glide rendah laut
  // Banda menuju Run, kapal layar dan ombak bergerak, cast dermaga.
  { id: "S02", start: 167, end: 266,
    segs: [{ until: 1, env: makeEnvLautRun, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [1.65, 2.9, 11.8], camTo: [-0.9, 2.3, 9.7], target: [-0.3, 3.0, -0.6], targetTo: [0.25, 2.9, -0.6],
      cast: [
        { char: "CHAR_BANDA", x: -0.85, z: 3.0, h: 3.05, seed: 21, gesture: "point", gu: win(0.2, 0.95), propL: "PROP_BIJI_PALA" },
        { char: "CHAR_KULI", x: 0.92, z: 2.8, h: 2.85, seed: 22, facing: -1, mode: "walk", move: [-0.55, 0.35], propR: "PROP_KARUNG_PALA" },
        { char: "CHAR_VOC", x: 1.5, z: 0.95, h: 2.3, seed: 23, facing: -1, gesture: "orate", gu: (u) => 0.2 + 0.6 * u },
      ] }] },
  // S03 peta 2,5 detik: Dulu, pala hanya tumbuh di Banda. Peta
  // Banda terbaca, Run berpin, cast menunjuk dari lantai ruangan.
  { id: "S03", start: 267, end: 340,
    segs: [{ until: 1, env: makeEnvPetaBanda, bg: "#C9BFA4", floorY: 0.02, sunI: 1.9,
      camFrom: [-1.45, 3.1, 12.2], camTo: [0.85, 2.5, 10.2], target: [0.25, 3.25, -0.6], targetTo: [-0.2, 3.1, -0.6],
      cast: [
        { char: "CHAR_BANDA", x: -0.88, z: 3.05, h: 2.95, seed: 31, gesture: "point", gu: hold },
        { char: "CHAR_VOC", x: 0.92, z: 2.8, h: 2.8, seed: 32, facing: -1, gesture: "scratch", gu: (u) => 0.2 + 0.6 * u },
        { char: "CHAR_KULI", x: -1.52, z: 1.0, h: 2.3, seed: 33, mode: "walk", move: [1.0, 0.4] },
      ] }] },
  // S04: Satu pohon menghasilkan pala dan fuli, rempah mahal
  // buruan Eropa. Pohon pala raksasa, buah membelah biji fuli.
  { id: "S04", start: 341, end: 496,
    segs: [{ until: 1, env: makeEnvPohonPala, bg: "#CFE4DA", floorY: 0.08,
      camFrom: [1.65, 2.95, 11.8], camTo: [-0.9, 2.35, 9.8], target: [-0.3, 3.05, -0.5], targetTo: [0.25, 2.9, -0.5],
      cast: [
        { char: "CHAR_BANDA", x: -0.85, z: 3.0, h: 3.05, seed: 41, gesture: "holdProp", gu: hold, propR: "PROP_BIJI_PALA" },
        { char: "CHAR_KULI", x: 0.92, z: 2.8, h: 2.85, seed: 42, facing: -1, mode: "walk", move: [-0.5, 0.4], propR: "PROP_KARUNG_PALA" },
        { char: "CHAR_INGGRIS", x: 1.5, z: 0.95, h: 2.3, seed: 43, facing: -1, gesture: "surprise", gu: win(0.3, 0.95) },
      ] }] },
  // S05: VOC ingin menguasai semuanya. Karung pala dimuat crane
  // ke kapal, kuli jalan di dermaga, VOC menunggu menunjuk.
  { id: "S05", start: 497, end: 571,
    segs: [{ until: 1, env: makeEnvDermagaMuat, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [-1.65, 2.95, 11.8], camTo: [0.9, 2.35, 9.8], target: [0.3, 3.0, -0.5], targetTo: [-0.25, 2.9, -0.5],
      cast: [
        { char: "CHAR_VOC", x: 0.85, z: 3.0, h: 3.05, seed: 51, facing: -1, gesture: "point", gu: win(0.15, 0.95) },
        { char: "CHAR_KULI", x: -0.95, z: 2.75, h: 2.85, seed: 52, mode: "walk", move: [0.75, 0.35], propR: "PROP_KARUNG_PALA" },
        { char: "CHAR_BANDA", x: -1.52, z: 0.95, h: 2.3, seed: 53, gesture: "orate", gu: (u) => 0.2 + 0.6 * u },
      ] }] },
  // S06: Satu pulau lepas bisa merusak monopoli itu. Gudang VOC,
  // peta monopoli, Run menyala cincin merah berdenyut.
  { id: "S06", start: 572, end: 664,
    segs: [{ until: 1, env: makeEnvGudang, bg: "#B8A888", floorY: 0.02, sunI: 1.85,
      camFrom: [1.55, 3.0, 12.0], camTo: [-0.85, 2.45, 10.0], target: [-0.25, 3.15, -0.6], targetTo: [0.2, 3.0, -0.6],
      cast: [
        { char: "CHAR_VOC", x: -0.88, z: 3.0, h: 3.0, seed: 61, gesture: "point", gu: hold },
        { char: "CHAR_BANDA", x: 0.92, z: 2.8, h: 2.85, seed: 62, facing: -1, gesture: "surprise", gu: win(0.3, 0.95) },
        { char: "CHAR_KULI", x: 1.5, z: 1.0, h: 2.3, seed: 63, facing: -1, mode: "walk", move: [-0.95, 0.4], propR: "PROP_KARUNG_PALA" },
      ] }] },
  // S07 dua segmen: Tapi ceritanya tidak sesederhana tukar pulau.
  // Tahun 1664 Inggris merebut New Amsterdam, calon New York,
  // bendera Inggris naik di tiang benteng.
  { id: "S07", start: 665, end: 936,
    segs: [
      { until: 0.33, env: makeEnvTukarTanya, bg: "#4A3A34", floorY: 0.02, sun: "#FFC98A", sunI: 1.7,
        camFrom: [-1.6, 2.95, 11.9], camTo: [0.85, 2.4, 10.0], target: [0.3, 3.0, -0.5], targetTo: [-0.25, 2.9, -0.5],
        cast: [
          { char: "CHAR_BANDA", x: -0.85, z: 3.0, h: 3.0, seed: 71, gesture: "scratch", gu: (u) => 0.2 + 0.65 * u },
          { char: "CHAR_INGGRIS", x: 0.92, z: 2.8, h: 2.85, seed: 72, facing: -1, gesture: "orate", gu: (u) => 0.2 + 0.6 * u },
          { char: "CHAR_VOC", x: 1.5, z: 0.95, h: 2.3, seed: 73, facing: -1, mode: "walk", move: [-0.9, 0.4] },
        ] },
      { until: 1, env: makeEnvNewAmsterdam, bg: "#CFE4DA", floorY: 0.02,
        camFrom: [1.65, 2.95, 11.8], camTo: [-0.9, 2.35, 9.8], target: [-0.3, 3.05, -0.5], targetTo: [0.25, 2.9, -0.5],
        cast: [
          { char: "CHAR_INGGRIS", x: -0.85, z: 3.0, h: 3.05, seed: 74, gesture: "point", gu: win(0.15, 0.95) },
          { char: "CHAR_VOC", x: 0.92, z: 2.8, h: 2.85, seed: 75, facing: -1, gesture: "surprise", gu: win(0.35, 0.95) },
          { char: "CHAR_KULI", x: -1.52, z: 1.0, h: 2.3, seed: 76, mode: "walk", move: [1.05, 0.4] },
        ] },
    ] },
  // S08: Belanda memegang Run. Benteng, bendera Belanda, kapal
  // VOC, meriam dermaga, cast di dermaga bukan di air.
  { id: "S08", start: 937, end: 989,
    segs: [{ until: 1, env: makeEnvRunBelanda, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [-1.65, 2.95, 11.8], camTo: [0.9, 2.35, 9.8], target: [0.3, 3.05, -0.5], targetTo: [-0.25, 2.9, -0.5],
      cast: [
        { char: "CHAR_VOC", x: -0.85, z: 3.0, h: 3.05, seed: 81, gesture: "oath", gu: win(0.1, 0.95) },
        { char: "CHAR_BANDA", x: 0.92, z: 2.8, h: 2.85, seed: 82, facing: -1, gesture: "point", gu: win(0.25, 0.95), propL: "PROP_BIJI_PALA" },
        { char: "CHAR_KULI", x: 1.5, z: 1.0, h: 2.3, seed: 83, facing: -1, mode: "walk", move: [-0.9, 0.4] },
      ] }] },
  // S09: Tiga tahun kemudian, Perjanjian Breda bilang, masing
  // masing mempertahankan yang dikuasainya. Meja Breda, dua pihak
  // berhadapan di belakang meja, dokumen dan segel di atas meja.
  { id: "S09", start: 990, end: 1174,
    segs: [{ until: 1, env: makeEnvMejaBreda, bg: "#A89878", floorY: 0.02, sunI: 1.8,
      camFrom: [1.5, 3.0, 11.9], camTo: [-0.85, 2.45, 10.0], target: [-0.25, 3.0, -0.4], targetTo: [0.2, 2.9, -0.4],
      cast: [
        { char: "CHAR_VOC", x: -0.92, z: 0.55, h: 3.1, seed: 91, gesture: "holdProp", gu: hold, propR: "PROP_DOKUMEN" },
        { char: "CHAR_INGGRIS", x: 0.92, z: 0.55, h: 3.1, seed: 92, facing: -1, gesture: "point", gu: win(0.2, 0.95) },
        { char: "CHAR_BANDA", x: -1.5, z: 1.0, h: 2.55, seed: 93, gesture: "surprise", gu: win(0.35, 0.95) },
      ] }] },
  // S10: Inggris mempertahankan New Netherland, termasuk
  // Manhattan. Belanda mempertahankan Run dan Suriname. Dua peta
  // berdampingan, papan STATUS QUO bertiang.
  { id: "S10", start: 1175, end: 1378,
    segs: [{ until: 1, env: makeEnvPetaDuo, bg: "#C9BFA4", floorY: 0.02, sunI: 1.9,
      camFrom: [-1.5, 3.05, 12.1], camTo: [0.85, 2.5, 10.1], target: [0.25, 3.2, -0.6], targetTo: [-0.2, 3.05, -0.6],
      cast: [
        { char: "CHAR_INGGRIS", x: -0.88, z: 3.0, h: 2.95, seed: 101, gesture: "point", gu: win(0.1, 0.9) },
        { char: "CHAR_VOC", x: 0.92, z: 2.85, h: 2.9, seed: 102, facing: -1, gesture: "point", gu: win(0.45, 0.98) },
        { char: "CHAR_BANDA", x: -1.52, z: 1.0, h: 2.3, seed: 103, mode: "walk", move: [1.0, 0.4], propR: "PROP_BIJI_PALA" },
      ] }] },
  // S11 dua segmen: Jadi tidak ada pasal tukar Run dengan
  // Manhattan, coret merah. Dua klaim besar hanya dikunci dalam
  // satu perjanjian, Manhattan modern lawan Run tenang.
  { id: "S11", start: 1379, end: 1587,
    segs: [
      { until: 0.52, env: () => makeEnvManhattanRun(true), bg: "#4A3A34", floorY: 0.02, sun: "#FFC98A", sunI: 1.7,
        camFrom: [1.6, 2.95, 11.9], camTo: [-0.85, 2.4, 10.0], target: [-0.3, 3.05, -0.5], targetTo: [0.25, 2.9, -0.5],
        cast: [
          { char: "CHAR_BANDA", x: -0.85, z: 3.0, h: 3.05, seed: 111, gesture: "orate", gu: (u) => 0.2 + 0.65 * u },
          { char: "CHAR_VOC", x: 0.92, z: 2.8, h: 2.85, seed: 112, facing: -1, gesture: "scratch", gu: (u) => 0.2 + 0.6 * u },
          { char: "CHAR_INGGRIS", x: 1.5, z: 0.95, h: 2.3, seed: 113, facing: -1, mode: "walk", move: [-0.9, 0.4] },
        ] },
      { until: 1, env: () => makeEnvManhattanRun(false), bg: "#CFE4DA", floorY: 0.02,
        camFrom: [-0.85, 2.4, 10.0], camTo: [-1.65, 2.95, 11.9], target: [0.25, 2.9, -0.5], targetTo: [0.35, 3.05, -0.5],
        cast: [
          { char: "CHAR_BANDA", x: -0.85, z: 3.0, h: 3.05, seed: 114, gesture: "point", gu: win(0.15, 0.95), propL: "PROP_BIJI_PALA" },
          { char: "CHAR_INGGRIS", x: 0.92, z: 2.8, h: 2.85, seed: 115, facing: -1, gesture: "greet", gu: win(0.25, 0.95) },
          { char: "CHAR_KULI", x: -1.52, z: 1.0, h: 2.3, seed: 116, mode: "walk", move: [1.05, 0.4] },
        ] },
    ] },
  // S12 loop frame 1 dua segmen: Kalau kamu hidup tahun 1667,
  // kamu pilih pala Banda atau Manhattan? Segmen dua Banda
  // menunjuk bertanya ke penonton, kamera balik ke frame 1.
  { id: "S12", start: 1588, end: 1799, plate: "PROP_PELAT_3KM",
    segs: [
      { until: 0.48, env: makeEnvFrame1, bg: "#1E2A3A", floorY: 0.02, sun: "#FFD9A0", sunI: 1.75,
        camFrom: [0.9, 2.35, 9.8], camTo: [-0.3, 2.65, 10.9], target: [-0.3, 2.9, -0.5], targetTo: [0.1, 2.98, -0.5],
        cast: [
          { char: "CHAR_BANDA", x: -0.72, z: 3.0, h: 3.3, seed: 121, gesture: "surprise", gu: (u) => 0.5 * (1 - u * 0.3), lookAt: 1 },
          { char: "CHAR_VOC", x: 0.78, z: 2.85, h: 3.0, seed: 122, facing: -1, gesture: "point", gu: win(0.2, 0.9) },
          { char: "CHAR_KULI", x: -1.05, z: 1.45, h: 2.5, seed: 123, mode: "walk", move: [0.7, 0.45], propR: "PROP_KARUNG_PALA" },
        ] },
      { until: 1, env: makeEnvFrame1, bg: "#1E2A3A", floorY: 0.02, sun: "#FFD9A0", sunI: 1.75,
        camFrom: [-0.3, 2.65, 10.9], camTo: [-1.6, 2.95, 11.9], target: [0.1, 2.98, -0.5], targetTo: [0.35, 3.05, -0.5],
        cast: [
          { char: "CHAR_BANDA", x: -0.72, z: 3.0, h: 3.3, seed: 124, gesture: "point", gu: win(0.1, 0.9), propL: "PROP_BIJI_PALA" },
          { char: "CHAR_INGGRIS", x: 0.82, z: 2.8, h: 2.9, seed: 125, facing: -1, gesture: "scratch", gu: (u) => 0.25 + 0.55 * u },
          { char: "CHAR_KULI", x: 1.5, z: 0.95, h: 2.3, seed: 126, facing: -1, mode: "walk", move: [-0.85, 0.45] },
        ] },
    ] },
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
  const camTarget = staticCam || !seg.targetTo
    ? seg.target
    : (glide(seg.target, seg.targetTo, u).toArray() as [number, number, number]);
  for (const { rig, cast } of built.rigs) {
    const dx = (cast.move?.[0] ?? 0) * u;
    const dz = (cast.move?.[1] ?? 0) * u;
    // Clamp tepi per kedalaman: kepala utuh, foreground paling ketat.
    const zz = cast.z + dz;
    const maxX = zz >= 2.7 ? 0.74 : zz >= 1.8 ? 1.0 : 1.3;
    const cx = Math.max(-maxX, Math.min(maxX, cast.x + dx));
    rig.root.position.set(cx, (seg.floorY ?? 0) + (cast.y ?? 0), zz);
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
  const sunI = seg.sunI ?? 2.0;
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
      <CameraRig pos={camPos} target={camTarget} />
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
  PROP_PELAT_3KM: 780,
};
const Plate: React.FC<{ file: string; localFrame: number }> = ({ file, localFrame }) => {
  const pop = interpolate(localFrame, [0, 7, 12], [0.97, 1.05, 1], {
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
  const [handle] = useState(() => delayRender("Loading Pulau Run part and prop PNGs"));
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

const PulauRunScene: React.FC<{ frame: number; audio: boolean }> = ({ frame, audio }) => {
  const tex = useAssets();
  const { shot, seg, segIdx, segU } = shotAt(frame);
  const local = frame - shot.start;
  return (
    <AbsoluteFill style={{ background: seg.bg }}>
      {audio ? <Audio src={staticFile("pulau-run-audio/mix.flac")} /> : null}
      {tex ? (
        <ThreeCanvas width={1080} height={1920} shadows
          gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
          camera={{ fov: 42, near: 0.1, far: 160 }}>
          <Stage seg={seg} segKey={`${shot.id}-${segIdx}`} u={segU} frame={frame}
            partTex={tex.part} propTex={tex.prop} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {/* Tanpa label overlay: papan 3D tiap shot sudah membawa
            teksnya, overlay akan dobel. Plate hanya S01 dan S12. */}
        {shot.plate ? <Plate file={shot.plate} localFrame={local} /> : null}
        <Subtitle frame={frame} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const PulauRun: React.FC = () => {
  const frame = useCurrentFrame();
  return <PulauRunScene frame={frame} audio />;
};

export const PulauRunStills: React.FC = () => {
  const frame = useCurrentFrame();
  const mid = SHOT_MIDS[Math.min(frame, SHOT_MIDS.length - 1)];
  return <PulauRunScene frame={mid} audio={false} />;
};

// Static camera motion gate: jalan kuli bawa karung, tunjuk Banda,
// meja Breda tidak nembus, bendera Inggris naik, kamera diam lawan
// glide pembanding parallax.
const MOTION_SEGS: Array<{ label: string; seg: Seg; glideCam?: boolean }> = [
  { label: "1 JALAN KULI", seg: {
      until: 1, env: makeEnvDermagaMuat, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [0, 2.55, 10.6], camTo: [0, 2.55, 10.6], target: [0, 2.85, -0.3],
      cast: [
        { char: "CHAR_KULI", x: -0.92, z: 2.7, h: 2.95, seed: 201, mode: "walk", move: [1.84, 0.0], propR: "PROP_KARUNG_PALA" },
        { char: "CHAR_VOC", x: -1.45, z: 0.7, h: 2.45, seed: 202, gesture: "point", gu: win(0.2, 0.9) },
        { char: "CHAR_BANDA", x: 1.45, z: 0.7, h: 2.45, seed: 203, facing: -1, gesture: "surprise", gu: win(0.3, 0.95) },
      ] } },
  { label: "2 TUNJUK BANDA", seg: {
      until: 1, env: makeEnvPetaBanda, bg: "#C9BFA4", floorY: 0.02, sunI: 1.9,
      camFrom: [0, 2.6, 10.8], camTo: [0, 2.6, 10.8], target: [0, 3.1, -0.4],
      cast: [
        { char: "CHAR_BANDA", x: -0.7, z: 3.0, h: 3.0, seed: 211, gesture: "point", gu: (u) => 0.15 + 0.7 * u, propL: "PROP_BIJI_PALA" },
        { char: "CHAR_VOC", x: 1.1, z: 2.0, h: 2.6, seed: 212, facing: -1, gesture: "scratch", gu: (u) => 0.2 + 0.6 * u },
      ] } },
  { label: "3 MEJA BREDA", seg: {
      until: 1, env: makeEnvMejaBreda, bg: "#A89878", floorY: 0.02, sunI: 1.8,
      camFrom: [0, 2.55, 10.6], camTo: [0, 2.55, 10.6], target: [0, 2.9, -0.3],
      cast: [
        { char: "CHAR_VOC", x: -0.92, z: 0.55, h: 3.1, seed: 221, gesture: "holdProp", gu: hold, propR: "PROP_DOKUMEN" },
        { char: "CHAR_INGGRIS", x: 0.92, z: 0.55, h: 3.1, seed: 222, facing: -1, gesture: "point", gu: (u) => 0.15 + 0.7 * u },
      ] } },
  { label: "4 BENDERA NAIK", seg: {
      until: 1, env: makeEnvNewAmsterdam, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [0, 2.55, 10.6], camTo: [0, 2.55, 10.6], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_INGGRIS", x: -0.85, z: 3.0, h: 3.0, seed: 231, gesture: "point", gu: win(0.15, 0.95) },
        { char: "CHAR_VOC", x: 1.05, z: 2.1, h: 2.6, seed: 232, facing: -1, gesture: "surprise", gu: win(0.3, 0.95) },
      ] } },
  { label: "5 KAMERA DIAM", seg: {
      until: 1, env: makeEnvLautRun, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [0, 2.55, 10.6], camTo: [0, 2.55, 10.6], target: [0, 2.9, -0.4],
      cast: [
        { char: "CHAR_BANDA", x: -0.75, z: 3.0, h: 3.0, seed: 241, gesture: "point", gu: hold, propL: "PROP_BIJI_PALA" },
        { char: "CHAR_KULI", x: 1.05, z: 0.8, h: 2.5, seed: 242, facing: -1, gesture: "surprise", gu: hold },
      ] } },
  { label: "6 KAMERA GLIDE", glideCam: true, seg: {
      until: 1, env: makeEnvLautRun, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [-1.65, 2.95, 11.8], camTo: [0.9, 2.35, 9.8], target: [0.3, 3.0, -0.5], targetTo: [-0.25, 2.9, -0.5],
      cast: [
        { char: "CHAR_BANDA", x: -0.75, z: 3.0, h: 3.0, seed: 241, gesture: "point", gu: hold, propL: "PROP_BIJI_PALA" },
        { char: "CHAR_KULI", x: 1.05, z: 0.8, h: 2.5, seed: 242, facing: -1, gesture: "surprise", gu: hold },
      ] } },
];



export const PulauRunMotionTest: React.FC = () => {
  const frame = useCurrentFrame();
  const tex = useAssets();
  const idx = Math.min(5, Math.floor(frame / 60));
  const local = frame - idx * 60;
  const { label, seg, glideCam } = MOTION_SEGS[idx];
  return (
    <AbsoluteFill style={{ background: seg.bg }}>
      {tex ? (
        <ThreeCanvas width={1080} height={1920} shadows
          gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
          camera={{ fov: 42, near: 0.1, far: 160 }}>
          <Stage seg={seg} segKey={`motion-${idx}`} u={local / 59} frame={frame}
            partTex={tex.part} propTex={tex.prop} staticCam={!glideCam} />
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
