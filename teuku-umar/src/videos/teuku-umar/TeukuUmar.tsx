// TeukuUmar.tsx - gaya lama INFOIN AJA: kartun 2D part-rig hidup
// di dunia 3D code-built, pipeline sama Leang Karampuang.
// 14 shot, 1650 frame, VO asisten 54,36 detik tanpa speed,
// subtitle Full Ricks satu kata timing Whisper kata asli.
// Frame 1 fix audit: wajah Teuku Umar besar kanan, plate 800
// SENJATA terbaca feed, tumpukan senapan kiri, benteng senja.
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
  makeEnvBerbalik, makeEnvDuaBayangan, makeEnvFrame1, makeEnvGerbangMalam,
  makeEnvHutan, makeEnvKutaraja, makeEnvLegiun, makeEnvMenyerah,
  makeEnvMuatPeluru, makeEnvMuatSenapan, makeEnvOperasi, makeEnvPeta,
  makeEnvTanya, makePropPetaAceh,
} from "./assetlib3d";
import {
  CHAR_IDS, animateRig, attachHandProp, billboardRig, buildRig,
  loadPartTextures, texturesFor,
  type CharId, type GestureKind, type Locomotion, type Rig,
} from "./rig";
import { SUBTITLE_WORDS } from "./subtitleWords";

export const TEUKU_FRAMES = 1650;
export const SHOT_MIDS = [66, 218, 391, 499, 567, 655, 743, 871, 1034, 1171, 1283, 1367, 1434, 1561];
export const MOTION_FRAMES = 240;

const PROP_META: Record<string, { size: [number, number]; pivot: [number, number]; h: number }> = {
  // Prop tangan unit rig (root diskala tinggi karakter), bukan world.
  PROP_SENAPAN: { size: [1000, 420], pivot: [0.36, 0.667], h: 0.36 },
  PROP_RENCONG: { size: [760, 360], pivot: [0.197, 0.694], h: 0.27 },
  PROP_OBOR: { size: [420, 900], pivot: [0.5, 0.522], h: 0.56 },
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
  // S01 frame 1 fix audit: Sekitar delapan ratus senjata Belanda
  // dibawa pergi oleh Teuku Umar. Wajah besar kanan, plate utuh,
  // tumpukan senapan kiri, benteng senja gelap kontras kuat.
  { id: "S01", start: 0, end: 132, plate: "PROP_PELAT_800",
    segs: [{ until: 1, env: makeEnvFrame1, bg: "#4A3A4A", floorY: 0.02, sun: "#FFD9A0", sunI: 1.85,
      camFrom: [0.3, 2.55, 10.9], camTo: [0.0, 2.45, 10.2], target: [0, 2.85, -0.4],
      cast: [
        { char: "CHAR_TEUKU_UMAR", x: 0.88, z: 2.95, h: 3.35, seed: 11, facing: -1, gesture: "point", gu: hold, propR: "PROP_SENAPAN" },
        { char: "CHAR_PEJUANG", x: -1.42, z: 1.15, h: 2.35, seed: 12, mode: "walk", move: [0.95, 0.4], propR: "PROP_RENCONG" },
        { char: "CHAR_LEGIUN", x: 1.55, z: 0.75, h: 2.25, seed: 13, facing: -1, mode: "walk", move: [-0.85, 0.35], propR: "PROP_SENAPAN" },
      ] }] },
  // S02: Tahun 1893, panglima Aceh menyatakan setia kepada Belanda.
  { id: "S02", start: 133, end: 304, label: "KUTARAJA 1893",
    segs: [{ until: 1, env: makeEnvKutaraja, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [-0.45, 2.6, 11.1], camTo: [0.2, 2.5, 10.3], target: [0, 2.9, -0.5],
      cast: [
        { char: "CHAR_TEUKU_UMAR", x: -0.92, z: 3.0, h: 3.0, seed: 21, gesture: "bow", gu: win(0.3, 0.95) },
        { char: "CHAR_PEJABAT", x: 0.92, z: 2.8, h: 2.85, seed: 22, facing: -1, gesture: "orate", gu: (u) => 0.2 + 0.6 * u },
        { char: "CHAR_LEGIUN", x: 1.52, z: 0.95, h: 2.3, seed: 23, facing: -1, mode: "walk", move: [-1.1, 0.35], propR: "PROP_SENAPAN" },
        { char: "CHAR_PEJUANG", x: -1.52, z: 0.9, h: 2.3, seed: 24, mode: "walk", move: [1.05, 0.4] },
      ] }] },
  // S03: Gelar Johan Pahlawan dan pasukan 250 bersenjata lengkap.
  { id: "S03", start: 305, end: 477, label: "JOHAN PAHLAWAN",
    segs: [{ until: 1, env: makeEnvLegiun, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [0.45, 2.65, 11.3], camTo: [-0.15, 2.55, 10.5], target: [0, 2.95, -0.5],
      cast: [
        { char: "CHAR_TEUKU_UMAR", x: -0.88, z: 3.05, h: 3.05, seed: 31, gesture: "oath", gu: win(0.15, 0.8) },
        { char: "CHAR_LEGIUN", x: 0.55, z: 2.55, h: 2.7, seed: 32, facing: -1, mode: "walk", move: [0.55, 0.3], propR: "PROP_SENAPAN" },
        { char: "CHAR_LEGIUN", x: 1.42, z: 1.35, h: 2.4, seed: 33, facing: -1, mode: "walk", move: [0.5, 0.35], propR: "PROP_SENAPAN" },
        { char: "CHAR_PEJABAT", x: -1.52, z: 1.1, h: 2.4, seed: 34, gesture: "greet", gu: win(0.35, 0.95) },
      ] }] },
  // S04 jeda: Kelihatannya menyerah.
  { id: "S04", start: 478, end: 520, label: "MENYERAH?",
    segs: [{ until: 1, env: makeEnvMenyerah, bg: "#5E4A52", floorY: 0.02, sun: "#FFD9A0", sunI: 1.7,
      camFrom: [0, 2.5, 10.2], camTo: [0, 2.45, 9.85], target: [0, 2.85, -0.5],
      cast: [
        { char: "CHAR_TEUKU_UMAR", x: -0.55, z: 3.15, h: 3.15, seed: 41, gesture: "bow", gu: (u) => 0.25 + 0.6 * u },
        { char: "CHAR_PEJABAT", x: 1.05, z: 2.35, h: 2.6, seed: 42, facing: -1, gesture: "surprise", gu: win(0.3, 0.9) },
        { char: "CHAR_LEGIUN", x: -1.52, z: 1.0, h: 2.3, seed: 43, mode: "walk", move: [1.0, 0.35], propR: "PROP_SENAPAN" },
      ] }] },
  // S05: Tapi selama dua setengah tahun, ia benar-benar...
  { id: "S05", start: 521, end: 613, label: "2,5 TAHUN",
    segs: [{ until: 1, env: makeEnvOperasi, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [-0.5, 2.6, 11.0], camTo: [0.25, 2.5, 10.2], target: [0, 2.9, -0.5],
      cast: [
        { char: "CHAR_TEUKU_UMAR", x: -0.92, z: 3.05, h: 3.0, seed: 51, mode: "walk", move: [1.15, 0.25], propR: "PROP_SENAPAN" },
        { char: "CHAR_LEGIUN", x: 0.95, z: 2.5, h: 2.65, seed: 52, facing: -1, mode: "walk", move: [-0.75, 0.3], propR: "PROP_SENAPAN" },
        { char: "CHAR_LEGIUN", x: 1.52, z: 1.1, h: 2.35, seed: 53, facing: -1, gesture: "point", gu: win(0.3, 0.95), propR: "PROP_SENAPAN" },
      ] }] },
  // S06 peta: menjalankan operasi untuk pemerintah kolonial.
  // Peta Aceh Besar bentuk ujung Sumatera terbaca, cast tepi bawah.
  { id: "S06", start: 614, end: 697, label: "ACEH BESAR",
    segs: [{ until: 1, env: makeEnvPeta, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [0.3, 2.75, 11.6], camTo: [-0.15, 2.6, 10.8], target: [0, 3.0, -0.4],
      extra: [{ build: makePropPetaAceh, x: 0, y: 0.55, z: 0.35, s: 0.92 }],
      cast: [
        { char: "CHAR_TEUKU_UMAR", x: 1.05, z: 3.25, h: 2.9, seed: 61, facing: -1, gesture: "point", gu: hold },
        { char: "CHAR_PEJABAT", x: -1.18, z: 2.4, h: 2.5, seed: 62, mode: "walk", move: [0.8, 0.4] },
        { char: "CHAR_LEGIUN", x: -1.55, z: 0.95, h: 2.3, seed: 63, mode: "walk", move: [1.15, 0.35], propR: "PROP_SENAPAN" },
      ] }] },
  // S07: Sejarawan memperdebatkan niat awalnya, dua bayangan.
  { id: "S07", start: 698, end: 789, label: "NIAT AWALNYA?",
    segs: [{ until: 1, env: makeEnvDuaBayangan, bg: "#5E4A52", floorY: 0.02, sun: "#FFD9A0", sunI: 1.75,
      camFrom: [0.4, 2.6, 11.0], camTo: [-0.2, 2.5, 10.3], target: [0, 2.9, -0.5],
      cast: [
        { char: "CHAR_TEUKU_UMAR", x: -0.92, z: 3.05, h: 3.0, seed: 71, gesture: "orate", gu: (u) => 0.2 + 0.65 * u, propR: "PROP_RENCONG" },
        { char: "CHAR_TEUKU_UMAR", x: 0.92, z: 2.85, h: 2.9, seed: 72, facing: -1, gesture: "bow", gu: win(0.3, 0.95) },
        { char: "CHAR_PEJABAT", x: 0, z: 1.15, h: 2.35, seed: 73, gesture: "scratch", gu: (u) => 0.3 + 0.45 * u },
      ] }] },
  // S08: Siasat sejak hari pertama, atau keputusan yang berubah?
  { id: "S08", start: 790, end: 952, label: "SIASAT ATAU BERUBAH?",
    segs: [
      { until: 0.45, env: makeEnvTanya, bg: "#5E4A52", floorY: 0.02, sun: "#FFD9A0", sunI: 1.75,
        camFrom: [-0.45, 2.6, 11.0], camTo: [0.1, 2.5, 10.3], target: [0, 2.9, -0.5],
        cast: [
          { char: "CHAR_TEUKU_UMAR", x: -0.92, z: 3.05, h: 3.05, seed: 81, gesture: "point", gu: win(0.1, 0.8), propR: "PROP_RENCONG" },
          { char: "CHAR_PEJABAT", x: 0.98, z: 2.6, h: 2.65, seed: 82, facing: -1, gesture: "surprise", gu: win(0.35, 0.95) },
          { char: "CHAR_PEJUANG", x: -1.52, z: 1.0, h: 2.3, seed: 83, mode: "walk", move: [1.15, 0.35] },
        ] },
      { until: 1, env: makeEnvDuaBayangan, bg: "#4E4258", floorY: 0.02, sun: "#FFD9A0", sunI: 1.65,
        camFrom: [0.45, 2.55, 10.8], camTo: [-0.1, 2.5, 10.1], target: [0, 2.9, -0.5],
        cast: [
          { char: "CHAR_TEUKU_UMAR", x: 0.92, z: 3.05, h: 3.05, seed: 84, facing: -1, gesture: "orate", gu: (u) => 0.2 + 0.65 * u },
          { char: "CHAR_TEUKU_UMAR", x: -0.95, z: 2.7, h: 2.8, seed: 85, gesture: "bow", gu: win(0.25, 0.9) },
          { char: "CHAR_LEGIUN", x: 1.52, z: 1.0, h: 2.3, seed: 86, facing: -1, mode: "walk", move: [-1.05, 0.35], propR: "PROP_SENAPAN" },
        ] },
    ] },
  // S09: Akhir Maret 1896, ia meninggalkan dinas Belanda, malam.
  { id: "S09", start: 953, end: 1116, label: "MARET 1896",
    segs: [{ until: 1, env: makeEnvGerbangMalam, bg: "#1A2745", floorY: 0.02, sun: "#BFD2F2", sunI: 1.15,
      camFrom: [0.4, 2.6, 11.2], camTo: [-0.15, 2.5, 10.4], target: [0, 2.9, -0.6],
      cast: [
        { char: "CHAR_TEUKU_UMAR", x: -0.85, z: 2.4, h: 3.0, seed: 91, mode: "walk", move: [1.05, 0.85], propR: "PROP_SENAPAN" },
        { char: "CHAR_LEGIUN", x: 0.75, z: 1.9, h: 2.65, seed: 92, facing: -1, mode: "walk", move: [-0.55, 0.9], propR: "PROP_SENAPAN" },
        { char: "CHAR_PEJUANG", x: -1.5, z: 1.0, h: 2.35, seed: 93, mode: "walk", move: [1.25, 0.7], propR: "PROP_OBOR" },
        { char: "CHAR_LEGIUN", x: 1.52, z: 0.85, h: 2.3, seed: 94, facing: -1, mode: "walk", move: [-0.95, 0.75], propR: "PROP_OBOR" },
      ] }] },
  // S10: Membawa pasukannya, sekitar 800 senjata.
  { id: "S10", start: 1117, end: 1226, label: "800 SENJATA",
    segs: [{ until: 1, env: makeEnvMuatSenapan, bg: "#1A2745", floorY: 0.02, sun: "#BFD2F2", sunI: 1.2,
      camFrom: [-0.4, 2.6, 11.0], camTo: [0.2, 2.5, 10.3], target: [0, 2.9, -0.5],
      cast: [
        { char: "CHAR_TEUKU_UMAR", x: 0.88, z: 3.05, h: 3.05, seed: 101, facing: -1, gesture: "point", gu: hold, propR: "PROP_SENAPAN" },
        { char: "CHAR_LEGIUN", x: -1.05, z: 2.5, h: 2.65, seed: 102, mode: "walk", move: [0.9, 0.35], propR: "PROP_SENAPAN" },
        { char: "CHAR_PEJUANG", x: -1.52, z: 1.0, h: 2.3, seed: 103, mode: "walk", move: [1.2, 0.4], propR: "PROP_OBOR" },
      ] }] },
  // S11: 25.000 peluru dan 18.000 dolar.
  { id: "S11", start: 1227, end: 1340, label: "PELURU DAN DOLAR",
    segs: [{ until: 1, env: makeEnvMuatPeluru, bg: "#1A2745", floorY: 0.02, sun: "#BFD2F2", sunI: 1.2,
      camFrom: [0.45, 2.6, 11.0], camTo: [-0.15, 2.5, 10.3], target: [0, 2.9, -0.5],
      cast: [
        { char: "CHAR_PEJUANG", x: -0.92, z: 3.05, h: 2.95, seed: 111, gesture: "raiseWeapon", gu: (u) => 0.25 + 0.5 * Math.sin(u * Math.PI), propR: "PROP_RENCONG" },
        { char: "CHAR_TEUKU_UMAR", x: 0.92, z: 2.85, h: 2.95, seed: 112, facing: -1, gesture: "orate", gu: (u) => 0.2 + 0.6 * u },
        { char: "CHAR_LEGIUN", x: 1.52, z: 1.0, h: 2.3, seed: 113, facing: -1, mode: "walk", move: [-1.1, 0.35], propR: "PROP_OBOR" },
      ] }] },
  // S12: Senjata untuk mengendalikan Aceh berbalik...
  { id: "S12", start: 1341, end: 1394, label: "BERBALIK",
    segs: [{ until: 1, env: makeEnvBerbalik, bg: "#5E4A52", floorY: 0.02, sun: "#FFD9A0", sunI: 1.8,
      camFrom: [0, 2.55, 10.6], camTo: [0, 2.5, 10.0], target: [0, 2.9, -0.5],
      cast: [
        { char: "CHAR_TEUKU_UMAR", x: -0.92, z: 3.15, h: 3.1, seed: 121, gesture: "raiseWeapon", gu: (u) => 0.2 + 0.6 * u, propR: "PROP_SENAPAN" },
        { char: "CHAR_PEJUANG", x: 0.95, z: 2.7, h: 2.75, seed: 122, facing: -1, gesture: "point", gu: win(0.2, 0.9), propR: "PROP_SENAPAN" },
        { char: "CHAR_PEJABAT", x: 0, z: 0.95, h: 2.3, seed: 123, gesture: "surprise", gu: win(0.3, 0.95) },
      ] }] },
  // S13: ...memperkuat perlawanan Aceh di hutan.
  { id: "S13", start: 1395, end: 1473, label: "PERLAWANAN ACEH",
    segs: [{ until: 1, env: makeEnvHutan, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [-0.5, 2.6, 11.1], camTo: [0.25, 2.5, 10.3], target: [0, 2.9, -0.5],
      cast: [
        { char: "CHAR_TEUKU_UMAR", x: -0.92, z: 3.05, h: 3.05, seed: 131, mode: "walk", move: [0.95, 0.3], propR: "PROP_SENAPAN" },
        { char: "CHAR_PEJUANG", x: 0.92, z: 2.8, h: 2.8, seed: 132, facing: -1, gesture: "raiseWeapon", gu: (u) => 0.25 + 0.5 * Math.sin(u * Math.PI), propR: "PROP_RENCONG" },
        { char: "CHAR_PEJUANG", x: -1.52, z: 1.1, h: 2.35, seed: 133, mode: "walk", move: [1.3, 0.4], propR: "PROP_SENAPAN" },
        { char: "CHAR_LEGIUN", x: 1.52, z: 1.0, h: 2.3, seed: 134, facing: -1, mode: "walk", move: [-0.9, 0.35], propR: "PROP_SENAPAN" },
      ] }] },
  // S14 loop frame 1: Menurutmu direncanakan, atau baru berbalik?
  { id: "S14", start: 1474, end: 1649, plate: "PROP_PELAT_800",
    segs: [{ until: 1, env: makeEnvFrame1, bg: "#4A3A4A", floorY: 0.02, sun: "#FFD9A0", sunI: 1.85,
      camFrom: [0.0, 2.45, 10.2], camTo: [0.3, 2.55, 10.9], target: [0, 2.85, -0.4],
      cast: [
        { char: "CHAR_TEUKU_UMAR", x: 0.88, z: 2.95, h: 3.35, seed: 141, facing: -1, gesture: "point", gu: (u) => 0.5 * (1 - u * 0.4), propR: "PROP_SENAPAN" },
        { char: "CHAR_PEJUANG", x: -1.42, z: 1.15, h: 2.35, seed: 142, mode: "walk", move: [0.95, 0.4], propR: "PROP_RENCONG" },
        { char: "CHAR_LEGIUN", x: 1.55, z: 0.75, h: 2.25, seed: 143, facing: -1, mode: "walk", move: [-0.85, 0.35], propR: "PROP_SENAPAN" },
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
  PROP_PELAT_800: 840,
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
  const [handle] = useState(() => delayRender("Loading Teuku Umar part and prop PNGs"));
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
      position: "absolute", top: 92, left: 0, right: 0, textAlign: "center", opacity, whiteSpace: "nowrap",
      fontFamily: '"Poppins", sans-serif', fontWeight: 800,
      fontSize: text.length > 16 ? 46 : text.length > 12 ? 54 : 62,
      color: "#FFFFFF", letterSpacing: 1,
      WebkitTextStroke: "6px #000000", paintOrder: "stroke fill",
      textShadow: "0 4px 0 rgba(0,0,0,0.5)",
    }}>
      {text}
    </div>
  );
};

const TeukuScene: React.FC<{ frame: number; audio: boolean }> = ({ frame, audio }) => {
  const tex = useAssets();
  const { shot, seg, segIdx, segU } = shotAt(frame);
  const local = frame - shot.start;
  return (
    <AbsoluteFill style={{ background: seg.bg }}>
      {audio ? <Audio src={staticFile("teuku-audio/mix.flac")} /> : null}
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

export const TeukuUmar: React.FC = () => {
  const frame = useCurrentFrame();
  return <TeukuScene frame={frame} audio />;
};

export const TeukuUmarStills: React.FC = () => {
  const frame = useCurrentFrame();
  const mid = SHOT_MIDS[Math.min(frame, SHOT_MIDS.length - 1)];
  return <TeukuScene frame={mid} audio={false} />;
};

// Static camera motion gate: jalan legiun, senapan Teuku,
// rencong pejuang, obor malam.
const MOTION_SEGS: Array<{ label: string; seg: Seg }> = [
  { label: "1 JALAN LEGIUN", seg: {
      until: 1, env: makeEnvKutaraja, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [0, 2.55, 10.6], camTo: [0, 2.55, 10.6], target: [0, 2.8, -0.3],
      cast: [
        { char: "CHAR_LEGIUN", x: -0.92, z: 2.7, h: 2.95, seed: 201, mode: "walk", move: [1.84, 0.0], propR: "PROP_SENAPAN" },
        { char: "CHAR_TEUKU_UMAR", x: -1.45, z: 0.7, h: 2.45, seed: 202, gesture: "point", gu: win(0.2, 0.9) },
        { char: "CHAR_PEJABAT", x: 1.45, z: 0.7, h: 2.45, seed: 203, facing: -1, gesture: "orate", gu: (u) => 0.2 + 0.6 * u },
      ] } },
  { label: "2 SENAPAN TEUKU", seg: {
      until: 1, env: makeEnvFrame1, bg: "#4A3A4A", floorY: 0.02, sun: "#FFD9A0", sunI: 1.85,
      camFrom: [0, 2.5, 10.4], camTo: [0, 2.5, 10.4], target: [0, 2.8, -0.3],
      cast: [
        { char: "CHAR_TEUKU_UMAR", x: -0.6, z: 3.0, h: 3.1, seed: 211, gesture: "raiseWeapon", gu: (u) => 0.15 + 0.65 * u, propR: "PROP_SENAPAN" },
        { char: "CHAR_PEJUANG", x: 1.15, z: 1.8, h: 2.5, seed: 212, facing: -1, gesture: "point", gu: win(0.3, 0.95), propR: "PROP_RENCONG" },
      ] } },
  { label: "3 RENCONG PEJUANG", seg: {
      until: 1, env: makeEnvHutan, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [0, 2.55, 10.6], camTo: [0, 2.55, 10.6], target: [0, 2.8, -0.3],
      cast: [
        { char: "CHAR_PEJUANG", x: -0.7, z: 3.0, h: 3.0, seed: 221, gesture: "slash", gu: (u) => 0.15 + 0.65 * u, propR: "PROP_RENCONG" },
        { char: "CHAR_TEUKU_UMAR", x: 1.1, z: 2.0, h: 2.6, seed: 222, facing: -1, gesture: "orate", gu: (u) => 0.2 + 0.6 * u },
      ] } },
  { label: "4 OBOR MALAM", seg: {
      until: 1, env: makeEnvGerbangMalam, bg: "#1A2745", floorY: 0.02, sun: "#BFD2F2", sunI: 1.15,
      camFrom: [0, 2.5, 10.5], camTo: [0, 2.5, 10.5], target: [0, 2.8, -0.4],
      cast: [
        { char: "CHAR_PEJUANG", x: -0.92, z: 2.9, h: 2.95, seed: 231, mode: "walk", move: [1.2, 0.25], propR: "PROP_OBOR" },
        { char: "CHAR_TEUKU_UMAR", x: 1.15, z: 2.1, h: 2.6, seed: 232, facing: -1, gesture: "point", gu: win(0.25, 0.9), propR: "PROP_SENAPAN" },
      ] } },
];


export const TeukuUmarMotionTest: React.FC = () => {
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
