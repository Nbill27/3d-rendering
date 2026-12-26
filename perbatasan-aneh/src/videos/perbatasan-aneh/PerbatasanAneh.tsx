// PerbatasanAneh.tsx - gaya lama INFOIN AJA, tes 3 paling video 3.
// Kartun 2D part-rig baru (warga Baarle, warga Nahwa kandura dan
// ghutra, penjelajah gurun) plus sprite bendera code-drawn hidup
// di dunia 3D code-built realism, bukan kit Ricks. 9 shot, 990
// frame, VO Helio 32,3 detik, subtitle Full Ricks satu kata timing
// Whisper asli, ejaan persis narasi paket 73 kata. Frame 1: papan
// angka 3 raksasa PERBATASAN PALING ANEH, rumah Baarle dibelah
// garis putih, bendera Belanda dan Belgia di pintu depan. Kamera
// glide semua shot dengan parallax, papan bertiang teks besar,
// kaki cast di lantai, bendera bertiang di tanah, tidak melayang.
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
  makeEnvBaarleInterior, makeEnvBaarleLine, makeEnvBaarleStreet,
  makeEnvBirTawilSigns, makeEnvBirTawilWide, makeEnvFinale,
  makeEnvFrame1, makeEnvNahwaVillage, makeEnvNestedMap,
} from "./assetlib3d";
import {
  CHAR_IDS, animateRig, billboardRig, buildRig,
  loadPartTextures, texturesFor,
  type CharId, type GestureKind, type Locomotion, type Rig,
} from "./rig";
import { SUBTITLE_WORDS } from "./subtitleWords";

export const PERBATASAN_FRAMES = 990;
export const SHOT_MIDS = [35, 158, 294, 371, 486, 613, 724, 858, 954];
export const MOTION_FRAMES = 360;

// Sprite bendera bertiang dan tanda tanya PNG transparan di
// public/main-assets, digambar kode Pillow. Aspect lebar per
// tinggi dari ukuran file asli.
const SPRITE_ASPECT: Record<string, number> = {
  PROP_FLAG_NL: 520 / 640,
  PROP_FLAG_BE: 520 / 640,
  PROP_FLAG_UAE: 520 / 640,
  PROP_FLAG_OMAN: 520 / 640,
  PROP_FLAG_EG: 520 / 640,
  PROP_FLAG_SD: 520 / 640,
  PROP_QUESTION: 460 / 620,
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
};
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

// Batas shot dari batas kalimat Whisper: hook 0-2.18, Nahwa
// 2.58-7.98, Madha bersarang 8.42-11.18, Baarle 11.72-13.06,
// 22 potong 13.54-18.84, pintu depan 19.34-21.42, Bir Tawil
// 22.04-26.62, Mesir Sudan 26.62-30.32, tanya 30.80-32.12,
// ekor sampai 33.0.
const SHOTS: Shot[] = [
  // S01 frame 1: Tiga perbatasan paling aneh di dunia. Rumah
  // Baarle dibelah garis putih, bendera Belanda dan Belgia di
  // dua sisi pintu, warga Baarle kaget foreground kanan.
  { id: "S01", start: 0, end: 71,
    segs: [{ until: 1, env: makeEnvFrame1, bg: "#BCD8D2", floorY: 0.02, sun: "#FFF1D8", sunI: 2.0,
      camFrom: [-1.35, 2.9, 12.3], camTo: [0.6, 2.45, 10.7], target: [0.1, 3.05, -0.5], targetTo: [-0.15, 2.95, -0.5],
      cast: [
        { char: "CHAR_BAARLE", x: 1.05, z: 3.25, h: 2.9, seed: 11, facing: -1, gesture: "surprise", gu: hold, lookAt: -1 },
      ],
      sprites: [
        { id: "PROP_FLAG_NL", x: -1.28, z: 0.75, h: 2.35, seed: 12, bob: 0.012, freq: 2.2, rock: 0.018 },
        { id: "PROP_FLAG_BE", x: 0.58, z: 0.75, h: 2.35, seed: 13, bob: 0.012, freq: 2.5, rock: 0.018 },
      ] }] },
  // S02: Nomor tiga, Nahwa. Desa Uni Emirat Arab di dalam Madha
  // milik Oman. Desa Hajar, warga Nahwa menyapa, bendera Uni
  // Emirat Arab dan Oman, kambing, falaj mengalir.
  { id: "S02", start: 72, end: 245,
    segs: [{ until: 1, env: makeEnvNahwaVillage, bg: "#D99A6A", floorY: 0.02, sun: "#FFD9A0", sunI: 1.95,
      camFrom: [1.65, 2.95, 12.2], camTo: [-0.9, 2.4, 10.4], target: [-0.3, 3.05, -0.5], targetTo: [0.25, 2.95, -0.5],
      cast: [
        { char: "CHAR_NAHWA", x: 0.82, z: 3.0, h: 2.92, seed: 21, facing: -1, gesture: "greet", gu: win(0.08, 0.95), lookAt: -1 },
        { char: "CHAR_NAHWA", x: -1.45, z: 1.05, h: 2.25, seed: 22, mode: "walk", move: [0.85, 0.35] },
      ],
      sprites: [
        { id: "PROP_FLAG_UAE", x: -1.12, z: 1.55, h: 2.5, seed: 23, bob: 0.012, freq: 2.3, rock: 0.018 },
        { id: "PROP_FLAG_OMAN", x: 1.42, z: 0.65, h: 2.0, seed: 24, bob: 0.012, freq: 2.6, rock: 0.018 },
      ] }] },
  // S03: Tapi Madha sendiri dikelilingi Uni Emirat Arab. Relief
  // peta tiga lapis bersarang berlabel, warga Nahwa menunjuk.
  { id: "S03", start: 246, end: 343,
    segs: [{ until: 1, env: makeEnvNestedMap, bg: "#BCD8D2", floorY: 0.02, sunI: 2.0,
      camFrom: [-1.6, 3.15, 12.1], camTo: [0.85, 2.6, 10.5], target: [0.25, 2.95, -0.5], targetTo: [-0.2, 2.9, -0.5],
      cast: [
        { char: "CHAR_NAHWA", x: 1.02, z: 3.2, h: 2.88, seed: 31, facing: -1, gesture: "point", gu: win(0.1, 0.98), lookAt: -1 },
      ],
      sprites: [
        { id: "PROP_FLAG_UAE", x: -1.32, z: 2.6, h: 2.2, seed: 32, bob: 0.012, freq: 2.4, rock: 0.018 },
      ] }] },
  // S04: Nomor dua, Baarle. Jalan rumah bata, garis batas zigzag
  // di trotoar, warga Baarle menyapa, bendera Belgia dan Belanda.
  { id: "S04", start: 344, end: 398,
    segs: [{ until: 1, env: makeEnvBaarleStreet, bg: "#BCD8D2", floorY: 0.02, sunI: 2.0,
      camFrom: [1.6, 2.95, 12.1], camTo: [-0.85, 2.4, 10.5], target: [-0.3, 3.05, -0.5], targetTo: [0.2, 2.95, -0.5],
      cast: [
        { char: "CHAR_BAARLE", x: -0.88, z: 3.0, h: 2.92, seed: 41, gesture: "greet", gu: win(0.1, 0.95), lookAt: 1 },
        { char: "CHAR_BAARLE", x: 1.35, z: 1.0, h: 2.25, seed: 42, mode: "walk", move: [-0.8, 0.35] },
      ],
      sprites: [
        { id: "PROP_FLAG_BE", x: 0.72, z: 1.15, h: 2.5, seed: 43, bob: 0.012, freq: 2.3, rock: 0.018 },
        { id: "PROP_FLAG_NL", x: 1.5, z: 0.35, h: 1.95, seed: 44, bob: 0.012, freq: 2.6, rock: 0.018 },
      ] }] },
  // S05: Dua puluh dua potong Belgia di dalam Belanda, batasnya
  // membelah rumah warga. Warga berjalan menyeberangi garis
  // putih dari trotoar masuk ke pintu rumah.
  { id: "S05", start: 399, end: 574,
    segs: [{ until: 1, env: makeEnvBaarleLine, bg: "#BCD8D2", floorY: 0.02, sunI: 2.0,
      camFrom: [-1.55, 2.9, 12.2], camTo: [0.9, 2.45, 10.4], target: [0.3, 3.0, -0.5], targetTo: [-0.2, 2.92, -0.5],
      cast: [
        { char: "CHAR_BAARLE", x: -0.95, z: 3.0, h: 2.92, seed: 51, mode: "walk", move: [1.85, 0.15] },
      ],
      sprites: [
        { id: "PROP_FLAG_NL", x: -1.32, z: 0.85, h: 2.25, seed: 52, bob: 0.012, freq: 2.4, rock: 0.018 },
        { id: "PROP_FLAG_BE", x: 1.32, z: 0.85, h: 2.25, seed: 53, bob: 0.012, freq: 2.7, rock: 0.018 },
      ] }] },
  // S06: Negara rumah ditentukan pintu depannya. Interior
  // terbelah garis, warga berjalan dari ruang tamu ke dapur
  // menyeberangi garis, pintu depan dua warna di belakang.
  { id: "S06", start: 575, end: 651,
    segs: [{ until: 1, env: makeEnvBaarleInterior, bg: "#D9BE96", floorY: 0.02, sun: "#FFE2B0", sunI: 1.9,
      camFrom: [1.5, 2.95, 12.0], camTo: [-0.8, 2.45, 10.3], target: [-0.25, 3.0, -0.5], targetTo: [0.2, 2.92, -0.5],
      cast: [
        { char: "CHAR_BAARLE", x: -0.9, z: 3.0, h: 2.92, seed: 61, mode: "walk", move: [1.75, 0.1] },
      ],
      sprites: [] }] },
  // S07: Nomor satu, Bir Tawil. Luasnya dua ribu enam puluh
  // kilometer persegi. Gurun kosong luas, penjelajah berjalan,
  // semak guling, pusaran debu, nasar melingkar.
  { id: "S07", start: 652, end: 798,
    segs: [{ until: 1, env: makeEnvBirTawilWide, bg: "#D8DCC2", floorY: 0.02, sun: "#FFF1D8", sunI: 2.05,
      camFrom: [-1.65, 2.9, 12.2], camTo: [0.95, 2.45, 10.4], target: [0.3, 3.0, -0.5], targetTo: [-0.2, 2.92, -0.5],
      cast: [
        { char: "CHAR_PENJELAJAH", x: 0.85, z: 3.05, h: 2.92, seed: 71, facing: -1, mode: "walk", move: [-1.35, 0.2] },
      ],
      sprites: [] }] },
  // S08: tapi Mesir dan Sudan sama-sama tidak mengakuinya. Dua
  // papan arah menunjuk menjauh, penjelajah mengangkat bahu
  // kaget di tengah.
  { id: "S08", start: 799, end: 918,
    segs: [{ until: 1, env: makeEnvBirTawilSigns, bg: "#D8DCC2", floorY: 0.02, sun: "#FFF1D8", sunI: 2.05,
      camFrom: [1.6, 2.95, 12.1], camTo: [-0.85, 2.45, 10.3], target: [-0.3, 3.05, -0.5], targetTo: [0.2, 2.95, -0.5],
      cast: [
        { char: "CHAR_PENJELAJAH", x: 0.0, z: 3.2, h: 2.95, seed: 81, gesture: "surprise", gu: win(0.12, 0.95) },
      ],
      sprites: [
        { id: "PROP_FLAG_EG", x: -1.38, z: 1.7, h: 2.15, seed: 82, bob: 0.012, freq: 2.4, rock: 0.018 },
        { id: "PROP_FLAG_SD", x: 1.38, z: 1.7, h: 2.15, seed: 83, bob: 0.012, freq: 2.7, rock: 0.018 },
      ] }] },
  // S09: Kamu mau tinggal di yang mana? Tiga lokasi sejajar,
  // rumah Baarle di tengah, tanda tanya besar, tiga cast depan.
  { id: "S09", start: 919, end: 989,
    segs: [{ until: 1, env: makeEnvFinale, bg: "#BCD8D2", floorY: 0.02, sun: "#FFF1D8", sunI: 2.0,
      camFrom: [0.85, 2.85, 13.2], camTo: [-0.42, 2.52, 12.4], target: [-0.08, 2.85, -0.4], targetTo: [0.06, 2.8, -0.4],
      cast: [
        { char: "CHAR_NAHWA", x: -1.06, z: 3.85, h: 2.38, seed: 91, gesture: "greet", gu: win(0.1, 0.95) },
        { char: "CHAR_BAARLE", x: 0.0, z: 3.95, h: 2.48, seed: 92, gesture: "orate", gu: win(0.2, 0.98) },
        { char: "CHAR_PENJELAJAH", x: 1.06, z: 3.85, h: 2.38, seed: 93, facing: -1, gesture: "greet", gu: win(0.3, 0.95) },
      ],
      sprites: [
        { id: "PROP_FLAG_UAE", x: -1.5, z: 1.7, h: 1.95, seed: 94, bob: 0.012, freq: 2.5, rock: 0.018 },
        { id: "PROP_FLAG_NL", x: -0.52, z: 1.45, h: 1.75, seed: 95, bob: 0.012, freq: 2.3, rock: 0.018 },
        { id: "PROP_FLAG_BE", x: 0.52, z: 1.45, h: 1.75, seed: 96, bob: 0.012, freq: 2.7, rock: 0.018 },
        { id: "PROP_FLAG_EG", x: 1.5, z: 1.7, h: 1.95, seed: 97, bob: 0.012, freq: 2.4, rock: 0.018 },
        { id: "PROP_QUESTION", x: 0.0, y: 3.3, z: 2.1, h: 1.7, seed: 98, bob: 0.055, freq: 2.6, rock: 0.04, appear: [0.05, 0.3] },
      ] }] },
];

// ------------------------------------------------------------------ scene
type BuiltSprite = { root: THREE.Group; plane: THREE.Mesh; sprite: Sprite };
type Built = {
  key: string; env: Asset3D;
  rigs: Array<{ rig: Rig; cast: Cast }>;
  sprites: BuiltSprite[];
};
const buildSprite = (sprite: Sprite, tex: THREE.Texture): BuiltSprite => {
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
  if ((sprite.y ?? 0) > 0.5) return { root, plane, sprite };
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(w * 0.42, 28),
    new THREE.MeshBasicMaterial({ color: "#000000", transparent: true, opacity: 0.3, depthWrite: false }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.008;
  shadow.scale.set(1, 0.55, 1);
  root.add(shadow);
  return { root, plane, sprite };
};
const buildSeg = (key: string, seg: Seg, partTex: TexMap, spriteTex: TexMap): Built => {
  const env = seg.env();
  const rigs = seg.cast.map((cast) => {
    const rig = buildRig(cast.char, texturesFor(partTex, cast.char), cast.h, cast.seed);
    return { rig, cast };
  });
  const sprites = seg.sprites
    .filter((sprite) => spriteTex.get(sprite.id))
    .map((sprite) => buildSprite(sprite, spriteTex.get(sprite.id)!));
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
    const maxX = zz >= 2.7 ? 1.12 : zz >= 1.8 ? 1.1 : 1.3;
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
  for (const { root, plane, sprite } of built.sprites) {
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
  const [handle] = useState(() => delayRender("Loading Perbatasan Aneh part and sprite PNGs"));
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

const PerbatasanAnehScene: React.FC<{ frame: number; audio: boolean }> = ({ frame, audio }) => {
  const tex = useAssets();
  const { shot, seg, segIdx, segU } = shotAt(frame);
  return (
    <AbsoluteFill style={{ background: seg.bg }}>
      {audio ? <Audio src={staticFile("perbatasan-aneh-audio/mix.flac")} /> : null}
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

export const PerbatasanAneh: React.FC = () => {
  const frame = useCurrentFrame();
  return <PerbatasanAnehScene frame={frame} audio />;
};

export const PerbatasanAnehStills: React.FC = () => {
  const frame = useCurrentFrame();
  const mid = SHOT_MIDS[Math.min(frame, SHOT_MIDS.length - 1)];
  return <PerbatasanAnehScene frame={mid} audio={false} />;
};

// Static camera motion gate: warga menyeberangi garis Baarle,
// peta lapis bersarang, gurun papan arah, jalan ruang tamu ke
// dapur, kamera diam lawan glide pembanding parallax.
const MOTION_SEGS: Array<{ label: string; seg: Seg; glideCam?: boolean }> = [
  { label: "1 LEWATI GARIS", seg: {
      until: 1, env: makeEnvBaarleLine, bg: "#BCD8D2", floorY: 0.02, sunI: 2.0,
      camFrom: [0, 2.6, 11.2], camTo: [0, 2.6, 11.2], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_BAARLE", x: -0.95, z: 3.0, h: 2.92, seed: 201, mode: "walk", move: [1.85, 0.15] },
      ],
      sprites: [
        { id: "PROP_FLAG_NL", x: -1.32, z: 0.85, h: 2.25, seed: 202, bob: 0.012, freq: 2.4, rock: 0.018 },
        { id: "PROP_FLAG_BE", x: 1.32, z: 0.85, h: 2.25, seed: 203, bob: 0.012, freq: 2.7, rock: 0.018 },
      ] } },
  { label: "2 PETA BERSARANG", seg: {
      until: 1, env: makeEnvNestedMap, bg: "#BCD8D2", floorY: 0.02, sunI: 2.0,
      camFrom: [0, 2.6, 11.2], camTo: [0, 2.6, 11.2], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_NAHWA", x: 1.02, z: 3.2, h: 2.88, seed: 211, facing: -1, gesture: "point", gu: win(0.1, 0.98), lookAt: -1 },
      ],
      sprites: [
        { id: "PROP_FLAG_UAE", x: -1.32, z: 2.6, h: 2.2, seed: 212, bob: 0.012, freq: 2.4, rock: 0.018 },
      ] } },
  { label: "3 GURUN PAPAN ARAH", seg: {
      until: 1, env: makeEnvBirTawilSigns, bg: "#D8DCC2", floorY: 0.02, sun: "#FFF1D8", sunI: 2.05,
      camFrom: [0, 2.6, 11.2], camTo: [0, 2.6, 11.2], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_PENJELAJAH", x: -0.85, z: 3.05, h: 2.92, seed: 221, mode: "walk", move: [1.7, 0.15] },
      ],
      sprites: [
        { id: "PROP_FLAG_EG", x: -1.38, z: 1.7, h: 2.15, seed: 222, bob: 0.012, freq: 2.4, rock: 0.018 },
        { id: "PROP_FLAG_SD", x: 1.38, z: 1.7, h: 2.15, seed: 223, bob: 0.012, freq: 2.7, rock: 0.018 },
      ] } },
  { label: "4 RUANG KE DAPUR", seg: {
      until: 1, env: makeEnvBaarleInterior, bg: "#D9BE96", floorY: 0.02, sun: "#FFE2B0", sunI: 1.9,
      camFrom: [0, 2.6, 11.2], camTo: [0, 2.6, 11.2], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_BAARLE", x: -0.9, z: 3.0, h: 2.92, seed: 231, mode: "walk", move: [1.75, 0.1] },
      ],
      sprites: [] } },
  { label: "5 KAMERA DIAM", seg: {
      until: 1, env: makeEnvFrame1, bg: "#BCD8D2", floorY: 0.02, sun: "#FFF1D8", sunI: 2.0,
      camFrom: [0, 2.6, 11.2], camTo: [0, 2.6, 11.2], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_BAARLE", x: 1.05, z: 3.25, h: 2.9, seed: 241, facing: -1, gesture: "surprise", gu: hold },
      ],
      sprites: [
        { id: "PROP_FLAG_NL", x: -1.28, z: 0.75, h: 2.35, seed: 242, bob: 0.012, freq: 2.2, rock: 0.018 },
        { id: "PROP_FLAG_BE", x: 0.58, z: 0.75, h: 2.35, seed: 243, bob: 0.012, freq: 2.5, rock: 0.018 },
      ] } },
  { label: "6 KAMERA GLIDE", glideCam: true, seg: {
      until: 1, env: makeEnvFrame1, bg: "#BCD8D2", floorY: 0.02, sun: "#FFF1D8", sunI: 2.0,
      camFrom: [-1.35, 2.9, 12.3], camTo: [0.6, 2.45, 10.7], target: [0.1, 3.05, -0.5], targetTo: [-0.15, 2.95, -0.5],
      cast: [
        { char: "CHAR_BAARLE", x: 1.05, z: 3.25, h: 2.9, seed: 241, facing: -1, gesture: "surprise", gu: hold },
      ],
      sprites: [
        { id: "PROP_FLAG_NL", x: -1.28, z: 0.75, h: 2.35, seed: 242, bob: 0.012, freq: 2.2, rock: 0.018 },
        { id: "PROP_FLAG_BE", x: 0.58, z: 0.75, h: 2.35, seed: 243, bob: 0.012, freq: 2.5, rock: 0.018 },
      ] } },
];

export const PerbatasanAnehMotionTest: React.FC = () => {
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
