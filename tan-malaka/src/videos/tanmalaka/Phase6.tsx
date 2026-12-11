// Phase6.tsx - ASSET-FIRST Phase 6 production composition for
// Tan Malaka (INFOIN AJA). Built only from manifest assets:
// 2D PNG characters/props from public/phase6-assets (copies of
// assets/characters_2d and assets/props_2d, originals untouched) and
// 3D/VFX geometry builders from assetlib3d.ts. Old cartoon-3D style,
// character V3 without glasses. Frame table LOCKED: 30 fps,
// 1080x1920, 2220 frames (VO 73.20 s + CTA tail 24 frames).
// Subtitles Full Ricks: one word at a time near 72 percent from top,
// Poppins ExtraBold, white with thick black outline, no pill, word
// timing exactly from Whisper with script spelling corrections
// (berpindah, diam-diam, Selopanggung, Kediri, Soekarno).
// Place label only at the start. No shooting scene. No em dash,
// no en dash. Rendered in GitHub Actions only, never on the VM.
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
  makeAsapTM,
  makeAbuTM,
  makeBenderaMerahPutih,
  makeBukuRepublik,
  makeDesaSelopanggung,
  makeGerobakBatuBara,
  makeKabutTM,
  makeKelapaTM,
  makeKilauMedali,
  makeKoper,
  makeMakam,
  makeMejaKerja1940,
  makePanelPetaRute,
  makePanggungOrasi,
  makePelabuhanKapal,
  makePelatNamaTanMalaka,
  makeRuangPenjara,
  makeRuangTulisKanton,
  makeRumahGadang,
  makeTambangBayah,
  makeYearPlateTM,
} from "./assetlib3d";

export const PHASE6_FRAMES = 2220;
const FPS = 30;

// Whisper word timing [start s, end s, word], 126 display words from
// 128 Whisper words (diam + -diam merged twice into diam-diam).
const WORDS: Array<[number, number, string]> = [
  [0.00, 0.64, "Pahlawan"],
  [0.64, 1.00, "ini"],
  [1.00, 1.82, "dibunuh"],
  [1.82, 2.28, "tentara"],
  [2.28, 2.70, "negaranya"],
  [2.70, 3.08, "sendiri,"],
  [3.46, 4.02, "dan"],
  [4.02, 4.70, "kuburannya"],
  [4.70, 5.40, "hilang"],
  [5.40, 5.70, "selama"],
  [5.70, 6.22, "58"],
  [6.22, 6.80, "tahun."],
  [7.74, 8.50, "Namanya"],
  [8.50, 8.72, "Tan"],
  [8.72, 9.12, "Malaka,"],
  [9.72, 10.18, "lahir"],
  [10.18, 10.32, "di"],
  [10.32, 10.52, "Sumatra"],
  [10.52, 10.92, "Barat"],
  [10.92, 11.30, "tahun"],
  [11.30, 12.74, "1897."],
  [13.72, 14.18, "Tahun"],
  [14.18, 15.26, "1925"],
  [15.26, 16.02, "saat"],
  [16.02, 16.46, "Indonesia"],
  [16.46, 16.70, "belum"],
  [16.70, 17.04, "ada,"],
  [17.56, 17.78, "dia"],
  [17.78, 17.98, "sudah"],
  [17.98, 18.32, "menulis"],
  [18.32, 18.62, "buku"],
  [18.62, 18.92, "tentang"],
  [18.92, 19.50, "Republik"],
  [19.50, 20.08, "Indonesia."],
  [21.04, 21.42, "Dia"],
  [21.42, 21.70, "diburu"],
  [21.70, 22.18, "Belanda"],
  [22.18, 22.52, "keliling"],
  [22.52, 23.04, "dunia,"],
  [23.44, 23.66, "hidup"],
  [23.66, 23.98, "berpindah"],
  [23.98, 24.46, "negara"],
  [24.46, 24.66, "dengan"],
  [24.66, 24.88, "nama"],
  [24.88, 25.22, "samaran."],
  [26.12, 26.52, "Tahun"],
  [26.52, 27.44, "1942,"],
  [27.98, 28.14, "dia"],
  [28.14, 28.40, "pulang"],
  [28.40, 28.86, "diam-diam,"],
  [29.26, 29.84, "menyamar"],
  [29.84, 30.04, "jadi"],
  [30.04, 30.52, "pegawai"],
  [30.52, 30.82, "tambang"],
  [30.82, 31.04, "batu"],
  [31.04, 31.26, "bara."],
  [32.06, 32.82, "Setelah"],
  [32.82, 33.18, "merdeka,"],
  [33.58, 33.74, "dia"],
  [33.74, 34.14, "menuntut"],
  [34.14, 34.72, "kemerdekaan"],
  [34.72, 35.08, "100"],
  [35.08, 35.64, "persen,"],
  [35.96, 36.42, "tanpa"],
  [36.42, 36.84, "kompromi"],
  [36.84, 37.04, "dengan"],
  [37.04, 37.38, "Belanda."],
  [38.22, 38.76, "Tapi"],
  [38.76, 39.12, "tahun"],
  [39.12, 40.36, "1949,"],
  [41.56, 41.78, "di"],
  [41.78, 42.10, "Kediri,"],
  [42.66, 42.82, "dia"],
  [42.82, 43.36, "ditangkap"],
  [43.36, 43.50, "dan"],
  [43.50, 43.98, "ditembak"],
  [43.98, 44.42, "mati"],
  [44.42, 44.56, "oleh"],
  [44.56, 44.92, "tentara"],
  [44.92, 45.32, "Indonesia"],
  [45.32, 45.66, "sendiri."],
  [46.24, 46.84, "Tidak"],
  [46.84, 46.98, "ada"],
  [46.98, 47.38, "pengadilan."],
  [48.28, 48.80, "Jenazanya"],
  [48.80, 49.24, "dikubur"],
  [49.24, 49.54, "tanpa"],
  [49.54, 49.90, "nama"],
  [49.90, 50.58, "dan"],
  [50.58, 50.98, "lokasinya"],
  [50.98, 51.68, "dirahasiakan."],
  [51.68, 52.92, "Baru"],
  [52.92, 53.12, "tahun"],
  [53.12, 53.60, "2007,"],
  [54.10, 54.60, "kuburannya"],
  [54.60, 55.02, "ditemukan"],
  [55.02, 55.18, "di"],
  [55.18, 55.78, "Selopanggung,"],
  [55.96, 56.28, "Kediri."],
  [57.18, 57.72, "Padahal"],
  [57.72, 57.92, "tahun"],
  [57.92, 58.68, "1963,"],
  [59.74, 60.00, "Presiden"],
  [60.00, 60.46, "Soekarno"],
  [60.46, 60.60, "sudah"],
  [60.60, 61.12, "mengangkatnya"],
  [61.12, 61.28, "jadi"],
  [61.28, 61.60, "pahlawan"],
  [61.60, 61.98, "nasional."],
  [62.66, 63.52, "Pahlawan"],
  [63.52, 64.14, "nasional,"],
  [64.66, 65.14, "tapi"],
  [65.14, 65.70, "dibunuh"],
  [65.70, 66.04, "dan"],
  [66.04, 66.46, "dikubur"],
  [66.46, 67.00, "diam-diam"],
  [67.00, 67.20, "oleh"],
  [67.20, 67.66, "negaranya"],
  [67.66, 67.98, "sendiri."],
  [68.98, 69.60, "Menurutmu,"],
  [70.24, 70.42, "Tan"],
  [70.42, 70.82, "Malaka"],
  [70.82, 71.04, "ini"],
  [71.04, 71.82, "pahlawan"],
  [71.82, 72.64, "atau"],
  [72.64, 73.14, "pemberontak?"],
];

type V3 = [number, number, number];
type ShotDef = { id: string; a: number; b: number; mid: number };
const SHOTS: ShotDef[] = [
  { id: "01", a: 0, b: 104, mid: 52 },
  { id: "02", a: 104, b: 232, mid: 168 },
  { id: "03", a: 232, b: 292, mid: 262 },
  { id: "04", a: 292, b: 412, mid: 352 },
  { id: "05", a: 412, b: 527, mid: 469 },
  { id: "06", a: 527, b: 631, mid: 579 },
  { id: "07", a: 631, b: 703, mid: 667 },
  { id: "08", a: 703, b: 784, mid: 743 },
  { id: "09", a: 784, b: 962, mid: 873 },
  { id: "10", a: 962, b: 1079, mid: 1020 },
  { id: "11", a: 1079, b: 1147, mid: 1113 },
  { id: "12", a: 1147, b: 1280, mid: 1213 },
  { id: "13", a: 1280, b: 1387, mid: 1333 },
  { id: "14", a: 1387, b: 1550, mid: 1468 },
  { id: "15", a: 1550, b: 1715, mid: 1632 },
  { id: "16", a: 1715, b: 1792, mid: 1753 },
  { id: "17", a: 1792, b: 1880, mid: 1836 },
  { id: "18", a: 1880, b: 1954, mid: 1917 },
  { id: "19", a: 1954, b: 2069, mid: 2011 },
  { id: "20", a: 2069, b: 2220, mid: 2144 },
];
const shotAt = (f: number) => SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const glide = (u: number) => {
  const x = clamp01(u);
  return x * x * x * (x * (6 * x - 15) + 10);
};
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const lerp3 = (a: V3, b: V3, u: number): V3 => [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)];

// 2D manifest assets used: id, pixel size, pivot (normalized from
// top-left, exactly as MANIFEST_2D.json).
const SPRITES: Record<string, { w: number; h: number; pivot: [number, number] }> = {
  CHAR_TAN_MALAKA_STAND: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_TAN_MALAKA_WRITE: { w: 800, h: 1000, pivot: [0.5, 0.92] },
  CHAR_TAN_MALAKA_ORATOR: { w: 800, h: 1000, pivot: [0.48, 0.96] },
  CHAR_TAN_MALAKA_HOLDBOOK: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_TAN_MALAKA_WALK: { w: 800, h: 1000, pivot: [0.5, 0.97] },
  CHAR_TAN_MALAKA_RUN: { w: 800, h: 1000, pivot: [0.5, 0.92] },
  CHAR_TAN_MALAKA_ARRESTED: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_TAN_MUDA_STAND: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_TAN_TAMBANG_STAND: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_TNI_STAND: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_TNI_MARCH: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_POLISI_BELANDA_STAND: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_PRESIDEN_PECI_STAND: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  CHAR_PENELITI_STAND: { w: 800, h: 1000, pivot: [0.5, 0.96] },
  PROP_DOKUMEN_ALIAS: { w: 980, h: 760, pivot: [0.5, 0.5] },
  PROP_KARUNG_BATU_BARA: { w: 820, h: 900, pivot: [0.5, 0.94] },
  PROP_SURAT_PAHLAWAN_1963: { w: 820, h: 1040, pivot: [0.5, 0.5] },
  PROP_PELAT_TAHUN_1897: { w: 900, h: 520, pivot: [0.5, 0.5] },
  PROP_PELAT_TAHUN_1942: { w: 900, h: 520, pivot: [0.5, 0.5] },
  PROP_PELAT_TAHUN_1963: { w: 900, h: 520, pivot: [0.5, 0.5] },
  PROP_PELAT_TAHUN_2007: { w: 900, h: 520, pivot: [0.5, 0.5] },
  PROP_PELAT_58_TAHUN: { w: 900, h: 520, pivot: [0.5, 0.5] },
  PROP_PELAT_100_PERSEN: { w: 900, h: 520, pivot: [0.5, 0.5] },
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
  bg: string; ground: string; hemiSky: string; hemiGround: string;
  hemi: number; key: string; keyI: number; rim: string; rimI: number;
};
const PALETTES: Record<string, Palette> = {
  dawn: { bg: "#E8D9BE", ground: "#7A6A4E", hemiSky: "#FFF0D8", hemiGround: "#6A5A44", hemi: 1.1, key: "#FFE0B0", keyI: 2.35, rim: "#FFC080", rimI: 1.0 },
  day: { bg: "#BFE0EE", ground: "#7A8A4E", hemiSky: "#EAF6FF", hemiGround: "#6A7A4A", hemi: 1.2, key: "#FFF1D8", keyI: 2.5, rim: "#FFE8B0", rimI: 0.9 },
  dusk: { bg: "#F2C894", ground: "#7A5E3E", hemiSky: "#FFE8C0", hemiGround: "#5A4630", hemi: 1.1, key: "#FFC890", keyI: 2.35, rim: "#FF9A50", rimI: 1.15 },
  interior: { bg: "#4A3826", ground: "#5A4030", hemiSky: "#FFE2B8", hemiGround: "#3A2A1C", hemi: 1.15, key: "#FFD9A8", keyI: 2.2, rim: "#FFB060", rimI: 1.1 },
  map: { bg: "#2E4A56", ground: "#5A4030", hemiSky: "#D8ECF4", hemiGround: "#3A2E22", hemi: 1.15, key: "#FFE8C0", keyI: 2.3, rim: "#8AC8E0", rimI: 0.8 },
  grave: { bg: "#C9BBA6", ground: "#6E5A44", hemiSky: "#FFE8C8", hemiGround: "#5A4632", hemi: 1.0, key: "#FFD9A8", keyI: 2.2, rim: "#FFB070", rimI: 1.1 },
  prison: { bg: "#232830", ground: "#3A3A38", hemiSky: "#8A94A4", hemiGround: "#2A2A28", hemi: 0.55, key: "#C8D4E4", keyI: 1.25, rim: "#7A8CA4", rimI: 0.9 },
};

type Updater = (frame: number, u: number, t: number, camPos: THREE.Vector3) => void;
type BuiltShot = {
  group: THREE.Group; palette: Palette;
  camFrom: V3; camTo: V3; targetFrom: V3; targetTo: V3; fov: number;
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
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(24, 48),
      new THREE.MeshStandardMaterial({ color: palette.ground, roughness: 1 }),
    );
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
    opts: { rot?: V3; scale?: number | V3; timeOffset?: number; timeScale?: number } = {},
  ): Asset3D {
    asset.g.position.set(...pos);
    if (opts.rot) asset.g.rotation.set(...opts.rot);
    if (typeof opts.scale === "number") asset.g.scale.setScalar(opts.scale);
    else if (opts.scale) asset.g.scale.set(...opts.scale);
    this.group.add(asset.g);
    const off = opts.timeOffset ?? 0;
    const ts = opts.timeScale ?? 1;
    this.updaters.push((_frame, _u, t) => asset.update(off + t * ts));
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

  /** 2D prop plane grounded in the 3D set, billboarded to camera. */
  prop2d(
    id: string,
    pos: V3,
    height: number,
    opts: { rotZ?: number; sway?: number; bob?: number } = {},
  ): THREE.Group {
    const g = new THREE.Group();
    g.position.set(...pos);
    g.add(this.spritePlane(id, height));
    this.group.add(g);
    const baseY = pos[1];
    this.updaters.push((_frame, _u, t, camPos) => {
      g.rotation.y = Math.atan2(camPos.x - g.position.x, camPos.z - g.position.z);
      g.rotation.z = (opts.rotZ ?? 0) + (opts.sway ? Math.sin(t * 1.7) * opts.sway : 0);
      if (opts.bob) g.position.y = baseY + Math.abs(Math.sin(t * 2.2)) * opts.bob;
    });
    return g;
  }

  /** 2D character actor. Alternate pose assets from the manifest give
   *  a legible step cycle for run/walk/march; the mid frame always
   *  shows the primary pose. Breathing, bob and lean keep standing
   *  poses alive. Feet pivot at the manifest pivot, grounded shadow
   *  comes from the alpha-tested depth material. */
  actor(
    id: string,
    from: V3,
    to: V3,
    height: number,
    opts: {
      altId?: string; stepFrames?: number; mirror?: boolean;
      bobAmp?: number; bobHz?: number; lean?: number; mid: number;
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
    this.group.add(g);
    const bobAmp = opts.bobAmp ?? 0.03;
    const bobHz = opts.bobHz ?? 1.4;
    this.updaters.push((frame, u, t, camPos) => {
      const p = lerp3(from, to, glide(u));
      const bob = Math.abs(Math.sin(t * Math.PI * 2 * bobHz)) * bobAmp;
      g.position.set(p[0], p[1] + bob, p[2]);
      g.rotation.y = Math.atan2(camPos.x - p[0], camPos.z - p[2]);
      g.rotation.z = (opts.lean ?? 0) + Math.sin(t * Math.PI * 2 * bobHz) * 0.012;
      const breathe = 1 + 0.008 * Math.sin(t * 2.1);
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
  let palette = PALETTES.dawn;
  let camFrom: V3 = [-0.35, 2.75, 8.6];
  let camTo: V3 = [0.1, 2.6, 7.8];
  let targetFrom: V3 = [0, 1.8, -0.6];
  let targetTo: V3 = [0, 1.78, -0.4];
  const fov = 35;
  let b: ShotBuilder;

  switch (shot.id) {
    case "01": {
      // Hook: makam tanpa nama, kabut tipis tinggi di latar, label awal.
      palette = PALETTES.grave;
      b = new ShotBuilder(tex, palette);
      b.add3(makeMakam(false), [-0.2, 0, -1.6], { scale: 1.18 });
      b.add3(makeKelapaTM(), [-2.65, 0, -3.3], { scale: 0.62, timeOffset: 0.4 });
      b.add3(makeKabutTM(0.85), [0.3, 2.95, -3.6], { timeOffset: 0.8 });
      b.add3(makeAbuTM(0.36), [1.45, 0, 0.55], { timeOffset: 1.1 });
      camFrom = [-0.45, 2.8, 8.7]; camTo = [0.05, 2.62, 7.7];
      targetFrom = [-0.15, 1.85, -1.2]; targetTo = [-0.1, 1.8, -1.0];
      break;
    }
    case "02": {
      // Pelat 58 TAHUN utuh di kiri atas, makam di kanan.
      palette = PALETTES.grave;
      b = new ShotBuilder(tex, palette);
      b.add3(makeMakam(false), [0.6, 0, -1.95], { scale: 1.02, timeOffset: 1.4 });
      b.add3(makeKelapaTM(), [2.6, 0, -3.4], { scale: 0.58, timeOffset: 1.0 });
      b.add3(makeKabutTM(0.8), [-0.4, 3.05, -3.7], { timeOffset: 2.0 });
      b.add3(makeAbuTM(0.34), [-1.55, 0, 0.5], { timeOffset: 0.5 });
      b.prop2d("PROP_PELAT_58_TAHUN", [-1.12, 2.5, 0.15], 1.3, { sway: 0.01 });
      camFrom = [0.4, 2.78, 8.6]; camTo = [-0.15, 2.64, 7.75];
      targetFrom = [0.15, 1.88, -1.0]; targetTo = [0, 1.84, -0.8];
      break;
    }
    case "03": {
      // Rumah gadang + Tan muda bowler + pelat nama 3D utuh kanan.
      palette = PALETTES.day;
      b = new ShotBuilder(tex, palette);
      b.add3(makeRumahGadang(), [0.4, 0, -3.1], { scale: 0.82, rot: [0, -0.08, 0] });
      b.add3(makeAsapTM(0.45), [2.35, 1.7, -2.7], { timeOffset: 0.7 });
      b.add3(makePelatNamaTanMalaka(), [1.22, 0, -0.3], { scale: 0.98, rot: [0, -0.1, 0] });
      b.actor("CHAR_TAN_MUDA_STAND", [-0.88, 0, 0.78], [-0.88, 0, 0.78], 2.92,
        { bobAmp: 0.016, bobHz: 0.6, mid });
      camFrom = [-0.3, 2.8, 8.75]; camTo = [0.12, 2.66, 7.85];
      targetFrom = [-0.1, 1.92, -0.9]; targetTo = [0, 1.88, -0.7];
      break;
    }
    case "04": {
      // Lahir Sumatra Barat 1897: pelat 1897 kiri atas tidak tertutup.
      palette = PALETTES.day;
      b = new ShotBuilder(tex, palette);
      b.add3(makeRumahGadang(), [-0.55, 0, -3.45], { scale: 0.94, rot: [0, 0.07, 0], timeOffset: 0.9 });
      b.add3(makeAsapTM(0.5), [-2.4, 1.9, -2.9], { timeOffset: 1.6 });
      b.prop2d("PROP_PELAT_TAHUN_1897", [-1.22, 2.68, 0.1], 1.08, { sway: 0.01 });
      b.actor("CHAR_TAN_MUDA_STAND", [0.72, 0, 0.82], [0.72, 0, 0.82], 2.95,
        { bobAmp: 0.016, bobHz: 0.6, mid });
      camFrom = [0.35, 2.82, 8.8]; camTo = [-0.05, 2.68, 7.85];
      targetFrom = [0.1, 1.92, -0.9]; targetTo = [0.05, 1.88, -0.65];
      break;
    }
    case "05": {
      // Ruang tulis Kanton + WRITE + pelat 1925 3D + buku Republik 3D.
      palette = PALETTES.interior;
      b = new ShotBuilder(tex, palette);
      b.add3(makeRuangTulisKanton(), [0, 0, -2.45], { scale: 1.14, timeOffset: 0.5 });
      b.add3(makeYearPlateTM("1925", "REPUBLIK"), [1.32, 0, -0.55], { scale: 1.12, rot: [0, -0.1, 0] });
      b.add3(makeBukuRepublik(), [0.58, 0, 0.95], { scale: 0.82, rot: [0, -0.14, 0] });
      b.actor("CHAR_TAN_MALAKA_WRITE", [-0.72, 0, 0.72], [-0.72, 0, 0.72], 2.88,
        { bobAmp: 0.014, bobHz: 1.15, lean: 0.012, mid });
      b.pointLight([1.5, 2.2, 1.2], "#FFC080", 13, 9);
      camFrom = [-0.35, 2.8, 8.8]; camTo = [0.1, 2.66, 7.85];
      targetFrom = [-0.15, 1.9, -0.8]; targetTo = [0, 1.86, -0.55];
      break;
    }
    case "06": {
      // Meja kerja depan + buku Republik + WRITE, ruang tulis latar.
      palette = PALETTES.interior;
      b = new ShotBuilder(tex, palette);
      b.add3(makeRuangTulisKanton(), [-0.3, 0, -2.9], { scale: 1.05, timeOffset: 1.3 });
      b.add3(makeMejaKerja1940(), [0.5, 0, 1.2], { scale: 1.22, rot: [0, 0.06, 0], timeOffset: 0.4 });
      b.add3(makeBukuRepublik(), [1.42, 0, 0.3], { scale: 0.95, rot: [0, -0.18, 0] });
      b.actor("CHAR_TAN_MALAKA_WRITE", [-0.85, 0, 0.5], [-0.85, 0, 0.5], 2.9,
        { bobAmp: 0.014, bobHz: 1.2, lean: 0.012, mid });
      b.pointLight([1.35, 2.0, 1.7], "#FFB060", 14, 9);
      camFrom = [0.3, 2.82, 8.85]; camTo = [-0.08, 2.68, 7.9];
      targetFrom = [0, 1.9, -0.6]; targetTo = [-0.1, 1.86, -0.35];
      break;
    }
    case "07": {
      // Pelabuhan kapal + RUN + koper 3D + polisi Belanda mengejar.
      palette = PALETTES.dusk;
      b = new ShotBuilder(tex, palette);
      b.add3(makePelabuhanKapal(), [0, 0, -2.95], { scale: 0.66, timeOffset: 0.6 });
      b.add3(makeKoper(), [1.32, 0, 0.8], { scale: 0.8, rot: [0, -0.16, 0] });
      b.actor("CHAR_POLISI_BELANDA_STAND", [-1.5, 0, -0.2], [-1.05, 0, -0.2], 2.38,
        { bobAmp: 0.045, bobHz: 1.7, lean: 0.03, mid });
      b.actor("CHAR_TAN_MALAKA_RUN", [-1.05, 0, 0.82], [0.55, 0, 0.82], 2.82, {
        altId: "CHAR_TAN_MALAKA_WALK", stepFrames: 6, bobAmp: 0.075, bobHz: 2.0, lean: 0.04, mid,
      });
      camFrom = [-0.65, 2.78, 8.7]; camTo = [0.45, 2.66, 8.15];
      targetFrom = [-0.35, 1.9, -0.9]; targetTo = [0.25, 1.86, -0.7];
      break;
    }
    case "08": {
      // Panel peta rute + dokumen alias + WALK + koper.
      palette = PALETTES.map;
      b = new ShotBuilder(tex, palette);
      b.add3(makePanelPetaRute(), [0, 0.18, -2.05], { scale: 1.02, timeOffset: 0.9, timeScale: 0.9 });
      b.add3(makeKoper(), [1.35, 0, 0.9], { scale: 0.76, rot: [0, -0.2, 0] });
      b.prop2d("PROP_DOKUMEN_ALIAS", [1.28, 1.95, 0.25], 1.18, { sway: 0.014 });
      b.actor("CHAR_TAN_MALAKA_WALK", [-1.05, 0, 0.85], [0.05, 0, 0.85], 2.88, {
        altId: "CHAR_TAN_MALAKA_STAND", stepFrames: 8, bobAmp: 0.05, bobHz: 1.35, lean: 0.02, mid,
      });
      b.pointLight([-1.6, 2.4, 1.4], "#FFE0B0", 12, 9);
      camFrom = [-0.55, 2.9, 8.65]; camTo = [0.4, 2.8, 8.0];
      targetFrom = [-0.2, 2.0, -1.0]; targetTo = [0.15, 1.96, -0.9];
      break;
    }
    case "09": {
      // Tambang Bayah + TAN_TAMBANG + gerobak batu bara + pelat 1942.
      palette = PALETTES.dusk;
      b = new ShotBuilder(tex, palette);
      b.add3(makeTambangBayah(), [-0.3, 0, -2.75], { scale: 0.8, timeOffset: 0.7 });
      const cart = b.add3(makeGerobakBatuBara(), [1.05, 0, 0.62], { scale: 0.86, rot: [0, -0.25, 0], timeOffset: 0.3 });
      b.updaters.push((_f, u) => { cart.g.position.x = lerp(1.25, 0.82, glide(u)); });
      b.prop2d("PROP_KARUNG_BATU_BARA", [1.62, 0, 1.2], 1.02, { bob: 0.008 });
      b.prop2d("PROP_PELAT_TAHUN_1942", [1.18, 2.88, -0.1], 1.02, { sway: 0.01 });
      b.add3(makeAbuTM(0.4), [-1.65, 0, 0.45], { timeOffset: 1.5 });
      b.actor("CHAR_TAN_TAMBANG_STAND", [-0.82, 0, 0.85], [-0.82, 0, 0.85], 2.92,
        { bobAmp: 0.018, bobHz: 0.7, mid });
      camFrom = [-0.4, 2.82, 8.85]; camTo = [0.15, 2.68, 7.9];
      targetFrom = [-0.15, 1.92, -0.9]; targetTo = [0, 1.88, -0.65];
      break;
    }
    case "10": {
      // Panggung orasi + ORATOR di atas panggung + bendera internal.
      palette = PALETTES.day;
      b = new ShotBuilder(tex, palette);
      b.add3(makePanggungOrasi(), [0, 0, -2.75], { scale: 0.82, timeOffset: 0.5 });
      b.add3(makeAbuTM(0.34), [-1.7, 0, 0.7], { timeOffset: 0.9 });
      b.actor("CHAR_TAN_MALAKA_ORATOR", [-0.35, 0.54, -1.68], [-0.35, 0.54, -1.68], 2.78,
        { bobAmp: 0.022, bobHz: 0.9, lean: 0.01, mid });
      camFrom = [-0.3, 2.85, 8.8]; camTo = [0.12, 2.7, 7.9];
      targetFrom = [-0.1, 2.02, -1.0]; targetTo = [0, 1.98, -0.85];
      break;
    }
    case "11": {
      // Tanpa kompromi: pelat 100 PERSEN utuh kiri, orator kanan.
      palette = PALETTES.day;
      b = new ShotBuilder(tex, palette);
      b.add3(makePanggungOrasi(), [0.25, 0, -2.9], { scale: 0.86, timeOffset: 1.8 });
      b.prop2d("PROP_PELAT_100_PERSEN", [-1.3, 2.82, 0.05], 1.06, { sway: 0.012 });
      b.actor("CHAR_TAN_MALAKA_ORATOR", [0.58, 0.56, -1.72], [0.58, 0.56, -1.72], 2.8,
        { bobAmp: 0.024, bobHz: 0.95, lean: -0.01, mid });
      camFrom = [0.45, 2.86, 8.7]; camTo = [-0.1, 2.72, 7.95];
      targetFrom = [0.15, 2.02, -1.0]; targetTo = [0.05, 1.98, -0.85];
      break;
    }
    case "12": {
      // Desa Selopanggung + pelat 1949 3D utuh + TNI march.
      palette = PALETTES.dusk;
      b = new ShotBuilder(tex, palette);
      b.add3(makeDesaSelopanggung(), [0, 0, -3.05], { scale: 0.78, timeOffset: 0.6 });
      b.add3(makeKelapaTM(), [2.55, 0, -2.85], { scale: 0.55, timeOffset: 1.2 });
      b.add3(makeYearPlateTM("1949", "KEDIRI"), [-1.28, 0, -0.3], { scale: 1.06, rot: [0, 0.1, 0] });
      b.add3(makeAbuTM(0.36), [1.65, 0, 0.65], { timeOffset: 0.4 });
      b.actor("CHAR_TNI_MARCH", [-0.55, 0, -0.18], [0.25, 0, -0.18], 2.42, {
        altId: "CHAR_TNI_STAND", stepFrames: 8, bobAmp: 0.045, bobHz: 1.3, mid: mid + 4,
      });
      b.actor("CHAR_TNI_MARCH", [0.15, 0, 0.78], [0.95, 0, 0.78], 2.78, {
        altId: "CHAR_TNI_STAND", stepFrames: 8, bobAmp: 0.05, bobHz: 1.3, mid,
      });
      camFrom = [-0.5, 2.8, 8.75]; camTo = [0.35, 2.66, 8.1];
      targetFrom = [-0.2, 1.9, -0.9]; targetTo = [0.2, 1.86, -0.7];
      break;
    }
    case "13": {
      // Ruang penjara gelap + ARRESTED + TNI stand. Tanpa adegan tembak.
      palette = PALETTES.prison;
      b = new ShotBuilder(tex, palette);
      b.add3(makeRuangPenjara(), [0, 0, -2.35], { scale: 1.18, timeOffset: 0.8 });
      b.add3(makeAbuTM(0.28), [-1.7, 0, 0.55], { timeOffset: 1.9 });
      b.actor("CHAR_TNI_STAND", [1.08, 0, 0.32], [1.08, 0, 0.32], 2.66,
        { bobAmp: 0.012, bobHz: 0.55, mid });
      b.actor("CHAR_TAN_MALAKA_ARRESTED", [-0.58, 0, 0.85], [-0.58, 0, 0.85], 2.92,
        { bobAmp: 0.014, bobHz: 0.6, lean: 0.015, mid });
      b.pointLight([-1.9, 1.6, 1.2], "#FFB060", 16, 10);
      camFrom = [0.25, 2.8, 8.7]; camTo = [-0.08, 2.66, 7.8];
      targetFrom = [0, 1.88, -0.7]; targetTo = [-0.1, 1.84, -0.5];
      break;
    }
    case "14": {
      // Makam tanpa nama + abu skala kecil + kabut tipis tinggi latar.
      palette = PALETTES.grave;
      b = new ShotBuilder(tex, palette);
      b.add3(makeMakam(false), [0.25, 0, -1.85], { scale: 1.22, timeOffset: 2.2 });
      b.add3(makeKelapaTM(), [-2.6, 0, -3.35], { scale: 0.6, timeOffset: 1.7 });
      b.add3(makeKabutTM(0.85), [-0.3, 3.05, -3.7], { timeOffset: 1.2 });
      b.add3(makeAbuTM(0.44), [1.5, 0, 0.6], { timeOffset: 0.6 });
      camFrom = [0.45, 2.84, 8.75]; camTo = [-0.05, 2.64, 7.7];
      targetFrom = [0.15, 1.86, -1.1]; targetTo = [0.05, 1.8, -0.95];
      break;
    }
    case "15": {
      // Makam bernama payoff utuh kiri + peneliti + desa latar + 2007.
      palette = PALETTES.dawn;
      b = new ShotBuilder(tex, palette);
      b.add3(makeDesaSelopanggung(), [0.65, 0, -3.7], { scale: 0.7, timeOffset: 1.1 });
      b.add3(makeMakam(true), [-0.68, 0, -1.55], { scale: 1.06, timeOffset: 0.4 });
      b.prop2d("PROP_PELAT_TAHUN_2007", [-1.38, 2.95, 0.05], 1.02, { sway: 0.01 });
      b.actor("CHAR_PENELITI_STAND", [1.18, 0, 0.88], [1.18, 0, 0.88], 2.82,
        { bobAmp: 0.016, bobHz: 0.62, mid });
      camFrom = [-0.35, 2.82, 8.8]; camTo = [0.12, 2.68, 7.9];
      targetFrom = [-0.15, 1.9, -0.95]; targetTo = [0, 1.86, -0.75];
      break;
    }
    case "16": {
      // Padahal 1963: pelat 1963 + kilau medali + makam bernama latar.
      palette = PALETTES.dawn;
      b = new ShotBuilder(tex, palette);
      b.add3(makeMakam(true), [-0.95, 0, -2.3], { scale: 0.95, timeOffset: 1.3 });
      b.add3(makeBenderaMerahPutih(3.15), [-1.95, 0, -1.0], { timeOffset: 0.6 });
      b.add3(makeKilauMedali(0.88), [1.0, 0.3, 0.25], { timeOffset: 0.5 });
      b.prop2d("PROP_PELAT_TAHUN_1963", [1.05, 2.95, -0.1], 1.1, { sway: 0.01 });
      b.actor("CHAR_TAN_MALAKA_STAND", [-0.18, 0, 0.85], [-0.18, 0, 0.85], 2.9,
        { bobAmp: 0.016, bobHz: 0.6, mid });
      camFrom = [-0.3, 2.8, 8.75]; camTo = [0.12, 2.66, 7.85];
      targetFrom = [-0.1, 1.9, -0.85]; targetTo = [0, 1.86, -0.6];
      break;
    }
    case "17": {
      // Presiden peci + surat pahlawan 1963 + kilau medali + bendera.
      palette = PALETTES.day;
      b = new ShotBuilder(tex, palette);
      b.add3(makeMakam(true), [-1.15, 0, -2.65], { scale: 0.86, timeOffset: 2.0 });
      b.add3(makeBenderaMerahPutih(3.35), [1.82, 0, -1.25], { timeOffset: 1.1 });
      b.add3(makeKilauMedali(0.76), [1.38, 0.18, 0.6], { timeOffset: 1.4 });
      b.prop2d("PROP_SURAT_PAHLAWAN_1963", [0.72, 2.05, 0.3], 1.5, { sway: 0.012 });
      b.actor("CHAR_PRESIDEN_PECI_STAND", [-0.85, 0, 0.85], [-0.85, 0, 0.85], 2.92,
        { bobAmp: 0.016, bobHz: 0.6, mid });
      camFrom = [0.35, 2.82, 8.8]; camTo = [-0.05, 2.68, 7.9];
      targetFrom = [0.1, 1.92, -0.8]; targetTo = [0, 1.88, -0.6];
      break;
    }
    case "18": {
      // HOLDBOOK (buku sudah di pose, tanpa buku tambahan) + makam
      // bernama + pelat nama 3D utuh kanan.
      palette = PALETTES.dawn;
      b = new ShotBuilder(tex, palette);
      b.add3(makeMakam(true), [0.5, 0, -2.0], { scale: 0.92, timeOffset: 0.9 });
      b.add3(makeKabutTM(0.75), [-0.6, 3.1, -3.8], { timeOffset: 2.4 });
      b.add3(makePelatNamaTanMalaka(), [1.3, 0, -0.25], { scale: 0.96, rot: [0, -0.12, 0] });
      b.actor("CHAR_TAN_MALAKA_HOLDBOOK", [-0.6, 0, 0.88], [-0.6, 0, 0.88], 2.96,
        { bobAmp: 0.016, bobHz: 0.62, mid });
      camFrom = [-0.3, 2.82, 8.8]; camTo = [0.1, 2.68, 7.9];
      targetFrom = [-0.1, 1.92, -0.8]; targetTo = [0, 1.88, -0.6];
      break;
    }
    case "19": {
      // Handoff set sama, komposisi cermin: makam bernama kiri utuh,
      // HOLDBOOK kanan, pelat nama kiri depan, abu kecil.
      palette = PALETTES.dawn;
      b = new ShotBuilder(tex, palette);
      b.add3(makeMakam(true), [-0.88, 0, -1.75], { scale: 1.06, timeOffset: 1.6 });
      b.add3(makePelatNamaTanMalaka(), [-1.42, 0, 0.2], { scale: 0.9, rot: [0, 0.12, 0] });
      b.add3(makeAbuTM(0.36), [1.65, 0, 0.65], { timeOffset: 1.3 });
      b.actor("CHAR_TAN_MALAKA_HOLDBOOK", [0.72, 0, 0.88], [0.72, 0, 0.88], 2.96,
        { bobAmp: 0.016, bobHz: 0.62, mid });
      camFrom = [0.4, 2.84, 8.75]; camTo = [-0.05, 2.7, 7.95];
      targetFrom = [0.1, 1.92, -0.85]; targetTo = [0, 1.88, -0.65];
      break;
    }
    case "20": {
      // CTA: STAND besar + makam bernama latar + bendera utuh kiri.
      palette = PALETTES.dawn;
      b = new ShotBuilder(tex, palette);
      b.add3(makeMakam(true), [1.0, 0, -2.35], { scale: 0.96, timeOffset: 0.7 });
      b.add3(makeBenderaMerahPutih(3.45), [-1.9, 0, -0.95], { timeOffset: 0.3 });
      b.add3(makeKabutTM(0.72), [0.5, 3.15, -3.9], { timeOffset: 1.8 });
      b.add3(makeAbuTM(0.32), [1.7, 0, 0.7], { timeOffset: 2.1 });
      b.actor("CHAR_TAN_MALAKA_STAND", [-0.38, 0, 1.0], [-0.38, 0, 1.0], 3.18,
        { bobAmp: 0.016, bobHz: 0.6, mid });
      camFrom = [0.25, 2.86, 8.9]; camTo = [-0.05, 2.72, 8.0];
      targetFrom = [0.05, 1.95, -0.8]; targetTo = [-0.05, 1.92, -0.55];
      break;
    }
    default: {
      b = new ShotBuilder(tex, palette);
      break;
    }
  }

  // Target diturunkan agar subjek naik dan zona subtitle 72 persen
  // jatuh di kaki/tanah, bidang kosong atas/bawah terpotong
  // (pelajaran stills Nagarakretagama).
  const lift = 0.3;
  return {
    group: b.group,
    palette,
    camFrom,
    camTo,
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
  // Build all 20 shot groups once and toggle visibility. Unmounting a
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
    <AbsoluteFill style={{ justifyContent: "flex-start", alignItems: "center", paddingTop: 1382, pointerEvents: "none", zIndex: 10 }}>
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
  // Label tempat/tahun hanya 4.5 detik di awal (frame 0-134).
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
        KEDIRI 1949
      </div>
    </AbsoluteFill>
  );
};

const CtaOverlay: React.FC = () => {
  const f = useCurrentFrame();
  // Teks pertanyaan CTA memudar masuk di ekor VO dan bertahan di tail.
  if (f < 2155) return null;
  const opacity = clamp01((f - 2155) / 24);
  return (
    <AbsoluteFill style={{ pointerEvents: "none", zIndex: 11 }}>
      <div style={{
        position: "absolute", top: 1505, left: 0, right: 0, textAlign: "center",
        color: "#FFFFFF", fontFamily: '"Poppins", sans-serif', fontWeight: 800,
        fontSize: 56, lineHeight: 1.28, padding: "0 70px", opacity,
        WebkitTextStroke: "5px #0B0B0B", paintOrder: "stroke fill",
        textShadow: "6px 6px 0 #0B0B0B",
      }}>
        Menurutmu, Tan Malaka ini pahlawan, atau pemberontak?
      </div>
    </AbsoluteFill>
  );
};

export const TanMalakaPhase6: React.FC = () => {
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
    <AbsoluteFill style={{ background: "#E8D9BE" }}>
      {tex ? (
        <ThreeCanvas
          width={1080}
          height={1920}
          shadows
          gl={{ antialias: true, stencil: false, powerPreference: "high-performance", toneMappingExposure: 1.04 }}
          camera={{ fov: 35, near: 0.1, far: 120 }}
        >
          <Inner tex={tex} />
        </ThreeCanvas>
      ) : null}
      <WordSub />
      <PlaceLabel />
      <CtaOverlay />
    </AbsoluteFill>
  );
};
