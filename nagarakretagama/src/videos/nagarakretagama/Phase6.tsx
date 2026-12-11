// Phase6.tsx - ASSET-FIRST Phase 6 production composition for
// Nagarakretagama (05). Built only from MANIFEST_FINAL.json assets:
// 2D PNG characters/props from public/phase6-assets (copies of
// assets/characters_2d and assets/props_2d, originals untouched) and
// 3D/VFX geometry builders from assetlib3d.ts. The parked world.ts
// staging is not used. Frame table, words.ts, label and CTA timing are
// LOCKED. Ground, backdrop, lights and camera are staging
// infrastructure, not new props. No em dash, no en dash.
import React, { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import {
  AbsoluteFill,
  continueRender,
  delayRender,
  staticFile,
  useCurrentFrame,
} from "remotion";
import { ThreeCanvas } from "@remotion/three";
import { useThree } from "@react-three/fiber";
import {
  type Asset3D,
  brickMat,
  makeAbuDebu,
  makeApi,
  makeAsap,
  makeBalaiMajapahit,
  makeBangunanPuri,
  makeBeringin,
  makeGamelan,
  makeGerbangCandiBentar,
  makeGudangMesiu,
  makeIbukotaMajapahit,
  makeKelapa,
  makeKoridorPuriTerbakar,
  makeLampuMinyak,
  makeLedakanMesiu,
  makeLontarBundle,
  makeLontarStack,
  makeMejaTulis,
  makePanelPetaNusantara,
  makePanji,
  makePisang,
  makePondokPenyalin,
  makeRakLontar,
  makeRuangPerpustakaanPuri,
  makeRuangPerpusnas,
  makeYearPlate,
  woodMat,
} from "./assetlib3d";
import { WORDS } from "./words";

export const PHASE6_FRAMES = 1972;
const FPS = 30;

type V3 = [number, number, number];
type ShotDef = { id: string; a: number; b: number; mid: number };
const SHOTS: ShotDef[] = [
  { id: "01", a: 0, b: 111, mid: 55 },
  { id: "02", a: 111, b: 204, mid: 157 },
  { id: "03", a: 204, b: 302, mid: 253 },
  { id: "04", a: 302, b: 397, mid: 360 },
  { id: "05", a: 397, b: 437, mid: 425 },
  { id: "06", a: 437, b: 518, mid: 477 },
  { id: "07", a: 518, b: 647, mid: 590 },
  { id: "08", a: 647, b: 751, mid: 699 },
  { id: "09", a: 751, b: 856, mid: 803 },
  { id: "10", a: 856, b: 961, mid: 908 },
  { id: "11a", a: 961, b: 1029, mid: 1010 },
  { id: "11b", a: 1029, b: 1151, mid: 1081 },
  { id: "13", a: 1151, b: 1322, mid: 1240 },
  { id: "14", a: 1322, b: 1407, mid: 1364 },
  { id: "15", a: 1407, b: 1543, mid: 1475 },
  { id: "16", a: 1543, b: 1623, mid: 1583 },
  { id: "17", a: 1623, b: 1745, mid: 1705 },
  { id: "18", a: 1745, b: 1827, mid: 1786 },
  { id: "19", a: 1827, b: 1972, mid: 1877 },
];
const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const glide = (u: number) => {
  const x = clamp01(u);
  return x * x * x * (x * (6 * x - 15) + 10);
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

// 2D manifest assets used by this composition: id, pixel size, pivot
// (normalized from top-left, exactly as MANIFEST_FINAL.json).
const SPRITES: Record<string, { w: number; h: number; pivot: [number, number] }> = {
  CHAR_BRANDES_STAND: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_BRANDES_RUN: { w: 800, h: 1000, pivot: [0.5, 0.92] },
  CHAR_BRANDES_WALK: { w: 800, h: 1000, pivot: [0.5, 0.97] },
  CHAR_BRANDES_CARRY: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_BRANDES_LIFT: { w: 800, h: 1000, pivot: [0.48, 0.96] },
  CHAR_PRAPANCA_WRITE: { w: 800, h: 1000, pivot: [0.5, 0.92] },
  CHAR_PRAPANCA_LIFT: { w: 800, h: 1000, pivot: [0.48, 0.96] },
  CHAR_ARTHA_WRITE: { w: 800, h: 1000, pivot: [0.5, 0.92] },
  CHAR_ARTHA_LIFT: { w: 800, h: 1000, pivot: [0.48, 0.96] },
  CHAR_RAJA_MAJAPAHIT_STAND: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_KNIL_MARCH: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_KNIL_STAND: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_KNIL_WALK: { w: 800, h: 1000, pivot: [0.5, 0.97] },
  CHAR_PENJAGA_PURI_STAND: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_PENJAGA_PURI_RUN: { w: 800, h: 1000, pivot: [0.5, 0.92] },
  CHAR_PENJAGA_PURI_WALK: { w: 800, h: 1000, pivot: [0.5, 0.97] },
  CHAR_PUSTAKAWAN_WELCOME: { w: 800, h: 1000, pivot: [0.48, 0.96] },
  PROP_LONTAR_BUNDLE_UTUH: { w: 900, h: 560, pivot: [0.5, 0.52] },
  PROP_LONTAR_HANGUS_TEPI: { w: 900, h: 560, pivot: [0.5, 0.54] },
  PROP_DAUN_LONTAR_TULIS: { w: 1000, h: 420, pivot: [0.5, 0.5] },
  PROP_PAYUNG_KEBESARAN_RAJA: { w: 920, h: 1120, pivot: [0.5, 0.97] },
};
type TexMap = Record<string, THREE.Texture>;

let texPromise: Promise<TexMap> | null = null;
const loadTextures = (): Promise<TexMap> => {
  if (!texPromise) {
    const loader = new THREE.TextureLoader();
    texPromise = Promise.all(
      Object.keys(SPRITES).map(async (id) => {
        const tex = await loader.loadAsync(staticFile(`phase6-assets/${id}.png`));
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 8;
        return [id, tex] as const;
      }),
    ).then((entries) => Object.fromEntries(entries));
  }
  return texPromise;
};

type Palette = {
  bg: string;
  ground: string;
  groundKind: "earth" | "wood" | "brick" | "floor";
  hemiSky: string;
  hemiGround: string;
  hemi: number;
  key: string;
  keyI: number;
  rim: string;
  rimI: number;
};
const PALETTES: Record<string, Palette> = {
  smoke: { bg: "#C9BBA6", ground: "#6E5A44", groundKind: "earth", hemiSky: "#FFE8C8", hemiGround: "#5A4632", hemi: 1.05, key: "#FFD9A8", keyI: 2.3, rim: "#FF9A4A", rimI: 1.25 },
  interior: { bg: "#4A3826", ground: "#5A4030", groundKind: "wood", hemiSky: "#FFE2B8", hemiGround: "#3A2A1C", hemi: 1.15, key: "#FFD9A8", keyI: 2.2, rim: "#FFB060", rimI: 1.1 },
  day: { bg: "#BFE0EE", ground: "#7A8A4E", groundKind: "earth", hemiSky: "#EAF6FF", hemiGround: "#6A7A4A", hemi: 1.2, key: "#FFF1D8", keyI: 2.5, rim: "#FFE8B0", rimI: 0.9 },
  dusk: { bg: "#F2C894", ground: "#7A5E3E", groundKind: "earth", hemiSky: "#FFE8C0", hemiGround: "#5A4630", hemi: 1.1, key: "#FFC890", keyI: 2.35, rim: "#FF9A50", rimI: 1.15 },
  dawn: { bg: "#F6DDB8", ground: "#8A7A5E", groundKind: "earth", hemiSky: "#FFF0D8", hemiGround: "#6A5A44", hemi: 1.15, key: "#FFE0B0", keyI: 2.4, rim: "#FFC080", rimI: 1.0 },
  map: { bg: "#2E4A56", ground: "#5A4030", groundKind: "wood", hemiSky: "#D8ECF4", hemiGround: "#3A2E22", hemi: 1.15, key: "#FFE8C0", keyI: 2.3, rim: "#8AC8E0", rimI: 0.8 },
  modern: { bg: "#E8E2D2", ground: "#CFC4AC", groundKind: "floor", hemiSky: "#FFFFFF", hemiGround: "#9A8E76", hemi: 1.25, key: "#FFF4E0", keyI: 2.3, rim: "#FFE8B0", rimI: 0.7 },
};

type Updater = (frame: number, u: number, t: number, camPos: THREE.Vector3) => void;
type BuiltShot = {
  group: THREE.Group;
  palette: Palette;
  camFrom: V3;
  camTo: V3;
  targetFrom: V3;
  targetTo: V3;
  fov: number;
  update: Updater;
};

class ShotBuilder {
  group = new THREE.Group();
  updaters: Updater[] = [];
  constructor(private tex: TexMap, palette: Palette) {
    // Backdrop and ground are staging infrastructure so the manifest
    // environments sit in a lit diorama instead of floating in void.
    const backdrop = new THREE.Mesh(
      new THREE.CylinderGeometry(26, 26, 34, 32, 1, true),
      new THREE.MeshBasicMaterial({ color: palette.bg, side: THREE.BackSide, fog: false }),
    );
    backdrop.position.y = 11;
    this.group.add(backdrop);
    const groundMat =
      palette.groundKind === "wood" ? woodMat(true, 7, 7)
      : palette.groundKind === "brick" ? brickMat(7, 7)
      : new THREE.MeshStandardMaterial({ color: palette.ground, roughness: 1 });
    const ground = new THREE.Mesh(new THREE.CircleGeometry(24, 48), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.01;
    ground.receiveShadow = true;
    this.group.add(ground);

    const hemi = new THREE.HemisphereLight(palette.hemiSky, palette.hemiGround, palette.hemi);
    this.group.add(hemi);
    const key = new THREE.DirectionalLight(palette.key, palette.keyI);
    key.position.set(6, 10, 7);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -8;
    key.shadow.camera.right = 8;
    key.shadow.camera.top = 9;
    key.shadow.camera.bottom = -4;
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 40;
    key.shadow.bias = -0.0004;
    this.group.add(key);
    const fill = new THREE.DirectionalLight("#DCE8F4", 0.5);
    fill.position.set(-7, 5, 6);
    this.group.add(fill);
    const rim = new THREE.DirectionalLight(palette.rim, palette.rimI);
    rim.position.set(-5, 7, -8);
    this.group.add(rim);
  }

  add3(
    asset: Asset3D,
    pos: V3,
    opts: {
      rot?: V3;
      scale?: number | V3;
      timeOffset?: number;
      timeScale?: number;
      updateOverride?: (asset: Asset3D, frame: number, u: number, t: number) => void;
    } = {},
  ): Asset3D {
    asset.g.position.set(...pos);
    if (opts.rot) asset.g.rotation.set(...opts.rot);
    if (typeof opts.scale === "number") asset.g.scale.setScalar(opts.scale);
    else if (opts.scale) asset.g.scale.set(...opts.scale);
    this.group.add(asset.g);
    const off = opts.timeOffset ?? 0;
    const ts = opts.timeScale ?? 1;
    this.updaters.push((frame, u, t) => {
      if (opts.updateOverride) opts.updateOverride(asset, frame, u, t);
      else asset.update(off + t * ts);
    });
    return asset;
  }

  spritePlane(id: string, height: number): THREE.Mesh {
    const meta = SPRITES[id];
    const width = height * (meta.w / meta.h);
    const geo = new THREE.PlaneGeometry(width, height);
    // Translate so the manifest pivot sits at the group origin.
    geo.translate((0.5 - meta.pivot[0]) * width, (meta.pivot[1] - 0.5) * height, 0);
    const mat = new THREE.MeshStandardMaterial({
      map: this.tex[id],
      transparent: false,
      alphaTest: 0.1,
      side: THREE.DoubleSide,
      roughness: 0.92,
      metalness: 0,
      emissive: "#FFFFFF",
      emissiveMap: this.tex[id],
      emissiveIntensity: 0.16,
    });
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = false;
    m.customDepthMaterial = new THREE.MeshDepthMaterial({
      depthPacking: THREE.RGBADepthPacking,
      map: this.tex[id],
      alphaTest: 0.1,
    });
    return m;
  }

  /** Static or gently moving 2D prop plane grounded in the 3D set. */
  prop2d(
    id: string,
    pos: V3,
    height: number,
    opts: { rotZ?: number; mirror?: boolean; bob?: number; sway?: number; fall?: [number, number] } = {},
  ): THREE.Group {
    const g = new THREE.Group();
    g.position.set(...pos);
    if (opts.mirror) g.scale.x = -1;
    const plane = this.spritePlane(id, height);
    g.add(plane);
    this.group.add(g);
    const baseY = pos[1];
    const baseX = pos[0];
    this.updaters.push((frame, u, t, camPos) => {
      g.rotation.y = Math.atan2(camPos.x - g.position.x, camPos.z - g.position.z);
      g.rotation.z = (opts.rotZ ?? 0) + (opts.sway ? Math.sin(t * 1.7) * opts.sway : 0);
      if (opts.fall) {
        const p = (u * 1.15) % 1;
        g.position.y = lerp(opts.fall[0], opts.fall[1], p);
        g.position.x = baseX + Math.sin(p * 9) * 0.16;
        g.rotation.z += Math.sin(p * 12) * 0.35;
      } else if (opts.bob) {
        g.position.y = baseY + Math.abs(Math.sin(t * 2.2)) * opts.bob;
      }
      void frame;
    });
    return g;
  }

  /** 2D character actor. Alternate pose assets from the manifest give a
   *  legible step cycle for run/march; the mid frame always shows the
   *  primary pose. Breathing, bob and lean keep standing poses alive. */
  actor(
    id: string,
    from: V3,
    to: V3,
    height: number,
    opts: {
      altId?: string;
      stepFrames?: number;
      mirror?: boolean;
      bobAmp?: number;
      bobHz?: number;
      lean?: number;
      breathe?: boolean;
      overlayLontar?: "utuh" | "hangus";
      mid: number;
    },
  ): THREE.Group {
    const g = new THREE.Group();
    const primary = this.spritePlane(id, height);
    g.add(primary);
    let alt: THREE.Mesh | null = null;
    if (opts.altId) {
      alt = this.spritePlane(opts.altId, height);
      alt.visible = false;
      g.add(alt);
    }
    if (opts.overlayLontar) {
      const lontarId = opts.overlayLontar === "hangus" ? "PROP_LONTAR_HANGUS_TEPI" : "PROP_LONTAR_BUNDLE_UTUH";
      const lontar = this.spritePlane(lontarId, height * 0.155);
      // Revisi 4: sprite lift tidak lagi membawa lontar gambar.
      // Overlay ini satu-satunya lontar, dipasang persis di titik
      // lontar sprite lama: pusat sprite (638,256) dari pivot
      // (384,960) = x 0.254h, y 0.704h; tangan kanan di (636,340)
      // menopang sisi bawah bundel. Ukuran 0.155h memberi lebar
      // 0.249h, sama dengan bundel sprite lama 0.252h.
      lontar.position.set(height * 0.254, height * 0.70, 0.035);
      lontar.rotation.z = -0.14;
      g.add(lontar);
    }
    this.group.add(g);
    const bobAmp = opts.bobAmp ?? 0.035;
    const bobHz = opts.bobHz ?? 1.6;
    this.updaters.push((frame, u, t, camPos) => {
      const p = lerp3(from, to, glide(u));
      const bob = Math.abs(Math.sin(t * Math.PI * 2 * bobHz)) * bobAmp;
      g.position.set(p[0], p[1] + bob, p[2]);
      g.rotation.y = Math.atan2(camPos.x - p[0], camPos.z - p[2]);
      g.rotation.z = (opts.lean ?? 0) + Math.sin(t * Math.PI * 2 * bobHz) * 0.012;
      const breathe = opts.breathe === false ? 1 : 1 + 0.008 * Math.sin(t * 2.1);
      g.scale.set((opts.mirror ? -1 : 1) * breathe, breathe, 1);
      if (alt) {
        const step = Math.floor((frame - opts.mid) / (opts.stepFrames ?? 7));
        const showAlt = Math.abs(step % 2) === 1;
        primary.visible = !showAlt;
        alt.visible = showAlt;
      }
    });
    return g;
  }

  pointLight(pos: V3, color: string, intensity: number, distance = 10): void {
    const light = new THREE.PointLight(color, intensity, distance, 1.8);
    light.position.set(...pos);
    this.group.add(light);
    this.updaters.push((_frame, _u, t) => {
      light.intensity = intensity * (0.88 + 0.12 * Math.sin(t * 9.1) + 0.05 * Math.sin(t * 23.7));
    });
  }
}

const buildShot = (shot: ShotDef, tex: TexMap): BuiltShot => {
  const mid = shot.mid;
  let palette = PALETTES.smoke;
  let camFrom: V3 = [0, 2.7, 8.6];
  let camTo: V3 = [0, 2.6, 7.8];
  let targetFrom: V3 = [0, 2.0, -1];
  let targetTo: V3 = [0, 2.0, -1];
  let fov = 35;
  let b: ShotBuilder;

  switch (shot.id) {
    case "01": {
      palette = PALETTES.smoke;
      b = new ShotBuilder(tex, palette);
      b.add3(makeBangunanPuri(), [0.7, 0, -3.9], { scale: 1.0, rot: [0, -0.12, 0] });
      b.add3(makeKelapa(4.8, 3), [-2.5, 0, -1.8], { scale: 1.05, timeOffset: 0.4 });
      b.add3(makeApi(1.4), [-1.55, 0, 0.15], { timeOffset: 0.7 });
      b.add3(makeApi(1.2), [1.7, 0, -0.55], { timeOffset: 2.1 });
      b.add3(makeAsap(1.0, true), [1.15, 1.2, -2.6], { timeOffset: 1.2 });
      b.add3(makeMejaTulis(), [0, 0, 1.15], { scale: 1.15, rot: [0, 0.08, 0], timeOffset: 0.5 });
      const lontar = b.add3(makeLontarBundle({ charred: true, scale: 1.5 }), [0, 0.76, 1.3], {
        rot: [-0.3, -0.08, 0.05],
      });
      b.updaters.push((_f, u, t) => {
        lontar.g.position.y = 0.76 + Math.sin(t * 1.4) * 0.018;
        lontar.g.rotation.z = 0.05 + Math.sin(t * 0.9) * 0.012;
        void u;
      });
      b.pointLight([-1.6, 1.4, 0.4], "#FF8A30", 22, 11);
      camFrom = [-0.35, 2.75, 8.4]; camTo = [0.1, 2.55, 7.3];
      targetFrom = [0, 1.95, 0.2]; targetTo = [0, 1.9, 0.45];
      break;
    }
    case "02": {
      palette = PALETTES.dusk;
      b = new ShotBuilder(tex, palette);
      b.add3(makeBangunanPuri(), [2.5, 0, -4.2], { scale: 0.92, rot: [0, -0.2, 0] });
      b.add3(makeApi(1.1), [2.0, 0, -0.9], { timeOffset: 1.8 });
      b.add3(makeAsap(0.8, true), [2.1, 1.0, -2.8], { timeOffset: 0.6 });
      const vision = b.add3(makeIbukotaMajapahit(), [0, 1.05, -2.3], { scale: 0.62, timeOffset: 0.8 });
      b.updaters.push((_f, u, t) => {
        const s = lerp(0.66, 0.74, glide(u));
        vision.g.scale.setScalar(s);
        vision.g.position.y = 0.90 + glide(u) * 0.12 + Math.sin(t * 0.9) * 0.025;
      });
      b.add3(makeMejaTulis(), [0, 0, 1.2], { scale: 1.15, rot: [0, 0.06, 0], timeOffset: 0.4 });
      b.add3(makeLontarBundle({ charred: true, scale: 1.5 }), [0, 0.76, 1.36], { rot: [-0.3, -0.08, 0.05] });
      b.pointLight([1.9, 1.2, -0.4], "#FF8A30", 14, 9);
      camFrom = [0.25, 2.8, 8.2]; camTo = [-0.1, 2.65, 7.25];
      targetFrom = [0, 2.05, -0.2]; targetTo = [0, 2.1, -0.35];
      break;
    }
    case "03": {
      palette = PALETTES.smoke;
      b = new ShotBuilder(tex, palette);
      b.add3(makeBangunanPuri(), [-2.7, 0, -4.3], { scale: 0.95, rot: [0, 0.14, 0] });
      b.add3(makeGerbangCandiBentar(), [-0.35, 0, -2.75], { scale: 1.06 });
      b.add3(makeGudangMesiu(), [2.55, 0, -3.25], { scale: 0.74, rot: [0, -0.18, 0] });
      b.add3(makeKelapa(4.7, 7), [-2.65, 0, -1.2], { timeOffset: 1.1 });
      b.add3(makePanji(3.2), [-1.95, 0, -0.9], { timeOffset: 0.7 });
      b.add3(makeAsap(0.75, true), [1.9, 1.5, -3.8], { timeOffset: 2.0 });
      b.actor("CHAR_KNIL_MARCH", [-1.15, 0, 0.75], [-0.3, 0, 0.75], 2.55, { altId: "CHAR_KNIL_WALK", stepFrames: 8, bobAmp: 0.045, bobHz: 1.25, mid });
      b.actor("CHAR_KNIL_MARCH", [-0.35, 0, -0.05], [0.5, 0, -0.05], 2.4, { altId: "CHAR_KNIL_WALK", stepFrames: 8, bobAmp: 0.04, bobHz: 1.25, mid: mid + 4 });
      b.actor("CHAR_PENJAGA_PURI_STAND", [0.88, 0, 0.25], [0.88, 0, 0.25], 2.4, { bobAmp: 0.012, bobHz: 0.55, mid });
      camFrom = [-0.65, 2.75, 8.7]; camTo = [0.35, 2.65, 8.25];
      targetFrom = [-0.25, 2.0, -0.8]; targetTo = [0.25, 2.0, -0.8];
      break;
    }
    case "04": {
      palette = PALETTES.smoke;
      b = new ShotBuilder(tex, palette);
      b.add3(makeGerbangCandiBentar(), [-2.8, 0, -3.8], { scale: 0.9 });
      b.add3(makeBangunanPuri(), [2.9, 0, -4.4], { scale: 0.92, rot: [0, -0.16, 0] });
      b.add3(makeGudangMesiu(), [0.35, 0, -2.65], { scale: 1.08 });
      b.add3(makeKelapa(4.6, 11), [-2.45, 0, -1.4], { timeOffset: 0.3 });
      const blast = b.add3(makeLedakanMesiu(1.18), [0.35, 0.15, -1.15], {
        updateOverride: (asset, _frame, u, t) => {
          const grow = 0.62 + glide(clamp01(u * 1.45)) * 0.55;
          asset.g.scale.setScalar(grow);
          asset.update(0.32 + Math.max(0, t - 0.28) * 0.72);
        },
      });
      void blast;
      b.add3(makeApi(0.95), [-1.55, 0, -0.9], { timeOffset: 2.4 });
      b.add3(makeAsap(1.05, true), [0.9, 1.7, -2.2], { timeOffset: 0.9 });
      b.add3(makeAbuDebu(0.7), [1.45, 0, -0.35], { timeOffset: 0.7 });
      b.actor("CHAR_PENJAGA_PURI_RUN", [1.1, 0, 1.15], [-1.1, 0, 1.15], 2.65, {
        altId: "CHAR_PENJAGA_PURI_WALK", stepFrames: 6, mirror: true, bobAmp: 0.075, bobHz: 2.0, lean: -0.045, mid,
      });
      b.pointLight([0.35, 1.8, -0.2], "#FF7A28", 34, 13);
      camFrom = [0, 2.65, 7.5]; camTo = [0.15, 2.85, 8.9];
      targetFrom = [0.2, 1.95, -1.1]; targetTo = [0.1, 2.05, -1.2];
      break;
    }
    case "05": {
      palette = PALETTES.smoke;
      b = new ShotBuilder(tex, palette);
      b.add3(makeKoridorPuriTerbakar(), [0, 0, -2.0], { scale: 1.12, timeOffset: 0.8 });
      b.add3(makeApi(1.05), [-1.85, 0, 0.55], { timeOffset: 1.3 });
      b.add3(makeApi(0.95), [1.9, 0, -0.25], { timeOffset: 2.8 });
      b.actor("CHAR_BRANDES_RUN", [-1.2, 0, 1.05], [0.95, 0, 1.05], 2.65, {
        altId: "CHAR_BRANDES_WALK", stepFrames: 6, bobAmp: 0.08, bobHz: 2.15, lean: 0.04, mid,
      });
      b.actor("CHAR_PENJAGA_PURI_RUN", [1.15, 0, -0.95], [-1.3, 0, -0.95], 1.9, {
        altId: "CHAR_PENJAGA_PURI_WALK", stepFrames: 6, mirror: true, bobAmp: 0.055, bobHz: 1.9, lean: -0.04, mid: mid + 3,
      });
      b.pointLight([0, 1.7, 0.8], "#FF8A30", 26, 11);
      camFrom = [-0.55, 2.7, 8.15]; camTo = [0.55, 2.62, 7.9];
      targetFrom = [-0.25, 2.0, -0.6]; targetTo = [0.25, 2.0, -0.6];
      break;
    }
    case "06": {
      palette = PALETTES.interior;
      b = new ShotBuilder(tex, palette);
      b.add3(makeRuangPerpustakaanPuri(), [0, 0, -2.35], { scale: 1.26, timeOffset: 0.6 });
      b.add3(makeRakLontar(19), [2.15, 0, 0.15], { scale: 0.94, rot: [0, -0.16, 0] });
      b.add3(makeApi(1.1), [-1.8, 0, 1.05], { timeOffset: 1.4 });
      b.add3(makeAsap(0.72, true), [-1.85, 0.9, 0.2], { timeOffset: 0.8 });
      b.add3(makeLampuMinyak(0.9), [1.25, 0, 1.35], { timeOffset: 0.5 });
      b.actor("CHAR_BRANDES_RUN", [-1.25, 0, 0.85], [-0.05, 0, 0.85], 2.65, {
        altId: "CHAR_BRANDES_WALK", stepFrames: 6, bobAmp: 0.07, bobHz: 2.0, lean: 0.035, mid,
      });
      b.pointLight([-1.7, 1.5, 1.1], "#FF8A30", 20, 10);
      camFrom = [-0.35, 2.75, 8.7]; camTo = [0.1, 2.62, 7.85];
      targetFrom = [-0.25, 2.0, -0.7]; targetTo = [0, 2.0, -0.55];
      break;
    }
    case "07": {
      palette = PALETTES.interior;
      b = new ShotBuilder(tex, palette);
      b.add3(makeRuangPerpustakaanPuri(), [0, 0, -2.5], { scale: 1.18, timeOffset: 1.0 });
      b.add3(makeRakLontar(23, true), [-2.25, 0, -0.15], { scale: 0.98, rot: [0, 0.14, 0] });
      b.add3(makeRakLontar(29), [2.25, 0, -0.15], { scale: 0.98, rot: [0, -0.14, 0] });
      b.add3(makeApi(1.15), [-1.7, 0, -1.0], { timeOffset: 0.9 });
      b.add3(makeAsap(0.9, true), [-1.35, 1.45, -2.0], { timeOffset: 1.5 });
      b.prop2d("PROP_DAUN_LONTAR_TULIS", [-1.45, 3.1, 0.55], 0.42, { fall: [3.25, 0.55], rotZ: 0.15 });
      b.actor("CHAR_KNIL_STAND", [-1.45, 0, 0.1], [-1.45, 0, 0.1], 1.95, { bobAmp: 0.01, bobHz: 0.5, mid });
      b.actor("CHAR_KNIL_STAND", [1.45, 0, 0.1], [1.45, 0, 0.1], 1.95, { bobAmp: 0.01, bobHz: 0.5, mid });
      b.actor("CHAR_BRANDES_CARRY", [0, 0, 0.85], [0, 0, 0.85], 2.95, { bobAmp: 0.025, bobHz: 0.85, mid });
      b.pointLight([-1.6, 1.6, -0.4], "#FF8A30", 22, 11);
      camFrom = [0.25, 2.8, 8.8]; camTo = [-0.05, 2.65, 7.8];
      targetFrom = [0, 2.05, -0.6]; targetTo = [0, 2.02, -0.35];
      break;
    }
    case "08": {
      palette = PALETTES.interior;
      b = new ShotBuilder(tex, palette);
      b.add3(makeRuangPerpustakaanPuri(), [-0.35, 0, -2.65], { scale: 1.28, timeOffset: 1.6 });
      b.add3(makeRakLontar(31, true), [-2.3, 0, -0.1], { scale: 1.0, rot: [0, 0.15, 0] });
      b.add3(makeRakLontar(37), [2.3, 0, -0.1], { scale: 1.0, rot: [0, -0.15, 0] });
      b.add3(makeApi(1.35), [-1.8, 0, -0.4], { timeOffset: 1.9 });
      b.add3(makeAsap(0.95, true), [-1.45, 1.5, -1.7], { timeOffset: 0.7 });
      b.add3(makeAbuDebu(0.55), [-1.75, 0, -0.75], { timeOffset: 1.1 });
      b.prop2d("PROP_DAUN_LONTAR_TULIS", [-1.55, 3.2, 0.65], 0.44, { fall: [3.35, 0.6], rotZ: -0.1 });
      b.actor("CHAR_BRANDES_CARRY", [-0.95, 0, 0.9], [0.7, 0, 0.9], 2.9, { bobAmp: 0.055, bobHz: 1.35, lean: 0.025, mid });
      b.pointLight([-1.8, 1.7, 0.2], "#FF8A30", 26, 12);
      camFrom = [-0.55, 2.78, 8.65]; camTo = [0.45, 2.66, 8.15];
      targetFrom = [-0.3, 2.02, -0.65]; targetTo = [0.3, 2.02, -0.55];
      break;
    }
    case "09": {
      palette = PALETTES.interior;
      b = new ShotBuilder(tex, palette);
      b.add3(makeRuangPerpustakaanPuri(), [0, 0, -2.6], { scale: 1.28, timeOffset: 2.0 });
      b.add3(makeRakLontar(41), [2.25, 0, -0.2], { scale: 1.0, rot: [0, -0.15, 0] });
      b.add3(makeLontarStack(), [-2.05, 0, 0.35], { scale: 0.95, rot: [0, 0.18, 0] });
      b.add3(makeApi(0.58), [-2.15, 0, -1.55], { timeOffset: 2.6 });
      b.add3(makeAsap(0.68, true), [-1.7, 1.25, -2.1], { timeOffset: 1.9 });
      b.add3(makeLampuMinyak(1.0), [1.35, 0, 1.35], { timeOffset: 0.9 });
      b.actor("CHAR_BRANDES_LIFT", [-0.32, 0, 0.85], [-0.32, 0.06, 0.85], 2.95, {
        bobAmp: 0.018, bobHz: 0.65, overlayLontar: "hangus", mid,
      });
      b.pointLight([0.65, 2.7, 1.6], "#FFD9A0", 16, 9);
      camFrom = [0.3, 2.82, 8.75]; camTo = [-0.05, 2.68, 7.7];
      targetFrom = [0, 2.08, -0.55]; targetTo = [-0.05, 2.12, -0.3];
      break;
    }
    case "10": {
      palette = PALETTES.day;
      b = new ShotBuilder(tex, palette);
      b.add3(makeIbukotaMajapahit(), [0, 0, -3.65], { scale: 1.04, timeOffset: 0.7 });
      b.add3(makeBalaiMajapahit(), [2.65, 0, -3.15], { scale: 0.82, rot: [0, -0.14, 0], timeOffset: 1.2 });
      b.add3(makeBeringin(13), [-2.75, 0, -1.55], { scale: 0.92, timeOffset: 0.5 });
      b.add3(makePanji(3.35), [2.15, 0, -0.75], { timeOffset: 1.0 });
      b.add3(makeYearPlate("1365"), [0.66, 0, -0.35], { scale: 0.7, rot: [0, -0.1, 0] });
      b.add3(makeAsap(0.52, false), [1.85, 0.75, -1.65], { timeOffset: 1.4 });
      b.add3(makeMejaTulis(), [-0.45, 0, 1.55], { scale: 1.02, rot: [0, 0.08, 0], timeOffset: 0.8 });
      b.actor("CHAR_RAJA_MAJAPAHIT_STAND", [1.12, 0, -1.35], [1.12, 0, -1.35], 1.85, { bobAmp: 0.01, bobHz: 0.5, mid });
      b.actor("CHAR_PRAPANCA_WRITE", [-0.55, 0, 0.72], [-0.55, 0, 0.72], 2.85, { bobAmp: 0.014, bobHz: 1.15, lean: 0.012, mid });
      camFrom = [0.35, 2.82, 8.8]; camTo = [-0.1, 2.66, 7.8];
      targetFrom = [0, 2.02, -0.7]; targetTo = [-0.15, 2.0, -0.35];
      break;
    }
    case "11a": {
      palette = PALETTES.day;
      b = new ShotBuilder(tex, palette);
      b.add3(makeIbukotaMajapahit(), [0, 0, -3.85], { scale: 1.06, timeOffset: 1.5 });
      b.add3(makeBeringin(17), [2.75, 0, -1.7], { scale: 0.9, timeOffset: 1.0 });
      b.add3(makePanji(3.35), [-2.1, 0, -0.85], { timeOffset: 0.4 });
      b.add3(makeYearPlate("1365"), [0.6, 0, -0.85], { scale: 0.76, rot: [0, -0.06, 0] });
      b.add3(makeAsap(0.5, false), [-1.65, 0.7, -1.8], { timeOffset: 0.9 });
      b.actor("CHAR_PRAPANCA_LIFT", [-0.55, 0, 0.82], [-0.55, 0.04, 0.82], 2.8, {
        bobAmp: 0.016, bobHz: 0.6, overlayLontar: "utuh", mid,
      });
      camFrom = [0.18, 2.78, 8.55]; camTo = [0, 2.68, 7.95];
      targetFrom = [0, 2.05, -0.65]; targetTo = [0, 2.05, -0.5];
      break;
    }
    case "11b": {
      palette = PALETTES.dusk;
      b = new ShotBuilder(tex, palette);
      b.add3(makePondokPenyalin(), [0.72, 0, -4.0], { scale: 1.02, rot: [0, -0.1, 0], timeOffset: 0.8 });
      b.add3(makePisang(9), [-2.55, 0, -1.45], { scale: 1.05, timeOffset: 0.6 });
      b.add3(makeYearPlate("1740"), [0.32, 0, -0.85], { scale: 0.72, rot: [0, -0.06, 0] });
      b.add3(makeLontarStack(), [2.15, 0, 0.25], { scale: 0.88, rot: [0, -0.16, 0] });
      b.actor("CHAR_ARTHA_LIFT", [-0.58, 0, 0.82], [-0.58, 0.04, 0.82], 2.8, {
        bobAmp: 0.016, bobHz: 0.6, overlayLontar: "utuh", mid,
      });
      b.actor("CHAR_BRANDES_STAND", [1.0, 0, 0.25], [1.0, 0, 0.25], 2.2, { bobAmp: 0.012, bobHz: 0.55, mid });
      camFrom = [0, 2.68, 7.95]; camTo = [0.22, 2.82, 8.65];
      targetFrom = [0, 2.05, -0.5]; targetTo = [0.05, 2.02, -0.7];
      break;
    }
    case "13": {
      palette = PALETTES.dusk;
      b = new ShotBuilder(tex, palette);
      b.add3(makePondokPenyalin(), [1.05, 0, -4.3], { scale: 0.98, rot: [0, -0.1, 0], timeOffset: 1.3 });
      b.add3(makePisang(15), [2.6, 0, -1.35], { scale: 1.08, timeOffset: 1.0 });
      b.add3(makeYearPlate("1740"), [0.98, 0, -0.75], { scale: 0.66, rot: [0, -0.12, 0] });
      b.add3(makeLontarStack(), [2.05, 0, 0.35], { scale: 0.92, rot: [0, -0.15, 0] });
      b.add3(makeMejaTulis(), [-0.25, 0, 1.58], { scale: 1.06, rot: [0, 0.07, 0], timeOffset: 1.1 });
      b.add3(makeLampuMinyak(0.95), [-1.55, 0, 1.35], { timeOffset: 0.7 });
      b.actor("CHAR_ARTHA_WRITE", [-0.48, 0, 0.72], [-0.48, 0, 0.72], 2.8, { bobAmp: 0.014, bobHz: 1.2, lean: 0.012, mid });
      b.pointLight([-1.25, 1.35, 1.7], "#FFB060", 15, 9);
      camFrom = [0.35, 2.85, 8.9]; camTo = [-0.08, 2.68, 7.85];
      targetFrom = [0, 2.02, -0.7]; targetTo = [-0.1, 2.0, -0.35];
      break;
    }
    case "14": {
      palette = PALETTES.dusk;
      b = new ShotBuilder(tex, palette);
      b.add3(makePondokPenyalin(), [0.55, 0, -4.3], { scale: 1.0, rot: [0, -0.08, 0], timeOffset: 1.8 });
      b.add3(makePisang(21), [-2.65, 0, -1.5], { scale: 1.02, timeOffset: 1.4 });
      b.add3(makeYearPlate("1365"), [-0.85, 0, -0.6], { scale: 0.7, rot: [0, 0.1, 0] });
      b.add3(makeYearPlate("1740"), [0.22, 0, -0.6], { scale: 0.7, rot: [0, -0.08, 0] });
      b.add3(makeLontarStack(), [-2.05, 0, 0.45], { scale: 0.82, rot: [0, 0.16, 0] });
      b.actor("CHAR_ARTHA_LIFT", [0.76, 0, 1.05], [0.76, 0.04, 1.05], 2.35, {
        bobAmp: 0.016, bobHz: 0.6, overlayLontar: "utuh", mid,
      });
      camFrom = [-0.55, 2.78, 8.65]; camTo = [0.45, 2.7, 8.2];
      targetFrom = [-0.35, 2.02, -0.6]; targetTo = [0.3, 2.02, -0.55];
      break;
    }
    case "15": {
      palette = PALETTES.map;
      b = new ShotBuilder(tex, palette);
      b.add3(makePanelPetaNusantara(), [0, 0.2, -1.65], { scale: 1.03, timeOffset: 1.15, timeScale: 0.82 });
      b.add3(makeMejaTulis(), [0.45, 0, 1.05], { scale: 1.6, rot: [0, 0.06, 0], timeOffset: 0.6 });
      b.add3(makeLontarStack(), [1.12, 0, 0.95], { scale: 1.25, rot: [0, -0.14, 0] });
      b.add3(makeLampuMinyak(0.9), [-1.85, 0, 1.25], { timeOffset: 0.8 });
      b.pointLight([-1.55, 1.5, 1.6], "#FFC080", 13, 9);
      camFrom = [-0.55, 2.95, 8.65]; camTo = [0.5, 2.85, 8.05];
      targetFrom = [-0.2, 2.62, -1.2]; targetTo = [0.2, 2.58, -1.2];
      fov = 35;
      break;
    }
    case "16": {
      palette = PALETTES.day;
      b = new ShotBuilder(tex, palette);
      b.add3(makeIbukotaMajapahit(), [0, 0, -4.6], { scale: 0.98, timeOffset: 2.1 });
      b.add3(makeBalaiMajapahit(), [0, 0, -3.05], { scale: 1.04, timeOffset: 0.9 });
      b.add3(makeBeringin(23), [-2.8, 0, -1.65], { scale: 0.9, timeOffset: 1.2 });
      b.add3(makePanji(3.45), [-2.05, 0, -0.75], { timeOffset: 0.5 });
      b.add3(makePanji(3.45), [2.05, 0, -0.75], { timeOffset: 1.7 });
      b.add3(makeGamelan(), [-0.92, 0, 1.15], { scale: 0.68, rot: [0, 0.18, 0], timeOffset: 0.7 });
      b.add3(makeAsap(0.55, false), [1.7, 0.7, -1.35], { timeOffset: 1.1 });
      b.prop2d("PROP_PAYUNG_KEBESARAN_RAJA", [0.68, 0, 0.35], 2.8, { sway: 0.008 });
      b.actor("CHAR_RAJA_MAJAPAHIT_STAND", [-0.12, 0, 0.82], [-0.12, 0, 0.82], 2.95, { bobAmp: 0.014, bobHz: 0.55, mid });
      camFrom = [0.3, 2.85, 8.85]; camTo = [-0.05, 2.7, 7.8];
      targetFrom = [0, 2.08, -0.7]; targetTo = [0, 2.08, -0.4];
      break;
    }
    case "17": {
      palette = PALETTES.dawn;
      b = new ShotBuilder(tex, palette);
      b.add3(makeBangunanPuri(), [0.75, 0, -3.55], { scale: 1.06, rot: [0, -0.12, 0] });
      b.add3(makeKelapa(4.8, 29), [-2.55, 0, -1.65], { scale: 1.04, timeOffset: 0.9 });
      b.add3(makeLontarStack(), [2.15, 0, 0.15], { scale: 0.9, rot: [0, -0.16, 0] });
      b.add3(makeAsap(0.78, true), [1.35, 1.15, -2.55], { timeOffset: 2.2 });
      b.add3(makeAbuDebu(0.6), [1.8, 0, -0.65], { timeOffset: 1.4 });
      b.actor("CHAR_BRANDES_LIFT", [-0.3, 0, 0.88], [-0.3, 0.07, 0.88], 2.95, {
        bobAmp: 0.016, bobHz: 0.58, overlayLontar: "hangus", mid,
      });
      b.pointLight([0.7, 2.8, 1.7], "#FFD9A0", 15, 9);
      camFrom = [0.35, 2.82, 8.8]; camTo = [-0.02, 2.7, 7.75];
      targetFrom = [0, 2.06, -0.65]; targetTo = [-0.05, 2.12, -0.35];
      break;
    }
    case "18": {
      palette = PALETTES.map;
      b = new ShotBuilder(tex, palette);
      b.add3(makePanelPetaNusantara(), [0, 0.12, -1.7], { scale: 1.05, timeOffset: 3.4, timeScale: 0.62 });
      b.add3(makeLampuMinyak(0.9), [1.9, 0, 1.25], { timeOffset: 1.2 });
      b.add3(makeMejaTulis(), [-0.2, 0, 1.9], { scale: 1.05, rot: [0, -0.05, 0], timeOffset: 1.0 });
      b.pointLight([1.65, 1.5, 1.6], "#FFC080", 13, 9);
      camFrom = [-0.5, 2.9, 8.55]; camTo = [0.42, 2.8, 7.95];
      targetFrom = [-0.18, 2.55, -1.25]; targetTo = [0.18, 2.5, -1.25];
      fov = 35;
      break;
    }
    case "19": {
      palette = PALETTES.modern;
      b = new ShotBuilder(tex, palette);
      b.add3(makeRuangPerpusnas(), [-0.32, 0, -2.35], { scale: 1.36, timeOffset: 0.8 });
      b.add3(makeAbuDebu(0.32), [-1.8, 0, 0.1], { timeOffset: 2.0 });
      b.actor("CHAR_PUSTAKAWAN_WELCOME", [0.88, 0, 0.82], [0.88, 0, 0.82], 2.35, { bobAmp: 0.016, bobHz: 0.62, mid });
      b.pointLight([-0.2, 3.1, 1.4], "#FFE8B0", 14, 10);
      camFrom = [0.3, 2.85, 8.85]; camTo = [0.02, 2.72, 7.8];
      targetFrom = [0.05, 2.05, -0.85]; targetTo = [0, 2.05, -0.65];
      break;
    }
    default: {
      b = new ShotBuilder(tex, palette);
      break;
    }
  }

  // Revisi 4: shot yang sudah lolos revisi 3 (S03/S04/S07/S16)
  // mempertahankan kamera revisi 3 persis. Shot gagal memakai
  // kamera sedikit lebih dekat dan target lebih turun: subjek
  // naik sehingga subtitle zona 72 persen jatuh di kaki/tanah,
  // dan bidang kosong atas/bawah terpotong.
  const passed = shot.id === "03" || shot.id === "04" || shot.id === "07" || shot.id === "16";
  const camScale = passed ? 1.06 : 1.0;
  const lift = palette === PALETTES.map ? 0.16 : passed ? 0.22 : 0.3;
  return {
    group: b.group,
    palette,
    camFrom: [camFrom[0], camFrom[1], camFrom[2] * camScale],
    camTo: [camTo[0], camTo[1], camTo[2] * camScale],
    targetFrom: [targetFrom[0], targetFrom[1] - lift, targetFrom[2]],
    targetTo: [targetTo[0], targetTo[1] - lift, targetTo[2]],
    fov,
    update: (frame, u, t, camPos) => {
      for (const fn of b.updaters) fn(frame, u, t, camPos);
    },
  };
};

const Inner: React.FC<{ tex: TexMap }> = ({ tex }) => {
  const frame = useCurrentFrame();
  const shot = shotAt(frame);
  // Build all 19 shot groups once and toggle visibility. Unmounting a
  // shot group would let R3F dispose geometry/material/texture, and
  // assetlib3d shares cached canvas textures across builders, so a
  // disposed shared texture could break later shots in a full render.
  const builtAll = useMemo(() => SHOTS.map((s) => buildShot(s, tex)), [tex]);
  const activeIndex = SHOTS.indexOf(shot);
  const built = builtAll[activeIndex];
  const { camera, scene } = useThree();
  builtAll.forEach((b, i) => {
    b.group.visible = i === activeIndex;
  });
  const u = (frame - shot.a) / Math.max(1, shot.b - shot.a);
  const t = (frame - shot.a) / FPS;
  const camPos = new THREE.Vector3(...lerp3(built.camFrom, built.camTo, glide(u)));
  const target = new THREE.Vector3(...lerp3(built.targetFrom, built.targetTo, glide(u)));
  const cam = camera as THREE.PerspectiveCamera;
  cam.fov = built.fov;
  cam.position.copy(camPos);
  cam.lookAt(target);
  cam.updateProjectionMatrix();
  scene.background = new THREE.Color(built.palette.bg);
  scene.fog = new THREE.Fog(built.palette.bg, 15, 34);
  built.update(frame, u, t, camPos);
  return (
    <>
      {builtAll.map((b, i) => (
        <primitive key={SHOTS[i].id} object={b.group} />
      ))}
    </>
  );
};

const WordSub: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const w = WORDS.find(([s, e]) => t >= s && t < e);
  if (!w) return null;
  const word = w[2].replace(/[,?.]+$/, "");
  const size = Math.min(96, Math.floor(500 / (Math.max(word.length, 1) * 0.6)));
  const stroke = Math.max(4, Math.round(size * 0.055));
  const drop = Math.max(5, Math.round(size * 0.075));
  return (
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1340, pointerEvents: "none", zIndex: 10 }}>
      <div style={{
        color: "#FFFFFF", textAlign: "center", maxWidth: 1020, padding: "0 16px", whiteSpace: "nowrap",
        fontFamily: '"Poppins", sans-serif', fontWeight: 800, fontSize: size, lineHeight: 1.08, letterSpacing: 1,
        WebkitTextStroke: `${stroke}px #0B0B0B`, paintOrder: "stroke fill",
        textShadow: `${drop}px ${drop}px 0 #0B0B0B`,
      }}>
        {word}
      </div>
    </AbsoluteFill>
  );
};

const PlaceLabel: React.FC = () => {
  const f = useCurrentFrame();
  if (f > 134) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 10 }}>
      <div style={{
        position: "absolute", top: 90, left: 0, right: 0, textAlign: "center",
        color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        fontSize: 40, letterSpacing: 8,
        WebkitTextStroke: "3px #0B0B0B", paintOrder: "stroke fill",
        textShadow: "4px 4px 0 #0B0B0B",
      }}>
        LOMBOK • 1894
      </div>
    </AbsoluteFill>
  );
};

const ClosingOverlay: React.FC = () => {
  const f = useCurrentFrame();
  if (f < 1827) return null;
  const qOpacity = clamp01((f - 1951) / 20);
  const base: React.CSSProperties = {
    position: "absolute", left: 0, right: 0, textAlign: "center", color: "#FFFFFF",
    fontFamily: '"Poppins", sans-serif', fontWeight: 800, opacity: qOpacity,
    paintOrder: "stroke fill",
  };
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 11 }}>
      <div style={{ ...base, top: 1400, fontSize: 40, lineHeight: 1.25, padding: "0 60px", WebkitTextStroke: "3px #0B0B0B", textShadow: "4px 4px 0 #0B0B0B" }}>
        Kitab atau naskah apa lagi yang pantas diselamatkan?
      </div>
      <div style={{ ...base, top: 1580, fontSize: 64, lineHeight: 1.2, padding: "0 40px", WebkitTextStroke: "6px #0B0B0B", textShadow: "7px 7px 0 #0B0B0B" }}>
        Tulis di komentar.
      </div>
      <div style={{ ...base, top: 1750, fontSize: 96, letterSpacing: 10, WebkitTextStroke: "8px #0B0B0B", textShadow: "10px 10px 0 #0B0B0B" }}>
        INFOIN AJA
      </div>
    </AbsoluteFill>
  );
};

export const NagarakretagamaPhase6: React.FC = () => {
  const [tex, setTex] = useState<TexMap | null>(null);
  const [handle] = useState(() => delayRender("Loading Phase 6 manifest PNG assets and Poppins font"));
  useEffect(() => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        continueRender(handle);
      }
    };
    Promise.all([loadTextures(), document.fonts.load('800 100px "Poppins"')])
      .then(([loaded]) => {
        setTex(loaded);
        finish();
      })
      .catch(finish);
    return () => {
      done = true;
    };
  }, [handle]);
  return (
    <AbsoluteFill style={{ background: "#C9BBA6" }}>
      {tex ? (
        <ThreeCanvas
          width={1080}
          height={1920}
          shadows
          gl={{ antialias: true, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.04 }}
          camera={{ fov: 40, near: 0.1, far: 120 }}
        >
          <Inner tex={tex} />
        </ThreeCanvas>
      ) : null}
      <WordSub />
      <PlaceLabel />
      <ClosingOverlay />
    </AbsoluteFill>
  );
};
