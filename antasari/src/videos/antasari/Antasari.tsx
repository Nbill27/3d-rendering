// Antasari.tsx - Pangeran Antasari Short, 14 shots, 2070 frame,
// 1080x1920, 30 fps. Storyboard locked STORYBOARD_FINAL.md, frame
// table at Whisper word starts. Part-rigged characters via rig.ts
// (idle breath/blink always on, walk right foot then left foot,
// gesture per phrase, mouth never follows narration), 3D envs and
// props from assetlib3d.ts, hand props and number plates from
// main-assets PNGs (MANIFEST_2D.json). Full Ricks subtitles: one
// word, bottom around 72 percent, Poppins ExtraBold 96px, white
// thick black outline, no pill. Plates in the top safe zone.
// Characters stand on land, dock or room floor, never on water.
// Interiors are real rooms, camera inside the room.
// Audio: antasari-audio/mix.flac (VO + ducked procedural bed +
// whoosh/chime/river SFX, built by audio/make_mix.py).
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
  makeEnvBarasKuning, makeEnvBentengHutan, makeEnvHutanBarito,
  makeEnvIstanaBanjar, makeEnvPelabuhan, makeEnvPondokKomando,
  makeEnvSungaiBarito, makeEnvTambangPengaron,
  makePropBenderaBanjar,
} from "./assetlib3d";
import {
  CHAR_IDS, animateRig, attachHandProp, billboardRig, buildRig,
  loadPartTextures, texturesFor,
  type CharId, type GestureKind, type Locomotion, type Rig,
} from "./rig";
import { SUBTITLE_WORDS } from "./subtitleWords";

export const ANTASARI_FRAMES = 2070;
export const SHOT_MIDS = [31, 120, 254, 417, 568, 710, 871, 1025, 1170, 1324, 1494, 1668, 1840, 1999];
export const MOTION_FRAMES = 240; // 4 actions x 60 frame, static camera

// ------------------------------------------------------------------ props
// size and pivot from assets/MANIFEST_2D.json props section.
const PROP_META: Record<string, { size: [number, number]; pivot: [number, number]; h: number }> = {
  PROP_KERIS: { size: [420, 900], pivot: [0.5, 0.7956], h: 0.44 },
  PROP_MANDAU: { size: [520, 920], pivot: [0.5423, 0.7609], h: 0.46 },
  PROP_TOMBAK: { size: [360, 1280], pivot: [0.5, 0.7031], h: 1.08 },
  PROP_SENAPAN: { size: [440, 1280], pivot: [0.5045, 0.6406], h: 1.02 },
  PROP_PERISAI_DAYAK: { size: [640, 1080], pivot: [0.5, 0.5], h: 0.58 },
  PROP_BAKUL: { size: [760, 820], pivot: [0.5, 0.2195], h: 0.40 },
  PROP_KARUNG: { size: [720, 920], pivot: [0.5, 0.2717], h: 0.44 },
  PROP_POSTER_HADIAH: { size: [820, 1080], pivot: [0.5, 0.5], h: 2.3 },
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

// ------------------------------------------------------------------ staging
type Cast = {
  char: CharId; x: number; z: number; y?: number; h: number; seed: number;
  mode?: Locomotion; gesture?: GestureKind;
  gu?: (u: number) => number; // gesture u from shot-segment u
  gw?: number; facing?: 1 | -1; amp?: number; lookAt?: number;
  lookFrom?: number; move?: [number, number]; propR?: string; propL?: string;
};
type Seg = {
  until: number; // segment ends at this shot u
  env: () => Asset3D; cast: Cast[]; floorY?: number;
  camFrom: [number, number, number]; camTo: [number, number, number];
  target: [number, number, number]; bg: string; sun?: string; sunI?: number;
  extra?: Array<{ build: () => Asset3D; x: number; y?: number; z: number; s?: number; ry?: number }>;
  poster?: { x: number; y: number; z: number };
};
type Shot = {
  id: string; start: number; end: number; segs: Seg[];
  plate?: string; plateSmall?: string; plateUntil?: number;
};
const hold = (u: number) => 0.5 * Math.min(1, u * 3); // raise and hold
const win = (a: number, b: number) => (u: number) =>
  Math.min(1, Math.max(0, (u - a) / (b - a)));

const SHOTS: Shot[] = [
  { // S01 hook: face big, keris up, plate 46 TAHUN readable frame 1
    id: "S01", start: 0, end: 63, plate: "PROP_PELAT_46_TAHUN", plateSmall: "PROP_PELAT_300",
    segs: [{
      until: 1, env: makeEnvHutanBarito, bg: "#CFE4D2",
      camFrom: [0.35, 2.05, 7.4], camTo: [0.1, 1.95, 6.7], target: [-0.25, 1.72, 0],
      extra: [{ build: makePropBenderaBanjar, x: 2.3, z: -0.9, s: 0.78 }],
      cast: [
        { char: "CHAR_ANTASARI", x: -0.62, z: 1.55, h: 2.95, seed: 11, gesture: "raiseWeapon", gu: hold, propR: "PROP_KERIS", lookFrom: -1, lookAt: 0 },
        { char: "CHAR_PRAJURIT_BANJAR_1", x: 1.55, z: -0.7, h: 2.25, seed: 12, mode: "walk", move: [-1.5, 0.55], propR: "PROP_TOMBAK", amp: 0.85 },
        { char: "CHAR_DAYAK_1", x: 2.35, z: -1.5, h: 2.2, seed: 13, mode: "walk", move: [-1.7, 0.7], propR: "PROP_MANDAU", propL: "PROP_PERISAI_DAYAK", amp: 0.85 },
        { char: "CHAR_PRAJURIT_BANJAR_2", x: -2.5, z: -1.7, h: 2.15, seed: 14, mode: "walk", move: [1.6, 0.6], propR: "PROP_TOMBAK", amp: 0.8 },
      ],
    }],
  },
  { // S02 point at Pengaron, troops follow, Dutch officer startled
    id: "S02", start: 64, end: 177, plate: "PROP_PELAT_46_TAHUN",
    segs: [{
      until: 1, env: makeEnvTambangPengaron, bg: "#E8D9B8",
      camFrom: [-0.3, 2.0, 6.6], camTo: [0.05, 1.92, 6.2], target: [-0.15, 1.7, 0.2],
      cast: [
        { char: "CHAR_ANTASARI", x: -0.82, z: 1.7, h: 2.75, seed: 21, gesture: "point", gu: hold, propL: "PROP_KERIS", lookAt: 1 },
        { char: "CHAR_PRAJURIT_BANJAR_1", x: -1.75, z: 0.5, h: 2.3, seed: 22, mode: "walk", move: [1.35, 0.5], propR: "PROP_TOMBAK" },
        { char: "CHAR_DAYAK_1", x: -2.0, z: -0.7, h: 2.25, seed: 23, mode: "walk", move: [1.5, 0.6], propR: "PROP_MANDAU", propL: "PROP_PERISAI_DAYAK" },
        { char: "CHAR_DAYAK_2", x: -1.45, z: -1.6, h: 2.15, seed: 24, mode: "walk", move: [1.3, 0.5], propR: "PROP_MANDAU" },
        { char: "CHAR_PERWIRA_BELANDA", x: 0.98, z: -0.35, h: 2.4, seed: 25, gesture: "surprise", gu: win(0.35, 0.85), lookAt: -1 },
      ],
    }],
  },
  { // S03 sick in hut interior, then troops march out of the fort
    id: "S03", start: 178, end: 331, plate: "PROP_PELAT_43_TAHUN",
    segs: [
      {
        until: 0.55, env: makeEnvPondokKomando, bg: "#2E2015", floorY: 0.16, sunI: 1.5,
        camFrom: [-0.25, 1.9, 5.2], camTo: [0, 1.82, 4.8], target: [0.1, 1.42, -0.2],
        cast: [
          { char: "CHAR_ANTASARI", x: 0.3, z: 2.05, y: 0.72, h: 2.6, seed: 31, mode: "lie", gesture: "cough", gu: win(0.15, 0.95), gw: 0.8 },
          { char: "CHAR_PRAJURIT_BANJAR_1", x: -1.28, z: 0.55, h: 1.95, seed: 32, gesture: "bow", gu: hold },
          { char: "CHAR_DAYAK_1", x: 1.3, z: 0.6, h: 1.9, seed: 33, gesture: "bow", gu: hold, propR: "PROP_MANDAU" },
        ],
      },
      {
        until: 1, env: makeEnvBentengHutan, bg: "#CFE0C8",
        camFrom: [0.4, 2.15, 8.8], camTo: [0, 2.0, 8.1], target: [0, 1.7, 0],
        cast: [
          { char: "CHAR_PRAJURIT_BANJAR_1", x: -0.55, z: -1.2, h: 2.35, seed: 32, mode: "walk", move: [0.35, 2.6], propR: "PROP_TOMBAK" },
          { char: "CHAR_DAYAK_1", x: 0.65, z: -1.7, h: 2.3, seed: 33, mode: "walk", move: [-0.2, 2.7], propR: "PROP_MANDAU", propL: "PROP_PERISAI_DAYAK" },
          { char: "CHAR_PRAJURIT_BANJAR_2", x: 1.7, z: -0.6, h: 2.25, seed: 34, mode: "walk", move: [-0.9, 2.0], propR: "PROP_TOMBAK" },
          { char: "CHAR_DAYAK_2", x: -1.8, z: -0.4, h: 2.2, seed: 35, mode: "walk", move: [0.8, 2.1], propR: "PROP_MANDAU" },
        ],
      },
    ],
  },
  { // S04 bounty poster on the dock, residents pass on land
    id: "S04", start: 332, end: 502,
    segs: [{
      until: 1, env: makeEnvPelabuhan, bg: "#BFDCE8",
      camFrom: [0.25, 2.1, 8.0], camTo: [0, 1.98, 7.5], target: [-0.1, 1.8, 0.7],
      poster: { x: -0.15, y: 2.05, z: 1.15 },
      cast: [
        { char: "CHAR_PRAJURIT_BELANDA_1", x: -1.28, z: 1.5, h: 2.3, seed: 41, gesture: "fan", gu: () => 0.5, gw: 0.75, lookAt: 0.7 },
        { char: "CHAR_PERWIRA_BELANDA", x: 1.05, z: 1.85, h: 2.5, seed: 42, gesture: "point", gu: win(0.1, 0.9), facing: -1, lookAt: -1 },
        { char: "CHAR_PENDUDUK_BANJAR_1", x: 2.3, z: 3.3, h: 2.15, seed: 43, mode: "walk", move: [-1.15, 0.15], propR: "PROP_BAKUL", lookAt: -0.7 },
        { char: "CHAR_PENDUDUK_BANJAR_2", x: -2.35, z: 3.55, h: 2.05, seed: 44, mode: "walk", move: [1.05, -0.1], propR: "PROP_KARUNG", amp: 0.85 },
      ],
    }],
  },
  { // S05 oration on the near bank, Dutch ranks on the far bank land
    id: "S05", start: 503, end: 633,
    segs: [{
      until: 1, env: makeEnvSungaiBarito, bg: "#C4E2DC",
      camFrom: [-0.55, 2.2, 9.2], camTo: [0.15, 2.05, 8.5], target: [0, 1.75, 0.4],
      cast: [
        { char: "CHAR_ANTASARI", x: -0.55, z: 2.95, h: 2.7, seed: 51, gesture: "orate", gu: (u) => 0.34 + 0.52 * u, propL: "PROP_KERIS" },
        { char: "CHAR_PRAJURIT_BANJAR_1", x: 1.05, z: 3.15, h: 2.35, seed: 52, gesture: "raiseWeapon", gu: win(0.62, 1), propR: "PROP_TOMBAK", lookAt: -0.6 },
        { char: "CHAR_DAYAK_1", x: -2.0, z: 3.3, h: 2.3, seed: 53, gesture: "raiseWeapon", gu: win(0.66, 1), propR: "PROP_MANDAU", propL: "PROP_PERISAI_DAYAK", lookAt: 0.6 },
        { char: "CHAR_PERWIRA_BELANDA", x: 1.3, z: -2.55, y: 0.3, h: 2.4, seed: 54, gesture: "point", gu: hold, facing: -1 },
        { char: "CHAR_PRAJURIT_BELANDA_1", x: 0.3, z: -2.7, y: 0.3, h: 2.35, seed: 55, gesture: "holdProp", gu: hold, propR: "PROP_SENAPAN", amp: 0.7 },
        { char: "CHAR_PRAJURIT_BELANDA_2", x: 2.3, z: -2.7, y: 0.3, h: 2.35, seed: 56, gesture: "holdProp", gu: hold, propR: "PROP_SENAPAN", amp: 0.7 },
      ],
    }],
  },
  { // S06 charge on Pengaron mine, Dutch retreat, no graphic violence
    id: "S06", start: 634, end: 787, plate: "PROP_PELAT_1859",
    segs: [{
      until: 1, env: makeEnvTambangPengaron, bg: "#E8D9B8",
      camFrom: [0.25, 2.05, 7.2], camTo: [0, 1.95, 6.8], target: [-0.1, 1.7, 0.1],
      cast: [
        { char: "CHAR_ANTASARI", x: -1.15, z: 1.6, h: 2.85, seed: 61, mode: "run", move: [1.55, 0.5], gesture: "raiseWeapon", gu: hold, propR: "PROP_KERIS" },
        { char: "CHAR_DAYAK_1", x: -2.05, z: 0.4, h: 2.4, seed: 62, mode: "run", move: [2.0, 0.6], gesture: "raiseWeapon", gu: hold, propR: "PROP_MANDAU", propL: "PROP_PERISAI_DAYAK" },
        { char: "CHAR_PRAJURIT_BANJAR_1", x: -1.9, z: -0.8, h: 2.35, seed: 63, mode: "run", move: [1.9, 0.7], propR: "PROP_TOMBAK" },
        { char: "CHAR_PRAJURIT_BELANDA_1", x: 1.05, z: 0.9, h: 2.4, seed: 64, mode: "run", move: [1.35, 0.8], facing: 1, gesture: "surprise", gu: hold, propR: "PROP_SENAPAN" },
        { char: "CHAR_PERWIRA_BELANDA", x: 1.45, z: -0.9, h: 2.35, seed: 65, mode: "run", move: [1.2, 0.8], gesture: "surprise", gu: hold },
      ],
    }],
  },
  { // S07 puppet king interior, then harbour trade under Dutch watch
    id: "S07", start: 788, end: 955,
    segs: [
      {
        until: 0.55, env: makeEnvIstanaBanjar, bg: "#3A2A1A", floorY: 0.16, sunI: 1.6,
        camFrom: [0.5, 2.2, 5.6], camTo: [0.1, 2.05, 5.05], target: [0.15, 1.85, -1.1],
        cast: [
          { char: "CHAR_RAJA_BONEKA", x: -0.18, z: -1.35, y: 0.92, h: 2.55, seed: 71, gesture: "holdProp", gu: () => 0.5, gw: 0.65, lookAt: 0.9 },
          { char: "CHAR_PERWIRA_BELANDA", x: 0.92, z: -0.35, h: 2.5, seed: 72, gesture: "point", gu: hold, facing: -1, lookAt: -1 },
          { char: "CHAR_PRAJURIT_BANJAR_1", x: -1.12, z: -0.2, h: 2.35, seed: 73, gesture: "bow", gu: hold, propR: "PROP_TOMBAK" },
        ],
      },
      {
        until: 1, env: makeEnvPelabuhan, bg: "#BFDCE8",
        camFrom: [-0.5, 2.15, 8.9], camTo: [0.1, 2.0, 8.2], target: [0, 1.78, 0.8],
        cast: [
          { char: "CHAR_PENDUDUK_BANJAR_1", x: -2.7, z: 2.55, h: 2.4, seed: 74, mode: "walk", move: [3.9, 0.3], propR: "PROP_KARUNG" },
          { char: "CHAR_PENDUDUK_BANJAR_2", x: 2.6, z: 3.05, h: 2.3, seed: 75, mode: "walk", move: [-3.8, 0.1], propR: "PROP_BAKUL" },
          { char: "CHAR_PERWIRA_BELANDA", x: 1.15, z: 1.55, h: 2.5, seed: 72, gesture: "point", gu: win(0.55, 0.95), facing: -1, lookAt: -0.8 },
          { char: "CHAR_PRAJURIT_BELANDA_2", x: -1.5, z: 1.4, h: 2.4, seed: 76, gesture: "holdProp", gu: hold, propR: "PROP_SENAPAN", amp: 0.75 },
        ],
      },
    ],
  },
  { // S08 Dutch patrol never catches him: he crosses behind the trees
    id: "S08", start: 956, end: 1095,
    segs: [{
      until: 1, env: makeEnvHutanBarito, bg: "#C8DFC9",
      camFrom: [-0.35, 2.05, 7.5], camTo: [0.2, 1.95, 7.0], target: [0, 1.72, -0.2],
      cast: [
        { char: "CHAR_PERWIRA_BELANDA", x: -1.55, z: 1.5, h: 2.65, seed: 81, mode: "walk", move: [1.8, 0.3], gesture: "oath", gu: win(0.45, 0.8), lookAt: 0.8 },
        { char: "CHAR_PRAJURIT_BELANDA_1", x: -3.0, z: 0.55, h: 2.4, seed: 82, mode: "walk", move: [2.2, 0.4], propR: "PROP_SENAPAN" },
        { char: "CHAR_PRAJURIT_BELANDA_2", x: -2.55, z: -0.35, h: 2.35, seed: 83, mode: "walk", move: [2.1, 0.4], propR: "PROP_SENAPAN", amp: 0.9 },
        { char: "CHAR_ANTASARI", x: 1.45, z: -1.15, h: 2.75, seed: 84, mode: "walk", move: [-2.4, 0.2], propR: "PROP_KERIS", amp: 0.9 },
      ],
    }],
  },
  { // S09 fort greeting with Dayak, then map table inside the hut
    id: "S09", start: 1096, end: 1244,
    segs: [
      {
        until: 0.68, env: makeEnvBentengHutan, bg: "#CFE0C8",
        camFrom: [0.55, 2.15, 8.8], camTo: [0, 2.0, 8.05], target: [0, 1.72, 0],
        cast: [
          { char: "CHAR_ANTASARI", x: -1.5, z: 1.15, h: 2.6, seed: 91, mode: "walk", move: [1.15, 0.35], gesture: "greet", gu: win(0.45, 1), lookAt: 0.8 },
          { char: "CHAR_DAYAK_1", x: 0.72, z: 1.45, h: 2.5, seed: 92, gesture: "greet", gu: win(0.45, 1), facing: -1, propL: "PROP_PERISAI_DAYAK", lookAt: -0.8 },
          { char: "CHAR_DAYAK_2", x: 1.35, z: 0.2, h: 2.35, seed: 93, gesture: "raiseWeapon", gu: win(0.5, 1), propR: "PROP_MANDAU" },
          { char: "CHAR_PRAJURIT_BANJAR_1", x: -2.6, z: -0.9, h: 2.3, seed: 94, mode: "walk", move: [2.4, 0.5], propR: "PROP_TOMBAK", amp: 0.85 },
        ],
      },
      {
        until: 1, env: makeEnvPondokKomando, bg: "#2E2015", floorY: 0.16, sunI: 1.5,
        camFrom: [-0.35, 1.95, 4.9], camTo: [0, 1.85, 4.45], target: [0.1, 1.5, -0.6],
        cast: [
          { char: "CHAR_ANTASARI", x: -1.25, z: 0.55, h: 2.5, seed: 91, gesture: "point", gu: hold, lookAt: 0.8 },
          { char: "CHAR_DAYAK_1", x: 1.35, z: 0.7, h: 2.45, seed: 92, gesture: "bow", gu: win(0.7, 1), gw: 0.55, facing: -1, lookAt: -0.8 },
          { char: "CHAR_PRAJURIT_BANJAR_2", x: 2.35, z: -0.5, h: 2.3, seed: 95, gesture: "holdProp", gu: hold, propR: "PROP_TOMBAK", amp: 0.8 },
        ],
      },
    ],
  },
  { // S10 illness, not a bullet: cough, blanket breath, fan, oil lamp
    id: "S10", start: 1245, end: 1404,
    segs: [{
      until: 1, env: makeEnvPondokKomando, bg: "#2A1D12", floorY: 0.16, sun: "#FFD9A0", sunI: 1.35,
      camFrom: [-0.25, 1.88, 5.2], camTo: [0, 1.8, 4.8], target: [0.08, 1.4, -0.2],
      cast: [
        { char: "CHAR_ANTASARI", x: 0.3, z: 2.05, y: 0.72, h: 2.65, seed: 101, mode: "lie", gesture: "cough", gu: (u) => u, gw: 1 },
        { char: "CHAR_PRAJURIT_BANJAR_1", x: -1.3, z: 0.55, h: 1.95, seed: 102, gesture: "bow", gu: hold },
        { char: "CHAR_DAYAK_1", x: 1.32, z: 0.6, h: 1.9, seed: 103, gesture: "fan", gu: () => 0.5, lookAt: 0.8 },
        { char: "CHAR_PRAJURIT_BANJAR_2", x: -0.85, z: -0.3, h: 1.85, seed: 104, gesture: "bow", gu: hold, amp: 0.9 },
      ],
    }],
  },
  { // S11 raised Sultan 1862, oath, salute, warm light, payoff slows
    id: "S11", start: 1405, end: 1583, plate: "PROP_PELAT_1862",
    segs: [{
      until: 1, env: makeEnvBentengHutan, bg: "#E4E3BC", sun: "#FFE3A8", sunI: 2.5,
      camFrom: [0.4, 2.1, 8.7], camTo: [0, 1.95, 7.9], target: [0, 1.78, 0.2],
      extra: [{ build: makePropBenderaBanjar, x: -2.5, z: -0.6, s: 0.85 }],
      cast: [
        { char: "CHAR_ANTASARI", x: 0, z: 1.35, h: 2.85, seed: 111, gesture: "oath", gu: win(0.12, 0.9), propL: "PROP_KERIS" },
        { char: "CHAR_PRAJURIT_BANJAR_1", x: -1.08, z: 0.7, h: 2.4, seed: 112, gesture: "raiseWeapon", gu: win(0.25, 0.95), propR: "PROP_TOMBAK", lookAt: 0.7 },
        { char: "CHAR_DAYAK_1", x: 1.1, z: 0.7, h: 2.4, seed: 113, gesture: "raiseWeapon", gu: win(0.3, 0.95), propR: "PROP_MANDAU", propL: "PROP_PERISAI_DAYAK", lookAt: -0.7 },
        { char: "CHAR_DAYAK_2", x: 1.55, z: -0.7, h: 2.3, seed: 114, gesture: "raiseWeapon", gu: win(0.35, 1), propR: "PROP_MANDAU", amp: 0.9 },
        { char: "CHAR_PRAJURIT_BANJAR_2", x: -1.58, z: -0.7, h: 2.3, seed: 115, gesture: "raiseWeapon", gu: win(0.35, 1), propR: "PROP_TOMBAK", amp: 0.9 },
      ],
    }],
  },
  { // S12 Muhammad Seman leads out at dusk, then bows, symbolic
    id: "S12", start: 1584, end: 1752, plate: "PROP_PELAT_1905",
    segs: [{
      until: 1, env: makeEnvBarasKuning, bg: "#F2C894", sun: "#FFB877", sunI: 2.0,
      camFrom: [-0.4, 2.05, 7.6], camTo: [0.1, 1.95, 7.1], target: [-0.1, 1.7, 0.3],
      cast: [
        { char: "CHAR_MUHAMMAD_SEMAN", x: -0.85, z: 1.15, h: 3.0, seed: 121, mode: "walk", move: [1.25, 0.8], gesture: "point", gu: win(0.05, 0.55), propL: "PROP_KERIS", lookAt: 0.7 },
        { char: "CHAR_PRAJURIT_BANJAR_1", x: -1.85, z: -0.7, h: 2.4, seed: 122, mode: "walk", move: [1.7, 0.95], gesture: "bow", gu: win(0.68, 1), propR: "PROP_TOMBAK" },
        { char: "CHAR_DAYAK_1", x: -1.55, z: -1.7, h: 2.35, seed: 123, mode: "walk", move: [1.65, 1.05], gesture: "bow", gu: win(0.7, 1), propR: "PROP_MANDAU", propL: "PROP_PERISAI_DAYAK" },
        { char: "CHAR_DAYAK_2", x: 1.35, z: -0.5, h: 2.35, seed: 124, gesture: "bow", gu: win(0.65, 1), propR: "PROP_MANDAU", amp: 0.9 },
      ],
    }],
  },
  { // S13 loop composition like S01, keris lowered slowly
    id: "S13", start: 1753, end: 1928, plate: "PROP_PELAT_43_TAHUN",
    segs: [{
      until: 1, env: makeEnvHutanBarito, bg: "#CFE4D2",
      camFrom: [0.1, 1.95, 6.7], camTo: [0.3, 2.0, 7.15], target: [-0.25, 1.72, 0],
      extra: [{ build: makePropBenderaBanjar, x: 2.3, z: -0.9, s: 0.78 }],
      cast: [
        { char: "CHAR_ANTASARI", x: -0.62, z: 1.55, h: 2.95, seed: 131, gesture: "raiseWeapon", gu: (u) => 0.5 * (1 - u * 0.85), propR: "PROP_KERIS", lookAt: 0 },
        { char: "CHAR_PRAJURIT_BANJAR_1", x: 2.6, z: -0.8, h: 2.25, seed: 132, mode: "walk", move: [-3.4, 0.5], propR: "PROP_TOMBAK", amp: 0.85 },
        { char: "CHAR_DAYAK_1", x: 3.2, z: -1.7, h: 2.2, seed: 133, mode: "walk", move: [-3.6, 0.6], propR: "PROP_MANDAU", propL: "PROP_PERISAI_DAYAK", amp: 0.85 },
        { char: "CHAR_PRAJURIT_BANJAR_2", x: -3.1, z: -1.5, h: 2.15, seed: 134, mode: "walk", move: [2.9, 0.55], propR: "PROP_TOMBAK", amp: 0.8 },
      ],
    }],
  },
  { // S14 comment question held, keris rises back for the loop
    id: "S14", start: 1929, end: 2069, plate: "PROP_PELAT_46_TAHUN", plateUntil: 1,
    segs: [{
      until: 1, env: makeEnvHutanBarito, bg: "#CFE4D2",
      camFrom: [0.3, 2.0, 7.15], camTo: [0.35, 2.05, 7.4], target: [-0.25, 1.72, 0],
      extra: [{ build: makePropBenderaBanjar, x: 2.3, z: -0.9, s: 0.78 }],
      cast: [
        { char: "CHAR_ANTASARI", x: -0.62, z: 1.55, h: 2.95, seed: 141, gesture: "raiseWeapon", gu: (u) => 0.08 + 0.42 * Math.max(0, (u - 0.55) / 0.45), propR: "PROP_KERIS", lookAt: 0 },
        { char: "CHAR_PRAJURIT_BANJAR_1", x: -1.2, z: -0.5, h: 2.25, seed: 142, mode: "walk", move: [2.9, 0.4], propR: "PROP_TOMBAK", amp: 0.85 },
        { char: "CHAR_DAYAK_1", x: -1.7, z: -1.4, h: 2.2, seed: 143, mode: "walk", move: [3.1, 0.5], propR: "PROP_MANDAU", propL: "PROP_PERISAI_DAYAK", amp: 0.85 },
      ],
    }],
  },
];

// ------------------------------------------------------------------ scene
type Built = {
  key: string; env: Asset3D; extras: Asset3D[];
  rigs: Array<{ rig: Rig; cast: Cast }>; poster: THREE.Group | null;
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
  let poster: THREE.Group | null = null;
  if (seg.poster && propTex.get("PROP_POSTER_HADIAH")) {
    poster = new THREE.Group();
    const board = new THREE.Mesh(
      new THREE.BoxGeometry(1.95, 2.6, 0.1),
      new THREE.MeshStandardMaterial({ color: "#5E3D20", roughness: 0.95 }),
    );
    board.castShadow = true; board.receiveShadow = true;
    poster.add(board);
    for (const sx of [-0.8, 0.8]) {
      const post = new THREE.Mesh(
        new THREE.CylinderGeometry(0.07, 0.09, 1.5, 9),
        new THREE.MeshStandardMaterial({ color: "#4A2E18", roughness: 0.95 }),
      );
      post.position.set(sx, -1.85, -0.05); post.castShadow = true;
      poster.add(post);
    }
    const paper = propPlane(propTex.get("PROP_POSTER_HADIAH")!, "PROP_POSTER_HADIAH", 2.3);
    paper.position.z = 0.07;
    poster.add(paper);
    poster.position.set(seg.poster.x, seg.poster.y, seg.poster.z);
    poster.rotation.y = 0.1;
  }
  return { key, env, extras, rigs, poster };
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
  if (built.poster) built.poster.rotation.z = Math.sin(t * 2.3) * 0.008;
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
      {built.poster ? <primitive object={built.poster} /> : null}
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
      position: "absolute", top: small ? 452 : 118,
      left: small ? 64 : "50%", width: small ? 330 : 660,
      transform: small ? `scale(${pop})` : `translateX(-50%) scale(${pop})`,
      transformOrigin: small ? "left top" : "center top",
      opacity, filter: "drop-shadow(0 10px 14px rgba(0,0,0,0.35))",
    }} />
  );
};

// ------------------------------------------------------------------ comps
const useAssets = () => {
  const [tex, setTex] = useState<{ part: TexMap; prop: TexMap } | null>(null);
  const [handle] = useState(() => delayRender("Loading Antasari part and prop PNGs"));
  useEffect(() => {
    Promise.all([
      loadPartTextures(CHAR_IDS), loadPropTextures(),
      document.fonts.load('800 96px "Poppins"'),
    ]).then(([part, prop]) => {
      setTex({ part, prop });
      continueRender(handle);
    }).catch((err) => {
      // Surface load failures instead of hanging the render forever.
      continueRender(handle);
      throw err;
    });
  }, [handle]);
  return tex;
};

const shotAt = (frame: number): { shot: Shot; seg: Seg; segIdx: number; u: number; segU: number } => {
  const shot = SHOTS.find((s) => frame >= s.start && frame <= s.end) ?? SHOTS[SHOTS.length - 1];
  const u = Math.min(1, Math.max(0, (frame - shot.start) / Math.max(1, shot.end - shot.start)));
  let segIdx = shot.segs.findIndex((s) => u <= s.until);
  if (segIdx < 0) segIdx = shot.segs.length - 1;
  const segStart = segIdx === 0 ? 0 : shot.segs[segIdx - 1].until;
  const segU = Math.min(1, Math.max(0, (u - segStart) / Math.max(0.001, shot.segs[segIdx].until - segStart)));
  return { shot, seg: shot.segs[segIdx], segIdx, u, segU };
};

const AntasariScene: React.FC<{ frame: number; audio: boolean }> = ({ frame, audio }) => {
  const tex = useAssets();
  const { shot, seg, segIdx, segU } = shotAt(frame);
  return (
    <AbsoluteFill style={{ background: seg.bg }}>
      {audio ? <Audio src={staticFile("antasari-audio/mix.flac")} /> : null}
      {tex ? (
        <ThreeCanvas width={1080} height={1920} shadows
          gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
          camera={{ fov: 42, near: 0.1, far: 140 }}>
          <Stage seg={seg} segKey={`${shot.id}-${segIdx}`} u={segU} frame={frame}
            partTex={tex.part} propTex={tex.prop} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {shot.plate ? (
          <Plate file={shot.plate} localFrame={frame - shot.start}
            fadeInAt={shot.id === "S14" ? shot.end - shot.start - 26 : undefined} />
        ) : null}
        {shot.plateSmall ? <Plate file={shot.plateSmall} localFrame={frame - shot.start} small /> : null}
        <Subtitle frame={frame} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Antasari: React.FC = () => {
  const frame = useCurrentFrame();
  return <AntasariScene frame={frame} audio />;
};

// 14 shot mids, frame i renders shot i at its locked mid frame.
export const AntasariStills: React.FC = () => {
  const frame = useCurrentFrame();
  const mid = SHOT_MIDS[Math.min(frame, SHOT_MIDS.length - 1)];
  return <AntasariScene frame={mid} audio={false} />;
};

// Static camera motion gate: jalan, orasi, batuk, lari serbu,
// 60 frame each. Judged in screen px, camera never moves.
const MOTION_SEGS: Array<{ label: string; seg: Seg }> = [
  {
    label: "1 JALAN",
    seg: {
      until: 1, env: makeEnvHutanBarito, bg: "#CFE4D2",
      camFrom: [0, 1.95, 7.7], camTo: [0, 1.95, 7.7], target: [0, 1.6, 0],
      cast: [
        { char: "CHAR_ANTASARI", x: -1.15, z: 1.2, h: 2.8, seed: 201, mode: "walk", move: [2.3, 0], propR: "PROP_KERIS" },
        { char: "CHAR_MUHAMMAD_SEMAN", x: -1.7, z: -0.5, h: 2.3, seed: 202 },
        { char: "CHAR_PERWIRA_BELANDA", x: 1.75, z: -0.5, h: 2.3, seed: 203, facing: -1 },
      ],
    },
  },
  {
    label: "2 ORASI",
    seg: {
      until: 1, env: makeEnvHutanBarito, bg: "#CFE4D2",
      camFrom: [0, 1.95, 7.7], camTo: [0, 1.95, 7.7], target: [0, 1.6, 0],
      cast: [
        { char: "CHAR_ANTASARI", x: 0, z: 1.2, h: 2.8, seed: 211, gesture: "orate", gu: (u) => 0.12 + 0.76 * u, propL: "PROP_KERIS" },
        { char: "CHAR_MUHAMMAD_SEMAN", x: -1.7, z: -0.5, h: 2.3, seed: 212, gesture: "raiseWeapon", gu: win(0.6, 1), propR: "PROP_KERIS" },
        { char: "CHAR_PERWIRA_BELANDA", x: 1.75, z: -0.5, h: 2.3, seed: 213, gesture: "surprise", gu: win(0.3, 0.8), facing: -1 },
      ],
    },
  },
  {
    label: "3 BATUK",
    seg: {
      until: 1, env: makeEnvPondokKomando, bg: "#2E2015", floorY: 0.16, sunI: 1.5,
      camFrom: [0, 1.9, 5.1], camTo: [0, 1.9, 5.1], target: [0.2, 1.45, -0.5],
      cast: [
        { char: "CHAR_ANTASARI", x: 0.45, z: 0.35, y: 0.78, h: 2.55, seed: 221, mode: "lie", gesture: "cough", gu: (u) => u },
        { char: "CHAR_MUHAMMAD_SEMAN", x: -1.05, z: 1.05, h: 2.15, seed: 222, gesture: "bow", gu: hold },
        { char: "CHAR_PERWIRA_BELANDA", x: 1.25, z: 1.2, h: 2.1, seed: 223, gesture: "fan", gu: () => 0.5, facing: -1 },
      ],
    },
  },
  {
    label: "4 LARI SERBU",
    seg: {
      until: 1, env: makeEnvTambangPengaron, bg: "#E8D9B8",
      camFrom: [0, 1.95, 7.9], camTo: [0, 1.95, 7.9], target: [0, 1.6, 0],
      cast: [
        { char: "CHAR_ANTASARI", x: -1.35, z: 1.2, h: 2.8, seed: 231, mode: "run", move: [2.7, 0], gesture: "raiseWeapon", gu: hold, propR: "PROP_KERIS" },
        { char: "CHAR_MUHAMMAD_SEMAN", x: -1.85, z: -0.4, h: 2.35, seed: 232, mode: "run", move: [2.5, 0.3], propR: "PROP_KERIS" },
        { char: "CHAR_PERWIRA_BELANDA", x: 1.8, z: -0.4, h: 2.35, seed: 233, mode: "run", move: [1.4, 0.5], gesture: "surprise", gu: hold },
      ],
    },
  },
];

export const AntasariMotionTest: React.FC = () => {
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
