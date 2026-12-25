// HewanPerang.tsx - gaya lama INFOIN AJA, tes 3 paling video 1.
// Kartun 2D part-rig prajurit plus sprite hewan billboard hidup di
// dunia 3D code-built, pola Pulau Run, bukan kit Ricks. 8 shot,
// 1020 frame, VO 33,6 detik, subtitle Full Ricks satu kata timing
// Whisper asli, ejaan persis narasi paket 79 kata. Frame 1: kapal
// perang sungai, papan 3 HEWAN PERANG, Simon besar di dek.
// Kamera glide semua shot dengan parallax, papan bertiang teks
// besar, kaki cast di dek atau tanah, tidak di air.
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
  makeEnvAmethystHunt, makeEnvAmethystIntro, makeEnvFinale,
  makeEnvFrame1, makeEnvKoreaClimb, makeEnvKoreaIntro,
  makeEnvMonteIntro, makeEnvMonteLift,
} from "./assetlib3d";
import {
  CHAR_IDS, animateRig, billboardRig, buildRig,
  loadPartTextures, texturesFor,
  type CharId, type GestureKind, type Locomotion, type Rig,
} from "./rig";
import { SUBTITLE_WORDS } from "./subtitleWords";

export const HEWAN_FRAMES = 1020;
export const SHOT_MIDS = [45, 137, 279, 440, 579, 702, 851, 985];
export const MOTION_FRAMES = 360;

// Sprite hewan dan prop PNG transparan di public/main-assets.
// Aspect lebar per tinggi dari ukuran file asli parent.
const SPRITE_ASPECT: Record<string, number> = {
  ANIMAL_HORSE: 900 / 700,
  ANIMAL_BEAR: 760 / 860,
  ANIMAL_CAT: 1,
  ANIMAL_MOUSE: 700 / 420,
  PROP_MEDAL: 520 / 680,
  PROP_CRATE: 620 / 560,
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
  // gerak sepanjang shot: dx, dy, dz dengan easing halus
  move?: [number, number, number];
  bob?: number; // amplitudo bob kaki atau napas, unit dunia
  freq?: number; // kecepatan bob radian per detik
  rock?: number; // goyang rotasi z radian
  flip?: boolean;
  zigzag?: number; // goyang x tambahan, tikus kabur
  lift?: number; // naik ekstra mengikuti u, kotak diangkat
  appear?: [number, number]; // jendela u muncul pop, medali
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

// Batas shot dari batas kalimat Whisper: hook 0-2.62, Reckless
// intro 3.06-5.46, aksi 6.1-11.96, Wojtek 12.58-16.28, Monte
// 16.82-21.18, Simon 21.78-24.54, tikus medali 25.06-31.34,
// tanya 31.74-33.42, ekor sampai 34.0.
const SHOTS: Shot[] = [
  // S01 frame 1: Tiga hewan ini bukan maskot, mereka masuk perang.
  // Kapal perang sungai senja, Simon besar berperban di dek,
  // pelaut kaget menoleh ke Simon, pelaut lain jalan di belakang.
  { id: "S01", start: 0, end: 91,
    segs: [{ until: 1, env: makeEnvFrame1, bg: "#3E4A6E", floorY: 0.02, sun: "#FFD9A0", sunI: 1.8,
      camFrom: [-1.6, 2.95, 11.9], camTo: [0.9, 2.35, 9.9], target: [0.35, 3.05, -0.5], targetTo: [-0.3, 2.9, -0.5],
      cast: [
        { char: "CHAR_SAILOR", x: 0.74, z: 2.9, h: 2.95, seed: 11, facing: -1, gesture: "surprise", gu: hold, lookAt: -1 },
        { char: "CHAR_SAILOR", x: -1.5, z: 1.05, h: 2.3, seed: 12, mode: "walk", move: [0.85, 0.35] },
      ],
      sprites: [
        { id: "ANIMAL_CAT", x: -0.24, z: 3.0, h: 2.35, seed: 13, bob: 0.035, freq: 2.6, rock: 0.03 },
      ] }] },
  // S02: Nomor tiga, Reckless, kuda Marinir Amerika. Bukit Korea
  // fajar, parit karung pasir, Marinir menunjuk Reckless.
  { id: "S02", start: 92, end: 182,
    segs: [{ until: 1, env: makeEnvKoreaIntro, bg: "#D9C4A8", floorY: 0.02, sun: "#FFD9A0", sunI: 1.85,
      camFrom: [1.65, 2.95, 12.2], camTo: [-0.9, 2.4, 10.4], target: [-0.3, 3.05, -0.5], targetTo: [0.25, 2.95, -0.5],
      cast: [
        { char: "CHAR_MARINE", x: 1.18, z: 1.85, h: 2.45, seed: 21, facing: -1, gesture: "point", gu: win(0.15, 0.95) },
        { char: "CHAR_MARINE", x: -1.65, z: 0.55, h: 2.05, seed: 22, mode: "walk", move: [0.55, 0.25] },
      ],
      sprites: [
        { id: "ANIMAL_HORSE", x: -0.42, z: 3.45, h: 2.75, seed: 23, bob: 0.045, freq: 3.4, rock: 0.025 },
      ] }] },
  // S03: Sehari di Korea, dia lima puluh satu kali naik membawa
  // amunisi, kebanyakan sendirian, walau terluka dua kali.
  // Reckless naik jalan zigzag sendirian ke bunker atas.
  { id: "S03", start: 183, end: 376,
    segs: [{ until: 1, env: makeEnvKoreaClimb, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [-1.65, 2.9, 12.0], camTo: [0.95, 2.5, 10.2], target: [0.3, 3.0, -0.5], targetTo: [-0.2, 3.05, -0.5],
      cast: [
        { char: "CHAR_MARINE", x: 1.25, z: 1.7, h: 2.4, seed: 31, facing: -1, gesture: "point", gu: win(0.2, 0.95), lookAt: -1 },
        { char: "CHAR_MARINE", x: -1.55, y: 0.55, z: 0.2, h: 2.05, seed: 32, gesture: "greet", gu: win(0.45, 0.98) },
      ],
      sprites: [
        { id: "ANIMAL_HORSE", x: -0.72, y: 0.04, z: 3.45, h: 2.7, seed: 33,
          move: [0.85, 0.62, -0.75], bob: 0.075, freq: 7.5, rock: 0.045 },
      ] }] },
  // S04: Nomor dua, Wojtek, beruang tercatat sebagai prajurit
  // Polandia. Reruntuhan biara Monte Cassino, prajurit Polandia
  // bersumpah di samping Wojtek.
  { id: "S04", start: 377, end: 504,
    segs: [{ until: 1, env: makeEnvMonteIntro, bg: "#B8AE9A", floorY: 0.02, sunI: 1.85,
      camFrom: [1.6, 2.95, 12.1], camTo: [-0.9, 2.4, 10.3], target: [-0.3, 3.05, -0.5], targetTo: [0.25, 2.95, -0.5],
      cast: [
        { char: "CHAR_POLAND", x: 0.8, z: 2.85, h: 2.9, seed: 41, facing: -1, gesture: "oath", gu: win(0.15, 0.95) },
        { char: "CHAR_POLAND", x: -1.5, z: 1.0, h: 2.3, seed: 42, mode: "walk", move: [0.9, 0.4] },
      ],
      sprites: [
        { id: "ANIMAL_BEAR", x: -0.32, z: 2.95, h: 2.45, seed: 43, bob: 0.04, freq: 2.4, rock: 0.035 },
      ] }] },
  // S05: Di Monte Cassino, dia dilaporkan mengangkat kotak peluru
  // artileri empat puluh lima kilo. Wojtek jongkok angkat, kotak
  // peluru naik di sampingnya, meriam menembak berkala.
  { id: "S05", start: 505, end: 653,
    segs: [{ until: 1, env: makeEnvMonteLift, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [-1.6, 2.95, 12.0], camTo: [0.9, 2.4, 10.2], target: [0.3, 3.0, -0.5], targetTo: [-0.25, 2.95, -0.5],
      cast: [
        { char: "CHAR_POLAND", x: 0.98, z: 1.7, h: 2.55, seed: 51, facing: -1, gesture: "orate", gu: (u) => 0.2 + 0.65 * u },
        { char: "CHAR_POLAND", x: -1.48, z: 1.0, h: 2.3, seed: 52, mode: "walk", move: [0.85, 0.4] },
      ],
      sprites: [
        { id: "ANIMAL_BEAR", x: -0.44, z: 2.9, h: 2.5, seed: 53, bob: 0.09, freq: 2.2, rock: 0.05 },
        { id: "PROP_CRATE", x: 0.62, z: 2.75, h: 0.95, seed: 54, lift: 0.82, bob: 0.02, freq: 2.2, rock: 0.04 },
      ] }] },
  // S06: Nomor satu, Simon, kucing HMS Amethyst. Dek kapal di
  // sungai Yangtze, pelaut menunjuk Simon besar.
  { id: "S06", start: 654, end: 751,
    segs: [{ until: 1, env: makeEnvAmethystIntro, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [1.65, 2.95, 11.9], camTo: [-0.9, 2.35, 9.9], target: [-0.3, 3.05, -0.5], targetTo: [0.25, 2.9, -0.5],
      cast: [
        { char: "CHAR_SAILOR", x: 0.76, z: 2.9, h: 2.95, seed: 61, facing: -1, gesture: "point", gu: win(0.15, 0.95) },
        { char: "CHAR_SAILOR", x: -1.5, z: 1.05, h: 2.3, seed: 62, mode: "walk", move: [0.9, 0.35] },
      ],
      sprites: [
        { id: "ANIMAL_CAT", x: -0.28, z: 3.0, h: 2.4, seed: 63, bob: 0.04, freq: 2.8, rock: 0.035 },
      ] }] },
  // S07: Terluka serpihan, dia tetap memburu tikus seratus satu
  // hari terkepung, dan jadi satu-satunya kucing penerima Dickin
  // Medal. Simon menerkam, tikus kabur zigzag, medali muncul pop
  // tepat di kata Dickin.
  { id: "S07", start: 752, end: 951,
    segs: [{ until: 1, env: makeEnvAmethystHunt, bg: "#D9C4A8", floorY: 0.02, sun: "#FFD9A0", sunI: 1.85,
      camFrom: [-1.6, 2.9, 12.0], camTo: [0.9, 2.4, 10.1], target: [0.3, 3.0, -0.5], targetTo: [-0.2, 2.95, -0.5],
      cast: [
        { char: "CHAR_SAILOR", x: -1.08, z: 1.6, h: 2.5, seed: 71, gesture: "surprise", gu: win(0.25, 0.9) },
        { char: "CHAR_SAILOR", x: 1.28, z: 1.2, h: 2.35, seed: 72, facing: -1, gesture: "greet", gu: win(0.7, 0.98) },
      ],
      sprites: [
        { id: "ANIMAL_CAT", x: -0.85, z: 2.9, h: 2.15, seed: 73,
          move: [1.05, 0, -0.25], bob: 0.15, freq: 5.2, rock: 0.06 },
        { id: "ANIMAL_MOUSE", x: 0.7, z: 2.75, h: 0.5, seed: 74,
          move: [0.6, 0, -0.6], bob: 0.035, freq: 15, zigzag: 0.09 },
        { id: "PROP_MEDAL", x: 0.24, y: 2.3, z: 2.65, h: 1.05, seed: 75,
          appear: [0.82, 0.9], bob: 0.05, freq: 2.4, rock: 0.14 },
      ] }] },
  // S08: Menurutmu, siapa paling berani? Tiga hewan sejajar di
  // karpet parade senja, tiga prajurit di belakang, medali Simon.
  { id: "S08", start: 952, end: 1019,
    segs: [{ until: 1, env: makeEnvFinale, bg: "#3E4A6E", floorY: 0.02, sun: "#FFD9A0", sunI: 1.8,
      camFrom: [1.5, 2.9, 12.4], camTo: [-0.8, 2.45, 10.8], target: [-0.25, 2.95, -0.4], targetTo: [0.2, 2.85, -0.4],
      cast: [
        { char: "CHAR_MARINE", x: -1.62, z: -0.15, h: 2.15, seed: 81, gesture: "greet", gu: win(0.1, 0.9) },
        { char: "CHAR_POLAND", x: 0.02, z: -0.3, h: 2.3, seed: 82, gesture: "oath", gu: win(0.2, 0.95) },
        { char: "CHAR_SAILOR", x: 1.62, z: -0.15, h: 2.15, seed: 83, facing: -1, gesture: "greet", gu: win(0.3, 0.95) },
      ],
      sprites: [
        { id: "ANIMAL_HORSE", x: -1.12, z: 2.25, h: 2.05, seed: 84, bob: 0.04, freq: 3.2, rock: 0.03 },
        { id: "ANIMAL_BEAR", x: 0.08, z: 2.4, h: 2.35, seed: 85, bob: 0.035, freq: 2.4, rock: 0.04 },
        { id: "ANIMAL_CAT", x: 1.18, z: 2.25, h: 2.0, seed: 86, bob: 0.04, freq: 2.8, rock: 0.04 },
        { id: "PROP_MEDAL", x: 1.18, y: 2.25, z: 2.15, h: 0.85, seed: 87, bob: 0.045, freq: 2.4, rock: 0.14 },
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
  for (const { root, plane, sprite } of built.sprites) {
    const k = smooth(Math.min(1, Math.max(0, u)));
    const bob = Math.abs(Math.sin(t * (sprite.freq ?? 2.6) + sprite.seed)) * (sprite.bob ?? 0.03);
    const lift = (sprite.lift ?? 0) * smooth(Math.min(1, Math.max(0, (u - 0.12) / 0.76)));
    const zig = sprite.zigzag ? Math.sin(t * 3.1 + sprite.seed) * sprite.zigzag : 0;
    root.position.set(
      sprite.x + (sprite.move?.[0] ?? 0) * k + zig,
      (seg.floorY ?? 0) + (sprite.y ?? 0) + (sprite.move?.[1] ?? 0) * k + bob + lift,
      sprite.z + (sprite.move?.[2] ?? 0) * k,
    );
    // billboard yaw di plane saja, bayangan kontak tetap rata tanah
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
  const [handle] = useState(() => delayRender("Loading Hewan Perang part and sprite PNGs"));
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

const HewanPerangScene: React.FC<{ frame: number; audio: boolean }> = ({ frame, audio }) => {
  const tex = useAssets();
  const { shot, seg, segIdx, segU } = shotAt(frame);
  return (
    <AbsoluteFill style={{ background: seg.bg }}>
      {audio ? <Audio src={staticFile("hewan-perang-audio/mix.flac")} /> : null}
      {tex ? (
        <ThreeCanvas width={1080} height={1920} shadows
          gl={{ antialias: true, stencil: false, powerPreference: "high-performance" }}
          camera={{ fov: 42, near: 0.1, far: 160 }}>
          <Stage seg={seg} segKey={`${shot.id}-${segIdx}`} u={segU} frame={frame}
            partTex={tex.part} spriteTex={tex.sprite} />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill style={{ pointerEvents: "none" }}>
        {/* Tanpa label overlay: papan 3D tiap shot sudah membawa
            teksnya, overlay akan dobel. */}
        <Subtitle frame={frame} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const HewanPerang: React.FC = () => {
  const frame = useCurrentFrame();
  return <HewanPerangScene frame={frame} audio />;
};

export const HewanPerangStills: React.FC = () => {
  const frame = useCurrentFrame();
  const mid = SHOT_MIDS[Math.min(frame, SHOT_MIDS.length - 1)];
  return <HewanPerangScene frame={mid} audio={false} />;
};

// Static camera motion gate: kuda naik bukit, beruang angkat kotak,
// Simon buru tikus dan medali pop, prajurit jalan dan tunjuk,
// kamera diam lawan glide pembanding parallax.
const MOTION_SEGS: Array<{ label: string; seg: Seg; glideCam?: boolean }> = [
  { label: "1 KUDA NAIK", seg: {
      until: 1, env: makeEnvKoreaClimb, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [0, 2.6, 11.2], camTo: [0, 2.6, 11.2], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_MARINE", x: 1.25, z: 1.7, h: 2.4, seed: 201, facing: -1, gesture: "point", gu: win(0.2, 0.95) },
      ],
      sprites: [
        { id: "ANIMAL_HORSE", x: -0.72, y: 0.04, z: 3.45, h: 2.7, seed: 202,
          move: [0.85, 0.62, -0.75], bob: 0.075, freq: 7.5, rock: 0.045 },
      ] } },
  { label: "2 BERUANG ANGKAT", seg: {
      until: 1, env: makeEnvMonteLift, bg: "#CFE4DA", floorY: 0.02,
      camFrom: [0, 2.6, 11.2], camTo: [0, 2.6, 11.2], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_POLAND", x: 0.98, z: 1.7, h: 2.55, seed: 211, facing: -1, gesture: "orate", gu: (u) => 0.2 + 0.65 * u },
      ],
      sprites: [
        { id: "ANIMAL_BEAR", x: -0.44, z: 2.9, h: 2.5, seed: 212, bob: 0.09, freq: 2.2, rock: 0.05 },
        { id: "PROP_CRATE", x: 0.62, z: 2.75, h: 0.95, seed: 213, lift: 0.82, bob: 0.02, freq: 2.2, rock: 0.04 },
      ] } },
  { label: "3 SIMON BURU TIKUS", seg: {
      until: 1, env: makeEnvAmethystHunt, bg: "#D9C4A8", floorY: 0.02, sun: "#FFD9A0", sunI: 1.85,
      camFrom: [0, 2.6, 11.2], camTo: [0, 2.6, 11.2], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_SAILOR", x: -1.08, z: 1.6, h: 2.5, seed: 221, gesture: "surprise", gu: win(0.25, 0.9) },
      ],
      sprites: [
        { id: "ANIMAL_CAT", x: -0.85, z: 2.9, h: 2.15, seed: 222,
          move: [1.05, 0, -0.25], bob: 0.15, freq: 5.2, rock: 0.06 },
        { id: "ANIMAL_MOUSE", x: 0.7, z: 2.75, h: 0.5, seed: 223,
          move: [0.6, 0, -0.6], bob: 0.035, freq: 15, zigzag: 0.09 },
        { id: "PROP_MEDAL", x: 0.24, y: 2.3, z: 2.65, h: 1.05, seed: 224,
          appear: [0.72, 0.82], bob: 0.05, freq: 2.4, rock: 0.14 },
      ] } },
  { label: "4 PRAJURIT JALAN", seg: {
      until: 1, env: makeEnvKoreaIntro, bg: "#D9C4A8", floorY: 0.02, sun: "#FFD9A0", sunI: 1.85,
      camFrom: [0, 2.6, 11.2], camTo: [0, 2.6, 11.2], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_MARINE", x: -0.85, z: 2.8, h: 2.95, seed: 231, mode: "walk", move: [1.55, 0.15] },
        { char: "CHAR_MARINE", x: 1.05, z: 1.5, h: 2.5, seed: 232, facing: -1, gesture: "point", gu: (u) => 0.15 + 0.7 * u },
      ],
      sprites: [
        { id: "ANIMAL_HORSE", x: -0.95, z: 1.3, h: 1.7, seed: 233, bob: 0.045, freq: 3.4, rock: 0.025 },
      ] } },
  { label: "5 KAMERA DIAM", seg: {
      until: 1, env: makeEnvFrame1, bg: "#3E4A6E", floorY: 0.02, sun: "#FFD9A0", sunI: 1.8,
      camFrom: [0, 2.6, 11.2], camTo: [0, 2.6, 11.2], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_SAILOR", x: 0.74, z: 2.9, h: 2.95, seed: 241, facing: -1, gesture: "surprise", gu: hold },
      ],
      sprites: [
        { id: "ANIMAL_CAT", x: -0.24, z: 3.0, h: 2.35, seed: 242, bob: 0.035, freq: 2.6, rock: 0.03 },
      ] } },
  { label: "6 KAMERA GLIDE", glideCam: true, seg: {
      until: 1, env: makeEnvFrame1, bg: "#3E4A6E", floorY: 0.02, sun: "#FFD9A0", sunI: 1.8,
      camFrom: [-1.6, 2.95, 11.9], camTo: [0.9, 2.35, 9.9], target: [0.35, 3.05, -0.5], targetTo: [-0.3, 2.9, -0.5],
      cast: [
        { char: "CHAR_SAILOR", x: 0.74, z: 2.9, h: 2.95, seed: 241, facing: -1, gesture: "surprise", gu: hold },
      ],
      sprites: [
        { id: "ANIMAL_CAT", x: -0.24, z: 3.0, h: 2.35, seed: 242, bob: 0.035, freq: 2.6, rock: 0.03 },
      ] } },
];

export const HewanPerangMotionTest: React.FC = () => {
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
