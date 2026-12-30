// HewanMematikan.tsx - gaya normal INFOIN AJA, tes 3 paling video 5.
// Karakter 2D part-rig baru (nelayan muara caping, warga kaos
// kuning, anak piyama bando) plus hewan 2D asset kode (buaya muara,
// king cobra, nyamuk) hidup di dunia 3D code-built realism, papan
// label boleh, bukan kit Ricks, bukan gaya tanpa karakter video 4.
// 11 shot, 990 frame, VO Helio 32,4 detik, subtitle Full Ricks satu
// kata timing Whisper asli, ejaan persis narasi paket 67 kata.
// Frame 1: papan angka 3 HEWAN PALING MEMATIKAN DI INDONESIA,
// nyamuk raksasa tengah, buaya kiri, tudung king cobra kanan,
// warga kaget foreground. Kamera glide semua shot parallax, hero
// utuh sampai ujung gerakan (pelajaran rev Benda Perang).
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import {
  AbsoluteFill, Audio, continueRender, delayRender, interpolate,
  staticFile, useCurrentFrame,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  type Asset3D,
  makeEnvBedroomIntro, makeEnvBedroomMalaria, makeEnvBedroomPlate,
  makeEnvCobraHood, makeEnvCobraIntro, makeEnvCobraWide,
  makeEnvFinale, makeEnvFrame1, makeEnvRiverClose,
  makeEnvRiverIntro, makeEnvRiverWide,
} from "./assetlib3d";
import {
  CHAR_IDS, animateRig, billboardRig, buildRig,
  loadPartTextures, texturesFor,
  type CharId, type GestureKind, type Locomotion, type Rig,
} from "./rig";
import { SUBTITLE_WORDS } from "./subtitleWords";

export const HEWAN_FRAMES = 990;
export const SHOT_MIDS = [72, 174, 230, 311, 394, 486, 593, 664, 711, 815, 944];
export const MOTION_FRAMES = 360;

// Sprite tanda tanya PNG transparan di
// public/main-assets, digambar kode Pillow. Aspect lebar per
// tinggi dari ukuran file asli.
const SPRITE_ASPECT: Record<string, number> = {
  PROP_QUESTION: 460 / 620,
  ANIMAL_BUAYA: 1800 / 1000,
  ANIMAL_BUAYA_B: 1800 / 1000,
  ANIMAL_ULAR: 1000 / 1600,
  ANIMAL_ULAR_B: 1000 / 1600,
  ANIMAL_NYAMUK: 1600 / 1100,
  ANIMAL_NYAMUK_B: 1600 / 1100,
};
type TexMap = Map<string, THREE.Texture>;
let spritePromise: Promise<TexMap> | null = null;
const loadSpriteTextures = (): Promise<TexMap> => {
  if (!spritePromise) {
    const loader = new THREE.TextureLoader();
    spritePromise = Promise.all(
      Object.keys(SPRITE_ASPECT).map((id) =>
        loader.loadAsync(staticFile(`main-assets/${id}.png`)).then((tex) => {
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = 8;
          return [id, tex] as [string, THREE.Texture];
        }),
      ),
    ).then((entries) => new Map(entries));
  }
  return spritePromise;
};

type Cast = {
  char: CharId; x: number; z: number; y?: number; h: number; seed: number;
  mode?: Locomotion; gesture?: GestureKind;
  gu?: (u: number) => number; gw?: number; facing?: 1 | -1; amp?: number;
  lookAt?: number; lookFrom?: number; move?: [number, number];
};
type Sprite = {
  id: string; x: number; z: number; y?: number; h: number; seed: number;
  move?: [number, number, number];
  bob?: number;
  freq?: number;
  rock?: number;
  flip?: boolean;
  appear?: [number, number];
  altId?: string;
  altEvery?: number;
};
// Sprite hewan 2D rev5: varian B buat animasi frame-swap (rahang
// buaya, lidah cobra, sayap nyamuk).
const buaya = (x: number, y: number, z: number, h: number, seed: number): Sprite => ({
  id: "ANIMAL_BUAYA", altId: "ANIMAL_BUAYA_B", altEvery: 14,
  x, y, z, h, seed, bob: 0.018, freq: 1.7, rock: 0.012,
  move: [0.16, 0, 0.1],
});
const ular = (x: number, y: number, z: number, h: number, seed: number): Sprite => ({
  id: "ANIMAL_ULAR", altId: "ANIMAL_ULAR_B", altEvery: 11,
  x, y, z, h, seed, bob: 0.012, freq: 1.5, rock: 0.035,
});
const nyamuk = (x: number, y: number, z: number, h: number, seed: number,
  move: [number, number, number] = [0.42, 0.14, 0.12]): Sprite => ({
  id: "ANIMAL_NYAMUK", altId: "ANIMAL_NYAMUK_B", altEvery: 3,
  x, y, z, h, seed, bob: 0.075, freq: 5.2, rock: 0.045, move,
});
type Seg = {
  until: number; env: () => Asset3D; cast: Cast[]; sprites: Sprite[];
  floorY?: number;
  camFrom: [number, number, number]; camTo: [number, number, number];
  target: [number, number, number]; targetTo?: [number, number, number];
  bg: string; sun?: string; sunI?: number;
};
type Shot = { id: string; start: number; end: number; segs: Seg[] };
const hold = (u: number) => 0.5 * Math.min(1, u * 3);
const win = (a: number, b: number) => (u: number) =>
  Math.min(1, Math.max(0, (u - a) / (b - a)));

// Batas shot dari batas kalimat Whisper: hook 0-4,38, nomor tiga
// buaya 4,92-6,44, reptil terbesar 6,84-8,14, jantan menunggu
// 8,62-11,70, nomor dua cobra 12,22-13,56, rekor 14,14-17,92,
// menegakkan tudung 18,30-20,86, nomor satu nyamuk 21,26-22,60,
// malaria 23,04-24,08, WHO 610 ribu dunia 24,40-29,44, tanya
// 29,93-32,06, ekor sampai 33,0.
const SHOTS: Shot[] = [
  // S01 frame 1: Tiga hewan paling mematikan di Indonesia, nomor
  // satunya bukan yang paling besar. Nyamuk raksasa tengah, buaya
  // kiri, king cobra kanan, warga kaget foreground kanan.
  { id: "S01", start: 0, end: 145,
    segs: [{ until: 1, env: makeEnvFrame1, bg: "#BCD8D2", floorY: 0.02, sun: "#FFF1D8", sunI: 2.0,
      camFrom: [-1.25, 2.95, 12.6], camTo: [0.55, 2.5, 11.1], target: [0.05, 3.15, -0.5], targetTo: [-0.1, 3.05, -0.5],
      cast: [
        { char: "CHAR_WARGA", x: 1.05, z: 3.3, h: 2.85, seed: 11, facing: -1, gesture: "surprise", gu: hold, lookAt: -1 },
      ],
      sprites: [buaya(-0.78, 0.04, 2.15, 1.18, 12), ular(0.92, 0.0, 1.05, 2.65, 13), nyamuk(-0.42, 2.62, 2.95, 1.5, 14)] }] },
  // S02: Nomor tiga, buaya muara. Muara fajar, nelayan di perahu
  // kayu foreground parallax, buaya muncul di air.
  { id: "S02", start: 146, end: 203,
    segs: [{ until: 1, env: makeEnvRiverIntro, bg: "#D99A6A", floorY: 0.02, sun: "#FFD9A0", sunI: 1.95,
      camFrom: [1.35, 2.4, 12.4], camTo: [-0.65, 2.05, 10.9], target: [0.05, 2.48, -0.3], targetTo: [0.25, 2.4, -0.3],
      cast: [
        { char: "CHAR_NELAYAN", x: -1.42, z: 3.25, y: 0.62, h: 2.45, seed: 21, gesture: "point", gu: win(0.1, 0.95), lookAt: 1 },
      ],
      sprites: [buaya(0.12, 0.08, 2.35, 1.38, 22)] }] },
  // S03: Reptil hidup terbesar. Buaya utuh setengah terendam,
  // papan BUAYA MUARA LEWAT 6 METER, nelayan perahu kanan depan.
  { id: "S03", start: 204, end: 257,
    segs: [{ until: 1, env: makeEnvRiverWide, bg: "#D99A6A", floorY: 0.02, sun: "#FFD9A0", sunI: 1.95,
      camFrom: [-1.4, 2.55, 12.7], camTo: [0.65, 2.18, 11.2], target: [-0.05, 2.55, -0.3], targetTo: [-0.25, 2.46, -0.3],
      cast: [
        { char: "CHAR_NELAYAN", x: 1.48, z: 3.3, y: 0.62, h: 2.45, seed: 31, facing: -1, gesture: "surprise", gu: win(0.1, 0.95), lookAt: -1 },
      ],
      sprites: [buaya(-0.28, 0.08, 2.45, 1.52, 32)] }] },
  // S04: jantannya bisa lewat enam meter, menunggu di tepi sungai.
  // Kepala buaya besar dekat kamera rendah sejajar air, ekor
  // menyapu, nelayan mundur di perahu.
  { id: "S04", start: 258, end: 365,
    segs: [{ until: 1, env: makeEnvRiverClose, bg: "#D99A6A", floorY: 0.02, sun: "#FFD9A0", sunI: 1.95,
      camFrom: [1.3, 2.15, 12.2], camTo: [-0.6, 1.88, 10.8], target: [-0.15, 2.22, -0.2], targetTo: [0.05, 2.15, -0.2],
      cast: [
        { char: "CHAR_NELAYAN", x: 1.5, z: 3.35, y: 0.62, h: 2.4, seed: 41, facing: -1, gesture: "surprise", gu: win(0.15, 0.98), lookAt: -1 },
      ],
      sprites: [buaya(-0.38, 0.06, 2.6, 1.72, 42), nyamuk(1.15, 3.55, 1.3, 0.5, 43)] }] },
  // S05: Nomor dua, king cobra. Lantai hutan lembap, cobra
  // menegak, warga mundur selangkah ke kanan.
  { id: "S05", start: 366, end: 423,
    segs: [{ until: 1, env: makeEnvCobraIntro, bg: "#BCD8D2", floorY: 0.02, sunI: 2.0,
      camFrom: [-1.5, 2.9, 12.4], camTo: [0.75, 2.5, 11.0], target: [0.15, 3.0, -0.5], targetTo: [-0.15, 2.9, -0.5],
      cast: [
        { char: "CHAR_WARGA", x: 0.72, z: 3.05, h: 2.85, seed: 51, facing: -1, mode: "walk", move: [0.55, 0.3], lookAt: -1 },
      ],
      sprites: [ular(-0.68, 0.0, 0.7, 3.05, 52)] }] },
  // S06: Ular berbisa terpanjang, rekornya 5,85 meter. Papan
  // KING COBRA REKOR 5,85 METER, warga menunjuk dari kanan.
  { id: "S06", start: 424, end: 548,
    segs: [{ until: 1, env: makeEnvCobraWide, bg: "#BCD8D2", floorY: 0.02, sunI: 2.0,
      camFrom: [1.55, 2.95, 12.6], camTo: [-0.85, 2.5, 11.1], target: [-0.2, 3.05, -0.5], targetTo: [0.15, 2.95, -0.5],
      cast: [
        { char: "CHAR_WARGA", x: 1.08, z: 3.1, h: 2.85, seed: 61, facing: -1, gesture: "point", gu: win(0.1, 0.98), lookAt: -1 },
      ],
      sprites: [ular(-0.58, 0.0, 0.85, 3.15, 62)] }] },
  // S07: bisa menegakkan badan dan melebarkan tudungnya. Cobra
  // dekat bergoyang tudung melebar, daun foreground menyapu,
  // warga kaget tepi kanan, kamera orbit glide.
  { id: "S07", start: 549, end: 637,
    segs: [{ until: 1, env: makeEnvCobraHood, bg: "#BCD8D2", floorY: 0.02, sunI: 2.0,
      camFrom: [-1.6, 2.75, 12.3], camTo: [0.85, 2.4, 10.9], target: [0.1, 2.9, -0.3], targetTo: [-0.2, 2.8, -0.3],
      cast: [
        { char: "CHAR_WARGA", x: 1.12, z: 3.15, h: 2.8, seed: 71, facing: -1, gesture: "surprise", gu: win(0.1, 0.95), lookAt: -1 },
      ],
      sprites: [ular(-0.62, 0.0, 1.15, 3.55, 72)] }] },
  // S08: Nomor satu, nyamuk. Kamar tidur malam ruangan asli,
  // anak di ranjang kelambu, nyamuk melintasi cahaya lampu.
  { id: "S08", start: 638, end: 690,
    segs: [{ until: 1, env: makeEnvBedroomIntro, bg: "#2E3A56", floorY: 0.02, sun: "#FFE2B0", sunI: 1.55,
      camFrom: [1.45, 2.9, 12.3], camTo: [-0.75, 2.5, 10.9], target: [-0.2, 2.95, -0.5], targetTo: [0.15, 2.85, -0.5],
      cast: [
        { char: "CHAR_ANAK_RUMAH", x: -0.75, z: 0.55, y: 0.98, h: 2.15, seed: 81, mode: "sit", gesture: "surprise", gu: win(0.15, 0.95), lookAt: 1 },
      ],
      sprites: [nyamuk(0.28, 2.78, 1.8, 1.62, 82)] }] },
  // S09: Lewat malaria saja. Nyamuk lebih dekat kelambu, kipas
  // berputar, anak menunjuk nyamuk.
  { id: "S09", start: 691, end: 731,
    segs: [{ until: 1, env: makeEnvBedroomMalaria, bg: "#2E3A56", floorY: 0.02, sun: "#FFE2B0", sunI: 1.55,
      camFrom: [-1.45, 2.85, 12.2], camTo: [0.7, 2.5, 10.9], target: [0.15, 2.95, -0.5], targetTo: [-0.15, 2.85, -0.5],
      cast: [
        { char: "CHAR_ANAK_RUMAH", x: -0.75, z: 0.55, y: 0.98, h: 2.15, seed: 91, mode: "sit", gesture: "point", gu: win(0.1, 0.95), lookAt: 1 },
      ],
      sprites: [nyamuk(0.02, 2.88, 1.9, 1.72, 92), nyamuk(-1.25, 3.85, 0.7, 0.72, 93, [-0.3, -0.12, 0.1])] }] },
  // S10: WHO mencatat sekitar 610 ribu kematian dunia pada 2024.
  // Plate dinding 610 RIBU KEMATIAN DUNIA 2024 WHO, wajib dunia.
  { id: "S10", start: 732, end: 898,
    segs: [{ until: 1, env: makeEnvBedroomPlate, bg: "#2E3A56", floorY: 0.02, sun: "#FFE2B0", sunI: 1.55,
      camFrom: [1.5, 3.0, 12.7], camTo: [-0.8, 2.55, 11.2], target: [-0.15, 3.1, -0.5], targetTo: [0.2, 3.0, -0.5],
      cast: [
        { char: "CHAR_ANAK_RUMAH", x: -0.75, z: 0.55, y: 0.98, h: 2.15, seed: 101, mode: "sit", gesture: "surprise", gu: win(0.2, 0.98), lookAt: 1 },
      ],
      sprites: [nyamuk(0.68, 2.68, 2.0, 1.78, 102)] }] },
  // S11: Yang mana paling kamu takuti di dekat rumah? Tiga hewan
  // sejajar, warga tengah, nyamuk paling depan paling besar di
  // atasnya, tanda tanya, kamera glide mundur membuka ketiganya.
  { id: "S11", start: 899, end: 989,
    segs: [{ until: 1, env: makeEnvFinale, bg: "#BCD8D2", floorY: 0.02, sun: "#FFF1D8", sunI: 2.0,
      camFrom: [0.85, 2.95, 13.6], camTo: [-0.45, 2.6, 12.9], target: [-0.05, 3.0, -0.4], targetTo: [0.05, 2.92, -0.4],
      cast: [
        { char: "CHAR_WARGA", x: 0.08, z: 3.35, h: 2.42, seed: 111, gesture: "orate", gu: win(0.15, 0.98) },
      ],
      sprites: [
        buaya(-0.88, 0.04, 2.3, 1.02, 112), ular(1.02, 0.0, 1.0, 2.55, 113),
        nyamuk(-0.48, 3.18, 2.95, 1.46, 114),
        { id: "PROP_QUESTION", x: 1.28, y: 3.35, z: 2.2, h: 1.3, seed: 112, bob: 0.055, freq: 2.6, rock: 0.04, appear: [0.05, 0.3] },
      ] }] },
];

// ------------------------------------------------------------------ scene
type BuiltSprite = { root: THREE.Group; plane: THREE.Mesh; sprite: Sprite; altTex?: THREE.Texture };
type Built = {
  key: string; env: Asset3D;
  rigs: Array<{ rig: Rig; cast: Cast }>;
  sprites: BuiltSprite[];
};
const buildSprite = (sprite: Sprite, tex: THREE.Texture, altTex?: THREE.Texture): BuiltSprite => {
  const root = new THREE.Group();
  const w = sprite.h * (SPRITE_ASPECT[sprite.id] ?? 1);
  const geo = new THREE.PlaneGeometry(w, sprite.h);
  geo.translate(0, sprite.h / 2, 0);
  const plane = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    map: tex, alphaTest: 0.1, side: THREE.DoubleSide, roughness: 0.92,
    emissive: "#FFFFFF", emissiveMap: tex, emissiveIntensity: 0.16,
  }));
  plane.castShadow = true;
  plane.customDepthMaterial = new THREE.MeshDepthMaterial({
    depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: 0.1,
  });
  root.add(plane);
  if ((sprite.y ?? 0) > 0.5) return { root, plane, sprite, altTex };
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(w * 0.42, 28),
    new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.3, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.008;
  shadow.scale.set(1, 0.55, 1);
  root.add(shadow);
  return { root, plane, sprite, altTex };
};
const buildSeg = (key: string, seg: Seg, partTex: TexMap, spriteTex: TexMap): Built => {
  const env = seg.env();
  const rigs = seg.cast.map((cast) => {
    const rig = buildRig(cast.char, texturesFor(partTex, cast.char), cast.h, cast.seed);
    return { rig, cast };
  });
  const sprites = seg.sprites
    .filter((sprite) => spriteTex.get(sprite.id))
    .map((sprite) => buildSprite(sprite, spriteTex.get(sprite.id)!, sprite.altId ? spriteTex.get(sprite.altId) : undefined));
  return { key, env, rigs, sprites };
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
const smooth = (u: number) => u * u * (3 - 2 * u);

const Stage: React.FC<{
  seg: Seg; segKey: string; u: number; frame: number;
  partTex: TexMap; spriteTex: TexMap; staticCam?: boolean;
}> = ({ seg, segKey, u, frame, partTex, spriteTex, staticCam }) => {
  const built = useMemo(
    () => buildSeg(segKey, seg, partTex, spriteTex),
    // seg identity is fixed per segKey in the locked storyboard
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [segKey, partTex, spriteTex],
  );
  const t = frame / 30;
  built.env.update(t, u);
  const camPos = staticCam
    ? new THREE.Vector3(...seg.camFrom)
    : glide(seg.camFrom, seg.camTo, u);
  const camTarget = staticCam || !seg.targetTo
    ? seg.target
    : (glide(seg.target, seg.targetTo, u).toArray() as [number, number, number]);
  for (const { rig, cast } of built.rigs) {
    const dx = (cast.move?.[0] ?? 0) * u;
    const dz = (cast.move?.[1] ?? 0) * u;
    const zz = cast.z + dz;
    const maxX = zz >= 2.7 ? 1.34 : zz >= 1.8 ? 1.18 : 1.3;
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
  for (const { root, plane, sprite, altTex } of built.sprites) {
    if (altTex) {
      const mat = plane.material as THREE.MeshStandardMaterial;
      const useAlt = Math.floor(frame / (sprite.altEvery ?? 6)) % 2 === 1;
      const want = useAlt ? altTex : spriteTex.get(sprite.id)!;
      if (mat.map !== want) { mat.map = want; mat.emissiveMap = want; mat.needsUpdate = true; }
    }
    const k = smooth(Math.min(1, Math.max(0, u)));
    const bob = Math.abs(Math.sin(t * (sprite.freq ?? 2.6) + sprite.seed)) * (sprite.bob ?? 0.03);
    root.position.set(
      sprite.x + (sprite.move?.[0] ?? 0) * k,
      (seg.floorY ?? 0) + (sprite.y ?? 0) + (sprite.move?.[1] ?? 0) * k + bob,
      sprite.z + (sprite.move?.[2] ?? 0) * k,
    );
    plane.rotation.y = Math.atan2(camPos.x - root.position.x, camPos.z - root.position.z);
    plane.rotation.z = Math.sin(t * (sprite.freq ?? 2.6) * 0.5 + sprite.seed * 1.7) * (sprite.rock ?? 0.03);
    let pop = 1;
    if (sprite.appear) {
      const [a, b] = sprite.appear;
      pop = u < a ? 0 : interpolate(u, [a, (a + b) / 2, b], [0.2, 1.12, 1], {
        extrapolateLeft: "clamp", extrapolateRight: "clamp",
      });
    }
    root.visible = pop > 0;
    const breath = 1 + Math.sin(t * 2.2 + sprite.seed) * 0.014;
    plane.scale.set((sprite.flip ? -1 : 1) * pop, pop * breath, 1);
  }
  const sunI = seg.sunI ?? 2.0;
  return (
    <>
      <primitive object={built.env.g} />
      {built.sprites.map(({ root }, i) => <primitive key={`s${i}`} object={root} />)}
      {built.rigs.map(({ rig }, i) => <primitive key={`r${i}`} object={rig.root} />)}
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

// ------------------------------------------------------------------ comps
const useAssets = () => {
  const [tex, setTex] = useState<{ part: TexMap; sprite: TexMap } | null>(null);
  const [handle] = useState(() => delayRender("Loading Hewan Mematikan part and sprite PNGs"));
  useEffect(() => {
    Promise.all([
      loadPartTextures(CHAR_IDS), loadSpriteTextures(),
      document.fonts.load('800 96px "Poppins"'),
    ]).then(([part, sprite]) => {
      setTex({ part, sprite });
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

const HewanMematikanScene: React.FC<{ frame: number; audio: boolean }> = ({ frame, audio }) => {
  const tex = useAssets();
  const { shot, seg, segIdx, segU } = shotAt(frame);
  return (
    <AbsoluteFill style={{ background: seg.bg }}>
      {audio ? <Audio src={staticFile("hewan-mematikan-audio/mix.flac")} /> : null}
      {tex ? (
        <ThreeCanvas width={1080} height={1920} shadows
          gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
          camera={{ fov: 42, near: 0.1, far: 160 }}>
          <Stage seg={seg} segKey={`${shot.id}-${segIdx}`} u={segU} frame={frame}
            partTex={tex.part} spriteTex={tex.sprite} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        <Subtitle frame={frame} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const HewanMematikan: React.FC = () => {
  const frame = useCurrentFrame();
  return <HewanMematikanScene frame={frame} audio />;
};

export const HewanMematikanStills: React.FC = () => {
  const frame = useCurrentFrame();
  const mid = SHOT_MIDS[Math.min(frame, SHOT_MIDS.length - 1)];
  return <HewanMematikanScene frame={mid} audio={false} />;
};

// Static camera motion gate: ekor dan rahang buaya, tudung cobra
// bergoyang, nyamuk terbang sayap mengepak, kipas dan kelambu
// kamar, kamera diam lawan glide pembanding parallax.
const MOTION_SEGS: Array<{ label: string; seg: Seg; glideCam?: boolean }> = [
  { label: "1 BUAYA EKOR", seg: {
      until: 1, env: makeEnvRiverWide, bg: "#D99A6A", floorY: 0.02, sun: "#FFD9A0", sunI: 1.95,
      camFrom: [0, 2.6, 11.4], camTo: [0, 2.6, 11.4], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_NELAYAN", x: 1.05, z: 3.05, y: 0.62, h: 2.55, seed: 201, facing: -1, gesture: "surprise", gu: win(0.1, 0.95) },
      ],
      sprites: [buaya(-0.28, 0.08, 2.45, 1.52, 202)] } },
  { label: "2 TUDUNG COBRA", seg: {
      until: 1, env: makeEnvCobraHood, bg: "#BCD8D2", floorY: 0.02, sunI: 2.0,
      camFrom: [0, 2.6, 11.4], camTo: [0, 2.6, 11.4], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_WARGA", x: 1.12, z: 3.15, h: 2.8, seed: 211, facing: -1, gesture: "surprise", gu: win(0.1, 0.95) },
      ],
      sprites: [ular(-0.62, 0.0, 1.15, 3.55, 212)] } },
  { label: "3 NYAMUK TERBANG", seg: {
      until: 1, env: makeEnvBedroomPlate, bg: "#2E3A56", floorY: 0.02, sun: "#FFE2B0", sunI: 1.55,
      camFrom: [0, 2.6, 11.4], camTo: [0, 2.6, 11.4], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_ANAK_RUMAH", x: -0.75, z: 0.55, y: 0.98, h: 2.15, seed: 221, mode: "sit", gesture: "point", gu: win(0.1, 0.95) },
      ],
      sprites: [nyamuk(0.68, 2.68, 2.0, 1.78, 222)] } },
  { label: "4 PERAHU NELAYAN", seg: {
      until: 1, env: makeEnvRiverIntro, bg: "#D99A6A", floorY: 0.02, sun: "#FFD9A0", sunI: 1.95,
      camFrom: [0, 2.6, 11.4], camTo: [0, 2.6, 11.4], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_NELAYAN", x: -0.95, z: 2.95, y: 0.62, h: 2.55, seed: 231, gesture: "point", gu: win(0.1, 0.95) },
      ],
      sprites: [buaya(0.12, 0.08, 2.35, 1.38, 232)] } },
  { label: "5 KAMERA DIAM", seg: {
      until: 1, env: makeEnvFrame1, bg: "#BCD8D2", floorY: 0.02, sun: "#FFF1D8", sunI: 2.0,
      camFrom: [0, 2.6, 11.4], camTo: [0, 2.6, 11.4], target: [0, 3.1, -0.4],
      cast: [
        { char: "CHAR_WARGA", x: 1.05, z: 3.3, h: 2.85, seed: 241, facing: -1, gesture: "surprise", gu: hold },
      ],
      sprites: [buaya(-0.78, 0.04, 2.15, 1.18, 242), ular(0.92, 0.0, 1.05, 2.65, 243), nyamuk(-0.42, 2.62, 2.95, 1.5, 244)] } },
  { label: "6 KAMERA GLIDE", glideCam: true, seg: {
      until: 1, env: makeEnvFrame1, bg: "#BCD8D2", floorY: 0.02, sun: "#FFF1D8", sunI: 2.0,
      camFrom: [-1.25, 2.95, 12.6], camTo: [0.55, 2.5, 11.1], target: [0.05, 3.15, -0.5], targetTo: [-0.1, 3.05, -0.5],
      cast: [
        { char: "CHAR_WARGA", x: 1.05, z: 3.3, h: 2.85, seed: 241, facing: -1, gesture: "surprise", gu: hold },
      ],
      sprites: [buaya(-0.78, 0.04, 2.15, 1.18, 242), ular(0.92, 0.0, 1.05, 2.65, 243), nyamuk(-0.42, 2.62, 2.95, 1.5, 244)] } },
];

export const HewanMematikanMotionTest: React.FC = () => {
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
            partTex={tex.part} spriteTex={tex.sprite} staticCam={!glideCam} />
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
