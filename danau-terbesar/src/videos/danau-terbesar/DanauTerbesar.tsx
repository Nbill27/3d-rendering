// DanauTerbesar.tsx - gaya normal INFOIN AJA, slot 31 Des 2026.
// Karakter 2D part-rig baru (presenter Batak sortali selempang
// ulos, nelayan Sulawesi ikat kepala) di dunia 3D code-built
// realism, papan label boleh, bukan kit Ricks, bukan gaya tanpa
// karakter video 4. 11 shot, 930 frame, VO Helio 29,61 detik,
// subtitle Full Ricks satu kata timing Whisper asli, ejaan persis
// narasi paket 67 kata. Frame 1: angka 3 besar, Toba membentang,
// Samosir di tengah terbaca, presenter kaget foreground. Kamera
// glide semua shot parallax, hero utuh sampai ujung gerakan.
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
  makeEnvCaldera, makeEnvFinale, makeEnvFrame1,
  makeEnvSamosirAerial, makeEnvTempeIntro, makeEnvTempeShallow,
  makeEnvTempeWide, makeEnvTobaAerial, makeEnvTobaIntro,
  makeEnvTowutiIntro, makeEnvTowutiWide,
} from "./assetlib3d";
import {
  CHAR_IDS, animateRig, billboardRig, buildRig,
  loadPartTextures, texturesFor,
  type CharId, type GestureKind, type Locomotion, type Rig,
} from "./rig";
import { SUBTITLE_WORDS } from "./subtitleWords";

export const DANAU_FRAMES = 930;
export const SHOT_MIDS = [30, 106, 199, 295, 381, 447, 525, 607, 681, 755, 860];
export const MOTION_FRAMES = 360;

// Sprite tanda tanya PNG transparan di
// public/main-assets, digambar kode Pillow. Aspect lebar per
// tinggi dari ukuran file asli.
const SPRITE_ASPECT: Record<string, number> = {
  PROP_QUESTION: 460 / 620,
  ASSET_DANAU_SAMOSIR: 1800 / 1150,
  ASSET_RUMAH_BOLON: 1400 / 1250,
  ASSET_RUMAH_PANGGUNG: 1400 / 1250,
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

// Batas shot dari batas kalimat Whisper: hook danau 0-1,68, bekas
// ledakan 2,06-4,66, Tempe 5,06-7,68, luas 350 8,24-11,02,
// dalam 5 meter 11,52-13,36, Towuti 13,94-15,46, luas 561
// 15,96-18,68, Toba 19,14-20,84, luas 1.130 21,42-23,72,
// Samosir 24,06-25,82, tanya 26,38-29,32, ekor sampai 31,0.
const SHOTS: Shot[] = [
  // S01 frame 1: Tiga danau terbesar di Indonesia. Angka 3 besar,
  // Toba plus Samosir tengah, presenter Batak kaget foreground.
  { id: "S01", start: 0, end: 61,
    segs: [{ until: 1, env: makeEnvFrame1, bg: "#BCD8D2", floorY: 0.2, sun: "#FFF1D8", sunI: 2.0,
      camFrom: [-1.25, 2.95, 12.6], camTo: [0.55, 2.5, 11.1], target: [0.05, 3.15, -0.5], targetTo: [-0.1, 3.05, -0.5],
      cast: [
        { char: "CHAR_PRESENTER_BATAK", x: 1.05, z: 3.35, h: 2.85, seed: 11, facing: -1, gesture: "surprise", gu: hold, lookAt: -1 },
      ],
      sprites: [{ id: "ASSET_DANAU_SAMOSIR", x: -0.62, y: 0.62, z: 0.15, h: 2.05, seed: 12, bob: 0.02, freq: 1.6, rock: 0.008 }] }] },
  // S02: nomor satunya bekas ledakan gunung raksasa. Kerucut
  // kaldera berasap belakang danau, presenter menunjuk ke atas.
  { id: "S02", start: 62, end: 151,
    segs: [{ until: 1, env: makeEnvCaldera, bg: "#D99A6A", floorY: 0.2, sun: "#FFD9A0", sunI: 1.95,
      camFrom: [1.5, 2.85, 12.5], camTo: [-0.8, 2.45, 11.0], target: [-0.2, 3.1, -0.5], targetTo: [0.2, 3.0, -0.5],
      cast: [
        { char: "CHAR_PRESENTER_BATAK", x: 1.02, z: 3.35, h: 2.85, seed: 21, facing: -1, gesture: "point", gu: win(0.1, 0.95), lookAt: -1 },
      ],
      sprites: [{ id: "ASSET_DANAU_SAMOSIR", x: -0.85, y: 0.55, z: 0.1, h: 1.75, seed: 22, bob: 0.02, freq: 1.6, rock: 0.008 }] }] },
  // S03: Nomor tiga, Danau Tempe di Sulawesi Selatan. Nelayan di
  // perahu kecil ilalang dan teratai, rumah panggung belakang.
  { id: "S03", start: 152, end: 246,
    segs: [{ until: 1, env: makeEnvTempeIntro, bg: "#D8DCC2", floorY: 0.2, sunI: 2.05,
      camFrom: [-1.55, 2.9, 12.6], camTo: [0.8, 2.5, 11.1], target: [0.2, 3.05, -0.5], targetTo: [-0.15, 2.95, -0.5],
      cast: [
        { char: "CHAR_NELAYAN_SULAWESI", x: -0.85, z: 2.9, y: 0.62, h: 2.55, seed: 31, gesture: "point", gu: win(0.1, 0.95), lookAt: 1 },
      ],
      sprites: [{ id: "ASSET_RUMAH_PANGGUNG", x: 1.18, y: 0.32, z: -0.7, h: 2.65, seed: 32, bob: 0.008, freq: 1.4, rock: 0.004 }] }] },
  // S04: luasnya sekitar 350 kilometer persegi. Papan 350 KM2,
  // nelayan perahu kanan, danau dangkal membentang.
  { id: "S04", start: 247, end: 344,
    segs: [{ until: 1, env: makeEnvTempeWide, bg: "#D8DCC2", floorY: 0.2, sunI: 2.05,
      camFrom: [1.55, 2.95, 12.7], camTo: [-0.85, 2.5, 11.2], target: [-0.2, 3.1, -0.5], targetTo: [0.15, 3.0, -0.5],
      cast: [
        { char: "CHAR_NELAYAN_SULAWESI", x: 1.02, z: 2.95, y: 0.62, h: 2.55, seed: 41, facing: -1, gesture: "orate", gu: win(0.1, 0.98), lookAt: -1 },
      ],
      sprites: [{ id: "ASSET_RUMAH_PANGGUNG", x: -1.22, y: 0.32, z: -0.7, h: 2.55, seed: 42, bob: 0.008, freq: 1.4, rock: 0.004 }] }] },
  // S05: dalamnya cuma sekitar 5 meter. Tongkat ukur merah putih,
  // dasar pasir terlihat, nelayan kaget di perahu kanan.
  { id: "S05", start: 345, end: 417,
    segs: [{ until: 1, env: makeEnvTempeShallow, bg: "#D8DCC2", floorY: 0.2, sunI: 2.05,
      camFrom: [-1.5, 2.75, 12.3], camTo: [0.75, 2.4, 10.9], target: [0.1, 2.95, -0.4], targetTo: [-0.15, 2.85, -0.4],
      cast: [
        { char: "CHAR_NELAYAN_SULAWESI", x: 1.08, z: 3.0, y: 0.62, h: 2.5, seed: 51, facing: -1, gesture: "surprise", gu: win(0.1, 0.95), lookAt: -1 },
      ],
      sprites: [] }] },
  // S06: Nomor dua, Danau Towuti. Hutan Sulawesi rapat, kabut
  // tipis, nelayan perahu kiri menunjuk papan.
  { id: "S06", start: 418, end: 477,
    segs: [{ until: 1, env: makeEnvTowutiIntro, bg: "#BCD8D2", floorY: 0.2, sunI: 2.0,
      camFrom: [1.5, 2.9, 12.5], camTo: [-0.8, 2.5, 11.0], target: [-0.2, 3.05, -0.5], targetTo: [0.15, 2.95, -0.5],
      cast: [
        { char: "CHAR_NELAYAN_SULAWESI", x: -0.9, z: 2.9, y: 0.62, h: 2.55, seed: 61, gesture: "point", gu: win(0.1, 0.95), lookAt: 1 },
      ],
      sprites: [] }] },
  // S07: luasnya 561 kilometer persegi. Papan 561 KM2, hutan
  // bukit, perahu kecil tengah, nelayan tepi kanan menunjuk.
  { id: "S07", start: 478, end: 573,
    segs: [{ until: 1, env: makeEnvTowutiWide, bg: "#BCD8D2", floorY: 0.2, sunI: 2.0,
      camFrom: [-1.55, 2.95, 12.7], camTo: [0.8, 2.5, 11.2], target: [0.2, 3.1, -0.5], targetTo: [-0.15, 3.0, -0.5],
      cast: [
        { char: "CHAR_NELAYAN_SULAWESI", x: 1.08, z: 3.35, h: 2.7, seed: 71, facing: -1, gesture: "point", gu: win(0.1, 0.98), lookAt: -1 },
      ],
      sprites: [] }] },
  // S08: Nomor satu, Danau Toba. Rumah bolon kiri, pinus, Samosir
  // tengah belakang, presenter menunjuk papan nomor satu.
  { id: "S08", start: 574, end: 641,
    segs: [{ until: 1, env: makeEnvTobaIntro, bg: "#BCD8D2", floorY: 0.2, sun: "#FFF1D8", sunI: 2.0,
      camFrom: [1.5, 2.9, 12.5], camTo: [-0.8, 2.5, 11.0], target: [-0.2, 3.05, -0.5], targetTo: [0.15, 2.95, -0.5],
      cast: [
        { char: "CHAR_PRESENTER_BATAK", x: 1.02, z: 3.35, h: 2.85, seed: 81, facing: -1, gesture: "point", gu: win(0.1, 0.95), lookAt: -1 },
      ],
      sprites: [{ id: "ASSET_RUMAH_BOLON", x: -1.02, y: 0.28, z: 0.0, h: 2.95, seed: 82, bob: 0.006, freq: 1.3, rock: 0.003 }] }] },
  // S09: 1.130 kilometer persegi dari atas. Danau oval biru,
  // Samosir hijau memanjang di tengah, papan 1.130 KM2.
  { id: "S09", start: 642, end: 720,
    segs: [{ until: 1, env: makeEnvTobaAerial, bg: "#BCD8D2", floorY: 0.2, sun: "#FFF1D8", sunI: 2.0,
      camFrom: [-1.6, 7.6, 12.4], camTo: [0.9, 6.7, 11.2], target: [0.1, 1.55, -0.7], targetTo: [-0.1, 1.4, -0.7],
      cast: [
        { char: "CHAR_PRESENTER_BATAK", x: 1.08, z: 3.6, h: 2.55, seed: 91, facing: -1, gesture: "surprise", gu: win(0.1, 0.95), lookAt: -1 },
      ],
      sprites: [{ id: "ASSET_DANAU_SAMOSIR", x: -0.25, y: 0.85, z: 0.5, h: 2.55, seed: 92, bob: 0.025, freq: 1.5, rock: 0.008 }] }] },
  // S10: ada Pulau Samosir di tengahnya. Aerial lebih dekat,
  // pulau paling besar, presenter kiri menunjuk pulau.
  { id: "S10", start: 721, end: 790,
    segs: [{ until: 1, env: makeEnvSamosirAerial, bg: "#BCD8D2", floorY: 0.2, sun: "#FFF1D8", sunI: 2.0,
      camFrom: [1.6, 8.2, 12.6], camTo: [-0.9, 7.3, 11.4], target: [-0.1, 1.45, -0.7], targetTo: [0.1, 1.3, -0.7],
      cast: [
        { char: "CHAR_PRESENTER_BATAK", x: -1.05, z: 3.6, h: 2.55, seed: 101, gesture: "point", gu: win(0.1, 0.95), lookAt: 1 },
      ],
      sprites: [{ id: "ASSET_DANAU_SAMOSIR", x: 0.3, y: 0.85, z: 0.5, h: 2.75, seed: 102, bob: 0.025, freq: 1.5, rock: 0.008 }] }] },
  // S11: Kamu sudah pernah ke Toba, atau baru dengar Towuti?
  // Tepi Toba loop frame 1, presenter tengah menoleh kamera,
  // nelayan kiri, tanda tanya kanan atas.
  { id: "S11", start: 791, end: 929,
    segs: [{ until: 1, env: makeEnvFinale, bg: "#BCD8D2", floorY: 0.2, sun: "#FFF1D8", sunI: 2.0,
      camFrom: [0.85, 2.95, 13.4], camTo: [-0.45, 2.6, 12.7], target: [-0.05, 3.05, -0.4], targetTo: [0.05, 2.95, -0.4],
      cast: [
        { char: "CHAR_PRESENTER_BATAK", x: 0.18, z: 3.4, h: 2.75, seed: 111, gesture: "orate", gu: win(0.15, 0.98) },
        { char: "CHAR_NELAYAN_SULAWESI", x: -1.02, z: 3.15, h: 2.45, seed: 113, gesture: "point", gu: win(0.2, 0.98), lookAt: 1 },
      ],
      sprites: [
        { id: "ASSET_DANAU_SAMOSIR", x: -0.7, y: 1.05, z: -0.3, h: 1.85, seed: 110, bob: 0.02, freq: 1.6, rock: 0.008 },
        { id: "PROP_QUESTION", x: 1.2, y: 3.6, z: 2.2, h: 1.45, seed: 112, bob: 0.055, freq: 2.6, rock: 0.04, appear: [0.05, 0.3] },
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
  const [handle] = useState(() => delayRender("Loading Danau Terbesar part and sprite PNGs"));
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

const DanauTerbesarScene: React.FC<{ frame: number; audio: boolean }> = ({ frame, audio }) => {
  const tex = useAssets();
  const { shot, seg, segIdx, segU } = shotAt(frame);
  return (
    <AbsoluteFill style={{ background: seg.bg }}>
      {audio ? <Audio src={staticFile("danau-terbesar-audio/mix.flac")} /> : null}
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

export const DanauTerbesar: React.FC = () => {
  const frame = useCurrentFrame();
  return <DanauTerbesarScene frame={frame} audio />;
};

export const DanauTerbesarStills: React.FC = () => {
  const frame = useCurrentFrame();
  const mid = SHOT_MIDS[Math.min(frame, SHOT_MIDS.length - 1)];
  return <DanauTerbesarScene frame={mid} audio={false} />;
};

// Static camera motion gate: perahu Tempe bergoyang ikan melompat,
// tongkat ukur dangkal, hutan Towuti daun jatuh, aerial Samosir,
// kamera diam lawan glide pembanding parallax frame 1.
const MOTION_SEGS: Array<{ label: string; seg: Seg; glideCam?: boolean }> = [
  { label: "1 PERAHU TEMPE", seg: {
      until: 1, env: makeEnvTempeIntro, bg: "#D8DCC2", floorY: 0.2, sunI: 2.05,
      camFrom: [0, 2.6, 11.4], camTo: [0, 2.6, 11.4], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_NELAYAN_SULAWESI", x: -0.85, z: 2.9, y: 0.62, h: 2.55, seed: 201, gesture: "point", gu: win(0.1, 0.95) },
      ],
      sprites: [{ id: "ASSET_RUMAH_PANGGUNG", x: 1.18, y: 0.32, z: -0.7, h: 2.65, seed: 202, bob: 0.008, freq: 1.4, rock: 0.004 }] } },
  { label: "2 TONGKAT 5 METER", seg: {
      until: 1, env: makeEnvTempeShallow, bg: "#D8DCC2", floorY: 0.2, sunI: 2.05,
      camFrom: [0, 2.6, 11.4], camTo: [0, 2.6, 11.4], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_NELAYAN_SULAWESI", x: 1.08, z: 3.0, y: 0.62, h: 2.5, seed: 211, facing: -1, gesture: "surprise", gu: win(0.1, 0.95) },
      ],
      sprites: [] } },
  { label: "3 HUTAN TOWUTI", seg: {
      until: 1, env: makeEnvTowutiWide, bg: "#BCD8D2", floorY: 0.2, sunI: 2.0,
      camFrom: [0, 2.6, 11.4], camTo: [0, 2.6, 11.4], target: [0, 3.0, -0.4],
      cast: [
        { char: "CHAR_NELAYAN_SULAWESI", x: 1.08, z: 3.35, h: 2.7, seed: 221, facing: -1, gesture: "point", gu: win(0.1, 0.95) },
      ],
      sprites: [] } },
  { label: "4 AERIAL SAMOSIR", seg: {
      until: 1, env: makeEnvSamosirAerial, bg: "#BCD8D2", floorY: 0.2, sun: "#FFF1D8", sunI: 2.0,
      camFrom: [0, 7.8, 12.0], camTo: [0, 7.8, 12.0], target: [0, 1.4, -0.7],
      cast: [
        { char: "CHAR_PRESENTER_BATAK", x: -1.05, z: 3.6, h: 2.55, seed: 231, gesture: "point", gu: win(0.1, 0.95) },
      ],
      sprites: [{ id: "ASSET_DANAU_SAMOSIR", x: 0.3, y: 0.85, z: 0.5, h: 2.75, seed: 232, bob: 0.025, freq: 1.5, rock: 0.008 }] } },
  { label: "5 KAMERA DIAM", seg: {
      until: 1, env: makeEnvFrame1, bg: "#BCD8D2", floorY: 0.2, sun: "#FFF1D8", sunI: 2.0,
      camFrom: [0, 2.6, 11.4], camTo: [0, 2.6, 11.4], target: [0, 3.1, -0.4],
      cast: [
        { char: "CHAR_PRESENTER_BATAK", x: 1.05, z: 3.35, h: 2.85, seed: 241, facing: -1, gesture: "surprise", gu: hold },
      ],
      sprites: [{ id: "ASSET_DANAU_SAMOSIR", x: -0.62, y: 0.62, z: 0.15, h: 2.05, seed: 242, bob: 0.02, freq: 1.6, rock: 0.008 }] } },
  { label: "6 KAMERA GLIDE", glideCam: true, seg: {
      until: 1, env: makeEnvFrame1, bg: "#BCD8D2", floorY: 0.2, sun: "#FFF1D8", sunI: 2.0,
      camFrom: [-1.25, 2.95, 12.6], camTo: [0.55, 2.5, 11.1], target: [0.05, 3.15, -0.5], targetTo: [-0.1, 3.05, -0.5],
      cast: [
        { char: "CHAR_PRESENTER_BATAK", x: 1.05, z: 3.35, h: 2.85, seed: 241, facing: -1, gesture: "surprise", gu: hold },
      ],
      sprites: [{ id: "ASSET_DANAU_SAMOSIR", x: -0.62, y: 0.62, z: 0.15, h: 2.05, seed: 242, bob: 0.02, freq: 1.6, rock: 0.008 }] } },
];

export const DanauTerbesarMotionTest: React.FC = () => {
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
