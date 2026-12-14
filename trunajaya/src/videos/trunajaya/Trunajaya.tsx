// Trunajaya.tsx - 1 Pangeran Madura Meruntuhkan Keraton Mataram
// 1677? 14 shots, 1920 frame, 1080x1920, 30 fps. Video 1 of the
// 5-video same-format test. Frame 1 face big plus 1677 plate.
// Part-rigged living characters (rig.ts), 3D envs/props from
// assetlib3d.ts, hand props and plates from main-assets PNGs.
// Full Ricks subtitles one word at 72 percent. Staging lessons
// from Antasari rev4: cast compressed inside portrait frustum,
// hero front and big, plates safe zone, interiors real rooms,
// feet on land or dock, never on water. Shot boundaries from
// Whisper word starts from subtitle_words.json (151 words,
// new take atempo 1.05, VO trim 63.96 s, last word ends 63.50 s).
// Audio: trunajaya-audio/mix.flac (VO plus ducked bed plus SFX).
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
  makeEnvGegodog, makeEnvJalanTegal, makeEnvKediri,
  makeEnvKeratonPleredInterior, makeEnvKeratonPleredTerbakar,
  makeEnvPantaiMadura, makeEnvPelabuhanPesisirUtara,
  makePropKarungKoin, makePropMeriam, makePropPetiHarta,
  makePropTakhta, makePropTandu,
} from "./assetlib3d";
import {
  CHAR_IDS, animateRig, attachHandProp, billboardRig, buildRig,
  loadPartTextures, texturesFor,
  type CharId, type GestureKind, type Locomotion, type Rig,
} from "./rig";
import { SUBTITLE_WORDS } from "./subtitleWords";

export const TRUNAJAYA_FRAMES = 1920;
export const SHOT_MIDS = [60,196,359,492,614,745,850,953,1074,1221,1370,1506,1624,1799];
export const MOTION_FRAMES = 240;

const PROP_META: Record<string, { size: [number, number]; pivot: [number, number]; h: number }> = {
  PROP_KERIS: { size: [420, 900], pivot: [0.5, 0.7956], h: 0.44 },
  PROP_TOMBAK: { size: [360, 1280], pivot: [0.5, 0.7031], h: 1.08 },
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
  { id: "S01", start: 0, end: 121, plate: "PROP_PELAT_1677",
    segs: [{ until: 1, env: makeEnvKeratonPleredTerbakar, bg: "#E8C9A0",
      camFrom: [0.3, 2.05, 7.2], camTo: [0.05, 1.95, 6.6], target: [-0.2, 1.72, 0],
      cast: [
        { char: "CHAR_TRUNAJAYA", x: -0.55, z: 1.6, h: 3.05, seed: 11, gesture: "raiseWeapon", gu: hold, propR: "PROP_KERIS", lookFrom: -1, lookAt: 0 },
        { char: "CHAR_MAKASSAR_1", x: 0.95, z: 0.35, h: 2.25, seed: 12, mode: "walk", move: [-1.2, 0.5], propR: "PROP_TOMBAK", amp: 0.85 },
        { char: "CHAR_PRAJURIT_MATARAM_1", x: -1.5, z: -1.2, h: 2.2, seed: 13, mode: "walk", move: [1.1, 0.5], propR: "PROP_TOMBAK", amp: 0.8 },
      ] }] },
  { id: "S02", start: 122, end: 270, label: "Plered",
    segs: [
      { until: 0.62, env: makeEnvKeratonPleredTerbakar, bg: "#E4B98C", sunI: 2.0,
        camFrom: [-0.3, 2.0, 6.8], camTo: [0.05, 1.92, 6.3], target: [-0.1, 1.68, 0.2],
        cast: [
          { char: "CHAR_TRUNAJAYA", x: -0.7, z: 1.65, h: 2.8, seed: 21, gesture: "point", gu: hold, propL: "PROP_KERIS", lookAt: 1 },
          { char: "CHAR_MAKASSAR_1", x: -1.35, z: 0.4, h: 2.3, seed: 22, mode: "run", move: [1.5, 0.6], propR: "PROP_TOMBAK" },
          { char: "CHAR_MAKASSAR_2", x: -1.1, z: -0.8, h: 2.25, seed: 23, mode: "run", move: [1.4, 0.6], propR: "PROP_KERIS" },
          { char: "CHAR_PRAJURIT_MATARAM_1", x: 0.95, z: 0.9, h: 2.4, seed: 24, mode: "run", move: [0.9, 0.7], gesture: "surprise", gu: hold, propR: "PROP_TOMBAK" },
        ] },
      { until: 1, env: makeEnvJalanTegal, bg: "#3A3040", sunI: 1.2,
        camFrom: [0.3, 2.0, 7.4], camTo: [0, 1.92, 6.9], target: [0, 1.6, 0],
        extra: [{ build: makePropTandu, x: 0.15, y: 0.55, z: 0.6, s: 0.9 }],
        cast: [
          { char: "CHAR_AMANGKURAT_1", x: 0.15, z: 0.75, y: 1.05, h: 2.3, seed: 25, gesture: "cough", gu: win(0.1, 0.9), gw: 0.7 },
          { char: "CHAR_PRAJURIT_MATARAM_1", x: -0.95, z: 1.1, h: 2.35, seed: 26, mode: "run", move: [0.8, 0.2], amp: 0.8 },
          { char: "CHAR_PRAJURIT_MATARAM_2", x: 1.15, z: 1.1, h: 2.35, seed: 27, mode: "run", move: [0.7, 0.2], amp: 0.8 },
        ] },
    ] },
  { id: "S03", start: 271, end: 447, plate: "PROP_PELAT_1656", label: "Madura",
    segs: [
      { until: 0.3, env: makeEnvPantaiMadura, bg: "#CDE4DC",
        camFrom: [0.25, 2.0, 6.9], camTo: [0, 1.92, 6.4], target: [-0.15, 1.7, 0.2],
        cast: [
          { char: "CHAR_TRUNAJAYA", x: -0.5, z: 1.5, h: 2.9, seed: 31, gesture: "orate", gu: (u) => 0.2 + 0.5 * u, propL: "PROP_KERIS", lookFrom: -1, lookAt: 0 },
          { char: "CHAR_PENDUDUK_1", x: 1.0, z: -0.4, h: 2.2, seed: 32, mode: "walk", move: [-1.1, 0.4], amp: 0.8 },
        ] },
      { until: 0.68, env: makeEnvPantaiMadura, bg: "#D8DCC8",
        camFrom: [-0.1, 1.9, 5.4], camTo: [0.05, 1.85, 5.1], target: [0.05, 1.58, 0.4],
        cast: [
          { char: "CHAR_TRUNAJAYA", x: -0.02, z: 1.15, h: 2.85, seed: 33, gesture: "mourn", gu: win(0.15, 0.95) },
          { char: "CHAR_PENDUDUK_2", x: 0.98, z: 0.15, h: 2.25, seed: 34, gesture: "bow", gu: hold, lookAt: -0.8 },
        ] },
      { until: 1, env: makeEnvKeratonPleredInterior, bg: "#33241A", sunI: 1.6,
        camFrom: [0.4, 2.1, 6.2], camTo: [0.05, 2.0, 5.7], target: [0.1, 1.8, -0.8],
        extra: [{ build: makePropTakhta, x: -0.25, z: -1.5, s: 1.0 }],
        cast: [
          { char: "CHAR_AMANGKURAT_1", x: -0.25, z: -1.25, y: 0.95, h: 2.55, seed: 35, gesture: "point", gu: hold, lookAt: 1 },
          { char: "CHAR_PRAJURIT_MATARAM_1", x: 0.95, z: -0.2, h: 2.4, seed: 36, gesture: "bow", gu: hold, propR: "PROP_TOMBAK" },
        ] },
    ] },
  { id: "S04", start: 448, end: 536, plate: "PROP_PELAT_18_TAHUN",
    segs: [{ until: 1, env: makeEnvPantaiMadura, bg: "#CDE4DC",
      camFrom: [0, 1.85, 5.5], camTo: [0, 1.82, 6.1], target: [-0.1, 1.5, 0.6],
      cast: [
        { char: "CHAR_TRUNAJAYA", x: -0.5, z: 0.0, h: 2.9, seed: 41, mode: "walk", move: [0.15, 0.95], gesture: "raiseWeapon", gu: win(0.35, 1), propR: "PROP_KERIS" },
        { char: "CHAR_PENDUDUK_1", x: 1.05, z: -0.9, h: 2.2, seed: 42, mode: "walk", move: [-0.9, 0.5], amp: 0.8 },
      ] }] },
  { id: "S05", start: 537, end: 692,
    segs: [{ until: 1, env: makeEnvGegodog, bg: "#E2D3AC",
      camFrom: [-0.3, 2.0, 6.9], camTo: [0.05, 1.92, 6.4], target: [0, 1.68, 0.2],
      cast: [
        { char: "CHAR_TRUNAJAYA", x: -0.15, z: 1.55, h: 2.85, seed: 51, gesture: "point", gu: hold, propL: "PROP_KERIS", lookAt: 0.6 },
        { char: "CHAR_RADEN_KAJORAN", x: -1.05, z: 0.7, h: 2.5, seed: 52, gesture: "point", gu: win(0.55, 1), lookAt: 0.8 },
        { char: "CHAR_MAKASSAR_1", x: 0.95, z: 0.8, h: 2.45, seed: 53, gesture: "raiseWeapon", gu: win(0.4, 0.95), propR: "PROP_KERIS" },
        { char: "CHAR_MAKASSAR_2", x: 1.25, z: -0.7, h: 2.3, seed: 54, mode: "walk", move: [-1.0, 0.5], propR: "PROP_TOMBAK", amp: 0.85 },
      ] }] },
  { id: "S06", start: 693, end: 797, plate: "PROP_PELAT_9000", plate2: "PROP_PELAT_1676", plate2At: 0.62, label: "Gegodog",
    segs: [{ until: 1, env: makeEnvGegodog, bg: "#E2D3AC",
      camFrom: [0.2, 2.0, 6.7], camTo: [0, 1.92, 6.3], target: [-0.05, 1.66, 0.2],
      extra: [{ build: makePropMeriam, x: 1.35, z: -1.6, s: 0.85, ry: -0.5 }],
      cast: [
        { char: "CHAR_TRUNAJAYA", x: -0.95, z: 1.5, h: 2.85, seed: 61, mode: "run", move: [1.35, 0.45], gesture: "raiseWeapon", gu: hold, propR: "PROP_KERIS" },
        { char: "CHAR_MAKASSAR_1", x: -1.45, z: 0.3, h: 2.4, seed: 62, mode: "run", move: [1.6, 0.55], gesture: "raiseWeapon", gu: hold, propR: "PROP_KERIS" },
        { char: "CHAR_RADEN_KAJORAN", x: -1.25, z: -0.9, h: 2.4, seed: 63, mode: "run", move: [1.5, 0.6], propR: "PROP_TOMBAK" },
        { char: "CHAR_PRAJURIT_MATARAM_1", x: 0.95, z: 0.8, h: 2.4, seed: 64, mode: "run", move: [0.85, 0.7], gesture: "surprise", gu: hold, propR: "PROP_TOMBAK" },
        { char: "CHAR_PRAJURIT_MATARAM_2", x: 1.15, z: -0.3, h: 2.35, seed: 65, mode: "run", move: [0.75, 0.65], gesture: "surprise", gu: hold, propR: "PROP_TOMBAK", amp: 0.9 },
      ] }] },
  { id: "S07", start: 798, end: 902, label: "Pantai Utara Jawa",
    segs: [{ until: 1, env: makeEnvPelabuhanPesisirUtara, bg: "#BFDCE8",
      camFrom: [-0.25, 1.88, 5.7], camTo: [0.05, 1.84, 5.45], target: [0, 1.48, 0.5],
      cast: [
        { char: "CHAR_TRUNAJAYA", x: -0.85, z: 1.6, h: 2.75, seed: 71, mode: "walk", move: [0.65, 0.3], gesture: "point", gu: win(0.15, 0.9), propL: "PROP_KERIS", lookAt: 0.8 },
        { char: "CHAR_PENDUDUK_1", x: 1.2, z: 1.0, h: 2.3, seed: 72, mode: "walk", move: [-0.55, 0.25], amp: 0.9 },
        { char: "CHAR_MAKASSAR_2", x: 0.75, z: -0.4, h: 2.35, seed: 73, gesture: "holdProp", gu: hold, propR: "PROP_TOMBAK", amp: 0.85 },
        { char: "CHAR_PENDUDUK_2", x: -1.35, z: -0.5, h: 2.2, seed: 74, mode: "walk", move: [0.75, 0.4], amp: 0.8 },
      ] }] },
  { id: "S08", start: 903, end: 1004,
    segs: [{ until: 1, env: makeEnvKeratonPleredInterior, bg: "#33241A", sunI: 1.55,
      camFrom: [0, 2.0, 8.6], camTo: [0, 1.9, 5.9], target: [0, 1.7, -0.8],
      extra: [{ build: makePropTakhta, x: 0, z: -1.9, s: 1.05 }],
      cast: [
        { char: "CHAR_PENDUDUK_1", x: -1.0, z: 0.9, h: 2.3, seed: 81, mode: "walk", move: [1.5, -0.3], amp: 0.85 },
        { char: "CHAR_PRAJURIT_MATARAM_2", x: 1.05, z: 0.3, h: 2.35, seed: 82, gesture: "bow", gu: win(0.4, 1), propR: "PROP_TOMBAK" },
      ] }] },
  { id: "S09", start: 1005, end: 1143, plate: "PROP_PELAT_4",
    segs: [{ until: 1, env: makeEnvKeratonPleredInterior, bg: "#33241A", sunI: 1.6,
      camFrom: [0.35, 2.1, 6.4], camTo: [0.05, 2.0, 5.9], target: [0.05, 1.78, -0.8],
      extra: [{ build: makePropTakhta, x: 0.1, z: -1.7, s: 1.0 }],
      cast: [
        { char: "CHAR_AMANGKURAT_1", x: 0.1, z: -1.45, y: 0.95, h: 2.55, seed: 91, gesture: "cough", gu: (u) => u, gw: 0.9 },
        { char: "CHAR_PANGERAN_1", x: -0.72, z: 1.15, h: 2.6, seed: 92, gesture: "point", gu: win(0.1, 0.9), lookAt: 0.9 },
        { char: "CHAR_PANGERAN_2", x: 0.82, z: 1.0, h: 2.55, seed: 93, gesture: "point", gu: win(0.3, 1), facing: -1, lookAt: -0.9 },
        { char: "CHAR_PANGERAN_2", x: -1.18, z: -0.15, h: 2.5, seed: 94, gesture: "point", gu: win(0.2, 0.95), lookAt: 0.9 },
        { char: "CHAR_PANGERAN_1", x: 1.22, z: -0.2, h: 2.5, seed: 95, gesture: "point", gu: win(0.45, 1), facing: -1, lookAt: -0.9 },
      ] }] },
  { id: "S10", start: 1144, end: 1298, plate: "PROP_PELAT_1677", label: "Plered",
    segs: [
      { until: 0.55, env: makeEnvKeratonPleredTerbakar, bg: "#4A3040", sun: "#FFB877", sunI: 1.7,
        camFrom: [-0.3, 2.0, 6.8], camTo: [0.05, 1.92, 6.3], target: [-0.05, 1.66, 0.2],
        cast: [
          { char: "CHAR_RADEN_KAJORAN", x: -0.95, z: 1.45, h: 2.8, seed: 101, mode: "run", move: [1.4, 0.4], gesture: "raiseWeapon", gu: hold, propR: "PROP_KERIS" },
          { char: "CHAR_MAKASSAR_1", x: -1.4, z: 0.3, h: 2.4, seed: 102, mode: "run", move: [1.6, 0.5], propR: "PROP_TOMBAK" },
          { char: "CHAR_PRAJURIT_MATARAM_1", x: 1.0, z: 0.8, h: 2.4, seed: 103, mode: "run", move: [0.8, 0.65], gesture: "surprise", gu: hold, propR: "PROP_TOMBAK" },
          { char: "CHAR_PENDUDUK_1", x: 0.75, z: -0.6, h: 2.2, seed: 104, mode: "run", move: [-1.3, 0.7], amp: 0.85 },
        ] },
      { until: 1, env: makeEnvKeratonPleredInterior, bg: "#3A2818", sunI: 1.5,
        camFrom: [0.3, 2.05, 6.6], camTo: [0, 1.95, 6.1], target: [0, 1.66, 0],
        extra: [{ build: makePropPetiHarta, x: 0.15, z: 0.7, s: 1.0 },
                { build: makePropKarungKoin, x: -1.05, z: 0.2, s: 0.9 }],
        cast: [
          { char: "CHAR_MAKASSAR_2", x: -0.75, z: 1.25, h: 2.55, seed: 105, gesture: "holdProp", gu: hold, amp: 0.9 },
          { char: "CHAR_PENDUDUK_2", x: 0.95, z: 1.05, h: 2.4, seed: 106, mode: "walk", move: [-0.9, 0.5], gesture: "surprise", gu: win(0.6, 1), amp: 0.85 },
        ] },
    ] },
  { id: "S11", start: 1299, end: 1441, plate: "PROP_PELAT_300000", label: "Kediri",
    segs: [
      { until: 0.55, env: makeEnvKeratonPleredInterior, bg: "#3A2818", sunI: 1.65,
        camFrom: [-0.25, 2.0, 6.5], camTo: [0.05, 1.92, 6.0], target: [-0.05, 1.66, 0.2],
        extra: [{ build: makePropPetiHarta, x: 0.55, z: 0.55, s: 1.1 },
                { build: makePropKarungKoin, x: 1.15, z: -0.2, s: 0.95 }],
        cast: [
          { char: "CHAR_TRUNAJAYA", x: -0.65, z: 1.5, h: 2.85, seed: 111, gesture: "point", gu: win(0.3, 1), propL: "PROP_KERIS", lookAt: 0.8 },
          { char: "CHAR_MAKASSAR_1", x: 0.35, z: 1.05, h: 2.35, seed: 112, gesture: "holdProp", gu: hold, amp: 0.9 },
        ] },
      { until: 1, env: makeEnvKediri, bg: "#E8D9B0",
        camFrom: [0.3, 2.05, 7.4], camTo: [0, 1.95, 6.9], target: [0, 1.66, 0.2],
        extra: [{ build: makePropPetiHarta, x: 0.3, z: 0.5, s: 0.95 }],
        cast: [
          { char: "CHAR_RADEN_KAJORAN", x: -0.95, z: 1.2, h: 2.6, seed: 113, mode: "walk", move: [1.25, 0.35], propR: "PROP_TOMBAK" },
          { char: "CHAR_MAKASSAR_2", x: -1.3, z: -0.3, h: 2.35, seed: 114, mode: "walk", move: [1.45, 0.45], propR: "PROP_KERIS", amp: 0.9 },
          { char: "CHAR_PENDUDUK_1", x: 1.1, z: 0.6, h: 2.25, seed: 115, gesture: "greet", gu: win(0.6, 1), amp: 0.8 },
        ] },
    ] },
  { id: "S12", start: 1442, end: 1570, label: "Tegal",
    segs: [
      { until: 0.62, env: makeEnvJalanTegal, bg: "#2E2A3E", sun: "#BFD0E8", sunI: 1.15,
        camFrom: [-0.25, 2.05, 6.9], camTo: [0.05, 1.98, 6.6], target: [0, 1.72, 0],
        extra: [{ build: makePropTandu, x: 0.05, y: 0.42, z: 0.05, s: 0.8 }],
        cast: [
          { char: "CHAR_AMANGKURAT_1", x: 0.05, z: 0.2, y: 0.98, h: 2.4, seed: 121, gesture: "cough", gu: win(0.05, 0.8), gw: 0.75 },
          { char: "CHAR_PRAJURIT_MATARAM_1", x: -0.88, z: 1.05, h: 2.35, seed: 122, mode: "run", move: [0.55, 0.15], amp: 0.8 },
          { char: "CHAR_PRAJURIT_MATARAM_2", x: 0.92, z: 1.05, h: 2.35, seed: 123, mode: "run", move: [0.45, 0.15], amp: 0.8 },
        ] },
      { until: 1, env: makeEnvJalanTegal, bg: "#2A2638", sun: "#BFD0E8", sunI: 1.0,
        camFrom: [0.05, 1.98, 6.6], camTo: [0.15, 1.95, 6.4], target: [0, 1.7, 0],
        extra: [{ build: makePropTandu, x: 0.05, y: 0.35, z: 0.05, s: 0.8 }],
        cast: [
          { char: "CHAR_AMANGKURAT_1", x: 0.05, z: 0.2, y: 0.9, h: 2.4, seed: 121, gesture: "mourn", gu: win(0.65, 1), gw: 0.8 },
          { char: "CHAR_PRAJURIT_MATARAM_1", x: -0.95, z: 1.35, h: 2.4, seed: 122, gesture: "bow", gu: win(0.68, 1) },
          { char: "CHAR_PRAJURIT_MATARAM_2", x: 1.0, z: 1.35, h: 2.4, seed: 123, gesture: "bow", gu: win(0.7, 1) },
        ] },
    ] },
  { id: "S13", start: 1571, end: 1678,
    segs: [{ until: 1, env: makeEnvKeratonPleredInterior, bg: "#4A3826", sunI: 1.45,
      camFrom: [0.3, 2.05, 7.0], camTo: [0.05, 1.95, 6.4], target: [0.05, 1.7, -0.6],
      extra: [{ build: makePropTakhta, x: 0.35, z: -1.7, s: 1.0 }],
      cast: [
        { char: "CHAR_PANGERAN_1", x: -0.95, z: 0.9, h: 2.7, seed: 131, mode: "walk", move: [0.85, 0.25], gesture: "mourn", gu: win(0.55, 1), lookAt: 0.8 },
      ] }] },
  { id: "S14", start: 1679, end: 1919, plate: "PROP_PELAT_1677",
    segs: [{ until: 1, env: makeEnvKeratonPleredTerbakar, bg: "#E8C9A0",
      camFrom: [0.05, 1.95, 6.6], camTo: [0.3, 2.05, 7.2], target: [-0.2, 1.72, 0],
      cast: [
        { char: "CHAR_TRUNAJAYA", x: -0.55, z: 1.6, h: 3.05, seed: 141, gesture: "raiseWeapon", gu: (u) => 0.42 * (1 - u * 0.7), propR: "PROP_KERIS", lookAt: 0 },
        { char: "CHAR_MAKASSAR_1", x: -1.25, z: -0.6, h: 2.25, seed: 142, mode: "walk", move: [2.2, 0.45], propR: "PROP_TOMBAK", amp: 0.85 },
        { char: "CHAR_PRAJURIT_MATARAM_1", x: 1.15, z: -1.2, h: 2.2, seed: 143, mode: "walk", move: [-1.9, 0.5], propR: "PROP_TOMBAK", amp: 0.8 },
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
  const [handle] = useState(() => delayRender("Loading Trunajaya part and prop PNGs"));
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

const TrunajayaScene: React.FC<{ frame: number; audio: boolean }> = ({ frame, audio }) => {
  const tex = useAssets();
  const { shot, seg, segIdx, segU } = shotAt(frame);
  const local = frame - shot.start;
  const shotU = local / Math.max(1, shot.end - shot.start);
  const showPlate2 = shot.plate2 && shotU >= (shot.plate2At ?? 0.6);
  return (
    <AbsoluteFill style={{ background: seg.bg }}>
      {audio ? <Audio src={staticFile("trunajaya-audio/mix.flac")} /> : null}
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

export const Trunajaya: React.FC = () => {
  const frame = useCurrentFrame();
  return <TrunajayaScene frame={frame} audio />;
};

export const TrunajayaStills: React.FC = () => {
  const frame = useCurrentFrame();
  const mid = SHOT_MIDS[Math.min(frame, SHOT_MIDS.length - 1)];
  return <TrunajayaScene frame={mid} audio={false} />;
};

// Static camera motion gate: jalan, orasi angkat keris, batuk raja,
// lari serbu. 60 frame each, camera never moves.
const MOTION_SEGS: Array<{ label: string; seg: Seg }> = [
  { label: "1 JALAN", seg: {
      until: 1, env: makeEnvPantaiMadura, bg: "#CDE4DC",
      camFrom: [0, 1.95, 7.5], camTo: [0, 1.95, 7.5], target: [0, 1.6, 0],
      cast: [
        { char: "CHAR_TRUNAJAYA", x: -1.0, z: 1.2, h: 2.8, seed: 201, mode: "walk", move: [2.0, 0], propR: "PROP_KERIS" },
        { char: "CHAR_RADEN_KAJORAN", x: -1.15, z: -0.5, h: 2.3, seed: 202 },
        { char: "CHAR_PRAJURIT_MATARAM_1", x: 1.15, z: -0.5, h: 2.3, seed: 203, facing: -1, propR: "PROP_TOMBAK" },
      ] } },
  { label: "2 ORASI KERIS", seg: {
      until: 1, env: makeEnvGegodog, bg: "#E2D3AC",
      camFrom: [0, 1.95, 7.5], camTo: [0, 1.95, 7.5], target: [0, 1.6, 0],
      cast: [
        { char: "CHAR_TRUNAJAYA", x: 0, z: 1.2, h: 2.8, seed: 211, gesture: "orate", gu: (u) => 0.12 + 0.76 * u, propL: "PROP_KERIS" },
        { char: "CHAR_MAKASSAR_1", x: -1.15, z: -0.5, h: 2.3, seed: 212, gesture: "raiseWeapon", gu: win(0.6, 1), propR: "PROP_KERIS" },
        { char: "CHAR_RADEN_KAJORAN", x: 1.15, z: -0.5, h: 2.3, seed: 213, gesture: "point", gu: win(0.3, 0.9) },
      ] } },
  { label: "3 BATUK RAJA", seg: {
      until: 1, env: makeEnvKeratonPleredInterior, bg: "#33241A", sunI: 1.55,
      camFrom: [0, 1.95, 6.8], camTo: [0, 1.95, 6.8], target: [0, 1.65, -0.4],
      extra: [{ build: makePropTakhta, x: -0.2, z: -1.4, s: 0.95 }],
      cast: [
        { char: "CHAR_AMANGKURAT_1", x: -0.2, z: -1.15, y: 0.92, h: 2.55, seed: 221, gesture: "cough", gu: (u) => u, gw: 1 },
        { char: "CHAR_PANGERAN_1", x: -1.1, z: 0.6, h: 2.3, seed: 222, gesture: "point", gu: win(0.2, 0.9) },
        { char: "CHAR_PANGERAN_2", x: 1.1, z: 0.6, h: 2.3, seed: 223, gesture: "bow", gu: hold, facing: -1 },
      ] } },
  { label: "4 LARI SERBU", seg: {
      until: 1, env: makeEnvGegodog, bg: "#E2D3AC",
      camFrom: [0, 1.95, 7.7], camTo: [0, 1.95, 7.7], target: [0, 1.6, 0],
      cast: [
        { char: "CHAR_TRUNAJAYA", x: -1.1, z: 1.2, h: 2.8, seed: 231, mode: "run", move: [2.2, 0], gesture: "raiseWeapon", gu: hold, propR: "PROP_KERIS" },
        { char: "CHAR_MAKASSAR_1", x: -1.3, z: -0.4, h: 2.35, seed: 232, mode: "run", move: [2.0, 0.3], propR: "PROP_KERIS" },
        { char: "CHAR_PRAJURIT_MATARAM_1", x: 1.15, z: -0.4, h: 2.35, seed: 233, mode: "run", move: [0.9, 0.5], gesture: "surprise", gu: hold, propR: "PROP_TOMBAK" },
      ] } },
];

export const TrunajayaMotionTest: React.FC = () => {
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
