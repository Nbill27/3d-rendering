// Krakatau.tsx - gaya lama INFOIN AJA: kartun 2D part-rig hidup
// di dunia 3D code-built, pipeline sama Teuku Umar dan Leang.
// 12 shot, 1698 frame, VO asisten 56,12 detik tanpa speed, ekor
// 0,48 detik, subtitle Full Ricks satu kata timing Whisper asli.
// Frame 1 fix audit: gunung meledak, wajah pelaut besar kanan
// bawah menutup telinga, plate 4.800 KM utuh terbaca feed.
// Batas shot dari awal kalimat Whisper, S02 dan S03 dipisah di
// kata pukul, S08 dua segmen barometer lalu barograf.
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
  makeEnvBarograf, makeEnvBarometer, makeEnvBumi, makeEnvFrame1,
  makeEnvGelombang, makeEnvHening, makeEnvLautKosong, makeEnvLedakan,
  makeEnvPantaiRusak, makeEnvPeta, makeEnvPulauUtuh, makeEnvRodrigues,
  makePropPetaPerth,
} from "./assetlib3d";
import {
  CHAR_IDS, animateRig, attachHandProp, billboardRig, buildRig,
  loadPartTextures, texturesFor,
  type CharId, type GestureKind, type Locomotion, type Rig,
} from "./rig";
import { SUBTITLE_WORDS } from "./subtitleWords";

export const KRAKATAU_FRAMES = 1698;
export const SHOT_MIDS = [65, 187, 320, 441, 559, 673, 765, 1000, 1143, 1271, 1407, 1593];
export const MOTION_FRAMES = 360;

const PROP_META: Record<string, { size: [number, number]; pivot: [number, number]; h: number }> = {
  // Prop tangan unit rig (root diskala tinggi karakter), bukan world.
  PROP_TEROPONG: { size: [760, 300], pivot: [0.5, 0.593], h: 0.3 },
  PROP_BUKU: { size: [520, 640], pivot: [0.5, 0.781], h: 0.36 },
  PROP_LENTERA: { size: [420, 760], pivot: [0.5, 0.145], h: 0.44 },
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
  // S01 frame 1 fix audit: Suara Krakatau terdengar empat ribu
  // delapan ratus kilometer jauhnya. Gunung meledak kiri, pelaut
  // besar kanan bawah tutup telinga, plate 4.800 KM utuh.
  { id: "S01", start: 0, end: 129, plate: "PROP_PELAT_4800",
    segs: [{ until: 1, env: makeEnvFrame1, bg: "#2A2018", floorY: 0.02, sun: "#FFC98A", sunI: 1.7,
      camFrom: [-1.55, 2.95, 11.9], camTo: [0.85, 2.35, 9.9], target: [0.35, 3.05, -0.4], targetTo: [-0.3, 2.9, -0.4],
      cast: [
        { char: "CHAR_PELAUT", x: 0.72, z: 3.0, h: 3.3, seed: 11, facing: -1, gesture: "coverEars", gu: hold },
        { char: "CHAR_PETUGAS", x: -1.35, z: 1.2, h: 2.35, seed: 12, mode: "walk", move: [0.8, 0.5], propR: "PROP_BUKU" },
        { char: "CHAR_WARGA", x: 1.5, z: 0.8, h: 2.25, seed: 13, facing: -1, gesture: "surprise", gu: win(0.2, 0.9) },
      ] }] },
  // S02: Tanggal dua puluh tujuh Agustus seribu delapan ratus
  // delapan puluh tiga. Pulau utuh hijau, kapal lewat, pantai.
  { id: "S02", start: 130, end: 244, label: "27 AGUSTUS 1883",
    segs: [{ until: 1, env: makeEnvPulauUtuh, bg: "#CFE4DA", floorY: 0.06,
      camFrom: [-1.7, 2.95, 11.8], camTo: [0.9, 2.35, 9.8], target: [0.3, 3.0, -0.5], targetTo: [-0.25, 2.9, -0.5],
      cast: [
        { char: "CHAR_PELAUT", x: -0.88, z: 3.0, h: 3.0, seed: 21, gesture: "point", gu: win(0.25, 0.95), propR: "PROP_TEROPONG" },
        { char: "CHAR_PETUGAS", x: 0.92, z: 2.8, h: 2.85, seed: 22, facing: -1, gesture: "write", gu: (u) => 0.2 + 0.65 * u, propL: "PROP_BUKU" },
        { char: "CHAR_WARGA", x: -1.5, z: 1.0, h: 2.3, seed: 23, mode: "walk", move: [1.1, 0.4] },
        { char: "CHAR_POLISI", x: 1.5, z: 0.95, h: 2.3, seed: 24, facing: -1, mode: "walk", move: [-1.0, 0.35] },
      ] }] },
  // S03: pukul sepuluh lewat dua menit, ledakan terbesarnya meletus
  // di Selat Sunda. Kolom abu tumbuh, cast tutup telinga.
  { id: "S03", start: 245, end: 394, label: "10.02",
    segs: [{ until: 1, env: makeEnvLedakan, bg: "#4A3428", floorY: 0.02, sun: "#FFC98A", sunI: 1.8,
      camFrom: [1.65, 3.0, 11.9], camTo: [-0.9, 2.4, 9.8], target: [-0.3, 3.05, -0.5], targetTo: [0.25, 2.95, -0.5],
      cast: [
        { char: "CHAR_PELAUT", x: -0.85, z: 3.05, h: 3.1, seed: 31, gesture: "coverEars", gu: win(0.15, 0.95) },
        { char: "CHAR_PETUGAS", x: 0.95, z: 2.75, h: 2.8, seed: 32, facing: -1, gesture: "surprise", gu: win(0.3, 0.95), propR: "PROP_BUKU" },
        { char: "CHAR_WARGA", x: 1.52, z: 1.0, h: 2.3, seed: 33, facing: -1, mode: "walk", move: [-0.9, 0.45] },
      ] }] },
  // S04 peta 3,1 detik: Di Perth, Australia, bunyinya masih
  // terdengar. Peta bentuk Australia terbaca, garis ke Perth.
  { id: "S04", start: 395, end: 487, label: "PERTH 3.110 KM",
    segs: [{ until: 1, env: makeEnvPeta, bg: "#CFE4DA", floorY: 0.06,
      camFrom: [1.35, 3.15, 12.3], camTo: [-0.8, 2.55, 10.4], target: [-0.25, 3.1, -0.4], targetTo: [0.2, 3.0, -0.4],
      extra: [{ build: makePropPetaPerth, x: 0, y: 0.95, z: 0.1, s: 0.88 }],
      cast: [
        { char: "CHAR_PETUGAS", x: 0.95, z: 3.25, h: 2.3, seed: 41, facing: -1, gesture: "point", gu: hold },
        { char: "CHAR_PELAUT", x: -0.95, z: 2.4, h: 2.3, seed: 42, mode: "walk", move: [0.45, 0.5], propR: "PROP_TEROPONG" },
        { char: "CHAR_WARGA", x: -1.55, z: 0.95, h: 2.3, seed: 43, mode: "walk", move: [1.1, 0.4] },
      ] }] },
  // S05: Di Pulau Rodrigues dekat Mauritius, orang mengira itu
  // tembakan meriam kapal. Polisi dan warga menoleh kaget.
  { id: "S05", start: 488, end: 630, label: "MERIAM?",
    segs: [{ until: 1, env: makeEnvRodrigues, bg: "#CFE4DA", floorY: 0.06,
      camFrom: [-1.7, 2.95, 11.8], camTo: [0.9, 2.35, 9.8], target: [0.3, 3.0, -0.5], targetTo: [-0.25, 2.9, -0.5],
      cast: [
        { char: "CHAR_POLISI", x: -0.88, z: 3.0, h: 3.0, seed: 51, gesture: "point", gu: win(0.2, 0.95) },
        { char: "CHAR_WARGA", x: 0.92, z: 2.85, h: 2.9, seed: 52, facing: -1, gesture: "surprise", gu: win(0.3, 0.95) },
        { char: "CHAR_PELAUT", x: -1.5, z: 1.0, h: 2.3, seed: 53, mode: "walk", move: [1.15, 0.4], propR: "PROP_LENTERA" },
        { char: "CHAR_PETUGAS", x: 1.5, z: 0.95, h: 2.3, seed: 54, facing: -1, gesture: "scratch", gu: (u) => 0.25 + 0.55 * u },
      ] }] },
  // S06: Padahal tidak ada kapal yang berperang di sana. Laut
  // kosong, meriam dicoret, tanda tanya melayang.
  { id: "S06", start: 631, end: 716, label: "KAPAL PERANG?",
    segs: [{ until: 1, env: makeEnvLautKosong, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [1.65, 2.95, 11.7], camTo: [-0.9, 2.35, 9.8], target: [-0.3, 3.0, -0.5], targetTo: [0.25, 2.9, -0.5],
      cast: [
        { char: "CHAR_POLISI", x: 0.85, z: 3.0, h: 2.95, seed: 61, facing: -1, gesture: "scratch", gu: (u) => 0.2 + 0.65 * u },
        { char: "CHAR_WARGA", x: -0.92, z: 2.8, h: 2.8, seed: 62, gesture: "point", gu: win(0.25, 0.95) },
        { char: "CHAR_PELAUT", x: -1.52, z: 1.0, h: 2.3, seed: 63, mode: "walk", move: [1.1, 0.4], propR: "PROP_TEROPONG" },
      ] }] },
  // S07: Yang datang adalah gelombang tekanan dari gunung yang
  // hancur. Cincin raksasa di atas samudra.
  { id: "S07", start: 717, end: 814, label: "GELOMBANG TEKANAN",
    segs: [{ until: 1, env: makeEnvGelombang, bg: "#4A3428", floorY: 0.02, sun: "#FFC98A", sunI: 1.75,
      camFrom: [-1.7, 3.0, 11.8], camTo: [0.9, 2.35, 9.8], target: [0.3, 3.0, -0.5], targetTo: [-0.25, 2.9, -0.5],
      cast: [
        { char: "CHAR_PELAUT", x: -0.88, z: 3.0, h: 3.0, seed: 71, gesture: "coverEars", gu: win(0.1, 0.9) },
        { char: "CHAR_PETUGAS", x: 0.95, z: 2.75, h: 2.8, seed: 72, facing: -1, gesture: "point", gu: win(0.25, 0.95), propL: "PROP_BUKU" },
        { char: "CHAR_WARGA", x: 1.52, z: 1.0, h: 2.3, seed: 73, facing: -1, mode: "walk", move: [-0.95, 0.4] },
      ] }] },
  // S08 dua segmen: Barometer di banyak kota mencatat gelombang
  // itu lewat berulang kali. Selama lima hari, alat itu
  // menangkapnya sampai tujuh kali.
  { id: "S08", start: 815, end: 1070, label: "BAROMETER",
    segs: [
      { until: 0.565, env: makeEnvBarometer, bg: "#C9BFA4", floorY: 0.02, sunI: 1.9,
        camFrom: [-1.55, 3.05, 12.0], camTo: [0.75, 2.45, 10.0], target: [0.25, 3.1, -0.6], targetTo: [-0.2, 3.0, -0.6],
        cast: [
          { char: "CHAR_PETUGAS", x: -0.88, z: 3.0, h: 3.0, seed: 81, gesture: "point", gu: win(0.15, 0.9), propL: "PROP_BUKU" },
          { char: "CHAR_WARGA", x: 0.95, z: 2.7, h: 2.75, seed: 82, facing: -1, gesture: "surprise", gu: win(0.35, 0.95) },
          { char: "CHAR_PELAUT", x: -1.52, z: 1.0, h: 2.3, seed: 83, mode: "walk", move: [1.1, 0.4] },
        ] },
      { until: 1, env: makeEnvBarograf, bg: "#BFAE92", floorY: 0.02, sunI: 1.9,
        camFrom: [1.55, 2.95, 11.9], camTo: [-0.75, 2.45, 10.0], target: [-0.25, 3.05, -0.6], targetTo: [0.2, 3.0, -0.6],
        cast: [
          { char: "CHAR_PETUGAS", x: 0.88, z: 3.0, h: 3.0, seed: 84, facing: -1, gesture: "point", gu: win(0.1, 0.9), propL: "PROP_BUKU" },
          { char: "CHAR_POLISI", x: -0.95, z: 2.7, h: 2.8, seed: 85, gesture: "orate", gu: (u) => 0.2 + 0.6 * u },
          { char: "CHAR_WARGA", x: 1.52, z: 1.0, h: 2.3, seed: 86, facing: -1, mode: "walk", move: [-1.0, 0.4] },
        ] },
    ] },
  // S09: Artinya, gelombang tekanannya mengelilingi Bumi lebih
  // dari tiga kali. Counter putaran dinamis sampai 3,5x.
  { id: "S09", start: 1071, end: 1215, label: "MENGELILINGI BUMI",
    segs: [{ until: 1, env: makeEnvBumi, bg: "#0E1830", floorY: 0.02, sun: "#DCE8F4", sunI: 1.6,
      camFrom: [1.6, 3.05, 12.0], camTo: [-0.85, 2.4, 9.9], target: [-0.3, 3.15, -0.6], targetTo: [0.25, 3.0, -0.6],
      cast: [
        { char: "CHAR_PETUGAS", x: -0.85, z: 3.0, h: 2.95, seed: 91, gesture: "point", gu: win(0.15, 0.95), propL: "PROP_BUKU" },
        { char: "CHAR_PELAUT", x: 0.92, z: 2.8, h: 2.85, seed: 92, facing: -1, gesture: "surprise", gu: win(0.3, 0.95) },
        { char: "CHAR_WARGA", x: -1.52, z: 1.0, h: 2.3, seed: 93, mode: "walk", move: [1.05, 0.4] },
      ] }] },
  // S10: Tapi di dekat Krakatau, ceritanya bukan soal suara.
  // Pantai kosong hening, gelombang mendekat, tanpa cast.
  { id: "S10", start: 1216, end: 1326, label: "DI DEKAT KRAKATAU",
    segs: [{ until: 1, env: makeEnvHening, bg: "#9AA4A4", floorY: 0.06, sun: "#E8E2D4", sunI: 1.45,
      camFrom: [-1.75, 3.0, 11.9], camTo: [1.35, 2.45, 10.1], target: [0.35, 3.0, -0.6], targetTo: [-0.3, 2.9, -0.6],
      cast: [] }] },
  // S11: Tsunaminya menewaskan setidaknya tiga puluh enam ribu
  // empat ratus tujuh belas orang. Pantai rusak, cast berkabung
  // di pasir kering, nada hormat.
  { id: "S11", start: 1327, end: 1488, label: "36.417",
    segs: [{ until: 1, env: makeEnvPantaiRusak, bg: "#9AA4A4", floorY: 0.06, sun: "#E8E2D4", sunI: 1.45,
      camFrom: [-1.6, 2.95, 11.8], camTo: [0.85, 2.35, 9.9], target: [0.3, 3.0, -0.6], targetTo: [-0.25, 2.9, -0.6],
      cast: [
        { char: "CHAR_PELAUT", x: -0.88, z: 3.0, h: 2.95, seed: 111, gesture: "mourn", gu: win(0.2, 0.95) },
        { char: "CHAR_WARGA", x: 0.92, z: 2.8, h: 2.85, seed: 112, facing: -1, gesture: "bow", gu: win(0.3, 0.95) },
        { char: "CHAR_POLISI", x: 1.52, z: 1.0, h: 2.3, seed: 113, facing: -1, mode: "walk", move: [-0.85, 0.4], propR: "PROP_LENTERA" },
      ] }] },
  // S12 loop frame 1 dua segmen: Menurutmu, ini suara paling keras
  // dalam sejarah, atau bencana yang terlalu besar buat disebut
  // rekor? Segmen dua pelaut menunjuk bertanya ke penonton.
  { id: "S12", start: 1489, end: 1697, plate: "PROP_PELAT_4800",
    segs: [
      { until: 0.46, env: makeEnvFrame1, bg: "#2A2018", floorY: 0.02, sun: "#FFC98A", sunI: 1.7,
        camFrom: [0.85, 2.35, 9.9], camTo: [-0.35, 2.65, 10.9], target: [-0.3, 2.9, -0.4], targetTo: [0.1, 2.98, -0.4],
        cast: [
          { char: "CHAR_PELAUT", x: 0.72, z: 3.0, h: 3.3, seed: 121, facing: -1, gesture: "coverEars", gu: (u) => 0.5 * (1 - u * 0.3) },
          { char: "CHAR_PETUGAS", x: -1.35, z: 1.2, h: 2.35, seed: 122, mode: "walk", move: [0.8, 0.5], propR: "PROP_BUKU" },
          { char: "CHAR_WARGA", x: 1.5, z: 0.8, h: 2.25, seed: 123, facing: -1, gesture: "surprise", gu: win(0.2, 0.9) },
        ] },
      { until: 1, env: makeEnvFrame1, bg: "#2A2018", floorY: 0.02, sun: "#FFC98A", sunI: 1.7,
        camFrom: [-0.35, 2.65, 10.9], camTo: [-1.55, 2.95, 11.9], target: [0.1, 2.98, -0.4], targetTo: [0.35, 3.05, -0.4],
        cast: [
          { char: "CHAR_PELAUT", x: 0.72, z: 3.0, h: 3.3, seed: 124, facing: -1, gesture: "point", gu: win(0.1, 0.9) },
          { char: "CHAR_PETUGAS", x: -0.85, z: 1.7, h: 2.5, seed: 125, gesture: "scratch", gu: (u) => 0.25 + 0.55 * u, propL: "PROP_BUKU" },
          { char: "CHAR_WARGA", x: 1.5, z: 0.8, h: 2.25, seed: 126, facing: -1, mode: "walk", move: [-0.8, 0.45] },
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
  PROP_PELAT_4800: 920,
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
  const [handle] = useState(() => delayRender("Loading Krakatau part and prop PNGs"));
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

const KrakatauScene: React.FC<{ frame: number; audio: boolean }> = ({ frame, audio }) => {
  const tex = useAssets();
  const { shot, seg, segIdx, segU } = shotAt(frame);
  const local = frame - shot.start;
  return (
    <AbsoluteFill style={{ background: seg.bg }}>
      {audio ? <Audio src={staticFile("krakatau-audio/mix.flac")} /> : null}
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

export const Krakatau: React.FC = () => {
  const frame = useCurrentFrame();
  return <KrakatauScene frame={frame} audio />;
};

export const KrakatauStills: React.FC = () => {
  const frame = useCurrentFrame();
  const mid = SHOT_MIDS[Math.min(frame, SHOT_MIDS.length - 1)];
  return <KrakatauScene frame={mid} audio={false} />;
};

// Static camera motion gate: jalan pelaut, tutup telinga,
// tunjuk petugas, lentera polisi malam Rodrigues.
const MOTION_SEGS: Array<{ label: string; seg: Seg; glideCam?: boolean }> = [
  { label: "1 JALAN PELAUT", seg: {
      until: 1, env: makeEnvRodrigues, bg: "#CFE4DA", floorY: 0.06,
      camFrom: [0, 2.55, 10.6], camTo: [0, 2.55, 10.6], target: [0, 2.85, -0.3],
      cast: [
        { char: "CHAR_PELAUT", x: -0.92, z: 2.7, h: 2.95, seed: 201, mode: "walk", move: [1.84, 0.0], propR: "PROP_TEROPONG" },
        { char: "CHAR_POLISI", x: -1.45, z: 0.7, h: 2.45, seed: 202, gesture: "point", gu: win(0.2, 0.9) },
        { char: "CHAR_WARGA", x: 1.45, z: 0.7, h: 2.45, seed: 203, facing: -1, gesture: "surprise", gu: win(0.3, 0.95) },
      ] } },
  { label: "2 TUTUP TELINGA", seg: {
      until: 1, env: makeEnvFrame1, bg: "#2A2018", floorY: 0.02, sun: "#FFC98A", sunI: 1.7,
      camFrom: [0, 2.5, 10.4], camTo: [0, 2.5, 10.4], target: [0, 2.9, -0.3],
      cast: [
        { char: "CHAR_PELAUT", x: -0.6, z: 3.0, h: 3.1, seed: 211, gesture: "coverEars", gu: (u) => 0.15 + 0.7 * u },
        { char: "CHAR_PETUGAS", x: 1.15, z: 1.8, h: 2.5, seed: 212, facing: -1, gesture: "surprise", gu: win(0.3, 0.95), propR: "PROP_BUKU" },
      ] } },
  { label: "3 TUNJUK PETUGAS", seg: {
      until: 1, env: makeEnvBarometer, bg: "#C9BFA4", floorY: 0.02, sunI: 1.9,
      camFrom: [0, 2.55, 10.6], camTo: [0, 2.55, 10.6], target: [0, 2.9, -0.4],
      cast: [
        { char: "CHAR_PETUGAS", x: -0.7, z: 3.0, h: 3.0, seed: 221, gesture: "point", gu: (u) => 0.15 + 0.7 * u, propL: "PROP_BUKU" },
        { char: "CHAR_WARGA", x: 1.1, z: 2.0, h: 2.6, seed: 222, facing: -1, gesture: "orate", gu: (u) => 0.2 + 0.6 * u },
      ] } },
  { label: "4 LENTERA POLISI", seg: {
      until: 1, env: makeEnvLautKosong, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [0, 2.5, 10.5], camTo: [0, 2.5, 10.5], target: [0, 2.85, -0.4],
      cast: [
        { char: "CHAR_POLISI", x: -0.92, z: 2.9, h: 2.95, seed: 231, mode: "walk", move: [1.2, 0.25], propR: "PROP_LENTERA" },
        { char: "CHAR_PELAUT", x: 1.15, z: 2.1, h: 2.6, seed: 232, facing: -1, gesture: "point", gu: win(0.25, 0.9), propR: "PROP_TEROPONG" },
      ] } },
  { label: "5 KAMERA DIAM", seg: {
      until: 1, env: makeEnvRodrigues, bg: "#CFE4DA", floorY: 0.06,
      camFrom: [0, 2.55, 10.6], camTo: [0, 2.55, 10.6], target: [0, 2.9, -0.4],
      cast: [
        { char: "CHAR_PELAUT", x: -0.75, z: 3.0, h: 3.0, seed: 241, gesture: "point", gu: hold },
        { char: "CHAR_POLISI", x: 1.05, z: 0.8, h: 2.5, seed: 242, facing: -1, gesture: "surprise", gu: hold },
      ] } },
  { label: "6 KAMERA GLIDE", glideCam: true, seg: {
      until: 1, env: makeEnvRodrigues, bg: "#CFE4DA", floorY: 0.06,
      camFrom: [-1.7, 2.95, 11.8], camTo: [0.9, 2.35, 9.8], target: [0.3, 3.0, -0.5], targetTo: [-0.25, 2.9, -0.5],
      cast: [
        { char: "CHAR_PELAUT", x: -0.75, z: 3.0, h: 3.0, seed: 241, gesture: "point", gu: hold },
        { char: "CHAR_POLISI", x: 1.05, z: 0.8, h: 2.5, seed: 242, facing: -1, gesture: "surprise", gu: hold },
      ] } },
];


export const KrakatauMotionTest: React.FC = () => {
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
